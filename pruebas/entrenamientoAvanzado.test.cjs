'use strict';
const assert=require('node:assert/strict'),M=require('../src/services/entrenamientoMotor'),A=require('../src/services/entrenamientoAvanzado'),H=require('../src/views/components/holdemManos.mjs');
let seed=93031;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
// Reconstrucción independiente de los números cubiertos a partir de la geometría.
function cobertura(b){const ns=[];for(let n=1;n<=36;n++){const c=(n-1)%3,r=Math.floor((n-1)/3);if(b.x===0?c>=0&&Math.abs(r+.5-b.y)<=.5:Math.abs(c+.5-b.x)<=.5&&Math.abs(r+.5-b.y)<=.5)ns.push(n)}return ns}
assert.equal(A.tapete.length,138);assert.equal(new Set(A.tapete.map(b=>`${b.x}:${b.y}`)).size,138);for(const b of A.tapete){assert.deepEqual(b.nums,cobertura(b));assert.equal(M.solucion({modo:'ruleta_reconocer',marca:b}),b.nombre);assert.equal(b.m,36/b.nums.length-1)}
const c=(r,s='♠')=>({r,s});
assert.equal(M.solucion({modo:'bj_dealer',cartas:[c('A'),c('6')],h17:true}),'Pedir');assert.equal(M.solucion({modo:'bj_dealer',cartas:[c('A'),c('6')],h17:false}),'Terminar');
assert.equal(M.solucion({modo:'bj_split_doble',dealer:[c('9'),c('9')],manos:[{cartas:[c('A'),c('K')],split:true,apuesta:100},{cartas:[c('10'),c('10'),c('2')],split:true,apuesta:100}]}),100);
for(const [a,b,n] of [[c('7'),c('7'),25],[c('7'),c('7','♣'),12],[c('7'),c('7','♥'),6],[c('7'),c('8'),0]])assert.equal(M.solucion({modo:'bj_par',cartas:[a,b],apuesta:50}),50*n);
const premios=[[['7♠','7♠','7♠'],200],[['7♠','7♥','7♦'],50],[['6♠','7♠','8♠'],100],[['6♠','7♥','8♦'],30],[['A♠','5♠','5♠'],10],[['A♠','5♥','5♦'],3],[['8♠','7♥','5♦'],2],[['8♠','6♥','5♦'],1],[['2♠','3♥','4♦'],0]];for(const [cs,n] of premios){const cards=cs.map(x=>c(x.slice(0,-1),x.slice(-1)));assert.equal(M.solucion({modo:'bj_lucky',cartas:cards.slice(0,2),up:cards[2],apuesta:100}),100*n)}
const ult={comunitarias:['2♣','4♦','10♣','J♣','Q♣'],manos:[['K♣','A♣'],['2♥','3♦']],apuesta:100};assert.equal(M.solucion({modo:'ultimate_blind',...ult}),50000);assert.equal(M.solucion({modo:'ultimate_trips',...ult}),5000);
const noCalifica={comunitarias:['2♣','4♦','7♥','9♠','J♣'],manos:[['A♠','K♥'],['Q♦','8♠']]};assert.equal(M.solucion({modo:'ultimate_ante',...noCalifica}),'Empate');assert.equal(M.solucion({modo:'ultimate_play',...noCalifica}),'Pagar');
assert.equal(M.solucion({modo:'bj_seguro',dealer:[c('A'),c('K')],seguro:50}),100);assert.equal(M.solucion({modo:'bj_seguro',dealer:[c('A'),c('9')],seguro:50}),0);
assert.equal(M.solucion({modo:'ruleta_externas',nombre:'Par',ganador:0,apuesta:50}),0);
const stats={};for(const modo of Object.keys(A.catalogo)){const respuestas=new Set();for(let i=0;i<1000;i++){const q=M.generar(modo,rng),s=M.solucion(q),pub=M.publica(q);assert.equal(M.corregir(q,s).correcta,true);assert.ok(!Object.hasOwn(pub,'esperado'));assert.ok(!Object.hasOwn(pub,'solucion'));respuestas.add(s);if(typeof s==='number'){assert.ok(Number.isFinite(s)&&s>=0&&s<=1e6);assert.equal(M.corregir(q,s+.1).correcta,false);assert.ok(pub.digitos)}else{assert.ok(pub.opciones.includes(s));assert.equal(M.corregir(q,pub.opciones.find(x=>x!==s)).correcta,false);assert.throws(()=>M.corregir(q,'INVÁLIDO'));}
 if(modo==='ruleta_combinadas'){let total=0;assert.equal(new Set(q.marcas.map(b=>`${b.x}:${b.y}`)).size,q.marcas.length);for(const b of q.marcas){const nums=cobertura(b);assert.ok(nums.length);if(nums.includes(q.ganador))total+=(36/nums.length-1)*b.cantidad*q.unidad;}assert.equal(s,total);assert.ok(q.marcas.every(b=>!Object.hasOwn(b,'nums')&&!Object.hasOwn(b,'m')))}
 if(modo==='ruleta_reconocer'){assert.deepEqual(Object.keys(q.marca).sort(),['x','y']);assert.equal(s,A.tipos.find(t=>t[1]===36/cobertura(q.marca).length-1)[0]);}
 if(modo==='bj_acumulado'){assert.equal(q.preTotal,M.total(q.previas).t);assert.ok(q.preTotal<21);assert.equal(q.suave,M.total(q.previas).soft)}
 if(modo==='bj_split_doble'){assert.ok(q.manos.length===1?q.manos[0].doble&&q.manos[0].cartas.length===3:q.manos.every(h=>h.split)&&q.manos[0].cartas[0].r===q.manos[1].cartas[0].r);}
 if(q.comunitarias)assert.equal(new Set([...q.comunitarias,...q.manos.flat()]).size,5+2*q.manos.length);
 if(modo==='holdem_botes'){const max=Math.max(...q.jugadores.map(j=>j.aporte)),botes=[];let dev=0;for(let i=1;i<=max;i++){const activos=q.jugadores.filter(j=>j.aporte>=i);if(activos.length===1){dev++;continue}const k=activos.filter(j=>!j.retirado).map(j=>j.id).join();if(botes.at(-1)?.k===k)botes.at(-1).n+=activos.length;else botes.push({k,n:activos.length});}assert.equal(s,q.objetivo==='principal'?botes[0].n:q.objetivo==='lateral'?botes[1].n:q.objetivo==='devolucion'?dev:botes.reduce((a,b)=>a+b.n,0));}
 if(modo==='chipeo_cambio')assert.equal(s*q.destino.v,q.cantidad*q.origen.v);
 }assert.ok(respuestas.size>1);stats[modo]=respuestas.size;}
assert.equal(stats.ruleta_reconocer,5);assert.equal(stats.holdem_categoria,10);assert.equal(stats.bj_par===6,true);assert.equal(Object.keys(M.catalogo).length,27);
console.log('OK: 15000 ejercicios nuevos, 138 posiciones de ruleta, 15 entrenadores, bonos y botes contrastados.');console.log(JSON.stringify(stats));
