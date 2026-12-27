/*
 * Fluidos en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). No calcula física: lee los mismos datos que la pieza
 * fis-fluidos (contenido/teoria/fisica/fluidos.js) y pone la cosa de la que habla el texto: ladrillos en la arena, un buzo en
 * su piscina, la manguera del albañil, el elevador del taller, la piedra que cuelga del dinamómetro, la manguera del jardín.
 * Qué dice la profundidad: que un líquido llena un lugar y aprieta en todas las direcciones. Se ve el área que apoya, el agua
 * que hay encima y el volumen que se le quitó. Las medidas de una escena están todas en la misma escala.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['fisica.fluidos'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento)) return null;
  const { l, num } = M, O = M.cosas, G = Math.PI / 180, mira = q.momento === 'mira', D = q.datos || {}, d = D.pasos ? D.pasos[(q.estado && q.estado.paso) || 0] : D;
  const E = (partes, caja, o) => ({ ...M.actos(partes), caja, ancho: caja[0], alto: caja[2], vuelca: 0.2, giro: 0, aire: 8, dura: mira || q.real ? 1300 : 600, libre: true, ...o });
  // «F_{1} = 100 N» → partes con subíndice.
  const P = (t, c) => String(t).split(/(_\{[^}]*\})/).filter(Boolean).map(s => (s.startsWith('_{') ? { t: s.slice(2, -1), sub: true, c } : { t: s, c }));
  const cifra = t => { const m = /-?\d+(?:[ ,]\d+)*/.exec(t || ''); return m ? +m[0].replace(/ /g, '').replace(',', '.') : null; };
  const cota = (k, x, y, z0, z1, t, c, lado = -1) => [M.linea(`${k}l`, [[x, y, z0], [x, y, z1]], c, { g: 2.2, atras: -3 }), ...[z0, z1].map((z, i) => M.linea(`${k}${i}`, [[x - 0.09, y, z], [x + 0.09, y, z]], c, { g: 2.2, atras: -3 })), l(`${k}t`, [x, y, (z0 + z1) / 2], [{ t, c }], { tam: 15.5, ancla: lado < 0 ? 'der' : 'izq', dx: lado * 7 })];
  const fuerza = (k, a, z, t, c, o = {}) => [M.flecha(k, a, z, c, { g: o.g || 0.16, atras: -4 }), ...(t ? [l(`${k}t`, z, P(t, c), { tam: 16, dy: z[2] < a[2] ? 14 : -13, ...o.l })] : [])];
  // Los textos sueltos de la pieza van arriba o al pie de la escena, según su altura en el dibujo plano.
  const sueltos = (top, y) => (d.textos || []).map((t, i) => l(`tx${i}`, t.y < 120 ? [0, 0, top] : [0, y, 0], P(t.t, t.color), { tam: t.t.length < 3 ? 26 : t.t.length > 34 ? 13.5 : 15, dy: t.y < 120 ? -12 : 40, dx: t.t.length < 3 ? (t.x - 160) * 0.95 : 0 }));
  const LIQ = { 1: 'agua', 2: 'aceite', 3: 'mercurio' };

  // ---------- ladrillos en la arena: en centímetros ----------
  if (d.escena === 'ladrillos') {
    const ms = d.montones, N = ms.length, DIM = { echado: [20, 10, 5], canto: [20, 5, 10], parado: [10, 5, 20] }, xs = N === 1 ? [0] : [-13.5, 13.5], W = N === 1 ? 21 : 27, partes = [['la arena', [O.caja('ar', -W, -10, -4, W, 10, 0, 'arena', { atras: 2 }), ...Array.from({ length: 26 }, (_, i) => M.punto(`gr${i}`, [((i * 0.7548) % 1 * 2 - 1) * W * 0.96, ((i * 0.5698) % 1 * 2 - 1) * 9.4, 0], undefined, { m: 'arena', r: 0.9, atras: 1.5 }))]]]; let top = 0;
    ms.forEach((m, i) => {
      const [a, b, h] = DIM[m.cara], x = xs[i], s = m.hunde * 0.12, n = Math.round(m.n), alz = m.alzado ? 4 : 0, c = [], z1 = n * h - s + alz;
      // Lo que se hunde se ve por el borde de arena que levanta: más alto cuanto más aprieta.
      for (let j = 0; j < n; j++) { const z0 = Math.max(0, j * h - s) + alz; c.push(...O.ladrillo(`l${i}${j}`, [x, 0, z0], [a, b, (j + 1) * h - s + alz - z0])); }
      if (s > 0 && !alz) { const e = 0.7 + s * 0.5, r = s * 0.55; c.push(O.caja(`b${i}a`, x - a / 2 - e, -b / 2 - e, 0, x + a / 2 + e, -b / 2, r, 'arena', { g: 0.6 }), O.caja(`b${i}b`, x - a / 2 - e, -b / 2, 0, x - a / 2, b / 2 + e, r, 'arena', { g: 0.6 }), O.caja(`b${i}c`, x + a / 2, -b / 2, 0, x + a / 2 + e, b / 2 + e, r, 'arena', { g: 0.6 })); }
      if (m.texto) c.push(l(`t${i}`, [x, -10, -4], P(m.texto.replace('.', ',')), { tam: 15.5, dy: 14 })); if (m.arriba) c.push(l(`a${i}`, [x, 0, z1], P(m.arriba), { tam: 17, dy: -16 }));
      if (m.flecha) c.push(...fuerza(`f${i}`, [x, 0, z1 + 8], [x, 0, z1 + 0.4], null, 'h', { g: 1.1 }), l(`f${i}t`, [x + 1.5, 0, z1 + 5], P(m.flecha.texto, 'h'), { tam: 18, ancla: 'izq', dx: 8 }));
      top = Math.max(top, z1 + (m.flecha ? 8 : m.arriba ? 3 : 0)); partes.push([m.cara === 'echado' ? 'el ladrillo echado' : m.cara === 'canto' ? 'el ladrillo de canto' : 'el ladrillo parado', c]);
    });
    return E(partes, [W, 10, Math.max(N === 1 ? 17 : 14, top)], { vuelca: 0.3 });
  }

  // ---------- el buzo ----------
  if (d.escena === 'buzo') {
    const lago = /lago/i.test(d.lugar || ''), W = 3.6, F = 1.5, H = 4.6, z = m => H * (1 - m / d.max), mar = d.max > 4 ? 2 : 0.5, b = d.buzos;
    const pared = lago ? 'piedra' : 'losa', fondo = [O.caja('fo', -W, -F, -0.25, W, F, 0, lago ? 'arena' : 'losa', { atras: 3 }), O.caja('at', -W, F, -0.25, W, F + 0.2, H + 0.25, pared, { atras: 3, sinSombra: true }), O.caja('iz', -W - 0.2, -F, -0.25, -W, F + 0.2, H + 0.25, pared, { atras: 2.6, sinSombra: true }), O.caja('de', W, -F, -0.25, W + 0.2, F + 0.2, H + 0.25, pared, { atras: 2.6, sinSombra: true })];
    if (lago) fondo.push(...[[-2.6, 0.5, 0.5], [2.4, 0.7, 0.62], [1.7, 0.2, 0.34]].flatMap(([x, y, r], i) => O.piedra(`pi${i}`, [x, y, 0], r).map(c => ({ ...c, atras: 2.2 }))));
    else for (let i = 1; i < 6; i++) fondo.push(M.linea(`az${i}`, [[-W, F - 0.01, H * i / 6], [W, F - 0.01, H * i / 6]], undefined, { m: 'losa', g: 0.7, halo: 0, a: 0.5, atras: 2.8 }));
    const marcas = []; for (let m = mar; m <= d.max + 1e-9; m += mar) marcas.push(l(`m${m}`, [-W, -F, z(m)], `${num(m)} m`, { tam: 12, ancla: 'izq', dx: 5, dy: m === d.max ? -4 : 0 }), M.linea(`k${m}`, [[-W, -F, z(m)], [-W + 0.16, -F, z(m)]], 't', { g: 1.4, halo: 0, atras: -2 }));
    const agua = [O.caja('ag', -W, -F, 0, W, F, H, 'agua', { vidrio: 0.34, atras: -0.5, sinFilo: true }), M.lamina('su', [[-W, -F, H], [W, -F, H], [W, F, H], [-W, F, H]], undefined, { m: 'agua', a: 0.22, borde: 0.6, atras: -0.6 })];
    const bz = b.flatMap((u, i) => { const x = b.length > 1 ? (i ? 1.5 : -1.2) : 0.5, zz = Math.max(0.2, z(u.prof)); return [...O.buzo(`bz${i}`, [x, 0, zz], 1.7), ...(u.textoH && u.prof > 0 ? cota(`h${i}`, x - 1.45, -0.2, H, zz, u.textoH, 'f') : u.textoH ? [l(`h${i}t`, [x - 1.3, 0, H], P(u.textoH, 'f'), { tam: 15.5, ancla: 'der', dy: 14 })] : []), ...(u.texto ? [l(`p${i}`, [x + 0.35, 0, zz], P(u.texto, 'o'), { tam: 18, dy: u.prof / d.max > 0.86 ? -30 : 24 })] : [])]; });
    return E([['el agua', [...fondo, ...agua, ...marcas]], ['el buzo', bz], ['el aire', [...(d.aire ? [l('ai', [0, 0, H + 0.25], P(d.aire, 'o'), { tam: 16, dy: -14 })] : []), l('lu', [0, -F, -0.25], d.lugar || '', { tam: 15.5, dy: 18 })]]], [W + 0.3, F, H + 0.8], { vuelca: 0.16 });
  }

  // ---------- vasos y frascos con líquido quieto ----------
  if (d.escena === 'vasos') {
    const rs = d.recipientes, N = rs.length, H = 4, CW = 2.9, F = { recto: [[0, 1.05], [1, 1.05]], ancho: [[0, 1.32], [1, 1.32]], botella: [[0, 1.02], [0.38, 1.02], [0.62, 0.42], [1, 0.36]], embudo: [[0, 0.4], [0.3, 0.44], [1, 1.32]], tanque: [[0, 1.5], [1, 1.5]] }, X = i => (i - (N - 1) / 2) * CW, zS = i => H * rs[i].nivel / d.alto, z = (i, m) => zS(i) - H * m / d.alto;
    const partes = rs.map((r, i) => { let de = r.nivel; const capas = r.capas ? r.capas.slice().reverse().reduce((a, c) => { const h = (a.length ? a[a.length - 1][0] : 0) + c.espesor / d.alto; return [...a, [h, LIQ[c.tono] || 'agua']]; }, []) : [[r.nivel / d.alto, 'agua']], out = [...O.recipiente(`v${i}`, [X(i), 0, 0], H, F[r.forma] || F.recto, capas)];
      if (r.capas) r.capas.forEach((c, j) => { out.push(l(`n${i}${j}`, [X(i), -0.4, z(i, r.nivel - de + c.espesor / 2)], c.nombre, { tam: 15 })); de -= c.espesor; }); if (r.rotulo) out.push(l(`r${i}`, [X(i), -1.3, 0], r.rotulo, { tam: 15, dy: 36 })); return [r.rotulo ? `el recipiente ${r.rotulo}` : 'el vaso', out]; });
    const med = [...(d.cotas || []).flatMap((c, i) => { const lado = c.lado === 'der' ? 1 : -1, R = (F[rs[c.k].forma] || F.recto)[0][1]; return cota(`c${i}`, X(c.k) + lado * (R + 0.35), 0, z(c.k, c.de), z(c.k, c.a), c.texto, c.color || 'f', lado); }), ...(d.puntos || []).flatMap((p, i) => [M.punto(`p${i}`, [X(p.k), -0.2, Math.max(0.1, z(p.k, p.prof) + 0.1)], p.color || 'o', { r: 4.6, atras: -3 }), ...(p.rotulo ? [l(`pt${i}`, [X(p.k), -1.3, 0], P(p.rotulo, p.color || (/Pa/.test(p.rotulo) ? 'o' : 't')), { tam: p.rotulo === '?' ? 24 : 17, dy: 14 })] : [])])];
    return E([...partes, ['las medidas', [...med, ...sueltos(H, -1.4)]]], [N === 1 ? 3.2 : N * CW / 2 + 0.1, 1.4, H * 1.03 + 0.2], { vuelca: 0.15 });
  }

  // ---------- la manguera de nivel del albañil ----------
  if (d.escena === 'manguera') {
    const H = 4.2, z0 = 0.75, xs = [-1.5, 1.5], an = d.anchos || [22, 22], R = an.map(a => a * 0.0125 + 0.05), z = m => z0 + (H - z0) * m / d.alto, y = 0, hay = d.izq.agua > 0 || d.der.agua > 0, cod = (k, r, mat, o) => { const n = 9; return Array.from({ length: n }, (_, i) => { const a = (180 + 180 * i / n) * G, b = (180 + 180 * (i + 1) / n) * G, p = t => [xs[1] * Math.cos(t), y, z0 + 0.62 * Math.sin(t)]; return O.palo(`${k}${i}`, p(a), p(b), r, mat, { sinFilo: true, ...o }); }); }, rmin = Math.min(...R);
    const tabla = [O.caja('ta', -3.3, 0.55, 0, 3.3, 0.75, H + 0.3, 'madera', { atras: 3 }), ...[1, 2, 3].map(i => M.linea(`ve${i}`, [[-3.3, 0.54, (H + 0.3) * i / 4], [3.3, 0.54, (H + 0.3) * i / 4]], undefined, { m: 'madera', g: 0.8, halo: 0, a: 0.4, atras: 2.8 }))];
    const rama = (k, i, u) => { const zs = [z0, ...(u.agua > 0 ? [z(u.agua)] : [])], c = [O.torno(`${k}v`, xs[i], y, z0, [[R[i], 0], [R[i], H - z0]], 'vidrio', { vidrio: 0.3, abierto: true })]; if (u.agua > 0) c.unshift(O.torno(`${k}a`, xs[i], y, z0, [[R[i] * 0.88, 0], [R[i] * 0.88, zs[1] - z0]], 'agua', { vidrio: 0.9, sinFilo: true })); if (u.aceite) c.splice(1, 0, O.torno(`${k}o`, xs[i], y, zs[1], [[R[i] * 0.88, 0], [R[i] * 0.88, z(u.aceite) - zs[1]]], 'aceite', { vidrio: 0.92, sinFilo: true })); return O.pon(k, [0, 0, 0], c); };
    const tubo = [...cod('cv', rmin, 'vidrio', { vidrio: 0.35 }), ...(hay ? cod('ca', rmin * 0.86, 'agua', { vidrio: 0.7 }) : [])];
    const med = [...(d.nivel ? [M.linea('nv', [[-2.7, -0.3, z(d.nivel)], [2.7, -0.3, z(d.nivel)]], 't', { g: 1.6, guion: [5, 4], atras: -2 })] : []), ...(d.puntos || []).flatMap((p, i) => { const s = p.rama === 'izq' ? 0 : 1; return [M.punto(`p${i}`, [xs[s], -R[s], z(p.y)], p.color || 'o', { r: 5, atras: -4 }), l(`pt${i}`, [xs[s] + (s ? -1 : 1) * (R[s] + 0.12), -R[s], z(p.y)], P(p.rotulo, p.color), { tam: 17, ancla: s ? 'der' : 'izq', dx: s ? -4 : 4, dy: 13 })]; }), ...(d.cotas || []).flatMap((c, i) => { const s = c.rama === 'izq' ? 0 : 1, f = s ? 1 : -1; return cota(`c${i}`, xs[s] + f * (R[s] + 0.3), -0.3, z(c.y1), z(c.y2), c.texto, c.color || 'f', f); })];
    const nom = [...(d.izq.aceite ? [l('na', [xs[0] + R[0], 0, z(d.izq.aceite)], 'aceite', { tam: 14, ancla: 'izq', dx: 6, dy: -4 }), l('nb', [xs[1] - R[1], 0, z(d.der.agua)], 'agua', { tam: 14, ancla: 'der', dx: -6, dy: -4 })] : [])];
    return E([['la tabla', tabla], ['la manguera', [...tubo, ...rama('iz', 0, d.izq), ...rama('de', 1, d.der)]], ['las medidas', [...med, ...nom, ...sueltos(H + 0.3, -0.6)]]], [3.4, 0.9, H + 0.6], { vuelca: 0.14 });
  }

  // ---------- el barómetro de Torricelli ----------
  if (d.escena === 'barometro') {
    const H = 4.6, z = m => 0.35 + (H - 0.5) * m / d.alto;
    return E([['la cubeta', O.recipiente('cu', [0, 0, 0], 0.8, [[0, 1.5], [1, 1.6]], [[0.45, 'mercurio']], { claro: 0.96 })], ['el tubo', O.pon('tu', [0, 0, 0], [O.torno('m', 0, 0, 0.2, [[0.17, 0], [0.17, z(d.columna) - 0.2]], 'mercurio', { sinFilo: true }), O.torno('v', 0, 0, 0.2, [[0.24, 0], [0.24, H - 0.4], [0.14, H - 0.25], [0, H - 0.2]], 'vidrio', { vidrio: 0.3 })])],
      ['el aire', [...[-1, 1].flatMap(s => fuerza(`ai${s}`, [s * 1, 0, 1.75], [s * 1, 0, 0.55], null, 'o', { g: 0.18 })), l('ait', [1.25, 0, 1.45], 'el aire aprieta', { tam: 15, ancla: 'izq' })]], ['la medida', [...cota('co', -0.6, 0, 0.36, z(d.columna), d.texto, 'f'), l('me', [0.3, 0, z(d.columna * 0.62)], 'mercurio', { tam: 15, ancla: 'izq', dx: 6 }), l('ro', [0, -1.6, 0], d.rotulo || '', { tam: 16, dy: 18 })]]], [3.3, 1.6, H + 0.1], { vuelca: 0.16 });
  }

  // ---------- el elevador del taller ----------
  if (d.escena === 'prensa') {
    // Las áreas van en su proporción (A₂/A₁ = k), y también lo que se mueve cada émbolo: el aceite que sale de uno entra en el otro.
    const R2 = 1.35, R1 = R2 / Math.sqrt(d.k), d2 = d.sube2 ? 0.075 : 0, d1 = d.baja1 ? d2 * d.k : 0, x1 = -2.9, x2 = 1.55, B = 0.55, z1 = 2.3 - d1, z2 = 1.35 + d2, H1 = 2.6, H2 = 1.7;
    const cil = (k, x, R, H, ze) => O.pon(k, [x, 0, B], [O.torno('l', 0, 0, 0, [[R * 0.95, 0], [R * 0.95, ze - 0.12]], 'aceite', { vidrio: 0.9, sinFilo: true }), O.torno('e', 0, 0, ze - 0.12, [[R * 0.97, 0], [R * 0.97, 0.14]], 'hierro'), O.torno('b', 0, 0, ze + 0.02, [[Math.min(R * 0.5, 0.3), 0], [Math.min(R * 0.5, 0.3), H + 0.12 - ze]], 'acero'), O.torno('v', 0, 0, 0, [[R, 0], [R, H]], 'vidrio', { vidrio: 0.28, abierto: true })]);
    const base = [O.caja('su', -4.2, -1.7, -0.12, 4, 1.7, 0, 'losa', { atras: 3 }), O.palo('tu', [x1, 0, B + 0.02], [x2 - R2 * 0.6, 0, B + 0.02], 0.16, 'aceite', { atras: 1 }), O.torno('p1', x1, 0, 0, [[Math.max(0.34, R1 * 1.3), 0], [Math.max(0.34, R1 * 1.3), B]], 'acero'), O.torno('p2', x2, 0, 0, [[R2 * 1.06, 0], [R2 * 1.06, B]], 'acero')];
    const zt1 = B + 2.3 + H1 + 0.14 - 2.3 - d1, zt2 = B + H2 + 0.14 + d2, plat = (k, x, z, r) => O.torno(k, x, 0, z, [[r, 0], [r, 0.1]], 'acero');
    const f1 = d.F1 ? fuerza('f1', [x1 - 0.72, -0.2, zt1 + 0.35 + d.F1.largo * 0.034], [x1 - 0.72, -0.2, zt1 + 0.3], null, 'h', { g: 0.2 }) : [], f2 = d.F2 ? fuerza('f2', [x2 + R2 + 0.45, -0.2, B + 0.2], [x2 + R2 + 0.45, -0.2, B + 0.2 + d.F2.largo * 0.034], null, 'h', { g: 0.2 }) : [];
    const pesa = d.auto ? O.auto('au', [x2, 0, zt2 + 0.1], 3.1) : [];
    return E([['el aceite', [...base, ...cil('c1', x1, R1, H1, z1), ...cil('c2', x2, R2, H2, z2)]], ['el auto', [plat('q2', x2, zt2, 1.5), ...pesa]], ['la mano', [plat('q1', x1, zt1, 0.4), ...O.mano('ma', [x1, 0, zt1 + 0.1], 1.25)]],
      ['las fuerzas', [...f1, ...(d.F1 ? [l('f1t', [x1, -1.7, 0], P(d.F1.texto, 'h'), { tam: 16, dy: 18 })] : []), ...f2, ...(d.F2 ? [l('f2t', [x2, -1.7, 0], P(d.F2.texto, 'h'), { tam: 16, dy: 18 })] : []), ...(d.d1 ? cota('d1', x1 + 0.55, -0.3, zt1 + d1, zt1, d.d1, 'f', 1) : []), ...(d.d2 ? [l('d2', [x2 - R2 - 0.1, -0.3, zt2], [{ t: `sube ${d.d2}`, c: 'f' }], { tam: 15.5, dy: 22, dx: 40 })] : []), l('k', [0, -1.7, 0], `A₂ = ${d.k} · A₁`, { tam: 15, dy: 38 }), ...(d.textos || []).map((t, i) => l(`tx${i}`, t.y < 120 ? [0, 0, 5.4] : [-0.75, -0.4, B], P(t.t), { tam: 14.5, dy: t.y < 120 ? -8 : -14 }))]]], [4.25, 1.7, 5.3], { vuelca: 0.14 });
  }

  // ---------- el balde y el empuje ----------
  if (d.escena === 'balde') {
    const sal = q.valores && q.valores.rho === 1200, K = 0.052;
    if (d.colgado) {
      const c = d.colgado, hp = 1.05, R = 1.75, H = 2.5, niv = 1.75 + 0.14 * c.sum, zp = niv - c.sum * hp, x = 0, T0 = cifra(c.lectura), f = T0 === null ? 0.6 : T0 / 12, zg = zp + hp, hd = 1.75, top = zg + 0.4 + hd * 1.12;
      const pt = 5.6; return E([['el balde', O.balde('ba', [0, 0, 0], R, H, niv / H, { dentro: [] }).map(b => (/\.l$/.test(b.k) ? { ...b, atras: -1.4 } : { ...b, atras: -1.2 }))], ['la piedra', [...O.piedra('pi', [x, 0, zp], 0.7, { alto: 0.75 }).map(b => ({ ...b, atras: c.sum > 0 ? 0.2 : -1.6 })), M.linea('hi', [[x, 0, zg - 0.04], [x, 0, zg + 0.4]], undefined, { m: 'yute', g: 2.4, atras: -1.6 })]],
        ['el dinamómetro', [...O.dinamometro('di', [x, 0, zg + 0.4], hd, f).map(b => ({ ...b, atras: -2 })), O.palo('so', [-2.6, 0.3, top], [0.25, 0.1, top], 0.07, 'tabla', { atras: -1 }), O.palo('pa', [-2.6, 0.3, 0], [-2.6, 0.3, Math.max(pt, top)], 0.09, 'tabla', { atras: 1 }), ...(c.lectura ? [l('le', [x + 0.3, 0, zg + 0.4 + hd * 0.55], P(c.lectura), { tam: 19, ancla: 'izq', dx: 8 })] : [])]],
        ['las fuerzas', [...(c.E ? fuerza('fe', [x - 0.95, -0.4, zp + hp / 2], [x - 0.95, -0.4, zp + hp / 2 + c.E.largo * K], null, 'f', { g: 0.2 }) : []), ...(c.E ? [l('fet', [x - 1.1, -0.4, zp + hp / 2 + c.E.largo * K * 0.5], P(c.E.texto, 'f'), { tam: 16.5, ancla: 'der', dx: -8 })] : []), ...(c.P ? fuerza('fp', [x + 0.95, -0.4, zp + hp / 2], [x + 0.95, -0.4, zp + hp / 2 - c.P.largo * K * 0.72], null, 'h', { g: 0.2 }) : []), ...(c.P ? [l('fpt', [x + 1.1, -0.4, zp + hp / 2 - 0.3], P(c.P.texto, 'h'), { tam: 16.5, ancla: 'izq', dx: 8 })] : []), l('lq', [0, -R, 0], q.momento === 'juega' ? (sal ? 'salmuera' : 'agua') : '', { tam: 15, dy: 20 }), ...(c.rotulo ? [l('ro', [0, -R, 0], c.rotulo, { tam: 15, dy: 20 })] : [])].filter(b => b.t !== 'letra' || b.partes.some(p => p.t))]], [3, 1.8, 5.9], { vuelca: 0.16 });
    }
    // Bloques de verdad: el de aluminio brilla y el de madera tiene vetas. Los dos miden 1 L.
    const bs = d.bloques, N = bs.length, W = 3.6, F = 1.3, H = 3.3, niv = 2.5, A = 1.35, X = i => (i - (N - 1) / 2) * 3.2;
    const tina = [O.caja('fo', -W, -F, -0.15, W, F, 0, 'plastico', { atras: 3 }), O.caja('at', -W, F, -0.15, W, F + 0.1, H, 'plastico', { atras: 3, sinSombra: true }), O.caja('l1', -W - 0.1, -F, -0.15, -W, F + 0.1, H, 'plastico', { atras: 2.5, sinSombra: true }), O.caja('l2', W, -F, -0.15, W + 0.1, F + 0.1, H, 'plastico', { atras: 2.5, sinSombra: true }), O.caja('ag', -W, -F, 0, W, F, niv, 'agua', { vidrio: 0.32, atras: -0.6, sinFilo: true }), M.lamina('su', [[-W, -F, niv], [W, -F, niv], [W, F, niv], [-W, F, niv]], undefined, { m: 'agua', a: 0.24, borde: 0.6, atras: -0.7 })];
    const out = bs.map((b, i) => { const x = X(i), alu = /alum|metal|hierro/.test(b.rotulo || ''), s = A, z0 = b.fondo ? 0 : b.sum >= 1 ? 0.62 : niv - b.sum * s, y = -s / 2 - 0.01, c = [...O.pon(`b${i}`, [x, 0, z0], [O.caja('c', -s / 2, -s / 2, 0, s / 2, s / 2, s, alu ? 'acero' : 'madera'), ...(alu ? [] : [0.25, 0.5, 0.75].map(u => O.raya(`v${u}`, [[-s / 2, y, s * u], [-s * 0.1, y, s * (u + 0.05)], [s * 0.2, y, s * (u - 0.03)], [s / 2, y, s * u]], 'madera', { g: 0.9, halo: 0, a: 0.6 })))])];
      if (b.sujeto) c.push(O.palo(`va${i}`, [x, 0, z0 + s], [x, 0, H + 1], 0.07, 'hierro', { atras: -0.9 })); if (b.carga) c.push(l(`ca${i}`, [x, 0, z0 + s], P(b.carga), { tam: 15, dy: -14 }));
      if (b.E) c.push(...fuerza(`e${i}`, [x + s * 0.5 + 0.35, -0.4, z0 + s * 0.3], [x + s * 0.5 + 0.35, -0.4, z0 + s * 0.3 + b.E.largo * K], null, 'f', { g: 0.2 }), l(`e${i}t`, [x + s * 0.5 + 0.5, -0.4, z0 + s * 0.3 + b.E.largo * K * 0.5], P(b.E.texto, 'f'), { tam: 16, ancla: 'izq', dx: 6 })); if (b.P) c.push(...fuerza(`p${i}`, [x - s * 0.5 - 0.3, -0.4, z0 + s * 0.6], [x - s * 0.5 - 0.3, -0.4, z0 + s * 0.6 - b.P.largo * K], b.P.texto, 'h', { g: 0.2 }));
      if (b.rotulo) c.push(l(`r${i}`, [x, -F, 0], P(b.rotulo), { tam: 15.5, dy: 20 })); return [`el bloque ${b.rotulo || i + 1}`, c]; });
    return E([['el agua', tina], ...out], [W + 0.2, F, H + 1], { vuelca: 0.2 });
  }

  // ---------- el tubo que se angosta ----------
  if (d.escena === 'tubo') {
    const R1 = 0.8 * Math.sqrt(d.a1 / 2), R2 = 0.8 * Math.sqrt(d.a2 / 2), Z = 1.25, L = 4.2, aro = (x, r) => Array.from({ length: 14 }, (_, i) => [x, r * Math.cos(i * 360 / 14 * G), Z + r * Math.sin(i * 360 / 14 * G)]), tr = (k, a, ra, b, rb, mat, o) => M.poli(k, [...aro(a, ra), ...aro(b, rb)], undefined, { m: mat, ...o });
    const cuerpo = (k, f, mat, o) => [tr(`${k}1`, -L, R1 * f, -0.7, R1 * f, mat, o), tr(`${k}2`, -0.7, R1 * f, 0.5, R2 * f, mat, o), tr(`${k}3`, 0.5, R2 * f, L, R2 * f, mat, o)], t = d.tubitos, xt = [-2.3, 2.3];
    const col = t ? xt.flatMap((x, i) => { const R = i ? R2 : R1, z = Z + R * 0.9, h = t[i] * 0.024; return [...O.pon(`tb${i}`, [x, 0, z], [O.torno('l', 0, 0, 0, [[0.13, 0], [0.13, Z + h + 0.75 - z]], 'agua', { vidrio: 0.95, sinFilo: true }), O.torno('v', 0, 0, 0, [[0.17, 0], [0.17, Z + 3.2 - z]], 'vidrio', { vidrio: 0.3, abierto: true })]).map(b => ({ ...b, atras: -1 })), ...(d.rotulos && d.rotulos[i] ? [l(`ro${i}`, [x + 0.2, 0, Z + h + 0.75], P(d.rotulos[i], d.rotulos[i].length > 3 ? 'f' : 'o'), { tam: d.rotulos[i].length > 3 ? 14.5 : 19, ancla: i && d.rotulos[i].length > 3 ? 'centro' : 'izq', dx: d.rotulos[i].length > 3 ? 6 : 8, dy: d.rotulos[i].length > 3 ? -42 : 0 })] : [])]; }) : [];
    const nivel = t ? [M.linea('nv', [[xt[0], -0.2, Z + t[0] * 0.024 + 0.75], [xt[1] + 0.5, -0.2, Z + t[0] * 0.024 + 0.75]], 't', { g: 1.4, guion: [5, 4], atras: -2 })] : [];
    const v = (k, x, w) => (w ? [M.flecha(k, [x - w.largo * 0.026, -0.1, Z], [x + w.largo * 0.026, -0.1, Z], 't', { g: 0.2, atras: -3 }), l(`${k}t`, [x, -R1, Z - R1], P(w.texto), { tam: 17, dy: 14 })] : []);
    const pie = x => [O.caja(`s${x}`, x - 0.14, -0.4, 0, x + 0.14, 0.4, Z - (x < 0 ? R1 : R2) * 0.92, 'tabla', { atras: 0.8 })];
    return E([['el tubo', [...pie(-3.3), ...pie(3.3), ...cuerpo('ag', 0.92, 'agua', { sinFilo: true, vidrio: 0.75, atras: 0.4 }), ...cuerpo('vi', 1, 'vidrio', { vidrio: 0.16, filo: 0.35, atras: 0.2 })]], ['el agua que corre', [...v('v1', -2.3, d.v1), ...v('v2', 2.3, d.v2)]], ...(t ? [['los tubitos', [...col, ...nivel]]] : []), ['lo escrito', sueltos(4.6, -1)]].filter(x => x[1].length), [L + 0.1, 1, t ? 4.7 : 3], { vuelca: 0.12 });
  }

  // ---------- la manguera del jardín y el tanque con un agujero ----------
  // El chorro es una caída de verdad: x = v · t, z = z₀ − ½ · g · t², con todo en la misma escala.
  const chorro = (k, x0, z0, v, m, r, xmax, zmin = 0) => { const t1 = Math.min(Math.sqrt(2 * (z0 - zmin) / m / 10), (xmax - x0) / m / v), n = 12, p = i => { const t = t1 * i / n; return [x0 + m * v * t, 0, z0 - m * 5 * t * t]; }; return { c: Array.from({ length: n }, (_, i) => O.palo(`${k}${i}`, p(i), p(i + 1), r, 'agua', { vidrio: 0.85, sinFilo: true })), fin: p(n), cae: t1 * v * m + x0 < xmax - 1e-6 }; };
  const mata = (k, x, y, h) => [O.palo(`${k}t`, [x, y, 0], [x, y, h * 0.6], h * 0.03, 'hoja'), ...[0, 72, 144, 216, 288].map(a => M.globo(`${k}${a}`, [x, y, h * 0.1], [x + h * 0.36 * Math.cos(a * G), y + h * 0.36 * Math.sin(a * G), h * 0.42], h * 0.03, h * 0.09, undefined, { m: 'hoja' })), M.esfera(`${k}f`, [x, y, h * 0.7], h * 0.13, undefined, { m: 'queso' })];
  if (d.escena === 'chorro') {
    // 1 unidad son 20 cm: la boca está a 50 cm del pasto. El grueso de la manguera va agrandado para que se vea el dedo.
    const m = 5, xb = -1.6, zb = 2.5, W = 4.4, v = d.v ? cifra(d.v.texto) : 1, libre = 1 - (d.tapa || 0), r = 0.24, h = 2 * r * libre, ch = chorro('ch', xb + 0.05, zb - r + h / 2, v, m, Math.max(0.045, h / 2 * 0.92), W);
    const suelo = [O.caja('pa', -W, -1.6, -0.15, W, 1.6, 0, 'pasto', { atras: 3 }), ...mata('m1', 2.3, 0.9, 1.1), ...mata('m2', 3.5, 0.5, 0.9), ...mata('m3', 0.5, 1.1, 0.8)];
    const man = [O.palo('h1', [-W, 0.2, 0.3], [-3.4, 0.1, 1.2], r * 1.12, 'hoja'), O.palo('h2', [-3.4, 0.1, 1.2], [-2.6, 0, zb], r * 1.12, 'hoja'), O.palo('h3', [-2.6, 0, zb], [xb - 0.2, 0, zb], r * 1.12, 'hoja'), O.palo('h4', [xb - 0.35, 0, zb], [xb - 0.12, 0, zb], r * 1.3, 'bronce')];
    // El dedo baja desde arriba y deja libre solo la parte de abajo de la boca.
    const dedo = [M.globo('de1', [xb - 0.75, -0.1, zb + 0.75], [xb + 0.06, 0, zb + r * 1.25 - (d.tapa || 0) * 2 * r * 0.95 + 0.12], 0.2, 0.17, undefined, { m: 'piel', atras: -1 }), M.globo('de2', [xb - 1.5, -0.1, zb + 0.35], [xb - 0.7, -0.15, zb + 0.72], 0.3, 0.24, undefined, { m: 'piel', atras: -0.8 })];
    const cae = ch.cae ? [0, 1, 2, 3].map(i => M.esfera(`sp${i}`, [ch.fin[0] + (i - 1.5) * 0.2, (i % 2 - 0.5) * 0.3, 0.1 + (i % 2) * 0.08], 0.07, undefined, { m: 'agua', sinSombra: true })) : [];
    return E([['el jardín', suelo], ['la manguera', [...man, l('ca', [-W + 0.2, -1.6, 0], P(d.caño || ''), { tam: 15, dy: 20, ancla: 'izq' })]], ['el chorro', [...ch.c, ...cae, ...(d.v ? [M.flecha('fv', [xb + 0.35, -0.3, zb + 0.62], [xb + 0.35 + Math.min(5.2, 0.35 * v), -0.3, zb + 0.62], 't', { g: 0.17, atras: -2 }), l('fvt', [xb + 0.4, -0.3, zb + 0.62], P(d.v.texto), { tam: 18, dy: -19, ancla: 'izq' })] : [])]], ...(d.tapa ? [['el dedo', dedo]] : []), ...(d.texto ? [['lo escrito', [l('tx', [0, -1.6, 0], P(d.texto), { tam: 15, dy: 38 })]]] : [])], [W, 1.6, 4], { vuelca: 0.2 });
  }
  if (d.escena === 'tanque') {
    const m = 1.75, R = 1.15, x = -2.3, S = 0.55, H = d.alto * m, zs = S + H * 0.96, za = zs - d.h * m, v = d.textoV ? cifra(d.textoV) : Math.sqrt(20 * d.h), ch = chorro('ch', x + R, za, v, m, 0.09, 4.3);
    return E([['el piso', [O.caja('pi', -4, -1.5, -0.12, 4.3, 1.5, 0, 'pasto', { atras: 3 }), O.caja('ba', x - R * 1.1, -R * 1.1, 0, x + R * 1.1, R * 1.1, S, 'ladrillo')]], ['el tanque', O.recipiente('ta', [x, 0, S], H * 1.08, [[0, R], [1, R]], [[(zs - S) / (H * 1.08), 'agua']], { claro: 0.75 })], ['el chorro', [...ch.c, O.torno('ag', x + R, 0, za - 0.12, [[0.13, 0], [0.13, 0.24]], 'hierro'), ...(d.textoV ? [l('v', [x + R + 0.4, 0, za], P(d.textoV), { tam: 18, ancla: 'izq', dy: -16 })] : [])]], ['la medida', [...cota('h', x + R + 0.3, -0.2, zs, za + 0.14, d.texto || '', 'f', 1)].map(b => ({ ...b })) ]], [4.3, 1.5, S + H * 1.1 + 0.1], { vuelca: 0.18 });
  }
  return null;
});
