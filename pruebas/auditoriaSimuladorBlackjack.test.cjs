'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const S=require('../src/services/simuladorBlackjack.js');
const html=fs.readFileSync(path.join(__dirname,'../src/views/assets/simulador-blackjack.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);
const extract=(start,end)=>script.slice(script.indexOf(start),script.indexOf(end,script.indexOf(start)));
const context=vm.createContext({});
vm.runInContext(extract('const total=','const sleep=')+'\n'+extract('function soft(','function generate(')+'\n'+extract('function bonusValue(','function beginBonus(')+'\n'+extract('function outcome(','function beginSettle(')+'\nlet dealer; const DEN=[5000,1000,500,100,50,25,10,5,2.5];'+extract('function minimumChips(','function syncRack(')+'\nthis.api={total,soft,isBJ,outcome,minimumChips,bonus:(cards,up,k)=>{dealer={cards:[up]};return bonusValue({cards},k)}};',context);
const A=context.api;const c=(r,s='♠')=>({r,s});const h=(r,split=false)=>({cards:r.map(x=>c(x)),split});
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
let totals=0,outcomes=0,chipCases=0;
for(const a of ranks)for(const b of ranks)for(const d of ranks){const cards=[a,b,d].map(x=>c(x));const base=cards.reduce((s,x)=>s+(x.r==='A'?1:['J','Q','K'].includes(x.r)?10:Number(x.r)),0);const soft=cards.some(x=>x.r==='A')&&base+10<=21;assert.equal(A.total(cards),base+(soft?10:0));assert.equal(A.soft(cards),soft);totals++}
for(const [player,dl,split,expected] of [[['A','K'],['A','Q'],false,'Empate'],[['A','K'],['7','7','7'],false,'Pagar'],[['A','K'],['A','Q'],true,'Cobrar'],[['K','Q','2'],['K','Q','3'],false,'Cobrar'],[['9','8'],['K','Q','3'],false,'Pagar'],[['9','8'],['10','7'],false,'Empate'],[['9','8'],['10','8'],false,'Cobrar'],[['K','Q'],['10','9'],false,'Pagar']]){assert.equal(A.outcome(h(player,split),h(dl)),expected);outcomes++}
const bonusCases=[['pp',[c('8'),c('8')],c('A'),25],['pp',[c('8'),c('8','♣')],c('A'),12],['pp',[c('8'),c('8','♥')],c('A'),6],['pp',[c('8'),c('9')],c('A'),0],['ll',[c('7'),c('7')],c('7'),200],['ll',[c('7'),c('7','♥')],c('7'),50],['ll',[c('6'),c('7')],c('8'),100],['ll',[c('6'),c('7','♥')],c('8'),30],['ll',[c('A'),c('K')],c('K'),10],['ll',[c('A'),c('K','♥')],c('K'),3],['ll',[c('6'),c('7')],c('7'),2],['ll',[c('5'),c('7')],c('7'),1],['ll',[c('5'),c('5')],c('5'),0]];
for(const [k,cs,up,v] of bonusCases)assert.equal(A.bonus(cs,up,k),v);
// Independent shortest path in units of $2.50, with one edge per chip.
const max=4000, distance=Array(max+1).fill(Infinity), queue=[0], den=[2000,400,200,40,20,10,4,2,1];distance[0]=0;
for(let i=0;i<queue.length;i++)for(const d of den){const next=queue[i]+d;if(next<=max&&distance[next]===Infinity){distance[next]=distance[queue[i]]+1;queue.push(next)}}
for(let i=0;i<=max;i++){assert.equal(S.minimumChips(i*2.5),distance[i]);if(i%10===0||i===441)assert.equal(A.minimumChips(i*2.5),distance[i]);chipCases++}
const report=()=>({id:'audit-round-00001',options:{...S.DEFAULT},score:1,errors:0,elapsedMs:1500,activeMs:1000,categories:Object.fromEntries(S.CATS.map(k=>[k,{correct:k==='Importes y fichas'?1:0,errors:0,ms:k==='Importes y fichas'?1000:0}])),details:[],payments:[{expected:1102.5,count:3,ms:500,failed:0,label:'Apuesta principal'}],flags:[]});
assert.equal(S.report(report()).payments[0].min,3);
for(const mutation of [{expected:1},{expected:1102.51},{count:2},{count:501},{expected:2.5,count:2},{expected:10002.5},{ms:2000}]){const r=report();Object.assign(r.payments[0],mutation);assert.throws(()=>S.report(r),{status:400})}
// Execute the actual flush implementation in isolation, with a failed preference save in flight.
const F=vm.createContext({});vm.runInContext(`let loaded=true,flushing=false,lastSyncError='',settingsDirty=true,outbox=new Map(),lastReport=null,store={settings:{},history:[],records:{}}, calls=[],rejectSettings;function updateStorageStatus(){} function recordKey(r){return r.id} function rpc(op,p){calls.push(op);if(op==='settings')return new Promise((_,reject)=>{rejectSettings=reject});return Promise.resolve({report:{...p,record:'none'},best:null})} ${extract('async function flush()','async function boot()')} this.run=async()=>{const p=flush();outbox.set('test',{id:'test'});store.history=[{id:'test'}];rejectSettings(Error('preferencias'));while(calls.length<3)await new Promise(r=>setTimeout(r,0));rejectSettings(Error('preferencias'));await p;return {calls,outbox:outbox.size,settingsDirty,lastSyncError}}`,F);F.setTimeout=setTimeout;
(async()=>{const r=await F.run();assert.deepEqual(Array.from(r.calls),['settings','round','settings']);assert.equal(r.outbox,0);assert.equal(r.settingsDirty,true);assert.equal(r.lastSyncError,'preferencias');console.log(`OK auditoría: ${totals} combinaciones de suma/soft, ${outcomes} liquidaciones, ${bonusCases.length} bonos, ${chipCases} importes de fichas, 7 rechazos de informes y prioridad de ronda.`)})().catch(e=>{console.error(e);process.exitCode=1});
