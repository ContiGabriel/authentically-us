import { translateError } from '../i18n/translateError';
import { StaffPortal } from '../pages/StaffPortal';
import { useChangeSessionMutation, useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { accountAlertSx, accountCardSx, accountPageSx } from '../theme/accountStyles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Navigate } from '@tanstack/react-router';
import { type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SignIn = () => {
  const { t } = useTranslation();
  const session = useSessionQuery();
  const changeSession = useChangeSessionMutation();
  const [error, setError] = useState('');
  const busy = changeSession.isPending;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    try {
      await changeSession.mutateAsync({ action: 'login', fields });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('account.pleaseTryAgain'));
    }
  };

  const alert = error && (
    <Box component="p" role="alert" sx={accountAlertSx}>
      {translateError(t, error)}
    </Box>
  );

  if (session.data?.role)
    return (
      <Navigate
        replace
        to={session.data.role === 'admin' ? routePaths.admin : routePaths.practitioner}
      />
    );

  return (
    <Box
      component="section"
      sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center', width: '100%' }}
    >
      <Box sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <Box component="h1" sx={{ textAlign: 'center' }}>
          {t('account.signIn')}
        </Box>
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

export const AdminPortal = ({ placement = false }: { placement?: boolean }) => {
  const { t } = useTranslation();
  const session = useSessionQuery();
  const changeSession = useChangeSessionMutation();
  if (session.isPending) return <p role="status">{t('account.checkingYourSession')}</p>;
  if (session.data?.role !== 'admin') return <Navigate replace to={routePaths.signIn} />;
  return (
    <StaffPortal
      placement={placement}
      onSignOut={() => changeSession.mutate({ action: 'logout' })}
      signOutError={changeSession.error?.message ?? ''}
      signingOut={changeSession.isPending}
    />
  );
};
