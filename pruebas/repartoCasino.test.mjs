import assert from 'node:assert/strict';
import {planReparto,estadoReparto,coordenadasPosicionDealer,origenZapataDealer} from '../src/views/components/repartoCasino.mjs';
import {mesas,liquidar,valorMano} from '../src/views/components/simulacionBlackjack.mjs';
import {agruparPosiciones} from '../src/views/components/mesaCasinoUI.mjs';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
let cartas=0,split=0,naturales=0;
const pruebas=[...mesas,...Array.from({length:3000},(_,i)=>generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]}))];
for(const r of pruebas){
 const p=planReparto(r), n=p.eventos.length;
 const grupos=agruparPosiciones(r.manos);
 const coords=grupos.map((_,i)=>coordenadasPosicionDealer(i,grupos.length));
 assert.ok(coords.every(x=>x.y>=30-1e-8&&x.y<=46+1e-8));
 for(let i=1;i<coords.length;i++)assert.ok(coords[i].x>coords[i-1].x);
 for(let v=0;v<2;v++){
   const vuelta=p.eventos.slice(v*(grupos.length+1),(v+1)*(grupos.length+1));
   assert.deepEqual(vuelta.map(e=>e.destino),[...grupos.map(g=>g.manos[v===1&&g.manos.length===2?1:0].id),'dealer']);
 }
 assert.ok(origenZapataDealer.x<.5&&origenZapataDealer.y>.5);
 assert.equal(p.exacto,!!r.extraidas);
 assert.deepEqual(estadoReparto(p,0).visibles,{});
 assert.equal(p.eventos.filter(e=>e.tipo==='revelar').length,2);
 const primera=p.eventos.findIndex(e=>e.destino==='dealer'&&e.indice===0&&e.tipo==='carta');
 const segunda=p.eventos.findIndex(e=>e.destino==='dealer'&&e.indice===1&&e.tipo==='carta');
 const revelarPrimera=p.eventos.findIndex(e=>e.tipo==='revelar'&&e.indice===0);
 const revelar=p.eventos.findIndex(e=>e.tipo==='revelar'&&e.indice===1);
 assert.ok(primera>=0&&primera<segunda&&revelarPrimera===segunda+1&&revelar>revelarPrimera);
 assert.deepEqual(estadoReparto(p,segunda+1).visibles.dealer,['?','?']);
 assert.deepEqual(estadoReparto(p,revelarPrimera+1).visibles.dealer,[r.dealer[0],'?']);
 const desarrollo=p.eventos.filter(e=>e.fase==='Desarrollo de manos');
 if(valorMano(r.dealer.slice(0,2)).natural) assert.equal(revelar,revelarPrimera+1);
 else assert.ok(desarrollo.every(e=>p.eventos.indexOf(e)>revelarPrimera&&p.eventos.indexOf(e)<revelar));
 for(let i=0;i<=n;i++){
  const e=estadoReparto(p,i);assert.equal(e.terminado,i===n);
  if(i>primera&&i<=revelarPrimera)assert.equal(e.visibles.dealer[0],'?');
  if(i>revelarPrimera)assert.equal(e.visibles.dealer[0],r.dealer[0]);
  if(i>segunda&&i<=revelar)assert.equal(e.visibles.dealer[1],'?');
  if(i>revelar)assert.equal(e.visibles.dealer[1],r.dealer[1]);
 }
 const final=estadoReparto(p,n).visibles;
 assert.deepEqual(final.dealer,r.dealer);
 for(const m of r.manos){assert.deepEqual(final[m.id],m.cartas);assert.deepEqual(liquidar({...m,cartas:final[m.id]},final.dealer,r.ratio||'3:2'),liquidar(m,r.dealer,r.ratio||'3:2'));}
 assert.equal(p.eventos.filter(e=>e.tipo==='carta').length,r.dealer.length+r.manos.reduce((a,m)=>a+m.cartas.length,0));
 cartas+=n-2;split+=r.manos.filter(m=>m.dividida).length;naturales+=Number(revelar===revelarPrimera+1);
}
console.log(`OK: ${pruebas.length} mesas, ${cartas} cartas, ${split} manos divididas, ${naturales} revelaciones inmediatas; secuencia izquierda a derecha desde el dealer, dos vueltas, ambas tapadas, primera revelada tras segunda y segunda revelada cuando corresponde y liquidación conservadas.`);
