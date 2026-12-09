'use strict';
const assert=require('node:assert/strict');
const c=require('../src/controllers/trainingControllers.js');
const M=require('../src/services/entrenamientoMotor.js');
let ahora=100000;let db={sesiones:[],entrenamiento:[],intentos:[],evaluaciones:[]};let snap,forceFailure=false,commits=0,rollbacks=0;
const conn={beginTransaction(cb){snap=structuredClone(db);cb()},commit(cb){commits++;snap=null;cb()},rollback(cb){rollbacks++;db=snap;snap=null;cb()},query(sql,args,cb){try{let out;const [a,b,d,e,f,g,h,i]=args;
 if(sql.startsWith('SELECT e.id_ejercicio'))out=[{id_ejercicio:42}];
 else if(sql.startsWith('INSERT INTO sesiones')){const id_sesion=db.sesiones.length+1;db.sesiones.push({id_sesion,id_usuario:a,modo:'practica',fin:null});out={insertId:id_sesion}}
 else if(sql.startsWith('INSERT INTO entrenamiento_sesiones')){db.entrenamiento.push({id_sesion:a,id_ejercicio:b,motor:d,version_motor:e,preguntas:f,presentado:'t'});out={affectedRows:1}}
 else if(sql.startsWith('SELECT s.id_sesion')){const s=db.sesiones.find(x=>x.id_sesion===a&&x.id_usuario===b);const t=db.entrenamiento.find(x=>x.id_sesion===a);out=s&&t?[{...s,...t,preguntas:JSON.parse(t.preguntas)}]:[]}
 else if(sql.startsWith('SELECT i.id_intento'))out=db.intentos.filter(x=>x.id_sesion===a&&x.id_usuario===b&&x.id_ejercicio===d).map(x=>({...x,contexto:JSON.parse(x.contexto),respuesta_json:sql.includes("CAST(i.respuesta_json AS CHAR CHARACTER SET utf8mb4) AS respuesta_json")?x.respuesta_json:JSON.parse(x.respuesta_json),...db.evaluaciones.find(y=>y.id_intento===x.id_intento)}));
 else if(sql.startsWith('SELECT CAST(UNIX_TIMESTAMP'))out=[{ahora}];
 else if(sql.startsWith('SELECT t.preguntas FROM'))out=db.entrenamiento.filter(x=>x.motor===b&&x.version_motor===d&&JSON.parse(x.preguntas).clave===e&&db.sesiones.some(y=>y.id_sesion===x.id_sesion&&y.id_usuario===a&&y.fin!=null&&(y.fin<f||(y.fin===g&&y.id_sesion<h)))).map(x=>({preguntas:JSON.parse(x.preguntas)}));
 else if(sql.startsWith('SELECT GREATEST'))out=[{segundos:3}];
 else if(sql.startsWith('INSERT INTO intentos')){const id_intento=db.intentos.length+1;db.intentos.push({id_intento,id_usuario:a,id_ejercicio:b,id_sesion:d,respuesta_usuario:e,respuesta_json:f,contexto:g,tiempo_segundos:h,cantidad_errores:i,cantidad_fichas:args[8]??null});out={insertId:id_intento}}
 else if(sql.startsWith('INSERT INTO evaluaciones')){if(forceFailure)throw Error('Fallo intencional');db.evaluaciones.push({id_intento:a,calificacion:b});out={affectedRows:1}}
 else if(sql.startsWith('UPDATE sesiones')){db.sesiones.find(x=>x.id_sesion===a&&x.id_usuario===b).fin=ahora;out={affectedRows:1}}
 else if(sql.startsWith('UPDATE entrenamiento_sesiones SET preguntas=')){db.entrenamiento.find(x=>x.id_sesion===b).preguntas=a;out={affectedRows:1}}else if(sql.startsWith('UPDATE entrenamiento_sesiones'))out={affectedRows:1};else throw Error('SQL sin simular: '+sql);cb(null,out)}catch(err){cb(err)}}};
async function call(fn,{uid=1,id=1,body={}}={}){let status,data;await c[fn]({usuario:{id_usuario:uid},params:{id:String(id)},body,getConnection:cb=>cb(null,conn)},{status(s){status=s;return this},json(d){data=d}});return {status,data}}

