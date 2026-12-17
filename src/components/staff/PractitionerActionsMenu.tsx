import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import BlockOutlined from '@mui/icons-material/BlockOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import LockResetOutlined from '@mui/icons-material/LockResetOutlined';
import MoreVert from '@mui/icons-material/MoreVert';
import RestoreOutlined from '@mui/icons-material/RestoreOutlined';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useId, useState } from 'react';
import type { PractitionerAccount } from '../../services/practitionerPortal';

export const PractitionerActionsMenu = ({
  account,
  busy,
  onChangeAdmin,
  onDelete,
  onReset,
  onResetAuthenticator,
  onToggleAccess,
  ownAccount,
}: {
  account: PractitionerAccount;
  busy: boolean;
  onChangeAdmin: () => void;
  onDelete: () => void;
  onReset: () => void;
  onResetAuthenticator: () => void;
  onToggleAccess: () => void;
  ownAccount: boolean;
}) => {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const id = useId();
  const open = Boolean(anchor);
  const canReset = Boolean(account.active && !account.disabled);
  const canChangeAdmin =
    !ownAccount && account.role === 'practitioner' && (account.isAdmin || canReset);

  const run = (action: () => void) => {
    setAnchor(null);
    action();
  };

  return (
    <>
      <IconButton
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Actions for ${account.name}`}
        aria-disabled={busy}
        id={`${id}-trigger`}
        sx={{ color: 'text.secondary', gridArea: 'actions' }}
        onClick={event => {
          if (!busy) setAnchor(event.currentTarget);
        }}
      >
        <MoreVert />
      </IconButton>
      <Menu
        anchorEl={anchor}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        open={open}
        slotProps={{ list: { 'aria-labelledby': `${id}-trigger`, id } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        onClose={() => setAnchor(null)}
      >
        {canReset && (
          <MenuItem onClick={() => run(onReset)}>
            <ListItemIcon>
              <LockResetOutlined fontSize="small" />
            </ListItemIcon>
            Reset password
          </MenuItem>
        )}
        {canReset && !ownAccount && (
          <MenuItem onClick={() => run(onResetAuthenticator)}>
            <ListItemIcon>
              <AdminPanelSettingsOutlined fontSize="small" />
            </ListItemIcon>
            Reset authenticator
          </MenuItem>
        )}
        {Boolean(canChangeAdmin) && (
          <MenuItem onClick={() => run(onChangeAdmin)}>
            <ListItemIcon>
              <AdminPanelSettingsOutlined fontSize="small" />
            </ListItemIcon>
            {account.isAdmin ? 'Remove admin access' : 'Make admin'}
          </MenuItem>
        )}
        {(!ownAccount || Boolean(account.disabled)) && (
          <MenuItem onClick={() => run(onToggleAccess)}>
            <ListItemIcon>
              {account.disabled ? (
                <RestoreOutlined fontSize="small" />
              ) : (
                <BlockOutlined fontSize="small" />
              )}
            </ListItemIcon>
            {account.disabled ? 'Restore access' : 'Suspend access'}
          </MenuItem>
        )}
        {!ownAccount && <Divider />}
        {!ownAccount && (
          <MenuItem sx={{ color: 'error.main' }} onClick={() => run(onDelete)}>
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteOutlined fontSize="small" />
            </ListItemIcon>
            Delete account
          </MenuItem>
        )}
      </Menu>
    </>
  );
};
