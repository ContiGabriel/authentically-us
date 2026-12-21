import { brand } from '../../theme/tokens';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

type Props = {
  busy: boolean;
  hasApiKey: boolean;
  onChange: (key: string) => void;
  onRemove: () => void;
  replacementPending: boolean;
  saved: boolean;
};

export const ClinikoApiKey = ({
  busy,
  hasApiKey,
  onChange,
  onRemove,
  replacementPending,
  saved,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [candidate, setCandidate] = useState('');
  const configured = hasApiKey && saved && !replacementPending;
  const close = () => {
    setCandidate('');
    setOpen(false);
  };

  return (
    <>
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={2}
        sx={{
          alignItems: { sm: 'center', xs: 'stretch' },
          bgcolor: brand.surface,
          border: '1px solid',
          borderColor: brand.border,
          borderRadius: 2,
          justifyContent: 'space-between',
          p: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
          {configured ? (
            <CheckCircleOutlined color="success" aria-hidden="true" />
          ) : (
            <KeyOutlined color="action" aria-hidden="true" />
          )}
          <div>
            <Typography sx={{ fontWeight: 700 }}>
              {replacementPending
                ? 'New API key ready to test'
                : configured
                  ? 'API key saved'
                  : hasApiKey
                    ? 'API key available'
                    : 'API key required'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {replacementPending
                ? 'Test the configuration and save to apply the new key.'
                : configured
                  ? 'Securely stored and encrypted.'
                  : hasApiKey
                    ? 'Test the existing key to complete setup.'
                    : 'Create a key in Cliniko under My info → API keys.'}
            </Typography>
          </div>
        </Stack>
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1}
          sx={{
            alignItems: { sm: 'center', xs: 'stretch' },
            flexShrink: 0,
            flexWrap: 'wrap',
          }}
        >
          {replacementPending && (
            <Button disabled={busy} onClick={() => onChange('')}>
              Undo
            </Button>
          )}
          <Button disabled={busy} onClick={() => setOpen(true)} variant="outlined">
            {hasApiKey || replacementPending ? 'Change API key' : 'Add API key'}
          </Button>
          {hasApiKey && !replacementPending && (
            <Button color="error" disabled={busy} onClick={onRemove}>
              Remove API key
            </Button>
          )}
        </Stack>
      </Stack>
      <Dialog open={open} onClose={close} fullWidth maxWidth="sm">
        <DialogTitle>{hasApiKey ? 'Change Cliniko API key' : 'Add Cliniko API key'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography color="text.secondary">
              Paste the complete API key from Cliniko, including its region suffix. Test and save
              the configuration to apply it securely.
            </Typography>
            <TextField
              autoComplete="off"
              fullWidth
              label="New Cliniko API key"
              multiline
              minRows={2}
              value={candidate}
              slotProps={{ htmlInput: { autoCapitalize: 'none', spellCheck: false } }}
              onChange={event => setCandidate(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button
            disabled={!candidate.trim()}
            onClick={() => {
              onChange(candidate.trim());
              close();
            }}
            variant="contained"
          >
            Use this key
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
