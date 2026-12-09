import React,{useEffect,useRef,useState} from 'react';
import {crearAudioCasino,objetivoAtajo} from './inmersivoCasino.mjs';

export function useModoInmersivo(raiz){
 const [modo,setModo]=useState('normal'),[sonido,setSonido]=useState(false),[volumen,setVolumen]=useState(.35),[aviso,setAviso]=useState('');
 const audio=useRef(null),pendiente=useRef(false),vivo=useRef(true),volver=useRef(null),salida=useRef(null);
 useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;audio.current?.cerrar();audio.current=null;};},[]);
 useEffect(()=>{
  const el=raiz.current;
  const cambio=()=>{if(document.fullscreenElement===el){setModo('nativo');}else{setModo(m=>m==='nativo'?'normal':m);}};
  document.addEventListener('fullscreenchange',cambio);
  return()=>{document.removeEventListener('fullscreenchange',cambio);if(document.fullscreenElement===el)try{document.exitFullscreen()?.catch(()=>{});}catch{}};
 },[raiz]);
 async function entrar(){
  if(pendiente.current||modo!=='normal'||!raiz.current)return;
  const el=raiz.current;volver.current=document.activeElement;pendiente.current=true;setAviso('');
  try{if(!el.requestFullscreen||document.fullscreenEnabled===false)throw Error('No disponible');await el.requestFullscreen();if(vivo.current){setModo(document.fullscreenElement===el?'nativo':'normal');}else if(document.fullscreenElement===el){await document.exitFullscreen();}}
  catch{if(vivo.current){setModo('ampliado');setAviso('Vista ampliada: este navegador no permite pantalla completa nativa.');}}
  finally{pendiente.current=false;}
 }
 async function salir(){
  if(modo==='nativo'&&document.fullscreenElement===raiz.current){try{await document.exitFullscreen();}catch{setAviso('Usa Esc o el control del navegador para salir de pantalla completa.');}return;}
  setModo('normal');setAviso('');
 }
 useEffect(()=>{
  if(modo==='normal')return;
  const el=raiz.current;if(!el)return;
  const anteriores=[],overflow=document.body.style.overflow;
  // Solo la mesa queda accesible durante la experiencia inmersiva.
  for(let nodo=el;nodo&&nodo!==document.body;nodo=nodo.parentElement){for(const hermano of nodo.parentElement?.children||[]){if(hermano!==nodo){anteriores.push([hermano,hermano.inert]);hermano.inert=true;}}}
  document.body.style.overflow='hidden';salida.current?.focus({preventScroll:true});
  return()=>{for(const [n,v] of anteriores)n.inert=v;document.body.style.overflow=overflow;if(volver.current?.isConnected)volver.current.focus({preventScroll:true});};
 },[modo,raiz]);
 async function alternarSonido(){
  if(pendienteAudio.current)return;
  if(sonido){audio.current?.silenciar();setSonido(false);return;}
  pendienteAudio.current=true;
  try{audio.current??=crearAudioCasino(window.AudioContext||window.webkitAudioContext);audio.current.nivel(volumen);const ok=await audio.current.activar();if(vivo.current){setSonido(ok);if(!ok)setAviso('No se pudo activar el sonido en este navegador.');}}
  finally{pendienteAudio.current=false;}
 }
 const pendienteAudio=useRef(false);
 function cambiarVolumen(v){setVolumen(v);audio.current?.nivel(v);}
 function enfocar(nombre){const el=raiz.current?.querySelector(nombre==='mesa'?'.dlmc-viewport':'.dlmc-action-target');if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:'instant'});}}
 function teclado(e){
  if(modo==='normal')return;
  if(e.key==='Escape'&&modo==='ampliado'){e.preventDefault();salir();return;}
  if(e.key==='Tab'){
   const elems=[...raiz.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],[tabindex="0"]')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
   if(elems.length){const primero=elems[0],ultimo=elems.at(-1);if(e.shiftKey&&document.activeElement===primero){e.preventDefault();ultimo.focus();}else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primero.focus();}}return;
  }
  const a=objetivoAtajo(e.key,{modo,editable:!!e.target.closest?.('input,textarea,select,[contenteditable]'),modificador:e.ctrlKey||e.metaKey||e.altKey||e.shiftKey,repetida:e.repeat});
  if(a){e.preventDefault();if(a==='sonido')alternarSonido();else enfocar(a);}
 }
 return {modo,sonido,volumen,aviso,salida,entrar,salir,alternarSonido,cambiarVolumen,enfocar,teclado,reproducir:tipo=>audio.current?.reproducir(tipo)};
}
export default function BarraInmersiva({ui}){
 const abierto=ui.modo!=='normal';
 return <div className="dlmc-immersive-bar"><div className="dlmc-immersive-brand"><span>DEALERLAB</span><b>{abierto?'Modo inmersivo':'Experiencia de mesa'}</b></div><div className="dlmc-immersive-actions">
 <button type="button" ref={ui.salida} className="dlmc-immersive-main" onClick={abierto?ui.salir:ui.entrar}>{abierto?'Salir de pantalla completa':'⛶ Pantalla completa'}</button>
 <button type="button" aria-pressed={ui.sonido} onClick={ui.alternarSonido}>{ui.sonido?'Sonido activado':'Sonido desactivado'}</button>
 <label className="dlmc-volume">Volumen <input type="range" min="0" max="1" step=".05" value={ui.volumen} disabled={!ui.sonido} onChange={e=>ui.cambiarVolumen(Number(e.target.value))} aria-label="Volumen de efectos"/></label>
 {abierto&&<><button type="button" onClick={()=>ui.enfocar('mesa')}>Ver mesa</button><button type="button" onClick={()=>ui.enfocar('controles')}>Ir a controles</button></>}
 </div>{abierto&&<small className="dlmc-shortcuts">Esc: salir · M: sonido · T: mesa · C: controles</small>}{ui.aviso&&<small role="status">{ui.aviso}</small>}</div>;
}
