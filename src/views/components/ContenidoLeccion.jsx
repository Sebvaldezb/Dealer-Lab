import React, { useState } from 'react';
import { indiceLaboratorio } from './capitulosBlackjack.mjs';
import BlackjackDidactico, { leerDidactica } from './BlackjackDidactico.jsx';
import { BookOpen, Calculator, CheckCircle2, Lightbulb, ListChecks, Target, AlertCircle, ArrowRight, Table2 } from 'lucide-react';
import { segmentarContenido, paresNumericos, numerosPractica, calcularBloques } from './formatoLeccion.mjs';

const dinero = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const card = 'min-w-0 rounded-2xl border border-[#E7E3EF] bg-white p-5 sm:p-7 shadow-card';
const cuerpo = 'text-[15px] leading-7 text-[#302B40] break-words [overflow-wrap:anywhere]';
function CalculadoraBloques({ inicial }) {
    const [entrada, setEntrada] = useState(String(inicial));
    const r = calcularBloques(Number(entrada));
    return <section className="overflow-hidden rounded-2xl border border-[#DCCAFB] bg-[#F5F0FE]" aria-label="Demostración del método DealerLab">
        <header className="bg-[#18142C] px-5 py-5 text-white sm:px-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D7C4FC]"><Calculator size={17} aria-hidden="true"/> Demostración interactiva</div>
            <h3 className="mt-2 text-xl font-bold">Una suma. Cuatro reglas.</h3>
            <p className="mt-1 text-sm leading-6 text-[#DDD3EE]">Descompón la apuesta y observa cómo se construye la ganancia 3:2.</p>
        </header>
        <div className="space-y-5 p-5 sm:p-7">
            <label className="block text-sm font-semibold text-[#18142C]">Apuesta (múltiplo de 5, de 5 a 9,995)
                <input type="number" min="5" max="9995" step="5" value={entrada} onChange={e=>setEntrada(e.target.value)} className="mt-2 block min-h-12 w-full max-w-xs rounded-xl border border-[#CBB7EE] bg-white px-4 text-lg font-bold text-[#18142C] focus-visible:outline-2 focus-visible:outline-primary"/>
            </label>
            <div className="flex flex-wrap gap-2">{[175,735,1345,1835,6825].map(n=><button key={n} type="button" onClick={()=>setEntrada(String(n))} aria-pressed={Number(entrada)===n} className="rounded-lg border border-[#D5C6F0] bg-white px-3 py-2 text-sm font-semibold text-[#6528B5] hover:border-primary aria-pressed:bg-[#E6D9FD]">{n.toLocaleString('en-US')}</button>)}</div>
            {r ? <div className="space-y-4" aria-live="polite">
                <div className="grid gap-3 sm:grid-cols-3">{[['Bloque de centenas',r.h,`A = ${r.a}`],['Decena',r.d,`B = ${r.b}${r.ajuste?' + 1':''}`],['Unidad',r.u,`Final = ${r.final}`]].map(([nombre,valor,detalle])=><div key={nombre} className="rounded-xl border border-[#E0D5F5] bg-white p-4 text-center"><p className="text-xs font-semibold text-[#625473]">{nombre}</p><p className="mt-2 text-3xl font-extrabold tabular-nums text-[#18142C]">{valor}</p><p className="mt-2 text-sm font-bold text-[#6528B5]">{detalle}</p></div>)}</div>
                <div className="flex items-start gap-3 rounded-xl bg-white p-4"><Lightbulb size={20} className="shrink-0 text-[#7839D2]" aria-hidden="true"/><p className="text-sm leading-6 text-[#302B40]"><strong>Regla {r.regla}:</strong> decena {r.d%2?'impar':'par'}, unidad {r.u}. {r.ajuste?'Agrega una decena (+1 a B).':'Sin ajuste.'} {r.h>20?'Para A, calcula el bloque × 15 sin memorizar más valores.':''}</p></div>
                <div className="rounded-xl border border-[#DCCAFB] bg-white p-5 text-center"><p className="text-sm text-[#625473]">Suma principal</p><p className="mt-1 text-xl font-bold tabular-nums text-[#18142C]">{r.a} + {r.b+r.ajuste} = {r.suma}</p><div className="my-3 flex flex-wrap items-center justify-center gap-2 text-2xl font-extrabold text-[#18142C]"><span>{r.suma}</span><span className="text-[#9483AB]">|</span><span className="text-[#7839D2]">{r.final}</span><ArrowRight size={19} aria-hidden="true"/><span>{dinero(r.pago)}</span></div><p className="text-xs text-[#625473]">Ganancia sin devolución de la apuesta original.</p></div>
            </div> : <p role="status" className="rounded-xl border border-[#DCCAFB] bg-white p-4 text-sm text-[#6528B5]">Introduce un entero múltiplo de 5 entre 5 y 9,995.</p>}
            <p className="text-xs leading-5 text-[#625473]">Actividad didáctica: no mide tiempos ni registra intentos.</p>
        </div>
    </section>;
}
function TablaPares({ pares, titulo }) {
    const a = /^TABLA [AB]/.test(titulo);
    return <div className="overflow-x-auto rounded-xl border border-[#E7E3EF]"><table className="w-full border-collapse text-left text-sm tabular-nums"><thead className="bg-[#18142C] text-white"><tr><th scope="col" className="px-4 py-3 font-semibold">{a?'Valor original':'Apuesta'}</th><th scope="col" className="px-4 py-3 font-semibold">{a?'Valor transformado':'Ganancia'}</th></tr></thead><tbody>{pares.map(([x,y],i)=><tr key={i} className="border-t border-[#E7E3EF] odd:bg-[#F8F6FC]"><td className="px-4 py-2.5 text-[#302B40]">{x}</td><td className="px-4 py-2.5 font-bold text-[#6528B5]">{y}</td></tr>)}</tbody></table></div>;
}
function Bloque({ lineas,titulo }) {
    const pares = paresNumericos(lineas);
    const numeros = numerosPractica(lineas);
    if (pares) return <TablaPares pares={pares} titulo={titulo}/>;
    if (numeros) return <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">{numeros.map((n,i)=><span key={i} className="rounded-lg border border-[#E0D5F5] bg-[#F5F0FE] px-2 py-3 text-center text-sm font-bold tabular-nums text-[#6528B5]">{n}</span>)}</div>;
    if (lineas.every(s=>/^\d+\.\s/.test(s))) return <ol className="space-y-3">{lineas.map((s,i)=>{const m=s.match(/^(\d+)\.\s(.+)$/);return <li key={i} className="flex items-start gap-3 rounded-xl border border-[#E7E3EF] bg-[#F8F6FC] p-4"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#7839D2] text-sm font-bold text-white">{m[1]}</span><p className={cuerpo}>{m[2]}</p></li>})}</ol>;
    if (lineas.every(s=>/^•\s/.test(s))) return <ul className="space-y-3">{lineas.map((s,i)=><li key={i} className="flex gap-3"><CheckCircle2 size={18} className="mt-1 shrink-0 text-[#7839D2]" aria-hidden="true"/><p className={cuerpo}>{s.replace(/^•\s*/, '')}</p></li>)}</ul>;
    if (lineas.every(s=>/^(?:REGLA \d+:\s*)?Decena (?:par|impar)/i.test(s))) return <div className="grid gap-3 sm:grid-cols-2">{lineas.map((s,i)=>{const m=s.match(/(?:final |termina en )(\d+(?:\.\d+)?)/i);return <div key={i} className="rounded-xl border border-[#DCCAFB] bg-[#F5F0FE] p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#6528B5]">Regla {i+1}</p>{m&&<p className="mt-2 text-3xl font-extrabold tabular-nums text-[#18142C]">{m[1]}</p>}<p className="mt-2 text-sm leading-6 text-[#302B40]">{s.replace(/^REGLA \d+:\s*/i,'')}</p></div>})}</div>;
    if (lineas.length>1 && lineas.every(s=>/^\$?[\d,]+:.*→/.test(s))) return <div className="grid gap-3 lg:grid-cols-2">{lineas.map((s,i)=>{const j=s.lastIndexOf('→');return <div key={i} className="rounded-xl border border-[#E7E3EF] bg-[#F8F6FC] p-4"><p className={cuerpo}>{s.slice(0,j).trim()}</p><p className="mt-2 font-bold text-[#6528B5]">→ {s.slice(j+1).trim()}</p></div>})}</div>;
    if (lineas.every(s=>/^[\d,.]+\s*\+\s*[\d,.]+\s*=\s*[\d,.]+$/.test(s))) return <div className="grid gap-2 sm:grid-cols-2">{lineas.map((s,i)=><div key={i} className="rounded-lg border border-[#E7E3EF] bg-[#F8F6FC] px-4 py-3 text-sm font-semibold tabular-nums text-[#302B40]">{s}</div>)}</div>;
    return <div className="space-y-2">{lineas.map((s,i)=><p key={i} className={`${cuerpo} ${/^Ganancia\s*=|^Retorno total\s*=|^Resultado\s*=/.test(s)?'rounded-xl bg-[#F5F0FE] p-4 font-semibold text-[#6528B5]':''}`}>{s}</p>)}</div>;
}
function Seccion({ seccion, indice }) {
    const {titulo,parrafos}=seccion;
    const advertencia=/DETECCIÓN|CONTROL PROFESIONAL|VERIFICACIÓN/i.test(titulo);
    const Icono=advertencia?AlertCircle:/OBJETIVO/i.test(titulo)?Target:/TABLA/i.test(titulo)?Table2:/EJEMPLO|CÁLCULO|MÉTODO/i.test(titulo)?Calculator:/SECUENCIA|PROCEDIMIENTO/i.test(titulo)?ListChecks:/POR QUÉ|FUNDAMENTO/i.test(titulo)?Lightbulb:BookOpen;
    const contenido=<div className="space-y-4">{parrafos.map((lineas,i)=><Bloque key={i} lineas={lineas} titulo={titulo}/>)}</div>;
    return <section id={`tema-${indice}`} className={`${card} scroll-mt-6 ${advertencia?'border-l-4 border-l-[#7839D2]':''}`}>
        {/^(SOLUCIONES)/i.test(titulo)?<details><summary className="cursor-pointer font-bold text-[#6528B5]">{titulo} · Mostrar u ocultar</summary><div className="mt-5">{contenido}</div></details>:<>{titulo&&<header className="mb-5 flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F0E8FC] text-[#7839D2]"><Icono size={20} aria-hidden="true"/></span><h3 className="min-w-0 self-center text-lg font-bold leading-snug text-[#18142C] break-words">{titulo}</h3></header>}{contenido}</>}
    </section>;
}
function ContenidoTexto({ leccion, mostrarDemo = true }) {
    const secciones = segmentarContenido(leccion.contenido);
    const demo = mostrarDemo && leccion.juego==='Blackjack' && /^Método DealerLab 3:2 — (cuatro reglas de paridad|uno y dos dígitos|tres dígitos y una sola suma|cuatro dígitos y dos bloques)$/.test(leccion.titulo);
    const inicial=leccion.titulo.includes('cuatro dígitos')?1735:leccion.titulo.includes('uno y dos')?75:735;
    if (!secciones.length) return <div className={card}>Esta lección aún no contiene texto.</div>;
    return <div className="min-w-0 space-y-5">
        <nav aria-label="Temas de la lección" className={card}><h2 className="text-base font-bold text-[#18142C]">En esta lección</h2><div className="mt-3 flex flex-wrap gap-2">{secciones.map((s,i)=>s.titulo&&<button key={i} type="button" onClick={()=>document.getElementById(`tema-${i}`)?.scrollIntoView({block:'start'})} className="rounded-lg border border-[#E7E3EF] bg-[#F8F6FC] px-3 py-2 text-left text-xs font-semibold text-[#6528B5] hover:border-primary">{s.titulo}</button>)}</div></nav>
        {secciones.map((s,i)=><React.Fragment key={i}><Seccion seccion={s} indice={i}/>{demo && i===Math.min(1,secciones.length-1)&&<CalculadoraBloques inicial={inicial}/>}</React.Fragment>)}
    </div>;
}

export default function ContenidoLeccion({ leccion, laboratorio }) {
    const didactica = leerDidactica(leccion.contenido);
    if (!didactica) return <ContenidoTexto leccion={leccion}/>;
    const temaInicial=leccion.juego==='Blackjack'?indiceLaboratorio(didactica,laboratorio,leccion.titulo):-1;
    const demo = leccion.juego==='Blackjack' && /(?:Método DealerLab 3:2 — (?!algoritmo del vecino impar|práctica y ficha rápida)|Cálculo mental y reglas de paridad)/.test(leccion.titulo);
    return <div className="space-y-6"><BlackjackDidactico key={leccion.id_leccion} datos={didactica} temaInicial={temaInicial} abrirHerramienta={demo && laboratorio==='calculadora' && leccion.titulo==='Método DealerLab 3:2 — tres dígitos y una sola suma'} herramienta={demo?<CalculadoraBloques inicial={leccion.titulo.includes('cuatro dígitos')?1735:leccion.titulo.includes('uno y dos')?75:735}/>:null}/>{typeof didactica.legado==='string' && didactica.legado.trim() && <details className={card}><summary className="cursor-pointer font-bold text-primary">Material de consulta original · método y ejemplos completos</summary><div className="mt-4"><ContenidoTexto mostrarDemo={false} leccion={{...leccion,contenido:didactica.legado}}/></div></details>}</div>;
}
