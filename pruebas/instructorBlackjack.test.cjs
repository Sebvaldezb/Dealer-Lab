'use strict';
const assert=require('node:assert/strict');
const c=require('../src/controllers/instructorControllers.js');
const tarjetas=require('../src/data/flashcardsBlackjack.json');
const E='11111111-1111-4111-8111-111111111111';
const users=[{id_usuario:2,nombre:'Participante prueba',activo:1}];
const calls=[];
function invoke(fn,{rol='administrador',params={},query={},sinUsuario=false,fail=false}={}){
 return new Promise((resolve,reject)=>{const conn={query(sql,args,cb){calls.push([sql,args]);try{if(fail)throw Error('Fallo simulado');let r;
 if(sql.includes('LOCATE'))r=users;
 else if(sql.startsWith('SELECT id_usuario,nombre,activo'))r=users.filter(x=>x.id_usuario===args[0]);
 else if(sql.startsWith('SELECT l.id_leccion'))r=[{id_leccion:1,titulo:'Fundamentos del Blackjack',orden:1,estado:'completada'},{id_leccion:2,titulo:'Fundamentos del pago 3:2',orden:2,estado:'no_iniciada'}];
 else if(sql.startsWith('SELECT id_tarjeta'))r=[{id_tarjeta:tarjetas[0].id,racha:3,proxima_ms:0},{id_tarjeta:'archivada',racha:5,proxima_ms:0}];
 else if(sql.includes('ROW_NUMBER')){assert.equal(args[1],1);r=[{competencia:'manos',aciertos:10,total:10,intentos:2},{competencia:'manos',aciertos:9,total:10,intentos:2},{competencia:'pagos',aciertos:6,total:10,intentos:1}];}
 else if(sql.includes('LIMIT 20')){assert(sql.includes('fin IS NOT NULL'));r=[{id_evaluacion:E,competencia:'pagos',version_motor:1,aciertos:6,total:10,fin:'2026-12-08'}];}
 else if(sql.includes('resultado FROM')){assert(sql.includes('fin IS NOT NULL'));r=args[0]===2&&args[1]===E?[{id_evaluacion:E,competencia:'pagos',version_motor:1,aciertos:6,total:10,resultado:JSON.stringify({detalle:[{id:'1',pregunta:'Pago',answer:'15',respuesta:'10',correcta:false,explicacion:'3:2',interno:'no publicar'}]})}]:[];}
 else throw Error('Consulta inesperada');cb(null,r);}catch(e){cb(e);}}};
 let status=200,headers={};const req={usuario:sinUsuario?null:{id_usuario:1,rol},params,query,getConnection:cb=>cb(null,conn)};const res={set(k,v){headers[k]=v;return this;},status(s){status=s;return this;},json(data){resolve({status,data,headers});}};Promise.resolve(fn(req,res)).catch(reject);
 });
}
(async()=>{
 for(const fn of [c.listar,c.perfil,c.evaluacion]){const n=calls.length;assert.equal((await invoke(fn,{rol:'participante'})).status,403);assert.equal((await invoke(fn,{sinUsuario:true})).status,401);assert.equal(calls.length,n);}
 const l=await invoke(c.listar,{query:{buscar:"%' OR 1=1 --",estado:'todos',pagina:'2'}});assert.equal(l.status,200);assert.deepEqual(calls.at(-1)[1],["%' OR 1=1 --",25]);assert(!calls.at(-1)[0].includes('OR 1=1'));assert.equal(l.headers['Cache-Control'],'no-store');
 assert.equal((await invoke(c.listar,{query:{pagina:'0'}})).status,400);assert.equal((await invoke(c.listar,{query:{estado:'x'}})).status,400);
 assert.equal((await invoke(c.perfil,{params:{id:'x'}})).status,400);assert.equal((await invoke(c.perfil,{params:{id:'3'}})).status,404);
 const p=await invoke(c.perfil,{params:{id:'2'}});assert.equal(p.status,200);assert.deepEqual(p.data.lectura,{hechas:1,total:2});assert.equal(p.data.retencion.consolidadas,1);assert.equal(p.data.retencion.pendientes,1);assert.equal(p.data.retencion.revisadas,1);assert.equal(p.data.dominio.hechas,1);assert.equal(p.data.prioridad.nombre,'Cálculo de pagos');assert.equal(p.data.competencias.find(x=>x.id==='dealer').estado,'Sin evidencia');assert(!JSON.stringify(p.data).includes('"answer"'));
 const ev=await invoke(c.evaluacion,{params:{id:'2',evaluacion:E}});assert.equal(ev.status,200);assert.equal(ev.data.detalle[0].answer,'15');assert(!('interno'in ev.data.detalle[0]));assert.equal((await invoke(c.evaluacion,{params:{id:'3',evaluacion:E}})).status,404);assert.equal((await invoke(c.evaluacion,{params:{id:'2',evaluacion:'22222222-2222-4222-8222-222222222222'}})).status,404);assert.equal((await invoke(c.evaluacion,{params:{id:'2',evaluacion:'x'}})).status,400);
 assert(calls.every(([sql])=>/^SELECT/.test(sql)));assert.equal((await invoke(c.listar,{fail:true})).status,500);
 console.log('OK: 17 solicitudes simuladas; autorización, filtros, expediente, privacidad de evaluaciones y consultas de solo lectura.');
})().catch(e=>{console.error(e);process.exitCode=1;});
