import { request } from '../apiClient';
import type {
  BookingConfirmation,
  BookingMode,
  BookingOptions,
  BookingSelection,
} from './interfaces';

const fallback = 'Online booking is unavailable.';
export type BookingResult = {
  reference: string;
  replacementNeedsAttention?: boolean;
  rescheduled?: boolean;
  start: string;
};
const bookingService = {
  confirm: (body: BookingConfirmation) =>
    request<BookingResult>('/api/booking/confirm', {
      body,
      fallback,
    }),
  getConfig: (signal?: AbortSignal) =>
    request<{
      bookingEnabled: boolean;
      configured: boolean;
    }>('/api/booking-config', { signal }),
  getDates: (month: string, signal?: AbortSignal) =>
    request<{ dates: string[] }>(
      '/api/booking/dates?' + new URLSearchParams({ mode: 'initial', month }),
      {
        fallback,
        signal,
      },
    ),
  getOptions: (mode: BookingMode, signal?: AbortSignal) =>
    request<BookingOptions>('/api/booking/options?' + new URLSearchParams({ mode }), {
      fallback,
      signal,
    }),
  getTimes: (selection: BookingSelection, signal?: AbortSignal) =>
    request<{ slots: string[] }>('/api/booking/times?' + new URLSearchParams(selection), {
      fallback,
      signal,
    }),
};

export default bookingService;
