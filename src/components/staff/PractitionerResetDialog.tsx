import { practitionerPortal, type PractitionerAccount } from '../../services/practitionerPortal';
import {
  AdminVerificationFields,
  emptyAdminCredentials,
  readyAdminCredentials,
} from './AdminVerificationFields';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import type { AdminCredentials } from './AdminVerificationFields';

export const PractitionerResetDialog = ({
  account,
  authenticator = false,
  onClose,
}: {
  account: PractitionerAccount;
  authenticator?: boolean;
  onClose: () => void;
}) => {
  const [credentials, setCredentials] = useState(emptyAdminCredentials);
  const reset = useMutation({
    gcTime: 0,
    mutationFn: (verification: AdminCredentials) =>
      practitionerPortal.issueReset(account.id, authenticator, verification),
  });
  return (
    <Dialog
      aria-labelledby="reset-practitioner-title"
      fullWidth
      maxWidth="sm"
      open
      onClose={onClose}
    >
      <DialogTitle id="reset-practitioner-title">
        Reset {authenticator ? 'authenticator' : 'password'} for {account.name}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <Typography>
            Share the link privately with {account.email}. It expires in 30 minutes and requires{' '}
            {authenticator ? 'their current password' : 'their existing authenticator code'}.
            Generating a new link replaces any previous one.
          </Typography>
          {reset.data && (
            <TextField
              fullWidth
              label={authenticator ? 'Authenticator reset link' : 'Password reset link'}
              slotProps={{ input: { readOnly: true } }}
              value={reset.data.resetLink}
              onFocus={event => event.target.select()}
            />
          )}
          {reset.error && <Alert severity="error">{reset.error.message}</Alert>}
          {!reset.data && (
            <AdminVerificationFields
              busy={reset.isPending}
              credentials={credentials}
              onChange={setCredentials}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={reset.isPending} onClick={onClose}>
          {reset.data ? 'Done' : 'Cancel'}
        </Button>
        {!reset.data && (
          <Button
            disabled={reset.isPending || !readyAdminCredentials(credentials)}
            onClick={() => {
              reset.mutate(credentials);
              setCredentials(emptyAdminCredentials);
            }}
            variant="contained"
          >
            Generate reset link
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};
