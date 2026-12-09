export const accountLifetime = 3600;

export const accountToken = req =>
  req.headers.cookie?.match(/(?:^|;\s*)au_account=([a-f0-9]{64})(?:;|$)/)?.[1];

export const setAccountCookie = (res, token, origin) => {
  const secure = origin.startsWith('https://') ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `au_account=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${token ? accountLifetime : 0}${secure}`,
  );
};
