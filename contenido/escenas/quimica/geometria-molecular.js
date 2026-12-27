/*
 * Geometría molecular en 3D (docs/holograma.md, «El molde»). Los números y los textos son de contenido/teoria/quimica/geometria-molecular.js.
 * Qué dice la profundidad: lo que el papel aplasta. La molécula empieza acostada sobre su hoja, como se dibuja en el
 * cuaderno, y se levanta: ahí se separan las regiones, el enlace pi sale del plano y las flechas dejan de anularse.
 * Colores: pares libres y enlaces pi violeta, ángulos turquesa, dipolos naranja, temperatura fucsia. Los átomos no llevan color.
 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f; else (root.EscenasDe = root.EscenasDe || {})['quimica.geometria-molecular'] = f; })(typeof self !== 'undefined' ? self : this, function (q, M) {
  'use strict';
  if (['ahora-tu', 'resuelve', 'mundo'].includes(q.momento)) return null;
  const { l, b, R, num } = M, v = q.valores || {}, mira = q.momento === 'mira', st = mira ? q.paso : 0, real = !!q.real, pred = q.momento === 'predice', ap = pred && !real && q.apuesta, juega = q.momento === 'juega', regla = q.momento === 'regla', D = q.datos || {};
  const E = (cuerpos, caja, o) => Object.assign({ cuerpos, caja, ancho: caja[0], alto: caja[2], vuelca: 0.28, giro: 0.5, aire: 20, dura: mira || real ? 1700 : 700, libre: true }, o);
  const mas = (a, u, k = 1) => a.map((x, i) => x + u[i] * k), por = (u, k) => u.map(x => x * k), dir = (g, a) => [Math.sin(g * R) * Math.cos(a * R), Math.sin(g * R) * Math.sin(a * R), Math.cos(g * R)];   // g: desde arriba; a: alrededor
  const RA = { H: 0.3, C: 0.4, N: 0.4, O: 0.4, F: 0.36, B: 0.4, Be: 0.4, P: 0.48, S: 0.48, Se: 0.54, Te: 0.6, Cl: 0.48 }, LE = 1.35;
  const atomo = (k, t, p, o = {}) => M.esfera(k, p, (RA[t] || 0.4) * (o.r || 1), 't', Object.assign({ txt: t }, o.x));
  const enlace = (k, a, z, orden = 1, o) => orden === 1 ? [M.vara(k, a, z, 0.07, 't', o)] : Array.from({ length: orden }, (_, i) => { const u = M.uno(M.cruz(M.res(z, a), [0, 0.9, 0.3])), s = (i - (orden - 1) / 2) * 0.2; return M.vara(`${k}${i || ''}`, mas(a, u, s), mas(z, u, s), 0.055, 't', o); });
  const par = (k, c, u, o = {}) => { const L = (o.L || 1) * 0.95, w = M.uno(M.cruz(u, [0.3, 1, 0.2])); return [M.globo(k, mas(c, u, 0.3), mas(c, u, L), 0.12, 0.3 * (o.r || 1), 'f', { vidrio: 0.55 }), ...(o.sin ? [] : [-1, 1].map(s => M.esfera(`${k}e${s}`, mas(mas(c, u, L), w, s * 0.12), 0.06, 'f')))]; };
  // El arco entre dos direcciones del espacio, con sus grados.
  const arco = (k, c, u, w, r, t, o = {}) => { const g = Math.acos(Math.max(-1, Math.min(1, M.pto(u, w)))), s = Math.sin(g), en = x => (s < 1e-3 ? [r * Math.cos(Math.PI * x) * u[0], r * Math.cos(Math.PI * x) * u[1], r * Math.sin(Math.PI * x)] : mas(por(u, r * Math.sin((1 - x) * g) / s), por(w, r * Math.sin(x * g) / s))), m = en(0.5); return [M.linea(k, Array.from({ length: 13 }, (_, i) => mas(c, en(i / 12))), 'i', { g: 3, atras: o.atras }), l(`${k}t`, mas(c, m, o.lejos || 1.5), [{ t, c: 'i' }], Object.assign({ tam: 19 }, o.x))]; };
  const flecha = (k, a, z, o) => M.flecha(k, a, z, 'o', Object.assign({ g: 0.16 }, o)), pie = (p, t, o) => l('pie', p, t, Object.assign({ tam: 19, dy: 26, fija: true }, o)), hoja = (x, y, o) => b('hoja', -x, -y, -0.1, x, y, 0, 't', Object.assign({ sinFilo: true }, o));
  const TETRA = [dir(109.47, -120), dir(109.47, 0), dir(109.47, 120)], ARRIBA = [0, 0, 1];
  // Una molécula: átomo central, vecinos y pares, puesta donde se le diga.
  const mol = (id, c, t, vec, pares, o = {}) => [...vec.flatMap((x, i) => { const z = mas(c, x.u, (o.L || LE) * (x.L || 1)); return [...enlace(`${id}b${i}`, c, z, x.n || 1), atomo(`${id}a${i}`, x.t, z, o)]; }), atomo(`${id}c`, t, c, o), ...(pares || []).flatMap((u, i) => par(`${id}p${i}`, c, u, { r: o.rp, L: o.Lp }))];
  const conH = (us, t = 'H') => us.map(u => ({ t, u })), cono = th => { const g = Math.acos(-Math.sqrt((1 + 2 * Math.cos(th * R)) / 3)) / R; return [-120, 0, 120].map(a => dir(g, a - 90)); };   // tres vecinos que forman entre sí el ángulo th
  const AGUA = (th = 104.5) => ({ h: [[-Math.sin(th / 2 * R), 0, -Math.cos(th / 2 * R)], [Math.sin(th / 2 * R), 0, -Math.cos(th / 2 * R)]], p: [dir(55, -90), dir(55, 90)] });

  // ---------- los globos de la lectura ----------
  if (q.momento === 'lee') {
    if (D.objeto !== 'globos' || D.n !== 4) return null;
    const c = [0, 0, 1.15]; return E([M.esfera('nudo', c, 0.1, 't'), ...[ARRIBA, ...cono(109.47)].map((u, i) => M.globo(`g${i}`, mas(c, u, 0.12), mas(c, u, 1.15), 0.06, 0.52, 'i', { vidrio: 0.85 })), l('t', [0, -1.6, 0], 'cuatro globos amarrados', { fija: true, tam: 15, dy: 24 })], [1.7, 1.5, 2.9]);
  }

  // ---------- las regiones se alejan ----------
  if (q.idea === 'forma-repulsion') {
    const c = [0, 0, 1.45], caja = [2.2, 1.9, 3.1];
    if (juega) {
      const c0 = [0, 0, 1.7], DIR = { 2: [dir(90, 180), dir(90, 0)], 3: [dir(0, 0), dir(120, 180), dir(120, 0)], 4: [ARRIBA, ...cono(109.47)], 5: [ARRIBA, dir(180, 0), dir(90, -90), dir(90, 30), dir(90, 150)], 6: [ARRIBA, dir(180, 0), dir(90, -65), dir(90, 25), dir(90, 115), dir(90, 205)] }[v.n], [ce, ve] = { 2: ['Be', 'Cl'], 3: ['B', 'F'], 4: ['C', 'H'], 5: ['P', 'Cl'], 6: ['S', 'F'] }[v.n], ang = { 2: [0, 1, '180°'], 3: [0, 2, '120°'], 4: [1, 2, '109,5°'], 5: [0, 4, '90°'], 6: [0, 5, '90°'] }[v.n];
      return E([...DIR.map((u, i) => M.globo(`re${i}`, mas(c0, u, 0.35), mas(c0, u, 0.95), 0.2, 0.4, 't', { vidrio: 0.35, sinFilo: true })), ...mol('m', c0, ce, conH(DIR, ve)), ...arco('an', c0, DIR[ang[0]], DIR[ang[1]], 0.75, ang[2], { lejos: 1.75 })], [2.1, 1.9, 3.5]);
    }
    const PAPEL = [dir(90, -90), dir(90, 180), dir(90, 0)], pa = dir(90, 90), piso = [0, 0, 0.45];
    if (pred) {
      const base = hoja(2.2, 1.9);
      if (real || ap === 'c') { const u = cono(107), z = [0, 0, 1.6]; return E([base, M.lamina('ba', u.map(x => mas(z, x, LE)), 't', { a: 0.3, borde: 0.5 }), ...mol('m', z, 'N', conH(u), [ARRIBA], { Lp: 0.95 }), ...(real ? [l('t', [0, -1.9, 0], 'piramidal: el N queda arriba de los tres H', { fija: true, tam: 16, dy: 24 }), ...(q.apuesta !== 'c' ? [M.apuesta([0, -1.9, 0], { plana: 'plana', tetra: 'tetraédrica', angular: 'angular' }[q.apuesta], { dy: 48 })] : [])] : [])], [2.3, 2, 3]); }
      if (ap === 'tetra') { const u = cono(109.47), z = [0, 0, 1.6], pts = [mas(z, ARRIBA, LE), ...u.map(x => mas(z, x, LE))]; return E([base, M.poli('te', pts, 't', { vidrio: 0.16 }), ...mol('m', z, 'N', conH(u), [ARRIBA], { Lp: 0.95 })], [2.3, 2, 3]); }
      if (ap === 'angular') { const z = [0, 0, 1.9]; return E([base, ...mol('m', z, 'N', conH([dir(130, 180), dir(180, 0), dir(130, 0)]), [ARRIBA], { Lp: 0.8 })], [2.3, 2, 3]); }
      return E([base, ...mol('m', piso, 'N', conH(ap === 'plana' ? [dir(90, -90), dir(90, 150), dir(90, 30)] : PAPEL), ap === 'plana' ? [] : [pa]), ...(ap === 'plana' ? [M.linea('tr', [dir(90, -90), dir(90, 30), dir(90, 150), dir(90, -90)].map(u => mas(piso, u, LE)), 't', { guion: [6, 5], g: 2 })] : [])], [2.3, 2, 3], { vuelca: 0.5, giro: 0.32 });
    }
    if (mira && st === 0) return E([hoja(2.2, 1.9), ...mol('m', piso, 'N', conH(PAPEL), [pa]), ...PAPEL.map((u, i) => l(`n${i}`, mas(piso, u, LE * 0.55), String(i + 1), { tam: 17, dx: i ? 0 : 14, dy: i ? -16 : 0 })), l('n3', mas(piso, pa, 0.9), [{ t: '4', c: 'f' }], { tam: 17, dx: 26 })], [2.3, 2, 3], { vuelca: 0.55, giro: 0.32 });
    const regi = (u, p, th, o = {}) => [...mol('m', c, 'N', conH(u), p ? [ARRIBA] : [], o), ...(th ? arco('an', c, u[0], u[1], 0.85, th, { lejos: 1.7 }) : [])];
    if (mira && st === 1) { const u = cono(109.47); return E([M.poli('te', [mas(c, ARRIBA, LE), ...u.map(x => mas(c, x, LE))], 't', { vidrio: 0.14 }), ...regi(u, true, '109,5°')], caja); }
    if (mira && st === 2) { const u = cono(109.47), P = u.map(x => mas(c, x, LE)); return E([M.poli('te', [c, ...P], 'i', { vidrio: 0.28 }), ...mol('m', c, 'N', conH(u), []), M.globo('mp0', mas(c, ARRIBA, 0.3), mas(c, ARRIBA, 0.95), 0.12, 0.3, 'f', { hueco: true, sinFilo: false, op: 0.5 }), l('t', [0, -1.9, 0], 'piramidal', { fija: true, tam: 19, dy: 22 })], caja); }
    if (mira && st === 3) { const u = cono(107); return E([...regi(u, true, '107°', { rp: 1.35, Lp: 1.02 }), ...u.map((x, i) => { const p = mas(c, x, 1.02); return M.flecha(`em${i}`, mas(p, ARRIBA, 0.95), mas(p, ARRIBA, 0.34), 'f', { g: 0.13 }); })], caja); }
    const w = AGUA(), z = [regla ? 0 : 1.75, 0, 1.5], u = cono(107), z0 = [-1.75, 0, 1.5];
    return E([...(regla ? [] : [...mol('m', z0, 'N', conH(u), [ARRIBA], { rp: 1.15 }), ...arco('an', z0, u[0], u[1], 0.85, '107°', { lejos: 1.7 }), l('t', [-1.75, -1.6, 0], 'NH₃', { fija: true, tam: 18, dy: 22 }), l('t2', [1.75, -1.6, 0], 'H₂O', { tam: 18, dy: 22 })]), ...mol('w', z, 'O', conH(w.h), w.p, { rp: 1.15 }), ...arco('aw', z, w.h[0], w.h[1], 0.75, '104,5°', { lejos: 1.75 }), ...(regla ? [pie([0, -1.6, 0], '4 regiones, pero solo 3 átomos: angular', { tam: 16 })] : [])], regla ? [2, 1.7, 3] : [3.5, 1.7, 3]);
  }

  // ---------- sigma en la línea, pi arriba y abajo ----------
  if (q.idea === 'hibridacion') {
    // El enlace pi es uno solo, con dos mitades: una a cada lado de la línea que une los átomos.
    const pi = (k, a, z, n = ARRIBA, o = {}) => [-1, 1].map(s => { const w = por(n, s * 0.52), u = M.uno(M.res(z, a)); return M.globo(`${k}${s}`, mas(mas(a, u, 0.12), w), mas(mas(z, u, -0.12), w), o.r || 0.2, o.r || 0.2, 'f', { vidrio: 0.5 }); }), sig = (k, a, z) => M.vara(k, a, z, 0.08, 't');
    const lob = (k, c, us, col = 'i', L = 1) => us.map((u, i) => M.globo(`${k}${i}`, mas(c, u, 0.25), mas(c, u, L), 0.1, 0.32, col, { vidrio: 0.42 }));
    const Z = 1.25, CC = 0.8, trio = s => [dir(90, s > 0 ? 0 : 180), dir(90, s > 0 ? 120 : 60), dir(90, s > 0 ? -120 : -60)];
    const eteno = (o = {}) => { const a = [-CC, 0, Z], z = [CC, 0, Z], h = [[a, 120], [a, -120], [z, 60], [z, -60]].map(([p, g]) => mas(p, dir(90, g), 1.15)); return { a, z, h, sig: [sig('s0', a, z), ...h.map((p, i) => sig(`s${i + 1}`, i < 2 ? a : z, p))], at: [...h.map((p, i) => atomo(`h${i}`, 'H', p)), atomo('c1', 'C', a), atomo('c2', 'C', z)] }; };
    const plano = (x, y, z = Z, o) => M.lamina('pl', [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], 't', Object.assign({ a: 0.28, borde: 0.5 }, o));
    if (juega) {
      const k = v.k, p = (t, n) => pie([0, -1.7, 0], [{ t: `${t} σ` }, { t: '   ' }, { t: `${n} π`, c: 'f' }], { tam: 21 }), caja = [2.4, 1.8, 2.8];
      if (k === 'CH4') { const c = [0, 0, 1.3]; return E([...mol('m', c, 'C', conH([ARRIBA, ...cono(109.47)])), p(4, 0)], caja, { giro: 0.32 }); }
      if (k === 'C2H6') { const a = [-0.7, 0, 1.3], z = [0.7, 0, 1.3], g = 109.47 * R, h = [0, 120, 240].flatMap(t => [[a, [Math.cos(g) * 1, Math.sin(g) * Math.sin(t * R), Math.sin(g) * Math.cos(t * R)]], [z, [-Math.cos(g), Math.sin(g) * Math.sin((t + 60) * R), Math.sin(g) * Math.cos((t + 60) * R)]]]).map(([c, u]) => [c, mas(c, u, 1.1)]); return E([sig('s0', a, z), ...h.map(([c, w], i) => sig(`s${i + 1}`, c, w)), ...h.map(([, w], i) => atomo(`h${i}`, 'H', w)), atomo('c1', 'C', a), atomo('c2', 'C', z), p(7, 0)], caja, { giro: 0.32 }); }
      if (k === 'C2H4') { const e = eteno(); return E([plano(1.9, 1.5), ...e.sig, ...e.at, ...pi('pi', e.a, e.z), p(5, 1)], caja, { giro: 0.32 }); }
      if (k === 'CH2O') { const a = [-0.35, 0, Z], z = [1, 0, Z], h = [120, -120].map(g => mas(a, dir(90, g), 1.15)); return E([plano(1.9, 1.5), sig('s0', a, z), ...h.map((w, i) => sig(`s${i + 1}`, a, w)), ...h.map((w, i) => atomo(`h${i}`, 'H', w)), atomo('c1', 'C', a), atomo('c2', 'O', z), ...pi('pi', a, z), p(3, 1)], caja, { giro: 0.32 }); }
      const a = [0, 0, Z], o1 = [-1.5, 0, Z], o2 = [1.5, 0, Z]; return E([sig('s0', a, o1), sig('s1', a, o2), atomo('h0', 'O', o1), atomo('c1', 'C', a), atomo('c2', 'O', o2), ...pi('pi', o1, a), ...pi('pj', a, o2, [0, 1, 0]), p(2, 2)], caja, { giro: 0.32 });
    }
    if (pred) {
      const x = [-1.95, -0.65, 0.65, 1.95].map(t => [t, 0, Z]), base = [sig('s0', x[0], x[1]), sig('s1', x[1], x[2]), sig('s2', x[2], x[3]), atomo('h0', 'H', x[0]), atomo('h1', 'H', x[3]), atomo('c1', 'C', x[1]), atomo('c2', 'C', x[2])], caja = [2.5, 1.6, 2.7];
      const triple = [-1, 1].flatMap(s => [M.vara(`t${s}`, mas(x[1], [0, 0, s * 0.2]), mas(x[2], [0, 0, s * 0.2]), 0.05, 't')]);
      if (!real && !ap) return E([...base, ...triple], caja, { giro: 0.32 });
      if (ap) { const n = { c: 2, sp2: 3, sp3: 4, sp3d: 5 }[ap], us = { 2: [dir(90, 180), dir(90, 0)], 3: trio(1), 4: [dir(90, 0), ...[0, 120, 240].map(t => [Math.cos(109.47 * R), Math.sin(109.47 * R) * Math.sin(t * R), Math.sin(109.47 * R) * Math.cos(t * R)])], 5: [dir(90, 0), dir(90, 180), ...[0, 120, 240].map(t => [0, Math.sin(t * R), Math.cos(t * R)])] }[n]; return E([...base, ...lob('lo', x[1], us, 'i', 0.85), pie([0, -1.3, 0], [{ t: `cada C, con ${n} regiones: ${{ c: 'sp', sp2: 'sp²', sp3: 'sp³', sp3d: 'sp³d' }[ap]}` }], { tam: 17 })], caja, { giro: 0.32 }); }
      return E([...base, ...lob('lo', x[1], [dir(90, 180), dir(90, 0)], 'i', 0.7), ...pi('pi', x[1], x[2]), ...pi('pj', x[1], x[2], [0, 1, 0]), l('n1', [-1.95, 0, Z + 0.5], [{ t: '1', c: 'i' }], { tam: 20, dx: 34 }), l('n2', [0, 0, Z], [{ t: '', c: 'i' }], { op: 0 }), pie([0, -1.3, 0], [{ t: '2 regiones: sp', c: 'i' }, { t: '; el triple cuenta una vez' }], { tam: 16 }), ...(q.apuesta !== 'c' ? [M.apuesta([0, -1.3, 0], { sp2: 'sp²', sp3: 'sp³', sp3d: 'sp³d' }[q.apuesta], { dy: 50 })] : [])].filter(c => c.op !== 0), caja);
    }
    const e = eteno(), caja = [2.5, 1.8, 2.7], p = (t, o) => pie([0, -1.6, 0], t, o);
    if (mira && st === 0) return E([...e.sig, M.vara('do', mas(e.a, [0, 0, 0.2]), mas(e.z, [0, 0, 0.2]), 0.05, 't'), ...e.at, ...lob('lo', e.a, trio(1), 'i', 0.85), ...trio(1).map((u, i) => l(`n${i}`, mas(e.a, u, 0.85), [{ t: String(i + 1), c: 'i' }], { tam: 19, dy: -20 }))], caja, { vuelca: 0.55, giro: 0.32 });
    if (mira && st === 1) return E([plano(2, 1.55), ...e.sig, M.vara('do', mas(e.a, [0, 0, 0.2]), mas(e.z, [0, 0, 0.2]), 0.05, 't'), ...e.at, ...arco('an', e.a, trio(1)[0], trio(1)[2], 0.65, '120°', { lejos: 1.6 }), p([{ t: 'sp²', c: 'i' }, { t: ': los tres, en un mismo plano' }], { tam: 17 })], caja, { vuelca: 0.5, giro: 0.32 });
    if (mira && st === 4) {
      const uno = (id, x, n) => { const c = [x, 0, 1.2], us = { 4: [ARRIBA, ...cono(109.47)], 3: [dir(90, -90), dir(90, 30), dir(90, 150)], 2: [dir(90, 180), dir(90, 0)] }[n]; return [...lob(id, c, us, 'i', 0.85), M.esfera(`${id}c`, c, 0.3, 't', { txt: 'C' }), l(`${id}t`, [x, -1.3, 0], [{ t: `${n}: ${{ 4: 'sp³', 3: 'sp²', 2: 'sp' }[n]}`, c: 'i' }], { tam: 19, dy: 24 })]; };
      return E([...uno('u', -2.4, 4), ...uno('w', 0, 3), ...uno('y', 2.4, 2)], [3.6, 1.4, 2.4], { vuelca: 0.4, giro: 0.25 });
    }
    const cuenta = mira && st === 3;
    return E([plano(2, 1.55), ...e.sig, ...e.at, ...pi('pi', e.a, e.z), l('pit', [0, 0, Z + 0.72], [{ t: 'π', c: 'f' }], { tam: 24, dy: -16 }), ...(cuenta ? [[0, 0, Z], ...e.h.map((h, i) => mas(i < 2 ? e.a : e.z, M.res(h, i < 2 ? e.a : e.z), 0.5))].map((c, i) => l(`n${i}`, c, String(i + 1), { tam: 17, dx: i ? 14 : 0, dy: i ? 0 : 0 })) : []), p(regla ? [{ t: 'doble: 1 σ + ' }, { t: '1 π', c: 'f' }] : cuenta ? [{ t: '5 σ + ' }, { t: '1 π', c: 'f' }] : [{ t: 'C=C: 1 σ + ' }, { t: '1 π', c: 'f' }], { tam: 20 })], caja, { giro: 0.32 });
  }

  // ---------- las flechas se suman en el espacio ----------
  if (q.idea === 'forma-polaridad') {
    // El dipolo se dibuja al lado de su enlace, hacia el átomo que más jala.
    const dip = (k, c, u, afuera, o = {}) => { const w = M.uno(M.cruz(u, o.w || [0, 1, 0.15])), s = o.s === undefined ? 0.34 : o.s, a = mas(mas(c, u, afuera ? 0.45 : 1.15), w, s), z = mas(mas(c, u, afuera ? 1.15 : 0.45), w, s); return flecha(k, a, z, { g: 0.13 }); };
    const total = (a, L, sent = 1, o) => [flecha('tot', a, mas(a, ARRIBA, L * sent), Object.assign({ g: 0.34 }, o))], C0 = [0, 0, 1.7], caja = [2.3, 1.9, 3.4];
    const agua = (c, id, o = {}) => { const w = AGUA(); return [...mol(id, c, 'O', conH(w.h), o.sinPar ? [] : w.p), ...w.h.map((u, i) => dip(`${id}d${i}`, c, u, false, { s: i ? -0.34 : 0.34 }))]; };
    if (juega || regla) {
      const k = regla ? 'H2O' : v.k, t = (s, c) => pie([0, -1.7, 0], [{ t: s, c }], { tam: 18 }), apolar = t('las flechas se anulan: apolar', 't'), polar = t('queda una flecha total: polar', 'o');
      if (k === 'H2O') return E([...agua(C0, 'm'), ...total([0, 0, 2.15], 1.1), polar], caja);
      if (k === 'NH3') { const u = cono(107); return E([...mol('m', C0, 'N', conH(u), []), ...u.map((x, i) => dip(`d${i}`, C0, x, false, { s: 0.3 })), M.globo('mp0', mas(C0, ARRIBA, 0.3), mas(C0, ARRIBA, 0.8), 0.12, 0.28, 'f', { vidrio: 0.55 }), ...total([1.36, -0.74, 1], 1.4), polar], caja); }
      if (k === 'CO2') { const us = [dir(90, 180), dir(90, 0)]; return E([...mol('m', C0, 'C', us.map(u => ({ t: 'O', u, n: 2 }))), ...us.map((u, i) => dip(`d${i}`, C0, u, true, { s: i ? 0.45 : -0.45 })), apolar], caja); }
      if (k === 'HCN') { const z = [0, 0, 1.7]; return E([...mol('m', z, 'C', [{ t: 'H', u: dir(90, 180) }, { t: 'N', u: dir(90, 0), n: 3 }]), M.flecha('tot', [-0.7, 0, 2.5], [1.1, 0, 2.5], 'o', { g: 0.34 }), polar], caja); }
      if (k === 'BF3') { const us = [dir(90, -90), dir(90, 30), dir(90, 150)], z = [0, 0, 1.1]; return E([...mol('m', z, 'B', conH(us, 'F')), ...us.map((u, i) => flecha(`d${i}`, mas(mas(z, u, 0.4), ARRIBA, 0.45), mas(mas(z, u, 1.15), ARRIBA, 0.45), { g: 0.13 })), apolar], caja); }
      const u = [ARRIBA, ...cono(109.47)], cl = k === 'CH4' ? 0 : k === 'CCl4' ? 4 : 3; return E([...mol('m', C0, 'C', u.map((x, i) => ({ t: cl === 4 || (cl === 3 && i) ? 'Cl' : 'H', u: x }))), ...(cl ? u.map((x, i) => (cl === 4 || i ? dip(`d${i}`, C0, x, true, { s: 0.34 }) : null)).filter(Boolean) : []), ...(cl === 3 ? total([1.36, -0.74, 2.5], 1.7, -1) : []), cl === 3 ? polar : cl ? apolar : t('sin flechas apreciables: apolar', 't')], caja);
    }
    if (pred) {
      const P = { h: [dir(90, -90), dir(90, 90)], c: [dir(90, 180), dir(90, 0)] }, g = 109.47 / 2, T = { h: [dir(g, -90), dir(g, 90)], c: [dir(180 - g, 180), dir(180 - g, 0)] }, base = hoja(2.2, 1.9), z = [0, 0, 0.5], z1 = [0, 0, 1.8];
      const cc = (c, S) => mol('m', c, 'C', [...S.h.map(u => ({ t: 'H', u })), ...S.c.map(u => ({ t: 'Cl', u }))]), pl = S => S.map((u, i) => flecha(`d${i}`, mas(mas(z, u, 0.45), ARRIBA, 0.5), mas(mas(z, u, 1.2), ARRIBA, 0.5), { g: 0.15 })), t = (s, c) => l('t', [0, -1.9, 0], [{ t: s, c }], { fija: true, tam: 17, dy: 24 }), en3 = () => T.c.map((u, i) => dip(`d${i}`, z1, u, true, { s: i ? 0.4 : -0.4 }));
      if (real || ap === 'c') return E([base, ...cc(z1, T), ...en3(), ...total([0, 0, 1.3], 1.2, -1), t('los dos Cl quedan del mismo lado', 'o'), ...(real && q.apuesta !== 'c' ? [M.apuesta([0, -1.9, 0], { plano: 'apolar, como en el papel', tetra: 'apolar, como el CH₄', distintos: 'polar, por ser distintos' }[q.apuesta], { dy: 48 })] : [])], [2.3, 2, 3.2]);
      if (ap === 'tetra') return E([base, M.poli('te', [...T.h, ...T.c].map(u => mas(z1, u, LE)), 't', { vidrio: 0.16 }), ...cc(z1, T), t('un tetraedro parejo: suma 0', 't')], [2.3, 2, 3.2]);
      return E([base, ...cc(z, P), ...(ap === 'plano' ? [...pl(P.c), t('opuestas: suma 0', 'o')] : ap ? [t('H no es Cl: basta con eso', 't')] : [])], [2.3, 2, 3.2], { vuelca: 0.55, giro: 0.32 });
    }
    const x = -1.9, zc = [x, 0, 1.5], us = [dir(90, 180), dir(90, 0)], solo = st < 2, cx = solo ? [0, 0, 1.5] : zc, co = [...mol('m', cx, 'C', us.map(u => ({ t: 'O', u, n: 2 }))), ...us.map((u, i) => flecha(`d${i}`, mas(mas(cx, u, 0.4), ARRIBA, 0.6), mas(mas(cx, u, 1.35), ARRIBA, 0.6), { g: 0.15 }))];
    // Sumar es poner una flecha detrás de la otra: la segunda regresa al punto de partida.
    const suma = c => [M.linea('eq', [mas(c, [0, 0, -0.55]), mas(c, [0, 0, -1.35])], 't', { guion: [5, 5], g: 1.6 }), M.flecha('s0', mas(c, [0, 0, -0.75]), mas(c, [-1.1, 0, -0.75]), 'o', { g: 0.13 }), M.flecha('s1', mas(c, [-1.1, 0, -1.1]), mas(c, [0, 0, -1.1]), 'o', { g: 0.13 })];
    if (solo) return E([...co, ...(st === 1 ? [...suma(cx), pie([0, -1.4, 0], [{ t: 'va y regresa: μ = 0', c: 'o' }], { tam: 19 })] : [])], [2.3, 1.6, 2.9], { vuelca: 0.18, giro: 0.15 });
    if (mira && st === 4) {
      // El chorro cae parejo y se dobla hacia el peine; cada molécula le da su lado de los H.
      const cae = t => [-0.3 - 1.25 * Math.max(0, t - 0.3) ** 1.6, 0, 4.1 * (1 - t)], N = 9, pe = -2.4;
      return E([...M.cosas.cano('can', [-0.3, 0, 4.12], 0.3), ...Array.from({ length: N }, (_, i) => M.vara(`j${i}`, cae(i / N), cae((i + 1) / N), 0.24, undefined, { m: 'agua', vidrio: 0.6, sinFilo: true })), ...M.cosas.peine('pe', [pe, 0, 1.05], 2.5), ...[0, 1, 2, 3].map(i => l(`me${i}`, [pe - 0.17, -0.2, 1.5 + i * 0.45], '−', { tam: 20, blanco: true })), ...[0.28, 0.58, 0.86].flatMap((t, i) => { const p = mas(cae(t), [0.15, -0.3, 0]), h = [142, -142].map(g => mas(p, [Math.cos(g * R), 0, Math.sin(g * R)], 0.36)); return [...h.map((w, j) => M.esfera(`wh${i}${j}`, w, 0.13, 't')), M.esfera(`wo${i}`, p, 0.22, 't', { txt: 'O' }), l(`wm${i}`, mas(h[0], [0, 0, 0.12]), '+', { tam: 16, dx: -8, dy: -8 })]; }), l('t', [-0.6, -0.6, 0], 'el lado + mira al peine', { fija: true, tam: 17, dy: 24 })], [2.9, 0.9, 4.5], { vuelca: 0.12, giro: 0, libre: false });
    }
    const z = [1.9, 0, 1.5]; return E([...co, l('t', [x, -1.4, 0], [{ t: 'μ = 0', c: 'o' }], { fija: true, tam: 18, dy: 24 }), ...agua(z, 'w', { sinPar: st < 3 }), ...(st >= 3 ? [...arco('aw', z, AGUA().h[0], AGUA().h[1], 0.62, '104,5°', { lejos: 1.95 }), flecha('tot', [1.9, 0, 1.95], [1.9, 0, 3], { g: 0.32 }), l('t2', [1.9, -1.4, 0], [{ t: 'μ ≠ 0', c: 'o' }], { tam: 18, dy: 24 })] : [])], [3.7, 1.6, 3], { vuelca: 0.18, giro: 0.32 });
  }

  // ---------- lo que se rompe al hervir es la atracción, no la molécula ----------
  if (q.idea === 'fuerzas-intermoleculares') {
    const H2O = (id, c, g = 0, o = {}) => { const r = o.r || 0.36, us = [-52, 52].map(a => { const t = (a + 270 + g) * R; return [Math.cos(t), 0, Math.sin(t)]; }); return [...us.map((u, i) => M.vara(`${id}b${i}`, c, mas(c, u, r * 1.7), r * 0.18, 't')), ...us.map((u, i) => M.esfera(`${id}h${i}`, mas(c, u, r * 1.7), r * 0.62, 't', o.txt ? { txt: 'H' } : {})), M.esfera(`${id}o`, c, r, 't', { txt: o.t || 'O' })]; };
    // Un termómetro de vidrio de alto H con el líquido fucsia hasta z.
    const tubo = (k, x, H, z, r) => M.cosas.termometro(k, [x, 0, 0], H, (z - 2.6 * r) / (H - 4.2 * r), { r, rayas: 15 });
    if (juega) {
      const eb = { metano: -162, hcl: -85, metanol: 65, agua: 100 }[v.k], fuera = v.T > eb, alto = t => 0.45 + (t + 180) / 300 * 2.7, x = -2.6, n = { metano: 1, hcl: 2, metanol: 4, agua: 5 }[v.k];
      const pos = [[-0.7, 0, 0.6], [0.75, 0, 0.6], [2.2, 0, 0.6], [0.45, 0, 1.75], [1.9, 0, 1.75]], sale = [[-0.9, 0, 1.2], [0.5, 0, 0.7], [2.3, 0, 0.9], [-0.1, 0, 2.6], [1.9, 0, 2.8]], P = fuera ? sale : pos, pares = [[0, 1], [1, 2], [0, 3], [3, 1], [1, 4], [4, 2], [3, 4]];
      // La atracción va del H de una molécula al átomo que más jala de la vecina; en el metano, de molécula a molécula.
      const DA = [[0, 1], [1, 2], [2, null], [3, 4], [4, 2]], rumbo = i => { const z = DA[i][1]; return z === null ? 25 * R : Math.atan2(pos[z][2] - pos[i][2], pos[z][0] - pos[i][0]); }, al = (p, g, d) => mas(p, [Math.cos(g), 0, Math.sin(g)], d), HX = { metano: 0, hcl: 0.46, metanol: 0.45, agua: 0.56 }[v.k];
      const una = (i, p) => { const g = rumbo(i), H = (j, a) => [M.vara(`m${i}b${j}`, p, al(p, a, HX), 0.08, 't'), M.esfera(`m${i}h${j}`, al(p, a, HX), 0.2, 't', { txt: 'H' })]; return v.k === 'metano' ? [M.esfera(`m${i}o`, p, 0.46, 't', { txt: 'CH₄' })] : [...H(0, g), ...(v.k === 'agua' ? H(1, g + 104.5 * R) : v.k === 'metanol' ? [M.vara(`m${i}b1`, p, al(p, g + 108 * R, 0.5), 0.09, 't'), M.esfera(`m${i}h1`, al(p, g + 108 * R, 0.5), 0.3, 't', { txt: 'CH₃' })] : []), M.esfera(`m${i}o`, p, v.k === 'hcl' ? 0.36 : 0.3, 't', { txt: v.k === 'hcl' ? 'Cl' : 'O' })]; };
      const lazos = v.k === 'metano' ? pares.map(([a, z]) => [pos[a], pos[z]]) : [...DA.filter(x => x[1] !== null).map(([a, z]) => [al(pos[a], rumbo(a), HX + 0.2), al(pos[z], rumbo(a), -0.3)]), ...(v.k === 'agua' ? [[al(pos[1], rumbo(1) + 104.5 * R, HX + 0.2), al(pos[3], rumbo(1) + 104.5 * R, -0.3)]] : [])];
      return E([...tubo('tu', x, 3.75, alto(v.T), 0.15), ...(fuera ? [M.linea('ma', [[x - 0.35, -0.1, alto(eb)], [x + 0.35, -0.1, alto(eb)]], 'h', { g: 3 }), l('mt', [x, 0, alto(eb)], [{ t: `${num(eb)} °C`, c: 'h' }], { tam: 15, dx: 14, ancla: 'izq', dy: 0 })] : []), l('tt', [x, -0.4, 0], [{ t: `${num(v.T)} °C`, c: 'h' }], { tam: 18, dy: 24 }), M.asa('asa', [x, -0.15, alto(v.T)], [{ control: 'T', dir: [0, 0, 2.7 / 300] }], 'h'), ...(fuera ? [] : lazos.map((L, i) => M.linea(`f${i}`, L, 'i', { guion: [3, 6], g: 1.4 + n * 0.8, a: 0.9 }))), ...P.flatMap((p, i) => una(i, p)), l('t', [0.8, -0.8, 0], fuera ? 'se separan enteras' : { metano: 'London', hcl: 'dipolo-dipolo', metanol: 'puentes de hidrógeno', agua: 'puentes de hidrógeno' }[v.k], { fija: true, tam: 18, dy: 26 })], [3.1, 0.8, 3.6], { vuelca: 0.16, giro: 0, libre: false, dice: 'Sube el mercurio con el dedo, o usa − y +.' });
    }
    // Cada sustancia tiene su termómetro, que marca a cuánto hierve; al lado del nivel va su molécula, con su tamaño.
    const z = t => (t + 100) / 62, X = { O: -2.4, S: -0.8, Se: 0.8, Te: 2.4 }, EB = { O: 100, S: -60, Se: -41, Te: -2 }, NO = { O: 'H₂O', S: 'H₂S', Se: 'H₂Se', Te: 'H₂Te' }, RR = { O: 0.24, S: 0.3, Se: 0.34, Te: 0.39 }, caja = [3.4, 0.9, 4.7];
    const col = (s, o = {}) => { const t = o.T === undefined ? EB[s] : o.T, x = X[s], h = z(t), f = o.fantasma; const w = x - 0.36, H = 4.1; return [...(f ? [b(`co${s}`, w - 0.17, -0.17, 0, w + 0.17, 0.17, Math.max(0.12, h), 't', { hueco: true, sinFilo: false, op: 0.9 })] : tubo(`co${s}`, w, H, h, 0.13)), ...(o.sinMol ? [] : H2O(`mo${s}`, [x + 0.42, 0, h + RR[s] * 0.7], 0, { r: RR[s], t: s })), l(`no${s}`, [x, -0.3, 0], NO[s], { tam: 17, dy: 20 }), ...(o.t === false ? [] : [l(`te${s}`, [x + 0.42, -0.2, h], [{ t: o.t || `${num(t)} °C`, c: f ? 't' : 'h' }], { tam: o.t === '?' ? 24 : 16, dy: o.t === '?' ? -34 : 26 })])]; }, tres = [...col('S'), ...col('Se'), ...col('Te')];
    if (pred) {
      const conocidas = [...col('Se'), ...col('Te')]; if (!real) { const h = { c: [90, -60], masa: [-60, 90], igual: [20, 20], enlace: [90, -60] }[ap]; return E([...conocidas, ...(h ? [...col('O', { T: h[0], fantasma: true, t: false }), ...col('S', { T: h[1], fantasma: true, t: false }), ...(ap === 'enlace' || ap === 'c' ? [pie([0, -0.8, 0], ap === 'c' ? 'por la atracción entre moléculas' : 'por el enlace de adentro', { tam: 16, dy: 44 })] : [])] : [...col('O', { T: -100, t: '?', fantasma: true }), ...col('S', { T: -100, t: '?', fantasma: true })])], caja, { vuelca: 0.14, giro: 0.12, libre: false }); }
      return E([...conocidas, ...col('O'), ...col('S'), ...(q.apuesta !== 'c' ? [M.apuesta([0, -0.8, 0], { masa: 'el H₂S, por pesado', igual: 'los dos igual', enlace: 'el H₂O, por su enlace' }[q.apuesta], { dy: 46 })] : [])], caja, { vuelca: 0.14, giro: 0.12, libre: false });
    }
    const op = { vuelca: 0.14, giro: 0.12, libre: false };
    if (mira && st === 0) return E(tres, caja, op);
    if (mira && st === 1) return E([...tres, ...col('O', { T: -80, fantasma: true, t: '−80 °C' }), M.linea('te', [[X.Te, 0, z(-2) + 1.3], [X.Se, 0, z(-41) + 1.2], [X.S, 0, z(-60) + 1.1], [X.O, 0, z(-80) + 1]], 'h', { guion: [7, 6], g: 2.4 }), M.lamina('am', [[-3.3, -0.7, z(20)], [3.3, -0.7, z(20)], [3.3, 0.9, z(20)], [-3.3, 0.9, z(20)]], 't', { a: 0.16, borde: 0.5 }), l('amt', [-3.3, -0.7, z(20)], 'ambiente', { tam: 15, ancla: 'izq', dy: -14 })], caja, op);
    if (mira && st === 3) {
      const c = [-1.05, 0, 1.2], c2 = [1.35, 0, 2.6]; return E([...H2O('wa', c, 68, { r: 0.55, txt: true }), ...H2O('wb', c2, 130, { r: 0.55, txt: true }), M.linea('pu', [mas(c, [1.1, 0, 0.64]), mas(c2, [-0.5, 0, -0.29])], 'i', { guion: [4, 7], g: 3, a: 0.45 }), l('put', [-0.1, 0, 2.5], [{ t: 'esto se vence', c: 'i' }], { tam: 16, ancla: 'der' }), l('t', [0.1, -0.9, 0], 'los O–H siguen enteros', { fija: true, tam: 18, dy: 24 })], [2.9, 1, 3.6], op);
    }
    if (mira && st === 4) return E([...tres, l('t', [0.8, -0.8, 0], 'más grande, hierve más alto', { fija: true, tam: 17, dy: 44 })], caja, op);
    return E([...tres, ...col('O'), ...(mira ? [pie([-0.6, -0.8, 0], [{ t: 'O–H ··· O', c: 'i' }, { t: ', puente de hidrógeno' }], { tam: 17, dy: 44 })] : [])], caja, op);
  }
  return null;
});
