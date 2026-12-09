import practitionerService from '../services/practitionerService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const practitionerAppointmentsKey = ['private', 'practitioner', 'appointments'] as const;

export const usePractitionerAppointmentsQuery = (patient: string, page: number) =>
  useQuery({
    queryFn: ({ signal }) => practitionerService.getAppointments(patient, page, signal),
    queryKey: [...practitionerAppointmentsKey, patient, page],
    retry: false,
  });

export const usePractitionerActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: practitionerService.changeAppointment,
    onSuccess: result =>
      result.action === 'availability'
        ? undefined
        : client.invalidateQueries({ queryKey: practitionerAppointmentsKey }),
  });
};
