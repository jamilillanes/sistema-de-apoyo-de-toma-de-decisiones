import { NextFunction, Request, Response } from 'express';
import { RolNombre } from '../models/types';

export function authorizeRoles(...rolesPermitidos: RolNombre[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'No autenticado.' });
      return;
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      res.status(403).json({
        error: `Acceso denegado. Esta operación requiere uno de los siguientes roles: ${rolesPermitidos.join(', ')}.`,
      });
      return;
    }

    next();
  };
}
