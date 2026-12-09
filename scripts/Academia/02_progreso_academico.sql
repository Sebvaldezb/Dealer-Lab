-- Ejecutar con cuenta administrativa después de confirmar 01. DDL confirma implícitamente.
USE dealerlab_db;
CREATE TABLE IF NOT EXISTS progreso_lecciones (
    id_usuario INT NOT NULL,
    id_leccion INT NOT NULL,
    estado ENUM('en_progreso','completada') NOT NULL DEFAULT 'en_progreso',
    primera_lectura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultima_lectura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_completada DATETIME NULL,
    PRIMARY KEY (id_usuario,id_leccion),
    CONSTRAINT fk_progreso_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    CONSTRAINT fk_progreso_leccion FOREIGN KEY (id_leccion) REFERENCES lecciones(id_leccion)
) ENGINE=InnoDB;
-- El progreso corresponde a la versión exacta de la lección; las versiones archivadas no suman al avance actual.
GRANT SELECT, INSERT, UPDATE ON dealerlab_db.progreso_lecciones TO 'dealerlab_app'@'%';
SHOW CREATE TABLE progreso_lecciones;
