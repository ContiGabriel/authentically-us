import { HelpCenter } from '../components/help/HelpCenter';
import { HelpPageButton } from '../components/help/HelpPageButton';
import { PortalFrame } from '../components/layout/PortalFrame';
import { recentRange } from '../components/placement/hours';
import { PlacementReport } from '../components/placement/PlacementReport';
import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { AppointmentSchedule } from '../components/practitioner/AppointmentSchedule';
import { PractitionerDiscoveryCalls } from '../components/practitioner/PractitionerDiscoveryCalls';
import { PractitionerEnrollment } from '../components/practitioner/PractitionerEnrollment';
import {
  PractitionerNav,
  portalPages,
  type View,
} from '../components/practitioner/PractitionerNav';
import { PractitionerSupervision } from '../components/practitioner/PractitionerSupervision';
import { PractitionerWorkHours } from '../components/practitioner/PractitionerWorkHours';
import { useOneTimeLink } from '../components/practitioner/useOneTimeLink';
import { usePractitionerActivity } from '../components/practitioner/usePractitionerActivity';
import { useSupervisionRecords } from '../components/practitioner/useSupervisionRecords';
import { BusinessSettings } from '../components/staff/BusinessSettings';
import { ClinikoSettings } from '../components/staff/ClinikoSettings';
import { ContactRetentionSettings } from '../components/staff/ContactRetentionSettings';
import { PractitionerInbox } from '../components/staff/PractitionerInbox';
import { PractitionerManagement } from '../components/staff/PractitionerManagement';
import { translateError } from '../i18n/translateError';
import { practitionerSessionKey } from '../queries/accountQueries';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { useDiscoveryAttention } from '../queries/discoveryCallQueries';
import { usePlacementTasks } from '../queries/placementTaskQueries';
import { useInboxTaskCount, useStaffClinikoQuery } from '../queries/staffQueries';
import { useWorkAttention } from '../queries/workHoursQueries';
import { routePaths } from '../routes/routePaths';
import { practitionerPortal } from '../services/practitionerPortal';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const sessionKey = practitionerSessionKey;

