import { request } from '../apiClient';
import type { AccountChange, Session } from './interfaces';

const accountService = {
  changeSession: async ({ action, fields }: AccountChange): Promise<Session> => {
    return request<Session>('/api/session', { body: { ...fields, action } });
  },
  getSession: (signal?: AbortSignal) => request<Session>('/api/session', { signal }),
};

export default accountService;
