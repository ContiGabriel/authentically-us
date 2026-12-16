export const accountLifetime = 3600;

export const accountToken = (req, practitioner = false) =>
  req.headers.cookie?.match(practitioner
    ? /(?:^|;\s*)au_practitioner=([a-f0-9]{64})(?:;|$)/
    : /(?:^|;\s*)au_account=([a-f0-9]{64})(?:;|$)/)?.[1];

export const setAccountCookie = (res, token, origin, practitioner = false, local = false) => {
  const secure = origin.startsWith('https://') ? '; Secure' : '';
  const maxAge = token && local ? '' : `; Max-Age=${token ? accountLifetime : 0}`;
  res.appendHeader(
    'Set-Cookie',
    `${practitioner ? 'au_practitioner' : 'au_account'}=${token}; Path=/api; HttpOnly; SameSite=Strict${maxAge}${secure}`,
  );
};
