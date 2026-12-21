import { BookingReceipt } from '../components/booking/BookingReceipt';
import { useBookingReceipt } from '../components/booking/BookingReceiptContext';
import { routePaths } from '../routes/routePaths';
import { PortalPage } from '../theme/bookingStyles';
import { Navigate } from '@tanstack/react-router';
import { useEffect } from 'react';

export const BookingConfirmation = () => {
  const { receipt, setReceipt } = useBookingReceipt();
  useEffect(() => () => setReceipt(null), [setReceipt]);

  if (!receipt) return <Navigate replace to={routePaths.home} />;

  return (
    <PortalPage
      aria-labelledby="portal-title"
      sx={{
        '@media (max-width: 660px)': { paddingInline: '.7rem' },
        maxWidth: '76rem',
        pt: 'clamp(1.6rem, 3.4vw, 3.25rem)',
      }}
    >
      <BookingReceipt {...receipt} />
    </PortalPage>
  );
};
