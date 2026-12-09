import React, { useEffect, useState } from 'react';
import {
    Users, UserCheck, UserX, Layers, ShieldCheck, Spade,
    Settings, BookOpen, ListChecks, ClipboardCheck, ChartNoAxesCombined,
    ArrowRight, LoaderCircle, CircleAlert, RefreshCw, LockKeyhole, Activity
} from 'lucide-react';
import InstructorBlackjack from './components/InstructorBlackjack.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { listarUsuarios, listarJuegos } from './services/api.js';
import { Skeleton, UsuariosSkeleton } from './components/LoadingSkeleton.jsx';
import fondoCasino from './assets/casino/hero-casino.webp';
import cartasPremium from './assets/casino/blackjack.webp';

// =============================================
// HERRAMIENTAS ADMINISTRATIVAS
// =============================================
const herramientas = [
    { titulo: 'Gestión de usuarios', descripcion: 'Administra las cuentas de los participantes.', icono: Users },
    { titulo: 'Gestión de juegos', descripcion: 'Configura los módulos de entrenamiento.', icono: Spade },
    { titulo: 'Variantes', descripcion: 'Administra las reglas y modalidades de juego.', icono: Settings },
    { titulo: 'Contenido educativo', descripcion: 'Gestiona las lecciones y procedimientos.', icono: BookOpen },
    { titulo: 'Ejercicios', descripcion: 'Configura las actividades de entrenamiento.', icono: ListChecks },
    { titulo: 'Evaluaciones', descripcion: 'Supervisa el rendimiento de los participantes.', icono: ClipboardCheck },
    { titulo: 'Estadísticas generales', descripcion: 'Consulta los indicadores de rendimiento.', icono: ChartNoAxesCombined }
];

// =============================================
// COMPONENTES VISUALES
// =============================================
function TarjetaEstadistica({ icono: Icono, titulo, valor, descripcion, cargando }) {
    return (
        <article className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-linear-to-r from-primary via-accent to-transparent" />
            <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 pt-1 text-sm font-semibold text-muted">{titulo}</p>
                <div className="size-11 shrink-0 rounded-xl bg-linear-to-br from-primary-light to-[#E4D7FC] text-primary flex items-center justify-center">
                    <Icono size={22} aria-hidden="true" />
                </div>
            </div>
            {cargando ? <Skeleton className="mt-2 h-10 w-20" /> : (
                <p className="mt-2 text-4xl font-extrabold tracking-tight text-ink tabular-nums">{valor}</p>
            )}
            <p className="mt-2 text-xs text-muted">{descripcion}</p>
        </article>
    );
}

function TarjetaHerramienta({ herramienta }) {
    const Icono = herramienta.icono;
    const esJuegos = herramienta.titulo === 'Gestión de juegos';
    return (
        <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-shadow duration-200 hover:shadow-panel motion-reduce:transition-none">
            <div className="relative isolate flex min-h-28 items-center justify-center overflow-hidden bg-[#18142C]">
                <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 50% 75%, #533184 0%, #211630 58%, #18142C 100%)' }} />
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-accent/70 to-transparent" />
                {esJuegos ? (
                    <img src={cartasPremium} alt="" className="h-28 w-full max-w-56 object-contain p-1 select-none" loading="lazy" draggable={false} />
                ) : (
                    <div className="relative flex size-16 items-center justify-center rounded-2xl border border-accent/40 bg-linear-to-br from-white/15 to-primary/20 text-purple-100 shadow-lg">
                        <Icono size={31} strokeWidth={1.65} aria-hidden="true" />
                    </div>
                )}
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
                <p className="text-[11px] uppercase tracking-[0.12em] font-bold text-primary">Gestión de plataforma</p>
                <h3 className="mt-1 font-bold tracking-tight text-ink">{herramienta.titulo}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{herramienta.descripcion}</p>
                <div className="mt-4 border-t border-line pt-3">
                    <button type="button" disabled className="btn min-h-11 w-full border border-line bg-canvas text-muted disabled:opacity-100">
                        <LockKeyhole size={16} aria-hidden="true" /> Próximamente
                    </button>
                </div>
            </div>
        </article>
    );
}

// =============================================
// PANELES DE INFORMACION ADMINISTRATIVA
// =============================================
// Estilos explicitos para evitar depender de .card, .section-title
// y .data-table en los paneles de este dashboard.
const clasesPanel = 'flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6';

function EncabezadoPanel({ id, icono: Icono, titulo, descripcion, children }) {
    return (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div className="flex min-w-0 flex-1 items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <Icono size={22} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                    <h2 id={id} className="text-base font-bold leading-snug tracking-tight text-ink sm:text-lg">{titulo}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{descripcion}</p>
                </div>
            </div>
            {children}
        </header>
    );
}

