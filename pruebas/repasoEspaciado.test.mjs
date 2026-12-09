import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {colaRepaso,resumenRepaso} from '../src/views/components/colaRepaso.mjs';
const require=createRequire(import.meta.url);
const {planificar}=require('../src/services/repasoEspaciado.js');
const cards=require('../src/data/flashcardsBlackjack.json');
const c=require('../src/controllers/reviewControllers.js');
assert.equal(cards.length,142);assert.equal(new Set(cards.map(t=>t.id)).size,cards.length);
assert.ok(cards.every(t=>/^[a-z0-9-]{1,64}$/.test(t.id)&&t.pregunta&&t.respuesta&&t.explicacion));
for(let i=0;i<=20;i++)assert.equal(Number(cards.find(t=>t.id===`a-${String(i).padStart(2,'0')}`).respuesta),i*15);
for(let i=0;i<=9;i++)assert.equal(Number(cards.find(t=>t.id===`b-${i}`).respuesta),Math.floor(i*1.5));
const numeric=cards.filter(t=>/^p(32|65)-/.test(t.id));
for(const t of numeric){const [tipo,n]=t.id.split('-');const cents=Number(t.respuesta.replace(/[$,]/g,''))*100;assert.equal(Math.round(cents),Number(n)*(tipo==='p32'?150:120));}
let s={racha:0};for(const d of [1,3,7,14,30,30]){s=planificar(s,'bien');assert.equal(s.minutos,d*1440);}
assert.deepEqual(planificar(s,'otra_vez'),{racha:0,minutos:10,error:1});assert.deepEqual(planificar(s,'dificil'),{racha:4,minutos:1440,error:0});assert.throws(()=>planificar(s,'invalida'));
const ahora=1000000;const e={[cards[0].id]:{proxima_ms:ahora+1,total_repasos:2},[cards[1].id]:{proxima_ms:ahora-1,total_repasos:3}};
const q=colaRepaso(cards,e,'todas',ahora);assert.equal(q[0].id,cards[1].id);assert.ok(!q.some(x=>x.id===cards[0].id));assert.equal(q.length,141);assert.equal(colaRepaso(cards,e,'tabla_a',ahora).length,21);assert.deepEqual(resumenRepaso(cards,e,ahora),{total:142,nuevas:140,pendientes:1,programadas:1,repasos:5});
// Controlador aislado: verifica parámetros de usuario y revisión, sin usar MySQL.
function ejecutar(handler,{body={},id=cards[0].id,steps=[]}={}){
 return new Promise((resolve,reject)=>{let i=0;const res={code:200,status(n){this.code=n;return this;},json(data){try{assert.equal(i,steps.length);resolve({code:this.code,data});}catch(e){reject(e);}}};const req={params:{id},body,usuario:{id_usuario:17},getConnection(cb){cb(null,{query(sql,params,done){try{const st=steps[i++];assert.ok(st,`consulta inesperada ${sql}`);st.check?.(sql,params);done(st.err||null,st.result);}catch(e){reject(e);}}});}};handler(req,res);});}
const sel={check:(sql,p)=>{assert.deepEqual(p,[17,cards[0].id]);assert.match(sql,/WHERE id_usuario=\? AND id_tarjeta=\?/);},result:[]};
const registro={id_tarjeta:cards[0].id,racha:1,total_repasos:1,errores:0,proxima_ms:ahora+86400000,pendiente:0};
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'bien',revision:0},steps:[sel,{check:(sql,p)=>{assert.match(sql,/INSERT INTO/);assert.deepEqual(p,[17,cards[0].id,1,0,'bien',1440]);},result:{affectedRows:1}},{...sel,result:[registro]}]})).code,200);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'bien',revision:1},steps:[{...sel,result:[registro]}]})).code,409);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'bien',revision:0},steps:[{...sel,result:[registro]}]})).code,409);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'bien',revision:0},steps:[sel,{err:{code:'ER_DUP_ENTRY'}}]})).code,409);
assert.equal((await ejecutar(c.valorar,{id:'no-existe',body:{valoracion:'bien',revision:0}})).code,400);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'hack',revision:0}})).code,400);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'otra_vez',revision:1},steps:[{...sel,result:[{...registro,pendiente:1}]},{check:(sql,p)=>{assert.match(sql,/total_repasos=\? AND proxima_revision<=UTC_TIMESTAMP\(\)/);assert.deepEqual(p,[0,1,'otra_vez',10,17,cards[0].id,1]);},result:{affectedRows:0}}]})).code,409);
assert.equal((await ejecutar(c.valorar,{body:{valoracion:'otra_vez',revision:1},steps:[{...sel,result:[{...registro,pendiente:1}]},{check:(sql,p)=>assert.deepEqual(p,[0,1,'otra_vez',10,17,cards[0].id,1]),result:{affectedRows:1}},{...sel,result:[{...registro,racha:0,total_repasos:2,errores:1}]}]})).code,200);
const listado=await ejecutar(c.listar,{steps:[{check:(sql,p)=>assert.deepEqual(p,[17]),result:[registro,{id_tarjeta:'retirada'}]}]});assert.equal(listado.data.tarjetas.length,142);assert.equal(listado.data.estados.length,1);
console.log(`OK: ${cards.length} tarjetas únicas, 31 valores A/B, ${numeric.length} pagos, calendario, cola y 9 pruebas del controlador aislado.`);
