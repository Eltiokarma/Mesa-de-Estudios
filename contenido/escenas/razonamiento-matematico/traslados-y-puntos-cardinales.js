/*
 * Traslados y puntos cardinales en 3D (docs/holograma.md, «El molde»). Los números salen de los datos de la unidad.
 * Qué dice la profundidad: lo que se deshace. El tramo contrario se monta sobre el que deshace y solo queda a la vista lo que
 * sobra; los discos viajan por el aire y cada viaje deja su arco; la carta que pasa baja una torre y sube la otra.
 * Colores: lo recorrido (y la diferencia) naranja, la línea recta (y lo que pasa) turquesa, el disco grande carmín, T violeta.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.traslados-y-puntos-cardinales'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo', 'lee'].includes(q.momento)) return null;
  const { l, b, num } = M, D = q.datos || {}, v = q.valores || {}, mira = q.momento === 'mira', st = mira ? q.paso : 9, real = !!q.real, ap = q.momento === 'predice' && !real && q.apuesta, juega = q.momento === 'juega', regla = q.momento === 'regla', out = [];
  const E = (caja, o) => Object.assign({ cuerpos: out, caja, ancho: caja[0], alto: caja[2], vuelca: 0.6, dura: mira || real ? 1500 : 650, aire: 14, libre: true }, o), pie = (y, t, o) => out.push(l('pie', [0, y, 0], t, Object.assign({ tam: 19, dy: 24, fija: true }, o)));
  // ---------- las calles ----------
  if (D.escena === 'calles') {
    const T = D.tramos, P = [[0, 0]], S = { E: [1, 0], N: [0, 1], O: [-1, 0], S: [0, -1] }; T.forEach(t => { const a = P[P.length - 1]; P.push([a[0] + S[t.dir][0] * t.n, a[1] + S[t.dir][1] * t.n]); });
    const corte = mira ? q.estado.corte : regla || real ? 9 : T.length, hay = Math.min(T.length, corte), junta = T.length > 2 && corte >= 4, F = P[hay], xs = P.map(p => p[0]), ys = P.map(p => p[1]), L = T.slice(0, hay).reduce((s, t) => s + t.n, 0), d = Math.hypot(...F);
    const W = juega ? 7 : Math.max(...xs), H = juega ? 5 : Math.max(...ys), x0 = -0.8, x1 = W + 0.8, y0 = -0.7, y1 = H + 0.7, cx = (x0 + x1) / 2, U = Math.min(1, (x1 - x0 - 0.4) / Math.max(L, juega ? 12 : 13)), yt = y0 - 1.35, cy = (yt - 0.6 + y1) / 2;
    out.push(b('piso', x0, y0, -0.12, x1, y1, 0, undefined, { m: 'pista', sinFilo: true })); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) out.push(...M.cosas.manzana(`m${x}-${y}`, [x + 0.5, y + 0.5, 0], 0.62, (x * 3 + y * 2) % 5, 0.42));
    const fl = (k, a, z, c, z0, o) => out.push(M.flecha(k, [a[0], a[1], z0], [z[0], z[1], z0], c, Object.assign({ g: 0.24 }, o)));
    for (let i = 0; i < hay; i++) { let a = P[i], z = P[i + 1], h = 0.16; if (junta) { if (i === 1) { a = [F[0], 0]; z = F; } if (i === 2) { a = [a[0], 0]; z = [z[0], 0]; h = 0.46; } } fl(`t${i}`, a, z, 'o', h); if (!junta) out.push(l(`t${i}n`, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2, h], [{ t: String(T[i].n), c: 'o' }], { tam: 19, dx: T[i].dir === 'N' ? 18 : 0, dy: T[i].dir === 'N' ? 0 : i ? -20 : 21 })); }
    if (junta) { const x = regla ? 'x' : `x = ${num(F[0])}`, y = regla ? 'y' : `y = ${num(F[1])}`; if (F[0]) out.push(l('nx', [F[0] / 2, 0, 0.16], [{ t: x, c: 'o' }], { tam: 20, dy: 22 })); out.push(l('ny', [F[0], F[1] / 2, 0.16], [{ t: y, c: 'o' }], { tam: 20, dx: 14, ancla: 'izq' })); }
    const recta = juega || real || regla || corte >= 5; if (recta) { if (junta && F[0]) out.push(M.lamina('tri', [[0, 0, 0.09], [F[0], 0, 0.09], [...F, 0.09]], 'i', { a: 0.2, borde: 0.2 })); if (F[0] || !junta) out.push(M.linea('d', [[0, 0, 0.62], [...F, 0.62]], 'i', { g: 5 })); else out.push(M.linea('d', [[-0.28, 0, 0.3], [-0.28, F[1], 0.3]], 'i', { g: 5 })); out.push(l('dn', [F[0] / 2, F[1] / 2, 0.62], [{ t: regla ? 'd' : num(d, 1), c: 'i' }], { tam: 23, dx: -20, dy: F[0] ? -14 : 0 })); }
    out.push(M.punto('sal', [0, 0, 0.1], 't', { r: 7 }), l('salt', [0, 0, 0], 'salida', { tam: 15, dy: 18, dx: -6 }), M.punto('fin', [...F, 0.5], 'o', { r: 7 }));
    if (hay && !juega) out.push(...M.cosas.bici('bi', [F[0], F[1], 0.42], 0.95, { g: { E: 0, O: 180, N: 60, S: -60 }[T[hay - 1].dir] }));   // Rosa va en bicicleta
    if (ap && ap !== 'camino') { const z = { cinco: P[2], resta: P[2].map(n => n * 2 / 5), c: [0, 4] }[ap]; if (z) out.push(M.linea('apd', [[0, 0, 0.6], [...z, 0.6]], 'i', { g: 4, guion: [7, 6] }), M.punto('apf', [...z, 0.6], 'i', { r: 8, hueco: true })); }
    // Lo recorrido, estirado; debajo, la línea recta a la misma escala.
    let x = x0 + 0.2; T.slice(0, hay).forEach((t, i) => { out.push(b(`l${i}`, x, yt, 0, x + t.n * U - 0.04, yt + 0.42, 0.3, 'o')); x += t.n * U; }); out.push(l('ln', [x, yt + 0.2, 0.15], [{ t: regla ? 'L' : `L = ${L}`, c: 'o' }], { tam: 18, ancla: 'izq', dx: 8 })); if (recta) out.push(b('ld', x0 + 0.2, yt - 0.6, 0, x0 + 0.2 + d * U, yt - 0.18, 0.3, 'i'), l('ldn', [x0 + 0.2 + d * U, yt - 0.4, 0.15], [{ t: regla ? 'd' : `d = ${num(d, 1)}`, c: 'i' }], { tam: 18, ancla: 'izq', dx: 8 }));
    if (juega) out.push(M.asa('asa', [...F, 0.5], [{ control: 'e', dir: [1, 0, 0] }, { control: 'n', dir: [0, 1, 0] }], 'o')); if (real && q.apuesta !== 'c') out.push(M.apuesta([cx, yt - 0.6, 0], { camino: '10 cuadras', cinco: '5 cuadras', resta: '2 cuadras' }[q.apuesta], { dy: 26 }));
    return E([(x1 - x0) / 2 + 0.1, (y1 - yt + 0.6) / 2 + 0.1, 0.9], { cuerpos: M.corre(out, -cx, -cy) });
  }
  // ---------- la torre ----------
  if (D.escena === 'torre') {
    const A = D.versiones ? D.versiones[Math.min(q.estado.corte, D.versiones.length - 1)].palos : D.palos, g = D.grande, n = g, X = [-2.6, 0, 2.6], h = 0.34, Hp = h * (Math.max(n, 4) + 1.2), rr = k => 0.42 + 0.78 * (k - 1) / 5, fase = A[0].length === n ? 0 : A[2].length === n ? 3 : A[2].length ? 2 : 1, antes = 2 ** (n - 1) - 1, r2 = regla;
    out.push(b('base', -4, -1.35, -0.16, 4, 1.35, 0, undefined, { m: 'madera' })); X.forEach((x, i) => out.push({ k: `p${i}`, t: 'cil', p: [x, 0, 0, 0.09, 0.09, Hp], m: 'tabla' }, l(`pn${i}`, [x, -1.35, 0], ['A', 'B', 'C'][i], { tam: 18, dy: 16, peso: 700 })));
    A.forEach((p, i) => p.forEach((k, j) => out.push({ k: `d${k}`, t: 'cil', p: [X[i], 0, j * h + 0.01, rr(k), rr(k), h - 0.05], c: k === g ? 'h' : 'i', arco: 2.2, cuando: k === g ? [0.1, 0.7] : [0.04 * k, 0.55 + 0.05 * k] })));
    // Cada mudanza deja su arco, con lo que costó.
    const arco = (k, a, z, alto, c, t) => { out.push(M.linea(k, Array.from({ length: 17 }, (_, i) => { const u = i / 16; return [X[a] + (X[z] - X[a]) * u, 0, Hp + 0.25 + alto * 4 * u * (1 - u)]; }), c, { g: 3.4, cuando: [0.5, 0.95] }), l(`${k}t`, [(X[a] + X[z]) / 2, 0, Hp + 0.25 + alto], [{ t, c }], { tam: 21, dy: -14, peso: 700 })); }, m = r2 ? 'T(n − 1)' : String(antes);
    if (n > 1 && fase >= 1 && (!real || true)) arco('a1', 0, 1, 0.75, 'i', m); if (fase >= 2) arco('a2', 0, 2, r2 ? 2.2 : 1.9, 'h', '1'); if (fase === 3 && n > 1) arco('a3', 1, 2, 0.75, 'i', m);
    if (r2) { arco('a3', 1, 2, 0.75, 'i', m); pie(-1.35, [{ t: 'T(n)', c: 'f' }, { t: ' = 2 · ' }, { t: 'T(n − 1)', c: 'i' }, { t: ' + ' }, { t: '1', c: 'h' }], { dy: 42 }); }
    else if (fase === 3) pie(-1.35, [{ t: String(antes), c: 'i' }, { t: ' + ' }, { t: '1', c: 'h' }, { t: ' + ' }, { t: String(antes), c: 'i' }, { t: ' = ' }, { t: String(2 * antes + 1), c: 'f' }], { dy: 42, tam: 21 }); else if (juega || mira) pie(-1.35, fase ? [{ t: 'van ' }, { t: String(antes + (fase > 1 ? 1 : 0)), c: 'f' }, { t: ' movimientos' }] : 'van 0 movimientos', { dy: 42 });
    if (ap) pie(-1.35, { suma: 'uno más que antes: 32', cuad: '6 por 6: 36', doble: 'dos mudanzas de 31: 62', c: 'dos mudanzas de 31 y una más: 63' }[ap], { dy: 42 }); if (real && q.apuesta !== 'c') out.push(M.apuesta([0, -1.35, 0], `${{ suma: 32, cuad: 36, doble: 62 }[q.apuesta]} movimientos`, { dy: 66 }));
    if (juega) out.push(M.asa('asa', [X[A.findIndex(p => p.length === Math.max(...A.map(z => z.length)))], 0, h * Math.max(...A.map(z => z.length)) + 0.1], [{ control: 'n', dir: [0, 0, h] }], 'h')); return E([4.1, 1.5, Hp + 2.4], { vuelca: 0.3 });
  }
  // ---------- las cartas ----------
  if (D.escena === 'cartas' && D.ana) {
    const pasa = (mira ? (D.versiones[q.estado.corte] || {}).pasa : D.pasa) || [], p = pasa[0] || 0, cand = ap ? { dif: 8, c: 4, tres: 3, mayor: 9 }[ap] : 0, u = 4 / 38, sum = a => a.reduce((x, y) => x + y, 0), A = sum(D.ana), B = sum(D.beto), xa = -1.55, xb = 1.55, w = 0.72, pone = (k, x, z, n, c, o) => out.push(b(k, x - w, -0.5, z, x + w, 0.5, z + n * u - 0.03, c, Object.assign({ m: c === 't' ? 'papel' : undefined, arco: 0.8 }, o)), l(`${k}t`, [x, -0.5, z + n * u / 2], [{ t: String(n), c: c === 'i' ? 'i' : 't' }], { tam: 15, peso: 700 }));
    const lista = (id, x, cs, fuera) => { let z = 0; cs.filter(n => n !== fuera).forEach(n => { pone(`${id}${n}`, x, z, n, 't'); z += n * u; }); return z; }, move = p || cand; let za = lista('a', xa, D.ana, move), zb = lista('b', xb, D.beto);
    if (move) pone('pasa', p ? xb : xa, p ? zb : za + 0.35, move, 'i'); if (p) { zb += p * u; out.push(b('hueco', xa - w, -0.5, za, xa + w, 0.5, za + p * u - 0.03, 'i', { hueco: true, sinFilo: false, op: 0.55 })); }
    const a = A - p, c = B + p; out.push(b('piso', -2.9, -0.9, -0.12, 2.9, 0.9, 0, undefined, { m: 'madera', sinFilo: true }), l('na', [xa, -0.9, 0], [{ t: `Ana: ${a}`, c: 't' }], { tam: 19, dy: 18, peso: 700 }), l('nb', [xb, -0.9, 0], [{ t: `Beto: ${c}`, c: 't' }], { tam: 19, dy: 18, peso: 700 }));
    const ta = a * u, tc = c * u, dif = Math.abs(a - c), ver = !ap && D.verDif !== false; if (ver) { const lo = Math.min(ta, tc), hi = Math.max(ta, tc), X = 0; out.push(M.linea('ra', [[xa + w, -0.5, ta], [X + 0.25, -0.5, ta]], 'o', { g: 2, guion: [5, 5] }), M.linea('rb', [[X - 0.25, -0.5, tc], [xb - w, -0.5, tc]], 'o', { g: 2, guion: [5, 5] })); if (dif) out.push(M.linea('di', [[X, -0.5, lo], [X, -0.5, hi]], 'o', { g: 6 })); out.push(l('dit', [X, -0.5, hi], [{ t: dif ? `diferencia ${dif}` : 'iguales', c: 'o' }], { tam: 19, dy: -20, peso: 700 })); }
    if (p && !juega) pie(-0.9, real || dif === 0 ? [{ t: `${A} − ` }, { t: String(p), c: 'i' }, { t: ` = ${B} + ` }, { t: String(p), c: 'i' }, { t: ` = ${a}` }] : [{ t: 'Ana baja ' }, { t: String(p), c: 'i' }, { t: ', Beto sube ' }, { t: String(p), c: 'i' }], { dy: 46 }); if (real && q.apuesta !== 'c') out.push(M.apuesta([0, -0.9, 0], `la ${{ dif: 8, tres: 3, mayor: 9 }[q.apuesta]}`, { dy: 70 }));
    return E([3, 1, 38 * u * (regla ? 0.62 : 0.86) + 0.4], { vuelca: 0.2 });
  }
  return null;
});
