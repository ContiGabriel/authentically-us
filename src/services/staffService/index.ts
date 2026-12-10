import { request } from '../apiClient';
import type { Dashboard, StaffAction, StaffPractitioner } from './interfaces';

const staffService = {
  getDashboard: (signal?: AbortSignal) => request<Dashboard>('/api/staff', { signal }),
  getPractitionerEmail: (id: string, signal?: AbortSignal) =>
    request<{ email: string }>(
      '/api/staff?' + new URLSearchParams({ id, view: 'practitioner-email' }),
      { signal },
    ),
  getPractitioners: (signal?: AbortSignal) =>
    request<{ practitioners: StaffPractitioner[] }>('/api/staff?view=practitioners', { signal }),
  send: ({ action, fields }: StaffAction) =>
    request<{ email?: string; invite?: string; resetUrl?: string }>('/api/staff', { body: { ...fields, action } }),
};

export default staffService;