export const PractitionerPortal = ({ view = 'appointments' }: { view?: View }) => {
  const { t } = useTranslation();
  const errorMessage = (error: unknown) =>
    error instanceof Error ? translateError(t, error.message) : t('account.pleaseTryAgain');
  const hours = view === 'placement';
  const [inviteLink, closeInvite] = useOneTimeLink('invite');
  const invite = inviteLink?.token ?? '';
  const [enrolled, setEnrolled] = useState(false);
  const [page, setPage] = useState(1);
  const [range, setRange] = useState(recentRange);
  const cache = useQueryClient();

  const session = useQuery({
    queryFn: practitionerPortal.session,
    queryKey: sessionKey,
    refetchInterval: 60_000,
    retry: false,
  });
  const account = session.data?.account;
  const signedIn = Boolean(account) && !invite;
  const config = useBookingConfigQuery();
  const configured = Boolean(config.data?.configured);
  const cliniko = useStaffClinikoQuery(configured && !invite && account?.role === 'practitioner');
  const placements = usePlacementOverview(
    configured && signedIn && account?.role === 'practitioner',
  );
  const hasStudents = Boolean(placements.data?.students.length);
  const canReviewTasks = signedIn && account?.role === 'practitioner';
  const discoveryAttention = useDiscoveryAttention(
    configured && canReviewTasks ? account?.id : undefined,
  );
  const workAttention = useWorkAttention(canReviewTasks ? account?.id : undefined);
  const inbox = useInboxTaskCount(canReviewTasks);
  const placementTasks = usePlacementTasks(configured && canReviewTasks && hasStudents);
  const supervision = useSupervisionRecords(
    signedIn && account?.role === 'practitioner' ? account.id : undefined,
  );
  const attentionCount =
    supervision.schedule.data?.rows.filter(supervision.needsAttention).length ?? 0;
  usePractitionerActivity(signedIn);
  const setup = useQuery({
    enabled: Boolean(invite),
    gcTime: 0,
    queryFn: () => practitionerPortal.enrollment(invite),
    queryKey: ['practitioner-enrollment', invite],
    retry: false,
    staleTime: Infinity,
  });
  const action = useMutation({
    gcTime: 0,
    mutationFn: practitionerPortal.changeSession,
    onSuccess: async (_, input) => {
      if ('action' in input && input.action === 'enroll') {
        closeInvite();
        setEnrolled(true);
      }
      await cache.invalidateQueries({ queryKey: sessionKey });
    },
  });
  const appointments = useQuery({
    enabled: configured && Boolean(account) && view === 'appointments' && !invite,
    queryFn: () => practitionerPortal.appointments(page),
    queryKey: ['practitioner-private', account?.id, 'appointments', page],
    retry: false,
  });
  const report = useQuery({
    enabled: configured && account?.role === 'student' && hours && !invite,
    queryFn: () => practitionerPortal.hours(range),
    queryKey: ['practitioner-private', account?.id, 'hours', range],
    retry: false,
  });

  if (!invite && !account && !enrolled) {
    if (session.isFetching) return <p role="status">{t('account.checkingYourSession')}</p>;
    return <Navigate replace to={routePaths.signIn} />;
  }

  if (invite || !account)
    return (
      <PractitionerEnrollment
        busy={action.isPending}
        details={setup.data}
        enrolled={enrolled}
        error={setup.error || action.error || session.error}
        invite={invite}
        loading={invite ? setup.isPending : session.isPending}
        submit={action.mutate}
      />
    );

  const error =
    action.error ||
    cliniko.error ||
    (hours ? report.error : view === 'appointments' && appointments.error);
  const loading = hours
    ? account.role === 'student' && report.isPending
    : view === 'appointments' && appointments.isPending;
  const tabs: View[] =
    account.role === 'student'
      ? configured
        ? ['appointments', 'placement']
        : []
      : configured
        ? ['appointments', 'discovery', 'work', 'supervision', 'inbox']
        : ['work', 'supervision', 'inbox'];
  if (configured && account.role === 'practitioner' && hasStudents) tabs.push('review');
  const canManagePractitioners = account.role === 'practitioner' && Boolean(account.isAdmin);
  if (canManagePractitioners) {
    if (configured) tabs.push('management');
    tabs.push('business', 'cliniko', 'retention');
  }
  tabs.push('help');
  const helpDestinations = Object.fromEntries(
    tabs.filter(tab => tab !== 'help').map(tab => [tab, portalPages[tab].path]),
  );
  if (helpDestinations.management) {
    helpDestinations['manage-access'] = helpDestinations.management;
    helpDestinations['reset-access'] = helpDestinations.management;
  }
  if (helpDestinations.cliniko) helpDestinations['booking-setup'] = helpDestinations.cliniko;
  const helpRole =
    account.role === 'student'
      ? 'student'
      : canManagePractitioners
        ? 'practitionerAdmin'
        : 'practitioner';
  if (!config.isPending && !configured && !tabs.includes(view) && canManagePractitioners)
    return <Navigate replace to={routePaths.practitionerClinikoSettings} />;
  if (!config.isPending && !configured && !tabs.includes(view) && account.role === 'practitioner')
    return <Navigate replace to={routePaths.practitionerSupervision} />;
  return (
    <PortalFrame
      fillContent={view === 'inbox'}
      fitRecords={[
        'appointments',
        'discovery',
        'supervision',
        'work',
        'placement',
        'management',
      ].includes(view)}
      help={
        view === 'help'
          ? undefined
          : { destinations: helpDestinations, path: routePaths.practitionerHelp, role: helpRole }
      }
      labelledBy="practitioner-title"
      heading={
        <Stack
          direction={{ sm: 'row', xs: 'column' }}
          spacing={1.5}
          sx={{
            alignItems: { sm: 'center', xs: 'stretch' },
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h1 id="practitioner-title">{t(portalPages[view].title)}</h1>
            <Typography color="text.secondary">{account.name}</Typography>
          </div>
          {view !== 'help' && (
            <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1}>
              <HelpPageButton topic={tabs.includes(view) ? view : 'portal-navigation'} />
              {account.role === 'practitioner' && cliniko.data?.cliniko && (
                <Button
                  component="a"
                  href={cliniko.data.cliniko}
                  rel="noreferrer"
                  startIcon={<OpenInNewOutlined />}
                  sx={{
                    alignSelf: { sm: 'center', xs: 'stretch' },
                    width: { sm: 'auto', xs: '100%' },
                  }}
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
        tabs.length > 0 ? (
          <PractitionerNav
            attention={{
              discovery: {
                count: discoveryAttention.isError ? 0 : (discoveryAttention.data?.count ?? 0),
                description: t('practitionerPortal.unassignedDiscoveryCalls'),
              },
              inbox: {
                count: inbox.isError ? 0 : (inbox.data?.pendingCount ?? 0),
                description: t('practitionerPortal.unresolvedMessages'),
              },
              review: {
                count: placementTasks.isError ? 0 : (placementTasks.data?.studentCount ?? 0),
                description: t('practitionerPortal.studentsWithHoursToReview'),
              },
              supervision: {
                count: supervision.schedule.isError ? 0 : attentionCount,
                description: t('practitionerPortal.sessionsAwaitingConfirmation'),
              },
              work: {
                count: workAttention.isError ? 0 : (workAttention.data?.count ?? 0),
                description: t('practitionerPortal.workEntriesAwaitingReview'),
              },
            }}
            tabs={tabs}
            view={view}
          />
        ) : undefined
      }
    >
      {!configured &&
        !config.isPending &&
        view !== 'business' &&
        view !== 'cliniko' &&
        view !== 'retention' &&
        view !== 'help' &&
        view !== 'work' && (
          <Alert severity="info">{t('practitionerPortal.clinikoFeaturesRequireSetup')}</Alert>
        )}
      {view === 'business' && canManagePractitioners && <BusinessSettings />}
      {view === 'cliniko' && canManagePractitioners && <ClinikoSettings />}
      {view === 'retention' && canManagePractitioners && <ContactRetentionSettings />}
      {view === 'help' && (
        <HelpCenter
          destinations={helpDestinations}
          path={routePaths.practitionerHelp}
          role={helpRole}
        />
      )}
      {configured && error && view !== 'help' && (
        <Alert severity="error">{errorMessage(error)}</Alert>
      )}
      {configured && loading && <p role="status">{t('practitionerPortal.loading')}</p>}
      {configured &&
        view === 'review' &&
        account.role === 'practitioner' &&
        placements.isPending && <p role="status">{t('practitionerPortal.loadingStudents')}</p>}
      {configured && view === 'review' && account.role === 'practitioner' && placements.error && (
        <Alert severity="error">{errorMessage(placements.error)}</Alert>
      )}
      {!tabs.includes(view) && (view !== 'review' || account.role !== 'practitioner') && (
        <Alert severity="info">{t('practitionerPortal.unavailableForAccountType')}</Alert>
      )}
      {configured &&
        view === 'review' &&
        account.role === 'practitioner' &&
        placements.data &&
        !hasStudents && <Navigate replace to={routePaths.practitioner} />}
      {configured && view === 'review' && account.role === 'practitioner' && hasStudents && (
        <PlacementReview isAdmin={Boolean(account.isAdmin)} />
      )}
      {view === 'inbox' && account.role === 'practitioner' && <PractitionerInbox />}
      {configured && account.role === 'practitioner' && view === 'discovery' && (
        <PractitionerDiscoveryCalls key={account.id} accountId={account.id} />
      )}
      {configured && view === 'management' && canManagePractitioners && <PractitionerManagement />}
      {tabs.includes(view) && hours && (
        <PlacementReport
          changeRange={setRange}
          download={practitionerPortal.pdf(range)}
          range={range}
          report={report.data}
          targetMinutes={account.targetMinutes}
        />
      )}
      {account.role === 'practitioner' && view === 'work' && (
        <PractitionerWorkHours key={account.id} accountId={account.id} />
      )}
      {account.role === 'practitioner' && view === 'supervision' && (
        <PractitionerSupervision key={account.id} records={supervision} />
      )}
      {configured && view === 'appointments' && appointments.data && (
        <>
          <AppointmentSchedule firstPage={page === 1} rows={appointments.data.rows} />
          {(page > 1 || appointments.data.hasNext) && (
            <Stack direction="row" spacing={1}>
              <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                {t('practitionerPortal.previousPage')}
              </Button>
              <Button disabled={!appointments.data.hasNext} onClick={() => setPage(page + 1)}>
                {t('practitionerPortal.nextPage')}
              </Button>
            </Stack>
          )}
        </>
      )}
    </PortalFrame>
  );
};
