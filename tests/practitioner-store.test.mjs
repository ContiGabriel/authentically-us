import { database, transaction } from '../server/database.mjs';
import {
  approveHours,
  removeHours,
  setPractitionerAdmin,
  setPractitionerDisabled,
  deletePractitionerAccount,
  issuePractitionerReset,
  practitionerSession,
  renewPractitionerSession,
} from '../server/practitioner-store.mjs';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn(), transaction: vi.fn() }));
const execute = vi.fn();
const authorise = vi.fn();
const id = '22';
const actor = 'practitioner:11';
const appointment = {
  activity: 'Counselling',
  id: '33',
  minutes: 50,
  starts: '2026-12-10T10:00:00Z',
};
const audits = () =>
  execute.mock.calls
    .filter(([sql]) => sql.includes('INSERT INTO portal_audit_events'))
    .map(([, fields]) => fields);

beforeEach(() => {
  execute.mockReset().mockResolvedValue([{ affectedRows: 1 }]);
  authorise.mockReset().mockResolvedValue(true);
  vi.mocked(database).mockReturnValue({ execute });
  vi.mocked(transaction).mockImplementation(action => action({ execute }));
});

test('denies every account and approval mutation when authorisation is lost', async () => {
  authorise.mockResolvedValue(false);
  expect(await setPractitionerAdmin(id, true, authorise, actor)).toBe('forbidden');
  expect(await setPractitionerDisabled(id, true, authorise, actor)).toBe('forbidden');
  expect(await deletePractitionerAccount(id, authorise, actor)).toBe('forbidden');
  expect(await issuePractitionerReset(id, authorise, false, actor)).toBe('forbidden');
  expect(await approveHours(id, appointment, actor, authorise)).toBe(false);
  expect(await removeHours(id, appointment.id, actor, authorise)).toBe(false);
  expect(execute).not.toHaveBeenCalled();
});

test.each([
  { active: 1, disabled: 0, role: 'student' },
  { active: 0, disabled: 0, role: 'practitioner' },
  { active: 1, disabled: 1, role: 'practitioner' },
])('rejects an ineligible administrator account %j', async account => {
  execute.mockResolvedValueOnce([[account]]);
  expect(await setPractitionerAdmin(id, true, authorise, actor)).toBe('ineligible');
  expect(execute).toHaveBeenCalledTimes(1);
});

test('grants and revokes administrator access with an audit record', async () => {
  const eligible = { active: 1, disabled: 0, role: 'practitioner' };
  execute.mockResolvedValueOnce([[eligible]]).mockResolvedValueOnce([[]]);
  expect(await setPractitionerAdmin(id, true, authorise, actor)).toBe('saved');
  expect(audits()).toContainEqual([actor, 'grant-admin', id, null]);
  execute.mockResolvedValueOnce([[eligible]]).mockResolvedValueOnce([[{ practitioner: id }]]);
  expect(await setPractitionerAdmin(id, false, authorise, actor)).toBe('saved');
  expect(audits()).toContainEqual([actor, 'revoke-admin', id, null]);
});

test('revokes sessions and audits suspension, then restores access without restoring sessions', async () => {
  execute.mockResolvedValueOnce([[{ disabled: 0 }]]);
  expect(await setPractitionerDisabled(id, true, authorise, actor)).toBe('saved');
  expect(execute.mock.calls).toContainEqual([
    expect.stringContaining('DELETE FROM practitioner_portal_sessions'),
    [id],
  ]);
  expect(audits()).toContainEqual([actor, 'suspend-account', id, null]);
  execute.mockClear().mockResolvedValueOnce([[{ disabled: 1 }]]);
  expect(await setPractitionerDisabled(id, false, authorise, actor)).toBe('saved');
  expect(
    execute.mock.calls.some(([sql]) => sql.includes('DELETE FROM practitioner_portal_sessions')),
  ).toBe(false);
  expect(audits()).toContainEqual([actor, 'restore-account', id, null]);
});

test('deletes associated permissions, sessions and factor records, and audits account deletion', async () => {
  expect(await deletePractitionerAccount(id, authorise, actor)).toBe('saved');
  for (const table of ['practitioner_admin_access', 'practitioner_portal_sessions', 'auth_factors'])
    expect(execute.mock.calls).toContainEqual([
      expect.stringContaining('DELETE FROM ' + table),
      expect.any(Array),
    ]);
  expect(audits()).toContainEqual([actor, 'delete-account', id, null]);
});

test('inserts contact minutes once, audits the approval and handles duplicate retries safely', async () => {
  expect(await approveHours(id, appointment, actor, authorise)).toBe(true);
  expect(execute.mock.calls[0][1].slice(0, 5)).toEqual([
    appointment.id,
    id,
    appointment.starts,
    appointment.activity,
    50,
  ]);
  expect(audits()).toEqual([[actor, 'approve-placement-hours', id, appointment.id]]);
  execute.mockRejectedValueOnce(Object.assign(new Error(), { code: 'ER_DUP_ENTRY' }));
  expect(await approveHours(id, appointment, actor, authorise)).toBe(true);
  expect(audits()).toHaveLength(1);
  execute.mockRejectedValueOnce(new Error('database unavailable'));
  await expect(approveHours(id, appointment, actor, authorise)).rejects.toThrow(
    'database unavailable',
  );
});

test('removes only the specific student approval and audits actual changes', async () => {
  expect(await removeHours(id, appointment.id, actor, authorise)).toBe(true);
  expect(execute.mock.calls[0][1]).toEqual([id, appointment.id]);
  expect(audits()).toEqual([[actor, 'remove-placement-approval', id, appointment.id]]);
  execute.mockResolvedValueOnce([{ affectedRows: 0 }]);
  expect(await removeHours(id, appointment.id, actor, authorise)).toBe(true);
  expect(audits()).toHaveLength(1);
});

test('rejects malformed sessions and uses expiry and suspension filters for renewal', async () => {
  expect(await practitionerSession('malformed')).toBeNull();
  expect(await renewPractitionerSession('malformed', false)).toBe(false);
  expect(execute).not.toHaveBeenCalled();
  expect(await renewPractitionerSession('a'.repeat(64), false)).toBe(true);
  expect(execute.mock.calls[0][0]).toContain('a.disabled=FALSE');
  execute.mockResolvedValueOnce([{ affectedRows: 0 }]);
  expect(await renewPractitionerSession('a'.repeat(64), false)).toBe(false);
});
