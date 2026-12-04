import { NextFunction, Request, Response } from 'express';
import {
  actualizarIncidente,
  crearIncidente,
  eliminarIncidente,
  listarIncidentes,
  obtenerIncidenteConRecomendacion,
} from '../services/incidentService';

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'desconocida';
}

export async function getIncidents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { tipo_ataque, estado, nivel_riesgo, sector, search } = req.query as Record<
      string,
      string | undefined
    >;
    const incidentes = await listarIncidentes({
      tipo_ataque,
      estado,
      nivel_riesgo,
      sector,
      search,
    });
    res.json({ incidentes });
  } catch (err) {
    next(err);
  }
}

export async function getIncidentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de incidente inválido.' });
      return;
    }
    const incidente = await obtenerIncidenteConRecomendacion(id);
    res.json({ incidente });
  } catch (err) {
    next(err);
  }
}

export async function postIncident(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const incidente = await crearIncidente(req.body, req.user!.id, getClientIp(req));
    res.status(201).json({ incidente });
  } catch (err) {
    next(err);
  }
}

export async function putIncident(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de incidente inválido.' });
      return;
    }
    const incidente = await actualizarIncidente(id, req.body, req.user!.id, getClientIp(req));
    res.json({ incidente });
  } catch (err) {
    next(err);
  }
}

export async function deleteIncidentHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de incidente inválido.' });
      return;
    }
    await eliminarIncidente(id, req.user!.id, getClientIp(req));
    res.json({ message: 'Incidente eliminado correctamente.' });
  } catch (err) {
    next(err);
  }
}
