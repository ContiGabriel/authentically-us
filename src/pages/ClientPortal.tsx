import { CustomBooking } from '../components/CustomBooking';
import { useBookingConfigQuery } from '../queries/bookingQueries';
import { PortalPage } from '../theme/bookingStyles';
import { PortalHeading } from '../theme/contentStyles';
import { useTranslation } from 'react-i18next';

export const ClientPortal = () => {
  const { t } = useTranslation();

  const { data } = useBookingConfigQuery();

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
        </div>
      </PortalHeading>
      <CustomBooking fallbackUrl={data?.bookingUrl} mode="initial" />
    </PortalPage>
  );
};
