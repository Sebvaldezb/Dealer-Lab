import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EntrenamientoPractico from './components/EntrenamientoPractico.jsx';
import {
    Target, Timer, ClipboardCheck, GraduationCap, LockKeyhole,
    ArrowRight, CircleAlert, RefreshCw, BookOpen
} from 'lucide-react';
import { useAuth } from './context/AuthContext.jsx';
import { listarJuegos } from './services/api.js';
import { ModulosSkeleton } from './components/LoadingSkeleton.jsx';
import fondoCasino from './assets/casino/hero-casino.webp';
import blackjack from './assets/casino/blackjack.webp';
import poker from './assets/casino/texas-holdem.webp';
import ultimateHoldem from './assets/casino/ultimate-holdem.webp';
import ruleta from './assets/casino/ruleta.webp';
import chipeo from './assets/casino/chipeo.webp';
import manejoCartas from './assets/casino/manejo-cartas.webp';

// =============================================
// CONFIGURACION VISUAL DE LOS MODULOS
// =============================================
const disciplinas={blackjack:"Blackjack",ruleta:"Ruleta",holdem:"Texas Hold’em".replace("’","'"),ultimate:"Ultimate Texas Hold’em".replace("’","'"),chipeo:"Chipeo",cartas:"Manejo de cartas"};
const configuracionModulos = {
    'Blackjack': {
        categoria: 'Pagos y reglas',
        imagen: blackjack,
        descripcion: 'Domina los pagos, reglas y procedimientos de Blackjack.'
    },
    "Texas Hold'em": {
        categoria: 'Manos y botes',
        imagen: poker,
        descripcion: 'Practica la identificación de manos, botes y procedimientos.'
    },
    "Ultimate Texas Hold'em": {
        categoria: 'Apuestas y pagos',
        imagen: ultimateHoldem,
        descripcion: 'Aprende las reglas, apuestas y tablas de pagos.'
    },
    'Ruleta': {
        categoria: 'Cálculo de pagos',
        imagen: ruleta,
        descripcion: 'Entrena el cálculo de pagos y la identificación de apuestas.'
    },
    'Chipeo': {
        categoria: 'Habilidad física',
        imagen: chipeo,
        descripcion: 'Mejora tu velocidad, precisión y manejo de fichas.'
    },
    'Manejo de cartas': {
        categoria: 'Técnica de mesa',
        imagen: manejoCartas,
        descripcion: 'Desarrolla tus habilidades de barajado y reparto.'
    }
};

// =============================================
// COMPONENTE DE ESTADISTICAS
// =============================================
function TarjetaEstadistica({ icono: Icono, titulo, valor, descripcion }) {
    return (
        <article className="card p-5 flex items-start gap-4 border-l-4 border-l-primary">
            <div className="size-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                <Icono size={22} />
            </div>
            <div className="min-w-0">
                <p className="text-sm text-muted">{titulo}</p>
                <p className="text-2xl font-bold text-ink mt-1">{valor}</p>
                <p className="text-xs text-muted mt-1">{descripcion}</p>
            </div>
        </article>
    );
}

