import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { obtenerPerfil } from '../services/api.js';
import { leerToken, escribirToken, restaurarToken } from '../services/sesion.mjs';

const AuthContext = createContext(null);
function almacenamiento() { try { return window.sessionStorage; } catch { return null; } }

export function AuthProvider({ children }) {
    const [tokenInicial, setTokenInicial] = useState(() => leerToken(almacenamiento()));
    const [sesion, setSesion] = useState(null);
    const [estado, setEstado] = useState(() => tokenInicial ? 'restaurando' : 'listo');
    const [reintento, setReintento] = useState(0);
    const vigente = useRef(tokenInicial);
    const revision = useRef(0);
    const token = sesion?.token || null;

    const cerrarSesion = () => {
        revision.current++;
        vigente.current = null;
        escribirToken(almacenamiento(), null);
        setTokenInicial(null);
        setSesion(null);
        setEstado('listo');
    };

    useEffect(() => {
        const invalidar = event => { if (vigente.current && vigente.current === event.detail) cerrarSesion(); };
        window.addEventListener('dealerlab:sesion-invalida', invalidar);
        return () => window.removeEventListener('dealerlab:sesion-invalida', invalidar);
    }, []);

    useEffect(() => {
        if (!tokenInicial) return;
        let cancelado = false;
        const actual = revision.current;
        setEstado('restaurando');
        restaurarToken(tokenInicial, obtenerPerfil).then(resultado => {
            if (cancelado || revision.current !== actual || vigente.current !== tokenInicial) return;
            if (resultado.estado === 'autenticado') {
                setSesion(resultado.sesion);
                setTokenInicial(null);
                setEstado('listo');
            } else if (resultado.estado === 'invalida') cerrarSesion();
            else setEstado('error');
        });
        return () => { cancelado = true; };
    }, [tokenInicial, reintento]);

    const guardarSesion = async respuesta => {
        const actual = ++revision.current;
        const resultado = await restaurarToken(respuesta.token, obtenerPerfil);
        if (revision.current !== actual) return;
        if (resultado.estado !== 'autenticado') throw new Error('No fue posible verificar la sesión');
        vigente.current = respuesta.token;
        escribirToken(almacenamiento(), respuesta.token);
        setTokenInicial(null);
        setSesion(resultado.sesion);
        setEstado('listo');
    };

    useEffect(() => {
        if (!token) return;
        let cancelado = false;
        const verificar = async () => {
            try {
                const { usuario } = await obtenerPerfil(token);
                if (!cancelado && vigente.current === token) setSesion(s => s?.token === token ? { ...s, usuario } : s);
            } catch { /* 401 se comunica mediante el evento de api.js; un fallo de red no cierra sesión. */ }
        };
        const intervalo = setInterval(verificar, 60000);
        window.addEventListener('focus', verificar);
        return () => { cancelado = true; clearInterval(intervalo); window.removeEventListener('focus', verificar); };
    }, [token]);

    return <AuthContext.Provider value={{ usuario: sesion?.usuario || null, token, autenticado: Boolean(sesion), guardarSesion, cerrarSesion, estado, reintentarSesion: () => setReintento(x => x + 1) }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) throw new Error('useAuth debe utilizarse dentro de AuthProvider');
    return contexto;
}
