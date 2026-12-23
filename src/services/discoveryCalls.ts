import { request } from './apiClient';

export type DiscoveryCall = {
  adminMinutes: number;
  contactMinutes: number;
  ends: string;
  id: string;
  legacyAssignment: string | null;
  legacyPractitioner: string | null;
  patient: string;
  practitioner: string | null;
  practitionerName: string | null;
  revision: string;
  starts: string;
  status: 'upcoming' | 'attended' | 'awaiting-attendance' | 'cancelled' | 'did-not-attend';
};

export type DiscoveryPractitioner = { id: string; name: string };
export type DiscoveryPeriod = 'upcoming' | 'history';
const url = '/api/practitioner/discovery-calls';

export const discoveryCalls = {
  assign: (row: DiscoveryCall, practitioner: string | null) =>
    request<{ ok: true; warning?: string }>(url, {
      body: { action: 'assign', id: row.id, practitioner, revision: row.revision },
    }),
  attention: (signal?: AbortSignal) =>
    request<{ count: number }>(url + '?view=attention', { signal }),
  details: (id: string, signal?: AbortSignal) =>
    request<{ notes: string; phones: { number: string; type: string }[] }>(
      url + '?' + new URLSearchParams({ id }),
      { signal },
    ),
  list: (view: DiscoveryPeriod, page: number, signal?: AbortSignal, showCancelled = true) =>
    request<{
      configured: boolean;
      hasNext: boolean;
      practitioners: DiscoveryPractitioner[];
      rows: DiscoveryCall[];
    }>(
      url +
        '?' +
        new URLSearchParams({ page: String(page), showCancelled: String(showCancelled), view }),
      { signal },
    ),
};
