/*
 * Prisma y pirámide en 3D: la caja de cartón y su forro, la caja sin tapa que se inclina, el mazo de cartas, la carpa, la caja
 * partida en tres pirámides, el molde con agua, la pirámide de madera cortada y la barra de tecnopor en bisel
 * (docs/holograma.md, «Taller de los sólidos»). Las medidas son las de la figura de siempre: aquí solo se dice qué es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-espacio.js'), require('../../../app/sala/holo-plano.js')] : [root.Holo.espacio, root.Holo.plano]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.prisma-y-piramide'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [espacio, plano] = va(), D = q.datos, lab = q.momento === 'lee' || q.momento === 'juega';
  const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dos = n => { const r = Array.from({ length: n }, (_, i) => i); return [r, r.slice().reverse()]; };
  // El suelo donde se apoya el sólido: un poco más ancho que su base.
  const suelo = (T, ids, m, mas = 0.5, alto = 0.12) => { const p = ids.map(T.P0), x = p.map(v => v[0]), z = p.map(v => v[2]), y = Math.min(...p.map(v => v[1])); return [T.losa('suelo', Math.min(...x) - mas, Math.min(...z) - mas, Math.max(...x) + mas, Math.max(...z) + mas, y - 0.015, alto, m, { atras: 30, piso: T.F(0, y - 0.015, 0)[2] })]; };
  const pared = (T, k, ids, m, x) => M.poli(k, ids.map(T.P), undefined, { m, caras: dos(ids.length), ...x });
  // Una carpa: la lona se trasluce, y en la cara de adelante va la puerta abierta. a, b: las esquinas de abajo; c: la punta.
  const puerta = (T, a, b, c) => { const m = mez(T.P0(a), T.P0(b), 0.5), p = [mez(m, T.P0(a), 0.34), mez(m, T.P0(c), 0.62), mez(m, T.P0(b), 0.34)]; return [T.hoja('pu', p, undefined, { m: 'carbon', a: 0.5, a0: 0.62, borde: 0 }), T.hoja('pl', [p[1], p[2], mez(p[2], T.P0(b), 0.42)], undefined, { m: 'tela', a: 0.95, a0: 0.95, borde: 1 })]; };
  const vientos = (T, l) => l.map(([id, dx, dz], i) => { const p = T.P0(id), y = p[1], e = [p[0] + dx, y, p[2] + dz]; return [M.vara(`ve${i}`, T.F(...e), T.F(e[0] + dx * 0.12, y + 0.13, e[2] + dz * 0.12), 0.045, undefined, { m: 'tabla' })]; });

  const DE = {
    prisma: lab ? { m: 'carton', vidrio: 0.78, quita: { regiones: () => false }, objetos: T => [['la mesa', suelo(T, ['S0', 'S1', 'S2'], 'madera', 0.6)]] }
      : { m: 'tela', vidrio: 0.62, objetos: T => [['el pasto', suelo(T, ['S0', 'S1', 'S3', 'S4'], 'pasto', 0.42)], ['la puerta', puerta(T, 'S0', 'S1', 'S2')], ['las estacas', vientos(T, [['S0', -0.2, 0.16], ['S1', 0.2, 0.16], ['S3', -0.2, -0.16], ['S4', 0.2, -0.16]])]] },
    'prisma-oblicuo': lab ? {
      quita: { solidos: () => true },
      objetos: T => [['la mesa', suelo(T, ['S0', 'S1', 'S2', 'S3', 'F'], 'madera', 0.45)], ['la caja', [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]].flatMap((c, i) => { const ids = c.map(n => `S${n}`); return [pared(T, `ca${i}`, ids, 'carton', { vidrio: 0.8, sinFilo: true }), M.linea(`ea${i}`, [T.P(ids[0]), T.P(ids[1])], undefined, { m: 'noche', g: 2, halo: 0 }), M.linea(`eb${i}`, [T.P(ids[3]), T.P(ids[2])], undefined, { m: 'noche', g: 2, halo: 0 }), M.linea(`ec${i}`, [T.P(ids[0]), T.P(ids[3])], undefined, { m: 'noche', g: 2, halo: 0 })]; })]],
    } : {
      quita: { solidos: () => true },
      objetos: T => { const N = 13; return [['la mesa', suelo(T, ['S0', 'S1', 'S2', 'S3', 'F'], 'madera', 0.4)], ['las cartas', Array.from({ length: N }, (_, i) => { const e = t => ['0', '1', '2', '3'].map(n => mez(T.P0(`S${n}`), T.P0(`S${+n + 4}`), t)), y = t => T.P0('S0')[1] + (T.P0('S4')[1] - T.P0('S0')[1]) * t, a = e(i / (N - 1)).map(p => [p[0], y(i / N), p[2]]), b = a.map(p => [p[0], y((i + 0.94) / N), p[2]]); return T.bloque(`k${i}`, a, b, i === N - 1 ? 'papel' : i % 2 ? 'cartulina' : 'sal', { g: 1 }); })],
        ['el dibujo', (() => { const c = ['S4', 'S5', 'S6', 'S7'].map(T.P0), m = mez(c[0], c[2], 0.5), d = c.map(p => mez(m, p, 0.86)); return [T.hoja('di', d.map(p => [p[0], p[1] + 0.005, p[2]]), undefined, { m: 'tela', a: 0.6, a0: 0.6, borde: 1.4 }), T.hoja('dr', [0, 1, 2, 3].map(i => { const p = mez(d[i], d[(i + 1) % 4], 0.5); return [mez(m, p, 0.5)[0], p[1] + 0.01, mez(m, p, 0.5)[2]]; }), undefined, { m: 'papel', a: 0.9, a0: 0.9, borde: 1 })]; })()]]; },
    },
    piramide: { m: 'tela', vidrio: 0.5, mueve: t => (/^Ap = /.test(t) ? [10, -20] : null), objetos: T => [['el pasto', suelo(T, ['S0', 'S1', 'S2', 'S3'], 'pasto', 0.45)], ['la puerta', puerta(T, 'S0', 'S1', 'S4')], ['las estacas', vientos(T, [['S0', -0.2, 0.2], ['S1', 0.2, 0.2], ['S2', 0.2, -0.2], ['S3', -0.2, -0.2]])]] },
    'volumen-piramide': lab ? {
      // Las tres pirámides, cada una de una madera distinta; si la caja sigue entera (al leer), es de vidrio.
      quita: { solidos: () => true, regiones: () => true },
      objetos: T => { const s = T.lista('solidos'), m = s.length > 2 ? ['tabla', 'madera', 'cacao'] : [null, 'madera'], fija = q.momento === 'lee'; return s.map((x, i) => [fija && !i ? 'la caja' : `la pirámide ${i + 1}`, [T.solido(`py${i}`, x, m[i] || 'vidrio', { vidrio: fija && !i ? 0.22 : 0.94, sinFilo: false }), ...T.aristas(x).map(([a, z], j) => M.linea(`py${i}e${j}`, [T.P(a), T.P(z)], undefined, { m: 'noche', g: 1.8, halo: 0 }))]]); },
    } : {
      m: 'vidrio', vidrio: 0.24,
      objetos: T => { if (T.hay('W0')) return [['la mesa', suelo(T, ['S0', 'S1', 'S2', 'S3'], 'madera', 0.5)]]; const c = ['S0', 'S1', 'S2', 'S3', 'S4'].map(T.P0), m = mez(c[0], c[2], 0.5), g = [m[0], m[1] + (c[4][1] - m[1]) * 0.22, m[2]]; return [['la mesa', suelo(T, ['S0', 'S1', 'S2', 'S3'], 'madera', 0.5)], ['el agua', [M.poli('ag', c.map(p => T.F(...mez(g, p, 0.94))), undefined, { m: 'agua', vidrio: 0.6, sinFilo: true, caras: [[1, 0, 3, 2], [4, 0, 1], [3, 0, 4], [4, 1, 2], [4, 2, 3]] })]]]; },
    },
    'tronco-de-piramide': { m: 'madera', vidrio: 0.9, tapa: true, quita: { regiones: () => true }, objetos: T => [['la mesa', suelo(T, ['0', '1', '2', '3'].map(i => (T.hay(`S${i}`) ? 'S' : 'Q') + i), 'piedra', 0.4)], ['el corte', !T.lista('solidos')[1] || !T.hay('S4') ? [] : [T.hoja('co', ['S4', 'S5', 'S6', 'S7'].map(i => { const p = T.P0(i); return [p[0], p[1] + 0.004, p[2]]; }), undefined, { m: 'cacao', a: 0.55, a0: 0.55, borde: 1 })]]] },
    'tronco-de-prisma': { m: 'sal', vidrio: 0.8, tapa: true, objetos: T => [['la mesa', suelo(T, ['S0', 'S1', 'S2'], 'madera', 0.5)]] },
  };
  // El forro desplegado: la misma cartulina, acostada en la mesa.
  if (!D.tresD) return plano(M, q, { suelo: 'madera', objetos: {}, suelto: (p, T) => (p.t === 'trazo' && p.relleno && p.L[0].cerrada ? [T.placa(T.clave(p, 'ca'), p.L[0].pts, 0.02, 0.075, 'papel', { atras: 5, g: 1.4 })] : null) }).escena();
  return espacio(M, q, DE[q.idea] || {}).escena();
});
