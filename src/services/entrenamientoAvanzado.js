'use strict';
// Adaptación de core.js, bonos-core.js y roulette-core.js de DealerLabMobile V7.1.
const modos={
 bj_acumulado:['Total acumulativo','Blackjack','numerica'],bj_dealer:['Reglas del dealer H17/S17','Blackjack','opcion'],bj_split_doble:['Liquidación split y doble','Blackjack','numerica'],bj_par:['Par Perfecto','Blackjack','numerica'],bj_lucky:['Lucky Lucky','Blackjack','numerica'],bj_seguro:['Liquidación de seguro','Blackjack','numerica'],
 ruleta_reconocer:['Identificación de apuestas','Ruleta','opcion'],ruleta_combinadas:['Liquidación de apuestas combinadas','Ruleta','numerica'],ruleta_externas:['Pagos de apuestas externas','Ruleta','numerica'],
 holdem_categoria:['Reconocimiento de combinación',"Texas Hold'em",'opcion'],holdem_botes:['Cálculo de botes y excedentes',"Texas Hold'em",'numerica'],
 ultimate_play:['Resolución del Play',"Ultimate Texas Hold'em",'opcion'],ultimate_blind:['Pago del Blind',"Ultimate Texas Hold'em",'numerica'],ultimate_trips:['Pago de Trips',"Ultimate Texas Hold'em",'numerica'],
 chipeo_cambio:['Cambio de fichas','Chipeo','numerica']};
