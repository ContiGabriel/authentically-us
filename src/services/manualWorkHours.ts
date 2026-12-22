export const manualWorkActivities = [
  'Client contact',
  'Discovery call',
  'Administration',
  'Supervision',
  'Training / CPD',
  'Team meeting',
  'Practice management',
  'Other work',
] as const;

export type ManualWorkActivity = (typeof manualWorkActivities)[number];

export const isManualWorkId = (id: string) => /^m[a-f0-9]{19}$/.test(id);
