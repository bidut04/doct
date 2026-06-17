import { type Request, type Response, type NextFunction } from 'express';
import { randomUUID } from 'crypto';

// ─── Request ID Middleware ────────────────────────────────────────────────────
// Attaches a unique ID to every request for distributed tracing.
// Uses the incoming X-Request-ID header if provided (e.g. from a gateway),
// otherwise generates a fresh UUID v4.

export const requestId = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const id =
    (req.headers['x-request-id'] as string | undefined) ?? randomUUID();

  // Attach to request object so it's accessible in handlers & error handler
  (req as any).id = id;

  // Echo back in response headers for client-side tracing
  res.setHeader('X-Request-ID', id);

  next();
};