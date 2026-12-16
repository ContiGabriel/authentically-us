import { practitionerPortal, type PractitionerAccount } from '../services/practitionerPortal';
import { brand } from '../theme/tokens';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import PersonAddOutlined from '@mui/icons-material/PersonAddOutlined';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

const accountsKey = ['private', 'practitioner-accounts'] as const;
const initials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  const first = Array.from(parts[0])[0] ?? '';
  const last = parts.length > 1 ? Array.from(parts.at(-1) ?? '')[0] : '';
  return (first + last).toUpperCase();
};
export const PractitionerManagement = () => {
  const cache = useQueryClient();
  const [role, setRole] = useState('practitioner');
  const [id, setId] = useState('');
  const [invite, setInvite] = useState('');
  const [inviting, setInviting] = useState(false);
  const [deleting, setDeleting] = useState<PractitionerAccount | null>(null);
  const accounts = useQuery({
    queryFn: practitionerPortal.accounts,
    queryKey: accountsKey,
    retry: false,
  });
  const options = useQuery({
    enabled: inviting,
    queryFn: practitionerPortal.options,
    queryKey: ['private', 'cliniko-practitioners'],
    retry: false,
  });
  const update = useMutation({
    gcTime: 0,
    mutationFn: practitionerPortal.update,
    onSuccess: async (result, input) => {
      setInvite(result.invite ?? '');
      if ('action' in input && input.action === 'delete') setDeleting(null);
      await Promise.all([
        cache.invalidateQueries({ queryKey: accountsKey }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-overview'] }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-review'] }),
      ]);
    },
  });
  const error = update.error || accounts.error;
  const available =
    options.data?.options.filter(
      option =>
        !accounts.data?.accounts.some(
          account => account.id === option.id && (account.active || account.disabled),
        ),
    ) ?? [];

  return (
    <Stack spacing={2.5}>
      {error && !inviting && !deleting && <Alert severity="error">{error.message}</Alert>}
      <Dialog
        aria-labelledby="invite-practitioner-title"
        fullWidth
        maxWidth="sm"
        open={inviting}
        onClose={() => {
          if (!update.isPending) setInviting(false);
        }}
      >
        <DialogTitle id="invite-practitioner-title">Invite practitioner</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography>
              Verify the practitioner’s work email before sharing their one-hour invitation
              privately.
            </Typography>
            {options.error && <Alert severity="error">{options.error.message}</Alert>}
            {error && <Alert severity="error">{error.message}</Alert>}
            <Stack
              component="form"
              spacing={2}
              onSubmit={event => {
                event.preventDefault();
                setInvite('');
                update.mutate({
                  ...Object.fromEntries(new FormData(event.currentTarget)),
                  action: 'invite',
                });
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
                disabled={options.isPending || accounts.isPending || update.isPending}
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
                disabled={!id || update.isPending}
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
          <Button disabled={update.isPending} onClick={() => setInviting(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      <Paper
        variant="outlined"
        sx={{
          bgcolor: brand.surface,
          borderColor: brand.border,
          borderRadius: 3,
          p: { sm: 3, xs: 2 },
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction={{ sm: 'row', xs: 'column' }}
            spacing={1}
            sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <div>
              <Typography component="h2" variant="h6">
                Practitioner accounts
              </Typography>
              {accounts.data && (
                <Typography color="text.secondary" variant="body2">
                  {accounts.data.accounts.length}{' '}
                  {accounts.data.accounts.length === 1 ? 'account' : 'accounts'}
                </Typography>
              )}
            </div>
            <Button
              startIcon={<PersonAddOutlined />}
              variant="contained"
              onClick={() => {
                setId('');
                setInvite('');
                setRole('practitioner');
                update.reset();
                setInviting(true);
              }}
            >
              Invite practitioner
            </Button>
          </Stack>
          {accounts.isPending && <p role="status">Loading accounts…</p>}
          {accounts.data?.accounts.length === 0 && <p>No practitioner accounts yet.</p>}
          {accounts.data?.accounts.map(account => (
            <Paper
              key={account.id}
              variant="outlined"
              sx={{
                alignItems: 'center',
                borderColor: brand.border,
                borderRadius: 2,
                display: 'grid',
                gap: { md: 2, xs: 1 },
                gridTemplateColumns: { md: 'minmax(0, 1fr) 8rem 13.5rem', xs: 'minmax(0, 1fr)' },
                p: 1.5,
              }}
            >
              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
                <Avatar
                  aria-hidden
                  sx={{
                    bgcolor: brand.tint,
                    color: brand.teal,
                    flexShrink: 0,
                    fontSize: '.875rem',
                    fontWeight: 700,
                  }}
                >
                  {initials(account.name)}
                </Avatar>
                <div>
                  <Typography component="strong" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                    {account.name}
                  </Typography>
                  <Typography
                    color="text.secondary"
                    sx={{ overflowWrap: 'anywhere' }}
                    variant="body2"
                  >
                    {account.email} · {account.role === 'student' ? 'Student' : 'Practitioner'}
                  </Typography>
                </div>
              </Stack>
              <Chip
                size="small"
                variant="outlined"
                color={account.disabled ? 'warning' : account.active ? 'success' : 'default'}
                label={
                  account.disabled ? 'Suspended' : account.active ? 'Active' : 'Invite pending'
                }
                sx={{ justifySelf: 'start' }}
              />
              <Stack
                direction="row"
                sx={{ flexWrap: 'wrap', gap: 0.75, justifyContent: { md: 'flex-end' } }}
              >
                <Button
                  disabled={update.isPending}
                  size="small"
                  variant="outlined"
                  onClick={() =>
                    update.mutate({
                      action: account.disabled ? 'restore' : 'suspend',
                      id: account.id,
                    })
                  }
                >
                  {account.disabled ? 'Restore access' : 'Suspend access'}
                </Button>
                <Button
                  color="error"
                  disabled={update.isPending}
                  size="small"
                  startIcon={<DeleteOutlined />}
                  onClick={() => {
                    update.reset();
                    setDeleting(account);
                  }}
                >
                  Delete
                </Button>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Paper>
      <Dialog
        aria-labelledby="delete-practitioner-title"
        fullWidth
        maxWidth="xs"
        open={Boolean(deleting)}
        onClose={() => {
          if (!update.isPending) setDeleting(null);
        }}
      >
        <DialogTitle id="delete-practitioner-title">Delete practitioner account?</DialogTitle>
        <DialogContent>
          <Typography>
            This removes portal access for {deleting?.name}. Their Cliniko profile, placement
            approvals, and supervision history are retained.
          </Typography>
          {update.error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {update.error.message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={update.isPending} onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            color="error"
            disabled={!deleting || update.isPending}
            onClick={() => {
              if (deleting) update.mutate({ action: 'delete', id: deleting.id });
            }}
            variant="contained"
          >
            Delete account
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};
