import { practitionerPortal, type SupervisionAppointment } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { SupervisionEntry } from './SupervisionEntry';
import { SupervisionScheduleDialog } from './SupervisionScheduleDialog';
import { SupervisionYears } from './SupervisionYears';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import type { useSupervisionRecords } from './useSupervisionRecords';

type SupervisionTab = 'upcoming' | 'confirmed' | 'attention';

export const PractitionerSupervision = ({
  records,
}: {
  records: ReturnType<typeof useSupervisionRecords>;
}) => {
  const [selectedTab, setSelectedTab] = useState<SupervisionTab>('upcoming');
  const [scheduling, setScheduling] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLButtonElement | null>(null);
  const compact = useMediaQuery('(max-width: 699px)');
  const menuId = useId();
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
  const tabOptions: { count?: number; label: string; value: SupervisionTab }[] = [
    { label: 'Upcoming', value: 'upcoming' },
    { label: 'Confirmed', value: 'confirmed' },
    ...(attentionCount > 0
      ? [{ count: attentionCount, label: 'Needs confirmation', value: 'attention' as const }]
      : []),
  ];
  const currentTab = tabOptions.find(tab => tab.value === recordTab) ?? tabOptions[0];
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
    <PortalRecordStack spacing={1.5}>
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
      <Typography color="text.secondary" variant="body2">
        Confirm attendance after each appointment. Confirmed entries are locked and date changes are
        recorded.
      </Typography>
      {compact ? (
        <Box component="nav" aria-label="Supervision record">
          <Button
            aria-controls={menuAnchor ? menuId : undefined}
            aria-expanded={Boolean(menuAnchor)}
            aria-haspopup="menu"
            aria-label={`Supervision record. Current section: ${currentTab.label}${
              currentTab.count ? `, ${currentTab.count} awaiting confirmation` : ''
            }`}
            endIcon={<ExpandMore />}
            fullWidth
            id={`${menuId}-trigger`}
            onClick={event => setMenuAnchor(event.currentTarget)}
            sx={{
              '& .MuiButton-endIcon': { ml: 'auto' },
              bgcolor: brand.tint,
              borderColor: brand.border,
              color: brand.teal,
              gap: 1,
              justifyContent: 'flex-start',
              minHeight: 46,
              textAlign: 'start',
              textTransform: 'none',
            }}
            variant="outlined"
          >
            {currentTab.label}
            {currentTab.count && currentTab.count > 0 && (
              <Chip aria-hidden color="warning" label={currentTab.count} size="small" />
            )}
          </Button>
          <Menu
            anchorEl={menuAnchor}
            anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
            slotProps={{
              list: { 'aria-labelledby': `${menuId}-trigger`, id: menuId },
              paper: { sx: { minWidth: 'min(16rem, calc(100vw - 2rem))', mt: 0.5 } },
            }}
          >
            {tabOptions.map(tab => (
              <MenuItem
                aria-label={
                  tab.count ? `${tab.label}, ${tab.count} awaiting confirmation` : tab.label
                }
                key={tab.value}
                onClick={() => {
                  setSelectedTab(tab.value);
                  setMenuAnchor(null);
                }}
                selected={recordTab === tab.value}
                sx={{
                  gap: 1.5,
                  justifyContent: 'space-between',
                  minHeight: 44,
                  whiteSpace: 'normal',
                }}
              >
                {tab.label}
                {tab.count && tab.count > 0 && (
                  <Chip aria-hidden color="warning" label={tab.count} size="small" />
                )}
              </MenuItem>
            ))}
          </Menu>
        </Box>
      ) : (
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
      )}
      <PortalRecordList
        aria-labelledby={compact ? `${menuId}-trigger` : `supervision-tab-${recordTab}`}
        id={`supervision-panel-${recordTab}`}
        resetKey={recordTab}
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
      </PortalRecordList>
    </PortalRecordStack>
  );
};
