import assert from 'node:assert/strict';
import {objetivoAtajo,sonidoEvento,destinoVuelo,limitarVolumen,crearAudioCasino} from '../src/views/components/inmersivoCasino.mjs';
for(const modo of ['ampliado','nativo']){
 for(const [key,expected] of [['M','sonido'],['t','mesa'],['C','controles'],['Enter',null],['1',null]]){
  assert.equal(objetivoAtajo(key,{modo}),expected);
  for(const prop of ['editable','modificador','repetida'])assert.equal(objetivoAtajo(key,{modo,[prop]:true}),null);
  assert.equal(objetivoAtajo(key,{modo:'normal'}),null);
 }
}
assert.equal(sonidoEvento({tipo:'carta'}),'carta');assert.equal(sonidoEvento({tipo:'revelar'}),'revelar');
for(const accion of ['dividir','doblar'])assert.equal(sonidoEvento({tipo:'decision',accion}),'ficha');
for(const accion of ['plantarse','natural','pasada'])assert.equal(sonidoEvento({tipo:'decision',accion}),null);
assert.equal(sonidoEvento({tipo:'seguro'}),null);assert.equal(sonidoEvento(null),null);
const raiz={dataset:{inmersivo:'normal'}},doc={body:{},fullscreenElement:null},origen={closest:()=>raiz};
assert.equal(destinoVuelo(doc,origen),doc.body);doc.fullscreenElement=raiz;assert.equal(destinoVuelo(doc,origen),raiz);doc.fullscreenElement=null;raiz.dataset.inmersivo='ampliado';assert.equal(destinoVuelo(doc,origen),raiz);assert.equal(destinoVuelo(doc,null),doc.body);
for(const [n,v] of [[-1,0],[2,1],[.5,.5],[NaN,.35]])assert.equal(limitarVolumen(n),v);
const mockParam=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
let instancias=0,fuentes=0,cierres=0,conexiones=0;
class Contexto{
 constructor(){instancias++;this.state='suspended';this.currentTime=1;this.sampleRate=8000;this.destination={};}
 async resume(){this.state='running'} async close(){cierres++;this.state='closed'}
 createGain(){return {gain:mockParam(),connect(){conexiones++},disconnect(){}}}
 createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)}}
 createBufferSource(){return {connect(){},start(){fuentes++}}}
 createBiquadFilter(){return {frequency:mockParam(),Q:mockParam(),connect(){}}}
 createOscillator(){return {frequency:mockParam(),connect(){},start(){fuentes++},stop(){}}}
}
const audio=crearAudioCasino(Contexto);assert.equal(instancias,0);assert.equal(audio.reproducir('carta'),false);assert.equal(await audio.activar(),true);assert.equal(instancias,1);
for(const tipo of ['carta','revelar','ficha','error','confirmar'])assert.equal(audio.reproducir(tipo),true);
assert.equal(fuentes,9);assert.ok(conexiones>0);audio.nivel(0);assert.equal(audio.reproducir('carta'),false);audio.nivel(.35);audio.silenciar();assert.equal(audio.reproducir('ficha'),false);assert.equal(await audio.activar(),true);assert.equal(instancias,1);audio.cerrar();assert.equal(cierres,1);assert.equal(await audio.activar(),false);
assert.equal(await crearAudioCasino(undefined).activar(),false);assert.equal(await crearAudioCasino(class{constructor(){throw Error('denegado')}}).activar(),false);
console.log('OK: atajos protegidos, selección de sonidos, destinos de vuelos en pantalla completa, volumen, audio opt-in, silencio y cierre de recursos.');