// =============================================
// TARJETA DE ENTRENAMIENTO
// =============================================
function TarjetaModulo({ juego, onEntrenar }) {
    const configuracion = Object.hasOwn(configuracionModulos, juego.nombre)
        ? configuracionModulos[juego.nombre]
        : null;

    return (
        <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-shadow duration-200 hover:shadow-panel motion-reduce:transition-none">
            {/* Ilustracion decorativa Premium+ */}
            <div className="relative isolate overflow-hidden bg-[#18142C]">
                <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 55% 40%, #4B287C 0%, #211630 58%, #18142C 100%)' }} />
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent" />
                <div className="flex items-center justify-center h-36 sm:h-44 xl:h-48 px-3">
                    {configuracion?.imagen ? (
                        <img src={configuracion.imagen} alt="" width="1448" height="1086"
                            className="h-full w-full max-w-[420px] object-contain py-1 select-none transition-transform duration-300 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
                            draggable={false} loading="lazy" />
                    ) : (
                        <BookOpen size={64} className="text-accent" aria-hidden="true" />
                    )}
                </div>
                <div className="absolute bottom-0 inset-x-0 h-px bg-linear-to-r from-transparent via-accent/55 to-transparent" aria-hidden="true" />
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">{configuracion?.categoria || 'Capacitación profesional'}</p>
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-ink mt-1 wrap-break-word">{juego.nombre}</h3>
                <p className="text-sm text-muted leading-relaxed mt-2 flex-1 wrap-break-word">
                    {juego.descripcion || configuracion?.descripcion || 'Módulo de capacitación profesional.'}
                </p>
                <div className="mt-4 pt-3 border-t border-line">
                    {Object.values(disciplinas).includes(juego.nombre) ? <button type="button" className="btn btn-primary min-h-11 w-full" onClick={()=>onEntrenar(juego.nombre)}>Entrenar <ArrowRight size={16}/></button> : <button type="button" className="btn min-h-11 w-full border border-line bg-canvas text-muted disabled:opacity-100" disabled><LockKeyhole size={16} aria-hidden="true" /> Próximamente</button>}
                </div>
            </div>
        </article>
    );
}

