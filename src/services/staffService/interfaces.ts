export type ContactMessage = {
  email: string;
  id: string;
  message: string;
  name: string;
  received: string;
};
export type HandledContactMessage = ContactMessage & { handled: string; handledBy: string | null };
export type HandledMessagesPage = { hasNext: boolean; messages: HandledContactMessage[] };
export type Dashboard = {
  bookingIssues: {
    appointment: string | null;
    id: string;
    patient: string | null;
    starts: string;
    state: string;
  }[];
  cliniko: string;
  messages: ContactMessage[];
  pendingCount: number;
};
export type StaffAction = { action: string; fields?: Record<string, FormDataEntryValue> };
