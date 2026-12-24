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
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { Dayjs } from 'dayjs';
import 'dayjs/locale/en-gb';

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
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const [invite, setInvite] = useState('');
  const [placementStart, setPlacementStart] = useState<Dayjs | null>(null);
  const [credentials, setCredentials] = useState(emptyAdminCredentials);
  const options = useQuery({
    queryFn: practitionerPortal.options,
    queryKey: ['private', 'cliniko-practitioners'],
    retry: false,
  });
  const invitationEmail = useQuery({
    enabled: Boolean(id),
    queryFn: ({ signal }) => practitionerPortal.invitationEmail(id, signal),
    queryKey: ['private', 'cliniko-practitioner-email', id],
    retry: false,
    staleTime: 60_000,
  });
  const email = emailOverride ?? invitationEmail.data?.email ?? '';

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
              if (role === 'student' && !placementStart?.isValid()) return;
              if (!readyAdminCredentials(credentials)) return;
              setInvite('');
              void onInvite({
                ...Object.fromEntries(new FormData(event.currentTarget)),
                ...credentials,
                action: 'invite',
                ...(role === 'student' && { placementStart: placementStart?.format('YYYY-MM-DD') }),
              })
                .then(result => setInvite(result.invite ?? ''))
                .catch(() => {});
              setCredentials(emptyAdminCredentials);
            }}
          >
            <TextField
              label="Cliniko practitioner"
              name="id"
              onChange={event => {
                setId(event.target.value);
                setEmailOverride(null);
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
            <TextField
              autoComplete="off"
              label="Verified work email"
              name="email"
              required
              type="email"
              value={email}
              disabled={!id || busy || invitationEmail.isFetching}
              onChange={event => {
                setEmailOverride(event.target.value);
                setInvite('');
              }}
              helperText={
                invitationEmail.isFetching
                  ? 'Looking up the email in Cliniko…'
                  : invitationEmail.data?.email && emailOverride === null
                    ? 'Filled from the practitioner’s Cliniko user account.'
                    : id && (invitationEmail.isError || !invitationEmail.data?.email)
                      ? 'Email unavailable from Cliniko. Enter the verified work email.'
                      : undefined
              }
            />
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
                <LocalizationProvider adapterLocale="en-gb" dateAdapter={AdapterDayjs}>
                  <DatePicker
                    disabled={busy}
                    label="Placement start"
                    onChange={setPlacementStart}
                    slotProps={{ textField: { required: true } }}
                    value={placementStart}
                  />
                </LocalizationProvider>
                <TextField
                  label="Target hours (optional)"
                  name="targetHours"
                  type="number"
                  slotProps={{ htmlInput: { max: 10000, min: 0, step: 'any' } }}
                />
              </Stack>
            )}
            <AdminVerificationFields
              busy={busy}
              credentials={credentials}
              onChange={setCredentials}
            />
            <Button
              disabled={
                !id ||
                !email.trim() ||
                invitationEmail.isFetching ||
                busy ||
                !readyAdminCredentials(credentials) ||
                (role === 'student' && !placementStart?.isValid())
              }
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
