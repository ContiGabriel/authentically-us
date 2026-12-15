import { translateError } from '../i18n/translateError';
import { StaffPortal } from '../pages/StaffPortal';
import { useChangeSessionMutation, useSessionQuery } from '../queries/accountQueries';
import { accountAlertSx, accountCardSx, accountPageSx } from '../theme/accountStyles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SignIn = () => {
  const { t } = useTranslation();
  const session = useSessionQuery();
  const changeSession = useChangeSessionMutation();
  const [error, setError] = useState('');
  const busy = changeSession.isPending;

  const handleSession = async (
    action: 'login' | 'logout',
    fields?: Record<string, FormDataEntryValue>,
  ) => {
    setError('');
    try {
      await changeSession.mutateAsync({ action, fields });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('account.pleaseTryAgain'));
    }
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSession('login', Object.fromEntries(new FormData(event.currentTarget)));
  };

  const alert = error && (
    <Box component="p" role="alert" sx={accountAlertSx}>
      {translateError(t, error)}
    </Box>
  );

  if (session.data?.role === 'admin')
    return (
      <>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            maxWidth: '77rem',
            mx: 'auto',
            pt: 2,
            px: 3,
          }}
        >
          <Button disabled={busy} onClick={() => void handleSession('logout')}>
            {t(busy ? 'siteLayout.signingOut' : 'siteLayout.signOut')}
          </Button>
          {alert}
        </Box>
        <StaffPortal />
      </>
    );

  return (
    <Box component="section" sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center' }}>
      <Box sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <h1>{t('account.adminSignIn')}</h1>
        {session.isPending ? (
          <p role="status">{t('account.checkingYourSession')}</p>
        ) : (
          <Stack component="form" onSubmit={submit} spacing={2} sx={{ mt: 2 }}>
            <TextField
              autoComplete="username"
              label={t('account.email')}
              name="email"
              required
              type="email"
            />
            <TextField
              autoComplete="current-password"
              label={t('account.password')}
              name="password"
              required
              type="password"
            />
            <TextField
              autoComplete="one-time-code"
              label={t('account.authenticatorCode')}
              name="factor"
              required
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' } }}
            />
            {alert}
            <Button disabled={busy} type="submit" variant="contained">
              {t(busy ? 'account.pleaseWait' : 'account.signIn')}
            </Button>
          </Stack>
        )}
      </Box>
    </Box>
  );
};