const C=require('../src/services/configuracionEntrenamiento.js');
const conf={tipo:'cantidad',cantidad:3,auto:true,rango:'inicial'};
const timed={tipo:'tiempo',segundos:30,auto:true,tabla:17};
const q=id=>JSON.parse(db.entrenamiento.find(x=>x.id_sesion===id).preguntas);
async function start(modo,configuracion,uid=1){const r=await call('iniciar',{uid,body:{modo,configuracion}});assert.equal(r.status,201);return r.data}
async function answer(s,correct=true,uid=1){ahora+=1000;const p=q(s.id_sesion).preguntas[s.contestadas];const r=await call('responder',{uid,id:s.id_sesion,body:{orden:s.contestadas,respuesta:correct?M.solucion(p):0}});assert.equal(r.status,200);return r.data}
(async()=>{
 for(const v of [null,{}, {tipo:'cantidad',cantidad:101,auto:true},{tipo:'tiempo',segundos:1,auto:true},{tipo:'libre',auto:'yes'},{...conf,rango:'x'}])assert.equal((await call('iniciar',{body:{modo:'pagos',configuracion:v}})).status,400);
 assert.equal((await call('iniciar',{body:{modo:'chipeo_fisico',configuracion:conf}})).status,400);
 let s=await start('pagos',conf);assert.equal(s.total,3);assert.equal(q(s.id_sesion).preguntas.length,1);assert.ok(s.pregunta.apuesta<=100);assert.equal(s.pregunta.esperado,undefined);s=await answer(s);assert.equal(q(s.id_sesion).preguntas.length,2);const dup=await call('responder',{id:s.id_sesion,body:{orden:0,respuesta:0}});assert.equal(dup.data.contestadas,1);s=await answer(s,false);s=await answer(s);assert.equal(s.cerrada,true);assert.equal(s.motivo,'cantidad');assert.equal(s.record.primero,true);assert.equal(s.aciertos,2);assert.equal(s.informe.detalle.length,3);
 s=await start('pagos',conf);for(let j=0;j<3;j++)s=await answer(s);assert.equal(s.record.nuevo,true);assert.equal(s.record.previo.aciertos,2);assert.equal(s.record.mejor.aciertos,3);
 s=await start('pagos',{...conf,auto:false});for(let j=0;j<3;j++)s=await answer(s);assert.equal(s.record.primero,true);
 s=await start('pagos',conf,2);for(let j=0;j<3;j++)s=await answer(s,true,2);assert.equal(s.record.primero,true);
 s=await start('ruleta',timed);assert.equal(s.restante_ms,30000);assert.equal(s.pregunta.m,17);s=await answer(s);assert.equal(s.restante_ms,29000);assert.equal(s.cerrada,false);const t=s.id_sesion;ahora+=29000;const before=db.intentos.length;let r=await call('responder',{id:t,body:{orden:1,respuesta:M.solucion(q(t).preguntas[1])}});assert.equal(r.data.cerrada,true);assert.equal(r.data.motivo,'tiempo');assert.equal(r.data.contestadas,1);assert.equal(r.data.record.primero,true);assert.equal(r.data.duracion_ms,30000);assert.equal(db.intentos.length,before);assert.equal((await call('consultar',{id:t,uid:2})).status,404);
 s=await start('ruleta',timed);s=await answer(s);s=await answer(s);ahora+=28000;r=await call('consultar',{id:s.id_sesion});assert.equal(r.data.record.nuevo,true);assert.equal(r.data.record.previo.aciertos,1);assert.equal(r.data.record.mejor.aciertos,2);
 s=await start('ruleta',timed);s=await answer(s);r=await call('cerrar',{id:s.id_sesion});assert.equal(r.data.motivo,'manual');assert.equal(r.data.record,null);
 s=await start('ruleta',timed);ahora+=30000;r=await call('consultar',{id:s.id_sesion});assert.equal(r.data.contestadas,0);assert.equal(r.data.record,null);assert.equal(r.data.cerrada,true);
 s=await start('sumas',{tipo:'libre',auto:true,cartas:4});assert.equal(s.pregunta.cartas.length,4);for(let j=0;j<12;j++){s=await answer(s);assert.equal(s.pregunta.cartas.length,4)}r=await call('cerrar',{id:s.id_sesion});assert.equal(r.data.motivo,'libre');assert.equal(r.data.contestadas,12);assert.equal(r.data.total,12);assert.equal(r.data.record,null);
 // Regression 09.5.1: native JSON scalar strings returned by MySQL2.
 const rc={tipo:'cantidad',cantidad:10,auto:true};
 s=await start('ruleta_reconocer',rc);const sid=s.id_sesion;const respuestas=[];
 for(let j=0;j<10;j++){
   const p=q(sid).preguntas[j];const respuesta=j===0?'Medio':j===1?'Línea':M.solucion(p);
   respuestas.push(respuesta);const a=await call('responder',{id:sid,body:{orden:j,respuesta}});
   assert.equal(a.status,200,`Ruleta: guardar ejercicio ${j+1}`);s=a.data;
   assert.equal(s.contestadas,j+1);
   if(j===8){assert.equal(s.cerrada,false);assert.equal((await call('consultar',{id:sid})).data.contestadas,9);}
 }
 assert.equal(s.cerrada,true);assert.equal(s.informe.detalle.length,10);
 assert.deepEqual(s.informe.detalle.map(x=>x.respuesta),respuestas);assert.equal(s.record.primero,true);
 assert.equal(db.intentos.filter(x=>x.id_sesion===sid).length,10);
 assert.deepEqual((await call('consultar',{id:sid})).data.informe,s.informe);
 assert.equal((await call('responder',{id:sid,body:{orden:9,respuesta:respuestas[9]}})).status,200);
 assert.equal(db.intentos.filter(x=>x.id_sesion===sid).length,10);
 // Exercise all digital modes through the real controller and final report with native driver values.
 for(const modo of Object.keys(M.catalogo).filter(m=>!M.esFisico(m))){
   let a=await start(modo,{tipo:'cantidad',cantidad:1,auto:true});const respuesta=M.solucion(q(a.id_sesion).preguntas[0]);
   const b=await call('responder',{id:a.id_sesion,body:{orden:0,respuesta}});
   assert.equal(b.status,200,modo);assert.equal(b.data.cerrada,true,modo);assert.deepEqual(b.data.informe.detalle[0].respuesta,respuesta,modo);
 }
 // Native JSON object from a physical practice must also survive final reporting.
 const fis=await call('iniciar',{body:{modo:'chipeo_fisico'}});const fid=fis.data.id_sesion;
 assert.equal((await call('detener',{id:fid})).status,200);
 const reporte={fichas:200,stacks:10,errores:0,notas:'Práctica completa'};
 const fin=await call('responder',{id:fid,body:{orden:0,respuesta:reporte}});
 assert.equal(fin.status,200);assert.deepEqual(fin.data.informe.detalle[0].respuesta,reporte);
 console.log('OK 09.5.1: cierre 9/10 -> 10/10, Medio y Línea, recuperación, reintentos sin duplicados, todos los modos digitales y reporte físico con JSON nativo simulado.');
 // Cap without making hundreds of mock transactions: unit boundary and incremental response logic.
 assert.equal(C.total({tipo:'libre'}),500);assert.equal(C.total({tipo:'tiempo'}),500);assert.equal(C.total({tipo:'cantidad',cantidad:100}),100);
 const c=C.normalizar('pagos',{...conf,segundos:99},10);assert.deepEqual(c,conf);
 for(const modo of Object.keys(M.catalogo).filter(m=>!M.esFisico(m))){const c=C.normalizar(modo,{tipo:'cantidad',cantidad:1,auto:true},10);for(let i=0;i<100;i++){const pregunta=C.generar(M,modo,c);assert.equal(M.corregir(pregunta,M.solucion(pregunta)).correcta,true)}}
 console.log('OK: 2500 ejercicios; configuración validada, generación progresiva, cuenta regresiva, expiración exacta, récords comparables y privados, práctica libre, cierre anticipado e idempotencia (MySQL simulado).');
})().catch(e=>{console.error(e);process.exitCode=1});
