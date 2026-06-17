import { RequestHandler } from 'express';

declare function AsyncHandler(fn: RequestHandler): RequestHandler;

export default AsyncHandler;
