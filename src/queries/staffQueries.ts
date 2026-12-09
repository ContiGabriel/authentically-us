import staffService from '../services/staffService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const dashboardKey = ['private', 'staff', 'dashboard'] as const;
const practitionersKey = ['private', 'staff', 'practitioners'] as const;

export const useStaffDashboardQuery = () =>
  useQuery({
    queryFn: ({ signal }) => staffService.getDashboard(signal),
    queryKey: dashboardKey,
    retry: false,
  });

export const useStaffPractitionersQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => staffService.getPractitioners(signal),
    queryKey: practitionersKey,
    retry: false,
  });

export const useStaffPractitionerEmailQuery = (id: string, enabled: boolean) =>
  useQuery({
    enabled: enabled && Boolean(id),
    queryFn: ({ signal }) => staffService.getPractitionerEmail(id, signal),
    queryKey: ['private', 'staff', 'practitioner-email', id],
    retry: false,
  });

export const useStaffActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    gcTime: 0,
    mutationFn: staffService.send,
    onSuccess: result =>
      result.invite ? undefined : client.invalidateQueries({ queryKey: dashboardKey }),
  });
};
