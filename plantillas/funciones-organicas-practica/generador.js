/*
 * Generador «Funciones orgánicas» (funciones-organicas-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.funciones-organicas (docs/tanda-b2/propuesta-quimica.md). Funciona en el navegador
 * (window.Generadores['funciones-organicas-practica']) y en Node (require). Los casos los arma motor.js, el mismo que usa
 * la teoría; la prueba (generador.test.js) rehace cada respuesta aparte, con otro lector de fórmulas y de nombres.
 *
 * Tipos por idea (nivel 1, 2, 3): alcohol-fenol-eter: familia-oxigeno, clase-alcohol, cuenta-o · aldehido-cetona:
 * cual-carbonilo, formula-de-nombre, molecular-carbonilo · acido-ester: acido-o-ester, nombre-ester, partes-ester ·
 * amina-amida-nitrilo: familia-nitrogeno, clase-amina, cuenta-n · isomeria-funcion: par-isomeros, tipo-isomeria,
 * isomero-de · nombrar-monofuncional: nombre-alcohol, nombre-funcion, nombre-ramificado.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorOrgPractica || cargarMotor(root)));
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
    if (x.status !== 200 && x.status !== 0) throw new Error('funciones-organicas-practica: no se pudo cargar motor.js');
    const s = doc.createElement('script');
    s.text = `${x.responseText}\n//# sourceURL=${url}`;
    doc.head.appendChild(s);
    if (!r.MotorOrgPractica) throw new Error('funciones-organicas-practica: motor.js no registró MotorOrgPractica');
    return r.MotorOrgPractica;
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

  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'familia-oxigeno', 'papel-2': 'cual-carbonilo', 'papel-3': 'acido-o-ester', 'papel-4': 'clase-amina', 'papel-5': 'nombre-ester',
    'papel-6': 'nombre-funcion', 'papel-7': 'molecular-carbonilo', 'papel-8': 'nombre-ramificado' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    return cerrar(rng, semilla, tipo, MP.construir(tipo, rng));
  }
  return { id: ID, titulo: 'Funciones orgánicas', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
