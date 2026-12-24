import { contactTransport } from '../server/contact-mail.mjs';
import { sendContactReply, validReply } from '../server/contact-replies.mjs';
import { database, transaction } from '../server/database.mjs';
import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn(), transaction: vi.fn() }));
vi.mock('../server/contact-mail.mjs', () => ({
  contactSender: 'admin@authenticallyus.org',
  contactTransport: { sendMail: vi.fn() },
}));

const input = {
  id: 'message',
  requestId: 'ee662475-1970-44d0-8cb0-3d72260099a5',
  revision: 'assigned',
  subject: 'Your enquiry',
  text: 'Thanks for contacting us.',
};
const send = (changes = {}, owner = 'alice') =>
  sendContactReply({ ...input, ...changes }, owner, async () => true);
const events = [];
beforeEach(() => {
  events.length = 0;
  contactTransport.sendMail.mockReset().mockResolvedValue({ accepted: ['visitor@example.org'] });
  const execute = vi.fn(async (sql, params) => {
    if (sql.startsWith('SELECT details'))
      return [[{ details: { ...defaultBusinessDetails, phone: '01905 123456' } }]];
    if (sql.startsWith('SELECT email')) return [[{ email: 'visitor@example.org', handled: null }]];
    if (sql.startsWith('SELECT practitioner'))
      return [[{ practitioner: 'alice', revision: 'assigned' }]];
    if (sql.startsWith('SELECT action')) return [[events.at(-1)]];
    if (sql.startsWith('INSERT INTO portal_audit_events')) events.push({ action: params[1] });
    return [{ affectedRows: 1 }];
  });
  database.mockReturnValue({ execute });
  transaction.mockImplementation(callback => callback({ execute }));
});

test('uses the stored address and sends a repeated request only once', async () => {
  expect(await send({ to: 'another@example.org' })).toBe('saved');
  expect(await send()).toBe('saved');
  expect(contactTransport.sendMail).toHaveBeenCalledOnce();
  expect(contactTransport.sendMail).toHaveBeenCalledWith(
    expect.objectContaining({
      from: 'admin@authenticallyus.org',
      html: expect.stringContaining('01905 123456'),
      subject: input.subject,
      text: expect.stringContaining(input.text),
      to: { address: 'visitor@example.org', name: '' },
    }),
  );
  expect(events.at(-1).action).toBe('contact-reply-sent');
  const inserts = database().execute.mock.calls.filter(([sql]) =>
    sql.startsWith('INSERT INTO contact_replies'),
  );
  expect(inserts).toHaveLength(1);
  expect(inserts[0][1]).toEqual([
    input.requestId,
    input.id,
    'Administrator',
    input.subject,
    input.text,
    expect.any(String),
  ]);
});

test('rejects stale or unowned replies and invalid subjects', async () => {
  expect(await send({ revision: 'old' })).toBe('changed');
  expect(await send({}, 'bob')).toBe('changed');
  expect(validReply(input)).toBe(true);
  expect(validReply({ ...input, subject: 'Hello\nBcc: another@example.org' })).toBe(false);
  expect(validReply({ ...input, text: '  ' })).toBe(false);
  expect(contactTransport.sendMail).not.toHaveBeenCalled();
});

test('distinguishes a temporary relay refusal from an unconfirmed send', async () => {
  contactTransport.sendMail.mockRejectedValueOnce(
    Object.assign(new Error('Connection closed'), { command: 'EHLO', responseCode: 421 }),
  );
  expect(await send()).toBe('relay-temporary');
  expect(events.at(-1).action).toBe('contact-reply-failed');
  expect(await send()).toBe('failed');
  expect(contactTransport.sendMail).toHaveBeenCalledOnce();
});

test('does not resend after an uncertain SMTP result', async () => {
  contactTransport.sendMail.mockRejectedValueOnce(new Error('Disconnected'));
  expect(await send()).toBe('uncertain');
  expect(await send()).toBe('uncertain');
  expect(contactTransport.sendMail).toHaveBeenCalledOnce();
  expect(
    database().execute.mock.calls.some(([sql]) => sql.startsWith('INSERT INTO contact_replies')),
  ).toBe(false);
});
