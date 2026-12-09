// Mapa editorial de la versión 6. Los IDs de lección se resuelven desde la API.
// Los títulos desconocidos se muestran en Ampliaciones, nunca se ocultan.
const capitulos = [
  {
    "id": "inicio",
    "titulo": "Iniciación",
    "descripcion": "Conoce el juego, el equipo y las cartas.",
    "titulos": [
      "Fundamentos del Blackjack",
      "Equipamiento y preparación profesional de la mesa",
      "Valores de las cartas y tipos de manos"
    ]
  },
  {
    "id": "reglas",
    "titulo": "Dominio de las reglas",
    "descripcion": "Decisiones del jugador y obligaciones del dealer.",
    "titulos": [
      "Decisiones del jugador y reglas del dealer"
    ]
  },
  {
    "id": "operacion",
    "titulo": "Operación profesional",
    "descripcion": "Dirige rondas, liquida manos y atiende incidencias.",
    "titulos": [
      "Procedimiento general de una ronda",
      "Resolución de manos y control de pagos",
      "Incidencias, comunicación y protección del juego"
    ]
  },
  {
    "id": "matematicas",
    "titulo": "Matemáticas del Blackjack",
    "descripcion": "Comprende probabilidades, valor esperado y estrategia.",
    "titulos": [
      "Probabilidades y matemáticas del Blackjack",
      "Valor esperado, ventaja de la casa y variabilidad",
      "Tabla de estrategia básica e interpretación profesional"
    ]
  },
  {
    "id": "metodo",
    "titulo": "Especialización 3:2 · fundamentos",
    "descripcion": "Descubre el método y aprende sus reglas y tablas.",
    "titulos": [
      "Fundamentos del pago 3:2",
      "Método DealerLab 3:2 — descubrimiento y fundamento",
      "Cálculo mental y reglas de paridad",
      "Método DealerLab 3:2 — cuatro reglas de paridad",
      "Método DealerLab 3:2 — tablas A y B"
    ]
  },
  {
    "id": "aplicacion",
    "titulo": "Especialización 3:2 · aplicación",
    "descripcion": "Calcula por niveles y comprueba tus resultados.",
    "titulos": [
      "Método DealerLab 3:2 — uno y dos dígitos",
      "Método DealerLab 3:2 — tres dígitos y una sola suma",
      "Método DealerLab 3:2 — cuatro dígitos y dos bloques",
      "Método DealerLab 3:2 — algoritmo del vecino impar",
      "Ejercicios resueltos de pagos 3:2",
      "Método DealerLab 3:2 — práctica y ficha rápida"
    ]
  },
  {
    "id": "modalidad65",
    "titulo": "Especialización 6:5",
    "descripcion": "Comprende y calcula pagos de esta modalidad.",
    "titulos": [
      "Fundamentos del pago 6:5",
      "Ejercicios resueltos de pagos 6:5"
    ]
  },
  {
    "id": "profesional",
    "titulo": "Operación avanzada y reglas",
    "descripcion": "Señales, relevo, división, seguro y variantes.",
    "titulos": [
      "Señales y comunicación de mesa",
      "Preparación, relevo y cierre de mesa",
      "División de manos y dobles: resolución avanzada",
      "Seguro y even money",
      "Variantes, rendición y carta oculta"
    ]
  },
  {
    "id": "laterales",
    "titulo": "Apuestas laterales y fichas",
    "descripcion": "Clasificación, tablas de pago y composición de importes.",
    "titulos": [
      "Perfect Pairs y apuestas laterales",
      "21+3: clasificación y liquidación",
      "Denominaciones y composición de pagos"
    ]
  },
  {
    "id": "integracion",
    "titulo": "Protección, servicio y casos integrales",
    "descripcion": "Incidencias, juego responsable y resolución de mesa.",
    "titulos": [
      "Incidencias avanzadas y trazabilidad",
      "Atención al jugador y juego responsable",
      "Casos integrales de operación de Blackjack"
    ]
  }
];
export const laboratorios = [
  {
    "id": "equipo",
    "leccion": "Equipamiento y preparación profesional de la mesa",
    "tipo": "equipo",
    "titulo": "Reconocimiento de mesa",
    "descripcion": "Identifica los instrumentos de trabajo."
  },
  {
    "id": "probabilidad-base",
    "leccion": "Probabilidades y matemáticas del Blackjack",
    "tipo": "probabilidadBase",
    "titulo": "Probabilidad desde cero",
    "descripcion": "Experimenta con la composición de la baraja."
  },
  {
    "id": "probabilidades",
    "leccion": "Probabilidades y matemáticas del Blackjack",
    "tipo": "probabilidades",
    "titulo": "Probabilidades del dealer",
    "descripcion": "Consulta resultados por carta visible y reglas."
  },
  {
    "id": "estrategia",
    "leccion": "Tabla de estrategia básica e interpretación profesional",
    "tipo": "estrategia",
    "titulo": "Estrategia básica",
    "descripcion": "Explora manos duras, suaves y pares."
  },
  {
    "id": "pagos32",
    "leccion": "Fundamentos del pago 3:2",
    "tipo": "pagoLaboratorio",
    "titulo": "Pagos 3:2",
    "descripcion": "Experimenta con las ganancias de un natural."
  },
  {
    "id": "una-suma",
    "leccion": "Método DealerLab 3:2 — tres dígitos y una sola suma",
    "tipo": "pasosCalculo",
    "titulo": "Método DealerLab",
    "descripcion": "Recorre el ejemplo de una sola suma."
  },
  {
    "id": "calculadora",
    "leccion": "Método DealerLab 3:2 — tres dígitos y una sola suma",
    "tipo": "calculadora",
    "titulo": "Calculadora DealerLab",
    "descripcion": "Cambia la apuesta y observa sus bloques y terminación."
  },
  {
    "id": "vecinos",
    "leccion": "Método DealerLab 3:2 — algoritmo del vecino impar",
    "tipo": "vecinos",
    "titulo": "Vecino impar",
    "descripcion": "Comprende transformaciones y acarreos."
  },
  {
    "id": "pagos65",
    "leccion": "Fundamentos del pago 6:5",
    "tipo": "pagoLaboratorio",
    "titulo": "Pagos 6:5",
    "descripcion": "Consulta la liquidación de esta variante."
  }
];
export function agruparBlackjack(lecciones) {
    const restantes = new Set(lecciones);
    const grupos = capitulos.map(c => {
        const filas = lecciones.filter(l => c.titulos.includes(l.titulo));
        filas.forEach(l => restantes.delete(l));
        return {...c, filas};
    }).filter(c => c.filas.length);
    if (restantes.size) grupos.push({id:'ampliaciones', titulo:'Ampliaciones', descripcion:'Contenido adicional de la disciplina.', filas:[...restantes]});
    return grupos;
}
export function laboratoriosDisponibles(lecciones) {
    return laboratorios.flatMap(lab => {
        const leccion = lecciones.find(l => l.titulo === lab.leccion && Number(l.version) >= 6);
        return leccion ? [{...lab, leccion}] : [];
    });
}
export function indiceLaboratorio(datos, clave, titulo) {
    const lab = laboratorios.find(l => l.id === clave && l.leccion === titulo);
    return lab && Array.isArray(datos?.bloques) ? datos.bloques.findIndex(b => b.tipo === lab.tipo) : -1;
}
