-- ============================================================================
-- SATD - Datos Iniciales y de Prueba (database/seed.sql)
-- Escenario: Ola de ciberataques contra infraestructura crítica en Bolivia
-- ============================================================================

USE satd_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE bitacora;
TRUNCATE TABLE decisiones;
TRUNCATE TABLE incidentes;
TRUNCATE TABLE activos_criticos;
TRUNCATE TABLE usuarios;
TRUNCATE TABLE roles;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Roles del sistema
INSERT INTO roles (id, nombre, descripcion) VALUES
  (1, 'Administrador', 'Gestión integral de usuarios, activos críticos, incidentes, decisiones y bitácora.'),
  (2, 'Analista de Ciberseguridad', 'Registro, análisis técnico, evaluación de riesgo y seguimiento de incidentes y activos.'),
  (3, 'Comandante de Crisis', 'Supervisión estratégica, toma y registro oficial de decisiones del COE y auditoría.');

-- 2. Usuarios de prueba (contraseñas cifradas con bcrypt, costo 10)
-- Credenciales de prueba:
--   admin@coe.gob.bo       / Admin2026!
--   analista@coe.gob.bo    / Analista2026!
--   comandante@coe.gob.bo  / Comandante2026!
INSERT INTO usuarios (id, nombre, email, password_hash, rol_id, activo) VALUES
  (1, 'Ing. Carlos Mendoza', 'admin@coe.gob.bo', '$2b$10$TN41MqSL6vAj81KDrPU7GOBD3cO.EUD2Js9Rh4PdN2iM7Q/t/4yRK', 1, TRUE),
  (2, 'Lic. Valeria Quispe', 'analista@coe.gob.bo', '$2b$10$0FboHysX84apfkwaMRq8a.PzmXA8Tk1267QRxYie147TtRlkKewci', 2, TRUE),
  (3, 'Gral. Rodrigo Torrico', 'comandante@coe.gob.bo', '$2b$10$9CClU8SZr.dwEdVZqlsg.OGpxyjg0aBqAQnnEkwez6528A32WQ3Cq', 3, TRUE);

-- 3. Activos críticos nacionales (energía, banca, telecomunicaciones, hidrocarburos, salud, estado)
INSERT INTO activos_criticos (id, nombre, sector, criticidad, ubicacion, responsable, estado, descripcion) VALUES
  (1, 'Sistema SCADA Despacho Eléctrico Nacional (ENDE)', 'energia', 5, 'Cochabamba - Centro Nacional de Despacho', 'Dirección de Operaciones ENDE', 'comprometido', 'Control de subestaciones y distribución eléctrica troncal del SIN.'),
  (2, 'Red de Subestaciones Altiplano Norte', 'energia', 5, 'La Paz - El Alto', 'ELFEC / DELAPAZ', 'degradado', 'Distribución de media y alta tensión para el eje metropolitano.'),
  (3, 'Plataforma de Banca en Línea y Cámara de Compensación (ACH)', 'banca', 5, 'La Paz - Centro Financiero', 'Consorcio Bancario / ASFI', 'degradado', 'Portales transaccionales, transferencias interbancarias y pagos QR.'),
  (4, 'Portal Único de Trámites y Servicios del Estado', 'estado', 4, 'La Paz - Datacenter AGETIC', 'AGETIC / Ministerio de Gobierno', 'degradado', 'Servicios digitales ciudadanos, interoperabilidad y sede electrónica.'),
  (5, 'Sistema SCADA Oleoducto y Refinería Gualberto Villarroel', 'hidrocarburos', 5, 'Cochabamba - Valle Hermoso', 'YPFB Transporte & Refinación', 'comprometido', 'Control industrial PLC/RTU de válvulas, presión y almacenamiento de combustibles.'),
  (6, 'Backbone Nacional de Fibra Óptica y Enlaces Troncales', 'telecomunicaciones', 5, 'Eje Troncal La Paz - Cochabamba - Santa Cruz', 'ENTEL NOC Nacional', 'operativo', 'Red troncal nacional de conectividad e interconexión de datos.'),
  (7, 'Red Hospitalaria Nacional e Historias Clínicas (SUS)', 'salud', 4, 'Santa Cruz / Nacional', 'Ministerio de Salud', 'degradado', 'Sistemas de emergencias hospitalarias, laboratorio y despacho de ambulancias.'),
  (8, 'Sistema de Comunicación Institucional y Vocería Oficial COE', 'estado', 4, 'La Paz - Casa Grande del Pueblo', 'Dirección de Comunicación COE', 'operativo', 'Canales oficiales de información pública y alertas a la población.');

