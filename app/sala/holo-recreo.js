/*
 * El recreo (docs/holograma.md, «Taller del recreo»): los objetos con que se juega a razonar. Los engranajes de fierro, las poleas
 * con su faja, la bicicleta y el torno con sus cajones; la soga, la guillotina y la balanza de la bodega con su fruta; la tómbola,
 * el bombo, los guantes, el corcho de cumpleaños y los candados; el dominó, los dados y los fósforos; las calles del barrio, los
 * pueblos, la reja de juegos de la hormiga, las fichas de letras, la pila de cajas y el cartón que se dobla.
 * Va después de holo-plano.js: los rótulos y su sitio los pone él, y aquí se arma lo demás con los mismos datos de la figura.
 *
 *   Holo.recreo.de(q)   cómo se mira la figura y con qué se arma, según su pieza y su escena
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { recreo: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : null), color = c => (c && c !== 't' ? c : undefined);
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], rect = p => p.t === 'trazo' && p.L.length === 1 && !!p.L[0].rect, bordes = p => { const l = p.L[0].pts; return [l[0][0], l[0][1], l[2][0], l[2][1]]; };
  const recta2 = p => p.t === 'trazo' && p.L.length === 1 && p.L[0].pts.length === 2 && !p.L[0].cerrada, cerrado = p => p.t === 'trazo' && !p.L[0].rect && p.L[0].cerrada, puntas = p => p.L[0].pts, ancho = b => b[2] - b[0], alto = b => b[3] - b[1], medio = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const disco = (T, k, x, y, r, a, b, m, o) => T.placa(k, T.circulo(x, y, r, r, 30), a, b, m, o), aro = (T, k, x, y, r, c, o) => { const l = T.circulo(x, y, r, r, 40); return T.hilo(k, [...l, l[0]], c, o); };
  const marco = (T, k, [x0, y0, x1, y1], w, a, b, m, o) => [[x0 - w, y0 - w, x1 + w, y0], [x0 - w, y1, x1 + w, y1 + w], [x0 - w, y0, x0, y1], [x1, y0, x1 + w, y1]].map((c, i) => T.placa(`${k}${i}`, cuadro(...c), a, b, m, { sinFilo: true, ...o }));
  const borde = (T, k, pts, c, o) => T.hilo(k, [...pts, pts[0]], c, { g: 3, ...o });
  const ve = (x, corte, h = 'hasta') => (x.desde || 0) <= corte && (x[h] === undefined || corte <= x[h]), corteDe = T => (T.q.estado || {}).corte || 0, rad = g => g * PI / 180;
  // Una cara de cartón o de hueso en el aire: cada punto con su profundidad. Se ve por los dos lados.
  const cara = (T, k, pts, hs, m, o = {}) => T.M.poli(k, pts.map((z, i) => T.F(z[0], z[1], hs[i])), o.c, { ...(o.c ? null : { m }), caras: [pts.map((_, i) => i), pts.map((_, i) => i).reverse()], ...o, c: o.c });
  const punta = p => p.t === 'trazo' && p.L[0].cerrada && p.L[0].pts.length === 3 && !!p.relleno && p.ro === 1 && p.raya === p.relleno;
  // Las flechas de la figura (línea o arco, y su punta) se quedan como están: dicen el sentido.
  const flechas = L => new Set(L.flatMap((p, i) => (punta(p) ? [p, ...(L[i - 1] && L[i - 1].t === 'trazo' ? [L[i - 1]] : [])] : p.t === 'trazo' && p.L[0].arcos.length === 1 && !p.L[0].cerrada && !p.relleno ? [p] : [])));

  const flecha = (T, p, h, o, dy = 0) => { const c = color(tinta(p.raya)) || 't', k = T.clave(p, 'fl'), l = puntas(p).map(z => [z[0], z[1] + dy]); if (!punta(p)) return [T.hilo(k, l, c, { g: Math.max(3, p.w * 1.3), h, ...o })]; const m = [0, 1].map(i => (l[0][i] + l[1][i] + l[2][i]) / 3), t = l.map(z => [m[0] + (z[0] - m[0]) * 0.45, m[1] + (z[1] - m[1]) * 0.45]); return [T.hilo(k, [...l, l[0]], c, { g: 3.6, h, ...o }), T.hilo(`${k}d`, [...t, t[0]], c, { g: 5.4, h, ...o })]; };

  // ---------- ruedas, fajas y cuerdas ----------
  const E = 0.26, N = 0.36;
  const ruedas = T => {
    const d = T.d, g = T.P.geometria(d), corte = corteDe(T), rc = Array.isArray(d.recorte) && d.recorte.length === 4 ? d.recorte : [0, 0], X = x => g.X(x) - rc[0], Y = y => g.Y(y) - rc[1], P = (x, y, r, a) => [x + r * Math.sin(a), y - r * Math.cos(a)], out = [], W = (d.ruedas || []).filter(w => ve(w, corte)), por = Object.fromEntries((d.ruedas || []).map(w => [w.id, w])), niv = {};
    const mismo = (a, b) => Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9;
    for (const w of W) niv[w.id] = W.filter(v => v !== w && mismo(v, w) && (v.r > w.r || v.r === w.r && W.indexOf(v) < W.indexOf(w))).length;
    for (let i = 0; i < 3; i++) for (const f of d.fajas || []) if (niv[f.de] !== undefined && niv[f.a] !== undefined) niv[f.de] = niv[f.a] = Math.max(niv[f.de], niv[f.a]);
    const z0 = w => (niv[w.id] || 0) * N, z1 = w => z0(w) + E, R = w => w.r * g.k, tope = Math.max(...W.map(z1));
    // Un engranaje: los mismos dientes de la figura, de fierro o de su color, con su cubo y su anillo.
    for (const w of W) {
      const x = X(w.x), y = Y(w.y), r = R(w), a = rad(w.ang || 0), c = color(w.color), k = `r${w.id}`, a0 = z0(w), a1 = z1(w), o = { atras: 8 - 2 * (niv[w.id] || 0) }, l = [], bici = d.objeto === 'bici' && w.rayos && !c;
      if (w.dientes) {
        const paso = 2 * PI / w.dientes, b = a + rad(w.fase || 0), q = []; for (let i = 0; i < w.dientes; i++) { const m = b + i * paso; q.push(P(x, y, r + 3.5, m + 0.15 * paso), P(x, y, r - 3, m + 0.27 * paso), P(x, y, r - 3, m + 0.73 * paso), P(x, y, r + 3.5, m + 0.85 * paso)); } q.push(q.shift());
        l.push(T.placa(k, q, a0, a1, 'hierro', { c, ...o })); if (r > 14) l.push(aro(T, `${k}n`, x, y, r - 9, 't', { m: 'tiza', g: 1.6, op: 0.6, h: a1 + 0.005, atras: o.atras - 1 }));
      } else if (bici) l.push(aro(T, k, x, y, r - 2, 't', { m: 'caucho', g: 9, h: a0 + 0.1, ...o }), aro(T, `${k}n`, x, y, r - 5.5, 't', { m: 'acero', g: 2, h: a0 + 0.12, atras: o.atras - 1 }));
      else { l.push(disco(T, k, x, y, r, a0, a1, 'hierro', { c, ...o })); if (r > 14) l.push(disco(T, `${k}n`, x, y, r - 5, a1, a1 + 0.012, w.rayos ? 'hueso' : 'acero', { atras: o.atras - 1 })); }
      if (w.rayos) for (let i = 0; i < 6; i++) l.push(bici ? T.hilo(`${k}y${i}`, [[x, y], P(x, y, r - 5, a + i * PI / 3)], 't', { m: 'acero', g: 1.6, h: a0 + 0.12, atras: o.atras - 1 }) : T.vara(`${k}y${i}`, [x, y], P(x, y, r - 5, a + i * PI / 3), 0.05, c || 't', null, a1 + 0.02, { atras: o.atras - 2 }));
      l.push(disco(T, `${k}e`, x, y, Math.min(5, r * 0.4), a1, a1 + 0.07, 'acero', { atras: o.atras - 3 }));
      if (w.marca !== undefined && w.marca !== false) { const [mx, my] = P(x, y, w.dientes ? r - 7 : Math.max(4, r - 5), a + rad(w.marca === true ? 0 : w.marca)); l.push(disco(T, `${k}m`, mx, my, 5.4, a1 + 0.02, a1 + 0.05, 'papel', { atras: o.atras - 4 }), T.M.esfera(`${k}p`, T.F(mx, my, a1 + 0.05), 0.11, c, { ...(c ? null : { m: 'noche' }), atras: o.atras - 5 })); }
      if (w.manivela) { const q = P(x, y, r * 0.7, a + PI / 2); l.push(T.M.vara(`${k}v`, T.F(x, y, tope + 0.14), T.F(...q, tope + 0.14), 0.085, undefined, { m: 'acero', atras: -3 }), T.M.vara(`${k}w`, T.F(x, y, a1), T.F(x, y, tope + 0.14), 0.085, undefined, { m: 'acero', atras: -2 }), T.M.vara(`${k}g`, T.F(...q, tope + 0.14), T.F(...q, tope + 0.62), 0.13, undefined, { m: 'madera', atras: -5 })); }
      if (w.tapa) { const Q = r + 7.5, x0 = x - r * 0.45; l.push(T.placa(`${k}t`, cuadro(x0, y - Q, x + Q, y + Q), a0 - 0.1, a1 + 0.35, 'acero', { atras: -2 }), ...[[x0 + 6, y - Q + 6], [x + Q - 6, y - Q + 6], [x0 + 6, y + Q - 6], [x + Q - 6, y + Q - 6]].map((z, i) => T.M.esfera(`${k}t${i}`, T.F(...z, a1 + 0.36), 0.06, undefined, { m: 'hierro', atras: -3 }))); }
      out.push([w.rotulo ? `la rueda ${w.id}` : `la rueda (${w.id})`, l]);
    }
    // La faja abraza las dos ruedas por sus tangentes; la cadena de la bicicleta, igual, con sus eslabones.
    (d.fajas || []).forEach((f, j) => {
      const A = por[f.de], B = por[f.a]; if (!A || !B || !ve(f, corte)) return; const ax = X(A.x), ay = Y(A.y), bx = X(B.x), by = Y(B.y), ra = R(A) + 2, rb = R(B) + 2, D = Math.hypot(bx - ax, by - ay), fi = Math.atan2(by - ay, bx - ax), en = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)], arco = (x, y, r, a, b) => Array.from({ length: 15 }, (_, i) => en(x, y, r, a + (b - a) * i / 14)), a = z0(A), k = `fa${j}`, w = 3.4; let tr;
      if (f.cruzada) { const b = Math.acos(Math.min(1, (ra + rb) / D)); tr = [arco(ax, ay, ra, fi + b, 2 * PI + fi - b), [en(ax, ay, ra, fi - b), en(bx, by, rb, fi - b + PI)], arco(bx, by, rb, fi - b + 3 * PI, fi + b + PI), [en(bx, by, rb, fi + b + PI), en(ax, ay, ra, fi + b)]]; }
      else { const b = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / D))); tr = [arco(ax, ay, ra, fi + b, 2 * PI + fi - b), [en(ax, ay, ra, fi - b), en(bx, by, rb, fi - b)], arco(bx, by, rb, fi - b, fi + b), [en(bx, by, rb, fi + b), en(ax, ay, ra, fi + b)]]; }
      const m = f.cadena ? 'hierro' : 'noche';
      out.push([f.cadena ? `la cadena ${j + 1}` : `la faja ${j + 1}`, tr.flatMap((l, i) => T.cinta(`${k}${i}-`, l, w, a + 0.05 + (f.cruzada && i === 3 ? 0.1 : 0), a + E - 0.02 + (f.cruzada && i === 3 ? 0.1 : 0), m, { c: color(f.color), sinFilo: true, punta: 0.6, atras: 4 - 2 * (niv[f.de] || 0) })).concat(f.cadena ? [T.hilo(`${k}e`, tr.flat(), 't', { m: 'tiza', g: 2.4, guion: [2, 4], h: a + E, atras: -1 })] : [])]);
    });
    // Los cajones que cuelgan: la soga baja del borde de su rueda.
    (d.cuerdas || []).forEach((q, j) => {
      const w = por[q.rueda]; if (!w || !ve(q, corte, 'hasta2')) return; const x = X(w.x) + (q.lado === 'izq' ? -1 : 1) * (R(w) + 1), y0 = Y(w.y), y1 = Y(q.hasta), h = z0(w) + E / 2, c = color(q.color), k = `cu${j}`;
      out.push([q.bloque ? `el cajón ${q.bloque}` : `la soga ${j + 1}`, [T.vara(`${k}s`, [x, y0], [x, y1 + 1], 0.05, 't', 'yute', h, { atras: 1 }), aro(T, `${k}a`, x, y0, 0.1, 't', { op: 0, h }), T.placa(k, cuadro(x - 15, y1, x + 15, y1 + 24), h - 0.42, h + 0.36, 'madera', { atras: 0 }), ...marco(T, `${k}m`, [x - 12.4, y1 + 2.6, x + 12.4, y1 + 21.4], 2.6, h + 0.36, h + 0.42, 'tabla', { c, atras: -1 }), T.placa(`${k}p`, cuadro(x - 9, y1 + 4, x + 9, y1 + 20), h + 0.36, h + 0.39, 'papel', { atras: -2 })].filter(b => b.k !== `${k}a`)]);
    });
    const barras = (d.barras || []).map(b => [[X(b.de[0]), Y(b.de[1])], [X(b.a[0]), Y(b.a[1])]]), l = [];
    if (d.objeto === 'motor' && W[0]) { const w = d.ruedas[0], x = X(w.x), y = Y(w.y) + R(w) + 6; l.push(T.placa('mo', cuadro(x - 30, y, x + 30, y + 22), -0.5, 0.5, 'acero', { atras: 6 }), ...[-20, -10, 0, 10, 20].map((v, i) => T.placa(`mo${i}`, cuadro(x + v - 1.6, y + 4, x + v + 1.6, y + 18), 0.5, 0.53, 'hierro', { atras: 5, sinFilo: true })), T.placa('mob', cuadro(x - 34, y + 20, x + 34, y + 24), -0.6, 0.6, 'hierro', { atras: 7 })); }
    if (d.suelo !== undefined) l.push(T.placa('suelo', cuadro(X(0) - 6, Y(d.suelo), X(d.ancho || 10) + 6, Y(d.suelo) + 4), -1.1, 0.35, 'pista', { atras: 16 }));
    if (barras.length && d.objeto === 'bici') {
      // El cuadro va detrás del plato y del piñón, como en el lado de la cadena de una bicicleta de verdad: así los dos engranajes se ven enteros.
      const m = 0.25; barras.forEach((b, i) => l.push(T.vara(`ba${i}`, ...b, 0.085, 't', 'teja', m, { atras: 6.6 }))); const al = barras.flat().sort((a, b) => a[1] - b[1] || a[0] - b[0]), y = al[0][1], xs = al.filter(z => z[1] < y + 2).map(z => z[0]), xa = Math.min(...xs), xb = Math.max(...xs);
      l.push(T.M.globo('asi', T.F(xa - 9, y - 5, m), T.F(xa + 6, y - 5, m), 0.16, 0.09, undefined, { m: 'cacao', atras: 6.4 }), T.vara('ast', [xa, y], [xa - 2, y - 5], 0.06, 't', 'acero', m, { atras: 6.6 }), T.vara('mat', [xb, y], [xb - 3, y - 9], 0.06, 't', 'acero', m, { atras: 6.6 }), T.vara('man', [xb - 3, y - 9], [xb + 7, y - 9], 0.085, 't', 'caucho', m, { atras: 6.4 }));
    } else if (barras.length) {
      // El soporte sube por encima de la rueda y se cuelga de su viga: así la flecha de giro queda libre.
      const y = Math.min(...barras.flat().map(z => z[1]), ...W.map(w => Y(w.y) - R(w) - 20)), xs = []; barras.forEach(([p, z], i) => { const [a, b] = p[1] > z[1] ? [p, z] : [z, p], u = (a[1] - y) / (a[1] - b[1]), x = a[0] + (b[0] - a[0]) * Math.min(u, 1.6); xs.push(x); l.push(T.vara(`ba${i}`, a, [x, y], 0.075, 't', 'acero', tope + 0.08, { atras: -2 })); }); l.push(T.placa('viga', cuadro(Math.min(...xs) - 16, y - 8, Math.max(...xs) + 16, y), -0.4, tope + 0.3, 'tabla', { atras: 3 }));
    }
    if (l.length) out.unshift([d.objeto === 'motor' ? 'el motor' : d.objeto === 'bici' ? 'el cuadro y la pista' : 'el soporte', l]);
    return out;
  };

  // ---------- la soga, la guillotina y la balanza ----------
  const trenza = (T, k, pts, r, c, h, paso = 7) => { const m = c ? undefined : 'yute', l = []; pts.slice(1).forEach((z, i) => { const p = pts[i], L = T.largo(p, z); l.push(T.vara(`${k}v${i}`, p, z, r, c || 't', m, h, { atras: 6 })); const n = Math.max(1, Math.round(L / paso)), ux = (z[0] - p[0]) / L, uy = (z[1] - p[1]) / L, R = r / T.U * 0.8; for (let j = 0; j < n; j++) { const q = (j + 0.5) / n * L, x = p[0] + ux * q, y = p[1] + uy * q; l.push(T.hilo(`${k}t${i}-${j}`, [[x - ux * 1.8 - uy * -R, y - uy * 1.8 + ux * -R], [x + ux * 1.8 + uy * -R, y + uy * 1.8 - ux * -R]], 't', { m: 'cacao', g: 1.5, op: 0.6, h: h + r * 0.75, atras: 5 })); } }); return l; };
  const soga = T => {
    const G = T.grupo, out = [], poste = !!T.d.postes; let n = 0, np = 0;
    G.forEach((p, i) => {
      const k = T.clave(p, 'so');
      if (rect(p)) {
        const b = bordes(p), w = ancho(b), [x, y] = medio(b), c = color(tinta(p.relleno));
        if (alto(b) < 11 && w > 11 || w > 40) return out.push(...trenza(T, `tr${n++}`, [[b[0] + 4, y], [Math.max(b[0] + 5, b[2] - 4), y]], 0.16, c, 0.16));
        if (w === 6) { const pie = T.pie; np++; return out.push(...(pie ? [T.vara(k, [x, b[3] - 1], [x, b[1] - 20], 0.075, 't', 'piedra', 0.1, { atras: 5 }), T.vara(`${k}b`, [x, b[1] - 20], [x + 7, b[1] - 21], 0.05, 't', 'hierro', 0.1, { atras: 5 }), T.M.esfera(`${k}l`, T.F(x + 8, b[1] - 19, 0.1), 0.13, undefined, { m: 'queso', atras: 4 }), T.placa(`${k}a`, cuadro(x - 5, b[3] - 4, x + 5, b[3]), -0.1, 0.3, 'i', { c: 'i', atras: 4 })] : [T.M.vara(k, T.F(x, y + 3, 0), T.F(x, y + 3, 0.75), 0.07, undefined, { m: 'piedra', atras: 5 }), T.M.esfera(`${k}l`, T.F(x, y + 3, 0.8), 0.13, undefined, { m: 'queso', atras: 4 }), disco(T, `${k}a`, x, y + 3, 5, 0.03, 0.09, undefined, { c: 'i', atras: 6 })])); }
        if (w === 4) { const s = 1.05; return out.push(...T.O.arbol(k, T.pie ? T.F(x, b[3], 0) : T.F(x, b[3] - 2, 0.03), s)); }
        return out.push(...T.trazo(p));
      }
      if (p.t === 'circulo') {
        if (p.r >= 6 && p.r <= 7 && p.relleno && tinta(p.relleno) === 'i') return; // la copa va con su árbol
        if (p.r === 6) return out.push(T.M.esfera(k, T.F(p.x, p.y, 0.18), 0.24, undefined, { m: 'yute', atras: 4 }));
        if (poste) return out.push(...T.cinta(`${k}c`, [...T.circulo(p.x, p.y, p.r, p.r, 40), [p.x + p.r, p.y]], 11, 0.01, 0.05, 'pista', { sinFilo: true, punta: 1, atras: 9 }), disco(T, `${k}p`, p.x, p.y, p.r - 9, 0.01, 0.05, 'pasto', { atras: 10 }));
        if (p.w >= 9) { const l = T.circulo(p.x, p.y, p.r, p.r, 30); return out.push(...trenza(T, 'aro', [...l, l[0]], 0.17, null, 0.17, 9)); }
        return;
      }
      if (cerrado(p) && p.L[0].arcos.length === 2) { const [a, b] = p.L[0].arcos, r = (a.r + b.r) / 2, m = Math.max(2, Math.ceil(Math.abs(a.a1 - a.a0) / 0.22)), e = 0.05 * Math.sign(a.a1 - a.a0); return out.push(...trenza(T, `ar${n++}`, Array.from({ length: m + 1 }, (_, j) => { const t = a.a0 + e + (a.a1 - a.a0 - 2 * e) * j / m; return [a.c[0] + r * Math.cos(t), a.c[1] + r * Math.sin(t)]; }), 0.17, null, 0.17, 9)); }
      if (recta2(p)) { if (p.w === 1 && p.so < 0.7) return; if (p.w === 3) return out.push(T.placa(k, cuadro(puntas(p)[0][0] - 14, puntas(p)[0][1], puntas(p)[1][0] + 14, puntas(p)[0][1] + 5), -0.7, 0.9, 'pista', { atras: 12 })); if (p.w === 2.5) return out.push(T.vara(k, ...puntas(p), 0.055, 't', 'acero', 0.2, { atras: 4 })); return out.push(...T.trazo(p)); }
      return out.push(...T.trazo(p));
    });
    return out;
  };
  // La guillotina de imprenta con la cartulina debajo: por donde ya cortó, la línea va llena.
  const cartulina = T => T.grupo.flatMap((p, i) => {
    const k = T.clave(p, 'ct');
    if (rect(p)) { const b = bordes(p); return tinta(p.raya) === 'o' ? [T.placa(k, cuadro(...b), 0.02, 0.1, 'cartulina', { atras: 9 }), borde(T, `${k}b`, cuadro(b[0] + 0.8, b[1] + 0.8, b[2] - 0.8, b[3] - 0.8), 'o', { g: 2.6, h: 0.105, atras: 7 })] : [T.placa(k, cuadro(b[0], b[1] - 3, b[2], b[3] + 1), 0, 0.3, 'madera', { atras: 9 }), T.placa(`${k}r`, cuadro(b[0], b[1] - 3, b[2], b[1]), 0.3, 0.42, 'acero', { atras: 8 })]; }
    if (cerrado(p)) return [T.placa(k, puntas(p), 0.26, 0.36, 'acero', { atras: 6 })];
    if (recta2(p)) { const [a, b] = puntas(p); if (p.w === 3 && Math.abs(a[0] - b[0]) > 2 && Math.abs(a[1] - b[1]) > 2) return [T.M.vara(k, T.F(...a, 0.36), T.F(...b, 0.62), 0.07, undefined, { m: 'hierro', atras: 5 }), T.M.vara(`${k}m`, T.F(a[0] + (b[0] - a[0]) * 0.6, a[1] + (b[1] - a[1]) * 0.6, 0.52), T.F(...b, 0.62), 0.12, undefined, { m: 'caucho', atras: 4 })]; if (tinta(p.raya) === 'o') return [T.hilo(k, puntas(p), 'o', { g: 1.4, op: 0.55, h: 0.108, atras: 6 })]; return [T.hilo(k, puntas(p), 't', { g: p.guion ? 2.6 : 3.6, ...(p.guion ? { guion: [6, 5] } : null), h: 0.12, atras: 3 })]; }
    return T.trazo(p);
  });
  // La balanza de dos platillos de la bodega. Cada fruta es ella misma; el número del saco, del montón o de la pesa va en su etiqueta.
  const balanza = T => {
    const G = T.grupo, out = [], F = T.F, U = T.U; let salta = 0, nb = 0;
    G.forEach((p, i) => {
      if (salta > 0) { salta--; return; } const k = T.clave(p, 'ba'), q = tinta(p.relleno), c = tinta(p.raya);
      if (p.t === 'circulo') {
        if (p.r === 9) { nb++; return out.push(disco(T, k, p.x, p.y, 10.5, 0.38, 0.42, 'papel', { atras: 4 }), aro(T, `${k}b`, p.x, p.y, 10.5, 't', { m: 'hierro', g: 3, h: 0.43, atras: 3 })); }
        if (p.r === 8) { salta = 2; return out.push(T.O.torno(k, ...F(p.x, p.y + 8, 0), [[3 * U, 0], [7 * U, 3 * U], [8 * U, 8 * U], [6.4 * U, 13 * U], [2.4 * U, 15.6 * U]], 'naranja', { atras: 3 }), ...[4, 8, 12].map((v, j) => T.hilo(`${k}r${j}`, Array.from({ length: 9 }, (_, a) => [p.x - 7.4 + a * 1.85, p.y + 8 - v + (a % 2 ? 1.5 : -1.5)]), 't', { m: 'cacao', g: 1.1, op: 0.7, h: 0.26, atras: 1 })), ...[-6, -2.4, 0, 2.4, 6].map((v, j) => T.M.globo(`${k}h${j}`, F(p.x + v * 0.15, p.y - 7, 0), F(p.x + v, p.y - 15 + Math.abs(v) * 0.5, 0), 0.06, 0.02, undefined, { m: 'hoja', atras: 2 }))); }
        if (p.r === 12) { salta = 5; return out.push(T.M.globo(k, F(p.x - 4.5, p.y, 0), F(p.x + 4.5, p.y, 0), 7.5 * U, 7.5 * U, undefined, { m: 'hoja', atras: 4 }), T.placa(`${k}p`, T.circulo(p.x, p.y, 10.6, 6.3, 26), 0.2, 0.25, 'naranja', { atras: 3 }), T.placa(`${k}h`, T.circulo(p.x, p.y, 6.4, 2.9, 20), 0.25, 0.27, 'ladrillo', { atras: 2 }), ...[-4, -1.3, 1.3, 4].map((v, j) => T.M.esfera(`${k}s${j}`, F(p.x + v, p.y, 0.28), 0.045, undefined, { m: 'noche', atras: 1 }))); }
        if (p.r === 6) return out.push(T.M.esfera(k, F(p.x, p.y, 0), 6.4 * U, undefined, { m: 'vidrio', atras: 3 }), T.M.esfera(`${k}n`, F(p.x, p.y, 0), 3 * U, undefined, { m: 'sulfato', atras: 4 }));
        return out.push(...T.trazo(p));
      }
      if (cerrado(p)) {
        const l = puntas(p), b = T.caja(l), [x] = medio(b), y = b[3];
        if (q === 't' && p.w === 2 && p.ro < 0.1) return out.push(T.placa(k, l, -0.7, 0.38, 'teja', { atras: 9 }), T.placa(`${k}p`, cuadro(b[0] + 4, b[3], b[2] - 4, b[3] + 2), -0.6, 0.3, 'hierro', { atras: 10 }));
        if (q === 't' && p.w === 2) return out.push(T.placa(k, l, -0.6, 0.45, 'acero', { atras: 6 }));
        if (q === 't' && p.ro < 0.3) { const m = p.L[0].arcos[0]; void m; return out.push(T.M.globo(k, F(x - 2.4, y - 7, 0), F(x + 2.4, y - 8.4, 0), 6.6 * U, 6.2 * U, undefined, { m: 'queso', atras: 3 }), T.M.globo(`${k}h`, F(x + 5, y - 15.5, 0), F(x - 1.5, y - 16.6, 0), 0.05, 0.07, undefined, { m: 'hoja', atras: 2 }), T.M.vara(`${k}t`, F(x + 4, y - 13, 0), F(x + 5.4, y - 16, 0), 0.03, undefined, { m: 'tabla', atras: 2 })); }
        if (q === 't') return;
        if (q === 'i') return out.push(T.placa(k, l, -0.3, 0.3, 'hierro', { atras: 4 }), T.placa(`${k}p`, [[b[0] + 2.4, y - 2.4], [b[2] - 2.4, y - 2.4], [b[2] - 5, y - 17.6], [b[0] + 5, y - 17.6]], 0.3, 0.33, 'papel', { atras: 2 }), T.vara(`${k}a`, [x - 5, b[1] - 1.6], [x + 5, b[1] - 1.6], 0.06, 't', 'hierro', 0, { atras: 5 }));
        if (p.L[0].arcos.length) { const r = (b[2] - b[0]) / 2 * U, h = 21 * U; return out.push(T.O.torno(k, ...F(x, y, 0), [[r, 0], [r * 0.93, h * 0.3], [r * 0.74, h * 0.62], [r * 0.42, h * 0.9], [0, h]], 'sal', { atras: 4 })); }
        if (q === 'o') { const w = b[2] - b[0]; return out.push(T.placa(k, [[b[0] + 1, y], [b[2] - 1, y], [b[2] + 0.5, y - 7], [b[2], y - 15], [b[2] - 7, y - 21], [b[0] + 7, y - 21], [b[0], y - 15], [b[0] - 0.5, y - 7]], -0.4, 0.4, 'yute', { atras: 4 }), T.M.globo(`${k}n`, F(x - w * 0.14, y - 23, 0), F(x + w * 0.14, y - 23, 0), 0.1, 0.1, undefined, { m: 'yute', atras: 5 }), T.placa(`${k}p`, cuadro(b[0] + 3.4, y - 18.4, b[2] - 3.4, y - 3), 0.4, 0.43, 'papel', { atras: 2 })); }
        return out.push(...T.trazo(p));
      }
      if (recta2(p)) {
        const [a, b] = puntas(p); if (p.w === 3) return out.push(T.vara(k, a, b, 0.1, 't', 'acero', 0, { atras: 8 }));
        if (Math.abs(a[1] - b[1]) < 0.1 && T.largo(a, b) > 200) return out.push(T.placa(k, cuadro(a[0] - 2, a[1], b[0] + 2, a[1] + 5), -0.8, 0.42, 'madera', { atras: 12 }));
        if (c === 'o') return; return out.push(T.vara(k, a, b, 0.05, 't', 'teja', 0.46, { atras: 1 }));
      }
      return out.push(...T.trazo(p));
    });
    return out;
  };

  // ---------- lo que se saca sin mirar ----------
  const V = 0.8, CS = Math.cos(V), SN = Math.sin(V);
  // Un redondel que mira de frente a quien mira la mesa: la etiqueta de una bolita.
  const redondel = (T, x, y, h, r, n = 24) => Array.from({ length: n }, (_, i) => { const a = 2 * PI * i / n; return T.F(x + r * Math.cos(a), y - r * Math.sin(a) * SN, h + r * Math.sin(a) * CS * T.U); });
  const bolita = (T, k, x, y, r, m, c) => { const lisa = m === 'hueso', h = 0.06, d = 0.6, e = T.U * r; return [T.M.esfera(k, T.F(x, y, h), e, undefined, { m, atras: 5 }), T.M.lamina(`${k}l`, redondel(T, x, y + e * d * CS / T.U, h + e * d * SN, r * (lisa ? 0.84 : 0.64)), undefined, { m: 'papel', a: 1, a0: 1, borde: 0, atras: 3 }), ...(c ? [T.M.linea(`${k}c`, (l => [...l, l[0]])(redondel(T, x, y + e * d * CS / T.U, h + e * d * SN, r * (lisa ? 0.94 : 0.74))), c, { g: lisa ? 3.6 : 4.4, halo: 0, atras: 2 })] : [])]; };
  // El puño del guante lleva el color de su papel; la letra va en el dorso.
  const guante = (T, k, b, dedo, m, c) => { const h = 0.02, w = b[2] - b[0], y = b[1] + 11, d = w / 4, l = [T.placa(`${k}p`, [[b[0] + 0.5, y - 2], [b[2] - 0.5, y - 2], [b[2] - 0.5, b[3] - 7], [b[0] + 0.5, b[3] - 7]], -0.12, h + 0.1, m, { atras: 6 })]; for (let i = 0; i < 4; i++) { const x = b[0] + d * (i + 0.5), a = i === 0 || i === 3 ? 1.4 : -1.6; l.push(T.vara(`${k}d${i}`, [x, y], [x, b[1] + a], d * 0.46 * T.U, 't', m, h, { atras: 5 })); } const u = dedo[0] < b[0] ? dedo[0] + 1.6 : dedo[2] - 1.6; l.push(T.vara(`${k}g`, [u < b[0] ? b[0] + 2 : b[2] - 2, dedo[3] - 1], [u, dedo[1] + 1], 0.08, 't', m, h, { atras: 7 }), T.placa(`${k}m`, cuadro(b[0] - 0.4, b[3] - 7, b[2] + 0.4, b[3] + 1), -0.14, h + 0.14, m === 'noche' ? 'piedra' : 'papel', { c, atras: 4 })); return l; };
  const DE_QUE = { R: 'teja', V: 'hoja', N: 'noche' };
  const recipiente = T => {
    const G = T.grupo, d = T.d, tipo = d.recipiente || 'tombola', caja = G.find(rect), b = bordes(caja), out = [], piso = -0.4, dice = (x, y) => { const t = T.L.find(z => z.t === 'texto' && Math.abs(z.x - x) < 5 && Math.abs(z.y - y - 5) < 3); return t ? t.partes.map(z => z.t).join('') : ''; };
    const m = { tombola: 'vidrio', cajon: 'madera', bingo: 'acero', mesa: 'madera' }[tipo];
    out.push(T.placa('me', cuadro(T.B[0] + 1, b[1] - 6, T.B[2] - 1, T.B[3] - 1), piso - 0.2, piso - 0.08, 'tabla', { atras: 30 }));
    if (tipo === 'mesa') out.push(T.placa('fo', cuadro(...b), piso, piso + 0.06, 'tela', { atras: 22 }), ...marco(T, 'ma', b, 2.6, piso, piso + 0.14, 'madera', { atras: 20 }));
    else if (tipo === 'cajon') out.push(T.placa('fo', cuadro(...b), piso, piso + 0.06, 'tabla', { atras: 22 }), ...marco(T, 'ma', b, 4, piso, 0.16, 'madera', { atras: 20 }), T.placa('jala', cuadro(b[0] + ancho(b) / 2 - 16, b[3] + 4, b[0] + ancho(b) / 2 + 16, b[3] + 7.4), -0.2, -0.02, 'bronce', { atras: 6 }));
    else if (tipo === 'bingo') { out.push(T.placa('fo', cuadro(...b), piso, piso + 0.05, 'tela', { atras: 22 }), ...marco(T, 'ma', b, 2, piso, piso + 0.1, 'hierro', { atras: 20 })); const n = 13; for (let i = 0; i <= n; i++) { const x = b[0] + (b[2] - b[0]) * i / n; for (const [y, s] of [[b[1], 1], [b[3], -1]]) out.push(T.M.linea(`al${i}${s}`, [T.F(x, y, piso), T.F(x, y + s * 0.6, piso + 0.24), T.F(x, y + s * 3, 0.06)], undefined, { m: 'acero', g: 2, halo: 0, atras: 10 })); } for (const [y, s] of [[b[1] + 3, 1], [b[3] - 3, 2]]) out.push(T.vara(`tu${s}`, [b[0], y], [b[2], y], 0.045, 't', 'acero', 0.06, { atras: 9 })); }
    else out.push(T.placa('fo', cuadro(...b), piso, piso + 0.05, 'cartulina', { atras: 22 }), ...cuadro(b[0], b[1], b[2], b[3]).map((z, i, l) => { const w = l[(i + 1) % 4]; return cara(T, `vi${i}`, [z, w, w, z], [piso, piso, 0.14, 0.14], 'vidrio', { vidrio: 0.3, atras: i === 2 ? 4 : 18 }); }), borde(T, 'vb', cuadro(...b), 't', { m: 'acero', g: 3, h: 0.14, atras: 4 }));
    void m;
    for (let i = 0; i < G.length; i++) {
      const p = G[i], k = T.clave(p, 'ob'); if (p === caja) continue; const c = color(tinta(p.raya));
      if (p.t === 'circulo') {
        if (p.r === 9) { out.push(aro(T, k, p.x, p.y, 9, 't', { m: 'acero', g: 4, h: 0.05, atras: 5 }), T.M.vara(`${k}v`, T.F(p.x, p.y, 0.05), T.F(p.x - 18, p.y, 0.05), 0.06, undefined, { m: 'acero', atras: 4 }), T.M.vara(`${k}m`, T.F(p.x - 18, p.y, 0.05), T.F(p.x - 18, p.y, 0.42), 0.1, undefined, { m: 'teja', atras: 3 })); i++; continue; }
        out.push(...bolita(T, k, p.x, p.y, p.r - 0.4, DE_QUE[dice(p.x, p.y)] || 'hueso', c)); continue;
      }
      if (rect(p)) {
        const q = bordes(p), w = Math.round(ancho(q));
        if (w === 6 && G[i + 1] && rect(G[i + 1])) { out.push(...guante(T, k, bordes(G[i + 1]), q, tinta(p.relleno) === 't' ? 'noche' : 'hueso', c)); i++; continue; }
        out.push(T.placa(k, cuadro(...q), -0.1, 0.04, 'papel', { atras: 6 }), borde(T, `${k}b`, cuadro(q[0] + 1.6, q[1] + 1.6, q[2] - 1.6, q[3] - 1.6), c || 't', { ...(c ? { g: 4 } : { m: 'teja', g: 1.4 }), h: 0.05, atras: 4 })); continue;
      }
      out.push(...T.trazo(p));
    }
    return out;
  };
  // El corcho de los cumpleaños: una tarjeta por mes y un chinche por alumno.
  const calendario = T => { const G = T.grupo, b = bordes(G[0]); return [T.placa('co', cuadro(...b), -0.12, 0, 'carton', { atras: 16 }), ...marco(T, 'cm', b, 3.4, -0.14, 0.12, 'madera', { atras: 14 }), T.placa('ct', cuadro(b[0] + 5, b[1] + 5, b[0] + 172, b[1] + 26), 0, 0.03, 'papel', { atras: 12 }), ...G.slice(1).flatMap(p => { const k = T.clave(p, 'ca'); if (rect(p)) { const q = bordes(p), c = color(tinta(p.raya)); return [T.placa(k, cuadro(...q), 0, 0.03, 'cartulina', { atras: 10 }), ...(c ? [borde(T, `${k}b`, cuadro(q[0] + 1.4, q[1] + 1.4, q[2] - 1.4, q[3] - 1.4), c, { g: 3.4, h: 0.036, atras: 8 })] : [])]; } if (p.t === 'circulo') { const c = color(tinta(p.relleno)); return [T.M.vara(`${k}v`, T.F(p.x, p.y, 0.03), T.F(p.x, p.y, 0.1), 0.05, undefined, { m: 'acero', atras: 6 }), T.M.esfera(k, T.F(p.x, p.y, 0.12), 0.165, c, { ...(c ? null : { m: 'noche' }), atras: 5 })]; } return T.trazo(p); })]; };
  // El tablero de los candados: cada llave con su fila.
  const llaves = T => { const G = T.grupo, B = T.B, out = [T.placa('ta', cuadro(B[0] + 1, B[1] + 1, B[2] - 1, B[3] - 1), -0.16, 0, 'cartulina', { atras: 20 }), ...marco(T, 'tm', [B[0] + 1, B[1] + 1, B[2] - 1, B[3] - 1], 2.4, -0.18, 0.08, 'madera', { atras: 18 })]; G.forEach((p, i) => { const k = T.clave(p, 'ca'); if (rect(p)) { const b = bordes(p), x = medio(b)[0]; return out.push(T.placa(k, cuadro(...b), 0.02, 0.24, 'bronce', { atras: 6 }), disco(T, `${k}o`, x, b[1] + 4.4, 1.8, 0.24, 0.25, 'noche', { atras: 4 }), T.placa(`${k}u`, cuadro(x - 0.8, b[1] + 5, x + 0.8, b[3] - 1.8), 0.24, 0.25, 'noche', { atras: 4 })); } if (p.t === 'circulo') return out.push(aro(T, k, p.x, p.y, p.r, 't', { m: 'bronce', g: 4, h: 0.06, atras: 5 })); if (recta2(p)) return out.push(p.w === 1 ? T.hilo(k, puntas(p), 't', { g: 1.4, op: 0.6, h: 0.01, atras: 8 }) : T.vara(k, ...puntas(p), 0.05, 't', 'bronce', 0.06, { atras: 5 })); return out.push(...p.L.map((s, j) => T.hilo(`${k}-${j}`, s.pts, 't', { m: 'acero', g: 5, h: 0.12, atras: 7 }))); }); return out; };

  // ---------- el dominó, los dados y los fósforos ----------
  const domino = T => { const G = T.grupo, out = []; G.forEach((p, i) => { const k = T.clave(p, 'do'), ten = p.op < 0.6; if (rect(p)) { const b = bordes(p); if (p.guion) return out.push(...T.trazo(p)); if (p.raya) { const c = color(tinta(p.raya)); return out.push(T.placa(k, cuadro(...b), 0, ten ? 0.05 : 0.17, ten ? 'piedra' : 'hueso', { atras: 9, ...(ten ? { op: 0.55 } : null) }), ...(c ? [borde(T, `${k}b`, cuadro(b[0] + 0.8, b[1] + 0.8, b[2] - 0.8, b[3] - 0.8), c, { g: 3, h: 0.175, atras: 7 })] : [])); } return out.push(T.placa(k, cuadro(...b), 0.17, 0.176, undefined, { c: tinta(p.relleno), atras: 8, sinFilo: true, op: 0.45 })); } if (p.t === 'circulo') return out.push(T.M.esfera(k, T.F(p.x, p.y, ten ? 0.05 : 0.17), Math.max(0.045, p.r * T.U), undefined, { m: 'noche', sinSombra: true, atras: 5, ...(ten ? { op: 0.5 } : null) })); if (recta2(p)) return out.push(T.hilo(k, puntas(p), color(tinta(p.raya)) || 't', { ...(color(tinta(p.raya)) ? null : { m: 'bronce' }), g: 2.2, op: ten ? 0.5 : 1, h: ten ? 0.055 : 0.178, atras: 6 })); return out.push(...T.trazo(p)); }); return out; };
  // Los dados: la figura ya trae cada cara con su punto de vista; aquí cada una va a su profundidad.
  const dados = (T, mem) => {
    const G = T.grupo, out = [], ju = T.q.pieza && T.d.escena === 'rueda', cel = G.filter(p => cerrado(p) && p.ro < 0.08 && p.raya && !G.some(z => z !== p && cerrado(z) && !z.raya && JSON.stringify(z.L[0].pts) === JSON.stringify(p.L[0].pts))), y0 = Math.max(...G.filter(cerrado).flatMap(p => puntas(p).map(z => z[1]))), fl = flechas(G), hondo = y => -(y0 - y) * T.U * 1.5; let act = null, base = 0, frente = null; mem.T = T; mem.hondo = ju ? hondo : null; mem.cel = cel.map(p => T.caja(puntas(p)));
    G.forEach((p, i) => {
      const k = T.clave(p, 'da'); if (fl.has(p)) return out.push(...flecha(T, p, hondo(puntas(p)[0][1]) + 0.05, { atras: 9 }));
      if (rect(p)) { const b = bordes(p), h = -52 * T.U * 0.9; return out.push(T.placa(k, cuadro(...b), h - 0.12, h, 'ladrillo', { atras: 16 })); }
      if (cel.includes(p)) { const l = puntas(p), hs = l.map(z => hondo(z[1])); return out.push(cara(T, k, l, hs, ju ? 'cartulina' : 'madera', { atras: 14 }), T.M.linea(`${k}b`, [...l, l[0]].map((z, j) => T.F(z[0], z[1], hs[j % 4] + 0.01)), undefined, { m: 'tabla', g: 2, halo: 0, atras: 13 })); }
      if (cerrado(p)) {
        if (!p.raya) return; const l = puntas(p), hz = Math.abs(l[0][1] - l[1][1]) < 0.05, vt = Math.abs(l[0][0] - l[3][0]) < 0.05, c = color(tinta(p.relleno)), tipo = hz && vt ? 'f' : hz ? 'a' : 'd';
        if (tipo === 'f') { frente = T.caja(l); base = ju ? hondo(frente[3]) : 0; } const e = 1.15, hs = tipo === 'f' ? [base, base, base, base] : tipo === 'a' ? [base - e, base - e, base, base] : [base, base - e, base - e, base]; act = { l, hs, tipo };
        return out.push(cara(T, k, l, hs, c ? 'papel' : 'hueso', { atras: 7 }), ...(c ? [T.M.lamina(`${k}t`, l.map((z, j) => T.F(z[0], z[1], hs[j] + 0.004)), c, { a: 0.36, a0: 0.36, borde: 0, atras: 6 })] : []), T.M.linea(`${k}b`, [...l, l[0]].map((z, j) => T.F(z[0], z[1], hs[j % 4] + 0.006)), undefined, { m: 'piedra', g: 1.6, halo: 0, atras: 5 }));
      }
      if (p.t === 'circulo' && act) {
        // El punto, pintado en su cara: un redondel con la misma inclinación.
        const { l, hs } = act, ux = l[1][0] - l[0][0], uy = l[1][1] - l[0][1], vx = l[3][0] - l[0][0], vy = l[3][1] - l[0][1], D = ux * vy - uy * vx, dx = p.x - l[0][0], dy = p.y - l[0][1], u = (dx * vy - dy * vx) / D, v = (ux * dy - uy * dx) / D, r = 0.085, en = (a, b) => T.F(l[0][0] + a * ux + b * vx, l[0][1] + a * uy + b * vy, hs[0] + a * (hs[1] - hs[0]) + b * (hs[3] - hs[0]) + 0.01);
        return out.push(T.M.lamina(k, Array.from({ length: 14 }, (_, j) => en(u + r * Math.cos(j * PI / 7), v + r * Math.sin(j * PI / 7))), undefined, { m: 'noche', a: 1, a0: 1, borde: 0, atras: 4 }));
      }
      return out.push(...T.trazo(p));
    });
    return out;
  };
  const fosforos = T => { const G = T.grupo, out = []; G.forEach(p => { const k = T.clave(p, 'fo'); if (rect(p)) return out.push(T.M.lamina(k, puntas(p).map(z => T.F(z[0], z[1], 0.02)), color(tinta(p.relleno)), { a: 0.4, a0: 0.4, borde: 0, atras: 14 })); if (p.guion) return out.push(...T.trazo(p)); if (recta2(p)) { if (p.w !== 3) return; const c = color(tinta(p.raya)); return out.push(T.vara(k, ...puntas(p), 0.075, c || 't', 'hueso', 0.1, { atras: 6 })); } if (p.t === 'circulo') return out.push(T.M.esfera(k, T.F(p.x, p.y, 0.1), 0.115, color(tinta(p.relleno)), { ...(color(tinta(p.relleno)) ? null : { m: 'teja' }), atras: 4 })); return out.push(...T.trazo(p)); }); return out; };

  // ---------- las rutas y las cajas ----------
  const ficha = (T, k, p, h, m) => { const c = tinta(p.raya); return [disco(T, k, p.x, p.y, p.r, h, h + 0.05, m || 'papel', { atras: 5 }), aro(T, `${k}b`, p.x, p.y, p.r - 0.6, c || 't', { g: c && c !== 't' ? 4 : 2, ...(p.guion ? { guion: [6, 4] } : null), h: h + 0.056, atras: 4 })]; };
  const TECHO = ['teja', 'sulfato', 'queso'], MURO = ['pared', 'adobe', 'cartulina'];
  const barrio = T => {
    const out = []; let n = 0; const base = [T.placa('su', cuadro(T.B[0] + 1, T.B[1] + 1, T.B[2] - 1, T.B[3] - 1), -0.12, 0, 'losa', { atras: 30 })], obra = [], calles = [], fichas = [];
    T.suelto.forEach(p => {
      const k = T.clave(p, 'ba');
      if (rect(p)) { const b = bordes(p), [x, y] = medio(b), w = ancho(b), j = n++, nombre = T.L.some(z => z.t === 'texto' && z.x > b[0] - 4 && z.x < b[2] + 12 && z.y > b[1] && z.y < b[3] + 8); base.push(T.placa(k, cuadro(...b), 0, 0.05, j % 4 === 2 ? 'pasto' : 'piedra', { atras: 20 })); if (nombre) return; if (j % 4 === 2) obra.push(...T.O.arbol(`${k}a`, T.F(x - w * 0.18, y + 4, 0.05), 0.42), ...T.O.arbol(`${k}b`, T.F(x + w * 0.2, y + 8, 0.05), 0.36)); else obra.push(...T.O.casa(`${k}c`, T.F(x, y + 3, 0.05), Math.min(0.66, w * T.U * 0.66), { techo: TECHO[j % 3], muro: MURO[(j + 1) % 3], h: 0.26, techo2: 0.24 })); return; }
      if (p.t === 'circulo') { if (p.r <= 5) return calles.push(disco(T, k, p.x, p.y, 4.6, 0.02, 0.06, 'noche', { atras: 9 })); if (!p.relleno) return fichas.push(aro(T, k, p.x, p.y, p.r, tinta(p.raya), { g: 4, h: 0.09, atras: 4 })); return fichas.push(...ficha(T, k, p, 0.05)); }
      if (recta2(p)) { const c = color(tinta(p.raya)); if (p.w === 4) return calles.push(...T.cinta(k, puntas(p), 9, 0.004, 0.02, p.so < 0.4 ? 'piedra' : 'pista', { sinFilo: true, punta: 3, atras: 15 }), T.hilo(`${k}l`, puntas(p), 't', { m: 'tiza', g: 1.2, op: 0.7, guion: [4, 5], h: 0.024, atras: 14 })); if (p.w === 5) return calles.push(T.vara(k, ...puntas(p), 0.085, c || 't', null, 0.06, { atras: 8 })); if (p.w === 3) return fichas.push(T.hilo(k, puntas(p), c, { g: 4, h: 0.12, atras: 2 })); }
      return fichas.push(...T.trazo(p));
    });
    out.push(['el barrio', base], ['las casas', obra], ['las calles', calles]); if (fichas.length) out.push(['las fichas de cada esquina', fichas]); return out.filter(z => z[1].length);
  };
  const casa = T => { const b = T.caja(T.grupo.flatMap(p => p.L.flatMap(s => s.pts))); return T.O.casa('ca', T.F((b[0] + b[2]) / 2, b[3] - 5, 0), 0.66, { techo: 'teja', muro: 'queso', h: 0.3, techo2: 0.3 }); };
  const colegio = T => { const b = T.caja(T.grupo.filter(p => p.L[0].pts.length === 4).flatMap(p => puntas(p))), x = (b[0] + b[2]) / 2, y = b[3] - 3; return [T.placa('co', cuadro(b[0], b[3] - 9, b[2], b[3]), 0, 0.32, 'cartulina', { atras: 9 }), T.placa('ct', cuadro(b[0] - 1.4, b[3] - 10, b[2] + 1.4, b[3] + 1), 0.32, 0.38, 'ladrillo', { atras: 8 }), ...[-8, 5].map((v, i) => cara(T, `cv${i}`, [[x + v, b[3] + 0.1], [x + v + 4, b[3] + 0.1], [x + v + 4, b[3] + 0.1], [x + v, b[3] + 0.1]], [0.12, 0.12, 0.24, 0.24], 'noche', { atras: 6 })), T.M.vara('cm', T.F(x, y - 3, 0.38), T.F(x, y - 3, 0.72), 0.03, undefined, { m: 'acero', atras: 5 }), cara(T, 'cb', [[x, y - 3], [x + 7, y - 3], [x + 7, y - 3], [x, y - 3]], [0.72, 0.72, 0.56, 0.56], 'ladrillo', { atras: 4 })]; };
  const pueblos = T => { const B = T.B, so = T.suelto; return [['el campo', [T.placa('su', cuadro(B[0] + 1, B[1] - 4, B[2] - 1, B[3] - 1), -0.12, 0, 'pasto', { atras: 30 }), ...so.filter(p => p.t === 'trazo').map(p => T.hilo(T.clave(p, 'ca'), puntas(p), 't', { m: 'arena', g: 9, h: 0.01, atras: 14 }))]], ['los caminos', so.filter(p => p.t === 'trazo').map(p => T.hilo(T.clave(p, 'cc'), puntas(p), tinta(p.raya), { g: 4, h: 0.03, atras: 10 }))], ['los pueblos', so.filter(p => p.t === 'circulo').flatMap(p => { const k = T.clave(p, 'pu'); return [disco(T, k, p.x, p.y, p.r, 0, 0.07, 'losa', { atras: 9 }), ...T.O.casa(`${k}a`, T.F(p.x - 6.6, p.y + 3, 0.07), 0.36, { techo: 'teja', muro: 'pared' }), ...T.O.casa(`${k}b`, T.F(p.x + 6.4, p.y + 5, 0.07), 0.38, { techo: 'oxido', muro: 'queso', h: 0.3 })]; })]]; };
  // La reja de juegos: cada vértice a su profundidad, y su número con él.
  const reja = (T, mem) => {
    const d = T.d, C = T.suelto.filter(p => p.t === 'circulo'), vs = []; let i = 0; for (let x = 0; x <= d.a; x++) for (let y = 0; y <= d.b; y++) for (let z = 0; z <= d.c; z++) { const p = C[i++]; if (p) vs.push({ p, y, x0: p.x, y0: p.y }); }
    const paso = 1.5, h = v => -v.y * paso, cerca = z => vs.reduce((a, v) => { const l = T.largo([v.x0, v.y0], z); return l < a[0] ? [l, v] : a; }, [1e9, null]), H = z => { const [l, v] = cerca(z); return l < 16 && v ? h(v) : 0; }, tubos = [], nudos = []; mem.letra = p => { const [l, v] = cerca([p.x, p.y - 5]); return l < 4 && v ? T.F(p.x, p.y - p.tam * 0.35, h(v) + 0.12) : p.partes.map(z => z.t).join('') === 'B' ? T.F(p.x, p.y - p.tam * 0.35, -d.b * paso) : null; };
    T.suelto.forEach(p => { const k = T.clave(p, 're'); if (recta2(p)) { const [a, b] = puntas(p), c = color(tinta(p.raya)), pa = T.F(...a, H(a)), pb = T.F(...b, H(b)); if (c === 'h') { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], hh = H(m); return nudos.push(T.hilo(k, [a, b], c, { g: 4, h: hh + 0.1, atras: 2 })); } if (p.guion) return tubos.push(T.M.linea(k, [pa, pb], undefined, { m: 'acero', g: 2.6, halo: 0, guion: [6, 5], op: 0.8, atras: 14 })); return tubos.push(T.M.vara(k, pa, pb, c ? 0.1 : 0.055, c, { ...(c ? null : { m: p.so < 0.5 ? 'piedra' : 'acero' }), atras: c ? 6 : 10 })); }
      if (p.t === 'circulo') { const v = vs.find(z => z.p === p), hh = v ? h(v) : 0; if (p.r <= 5) return nudos.push(T.M.esfera(k, T.F(p.x, p.y, hh), 0.12, undefined, { m: 'hierro', atras: 5 })); return nudos.push(...ficha(T, k, p, hh + 0.06).map(b => Object.assign(b, { atras: b.atras - (v ? 0.1 * (d.b - v.y) : 0) }))); }
      return nudos.push(...T.trazo(p)); });
    return [['la reja de tubos', tubos], ['las uniones', nudos]].filter(z => z[1].length);
  };
  const hormiga = T => T.grupo.map(p => { const k = T.clave(p, 'ho'); if (p.t === 'circulo') return p.ry && p.ry !== p.r ? T.M.globo(k, T.F(p.x - (p.r - p.ry), p.y, 0.1), T.F(p.x + (p.r - p.ry), p.y, 0.1), p.ry * T.U, p.ry * T.U * 0.92, undefined, { m: 'cacao', atras: 3 }) : T.M.esfera(k, T.F(p.x, p.y, 0.1), p.r * T.U, undefined, { m: 'cacao', atras: 3 }); return T.hilo(k, puntas(p), 't', { m: 'cacao', g: 2, h: 0.05, atras: 5 }); });
  const cartel = T => { const p = T.grupo.find(rect); return p ? [T.placa('ca', cuadro(...bordes(p)), -0.12, 0, 'carton', { atras: 20 }), ...marco(T, 'cm', bordes(p), 3, -0.14, 0.1, 'madera', { atras: 18 })] : []; };
  const letras = p => p.t === 'circulo' ? 'ficha' : 'hilo';
  // La pila de cajas de cartón, una por una, y las vistas armadas con cubos de su color.
  const pila = T => {
    const M = T.d.alturas, Q = T.grupo, b = bordes(Q.find(rect)), f = M.length, c = M[0].length, hm = T.d.hmax || 4, s = 32, k = 0.5, q = 0.4, ox = b[0] + 6, oy = b[1] + 2, e = s * T.U * 0.9, out = [T.placa('pi', cuadro(b[0], b[1], b[2], b[3]), -e * f - 0.2, 0.2, 'tabla', { atras: 20 })], P = (x, dd, z) => [...[ox + s * (x + k * dd), oy - s * (z + q * dd)], -e * dd]; let n = 0;
    for (let dd = f - 1; dd >= 0; dd--) for (let z = 0; z < hm; z++) for (let j = 0; j < c; j++) { if (M[f - 1 - dd][j] <= z) continue; const g = 0.02, v = [[j + g, dd + g, z], [j + 1 - g, dd + g, z], [j + 1 - g, dd + 1 - g, z], [j + g, dd + 1 - g, z], [j + g, dd + g, z + 1 - g], [j + 1 - g, dd + g, z + 1 - g], [j + 1 - g, dd + 1 - g, z + 1 - g], [j + g, dd + 1 - g, z + 1 - g]].map(a => T.F(...P(...a))), at = 12 - (f - 1 - dd) * 3 - z - j * 0.2; out.push(T.M.poli(`cj${f - 1 - dd}-${j}-${z}`, v, undefined, { m: 'carton', caras: [[0, 1, 5, 4], [1, 2, 6, 5], [4, 5, 6, 7], [3, 0, 4, 7], [2, 3, 7, 6], [3, 2, 1, 0]], atras: at }), T.M.lamina(`ci${n++}`, [[j + 0.42, dd, z + 1], [j + 0.58, dd, z + 1], [j + 0.58, dd, z + 0.62], [j + 0.42, dd, z + 0.62]].map(a => { const w = P(...a); return T.F(w[0], w[1], w[2] + 0.01); }), undefined, { m: 'yute', a: 0.9, a0: 0.9, borde: 0, atras: at - 0.1 }), T.M.lamina(`ct${n}`, [[j + 0.42, dd, z + 1], [j + 0.58, dd, z + 1], [j + 0.58, dd + 1, z + 1], [j + 0.42, dd + 1, z + 1]].map(a => { const w = P(...a); return T.F(w[0], w[1] - 0.2, w[2]); }), undefined, { m: 'yute', a: 0.9, a0: 0.9, borde: 0, atras: at - 0.1 })); }
    return out;
  };
  const planta = T => { const R = T.grupo.map(bordes), b = [Math.min(...R.map(z => z[0])), Math.min(...R.map(z => z[1])), Math.max(...R.map(z => z[2])), Math.max(...R.map(z => z[3]))]; return [T.placa('pl', cuadro(...b), -0.14, -0.02, 'madera', { atras: 16 }), ...marco(T, 'pm', b, 3, -0.16, 0.12, 'tabla', { atras: 14 }), ...T.grupo.map(p => { const q = bordes(p), c = color(tinta(p.relleno)), k = T.clave(p, 'pc'); return [T.placa(k, cuadro(q[0] + 1.4, q[1] + 1.4, q[2] - 1.4, q[3] - 1.4), -0.02, 0.05, 'carton', { atras: 10 }), T.placa(`${k}p`, cuadro(q[0] + 6, q[1] + 6, q[2] - 6, q[3] - 6), 0.05, 0.06, 'papel', { atras: 8, sinFilo: true }), ...(c ? [borde(T, `${k}b`, cuadro(q[0] + 2.4, q[1] + 2.4, q[2] - 2.4, q[3] - 2.4), c, { g: 4, h: 0.07, atras: 6 })] : [])]; }).flat()]; };
  const vista = (T, p) => { const k = T.clave(p, 'vi'); if (rect(p)) { const b = bordes(p), c = color(tinta(p.relleno)); return c ? [T.placa(k, cuadro(b[0] + 0.4, b[1] + 0.4, b[2] - 0.4, b[3] - 0.4), -0.25, 0.12, undefined, { c, atras: 7 })] : [T.placa(k, cuadro(...b), 0, 0.05, 'papel', { atras: 9 }), borde(T, `${k}b`, cuadro(...b), 't', { g: 1.4, h: 0.055, atras: 8 })]; } if (recta2(p)) return [T.placa(k, cuadro(puntas(p)[0][0], puntas(p)[0][1], puntas(p)[1][0], puntas(p)[0][1] + 3), -0.4, 0.3, 'madera', { atras: 9 })]; return null; };
  // El cartón: cada cuadro a su profundidad; el que se nombra con color lleva el borde de ese color.
  const carton = (T, mem) => {
    const d = T.d, corte = corteDe(T), Vm = [0.42, -0.62, 0.66], vis = (d.caras || []).filter(c => ve(c, corte)), prof = c => (d.plano ? 0 : c.p.reduce((a, p) => a + p[0] * Vm[0] + p[1] * Vm[1] + p[2] * Vm[2], 0) / 4), or = vis.map((c, i) => ({ c, i })).sort((a, b) => prof(a.c) - prof(b.c) || a.i - b.i), Q = T.grupo.filter(p => p.raya), out = []; mem.caras = [];
    or.forEach(({ c, i }, j) => { const p = Q[j]; if (!p) return; const l = puntas(p), m0 = [l.reduce((s, v) => s + v[0], 0) / 4, l.reduce((s, v) => s + v[1], 0) / 4], t = color(tinta(p.raya)), hs = d.plano ? [0.06, 0.06, 0.06, 0.06] : c.p.map(z => -z[1] * 1.25), at = 14 - j; mem.caras.unshift({ m0, h: hs.reduce((s, v) => s + v, 0) / 4 }); if (d.plano) out.push(T.placa(`cc${i}`, l, 0, 0.06, t ? 'papel' : 'carton', { atras: at })); else out.push(cara(T, `cc${i}`, l, hs, t ? 'papel' : 'carton', { atras: at })); out.push(T.M.linea(`cb${i}`, [...l, l[0]].map((z, n) => { const m = [l.reduce((s, v) => s + v[0], 0) / 4, l.reduce((s, v) => s + v[1], 0) / 4], e = t ? 0.05 : 0; return T.F(z[0] + (m[0] - z[0]) * e, z[1] + (m[1] - z[1]) * e, hs[n % 4] + 0.01); }), t, { ...(t ? null : { m: 'cacao' }), g: t ? 5 : 2, halo: 0, atras: at - 0.4 })); });
    return out;
  };

  // ---------- qué figura se arma con qué ----------
  const nada = () => [];
  const de = q => {
    const d = q.datos, mem = {}, plano = { vuelca: V, h: 0.1, margen: 8 }, pie = { pie: true, vuelca: 0.14, fondo: 1.2, margen: 8 };
    if (q.pieza === 'rm-ruedas') { const objetos = {}; for (const n of ['manivela', 'motor', 'bici', 'torno', 'pozo', 'carcasa']) objetos[n] = nada; let F = null; return { ...pie, vuelca: 0.16, h: 0.5, mueve: (p, z) => (/^pasan |pasan$/.test(z) ? [0, -7] : /^(Por|Pasaron) /.test(z) ? [0, 10] : d.objeto === 'bici' && /^piñón/.test(z) ? [-4, -9] : null), objetos, antes: T => { F = flechas(T.L); return ruedas(T); }, suelto: (p, T) => (F && F.has(p) ? flecha(T, p, 0.4, { atras: -4 }, [0, 1, 2].some(i => { const z = T.L[T.L.indexOf(p) - i]; return z && z.t === 'trazo' && z.L[0].arcos.length === 1; }) ? -4.5 : 0) : []) }; }
    if (q.pieza === 'rm-pesadas') {
      if (d.escena === 'soga') return d.postes && !d.cerrada ? { ...pie, objetos: { soga } } : { ...plano, vuelca: d.postes ? 0.62 : V, h: 0.2, objetos: { soga }, suelo: d.postes ? undefined : 'madera' };
      if (d.escena === 'cartulina') return { ...plano, objetos: { cartulina }, suelo: 'piedra' };
      return { ...pie, h: 0.4, objetos: { balanza } };
    }
    if (q.pieza === 'rm-certeza') { const o = d.escena === 'casilleros' ? { calendario } : d.escena === 'llaves' ? { llaves } : { [d.recipiente || 'tombola']: recipiente }; return { ...plano, ...(d.escena === 'recipiente' ? { h: 0.06 } : { vuelca: 0.95, h: 0.06 }), objetos: o, mueve: (p, z, L) => { const c = L.find(rect); if (d.escena === 'llaves' && /^= /.test(z)) return [9, 0]; if (d.escena === 'llaves' && d.llaves > 6 && /^Llave/.test(z)) return [-2, 0]; return d.escena !== 'llaves' && c && p.y > bordes(c)[3] && !(d.salieron || d.reserva) ? [0, 5] : null; }, letra: (p, z) => (d.escena === 'llaves' ? { clavada: true, ...((d.llaves || 0) > 6 ? { tam: /^Llave/.test(z) ? 11 : 12 } : null) } : d.escena === 'recipiente' && z.length < 3 ? { clavada: true } : null) }; }
    if (q.pieza === 'rm-juegos') return d.escena === 'domino' ? { ...plano, vuelca: 0.86, h: 0.19, objetos: { domino }, suelo: 'tabla' } : d.escena === 'cerillas' ? { ...plano, h: 0.1, objetos: { cerillas: fosforos }, suelo: 'tabla' } : { ...pie, vuelca: 0.12, objetos: { dados: T => dados(T, mem), rueda: T => dados(T, mem) }, letra: p => (mem.hondo && mem.cel.some(b => p.x > b[0] && p.x < b[2] && p.y - 5 > b[1] && p.y - 5 < b[3]) ? { p: mem.T.F(p.x, p.y - p.tam * 0.35, mem.hondo(p.y - 5) + 0.02) } : null) };
    const m = d.modo || 'cuadras';
    if (m === 'cuadras') return { ...plano, vuelca: 0.66, h: 0.12, objetos: { casa, colegio }, antes: barrio, suelto: nada };
    if (m === 'red') return { ...plano, vuelca: 0.7, h: 0.08, objetos: { pueblo: nada }, antes: pueblos, suelto: nada };
    if (m === 'caja') return { ...pie, vuelca: 0.12, objetos: { hormiga }, antes: T => reja(T, mem), suelto: nada, letra: p => { const w = mem.letra && mem.letra(p); return w ? { p: w } : null; } };
    if (m === 'letras') return { ...plano, vuelca: 0.9, h: 0.1, objetos: { cartel }, suelto: (p, T) => (letras(p) === 'ficha' ? ficha(T, T.clave(p, 'le'), p, 0.04, 'hueso') : [T.hilo(T.clave(p, 'li'), puntas(p), 't', { m: 'teja', g: 2.6, h: 0.03, atras: 9 })]) };
    if (m === 'pila') return { ...pie, vuelca: 0.16, objetos: { pila, planta }, suelto: (p, T) => vista(T, p) };
    return { ...(d.plano ? { ...plano, vuelca: 0.95 } : { ...pie, vuelca: 0.12 }), objetos: { carton: T => { mem.T = T; return carton(T, mem); } }, letra: p => { const v = !d.plano && (mem.caras || []).find(z => Math.hypot(z.m0[0] - p.x, z.m0[1] + 6 - p.y) < 6); return v ? { p: mem.T.F(p.x, p.y - p.tam * 0.35, v.h + 0.02) } : null; }, suelo: d.plano ? 'madera' : undefined };
  };
  return { de };
});
