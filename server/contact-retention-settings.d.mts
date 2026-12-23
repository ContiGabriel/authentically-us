import type { IncomingMessage, ServerResponse } from 'node:http';

export function contactRetentionSettings(
  req: IncomingMessage,
  res: ServerResponse,
  next: () => void,
): Promise<void>;
