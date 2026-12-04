import { NextFunction, Request, Response } from 'express';
import {
  actualizarActivo,
  crearActivo,
  eliminarActivo,
  listarActivos,
  obtenerActivo,
} from '../services/assetService';

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'desconocida';
}

export async function getAssets(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { sector, estado } = req.query as Record<string, string | undefined>;
    const activos = await listarActivos({ sector, estado });
    res.json({ activos });
  } catch (err) {
    next(err);
  }
}

export async function getAssetById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de activo inválido.' });
      return;
    }
    const activo = await obtenerActivo(id);
    res.json({ activo });
  } catch (err) {
    next(err);
  }
}

export async function postAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const activo = await crearActivo(req.body, req.user!.id, getClientIp(req));
    res.status(201).json({ activo });
  } catch (err) {
    next(err);
  }
}

export async function putAsset(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de activo inválido.' });
      return;
    }
    const activo = await actualizarActivo(id, req.body, req.user!.id, getClientIp(req));
    res.json({ activo });
  } catch (err) {
    next(err);
  }
}

export async function deleteAssetHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de activo inválido.' });
      return;
    }
    await eliminarActivo(id, req.user!.id, getClientIp(req));
    res.json({ message: 'Activo crítico eliminado correctamente.' });
  } catch (err) {
    next(err);
  }
}
