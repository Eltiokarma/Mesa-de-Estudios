/*
 * Definiciones en 3D: el texto en su soporte de verdad y, en la repisa, cada caso que entra, se cuela o queda fuera, y las cosas que se definen.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.definiciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'genero-diferencia': [[/^Desde el 1 de diciembre/, 'mototaxi'], [/tricitaxi/, 'tricitaxi'], [/mototaxi abierto|mototaxi cerrado/, 'mototaxi'], [/^combi/, 'combi'], [/motocarga/, 'motocarga'], [/triciclo de carga/, 'triciclocarga'], [/camioneta/, 'camioneta'], [/^quena/, 'quena'], [/^zampoña/, 'zampona'], [/^charango/, 'charango'], [/^pizarra/, 'pizarra']],
    'rasgo-necesario': [[/^En esta lámina/, 'suri+gaviota+murcielago'], [/zambullidor/, 'zambullidor'], [/murciélago/, 'murcielago'], [/gaviota/, 'gaviota'], [/rana/, 'rana'], [/suri/, 'suri'], [/parihuana/, 'parihuana']],
    'definicion-a-palabra': [[/^jarra/, 'jarra'], [/^recipiente/, 'botella1'], [/^cocinar/, 'abuelaolla'], [/^olla/, 'ollabarro'], [/^sartén/, 'sarten'], [/^agricultor/, 'agricultor'], [/^ganadero/, 'ganado'], [/pastor de alpacas/, 'pastor+alpaca'], [/^ganado/, 'oveja'], [/^trabajador/, 'carpintero']],
    'definicion-defectuosa': [[/^Alpaca/, 'alpaca'], [/^Bofedal/, 'bofedal'], [/^Cóndor/, 'condor'], [/^Pescador/, 'pescador'], [/^Sequía/, 'sequia'], [/^Soltero/, 'persona']],
    'definicion-en-texto': [[/vende chuño/, 'feria'], [/chuño es una papa/, 'chuno'], [/chairo/, 'sopa'], [/muchos meses/, 'sacochuno'], [/3800/, 'cerro'], [/sienten soroche/, 'turista'], [/falta de oxígeno/, 'cansado'], [/doler la cabeza/, 'bus'], [/Camine/, 'vasoagua']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'definicion-a-palabra': { juega: {}, predice: {} },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
