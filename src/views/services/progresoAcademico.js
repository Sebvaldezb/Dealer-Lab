import { solicitar } from './api.js';
export const listarProgreso = (idJuego,token) => solicitar(`/progreso/juego/${encodeURIComponent(idJuego)}`,{token});
export const guardarProgreso = (id,estado,token) => solicitar(`/progreso/leccion/${encodeURIComponent(id)}`,{method:'PUT',body:{estado},token});
