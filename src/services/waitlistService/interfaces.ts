export type WaitlistChoice = { id: string; name: string };
export type WaitlistOptions = { practitioners: WaitlistChoice[]; services: WaitlistChoice[] };
export type WaitlistPreferences = {
  days: number[];
  notes: string;
  practitioners: string[];
  service: string;
};
export type WaitlistDetails = Omit<WaitlistPreferences, 'practitioners' | 'service'> & {
  practitioners: WaitlistChoice[];
  service: WaitlistChoice | null;
};
export type GuestWaitlistRequest = WaitlistPreferences & {
  email: string;
  firstName: string;
  lastName: string;
  privacy: boolean;
  website: string;
};
export type StaffWaitlistItem = {
  details: WaitlistDetails & { email: string; firstName: string; lastName: string };
  id: string;
  kind: 'guest';
  requested: string;
};
