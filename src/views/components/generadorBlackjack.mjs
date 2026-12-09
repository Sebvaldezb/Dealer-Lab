// DealerLab: generación reproducible de escenarios DIDÁCTICOS, no de apuestas reales.
// Todos los importes son centavos. El motor no guarda notas ni intentos.
import {valorMano, accionDealer, liquidar, denominaciones, ejemploFichas, casos} from './simulacionBlackjack.mjs';
export const VERSION_MOTOR = '1';
export const niveles = Object.freeze({
 basico: {min:2,max:3,apuestaMin:5,apuestaMax:200,especiales:false},
 intermedio: {min:3,max:4,apuestaMin:50,apuestaMax:1000,especiales:true},
 avanzado: {min:4,max:6,apuestaMin:100,apuestaMax:2000,especiales:true}
});
const rangos=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const palos=['♠','♥','♣','♦'];
const rango=c=>c.slice(0,-1);
const entero=(rng,a,b)=>a+Math.floor(rng()*(b-a+1));
const elegir=(rng,a)=>a[entero(rng,0,a.length-1)];
export function aleatorioSemilla(semilla){
 if(!Number.isInteger(semilla)||semilla<0||semilla>0xffffffff)throw Error('Semilla inválida: usa un entero de 0 a 4294967295.');
 let x=semilla>>>0;
 return ()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
export function mezclar(a,rng){const b=[...a];for(let i=b.length-1;i>0;i--){const j=entero(rng,0,i);[b[i],b[j]]=[b[j],b[i]];}return b;}
export function crearZapata(barajas,rng){
 if(![1,2,4,6,8].includes(barajas))throw Error('Cantidad de barajas inválida');
 return mezclar(Array.from({length:barajas},(_,b)=>rangos.flatMap(r=>palos.map(p=>({cara:r+p,id:`${b}:${r}${p}`})))).flat(),rng);
}
export function configurar(op={}){
 const {nivel='basico',ratio='3:2',h17=false,barajas=6}=op;
 if(!Object.hasOwn(niveles,nivel)||!['3:2','6:5'].includes(ratio)||typeof h17!=='boolean'||![1,2,4,6,8].includes(barajas))throw Error('Configuración inválida');
 return {nivel,ratio,h17,barajas};
}
const apuesta=(rng,c)=>{const n=niveles[c.nivel];return entero(rng,n.apuestaMin/5,n.apuestaMax/5)*500;};
function rondaUna(rng,c){
 const p=niveles[c.nivel],zapata=crearZapata(c.barajas,rng),extraidas=[];
 const sacar=()=>{const carta=zapata.pop();if(!carta)throw Error('Zapata agotada');extraidas.push(carta);return carta.cara;};
 const posiciones=Array.from({length:entero(rng,p.min,p.max)},(_,i)=>({id:String(i+1),cartas:[],apuesta:apuesta(rng,c),dividida:false,doblada:false,acciones:[]}));
 const dealer=[];
 for(let i=0;i<2;i++){posiciones.forEach(m=>m.cartas.push(sacar()));dealer.push(sacar());}
 const inicialDealer=[...dealer],naturalDealer=valorMano(dealer).natural,manos=[];
 function jugar(m,asDividido=false){
  if(asDividido){m.acciones.push('una carta tras dividir ases');return;}
  if(valorMano(m.cartas).natural&&!m.dividida)return;
  // Decisiones simuladas para crear variedad. NO son una tabla de estrategia básica.
  const v=valorMano(m.cartas);
  if(p.especiales&&m.cartas.length===2&&v.total>=9&&v.total<=11&&rng()<0.65){m.apuesta*=2;m.doblada=true;m.acciones.push('doblar');m.cartas.push(sacar());return;}
  const umbral=entero(rng,c.nivel==='basico'?15:12,19);
  while(valorMano(m.cartas).total<umbral){m.acciones.push('pedir');m.cartas.push(sacar());}
  if(!valorMano(m.cartas).pasada)m.acciones.push('plantarse');
 }
 for(const m of posiciones){
  if(naturalDealer){manos.push(m);continue;}
  if(p.especiales&&rango(m.cartas[0])===rango(m.cartas[1])&&rng()<(c.nivel==='avanzado'?1:0.7)){
   const [a,b]=m.cartas,as=rango(a)==='A';
   // Una sola división por posición, por rango. DAS permitido excepto ases divididos.
   for(const [letra,carta] of [['A',a],['B',b]]){
    const h={id:m.id+letra,cartas:[carta,sacar()],apuesta:m.apuesta,dividida:true,doblada:false,acciones:['dividir']};
    jugar(h,as);manos.push(h);
   }
  }else{jugar(m);manos.push(m);}
 }
 // Si nadie requiere comparación, el dealer no tiene que consumir más cartas.
 // Para este laboratorio de mesa FINAL descartamos esas rondas en vez de inventar un turno.
 if(!naturalDealer&&!manos.some(m=>{const v=valorMano(m.cartas);return !v.pasada&&(!v.natural||m.dividida);}))return null;
 if(!naturalDealer)while(accionDealer(dealer,c.h17)==='pedir')dealer.push(sacar());
 for(const m of manos){m.nota=[m.dividida?'Mano dividida':null,m.doblada?'Doblada · apuesta total':null].filter(Boolean).join(' · ')||'Mano final';}
 return {titulo:'Mesa generada',descripcion:`${posiciones.length} posiciones · ${manos.length} manos finales.`,dealer,inicialDealer,manos,extraidas,posiciones:posiciones.length,...c};
}
export function generarMesa(semilla,op={}){
 const c=configurar(op),rng=aleatorioSemilla(semilla);
 // En avanzado se buscan divisiones/dobles con más frecuencia; no se afirma que sea una muestra estadística uniforme.
 const priorizar=c.nivel==='avanzado'&&rng()<0.65;
 let alternativa=null;
 for(let i=0;i<80;i++){
  let r;try{r=rondaUna(rng,c);}catch(e){if(e.message==='Zapata agotada')continue;throw e;}if(!r)continue;
  alternativa??=r;
  if(!priorizar||r.manos.some(m=>m.dividida||m.doblada))return {...r,semilla,version:VERSION_MOTOR};
 }
 if(alternativa)return {...alternativa,semilla,version:VERSION_MOTOR};
 throw Error('No fue posible generar una mesa válida. Intenta otra semilla.');
}
export function generarPago(semilla,op={}){
 const c=configurar(op),rng=aleatorioSemilla(semilla),a=apuesta(rng,c);
 const ratio=elegir(rng,c.nivel==='basico'?['1:1',c.ratio]:['1:1',c.ratio,c.ratio,'push']);
 const objetivo=ratio==='push'?0:ratio==='1:1'?a:ratio==='3:2'?a*3/2:a*6/5;
 // Construir una solución testigo, luego añadir existencias. Nunca exigir un pago imposible.
 const base=ejemploFichas(objetivo),testigo=[...base];
 if(c.nivel!=='basico'){
  // Sustituir ocasionalmente una ficha por otras de menor valor.
  for(let i=0;i<denominaciones.length-1;i++)if(testigo[i]>0&&rng()<0.45){
   const d=denominaciones[i];
   // Hallar una denominación menor que divida exactamente; todas las denominaciones son múltiplos de 50.
   const j=denominaciones.findIndex((v,k)=>k>i&&d%v===0);
   if(j>=0){testigo[i]--;testigo[j]+=d/denominaciones[j];}
  }
 }
 const existencias=testigo.map((n,i)=>n+entero(rng,c.nivel==='basico'?2:0,c.nivel==='basico'?8:4));
 return {semilla,version:VERSION_MOTOR,titulo:ratio==='push'?'Empate':ratio==='1:1'?'Victoria ordinaria':`Natural ${ratio}`,apuesta:a,ratio,objetivo,existencias,testigo,nivel:c.nivel};
}
const pesos=n=>`$${(n/100).toFixed(2)}`;
function opciones(rng,correcta,otras){const valores=mezclar([correcta,...otras],rng);return {opciones:valores,correcta:valores.indexOf(correcta)};}
export function generarCaso(semilla,op={}){
 const c=configurar(op),rng=aleatorioSemilla(semilla);const tipo=entero(rng,0,c.nivel==='basico'?2:5);
 const z=crearZapata(c.barajas,rng),cartas=()=>[z.pop().cara,z.pop().cara];
 let dato;
 if(tipo===0){const mano=cartas();const v=valorMano(mano);const resp=`${v.total} puntos`;dato={titulo:'Valor de una mano',cartas:mano,pregunta:'¿Cuál es el total de esta mano, contando el As de manera válida?',...opciones(rng,resp,[`${v.total+1} puntos`,`${v.total+2} puntos`]),explicacion:`El total válido es ${v.total}${v.suave?' y la mano es suave':''}. Las figuras valen diez; el As vale 1 u 11 sin pasarse si es posible.`,referencia:'Valores de las cartas y tipos de manos'};}
 else if(tipo===1){const mano=cartas();const acc=accionDealer(mano,c.h17);dato={titulo:'Acción obligatoria del dealer',cartas:mano,pregunta:`Con regla ${c.h17?'H17':'S17'}, ¿qué corresponde al dealer con estas cartas? Si es natural, se resuelve como natural sin pedir.`,...opciones(rng,acc==='pedir'?'Pedir':'No pedir',['Decidir según el jugador',acc==='pedir'?'No pedir':'Pedir']),explicacion:`Total ${valorMano(mano).total}${valorMano(mano).suave?' suave':''}. ${c.h17?'H17 exige pedir en 17 suave.':'S17 exige plantarse en 17 suave.'} Por debajo de 17 se pide; por encima se planta.`,referencia:'Decisiones del jugador y reglas del dealer'};}
 else if(tipo===2||tipo===3){const a=apuesta(rng,c),r=tipo===3?'seguro':c.ratio;const g=r==='seguro'?2*a:r==='3:2'?a*3/2:a*6/5;dato={titulo:r==='seguro'?'Seguro ganador':'Pago de natural',cartas:[],pregunta:r==='seguro'?`El seguro autorizado es de ${pesos(a)}. El dealer tiene natural. ¿Cuánto es la ganancia del seguro 2:1, sin devolver la apuesta?`:`Una apuesta de ${pesos(a)} tiene natural elegible y gana ${r}. ¿Cuál es la ganancia, sin la apuesta original?`,...opciones(rng,pesos(g),[pesos(g+a),pesos(a)]),explicacion:`Ganancia ${pesos(g)}; retorno ${pesos(g+a)}. La apuesta original no es ganancia.`,referencia:r==='seguro'?'Seguro y even money':'Fundamentos del pago '+r};}
 else if(tipo===4){const a=apuesta(rng,c),r=generarMesa(semilla,c),m=elegir(rng,r.manos),s=liquidar({...m,apuesta:a},r.dealer,c.ratio);const correct=pesos(s.neto),alternas=[-a,0,a,a*3/2,a*6/5,a*2].filter(n=>n!==s.neto);dato={titulo:'Liquidación de una posición',cartas:m.cartas,dealer:r.dealer,pregunta:`Apuesta total ${pesos(a)}; ${m.dividida?'mano dividida (sin natural especial)':'mano no dividida'}; pago ${c.ratio}. ¿Cuál es el balance neto?`,...opciones(rng,correct,mezclar([...new Set(alternas)],rng).slice(0,2).map(pesos)),explicacion:s.razon+` Balance ${correct}.`,referencia:'Resolución de manos y control de pagos'};}
 else{const base=elegir(rng,casos.filter(x=>['Señal ambigua','Pago incorrecto','Carta expuesta','Atención al jugador'].includes(x.titulo)));dato={...base,...opciones(rng,base.opciones[base.correcta],base.opciones.filter((_,i)=>i!==base.correcta))};}
 return {...dato,semilla,version:VERSION_MOTOR,nivel:c.nivel};
}
// Firma de contenido, no de semilla. Los palos no cambian la solución matemática.
const ranks=a=>a.map(rango).sort().join(',');
export function firma(tipo,x){
 if(tipo==='mesa')return JSON.stringify([x.ratio,x.h17,ranks(x.dealer),x.manos.map(m=>[ranks(m.cartas),m.apuesta,m.dividida,m.doblada]).map(m=>JSON.stringify(m)).sort()]);
 if(tipo==='fichas')return JSON.stringify([x.ratio,x.apuesta]);
 if(tipo==='casos')return JSON.stringify([x.titulo,x.pregunta,ranks((x.cartas||[]).filter(c=>c!=='?')),ranks((x.dealer||[]).filter(c=>c!=='?')),x.opciones[x.correcta]]);
 throw Error('Actividad desconocida');
}
export const generar=(tipo,semilla,op)=>({mesa:generarMesa,fichas:generarPago,casos:generarCaso}[tipo])(semilla,op);
export function generarSinRepetir(tipo,op,recientes,nuevaSemilla,limite=50){
 if(!Array.isArray(recientes)||!Number.isInteger(limite)||limite<1)throw Error('Historial inválido');
 for(let i=0;i<160;i++){const escenario=generar(tipo,nuevaSemilla(),op),f=firma(tipo,escenario);if(!recientes.includes(f))return {escenario,recientes:[...recientes,f].slice(-limite)};}
 throw Error('No se encontró un escenario diferente. Cambia dificultad o reglas.');
}
