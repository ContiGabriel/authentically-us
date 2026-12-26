import { businessDetailLimits, defaultBusinessDetails } from '../src/services/businessDetails.ts';
import { database } from './database.mjs';

export const readBusinessSettings = async (connection = database()) => {
  const [[row]] = await connection.execute(
    'SELECT details, revision FROM business_configuration WHERE id=1',
  );
  const stored = typeof row?.details === 'string' ? JSON.parse(row.details) : row?.details;
  const { contactNotifications = false, ...details } = stored ?? {};
  return {
    contactNotifications: contactNotifications === true,
    details: {
      ...defaultBusinessDetails,
      ...details,
    },
    revision: row?.revision ?? 'default',
  };
};

export const readBusinessDetails = async () => {
  const { details, revision } = await readBusinessSettings();
  return { details, revision };
};

const validEmail = value => /^[a-z0-9.!$'+_~%-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value);
const validPhone = value =>
  /^\+?[\d\s().-]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ''));
const validLink = (value, hosts) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.port &&
      hosts.includes(url.hostname)
    );
  } catch {
    return false;
  }
};

export const validateBusinessDetails = input => {
  const details = {};
  for (const [key, limit] of Object.entries(businessDetailLimits)) {
    const optionalSocial = key === 'facebookUrl' || key === 'instagramUrl';
    const value = optionalSocial && input?.[key] === undefined ? '' : input?.[key];
    if (
      typeof value !== 'string' ||
      value.length > limit ||
      /[<>]/.test(value) ||
      Array.from(value).some(character => {
        const code = character.charCodeAt(0);
        return code === 127 || (code < 32 && ![9, 10, 13].includes(code));
      })
    )
      return null;
    if (key !== 'openingHours' && /[\r\n]/.test(value)) return null;
    details[key] = value.trim();
    if (!details[key] && !optionalSocial && !['openingHours', 'reviewUrl'].includes(key))
      return null;
  }
  if (
    !validEmail(details.email) ||
    !validEmail(details.accessibilityEmail) ||
    !validPhone(details.phone) ||
    !validPhone(details.accessibilityPhone) ||
    !/^[a-z0-9]{1,20}$/i.test(details.companyNumber) ||
    !validLink(details.facebookUrl, ['facebook.com', 'www.facebook.com', 'm.facebook.com']) ||
    !validLink(details.instagramUrl, ['instagram.com', 'www.instagram.com']) ||
    !validLink(details.reviewUrl, [
      'g.page',
      'maps.app.goo.gl',
      'www.google.com',
      'www.google.co.uk',
      'maps.google.com',
    ])
  )
    return null;
  return details;
};
