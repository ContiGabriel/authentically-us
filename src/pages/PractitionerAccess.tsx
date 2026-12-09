import { DatePickerField } from '../components/DatePickerField';
import { SelectField } from '../components/SelectField';
import { translateError } from '../i18n/translateError';
import {
  usePractitionerActionMutation,
  usePractitionerAppointmentsQuery,
} from '../queries/practitionerQueries';
import { PortalCard, PortalPage } from '../theme/bookingStyles';
import { DetailActions, PortalHeading } from '../theme/contentStyles';
import { PreviewRecords } from '../theme/previewStyles';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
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
    <PortalPage aria-labelledby="practitioner-title">
      <PortalHeading>
        <div>
          <h1 id="practitioner-title">{t('practitionerAccess.practitionerDashboard')}</h1>
          <p>{t('practitionerAccess.viewAndManageYourClinikoAppointments')}</p>
        </div>
      </PortalHeading>
      {visibleError && <p role="alert">{translateError(t, visibleError)}</p>}
      {rows ? (
        <PortalCard sx={{ mt: 'clamp(1.7rem, 4vw, 3.4rem)' }}>
          <h2>
            {patient
              ? t('practitionerAccess.patientAppointmentHistory')
              : t('practitionerAccess.upcomingAppointments')}
          </h2>
          <Stack
            component="form"
            onSubmit={event => {
              event.preventDefault();
              const id = String(new FormData(event.currentTarget).get('patient') || '').trim();
              setPending('');
              load(id, 1);
            }}
            spacing={2}
            sx={{ mt: 2 }}
          >
            <TextField
              defaultValue={patient}
              inputMode="numeric"
              key={patient}
              label={t('practitionerAccess.filterByPatientId')}
              name="patient"
              slotProps={{ htmlInput: { pattern: '[0-9]+' } }}
            />
            <div>
              <Button disabled={busy} type="submit" variant="outlined">
                {t('practitionerAccess.applyFilter')}
              </Button>
            </div>
          </Stack>
          {rows.length ? (
            <PreviewRecords>
              {rows.map(row => (
                <li key={row.id}>
                  <div>
                    <strong>{row.patient || t('practitionerAccess.patient')}</strong>
                    <time dateTime={row.start}>{date.format(new Date(row.start))}</time>
                    {row.patientId && (
                      <span>
                        {t('practitionerAccess.patient') + ' '} {row.patientId}
                      </span>
                    )}
                  </div>
                  {row.cancelled ? (
                    <span>{t('practitionerAccess.cancelled')}</span>
                  ) : (
                    Date.parse(row.start) > Date.now() &&
                    (pending === row.id ? (
                      <div>
                        <span>{t('practitionerAccess.cancelThisAppointmentInCliniko')}</span>
                        <Button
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
                      </div>
                    ) : moving === row.id ? (
                      <div>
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
                      </div>
                    ) : (
                      <div>
                        <Button
                          disabled={busy}
                          onClick={() => {
                            setMoving(row.id);
                            setNewDay('');
                            setAvailability(null);
                          }}
                          type="button"
                          variant="outlined"
                        >
                          {t('practitionerAccess.reschedule')}
                        </Button>
                        <Button
                          disabled={busy}
                          onClick={() => setPending(row.id)}
                          type="button"
                          variant="outlined"
                        >
                          {t('practitionerAccess.cancelAppointment')}
                        </Button>
                      </div>
                    ))
                  )}
                </li>
              ))}
            </PreviewRecords>
          ) : (
            <p>{t('practitionerAccess.noAppointmentsToDisplay')}</p>
          )}
          <DetailActions>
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
