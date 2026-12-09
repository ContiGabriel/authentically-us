import { translateError } from '../i18n/translateError';
import { useChangeAppointmentMutation, useRescheduleTimesQuery } from '../queries/patientQueries';
import { DatePickerField } from './DatePickerField';
import { SelectField } from './SelectField';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Appointment } from '../services/patientService/interfaces';

export const RescheduleDialog = ({
  appointment,
  onClose,
  onSaved,
}: {
  appointment: Appointment;
  onClose: () => void;
  onSaved: (action: 'confirm' | 'request') => void;
}) => {
  const { i18n, t } = useTranslation();
  const [day, setDay] = useState('');
  const [start, setStart] = useState('');
  const change = useChangeAppointmentMutation();
  const times = useRescheduleTimesQuery(appointment, day);
  const dateTime = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });
  const time = new Intl.DateTimeFormat(i18n.language, {
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });
  const pending = change.isPending;
  const slots = times.data ?? [];
  const error = change.error || times.error;

  const save = async (action: 'confirm' | 'request') => {
    if (pending || (action === 'confirm' && !slots.includes(start))) return;
    try {
      await change.mutateAsync({
        action,
        appointmentId: appointment.id,
        day,
        originalStart: appointment.start,
        start,
      });
      onSaved(action);
    } catch (issue) {
      if (
        action === 'confirm' &&
        issue instanceof Error &&
        issue.message === 'That time is no longer available. Check for another time.'
      ) {
        setStart('');
        void times.refetch();
      }
    }
  };

  return (
    <Dialog
      aria-labelledby="reschedule-title"
      fullWidth
      maxWidth="xs"
      onClose={() => {
        if (!pending) onClose();
      }}
      open
    >
      <DialogTitle id="reschedule-title">{t('appointmentHelp.rescheduleTitle')}</DialogTitle>
      <DialogContent dividers>
        <Stack
          component="form"
          id="reschedule-form"
          onSubmit={event => {
            event.preventDefault();
            void save('confirm');
          }}
          spacing={2}
          sx={{ pt: 1 }}
        >
          <Typography variant="body2">
            {t('appointmentHelp.currentBooking', {
              date: dateTime.format(new Date(appointment.start)),
            })}
          </Typography>
          <DatePickerField
            disabled={pending}
            label={t('myAppointments.newDate')}
            onChange={value => {
              change.reset();
              setDay(value);
              setStart('');
            }}
          />
          {day && times.isPending && (
            <Typography role="status" variant="body2">
              {t('appointmentHelp.loadingTimes')}
            </Typography>
          )}
          {day &&
            times.isSuccess &&
            (slots.length ? (
              <SelectField
                disabled={pending}
                label={t('myAppointments.newTime')}
                onChange={event => {
                  change.reset();
                  setStart(event.target.value);
                }}
                required
                value={start}
              >
                <MenuItem disabled value="">
                  {t('myAppointments.chooseATime')}
                </MenuItem>
                {slots.map(slot => (
                  <MenuItem key={slot} value={slot}>
                    {time.format(new Date(slot))}
                  </MenuItem>
                ))}
              </SelectField>
            ) : (
              <Typography role="status" variant="body2">
                {t('myAppointments.noTimesAvailableOnThisDate')}
              </Typography>
            ))}
          {error && <Alert severity="error">{translateError(t, error.message)}</Alert>}
          {!appointment.changeRequested && (
            <Button
              disabled={pending}
              onClick={() => void save('request')}
              sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
            >
              {t('myAppointments.askThePracticeToMakeA')}
            </Button>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={pending} onClick={onClose} sx={{ textTransform: 'none' }}>
          {t('myAppointments.close')}
        </Button>
        <Button
          disabled={pending || !slots.includes(start) || times.isFetching}
          form="reschedule-form"
          sx={{ textTransform: 'none' }}
          type="submit"
          variant="contained"
        >
          {pending
            ? t('myAppointments.workingOnYourAppointment')
            : t('myAppointments.confirmNewTime')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
