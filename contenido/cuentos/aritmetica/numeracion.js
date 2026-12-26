/*
 * «Los tamales de Simón», puesto en escena (docs/holograma.md, «El cuento»). Las frases son del guion (numeracion.guion.js).
 * La mesa tiene las tres zonas de la etiqueta, en su orden: cajas a la izquierda, bolsas en medio y sueltos a la derecha.
 * Cada tamal es siempre el mismo: entra a su bolsa y su bolsa a su caja. Colores de la unidad: cifras naranja, base turquesa.
 */
(function (root, d) { if (typeof module === 'object' && module.exports) module.exports = d; else (root.CuentosDe = root.CuentosDe || {})['aritmetica.numeracion'] = d; })(typeof self !== 'undefined' ? self : this, (() => {
  const u5 = [{ t: 'cifras: 0, 1, 2, 3, 4', c: 'o' }];
  return {
  pasos: {
    nu01: [{ n: 0, b: 5, cj: 0, bo: 0, e: null, c: [], olla: 1 }, { n: 24 }], nu02: [{ olla: 0, n: 5 }, { bo: 1 }, { n: 25, bo: 0, cj: 1 }], nu03: [{ n: 0, cj: 0, e: ['', '', ''] }, { r: 1 }, { r: 2 }, { r: 3 }], nu04: [{}, { n: 59, e: ['?', '?', '?'], tt: '59 tamales' }],
    nu05: [{ tt: '', n: 8, e: null }, { bo: 1 }], nu06: [{}, { e: ['', '1', '3'] }], nu07: [{}, { n: 9, e: ['', '1', '4'] }], nu08: [{}, { n: 10 }, { bo: 2, e: ['', '2', '0'] }], nu09: [{}, { va: 1 }], nu10: [{ va: 0 }, { c: [[{ t: 'base 5', c: 'i' }, { t: '   ' }, ...u5]] }],
    nu11: [{ n: 59, bo: 0, e: ['?', '?', '?'], c: [] }, { bo: 11 }, {}], nu12: [{}], nu12b: [{ hl: 5 }], nu12c: [{ on: 2 }], nu12n: [{ hl: 5 }], nu13: [{}, { cj: 2, bo: 1 }, { sep: 1 }], nu14: [{}, { e: ['2', '?', '?'] }, { e: ['2', '1', '?'] }, { e: ['2', '1', '4'] }],
    nu15: [{ sep: 0, c: [[{ t: '1 caja: 5 × 5 = 25' }]] }, { c: ['2 cajas: 2 × 25 = 50'] }], nu16: [{}, { c: ['50 + 5 + 4 = 59'] }], nu17: [{ c: [] }, { c: [[{ t: '59 = ' }, { t: '214', c: 'o' }, { t: '(5)', c: 'i', sub: true }]] }],
    nu18: [{}, { diez: 1, e: null, c: ['base 10: 5 grupos de diez y 9 sueltos'] }], nu19: [{ diez: 0, cj: 0, bo: 11, e: ['?', '?', '?'], c: [] }, { c: [[{ t: '59 = 11 × ' }, { t: '5', c: 'i' }, { t: ' + ' }, { t: '4', c: 'o' }]] }],
    nu20: [{ cj: 2, bo: 1 }, { c: [[{ t: '59 = 11 × ' }, { t: '5', c: 'i' }, { t: ' + ' }, { t: '4', c: 'o' }], [{ t: '11 = 2 × ' }, { t: '5', c: 'i' }, { t: ' + ' }, { t: '1', c: 'o' }]] }, { c: [[{ t: '11 = 2 × ' }, { t: '5', c: 'i' }, { t: ' + ' }, { t: '1', c: 'o' }], [{ t: '2 = 0 × ' }, { t: '5', c: 'i' }, { t: ' + ' }, { t: '2', c: 'o' }]] }],
    nu21: [{ c: [[{ t: 'restos: ' }, { t: '4, 1, 2', c: 'o' }]] }, { e: ['2', '1', '4'], on: 2 }], nu22: [{ on: -1, b: 6, cj: 0, bo: 0, e: null, c: [], tt: '59 tamales' }, { c: [[{ t: 'ahora de 6 en 6', c: 'i' }]] }], nu23: [{ tt: '', e: ['?', '?', '?'] }], nu23b: [{ bo: 9 }], nu23c: [{ bo: 3 }],
    nu24: [{}, { bo: 9, c: [[{ t: '59 = 9 × ' }, { t: '6', c: 'i' }, { t: ' + ' }, { t: '5', c: 'o' }]] }, {}], nu25: [{ on: 2 }, { lugar: 1 }, { c: [[{ t: 'base 6', c: 'i' }, { t: '   ' }, { t: 'cifras: 0, 1, 2, 3, 4, 5', c: 'o' }]] }], nu26: [{ lugar: 0, on: -1, c: [] }, { cj: 1, bo: 3 }, { c: [[{ t: '9 = 1 × ' }, { t: '6', c: 'i' }, { t: ' + ' }, { t: '3', c: 'o' }]] }, { e: ['1', '3', '5'] }],
    nu27: [{ c: ['36 + 18 + 5 = 59'] }, { c: [[{ t: '214', c: 'o' }, { t: '(5)', c: 'i', sub: true }, { t: ' = 59 = ' }, { t: '135', c: 'o' }, { t: '(6)', c: 'i', sub: true }]] }], nu28: [{ b: 5, cj: 0, bo: 0, e: null, c: [] }, { cj: 2, bo: 1, c: ['59 ÷ 5, 11 ÷ 5, 2 ÷ 5'] }], nu29: [{ e: ['2', '1', '4'], c: [] }, { c: [[{ t: 'cada cifra, menor que ' }, { t: '5', c: 'i' }]] }],
  },
  escena(s, M) {
    const { l, b } = M, out = [], B = s.b, k = (id, p) => out.push(M.vara(`t${id}`, [p[0] - 0.1, p[1], p[2] + 0.1], [p[0] + 0.1, p[1], p[2] + 0.1], 0.085, 't', { viene: [0, 0, 1.6], arco: 0.7 }));
    const BW = 0.72, BD = 0.6, BH = 0.44, dentro = j => [-0.22 + (j % 3) * 0.22, 0, Math.floor(j / 3) * 0.19];   // cómo se acomodan en su bolsa
    const bolsa = (id, x, y, z, tt, lleno = B, op) => { for (let j = 0; j < lleno; j++) { const d = dentro(j); out.push(M.vara(`t${tt + j}`, [x + d[0], y - 0.14, z + d[2] + 0.11], [x + d[0], y + 0.14, z + d[2] + 0.11], 0.085, 't', { viene: [0, 0, 1.6], arco: 0.7 })); } out.push(b(`b${id}`, x - BW / 2 + 0.03, y - BD / 2 + 0.05, z, x + BW / 2 - 0.03, y + BD / 2 - 0.05, z + BH, 'i', Object.assign({ vidrio: 0.32 }, op))); };
    let t = 0, id = 0; const X = { caja: -2.15, bolsa: 0.55, suelto: 2.45 }, todoB = !s.cj && s.bo > 3;
    for (let c = 0; c < s.cj; c++) { const y = 0.75 - c * 1.35, x0 = X.caja; for (let j = 0; j < B; j++, t += B) bolsa(id++, x0 + ((j % 3) - 1) * BW, y, 0.06 + Math.floor(j / 3) * (BH + 0.04), t); out.push(b(`k${c}`, x0 - 1.5 * BW - 0.08, y - BD / 2 - 0.06, 0, x0 + 1.5 * BW + 0.08, y + BD / 2 + 0.06, 2 * BH + 0.2, 't', { vidrio: 0.2 })); }
    for (let i = 0; i < s.bo; i++, t += B) { const [x, y] = todoB ? [-2.75 + (i % 5) * 0.86, 1 - Math.floor(i / 5) * 0.86] : [X.bolsa + (i % 2) * 0.86 - (s.bo > 1 ? 0.43 : 0) - (s.sep ? 0 : 0), 0.7 - Math.floor(i / 2) * 0.86]; bolsa(id++, x, y, 0, t, B, s.hl && i < s.hl ? { vidrio: 0.75 } : {}); }
    const q = Math.max(0, s.n - t), ancho = q > 12; if (s.diez) { out.length = 0; for (let i = 0; i < 59; i++) { const g = Math.floor(i / 10), j = i % 10; k(i, i < 50 ? [-2.7 + g * 0.95 + (j % 2) * 0.3, -0.6 + Math.floor(j / 2) * 0.34, 0] : [2.35 + ((i - 50) % 3) * 0.32, -0.4 + Math.floor((i - 50) / 3) * 0.4, 0]); } for (let g = 0; g < 5; g++) out.push(b(`d${g}`, -2.92 + g * 0.95, -0.8, 0, -2.92 + g * 0.95 + 0.74, 0.96, 0.3, 'i', { vidrio: 0.3 })); }
    else for (let i = 0; i < q; i++) k(t + i, ancho ? [-2.7 + (i % 10) * 0.6, 1.1 - Math.floor(i / 10) * 0.42, 0] : q > 5 || !s.e && !s.bo ? [(todoB || s.bo || s.cj ? X.suelto : 0) + ((i % 3) - 1) * 0.36, 0.5 - Math.floor(i / 3) * 0.4, 0] : [X.suelto + ((i % 2) - 0.5) * 0.4, 0.6 - Math.floor(i / 2) * 0.42, 0]);
    if (s.lugar) out.push(M.vara('lug', [X.suelto + 0.1, -0.24, 0.1], [X.suelto + 0.3, -0.24, 0.1], 0.085, 't', { hueco: true, sinFilo: false, op: 0.9 }));
    if (s.olla) out.push({ k: 'ol', t: 'cil', p: [0, 0.9, 0, 0.95, 0.95, 0.9], c: 't' }, { k: 'ob', t: 'cil', p: [0, 0.9, 0.9, 1.02, 1.02, 0.08], c: 't' });
    out.push(b('mesa', -3.35, -1.9, -0.14, 3.35, 1.6, 0, 't', { sinFilo: true }));
    // La etiqueta: tres casillas al borde, cada una debajo de su zona.
    if (s.e) [-2.15, 0.55, 2.45].forEach((x, i) => { out.push(b(`e${i}`, x - 0.62, -1.85, 0, x + 0.62, -1.15, 0.1, s.on === i ? 'o' : 't', { g: 1.6 }), l(`en${i}`, [x, -1.5, 0.12], [{ t: s.e[i], c: 'o' }], { tam: 26 })); if (s.r === undefined || s.r > i) out.push(l(`er${i}`, [x, -1.9, 0], ['cajas', 'bolsas', 'sueltos'][i], { tam: 15, dy: 16 })); });
    if (s.va) out.push(M.flecha('v1', [1.95, -1.5, 0.2], [1.3, -1.5, 0.2], 'i', { g: 0.13 }), M.flecha('v2', [-0.2, -1.5, 0.2], [-1.35, -1.5, 0.2], 'i', { g: 0.13 }), l('vt', [0, -1.9, 0], [{ t: `${B} iguales → 1 a la izquierda`, c: 'i' }], { tam: 16, dy: 44 }));
    if (s.tt) out.push(l('tt', [0, 1.6, 1.25], s.tt, { tam: 22 })); out.push(...M.cuaderno([0, -1.9, 0], s.c).map((x, i) => Object.assign(x, { dy: (s.e ? 42 : 24) + i * 24 })));
    return { cuerpos: out, caja: [3.4, 2, 1.5], ancho: 3.3, alto: 1.4, vuelca: 0.5, dura: 1200, aire: 10 };
  },
}; })());
