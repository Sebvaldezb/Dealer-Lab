'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const root = path.join(__dirname,'..');
const leer = p => fs.readFileSync(path.join(root,p),'utf8');
const names = ['progress','review','competency','instructor'];
const noStore = require('../src/middlewares/noStoreAcademico.js');
const auth = (req,res,next)=>next();
const autorizar = rol => Object.assign((req,res,next)=>next(),{rol});
let routes = [];
const original = Module._load;
try {
 Module._load = function(id,...args){
  if(id==='express') return {Router:()=>Object.fromEntries(['use','get','post','put'].map(method=>[method,(...handlers)=>routes.push({method,handlers})]))};
  if(id.endsWith('/authMiddleware.js')) return {autenticar:auth,autorizar};
  if(/Controllers\.js$/.test(id)) return new Proxy({}, {get:()=>()=>{}});
  return original.call(this,id,...args);
 };
 for(const name of names){
  routes=[];
  require(`../src/routes/${name}Routes.js`);
  assert.equal(routes[0].method,'use');assert.equal(routes[0].handlers[0],noStore);
  const headers={};let next=0;noStore({}, {set:(k,v)=>{headers[k]=v;}},()=>next++);
  assert.equal(headers['Cache-Control'],'no-store');assert.equal(next,1);
  const rol=name==='instructor'?'administrador':'participante';
  const global=routes.find(r=>r.method==='use'&&r.handlers.includes(auth));
  const endpoints=routes.filter(r=>r.method!=='use');assert(endpoints.length>0);
  for(const route of endpoints){const chain=[...(global?.handlers||[]),...route.handlers];assert(chain.includes(auth));assert(chain.some(h=>h?.rol===rol));}
 }
}finally{Module._load=original;}
const home=leer('src/views/home.jsx');
for(const v of ['dashboard','adminDashboard','academia','lectorLeccion']) assert(home.includes(`lazy(() => import('./${v}.jsx'))`));
assert.equal((home.match(/<Main><VistaDiferida>/g)||[]).length,4);
const assets=new Set();
for(const v of ['dashboard','adminDashboard','academia','lectorLeccion']){
 const jsx=leer(`src/views/${v}.jsx`);
 assert(!/assets\/casino\/[^'"\s]+\.png/.test(jsx));
 for(const m of jsx.matchAll(/assets\/casino\/([^'"\s]+\.webp)/g)){
  const p=path.join(root,'src/views/assets/casino',m[1]);const b=fs.readFileSync(p);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assets.add(m[1]);
 }
}
assert.equal(assets.size,7);
console.log('OK: 4 grupos de rutas con no-store y roles conservados (registro simulado), 4 vistas diferidas y 7 recursos WebP válidos.');
