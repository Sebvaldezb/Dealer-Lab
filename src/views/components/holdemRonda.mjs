// Simulador educativo: una mano No-Limit, fichas enteras sin valor real.
// Subidas completas y calls cortos; no genera apuestas/subidas cortas ni antes/rake.
import {BARAJA} from './holdemManos.mjs';
import {ASIENTOS,ordenDesde,posiciones} from './holdemTurnos.mjs';
import {liquidarBotes} from './holdemBotesLaterales.mjs';
const sum=a=>a.reduce((x,y)=>x+y,0), live=s=>s.jugadores.filter(j=>!j.retirado), able=s=>live(s).filter(j=>j.stack>0), player=(s,id)=>s.jugadores.find(j=>j.id===id);
const streets=['preflop','flop','turn','river'];
function random(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const k=Math.floor(r()*(i+1));[a[i],a[k]]=[a[k],a[i]];}return a;}
export function nuevaRonda({n=7,semilla=0,perfil='variado',anterior=null,asientos=null}={}){
 if(!Number.isInteger(n)||n<2||n>7||!Number.isInteger(semilla)||semilla<0||semilla>4294967295||!['variado','allin'].includes(perfil))throw Error('Configuración inválida');
 const rMesa=random(semilla),r=random((semilla^0xa531b67d)>>>0),ids=(asientos?[...asientos]:shuffle(ASIENTOS,rMesa).slice(0,n)).sort((a,b)=>a-b);
 if(ids.length!==n||!ids.includes(anterior??ids[0])||new Set(ids).size!==n||ids.some(id=>!ASIENTOS.includes(id)))throw Error('Asientos inválidos');
 const ant=anterior??ids[Math.floor(rMesa()*n)],p=posiciones(ids,ordenDesde(ids,ant)[0]);
 const jugadores=ids.map(id=>{const stack=(perfil==='allin'?2+Math.floor(r()*8):5+Math.floor(r()*26))*50;return {id,stack,inicial:stack,aporte:0,calle:0,retirado:false,cartas:[],ultima:''};});
 return {semilla,perfil,asientos:ids,anterior:ant,botonVisible:ant,...p,jugadores,deck:shuffle(BARAJA,r),extraidas:0,board:[],quemadas:[],fase:'boton',calle:'preflop',actual:100,incremento:100,pendientes:[],dealt:0,seq:0,reveladas:false,registro:[],pagos:[],botes:[],inicial:sum(jugadores.map(j=>j.stack)),sbVisible:null,bbVisible:null};
}
export const boteRonda=s=>sum(s.jugadores.map(j=>j.aporte))-sum(s.pagos.map(p=>p.importe));
function aportar(j,m){if(m<0||m>j.stack||!Number.isSafeInteger(m))throw Error('Aporte inválido');j.stack-=m;j.aporte+=m;j.calle+=m;}
function draw(s){const c=s.deck[s.extraidas++];if(!c)throw Error('Baraja agotada');return c;}
function ajustarPendientes(s){const a=able(s);s.pendientes=s.pendientes.filter(id=>a.some(j=>j.id===id));if(live(s).length===1)s.pendientes=[];else if(a.length===1)s.pendientes=a[0].calle<s.actual?[a[0].id]:[];if(!s.pendientes.length)cerrarCalle(s);}
function abrirCalle(s){s.pendientes=(s.calle==='preflop'?s.preflop:ordenDesde(s.asientos,s.boton)).filter(id=>able(s).some(j=>j.id===id));s.fase='apuestas';ajustarPendientes(s);}
function cerrarCalle(s){const sorted=[...s.jugadores].sort((a,b)=>b.calle-a.calle);const exceso=sorted[0].calle-sorted[1].calle;if(exceso>0){if(sorted[0].retirado)throw Error('Excedente inválido');s.devolucion={id:sorted[0].id,importe:exceso};s.fase='devolver';}else despuesCalle(s);}
function despuesCalle(s){if(live(s).length===1){s.botes=[{nombre:'Bote único',importe:sum(s.jugadores.map(j=>j.aporte)),elegibles:[live(s)[0].id],ganadores:[live(s)[0].id],pagos:[{id:live(s)[0].id,importe:sum(s.jugadores.map(j=>j.aporte))}]}];s.fase='liquidar';return;}
 if(!s.reveladas&&(able(s).length<2||s.calle==='river')){s.fase='revelar';return;}
 if(s.calle==='river'){prepararBotes(s);return;}
 s.calle=streets[streets.indexOf(s.calle)+1];s.fase='quemar';s.actual=0;s.incremento=100;s.jugadores.forEach(j=>j.calle=0);
}
function prepararBotes(s){const r=liquidarBotes({jugadores:s.jugadores,mesa:s.board,boton:s.boton});if(r.devoluciones.length)throw Error('Excedente no devuelto');s.botes=r.botes.map((b,i)=>({...b,nombre:i===0?'Bote principal':`Bote lateral ${i}`})).reverse();s.manos=r.manos;s.fase='liquidar';}
function decision(s){const id=s.pendientes[0],j=player(s,id),faltante=s.actual-j.calle,r=random((s.semilla^Math.imul(s.seq+1,0x9e3779b9))>>>0),u=r(),min=s.actual?s.actual+s.incremento:100,cap=j.calle+j.stack;
 const agresiva=able(s).length>1&&cap>=min&&u<(s.perfil==='allin'?.44:.24);let accion,importe,total;
 if(agresiva){total=(s.perfil==='allin'&&r()<.65)?cap:Math.min(cap,min+Math.floor(r()*3)*50);accion=s.actual?'raise':'bet';importe=total-j.calle;}
 else if(faltante&&u>.88){accion='fold';importe=0;}
 else if(faltante){accion='call';importe=Math.min(j.stack,faltante);}
 else{accion='check';importe=0;}
 return {id,accion,importe,total,allin:importe>0&&importe===j.stack,faltante,min};}
