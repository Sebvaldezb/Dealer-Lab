const controller = {};
const idValido = v => /^\d+$/.test(String(v)) && Number(v)>0 && Number(v)<=2147483647;
const fallo = (res,err) => { console.error(err.message); return res.status(500).json({mensaje:'No fue posible consultar o guardar el progreso'}); };
const activa = `l.activo=TRUE AND j.activo=TRUE AND (l.id_variante IS NULL OR v.activo=TRUE)`;
const join = `FROM lecciones l INNER JOIN juegos j ON j.id_juego=l.id_juego LEFT JOIN variantes v ON v.id_variante=l.id_variante AND v.id_juego=l.id_juego`;
controller.listarPorJuego = (req,res) => {
    if (!idValido(req.params.idJuego)) return res.status(400).json({mensaje:'Identificador de juego inválido'});
    req.getConnection((err,conn)=>{
        if(err)return fallo(res,err);
        conn.query(`SELECT l.id_leccion,COALESCE(p.estado,'no_iniciada') AS estado,p.ultima_lectura,p.fecha_completada ${join} LEFT JOIN progreso_lecciones p ON p.id_leccion=l.id_leccion AND p.id_usuario=? WHERE l.id_juego=? AND ${activa} ORDER BY l.orden,l.id_leccion`,[req.usuario.id_usuario,Number(req.params.idJuego)],(err,filas)=>{
            if(err)return fallo(res,err);return res.json(filas);
        });
    });
};
controller.guardar = (req,res) => {
    const estado=req.body?.estado;
    if(!idValido(req.params.id)||!['en_progreso','completada'].includes(estado))return res.status(400).json({mensaje:'Lección o estado inválido'});
    const id=Number(req.params.id), usuario=req.usuario.id_usuario;
    req.getConnection((err,conn)=>{
        if(err)return fallo(res,err);
        const sql=`INSERT INTO progreso_lecciones(id_usuario,id_leccion,estado,ultima_lectura,fecha_completada)
            SELECT ?,l.id_leccion,?,CURRENT_TIMESTAMP,IF(?='completada',CURRENT_TIMESTAMP,NULL) ${join} WHERE l.id_leccion=? AND ${activa}
            ON DUPLICATE KEY UPDATE ultima_lectura=CURRENT_TIMESTAMP, fecha_completada=IF(?='completada',COALESCE(progreso_lecciones.fecha_completada,CURRENT_TIMESTAMP),progreso_lecciones.fecha_completada), estado=IF(?='completada','completada',progreso_lecciones.estado)`;
        conn.query(sql,[usuario,estado,estado,id,estado,estado],(err)=>{
            if(err)return fallo(res,err);
            conn.query(`SELECT p.id_leccion,p.estado,p.ultima_lectura,p.fecha_completada ${join} INNER JOIN progreso_lecciones p ON p.id_leccion=l.id_leccion AND p.id_usuario=? WHERE l.id_leccion=? AND ${activa}`,[usuario,id],(err,filas)=>{
                if(err)return fallo(res,err);if(!filas.length)return res.status(404).json({mensaje:'Lección no disponible'});return res.json(filas[0]);
            });
        });
    });
};
module.exports=controller;
