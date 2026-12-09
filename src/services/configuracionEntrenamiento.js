'use strict';
const LIMITE=500;
const DURACIONES=[30,60,90,120,180,300];
const RANGOS={todos:[5,2000],inicial:[5,100],intermedio:[105,500],avanzado:[505,2000]};
function normalizar(modo,v,cantidad){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Configuración inválida.');
 const tipo=v.tipo,auto=v.auto;
 if(!['cantidad','tiempo','libre'].includes(tipo)||typeof auto!=='boolean')throw Error('Tipo de sesión o confirmación inválidos.');
 const c={tipo,auto};
 if(tipo==='cantidad'){if(!Number.isInteger(v.cantidad)||v.cantidad<1||v.cantidad>100)throw Error('Elige de 1 a 100 ejercicios.');c.cantidad=v.cantidad;}
 if(tipo==='tiempo'){if(!DURACIONES.includes(v.segundos))throw Error('Duración no permitida.');c.segundos=v.segundos;}
 if(modo==='pagos'){c.rango=v.rango??'todos';if(!Object.hasOwn(RANGOS,c.rango))throw Error('Rango inválido.');}
 if(modo==='ruleta'){c.tabla=v.tabla??'todas';if(!['todas',5,6,8,11,17,25,35].includes(c.tabla))throw Error('Tabla inválida.');}
 if(modo==='sumas'){c.cartas=v.cartas??'todas';if(!['todas',2,3,4,5].includes(c.cartas))throw Error('Cantidad de cartas inválida.');}
 return c;
}
function generar(M,modo,c,rng=Math.random){
 if(modo==='pagos'&&c.rango!=='todos'){const [a,b]=RANGOS[c.rango];return {modo,apuesta:a+5*Math.floor(rng()*((b-a)/5+1))};}
 if(modo==='ruleta'&&c.tabla!=='todas')return {modo,m:c.tabla,n:1+Math.floor(rng()*20)};
 if(modo==='sumas'&&c.cartas!=='todas')return {modo,cartas:Array.from({length:c.cartas},()=>({r:['A','2','3','4','5','6','7','8','9','10','J','Q','K'][Math.floor(rng()*13)],s:['♠','♥','♣','♦'][Math.floor(rng()*4)]}))};
 return M.generar(modo,rng);
}
const total=c=>c.tipo==='cantidad'?c.cantidad:LIMITE;
const restante=(p,ahora)=>p.config.tipo==='tiempo'?Math.max(0,p.inicioMs+p.config.segundos*1000-ahora):null;
function elegible(cierre,config){return !!cierre&&cierre.contestadas>0&&((config.tipo==='cantidad'&&cierre.motivo==='cantidad')||(config.tipo==='tiempo'&&cierre.motivo==='tiempo'));}
function comparar(a,b){return b.aciertos-a.aciertos||a.errores-b.errores||a.tiempoMs-b.tiempoMs;}
// For time challenges only number of correct answers and errors distinguish records; all share same time limit.
function mejor(a,b,c){return c.tipo==='tiempo'?b.aciertos-a.aciertos||a.errores-b.errores:comparar(a,b);}
function record(actual,anteriores,config){if(!elegible(actual,config))return null;const previo=anteriores.filter(x=>elegible(x,config)).sort((a,b)=>mejor(a,b,config))[0]||null;return {previo,mejor:!previo||mejor(actual,previo,config)<0?actual:previo,nuevo:!previo||mejor(actual,previo,config)<0,primero:!previo};}
module.exports={LIMITE,DURACIONES,normalizar,generar,total,restante,elegible,record};
