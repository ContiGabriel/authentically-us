import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

export type SettingsAction = 'save' | 'remove-key' | 'clear-settings' | 'disable-discovery';

const messages = {
  'clear-settings': {
    description:
      'This removes the stored API key, practice address and discovery call selections, and restores the default call durations. Existing appointments and portal records are retained.',
    label: 'Clear and save',
    title: 'Clear all Cliniko settings?',
    warning:
      'Cliniko-connected features will be disabled until an administrator completes setup again.',
  },
  'disable-discovery': {
    description:
      'The public booking button will be hidden and new discovery calls will stop. Existing appointments and other Cliniko-connected features remain available.',
    label: 'Disable discovery calls',
    title: 'Disable discovery call booking?',
    warning: '',
  },
  'remove-key': {
    description:
      'Verify your identity to disconnect Cliniko. To revoke the key in Cliniko itself, open My info → API keys in your Cliniko account.',
    label: 'Remove API key',
    title: 'Remove Cliniko API key?',
    warning:
      'Removing the key will disable discovery call booking and Cliniko-connected portal features until a new key is tested and saved.',
  },
  save: {
    description: 'Verify your identity to save the Cliniko settings.',
    label: 'Confirm and save',
    title: 'Confirm configuration change',
    warning: '',
  },
};

export const ClinikoSettingsConfirmation = ({
  action,
  busy,
  error,
  onCancel,
  onConfirm,
}: {
  action: SettingsAction;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (password: string, factor: string) => void;
}) => {
  const [password, setPassword] = useState('');
  const [factor, setFactor] = useState('');
  const message = messages[action];

  return (
    <Dialog
      open
      onClose={() => {
        if (!busy) onCancel();
      }}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>{message.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {message.warning && <Alert severity="warning">{message.warning}</Alert>}
          <Typography>{message.description}</Typography>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Your password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            disabled={busy}
          />
          <TextField
            label="Authenticator code"
            autoComplete="one-time-code"
            value={factor}
            onChange={event => setFactor(event.target.value)}
            disabled={busy}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color={action === 'save' ? 'primary' : 'error'}
          disabled={busy || !password || !/^\d{6}$/.test(factor)}
          onClick={() => {
            onConfirm(password, factor);
            setPassword('');
            setFactor('');
          }}
        >
          {message.label}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
