import {planJugadores,estadoJugadores,accionJugadores,solicitudJugador} from './jugadoresVirtuales.mjs';
import {agruparPosiciones,leerCentavos} from './mesaCasinoUI.mjs';
import {valorMano,liquidar} from './simulacionBlackjack.mjs';
import {aleatorioSemilla} from './generadorBlackjack.mjs';

// Procedimiento didáctico con carta oculta y comprobación inicial (peek).
// El seguro es una apuesta independiente; todas las cantidades son centavos.
export function liquidarSeguro(apuestaPrincipal,seguro,naturalDealer){
 if(!Number.isSafeInteger(apuestaPrincipal)||apuestaPrincipal<=0||!Number.isSafeInteger(seguro)||seguro<0||seguro>Math.floor(apuestaPrincipal/2)||typeof naturalDealer!=='boolean')throw Error('Seguro inválido');
 const neto=naturalDealer?2*seguro:-seguro;
 return {resultado:seguro===0?'sin_seguro':naturalDealer?'gana':'pierde',neto:neto||0,retorno:seguro+neto};
}
export function planSeguro(ronda,ratio=ronda.ratio){
 const base=planJugadores(ronda),grupos=agruparPosiciones(ronda.manos),eventos=[...base.eventos];
 const i=eventos.findIndex(e=>e.tipo==='revelar'&&e.indice===0);
 const inicio=eventos.slice(0,i+1),resto=eventos.slice(i+1),extras=[];
 const visible=ronda.dealer[0].slice(0,-1),as=visible==='A',peek=as||['10','J','Q','K'].includes(visible),natural=valorMano(ronda.dealer.slice(0,2)).natural;
 const rng=aleatorioSemilla(((ronda.semilla??0)^0x73B5E451)>>>0);
 const seguros={},anticipadas={};
 const evento=(accion,extra={})=>extras.push({tipo:'seguro',accion,fase:'Seguro y comprobación inicial',...extra});
 if(as){
  evento('ofrecer');
  for(const g of grupos){const m=g.manos[0],apuesta=base.inicial[m.id].apuesta;const limite=Math.floor(apuesta/2);const unidades=Math.floor(limite/250);const importe=rng()<.55&&unidades>0?(rng()<.6?unidades:1+Math.floor(rng()*unidades))*250:0;seguros[m.id]={importe,apuesta,posicion:g.id};evento('registrar',{destino:m.id,posicion:g.id,apuesta,importe});}
  evento('cerrarSeguro');
 }
 if(peek){evento('comprobar',{natural});if(natural){const revelar=resto.shift();if(revelar?.tipo!=='revelar'||revelar.indice!==1)throw Error('Secuencia natural incompatible');extras.push(revelar);}}
 // Liquidar seguros antes de los turnos; en natural se revela primero la carta oculta.
 for(const g of [...grupos].reverse()){const m=g.manos[0],s=seguros[m.id];if(s?.importe){evento('liquidarSeguro',{destino:m.id,posicion:g.id,importe:s.importe,solucion:liquidarSeguro(s.apuesta,s.importe,natural)});}}
 // Natural inicial del jugador (no split) o todas las manos si hay natural del dealer.
 for(const g of [...grupos].reverse()){const m=g.manos[0];if(natural||(!m.dividida&&valorMano(m.cartas.slice(0,2)).natural)){const s=liquidar(m,ronda.dealer,ratio);anticipadas[m.id]=s;evento('anticipada',{destino:m.id,posicion:g.id,importe:m.apuesta,solucion:s,fase:'Liquidación anticipada'});}}
 return {...base,eventos:[...inicio,...extras,...resto.filter(e=>!(e.tipo==='decision'&&e.accion==='natural'&&Object.hasOwn(anticipadas,e.destino)))],seguro:true,seguros,anticipadas};
}
export function estadoSeguro(plan,paso){
 const procesados=plan.eventos.slice(0,paso),normales=procesados.filter(e=>e.tipo!=='seguro');
 const base=estadoJugadores({...plan,eventos:normales},normales.length),seguros={},anticipadas={};let comprobacion=null;
 for(const e of procesados){if(e.tipo!=='seguro')continue;if(e.accion==='registrar')seguros[e.destino]={importe:e.importe,estado:e.importe?'pendiente':'rechazado'};if(e.accion==='comprobar')comprobacion=e.natural?'Natural del dealer':'Sin natural · carta oculta';if(e.accion==='liquidarSeguro')seguros[e.destino]={...seguros[e.destino],estado:e.solucion.resultado,neto:e.solucion.neto,retorno:e.solucion.retorno};if(e.accion==='anticipada')anticipadas[e.destino]=e.solucion;}
 return {...base,seguros,anticipadas,comprobacion,terminado:paso>=plan.eventos.length,ultimo:procesados.at(-1)??null};
}
export function accionSeguro(plan,paso,ronda){
 const e=plan.eventos[paso];if(e?.tipo!=='seguro')return accionJugadores(plan,paso,ronda);
 if(e.accion==='registrar')return e.importe?'seguro:aceptar':'seguro:rechazar';
 if(e.solucion)return 'seguro:'+e.solucion.resultado;
 return 'seguro:'+e.accion;
}
export function intentarSeguro(plan,paso,ronda,accion,importe=''){
 const e=plan.eventos[paso],correcta=accion===accionSeguro(plan,paso,ronda)&&(!e?.solucion||leerCentavos(importe)===e.solucion.neto)&&(!(e?.tipo==='seguro'&&e.accion==='registrar'&&e.importe)||leerCentavos(importe)===e.importe);
 return {correcta,paso:correcta?Math.min(paso+1,plan.eventos.length):paso,cerrada:correcta&&paso===plan.eventos.length};
}
export function solicitudSeguro(plan,paso){return plan.eventos[paso]?.tipo==='seguro'?null:solicitudJugador(plan,paso);}
