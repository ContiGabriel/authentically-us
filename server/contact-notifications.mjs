import { readBusinessSettings } from './business-details.mjs';
import { database } from './database.mjs';
import nodemailer from 'nodemailer';

const sender = 'admin@authenticallyus.org';
const retryDelay = 5 * 60_000;

export const deliverContactNotification = async transport => {
  const db = database();
  const now = Date.now();
  const [[job]] = await db.execute(
    'SELECT id FROM contact_notifications WHERE due <= ? ORDER BY due LIMIT 1',
    [now],
  );
  if (!job) return;
  // Claim the notification before sending. A restart leaves it eligible for retry.
  const [claim] = await db.execute(
    'UPDATE contact_notifications SET due = ? WHERE id = ? AND due <= ?',
    [now + retryDelay, job.id, now],
  );
  if (!claim.affectedRows) return;
  const [[pending]] = await db.execute(
    'SELECT id FROM contact_messages WHERE id = ? AND handled IS NULL',
    [job.id],
  );
  if (pending) {
    const { contactNotifications, details } = await readBusinessSettings();
    if (contactNotifications)
      await transport.sendMail({
        from: sender,
        messageId: `<contact-${job.id}@authenticallyus.org>`,
        subject: 'Authentically Us – New enquiry',
        text: `You have a new enquiry. Sign in to view it in Contact inbox.\n\n${new URL('/sign-in', process.env.PATIENT_PORTAL_ORIGIN)}`,
        to: details.email,
      });
  }
  await db.execute('DELETE FROM contact_notifications WHERE id = ?', [job.id]);
};

export const startContactNotifications = () => {
  const transport = nodemailer.createTransport({
    connectionTimeout: 15_000,
    host: 'smtp-relay.gmail.com',
    port: 587,
    requireTLS: true,
    socketTimeout: 30_000,
  });
  const run = async () => {
    try {
      await deliverContactNotification(transport);
    } catch {
      console.error('Contact notification failed. Delivery will be retried.');
    } finally {
      setTimeout(run, 15_000).unref();
    }
  };
  void run();
};
