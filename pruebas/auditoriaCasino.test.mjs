import assert from 'node:assert/strict';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
import {mesas,liquidar} from '../src/views/components/simulacionBlackjack.mjs';
import {ordenLiquidacion,pendienteLiquidacion,agruparPosiciones} from '../src/views/components/mesaCasinoUI.mjs';
import {planSeguro,estadoSeguro} from '../src/views/components/seguroCasino.mjs';
// Oráculo independiente: enumera las combinaciones posibles de valores del As.
function total(cs){let valores=[0];for(const c of cs){const r=c.slice(0,-1);valores=valores.flatMap(n=>r==='A'?[n+1,n+11]:[n+(['K','Q','J'].includes(r)?10:Number(r))]);}const validos=valores.filter(n=>n<=21);return validos.length?Math.max(...validos):Math.min(...valores);}
function esperado(m,d,ratio){const j=total(m.cartas),t=total(d),bj=j===21&&m.cartas.length===2&&!m.dividida,bd=t===21&&d.length===2,a=m.apuesta;
 if(j>21)return ['pierde',-a];if(bd)return bj?['empate',0]:['pierde',-a];if(bj)return ['natural',ratio==='3:2'?a+a/2:a+a/5];if(t>21||j>t)return ['gana',a];if(j===t)return ['empate',0];return ['pierde',-a];}
function orden(r,confirmadas={}){const g=agruparPosiciones(r.manos);const ids=ordenLiquidacion(r.manos).map(m=>m.id);assert.deepEqual(ids,g.slice().reverse().flatMap(x=>x.manos.map(m=>m.id)));const pendientes=ids.filter(id=>!confirmadas[id]);for(const id of pendientes){assert.equal(pendienteLiquidacion(r.manos,confirmadas),id);confirmadas[id]=true;}assert.equal(pendienteLiquidacion(r.manos,confirmadas),null);}
let escenarios=0,pagos=0,anticipadas=0,configuraciones=0;
for(const nivel of ['basico','intermedio','avanzado'])for(const ratio of ['3:2','6:5'])for(const h17 of [false,true])for(const barajas of [1,2,4,6,8]){
 configuraciones++;
 for(let i=0;i<50;i++){
  const semilla=i===49?4294967295:i*104729+configuraciones*53;
  const r=generarMesa(semilla,{nivel,ratio,h17,barajas});escenarios++;
  assert.equal(new Set(r.extraidas.map(c=>c.id)).size,r.extraidas.length);assert.ok(r.extraidas.length<=52*barajas);
  const grupos=agruparPosiciones(r.manos);
  for(const g of grupos){if(g.manos.some(m=>m.dividida)){assert.equal(g.manos.length,2);assert.ok(g.manos.every(m=>m.dividida));assert.equal(g.manos[0].cartas[0].slice(0,-1),g.manos[1].cartas[0].slice(0,-1));}for(const m of g.manos){if(m.doblada)assert.equal(m.cartas.length,3);}}
  for(const m of r.manos){const s=liquidar(m,r.dealer,ratio);assert.deepEqual([s.resultado,s.neto],esperado(m,r.dealer,ratio));assert.equal(s.retorno,m.apuesta+s.neto);pagos++;}
  orden(r);
  const p=planSeguro(r),f=estadoSeguro(p,p.eventos.length),confirmadas=Object.fromEntries(Object.keys(f.anticipadas).map(id=>[id,true]));anticipadas+=Object.keys(confirmadas).length;
  orden(r,confirmadas);
 }
}
for(const r of mesas){orden(r);for(const g of agruparPosiciones(r.manos))if(g.manos.some(m=>m.dividida)){assert.equal(g.manos.length,2);assert.equal(g.manos[0].cartas[0].slice(0,-1),g.manos[1].cartas[0].slice(0,-1));}for(const m of r.manos)for(const ratio of ['3:2','6:5']){const s=liquidar(m,r.dealer,ratio);assert.deepEqual([s.resultado,s.neto],esperado(m,r.dealer,ratio));pagos++;}}
console.log(JSON.stringify({configuraciones,escenariosDinamicos:escenarios,liquidacionesIndependientes:pagos,anticipadasExcluidasDePendientes:anticipadas,casosGuiados:mesas.length}));
