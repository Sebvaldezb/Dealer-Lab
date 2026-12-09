import React,{useEffect,useRef} from 'react';
import {destinoVuelo} from './inmersivoCasino.mjs';
import {fichasMesa,coloresFichas,vaciarFichas,importeFichasMesa} from './bandejaCasino.mjs';
const pesos=n=>(n/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'});
function Ficha({indice}){return <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="32" r="27" fill="#100b19"/><circle cx="30" cy="28" r="26" fill={coloresFichas[indice]} stroke="#e6dbfb" strokeWidth="1.3"/>{Array.from({length:8},(_,i)=><rect key={i} x="26.5" y="3" width="7" height="7" rx="1" fill="#f7f4ff" transform={`rotate(${i*45} 30 28)`}/>)}<circle cx="30" cy="28" r="17.5" fill="#f5f0ff" stroke="#2e203c" strokeWidth="1.5"/><circle cx="30" cy="28" r="14.5" fill="none" stroke={coloresFichas[indice]} strokeDasharray="2 2"/><text x="30" y="32" fontSize={indice===0?10:12} fontWeight="800" textAnchor="middle" fill="#20142e">{fichasMesa[indice]/100}</text></svg>}
export default function BandejaCasino({respuesta,mano,onEditar,mesaRef,reducido}){
 const vuelos=useRef(new Set());
 useEffect(()=>()=>{for(const n of vuelos.current)n.remove();vuelos.current.clear();},[]);
 const f=respuesta.fichas||vaciarFichas(),total=importeFichasMesa(f),pago=['gana','natural'].includes(respuesta.resultado),retirar=respuesta.resultado==='pierde',empate=respuesta.resultado==='empate';
 function vuelo(e,i){
  if(reducido||typeof document==='undefined')return;
  const destino=Array.from(mesaRef.current?.querySelectorAll('[data-pago-mano]')||[]).find(x=>x.dataset.pagoMano===mano.id);
  const origen=e.currentTarget.querySelector('svg');if(!destino||!origen)return;
  const a=origen.getBoundingClientRect(),b=destino.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
  if(b.top<0||b.bottom>vh||b.left<0||b.right>vw||a.top<0||a.bottom>vh){return;}
  const n=document.createElement('div');n.className='dlmc-chip-flight';n.setAttribute('aria-hidden','true');n.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;n.appendChild(origen.cloneNode(true));destinoVuelo(document,origen).appendChild(n);vuelos.current.add(n);
  const limpiar=()=>{n.remove();vuelos.current.delete(n)};
  if(!n.animate){limpiar();return;}
  const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
  const anim=n.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-20}px) scale(.9)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.45)`,opacity:.4}],{duration:380,easing:'ease-out'});anim.finished.then(limpiar,limpiar);
 }
 return <div className="dlmc-tray"><div className="dlmc-tray-head"><span className="dlmc-eyebrow">02 · BANDEJA DE LIQUIDACIÓN</span><strong>Posición {mano.id}</strong></div>
 {!respuesta.resultado?<p className="dlmc-help">Selecciona primero una acción para preparar el movimiento de fichas.</p>:pago?<><p className="dlmc-help">Toca una ficha para añadirla a la ganancia. La apuesta original permanece separada. Usa − para devolver una ficha a la bandeja.</p><div className="dlmc-tray-grid">{fichasMesa.map((d,i)=><div className="dlmc-chip-slot" key={d}><button type="button" className="dlmc-chip-add" aria-label={`Añadir ficha de ${pesos(d)}`} onClick={e=>{onEditar('ficha',{indice:i,delta:1});vuelo(e,i)}} disabled={f[i]>=10000}><Ficha indice={i}/><span>{pesos(d)}</span></button><div className="dlmc-chip-count"><button type="button" disabled={!f[i]} aria-label={`Quitar ficha de ${pesos(d)}`} onClick={()=>onEditar('ficha',{indice:i,delta:-1})}>−</button><b>{f[i]}</b></div></div>)}</div><div className="dlmc-tray-total"><div><small>Ganancia preparada</small><strong aria-live="polite">{pesos(total)}</strong><small>{f.reduce((a,x)=>a+x,0)} fichas · Apuesta {pesos(mano.apuesta)} aparte</small></div><button type="button" onClick={()=>onEditar('limpiarFichas',null)}>Vaciar</button></div></>:<><p className="dlmc-help">{retirar?'Retira la apuesta original de esta posición.':'Empate (Push): devuelve únicamente la apuesta original. Ganancia neta: $0.00.'}</p><button className="dlmc-tray-movimiento" type="button" onClick={()=>onEditar('liquidarApuesta',null)}>{retirar?'Retirar apuesta':'Confirmar empate · Devolver'} {pesos(mano.apuesta)}</button>{respuesta.neto!==undefined&&respuesta.neto!==''&&<div className="dlmc-tray-total"><div><small>Balance preparado</small><strong aria-live="polite">{pesos(Number(respuesta.neto)*100)}</strong></div><button type="button" onClick={()=>onEditar('limpiarFichas',null)}>Deshacer</button></div>}</>}
 <small className="dlmc-help">Denominaciones didácticas en MXN; inventario ilimitado en esta mesa. No hay dinero real.</small></div>
}
