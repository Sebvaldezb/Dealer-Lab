-- DealerLab 09.2. Ejecutar con administrador, después de 01_entrenamiento.sql.
USE dealerlab_db;
DROP PROCEDURE IF EXISTS dl_seed_entrenamiento_092;
DELIMITER $$
CREATE PROCEDURE dl_seed_entrenamiento_092()
BEGIN
 DECLARE b,r,h,u,c,m INT;
 DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
 START TRANSACTION;
 SELECT id_juego INTO b FROM juegos WHERE nombre='Blackjack' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO r FROM juegos WHERE nombre='Ruleta' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO h FROM juegos WHERE nombre='Texas Hold''em' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO u FROM juegos WHERE nombre='Ultimate Texas Hold''em' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO c FROM juegos WHERE nombre='Chipeo' AND activo=1 FOR UPDATE;
 SELECT id_juego INTO m FROM juegos WHERE nombre='Manejo de cartas' AND activo=1 FOR UPDATE;
 IF b IS NULL OR r IS NULL OR h IS NULL OR u IS NULL OR c IS NULL OR m IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Faltan disciplinas activas'; END IF;
 INSERT INTO ejercicios(id_juego,titulo,descripcion,tipo,dificultad,formato_respuesta,fichas_objetivo,tiempo_objetivo,criterios,activo)
 SELECT x.juego,x.titulo,x.descripcion,x.tipo,'basico',x.formato,x.fichas,x.segundos,JSON_MERGE_PATCH(JSON_OBJECT('motor',x.motor,'version',1),x.extra),1
 FROM (SELECT b juego,'Liquidación Blackjack' titulo,'Ganancia neta de manos sin split ni doble' descripcion,'calculo' tipo,'numerica' formato,'liquidacion' motor,CAST(NULL AS SIGNED) fichas,CAST(NULL AS SIGNED) segundos,JSON_OBJECT() extra
 UNION ALL SELECT r,'Pagos de ruleta','Ganancia neta de apuestas internas','calculo','numerica','ruleta_pagos',NULL,NULL,JSON_OBJECT()
 UNION ALL SELECT c,'Conteo de fichas','Valor de grupos por denominación','denominaciones','numerica','denominaciones',NULL,NULL,JSON_OBJECT()
 UNION ALL SELECT h,'Showdown rápido','Comparación de dos manos','visual','opcion','holdem_showdown',NULL,NULL,JSON_OBJECT()
 UNION ALL SELECT u,'Resolución del Ante','Jugador activo y calificación del dealer','visual','opcion','ultimate_ante',NULL,NULL,JSON_OBJECT()
 UNION ALL SELECT c,'Chipeo físico','Agrupar 200 fichas en 10 stacks de 20','chipeo','fisica','chipeo_fisico',200,90,JSON_OBJECT('stack',20,'stacks',10,'errores_objetivo',0)
 UNION ALL SELECT m,'Manejo físico de cartas','Barajeo, corte, reparto y colocación','cartas','fisica','cartas_fisico',NULL,NULL,JSON_OBJECT('revision','manual')) x
 WHERE NOT EXISTS(SELECT 1 FROM ejercicios e WHERE e.id_juego=x.juego AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))=x.motor AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1');
 IF (SELECT COUNT(*) FROM ejercicios e WHERE e.activo=1 AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1' AND ((e.id_juego=b AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) IN ('sumas','manos','mesa','pagos','liquidacion')) OR (e.id_juego=r AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) IN ('ruleta','ruleta_pagos')) OR (e.id_juego=c AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) IN ('denominaciones','chipeo_fisico')) OR (e.id_juego=h AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))='holdem_showdown') OR (e.id_juego=u AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))='ultimate_ante') OR (e.id_juego=m AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor'))='cartas_fisico')))<>12 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Catálogo incompleto o duplicado; verifica 09.1 y 09.2'; END IF;
 COMMIT;
END$$
DELIMITER ;
CALL dl_seed_entrenamiento_092();
DROP PROCEDURE dl_seed_entrenamiento_092;
SELECT j.nombre,e.titulo,e.formato_respuesta,e.fichas_objetivo,e.tiempo_objetivo,JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) motor FROM ejercicios e JOIN juegos j ON j.id_juego=e.id_juego WHERE JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.version'))='1' AND JSON_UNQUOTE(JSON_EXTRACT(e.criterios,'$.motor')) IN ('sumas','manos','mesa','pagos','ruleta','liquidacion','ruleta_pagos','denominaciones','holdem_showdown','ultimate_ante','chipeo_fisico','cartas_fisico') ORDER BY j.id_juego,e.id_ejercicio;
