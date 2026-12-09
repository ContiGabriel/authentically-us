import type { IncomingMessage, ServerResponse } from 'node:http';
export function accountSession(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
