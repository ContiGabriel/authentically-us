import { routePaths } from '../../routes/routePaths';
import { accountCardSx, accountPageSx } from '../../theme/accountStyles';
import { AccountAccessHelp } from '../help/AccountAccessHelp';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Link } from '@tanstack/react-router';

export const PractitionerEnrollment = ({
  busy,
  details,
  enrolled,
  error,
  invite,
  loading,
  submit,
}: {
  busy: boolean;
  details?: { email: string; qrCode: string; setupKey: string };
  enrolled: boolean;
  error: Error | null;
  invite: string;
  loading: boolean;
  submit: (fields: object) => void;
}) => (
  <Box component="section" sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center' }}>
    <Stack spacing={2} sx={{ ...accountCardSx, width: 'min(100%, 33rem)' }}>
      <h1>Set up practitioner access</h1>
      {enrolled && (
        <Alert severity="success">
          Account ready. Use the next code shown in your authenticator app to sign in.
        </Alert>
      )}
      {!invite && enrolled && (
        <Button component={Link} replace to={routePaths.signIn} variant="contained">
          Sign in
        </Button>
      )}
      {error && <Alert severity="error">{error?.message}</Alert>}
      {loading && <p role="status">Loading…</p>}
      {invite && details && (
        <Stack spacing={1}>
          <Typography>
            In Microsoft Authenticator, tap +, choose Other account, and scan this QR code. Enter
            the six-digit code from the new Authentically Us Practitioner entry below.
          </Typography>
          <Box
            alt="Scan this QR code to add your practitioner account to your authenticator app"
            component="img"
            src={details.qrCode}
            sx={{ alignSelf: 'center', height: 'auto', maxWidth: '100%', width: 200 }}
          />
          <TextField
            label="Setup key for manual entry"
            slotProps={{ input: { readOnly: true } }}
            value={details.setupKey}
          />
        </Stack>
      )}
      {invite && details && (
        <Stack
          component="form"
          spacing={2}
          onSubmit={event => {
            event.preventDefault();
            const fields = Object.fromEntries(new FormData(event.currentTarget));
            submit({
              ...fields,
              action: 'enroll',
              token: invite,
            });
          }}
        >
          <TextField
            autoComplete="username"
            defaultValue={details?.email}
            label="Work email"
            name="email"
            required
            slotProps={{ input: { readOnly: Boolean(invite) } }}
            type="email"
          />
          <TextField
            autoComplete={invite ? 'new-password' : 'current-password'}
            label={invite ? 'New password' : 'Password'}
            name="password"
            required
            slotProps={{ htmlInput: { maxLength: 128, minLength: 13 } }}
            type="password"
          />
          <TextField
            autoComplete="one-time-code"
            label="Authenticator code"
            name="factor"
            required
            slotProps={{
              htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' },
            }}
          />
          <Button disabled={busy} type="submit" variant="contained">
            Set up account
          </Button>
        </Stack>
      )}
      {!enrolled && <AccountAccessHelp view="invitation" />}
    </Stack>
  </Box>
);
