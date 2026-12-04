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

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: RolNombre;
  rol_id: number;
  activo: boolean;
  creado_en?: string;
}

export interface RolItem {
  id: number;
  nombre: RolNombre;
  descripcion: string;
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

export interface Recomendacion {
  accionPrincipal: string;
  prioridad: string;
  estadoSugerido: EstadoIncidente;
  accionesSugeridas: string[];
  resumenTexto: string;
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
  recomendacion?: Recomendacion;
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

export interface DashboardSummary {
  kpis: {
    totalIncidentes: number;
    incidentesActivos: number;
    incidentesCriticos: number;
    incidentesAltos: number;
    activosComprometidos: number;
    totalActivos: number;
    totalDecisiones: number;
  };
  porNivelRiesgo: Record<NivelRiesgo, number>;
  porSector: Array<{ sector: Sector; total: number; activos: number }>;
  porTipoAtaque: Array<{ tipo_ataque: TipoAtaque; total: number }>;
  alertasRecientes: Incidente[];
}

export const SECTOR_LABELS: Record<Sector, string> = {
  energia: 'Energía Eléctrica',
  banca: 'Banca y Finanzas',
  telecomunicaciones: 'Telecomunicaciones',
  hidrocarburos: 'Hidrocarburos',
  salud: 'Salud',
  estado: 'Portales del Estado',
};

export const TIPO_ATAQUE_LABELS: Record<TipoAtaque, string> = {
  ransomware: 'Ransomware',
  ddos: 'DDoS',
  phishing: 'Phishing',
  intrusion_scada: 'Intrusión SCADA',
  desinformacion: 'Desinformación',
};

export const ESTADO_INCIDENTE_LABELS: Record<EstadoIncidente, string> = {
  abierto: 'Abierto',
  en_analisis: 'En análisis',
  mitigado: 'Mitigado',
  cerrado: 'Cerrado',
};

export const ESTADO_ACTIVO_LABELS: Record<EstadoActivo, string> = {
  operativo: 'Operativo',
  degradado: 'Degradado',
  comprometido: 'Comprometido',
  fuera_de_servicio: 'Fuera de servicio',
};
