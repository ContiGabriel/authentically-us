import { practitionerPortal, type SupervisionAppointment } from '../services/practitionerPortal';
import { brand } from '../theme/tokens';
import { formatMinutes, HoursRange, recentRange } from './PlacementHours';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { Dayjs } from 'dayjs';
import 'dayjs/locale/en-gb';

const ukDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const workDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const recordedDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
const slotLabel = (slot: string) =>
  ukDate.format(new Date(slot.slice(0, 10))) + ' at ' + slot.slice(11);
const card = { borderRadius: 2, p: { sm: 3, xs: 2 } };

export const PractitionerWorkHours = ({ accountId }: { accountId: string }) => {
  const [range, setRange] = useState(recentRange);
  const report = useQuery({
    queryFn: () => practitionerPortal.workHours(range),
    queryKey: ['practitioner-private', accountId, 'work-hours', range],
    retry: false,
  });
  const totals = report.data?.rows.reduce(
    (sum, row) => ({
      admin: sum.admin + row.adminMinutes,
      contact: sum.contact + row.contactMinutes,
      sessions: sum.sessions + row.sessions,
    }),
    { admin: 0, contact: 0, sessions: 0 },
  );
  return (
    <Stack spacing={2}>
      <Typography color="text.secondary">
        Hours from individual Cliniko appointments marked as attended. A 50-minute session includes
        10 minutes of admin.
      </Typography>
      <HoursRange change={setRange} range={range} />
      {report.isPending && <p role="status">Loading work hours…</p>}
      {report.error && <Alert severity="error">{report.error.message}</Alert>}
      {report.data && totals && (
        <>
          <Paper
            variant="outlined"
            sx={{ ...card, bgcolor: brand.tint, borderColor: brand.border }}
          >
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <ScheduleOutlined aria-hidden sx={{ color: brand.teal, fontSize: 32 }} />
                <Box>
                  <Typography component="h2" variant="body2">
                    Total hours worked
                  </Typography>
                  <Typography
                    sx={{ color: brand.teal, fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}
                    variant="h4"
                  >
                    {formatMinutes(totals.contact + totals.admin)}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {workDate.formatRange(new Date(range.from), new Date(range.to))}
                  </Typography>
                </Box>
              </Stack>
              <Box
                component="dl"
                sx={{
                  display: 'grid',
                  gap: 1,
                  gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))',
                  m: 0,
                }}
              >
                {[
                  ['Client contact', formatMinutes(totals.contact)],
                  ['Admin time', formatMinutes(totals.admin)],
                  ['Attended sessions', totals.sessions],
                ].map(([label, value]) => (
                  <Box key={label} sx={{ bgcolor: brand.surface, borderRadius: 1.5, p: 1.25 }}>
                    <Typography component="dt" color="text.secondary" variant="body2">
                      {label}
                    </Typography>
                    <Typography
                      component="dd"
                      sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700, m: 0 }}
                      variant="h6"
                    >
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Stack>
          </Paper>
          <Paper variant="outlined" sx={card}>
            <Typography component="h2" variant="h6">
              Daily breakdown
            </Typography>
            {report.data.rows.length === 0 && (
              <Typography>No attended appointments in this period.</Typography>
            )}
            {report.data.rows.map(row => (
              <Stack
                key={row.date}
                direction={{ sm: 'row', xs: 'column' }}
                spacing={1}
                sx={{
                  borderColor: 'divider',
                  borderTop: 1,
                  justifyContent: 'space-between',
                  mt: 1.5,
                  pt: 1.5,
                }}
              >
                <div>
                  <Typography component="strong">{ukDate.format(new Date(row.date))}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {row.sessions} {row.sessions === 1 ? 'session' : 'sessions'} ·{' '}
                    {formatMinutes(row.contactMinutes)} client contact ·{' '}
                    {formatMinutes(row.adminMinutes)} admin
                  </Typography>
                </div>
                <Typography sx={{ fontWeight: 700 }}>
                  {formatMinutes(row.contactMinutes + row.adminMinutes)}
                </Typography>
              </Stack>
            ))}
          </Paper>
        </>
      )}
    </Stack>
  );
};

