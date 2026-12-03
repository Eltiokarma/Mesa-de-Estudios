/*
 * Generador «Líquidos, sólidos y cambios de estado» (liquidos-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.liquidos-y-solidos (docs/etapa12/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['liquidos-practica']) y en Node (require).
 *
 * Regla 1: las presiones de vapor, las temperaturas de ebullición, las fases y las celdas salen del motor de la escena
 * (plantillas/liquidos-y-solidos/motor.js: presionVapor, ebullicion, temperaturaCurva, calentarAPresion, gasSobreAgua,
 * humedadRelativa, celda) o de cuentas de este archivo. La prueba (generador.test.js) rehace cada respuesta aparte, con
 * sus propias tablas y sin el motor ni el generador.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   orden-y-libertad  nombre-cambio (1) · estado-particulas (2) · dos-cambios (3)
 *   cristales         tipo-solido (1) · atomos-celda (2) · celda-mixta (3)
 *   capilaridad       subida-radio (1) · comparar-liquidos (2) · menisco (3)
 *   presion-vapor     ebullicion-tabla (1) · frascos (2) · volatil (3)
 *   diagrama-fases    region (1) · recta (2) · agua-presion (3)
 *   gas-humedo        humedad (1) · gas-seco (2) · rocio (3)
 * La teoría (contenido/teoria/quimica/liquidos-y-solidos.js) arma su «Ahora tú» con construir(tipo, rng, banco), con los
 * bancos de «Ahora tú»; la práctica usa los mismos. Colores (los de la unidad): presión naranja, temperatura carmín,
 * átomos que le tocan a la celda turquesa; humedad relativa, alturas y radios en tinta.
 * Errores: GQ16, GQ17, GQ18 y GQ19 (docs/investigacion/gases-soluciones-ideas-erroneas.md), BQ01
 * (docs/investigacion/encargo-3/B-errores-quimica.md); los QM- son hipótesis. Cada explicación empieza por lo que el
 * alumno pensó bien y da el valor o la idea que produce su error.
 * Seguridad: nada invita a calentar un recipiente cerrado; las ollas a presión y los frascos se describen.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorLiquidosPractica || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si los motores no están (el alumno no pasó antes por la teoría), se
  // bajan aquí mismo, como en gases-practica (3 dic). El motor de la práctica necesita antes el de la escena.
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const base = actual && actual.src ? actual.src : r.location.href;
    function cargar(rel, global) {
      if (r[global]) return r[global];
      const url = new URL(rel, base).href;
      const x = new XMLHttpRequest();
      x.open('GET', url, false);
      x.send(null);
      if (x.status !== 200 && x.status !== 0) throw new Error(`liquidos-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`liquidos-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../liquidos-y-solidos/motor.js', 'MotorLiquidos');
    return cargar('./motor.js', 'MotorLiquidosPractica');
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
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: subc, rng });
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) };
  }

  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'nombre-cambio', 'papel-2': 'atomos-celda', 'papel-3': 'subida-radio', 'papel-4': 'ebullicion-tabla', 'papel-5': 'gas-seco',
    'papel-6': 'recta', 'papel-7': 'celda-mixta', 'papel-8': 'rocio' };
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
  return { id: ID, titulo: 'Líquidos, sólidos y cambios de estado', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
