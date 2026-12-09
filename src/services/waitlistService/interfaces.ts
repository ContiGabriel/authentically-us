export type WaitlistChoice = { id: string; name: string };
export type WaitlistOptions = { practitioners: WaitlistChoice[]; services: WaitlistChoice[] };
export type WaitlistPreferences = { days: number[]; notes: string; practitioners: string[]; service: string };
export type WaitlistDetails = Omit<WaitlistPreferences, 'practitioners' | 'service'> & {
  practitioners: WaitlistChoice[];
  service: WaitlistChoice | null;
};
export type WaitlistStatus = { details: WaitlistDetails | null; requestedAt: string | null };
export type PatientWaitlistChange = ({ action: 'join' } & WaitlistPreferences) | { action: 'withdraw' };
export type GuestWaitlistRequest = WaitlistPreferences & {
  email: string; firstName: string; lastName: string; privacy: boolean; website: string;
};
export type StaffWaitlistItem = { id: string; requested: string } & (
  { details: (WaitlistDetails & { revision: string }) | null; kind: 'patient' }
  | { details: WaitlistDetails & { email: string; firstName: string; lastName: string }; kind: 'guest' }
);
