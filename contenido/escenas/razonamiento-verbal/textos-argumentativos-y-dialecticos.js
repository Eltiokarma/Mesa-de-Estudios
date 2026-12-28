/*
 * Textos argumentativos y dialécticos en 3D: el texto en su soporte de verdad y, en la repisa, aquello en que se apoya cada razón.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.textos-argumentativos-y-dialecticos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'tesis-razones': [[/fila del quiosco ocupa/, 'fila'], [/casi nunca/, 'nino'], [/quiosco abra/, 'quiosco'], [/dos momentos/, 'reloj:1:00'], [/al salir/, 'monedas'], [/preparar el examen/, 'examen'], [/lugar tranquilo/, 'casa'], [/queda vacía/, 'estante'], [/hasta las cinco/, 'reloj:5:00']],
    'objecion-y-respuesta': [[/quita el descanso\.$/, 'hamaca'], [/sin cuadernos/, 'cuaderno'], [/hay que descansar/, 'pelota'], [/tarea corta/, 'hoja'], [/no olvidar/, 'libro'], [/libertad/, 'uniforme'], [/caro/, 'monedas'], [/se siente menos/, 'alumnos'], [/mantenerlo/, 'uniforme']],
    'cuestion-y-posturas': [[/fondos para/, 'bus'], [/fondos/, 'monedas'], [/feria de comidas/, 'comida'], [/ganancia/, 'monedas'], [/cansa/, 'cansado'], [/rifa/, 'rifa'], [/pocas verduras|más verduras/, 'verduras'], [/cultivarlas/, 'semilla'], [/propio huerto/, 'huerto'], [/riego/, 'regadera'], [/ensalada/, 'ensalada']],
    'tesis-antitesis-sintesis': [[/distrae/, 'celular'], [/prohibirlo/, 'puertacon:SIN CELULAR'], [/datos/, 'celudato'], [/permitirlo/, 'profesora'], [/repaso/, 'examen'], [/descansar/, 'hamaca'], [/vaya bien/, 'alumnos'], [/asamblea/, 'asamblea']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
