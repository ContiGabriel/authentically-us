import patientService from '../services/patientService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Appointment, PatientAppointments } from '../services/patientService/interfaces';

export const patientAppointmentsKey = ['private', 'patient', 'appointments'] as const;

export const usePatientAppointmentsQuery = (enabled = true) =>
  useQuery({
    enabled,
    queryFn: ({ signal }) => patientService.getAppointments(signal),
    queryKey: patientAppointmentsKey,
    retry: false,
  });

export const useRescheduleTimesQuery = ({ id, start }: Appointment, day: string) =>
  useQuery({
    enabled: Boolean(day),
    queryFn: ({ signal }) => patientService.getRescheduleTimes(id, start, day, signal),
    queryKey: ['private', 'patient', 'reschedule', id, start, day],
    retry: false,
  });

export const useChangeAppointmentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: patientService.changeAppointment,
    onSuccess: async (result, input) => {
      await client.cancelQueries({ queryKey: patientAppointmentsKey });
      client.setQueryData<PatientAppointments>(patientAppointmentsKey, previous => {
        if (!previous) return previous;
        const appointments = previous.appointments.map(row => {
          if (row.id !== input.appointmentId) return row;
          return result.action === 'confirm'
            ? result.appointment
            : { ...row, changeRequested: true };
        });
        return {
          ...previous,
          appointments: appointments.sort((a, b) => Date.parse(a.start) - Date.parse(b.start)),
        };
      });
    },
  });
};
