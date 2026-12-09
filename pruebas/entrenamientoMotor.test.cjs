'use strict';
const assert=require('node:assert/strict');const M=require('../src/services/entrenamientoMotor.js');
const c=(r,s='♠')=>({r,s});
assert.equal(M.total([c('A'),c('A'),c('9')]).t,21);assert.equal(M.total([c('A'),c('A'),c('K')]).t,12);assert.equal(M.total([c('A'),c('K')]).natural,true);assert.equal(M.total([c('A'),c('K')],true).natural,false);
assert.equal(M.result({cards:[c('A'),c('K')]},[c('7'),c('7'),c('7')]),'Pagar');assert.equal(M.result({cards:[c('7'),c('7'),c('7')]},[c('A'),c('K')]),'Cobrar');assert.equal(M.result({cards:[c('K'),c('K'),c('2')]},[c('K'),c('K'),c('4')]),'Cobrar');
assert.equal(M.corregir({modo:'pagos',apuesta:735},1102.5).correcta,true);assert.equal(M.corregir({modo:'pagos',apuesta:735},1102.4).correcta,false);
let seed=123456;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let ejercicios=0,manos=0;
for(const modo of ['sumas','manos','mesa','pagos','ruleta'])for(let i=0;i<1000;i++){const q=M.generar(modo,rng),pub=M.publica(q),s=M.solucion(q);assert.equal(Object.hasOwn(pub,'esperado'),false);assert.equal(Object.hasOwn(pub,'solucion'),false);assert.equal(M.corregir(q,s).calificacion,100);if(typeof s==='number'){assert.equal(M.corregir(q,s+.1).calificacion,0);assert.equal(pub.digitos.enteros,String(Math.trunc(s)).length)}else if(Array.isArray(s)){assert.deepEqual(s,[...q.posiciones].reverse().map(p=>M.result({cards:p.cartas},q.dealer)));const wrong=[...s];wrong[0]=s[0]==='Cobrar'?'Pagar':'Cobrar';assert.equal(M.corregir(q,wrong).errores,1);manos+=7}else{assert.equal(M.corregir(q,s==='Cobrar'?'Pagar':'Cobrar').calificacion,0);manos++}const cartas=[...(q.cartas||[]),...(q.dealer||[]),...(q.posiciones||[]).flatMap(p=>p.cartas)];const counts={};for(const c of cartas){counts[c.r+c.s]=(counts[c.r+c.s]||0)+1;assert.ok(counts[c.r+c.s]<=6)}ejercicios++}
for(let a=5;a<=2000;a+=5)assert.equal(M.solucion({modo:'pagos',apuesta:a}),a+a/2);
for(const m of M.tables)for(let n=1;n<=20;n++)assert.equal(M.solucion({modo:'ruleta',m,n}),m*n);
assert.throws(()=>M.corregir({modo:'pagos',apuesta:5},'7.5'));assert.throws(()=>M.corregir({modo:'mesa',posiciones:Array.from({length:7},()=>({cartas:[c('K'),c('Q')]})),dealer:[c('8'),c('8'),c('3')]},[]));
console.log(`OK: ${ejercicios} ejercicios, ${manos} manos para resolución, 400 pagos 3:2 y 140 productos de ruleta.`);
