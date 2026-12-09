import type { IncomingMessage, ServerResponse } from 'node:http';

export function newsletterSignup(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
