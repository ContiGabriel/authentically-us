import { request } from '../apiClient';
import type { GuestWaitlistRequest, PatientWaitlistChange, WaitlistOptions, WaitlistStatus } from './interfaces';

const patientPath = '/api/patient/space/waitlist';
const guestPath = '/api/waitlist';

export const waitlistService = {
  change: (body: PatientWaitlistChange) => request<WaitlistStatus>(patientPath, { body }),
  getOptions: (patient: boolean, signal?: AbortSignal) =>
    request<WaitlistOptions>((patient ? patientPath : guestPath) + '?view=options', { signal }),
  getStatus: (signal?: AbortSignal) => request<WaitlistStatus>(patientPath, { signal }),
  joinAsGuest: (body: GuestWaitlistRequest) => request<{ ok: true }>(guestPath, { body }),
};
