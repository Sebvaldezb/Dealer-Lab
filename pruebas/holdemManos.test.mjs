import assert from 'node:assert/strict';
import {BARAJA,evaluarCinco,mejorMano,comparar,showdown,generarMesa,EJEMPLOS} from '../src/views/components/holdemManos.mjs';
const h=s=>s.split(' ');
const casos=['A♠ J♥ 8♦ 4♣ 2♠','K♠ K♥ 8♣ 5♦ 2♠','Q♠ Q♥ 7♣ 7♦ 2♠','9♠ 9♥ 9♦ K♣ 3♣','5♠ 6♥ 7♦ 8♣ 9♠','A♥ J♥ 8♥ 5♥ 2♥','J♠ J♥ J♦ 4♣ 4♥','6♠ 6♥ 6♦ 6♣ A♠','5♣ 6♣ 7♣ 8♣ 9♣'];
casos.forEach((x,i)=>assert.equal(evaluarCinco(h(x)).categoria,i));
assert.deepEqual(evaluarCinco(h('A♣ 2♥ 3♠ 4♦ 5♥')).clave,[4,5]);
assert.equal(evaluarCinco(h('Q♣ K♥ A♠ 2♦ 3♥')).categoria,0);
assert.deepEqual(mejorMano(h('K♠ K♥ K♦ 7♠ 7♥ 7♦ 2♣')).clave,[6,13,7]);
assert.deepEqual(mejorMano(h('A♠ J♠ 9♠ 7♠ 4♠ 3♠ 2♠')).clave,[5,14,11,9,7,4]);
assert.deepEqual(mejorMano(h('A♠ A♥ K♣ K♦ Q♥ Q♣ 2♠')).clave,[2,14,13,12]);
assert.equal(evaluarCinco(h('10♠ J♠ Q♠ K♠ A♠')).nombre,'Escalera real');
EJEMPLOS.forEach((x,i)=>assert.deepEqual(showdown(x.mesa,x.manos).ganadores,i===1?[0,1]:[0]));
assert.throws(()=>evaluarCinco(h('A♠ A♠ 2♣ 3♣ 4♣')));assert.throws(()=>showdown(EJEMPLOS[0].mesa,[EJEMPLOS[0].manos[0],EJEMPLOS[0].manos[0]]));
// Recuento exhaustivo de las 2,598,960 combinaciones de cinco cartas.
const counts=Array(9).fill(0);for(let a=0;a<48;a++)for(let b=a+1;b<49;b++)for(let c=b+1;c<50;c++)for(let d=c+1;d<51;d++)for(let e=d+1;e<52;e++)counts[evaluarCinco([BARAJA[a],BARAJA[b],BARAJA[c],BARAJA[d],BARAJA[e]]).categoria]++;
assert.deepEqual(counts,[1302540,1098240,123552,54912,10200,5108,3744,624,40]);
let seed=12345;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<1000;i++){const x=generarMesa(2+i%6,rng);assert.equal(new Set([...x.mesa,...x.manos.flat(),...x.quemadas]).size,8+x.manos.length*2);const r=showdown(x.mesa,x.manos);assert.ok(r.ganadores.length);for(const j of r.ganadores)assert.ok(r.resultados.every(m=>comparar(r.resultados[j].clave,m.clave)>=0));x.manos.forEach((m,j)=>assert.deepEqual(mejorMano([...m,...x.mesa].reverse()).clave,r.resultados[j].clave));}
console.log('OK: 2,598,960 manos de cinco cartas, 1,000 mesas y casos dirigidos.');
