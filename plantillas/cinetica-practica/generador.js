/*
 * Generador «Cinética química» (cinetica-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.cinetica-quimica (docs/etapa14/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['cinetica-practica']) y en Node (require).
 *
 * Regla 1: las cuentas de cinética salen del motor de la escena (plantillas/cinetica/motor.js); las de cada tipo, del
 * motor de esta práctica (motor.js, construir), el mismo que usa la teoría. La prueba (generador.test.js) rehace cada
 * respuesta aparte, sin los motores.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   rapidez-pendiente      velocidad-media (1) · coeficientes (2) · unidades-coef (3)
 *   perfil-energia         ea-directa (1) · ea-inversa (2) · perfil-completo (3)
 *   factores-velocidad     regla-10 (1) · tiempo-10 (2) · superficie (3)
 *   catalizador-mecanismo  ea-catalizada (1) · especie-mecanismo (2) · etapa-lenta (3)
 *   orden-reaccion         factor-orden (1) · orden-tabla (2) · ley-tabla (3)
 *   vida-media             vidas-medias (1) · tiempo-fraccion (2) · k-vida-media (3)
 * Colores: concentración naranja, tiempo y energía turquesa (nunca juntos), velocidad violeta, temperatura carmín.
 * Errores: CI1 a CI13, C-E01 a C-E20 (parciales); los QM- son hipótesis.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorCineticaPractica || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si los motores no están (el alumno no pasó antes por la teoría), se
  // bajan aquí mismo, como en soluciones-practica. El motor de la práctica necesita antes el de la escena.
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const base = actual && actual.src ? actual.src : r.location.href;
    function cargar(rel, global) {
      if (r[global]) return r[global];
      const url = new URL(rel, base).href;
      const x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send(null);
      if (x.status !== 200 && x.status !== 0) throw new Error(`cinetica-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`cinetica-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../cinetica/motor.js', 'MotorCinetica');
    return cargar('./motor.js', 'MotorCineticaPractica');
  }
})(typeof self !== 'undefined' ? self : this, function (Azar, P, MP) {
  'use strict';
  const { ID, UNIDAD, VARS, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga } = MP;
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  function cerrar(rng, semilla, tipo, o) {
    const pool = pozo(rng, o);
    if (pool.length < 3) return null;
    const subc = elegirSinFuga(o.correcta, pool);
    if (!subc) return null;
    const alternativas = P.armarTexto({ correcta: { clave: o.clave, texto: o.correcta }, errores: subc, rng });
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion, respuesta: { valor: o.clave, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) };
  }

  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'velocidad-media', 'papel-2': 'ea-inversa', 'papel-3': 'regla-10', 'papel-4': 'ea-catalizada', 'papel-5': 'factor-orden',
    'papel-6': 'vidas-medias', 'papel-7': 'ley-tabla', 'papel-8': 'etapa-lenta' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS), tipo = fijo || opciones.tipo || rng.elegir(TIPOS_POR_IDEA[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng);
      if (!o) continue;
      const p = cerrar(rng, semilla, tipo, o);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }
  return { id: ID, titulo: 'Cinética química', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
