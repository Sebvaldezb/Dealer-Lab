const assert=require('node:assert/strict');
const c=require('../src/controllers/competencyControllers.js');
const rows=[];
function invoke(fn,{uid=1,params={},body={}}={}){
 return new Promise((resolve,reject)=>{
  const conn={query(sql,args,cb){try{let r;
   if(sql.startsWith('SELECT id_evaluacion'))r=rows.filter(x=>x.id_usuario===args[0]&&x.competencia===args[1]&&!x.fin);
   else if(sql.startsWith('INSERT INTO')){const [id_evaluacion,id_usuario,competencia,version_motor,preguntas,total]=args;rows.push({id_evaluacion,id_usuario,competencia,version_motor,preguntas,total,fin:null});r={affectedRows:1};}
   else if(sql.startsWith('SELECT preguntas,resultado'))r=rows.filter(x=>x.id_evaluacion===args[0]&&x.id_usuario===args[1]);
   else if(sql.startsWith('UPDATE')){const [resultado,aciertos,id,u]=args;const row=rows.find(x=>x.id_evaluacion===id&&x.id_usuario===u&&!x.fin);if(row)Object.assign(row,{resultado,aciertos,fin:new Date()});r={affectedRows:row?1:0};}
   else if(sql.startsWith('SELECT competencia,aciertos'))r=[];
   else if(sql.startsWith('SELECT id_tarjeta'))r=[];
   else throw Error('SQL inesperado');cb(null,r);}catch(e){cb(e);}}};
  const req={usuario:{id_usuario:uid},params,body,getConnection:cb=>cb(null,conn)};let status=200;const res={status(s){status=s;return this;},json(data){resolve({status,data});}};Promise.resolve(fn(req,res)).catch(reject);
 });
}
(async()=>{const a=await invoke(c.iniciar,{params:{competencia:'pagos'}});assert.equal(a.status,201);assert(a.data.preguntas.every(q=>!('answer'in q)));
 const b=await invoke(c.iniciar,{params:{competencia:'pagos'}});assert.equal(b.data.id,a.data.id);assert.equal(rows.length,1);
 const id=a.data.id,respuestas=Object.fromEntries(JSON.parse(rows[0].preguntas).map(q=>[q.id,q.answer]));
 assert.equal((await invoke(c.finalizar,{uid:2,params:{id},body:{respuestas}})).status,404);
 assert.equal((await invoke(c.finalizar,{params:{id},body:{respuestas:{}}})).status,400);assert.equal(rows[0].fin,null);
 const r=await invoke(c.finalizar,{params:{id},body:{respuestas}});assert.equal(r.data.aciertos,10);
 const retry=await invoke(c.finalizar,{params:{id},body:{respuestas:{}}});assert.deepEqual(retry.data,r.data);
 const next=await invoke(c.iniciar,{params:{competencia:'pagos'}});assert.notEqual(next.data.id,id);assert.equal(rows.length,2);
 assert.equal((await invoke(c.iniciar,{params:{competencia:'x'}})).status,400);
 const s=await invoke(c.resumen);assert.equal(s.data.competencias.length,5);assert.equal(s.data.retencion.total,142);
 console.log('OK: 9 escenarios del controlador aislado (conexión MySQL simulada).');})().catch(e=>{console.error(e);process.exitCode=1;});