const SupervisionEntry = ({
  busy,
  featured = false,
  needsAttention,
  row,
  save,
}: {
  busy: boolean;
  featured?: boolean;
  needsAttention?: boolean;
  row: SupervisionAppointment;
  save: (input: object) => void;
}) => {
  const [editing, setEditing] = useState(false);
  // Older entries sometimes used the contact field for a supervisor's surname.
  const legacySurname =
    row.durationMinutes == null &&
    !/\s/u.test(row.supervisor.trim()) &&
    row.contact?.trim().match(/^\p{L}[\p{L}\p{M}'’-]*$/u)?.[0];
  const supervisorName = legacySurname
    ? row.supervisor.trim() + ' ' + legacySurname
    : row.supervisor;
  return (
    <Paper
      component={featured ? 'section' : 'li'}
      variant="outlined"
      sx={{
        borderRadius: 2,
        px: { sm: 2, xs: 1.5 },
        py: 1,
        ...(featured && { bgcolor: '#f2f7ef', borderColor: '#cbdccb' }),
        ...(needsAttention && { bgcolor: '#fffbf1', borderColor: '#e5c785' }),
      }}
    >
      <Stack spacing={1}>
        {featured && (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <EventOutlined color="primary" />
            <Typography component="h2" variant="h6">
              Next supervision appointment
            </Typography>
          </Stack>
        )}
        <Box
          sx={{
            alignItems: 'center',
            display: 'grid',
            gap: 1,
            gridTemplateColumns: {
              md: 'minmax(0, 1fr) minmax(0, 1.25fr) auto',
              xs: 'minmax(0, 1fr)',
            },
          }}
        >
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography component="h3" noWrap sx={{ fontWeight: 700 }} title={supervisorName}>
              {supervisorName}
            </Typography>
            {row.contact && !legacySurname && (
              <Typography color="text.secondary" variant="body2">
                {row.contact}
              </Typography>
            )}
            {row.telephone && (
              <Typography color="text.secondary" variant="body2">
                {row.telephone}
              </Typography>
            )}
          </Box>
          <Stack spacing={0.5} sx={{ alignItems: 'start' }}>
            <Typography component="time" dateTime={row.starts} variant="body2">
              {slotLabel(row.starts)} (UK time)
              {row.durationMinutes ? ' · ' + formatMinutes(row.durationMinutes) : ''}
            </Typography>
            {needsAttention && (
              <Chip color="warning" label="Needs confirmation" size="small" variant="outlined" />
            )}
          </Stack>
          {row.attendedAt ? (
            <Stack spacing={0.25} sx={{ alignItems: 'start' }}>
              <Chip color="success" label="Confirmed" size="small" variant="outlined" />
              <Typography color="text.secondary" variant="caption">
                {recordedDate.format(new Date(row.attendedAt))}
              </Typography>
            </Stack>
          ) : (
            <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
              {needsAttention && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={false}
                      disabled={busy}
                      onChange={() =>
                        save({ action: 'attend', id: row.id, previousStart: row.starts })
                      }
                      size="small"
                    />
                  }
                  label="Confirm I attended"
                  slotProps={{ typography: { variant: 'body2' } }}
                  sx={{ ml: 0, mr: 0.5 }}
                />
              )}
              <Button aria-expanded={editing} onClick={() => setEditing(!editing)} size="small">
                {editing ? 'Close editor' : 'Reschedule'}
              </Button>
            </Stack>
          )}
        </Box>
        {row.changes.length > 0 && (
          <Box
            component="details"
            sx={{
              '& summary': { cursor: 'pointer', width: 'fit-content' },
              borderColor: 'divider',
              borderTop: 1,
              color: 'text.secondary',
              fontSize: '0.875rem',
              pt: 0.75,
            }}
          >
            <summary>Date change history</summary>
            <ul>
              {row.changes.map(change => (
                <li key={change.changedAt}>
                  {slotLabel(change.from)} → {slotLabel(change.to)} · recorded{' '}
                  {recordedDate.format(new Date(change.changedAt))}
                </li>
              ))}
            </ul>
          </Box>
        )}
        {!row.attendedAt && editing && (
          <Stack
            component="form"
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1}
            onSubmit={event => {
              event.preventDefault();
              save({
                action: 'reschedule',
                id: row.id,
                previousStart: row.starts,
                starts: new FormData(event.currentTarget).get('starts'),
              });
            }}
          >
            <TextField
              defaultValue={row.starts}
              label="New date and time (UK)"
              name="starts"
              required
              size="small"
              type="datetime-local"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <Button disabled={busy} type="submit" variant="contained" sx={{ alignSelf: 'start' }}>
              Save date
            </Button>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

const ukSlotTime = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
const currentUkSlot = () => ukSlotTime.format(new Date()).replace(' ', 'T');

export const useSupervisionRecords = (accountId?: string) => {
  const [now, setNow] = useState(currentUkSlot);
  useEffect(() => {
    if (!accountId) return;
    const timer = window.setInterval(() => setNow(currentUkSlot()), 30_000);
    return () => window.clearInterval(timer);
  }, [accountId]);
  const queryKey = ['practitioner-private', accountId, 'supervision'];
  const schedule = useQuery({
    enabled: Boolean(accountId),
    queryFn: practitionerPortal.supervision,
    queryKey,
    retry: false,
  });
  const needsAttention = (row: SupervisionAppointment) => !row.attendedAt && row.starts < now;
  return { needsAttention, now, queryKey, schedule };
};

type SupervisionTab = 'upcoming' | 'confirmed' | 'attention';

export const PractitionerSupervision = ({
  records,
}: {
  records: ReturnType<typeof useSupervisionRecords>;
}) => {
  const [repeat, setRepeat] = useState('once');
  const [selectedTab, setSelectedTab] = useState<SupervisionTab>('upcoming');
  const [scheduling, setScheduling] = useState(false);
  const [start, setStart] = useState<Dayjs | null>(null);
  const [end, setEnd] = useState<Dayjs | null>(null);
  const [formError, setFormError] = useState('');
  const { needsAttention, now, queryKey, schedule } = records;
  const hasPastSessions = Boolean(start?.isValid() && start.format('YYYY-MM-DDTHH:mm') < now);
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
      <Dialog
        aria-labelledby="schedule-supervision-title"
        fullWidth
        maxWidth="sm"
        onClose={() => {
          if (!update.isPending) setScheduling(false);
        }}
        open={scheduling}
      >
        <Box
          component="form"
          onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            if (!start?.isValid() || (repeat !== 'once' && !end?.isValid())) {
              setFormError(
                'Enter a valid start date and time and, for a repeating session, an end date.',
              );
              return;
            }
            setFormError('');
            const fields = new FormData(form);
            update.mutate(
              {
                ...Object.fromEntries(fields),
                action: 'schedule',
                confirmPastAttendance: hasPastSessions && fields.has('confirmPastAttendance'),
                repeat,
                starts: start.format('YYYY-MM-DDTHH:mm'),
                until: end?.format('YYYY-MM-DD'),
              },
              {
                onSuccess: () => setScheduling(false),
              },
            );
          }}
        >
          <DialogTitle
            id="schedule-supervision-title"
            sx={{ bgcolor: brand.tint, color: brand.teal }}
          >
            <Stack component="span" direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <EventOutlined /> <span>Schedule supervision</span>
            </Stack>
          </DialogTitle>
          <DialogContent dividers sx={{ py: 2.5 }}>
            {(formError || update.error) && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError || update.error?.message}
              </Alert>
            )}
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { sm: 'repeat(2, minmax(0, 1fr))', xs: 'minmax(0, 1fr)' },
              }}
            >
              <Typography
                component="h3"
                variant="subtitle2"
                sx={{ color: brand.teal, fontWeight: 700, gridColumn: '1 / -1' }}
              >
                Supervisor details
              </Typography>
              <TextField
                label="Supervisor first name and surname"
                name="supervisor"
                required
                slotProps={{ htmlInput: { maxLength: 160 } }}
                sx={{ gridColumn: '1 / -1' }}
              />
              <TextField
                label="Telephone (optional)"
                name="telephone"
                type="tel"
                slotProps={{ htmlInput: { maxLength: 40 } }}
              />
              <TextField
                label="Supervisor contact (optional)"
                name="contact"
                slotProps={{ htmlInput: { maxLength: 254 } }}
              />
              <Divider sx={{ gridColumn: '1 / -1' }} />
              <Typography
                component="h3"
                variant="subtitle2"
                sx={{ color: brand.teal, fontWeight: 700, gridColumn: '1 / -1' }}
              >
                Session details
              </Typography>
              <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  ampm={false}
                  label="First date and time (UK)"
                  onChange={setStart}
                  slotProps={{ textField: { fullWidth: true, required: true } }}
                  timeSteps={{ minutes: 1 }}
                  value={start}
                />
                <TextField
                  defaultValue={60}
                  label="Session duration (minutes)"
                  name="durationMinutes"
                  required
                  type="number"
                  slotProps={{ htmlInput: { max: 480, min: 1, step: 1 } }}
                />
                <TextField
                  label="Repeat"
                  select
                  value={repeat}
                  onChange={event => setRepeat(event.target.value)}
                >
                  <MenuItem value="once">Does not repeat</MenuItem>
                  <MenuItem value="weekly">Every week</MenuItem>
                  <MenuItem value="fortnightly">Every two weeks</MenuItem>
                  <MenuItem value="four-weekly">Every four weeks</MenuItem>
                </TextField>
                {repeat !== 'once' && (
                  <DatePicker
                    label="Repeat until (inclusive)"
                    minDate={start?.isValid() ? start.startOf('day') : undefined}
                    onChange={setEnd}
                    slotProps={{ textField: { fullWidth: true, required: true } }}
                    value={end}
                  />
                )}
              </LocalizationProvider>
              {hasPastSessions && (
                <Box
                  sx={{
                    bgcolor: brand.tint,
                    borderRadius: 2,
                    gridColumn: '1 / -1',
                    px: 1.5,
                    py: 0.5,
                  }}
                >
                  <FormControlLabel
                    control={<Checkbox name="confirmPastAttendance" />}
                    label={
                      repeat === 'once'
                        ? 'I attended this session'
                        : 'I attended all past sessions in this schedule'
                    }
                  />
                </Box>
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button disabled={update.isPending} onClick={() => setScheduling(false)}>
              Cancel
            </Button>
            <Button disabled={update.isPending} type="submit" variant="contained">
              Save schedule
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Typography component="h2" variant="h6">
          Supervision record
        </Typography>
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Button href={practitionerPortal.supervisionCsv} variant="outlined">
            Download audit CSV
          </Button>
          <Button
            disabled={update.isPending}
            onClick={() => {
              update.reset();
              setRepeat('once');
              setStart(null);
              setEnd(null);
              setFormError('');
              setScheduling(true);
            }}
            variant="contained"
          >
            Schedule supervision
          </Button>
        </Stack>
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
          <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {visibleRows.map(row => (
              <SupervisionEntry
                key={row.id + row.starts}
                busy={update.isPending}
                needsAttention={needsAttention(row)}
                row={row}
                save={update.mutate}
              />
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
};
