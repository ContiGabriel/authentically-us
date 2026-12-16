import { PlacementReview, usePlacementOverview } from '../components/PlacementReview';
import { translateError } from '../i18n/translateError';
import { useStaffActionMutation, useStaffDashboardQuery } from '../queries/staffQueries';
import { PortalPage } from '../theme/bookingStyles';
import { PreviewRecords } from '../theme/previewStyles';
import { brand } from '../theme/tokens';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const panelStyle = {
  '&& h2': { fontSize: 'clamp(1.2rem, 2vw, 1.45rem)', letterSpacing: '-.025em' },
  '&& p': { fontSize: '1rem', marginTop: '.5rem' },
  backgroundColor: brand.surface,
  border: `1px solid ${brand.border}`,
  borderRadius: '1rem',
  minWidth: 0,
  padding: 'clamp(1rem, 2.5vw, 1.75rem)',
};
const PortalCard = styled('section')(panelStyle);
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

export const StaffPortal = ({
  onSignOut,
  placement = false,
  signingOut,
  signOutError,
}: {
  onSignOut: () => void;
  placement?: boolean;
  signingOut: boolean;
  signOutError: string;
}) => {
  const { i18n, t } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });

  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedSection, setSelectedSection] = useState(placement ? 3 : 0);
  const dashboardQuery = useStaffDashboardQuery();
  const placements = usePlacementOverview();
  const hasStudents = Boolean(placements.data?.students.length);
  const section = selectedSection === 3 && !hasStudents ? 0 : selectedSection;
  const dashboard = dashboardQuery.isError ? undefined : dashboardQuery.data;
  const staffAction = useStaffActionMutation();
  const busy = staffAction.isPending;
  const error = actionError || dashboardQuery.error?.message;
  const pendingTotal = dashboard?.messages.length ?? 0;

  const send = async (action: string, fields?: Record<string, FormDataEntryValue>) => {
    setActionError('');
    setNotice('');

    try {
      await staffAction.mutateAsync({ action, fields });
      if (action === 'handle-message') setNotice(t('staffPortal.messageMarkedAsHandled'));
    } catch (issue) {
      setActionError(issue instanceof Error ? issue.message : t('staffPortal.pleaseTryAgain'));
    }
  };

  return (
    <PortalPage
      aria-labelledby="staff-title"
      sx={{
        '& .MuiButton-root, & .MuiTab-root': { textTransform: 'none' },
        '&& h1': { fontSize: 'clamp(2rem, 4vw, 3.4rem)', letterSpacing: '-.045em' },
        maxWidth: '77rem',
      }}
    >
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1.5}
        sx={{
          alignItems: { sm: 'center', xs: 'flex-start' },
          justifyContent: 'space-between',
          mb: 3,
        }}
      >
        <h1 id="staff-title">{t('staffPortal.staffPortal')}</h1>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }} useFlexGap>
          {dashboard?.cliniko && (
            <Button
              component="a"
              endIcon={<OpenInNewOutlined />}
              href={dashboard.cliniko}
              rel="noopener noreferrer"
              target="_blank"
              variant="outlined"
            >
              {t('staffPortal.openCliniko')}
            </Button>
          )}
          <Button disabled={signingOut} onClick={onSignOut}>
            {t(signingOut ? 'siteLayout.signingOut' : 'siteLayout.signOut')}
          </Button>
        </Stack>
      </Stack>
      {signOutError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {translateError(t, signOutError)}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {translateError(t, error)}
        </Alert>
      )}
      {notice && (
        <Alert role="status" severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}
      {!dashboard ? (
        !error && <p role="status">{t('staffPortal.loadingTheDashboard')}</p>
      ) : (
        <>
          <Tabs
            aria-label={t('staffPortal.staffPortal')}
            onChange={(_, value: number) => {
              setSelectedSection(value);

              setActionError('');
              setNotice('');
            }}
            scrollButtons="auto"
            sx={{ borderBottom: `1px solid ${brand.border}`, mb: 3 }}
            value={section}
            variant="scrollable"
          >
            <Tab
              aria-controls="staff-panel-work"
              id="staff-tab-work"
              label={
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <span>{t('staffPortal.contactInboxTab')}</span>
                  {pendingTotal > 0 && <Chip label={pendingTotal} size="small" />}
                </Stack>
              }
            />
            <Tab
              aria-controls="staff-panel-newsletter"
              id="staff-tab-newsletter"
              label={t('staffPortal.newsletterTab')}
            />
            <Tab
              aria-controls="staff-panel-practitioners"
              id="staff-tab-practitioners"
              label={t('practitionerPortal.practitioners')}
            />
            {hasStudents && (
              <Tab
                aria-controls="staff-panel-placements"
                id="staff-tab-placements"
                label={t('practitionerPortal.approvePlacementHours')}
              />
            )}
          </Tabs>
          <Stack
            aria-labelledby="staff-tab-work"
            id="staff-panel-work"
            role="tabpanel"
            spacing={2.5}
            sx={{ display: section === 0 ? undefined : 'none' }}
            hidden={section !== 0}
          >
            <PortalCard aria-labelledby="contact-inbox-title">
              <h2 id="contact-inbox-title">{t('staffPortal.contactInbox')}</h2>
              {dashboard.messages.length ? (
                <Records
                  sx={{
                    '& .action': { mt: 0 },
                    '& li': { flexWrap: 'wrap' },
                    '& li > div': { minWidth: 0, overflowWrap: 'anywhere' },
                    '& p': { whiteSpace: 'pre-wrap' },
                  }}
                >
                  {dashboard.messages.map(message => (
                    <li key={message.id}>
                      <div>
                        <strong>{message.name}</strong>
                        <a href={`mailto:${encodeURIComponent(message.email).replace('%40', '@')}`}>
                          {message.email}
                        </a>
                        <time dateTime={message.received}>
                          {date.format(new Date(message.received))}
                        </time>
                        <p>{message.message}</p>
                      </div>
                      <Button
                        disabled={busy}
                        onClick={() => void send('handle-message', { id: message.id })}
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
          </Stack>
          <Stack
            aria-labelledby="staff-tab-newsletter"
            id="staff-panel-newsletter"
            role="tabpanel"
            spacing={2.5}
            sx={{ display: section === 1 ? undefined : 'none' }}
            hidden={section !== 1}
          >
            <PortalCard aria-labelledby="newsletter-subscribers-title">
              <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                <h2 id="newsletter-subscribers-title">{t('newsletter.staffTitle')}</h2>
                <p>{t('newsletter.staffCount', { count: dashboard.newsletterSubscribers })}</p>
                {dashboard.newsletterSubscribers > 0 && (
                  <Button
                    component="a"
                    href="/api/staff?view=newsletter"
                    sx={{ textTransform: 'none' }}
                    variant="outlined"
                  >
                    {t('newsletter.exportCsv')}
                  </Button>
                )}
              </Stack>
            </PortalCard>
          </Stack>
          {section === 2 && (
            <Box
              aria-labelledby="staff-tab-practitioners"
              id="staff-panel-practitioners"
              role="tabpanel"
            >
              <PractitionerManagement />
            </Box>
          )}
          {section === 3 && (
            <Box aria-labelledby="staff-tab-placements" id="staff-panel-placements" role="tabpanel">
              <PlacementReview canRemoveApproval />
            </Box>
          )}
        </>
      )}
    </PortalPage>
  );
};
import { PractitionerManagement } from '../components/PractitionerManagement';
