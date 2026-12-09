import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, ListChecks, CircleAlert, RefreshCw, GraduationCap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from './context/AuthContext.jsx';
import { listarProgreso, guardarProgreso } from './services/progresoAcademico.js';
import { filtrarLecciones, mapaProgreso, avance, etiquetaEstado } from './components/rutaAcademica.mjs';
import { consultarLeccion, listarLeccionesPorJuego } from './services/api.js';
import ContenidoLeccion from './components/ContenidoLeccion.jsx';
import blackjackArte from './assets/casino/blackjack.webp';

const panel = 'rounded-2xl border border-line bg-white p-5 sm:p-6 shadow-card';
const boton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-safe:transition-colors';

function idValido(valor) {
    return /^\d+$/.test(valor || '') && Number(valor) > 0 && Number(valor) <= 2147483647;
}

function CargaLeccion() {
    return <div className={`${panel} space-y-5`} role="status">
        <span className="sr-only">Cargando lección...</span>
        <div aria-hidden="true" className="space-y-5 motion-safe:animate-pulse">
            <div className="h-7 w-3/4 rounded bg-primary-light" />
            {['w-full','w-11/12','w-full','w-4/5','w-full','w-2/3'].map((ancho, i) => <div key={i} className={`h-3 rounded bg-canvas ${ancho}`} />)}
        </div>
    </div>;
}

