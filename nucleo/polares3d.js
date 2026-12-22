/*
 * Escenas 3D de Coordenadas polares y complejos (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «Un largo y un giro» en lo que dibuja la pieza «trig-polares-3d» y en lo que miden su lectura y sus retos.
 * Sin DOM: en el navegador es window.Polares3D y en Node, require('./polares3d.js').
 *
 *   escena({ caso, r, th, m, n, t }) → { caso, x, y, r, th, datos, … }
 *     caso  'radar'     un bote pesquero en (r; θ) visto desde un barco: r en km; la antena da una vuelta mientras t va de 0 a 1
 *           'grua'      una grúa torre: gira la pluma hasta θ, corre el carro hasta r y baja la carga (r en decenas de metros)
 *           'escalera'  las potencias z¹ … zⁿ de z = m cis θ: el escalón k mide mᵏ, está girado kθ y sube a la altura k
 * Coordenadas del piso: x a la derecha, y hacia el fondo; h es la altura. La pieza las pasa a las de three.js.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Polares3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['radar', 'grua', 'escalera'];
  const rad = g => g * Math.PI / 180, lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const limpio = x => (Math.abs(x) < 1e-12 ? 0 : x);
  const xy = (r, th) => [limpio(r * Math.cos(rad(th))), limpio(r * Math.sin(rad(th)))];
  const f = (x, d = 2) => String(+x.toFixed(d)).replace('.', ',').replace('-', '−');
  const mod360 = g => ((g % 360) + 360) % 360;
  // Grúa: el carro espera a R0 de la torre; la carga viaja a la altura ALTA y baja hasta BAJA.
  const R0 = 0.8, ALTA = 2.1, BAJA = 0.25;

  // Las potencias de z = m cis θ, multiplicando cada vez por z (girar θ y estirar m).
  function potencias(m, th, n) {
    const out = []; let R = 1;
    for (let k = 1; k <= n; k++) { R *= m; const giro = k * th, [x, y] = xy(R, giro); out.push({ k, largo: R, giro, x, y }); }
    return out;
  }

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'radar', t = lim(val.t || 0, 0, 1), th = val.th;
    if (caso === 'escalera') {
      const ps = potencias(val.m, th, val.n), u = ps[ps.length - 1], k = Math.min(val.n - 1, Math.floor(t * val.n));
      const alt = `Escalera de caracol: cada escalón gira ${f(th)}° más y mide ${f(val.m)} veces el anterior. El ${val.n} está girado ${f(u.giro)}° y mide ${f(u.largo)}.`;
      return { caso, ps, k: k + 1, r: u.largo, th: u.giro, x: u.x, y: u.y, datos: { escena: caso, caso, ps, k, th, m: val.m, alt } };
    }
    const r = val.r, [x, y] = xy(r, th), base = { escena: caso, caso, r, th, x, y };
    if (caso === 'radar') {
      const haz = 360 * t, atras = mod360(haz - th);
      return { caso, r, th, x, y, datos: Object.assign(base, { haz, eco: atras < 60 ? 1 - atras / 60 : 0,
        alt: `Desde el barco, el bote está a ${f(r)} km, girado ${f(th)}° desde el eje polar: (${f(x)}; ${f(y)}).` }) };
    }
    const pluma = th * lim(t / 0.4, 0, 1), carro = R0 + (r - R0) * lim((t - 0.4) / 0.25, 0, 1), alto = ALTA + (BAJA - ALTA) * lim((t - 0.65) / 0.2, 0, 1);
    return { caso, r, th, x, y, datos: Object.assign(base, { pluma, carro, alto,
      alt: `La grúa gira ${f(th)}° y lleva la carga a ${f(10 * r)} m de la torre: (${f(10 * x)}; ${f(10 * y)}) en metros.` }) };
  }
  return { escena, potencias, xy, mod360, CASOS, R0, ALTA, BAJA };
});
