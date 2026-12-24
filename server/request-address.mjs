import { isIP } from 'node:net';

export const requestAddress = req => {
  const peer = req.socket?.remoteAddress;
  const forwarded = req.headers['x-real-ip'];
  return peer &&
    peer === process.env.AUTH_TRUSTED_PROXY_IP &&
    typeof forwarded === 'string' &&
    isIP(forwarded)
    ? forwarded
    : peer;
};
