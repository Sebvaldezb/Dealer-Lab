'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const {cabecerasApi,manejarErrorApi}=require('../src/middlewares/seguridadApi.js');
const root=path.resolve(__dirname,'..');
function response(){return {headers:{},statusCode:null,body:null,set(k,v){this.headers[k]=v;return this},status(s){this.statusCode=s;return this},json(x){this.body=x;return this}}}
test('API dinámica impide caché y sniffing, incluso en login',()=>{let next=0;const r=response();cabecerasApi({},r,()=>next++);assert.equal(next,1);assert.equal(r.headers['Cache-Control'],'no-store');assert.equal(r.headers['X-Content-Type-Options'],'nosniff');const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');assert.ok(app.indexOf("app.use('/api', cabecerasApi)")<app.indexOf("'/api/entrenamiento'"));assert.ok(app.indexOf("app.use('/api', manejarErrorApi)")>app.indexOf("app.use('/api/auth',"));});
test('JSON malformado y tamaño excesivo devuelven JSON sin eco del cuerpo',()=>{for(const [type,status] of [['entity.parse.failed',400],['entity.too.large',413]]){const r=response();manejarErrorApi({type,body:'secreto'}, {}, r,()=>assert.fail());assert.equal(r.statusCode,status);assert.doesNotMatch(JSON.stringify(r.body),/secreto/);}});
test('errores inesperados no exponen SQL, tokens ni trazas',()=>{const r=response();manejarErrorApi(new Error('SQL SELECT password_hash'),{},r,()=>assert.fail());assert.equal(r.statusCode,500);assert.deepEqual(r.body,{mensaje:'Error interno del servidor.'});});
test('respeta errores de cliente y delega si ya se enviaron cabeceras',()=>{const r=response();manejarErrorApi({status:415,message:'privado'}, {},r,()=>assert.fail());assert.equal(r.statusCode,415);assert.doesNotMatch(JSON.stringify(r.body),/privado/);const e=Error();r.headersSent=true;manejarErrorApi(e,{},r,x=>assert.equal(x,e));});
test('api.js es un módulo ES válido, sin exportaciones duplicadas',()=>{const source=fs.readFileSync(path.join(root,'src/views/services/api.js'),'utf8');const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:source,encoding:'utf8'});assert.equal(result.status,0,result.stderr);});
test('npm test ejecuta el runner y el ejemplo de configuración no contiene secretos',()=>{const p=JSON.parse(fs.readFileSync(path.join(root,'package.json')));assert.equal(p.scripts.test,'node --test');const env=fs.readFileSync(path.join(root,'.env.example'),'utf8');for(const name of ['DB_PASSWORD','JWT_SECRET','ADMIN_PASSWORD'])assert.match(env,new RegExp('^'+name+'=$','m'));});
