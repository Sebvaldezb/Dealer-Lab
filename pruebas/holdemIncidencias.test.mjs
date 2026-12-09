import assert from 'node:assert/strict';
import {CASOS,TEMAS,crearIncidencia,crearCola,comprobar} from '../src/views/components/holdemIncidencias.mjs';
let seed=121;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
assert.equal(new Set(CASOS.map(c=>c.id)).size,CASOS.length);
let total=0;const posiciones=new Set();
for(const c of CASOS){for(let i=0;i<100;i++){const x=crearIncidencia(c.id,{rng});assert.equal(x.opciones.length,3);assert.equal(new Set(x.opciones).size,3);assert(x.opciones.includes(c.correcta));assert.equal(x.hechos.includes('{'),false);assert(x.a>=1&&x.a<=7);assert.equal(x.b,x.a%7+1);assert.equal(new Set(x.mesa).size,x.mesa.length);assert.equal(comprobar(x,c.correcta),true);for(const o of x.opciones.filter(o=>o!==c.correcta))assert.equal(comprobar(x,o),false);assert.equal(comprobar(x,'respuesta ajena'),false);posiciones.add(x.opciones.indexOf(x.correcta));total++;}}
assert.equal(posiciones.size,3);
let colas=0;for(const tema of ['Todos',...TEMAS])for(let i=0;i<100;i++){const q=crearCola(tema,rng);assert.deepEqual([...q].sort(),CASOS.filter(c=>tema==='Todos'||tema===c.tema).map(c=>c.id).sort());colas++;}
assert.throws(()=>crearIncidencia('inexistente'));assert.throws(()=>crearCola('inexistente'));
console.log(`OK: ${CASOS.length} plantillas, ${total} instancias, ${colas} colas sin duplicados internos, ${TEMAS.length} categorías.`);
