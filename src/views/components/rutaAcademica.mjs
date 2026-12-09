export function filtrarLecciones(lecciones, modalidad='todas', tipo='todos') {
    return lecciones.filter(l => (modalidad==='todas'||(modalidad==='general'?l.id_variante==null:l.id_variante==null||String(l.id_variante)===modalidad))&&(tipo==='todos'||l.tipo===tipo)).sort((a,b)=>Number(a.orden)-Number(b.orden)||Number(a.id_leccion)-Number(b.id_leccion));
}
export const mapaProgreso = filas => Object.fromEntries(filas.map(p=>[String(p.id_leccion),p]));
export function avance(lecciones,progreso){const total=lecciones.length,hechas=lecciones.filter(l=>progreso[l.id_leccion]?.estado==='completada').length;return {total,hechas,porcentaje:total?Math.round(hechas*100/total):0};}
export const etiquetaEstado = p => p?.estado==='completada'?'Completada':p?.estado==='en_progreso'?'En progreso':'No iniciada';