-- 4. Incidentes cibernéticos (12 incidentes cubriendo los 5 tipos de ataque del escenario)
INSERT INTO incidentes (
  id, codigo, titulo, descripcion, tipo_ataque, activo_id, reportado_por, asignado_a,
  probabilidad, impacto, puntaje_riesgo, nivel_riesgo, estado, fecha_deteccion
) VALUES
  (1, 'INC-2026-00110', 'Ransomware en servidores de despacho eléctrico',
   'Cifrado masivo de estaciones de ingeniería y servidores SCADA auxiliares de distribución eléctrica regional con nota de rescate.',
   'ransomware', 1, 2, 2, 5, 5, 25, 'Critico', 'en_analisis', DATE_SUB(NOW(), INTERVAL 4 HOUR)),

  (2, 'INC-2026-00215', 'Intrusión activa en red OT/SCADA de hidrocarburos',
   'Detección de comandos no autorizados hacia controladores PLC en estación de bombeo de hidrocarburos mediante túnel SSH persistente.',
   'intrusion_scada', 5, 2, 2, 4, 5, 20, 'Critico', 'abierto', DATE_SUB(NOW(), INTERVAL 3 HOUR)),

  (3, 'INC-2026-00322', 'Ataque DDoS volumétrico contra banca en línea',
   'Tráfico SYN/HTTP flood superior a 180 Gbps saturando enlaces de acceso de portales bancarios e impidiendo transferencias QR.',
   'ddos', 3, 2, 2, 5, 4, 20, 'Critico', 'en_analisis', DATE_SUB(NOW(), INTERVAL 5 HOUR)),

  (4, 'INC-2026-00431', 'DDoS coordinado a portales gubernamentales',
   'Caída intermitente del Portal Único del Estado y servicios de interoperabilidad por botnet distribuida.',
   'ddos', 4, 2, 2, 4, 4, 16, 'Alto', 'abierto', DATE_SUB(NOW(), INTERVAL 2 HOUR)),

  (5, 'INC-2026-00544', 'Campaña de desinformación sobre colapso bancario',
   'Difusión coordinada de cuentas automatizadas anunciando falso feriado bancario y congelamiento de cuentas para provocar pánico.',
   'desinformacion', 8, 3, 2, 5, 4, 20, 'Critico', 'abierto', DATE_SUB(NOW(), INTERVAL 90 MINUTE)),

  (6, 'INC-2026-00618', 'Ransomware en nodos administrativos hospitalarios',
   'Infección inicial contenida en dos hospitales de tercer nivel afectando módulos de facturación y reservas.',
   'ransomware', 7, 2, 2, 3, 4, 12, 'Alto', 'en_analisis', DATE_SUB(NOW(), INTERVAL 6 HOUR)),

  (7, 'INC-2026-00729', 'Spear-phishing dirigido a operadores de subestaciones',
   'Envío de correos falsificados simulando circulares del Ministerio de Energía con macros maliciosas para captura de credenciales.',
   'phishing', 2, 2, 2, 4, 3, 12, 'Alto', 'mitigado', DATE_SUB(NOW(), INTERVAL 10 HOUR)),

  (8, 'INC-2026-00837', 'Desinformación sobre desabastecimiento de combustible',
   'Circulación de audios y videos manipulados sobre supuesta explosión en refinería buscando generar filas masivas.',
   'desinformacion', 5, 3, 2, 4, 3, 12, 'Alto', 'abierto', DATE_SUB(NOW(), INTERVAL 70 MINUTE)),

  (9, 'INC-2026-00942', 'Escaneo e intento de intrusión en telemetría de fibra troncal',
   'Intentos repetidos de fuerza bruta sobre interfaces de gestión SNMP/SSH en nodos de borde del backbone nacional.',
   'intrusion_scada', 6, 2, 2, 2, 4, 8, 'Medio', 'mitigado', DATE_SUB(NOW(), INTERVAL 14 HOUR)),

  (10, 'INC-2026-01053', 'Campaña de phishing suplantando portal de salud SUS',
   'Sitio clonado solicitando actualización de datos médicos y credenciales de personal administrativo.',
   'phishing', 7, 2, 2, 3, 3, 9, 'Medio', 'mitigado', DATE_SUB(NOW(), INTERVAL 1 DAY)),

  (11, 'INC-2026-01164', 'Sondeo DDoS de baja intensidad en portal de vocería COE',
   'Picos menores de tráfico HTTP GET mitigados automáticamente por reglas de rate-limiting perimetral.',
   'ddos', 8, 2, 2, 2, 2, 4, 'Bajo', 'cerrado', DATE_SUB(NOW(), INTERVAL 2 DAY)),

  (12, 'INC-2026-01275', 'Correos phishing masivos con dominio similar a banca estatal',
   'Detección temprana en gateway antispam de dominio fraudulento antes de alcanzar buzones finales.',
   'phishing', 3, 2, 2, 1, 3, 3, 'Bajo', 'cerrado', DATE_SUB(NOW(), INTERVAL 3 DAY));

