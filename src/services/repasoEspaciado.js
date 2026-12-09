'use strict';
// Calendario de autoevaluación V1. No equivale a dominio certificado.
const VALORACIONES = Object.freeze(['otra_vez', 'dificil', 'bien']);
const INTERVALOS = Object.freeze([1, 3, 7, 14, 30].map(d => d * 1440));
function planificar(estado, valoracion) {
    if (!VALORACIONES.includes(valoracion)) throw new RangeError('Valoración inválida');
    const anterior = Number(estado?.racha || 0);
    if (!Number.isInteger(anterior) || anterior < 0 || anterior > INTERVALOS.length) throw new RangeError('Racha inválida');
    const racha = valoracion === 'bien' ? Math.min(anterior + 1, INTERVALOS.length) : valoracion === 'dificil' ? Math.max(0, anterior - 1) : 0;
    const minutos = valoracion === 'otra_vez' ? 10 : valoracion === 'dificil' ? 1440 : INTERVALOS[racha - 1];
    return { racha, minutos, error: valoracion === 'otra_vez' ? 1 : 0 };
}
module.exports = { VALORACIONES, planificar };
