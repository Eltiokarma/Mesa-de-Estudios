/*
 * Generador «Ambiente y química aplicada» (ambiente-y-quimica-aplicada-practica), formato "predicciones" (docs/arquitectura.md).
 * Práctica por idea de quimica.ambiente-y-quimica-aplicada (docs/tanda-b3/propuesta-ambiente-y-quimica-aplicada.md). Funciona en el navegador
 * (window.Generadores['ambiente-y-quimica-aplicada-practica']) y en Node (require). Los casos los arma motor.js, el mismo que usa la
 * teoría; la prueba (generador.test.js) rehace cada respuesta aparte.
 *
 * Tipos por idea (nivel): cadenas-del-aire: aire-cadena (1), aire-reduce (2), aire-acido (3) · filtrar-no-desinfecta:
 * agua-etapa (1), agua-falta (2), agua-cloro (3) · eutrofizacion: eutro-orden (1), eutro-vertido (2), eutro-oxigeno (3) ·
 * reciclaje-flujos: flujo-vuelve (1), flujo-planta (2), flujo-necesita (3) · polimeros-adicion: poli-monomero (1),
 * poli-adicion (2), poli-condensa (2), poli-grado (3) · superficie-nano-corrosion: area-cubo (1), corrosion-caso (2),
 * area-veces (3), oxido-masa (3).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('./motor.js') : (root.MotorAmbientePractica || cargarMotor(root)));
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
      if (x.status !== 200 && x.status !== 0) throw new Error(`ambiente-y-quimica-aplicada-practica: no se pudo cargar ${rel}`);
      const s = doc.createElement('script');
      s.text = `${x.responseText}\n//# sourceURL=${url}`;
      doc.head.appendChild(s);
      if (!r[global]) throw new Error(`ambiente-y-quimica-aplicada-practica: ${rel} no registró ${global}`);
      return r[global];
    }
    return cargar('./motor.js', 'MotorAmbientePractica');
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
  const PAPEL = { 'papel-1': 'aire-reduce', 'papel-2': 'agua-falta', 'papel-3': 'eutro-vertido', 'papel-4': 'flujo-planta', 'papel-5': 'poli-condensa',
    'papel-6': 'area-cubo', 'papel-7': 'aire-acido', 'papel-8': 'oxido-masa' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS);
    const tipo = fijo || (opciones.tipo && IDEA_DE[opciones.tipo] === idea ? opciones.tipo : rng.elegir(TIPOS_POR_IDEA[idea]));
    return cerrar(rng, semilla, tipo, MP.construir(tipo, rng));
  }
  return { id: ID, titulo: 'Ambiente y química aplicada', generar, construir: MP.construir, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
