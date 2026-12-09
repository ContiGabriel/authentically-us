export type Appointment = { changeRequested?: boolean; end: string; id: string; start: string };
export type AppointmentChange = {
  action: 'confirm' | 'request';
  appointmentId: string;
  day: string;
  originalStart: string;
  start: string;
};
export type PatientAppointments = { appointments: Appointment[]; followupUrl?: null | string };
