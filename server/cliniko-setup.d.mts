import type { IncomingMessage, ServerResponse } from 'node:http';
export function clinikoSetup(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
