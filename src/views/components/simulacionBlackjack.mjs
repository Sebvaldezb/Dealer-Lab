// Actividades educativas deterministas, sin apuestas reales ni persistencia.
// Importes expresados en centavos; reglas didácticas: S17, empate = devolución,
// natural inicial no dividido, pagos ordinarios 1:1. Sin seguro en la mesa múltiple.
export function valorMano(cartas) {
    let total=0, ases=0;
    for(const c of cartas){
        if(!/^(A|[2-9]|10|J|Q|K)[♠♥♣♦]$/.test(c)) throw Error('Carta inválida');
        const r=c.slice(0,-1);
        if(r==='A'){ases++;total++;} else total+=['J','Q','K'].includes(r)?10:Number(r);
    }
    const suave=ases>0&&total+10<=21;
    if(suave)total+=10;
    return {total,suave,pasada:total>21,natural:cartas.length===2&&total===21};
}
export function accionDealer(cartas,h17=false){const h=valorMano(cartas);return h.pasada?'pasado':h.total<17||(h.total===17&&h.suave&&h17)?'pedir':'plantarse';}
export function liquidar(mano,dealer,ratio='3:2'){
    if(!['3:2','6:5'].includes(ratio)||!Number.isSafeInteger(mano.apuesta)||mano.apuesta<=0)throw Error('Configuración inválida');
    const j=valorMano(mano.cartas),d=valorMano(dealer),natural=j.natural&&!mano.dividida;
    let resultado,razon,neto;
    if(j.pasada){resultado='pierde';razon='El jugador superó 21; pierde aunque el dealer se pase.';neto=-mano.apuesta;}
    else if(d.natural){resultado=natural?'empate':'pierde';razon=natural?'Ambos tienen natural.':'El natural del dealer supera un 21 ordinario.';neto=natural?0:-mano.apuesta;}
    else if(natural){resultado='natural';razon='Natural inicial elegible; aplica el pago especial.';neto=ratio==='3:2'?mano.apuesta*3/2:mano.apuesta*6/5;}
    else if(d.pasada||j.total>d.total){resultado='gana';razon=d.pasada?'Dealer pasado y mano válida.':'El total válido supera al dealer.';neto=mano.apuesta;}
    else if(j.total===d.total){resultado='empate';razon='Totales iguales; devolución sin ganancia.';neto=0;}
    else {resultado='pierde';razon='El dealer tiene un total válido superior.';neto=-mano.apuesta;}
    if(!Number.isSafeInteger(neto))throw Error('Pago no representable en centavos');
    return {resultado,razon,neto,retorno:mano.apuesta+neto};
}
const m=(id,cartas,pesos,nota='',dividida=false)=>({id,cartas,apuesta:pesos*100,nota,dividida});
export const mesas=[
 {titulo:'Cuatro resultados en una ronda',descripcion:'Dealer termina en 18. Cada posición se liquida de manera independiente.',dealer:['10♣','8♦'],manos:[m('1',['K♠','9♥'],100),m('2',['Q♦','8♣'],150),m('3',['10♥','7♣'],75),m('4',['9♠','7♦','6♥'],50,'Pasada durante el turno del jugador')]},
 {titulo:'Naturales y manos pasadas',descripcion:'El dealer pide con 16 y se pasa. No devuelvas una apuesta de un jugador que ya perdió.',dealer:['9♣','7♠','8♥'],manos:[m('1',['A♠','K♥'],175),m('2',['10♦','6♣','7♥'],100),m('3',['Q♣','8♦'],200),m('4',['A♦','5♣','K♦'],125)]},
 {titulo:'División y doble',descripcion:'DAS autorizado. La posición 1 dividió ochos; la mano B dobló de 100 a 200. Dealer pidió con 16.',dealer:['6♦','10♣','2♥'],manos:[m('1A',['8♠','K♣'],100,'Mano dividida',true),{...m('1B',['8♥','3♦','10♠'],200,'Dividida y doblada; apuesta total',true),doblada:true},m('2',['A♣','Q♥'],125),m('3',['9♠','9♦'],75)]},
 {titulo:'Natural frente a 21 ordinario',descripcion:'El dealer pidió con 16 y terminó en 21 ordinario. El natural elegible conserva su pago especial.',dealer:['6♣','K♦','5♠'],manos:[m('1',['A♥','J♣'],250),m('2',['7♠','7♥','7♦'],100),m('3A',['A♣','10♦'],150,'As dividido: 21 ordinario',true),m('3B',['A♦','6♥'],150,'As dividido: 17 suave',true),m('4',['K♠','9♦'],100)]},
 {titulo:'Natural del dealer',descripcion:'Comprobación inicial de natural antes de acciones; no hay dobles ni divisiones. Solo apuesta principal.',dealer:['A♠','Q♦'],manos:[m('1',['A♥','K♣'],100),m('2',['10♠','9♦'],200),m('3',['A♣','8♥'],75),m('4',['J♠','J♦'],150)]}
];
export const denominaciones=[100000,50000,10000,2500,500,100,50];
export const pagos=[
 {titulo:'Natural 3:2',apuesta:17500,ratio:'3:2',objetivo:26250},
 {titulo:'Natural 3:2',apuesta:73500,ratio:'3:2',objetivo:110250},
 {titulo:'Natural 6:5',apuesta:12500,ratio:'6:5',objetivo:15000},
 {titulo:'Victoria ordinaria',apuesta:34500,ratio:'1:1',objetivo:34500},
 {titulo:'Natural 3:2',apuesta:183500,ratio:'3:2',objetivo:275250},
 {titulo:'Empate',apuesta:20000,ratio:'push',objetivo:0}
];
export function totalFichas(cantidades){return denominaciones.reduce((s,d,i)=>s+d*(cantidades[i]||0),0);}
export function ejemploFichas(objetivo){let resto=objetivo;return denominaciones.map(d=>{const n=Math.floor(resto/d);resto-=n*d;return n;});}
export const casos=[
 {titulo:'Señal ambigua',cartas:['10♠','6♥'],dealer:['6♣','?'],pregunta:'El jugador hace un gesto ambiguo antes de recibir otra carta. ¿Qué corresponde?',opciones:['Repartir inmediatamente','Aclarar la decisión según protocolo antes de repartir','Elegir por el jugador'],correcta:1,explicacion:'No interpretes una señal ambigua como autorización. Aclara y consulta supervisión si persiste la duda.',referencia:'Señales y comunicación de mesa'},
 {titulo:'17 duro',cartas:['10♠','7♥'],pregunta:'El dealer tiene 17 duro. ¿Qué hace en S17 y H17?',opciones:['Pide en H17','Pide en ambas','Se planta en ambas'],correcta:2,explicacion:'H17 únicamente modifica el 17 suave. Un 17 duro exige plantarse.',referencia:'Decisiones del jugador y reglas del dealer'},
 {titulo:'Pago incorrecto',cartas:['A♣','K♦'],pregunta:'Detectas un pago natural incorrecto antes de cerrar la ronda. ¿Cómo procedes?',opciones:['Detener la liquidación y aplicar el protocolo de corrección con supervisión','Compensar en la próxima ronda','Ignorarlo si la diferencia es pequeña'],correcta:0,explicacion:'Conserva la evidencia de la mano y sigue el procedimiento autorizado. No compenses errores en otra ronda.',referencia:'Incidencias avanzadas y trazabilidad'},
 {titulo:'As dividido',cartas:['A♠','Q♥'],pregunta:'La mano procede de una división de ases. Bajo reglas ordinarias, ¿cómo se clasifica?',opciones:['Natural 3:2','21 ordinario','Mano pasada'],correcta:1,explicacion:'Un 21 tras dividir no es un natural inicial en este modelo. Si gana, paga 1:1.',referencia:'División de manos y dobles: resolución avanzada'},
 {titulo:'Seguro',cartas:['A♦','?'],pregunta:'El dealer muestra un As. Se acepta seguro por $50. El dealer tiene natural. ¿Cuál es la ganancia del seguro a 2:1?',opciones:['$50','$150','$100'],correcta:2,explicacion:'La ganancia es $100. El retorno del seguro ganador incluye además los $50 originales.',referencia:'Seguro y even money'},
 {titulo:'Carta expuesta',cartas:['Q♣'],pregunta:'Durante el reparto se expone una carta por error. ¿Qué haces primero?',opciones:['Pausar y avisar según el protocolo del establecimiento','Reintroducirla sin aviso','Descartarla siempre'],correcta:0,explicacion:'El tratamiento depende de las reglas autorizadas y de la fase. Evita improvisar y conserva la situación.',referencia:'Incidencias, comunicación y protección del juego'},
 {titulo:'17 suave',cartas:['A♥','6♠'],pregunta:'El dealer tiene 17 suave en una mesa H17. ¿Qué debe hacer?',opciones:['Plantarse','Pedir','Preguntar al jugador'],correcta:1,explicacion:'H17 obliga a pedir en 17 suave; S17 obliga a plantarse. La regla está fijada por la mesa.',referencia:'Variantes, rendición y carta oculta'},
 {titulo:'Atención al jugador',cartas:[],pregunta:'Un jugador solicita información sobre ayuda para controlar su juego. ¿Qué corresponde?',opciones:['Prometer una recuperación de pérdidas','Recomendar una apuesta distinta','Escuchar con respeto y canalizar al personal o recurso autorizado'],correcta:2,explicacion:'La respuesta debe ser neutral, respetuosa y ajustada al protocolo de juego responsable; no se incentiva a seguir apostando.',referencia:'Atención al jugador y juego responsable'}
];
