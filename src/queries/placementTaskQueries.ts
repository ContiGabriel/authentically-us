import { recentRange } from '../components/placement/hours';
import { practitionerPortal } from '../services/practitionerPortal';
import { useQuery } from '@tanstack/react-query';

export const usePlacementTasks = (enabled: boolean) => {
  const range = recentRange();
  return useQuery({
    enabled,
    queryFn: () => practitionerPortal.placementTasks(range),
    queryKey: ['private', 'placement-overview', 'tasks', range],
    refetchInterval: 120_000,
    retry: false,
    staleTime: 60_000,
  });
};
