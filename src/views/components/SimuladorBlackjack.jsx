import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import html from '../assets/simulador-blackjack.html?raw';
const path='/api/entrenamiento/simulador-blackjack';
const ops={load:['GET',''],settings:['PUT','/preferencias'],round:['POST','/rondas']};
// La decisión de salida se toma con el estado actual del iframe, no con un aviso genérico.
function exitWarning(s){
 if(!s)return 'No se pudo comprobar el estado del simulador. Podrías perder progreso o datos pendientes. ¿Salir de todos modos?';
 const risks=[];
 if(s.activeRound)risks.push('Hay una ronda en curso. Se perderá su progreso.');
 if(s.pendingRounds)risks.push('Hay '+s.pendingRounds+' ronda(s) terminada(s) sin confirmación de MySQL. Cancela para esperar el guardado, reintentar o exportar una copia.');
 else if(s.settingsPending)risks.push('Hay preferencias pendientes de guardar; las rondas ya confirmadas no se perderán.');
 return risks.length?risks.join('\n\n')+'\n\n¿Salir de todos modos?':null;
}
function readExitStatus(s){
 if(!s||!['loaded','activeRound','settingsPending','saving','hasSavedRound'].every(k=>typeof s[k]==='boolean')||!Number.isSafeInteger(s.pendingRounds)||s.pendingRounds<0||typeof s.error!=='string')return null;
 return {loaded:s.loaded,activeRound:s.activeRound,pendingRounds:s.pendingRounds,settingsPending:s.settingsPending,saving:s.saving,hasSavedRound:s.hasSavedRound,error:s.error.slice(0,250)};
}
function statusText(s){
 if(!s)return 'Conectando con el simulador…';
 if(s.pendingRounds)return s.saving?'Guardando ronda en MySQL…':'Ronda pendiente de guardar';
 if(!s.loaded)return s.error?'Conexión pendiente':'Conectando con MySQL…';
 if(s.activeRound)return 'Ronda en curso';
 if(s.settingsPending)return s.hasSavedRound?'Ronda guardada · preferencias pendientes':'Guardando preferencias…';
 return s.hasSavedRound?'Guardado en MySQL':'Listo · sin ronda en curso';
}
export default function SimuladorBlackjack({token,onClose}){
 const frame=useRef(null),dirty=useRef(false),current=useRef(null),exitRequest=useRef(null),seq=useRef(0),[status,setStatus]=useState(null),[checking,setChecking]=useState(false);
 useEffect(()=>{
  let live=true;const requests=new Set();const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  const listener=async e=>{
   const target=frame.current?.contentWindow;if(!target||e.source!==target||e.origin!=='null')return;
   const m=e.data;if(!m||m.channel!=='dl-bj-966')return;
   if(m.type==='dirty'){dirty.current=m.value===true;return;}
   if(m.type==='exit-status'){
    const s=readExitStatus(m.status);if(!s)return;
    current.current=s;setStatus(s);
    const pending=exitRequest.current;if(pending&&m.id===pending.id){clearTimeout(pending.timer);exitRequest.current=null;pending.finish(s);}
    return;
   }
   if(m.type!=='rpc'||typeof m.id!=='string'||m.id.length>80||!Object.hasOwn(ops,m.op))return;
   const [method,suffix]=ops[m.op];const abort=new AbortController();requests.add(abort);const timer=setTimeout(()=>abort.abort(),15000);
   try{const headers={Accept:'application/json',Authorization:`Bearer ${token}`};const opts={method,headers,cache:'no-store',signal:abort.signal};if(method!=='GET'){headers['Content-Type']='application/json';opts.body=JSON.stringify(m.payload);if(opts.body.length>90000)throw Error('Informe demasiado grande. Exporta una copia.');}const response=await fetch(path+suffix,opts);const data=await response.json().catch(()=>null);if(!response.ok||!data)throw Error(data?.mensaje||(response.status===401?'Tu sesión expiró.':'Error de sincronización ('+response.status+').'));if(live&&target===frame.current?.contentWindow)target.postMessage({channel:'dl-bj-966',type:'response',id:m.id,ok:true,data},'*');}
   catch(err){if(live&&target===frame.current?.contentWindow)target.postMessage({channel:'dl-bj-966',type:'response',id:m.id,ok:false,error:err.name==='AbortError'?'Tiempo de espera agotado. Reintenta.':err.message},'*');}finally{clearTimeout(timer);requests.delete(abort);}
  };
  const before=e=>{const s=current.current;if(dirty.current||(s&&(s.activeRound||s.pendingRounds||s.settingsPending))){e.preventDefault();e.returnValue='';}};
  window.addEventListener('message',listener);window.addEventListener('beforeunload',before);frame.current?.contentWindow?.postMessage({channel:'dl-bj-966',type:'connect'},'*');
  return()=>{live=false;requests.forEach(r=>r.abort());if(exitRequest.current){clearTimeout(exitRequest.current.timer);exitRequest.current=null;}window.removeEventListener('message',listener);window.removeEventListener('beforeunload',before);document.body.style.overflow=previous;};
 },[token]);
 const connect=()=>{current.current=null;dirty.current=false;setStatus(null);frame.current?.contentWindow?.postMessage({channel:'dl-bj-966',type:'connect'},'*');};
 const close=()=>{
  if(exitRequest.current)return;
  const finish=s=>{setChecking(false);const warning=exitWarning(s);if(!warning||window.confirm(warning))onClose();};
  const target=frame.current?.contentWindow;if(!target){finish(null);return;}
  const id='exit-'+(++seq.current);setChecking(true);
  const timer=setTimeout(()=>{exitRequest.current=null;finish(null);},1500);
  exitRequest.current={id,timer,finish};target.postMessage({channel:'dl-bj-966',type:'exit-query',id},'*');
 };
 const retry=()=>frame.current?.contentWindow?.postMessage({channel:'dl-bj-966',type:'retry-sync'},'*');
 const warning=status?.pendingRounds||status?.settingsPending||status?.error;
 return createPortal(<div role="region" aria-label="Simulador profesional Blackjack" style={{position:'fixed',inset:0,zIndex:10000,display:'flex',flexDirection:'column',background:'#11121b',color:'#f5f2ed'}}>
 <div style={{display:'flex',alignItems:'center',gap:8,padding:'6px 10px',background:'#1d1929',fontSize:12,flexWrap:'wrap',flexShrink:0}}><button type="button" onClick={close} disabled={checking} style={{border:'1px solid #80709b',borderRadius:8,padding:'6px 12px',color:'#fff',background:'#332747'}}>{checking?'Comprobando…':'← Catálogo'}</button><span>Práctica · tu cuenta</span><span role="status" aria-live="polite" style={{marginLeft:'auto',color:warning?'#f4c784':status?.hasSavedRound&&!status?.activeRound?'#b4e6c4':'#d8cce7',fontWeight:600}}>{statusText(status)}</span>{status?.error&&!status?.saving&&<button type="button" onClick={retry} style={{border:'1px solid #80709b',borderRadius:8,padding:'6px 10px',color:'#fff',background:'#332747'}}>Reintentar guardado</button>}</div>
 <iframe ref={frame} onLoad={connect} title="Mesa profesional de Blackjack" srcDoc={html} sandbox="allow-scripts allow-downloads allow-modals" allow="fullscreen" allowFullScreen style={{width:'100%',flex:1,border:0,minHeight:0,pointerEvents:checking?'none':'auto'}}/>
 </div>,document.body);
}
