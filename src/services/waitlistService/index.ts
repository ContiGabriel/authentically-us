import { request } from '../apiClient';
import type { GuestWaitlistRequest, WaitlistOptions } from './interfaces';

const guestPath = '/api/waitlist';

export const waitlistService = {
  getOptions: (signal?: AbortSignal) =>
    request<WaitlistOptions>(guestPath + '?view=options', { signal }),
  joinAsGuest: (body: GuestWaitlistRequest) => request<{ ok: true }>(guestPath, { body }),
};
