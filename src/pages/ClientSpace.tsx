import { ContactForm } from '../components/ContactForm';
import { PatientFormDialog } from '../components/PatientFormDialog';
import { WaitlistForm } from '../components/WaitlistForm';
import { translateError } from '../i18n/translateError';
import {
  useClientFormsQuery,
  useClientInvoicesQuery,
  useClientProfileQuery,
} from '../queries/clientSpaceQueries';
import { usePatientAppointmentsQuery } from '../queries/patientQueries';
import { useChangeWaitlistMutation, useWaitlistOptionsQuery, useWaitlistQuery } from '../queries/waitlistQueries';
import { routePaths } from '../routes/routePaths';
import { PageSection, PortalHeading } from '../theme/contentStyles';
import { PreviewRecords } from '../theme/previewStyles';
import { MyAppointments } from './MyAppointments';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import HourglassEmptyOutlined from '@mui/icons-material/HourglassEmptyOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined';
import PersonOutline from '@mui/icons-material/PersonOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Link, Outlet, useMatchRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ContactTopic } from '../services/contactService/interfaces';
import type { ClientForm } from '../services/patientService/spaceInterfaces';
import type { ReactNode } from 'react';

const overview = {
  Icon: DashboardOutlined,
  label: 'clientSpace.overview',
  to: routePaths.clientOverview,
} as const;
const appointments = {
  Icon: CalendarMonthOutlined,
  label: 'clientSpace.appointments',
  to: routePaths.clientAppointments,
} as const;
const forms = {
  Icon: AssignmentOutlined,
  label: 'clientSpace.forms',
  to: routePaths.clientForms,
} as const;
const invoices = {
  Icon: CreditCardOutlined,
  label: 'clientSpace.invoices',
  to: routePaths.clientInvoices,
} as const;
const profile = {
  Icon: PersonOutline,
  label: 'clientSpace.profile',
  to: routePaths.clientProfile,
} as const;
const waitlist = {
  Icon: HourglassEmptyOutlined,
  label: 'clientSpace.waitlist',
  to: routePaths.clientWaitlist,
} as const;
const sections = [overview, appointments, forms, invoices, profile, waitlist];

export default function ClientSpace() {
  const { t } = useTranslation();
  const matchRoute = useMatchRoute();

  return (
    <PageSection aria-labelledby="client-space-title" component="section">
      <PortalHeading>
        <h1 id="client-space-title">{t('clientSpace.title')}</h1>
      </PortalHeading>
      <Paper
        sx={{
          borderRadius: 3,
          display: 'grid',
          gridTemplateColumns: { md: '14rem minmax(0, 1fr)', xs: 'minmax(0, 1fr)' },
          overflow: 'hidden',
        }}
        variant="outlined"
      >
        <Box
          aria-label={t('clientSpace.navigation')}
          component="nav"
          sx={{
            alignContent: 'start',
            bgcolor: 'background.default',
            borderInlineEnd: { md: '1px solid' },
            borderInlineEndColor: { md: 'divider' },
            display: 'grid',
            gap: 0.5,
            gridTemplateColumns: { md: '1fr', xs: 'repeat(2, minmax(0, 1fr))' },
            p: 2,
          }}
        >
          {sections.map(({ Icon, label, to }) => (
            <Button
              activeOptions={{ exact: true }}
              component={Link}
              key={to}
              startIcon={<Icon />}
              sx={{
                justifyContent: 'flex-start',
                minHeight: 44,
                textAlign: 'start',
                textTransform: 'none',
              }}
              to={to}
              variant={matchRoute({ to }) ? 'contained' : 'text'}
            >
              {t(label)}
            </Button>
          ))}
        </Box>
        <Outlet />
      </Paper>
    </PageSection>
  );
}

const ClientSection = ({ children, title }: { children: ReactNode; title: string }) => (
  <Stack
    aria-labelledby="client-section-title"
    component="section"
    spacing={2}
    sx={{ minWidth: 0, p: { sm: 4, xs: 2 } }}
  >
    <h2 id="client-section-title">{title}</h2>
    {children}
  </Stack>
);

const QueryStatus = ({ error }: { error: Error | null }) => {
  const { t } = useTranslation();
  return error ? (
    <Alert severity="error">{translateError(t, error.message)}</Alert>
  ) : (
    <p role="status">{t('clientSpace.loading')}</p>
  );
};

const ClientHelp = ({ label, topic }: { label: string; topic: ContactTopic }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        startIcon={<MailOutlined />}
        sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
        variant="outlined"
      >
        {label}
      </Button>
      {open && <ContactForm onClose={() => setOpen(false)} title={label} topic={topic} />}
    </>
  );
};

