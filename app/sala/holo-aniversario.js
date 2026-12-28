/*
 * El aniversario del colegio (docs/holograma.md, «Taller del aniversario»): los objetos con que se deduce y se prueba. La banca
 * con las pelotas y el tablero, la quena, el charango y el bombo con su combi, los aros en el patio, la cisterna en la calle, las
 * fotos de la familia; los fósforos, la torta, las chapitas, las latas, la calculadora y la pulsera; el cuaderno, la pizarra y el
 * afiche con sus datos; y las tarjetas, los globos, la ventana, las mochilas y el podio de quienes dicen la verdad o mienten.
 * Va después de holo-plano.js y holo-fichero.js: los rótulos y su sitio los pone el primero; del segundo salen las herramientas.
 *
 *   Holo.aniversario.de(q, fichero)   cómo se mira la figura y con qué se arma, según su pieza y su escena
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { aniversario: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PELO = ['carbon', 'cacao', 'teja', 'carbon', 'cacao', 'carbon'], ROPA = ['tela', 'jabon', 'burro', 'arena', 'piedra', 'mojada'], corteDe = q => (q.estado || {}).corte || 0;
  let U;   // las herramientas del fichero
  // Un rótulo nuevo, con su clave fija: así no parpadea cuando cambia un control.
  const rotulo = (n, x, y, z, o = {}) => ({ t: 'texto', obj: o.obj || '', x, y, tam: o.tam || 14, peso: o.peso || 500, ancla: o.ancla || 'start', c: o.c || 't', op: o.op || 1, partes: [{ t: z }], n: `_${n}`, letra: { clavada: true, ...o.letra } });
  // Varios parches planos en un solo cuerpo: [[x, y, h], …] cada uno, mirando hacia quien ve.
  const parches = (T, k, lista, m, o) => { const v = [], caras = []; lista.forEach(l => { const a = l.reduce((s, p, i) => { const z = l[(i + 1) % l.length]; return s + p[0] * z[1] - z[0] * p[1]; }, 0), w = a > 0 ? l.slice().reverse() : l; caras.push(w.map((p, i) => v.length + i)); v.push(...w.map(p => T.F(p[0], p[1], p[2]))); }); return T.M.poli(k, v, o && o.c, { ...(o && o.c ? null : { m }), sinFilo: true, ...o, caras }); };

  // ---------- las cosas ----------
  const COSA = {
    futbol: (T, k, x, y, s, h = 0, o) => { const r = s / 2, en = (a, b) => [x + a * r, y + b * r, h + r * T.U * Math.sqrt(Math.max(0, 1 - a * a - b * b)) + 0.012], P = (d, t) => en(d * Math.cos(t), d * Math.sin(t)), g = i => -Math.PI / 2 + i * 2 * Math.PI / 5; return [T.M.esfera(k, T.F(x, y, h), r * T.U, undefined, { m: 'leche', atras: 4, ...o }), parches(T, `${k}p`, [[0, 1, 2, 3, 4].map(i => P(0.4, g(i))), ...[0, 1, 2, 3, 4].map(i => { const t = g(i) + Math.PI / 5; return [P(0.68, t), P(0.94, t - 0.36), P(0.985, t), P(0.94, t + 0.36)]; })], 'noche', { atras: 2, ...o })]; },
    voley: (T, k, x, y, s, h = 0, o) => { const r = s / 2, arco = (a0, a1, b) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, px = (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * 0.96 + b[0] * 4 * t * (1 - t), py = (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * 0.96 + b[1] * 4 * t * (1 - t); return T.F(x + px * r, y + py * r, h + r * T.U * Math.sqrt(Math.max(0, 1 - px * px - py * py)) + 0.014); }); return [T.M.esfera(k, T.F(x, y, h), r * T.U, undefined, { m: 'queso', atras: 4, ...o }), ...[arco(-2.6, 0.5, [0.12, -0.34]), arco(-1.2, 2, [-0.3, 0.02]), arco(1.9, -0.25, [0.02, 0.2])].map((l, i) => T.M.linea(`${k}l${i}`, l, undefined, { m: 'noche', g: s > 15 ? 1.8 : 1.3, halo: 0, atras: 2, ...o }))]; },
    ajedrez: (T, k, x, y, s, h = 0, o) => { const r = s / 2, c = s / 4, out = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) out.push(U.cuadro(x - r + i * c, y - r + j * c, x - r + (i + 1) * c, y - r + (j + 1) * c).map(p => [...p, h + 0.09])); return [T.placa(k, U.cuadro(x - r - s * 0.06, y - r - s * 0.06, x + r + s * 0.06, y + r + s * 0.06), h - 0.05, h + 0.08, 'hueso', { atras: 4, ...o }), parches(T, `${k}p`, out, 'cacao', { atras: 2, ...o })]; },
    quena: (T, k, x, y, s, h = 0, o) => { const a = [x - s * 0.12, y + s * 0.42], b = [x + s * 0.12, y - s * 0.42]; return [T.vara(k, a, b, Math.max(0.05, s * 0.11 * T.U), 't', 'queso', h, { atras: 4, ...o }), ...[0.3, 0.48, 0.66].map((t, i) => T.M.esfera(`${k}h${i}`, T.F(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h + s * 0.09 * T.U), Math.max(0.018, s * 0.045 * T.U), undefined, { m: 'noche', atras: 2, ...o }))]; },
    charango: (T, k, x, y, s, h = 0, o) => { const w = s * T.U; return [T.vara(`${k}m`, [x, y], [x, y - s * 0.4], w * 0.05, 't', 'cacao', h, { atras: 5, ...o }), T.placa(`${k}c`, U.cuadro(x - s * 0.1, y - s * 0.52, x + s * 0.1, y - s * 0.36), h - 0.03, h + 0.05, 'cacao', { atras: 4, ...o }), U.disco(T, k, x, y + s * 0.25, s * 0.27, h - 0.08, h + 0.08, 'madera', { atras: 4, ...o }), U.disco(T, `${k}a`, x, y + s * 0.02, s * 0.2, h - 0.08, h + 0.085, 'madera', { atras: 4, ...o }), U.disco(T, `${k}b`, x, y + s * 0.17, s * 0.085, h + 0.085, h + 0.095, 'noche', { atras: 2, sinFilo: true, ...o })]; },
    bombo: (T, k, x, y, s, h = 0, o) => { const w = s * T.U / 2, H = w * 1.24, p = T.F(x, y + s * 0.4, h); return [T.O.torno(k, ...p, [[w, 0], [w, H]], undefined, { m: 'ladrillo', atras: 4, ...o }), T.O.torno(`${k}t`, p[0], p[1], p[2] + H, [[w * 1.04, 0], [w * 1.04, w * 0.14]], undefined, { m: 'hueso', atras: 3, ...o }), T.M.linea(`${k}z`, [0, 1, 2, 3, 4, 5, 6].map(i => { const a = -0.42 * Math.PI + i * 0.14 * Math.PI; return [p[0] + w * 1.02 * Math.sin(a), p[1] - w * 1.02 * Math.cos(a), p[2] + (i % 2 ? H * 0.94 : H * 0.08)]; }), undefined, { m: 'leche', g: 1.4, halo: 0, atras: 2, ...o })]; },
  };
  // Un alumno de pie, de frente. y: el suelo; s: su tamaño (1 = 47 px). El peinado lo distingue, como en la figura.
  const nino = (T, k, x, y, i, s = 1, o = {}) => {
    const X = v => x + v * s, Y = v => y + (v - 95) * s, w = s * T.U, pe = PELO[i % 6], out = [T.placa(`${k}r`, U.redondo([X(-10), Y(50), X(10), Y(82)], 6 * s), -0.16 * s, 0.16 * s, ROPA[i % 6], { atras: 7 }), T.M.esfera(`${k}c`, T.F(x, Y(39), 0), 9 * w, undefined, { m: 'piel', atras: 5 }), T.O.torno(`${k}q`, ...T.F(x, Y(37.6), -0.02), [[9.4 * w, 0], [8.4 * w, 4.6 * w], [4.4 * w, 8.6 * w], [0, 9.8 * w]], undefined, { m: i % 6 === 2 ? 'ladrillo' : pe, atras: 4 }), ...[-3, 3].map((a, j) => T.M.esfera(`${k}o${j}`, T.F(X(a), Y(41), 8.4 * w), 1.1 * w, undefined, { m: 'noche', atras: 3 })), ...[-1, 1].flatMap((a, j) => [T.vara(`${k}p${j}`, [X(a * 4), Y(80)], [X(a * 5), Y(94)], 2.4 * w, 't', 'noche', 0, { atras: 9 }), T.vara(`${k}m${j}`, [X(a * 10), Y(55)], [X(a * 14.4), Y(71)], 2 * w, 't', 'piel', 0, { atras: 8 })])];
    if (i % 6 === 0) out.push(T.vara(`${k}t`, [X(8.6), Y(35)], [X(13), Y(47)], 2.4 * w, 't', pe, -0.06, { atras: 6 })); else if (i % 6 === 2) out.push(T.placa(`${k}t`, U.cuadro(X(-7), Y(35), X(12), Y(37.4)), 0.02, 0.32 * s, 'ladrillo', { atras: 2 }));
    if (o.ficha) out.push(T.placa(`${k}f`, U.cuadro(X(-7), Y(58), X(7), Y(74)), 0.16, 0.19, 'leche', { atras: 4 }), ...[63, 68].map((v, j) => T.hilo(`${k}g${j}`, [[X(-4), Y(v)], [X(4), Y(v)]], 't', { m: 'hierro', g: 1.4, h: 0.2, atras: 3 })));
    if (o.correa) out.push(...T.cinta(`${k}f`, [[X(-8), Y(52)], [X(9), Y(77)]], 4 * s, 0.16 * s, 0.19 * s, 'cacao', { atras: 4 }), T.M.esfera(`${k}g`, T.F(X(10.5), Y(79.5), 0.14 * s), 2.4 * w, undefined, { m: 'acero', atras: 3 })); return out;
  };
  // De la cintura para arriba, para una foto o para quien habla. y: el centro de la cara.
  const busto = (T, k, x, y, i, h = 0, o = {}) => {
    const w = (o.s || 1) * T.U, s = o.s || 1, v = i % 6, pe = PELO[v], a = o.atras || 0, out = [T.O.torno(`${k}r`, ...T.F(x, y + 19 * s, h), [[11.5 * w, 0], [11 * w, 5 * w], [7 * w, 9.4 * w], [2.6 * w, 11 * w]], undefined, { m: ROPA[v], atras: a + 7 }), T.M.esfera(`${k}c`, T.F(x, y, h), 7.8 * w, undefined, { m: 'piel', atras: a + 5 }), ...[-2.6, 2.6].map((z, j) => T.M.esfera(`${k}o${j}`, T.F(x + z * s, y + 1.6 * s, h + 7.2 * w), 0.95 * w, undefined, { m: 'noche', atras: a + 3 }))], cap = (m, r = 1) => T.O.torno(`${k}q`, ...T.F(x, y - 1.2 * s, h - 0.02), [[8.2 * w * r, 0], [7.4 * w * r, 4 * w], [4 * w, 7.4 * w], [0, 8.6 * w]], undefined, { m, atras: a + 4 });
    if (o.cara === 'abuelo') out.push(T.O.torno(`${k}q`, ...T.F(x, y - 4 * s, h), [[12 * w, 0], [12 * w, 1.2 * w], [6.6 * w, 1.4 * w], [5.6 * w, 8 * w], [0, 8.4 * w]], undefined, { m: 'cacao', atras: a + 4 }), T.hilo(`${k}b`, [[x - 3.4 * s, y + 4.4 * s], [x + 3.4 * s, y + 4.4 * s]], 't', { m: 'piedra', g: 3, h: h + 7.6 * w, atras: a + 2 })); else out.push(cap(o.cara === 'nino' || !o.cara && v === 2 ? 'ladrillo' : pe));
    if (o.cara === 'nino' || !o.cara && v === 2) out.push(T.placa(`${k}v`, U.cuadro(x - 6 * s, y - 3.4 * s, x + 10 * s, y - 1.4 * s), h, h + 10 * w, 'ladrillo', { atras: a + 2 }));
    else if (o.cara === 'nina' || !o.cara && (v === 0 || v === 3)) out.push(...(v === 3 ? [-1, 1] : [1]).map((z, j) => T.M.esfera(`${k}v${j}`, T.F(x + z * 9 * s, y - 2 * s, h - 0.04), 3.4 * w, undefined, { m: pe, atras: a + 5 }))); else if (o.cara === 'mujer' || !o.cara && (v === 4 || v === 5)) out.push(...[-1, 1].map((z, j) => T.vara(`${k}v${j}`, [x + z * 7.6 * s, y - 1 * s], [x + z * 8.4 * s, y + 8 * s], 2.4 * w, 't', pe, h - 0.05, { atras: a + 6 }))); return out;
  };

  // ---------- quién es quién: la banca, la comparsa y sus cuadros ----------
  const quien = q => {
    const d = q.datos, c = corteDe(q), ve = x => (x.desde || 0) <= c && (x.hasta === undefined || c <= x.hasta), L = !!d.listas && d.cuadro !== false, inst = ['quena', 'charango', 'bombo'], manos = Object.fromEntries((d.manos || []).filter(ve).map(x => [x.c, x.f])), RH = 20; let G = null, y0 = 0, zona = null;
    const o = { pie: true, vuelca: 0.1, h: 0.12, fondo: 0.5 };
    // Con dos listas el cuadro sale muy alto: los nombres de las columnas van en gradas, con su línea, y los compañeros se paran en el rincón vacío.
    o.acomoda = (T, P) => {
      if (!L) return; G = P.geometriaL(d); const fin = G.filaY(G.filas.length - 1, G.k - 1) + G.rh, gr = G.m > 1, e = RH / G.rh; y0 = 54; const va = y => (y <= fin ? y0 + (y - G.y0) * e : y0 + (fin - G.y0) * e + (y - fin) * 0.98), fuera = p => p.obj === 'comparsa';
      T.splice(0, T.length, ...T.filter(p => !fuera(p))); for (const p of T) { if (p.t !== 'texto') { p.L.forEach(s => { s.pts = s.pts.map(z => [z[0], va(z[1])]); }); continue; }
        if (p.ancla === 'start' && p.y < G.y0 && d.listas.some(l => l.items.includes(p.partes[0].t))) { const gc = d.listas.findIndex(l => l.items.includes(p.partes[0].t)), i = d.listas[gc].items.indexOf(p.partes[0].t) + gc; p.x -= 4.5; p.ancla = 'middle'; p.y = y0 - 25 - (i % 2) * 14 + 1; p.grada = true; p.letra = { clavada: true, tam: 12 }; } else { p.y = va(p.y) - (p.y <= fin ? 1 : 0); p.letra = { clavada: true, tam: p.y > va(fin) ? 12 : 12.6 }; } }
      if (gr && d.escena) { zona = [G.colX(1, 0), va(G.filaY(1, 0))]; d.personas.forEach((t, i) => T.push(rotulo(`pe${i}`, zona[0] + 20 + i * 42, zona[1] + 60, t, { ancla: 'middle', peso: 700, tam: 12, letra: { tam: 11 } }))); T.push(rotulo('com', 6, 15, 'Comparsa', { peso: 700, tam: 12, letra: { tam: 11 } })); }
      o.marco = [4, 4, 316, va(P.geometriaL(d).alto)];
    };
    const campeonato = T => {
      const out = [T.placa('su', U.cuadro(5, 96, 315, 100), -0.8, 0.6, 'losa', { atras: 24 }), T.placa('ba', U.cuadro(8, 76, 150, 81), -0.34, 0.36, 'madera', { atras: 12 }), ...[18, 140].flatMap((x, i) => [-0.24, 0.26].map((h, j) => T.vara(`bp${i}${j}`, [x, 81], [x, 96], 0.07, 't', 'tabla', h, { atras: 14 })))], ic = d.iconos || ['futbol', 'voley', 'ajedrez'];
      [30, 79, 128].forEach((x, i) => { if (i >= ic.length) return; out.push(...(manos[i] === undefined ? COSA[ic[i]](T, `ob${i}`, x, 66, 18) : [T.hilo(`hu${i}`, [...T.circulo(x, 66, 9, 9, 24), [x + 9, 66]], 't', { g: 1.8, guion: [4, 4], op: 0.7, h: 0, atras: 6 })])); });
      (d.filas || []).slice(0, 3).forEach((_, i) => { const x = [190, 240, 290][i], j = Object.keys(manos).find(z => manos[z] === i); out.push(...nino(T, `ni${i}`, x, 95, i, 1, { ficha: true })); if (j !== undefined) out.push(...COSA[ic[+j]](T, `ob${j}`, x + 16, 74, 14, 0.24)); }); return out;
    };
    const combi = T => [T.placa('co', U.redondo([10, 50, 156, 86], 7), -0.5, 0.46, 'leche', { atras: 12 }), T.placa('cf', U.cuadro(10.5, 67, 155.5, 83), 0.46, 0.475, 'arena', { atras: 10, sinFilo: true }), ...[[18, 44], [50, 76], [82, 108], [126, 150]].map(([a, b], i) => T.placa(`cv${i}`, U.cuadro(a, 54, b, 64), 0.46, 0.48, 'hierro', { atras: 9, sinFilo: true })), ...[28, 136].flatMap((x, i) => [U.disco(T, `cr${i}`, x, 88, 7.4, 0.2, 0.56, 'caucho', { atras: 7 }), U.disco(T, `cl${i}`, x, 88, 3, 0.56, 0.58, 'acero', { atras: 6, sinFilo: true })]), ...[0.36, -0.36].map((h, i) => T.vara(`cp${i}`, [16, 46], [150, 46], 0.04, 't', 'hierro', h, { atras: 11 })), ...[22, 83, 144].map((x, i) => T.vara(`cq${i}`, [x, 46], [x, 51], 0.035, 't', 'hierro', 0.36, { atras: 11 }))];
    const comparsa = T => { const out = [T.placa('su', U.cuadro(5, 96, 315, 100), -0.8, 0.7, 'losa', { atras: 24 }), ...combi(T)]; [24, 84, 145].forEach((x, i) => out.push(...(manos[i] === undefined ? COSA[inst[i]](T, `ob${i}`, x, 35, 21, 0.1) : [T.hilo(`hu${i}`, [...T.circulo(x, 36, 10, 10, 24), [x + 10, 36]], 't', { g: 1.8, guion: [4, 4], op: 0.7, h: 0, atras: 6 })]))); (d.personas || []).slice(0, 3).forEach((_, i) => { const x = [190, 240, 290][i], j = Object.keys(manos).find(z => manos[z] === i); out.push(...nino(T, `ni${i}`, x, 95, i, 1, { correa: true })); if (j !== undefined) out.push(...COSA[inst[+j]](T, `ob${j}`, x + 16, 74, 14, 0.24)); }); return out; };
    const celda = p => U.rect(p) && U.tinta(p.relleno) === 'papel' && p.so < 0.5 && p.w === 1, tira = p => U.rect(p) && !p.relleno && p.so < 0.4 && p.w === 1;
    o.antes = T => {
      const out = [], ce = T.suelto.filter(celda); T.quita = T.quita || new Set();
      if (ce.length) { const bl = L ? [0, 1, 2, 3].map(i => ce.filter(p => { const b = U.bordes(p), g = (b[0] > G.colX(1, 0) - 1 ? 1 : 0) + (b[1] > y0 + G.k * RH + 1 ? 2 : 0); return g === i; })).filter(l => l.length) : [ce]; out.push(['el tablero', bl.flatMap((l, i) => { const b = U.junta(T, l); return [T.placa(`tb${i}`, U.caja(b), -0.12, 0, 'tabla', { atras: 18 }), ...U.marco(T, `tm${i}`, b, 2.8, -0.14, 0.06, 'madera', { atras: 16 })]; })]); }
      if (L) {
        const l = T.L.filter(p => p.grada); out.push(['los nombres de las columnas', l.map((p, i) => T.hilo(`gr${i}`, [[p.x, p.y + 4], [p.x, y0 - 4]], 't', { m: 'hierro', g: 1.6, h: -0.02, atras: 15 }))]);
        if (d.escena) out.push(['los instrumentos', d.listas[0].items.flatMap((_, i) => COSA[inst[i]](T, `ic${i}`, G.colX(0, i) + G.cw / 2, y0 - 13, 16, 0.04))]);
        if (zona) out.push(['los compañeros', d.personas.flatMap((_, i) => { const x = zona[0] + 20 + i * 42, j = Object.keys(manos).find(z => manos[z] === i); return [...nino(T, `ni${i}`, x - (j === undefined ? 0 : 3), zona[1] + 47, i, 0.78, { correa: true }), ...(j === undefined ? [] : COSA[inst[+j]](T, `ma${i}`, x + 12, zona[1] + 31, 14, 0.24))]; })]);
      } else if (d.iconos && d.cuadro !== false) {
        const g = T.P.geometria(d), sitios = [...d.iconos.map((n, i) => [`ic${i}`, n, g.x0 + (i + 0.5) * g.cw, g.yC + 12, 20]), ...(g.nr ? d.repartos.flatMap((r, i) => r.a.map((j, f) => [`re${i}${f}`, d.iconos[j], g.xR + (i + 0.5) * 18, g.y0 + (f + 0.5) * 36, 13, r.fuera === true || typeof r.fuera === 'number' && c >= r.fuera])) : [])];
        for (const p of T.suelto) { const b = U.junta(T, [p]), [x, y] = U.medio(b); if (sitios.some(z => Math.abs(x - z[2]) < z[4] / 2 + 0.6 && Math.abs(y - z[3]) < z[4] / 2 + 0.6 && U.ancho(b) <= z[4] + 1 && U.alto(b) <= z[4] + 1)) T.quita.add(p); }
        out.push(['los deportes', sitios.flatMap(([k, n, x, y, s, no]) => COSA[n](T, k, x, y, s, 0.14, no ? { op: 0.4 } : undefined))]);
      } return out;
    };
    o.suelto = (p, T) => { const k = T.clave(p, 'qu'); if (celda(p)) return [T.placa(k, U.caja(U.mete(U.bordes(p), 0.8)), 0, 0.05, 'leche', { atras: 14, sinFilo: true })]; if (tira(p)) return [T.placa(k, U.redondo(U.bordes(p), 4), -0.06, 0.02, 'cartulina', { atras: 14, ...(p.op < 1 ? { op: 0.5 } : null) })]; if (U.rect(p) && !p.relleno && p.w === 2 && !U.color(U.tinta(p.raya))) return []; if (U.rect(p) && !p.relleno) return [U.borde(T, k, U.redondo(U.bordes(p), 4), U.color(U.tinta(p.raya)), { g: p.guion ? 2 : 3.4, h: 0.22, atras: 1, ...(p.guion ? { guion: [5, 4] } : null) })]; const c = U.tinta(p.raya); if (p.t === 'trazo' && !p.relleno && (p.w === 3 || p.w === 2)) return p.L.map((s, i) => T.hilo(`${k}${i}`, s.pts, c, { g: c === 'f' ? 5 : p.w === 3 ? 3.6 : 3, h: 0.24, atras: 1, ...(c === 'f' ? null : { m: 'hierro' }) })); return null; };
    o.objetos = { campeonato, comparsa };
    o.letra = p => p.letra || (p.obj === 'comparsa' && p.y > 70 ? { clavada: true } : p.obj ? null : { clavada: true, tam: d.iconos && /^[a-zñáéíóú]+$/.test(p.partes[0].t) ? 10 : 12.6 });
    return o;
  };

  // ---------- los aros ----------
  const aros = q => {
    const d = q.datos;
    // El patio visto desde lo alto: la soga en el piso y cada alumno de pie.
    const patio = T => {
      const out = [T.placa('pi', U.redondo([4, 24, 316, 198], 6), -0.14, 0, 'losa', { atras: 30 })];
      T.grupo.filter(p => p.t === 'circulo' && p.r > 12).forEach((p, i) => { const c = U.color(U.tinta(p.raya)), k = `ar${p.raya === 'currentColor' ? 'm' : U.tinta(p.raya)}${i}`, l = T.circulo(p.x, p.y, p.r, p.ry, 56), no = !!p.guion; out.push(T.M.lamina(`${k}f`, l.map(z => T.F(z[0], z[1], 0.012 + i * 0.004)), c, { ...(c ? null : { m: 'piedra' }), a: c ? 0.24 : 0.34, a0: c ? 0.24 : 0.34, borde: 0, atras: 26 - i }), T.hilo(k, [...l, l[0]], c || 't', { g: 5, h: 0.05, atras: 20 - i, ...(no ? { guion: [8, 6], op: 0.6 } : null) })); });
      (d.ninos || []).slice().sort((a, b) => a[1] - b[1]).forEach(([a, b], i) => {
        const x = 14 + a * 29.2, y = 34 + b * 17, F = (u, v, h) => { const p = T.F(x, y, 0); return [p[0] + u, p[1] - v, h]; }, k = `al${i}`, j = (d.ninos.findIndex(z => z[0] === a && z[1] === b) * 5 + 1) % 6;
        out.push(...[-1, 1].flatMap((z, w) => [T.M.vara(`${k}p${w}`, F(z * 0.085, 0, 0.06), F(z * 0.07, 0, 0.42), 0.055, undefined, { m: 'noche', atras: 4 }), T.M.vara(`${k}m${w}`, F(z * 0.19, 0, 0.74), F(z * 0.25, 0.03, 0.46), 0.045, undefined, { m: 'piel', atras: 3 })]), T.O.torno(`${k}r`, ...F(0, 0, 0.36), [[0.17, 0], [0.2, 0.1], [0.17, 0.36], [0.07, 0.46]], undefined, { m: ROPA[j], atras: 3 }), T.M.esfera(`${k}c`, F(0, 0, 0.96), 0.165, undefined, { m: 'piel', atras: 2 }), T.O.torno(`${k}q`, ...F(0, -0.02, 0.98), [[0.176, 0], [0.156, 0.09], [0.09, 0.16], [0, 0.185]], undefined, { m: PELO[j], atras: 1 }));
      }); return out;
    };
    // Cada dibujo en su hoja, con aros de verdad encima.
    const suelto = (p, T) => { const k = T.clave(p, 'ar'); if (U.rect(p)) return [T.placa(k, U.redondo(U.bordes(p), 6), -0.05, 0, 'cartulina', { atras: 24, ...(p.op < 1 ? { op: 0.6 } : null) })]; if (p.t === 'circulo') { const c = U.color(U.tinta(p.raya)), l = T.circulo(p.x, p.y, p.r, p.r, 56); return [T.M.lamina(`${k}f`, l.map(z => T.F(z[0], z[1], 0.012)), c, { ...(c ? null : { m: 'piedra' }), a: c ? 0.24 : 0.26, a0: c ? 0.24 : 0.26, borde: 0, atras: c ? 16 : 18 }), T.hilo(k, [...l, l[0]], c || 't', { g: c ? 5.4 : 4.6, h: 0.08, atras: c ? 10 : 12, ...(p.guion ? { guion: [8, 6], op: 0.6 } : null) })]; } return null; };
    return { vuelca: d.escena === 'patio' ? 0.72 : 0.98, h: 0.12, objetos: { patio }, suelto, mueve: (p, z) => (d.escena !== 'patio' && z === 'quenistas' && p.y < 130 ? [7, -2] : null) };
  };

  // ---------- si… entonces: la calle y la tabla de casos ----------
  const casos = q => {
    const calle = T => {
      const out = [], g = T.grupo, u = T.U;
      g.forEach(p => {
        const c = U.color(U.tinta(p.raya)), k = T.clave(p, 'ca');
        if (p.t === 'circulo') { if (p.r > 20 || p.ry && p.ry !== p.r) return out.push(T.M.lamina(k, Array.from({ length: 24 }, (_, i) => { const a = 2 * Math.PI * i / 24; return T.F(p.x + p.r * Math.cos(a), 87.6, 0.06 + 0.44 * Math.sin(a)); }), 'i', { a: 0.6, a0: 0.6, borde: 1.4, atras: 13 }), T.placa(`${k}g`, U.redondo([p.x - p.r * 0.7, 88, p.x + p.r * 0.7, 93], 2.4), 0.6, 0.61, undefined, { c: 'i', op: 0.45, atras: 11, sinFilo: true })); if (p.r === 9) return out.push(T.M.esfera(k, T.F(p.x, p.y, -0.1), 10 * u, undefined, { m: 'queso', atras: 6 })); return out.push(U.disco(T, k, p.x, p.y, 6.6, 0, 0.42, 'caucho', { atras: 6 }), U.disco(T, `${k}l`, p.x, p.y, 2.8, 0.42, 0.44, 'acero', { atras: 5, sinFilo: true })); }
        if (U.recta(p)) { const [a, b] = puntasDe(p); if (c === 'o') return out.push(T.M.globo(k, T.F(b[0], b[1], 0.1), T.F(a[0], a[1], 0.1), 0.07, 0.025, 'o', { atras: 3 })); if (T.largo(a, b) > 50) return out.push(T.placa(k, U.cuadro(a[0], a[1] - 1, b[0], a[1] + 3), -0.3, 0.3, 'hierro', { atras: 9 })); return out.push(T.vara(k, a, b, 0.05, 't', 'queso', -0.1, { atras: 7 })); }
        if (U.rect(p)) { const b = U.bordes(p), w = U.ancho(b); if (w > 200) return out.push(T.placa(k, U.caja(b), -0.7, 0.6, 'piedra', { atras: 16 })); if (Math.abs(w - 72) < 0.1) { const y = (b[1] + b[3]) / 2; return out.push(T.M.vara(k, T.F(b[0] + 12, y, 0), T.F(b[2] - 12, y, 0), 12.4 * u, undefined, { m: 'acero', atras: 8 }), T.placa(`${k}t`, U.cuadro(b[0] + 30, b[1] - 2.6, b[0] + 42, b[1] + 0.6), -0.14, 0.14, 'hierro', { atras: 9 })); } if (Math.abs(w - 22) < 0.1) return out.push(T.placa(k, U.redondo(b, 4), -0.32, 0.32, 'ladrillo', { atras: 8 })); return out.push(T.placa(k, U.caja(b), 0.32, 0.34, 'hierro', { atras: 6, sinFilo: true })); }
        if (U.cerrado(p)) { const [a, b2, x1] = T.caja(puntasDe(p)), cx = (a + x1) / 2, y = b2; return out.push(...[[-17, 17, 9.4], [-7, 11, 12], [6, 12, 11.4], [17, 16, 9.8], [0, 18, 9]].map(([dx, dy, r], i) => T.M.esfera(`${k}${i}`, T.F(cx + dx, y + dy, i === 4 ? 0.1 : -0.06), r * u, undefined, { m: 'leche', atras: 8 }))); }
        out.push(...T.trazo(p));
      }); return out;
    };
    const fila = p => U.rect(p) && U.tinta(p.relleno) === 'papel' && p.w === 1;
    const antes = T => { const l = T.suelto.filter(fila), c = l.length ? [l.filter(p => U.bordes(p)[0] < 150), l.filter(p => U.bordes(p)[0] >= 150)].filter(z => z.length) : []; return c.map((z, i) => { const b = U.junta(T, z); return [`el tablero ${i + 1}`, [T.placa(`tb${i}`, U.cuadro(b[0], b[1] - 27, b[2], b[3]), -0.14, -0.02, 'tabla', { atras: 18 }), ...U.marco(T, `tm${i}`, [b[0], b[1] - 27, b[2], b[3]], 2, -0.16, 0.06, 'madera', { atras: 16 })]]; }); };
    const suelto = (p, T) => { const k = T.clave(p, 'fi'), c = U.color(U.tinta(p.raya)), op = p.op < 1 ? { op: 0.55 } : null; if (fila(p)) return [T.placa(k, U.redondo(U.mete(U.bordes(p), 0.6), 4), -0.02, 0.06, 'leche', { atras: 13, ...op })]; if (U.rect(p) && !p.relleno) return [U.borde(T, k, U.redondo(U.bordes(p), 5), c, { g: 4, h: 0.1, atras: 5 })]; if (U.recta(p) && p.w === 1.5) return []; if (c === 'f') return [T.hilo(k, puntasDe(p), c, { g: 5, h: 0.12, atras: 3 })]; return null; };
    return { pie: true, vuelca: 0.18, h: 0.12, fondo: 0.7, objetos: { calle }, antes, suelto, letra: p => ({ clavada: true, ...(p.obj ? null : { tam: 12.8 }) }) };
  };
  const puntasDe = p => p.L[0].pts;

  // ---------- la familia en su pared de fotos ----------
  const familia = q => {
    const d = q.datos;
    const fotos = T => {
      const out = [], g = T.P.geometria(d), marcos = T.grupo.filter(p => U.rect(p) && !p.guion);
      T.grupo.filter(p => p.t === 'trazo' && !p.relleno && !U.rect(p) && p.L[0].pts.length === 4 && p.L[0].pts[3][1] - p.L[0].pts[0][1] > 12).forEach(p => out.push(T.hilo(T.clave(p, 'li'), puntasDe(p), 't', { m: p.w === 4 ? 'noche' : 'cacao', g: p.w === 4 ? 6 : 2.6, h: p.w === 4 ? 0 : -0.03, atras: p.w === 4 ? 14 : 16 })));
      marcos.forEach((p, i) => { const b = U.bordes(p), c = U.color(U.tinta(p.raya)), k = `fo${i}`; out.push(T.placa(k, U.caja([b[0] - 2, b[1] - 2, b[2] + 2, b[3] + 2]), -0.08, 0.14, c ? undefined : p.w > 2 ? 'noche' : 'madera', { c, atras: 12 }), T.placa(`${k}i`, U.caja(U.mete(b, 2)), 0.14, 0.15, 'leche', { atras: 10, sinFilo: true })); });
      (d.personas || []).filter(p => !p.incognita).forEach((p, i) => out.push(...busto(T, `ca${p.id}`, g.X(p.x), g.Y(p.g) - 1.6, [1, 1, 5, 0, 2, 3][i % 6], 0.2, { cara: p.cara, s: 0.86, atras: 0 })));
      T.grupo.filter(p => p.guion).forEach(p => out.push(U.borde(T, 'el', U.redondo(U.bordes(p), 5), 't', { g: 2, guion: [5, 4], h: 0.18, atras: 3 }))); return out;
    };
    return { pie: true, vuelca: 0.1, h: 0.16, objetos: { fotos }, antes: T => { const b = [T.B[0] + 5, 4, T.B[2] - 5, T.P.geometria(d).fondo - 2]; return d.escena === 'fotos' ? [['la pared', [T.placa('pa', U.caja(b), -0.22, -0.08, 'pared', { atras: 24 }), T.placa('pz', U.cuadro(b[0], b[3], b[2], b[3] + 3), -0.24, 0, 'madera', { atras: 20 })]]] : []; }, mueve: p => (p.ancla === 'middle' && p.peso === 700 && p.y < T0(q) ? [0, 2.6] : null), letra: () => ({ clavada: true }) };
  };
  const T0 = q => (q.datos.escena === 'fotos' ? 236 : 0);

  // ---------- lo que crece y lo que se repite ----------
  const CUENTA = { R: 'ladrillo', V: 'pasto', N: 'noche', B: 'leche', D: 'queso', C: 'agua' };
  const patrones = q => {
    const d = q.datos, e = d.escena, op = p => (p.op < 1 ? { op: Math.max(0.35, p.op) } : null);
    const fosforos = T => T.grupo.map(p => { const k = T.clave(p, 'fo'), c = U.color(U.tinta(p.raya || p.relleno)); return p.t === 'circulo' ? T.M.esfera(k, T.F(p.x, p.y, 0.1), 0.135, c, { ...(c ? null : { m: 'ladrillo' }), atras: 4, ...op(p) }) : T.vara(k, ...puntasDe(p), 0.075, c || 't', c ? null : 'hueso', 0.1, { atras: 7, ...op(p) }); });
    const torta = T => { const out = [], H = 0.78; T.grupo.forEach(p => { const k = T.clave(p, 'to'), c = U.color(U.tinta(p.raya)); if (U.recta(p)) return out.push(T.hilo(k, puntasDe(p), c || 't', { ...(c ? null : { m: 'cacao' }), g: 3, h: H + 0.06, atras: 8 })); if (p.r > 100) return out.push(T.O.torno('pl', ...T.F(p.x, p.y, 0), [[p.r * T.U, 0], [p.r * T.U * 1.02, 0.06], [p.r * T.U * 0.96, 0.07]], undefined, { m: 'piedra', atras: 22 })); if (p.r > 80) return out.push(T.O.torno('bi', ...T.F(p.x, p.y, 0.06), [[p.r * T.U, 0], [p.r * T.U, H - 0.12]], undefined, { m: 'cacao', atras: 18 }), T.O.torno('cr', ...T.F(p.x, p.y, H - 0.06), [[p.r * T.U * 1.015, 0], [p.r * T.U * 1.015, 0.05], [p.r * T.U * 0.99, 0.09]], undefined, { m: 'azucar', atras: 14 })); if (p.r > 5) return out.push(T.M.vara(k, T.F(p.x, p.y, H + 0.06), T.F(p.x, p.y, H + 0.62), 0.085, undefined, { m: 'ladrillo', atras: 4 }), T.M.globo(`${k}f`, T.F(p.x, p.y, H + 0.78), T.F(p.x, p.y, H + 1.0), 0.1, 0.025, undefined, { m: 'naranja', atras: 3 })); }); return out; };
    const chapitas = T => T.grupo.filter(p => p.relleno).flatMap(p => { const k = T.clave(p, 'ch'), c = U.color(U.tinta(p.raya)), r = p.r * T.U; return [T.O.torno(k, ...T.F(p.x, p.y, 0), [[r, 0], [r * 0.98, 0.05], [r * 0.84, 0.12]], undefined, { ...(c ? { c } : { m: 'acero' }), atras: 8, ...op(p) }), U.disco(T, `${k}i`, p.x, p.y, p.r * 0.6, 0.12, 0.135, 'ladrillo', { atras: 6, sinFilo: true, ...op(p) })]; });
    const latas = T => T.grupo.filter(U.rect).flatMap(p => { const b = U.bordes(p), k = T.clave(p, 'la'), c = U.color(U.tinta(p.raya)), w = U.ancho(b) / 2 * T.U, h = U.alto(b) * T.U * 1.1, f = T.F(U.medio(b)[0], b[3] + 1.4, 0), z = op(p); return [T.O.torno(k, ...f, [[w * 0.94, 0], [w, h * 0.05], [w, h * 0.93], [w * 0.92, h]], undefined, { m: 'acero', atras: 9, ...z }), T.O.torno(`${k}e`, f[0], f[1], f[2] + h * 0.14, [[w * 1.02, 0], [w * 1.02, h * 0.7]], undefined, { m: 'leche', atras: 7, ...z }), ...(c ? [0.12, 0.8].map((v, i) => T.O.torno(`${k}a${i}`, f[0], f[1], f[2] + h * v, [[w * 1.05, 0], [w * 1.05, h * 0.07]], undefined, { c, atras: 5 })) : [])]; });
    const calculadora = T => T.grupo.filter(U.rect).map((p, i) => { const b = U.bordes(p), w = U.ancho(b); return w > 300 ? T.placa('cu', U.redondo(b, 10), -0.3, 0.2, 'hierro', { atras: 14 }) : w > 200 ? T.placa('pa', U.redondo(b, 4), 0.2, 0.22, 'leche', { atras: 11 }) : T.placa(`te${i}`, U.redondo(b, 3.4), 0.2, 0.32, 'plastico', { atras: 9 }); });
    const pulsera = T => {
      const out = [], tx = T.L.filter(p => p.t === 'texto' && p.peso === 700); T.grupo.forEach(p => {
        const k = T.clave(p, 'pu'), c = U.color(U.tinta(p.raya)); if (U.recta(p)) return out.push(T.hilo(k, puntasDe(p), 't', { m: 'yute', g: 3, h: 0.24, atras: 16 })); const [x, y] = p.t === 'circulo' ? [p.x, p.y] : U.rect(p) ? U.medio(U.bordes(p)) : [0, 0], l = tx.find(z => Math.abs(z.x - x) < 1 && Math.abs(z.y - y - 5) < 1), z = l ? l.partes[0].t : '';
        if (p.t === 'circulo') return out.push(T.M.esfera(k, T.F(x, y, 0.28), p.r * T.U, undefined, { m: CUENTA[z] || 'hueso', atras: 9 }), ...(c ? [U.aro(T, `${k}g`, x, y, p.r + 2.2, c, { g: 4.4, h: 0.3, atras: 6 })] : [])); if (U.rect(p)) { const b = U.bordes(p); return out.push(...U.tarjeta(T, k, b, c, 0, { gr: 0.14 })); } out.push(...T.trazo(p));
      }); return out;
    };
    const marco = P => (e === 'fosforos' && !d.columna || e === 'chapitas' ? [40, 4, 280, 60] : e === 'calculadora' ? [2, 4, 318, P.geometria(d).altoTotal] : null), base = e === 'latas' || e === 'calculadora' ? { pie: true, vuelca: e === 'latas' ? 0.12 : 0.1, h: e === 'latas' ? 0.42 : 0.24 } : { vuelca: e === 'torta' ? 0.78 : 0.98, h: 0.14, ...(e === 'torta' ? { alto: 1.4 } : { suelo: 'tabla' }) };
    const antes = T => {
      if (e === 'latas') { const b = U.junta(T, T.L.filter(p => p.obj === 'latas' && U.rect(p))); return [['la mesa', [T.placa('me', U.cuadro(b[0] - 14, b[3] + 1.4, b[2] + 14, b[3] + 6), -0.6, 0.6, 'madera', { atras: 20 })]]]; }
      if (e === 'calculadora') { const g = T.P.geometria(d); return g.nl ? [['la cinta de papel', [T.placa('ci', U.cuadro(0, g.yCinta - 9, 320, g.yCinta + 24 + g.nl * 22 + Math.max(d.notas || 0, d.nota ? 1 : 0) * 22), -0.12, -0.08, 'papel', { atras: 22 })]]] : []; }
      return [];
    };
    const o = { ...base, acomoda: (L, P) => { o.marco = marco(P); }, mueve: (p, z) => (e === 'latas' && p.obj && /^Fila/.test(z) ? [-4, 0] : null), objetos: { fosforos, torta, chapitas, latas, calculadora, pulsera, tira: pulsera }, antes, letra: (p, z) => (e === 'latas' && p.obj && /^\d|^\?/.test(z) ? { clavada: true, tam: (d.filas || []).length > 6 ? (z.length > 2 ? 8.8 : 10.2) : 13 } : e === 'pulsera' && p.obj && p.peso === 700 && z.length === 1 && z !== '…' ? { clavada: true, tam: 12 } : e === 'calculadora' ? { clavada: true } : e === 'pulsera' && p.obj ? { clavada: true } : null) }; return o;
  };

  // ---------- tablas y gráficos ----------
  const GRANO = [[/quinua/i, 'queso'], [/ca[ñn]ihua/i, 'cacao'], [/ma[íi]z/i, 'queso'], [/papa/i, 'burro'], [/arroz/i, 'leche'], [/trigo/i, 'arena']];
  const graficos = q => {
    const d = q.datos, cuerpo = T => U.bordes(T.grupo.find(U.rect)), hoja = (T, b, m = 'leche') => T.placa('ho', U.redondo(b, 3), -0.06, 0, m, { atras: 20 });
    const objetos = {
      cuaderno: T => { const b = cuerpo(T); return [T.placa('ta', U.redondo([b[0] - 4, b[1] - 1, b[2] + 4, b[3] + 4], 4), -0.24, -0.08, 'teja', { atras: 24 }), hoja(T, b), ...T.grupo.filter(p => p.t === 'circulo').flatMap((p, i) => [U.disco(T, `ag${i}`, p.x, p.y + 6, 2.4, 0, 0.01, 'noche', { atras: 12, sinFilo: true }), T.M.vara(`an${i}`, T.F(p.x, p.y + 6, 0.05), T.F(p.x, p.y - 5, 0.05), 0.05, undefined, { m: 'hierro', atras: 8 })])]; },
      pizarra: T => { const b = cuerpo(T); return [hoja(T, b), ...U.marco(T, 'ma', b, 4, -0.1, 0.1, 'madera', { atras: 16 }), T.placa('re', U.cuadro(100, b[3] + 4, 220, b[3] + 7), 0, 0.4, 'madera', { atras: 10 }), T.vara('pl', [120, b[3] + 2.4], [146, b[3] + 2.4], 0.05, 't', 'noche', 0.24, { atras: 7 }), T.placa('bo', U.cuadro(186, b[3] - 1.4, 206, b[3] + 4), 0.14, 0.34, 'tela', { atras: 7 })]; },
      afiche: T => { const b = cuerpo(T); return [T.placa('co', U.caja([b[0] - 5, b[1] - 5, b[2] + 5, b[3] + 5]), -0.2, -0.08, 'carton', { atras: 24 }), hoja(T, b, 'cartulina'), ...T.grupo.filter(p => U.rect(p) && !p.raya).map((p, i) => T.placa(`ci${i}`, U.caja(U.bordes(p)), 0, 0.02, 'queso', { op: 0.8, atras: 12, sinFilo: true }))]; },
    };
    const barra = p => U.rect(p) && p.raya && p.relleno && p.w === 2, suelto = (p, T) => {
      const k = T.clave(p, 'gr'), c = U.color(U.tinta(p.raya)), cr = U.color(U.tinta(p.relleno));
      // Una venta se ve en su cajón de granos; las demás barras son listones que salen del afiche.
      if (barra(p)) { const b = U.bordes(p), [x] = U.medio(b), n = T.L.find(z => z.t === 'texto' && z.ancla === 'middle' && Math.abs(z.x - x) < 14 && z.y > 190), m = !c && n && (GRANO.find(z => z[0].test(n.partes[0].t)) || [])[1]; return m ? [T.placa(k, U.caja(b), 0.02, 0.2, m, { atras: 9 }), ...[b[0], b[2]].map((v, i) => T.placa(`${k}v${i}`, U.cuadro(v - 1.2, b[1] - 1, v + 1.2, b[3]), 0, 0.23, 'tabla', { atras: 7 }))] : [T.placa(k, U.caja(b), 0.02, 0.2, c ? undefined : 'madera', { c, atras: 9 })]; }
      // La torta de los sectores: una rueda de cartón partida; la parte que se mira sobresale.
      if (U.cerrado(p) && p.w === 2 && p.relleno && p.L[0].arcos.length) { const l = puntasDe(p), n = Math.floor(l.length / 2), v = [...l.slice(n), ...l.slice(0, n)]; return [T.placa(k, v, 0.02, cr ? 0.34 : 0.2, cr ? undefined : 'madera', { c: cr, atras: cr ? 8 : 11 })]; }
      if (d.escena === 'sectores' && !p.relleno && c === 'h') return [T.hilo(k, puntasDe(p), 't', { m: 'leche', g: 4, h: 0.37, atras: 3 })];
      if (U.rect(p) && p.w === 1 && p.ro <= 0.06) { const b = U.bordes(p); return [...U.tarjeta(T, k, b, undefined, 0.01, { gr: 0.05, atras: 12 }), T.placa(`${k}c`, U.cuadro(b[0] - 3, U.medio(b)[1] - 6, b[0] + 3, U.medio(b)[1] + 6), 0.02, 0.12, 'acero', { atras: 8 })]; }
      if (U.rect(p) && !p.raya) return [T.placa(k, U.redondo(U.bordes(p), 4), 0.005, 0.02, cr ? undefined : 'piedra', { c: cr, op: cr ? 0.32 : 0.6, atras: 12, sinFilo: true })];
      if (U.recta(p) && !p.guion && !c && p.w < 3) return [T.hilo(k, puntasDe(p), 't', { m: p.w >= 2 ? 'noche' : 'hierro', g: p.w >= 2 ? 2.4 : 1.4, op: Math.max(0.5, p.so), h: 0.03, atras: 11 })];
      if (p.t === 'trazo' && !p.relleno && p.w === 3) return p.L.map((s, i) => T.hilo(`${k}${i}`, s.pts, c || 't', { g: 4.6, h: 0.12, atras: 4 })); return null;
    };
    return { pie: true, vuelca: 0.1, h: 0.1, fondo: 0.5, objetos, suelto, mueve: p => (d.escena === 'barras' && p.y > 195 && p.y < 210 ? [0, 4] : null), letra: () => ({ clavada: true }) };
  };

  // ---------- quién dice la verdad ----------
  // Se arma con los datos de la figura, en menos alto: los que hablan van de dos en dos cuando son tres o más.
  const NOMBRES = ['Ana', 'Beto', 'Ciro', 'Dina', 'Eva', 'Fito', 'Gaby', 'Hugo', 'Rosa'];
  const veraz = q => {
    const d = q.datos, c = corteDe(q), ve = x => !x || typeof x !== 'object' || (x.desde || 0) <= c && (x.hasta === undefined || c <= x.hasta), des = x => x === true || typeof x === 'number' && c >= x, tok = p => ({ supuesto: 'o', sale: 'i', seguro: 'f' }[p] || 't');
    const H = d.habla || [], conT = H.some(h => h.tarjeta), conV = d.panel !== false && H.some(h => (h.valores || []).length || h.estado), dos = H.length > 2 && !conT && H.every(h => h.quien && (h.dice || []).length === 1), tablas = !d.casos ? [] : Array.isArray(d.casos) ? d.casos : [d.casos], notas = d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }], A = {}, o = { pie: true, vuelca: 0.1, h: 0.14, fondo: 0.5 };
    const idx = n => { const i = NOMBRES.indexOf(n); return i < 0 ? String(n).length : i; };
    o.acomoda = (L, P) => {
      L.splice(0, L.length); const t = (n, x, y, z, a) => L.push(rotulo(n, x, y, z, a)); let y = 2;
      if (d.supuesto || d.seguro || ['ventana', 'mochilas', 'podio'].includes(d.escena) && (d.supuesto || d.seguro)) { const l = d.seguro && (d.seguroDesde === undefined || c >= d.seguroDesde) ? [d.seguro, 'f'] : d.supuesto ? [d.supuesto, 'o'] : null; if (l) t('ti', 160, y + 13, l[0], { ancla: 'middle', peso: 700, c: l[1] }); y += 19; }
      A.y = y;
      if (d.escena === 'ventana') y += 76;
      else if (d.escena === 'mochilas') { const n = (d.objetos || []).length || 1, w = 312 / n; A.moch = (d.objetos || []).map((ob, i) => { const x = 4 + w * (i + 0.5), pe = ob.pelota && ve(ob) ? ob.pelota : null; t(`mo${i}`, x, y + 66, ob.t, { ancla: 'middle', peso: 700, c: pe === 'seguro' ? 'f' : 't' }); return { x, pe }; }); y += 76; }
      else if (d.escena === 'mural') { const l = d.lista || []; t('mt', 160, y + 19, d.tituloLista || 'Simulacro: notas', { ancla: 'middle', peso: 700 }); l.forEach((x, i) => { t(`ml${i}`, 76, y + 38 + 19 * i, x.t); t(`mr${i}`, 244, y + 38 + 19 * i, x.ok === null || x.ok === undefined ? '?' : x.ok ? 'aprobó' : 'no aprobó', { ancla: 'end', peso: x.ok ? 700 : 400 }); }); A.mural = [60, y + 2, 260, y + 27 + 19 * l.length]; y = A.mural[3] + 9; }
      else if (d.escena === 'podio') { const pod = d.podio || []; A.base = y + 84; A.pod = [[150, 46], [82, 32], [218, 20]].map(([x, h], k) => { const n = pod[k], s = n && n !== '?'; t(`pn${k}`, x, A.base - h + 15, String(k + 1), { ancla: 'middle', peso: 700, tam: 15 }); t(`pq${k}`, s ? x + 13 : x, A.base - h - (s ? 12 : 7), n || '?', { ancla: s ? 'start' : 'middle', peso: 700, c: s ? (des(d.seguroPodio) ? 'f' : tok(d.papelPodio)) : 't' }); return { x, h, n: s ? n : null }; }); if (pod.length > 3) { const s = pod[3] && pod[3] !== '?'; t('pq3', 316, A.base - 8, `4.º ${pod[3] || '?'}`, { ancla: 'end', peso: 700, c: s ? (des(d.seguroPodio) ? 'f' : tok(d.papelPodio)) : 't' }); } y = A.base + 10; }
      A.ha = []; let fila = 0; H.forEach((h, i) => {
        const col = dos ? i % 2 : 0, x0 = dos ? 2 + col * 159 : 2, xc = conT ? 82 : x0 + 17, gx = h.quien ? (conT ? 104 : x0 + 37) : 44, gf = dos ? x0 + 156 : conV ? 246 : 314, ls = (h.dice || []).flatMap((z, k) => P.envolver((h.dice.length > 1 ? `${k + 1}. ` : '') + z, gf - gx - 16, 13)), bh = ls.length * 15 + 9, vs = [...(h.valores || []), ...(h.estado ? [h.estado] : [])], al = Math.max(h.quien ? 47 : 28, bh + (dos && conV ? 17 : 3), (dos ? 0 : vs.length * 15 + 4)), by = y + (h.quien ? 1 : 0), on = ve(h);
        if (on) { if (h.quien) t(`hn${i}`, xc, y + 43, h.quien, { ancla: 'middle', peso: 700, letra: { tam: 12.6 } }); ls.forEach((z, k) => t(`hd${i}${k}`, gx + 8, by + 16.4 + k * 15, z, { letra: { tam: 12.8 } })); if (h.tarjeta) t(`ht${i}`, 32, y + 24, h.tarjeta === '?' ? '?' : h.tarjeta === 'V' ? 'VERAZ' : 'MIENTE', { ancla: 'middle', peso: 700, c: h.tarjeta === '?' ? 't' : tok(h.papelTarjeta || 'supuesto'), letra: { tam: 12.4 } });
          vs.forEach((v, k) => { if (!ve(v)) return; t(`hv${i}${k}`, dos ? gf - 4 : 314, dos ? by + bh + 13 : by + 15 + k * 15 + (vs.length === 1 ? (bh - 24) / 2 : 0), v.t, { ancla: 'end', peso: v.papel || v.choca ? 700 : 500, c: tok(v.papel), letra: { tam: 12.8 } }); }); }
        A.ha.push({ h, on, x: xc, y, g: ls.length ? [gx, by, gf, by + bh] : null }); fila = Math.max(fila, al); if (!dos || col === 1 || i === H.length - 1) { y += fila + 4; fila = 0; }
      });
      A.ta = []; if (tablas.length) { const w = (310 - (tablas.length - 1) * 10) / tablas.length; let al = 0; y += 3; tablas.forEach((z, i) => { const x0 = 5 + i * (w + 10), yc = y + (z.titulo ? 17 : 0), cw = w / Math.max(1, z.columnas.length); if (z.titulo) t(`tt${i}`, x0 + w / 2, y + 12, z.titulo, { ancla: 'middle', peso: 700 }); z.columnas.forEach((n, j) => t(`tc${i}${j}`, x0 + cw * (j + 0.5), yc + 13, n, { ancla: 'middle', peso: 700, letra: { tam: z.columnas.length > 4 ? 10.2 : 12.4 } }));
        const fs = z.filas.map((f, r) => { const yf = yc + 19 + r * 19.5, no = des(f.fuera), si = !no && des(f.seguro), on = ve(f); if (on) f.celdas.forEach((u, j) => { const v = typeof u === 'object' && u ? u : { t: String(u === null || u === undefined ? '' : u) }; if (v.t && ve(v)) t(`te${i}${r}${j}`, x0 + cw * (j + 0.5), yf + 14, v.t, { ancla: 'middle', peso: v.papel || v.choca ? 700 : 500, c: no ? 't' : si ? 'f' : tok(v.papel), op: no ? 0.7 : 1, letra: { tam: 12.4 } }); }); return { y: yf, no, si, on }; });
        A.ta.push({ x0, w, y: yc, cab: yc + 19, fin: yc + 19 + z.filas.length * 19.5, fs }); al = Math.max(al, yc - y + 19 + z.filas.length * 19.5); }); y += al + 6; }
      const nn = Math.max(d.notas || 0, notas.length); notas.forEach((x, k) => { if (ve(x)) t(`no${k}`, 6, y + 13 + k * 17, x.t, { peso: x.fuerte ? 700 : 500, letra: { tam: 12.8 } }); }); y += nn * 17; o.marco = [2, 0, 318, Math.max(y + 2, 40)];
    };
    o.antes = T => {
      const out = [], y = A.y;
      if (d.escena === 'ventana') { const b = [92, y + 2, 228, y + 64], cx = 126, cy = y + 32, m = 160, r = [[-26, -20], [-15, -11], [-4, -25], [3, -10], [22, -16], [12, 1], [26, 9], [9, 10], [8, 26], [-5, 12], [-20, 22], [-13, 3], [-28, 4], [-14, -4]]; out.push(['la ventana', [T.placa('vv', U.cuadro(m + 2, b[1] + 3, b[2] - 3, b[3] - 3), -0.02, 0.02, 'vidrio', { atras: 12 }), T.placa('vr', U.cuadro(b[0] + 3, b[1] + 3, m - 2, b[3] - 3), -0.02, 0.02, 'vidrio', { atras: 12 }), parches(T, 'vh', r.map((p, i) => { const z = r[(i + 1) % r.length]; return [[cx, cy, 0.03], [cx + p[0] * 0.62, cy + p[1] * 0.62, 0.03], [cx + z[0] * 0.62, cy + z[1] * 0.62, 0.03]]; }), 'noche', { atras: 10 }), ...r.filter((_, i) => i % 2 === 0).map((p, i) => T.hilo(`vl${i}`, [[cx + p[0] * 0.62, cy + p[1] * 0.62], [cx + p[0], cy + p[1]]], 't', { m: 'hierro', g: 1.6, h: 0.04, atras: 9 })), ...U.marco(T, 'vm', U.mete(b, 3), 5, -0.12, 0.14, 'madera', { atras: 7 }), T.placa('vc', U.cuadro(m - 2.6, b[1], m + 2.6, b[3]), -0.1, 0.13, 'madera', { atras: 7 }), T.placa('vs', U.cuadro(52, y + 72, 268, y + 75), -0.5, 0.5, 'losa', { atras: 20 }), ...COSA.futbol(T, 'vp', 250, y + 63.6, 17, 0.1)]]); }
      if (d.escena === 'mochilas') { const cj = d.objeto === 'caja'; out.push([cj ? 'las cajas' : 'las mochilas', [cj ? T.placa('ri', U.cuadro(8, y + 52, 312, y + 55), -0.4, 0.5, 'madera', { atras: 20 }) : T.placa('ri', U.cuadro(8, y + 1, 312, y + 6), -0.16, -0.04, 'madera', { atras: 20 }), ...A.moch.flatMap(({ x, pe }, i) => { const k = `mo${i}`, co = tok(pe), py = y + (cj ? 34 : 19), v = pe ? [T.M.esfera(`${k}p`, T.F(x, py, 0.34), 0.24, undefined, { m: 'leche', atras: 3 }), U.aro(T, `${k}g`, x, py, 9.6, co, { g: 4.4, h: 0.5, atras: 1 })] : []; return cj ? [T.placa(k, U.cuadro(x - 28, y + 14, x + 28, y + 52), -0.34, 0.34, 'carton', { atras: 10 }), T.placa(`${k}t`, U.cuadro(x - 4, y + 14, x + 4, y + 26), 0.34, 0.35, 'queso', { atras: 8, sinFilo: true }), ...v] : [T.M.esfera(`${k}h`, T.F(x, y + 4, 0.02), 0.08, undefined, { m: 'hierro', atras: 12 }), U.aro(T, `${k}a`, x, y + 9, 5, 't', { m: ROPA[(i + 1) % 6], g: 4, h: 0, atras: 13 }), T.placa(k, U.redondo([x - 21, y + 12, x + 21, y + 52], 9), -0.24, 0.24, ROPA[i % 6], { atras: 10 }), T.placa(`${k}b`, U.redondo([x - 14, y + 31, x + 14, y + 48], 4), 0.24, 0.34, ROPA[i % 6], { atras: 7 }), T.hilo(`${k}z`, [[x - 12, y + 34.6], [x + 12, y + 34.6]], 't', { m: 'acero', g: 2, h: 0.35, atras: 5 }), ...v]; })]]); }
      if (A.mural) { const b = A.mural; out.push(['el mural', [T.placa('mc', U.caja([b[0] - 22, b[1] - 2, b[2] + 22, b[3] + 5]), -0.16, -0.06, 'carton', { atras: 22 }), ...U.marco(T, 'mm', [b[0] - 20, b[1], b[2] + 20, b[3] + 3], 3, -0.18, 0.04, 'madera', { atras: 20 }), T.placa('mh', U.caja(b), -0.04, 0, 'leche', { atras: 16 }), T.M.esfera('mt', T.F(160, b[1] + 4, 0.06), 0.1, undefined, { m: 'ladrillo', atras: 8 })]]); }
      if (A.pod) out.push(['el podio', [T.placa('ps', U.cuadro(24, A.base, 296, A.base + 3.4), -0.7, 0.7, 'losa', { atras: 22 }), ...A.pod.flatMap(({ x, h, n }, k) => [T.placa(`po${k}`, U.cuadro(x - 33.6, A.base - h, x + 33.6, A.base), -0.46, 0.46, 'madera', { atras: 12 + k }), ...(n ? busto(T, `pp${k}`, x, A.base - h - 16, idx(n), 0, { s: 0.84 }) : [])])]]);
      A.ha.forEach(({ h, on, x, y: v, g }, i) => {
        if (!on) return; const l = []; if (h.quien) l.push(...busto(T, `hb${i}`, x, v + 11, idx(h.quien), 0, { s: 0.94 }));
        const an = typeof h.anillo === 'object' && h.anillo ? h.anillo : { papel: h.anillo }; if (an.papel && ve(an)) l.push(U.aro(T, `ha${i}`, x, v + 11, 12.6, tok(an.papel), { g: 3.6, h: 0.3, atras: 0 }));
        if (g) { const m = (g[1] + g[3]) / 2; l.push(T.placa(`hg${i}`, U.redondo(g, 7), 0, 0.07, 'leche', { atras: 12 })); if (h.quien) l.push(T.placa(`hk${i}`, [[g[0] + 1, m - 5], [g[0] - 7, m], [g[0] + 1, m + 5]], 0, 0.066, 'leche', { atras: 13 })); }
        if (h.tarjeta) { const b = [4, v + 4, 60, v + 34]; l.push(...(h.tarjeta === '?' ? [T.placa(`hc${i}`, U.redondo(b, 4), 0, 0.1, 'tabla', { atras: 9 }), U.borde(T, `hr${i}`, U.redondo(U.mete(b, 3.4), 3), 't', { m: 'hueso', g: 1.4, h: 0.11, atras: 7 })] : U.tarjeta(T, `hc${i}`, b, U.color(tok(h.papelTarjeta || 'supuesto')), 0, { gr: 0.1, atras: 9 }))); }
        out.push([`habla ${i + 1}`, l]);
      });
      A.ta.forEach((z, i) => { const b = [z.x0, z.y, z.x0 + z.w, z.fin]; out.push([`la lista ${i + 1}`, [T.placa(`tb${i}`, U.caja(b), -0.14, -0.02, 'tabla', { atras: 22 }), ...U.marco(T, `tm${i}`, b, 2.4, -0.16, 0.05, 'madera', { atras: 20 }), ...z.fs.filter(f => f.on).flatMap((f, r) => [T.placa(`tf${i}${Math.round(f.y)}`, U.redondo([b[0] + 1.4, f.y + 0.8, b[2] - 1.4, f.y + 18.7], 3), -0.02, 0.05, 'leche', { atras: 16, ...(f.no ? { op: 0.5 } : null) }), ...(f.no ? [T.hilo(`tx${i}${Math.round(f.y)}`, [[b[0] + 5, f.y + 9.8], [b[2] - 5, f.y + 9.8]], 't', { m: 'hierro', g: 2.2, h: 0.07, atras: 6 })] : []), ...(f.si ? [U.borde(T, `ts${i}`, U.redondo([b[0] + 1.4, f.y + 0.8, b[2] - 1.4, f.y + 18.7], 3), 'f', { g: 4, h: 0.08, atras: 5 })] : [])])]]); });
      return out;
    };
    o.letra = p => p.letra; return o;
  };

  const DE = { 'rm-objeto': quien, 'rm-aros': aros, 'rm-casos': casos, 'rm-familia': familia, 'rm-patrones': patrones, 'rm-datos': graficos, 'rm-veraz': veraz };
  const de = (q, fichero) => { U = fichero.util; return DE[q.pieza] ? DE[q.pieza](q) : null; };
  return { de, COSA };
});
