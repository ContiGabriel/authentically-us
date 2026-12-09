import type { IncomingMessage, ServerResponse } from 'node:http';
export function patientAccess(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
