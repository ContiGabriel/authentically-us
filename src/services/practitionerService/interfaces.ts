export type PractitionerAction =
  | { action: 'availability'; day: string; id: string }
  | { action: 'cancel'; id: string }
  | { action: 'reschedule'; day: string; id: string; start: string };
export type PractitionerAppointment = {
  cancelled: boolean;
  end: string;
  id: string;
  patient: null | string;
  patientId?: string;
  start: string;
};
export type PractitionerAppointments = {
  appointments: PractitionerAppointment[];
  hasNext: boolean;
};
