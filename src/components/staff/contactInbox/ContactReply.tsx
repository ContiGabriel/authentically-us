import { useStaffActionMutation } from '../../../queries/staffQueries';
import { ApiError } from '../../../services/apiClient';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import SendOutlined from '@mui/icons-material/SendOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ContactMessage } from '../../../services/staffService/interfaces';

export const ContactReply = ({ busy, message }: { busy: boolean; message: ContactMessage }) => {
  const { t } = useTranslation();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(() => t('staffPortal.replyDefaultSubject'));
  const [text, setText] = useState('');
  const requestRef = useRef<string | null>(null);
  const send = useStaffActionMutation();
  const close = () => {
    if (!send.isPending) setOpen(false);
  };
  const submit = () => {
    requestRef.current ??= crypto.randomUUID();
    send.mutate(
      {
        action: 'reply-message',
        fields: {
          id: message.id,
          requestId: requestRef.current,
          revision: message.revision ?? '',
          subject,
          text,
        },
      },
      {
        onError: error => {
          if (error instanceof ApiError && error.code === 'reply-failed') requestRef.current = null;
        },
        onSuccess: () => {
          setOpen(false);
          setText('');
          requestRef.current = null;
        },
      },
    );
  };
  return (
    <>
      <Button
        disabled={busy || send.isPending}
        onClick={() => setOpen(true)}
        startIcon={<EmailOutlined />}
        sx={{ textTransform: 'none' }}
        variant="outlined"
      >
        {t('staffPortal.replyByEmail')}
      </Button>
      <Dialog aria-labelledby={titleId} fullWidth maxWidth="sm" onClose={close} open={open}>
        <DialogTitle id={titleId}>{t('staffPortal.replyByEmail')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography sx={{ overflowWrap: 'anywhere' }}>
              {t('staffPortal.replyRecipient', { email: message.email })}
            </Typography>
            <TextField
              disabled={send.isPending}
              label={t('staffPortal.replySubject')}
              onChange={event => setSubject(event.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 150 } }}
              value={subject}
            />
            <TextField
              autoFocus
              disabled={send.isPending}
              label={t('staffPortal.replyText')}
              maxRows={12}
              minRows={5}
              multiline
              onChange={event => setText(event.target.value)}
              required
              slotProps={{ htmlInput: { maxLength: 5000 } }}
              value={text}
            />
            {send.error && <Alert severity="error">{send.error.message}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button disabled={send.isPending} onClick={close}>
            {t('staffPortal.cancelAssignment')}
          </Button>
          <Button
            disabled={busy || send.isPending || !subject.trim() || !text.trim()}
            onClick={submit}
            startIcon={<SendOutlined />}
            variant="contained"
          >
            {t(send.isPending ? 'staffPortal.sendingReply' : 'staffPortal.sendReply')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
