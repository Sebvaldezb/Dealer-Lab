-- Ejecutar como administrador en una conexión nueva. DDL con commit implícito.
USE dealerlab_db;
CREATE TABLE IF NOT EXISTS evaluaciones_competencias (
 id_evaluacion CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 id_usuario INT NOT NULL,
 competencia VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 version_motor SMALLINT UNSIGNED NOT NULL,
 preguntas JSON NOT NULL,
 resultado JSON NULL,
 aciertos TINYINT UNSIGNED NULL,
 total TINYINT UNSIGNED NOT NULL,
 inicio DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 fin DATETIME(6) NULL,
 pendiente TINYINT GENERATED ALWAYS AS (IF(fin IS NULL,1,NULL)) STORED,
 UNIQUE KEY uq_competencia_pendiente (id_usuario,competencia,pendiente),
 KEY idx_competencia_historial (id_usuario,competencia,fin),
 CONSTRAINT fk_competencia_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
 CONSTRAINT chk_competencia_puntaje CHECK (aciertos IS NULL OR aciertos <= total)
) ENGINE=InnoDB;
GRANT SELECT, INSERT, UPDATE ON dealerlab_db.evaluaciones_competencias TO 'dealerlab_app'@'%';
SHOW CREATE TABLE evaluaciones_competencias;
