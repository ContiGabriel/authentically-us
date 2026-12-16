import { practitionerPortal, type PractitionerAccount } from '../../services/practitionerPortal';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export const InvitePractitionerDialog = ({
  accounts,
  busy,
  error,
  loadingAccounts,
  onClose,
  onInvite,
}: {
  accounts: PractitionerAccount[];
  busy: boolean;
  error: Error | null;
  loadingAccounts: boolean;
  onClose: () => void;
  onInvite: (input: object) => Promise<{ invite?: string }>;
}) => {
  const [role, setRole] = useState('practitioner');
  const [id, setId] = useState('');
  const [invite, setInvite] = useState('');
  const options = useQuery({
    queryFn: practitionerPortal.options,
    queryKey: ['private', 'cliniko-practitioners'],
    retry: false,
  });

  const available =
    options.data?.options.filter(
      option =>
        !accounts.some(account => account.id === option.id && (account.active || account.disabled)),
    ) ?? [];

  return (
    <Dialog
      aria-labelledby="invite-practitioner-title"
      fullWidth
      maxWidth="sm"
      open
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <DialogTitle id="invite-practitioner-title">Invite practitioner</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography>
            Verify the practitioner’s work email before sharing their one-hour invitation privately.
          </Typography>
          {options.error && <Alert severity="error">{options.error.message}</Alert>}
          {error && <Alert severity="error">{error.message}</Alert>}
          <Stack
            component="form"
            spacing={2}
            onSubmit={event => {
              event.preventDefault();
              setInvite('');
              void onInvite({
                ...Object.fromEntries(new FormData(event.currentTarget)),
                action: 'invite',
              })
                .then(result => setInvite(result.invite ?? ''))
                .catch(() => {});
            }}
          >
            <TextField
              label="Cliniko practitioner"
              name="id"
              onChange={event => {
                setId(event.target.value);
                setInvite('');
              }}
              required
              select
              value={id}
              disabled={options.isPending || loadingAccounts || busy}
            >
              <MenuItem disabled value="">
                Choose an active practitioner
              </MenuItem>
              {available.map(option => (
                <MenuItem key={option.id} value={option.id}>
                  {option.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField label="Verified work email" name="email" required type="email" />
            <TextField
              label="Account type"
              name="role"
              onChange={event => setRole(event.target.value)}
              select
              value={role}
            >
              <MenuItem value="practitioner">Practitioner</MenuItem>
              <MenuItem value="student">Student practitioner</MenuItem>
            </TextField>
            {role === 'student' && (
              <Stack direction={{ sm: 'row', xs: 'column' }} spacing={2}>
                <TextField
                  label="Placement start"
                  name="placementStart"
                  required
                  type="date"
                  slotProps={{ inputLabel: { shrink: true } }}
                />
                <TextField
                  label="Target hours (optional)"
                  name="targetHours"
                  type="number"
                  slotProps={{ htmlInput: { max: 10000, min: 0, step: 'any' } }}
                />
              </Stack>
            )}
            <Button
              disabled={!id || busy}
              type="submit"
              variant="contained"
              sx={{ alignSelf: 'start' }}
            >
              Create invitation
            </Button>
          </Stack>
          {invite && (
            <TextField
              label="Invitation link"
              onFocus={event => event.target.select()}
              slotProps={{ input: { readOnly: true } }}
              value={invite}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={() => onClose()}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
