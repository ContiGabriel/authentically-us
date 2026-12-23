import {
  discoveryCalls,
  type DiscoveryCall,
  type DiscoveryPeriod,
} from '../../services/discoveryCalls';
import { portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { portalSplitBodySx, portalSplitPanelSx } from '../../theme/portalSplitStyles';
import { brand } from '../../theme/tokens';
import { DiscoveryCallWorkspace } from './discovery/DiscoveryCallWorkspace';
import { DiscoveryAssignmentDialog } from './DiscoveryAssignmentDialog';
import { DiscoveryCallDetails } from './DiscoveryCallDetails';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export const PractitionerDiscoveryCalls = ({ accountId }: { accountId: string }) => {
  const [view, setView] = useState<DiscoveryPeriod>('upcoming');
  const [page, setPage] = useState(1);
  const [showCancelled, setShowCancelled] = useState(false);
  const [assignment, setAssignment] = useState<DiscoveryCall>();
  const [details, setDetails] = useState<DiscoveryCall>();
  const [notice, setNotice] = useState('');
  const cache = useQueryClient();
  const key = ['practitioner-private', accountId, 'discovery-calls'] as const;
  const calls = useQuery({
    queryFn: ({ signal }) => discoveryCalls.list(view, page, signal, showCancelled),
    queryKey: [...key, view, page, showCancelled],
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
  const detailRow =
    details &&
    calls.data?.rows.find(
      row => row.id === details.id && row.practitioner === accountId && row.status !== 'cancelled',
    );
  return (
    <Paper
      component="section"
      aria-label="Discovery calls"
      variant="outlined"
      sx={portalSplitPanelSx}
    >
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
        sx={{
          '& .MuiTab-root': {
            flex: '0 1 auto',
            fontWeight: 700,
            minHeight: '3.5rem',
            minWidth: 0,
            px: { sm: 2, xs: 1.25 },
            textTransform: 'none',
          },
          bgcolor: brand.aboutSurface,
          borderBottom: `1px solid ${brand.border}`,
          flexShrink: 0,
          px: { sm: 1.5, xs: 0.5 },
        }}
      >
        <Tab
          aria-controls="discovery-panel-upcoming"
          icon={<CalendarMonthOutlined fontSize="small" />}
          iconPosition="start"
          id="discovery-tab-upcoming"
          label="Upcoming"
          value="upcoming"
        />
        <Tab
          aria-controls="discovery-panel-history"
          icon={<HistoryOutlined fontSize="small" />}
          iconPosition="start"
          id="discovery-tab-history"
          label="History"
          value="history"
        />
      </Tabs>
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        sx={{
          alignItems: { sm: 'center', xs: 'flex-start' },
          borderBottom: `1px solid ${brand.border}`,
          flexShrink: 0,
          gap: 1,
          px: 2,
          py: 1,
        }}
      >
        <Typography color="text.secondary" variant="body2" sx={{ flex: 1 }}>
          Assignments update the Cliniko calendar. Completed assigned calls appear in Work hours for
          review.
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={showCancelled}
              onChange={(_, checked) => {
                setShowCancelled(checked);
                setPage(1);
                setDetails(undefined);
              }}
              size="small"
              slotProps={{ input: { role: 'switch' } }}
            />
          }
          label="Show cancelled"
          sx={{
            '& .MuiFormControlLabel-label': { fontSize: '.875rem', fontWeight: 650 },
            flexShrink: 0,
            m: 0,
          }}
        />
      </Stack>
      {notice && (
        <Alert
          severity={mutation.data?.warning ? 'warning' : 'success'}
          onClose={() => setNotice('')}
          sx={{ flexShrink: 0, m: 1.5 }}
        >
          {notice}
        </Alert>
      )}
      {calls.error && (
        <Alert
          severity="error"
          action={<Button onClick={() => void calls.refetch()}>Retry</Button>}
          sx={{ flexShrink: 0, m: 1.5 }}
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
          sx={{ flexShrink: 0, m: 1.5 }}
        >
          {mutation.error.message}
        </Alert>
      )}
      {calls.data && !calls.data.configured && (
        <Alert severity="info" sx={{ m: 1.5 }}>
          An administrator needs to configure the discovery call practitioner and appointment type
          in Cliniko settings.
        </Alert>
      )}
      <Box
        aria-labelledby={`discovery-tab-${view}`}
        id={`discovery-panel-${view}`}
        role="tabpanel"
        sx={portalSplitBodySx}
      >
        {calls.isPending ? (
          <Stack
            direction="row"
            role="status"
            spacing={1.5}
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              p: 4,
              [portalWorkspaceMedia]: { flex: 1 },
            }}
          >
            <CircularProgress size={22} />
            <Typography color="text.secondary">Loading discovery calls…</Typography>
          </Stack>
        ) : calls.data?.configured && calls.data.rows.length ? (
          <DiscoveryCallWorkspace
            key={`${view}:${page}:${showCancelled}`}
            accountId={accountId}
            busy={mutation.isPending}
            calls={calls.data.rows}
            onDetails={setDetails}
            onAssign={row => {
              setNotice('');
              mutation.reset();
              setAssignment(row);
            }}
            onClaim={row => {
              setNotice('');
              mutation.mutate({ practitioner: accountId, row });
            }}
            onUnassign={row => {
              setNotice('');
              mutation.mutate({ practitioner: null, row });
            }}
          />
        ) : (
          calls.data?.configured && (
            <Stack
              spacing={1.5}
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
                p: { sm: 5, xs: 3 },
                [portalWorkspaceMedia]: { flex: 1 },
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  alignItems: 'center',
                  bgcolor: brand.tint,
                  borderRadius: '50%',
                  color: brand.teal,
                  display: 'flex',
                  height: '3.5rem',
                  justifyContent: 'center',
                  width: '3.5rem',
                }}
              >
                {view === 'upcoming' ? <PhoneOutlined /> : <HistoryOutlined />}
              </Box>
              <Typography sx={{ color: brand.teal, fontWeight: 700 }}>
                {view === 'upcoming'
                  ? 'No upcoming discovery calls on this page.'
                  : 'No past discovery calls on this page.'}
              </Typography>
            </Stack>
          )
        )}
        {(page > 1 || calls.data?.hasNext) && (
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: 'center',
              borderTop: `1px solid ${brand.border}`,
              flexShrink: 0,
              justifyContent: 'space-between',
              p: 1.25,
            }}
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
      </Box>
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
      {detailRow && (
        <DiscoveryCallDetails
          row={detailRow}
          accountId={accountId}
          onClose={() => setDetails(undefined)}
        />
      )}
    </Paper>
  );
};
