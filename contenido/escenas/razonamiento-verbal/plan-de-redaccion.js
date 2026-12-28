/*
 * Plan de redacción en 3D: el texto en su soporte de verdad y, en la repisa, lo que cuenta cada oración: el orden del texto es el orden de la repisa.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.plan-de-redaccion'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'abre-y-retoma': [[/cuy es/, 'cuy'], [/restos de verduras/, 'verduras'], [/cuesta poco/, 'monedas'], [/miles de años/, 'cusco'], [/queñua es/, 'quenual'], [/corteza/, 'corteza'], [/capas guardan/, 'helada'], [/no hay árboles/, 'cerros']],
    'tiempo-y-causa': [[/dejan afuera/, 'papahelada'], [/se pisan/, 'pies'], [/se secan al sol/, 'sol'], [/queda el chuño/, 'sacochuno'], [/cortó la luz/, 'focoapagado'], [/refrigeradora/, 'refrigeradora'], [/derritieron/, 'heladomalo'], [/mitad de precio/, 'moneda']],
    'analizar-comparar': [[/son dos flautas/, 'quena+zampona'], [/quena es un/, 'quena'], [/zampoña, en/, 'zampona'], [/Ambas/, 'viento'], [/tres sistemas/, 'bici'], [/cuadro/, 'cuadro'], [/pedales/, 'pedal'], [/frenos/, 'freno']],
    'cierre': [[/tarwi es/, 'sacotarwi'], [/proteína/, 'platotarwi'], [/amargos/, 'jabon'], [/En suma/, 'platotarwi'], [/papa seca es/, 'papaseca'], [/pierde casi/, 'sol'], [/guardar/, 'costal'], [/se tuesta/, 'olla']],
    'descartar-ordenes': [[/puente de soga sobre/, 'puentesoga'], [/lo vuelven a tejer/, 'alumnos'], [/tuercen paja/, 'sogafina'], [/trenzan/, 'cable'], [/tienden/, 'puentesoga'], [/siembra quinua/, 'semilla'], [/panojas/, 'panoja'], [/golpea/, 'golpe'], [/lavan/, 'jabon'], [/costales/, 'sacoquinua']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
