-- DealerLab 09.1. Ejecutar con cuenta de administración. Respaldar primero.
USE dealerlab_db;
-- Verificar que las PK existentes sean INT con signo, tal como en el modelo original.
CREATE TABLE IF NOT EXISTS entrenamiento_sesiones (
 id_sesion INT NOT NULL PRIMARY KEY,
 id_ejercicio INT NOT NULL,
 motor VARCHAR(32) NOT NULL,
 version_motor INT NOT NULL,
 preguntas JSON NOT NULL,
 presentado DATETIME(3) NOT NULL,
 CONSTRAINT fk_entrenamiento_sesion FOREIGN KEY(id_sesion) REFERENCES sesiones(id_sesion),
 CONSTRAINT fk_entrenamiento_ejercicio FOREIGN KEY(id_ejercicio) REFERENCES ejercicios(id_ejercicio)
) ENGINE=InnoDB;
DROP PROCEDURE IF EXISTS dl_seed_entrenamiento_091;
DELIMITER $$
CREATE PROCEDURE dl_seed_entrenamiento_091()
BEGIN
 DECLARE b INT;
 DECLARE r INT;
 DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
 START TRANSACTION;
 SELECT id_juego INTO b FROM juegos WHERE nombre='Blackjack' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO r FROM juegos WHERE nombre='Ruleta' AND activo=1 FOR UPDATE;
 IF b IS NULL OR r IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Falta Blackjack o Ruleta activa'; END IF;
 INSERT INTO ejercicios(id_juego,titulo,descripcion,tipo,dificultad,formato_respuesta,criterios,activo)
 SELECT x.juego,x.titulo,x.descripcion,x.tipo,'basico',x.formato,JSON_OBJECT('motor',x.motor,'version',1),1
 FROM (SELECT b juego,'Sumas instantáneas' titulo,'Total de cartas con ases flexibles' descripcion,'visual' tipo,'numerica' formato,'sumas' motor
 UNION ALL SELECT b,'Resolución individual','Cobrar, empate o pagar','visual','opcion','manos'
 UNION ALL SELECT b,'Mesa de siete posiciones','Resolver de derecha a izquierda','visual','secuencia','mesa'
 UNION ALL SELECT b,'Pagos Blackjack 3:2','Ganancia neta en múltiplos de cinco','calculo','numerica','pagos'
 UNION ALL SELECT r,'Tablas de ruleta','Multiplicadores de capacitación del 1 al 20','calculo','numerica','ruleta') x
 WHERE NOT EXISTS(SELECT 1 FROM ejercicios e WHERE e.id_juego=x.juego AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))=x.motor AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1');
 IF (SELECT COUNT(*) FROM ejercicios WHERE activo=1 AND JSON_UNQUOTE(JSON_EXTRACT(criterios,'$.motor')) IN ('sumas','manos','mesa','pagos','ruleta') AND JSON_UNQUOTE(JSON_EXTRACT(criterios,'$.version'))='1' AND id_juego IN(b,r))<>5 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Catálogo incompleto, inactivo o duplicado'; END IF;
 COMMIT;
END$$
DELIMITER ;
CALL dl_seed_entrenamiento_091();
DROP PROCEDURE dl_seed_entrenamiento_091;
SELECT e.id_ejercicio,j.nombre,e.titulo,e.criterios FROM ejercicios e JOIN juegos j ON j.id_juego=e.id_juego WHERE JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) IN ('sumas','manos','mesa','pagos','ruleta') AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1';
-- La cuenta existente necesita SELECT,INSERT,UPDATE en la nueva tabla (si los permisos son por tabla).
