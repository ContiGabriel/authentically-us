import { CustomBooking } from '../components/CustomBooking';
import { RescheduleDialog } from '../components/RescheduleDialog';
import { translateError } from '../i18n/translateError';
import { usePatientAppointmentsQuery } from '../queries/patientQueries';
import { routePaths } from '../routes/routePaths';
import { ApiError } from '../services/apiClient';
import { accountCardSx, appointmentsListSx } from '../theme/accountStyles';
import { brand } from '../theme/tokens';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Appointment } from '../services/patientService/interfaces';

const london = { timeZone: 'Europe/London' };

export const MyAppointments = () => {
  const { i18n, t } = useTranslation();
  const fullDate = new Intl.DateTimeFormat(i18n.language, { ...london, dateStyle: 'full' });
  const time = new Intl.DateTimeFormat(i18n.language, { ...london, timeStyle: 'short' });
  const day = new Intl.DateTimeFormat(i18n.language, { ...london, day: 'numeric' });
  const month = new Intl.DateTimeFormat(i18n.language, { ...london, month: 'short' });
  const { data, error, isPending } = usePatientAppointmentsQuery();
  const sessionEnded = error instanceof ApiError && error.status === 401;
  const appointments = sessionEnded ? undefined : data?.appointments;
  const [booking, setBooking] = useState(false);
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [notice, setNotice] = useState('');

  return (
    <>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }} useFlexGap>
          {booking ? (
            <Button
              onClick={() => setBooking(false)}
              sx={{ textTransform: 'none' }}
              variant="outlined"
            >
              {t('appointmentHelp.backToAppointments')}
            </Button>
          ) : (
            <Button
              disabled={sessionEnded}
              onClick={() => setBooking(true)}
              startIcon={<CalendarMonthOutlined />}
              sx={{ textTransform: 'none' }}
              variant="contained"
            >
              {t('myAppointments.bookAFollowUp')}
            </Button>
          )}
          <Button
            component={Link}
            startIcon={<HelpOutlined />}
            sx={{ textTransform: 'none' }}
            to={routePaths.appointmentHelp}
          >
            {t('appointmentHelp.title')}
          </Button>
        </Stack>
        {!sessionEnded && (
          <Typography component="p" variant="body2">
            {t('waitlist.noSuitableTime')}{' '}
            <Link to={routePaths.clientWaitlist}>{t('clientSpace.joinWaitlist')}</Link>
          </Typography>
        )}
        {error && <Alert severity="error">{translateError(t, error.message)}</Alert>}
        {booking && !sessionEnded ? (
          <CustomBooking fallbackUrl={data?.followupUrl ?? undefined} mode="followup" />
        ) : (
          <Box
            aria-labelledby="upcoming-title"
            component="section"
            sx={{ ...accountCardSx, ...appointmentsListSx }}
          >
            <Typography component="h2" id="upcoming-title" sx={{ fontWeight: 760, mb: 2 }}>
              {t('myAppointments.upcomingAppointments')}
            </Typography>
            {notice && (
              <Alert role="status" severity="success" sx={{ mb: 2 }}>
                {notice}
              </Alert>
            )}
            {isPending && <p role="status">{t('myAppointments.loadingYourAppointments')}</p>}
            {appointments &&
              (appointments.length ? (
                <ul>
                  {appointments.map(appointment => {
                    const { changeRequested, end, id, start } = appointment;
                    const date = new Date(start);
                    const minutes = Math.round((Date.parse(end) - Date.parse(start)) / 60_000);
                    return (
                      <li key={id}>
                        <Box
                          aria-hidden="true"
                          sx={{
                            '& span': { fontSize: '.84rem', fontWeight: 700 },
                            '& strong': { fontSize: '1.65rem', lineHeight: 1 },
                            alignContent: 'center',
                            background: '#e9efdb',
                            borderRadius: '.75rem',
                            color: brand.teal,
                            display: 'grid',
                            height: '4rem',
                            justifyItems: 'center',
                            width: '3.65rem',
                          }}
                        >
                          <strong>{day.format(date)}</strong>
                          <span>{month.format(date)}</span>
                        </Box>
                        <Box
                          sx={{
                            alignItems: { sm: 'center', xs: 'start' },
                            display: 'grid',
                            gap: 1,
                            gridTemplateColumns: { sm: 'minmax(0, 1fr) auto' },
                          }}
                        >
                          <Stack spacing={0.45} sx={{ alignItems: 'flex-start' }}>
                            <Typography component="time" dateTime={start} sx={{ fontWeight: 760 }}>
                              {fullDate.format(date)}
                            </Typography>
                            <Typography color="text.secondary" variant="body2">
                              {t(
                                minutes === 1
                                  ? 'myAppointments.timeAndDurationOne'
                                  : 'myAppointments.timeAndDurationOther',
                                { minutes, time: time.format(date) },
                              )}
                            </Typography>
                            {changeRequested && (
                              <Chip label={t('appointmentHelp.changeRequested')} size="small" />
                            )}
                          </Stack>
                          <Box>
                            <Button
                              aria-label={t('appointmentHelp.rescheduleLabel', {
                                date: fullDate.format(date),
                                time: time.format(date),
                              })}
                              onClick={() => {
                                setNotice('');
                                setSelected(appointment);
                              }}
                              sx={{ textTransform: 'none' }}
                              variant="outlined"
                            >
                              {t('myAppointments.reschedule')}
                            </Button>
                          </Box>
                        </Box>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>{t('myAppointments.youHaveNoUpcomingAppointments')}</p>
              ))}
          </Box>
        )}
      </Stack>
      {selected && !sessionEnded && (
        <RescheduleDialog
          appointment={selected}
          onClose={() => setSelected(null)}
          onSaved={action => {
            setSelected(null);
            setNotice(
              t(
                action === 'request'
                  ? 'myAppointments.requestSentToThePractice'
                  : 'myAppointments.yourAppointmentHasBeenRescheduled',
              ),
            );
          }}
        />
      )}
    </>
  );
};
