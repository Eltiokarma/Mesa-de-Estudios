/*
 * Resumen y síntesis en 3D: el texto en su soporte de verdad y, en la repisa, lo que cuenta cada oración: lo que se suprime queda atrás.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.resumen-y-sintesis'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'suprimir': [[/presta libros en una mesa/, 'mesalibros'], [/tres días/, 'calendario:plazo 3'], [/Arguedas/, 'libro'], [/O sea/, 'techado'], [/almuerzo/, 'comedor'], [/martes/, 'calendario:martes'], [/sopa/, 'sopa']],
    'alcance': [[/cien variedades/, 'papanativa'], [/No todas/, 'helada'], [/amarga/, 'papahelada'], [/30 fueron/, 'libros'], [/más rápido/, 'libro'], [/no avanzaron/, 'puertacerrada']],
    'parafrasis': [[/ajedrez/, 'ajedrez+trofeo'], [/fiebre/, 'fiebre'], [/tarea/, 'cuaderno'], [/^Rosa faltó hoy.$/, 'nina']],
    'relaciones': [[/llovió menos/, 'lluviapoca'], [/quinua fue mayor/, 'sacoquinua'], [/semilla nueva/, 'semilla'], [/pintaron/, 'brocha'], [/Matemática/, 'notasube']],
    'sintesis': [[/sábados en la mañana/, 'estante'], [/chacra/, 'lampa'], [/feria/, 'feria'], [/una hora más/, 'reloj:6:00'], [/pasaje/, 'monedas+carros'], [/ejercicio/, 'corazon']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
