import assert from 'node:assert/strict';
import {construirRuta} from '../src/views/components/aprendizajeAdaptativo.mjs';
const ids=['manos','dealer','liquidacion','pagos','metodo'];
const nombres=['Lectura de manos','Decisiones del dealer','Liquidación de manos','Cálculo de pagos','Método mental DealerLab'];
const titulos=['Valores de las cartas y tipos de manos','Decisiones del jugador y reglas del dealer','Resolución de manos y control de pagos','Fundamentos del pago 3:2','Método DealerLab 3:2 — descubrimiento y fundamento','Fundamentos del Blackjack'];
const lecciones=titulos.map((titulo,i)=>({id_leccion:100+i,orden:i+1,titulo}));
const tarjetas=[{id:'a',categoria:'manos'},{id:'b',categoria:'calculo'},{id:'c',categoria:'tabla_a'},{id:'d',categoria:'metodo'}];
const ahora=100000;const nota=n=>({aciertos:n,total:10});const comp=ns=>ids.map((id,i)=>({id,nombre:nombres[i],ultimos:ns[i].map(nota)}));
const base={lecciones,progreso:{},competencias:comp([[],[],[],[],[]]),repaso:{tarjetas,estados:[],ahora_ms:ahora}};
const plan=o=>construirRuta({...base,...o});
let p=plan();assert.equal(p.foco.id,'manos');assert.equal(p.foco.estado,'Sin evidencia');assert.equal(p.acciones[0].id,'100');assert.equal(p.acciones.at(-1).id,'manos');assert.equal(p.retencion.nuevas,4);
p=plan({competencias:comp([[9,10],[8],[7],[4],[9]])});assert.equal(p.foco.id,'pagos');assert.equal(p.foco.nota,40);assert.equal(p.acciones[0].id,'103');assert.equal(p.dominio.hechas,1);
p=plan({competencias:comp([[9,9],[9],[9,9],[9,9],[9,9]])});assert.equal(p.foco.id,'dealer');assert.equal(p.foco.estado,'En consolidación');assert(!p.acciones.some(x=>x.tipo==='leccion'));
p=plan({competencias:comp([[9,9],[9,9],[9,9],[9,9],[9,9]])});assert.equal(p.foco,null);assert.equal(p.dominio.hechas,5);assert.equal(p.acciones[0].id,'100');
p=plan({repaso:{tarjetas,estados:[{id_tarjeta:'a',proxima_ms:ahora-1,racha:0},{id_tarjeta:'b',proxima_ms:ahora+1,racha:3},{id_tarjeta:'c',proxima_ms:ahora,racha:1},{id_tarjeta:'obsoleta',proxima_ms:0,racha:3}],ahora_ms:ahora}});assert.equal(p.retencion.pendientes,2);assert.equal(p.retencion.consolidadas,1);assert.equal(p.retencion.nuevas,1);assert.equal(p.acciones[0].id,'todas');assert.equal(p.acciones.filter(a=>a.tipo==='repaso').length,1);
p=plan({progreso:{100:{estado:'completada'}}});assert.equal(p.acciones[0].id,'105');assert.equal(p.lectura.hechas,1);
p=plan({lecciones:[]});assert(!p.acciones.some(a=>a.tipo==='leccion'));assert.equal(p.lectura.total,0);
p=plan({competencias:comp([[9,9],[9,9],[9,9],[9,9],[9,9]]),progreso:Object.fromEntries(lecciones.map(l=>[l.id_leccion,{estado:'completada'}])),repaso:{tarjetas,estados:tarjetas.map(t=>({id_tarjeta:t.id,proxima_ms:ahora+100,racha:3})),ahora_ms:ahora}});assert.equal(p.acciones.length,0);
assert.throws(()=>plan({progreso:null}),/incompletas/);assert.throws(()=>plan({competencias:[]}),/Faltan/);assert.throws(()=>plan({repaso:null}),/incompletas/);
// Barrido de 3^5 estados: nunca propone evaluar una competencia dominada mientras exista otra sin dominar.
let n=0;for(let a=0;a<243;a++){let x=a;const ns=ids.map(()=>{const k=x%3;x=Math.floor(x/3);return [[],[5],[9,9]][k];});const r=plan({competencias:comp(ns)});assert.equal(r.dominio.hechas,ns.filter(v=>v.length===2).length);if(r.foco){assert.notEqual(r.foco.estado,'Dominio demostrado');assert.equal(r.acciones.filter(a=>a.tipo==='evaluacion').length,1);assert.equal(r.acciones.at(-1).id,r.foco.id);}else assert(!r.acciones.some(a=>a.tipo==='evaluacion'));assert.equal(new Set(r.acciones.map(a=>a.tipo+':'+a.id)).size,r.acciones.length);n++;}
console.log(`OK: 8 escenarios dirigidos, 3 validaciones de datos incompletos y ${n} combinaciones de competencias.`);
