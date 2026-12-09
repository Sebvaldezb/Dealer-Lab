import assert from 'node:assert/strict';
import {generarMesa,generarPago,generarCaso,generarSinRepetir,firma,crearZapata,aleatorioSemilla,configurar} from '../src/views/components/generadorBlackjack.mjs';
import {valorMano,accionDealer,liquidar,totalFichas,denominaciones} from '../src/views/components/simulacionBlackjack.mjs';
let rondas=0,manos=0,especiales=0,divididas=0,dobles=0,pagos=0,casos=0;
const categoria=new Set(),tipos=new Set();
for(const nivel of ['basico','intermedio','avanzado'])for(const barajas of [1,2,4,6,8])for(const h17 of [false,true])for(const ratio of ['3:2','6:5']){
 const cfg={nivel,barajas,h17,ratio};
 for(let i=0;i<100;i++){
  const semilla=(i*2654435761+barajas*31+(h17?7:0))>>>0;
  const r=generarMesa(semilla,cfg);rondas++;
  if(i===0)assert.deepEqual(r,generarMesa(semilla,cfg));
  assert.equal(r.extraidas.length,new Set(r.extraidas.map(x=>x.id)).size);
  const finales=[...r.dealer,...r.manos.flatMap(m=>m.cartas)].sort();
  assert.deepEqual(finales,r.extraidas.map(x=>x.cara).sort());
  const freq={};for(const carta of finales){freq[carta]=(freq[carta]||0)+1;assert.ok(freq[carta]<=barajas);}
  for(let j=2;j<r.dealer.length;j++)assert.equal(accionDealer(r.dealer.slice(0,j),h17),'pedir');
  assert.notEqual(accionDealer(r.dealer,h17),'pedir');
  if(valorMano(r.inicialDealer).natural)assert.ok(r.manos.every(m=>m.cartas.length===2&&!m.dividida&&!m.doblada));
  for(const m of r.manos){
   manos++; if(m.dividida)divididas++;if(m.doblada)dobles++;
   if(nivel==='basico')assert.ok(!m.dividida&&!m.doblada);
   if(m.doblada)assert.equal(m.cartas.length,3);
   if(m.dividida&&m.cartas[0][0]==='A')assert.equal(m.cartas.length,2);
   for(let j=2;j<m.cartas.length;j++)assert.ok(valorMano(m.cartas.slice(0,j)).total<21);
   const v=valorMano(m.cartas),d=valorMano(r.dealer),n=v.natural&&!m.dividida;
   const s=liquidar(m,r.dealer,ratio);categoria.add(s.resultado);
   const esperado=v.pasada?-m.apuesta:d.natural?(n?0:-m.apuesta):n?m.apuesta*(ratio==='3:2'?1.5:1.2):d.pasada||v.total>d.total?m.apuesta:v.total===d.total?0:-m.apuesta;
   assert.equal(s.neto,esperado);assert.equal(s.retorno,m.apuesta+s.neto);assert.ok(Number.isInteger(s.neto));assert.equal(m.apuesta%500,0);
  }
  if(r.manos.some(m=>m.dividida||m.doblada))especiales++;
  const p=generarPago(semilla,cfg);pagos++;assert.equal(totalFichas(p.testigo),p.objetivo);assert.ok(p.testigo.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=p.existencias[j]));assert.equal(p.existencias.length,denominaciones.length);
  assert.equal(p.objetivo,p.ratio==='push'?0:p.ratio==='1:1'?p.apuesta:p.ratio==='3:2'?p.apuesta*3/2:p.apuesta*6/5);
  if(i===0)assert.deepEqual(p,generarPago(semilla,cfg));
  const c=generarCaso(semilla,cfg);casos++;tipos.add(c.titulo);assert.equal(c.opciones.length,3);assert.equal(new Set(c.opciones).size,3);assert.ok(c.opciones[c.correcta]);assert.ok(c.explicacion.length>15);if(i===0)assert.deepEqual(c,generarCaso(semilla,cfg));
 }
}
assert.equal(categoria.size,4);assert.ok(divididas>0&&dobles>0);
for(const tipo of ['mesa','fichas','casos']){
 let recientes=[];const rng=aleatorioSemilla(123);const nuevaSemilla=()=>Math.floor(rng()*4294967296);
 for(let i=0;i<250;i++){const {escenario,recientes:nuevos}=generarSinRepetir(tipo,{nivel:'basico'},recientes,nuevaSemilla);assert.ok(!recientes.includes(firma(tipo,escenario)));assert.ok(nuevos.length<=50);recientes=nuevos;}
}
assert.throws(()=>generarMesa(-1));assert.throws(()=>configurar({barajas:3}));assert.throws(()=>configurar({nivel:'otro'}));
for(const n of [1,2,4,6,8]){const z=crearZapata(n,aleatorioSemilla(0));assert.equal(z.length,52*n);assert.equal(new Set(z.map(c=>c.id)).size,z.length);}
console.log(JSON.stringify({rondas,manos,especiales,divididas,dobles,pagos,casos,tiposDeCaso:tipos.size,ejerciciosSinRepetir:750},null,2));
