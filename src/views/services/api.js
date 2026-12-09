
// =============================================
// DEALERLAB - SERVICIO CENTRALIZADO DE API REST
// =============================================

const API_URL = '/api';

// =============================================
// SOLICITUD HTTP
// =============================================

export async function solicitar(
    ruta,
    {
        method = 'GET',
        body,
        token,
        signal
    } = {}
) {

    const headers = {
        Accept: 'application/json'
    };

    // Configurar cuerpo JSON

    if (body !== undefined) {

        headers['Content-Type'] = 'application/json';

    }

    // Incorporar token JWT

    if (token) {

        headers.Authorization = `Bearer ${token}`;

    }

    // Realizar solicitud

    const respuesta = await fetch(`${API_URL}${ruta}`, {

        method,
        cache: token ? 'no-store' : 'default',
        headers,
        signal,

        body: body !== undefined
            ? JSON.stringify(body)
            : undefined

    });

    // Detectar sesiones invalidadas por el servidor

    if (respuesta.status === 401 && token) {

        window.dispatchEvent(
            new CustomEvent('dealerlab:sesion-invalida', {
                detail: token
            })
        );

    }

    // Procesar respuesta

    const tipoContenido =
        respuesta.headers.get('content-type') || '';

    const datos = tipoContenido.includes('application/json')
        ? await respuesta.json()
        : null;

    // Gestionar errores HTTP

    if (!respuesta.ok) {

        const error = new Error(
            datos?.mensaje ||
            `Error HTTP ${respuesta.status}`
        );

        error.status = respuesta.status;

        throw error;

    }

    // Validar respuesta JSON

    if (datos === null) {

        throw new Error(
            'El servidor no devolvio una respuesta JSON valida'
        );

    }

    return datos;

}

// =============================================
// ESTADO DEL SERVIDOR
// =============================================

export const comprobarServidor = (signal) => {

    return solicitar('/health', { signal });

};

// =============================================
// AUTENTICACION
// =============================================

export const iniciarSesion = (correo, password) => {

    return solicitar('/auth/login', {

        method: 'POST',

        body: {
            correo,
            password
        }

    });

};

export const registrarParticipante = (nombre, correo, password) => solicitar('/auth/registro', {
    method: 'POST', body: { nombre, correo, password }
});

export const obtenerPerfil = (token) => {

    return solicitar('/auth/perfil', {
        token
    });

};

// =============================================
// SERVICIOS DE JUEGOS
// =============================================

export const listarJuegos = (token) => {

    return solicitar('/juegos/listar', {
        token
    });

};

export const consultarJuego = (id, token) => {

    return solicitar(
        `/juegos/${encodeURIComponent(id)}`,
        { token }
    );

};

// =============================================
// SERVICIOS DE VARIANTES
// =============================================

export const listarVariantes = (token) => {

    return solicitar('/variantes/listar', {
        token
    });

};

export const listarVariantesPorJuego = (idJuego, token) => {

    return solicitar(
        `/variantes/juego/${encodeURIComponent(idJuego)}`,
        { token }
    );

};

export const consultarVariante = (id, token) => {

    return solicitar(
        `/variantes/${encodeURIComponent(id)}`,
        { token }
    );

};

// =============================================
// SERVICIOS DE LECCIONES
// =============================================

export const listarLecciones = (token) => {

    return solicitar('/lecciones/listar', {
        token
    });

};

export const listarLeccionesPorJuego = (idJuego, token) => {

    return solicitar(
        `/lecciones/juego/${encodeURIComponent(idJuego)}`,
        { token }
    );

};

export const listarLeccionesPorVariante = (idVariante, token) => {

    return solicitar(
        `/lecciones/variante/${encodeURIComponent(idVariante)}`,
        { token }
    );

};

export const consultarLeccion = (id, token) => {

    return solicitar(
        `/lecciones/${encodeURIComponent(id)}`,
        { token }
    );

};

// =============================================
// ADMINISTRACION DE USUARIOS
// =============================================

export const listarUsuarios = (token) => {

    return solicitar('/usuarios/listar', {
        token
    });

};
