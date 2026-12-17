import { practitionerPortal, type SupervisionAppointment } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { SupervisionEntry } from './SupervisionEntry';
import { SupervisionScheduleDialog } from './SupervisionScheduleDialog';
import { SupervisionYears } from './SupervisionYears';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { useSupervisionRecords } from './useSupervisionRecords';

type SupervisionTab = 'upcoming' | 'confirmed' | 'attention';

export const PractitionerSupervision = ({
  records,
}: {
  records: ReturnType<typeof useSupervisionRecords>;
}) => {
  const [selectedTab, setSelectedTab] = useState<SupervisionTab>('upcoming');
  const [scheduling, setScheduling] = useState(false);
  const { needsAttention, now, queryKey, schedule } = records;
  const cache = useQueryClient();
  const update = useMutation({
    gcTime: 0,
    mutationFn: practitionerPortal.updateSupervision,
    onSuccess: () => cache.invalidateQueries({ queryKey }),
  });
  const next = schedule.data?.rows.reduce<SupervisionAppointment | undefined>(
    (earliest, row) =>
      !row.attendedAt && row.starts >= now && (!earliest || row.starts < earliest.starts)
        ? row
        : earliest,
    undefined,
  );
  const rows = schedule.data?.rows ?? [];
  const attentionCount = rows.filter(needsAttention).length;
  const recordTab = selectedTab === 'attention' && !attentionCount ? 'confirmed' : selectedTab;
  const visibleRows = rows
    .filter(row => {
      if (recordTab === 'confirmed') return Boolean(row.attendedAt);
      if (recordTab === 'attention') return needsAttention(row);
      return !row.attendedAt && row.starts >= now && row.id !== next?.id;
    })
    .sort((first, second) =>
      recordTab === 'upcoming'
        ? first.starts.localeCompare(second.starts)
        : second.starts.localeCompare(first.starts),
    );
  return (
    <Stack spacing={3}>
      {schedule.error && <Alert severity="error">{schedule.error.message}</Alert>}
      {update.error && !scheduling && <Alert severity="error">{update.error.message}</Alert>}
      {update.isSuccess && <Alert severity="success">Supervision record saved.</Alert>}
      {schedule.isPending && <p role="status">Loading supervision appointments…</p>}
      {next && (
        <SupervisionEntry
          key={next.id + next.starts}
          busy={update.isPending}
          featured
          row={next}
          save={update.mutate}
        />
      )}
      {scheduling && (
        <SupervisionScheduleDialog
          busy={update.isPending}
          error={update.error}
          now={now}
          onClose={() => setScheduling(false)}
          onSchedule={input => update.mutate(input, { onSuccess: () => setScheduling(false) })}
        />
      )}
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Typography component="h2" variant="h6">
          Supervision record
        </Typography>
        <Box
          sx={{
            '& .MuiButton-root': {
              lineHeight: 1.2,
              minHeight: 44,
              px: { sm: 2, xs: 1.25 },
              textTransform: 'none',
            },
            display: 'grid',
            gap: 1,
            gridTemplateColumns: {
              sm: 'auto auto',
              xs: 'repeat(auto-fit, minmax(min(100%, 7.75rem), 1fr))',
            },
          }}
        >
          <Button
            disabled={update.isPending}
            onClick={() => {
              update.reset();
              setScheduling(true);
            }}
            startIcon={<EventAvailableOutlined />}
            variant="contained"
          >
            Schedule supervision
          </Button>
          <Button
            aria-label="Download supervision audit CSV"
            href={practitionerPortal.supervisionCsv}
            startIcon={<DownloadOutlined />}
            variant="outlined"
          >
            Audit CSV
          </Button>
        </Box>
      </Stack>
      <Typography color="text.secondary">
        Confirm attendance after each appointment. Confirmed entries are locked and date changes are
        recorded.
      </Typography>
      <Tabs
        aria-label="Supervision record"
        onChange={(_, value: SupervisionTab) => setSelectedTab(value)}
        scrollButtons="auto"
        sx={{
          '& .MuiTab-root': { textTransform: 'none' },
          borderBottom: `1px solid ${brand.border}`,
        }}
        value={recordTab}
        variant="scrollable"
      >
        <Tab
          aria-controls="supervision-panel-upcoming"
          id="supervision-tab-upcoming"
          label="Upcoming"
          value="upcoming"
        />
        <Tab
          aria-controls="supervision-panel-confirmed"
          id="supervision-tab-confirmed"
          label="Confirmed"
          value="confirmed"
        />
        {attentionCount > 0 && (
          <Tab
            aria-controls="supervision-panel-attention"
            id="supervision-tab-attention"
            label={
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <span>Needs confirmation</span>
                <Chip
                  aria-label={attentionCount + ' awaiting confirmation'}
                  color="warning"
                  label={attentionCount}
                  size="small"
                />
              </Stack>
            }
            value="attention"
          />
        )}
      </Tabs>
      <Box
        aria-labelledby={`supervision-tab-${recordTab}`}
        id={`supervision-panel-${recordTab}`}
        role="tabpanel"
      >
        {schedule.data && visibleRows.length === 0 && (
          <Typography color="text.secondary">
            {recordTab === 'confirmed'
              ? 'No confirmed appointments.'
              : next
                ? 'No other upcoming appointments.'
                : 'No upcoming appointments.'}
          </Typography>
        )}
        {visibleRows.length > 0 && (
          <SupervisionYears
            busy={update.isPending}
            key={recordTab}
            needsAttention={needsAttention}
            rows={visibleRows}
            save={update.mutate}
          />
        )}
      </Box>
    </Stack>
  );
};