export function solicitud(s){switch(s.fase){case 'boton':return {tipo:'asiento',accion:'boton',id:s.boton,texto:'Mueve el botón al siguiente asiento ocupado.'};case 'sb':return {tipo:'asiento',accion:'sb',id:s.sb,texto:'Identifica la ciega pequeña (50).'};case 'bb':return {tipo:'asiento',accion:'bb',id:s.bb,texto:'Identifica la ciega grande (100).'};case 'reparto':return {tipo:'asiento',accion:'repartir',id:s.reparto[s.dealt%s.asientos.length],texto:`Vuelta ${1+Math.floor(s.dealt/s.asientos.length)}: entrega la carta privada al asiento correcto.`};case 'apuestas':return {tipo:'apuesta',...decision(s)};case 'devolver':return {tipo:'devolver',...s.devolucion,texto:'Devuelve la aportación no igualada.'};case 'quemar':return {tipo:'procedimiento',accion:'quemar',texto:`Prepara ${s.calle}: separa una carta tapada.`};case 'comunitarias':return {tipo:'procedimiento',accion:s.calle==='flop'?'flop':'una',texto:`Entrega las comunitarias de ${s.calle}.`};case 'revelar':return {tipo:'procedimiento',accion:'revelar',texto:'Ya no quedan apuestas posibles: muestra las manos elegibles.'};case 'liquidar':return {tipo:'bote',...s.botes[0]};case 'fin':return null;default:throw Error('Fase inválida');}}
const mismo=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
export function avanzarRonda(s,res){const q=solicitud(s);if(!q||!res)return {ok:false,estado:s};let ok=false;
 if(q.tipo==='asiento')ok=res.id===q.id;
 else if(q.tipo==='apuesta')ok=res.id===q.id&&res.accion===q.accion&&res.importe===q.importe;
 else if(q.tipo==='devolver')ok=res.id===q.id&&res.importe===q.importe;
 else if(q.tipo==='procedimiento')ok=res.accion===q.accion;
 else if(q.tipo==='bote')ok=res.importe===q.importe&&mismo(res.elegibles,q.elegibles)&&mismo(res.ganadores,q.ganadores)&&res.pagos!==null&&typeof res.pagos==='object'&&!Array.isArray(res.pagos)&&Object.keys(res.pagos).length===q.pagos.length&&q.pagos.every(p=>Object.hasOwn(res.pagos,p.id)&&res.pagos[p.id]===p.importe);
 if(!ok)return {ok:false,estado:s};const t=structuredClone(s);t.seq++;let j=q.id?player(t,q.id):null;
 switch(t.fase){case 'boton':t.botonVisible=t.boton;t.fase='sb';break;case 'sb':aportar(j,50);t.sbVisible=j.id;t.fase='bb';break;case 'bb':aportar(j,100);t.bbVisible=j.id;t.fase='reparto';break;
 case 'reparto':j.cartas.push(draw(t));t.dealt++;if(t.dealt===t.asientos.length*2)abrirCalle(t);break;
 case 'apuestas':t.pendientes.shift();j.ultima=q.accion+(q.allin?' · All-in':'');if(q.accion==='fold')j.retirado=true;else aportar(j,q.importe);if(q.accion==='raise'||q.accion==='bet'){t.incremento=q.total-t.actual;t.actual=q.total;t.pendientes=ordenDesde(t.asientos,j.id).filter(id=>id!==j.id&&able(t).some(x=>x.id===id));}ajustarPendientes(t);break;
 case 'devolver':j.stack+=q.importe;j.aporte-=q.importe;j.calle-=q.importe;delete t.devolucion;despuesCalle(t);break;
 case 'quemar':t.quemadas.push(draw(t));t.fase='comunitarias';break;
 case 'comunitarias':for(let i=0;i<(t.calle==='flop'?3:1);i++)t.board.push(draw(t));abrirCalle(t);break;
 case 'revelar':t.reveladas=true;despuesCalle(t);break;
 case 'liquidar':for(const p of q.pagos){player(t,p.id).stack+=p.importe;t.pagos.push({...p,bote:q.nombre});}t.botes.shift();if(!t.botes.length)t.fase='fin';break;
 }
 t.registro.push({tipo:q.tipo,accion:q.accion??q.nombre,id:q.id,importe:q.importe,calle:s.calle});return {ok:true,estado:t};}
