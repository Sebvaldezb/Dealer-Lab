// Motor didáctico No-Limit: fichas enteras virtuales, sin all-in, antes ni rake.
import {posiciones,ordenDesde} from './holdemTurnos.mjs';
const entero=(n,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=100000000;
const suma=a=>a.reduce((x,y)=>x+y,0);
export function iniciarApuestas({asientos,boton,sb,bb,calle='preflop',previo=0}){
 const p=posiciones(asientos,boton);if(!entero(sb,1)||!entero(bb,sb)||!entero(previo)||!['preflop','flop','turn','river'].includes(calle)||calle==='preflop'&&previo!==0)throw Error('Configuración inválida');
 const jugadores=asientos.map(id=>({id,activo:true,aporte:calle==='preflop'?(id===p.sb?sb:id===p.bb?bb:0):0}));
 const pendientes=calle==='preflop'?p.preflop:ordenDesde(asientos,boton);
 return {asientos:[...asientos],boton,ciegaGrande:bb,calle,previo,jugadores,actual:calle==='preflop'?bb:0,incremento:bb,pendientes,devuelto:0,cerrada:false,ganador:null};
}
export function bote(s){return s.previo+suma(s.jugadores.map(j=>j.aporte));}
export function turno(s){return s.cerrada?null:s.pendientes[0];}
export function opciones(s){if(s.cerrada)return null;const id=turno(s),j=s.jugadores.find(j=>j.id===id),faltante=s.actual-j.aporte;return {id,faltante,minTotal:s.actual===0?s.ciegaGrande:s.actual+s.incremento,acciones:[...(faltante?['call','fold']:['check']),s.actual===0?'bet':'raise']};}
// total es el objetivo de aporte de ESTA calle para bet/raise, no el incremento.
export function aplicarApuesta(s,{id,accion,total}){
 const o=opciones(s);if(!o||id!==o.id||!o.acciones.includes(accion))throw Error('Acción o turno inválido');
 const t={...s,jugadores:s.jugadores.map(j=>({...j})),pendientes:s.pendientes.slice(1)};const j=t.jugadores.find(j=>j.id===id);let añadido=0;
 if(accion==='fold')j.activo=false;
 if(accion==='call'){añadido=o.faltante;j.aporte+=añadido;}
 if(accion==='bet'||accion==='raise'){
  if(!entero(total,o.minTotal))throw Error('Importe inferior al mínimo o inválido');
  añadido=total-j.aporte;t.incremento=total-s.actual;t.actual=total;j.aporte=total;
  t.pendientes=ordenDesde(t.asientos,id).filter(k=>k!==id&&t.jugadores.some(x=>x.id===k&&x.activo));
 }
 const vivos=t.jugadores.filter(j=>j.activo);if(vivos.length===1){t.ganador=vivos[0].id;t.pendientes=[];}
 t.cerrada=t.pendientes.length===0;
 if(t.cerrada){ // devolver únicamente la parte no igualada, incluso si el resto se retiró
  const orden=[...t.jugadores].sort((a,b)=>b.aporte-a.aporte);
  const exceso=orden[0].aporte-orden[1].aporte;
  if(exceso>0){orden[0].aporte-=exceso;t.devuelto=exceso;t.actual=Math.max(...t.jugadores.map(j=>j.aporte));}
 }
 return {estado:t,añadido};
}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
export function escenarioApuestas(rng=Math.random){
 const asientos=Array.from({length:7},(_,i)=>i+1).filter(()=>rng()<.72);while(asientos.length<2){const id=pick([1,2,3,4,5,6,7].filter(x=>!asientos.includes(x)),rng);asientos.push(id);}asientos.sort((a,b)=>a-b);
 const bb=pick([50,100,200,500],rng),calle=pick(['preflop','flop','turn','river'],rng),boton=pick(asientos,rng);
 const inicial=iniciarApuestas({asientos,boton,sb:bb/2,bb,calle,previo:calle==='preflop'?0:bb*asientos.length*pick([1,2,3,4],rng)});
 let estado=inicial,subidas=0;const pasos=[];
 while(!estado.cerrada){const o=opciones(estado),puedeSubir=subidas<3,agresiva=estado.actual?'raise':'bet';const accion=puedeSubir&&rng()<.32?agresiva:pick(o.acciones.filter(x=>x!==agresiva),rng);const total=accion===agresiva?o.minTotal+estado.incremento*pick([0,0,1,2],rng):undefined;if(accion===agresiva)subidas++;
 const r=aplicarApuesta(estado,{id:o.id,accion,total});pasos.push({antes:estado,id:o.id,accion,total,añadido:r.añadido,despues:r.estado});estado=r.estado;
 }
 return {inicial,pasos,final:estado};
}
export function leerImporte(v){return /^\d{1,9}$/.test(String(v).trim())?Number(v):null;}
