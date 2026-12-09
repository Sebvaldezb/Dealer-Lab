import {accionDealer,valorMano} from './simulacionBlackjack.mjs';
// Práctica procedimental sobre un escenario ya generado. No cambia la zapata.
export const posicionFisica=id=>String(id).replace(/[AB]$/,'');
export function accionEsperada(plan,paso,ronda){
 if(!Number.isInteger(paso)||paso<0||paso>plan.eventos.length)throw Error('Paso inválido');
 const e=plan.eventos[paso];
 if(!e){const v=valorMano(ronda.dealer);return v.natural?'natural':v.pasada?'pasado':accionDealer(ronda.dealer,!!ronda.h17);}
 if(e.tipo==='revelar')return e.indice===0?'revelar0':'revelar1';
 if(e.destino==='dealer')return e.indice<2?'dealer':'pedir';
 return `pos:${posicionFisica(e.destino)}`;
}
export function intentarAccion(plan,paso,ronda,accion){
 const correcta=accion===accionEsperada(plan,paso,ronda);
 return {correcta,paso:correcta?Math.min(paso+1,plan.eventos.length):paso,cerrada:correcta&&paso===plan.eventos.length};
}
export function mensajePaso(plan,paso){
 if(paso===plan.eventos.length)return 'Resuelve el turno del dealer: indica si se planta, se pasó o tiene natural.';
 const e=plan.eventos[paso];
 if(e.fase==='Reparto inicial')return 'Reparto inicial: selecciona a quién corresponde la siguiente carta.';
 if(e.fase==='Desarrollo de manos')return `Jugador virtual de la posición ${posicionFisica(e.destino)} solicita una carta (${e.destino===posicionFisica(e.destino)?'mano principal':'mano '+e.destino}). Selecciona esa posición.`;
 if(e.tipo==='revelar'&&e.indice===0)return 'La segunda vuelta terminó. Aplica el procedimiento de revelación.';
 if(e.tipo==='revelar')return 'Continúa el procedimiento del dealer cuando corresponde revelar.';
 return 'Aplica H17/S17 a las cartas visibles del dealer.';
}
