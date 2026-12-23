/*
 * Generador «Hidrocarburos» (hidrocarburos-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.hidrocarburos (docs/tanda-b1/propuesta-quimica.md). Funciona en el navegador
 * (window.Generadores['hidrocarburos-practica']) y en Node (require). Los casos los arma motor.js, el mismo que usa la
 * teoría; la prueba (generador.test.js) rehace cada respuesta aparte, con otro lector de fórmulas.
 *
 * Tipos por idea (nivel): carbono-enlaces: hibridacion-carbono (1), familia-formula (2), sigma-pi (3) · formulas-cadenas:
 * semi-molecular (1), anillo-formula (2), faltan-h (3) · aromaticos: cual-aromatico (1), electrones-pi (2),
 * conteo-aromatico (3) · isomeros-estructurales: cual-isomero (1), nombre-cadena (2), isomero-por-nombre (3) ·
 * cis-trans-optica: revisa-doble (1), cual-cis-trans (2), carbono-quiral (3) · reacciones-organicas: tipo-reaccion (1),
 * producto-adicion (2), moles-h2 (2), combustion-o2 (3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorHidroPractica || cargarMotor(root)));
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
      if (x.status !== 200 && x.status !== 0) throw new Error(`hidrocarburos-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`hidrocarburos-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    cargar('../hidrocarburos/motor.js', 'MotorHidrocarburos');
    return cargar('./motor.js', 'MotorHidroPractica');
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
  const PAPEL = { 'papel-1': 'hibridacion-carbono', 'papel-2': 'semi-molecular', 'papel-3': 'cual-aromatico', 'papel-4': 'nombre-cadena', 'papel-5': 'cual-cis-trans',
    'papel-6': 'moles-h2', 'papel-7': 'sigma-pi', 'papel-8': 'combustion-o2' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    return cerrar(rng, semilla, tipo, MP.construir(tipo, rng));
  }
  return { id: ID, titulo: 'Hidrocarburos', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
