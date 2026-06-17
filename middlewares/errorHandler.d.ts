import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(message: string, statusCode?: number, code?: string, isOperational?: boolean);
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string | undefined;
}

export const errorHandler: (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => void;
