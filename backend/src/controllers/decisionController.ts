import { NextFunction, Request, Response } from 'express';
import { listarDecisiones, registrarDecision } from '../services/decisionService';

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'desconocida';
}

export async function getDecisions(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const incidenteId = req.query.incidente_id ? Number(req.query.incidente_id) : undefined;
    if (req.query.incidente_id && !Number.isInteger(incidenteId)) {
      res.status(400).json({ error: 'ID de incidente inválido.' });
      return;
    }
    const decisiones = await listarDecisiones(incidenteId);
    res.json({ decisiones });
  } catch (err) {
    next(err);
  }
}

export async function postDecision(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const decision = await registrarDecision(req.body, req.user!.id, getClientIp(req));
    res.status(201).json({ decision });
  } catch (err) {
    next(err);
  }
}
