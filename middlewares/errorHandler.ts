import { type Request, type Response, type NextFunction } from 'express';
import { logger } from '../utils/logger.ts';

// ─── Custom App Error ─────────────────────────────────────────────────────────

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string | undefined;

  constructor(
    message: string,
    statusCode: number = 500,
    code?: string,
    isOperational: boolean = true,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.code = code;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── Error Response Shape ─────────────────────────────────────────────────────

interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string | undefined;
    statusCode: number;
    requestId?: string | undefined;
    stack?: string | undefined;
  };
}

// ─── Global Error Handler ─────────────────────────────────────────────────────

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const isAppError = err instanceof AppError;

  const statusCode = isAppError ? err.statusCode : 500;
  const code       = isAppError ? err.code : 'INTERNAL_SERVER_ERROR';
  const message    = isAppError ? err.message : 'An unexpected error occurred';

  // Log all 5xx as errors, 4xx as warnings
  if (statusCode >= 500) {
    logger.error({
      message: err.message,
      stack:   err.stack,
      path:    req.path,
      method:  req.method,
      requestId: (req as any).id,
    });
  } else {
    logger.warn({
      message: err.message,
      code,
      path:    req.path,
      method:  req.method,
      requestId: (req as any).id,
    });
  }

  const body: ErrorResponse = {
    success: false,
    error: {
      message,
      code,
      statusCode,
      requestId: (req as any).id,
      // Only expose stack in development
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  };

  res.status(statusCode).json(body);
};