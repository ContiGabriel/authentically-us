import { request } from '../apiClient';
import type { PractitionerAction, PractitionerAppointments } from './interfaces';

const practitionerService = {
  changeAppointment: async (body: PractitionerAction) =>
    body.action === 'availability'
      ? request<{ slots: string[] }>('/api/practitioner', { body }).then(result => ({
          ...result,
          action: body.action,
          day: body.day,
        }))
      : request('/api/practitioner', { body }).then(() => ({ action: body.action })),
  getAppointments: (patient: string, page: number, signal?: AbortSignal) =>
    request<PractitionerAppointments>(
      '/api/practitioner?' + new URLSearchParams({ page: String(page), patient }),
      { signal },
    ),
};

export default practitionerService;
