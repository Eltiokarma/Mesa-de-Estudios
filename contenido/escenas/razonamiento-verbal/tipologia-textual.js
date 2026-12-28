/*
 * Tipología textual en 3D: el texto en su soporte de verdad y, en la repisa, de qué trata cada oración y para qué está escrita.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.tipologia-textual'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'normas-textualidad': [[/cortará el agua|^Cortarán/, 'cano'], [/tubería rota/, 'tuberia'], [/Llenen/, 'baldes'], [/sexto día/, 'calendario:sábado'], [/plástico/, 'tuberia'], [/baldes azules/, 'balde'], [/OCUPADO/, 'puerta']],
    'proposito': [[/despertó/, 'cama'], [/linterna/, 'linterna'], [/brillaban/, 'papahelada'], [/cortó las hojas/, 'tijeras'], [/pelo blanco/, 'abuela'], [/manos/, 'mano'], [/sombrero/, 'sombrero+manta'], [/ríe/, 'risueno'], [/sin nubes|Sin nubes/, 'luna'], [/baja de cero/, 'fiebre'], [/rompe las células/, 'hojita'], [/radio cuando|por radio/, 'radio'], [/una sola noche/, 'helada'], [/blanca y dura/, 'cerros'], [/cruje/, 'zapatos'], [/capa delgada/, 'charco'], [/lucen rígidas/, 'rama'], [/aviso a tiempo/, 'manta']],
    'explicar-o-defender': [[/papas amargas/, 'papas'], [/De noche, con/, 'papahelada'], [/De día/, 'sol'], [/se pisan/, 'pies'], [/pampas del/, 'cerros'], [/pesa más/, 'viento'], [/se junta abajo/, 'bajafrio'], [/diez grados/, 'luna'], [/vender chuño/, 'quiosco'], [/galletas/, 'chuno+galletas'], [/años guardado/, 'sacochuno'], [/no les gusta/, 'triste']],
    'tipo-dominante': [[/perdió media/, 'sequia'], [/mangueras/, 'manguera'], [/gota tras/, 'goteo'], [/suelo seco/, 'gota'], [/deberían/, 'agricultor'], [/subió con/, 'abuelo'], [/viento/, 'viento'], [/techos/, 'lago'], [/bajaron/, 'mama']],
    'niveles': [[/veinte puestos/, 'feria'], [/doscientos/, 'bus'], [/queso, chuño/, 'queso+chuno+trucha'], [/precios/, 'monedas'], [/techar/, 'techado'], [/ocho y media/, 'reloj:8:30'], [/amanece/, 'amanecer'], [/salida/, 'reloj:1:30']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
