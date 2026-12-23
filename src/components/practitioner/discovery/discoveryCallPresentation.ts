import type { DiscoveryCall } from '../../../services/discoveryCalls';

export const discoveryDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'full',
  timeZone: 'Europe/London',
});
export const discoveryDateTime = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/London',
});
export const discoveryTime = new Intl.DateTimeFormat('en-GB', {
  timeStyle: 'short',
  timeZone: 'Europe/London',
});

export const discoveryStatuses = {
  attended: 'Attended',
  'awaiting-attendance': 'Awaiting attendance',
  cancelled: 'Cancelled',
  'did-not-attend': 'Did not attend',
  upcoming: 'Upcoming',
} as const;

export const discoveryStatusColour = (status: DiscoveryCall['status']) =>
  status === 'attended' ? 'success' : status === 'awaiting-attendance' ? 'warning' : 'default';

export const discoveryAssignee = (row: DiscoveryCall, accountId: string) => {
  const name = row.practitionerName ?? (row.practitioner ? 'Assigned practitioner' : 'Unassigned');
  return row.practitioner === accountId ? `${name} (you)` : name;
};
