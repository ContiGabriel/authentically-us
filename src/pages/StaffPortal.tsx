import { PortalFrame } from '../components/layout/PortalFrame';
import { PortalMobileNav } from '../components/layout/PortalMobileNav';
import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { BookingReviewInbox } from '../components/staff/BookingReviewInbox';
import { ClinikoSettings } from '../components/staff/ClinikoSettings';
import { StaffContactInbox } from '../components/staff/StaffContactInbox';
import { translateError } from '../i18n/translateError';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { usePlacementTasks } from '../queries/placementTaskQueries';
import { useStaffActionMutation, useStaffDashboardQuery } from '../queries/staffQueries';
import { routePaths } from '../routes/routePaths';
import { brand } from '../theme/tokens';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Link, Navigate, useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const StaffPortal = () => {
  const { t } = useTranslation();
  const pathname = useLocation({ select: state => state.pathname });
  const compact = useMediaQuery('(max-width: 699px)');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const dashboardQuery = useStaffDashboardQuery();
  const config = useBookingConfigQuery();
  const configured = Boolean(config.data?.configured);
  const placements = usePlacementOverview(configured);
  const hasStudents = configured && Boolean(placements.data?.students.length);
  const placementTasks = usePlacementTasks(hasStudents);
  const activePath =
    pathname === routePaths.admin
      ? configured
        ? routePaths.adminContactInbox
        : routePaths.adminClinikoSettings
      : pathname;
  const dashboard = dashboardQuery.isError ? undefined : dashboardQuery.data;
  const staffAction = useStaffActionMutation();
  const busy = staffAction.isPending;
  const error = actionError || dashboardQuery.error?.message;
  const pendingTotal = dashboard?.pendingCount ?? 0;
  const placementTotal = placementTasks.isError ? 0 : (placementTasks.data?.studentCount ?? 0);
  const navItems = [
    {
      count: pendingTotal,
      description: t('practitionerPortal.unresolvedMessages'),
      label: t('staffPortal.contactInboxTab'),
      path: routePaths.adminContactInbox,
    },
    ...(configured
      ? [
          {
            label: t('practitionerPortal.practitioners'),
            path: routePaths.adminPractitioners,
          },
        ]
      : []),
    ...(configured && hasStudents
      ? [
          {
            count: placementTotal,
            description: t('practitionerPortal.studentsWithHoursToReview'),
            label: t('practitionerPortal.approvePlacementHours'),
            path: routePaths.adminPlacementHours,
          },
        ]
      : []),
    {
      label: t('staffPortal.clinikoSettings'),
      path: routePaths.adminClinikoSettings,
    },
  ];

  useEffect(() => {
    setActionError('');
    setNotice('');
  }, [pathname]);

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

  if (!config.isPending && pathname === routePaths.admin)
    return (
      <Navigate
        replace
        to={configured ? routePaths.adminContactInbox : routePaths.adminClinikoSettings}
      />
    );
  if (
    !config.isPending &&
    !configured &&
    (pathname === routePaths.adminPractitioners || pathname === routePaths.adminPlacementHours)
  )
    return <Navigate replace to={routePaths.adminClinikoSettings} />;
  if (
    configured &&
    pathname === routePaths.adminPlacementHours &&
    !placements.isPending &&
    !hasStudents
  )
    return <Navigate replace to={routePaths.adminContactInbox} />;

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
            sx={{ width: { sm: 'auto', xs: '100%' } }}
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
      {compact ? (
        <PortalMobileNav
          ariaLabel={t('staffPortal.staffPortal')}
          currentPath={activePath}
          items={navItems}
        />
      ) : (
        <Tabs
          aria-label={t('staffPortal.staffPortal')}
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
          value={activePath}
        >
          <Tab
            component={Link}
            to={routePaths.adminContactInbox}
            value={routePaths.adminContactInbox}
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
              component={Link}
              to={routePaths.adminPractitioners}
              value={routePaths.adminPractitioners}
              aria-controls="staff-panel-practitioners"
              id="staff-tab-practitioners"
              label={t('practitionerPortal.practitioners')}
            />
          )}
          {configured && hasStudents && (
            <Tab
              component={Link}
              to={routePaths.adminPlacementHours}
              value={routePaths.adminPlacementHours}
              aria-controls="staff-panel-placements"
              id="staff-tab-placements"
              label={
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <span>{t('practitionerPortal.approvePlacementHours')}</span>
                  {placementTotal > 0 && (
                    <Chip color="warning" label={placementTotal} size="small" />
                  )}
                </Stack>
              }
            />
          )}
          <Tab
            component={Link}
            to={routePaths.adminClinikoSettings}
            value={routePaths.adminClinikoSettings}
            label={t('staffPortal.clinikoSettings')}
          />
        </Tabs>
      )}
      {activePath === routePaths.adminClinikoSettings && <ClinikoSettings />}
      <Stack
        aria-labelledby="staff-tab-work"
        id="staff-panel-work"
        role="tabpanel"
        spacing={2.5}
        sx={{ display: activePath === routePaths.adminContactInbox ? undefined : 'none' }}
        hidden={activePath !== routePaths.adminContactInbox}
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
      {activePath === routePaths.adminPractitioners && configured && (
        <Box
          aria-labelledby="staff-tab-practitioners"
          id="staff-panel-practitioners"
          role="tabpanel"
        >
          <PractitionerManagement />
        </Box>
      )}
      {activePath === routePaths.adminPlacementHours && configured && (
        <Box aria-labelledby="staff-tab-placements" id="staff-panel-placements" role="tabpanel">
          <PlacementReview canRemoveApproval />
        </Box>
      )}
    </PortalFrame>
  );
};
import { PractitionerManagement } from '../components/staff/PractitionerManagement';