// Grafica real de cuentas, no de rendimiento ni de actividad en tiempo real.
function EstadoParticipantes({ activos, inactivos, disponible }) {
    const total = activos + inactivos;
    const porcentaje = disponible && total > 0 ? activos / total * 100 : 0;
    const etiqueta = disponible
        ? `${total} participantes: ${activos} activos y ${inactivos} inactivos.`
        : 'Información no disponible';

    return (
        <section className={clasesPanel} aria-labelledby="estado-participantes">
            <EncabezadoPanel id="estado-participantes" icono={Users} titulo="Estado de participantes" descripcion="Distribución de cuentas habilitadas y deshabilitadas." />
            <div className="grid flex-1 grid-cols-1 items-center gap-5 py-6 min-[400px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div className="relative mx-auto size-36 shrink-0 sm:size-40" role="img" aria-label={etiqueta}>
                    <svg viewBox="0 0 120 120" className="size-full" aria-hidden="true" focusable="false">
                        <defs>
                            <linearGradient id="admin-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#A78BFA" />
                                <stop offset="100%" stopColor="#6528B5" />
                            </linearGradient>
                        </defs>
                        <circle cx="60" cy="60" r="48" fill="none" stroke={disponible && total > 0 ? '#D1D5DB' : '#E7E3EF'} strokeWidth="12" />
                        {disponible && total > 0 && activos > 0 && (
                            <circle cx="60" cy="60" r="48" fill="none" stroke="url(#admin-ring-gradient)" strokeWidth="12" pathLength="100" strokeDasharray={`${porcentaje} ${100 - porcentaje}`} transform="rotate(-90 60 60)" />
                        )}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
                        <span className="text-3xl font-extrabold tracking-tight text-ink tabular-nums">{disponible && total > 0 ? `${Math.round(porcentaje)}%` : '—'}</span>
                        <span className="text-xs font-medium text-muted">Habilitados</span>
                    </div>
                </div>
                <div className="grid min-w-0 grid-cols-2 gap-2 min-[400px]:grid-cols-1">
                    <div className="min-w-0 rounded-xl border border-line bg-canvas p-3">
                        <p className="flex items-center gap-2 text-xs font-medium text-muted sm:text-sm"><UserCheck size={17} className="shrink-0 text-primary" aria-hidden="true" /> Activos</p>
                        <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{disponible ? activos : '—'}</p>
                    </div>
                    <div className="min-w-0 rounded-xl border border-line bg-canvas p-3">
                        <p className="flex items-center gap-2 text-xs font-medium text-muted sm:text-sm"><UserX size={17} className="shrink-0" aria-hidden="true" /> Inactivos</p>
                        <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{disponible ? inactivos : '—'}</p>
                    </div>
                </div>
            </div>
            <footer className="border-t border-line pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-muted">Total de participantes</span>
                    <span className="text-lg font-bold text-ink tabular-nums">{disponible ? total : '—'}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                    {!disponible ? 'Información pendiente de cargar.' : total === 0 ? 'Todavía no hay participantes registrados.' : 'Los estados corresponden a la habilitación de las cuentas, no a usuarios conectados.'}
                </p>
            </footer>
        </section>
    );
}

// Se habilitara con los endpoints de estadisticas (etapa 11).
function RendimientoPendiente() {
    return (
        <section className={clasesPanel} aria-labelledby="rendimiento-general">
            <EncabezadoPanel id="rendimiento-general" icono={Activity} titulo="Rendimiento general" descripcion="Seguimiento de prácticas y evaluaciones." />
            <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                <div className="mb-3 flex size-14 items-center justify-center rounded-2xl border border-[#E4D7FC] bg-primary-light text-primary">
                    <ChartNoAxesCombined size={28} aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-ink">Estadísticas pendientes</p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Las gráficas se habilitarán cuando integremos los intentos, calificaciones y tiempos de entrenamiento.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 border-t border-line pt-4 min-[360px]:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-line bg-canvas p-3 sm:p-4"><p className="text-xs font-medium leading-relaxed text-muted">Precisión promedio</p><p className="mt-1 text-2xl font-bold text-ink">—</p></div>
                <div className="min-w-0 rounded-xl border border-line bg-canvas p-3 sm:p-4"><p className="text-xs font-medium leading-relaxed text-muted">Prácticas registradas</p><p className="mt-1 text-2xl font-bold text-ink">—</p></div>
            </div>
        </section>
    );
}

