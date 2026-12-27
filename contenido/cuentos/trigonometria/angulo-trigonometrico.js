/*
 * «La llanta de Pascual», puesto en escena (docs/holograma.md, «El cuento»). Las frases son del guion (angulo-trigonometrico.guion.js).
 * 1 unidad son 10 cm: el radio mide 2,5 y cada retazo, 2,5. La soga se curva de verdad y el palito no: por eso no llegan igual.
 * Colores: el radio naranja, la soga turquesa, el ángulo violeta.
 */
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.CuentosDe = root.CuentosDe || {})['trigonometria.angulo-trigonometrico'] = d; })(typeof self !== 'undefined' ? self : this, (() => {
  const f = t => ({ t, c: 'f' }), i = t => ({ t, c: 'i' });
  return {
  pasos: {
    ra01: [{ as: 1, ll: 0 }, { as: 0, ll: 1 }], ra02: [{ ra: '25 cm' }, { fila: 6 }], ra03: [{ borde: 1 }, { q: '?' }], ra04: [{ q: '', ra: '', baja: 1, fila: 5 }, { baja: 0, pega: 1 }], ra05: [{ lados: 1 }, { sec: 1 }], ra06: [{ ra: '25 cm', rs: '25 cm' }, { at: '1 rad' }], ra07: [{ ra: '', rs: '' }],
    ra07b: [{ palo: 1 }], ra07c: [{ palo: 1 }], ra07n: [{ palo: 1 }], ra08: [{ fila: 0, pega: 0, lados: 0, sec: 0, at: '', borde: 0, palos: 1 }, { tri: 1 }], ra09: [{ at60: '60°' }, { palos: 6, c: ['6 × 60° = 360°'] }], ra10: [{ c: [], palos: 1, tri: 0, at60: '', pega: 1, cerca: 1 }, { q2: 1 }], ra11: [{ q2: 0, pt: 1 }, { hu: 1 }],
    ra12: [{ hu: 0, pt: 0, lados: 1, sec: 1, tri: 1, at: '1 rad', at60: '60°' }, { cerca: 0, palos: 0, tri: 0, at60: '', at: '', lados: 0, sec: 0, pega: 6 }], ra13: [{ diam: 1 }, { c: [[{ t: 'vuelta = π × diámetro = 2π ' }, { t: 'radios', c: 'o' }]] }], ra14: [{ diam: 0, c: [[{ t: '1 vuelta = ' }, f('2π rad')]] }, { c: [[{ t: '1 vuelta = ' }, f('2π rad')], [{ t: '2 × 3,14 = ' }, f('6,28 rad'), { t: ', aprox.' }]] }],
    ra15: [{ c: [[{ t: '6,28 − 6 = ' }, f('0,28 rad')]] }, { hueco: '¿°?' }], ra16: [{ media: 1, hueco: '' }, { c: [[f('π rad = 180°')]] }], ra17: [{ media: 0 }, { sec: 1, lados: 1, at: '57,3°', c: [[{ t: '1 rad = 180° ÷ π ≈ ' }, f('57,3°')]] }], ra18: [{ sec: 0, lados: 0, at: '', hueco: '0,28 rad', c: [[f('1 rad ≈ 57,3°')]] }], ra18b: [{ uno: 1 }], ra18c: [{ prueba: 1 }],
    ra19: [{}, { hueco: '16°', c: [[{ t: '0,28 × 57,3° ≈ ' }, f('16°')]] }], ra20: [{ c: [] }, { cierra: 1, c: ['0,28 × 25 cm = 7 cm'] }], ra21: [{ cierra: 0, hueco: '', pega: 1, c: [], gr: 1 }, { gp: 1 }], ra22: [{ sec: 1, at: '1 rad' }], ra22b: [{ rec: 1 }], ra22c: [{ gsec: 1 }], ra22n: [{ rec: 1 }],
    ra23: [{ gsec: 1 }, { gt: '0,5 rad', c: [[{ t: '25 ÷ 50 = ' }, f('0,5 rad ≈ 29°')]] }], ra24: [{ gt: '', gp: 2, c: [] }, { gt: '1 rad' }], ra25: [{ gp: 1, gt: '' }, { gt: '0,5 rad', c: [[i('arco'), { t: ' ÷ ' }, { t: 'radio', c: 'o' }, { t: ' = ' }, f('ángulo en radianes')]] }], ra26: [{}, { c: [[f('radianes × 180° ÷ π = grados')], [f('0,5 rad: 29°')]] }],
  },
  escena(s, M) {
    const { l, R } = M, out = [], TAU = Math.PI * 2, h = 0.42, zs = h + 0.08, dos = !!s.gr;
    const llanta = (k, x, y, r) => out.push({ k, t: 'cil', p: [x, y, 0, r, r, h], m: 'caucho' }, { k: `${k}h`, t: 'cil', p: [x, y, h, r * 0.62, r * 0.62, 0.02], m: 'acero', sinFilo: false }, M.punto(`${k}c`, [x, y, h + 0.03], 'o', { r: 4 }));
    const pto = (x, y, r, a, z = zs) => [x + r * Math.cos(a), y + r * Math.sin(a), z], arco = (x, y, r, a0, a1, z = zs, n = 14) => Array.from({ length: n + 1 }, (_, i) => pto(x, y, r, a0 + (a1 - a0) * i / n, z));
    const soga = (k, pts, o) => out.push(M.linea(k, pts, 'i', Object.assign({ g: 6 }, o))), recta = (a, z, n = 14) => Array.from({ length: n + 1 }, (_, i) => a.map((v, j) => v + (z[j] - v) * i / n));
    const radio = (k, x, y, r, a, o) => out.push(M.linea(k, [[x, y, zs], pto(x, y, r, a)], 'o', Object.assign({ g: 3.4 }, o))), sector = (k, x, y, r, a0, a1, o) => out.push(M.lamina(k, [[x, y, zs + 0.01], ...arco(x, y, r, a0, a1, zs + 0.01, 10)], 'f', Object.assign({ a: 0.38, borde: 0.9 }, o)));
    if (s.as) { [[-1.7, 0.4], [1.7, -0.2]].forEach(([x, y], i) => { [0, 1].forEach(j => out.push({ k: `a${i}${j}`, t: 'cil', p: [x, y, j * 0.45, 1.15, 1.15, 0.4], m: 'caucho' })); out.push({ k: `ac${i}`, t: 'cil', p: [x, y, 0.9, 0.95, 0.95, 0.22], c: 'i' }); }); return { cuerpos: out, caja: [3.1, 1.9, 1.7], ancho: 3, alto: 1.4, vuelca: 0.35, dura: 1200 }; }
    const r = dos ? 1.25 : 2.5, X = dos ? -2.45 : 0, Y = dos ? -0.55 : 0, uno = 1, A0 = -20 * R, e = 0.02;   // un retazo abarca un radián, sea cual sea la escala del dibujo
    if (s.ll) llanta('ll', X, Y, r);
    if (s.borde && !s.pega) out.push(M.linea('bo', arco(X, Y, r, 0, TAU, zs, 40), 't', { guion: [6, 6], g: 2.4 }));
    for (let i = 0; i < (s.pega || 0); i++) soga(`s${i}`, arco(X, Y, r, A0 + i * uno + (s.pega > 1 ? e : 0), A0 + (i + 1) * uno - (s.pega > 1 ? e : 0)), s.pega > 1 ? { g: 7 } : {});
    if (s.baja) soga('s0', recta([X + r * 1.02, -1.25, 1.5], [X + r * 1.02, 1.25, 1.5])); for (let i = 0; i < (s.fila || 0); i++) { const j = i + (s.fila === 5 ? 1 : 0); soga(`s${j}`, recta([-1.25, -r - 0.45 - i * 0.24, 0.05], [1.25, -r - 0.45 - i * 0.24, 0.05])); }
    if (s.ra) { radio('ra', X, Y, r, 200 * R); out.push(l('rat', pto(X, Y, r * 0.55, 200 * R), [{ t: s.ra, c: 'o' }], { tam: 18, dy: -14 })); }
    if (s.lados) { radio('l0', X, Y, r, A0); radio('l1', X, Y, r, A0 + uno); } if (s.sec) sector('se', X, Y, r * (dos ? 1 : 0.72), A0, A0 + uno); if (s.at) out.push(l('at', pto(X, Y, r * 0.5, A0 + uno / 2), [{ t: s.at, c: 'f' }], { tam: dos ? 16 : 20 })); if (s.rs) out.push(l('rs', pto(X, Y, r * 1.02, A0 + uno / 2), [{ t: s.rs, c: 'i' }], { tam: 18, dx: 8, ancla: 'izq' }));
    // El palito va derecho de un punto del borde a otro: abarca 60°.
    for (let i = 0; i < (s.palos || 0); i++) out.push(M.vara(`p${i}`, pto(X, Y, r, A0 + i * 60 * R, zs + 0.06), pto(X, Y, r, A0 + (i + 1) * 60 * R, zs + 0.06), 0.09, 't')); if (s.palo) out.push(M.vara('p0', [-1.25, -r - 0.3, 0.6], [1.25, -r - 0.3, 0.6], 0.09, 't'));
    if (s.tri) { radio('t0', X, Y, r, A0); radio('t1', X, Y, r, A0 + 60 * R); if (!s.sec) sector('se', X, Y, r * 0.42, A0, A0 + 60 * R, { a: 0.3 }); } if (s.at60) out.push(l('a6', pto(X, Y, r * (s.sec ? 0.86 : 0.36), A0 + (s.sec ? 60 : 30) * R), [{ t: s.at60, c: s.sec ? 't' : 'f' }], { tam: 18, dy: s.sec ? -14 : 0 }));
    if (s.q2 || s.pt) { const a = pto(X, Y, r, A0 + 1), z = pto(X, Y, r, A0 + 60 * R, zs + 0.06); out.push(M.punto('q1', a, 'i', { r: 6 }), M.punto('q2', z, 't', { r: 6 })); if (s.q2) out.push(l('qt', a, '¿cuál llega más lejos?', { tam: 17, dy: -30 })); else out.push(l('qs', a, [{ t: 'soga', c: 'i' }], { tam: 17, ancla: 'izq', dx: 12, dy: 6 }), l('qp', z, 'palito', { tam: 17, dy: -18, dx: -14 })); }
    if (s.hu) out.push(M.linea('hu', arco(X, Y, r, A0 + 1, A0 + 60 * R, zs, 4), 'h', { g: 6 }));
    if (s.diam) { radio('d0', X, Y, r, 0, { g: 4 }); radio('d1', X, Y, r, Math.PI, { g: 4 }); out.push(l('d0t', pto(X, Y, r / 2, 0), [{ t: 'radio', c: 'o' }], { tam: 16, dy: -12 }), l('d1t', pto(X, Y, r / 2, Math.PI), [{ t: 'radio', c: 'o' }], { tam: 16, dy: -12 })); }
    if (s.hueco) { sector('hq', X, Y, r, A0 + 6, A0 + TAU); radio('h0', X, Y, r, A0 + 6, { g: 2.4 }); radio('h1', X, Y, r, A0 + TAU, { g: 2.4 }); out.push(l('hqt', pto(X, Y, r, A0 + 6.14), [{ t: s.hueco, c: 'f' }], { tam: 20, dx: 12, dy: 10, ancla: 'der' })); }
    if (s.media) { sector('me', X, Y, r, 0, Math.PI); out.push(l('met', pto(X, Y, r * 0.5, Math.PI / 2), [{ t: 'π rad', c: 'f' }], { tam: 21 })); } if (s.uno) sector('un', X, Y, r, A0 + 5.5, A0 + 5.5 + R), out.push(l('unt', pto(X, Y, r * 0.7, A0 + 5.5), [{ t: '1°', c: 'f' }], { tam: 17, dy: 16 })); if (s.prueba) soga('pr', arco(X, Y, r * 1.14, A0 + 5.64, A0 + 6.64, zs + 0.3));
    if (s.cierra) out.push(M.linea('ci', arco(X, Y, r, A0 + 6, A0 + TAU, zs, 5), 'h', { g: 8, viene: [0, 0, 1] }), l('cit', pto(X, Y, r, A0 + 6.14), [{ t: '7 cm', c: 'h' }], { tam: 18, dy: 26, dx: 6 }));
    if (s.q) out.push(l('q', [X, Y, zs], [{ t: s.q, c: 'f' }], { tam: 30, dy: -14 }));
    if (dos) { const x = 1.35, y = 0.1, g = 2.5, a = -20 * R, an = 0.5 * (s.gp || 0); llanta('gr', x, y, g); radio('gra', x, y, g, 200 * R); out.push(l('grt', pto(x, y, g * 0.55, 200 * R), [{ t: '50 cm', c: 'o' }], { tam: 16, dy: -13 })); if (s.rec) soga('gs', recta([x, y, zs + 0.2], pto(x, y, g / 2, 200 * R, zs + 0.2))); else if (s.gp) soga('gs', arco(x, y, g, a, a + an)); if (s.gsec) sector('gse', x, y, g, a, a + an); if (s.gt) out.push(l('gt', pto(x, y, g * 0.6, a + an / 2), [{ t: s.gt, c: 'f' }], { tam: 17 })); if (s.gsec) { radio('g0', x, y, g, a, { g: 2.6 }); radio('g1', x, y, g, a + an, { g: 2.6 }); } }
    const caja = dos ? [4, 2.8, 1] : [s.cerca ? 2.2 : 2.85, s.fila ? 3.9 : 2.8, 1.4]; out.push(...M.cuaderno([0, dos ? -2.6 : s.fila ? -3.9 : -2.7, 0], s.c));
    return { cuerpos: out, caja, ancho: caja[0], alto: 1.2, vuelca: 0.62, dura: 1200, aire: 10 };
  },
}; })());
