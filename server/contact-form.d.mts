import type { IncomingMessage, ServerResponse } from 'node:http';
export function contactForm(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
