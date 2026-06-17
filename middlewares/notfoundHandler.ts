import { type Request, type Response, type NextFunction } from 'express';

// ─── 404 Not Found Handler ────────────────────────────────────────────────────
// Placed after all routes — catches any unmatched request

export const notFoundHandler = (
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  res.status(404).json({
    success: false,
    error: {
      statusCode: 404,
      code: 'NOT_FOUND',
      message: `Route '${req.method} ${req.originalUrl}' not found`,
      requestId: (req as any).id,
    },
  });
};