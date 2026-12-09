import assert from 'node:assert/strict';
import {mesas,pagos,casos,valorMano,accionDealer,liquidar,ejemploFichas,totalFichas} from '../src/views/components/simulacionBlackjack.mjs';
const esperados=[
 [['gana',10000],['empate',0],['pierde',-7500],['pierde',-5000]],
 [['natural',26250],['pierde',-10000],['gana',20000],['gana',12500]],
 [['empate',0],['gana',20000],['natural',18750],['empate',0]],
 [['natural',37500],['empate',0],['empate',0],['pierde',-15000],['pierde',-10000]],
 [['empate',0],['pierde',-20000],['pierde',-7500],['pierde',-15000]]
];
let revisadas=0;
mesas.forEach((r,i)=>{
 const cartas=[...r.dealer,...r.manos.flatMap(m=>m.cartas)];assert.equal(new Set(cartas).size,cartas.length,'No repetir cartas físicas en el caso');
 for(let j=2;j<r.dealer.length;j++)assert.equal(accionDealer(r.dealer.slice(0,j)),'pedir');
 assert.notEqual(accionDealer(r.dealer),'pedir');
 r.manos.forEach((m,j)=>{
  for(const ratio of ['3:2','6:5']){
   const s=liquidar(m,r.dealer,ratio),[estado,neto]=esperados[i][j];
   assert.equal(s.resultado,estado);assert.equal(s.neto,ratio==='6:5'&&estado==='natural'?m.apuesta*6/5:neto);assert.equal(s.retorno,m.apuesta+s.neto);revisadas++;
  }
 });
});
assert.deepEqual(valorMano(['A♠','A♥','9♦']),{total:21,suave:true,pasada:false,natural:false});
assert.equal(valorMano(['A♠','6♥','10♦']).total,17);assert.equal(accionDealer(['A♠','6♥'],true),'pedir');assert.equal(accionDealer(['A♠','6♥'],false),'plantarse');assert.equal(accionDealer(['K♠','7♥'],true),'plantarse');
for(const p of pagos){assert.equal(totalFichas(ejemploFichas(p.objetivo)),p.objetivo);assert.equal(p.objetivo,p.ratio==='push'?0:p.ratio==='1:1'?p.apuesta:p.ratio==='3:2'?p.apuesta*3/2:p.apuesta*6/5);}
for(const c of casos){assert.ok(c.opciones[c.correcta]);assert.ok(c.explicacion.length>30);}
console.log(`${revisadas} liquidaciones verificadas (21 manos × 2 modalidades), 5 secuencias de dealer, 6 composiciones y pagos, 5 comprobaciones de manos/reglas y 8 casos estructuralmente válidos.`);
