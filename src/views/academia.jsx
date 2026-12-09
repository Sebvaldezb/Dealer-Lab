import React, { useEffect, useLayoutEffect, useState, lazy, Suspense } from 'react';
import { Link, useParams, useSearchParams, useLocation, useNavigationType } from 'react-router-dom';
import { GraduationCap, BookOpen, Layers, ArrowRight, ArrowLeft, CircleAlert, RefreshCw, ListChecks, ChevronDown, Calculator, ChartColumn, Table2, Target } from 'lucide-react';
import { useAuth } from './context/AuthContext.jsx';
import { agruparBlackjack, laboratoriosDisponibles } from './components/capitulosBlackjack.mjs';
import { listarProgreso } from './services/progresoAcademico.js';
import LaboratorioHoldem from './components/LaboratorioHoldem.jsx';
import LaboratorioTurnosHoldem from './components/LaboratorioTurnosHoldem.jsx';
import LaboratorioApuestasHoldem from './components/LaboratorioApuestasHoldem.jsx';
import LaboratorioBotesHoldem from './components/LaboratorioBotesHoldem.jsx';
import LaboratorioIncidenciasHoldem from './components/LaboratorioIncidenciasHoldem.jsx';
import SimulacionEducativaBlackjack from './components/SimulacionEducativaBlackjack.jsx';
import RepasoInteligenteBlackjack from './components/RepasoInteligenteBlackjack.jsx';
import CompetenciasBlackjack from './components/CompetenciasBlackjack.jsx';
import AprendizajeAdaptativoBlackjack from './components/AprendizajeAdaptativoBlackjack.jsx';
import { filtrarLecciones, mapaProgreso, avance, etiquetaEstado } from './components/rutaAcademica.mjs';
import { listarJuegos, listarVariantes, listarLecciones } from './services/api.js';
import { ModulosSkeleton } from './components/LoadingSkeleton.jsx';
import fondoCasino from './assets/casino/hero-casino.webp';
import blackjack from './assets/casino/blackjack.webp';
import poker from './assets/casino/texas-holdem.webp';
import ultimateHoldem from './assets/casino/ultimate-holdem.webp';
import ruleta from './assets/casino/ruleta.webp';
import chipeo from './assets/casino/chipeo.webp';
import manejoCartas from './assets/casino/manejo-cartas.webp';
const SimuladorRondaHoldem = lazy(() => import('./components/SimuladorRondaHoldem.jsx'));

// Recursos visuales de los modulos, no datos educativos ficticios.
const recursos = {
    'Blackjack': { imagen: blackjack, categoria: 'Pagos y reglas' },
    "Texas Hold'em": { imagen: poker, categoria: 'Manos y botes' },
    "Ultimate Texas Hold'em": { imagen: ultimateHoldem, categoria: 'Apuestas y pagos' },
    'Ruleta': { imagen: ruleta, categoria: 'Cálculo de pagos' },
    'Chipeo': { imagen: chipeo, categoria: 'Habilidad física' },
    'Manejo de cartas': { imagen: manejoCartas, categoria: 'Técnica de mesa' }
};
const panel = 'rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-card';
const boton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-colors';
const principal = `${boton} bg-linear-to-r from-primary to-[#6528B5] text-white hover:brightness-110`;
const secundario = `${boton} border border-line bg-white text-ink hover:bg-canvas`;

function recursoDe(nombre) {
    return Object.hasOwn(recursos, nombre) ? recursos[nombre] : null;
}

function textoCantidad(n, singular, plural) {
    return `${n} ${n === 1 ? singular : plural}`;
}

function Ilustracion({ nombre, className = '' }) {
    const recurso = recursoDe(nombre);
    return (
        <div aria-hidden="true" className={`relative isolate flex items-center justify-center overflow-hidden bg-[#18142C] ${className}`}>
            <div className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 55% 40%, #4B287C 0%, #211630 58%, #18142C 100%)' }} />
            {recurso?.imagen ? <img src={recurso.imagen} alt="" width="1448" height="1086" className="h-full w-full max-w-[420px] object-contain py-1 select-none motion-safe:transition-transform motion-safe:group-hover:scale-[1.035]" draggable={false} loading="lazy" /> : <BookOpen size={56} className="text-accent" />}
        </div>
    );
}

