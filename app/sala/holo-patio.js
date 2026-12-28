/*
 * El patio (docs/holograma.md, «Taller del patio»): los objetos del día de colegio. La repisa con la campana, las pastillas, las
 * combis y el altavoz; la cinta de la radio; el tubo de arena del día, el reloj de pared con el celular, el pastillero de la
 * semana, el calendario y la lista en su tablilla; el bote y el montacargas, la pizarra de los votos, el biohuerto con su malla,
 * la boletería, el tablero con dominós y el río con la casa y la chacra; la reja, la hoja con plumón, el alambre, el corcho, la
 * huerta y el adorno; las piezas sobre la mesa, la lámina con su chinche, el espejo, la foto, la moneda y la caja que se vuelca.
 * Va después de holo-plano.js: los rótulos y su sitio los pone él, y aquí se arma lo demás con los mismos trazos de la figura.
 *
 *   Holo.patio.de(q)   cómo se mira la figura y con qué se arma, según su pieza y su escena
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { patio: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : /card/.test(c || '') ? 'papel' : null), color = c => (c && c !== 't' && c !== 'papel' ? c : undefined);
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], caja = b => cuadro(...b), rect = p => p.t === 'trazo' && p.L.length === 1 && !!p.L[0].rect, bordes = p => { const l = p.L[0].pts; return [l[0][0], l[0][1], l[2][0], l[2][1]]; };
  const puntas = p => p.L[0].pts, recta2 = p => p.t === 'trazo' && p.L.length === 1 && puntas(p).length === 2 && !p.L[0].cerrada, cerrado = p => p.t === 'trazo' && !p.L[0].rect && p.L[0].cerrada, ancho = b => b[2] - b[0], alto = b => b[3] - b[1], medio = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const disco = (T, k, x, y, r, a, b, m, o) => T.placa(k, T.circulo(x, y, r, r, 30), a, b, m, o), aro = (T, k, x, y, r, c, o) => { const l = T.circulo(x, y, r, r, 40); return T.hilo(k, [...l, l[0]], c || 't', o); };
  const borde = (T, k, pts, c, o) => T.hilo(k, [...pts, pts[0]], c || 't', { g: 3, ...o }), mete = ([x0, y0, x1, y1], d) => [x0 + d, y0 + d, x1 - d, y1 - d];
  const marco = (T, k, [x0, y0, x1, y1], w, a, b, m, o) => [[x0 - w, y0 - w, x1 + w, y0], [x0 - w, y1, x1 + w, y1 + w], [x0 - w, y0, x0, y1], [x1, y0, x1 + w, y1]].map((c, i) => T.placa(`${k}${i}`, caja(c), a, b, m, { sinFilo: true, ...o }));
  const cuerpo = (m, c, o) => (c ? { c, m: undefined, ...o } : { m, ...o });

  // ---------- la repisa del tiempo y la cinta de la radio ----------
  // Cada suceso está parado en la repisa, encima de su raya. El objeto lleva el color de su fila.
  const COSA = {
    campana: (T, k, x, y, s, c) => { const u = s * T.U, p = T.F(x, y + 7.5 * s, 0); return [T.O.torno(k, ...p, [[9.5 * u, 0], [8 * u, 2 * u], [7 * u, 6 * u], [6.2 * u, 11 * u], [4 * u, 14.4 * u], [0, 15.6 * u]], undefined, cuerpo(null, c, { atras: 2 })), T.M.esfera(`${k}b`, T.F(x, y + 8.6 * s, 0.06), 2 * u, undefined, { m: 'hierro', atras: 3 }), T.M.esfera(`${k}a`, T.F(x, y - 9 * s, 0), 1.9 * u, undefined, { m: 'hierro', atras: 1 })]; },
    pastilla: (T, k, x, y, s, c) => { const u = s * T.U, a = T.F(x - 4.6 * s, y + 0.5, 0), b = T.F(x, y + 0.5, 0), d = T.F(x + 4.6 * s, y + 0.5, 0); return [T.M.vara(k, a, b, 4.6 * u, c, { atras: 3 }), T.M.vara(`${k}b`, b, d, 4.5 * u, undefined, { m: 'leche', atras: 3 }), T.vara(`${k}r`, [x, y + 0.5 - 4.4 * s], [x, y + 0.5 + 4.4 * s], 0.03, 't', 'hierro', 4.3 * u * 0.5, { atras: 2 })]; },
    combi: (T, k, x, y, s, c) => { const X = v => x + v * s, Y = v => y + v * s, h = 5 * s * T.U; return [T.placa(k, [[X(-10), Y(-5)], [X(-8.5), Y(-6.6)], [X(7), Y(-6.6)], [X(10), Y(-0.6)], [X(10), Y(5)], [X(-10), Y(5)]], -h, h, undefined, { c, atras: 4 }), ...[[-8.4, -4], [-3.4, 1], [2, 6.4]].map(([a, b], i) => T.placa(`${k}v${i}`, [[X(a), Y(-4.8)], [X(b), Y(-4.8)], [X(i === 2 ? b + 1.6 : b), Y(-0.6)], [X(a), Y(-0.6)]], h, h + 0.01, 'noche', { atras: 3, sinFilo: true })), ...[-5.5, 5.5].flatMap((v, i) => [disco(T, `${k}r${i}`, X(v), Y(5.6), 2.8 * s, h - 0.06, h + 0.05, 'carbon', { atras: 2 }), disco(T, `${k}t${i}`, X(v), Y(5.6), 1.1 * s, h + 0.05, h + 0.06, 'acero', { atras: 1, sinFilo: true })])]; },
    altavoz: (T, k, x, y, s, c) => { const X = v => x + v * s, Y = v => y + v * s, arco = (cx, r, a) => Array.from({ length: 9 }, (_, i) => { const t = -a + 2 * a * i / 8; return [X(cx + r * Math.cos(t)), Y(r * Math.sin(t))]; }); return [T.placa(k, [[X(-4), Y(-3)], [X(2), Y(-8)], [X(2), Y(8)], [X(-4), Y(3)]], -0.18 * s, 0.18 * s, undefined, { c, atras: 4 }), T.placa(`${k}c`, cuadro(X(-9), Y(-3), X(-4), Y(3)), -0.12 * s, 0.12 * s, 'hierro', { atras: 5 }), T.vara(`${k}m`, [X(-6.4), Y(3)], [X(-6.4), Y(9)], 0.05, 't', 'hierro', 0, { atras: 6 }), T.hilo(`${k}o`, arco(1, 5.6, 0.8), c || 't', { g: 2, h: 0.1, atras: 2 }), T.hilo(`${k}p`, arco(1, 9.4, 0.82), c || 't', { g: 2, h: 0.1, atras: 2 })]; },
    luz: (T, k, x, y, s) => T.O.foco(k, T.F(x, y + 9 * s, 0), 18 * s * T.U, { prende: 1 }),
    gota: (T, k, x, y, s, c) => { const u = s * T.U; return [T.O.torno(k, ...T.F(x, y + 9 * s, 0), [[0, 0], [4 * u, 1.4 * u], [5.6 * u, 5 * u], [4.4 * u, 9 * u], [1.6 * u, 14.6 * u], [0, 18 * u]], undefined, cuerpo('agua', c, { atras: 3 }))]; },
    radio: (T, k, x, y, s, c) => { const X = v => x + v * s, Y = v => y + v * s; return [T.placa(k, cuadro(X(-10), Y(-5), X(10), Y(8)), -0.26, 0.26, undefined, { c, atras: 5 }), disco(T, `${k}p`, X(-4.5), Y(1.5), 4.3 * s, 0.26, 0.29, 'noche', { atras: 4 }), ...[3, 1.7].map((r, i) => aro(T, `${k}q${i}`, X(-4.5), Y(1.5), r * s, 't', { m: 'acero', g: 1.5, h: 0.3, atras: 3 })), T.placa(`${k}d`, cuadro(X(1.6), Y(-2.6), X(8.4), Y(0.6)), 0.26, 0.29, 'leche', { atras: 4 }), T.vara(`${k}g`, [X(4), Y(-2.4)], [X(4), Y(0.4)], 0.03, 't', 'teja', 0.3, { atras: 3 }), ...[3, 7].map((v, i) => disco(T, `${k}b${i}`, X(v), Y(4.4), 1.5 * s, 0.26, 0.36, 'bronce', { atras: 3 })), T.M.vara(`${k}a`, T.F(X(5), Y(-5), -0.1), T.F(X(9.4), Y(-11), -0.1), 0.045, undefined, { m: 'acero', atras: 6 })]; },
    marca: (T, k, x, y, s, c) => [T.M.esfera(k, T.F(x, y + 3 * s, 0), 5 * s * T.U, c, { atras: 3 })],
  };
  const ETAPA = ['leche', 'piedra', 'hierro', 'carbon', 'papel'], TONO = [0.06, 0.22, 0.4, 0.58, 0.14], tono = ro => { let j = 0; TONO.forEach((t, i) => { if (Math.abs(t - ro) < Math.abs(TONO[j] - ro)) j = i; }); return j; };
  // Lo que suena en cada tramo: la nota, el megáfono y el periódico, en la cinta y en su leyenda.
  const SUENA = [[/m[úu]sica/i, (T, k, x, y, s, h, m) => [T.M.globo(`${k}c`, T.F(x - 2.4 * s, y + 4 * s, h), T.F(x - 0.6 * s, y + 3.4 * s, h), 0.075 * s, 0.075 * s, undefined, { m, atras: 1 }), T.vara(`${k}v`, [x + 1 * s, y + 3.4 * s], [x + 1 * s, y - 5.4 * s], 0.03, 't', m, h, { atras: 1 }), T.placa(`${k}b`, [[x + 0.8 * s, y - 6 * s], [x + 5 * s, y - 3.6 * s], [x + 5 * s, y - 1.4 * s], [x + 0.8 * s, y - 3.4 * s]], h - 0.02, h + 0.03, m, { atras: 1 })]],
    [/aviso/i, (T, k, x, y, s, h, m) => [T.placa(`${k}c`, [[x - 2 * s, y - 1.6 * s], [x + 4 * s, y - 5 * s], [x + 4 * s, y + 5 * s], [x - 2 * s, y + 1.6 * s]], h - 0.02, h + 0.04, m, { atras: 1 }), T.placa(`${k}b`, cuadro(x - 4.6 * s, y - 1.6 * s, x - 2 * s, y + 1.6 * s), h - 0.02, h + 0.04, m, { atras: 1 })]],
    [/noticia/i, (T, k, x, y, s, h, m) => [T.placa(`${k}c`, cuadro(x - 4.4 * s, y - 5 * s, x + 4.4 * s, y + 5 * s), h - 0.02, h + 0.02, m, { atras: 2 }), ...[-3, 0, 3].map((v, i) => T.hilo(`${k}l${i}`, [[x - 3 * s, y + v * s], [x + 3 * s, y + v * s]], 't', { m: m === 'leche' ? 'noche' : 'leche', g: i ? 1.2 : 2.2, h: h + 0.025, atras: 1 }))]]];
  const suena = (T, k, nombre, x, y, s, h, j) => { const f = SUENA.find(z => z[0].test(nombre || '')); return f ? f[1](T, k, x, y, s, h, j > 1 ? 'leche' : 'noche') : []; };
  const repisa = T => {
    const lineas = T.suelto.filter(p => recta2(p) && Math.abs(puntas(p)[0][1] - puntas(p)[1][1]) < 0.1 && p.w === 1.5 && p.so < 0.7), out = []; T.quita = T.quita || new Set();
    lineas.forEach((p, i) => { T.quita.add(p); const [[a, y], [b]] = puntas(p); out.push([`la repisa ${i + 1}`, [T.placa(`re${i}`, cuadro(a, y, b, y + 3.8), -0.3, 0.3, 'madera', { atras: 12 }), ...[a + 14, b - 14].map((x, j) => T.placa(`re${i}p${j}`, [[x - 3, y + 3.8], [x + 3, y + 3.8], [x + 3, y + 6], [x - 3, y + 8]], -0.3, -0.16, 'hierro', { atras: 14 }))]]); });
    return out;
  };
  const sucesos = q => {
    const objetos = {}; for (const [n, f] of Object.entries(COSA)) objetos[n] = T => {
      const U = [], g = T.grupo; let act = null; g.forEach(p => { const b = p.t === 'circulo' ? [p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r] : T.caja(p.L.flatMap(s => s.pts)); const c = tinta(p.relleno) || tinta(p.raya); const n0 = n === 'altavoz' ? cerrado(p) : n === 'campana' ? cerrado(p) : n === 'luz' || n === 'marca' ? p.t === 'circulo' && !!p.relleno : n === 'combi' || n === 'pastilla' ? rect(p) && !!p.raya : n === 'radio' ? rect(p) : cerrado(p); if (n0) U.push(act = { b, c, p }); void act; });
      return U.flatMap(({ b, c, p }, i) => { const k = T.clave(p, n.slice(0, 2)), w = ancho(b), [x] = medio(b), s = n === 'campana' ? w / 19 : n === 'pastilla' ? w / 18 : n === 'combi' || n === 'radio' ? w / 20 : n === 'altavoz' ? w / 11 : n === 'luz' ? w / 11 : n === 'gota' ? w / 11 : w / 10, y = n === 'campana' ? b[3] - 7.5 * s : n === 'combi' ? b[1] + 6 * s : n === 'radio' ? b[1] + 5 * s : n === 'luz' ? (b[1] + b[3]) / 2 + 1.5 * s : (b[1] + b[3]) / 2; return f(T, k, n === 'altavoz' ? b[0] + 9 * s : x, y, s, color(c)); });
    };
    // La cinta de un ciclo: un tramo por lo que suena, del mismo tono que su cuadro de la leyenda.
    objetos.ciclo = T => { const r = T.grupo.filter(rect), e = T.d.etapas || [], B = T.caja(r.flatMap(puntas)), y = (B[1] + B[3]) / 2, out = [T.placa('ci', cuadro(B[0] - 7, B[1] - 3, B[2] + 7, B[3] + 3), -0.3, -0.02, 'madera', { atras: 14 })]; r.forEach((p, i) => { const b = bordes(p), j = tono(p.ro), k = `c${i}-`; out.push(T.placa(k, caja(b), 0, 0.12, ETAPA[j], { atras: 10 }), ...suena(T, k, e[i % Math.max(1, e.length)] && e[i % e.length].t, (b[0] + b[2]) / 2, y, Math.min(1.25, ancho(b) / 13), 0.16, j)); }); T.grupo.filter(recta2).forEach((p, i) => out.push(T.vara(`ce${i}`, ...puntas(p), 0.05, 't', 'acero', 0.16, { atras: 6 }))); return out; };
    const suelto = (p, T) => {
      const c = tinta(p.raya);
      if (p.t === 'circulo') return [aro(T, T.clave(p, 'ju'), p.x, p.y, p.r, c, { ...(color(c) ? null : { m: 'noche' }), g: 3.4, h: 0.4, atras: -2 })];
      if (rect(p) && ancho(bordes(p)) < 13) { const b = bordes(p), j = tono(p.ro), e = (T.d.etapas || [])[(T.leyenda = (T.leyenda || 0) + 1) - 1]; return [T.placa(T.clave(p, 'le'), caja([b[0] - 2, b[1] - 1, b[2] - 1, b[3] + 1]), 0, 0.12, ETAPA[j], { atras: 4 }), ...suena(T, T.clave(p, 'li'), e && e.t, medio(b)[0] - 1.5, medio(b)[1], 0.8, 0.14, j)]; }
      if (recta2(p)) { const [a, b] = puntas(p); if (c === 'i' && p.w === 5) return [T.placa(T.clave(p, 'in'), cuadro(a[0] - 2, a[1] + 0.2, b[0] + 2, a[1] + 3.6), 0.3, 0.34, undefined, { c: 'i', atras: 4, sinFilo: true })]; if (p.w === 2 && Math.abs(a[0] - b[0]) < 0.1 && Math.abs(b[1] - a[1]) < 11) return [T.placa(T.clave(p, 'ra'), cuadro(a[0] - 1.1, a[1] + 4.6, a[0] + 1.1, b[1] + 1.4), 0.3, 0.38, 'noche', { ...(color(c) ? { c } : null), atras: 3, sinFilo: true })]; }
      return null;
    };
    return { pie: true, vuelca: 0.16, h: 0.16, objetos, antes: T => (T.d.escena === 'ciclo' ? [] : repisa(T)), suelto };
  };

  // ---------- el día, el reloj, la semana, el mes y los años ----------
  const jornada = T => {
    const out = [], r = T.grupo.filter(rect), F = T.F, U = T.U, base = bordes(r[0]), y = (base[1] + base[3]) / 2, R = 11.6 * U, H = 0;
    // El tubo de vidrio acostado: la arena naranja es lo que pasó y la turquesa, lo que falta. Sin hora, está vacío.
    out.push(T.placa('ba', cuadro(base[0] - 10, base[3] + 0.6, base[2] + 10, base[3] + 4.4), -0.4, 0.34, 'madera', { atras: 14 }));
    if (r.length < 2) out.push(T.M.vara('tu', F(base[0] + 6, y, H), F(base[2] - 6, y, H), R, undefined, { m: 'vidrio', atras: 9 }), T.vara('br', [base[0] + 10, base[1] + 5], [base[2] - 10, base[1] + 5], 0.035, 't', 'leche', R * 0.8, { atras: 8 }));
    r.slice(1).forEach((p, i) => { const b = bordes(p), k = `ar${tinta(p.relleno)}`; if (ancho(b) < 1) return; out.push(T.placa(k, cuadro(b[0], b[1] + 1.4, b[2], b[3] - 0.6), -R, R * 0.7, undefined, { c: tinta(p.relleno), atras: 9 - i }), T.placa(`${k}b`, cuadro(b[0], b[1] + 1.4, b[2], b[1] + 5), R * 0.7, R * 0.72, 'leche', { op: 0.55, sinFilo: true, atras: 7 })); });
    for (const x of [base[0] - 3, base[2] + 3]) out.push(T.placa(`ta${x < 100 ? 0 : 1}`, cuadro(x - 4, base[1] - 2, x + 4, base[3] + 0.6), -0.42, 0.44, 'bronce', { atras: 6 }));
    T.grupo.filter(p => !rect(p)).forEach(p => { if (recta2(p) && p.w === 1) { const [a, b] = puntas(p); return out.push(T.hilo(T.clave(p, 'es'), [[a[0], a[1] + 5], [b[0], b[1] + 3]], 't', { g: p.so < 0.9 ? 1.2 : 2, h: 0.35, atras: 4 })); } if (recta2(p) && p.w === 3) { const [a, b] = puntas(p), c = color(tinta(p.raya)); return out.push(T.vara(T.clave(p, 'ho'), a, b, 0.055, c || 't', 'noche', 0.5, { atras: 1 })); } if (cerrado(p)) return out.push(T.placa(T.clave(p, 'pu'), puntas(p), 0.44, 0.56, 'noche', { c: color(tinta(p.relleno)), atras: 1 })); out.push(...T.trazo(p)); });
    return out;
  };
  const reloj = T => {
    const out = [], g = T.grupo; let n = -1, cx = 0, cy = 0, R = 0, ncel = 0;
    const aguja = (k, a, b, w, h, c) => { const L = T.largo(a, b) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, p = (l, d) => [a[0] + ux * l - uy * d, a[1] + uy * l + ux * d]; return T.placa(k, [p(-9, w * 0.5), p(-9, -w * 0.5), p(L * 0.7, -w), p(L, -0.6), p(L, 0.6), p(L * 0.7, w)], h, h + 0.06, 'noche', { c, atras: 2 }); };
    g.forEach((p, i) => {
      const c = color(tinta(p.raya));
      if (p.t === 'circulo') {
        if (p.r > 40 && tinta(p.relleno) === 't') { n++; cx = p.x; cy = p.y; R = p.r - 5; return out.push(disco(T, `ma${n}`, cx, cy, R + 6, -0.42, 0.06, 'madera', { atras: 14 }), aro(T, `mb${n}`, cx, cy, R + 3, 't', { m: 'bronce', g: 3, h: 0.08, atras: 12 })); }
        if (p.r > 40) return out.push(disco(T, `ca${n}`, cx, cy, R, 0.06, 0.09, 'leche', { atras: 12 }));
        if (p.r === 4) return out.push(T.M.esfera(`ce${n}`, T.F(cx, cy, 0.34), 0.13, undefined, { m: 'bronce', atras: 0 }));
        return out.push(...T.trazo(p));
      }
      if (rect(p)) { const b = bordes(p); return out.push(ncel++ ? T.placa('cp', caja(b), 0.12, 0.14, 'leche', { atras: 6 }) : T.placa('cc', [[b[0] + 5, b[1]], [b[2] - 5, b[1]], [b[2], b[1] + 5], [b[2], b[3] - 5], [b[2] - 5, b[3]], [b[0] + 5, b[3]], [b[0], b[3] - 5], [b[0], b[1] + 5]], -0.14, 0.12, 'noche', { atras: 8 })); }
      if (cerrado(p)) return out.push(T.placa(`an${n}`, puntas(p), 0.09, 0.13, undefined, { c: 'h', op: 0.45, atras: 9 }), T.hilo(`ao${n}`, puntas(p).slice(1), 'h', { g: 3, h: 0.14, atras: 8 }));
      if (recta2(p)) {
        const [a, b] = puntas(p); if (p.guion) return out.push(T.hilo(`fa${n}`, [a, b], 'i', { g: 4, guion: [5, 5], h: 0.15, op: 0.8, atras: 6 }));
        if (p.w === 6) return out.push(aguja(`ho${n}`, a, b, 4.2, 0.16, c)); if (p.w === 3) return out.push(aguja(`mi${n}`, a, b, 2.6, 0.24, c));
        if (p.w === 2) return out.push(T.vara('cl', a, b, 0.03, 't', 'acero', 0.13, { atras: 5 }));
        return out.push(T.hilo(T.clave(p, 'mi'), [a, b], 't', { m: 'noche', g: p.so < 0.9 ? 1.2 : 2.6, op: p.so < 0.9 ? 0.6 : 1, h: 0.1, atras: 10 }));
      }
      out.push(...T.trazo(p));
    });
    return out;
  };
  // El pastillero de la semana: siete tapas, una por día. La del día que se cuenta lleva su color.
  const agenda = T => {
    const r = T.grupo.filter(rect), B = T.caja(r.flatMap(puntas)), out = [T.placa('pa', cuadro(B[0] - 3, B[1] - 3, B[2] + 3, B[3] + 3), -0.3, 0.02, 'plastico', { atras: 12 })];
    r.forEach((p, i) => { const b = bordes(p), c = color(tinta(p.raya)); out.push(T.placa(`ta${i}`, caja(mete(b, 0.6)), 0.02, 0.16, 'leche', { c, atras: 8 }), T.placa(`tb${i}`, caja(mete(b, 3.6)), 0.16, 0.18, c ? 'papel' : 'cartulina', { atras: 7, sinFilo: true })); });
    T.grupo.filter(p => !rect(p)).forEach(p => { if (cerrado(p)) return out.push(T.placa(T.clave(p, 'pu'), puntas(p), 0.18, 0.26, undefined, { c: color(tinta(p.relleno)) || 'i', atras: 1 })); const l = puntas(p); l.slice(1).forEach((z, j) => out.push(T.vara(`sa${j}`, l[j], z, 0.05, color(tinta(p.raya)) || 't', 'noche', 0.2, { atras: 2 }))); });
    return out;
  };
  const calendario = T => {
    const r = T.grupo.filter(rect), b = bordes(r[0]), yc = b[1] + 24, out = [T.placa('co', cuadro(b[0] - 3, b[1] - 5, b[2] + 3, b[3] + 3), -0.3, -0.06, 'carton', { atras: 16 }), T.placa('ho', caja(b), -0.06, 0.02, 'leche', { atras: 14 }), T.placa('he', cuadro(b[0], b[1], b[2], yc - 1), 0.02, 0.05, 'cartulina', { atras: 13 })];
    for (let i = 0; i < 15; i++) { const x = b[0] + 14 + (ancho(b) - 28) * i / 14; out.push(T.M.vara(`es${i}`, T.F(x, b[1] + 4, 0.05), T.F(x, b[1] - 5, 0.05), 0.045, undefined, { m: 'hierro', atras: 6 })); }
    for (let f = 1; f < 6; f++) out.push(T.hilo(`fi${f}`, [[b[0] + 5, b[1] + 48 + 27 * f], [b[2] - 5, b[1] + 48 + 27 * f]], 't', { m: 'piedra', g: 1, op: 0.6, h: 0.03, atras: 12 }));
    r.slice(1).forEach((p, i) => { const c = color(tinta(p.raya)), z = bordes(p), k = T.clave(p, 'di'), o = [[z[0] + 5, z[1]], [z[2] - 5, z[1]], [z[2], z[1] + 5], [z[2], z[3] - 5], [z[2] - 5, z[3]], [z[0] + 5, z[3]], [z[0], z[3] - 5], [z[0], z[1] + 5]]; out.push(T.placa(k, o, 0.03, 0.05, 'papel', { atras: 8, sinFilo: true }), borde(T, `${k}b`, o, c, { g: 4.5, h: 0.07, atras: 6 })); });
    return out;
  };
  // La lista de años, en una tablilla con su gancho.
  const anios = T => {
    const B = T.B, x0 = B[0] + 6, x1 = B[2] - 6, y0 = B[1] - 6, y1 = B[3] + 3, xm = (x0 + x1) / 2, out = [T.placa('ga', cuadro(xm - 20, y0 - 5, xm + 20, y0 + 2.4), -0.1, 0.12, 'acero', { atras: 10 }), T.placa('ta', cuadro(x0, y0, x1, y1), -0.28, -0.08, 'madera', { atras: 18 }), T.placa('ho', cuadro(x0 + 4, y0 + 3, x1 - 4, y1 - 3), -0.08, -0.03, 'leche', { atras: 16 })]; let k = 0;
    T.grupo.forEach(p => { if (rect(p)) { const b = bordes(p); return out.push(T.placa(`fi${k++}`, cuadro(Math.max(x0 + 6, b[0]), b[1], Math.min(x1 - 6, b[2]), b[3]), -0.03, 0.01, undefined, { c: color(tinta(p.relleno)), op: 0.35, sinFilo: true, atras: 12 })); } if (recta2(p)) { const [a, b] = puntas(p); return out.push(T.hilo('li', [[Math.max(x0 + 7, a[0]), a[1]], [Math.min(x1 - 7, b[0]), b[1]]], 't', { g: 2.4, h: -0.01, atras: 11 })); } out.push(...T.trazo(p)); });
    return out;
  };

  // ---------- máximos y mínimos ----------
  const persona = (T, k, x, y, t, c, h = 0) => { const u = t * T.U; return [T.O.torno(k, ...T.F(x, y, h), [[0.24 * u, 0], [0.27 * u, 0.16 * u], [0.2 * u, 0.4 * u], [0.07 * u, 0.46 * u]], undefined, cuerpo('tela', c, { atras: 3 })), T.M.esfera(`${k}c`, T.F(x, y - t * 0.62, h), 0.2 * u, undefined, { m: 'piel', atras: 2 })]; };
  const costal = (T, k, x, y, t, c, h = 0) => { const w = t * 0.35, d = w * T.U * 0.7; return [T.placa(k, [[x - w * 0.94, y], [x + w * 0.94, y], [x + w, y - t * 0.18], [x + w * 0.86, y - t * 0.6], [x + w * 0.4, y - t * 0.72], [x - w * 0.4, y - t * 0.72], [x - w * 0.86, y - t * 0.6], [x - w, y - t * 0.18]], h - d, h + d, 'papel', { c, atras: 4 }), ...(t > 15 ? [T.placa(`${k}e`, cuadro(x - w * 0.72, y - t * 0.46, x + w * 0.72, y - t * 0.2), h + d, h + d + 0.01, c ? 'papel' : 'piedra', { atras: 3, sinFilo: true })] : []), T.vara(`${k}n`, [x - w * 0.36, y - t * 0.75], [x + w * 0.36, y - t * 0.75], 0.045, 't', 'papel', h, { atras: 4 })]; };
  const viajes = T => {
    const d = T.d, out = [], g = T.grupo, bote = !['montacargas', 'combi', 'bus'].includes(d.vehiculo), bolsa = d.cosa === 'bolsa'; let nv = 0, ns = 0;
    // Si todavía no sube nada, los sacos que esperan se ven a buen tamaño, uno al lado del otro.
    const sacos = bolsa ? g.filter((p, i) => cerrado(p) && i && !rect(p) && p.relleno && ancho(T.caja(puntas(p))) < 10) : [], muelle = g.find(p => recta2(p) && p.w === 3), holgados = muelle && sacos.length > 1 && sacos.length < 13 && !g.some(p => rect(p) && ancho(bordes(p)) > 60) && T.caja(puntas(muelle));
    for (let i = 0; i < g.length; i++) {
      const p = g[i], c = color(tinta(p.relleno)), k = T.clave(p, 'vi');
      if (recta2(p) && p.w === 3) { const [a, b] = puntas(p); out.push(T.placa('mu', cuadro(a[0], a[1] - 1, b[0], b[1] + 5), -0.6, 0.6, bote ? 'tabla' : 'losa', { atras: 14 })); continue; }
      if (cerrado(p) && p.raya && puntas(p).length === 4 && ancho(T.caja(puntas(p))) > 60) { const b = T.caja(puntas(p)); nv++; out.push(T.placa(`ag${nv}`, cuadro(b[0] - 1, b[3] - 1.4, b[2] + 1, b[3] + 5), -0.62, 0.62, 'agua', { atras: 12 }), T.placa(k, puntas(p), -0.4, 0.4, 'madera', { atras: 8 }), T.placa(`${k}f`, cuadro(b[0], b[1] - 1.2, b[2], b[1] + 1), 0.4, 0.46, 'tabla', { atras: 6 })); continue; }
      if (p.t === 'trazo' && p.w === 1 && !p.relleno && tinta(p.raya) === 'i') continue; // las olas: ya está el agua
      if (rect(p) && ancho(bordes(p)) > 60) { const b = bordes(p); nv++; if (d.vehiculo === 'montacargas') out.push(T.placa(`${k}p`, cuadro(b[0], b[3] - 2.4, b[2], b[3] + 0.6), -0.45, 0.45, 'hierro', { atras: 9 }), T.placa(`${k}t`, cuadro(b[0], b[1] - 0.8, b[2], b[1] + 1.4), -0.45, 0.45, 'hierro', { atras: 9 }), T.placa(`${k}f`, caja(mete(b, 1)), -0.45, -0.42, 'acero', { atras: 11, op: 0.7 }), ...[b[0] + 1, b[2] - 1].map((x, j) => T.vara(`${k}${j}`, [x, b[1]], [x, b[3]], 0.06, 't', 'acero', 0.42, { atras: 4 }))); else out.push(T.placa(k, caja(b), -0.4, 0.3, 'pared', { atras: 9 })); continue; }
      if (recta2(p) && d.vehiculo === 'montacargas' && Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) < 0.1) { out.push(T.vara(k, ...puntas(p), 0.045, 't', 'hierro', 0, { atras: 10 })); continue; }
      if (p.t === 'circulo' && !p.relleno) { out.push(aro(T, k, p.x, p.y, p.r, 't', { g: 2, guion: [3, 3], h: 0.3, op: 0.8, atras: 1 })); continue; }
      if (bolsa && cerrado(p)) { const b = T.caja(puntas(p)), t = ancho(b) / 0.68; if (holgados && sacos.includes(p)) { const x0 = holgados[0] + 70, x1 = holgados[2] - 14; out.push(...costal(T, k, x0 + (x1 - x0) * (ns++ + 0.5) / sacos.length, holgados[1] - 1, 26, c, 0)); i++; continue; } out.push(...costal(T, k, (b[0] + b[2]) / 2, b[3], t, c, 0)); i++; continue; }
      if (p.t === 'circulo' && !bolsa && g[i + 1] && cerrado(g[i + 1])) { const b = T.caja(puntas(g[i + 1])); out.push(...persona(T, k, p.x, b[3] + (bote && p.r > 2.7 && b[3] < g[0].y ? 0 : 0), p.r / 0.2, c, 0)); i++; continue; }
      if (rect(p)) { const b = bordes(p); out.push(T.placa(k, caja(b), -0.2, 0.2, 'carton', { c, atras: 4 })); continue; }
      out.push(...T.trazo(p));
    }
    return out;
  };
  // La pizarra acrílica de la elección, con sus palotes de plumón.
  const votos = T => { const g = T.grupo, b = bordes(g[0]), out = [T.placa('pi', caja(b), -0.16, 0, 'leche', { atras: 16 }), ...marco(T, 'pm', b, 3.4, -0.2, 0.06, 'acero', { atras: 14 }), T.placa('ba', cuadro(b[0] + 90, b[3] + 3.4, b[2] - 60, b[3] + 6.4), -0.1, 0.4, 'acero', { atras: 12 }), T.M.vara('pl', T.F(b[0] + 120, b[3] + 2, 0.26), T.F(b[0] + 150, b[3] + 2, 0.26), 0.07, undefined, { m: 'noche', atras: 8 }), T.M.vara('pt', T.F(b[0] + 152, b[3] + 2, 0.26), T.F(b[0] + 158, b[3] + 2, 0.26), 0.072, undefined, { m: 'teja', atras: 8 })]; g.slice(1).forEach(p => { const c = color(tinta(p.raya)); if (rect(p)) return out.push(T.placa(T.clave(p, 'va'), caja(bordes(p)), 0, 0.12, 'piedra', { c, atras: 6 })); if (recta2(p)) return out.push(T.hilo(T.clave(p, 'pa'), puntas(p), c || 't', { g: 3.4, h: 0.02, atras: 6 })); out.push(...T.trazo(p)); }); return out; };
  // El biohuerto: tierra, una mata en cada metro cuadrado, malla con sus postes y, si hay, la pared del colegio.
  const cerco = T => {
    const g = T.grupo, suelo = g.find(p => rect(p) && tinta(p.relleno) === 'i'), b = bordes(suelo), out = [T.placa('ti', caja(b), 0, 0.05, 'cacao', { atras: 16 })], H = 0.62, rotulos = T.L.filter(p => p.t === 'texto' && p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3] + 8), libre = (x, y) => rotulos.every(p => { const w = p.partes.reduce((s, z) => s + z.t.length, 0) * 4.6 + 9; return Math.abs(x - p.x) > w || Math.abs(y - (p.y - 5)) > 13; });
    const reja = g.filter(p => recta2(p) && p.w === 1), xs = [b[0], ...reja.filter(p => Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) < 0.1).map(p => puntas(p)[0][0]), b[2]].sort((m, n) => m - n), ys = [b[1], ...reja.filter(p => Math.abs(puntas(p)[0][1] - puntas(p)[1][1]) < 0.1).map(p => puntas(p)[0][1]), b[3]].sort((m, n) => m - n), nx = reja.length ? xs : [b[0], b[0] + ancho(b) / 3, b[0] + 2 * ancho(b) / 3, b[2]], ny = reja.length ? ys : [b[1], (b[1] + b[3]) / 2, b[3]];
    reja.forEach((p, i) => out.push(T.hilo(`gr${i}`, puntas(p), 't', { m: 'arena', g: 1.4, h: 0.055, atras: 14 })));
    nx.slice(1).forEach((x1, i) => ny.slice(1).forEach((y1, j) => { const x = (nx[i] + x1) / 2, y = (ny[j] + y1) / 2, r = Math.min(4.6, Math.min(x1 - nx[i], y1 - ny[j]) * 0.3); if (libre(x, y)) out.push(T.M.esfera(`ma${i}-${j}`, T.F(x, y, 0.05 + r * T.U * 0.6), r * T.U, undefined, { m: 'hoja', atras: 10 })); }));
    const lados = g.filter(p => recta2(p) && p.w === 2); lados.forEach((p, i) => { const [a, z] = puntas(p), L = T.largo(a, z), n = Math.max(1, Math.round(L / 34)), at = a[1] > (b[1] + b[3]) / 2 && Math.abs(a[1] - z[1]) < 0.1 ? 1 : 8; [0.2, 0.41, H].forEach((h, j) => out.push(T.hilo(`al${i}-${j}`, [a, z], 't', { m: 'hierro', g: j === 2 ? 2.4 : 1.4, h, atras: at }))); for (let j = 0; j <= n; j++) { const q = [a[0] + (z[0] - a[0]) * j / n, a[1] + (z[1] - a[1]) * j / n]; out.push(T.M.vara(`po${i}-${j}`, T.F(...q, 0), T.F(...q, H + 0.08), 0.045, undefined, { m: 'madera', atras: at })); } });
    const pared = g.find(p => rect(p) && tinta(p.relleno) === 't' && p.ro > 0.3 && p.ro < 0.5); if (pared) out.push(T.placa('pc', caja(bordes(pared)), 0, 0.95, 'ladrillo', { atras: 12 }));
    return out;
  };
  // La boletería y, al lado, el panel de lo que se recauda: tan alto como el precio y tan ancho como la gente.
  const ventas = T => {
    const g = T.grupo, d = T.d, out = []; let nr = 0; const ejes = g.filter(p => recta2(p) && p.w === 1.5), base = Math.max(...ejes.map(p => puntas(p)[0][1]));
    g.forEach(p => {
      const k = T.clave(p, 've');
      if (cerrado(p)) return out.push(T.placa('te', puntas(p), -0.55, 0.42, 'teja', { atras: 6 }));
      if (rect(p)) {
        const b = bordes(p), c = color(tinta(p.raya)); if (p.guion) return out.push(borde(T, k, caja(b), 't', { g: 2.4, guion: [5, 4], h: 0.24, atras: 2 }));
        if (b[0] < 100) return out.push(...(nr++ ? [T.placa('le', caja(b), 0.32, 0.4, 'papel', { atras: 5 }), T.placa('mo', cuadro(b[0] - 7, b[3] + 5, b[2] + 7, b[3] + 9), 0.1, 0.5, 'madera', { atras: 5 })] : [T.placa('ca', caja(b), -0.5, 0.3, 'pared', { atras: 9 })]));
        const h = alto(b), n = Math.min(24, Math.round(Array.isArray(d.p) ? d.p[Math.min((T.q.estado || {}).corte || 0, d.p.length - 1)] : d.p || 1)); out.push(T.placa(k, caja(b), -0.1, 0.2, 'cartulina', { c, atras: 8 })); if (n > 1) for (let i = 1; i < n; i++) out.push(T.hilo(`fi${i}`, [[b[0] + 1.5, b[3] - h * i / n], [b[2] - 1.5, b[3] - h * i / n]], 't', { m: c ? 'leche' : 'piedra', g: 1, op: 0.7, h: 0.205, atras: 6 })); return;
      }
      if (recta2(p)) { const [a, b] = puntas(p); if (Math.abs(a[1] - b[1]) < 0.1) return out.push(T.placa('pi', cuadro(4, a[1], b[0], a[1] + 5), -0.7, 0.62, 'losa', { atras: 12 })); return out.push(T.vara('ej', a, b, 0.045, 't', 'madera', 0.16, { atras: 4 })); }
      out.push(...T.trazo(p));
    }); void base;
    return out;
  };
  const tablero = T => {
    const g = T.grupo, b = bordes(g[0]), out = [T.placa('ba', caja(b), 0, 0.12, 'hueso', { atras: 18 }), ...marco(T, 'ma', b, 5, 0, 0.2, 'madera', { atras: 16 })], osc = g.filter(p => rect(p) && !p.raya), dentro = (x, y) => osc.some(p => { const z = bordes(p); return x > z[0] && x < z[2] && y > z[1] && y < z[3]; }); let n = 0, m = 0;
    osc.forEach((p, i) => out.push(T.placa(`os${i}`, caja(bordes(p)), 0.12, 0.135, 'tabla', { sinFilo: true, atras: 14 })));
    g.filter(p => p.t === 'circulo' && p.relleno).forEach(p => { const c = color(tinta(p.relleno)); out.push(disco(T, `mo${m}`, p.x, p.y, p.r * 1.12, 0.135, 0.22, 'bronce', { c, atras: 8 }), aro(T, `mi${m++}`, p.x, p.y, p.r * 0.66, 't', { m: 'cacao', g: 1.8, h: 0.23, atras: 7 })); });
    // Cada ficha tapa una casilla oscura y una clara: sus dos mitades lo dicen.
    g.slice(1).filter(p => rect(p) && p.raya).forEach(p => { const z = bordes(p), c = color(tinta(p.raya)), hz = ancho(z) > alto(z), [x, y] = medio(z), k = `fi${n++}`, mit = hz ? [[z[0], z[1], x, z[3]], [x, z[1], z[2], z[3]]] : [[z[0], z[1], z[2], y], [z[0], y, z[2], z[3]]]; mit.forEach((v, j) => out.push(T.placa(`${k}${j}`, caja(v), 0.135, 0.3, dentro(...medio(v)) ? 'cacao' : 'leche', { atras: 6 }), T.placa(`${k}p${j}`, T.circulo(...medio(v), 2, 2, 10), 0.3, 0.31, dentro(...medio(v)) ? 'leche' : 'cacao', { sinFilo: true, atras: 4 }))); out.push(borde(T, `${k}b`, caja(mete(z, 0.6)), c, { g: c ? 3.4 : 2, h: 0.305, atras: 3 })); });
    return out;
  };
  const rio = T => {
    const g = T.grupo, out = [T.placa('pa', cuadro(T.B[0] + 1, T.B[1] + 1, T.B[2] - 1, T.B[3] - 1), -0.16, 0, 'pasto', { atras: 30 })]; let nc = 0, nh = 0;
    g.forEach((p, i) => {
      const c = tinta(p.raya), k = T.clave(p, 'ri');
      if (rect(p)) { const b = bordes(p), [x] = medio(b); if (tinta(p.relleno) === 'i') return out.push(T.placa('ag', cuadro(T.B[0] + 1, b[1], T.B[2] - 1, b[3] + 5), 0.004, 0.03, 'agua', { atras: 26, sinFilo: true }), T.placa('or', cuadro(T.B[0] + 1, b[1] - 2.6, T.B[2] - 1, b[1]), 0.004, 0.05, 'arena', { atras: 24, sinFilo: true }), ...[0.2, 0.5, 0.8].map((u, j) => T.hilo(`ol${j}`, Array.from({ length: 9 }, (_, m) => [b[0] + ancho(b) * u - 14 + m * 3.5, b[1] + 8 + (m % 2 ? 1.3 : -1.3)]), 't', { m: 'leche', g: 1.6, op: 0.8, h: 0.04, atras: 22 }))); if (Math.abs(ancho(b) - 16) < 0.6) { nc++; return out.push(...T.O.casa('ca', T.F(x, b[3] - 5, 0), 0.62)); } nh++; out.push(T.placa('ch', cuadro(b[0] - 2, b[1] - 8, b[2] + 2, b[3]), 0, 0.05, 'cacao', { atras: 8 })); for (const [u, v] of [[-8, -4], [0, -4], [8, -4], [-8, 5], [0, 5], [8, 5]]) out.push(T.M.esfera(`mt${u}-${v}`, T.F(x + u, b[1] + v, 0.14), 0.11, undefined, { m: 'hoja', atras: 5 }), T.M.vara(`mv${u}-${v}`, T.F(x + u, b[1] + v, 0.05), T.F(x + u, b[1] + v, 0.16), 0.03, undefined, { m: 'hoja', atras: 6 })); return; }
      if (cerrado(p) || p.t === 'trazo' && p.L.length > 1) return; // el techo va con la casa y las matas con la chacra
      if (p.t === 'circulo') return out.push(...(p.relleno ? [disco(T, 'pu', p.x, p.y, 5.4, 0.02, 0.12, 'noche', { c: color(tinta(p.relleno)), atras: 2 })] : [aro(T, 'bp', p.x, p.y, 5.4, 'i', { g: 3.6, h: 0.06, atras: 2 })]));
      if (recta2(p)) { const [a, b] = puntas(p); if (c === 'i' && p.w === 2 && !p.guion) return; if (p.guion) return out.push(T.hilo(k, [a, b], c, { g: 2.8, guion: [5, 4], h: 0.05, atras: 6 })); if (p.w === 3 && p.so < 0.9) return out.push(...T.cinta(k, [a, b], 9, 0.004, 0.03, 'pista', { atras: 20, sinFilo: true })); if (p.w === 3) return out.push(...T.cinta(k, [a, b], 6, 0.01, 0.05, color(c) ? undefined : 'arena', { c: color(c), punta: 1.6, atras: 7 })); return out.push(T.hilo(k, [a, b], 't', { g: 2.2, h: 0.05, atras: 6 })); }
      out.push(...T.trazo(p));
    }); void nc; void nh;
    return out;
  };

  // ---------- trazos y perímetros ----------
  const trazos = q => {
    const d = q.datos, ob = d.objeto, pie = ob === 'reja', H = pie ? 0.16 : 0.12, mem = {};
    const nudo = (T, p, k) => (p.t === 'circulo' && p.r > 9 ? [disco(T, k, p.x, p.y, p.r, H - 0.04, H + 0.1, 'leche', { atras: 1 }), aro(T, `${k}b`, p.x, p.y, p.r - 0.8, color(tinta(p.raya)) || 't', { ...(color(tinta(p.raya)) ? null : { m: 'noche' }), g: p.w > 2.5 ? 4 : 2.6, h: H + 0.11, atras: 0 })] : null);
    const objetos = {
      reja: T => { const r = T.grupo.filter(rect), out = []; if (r.length > 1) { const a = bordes(r[0]), b = bordes(r[1]); out.push(...[[a[0], a[1], a[2], b[1]], [a[0], b[3], a[2], a[3]], [a[0], b[1], b[0], b[3]], [b[2], b[1], a[2], b[3]]].map((z, i) => T.placa(`pa${i}`, caja(z), -0.34, 0.02, 'ladrillo', { atras: 14 })), T.placa('va', caja(b), -0.34, -0.3, 'vidrio', { atras: 16 })); } else T.grupo.filter(p => p.t === 'circulo').forEach((p, i) => out.push(T.M.esfera(`so${i}`, T.F(p.x, p.y, H), 0.13, undefined, { m: 'acero', atras: 4 }))); return out; },
      hoja: T => { const r = T.grupo.filter(rect), b = bordes(r[1] || r[0]), out = [T.placa('ho', cuadro(b[0] - 14, b[1] - 10, b[2] + 14, b[3] + 9), 0, 0.04, 'leche', { atras: 16 })]; T.grupo.filter(recta2).forEach((p, i) => out.push(T.hilo(`re${i}`, [[b[0] - 10, puntas(p)[0][1]], [b[2] + 10, puntas(p)[1][1]]], 't', { m: 'agua', g: 1.2, op: 0.6, h: 0.045, atras: 15 }))); const x = b[2] - 38, y = b[3] + 3; out.push(T.M.vara('pl', T.F(x, y, 0.13), T.F(x + 30, y - 1.5, 0.13), 0.1, undefined, { m: 'hierro', atras: 3 }), T.M.vara('pt', T.F(x + 28, y - 1.4, 0.13), T.F(x + 42, y - 2, 0.13), 0.11, undefined, { m: 'noche', atras: 2 })); return out; },
      alambre: T => T.grupo.filter(p => p.t === 'circulo').map((p, i) => T.M.esfera(`so${i}`, T.F(p.x, p.y, H), 0.12, undefined, { m: 'piedra', atras: 4 })),
      hormiga: T => { const c = T.grupo.filter(p => p.t === 'circulo'), y = c[0].y, x = c[0].x, m = { m: 'cacao', atras: -3 }, h = H + 0.2; return [...c.map((p, i) => T.M.esfera(`ho${i}`, T.F(p.x, p.y, h), p.r * T.U, undefined, m)), ...T.grupo.filter(recta2).map((p, i) => { const [a, b] = puntas(p); return T.M.linea(`hp${i}`, i < 6 ? [T.F(...a, h), T.F(a[0] + (b[0] - a[0]) * 0.6, a[1] + (b[1] - a[1]) * 0.6, h + 0.12), T.F(...b, H - 0.06)] : [T.F(...a, h), T.F(...b, h + 0.1)], undefined, { m: 'cacao', g: 1.8, atras: -2 }); })].filter(() => x || y || true); },
      mural: T => { const b = bordes(T.grupo[0]); return [T.placa('co', caja(b), -0.14, 0, 'barro', { atras: 18 }), ...marco(T, 'cm', mete(b, 1), 3, -0.16, 0.08, 'madera', { atras: 16 })]; },
      huerta: T => T.grupo.map((p, i) => { const [x, y] = medio(bordes(p)); return T.M.vara(`po${i}`, T.F(x, y, 0), T.F(x, y, 0.62), 0.07, undefined, { m: 'madera', atras: 3 }); }),
      adorno: T => { const b = bordes(T.grupo[0]); return [T.placa('li', cuadro(b[0], b[1] - 1, b[2], b[3] + 1), 0, 0.16, 'madera', { atras: 10 })]; },
    };
    const suelto = (p, T) => {
      const c = color(tinta(p.raya)), k = T.clave(p, 'tr'), n = nudo(T, p, k); if (n) return n;
      if (p.t === 'circulo') return ob === 'hoja' ? [disco(T, k, p.x, p.y, 4.2, 0.05, 0.07, 'noche', { atras: 6, sinFilo: true })] : [T.M.esfera(k, T.F(p.x, p.y, H), ob === 'reja' ? 0.14 : 0.13, undefined, { m: ob === 'reja' ? 'hierro' : 'piedra', atras: 3 })];
      if (recta2(p) && !p.guion && p.w >= 3) {
        const [a, b] = puntas(p); if (ob === 'hoja') return [T.hilo(k, [a, b], c || 't', { g: c ? 4.6 : 5, h: 0.07, atras: c ? 5 : 8 })];
        if (ob === 'huerta') return [T.vara(k, a, b, 0.075, c || 't', 'noche', 0.66, { atras: 1 })];
        if (ob === 'mural') return [T.hilo(k, [a, b], c || 't', { g: 5.4, h: 0.09, atras: 3 })];
        return [T.vara(k, a, b, c && p.w === 3 ? 0.075 : ob === 'reja' ? 0.095 : 0.065, c || 't', ob === 'reja' ? 'hierro' : 'acero', H, { atras: 6 })];
      }
      if (p.t === 'trazo' && p.relleno && p.L[0].cerrada) {
        const l = puntas(p);
        if (ob === 'mural') { const b = T.caja(l), j = mem.n = (mem.n || 0) + 1; return [T.placa(k, l, 0.01, 0.06, 'cartulina', { atras: 10 }), borde(T, `${k}b`, l, c, { g: 2.4, h: 0.065, atras: 8 }), ...[[b[0] + 7, b[1] + 7], [b[2] - 7, b[1] + 7]].map((z, i) => T.M.esfera(`${k}c${i}`, T.F(...z, 0.12), 0.085, undefined, { m: 'teja', atras: 5 })), ...(j ? [] : [])]; }
        if (ob === 'huerta') { const b = T.caja(l), out = [T.placa(k, l, 0, 0.05, 'cacao', { atras: 14 })], den = (x, y) => l.reduce((s, z, i) => { const w = l[(i + 1) % l.length]; return (z[1] > y) !== (w[1] > y) && x < (w[0] - z[0]) * (y - z[1]) / (w[1] - z[1]) + z[0] ? !s : s; }, false); for (let x = b[0] + 10; x < b[2]; x += 18) for (let y = b[1] + 10; y < b[3]; y += 16) if ([[-7, -7], [7, -7], [7, 7], [-7, 7]].every(z => den(x + z[0], y + z[1]))) out.push(T.M.esfera(`${k}m${Math.round(x)}-${Math.round(y)}`, T.F(x, y, 0.13), 0.12, undefined, { m: 'hoja', atras: 10 })); [0.3, 0.58].forEach((h, j) => out.push(borde(T, `${k}a${j}`, l, j ? c : null, { ...(j && c ? null : { m: 'hierro' }), g: j ? 3.6 : 1.8, h, atras: 5 - j }))); return out; }
      }
      if (p.t === 'trazo' && ob === 'adorno' && puntas(p).length > 8) { const l = puntas(p); return l.slice(1).map((z, i) => T.vara(`${k}-${i}`, l[i], z, 0.085, c || 't', 'acero', 0.12, { atras: 4 })); }
      return null;
    };
    return { ...(pie ? { pie: true, vuelca: 0.12, h: 0.2, fondo: 0.5 } : { vuelca: ob === 'huerta' ? 0.86 : 0.98, h: ob === 'huerta' ? 0.12 : 0.12, ...(ob === 'alambre' || ob === 'adorno' ? { suelo: 'tabla' } : ob === 'huerta' ? { suelo: 'pasto' } : null) }), objetos, suelto, ...(ob === 'hoja' ? { mueve: (p, z, L) => { if (!/cm$/.test(z)) return null; if (p.ancla !== 'middle') return [p.ancla === 'end' ? -4 : 4, 0]; const r = L.filter(s => recta2(s) && s.w >= 3 && !s.obj).map(s => puntas(s)).filter(([a, b]) => Math.abs(a[1] - b[1]) < 1 && Math.min(a[0], b[0]) < p.x && Math.max(a[0], b[0]) > p.x).map(([a]) => a[1] - (p.y - 5)).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; return [0, r < 0 ? 4 : -5]; } } : null), letra: (p, z) => (/^\d$/.test(z) && p.peso === 700 && p.tam === 14 ? { clavada: true } : null) };
  };

  // ---------- movimiento de figuras ----------
  const movimientos = q => {
    const d = q.datos, pie = d.piso !== undefined || d.objeto === 'moneda', mem = {};
    const objetos = {
      mesa: () => [], 'mesa-lamina': () => [], 'mesa-espejo': () => [], 'mesa-foto': () => [],
      piso: T => { const l = T.grupo.find(p => p.w === 2.5) || T.grupo[0], [a, b] = puntas(l); return [T.placa('pi', cuadro(a[0], a[1], b[0], a[1] + 7), -0.6, 0.6, 'madera', { atras: 14 }), T.placa('pb', cuadro(a[0], a[1] + 7, b[0], a[1] + 9.5), -0.6, 0.56, 'tabla', { atras: 14 })]; },
      // El espejo de pie: su filo es la recta, y mira a los dos lados.
      espejo: T => { const l = T.grupo.find(p => p.w === 4), [a, b] = puntas(l), v = Math.abs(a[0] - b[0]) < 0.1, z = v ? [a[0] - 1.8, Math.min(a[1], b[1]), a[0] + 1.8, Math.max(a[1], b[1])] : [Math.min(a[0], b[0]), a[1] - 1.8, Math.max(a[0], b[0]), a[1] + 1.8]; return [T.placa('ez', caja(v ? [z[0] - 5, z[3] - 6, z[2] + 5, z[3]] : [z[0], z[1] - 5, z[0] + 6, z[3] + 5]), 0.05, 0.12, 'hierro', { atras: 6 }), T.placa('ey', caja(v ? [z[0] - 5, z[1], z[2] + 5, z[1] + 6] : [z[2] - 6, z[1] - 5, z[2], z[3] + 5]), 0.05, 0.12, 'hierro', { atras: 7 }), T.placa('es', caja(z), 0.06, 0.6, 'vidrio', { c: 'h', atras: 4 })]; },
      foto: T => { const j = mem.f = (mem.f || 0); return T.grupo.flatMap((p, i) => (p.t === 'circulo' ? [disco(T, T.clave(p, 'so'), p.x, p.y, p.r * 1.1, 0.13, 0.15, 'queso', { atras: 4, sinFilo: true })] : [T.placa(T.clave(p, 'mo'), puntas(p), 0.13, 0.15, 'piedra', { atras: 4, sinFilo: true, ...(j || i ? null : null) })])); },
      chinche: T => { const p = T.grupo[0], f = z => T.F(p.x, p.y, z); return [T.M.vara('cp', f(0.1), f(0.34), 0.035, undefined, { m: 'acero', atras: -1 }), T.O.torno('ct', ...f(0.3), [[0.17, 0], [0.2, 0.06], [0.1, 0.1], [0.1, 0.22], [0.17, 0.27], [0, 0.31]], undefined, { c: 'h', atras: -2 })]; },
      moneda: T => { const out = []; let c = null, n = 0; T.grupo.forEach(p => { if (p.t === 'circulo' && p.w === 2.5) { c = p; n++; const k = T.clave(p, 'mo'), t = color(tinta(p.raya)); return out.push(disco(T, k, p.x, p.y, p.r, 0, 0.24, 'bronce', { atras: 4 }), aro(T, `${k}b`, p.x, p.y, p.r - 1.2, t, { g: 4, h: 0.25, atras: 3 }), aro(T, `${k}c`, p.x, p.y, p.r * 0.72, 't', { m: 'cacao', g: 1.3, op: 0.6, h: 0.245, atras: 3 })); } const t = color(tinta(p.raya || p.relleno)); if (recta2(p)) return out.push(T.vara(T.clave(p, 'ra'), ...puntas(p), 0.05, t || 't', 'noche', 0.29, { atras: 1 })); if (p.t === 'circulo') return out.push(T.M.esfera(T.clave(p, 'pu'), T.F(p.x, p.y, 0.3), p.r * T.U * 1.15, t, { atras: 0 })); }); void c; void n; return out; },
    };
    // La cuadrícula se imprime en una sola lámina de papel, y los números y ejes van encima.
    const antes = T => {
      if (pie) return []; const r = T.suelto.filter(p => recta2(p) && p.w === 1 && p.so < 0.3), B = r.length ? T.caja(r.flatMap(puntas)) : null; T.quita = new Set(r); const mesa = d.objeto && d.objeto !== 'caja', out = [T.placa('mt', cuadro(T.B[0] + 1, T.B[1] + 1, T.B[2] - 1, T.B[3] - 1), -0.2, -0.04, 'madera', { atras: 30 })]; void mesa;
      if (B) out.push(T.placa('pq', cuadro(B[0] - 4, B[1] - 4, B[2] + 4, B[3] + 4), -0.04, 0, 'leche', { atras: 26 }), ...r.map((p, i) => T.hilo(`cu${i}`, puntas(p), 't', { m: 'piedra', g: 1, op: 0.7, h: 0.006, atras: 24 })));
      return [['la mesa', out]];
    };
    const suelto = (p, T) => {
      const c = color(tinta(p.raya)), l = p.t === 'trazo' ? puntas(p) : null, k = T.clave(p, 'mv'), h = pie ? 0.3 : 0.12;
      if (p.t === 'circulo') return [T.M.esfera(k, T.F(p.x, p.y, pie ? 0.34 : 0.14), Math.max(0.1, p.r * T.U * 0.95), color(tinta(p.relleno)) || c, { ...(color(tinta(p.relleno)) || c ? null : { m: 'noche' }), atras: 0 })];
      if (!p.L[0].cerrada) return null;
      if (p.guion) return null;
      const cr = color(tinta(p.relleno)); if (!p.relleno) return null;
      if (l.length === 3 && p.ro === 1 && p.raya === p.relleno) return null; // la punta de una flecha
      if (l.length === 10 && p.w === 1) return [T.placa(k, l, 0.12, 0.2, undefined, { c: cr, ...(cr ? null : { m: 'noche' }), atras: 0 })];
      if (d.objeto === 'lamina' && p.w <= 1.5 && p.so < 0.6) return [T.placa(k, l, 0.02, 0.05, 'vidrio', { op: 0.55, atras: 12 })];
      if (pie) return [T.placa(k, l, -0.42, 0.24, 'carton', { atras: 8 }), borde(T, `${k}b`, l, c, { g: 4, ...(c ? null : { m: 'cacao' }), h: 0.25, atras: 5 })];
      if (d.objeto === 'foto' || (d.figuras || []).some(f => f.foto)) return [T.placa(k, l, 0.01, 0.12, 'papel', { atras: 8 }), borde(T, `${k}b`, l, c, { g: 3.6, ...(c ? null : { m: 'noche' }), h: 0.125, atras: 5 })];
      return [T.placa(k, l, 0.01, h, undefined, { c: c || cr, ...(c || cr ? null : { m: 'cartulina' }), atras: 8 })];
    };
    return { ...(pie ? { pie: true, vuelca: 0.14, h: 0.32, fondo: 0.6 } : { vuelca: 0.98, h: 0.13 }), objetos, antes, suelto };
  };

  function de(q) {
    const d = q.datos || {}, e = d.escena, PIE = { pie: true, vuelca: 0.13, h: 0.3 };
    if (q.pieza === 'rm-sucesos') return sucesos(q);
    if (q.pieza === 'rm-cronos') return { ...PIE, ...(e === 'dia' ? { h: 0.12, vuelca: 0.14 } : e === 'reloj' ? { h: 0.3, vuelca: 0.08, fondo: 0.5 } : e === 'semana' ? { h: 0.22, vuelca: 0.2 } : { h: 0.08, vuelca: 0.1, ...(e === 'anios' ? { margen: 16 } : null) }), objetos: { jornada, reloj, agenda, calendario, anios }, letra: (p, z) => (e === 'reloj' && p.obj ? { clavada: /^\d+$/.test(z) || /:/.test(z) } : e === 'mes' || e === 'anios' || e === 'semana' && p.y < 1e9 && /^(lun|mar|mié|jue|vie|sáb|dom)$/.test(z) ? { clavada: true } : null) };
    if (q.pieza === 'rm-optimo') return { ...(e === 'viajes' || e === 'ventas' || e === 'votos' ? { ...PIE, h: e === 'ventas' ? 0.44 : e === 'votos' ? 0.06 : 0.46, vuelca: 0.14 } : { vuelca: e === 'cerco' ? 0.86 : 0.98, h: e === 'cerco' ? 0.12 : 0.1, ...(e === 'cerco' ? { suelo: 'pasto' } : null) }), objetos: { viajes, votos, cerco, ventas, tablero, rio }, ...(e === 'tablero' ? { mueve: (p, z) => (/^Tablero/.test(z) ? [0, -8] : null) } : null), letra: e === 'votos' ? () => ({ clavada: true }) : undefined };
    if (q.pieza === 'rm-trazos') return trazos(q);
    if (q.pieza === 'rm-movimientos') return movimientos(q);
    return {};
  }
  return { de, COSA, persona };
});
