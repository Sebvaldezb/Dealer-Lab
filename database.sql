-- =========================================================
-- DEALERLAB
-- Sistema web de capacitacion y evaluacion de dealers
-- Base de datos: dealerlab_db
-- Motor: MySQL 8.0
-- Version del esquema: 1.0
-- =========================================================


-- =========================================================
-- CREACION DE LA BASE DE DATOS
-- =========================================================

CREATE DATABASE IF NOT EXISTS dealerlab_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE dealerlab_db;


-- =========================================================
-- 01. TABLA USUARIOS
-- =========================================================

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    rol ENUM(
        'administrador',
        'participante'
    ) NOT NULL DEFAULT 'participante',

    activo BOOLEAN NOT NULL DEFAULT TRUE,

    version_token INT UNSIGNED NOT NULL DEFAULT 1,

    fecha_registro DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================================
-- 02. TABLA JUEGOS
-- =========================================================

CREATE TABLE juegos (
    id_juego INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    reglas TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);


-- =========================================================
-- 03. TABLA VARIANTES
-- =========================================================

CREATE TABLE variantes (
    id_variante INT AUTO_INCREMENT PRIMARY KEY,
    id_juego INT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    version INT NOT NULL DEFAULT 1,
    reglas TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    UNIQUE (id_juego, nombre, version),
    UNIQUE (id_variante, id_juego),

    FOREIGN KEY (id_juego)
        REFERENCES juegos(id_juego),

    CHECK (version > 0)
);


-- =========================================================
-- 04. TABLA LECCIONES
-- =========================================================

CREATE TABLE lecciones (
    id_leccion INT AUTO_INCREMENT PRIMARY KEY,
    id_juego INT NOT NULL,
    id_variante INT NULL,
    titulo VARCHAR(150) NOT NULL,

    tipo ENUM(
        'teoria',
        'procedimiento'
    ) NOT NULL,

    contenido TEXT NOT NULL,
    orden INT NOT NULL DEFAULT 1,
    version INT NOT NULL DEFAULT 1,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    FOREIGN KEY (id_juego)
        REFERENCES juegos(id_juego),

    FOREIGN KEY (id_variante, id_juego)
        REFERENCES variantes(id_variante, id_juego),

    CHECK (orden > 0),
    CHECK (version > 0)
);


-- =========================================================
-- 05. TABLA PAGOS
-- =========================================================

CREATE TABLE pagos (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_variante INT NOT NULL,
    concepto VARCHAR(120) NOT NULL,
    numerador INT NOT NULL,
    denominador INT NOT NULL DEFAULT 1,
    condicion TEXT,

    FOREIGN KEY (id_variante)
        REFERENCES variantes(id_variante),

    CHECK (numerador >= 0),
    CHECK (denominador > 0)
);


-- =========================================================
-- 06. TABLA EJERCICIOS
-- =========================================================

CREATE TABLE ejercicios (
    id_ejercicio INT AUTO_INCREMENT PRIMARY KEY,
    id_juego INT NOT NULL,
    id_variante INT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,

    tipo ENUM(
        'calculo',
        'conteo',
        'chipeo',
        'denominaciones',
        'procedimiento',
        'teoria',
        'visual',
        'cartas'
    ) NOT NULL,

    dificultad ENUM(
        'basico',
        'intermedio',
        'avanzado'
    ) NOT NULL DEFAULT 'basico',

    formato_respuesta ENUM(
        'numerica',
        'opcion',
        'booleano',
        'secuencia',
        'fisica'
    ) NOT NULL,

    respuesta_esperada DECIMAL(12,2) NULL,
    fichas_objetivo INT NULL,
    tiempo_objetivo INT NULL,
    criterios JSON NULL,
    id_version_anterior INT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,

    FOREIGN KEY (id_juego)
        REFERENCES juegos(id_juego),

    FOREIGN KEY (id_variante, id_juego)
        REFERENCES variantes(id_variante, id_juego),

    FOREIGN KEY (id_version_anterior)
        REFERENCES ejercicios(id_ejercicio),

    CHECK (fichas_objetivo > 0),
    CHECK (tiempo_objetivo > 0)
);


