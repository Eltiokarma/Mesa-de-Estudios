/*
 * Textos discontinuos en 3D: el texto en su soporte de verdad y, en la repisa, lo que hay detrás de cada fila y de cada barra.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.textos-discontinuos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'tabla': [[/^Cerámica/, 'ceramica'], [/^Quena/, 'quena'], [/^Ajedrez/, 'ajedrez'], [/^Dibujo/, 'dibujo'], [/^6:00/, 'reloj:6:00'], [/^8:30/, 'reloj:8:30'], [/^13:00/, 'reloj:1:00'], [/^21:00/, 'reloj:9:00']],
    'escala': [[/^Puno/, 'sacoquinua'], [/^Juliaca/, 'sacoquinua'], [/^5/, 'examen']],
    'texto-y-grafico': [[/por las tardes/, 'estante'], [/más libros/, 'alumnos'], [/Mayo/, 'libros'], [/Junio/, 'libros'], [/plaza de Armas/, 'plaza'], [/cuentacuentos/, 'ninos']],
    'conclusion': [[/40 alumnos/, 'alumnos'], [/A pie/, 'zapatos'], [/^Combi/, 'combi'], [/Bicicleta/, 'bici'], [/goteo/, 'goteo'], [/llovió/, 'lluvia']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
