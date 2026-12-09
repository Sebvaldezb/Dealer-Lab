import { aleatorioSemilla, crearZapata, mezclar, generarMesa } from '../views/components/generadorBlackjack.mjs';
import { valorMano, accionDealer, liquidar } from '../views/components/simulacionBlackjack.mjs';
export const VERSION=1, CANTIDAD=10, UMBRAL=9;
export const COMPETENCIAS=[
 {id:'manos',nombre:'Lectura de manos',descripcion:'Valores, ases y totales de varias cartas.',repaso:'Reconocimiento de manos'},
 {id:'dealer',nombre:'Decisiones del dealer',descripcion:'Pedir, plantarse, natural y mano pasada en S17/H17.',repaso:'Reglas y decisiones'},
 {id:'liquidacion',nombre:'Liquidación de manos',descripcion:'Distinguir victoria, natural, empate y pérdida.',repaso:'Resolución de manos y control de pagos'},
 {id:'pagos',nombre:'Cálculo de pagos',descripcion:'Ganancia, retorno, 3:2, 6:5 y seguro 2:1.',repaso:'Cálculo de pagos'},
 {id:'metodo',nombre:'Método mental DealerLab',descripcion:'Tablas A y B, paridad y cálculo 3:2.',repaso:'Método DealerLab'}
];
const pick=(rng,a)=>a[Math.floor(rng()*a.length)];
const entero=(rng,a,b)=>a+Math.floor(rng()*(b-a+1));
const pesos=c=>(c/100).toFixed(2);
const numerica=(pregunta,answer,explicacion,extra={})=>({pregunta,tipo:'numero',answer:String(answer),explicacion,...extra});
const opcion=(rng,pregunta,answer,opciones,explicacion,extra={})=>({pregunta,tipo:'opcion',answer,opciones:mezclar(opciones,rng),explicacion,...extra});
const rango=c=>c.slice(0,-1);
export function generarEvaluacion(competencia,semilla){
 if(!COMPETENCIAS.some(c=>c.id===competencia))throw Error('Competencia inválida');
 const rng=aleatorioSemilla(semilla), preguntas=[], firmas=new Set();
 for(let i=0;i<CANTIDAD;i++){
  let q, firma;
  for(let intento=0;intento<200;intento++){
   const z=crearZapata(1,rng);let cartas=z.slice(0,entero(rng,2,5)).map(c=>c.cara);
   if(competencia==='manos'){
    // Alterna manos con ases y manos generales. Sin revelar total.
    if(i%2===0){const a=z.find(c=>rango(c.cara)==='A'&&!cartas.includes(c.cara));if(a)cartas[0]=a.cara;}
    const v=valorMano(cartas);q=numerica('¿Cuál es el total de la mano? Si se pasa, introduce igualmente el total.',v.total,`Total ${v.total}${v.suave?' suave':''}${v.pasada?'; mano pasada':''}. Los ases valen 11 cuando es posible sin pasar de 21.`,{cartas});
   } else if(competencia==='dealer'){
    const h17=i%2===0;
    // Casos terminales y frontera de 17, con palos variables.
    const suave17=[['A','6'],['A','2','4'],['A','3','3'],['A','A','5'],['A','2','2','2']];
    const duro17=[['10','7'],['K','7'],['9','8'],['6','5','6'],['10','2','5']];
    const pedir=[['9','7'],['10','5'],['6','9'],['2','5','8'],['A','4'],['A','5']];
    const natural=[['A','10'],['A','J'],['A','Q'],['A','K']];
    const pasado=[['10','6','8'],['9','7','K'],['8','8','Q'],['K','5','9']];
    const alto=[['8','10'],['9','Q'],['K','K'],['A','8'],['10','6','5']];
    const patrones=[suave17,suave17,duro17,pedir,natural,pasado,suave17,alto,pedir,duro17];
    const usadas=new Set();cartas=pick(rng,patrones[i]).map(r=>{const c=z.find(c=>rango(c.cara)===r&&!usadas.has(c.id));usadas.add(c.id);return c.cara;});const v=valorMano(cartas),a=v.natural?'Natural':({pedir:'Pedir',plantarse:'Plantarse',pasado:'Pasado'})[accionDealer(cartas,h17)];
    q=opcion(rng,`Regla ${h17?'H17':'S17'}. ¿Cuál es la acción o estado del dealer?`,a,['Pedir','Plantarse','Natural','Pasado'],`Total ${v.total}${v.suave?' suave':''}. ${h17?'H17 pide en 17 suave.':'S17 se planta en 17 suave.'} Resultado: ${a}.`,{cartas});
   } else if(competencia==='liquidacion'){
    const ratio=i%2?'6:5':'3:2';const r=generarMesa(entero(rng,0,0xffffffff),{nivel:'avanzado',ratio,barajas:6,h17:i%2===0});
    // Cuatro resultados, repetidos deliberadamente para cobertura; no solo manos comunes.
    const objetivo=['gana','empate','pierde','natural'][i%4];const m=r.manos.find(m=>liquidar(m,r.dealer,ratio).resultado===objetivo);
    if(!m)continue;
    const s=liquidar(m,r.dealer,ratio),labels={gana:'Pagar 1:1',empate:'Empate',pierde:'Cobrar',natural:'Pagar natural'};
    q=opcion(rng,`¿Cómo liquidas esta mano? ${m.dividida?'Mano dividida.':'Mano no dividida.'} Pago natural ${ratio}.`,labels[s.resultado],Object.values(labels),s.razon,{cartas:m.cartas,dealer:r.dealer});
   } else if(competencia==='pagos'){
    const a=entero(rng,1,400)*500,ratio=['3:2','6:5','2:1','1:1','empate'][i%5],retorno=i>=5;
    const g=ratio==='3:2'?a*3/2:ratio==='6:5'?a*6/5:ratio==='2:1'?a*2:ratio==='1:1'?a:0;
    const contexto=ratio==='2:1'?'Seguro ganador 2:1':ratio==='empate'?'Empate':ratio==='1:1'?'Victoria ordinaria 1:1':`Natural ganador ${ratio}`;
    q=numerica(`${contexto}. Importe original $${pesos(a)}. ¿${retorno?'Retorno total incluida la apuesta':'Ganancia neta sin devolver la apuesta'} en pesos?`,pesos(g+(retorno?a:0)),`Ganancia $${pesos(g)}; retorno $${pesos(a+g)}.`);
   } else {
    if(i<2){const n=entero(rng,0,20);q=numerica(`Tabla A: A(${n})`,15*n,`A(${n}) = ${n} × 15 = ${15*n}.`);}
    else if(i<4){const n=entero(rng,0,9);q=numerica(`Tabla B: B(${n})`,Math.floor(1.5*n),`Parte entera de ${n} × 1.5.`);}
    else if(i<6){const d=entero(rng,0,9),u=pick(rng,[0,5]),r=5*(d%2)+1.5*u,aj=r>=10?1:0;q=opcion(rng,`Decena ${d}, unidad ${u}. ¿Terminación del método?`,String(r-10*aj),['0','2.5','5','7.5'],`Residuo ${r}; ajuste +${aj}; terminación ${r-10*aj}.`);}
    else {const n=entero(rng,1,400)*5,h=Math.floor(n/100),d=Math.floor(n/10)%10,u=n%10,r=5*(d%2)+1.5*u,aj=r>=10?1:0;q=numerica(`Pago 3:2 de $${n}. Aplica el método DealerLab e introduce solo la ganancia.`,pesos(n*150),`A(${h})=${15*h}; B(${d})=${Math.floor(1.5*d)}; ajuste ${aj}; terminación ${r-10*aj}. Resultado $${pesos(n*150)}.`);}
   }
   firma=JSON.stringify([q.pregunta,q.cartas?.map(rango).sort(),q.dealer?.map(rango).sort()]);
   if(!firmas.has(firma))break;q=null;
  }
  if(!q)throw Error('No se logró generar variedad suficiente');firmas.add(firma);preguntas.push({...q,id:String(i+1)});
 }
 return mezclar(preguntas,rng);
}
export const publicas=qs=>qs.map(({answer,explicacion,...q})=>q);
function centavos(s){if(typeof s!=='string'||! /^-?\d{1,8}(?:[.,]\d{1,2})?$/.test(s.trim()))return null;const v=s.trim().replace(',','.');const [a,b='']=v.replace('-','').split('.');return (v.startsWith('-')?-1:1)*(Number(a)*100+Number(b.padEnd(2,'0')));}
export function corregir(qs,respuestas){
 if(!respuestas||typeof respuestas!=='object'||Array.isArray(respuestas)||Object.keys(respuestas).length!==qs.length)throw Error('Responde todas las preguntas.');
 const detalle=qs.map(q=>{const r=respuestas[q.id];if(typeof r!=='string'||r.length>100||!r.trim()||(q.tipo==='opcion'&&!q.opciones.includes(r))||(q.tipo==='numero'&&centavos(r)===null))throw Error('Respuesta inválida o incompleta.');const correcta=q.tipo==='numero'?centavos(r)===centavos(q.answer):r===q.answer;return {...q,respuesta:r,correcta};});
 return {aciertos:detalle.filter(q=>q.correcta).length,total:qs.length,detalle};
}
export function estadoCompetencia(ultimos){if(!ultimos.length)return 'Sin evidencia';if(ultimos.length>=2&&ultimos.slice(0,2).every(x=>Number(x.aciertos)>=UMBRAL&&Number(x.total)===CANTIDAD))return 'Dominio demostrado';return Number(ultimos[0].aciertos)>=UMBRAL?'En consolidación':'En desarrollo';}
