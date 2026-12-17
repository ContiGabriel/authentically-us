import { PreviewRecords } from '../../theme/previewStyles';
import { brand } from '../../theme/tokens';
import { PortalCard } from './StaffPanel';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import type { Dashboard } from '../../services/staffService/interfaces';

const Records = styled(PreviewRecords)({
  '& li': {
    borderBottom: `1px solid ${brand.border}`,
    gap: '1rem',
    padding: '1rem 0',
  },
  '& li:last-child': { borderBottom: 0, paddingBottom: 0 },
  '& li > div': { display: 'grid', gap: '.25rem', minWidth: 0, overflowWrap: 'anywhere' },
  '& li > div > span, & li time': { color: brand.muted, fontSize: '.875rem' },
});

export const StaffContactInbox = ({
  busy,
  markHandled,
  messages,
}: {
  busy: boolean;
  markHandled: (id: string) => void;
  messages: Dashboard['messages'];
}) => {
  const { i18n, t } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });

  return (
    <PortalCard aria-labelledby="contact-inbox-title">
      <h2 id="contact-inbox-title">{t('staffPortal.contactInbox')}</h2>
      {messages.length ? (
        <Records
          sx={{
            '& .action': { mt: 0 },
            '& li': { flexWrap: 'wrap' },
            '& li > div': { minWidth: 0, overflowWrap: 'anywhere' },
            '& p': { whiteSpace: 'pre-wrap' },
          }}
        >
          {messages.map(message => (
            <li key={message.id}>
              <div>
                <strong>{message.name}</strong>
                <a href={`mailto:${encodeURIComponent(message.email).replace('%40', '@')}`}>
                  {message.email}
                </a>
                <time dateTime={message.received}>{date.format(new Date(message.received))}</time>
                <p>{message.message}</p>
              </div>
              <Button
                disabled={busy}
                onClick={() => markHandled(message.id)}
                type="button"
                variant="outlined"
              >
                {t('staffPortal.markAsHandled')}
              </Button>
            </li>
          ))}
        </Records>
      ) : (
        <p>{t('staffPortal.thereAreNoMessagesAwaitingA')}</p>
      )}
    </PortalCard>
  );
};
