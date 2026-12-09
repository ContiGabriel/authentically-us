import { translateError } from '../i18n/translateError';
import { routePaths } from '../routes/routePaths';
import { SelectField } from './SelectField';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Link } from '@tanstack/react-router';
import { useEffect, useId, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { GuestWaitlistRequest, WaitlistDetails, WaitlistOptions } from '../services/waitlistService/interfaces';
import type { SubmitEvent } from 'react';

const days = [1, 2, 3, 4, 5, 6, 7];

type WaitlistFormProps = {
  busy: boolean;
  error: Error | null;
  formId?: string;
  loadingOptions: boolean;
  onSave: (request: GuestWaitlistRequest) => void;
  options?: WaitlistOptions;
  patient?: boolean;
  saved?: WaitlistDetails | null;
  updating?: boolean;
};

export const WaitlistForm = ({ busy, error, formId, loadingOptions, onSave, options, patient = false, saved, updating }: WaitlistFormProps) => {
  const { t } = useTranslation();
  const errorRef = useRef<HTMLDivElement>(null);
  const daysMessageId = useId();
  const [missingDays, setMissingDays] = useState(false);
  const services = options?.services ?? [];
  const practitioners = options?.practitioners ?? [];
  const savedService = saved?.service;
  const servicesWithSaved = savedService && !services.some(option => option.id === savedService.id)
    ? [...services, savedService] : services;
  const practitionersWithSaved = [
    ...practitioners,
    ...(saved?.practitioners.filter(person => !practitioners.some(option => option.id === person.id)) ?? []),
  ];
  const onlyService = servicesWithSaved[0];

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || loadingOptions) return;
    const fields = new FormData(event.currentTarget);
    const availableDays = fields.getAll('day').map(Number);
    setMissingDays(!availableDays.length);
    if (!availableDays.length) {
      event.currentTarget.querySelector<HTMLInputElement>('input[name="day"]')?.focus();
      return;
    }
    onSave({
      days: availableDays,
      email: String(fields.get('email') ?? ''),
      firstName: String(fields.get('firstName') ?? ''),
      lastName: String(fields.get('lastName') ?? ''),
      notes: String(fields.get('notes') ?? ''),
      practitioners: fields.getAll('practitioner').map(String),
      privacy: fields.has('privacy'),
      service: String(fields.get('service') ?? ''),
      website: String(fields.get('website') ?? ''),
    });
  };

  return (
    <Stack component="form" id={formId} onSubmit={submit} spacing={2.25} sx={{ maxWidth: '42rem' }}>
      {error && <Alert ref={errorRef} severity="error" tabIndex={-1}>{translateError(t, error.message)}</Alert>}
      {!patient && <>
        <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1.5}>
          <TextField autoComplete="given-name" disabled={busy} fullWidth label={t('waitlist.firstName')}
            name="firstName" required slotProps={{ htmlInput: { maxLength: 50 } }} />
          <TextField autoComplete="family-name" disabled={busy} fullWidth label={t('waitlist.lastName')}
            name="lastName" required slotProps={{ htmlInput: { maxLength: 100 } }} />
        </Stack>
        <TextField autoComplete="email" disabled={busy} label={t('waitlist.email')} name="email"
          required slotProps={{ htmlInput: { maxLength: 254 } }} type="email" />
        <input autoComplete="off" hidden name="website" tabIndex={-1} />
      </>}
      {servicesWithSaved.length > 1 ? (
        <SelectField defaultValue={savedService?.id ?? ''} disabled={busy} label={t('waitlist.appointment')} name="service" required>
          <MenuItem disabled value="">{t('waitlist.chooseAppointment')}</MenuItem>
          {servicesWithSaved.map(service => <MenuItem key={service.id} value={service.id}>{service.name}</MenuItem>)}
        </SelectField>
      ) : (
        <>
          <TextField label={t('waitlist.appointment')} slotProps={{ input: { readOnly: true } }}
            value={onlyService?.name ?? t(patient ? 'waitlist.followup' : 'waitlist.initial')} />
          <input name="service" type="hidden" value={onlyService?.id ?? ''} />
        </>
      )}
      <FormControl aria-describedby={daysMessageId} component="fieldset" disabled={busy} error={missingDays}>
        <FormLabel component="legend" required>{t('waitlist.availability')}</FormLabel>
        <FormGroup row sx={{ columnGap: 1.5 }}>
          {days.map(day => (
            <FormControlLabel control={<Checkbox defaultChecked={saved?.days.includes(day)} name="day" value={day} />}
              key={day} label={t(`waitlist.day${day}`)} sx={{ minHeight: 44 }} />
          ))}
        </FormGroup>
        <FormHelperText id={daysMessageId}>{t('waitlist.chooseDays')}</FormHelperText>
      </FormControl>
      {practitionersWithSaved.length > 0 && (
        <FormControl component="fieldset" disabled={busy}>
          <FormLabel component="legend">{t('waitlist.practitioners')}</FormLabel>
          <FormGroup>
            {practitionersWithSaved.map(person => (
              <FormControlLabel control={<Checkbox defaultChecked={saved?.practitioners.some(item => item.id === person.id)}
                name="practitioner" value={person.id} />} key={person.id} label={person.name} />
            ))}
          </FormGroup>
          <FormHelperText>{t('waitlist.anyPractitionerHelp')}</FormHelperText>
        </FormControl>
      )}
      <TextField defaultValue={saved?.notes ?? ''} disabled={busy} helperText={t('waitlist.notesHelp')} label={t('waitlist.notes')}
        minRows={3} multiline name="notes" slotProps={{ htmlInput: { maxLength: 500 } }} />
      {!patient && (
        <FormControlLabel control={<Checkbox name="privacy" required />} disabled={busy}
          label={<Trans components={{ privacy: <Link to={routePaths.privacy} /> }} i18nKey="waitlist.privacy" />} />
      )}
      {!formId && (
        <Button disabled={busy || loadingOptions} sx={{ alignSelf: { sm: 'flex-start', xs: 'stretch' }, textTransform: 'none' }}
          type="submit" variant="contained">
          {t(busy ? 'waitlist.saving' : updating ? 'waitlist.savePreferences' : 'waitlist.sendRequest')}
        </Button>
      )}
    </Stack>
  );
};
