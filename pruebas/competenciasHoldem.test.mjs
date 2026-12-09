import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {COMPETENCIAS,generarEvaluacion,publicas,corregir,estadoCompetencia} from '../src/services/competenciasHoldem.mjs';
import {construirRuta} from '../src/views/components/aprendizajeAdaptativo.mjs';
import {COMPETENCIAS as BJ} from '../src/services/competenciasBlackjack.mjs';
const tarjetas=JSON.parse(readFileSync(new URL('../src/data/flashcardsHoldem.json',import.meta.url)));
assert.equal(tarjetas.length,104);assert(COMPETENCIAS.every(c=>c.id.length<=32&&!BJ.some(b=>b.id===c.id)));
let evaluaciones=0,preguntas=0;
for(const c of COMPETENCIAS)for(let s=0;s<200;s++){
 const qs=generarEvaluacion(c.id,s);assert.deepEqual(qs,generarEvaluacion(c.id,s));assert.equal(qs.length,10);assert.equal(new Set(qs.map(q=>q.pregunta)).size,10);assert.equal(new Set(qs.map(q=>q.id)).size,10);
 for(const q of qs){assert(q.explicacion);if(q.tipo==='opcion'){assert(q.opciones.includes(q.answer));assert.equal(new Set(q.opciones).size,q.opciones.length);}else assert(Number.isFinite(Number(q.answer)));}
 assert(publicas(qs).every(q=>!('answer'in q)&&!('explicacion'in q)));const respuestas=Object.fromEntries(qs.map(q=>[q.id,q.answer]));assert.equal(corregir(qs,respuestas).aciertos,10);assert.throws(()=>corregir(qs,{}));
 const q=qs[0];respuestas[q.id]=q.tipo==='opcion'?q.opciones.find(o=>o!==q.answer):String(Number(q.answer)+1);assert.equal(corregir(qs,respuestas).aciertos,9);
 evaluaciones++;preguntas+=qs.length;
}
const lecciones=[];for(const f of ['07_holdem_fundamentos','08_holdem_turnos','09_holdem_apuestas','10_holdem_botes_laterales','11_holdem_incidencias']){const sql=readFileSync(new URL(`../scripts/Academia/${f}.sql`,import.meta.url),'utf8');for(const m of sql.matchAll(/^\s*\((\d+),\s*'([^']+)'/gm))lecciones.push({id_leccion:Number(m[1]),orden:Number(m[1]),titulo:m[2]});}assert.equal(lecciones.length,26);
const evidencias={lecciones,progreso:{},repaso:{tarjetas,estados:[],ahora_ms:Date.now()},disciplina:'holdem'};
const estados=[[],[{aciertos:6,total:10}],[{aciertos:9,total:10}],[{aciertos:10,total:10},{aciertos:9,total:10}]];
let rutas=0;
for(let n=0;n<4**5;n++){const competencias=COMPETENCIAS.map((c,i)=>({...c,ultimos:estados[Math.floor(n/4**i)%4]}));const plan=construirRuta({...evidencias,competencias});assert.equal(plan.lectura.total,26);assert.equal(plan.retencion.total,104);assert.equal(plan.dominio.total,5);assert.equal(plan.dominio.hechas,competencias.filter(c=>estadoCompetencia(c.ultimos)==='Dominio demostrado').length);if(plan.foco){assert(plan.acciones.some(a=>a.tipo==='evaluacion'&&a.id===plan.foco.id));assert(plan.acciones.some(a=>a.tipo==='simulacion'&&a.laboratorio));assert(plan.acciones.filter(a=>a.tipo==='repaso').every(a=>a.id==='todas'||tarjetas.some(t=>t.categoria===a.id)));}rutas++;}
for(const c of COMPETENCIAS){const competencias=COMPETENCIAS.map(k=>({...k,ultimos:k.id===c.id?estados[1]:estados[3]}));const plan=construirRuta({...evidencias,competencias});assert.equal(plan.foco.id,c.id);assert(plan.acciones.some(a=>a.tipo==='leccion'));const vencida=tarjetas[0].id;const p=construirRuta({...evidencias,competencias,repaso:{...evidencias.repaso,estados:[{id_tarjeta:vencida,racha:3,proxima_ms:0}]}});assert.equal(p.acciones[0].tipo,'repaso');assert.equal(p.retencion.consolidadas,1);}
assert.throws(()=>construirRuta({...evidencias,competencias:[]}));
console.log(`OK: ${evaluaciones} evaluaciones, ${preguntas} preguntas, ${rutas} combinaciones adaptativas, 5 focos y repasos vencidos.`);
