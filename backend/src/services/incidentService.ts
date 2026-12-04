import { findAssetById } from '../models/assetModel';
import {
  countIncidents,
  createIncident,
  deleteIncident,
  findIncidentById,
  IncidentFilters,
  listIncidents,
  updateIncident,
} from '../models/incidentModel';
import { EstadoIncidente, TipoAtaque } from '../models/types';
import { registrarBitacora } from './auditService';
import { generarRecomendacion } from './recommendationService';
import { calcularRiesgo } from './riskService';

const TIPOS_VALIDOS: TipoAtaque[] = [
  'ransomware',
  'ddos',
  'phishing',
  'intrusion_scada',
  'desinformacion',
];

const ESTADOS_VALIDOS: EstadoIncidente[] = ['abierto', 'en_analisis', 'mitigado', 'cerrado'];

export async function listarIncidentes(filters?: IncidentFilters) {
  return listIncidents(filters);
}

export async function obtenerIncidenteConRecomendacion(id: number) {
  const incidente = await findIncidentById(id);
  if (!incidente) {
    throw Object.assign(new Error('Incidente no encontrado.'), { statusCode: 404 });
  }
  const recomendacion = generarRecomendacion(
    incidente.tipo_ataque,
    incidente.nivel_riesgo,
    incidente.activo_sector
  );
  return { ...incidente, recomendacion };
}

export async function crearIncidente(
  input: {
    titulo: string;
    descripcion: string;
    tipo_ataque: TipoAtaque;
    activo_id: number;
    asignado_a?: number | null;
    probabilidad: number;
    impacto: number;
    estado?: EstadoIncidente;
    fecha_deteccion?: string;
  },
  usuarioId: number,
  ipOrigen?: string
) {
  if (!input.titulo?.trim() || !input.descripcion?.trim()) {
    throw Object.assign(new Error('El título y la descripción son obligatorios.'), {
      statusCode: 400,
    });
  }
  if (!TIPOS_VALIDOS.includes(input.tipo_ataque)) {
    throw Object.assign(new Error('Tipo de ataque inválido.'), { statusCode: 400 });
  }

  const activo = await findAssetById(Number(input.activo_id));
  if (!activo) {
    throw Object.assign(new Error('El activo crítico seleccionado no existe.'), {
      statusCode: 404,
    });
  }

  const riesgo = calcularRiesgo(input.probabilidad, input.impacto);
  const estado: EstadoIncidente = input.estado || 'abierto';
  if (!ESTADOS_VALIDOS.includes(estado)) {
    throw Object.assign(new Error('Estado de incidente inválido.'), { statusCode: 400 });
  }

  const total = await countIncidents();
  const suffix = String(total + 1).padStart(3, '0');
  const randomTag = Math.floor(10 + Math.random() * 89);
  const codigo = `INC-2026-${suffix}${randomTag}`;

  const newId = await createIncident({
    codigo,
    titulo: input.titulo.trim(),
    descripcion: input.descripcion.trim(),
    tipo_ataque: input.tipo_ataque,
    activo_id: activo.id,
    reportado_por: usuarioId,
    asignado_a: input.asignado_a ? Number(input.asignado_a) : null,
    probabilidad: riesgo.probabilidad,
    impacto: riesgo.impacto,
    puntaje_riesgo: riesgo.puntaje_riesgo,
    nivel_riesgo: riesgo.nivel_riesgo,
    estado,
    fecha_deteccion: input.fecha_deteccion,
  });

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'CREAR_INCIDENTE',
    entidad: 'incidentes',
    entidad_id: newId,
    detalle: `Registró incidente ${codigo} '${input.titulo.trim()}' (${input.tipo_ataque}, riesgo ${riesgo.nivel_riesgo}: ${riesgo.puntaje_riesgo})`,
    ip_origen: ipOrigen ?? null,
  });

  return obtenerIncidenteConRecomendacion(newId);
}

export async function actualizarIncidente(
  id: number,
  input: Partial<{
    titulo: string;
    descripcion: string;
    tipo_ataque: TipoAtaque;
    activo_id: number;
    asignado_a: number | null;
    probabilidad: number;
    impacto: number;
    estado: EstadoIncidente;
  }>,
  usuarioId: number,
  ipOrigen?: string
) {
  const actual = await findIncidentById(id);
  if (!actual) {
    throw Object.assign(new Error('Incidente no encontrado.'), { statusCode: 404 });
  }

  if (input.tipo_ataque && !TIPOS_VALIDOS.includes(input.tipo_ataque)) {
    throw Object.assign(new Error('Tipo de ataque inválido.'), { statusCode: 400 });
  }
  if (input.estado && !ESTADOS_VALIDOS.includes(input.estado)) {
    throw Object.assign(new Error('Estado de incidente inválido.'), { statusCode: 400 });
  }
  if (input.activo_id !== undefined) {
    const activo = await findAssetById(Number(input.activo_id));
    if (!activo) {
      throw Object.assign(new Error('El activo crítico seleccionado no existe.'), {
        statusCode: 404,
      });
    }
  }

  const prob = input.probabilidad !== undefined ? input.probabilidad : actual.probabilidad;
  const imp = input.impacto !== undefined ? input.impacto : actual.impacto;
  const riesgo = calcularRiesgo(prob, imp);

  const ok = await updateIncident(id, {
    titulo: input.titulo?.trim(),
    descripcion: input.descripcion?.trim(),
    tipo_ataque: input.tipo_ataque,
    activo_id: input.activo_id !== undefined ? Number(input.activo_id) : undefined,
    asignado_a: input.asignado_a,
    probabilidad: riesgo.probabilidad,
    impacto: riesgo.impacto,
    puntaje_riesgo: riesgo.puntaje_riesgo,
    nivel_riesgo: riesgo.nivel_riesgo,
    estado: input.estado,
  });

  if (!ok) {
    throw Object.assign(new Error('No se proporcionaron cambios válidos.'), { statusCode: 400 });
  }

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'ACTUALIZAR_INCIDENTE',
    entidad: 'incidentes',
    entidad_id: id,
    detalle: `Actualizó incidente ${actual.codigo} (estado=${input.estado ?? actual.estado}, riesgo=${riesgo.nivel_riesgo})`,
    ip_origen: ipOrigen ?? null,
  });

  return obtenerIncidenteConRecomendacion(id);
}

export async function eliminarIncidente(id: number, usuarioId: number, ipOrigen?: string) {
  const actual = await findIncidentById(id);
  if (!actual) {
    throw Object.assign(new Error('Incidente no encontrado.'), { statusCode: 404 });
  }
  await deleteIncident(id);

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'ELIMINAR_INCIDENTE',
    entidad: 'incidentes',
    entidad_id: id,
    detalle: `Eliminó incidente ${actual.codigo} '${actual.titulo}'`,
    ip_origen: ipOrigen ?? null,
  });
}
