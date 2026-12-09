'use strict';
const {resumen}=require('../services/perfilCompetencias.js');
const q=(c,s,a=[])=>new Promise((ok,no)=>c.query(s,a,(e,r)=>e?no(e):ok(r)));
const tx=(c,m)=>new Promise((ok,no)=>c[m](e=>e?no(e):ok()));
exports.consultar=async(req,res)=>{let c,started=false;try{
 const u=Number(req.usuario?.id_usuario);if(!Number.isSafeInteger(u)||u<1)return res.status(401).json({mensaje:'Sesión inválida.'});
 c=await new Promise((ok,no)=>req.getConnection((e,c)=>e?no(e):ok(c)));await tx(c,'beginTransaction');started=true;
 const [actor]=await q(c,'SELECT rol,activo FROM usuarios WHERE id_usuario=?',[u]);
 if(!actor||actor.rol!=='participante'||Number(actor.activo)!==1){await tx(c,'rollback');started=false;return res.status(403).json({mensaje:'Perfil no disponible para esta cuenta.'});}
 const d=await q(c,"SELECT CAST(id_evaluacion AS CHAR) id,modo,version,cerrada,CAST(JSON_EXTRACT(datos,'$.cierre') AS CHAR CHARACTER SET utf8mb4) resultado FROM evaluacion_practica_intentos WHERE id_usuario=?",[u]);
 const f=await q(c,"SELECT CAST(id_fisica AS CHAR) id,modo,version,estado,CAST(JSON_EXTRACT(datos,'$.resultado') AS CHAR CHARACTER SET utf8mb4) resultado FROM evaluacion_fisica_intentos WHERE id_usuario=?",[u]);
 const data=resumen(d,f);await tx(c,'commit');started=false;return res.status(200).json(data);
 }catch(e){if(started)try{await tx(c,'rollback')}catch{}console.error('Perfil de competencias:',e.message);return res.status(500).json({mensaje:'No fue posible consultar tu perfil de competencias.'});}};
