/*
 * Generador «Electroquímica» (electroquimica-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.electroquimica (docs/etapa17/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['electroquimica-practica']) y en Node (require).
 *
 * Regla 1: las cuentas de electroquímica salen del motor de la escena (plantillas/celda-galvanica/motor.js); las de cada
 * tipo, del motor de esta práctica (motor.js, construir), el mismo que usa la teoría. La prueba (generador.test.js)
 * rehace cada respuesta aparte, sin los motores.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   pila-galvanica        partes-pila (1) · notacion-celda (2) · afirmaciones-pila (3)
 *   potencial-fem         fem-pila (1) · potencial-faltante (2) · fem-notacion (3)
 *   espontaneidad         ocurre-sola (1) · recipiente (2) · mejor-agente (3)
 *   celda-electrolitica   producto-fundido (1) · producto-acuosa (2) · afirmaciones-electrolisis (3)
 *   electrolisis-faraday  masa-faraday (1) · tiempo-faraday (2) · celdas-serie (3) · gases-agua (3)
 *   pourbaix              zona-estable (1) · linea-tipo (2) · ph-desde-h (3)   (el 1 y el 3 llevan el diagrama como figura)
 * Colores: potencial violeta, masa naranja, carga carmín, electrones turquesa, moles violeta (nunca con un potencial).
 * Errores: EC1 a EC8 (documentados), EQ-09 y EQ-12 y las trampas de San Marcos (parciales); los demás son hipótesis.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorElectroPractica || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si los motores no están (el alumno no pasó antes por la teoría), se
  // bajan aquí mismo, como en cinetica-practica. El motor de la práctica necesita antes el de la escena.
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const base = actual && actual.src ? actual.src : r.location.href;
    function cargar(rel, global) {
      if (r[global]) return r[global];
      const url = new URL(rel, base).href;
      const x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send(null);
      if (x.status !== 200 && x.status !== 0) throw new Error(`electroquimica-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`electroquimica-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../celda-galvanica/motor.js', 'MotorCelda');
    return cargar('./motor.js', 'MotorElectroPractica');
  }
})(typeof self !== 'undefined' ? self : this, function (Azar, P, MP) {
  'use strict';
  const { ID, UNIDAD, VARS, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE } = MP;
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  function cerrar(rng, semilla, tipo, o) {
    const alternativas = P.armarTexto({ correcta: { clave: o.clave, texto: o.correcta }, errores: o.errores, rng });
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
    const p = { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion, respuesta: { valor: o.clave, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) };
    if (o.figura) p.figura = o.figura;
    return p;
  }

  // Papel (regla 6): las seis ideas, de básico a examen, sin los tipos que llevan figura.
  const PAPEL = { 'papel-1': 'partes-pila', 'papel-2': 'fem-pila', 'papel-3': 'ocurre-sola', 'papel-4': 'producto-fundido', 'papel-5': 'masa-faraday',
    'papel-6': 'linea-tipo', 'papel-7': 'fem-notacion', 'papel-8': 'celdas-serie' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    return cerrar(rng, semilla, tipo, MP.construir(tipo, rng));
  }
  return { id: ID, titulo: 'Electroquímica', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
