// Utilidades de presentación, independientes de la lógica de Blackjack.
export function objetivoAtajo(tecla,{modo='normal',editable=false,modificador=false,repetida=false}={}){
 if(modo==='normal'||editable||modificador||repetida)return null;
 return {m:'sonido',t:'mesa',c:'controles'}[String(tecla).toLowerCase()]||null;
}
export function sonidoEvento(evento){
 if(!evento)return null;
 if(evento.tipo==='carta')return 'carta';
 if(evento.tipo==='revelar')return 'revelar';
 if(evento.tipo==='decision'&&['dividir','doblar'].includes(evento.accion))return 'ficha';
 return null;
}
// Los efectos flotantes deben quedar dentro del elemento fullscreen (top layer).
export function destinoVuelo(doc,origen){
 const raiz=origen?.closest?.('.dlmc');
 return raiz&&(doc.fullscreenElement===raiz||raiz.dataset.inmersivo==='ampliado')?raiz:doc.body;
}
export function limitarVolumen(n){return Number.isFinite(Number(n))?Math.max(0,Math.min(1,Number(n))):.35;}
export function crearAudioCasino(Context){
 let ctx=null,activo=false,volumen=.35,cerrado=false;
 async function activar(){
  if(cerrado||!Context)return false;
  try{ctx??=new Context();if(ctx.state!=='running')await ctx.resume();activo=!cerrado&&ctx.state==='running';return activo;}catch{return false;}
 }
 function silenciar(){activo=false;}
 function nivel(v){volumen=limitarVolumen(v);}
 function reproducir(tipo){
  if(!activo||cerrado||!ctx||ctx.state!=='running'||volumen===0)return false;
  const t=ctx.currentTime,master=ctx.createGain();master.gain.value=volumen*.32;master.connect(ctx.destination);
  const fuentes=[];
  function ruido(duracion,frecuencia,ganancia,offset=0){
   const n=Math.max(1,Math.ceil(ctx.sampleRate*duracion)),buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
   const src=ctx.createBufferSource(),filtro=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buffer;filtro.type='bandpass';filtro.frequency.value=frecuencia;filtro.Q.value=.7;g.gain.value=ganancia;src.connect(filtro);filtro.connect(g);g.connect(master);src.start(t+offset);fuentes.push(src);
  }
  function tono(hz,duracion,ganancia,offset=0){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t+offset);g.gain.exponentialRampToValueAtTime(ganancia,t+offset+.008);g.gain.exponentialRampToValueAtTime(.0001,t+offset+duracion);o.connect(g);g.connect(master);o.start(t+offset);o.stop(t+offset+duracion);fuentes.push(o);
  }
  try{
   if(tipo==='carta'){ruido(.10,1800,.6);ruido(.035,650,.25,.08);}
   else if(tipo==='revelar'){ruido(.08,2600,.45);ruido(.04,900,.2,.06);}
   else if(tipo==='ficha'){ruido(.035,2400,.55);tono(1350,.045,.17);tono(950,.045,.1,.035);}
   else if(tipo==='error'){tono(220,.12,.18);}
   else if(tipo==='confirmar'){tono(480,.065,.16);}
   else{master.disconnect();return false;}
   let pendientes=fuentes.length;for(const f of fuentes)f.onended=()=>{if(--pendientes===0)master.disconnect();};return true;
  }catch{master.disconnect();return false;}
 }
 function cerrar(){cerrado=true;activo=false;if(ctx&&ctx.state!=='closed')try{Promise.resolve(ctx.close()).catch(()=>{});}catch{}ctx=null;}
 return {activar,silenciar,nivel,reproducir,cerrar};
}