-- =========================================================
-- 07. TABLA OPCIONES
-- =========================================================

CREATE TABLE opciones (
    id_opcion INT AUTO_INCREMENT PRIMARY KEY,
    id_ejercicio INT NOT NULL,
    texto TEXT NOT NULL,
    orden_correcto INT NULL,
    correcta BOOLEAN NOT NULL DEFAULT FALSE,

    FOREIGN KEY (id_ejercicio)
        REFERENCES ejercicios(id_ejercicio),

    CHECK (orden_correcto > 0)
);


-- =========================================================
-- 08. TABLA SESIONES
-- =========================================================

CREATE TABLE sesiones (
    id_sesion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,

    modo ENUM(
        'practica',
        'examen'
    ) NOT NULL DEFAULT 'practica',

    inicio DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    fin DATETIME NULL,

    UNIQUE (id_sesion, id_usuario),

    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario),

    CHECK (fin >= inicio)
);


-- =========================================================
-- 09. TABLA INTENTOS
-- =========================================================

CREATE TABLE intentos (
    id_intento INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_ejercicio INT NOT NULL,
    id_sesion INT NULL,

    respuesta_usuario DECIMAL(12,2) NULL,
    respuesta_json JSON NULL,
    contexto JSON NOT NULL,

    tiempo_segundos INT NOT NULL,
    cantidad_fichas INT NULL,
    cantidad_errores INT NULL,

    fecha DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_ejercicio)
        REFERENCES ejercicios(id_ejercicio),

    FOREIGN KEY (id_sesion, id_usuario)
        REFERENCES sesiones(id_sesion, id_usuario),

    CHECK (tiempo_segundos >= 0),
    CHECK (cantidad_fichas >= 0),
    CHECK (cantidad_errores >= 0)
);


-- =========================================================
-- 10. TABLA EVALUACIONES
-- =========================================================

CREATE TABLE evaluaciones (
    id_evaluacion INT AUTO_INCREMENT PRIMARY KEY,
    id_intento INT NOT NULL UNIQUE,
    id_instructor INT NULL,

    tipo_evaluacion ENUM(
        'automatica',
        'manual'
    ) NOT NULL,

    calificacion DECIMAL(5,2) NOT NULL,
    observaciones TEXT NULL,

    fecha DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    fecha_actualizacion DATETIME NULL,
    revision JSON NULL,

    FOREIGN KEY (id_intento)
        REFERENCES intentos(id_intento),

    FOREIGN KEY (id_instructor)
        REFERENCES usuarios(id_usuario),

    CHECK (calificacion BETWEEN 0 AND 100)
);


-- =========================================================
-- RESTRICCIONES ADICIONALES
-- =========================================================

ALTER TABLE evaluaciones
ADD CONSTRAINT chk_tipo_instructor
CHECK (
    (
        tipo_evaluacion = 'automatica'
        AND id_instructor IS NULL
    )
    OR
    (
        tipo_evaluacion = 'manual'
        AND id_instructor IS NOT NULL
    )
);


-- =========================================================
-- INDICES DE RENDIMIENTO
-- =========================================================

CREATE INDEX idx_intentos_usuario_fecha
ON intentos (id_usuario, fecha);

CREATE INDEX idx_intentos_ejercicio_fecha
ON intentos (id_ejercicio, fecha);

CREATE INDEX idx_ejercicios_juego_activo
ON ejercicios (id_juego, activo);

CREATE INDEX idx_evaluaciones_tipo_fecha
ON evaluaciones (tipo_evaluacion, fecha);


-- =========================================================
-- DATOS INICIALES
-- =========================================================

START TRANSACTION;


