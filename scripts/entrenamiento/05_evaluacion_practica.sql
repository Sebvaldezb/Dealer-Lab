-- DealerLab 10.1. Ejecutar una vez (idempotente). MySQL 8.
USE dealerlab_db;
SET @tipo_usuario=(SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='usuarios' AND COLUMN_NAME='id_usuario');
SET @ddl=CONCAT('CREATE TABLE IF NOT EXISTS evaluacion_practica_intentos (id_evaluacion BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, id_usuario ',@tipo_usuario,' NOT NULL, modo VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, version INT UNSIGNED NOT NULL, datos JSON NOT NULL, cerrada TINYINT NOT NULL DEFAULT 0, creado TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3), INDEX idx_eval_usuario_estado(id_usuario,cerrada,id_evaluacion), INDEX idx_eval_perfil(id_usuario,modo,version), CONSTRAINT fk_eval_practica_usuario FOREIGN KEY(id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
PREPARE dl_stmt FROM @ddl; EXECUTE dl_stmt; DEALLOCATE PREPARE dl_stmt;
SHOW COLUMNS FROM evaluacion_practica_intentos;