function TarjetaAcademia({ juego, variantes, lecciones }) {
    return (
        <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card motion-safe:transition-shadow hover:shadow-panel">
            <Ilustracion nombre={juego.nombre} className="h-36 sm:h-44 xl:h-48 px-3" />
            <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary">{recursoDe(juego.nombre)?.categoria || 'Formación profesional'}</p>
                <h3 className="mt-1 text-lg font-bold tracking-tight text-ink break-words">{juego.nombre}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted flex-1 break-words">{juego.descripcion || 'Consulta el contenido educativo de esta disciplina.'}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-muted">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1.5"><Layers size={15} aria-hidden="true" />{variantes ? textoCantidad(variantes, 'variante', 'variantes') : 'Contenido general'}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-canvas px-2.5 py-1.5"><BookOpen size={15} aria-hidden="true" />{textoCantidad(lecciones, 'lección', 'lecciones')}</span>
                </div>
                <Link to={`/academia/${encodeURIComponent(juego.id_juego)}`} className={`${principal} mt-4 w-full`} aria-label={`Explorar academia de ${juego.nombre}`}>
                    Explorar disciplina <ArrowRight size={17} aria-hidden="true" />
                </Link>
            </div>
        </article>
    );
}

function EstadoVacio({ titulo, mensaje }) {
    return (
        <div className={`${panel} flex flex-col items-center text-center py-10`}>
            <div className="grid size-14 place-items-center rounded-2xl bg-primary-light text-primary"><BookOpen size={28} aria-hidden="true" /></div>
            <h2 className="mt-4 text-lg font-bold text-ink">{titulo}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{mensaje}</p>
        </div>
    );
}

