import staffService from '../services/staffService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { StaffPractitioner } from '../services/staffService/interfaces';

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
    onSuccess: async (result, input) => {
      if (result.invite || result.resetUrl) return;
      if (input.action === 'add-practitioner') {
        const id = input.fields?.id;
        await client.cancelQueries({ queryKey: practitionersKey });
        client.setQueryData<{ practitioners: StaffPractitioner[] }>(practitionersKey, previous =>
          previous && { practitioners: previous.practitioners.filter(person => person.id !== id) },
        );
      }
      await client.invalidateQueries({ queryKey: dashboardKey });
    },
  });
};
