import assert from 'node:assert/strict';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
import {planJugadores,estadoJugadores,accionJugadores,intentarJugador,solicitudJugador} from '../src/views/components/jugadoresVirtuales.mjs';
import {valorMano,accionDealer,liquidar} from '../src/views/components/simulacionBlackjack.mjs';
import {agruparPosiciones} from '../src/views/components/mesaCasinoUI.mjs';
let cartas=0,decisiones=0,errores=0,divisiones=0,dobles=0,manos=0;
for(let i=0;i<3000;i++){
 const ronda=generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]});
 const plan=planJugadores(ronda),grupos=agruparPosiciones(ronda.manos);let estado=estadoJugadores(plan,0);
 assert.equal(Object.values(estado.activas).filter(Boolean).length,grupos.length);
 for(let p=0;p<=plan.eventos.length;p++){
  const e=plan.eventos[p],a=accionJugadores(plan,p,ronda),s=estadoJugadores(plan,p);
  const mal=intentarJugador(plan,p,ronda,a==='plantarse'?'revelar0':'plantarse');assert.equal(mal.correcta,false);assert.equal(mal.paso,p);errores++;
  const bien=intentarJugador(plan,p,ronda,a);assert.equal(bien.correcta,true);assert.equal(bien.cerrada,p===plan.eventos.length);
  if(!e)continue;
  const post=estadoJugadores(plan,p+1);
  if(e.tipo==='carta')cartas++;
  if(e.tipo==='decision'){
   decisiones++;assert.equal(solicitudJugador(plan,p).mano,e.destino);
   const v=valorMano(s.visibles[e.destino]);
   if(e.accion==='dividir'){divisiones++;assert.equal(s.visibles[e.destino].length,2);assert.equal(s.visibles[e.destino][0].slice(0,-1),s.visibles[e.destino][1].slice(0,-1));assert.equal(s.activas[e.segunda],false);assert.equal(post.activas[e.segunda],true);assert.equal(post.apuestas[e.segunda],s.apuestas[e.destino]);assert.equal(post.visibles[e.destino].length,1);assert.equal(post.visibles[e.segunda].length,1);}
   if(e.accion==='doblar'){dobles++;assert.equal(s.visibles[e.destino].length,2);assert.equal(post.apuestas[e.destino],2*s.apuestas[e.destino]);assert.equal(plan.eventos[p+1].solicitud,'doble');}
   if(e.accion==='pasada')assert.ok(v.pasada);
   if(e.accion==='natural')assert.ok(v.natural);
   if(e.accion==='veintiuno')assert.equal(v.total,21);
   if(e.accion==='plantarse')assert.ok(v.total<21&&!v.pasada);
  }
  if(e.destino==='dealer'&&e.tipo==='carta'&&e.indice<2)assert.equal(post.visibles.dealer[e.indice],'?');
  if(e.destino==='dealer'&&e.tipo==='carta'&&e.indice>=2)assert.equal(accionDealer(s.visibles.dealer,ronda.h17),'pedir');
  if(e.tipo==='revelar'&&e.indice===0)assert.deepEqual(s.visibles.dealer,['?','?']);
  if(e.tipo==='revelar'&&e.indice===1)assert.equal(s.visibles.dealer[1],'?');
 }
 estado=estadoJugadores(plan,plan.eventos.length);assert.deepEqual(estado.visibles.dealer,ronda.dealer);
 for(const m of ronda.manos){manos++;assert.deepEqual(estado.visibles[m.id],m.cartas);assert.equal(estado.apuestas[m.id],m.apuesta);assert.deepEqual(liquidar({...m,cartas:estado.visibles[m.id],apuesta:estado.apuestas[m.id]},estado.visibles.dealer,ronda.ratio),liquidar(m,ronda.dealer,ronda.ratio));}
 assert.deepEqual(plan.eventos.filter(e=>e.tipo==='carta').map(e=>e.cara),ronda.extraidas.map(c=>c.cara));
}
console.log(`OK: 3000 mesas, ${manos} manos, ${cartas} cartas, ${decisiones} decisiones de jugadores, ${divisiones} divisiones, ${dobles} dobles y ${errores} acciones incorrectas rechazadas.`);
