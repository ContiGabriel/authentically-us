import { type SupervisionAppointment } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { formatMinutes } from '../placement/hours';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { type Dayjs } from 'dayjs';
import { useId, useState } from 'react';
import 'dayjs/locale/en-gb';

const ukDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const compactDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const recordedDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
const slotLabel = (slot: string) =>
  ukDate.format(new Date(slot.slice(0, 10))) + ' at ' + slot.slice(11);
export const SupervisionEntry = ({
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
  const [starts, setStarts] = useState<Dayjs | null>(null);
  const historyId = useId();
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
        bgcolor: brand.surface,
        borderColor: brand.border,
        borderRadius: 2,
        px: { sm: 2, xs: 1.5 },
        py: 1,
        ...(featured && {
          bgcolor: brand.supervisionFeaturedSurface,
          borderColor: brand.supervisionFeaturedBorder,
        }),
        ...(needsAttention && {
          bgcolor: brand.attentionSurface,
          borderColor: brand.attentionBorder,
        }),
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
              md: needsAttention
                ? 'minmax(0, 1fr) minmax(0, 1fr) 16.5rem'
                : 'minmax(0, 1fr) minmax(0, 1fr) 13rem',
              xs: 'minmax(0, 1fr)',
            },
          }}
        >
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography component={featured ? 'h3' : 'h4'} sx={{ fontWeight: 700 }}>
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
              {featured
                ? slotLabel(row.starts)
                : compactDate.format(new Date(row.starts.slice(0, 10)))}
            </Typography>
            {(!featured || row.durationMinutes) && (
              <Typography color="text.secondary" variant="body2">
                {!featured && row.starts.slice(11)}
                {!featured && row.durationMinutes ? ' · ' : ''}
                {row.durationMinutes ? formatMinutes(row.durationMinutes) : ''}
              </Typography>
            )}
            {needsAttention && (
              <Chip color="warning" label="Needs confirmation" size="small" variant="outlined" />
            )}
          </Stack>
          {row.attendedAt ? (
            <Stack spacing={0.25} sx={{ alignItems: 'start', justifySelf: { md: 'end' } }}>
              <Chip color="success" label="Confirmed" size="small" variant="outlined" />
              <Typography color="text.secondary" variant="caption">
                Recorded {recordedDate.format(new Date(row.attendedAt))}
              </Typography>
            </Stack>
          ) : (
            <Stack
              direction="row"
              sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.5, justifySelf: { md: 'end' } }}
            >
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
              <Button
                aria-expanded={editing}
                onClick={() => {
                  if (!editing) setStarts(dayjs(row.starts));
                  setEditing(!editing);
                }}
                size="small"
              >
                {editing ? 'Close editor' : 'Reschedule'}
              </Button>
            </Stack>
          )}
        </Box>
        {row.changes.length > 0 && (
          <Accordion
            disableGutters
            elevation={0}
            square
            sx={{
              '&::before': { display: 'none' },
              backgroundColor: 'transparent',
              borderColor: 'divider',
              borderTop: 1,
              color: 'text.secondary',
              fontSize: '0.875rem',
            }}
          >
            <AccordionSummary
              aria-controls={historyId}
              expandIcon={<ExpandMore fontSize="small" />}
              id={historyId + '-label'}
              sx={{ '& .MuiAccordionSummary-content': { my: 0.75 }, minHeight: 36, px: 0 }}
            >
              Date change history
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, px: 0 }}>
              <Box component="ul" sx={{ m: 0, pl: 3 }}>
                {row.changes.map(change => (
                  <li key={change.changedAt}>
                    {slotLabel(change.from)} → {slotLabel(change.to)} · recorded{' '}
                    {recordedDate.format(new Date(change.changedAt))}
                  </li>
                ))}
              </Box>
            </AccordionDetails>
          </Accordion>
        )}
        {!row.attendedAt && editing && (
          <Stack
            component="form"
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1}
            onSubmit={event => {
              event.preventDefault();
              if (!starts?.isValid()) return;
              save({
                action: 'reschedule',
                id: row.id,
                previousStart: row.starts,
                starts: starts.format('YYYY-MM-DDTHH:mm'),
              });
            }}
          >
            <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
              <DateTimePicker
                ampm={false}
                disabled={busy}
                label="New date and time (UK)"
                onChange={setStarts}
                slotProps={{ textField: { required: true, size: 'small' } }}
                timeSteps={{ minutes: 1 }}
                value={starts}
              />
            </LocalizationProvider>
            <Button
              disabled={busy || !starts?.isValid()}
              type="submit"
              variant="contained"
              sx={{ alignSelf: 'start' }}
            >
              Save date
            </Button>
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};
