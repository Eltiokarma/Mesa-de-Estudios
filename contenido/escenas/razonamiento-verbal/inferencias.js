/*
 * Inferencias en 3D: el texto en su soporte de verdad y, en la repisa, los hechos que el texto sí dice, puestos en la repisa.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.inferencias'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'dicho-o-inferido': [[/se cortará/, 'cano'], [/cisterna/, 'cisterna'], [/dos baldes/, 'baldes'], [/sala A/, 'puertacerrada'], [/taller de dibujo/, 'dibujo']],
    'necesaria-probable': [[/robótica reciben/, 'polo'], [/Ana está/, 'nina'], [/laboratorio/, 'robot'], [/socios/, 'feriaquinua'], [/Marta/, 'mama']],
    'implicito': [[/Kevin/, 'corre'], [/7 y 45/, 'reloj:7:45'], [/universidad/, 'birrete']],
    'intencion-global': [[/basura/, 'basura'], [/niños ya no/, 'pelota'], [/escobas/, 'escobas'], [/me caí/, 'persona'], [/poste/, 'poste'], [/alcalde/, 'municipio']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'necesaria-probable': { juega: {} },
    'intencion-global': { juega: {}, predice: {} },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
