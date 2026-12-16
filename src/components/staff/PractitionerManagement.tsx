import { practitionerPortal, type PractitionerAccount } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { InvitePractitionerDialog } from './InvitePractitionerDialog';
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
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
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
  const [inviting, setInviting] = useState(false);
  const [deleting, setDeleting] = useState<PractitionerAccount | null>(null);
  const accounts = useQuery({
    queryFn: practitionerPortal.accounts,
    queryKey: accountsKey,
    retry: false,
  });
  const update = useMutation({
    gcTime: 0,
    mutationFn: practitionerPortal.update,
    onSuccess: async (_, input) => {
      if ('action' in input && input.action === 'delete') setDeleting(null);
      await Promise.all([
        cache.invalidateQueries({ queryKey: accountsKey }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-overview'] }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-review'] }),
      ]);
    },
  });
  const error = update.error || accounts.error;
  return (
    <Stack spacing={2.5}>
      {error && !inviting && !deleting && <Alert severity="error">{error.message}</Alert>}
      {inviting && (
        <InvitePractitionerDialog
          accounts={accounts.data?.accounts ?? []}
          busy={update.isPending}
          error={error}
          loadingAccounts={accounts.isPending}
          onClose={() => setInviting(false)}
          onInvite={update.mutateAsync}
        />
      )}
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