// Una modalidad especifica incluye las lecciones generales del mismo juego.
function BibliotecaLecciones({ juego, variantes, lecciones }) {
    const {token,usuario}=useAuth();
    const location=useLocation();
    const navigationType=useNavigationType();
    const [progreso,setProgreso]=useState(null);
    const [errorProgreso,setErrorProgreso]=useState('');
    const [recarga,setRecarga]=useState(0);
    const [revisionAdaptativa,setRevisionAdaptativa]=useState(0);
    const [solicitudAdaptativa,setSolicitudAdaptativa]=useState(null);
    const clave=`dealerlab:biblioteca:${usuario?.id_usuario}:${juego.id_juego}:${location.search}`;
    useEffect(()=>{let vivo=true;setProgreso(null);setErrorProgreso('');listarProgreso(juego.id_juego,token).then(filas=>{if(vivo)setProgreso(mapaProgreso(filas));}).catch(()=>{if(vivo)setErrorProgreso('No fue posible recuperar el progreso académico.');});return()=>{vivo=false;};},[juego.id_juego,token,recarga]);
    useLayoutEffect(()=>{
        if(!progreso&&!errorProgreso)return;
        let guardado=null;try{guardado=JSON.parse(sessionStorage.getItem(clave)||'null');}catch{}
        const objetivo=location.state?.foco || (navigationType==='POP' ? guardado?.id : null);
        if(!objetivo)return;
        // Volver al mismo punto si existe; si avanzó a otra lección, centrar esa nueva fila.
        const a=requestAnimationFrame(()=>{const fila=document.getElementById(`leccion-${objetivo}`);if(!fila)return;const capitulo=fila.closest('details');if(capitulo)capitulo.open=true;if(guardado?.id===objetivo&&Number.isFinite(guardado.offset))window.scrollBy(0,fila.getBoundingClientRect().top-guardado.offset);else fila.scrollIntoView({block:'center'});});
        return()=>cancelAnimationFrame(a);
    },[clave,location.state,navigationType,progreso,errorProgreso]);
    function recordar(id){try{const top=document.getElementById(`leccion-${id}`)?.getBoundingClientRect().top;sessionStorage.setItem(clave,JSON.stringify({id:String(id),offset:Number.isFinite(top)&&top>=0&&top<window.innerHeight?top:null}));}catch{}}

    const [parametros, setParametros] = useSearchParams();
    const modalidadSolicitada = parametros.get('modalidad') || 'todas';
    const modalidad = ['todas', 'general', ...variantes.map(v => String(v.id_variante))].includes(modalidadSolicitada) ? modalidadSolicitada : 'todas';
    const tipoSolicitado = parametros.get('tipo') || 'todos';
    const tipo = ['todos', 'teoria', 'procedimiento'].includes(tipoSolicitado) ? tipoSolicitado : 'todos';
    const visibles = filtrarLecciones(lecciones, modalidad, tipo);
    const cambiarFiltro = (nombre, valor) => {
        const nuevos = new URLSearchParams(parametros);
        if (valor === 'todas' || valor === 'todos') nuevos.delete(nombre);
        else nuevos.set(nombre, valor);
        setParametros(nuevos, { replace: true, preventScrollReset: true });
    };
    const limpiar = () => {
        const nuevos = new URLSearchParams(parametros);
        nuevos.delete('modalidad');
        nuevos.delete('tipo');
        setParametros(nuevos, { replace: true, preventScrollReset: true });
    };
    const consulta = parametros.toString();
    const a=progreso?avance(lecciones,progreso):null;
    const f=progreso?avance(visibles,progreso):null;
    const pendientes=visibles.filter(l=>progreso?.[l.id_leccion]?.estado!=='completada');
    const continuar=pendientes.filter(l=>progreso?.[l.id_leccion]?.estado==='en_progreso').sort((x,y)=>String(progreso[y.id_leccion].ultima_lectura).localeCompare(String(progreso[x.id_leccion].ultima_lectura)))[0] || pendientes[0];
    const ruta=l=>({pathname:`/academia/${encodeURIComponent(juego.id_juego)}/leccion/${encodeURIComponent(l.id_leccion)}`,search:consulta?`?${consulta}`:''});
    const esBlackjack=juego.nombre==='Blackjack';
    const grupos=esBlackjack?agruparBlackjack(visibles):[];
    const labs=esBlackjack?laboratoriosDisponibles(lecciones):[];
    function rutaLab(lab){
        const p=new URLSearchParams(parametros);
        if(!visibles.some(l=>String(l.id_leccion)===String(lab.leccion.id_leccion))){p.delete('modalidad');p.delete('tipo');}
        p.set('laboratorio',lab.id);
        return {...ruta(lab.leccion),search:`?${p.toString()}`};
    }
    const fila=(l,i)=>{
        const Icono=l.tipo==='procedimiento'?ListChecks:BookOpen;
        return <li key={l.id_leccion} id={`leccion-${l.id_leccion}`} className="scroll-mt-24">
            <Link to={ruta(l)} onClick={()=>recordar(l.id_leccion)} className="group flex min-h-16 flex-wrap items-center gap-3 rounded-xl border border-line p-3 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-colors hover:border-primary/40 hover:bg-canvas sm:flex-nowrap sm:p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-light text-primary"><Icono size={21} aria-hidden="true"/></span>
                <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-primary">{l.tipo==='teoria'?'Teoría':'Procedimiento'} · Lección {i+1} de {visibles.length}</span><span className="mt-1 block font-semibold break-words">{l.titulo}</span><span className="mt-1 block text-xs text-muted break-words">{l.variante||'Contenido general'} · Versión {l.version}</span>{progreso&&<span className={`mt-2 inline-block rounded-md px-2 py-1 text-xs font-semibold ${progreso[l.id_leccion]?.estado==='completada'?'bg-primary-light text-primary':'bg-canvas text-ink'}`}>{progreso[l.id_leccion]?.estado==='completada'?'✓ ':''}{etiquetaEstado(progreso[l.id_leccion])}</span>}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">{progreso?.[l.id_leccion]?.estado==='en_progreso'?'Continuar':progreso?.[l.id_leccion]?.estado==='completada'?'Repasar':'Leer'} <ArrowRight size={17} aria-hidden="true"/></span>
            </Link>
        </li>;
    };
    return (
        <section className={panel} aria-labelledby="titulo-contenido">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-light text-primary"><BookOpen size={22} aria-hidden="true" /></div>
                    <div><h2 id="titulo-contenido" className="text-xl font-bold tracking-tight text-ink">Biblioteca de lecciones</h2><p className="mt-1 text-sm text-muted">Explora la teoría y los procedimientos de esta disciplina.</p></div>
                </div>
                <span role="status" className="rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">{visibles.length} de {lecciones.length} lecciones</span>
            </header>
            <div className="mt-5 rounded-2xl bg-[#18142C] p-5 text-white sm:p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-purple-200">Tu avance académico</p>
                {a?<><div className="mt-2 flex flex-wrap items-end justify-between gap-3"><p className="text-3xl font-extrabold">{a.porcentaje}%</p><p className="text-sm text-purple-100">{a.hechas} de {a.total} lecciones completadas</p></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Avance de la disciplina" aria-valuenow={a.porcentaje} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-accent" style={{width:`${a.porcentaje}%`}}/></div><p className="mt-3 text-xs text-purple-100">Vista filtrada: {f.hechas} de {f.total} completadas.</p>{continuar&&<Link to={ruta(continuar)} onClick={()=>recordar(continuar.id_leccion)} className={`${principal} mt-4`}>Continuar aprendizaje <ArrowRight size={17}/></Link>}</>:<p className="mt-2 text-sm text-purple-100">{errorProgreso||'Cargando progreso...'}</p>}
                {errorProgreso&&<button type="button" className={`${secundario} mt-3`} onClick={()=>setRecarga(n=>n+1)}>Reintentar progreso</button>}
            </div>
            {esBlackjack && <AprendizajeAdaptativoBlackjack key={`adaptativa:${usuario?.id_usuario}:${juego.id_juego}`} token={token} lecciones={lecciones} progreso={progreso} errorProgreso={errorProgreso} revision={revisionAdaptativa} ruta={l=>({pathname:ruta(l).pathname,search:''})} recordar={recordar} onActualizarProgreso={()=>setRecarga(n=>n+1)} onAbrir={accion=>{if(accion.tipo!=='simulacion')setSolicitudAdaptativa(prev=>({...accion,seq:(prev?.seq||0)+1}));const id=accion.tipo==='repaso'?'titulo-repaso':accion.tipo==='simulacion'?'titulo-simulacion':'competencias-bj';requestAnimationFrame(()=>{const el=document.getElementById(id);el?.closest('section')?.scrollIntoView({block:'start'});if(el){el.tabIndex=-1;el.focus({preventScroll:true});}});}} />}
            {esBlackjack && <CompetenciasBlackjack key={`competencias:${usuario?.id_usuario}:${juego.id_juego}`} token={token} avance={a} solicitud={solicitudAdaptativa?.tipo==='evaluacion'?solicitudAdaptativa:null} onEvidenciaActualizada={()=>setRevisionAdaptativa(n=>n+1)} />}
            {esBlackjack && <RepasoInteligenteBlackjack key={`${usuario?.id_usuario}:${juego.id_juego}`} token={token} solicitud={solicitudAdaptativa?.tipo==='repaso'?solicitudAdaptativa:null} onEvidenciaActualizada={()=>setRevisionAdaptativa(n=>n+1)} />}
            {esBlackjack && <SimulacionEducativaBlackjack key={`${usuario?.id_usuario}:${juego.id_juego}`} />}
            {juego.nombre==="Texas Hold'em" && <AprendizajeAdaptativoBlackjack disciplina="holdem" key={`adaptativa-holdem:${usuario?.id_usuario}:${juego.id_juego}`} token={token} lecciones={lecciones} progreso={progreso} errorProgreso={errorProgreso} revision={revisionAdaptativa} ruta={l=>({pathname:ruta(l).pathname,search:''})} recordar={recordar} onActualizarProgreso={()=>setRecarga(n=>n+1)} onAbrir={accion=>{if(accion.tipo!=='simulacion')setSolicitudAdaptativa(prev=>({...accion,seq:(prev?.seq||0)+1}));const id=accion.tipo==='repaso'?'titulo-repaso-holdem':accion.tipo==='simulacion'?accion.laboratorio:'competencias-holdem';requestAnimationFrame(()=>{const el=document.getElementById(id);el?.closest('section')?.scrollIntoView({block:'start'});if(el){el.tabIndex=-1;el.focus({preventScroll:true});}});}} />}
            {juego.nombre==="Texas Hold'em" && <CompetenciasBlackjack disciplina="holdem" key={`competencias-holdem:${usuario?.id_usuario}:${juego.id_juego}`} token={token} avance={a} solicitud={solicitudAdaptativa?.tipo==='evaluacion'?solicitudAdaptativa:null} onEvidenciaActualizada={()=>setRevisionAdaptativa(n=>n+1)} />}
            {juego.nombre==="Texas Hold'em" && <RepasoInteligenteBlackjack key={`repaso-holdem:${usuario?.id_usuario}:${juego.id_juego}`} disciplina="holdem" token={token} solicitud={solicitudAdaptativa?.tipo==='repaso'?solicitudAdaptativa:null} onEvidenciaActualizada={()=>setRevisionAdaptativa(n=>n+1)} />}
            {juego.nombre==="Texas Hold'em" && <LaboratorioHoldem key={`holdem:${juego.id_juego}:${usuario?.id_usuario}`} />}
            {juego.nombre==="Texas Hold'em" && <LaboratorioTurnosHoldem key={`turnos:${juego.id_juego}:${usuario?.id_usuario}`} />}
            {juego.nombre==="Texas Hold'em" && <LaboratorioApuestasHoldem key={`apuestas:${juego.id_juego}:${usuario?.id_usuario}`} />}
            {juego.nombre==="Texas Hold'em" && <LaboratorioBotesHoldem key={`botes:${juego.id_juego}:${usuario?.id_usuario}`} />}
            {juego.nombre==="Texas Hold'em" && <LaboratorioIncidenciasHoldem key={`incidencias:${juego.id_juego}:${usuario?.id_usuario}`} />}
            {juego.nombre==="Texas Hold'em" && <Suspense fallback={<div role="status" className="mt-6 rounded-xl border border-line p-4 text-sm text-muted">Cargando simulador de Texas Hold’em…</div>}><SimuladorRondaHoldem key={`ronda:${juego.id_juego}:${usuario?.id_usuario}`} /></Suspense>}
            {labs.length>0&&<section aria-labelledby="titulo-laboratorios" className="mt-6 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
                <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-light text-primary"><Calculator size={22}/></span><div><h3 id="titulo-laboratorios" className="text-lg font-bold text-ink">Laboratorios y consultas rápidas</h3><p className="mt-1 text-sm text-muted">Accede a las demostraciones sin buscar el tema dentro de la lección. No son exámenes ni registran calificaciones.</p></div></div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{labs.map(lab=>{const Icono=lab.tipo==='probabilidades'||lab.tipo==='probabilidadBase'?ChartColumn:lab.tipo==='estrategia'?Table2:lab.tipo==='equipo'?Target:Calculator;return <Link key={lab.id} to={rutaLab(lab)} className="group flex min-w-0 flex-col rounded-xl border border-line bg-white p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"><span className="grid size-9 place-items-center rounded-lg bg-primary-light text-primary"><Icono size={19}/></span><span className="mt-3 font-bold text-ink">{lab.titulo}</span><span className="mt-1 flex-1 text-sm leading-relaxed text-muted">{lab.descripcion}</span><span className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary">Abrir laboratorio <ArrowRight size={16}/></span></Link>;})}</div>
            </section>}
            <div className="mt-5 grid gap-3 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-2">
                <label className="min-w-0 text-sm font-semibold text-ink">Modalidad
                    <select value={modalidad} onChange={e => cambiarFiltro('modalidad', e.target.value)} className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-normal text-ink focus-visible:outline-2 focus-visible:outline-primary">
                        <option value="todas">Todas las modalidades</option>
                        <option value="general">Solo contenido general</option>
                        {variantes.map(v => <option key={v.id_variante} value={String(v.id_variante)}>{v.nombre} · v{v.version}</option>)}
                    </select>
                </label>
                <label className="min-w-0 text-sm font-semibold text-ink">Tipo de contenido
                    <select value={tipo} onChange={e => cambiarFiltro('tipo', e.target.value)} className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-normal text-ink focus-visible:outline-2 focus-visible:outline-primary">
                        <option value="todos">Teoría y procedimientos</option>
                        <option value="teoria">Teoría</option>
                        <option value="procedimiento">Procedimientos</option>
                    </select>
                </label>
                {modalidad !== 'todas' && modalidad !== 'general' && <p className="text-xs leading-relaxed text-muted sm:col-span-2">Incluye las lecciones generales y las específicas de la modalidad seleccionada.</p>}
            </div>
            {visibles.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-line px-4 py-9 text-center">
                    <BookOpen size={32} className="mx-auto text-primary" aria-hidden="true" />
                    <h3 className="mt-3 font-bold text-ink">{lecciones.length === 0 ? 'Contenido educativo pendiente' : 'No hay lecciones con estos filtros'}</h3>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{lecciones.length === 0 ? 'Todavía no hay lecciones publicadas para esta disciplina.' : 'Selecciona otra modalidad o tipo de contenido.'}</p>
                    {lecciones.length > 0 && <button type="button" onClick={limpiar} className={`${secundario} mt-4`}>Limpiar filtros</button>}
                </div>
            ) : (
                esBlackjack ? <div className="mt-6 space-y-4">
                    <nav aria-label="Capítulos de Blackjack" className="flex flex-wrap gap-2">{grupos.map((g,i)=><button key={g.id} type="button" className="rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-semibold text-primary hover:border-primary" onClick={()=>{const el=document.getElementById(`capitulo-${g.id}`);if(el){el.open=true;el.scrollIntoView({block:'start'});}}}>{i+1}. {g.titulo}</button>)}</nav>
                    {grupos.map(g=>{const av=progreso?avance(g.filas,progreso):null;return <details key={g.id} id={`capitulo-${g.id}`} open className="group scroll-mt-6 overflow-hidden rounded-2xl border border-line bg-white">
                        <summary className="flex cursor-pointer list-none items-start gap-3 bg-[#18142C] p-4 text-white sm:p-5 [&::-webkit-details-marker]:hidden"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10 text-accent"><BookOpen size={21}/></span><span className="min-w-0 flex-1"><span className="block font-bold">{g.titulo}</span><span className="mt-1 block text-xs leading-relaxed text-purple-100">{g.descripcion}</span><span className="mt-2 block text-xs text-purple-100">{av?`${av.hechas} de ${av.total} completadas`:`${g.filas.length} lecciones`}</span>{av&&<span className="mt-2 block h-1.5 max-w-xs overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label={`Avance visible en ${g.titulo}`} aria-valuenow={av.porcentaje} aria-valuemin={0} aria-valuemax={100}><span className="block h-full rounded-full bg-accent" style={{width:`${av.porcentaje}%`}}/></span>}</span><ChevronDown size={20} className="shrink-0 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
                        <ol className="space-y-2 p-3 sm:p-4">{g.filas.map(l=>fila(l,visibles.indexOf(l)))}</ol>
                    </details>;})}
                </div> : <ol className="mt-5 space-y-3">{visibles.map(fila)}</ol>
            )}
        </section>
    );
}

