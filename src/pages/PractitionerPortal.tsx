import { recentRange } from '../components/placement/hours';
import { PlacementReport } from '../components/placement/PlacementReport';
import { PlacementReview, usePlacementOverview } from '../components/placement/PlacementReview';
import { AppointmentSchedule } from '../components/practitioner/AppointmentSchedule';
import { PractitionerEnrollment } from '../components/practitioner/PractitionerEnrollment';
import {
  PractitionerNav,
  portalPages,
  type View,
} from '../components/practitioner/PractitionerNav';
import { PractitionerSupervision } from '../components/practitioner/PractitionerSupervision';
import { PractitionerWorkHours } from '../components/practitioner/PractitionerWorkHours';
import { usePractitionerActivity } from '../components/practitioner/usePractitionerActivity';
import { useSupervisionRecords } from '../components/practitioner/useSupervisionRecords';
import { practitionerSessionKey, useChangeSessionMutation } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { practitionerPortal } from '../services/practitionerPortal';
import { accountCardSx, accountPageSx } from '../theme/accountStyles';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigate } from '@tanstack/react-router';
import { useState } from 'react';

const sessionKey = practitionerSessionKey;

const message = (error: unknown) => (error instanceof Error ? error.message : 'Please try again.');

export const PractitionerPortal = ({ view = 'appointments' }: { view?: View }) => {
  const hours = view === 'placement';
  const [invite, setInvite] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get('invite') ?? '',
  );
  const [enrolled, setEnrolled] = useState(false);
  const [page, setPage] = useState(1);
  const [range, setRange] = useState(recentRange);
  const cache = useQueryClient();
  const signOut = useChangeSessionMutation();
  const session = useQuery({
    queryFn: practitionerPortal.session,
    queryKey: sessionKey,
    refetchInterval: 60_000,
    retry: false,
  });
  const account = session.data?.account;
  const signedIn = Boolean(account) && !invite;
  const placements = usePlacementOverview(signedIn && account?.role === 'practitioner');
  const hasStudents = Boolean(placements.data?.students.length);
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
        setInvite('');
        setEnrolled(true);
        window.history.replaceState(window.history.state, '', window.location.pathname);
      }
      await cache.invalidateQueries({ queryKey: sessionKey });
    },
  });
  const appointments = useQuery({
    enabled: Boolean(account) && view === 'appointments' && !invite,
    queryFn: () => practitionerPortal.appointments(page),
    queryKey: ['practitioner-private', account?.id, 'appointments', page],
    retry: false,
  });
  const report = useQuery({
    enabled: account?.role === 'student' && hours && !invite,
    queryFn: () => practitionerPortal.hours(range),
    queryKey: ['practitioner-private', account?.id, 'hours', range],
    retry: false,
  });

  if (!invite && !account && !enrolled) {
    if (session.isFetching) return <p role="status">Checking your session…</p>;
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
    signOut.error ||
    action.error ||
    (hours ? report.error : view === 'appointments' && appointments.error);
  const loading = hours
    ? account.role === 'student' && report.isPending
    : view === 'appointments' && appointments.isPending;
  const tabs: View[] =
    account.role === 'student'
      ? ['appointments', 'placement']
      : ['appointments', 'work', 'supervision'];
  if (account.role === 'practitioner' && hasStudents) tabs.push('review');
  return (
    <Box component="section" sx={{ ...accountPageSx, maxWidth: '68rem', mx: 'auto' }}>
      <Stack
        spacing={3}
        sx={{
          ...accountCardSx,
          '& h1': {
            fontSize: 'clamp(1.85rem, 4.5vw, 3rem)',
            letterSpacing: '-.045em',
            lineHeight: 1.08,
            m: 0,
          },
        }}
      >
        <Stack direction={{ sm: 'row', xs: 'column' }} sx={{ justifyContent: 'space-between' }}>
          <div>
            <h1>{portalPages[view].title}</h1>
            <Typography color="text.secondary">{account.name}</Typography>
          </div>
          <Button
            disabled={signOut.isPending}
            onClick={() => signOut.mutate({ action: 'logout' })}
            sx={{ alignSelf: { sm: 'center', xs: 'start' } }}
          >
            Sign out
          </Button>
        </Stack>
        <PractitionerNav attentionCount={attentionCount} tabs={tabs} view={view} />
        {error && <Alert severity="error">{message(error)}</Alert>}
        {loading && <p role="status">Loading…</p>}
        {view === 'review' && account.role === 'practitioner' && placements.isPending && (
          <p role="status">Loading students…</p>
        )}
        {view === 'review' && account.role === 'practitioner' && placements.error && (
          <Alert severity="error">{placements.error.message}</Alert>
        )}
        {!tabs.includes(view) && (view !== 'review' || account.role !== 'practitioner') && (
          <Alert severity="info">This page is unavailable for your account type.</Alert>
        )}
        {view === 'review' &&
          account.role === 'practitioner' &&
          placements.data &&
          !hasStudents && <Navigate replace to={routePaths.practitioner} />}
        {view === 'review' && account.role === 'practitioner' && hasStudents && <PlacementReview />}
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
        {view === 'appointments' && appointments.data && (
          <>
            <AppointmentSchedule firstPage={page === 1} rows={appointments.data.rows} />
            {(page > 1 || appointments.data.hasNext) && (
              <Stack direction="row" spacing={1}>
                <Button disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Previous
                </Button>
                <Button disabled={!appointments.data.hasNext} onClick={() => setPage(page + 1)}>
                  Next
                </Button>
              </Stack>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
};
