import { readBusinessSettings } from './business-details.mjs';
import { contactEmail } from './contact-email-template.mjs';
import { contactSender, contactTransport } from './contact-mail.mjs';
import { database } from './database.mjs';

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
        from: contactSender,
        messageId: `<contact-${job.id}@authenticallyus.org>`,
        subject: 'Authentically Us – New enquiry',
        ...contactEmail({
          details,
          message: 'You have a new enquiry. Sign in to view it in Contact inbox.',
          signIn: new URL('/sign-in', process.env.PATIENT_PORTAL_ORIGIN).href,
        }),
        to: details.email,
      });
  }
  await db.execute('DELETE FROM contact_notifications WHERE id = ?', [job.id]);
};

export const startContactNotifications = () => {
  const run = async () => {
    try {
      await deliverContactNotification(contactTransport);
    } catch {
      console.error('Contact notification failed. Delivery will be retried.');
    } finally {
      setTimeout(run, 15_000).unref();
    }
  };
  void run();
};
