export type ContactReplyRecord = {
  body: string;
  id: string;
  sender: string;
  sent: string;
  subject: string;
};
export type ContactMessage = {
  assignee: string | null;
  assigneeName: string | null;
  email: string;
  id: string;
  message: string;
  name: string;
  received: string;
  repliedAt?: string | null;
  revision: string | null;
};
export type HandledContactMessage = Omit<ContactMessage, 'assignee' | 'revision'> & {
  handled: string;
  handledBy: string | null;
};
export type HandledMessagesPage = { hasNext: boolean; messages: HandledContactMessage[] };
export type Dashboard = {
  accountId: string;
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
  practitioners: { id: string; name: string }[];
};
export type StaffAction = { action: string; fields?: Record<string, FormDataEntryValue> };
export type ContactActions = Pick<Dashboard, 'accountId' | 'practitioners'> & {
  send: (request: StaffAction) => void;
};
