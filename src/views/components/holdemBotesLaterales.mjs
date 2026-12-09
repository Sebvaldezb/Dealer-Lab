import {generarMesa,showdown,comparar} from './holdemManos.mjs';
const entero=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
const suma=a=>a.reduce((s,n)=>s+n,0);
export function ordenDesdeBoton(ids,boton){return [...ids].sort((a,b)=>((a-boton+6)%7)-((b-boton+6)%7));}
export function calcularBotes(jugadores){
 if(!Array.isArray(jugadores)||jugadores.length<2||jugadores.length>7||new Set(jugadores.map(j=>j.id)).size!==jugadores.length||jugadores.some(j=>!Number.isInteger(j.id)||j.id<1||j.id>7||!entero(j.aporte)||typeof j.retirado!=='boolean')||!jugadores.some(j=>!j.retirado))throw Error('Aportaciones inválidas');
 const niveles=[...new Set(jugadores.map(j=>j.aporte).filter(Boolean))].sort((a,b)=>a-b),botes=[],devoluciones=[];let anterior=0;
 for(const nivel of niveles){const aportantes=jugadores.filter(j=>j.aporte>=nivel),importe=(nivel-anterior)*aportantes.length;anterior=nivel;
 if(aportantes.length===1){if(aportantes[0].retirado)throw Error('Excedente retirado: revisar historial');devoluciones.push({id:aportantes[0].id,importe});continue;}
 const elegibles=aportantes.filter(j=>!j.retirado).map(j=>j.id).sort((a,b)=>a-b);
 if(!elegibles.length)throw Error('Tramo sin mano elegible: revisar historial con supervisor');
 const ultimo=botes.at(-1);if(ultimo&&ultimo.elegibles.join()===elegibles.join()){ultimo.importe+=importe;ultimo.hasta=nivel;}else botes.push({importe,elegibles,hasta:nivel});
 }
 return {botes,devoluciones,total:suma(jugadores.map(j=>j.aporte)),neto:suma(botes.map(b=>b.importe))};
}
export function liquidarBotes(caso){const {jugadores,mesa,boton}=caso;if(!Number.isInteger(boton)||boton<1||boton>7)throw Error('Botón inválido');const base=calcularBotes(jugadores);const r=showdown(mesa,jugadores.map(j=>j.cartas));const manos=Object.fromEntries(jugadores.map((j,i)=>[j.id,r.resultados[i]]));const botes=base.botes.map(b=>{const mejor=b.elegibles.reduce((a,id)=>comparar(manos[id].clave,manos[a].clave)>0?id:a);const ganadores=ordenDesdeBoton(b.elegibles.filter(id=>comparar(manos[id].clave,manos[mejor].clave)===0),boton);const parte=Math.floor(b.importe/ganadores.length),resto=b.importe%ganadores.length;return {...b,ganadores,pagos:ganadores.map((id,i)=>({id,importe:parte+(i<resto?1:0)}))};});return {...base,botes,manos};}
// Reapertura para una calle con una apuesta completa previa. No es un motor de turnos.
export function analizarAllIn({vigente,incremento,ultimaAccion,aporte,restantes}){if(![vigente,incremento,aporte,restantes].every(entero)||incremento===0||vigente<incremento||aporte>vigente||!(ultimaAccion===null||(entero(ultimaAccion)&&ultimaAccion<=vigente)))throw Error('Estado inválido');const pendiente=vigente-aporte,call=Math.min(pendiente,restantes);const reabre=ultimaAccion===null||vigente-ultimaAccion>=incremento;return {call,callCorto:call<pendiente,reabre,puedeSubir:reabre&&restantes>pendiente,minTotal:vigente+incremento};}
export const CASOS=[
 {titulo:'Bote principal y lateral',boton:1,mesa:['2♠','7♦','9♣','J♥','3♠'],jugadores:[{id:1,aporte:100,retirado:false,cartas:['A♠','A♥']},{id:2,aporte:300,retirado:false,cartas:['K♠','K♥']},{id:3,aporte:300,retirado:false,cartas:['Q♠','Q♥']}]},
 {titulo:'Retirado y excedente',boton:4,mesa:['2♠','7♦','9♣','J♥','3♠'],jugadores:[{id:1,aporte:100,retirado:false,cartas:['A♠','A♥']},{id:2,aporte:300,retirado:false,cartas:['K♠','K♥']},{id:3,aporte:450,retirado:false,cartas:['Q♠','Q♥']},{id:4,aporte:150,retirado:true,cartas:['4♠','5♥']}]},
 {titulo:'Empate y ficha impar',boton:1,mesa:['10♠','J♠','Q♠','K♠','A♠'],jugadores:[{id:1,aporte:101,retirado:false,cartas:['2♥','3♦']},{id:3,aporte:101,retirado:false,cartas:['9♣','9♥']},{id:5,aporte:101,retirado:true,cartas:['4♣','5♥']}]},
 {titulo:'Tres botes distintos',boton:4,mesa:['2♠','7♦','9♣','J♥','3♠'],jugadores:[{id:1,aporte:100,retirado:false,cartas:['A♠','A♥']},{id:2,aporte:200,retirado:false,cartas:['K♠','K♥']},{id:3,aporte:400,retirado:false,cartas:['Q♠','Q♥']},{id:4,aporte:400,retirado:false,cartas:['10♣','10♥']}]}
];
export function generarCaso(n=4,rng=Math.random){if(!Number.isInteger(n)||n<3||n>7)throw Error('Se requieren 3–7 asientos');const {mesa,manos}=generarMesa(n,rng);const ids=[1,2,3,4,5,6,7];for(let i=6;i>0;i--){const j=Math.floor(rng()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}const max=200+Math.floor(rng()*40)*10;const jugadores=ids.slice(0,n).map((id,i)=>({id,aporte:i<2?max:10+Math.floor(rng()*(max/10-1))*10,retirado:i>2&&rng()<.4,cartas:manos[i]}));if(rng()<.35)jugadores[0].aporte+=10+Math.floor(rng()*20)*10;return {titulo:'Mesa dinámica',boton:ids[Math.floor(rng()*n)],mesa,jugadores:jugadores.sort((a,b)=>a.id-b.id)};}
