import { database } from './database.mjs';

export const health = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/health') return next();
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'GET') return res.writeHead(405).end(JSON.stringify({ ok: false }));
  try {
    await database().execute('SELECT 1');
    return res.writeHead(200).end(JSON.stringify({ ok: true }));
  } catch {
    return res.writeHead(503).end(JSON.stringify({ ok: false }));
  }
};
