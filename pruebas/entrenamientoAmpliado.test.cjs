'use strict';
const assert=require('node:assert/strict'),M=require('../src/services/entrenamientoMotor.js'),H=require('../src/views/components/holdemManos.mjs');
let seed=92323;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let n=0;for(const modo of ['denominaciones','ruleta_pagos','liquidacion','holdem_showdown','ultimate_ante'])for(let i=0;i<1000;i++){
 const q=M.generar(modo,rng),s=M.solucion(q),pub=M.publica(q);assert.equal(M.corregir(q,s).calificacion,100);assert.ok(!Object.hasOwn(pub,'esperado'));
 if(modo==='denominaciones'){assert.equal(new Set(q.grupos.map(g=>g.v)).size,3);assert.equal(s,q.grupos.reduce((a,g)=>a+g.v*g.cantidad,0))}
 if(modo==='ruleta_pagos')assert.equal(s,q.m*q.unidad*q.cantidad);
 if(modo==='liquidacion')assert.equal(s,M.result({cards:q.cartas},q.dealer)==='Pagar'?q.apuesta*(M.total(q.cartas).natural?1.5:1):0);
 if(q.manos){assert.equal(new Set([...q.comunitarias,...q.manos.flat()]).size,9);const r=H.showdown(q.comunitarias,q.manos);assert.equal(s,modo==='holdem_showdown'?(r.ganadores.length===2?'Empate':`Jugador ${r.ganadores[0]+1}`):(r.resultados[1].categoria===0||r.ganadores.length===2?'Empate':r.ganadores[0]===0?'Pagar':'Cobrar'))}
 if(typeof s==='number')assert.equal(M.corregir(q,s+.1).correcta,false);else assert.equal(M.corregir(q,M.opciones(modo).find(x=>x!==s)).correcta,false);n++;
}
const q=M.generar('chipeo_fisico');assert.deepEqual(q.objetivo,{fichas:200,stacks:10,tamano:20,segundos:90,errores:0});assert.equal(M.publica(q).digitos,null);assert.throws(()=>M.corregir(q,200));assert.throws(()=>M.reporteFisico(q,{fichas:180,stacks:10,errores:0,notas:''}));assert.deepEqual(M.reporteFisico(q,{fichas:200,stacks:10,errores:0,notas:' ok ',calificacion:100}),{fichas:200,stacks:10,errores:0,notas:'ok'});
assert.deepEqual(M.reporteFisico(M.generar('cartas_fisico'),{errores:2,notas:'corte'}),{errores:2,notas:'corte'});
console.log(`OK: ${n} ejercicios nuevos; objetivos y validación física.`);
