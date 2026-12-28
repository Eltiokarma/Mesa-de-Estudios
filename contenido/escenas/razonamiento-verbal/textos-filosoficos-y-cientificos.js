/*
 * Textos filosóficos y científicos en 3D: el texto en su soporte de verdad y, en la repisa, lo que se contó, se midió o se puso a prueba.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.textos-filosoficos-y-cientificos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'texto-cientifico': [[/40 lombrices/, 'lombriz'], [/contamos 12/, 'calendario:mayo'], [/termómetro/, 'termotierra'], [/Quizá/, 'lombrizhonda'], [/300 vicuñas/, 'vicuna'], [/más pasto/, 'lluvia'], [/contaremos/, 'vicunas']],
    'metodo': [[/habas en/, 'maceta'], [/abono/, 'abono'], [/ventana/, 'ventana'], [/el doble/, 'macetagrande'], [/eligiera/, 'alumnos'], [/con música/, 'audifonos']],
    'texto-filosofico': [[/la pasa bien/, 'amigos'], [/nuestro bien/, 'mano'], [/no queremos/, 'triste'], [/Rosa ríe/, 'nina'], [/sueldo/, 'monedas'], [/cuida o/, 'semilla'], [/abuela/, 'abuelaolla']],
    'contraejemplo': [[/lee mucho escribe/, 'libros+lapiz'], [/mi salón/, 'alumnos'], [/Mía/, 'nina'], [/Toda planta/, 'macetasol'], [/cueva/, 'hongo']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
