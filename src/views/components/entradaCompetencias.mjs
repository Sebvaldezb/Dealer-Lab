// La interfaz nunca utiliza la solución para decidir cuándo avanzar.
export const PAUSA_MS=1500;
export const numeroValido=v=>typeof v==='string'&&/^-?\d{1,8}(?:[.,]\d{1,2})?$/.test(v.trim());
export const respuestaValida=(q,v)=>q?.tipo==='opcion'?q.opciones.includes(v):q?.tipo==='numero'&&numeroValido(v);
export function editarNumero(valor,tecla){
 const v=String(valor??'').replace(',','.');
 if(tecla==='borrar')return v.slice(0,-1);
 if(tecla==='limpiar')return '';
 if(tecla==='.'&&v.includes('.'))return v;
 const siguiente=(tecla==='.'&&v===''?'0':v)+tecla;
 return /^\d{0,8}(?:\.\d{0,2})?$/.test(siguiente)?siguiente:v;
}
export function siguientePregunta(preguntas,indice,respuestas){
 if(indice<preguntas.length-1)return {indice:indice+1,revision:false};
 return {indice,revision:true};
}
export function puedeAvanzarAutomatico({abierto,auto,revision,resultado,busy,pendiente,q,actual}){
 return Boolean(abierto&&auto&&!revision&&!resultado&&!busy&&pendiente&&q?.id===pendiente.id&&actual===pendiente.valor&&respuestaValida(q,actual));
}
