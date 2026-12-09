-- DealerLab 08.7.1 | Contenido inicial de Blackjack | UTF-8
-- Referencias generales: reglas de Colorado y Nueva York (no sustituyen las reglas locales).
-- https://www.law.cornell.edu/regulations/colorado/1-CCR-207-1-8
-- https://gaming.ny.gov/subchapter-b-casino-gaming-parts-5300-5330
-- Ejecutar en MySQL Workbench con una cuenta de escritura autorizada.
-- No ejecutar simultaneamente en varias sesiones. No modifica registros existentes.
-- Revisar resultados y ejecutar COMMIT aparte en la MISMA conexion; ante errores, ROLLBACK.
USE dealerlab_db;
SET NAMES utf8mb4;
START TRANSACTION;

-- Resolver IDs reales. Solo se aceptan coincidencias unicas activas de version 1.
SET @bj = (SELECT CASE WHEN COUNT(*) = 1 THEN MIN(id_juego) ELSE NULL END
           FROM juegos WHERE nombre = 'Blackjack' AND activo = TRUE);
SET @v32 = (SELECT CASE WHEN COUNT(*) = 1 THEN MIN(id_variante) ELSE NULL END
            FROM variantes WHERE id_juego = @bj AND activo = TRUE AND version = 1 AND nombre LIKE '%3:2%');
SET @v65 = (SELECT CASE WHEN COUNT(*) = 1 THEN MIN(id_variante) ELSE NULL END
            FROM variantes WHERE id_juego = @bj AND activo = TRUE AND version = 1 AND nombre LIKE '%6:5%');
SET @preparado = (@bj IS NOT NULL AND @v32 IS NOT NULL AND @v65 IS NOT NULL AND @v32 <> @v65);
SELECT @bj AS id_blackjack, @v32 AS id_3_2, @v65 AS id_6_5, @preparado AS precondiciones_correctas;

