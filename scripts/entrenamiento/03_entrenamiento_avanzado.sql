-- DealerLab 09.3. Ejecutar como administrador después de 09.2.
USE dealerlab_db;
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
DROP TEMPORARY TABLE IF EXISTS dl_catalogo_093;
CREATE TEMPORARY TABLE dl_catalogo_093(motor VARCHAR(32) PRIMARY KEY,juego VARCHAR(100) NOT NULL,titulo VARCHAR(150) NOT NULL,formato VARCHAR(20) NOT NULL,nuevo TINYINT NOT NULL) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT INTO dl_catalogo_093 VALUES
('sumas','Blackjack','Sumas instantáneas','numerica',0),
('manos','Blackjack','Resolución individual','opcion',0),
('mesa','Blackjack','Mesa de siete posiciones','secuencia',0),
('pagos','Blackjack','Pagos Blackjack 3:2','numerica',0),
('ruleta','Ruleta','Tablas de ruleta','numerica',0),
('liquidacion','Blackjack','Liquidación Blackjack','numerica',0),
('ruleta_pagos','Ruleta','Pagos de ruleta','numerica',0),
('denominaciones','Chipeo','Conteo de fichas','numerica',0),
('holdem_showdown','Texas Hold''em','Showdown rápido','opcion',0),
('ultimate_ante','Ultimate Texas Hold''em','Resolución del Ante','opcion',0),
('chipeo_fisico','Chipeo','Chipeo físico','fisica',0),
('cartas_fisico','Manejo de cartas','Manejo físico de cartas','fisica',0),
('bj_acumulado','Blackjack','Total acumulativo','numerica',1),
('bj_dealer','Blackjack','Reglas del dealer H17/S17','opcion',1),
('bj_split_doble','Blackjack','Liquidación split y doble','numerica',1),
('bj_par','Blackjack','Par Perfecto','numerica',1),
('bj_lucky','Blackjack','Lucky Lucky','numerica',1),
('bj_seguro','Blackjack','Liquidación de seguro','numerica',1),
('ruleta_reconocer','Ruleta','Identificación de apuestas','opcion',1),
('ruleta_combinadas','Ruleta','Liquidación de apuestas combinadas','numerica',1),
('ruleta_externas','Ruleta','Pagos de apuestas externas','numerica',1),
('holdem_categoria','Texas Hold''em','Reconocimiento de combinación','opcion',1),
('holdem_botes','Texas Hold''em','Cálculo de botes y excedentes','numerica',1),
('ultimate_play','Ultimate Texas Hold''em','Resolución del Play','opcion',1),
('ultimate_blind','Ultimate Texas Hold''em','Pago del Blind','numerica',1),
('ultimate_trips','Ultimate Texas Hold''em','Pago de Trips','numerica',1),
('chipeo_cambio','Chipeo','Cambio de fichas','numerica',1);
DROP PROCEDURE IF EXISTS dl_seed_entrenamiento_093;
DELIMITER $$
CREATE PROCEDURE dl_seed_entrenamiento_093()
BEGIN
 DECLARE insertados INT DEFAULT 0;
 DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
 START TRANSACTION;
 SELECT id_juego FROM juegos WHERE nombre IN ('Blackjack','Ruleta','Texas Hold''em','Ultimate Texas Hold''em','Chipeo','Manejo de cartas') AND activo=1 ORDER BY id_juego FOR UPDATE;
 IF (SELECT COUNT(*) FROM dl_catalogo_093 x JOIN juegos j ON j.nombre=x.juego AND j.activo=1)<>27 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Faltan disciplinas activas'; END IF;
 INSERT INTO ejercicios(id_juego,titulo,descripcion,tipo,dificultad,formato_respuesta,criterios,activo)
 SELECT j.id_juego,x.titulo,CONCAT('Práctica dinámica: ',x.titulo),IF(x.formato='opcion','visual','calculo'),'intermedio',x.formato,JSON_OBJECT('motor',x.motor,'version',1),1
 FROM dl_catalogo_093 x JOIN juegos j ON j.nombre=x.juego AND j.activo=1
 WHERE x.nuevo=1 AND NOT EXISTS(SELECT 1 FROM ejercicios e WHERE e.id_juego=j.id_juego AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))=x.motor AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1');
 SET insertados=ROW_COUNT();
 IF (SELECT COUNT(*) FROM dl_catalogo_093 x JOIN juegos j ON j.nombre=x.juego AND j.activo=1 WHERE (SELECT COUNT(*) FROM ejercicios e WHERE e.id_juego=j.id_juego AND e.activo=1 AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))=x.motor AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1')=1)<>27 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Catálogo incompleto o duplicado; verificar 09.1 y 09.2'; END IF;
 COMMIT;
 SELECT 'CONFIRMADO' estado,insertados nuevos,27 total;
END$$
DELIMITER ;
CALL dl_seed_entrenamiento_093();
DROP PROCEDURE dl_seed_entrenamiento_093;
SELECT j.nombre,e.titulo,e.formato_respuesta,x.motor FROM dl_catalogo_093 x JOIN juegos j ON j.nombre=x.juego AND j.activo=1 JOIN ejercicios e ON e.id_juego=j.id_juego AND e.activo=1 AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))=x.motor AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1' ORDER BY j.id_juego,e.id_ejercicio;
DROP TEMPORARY TABLE IF EXISTS dl_catalogo_093;
