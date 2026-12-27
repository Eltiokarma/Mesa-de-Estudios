/*
 * Sucesiones y series en 3D: las pilas de monedas, la gradería y la barra de chocolate (docs/holograma.md, «Taller de la tienda»), y las
 * gráficas y tablas con los objetos del pupitre. Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-pupitre.js'), require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-coliseo.js')] : [root.Holo.plano, root.Holo.pupitre, root.Holo.tienda, root.Holo.coliseo]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['algebra.sucesiones-y-series'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, pupitre, tienda, bloques] = va();
  if (q.pieza === 'arit-sucesion') return tienda(M, { ...q, datos: { ...q.datos, escena: q.datos.objeto, pasos: undefined } }, { bloques }).escena();
  // El tanque que se llena y se gasta: su varilla de medir a la izquierda, el agua a su altura y la raya de lleno.
  if (q.idea === 'recurrencia' && q.momento === 'lee') {
    const cuadro = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], recta = p => p.t === 'trazo' && p.L[0].pts.length === 2;
    return plano(M, q, {
      pie: true, vuelca: 0.16, margen: 8, fondo: 1.6, mueve: (p, d) => (/^lleno/.test(d) ? [30, -20] : d === 'litros' ? [-34, -2] : null),
      antes: T => {
        const agua = T.L.find(p => p.t === 'trazo' && p.relleno && p.L[0].pts.length === 4), t = T.L.find(p => p.t === 'trazo' && !p.relleno && p.L[0].pts.length === 4), raya = T.L.find(p => recta(p) && p.guion), [, [x0, y1], [x1], [, y0]] = t.L[0].pts, w = T.caja(agua.L[0].pts), nivel = T.L.filter(p => recta(p) && p.so < 0.3 && Math.abs(p.L[0].pts[0][1] - p.L[0].pts[1][1]) < 0.1).map(p => p.L[0].pts[0][1]), D = -1.7;
        T.quita = new Set(T.L.filter(p => p.t === 'texto' && p.y > y1 + 10));
        return [['el piso', [T.placa('pi', cuadro(T.B[0] + 2, y1 + 2, T.B[2] - 2, y1 + 7), D - 0.5, 0.6, 'losa', { atras: 20 })]],
          ['el tanque', [T.placa('tf', cuadro(x0 - 3, y0, x1 + 3, y1 + 2), D - 0.1, D, 'plastico', { atras: 18 }), T.placa('tb', cuadro(x0 - 3, y1, x1 + 3, y1 + 2.5), D, 0.02, 'plastico', { atras: 17 }), T.placa('ti', cuadro(x0 - 3, y0, x0, y1), D, 0.02, 'plastico', { atras: 12 }), T.placa('td', cuadro(x1, y0, x1 + 3, y1), D, 0.02, 'plastico', { atras: 12 })]],
          ['el agua', [T.placa('ag', cuadro(w[0] + 0.5, w[1], w[2] - 0.5, w[3]), D, -0.04, undefined, { c: 'o', atras: 9 })]],
          ['la raya de lleno', [T.hilo('ll', raya.L[0].pts, 't', { g: 3, guion: [6, 5], h: 0.06, atras: 3 })]],
          ['la varilla de medir', [T.placa('va', cuadro(38, y0 - 4, 54, y1 + 2), -0.3, -0.1, 'madera', { atras: 8 }), ...nivel.map((y, i) => T.hilo(`nv${i}`, [[42, y], [54, y]], 't', { g: 1.8, h: -0.08, atras: 6 }))]]];
      },
      suelto: () => [],
    }).escena();
  }
  return plano(M, q, pupitre.de(q)).escena();
});
