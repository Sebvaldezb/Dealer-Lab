// El JWT se conserva solo durante la vida de la pestaña. No se guarda la contraseña.
export const CLAVE_SESION = 'dealerlab:token';
export function leerToken(storage) {
    try { const valor = storage.getItem(CLAVE_SESION); return typeof valor === 'string' && valor ? valor : null; }
    catch { return null; }
}
export function escribirToken(storage, token) {
    try { if (token) storage.setItem(CLAVE_SESION, token); else storage.removeItem(CLAVE_SESION); }
    catch { /* Si el navegador bloquea el almacenamiento, se conserva solo en memoria. */ }
}
export async function restaurarToken(token, consultarPerfil) {
    if (!token) return { estado: 'sin-sesion' };
    try {
        const { usuario } = await consultarPerfil(token);
        if (!usuario?.id_usuario || !['participante', 'administrador'].includes(usuario.rol)) throw new Error('Perfil inválido');
        return { estado: 'autenticado', sesion: { token, usuario } };
    } catch (error) {
        return { estado: [401, 403].includes(error?.status) ? 'invalida' : 'error' };
    }
}
