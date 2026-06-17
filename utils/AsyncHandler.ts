import type { RequestHandler, Request, Response, NextFunction } from 'express';

export default function AsyncHandler(fn: RequestHandler): RequestHandler {
  return function (req: Request, res: Response, next: NextFunction) {
    Promise.resolve(fn(req, res, next)).catch(next);
  } as unknown as RequestHandler;
}
