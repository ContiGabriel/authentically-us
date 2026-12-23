import { practitionerPortal } from '../services/practitionerPortal';
import { useQuery } from '@tanstack/react-query';

export const workHoursKey = (id?: string) => ['practitioner-private', id, 'work-hours'] as const;
export const useWorkAttention = (id?: string) =>
  useQuery({
    enabled: Boolean(id),
    queryFn: ({ signal }) => practitionerPortal.workAttention(signal),
    queryKey: [...workHoursKey(id), 'attention'],
    refetchInterval: 60_000,
    retry: false,
    staleTime: 30_000,
  });
