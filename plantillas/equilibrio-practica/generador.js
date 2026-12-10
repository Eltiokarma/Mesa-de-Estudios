/*
 * Generador «Equilibrio químico» (equilibrio-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.equilibrio-quimico (docs/etapa15/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['equilibrio-practica']) y en Node (require).
 *
 * Regla 1: la química sale del motor de la escena (plantillas/equilibrio-quimico/motor.js); las cuentas de cada tipo,
 * del motor de esta práctica (motor.js, construir), el mismo que usa la teoría. La prueba (generador.test.js) rehace cada
 * respuesta aparte, sin los motores.
 *
 * Tipos por idea (TIPOS_POR_IDEA; NIVEL 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso. La lista está en la cabecera de motor.js.
 * Colores: concentración y presión naranja, tiempo y volumen turquesa (nunca juntos), Kc y Kp violeta, temperatura carmín.
 * Errores: EQ1 a EQ14 y los de la investigación de la etapa 15 (parciales); los QM- son hipótesis.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorEquilibrioPractica || cargarMotor(root)));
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
      if (x.status !== 200 && x.status !== 0) throw new Error(`equilibrio-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`equilibrio-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../equilibrio-quimico/motor.js', 'MotorEquilibrio');
    return cargar('./motor.js', 'MotorEquilibrioPractica');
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
  const PAPEL = { 'papel-1': 'meseta', 'papel-2': 'kc-directa', 'papel-3': 'sentido', 'papel-4': 'tabla-avance', 'papel-5': 'kp-directa',
    'papel-6': 'volumen', 'papel-7': 'despejar', 'papel-8': 'kc-alfa', 'papel-9': 'kp-de-kc', 'papel-10': 'varios-cambios' };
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
  return { id: ID, titulo: 'Equilibrio químico', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
