export type HelpRole = 'student' | 'practitioner' | 'practitionerAdmin' | 'admin';
export type HelpCategory = 'account' | 'practice' | 'management' | 'settings';
export type HelpIssue = {
  id: string;
  keywords?: string;
  steps: readonly string[];
  title: string;
};
export type HelpTopic = {
  category: HelpCategory;
  id: string;
  issues?: readonly HelpIssue[];
  keywords?: string;
  note?: string;
  roles: readonly HelpRole[];
  steps: readonly string[];
  summary: string;
  title: string;
};

export const everyone: readonly HelpRole[] = [
  'student',
  'practitioner',
  'practitionerAdmin',
  'admin',
];
export const practitioners: readonly HelpRole[] = ['practitioner', 'practitionerAdmin'];
export const administrators: readonly HelpRole[] = ['admin', 'practitionerAdmin'];
export const reviewers: readonly HelpRole[] = ['practitioner', 'practitionerAdmin', 'admin'];
