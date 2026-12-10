/*
 * Generador «Lógica proposicional» (logica-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de aritmetica.logica-proposicional (docs/etapa17/propuesta-aritmetica.md §8). Funciona en el
 * navegador (window.Generadores['logica-practica']) y en Node (require). La escena vieja «Los interruptores de la lógica»
 * (logica) queda en «Más mesas del tema».
 *
 * Regla 1: el valor de verdad de cada fórmula, las tablas y lo que da cada lectura errada salen del motor (motor.js,
 * construir), el mismo que usa la teoría. La prueba (generador.test.js) rehace cada respuesta aparte, sin el motor.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   proposicion      reconocer (1) · negacion (2) · contar (3)
 *   conectivos       terna (1) · deducir (2) · simbolizar (3)
 *   condicional      cumple (1) · traducir (2) · falso (3)
 *   tautologia       filas (1) · clasificar (2) · cuales (3)
 *   de-morgan        negar (1) · equivalente (2) · simplificar (3)
 *   cuantificadores  contraejemplo (1) · negar-cuant (2) · valores (3)
 * Colores: p naranja, q turquesa, lo pedido violeta; r, s, V y F en tinta.
 * Errores: los L- de docs/investigacion/etapas-17-20/aritmetica.logica-proposicional.md (parciales o hipótesis); los LP-,
 * hipótesis de esta unidad.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorLogicaPractica || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si el motor no está (el alumno no pasó antes por la teoría), se baja
  // aquí mismo, como en cinetica-practica.
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const base = actual && actual.src ? actual.src : r.location.href;
    const url = new URL('./motor.js', base).href;
    const x = new XMLHttpRequest();
    x.open('GET', url, false);
    x.send(null);
    if (x.status !== 200 && x.status !== 0) throw new Error('logica-practica: no se pudo cargar motor.js');
    const s = doc.createElement('script');
    s.text = `${x.responseText}\n//# sourceURL=${url}`;
    doc.head.appendChild(s);
    if (!r.MotorLogicaPractica) throw new Error('logica-practica: motor.js no registró MotorLogicaPractica');
    return r.MotorLogicaPractica;
  }
})(typeof self !== 'undefined' ? self : this, function (Azar, P, M) {
  'use strict';
  const { ID, UNIDAD, VARS, TIPOS_POR_IDEA, NIVEL, IDEA_DE } = M;
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  // La solución escrita: la regla, la cuenta (con su ecuación en un renglón aparte) y la comprobación.
  const partes = x => (Array.isArray(x) ? x : [x]);
  function solucionDe(o) {
    const out = [];
    for (const p of o.pasos) {
      if (p.tipo === 'pide' || p.tipo === 'datos') continue;
      out.push(partes(p.texto));
      if (p.ecuacion) out.push(p.ecuacion);
    }
    return out;
  }
  function cerrar(rng, semilla, tipo, o) {
    const alternativas = P.armarTexto({ correcta: { clave: o.clave, texto: o.correcta }, errores: o.errores, rng });
    const usadas = new Set(), solucion = solucionDe(o);
    for (const linea of [o.enunciado, o.pregunta, ...solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion, respuesta: { valor: o.clave, unidad: '' },
      _datos: o._datos };
  }

  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'reconocer', 'papel-2': 'terna', 'papel-3': 'filas', 'papel-4': 'traducir', 'papel-5': 'negar', 'papel-6': 'contraejemplo',
    'papel-7': 'falso', 'papel-8': 'simplificar' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS), tipo = fijo || opciones.tipo || rng.elegir(TIPOS_POR_IDEA[idea]);
    return cerrar(rng, semilla, tipo, M.construir(tipo, rng, 'ahoraTu'));
  }
  return { id: ID, titulo: 'Lógica proposicional', generar, construir: M.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(M.CONSTRUIR) };
});
