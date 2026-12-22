import { workHoursKey } from '../../queries/workHoursQueries';
import {
  practitionerPortal,
  type ManualWorkEntry,
  type WorkEntry,
  type WorkHoursReview,
} from '../../services/practitionerPortal';
import { PortalCountPill } from '../layout/PortalCountPill';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { ManualWorkEntryDialog } from './ManualWorkEntryDialog';
import { WorkHoursEntry } from './WorkHoursEntry';
import { workMonth } from './workHoursGrouping';
import { WorkHistory, WorkHoursSummary, WorkWeeks } from './WorkHoursGroups';
import { WorkHoursReportDialog } from './WorkHoursReportDialog';
import { WorkHoursReviewDialog } from './WorkHoursReviewDialog';
import AddOutlined from '@mui/icons-material/AddOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

const months = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  timeZone: 'Europe/London',
  year: 'numeric',
});
const today = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'Europe/London' });
type View = 'month' | 'history' | 'pending';
export const PractitionerWorkHours = ({ accountId }: { accountId: string }) => {
  const [view, setView] = useState<View>('month');
  const [selected, setSelected] = useState<WorkEntry>();
  const [manualOpen, setManualOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const cache = useQueryClient();
  const key = workHoursKey(accountId);
  const report = useQuery({
    queryFn: () => practitionerPortal.workHours(),
    queryKey: [...key, 'records'],
    refetchInterval: 60_000,
    retry: false,
  });
  const invalidate = () => cache.invalidateQueries({ queryKey: key });
  const add = useMutation({
    mutationFn: (entry: ManualWorkEntry) => practitionerPortal.addWorkHours(entry),
    onError: async () => {
      await invalidate();
    },
    onSuccess: async (_, entry) => {
      setManualOpen(false);
      setNotice('Manual work hours added.');
      setView(entry.date.startsWith(workMonth()) ? 'month' : 'history');
      await invalidate();
    },
  });
  const save = useMutation({
    mutationFn: (input: WorkHoursReview) => practitionerPortal.updateWorkHours(input),
    onError: async () => {
      await invalidate();
    },
    onSuccess: async () => {
      setSelected(undefined);
      setNotice('Work hours updated.');
      await invalidate();
    },
  });
  const refresh = useMutation({
    mutationFn: () =>
      practitionerPortal.refreshWorkHours({ from: workMonth() + '-01', to: today.format() }),
    onSuccess: async result => {
      if (result.sync.status === 'synced') setNotice('Work hours refreshed.');
      await invalidate();
    },
  });
  const rows = report.data?.rows ?? [];
  const monthDate = new Date(report.dataUpdatedAt);
  const month = workMonth(monthDate);
  const current = rows.filter(row => row.date.startsWith(month));
  const history = rows.filter(row => !row.date.startsWith(month));
  const pending = rows.filter(row => row.status === 'pending');
  const earliestDate = rows
    .filter(row => row.status === 'confirmed')
    .reduce<string | undefined>(
      (earliest, row) => (!earliest || row.date < earliest ? row.date : earliest),
      undefined,
    );
  const review = (row: WorkEntry) => {
    save.reset();
    setNotice('');
    setSelected(row);
  };
  const sync = report.data?.sync;
  return (
    <PortalRecordStack spacing={2}>
      <Stack spacing={1}>
        <Typography color="text.secondary">
          Review completed appointments and confirm the hours you actually worked. Your saved log is
          retained independently of Cliniko.
        </Typography>
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{ alignItems: { sm: 'center' }, flexWrap: 'wrap' }}
          useFlexGap
        >
          <Button
            startIcon={<AddOutlined />}
            variant="contained"
            onClick={() => {
              add.reset();
              setNotice('');
              setManualOpen(true);
            }}
          >
            Add manual entry
          </Button>
          <Button
            startIcon={<DownloadOutlined />}
            variant="outlined"
            onClick={() => setReportOpen(true)}
          >
            Download report
          </Button>
          <Button
            startIcon={<RefreshOutlined />}
            variant="outlined"
            disabled={refresh.isPending || sync?.status === 'disconnected'}
            onClick={() => {
              setNotice('');
              refresh.mutate();
            }}
            sx={{ flexShrink: 0 }}
          >
            Refresh this month
          </Button>
        </Stack>
      </Stack>
      {(sync?.status === 'delayed' || refresh.data?.sync.status === 'delayed') && (
        <Alert severity="warning">
          Cliniko could not be refreshed. Your saved entries are still available. The next
          synchronisation will try again.
        </Alert>
      )}
      {sync?.status === 'disconnected' && (
        <Alert severity="info">
          Cliniko is not connected. You can still review and edit your saved work hours.
        </Alert>
      )}
      {notice && <Alert severity="success">{notice}</Alert>}
      {refresh.error && <Alert severity="error">{refresh.error.message}</Alert>}
      {report.isPending && <Typography role="status">Loading saved work hours…</Typography>}
      {report.error && <Alert severity="error">{report.error.message}</Alert>}
      {report.data && (
        <>
          <Tabs
            value={view}
            onChange={(_, value: View) => setView(value)}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="Work hours views"
          >
            <Tab value="month" label="This month" id="work-tab-month" aria-controls="work-panel" />
            <Tab
              value="pending"
              label={
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <span>Needs review</span>
                  {pending.length > 0 && <PortalCountPill count={pending.length} />}
                </Stack>
              }
              id="work-tab-pending"
              aria-label={`Needs review (${pending.length})`}
              aria-controls="work-panel"
            />
            <Tab value="history" label="History" id="work-tab-history" aria-controls="work-panel" />
          </Tabs>
          {view === 'month' && (
            <Paper variant="outlined" sx={{ borderRadius: 2, p: { sm: 2, xs: 1.5 } }}>
              <Stack spacing={1.5}>
                <Typography component="h2" variant="h6">
                  {months.format(monthDate)}
                </Typography>
                <WorkHoursSummary rows={current} />
              </Stack>
            </Paper>
          )}
          <PortalRecordList
            id="work-panel"
            role="tabpanel"
            aria-labelledby={`work-tab-${view}`}
            resetKey={view}
          >
            {view === 'month' &&
              (current.length ? (
                <WorkWeeks rows={current} review={review} expandFirst />
              ) : (
                <Typography color="text.secondary">No work hours recorded this month.</Typography>
              ))}
            {view === 'history' &&
              (history.length ? (
                <WorkHistory rows={history} review={review} />
              ) : (
                <Typography color="text.secondary">
                  No work hours recorded in previous months.
                </Typography>
              ))}
            {view === 'pending' &&
              (pending.length ? (
                <Stack spacing={1}>
                  {pending.map(row => (
                    <WorkHoursEntry key={row.id} row={row} onReview={() => review(row)} />
                  ))}
                </Stack>
              ) : (
                <Typography color="text.secondary">
                  You are up to date with your work hours.
                </Typography>
              ))}
          </PortalRecordList>
        </>
      )}
      {selected && (
        <WorkHoursReviewDialog
          row={selected}
          busy={save.isPending}
          error={save.error?.message}
          close={() => setSelected(undefined)}
          save={save.mutate}
        />
      )}
      {manualOpen && (
        <ManualWorkEntryDialog
          busy={add.isPending}
          error={add.error?.message}
          close={() => setManualOpen(false)}
          save={add.mutate}
        />
      )}
      {reportOpen && (
        <WorkHoursReportDialog close={() => setReportOpen(false)} earliestDate={earliestDate} />
      )}
    </PortalRecordStack>
  );
};
