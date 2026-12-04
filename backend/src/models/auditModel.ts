import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { BitacoraEntry } from './types';

interface BitacoraRow extends RowDataPacket, BitacoraEntry {}

export async function insertAuditLog(data: {
  usuario_id: number | null;
  accion: string;
  entidad: string;
  entidad_id?: number | null;
  detalle: string;
  ip_origen?: string | null;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO bitacora (usuario_id, accion, entidad, entidad_id, detalle, ip_origen)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.usuario_id,
      data.accion,
      data.entidad,
      data.entidad_id ?? null,
      data.detalle,
      data.ip_origen ?? null,
    ]
  );
  return result.insertId;
}

export async function listAuditLogs(filters?: {
  accion?: string;
  entidad?: string;
  limit?: number;
}): Promise<BitacoraEntry[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.accion) {
    conditions.push('b.accion LIKE ?');
    params.push(`%${filters.accion}%`);
  }
  if (filters?.entidad) {
    conditions.push('b.entidad = ?');
    params.push(filters.entidad);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = Math.min(Math.max(Number(filters?.limit || 100), 1), 500);
  params.push(limit);

  const [rows] = await pool.query<BitacoraRow[]>(
    `SELECT
      b.id,
      b.usuario_id,
      u.nombre AS usuario_nombre,
      r.nombre AS usuario_rol,
      b.accion,
      b.entidad,
      b.entidad_id,
      b.detalle,
      b.ip_origen,
      b.creado_en
     FROM bitacora b
     LEFT JOIN usuarios u ON b.usuario_id = u.id
     LEFT JOIN roles r ON u.rol_id = r.id
     ${where}
     ORDER BY b.creado_en DESC, b.id DESC
     LIMIT ?`,
    params
  );
  return rows;
}
