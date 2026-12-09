import { waitlistService } from '../services/waitlistService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const statusKey = ['private', 'patient', 'waitlist'] as const;

export const useWaitlistQuery = () => useQuery({
  queryFn: ({ signal }) => waitlistService.getStatus(signal),
  queryKey: statusKey,
  retry: false,
});

export const useWaitlistOptionsQuery = (patient: boolean, enabled = true) => useQuery({
  enabled,
  queryFn: ({ signal }) => waitlistService.getOptions(patient, signal),
  queryKey: patient ? [...statusKey, 'options'] : ['waitlist', 'initial-options'],
  retry: false,
  staleTime: 60_000,
});

export const useChangeWaitlistMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: waitlistService.change,
    onSuccess: async data => {
      await client.cancelQueries({ queryKey: statusKey });
      client.setQueryData(statusKey, data);
    },
  });
};

export const useGuestWaitlistMutation = () =>
  useMutation({ gcTime: 0, mutationFn: waitlistService.joinAsGuest });