-- 5. Decisiones iniciales registradas en el COE
INSERT INTO decisiones (incidente_id, usuario_id, recomendacion_sistema, accion_tomada, justificacion, estado_resultante) VALUES
  (1, 3,
   '[Inmediata (P1 - Respuesta crítica < 15 min)] Acción principal recomendada: Aislar red afectada y activar respaldo en frío.',
   'Aislamiento de red SCADA regional y activación de despacho manual con respaldos en frío',
   'Se priorizó la continuidad del suministro eléctrico en el eje troncal evitando propagación del ransomware hacia subestaciones principales.',
   'en_analisis'),
  (3, 3,
   '[Inmediata (P1 - Respuesta crítica < 15 min)] Acción principal recomendada: Activar mitigación anti-DDoS y filtrado de tráfico perimetral.',
   'Activación de centro de limpieza BGP con operadores troncales y comunicado conjunto con ASFI',
   'Necesario restablecer disponibilidad de banca en línea y evitar alarma ciudadana ante demoras en pagos electrónicos.',
   'en_analisis'),
  (7, 1,
   '[Alta (P2 - Contención prioritaria < 1 hora)] Acción principal recomendada: Bloquear remitentes/dominios y restablecer credenciales comprometidas.',
   'Bloqueo de dominio malicioso en gateway y rotación forzosa de credenciales con MFA',
   'Contención preventiva aplicada a todo el personal operativo de subestaciones sin compromiso confirmado.',
   'mitigado'),
  (11, 3,
   '[Baja (P4 - Monitoreo y cierre preventivo)] Acción principal recomendada: Activar mitigación anti-DDoS y filtrado de tráfico perimetral.',
   'Mantenimiento de reglas de rate-limiting y cierre del incidente tras 48h de estabilidad',
   'El volumen de tráfico no afectó la disponibilidad del portal oficial de vocería.',
   'cerrado');

-- 6. Bitácora inicial de auditoría
INSERT INTO bitacora (usuario_id, accion, entidad, entidad_id, detalle, ip_origen) VALUES
  (1, 'INICIALIZACION_SISTEMA', 'sistema', NULL, 'Carga inicial de activos críticos y matriz operativa del COE Bolivia.', '127.0.0.1'),
  (2, 'CREAR_INCIDENTE', 'incidentes', 1, 'Registró incidente INC-2026-00110 (ransomware, riesgo Critico: 25)', '10.0.2.15'),
  (2, 'CREAR_INCIDENTE', 'incidentes', 2, 'Registró incidente INC-2026-00215 (intrusion_scada, riesgo Critico: 20)', '10.0.2.15'),
  (3, 'REGISTRAR_DECISION', 'decisiones', 1, 'Decisión sobre INC-2026-00110: Aislamiento de red SCADA regional -> estado en_analisis', '10.0.2.20'),
  (3, 'REGISTRAR_DECISION', 'decisiones', 2, 'Decisión sobre INC-2026-00322: Activación de limpieza BGP anti-DDoS -> estado en_analisis', '10.0.2.20'),
  (1, 'REGISTRAR_DECISION', 'decisiones', 3, 'Decisión sobre INC-2026-00729: Bloqueo y rotación MFA -> estado mitigado', '10.0.2.10');
