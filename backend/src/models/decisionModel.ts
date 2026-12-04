import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { Decision, EstadoIncidente } from './types';

interface DecisionRow extends RowDataPacket, Decision {}

export async function listDecisions(incidenteId?: number): Promise<Decision[]> {
  const where = incidenteId ? 'WHERE d.incidente_id = ?' : '';
  const params = incidenteId ? [incidenteId] : [];
  const [rows] = await pool.query<DecisionRow[]>(
    `SELECT
      d.id,
      d.incidente_id,
      i.codigo AS incidente_codigo,
      i.titulo AS incidente_titulo,
      d.usuario_id,
      u.nombre AS usuario_nombre,
      r.nombre AS usuario_rol,
      d.recomendacion_sistema,
      d.accion_tomada,
      d.justificacion,
      d.estado_resultante,
      d.creado_en
     FROM decisiones d
     INNER JOIN incidentes i ON d.incidente_id = i.id
     INNER JOIN usuarios u ON d.usuario_id = u.id
     INNER JOIN roles r ON u.rol_id = r.id
     ${where}
     ORDER BY d.creado_en DESC`,
    params
  );
  return rows;
}

export async function createDecision(data: {
  incidente_id: number;
  usuario_id: number;
  recomendacion_sistema: string;
  accion_tomada: string;
  justificacion: string;
  estado_resultante: EstadoIncidente;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO decisiones (
      incidente_id, usuario_id, recomendacion_sistema,
      accion_tomada, justificacion, estado_resultante
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.incidente_id,
      data.usuario_id,
      data.recomendacion_sistema,
      data.accion_tomada,
      data.justificacion,
      data.estado_resultante,
    ]
  );
  return result.insertId;
}
