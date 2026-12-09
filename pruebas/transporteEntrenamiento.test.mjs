import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const source=await readFile(new URL('../src/views/services/entrenamiento.js',import.meta.url),'utf8');
const api=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const original=globalThis.fetch;
const received=[];
const server=createServer(async(req,res)=>{
 const chunks=[];for await(const chunk of req)chunks.push(chunk);
 const raw=Buffer.concat(chunks).toString();
 received.push({url:req.url,method:req.method,auth:req.headers.authorization,type:req.headers['content-type'],body:raw?JSON.parse(raw):null});
 res.setHeader('Content-Type','application/json');
 if(req.headers.authorization==='Bearer expired'){res.statusCode=401;return res.end(JSON.stringify({mensaje:'Sesión expirada.'}))}
 if(req.headers.authorization==='Bearer rejected'){res.statusCode=400;return res.end(JSON.stringify({mensaje:'Falta el campo modo en el JSON de entrenamiento.'}))}
 res.statusCode=req.method==='POST'&&req.url.endsWith('/sesiones')?201:200;res.end(JSON.stringify({id_sesion:23}));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
try{
 globalThis.fetch=(url,opts)=>original(`http://127.0.0.1:${server.address().port}${url}`,opts);
 for(const modo of ['sumas','manos','mesa','pagos','ruleta'])assert.equal((await api.iniciar('token-prueba',modo)).id_sesion,23);
 await api.consultar('token-prueba',23);
 await api.responder('token-prueba',23,0,7.5);
 await api.responder('token-prueba',23,1,'Pagar');
 await api.responder('token-prueba',23,2,Array(7).fill('Empate'));
 await api.cerrar('token-prueba',23);
 assert.deepEqual(received.slice(0,5).map(x=>x.body.modo),['sumas','manos','mesa','pagos','ruleta']);
 assert.ok(received.slice(0,5).every(x=>x.type==='application/json'&&x.method==='POST'&&x.auth==='Bearer token-prueba'&&x.url==='/api/entrenamiento/sesiones'));
 assert.equal(received[5].method,'GET');assert.equal(received[5].body,null);assert.equal(received[5].url,'/api/entrenamiento/sesiones/23');
 assert.deepEqual(received[6].body,{orden:0,respuesta:7.5});assert.deepEqual(received[7].body,{orden:1,respuesta:'Pagar'});assert.deepEqual(received[8].body,{orden:2,respuesta:Array(7).fill('Empate')});assert.deepEqual(received[9].body,{});
 await assert.rejects(()=>api.iniciar('expired','sumas'),e=>e.status===401&&e.message==='Sesión expirada.');
 await assert.rejects(()=>api.iniciar('rejected','sumas'),e=>e.status===400&&e.message.includes('campo modo'));
 console.log('OK: 12 solicitudes HTTP reales a servidor de prueba; 5 modos, JSON, Bearer, respuestas numéricas/acciones/mesa y errores 400/401.');
}finally{globalThis.fetch=original;await new Promise(ok=>server.close(ok))}
