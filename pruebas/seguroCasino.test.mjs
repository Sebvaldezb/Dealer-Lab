import assert from 'node:assert/strict';
import {generarMesa} from '../src/views/components/generadorBlackjack.mjs';
import {planSeguro,estadoSeguro,accionSeguro,intentarSeguro,liquidarSeguro} from '../src/views/components/seguroCasino.mjs';
import {valorMano,liquidar} from '../src/views/components/simulacionBlackjack.mjs';
import {agruparPosiciones} from '../src/views/components/mesaCasinoUI.mjs';
assert.deepEqual(liquidarSeguro(10000,5000,true),{resultado:'gana',neto:10000,retorno:15000});
assert.deepEqual(liquidarSeguro(10000,2500,false),{resultado:'pierde',neto:-2500,retorno:0});
assert.throws(()=>liquidarSeguro(10000,5001,true));
assert.throws(()=>liquidarSeguro(10000,-1,true));
assert.throws(()=>liquidarSeguro(10000,0.5,true));
let ases=0,peeks=0,naturales=0,aceptados=0,ganadores=0,perdedores=0,anticipadas=0,push=0,acciones=0;
for(let i=0;i<3000;i++){
 const ronda=generarMesa(i,{nivel:['basico','intermedio','avanzado'][i%3],ratio:i%2?'3:2':'6:5',h17:!!(i%2),barajas:[1,2,4,6,8][i%5]});
 const plan=planSeguro(ronda),grupos=agruparPosiciones(ronda.manos),as=ronda.dealer[0].startsWith('A'),natural=valorMano(ronda.dealer.slice(0,2)).natural,peek=as||['10','J','Q','K'].includes(ronda.dealer[0].slice(0,-1));
 assert.deepEqual(plan,planSeguro(ronda));
 const es=plan.eventos,ofrecer=es.findIndex(e=>e.accion==='ofrecer'),comprobar=es.findIndex(e=>e.accion==='comprobar'),revelar=es.findIndex(e=>e.tipo==='revelar'&&e.indice===1);
 assert.equal(ofrecer>=0,as);assert.equal(comprobar>=0,peek);if(as){ases++;assert.ok(ofrecer<comprobar);assert.equal(es.filter(e=>e.accion==='registrar').length,grupos.length);assert.ok(es.findIndex(e=>e.accion==='cerrarSeguro')<comprobar);}
 if(peek){peeks++;assert.ok(comprobar<revelar);assert.equal(estadoSeguro(plan,comprobar).visibles.dealer[1],'?');assert.equal(estadoSeguro(plan,comprobar+1).visibles.dealer[1],'?');}
 if(natural){naturales++;assert.equal(revelar,comprobar+1);assert.ok(!es.some(e=>e.tipo==='decision'));assert.equal(Object.keys(plan.anticipadas).length,ronda.manos.length);}
 const primerTurno=es.findIndex(e=>e.tipo==='decision'||e.solicitud||e.tipo==='carta'&&e.indice>=2);
 assert.deepEqual(es.filter(e=>e.tipo==='carta').map(e=>e.cara),ronda.extraidas.map(e=>e.cara));
 for(let p=0;p<=es.length;p++){
  const e=es[p],a=accionSeguro(plan,p,ronda),cantidad=e?.solucion?.neto??(e?.accion==='registrar'?e.importe:0),input=(cantidad/100).toFixed(2);
  const mal=intentarSeguro(plan,p,ronda,'accion-imposible',input);assert.equal(mal.correcta,false);assert.equal(mal.paso,p);
  const bien=intentarSeguro(plan,p,ronda,a,input);assert.equal(bien.correcta,true);assert.equal(bien.cerrada,p===es.length);acciones++;
  if(e?.solucion||e?.accion==='registrar'&&e.importe){assert.equal(intentarSeguro(plan,p,ronda,a,((cantidad+1)/100).toFixed(2)).correcta,false);}
  if(e?.accion==='registrar'&&e.importe){aceptados++;assert.ok(e.importe<=e.apuesta/2);assert.equal(estadoSeguro(plan,p+1).seguros[e.destino].importe,e.importe);}
  if(e?.accion==='liquidarSeguro'){assert.ok(p<primerTurno||primerTurno===-1);assert.equal(e.solucion.neto,natural?e.importe*2:-e.importe);assert.equal(e.solucion.retorno,natural?e.importe*3:0);if(natural)ganadores++;else perdedores++;}
  if(e?.accion==='anticipada'){anticipadas++;assert.ok(p<primerTurno||primerTurno===-1);assert.deepEqual(e.solucion,liquidar(ronda.manos.find(m=>m.id===e.destino),ronda.dealer,ronda.ratio));if(e.solucion.resultado==='empate')push++;}
 }
 const s=estadoSeguro(plan,es.length);assert.equal(s.terminado,true);assert.deepEqual(s.visibles.dealer,ronda.dealer);
 for(const m of ronda.manos){assert.deepEqual(s.visibles[m.id],m.cartas);assert.equal(s.apuestas[m.id],m.apuesta);if(s.anticipadas[m.id])assert.deepEqual(s.anticipadas[m.id],liquidar(m,ronda.dealer,ronda.ratio));}
}
assert.equal(aceptados,ganadores+perdedores);assert.ok(ganadores&&perdedores&&push&&anticipadas);
console.log(JSON.stringify({mesas:3000,ases,peeks,naturales,aceptados,ganadores,perdedores,anticipadas,push,acciones}));
