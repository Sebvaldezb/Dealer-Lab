// Primero vencidas, luego nuevas; las programadas a futuro no entran a la cola.
export function colaRepaso(tarjetas, estados, categoria='todas', ahora=Date.now()) {
    const lista=tarjetas.filter(t=>categoria==='todas'||t.categoria===categoria);
    const vencidas=lista.filter(t=>estados[t.id] && Number(estados[t.id].proxima_ms)<=ahora)
        .sort((a,b)=>Number(estados[a.id].proxima_ms)-Number(estados[b.id].proxima_ms)||a.id.localeCompare(b.id));
    const nuevas=lista.filter(t=>!estados[t.id]);
    return [...vencidas,...nuevas];
}
export function resumenRepaso(tarjetas,estados,ahora=Date.now()) {
    const vistos=tarjetas.filter(t=>estados[t.id]);
    return {total:tarjetas.length,nuevas:tarjetas.length-vistos.length,pendientes:vistos.filter(t=>Number(estados[t.id].proxima_ms)<=ahora).length,programadas:vistos.filter(t=>Number(estados[t.id].proxima_ms)>ahora).length, repasos:vistos.reduce((s,t)=>s+Number(estados[t.id].total_repasos),0)};
}
