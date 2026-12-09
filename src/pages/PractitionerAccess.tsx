import { DatePickerField } from '../components/DatePickerField';
import { SelectField } from '../components/SelectField';
import { translateError } from '../i18n/translateError';
import {
  usePractitionerActionMutation,
  usePractitionerAppointmentsQuery,
} from '../queries/practitionerQueries';
import { PortalCard, PortalPage } from '../theme/bookingStyles';
import { DetailActions, PortalHeading } from '../theme/contentStyles';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PractitionerAction } from '../services/practitionerService/interfaces';

export const PractitionerAccess = () => {
  const { i18n, t } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });

  const [error, setError] = useState('');
  const [patient, setPatient] = useState('');
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState('');
  const [moving, setMoving] = useState('');
  const [newDay, setNewDay] = useState('');
  const [availability, setAvailability] = useState<{ day: string; slots: string[] } | null>(null);

  const appointmentsQuery = usePractitionerAppointmentsQuery(patient, page);
  const appointmentAction = usePractitionerActionMutation();
  const rows = appointmentsQuery.isError ? undefined : appointmentsQuery.data?.appointments;
  const hasNext = appointmentsQuery.data?.hasNext;
  const busy = appointmentsQuery.isFetching || appointmentAction.isPending;
  const visibleError = error || appointmentsQuery.error?.message;

  const load = (patientId: string, pageNumber: number) => {
    setError('');
    setPending('');
    setMoving('');
    setAvailability(null);
    if (patientId === patient && pageNumber === page) void appointmentsQuery.refetch();
    setPage(pageNumber);
    setPatient(patientId);
  };

  const send = async (action: PractitionerAction) => {
    setError('');
    try {
      const result = await appointmentAction.mutateAsync(action);
      if (result.action === 'availability' && 'slots' in result) {
        setAvailability({ day: result.day, slots: result.slots });
        return;
      }
      setPending('');
      setMoving('');
      setAvailability(null);
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('practitionerAccess.pleaseTryAgain'));
    }
  };

  return (
    <PortalPage
      aria-labelledby="practitioner-title"
      sx={{ '&& h1': { fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)' } }}
    >
      <PortalHeading>
        <div>
          <h1 id="practitioner-title">{t('practitionerAccess.practitionerDashboard')}</h1>
          <p>{t('practitionerAccess.viewAndManageYourClinikoAppointments')}</p>
        </div>
      </PortalHeading>
      {visibleError && <Alert severity="error">{translateError(t, visibleError)}</Alert>}
      {rows ? (
        <PortalCard aria-labelledby="practitioner-appointments" sx={{ mt: { sm: 4, xs: 3 } }}>
          <h2 id="practitioner-appointments">
            {patient
              ? t('practitionerAccess.patientAppointmentHistory')
              : t('practitionerAccess.upcomingAppointments')}
          </h2>
          <Stack
            component="form"
            direction={{ sm: 'row', xs: 'column' }}
            onSubmit={event => {
              event.preventDefault();
              const id = String(new FormData(event.currentTarget).get('patient') || '').trim();
              load(id, 1);
            }}
            spacing={1}
            sx={{ alignItems: { sm: 'center' }, my: 3 }}
          >
            <TextField
              defaultValue={patient}
              inputMode="numeric"
              key={patient}
              label={t('practitionerAccess.filterByPatientId')}
              name="patient"
              size="small"
              slotProps={{ htmlInput: { pattern: '[0-9]+' } }}
              sx={{ bgcolor: 'background.paper', borderRadius: 1, width: { sm: '18rem' } }}
            />
            <DetailActions>
              <Button disabled={busy} type="submit" variant="outlined">
                {t('practitionerAccess.applyFilter')}
              </Button>
              {patient && (
                <Button disabled={busy} onClick={() => load('', 1)} type="button">
                  {t('practitionerAccess.clearFilter')}
                </Button>
              )}
            </DetailActions>
          </Stack>
          {rows.length ? (
            <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {rows.map(row => (
                <Box
                  component="li"
                  key={row.id}
                  sx={{
                    alignItems: 'center',
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    display: 'grid',
                    gap: 2,
                    gridTemplateColumns: { md: 'minmax(0, 1fr) auto', xs: 'minmax(0, 1fr)' },
                    p: { sm: 2.5, xs: 2 },
                  }}
                >
                  <Stack spacing={0.5} sx={{ overflowWrap: 'anywhere' }}>
                    <Typography component="h3" sx={{ fontWeight: 700 }} variant="h6">
                      {row.patient || t('practitionerAccess.patient')}
                    </Typography>
                    <Typography component="time" dateTime={row.start} variant="body2">
                      {date.format(new Date(row.start))}
                    </Typography>
                    {row.patientId && (
                      <Typography color="text.secondary" component="div" variant="body2">
                        {t('practitionerAccess.patientId', { id: row.patientId })}
                      </Typography>
                    )}
                  </Stack>
                  {row.cancelled ? (
                    <Chip label={t('practitionerAccess.cancelled')} sx={{ justifySelf: 'start' }} />
                  ) : (
                    Date.parse(row.start) > Date.now() &&
                    (pending === row.id ? (
                      <Stack spacing={1} sx={{ gridColumn: '1 / -1' }}>
                        <Typography component="p">
                          {t('practitionerAccess.cancelThisAppointmentInCliniko')}
                        </Typography>
                        <DetailActions>
                          <Button
                            color="error"
                            disabled={busy}
                            onClick={() => void send({ action: 'cancel', id: row.id })}
                            type="button"
                            variant="contained"
                          >
                            {t('practitionerAccess.confirmCancellation')}
                          </Button>
                          <Button
                            disabled={busy}
                            onClick={() => setPending('')}
                            type="button"
                            variant="text"
                          >
                            {t('practitionerAccess.keepAppointment')}
                          </Button>
                        </DetailActions>
                      </Stack>
                    ) : moving === row.id ? (
                      <Box sx={{ gridColumn: '1 / -1', maxWidth: '24rem' }}>
                        <Stack
                          component="form"
                          onSubmit={event => {
                            event.preventDefault();
                            if (!newDay || busy) return;
                            setAvailability(null);
                            void send({ action: 'availability', day: newDay, id: row.id });
                          }}
                          spacing={2}
                          sx={{ mt: 2 }}
                        >
                          <DatePickerField
                            disabled={busy}
                            label={t('practitionerAccess.newDate')}
                            onChange={value => {
                              setNewDay(value);
                              setAvailability(null);
                            }}
                          />
                          <Button disabled={busy || !newDay} type="submit" variant="outlined">
                            {t('practitionerAccess.findTimes')}
                          </Button>
                        </Stack>
                        {availability && (
                          <Stack
                            component="form"
                            onSubmit={event => {
                              event.preventDefault();
                              const start = new FormData(event.currentTarget).get('start');
                              void send({
                                action: 'reschedule',
                                day: availability.day,
                                id: row.id,
                                start: String(start ?? ''),
                              });
                            }}
                            spacing={2}
                            sx={{ mt: 2 }}
                          >
                            {availability.slots.length ? (
                              <>
                                <SelectField
                                  defaultValue=""
                                  disabled={busy}
                                  label={t('practitionerAccess.newTime')}
                                  name="start"
                                  required
                                >
                                  <MenuItem disabled value="">
                                    {t('practitionerAccess.chooseATime')}
                                  </MenuItem>
                                  {availability.slots.map(start => (
                                    <MenuItem key={start} value={start}>
                                      {date.format(new Date(start))}
                                    </MenuItem>
                                  ))}
                                </SelectField>
                                <Button disabled={busy} type="submit" variant="contained">
                                  {t('practitionerAccess.confirmNewTime')}
                                </Button>
                              </>
                            ) : (
                              <span>{t('practitionerAccess.noAvailableTimesForThisDate')}</span>
                            )}
                          </Stack>
                        )}
                        <Button
                          disabled={busy}
                          onClick={() => {
                            setMoving('');
                            setAvailability(null);
                          }}
                          type="button"
                          variant="text"
                        >
                          {t('practitionerAccess.keepAppointment')}
                        </Button>
                      </Box>
                    ) : (
                      <DetailActions>
                        <Button
                          disabled={busy}
                          onClick={() => {
                            setMoving(row.id);
                            setNewDay('');
                            setAvailability(null);
                          }}
                          type="button"
                          variant="contained"
                        >
                          {t('practitionerAccess.reschedule')}
                        </Button>
                        <Button
                          color="error"
                          disabled={busy}
                          onClick={() => setPending(row.id)}
                          type="button"
                          variant="text"
                        >
                          {t('practitionerAccess.cancelAppointment')}
                        </Button>
                      </DetailActions>
                    ))
                  )}
                </Box>
              ))}
            </Stack>
          ) : (
            <p>{t('practitionerAccess.noAppointmentsToDisplay')}</p>
          )}
          <DetailActions sx={{ mt: page > 1 || hasNext ? 2 : 0 }}>
            {page > 1 && (
              <Button
                disabled={busy}
                onClick={() => load(patient, page - 1)}
                type="button"
                variant="outlined"
              >
                {t('practitionerAccess.previousPage')}
              </Button>
            )}
            {hasNext && (
              <Button
                disabled={busy}
                onClick={() => load(patient, page + 1)}
                type="button"
                variant="outlined"
              >
                {t('practitionerAccess.nextPage')}
              </Button>
            )}
          </DetailActions>
        </PortalCard>
      ) : (
        busy && <p role="status">{t('practitionerAccess.loadingAppointments')}</p>
      )}
    </PortalPage>
  );
};
