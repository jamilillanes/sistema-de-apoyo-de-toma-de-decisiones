import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { EstadoIncidente, Incidente, NivelRiesgo, TipoAtaque } from './types';

interface IncidenteRow extends RowDataPacket, Incidente {}

export interface IncidentFilters {
  tipo_ataque?: string;
  estado?: string;
  nivel_riesgo?: string;
  sector?: string;
  search?: string;
}

const BASE_SELECT = `
  SELECT
    i.id,
    i.codigo,
    i.titulo,
    i.descripcion,
    i.tipo_ataque,
    i.activo_id,
    a.nombre AS activo_nombre,
    a.sector AS activo_sector,
    i.reportado_por,
    ur.nombre AS reportado_por_nombre,
    i.asignado_a,
    ua.nombre AS asignado_a_nombre,
    i.probabilidad,
    i.impacto,
    i.puntaje_riesgo,
    i.nivel_riesgo,
    i.estado,
    i.fecha_deteccion,
    i.creado_en,
    i.actualizado_en
  FROM incidentes i
  INNER JOIN activos_criticos a ON i.activo_id = a.id
  INNER JOIN usuarios ur ON i.reportado_por = ur.id
  LEFT JOIN usuarios ua ON i.asignado_a = ua.id
`;

export async function listIncidents(filters?: IncidentFilters): Promise<Incidente[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.tipo_ataque) {
    conditions.push('i.tipo_ataque = ?');
    params.push(filters.tipo_ataque);
  }
  if (filters?.estado) {
    conditions.push('i.estado = ?');
    params.push(filters.estado);
  }
  if (filters?.nivel_riesgo) {
    conditions.push('i.nivel_riesgo = ?');
    params.push(filters.nivel_riesgo);
  }
  if (filters?.sector) {
    conditions.push('a.sector = ?');
    params.push(filters.sector);
  }
  if (filters?.search) {
    conditions.push('(i.codigo LIKE ? OR i.titulo LIKE ? OR i.descripcion LIKE ? OR a.nombre LIKE ?)');
    const term = `%${filters.search}%`;
    params.push(term, term, term, term);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query<IncidenteRow[]>(
    `${BASE_SELECT} ${where} ORDER BY i.puntaje_riesgo DESC, i.fecha_deteccion DESC`,
    params
  );
  return rows;
}

export async function findIncidentById(id: number): Promise<Incidente | null> {
  const [rows] = await pool.query<IncidenteRow[]>(
    `${BASE_SELECT} WHERE i.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function createIncident(data: {
  codigo: string;
  titulo: string;
  descripcion: string;
  tipo_ataque: TipoAtaque;
  activo_id: number;
  reportado_por: number;
  asignado_a: number | null;
  probabilidad: number;
  impacto: number;
  puntaje_riesgo: number;
  nivel_riesgo: NivelRiesgo;
  estado: EstadoIncidente;
  fecha_deteccion?: string;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO incidentes (
      codigo, titulo, descripcion, tipo_ataque, activo_id,
      reportado_por, asignado_a, probabilidad, impacto,
      puntaje_riesgo, nivel_riesgo, estado, fecha_deteccion
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
    [
      data.codigo,
      data.titulo,
      data.descripcion,
      data.tipo_ataque,
      data.activo_id,
      data.reportado_por,
      data.asignado_a,
      data.probabilidad,
      data.impacto,
      data.puntaje_riesgo,
      data.nivel_riesgo,
      data.estado,
      data.fecha_deteccion ?? null,
    ]
  );
  return result.insertId;
}

export async function updateIncident(
  id: number,
  data: Partial<{
    titulo: string;
    descripcion: string;
    tipo_ataque: TipoAtaque;
    activo_id: number;
    asignado_a: number | null;
    probabilidad: number;
    impacto: number;
    puntaje_riesgo: number;
    nivel_riesgo: NivelRiesgo;
    estado: EstadoIncidente;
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
    `UPDATE incidentes SET ${fields.join(', ')} WHERE id = ?`,
    params
  );
  return result.affectedRows > 0;
}

export async function deleteIncident(id: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `DELETE FROM incidentes WHERE id = ?`,
    [id]
  );
  return result.affectedRows > 0;
}

export async function countIncidents(): Promise<number> {
  const [rows] = await pool.query<(RowDataPacket & { total: number })[]>(
    `SELECT COUNT(*) AS total FROM incidentes`
  );
  return rows[0]?.total ?? 0;
}
