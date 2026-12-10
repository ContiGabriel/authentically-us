import { PractitionerAccountForm } from '../components/PractitionerAccountForm';
import { SelectField } from '../components/SelectField';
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
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { styled } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { type SubmitEvent, useState } from 'react';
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
const PortalForm = styled('form')(panelStyle);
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

export const StaffPortal = () => {
  const { i18n, t } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });
  const list = new Intl.ListFormat(i18n.language);

  const [invite, setInvite] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [resetUrl, setResetUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [section, setSection] = useState(0);
  const dashboardQuery = useStaffDashboardQuery();
  const dashboard = dashboardQuery.isError ? undefined : dashboardQuery.data;
  const staffAction = useStaffActionMutation();
  const busy = staffAction.isPending;
  const error = actionError || dashboardQuery.error?.message;
  const pendingTotal = dashboard
    ? dashboard.messages.length + dashboard.requests.length + (dashboard.waitlist?.length ?? 0)
    : 0;

  const send = async (action: string, fields?: Record<string, FormDataEntryValue>) => {
    setActionError('');
    setNotice('');
    setInvite('');
    setInviteEmail('');
    try {
      const result = await staffAction.mutateAsync({ action, fields });
      if (result.invite) {
        setInvite(result.invite);
        setInviteEmail(result.email ?? '');
      }
      if (action === 'handle-message') setNotice(t('staffPortal.messageMarkedAsHandled'));
      if (action === 'revoke-invite') setNotice(t('staffPortal.inviteRevoked'));
    } catch (issue) {
      setActionError(issue instanceof Error ? issue.message : t('staffPortal.pleaseTryAgain'));
    }
  };

  const submit = (event: SubmitEvent<HTMLFormElement>, action: string) => {
    event.preventDefault();
    void send(action, Object.fromEntries(new FormData(event.currentTarget)));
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
      {!dashboard ? (
        !error && <p role="status">{t('staffPortal.loadingTheDashboard')}</p>
      ) : (
        <>
          <Tabs
            aria-label={t('staffPortal.staffPortal')}
            onChange={(_, value: number) => {
              setSection(value);
              setInvite('');
              setResetUrl('');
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
                  <span>{t('staffPortal.inboxAndRequests')}</span>
                  {pendingTotal > 0 && <Chip label={pendingTotal} size="small" />}
                </Stack>
              }
            />
            <Tab
              aria-controls="staff-panel-accounts"
              id="staff-tab-accounts"
              label={t('staffPortal.accountsTab')}
            />
            <Tab
              aria-controls="staff-panel-newsletter"
              id="staff-tab-newsletter"
              label={t('staffPortal.newsletterTab')}
            />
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

            <PortalCard>
              <h2>{t('staffPortal.changeRequests')}</h2>
              {dashboard.requests.length ? (
                <Records>
                  {dashboard.requests.map(request => (
                    <li key={request.appointment}>
                      <div>
                        <strong>{date.format(new Date(request.starts))}</strong>
                        <span>
                          {t('staffPortal.patient') + ' '} {request.patient}{' '}
                          {' ' + t('staffPortal.appointment') + ' '} {request.appointment}
                        </span>
                      </div>
                      <Button
                        disabled={busy}
                        onClick={() => void send('close', { id: request.appointment })}
                        type="button"
                        variant="outlined"
                      >
                        {t('staffPortal.markHandled')}
                      </Button>
                    </li>
                  ))}
                </Records>
              ) : (
                <p>{t('staffPortal.noPendingRequests')}</p>
              )}
            </PortalCard>

            <PortalCard aria-labelledby="staff-waitlist-title">
              <h2 id="staff-waitlist-title">{t('clientSpace.waitlistRequests')}</h2>
              {dashboard.waitlist?.length ? (
                <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', mb: 0, mt: 2, p: 0 }}>
                  {dashboard.waitlist.map(item => (
                    <Paper
                      component="li"
                      key={`${item.kind}-${item.id}`}
                      sx={{
                        alignItems: 'start',
                        bgcolor: brand.surface,
                        borderColor: brand.border,
                        borderRadius: 3,
                        display: 'grid',
                        gap: 2,
                        gridTemplateColumns: { md: 'minmax(0, 1fr) auto', xs: 'minmax(0, 1fr)' },
                        p: { sm: 2.5, xs: 2 },
                      }}
                      variant="outlined"
                    >
                      <Stack spacing={2} sx={{ minWidth: 0 }}>
                        <Stack spacing={0.5}>
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                            useFlexGap
                          >
                            <Typography
                              component="h3"
                              sx={{ fontSize: '1.1rem', fontWeight: 750, overflowWrap: 'anywhere' }}
                            >
                              {item.kind === 'guest'
                                ? `${item.details.firstName} ${item.details.lastName}`
                                : t('clientSpace.patientReference', { id: item.id })}
                            </Typography>
                            <Chip
                              label={t(
                                item.kind === 'guest'
                                  ? 'waitlist.firstAppointmentRequest'
                                  : 'waitlist.existingPatientRequest',
                              )}
                              size="small"
                              sx={{ bgcolor: brand.tint, color: brand.teal }}
                            />
                          </Stack>
                          {item.kind === 'guest' && (
                            <Typography
                              component="a"
                              href={`mailto:${encodeURIComponent(item.details.email).replace('%40', '@')}`}
                              sx={{ overflowWrap: 'anywhere', width: 'fit-content' }}
                              variant="body2"
                            >
                              {item.details.email}
                            </Typography>
                          )}
                          <Typography
                            color="text.secondary"
                            component="time"
                            dateTime={item.requested}
                            variant="caption"
                          >
                            {t('waitlist.requestedOn', {
                              date: date.format(new Date(item.requested)),
                            })}
                          </Typography>
                        </Stack>
                        <Box
                          component="dl"
                          sx={{
                            display: 'grid',
                            gap: { sm: 2, xs: 1.25 },
                            gridTemplateColumns: {
                              sm: 'repeat(3, minmax(0, 1fr))',
                              xs: 'minmax(0, 1fr)',
                            },
                            m: 0,
                          }}
                        >
                          {[
                            {
                              label: t('waitlist.appointment'),
                              value:
                                item.details?.service?.name ??
                                t(item.kind === 'guest' ? 'waitlist.initial' : 'waitlist.followup'),
                            },
                            ...(item.details
                              ? [
                                  {
                                    label: t('waitlist.availability'),
                                    value: list.format(
                                      item.details.days.map(day => t(`waitlist.day${day}`)),
                                    ),
                                  },
                                  {
                                    label: t('waitlist.practitioners'),
                                    value: item.details.practitioners.length
                                      ? list.format(
                                          item.details.practitioners.map(person => person.name),
                                        )
                                      : t('waitlist.anyPractitioner'),
                                  },
                                ]
                              : []),
                          ].map(({ label, value }) => (
                            <Box key={label} sx={{ minWidth: 0 }}>
                              <Typography color="text.secondary" component="dt" variant="caption">
                                {label}
                              </Typography>
                              <Typography
                                component="dd"
                                sx={{ fontWeight: 650, m: 0, overflowWrap: 'anywhere' }}
                                variant="body2"
                              >
                                {value}
                              </Typography>
                            </Box>
                          ))}
                        </Box>
                        {item.details?.notes && (
                          <Box sx={{ bgcolor: brand.tint, borderRadius: 1.5, p: 1.25 }}>
                            <Typography color="text.secondary" component="div" variant="caption">
                              {t('waitlist.staffNotes')}
                            </Typography>
                            <Typography
                              sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}
                              variant="body2"
                            >
                              {item.details.notes}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                      <Button
                        disabled={busy}
                        onClick={() =>
                          void send('close-waitlist', {
                            id: item.id,
                            kind: item.kind,
                            revision:
                              item.kind === 'patient'
                                ? (item.details?.revision ?? item.requested)
                                : item.requested,
                          })
                        }
                        sx={{
                          justifySelf: { sm: 'start', xs: 'stretch' },
                          minHeight: 44,
                          textTransform: 'none',
                        }}
                        type="button"
                        variant="outlined"
                      >
                        {t('staffPortal.markHandled')}
                      </Button>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <p>{t('staffPortal.noPendingRequests')}</p>
              )}
            </PortalCard>
          </Stack>
          <Stack
            aria-labelledby="staff-tab-accounts"
            id="staff-panel-accounts"
            role="tabpanel"
            spacing={2.5}
            sx={{ display: section === 1 ? undefined : 'none' }}
            hidden={section !== 1}
          >
            {section === 1 && (
              <>
                <PortalCard>
                  <h2>{t('staffPortal.patientAccounts')}</h2>
                  {dashboard.accounts.length ? (
                    <Records>
                      {dashboard.accounts.map(account => (
                        <li key={account.patient}>
                          <div>
                            <strong>{account.email}</strong>
                            <span>
                              {t('staffPortal.patient') + ' '} {account.patient} ·{' '}
                              {account.disabled
                                ? t('staffPortal.suspended')
                                : t('staffPortal.active')}
                            </span>
                          </div>
                          <Button
                            disabled={busy}
                            onClick={() =>
                              void send(account.disabled ? 'enable' : 'disable', {
                                id: account.patient,
                              })
                            }
                            type="button"
                            variant="outlined"
                          >
                            {account.disabled
                              ? t('staffPortal.restoreAccess')
                              : t('staffPortal.suspendAccess')}
                          </Button>
                        </li>
                      ))}
                    </Records>
                  ) : (
                    <p>{t('staffPortal.noRegisteredPatientsYet')}</p>
                  )}
                </PortalCard>

                <PortalForm onSubmit={event => submit(event, 'invite')}>
                  <h2>{t('staffPortal.inviteAPatient')}</h2>
                  <p>{t('staffPortal.verifyThePatientSIdentityAnd')}</p>
                  <Stack spacing={2} sx={{ alignItems: 'flex-start', mt: 2 }}>
                    <TextField
                      inputMode="numeric"
                      label={t('staffPortal.clinikoPatientId')}
                      name="id"
                      required
                      slotProps={{ htmlInput: { pattern: '[0-9]+' } }}
                    />
                    <Button disabled={busy} type="submit" variant="contained">
                      {t('staffPortal.createInvite')}
                    </Button>
                    <Button
                      disabled={busy}
                      onClick={event => {
                        const form = event.currentTarget.form;
                        if (form?.reportValidity()) void send('revoke-invite', Object.fromEntries(new FormData(form)));
                      }}
                      type="button"
                    >
                      {t('staffPortal.revokeInvite')}
                    </Button>
                  </Stack>
                  {invite && (
                    <Stack spacing={2} sx={{ mt: 2 }}>
                      <Typography variant="body2">{t('staffPortal.sendInviteToEmail', { email: inviteEmail })}</Typography>
                      <TextField
                        label={t('staffPortal.fifteenMinuteInviteCode')}
                        onFocus={event => event.currentTarget.select()}
                        slotProps={{ htmlInput: { readOnly: true } }}
                        value={invite}
                      />
                    </Stack>
                  )}
                </PortalForm>
                <PractitionerAccountForm clinikoUrl={dashboard.cliniko} />
                {dashboard.practitioners.length > 0 && (
                  <PortalForm
                    aria-labelledby="practitioner-reset-title"
                    onSubmit={async event => {
                      event.preventDefault();
                      const fields = Object.fromEntries(new FormData(event.currentTarget));
                      setResetUrl('');
                      setActionError('');
                      try {
                        const result = await staffAction.mutateAsync({
                          action: 'reset-practitioner',
                          fields,
                        });
                        setResetUrl(result.resetUrl ?? '');
                      } catch (issue) {
                        setActionError(
                          issue instanceof Error ? issue.message : t('staffPortal.pleaseTryAgain'),
                        );
                      }
                    }}
                  >
                    <h2 id="practitioner-reset-title">{t('practitionerReset.staffTitle')}</h2>
                    <p>{t('practitionerReset.staffInstructions')}</p>
                    <Stack spacing={2} sx={{ alignItems: 'flex-start', mt: 2 }}>
                      <SelectField
                        defaultValue=""
                        disabled={busy}
                        label={t('staffPortal.practitionerEmail')}
                        name="id"
                        onChange={() => setResetUrl('')}
                        required
                      >
                        <MenuItem disabled value="">
                          {t('staffPortal.chooseAPractitioner')}
                        </MenuItem>
                        {dashboard.practitioners.map(person => (
                          <MenuItem key={person.id} value={person.id}>
                            {person.email} · {person.id}
                          </MenuItem>
                        ))}
                      </SelectField>
                      <Button disabled={busy} type="submit" variant="outlined">
                        {t('practitionerReset.createLink')}
                      </Button>
                      {resetUrl && (
                        <TextField
                          fullWidth
                          label={t('practitionerReset.link')}
                          onFocus={event => event.target.select()}
                          slotProps={{ input: { readOnly: true } }}
                          value={resetUrl}
                        />
                      )}
                    </Stack>
                  </PortalForm>
                )}
              </>
            )}
          </Stack>
          <Stack
            aria-labelledby="staff-tab-newsletter"
            id="staff-panel-newsletter"
            role="tabpanel"
            spacing={2.5}
            sx={{ display: section === 2 ? undefined : 'none' }}
            hidden={section !== 2}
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
        </>
      )}
    </PortalPage>
  );
};
