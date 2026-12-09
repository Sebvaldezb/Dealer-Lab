import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    Spade, Club, LayoutDashboard, BookOpen, Layers, Disc3, Coins,
    Hand, History, ChartNoAxesCombined, ClipboardCheck, Users,
    Settings, ListChecks, FileText, LogOut, Menu, X, ChevronRight, ChevronDown, LockKeyhole, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import EvaluacionFisica from '../components/EvaluacionFisica.jsx';
import RendimientoIntegral from '../components/RendimientoIntegral.jsx';
import PerfilCompetencias from '../components/PerfilCompetencias.jsx';
import AdministracionIntegral from '../components/AdministracionIntegral.jsx';
import CatalogoAdmin from '../components/CatalogoAdmin.jsx';
import GestionCuentas, {DialogoCuenta} from '../components/GestionCuentas.jsx';

// =============================================
// MENU DEL PARTICIPANTE
// =============================================
const menuParticipante = [
    { titulo: 'General', opciones: [
        { nombre: 'Dashboard', icono: LayoutDashboard, ruta: '/dashboard' }
    ] },
    { titulo: 'Academia', opciones: [
        { nombre: 'Teoría y procedimientos', icono: BookOpen, ruta: '/academia' }
    ] },
    { titulo: 'Entrenamiento', opciones: [
        { nombre: 'Blackjack', icono: Spade, ruta: '/dashboard?entrenar=blackjack' },
        { nombre: "Texas Hold'em", icono: Club, ruta: "/dashboard?entrenar=holdem" },
        { nombre: "Ultimate Hold'em", icono: Layers, ruta: "/dashboard?entrenar=ultimate" },
        { nombre: 'Ruleta', icono: Disc3, ruta: '/dashboard?entrenar=ruleta' },
        { nombre: 'Chipeo', icono: Coins, ruta: "/dashboard?entrenar=chipeo" },
        { nombre: 'Manejo de cartas', icono: Hand, ruta: "/dashboard?entrenar=cartas" }
    ] },
    { titulo: 'Rendimiento', opciones: [
        { nombre: 'Mis competencias', icono: ClipboardCheck, ruta: '/dashboard?evaluacion=competencias' },
        { nombre: 'Historial', icono: History, ruta: '/dashboard?rendimiento=historial' },
        { nombre: 'Estadísticas', icono: ChartNoAxesCombined, ruta: '/dashboard?rendimiento=estadisticas' },
        { nombre: 'Evaluaciones físicas', icono: ClipboardCheck, ruta: '/dashboard?evaluacion=fisica' }
    ] }
];

// =============================================
// MENU DEL ADMINISTRADOR
// =============================================
const menuAdministrador = [
    { titulo: 'General', opciones: [
        { nombre: 'Panel administrativo', icono: LayoutDashboard, ruta: '/admin' }
    ] },
    { titulo: 'Administración', opciones: [
        { nombre: 'Participantes', icono: Users, ruta: '/admin?gestion=participantes' },
        { nombre: 'Panel anterior', icono: ListChecks, ruta: '/admin?gestion=anterior' },
        { nombre: 'Usuarios', icono: Users, ruta: '/admin?gestion=usuarios' },
        { nombre: 'Juegos', icono: Spade, ruta: '/admin?gestion=juegos' },
        { nombre: 'Variantes', icono: Settings, ruta: '/admin?gestion=variantes' },
        { nombre: 'Lecciones', icono: FileText, ruta: '/admin?gestion=lecciones' },
        { nombre: 'Ejercicios', icono: ListChecks, ruta: '/admin?gestion=ejercicios' },
        { nombre: 'Evaluaciones físicas', icono: ClipboardCheck, ruta: '/admin?evaluacion=fisica' }
    ] },
    { titulo: 'Reportes', opciones: [
        { nombre: 'Estadísticas generales', icono: ChartNoAxesCombined, ruta: '/admin?gestion=estadisticas' },
        { nombre: 'Intentos registrados', icono: History, ruta: '/admin?gestion=intentos' },
        { nombre: 'Evaluaciones de intentos', icono: ClipboardCheck, ruta: '/admin?gestion=evaluaciones' }
    ] }
];

