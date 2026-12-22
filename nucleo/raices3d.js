/*
 * Motor «raices3d» (Mesa 8, 22 dic 2026): cuatro objetos cuyo volumen es un polinomio de grado 3 en x, y un volumen pedido K.
 * P(x) = V(x) − K vale 0 en las medidas que cumplen el pedido. Sin DOM. Lo dibuja nucleo/kit/piezas/alg-raices-3d.js.
 *   bandeja     cartulina de 48 × 30 cm con un cuadrado de lado x cortado en cada esquina: V = x(48 − 2x)(30 − 2x)
 *   jardinera   ancho x, largo x + 9, alto 15 − x:                                          V = x(x + 9)(15 − x)
 *   lata        radio x, bajo un cono de 10,5 cm de radio y 21 cm de alto; toca el cono en su borde de arriba, así que su
 *               alto es 21 − 2x:                                                            V = πx²(21 − 2x)
 *   pecera      esfera de 7,5 cm de radio con x cm de agua:                                 V = πx²(22,5 − x)/3
 * En la lata y la pecera los volúmenes se guardan sin el factor π (campo pi: true).
 * Los tres pedidos de cada objeto: 0, uno intermedio y el mayor que cabe (raíz doble en la bandeja, la jardinera y la lata;
 * en la pecera, la esfera llena, que también es la raíz doble x = 15).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Raices3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['bandeja', 'jardinera', 'lata', 'pecera'], PEDIDOS = ['cero', 'medio', 'maximo'], XMAX = 15;
  const OBJ = {
    // cs: coeficientes de V(x), de mayor a menor grado.
    bandeja: { pi: false, cs: [4, -156, 1440, 0], K: { cero: 0, medio: 2288, maximo: 3888 },
      medidas: x => [{ id: 'largo', v: 48 - 2 * x, de: '48 − 2x' }, { id: 'ancho', v: 30 - 2 * x, de: '30 − 2x' }, { id: 'alto', v: x, de: 'x' }] },
    jardinera: { pi: false, cs: [-1, 6, 135, 0], K: { cero: 0, medio: 572, maximo: 972 },
      medidas: x => [{ id: 'largo', v: x + 9, de: 'x + 9' }, { id: 'ancho', v: x, de: 'x' }, { id: 'alto', v: 15 - x, de: '15 − x' }] },
    lata: { pi: true, cs: [-2, 21, 0, 0], K: { cero: 0, medio: 243, maximo: 343 },
      medidas: x => [{ id: 'radio', v: x, de: 'x' }, { id: 'alto', v: 21 - 2 * x, de: '21 − 2x' }] },
    pecera: { pi: true, cs: [-1 / 3, 7.5, 0, 0], K: { cero: 0, medio: 198, maximo: 562.5 },
      medidas: x => [{ id: 'agua', v: x, de: 'x' }] },
  };
  const CONO = { r: 10.5, h: 21 }, ESFERA = 7.5;
  const evaluar = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
  const limpio = v => Math.round(v * 1e6) / 1e6 + 0;
  const num = (v, d = 1) => { const r = Math.round(Math.abs(v) * 10 ** d) / 10 ** d, [e, c] = String(r).split('.');
    return (v < 0 && r ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, ' ') + (c ? `,${c}` : ''); };
  const volumen = (caso, x) => limpio(evaluar(OBJ[caso].cs, x));
  const pedido = (caso, cual) => OBJ[caso].K[cual];

  function escena(v) {
    const o = OBJ[v.caso], x = v.x, V = volumen(v.caso, x), K = o.K[v.pedido], P = limpio(V - K), medidas = o.medidas(x);
    const posible = medidas.every(m => m.v >= 0), cumple = posible && P === 0;
    const vol = (n, u = true) => `${Math.abs(n * 10 - Math.round(n * 10)) > 1e-6 ? '≈ ' : ''}${num(n)}${o.pi && n ? 'π' : ''}${u ? ' cm³' : ''}`;
    // La resta se escribe con el volumen ya redondeado a décimas: así cuadra con los números que se ven.
    const redondo = Math.round(V * 10) / 10;
    const mayor = o.K.maximo, falta = medidas.find(m => m.v < 0) || null;
    const lista = medidas.map(m => `${m.id} ${num(m.v)} cm`).join(', ');
    const NOMBRE = { bandeja: 'Una bandeja de cartulina', jardinera: 'Una jardinera de madera', lata: 'Una lata bajo un cono de papel', pecera: 'Una pecera redonda de 7,5 cm de radio' }[v.caso];
    const alt = posible ? `${NOMBRE}: ${lista}. Caben ${vol(V)} y se piden ${vol(K)}. El medidor de al lado no está a escala.` : `${NOMBRE}: el ${falta.id} saldría ${num(falta.v)} cm, así que no existe.`;
    return { V, K, P, medidas, posible, cumple, falta, pi: o.pi, textoV: vol(V, false), textoK: vol(K, false), textoP: vol(redondo - K, false),
      datos: { caso: v.caso, x, V, K, mayor, medidas, posible, cumple, alt, textoV: vol(V), textoK: vol(K) } };
  }
  return { CASOS, PEDIDOS, XMAX, CONO, ESFERA, OBJ, evaluar, volumen, pedido, escena, num };
});
