import { randomBytes } from 'node:crypto';

const key = randomBytes(20);
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const bits = [...key].map(byte => byte.toString(2).padStart(8, '0')).join('');
const setupKey = bits.match(/.{5}/g).map(group => alphabet[Number.parseInt(group, 2)]).join('');

console.log('Authenticator setup key (time-based, six digits):', setupKey);
console.log('Matching portal configuration key (hex):', key.toString('hex'));
