// DealerLab: evaluador educativo de Texas Hold'em high, sin comodines.
const rangos=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const palos=['♠','♥','♣','♦'];
export const BARAJA=Object.freeze(rangos.flatMap(r=>palos.map(p=>r+p)));
export const CATEGORIAS=Object.freeze(['Carta alta','Par','Doble par','Tercia','Escalera','Color','Full house','Póker','Escalera de color']);
function validar(cs,n){if(!Array.isArray(cs)||cs.length!==n||new Set(cs).size!==n||cs.some(c=>!BARAJA.includes(c)))throw new Error('Cartas inválidas o duplicadas');}
const valor=c=>rangos.indexOf(c.slice(0,-1))+2;
export function comparar(a,b){for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]??0)-(b[i]??0);if(d)return Math.sign(d);}return 0;}
export function evaluarCinco(cs){validar(cs,5);const vs=cs.map(valor).sort((a,b)=>b-a);const unicos=[...new Set(vs)];const grupos=unicos.map(v=>[vs.filter(x=>x===v).length,v]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);const flush=cs.every(c=>c.slice(-1)===cs[0].slice(-1));const escalera=unicos.length===5?(unicos[0]-unicos[4]===4?unicos[0]:unicos.join(',')==='14,5,4,3,2'?5:0):0;let clave;
if(flush&&escalera)clave=[8,escalera];else if(grupos[0][0]===4)clave=[7,grupos[0][1],grupos[1][1]];else if(grupos[0][0]===3&&grupos[1][0]===2)clave=[6,grupos[0][1],grupos[1][1]];else if(flush)clave=[5,...vs];else if(escalera)clave=[4,escalera];else if(grupos[0][0]===3)clave=[3,...grupos.map(g=>g[1])];else if(grupos[0][0]===2&&grupos[1][0]===2)clave=[2,...grupos.map(g=>g[1])];else if(grupos[0][0]===2)clave=[1,...grupos.map(g=>g[1])];else clave=[0,...vs];
return {clave,categoria:clave[0],nombre:clave[0]===8&&clave[1]===14?'Escalera real':CATEGORIAS[clave[0]],cartas:[...cs]};}
export function mejorMano(cs){validar(cs,7);let mejor=null;for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){const r=evaluarCinco(cs.filter((_,i)=>i!==a&&i!==b));if(!mejor||comparar(r.clave,mejor.clave)>0)mejor=r;}return mejor;}
export function showdown(mesa,manos){validar(mesa,5);if(!Array.isArray(manos)||manos.length<2||manos.length>10)throw new Error('Cantidad de jugadores inválida');manos.forEach(m=>validar(m,2));validar([...mesa,...manos.flat()],5+manos.length*2);const resultados=manos.map(m=>mejorMano([...mesa,...m]));const maxima=resultados.reduce((a,b)=>comparar(a.clave,b.clave)>=0?a:b);return {resultados,ganadores:resultados.flatMap((r,i)=>comparar(r.clave,maxima.clave)===0?[i]:[])};}
export function generarMesa(n=2,rng=Math.random){if(!Number.isInteger(n)||n<2||n>10)throw new Error('Cantidad inválida');const deck=[...BARAJA];for(let i=deck.length-1;i>0;i--){const r=rng();if(!Number.isFinite(r)||r<0||r>=1)throw new Error('RNG inválido');const j=Math.floor(r*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}const manos=Array.from({length:n},()=>[]);for(let r=0;r<2;r++)for(const m of manos)m.push(deck.pop());const quemadas=[deck.pop()];const mesa=[deck.pop(),deck.pop(),deck.pop()];quemadas.push(deck.pop());mesa.push(deck.pop());quemadas.push(deck.pop());mesa.push(deck.pop());return {mesa,manos,quemadas};}
export const EJEMPLOS=[
{titulo:'Kicker: mismo par',mesa:['A♠','7♦','4♣','2♥','9♠'],manos:[['A♥','K♣'],['A♦','Q♣']]},
{titulo:'La mesa juega: empate',mesa:['10♠','J♠','Q♠','K♠','A♠'],manos:[['2♥','3♦'],['9♣','9♥']]},
{titulo:'As bajo: escalera al cinco',mesa:['A♣','2♥','3♠','9♦','K♣'],manos:[['4♦','5♥'],['A♦','K♥']]},
{titulo:'Dos tercias: formar full',mesa:['K♠','K♥','7♠','7♥','2♦'],manos:[['K♦','7♦'],['7♣','A♣']]},
{titulo:'Póker compartido: kicker',mesa:['9♠','9♥','9♣','9♦','2♣'],manos:[['A♣','3♦'],['K♣','Q♦']]}
];
