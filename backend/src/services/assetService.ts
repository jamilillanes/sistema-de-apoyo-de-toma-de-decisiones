import {
  createAsset,
  deleteAsset,
  findAssetById,
  listAssets,
  updateAsset,
} from '../models/assetModel';
import { EstadoActivo, Sector } from '../models/types';
import { registrarBitacora } from './auditService';
import { validarEscala } from './riskService';

const SECTORES_VALIDOS: Sector[] = [
  'energia',
  'banca',
  'telecomunicaciones',
  'hidrocarburos',
  'salud',
  'estado',
];

const ESTADOS_ACTIVO_VALIDOS: EstadoActivo[] = [
  'operativo',
  'degradado',
  'comprometido',
  'fuera_de_servicio',
];

export async function listarActivos(filters?: { sector?: string; estado?: string }) {
  return listAssets(filters);
}

export async function obtenerActivo(id: number) {
  const asset = await findAssetById(id);
  if (!asset) {
    throw Object.assign(new Error('Activo crítico no encontrado.'), { statusCode: 404 });
  }
  return asset;
}

export async function crearActivo(
  input: {
    nombre: string;
    sector: Sector;
    criticidad: number;
    ubicacion: string;
    responsable: string;
    estado?: EstadoActivo;
    descripcion?: string | null;
  },
  usuarioId: number,
  ipOrigen?: string
) {
  if (!input.nombre?.trim() || !input.ubicacion?.trim() || !input.responsable?.trim()) {
    throw Object.assign(
      new Error('Nombre, ubicación y responsable del activo son obligatorios.'),
      { statusCode: 400 }
    );
  }
  if (!SECTORES_VALIDOS.includes(input.sector)) {
    throw Object.assign(new Error('Sector inválido.'), { statusCode: 400 });
  }
  const criticidad = validarEscala(input.criticidad, 'criticidad');
  const estado: EstadoActivo = input.estado || 'operativo';
  if (!ESTADOS_ACTIVO_VALIDOS.includes(estado)) {
    throw Object.assign(new Error('Estado de activo inválido.'), { statusCode: 400 });
  }

  const newId = await createAsset({
    nombre: input.nombre.trim(),
    sector: input.sector,
    criticidad,
    ubicacion: input.ubicacion.trim(),
    responsable: input.responsable.trim(),
    estado,
    descripcion: input.descripcion?.trim() || null,
  });

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'CREAR_ACTIVO',
    entidad: 'activos_criticos',
    entidad_id: newId,
    detalle: `Registró activo crítico '${input.nombre.trim()}' (${input.sector})`,
    ip_origen: ipOrigen ?? null,
  });

  return obtenerActivo(newId);
}

export async function actualizarActivo(
  id: number,
  input: Partial<{
    nombre: string;
    sector: Sector;
    criticidad: number;
    ubicacion: string;
    responsable: string;
    estado: EstadoActivo;
    descripcion: string | null;
  }>,
  usuarioId: number,
  ipOrigen?: string
) {
  const actual = await obtenerActivo(id);

  if (input.sector && !SECTORES_VALIDOS.includes(input.sector)) {
    throw Object.assign(new Error('Sector inválido.'), { statusCode: 400 });
  }
  if (input.estado && !ESTADOS_ACTIVO_VALIDOS.includes(input.estado)) {
    throw Object.assign(new Error('Estado de activo inválido.'), { statusCode: 400 });
  }
  const criticidad =
    input.criticidad !== undefined ? validarEscala(input.criticidad, 'criticidad') : undefined;

  const ok = await updateAsset(id, {
    nombre: input.nombre?.trim(),
    sector: input.sector,
    criticidad,
    ubicacion: input.ubicacion?.trim(),
    responsable: input.responsable?.trim(),
    estado: input.estado,
    descripcion: input.descripcion !== undefined ? input.descripcion?.trim() || null : undefined,
  });

  if (!ok) {
    throw Object.assign(new Error('No se enviaron campos válidos para actualizar.'), {
      statusCode: 400,
    });
  }

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'ACTUALIZAR_ACTIVO',
    entidad: 'activos_criticos',
    entidad_id: id,
    detalle: `Actualizó activo crítico '${input.nombre?.trim() || actual.nombre}'`,
    ip_origen: ipOrigen ?? null,
  });

  return obtenerActivo(id);
}

export async function eliminarActivo(id: number, usuarioId: number, ipOrigen?: string) {
  const actual = await obtenerActivo(id);
  try {
    await deleteAsset(id);
  } catch (err: unknown) {
    const mysqlErr = err as { code?: string };
    if (mysqlErr.code === 'ER_ROW_IS_REFERENCED_2') {
      throw Object.assign(
        new Error('No se puede eliminar el activo porque tiene incidentes asociados.'),
        { statusCode: 409 }
      );
    }
    throw err;
  }

  await registrarBitacora({
    usuario_id: usuarioId,
    accion: 'ELIMINAR_ACTIVO',
    entidad: 'activos_criticos',
    entidad_id: id,
    detalle: `Eliminó activo crítico '${actual.nombre}'`,
    ip_origen: ipOrigen ?? null,
  });
}
