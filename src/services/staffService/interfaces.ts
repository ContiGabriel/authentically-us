export type Dashboard = {
  cliniko: string;
  messages: { email: string; id: string; message: string; name: string; received: string }[];
};
export type StaffAction = { action: string; fields?: Record<string, FormDataEntryValue> };
