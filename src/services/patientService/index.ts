import { request } from '../apiClient';
import type { Appointment, AppointmentChange, PatientAppointments } from './interfaces';
import type {
  ClientForm,
  ClientFormDetails,
  ClientFormSubmission,
  ClientInvoice,
  ClientProfile,
} from './spaceInterfaces';

const patientService = {
  changeAppointment: async (body: AppointmentChange) => {
    switch (body.action) {
      case 'confirm':
        return request<{ appointment: Appointment }>('/api/patient/reschedule', { body }).then(
          result => ({ ...result, action: 'confirm' as const }),
        );
      case 'request':
        return request('/api/patient/change-request', { body }).then(() => ({
          action: 'request' as const,
        }));
    }
  },
  getAppointments: (signal?: AbortSignal) =>
    request<PatientAppointments>('/api/patient/appointments', { signal }),
  getForm: (id: string, signal?: AbortSignal) =>
    request<ClientFormDetails>('/api/patient/space/forms/' + encodeURIComponent(id), { signal }),
  getForms: (signal?: AbortSignal) =>
    request<{ forms: ClientForm[] }>('/api/patient/space/forms', { signal }),
  getInvoices: (signal?: AbortSignal) =>
    request<{ invoices: ClientInvoice[] }>('/api/patient/space/invoices', { signal }),
  getProfile: (signal?: AbortSignal) =>
    request<ClientProfile>('/api/patient/space/profile', { signal }),
  getRescheduleTimes: async (
    appointmentId: string,
    originalStart: string,
    day: string,
    signal: AbortSignal,
  ) => {
    const result = await request<{ slots: string[] }>('/api/patient/reschedule', {
      body: { action: 'availability', appointmentId, day, originalStart },
      signal,
    });
    return result.slots;
  },
  submitForm: (id: string, body: ClientFormSubmission) =>
    request<{ completed: true }>('/api/patient/space/forms/' + encodeURIComponent(id), { body }),
};

export default patientService;
