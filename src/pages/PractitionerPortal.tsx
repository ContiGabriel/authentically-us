import { PlacementReport, recentRange } from '../components/PlacementHours';
import { PlacementReview, usePlacementOverview } from '../components/PlacementReview';
import {
  PractitionerSupervision,
  PractitionerWorkHours,
  useSupervisionRecords,
} from '../components/PractitionerRecords';
import { practitionerSessionKey, useChangeSessionMutation } from '../queries/accountQueries';
import { routePaths } from '../routes/routePaths';
import { ApiError } from '../services/apiClient';
import { practitionerPortal } from '../services/practitionerPortal';
import { accountCardSx, accountPageSx } from '../theme/accountStyles';
import { brand } from '../theme/tokens';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, Navigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

const sessionKey = practitionerSessionKey;
const scheduleDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full',
  timeZone: 'Europe/London',
});
const scheduleTime = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/London',
});
const message = (error: unknown) => (error instanceof Error ? error.message : 'Please try again.');

type Appointment = Awaited<ReturnType<typeof practitionerPortal.appointments>>['rows'][number];

const AppointmentTime = ({ ends, starts }: Appointment) => (
  <Stack
    direction="row"
    spacing={0.75}
    sx={{ alignItems: 'center', fontVariantNumeric: 'tabular-nums' }}
  >
    <ScheduleOutlined fontSize="small" />
    <time dateTime={starts}>{scheduleTime.format(new Date(starts))}</time>
    {Number.isFinite(Date.parse(ends)) && (
      <>
        <span>to</span>
        <time dateTime={ends}>{scheduleTime.format(new Date(ends))}</time>
      </>
    )}
  </Stack>
);

const AppointmentLocation = ({ business }: Pick<Appointment, 'business'>) => (
  <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
    <LocationOnOutlined fontSize="small" sx={{ flexShrink: 0 }} />
    <Typography
      component="span"
      sx={{ color: brand.muted, overflowWrap: 'anywhere' }}
      variant="body2"
    >
      {business || 'Location unavailable'}
    </Typography>
  </Stack>
);

