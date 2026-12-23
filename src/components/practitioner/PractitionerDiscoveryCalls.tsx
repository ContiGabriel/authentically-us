import {
  discoveryCalls,
  type DiscoveryCall,
  type DiscoveryPeriod,
} from '../../services/discoveryCalls';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { DiscoveryAssignmentDialog } from './DiscoveryAssignmentDialog';
import { DiscoveryCallCard } from './DiscoveryCallCard';
import { DiscoveryCallDetails } from './DiscoveryCallDetails';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export const PractitionerDiscoveryCalls = ({ accountId }: { accountId: string }) => {
  const [view, setView] = useState<DiscoveryPeriod>('upcoming');
  const [page, setPage] = useState(1);
  const [assignment, setAssignment] = useState<DiscoveryCall>();
  const [details, setDetails] = useState<DiscoveryCall>();
  const [notice, setNotice] = useState('');
  const cache = useQueryClient();
  const key = ['practitioner-private', accountId, 'discovery-calls'] as const;
  const calls = useQuery({
    queryFn: ({ signal }) => discoveryCalls.list(view, page, signal),
    queryKey: [...key, view, page],
    refetchInterval: 60_000,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: (input: { practitioner: string | null; row: DiscoveryCall }) =>
      discoveryCalls.assign(input.row, input.practitioner),
    onError: () => cache.invalidateQueries({ queryKey: ['practitioner-private'] }),
    onSuccess: async result => {
      setAssignment(undefined);
      setDetails(undefined);
      setNotice(result.warning ?? 'Discovery call assignment updated in Cliniko.');
      await cache.invalidateQueries({ queryKey: ['practitioner-private'] });
    },
  });
  return (
    <PortalRecordStack spacing={2}>
      <Typography color="text.secondary">
        Assignments move the discovery call between Cliniko calendars. Completed assigned calls
        appear in Work hours for the practitioner to review and confirm.
      </Typography>
      <Tabs
        aria-label="Discovery call period"
        value={view}
        onChange={(_, value: DiscoveryPeriod) => {
          setView(value);
          setPage(1);
          setDetails(undefined);
          setNotice('');
          mutation.reset();
        }}
      >
        <Tab
          aria-controls="discovery-panel-upcoming"
          id="discovery-tab-upcoming"
          label="Upcoming"
          value="upcoming"
        />
        <Tab
          aria-controls="discovery-panel-history"
          id="discovery-tab-history"
          label="History"
          value="history"
        />
      </Tabs>
      {notice && (
        <Alert
          severity={mutation.data?.warning ? 'warning' : 'success'}
          onClose={() => setNotice('')}
        >
          {notice}
        </Alert>
      )}
      {calls.isPending && <Typography role="status">Loading discovery calls…</Typography>}
      {calls.error && (
        <Alert
          severity="error"
          action={<Button onClick={() => void calls.refetch()}>Retry</Button>}
        >
          {calls.error.message}
        </Alert>
      )}
      {!assignment && mutation.error && (
        <Alert
          severity="error"
          action={
            <Button
              onClick={() => {
                mutation.reset();
                void calls.refetch();
              }}
            >
              Refresh
            </Button>
          }
        >
          {mutation.error.message}
        </Alert>
      )}
      {calls.data && !calls.data.configured && (
        <Alert severity="info">
          An administrator needs to configure the discovery call practitioner and appointment type
          in Cliniko settings.
        </Alert>
      )}
      <PortalRecordList
        aria-labelledby={`discovery-tab-${view}`}
        id={`discovery-panel-${view}`}
        resetKey={`${view}:${page}`}
        role="tabpanel"
      >
        <Stack spacing={2}>
          {calls.data?.configured && calls.data.rows.length === 0 && (
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography>
                {view === 'upcoming'
                  ? 'No upcoming discovery calls on this page.'
                  : 'No past discovery calls on this page.'}
              </Typography>
            </Paper>
          )}
          {calls.data?.rows.map(row => (
            <DiscoveryCallCard
              key={row.id}
              row={row}
              accountId={accountId}
              busy={mutation.isPending}
              onDetails={() => setDetails(row)}
              onAssign={() => {
                setNotice('');
                mutation.reset();
                setAssignment(row);
              }}
              onClaim={() => {
                setNotice('');
                mutation.mutate({ practitioner: accountId, row });
              }}
              onUnassign={() => {
                setNotice('');
                mutation.mutate({ practitioner: null, row });
              }}
            />
          ))}
        </Stack>
      </PortalRecordList>
      {(page > 1 || calls.data?.hasNext) && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Button disabled={page === 1 || calls.isFetching} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <Typography color="text.secondary" variant="body2">
            Page {page}
          </Typography>
          <Button
            disabled={!calls.data?.hasNext || calls.isFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </Stack>
      )}
      {assignment && calls.data && (
        <DiscoveryAssignmentDialog
          key={assignment.id}
          row={assignment}
          practitioners={calls.data.practitioners}
          accountId={accountId}
          busy={mutation.isPending}
          error={mutation.error?.message}
          onClose={() => {
            setAssignment(undefined);
            mutation.reset();
          }}
          onSave={practitioner => mutation.mutate({ practitioner, row: assignment })}
        />
      )}
      {details &&
        calls.data?.rows.some(row => row.id === details.id && row.practitioner === accountId) && (
          <DiscoveryCallDetails
            row={details}
            accountId={accountId}
            onClose={() => setDetails(undefined)}
          />
        )}
    </PortalRecordStack>
  );
};
