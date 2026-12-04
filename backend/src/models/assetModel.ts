import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { ActivoCritico, EstadoActivo, Sector } from './types';

interface ActivoRow extends RowDataPacket, ActivoCritico {}

export async function listAssets(filters?: { sector?: string; estado?: string }): Promise<ActivoCritico[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.sector) {
    conditions.push('sector = ?');
    params.push(filters.sector);
  }
  if (filters?.estado) {
    conditions.push('estado = ?');
    params.push(filters.estado);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query<ActivoRow[]>(
    `SELECT id, nombre, sector, criticidad, ubicacion, responsable, estado, descripcion, creado_en, actualizado_en
     FROM activos_criticos
     ${where}
     ORDER BY criticidad DESC, nombre ASC`,
    params
  );
  return rows;
}

export async function findAssetById(id: number): Promise<ActivoCritico | null> {
  const [rows] = await pool.query<ActivoRow[]>(
    `SELECT id, nombre, sector, criticidad, ubicacion, responsable, estado, descripcion, creado_en, actualizado_en
     FROM activos_criticos
     WHERE id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function createAsset(data: {
  nombre: string;
  sector: Sector;
  criticidad: number;
  ubicacion: string;
  responsable: string;
  estado: EstadoActivo;
  descripcion: string | null;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO activos_criticos (nombre, sector, criticidad, ubicacion, responsable, estado, descripcion)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.nombre,
      data.sector,
      data.criticidad,
      data.ubicacion,
      data.responsable,
      data.estado,
      data.descripcion,
    ]
  );
  return result.insertId;
}

export async function updateAsset(
  id: number,
  data: Partial<{
    nombre: string;
    sector: Sector;
    criticidad: number;
    ubicacion: string;
    responsable: string;
    estado: EstadoActivo;
    descripcion: string | null;
  }>
): Promise<boolean> {
  const fields: string[] = [];
  const params: unknown[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      params.push(value);
    }
  }

  if (fields.length === 0) return false;
  params.push(id);

  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE activos_criticos SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows > 0;
}

export async function deleteAsset(id: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `DELETE FROM activos_criticos WHERE id = ?`,
    [id]
  );
  return result.affectedRows > 0;
}