function DetalleDisciplina({ juego, variantes, lecciones }) {
    const generales = lecciones.filter(l => l.id_variante == null);
    const teoria = lecciones.filter(l => l.tipo === 'teoria').length;
    const procedimientos = lecciones.filter(l => l.tipo === 'procedimiento').length;
    return (
        <div className="space-y-6">
            <Link to="/academia" className={secundario}><ArrowLeft size={17} aria-hidden="true" /> Volver a la academia</Link>
            <section className="grid overflow-hidden rounded-3xl border border-[#35234F] bg-[#18142C] text-white shadow-panel md:grid-cols-[1.1fr_1fr]">
                <div className="flex flex-col justify-center p-6 sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-widest text-accent">Academia · {recursoDe(juego.nombre)?.categoria || 'Formación profesional'}</p>
                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight break-words">{juego.nombre}</h1>
                    <p className="mt-3 text-sm leading-relaxed text-purple-100 break-words">{juego.descripcion || 'Teoría y procedimientos de esta disciplina.'}</p>
                </div>
                <Ilustracion nombre={juego.nombre} className="h-40 md:h-full md:min-h-48 px-4" />
            </section>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[[Layers,'Variantes',variantes.length],[BookOpen,'Lecciones teóricas',teoria],[ListChecks,'Procedimientos',procedimientos]].map(([Icono,titulo,valor]) => (
                    <article key={titulo} className={`${panel} flex items-center gap-4`}>
                        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-light text-primary"><Icono size={22} aria-hidden="true" /></div>
                        <div><p className="text-sm text-muted">{titulo}</p><p className="text-2xl font-extrabold text-ink">{valor}</p></div>
                    </article>
                ))}
            </div>
            <section className={panel} aria-labelledby="titulo-variantes">
                <h2 id="titulo-variantes" className="flex items-center gap-2 text-lg font-bold text-ink"><Layers className="text-primary" size={21} aria-hidden="true" /> Modalidades de estudio</h2>
                <p className="mt-1 text-sm text-muted">Contenido general y modalidades registradas en la plataforma.</p>
                <div className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-4"><div><p className="font-semibold text-ink">Contenido general</p><p className="mt-1 text-xs text-muted">Fundamentos aplicables a toda la disciplina.</p></div><span className="rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">{textoCantidad(generales.length,'lección','lecciones')}</span></div>
                    {variantes.map(v => (
                        <div key={v.id_variante} className="flex flex-wrap items-center justify-between gap-3 p-4">
                            <div className="min-w-0"><p className="font-semibold text-ink break-words">{v.nombre}</p><p className="mt-1 text-xs text-muted">Versión {v.version}</p></div>
                            <span className="rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">{textoCantidad(lecciones.filter(l => Number(l.id_variante) === Number(v.id_variante) && l.id_variante != null).length,'lección específica','lecciones específicas')}</span>
                        </div>
                    ))}
                </div>
                {variantes.length === 0 && <p className="mt-3 text-sm text-muted">Esta disciplina no requiere variantes registradas para disponer de contenido general.</p>}
            </section>
            <BibliotecaLecciones juego={juego} variantes={variantes} lecciones={lecciones} />
        </div>
    );
}

