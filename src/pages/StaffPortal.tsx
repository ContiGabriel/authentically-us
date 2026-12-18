import { PortalFrame } from '../components/layout/PortalFrame';
import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { BookingReviewInbox } from '../components/staff/BookingReviewInbox';
import { ClinikoSettings } from '../components/staff/ClinikoSettings';
import { StaffContactInbox } from '../components/staff/StaffContactInbox';
import { translateError } from '../i18n/translateError';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { usePlacementTasks } from '../queries/placementTaskQueries';
import { useStaffActionMutation, useStaffDashboardQuery } from '../queries/staffQueries';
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

export const StaffPortal = ({ placement = false }: { placement?: boolean }) => {
  const { t } = useTranslation();
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedSection, setSelectedSection] = useState<number | null>(null);
  const dashboardQuery = useStaffDashboardQuery();
  const config = useBookingConfigQuery();
  const configured = Boolean(config.data?.configured);
  const placements = usePlacementOverview(configured);
  const hasStudents = configured && Boolean(placements.data?.students.length);
  const placementTasks = usePlacementTasks(hasStudents);
  const requestedSection = selectedSection ?? (configured ? (placement ? 2 : 0) : 3);
  const section =
    !configured && (requestedSection === 1 || requestedSection === 2)
      ? 3
      : requestedSection === 2 && !hasStudents
        ? 0
        : requestedSection;
  const dashboard = dashboardQuery.isError ? undefined : dashboardQuery.data;
  const staffAction = useStaffActionMutation();
  const busy = staffAction.isPending;
  const error = actionError || dashboardQuery.error?.message;
  const pendingTotal = dashboard?.pendingCount ?? 0;
  const placementTotal = placementTasks.isError ? 0 : (placementTasks.data?.studentCount ?? 0);

  const showSection = (value: number) => {
    setSelectedSection(value);
    setActionError('');
    setNotice('');
  };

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
    <PortalFrame labelledBy="staff-title">
      <Stack
        direction={{ sm: 'row', xs: 'column' }}
        spacing={1.5}
        sx={{
          alignItems: { sm: 'center', xs: 'flex-start' },
          justifyContent: 'space-between',
        }}
      >
        <h1 id="staff-title">{t('staffPortal.staffPortal')}</h1>
        {configured && dashboard?.cliniko && (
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
      </Stack>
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
      <Tabs
        aria-label={t('staffPortal.staffPortal')}
        onChange={(_, value: number) => showSection(value)}
        sx={{
          '& .MuiTab-root': {
            borderRadius: 1.5,
            color: 'primary.main',
            minHeight: 36,
            minWidth: 0,
            px: 2,
            py: 0.75,
          },
          '& .MuiTab-root:hover': { bgcolor: brand.tint },
          '& .MuiTab-root.Mui-selected': {
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          },
          '& .MuiTabs-indicator': { display: 'none' },
          '& .MuiTabs-list': { flexWrap: 'wrap', gap: 1 },
          minHeight: 0,
        }}
        value={section}
      >
        <Tab
          value={0}
          aria-controls="staff-panel-work"
          id="staff-tab-work"
          label={
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <span>{t('staffPortal.contactInboxTab')}</span>
              {pendingTotal > 0 && <Chip color="warning" label={pendingTotal} size="small" />}
            </Stack>
          }
        />
        {configured && (
          <Tab
            value={1}
            aria-controls="staff-panel-practitioners"
            id="staff-tab-practitioners"
            label={t('practitionerPortal.practitioners')}
          />
        )}
        {configured && hasStudents && (
          <Tab
            value={2}
            aria-controls="staff-panel-placements"
            id="staff-tab-placements"
            label={
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <span>{t('practitionerPortal.approvePlacementHours')}</span>
                {placementTotal > 0 && <Chip color="warning" label={placementTotal} size="small" />}
              </Stack>
            }
          />
        )}
        <Tab value={3} label="Cliniko settings" />
      </Tabs>
      {section === 3 && <ClinikoSettings />}
      <Stack
        aria-labelledby="staff-tab-work"
        id="staff-panel-work"
        role="tabpanel"
        spacing={2.5}
        sx={{ display: section === 0 ? undefined : 'none' }}
        hidden={section !== 0}
      >
        {dashboard ? (
          <>
            <BookingReviewInbox
              busy={busy}
              issues={dashboard.bookingIssues}
              review={id => void send('review-booking', { id })}
            />
            <StaffContactInbox
              busy={busy}
              markHandled={id => void send('handle-message', { id })}
              messages={dashboard.messages}
            />
          </>
        ) : (
          dashboardQuery.isPending && <p role="status">{t('staffPortal.loadingTheDashboard')}</p>
        )}
      </Stack>
      {section === 1 && configured && (
        <Box
          aria-labelledby="staff-tab-practitioners"
          id="staff-panel-practitioners"
          role="tabpanel"
        >
          <PractitionerManagement />
        </Box>
      )}
      {section === 2 && configured && (
        <Box aria-labelledby="staff-tab-placements" id="staff-panel-placements" role="tabpanel">
          <PlacementReview canRemoveApproval />
        </Box>
      )}
    </PortalFrame>
  );
};
import { PractitionerManagement } from '../components/staff/PractitionerManagement';
