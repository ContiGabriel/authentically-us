import logo112 from '../assets/logo-pink-112.png';
import logo56 from '../assets/logo-pink-56.png';
import { translateError } from '../i18n/translateError';
import { useChangeSessionMutation, useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { accountAlertSx, accountCardSx, accountPageSx } from '../theme/accountStyles';
import { AuthenticatorReset } from './practitioner/AuthenticatorReset';
import { PasswordReset } from './practitioner/PasswordReset';
import { useOneTimeLink } from './practitioner/useOneTimeLink';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Navigate } from '@tanstack/react-router';
import { type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const SignIn = () => {
  const [link, close] = useOneTimeLink('recovery');
  if (!link) return <SignInForm />;
  return link.key === 'reset-authenticator' ? (
    <AuthenticatorReset token={link.token} onClose={close} />
  ) : (
    <PasswordReset token={link.token} onClose={close} />
  );
};

const SignInForm = () => {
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
        <Box
          alt=""
          component="img"
          height={56}
          src={logo56}
          srcSet={`${logo56} 1x, ${logo112} 2x`}
          sx={{ display: 'block', mx: 'auto' }}
          width={56}
        />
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
            <Box component="details">
              <summary>{t('account.forgotPassword')}</summary>
              <p>{t('account.passwordRecoveryHelp')}</p>
              <p>
                Lost access to your authenticator? Ask a practice admin for an authenticator reset
                link.
              </p>
            </Box>
          </Stack>
        )}
      </Box>
    </Box>
  );
};
