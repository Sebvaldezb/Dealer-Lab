import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Login from './login.jsx';
import Main from './layouts/main.jsx';
const Dashboard = lazy(() => import('./dashboard.jsx'));
const AdminDashboard = lazy(() => import('./adminDashboard.jsx'));
const Academia = lazy(() => import('./academia.jsx'));
const LectorLeccion = lazy(() => import('./lectorLeccion.jsx'));

// Mantiene el layout y la protección de rutas durante la carga del módulo.
function VistaDiferida({ children }) {
    return <Suspense fallback={<div role="status" aria-live="polite" className="rounded-2xl border border-line bg-surface p-6 text-sm font-semibold text-muted">Cargando módulo…</div>}>
        {children}
    </Suspense>;
}

function rutaPorRol(rol) {
    return rol === 'administrador' ? '/admin' : '/dashboard';
}

function RutaProtegida({ rol, children }) {
    const { autenticado, usuario } = useAuth();
    if (!autenticado) return <Navigate to="/login" replace />;
    if (usuario.rol !== rol) return <Navigate to={rutaPorRol(usuario.rol)} replace />;
    return children;
}

function VistaLogin() {
    const { autenticado, usuario, guardarSesion } = useAuth();
    if (autenticado) return <Navigate to={rutaPorRol(usuario.rol)} replace />;
    return <Login onLogin={guardarSesion} />;
}

function Inicio() {
    const { autenticado, usuario } = useAuth();
    return <Navigate to={autenticado ? rutaPorRol(usuario.rol) : '/login'} replace />;
}

function Rutas() {
    const { estado, reintentarSesion, cerrarSesion } = useAuth();
    // No redirigir antes de validar el JWT, así se conserva la URL original al recargar.
    if (estado !== 'listo') return <main className="min-h-dvh grid place-items-center bg-secondary text-white p-4">
        <section className="w-full max-w-md rounded-3xl bg-[#18142C] border border-white/15 p-8 text-center" aria-live="polite">
            <h1 className="text-3xl font-extrabold">Dealer<span className="text-accent">Lab</span></h1>
            {estado === 'restaurando' ? <p role="status" className="mt-4">Verificando tu sesión…</p> : <>
                <p role="alert" className="mt-4">No pudimos comprobar tu sesión. Revisa que Express esté funcionando.</p>
                <button type="button" className="btn btn-primary w-full mt-5" onClick={reintentarSesion}>Reintentar</button>
                <button type="button" className="mt-4 underline text-purple-100" onClick={cerrarSesion}>Volver al inicio de sesión</button>
            </>}
        </section>
    </main>;
    return (
        <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/login" element={<VistaLogin />} />
            <Route path="/dashboard" element={
                <RutaProtegida rol="participante"><Main><VistaDiferida><Dashboard /></VistaDiferida></Main></RutaProtegida>
            } />
            <Route path="/academia/:idJuego/leccion/:idLeccion" element={
                <RutaProtegida rol="participante"><Main><VistaDiferida><LectorLeccion /></VistaDiferida></Main></RutaProtegida>
            } />
            <Route path="/academia/:idJuego?" element={
                <RutaProtegida rol="participante"><Main><VistaDiferida><Academia /></VistaDiferida></Main></RutaProtegida>
            } />
            <Route path="/admin" element={
                <RutaProtegida rol="administrador"><Main><VistaDiferida><AdminDashboard /></VistaDiferida></Main></RutaProtegida>
            } />
            <Route path="*" element={<Inicio />} />
        </Routes>
    );
}

export default function Home() {
    return <BrowserRouter><AuthProvider><Rutas /></AuthProvider></BrowserRouter>;
}
