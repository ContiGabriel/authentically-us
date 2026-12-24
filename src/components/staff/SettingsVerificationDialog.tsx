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
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import type { AdminCredentials } from './AdminVerificationFields';

export const SettingsVerificationDialog = ({
  busy,
  description,
  error,
  onClose,
  onConfirm,
  title,
}: {
  busy: boolean;
  description: string;
  error: Error | null;
  onClose: () => void;
  onConfirm: (credentials: AdminCredentials) => void;
  title: string;
}) => {
  const [credentials, setCredentials] = useState(emptyAdminCredentials);
  return (
    <Dialog
      aria-labelledby="settings-confirmation-title"
      fullWidth
      maxWidth="xs"
      onClose={busy ? undefined : onClose}
      open
    >
      <DialogTitle id="settings-confirmation-title">{title}</DialogTitle>
      <DialogContent>
        <Typography>{description}</Typography>
        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error.message}
          </Alert>
        )}
        <AdminVerificationFields busy={busy} credentials={credentials} onChange={setCredentials} />
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={busy || !readyAdminCredentials(credentials)}
          onClick={() => {
            onConfirm(credentials);
            setCredentials(emptyAdminCredentials);
          }}
          variant="contained"
        >
          Confirm and save
        </Button>
      </DialogActions>
    </Dialog>
  );
};
