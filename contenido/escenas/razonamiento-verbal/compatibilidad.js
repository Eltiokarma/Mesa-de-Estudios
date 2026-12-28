/*
 * Compatibilidad en 3D: el texto en su soporte de verdad y, en la repisa, de qué habla cada dato y con qué choca la afirmación.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.compatibilidad'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'cuatro-casillas': [[/sala de cómputo abre/, 'computadora'], [/turno dura/, 'reloj:1:00'], [/carné/, 'carne'], [/taller de bicicletas/, 'techado'], [/inscripción es gratis/, 'ficha'], [/trae su bicicleta/, 'bici']],
    'choque-implicito': [[/Molino/, 'molino'], [/aula 5 pasaron/, 'jurado'], [/aula 3/, 'dibujo'], [/Colibrí/, 'reciclaje'], [/presentaron en el patio/, 'techado'], [/recibieron diploma/, 'diploma'], [/feria terminó/, 'reloj:1:00']],
    'alcance': [[/de julio piden|de agosto piden|de julio pide/, 'materiales'], [/Cada ficha/, 'ficha'], [/inscripción/, 'casa']],
    'idea-principal': [[/se abrió en marzo/, 'huerto'], [/Allí aprendemos/, 'regadera'], [/lechugas/, 'lechuga'], [/merece seguir/, 'semilla'], [/pasaje ni combustible/, 'monedas'], [/pedalear cansa/, 'cerro'], [/llega despierto/, 'bici']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
