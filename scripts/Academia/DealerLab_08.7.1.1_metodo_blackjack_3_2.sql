-- DealerLab 08.7.1.1 | Complemento del manual 3:2, edicion 2.0
-- Ejecutar DESPUES de confirmar la transaccion de 08.7.1 (COMMIT).
-- Solo una sesion de escritura a la vez. Revisar y confirmar manualmente.
-- No modifica lecciones existentes ni pagos; no crea tablas.
USE dealerlab_db;
SET NAMES utf8mb4;
START TRANSACTION;
SET @bj = (SELECT CASE WHEN COUNT(*) = 1 THEN MIN(id_juego) ELSE NULL END
           FROM juegos WHERE nombre = 'Blackjack' AND activo = TRUE);
SET @v32 = (SELECT CASE WHEN COUNT(*) = 1 THEN MIN(id_variante) ELSE NULL END
            FROM variantes WHERE id_juego = @bj AND activo = TRUE AND version = 1 AND nombre LIKE '%3:2%');
SET @preparado = (@bj IS NOT NULL AND @v32 IS NOT NULL AND
    (SELECT COUNT(*) FROM lecciones WHERE id_juego=@bj AND id_variante=@v32
     AND titulo='Fundamentos del pago 3:2' AND version=1 AND activo=TRUE)=1);