export const ClientOverview = () => {
  const { i18n, t } = useTranslation();
  const profileQuery = useClientProfileQuery();
  const appointmentsQuery = usePatientAppointmentsQuery();
  const formsQuery = useClientFormsQuery();
  const invoicesQuery = useClientInvoicesQuery();
  const dateTime = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });
  const summaryText = (query: { isError: boolean; isPending: boolean }, detail: string) =>
    query.isError
      ? t('clientSpace.unavailable')
      : query.isPending
        ? t('clientSpace.loading')
        : detail;
  const next = appointmentsQuery.data?.appointments[0];
  const pendingForms =
    formsQuery.data?.forms.filter(form => !form.completed && !form.expired).length ?? 0;
  const invoiceCount = invoicesQuery.data?.invoices.length ?? 0;
  const cards = [
    {
      ...appointments,
      detail: summaryText(
        appointmentsQuery,
        next ? dateTime.format(new Date(next.start)) : t('clientSpace.noAppointments'),
      ),
    },
    {
      ...forms,
      detail: summaryText(
        formsQuery,
        t(pendingForms === 1 ? 'clientSpace.pendingFormsOne' : 'clientSpace.pendingFormsOther', {
          total: pendingForms,
        }),
      ),
    },
    {
      ...invoices,
      detail: summaryText(
        invoicesQuery,
        t(invoiceCount === 1 ? 'clientSpace.invoiceCountOne' : 'clientSpace.invoiceCountOther', {
          total: invoiceCount,
        }),
      ),
    },
  ];

  return (
    <ClientSection
      title={
        !profileQuery.isError && profileQuery.data?.firstName
          ? t('clientSpace.welcomeName', { name: profileQuery.data.firstName })
          : t('clientSpace.welcome')
      }
    >
      <p>{t('clientSpace.summary')}</p>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 12rem), 1fr))',
        }}
      >
        {cards.map(({ detail, Icon, label, to }) => (
          <Button
            component={Link}
            key={to}
            sx={{ alignItems: 'flex-start', p: 2, textAlign: 'start', textTransform: 'none' }}
            to={to}
            variant="outlined"
          >
            <Stack spacing={1} sx={{ alignItems: 'flex-start', width: '100%' }}>
              <Icon aria-hidden="true" />
              <strong>{t(label)}</strong>
              <span>{detail}</span>
            </Stack>
          </Button>
        ))}
      </Box>
    </ClientSection>
  );
};

export const ClientAppointments = () => {
  const { t } = useTranslation();
  return (
    <ClientSection title={t(appointments.label)}>
      <MyAppointments />
    </ClientSection>
  );
};

export const ClientForms = () => {
  const { t } = useTranslation();
  const { data, error, isPending, refetch } = useClientFormsQuery();
  const [selectedForm, setSelectedForm] = useState<ClientForm | null>(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <ClientSection title={t(forms.label)}>
      {submitted && (
        <Alert role="status" severity="success">
          {t('clientSpace.formSubmitted')}
        </Alert>
      )}
      {data?.forms.some(form => form.url && !form.native) && !error && (
        <Typography color="text.secondary" id="client-forms-new-tab" variant="body2">
          {t('clientSpace.formsOpenInNewTab')}
        </Typography>
      )}
      {error || isPending ? (
        <QueryStatus error={error} />
      ) : data.forms.length ? (
        <PreviewRecords>
          {data.forms.map(form => (
            <li key={form.id}>
              <div>
                <strong>{form.name || t('clientSpace.patientForm')}</strong>
              </div>
              {form.completed && (
                <Box
                  sx={{
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'row',
                    gap: 1,
                    padding: 1,
                  }}
                >
                  {t('clientSpace.completed')}
                  <CheckIcon fontSize="small" color="success" />
                </Box>
              )}
              {!form.completed && form.expired && (
                <Box sx={{ alignItems: 'center', display: 'flex', flexDirection: 'row', gap: 1 }}>
                  {t('clientSpace.expired')}
                </Box>
              )}
              {form.native ? (
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setSelectedForm(form);
                  }}
                  sx={{ textTransform: 'none' }}
                  variant="contained"
                >
                  {t('clientSpace.completeForm')}
                </Button>
              ) : (
                form.url && (
                  <Button
                    aria-describedby="client-forms-new-tab"
                    component="a"
                    endIcon={<OpenInNewOutlined />}
                    href={form.url}
                    rel="noopener noreferrer"
                    sx={{ textTransform: 'none' }}
                    target="_blank"
                    variant="outlined"
                  >
                    {t('clientSpace.completeForm')}
                  </Button>
                )
              )}
            </li>
          ))}
        </PreviewRecords>
      ) : (
        <p>{t('clientSpace.noForms')}</p>
      )}
      <ClientHelp label={t('clientSpace.formHelp')} topic="forms" />
      {selectedForm && (
        <PatientFormDialog
          form={selectedForm}
          key={selectedForm.id}
          onClose={refresh => {
            setSelectedForm(null);
            if (refresh) void refetch();
          }}
          onComplete={() => {
            setSelectedForm(null);
            setSubmitted(true);
          }}
        />
      )}
    </ClientSection>
  );
};

