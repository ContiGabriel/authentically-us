import { useHandledContactMessages } from '../../queries/staffQueries';
import { PreviewRecords } from '../../theme/previewStyles';
import { brand } from '../../theme/tokens';
import { PortalCard } from './StaffPanel';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useId, useState } from 'react';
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
  const [view, setView] = useState<'pending' | 'handled'>('pending');
  const [page, setPage] = useState(1);
  const history = useHandledContactMessages(page, view === 'handled');
  const id = useId();
  const rows = view === 'pending' ? messages : (history.data?.messages ?? []);
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });

  return (
    <PortalCard aria-labelledby="contact-inbox-title">
      <h2 id="contact-inbox-title">{t('staffPortal.contactInbox')}</h2>
      <Tabs
        value={view}
        onChange={(_, value: 'pending' | 'handled') => {
          setView(value);
          setPage(1);
        }}
        aria-label={t('staffPortal.contactInbox')}
      >
        <Tab
          value="pending"
          label={t('staffPortal.pendingMessages')}
          id={`${id}-pending`}
          aria-controls={`${id}-records`}
        />
        <Tab
          value="handled"
          label={t('staffPortal.handledMessages')}
          id={`${id}-handled`}
          aria-controls={`${id}-records`}
        />
      </Tabs>
      <Stack id={`${id}-records`} role="tabpanel" aria-labelledby={`${id}-${view}`} spacing={1.5}>
        {view === 'handled' && history.isPending && (
          <Typography role="status">{t('staffPortal.loadingMessageHistory')}</Typography>
        )}
        {view === 'handled' && history.error && (
          <Alert severity="error">{history.error.message}</Alert>
        )}
        {rows.length ? (
          <Records
            sx={{
              '& .action': { mt: 0 },
              '& li': { flexWrap: 'wrap' },
              '& li > div': { minWidth: 0, overflowWrap: 'anywhere' },
              '& p': { whiteSpace: 'pre-wrap' },
            }}
          >
            {rows.map(message => (
              <li key={message.id}>
                <div>
                  <strong>{message.name}</strong>
                  <a href={`mailto:${encodeURIComponent(message.email).replace('%40', '@')}`}>
                    {message.email}
                  </a>
                  <time dateTime={message.received}>
                    {t('staffPortal.receivedMessage', {
                      date: date.format(new Date(message.received)),
                    })}
                  </time>
                  {'handled' in message && (
                    <span>
                      {t('staffPortal.handledMessage', {
                        date: date.format(new Date(message.handled as string)),
                      })}
                      {'handledBy' in message && message.handledBy ? ` · ${message.handledBy}` : ''}
                    </span>
                  )}
                  <p>{message.message}</p>
                </div>
                {view === 'pending' && (
                  <Button
                    disabled={busy}
                    onClick={() => markHandled(message.id)}
                    type="button"
                    variant="outlined"
                  >
                    {t('staffPortal.markAsHandled')}
                  </Button>
                )}
              </li>
            ))}
          </Records>
        ) : (
          (view === 'pending' || (!history.isPending && !history.isError)) && (
            <p>
              {t(
                view === 'pending'
                  ? 'staffPortal.thereAreNoMessagesAwaitingA'
                  : 'staffPortal.noHandledMessages',
              )}
            </p>
          )
        )}
        {view === 'handled' && (page > 1 || history.data?.hasNext) && (
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'center' }}
          >
            <Button disabled={page === 1 || history.isFetching} onClick={() => setPage(page - 1)}>
              {t('practitionerPortal.previousPage')}
            </Button>
            <Typography variant="body2">{t('staffPortal.historyPage', { page })}</Typography>
            <Button
              disabled={!history.data?.hasNext || history.isFetching}
              onClick={() => setPage(page + 1)}
            >
              {t('practitionerPortal.nextPage')}
            </Button>
          </Stack>
        )}
      </Stack>
    </PortalCard>
  );
};
