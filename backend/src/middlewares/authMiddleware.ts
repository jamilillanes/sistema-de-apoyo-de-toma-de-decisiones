import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { findUserById } from '../models/userModel';
import { UsuarioAuth } from '../models/types';
import { JwtPayloadData } from '../services/authService';

declare global {
  namespace Express {
    interface Request {
      user?: UsuarioAuth;
    }
  }
}

export async function authenticateJWT(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'No autorizado. Se requiere un token Bearer válido.',
    });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({
      error: 'No autorizado. Token vacío.',
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret) as unknown as JwtPayloadData;
    const usuario = await findUserById(Number(decoded.sub));
    if (!usuario || !usuario.activo) {
      res.status(401).json({
        error: 'No autorizado. Usuario inexistente o inactivo.',
      });
      return;
    }
    req.user = usuario;
    next();
  } catch {
    res.status(401).json({
      error: 'Token inválido o expirado. Vuelva a iniciar sesión.',
    });
  }
}
