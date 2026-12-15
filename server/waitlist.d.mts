import type { IncomingMessage, ServerResponse } from 'node:http';
export function guestWaitlist(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
