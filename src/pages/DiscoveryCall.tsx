import { useBookingReceipt } from '../components/booking/BookingReceiptContext';
import { CustomBooking } from '../components/CustomBooking';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { routePaths } from '../routes/routePaths';
import { PortalPage } from '../theme/bookingStyles';
import { PortalHeading } from '../theme/contentStyles';
import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { BookingReceiptDetails } from '../components/booking/BookingReceipt';

export const DiscoveryCall = () => {
  const { t } = useTranslation();

  const { data, isPending } = useBookingConfigQuery();
  const router = useRouter();
  const { setReceipt } = useBookingReceipt();
  const showReceipt = async (receipt: BookingReceiptDetails) => {
    if (router.state.location.pathname.replace(/\/$/, '') !== routePaths.discoveryCall) return;
    setReceipt(receipt);
    await router.navigate({ replace: true, to: routePaths.home });
    await router.navigate({ to: routePaths.bookingConfirmation });
  };

  return (
    <PortalPage
      aria-labelledby="portal-title"
      sx={{
        '@media (max-width: 660px)': { paddingInline: '.7rem' },
        maxWidth: '76rem',
        pt: 'clamp(1.6rem, 3.4vw, 3.25rem)',
      }}
    >
      <PortalHeading>
        <div>
          <h1 id="portal-title">{t('siteLayout.bookADiscoveryCall')}</h1>
          <p>{t('discoveryCall.chooseAnAvailableTimeForYour')}</p>
        </div>
      </PortalHeading>
      {data?.bookingEnabled ? (
        <CustomBooking mode="initial" onBooked={receipt => void showReceipt(receipt)} />
      ) : (
        <p>
          {isPending
            ? 'Checking availability…'
            : 'Online discovery call booking is currently unavailable. Please contact us.'}
        </p>
      )}
    </PortalPage>
  );
};