-- Si las precondiciones no se cumplen, ninguna de las dos inserciones agrega filas.
-- Lecciones: identificacion por juego, variante, titulo y version.
INSERT INTO lecciones (id_juego, id_variante, titulo, tipo, contenido, orden, version, activo)
SELECT @bj, s.id_variante, s.titulo, s.tipo, s.contenido, s.orden, 1, TRUE
FROM (
    SELECT NULL AS id_variante, 'Fundamentos del Blackjack' AS titulo, 'teoria' AS tipo, 'OBJETIVO
Comprender cómo se determina el resultado de una mano de Blackjack.

El jugador compite contra la mano del dealer, no contra los demás jugadores. El objetivo es obtener un total superior al del dealer sin superar 21. Un total superior a 21 se considera pasado (bust).

Un blackjack natural se forma con las dos cartas iniciales: un as y una carta de valor 10. Un 21 formado con tres o más cartas no es un blackjack natural. Las manos originadas por una división se liquidan conforme a las reglas particulares de la mesa.

RESULTADOS
• Mano ganadora ordinaria: ganancia 1:1 en las modalidades estándar de esta academia.
• Blackjack natural ganador: se aplica el pago anunciado en la mesa, 3:2 o 6:5.
• Empate (push): devolución de la apuesta, sin ganancia, cuando procede según las reglas.
• Mano perdedora: se recoge la apuesta correspondiente.

Ejemplo: una mano de 20 vence a una de 18. Si ambas manos ordinarias tienen 20, normalmente hay empate.

Antes de abrir una mesa, confirma las reglas y los procedimientos internos con el supervisor.' AS contenido, 1 AS orden
    UNION ALL
    SELECT NULL, 'Valores de las cartas y tipos de manos', 'teoria', 'VALORES
• Cartas 2 a 10: su valor numérico.
• J, Q y K: 10 puntos cada una.
• As: 1 u 11, utilizando el valor que permita obtener el mayor total válido sin exceder 21.

MANOS DURAS Y SUAVES
Una mano suave tiene un as que puede valer 11 sin superar 21. Una mano dura no tiene un as utilizable como 11.

Ejemplos:
A + 6 = 17 suave.
A + 6 + 10 = 17 duro.
A + A + 9 = 21 (11 + 1 + 9), no natural.
A + K = blackjack natural si son las dos cartas iniciales de una mano elegible.
8 + 7 + 9 = 24; mano pasada.

Práctica: identifica el total y el tipo de mano de A+5, A+5+9 y 10+Q. Soluciones: 16 suave, 15 duro y 20 duro.', 2
    UNION ALL
    SELECT NULL, 'Decisiones del jugador y reglas del dealer', 'teoria', 'DECISIONES DEL JUGADOR
Pedir (hit): solicitar otra carta.
Plantarse (stand): conservar la mano.
Doblar (double down): aumentar la apuesta conforme a la regla de mesa y recibir la carta adicional prevista por esa regla.
Dividir (split): separar un par elegible en dos manos con apuestas correspondientes.
Rendición y seguro: únicamente si la mesa los permite, siguiendo sus condiciones y pagos.

REGLAS DEL DEALER
El dealer no elige libremente cuándo pedir o plantarse. Debe seguir la regla de la mesa. En las modalidades estándar, pide con totales inferiores a 17 y se planta en manos duras de 17 a 21.
S17: se planta también con 17 suave.
H17: pide con 17 suave.

Ejemplo: A+6 es 17 suave. La actuación depende de si la mesa usa S17 o H17. Consulta siempre las reglas vigentes antes de repartir.', 3
    UNION ALL
    SELECT NULL, 'Procedimiento general de una ronda', 'procedimiento', 'SECUENCIA DIDÁCTICA DE REFERENCIA
1. Verifica que la mesa esté preparada y que las apuestas se encuentren dentro de los límites autorizados.
2. Cierra la recepción de apuestas según el protocolo de la casa.
3. Reparte las cartas iniciales conforme a la modalidad (con o sin carta oculta del dealer).
4. Aplica la comprobación de blackjack, el seguro u otros pasos especiales únicamente cuando corresponda a las reglas de mesa.
5. Atiende las decisiones de cada jugador en el orden establecido; controla las manos pasadas, divisiones y dobles.
6. Completa la mano del dealer conforme a la regla de 17 suave o duro y el protocolo de la modalidad.
7. Determina resultados y liquida las apuestas en el orden autorizado.
8. Retira las cartas, prepara la mesa y continúa según el procedimiento interno.

CONTROL PROFESIONAL
Mantén cartas y fichas visibles, evita manipular apuestas sin autorización y anuncia las decisiones según el protocolo. Ante un error de reparto, apuesta o pago, detén la acción afectada y llama al supervisor. No improvises una corrección.

La secuencia exacta, los gestos, el orden de pagos y la colocación de cartas deben validarse con el casino.', 4
    UNION ALL
    SELECT NULL, 'Resolución de manos y control de pagos', 'procedimiento', 'VERIFICACIÓN ANTES DE PAGAR
1. Identifica la mano y la apuesta que estás liquidando.
2. Confirma si es una mano ordinaria, un blackjack natural elegible, un empate o una pérdida.
3. Comprueba el multiplicador correspondiente y calcula la ganancia sin incluir la apuesta original.
4. Cuenta las fichas de pago según sus denominaciones y verifica el resultado antes de entregarlas.
5. Si hay dudas sobre reglas, fichas fraccionarias o redondeo, solicita al supervisor la instrucción autorizada.

Ejemplo: con una apuesta de $200 y una mano ganadora ordinaria 1:1, la ganancia es $200. El total que conserva el jugador es $400 incluyendo su apuesta.

Con un empate ordinario se devuelve o permanece la apuesta según el protocolo; no hay ganancia. Si ambas manos tienen blackjack natural, normalmente es un empate. Una mano pasada pierde aunque el dealer se pase después, en la modalidad estándar.

No confundas ganancia con retorno total. No uses el multiplicador de blackjack para cualquier mano de 21.', 5
    UNION ALL
    SELECT @v32, 'Fundamentos del pago 3:2', 'teoria', 'SIGNIFICADO DEL PAGO
Por cada 2 unidades apostadas, la ganancia de un blackjack natural ganador elegible es de 3 unidades.

Ganancia = apuesta × 3 / 2 = apuesta × 1.5.
Retorno total = apuesta + ganancia.

MÉTODO BÁSICO
Suma a la apuesta su mitad: ganancia = apuesta + apuesta / 2.

Ejemplo: $735 → mitad $367.50 → ganancia $1,102.50 → retorno total $1,837.50.

El resultado es matemático. El uso de denominaciones fraccionarias o cualquier regla de redondeo requiere autorización del casino. Si el dealer también tiene blackjack natural, se aplica la regla de empate correspondiente.', 6
    UNION ALL
    SELECT @v32, 'Cálculo mental y reglas de paridad', 'teoria', 'MÉTODO DEALERLAB: CUATRO TERMINACIONES
Para apuestas que terminan en 0 o 5, observa la paridad de la cifra de las decenas. Las cuatro reglas permiten anticipar los últimos dígitos de la ganancia 3:2.

Decena par + unidad 0 → termina en 0.
Decena par + unidad 5 → termina en 7.5.
Decena impar + unidad 0 → termina en 5.
Decena impar + unidad 5 → termina en 2.5, con un acarreo de una decena en el cálculo por bloques.

FUNDAMENTO
Escribe la apuesta como 10n + u, donde n contiene todas las decenas completas y u vale 0 o 5.
Ganancia = 15n + 1.5u.
Si n es par, 15n termina en 0; si es impar, termina en 5. Cuando u=5 se suman 7.5. En el último caso, 5+7.5=12.5, por eso aparece el acarreo.

Ejemplos:
240 → 15×24 = 360.
245 → 360+7.5 = 367.5.
730 → 15×73 = 1095.
735 → 1095+7.5 = 1102.5.

Para verificar cualquier resultado, usa apuesta + mitad. La terminación por sí sola no determina la ganancia completa. Los métodos por bloques y el algoritmo avanzado se ampliarán en lecciones específicas.', 7
    UNION ALL
    SELECT @v32, 'Ejercicios resueltos de pagos 3:2', 'teoria', 'PRÁCTICA DE CÁLCULO MENTAL
Calcula exclusivamente la ganancia, sin sumar la apuesta original. Resuelve antes de leer la solución.

Apuestas: $175, $245, $375, $550, $685, $695, $730, $735, $740, $745, $890, $995, $1,125, $1,250, $1,345, $1,735, $1,995 y $2,000.

SOLUCIONES (apuesta + mitad)
175 + 87.5 = 262.5
245 + 122.5 = 367.5
375 + 187.5 = 562.5
550 + 275 = 825
685 + 342.5 = 1027.5
695 + 347.5 = 1042.5
730 + 365 = 1095
735 + 367.5 = 1102.5
740 + 370 = 1110
745 + 372.5 = 1117.5
890 + 445 = 1335
995 + 497.5 = 1492.5
1125 + 562.5 = 1687.5
1250 + 625 = 1875
1345 + 672.5 = 2017.5
1735 + 867.5 = 2602.5
1995 + 997.5 = 2992.5
2000 + 1000 = 3000

Prioriza la precisión. Después practica el mismo conjunto con cronómetro y registra los errores para revisar el método.', 8
    UNION ALL
    SELECT @v65, 'Fundamentos del pago 6:5', 'teoria', 'SIGNIFICADO DEL PAGO
Por cada 5 unidades apostadas, la ganancia de un blackjack natural ganador elegible es de 6 unidades.
Ganancia = apuesta × 6/5 = apuesta × 1.2.

MÉTODO MENTAL
Calcula una quinta parte de la apuesta y súmala a la apuesta original. Otra opción: calcula 10% y duplícalo para obtener 20%.

Ejemplo: $735 / 5 = $147; $735 + $147 = $882 de ganancia. Retorno total = $1,617.

DIFERENCIA ENTRE MODALIDADES
Para una apuesta de $100, el pago 3:2 es $150 de ganancia y el 6:5 es $120. Confirma siempre el pago indicado en la mesa. No utilices las reglas de terminaciones de 3:2 en 6:5.', 9
    UNION ALL
    SELECT @v65, 'Ejercicios resueltos de pagos 6:5', 'teoria', 'PRÁCTICA
Calcula la ganancia de blackjack natural para las apuestas: $25, $175, $245, $375, $550, $695, $735, $890, $1,345 y $2,000.

SOLUCIONES (apuesta + quinta parte)
25 + 5 = 30
175 + 35 = 210
245 + 49 = 294
375 + 75 = 450
550 + 110 = 660
695 + 139 = 834
735 + 147 = 882
890 + 178 = 1068
1345 + 269 = 1614
2000 + 400 = 2400

Para apuestas múltiplos de 5, la ganancia 6:5 es un número entero. Verifica la cantidad antes de entregar fichas. La liquidación de apuestas no elegibles para blackjack natural sigue las reglas correspondientes.', 10
) AS s
WHERE @preparado = 1
AND NOT EXISTS (
    SELECT 1 FROM lecciones l
    WHERE l.id_juego = @bj AND l.id_variante <=> s.id_variante
      AND l.titulo = s.titulo AND l.version = 1
);
SELECT ROW_COUNT() AS lecciones_insertadas;

