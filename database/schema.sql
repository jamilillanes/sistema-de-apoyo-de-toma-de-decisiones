-- ============================================================================
-- SATD - Sistema de Apoyo a la Toma de Decisiones (Centro de Operaciones de Emergencia)
-- Script: database/schema.sql
-- Motor: MySQL 8.0+
-- ============================================================================

CREATE DATABASE IF NOT EXISTS satd_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Usuario dedicado para la aplicación (no usar root en producción/ejecución)
CREATE USER IF NOT EXISTS 'satd_app'@'localhost' IDENTIFIED BY 'SatdBolivia2026!';
CREATE USER IF NOT EXISTS 'satd_app'@'%' IDENTIFIED BY 'SatdBolivia2026!';
GRANT SELECT, INSERT, UPDATE, DELETE ON satd_db.* TO 'satd_app'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON satd_db.* TO 'satd_app'@'%';
FLUSH PRIVILEGES;

USE satd_db;

-- Eliminar tablas en orden inverso por claves foráneas (idempotente para reinstalación)
DROP TABLE IF EXISTS bitacora;
DROP TABLE IF EXISTS decisiones;
DROP TABLE IF EXISTS incidentes;
DROP TABLE IF EXISTS activos_criticos;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;

-- 1. Tabla de roles
CREATE TABLE roles (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla de usuarios
CREATE TABLE usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id INT UNSIGNED NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol
    FOREIGN KEY (rol_id) REFERENCES roles(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla de activos críticos nacionales
CREATE TABLE activos_criticos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  sector ENUM('energia', 'banca', 'telecomunicaciones', 'hidrocarburos', 'salud', 'estado') NOT NULL,
  criticidad TINYINT UNSIGNED NOT NULL CHECK (criticidad BETWEEN 1 AND 5),
  ubicacion VARCHAR(150) NOT NULL,
  responsable VARCHAR(120) NOT NULL,
  estado ENUM('operativo', 'degradado', 'comprometido', 'fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  descripcion TEXT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_activos_sector (sector),
  INDEX idx_activos_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabla de incidentes cibernéticos
CREATE TABLE incidentes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NOT NULL,
  tipo_ataque ENUM('ransomware', 'ddos', 'phishing', 'intrusion_scada', 'desinformacion') NOT NULL,
  activo_id INT UNSIGNED NOT NULL,
  reportado_por INT UNSIGNED NOT NULL,
  asignado_a INT UNSIGNED NULL,
  probabilidad TINYINT UNSIGNED NOT NULL CHECK (probabilidad BETWEEN 1 AND 5),
  impacto TINYINT UNSIGNED NOT NULL CHECK (impacto BETWEEN 1 AND 5),
  puntaje_riesgo TINYINT UNSIGNED NOT NULL CHECK (puntaje_riesgo BETWEEN 1 AND 25),
  nivel_riesgo ENUM('Bajo', 'Medio', 'Alto', 'Critico') NOT NULL,
  estado ENUM('abierto', 'en_analisis', 'mitigado', 'cerrado') NOT NULL DEFAULT 'abierto',
  fecha_deteccion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_incidentes_activo
    FOREIGN KEY (activo_id) REFERENCES activos_criticos(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_incidentes_reportado_por
    FOREIGN KEY (reportado_por) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_incidentes_asignado_a
    FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  INDEX idx_incidentes_tipo (tipo_ataque),
  INDEX idx_incidentes_nivel (nivel_riesgo),
  INDEX idx_incidentes_estado (estado),
  INDEX idx_incidentes_fecha (fecha_deteccion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabla de decisiones tomadas sobre incidentes
CREATE TABLE decisiones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  incidente_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  recomendacion_sistema TEXT NOT NULL,
  accion_tomada VARCHAR(255) NOT NULL,
  justificacion TEXT NOT NULL,
  estado_resultante ENUM('abierto', 'en_analisis', 'mitigado', 'cerrado') NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_decisiones_incidente
    FOREIGN KEY (incidente_id) REFERENCES incidentes(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_decisiones_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_decisiones_incidente (incidente_id),
  INDEX idx_decisiones_fecha (creado_en)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabla de bitácora de auditoría
CREATE TABLE bitacora (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  accion VARCHAR(120) NOT NULL,
  entidad VARCHAR(60) NOT NULL,
  entidad_id INT UNSIGNED NULL,
  detalle TEXT NOT NULL,
  ip_origen VARCHAR(45) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bitacora_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  INDEX idx_bitacora_fecha (creado_en),
  INDEX idx_bitacora_accion (accion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