// =============================================
// ACADEMIA — CATALOGO Y RESUMEN DE DISCIPLINA
// =============================================
export default function Academia() {
    const { token } = useAuth();
    const { idJuego } = useParams();
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(true);
    const [intento, setIntento] = useState(0);

    useEffect(() => {
        let cancelado = false;
        if (!token) return;
        setCargando(true);
        setError('');
        Promise.all([listarJuegos(token), listarVariantes(token), listarLecciones(token)])
            .then(([rJuegos, rVariantes, rLecciones]) => {
                const juegos = Array.isArray(rJuegos) ? rJuegos : rJuegos?.juegos;
                const variantes = Array.isArray(rVariantes) ? rVariantes : rVariantes?.variantes;
                const lecciones = Array.isArray(rLecciones) ? rLecciones : rLecciones?.lecciones;
                if (![juegos, variantes, lecciones].every(Array.isArray)) throw new Error('Formato de catálogo inesperado');
                if (!cancelado) setDatos({ juegos, variantes, lecciones });
            })
            .catch(() => { if (!cancelado) setError('No fue posible cargar el contenido de la academia.'); })
            .finally(() => { if (!cancelado) setCargando(false); });
        return () => { cancelado = true; };
    }, [token, intento]);

    const ubicacion=useLocation();
    const navType=useNavigationType();
    useEffect(() => { if(!ubicacion.state?.foco && navType!=='POP') window.scrollTo(0, 0); }, [idJuego,ubicacion.state,navType]);

    const porJuego = (lista, id) => lista.filter(item => Number(item.id_juego) === Number(id));
    const seleccionado = idJuego && datos?.juegos.find(j => String(j.id_juego) === idJuego);
    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-6">
            <p role="status" className="sr-only">{cargando ? 'Cargando academia...' : !error ? 'Academia cargada.' : ''}</p>
            {!idJuego && <>
                <header>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">Academia DealerLab</h1>
                    <p className="mt-1 text-sm text-muted">Teoría, modalidades y procedimientos de formación profesional.</p>
                </header>
                <section className="grid overflow-hidden rounded-3xl border border-[#35234F] bg-[#18142C] text-white shadow-panel md:grid-cols-[1.1fr_1fr]">
                    <div className="relative isolate flex flex-col justify-center p-6 sm:p-8 xl:p-10">
                        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 0% 0%, #422568 0%, transparent 78%)' }} />
                        <p className="inline-flex self-start items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-purple-100"><GraduationCap size={17} aria-hidden="true" /> Formación profesional</p>
                        <h2 className="mt-3 text-3xl xl:text-4xl font-extrabold tracking-tight">Domina los conocimientos <span className="text-accent">detrás de cada mesa.</span></h2>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-purple-100">Consulta las disciplinas y sus modalidades antes de comenzar tu entrenamiento práctico.</p>
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-full md:min-h-56 overflow-hidden" aria-hidden="true">
                        <img src={fondoCasino} alt="" className="absolute inset-0 size-full object-cover object-right select-none" draggable={false} />
                        <div className="absolute inset-0 bg-linear-to-b from-[#18142C]/75 via-transparent to-[#18142C]/15 md:bg-linear-to-r md:from-[#18142C] md:via-[#18142C]/10 md:to-transparent" />
                    </div>
                </section>
            </>}
            <section aria-busy={cargando}>
                {cargando ? <ModulosSkeleton /> : error ? (
                    <div className={`${panel} space-y-4`}>
                        <p role="alert" className="flex items-start gap-2 text-sm text-ink"><CircleAlert size={21} className="shrink-0 text-primary" aria-hidden="true" />{error}</p>
                        <button type="button" className={secundario} onClick={() => setIntento(i => i + 1)}><RefreshCw size={17} aria-hidden="true" /> Reintentar</button>
                        {idJuego && <Link to="/academia" className={`${secundario} ml-2`}>Volver a la academia</Link>}
                    </div>
                ) : datos && (idJuego ? (
                    seleccionado ? <DetalleDisciplina juego={seleccionado} variantes={porJuego(datos.variantes, seleccionado.id_juego)} lecciones={porJuego(datos.lecciones, seleccionado.id_juego)} /> : (
                        <div className="space-y-4"><EstadoVacio titulo="Disciplina no disponible" mensaje="El módulo no existe o está deshabilitado." /><Link to="/academia" className={secundario}><ArrowLeft size={17} aria-hidden="true" /> Volver a la academia</Link></div>
                    )
                ) : (
                    <div className="space-y-5">
                        <header className="flex flex-wrap items-center justify-between gap-3">
                            <div><h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">Explora las disciplinas</h2><p className="mt-1 text-sm text-muted">Selecciona el módulo que deseas estudiar.</p></div>
                            <span className="rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">{textoCantidad(datos.juegos.length,'módulo','módulos')}</span>
                        </header>
                        {datos.juegos.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 xl:gap-5">{datos.juegos.map(j => <TarjetaAcademia key={j.id_juego} juego={j} variantes={porJuego(datos.variantes, j.id_juego).length} lecciones={porJuego(datos.lecciones, j.id_juego).length} />)}</div> : <EstadoVacio titulo="No hay disciplinas disponibles" mensaje="Consulta con el administrador de la plataforma." />}
                    </div>
                ))}
            </section>
        </div>
    );
}
