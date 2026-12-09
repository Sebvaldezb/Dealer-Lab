import assert from 'node:assert/strict';
import {agruparPosiciones,coordenadasPosicion,leerCentavos,esRespuestaValida,acierta,siguientePendiente,teclaImporte} from '../src/views/components/mesaCasinoUI.mjs';
import {mesas,liquidar} from '../src/views/components/simulacionBlackjack.mjs';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
assert.equal(leerCentavos('2017.50'),201750);assert.equal(leerCentavos('-75'),-7500);assert.equal(leerCentavos('0'),0);assert.equal(leerCentavos('2.5'),250);
for(const v of ['',null,'-','3.','2.345','1e3','Infinity','99999999999999999'])assert.equal(leerCentavos(v),null);
assert.equal(esRespuestaValida({resultado:'empate',neto:'0'}),true);assert.equal(esRespuestaValida({resultado:'empate',neto:''}),false);assert.equal(esRespuestaValida({resultado:'otro',neto:'0'}),false);
assert.equal(teclaImporte('','.'),'0.');assert.equal(teclaImporte('-','.'),'-0.');assert.equal(teclaImporte('12.50','2'),'12.50');assert.equal(teclaImporte('12.50','−'),'-12.50');assert.equal(teclaImporte('-12.50','−'),'12.50');assert.equal(teclaImporte('12','⌫'),'1');
assert.deepEqual(agruparPosiciones(mesas[2].manos).map(g=>g.manos.map(m=>m.id)),[['1A','1B'],['2'],['3']]);
let total=0;
for(const r of [...mesas,...Array.from({length:600},(_,i)=>generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]}))]){
 const g=agruparPosiciones(r.manos);assert.deepEqual(g.flatMap(g=>g.manos),r.manos);assert.equal(new Set(g.map(g=>g.id)).size,g.length);assert.ok(g.length>=1&&g.length<=6);
 const pos=g.map((_,i)=>coordenadasPosicion(i,g.length));assert.ok(pos.every(({x,y})=>x>=9-1e-8&&x<=91+1e-8&&y>=54&&y<=70));
 for(let i=1;i<pos.length;i++)assert.ok(pos[i].x>pos[i-1].x);
 let actual=r.manos[0].id,conf={};
 for(let i=0;i<r.manos.length;i++){assert.ok(!conf[actual]);const m=r.manos.find(x=>x.id===actual),s=liquidar(m,r.dealer,r.ratio||'3:2');assert.ok(acierta({resultado:s.resultado,neto:(s.neto/100).toFixed(2)},s));assert.ok(!acierta({resultado:s.resultado,neto:''},s));conf[actual]=true;actual=siguientePendiente(r.manos,conf,actual);total++;}
 assert.equal(Object.keys(conf).length,r.manos.length);
}
console.log(`OK: 605 mesas, ${total} manos, agrupación split, navegación, centavos y teclado.`);
