-- Ejecutar como administrador, en una conexión nueva sin transacciones abiertas.
-- DDL y GRANT tienen confirmación implícita. No usar START TRANSACTION.
USE dealerlab_db;
CREATE TABLE IF NOT EXISTS repaso_tarjetas (
    id_usuario INT NOT NULL,
    id_tarjeta VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    racha TINYINT UNSIGNED NOT NULL DEFAULT 0,
    total_repasos INT UNSIGNED NOT NULL DEFAULT 0,
    errores INT UNSIGNED NOT NULL DEFAULT 0,
    ultima_valoracion ENUM('otra_vez','dificil','bien') NOT NULL,
    ultima_revision DATETIME NOT NULL,
    proxima_revision DATETIME NOT NULL,
    PRIMARY KEY (id_usuario,id_tarjeta),
    CONSTRAINT fk_repaso_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    CONSTRAINT chk_repaso_racha CHECK (racha <= 5),
    CONSTRAINT chk_repaso_errores CHECK (errores <= total_repasos),
    INDEX idx_repaso_usuario_fecha (id_usuario,proxima_revision)
) ENGINE=InnoDB;
GRANT SELECT, INSERT, UPDATE ON dealerlab_db.repaso_tarjetas TO 'dealerlab_app'@'%';
SHOW CREATE TABLE repaso_tarjetas;
