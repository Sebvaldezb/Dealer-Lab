// Recomendaciones académicas V1: deterministas, explicables, sin modificar evidencias.
const mapaBlackjack = {
 manos: {titulos:['Valores de las cartas y tipos de manos','Fundamentos del Blackjack'], categorias:['manos','fundamentos'], practica:'Practica la lectura de manos y el valor flexible del As.'},
 dealer: {titulos:['Decisiones del jugador y reglas del dealer','Procedimiento general de una ronda','División de manos y dobles: resolución avanzada'], categorias:['reglas','operacion'], practica:'Repasa cuándo pedir o plantarse bajo H17 y S17.'},
 liquidacion: {titulos:['Resolución de manos y control de pagos','Procedimiento general de una ronda','División de manos y dobles: resolución avanzada'], categorias:['fundamentos','operacion','pagos'], practica:'Practica victoria, empate, pérdida y naturales.'},
 pagos: {titulos:['Fundamentos del pago 3:2','Fundamentos del pago 6:5','Ejercicios resueltos de pagos 3:2','Ejercicios resueltos de pagos 6:5','Seguro y even money'], categorias:['calculo','pagos'], practica:'Distingue ganancia neta, devolución y retorno total.'},
 metodo: {titulos:['Método DealerLab 3:2 — descubrimiento y fundamento','Cálculo mental y reglas de paridad','Método DealerLab 3:2 — cuatro reglas de paridad','Método DealerLab 3:2 — tablas A y B','Método DealerLab 3:2 — tres dígitos y una sola suma','Método DealerLab 3:2 — cuatro dígitos y dos bloques'], categorias:['metodo','tabla_a','tabla_b','calculo'], practica:'Recupera las reglas de paridad, tablas A/B y el cálculo por bloques.'}
};
const etiquetasBlackjack={fundamentos:'Fundamentos',manos:'Reconocimiento de manos',reglas:'Reglas y decisiones',operacion:'Operación profesional',matematicas:'Probabilidades y matemáticas',pagos:'Pagos y apuestas especiales',metodo:'Método DealerLab',tabla_a:'Tabla A',tabla_b:'Tabla B',calculo:'Cálculo de pagos'};
const mapaHoldem={
 he_manos:{titulos:['Jerarquía de manos: de carta alta a escalera real','Las mejores cinco cartas de siete','Desempates, kickers y lectura del showdown'],categorias:['manos','desempates'],practica:'Compara las mejores cinco cartas.',laboratorio:'titulo-holdem-lab'},
 he_turnos:{titulos:['El botón y la rotación de posiciones','Ciegas y orden inicial de reparto','Orden de actuación: preflop y postflop','Heads-up: procedimiento con dos jugadores'],categorias:['posiciones','reparto'],practica:'Practica posiciones, ciegas y turnos.',laboratorio:'turnos-holdem'},
 he_apuestas:{titulos:['Aportaciones y control de la calle','Subida mínima y reapertura de la acción','Cálculo del bote y devolución de excedentes'],categorias:['apuestas'],practica:'Calcula aportaciones y subidas mínimas.',laboratorio:'apuestas-holdem'},
 he_botes:{titulos:['All-in y límite de participación','Bote principal y niveles de aportación','Múltiples botes, folds y excedentes','Adjudicación, empates y ficha impar'],categorias:['botes'],practica:'Construye botes y determina elegibilidad.',laboratorio:'botes-holdem'},
 he_incidencias:{titulos:['Errores de reparto y acción sustancial','Comunitarias prematuras y control de cartas quemadas','Acciones fuera de turno y derecho a actuar','Declaraciones de apuestas y movimientos ambiguos','Showdown, protección del muck y supervisión'],categorias:['incidencias'],practica:'Identifica incidencias y cuándo consultar al supervisor.',laboratorio:'incidencias-holdem'}
};
const etiquetasHoldem={fundamentos:'Fundamentos',manos:'Jerarquía de manos',desempates:'Desempates y kickers',posiciones:'Posiciones y turnos',reparto:'Reparto y comunitarias',apuestas:'Control de apuestas',botes:'All-in y botes laterales',incidencias:'Procedimientos e incidencias'};
const puntuacion=r=>Number(r?.total)>0&&Number.isFinite(Number(r.aciertos))?Math.max(0,Math.min(100,100*Number(r.aciertos)/Number(r.total))):null;
const nivel=c=>{const ult=c.ultimos||[]; const nota=puntuacion(ult[0]); if(nota===null)return {orden:2,nota,estado:'Sin evidencia'};if(ult.length>=2&&nota>=90&&puntuacion(ult[1])>=90)return {orden:3,nota,estado:'Dominio demostrado'};if(nota>=90)return {orden:1,nota,estado:'En consolidación'};return {orden:0,nota,estado:'En desarrollo'};};
const completo=(l,p)=>p[String(l.id_leccion)]?.estado==='completada';
export function construirRuta({lecciones,progreso,competencias,repaso,disciplina='blackjack'}){
 const mapa=disciplina==='holdem'?mapaHoldem:mapaBlackjack,etiquetas=disciplina==='holdem'?etiquetasHoldem:etiquetasBlackjack;
 if(!Array.isArray(lecciones)||!progreso||!Array.isArray(competencias)||!Array.isArray(repaso?.tarjetas)||!Array.isArray(repaso?.estados)||!Number.isFinite(Number(repaso?.ahora_ms)))throw Error('Evidencias incompletas. Actualiza los datos.');
 if(!Object.keys(mapa).every(id=>competencias.some(c=>c.id===id&&Array.isArray(c.ultimos))))throw Error('Faltan resultados de competencias. Actualiza los datos.');
 const estados=new Map(repaso.estados.map(e=>[e.id_tarjeta,e]));const ahora=Number(repaso.ahora_ms);
 const tarjetas=repaso.tarjetas;const vencidas=tarjetas.filter(t=>estados.has(t.id)&&Number.isFinite(Number(estados.get(t.id).proxima_ms))&&Number(estados.get(t.id).proxima_ms)<=ahora);
 const nuevas=tarjetas.filter(t=>!estados.has(t.id));
 const categorias=Object.entries(etiquetas).map(([id,nombre])=>({id,nombre,pendientes:vencidas.filter(t=>t.categoria===id).length,nuevas:nuevas.filter(t=>t.categoria===id).length}));
 const lista=competencias.filter(c=>mapa[c.id]).map(c=>({...c,...nivel(c)})).sort((a,b)=>a.orden-b.orden||(a.nota??0)-(b.nota??0)||Object.keys(mapa).indexOf(a.id)-Object.keys(mapa).indexOf(b.id));
 const foco=lista.find(c=>c.orden!==3)||null;const acciones=[];
 const sugerirLeccion=(l,motivo)=>{if(l)acciones.push({tipo:'leccion',id:String(l.id_leccion),leccion:l,titulo:l.titulo,motivo});};
 if(vencidas.length)acciones.push({tipo:'repaso',id:'todas',modo:'programado',titulo:'Atiende el repaso pendiente',motivo:`${vencidas.length} tarjetas ya están programadas para revisión. Empieza por las vencidas.`});
 if(foco){
  const config=mapa[foco.id]; const relacionadas=config.titulos.flatMap(t=>lecciones.filter(l=>l.titulo===t));
  const pendiente=relacionadas.find(l=>!completo(l,progreso));
  const motivo=foco.orden===0?`Última evaluación: ${foco.nota.toFixed(0)}%. Refuerza los fundamentos de esta competencia.`:foco.orden===2?'Aún no hay evaluación registrada. Estudia los conceptos antes de comprobarlos.':'Primera evidencia suficiente; consolida el aprendizaje antes de repetir.';
  // Una lección pendiente tiene prioridad; si ya fueron leídas, la primera sirve de referencia.
  if(foco.orden!==1)sugerirLeccion(pendiente||relacionadas[0],motivo);
  const cats=config.categorias.map(id=>categorias.find(c=>c.id===id)).filter(Boolean);
  const cat=[...cats].sort((a,b)=>b.pendientes-a.pendientes||b.nuevas-a.nuevas)[0];
  // Evita sugerir dos veces repaso programado cuando ya existe una tarea global vencida.
  if(cat&&!vencidas.length)acciones.push({tipo:'repaso',id:cat.id,modo:cat.nuevas?'programado':'libre',titulo:`Refuerza: ${cat.nombre}`,motivo:cat.nuevas?`${cat.nuevas} tarjetas nuevas en esta categoría. ${config.practica}`:`Consulta sin cambiar fechas. ${config.practica}`});
  if(disciplina==='holdem')acciones.push({tipo:'simulacion',id:foco.id,laboratorio:config.laboratorio,titulo:'Practica en el laboratorio',motivo:config.practica});
  else acciones.push({tipo:'simulacion',id:foco.id,titulo:foco.id==='pagos'||foco.id==='metodo'?'Practica la construcción de pagos':'Practica con una mesa educativa',motivo:(foco.id==='pagos'||foco.id==='metodo'?'En Simulación educativa, selecciona Práctica ilimitada → Construcción de pagos. ':'En Simulación educativa, selecciona Práctica ilimitada → Mesa de liquidación. ')+config.practica});
  acciones.push({tipo:'evaluacion',id:foco.id,titulo:`${foco.orden===2?'Evaluación inicial':'Reevaluar'}: ${foco.nombre}`,motivo:foco.orden===1?'Obtén otra evaluación consecutiva de al menos 90% para consolidar el dominio.':foco.orden===2?'Establece una línea de base sin asumir que la competencia es débil.':'Después de repasar, demuestra que puedes resolver preguntas nuevas.'});
 }else{
  const l=[...lecciones].sort((a,b)=>Number(a.orden)-Number(b.orden)||Number(a.id_leccion)-Number(b.id_leccion)).find(l=>!completo(l,progreso));
  sugerirLeccion(l,'Tus competencias evaluables cumplen el criterio de dominio; continúa con los contenidos aún no completados.');
  if(!vencidas.length&&nuevas.length)acciones.push({tipo:'repaso',id:'todas',modo:'programado',titulo:'Amplía tu retención',motivo:`${nuevas.length} tarjetas aún no revisadas.`});
 }
 return {foco,competencias:lista,acciones,lectura:{hechas:lecciones.filter(l=>completo(l,progreso)).length,total:lecciones.length},retencion:{pendientes:vencidas.length,nuevas:nuevas.length,consolidadas:tarjetas.filter(t=>Number(estados.get(t.id)?.racha)>=3).length,total:tarjetas.length},dominio:{hechas:lista.filter(c=>c.orden===3).length,total:lista.length},ahora};
}
