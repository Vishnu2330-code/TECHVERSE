import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const timestamp = new Date().toISOString();
  const path = req.originalUrl;

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request payload',
        details: err.errors,
        timestamp,
        path,
      },
    });
    return;
  }

  const status = (err as { status?: number }).status || 500;
  const message = (err as Error).message || 'Internal server error';
  const code = (err as { code?: string }).code || 'INTERNAL_ERROR';

  console.error(`[Error] ${code} at ${path}:`, err);

  res.status(status).json({
    success: false,
    error: {
      code,
      message,
      timestamp,
      path,
    },
  });
}
