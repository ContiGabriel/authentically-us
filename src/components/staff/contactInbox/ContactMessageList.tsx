import { nameInitials } from '../../../services/nameInitials';
import { brand } from '../../../theme/tokens';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type {
  ContactMessage,
  HandledContactMessage,
} from '../../../services/staffService/interfaces';

export const ContactMessageList = ({
  date,
  messages,
  onSelect,
  selectedId,
}: {
  date: Intl.DateTimeFormat;
  messages: readonly (ContactMessage | HandledContactMessage)[];
  onSelect: (id: string) => void;
  selectedId?: string;
}) => {
  const { t } = useTranslation();
  return (
    <List
      aria-label={t('staffPortal.messageList')}
      disablePadding
      sx={{ display: 'grid', gap: 0.75, p: 1 }}
    >
      {messages.map(message => (
        <ListItem key={message.id} disablePadding sx={{ minWidth: 0 }}>
          <ListItemButton
            aria-label={t('staffPortal.openMessage', {
              date: date.format(new Date(message.received)),
              name: message.name,
            })}
            aria-current={selectedId === message.id ? 'true' : undefined}
            component="button"
            onClick={() => onSelect(message.id)}
            selected={selectedId === message.id}
            type="button"
            sx={{
              '&:hover': { bgcolor: brand.aboutSurface },
              '&.Mui-selected, &.Mui-selected:hover': {
                bgcolor: brand.tint,
                borderColor: brand.accountAvatarBorder,
              },
              alignItems: 'flex-start',
              border: `1px solid ${brand.border}`,
              borderRadius: 1.25,
              gap: 1,
              minWidth: 0,
              p: 1.25,
              textAlign: 'left',
              transition: 'background-color 160ms, border-color 160ms',
              width: '100%',
            }}
          >
            <Avatar
              aria-hidden
              component="span"
              sx={{
                bgcolor: brand.accountAvatarRing,
                color: brand.teal,
                flexShrink: 0,
                fontSize: '.8rem',
                fontWeight: 750,
                height: '2.25rem',
                width: '2.25rem',
              }}
            >
              {nameInitials(message.name)}
            </Avatar>
            <Box component="span" sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                component="strong"
                sx={{
                  color: brand.teal,
                  display: 'block',
                  fontSize: '.95rem',
                  fontWeight: 750,
                  overflowWrap: 'anywhere',
                }}
              >
                {message.name}
              </Typography>
              <Typography
                component="time"
                dateTime={message.received}
                variant="caption"
                sx={{ color: brand.muted, display: 'block', mt: 0.25 }}
              >
                {date.format(new Date(message.received))}
              </Typography>
              {(!('handled' in message) || message.assigneeName) && (
                <Typography
                  component="span"
                  variant="caption"
                  sx={{
                    color: brand.teal,
                    display: 'block',
                    fontWeight: 650,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {message.assigneeName
                    ? t('staffPortal.assignedTo', { name: message.assigneeName })
                    : t('staffPortal.unassigned')}
                </Typography>
              )}
              <Typography
                component="span"
                variant="body2"
                sx={{
                  color: brand.muted,
                  display: '-webkit-box',
                  lineHeight: 1.5,
                  mt: 0.5,
                  overflow: 'hidden',
                  overflowWrap: 'anywhere',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2,
                }}
              >
                {message.message}
              </Typography>
            </Box>
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
};
