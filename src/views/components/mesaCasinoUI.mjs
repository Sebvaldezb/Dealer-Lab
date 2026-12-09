// Presentación de liquidación: no modifica el generador ni las reglas del juego.
export const resultados = {gana:'Pagar 1:1',natural:'Pagar natural',empate:'Empate (Push)',pierde:'Retirar apuesta'};
export function agruparPosiciones(manos) {
  const grupos = new Map();
  for (const mano of manos) {
    const id = String(mano.id).replace(/[AB]$/, '');
    if (!grupos.has(id)) grupos.set(id, {id, manos:[]});
    grupos.get(id).manos.push(mano);
  }
  return [...grupos.values()];
}
export function coordenadasPosicion(indice,total) {
  // Arco visto desde arriba. En mesa de una sola posición, centrar.
  const t = total===1 ? 0 : -1 + 2*indice/(total-1);
  return {x:50+41*t,y:70-16*t*t};
}
export function leerCentavos(texto) {
  const v=String(texto??'').trim();
  if(!/^-?\d+(?:\.\d{1,2})?$/.test(v)) return null;
  const negativo=v.startsWith('-'), [entero,fraccion='']=v.replace(/^-/,'').split('.');
  const n=Number(entero)*100+Number(fraccion.padEnd(2,'0'));
  return Number.isSafeInteger(n) ? (negativo?-n:n) : null;
}
export function esRespuestaValida(r) {return Object.hasOwn(resultados,r?.resultado??'') && leerCentavos(r?.neto)!==null;}
export function acierta(r,s) {return esRespuestaValida(r) && r.resultado===s.resultado && leerCentavos(r.neto)===s.neto;}
export function siguientePendiente(manos,confirmadas,actual) {
  const i=manos.findIndex(m=>m.id===actual);
  for(let k=1;k<=manos.length;k++){const m=manos[(i+k+manos.length)%manos.length];if(!confirmadas[m.id])return m.id;}
  return actual;
}
export function teclaImporte(valor, tecla) {
  const v=String(valor??'');
  if(tecla==='⌫')return v.slice(0,-1);
  if(tecla==='−')return v.startsWith('-')?v.slice(1):'-'+v;
  if(tecla==='.')return v.includes('.')?v:(v===''?'0.':v==='-'?'-0.':v+'.');
  if(!/^\d$/.test(tecla)||v.length>=13||(/\.\d{2}$/.test(v)))return v;
  return v+tecla;
}

// Orden profesional desde la perspectiva del dealer. Dentro de una posición,
// se conserva el orden de las manos del escenario (A antes de B).
export function ordenLiquidacion(manos){
 return [...agruparPosiciones(manos)].reverse().flatMap(g=>g.manos);
}
export function pendienteLiquidacion(manos,confirmadas={}){
 return ordenLiquidacion(manos).find(m=>!confirmadas[m.id])?.id??null;
}
