/*
 * Propiedades periódicas en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). Lee los datos de «quim-tira» y
 * «quim-tabla» (contenido/teoria/quimica/propiedades-periodicas.js). Las cosas de «Lee» y la tira son las de la escena de
 * Tabla periódica, que va antes en `requiere`.
 * Qué dice la profundidad, además de mostrar la cosa:
 *   · los átomos son esferas a la misma escala, sobre la misma mesa: el tamaño es el radio, en picómetros;
 *   · la energía es la altura de un líquido en su tubo, todos parados sobre la misma línea;
 *   · la tabla se acuesta y cada propiedad se levanta de su casilla: se ve la cuesta entera, no casilla por casilla.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, tabla = () => (nodo ? require('./tabla-periodica.js') : root.EscenasDe['quimica.tabla-periodica']), lab = () => (nodo ? require('../../../app/sala/holo-lab.js') : root.Holo.lab); if (nodo) module.exports = f(tabla, lab); else (root.EscenasDe = root.EscenasDe || {})['quimica.propiedades-periodicas'] = f(tabla, lab); })(typeof self !== 'undefined' ? self : this, (tabla, lab) => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const { l } = M, corte = (q.estado && q.estado.corte) || 0, mira = q.momento === 'mira', O = M.cosas, PI = Math.PI, base = q.datos;
  const d = base.escenas ? { ...base, ...base.escenas.reduce((a, e) => ((e.desde || 0) <= corte ? e : a), base.escenas[0]) } : base;
  const E = (W, alto, partes, o) => ({ ...M.actos(partes.filter(p => p[1].length)), caja: [W, 1.2, alto], ancho: W, alto, vuelca: 0.13, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  const ve = x => q.real || (x.desde || 0) <= corte, pie = (k, x, t, o = {}) => l(k, [x, o.y || 0, o.z || 0], [{ t, c: o.c }], { tam: o.tam || 15, peso: o.peso || 600, dy: o.dy || 18 });

  // ---------- los átomos y los iones, a escala ----------
  if (d.vista === 'esferas') {
    const es = d.esferas.filter(ve), n = es.length, W = Math.max(3.4, n * 1.15), paso = 2 * W / n, Rm = Math.min(1.3, paso * 0.5), f = Rm / (d.max || 250), mesa = 0.5;
    const cuerpo = (e, i) => { const x = (i - (n - 1) / 2) * paso, r = e.oculto ? Rm * 0.55 : e.r * f, filas = [e.r !== undefined && [e.oculto ? '? pm' : `${M.num(e.r)} pm`, e.oculto ? undefined : 'i'], e.p !== undefined && [`${e.p} p⁺`, 'o'], e.e !== undefined && [`${e.e} e⁻`]].filter(Boolean), c = [x, 0, mesa + 0.1 + r], sinR = e.r === undefined && e.oculto;
      return [e.s, [O.torno(`b${i}`, x, 0, mesa - 0.02, [[Math.min(0.4, r * 0.8), 0], [Math.min(0.32, r * 0.55), 0.13]], 'tabla'), e.oculto ? M.esfera(`e${i}`, c, r, undefined, { m: 'plastico', a: 0.75 }) : M.esfera(`e${i}`, c, r, 'i'), ...(e.oculto ? [l(`q${i}`, [x, -r, c[2]], '?', { tam: 26, peso: 700 })] : []), l(`s${i}`, [x, 0, c[2] + r], e.s, { tam: 18, peso: 700, dy: -15 }), ...(sinR ? [['? pm']] : []).concat(filas).map(([t, col], j) => l(`t${i}${j}`, [x, -0.8, mesa - 0.1], [{ t, c: col }], { tam: 14.5, peso: 700, dy: 17 + j * 17 }))]]; };
    const lin = Math.max(...es.map(e => 1 + (e.p !== undefined) + (e.e !== undefined)));
    return E(W, 2 * Rm + 1.4, [['la mesa', [O.caja('me', -W + 0.1, -0.7, 0.32, W - 0.1, 0.7, mesa, 'tabla', { atras: 2 }), ...[-1, 1].map(s => O.caja(`mp${s}`, s * (W - 0.4) - 0.12, -0.5, 0, s * (W - 0.4) + 0.12, 0.5, 0.32, 'tabla', { atras: 3 }))]], ...es.map(cuerpo), ...(d.rotulo ? [['el rótulo', [pie('ro', 0, d.rotulo, { y: -0.8, z: mesa - 0.1, dy: 22 + lin * 17, peso: 700, tam: 15.5 })]]] : [])]);
  }

  // ---------- la energía, en tubos ----------
  if (d.vista === 'barras') {
    const bs = d.barras, n = bs.length, W = 4.7, paso = 2 * W / (n + 0.3), H = 3.5, r = Math.min(0.36, paso * 0.31), X = i => (i - (n - 1) / 2) * paso, z0 = 0.35;
    return E(W, H + 1.3, [['la gradilla', [O.caja('ga', -W + 0.15, -0.5, 0, W - 0.15, 0.5, z0, 'madera', { atras: 2 }), ...[0.25, 0.5, 0.75, 1].map((f, i) => M.linea(`li${i}`, [[-W + 0.2, 0.45, z0 + H * f], [W - 0.2, 0.45, z0 + H * f]], 't', { g: 1, a: 0.22, halo: 0, atras: 4 }))]], ...bs.map((b, i) => { const x = X(i), h = b.oculto ? 0 : H * Math.min(1, b.v / d.max); return [b.s, [...(h ? [M.vara(`l${i}`, [x, 0, z0 + r * 0.8], [x, 0, z0 + Math.max(r, h - r * 0.8)], r * 0.8, d.color || 'h', { a: b.marca || !bs.some(q0 => q0.marca) ? 1 : 0.62 })] : []), O.torno(`v${i}`, x, 0, z0, [[0, 0], [r * 0.7, r * 0.12], [r, r * 0.6], [r, H + 0.12]], 'vidrio', { vidrio: 0.16, abierto: true, liso: true, atras: -0.3 }), l(`n${i}`, [x, -r, z0 + (b.oculto ? H * 0.42 : h)], b.oculto ? '?' : M.num(b.v), { tam: b.oculto ? 24 : 13, peso: 700, dy: b.oculto ? 0 : -11 }), l(`s${i}`, [x, -0.5, 0.18], b.s, { tam: 16, peso: 700 }), ...(b.marca ? [M.linea(`m${i}`, [[x - paso * 0.46, -0.52, 0.02], [x + paso * 0.46, -0.52, 0.02], [x + paso * 0.46, -0.52, z0 + H + 0.2], [x - paso * 0.46, -0.52, z0 + H + 0.2], [x - paso * 0.46, -0.52, 0.02]], 't', { g: 2.6, halo: 0, atras: -3 })] : [])]]; }), ...(d.rotulo ? [['el rótulo', [pie('ro', 0, d.rotulo, { y: -0.5, peso: 700, tam: 15.5 })]]] : [])], { vuelca: 0.1 });
  }

  // ---------- la tabla acostada, con su propiedad de pie ----------
  if (d.periodos && !d.vista) {
    const N = [0, 2, 10, 18, 36], P = 1.02, F = 1.36, pr = d.propiedad, circ = pr && pr.forma === 'circulo', mr = (d.marcadas || []).filter(ve), W = 5.05, w = P * 0.46, SI = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
    // Los grupos 3 a 12 van en un cajón cerrado, como en la unidad de Tabla periódica: así cada casilla se lee en el celular.
    const lugar = Z => { let p = 1; while (Z > N[p]) p++; const a = Z - N[p - 1] - 1, b = N[p] - Z; return { p, c: p === 1 ? (Z === 1 ? 0 : 8) : a < 2 ? a : b < 6 ? 8 - b : 2 }; }, X = c => (c - 4) * P + 0.18, Y = p => (d.periodos / 2 + 0.5 - p) * F, H = 1.55, out = [], arriba = [];
    const casilla = (k, c, p, m, mat) => { const x = X(c), y = Y(p); return M.lamina(`${k}c`, [[x - w, y - F * 0.46, 0.15], [x + w, y - F * 0.46, 0.15], [x + w, y + F * 0.46, 0.15], [x - w, y + F * 0.46, 0.15]], undefined, { m: mat || (m ? 'azucar' : 'cartulina'), a: 1, a0: 1, borde: m ? 2.4 : 0.8, atras: 4 }); };
    out.push(O.caja('ba', X(0) - w - 0.1, Y(d.periodos) - F / 2 - 0.08, 0, X(8) + w + 0.1, Y(1) + F / 2 + 0.08, 0.14, 'tabla', { atras: 6 }));
    for (let Z = 1; Z <= N[d.periodos]; Z++) {
      const { p, c } = lugar(Z), x = X(c), y = Y(p), m = mr.find(k => k.Z === Z), v = pr && pr.valores[Z], col = pr ? pr.color : 'f', k = `z${Z}`;
      if (c === 2 && !m) continue;
      out.push(casilla(k, c, p, m));
      if (v) { const t = v / pr.max, o = { a: !mr.length || m ? 1 : 0.6 }; arriba.push([p, circ ? M.esfera(`${k}b`, [x, y + 0.16, 0.17 + 0.48 * t], 0.48 * t, col, o) : M.vara(`${k}b`, [x, y + 0.16, 0.17 + 0.17], [x, y + 0.16, 0.17 + Math.max(0.2, H * t)], 0.17, col, o)]); }
      out.push(l(`${k}s`, [x, y - F * 0.33, 0.16], SI[Z - 1], { tam: 13, peso: 700, dentro: true, atras: -2 }));
      if (m) arriba.push([p, l(`${k}v`, [x, y + 0.16, 0.17 + (v ? (circ ? 0.96 : H) * v / pr.max : 0)], [{ t: v ? `${SI[Z - 1]} ${M.num(v, Number.isInteger(v) ? 0 : 2)}` : SI[Z - 1], c: m.color || col }], { tam: 15, peso: 700, dy: -13 })]);
    }
    if (d.periodos >= 4) out.push(casilla('cj', 2, 4, false, 'madera'), l('cj1', [X(2), Y(4) + 0.12, 0.16], 'Sc a', { tam: 12, dentro: true }), l('cj2', [X(2), Y(4) - 0.3, 0.16], 'Zn', { tam: 12, dentro: true }));
    for (let p = 1; p <= d.periodos; p++) out.push(l(`p${p}`, [X(0) - w - 0.18, Y(p), 0.15], String(p), { tam: 13, peso: 700, ancla: 'der' }));
    ['1', '2', '3–12', '13', '14', '15', '16', '17', '18'].forEach((g, i) => out.push(l(`g${i}`, [X(i), Y(d.periodos) - F / 2 - 0.1, 0], g, { tam: 12.5, peso: 600, dy: 10 })));
    return E(W, 3.6, [['la tabla', out], ...[1, 2, 3, 4].map(p => [`el periodo ${p}`, arriba.filter(a => a[0] === p).map(a => a[1])]), ...(d.rotulo ? [['el rótulo', [pie('ro', 0, d.rotulo, { y: Y(d.periodos) - F / 2 - 0.1, dy: 30, peso: 700, tam: 15 })]]] : [])], { vuelca: circ ? 0.92 : 0.76, caja: [W, d.periodos * F / 2 + 0.6, 3.4] });
  }

  // ---------- el par de electrones que se jala ----------
  if (d.enlaces) {
    const on = corte >= 2 || !!q.real, u = 0.62, H = [-1.85, 0, 2.1], C = [1.35, 0, 2.1], par = on ? 0.05 : -0.5, rayo = [[-0.28, 1], [0.28, 1], [-0.28, -1], [0.28, -1], [1, 0.28], [1, -0.28]];
    return E(3.7, 4.5, [['el hidrógeno', [M.esfera('h', H, 0.62, undefined, { el: 'H' }), l('hl', [H[0], -0.62, H[2]], 'H', { tam: 22, peso: 700 })]], ['el cloro', [M.esfera('c', C, 1.08, undefined, { el: 'Cl' }), l('cl', [C[0], -1.08, C[2]], 'Cl', { tam: 24, peso: 700 }), ...rayo.map(([a, b], i) => M.esfera(`r${i}`, [C[0] + a * 1.34, 0, C[2] + b * 1.34], 0.12, 'f'))]], ['el par compartido', [O.palo('en', [H[0] + 0.55, 0.1, 2.1], [C[0] - 1, 0.1, 2.1], 0.08, 'yute', { atras: 1 }), M.esfera('p0', [par, -0.1, 2.27], 0.15, 'f', { atras: -1 }), M.esfera('p1', [par, -0.1, 1.93], 0.15, 'f', { atras: -1 })]], ...(on ? [['las cargas parciales', [l('dp', [H[0], 0, H[2] + 0.62], [{ t: 'δ+', c: 'h' }], { tam: 22, peso: 700, dy: -16 }), l('dm', [C[0] - 1.05, 0, C[2] + 1.15], [{ t: 'δ−', c: 'f' }], { tam: 22, peso: 700, dy: -6 }), M.flecha('fl', [-0.9, -0.3, 1.25], [0.25, -0.3, 1.25], 'f', { g: 3, atras: -2 }), pie('ja', -0.3, 'el Cl jala más', { z: 1.1, y: -0.3, tam: 14.5 })]]] : [])], { vuelca: 0.08 });
  }
  return tabla()(q, M);
});
