// Adaptador del contenido de texto existente. No interpreta HTML.
const esTitulo = s => s.length <= 110 && /[A-ZÁÉÍÓÚÜÑ]/.test(s) && s === s.toLocaleUpperCase('es') && !/[.!?]$/.test(s) && !s.includes('→') && !s.includes('=');
const encabezado = s => {
    const tabla = s.match(/^(TABLA [AB]):\s*(.+)$/);
    if (tabla) return [tabla[1], tabla[2]];
    if (/^SOLUCIONES(?:\s|$)/.test(s) && s.length <= 110) return [s, ''];
    if (/^Ejemplos?:$/i.test(s)) return [s.slice(0,-1), ''];
    if (esTitulo(s)) return [s, ''];
    return null;
};
export function segmentarContenido(texto) {
    const secciones = [];
    let actual = { titulo: '', parrafos: [] }, lineas = [];
    const vaciar = () => { if (lineas.length) actual.parrafos.push(lineas); lineas = []; };
    const cerrar = () => { vaciar(); if (actual.titulo || actual.parrafos.length) secciones.push(actual); };
    for (const original of String(texto ?? '').replace(/\r\n?/g, '\n').split('\n')) {
        const s = original.trim();
        if (!s) { vaciar(); continue; }
        const h = encabezado(s);
        if (h) { cerrar(); actual = { titulo: h[0], parrafos: [] }; if (h[1]) lineas.push(h[1]); }
        else lineas.push(s);
    }
    cerrar();
    return secciones;
}
const numero = '[\\d,]+(?:\\.\\d+)?';
const patronPar = new RegExp(`^(${numero})\\s*→\\s*(${numero})$`);
export function paresNumericos(lineas) {
    const celdas = lineas.flatMap(s => s.replace(/^•\s*/, '').split('|').map(x => x.trim()));
    const pares = celdas.map(s => s.match(patronPar));
    return pares.length && pares.every(Boolean) ? pares.map(m => [m[1],m[2]]) : null;
}
export function numerosPractica(lineas) {
    if (!lineas.every(s => s.includes('|'))) return null;
    const items = lineas.flatMap(s => s.split('|').map(x => x.trim()));
    return items.every(s => /^[\d,]+$/.test(s)) ? items : null;
}
export function calcularBloques(n) {
    if (!Number.isInteger(n) || n < 5 || n > 9995 || n % 5 !== 0) return null;
    const h = Math.floor(n/100), d = Math.floor(n/10)%10, u = n%10;
    const a = h*15, b = Math.floor(d*1.5), ajuste = d%2===1 && u===5 ? 1 : 0;
    const final = (d%2)*5 + u*1.5 - ajuste*10;
    return { h,d,u,a,b,ajuste,final,suma:a+b+ajuste,pago:10*(a+b+ajuste)+final,regla:(d%2)*2+(u===5?2:1) };
}
