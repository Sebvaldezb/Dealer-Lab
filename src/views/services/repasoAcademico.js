import { solicitar } from './api.js';
export const cargarRepaso = (token,signal) => solicitar('/repaso/blackjack',{token,signal});
export const valorarTarjeta = (id,valoracion,revision,token) => solicitar(`/repaso/blackjack/${encodeURIComponent(id)}`,{method:'POST',body:{valoracion,revision},token});

export const cargarRepasoHoldem = (token,signal) => solicitar('/repaso/holdem',{token,signal});
export const valorarTarjetaHoldem = (id,valoracion,revision,token) => solicitar(`/repaso/holdem/${encodeURIComponent(id)}`,{method:'POST',body:{valoracion,revision},token});
