export type AccountChange = {
  action: 'login' | 'logout';
  fields?: Record<string, FormDataEntryValue>;
};
export type Role = 'admin';
export type Session = { role: null | Role };
