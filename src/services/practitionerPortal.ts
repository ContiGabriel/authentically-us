import { request } from './apiClient';

export type Practitioner = {
  id: string;
  isAdmin?: number;
  name: string;
  placementStart: string | null;
  role: 'practitioner' | 'student';
  targetMinutes: number | null;
};
export type PractitionerAccount = Practitioner & {
  active: number;
  disabled: number;
  email: string;
};
export type PlacementStudent = Pick<
  PractitionerAccount,
  'active' | 'disabled' | 'id' | 'name' | 'placementStart' | 'targetMinutes'
> & {
  approvedMinutes: number;
};
export type HoursRow = {
  activity: string;
  adminMinutes: number;
  appointment: string;
  contactMinutes: number;
  minutes: number;
  starts: string;
};
export type ReportRange = { from: string; to: string };
export type Candidate = Pick<HoursRow, 'activity' | 'minutes' | 'starts'> & { id: string };
export type WorkDay = {
  adminMinutes: number;
  contactMinutes: number;
  date: string;
  discoveryCalls?: number;
  sessions: number;
};
export type SupervisionAppointment = {
  attendedAt: string | null;
  changes: { changedAt: string; from: string; to: string }[];
  contact: string | null;
  durationMinutes: number | null;
  id: string;
  starts: string;
  supervisor: string;
  telephone: string | null;
};

const portal = '/api/practitioner';
const admin = '/api/admin/practitioners';
const placementReview = '/api/placement-review';
const search = (params: Record<string, string>) => '?' + new URLSearchParams(params);
export const practitionerPortal = {
  accounts: () => request<{ accounts: PractitionerAccount[]; ownAccountId: string | null }>(admin),
  appointments: (page: number) =>
    request<{
      hasNext: boolean;
      rows: {
        business: string | null;
        discovery?: boolean;
        ends: string;
        id: string;
        patient?: string;
        starts: string;
      }[];
    }>(portal + '/appointments' + search({ page: String(page) })),
  changeSession: (body: object) => request<{ ok: true }>(portal + '/session', { body }),
  enrollment: (token: string) =>
    request<{ email: string; qrCode: string; setupKey: string }>(portal + '/session', {
      body: { action: 'enrollment', token },
    }),
  factorSetup: (token: string, password: FormDataEntryValue | null) =>
    request<{ email: string; qrCode: string; setupKey: string }>(portal + '/session', {
      body: { action: 'factor-setup', password, token },
    }),
  hours: (range: ReportRange) =>
    request<{ minutes: number; rows: HoursRow[]; totalMinutes: number }>(
      portal + '/hours' + search(range),
    ),
  invitationEmail: (id: string, signal?: AbortSignal) =>
    request<{ email: string | null }>(admin + search({ id, view: 'cliniko-email' }), { signal }),
  issueReset: (id: string, authenticator: boolean) =>
    request<{ resetLink: string }>(admin, {
      body: { action: authenticator ? 'issue-authenticator-reset' : 'issue-password-reset', id },
    }),
  options: () =>
    request<{ options: { id: string; name: string }[] }>(admin + search({ view: 'cliniko' })),
  pdf: (range: ReportRange) => portal + '/hours' + search({ ...range, format: 'pdf' }),
  placementOverview: () =>
    request<{ students: PlacementStudent[] }>(
      placementReview + search({ view: 'placement-overview' }),
    ),
  placementTasks: (range: ReportRange) =>
    request<{ studentCount: number; studentIds: string[] }>(
      placementReview + search({ ...range, view: 'placement-tasks' }),
    ),
  review: (id: string, range: ReportRange, page: number) =>
    request<{
      candidates: Candidate[];
      hasNext: boolean;
      minutes: number;
      rows: HoursRow[];
    }>(placementReview + search({ ...range, id, page: String(page), view: 'hours' })),
  session: () => request<{ account: Practitioner | null }>(portal + '/session'),
  supervision: () => request<{ rows: SupervisionAppointment[] }>(portal + '/supervision'),
  supervisionCsv: portal + '/supervision?format=csv',
  update: (body: object) => request<{ invite?: string; ok?: true }>(admin, { body }),
  updatePlacement: (body: object) => request<{ ok: true }>(placementReview, { body }),
  updateSupervision: (body: object) => request<{ ok: true }>(portal + '/supervision', { body }),
  workHours: (range: ReportRange) =>
    request<{ rows: WorkDay[] }>(portal + '/work-hours' + search(range)),
};
