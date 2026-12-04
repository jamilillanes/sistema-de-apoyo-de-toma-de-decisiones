import { NextFunction, Request, Response } from 'express';
import { obtenerBitacora } from '../services/auditService';

export async function getAuditLogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { accion, entidad, limit } = req.query as Record<string, string | undefined>;
    const bitacora = await obtenerBitacora({
      accion,
      entidad,
      limit: limit ? Number(limit) : undefined,
    });
    res.json({ bitacora });
  } catch (err) {
    next(err);
  }
}
