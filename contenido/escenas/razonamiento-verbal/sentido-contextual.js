/*
 * Sentido contextual en 3D: el texto en su soporte de verdad y, en la repisa, la escena de cada oración: de ella sale el sentido de la palabra.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.sentido-contextual'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'acepcion': [[/cielo/, 'cielo'], [/explicación/, 'profesora'], [/Pintaron/, 'salaverde']],
    'denota-connota': [[/Iván/, 'alcancia'], [/Julio/, 'fiesta'], [/pesa menos/, 'pesabalanza'], [/control/, 'calendario:lunes']],
    'palabra-precisa': [[/muro/, 'muro'], [/pregunta en voz/, 'asamblea'], [/hueco/, 'huecopared'], [/reglamento/, 'reglamento'], [/asamblea para/, 'calendario:viernes']],
    'sentido-figurado': [[/helada de junio/, 'helada'], [/granizo/, 'granizo+calamina'], [/precio de la papa/, 'sacopapa'], [/municipalidad/, 'municipio'], [/pasaje/, 'bus'], [/baño/, 'baldefrio']],
    'inferir-significado': [[/jarabe/, 'jarabe'], [/un niño lo/, 'nino'], [/frasco azul/, 'frascoazul'], [/lunes por/, 'calendario:lunes'], [/Teo/, 'amigos'], [/fiesta/, 'fiesta']],
  };
  // Lo que daría la respuesta: espera en su caja cerrada hasta que el alumno conteste.
  const GUARDA = {
    'acepcion': { juega: { ve: 'f' } },
    'sentido-figurado': { juega: { ve: 'f' } },
  };
  return va()(M, q, { reglas: COSAS[q.idea], guarda: GUARDA[q.idea] }).escena();
});