// =============================================
// DASHBOARD ADMINISTRATIVO
// =============================================
export default function AdminDashboard() {
    const { usuario, token } = useAuth();
    const [usuarios, setUsuarios] = useState([]);
    const [juegos, setJuegos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);

    // Consultar informacion real de MySQL mediante la API protegida.
    useEffect(() => {
        let cancelado = false;
        const cargarDatos = async () => {
            setCargando(true);
            setError('');
            try {
                const [respuestaUsuarios, respuestaJuegos] = await Promise.all([
                    listarUsuarios(token), listarJuegos(token)
                ]);
                const listaUsuarios = Array.isArray(respuestaUsuarios) ? respuestaUsuarios : respuestaUsuarios?.usuarios;
                const listaJuegos = Array.isArray(respuestaJuegos) ? respuestaJuegos : respuestaJuegos?.juegos;
                if (!Array.isArray(listaUsuarios) || !Array.isArray(listaJuegos)) {
                    throw new Error('Formato de respuesta inesperado');
                }
                if (!cancelado) {
                    setUsuarios(listaUsuarios);
                    setJuegos(listaJuegos);
                }
            } catch (err) {
                if (!cancelado) setError('No fue posible cargar la información administrativa.');
            } finally {
                if (!cancelado) setCargando(false);
            }
        };
        if (token) cargarDatos();
        return () => { cancelado = true; };
    }, [token, intento]);

    const participantes = usuarios.filter(item => item.rol === 'participante');
    const participantesActivos = participantes.filter(item => Number(item.activo) === 1).length;
    const participantesInactivos = participantes.filter(item => Number(item.activo) === 0).length;
    // El endpoint listarJuegos ya filtra los registros activos.
    const juegosActivos = juegos.length;
    const usuariosRecientes = [...usuarios].sort((a, b) => b.id_usuario - a.id_usuario).slice(0, 5);
    const disponible = !cargando && !error;
    const mostrarValor = valor => disponible ? valor : '—';

    return (
        <div className="mx-auto w-full max-w-[1440px] space-y-7">
            {/* ENCABEZADO */}
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="page-title break-words">Panel de administración</h1>
                    <p className="page-subtitle break-words">Bienvenido, {usuario.nombre}. Gestiona tu plataforma de capacitación.</p>
                </div>
                <button type="button" className="btn btn-outline min-h-11" disabled={cargando} onClick={() => setIntento(actual => actual + 1)}>
                    <RefreshCw size={17} className={cargando ? 'animate-spin' : ''} aria-hidden="true" /> Actualizar datos
                </button>
            </header>

            {/* BANNER PREMIUM+: COMPOSICION ADAPTADA A MOVIL */}
            <section className="relative isolate overflow-hidden rounded-3xl border border-[#35234F] bg-secondary text-white shadow-panel">
                <div className="grid items-stretch md:grid-cols-[1.1fr_1fr]">
                    <div className="relative isolate flex min-w-0 flex-col justify-center px-5 py-6 sm:px-8 sm:py-7 xl:px-10 xl:py-9">
                        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: 'radial-gradient(ellipse at 0% 0%, #422568 0%, transparent 78%)' }} />
                        <p className="inline-flex self-start items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-purple-100"><ShieldCheck size={17} aria-hidden="true" /> Administración DealerLab</p>
                        <h2 className="mt-3 text-3xl lg:text-4xl font-extrabold tracking-tight leading-[1.15]">Centro de <span className="text-accent">administración.</span></h2>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-purple-100 sm:text-base">Gestiona participantes, recursos de entrenamiento y evaluaciones desde un solo lugar.</p>
                        <a href="#herramientas" className="btn btn-primary mt-5 min-h-11 self-start bg-linear-to-r from-primary to-[#6528B5] hover:brightness-110 focus-visible:outline-accent motion-reduce:transition-none">Herramientas administrativas <ArrowRight size={17} className="shrink-0" aria-hidden="true" /></a>
                        <a href="#instructor-blackjack" className="mt-3 self-start text-sm font-semibold text-purple-100 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent">Seguimiento académico de Blackjack y Texas Hold’em</a>
                    </div>
                    <div className="relative h-28 overflow-hidden sm:h-40 md:h-auto md:min-h-56" aria-hidden="true">
                        <img src={fondoCasino} alt="" className="absolute inset-0 size-full object-cover object-right select-none" draggable={false} />
                        <div className="absolute inset-0 bg-linear-to-b from-[#18142C]/75 via-transparent to-[#18142C]/15 md:bg-linear-to-r md:from-[#18142C] md:via-[#18142C]/10 md:to-transparent" />
                    </div>
                </div>
            </section>

            {cargando && <p role="status" className="flex items-center gap-2 text-sm text-muted"><LoaderCircle size={18} className="animate-spin text-primary" aria-hidden="true" /> Cargando información administrativa...</p>}
            {!cargando && error && <div role="alert" className="alert alert-danger"><CircleAlert size={20} className="shrink-0" aria-hidden="true" />{error}</div>}

            {/* INDICADORES REALES */}
            <section aria-label="Indicadores administrativos" aria-busy={cargando} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <TarjetaEstadistica cargando={cargando} icono={Users} titulo="Usuarios registrados" valor={mostrarValor(usuarios.length)} descripcion="Total de cuentas" />
                <TarjetaEstadistica cargando={cargando} icono={UserCheck} titulo="Participantes activos" valor={mostrarValor(participantesActivos)} descripcion="Cuentas habilitadas" />
                <TarjetaEstadistica cargando={cargando} icono={UserX} titulo="Participantes inactivos" valor={mostrarValor(participantesInactivos)} descripcion="Cuentas deshabilitadas" />
                <TarjetaEstadistica cargando={cargando} icono={Layers} titulo="Módulos activos" valor={mostrarValor(juegosActivos)} descripcion="Áreas de entrenamiento" />
            </section>

            {/* ESTADO DE CUENTAS Y RENDIMIENTO */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <EstadoParticipantes activos={participantesActivos} inactivos={participantesInactivos} disponible={disponible} />
                <RendimientoPendiente />
            </div>

            <InstructorBlackjack token={token} />

            {/* USUARIOS RECIENTES */}
            <section className={`${clasesPanel} gap-5`} aria-busy={cargando} aria-labelledby="usuarios-recientes">
                <EncabezadoPanel id="usuarios-recientes" icono={Users} titulo="Usuarios registrados recientemente" descripcion="Últimas cinco cuentas por identificador de registro.">
                    {disponible && <span className="shrink-0 rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">{usuarios.length} {usuarios.length === 1 ? 'cuenta' : 'cuentas'}</span>}
                </EncabezadoPanel>
                {cargando && <UsuariosSkeleton />}
                {!cargando && error && <p className="text-sm leading-relaxed text-muted">No hay información disponible. Utiliza Actualizar datos para reintentar.</p>}
                {disponible && (
                    <div className="min-w-0 max-w-full overflow-x-auto rounded-xl border border-line bg-white focus-visible:outline-2 focus-visible:outline-primary" tabIndex={0} role="region" aria-label="Tabla de usuarios recientes">
                        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                            <thead className="bg-canvas text-muted">
                                <tr>
                                    <th scope="col" className="px-4 py-4 font-semibold sm:px-5">Usuario</th>
                                    <th scope="col" className="px-4 py-4 font-semibold sm:px-5">Correo electrónico</th>
                                    <th scope="col" className="px-4 py-4 font-semibold sm:px-5">Rol</th>
                                    <th scope="col" className="px-4 py-4 font-semibold sm:px-5">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuariosRecientes.length === 0 && <tr><td colSpan={4} className="border-t border-line px-5 py-8 text-center text-muted">No hay usuarios registrados.</td></tr>}
                                {usuariosRecientes.map(item => (
                                    <tr key={item.id_usuario} className="border-t border-line transition-colors hover:bg-canvas/70 motion-reduce:transition-none">
                                        <td className="px-4 py-4 align-middle sm:px-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary"><span className="text-xs font-bold" aria-hidden="true">{String(item.nombre || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(palabra => palabra[0].toUpperCase()).join('') || 'U'}</span></div>
                                                <span className="min-w-0 font-semibold leading-relaxed text-ink wrap-break-word">{item.nombre}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 align-middle text-muted break-all sm:px-5">{item.correo}</td>
                                        <td className="px-4 py-4 align-middle sm:px-5"><span className="inline-flex rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold capitalize text-primary">{item.rol}</span></td>
                                        <td className="px-4 py-4 align-middle sm:px-5">
                                            {Number(item.activo) === 1 ? (
                                                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success"><UserCheck size={14} aria-hidden="true" /> Activo</span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-danger-light px-3 py-1.5 text-xs font-semibold text-danger"><UserX size={14} aria-hidden="true" /> Inactivo</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {disponible && <p className="text-xs leading-relaxed text-muted">Mostrando {usuariosRecientes.length} de {usuarios.length} cuentas. Los datos se actualizan desde la API.</p>}
            </section>

            {/* HERRAMIENTAS ADMINISTRATIVAS */}
            <section id="herramientas" className="space-y-4 scroll-mt-24">
                <header><h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">Herramientas administrativas</h2><p className="page-subtitle">Los accesos de gestión se habilitarán al implementar sus pantallas.</p></header>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {herramientas.map(herramienta => <TarjetaHerramienta key={herramienta.titulo} herramienta={herramienta} />)}
                </div>
            </section>
        </div>
    );
}