// =============================================
// DASHBOARD DEL PARTICIPANTE
// =============================================
export default function Dashboard() {
    const { usuario, token } = useAuth();
    const [juegos, setJuegos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);
    const [parametros, setParametros] = useSearchParams();
    const slug = parametros.get("entrenar");
    const disciplina = Object.hasOwn(disciplinas,slug)?disciplinas[slug]:null;
    const abrirEntrenamiento = nombre => { setParametros({entrenar: Object.keys(disciplinas).find(k=>disciplinas[k]===nombre)}); window.scrollTo({top:0}); };

    useEffect(() => { if (disciplina) window.scrollTo({top:0}); }, [disciplina]);

    // Consultar el catalogo real de MySQL
    useEffect(() => {
        let cancelado = false;
        const cargarJuegos = async () => {
            setCargando(true);
            setError('');
            try {
                const respuesta = await listarJuegos(token);
                const catalogo = Array.isArray(respuesta) ? respuesta : respuesta?.juegos;
                if (!Array.isArray(catalogo)) {
                    throw new Error('Formato de catálogo inesperado');
                }
                if (!cancelado) setJuegos(catalogo);
            } catch (err) {
                if (!cancelado) setError('No fue posible cargar los módulos de entrenamiento.');
            } finally {
                if (!cancelado) setCargando(false);
            }
        };
        if (token) cargarJuegos();
        return () => { cancelado = true; };
    }, [token, intento]);

    if (disciplina) return (
        <div className="mx-auto w-full max-w-[1240px] space-y-4">
            <Link to="/dashboard" className="btn btn-outline min-h-11">← Volver al dashboard</Link>
            <EntrenamientoPractico token={token} usuario={usuario} disciplina={disciplina}/>
        </div>
    );

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-7">
            {/* ENCABEZADO */}
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="page-title break-words">
                        ¡Bienvenido, {usuario.nombre.trim().split(/\s+/)[0]}!
                    </h1>
                    <p className="page-subtitle">
                        Continúa tu entrenamiento y mejora tus habilidades.
                    </p>
                </div>
                <a href="#progreso" className="btn btn-outline min-h-11">
                    <Target size={18} aria-hidden="true" /> Mi progreso
                </a>
            </header>

            {/* BANNER CINEMATOGRAFICO: TEXTO E IMAGEN SEPARADOS EN MOVIL */}
            <section className="relative isolate overflow-hidden rounded-3xl bg-[#18142C] text-white shadow-panel border border-[#35234F]">
                <div className="grid md:grid-cols-[1.05fr_1fr] items-stretch">
                    <div className="relative isolate flex min-w-0 flex-col justify-center px-5 py-6 sm:px-8 sm:py-7 xl:px-10 xl:py-9">
                        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 0% 0%, #422568 0%, transparent 78%)' }} />
                        <p className="inline-flex self-start items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-purple-100">
                            <GraduationCap size={17} aria-hidden="true" /> Academia DealerLab
                        </p>
                        <h2 className="mt-3 text-3xl lg:text-4xl font-extrabold tracking-tight leading-[1.15]">Domina <span className="text-accent">cada mesa.</span></h2>
                        <p className="text-sm sm:text-base text-purple-100 mt-3 leading-relaxed max-w-md">
                            Entrena tus habilidades y aprende los procedimientos de un dealer profesional.
                        </p>
                        <a href="#modulos" className="btn btn-primary self-start min-h-11 bg-linear-to-r from-primary to-[#6528B5] hover:brightness-110 mt-5 focus-visible:outline-accent motion-reduce:transition-none">
                            Explorar módulos <ArrowRight size={17} aria-hidden="true" />
                        </a>
                    </div>
                    <div className="relative h-32 sm:h-40 md:h-auto md:min-h-56 overflow-hidden" aria-hidden="true">
                        <img src={fondoCasino} alt="" className="absolute inset-0 size-full object-cover object-right select-none" draggable={false} />
                        <div className="absolute inset-0 bg-linear-to-b from-[#18142C]/75 via-transparent to-[#18142C]/15 md:bg-linear-to-r md:from-[#18142C] md:via-[#18142C]/10 md:to-transparent" />
                    </div>
                </div>
            </section>

            <p role="status" className="sr-only">
                {cargando ? 'Cargando módulos de entrenamiento...' : !error ? 'Catálogo cargado.' : ''}
            </p>
            {/* MODULOS DE ENTRENAMIENTO */}
            <section id="modulos" className="space-y-4 scroll-mt-24" aria-busy={cargando}>
                <header className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">Módulos de entrenamiento</h2>
                        <p className="page-subtitle">Explora las disciplinas de tu formación profesional.</p>
                    </div>
                    {!cargando && !error && (
                        <span className="inline-flex items-center rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
                            {juegos.length} {juegos.length === 1 ? 'módulo en catálogo' : 'módulos en catálogo'}
                        </span>
                    )}
                </header>
                {cargando && <ModulosSkeleton />}
                {!cargando && error && (
                    <div className="card space-y-4">
                        <div className="alert alert-danger" role="alert">
                            <CircleAlert size={22} className="shrink-0" aria-hidden="true" /> {error}
                        </div>
                        <button type="button" className="btn btn-outline" onClick={() => setIntento(actual => actual + 1)}>
                            <RefreshCw size={18} aria-hidden="true" /> Reintentar
                        </button>
                    </div>
                )}
                {!cargando && !error && juegos.length === 0 && (
                    <div className="card text-center py-10">
                        <BookOpen size={40} className="mx-auto text-muted mb-4" aria-hidden="true" />
                        <p className="font-semibold text-ink">No hay módulos disponibles.</p>
                        <p className="page-subtitle">Consulta con el administrador de la plataforma.</p>
                    </div>
                )}
                {!cargando && !error && juegos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
                        {juegos.map(juego => <TarjetaModulo key={juego.id_juego} juego={juego} onEntrenar={abrirEntrenamiento} />)}
                    </div>
                )}
            </section>

            {/* MI PROGRESO */}
            <section id="progreso" aria-labelledby="titulo-progreso" className="space-y-4 scroll-mt-24">
                <header>
                    <h2 id="titulo-progreso" className="text-xl sm:text-2xl font-bold text-ink tracking-tight">Mi progreso</h2>
                    <p className="page-subtitle">Los indicadores se habilitarán al incorporar el registro de prácticas y evaluaciones.</p>
                </header>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 xl:gap-5">
                    <TarjetaEstadistica icono={Target} titulo="Precisión" valor="—" descripcion="Pendiente de estadísticas" />
                    <TarjetaEstadistica icono={ClipboardCheck} titulo="Prácticas realizadas" valor="—" descripcion="Pendiente de historial" />
                    <TarjetaEstadistica icono={Timer} titulo="Mejor tiempo" valor="—" descripcion="Pendiente de registro" />
                </div>
            </section>
        </div>
    );
}
