import staffService from '../services/staffService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const dashboardKey = ['private', 'staff', 'dashboard'] as const;

export const useStaffDashboardQuery = () =>
  useQuery({
    queryFn: ({ signal }) => staffService.getDashboard(signal),
    queryKey: dashboardKey,
    refetchInterval: 60_000,
    retry: false,
  });

export const useInboxTaskCount = (enabled: boolean) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => staffService.getAttention(signal),
    queryKey: [...dashboardKey, 'attention'],
    refetchInterval: 60_000,
    retry: false,
  });

export const useStaffActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: staffService.send,
    onSuccess: () => client.invalidateQueries({ queryKey: dashboardKey }),
  });
};
