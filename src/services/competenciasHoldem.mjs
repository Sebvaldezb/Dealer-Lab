import { generarMesa, mejorMano, showdown, CATEGORIAS, BARAJA } from '../views/components/holdemManos.mjs';
import { posiciones } from '../views/components/holdemTurnos.mjs';
import { calcularBotes, analizarAllIn } from '../views/components/holdemBotesLaterales.mjs';
import { CASOS, crearIncidencia } from '../views/components/holdemIncidencias.mjs';
import { publicas, corregir, estadoCompetencia, VERSION, CANTIDAD } from './competenciasBlackjack.mjs';
export {publicas, corregir, estadoCompetencia, VERSION, CANTIDAD};
export const COMPETENCIAS=[
 {id:'he_manos',nombre:'Lectura de manos y showdown',descripcion:'Mejores cinco cartas, categorías, kickers y empates.',repaso:'Jerarquía de manos'},
 {id:'he_turnos',nombre:'Posiciones y reparto',descripcion:'Botón, ciegas, heads-up y orden de actuación.',repaso:'Posiciones y turnos'},
 {id:'he_apuestas',nombre:'Control de apuestas',descripcion:'Call, incrementos completos, subidas mínimas y reapertura.',repaso:'Control de apuestas'},
 {id:'he_botes',nombre:'All-in y botes laterales',descripcion:'Niveles de aportación, folds, excedentes y elegibilidad.',repaso:'All-in y botes laterales'},
 {id:'he_incidencias',nombre:'Procedimientos e incidencias',descripcion:'Protección del juego y decisiones de procedimiento según el modelo TDA estudiado.',repaso:'Procedimientos e incidencias'}];
