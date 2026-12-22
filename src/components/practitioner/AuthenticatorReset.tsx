import { practitionerPortal } from '../../services/practitionerPortal';
import { accountCardSx, accountPageSx } from '../../theme/accountStyles';
import { AccountAccessHelp } from '../help/AccountAccessHelp';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { type SubmitEvent, useState } from 'react';

export const AuthenticatorReset = ({ onClose, token }: { onClose: () => void; token: string }) => {
  const [setup, setSetup] = useState<{ qrCode: string; setupKey: string }>();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = fields.get('password');
    setBusy(true);
    setError('');
    try {
      if (setup) {
        await practitionerPortal.changeSession({
          action: 'reset-factor',
          factor: fields.get('factor'),
          password,
          token,
        });
        setSetup(undefined);
        setSaved(true);
      } else {
        setSetup(await practitionerPortal.factorSetup(token, password));
      }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box component="section" sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center' }}>
      <Stack spacing={2} sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <Typography component="h1" variant="h4">
          Reset your authenticator
        </Typography>
        {saved ? (
          <>
            <Alert severity="success">
              Your new authenticator is ready. Use its next code to sign in.
            </Alert>
            <Button onClick={() => window.location.replace(routePaths.signIn)} variant="contained">
              Sign in
            </Button>
          </>
        ) : (
          <Stack component="form" spacing={2} onSubmit={submit}>
            <TextField
              autoComplete="current-password"
              label="Current password"
              name="password"
              required
              type="password"
            />
            {setup && (
              <>
                <Typography>
                  Add a new account in your authenticator app, scan this code, and enter the
                  six-digit code it generates.
                </Typography>
                <Box
                  alt="Scan to set up your new authenticator"
                  component="img"
                  src={setup.qrCode}
                  sx={{ alignSelf: 'center', maxWidth: '100%', width: 200 }}
                />
                <TextField
                  label="Setup key for manual entry"
                  slotProps={{ input: { readOnly: true } }}
                  value={setup.setupKey}
                />
                <TextField
                  autoComplete="one-time-code"
                  label="New authenticator code"
                  name="factor"
                  required
                  slotProps={{
                    htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' },
                  }}
                />
              </>
            )}
            {error && <Alert severity="error">{error}</Alert>}
            <Button disabled={busy} type="submit" variant="contained">
              {setup ? 'Save new authenticator' : 'Continue'}
            </Button>
            <Button disabled={busy} onClick={onClose}>
              Return to sign in
            </Button>
          </Stack>
        )}
        {!saved && <AccountAccessHelp view="authenticator-reset" />}
      </Stack>
    </Box>
  );
};
import { routePaths } from '../../routes/routePaths';
