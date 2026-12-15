import { request } from '../apiClient';
import type { Dashboard, StaffAction } from './interfaces';

const staffService = {
  getDashboard: (signal?: AbortSignal) => request<Dashboard>('/api/staff', { signal }),
  send: ({ action, fields }: StaffAction) =>
    request<{ ok: boolean }>('/api/staff', { body: { ...fields, action } }),
};

export default staffService;