function rngDe(seed){let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const entero=(r,a,b)=>a+Math.floor(r()*(b-a+1));
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=entero(r,0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
const num=(pregunta,answer,explicacion)=>({tipo:'numero',pregunta,answer:String(answer),explicacion});
const opt=(r,pregunta,answer,opciones,explicacion,extra={})=>({tipo:'opcion',pregunta,answer,opciones:shuffle(opciones,r),explicacion,...extra});
const mostrar=cs=>cs.join(' ');
export function generarEvaluacion(k,seed){
 if(!COMPETENCIAS.some(c=>c.id===k))throw Error('Competencia inválida');
 const r=rngDe(seed),qs=[],firmas=new Set(),inc=shuffle(CASOS,r);
 for(let i=0;i<CANTIDAD;i++){
 let q;
 for(let t=0;t<200;t++){
  if(k==='he_manos'){
   let m=generarMesa(2,r);
   // Casos controlados: variar cartas y asientos sin perder el concepto evaluado.
   const palos=shuffle(['♠','♥','♣','♦'],r);
   if(i===9){const mesa=['10','J','Q','K','A'].map(v=>v+palos[0]),resto=shuffle(BARAJA.filter(c=>!mesa.includes(c)),r);m={mesa,manos:[resto.slice(0,2),resto.slice(2,4)]};}
   else if(i===8){const bajos=shuffle(['2','3','4','5','6','7','8','9','10'],r).slice(0,4);m={mesa:shuffle(['A'+palos[0],...bajos.map((v,j)=>v+palos[(j+1)%4])],r),manos:shuffle([['A'+palos[1],'K'+palos[2]],['A'+palos[2],'Q'+palos[3]]],r)};}
   if(i<5){const x=mejorMano([...m.mesa,...m.manos[0]]);q=opt(r,`Comunitarias: ${mostrar(m.mesa)}. Privadas: ${mostrar(m.manos[0])}. ¿Cuál es el nombre de la mejor mano? (Escalera real se distingue de las demás escaleras de color.)`,x.nombre,[...CATEGORIAS,'Escalera real'],`Mejores cinco: ${mostrar(x.cartas)}. ${x.nombre}.`,{cartas:m.manos[0],comunitarias:m.mesa});}
   else{const x=showdown(m.mesa,m.manos),a=x.ganadores.length===2?'Empate':`Jugador ${x.ganadores[0]+1}`;q=opt(r,`Comunitarias: ${mostrar(m.mesa)}. J1: ${mostrar(m.manos[0])}. J2: ${mostrar(m.manos[1])}. ¿Quién gana?`,a,['Jugador 1','Jugador 2','Empate'],x.resultados.map((v,j)=>`J${j+1}: ${v.nombre} (${mostrar(v.cartas)})`).join('. ')+`. Resultado: ${a}.`,{cartas:m.manos[0],rival:m.manos[1],comunitarias:m.mesa});}
  }else if(k==='he_turnos'){
   const n=i<3?2:entero(r,3,7),s=shuffle([1,2,3,4,5,6,7],r).slice(0,n).sort((a,b)=>a-b),b=s[entero(r,0,n-1)],p=posiciones(s,b),tipos=[['¿Quién coloca SB?',p.sb],['¿Quién coloca BB?',p.bb],['¿Quién recibe la primera carta?',p.reparto[0]],['¿Quién actúa primero preflop?',p.preflop[0]],['¿Quién actúa primero postflop si todos pueden actuar?',p.reparto[0]]], [texto,a]=tipos[i%5];q=opt(r,`Asientos ocupados: ${s.join(', ')}. Botón: ${b}. ${texto}`,`Asiento ${a}`,s.map(v=>`Asiento ${v}`),`SB ${p.sb}, BB ${p.bb}; reparto ${p.reparto.join(' → ')}; primero preflop ${p.preflop[0]}.`);
  }else if(k==='he_apuestas'){
   const base=entero(r,2,20)*25,inc=entero(r,2,20)*25,v=base+inc,ap=entero(r,0,base/25)*25;
   if(i%3===0)q=num(`Apuesta vigente ${v}; el jugador aportó ${ap} en esta calle. ¿Cuánto añade para igualar?`,v-ap,`${v} − ${ap} = ${v-ap}.`);
   else if(i%3===1)q=num(`La última subida completa fue de ${base} a ${v}. ¿Cuál es el siguiente total mínimo de raise?`,v+inc,`Incremento ${inc}; mínimo ${v} + ${inc} = ${v+inc}.`);
   else{const extra=entero(r,1,inc/25+3)*25,x=analizarAllIn({vigente:v+extra,incremento:inc,ultimaAccion:v,aporte:v,restantes:5000});q=opt(r,`El jugador ya actuó a ${v}; incremento completo ${inc}. All-in cortos acumulan ${extra} adicionales. Tiene fichas y rival capaz de responder. ¿Se reabre su derecho a subir?`,x.reabre?'Sí':'No',['Sí','No'],`${extra} ${x.reabre?'alcanza':'no alcanza'} el incremento completo de ${inc}.`);}
  }else if(k==='he_botes'){
   const a=entero(r,1,20)*25,b=a+entero(r,1,20)*25,c=b+(i%4===2?entero(r,1,10)*25:0);const j=[{id:1,aporte:a,retirado:i%4===3},{id:2,aporte:b,retirado:false},{id:3,aporte:c,retirado:false}],x=calcularBotes(j),contexto=`Aportaciones finales: J1 ${a}${j[0].retirado?' (fold)':' (activo)'}, J2 ${b} activo, J3 ${c} activo. Sin rake.`;
   if(i%4===0)q=num(`${contexto} ¿Cuánto contiene el primer bote?`,x.botes[0].importe,`Botes: ${x.botes.map(p=>p.importe).join(' + ')}. El primer tramo es ${x.botes[0].importe}.`);
   else if(i%4===1)q=num(`${contexto} ¿Cuánto contiene el bote lateral?`,x.botes[1].importe,`(${b} − ${a}) × 2 = ${x.botes[1].importe}.`);
   else if(i%4===2)q=num(`${contexto} ¿Cuánto debe devolverse a J3?`,x.devoluciones[0].importe,`${c} − ${b} = ${c-b}; no fue igualado.`);
   else q=opt(r,`${contexto} ¿Puede J1 disputar algún bote?`,'No',['Sí','No'],'Las fichas de J1 permanecen, pero una mano retirada no disputa ningún bote.');
  }else{const c=crearIncidencia(inc[i].id,{rng:r});q=opt(r,`${c.hechos} ${c.pregunta}`,c.correcta,c.opciones,`${c.explicacion} Referencia estudiada: ${c.regla}.`,{comunitarias:c.mesa});}
  const f=q.pregunta;if(!firmas.has(f)){firmas.add(f);break;}q=null;
 }
 if(!q)throw Error('No se logró generar variedad suficiente');qs.push({...q,id:String(i+1)});
 }
 return shuffle(qs,r);
}
