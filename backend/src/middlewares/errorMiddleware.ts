import { NextFunction, Request, Response } from 'express';

export interface HttpError extends Error {
  statusCode?: number;
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'Recurso o ruta no encontrada.' });
}

export function errorHandler(
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  const message =
    status === 500 ? 'Error interno del servidor. Revise los registros del backend.' : err.message;

  if (status === 500) {
    console.error('[SATD ERROR]', err);
  }

  res.status(status).json({ error: message });
}
