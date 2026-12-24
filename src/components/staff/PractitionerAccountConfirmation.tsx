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
import type { PractitionerAccount } from '../../services/practitionerPortal';

export type PractitionerAccountChange = {
  account: PractitionerAccount;
  action: 'delete' | 'restore' | 'set-admin' | 'suspend';
};

export const PractitionerAccountConfirmation = ({
  account,
  action,
  busy,
  error,
  onClose,
  onConfirm,
}: PractitionerAccountChange & {
  busy: boolean;
  error: Error | null;
  onClose: () => void;
  onConfirm: (input: object) => void;
}) => {
  const [credentials, setCredentials] = useState(emptyAdminCredentials);
  const messages = {
    delete: {
      description: `This removes portal access for ${account.name}. Their Cliniko profile, placement approvals and supervision history are retained.`,
      label: 'Delete account',
      title: 'Delete practitioner account?',
    },
    restore: {
      description: `Restore portal access for ${account.name}.`,
      label: 'Restore access',
      title: 'Restore access?',
    },
    'set-admin': account.isAdmin
      ? {
          description: `${account.name} will keep their practitioner portal. Their admin access will end immediately.`,
          label: 'Remove admin access',
          title: 'Remove admin access?',
        }
      : {
          description: `${account.name} will be able to manage accounts, change admin access and remove placement approvals.`,
          label: 'Make admin',
          title: 'Give full admin access?',
        },
    suspend: {
      description: `Suspend portal access and end active sessions for ${account.name}.`,
      label: 'Suspend access',
      title: 'Suspend access?',
    },
  };
  const message = messages[action];
  return (
    <Dialog
      aria-labelledby="practitioner-confirmation-title"
      fullWidth
      maxWidth="xs"
      onClose={() => {
        if (!busy) onClose();
      }}
      open
    >
      <DialogTitle id="practitioner-confirmation-title">{message.title}</DialogTitle>
      <DialogContent>
        <Typography>{message.description}</Typography>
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
          color={action === 'delete' || action === 'suspend' ? 'error' : 'primary'}
          disabled={busy || !readyAdminCredentials(credentials)}
          onClick={() => {
            onConfirm({
              ...credentials,
              action,
              id: account.id,
              ...(action === 'set-admin' && { enabled: !account.isAdmin }),
            });
            setCredentials(emptyAdminCredentials);
          }}
          variant="contained"
        >
          {message.label}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
