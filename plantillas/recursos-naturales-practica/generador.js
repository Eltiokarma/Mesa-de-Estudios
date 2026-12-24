/*
 * Generador «Petróleo y recursos naturales» (recursos-naturales-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.recursos-naturales (docs/tanda-b3/propuesta-recursos-naturales.md). Funciona en el navegador
 * (window.Generadores['recursos-naturales-practica']) y en Node (require). Los casos los arma motor.js, el mismo que usa la
 * teoría; la prueba (generador.test.js) rehace cada respuesta aparte.
 *
 * Tipos por idea (nivel): destilar-separa: frac-plato (1), frac-proceso (2), craq-falta (2), craq-masa (3) · octanaje:
 * oct-patron (1), oct-motor (1), oct-afirma (2), oct-mezcla (3) · combustion: comb-o2 (1), comb-masa (2), comb-co (2),
 * comb-parte (3) · mena-ley-metal: mena-metal (1), mena-etapa (1), mena-ley (2), mena-horno (3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorRecursosPractica || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si el motor no está (el alumno no pasó antes por la teoría), se baja
  // aquí mismo, como en cinetica-practica.
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const base = actual && actual.src ? actual.src : r.location.href;
    function cargar(rel, global) {
      if (r[global]) return r[global];
      const url = new URL(rel, base).href;
      const x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send(null);
      if (x.status !== 200 && x.status !== 0) throw new Error(`recursos-naturales-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`recursos-naturales-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    return cargar('./motor.js', 'MotorRecursosPractica');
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

  // Papel (regla 6): las cuatro ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'frac-plato', 'papel-2': 'oct-patron', 'papel-3': 'comb-o2', 'papel-4': 'mena-metal', 'papel-5': 'craq-falta',
    'papel-6': 'comb-co', 'papel-7': 'mena-ley', 'papel-8': 'mena-horno' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    return cerrar(rng, semilla, tipo, MP.construir(tipo, rng));
  }
  return { id: ID, titulo: 'Petróleo y recursos naturales', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
