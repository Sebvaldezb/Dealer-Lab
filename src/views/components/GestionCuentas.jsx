import React,{useEffect,useRef,useState} from 'react';
import {solicitar} from '../services/api.js';
import './entrenamiento-practico.css';
import './rendimiento-integral.css';
import './administracion-integral.css';
import './catalogo-admin.css';
import './gestion-cuentas.css';
const rolLabel=r=>r==='administrador'?'Administrador':'Participante';
const titles={crear:'Crear cuenta',editar:'Editar cuenta',estado:'Cambiar estado',restablecer:'Restablecer contraseña',propia:'Cambiar mi contraseña'};
export function DialogoCuenta({modo,cuenta,token,onClose,onSaved}){
    const dialog=useRef(null),pending=useRef(false);
    const [form,F]=useState({nombre:cuenta?.nombre||'',correo:cuenta?.correo||'',rol:cuenta?.rol||'participante',password:'',confirmacion:'',actual:''});
    const [busy,B]=useState(false),[error,E]=useState('');
    const set=(k,v)=>F(f=>({...f,[k]:v}));
    const pideNueva=['crear','restablecer','propia'].includes(modo),identidad=['crear','editar'].includes(modo);
    useEffect(()=>{if(dialog.current&&!dialog.current.open)dialog.current.showModal()},[]);
    async function save(e){e.preventDefault();if(pending.current)return;E('');
        if(pideNueva&&form.password!==form.confirmacion){E('Las contraseñas nuevas no coinciden.');return;}
        if(pideNueva&&(form.password.length<12||new TextEncoder().encode(form.password).length>72)){E('Usa al menos 12 caracteres y como máximo 72 bytes.');return;}
        pending.current=true;B(true);
        try{let path='/cuentas',method='POST',body={password_actual:form.actual};
            if(modo==='crear')body={...body,nombre:form.nombre,correo:form.correo,rol:form.rol,password:form.password};
            if(modo==='editar'){path+='/'+cuenta.id_usuario;method='PUT';body={...body,nombre:form.nombre,correo:form.correo};}
            if(modo==='estado'){path+='/'+cuenta.id_usuario+'/estado';method='PATCH';body={...body,activo:!cuenta.activo};}
            if(modo==='restablecer'){path+='/'+cuenta.id_usuario+'/password';method='PATCH';body={...body,password_nueva:form.password};}
            if(modo==='propia'){path+='/mi-password';body={...body,password_nueva:form.password};}
            const r=await solicitar(path,{token,method,body});onSaved(r.mensaje);
        }catch(err){E(err.message);set('actual','');}finally{pending.current=false;B(false);}
    }
    return <dialog ref={dialog} className="dl121-dialog dl09-root" aria-labelledby="dl131-title" onCancel={e=>{e.preventDefault();if(!pending.current)onClose();}}><form className="dl121-form" onSubmit={save}>
        <header><p className="dl09-eyebrow">SEGURIDAD · CUENTAS</p><h2 id="dl131-title">{titles[modo]}</h2>{cuenta&&<p>{cuenta.nombre} · {rolLabel(cuenta.rol)}</p>}</header>
        {modo==='estado'&&<p className="dl09-notice">{cuenta.activo?'Se desactivará el acceso y se invalidarán las sesiones de esta cuenta. Su historial permanece intacto.':'La cuenta recuperará el acceso con su contraseña actual.'}</p>}
        {modo==='restablecer'&&<p className="dl09-notice">La contraseña anterior dejará de funcionar. Comunica la nueva contraseña de forma privada; las sesiones anteriores se invalidarán.</p>}
        {modo==='propia'&&<p className="dl09-notice">Después de guardar deberás iniciar sesión de nuevo. Termina o guarda antes cualquier actividad en curso.</p>}
        <fieldset className="dl121-fields" disabled={busy}>
            {identidad&&<><label>Nombre completo<input value={form.nombre} onChange={e=>set('nombre',e.target.value)} maxLength={120} required autoComplete="off"/></label><label>Correo electrónico<input type="email" value={form.correo} onChange={e=>set('correo',e.target.value)} maxLength={150} required autoComplete="off"/></label></>}
            {modo==='crear'&&<label className="dl121-wide">Rol<select value={form.rol} onChange={e=>set('rol',e.target.value)}><option value="participante">Participante</option><option value="administrador">Administrador</option></select></label>}
            {pideNueva&&<><label>{modo==='crear'?'Contraseña inicial':'Contraseña nueva'}<input type="password" value={form.password} onChange={e=>set('password',e.target.value)} minLength={12} maxLength={72} required autoComplete="new-password"/></label><label>Confirmar contraseña nueva<input type="password" value={form.confirmacion} onChange={e=>set('confirmacion',e.target.value)} required autoComplete="new-password"/></label></>}
            <label className="dl121-wide">{modo==='propia'?'Tu contraseña actual':'Confirma tu contraseña de administrador'}<input type="password" value={form.actual} onChange={e=>set('actual',e.target.value)} required autoComplete="current-password"/></label>
        </fieldset>
        {error&&<p role="alert" className="dl09-notice dl09-error">{error}</p>}
        <footer><button type="button" className="dl09-secondary" disabled={busy} onClick={onClose}>Cancelar</button><button type="submit" className="dl09-primary" disabled={busy}>{busy?'Guardando…':modo==='estado'?(cuenta.activo?'Desactivar':'Reactivar'):'Guardar'}</button></footer>
    </form></dialog>;
}
export default function GestionCuentas({token,usuario}){
    const [rows,R]=useState([]),[search,S]=useState(''),[rol,RL]=useState('todos'),[estado,ST]=useState('todos'),[page,P]=useState(1),[rev,V]=useState(0),[loading,L]=useState(true),[error,E]=useState(''),[message,M]=useState(''),[dialog,D]=useState(null);
    useEffect(()=>{const abort=new AbortController();L(true);E('');solicitar('/usuarios/listar',{token,signal:abort.signal}).then(r=>{if(!abort.signal.aborted)R(r)}).catch(e=>{if(!abort.signal.aborted)E(e.message)}).finally(()=>{if(!abort.signal.aborted)L(false)});return()=>abort.abort()},[token,rev]);
    const filtered=rows.filter(r=>(rol==='todos'||r.rol===rol)&&(estado==='todos'||Boolean(r.activo)===(estado==='activos'))&&[r.nombre,r.correo,String(r.id_usuario)].some(x=>x.toLowerCase().includes(search.trim().toLowerCase())));
    const pages=Math.max(1,Math.ceil(filtered.length/25)),current=Math.min(page,pages);
    const open=(modo,cuenta)=>{M('');D({modo,cuenta});};
    return <section className="dl131-root dl121-root dl09-root">
        <header className="dl131-head"><div><p className="dl09-eyebrow">ADMINISTRACIÓN · USUARIOS</p><h1>Gestión de cuentas</h1><p>Administra participantes y administradores sin eliminar sus historiales.</p></div><button className="dl09-primary" onClick={()=>open('crear')}>+ Nueva cuenta</button></header>
        <div className="dl131-panel"><div className="dl131-filtros"><label>Buscar por nombre, correo o ID<input type="search" value={search} onChange={e=>{S(e.target.value);P(1)}} placeholder="Buscar cuenta…"/></label><label>Rol<select value={rol} onChange={e=>{RL(e.target.value);P(1)}}><option value="todos">Todos</option><option value="administrador">Administradores</option><option value="participante">Participantes</option></select></label><label>Estado<select value={estado} onChange={e=>{ST(e.target.value);P(1)}}><option value="todos">Todos</option><option value="activos">Activos</option><option value="inactivos">Inactivos</option></select></label><button className="dl09-secondary" disabled={loading} onClick={()=>V(x=>x+1)}>Actualizar</button></div>
        {message&&<p role="status" className="dl121-ok">{message}</p>}{error&&<p role="alert" className="dl09-notice dl09-error">{error}</p>}{loading?<p role="status">Consultando cuentas…</p>:!error&&<><p>{filtered.length} cuentas encontradas</p><div className="dl131-scroll"><table><thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{filtered.slice((current-1)*25,current*25).map(r=>{const own=r.id_usuario===usuario.id_usuario;return <tr key={r.id_usuario}><td><strong>{r.nombre}</strong>{own&&' (tú)'}<small>{r.correo} · #{r.id_usuario}</small></td><td>{rolLabel(r.rol)}</td><td>{r.activo?'Activo':'Inactivo'}</td><td><div className="dl121-actions"><button className="dl09-secondary" onClick={()=>open('editar',r)}>Editar</button>{!own&&<><button className="dl09-secondary" onClick={()=>open('restablecer',r)}>Restablecer contraseña</button><button className="dl09-secondary" onClick={()=>open('estado',r)}>{r.activo?'Desactivar':'Reactivar'}</button></>}</div></td></tr>})}</tbody></table></div>{!filtered.length&&<p>No hay cuentas con esos filtros.</p>}<div className="dl11-pages"><button className="dl09-secondary" disabled={current===1} onClick={()=>P(current-1)}>Anterior</button><span>Página {current} de {pages}</span><button className="dl09-secondary" disabled={current>=pages} onClick={()=>P(current+1)}>Siguiente</button></div></>}</div>
        {dialog&&<DialogoCuenta {...dialog} token={token} onClose={()=>D(null)} onSaved={msg=>{D(null);M(msg);V(x=>x+1)}}/>}
    </section>;
}
