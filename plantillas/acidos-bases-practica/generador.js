/*
 * Generador «Ácidos y bases» (acidos-bases-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.acidos-y-bases (docs/etapa16/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['acidos-bases-practica']) y en Node (require).
 *
 * Regla 1: la química (pH, mezclas, equivalencia) sale del motor de la escena (plantillas/acidos-bases/motor.js); las
 * cuentas de cada tipo, del motor de esta práctica (motor.js, construir), el mismo que usa la teoría. La prueba
 * (generador.test.js) rehace cada respuesta aparte, sin los motores.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   acido-da-proton           quien-acido (1) · conjugado (2) · lewis (3)
 *   fuerte-no-es-concentrado  grado-ionizacion (1) · h-con-alfa (2) · ordenar-fuerza (3)
 *   ph-al-diluir              ph-fuerte (1) · ph-base (2) · veces-ph (2) · ph-log (3) · diluir-ph (3)
 *   constante-de-acidez       h-debil (1) · ph-debil (2) · k-conjugado (2) · ka-desde-ph (3)
 *   neutralizacion            moles-sobran (1) · ph-mezcla (2) · ph-mezcla-theta (3)
 *   titulacion                volumen-equivalencia (1) · concentracion-titulada (2) · ph-equivalencia (3)
 * Colores: la molaridad C naranja, volumen turquesa, moles violeta, pH carmín; [H⁺], [OH⁻], las constantes, α y θ en tinta
 * (lector en frío, 10 dic: [H⁺] y C juntos en naranja no se distinguían).
 * Errores: AB1 a AB9 y E01 a E21 (parciales); los QM- son hipótesis. Los distractores no llevan tope de escala: en este
 * tema el error típico cambia el resultado por potencias de 10 (olvidar la raíz, K_w o un cero).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorAcidosBasesPractica || cargarMotor(root)));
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
      if (x.status !== 200 && x.status !== 0) throw new Error(`acidos-bases-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`acidos-bases-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../acidos-bases/motor.js', 'MotorAcido');
    return cargar('./motor.js', 'MotorAcidosBasesPractica');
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
  const PAPEL = { 'papel-1': 'conjugado', 'papel-2': 'h-con-alfa', 'papel-3': 'ph-base', 'papel-4': 'veces-ph', 'papel-5': 'h-debil', 'papel-6': 'ph-mezcla',
    'papel-7': 'concentracion-titulada', 'papel-8': 'ka-desde-ph', 'papel-9': 'ph-mezcla-theta', 'papel-10': 'ph-equivalencia' };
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
  return { id: ID, titulo: 'Ácidos y bases', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR), KAS: MP.KAS };
});
