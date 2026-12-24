const privatePath =
  /^\/(?:api|admin|practitioner|sign-in|book-a-discovery-call|booking-confirmation|client-portal)(?:\/|$)/;

const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self' https://member.psychologytoday.com/verified-seal.js https://www.psychologytoday.com/api/verified-seal/ https://d3mmydk2yvkj9n.cloudfront.net/prod/verified-seal/latest/verified-seal-cb.min.js",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' https://maps.google.com https://www.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

export const securityHeaders = (req, res) => {
  res.setHeader('Content-Security-Policy', contentSecurityPolicy);
  res.setHeader(
    'Permissions-Policy',
    'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  );
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.PATIENT_PORTAL_ORIGIN?.startsWith('https://')
  )
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  if (privatePath.test(req.url?.split('?')[0] || ''))
    res.setHeader('Cache-Control', 'private, no-store');
};

export const privatePage = path => privatePath.test(path);
