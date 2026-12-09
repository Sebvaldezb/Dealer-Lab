import assert from 'node:assert/strict';
import {accionEsperada,intentarAccion} from '../src/views/components/rondaActiva.mjs';
import {planReparto,estadoReparto} from '../src/views/components/repartoCasino.mjs';
import {resultados,acierta,esRespuestaValida} from '../src/views/components/mesaCasinoUI.mjs';
import {editarPagoMesa} from '../src/views/components/bandejaCasino.mjs';
import {mesas,liquidar,accionDealer} from '../src/views/components/simulacionBlackjack.mjs';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
assert.deepEqual(Object.keys(resultados),['gana','natural','empate','pierde']);
assert.equal(resultados.empate,'Empate (Push)');
let pasos=0,empates=0,errores=0;
for(const ronda of [...mesas,...Array.from({length:1000},(_,i)=>generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]}))]){
 const plan=planReparto(ronda);
 for(let p=0;p<=plan.eventos.length;p++){
  const accion=accionEsperada(plan,p,ronda);
  const mal=intentarAccion(plan,p,ronda,accion==='plantarse'?'revelar0':'plantarse');
  assert.equal(mal.correcta,false);assert.equal(mal.paso,p);assert.equal(mal.cerrada,false);errores++;
  const bien=intentarAccion(plan,p,ronda,accion);
  assert.equal(bien.correcta,true);assert.equal(bien.paso,Math.min(p+1,plan.eventos.length));assert.equal(bien.cerrada,p===plan.eventos.length);pasos++;
  if(accion==='pedir'){const d=estadoReparto(plan,p).visibles.dealer;assert.equal(accionDealer(d,!!ronda.h17),'pedir');}
  if(p===plan.eventos.length)assert.ok(['plantarse','natural','pasado'].includes(accion));
 }
 for(const mano of ronda.manos){const sol=liquidar(mano,ronda.dealer,ronda.ratio||'3:2');if(sol.resultado!=='empate')continue;
  assert.equal(sol.neto,0);assert.equal(sol.retorno,mano.apuesta);
  let r=editarPagoMesa({},'resultado','empate',mano.apuesta);assert.equal(esRespuestaValida(r),false);
  r=editarPagoMesa(r,'liquidarApuesta',null,mano.apuesta);assert.equal(r.neto,'0.00');assert.ok(acierta(r,sol));
  let t=editarPagoMesa(r,'modo','teclado',mano.apuesta);t=editarPagoMesa(t,'neto','0',mano.apuesta);assert.ok(acierta(t,sol));empates++;
 }
}
assert.ok(empates>0);
console.log(`OK: 1005 mesas; ${pasos} acciones correctas, ${errores} acciones incorrectas rechazadas y ${empates} empates liquidados en ambos modos.`);
