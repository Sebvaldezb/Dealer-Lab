import {agruparPosiciones,coordenadasPosicion} from './mesaCasinoUI.mjs';
import {valorMano} from './simulacionBlackjack.mjs';

// Reproduce extracciones del motor V1; los casos guiados sólo reconstruyen manos finales.
// Una mano split se muestra en su destino final desde el inicio: no simula el gesto físico.
export function planReparto(ronda){
 const grupos=agruparPosiciones(ronda.manos), eventos=[];
 const poner=(m,i,fase)=>eventos.push({tipo:'carta',destino:m.id,indice:i,cara:m.cartas[i],fase});
 const dealer=(i,fase)=>eventos.push({tipo:'carta',destino:'dealer',indice:i,cara:ronda.dealer[i],oculta:i<2,fase});
 const revelar=(i,fase)=>eventos.push({tipo:'revelar',destino:'dealer',indice:i,cara:ronda.dealer[i],fase});
 for(let vuelta=0;vuelta<2;vuelta++){
  for(const g of grupos){const m=g.manos[vuelta===1&&g.manos.length===2?1:0];poner(m,g.manos.length===2?0:vuelta,'Reparto inicial');}
  dealer(vuelta,'Reparto inicial');
 }
 // Procedimiento local: las dos primeras cartas se reciben boca abajo.
 revelar(0,'Revelar primera carta del dealer');
 const natural=valorMano(ronda.dealer.slice(0,2)).natural;
 if(natural)revelar(1,'Comprobación de natural');
 for(const g of grupos)for(const m of g.manos){for(let i=g.manos.length===2?1:2;i<m.cartas.length;i++)poner(m,i,'Desarrollo de manos');}
 if(!natural)revelar(1,'Turno del dealer · revelar segunda carta');
 for(let i=2;i<ronda.dealer.length;i++)dealer(i,'Turno del dealer');
 const extraidas=eventos.filter(e=>e.tipo==='carta').map(e=>e.cara);
 const exacto=Array.isArray(ronda.extraidas)&&ronda.extraidas.length===extraidas.length&&ronda.extraidas.every((c,i)=>c.cara===extraidas[i]);
 return {eventos,exacto};
}
export function estadoReparto(plan,paso){
 const visibles={}, cantidad=Math.max(0,Math.min(plan.eventos.length,Number.isInteger(paso)?paso:0));
 for(const e of plan.eventos.slice(0,cantidad)){
  (visibles[e.destino]??=[])[e.indice]=e.oculta?'?':e.cara;
 }
 return {visibles,terminado:cantidad===plan.eventos.length,ultimo:plan.eventos[cantidad-1]??null};
}

// Vista cenital desde el dealer: su izquierda coincide con la de la pantalla.
// La geometría cambia, no el orden de extracción ni el identificador del asiento.
export function coordenadasPosicionDealer(indice,total){
 const p=coordenadasPosicion(indice,total);
 return {x:p.x,y:100-p.y};
}
export const origenZapataDealer=Object.freeze({x:0.12,y:0.81});
