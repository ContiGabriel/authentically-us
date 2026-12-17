import { type SupervisionAppointment } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { formatMinutes } from '../placement/hours';
import EventOutlined from '@mui/icons-material/EventOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

const ukDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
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
