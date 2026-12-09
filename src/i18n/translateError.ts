import apiErrors from './api-errors.en-GB.json';
import type { TFunction } from 'i18next';

const errorKeys = new Map(Object.entries(apiErrors).map(([key, text]) => [text, key]));

export const translateError = (t: TFunction, message: string) => {
  const key = errorKeys.get(message);
  return key ? t(key, { defaultValue: message, ns: 'apiErrors' }) : message;
};
