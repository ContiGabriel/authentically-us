import nodemailer from 'nodemailer';

export const contactSender = 'admin@authenticallyus.org';
export const contactTransport = nodemailer.createTransport({
  connectionTimeout: 15_000,
  greetingTimeout: 15_000,
  host: 'smtp-relay.gmail.com',
  // Identify the sending domain to Google during EHLO, regardless of the VPS hostname.
  name: 'authenticallyus.org',
  port: 587,
  requireTLS: true,
  socketTimeout: 30_000,
});
