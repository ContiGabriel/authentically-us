import { brand } from '../../theme/tokens';
import EventOutlined from '@mui/icons-material/EventOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useState } from 'react';
import type { Dayjs } from 'dayjs';
import 'dayjs/locale/en-gb';

export const SupervisionScheduleDialog = ({
  busy,
  error,
  now,
  onClose,
  onSchedule,
}: {
  busy: boolean;
  error: Error | null;
  now: string;
  onClose: () => void;
  onSchedule: (input: object) => void;
}) => {
  const [repeat, setRepeat] = useState('once');
  const [start, setStart] = useState<Dayjs | null>(null);
  const [end, setEnd] = useState<Dayjs | null>(null);
  const [formError, setFormError] = useState('');
  const hasPastSessions = Boolean(start?.isValid() && start.format('YYYY-MM-DDTHH:mm') < now);
  return (
    <Dialog
      aria-labelledby="schedule-supervision-title"
      fullWidth
      maxWidth="sm"
      onClose={() => {
        if (!busy) onClose();
      }}
      open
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
          onSchedule({
            ...Object.fromEntries(fields),
            action: 'schedule',
            confirmPastAttendance: hasPastSessions && fields.has('confirmPastAttendance'),
            repeat,
            starts: start.format('YYYY-MM-DDTHH:mm'),
            until: end?.format('YYYY-MM-DD'),
          });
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
          {(formError || error) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError || error?.message}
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
          <Button disabled={busy} onClick={() => onClose()}>
            Cancel
          </Button>
          <Button disabled={busy} type="submit" variant="contained">
            Save schedule
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};
