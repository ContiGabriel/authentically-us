import { practitionerPortal } from '../../services/practitionerPortal';
import { accountCardSx, accountPageSx } from '../../theme/accountStyles';
import { AccountAccessHelp } from '../help/AccountAccessHelp';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import { type SubmitEvent, useState } from 'react';

export const PasswordReset = ({ onClose, token }: { onClose: () => void; token: string }) => {
  const [mismatch, setMismatch] = useState(false);
  const reset = useMutation({
    gcTime: 0,
    mutationFn: (fields: { factor: FormDataEntryValue | null; password: string }) =>
      practitionerPortal.changeSession({ ...fields, action: 'reset-password', token }),
  });
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = String(fields.get('password') ?? '');
    const matches = password === fields.get('confirmPassword');
    setMismatch(!matches);
    if (matches) reset.mutate({ factor: fields.get('factor'), password });
    else reset.reset();
  };

  return (
    <Box component="section" sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center' }}>
      <Stack spacing={2} sx={{ ...accountCardSx, width: 'min(100%, 29rem)' }}>
        <Typography component="h1" variant="h4">
          Reset your password
        </Typography>
        {reset.isSuccess ? (
          <>
            <Alert severity="success">
              Your password has changed. Use a fresh authenticator code when you sign in.
            </Alert>
            <Button onClick={() => window.location.replace(routePaths.signIn)} variant="contained">
              Sign in
            </Button>
          </>
        ) : (
          <Stack component="form" onSubmit={submit} spacing={2}>
            <Typography>
              Choose a new password and enter the code from your existing authenticator entry.
            </Typography>
            <TextField
              autoComplete="new-password"
              label="New password"
              name="password"
              required
              slotProps={{ htmlInput: { maxLength: 128, minLength: 13 } }}
              helperText="Use 13 characters or more."
              type="password"
            />
            <TextField
              autoComplete="new-password"
              error={mismatch}
              helperText={mismatch ? 'The passwords must match.' : undefined}
              label="Confirm new password"
              name="confirmPassword"
              required
              type="password"
            />
            <TextField
              autoComplete="one-time-code"
              label="Authenticator code"
              name="factor"
              required
              slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' } }}
            />
            {reset.error && <Alert severity="error">{reset.error.message}</Alert>}
            <Button disabled={reset.isPending} type="submit" variant="contained">
              Reset password
            </Button>
            <Button disabled={reset.isPending} onClick={onClose}>
              Return to sign in
            </Button>
          </Stack>
        )}
        {!reset.isSuccess && <AccountAccessHelp view="password-reset" />}
      </Stack>
    </Box>
  );
};
import { routePaths } from '../../routes/routePaths';
