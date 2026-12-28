/*
 * Eliminación de oraciones en 3D: el texto en su soporte de verdad y, en la repisa, lo que nombra cada oración: la que sobra se ve porque su objeto no va con los demás.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.eliminacion-de-oraciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'impertinencia': [[/totora es una planta/, 'totora'], [/cortan la totora/, 'totoraseca'], [/balsas/, 'balsa'], [/truchas/, 'jaula'], [/parte tierna/, 'raiz'], [/corral/, 'corral'], [/amarran/, 'amarra'], [/tijeras/, 'tijeras'], [/vive en la puna/, 'cerros']],
    'redundancia': [[/cocinan con leña/, 'fogon'], [/irrita los ojos/, 'casahumo'], [/cocina mejorada/, 'cocina'], [/ya no se queda/, 'chimenea'], [/gasta menos/, 'leña'], [/se produce sobre todo/, 'alpaca'], [/Abriga más/, 'oveja'], [/suavidad/, 'chompa'], [/tejido de borrego/, 'chompa']],
    'incompatibilidad': [[/puente de madera/, 'puente'], [/madera se trajo/, 'camionmadera'], [/medio hacer/, 'troncos'], [/niños pasan/, 'alumnos'], [/en bote/, 'bote'], [/abrió su biblioteca/, 'estante'], [/presta libros todos/, 'libros'], [/no ha abierto/, 'puertacerrada'], [/Cada mes/, 'cajalibros'], [/sábados permanece/, 'calendario:sábado']],
    'tapar-y-releer': [[/presta libros por/, 'libros'], [/siete días/, 'calendario:plazo 7'], [/DNI/, 'dni'], [/diccionarios no|diez diccionarios/, 'diccionario'], [/resisten las heladas/, 'helada'], [/soportan el frío/, 'luna'], [/papa amarga/, 'papahelada'], [/se siembra/, 'cerro']],
    'sin-criterio': [[/instaló paneles/, 'panel'], [/no tenía luz/, 'focoapagado'], [/Ahora tiene luz/, 'foco'], [/computadoras/, 'computadora'], [/se venden en tiendas/, 'tienda'], [/feria de ciencias/, 'calendario:set 20'], [/experimento con materiales|que se iban a botar/, 'botellas'], [/horno con cajas/, 'hornocaja'], [/jurado/, 'jurado']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'impertinencia': { juega: {}, predice: {} },
    'redundancia': { juega: {}, predice: {} },
    'incompatibilidad': { juega: {}, predice: {} },
    'tapar-y-releer': { juega: {}, predice: {} },
    'sin-criterio': { juega: {}, predice: {} },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
