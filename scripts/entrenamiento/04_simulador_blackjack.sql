-- DealerLab 09.6.6. MySQL 8.0. No modifica tablas de entrenamientos existentes.
USE dealerlab_db;
-- Replica el tipo del identificador de usuarios para garantizar compatibilidad del FK.
SET @tipo_usuario=(SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='usuarios' AND COLUMN_NAME='id_usuario');
SET @ddl=CONCAT('CREATE TABLE IF NOT EXISTS simulador_bj_preferencias (id_usuario ',@tipo_usuario,' NOT NULL PRIMARY KEY, configuracion JSON NOT NULL, actualizado TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), CONSTRAINT fk_simbj_preferencias_usuario FOREIGN KEY(id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
PREPARE dl_stmt FROM @ddl; EXECUTE dl_stmt; DEALLOCATE PREPARE dl_stmt;
SET @ddl=CONCAT('CREATE TABLE IF NOT EXISTS simulador_bj_rondas (id_usuario ',@tipo_usuario,' NOT NULL, id_ronda VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, informe JSON NOT NULL, creado TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY(id_usuario,id_ronda), INDEX idx_simbj_historial(id_usuario,creado,id_ronda), CONSTRAINT fk_simbj_rondas_usuario FOREIGN KEY(id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
PREPARE dl_stmt FROM @ddl; EXECUTE dl_stmt; DEALLOCATE PREPARE dl_stmt;
SET @ddl=CONCAT('CREATE TABLE IF NOT EXISTS simulador_bj_records (id_usuario ',@tipo_usuario,' NOT NULL, clave CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, id_ronda VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, PRIMARY KEY(id_usuario,clave), CONSTRAINT fk_simbj_record_ronda FOREIGN KEY(id_usuario,id_ronda) REFERENCES simulador_bj_rondas(id_usuario,id_ronda) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
PREPARE dl_stmt FROM @ddl; EXECUTE dl_stmt; DEALLOCATE PREPARE dl_stmt;
SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('simulador_bj_preferencias','simulador_bj_rondas','simulador_bj_records');
