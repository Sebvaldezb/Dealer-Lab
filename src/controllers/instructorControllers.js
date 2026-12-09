'use strict';
const disciplinas={
 blackjack:{juego:'Blackjack',tarjetas:require('../data/flashcardsBlackjack.json'),motor:()=>import('../services/competenciasBlackjack.mjs')},
 holdem:{juego:"Texas Hold'em",tarjetas:require('../data/flashcardsHoldem.json'),motor:()=>import('../services/competenciasHoldem.mjs')}
};
const adaptativo=()=>import('../views/components/aprendizajeAdaptativo.mjs');
const query=(conn,sql,args=[])=>new Promise((ok,no)=>conn.query(sql,args,(err,rows)=>err?no(err):ok(rows)));
const connect=req=>new Promise((ok,no)=>req.getConnection((err,c)=>err?no(err):ok(c)));
const idValido=v=>typeof v==='string'&&/^\d{1,10}$/.test(v)&&Number(v)>0&&Number(v)<=2147483647;
const uuidValido=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const handle=fn=>async(req,res)=>{
 // Defensa adicional: la ruta también aplica autenticación y autorización.
 if(!req.usuario)return res.status(401).json({mensaje:'Autenticación requerida.'});
 if(req.usuario.rol!=='administrador')return res.status(403).json({mensaje:'Acceso exclusivo para administración.'});
 res.set('Cache-Control','no-store');
 try{await fn(req,res,await connect(req));}catch(e){console.error('Instructor:',e.message);return res.status(500).json({mensaje:'No fue posible consultar las evidencias académicas.'});}
};
const participante=(c,id)=>query(c,"SELECT id_usuario,nombre,activo FROM usuarios WHERE id_usuario=? AND rol='participante'",[id]);
const leccionesSQL=`SELECT l.id_leccion,l.titulo,l.orden,COALESCE(p.estado,'no_iniciada') estado FROM lecciones l INNER JOIN juegos j ON j.id_juego=l.id_juego LEFT JOIN variantes v ON v.id_variante=l.id_variante AND v.id_juego=l.id_juego LEFT JOIN progreso_lecciones p ON p.id_leccion=l.id_leccion AND p.id_usuario=? WHERE j.nombre=? AND j.activo=TRUE AND l.activo=TRUE AND (l.id_variante IS NULL OR v.activo=TRUE) ORDER BY l.orden,l.id_leccion`;
const marcadores=ids=>ids.map(()=>'?').join(',');
const historialSQL=ids=>`SELECT id_evaluacion,competencia,version_motor,aciertos,total,fin FROM evaluaciones_competencias WHERE id_usuario=? AND fin IS NOT NULL AND competencia IN (${marcadores(ids)}) ORDER BY fin DESC,id_evaluacion DESC LIMIT 20`;
exports.listar=handle(async(req,res,c)=>{
 const {buscar='',estado='activos',pagina='1'}=req.query||{};
 if(typeof buscar!=='string'||buscar.length>100||!['activos','inactivos','todos'].includes(estado)||typeof pagina!=='string'||!/^\d{1,5}$/.test(pagina)||Number(pagina)<1||Number(pagina)>10000)return res.status(400).json({mensaje:'Filtros inválidos.'});
 const p=Number(pagina),filtro=estado==='todos'?'':` AND activo=${estado==='activos'?1:0}`;
 // LOCATE evita que los caracteres % y _ del usuario funcionen como comodines.
 const filas=await query(c,`SELECT id_usuario,nombre,activo FROM usuarios WHERE rol='participante'${filtro} AND LOCATE(?,nombre)>0 ORDER BY nombre,id_usuario LIMIT 26 OFFSET ?`,[buscar.trim(),(p-1)*25]);
 res.json({participantes:filas.slice(0,25),pagina:p,hayMas:filas.length>25});
});
const crearPerfil=disciplina=>handle(async(req,res,c)=>{
 const {juego,tarjetas,motor}=disciplinas[disciplina];
 const ids=new Set(tarjetas.map(t=>t.id));
 if(!idValido(req.params.id))return res.status(400).json({mensaje:'Participante inválido.'});
 const id=Number(req.params.id),[u]=await participante(c,id);if(!u)return res.status(404).json({mensaje:'Participante no encontrado.'});
 const [m,a]=await Promise.all([motor(),adaptativo()]);
 const competenciasIds=m.COMPETENCIAS.map(k=>k.id);
 const [lecciones,estados,hist,recientes]=await Promise.all([
 query(c,leccionesSQL,[id,juego]),
 query(c,`SELECT id_tarjeta,racha,total_repasos,errores,TIMESTAMPDIFF(SECOND,'1970-01-01 00:00:00',proxima_revision)*1000 AS proxima_ms FROM repaso_tarjetas WHERE id_usuario=?`,[id]),
 query(c,`SELECT competencia,aciertos,total,fin,numero,intentos FROM (SELECT competencia,aciertos,total,fin,ROW_NUMBER() OVER(PARTITION BY competencia ORDER BY fin DESC,id_evaluacion DESC) numero,COUNT(*) OVER(PARTITION BY competencia) intentos FROM evaluaciones_competencias WHERE id_usuario=? AND fin IS NOT NULL AND version_motor=? AND competencia IN (${marcadores(competenciasIds)})) h WHERE numero<=2 ORDER BY competencia,numero`,[id,m.VERSION,...competenciasIds]),
 query(c,historialSQL(competenciasIds),[id,...competenciasIds])]);
 const competencias=m.COMPETENCIAS.map(k=>{const ultimos=hist.filter(x=>x.competencia===k.id);return {...k,ultimos,intentos:Number(ultimos[0]?.intentos||0),estado:m.estadoCompetencia(ultimos)};});
 const validos=estados.filter(s=>ids.has(s.id_tarjeta));
 const progreso=Object.fromEntries(lecciones.map(l=>[String(l.id_leccion),{estado:l.estado}]));
 const ruta=a.construirRuta({disciplina,lecciones,progreso,competencias,repaso:{tarjetas,estados:validos,ahora_ms:Date.now()}});
 // No devolvemos tarjetas completas ni respuestas de evaluaciones pendientes.
 res.json({disciplina,participante:u,lectura:ruta.lectura,retencion:{...ruta.retencion,revisadas:validos.length},dominio:ruta.dominio,competencias,prioridad:ruta.foco?{nombre:ruta.foco.nombre,estado:ruta.foco.estado,nota:ruta.foco.nota}:null,recomendaciones:ruta.acciones.map(({tipo,titulo,motivo})=>({tipo,titulo,motivo})),lecciones,recientes:recientes.filter(r=>competenciasIds.includes(r.competencia)),versionMotor:m.VERSION});
});
const crearEvaluacion=disciplina=>handle(async(req,res,c)=>{
 const m=await disciplinas[disciplina].motor();
 const competenciasIds=m.COMPETENCIAS.map(k=>k.id);
 const {id,evaluacion}=req.params;if(!idValido(id)||!uuidValido(evaluacion))return res.status(400).json({mensaje:'Identificador inválido.'});
 const [u]=await participante(c,Number(id));if(!u)return res.status(404).json({mensaje:'Evaluación no disponible.'});
 const [r]=await query(c,`SELECT id_evaluacion,competencia,version_motor,aciertos,total,fin,resultado FROM evaluaciones_competencias WHERE id_usuario=? AND id_evaluacion=? AND fin IS NOT NULL AND competencia IN (${marcadores(competenciasIds)})`,[Number(id),evaluacion,...competenciasIds]);
 if(!r||!r.resultado||!competenciasIds.includes(r.competencia))return res.status(404).json({mensaje:'Evaluación finalizada no disponible.'});
 const resultado=Buffer.isBuffer(r.resultado)?JSON.parse(r.resultado.toString()):typeof r.resultado==='string'?JSON.parse(r.resultado):r.resultado;
 if(!Array.isArray(resultado?.detalle))throw Error('Resultado incompatible');
 const {detalle}=resultado;
 res.json({disciplina,id_evaluacion:r.id_evaluacion,competencia:r.competencia,version_motor:r.version_motor,aciertos:r.aciertos,total:r.total,fin:r.fin,detalle:detalle.map(({id,pregunta,cartas,dealer,comunitarias,rival,respuesta,answer,correcta,explicacion})=>({id,pregunta,cartas,dealer,comunitarias,rival,respuesta,answer,correcta,explicacion}))});
});

exports.perfil=crearPerfil('blackjack');
exports.evaluacion=crearEvaluacion('blackjack');
exports.perfilHoldem=crearPerfil('holdem');
exports.evaluacionHoldem=crearEvaluacion('holdem');
