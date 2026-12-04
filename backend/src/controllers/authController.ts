import { NextFunction, Request, Response } from 'express';
import { registrarBitacora } from '../services/auditService';
import {
  cambiarEstadoUsuario,
  crearNuevoUsuario,
  listarUsuariosYRoles,
  loginUsuario,
  obtenerPerfilUsuario,
} from '../services/authService';

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'desconocida';
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Debe ingresar correo electrónico y contraseña.' });
      return;
    }

    const result = await loginUsuario(email, password, getClientIp(req));
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'No autenticado.' });
      return;
    }
    const usuario = await obtenerPerfilUsuario(req.user.id);
    res.json({ usuario });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user) {
      await registrarBitacora({
        usuario_id: req.user.id,
        accion: 'LOGOUT',
        entidad: 'usuarios',
        entidad_id: req.user.id,
        detalle: `Cierre de sesión de ${req.user.email}`,
        ip_origen: getClientIp(req),
      });
    }
    res.json({ message: 'Sesión cerrada correctamente.' });
  } catch (err) {
    next(err);
  }
}

export async function getUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await listarUsuariosYRoles();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createUserHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { nombre, email, password, rol_id } = req.body ?? {};
    if (!nombre || !email || !password || !rol_id) {
      res.status(400).json({ error: 'Todos los campos del usuario son obligatorios.' });
      return;
    }
    const usuario = await crearNuevoUsuario(
      { nombre, email, password, rol_id: Number(rol_id) },
      req.user!.id,
      getClientIp(req)
    );
    res.status(201).json({ usuario });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { activo } = req.body ?? {};
    if (!Number.isInteger(id) || typeof activo !== 'boolean') {
      res.status(400).json({ error: 'Parámetros inválidos.' });
      return;
    }
    const usuario = await cambiarEstadoUsuario(id, activo, req.user!.id, getClientIp(req));
    res.json({ usuario });
  } catch (err) {
    next(err);
  }
}
