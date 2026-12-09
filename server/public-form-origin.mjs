export const isPublicFormOrigin = req => {
  const origin = URL.parse(req.headers.origin || '');
  if (!origin || !['http:', 'https:'].includes(origin.protocol)) return false;
  const configured = process.env.CONTACT_FORM_ORIGIN || process.env.PATIENT_PORTAL_ORIGIN;
  return configured ? origin.origin === configured : origin.host === req.headers.host;
};