SELECT @bj AS id_blackjack, @v32 AS id_3_2, @preparado AS precondiciones_correctas;
INSERT INTO lecciones (id_juego, id_variante, titulo, tipo, contenido, orden, version, activo)
SELECT @bj, @v32, s.titulo, 'teoria', s.contenido, s.orden, 1, TRUE
FROM (
    SELECT 'Método DealerLab 3:2 — descubrimiento y fundamento' AS titulo, 'OBJETIVO
Calcular la ganancia de un blackjack natural ganador elegible con rapidez, exactitud y mínima memorización. El método organiza el cálculo aritmético; no modifica las reglas del casino.

GANANCIA, NO RETORNO TOTAL
Ganancia = apuesta × 3/2 = apuesta + mitad de la apuesta. La devolución de la apuesta original no forma parte del resultado del método.

EL DESCUBRIMIENTO
45: separa 4 | 5. La mitad de 4 es 2; 4+2=6. Coloca 7.5 al final: 67.5. El 4 representa 40; su pago es 60. Los cinco restantes pagan 7.5.
35: separa 3 | 5. Redondea la mitad de 3 hacia arriba: 2; 3+2=5. Coloca 2.5 al final: 52.5. El 30 paga 45 y los 5 pagan 7.5: el 5 sobrante de 45 y los 7.5 forman 12.5, una decena adicional y 2.5 unidades.

COLOCAR NO ES SUMAR
12 | 7.5 significa 12×10+7.5=127.5, no 12+7.5. La parte izquierda cuenta decenas completas del pago.

RUTA DE APRENDIZAJE
Primero automatiza las cuatro reglas y las tablas A y B. Prioriza apuestas múltiplos de 5 hasta 2,000. Las cantidades superiores y el método de vecinos son extensiones. Comprueba siempre la elegibilidad del natural y las denominaciones autorizadas antes de liquidar un pago.' AS contenido, 11 AS orden
    UNION ALL
    SELECT 'Método DealerLab 3:2 — cuatro reglas de paridad', 'OBSERVA LA DECENA Y LA UNIDAD
Decenas pares: 0, 2, 4, 6, 8. Impares: 1, 3, 5, 7, 9.

REGLA 1: decena par + unidad 0 → final 0, sin ajuste.
REGLA 2: decena par + unidad 5 → final 7.5, sin ajuste.
REGLA 3: decena impar + unidad 0 → final 5, sin ajuste.
REGLA 4: decena impar + unidad 5 → final 2.5, sumar 1 al valor de B.

POR QUÉ
La apuesta es 100h + 10d + u. Su ganancia es 150h + 15d + 1.5u. El bloque 150h siempre contiene decenas completas. La parte 15d deja 0 unidades si d es par y 5 si es impar. Para u=5 añade 7.5. Solo la cuarta combinación llega a 12.5: una decena completa y 2.5 unidades. Ese es el ajuste +1.

EJEMPLOS
240 → 360; 245 → 367.5; 730 → 1095; 735 → 1102.5.
En 550 la decena es 5 (impar), no 0: final 5. En 505 la decena es 0 (par): final 7.5. La cifra de centenas no determina la terminación.

Las cuatro reglas resuelven apuestas terminadas en 0 o 5; para otros enteros usa el método de vecinos.', 12
    UNION ALL
    SELECT 'Método DealerLab 3:2 — tablas A y B', 'TABLA A: transforma el bloque de centenas en decenas completas del pago (×15).
  • 0 → 0 | 1 → 15 | 2 → 30 | 3 → 45
  • 4 → 60 | 5 → 75 | 6 → 90 | 7 → 105
  • 8 → 120 | 9 → 135 | 10 → 150 | 11 → 165
  • 12 → 180 | 13 → 195 | 14 → 210 | 15 → 225
  • 16 → 240 | 17 → 255 | 18 → 270 | 19 → 285
  • 20 → 300

TABLA B: transforma la decena; dígito + su mitad entera (redondeada hacia abajo).
  • 0 → 0 | 1 → 1 | 2 → 3 | 3 → 4 | 4 → 6
  • 5 → 7 | 6 → 9 | 7 → 10 | 8 → 12 | 9 → 13

POR QUÉ A ES ×15, NO ×150
700 paga 1050: contiene 105 decenas. A(7)=105. B(3)=4 porque 30 paga 45: son cuatro decenas y sobran cinco unidades. A y B se pueden sumar porque tienen la misma escala. La regla 4 agrega una decena cuando corresponde.

MEMORIZACIÓN
Prioriza A de 0 a 9 y B de 0 a 9. A de 10 a 20 es una extensión conveniente para cantidades hasta 2000. En B, 3→4 y 7→10; no redondees hacia arriba salvo el ajuste explícito de la regla 4. No necesitas una tabla distinta para cada apuesta.', 13
    UNION ALL
    SELECT 'Método DealerLab 3:2 — uno y dos dígitos', 'UN DÍGITO
Para apuestas positivas de 5 en 5 solo existe 5 → 7.50. Memorízalo directamente.

DOS DÍGITOS
1. Mira la decena d y recuerda B(d).
2. Si d es impar y la unidad es 5, añade 1 a B.
3. Coloca la terminación de la regla correspondiente.

Ejemplo 75: B(7)=10; +1=11; coloca 2.5 → 112.50. No necesitas A porque no hay centenas.

EJEMPLOS RAZONADOS
$10: A(0)=0; B(1)=1; 0+1=1; final 5.0 → $15.00.
$15: A(0)=0; B(1)=1 + 1; 0+2=2; final 2.5 → $22.50.
$20: A(0)=0; B(2)=3; 0+3=3; final 0.0 → $30.00.
$25: A(0)=0; B(2)=3; 0+3=3; final 7.5 → $37.50.
$35: A(0)=0; B(3)=4 + 1; 0+5=5; final 2.5 → $52.50.
$45: A(0)=0; B(4)=6; 0+6=6; final 7.5 → $67.50.
$50: A(0)=0; B(5)=7; 0+7=7; final 5.0 → $75.00.
$65: A(0)=0; B(6)=9; 0+9=9; final 7.5 → $97.50.
$70: A(0)=0; B(7)=10; 0+10=10; final 5.0 → $105.00.
$75: A(0)=0; B(7)=10 + 1; 0+11=11; final 2.5 → $112.50.
$80: A(0)=0; B(8)=12; 0+12=12; final 0.0 → $120.00.
$95: A(0)=0; B(9)=13 + 1; 0+14=14; final 2.5 → $142.50.

Atención: B y el ajuste cuentan decenas. En 95, B(9)=13, ajuste +1=14 y final 2.5 → 142.5, no 16.5.', 14
    UNION ALL
    SELECT 'Método DealerLab 3:2 — tres dígitos y una sola suma', 'EL MÉTODO OPTIMIZADO
Separa centenas | decenas | unidades. Transforma la centena con A, la decena con B, aplica el ajuste si corresponde y suma los dos valores. Coloca la terminación. La suma principal tiene un segundo sumando entre 0 y 14.

735, MÉTODO ORIGINAL
73 | 5. Redondea 73 a 74 para calcular su mitad, 37. Suma 73+37=110. Coloca 2.5 → 1102.50.

735, UNA SOLA SUMA
7 | 3 | 5. A(7)=105; B(3)=4; regla 4: +1. Suma 105+5=110. Coloca 2.5 → 1102.50. Ya no calculamos mitades de números grandes.

EJEMPLOS
$175: A(1)=15; B(7)=10 + 1; 15+11=26; final 2.5 → $262.50.
$245: A(2)=30; B(4)=6; 30+6=36; final 7.5 → $367.50.
$375: A(3)=45; B(7)=10 + 1; 45+11=56; final 2.5 → $562.50.
$550: A(5)=75; B(5)=7; 75+7=82; final 5.0 → $825.00.
$685: A(6)=90; B(8)=12; 90+12=102; final 7.5 → $1,027.50.
$695: A(6)=90; B(9)=13 + 1; 90+14=104; final 2.5 → $1,042.50.
$730: A(7)=105; B(3)=4; 105+4=109; final 5.0 → $1,095.00.
$735: A(7)=105; B(3)=4 + 1; 105+5=110; final 2.5 → $1,102.50.
$740: A(7)=105; B(4)=6; 105+6=111; final 0.0 → $1,110.00.
$745: A(7)=105; B(4)=6; 105+6=111; final 7.5 → $1,117.50.
$890: A(8)=120; B(9)=13; 120+13=133; final 5.0 → $1,335.00.
$995: A(9)=135; B(9)=13 + 1; 135+14=149; final 2.5 → $1,492.50.

Comprueba que 995 paga 1492.50: también puedes usar 1500−7.50 como verificación. No confundas la terminación con un sumando de las decenas.', 15
    UNION ALL
    SELECT 'Método DealerLab 3:2 — cuatro dígitos y dos bloques', 'HASTA 2000
Separa los dos primeros dígitos como bloque de centenas h; los otros dos se procesan con B y las cuatro reglas. A(h)=15h. Ejemplo 1375: 13 | 7 | 5. A(13)=195; B(7)=10+1=11. 195+11=206; coloca 2.5 → 2062.50.

EJEMPLOS
$1,125: A(11)=165; B(2)=3; 165+3=168; final 7.5 → $1,687.50.
$1,250: A(12)=180; B(5)=7; 180+7=187; final 5.0 → $1,875.00.
$1,345: A(13)=195; B(4)=6; 195+6=201; final 7.5 → $2,017.50.
$1,375: A(13)=195; B(7)=10 + 1; 195+11=206; final 2.5 → $2,062.50.
$1,685: A(16)=240; B(8)=12; 240+12=252; final 7.5 → $2,527.50.
$1,735: A(17)=255; B(3)=4 + 1; 255+5=260; final 2.5 → $2,602.50.
$1,835: A(18)=270; B(3)=4 + 1; 270+5=275; final 2.5 → $2,752.50.
$1,995: A(19)=285; B(9)=13 + 1; 285+14=299; final 2.5 → $2,992.50.
$2,000: A(20)=300; B(0)=0; 300+0=300; final 0.0 → $3,000.00.

POR ENCIMA DE 2000: SIN MEMORIZAR A HASTA 99
Alternativa A: calcula A(h) con h + mitad entera de h y coloca 0 si h es par, 5 si es impar. Ejemplo 6835: 68+34=102, coloca 0 → A(68)=1020. B(3)+1=5. 1020+5=1025, final 2.5 → 10252.50.
Alternativa B: separa millares y centenas. Para 6835, A(6)×10 + A(8) = 900+120=1020. Continúa con B y el ajuste. Elige según rapidez y precisión; no hay un ganador medido.
Ejemplo bloque impar: 9975, 99+49=148, coloca 5 → 1485; B(7)+1=11; 1496 | 2.5 → 14962.50.

$2,425: A(24)=360; B(2)=3; 360+3=363; final 7.5 → $3,637.50.
$3,565: A(35)=525; B(6)=9; 525+9=534; final 7.5 → $5,347.50.
$5,395: A(53)=795; B(9)=13 + 1; 795+14=809; final 2.5 → $8,092.50.
$6,825: A(68)=1,020; B(2)=3; 1,020+3=1,023; final 7.5 → $10,237.50.
$6,835: A(68)=1,020; B(3)=4 + 1; 1,020+5=1,025; final 2.5 → $10,252.50.
$9,975: A(99)=1,485; B(7)=10 + 1; 1,485+11=1,496; final 2.5 → $14,962.50.', 16
    UNION ALL
    SELECT 'Método DealerLab 3:2 — algoritmo del vecino impar', 'MÉTODO AVANZADO
Funciona para cualquier apuesta entera positiva, no solamente múltiplos de cinco. Reutiliza B sin nuevas tablas. Lee la apuesta original de derecha a izquierda; el vecino es siempre el dígito original inmediatamente a la izquierda. Usa un cero imaginario a la izquierda del primer dígito.

1. Busca B del dígito actual.
2. Añade 5 si el vecino izquierdo original es impar; si es par, añade 0.
3. Añade el acarreo recibido (0 o 1).
4. Escribe la unidad del resultado y lleva 1 cuando la suma alcanza 10.
5. Repite hacia la izquierda. Si sobra acarreo al final, colócalo delante. Añade .5 al resultado si la unidad ORIGINAL era impar; si era par, el pago es entero.

El +5 procede del vecino impar y el +1 procede del acarreo: no son intercambiables. El máximo de la suma es 13+5+1=19. El vecino nunca se toma del resultado ya escrito.

FUNDAMENTO
Al multiplicar por 1.5, cada dígito aporta su valor B a su posición y, si es impar, media unidad de esa posición equivale a 5 unidades de la posición inmediatamente inferior. Los acarreos se resuelven en base diez. La mitad de la unidad original, si es impar, deja .5.

EJEMPLOS PASO A PASO
$25
Actual 5, vecino 2: 7 + 0 + 0 = 7; escribe 7, lleva 0.
Actual 2, vecino 0: 3 + 0 + 0 = 3; escribe 3, lleva 0.
Resultado: $37.50.

$35
Actual 5, vecino 3: 7 + 5 + 0 = 12; escribe 2, lleva 1.
Actual 3, vecino 0: 4 + 0 + 1 = 5; escribe 5, lleva 0.
Resultado: $52.50.

$735
Actual 5, vecino 3: 7 + 5 + 0 = 12; escribe 2, lleva 1.
Actual 3, vecino 7: 4 + 5 + 1 = 10; escribe 0, lleva 1.
Actual 7, vecino 0: 10 + 0 + 1 = 11; escribe 1, lleva 1.
Resultado: $1,102.50.

$37,685
Actual 5, vecino 8: 7 + 0 + 0 = 7; escribe 7, lleva 0.
Actual 8, vecino 6: 12 + 0 + 0 = 12; escribe 2, lleva 1.
Actual 6, vecino 7: 9 + 5 + 1 = 15; escribe 5, lleva 1.
Actual 7, vecino 3: 10 + 5 + 1 = 16; escribe 6, lleva 1.
Actual 3, vecino 0: 4 + 0 + 1 = 5; escribe 5, lleva 0.
Resultado: $56,527.50.

$58,375
Actual 5, vecino 7: 7 + 5 + 0 = 12; escribe 2, lleva 1.
Actual 7, vecino 3: 10 + 5 + 1 = 16; escribe 6, lleva 1.
Actual 3, vecino 8: 4 + 0 + 1 = 5; escribe 5, lleva 0.
Actual 8, vecino 5: 12 + 5 + 0 = 17; escribe 7, lleva 1.
Actual 5, vecino 0: 7 + 0 + 1 = 8; escribe 8, lleva 0.
Resultado: $87,562.50.

$98,765
Actual 5, vecino 6: 7 + 0 + 0 = 7; escribe 7, lleva 0.
Actual 6, vecino 7: 9 + 5 + 0 = 14; escribe 4, lleva 1.
Actual 7, vecino 8: 10 + 0 + 1 = 11; escribe 1, lleva 1.
Actual 8, vecino 9: 12 + 5 + 1 = 18; escribe 8, lleva 1.
Actual 9, vecino 0: 13 + 0 + 1 = 14; escribe 4, lleva 1.
Resultado: $148,147.50.', 17
    UNION ALL
    SELECT 'Método DealerLab 3:2 — práctica y ficha rápida', 'ELIGE EL MÉTODO
5: recuerda 7.5. Dos dígitos: B + ajuste, final. Tres: A + B ajustada, final. Cuatro hasta 2000: dos bloques. Cuatro superiores: transforma el bloque con ×15 o separa posiciones. Cinco o más: vecinos (también sirve para cualquier entero).

FICHA RÁPIDA
A: 0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,285,300.
B: 0,1,3,4,6,7,9,10,12,13.
Par/0→0; par/5→7.5; impar/0→5; impar/5→2.5 y +1 a B.
Resultado = 10×(A+B+ajuste)+final.
Vecinos: B + 5 si vecino izquierdo impar + acarreo; escribe unidad, lleva decena, .5 si unidad original impar.

DETECCIÓN DE ERRORES
Comprueba que la terminación corresponda a la regla. Verifica que 3:2 sea mayor que la apuesta y menor que el doble para apuestas positivas. Confirma con apuesta + mitad cuando tengas dudas. No sumes la apuesta original al resultado. La comprobación de rango y terminación no garantiza exactitud.

100 EJERCICIOS DE PRÁCTICA (APUESTAS EN MÚLTIPLOS DE CINCO)
Resuelve por bloques y mide tu tiempo fuera de esta lección. Son ejercicios estáticos de teoría; el cronómetro y el registro de intentos se integrarán en el módulo práctico.
  5 | 30 | 55 | 80 | 85 | 110 | 135 | 160 | 165 | 190
  215 | 240 | 245 | 270 | 295 | 320 | 325 | 350 | 375 | 400
  405 | 430 | 455 | 480 | 485 | 510 | 535 | 560 | 565 | 590
  615 | 640 | 645 | 670 | 695 | 720 | 725 | 750 | 775 | 800
  805 | 830 | 855 | 880 | 885 | 910 | 935 | 960 | 965 | 990
  1,015 | 1,040 | 1,045 | 1,070 | 1,095 | 1,120 | 1,125 | 1,150 | 1,175 | 1,200
  1,205 | 1,230 | 1,255 | 1,280 | 1,285 | 1,310 | 1,335 | 1,360 | 1,365 | 1,390
  1,415 | 1,440 | 1,445 | 1,470 | 1,495 | 1,520 | 1,525 | 1,550 | 1,575 | 1,600
  1,605 | 1,630 | 1,655 | 1,680 | 1,685 | 1,710 | 1,735 | 1,760 | 1,765 | 1,790
  1,815 | 1,840 | 1,845 | 1,870 | 1,895 | 1,920 | 1,925 | 1,950 | 1,975 | 2,000

SOLUCIONES — GANANCIA, NO RETORNO TOTAL
  5 → 7.50 | 30 → 45.00 | 55 → 82.50 | 80 → 120.00
  85 → 127.50 | 110 → 165.00 | 135 → 202.50 | 160 → 240.00
  165 → 247.50 | 190 → 285.00 | 215 → 322.50 | 240 → 360.00
  245 → 367.50 | 270 → 405.00 | 295 → 442.50 | 320 → 480.00
  325 → 487.50 | 350 → 525.00 | 375 → 562.50 | 400 → 600.00
  405 → 607.50 | 430 → 645.00 | 455 → 682.50 | 480 → 720.00
  485 → 727.50 | 510 → 765.00 | 535 → 802.50 | 560 → 840.00
  565 → 847.50 | 590 → 885.00 | 615 → 922.50 | 640 → 960.00
  645 → 967.50 | 670 → 1,005.00 | 695 → 1,042.50 | 720 → 1,080.00
  725 → 1,087.50 | 750 → 1,125.00 | 775 → 1,162.50 | 800 → 1,200.00
  805 → 1,207.50 | 830 → 1,245.00 | 855 → 1,282.50 | 880 → 1,320.00
  885 → 1,327.50 | 910 → 1,365.00 | 935 → 1,402.50 | 960 → 1,440.00
  965 → 1,447.50 | 990 → 1,485.00 | 1,015 → 1,522.50 | 1,040 → 1,560.00
  1,045 → 1,567.50 | 1,070 → 1,605.00 | 1,095 → 1,642.50 | 1,120 → 1,680.00
  1,125 → 1,687.50 | 1,150 → 1,725.00 | 1,175 → 1,762.50 | 1,200 → 1,800.00
  1,205 → 1,807.50 | 1,230 → 1,845.00 | 1,255 → 1,882.50 | 1,280 → 1,920.00
  1,285 → 1,927.50 | 1,310 → 1,965.00 | 1,335 → 2,002.50 | 1,360 → 2,040.00
  1,365 → 2,047.50 | 1,390 → 2,085.00 | 1,415 → 2,122.50 | 1,440 → 2,160.00
  1,445 → 2,167.50 | 1,470 → 2,205.00 | 1,495 → 2,242.50 | 1,520 → 2,280.00
  1,525 → 2,287.50 | 1,550 → 2,325.00 | 1,575 → 2,362.50 | 1,600 → 2,400.00
  1,605 → 2,407.50 | 1,630 → 2,445.00 | 1,655 → 2,482.50 | 1,680 → 2,520.00
  1,685 → 2,527.50 | 1,710 → 2,565.00 | 1,735 → 2,602.50 | 1,760 → 2,640.00
  1,765 → 2,647.50 | 1,790 → 2,685.00 | 1,815 → 2,722.50 | 1,840 → 2,760.00
  1,845 → 2,767.50 | 1,870 → 2,805.00 | 1,895 → 2,842.50 | 1,920 → 2,880.00
  1,925 → 2,887.50 | 1,950 → 2,925.00 | 1,975 → 2,962.50 | 2,000 → 3,000.00

Entrena primero precisión y después velocidad. Repite los fallos aplicando la regla correcta. Las lecciones anteriores contienen ejemplos razonados por nivel. El método matemático no sustituye el protocolo del establecimiento.', 18
) AS s
WHERE @preparado = 1 AND NOT EXISTS (
    SELECT 1 FROM lecciones l WHERE l.id_juego=@bj AND l.id_variante=@v32
    AND l.titulo=s.titulo AND l.version=1
);
SELECT ROW_COUNT() AS lecciones_insertadas;
SELECT id_leccion, orden, titulo, version, activo, CHAR_LENGTH(contenido) AS caracteres
FROM lecciones WHERE id_juego=@bj AND id_variante=@v32
AND titulo LIKE 'Método DealerLab 3:2 — %' ORDER BY orden, id_leccion;
SELECT COALESCE(v.nombre,'General') AS modalidad, COUNT(*) AS total_lecciones
FROM lecciones l LEFT JOIN variantes v ON v.id_variante=l.id_variante
WHERE l.id_juego=@bj AND l.activo=TRUE GROUP BY v.id_variante,v.nombre;
-- Si precondiciones_correctas=1, no hay errores y aparecen las ocho nuevas lecciones:
-- COMMIT;
-- Si no: ROLLBACK;
