import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { StaffContactInbox } from '../components/staff/StaffContactInbox';
import { StaffNewsletter } from '../components/staff/StaffNewsletter';
import { translateError } from '../i18n/translateError';
import { useStaffActionMutation, useStaffDashboardQuery } from '../queries/staffQueries';
import { PortalPage } from '../theme/bookingStyles';
import { brand } from '../theme/tokens';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation();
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
            <StaffContactInbox
              busy={busy}
              markHandled={id => void send('handle-message', { id })}
              messages={dashboard.messages}
            />
          </Stack>
          <Stack
            aria-labelledby="staff-tab-newsletter"
            id="staff-panel-newsletter"
            role="tabpanel"
            spacing={2.5}
            sx={{ display: section === 1 ? undefined : 'none' }}
            hidden={section !== 1}
          >
            <StaffNewsletter subscriberCount={dashboard.newsletterSubscribers} />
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
import { PractitionerManagement } from '../components/staff/PractitionerManagement';
