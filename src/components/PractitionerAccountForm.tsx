import { translateError } from '../i18n/translateError';
import { useStaffActionMutation, useStaffPractitionerEmailQuery, useStaffPractitionersQuery } from '../queries/staffQueries';
import { brand } from '../theme/tokens';
import { SelectField } from './SelectField';
import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SubmitEvent } from 'react';

export const PractitionerAccountForm = ({ clinikoUrl }: { clinikoUrl: string }) => {
  const { t } = useTranslation();
  const [practitionerId, setPractitionerId] = useState('');
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const practitionersQuery = useStaffPractitionersQuery(true);
  const practitioners = practitionersQuery.data?.practitioners ?? [];
  const selectedId = practitioners.some(person => person.id === practitionerId) ? practitionerId : '';
  const emailQuery = useStaffPractitionerEmailQuery(selectedId, true);
  const createAccount = useStaffActionMutation();
  const busy = createAccount.isPending;
  const loadingPractitioners = practitionersQuery.isFetching;
  const loadingEmail = emailQuery.isFetching;
  const email = selectedId ? emailOverride ?? emailQuery.data?.email ?? '' : '';
  const emailHelp = loadingEmail
    ? t('staffPortal.lookingUpTheClinikoEmail')
    : emailQuery.isError
      ? t('staffPortal.couldNotRetrieveTheClinikoEmail')
      : emailQuery.isSuccess && !emailQuery.data.email
        ? t('staffPortal.noEmailIsAvailableFromCliniko')
        : undefined;

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || loadingEmail || loadingPractitioners || !selectedId) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    createAccount.mutate({ action: 'add-practitioner', fields }, {
      onSuccess: () => {
        form.reset();
        setPractitionerId('');
        setEmailOverride(null);
      },
    });
  };

  return (
    <Paper aria-labelledby="practitioner-account-title" component="section" sx={{
      alignItems: 'start',
      bgcolor: brand.tint,
      borderColor: brand.border,
      borderRadius: 3,
      display: 'grid',
      gap: { md: 4, xs: 2.5 },
      gridTemplateColumns: { md: 'minmax(0, 1fr) minmax(0, 1.3fr)', xs: 'minmax(0, 1fr)' },
      mt: 'clamp(1.7rem, 4vw, 3.4rem)',
      p: { md: 4, xs: 2.5 },
    }} variant="outlined">
      <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
        <h2 id="practitioner-account-title">{t('staffPortal.addAPractitionerAccount')}</h2>
        <Typography color="text.secondary">{t('staffPortal.selectAnActiveClinikoPractitionerAnd')}</Typography>
        {clinikoUrl && (
          <Stack spacing={.5} sx={{ borderInlineStart: `2px solid ${brand.sage}`, ps: 1.5 }}>
            <Typography sx={{ fontWeight: 700 }}>{t('staffPortal.newToThePractice')}</Typography>
            <Typography color="text.secondary" variant="body2">
              <a href={clinikoUrl} rel="noopener noreferrer" target="_blank">{t('staffPortal.addThemInCliniko')}</a>{' '}
              {t('staffPortal.underSettingsUsersPractitionersThenRefresh')}
            </Typography>
          </Stack>
        )}
      </Stack>
      <Paper sx={{ bgcolor: brand.surface, borderColor: brand.border, borderRadius: 2.5, minWidth: 0, p: { sm: 2.5, xs: 2 } }} variant="outlined">
        <Stack aria-labelledby="practitioner-account-title" component="form" onSubmit={submit} spacing={2}>
          <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1} sx={{ alignItems: { sm: 'end', xs: 'stretch' } }}>
            <Box sx={{ '& > .MuiFormControl-root': { width: '100%' }, flex: 1, minWidth: 0 }}>
              <SelectField disabled={busy || loadingPractitioners || !practitioners.length}
                label={t('staffPortal.clinikoPractitioner')} name="id" onChange={event => {
                  createAccount.reset();
                  setPractitionerId(event.target.value);
                  setEmailOverride(null);
                }} required value={selectedId}>
                <MenuItem disabled value="">
                  {t(loadingPractitioners ? 'staffPortal.loadingPractitioners' : 'staffPortal.chooseAPractitioner')}
                </MenuItem>
                {practitioners.map(person => <MenuItem key={person.id} value={person.id}>{person.name}</MenuItem>)}
              </SelectField>
            </Box>
            <Button disabled={busy || loadingPractitioners} onClick={() => void practitionersQuery.refetch()}
              startIcon={<RefreshOutlined />} sx={{
                alignSelf: { sm: 'end', xs: 'flex-end' },
                flexShrink: 0,
                minHeight: 44,
                textTransform: 'none',
              }} type="button" variant="outlined">
              {t('staffPortal.refreshPractitionerList')}
            </Button>
          </Stack>
          {practitionersQuery.error && <Alert severity="error">{translateError(t, practitionersQuery.error.message)}</Alert>}
          {practitionersQuery.isSuccess && !practitioners.length && (
            <Alert severity="info">{t('staffPortal.noActivePractitioners')}</Alert>
          )}
          <TextField autoComplete="off" disabled={busy || !selectedId} helperText={emailHelp}
            label={t('staffPortal.practitionerEmail')} name="email" onChange={event => setEmailOverride(event.target.value)}
            required slotProps={{ input: { readOnly: loadingEmail } }} type="email" value={email} />
          <TextField autoComplete="new-password" disabled={busy || !selectedId} helperText={t('staffPortal.practitionerPasswordLength')}
            label={t('staffPortal.initialPassword')} name="password" required
            slotProps={{ htmlInput: { maxLength: 128, minLength: 16 } }} type="password" />
          {createAccount.error && <Alert severity="error">{translateError(t, createAccount.error.message)}</Alert>}
          {createAccount.isSuccess && <Alert role="status" severity="success">{t('staffPortal.practitionerAccountCreated')}</Alert>}
          <Button disabled={busy || !selectedId || loadingEmail || loadingPractitioners}
            sx={{ alignSelf: { sm: 'flex-start', xs: 'stretch' }, minHeight: 44, textTransform: 'none' }}
            type="submit" variant="contained">
            {t(busy ? 'staffPortal.creatingPractitionerAccount' : 'staffPortal.createPractitionerAccount')}
          </Button>
        </Stack>
      </Paper>
    </Paper>
  );
};
