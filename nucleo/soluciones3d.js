/*
 * Motor «soluciones3d» (Mesa 8, 22 dic 2026): las soluciones de sen x = u, cos x = u, tan x = u y sen 2x = u como los
 * cortes de un plano con una espiral de radio 1. El giro x recorre la espiral y su avance por el eje cuenta las vueltas:
 * por el eje, las soluciones que difieren en vueltas enteras caen en la misma dirección; de costado se ven todas.
 * Sin DOM (regla 1). Lo usan la pieza trig-solucion-3d y la mesa «El plano que corta la espiral»
 * (trigonometria.ecuaciones-trigonometricas).
 *
 * Unidades: el radio de la espiral mide 1. Dos marcos, siempre en coordenadas de la escena (y hacia arriba):
 *   - eje acostado (resorte, carrete): el eje es x; el giro 0 mira al frente (z = 1) y el 90°, arriba. La altura es el seno.
 *   - eje parado (tobogán, escalera): el eje es y; el giro 0 mira a la derecha (x = 1) y crece en sentido antihorario visto
 *     desde arriba. El avance a la derecha es el coseno; el plano que pasa por el eje fija la tangente.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Soluciones3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, rad = g => g * PI / 180, deg = r => r * 180 / PI, red = a => Math.round(a * 1e6) / 1e6;
  const HASTA = 720;                                      // la espiral completa: dos vueltas de x
  // m: vueltas de la espiral por cada vuelta de x. paso: lo que avanza por el eje mientras x da una vuelta.
  const CASO = {
    resorte: { fn: 'sen', m: 1, eje: 'x', paso: 1.7, nombre: 'Resorte acostado en una pecera', plano: 'la superficie del agua' },
    tobogan: { fn: 'cos', m: 1, eje: 'y', paso: 1.35, nombre: 'Tobogán en espiral', plano: 'una pared de vidrio' },
    escalera: { fn: 'tan', m: 1, eje: 'y', paso: 1.35, nombre: 'Escalera de caracol', plano: 'una lámina de luz que pasa por el poste' },
    carrete: { fn: 'sen', m: 2, eje: 'x', paso: 1.7, nombre: 'Hilo enrollado en un carrete', plano: 'una lámina de luz horizontal' },
  };
  const CASOS = Object.keys(CASO);
  const VALOR = { '−1': -1, '−√2/2': -Math.SQRT2 / 2, '√2/2': Math.SQRT2 / 2, '1': 1, '√3': Math.sqrt(3) };
  const US = Object.keys(VALOR);

  // El valor principal (grados), o null si la ecuación no tiene solución.
  function principal(fn, u) {
    if (fn === 'tan') return red(deg(Math.atan(u)));
    if (Math.abs(u) > 1 + 1e-12) return null;
    const v = Math.max(-1, Math.min(1, u));
    return red(deg(fn === 'sen' ? Math.asin(v) : Math.acos(v)));
  }
  // Todas las soluciones de fn(m·x) = u en [de; a], con los dos extremos, ordenadas y sin repetir.
  function soluciones(fn, m, u, de, a) {
    const p = principal(fn, u); if (p === null) return [];
    const bases = fn === 'sen' ? [p, 180 - p] : fn === 'cos' ? [p, -p] : [p, p + 180], out = new Set();
    for (const s of bases) {
      const k0 = Math.floor((m * de - s) / 360) - 1, k1 = Math.ceil((m * a - s) / 360) + 1;
      for (let k = k0; k <= k1; k++) { const x = red((s + 360 * k) / m); if (x >= de - 1e-6 && x <= a + 1e-6) out.add(x + 0); }
    }
    return [...out].sort((p1, q) => p1 - q);
  }
  const f = x => String(Math.round(x * 10) / 10).replace('-', '−').replace('.', ',') + '°';
  const avance = (caso, x) => (x / HASTA - 0.5) * 2 * CASO[caso].paso;      // lugar a lo largo del eje, centrado
  // El punto de la espiral de radio r que corresponde al giro x.
  function punto(caso, x, r = 1) {
    const c = CASO[caso], w = rad(c.m * x), h = avance(caso, x);
    return c.eje === 'x' ? [h, r * Math.sin(w), r * Math.cos(w)] : [r * Math.cos(w), h, -r * Math.sin(w)];
  }
  // Cuánto se aparta un punto del plano del caso (0 si está en él).
  function fueraDelPlano(caso, u, p) {
    const c = CASO[caso];
    return c.fn === 'sen' ? p[1] - u : c.fn === 'cos' ? p[0] - u : (-p[2] - u * p[0]) / Math.hypot(1, u);
  }
  const ecuacion = (caso, uTxt) => { const c = CASO[caso]; return `${c.fn} ${c.m === 1 ? '' : c.m}x = ${uTxt}`; };
  // Todo lo que dibuja la pieza. t (0 a 1) es el paseo de lo que recorre la espiral dentro del intervalo.
  function escena(v) {
    const caso = v.caso, c = CASO[caso], u = VALOR[v.u], b = v.b, t = v.t === undefined ? 0 : v.t;
    const xs = soluciones(c.fn, c.m, u, 0, HASTA), dentro = xs.filter(x => x <= b + 1e-6);
    const xt = red(caso === 'tobogan' ? b * (1 - t) : b * t);               // en el tobogán se baja
    const n = dentro.length;
    const datos = {
      caso, u, uTxt: v.u, fn: c.fn, m: c.m, eje: c.eje, b, mira: v.mira || 'libre', xt, ecuacion: ecuacion(caso, v.u),
      cortes: xs.map(x => ({ x, texto: f(x), dentro: x <= b + 1e-6 })),
      alt: `${c.nombre}, cortado por ${c.plano}. ${ecuacion(caso, v.u)}, con x de 0° a ${f(b)}: ${n ? `${n} ${n === 1 ? 'corte' : 'cortes'}, en ${dentro.map(f).join('; ')}` : 'ningún corte'}.`,
    };
    return { datos, dentro, n, principal: principal(c.fn, u) };
  }
  return { escena, soluciones, principal, punto, avance, fueraDelPlano, ecuacion, grados: f, CASO, CASOS, VALOR, US, HASTA };
});
