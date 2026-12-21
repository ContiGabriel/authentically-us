import { practitionerPortal, type PractitionerAccount } from '../../services/practitionerPortal';
import { brand } from '../../theme/tokens';
import { PortalRecordList, PortalRecordStack } from '../layout/PortalRecordList';
import { InvitePractitionerDialog } from './InvitePractitionerDialog';
import { PractitionerActionsMenu } from './PractitionerActionsMenu';
import { PractitionerResetDialog } from './PractitionerResetDialog';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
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
  const [changingAccess, setChangingAccess] = useState<PractitionerAccount | null>(null);
  const [resetting, setResetting] = useState<{
    account: PractitionerAccount;
    authenticator: boolean;
  } | null>(null);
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
      if ('action' in input && input.action === 'set-admin') setChangingAccess(null);
      await Promise.all([
        cache.invalidateQueries({ queryKey: accountsKey }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-overview'] }),
        cache.invalidateQueries({ queryKey: ['private', 'placement-review'] }),
        cache.invalidateQueries({ queryKey: ['session'] }),
        cache.invalidateQueries({ queryKey: ['practitioner', 'session'] }),
      ]);
    },
  });
  const error = update.error || accounts.error;
  return (
    <PortalRecordStack spacing={2.5}>
      {resetting && <PractitionerResetDialog {...resetting} onClose={() => setResetting(null)} />}
      {error && !inviting && !deleting && !changingAccess && (
        <Alert severity="error">{error.message}</Alert>
      )}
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
      <PortalRecordStack
        spacing={2}
        sx={{
          bgcolor: brand.surface,
          border: '1px solid',
          borderColor: brand.border,
          borderRadius: 3,
          p: { sm: 3, xs: 2 },
        }}
      >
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
        <PortalRecordList aria-label="Practitioner accounts">
          <Stack spacing={2}>
            {accounts.data?.accounts.map(account => (
              <Paper
                key={account.id}
                variant="outlined"
                sx={{
                  alignItems: 'center',
                  borderColor: brand.border,
                  borderRadius: 2,
                  columnGap: { sm: 2, xs: 1 },
                  display: 'grid',
                  gridTemplateAreas: {
                    sm: '"identity status actions"',
                    xs: '"identity actions" "status actions"',
                  },
                  gridTemplateColumns: {
                    sm: 'minmax(0, 1fr) max-content auto',
                    xs: 'minmax(0, 1fr) auto',
                  },
                  p: 1.5,
                  rowGap: 0.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{ alignItems: 'center', gridArea: 'identity', minWidth: 0 }}
                >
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
                    <Stack
                      direction="row"
                      sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mb: 0.35 }}
                    >
                      <Typography
                        component="strong"
                        sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}
                      >
                        {account.name}
                      </Typography>
                      <Chip
                        icon={account.isAdmin ? <AdminPanelSettingsOutlined /> : undefined}
                        label={
                          account.role === 'student'
                            ? 'Student'
                            : account.isAdmin
                              ? 'Practitioner admin'
                              : 'Practitioner'
                        }
                        size="small"
                        sx={{
                          '& .MuiChip-icon': { color: 'inherit', fontSize: '1rem' },
                          bgcolor:
                            account.role === 'student'
                              ? brand.attentionSurface
                              : account.isAdmin
                                ? brand.practitionerAdminSurface
                                : brand.tint,
                          color:
                            account.role === 'student'
                              ? brand.ink
                              : account.isAdmin
                                ? brand.discoveryHover
                                : brand.teal,
                          fontWeight: 700,
                        }}
                      />
                    </Stack>
                    <Typography
                      color="text.secondary"
                      sx={{ overflowWrap: 'anywhere' }}
                      variant="body2"
                    >
                      {account.email}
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
                  sx={{ gridArea: 'status', justifySelf: 'start', ml: { sm: 0, xs: '50px' } }}
                />
                <PractitionerActionsMenu
                  account={account}
                  busy={update.isPending}
                  ownAccount={account.id === accounts.data.ownAccountId}
                  onChangeAdmin={() => {
                    update.reset();
                    setChangingAccess(account);
                  }}
                  onDelete={() => {
                    update.reset();
                    setDeleting(account);
                  }}
                  onReset={() => setResetting({ account, authenticator: false })}
                  onResetAuthenticator={() => setResetting({ account, authenticator: true })}
                  onToggleAccess={() =>
                    update.mutate({
                      action: account.disabled ? 'restore' : 'suspend',
                      id: account.id,
                    })
                  }
                />
              </Paper>
            ))}
          </Stack>
        </PortalRecordList>
      </PortalRecordStack>
      <Dialog
        aria-labelledby="practitioner-access-title"
        fullWidth
        maxWidth="xs"
        open={Boolean(changingAccess)}
        onClose={() => {
          if (!update.isPending) setChangingAccess(null);
        }}
      >
        <DialogTitle id="practitioner-access-title">
          {changingAccess?.isAdmin ? 'Remove admin access?' : 'Give full admin access?'}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {changingAccess?.isAdmin
              ? `${changingAccess.name} will keep their practitioner portal. Their admin access will end immediately.`
              : `${changingAccess?.name ?? ''} will be able to manage accounts, change admin access and remove placement approvals.`}
          </Typography>
          {update.error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {update.error.message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button disabled={update.isPending} onClick={() => setChangingAccess(null)}>
            Cancel
          </Button>
          <Button
            disabled={!changingAccess || update.isPending}
            onClick={() => {
              if (changingAccess)
                update.mutate({
                  action: 'set-admin',
                  enabled: !changingAccess.isAdmin,
                  id: changingAccess.id,
                });
            }}
            variant="contained"
          >
            {changingAccess?.isAdmin ? 'Remove admin access' : 'Make admin'}
          </Button>
        </DialogActions>
      </Dialog>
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
    </PortalRecordStack>
  );
};
