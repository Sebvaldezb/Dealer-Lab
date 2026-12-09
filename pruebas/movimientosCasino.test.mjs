import assert from 'node:assert/strict';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
import {planJugadores,estadoJugadores,accionJugadores,intentarJugador} from '../src/views/components/jugadoresVirtuales.mjs';
import {movimientoDecision,fotogramaDesde} from '../src/views/components/movimientosCasino.mjs';
let splits=0,dobles=0,otras=0;
for(let i=0;i<3000;i++){
 const ronda=generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]});
 const plan=planJugadores(ronda);
 for(let p=0;p<plan.eventos.length;p++){
  const e=plan.eventos[p],antes=estadoJugadores(plan,p),despues=estadoJugadores(plan,p+1),m=movimientoDecision(e,antes,despues);
  if(e.accion==='dividir'){
   splits++;assert.equal(m.tipo,'split');assert.equal(m.cartas.length,2);assert.equal(m.destinoFichas,e.segunda);assert.equal(m.adicional,antes.apuestas[e.destino]);
   for(const c of m.cartas)assert.equal(antes.visibles[c.desde][c.indiceDesde],despues.visibles[c.hacia][c.indiceHacia]);
  }else if(e.accion==='doblar'){
   dobles++;assert.equal(m.tipo,'double');assert.equal(m.cartas.length,0);assert.equal(m.adicional,antes.apuestas[e.destino]);assert.equal(m.destinoFichas,e.destino);
   assert.equal(plan.eventos[p+1].solicitud,'doble');
  }else{otras++;assert.equal(m,null);continue;}
  const a=accionJugadores(plan,p,ronda),mal=intentarJugador(plan,p,ronda,'revelar0');assert.equal(mal.paso,p);assert.equal(mal.correcta,false);assert.equal(intentarJugador(plan,p,ronda,a).correcta,true);
  assert.equal(Object.values(despues.apuestas).reduce((a,b)=>a+b,0)-Object.values(antes.apuestas).reduce((a,b)=>a+b,0),m.adicional);
  assert.equal(Object.values(antes.visibles).flat().length,Object.values(despues.visibles).flat().length);
 }
}
assert.equal(fotogramaDesde({left:10,top:20,width:40,height:60},{left:100,top:200,width:20,height:30}),'translate(-80px, -165px) scale(2, 2)');
assert.equal(fotogramaDesde(null,{width:1,height:1}),null);
assert.equal(fotogramaDesde({width:0,height:1},{width:1,height:1}),null);
assert.throws(()=>movimientoDecision({tipo:'decision',accion:'doblar',destino:'1'},{apuestas:{1:100},visibles:{1:['AS','2S']}},{apuestas:{1:300},visibles:{1:['AS','2S']}}));
assert.ok(splits&&dobles);
console.log(`OK: 3000 mesas, ${splits} movimientos split, ${dobles} movimientos doble, ${otras} pasos sin movimiento especial; cartas y apuestas conservadas.`);
