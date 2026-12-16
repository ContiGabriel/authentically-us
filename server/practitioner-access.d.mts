import type { IncomingMessage, ServerResponse } from 'node:http';
export function practitionerAccess(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
