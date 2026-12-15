import { waitlistService } from '../services/waitlistService';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useWaitlistOptionsQuery = (enabled = true) => useQuery({
  enabled,
  queryFn: ({ signal }) => waitlistService.getOptions(signal),
  queryKey: ['waitlist', 'initial-options'],
  retry: false,
  staleTime: 60_000,
});

export const useGuestWaitlistMutation = () =>
  useMutation({ gcTime: 0, mutationFn: waitlistService.joinAsGuest });
