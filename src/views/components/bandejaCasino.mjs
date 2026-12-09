// Importes en centavos. El alumno elige la acción y construye su propio pago.
export const fichasMesa=Object.freeze([100000,50000,10000,2500,500,100,50]);
export const coloresFichas=Object.freeze(['#574579','#7b43c4','#3168a8','#ac3153','#967128','#626578','#237a70']);
export const vaciarFichas=()=>fichasMesa.map(()=>0);
export function importeFichasMesa(cantidades=[]){return fichasMesa.reduce((s,d,i)=>s+d*(cantidades[i]||0),0);}
export function editarPagoMesa(anterior={},clave,valor,apuesta){
 const r={...anterior,modo:anterior.modo||'fichas'};
 if(clave==='modo'){
  if(!['fichas','teclado'].includes(valor)||valor===r.modo)return r;
  return {...r,modo:valor,neto:'',fichas:vaciarFichas()};
 }
 if(clave==='resultado'){
  if(valor===r.resultado)return r;
  return {...r,resultado:valor,neto:'',fichas:vaciarFichas()};
 }
 if(clave==='neto'&&r.modo==='teclado')return {...r,neto:valor};
 if(r.modo!=='fichas')return r;
 if(clave==='limpiarFichas')return {...r,neto:'',fichas:vaciarFichas()};
 if(clave==='liquidarApuesta'&&['pierde','empate'].includes(r.resultado))return {...r,neto:r.resultado==='pierde'?(-apuesta/100).toFixed(2):'0.00',fichas:vaciarFichas()};
 if(clave==='ficha'&&['gana','natural'].includes(r.resultado)){
  const {indice,delta}=valor||{};
  if(!Number.isInteger(indice)||indice<0||indice>=fichasMesa.length||![-1,1].includes(delta))return r;
  const f=[...(r.fichas||vaciarFichas())];
  if(f[indice]+delta<0||f[indice]+delta>10000)return r;
  f[indice]+=delta;
  return {...r,fichas:f,neto:f.some(Boolean)?(importeFichasMesa(f)/100).toFixed(2):''};
 }
 return r;
}
