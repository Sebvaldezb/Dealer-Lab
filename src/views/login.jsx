import React, { useState } from 'react';
import {
    Spade, Mail, LockKeyhole, Eye, EyeOff, ArrowRight,
    ShieldCheck, LoaderCircle, CircleAlert, Target, Timer,
    ChartNoAxesCombined, UserRound
} from 'lucide-react';
import { iniciarSesion, registrarParticipante } from './services/api.js';
import fondoCasino from './assets/login-casino.webp';

// =============================================
// DEALERLAB - INICIO DE SESION
// =============================================
export default function Login({ onLogin }) {
    const [registro, setRegistro] = useState(false);
    const [nombre, setNombre] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [aviso, setAviso] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const manejarLogin = async (event) => {
        event.preventDefault();
        if (cargando) return;
        setError('');
        setAviso('');
        if (registro && (!nombre.trim() || password !== confirmacion || password.length < 12 || new TextEncoder().encode(password).length > 72)) {
            setError('Escribe tu nombre y una contraseña de al menos 12 caracteres (máximo 72 bytes). Ambas contraseñas deben coincidir.');
            return;
        }
        if (!correo.trim() || !password) {
            setError('Completa todos los campos.');
            return;
        }
        setCargando(true);
        try {
            if (registro) {
                await registrarParticipante(nombre.trim(), correo.trim(), password);
                setRegistro(false); setNombre(''); setPassword(''); setConfirmacion(''); setMostrarPassword(false);
                setAviso('Cuenta creada correctamente. Inicia sesión con tu correo y contraseña.');
                return;
            }
            const respuesta = await iniciarSesion(correo.trim(), password);
            setPassword('');
            await onLogin(respuesta);
        } catch (err) {
            if (err.status === 401) {
                setError('Correo o contraseña incorrectos, o cuenta inactiva.');
            } else if (err.status === 429) {
                setError('Demasiados intentos. Intenta nuevamente más tarde.');
            } else if ([400, 409].includes(err.status)) {
                setError(err.message);
            } else {
                setError(registro ? 'No fue posible crear la cuenta. Intenta nuevamente.' : 'No fue posible iniciar sesión. Intenta nuevamente.');
            }
        } finally {
            setCargando(false);
        }
    };

    return (
        <main className="relative isolate min-h-dvh flex flex-col bg-secondary text-white overflow-hidden">
            {/* FONDO CINEMATOGRAFICO */}
            <div aria-hidden="true" className="hidden md:block absolute inset-0 -z-20 bg-cover bg-center"
                style={{ backgroundImage: `url(${fondoCasino})` }} />
            <div aria-hidden="true" className="hidden md:block absolute inset-0 -z-10 bg-[#100C20]/25" />

            {/* CABECERA MOVIL: se conserva todo el ancho de la escena de casino */}
            <div aria-hidden="true" className="relative w-full shrink-0 md:hidden">
                <img src={fondoCasino} alt="" draggable={false}
                    className="block w-full h-auto select-none" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-secondary to-transparent" />
            </div>

            {/* FORMULARIO CENTRAL */}
            <div className="relative flex flex-1 items-start justify-center px-3 py-0 pb-4 sm:px-6 md:items-center md:px-8 md:py-10">
                <section aria-labelledby="titulo-login"
                    className="w-full max-w-[440px] rounded-3xl border border-white/15 bg-[#18142C] md:bg-[#18142C]/90 md:backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.55)] px-4 py-5 sm:px-8 md:px-10 md:py-9">
                    <header className="text-center">
                        <div className="mx-auto size-12 md:size-16 flex items-center justify-center text-white rounded-2xl bg-linear-to-br from-primary to-[#4C1D95] shadow-[0_8px_32px_rgba(120,57,210,0.38)]">
                            <Spade size={36} className="size-7 md:size-9" fill="currentColor" aria-hidden="true" />
                        </div>
                        <h1 id="titulo-login" className="mt-2 md:mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight">
                            Dealer<span className="text-accent">Lab</span>
                        </h1>
                        <p className="mt-2 md:mt-3 text-lg font-semibold">{registro ? 'Crea tu cuenta' : 'Bienvenido de nuevo'}</p>
                        <p className="mt-1 text-sm leading-relaxed text-purple-100/85">
                            {registro ? 'Regístrate como participante para comenzar tu entrenamiento.' : 'Inicia sesión para continuar con tu entrenamiento.'}
                        </p>
                    </header>

                    {aviso && <p role="status" className="mt-5 rounded-xl border border-white/20 bg-white/10 p-3 text-sm text-purple-50">{aviso}</p>}
                    {error && (
                        <div className="alert alert-danger mt-5" role="alert">
                            <CircleAlert size={20} className="shrink-0" aria-hidden="true" />
                            <span className="min-w-0 wrap-break-word">{error}</span>
                        </div>
                    )}

                    <form onSubmit={manejarLogin} className="mt-5 space-y-4 md:mt-7 md:space-y-5" aria-busy={cargando}>
                        {registro && <div className="form-group">
                            <label htmlFor="nombre" className="text-sm font-medium text-purple-50">Nombre completo</label>
                            <div className="relative">
                                <UserRound size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
                                <input id="nombre" name="nombre" className="form-input pl-12 min-h-12 text-base sm:text-sm" autoComplete="name" maxLength={120} value={nombre} onChange={e => setNombre(e.target.value)} disabled={cargando} required />
                            </div>
                        </div>}
                        <div className="form-group">
                            <label htmlFor="correo" className="text-sm font-medium text-purple-50">Correo electrónico</label>
                            <div className="relative">
                                <Mail size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
                                <input id="correo" name="correo" type="email" className="form-input pl-12 min-h-12 text-base sm:text-sm placeholder:text-gray-600"
                                    placeholder="usuario@correo.com" autoComplete="username" maxLength={150}
                                    value={correo} onChange={e => setCorreo(e.target.value)} disabled={cargando} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="password" className="text-sm font-medium text-purple-50">Contraseña</label>
                            <div className="relative">
                                <LockKeyhole size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" aria-hidden="true" />
                                <input id="password" name="password" type={mostrarPassword ? 'text' : 'password'}
                                    className="form-input pl-12 pr-14 min-h-12 text-base sm:text-sm placeholder:text-gray-600" placeholder="Ingresa tu contraseña"
                                    autoComplete={registro ? 'new-password' : 'current-password'} minLength={registro ? 12 : undefined} value={password}
                                    onChange={e => setPassword(e.target.value)} disabled={cargando} required />
                                <button type="button" aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    className="absolute right-1 top-1/2 -translate-y-1/2 size-11 flex items-center justify-center rounded-lg text-muted hover:text-primary focus-visible:outline-offset-0"
                                    onClick={() => setMostrarPassword(actual => !actual)}>
                                    {mostrarPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                                </button>
                            </div>
                        </div>
                        {registro && <div className="form-group">
                            <label htmlFor="confirmacion" className="text-sm font-medium text-purple-50">Confirmar contraseña</label>
                            <input id="confirmacion" name="confirmacion" type={mostrarPassword ? 'text' : 'password'} className="form-input min-h-12 text-base sm:text-sm" autoComplete="new-password" value={confirmacion} onChange={e => setConfirmacion(e.target.value)} disabled={cargando} required />
                            <p className="text-xs text-purple-100/85">Mínimo 12 caracteres; máximo 72 bytes.</p>
                        </div>}
                        <button type="submit" disabled={cargando}
                            className="btn btn-primary w-full min-h-12 bg-linear-to-r from-[#7839D2] to-[#6528B5] hover:brightness-110 focus-visible:outline-accent">
                            {cargando ? <><LoaderCircle size={20} className="animate-spin" aria-hidden="true" /> {registro ? 'Creando cuenta…' : 'Iniciando sesión…'}</> : <>{registro ? 'Crear cuenta' : 'Iniciar sesión'} <ArrowRight size={19} aria-hidden="true" /></>}
                        </button>
                    </form>
                    <div className="mt-5 text-center text-sm text-purple-100/85">
                        {registro ? '¿Ya tienes cuenta?' : '¿Todavía no tienes cuenta?'}{' '}
                        <button type="button" disabled={cargando} className="font-semibold text-accent underline underline-offset-4" onClick={() => { setRegistro(v => !v); setError(''); setAviso(''); setPassword(''); setConfirmacion(''); setMostrarPassword(false); }}>
                            {registro ? 'Iniciar sesión' : 'Crear cuenta'}
                        </button>
                    </div>
                    <div className="mt-5 flex items-center justify-center gap-2 text-xs text-purple-100/85">
                        <ShieldCheck size={16} aria-hidden="true" /> Acceso a tu cuenta de capacitación
                    </div>
                    <div className="mt-4 md:mt-6 border-t border-white/15 pt-4 md:pt-5 text-center">
                        <p className="text-sm font-semibold">Entrena. Aprende. <span className="text-accent">Domina.</span></p>
                        <p className="mt-2 text-xs text-purple-100/75">DealerLab · Plataforma de capacitación profesional</p>
                    </div>
                </section>
            </div>

            {/* BENEFICIOS DEL SISTEMA */}
            <footer className="px-4 pb-4 md:pb-7 text-center">
                <div className="hidden sm:flex flex-wrap justify-center items-center gap-x-8 gap-y-3 text-xs font-medium text-purple-50">
                    <span className="inline-flex items-center gap-2"><Target size={17} className="text-accent" aria-hidden="true" /> Ejercicios especializados</span>
                    <span className="inline-flex items-center gap-2"><Timer size={17} className="text-accent" aria-hidden="true" /> Entrenamiento de habilidades</span>
                    <span className="inline-flex items-center gap-2"><ChartNoAxesCombined size={17} className="text-accent" aria-hidden="true" /> Seguimiento de rendimiento</span>
                </div>
                <p className="mt-3 text-xs text-purple-100/75">DealerLab · Versión 1.0.0</p>
            </footer>
        </main>
    );
}
