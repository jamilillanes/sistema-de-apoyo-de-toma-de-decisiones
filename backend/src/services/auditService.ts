import { insertAuditLog, listAuditLogs } from '../models/auditModel';

export async function registrarBitacora(params: {
  usuario_id: number | null;
  accion: string;
  entidad: string;
  entidad_id?: number | null;
  detalle: string;
  ip_origen?: string | null;
}): Promise<void> {
  await insertAuditLog(params);
}

export async function obtenerBitacora(filters?: {
  accion?: string;
  entidad?: string;
  limit?: number;
}) {
  return listAuditLogs(filters);
}
