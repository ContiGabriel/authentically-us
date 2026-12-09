export type AccountChange = {
  action: 'login' | 'logout' | 'register';
  fields?: Record<string, FormDataEntryValue>;
};
export type Role = 'admin' | 'patient' | 'practitioner';
export type Session = { role: null | Role };
