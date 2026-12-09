import { CustomBooking } from '../components/CustomBooking';
import { WaitlistForm } from '../components/WaitlistForm';
import { useAccount } from '../contexts/AccountProvider';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { useGuestWaitlistMutation, useWaitlistOptionsQuery } from '../queries/waitlistQueries';
import { routePaths } from '../routes/routePaths';
import { PortalPage } from '../theme/bookingStyles';
import { PortalHeading, TextLink } from '../theme/contentStyles';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

export const ClientPortal = () => {
  const { t } = useTranslation();

  const { data } = useBookingConfigQuery();
  const { role } = useAccount();
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const waitlist = useGuestWaitlistMutation();
  const waitlistFormId = useId();
  const waitlistOptions = useWaitlistOptionsQuery(false, waitlistOpen && !waitlist.isSuccess);
  const loadingOptions = waitlistOptions.isPending && waitlistOptions.isFetching;

  return (
    <PortalPage
      aria-labelledby="portal-title"
      sx={{
        '@media (max-width: 660px)': { paddingInline: '.7rem' },
        pt: 'clamp(1.6rem, 3.4vw, 3.25rem)',
      }}
    >
      <PortalHeading>
        <div>
          <h1 id="portal-title">{t('clientPortal.bookAConsultation')}</h1>
          <p>{t('clientPortal.chooseAnAvailableTimeForYour')}</p>
          <TextLink sx={{ mt: 0 }} to={routePaths.clientAppointments}>
            {t('clientPortal.viewOrChangeAnExistingAppointment')}
          </TextLink>
        </div>
      </PortalHeading>
      <Stack direction={{ sm: 'row', xs: 'column' }} spacing={1} sx={{ alignItems: { sm: 'center', xs: 'flex-start' }, mb: 2 }}>
        <span>{t('waitlist.noSuitableTime')}</span>
        {role === 'patient' ? (
          <TextLink sx={{ mt: 0 }} to={routePaths.clientWaitlist}>{t('clientSpace.joinWaitlist')}</TextLink>
        ) : (
          <Button disabled={role === undefined} onClick={() => setWaitlistOpen(true)} sx={{ textTransform: 'none' }}
            variant="outlined">{t('clientSpace.joinWaitlist')}</Button>
        )}
      </Stack>
      <CustomBooking fallbackUrl={data?.bookingUrl} mode="initial" />
      <Dialog aria-labelledby="guest-waitlist-title" fullWidth maxWidth="sm" open={waitlistOpen}
        onClose={() => { if (!waitlist.isPending) setWaitlistOpen(false); }}>
        <DialogTitle id="guest-waitlist-title">{t('waitlist.firstAppointmentTitle')}</DialogTitle>
        <DialogContent dividers>
          {waitlist.isSuccess ? <Alert role="status" severity="success">{t('waitlist.guestSuccess')}</Alert> : (
            <WaitlistForm busy={waitlist.isPending} error={waitlist.error} formId={waitlistFormId}
              loadingOptions={loadingOptions} onSave={input => waitlist.mutate(input)} options={waitlistOptions.data} />
          )}
        </DialogContent>
        <DialogActions disableSpacing sx={{ gap: 1, px: { sm: 3, xs: 2 }, py: 1.5 }}>
          <Button disabled={waitlist.isPending} onClick={() => setWaitlistOpen(false)} sx={{ minHeight: 44, textTransform: 'none' }}>
            {t('waitlist.close')}
          </Button>
          {!waitlist.isSuccess && (
            <Button disabled={waitlist.isPending || loadingOptions} form={waitlistFormId}
              sx={{ minHeight: 44, textTransform: 'none' }} type="submit" variant="contained">
              {t(waitlist.isPending ? 'waitlist.saving' : 'waitlist.sendRequest')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </PortalPage>
  );
};