function VistaLeccion({ idJuego, idLeccion, regreso, laboratorio }) {
    const { token } = useAuth();
    const [leccion, setLeccion] = useState(null);
    const [error, setError] = useState('');
    const [reintentable, setReintentable] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [intento, setIntento] = useState(0);

    useEffect(() => { window.scrollTo(0, 0); }, []);
    useEffect(() => {
        let cancelado = false;
        if (!token) return;
        setCargando(true);
        setLeccion(null);
        setError('');
        setReintentable(false);
        if (!idValido(idJuego) || !idValido(idLeccion)) {
            setError('La dirección de la lección no es válida.');
            setCargando(false);
            return;
        }
        consultarLeccion(idLeccion, token)
            .then(datos => {
                if (cancelado) return;
                if (Number(datos?.id_juego) !== Number(idJuego) || Number(datos?.id_leccion) !== Number(idLeccion)) {
                    setError('La lección no pertenece a esta disciplina o no está disponible.');
                    return;
                }
                if (typeof datos.contenido !== 'string' || typeof datos.titulo !== 'string') throw new Error('Formato de lección inesperado');
                setLeccion(datos);
            })
            .catch(err => {
                if (cancelado) return;
                const noDisponible = [400, 403, 404].includes(err.status);
                setError(noDisponible ? 'La lección no está disponible.' : 'No fue posible cargar la lección.');
                setReintentable(!noDisponible && err.status !== 401);
            })
            .finally(() => { if (!cancelado) setCargando(false); });
        return () => { cancelado = true; };
    }, [idJuego, idLeccion, token, intento]);

    const [lista,setLista]=useState(null);
    const [progreso,setProgreso]=useState(null);
    const [errorAvance,setErrorAvance]=useState('');
    const [guardando,setGuardando]=useState(false);
    const [reintentar,setReintentar]=useState(0);
    useEffect(()=>{
        if(!leccion||!token)return;
        let vivo=true;setErrorAvance('');
        listarLeccionesPorJuego(idJuego,token).then(r=>{if(vivo)setLista(r.lecciones);}).catch(()=>{if(vivo)setErrorAvance('No se pudo recuperar la ruta de lecciones.');});
        // La apertura no degrada una lección ya completada.
        guardarProgreso(idLeccion,'en_progreso',token).then(()=>listarProgreso(idJuego,token)).then(filas=>{if(vivo)setProgreso(mapaProgreso(filas));}).catch(()=>{if(vivo)setErrorAvance('No fue posible guardar o cargar el progreso.');});
        return()=>{vivo=false;};
    },[leccion,token,idJuego,idLeccion,reintentar]);
    const parametros=new URLSearchParams(regreso.search);
    const mod=parametros.get('modalidad')||'todas',tipo=parametros.get('tipo')||'todos';
    const filtradas=lista?filtrarLecciones(lista,mod,tipo):[];
    const ruta=filtradas.some(l=>String(l.id_leccion)===String(idLeccion))?filtradas:(lista?filtrarLecciones(lista):[]);
    const i=ruta.findIndex(l=>String(l.id_leccion)===String(idLeccion));
    const anterior=i>0?ruta[i-1]:null, siguiente=i>=0?ruta[i+1]:null;
    const url=l=>({pathname:`/academia/${idJuego}/leccion/${l.id_leccion}`,search:regreso.search});
    const a=lista&&progreso?avance(lista,progreso):null;
    const completada=progreso?.[idLeccion]?.estado==='completada';
    async function completar(){
        setGuardando(true);setErrorAvance('');
        try{const dato=await guardarProgreso(idLeccion,'completada',token);setProgreso(p=>({...p,[idLeccion]:dato}));}
        catch{setErrorAvance('No se pudo guardar la finalización. Intenta nuevamente.');}
        finally{setGuardando(false);}
    }
    const navegacion=<div className={`${panel} space-y-4`}><div className="flex flex-wrap justify-between gap-2 text-sm"><strong>{i>=0?`Lección ${i+1} de ${ruta.length}`:'Ruta de aprendizaje'}</strong><span className="text-muted">{progreso?etiquetaEstado(progreso[idLeccion]):'Cargando estado...'}</span></div>{a&&<><div className="h-2 overflow-hidden rounded-full bg-canvas" role="progressbar" aria-label="Avance de disciplina" aria-valuenow={a.porcentaje} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-primary" style={{width:`${a.porcentaje}%`}}/></div><p className="text-xs text-muted">{a.hechas} de {a.total} completadas · {a.porcentaje}% de la disciplina</p></>}{errorAvance&&<div role="alert" className="text-sm text-ink">{errorAvance} <button type="button" className="font-bold text-primary underline" onClick={()=>setReintentar(n=>n+1)}>Reintentar</button></div>}<div className="grid gap-2 sm:grid-cols-2">{anterior?<Link className={boton} to={url(anterior)}><ArrowLeft size={17}/> Anterior: {anterior.titulo}</Link>:<button type="button" disabled className={`${boton} opacity-50`}>Anterior</button>}{siguiente?<Link className={boton} to={url(siguiente)}>Siguiente: {siguiente.titulo}<ArrowRight size={17}/></Link>:<button type="button" disabled className={`${boton} opacity-50`}>Siguiente</button>}</div></div>;
    const Icono = leccion?.tipo === 'procedimiento' ? ListChecks : BookOpen;
    return <div className="mx-auto w-full max-w-[1120px] space-y-5 sm:space-y-6">
        <Link to={regreso} state={{foco:String(idLeccion)}} className={boton}><ArrowLeft size={18} aria-hidden="true" /> Volver a la disciplina</Link>
        <div aria-busy={cargando} className="space-y-5 sm:space-y-6">
            {cargando ? <CargaLeccion /> : error ? <section className={`${panel} space-y-4`}>
                <div role="alert" className="flex items-start gap-3"><CircleAlert size={23} className="shrink-0 text-primary" aria-hidden="true" /><div><h1 className="text-lg font-bold text-ink">No se pudo abrir la lección</h1><p className="mt-1 text-sm text-muted">{error}</p></div></div>
                {reintentable && <button type="button" onClick={() => setIntento(i => i + 1)} className={boton}><RefreshCw size={17} aria-hidden="true" /> Reintentar</button>}
            </section> : leccion && <>
                <header className="relative isolate overflow-hidden rounded-3xl border border-[#35234F] bg-[#18142C] p-6 text-white shadow-panel sm:p-9">
                    <div aria-hidden="true" className="absolute inset-0 -z-10" style={{backgroundImage: 'radial-gradient(ellipse at 85% 10%, #56358A 0%, transparent 65%)'}} />
                    <div className={`grid items-center gap-4 ${leccion.juego === 'Blackjack' ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,180px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,230px)]' : ''}`}><div className="min-w-0"><div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-purple-100"><GraduationCap size={18} aria-hidden="true" /> Academia DealerLab <span aria-hidden="true">/</span> <span className="break-words">{leccion.juego}</span></div>
                    <div className="mt-5 flex items-start gap-4"><div className="hidden size-14 shrink-0 place-items-center rounded-2xl border border-white/15 bg-white/10 text-accent sm:grid"><Icono size={29} aria-hidden="true" /></div><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-accent">{leccion.tipo === 'procedimiento' ? 'Procedimiento' : 'Teoría'} · Lección {leccion.orden}</p><h1 className="mt-2 text-2xl font-extrabold tracking-tight break-words sm:text-3xl xl:text-4xl">{leccion.titulo}</h1></div></div>
                    <div className="mt-5 flex flex-wrap gap-2 text-xs text-purple-100"><span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 break-words">{leccion.variante || 'Contenido general'}</span><span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">Versión {leccion.version}</span></div></div>
                    {leccion.juego === 'Blackjack' && <img src={blackjackArte} alt="" aria-hidden="true" width="1448" height="1086" className="mx-auto h-28 w-full max-w-56 object-contain select-none sm:h-auto sm:max-h-40 lg:max-h-48" draggable={false} />}
                    </div>
                </header>
                {navegacion}
                <article aria-label="Contenido educativo" className="min-w-0 space-y-5">
                    <ContenidoLeccion key={leccion.id_leccion} leccion={leccion} laboratorio={laboratorio} />
                    <footer className="rounded-xl border border-line bg-white px-5 py-4 text-xs text-muted">Material de capacitación · Versión {leccion.version}</footer>
                </article>
                <section className={`${panel} space-y-3`}><h2 className="text-xl font-bold text-ink">Cierre de la lección</h2><p className="text-sm text-muted">Marca la lección cuando hayas estudiado los ejemplos y realizado los retos. La finalización registra tu avance de estudio, no acredita una evaluación profesional.</p><button type="button" disabled={!progreso||guardando||completada} onClick={completar} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-65"><CheckCircle2 size={20}/>{completada?'Lección completada':guardando?'Guardando...':'Marcar como completada'}</button></section>
                {navegacion}
                <Link to={regreso} state={{foco:String(idLeccion)}} className={boton}><ArrowLeft size={18} aria-hidden="true" /> Volver a la biblioteca</Link>
            </>}
        </div>
    </div>;
}

export default function LectorLeccion() {
    const { idJuego, idLeccion } = useParams();
    const { search } = useLocation();
    const parametros=new URLSearchParams(search);
    const laboratorio=parametros.get('laboratorio')||'';
    parametros.delete('laboratorio');
    const consulta=parametros.toString();
    const regreso = { pathname: idValido(idJuego) ? `/academia/${encodeURIComponent(idJuego)}` : '/academia', search:consulta?`?${consulta}`:'' };
    return <VistaLeccion key={`${idJuego}:${idLeccion}:${laboratorio}`} idJuego={idJuego} idLeccion={idLeccion} regreso={regreso} laboratorio={laboratorio} />;
}
