'use strict';
const {randomUUID,randomBytes}=require('node:crypto');
const bancos={blackjack:require('../data/flashcardsBlackjack.json'),holdem:require('../data/flashcardsHoldem.json')};
function crearControlador(disciplina){
const tarjetas=bancos[disciplina];
const motor=()=>disciplina==='holdem'?import('../services/competenciasHoldem.mjs'):import('../services/competenciasBlackjack.mjs');
const controller={};
const query=(conn,sql,args)=>new Promise((ok,no)=>conn.query(sql,args,(e,r)=>e?no(e):ok(r)));
const connect=req=>new Promise((ok,no)=>req.getConnection((e,c)=>e?no(e):ok(c)));
const parse=x=>typeof x==='string'?JSON.parse(x):Buffer.isBuffer(x)?JSON.parse(x.toString()):x;
const handle=fn=>async(req,res)=>{try{await fn(req,res,await connect(req),await motor());}catch(e){console.error('Competencias:',e.message);res.status(500).json({mensaje:'No fue posible consultar o guardar la evaluación.'});}};
const uid=req=>req.usuario.id_usuario;
const pendiente=(c,u,k)=>query(c,'SELECT id_evaluacion,competencia,version_motor,preguntas FROM evaluaciones_competencias WHERE id_usuario=? AND competencia=? AND fin IS NULL',[u,k]);
const publicar=(r,m)=>({id:r.id_evaluacion,competencia:r.competencia,preguntas:m.publicas(parse(r.preguntas))});
controller.resumen=handle(async(req,res,c,m)=>{
 const [hist,repaso]=await Promise.all([
 query(c,`SELECT competencia,aciertos,total,fin,numero,intentos FROM (SELECT competencia,aciertos,total,fin,ROW_NUMBER() OVER(PARTITION BY competencia ORDER BY fin DESC,id_evaluacion DESC) numero,COUNT(*) OVER(PARTITION BY competencia) intentos FROM evaluaciones_competencias WHERE id_usuario=? AND fin IS NOT NULL AND version_motor=? AND competencia IN (${m.COMPETENCIAS.map(()=>'?').join(',')})) h WHERE numero<=2 ORDER BY competencia,numero`,[uid(req),m.VERSION,...m.COMPETENCIAS.map(x=>x.id)]),
 query(c,'SELECT id_tarjeta,racha FROM repaso_tarjetas WHERE id_usuario=?',[uid(req)])]);
 const ids=new Set(tarjetas.map(t=>t.id));const revisadas=repaso.filter(r=>ids.has(r.id_tarjeta));
 res.json({competencias:m.COMPETENCIAS.map(k=>{const ultimos=hist.filter(r=>r.competencia===k.id);return {...k,ultimos,intentos:Number(ultimos[0]?.intentos||0),estado:m.estadoCompetencia(ultimos)};}),retencion:{total:tarjetas.length,revisadas:revisadas.length,consolidadas:revisadas.filter(r=>Number(r.racha)>=3).length}});
});
controller.iniciar=handle(async(req,res,c,m)=>{
 const k=req.params.competencia,u=uid(req);if(!m.COMPETENCIAS.some(x=>x.id===k))return res.status(400).json({mensaje:'Competencia inválida.'});
 let filas=await pendiente(c,u,k);if(filas.length)return res.json(publicar(filas[0],m));
 const id=randomUUID(),qs=m.generarEvaluacion(k,randomBytes(4).readUInt32LE());
 try{await query(c,'INSERT INTO evaluaciones_competencias(id_evaluacion,id_usuario,competencia,version_motor,preguntas,total) VALUES(?,?,?,?,?,?)',[id,u,k,m.VERSION,JSON.stringify(qs),qs.length]);}
 catch(e){if(e.code!=='ER_DUP_ENTRY')throw e;filas=await pendiente(c,u,k);if(!filas.length)throw e;return res.json(publicar(filas[0],m));}
 res.status(201).json({id,competencia:k,preguntas:m.publicas(qs)});
});
controller.finalizar=handle(async(req,res,c,m)=>{
 const id=req.params.id,u=uid(req);if(!/^[0-9a-f-]{36}$/.test(id))return res.status(400).json({mensaje:'Identificador inválido.'});
 const select=()=>query(c,'SELECT preguntas,resultado,fin,version_motor,competencia FROM evaluaciones_competencias WHERE id_evaluacion=? AND id_usuario=?',[id,u]);
 let [r]=await select();if(!r||!m.COMPETENCIAS.some(x=>x.id===r.competencia))return res.status(404).json({mensaje:'Evaluación no disponible.'});if(r.fin)return res.json(parse(r.resultado));
 if(Number(r.version_motor)!==m.VERSION)return res.status(409).json({mensaje:'Versión de evaluación incompatible.'});
 let resultado;try{resultado=m.corregir(parse(r.preguntas),req.body?.respuestas);}catch(e){return res.status(400).json({mensaje:e.message});}
 const update=await query(c,'UPDATE evaluaciones_competencias SET resultado=?,aciertos=?,fin=CURRENT_TIMESTAMP(6) WHERE id_evaluacion=? AND id_usuario=? AND fin IS NULL',[JSON.stringify(resultado),resultado.aciertos,id,u]);
 if(update.affectedRows===1)return res.json(resultado);
 [r]=await select();if(r?.fin)return res.json(parse(r.resultado));return res.status(409).json({mensaje:'No se pudo cerrar la evaluación. Reintenta.'});
});

return controller;
}
module.exports=crearControlador('blackjack');
module.exports.holdem=crearControlador('holdem');
