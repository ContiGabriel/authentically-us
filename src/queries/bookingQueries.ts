import bookingService from '../services/bookingService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookingMode, BookingSelection } from '../services/bookingService/interfaces';

const bookingKey = (mode: BookingMode) => ['booking', mode] as const;

export const useBookingDatesQuery = (month: string) =>
  useQuery({
    queryFn: ({ signal }) => bookingService.getDates(month, signal),
    queryKey: [...bookingKey('initial'), 'dates', month],
    retry: false,
    staleTime: 30_000,
  });

export const useBookingConfigQuery = () =>
  useQuery({
    queryFn: ({ signal }) => bookingService.getConfig(signal),
    queryKey: ['booking', 'config'],
    refetchInterval: 60_000,
    retry: false,
    staleTime: 30_000,
  });

export const useBookingOptionsQuery = (mode: BookingMode) =>
  useQuery({
    queryFn: ({ signal }) => bookingService.getOptions(mode, signal),
    queryKey: [...bookingKey(mode), 'options'],
    retry: false,
  });

export const useBookingTimesQuery = (selection: BookingSelection | null) =>
  useQuery({
    enabled: Boolean(selection),
    queryFn: ({ signal }) => {
      if (!selection) throw new Error('Choose a date.');
      return bookingService.getTimes(selection, signal);
    },
    queryKey: [...bookingKey('initial'), 'times', selection],
    retry: false,
  });

export const useConfirmBookingMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: bookingService.confirm,
    onSuccess: () => client.invalidateQueries({ queryKey: bookingKey('initial') }),
  });
};
