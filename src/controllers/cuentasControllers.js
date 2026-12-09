'use strict';
const bcrypt = require('bcrypt');
const error = (status, message) => Object.assign(new Error(message), {status});
const q = (c, sql, args=[]) => new Promise((resolve,reject)=>c.query(sql,args,(e,r)=>e?reject(e):resolve(r)));
const tx = (c, method) => new Promise((resolve,reject)=>c[method](e=>e?reject(e):resolve()));
const fields = (b, allowed) => {
    if (!b || typeof b !== 'object' || Array.isArray(b) || Object.keys(b).some(k=>!allowed.includes(k))) throw error(400,'Campos no permitidos.');
};
function identidad(b) {
    if (typeof b.nombre !== 'string' || !b.nombre.trim() || Array.from(b.nombre.trim()).length>120) throw error(400,'Nombre inválido.');
    if (typeof b.correo !== 'string' || b.correo.trim().length>150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.correo.trim())) throw error(400,'Correo inválido.');
    return [b.nombre.trim(),b.correo.trim().toLowerCase()];
}
function nuevaPassword(p) {
    if (typeof p !== 'string' || p.length<12 || Buffer.byteLength(p,'utf8')>72) throw error(400,'La contraseña nueva debe tener al menos 12 caracteres y como máximo 72 bytes.');
    return p;
}
function actualPassword(p) {
    if (typeof p !== 'string' || !p || Buffer.byteLength(p,'utf8')>72) throw error(400,'Introduce tu contraseña actual.');
    return p;
}
function id(v) {const n=Number(v);if(!Number.isInteger(n)||n<1||n>2147483647)throw error(400,'Identificador inválido.');return n;}
const columns='id_usuario,nombre,correo,rol,activo,version_token,password_hash';
async function lockedActor(req,c,admin) {
    // Serialize administrative writes on the same ordered set of administrators.
    // A locking read revalidates account state after waiting for another transaction.
    const admins=admin?await q(c,`SELECT ${columns} FROM usuarios WHERE rol='administrador' ORDER BY id_usuario FOR UPDATE`):null;
    const actor=admin?admins.find(u=>u.id_usuario===req.usuario.id_usuario):(await q(c,`SELECT ${columns} FROM usuarios WHERE id_usuario=? FOR UPDATE`,[req.usuario.id_usuario]))[0];
    if(!actor || !actor.activo || actor.version_token!==req.versionToken)throw error(401,'Sesión invalidada. Inicia sesión nuevamente.');
    if(admin && actor.rol!=='administrador')throw error(403,'Acceso administrativo requerido.');
    if(!await bcrypt.compare(actualPassword(req.body.password_actual),actor.password_hash))throw error(403,'La contraseña actual es incorrecta.');
    return {actor,admins};
}
async function target(c,admins,i){const a=admins.find(u=>u.id_usuario===i);const u=a||(await q(c,`SELECT ${columns} FROM usuarios WHERE id_usuario=? FOR UPDATE`,[i]))[0];if(!u)throw error(404,'Cuenta no encontrada.');return u;}
function handle(fn,admin=true){return async(req,res)=>{let c,started=false;try{
    if(!req.usuario?.id_usuario)throw error(401,'Sesión requerida.');
    if(admin&&req.usuario.rol!=='administrador')throw error(403,'Acceso administrativo requerido.');
    c=await new Promise((ok,no)=>req.getConnection((e,r)=>e?no(e):ok(r)));
    await tx(c,'beginTransaction');started=true;
    const result=await fn(req,c);
    await tx(c,'commit');started=false;
    return res.status(result.status||200).json(result.data);
}catch(e){if(started)try{await tx(c,'rollback')}catch{}const status=e.status||(e.code==='ER_DUP_ENTRY'?409:['ER_LOCK_DEADLOCK','ER_LOCK_WAIT_TIMEOUT'].includes(e.code)?409:500);if(status===500)console.error('Gestión de cuentas:',e.code||'error');return res.status(status).json({mensaje:e.status?e.message:e.code==='ER_DUP_ENTRY'?'El correo ya está registrado.':status===409?'Operación concurrente. Reintenta.':'No fue posible guardar la cuenta.'});}};}
const success=mensaje=>({data:{mensaje}});
exports.crear=handle(async(req,c)=>{
    fields(req.body,['nombre','correo','rol','password','password_actual']);
    const [nombre,correo]=identidad(req.body),rol=req.body.rol,p=nuevaPassword(req.body.password);
    if(!['administrador','participante'].includes(rol))throw error(400,'Rol inválido.');
    await lockedActor(req,c,true);
    const hash=await bcrypt.hash(p,12);
    const r=await q(c,'INSERT INTO usuarios (nombre,correo,password_hash,rol,activo) VALUES (?,?,?,?,1)',[nombre,correo,hash,rol]);
    return {status:201,data:{mensaje:'Cuenta creada.',id_usuario:r.insertId}};
});
exports.editar=handle(async(req,c)=>{
    fields(req.body,['nombre','correo','password_actual']);const [nombre,correo]=identidad(req.body);const i=id(req.params.id);
    const {admins}=await lockedActor(req,c,true);await target(c,admins,i);
    await q(c,'UPDATE usuarios SET nombre=?,correo=? WHERE id_usuario=?',[nombre,correo,i]);return success('Cuenta actualizada.');
});
exports.estado=handle(async(req,c)=>{
    fields(req.body,['activo','password_actual']);const i=id(req.params.id),active=req.body.activo;if(typeof active!=='boolean')throw error(400,'Estado inválido.');
    const {actor,admins}=await lockedActor(req,c,true);const u=await target(c,admins,i);
    if(!active&&u.id_usuario===actor.id_usuario)throw error(409,'No puedes desactivar tu propia cuenta.');
    if(!active&&u.rol==='administrador'&&u.activo&&admins.filter(a=>a.activo).length<=1)throw error(409,'Debe permanecer al menos un administrador activo.');
    if(Boolean(u.activo)===active)return success('La cuenta ya tiene ese estado.');
    await q(c,'UPDATE usuarios SET activo=?,version_token=version_token+1 WHERE id_usuario=?',[active?1:0,i]);return success(active?'Cuenta reactivada.':'Cuenta desactivada. Se conserva el historial.');
});
exports.restablecer=handle(async(req,c)=>{
    fields(req.body,['password_nueva','password_actual']);const i=id(req.params.id),p=nuevaPassword(req.body.password_nueva);
    const {actor,admins}=await lockedActor(req,c,true);if(i===actor.id_usuario)throw error(409,'Usa Cambiar mi contraseña.');await target(c,admins,i);
    await q(c,'UPDATE usuarios SET password_hash=?,version_token=version_token+1 WHERE id_usuario=?',[await bcrypt.hash(p,12),i]);return success('Contraseña restablecida. Las sesiones anteriores se invalidaron.');
});
exports.cambiar=handle(async(req,c)=>{
    fields(req.body,['password_actual','password_nueva']);const p=nuevaPassword(req.body.password_nueva);const {actor}=await lockedActor(req,c,false);
    if(await bcrypt.compare(p,actor.password_hash))throw error(400,'La contraseña nueva debe ser diferente.');
    await q(c,'UPDATE usuarios SET password_hash=?,version_token=version_token+1 WHERE id_usuario=?',[await bcrypt.hash(p,12),actor.id_usuario]);return success('Contraseña actualizada. Inicia sesión nuevamente.');
},false);
