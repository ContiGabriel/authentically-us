import { CustomBooking } from '../components/CustomBooking';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { PortalPage } from '../theme/bookingStyles';
import { PortalHeading } from '../theme/contentStyles';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export const DiscoveryCall = () => {
  const { t } = useTranslation();

  const { data, isPending } = useBookingConfigQuery();
  const [booked, setBooked] = useState(false);

  return (
    <PortalPage
      aria-labelledby="portal-title"
      sx={{
        '@media (max-width: 660px)': { paddingInline: '.7rem' },
        maxWidth: '76rem',
        pt: 'clamp(1.6rem, 3.4vw, 3.25rem)',
      }}
    >
      {!booked && (
        <PortalHeading>
          <div>
            <h1 id="portal-title">{t('siteLayout.bookADiscoveryCall')}</h1>
            <p>{t('discoveryCall.chooseAnAvailableTimeForYour')}</p>
          </div>
        </PortalHeading>
      )}
      {data?.bookingEnabled ? (
        <CustomBooking mode="initial" onBooked={() => setBooked(true)} />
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
