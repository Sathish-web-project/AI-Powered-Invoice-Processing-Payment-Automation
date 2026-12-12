import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/response.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(res, 'Validation error', 422, err.errors);
  }
  if (err instanceof Error) {
    console.error('[Error]', err.message);
    return sendError(res, err.message || 'Internal server error', 500);
  }
  return sendError(res, 'Internal server error', 500);
}
