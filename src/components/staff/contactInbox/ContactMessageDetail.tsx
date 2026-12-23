import { nameInitials } from '../../../services/nameInitials';
import { portalWorkspaceMedia } from '../../../theme/pageFlowStyles';
import { brand } from '../../../theme/tokens';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type {
  ContactMessage,
  HandledContactMessage,
} from '../../../services/staffService/interfaces';
import type { RefObject } from 'react';

export const ContactMessageDetail = ({
  busy,
  date,
  headingRef,
  markHandled,
  message,
  onBack,
}: {
  busy: boolean;
  date: Intl.DateTimeFormat;
  headingRef: RefObject<HTMLHeadingElement | null>;
  markHandled: (id: string) => void;
  message: ContactMessage | HandledContactMessage;
  onBack: () => void;
}) => {
  const { t } = useTranslation();
  const handled = 'handled' in message;
  const emailLink = `mailto:${encodeURIComponent(message.email).replace('%40', '@')}`;
  return (
    <Box
      component="article"
      aria-label={t('staffPortal.messageDetails')}
      sx={{ display: 'flex', flex: 1, flexDirection: 'column', minHeight: 0, minWidth: 0 }}
    >
      <Box
        sx={{ borderBottom: `1px solid ${brand.border}`, flexShrink: 0, p: { sm: 2.5, xs: 1.75 } }}
      >
        <Button
          onClick={onBack}
          startIcon={<ArrowBack />}
          sx={{
            '@container (min-width: 630px)': { display: 'none' },
            mb: 1.5,
            textTransform: 'none',
          }}
        >
          {t('staffPortal.backToMessages')}
        </Button>
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
          <Avatar
            aria-hidden
            sx={{
              bgcolor: brand.tint,
              color: brand.teal,
              flexShrink: 0,
              fontSize: '1rem',
              fontWeight: 750,
              height: '2.75rem',
              width: '2.75rem',
            }}
          >
            {nameInitials(message.name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="h3"
              ref={headingRef}
              tabIndex={-1}
              sx={{
                color: brand.teal,
                fontSize: '1.25rem',
                fontWeight: 750,
                overflowWrap: 'anywhere',
              }}
            >
              {message.name}
            </Typography>
            <Link
              href={emailLink}
              sx={{
                color: brand.action,
                display: 'inline-block',
                fontSize: '.9rem',
                overflowWrap: 'anywhere',
              }}
            >
              {message.email}
            </Link>
          </Box>
        </Stack>
        <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
          <Chip
            color={handled ? 'success' : 'primary'}
            label={t(handled ? 'staffPortal.handledMessages' : 'staffPortal.pendingMessages')}
            size="small"
            variant="outlined"
          />
          <Typography
            component="time"
            dateTime={message.received}
            variant="caption"
            sx={{ color: brand.muted }}
          >
            {t('staffPortal.receivedMessage', { date: date.format(new Date(message.received)) })}
          </Typography>
        </Stack>
        {handled && (
          <Typography
            variant="body2"
            sx={{ color: brand.muted, mt: 0.75, overflowWrap: 'anywhere' }}
          >
            {t('staffPortal.handledMessage', { date: date.format(new Date(message.handled)) })}
            {message.handledBy ? ` · ${message.handledBy}` : ''}
          </Typography>
        )}
      </Box>
      <Box
        role="region"
        aria-label={t('staffPortal.messageBody')}
        tabIndex={0}
        sx={{
          '@container (min-width: 630px)': {
            overflowY: 'auto',
            overscrollBehaviorY: 'contain',
            scrollbarWidth: 'thin',
          },
          flex: '1 1 auto',
          minHeight: 0,
          minWidth: 0,
          p: { sm: 2.5, xs: 1.75 },
          [portalWorkspaceMedia]: {
            overflowY: 'auto',
            overscrollBehaviorY: 'contain',
            scrollbarWidth: 'thin',
          },
        }}
      >
        <Typography
          sx={{
            color: brand.ink,
            fontSize: '1rem',
            lineHeight: 1.75,
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-wrap',
          }}
        >
          {message.message}
        </Typography>
      </Box>
      {!handled && (
        <Stack
          direction="row"
          sx={{
            borderTop: `1px solid ${brand.border}`,
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: 1,
            p: { sm: 2, xs: 1.75 },
          }}
        >
          <Button
            component="a"
            href={emailLink}
            startIcon={<EmailOutlined />}
            sx={{ textTransform: 'none' }}
            variant="outlined"
          >
            {t('staffPortal.replyByEmail')}
          </Button>
          <Button
            disabled={busy}
            onClick={() => markHandled(message.id)}
            startIcon={<CheckCircleOutlined />}
            sx={{ textTransform: 'none' }}
            variant="contained"
          >
            {t('staffPortal.markAsHandled')}
          </Button>
        </Stack>
      )}
    </Box>
  );
};
