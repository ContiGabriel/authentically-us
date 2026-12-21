import { createContext, use } from 'react';
import type { BookingReceiptDetails } from './BookingReceipt';
import type { Dispatch, SetStateAction } from 'react';

export const BookingReceiptContext = createContext<{
  receipt: BookingReceiptDetails | null;
  setReceipt: Dispatch<SetStateAction<BookingReceiptDetails | null>>;
} | null>(null);

export const useBookingReceipt = () => {
  const context = use(BookingReceiptContext);
  if (!context) throw new Error('Booking receipt provider is missing.');
  return context;
};
