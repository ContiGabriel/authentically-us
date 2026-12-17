export type AccountChange = {
  action: 'login' | 'logout';
  fields?: Record<string, FormDataEntryValue>;
};
export type Role = 'admin' | 'practitioner' | 'student';
export type Session = { initials?: string; isAdmin?: boolean; role: null | Role };