export const ClientInvoices = () => {
  const { i18n, t } = useTranslation();
  const { data, error, isPending } = useClientInvoicesQuery();
  const dateOnly = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeZone: 'Europe/London',
  });
  const money = new Intl.NumberFormat(i18n.language, { currency: 'GBP', style: 'currency' });

  return (
    <ClientSection title={t(invoices.label)}>
      {error || isPending ? (
        <QueryStatus error={error} />
      ) : data.invoices.length ? (
        <PreviewRecords>
          {data.invoices.map(invoice => (
            <li key={invoice.id}>
              <Stack spacing={0.25}>
                <Typography component="strong" sx={{ fontWeight: 700 }}>
                  {invoice.number?.trim()
                    ? t('clientSpace.invoiceNumber', { number: invoice.number })
                    : t('clientSpace.invoice')}
                </Typography>
                {invoice.issuedOn && (
                  <Typography color="text.secondary" component="time" dateTime={invoice.issuedOn} variant="body2">
                    {dateOnly.format(new Date(invoice.issuedOn + 'T12:00:00Z'))}
                  </Typography>
                )}
              </Stack>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                useFlexGap
              >
                {invoice.total != null && Number.isFinite(Number(invoice.total)) && (
                  <strong>{money.format(Number(invoice.total))}</strong>
                )}
                {invoice.status && (
                  <Chip
                    label={invoice.status}
                    size="small"
                    color={
                      invoice.status === 'paid'
                        ? 'success'
                        : invoice.status === 'pending'
                          ? 'warning'
                          : 'primary'
                    }
                  />
                )}
                {invoice.paymentUrl && (
                  <Button
                    component="a"
                    href={invoice.paymentUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    variant="outlined"
                  >
                    {t('clientSpace.payInvoice')}
                  </Button>
                )}
              </Stack>
            </li>
          ))}
        </PreviewRecords>
      ) : (
        <p>{t('clientSpace.noInvoices')}</p>
      )}
      <ClientHelp label={t('clientSpace.invoiceHelp')} topic="invoices" />
    </ClientSection>
  );
};

export const ClientProfile = () => {
  const { t } = useTranslation();
  const { data, error, isPending } = useClientProfileQuery();

  return (
    <ClientSection title={t(profile.label)}>
      {error || isPending ? (
        <QueryStatus error={error} />
      ) : (
        <Stack component="dl" spacing={2} sx={{ m: 0 }}>
          <div>
            <Typography component="dt" variant="subtitle2">
              {t('clientSpace.name')}
            </Typography>
            <Box component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
              {data.name || t('clientSpace.notProvided')}
            </Box>
          </div>
          <div>
            <Typography component="dt" variant="subtitle2">
              {t('clientSpace.email')}
            </Typography>
            <Box component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
              {data.email || t('clientSpace.notProvided')}
            </Box>
          </div>
        </Stack>
      )}
      <ClientHelp label={t('clientSpace.updateProfile')} topic="profile" />
    </ClientSection>
  );
};

export const ClientWaitlist = () => {
  const { i18n, t } = useTranslation();
  const { data, error, isPending } = useWaitlistQuery();
  const changeWaitlist = useChangeWaitlistMutation();
  const waitlistOptions = useWaitlistOptionsQuery(true);
  const dateOnly = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: 'medium',
    timeZone: 'Europe/London',
  });

  return (
    <ClientSection title={t(waitlist.label)}>
      {error || isPending ? (
        <QueryStatus error={error} />
      ) : (
        <>
          {data.requestedAt ? (
            <Alert severity="success">
              {t('clientSpace.onWaitlist', { date: dateOnly.format(new Date(data.requestedAt)) })}
            </Alert>
          ) : (
            <p>{t('clientSpace.waitlistIntro')}</p>
          )}
          {changeWaitlist.isSuccess && changeWaitlist.variables.action === 'join' && (
            <Alert role="status" severity="success">{t('waitlist.preferencesSaved')}</Alert>
          )}
          <WaitlistForm busy={changeWaitlist.isPending} error={changeWaitlist.error}
            key={data.requestedAt ?? 'new'} loadingOptions={waitlistOptions.isPending} onSave={({ days, notes, practitioners, service }) =>
              changeWaitlist.mutate({ action: 'join', days, notes, practitioners, service })}
            options={waitlistOptions.data} patient saved={data.details} updating={Boolean(data.requestedAt)} />
          {data.requestedAt && <Box>
            <Button
              disabled={changeWaitlist.isPending}
              onClick={() => changeWaitlist.mutate({ action: 'withdraw' })}
              sx={{ textTransform: 'none' }}
              variant="outlined"
            >
              {t('clientSpace.withdraw')}
            </Button>
          </Box>}
        </>
      )}
    </ClientSection>
  );
};
