import type { StaffWaitlistItem } from '../waitlistService/interfaces';

export type Dashboard = {
  cliniko: string;
  messages: { email: string; id: string; message: string; name: string; received: string }[];
  newsletterSubscribers: number;
  waitlist: StaffWaitlistItem[];
};
export type StaffAction = { action: string; fields?: Record<string, FormDataEntryValue> };

