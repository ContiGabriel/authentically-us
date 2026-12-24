import { updateContact } from '../server/contact-assignments.mjs';
import { transaction } from '../server/database.mjs';
import { expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ transaction: vi.fn() }));

test('only the current owner can finish an enquiry and stale assignments are rejected', async () => {
  const message = { handled: null };
  let assignment;
  const execute = vi.fn(async (sql, params) => {
    if (sql.startsWith('SELECT handled')) return [[message]];
    if (sql.startsWith('SELECT practitioner')) return [[assignment]];
    if (sql.startsWith('SELECT id')) return [params[0] === 'student' ? [] : [{ id: params[0] }]];
    if (sql.startsWith('INSERT INTO contact_assignments')) {
      assignment = { practitioner: params[1], revision: params[2] };
    }
    if (sql.startsWith('UPDATE contact_messages')) message.handled = params[0];
    return [{ affectedRows: 1 }];
  });
  transaction.mockImplementation(callback => callback({ execute }));
  const change = (action, account, revision, practitioner) =>
    updateContact({ action, id: 'message', practitioner, revision }, account, async () => true);
  expect(await change('handle-message', 'a', '')).toBe('owner');
  expect(await change('claim-message', 'a', '')).toBe('saved');
  const first = assignment.revision;
  expect(await change('claim-message', 'b', '')).toBe('changed');
  expect(await change('assign-message', 'a', first, 'student')).toBe('unavailable');
  expect(await change('assign-message', 'a', first, 'b')).toBe('saved');
  expect(await change('handle-message', 'a', first)).toBe('changed');
  expect(await change('handle-message', 'a', assignment.revision)).toBe('owner');
  expect(await change('unassign-message', 'b', assignment.revision)).toBe('saved');
  expect(assignment.practitioner).toBeNull();
  expect(await change('claim-message', 'b', assignment.revision)).toBe('saved');
  expect(await change('handle-message', 'b', assignment.revision)).toBe('saved');
  expect(await change('unassign-message', 'b', assignment.revision)).toBe('changed');
  expect(message.handled).toBeTruthy();
});
