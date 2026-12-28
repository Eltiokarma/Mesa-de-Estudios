/*
 * Extrapolación en 3D: el texto en su soporte de verdad y, en la repisa, el caso del texto, con sus condiciones a la vista.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.extrapolacion'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'caso-nuevo': [[/chuño se hace/, 'helada'], [/sol del día/, 'sol'], [/totora crece/, 'totora'], [/poco profunda/, 'lago'], [/sin corriente/, 'balsa']],
    'condicional': [[/río crece/, 'puentesoga'], [/cadena/, 'candado'], [/sábado llueve/, 'lluvia+coliseo'], [/puestos abren/, 'reloj:9:00']],
    'mundos-posibles': [[/cinco kilómetros/, 'colegio'], [/caminan/, 'alumnos'], [/cansados/, 'cansado'], [/desayuno/, 'desayuno'], [/pasaje/, 'moneda'], [/llovió/, 'lluvia'], [/compradores/, 'feria']],
    'criterio-del-autor': [[/distrae/, 'celular'], [/mapas/, 'celudato'], [/lo pida/, 'profesora'], [/repasar/, 'cuaderno'], [/pasa de una hora/, 'cansado'], [/tareas breves/, 'reloj:12:30']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
