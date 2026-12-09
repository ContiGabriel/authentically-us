import type { StaffWaitlistItem } from '../waitlistService/interfaces';

export type Dashboard = {
  accounts: { disabled: number; email: string; patient: string }[];
  cliniko: string;
  messages: { email: string; id: string; message: string; name: string; received: string }[];
  newsletterSubscribers: number;
  practitioners: { email: string; id: string }[];
  requests: { appointment: string; patient: string; requested: string; starts: string }[];
  waitlist: StaffWaitlistItem[];
};
export type StaffAction = { action: string; fields?: Record<string, FormDataEntryValue> };
export type StaffPractitioner = { id: string; name: string };

