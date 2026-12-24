import { HelpCenter } from '../components/help/HelpCenter';
import { HelpPageButton } from '../components/help/HelpPageButton';
import { PortalFrame } from '../components/layout/PortalFrame';
import { PortalNavigation, type PortalNavGroup } from '../components/layout/PortalNavigation';
import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { BookingReviewInbox } from '../components/staff/BookingReviewInbox';
import { BusinessSettings } from '../components/staff/BusinessSettings';
import { ClinikoSettings } from '../components/staff/ClinikoSettings';
import { ContactRetentionSettings } from '../components/staff/ContactRetentionSettings';
import { StaffContactInbox } from '../components/staff/StaffContactInbox';
import { translateError } from '../i18n/translateError';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { usePlacementTasks } from '../queries/placementTaskQueries';
import { useStaffActionMutation, useStaffDashboardQuery } from '../queries/staffQueries';
import { routePaths } from '../routes/routePaths';
import { portalWorkspaceMedia } from '../theme/pageFlowStyles';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import DeleteSweepOutlined from '@mui/icons-material/DeleteSweepOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import HelpOutlined from '@mui/icons-material/HelpOutlined';
import LinkOutlined from '@mui/icons-material/LinkOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Navigate, useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const StaffPortal = () => {
  const { t } = useTranslation();
  const pathname = useLocation({ select: state => state.pathname });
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
  const navItems: PortalNavGroup['items'] = [
    {
      count: pendingTotal,
      description: t('practitionerPortal.unresolvedMessages'),
      icon: MailOutlined,
      label: t('staffPortal.contactInboxTab'),
      path: routePaths.adminContactInbox,
    },
    ...(configured
      ? [
          {
            icon: PeopleOutlined,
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
            icon: FactCheckOutlined,
            label: t('practitionerPortal.approvePlacementHours'),
            path: routePaths.adminPlacementHours,
          },
        ]
      : []),
  ];
  const settingsItems: PortalNavGroup['items'] = [
    {
      icon: BusinessOutlined,
      label: t('staffPortal.businessDetails'),
      path: routePaths.adminBusinessSettings,
    },
    {
      icon: LinkOutlined,
      label: t('staffPortal.cliniko'),
      path: routePaths.adminClinikoSettings,
    },
    {
      icon: DeleteSweepOutlined,
      label: t('staffPortal.dataRetention'),
      path: routePaths.adminDataRetention,
    },
  ];
  const helpItems: PortalNavGroup['items'] = [
    {
      icon: HelpOutlined,
      label: t('portalNavigation.help'),
      path: routePaths.adminHelp,
    },
  ];
  const helpDestinations: Partial<Record<string, string>> = {
    'booking-review': routePaths.adminContactInbox,
    'booking-setup': routePaths.adminClinikoSettings,
    business: routePaths.adminBusinessSettings,
    cliniko: routePaths.adminClinikoSettings,
    inbox: routePaths.adminContactInbox,
    retention: routePaths.adminDataRetention,
    ...(configured && {
      'manage-access': routePaths.adminPractitioners,
      management: routePaths.adminPractitioners,
      'reset-access': routePaths.adminPractitioners,
    }),
    ...(hasStudents && { review: routePaths.adminPlacementHours }),
  };
  const helpTopic =
    (
      {
        [routePaths.adminBusinessSettings]: 'business',
        [routePaths.adminClinikoSettings]: 'cliniko',
        [routePaths.adminContactInbox]: 'inbox',
        [routePaths.adminDataRetention]: 'retention',
        [routePaths.adminPlacementHours]: 'review',
        [routePaths.adminPractitioners]: 'management',
      } as Record<string, string>
    )[activePath] ?? 'portal-navigation';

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
    <PortalFrame
      fillContent={activePath === routePaths.adminContactInbox}
      fitRecords={activePath === routePaths.adminPractitioners}
      help={
        activePath === routePaths.adminHelp
          ? undefined
          : { destinations: helpDestinations, path: routePaths.adminHelp, role: 'admin' }
      }
      labelledBy="staff-title"
      heading={
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1.5}
          sx={{
            alignItems: { sm: 'center', xs: 'flex-start' },
            justifyContent: 'space-between',
          }}
        >
          <h1 id="staff-title">
            {[...navItems, ...settingsItems, ...helpItems].find(item => item.path === activePath)
              ?.label ?? t('staffPortal.staffPortal')}
          </h1>
          {activePath !== routePaths.adminHelp && (
            <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1}>
              <HelpPageButton topic={helpTopic} />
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
          )}
        </Stack>
      }
      navigation={
        <PortalNavigation
          ariaLabel={t('staffPortal.staffPortal')}
          currentPath={activePath}
          groups={[
            { items: navItems, label: t('portalNavigation.practiceManagement') },
            { items: settingsItems, label: t('staffPortal.settings') },
            { items: helpItems, label: t('portalNavigation.support') },
          ]}
        />
      }
    >
      {error && activePath !== routePaths.adminHelp && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {translateError(t, error)}
        </Alert>
      )}
      {notice && (
        <Alert role="status" severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}
      {activePath === routePaths.adminBusinessSettings && <BusinessSettings />}
      {activePath === routePaths.adminClinikoSettings && <ClinikoSettings />}
      {activePath === routePaths.adminDataRetention && <ContactRetentionSettings />}
      {activePath === routePaths.adminHelp && (
        <HelpCenter destinations={helpDestinations} path={routePaths.adminHelp} role="admin" />
      )}
      <Stack
        spacing={2.5}
        sx={{
          display: activePath === routePaths.adminContactInbox ? undefined : 'none',
          [portalWorkspaceMedia]: { flex: '1 1 0', minHeight: 0 },
        }}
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
              actions={{
                accountId: dashboard.accountId,
                practitioners: dashboard.practitioners,
                send: request => void send(request.action, request.fields),
              }}
              messages={dashboard.messages}
            />
          </>
        ) : (
          dashboardQuery.isPending && <p role="status">{t('staffPortal.loadingTheDashboard')}</p>
        )}
      </Stack>
      {activePath === routePaths.adminPractitioners && configured && <PractitionerManagement />}
      {activePath === routePaths.adminPlacementHours && configured && <PlacementReview isAdmin />}
    </PortalFrame>
  );
};
import { PractitionerManagement } from '../components/staff/PractitionerManagement';
