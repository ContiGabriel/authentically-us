import { useContactReplies } from '../../../queries/staffQueries';
import { brand } from '../../../theme/tokens';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export const ContactReplyHistory = ({ date, id }: { date: Intl.DateTimeFormat; id: string }) => {
  const { t } = useTranslation();
  const history = useContactReplies(id);
  if (history.isPending)
    return (
      <Typography role="status" sx={{ mt: 2 }}>
        {t('staffPortal.loadingReplies')}
      </Typography>
    );
  if (history.isError)
    return (
      <Alert
        severity="error"
        sx={{ mt: 2 }}
        action={
          <Button onClick={() => void history.refetch()}>{t('staffPortal.retryReplies')}</Button>
        }
      >
        {t('staffPortal.replyLoadError')}
      </Alert>
    );
  if (!history.data.replies.length) return null;
  return (
    <Stack component="section" spacing={1.5} sx={{ mt: 3, overflowWrap: 'anywhere' }}>
      <Typography component="h4" sx={{ color: brand.teal, fontWeight: 750 }}>
        {t('staffPortal.sentReplies')}
      </Typography>
      {history.data.replies.map(reply => (
        <Paper
          key={reply.id}
          variant="outlined"
          sx={{ bgcolor: brand.tint, borderColor: brand.border, borderRadius: 1.5, p: 2 }}
        >
          <Typography component="h5" sx={{ color: brand.teal, fontWeight: 750 }}>
            {reply.subject}
          </Typography>
          <Typography color="text.secondary" variant="body2">
            {reply.sender} · {date.format(new Date(reply.sent))}
          </Typography>
          <Typography sx={{ color: brand.ink, lineHeight: 1.75, mt: 1.5, whiteSpace: 'pre-wrap' }}>
            {reply.body}
          </Typography>
        </Paper>
      ))}
    </Stack>
  );
};
