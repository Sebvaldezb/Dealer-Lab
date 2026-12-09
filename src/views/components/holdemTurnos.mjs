// Modelo didáctico: 7 asientos físicos, ocupación estable entre manos.
// No implementa dead button, all-in, straddle ni cierre de apuestas real.
import {BARAJA} from './holdemManos.mjs';
export const ASIENTOS=Object.freeze([1,2,3,4,5,6,7]);
function validar(asientos){if(!Array.isArray(asientos)||asientos.length<2||asientos.length>7||new Set(asientos).size!==asientos.length||asientos.some(s=>!ASIENTOS.includes(s)))throw Error('Asientos inválidos');}
export function ordenDesde(asientos,referencia){validar(asientos);if(!ASIENTOS.includes(referencia))throw Error('Referencia inválida');return Array.from({length:7},(_,i)=>(referencia+i)%7+1).filter(s=>asientos.includes(s));}
export function posiciones(asientos,boton){validar(asientos);if(!asientos.includes(boton))throw Error('Botón no ocupado');const orden=ordenDesde(asientos,boton);const sb=asientos.length===2?boton:orden[0],bb=asientos.length===2?orden[0]:orden[1];return {boton,sb,bb,reparto:orden,preflop:ordenDesde(asientos,bb)};}
export function primerPostflop(asientos,boton,elegibles){validar(asientos);if(!asientos.includes(boton)||!Array.isArray(elegibles)||new Set(elegibles).size!==elegibles.length||elegibles.some(s=>!asientos.includes(s)))throw Error('Elegibilidad inválida');return elegibles.length>=2?ordenDesde(asientos,boton).find(s=>elegibles.includes(s)):null;}
function mezclar(xs,rng){const a=[...xs];for(let i=a.length-1;i>0;i--){const r=rng();if(!Number.isFinite(r)||r<0||r>=1)throw Error('RNG inválido');const j=Math.floor(r*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function escenarioTurnos(n=5,rng=Math.random){if(!Number.isInteger(n)||n<2||n>7)throw Error('Jugadores inválidos');const asientos=mezclar(ASIENTOS,rng).slice(0,n).sort((a,b)=>a-b);const anterior=mezclar(asientos,rng)[0];return construirTurnos(asientos,anterior,mezclar(BARAJA,rng));}
export function construirTurnos(asientos,anterior,deck=BARAJA){validar(asientos);if(!asientos.includes(anterior))throw Error('Botón anterior inválido');if(deck.length!==52||new Set(deck).size!==52||deck.some(c=>!BARAJA.includes(c)))throw Error('Baraja inválida');const boton=ordenDesde(asientos,anterior)[0];const p=posiciones(asientos,boton);let k=0;const pasos=[];const elegir=(texto,objetivo,explicacion,extra={})=>pasos.push({tipo:'asiento',texto,objetivo,explicacion,...extra});
 elegir('Mueve el botón a la siguiente posición ocupada.',boton,'El botón avanza en sentido horario, saltando los asientos vacíos.',{efecto:'boton'});
 elegir('¿Quién coloca la ciega pequeña (SB)?',p.sb,asientos.length===2?'En heads-up el botón es SB.':'La primera posición ocupada después del botón es SB.',{efecto:'sb'});
 elegir('¿Quién coloca la ciega grande (BB)?',p.bb,'BB es la posición siguiente a SB.',{efecto:'bb'});
 for(let vuelta=1;vuelta<=2;vuelta++)for(const s of p.reparto)elegir(`Vuelta ${vuelta}: entrega la siguiente carta privada.`,s,'Reparto horario desde el primer asiento ocupado después del botón.',{efecto:'privada',carta:deck[k++]});
 elegir('Preflop: ¿quién actúa primero?',p.preflop[0],'La primera posición después de BB inicia preflop.',{efecto:'turno'});
 // Este laboratorio supone que todos siguen en la mano y las apuestas se cierran correctamente.
 for(const [calle,n] of [['Flop',3],['Turn',1],['River',1]]){
 pasos.push({tipo:'accion',texto:`Supón que cerró la ronda de apuestas. Prepara ${calle.toLowerCase()}.`,objetivo:'quemar',explicacion:'Se separa una carta boca abajo antes de cada nueva calle.',efecto:'quemada',carta:deck[k++]});
 pasos.push({tipo:'accion',texto:`Reparte ${calle.toLowerCase()}.`,objetivo:n===3?'flop':'una',explicacion:n===3?'El flop muestra tres comunitarias.':'Se añade una comunitaria.',efecto:'board',cartas:deck.slice(k,k+n)});k+=n;
 elegir(`${calle}: ¿quién actúa primero?`,primerPostflop(asientos,boton,asientos),'Después del flop actúa primero la posición elegible siguiente al botón.',{efecto:'turno'});
 }
 return {asientos:[...asientos],anterior,boton,...p,pasos};}
export function estadoTurnos(caso,indice){const estado={boton:caso.anterior,sb:null,bb:null,privadas:Object.fromEntries(caso.asientos.map(s=>[s,0])),board:[],quemadas:0,turno:null};for(const p of caso.pasos.slice(0,indice)){switch(p.efecto){case 'boton':case 'sb':case 'bb':estado[p.efecto]=p.objetivo;break;case 'privada':estado.privadas[p.objetivo]++;break;case 'quemada':estado.quemadas++;estado.turno=null;break;case 'board':estado.board.push(...p.cartas);break;case 'turno':estado.turno=p.objetivo;break;}}return estado;}
export function accionesDisponibles(apuestaActual,aportado){if(!Number.isSafeInteger(apuestaActual)||!Number.isSafeInteger(aportado)||aportado<0||apuestaActual<aportado)throw Error('Importes inválidos');return apuestaActual===0?['check','bet','fold']:aportado===apuestaActual?['check','raise','fold']:['call','raise','fold'];}
export function escenarioAcciones(rng=Math.random){const tipo=mezclar([0,1,2,3],rng)[0],base=mezclar([25,50,100,150,200,250,500],rng)[0];const [apuesta,aportado]=[[0,0],[base,base],[base*2,base],[base,0]][tipo];return {apuesta,aportado,correctas:accionesDisponibles(apuesta,aportado),faltante:apuesta-aportado};}
