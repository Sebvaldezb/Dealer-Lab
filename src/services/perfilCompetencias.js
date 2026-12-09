'use strict';
const digital=require('./evaluacionPractica.js');
const fisica=require('./evaluacionFisica.js');
const grupos=['Blackjack','Ruleta',"Texas Hold'em","Ultimate Texas Hold'em",'Chipeo','Técnica física'];
const perfiles=[...Object.values(digital.catalogo).map(p=>({tipo:'digital',grupo:p.juego,modo:p.modo,titulo:p.titulo,version:p.version,minimo:p.minimo})),...Object.values(fisica.catalogo).map(p=>({tipo:'fisica',grupo:'Técnica física',modo:p.modo,titulo:p.titulo,version:p.version,minimo:p.minimo}))];
const redondear=x=>Math.round((x+Number.EPSILON)*100)/100;
function nivel(n){if(n===null)return 'Sin evaluar';if(n===100)return 'Dominio de la evaluación';if(n>=90)return 'Avanzado';if(n>=80)return 'Competente';if(n>=60)return 'En desarrollo';return 'Insuficiente';}
const key=(t,m)=>`${t}:${m}`;
function leer(x){if(x==null)return null;try{return typeof x==='string'||Buffer.isBuffer(x)?JSON.parse(x.toString()):x}catch{return null}}
function resultado(r){const x=leer(r.resultado);if(!x||typeof x.calificacion!=='number'||!Number.isFinite(x.calificacion)||x.calificacion<0||x.calificacion>100||typeof x.aprobada!=='boolean')return null;return x;}
function resumen(rowsDigital=[],rowsFisica=[]){
 const map=new Map(perfiles.map(p=>[key(p.tipo,p.modo),{...p,calificados:0,pendientes:0,abandonados:0,cancelados:0,historicos:0,invalidos:0,ultimo:null}]));let noCatalogados=0;
 for(const [tipo,rows] of [['digital',rowsDigital],['fisica',rowsFisica]])for(const r of rows){
  const p=map.get(key(tipo,r.modo));if(!p){noCatalogados++;continue;}if(Number(r.version)!==p.version){p.historicos++;continue;}
  const x=resultado(r);
  if(tipo==='digital'){if(Number(r.cerrada)===0){p.pendientes++;continue;}if(x?.motivo==='abandono'){p.abandonados++;continue;}}
  else {if(r.estado==='cancelada'){p.cancelados++;continue;}if(['en_curso','pendiente'].includes(r.estado)){p.pendientes++;continue;}if(r.estado!=='evaluada'){p.invalidos++;continue;}}
  const fecha=tipo==='digital'?x?.finMs:x?.evaluado_ms;
  if(!x||!Number.isSafeInteger(fecha)||fecha<0||fecha>8640000000000000||!/^\d+$/.test(String(r.id))){p.invalidos++;continue;}
  p.calificados++;
  if(!p.ultimo||fecha>p.ultimo.fechaMs||(fecha===p.ultimo.fechaMs&&BigInt(String(r.id))>BigInt(p.ultimo.id))){p.ultimo={id:String(r.id),fechaMs:fecha,calificacion:x.calificacion,aprobada:x.aprobada,motivo:tipo==='digital'?x.motivo:null,tiempoCumplido:tipo==='fisica'?x.tiempoCumplido??null:null,errores:typeof x.errores==='number'?x.errores:null};}
 }
 const competencias=[...map.values()].map(p=>({...p,estado:p.ultimo?(p.ultimo.aprobada?'aprobada':'no_aprobada'):p.pendientes?'pendiente':'sin_evaluar',nivel:nivel(p.ultimo?.calificacion??null)}));
 function agregar(list){const evaluadas=list.filter(p=>p.ultimo),promedio=evaluadas.length?evaluadas.reduce((s,p)=>s+p.ultimo.calificacion,0)/evaluadas.length:null;return {total:list.length,evaluadas:evaluadas.length,aprobadas:evaluadas.filter(p=>p.ultimo.aprobada).length,noAprobadas:evaluadas.filter(p=>!p.ultimo.aprobada).length,pendientes:list.filter(p=>p.estado==='pendiente').length,sinEvaluar:list.filter(p=>p.estado==='sin_evaluar').length,promedio:promedio===null?null:redondear(promedio),nivel:nivel(promedio),cobertura:redondear(100*evaluadas.length/list.length)};}
 const disciplinas=grupos.map(grupo=>({grupo,...agregar(competencias.filter(p=>p.grupo===grupo))}));
 // Media de perfiles con nota, cada perfil pesa igual. No equivale a certificación.
 const global=agregar(competencias);
 const porNota=(a,b)=>a.ultimo.calificacion-b.ultimo.calificacion||a.titulo.localeCompare(b.titulo,'es');
 const fortalezas=competencias.filter(p=>p.ultimo?.aprobada).sort((a,b)=>porNota(b,a)).slice(0,3).map(p=>({tipo:p.tipo,modo:p.modo,titulo:p.titulo,calificacion:p.ultimo.calificacion}));
 const prioridades=competencias.filter(p=>p.ultimo&&!p.ultimo.aprobada).sort(porNota).slice(0,3).map(p=>({tipo:p.tipo,modo:p.modo,titulo:p.titulo,calificacion:p.ultimo.calificacion}));
 return {version:1,criterio:'Último resultado calificado de cada perfil vigente; promedio de perfiles con nota, ponderación igual.',global,disciplinas,competencias,fortalezas,prioridades,noCatalogados,historicos:competencias.reduce((s,p)=>s+p.historicos,0),invalidos:competencias.reduce((s,p)=>s+p.invalidos,0)};
}
module.exports={resumen,nivel};
