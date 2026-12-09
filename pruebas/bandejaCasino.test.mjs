import assert from 'node:assert/strict';
import {editarPagoMesa,importeFichasMesa,fichasMesa} from '../src/views/components/bandejaCasino.mjs';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
import {liquidar,mesas} from '../src/views/components/simulacionBlackjack.mjs';
import {acierta,esRespuestaValida} from '../src/views/components/mesaCasinoUI.mjs';
let n=0;
for(const ronda of [...mesas,...Array.from({length:600},(_,i)=>generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5'}))]){
 for(const mano of ronda.manos){
  const s=liquidar(mano,ronda.dealer,ronda.ratio||'3:2');
  let r=editarPagoMesa(undefined,'resultado',s.resultado,mano.apuesta);
  assert.equal(esRespuestaValida(r),false);
  if(s.neto>0){let resto=s.neto;for(let i=0;i<fichasMesa.length;i++){const cantidad=Math.floor(resto/fichasMesa[i]);resto%=fichasMesa[i];for(let j=0;j<cantidad;j++)r=editarPagoMesa(r,'ficha',{indice:i,delta:1},mano.apuesta);}assert.equal(resto,0);assert.equal(importeFichasMesa(r.fichas),s.neto);}else r=editarPagoMesa(r,'liquidarApuesta',null,mano.apuesta);
  assert.ok(acierta(r,s));n++;
  const reset=editarPagoMesa(r,'limpiarFichas',null,mano.apuesta);assert.ok(!esRespuestaValida(reset));assert.equal(importeFichasMesa(reset.fichas),0);
  let teclado=editarPagoMesa(r,'modo','teclado',mano.apuesta);assert.ok(!esRespuestaValida(teclado));teclado=editarPagoMesa(teclado,'neto',(s.neto/100).toFixed(2),mano.apuesta);assert.ok(acierta(teclado,s));
  const cambia=editarPagoMesa(r,'resultado',s.resultado==='pierde'?'gana':'pierde',mano.apuesta);assert.ok(!esRespuestaValida(cambia));
 }
}
let r=editarPagoMesa({},'resultado','natural',10000);r=editarPagoMesa(r,'ficha',{indice:6,delta:1},10000);assert.equal(r.neto,'0.50');r=editarPagoMesa(r,'ficha',{indice:6,delta:-1},10000);assert.equal(r.neto,'');assert.deepEqual(editarPagoMesa(r,'ficha',{indice:6,delta:-1},10000),r);assert.deepEqual(editarPagoMesa(r,'ficha',{indice:99,delta:1},10000),r);
console.log(`OK: ${n} manos, pagos por fichas, retiro, devolución, cambio de modo, limpieza y centavos.`);
