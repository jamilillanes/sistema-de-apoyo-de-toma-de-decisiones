import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { RolNombre, UsuarioAuth, UsuarioRecord } from './types';

export interface RoleRow extends RowDataPacket {
  id: number;
  nombre: RolNombre;
  descripcion: string;
}

interface UserRow extends RowDataPacket, UsuarioRecord {}

export async function findUserByEmail(email: string): Promise<UsuarioRecord | null> {
  const [rows] = await pool.query<UserRow[]>(
    `SELECT u.id, u.nombre, u.email, u.password_hash, u.rol_id, r.nombre AS rol, u.activo, u.creado_en
     FROM usuarios u
     INNER JOIN roles r ON u.rol_id = r.id
     WHERE u.email = ?
     LIMIT 1`,
    [email]
  );
  return rows[0] ?? null;
}

export async function findUserById(id: number): Promise<UsuarioAuth | null> {
  const [rows] = await pool.query<UserRow[]>(
    `SELECT u.id, u.nombre, u.email, u.rol_id, r.nombre AS rol, u.activo
     FROM usuarios u
     INNER JOIN roles r ON u.rol_id = r.id
     WHERE u.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function listUsers(): Promise<(UsuarioAuth & { creado_en: string })[]> {
  const [rows] = await pool.query<UserRow[]>(
    `SELECT u.id, u.nombre, u.email, u.rol_id, r.nombre AS rol, u.activo, u.creado_en
     FROM usuarios u
     INNER JOIN roles r ON u.rol_id = r.id
     ORDER BY u.id ASC`
  );
  return rows;
}

export async function listRoles(): Promise<RoleRow[]> {
  const [rows] = await pool.query<RoleRow[]>(
    `SELECT id, nombre, descripcion FROM roles ORDER BY id ASC`
  );
  return rows;
}

export async function createUser(data: {
  nombre: string;
  email: string;
  password_hash: string;
  rol_id: number;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO usuarios (nombre, email, password_hash, rol_id, activo)
     VALUES (?, ?, ?, ?, TRUE)`,
    [data.nombre, data.email, data.password_hash, data.rol_id]
  );
  return result.insertId;
}

export async function toggleUserActive(id: number, activo: boolean): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE usuarios SET activo = ? WHERE id = ?`,
    [activo, id]
  );
  return result.affectedRows > 0;
}
