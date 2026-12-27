/*
 * Poliedros en 3D (docs/holograma.md, «El molde»). Los números y los textos son de contenido/teoria/geometria/poliedros.js.
 * Qué dice la profundidad: lo que el papel tapa. El sólido se abre para contar caras, se separa en pisos para contar
 * aristas, se corta de verdad, se arma doblando la cartulina y se mide por dentro.
 * Colores: caras (y arista del cubo) naranja, vértices (y diagonal de la cara) turquesa, aristas (y diagonal del cubo) violeta.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['geometria.poliedros'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento)) return null;
  const { l, R, num } = M, v = q.valores || {}, mira = q.momento === 'mira', st = mira ? q.paso : 0, real = !!q.real, ap = q.momento === 'predice' && !real && q.apuesta, juega = q.momento === 'juega', DURA = 1700;
  const suma = (a, d) => a.map((x, i) => x + d[i]), medio = pts => pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length), por = (u, k) => u.map(x => x * k);
  const rueda = (n, r, z, g = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(g + 2 * Math.PI * i / n), r * Math.sin(g + 2 * Math.PI * i / n), z]);
  // Un poliedro: vértices, caras y las aristas que salen de ellas, cada una con las dos caras que la tocan.
  function armar(vs, cs) {
    const m = medio(vs), as = new Map();
    cs.forEach((c, i) => c.forEach((a, j) => { const z = c[(j + 1) % c.length], k = `${Math.min(a, z)}-${Math.max(a, z)}`; if (!as.has(k)) as.set(k, { a: Math.min(a, z), z: Math.max(a, z), c: [] }); as.get(k).c.push(i); }));
    const n = cs.map(c => { const u = M.uno(M.cruz(M.res(vs[c[1]], vs[c[0]]), M.res(vs[c[2]], vs[c[0]]))); return M.pto(u, M.res(vs[c[0]], m)) < 0 ? por(u, -1) : u; });
    return { vs, cs, as: [...as.values()], n };
  }
  function solido(tipo, n, g = -28 * R, r = 1.5, h = 2.2) {
    const gi = (n === 4 ? Math.PI / 4 : -Math.PI / 2) + g, i = [...Array(n).keys()], s = k => (k + 1) % n;
    if (tipo === 'prisma') return armar([...rueda(n, r, 0, gi), ...rueda(n, r, h, gi)], [i, i.map(k => k + n), ...i.map(k => [k, s(k), s(k) + n, k + n])]);
    if (tipo === 'piramide') return armar([...rueda(n, r, 0, gi), [0, 0, h * 1.1]], [i, ...i.map(k => [k, s(k), n])]);
    return armar([...rueda(n, r, h * 0.6, gi), [0, 0, h * 1.2], [0, 0, 0]], [...i.map(k => [k, s(k), n]), ...i.map(k => [k, s(k), n + 1])]);
  }
  // Cada cara es una hoja de dos lados, para que se pueda separar del resto.
  // Los sólidos son cosas: la caja de bombones y la de la varilla, de cartón; el jabón, jabón; las pirámides, cartulina.
  const DE = { elementos: 'carton', euler: juega ? undefined : 'jabon', regulares: 'papel', medidas: 'carton' }[q.idea];
  const hoja = (k, pts, c, o) => M.poli(k, pts, c, Object.assign({ m: c === 't' ? DE : undefined, caras: [pts.map((_, i) => i), pts.map((_, i) => pts.length - 1 - i)] }, o));
  const ver = (P, i) => M.pto(P.n[i], [0, -0.92, 0.42]) > 0.02;   // las caras que alcanza a ver un ojo de frente y algo arriba
  const vidrio = (P, o) => P.cs.map((c, i) => hoja(`c${i}`, c.map(k => P.vs[k]), 't', Object.assign({ vidrio: 0.22, sinFilo: true }, o)));
  const varas = (P, as, c, o = {}) => as.map(e => M.vara(`a${e.a}-${e.z}`, o.va ? o.va(e, P.vs[e.a]) : P.vs[e.a], o.va ? o.va(e, P.vs[e.z]) : P.vs[e.z], o.g || 0.055, c));
  const bolas = (P, is, c, o = {}) => is.map(i => M.esfera(`v${i}`, P.vs[i], o.r || 0.14, c)), todos = P => P.vs.map((_, i) => i);
  const conteo = (x, y, z) => [{ t: `C ${x}`, c: 'o' }, { t: '   ' }, { t: `V ${y}`, c: 'i' }, { t: '   ' }, { t: `A ${z}`, c: 'f' }];
  const E = (cuerpos, caja, o) => Object.assign({ cuerpos, caja, ancho: caja[0], alto: caja[2], vuelca: 0.2, aire: 20, dura: mira || real ? DURA : 700, libre: true }, o);

  if (juega && (q.idea === 'elementos' || q.idea === 'euler')) {
    const P = solido(v.tipo, v.n, (v.giro === undefined ? -30 : v.giro) * R);
    return E([...vidrio(P), ...varas(P, P.as, 'f'), ...bolas(P, todos(P), 'i'), l('cta', [0, -1.6, 0], conteo(P.cs.length, P.vs.length, P.as.length), { fija: true, tam: 20, dy: 24 })], [1.8, 1.7, 2.7]);
  }
  // ---------- la caja de bombones: se abre y se separa en pisos ----------
  if (q.idea === 'elementos') {
    if (q.momento === 'lee') return null;
    const n = 6, P = solido('prisma', n), caja = [2.35, 1.9, 3.6], alza = 0.55, S = armar(P.vs.map(p => suma(p, [0, 0, alza])), P.cs), vis = S.as.filter(e => e.c.some(i => ver(S, i))), tapadas = S.as.filter(e => !vis.includes(e)), y = -1.6;
    const abre = (i, p) => suma(p, por(S.n[i], 0.52)), hojas = (c, o) => S.cs.map((s, i) => hoja(`c${i}`, s.map(k => S.vs[k]), c, o)), pie = (t, o) => l('t', [0, y, 0], t, Object.assign({ dy: 24, tam: 18 }, o)), tag = (k, z, t, c) => l(k, [2.0, 0, z], [{ t, c }], { tam: 24, ancla: 'izq' });
    const pisos = t => [...varas(S, S.as, 'f', { va: (e, p) => suma(p, [0, 0, e.a >= n ? 0.5 : e.z < n ? -0.5 : 0]) }), tag('n1', alza + 2.7, t, 'f'), tag('n2', alza + 1.1, t, 'f'), tag('n3', alza - 0.5, t, 'f')];
    if (ap === 'vistas') return E([...hojas('t'), ...varas(S, vis, 'f'), pie([{ t: 'las 13 que se ven', c: 'f' }])], caja);
    if (ap === 'bases') return E([...vidrio(S), ...varas(S, S.as.filter(e => e.z < n || e.a >= n), 'f'), pie([{ t: '6 arriba y 6 abajo: 12', c: 'f' }])], caja);
    if (ap === 'doble') return E([...S.cs.flatMap((c, i) => { const pt = c.map(k => abre(i, S.vs[k])); return [hoja(`c${i}`, pt, 't', { vidrio: 0.35, sinFilo: true }), ...pt.map((p, j) => M.vara(`d${i}-${j}`, p, pt[(j + 1) % pt.length], 0.05, 'f'))]; }), pie([{ t: 'los bordes de las 8 caras: 36', c: 'f' }])], caja);
    if (ap) return E([...vidrio(S), ...varas(S, S.as, 'f'), pie([{ t: 'arriba, abajo y a los lados: 18', c: 'f' }])], caja);
    // La cinta cruza la tapa y baja por delante; al medio, su moño.
    const tz = alza + 2.2 + 0.02, ce = medio(S.vs.slice(n, 2 * n)), lado = i => en2(S.vs[n + i], S.vs[n + (i + 1) % n], 1.015), en2 = (p, r2, f) => p.map((x, i) => (i === 2 ? tz : ((x + r2[i]) / 2) * f)), baja = p => [p[0], p[1], alza], CI = { m: 'teja', sinSombra: true, sinFilo: true, atras: -1 }, va = (k, a, z) => M.vara(k, a, z, 0.055, undefined, CI);
    const cinta = [0, 1, 2].flatMap(i => { const a = lado(i), c = lado(i + 3); return i === 1 ? [] : [va(`ci${i}`, a, c), ...[[a, i], [c, i + 3]].filter(([, j]) => ver(S, 2 + j)).map(([p, j]) => va(`cb${j}`, p, baja(p)))]; });
    const mono = [...[20, 160, 250, 300].map((g, i) => M.globo(`mo${i}`, [ce[0], ce[1], tz + 0.1], [ce[0] + 0.5 * Math.cos(g * R), ce[1] + 0.5 * Math.sin(g * R), tz + (i < 2 ? 0.3 : 0.06)], 0.06, i < 2 ? 0.17 : 0.09, undefined, { m: 'teja', atras: -2 })), M.esfera('mon', [ce[0], ce[1], tz + 0.14], 0.13, undefined, { m: 'teja', atras: -3 })];
    if (q.momento === 'predice' && !real) return E([...hojas('t'), ...cinta, ...mono], caja);
    if (real) return E([...pisos('6'), pie([{ t: '6 + 6 + 6 = 18 aristas', c: 'f' }], { tam: 20 }), ...(q.apuesta !== 'c' ? [M.apuesta([0, y, 0], { vistas: 13, bases: 12, doble: 36 }[q.apuesta], { dy: 48 })] : [])], caja);
    if (mira && st === 0) return E([...vidrio(S), ...varas(S, vis, 't', { g: 0.04 }), ...tapadas.map(e => M.linea(`o${e.a}-${e.z}`, [S.vs[e.a], S.vs[e.z]], 't', { guion: [5, 5], g: 2 }))], caja);
    if (mira && st === 1) return E([...S.cs.map((c, i) => hoja(`c${i}`, c.map(k => abre(i, S.vs[k])), 'o')), l('n1', [0, 0, alza + 3.4], [{ t: 'tapa y fondo: 2', c: 'o' }], { tam: 18 }), pie([{ t: 'a los lados: 6', c: 'o' }])], caja);
    if (mira && st === 2) return E([...vidrio(S), ...varas(S, S.as, 't', { g: 0.03 }), ...bolas(S, todos(S), 'i', { r: 0.17 }), tag('n1', alza + 2.2, '6', 'i'), tag('n3', alza, '6', 'i')], caja);
    if (mira && st === 4) return E([...vidrio(S), ...varas(S, vis, 't', { g: 0.045 }), ...varas(S, tapadas, 'f', { g: 0.085 }), pie([{ t: '13 a la vista + ' }, { t: '5 tapadas', c: 'f' }], { tam: 19 })], caja);
    return E(pisos((mira && st === 5) || q.momento === 'regla' ? 'n' : '6'), caja);
  }
  // ---------- el jabón y su tajo ----------
  if (q.idea === 'euler') {
    if (q.momento === 'lee') return null;
    const a = 2.2, k = 0.8, g = Math.PI - 14 * R, tz = p => [p[0] * Math.cos(g) - p[1] * Math.sin(g), p[0] * Math.sin(g) + p[1] * Math.cos(g), p[2]], co = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(p => [p[0] * a / 2, p[1] * a / 2, p[2] * a]);
    const W = co.map(tz), e = [[a / 2 - k, a / 2, a], [a / 2, a / 2 - k, a], [a / 2, a / 2, a - k]].map(tz), V = [W[0], W[1], W[2], W[3], W[4], W[5], W[7], ...e];   // la esquina 6 es la del tajo: arriba y adelante
    const C = [[0, 1, 2, 3], [0, 1, 5, 4], [0, 3, 6, 4], [4, 5, 8, 7, 6], [1, 2, 9, 8, 5], [3, 2, 9, 7, 6], [7, 8, 9]], P = armar(V, C), nueva = x => x.a >= 7, cubo = armar(W, [[0, 1, 2, 3], [0, 1, 5, 4], [0, 3, 7, 4], [4, 5, 6, 7], [1, 2, 6, 5], [3, 2, 6, 7]]), caja = [2.35, 1.7, 3.2], y = -1.6;
    const va = M.uno(M.res(W[6], [0, 0, a / 2])), pedazo = (d, o) => M.poli('ped', [W[6], ...e].map(p => suma(p, por(va, d))), 't', Object.assign({ m: 'jabon' }, o)), caras = (c, o) => C.map((s, i) => hoja(`c${i}`, s.map(j => V[j]), i === 6 ? c : 't', o)), pie = (t, o) => l('t', [0, y, 0], t, Object.assign({ dy: 24, tam: 19 }, o)), vid = { vidrio: 0.55, sinFilo: true };
    if (ap) {
      const [vs, as, t] = { c: [todos(P), P.as, conteo(7, 10, 15)], quita: [todos(P).slice(0, 7), P.as.filter(x => !nueva(x)), conteo(7, 7, 12)], pone: [todos(P), P.as, conteo(7, 11, 15)], menos: [todos(P).slice(0, 7), P.as.filter(x => x.z < 7), conteo(6, 7, 9)] }[ap];
      return E([...caras(ap === 'menos' ? 't' : 'o', vid), ...varas(P, as, 'f'), ...bolas(P, vs, 'i'), ...(ap === 'pone' ? [M.esfera('v10', W[6], 0.14, 'i')] : []), pie(t)], caja);
    }
    const encima = cs => cs.map(c => (/^q[as](\d-6|6-\d)$|^w6$/.test(c.k) ? Object.assign(c, { atras: -9 }) : c)), entero = [...caras('t', { sinFilo: true }), pedazo(0, { sinFilo: true })], lejos = pedazo(1.15, { vidrio: 0.8 });
    if (q.momento === 'predice' && !real) return E([...entero, ...varas(cubo, cubo.as, 't', { g: 0.022 }).map(c => Object.assign(c, { k: `q${c.k}` })), ...e.map((p, i) => M.punto(`p${i}`, p, 't', { atras: -9 })), ...e.map((p, i) => M.linea(`tj${i}`, [p, e[(i + 1) % 3]], 't', { guion: [5, 5], g: 2.4, atras: -9 }))], caja);
    if (real) return E([...caras('o', vid), lejos, ...varas(P, P.as, 'f'), ...bolas(P, todos(P), 'i'), pie(conteo(7, 10, 15)), ...(q.apuesta !== 'c' ? [M.apuesta([0, y, 0], { quita: '7, 7 y 12', pone: '7, 11 y 15', menos: '6, 7 y 9' }[q.apuesta], { dy: 48 })] : [])], caja);
    if (mira && st === 0) return E([...entero, ...encima([...varas(cubo, cubo.as, 'f', { g: 0.05 }).map(c => Object.assign(c, { k: `q${c.k}` })), ...W.map((p, i) => M.esfera(`w${i}`, p, 0.13, 'i'))]), pie(conteo(6, 8, 12))], caja);
    if (mira && st === 1) return E([...caras('o'), lejos, l('n', suma(medio(e), por(va, 0.28)), [{ t: '+1', c: 'o' }], { tam: 22 }), pie([{ t: 'C = 6 + 1 = 7', c: 'o' }])], caja);
    if (mira && st === 2) return E([...caras('t'), lejos, ...bolas(P, [7, 8, 9], 'i', { r: 0.17 }), M.esfera('ido', suma(W[6], por(va, 1.15)), 0.15, 'i', { hueco: true }), l('n', suma(W[6], por(va, 1.5)), [{ t: '−1', c: 'i' }], { tam: 20 }), pie([{ t: 'V = 8 − 1 + 3 = 10', c: 'i' }])], caja);
    if (mira && st === 3) return E([...caras('t'), lejos, ...varas(P, P.as.filter(x => !nueva(x)), 't', { g: 0.03 }), ...varas(P, P.as.filter(nueva), 'f', { g: 0.085 }), pie([{ t: 'A = 12 + 3 = 15', c: 'f' }])], caja);
    if (mira && st === 5) return E([...C.flatMap((s, i) => {   // cada cara se lleva sus propios bordes: así se ve que cada arista sale dos veces
      const pt = s.map(j => suma(suma(V[j], por(P.n[i], 0.5)), [0, 0, 0.55])); return [hoja(`c${i}`, pt, 'o', { vidrio: 0.75, sinFilo: true, txt: ver(P, i) ? String(s.length) : undefined, ctxt: 'f', tam: 22 }), ...pt.map((p, j) => M.vara(`d${i}-${j}`, p, pt[(j + 1) % pt.length], 0.045, 'f'))];
    }), pie([{ t: '30 bordes ÷ 2 = 15 aristas', c: 'f' }])], [2.3, 1.9, 3.5]);
    return E([...caras('o', vid), ...varas(P, P.as, 'f'), ...bolas(P, todos(P), 'i'), pie([{ t: '7', c: 'o' }, { t: ' + ' }, { t: '10', c: 'i' }, { t: ' = ' }, { t: '15', c: 'f' }, { t: ' + 2' }])], caja);
  }
  // ---------- la cartulina que se dobla ----------
  if (q.idea === 'regulares') {
    // m polígonos de n lados alrededor de un vértice: planos sobre la mesa, o doblados hasta que el primero toca al último.
    const punta = (id, n, m, dobla, c, o = {}) => {
      const al = Math.PI * (1 - 2 / n), L = o.lado || 1, cierra = m * al < 2 * Math.PI - 1e-6, si = dobla && cierra, pol = si ? Math.asin(Math.min(1, Math.sin(al / 2) / Math.sin(Math.PI / m))) : Math.PI / 2, paso = si ? 2 * Math.PI / m : al, g0 = -Math.PI / 2 - paso / 2, hs = []; let bajo = 0;
      const dir = i => { const w = g0 + i * paso; return [Math.sin(pol) * Math.cos(w), Math.sin(pol) * Math.sin(w), -Math.cos(pol)]; };
      for (let i = 0; i < m; i++) { const u = dir(i), e2 = M.cruz(M.uno(M.cruz(u, dir(i + 1))), u), pts = [[0, 0, 0]]; let p = pts[0], w = 0; for (let j = 0; j < n - 1; j++) { p = p.map((x, z) => x + L * (Math.cos(w) * u[z] + Math.sin(w) * e2[z])); pts.push(p); w += Math.PI - al; } hs.push(pts); for (const r of pts) bajo = Math.min(bajo, r[2]); }
      const en = o.en || [0, 0, 0], out = hs.map((pts, i) => { const sobra = (i + 1) * al > 2 * Math.PI + 1e-6; return hoja(`${id}${i}`, pts.map(p => suma(suma(p, [0, 0, (sobra ? 0.12 * (i + 1) : 0) - bajo]), en)), sobra ? 'h' : c, sobra ? { vidrio: 0.6 } : {}); });
      return { out, grados: Math.round(m * al / R), cierra, cima: suma([0, 0, -bajo], en) };
    };
    if (juega) {
      const p = punta('g', v.n, v.m, true, 'o'), plano = p.cierra ? punta('pl', v.n, v.m, false, 't').out.map(c => Object.assign(c, { hueco: true, op: 0.5 })) : [], r = { 3: 1.15, 4: 1.5, 5: 1.75, 6: 2 }[v.n];
      return E([...plano, ...p.out, M.esfera('o', p.cima, 0.07 * r, 'i'), l('t', [-r * Math.sin(0.45), -r * Math.cos(0.45), 0], [{ t: `${v.m} · ${num(180 - 360 / v.n)}° = ${p.grados}°: `, c: 'h' }, { t: p.cierra ? 'dobla en punta' : p.grados === 360 ? 'queda plano' : 'se enciman' }], { dy: 22, tam: 18 })], [r, r, r * 0.75], { vuelca: 0.45, giro: 0.45, dura: 900 });
    }
    if (q.momento === 'lee') { const p = punta('g', 4, 3, false, 'o'); return E([...p.out, M.esfera('o', [0, 0, 0.02], 0.09, 'i')], [1.6, 1.5, 1], { vuelca: 0.5 }); }
    if (q.momento === 'regla') {   // los cinco, juntos
      const f = (1 + Math.sqrt(5)) / 2, S = { t: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], c: [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), o: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], i: [-1, 1].flatMap(x => [-f, f].flatMap(y => [[0, x, y], [x, y, 0], [y, 0, x]])) }; S.d = [...S.c, ...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [[0, x / f, y * f], [x / f, y * f, 0], [x * f, 0, y / f]]))];
      const pon = (id, k, r, en, w) => { const m = Math.max(...S[k].map(M.largo)); return M.poli(id, S[k].map(p => { const [x, y, z] = p.map(t => t * r / m), y1 = x * Math.sin(w) + y * Math.cos(w); return suma([x * Math.cos(w) - y * Math.sin(w), y1 * Math.cos(0.35) - z * Math.sin(0.35), z * Math.cos(0.35) + y1 * Math.sin(0.35)], [en[0], en[1], en[2] + r]); }), 'o'); }, n = (k, p, t) => l(k, p, [{ t, c: 'o' }], { dy: 14, tam: 15 });
      return E([pon('s1', 't', 0.95, [-2.1, -1, 0], 0.5), pon('s2', 'c', 0.9, [0, -1, 0], 0.45), pon('s3', 'o', 0.9, [2.1, -1, 0], 0.5), pon('s4', 'd', 0.95, [-1.15, 1.2, 0.9], 0.3), pon('s5', 'i', 0.95, [1.15, 1.2, 0.9], 0.2), n('n1', [-2.1, -1.8, 0], '4 caras'), n('n2', [0, -1.8, 0], '6'), n('n3', [2.1, -1.8, 0], '8'), n('n4', [-2.4, 1.2, 2.9], '12'), n('n5', [2.4, 1.2, 2.9], '20')], [3, 2, 3.1], { libre: false });
    }
    // Las dos pirámides pegadas.
    const r = 1.5, h = r * Math.SQRT2, eq0 = rueda(3, r, h, -Math.PI / 2 + 0.35), sep = ap === 'union' ? 0.5 : 0, up = [...eq0.map(p => suma(p, [0, 0, sep])), [0, 0, 2 * h + sep]], dn = [...eq0, [0, 0, 0]], s = i => (i + 1) % 3, caja = [2.0, 1.6, 2 * h + 0.5], y = -1.5, op = ap === 'caras' ? {} : { vidrio: 0.72 }, col = ap === 'caras' || (mira && st === 0) ? 'o' : 't';
    const sol = [...[0, 1, 2].flatMap(i => [hoja(`u${i}`, [up[i], up[s(i)], up[3]], col, op), hoja(`d${i}`, [dn[i], dn[s(i)], dn[3]], col, op)]), ...(sep ? [hoja('b0', up.slice(0, 3), 't', { vidrio: 0.4 }), hoja('b1', dn.slice(0, 3), 't', { vidrio: 0.4 })] : [])], pie = (t, o) => l('t', [0, y, 0], t, Object.assign({ dy: 24, tam: 18 }, o));
    const pun = [M.esfera('p3', up[3], 0.16, 'i'), M.esfera('p4', dn[3], 0.16, 'i')], eq = eq0.map((p, i) => M.esfera(`p${i}`, p, 0.16, 't')), n3 = [l('n1', up[3], [{ t: '3 caras', c: 'i' }], { ancla: 'izq', dx: 14, dy: -4 }), l('n2', dn[3], [{ t: '3 caras', c: 'i' }], { ancla: 'izq', dx: 14, dy: 2 })], n4 = [l('n3', eq0.reduce((x, z) => (z[0] > x[0] ? z : x)), '4 caras', { ancla: 'izq', dx: 14 })];
    if (ap) return E([...sol, ...({ c: [...pun, ...eq], caras: [], convexo: [0, 1, 2].flatMap(i => [M.vara(`x${i}`, eq0[i], eq0[s(i)], 0.05, 'f'), M.vara(`y${i}`, eq0[i], up[3], 0.05, 'f'), M.vara(`z${i}`, eq0[i], dn[3], 0.05, 'f')]), union: [] }[ap]), pie({ c: 'te fijas en los vértices', caras: 'te fijas en las caras', convexo: 'te fijas en las aristas', union: 'te fijas en que son dos' }[ap])], caja);
    if (q.momento === 'predice' && !real) return E(sol, caja);
    if (real) return E([...sol, ...pun, ...eq, ...n3, ...n4, pie('no es regular', { tam: 20 }), ...(q.apuesta !== 'c' ? [M.apuesta([0, y, 0], { caras: 'por las caras', convexo: 'por las aristas', union: 'por ser dos pegadas' }[q.apuesta], { dy: 48 })] : [])], caja);
    if (st === 0) return E(sol, caja); if (st === 1) return E([...sol, ...pun, ...n3], caja); if (st === 2) return E([...sol, ...pun, ...eq, ...n3, ...n4], caja);
    if (st === 3) { const p = punta('g', 3, 4, false, 'o'); return E([...p.out, M.esfera('o', [0, 0, 0.02], 0.08, 'i'), M.giro('gi', [0, 0, 0.03], 0.55, 30, 150, 'h', { plano: 'h', punta: false, g: 3 }), l('gt', [0, 0.62, 0], [{ t: 'el hueco', c: 'h' }], { dy: -10, tam: 18 })], [1.2, 1.1, 0.8], { vuelca: 0.55 }); }
    // Las tres puntas, dos adelante y una atrás: así se ven grandes.
    const w = st === 4 ? [3, 4, 5].map(m => [3, m, 1.15, 60]) : [[4, 3, 1.1, 90], [5, 3, 0.9, 108], [6, 3, 0.72, 120]], en = [[-1.2, -0.7, 0], [1.2, -0.7, 0], [0, 1.6, 0.9]];
    return E(w.flatMap(([n, m, lado, g], i) => {
      const p = punta(`g${n}${m}-`, n, m, true, n === 6 ? 'h' : 'o', { lado, en: en[i] }), t = m * g, d = i === 2 ? { ancla: 'izq' } : {}, x = i === 2 ? 1.35 : en[i][0], b = i === 2 ? [x, 1.6, 1.6] : [x, -1.9, 0], y0 = i === 2 ? 0 : 16;
      return [...p.out, M.esfera(`o${i}`, p.cima, 0.08, 'i'), l(`n${i}`, b, [{ t: `${m} · ${g}°`, c: 'h' }], Object.assign({ dy: y0, tam: 16 }, d)), l(`m${i}`, b, [{ t: t === 360 ? '= 360°: plano' : `= ${t}°`, c: 'h' }], Object.assign({ dy: y0 + 20, tam: 16 }, d))];
    }), [2.4, 2, 2], { vuelca: 0.4, giro: 0, libre: false });
  }
  // ---------- la varilla dentro de la caja ----------
  if (q.idea === 'medidas') {
    const a = juega ? v.a / 4.4 : 2.2, m = a / 2, g = 22 * R, W = [[-m, -m, 0], [m, -m, 0], [m, m, 0], [-m, m, 0], [-m, -m, a], [m, -m, a], [m, m, a], [-m, m, a]].map(p => [p[0] * Math.cos(g) - p[1] * Math.sin(g), p[0] * Math.sin(g) + p[1] * Math.cos(g), p[2]]), C = armar(W, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]);
    const caja = juega ? [2.05, 1.9, 2.9] : [1.75, 1.6, 2.5], y = juega ? -1.9 : -1.5, box = [...vidrio(C, { vidrio: 0.16 }), ...varas(C, C.as, 't', { g: 0.022 })], [A, , B, , , , D] = W, pie = (t, o) => l('t', [0, y, 0], t, Object.assign({ dy: 24, tam: 19 }, o)), en = (p, r) => medio([p, r]), diag = r => M.vara('D', A, r, 0.075, 'f');
    const d = M.vara('d', A, B, 0.055, 'i'), ar = M.vara('ar', B, D, 0.055, 'o'), rot = (k, p, t, c, o) => l(k, p, [{ t, c, i: /^[a-zD]$/.test(t) ? 1 : 0 }], Object.assign({ tam: 20 }, o)), izq = { ancla: 'izq', dx: 9 }, der = { ancla: 'der', dx: -10, dy: -8 };
    if (juega) return E([...box, d, diag(D), ar, rot('na', en(B, D), num(v.a), 'o', izq), l('nd', en(A, B), [{ t: `d = ${num(v.a * Math.SQRT2, 1)}`, c: 'i' }], { dy: 18 }), l('nD', en(A, D), [{ t: `D = ${num(v.a * Math.sqrt(3), 1)}`, c: 'f' }], der)], caja);
    if (q.momento === 'lee') return E([...box, d], caja);
    if (ap) { const [r, t] = { c: [D, 'por dentro, de esquina a esquina'], cara: [W[5], 'por la diagonal de una cara'], arista: [W[4], 'por una arista'], suma: [B, 'echada en el fondo'] }[ap]; return E([...box, diag(r), pie([{ t, c: 'f' }])], caja); }
    if (q.momento === 'predice' && !real) return E([...box, rot('na', en(W[1], W[5]), '10 cm', 'o', izq), M.vara('D', [-1.86, y, 0], [1.86, y, 0], 0.075, 'f'), pie([{ t: 'varilla de 17 cm', c: 'f' }])], [2.1, 1.6, 2.5]);
    if (real) return E([...box, diag(suma(A, por(M.uno(M.res(D, A)), 1.7 * a))), pie([{ t: 'D ≈ 17,32 cm', c: 'f' }, { t: ': la de 17 cabe' }]), ...(q.apuesta !== 'c' ? [M.apuesta([0, y, 0], { cara: 'por una cara', arista: 'por una arista', suma: 'en el fondo' }[q.apuesta], { dy: 48 })] : [])], caja);
    if (mira && st === 5) { const r = 1.45, h = r * Math.SQRT2, t = rueda(3, r, 0, -Math.PI / 2 + 0.5), c = [0, 0, h], o = [0, 0, 0]; return E([M.poli('te', [...t, c], 't', { vidrio: 0.22 }), M.vara('h', o, c, 0.05, 'h'), M.vara('d', o, t[1], 0.045, 'i'), M.vara('ar', t[1], c, 0.06, 'o'), rot('nh', [0, 0, h * 0.45], 'h', 'h', { ancla: 'der', dx: -9 }), rot('na', en(t[1], c), 'a', 'o', izq), l('nd', en(o, t[1]), [{ t: 'a√3/3', c: 'i' }], { dy: 18 }), pie([{ t: 'h = a√6/3', c: 'h' }])], [1.75, 1.5, 2.5]); }
    const L = q.momento === 'regla' || st >= 4, tri = M.lamina('tri', [A, B, D], 'f', { a: 0.14, borde: 0 }), nD = t => l('nD', en(A, D), [{ t, c: 'f', i: t === 'D' ? 1 : 0 }], Object.assign({ tam: 20 }, der)), nd = t => l('nd', en(A, B), [{ t, c: 'i', i: t === 'd' ? 1 : 0 }], { dy: 18, tam: 19 });
    if (mira && st === 0) return E([...box, diag(D), nD('D')], caja);
    if (mira && st === 1) return E([...box, tri, d, ar, diag(D), nD('D'), nd('d')], caja);
    if (mira && st === 2) return E([...box, M.lamina('fo', [A, W[1], B], 'i', { a: 0.2, borde: 0 }), d, M.vara('ar', W[1], B, 0.055, 'o'), M.vara('ar2', A, W[1], 0.055, 'o'), rot('na', en(W[1], B), '10', 'o', { ancla: 'izq', dx: 9, dy: 6 }), rot('nb', en(A, W[1]), '10', 'o', { dy: 18 }), l('nd', en(A, B), [{ t: 'd² = 200', c: 'i' }], { dy: -18 })], caja);
    return E([...box, tri, d, ar, diag(D), rot('na', en(B, D), L ? 'a' : '10', 'o', izq), nd(L ? 'a√2' : '√200'), nD(L ? 'a√3' : '√300')], caja);
  }
  return null;
});
