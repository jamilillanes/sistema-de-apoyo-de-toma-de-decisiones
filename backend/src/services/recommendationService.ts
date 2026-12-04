import { EstadoIncidente, NivelRiesgo, Recomendacion, Sector, TipoAtaque } from '../models/types';

interface PlantillaRecomendacion {
  accionPrincipal: string;
  accionesBase: string[];
  accionesCriticas: string[];
}

const PLANTILLAS: Record<TipoAtaque, PlantillaRecomendacion> = {
  ransomware: {
    accionPrincipal: 'Aislar red afectada y activar respaldo en frío',
    accionesBase: [
      'Aislar inmediatamente los segmentos de red y equipos comprometidos para frenar la propagación lateral.',
      'Verificar integridad de copias de seguridad fuera de línea (air-gapped) antes de restaurar.',
      'Revocar credenciales privilegiadas y capturar memoria/registros forenses del vector inicial.',
    ],
    accionesCriticas: [
      'Activar protocolo de contingencia operativa manual en el servicio afectado.',
      'Escalar de inmediato a la autoridad nacional de ciberseguridad (AGETIC / CERT) y al COE.',
      'Emitir comunicado de continuidad operativa coordinado con el ente regulador sectorial.',
    ],
  },
  ddos: {
    accionPrincipal: 'Activar mitigación anti-DDoS y filtrado de tráfico perimetral',
    accionesBase: [
      'Habilitar reglas de rate-limiting, geofencing temporal y filtrado en WAF/scrubbing center.',
      'Coordinar con los ISP y proveedores troncales el desvío de tráfico malicioso (BGP blackholing/scrubbing).',
      'Priorizar ancho de banda para servicios esenciales y portales críticos de atención ciudadana.',
    ],
    accionesCriticas: [
      'Activar infraestructura espejo de alta disponibilidad y páginas informativas estáticas de contingencia.',
      'Escalar a operadores nacionales de telecomunicaciones y autoridad sectorial (ASFI/ATT).',
      'Informar a la población los canales alternativos oficiales para evitar pánico bancario o saturación adicional.',
    ],
  },
  phishing: {
    accionPrincipal: 'Bloquear remitentes/dominios y restablecer credenciales comprometidas',
    accionesBase: [
      'Bloquear URLs, dominios e IPs de origen en el gateway de correo y proxy corporativo.',
      'Forzar cierre de sesiones activas, rotación de contraseñas y verificación MFA en cuentas afectadas.',
      'Emitir alerta temprana interna al personal técnico y administrativo sobre el señuelo detectado.',
    ],
    accionesCriticas: [
      'Auditar accesos recientes a sistemas críticos ante posible robo de credenciales privilegiadas.',
      'Aislar estaciones de trabajo que ejecutaron adjuntos sospechosos y escanear IOCs.',
      'Escalar al equipo de respuesta a incidentes (CSIRT) para caza de amenazas en la red.',
    ],
  },
  intrusion_scada: {
    accionPrincipal: 'Aislar red OT/SCADA y conmutar a control manual seguro',
    accionesBase: [
      'Desconectar pasarelas IT/OT sospechosas y bloquear accesos remotos a PLC/RTU de inmediato.',
      'Validar parámetros físicos de presión, flujo o tensión directamente en campo antes de operar.',
      'Preservar logs de controladores e historizadores SCADA sin reiniciar equipos críticos.',
    ],
    accionesCriticas: [
      'Conmutar la operación de válvulas, subestaciones o plantas a modo manual seguro con personal en sitio.',
      'Escalar inmediatamente al Comando de Crisis Nacional, Defensa Civil y Ministerio de Hidrocarburos/Energía.',
      'Activar protocolo de seguridad física y continuidad energética/hidrocarburífera nacional.',
    ],
  },
  desinformacion: {
    accionPrincipal: 'Comunicar a la población mediante canales oficiales verificados',
    accionesBase: [
      'Recopilar evidencia de cuentas coordinadas, narrativas falsas y canales de difusión.',
      'Publicar desmentido técnico claro y verificable desde los portales y redes oficiales del Estado.',
      'Articular vocería única con el Centro de Operaciones de Emergencia para evitar mensajes contradictorios.',
    ],
    accionesCriticas: [
      'Emitir alerta pública urgente para prevenir corridas bancarias, desabastecimiento o alteración del orden.',
      'Solicitar a plataformas digitales el retiro de contenido suplantado o campañas automatizadas maliciosas.',
      'Escalar al Comando de Crisis para monitoreo continuo de impacto social y estabilidad de servicios.',
    ],
  },
};

const CONTEXTO_SECTOR: Partial<Record<Sector, string>> = {
  energia: 'Priorizar estabilidad del Sistema Interconectado Nacional y respaldo de subestaciones.',
  banca: 'Coordinar con ASFI y entidades financieras para resguardar transacciones y liquidez digital.',
  hidrocarburos: 'Resguardar integridad física de ductos, refinerías y sistemas de telemetría YPFB.',
  telecomunicaciones: 'Asegurar redundancia de enlaces troncales y comunicación de emergencia.',
  salud: 'Proteger continuidad de hospitales, historias clínicas y sistemas de emergencia médica.',
  estado: 'Mantener disponibilidad de servicios ciudadanos esenciales y portales gubernamentales.',
};

export function generarRecomendacion(
  tipoAtaque: TipoAtaque,
  nivelRiesgo: NivelRiesgo,
  sector?: Sector
): Recomendacion {
  const plantilla = PLANTILLAS[tipoAtaque];
  const esSevero = nivelRiesgo === 'Alto' || nivelRiesgo === 'Critico';

  const accionesSugeridas = [...plantilla.accionesBase];
  if (esSevero) {
    accionesSugeridas.push(...plantilla.accionesCriticas);
  }
  if (sector && CONTEXTO_SECTOR[sector]) {
    accionesSugeridas.push(CONTEXTO_SECTOR[sector]!);
  }

  let prioridad = 'Normal (seguimiento programado)';
  let estadoSugerido: EstadoIncidente = 'en_analisis';

  if (nivelRiesgo === 'Critico') {
    prioridad = 'Inmediata (P1 - Respuesta crítica < 15 min)';
    estadoSugerido = 'en_analisis';
  } else if (nivelRiesgo === 'Alto') {
    prioridad = 'Alta (P2 - Contención prioritaria < 1 hora)';
    estadoSugerido = 'en_analisis';
  } else if (nivelRiesgo === 'Medio') {
    prioridad = 'Media (P3 - Mitigación planificada < 4 horas)';
    estadoSugerido = 'mitigado';
  } else {
    prioridad = 'Baja (P4 - Monitoreo y cierre preventivo)';
    estadoSugerido = 'mitigado';
  }

  const resumenTexto =
    `[${prioridad}] Acción principal recomendada: ${plantilla.accionPrincipal}. ` +
    accionesSugeridas.map((a, idx) => `${idx + 1}) ${a}`).join(' ');

  return {
    accionPrincipal: plantilla.accionPrincipal,
    prioridad,
    estadoSugerido,
    accionesSugeridas,
    resumenTexto,
  };
}
