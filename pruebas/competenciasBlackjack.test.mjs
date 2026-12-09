import assert from 'node:assert/strict';
import {COMPETENCIAS,generarEvaluacion,publicas,corregir,estadoCompetencia} from '../src/services/competenciasBlackjack.mjs';
let count=0;
for(const {id} of COMPETENCIAS){for(let semilla=0;semilla<200;semilla++){
 const qs=generarEvaluacion(id,semilla);assert.equal(qs.length,10);assert.deepEqual(qs,generarEvaluacion(id,semilla));
 assert.equal(new Set(qs.map(q=>q.id)).size,10);
 assert(publicas(qs).every(q=>!('answer'in q)&&!('explicacion'in q)));
 for(const q of qs)if(q.tipo==='opcion'){assert(q.opciones.includes(q.answer));assert.equal(new Set(q.opciones).size,q.opciones.length);}
 const r=Object.fromEntries(qs.map(q=>[q.id,q.answer]));assert.equal(corregir(qs,r).aciertos,10);
 const q=qs[0];r[q.id]=q.tipo==='opcion'?q.opciones.find(x=>x!==q.answer):String(Number(q.answer)+1);assert.equal(corregir(qs,r).aciertos,9);
 delete r[q.id];assert.throws(()=>corregir(qs,r));count++;
}}
assert.equal(estadoCompetencia([]),'Sin evidencia');assert.equal(estadoCompetencia([{aciertos:9,total:10}]),'En consolidación');assert.equal(estadoCompetencia([{aciertos:9,total:10},{aciertos:10,total:10}]),'Dominio demostrado');assert.equal(estadoCompetencia([{aciertos:8,total:10},{aciertos:10,total:10}]),'En desarrollo');
assert.equal(corregir([{id:'1',tipo:'numero',answer:'262.50'}],{'1':'262,5'}).aciertos,1);assert.throws(()=>corregir([{id:'1',tipo:'numero',answer:'0'}],{'1':'0e2'}));
console.log(`OK: ${count} evaluaciones, ${count*10} preguntas; reproducibilidad, respuestas ocultas, puntuación y criterio de dominio.`);