// =============================================
// LAYOUT PRINCIPAL RESPONSIVO
// =============================================
export default function Main({ children }) {
    const { usuario, token, cerrarSesion } = useAuth();
    const { pathname, search } = useLocation();
    const modoEntrenamiento = pathname === "/dashboard" ? new URLSearchParams(search).get("entrenar") : null;
    const enEntrenamiento = ["blackjack", "ruleta", "holdem", "ultimate", "chipeo", "cartas"].includes(modoEntrenamiento);
    const enAcademia = pathname === '/academia' || pathname.startsWith('/academia/');
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [cambioPassword,setCambioPassword] = useState(false);
    const botonMenu = useRef(null);
    const contenido = useRef(null);
    const dialogoMenu = useRef(null);
    const perfil = useRef(null);

    const esAdmin = usuario.rol === 'administrador';
    const enFisica = pathname === (esAdmin ? '/admin' : '/dashboard') && new URLSearchParams(search).get('evaluacion') === 'fisica';
    const enCompetencias = !esAdmin && pathname === '/dashboard' && new URLSearchParams(search).get('evaluacion') === 'competencias';
    const rendimiento = !esAdmin && pathname === '/dashboard' ? new URLSearchParams(search).get('rendimiento') : null;
    const enRendimiento = ['historial','estadisticas'].includes(rendimiento);
    const gestion = esAdmin && pathname === '/admin' ? new URLSearchParams(search).get('gestion') : null;
    const enCatalogoAdmin = esAdmin && !enFisica && ['usuarios','juegos','variantes','lecciones','ejercicios','intentos','evaluaciones'].includes(gestion);
    const enAdminIntegral = esAdmin && pathname === '/admin' && !enFisica && gestion !== 'anterior';
    const menu = esAdmin ? menuAdministrador : menuParticipante;
    const rol = esAdmin ? 'Administrador' : 'Participante';
    const iniciales = usuario.nombre.trim().split(/\s+/).filter(Boolean)
        .slice(0, 2).map(palabra => palabra[0].toUpperCase()).join('');

    // El dialogo nativo se coloca por encima de toda la interfaz.
    const abrirMenu = () => {
        if (perfil.current) perfil.current.open = false;
        const dialogo = dialogoMenu.current;
        if (dialogo && !dialogo.open) {
            dialogo.showModal();
            setMenuAbierto(true);
        }
    };

    const cerrarMenu = () => {
        if (dialogoMenu.current?.open) {
            dialogoMenu.current.close();
        }
        setMenuAbierto(false);
    };

    const alCerrarDialogo = () => {
        if (dialogoMenu.current?.open) return;
        setMenuAbierto(false);
        if (botonMenu.current?.getClientRects().length) {
            botonMenu.current.focus();
        }
    };

    useEffect(() => {
        // Cerrar el drawer si se gira el dispositivo o se amplia la ventana.
        const escritorio = window.matchMedia('(min-width: 1024px)');
        const adaptar = event => {
            if (event.matches && dialogoMenu.current?.open) {
                dialogoMenu.current.close();
                setMenuAbierto(false);
            }
        };
        escritorio.addEventListener('change', adaptar);
        return () => escritorio.removeEventListener('change', adaptar);
    }, []);

    useEffect(() => {
        if (!menuAbierto) return;
        const anterior = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = anterior; };
    }, [menuAbierto]);

    // Cerrar el perfil al tocar fuera o pulsar Escape.
    useEffect(() => {
        const fuera = event => {
            if (perfil.current?.open && !perfil.current.contains(event.target)) {
                perfil.current.open = false;
            }
        };
        const escape = event => {
            if (event.key === 'Escape' && perfil.current?.open) {
                perfil.current.open = false;
                perfil.current.querySelector('summary')?.focus();
            }
        };
        document.addEventListener('pointerdown', fuera);
        document.addEventListener('keydown', escape);
        return () => {
            document.removeEventListener('pointerdown', fuera);
            document.removeEventListener('keydown', escape);
        };
    }, []);

    const irAlContenido = event => {
        event.preventDefault();
        cerrarMenu();
        contenido.current?.focus();
        contenido.current?.scrollIntoView({ block: 'start' });
    };

    const seleccionarRuta = () => {
        if (dialogoMenu.current?.open) cerrarMenu();
    };

    const renderizarMenu = (movil) => (
        <>
                <div className="flex items-center justify-between gap-3 px-5 py-5 lg:px-6 lg:py-7 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-linear-to-br from-[#9254ED] to-[#5923AD] ring-1 ring-white/15 shadow-[0_4px_16px_rgba(120,57,210,0.35)] flex items-center justify-center shrink-0">
                            <Spade size={24} fill="white" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <span className="block text-xl font-extrabold tracking-tight">Dealer<span className="text-accent">Lab</span></span>
                            <span className="block text-[10px] font-medium tracking-wider text-purple-200/90">ACADEMIA PROFESIONAL</span>
                        </div>
                    </div>
                    {movil && (
                        <button type="button" aria-label="Cerrar menú principal" onClick={cerrarMenu}
                            className="size-11 shrink-0 flex items-center justify-center rounded-xl text-white hover:bg-white/10 focus-visible:outline-accent">
                            <X size={23} aria-hidden="true" />
                        </button>
                    )}
                </div>
                <nav aria-label="Menú principal" className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-5 space-y-5 lg:space-y-6">
                    {menu.map(grupo => (
                        <section key={grupo.titulo}>
                            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-purple-200/90">{grupo.titulo}</p>
                            <div className="space-y-1">
                                {grupo.opciones.map(opcion => {
                                    const Icono = opcion.icono;
                                    if (!opcion.ruta) {
                                        return (
                                            <div key={opcion.nombre} aria-disabled="true" title="Módulo en desarrollo"
                                                className="flex items-center gap-3 min-h-11 px-3 py-2.5 rounded-xl text-sm text-purple-100/80 cursor-not-allowed">
                                                <Icono size={19} className="shrink-0" aria-hidden="true" />
                                                <span className="flex-1">{opcion.nombre}<span className="sr-only">, en desarrollo</span></span>
                                                <LockKeyhole size={12} className="shrink-0 text-purple-200/60" aria-hidden="true" />
                                            </div>
                                        );
                                    }
                                    const activo = opcion.ruta.includes('?gestion=') ? esAdmin && pathname === '/admin' && gestion === opcion.ruta.split('=')[1] : opcion.ruta === '/admin' ? enAdminIntegral && !gestion : opcion.ruta.includes('?rendimiento=') ? enRendimiento && opcion.ruta.split('=')[1] === rendimiento : opcion.ruta.includes('?evaluacion=competencias') ? enCompetencias : opcion.ruta.includes('?evaluacion=fisica') ? enFisica : opcion.ruta.includes('?entrenar=')
                                        ? enEntrenamiento && opcion.ruta.split('=')[1] === modoEntrenamiento
                                        : opcion.ruta === '/academia' ? enAcademia : pathname === opcion.ruta && !enFisica && !enCompetencias && !enRendimiento && !(opcion.ruta === '/dashboard' && enEntrenamiento);
                                    return (
                                        <Link key={opcion.nombre} to={opcion.ruta} onClick={seleccionarRuta}
                                            className={`flex items-center gap-3 min-h-11 px-3 py-2.5 rounded-xl text-sm font-semibold motion-safe:transition-colors focus-visible:outline-accent ${activo ? 'bg-linear-to-r from-primary to-[#6528B5] text-white ring-1 ring-white/15 shadow-[0_5px_15px_rgba(120,57,210,0.25)]' : 'text-purple-100 hover:bg-white/10'}`} aria-current={activo ? 'page' : undefined}>
                                            <Icono size={19} className="shrink-0" aria-hidden="true" />
                                            <span>{opcion.nombre}</span>
                                        </Link>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </nav>
                <div className="shrink-0 p-4 border-t border-white/10 bg-black/10">
                    <button type="button" onClick={cerrarSesion}
                        className="flex items-center gap-3 w-full min-h-11 px-3 py-3 rounded-xl text-sm text-purple-100 hover:bg-white/10 motion-safe:transition-colors focus-visible:outline-accent">
                        <LogOut size={20} aria-hidden="true" /> Cerrar sesión
                    </button>
                    <p className="text-center text-[11px] text-purple-200 mt-4">DealerLab · v1.0.0</p>
                </div>
        </>
    );

    return (
        <div className="relative min-h-dvh flex flex-col bg-canvas lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:grid-rows-[auto_1fr_auto]">

            {/* ACCESO DIRECTO MEDIANTE TECLADO */}
            <a href="#contenido-principal" onClick={irAlContenido}
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-primary focus:shadow-panel">
                Saltar al contenido principal
            </a>

            {/* ENCABEZADO: visible antes del menu en moviles */}
            <header className="sticky top-0 z-20 flex min-w-0 items-center justify-between gap-2 bg-white/95 backdrop-blur-md border-b border-line shadow-[0_2px_12px_rgba(24,20,44,0.04)] px-3 sm:px-6 lg:px-8 py-3 lg:col-start-2 lg:row-start-1 self-start w-full">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <button ref={botonMenu} type="button"
                        aria-label={menuAbierto ? 'Cerrar menú principal' : 'Abrir menú principal'}
                        aria-expanded={menuAbierto} aria-controls="menu-movil" aria-haspopup="dialog"
                        onClick={abrirMenu}
                        className="lg:hidden size-11 shrink-0 rounded-xl bg-primary-light text-primary flex items-center justify-center hover:bg-purple-100">
                        {menuAbierto ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
                    </button>
                    <div className="flex items-center gap-1 lg:hidden shrink-0" aria-label="DealerLab">
                        <Spade size={19} className="text-primary" fill="currentColor" aria-hidden="true" />
                        <span className="font-bold text-sm sm:text-base text-ink">Dealer<span className="text-primary">Lab</span></span>
                    </div>
                    <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
                        <span className="flex items-center gap-2 text-muted"><LayoutDashboard size={16} className="text-primary" aria-hidden="true" /> Mi espacio</span>
                        <ChevronRight size={15} className="text-muted shrink-0" aria-hidden="true" />
                        <span className="font-medium text-ink">{esAdmin ? 'Administración' : enAcademia ? 'Academia' : enEntrenamiento ? 'Entrenamiento' : 'Dashboard'}</span>
                    </div>
                </div>
                {/* PERFIL: informacion real de la sesion, sin rutas ficticias */}
                <details ref={perfil} className="relative min-w-0 group">
                    <summary className="flex min-w-0 items-center gap-2 sm:gap-3 rounded-xl border border-transparent hover:border-line hover:bg-canvas px-1.5 sm:px-3 py-1.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden motion-safe:transition-colors" aria-label="Menú de cuenta">
                        <div className="size-10 rounded-xl bg-primary-light text-primary ring-1 ring-primary/10 flex items-center justify-center text-sm font-extrabold shrink-0" aria-hidden="true">{iniciales}</div>
                        <div className="hidden sm:block min-w-0">
                            <p className="text-sm font-semibold text-ink truncate max-w-48" title={usuario.nombre}>{usuario.nombre}</p>
                            <p className="text-xs text-muted">{rol}</p>
                        </div>
                        <ChevronDown size={15} className="hidden sm:block shrink-0 text-muted group-open:rotate-180 motion-safe:transition-transform" aria-hidden="true" />
                    </summary>
                    <div className="absolute z-30 right-0 top-full mt-2 w-[min(280px,calc(100vw-32px))] rounded-2xl border border-line bg-white shadow-panel p-3">
                        <div className="flex items-start gap-3 p-2">
                            <div className="size-10 rounded-xl bg-primary-light text-primary flex items-center justify-center font-bold shrink-0" aria-hidden="true">{iniciales}</div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-ink break-words">{usuario.nombre}</p>
                                <p className="text-xs text-muted break-all mt-1">{usuario.correo}</p>
                                <span className="badge badge-primary mt-2"><ShieldCheck size={13} aria-hidden="true" />{rol}</span>
                            </div>
                        </div>
                        <div className="border-t border-line mt-2 pt-2">
                            <button type="button" className="flex items-center gap-3 w-full min-h-11 px-3 rounded-xl text-sm font-semibold text-ink hover:bg-canvas" onClick={()=>{if(perfil.current)perfil.current.open=false;setCambioPassword(true);}}>Cambiar mi contraseña</button>
                            <button type="button" onClick={cerrarSesion} className="flex items-center gap-3 w-full min-h-11 px-3 rounded-xl text-sm font-semibold text-ink hover:bg-canvas motion-safe:transition-colors">
                                <LogOut size={18} className="text-primary" aria-hidden="true" /> Cerrar sesión
                            </button>
                        </div>
                    </div>
                </details>
            </header>

            {/* MENU DE ESCRITORIO */}
            <aside className="hidden lg:flex flex-col min-w-0 bg-linear-to-b from-secondary via-secondary to-[#211735] text-white border-r border-white/5 overflow-hidden lg:sticky lg:top-0 lg:h-dvh lg:col-start-1 lg:row-start-1 lg:row-span-3 lg:self-start">
                {renderizarMenu(false)}
            </aside>

            {/* MENU MOVIL: drawer modal con foco y cierre nativos */}
            <dialog ref={dialogoMenu} id="menu-movil" aria-label="Menú principal de DealerLab"
                onClose={alCerrarDialogo}
                onCancel={event => { event.preventDefault(); cerrarMenu(); }}
                onClick={event => { if (event.target === event.currentTarget) cerrarMenu(); }}
                className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-[min(86vw,320px)] max-w-none overflow-hidden border-0 bg-linear-to-b from-secondary via-secondary to-[#211735] p-0 text-white shadow-2xl backdrop:bg-black/65 lg:hidden">
                <div className="flex h-full min-h-0 flex-col">
                    {renderizarMenu(true)}
                </div>
            </dialog>

            {/* VISTAS DINAMICAS */}
            <main ref={contenido} id="contenido-principal" tabIndex={-1}
                className="flex-1 min-w-0 w-full p-4 sm:p-6 xl:p-8 scroll-mt-24 lg:col-start-2 lg:row-start-2">
                {enCatalogoAdmin && gestion==='usuarios' ? <GestionCuentas token={token} usuario={usuario}/> : enCatalogoAdmin ? <CatalogoAdmin key={gestion} token={token} entidad={gestion}/> : enAdminIntegral ? <AdministracionIntegral key={usuario.id_usuario} token={token} vista={gestion || "resumen"}/> : enRendimiento ? <RendimientoIntegral key={usuario.id_usuario} token={token} vista={rendimiento}/> : enCompetencias ? <PerfilCompetencias key={usuario.id_usuario} token={token}/> : enFisica ? <EvaluacionFisica key={usuario.id_usuario} token={token} esAdmin={esAdmin}/> : children}
            </main>
            {cambioPassword&&<DialogoCuenta modo="propia" token={token} onClose={()=>setCambioPassword(false)} onSaved={()=>{setCambioPassword(false);cerrarSesion();}}/>}
            <footer className="px-4 sm:px-6 py-5 text-center text-xs text-muted lg:col-start-2 lg:row-start-3">
                DealerLab · Plataforma de capacitación profesional
            </footer>
        </div>
    );
}
