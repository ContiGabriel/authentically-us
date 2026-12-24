import { request } from '../apiClient';
import type { ContactReplyRecord, Dashboard, HandledMessagesPage, StaffAction } from './interfaces';

const staffService = {
  getAttention: (signal?: AbortSignal) =>
    request<Pick<Dashboard, 'pendingCount'>>('/api/staff?view=attention', { signal }),
  getCliniko: (signal?: AbortSignal) =>
    request<{ cliniko: string }>('/api/staff?view=cliniko', { signal }),
  getContactReplies: (id: string, signal?: AbortSignal) =>
    request<{ replies: ContactReplyRecord[] }>(
      `/api/staff?view=contact-replies&id=${encodeURIComponent(id)}`,
      { signal },
    ),
  getDashboard: (signal?: AbortSignal) => request<Dashboard>('/api/staff', { signal }),
  getHandledMessages: (page: number, signal?: AbortSignal) =>
    request<HandledMessagesPage>(`/api/staff?view=handled-messages&page=${page}`, { signal }),
  send: ({ action, fields }: StaffAction) =>
    request<{ ok: boolean }>('/api/staff', { body: { ...fields, action } }),
};

export default staffService;
