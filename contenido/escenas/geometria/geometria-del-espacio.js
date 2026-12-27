/*
 * Rectas y planos en el espacio, en 3D: el mástil con sus cables, la viga y su sombra, el poste de luz junto a la pista, la
 * laptop, el puente sobre la pista y la caja que se abre (docs/holograma.md, «Taller de los sólidos»). Las medidas son las
 * de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-espacio.js'), require('../../../app/sala/holo-plano.js')] : [root.Holo.espacio, root.Holo.plano]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.geometria-del-espacio'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [espacio, plano] = va(), D = q.datos, R = Math.PI / 180;
  const esPiso = r => r.puntos.length === 4 && r.puntos.every(p => Array.isArray(p) && p[1] === 0) && Math.abs(r.puntos[0][0] - r.puntos[1][0]) > 3;
  // El piso de la figura, hecho de un material, con sus juntas.
  const patio = (T, m, juntas = true) => { const r = (T.D.regiones || []).find(esPiso); if (!r) return []; const x = r.puntos.map(p => p[0]), z = r.puntos.map(p => p[2]), X = [Math.min(...x), Math.max(...x)], Z = [Math.min(...z), Math.max(...z)], out = [T.losa('piso', X[0], Z[0], X[1], Z[1], -0.03, 0.18, m, { atras: 30, piso: T.F(0, -0.03, 0)[2] })];
    if (juntas) { for (let a = Math.ceil(X[0]) + 0.2; a < X[1]; a += 1.2) out.push(M.linea(`jx${a.toFixed(1)}`, [T.F(a, -0.02, Z[0]), T.F(a, -0.02, Z[1])], undefined, { m: 'piedra', g: 1, halo: 0, op: 0.55, atras: 20 })); for (let a = Math.ceil(Z[0]) + 0.2; a < Z[1]; a += 1.2) out.push(M.linea(`jz${a.toFixed(1)}`, [T.F(X[0], -0.02, a), T.F(X[1], -0.02, a)], undefined, { m: 'piedra', g: 1, halo: 0, op: 0.55, atras: 20 })); }
    return out; };
  const quitaPiso = { regiones: r => esPiso(r) };
  const cinta = (T, k, a, b, w, y, m, x) => { const [p, z] = [T.P0(a), T.P0(b)], n = Math.hypot(z[0] - p[0], z[2] - p[2]) || 1, u = [(z[2] - p[2]) / n * w, -(z[0] - p[0]) / n * w]; const c = [[p[0] + u[0], y, p[2] + u[1]], [z[0] + u[0], y, z[2] + u[1]], [z[0] - u[0], y, z[2] - u[1]], [p[0] - u[0], y, p[2] - u[1]]]; return T.bloque(k, c.map(v => [v[0], y - 0.02, v[2]]), c, m, x); };

  const DE = {
    'recta-perpendicular': {
      quita: quitaPiso,
      objetos: T => { if (T.hay('T')) return [['el patio', patio(T, 'losa')], ['la varilla', [T.vara('va', 'O', 'T', 0.1, null, 'acero', { atras: 0.5 }), M.cosas.torno('pie', ...T.F(0, -0.02, 0), [[0.3, 0], [0.24, 0.07], [0.12, 0.12]], 'hierro')]]];
        const [x, , z] = T.P('P'), F = T.F(0, 0, 0), a = T.k; return [['el patio', patio(T, 'losa')], ['el mástil', [M.vara('ma', F, T.F(0, 3.06, 0), 0.09, undefined, { m: 'acero', atras: 0.4 }), M.cosas.torno('ba', F[0], F[1], F[2], [[0.34, 0], [0.3, 0.12], [0.14, 0.16]], 'piedra')]],
          ['la bandera', [M.poli('bn', [0, 1, 2, 3, 4].flatMap(i => [[x + 0.1 + i * 0.27 * a, -0.02 + 0.09 * Math.sin(i * 1.5), z - 0.12 * a], [x + 0.1 + i * 0.27 * a, -0.02 + 0.09 * Math.sin(i * 1.5), z - 0.84 * a]]), undefined, { m: 'tela', caras: [0, 1, 2, 3].flatMap(i => [[i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], [i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1]]), sinFilo: true })]],
          ['las estacas', ['A', 'B', 'C'].map(i => { const p = T.P0(i), n = Math.hypot(p[0], p[2]), u = [p[0] / n, p[2] / n]; return M.vara(`es${i}`, T.F(p[0] + u[0] * 0.1, -0.02, p[2] + u[1] * 0.1), T.F(p[0] - u[0] * 0.03, 0.24, p[2] - u[1] * 0.03), 0.075, undefined, { m: 'tabla' }); })]]; },
    },
    'proyeccion-y-angulo': {
      quita: quitaPiso, mueve: (t, T) => (/°$/.test(t) && T.v.th > 66 ? [24, -12] : null),
      objetos: T => { const A = T.P0('A'), B = T.P0('B'), n = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1, u = [(B[2] - A[2]) / n * 0.17, -(B[0] - A[0]) / n * 0.17], h = 0.17, lado = (p, s) => [[p[0] + u[0] * s, p[1], p[2] + u[1] * s], [p[0] + u[0] * s, p[1] + h, p[2] + u[1] * s], [p[0] - u[0] * s, p[1] + h, p[2] - u[1] * s], [p[0] - u[0] * s, p[1], p[2] - u[1] * s]], sombra = !T.mira || T.corte > 0;
        return [['el piso', patio(T, 'pared')], ...(sombra ? [['la sombra', [cinta(T, 'so', 'A', [B[0], 0, B[2]], 0.17, 0.005, 'mojada', { atras: 9, sinFilo: true })]]] : []), ['la viga', [T.bloque('vi', lado(A, 1), lado(B, 1), 'madera', { atras: 0.3 })]]]; },
    },
    'tres-perpendiculares': {
      quita: quitaPiso,
      objetos: T => { const [x, y, z] = T.P0('P'), F = T.F, l = T.P0('l0')[0]; return [['la vereda', patio(T, 'losa')], ['la pista', [T.losa('pi', l, -2.4, 3.6, 2.4, 0, 0.03, 'pista', { atras: 12, sinFilo: true }), ...[-1.9, -0.7, 0.5, 1.7].map((a, i) => T.losa(`ra${i}`, 3.05, a, 3.17, a + 0.6, 0.005, 0.004, 'tiza', { atras: 11, sinFilo: true })), T.losa('sa', l - 0.12, -2.4, l + 0.02, 2.4, 0.06, 0.09, 'piedra', { atras: 11.5 })]],
        ['el poste', [M.vara('po', F(x, 0, z), F(x, y, z), 0.1, undefined, { m: 'hierro', atras: 0.4 }), M.cosas.torno('pb', ...F(x, 0, z), [[0.26, 0], [0.22, 0.2], [0.12, 0.26]], 'hierro')]], ['el foco', [M.esfera('fo', F(x, y, z), 0.25, undefined, { m: 'queso', vidrio: 0.75, sinFilo: true }), M.cosas.torno('pa', ...F(x, y + 0.1, z), [[0.36, 0], [0.16, 0.2], [0, 0.26]], 'hierro')]]]; },
    },
    diedro: {
      quita: { regiones: r => r.puntos.length === 4 && (r.opacidad || 0) > 0.06 },
      objetos: T => { const [ka, pa] = T.D.regiones.map(r => r.puntos), e = 0.1, w = 3.6, L = 3.4, u = pa[2].map((v, i) => (v - pa[1][i])), n = Math.hypot(...u), U = u.map(v => v / n), N = [-U[1], U[0], 0], en = (a, z, s = 0) => [U[0] * a - N[0] * 0 + N[0] * s, U[1] * a + N[1] * s, z], teclas = [];
        for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) teclas.push(T.losa(`t${i}-${j}`, 0.5 + i * 0.36, -1.5 + j * 0.335, 0.78 + i * 0.36, -1.24 + j * 0.335, 0.0, 0.02, 'noche', { atras: 11, sinFilo: true }));
        return [['el teclado', [T.bloque('ka', ka.map(p => [p[0], -0.12, p[2]]), ka.map(p => [p[0], -0.015, p[2]]), 'acero', { atras: 14 }), T.losa('tp', 2.25, -0.55, 3.05, 0.55, -0.005, 0.02, 'plastico', { atras: 11 }), ...teclas]], ['la pantalla', [T.bloque('pa', [en(0.05, -1.8, 0.1), en(n, -1.8, 0.1), en(n, 1.8, 0.1), en(0.05, 1.8, 0.1)], [en(0.05, -1.8, 0.02), en(n, -1.8, 0.02), en(n, 1.8, 0.02), en(0.05, 1.8, 0.02)], 'acero', { atras: 9 }), T.hoja('pt', [en(0.35, -1.6, 0.01), en(n - 0.2, -1.6, 0.01), en(n - 0.2, 1.6, 0.01), en(0.35, 1.6, 0.01)], undefined, { m: 'agua', a: 0.75, a0: 0.75, borde: 0.6, atras: 8.5 })]], ['la bisagra', [M.vara('bi', T.F(0, -0.03, -1.8), T.F(0, -0.03, 1.8), 0.085, undefined, { m: 'hierro', atras: 8 })]]]; },
    },
    'rectas-cruzadas': {
      quita: quitaPiso, mueve: t => (t === 'pista' ? [-6, 20] : null),
      objetos: T => { if (!T.hay('r0')) return []; const a = T.P0('s0'), b = T.P0('s1'), y = a[1], n = Math.hypot(b[0] - a[0], b[2] - a[2]), u = [(b[0] - a[0]) / n, (b[2] - a[2]) / n], v = [u[1], -u[0]], en = (s, w, h) => [a[0] + u[0] * s + v[0] * w, h, a[2] + u[1] * s + v[1] * w], W = 0.42, tab = [en(0, W, 0), en(n, W, 0), en(n, -W, 0), en(0, -W, 0)].map(p => [p[0], 0, p[2]]), pone = h => tab.map(p => [p[0], h, p[2]]), alto = y > 0.25;
        const pas = 6, bar = [1, -1].flatMap(s => [M.linea(`ba${s}`, [T.F(...en(0, W * s, y + 0.42)), T.F(...en(n, W * s, y + 0.42))], undefined, { m: 'hierro', g: 2.4, halo: 0 }), ...Array.from({ length: pas + 1 }, (_, i) => M.linea(`bp${s}-${i}`, [T.F(...en(n * i / pas, W * s, y)), T.F(...en(n * i / pas, W * s, y + 0.42))], undefined, { m: 'hierro', g: 1.6, halo: 0 }))]);
        return [['el suelo', patio(T, 'pasto', false)], ['la pista', [T.losa('pi', -3.6, -0.55, 3.6, 0.55, 0, 0.03, 'pista', { atras: 12, sinFilo: true })]], ['el puente', [T.bloque('pu', pone(y - 0.12), pone(y - 0.01), 'piedra', { vidrio: 0.8 }), ...bar, ...(alto ? [0.06, 0.94].map((s, i) => M.vara(`co${i}`, T.F(...en(n * s, 0, 0)), T.F(...en(n * s, 0, y - 0.12)), 0.13, undefined, { m: 'piedra' })) : [])]]]; },
    },
    triedro: { m: 'carton', vidrio: 0.96 },
  };

  if (!D.tresD) {
    // El desarrollo del triedro: las tres caras de cartulina abiertas sobre la mesa y, al costado, el rincón armado si cierra.
    // Con tres ángulos que cierran, las aristas salen de la punta y sus tres extremos quedan a la misma altura: se apoyan en la mesa.
    const abre = r => { const p = r.puntos, a = p[1], b = p[p.length - 1]; let t = 0; for (let i = 1; i < p.length - 1; i++) t += Math.abs(Math.atan2(p[i][0] * p[i + 1][1] - p[i][1] * p[i + 1][0], p[i][0] * p[i + 1][0] + p[i][1] * p[i + 1][1])); return a && b ? t : 0; };
    const A = (D.regiones || []).map(abre), vale = q.momento !== 'predice' || q.real, cierra = vale && A.length === 3 && A[0] + A[1] + A[2] < 2 * Math.PI - 0.02 && A.every((a, i) => a < A[(i + 1) % 3] + A[(i + 2) % 3] - 0.02), MA = ['papel', 'cartulina', 'carton'];
    const armado = T => { if (!cierra) return []; const [a, b, c] = A, [ca, cb, cc] = A.map(Math.cos), u = [1, 0, 0], v = [ca, Math.sin(a), 0], y = (cb - ca * cc) / Math.sin(a), w = [cc, y, Math.sqrt(Math.max(0, 1 - cc * cc - y * y))], n = M.uno(M.cruz(M.res(v, u), M.res(w, u))), h = M.pto(n, u), d = h < 0 ? n.map(x => -x) : n, e1 = M.uno(M.res(u, d.map(x => x * M.pto(d, u)))), e2 = M.cruz(d, e1), r = 1.5, H = Math.abs(h) * r, X = T.F(T.B[2] - 46, T.cy, 0), g = -0.5;
      const baja = p => { const x = M.pto(p, e1) * r, z = M.pto(p, e2) * r; return [X[0] + x * Math.cos(g) - z * Math.sin(g), X[1] + x * Math.sin(g) + z * Math.cos(g), 0.04]; }, O = [X[0], X[1], H + 0.04], [U, V, W] = [u, v, w].map(baja), cara = (k, p, z, m) => M.poli(k, [O, p, z], undefined, { m, caras: [[0, 1, 2], [0, 2, 1]] });
      return [['el rincón armado', [cara('ar0', U, V, MA[0]), cara('ar1', V, W, MA[1]), cara('ar2', W, U, MA[2]), M.vara('arb', O, U, 0.05, 'o')]]]; };
    return plano(M, q, { suelo: 'madera', margen: 12, derecha: 92, alto: 1.4, vuelca: 0.86, antes: armado, objetos: {}, suelto: (p, T) => { if (p.t !== 'trazo' || !p.relleno || !p.L[0].cerrada) return null; const ro = p.ro; return [T.placa(T.clave(p, 'ca'), p.L[0].pts, 0.02, 0.075, MA[ro > 0.2 ? 2 : ro > 0.1 ? 1 : 0], { atras: 5 }), ...(p.raya ? T.trazo({ ...p, relleno: null }) : [])]; } }).escena();
  }
  return espacio(M, q, DE[q.idea] || {}).escena();
});
