import { createDecision, listDecisions } from '../models/decisionModel';
import { findIncidentById, updateIncident } from '../models/incidentModel';
import { EstadoIncidente } from '../models/types';
import { registrarBitacora } from './auditService';
import { generarRecomendacion } from './recommendationService';

const ESTADOS_VALIDOS: EstadoIncidente[] = ['abierto', 'en_analisis', 'mitigado', 'cerrado'];

export async function listarDecisiones(incidenteId?: number) {
  return listDecisions(incidenteId);
}

export async function registrarDecision(
  input: {
    incidente_id: number;
    accion_tomada: string;
    justificacion: string;
    estado_resultante: EstadoIncidente;
  },
  usuarioId: number,
  ipOrigen?: string
) {
  const incidente = await findIncidentById(Number(input.incidente_id));
  if (!incidente) {
    throw Object.assign(new Error('Incidente no encontrado.'), { statusCode: 404 });
  }

  if (!input.accion_tomada?.trim() || !input.justificacion?.trim()) {
    throw Object.assign(
      new Error('La acción tomada y la justificación de la decisión son obligatorias.'),
      { statusCode: 400 }
    );
  }

  if (!ESTADOS_VALIDOS.includes(input.estado_resultante)) {
    throw Object.assign(new Error('Estado resultante inválido.'), { statusCode: 400 });
  }

  const recomendacion = generarRecomendacion(
    incidente.tipo_ataque,
    incidente.nivel_riesgo,
    incidente.activo_sector
  );

  const decisionId = await createDecision({
    incidente_id: incidente.id,
    usuario_id: usuarioId,
    recomendacion_sistema: recomendacion.resumenTexto,
    accion_tomada: input.accion_tomada.trim(),
    justificacion: input.justificacion.trim(),
    estado_resultante: input.estado_resultante,
  });

  await updateIncident(incidente.id, { estado: input.estado_resultante });

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'REGISTRAR_DECISION',
    entidad: 'decisiones',
    entidad_id: decisionId,
    detalle: `Decisión sobre ${incidente.codigo}: '${input.accion_tomada.trim()}' -> estado '${input.estado_resultante}'`,
    ip_origen: ipOrigen ?? null,
  });

  const decisiones = await listDecisions(incidente.id);
  return decisiones.find((d) => d.id === decisionId) ?? decisiones[0];
}
