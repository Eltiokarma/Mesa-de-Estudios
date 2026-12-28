/*
 * Conectores en 3D: el texto en su soporte de verdad y, en la repisa, los dos hechos que une cada conector.
 * (docs/holograma.md, «Taller de la lectura»). Con los mismos datos y las mismas marcas de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-lectura.js') : root.Holo.lectura); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-verbal.conectores'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento) || !q.datos) return null;
  // Qué objeto acompaña a cada oración, según lo que nombra.
  const COSAS = {
    'relacion-primero': [[/^Ana/, 'nina+libros'], [/^Luis/, 'nino+libros'], [/simulacro/, 'dni+lapices'], [/practicó el baile/, 'bailarin']],
    'causa-consecuencia': [[/río Lampa/, 'rio+puentecerrado'], [/agua podía/, 'puentecerrado+troncos'], [/feria del domingo/, 'puentecerrado+feria'], [/sin luz/, 'colegio+focoapagado']],
    'clases': [[/muchas formas, /, 'sacoquinua+platoquinua'], [/saponina/, 'jabon'], [/agua fría/, 'balde+olla'], [/se lava, se hierve/, 'platoquinua']],
    'locuciones': [[/charcos/, 'lluvia+charco'], [/coliseo/, 'lluvia+coliseo'], [/feria se hizo igual/, 'lluvia+feria'], [/Rosa/, 'fiebre+nina'], [/mamá la recogió/, 'mama']],
    'varios-espacios': [[/papa nativa tiene/, 'papanativa+papablanca'], [/nativa casi no/, 'feria'], [/llovió muy poco/, 'lluviapoca+papa'], [/la quinua, que resiste/, 'sacoquinua']],
  };
  return va()(M, q, { reglas: COSAS[q.idea] }).escena();
});
