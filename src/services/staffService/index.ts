import { request } from '../apiClient';
import type { Dashboard, StaffAction } from './interfaces';

const staffService = {
  getAttention: (signal?: AbortSignal) =>
    request<Pick<Dashboard, 'pendingCount'>>('/api/staff?view=attention', { signal }),
  getDashboard: (signal?: AbortSignal) => request<Dashboard>('/api/staff', { signal }),
  send: ({ action, fields }: StaffAction) =>
    request<{ ok: boolean }>('/api/staff', { body: { ...fields, action } }),
};

export default staffService;
