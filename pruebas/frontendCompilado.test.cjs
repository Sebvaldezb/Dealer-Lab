'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { esRutaFrontend, montarFrontendCompilado } = require('../src/middlewares/frontendCompilado.js');

function fixture(t, compilado = true) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dealerlab-front-'));
    t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
    if (compilado) fs.writeFileSync(path.join(dir,'index.html'), '<div id="root"></div>');
    const middlewares = [];
    let config;
    montarFrontendCompilado({ use: fn => middlewares.push(fn) }, {
        static(root, options) { config = {root, options}; return () => {}; }
    }, dir);
    assert.equal(middlewares.length, 2);
    return { dir, config, middleware: middlewares[1] };
}
function request(middleware, ruta, method='GET', html=true) {
    const res = { headers: {}, code: 200, file: null, body: null, next: false,
        set(k,v) {this.headers[k]=v; return this;}, status(code){this.code=code; return this;},
        json(body){this.body=body; return this;}, sendFile(file,options){this.file=file; this.options=options; return this;} };
    middleware({path:ruta, method, accepts:()=>html}, res, ()=>{res.next=true;});
    return res;
}
test('reconoce las rutas reales de React y excluye API, recursos y archivos privados',()=>{
    for(const p of ['/', '/login', '/dashboard/', '/admin','/academia','/academia/2','/academia/2/leccion/14']) assert.equal(esRutaFrontend(p), true,p);
    for(const p of ['/api','/api/health','/assets/no-existe.js','/.env','/src/app.js','/database.sql','/academia/2/leccion/x.js']) assert.equal(esRutaFrontend(p),false,p);
});
test('sirve exclusivamente dist con protección de archivos ocultos y cabeceras',t=>{
    const {dir,config} = fixture(t); assert.equal(config.root,dir); assert.equal(config.options.index,false); assert.equal(config.options.redirect,false); assert.equal(config.options.dotfiles,'ignore');
    const headers = {}; config.options.setHeaders({setHeader(k,v){headers[k]=v;}});
    assert.equal(headers['Cache-Control'],'no-cache'); assert.equal(headers['X-Content-Type-Options'],'nosniff');
});
test('GET y HEAD de rutas SPA devuelven el index sin caché',t=>{
    const {dir,middleware}=fixture(t); for(const method of ['GET','HEAD']){const r=request(middleware,'/academia/2/leccion/14',method);assert.equal(r.file,path.join(dir,'index.html'));assert.equal(r.headers['Cache-Control'],'no-store');assert.equal(r.options.cacheControl,false);assert.equal(r.next,false);}
});
test('no sustituye solicitudes API, archivos inexistentes, POST ni clientes que rechazan HTML',t=>{
    const {middleware}=fixture(t); for(const [ruta,method,html] of [['/api/health','GET',true],['/assets/no.js','GET',true],['/login','POST',true],['/dashboard','GET',false]]){const r=request(middleware,ruta,method,html);assert.equal(r.next,true);assert.equal(r.file,null);}
});
test('sin compilación devuelve 503 explicativo solamente en rutas frontend',t=>{
    const {middleware}=fixture(t,false);const r=request(middleware,'/');assert.equal(r.code,503);assert.match(r.body.mensaje,/npm run build/);assert.equal(request(middleware,'/api/health').next,true);
});
test('Express monta frontend después de rutas API, 404 JSON y manejo de errores',()=>{
    const app=fs.readFileSync(path.join(__dirname,'../src/app.js'),'utf8');const mount=app.indexOf('montarFrontendCompilado(app, express)');assert.ok(mount>app.indexOf("app.get('/api/health'"));assert.ok(mount>app.indexOf("mensaje: 'Endpoint no encontrado'"));assert.ok(mount>app.indexOf("app.use('/api', manejarErrorApi)"));assert.ok(mount<app.indexOf('app.listen('));
});