-- =========================================================
-- CATALOGO DE JUEGOS Y AREAS DE CAPACITACION
-- =========================================================

INSERT INTO juegos (nombre, descripcion)
VALUES
(
    'Blackjack',
    'Reglas, procedimientos y calculo de pagos.'
),
(
    'Texas Hold''em',
    'Jerarquia de manos, reparto y botes.'
),
(
    'Ultimate Texas Hold''em',
    'Procedimientos y tablas de pagos.'
),
(
    'Ruleta',
    'Tipos de jugadas, procedimientos y pagos.'
),
(
    'Chipeo',
    'Conteo, agrupacion y manipulacion de fichas.'
),
(
    'Manejo de cartas',
    'Barajeo, corte y reparto.'
);


-- =========================================================
-- VARIANTES INICIALES
-- =========================================================

-- Blackjack tradicional

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Blackjack 3:2'
FROM juegos
WHERE nombre = 'Blackjack';


-- Blackjack 6:5

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Blackjack 6:5'
FROM juegos
WHERE nombre = 'Blackjack';


-- Texas Hold'em tradicional

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Texas Hold''em tradicional'
FROM juegos
WHERE nombre = 'Texas Hold''em';


-- Ultimate Texas Hold'em

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Ultimate Texas Hold''em'
FROM juegos
WHERE nombre = 'Ultimate Texas Hold''em';


-- Ruleta europea

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Ruleta europea'
FROM juegos
WHERE nombre = 'Ruleta';


-- Ruleta americana

INSERT INTO variantes (id_juego, nombre)
SELECT id_juego, 'Ruleta americana'
FROM juegos
WHERE nombre = 'Ruleta';


-- =========================================================
-- EJERCICIO INICIAL DE CHIPEO
-- =========================================================

INSERT INTO ejercicios (
    id_juego,
    titulo,
    descripcion,
    tipo,
    dificultad,
    formato_respuesta,
    fichas_objetivo,
    tiempo_objetivo,
    criterios
)
SELECT
    id_juego,
    'Chipeo de 200 fichas',
    'Formar 10 stacks de 20 fichas en un maximo de 90 segundos.',
    'chipeo',
    'avanzado',
    'fisica',
    200,
    90,
    JSON_OBJECT(
        'cantidad_fichas', 200,
        'fichas_por_stack', 20,
        'stacks_requeridos', 10,
        'errores_permitidos', 0
    )
FROM juegos
WHERE nombre = 'Chipeo';


COMMIT;


-- =========================================================
-- VERIFICACION DE LA BASE DE DATOS
-- =========================================================

SHOW TABLES;


-- Verificar cantidad de tablas

SELECT COUNT(*) AS total_tablas
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'dealerlab_db'
AND TABLE_TYPE = 'BASE TABLE';


-- Verificar datos iniciales

SELECT
    (SELECT COUNT(*) FROM juegos) AS total_juegos,
    (SELECT COUNT(*) FROM variantes) AS total_variantes,
    (SELECT COUNT(*) FROM ejercicios) AS total_ejercicios;


-- Verificar el catalogo

SELECT * FROM juegos;


-- Verificar variantes

SELECT * FROM variantes;


-- Verificar ejercicios

SELECT * FROM ejercicios;


-- Verificar restricciones de evaluacion

SHOW CREATE TABLE evaluaciones;


-- Verificar indices adicionales

SELECT
    TABLE_NAME,
    INDEX_NAME,
    GROUP_CONCAT(
        COLUMN_NAME ORDER BY SEQ_IN_INDEX
    ) AS columnas
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'dealerlab_db'
AND INDEX_NAME IN (
    'idx_intentos_usuario_fecha',
    'idx_intentos_ejercicio_fecha',
    'idx_ejercicios_juego_activo',
    'idx_evaluaciones_tipo_fecha'
)
GROUP BY TABLE_NAME, INDEX_NAME;


-- =========================================================
-- FIN DEL SCRIPT
-- =========================================================