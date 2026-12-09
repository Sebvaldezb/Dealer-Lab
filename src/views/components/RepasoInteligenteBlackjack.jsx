import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Brain, Clock, Eye, RefreshCw, ArrowRight, ArrowLeft } from 'lucide-react';
import { cargarRepaso, valorarTarjeta, cargarRepasoHoldem, valorarTarjetaHoldem } from '../services/repasoAcademico.js';
import { colaRepaso, resumenRepaso } from './colaRepaso.mjs';
import CartaCasino from './CartaCasino.jsx';

const categoriasBlackjack={todas:'Todas las competencias',fundamentos:'Fundamentos',manos:'Reconocimiento de manos',reglas:'Reglas y decisiones',operacion:'Operación profesional',matematicas:'Probabilidades y matemáticas',pagos:'Pagos y apuestas especiales',metodo:'Método DealerLab',tabla_a:'Tabla A · 0 a 20',tabla_b:'Tabla B · 0 a 9',calculo:'Cálculo de pagos'};
const categoriasHoldem={todas:'Todas las categorías',fundamentos:'Fundamentos',manos:'Jerarquía de manos',desempates:'Desempates y kickers',posiciones:'Posiciones y turnos',reparto:'Reparto y comunitarias',apuestas:'Control de apuestas',botes:'All-in y botes laterales',incidencias:'Procedimientos e incidencias'};
const boton='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';
const primario='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50';
const opciones=[['otra_vez','No lo recordé','Repaso en 10 minutos'],['dificil','Con dificultad','Repaso en 1 día'],['bien','Lo recordé','Intervalo creciente']];
const fecha=ms=>new Date(Number(ms)).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});
const intervalo=m=>m<1440?`${m} minutos`:`${m/1440} día${m===1440?'':'s'}`;

