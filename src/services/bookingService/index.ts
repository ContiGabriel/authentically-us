import { request } from '../apiClient';
import type {
  BookingConfirmation,
  BookingMode,
  BookingOptions,
  BookingSelection,
} from './interfaces';

const fallback = 'Online booking is unavailable.';
const bookingService = {
  confirm: (body: BookingConfirmation) =>
    request<{ start: string }>('/api/booking/confirm', { body, fallback }),
  getConfig: (signal?: AbortSignal) =>
    request<{ bookingUrl: string }>('/api/booking-config', { signal }),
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
