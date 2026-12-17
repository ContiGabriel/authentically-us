import { setAccountCookie } from '../account-cookie.mjs';
import { limitAuthentication } from '../auth-guards.mjs';
import {
  enrollPractitioner,
  practitionerEnrollment,
  practitionerSession,
  renewPractitionerSession,
  resetPractitionerFactor,
} from '../practitioner-store.mjs';
import { readInput } from './read-input.mjs';
import QRCode from 'qrcode';

const withQrCode = async data => {
  const issuer = 'Authentically Us Practitioner';
  const label = encodeURIComponent(issuer + ':' + data.email);
  const params = new URLSearchParams({ issuer, secret: data.setupKey });
  const qrCode = await QRCode.toDataURL('otpauth://totp/' + label + '?' + params, {
    width: 240,
  });
  return { ...data, qrCode };
};

export const practitionerSessionRoute = async ({ local, origin, post, reply, req, res, token }) => {
  if (!post) return reply(200, { account: (await practitionerSession(token, local)) ?? null });
  const input = await readInput(req);
  if (input?.action === 'renew') {
    if (!(await renewPractitionerSession(token, local)))
      return reply(401, { error: 'Sign in to continue.' });
    setAccountCookie(res, token, origin, true, local);
    return reply(200, { ok: true });
  }
  if (
    !['enrollment', 'enroll', 'reset-password', 'factor-setup', 'reset-factor'].includes(
      input?.action,
    )
  )
    return reply(400, { error: 'Invalid sign-in request.' });
  const { retryAfter } = await limitAuthentication(
    req,
    'practitioner-' + input.action,
    String(input.token ?? ''),
  );
  if (retryAfter) {
    res.setHeader('Retry-After', retryAfter);
    return reply(429, { error: 'Too many attempts. Please wait and try again.' });
  }
  if (input.action === 'enrollment') {
    const data = await practitionerEnrollment(input.token);
    if (!data)
      return reply(400, {
        error:
          'This invitation has expired, been replaced, or already been used. Ask an admin for a new link.',
      });
    return reply(200, await withQrCode(data));
  }
  if (input.action === 'factor-setup' || input.action === 'reset-factor') {
    if (typeof input.password !== 'string' || !input.password || input.password.length > 128)
      return reply(400, { error: 'Enter your current password.' });
    const result = await resetPractitionerFactor(input, input.action === 'reset-factor');
    if (!result)
      return reply(400, {
        error: 'Check your password and reset link, or ask an admin for a new link.',
      });
    if (result === 'invalid-code')
      return reply(400, { error: 'Enter a fresh code from the new authenticator entry.' });
    return reply(200, result === 'saved' ? { ok: true } : await withQrCode(result));
  }
  if (
    typeof input.password !== 'string' ||
    input.password.length < 13 ||
    input.password.length > 128
  )
    return reply(400, { error: 'Enter a password between 13 and 128 characters.' });
  const reset = input.action === 'reset-password';
  const result = await enrollPractitioner(input, reset);
  if (result === 'invalid-invitation')
    return reply(400, {
      error: reset
        ? 'This reset link is no longer valid. Ask an admin for a new link.'
        : 'This invitation has expired, been replaced, or already been used. Ask an admin for a new link.',
    });
  if (result === 'invalid-code')
    return reply(400, {
      error: reset
        ? 'Use a fresh six-digit code from your existing practitioner authenticator entry.'
        : 'Use the current six-digit code from the new practitioner entry in your authenticator app.',
    });
  return reply(200, { ok: true });
};
