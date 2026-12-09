import {agruparPosiciones} from './mesaCasinoUI.mjs';
import {valorMano,accionDealer} from './simulacionBlackjack.mjs';

// Reproduce las decisiones del motor V1 en el momento de cada turno.
// No genera cartas nuevas ni altera la semilla. Solo para rondas dinámicas.
export function planJugadores(ronda){
 if(!Array.isArray(ronda.extraidas))throw Error('Se requiere una ronda dinámica');
 const grupos=agruparPosiciones(ronda.manos), eventos=[], inicial={};
 const carta=(destino,indice,cara,fase,extra={})=>eventos.push({tipo:'carta',destino,indice,cara,fase,...extra});
 const revelar=indice=>eventos.push({tipo:'revelar',destino:'dealer',indice,cara:ronda.dealer[indice],fase:indice?'Turno del dealer':'Revelación inicial'});
 const decision=(m,accion,extra={})=>eventos.push({tipo:'decision',destino:m.id,accion,fase:'Turno del jugador',...extra});
 for(const g of grupos){const m=g.manos[0];inicial[m.id]={apuesta:m.apuesta/(m.doblada?2:1),activa:true};if(g.manos.length===2){const b=g.manos[1];inicial[b.id]={apuesta:0,activa:false};}}
 for(let v=0;v<2;v++){
  for(const g of grupos){const m=g.manos[0];carta(m.id,v,g.manos.length===2&&v===1?g.manos[1].cartas[0]:m.cartas[v],'Reparto inicial',{posicion:g.id});}
  carta('dealer',v,ronda.dealer[v],'Reparto inicial',{oculta:true});
 }
 revelar(0);
 const natural=valorMano(ronda.dealer.slice(0,2)).natural;
 if(natural)revelar(1);
 else{
  for(const g of grupos){
   const split=g.manos.length===2;
   if(split)decision(g.manos[0],'dividir',{segunda:g.manos[1].id,apuesta:inicial[g.manos[0].id].apuesta,posicion:g.id});
   for(const m of g.manos){
    if(split)carta(m.id,1,m.cartas[1],'Completar mano dividida',{posicion:g.id,solicitud:'completar'});
    const ases=split&&m.cartas[0].startsWith('A');
    if(m.doblada)decision(m,'doblar',{apuesta:m.apuesta,posicion:g.id});
    for(let i=2;i<m.cartas.length;i++)carta(m.id,i,m.cartas[i],m.doblada?'Carta única del doble':'Turno del jugador',{posicion:g.id,solicitud:m.doblada?'doble':'pedir'});
    const v=valorMano(m.cartas);
    const fin=v.pasada?'pasada':v.natural&&!split?'natural':ases?'ases':m.doblada?'doble':v.total===21?'veintiuno':'plantarse';
    decision(m,fin,{posicion:g.id});
   }
  }
  revelar(1);
 }
 for(let i=2;i<ronda.dealer.length;i++)carta('dealer',i,ronda.dealer[i],'Turno del dealer');
 const extraidas=eventos.filter(e=>e.tipo==='carta').map(e=>e.cara);
 if(extraidas.length!==ronda.extraidas.length||!extraidas.every((x,i)=>x===ronda.extraidas[i].cara))throw Error('Secuencia de extracción incompatible');
 return {eventos,inicial,exacto:true,jugadores:true};
}
export function estadoJugadores(plan,paso){
 const visibles={}, apuestas={}, activas={}, estados={};
 for(const [id,m] of Object.entries(plan.inicial)){apuestas[id]=m.apuesta;activas[id]=m.activa;}
 const cantidad=Math.max(0,Math.min(plan.eventos.length,Number.isInteger(paso)?paso:0));
 for(const e of plan.eventos.slice(0,cantidad)){
  if(e.tipo==='decision'){
   estados[e.destino]=e.accion;
   if(e.accion==='dividir'){const cartas=visibles[e.destino];visibles[e.segunda]=[cartas.pop()];activas[e.segunda]=true;apuestas[e.segunda]=e.apuesta;estados[e.segunda]='dividir';}
   if(e.accion==='doblar')apuestas[e.destino]=e.apuesta;
  }else{(visibles[e.destino]??=[])[e.indice]=e.oculta?'?':e.cara;if(e.solicitud)estados[e.destino]=e.solicitud;}
 }
 return {visibles,apuestas,activas,estados,terminado:cantidad===plan.eventos.length,ultimo:plan.eventos[cantidad-1]??null};
}
export function accionJugadores(plan,paso,ronda){
 const e=plan.eventos[paso];
 if(!e){const v=valorMano(ronda.dealer);return v.natural?'natural':v.pasada?'pasado':accionDealer(ronda.dealer,!!ronda.h17);}
 if(e.tipo==='decision')return `decision:${e.accion}`;
 if(e.tipo==='revelar')return `revelar${e.indice}`;
 if(e.destino==='dealer')return e.indice<2?'dealer':'pedir';
 return e.fase==='Reparto inicial'?`pos:${e.posicion}`:`mano:${e.destino}`;
}
export function intentarJugador(plan,paso,ronda,accion){
 const correcta=accion===accionJugadores(plan,paso,ronda);
 return {correcta,paso:correcta?Math.min(paso+1,plan.eventos.length):paso,cerrada:correcta&&paso===plan.eventos.length};
}
const decisiones={dividir:'Dividir: confirma la separación y la apuesta adicional',doblar:'Doblar: confirma la apuesta adicional',plantarse:'Plantarse: confirma el cierre de la mano',natural:'Natural: reconoce el Blackjack inicial',pasada:'Pasada: reconoce que superó 21',ases:'Ases divididos: cierra tras una carta',doble:'Doble completado: cierra la mano',veintiuno:'21 ordinario: cierra la mano'};
export const etiquetaDecision=accion=>decisiones[accion]||accion;
export function solicitudJugador(plan,paso){
 const e=plan.eventos[paso];if(!e)return null;
 if(e.tipo==='decision')return {mano:e.destino,posicion:e.posicion,titulo:etiquetaDecision(e.accion),tipo:'decision'};
 if(e.solicitud)return {mano:e.destino,posicion:e.posicion,titulo:e.solicitud==='pedir'?'El jugador pide otra carta':e.solicitud==='doble'?'Entrega la única carta del doble':'Completa la mano dividida con una carta',tipo:'carta'};
 return null;
}
