import type { IncomingMessage, ServerResponse } from 'node:http';

export function bookingConfig(req: IncomingMessage, res: ServerResponse, next: () => void): void;
