/*
 * Razonamiento numérico en 3D (docs/holograma.md, «Taller de la tienda»): el corral, la hoja de respuestas, los monederos, las canicas, la suma y el chanchito,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-bazar.js')] : [root.Holo.tienda, root.Holo.bazar]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.razonamiento-numerico'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  const { meta, ...d } = q.datos, escena = { etiquetas: 'tarjetas', pizarra: 'cuenta', rondas: 'pizarra' }[d.escena] || d.escena;
  // Las partidas de canicas se anotan en la pizarra: una columna por jugador y el total.
  if (d.escena === 'rondas') Object.assign(d, { columnas: ['', ...d.jugadores.map(j => ({ t: j.nombre, papel: j.papel })), 'Total'], filas: d.filas.map(f => [f.rotulo, ...f.valores, f.total === undefined ? '' : f.total]), cabeza: true });
  return tienda(M, { ...q, datos: { nota: d.nota, escenas: [...(meta ? [{ escena: 'meta', t: meta }] : []), { ...d, desde: undefined, turno: d.desde, escena }] } }, { bloques }).escena();
});