const AppointmentSchedule = ({ firstPage, rows }: { firstPage: boolean; rows: Appointment[] }) => {
  if (!rows.length)
    return (
      <Stack
        spacing={1}
        sx={{
          alignItems: 'center',
          bgcolor: brand.tint,
          borderRadius: 3,
          px: 2,
          py: 5,
          textAlign: 'center',
        }}
      >
        <CalendarMonthOutlined sx={{ color: brand.teal, fontSize: 36 }} />
        <Typography component="h2" variant="h6">
          {firstPage ? 'No upcoming appointments' : 'No appointments on this page'}
        </Typography>
      </Stack>
    );

  const [next, ...later] = rows;
  const nextMinutes = Math.round((Date.parse(next.ends) - Date.parse(next.starts)) / 60_000);
  const days = new Map<string, Appointment[]>();
  for (const row of firstPage ? later : rows) {
    const day = scheduleDate.format(new Date(row.starts));
    const dayRows = days.get(day);
    if (dayRows) dayRows.push(row);
    else days.set(day, [row]);
  }
  return (
    <Stack spacing={3}>
      {firstPage && (
        <Stack
          direction={{ md: 'row', xs: 'column' }}
          spacing={2}
          sx={{
            alignItems: { md: 'center', xs: 'stretch' },
            background: 'linear-gradient(120deg, #f5f8ef 0%, #f8fbf6 60%, #edf5f8 100%)',
            border: `1px solid ${brand.border}`,
            borderRadius: 3,
            color: brand.teal,
            justifyContent: 'space-between',
            p: { sm: 3.5, xs: 2.25 },
          }}
        >
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box
              sx={{
                bgcolor: '#dceadd',
                borderRadius: '1rem',
                display: 'grid',
                flexShrink: 0,
                height: { sm: 64, xs: 50 },
                placeItems: 'center',
                width: { sm: 64, xs: 50 },
              }}
            >
              <CalendarMonthOutlined sx={{ fontSize: { sm: 34, xs: 28 } }} />
            </Box>
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <Typography
                component="h2"
                sx={{ color: brand.muted, fontSize: '.9rem', fontWeight: 700 }}
              >
                Next appointment
              </Typography>
              <Typography
                component="strong"
                sx={{ fontSize: { sm: '1.6rem', xs: '1.25rem' }, overflowWrap: 'anywhere' }}
              >
                {next.patient || 'Appointment'}
              </Typography>
            </Stack>
          </Stack>
          <Stack
            spacing={0.75}
            sx={{
              borderInlineStart: { md: `1px solid ${brand.border}` },
              borderTop: { md: 0, xs: `1px solid ${brand.border}` },
              flexShrink: 0,
              pl: { md: 3 },
              pt: { md: 0, xs: 1.5 },
            }}
          >
            <Typography component="div" sx={{ fontWeight: 650 }}>
              {scheduleDate.format(new Date(next.starts))}
            </Typography>
            <AppointmentTime {...next} />
            <AppointmentLocation business={next.business} />
            {nextMinutes > 0 && (
              <Typography component="div" sx={{ color: brand.muted }} variant="body2">
                {nextMinutes} minutes
              </Typography>
            )}
          </Stack>
        </Stack>
      )}
      {[...days].map(([day, dayRows]) => (
        <Stack key={day} spacing={1.25}>
          <Typography component="h2" sx={{ fontWeight: 750 }} variant="h6">
            {day}
          </Typography>
          <Stack component="ul" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {dayRows.map(row => (
              <Box
                component="li"
                key={row.id}
                sx={{
                  alignItems: { sm: 'center' },
                  border: `1px solid ${brand.border}`,
                  borderRadius: 2,
                  display: 'grid',
                  gap: { sm: 2, xs: 0.75 },
                  gridTemplateColumns: { sm: 'minmax(0, 1fr) minmax(0, 15rem)', xs: '1fr' },
                  px: 2,
                  py: 1.5,
                }}
              >
                <Typography component="strong" sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>
                  {row.patient || 'Appointment'}
                </Typography>
                <Stack spacing={0.5} sx={{ overflowWrap: 'anywhere' }}>
                  <AppointmentTime {...row} />
                  <AppointmentLocation business={row.business} />
                </Stack>
              </Box>
            ))}
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
};

type View = 'appointments' | 'placement' | 'review' | 'supervision' | 'work';
const portalPages = {
  appointments: {
    path: routePaths.practitioner,
    tab: 'Appointments',
    title: 'Upcoming appointments',
  },
  placement: {
    path: routePaths.practitionerHours,
    tab: 'Placement hours',
    title: 'Placement hours',
  },
  review: {
    path: routePaths.practitionerPlacementReview,
    tab: 'Approve placement hours',
    title: 'Approve placement hours',
  },
  supervision: {
    path: routePaths.practitionerSupervision,
    tab: 'Supervision',
    title: 'Supervision',
  },
  work: { path: routePaths.practitionerWorkHours, tab: 'Work hours', title: 'Work hours' },
};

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
  useEffect(() => {
    if (!signedIn) return;
    let lastRenewal = -Infinity;
    const renew = (event: Event) => {
      if (!event.isTrusted || document.hidden || Date.now() - lastRenewal < 30_000) return;
      lastRenewal = Date.now();
      void practitionerPortal.changeSession({ action: 'renew' }).catch(error => {
        if (error instanceof ApiError && error.status === 401) {
          void cache.invalidateQueries({ queryKey: sessionKey });
        } else {
          lastRenewal = -Infinity;
        }
      });
    };
    const activity = ['pointerdown', 'keydown', 'scroll'];
    for (const type of activity)
      window.addEventListener(type, renew, { capture: true, passive: true });
    return () => {
      for (const type of activity) window.removeEventListener(type, renew, true);
    };
  }, [cache, signedIn]);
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
      <Box component="section" sx={{ ...accountPageSx, display: 'grid', justifyItems: 'center' }}>
        <Stack spacing={2} sx={{ ...accountCardSx, width: 'min(100%, 33rem)' }}>
          <h1>Set up practitioner access</h1>
          {enrolled && (
            <Alert severity="success">
              Account ready. Use the next code shown in your authenticator app to sign in.
            </Alert>
          )}
          {!invite && enrolled && (
            <Button component={Link} to={routePaths.signIn} variant="contained">
              Sign in
            </Button>
          )}
          {(setup.error || action.error || session.error) && (
            <Alert severity="error">{message(setup.error || action.error || session.error)}</Alert>
          )}
          {(invite ? setup.isPending : session.isPending) && <p role="status">Loading…</p>}
          {invite && setup.data && (
            <Stack spacing={1}>
              <Typography>
                In Microsoft Authenticator, tap +, choose Other account, and scan this QR code.
                Enter the six-digit code from the new Authentically Us Practitioner entry below.
              </Typography>
              <Box
                alt="Scan this QR code to add your practitioner account to your authenticator app"
                component="img"
                src={setup.data.qrCode}
                sx={{ alignSelf: 'center', height: 'auto', maxWidth: '100%', width: 200 }}
              />
              <TextField
                label="Setup key for manual entry"
                slotProps={{ input: { readOnly: true } }}
                value={setup.data.setupKey}
              />
            </Stack>
          )}
          {invite && setup.data && (
            <Stack
              component="form"
              spacing={2}
              onSubmit={event => {
                event.preventDefault();
                const fields = Object.fromEntries(new FormData(event.currentTarget));
                action.mutate({
                  ...fields,
                  action: 'enroll',
                  token: invite,
                });
              }}
            >
              <TextField
                autoComplete="username"
                defaultValue={setup.data?.email}
                label="Work email"
                name="email"
                required
                slotProps={{ input: { readOnly: Boolean(invite) } }}
                type="email"
              />
              <TextField
                autoComplete={invite ? 'new-password' : 'current-password'}
                label={invite ? 'New password' : 'Password'}
                name="password"
                required
                slotProps={{ htmlInput: { maxLength: 128, minLength: 16 } }}
                type="password"
              />
              <TextField
                autoComplete="one-time-code"
                label="Authenticator code"
                name="factor"
                required
                slotProps={{
                  htmlInput: { inputMode: 'numeric', maxLength: 6, pattern: '[0-9]{6}' },
                }}
              />
              <Button disabled={action.isPending} type="submit" variant="contained">
                Set up account
              </Button>
            </Stack>
          )}
        </Stack>
      </Box>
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
        <Stack
          component="nav"
          aria-label="Practitioner pages"
          direction="row"
          sx={{ flexWrap: 'wrap', gap: 1 }}
        >
          {tabs.map(tab => (
            <Button
              aria-current={view === tab ? 'page' : undefined}
              component={Link}
              key={tab}
              to={portalPages[tab].path}
              variant={view === tab ? 'contained' : 'text'}
            >
              {portalPages[tab].tab}
              {tab === 'supervision' && attentionCount > 0 && (
                <Box
                  aria-label={attentionCount + ' awaiting confirmation'}
                  component="span"
                  sx={{
                    alignItems: 'center',
                    bgcolor: 'warning.dark',
                    border: '2px solid',
                    borderColor: brand.surface,
                    borderRadius: 999,
                    boxSizing: 'border-box',
                    color: 'common.white',
                    display: 'inline-flex',
                    fontSize: '0.75rem',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: 700,
                    height: 22,
                    justifyContent: 'center',
                    lineHeight: 1,
                    minWidth: 22,
                    pointerEvents: 'none',
                    position: 'absolute',
                    px: 0.5,
                    right: 0,
                    top: 0,
                    transform: 'translate(35%, -35%)',
                  }}
                >
                  {attentionCount}
                </Box>
              )}
            </Button>
          ))}
        </Stack>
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
