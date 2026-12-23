import logo112 from '../assets/logo-pink-112.png';
import logo56 from '../assets/logo-pink-56.png';
import { translateError } from '../i18n/translateError';
import { useChangeSessionMutation, useSessionQuery } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { accountAlertSx, accountCardSx, accountPageSx } from '../theme/accountStyles';
import { brand } from '../theme/tokens';
import { SignInHelpPanel, signInHelpCount } from './help/SignInHelpPanel';
import { AuthenticatorReset } from './practitioner/AuthenticatorReset';
import { PasswordReset } from './practitioner/PasswordReset';
import { useOneTimeLink } from './practitioner/useOneTimeLink';
import ChevronRight from '@mui/icons-material/ChevronRight';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Navigate } from '@tanstack/react-router';
import { type SubmitEvent, useRef, useState } from 'react';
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
  const [helpOpen, setHelpOpen] = useState(false);
  const helpTriggerRef = useRef<HTMLButtonElement>(null);
  const desktop = useMediaQuery('(min-width: 900px)');
  const dockedHelp = helpOpen && desktop;
  const busy = changeSession.isPending;

  const closeHelp = () => {
    setHelpOpen(false);
    requestAnimationFrame(() => helpTriggerRef.current?.focus({ preventScroll: true }));
  };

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
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: dockedHelp
            ? 'minmax(0, 29rem) minmax(0, 23rem)'
            : 'minmax(0, 29rem)',
          maxWidth: dockedHelp ? '53rem' : '29rem',
          width: '100%',
        }}
      >
        <Box sx={{ ...accountCardSx, minWidth: 0 }}>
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
                slotProps={{
                  htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' },
                }}
              />
              {alert}
              <Button disabled={busy} type="submit" variant="contained">
                {t(busy ? 'account.pleaseWait' : 'account.signIn')}
              </Button>
              <Button
                aria-controls={helpOpen ? 'sign-in-help-panel' : undefined}
                aria-expanded={helpOpen}
                aria-haspopup={desktop ? undefined : 'dialog'}
                endIcon={<ChevronRight />}
                onClick={() => (helpOpen ? closeHelp() : setHelpOpen(true))}
                ref={helpTriggerRef}
                startIcon={<HelpOutlined fontSize="small" />}
                sx={{
                  '&:hover': { bgcolor: brand.aboutSurface },
                  '& .MuiButton-endIcon': { ml: 'auto' },
                  bgcolor: brand.tint,
                  borderColor: brand.border,
                  color: brand.teal,
                  fontWeight: 750,
                  justifyContent: 'flex-start',
                  py: 1.25,
                  textTransform: 'none',
                }}
                type="button"
                variant="outlined"
              >
                Trouble signing in? ({signInHelpCount})
              </Button>
            </Stack>
          )}
        </Box>
        {helpOpen && <SignInHelpPanel docked={desktop} onClose={closeHelp} />}
      </Box>
    </Box>
  );
};