export default function RepasoInteligenteBlackjack({token,solicitud,onEvidenciaActualizada,disciplina='blackjack'}) {
    const esHoldem=disciplina==='holdem';
    const categorias=esHoldem?categoriasHoldem:categoriasBlackjack;
    const cargar=esHoldem?cargarRepasoHoldem:cargarRepaso;
    const guardar=esHoldem?valorarTarjetaHoldem:valorarTarjeta;
    const tituloId=esHoldem?'titulo-repaso-holdem':'titulo-repaso';
    const [abierto,setAbierto]=useState(false);
    const [tarjetas,setTarjetas]=useState([]),[estados,setEstados]=useState({});
    const [carga,setCarga]=useState(true),[error,setError]=useState(''),[recarga,setRecarga]=useState(0);
    const [modo,setModo]=useState('programado'),[categoria,setCategoria]=useState('todas');
    const [idActual,setIdActual]=useState(null),[revelada,setRevelada]=useState(false),[indice,setIndice]=useState(0);
    const [guardando,setGuardando]=useState(false),[mensaje,setMensaje]=useState('');
    const [ahora,setAhora]=useState(Date.now()),[desfase,setDesfase]=useState(0);
    const bloqueo=useRef(false), vivo=useRef(true);
    useEffect(()=>{vivo.current=true;return()=>{vivo.current=false;};},[]);
    useEffect(()=>{
        if(!abierto)return;
        const c=new AbortController();
        setCarga(true);setError('');setMensaje('');setRevelada(false);setIdActual(null);setIndice(0);
        cargar(token,c.signal).then(r=>{
            if(c.signal.aborted)return;
            if(!Array.isArray(r.tarjetas)||!Array.isArray(r.estados))throw new Error('Respuesta de repaso inválida.');
            setTarjetas(r.tarjetas);setEstados(Object.fromEntries(r.estados.map(e=>[e.id_tarjeta,e])));
            const reloj=Date.now();setAhora(reloj);setDesfase(Number.isFinite(r.ahora_ms)?r.ahora_ms-reloj:0);setCarga(false);
        }).catch(e=>{if(!c.signal.aborted){setError(e.message||'No se pudo cargar el repaso.');setCarga(false);}});
        return()=>c.abort();
    },[abierto,token,recarga,cargar]);
    useEffect(()=>{if(!abierto)return;const id=setInterval(()=>setAhora(Date.now()),15000);return()=>clearInterval(id);},[abierto]);
    useEffect(()=>{if(!solicitud)return;setAbierto(true);if(bloqueo.current)return;setCategoria(Object.hasOwn(categorias,solicitud.id)?solicitud.id:'todas');setModo(solicitud.modo==='libre'?'libre':'programado');setRevelada(false);setIdActual(null);setIndice(0);setMensaje('');},[solicitud]);
    const reloj=ahora+desfase;
    const resumen=resumenRepaso(tarjetas,estados,reloj);
    const filtradas=tarjetas.filter(t=>categoria==='todas'||t.categoria===categoria);
    const cola=colaRepaso(tarjetas,estados,categoria,reloj);
    const actual=modo==='programado'?(cola.find(t=>t.id===idActual)||cola[0]):filtradas[indice%Math.max(1,filtradas.length)];
    const registro=actual?estados[actual.id]:null;
    const proxima=filtradas.map(t=>estados[t.id]).filter(e=>e&&Number(e.proxima_ms)>reloj).sort((a,b)=>Number(a.proxima_ms)-Number(b.proxima_ms))[0];
    function cambiar(f,valor){f(valor);setRevelada(false);setIdActual(null);setIndice(0);setMensaje('');setError('');}
    async function valorar(valoracion){
        if(!actual||!revelada||modo!=='programado'||bloqueo.current)return;
        bloqueo.current=true;setGuardando(true);setError('');
        try{
            const r=await guardar(actual.id,valoracion,Number(registro?.total_repasos||0),token);
            if(!vivo.current)return;
            if(r.estado?.id_tarjeta!==actual.id)throw new Error('Respuesta de guardado inválida.');
            setEstados(old=>({...old,[actual.id]:r.estado}));onEvidenciaActualizada?.();setAhora(Date.now());setIdActual(null);setRevelada(false);
            setMensaje(`Guardado. Próximo repaso de esta tarjeta: en ${intervalo(r.intervalo_minutos)} (${fecha(r.estado.proxima_ms)}).`);
        }catch(e){if(vivo.current)setError(e.message||'No se pudo guardar. Actualiza el repaso antes de reintentar.');}
        finally{bloqueo.current=false;if(vivo.current)setGuardando(false);}
    }
    return <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-canvas" aria-labelledby={tituloId}>
        <div className="flex flex-wrap items-center gap-3 bg-[#18142C] p-5 text-white sm:p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/10 text-accent"><Brain size={26}/></span>
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-purple-200">Memorización inteligente{esHoldem?" · Texas Hold’em":""}</p><h3 id={tituloId} tabIndex={-1} className="mt-1 text-xl font-bold">Tarjetas y repaso espaciado</h3><p className="mt-1 text-sm text-purple-100">Recuerda antes de revelar. Refuerza lo que más te cuesta.</p></div>
            <button type="button" className={primario} disabled={guardando} aria-expanded={abierto} onClick={()=>setAbierto(v=>!v)}>{abierto?'Cerrar repaso':'Abrir repaso'} <ArrowRight size={17}/></button>
        </div>
        {abierto&&<div className="space-y-4 p-4 sm:p-6">
            {carga?<p role="status" className="text-sm text-muted">Cargando tarjetas y calendario...</p>:tarjetas.length>0&&<>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[['Tarjetas nuevas',resumen.nuevas],['Repasos pendientes',resumen.pendientes],['Programadas a futuro',resumen.programadas],['Valoraciones guardadas',resumen.repasos]].map(([t,n])=><div key={t} className="rounded-xl border border-line bg-white p-3"><p className="text-xs text-muted">{t}</p><p className="mt-1 text-2xl font-extrabold text-ink tabular-nums">{n}</p></div>)}</div>
                <div className="flex flex-wrap gap-2"><button type="button" className={modo==='programado'?primario:boton} disabled={guardando} aria-pressed={modo==='programado'} onClick={()=>cambiar(setModo,'programado')}><Clock size={17}/> Repaso programado</button><button type="button" className={modo==='libre'?primario:boton} disabled={guardando} aria-pressed={modo==='libre'} onClick={()=>cambiar(setModo,'libre')}><BookOpen size={17}/> Consulta libre</button></div>
                <div className="flex flex-wrap items-end gap-2"><label className="min-w-0 flex-1 text-sm font-semibold text-ink">Competencia<select disabled={guardando} className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-white p-2 text-sm font-normal" value={categoria} onChange={e=>cambiar(setCategoria,e.target.value)}>{Object.entries(categorias).map(([id,t])=><option key={id} value={id}>{t}</option>)}</select></label><button type="button" className={boton} disabled={guardando} onClick={()=>setRecarga(n=>n+1)}><RefreshCw size={16}/> Actualizar</button></div>
                <p className="text-xs leading-relaxed text-muted">{modo==='programado'?`${cola.length} tarjetas disponibles en esta selección. Primero las revisiones vencidas, después las nuevas. Tu autoevaluación programa la próxima fecha.`:'Consulta cualquiera de las tarjetas sin modificar el calendario ni las estadísticas.'}</p>
                {actual?<>
                    <div className="min-h-56 rounded-2xl bg-[#18142C] p-5 text-center text-white sm:p-8">
                        <p className="text-xs font-bold uppercase tracking-widest text-accent">{categorias[actual.categoria]}</p>
                        <p className="mt-2 text-xs text-purple-100">{registro?`${registro.total_repasos} revisiones anteriores · ${registro.errores} veces no recordada`:'Primera revisión'}</p>
                        {actual.cartas&&<div className="mt-4 flex flex-wrap justify-center gap-2">{actual.cartas.map((c,i)=><CartaCasino key={`${c}-${i}`} c={c} compacta/>)}</div>}
                        <h4 className="mt-6 text-xl font-bold leading-snug sm:text-2xl">{actual.pregunta}</h4>
                        {!revelada?<><p className="mt-4 text-sm text-purple-100">Responde mentalmente antes de comprobar.</p><button type="button" className={`${primario} mt-5`} onClick={()=>{setIdActual(actual.id);setRevelada(true);}}><Eye size={17}/> Revelar respuesta</button></>:<div className="mt-5 rounded-xl bg-white p-4 text-left text-ink sm:p-5" aria-live="polite"><p className="text-xs font-bold uppercase tracking-widest text-primary">Respuesta</p><p className="mt-2 text-xl font-bold">{actual.respuesta}</p><p className="mt-3 text-sm leading-relaxed text-muted">{actual.explicacion}</p></div>}
                    </div>
                    {modo==='programado'&&revelada&&<><p className="text-sm font-semibold text-ink">¿Qué tan bien recordaste la respuesta?</p><div className="grid gap-2 sm:grid-cols-3">{opciones.map(([v,t,sub])=><button key={v} type="button" disabled={guardando} className={`${boton} flex-col items-start text-left ${v==='bien'?'border-primary':''}`} onClick={()=>valorar(v)}><span>{t}</span><span className="text-xs font-normal text-muted">{sub}</span></button>)}</div></>}
                    {modo==='libre'&&<div className="flex flex-wrap items-center justify-between gap-2"><button type="button" className={boton} disabled={indice===0} onClick={()=>{setIndice(i=>i-1);setRevelada(false);}}><ArrowLeft size={16}/> Anterior</button><span className="text-sm text-muted">{indice+1} de {filtradas.length}</span><button type="button" className={boton} disabled={indice>=filtradas.length-1} onClick={()=>{setIndice(i=>i+1);setRevelada(false);}}>Siguiente <ArrowRight size={16}/></button></div>}
                </>:<div className="rounded-xl border border-line bg-white p-5 text-center"><h4 className="font-bold text-ink">No hay tarjetas disponibles ahora</h4><p className="mt-2 text-sm text-muted">{proxima?`Próximo repaso en esta selección: ${fecha(proxima.proxima_ms)}.`:'Cambia de competencia para continuar.'}</p><button className={`${boton} mt-4`} type="button" onClick={()=>cambiar(setModo,'libre')}>Consultar tarjetas sin cambiar fechas</button></div>}
            </>}
            {guardando&&<p role="status" className="text-sm text-muted">Guardando tu valoración...</p>}
            {mensaje&&<p role="status" className="rounded-xl border border-line bg-white p-3 text-sm font-medium text-primary">{mensaje}</p>}
            {error&&<div role="alert" className="rounded-xl border border-line bg-white p-4 text-sm"><p>{error}</p><button type="button" className={`${boton} mt-2`} disabled={guardando} onClick={()=>setRecarga(n=>n+1)}>Volver a cargar</button></div>}
            <p className="text-xs leading-relaxed text-muted">Repaso basado en autoevaluación, no certificación ni examen. Los ejercicios numéricos ilimitados siguen disponibles en la simulación educativa.</p>
        </div>}
    </section>;
}
