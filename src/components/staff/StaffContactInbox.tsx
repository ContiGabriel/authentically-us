import { useHandledContactMessages } from '../../queries/staffQueries';
import { portalWorkspaceMedia } from '../../theme/pageFlowStyles';
import { brand } from '../../theme/tokens';
import { ContactInboxTabs, type InboxView } from './contactInbox/ContactInboxTabs';
import { ContactInboxWorkspace } from './contactInbox/ContactInboxWorkspace';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Dashboard } from '../../services/staffService/interfaces';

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
  const [view, setView] = useState<InboxView>('pending');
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
    <Paper
      component="section"
      aria-label={t('staffPortal.contactMessages')}
      variant="outlined"
      sx={{
        borderColor: brand.border,
        borderRadius: '1rem',
        containerType: 'inline-size',
        minWidth: 0,
        overflow: 'hidden',
        [portalWorkspaceMedia]: {
          border: 0,
          borderRadius: 0,
          display: 'flex',
          flex: '1 1 0',
          flexDirection: 'column',
          minHeight: '20rem',
        },
      }}
    >
      <ContactInboxTabs
        id={id}
        onChange={value => {
          setView(value);
          setPage(1);
        }}
        pendingCount={messages.length}
        view={view}
      />
      <Box
        id={`${id}-records`}
        role="tabpanel"
        aria-labelledby={`${id}-${view}`}
        sx={{
          [portalWorkspaceMedia]: {
            display: 'flex',
            flex: '1 1 0',
            flexDirection: 'column',
            minHeight: 0,
          },
        }}
      >
        {view === 'handled' && history.error && (
          <Alert severity="error" sx={{ m: 1.5 }}>
            {history.error.message}
          </Alert>
        )}
        {view === 'handled' && history.isPending ? (
          <Stack
            direction="row"
            role="status"
            spacing={1.5}
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              p: 4,
              [portalWorkspaceMedia]: { flex: 1 },
            }}
          >
            <CircularProgress size={22} />
            <Typography color="text.secondary">{t('staffPortal.loadingMessageHistory')}</Typography>
          </Stack>
        ) : rows.length ? (
          <ContactInboxWorkspace
            key={`${view}:${page}`}
            busy={busy}
            date={date}
            markHandled={markHandled}
            messages={rows}
          />
        ) : (
          (view === 'pending' || !history.isError) && (
            <Stack
              spacing={1.5}
              sx={{
                alignItems: 'center',
                color: brand.muted,
                p: { sm: 5, xs: 3 },
                [portalWorkspaceMedia]: { flex: 1, justifyContent: 'center' },
                textAlign: 'center',
              }}
            >
              <Box
                sx={{
                  alignItems: 'center',
                  bgcolor: brand.tint,
                  borderRadius: '50%',
                  color: brand.teal,
                  display: 'flex',
                  height: '3.5rem',
                  justifyContent: 'center',
                  width: '3.5rem',
                }}
              >
                {view === 'pending' ? <CheckCircleOutlined /> : <HistoryOutlined />}
              </Box>
              <Typography sx={{ color: brand.teal, fontWeight: 700 }}>
                {t(
                  view === 'pending'
                    ? 'staffPortal.thereAreNoMessagesAwaitingA'
                    : 'staffPortal.noHandledMessages',
                )}
              </Typography>
            </Stack>
          )
        )}
        {view === 'handled' && (page > 1 || history.data?.hasNext) && (
          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: 'center',
              borderTop: `1px solid ${brand.border}`,
              flexShrink: 0,
              justifyContent: 'space-between',
              p: 1.25,
            }}
          >
            <Button disabled={page === 1 || history.isFetching} onClick={() => setPage(page - 1)}>
              {t('practitionerPortal.previousPage')}
            </Button>
            <Typography color="text.secondary" variant="body2">
              {t('staffPortal.historyPage', { page })}
            </Typography>
            <Button
              disabled={!history.data?.hasNext || history.isFetching}
              onClick={() => setPage(page + 1)}
            >
              {t('practitionerPortal.nextPage')}
            </Button>
          </Stack>
        )}
      </Box>
    </Paper>
  );
};
