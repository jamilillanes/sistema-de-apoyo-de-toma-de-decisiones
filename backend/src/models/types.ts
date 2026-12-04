export type RolNombre =
  | 'Administrador'
  | 'Analista de Ciberseguridad'
  | 'Comandante de Crisis';

export type Sector =
  | 'energia'
  | 'banca'
  | 'telecomunicaciones'
  | 'hidrocarburos'
  | 'salud'
  | 'estado';

export type EstadoActivo =
  | 'operativo'
  | 'degradado'
  | 'comprometido'
  | 'fuera_de_servicio';

export type TipoAtaque =
  | 'ransomware'
  | 'ddos'
  | 'phishing'
  | 'intrusion_scada'
  | 'desinformacion';

export type NivelRiesgo = 'Bajo' | 'Medio' | 'Alto' | 'Critico';

export type EstadoIncidente = 'abierto' | 'en_analisis' | 'mitigado' | 'cerrado';

export interface UsuarioAuth {
  id: number;
  nombre: string;
  email: string;
  rol: RolNombre;
  rol_id: number;
  activo: boolean;
}

export interface UsuarioRecord extends UsuarioAuth {
  password_hash: string;
  creado_en: string;
}

export interface ActivoCritico {
  id: number;
  nombre: string;
  sector: Sector;
  criticidad: number;
  ubicacion: string;
  responsable: string;
  estado: EstadoActivo;
  descripcion: string | null;
  creado_en: string;
  actualizado_en: string;
}

export interface Incidente {
  id: number;
  codigo: string;
  titulo: string;
  descripcion: string;
  tipo_ataque: TipoAtaque;
  activo_id: number;
  activo_nombre?: string;
  activo_sector?: Sector;
  reportado_por: number;
  reportado_por_nombre?: string;
  asignado_a: number | null;
  asignado_a_nombre?: string | null;
  probabilidad: number;
  impacto: number;
  puntaje_riesgo: number;
  nivel_riesgo: NivelRiesgo;
  estado: EstadoIncidente;
  fecha_deteccion: string;
  creado_en: string;
  actualizado_en: string;
}

export interface Decision {
  id: number;
  incidente_id: number;
  incidente_codigo?: string;
  incidente_titulo?: string;
  usuario_id: number;
  usuario_nombre?: string;
  usuario_rol?: string;
  recomendacion_sistema: string;
  accion_tomada: string;
  justificacion: string;
  estado_resultante: EstadoIncidente;
  creado_en: string;
}

export interface BitacoraEntry {
  id: number;
  usuario_id: number | null;
  usuario_nombre?: string | null;
  usuario_rol?: string | null;
  accion: string;
  entidad: string;
  entidad_id: number | null;
  detalle: string;
  ip_origen: string | null;
  creado_en: string;
}

export interface Recomendacion {
  accionPrincipal: string;
  prioridad: string;
  estadoSugerido: EstadoIncidente;
  accionesSugeridas: string[];
  resumenTexto: string;
}