-- Pagos: ganancia neta, no retorno total. Seguro y apuestas laterales quedan pendientes.
INSERT INTO pagos (id_variante, concepto, numerador, denominador, condicion)
SELECT s.id_variante, s.concepto, s.numerador, s.denominador, s.condicion
FROM (
    SELECT @v32 AS id_variante, 'Blackjack natural' AS concepto, 3 AS numerador, 2 AS denominador,
           'Natural ganador elegible según reglas de mesa; ganancia sin apuesta original.' AS condicion
    UNION ALL SELECT @v32, 'Mano ganadora ordinaria', 1, 1, 'Mano ganadora ordinaria; ganancia sin apuesta original.'
    UNION ALL SELECT @v65, 'Blackjack natural', 6, 5, 'Natural ganador elegible según reglas de mesa; ganancia sin apuesta original.'
    UNION ALL SELECT @v65, 'Mano ganadora ordinaria', 1, 1, 'Mano ganadora ordinaria; ganancia sin apuesta original.'
) AS s
WHERE @preparado = 1
AND NOT EXISTS (
    SELECT 1 FROM pagos p WHERE p.id_variante = s.id_variante AND p.concepto = s.concepto
);
SELECT ROW_COUNT() AS pagos_insertados;

-- Resultados de revision ANTES de confirmar.
SELECT l.id_leccion, l.orden, l.titulo, l.tipo,
       COALESCE(v.nombre, 'General') AS modalidad, l.version, l.activo
FROM lecciones l LEFT JOIN variantes v ON v.id_variante = l.id_variante
WHERE l.id_juego = @bj ORDER BY l.orden, l.id_leccion;

SELECT v.nombre AS variante, p.concepto, p.numerador, p.denominador, p.condicion
FROM pagos p JOIN variantes v ON v.id_variante = p.id_variante
WHERE v.id_variante IN (@v32, @v65) ORDER BY v.id_variante, p.id_pago;

-- Si precondiciones_correctas = 1, no hubo errores y los resultados son correctos:
-- COMMIT;
-- En otro caso: ROLLBACK;
-- No cerrar la conexion ni ejecutar otros scripts antes de decidir.
