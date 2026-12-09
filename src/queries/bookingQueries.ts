import bookingService from '../services/bookingService';
import { patientAppointmentsKey } from './patientQueries';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookingMode, BookingSelection } from '../services/bookingService/interfaces';

const bookingKey = (mode: BookingMode) =>
  mode === 'followup' ? (['private', 'booking', mode] as const) : (['booking', mode] as const);

export const useBookingConfigQuery = () =>
  useQuery({
    queryFn: ({ signal }) => bookingService.getConfig(signal),
    queryKey: ['booking', 'config'],
    retry: false,
  });

export const useBookingOptionsQuery = (mode: BookingMode) =>
  useQuery({
    queryFn: ({ signal }) => bookingService.getOptions(mode, signal),
    queryKey: [...bookingKey(mode), 'options'],
    retry: false,
  });

const bookingTimesOptions = (selection: BookingSelection) =>
  queryOptions({
    queryFn: ({ signal }) => bookingService.getTimes(selection, signal),
    queryKey: [...bookingKey(selection.mode), 'times', selection],
    retry: false,
  });

export const useFindBookingTimes = () => {
  const client = useQueryClient();
  return (selection: BookingSelection) => client.fetchQuery(bookingTimesOptions(selection));
};

export const useConfirmBookingMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: bookingService.confirm,
    onSuccess: () => void client.invalidateQueries({ queryKey: patientAppointmentsKey }),
  });
};
