/*
 * El pupitre (docs/holograma.md, «Taller del pupitre»): los objetos con que se hace álgebra. Las losetas, tiras y cuadraditos del
 * maestro Rubén y el pasadizo donde se ponen; la balanza con sus cajas y sus pesas; el casillero, las fichas de letras y el depósito;
 * la hoja doblada, los biohuertos y la caja de cartón; y lo de todas las unidades: el tablero de corcho con sus tarjetas (alg-tabla),
 * el cuaderno de espiral, la hoja cuadriculada con su alambre (ejes) y la regla de madera con sus banderitas (recta).
 * Cada figura dice con qué se arma: aquí se mira qué pieza es y qué objeto trae, no de qué unidad viene. Va después de holo-plano.js.
 *
 *   Holo.pupitre.de(q, mas)  cómo se mira la figura, según su pieza y su objeto; mas: los objetos de otro taller (holo-vereda.js)
 *   Holo.pupitre.OBJETOS     { objeto: (T) → cuerpos }
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { pupitre: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : null), color = c => (c && c !== 't' ? c : undefined);
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const recta2 = p => p.t === 'trazo' && p.L.length === 1 && p.L[0].pts.length === 2, rect = p => p.t === 'trazo' && p.L.length === 1 && !!p.L[0].rect, bordes = p => { const l = p.L[0].pts; return [l[0][0], l[0][1], l[2][0], l[2][1]]; };
  const dice = p => p.partes.map(z => z.t).join(''), centro = p => { const n = p.partes.reduce((s, z) => s + z.t.length, 0) * p.tam * 0.27; return [p.ancla === 'middle' ? p.x : p.ancla === 'end' ? p.x - n : p.x + n, p.y - p.tam * 0.35, n]; };
  const adentro = (p, [x0, y0, x1, y1]) => { const [x, y] = centro(p); return x > x0 && x < x1 && y > y0 && y < y1; };
  // Lo que se quita de la figura porque ya lo dice un objeto.
  const fuera = (T, ...l) => { T.quita = T.quita || new Set(); l.flat().forEach(p => p && T.quita.add(p)); };
  // Una pieza de color con su nombre encima en ese mismo color no se leería: va de barro cocido claro con el filo de color.
  const teNombra = (T, b, c) => T.L.some(z => z.t === 'texto' && adentro(z, b) && z.partes.some(k => k.c === c || (!k.c && z.c === c)));

  // ---------- las losetas ----------
  const loseta = (T, p, o = {}) => {
    const k = T.clave(p, 'lo'), b = bordes(p), c = tinta(p.relleno), h = o.alto || 0.2, z = o.z || 0.03, m = o.m || (/tira/.test(p.clase) ? 'teja' : /cuadradito/.test(p.clase) ? 'hueso' : 'losa'), claro = c && c !== 't' && teNombra(T, b, c), q = cuadro(b[0] + 0.3, b[1] + 0.3, b[2] - 0.3, b[3] - 0.3);
    return [T.placa(k, q, z, z + h, claro || c === 't' ? m : undefined, { c: claro ? undefined : color(c), atras: o.atras || 6 }), ...(claro ? [T.hilo(`${k}b`, [...cuadro(b[0] + 1.4, b[1] + 1.4, b[2] - 1.4, b[3] - 1.4), [b[0] + 1.4, b[1] + 1.4]], c, { g: 3, h: z + h + 0.005, atras: 3 })] : [])];
  };
  const losetas = (T, o = {}) => T.grupo.flatMap(p => (rect(p) && p.relleno && p.raya && !p.guion ? loseta(T, p, o) : rect(p) && !p.relleno && p.so < 0.6 && p.w <= 1.2 ? [T.hilo(T.clave(p, 'bi'), [...p.L[0].pts, p.L[0].pts[0]], tinta(p.raya), { g: 1, op: 0.45, h: 0.235, atras: 4 })] : (o.otro && o.otro(p)) || T.trazo(p)));
  // Un tramo de vara de color al borde: la regla de albañil que marca hasta dónde llega el piso.
  const guia = (T, k, b, c, m) => cuadro(...b).map((p, i, l) => T.vara(`${k}${i}`, p, l[(i + 1) % 4], 0.07, c, m, 0.2, { atras: 2 }));

  // El mostrador: lo que está de pie se apoya en su tablero, y los nombres de abajo van en su canto.
  const mostrador = (T, y, f = -1.4) => [T.placa('mos', cuadro(T.B[0] + 2, y, T.B[2] - 2, Math.max(y + 5, T.B[3] - 1)), f, 0.3, 'madera', { atras: 16 })];

  const OBJETOS = {
    piezas: T => losetas(T), pedido: T => losetas(T), giro: T => losetas(T), tamano: T => losetas(T),
    // El pasadizo: la cama de cemento, la guía del borde y las losetas; lo que sobra queda aparte, sobre su cartón.
    pasadizo: T => {
      const marco = T.grupo.find(p => rect(p) && !p.relleno && tinta(p.raya) === 'i' && p.w >= 1.9), so = T.grupo.filter(p => rect(p) && p.relleno && tinta(p.relleno) === 'o'), out = [];
      if (marco) { const b = bordes(marco); out.push(T.placa('cama', cuadro(b[0] - 7, b[1] - 7, b[2] + 7, b[3] + 7), 0.002, 0.03, 'mojada', { atras: 14 }), ...guia(T, 'guia', b, 'i')); }
      if (so.length) { const v = so.map(bordes), b = [0, 1].map(i => Math.min(...v.map(z => z[i])) - 5).concat([2, 3].map(i => Math.max(...v.map(z => z[i])) + 5)); out.push(T.placa('carton', cuadro(...b), 0.002, 0.03, 'carton', { atras: 14 })); }
      return [...out, ...losetas(T, { otro: p => (p === marco ? [] : null) })];
    },
    piso: T => { const marco = T.grupo.find(p => rect(p) && !p.relleno && p.w >= 1.9), b = bordes(marco); return [T.placa('cama', cuadro(b[0] - 7, b[1] - 7, b[2] + 7, b[3] + 7), 0.002, 0.03, 'mojada', { atras: 14 }), ...guia(T, 'guia', b, 't', 'tabla'), ...losetas(T, { otro: p => (p === marco ? [] : recta2(p) ? [T.hilo(T.clave(p, 'co'), p.L[0].pts, 't', { g: 2.4, h: 0.26, atras: 2 })] : null) })]; },
    // El piso que se angosta: un solo paño de losetas con sus dos guías, y los cuadraditos sueltos.
    angosto: T => { const p0 = T.grupo.find(p => rect(p) && p.relleno && tinta(p.relleno) === 't' && p.ro < 0.1), out = []; if (p0) { const b = bordes(p0); out.push(T.placa('cama', cuadro(b[0] - 6, b[1] - 6, b[2] + 6, b[3] + 6), 0.002, 0.03, 'mojada', { atras: 14 }), T.placa('pano', cuadro(...b), 0.03, 0.2, 'losa', { atras: 8 })); } return [...out, ...losetas(T, { otro: p => (p === p0 ? [] : recta2(p) && p.w >= 2.9 ? [T.vara(T.clave(p, 'gu'), ...p.L[0].pts, 0.08, tinta(p.raya), null, 0.2, { atras: 2 })] : null) }).filter(z => !p0 || z.k !== T.clave(p0, 'lo'))]; },
    // La loseta x² con sus tiras de madera: el hueco de la esquina se ve porque falta la pieza.
    cuadrado: T => { const n = { f: 'losa', o: 'madera', i: 'piedra' }; return T.grupo.flatMap(p => (rect(p) && p.relleno && !p.guion ? loseta(T, p, { m: n[tinta(p.relleno)], alto: 0.24 }) : p.so < 0.5 && !p.relleno ? [T.hilo(T.clave(p, 've'), p.L[0].pts, 't', { m: 'tabla', g: 1, op: 0.5, h: 0.28, atras: 4 }), ...p.L.slice(1).map((s, i) => T.hilo(`${T.clave(p, 've')}${i}`, s.pts, 't', { m: 'tabla', g: 1, op: 0.5, h: 0.28, atras: 4 }))] : T.trazo(p))); },
    // Un tablero de madera (con su medida adentro) o un marco de alambre.
    marco: T => T.grupo.flatMap(p => { if (rect(p) && p.relleno) { const b = bordes(p), alambre = T.q.idea === 'discriminante', c = tinta(p.raya); return [...(alambre ? [] : [T.placa(T.clave(p, 'ta'), cuadro(...b), 0.02, 0.16, 'madera', { atras: 10 })]), ...cuadro(...b).map((z, i, l) => T.vara(`${T.clave(p, 'ma')}${i}`, z, l[(i + 1) % 4], alambre ? 0.055 : 0.045, c, c === 't' ? 'tabla' : null, alambre ? 0.1 : 0.17, { atras: 3 }))]; } if (p.t === 'circulo') return [T.M.esfera(T.clave(p, 'es'), T.F(p.x, p.y, 0.13), 0.075, undefined, { m: 'acero', atras: 1 })]; return T.trazo(p); }),
    // El aula vista desde arriba: cada mesa con su computadora y los alumnos alrededor.
    aula: T => T.grupo.flatMap((p, j) => {
      if (rect(p) && p.relleno) { const b = bordes(p), k = T.clave(p, 'me'), y = (b[1] + b[3]) / 2, x = (b[0] + b[2]) / 2; return [T.placa(k, cuadro(...b), 0.5, 0.62, undefined, { c: color(tinta(p.relleno)), atras: 8 }), ...[[b[0] + 5, b[1] + 5], [b[2] - 5, b[1] + 5], [b[0] + 5, b[3] - 5], [b[2] - 5, b[3] - 5]].map((z, i) => T.M.vara(`${k}p${i}`, T.F(...z, 0), T.F(...z, 0.5), 0.05, undefined, { m: 'hierro', atras: 12 })), T.placa(`${k}t`, cuadro(x - 9, y + 3.5, x + 9, y + 8.5), 0.62, 0.66, 'hueso', { atras: 4 }), T.placa(`${k}m`, cuadro(x - 11, y - 5, x + 11, y - 3), 0.66, 1.12, 'noche', { atras: 3 })]; }
      if (p.t === 'circulo') { const k = T.clave(p, 'al'); return [T.M.vara(`${k}c`, T.F(p.x, p.y, 0.1), T.F(p.x, p.y, 0.42), 0.2, color(tinta(p.relleno)), { atras: 6 }), T.M.esfera(`${k}h`, T.F(p.x, p.y, 0.82), 0.17, undefined, { m: 'piel', atras: 5 })]; }
      return [];
    }),
    // El casillero de madera, de pie: una casilla por potencia. La que no lleva piezas se ve vacía.
    casillero: T => {
      const cs = T.grupo.filter(p => rect(p) && bordes(p)[2] - bordes(p)[0] > 25), out = [];
      cs.forEach((p, i) => { const b = bordes(p), hueco = p.guion || !p.relleno, c = tinta(p.relleno), k = `ca${i}`, w = 2; out.push(T.placa(`${k}f`, cuadro(...b), -0.75, -0.7, 'tabla', { atras: 14 }), T.placa(`${k}u`, cuadro(b[0], b[3] - w, b[2], b[3]), -0.7, 0, 'madera', { atras: 9 }), T.placa(`${k}d`, cuadro(b[0], b[1], b[2], b[1] + w), -0.7, 0, 'madera', { atras: 9 }), T.placa(`${k}l`, cuadro(b[0], b[1], b[0] + w, b[3]), -0.7, 0, 'madera', { atras: 9 }), T.placa(`${k}r`, cuadro(b[2] - w, b[1], b[2], b[3]), -0.7, 0, 'madera', { atras: 9 })); if (!hueco) { out.push(T.placa(`${k}t`, cuadro(b[0] + 5, b[1] + 5, b[2] - 5, b[3] - w), -0.3, -0.24, 'papel', { atras: 5 })); if (c && c !== 't') out.push(T.placa(`${k}s`, cuadro(b[0] + 5, b[3] - w - 3, b[2] - 5, b[3] - w), -0.24, -0.22, undefined, { c, atras: 4, sinFilo: true })); } });
      // Encima, la repisa con la pieza de cada casilla: el bloque, la loseta, la tira y el cuadradito.
      const bs = cs.map(bordes), y = Math.min(...bs.map(b => b[1])), xa = Math.min(...bs.map(b => b[0])), xb = Math.max(...bs.map(b => b[2])), yb = Math.max(...bs.map(b => b[3])), ic = T.grupo.filter(p => !cs.includes(p) && p.t === 'trazo' && p.relleno); if (ic.length) { const w = ic.map(p => T.caja(p.L.flatMap(s => s.pts))), yr = Math.max(...w.map(b => b[3])); out.push(T.placa('rpf', cuadro(xa, Math.min(...w.map(b => b[1])) - 5, xb, y), -0.75, -0.7, 'tabla', { atras: 15 }), T.placa('rpt', cuadro(xa, yr, xb, yr + 2), -0.7, 0.02, 'madera', { atras: 10 })); }
      out.push(...mostrador(T, yb, -1.1)); T.grupo.filter(p => !cs.includes(p)).forEach((p, i) => { if (p.t !== 'trazo' || !p.relleno) return out.push(...T.trazo(p)); const b = T.caja(p.L.flatMap(s => s.pts)), cubo = !rect(p); out.push(T.placa(`ic${i}`, cubo ? cuadro(b[0], b[1] + 4, b[2] - 4, b[3]) : cuadro(...b), -0.5, cubo ? -0.08 : -0.38, cubo || b[2] - b[0] > 12 ? 'losa' : b[3] - b[1] > 12 ? 'teja' : 'hueso', { atras: 9 })); }); return out;
    },
    // Las fichas de letras, paradas en su atril: una ficha por cada letra que se multiplica.
    medidas: T => {
      const fi = T.grupo.filter(p => rect(p) && bordes(p)[2] - bordes(p)[0] < 30), filas = {}; fi.forEach(p => { const b = bordes(p), y = Math.round(b[3]); const f = filas[y] = filas[y] || [1e9, -1e9]; f[0] = Math.min(f[0], b[0]); f[1] = Math.max(f[1], b[2]); });
      const out = Object.keys(filas).flatMap(y => { const [a, b] = filas[y]; return [T.placa(`at${y}`, cuadro(a - 5, +y, b + 5, +y + 3.5), -0.3, 0.16, 'tabla', { atras: 9 }), T.placa(`ad${y}`, cuadro(a - 5, +y - 1.5, b + 5, +y), 0.1, 0.16, 'tabla', { atras: 1 })]; });
      const B = T.B; return [T.placa('resp', cuadro(B[0] + 3, B[1] + 1, B[2] - 3, B[3] + 1), -0.4, -0.32, 'madera', { atras: 18 }), ...out, ...fi.flatMap(p => { const b = bordes(p), k = T.clave(p, 'fi'), c = tinta(p.relleno); return [T.placa(k, cuadro(...b), -0.18, 0.02, 'hueso', { atras: 6 }), T.placa(`${k}c`, cuadro(b[0], b[1], b[2], b[1] + 2.6), -0.18, 0.03, undefined, { c: color(c), atras: 5, sinFilo: true })]; }), ...T.grupo.filter(p => !fi.includes(p)).flatMap(p => (rect(p) ? [T.placa(T.clave(p, 're'), cuadro(...bordes(p)), -0.31, -0.3, undefined, { c: color(tinta(p.relleno)), op: 0.34, sinFilo: true, atras: 14 })] : T.trazo(p)))];
    },
    // El depósito: una varilla de fierro, una plancha y un bloque de concreto que de verdad tiene fondo x.
    deposito: T => { const g = T.P.geometria(T.d, T.q.estado || {}), f = n => g.formas.find(z => z.que === n), v = f('varilla'), p = f('plancha'), b = f('bloque'), c = z => cuadro(z.x, z.y, z.x + z.w, z.y + z.h); return [...mostrador(T, b.y + b.h, -b.w * T.U - 0.2), T.M.vara('va', T.F(v.x + 3, v.y + v.h - 4), T.F(v.x + v.w - 3, v.y + v.h - 4), 0.11, undefined, { m: 'hierro' }), T.placa('pl', c(p), -0.12, 0, 'acero', { atras: 6 }), T.placa('bl', c(b), -b.w * T.U, 0, 'piedra', { atras: 6 })]; },
    // El cuaderno de espiral, abierto en una hoja.
    cuaderno: T => {
      const hoja = T.grupo.find(p => rect(p) && !p.relleno && bordes(p)[2] - bordes(p)[0] > 200), b = bordes(hoja), aros = T.grupo.filter(p => p.t === 'circulo');
      return [T.placa('ta', cuadro(b[0] - 1, b[1] - 3, b[2] + 4, b[3] + 4), 0.0, 0.06, 'teja', { atras: 18 }), T.placa('ho', cuadro(b[0] + 2, b[1], b[2], b[3]), 0.06, 0.14, 'papel', { atras: 16 }), ...aros.map((p, i) => T.M.linea(`ar${i}`, [[p.x + 2, p.y, 0.15], [p.x - 2, p.y - 0.5, 0.42], [p.x - 9, p.y - 1, 0.42], [p.x - 13, p.y - 1, 0.1]].map(z => T.F(...z)), undefined, { m: 'acero', g: 3, halo: 0, atras: 2 })),
        ...T.grupo.filter(p => p !== hoja && p.t !== 'circulo').flatMap(p => (recta2(p) && p.so < 0.2 ? [T.hilo(T.clave(p, 're'), p.L[0].pts, 't', { m: 'sulfato', g: 0.8, op: 0.5, h: 0.145, atras: 15 })] : rect(p) && !p.guion ? [T.M.lamina(T.clave(p, 'ma'), p.L[0].pts.map(z => T.F(...z, 0.15)), color(tinta(p.raya)), { a: 0.22, a0: 0.22, borde: 0, atras: 12 }), T.hilo(T.clave(p, 'mb'), [...p.L[0].pts, p.L[0].pts[0]], tinta(p.raya), { g: 2.4, h: 0.16, atras: 8 })] : T.trazo(p)))];
    },
    // La hoja que se dobla: el fajo de capas que se ve desde arriba y, al costado, su canto con una tira por capa.
    hoja: T => {
      const pap = T.grupo.filter(p => rect(p) && /card/.test(p.relleno || '')), n = (T.P.geometria(T.d, T.q.estado || {}).ys || [1]).length, h = Math.min(0.5, 0.04 + 0.035 * n), out = [], hecho = new Set(pap); pap.forEach(p => out.push(T.placa(T.clave(p, 'pa'), cuadro(...bordes(p)), 0.02, T.q.datos.abierta ? 0.05 : h, 'papel', { atras: 10 })));
      T.grupo.forEach(p => { if (hecho.has(p)) return; if (p.t === 'trazo' && p.L.length === 1 && p.L[0].pts.length > 10 && !p.relleno && p.w < 1.6) { const l = p.L[0].pts; return out.push(...T.cinta('cz', l.filter((_, i) => i % 2 === 0 || i === l.length - 1), 1.6, 0.03, 0.5, 'papel', { atras: 6, filo: 0.6 })); } if (rect(p) && p.relleno && p.ro < 0.1) return; const s = recta2(p) || p.L && p.L.every(z => z.pts.length === 2) ? p.L : null; if (s && p.so < 0.5) return out.push(...s.map((z, i) => T.hilo(`${T.clave(p, 'ra')}${i}`, z.pts, 't', { m: 'sulfato', g: 1, op: 0.8, h: (T.q.datos.abierta ? 0.05 : h) + 0.006, atras: 8 }))); out.push(...T.trazo(p)); }); return out;
    },
    // El biohuerto: tierra, su cerco con postes y las lechugas en fila.
    huertos: T => {
      const out = []; T.grupo.forEach(p => {
        if (rect(p) && p.relleno && p.raya) { const b = bordes(p), k = T.clave(p, 'hu'), c = tinta(p.raya), w = b[2] - b[0], np = Math.max(1, Math.round(w / 16)), P = []; for (let i = 0; i <= np; i++) { const t = i / np * w; P.push([b[0] + t, b[1]], [b[0] + t, b[3]]); if (i && i < np) P.push([b[0], b[1] + t], [b[2], b[1] + t]); } out.push(T.placa(k, cuadro(...b), 0.002, 0.08, 'barro', { atras: 14 }), ...P.map((z, i) => T.M.vara(`${k}p${i}`, T.F(...z, 0), T.F(...z, 0.34), 0.05, undefined, { m: 'tabla', atras: 4, sinSombra: true })), ...cuadro(...b).map((z, i, l) => T.vara(`${k}c${i}`, z, l[(i + 1) % 4], 0.045, c, 'noche', 0.28, { atras: 3 }))); }
        else if (p.t === 'trazo' && !p.relleno && p.so < 0.6 && p.L.length >= 1 && p.L[0].pts.length === 3) p.L.forEach((s, i) => { const [x, y] = s.pts[1]; if (T.L.some(z => z.t === 'texto' && (([a, b, n]) => Math.abs(a - x) < n + 7 && Math.abs(b - y) < 13)(centro(z)))) return; out.push(T.M.esfera(`${T.clave(p, 'le')}${i}`, T.F(x, y - 1, 0.13), 0.11, undefined, { m: 'hoja', atras: 9, sinSombra: true })); });
        else if (recta2(p) && p.w >= 5) out.push(T.vara(T.clave(p, 'ba'), ...p.L[0].pts, 0.1, tinta(p.raya), 'noche', 0.12));
        else if (rect(p) || p.L && p.L.length > 3 && p.w < 1.6) return; else out.push(...T.trazo(p));
      }); return out;
    },
    // La caja de cartón de verdad, con su fondo, y al lado la loseta parada.
    caja: T => {
      const g = T.P.geometria(T.d, T.q.estado || {}), c = g.cubo, d = g.d || T.d, D = c.L * T.U, a = Math.round(c.a), out = [], pide = [d.arista, d.lado, d.tapa, d.volumen, d.area].includes('?') || d.cuadricula === false, F = (x, y, h) => T.F(c.x0 + x * c.L, c.y0 + y * c.L, h * D);
      out.push(...mostrador(T, c.y1, -D - 0.2), T.placa('cj', cuadro(c.x0, c.y0, c.x1, c.y1), -D, 0, 'carton', { atras: 8 })); const f = (k, l, x) => T.M.linea(k, l, undefined, { m: 'tabla', g: 1, op: 0.55, halo: 0, atras: 4, ...x });
      if (!pide && a > 1 && Math.abs(c.a - a) < 1e-9) for (let i = 1; i < a; i++) { const u = i / a; out.push(f(`f${i}`, [F(u, 1, 0.003), F(u, 0, 0.003), F(u, -0.003, -1)]), f(`g${i}`, [F(0, u, 0.003), F(1, u, 0.003)]), f(`h${i}`, [F(0, -0.003, -u), F(1, -0.003, -u)])); }
      out.push(T.placa('ct', cuadro(c.x0 + c.L * 0.46, c.y0 - 0.4, c.x0 + c.L * 0.54, c.y0), -D, 0.01, 'queso', { atras: 3, sinFilo: true })); const tapa = d.tapa !== undefined && d.tapa !== false; if (tapa) out.push(T.M.lamina('tp', [F(0, -0.01, 0), F(1, -0.01, 0), F(1, -0.01, -1), F(0, -0.01, -1)], d.tapa === '?' ? undefined : 'f', { a: 0.42, a0: 0.42, borde: 0, atras: 2, ...(d.tapa === '?' ? { m: 'piedra' } : null) }));
      if (d.arista !== undefined && d.arista !== false) out.push(T.vara('ari', [c.x0, c.y0], [c.x0, c.y1], 0.07, d.arista === '?' ? 't' : 'f', null, 0.03, { atras: 1 }));
      if (g.losa) { const q = g.losa, w = q.x1 - q.x0, t = Math.round(q.t); out.push(T.placa('lo', cuadro(q.x0, q.y0, q.x1, q.y1), -0.22, 0, 'losa', { atras: 8 })); if (!pide && t > 1 && Math.abs(q.t - t) < 1e-9) for (let i = 1; i < t; i++) out.push(T.hilo(`lx${i}`, [[q.x0 + i * w / t, q.y0], [q.x0 + i * w / t, q.y1]], 't', { g: 1, op: 0.35, h: 0.005, atras: 4 }), T.hilo(`ly${i}`, [[q.x0, q.y0 + i * w / t], [q.x1, q.y0 + i * w / t]], 't', { g: 1, op: 0.35, h: 0.005, atras: 4 })); if (d.lado !== undefined && d.lado !== false) out.push(T.vara('la', [q.x0, q.y0], [q.x1, q.y0], 0.07, d.lado === '?' ? 't' : 'f', null, 0.03, { atras: 1 })); }
      return out;
    },
    // La plancha de triplay y la tira que se corta de ella.
    triplay: T => T.grupo.flatMap(p => (rect(p) && p.relleno && tinta(p.relleno) === 't' && !p.guion ? [T.placa(T.clave(p, 'tr'), cuadro(...bordes(p)), 0.02, 0.15, 'madera', { atras: 10 })] : T.trazo(p))),
  };

  // El piso de baldosas de distinta medida (alg-baldosas): cada una es su losa.
  const baldosas = { vuelca: 0.78, h: 0.24, margen: 8, suelo: 'piedra', suelto: (p, T) => (p.t === 'trazo' && p.relleno && p.raya && !p.guion && p.L[0].cerrada && !/card/.test(p.relleno) ? [T.placa(T.clave(p, 'lo'), p.L[0].pts, 0.03, 0.23, tinta(p.relleno) === 't' ? 'losa' : undefined, { c: color(tinta(p.relleno)), atras: 6 })] : null) };

  // ---------- la balanza ----------
  // Los trazos son los de la figura; aquí cada uno se vuelve la cosa que dibuja: la columna, el brazo, las cadenas, el plato, la caja o la pesa.
  const balanza = {
    // Las asas cuelgan debajo del platillo: encima taparían la x de las cajas.
    pie: true, vuelca: 0.14, fondo: 0.9, asa: () => [0, 40], suelto: (p, T) => {
      const k = T.clave(p, 'ba');
      if (recta2(p)) { const [a, b] = p.L[0].pts, h = Math.abs(a[1] - b[1]) < 0.6; if (p.guion) return null; if (p.w <= 1.2) return [T.hilo(k, [a, b], 't', { m: 'acero', g: 1.8, h: -0.5, atras: 12 })]; if (p.w >= 2.9) return [T.M.vara(k, T.F(...a, 0), T.F(...b, 0), 0.11, undefined, { m: 'bronce', atras: 2 })]; if (h && largo(a, b) > 70) { const x = (a[0] + b[0]) / 2, r = largo(a, b) / 2 * T.U; return [T.M.poli(k, [0, 0.12].flatMap(z => Array.from({ length: 28 }, (_, i) => { const w = 2 * PI * i / 28, c = T.F(x, a[1], 0); return [c[0] + r * Math.cos(w), c[1] + 0.62 * Math.sin(w), c[2] - 0.12 + z]; })), undefined, { m: 'bronce', atras: 9, caras: [Array.from({ length: 28 }, (_, i) => i + 28), Array.from({ length: 28 }, (_, i) => 27 - i), ...Array.from({ length: 28 }, (_, i) => [i, (i + 1) % 28, (i + 1) % 28 + 28, i + 28])] })]; } if (h) return [T.placa(k, cuadro(Math.min(a[0], b[0]) - 6, a[1] - 3, Math.max(a[0], b[0]) + 6, a[1]), -0.6, 0.5, 'tabla', { atras: 9 }), ...mostrador(T, a[1], -1.1)]; return [T.M.vara(k, T.F(...a, -0.12), T.F(...b, -0.12), 0.1, undefined, { m: 'tabla', atras: 8 })]; }
      if (p.t === 'circulo') return [T.M.esfera(k, T.F(p.x, p.y, 0.1), 0.16, undefined, { m: 'bronce', atras: 1 })];
      if (p.guion) return null; const b = T.caja(p.L[0].pts);
      if (rect(p) && p.relleno) return [T.placa(k, cuadro(...b), -0.3, 0.3, 'carton', { atras: 5 }), T.placa(`${k}c`, cuadro(b[0], b[1], b[2], b[1] + 2.4), -0.3, 0.31, color(tinta(p.relleno)) ? undefined : 'tabla', { c: color(tinta(p.relleno)), atras: 4, sinFilo: true })];
      if (p.L[0].cerrada && p.L[0].pts.length < 6) return [T.placa(k, p.L[0].pts, -0.28, 0.26, 'acero', { atras: 5 }), T.M.vara(`${k}a`, T.F((b[0] + b[2]) / 2, b[1] - 0.5, 0), T.F((b[0] + b[2]) / 2, b[1] - 1, 0), 0.09, undefined, { m: 'hierro', atras: 5 })];
      return null;
    },
  };

  // ---------- el tablero de corcho (alg-tabla) ----------
  // Cada valor va en una tarjeta con su chinche: la casilla que todavía no se llena es corcho vacío, y la que se pregunta, una nota amarilla.
  const tablero = {
    pie: true, vuelca: 0.12, antes: T => {
      const g = T.P.geometria(T.d), d = T.d, e = T.q.estado || {}, F = d.filas || [], libre = d.corchetes || d.triangular, C = Math.max(0, e.corte || 0), y1 = g.y0 + 34 * F.length, B = T.B, out = [];
      const X0 = B[0] + 2, X1 = B[2] - 2, Y0 = B[1] + 2, yb = Math.max(y1 + 7, ...T.L.filter(p => p.t === 'texto').map(p => p.y + 7));
      out.push(T.placa('co', cuadro(X0, Y0, X1, yb), -0.3, -0.2, 'yute', { atras: 20 }), ...[[X0 - 3, Y0 - 3, X1 + 3, Y0], [X0 - 3, yb, X1 + 3, yb + 3], [X0 - 3, Y0, X0, yb], [X1, Y0, X1 + 3, yb]].map((b, i) => T.placa(`mr${i}`, cuadro(...b), -0.32, -0.05, 'madera', { atras: 12 })));
      const fa = e.fantasma, ent = z => Number.isInteger(z);
      F.forEach((fila, f) => fila.forEach((x, c) => { const v = x !== null && typeof x === 'object' ? x : { t: x }, esFa = fa && ent(fa.f) && fa.f === f && fa.c === c, ve = v.t !== undefined && v.t !== null && String(v.t) !== '' && (v.desde || 0) <= C; if (!ve && !esFa) return; const cx = g.cx(f, c), cy = g.cy(f), an = libre ? Math.min(g.paso || g.xs[c + 1] - g.xs[c], g.xs[c + 1] - g.xs[c] || 99) / 2 - 2.5 : (g.xs[c + 1] - g.xs[c]) / 2 - 2.5, k = `tj${f}_${c}`, duda = v.hueco || esFa || String(v.t) === '?', cc = color(v.color); out.push(T.placa(k, cuadro(cx - an, cy - 14.2, cx + an, cy + 14.2), -0.17, -0.1, duda ? 'queso' : 'papel', { atras: 6 })); if (v.fuerte && !duda || cc) out.push(T.placa(`${k}b`, cuadro(cx - an, cy + 12, cx + an, cy + 14.2), -0.1, -0.09, cc ? undefined : 'noche', { c: cc, atras: 5, sinFilo: true })); }));
      return [['el tablero', out.slice(0, 5)], ...(out.length > 5 ? [['las tarjetas', out.slice(5)]] : [])];
    },
    // La cuadrícula la hacen las tarjetas; las rayas gruesas (el resto, la suma) son un cordel.
    suelto: (p, T) => { if (T.d.corchetes || T.d.triangular ? false : recta2(p) && p.w <= 1 && !p.guion) return []; if (rect(p) && p.guion) return []; if (recta2(p) && !p.guion && p.w >= 1.9 && tinta(p.raya) === 't') { const [a, b] = p.L[0].pts; return Math.abs(a[0] - b[0]) < 0.5 || Math.abs(a[1] - b[1]) < 0.5 ? [T.vara(T.clave(p, 'cd'), a, b, 0.045, 't', 'tabla', 0, { atras: 2 })] : [T.vara(T.clave(p, 'la'), a, b, 0.032, 't', 'oxido', 0.02, { atras: 1 })]; } if (p.t === 'trazo' && p.relleno && !rect(p) && tinta(p.relleno) === 't') return [T.placa(T.clave(p, 'pu'), p.L[0].pts, 0, 0.05, 'oxido', { atras: 0, sinFilo: true })]; return null; },
  };

  // ---------- la hoja cuadriculada (ejes) ----------
  const reja = T => { const l = T.L.filter(p => recta2(p) && !p.obj && p.so < 0.3 && p.w <= 1).flatMap(p => p.L[0].pts); if (l.length < 8) return null; const x = l.map(p => p[0]), y = l.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const curva = p => p.t === 'trazo' && !p.relleno && p.w >= 1.9 && p.L.some(s => s.pts.length > 2);
  const grafica = {
    vuelca: 0.76, suelo: 'madera', margen: 8, antes: T => { const b = T.B; return [['la hoja', [T.placa('hj', cuadro(b[0] + 3, b[1] + 3, b[2] - 3, b[3] - 3), 0.004, 0.04, 'papel', { atras: 18 })]]]; },
    // Una gráfica es un alambre doblado sobre la hoja; un punto, una chinche; un punto que no cuenta, un aro vacío.
    suelto: (p, T) => {
      const k = T.clave(p, 'al'), c = tinta(p.raya) || (p.t === 'circulo' ? tinta(p.relleno) : null);
      if (curva(p) && !p.guion) return p.L.map((s, i) => T.hilo(`${k}${i}`, s.pts, c, { ...(c === 't' ? { m: 'hierro' } : null), g: 5, h: 0.12, atras: 4 }));
      if (recta2(p) && !p.guion && p.w >= 2.9) return [T.vara(k, ...p.L[0].pts, c === 't' ? 0.065 : 0.075, c, 'hierro', c === 't' ? 0.12 : 0.2, { atras: c === 't' ? 4 : 2 })];
      if (p.t === 'circulo' && p.r <= 8) return p.relleno && !/card/.test(p.relleno) ? [T.M.vara(`${k}p`, T.F(p.x, p.y, 0.05), T.F(p.x, p.y, 0.3), 0.035, undefined, { m: 'acero', atras: 2 }), T.M.esfera(k, T.F(p.x, p.y, 0.32), 0.14, color(c), { ...(c === 't' ? { m: 'noche' } : null), atras: 0 })] : [T.hilo(k, [...T.circulo(p.x, p.y, 5, 5, 20), T.circulo(p.x, p.y, 5, 5, 20)[0]], c, { g: 4, h: 0.16, atras: 1 })];
      return null;
    },
  };

  // ---------- la regla de madera (recta) ----------
  // La recta es una regla parada en la mesa. Un número es una banderita clavada en su lugar; un intervalo, un listón entre dos: la bolita
  // llena dice que el extremo cuenta y la argolla vacía, que no.
  const T0 = q => { const K = typeof module === 'object' && module.exports ? require('../../nucleo/kit/kit.js') : globalThis.Kit; return K.piezas.recta.geometria(q.datos).eje; };
  const regla = {
    pie: true, vuelca: 0.1, margen: 8, fondo: 0.5, mueve: q => (p, d) => (d === q.datos.variable && p.x < 20 && p.y < 24 && !q.datos.variableAlFinal ? [301, T0(q) - 10 - p.y] : null), antes: T => { const g = T.P.geometria(T.d), y = g.eje; return [['la regla', [T.placa('rg', cuadro(T.B[0] + 3, y, T.B[2] - 3, y + 29), -0.34, 0, 'madera', { atras: 14 }), T.placa('rb', cuadro(T.B[0] + 3, y + 27, T.B[2] - 3, y + 29), -0.36, 0.02, 'tabla', { atras: 13, sinFilo: true })]]]; },
    suelto: (p, T) => {
      const g = T.P.geometria(T.d), k = T.clave(p, 'rc'), c = tinta(p.raya), y = g.eje;
      if (p.t === 'circulo') { const z = p.y > y - 3 ? 0.08 : -0.17; return p.relleno && !/card/.test(p.relleno) ? [T.M.esfera(k, T.F(p.x, p.y, z), p.r >= 5 ? 0.17 : 0.11, color(c || tinta(p.relleno)), { ...((c || tinta(p.relleno)) === 't' ? { m: 'noche' } : null), atras: 0 })] : [T.hilo(k, [...T.circulo(p.x, p.y, 5.4, 5.4, 24), T.circulo(p.x, p.y, 5.4, 5.4, 24)[0]], c, { g: 4.4, h: z, atras: 0 })]; }
      if (recta2(p)) { const [a, b] = p.L[0].pts, vert = Math.abs(a[0] - b[0]) < 0.4; if (p.guion && vert && p.w <= 1.2) return [T.M.vara(k, T.F(a[0], Math.min(a[1], b[1]), -0.17), T.F(a[0], y, -0.17), 0.035, undefined, { m: 'tabla', atras: 8 })]; if (!p.guion && !vert && p.w >= 2.9) return [T.placa(k, cuadro(Math.min(a[0], b[0]), a[1] - 2.6, Math.max(a[0], b[0]), a[1] + 2.6), -0.26, -0.1, undefined, { c: color(c), ...(c === 't' ? { m: 'noche' } : null), atras: 4 })]; if (!p.guion && Math.abs(a[1] - y) < 1.5 && !vert) return [T.hilo(k, [a, b], 't', { g: 2.6, h: 0.02, atras: 6 })]; if (vert && !p.guion && Math.abs(a[1] - y) < 9 && Math.abs(b[1] - y) < 9) return [T.hilo(k, [[a[0], y], [a[0], y + 6]], 't', { g: 1.8, h: 0.02, atras: 6 })]; }
      return null;
    },
  };

  // En 3D un objeto tiene canto: el nombre que en el papel iba pegado a su borde se separa un poco más.
  const separa = (p, d, L) => {
    const [cx, cy, n] = centro(p), arr = p.y - p.tam * 0.8, R = L.filter(z => rect(z) && !z.guion && (z.relleno || z.w >= 1.9) && !(z.ro < 0.05)).map(z => Object.assign(bordes(z), { G: z.w >= 1.9 || z.ro < 0.1 ? 15 : 10 })); if (R.some(b => cx > b[0] && cx < b[2] && cy > b[1] && cy < b[3])) return null; let dx = 0, dy = 0;
    for (const b of R) { const enX = cx + n > b[0] && cx - n < b[2], enY = cy + 5 > b[1] && cy - 5 < b[3]; if (enX && b[1] >= p.y - 3 && b[1] - p.y < b.G) dy = Math.min(dy, b[1] - p.y - b.G); if (enX && b[3] <= arr + 3 && arr - b[3] < 7) dy = Math.max(dy, 7 - arr + b[3]); if (enY && b[0] >= cx + n - 3 && b[0] - cx - n < b.G - 3) dx = Math.min(dx, b[0] - cx - n - b.G + 3); if (enY && b[2] <= cx - n + 3 && cx - n - b[2] < 7) dx = Math.max(dx, 7 - cx + n + b[2]); }
    return dx || dy ? [dx, dy] : null;
  };
  // Qué figura se mira de pie y cuál, acostada.
  const DE = { 'alg-tabla': tablero, ejes: grafica, recta: regla, balanza, 'alg-baldosas': baldosas };
  const POR = {
    piezas: { suelo: 'madera' }, pedido: { suelo: 'madera' }, giro: { suelo: 'madera' }, tamano: { suelo: 'madera' }, pasadizo: { suelo: 'piedra' }, piso: { suelo: 'piedra' }, angosto: { suelo: 'piedra' }, cuadrado: { suelo: 'tabla' }, marco: { suelo: 'piedra' }, aula: { suelo: 'losa', vuelca: 0.72 },
    casillero: { pie: true, vuelca: 0.16, fondo: 0.8 }, medidas: { pie: true, vuelca: 0.14 }, deposito: { pie: true, vuelca: 0.28, fondo: 1.4 }, cuaderno: { vuelca: 0.84, h: 0.16 }, hoja: { suelo: 'madera' }, huertos: { suelo: 'pasto', h: 0.2 }, caja: { pie: true, vuelca: 0.32, fondo: 1.6 }, triplay: { suelo: 'piedra' },
  };
  const pasoDe = q => (q.datos.pasos && q.datos.pasos[(q.estado || {}).paso || 0]) || {};
  // Lo que la figura plana ponía lejos porque allá no estorbaba: aquí va junto a lo que nombra.
  const CORRE = {
    casillero: (p, d) => (/^Apuntó/.test(d) ? [0, -10] : null), deposito: (p, d) => (d === 'x' && p.x > 290 ? [-13, -4] : null),
    caja: (p, d) => (/^tapa/.test(d) ? [-22, 2] : p.ancla === 'end' ? [-6, 0] : p.ancla === 'middle' && p.y < 90 ? [0, -6] : null),
    huertos: (p, d, L, q) => (q.momento === 'juega' && p.y < 60 && /^(Bio|Los)/.test(d) ? [0, -14] : null),
    marco: (p, d, L, q) => { if (q.momento === 'juega' || p.y > 24) return null; const y = Math.min(...L.filter(rect).map(z => bordes(z)[1])); return y < 1e8 ? [0, Math.max(0, y - 17 - p.y)] : null; },
    cuadrado: (p, d, L, q) => { if (q.momento === 'juega' || p.y < 195) return null; const y = Math.max(...L.filter(rect).map(z => bordes(z)[3])); return [0, Math.min(0, y + 26 - p.y)]; },
  };
  // mas: otro taller con sus objetos por pieza ({ pieza: { objeto: { f, ve, mueve } } }); si la figura es suya, manda él.
  const de = (q, mas) => {
    const obj = pasoDe(q).objeto || q.datos.objeto, suyos = mas && mas[q.pieza], uno = suyos && (suyos[obj] || Object.values(suyos)[0]);
    if (uno) return Object.assign({ margen: 8, objetos: Object.fromEntries(Object.entries(suyos).map(([k, v]) => [k, v.f])), mueve: (p, d, L) => (uno.mueve ? uno.mueve(p, d, L, q) : null) }, uno.ve);
    const o = DE[q.pieza] || Object.assign({ vuelca: 0.78, h: 0.24, margen: 8 }, POR[obj]);
    return Object.assign({ objetos: OBJETOS }, o, { mueve: o.mueve ? o.mueve(q) : (p, d, L) => { const c = CORRE[obj] && CORRE[obj](p, d, L, q); return c || (o.pie ? null : separa(p, d, L)); } });
  };
  return { de, OBJETOS, DE, POR };
});