const catalogo=Object.fromEntries(Object.entries(modos).map(([id,[titulo,juego,formato]])=>[id,{titulo,juego,formato,cantidad:10}]));
const tipos=[['Pleno',35],['Medio',17],['Calle',11],['Cuadro',8],['Línea',5]];
const categorias=['Carta alta','Par','Doble par','Tercia','Escalera','Color','Full house','Póker','Escalera de color','Escalera real'];
const opciones=m=>({bj_dealer:['Pedir','Terminar'],ruleta_reconocer:tipos.map(t=>t[0]),holdem_categoria:categorias,ultimate_play:['Cobrar','Empate','Pagar']})[m];
const red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
// Coordenadas de la app móvil: x=columna del trío, y=fila del trío. La vista web rota el tapete.
function construirTapete(){const b=[];const add=(i,nums,x,y)=>b.push({nombre:tipos[i][0],m:tipos[i][1],nums,x,y});for(let r=0;r<12;r++){const a=3*r+1;for(let c=0;c<3;c++){const n=a+c;add(0,[n],c+.5,r+.5);if(c<2)add(1,[n,n+1],c+1,r+.5);if(r<11)add(1,[n,n+3],c+.5,r+1);if(c<2&&r<11)add(3,[n,n+1,n+3,n+4],c+1,r+1)}add(2,[a,a+1,a+2],0,r+.5);if(r<11)add(4,[a,a+1,a+2,a+3,a+4,a+5],0,r+1)}return b}
const tapete=construirTapete();
const pick=(a,r)=>a[Math.floor(r()*a.length)],rand=(r,n)=>Math.floor(r()*n),take=(d,r,s)=>{const i=d.findIndex(c=>c.r===r&&(!s||c.s===s));if(i<0)throw Error('Carta no disponible');return d.splice(i,1)[0]};
const colores=s=>'♥♦'.includes(s);
function bono(m,cartas,up,total){if(m==='bj_par'){const [a,b]=cartas;return a.r!==b.r?0:a.s===b.s?25:colores(a.s)===colores(b.s)?12:6}const a=[...cartas,up],same=a.every(c=>c.s===a[0].s),r=a.map(c=>c.r).sort().join(','),t=total(a).t;return r==='7,7,7'?(same?200:50):r==='6,7,8'?(same?100:30):t===21?(same?10:3):t===20?2:t===19?1:0}
// Casos equilibrados: incluye premios raros, no representa frecuencia real de juego.
function cartasBono(m,d,r){const s=pick(['♠','♥','♣','♦'],r);if(m==='bj_par'){const k=rand(r,4),a=pick(['A','2','3','4','5','6','7','8','9','10','J','Q','K'],r),b=k===0?(a==='A'?'2':'A'):a;const s2=k===3?s:k===2?({'♠':'♣','♣':'♠','♥':'♦','♦':'♥'})[s]:colores(s)?'♣':'♥';return [take(d,a,s),take(d,b,s2)]}const casos=[['7','7','7',true],['7','7','7',false],['6','7','8',true],['6','7','8',false],['A','5','5',true],['A','5','5',false],['8','7','5',false],['8','6','5',false],['2','3','4',false]];const c=pick(casos,r);const a=c.slice(0,3).map((v,i)=>take(d,v,c[3]?s:['♠','♥','♦'][i]));for(let i=2;i>0;i--){const j=rand(r,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const externas=[['Rojo',1,n=>red.includes(n)],['Negro',1,n=>n>0&&!red.includes(n)],['Par',1,n=>n>0&&n%2===0],['Impar',1,n=>n%2===1],['Falta 1–18',1,n=>n>=1&&n<=18],['Pasa 19–36',1,n=>n>=19],['Primera docena',2,n=>n>=1&&n<=12],['Segunda docena',2,n=>n>=13&&n<=24],['Tercera docena',2,n=>n>=25],['Columna 1',2,n=>n>0&&n%3===1],['Columna 2',2,n=>n>0&&n%3===2],['Columna 3',2,n=>n>0&&n%3===0]];
function generar(m,r,C){const q={modo:m};switch(m){
 case 'bj_acumulado':{const d=C.shoe(r),a=[d.pop(),d.pop()];if(C.total(a).t===21){a[1]=take(d,'2')}while(a.length<4&&C.total(a).t<11&&r()<.6){const x=d.pop();if(C.total([...a,x]).t>=21){d.push(x);break}a.push(x)}const t=C.total(a);return {...q,previas:a,preTotal:t.t,suave:t.soft,carta:d.pop()}}
 case 'bj_dealer':{const d=C.shoe(r);let cartas;switch(rand(r,4)){case 0:cartas=[take(d,'A'),take(d,'6')];break;case 1:cartas=[take(d,'10'),take(d,'7')];break;case 2:cartas=[take(d,'10'),take(d,'6')];break;default:cartas=C.hand(d,r)}return {...q,cartas,h17:r()<.5}}
 case 'bj_split_doble':{const d=C.shoe(r),dealer=C.dealer(d),apuesta=5*(1+rand(r,200));let manos;if(r()<.5){const a=[take(d,'5'),take(d,'6'),d.pop()];manos=[{cartas:a,split:false,doble:true,apuesta:apuesta*2}]}else{const rango=pick(['6','7','8','9'],r);manos=[take(d,rango),take(d,rango)].map(c=>{const cartas=[c,d.pop()];while(C.total(cartas,true).t<17)cartas.push(d.pop());return {cartas,split:true,doble:false,apuesta}})}return {...q,dealer,manos}}
 case 'bj_par':case 'bj_lucky':{const a=cartasBono(m,C.shoe(r),r);return {...q,cartas:a.slice(0,2),...(m==='bj_lucky'?{up:a[2]}:{}),apuesta:pick([50,100],r)}}
 case 'bj_seguro':{const d=C.shoe(r),apuesta=10*(1+rand(r,100)),as=take(d,'A'),hole=r()<.5?take(d,pick(['10','J','Q','K'],r)):take(d,pick(['A','2','3','4','5','6','7','8','9'],r));return {...q,dealer:[as,hole],apuesta,seguro:apuesta/2}}
 case 'ruleta_reconocer':{const t=pick(tipos,r),b=pick(tapete.filter(b=>b.nombre===t[0]),r);return {...q,marca:{x:b.x,y:b.y}}}
 case 'ruleta_combinadas':{const ganador=1+rand(r,36),elige=(a,n)=>{const x=[...a],out=[];while(n--&&x.length)out.push(x.splice(rand(r,x.length),1)[0]);return out};let marcas=[...elige(tapete.filter(b=>b.nums.includes(ganador)),2+rand(r,3)),...elige(tapete.filter(b=>!b.nums.includes(ganador)),2)].map(b=>({x:b.x,y:b.y,cantidad:1+rand(r,5)}));for(let i=marcas.length-1;i>0;i--){const j=rand(r,i+1);[marcas[i],marcas[j]]=[marcas[j],marcas[i]]}return {...q,ganador,marcas,unidad:pick([5,25,50,100],r)}}
 case 'ruleta_externas':return {...q,ganador:rand(r,37),nombre:pick(externas,r)[0],apuesta:5*(1+rand(r,200))};
 case 'holdem_categoria':case 'ultimate_play':case 'ultimate_blind':case 'ultimate_trips':{let {mesa,manos}=C.poker().generarMesa(2,r);if(m!=='ultimate_play'&&r()<.55){const patrones=[['2♣','4♦','7♥','9♠','J♣','A♦','K♠'],['2♣','4♦','7♥','9♠','J♣','J♦','K♠'],['2♣','4♦','7♥','9♠','J♣','J♦','9♥'],['2♣','4♦','7♥','9♠','J♣','J♦','J♥'],['2♣','4♦','7♥','9♠','J♣','8♦','10♠'],['2♣','4♣','7♣','9♠','J♣','A♣','K♠'],['2♣','4♦','7♥','9♠','J♣','J♦','J♥'],['2♣','4♦','7♥','J♠','J♣','J♦','J♥'],['2♣','4♦','7♥','9♣','10♣','J♣','Q♣'],['2♣','4♦','10♣','J♣','Q♣','K♣','A♣']];patrones[6]=['2♣','4♦','7♥','J♠','J♣','J♦','7♣'];patrones[8]=['2♣','4♦','8♣','9♣','10♣','J♣','Q♣'];const p=pick(patrones,r);const palos=['♠','♥','♣','♦'];for(let i=3;i>0;i--){const j=rand(r,i+1);[palos[i],palos[j]]=[palos[j],palos[i]]}const a=p.map(c=>c.slice(0,-1)+palos[['♠','♥','♣','♦'].indexOf(c.slice(-1))]);const d=C.poker().BARAJA.filter(c=>!a.includes(c));mesa=a.slice(0,5);manos=[a.slice(5),[d.splice(rand(r,d.length),1)[0],d.splice(rand(r,d.length),1)[0]]]}return {...q,comunitarias:mesa,manos:m==='holdem_categoria'||m==='ultimate_trips'?[manos[0]]:manos,...(['ultimate_blind','ultimate_trips'].includes(m)?{apuesta:5*(1+rand(r,20))}:{})}}
 case 'holdem_botes':{const B=require('../views/components/holdemBotesLaterales.mjs'),caso=B.generarCaso(3+rand(r,5),r),jugadores=caso.jugadores.map(({id,aporte,retirado})=>({id,aporte,retirado})),res=B.calcularBotes(jugadores);const objetivo=pick(['principal','total','devolucion',...(res.botes.length>1?['lateral']:[])],r);return {...q,jugadores,objetivo}}
 case 'chipeo_cambio':{const d=pick(C.fichas.filter(x=>x.v>=25),r),dest=pick(C.fichas.filter(x=>x.v<d.v&&Number.isInteger(d.v/x.v)),r);return {...q,origen:d,destino:dest,cantidad:1+rand(r,10)}}
 default:throw Error('Modo no reconocido');}}
const buscar=({x,y})=>{const b=tapete.find(b=>b.x===x&&b.y===y);if(!b)throw Error('Marca fuera del tapete');return b};
function solucion(q,C){switch(q.modo){
 case 'bj_acumulado':return C.total([...q.previas,q.carta]).t;
 case 'bj_dealer':{const t=C.total(q.cartas);return t.t<17||(q.h17&&t.t===17&&t.soft)?'Pedir':'Terminar'}
 case 'bj_split_doble':return q.manos.reduce((s,h)=>s+(C.result({cards:h.cartas,split:h.split},q.dealer)==='Pagar'?h.apuesta*(C.total(h.cartas,h.split).natural?1.5:1):0),0);
 case 'bj_par':case 'bj_lucky':return q.apuesta*bono(q.modo,q.cartas,q.up,C.total);
 case 'bj_seguro':return C.total(q.dealer).natural?q.seguro*2:0;
 case 'ruleta_reconocer':return buscar(q.marca).nombre;
 case 'ruleta_combinadas':return q.marcas.reduce((s,m)=>{const b=buscar(m);return s+(b.nums.includes(q.ganador)?b.m*m.cantidad*q.unidad:0)},0);
 case 'ruleta_externas':{const e=externas.find(x=>x[0]===q.nombre);return e[2](q.ganador)?q.apuesta*e[1]:0}
 case 'holdem_categoria':return C.poker().mejorMano([...q.comunitarias,...q.manos[0]]).nombre;
 case 'ultimate_play':{const {ganadores}=C.poker().showdown(q.comunitarias,q.manos);return ganadores.length===2?'Empate':ganadores[0]===0?'Pagar':'Cobrar'}
 case 'ultimate_blind':{const {ganadores,resultados}=C.poker().showdown(q.comunitarias,q.manos);if(ganadores.length!==1||ganadores[0]!==0)return 0;const a=resultados[0];return q.apuesta*(a.nombre==='Escalera real'?500:[0,0,0,0,1,1.5,3,10,50][a.categoria])}
 case 'ultimate_trips':{const a=C.poker().mejorMano([...q.comunitarias,...q.manos[0]]);return q.apuesta*(a.nombre==='Escalera real'?50:[0,0,0,3,4,7,8,30,40][a.categoria])}
 case 'holdem_botes':{const b=require('../views/components/holdemBotesLaterales.mjs').calcularBotes(q.jugadores);return q.objetivo==='principal'?b.botes[0].importe:q.objetivo==='lateral'?b.botes[1].importe:q.objetivo==='total'?b.neto:b.devoluciones.reduce((s,x)=>s+x.importe,0)}
 case 'chipeo_cambio':return q.origen.v*q.cantidad/q.destino.v;
 default:throw Error('Modo no reconocido');}}
module.exports={catalogo,opciones,generar,solucion,tapete,tipos,red};
