// Describe visual transitions without changing the round, deck or wager state.
export function movimientoDecision(evento,antes,despues){
 if(evento?.tipo!=='decision')return null;
 const mano=evento.destino;
 if(evento.accion==='dividir'){
  const segunda=evento.segunda, origen=antes.visibles[mano]||[], a=despues.visibles[mano]||[], b=despues.visibles[segunda]||[];
  const adicional=despues.apuestas[segunda]-antes.apuestas[segunda];
  if(origen.length!==2||a.length!==1||b.length!==1||a[0]!==origen[0]||b[0]!==origen[1]||antes.activas[segunda]||!despues.activas[segunda]||adicional!==antes.apuestas[mano]||despues.apuestas[mano]!==antes.apuestas[mano]||!Number.isSafeInteger(adicional)||adicional<=0)throw Error('Transición split incompatible');
  return {tipo:'split',mano,segunda,posicion:evento.posicion,adicional,destinoFichas:segunda,cartas:[{desde:mano,indiceDesde:0,hacia:mano,indiceHacia:0},{desde:mano,indiceDesde:1,hacia:segunda,indiceHacia:0}]};
 }
 if(evento.accion==='doblar'){
  const adicional=despues.apuestas[mano]-antes.apuestas[mano];
  if(adicional!==antes.apuestas[mano]||!Number.isSafeInteger(adicional)||adicional<=0||antes.visibles[mano]?.length!==2||JSON.stringify(antes.visibles[mano])!==JSON.stringify(despues.visibles[mano]))throw Error('Transición doble incompatible');
  return {tipo:'double',mano,posicion:evento.posicion,adicional,destinoFichas:mano,cartas:[]};
 }
 return null;
}
// FLIP: move from the old screen rectangle to the newly laid-out card.
export function fotogramaDesde(origen,destino){
 if(!origen||!destino||origen.width<=0||origen.height<=0||destino.width<=0||destino.height<=0)return null;
 const x=origen.left+origen.width/2-destino.left-destino.width/2,y=origen.top+origen.height/2-destino.top-destino.height/2;
 if(![x,y].every(Number.isFinite))return null;
 return `translate(${x}px, ${y}px) scale(${origen.width/destino.width}, ${origen.height/destino.height})`;
}
