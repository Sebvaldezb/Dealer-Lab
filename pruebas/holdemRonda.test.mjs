import assert from 'node:assert/strict';
import {nuevaRonda,solicitud,avanzarRonda,boteRonda} from '../src/views/components/holdemRonda.mjs';
import {liquidarBotes} from '../src/views/components/holdemBotesLaterales.mjs';
let stats={mesas:0,acciones:0,allin:0,showdowns:0,folds:0,excedentes:0,laterales:0,empates:0,erroresRechazados:0};
for(let semilla=0;semilla<2400;semilla++){
 const config={n:2+semilla%6,semilla,perfil:Math.floor(semilla/6)%2?'allin':'variado'};let s=nuevaRonda(config);assert.deepEqual(s,nuevaRonda(config));assert.deepEqual(s,nuevaRonda({...config,asientos:s.asientos,anterior:s.anterior}));let k=0;const aportes=[];
 while(s.fase!=='fin'){
  assert.ok(k++<200,JSON.stringify(config));const q=solicitud(s);const antes=JSON.stringify(s);const mal=avanzarRonda(s,{id:-1,accion:'imposible',importe:-1,elegibles:[],ganadores:[]});assert.equal(mal.ok,false);assert.strictEqual(mal.estado,s);stats.erroresRechazados++;
  const res={...q,pagos:Object.fromEntries((q.pagos||[]).map(p=>[p.id,p.importe]))};
  if(q.tipo==='apuesta'){stats.acciones++;const j=s.jugadores.find(j=>j.id===q.id);assert.ok(!j.retirado&&j.stack>0&&q.importe<=j.stack);if(q.allin)stats.allin++;if(q.accion==='raise'||q.accion==='bet')assert.ok(q.total>=q.min);if(q.accion==='call')assert.equal(q.importe,Math.min(q.faltante,j.stack));}
  if(q.tipo==='devolver')stats.excedentes++;
  if(q.tipo==='bote'){assert.equal(q.pagos.reduce((a,p)=>a+p.importe,0),q.importe);assert.ok(q.ganadores.every(id=>q.elegibles.includes(id)));if(q.nombre.includes('lateral'))stats.laterales++;if(q.ganadores.length>1)stats.empates++;if(s.board.length===5){const ref=liquidarBotes({jugadores:s.jugadores,mesa:s.board,boton:s.boton});assert.ok(ref.botes.some(b=>b.importe===q.importe&&JSON.stringify(b.pagos)===JSON.stringify(q.pagos))||s.jugadores.filter(j=>!j.retirado).length===1);}}
  const r=avanzarRonda(s,res);assert.equal(r.ok,true);assert.equal(JSON.stringify(s),antes);s=r.estado;
  const cartas=[...s.jugadores.flatMap(j=>j.cartas),...s.board,...s.quemadas];assert.equal(new Set(cartas).size,cartas.length);assert.equal(cartas.length,s.extraidas);assert.equal(s.jugadores.reduce((a,j)=>a+j.stack,0)+boteRonda(s),s.inicial);assert.ok(s.jugadores.every(j=>j.stack>=0&&j.aporte>=0&&j.calle>=0));
 }
 assert.equal(boteRonda(s),0);assert.equal(s.jugadores.reduce((a,j)=>a+j.stack,0),s.inicial);assert.ok(s.jugadores.every(j=>j.cartas.length===2));if(s.jugadores.filter(j=>!j.retirado).length>1){assert.equal(s.board.length,5);assert.equal(s.quemadas.length,3);stats.showdowns++;}else stats.folds++;stats.mesas++;
}
console.log('OK',JSON.stringify(stats));
