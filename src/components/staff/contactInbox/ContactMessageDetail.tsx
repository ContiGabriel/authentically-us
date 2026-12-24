import { nameInitials } from '../../../services/nameInitials';
import { portalSplitScrollSx, portalSplitWide } from '../../../theme/portalSplitStyles';
import { brand } from '../../../theme/tokens';
import { ContactAssignment } from './ContactAssignment';
import { ContactReply } from './ContactReply';
import { ContactReplyHistory } from './ContactReplyHistory';
import ArrowBack from '@mui/icons-material/ArrowBack';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import PersonAddAlt1Outlined from '@mui/icons-material/PersonAddAlt1Outlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type {
  ContactMessage,
  ContactActions,
  HandledContactMessage,
} from '../../../services/staffService/interfaces';
import type { RefObject } from 'react';

export const ContactMessageDetail = ({
  actions,
  busy,
  date,
  headingRef,
  message,
  onBack,
}: {
  actions: ContactActions;
  busy: boolean;
  date: Intl.DateTimeFormat;
  headingRef: RefObject<HTMLHeadingElement | null>;
  message: ContactMessage | HandledContactMessage;
  onBack: () => void;
}) => {
  const { t } = useTranslation();
  const handled = 'handled' in message;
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
            mb: 1.5,
            [portalSplitWide]: { display: 'none' },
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
            <Typography
              sx={{
                color: brand.action,
                display: 'inline-block',
                fontSize: '.9rem',
                overflowWrap: 'anywhere',
              }}
            >
              {message.email}
            </Typography>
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
          {(!handled || message.assigneeName) && (
            <Chip
              color={!handled && message.assignee === actions.accountId ? 'primary' : 'default'}
              label={
                !handled && message.assignee === actions.accountId
                  ? t('staffPortal.assignedToYou')
                  : message.assigneeName
                    ? t('staffPortal.assignedTo', { name: message.assigneeName })
                    : t('staffPortal.unassigned')
              }
              size="small"
              sx={{
                '& .MuiChip-label': { overflowWrap: 'anywhere', whiteSpace: 'normal' },
                height: 'auto',
              }}
            />
          )}
        </Stack>
        {message.repliedAt && (
          <Typography variant="body2" sx={{ color: brand.muted, mt: 0.75 }}>
            {t('staffPortal.replySentAt', { date: date.format(new Date(message.repliedAt)) })}
          </Typography>
        )}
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
          ...portalSplitScrollSx,
          flex: '1 1 auto',
          minHeight: 0,
          minWidth: 0,
          p: { sm: 2.5, xs: 1.75 },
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
        {message.repliedAt && <ContactReplyHistory id={message.id} date={date} />}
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
          {!message.assignee && (
            <Button
              disabled={busy}
              onClick={() =>
                actions.send({
                  action: 'claim-message',
                  fields: { id: message.id, revision: message.revision ?? '' },
                })
              }
              startIcon={<PersonAddAlt1Outlined />}
              sx={{ textTransform: 'none' }}
              variant="contained"
            >
              {t('staffPortal.assignToMe')}
            </Button>
          )}
          {message.assignee === actions.accountId && (
            <ContactReply key={`reply-${message.revision}`} busy={busy} message={message} />
          )}
          {message.assignee === actions.accountId && (
            <Button
              disabled={busy}
              onClick={() =>
                actions.send({
                  action: 'handle-message',
                  fields: { id: message.id, revision: message.revision ?? '' },
                })
              }
              startIcon={<CheckCircleOutlined />}
              sx={{ textTransform: 'none' }}
              variant="contained"
            >
              {t('staffPortal.markAsHandled')}
            </Button>
          )}
          <ContactAssignment
            key={message.revision}
            actions={actions}
            busy={busy}
            message={message}
          />
        </Stack>
      )}
    </Box>
  );
};
