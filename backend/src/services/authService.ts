import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import {
  createUser,
  findUserByEmail,
  findUserById,
  listRoles,
  listUsers,
  toggleUserActive,
} from '../models/userModel';
import { RolNombre, UsuarioAuth } from '../models/types';
import { registrarBitacora } from './auditService';

export interface JwtPayloadData {
  sub: number;
  email: string;
  nombre: string;
  rol: RolNombre;
  rol_id: number;
}

export async function loginUsuario(
  emailInput: string,
  passwordInput: string,
  ipOrigen?: string
): Promise<{ token: string; usuario: UsuarioAuth }> {
  const email = emailInput.trim().toLowerCase();
  const user = await findUserByEmail(email);

  if (!user || !user.activo) {
    await registrarBitacora({
      usuario_id: user?.id ?? null,
      accion: 'LOGIN_FALLIDO',
      entidad: 'usuarios',
      entidad_id: user?.id ?? null,
      detalle: `Intento fallido de inicio de sesión para ${email}`,
      ip_origen: ipOrigen ?? null,
    });
    throw Object.assign(new Error('Credenciales inválidas o usuario inactivo.'), { statusCode: 401 });
  }

  const passwordValida = await bcrypt.compare(passwordInput, user.password_hash);
  if (!passwordValida) {
    await registrarBitacora({
      usuario_id: user.id,
      accion: 'LOGIN_FALLIDO',
      entidad: 'usuarios',
      entidad_id: user.id,
      detalle: `Contraseña incorrecta para ${email}`,
      ip_origen: ipOrigen ?? null,
    });
    throw Object.assign(new Error('Credenciales inválidas.'), { statusCode: 401 });
  }

  const usuario: UsuarioAuth = {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    rol_id: user.rol_id,
    activo: Boolean(user.activo),
  };

  const payload: JwtPayloadData = {
    sub: usuario.id,
    email: usuario.email,
    nombre: usuario.nombre,
    rol: usuario.rol,
    rol_id: usuario.rol_id,
  };

  const token = jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn as jwt.SignOptions['expiresIn'],
  });

  await registrarBitacora({
    usuario_id: usuario.id,
    accion: 'LOGIN_EXITOSO',
    entidad: 'usuarios',
    entidad_id: usuario.id,
    detalle: `Inicio de sesión exitoso (${usuario.rol})`,
    ip_origen: ipOrigen ?? null,
  });

  return { token, usuario };
}

export async function obtenerPerfilUsuario(id: number): Promise<UsuarioAuth> {
  const usuario = await findUserById(id);
  if (!usuario || !usuario.activo) {
    throw Object.assign(new Error('Usuario no encontrado o deshabilitado.'), { statusCode: 401 });
  }
  return usuario;
}

export async function listarUsuariosYRoles() {
  const [usuarios, roles] = await Promise.all([listUsers(), listRoles()]);
  return { usuarios, roles };
}

export async function crearNuevoUsuario(
  data: { nombre: string; email: string; password: string; rol_id: number },
  actorId: number,
  ipOrigen?: string
) {
  const email = data.email.trim().toLowerCase();
  const existente = await findUserByEmail(email);
  if (existente) {
    throw Object.assign(new Error('Ya existe un usuario registrado con ese correo.'), {
      statusCode: 409,
    });
  }

  if (data.password.length < 8) {
    throw Object.assign(new Error('La contraseña debe tener al menos 8 caracteres.'), {
      statusCode: 400,
    });
  }

  const password_hash = await bcrypt.hash(data.password, 10);
  const newId = await createUser({
    nombre: data.nombre.trim(),
    email,
    password_hash,
    rol_id: Number(data.rol_id),
  });

  await registrarBitacora({
    usuario_id: actorId,
    accion: 'CREAR_USUARIO',
    entidad: 'usuarios',
    entidad_id: newId,
    detalle: `Creó el usuario ${email} (rol_id=${data.rol_id})`,
    ip_origen: ipOrigen ?? null,
  });

  return findUserById(newId);
}

export async function cambiarEstadoUsuario(
  targetId: number,
  activo: boolean,
  actorId: number,
  ipOrigen?: string
) {
  if (targetId === actorId && !activo) {
    throw Object.assign(new Error('No puedes desactivar tu propio usuario en sesión.'), {
      statusCode: 400,
    });
  }
  const ok = await toggleUserActive(targetId, activo);
  if (!ok) {
    throw Object.assign(new Error('Usuario no encontrado.'), { statusCode: 404 });
  }
  await registrarBitacora({
    usuario_id: actorId,
    accion: activo ? 'ACTIVAR_USUARIO' : 'DESACTIVAR_USUARIO',
    entidad: 'usuarios',
    entidad_id: targetId,
    detalle: `Usuario #${targetId} marcado como ${activo ? 'activo' : 'inactivo'}`,
    ip_origen: ipOrigen ?? null,
  });
  return findUserById(targetId);
}
