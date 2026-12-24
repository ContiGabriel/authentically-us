import MoreVert from '@mui/icons-material/MoreVert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ContactActions, ContactMessage } from '../../../services/staffService/interfaces';

export const ContactAssignment = ({
  actions,
  busy,
  message,
}: {
  actions: ContactActions;
  busy: boolean;
  message: ContactMessage;
}) => {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const menuId = useId();
  const titleId = useId();
  const title = t(
    message.assignee ? 'staffPortal.reassignPractitioner' : 'staffPortal.assignPractitioner',
  );
  const fields = { id: message.id, revision: message.revision ?? '' };
  const close = () => setSelected(null);
  return (
    <>
      <IconButton
        aria-controls={anchor ? menuId : undefined}
        aria-expanded={Boolean(anchor)}
        aria-haspopup="menu"
        aria-label={t('staffPortal.assignmentOptions', { name: message.name })}
        disabled={busy}
        onClick={event => setAnchor(event.currentTarget)}
        sx={{ ml: 'auto' }}
      >
        <MoreVert />
      </IconButton>
      <Menu anchorEl={anchor} id={menuId} onClose={() => setAnchor(null)} open={Boolean(anchor)}>
        <MenuItem
          disabled={!actions.practitioners.length}
          onClick={() => {
            setAnchor(null);
            setSelected('');
          }}
        >
          {title}
        </MenuItem>
        {message.assignee && (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              actions.send({ action: 'unassign-message', fields });
            }}
          >
            {t('staffPortal.unassign')}
          </MenuItem>
        )}
      </Menu>
      <Dialog
        aria-labelledby={titleId}
        fullWidth
        maxWidth="xs"
        onClose={close}
        open={selected !== null}
      >
        <DialogTitle id={titleId}>{title}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label={t('staffPortal.choosePractitioner')}
            margin="normal"
            onChange={event => setSelected(event.target.value)}
            select
            value={selected ?? ''}
          >
            {actions.practitioners.map(person => (
              <MenuItem key={person.id} value={person.id} disabled={person.id === message.assignee}>
                {person.name}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>{t('staffPortal.cancelAssignment')}</Button>
          <Button
            disabled={
              busy || !selected || !actions.practitioners.some(person => person.id === selected)
            }
            onClick={() => {
              if (!selected) return;
              close();
              actions.send({
                action: 'assign-message',
                fields: { ...fields, practitioner: selected },
              });
            }}
            variant="contained"
          >
            {t('staffPortal.saveAssignment')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
