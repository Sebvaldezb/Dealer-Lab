import assert from 'node:assert/strict';
import {CASOS,generarCaso,calcularBotes,liquidarBotes,analizarAllIn,ordenDesdeBoton} from '../src/views/components/holdemBotesLaterales.mjs';
import {comparar} from '../src/views/components/holdemManos.mjs';
let r=liquidarBotes(CASOS[0]);assert.deepEqual(r.botes.map(b=>[b.importe,b.ganadores]),[[300,[1]],[400,[2]]]);
r=liquidarBotes(CASOS[1]);assert.deepEqual(r.botes.map(b=>[b.importe,b.elegibles]),[[400,[1,2,3]],[450,[2,3]]]);assert.deepEqual(r.devoluciones,[{id:3,importe:150}]);
r=liquidarBotes(CASOS[2]);assert.deepEqual(r.botes[0].pagos,[{id:3,importe:152},{id:1,importe:151}]);
r=liquidarBotes(CASOS[3]);assert.deepEqual(r.botes.map(b=>[b.importe,b.ganadores]),[[400,[1]],[300,[2]],[400,[3]]]);
assert.deepEqual(ordenDesdeBoton([1,3,7],7),[1,3,7]);
assert.throws(()=>calcularBotes([{id:1,aporte:200,retirado:true},{id:2,aporte:100,retirado:false}]));
assert.throws(()=>calcularBotes([{id:1,aporte:200,retirado:false},{id:1,aporte:100,retirado:false}]));
assert.throws(()=>calcularBotes([{id:1,aporte:1.5,retirado:false},{id:2,aporte:100,retirado:false}]));
// Independent reference: allocate one chip at a time, merge consecutive eligible sets.
let seed=1723;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};let potCount=0,refundCount=0,ties=0;
for(let i=0;i<5000;i++){const caso=generarCaso(3+i%5,rng);r=liquidarBotes(caso);const {jugadores}=caso;const ref=[],dev=new Map();for(let u=1;u<=Math.max(...jugadores.map(j=>j.aporte));u++){const a=jugadores.filter(j=>j.aporte>=u);if(a.length===1){dev.set(a[0].id,(dev.get(a[0].id)||0)+1);continue;}const ids=a.filter(j=>!j.retirado).map(j=>j.id).sort((a,b)=>a-b);const last=ref.at(-1);if(last&&last.elegibles.join()===ids.join())last.importe+=a.length;else ref.push({importe:a.length,elegibles:ids});}assert.deepEqual(r.botes.map(({importe,elegibles})=>({importe,elegibles})),ref);assert.deepEqual(r.devoluciones,[...dev].map(([id,importe])=>({id,importe})));assert.equal(r.total,r.neto+r.devoluciones.reduce((s,d)=>s+d.importe,0));for(const b of r.botes){assert.equal(b.pagos.reduce((s,p)=>s+p.importe,0),b.importe);for(const p of b.pagos){assert(b.elegibles.includes(p.id));assert(b.elegibles.every(id=>comparar(r.manos[p.id].clave,r.manos[id].clave)>=0));}assert(b.elegibles.filter(id=>comparar(r.manos[id].clave,r.manos[b.ganadores[0]].clave)===0).every(id=>b.ganadores.includes(id)));assert(Math.max(...b.pagos.map(p=>p.importe))-Math.min(...b.pagos.map(p=>p.importe))<=1);potCount++;if(b.ganadores.length>1)ties++;}refundCount+=r.devoluciones.length;}
for(let i=0;i<1000;i++){const incremento=100,ultimaAccion=200,vigente=201+i%200,restantes=i%150;const x=analizarAllIn({vigente,incremento,ultimaAccion,aporte:200,restantes});assert.equal(x.reabre,vigente>=300);assert.equal(x.call,Math.min(vigente-200,restantes));assert.equal(x.minTotal,vigente+100);assert.equal(x.puedeSubir,vigente>=300&&restantes>vigente-200);}
console.log(JSON.stringify({mesas:5000,botes:potCount,devoluciones:refundCount,empates:ties,reaperturas:1000,guiados:4}));
