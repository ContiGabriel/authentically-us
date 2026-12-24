import { deliverContactNotification } from '../server/contact-notifications.mjs';
import { database } from '../server/database.mjs';
import { defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { expect, test, vi } from 'vitest';

vi.mock('../server/database.mjs', () => ({ database: vi.fn() }));
vi.mock('../server/business-details.mjs', () => ({
  readBusinessSettings: async () => ({
    contactNotifications: true,
    details: { ...defaultBusinessDetails, email: 'inbox@example.org' },
  }),
}));

test('sends a private notification to the current contact address', async () => {
  const execute = vi
    .fn()
    .mockResolvedValueOnce([[{ id: 'one' }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }])
    .mockResolvedValueOnce([[{ id: 'one' }]]);
  database.mockReturnValue({ execute });
  const sendMail = vi.fn();
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', 'https://example.org');
  try {
    await deliverContactNotification({ sendMail });
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'admin@authenticallyus.org',
        html: expect.stringContaining('https://example.org/sign-in'),
        text: expect.stringContaining('https://example.org/sign-in'),
        to: 'inbox@example.org',
      }),
    );
    expect(execute.mock.calls.at(-1)[0]).toMatch(/^DELETE/);
  } finally {
    vi.unstubAllEnvs();
  }
});

test('keeps the notification queued when the relay fails', async () => {
  const execute = vi
    .fn()
    .mockResolvedValueOnce([[{ id: 'one' }]])
    .mockResolvedValueOnce([{ affectedRows: 1 }])
    .mockResolvedValueOnce([[{ id: 'one' }]]);
  database.mockReturnValue({ execute });
  vi.stubEnv('PATIENT_PORTAL_ORIGIN', 'https://example.org');
  try {
    await expect(
      deliverContactNotification({
        sendMail: vi.fn().mockRejectedValue(new Error('Offline')),
      }),
    ).rejects.toThrow('Offline');
    expect(execute).toHaveBeenCalledTimes(3);
    expect(execute.mock.calls[1][1][0]).toBeGreaterThan(Date.now());
  } finally {
    vi.unstubAllEnvs();
  }
});
