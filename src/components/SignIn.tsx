import { Action } from '../components/Action';
import { useAccount } from '../contexts/AccountProvider';
import { translateError } from '../i18n/translateError';
import { useChangeSessionMutation, useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { request } from '../services/apiClient';
import {
  accountAlertSx,
  accountCardSx,
  accountIconSx,
  accountPageSx,
} from '../theme/accountStyles';
import ArrowForward from '@mui/icons-material/ArrowForward';
import LockOutlined from '@mui/icons-material/LockOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { Link, useNavigate } from '@tanstack/react-router';
import { type SubmitEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const accountPages = {
  admin: routePaths.staff,
  patient: routePaths.clientSpace,
  practitioner: routePaths.practitioner,
} as const;
export const accountLabels = {
  admin: 'account.adminDashboard',
  patient: 'clientSpace.title',
  practitioner: 'account.practitionerDashboard',
};

export const SignIn = () => {
  const { t } = useTranslation();

  const { role } = useAccount();
  const changeSession = useChangeSessionMutation();
  const { refetch: refreshSession } = useSessionQuery();
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const busy = changeSession.isPending;
  const [error, setError] = useState('');
  const [resetToken, setResetToken] = useState(() =>
    typeof window === 'undefined'
      ? ''
      : new URLSearchParams(window.location.hash.slice(1)).get('practitioner-reset') ?? '',
  );
  const [resetting, setResetting] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (registering) fields.code = String(fields.code).trim();
    setError('');
    try {
      const { role: nextRole } = await changeSession.mutateAsync({
        action: registering ? 'register' : 'login',
        fields,
      });
      await navigate({
        replace: true,
        to: nextRole && nextRole !== 'patient' ? accountPages[nextRole] : routePaths.home,
      });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('account.pleaseTryAgain'));
    }
  };

  const submitReset = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (resetting) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    if (fields.password !== fields.confirmPassword) {
      setError(t('practitionerReset.passwordsMustMatch'));
      return;
    }
    setResetting(true);
    try {
      await request('/api/session', {
        body: { ...fields, action: 'reset-practitioner', token: resetToken },
      });
      setResetToken('');
      setResetComplete(true);
      void refreshSession();
      await navigate({ hash: '', replace: true, to: routePaths.signIn });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : t('account.pleaseTryAgain'));
    } finally {
      setResetting(false);
    }
  };

  return (
    <Box
      component="section"
      sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center', mx: 'auto', width: '100%' }}
    >
      <Box sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <Box component="span" sx={accountIconSx}>
          <LockOutlined />
        </Box>
        <h1>
          {resetToken
            ? t('practitionerReset.title')
            : role
            ? t('account.youReSignedIn')
            : registering
              ? t('account.createYourAccount')
              : t('account.signIn')}
        </h1>
        {resetComplete && <p role="status">{t('practitionerReset.completed')}</p>}
        {resetToken ? (
          <Stack component="form" onSubmit={submitReset} spacing={2} sx={{ mt: 2 }}>
            <TextField
              autoComplete="new-password"
              label={t('practitionerReset.newPassword')}
              name="password"
              required
              slotProps={{ htmlInput: { maxLength: 128, minLength: 16 } }}
              type="password"
            />
            <TextField
              autoComplete="new-password"
              label={t('practitionerReset.confirmPassword')}
              name="confirmPassword"
              required
              slotProps={{ htmlInput: { maxLength: 128, minLength: 16 } }}
              type="password"
            />
            {error && <Box component="p" role="alert" sx={accountAlertSx}>{translateError(t, error)}</Box>}
            <Button disabled={resetting} type="submit" variant="contained">
              {t(resetting ? 'account.pleaseWait' : 'practitionerReset.savePassword')}
            </Button>
          </Stack>
        ) : role === undefined ? (
          <p role="status">{t('account.checkingYourSession')}</p>
        ) : role ? (
          <Action href={accountPages[role]}>
            {t(accountLabels[role])} <ArrowForward />
          </Action>
        ) : (
          <>
            {registering && <p>{t('account.useTheInviteCodeFromThe')}</p>}
            <Stack component="form" onSubmit={submit} spacing={2} sx={{ mt: 2 }}>
              {registering && (
                <TextField
                  autoComplete="off"
                  fullWidth
                  label={t('account.inviteCode')}
                  name="code"
                  required
                  slotProps={{ htmlInput: { maxLength: 100 } }}
                  type="password"
                />
              )}
              <TextField
                autoComplete="username"
                fullWidth
                label={t('account.email')}
                name="email"
                required
                slotProps={{ htmlInput: { maxLength: 254 } }}
                type="email"
              />
              <TextField
                autoComplete={registering ? 'new-password' : 'current-password'}
                fullWidth
                key={String(registering)}
                label={t('account.password')}
                name="password"
                required
                slotProps={{ htmlInput: { minLength: registering ? 15 : undefined } }}
                type="password"
              />
              {!registering && (
                <TextField
                  autoComplete="one-time-code"
                  fullWidth
                  helperText={t('account.authenticatorHelp')}
                  label={t('account.authenticatorCode')}
                  name="factor"
                  slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' } }}
                />
              )}
              {error && (
                <Box component="p" role="alert" sx={accountAlertSx}>
                  {translateError(t, error)}
                </Box>
              )}
              <Button
                disabled={busy}
                endIcon={<ArrowForward />}
                fullWidth
                type="submit"
                variant="contained"
              >
                {busy
                  ? t('account.pleaseWait')
                  : registering
                    ? t('account.createAccount')
                    : t('account.signIn')}
              </Button>
            </Stack>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                fontSize: '.93rem',
                fontWeight: 680,
                gap: '.55rem 1rem',
                mt: '1rem',
              }}
            >
              <Button
                disabled={busy}
                onClick={() => {
                  setError('');
                  setRegistering(!registering);
                }}
                type="button"
                variant="text"
              >
                {registering ? t('account.backToSignIn') : t('account.registerWithAnInvite')}
              </Button>
              <Link search={{ view: 'booking' }} to={routePaths.clientPortal}>
                {t('account.bookAnInitialConsultation')}
              </Link>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};
