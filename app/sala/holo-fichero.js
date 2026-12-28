/*
 * El fichero (docs/holograma.md, «Taller del fichero»): los objetos con que se ordena y se plantea. La bandeja, la cruz, el
 * marco y el tablero de madera con sus tarjetas, y el muro de adobes; la pizarra con fichas imantadas, la balanza con su
 * encomienda, el frasco de monedas, la libreta, la máquina de tarjetas y la perilla; la banca con los compañeros, el edificio,
 * la talla, los sobres, la mesa servida; el tanque con sus llaves, las bancas del patio, la carretera y el estante.
 * Va después de holo-plano.js y holo-patio.js: los rótulos y su sitio los pone el primero; del segundo salen la combi y la gente.
 *
 *   Holo.fichero.de(q, patio)   cómo se mira la figura y con qué se arma, según su pieza y su escena
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { fichero: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const tinta = c => (/--c-([a-z])/.exec(c || '') || [])[1] || (c === 'currentColor' ? 't' : /card/.test(c || '') ? 'papel' : null), color = c => (c && c !== 't' && c !== 'papel' ? c : undefined);
  const cuadro = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], caja = b => cuadro(...b), puntas = p => p.L[0].pts, uno = p => p.t === 'trazo' && p.L.length === 1;
  // Un rectángulo derecho, venga de un <rect> o de un grupo corrido.
  const rect = p => { if (!uno(p) || !p.L[0].cerrada) return false; const l = puntas(p); return l.length === 4 && Math.abs(l[0][1] - l[1][1]) < 0.1 && Math.abs(l[1][0] - l[2][0]) < 0.1 && Math.abs(l[2][1] - l[3][1]) < 0.1; }, bordes = p => { const l = puntas(p); return [Math.min(l[0][0], l[2][0]), Math.min(l[0][1], l[2][1]), Math.max(l[0][0], l[2][0]), Math.max(l[0][1], l[2][1])]; };
  const recta = p => uno(p) && puntas(p).length === 2 && !p.L[0].cerrada, cerrado = p => uno(p) && p.L[0].cerrada && !rect(p), ancho = b => b[2] - b[0], alto = b => b[3] - b[1], medio = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], mete = ([a, b, c, d], e) => [a + e, b + e, c - e, d - e];
  const parada = p => Math.abs(puntas(p)[0][0] - puntas(p)[1][0]) < 0.1, echada = p => Math.abs(puntas(p)[0][1] - puntas(p)[1][1]) < 0.1, junta = (T, l) => T.caja(l.flatMap(p => (p.t === 'circulo' ? [[p.x - p.r, p.y - p.r], [p.x + p.r, p.y + p.r]] : p.L.flatMap(s => s.pts))));
  const disco = (T, k, x, y, r, a, b, m, o) => T.placa(k, T.circulo(x, y, r, r, 28), a, b, m, o), aro = (T, k, x, y, r, c, o) => { const l = T.circulo(x, y, r, r, 36); return T.hilo(k, [...l, l[0]], c || 't', o); }, borde = (T, k, pts, c, o) => T.hilo(k, [...pts, pts[0]], c || 't', { g: 2.6, ...o });
  const marco = (T, k, [x0, y0, x1, y1], w, a, b, m, o) => [[x0 - w, y0 - w, x1 + w, y0], [x0 - w, y1, x1 + w, y1 + w], [x0 - w, y0, x0, y1], [x1, y0, x1 + w, y1]].map((c, i) => T.placa(`${k}${i}`, caja(c), a, b, m, { sinFilo: true, ...o }));
  const redondo = ([x0, y0, x1, y1], r, N = 5) => [[x1 - r, y0 + r, -0.5], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.5], [x0 + r, y0 + r, 1]].flatMap(([x, y, a]) => Array.from({ length: N + 1 }, (_, i) => { const t = (a + 0.5 * i / N) * Math.PI; return [x + r * Math.cos(t), y + r * Math.sin(t)]; }));
  const cuerpo = (m, c, o) => (c ? { c, m: undefined, ...o } : { m, ...o });

  // Una tarjeta de cartulina: la hoja blanca y, si está marcada, su borde de color. h: dónde se apoya.
  const tarjeta = (T, k, b, c, h = 0, o = {}) => { const e = c ? 2.6 : 1.3, z = h + (o.gr || 0.1), m = o.m || 'cartulina', a = o.atras === undefined ? 8 : o.atras, f = b2 => (o.punta ? o.punta(b2) : redondo(b2, 4)), op = o.op === undefined ? null : { op: o.op }; return [T.placa(k, f(b), h, z, c ? undefined : m, { c, atras: a, ...op }), T.placa(`${k}b`, f(mete(b, e)), z, z + 0.012, o.cara || 'leche', { atras: a - 1, sinFilo: true, ...op })]; };
  // El sitio vacío de una tarjeta: un hueco con su borde cortado.
  const hueco = (T, k, b, h = 0.02, o = {}) => [T.placa(k, redondo(b, 4), h, h + 0.012, 'tabla', { op: 0.45, sinFilo: true, atras: 9, ...o }), borde(T, `${k}g`, redondo(b, 4), 't', { g: 1.8, guion: [5, 4], op: 0.8, h: h + 0.03, atras: 7, ...o })];

  // ---------- arreglos numéricos ----------
  const casillas = q => {
    const e = q.datos.escena, pie = e === 'muro', cartas = [], dentro = p => cartas.some(b => p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3] + 4);
    // Las tarjetas de una lista de trazos: la de color trae dos rectángulos en el mismo sitio y cuenta una vez.
    const fichas = (T, l, h) => { const out = []; l.filter(p => rect(p) && p.raya).forEach(p => { const b = bordes(p), c = color(tinta(p.raya)), k = T.clave(p, 'ta'); cartas.push(b); if (p.guion && p.so < 0.6) return out.push(...hueco(T, k, b, h)); out.push(...tarjeta(T, k, b, c, h, { gr: 0.12 })); if (p.guion) out.push(borde(T, `${k}r`, redondo(b, 4), 't', { g: 1.8, guion: [5, 4], h: h + 0.15, atras: 5 })); }); return out; };
    const bandeja = T => {
      const g = T.grupo, b = bordes(g[0]), out = [T.placa('fo', caja(b), -0.12, 0.02, 'madera', { atras: 20 }), ...marco(T, 'ma', b, 4.5, -0.12, 0.2, 'tabla', { atras: 18 })]; let n = 0;
      g.slice(1).forEach(p => {
        if (recta(p) && p.w === 1) { const [a, z] = puntas(p); return out.push(T.placa(`li${n++}`, cuadro(a[0], a[1] - 1.2, z[0], z[1] + 1.2), 0.02, 0.1, 'tabla', { atras: 16 })); }
        // Las líneas que se suman: una cinta pegada en el fondo, debajo de las tarjetas.
        if (rect(p) && !p.raya && p.relleno && p.ro < 0.3) { const c = color(tinta(p.relleno)); return out.push(T.placa(T.clave(p, 'ln'), caja(bordes(p)), 0.02, 0.034, c ? undefined : 'hierro', { c, op: 0.45, sinFilo: true, atras: 17 })); }
        if (recta(p) && p.w === 10) { const c = color(tinta(p.raya)); return out.push(...T.cinta(T.clave(p, 'di'), puntas(p), 9, 0.034, 0.048, c ? undefined : 'hierro', { c, op: 0.6, sinFilo: true, atras: 16 })); }
      });
      return [...out, ...fichas(T, g.slice(1), 0.03)];
    };
    const cruz = T => { const g = T.grupo, l = puntas(g[0]), b = T.caja(l), y0 = l[0][1], y1 = l[6][1], x0 = l[2][0], x1 = l[3][0]; return [T.placa('fh', cuadro(b[0], y0, b[2], y1), -0.12, 0.02, 'madera', { atras: 20, sinFilo: true }), T.placa('fv', cuadro(x0, b[1], x1, b[3]), -0.12, 0.021, 'madera', { atras: 19, sinFilo: true }), ...l.map((p, i) => T.vara(`bo${i}`, p, l[(i + 1) % l.length], 0.085, 't', 'tabla', 0.06, { atras: 14 })), ...fichas(T, g.slice(1), 0.03)]; };
    const armazon = T => { const g = T.grupo, l = puntas(g[0]); return [...l.flatMap((p, i) => T.cinta(`li${i}`, [p, l[(i + 1) % l.length]], 13, -0.06, 0.05, 'tabla', { punta: 4, atras: 18 })), ...fichas(T, g.slice(2), 0.05)]; };
    const muro = T => {
      const out = [], g = T.grupo, F = 0.34; g.forEach(p => {
        if (recta(p)) { const [a, b] = puntas(p); return out.push(T.placa('pi', cuadro(a[0] - 4, a[1] - 1, b[0] + 4, b[1] + 5), -0.8, 0.6, 'losa', { atras: 16 })); }
        if (!rect(p) || !p.raya) return; const b = bordes(p), c = color(tinta(p.raya)), k = T.clave(p, 'ad'); cartas.push(b);
        if (p.guion) return out.push(T.placa(k, caja(b), -0.4, F - 0.02, 'adobe', { op: 0.3, sinFilo: true, atras: 9 }), borde(T, `${k}g`, caja(b), 't', { g: 1.8, guion: [5, 4], op: 0.8, h: F, atras: 6 }));
        out.push(T.placa(k, caja(b), -0.4, F, 'adobe', { atras: 9 })); if (c) out.push(T.placa(`${k}c`, caja(mete(b, 3)), F, F + 0.015, 'leche', { sinFilo: true, atras: 5 }), borde(T, `${k}d`, caja(mete(b, 2.4)), c, { g: 4, h: F + 0.02, atras: 4 }));
      }); return out;
    };
    return { ...(pie ? { pie: true, vuelca: 0.14, h: 0.4, fondo: 0.8 } : { vuelca: 0.98, h: 0.2 }), objetos: { bandeja, tablero: bandeja, cruz, marco: armazon, muro }, letra: (p, z) => (dentro(p) && z ? { clavada: true, tam: p.tam >= 18 ? 19 : 16 } : null) };
  };

  // ---------- diagramas de flujo ----------
  // La pizarra blanca con fichas imantadas; las flechas van con plumón.
  const flujo = q => {
    const d = q.datos, der = !!(d.objeto || d.tabla), nodo = p => uno(p) && p.L[0].cerrada && p.raya && p.relleno && (p.w === 1.5 || p.w === 3) && (p.ro === 0.05 || p.ro === 0.16) && !(p.op < 0.1), cartas = [];
    const objetos = {
      pizarra: T => { const r = T.grupo.find(rect), b = bordes(r); return [T.placa('pf', caja(b), -0.12, 0.04, 'leche', { atras: 10 }), ...marco(T, 'pm', b, 3.4, -0.14, 0.1, 'tabla', { atras: 9 }), ...T.grupo.filter(recta).map((p, i) => T.vara(`pp${i}`, ...puntas(p), 0.06, 't', 'tabla', -0.02, { atras: 12 }))]; },
      balanza: T => {
        const [r, v] = T.grupo.filter(rect).map(bordes), l = T.grupo.filter(recta), pl = l.find(p => echada(p)), po = l.find(p => parada(p) && p.w === 3), [a, b] = puntas(pl);
        return [T.placa('ca', caja([r[0] - 2, r[1], r[2] + 2, r[3]]), -0.42, 0.34, 'carton', { atras: 6 }), T.placa('cc', cuadro(medio(r)[0] - 3, r[1], medio(r)[0] + 3, r[1] + 13), 0.34, 0.35, 'queso', { atras: 5, sinFilo: true }), T.placa('ce', cuadro(r[0] + 3, r[3] - 12, r[0] + 14, r[3] - 4), 0.34, 0.35, 'leche', { atras: 5, sinFilo: true }),
          T.placa('pl', cuadro(a[0], a[1] - 2.6, b[0], b[1] + 0.6), -0.5, 0.42, 'acero', { atras: 9 }), T.vara('po', ...puntas(po), 0.16, 't', 'hierro', 0, { atras: 11 }), T.placa('cu', redondo([v[0] - 6, v[1], v[2] + 6, v[3] + 2], 4), -0.42, 0.36, 'hierro', { atras: 8 }), T.placa('pa', redondo(mete(v, 2.4), 3), 0.36, 0.375, 'leche', { atras: 6, sinFilo: true })];
      },
      frasco: T => {
        const [t, f] = T.grupo.filter(rect).map(bordes), x = medio(f)[0], r = ancho(f) / 2 * T.U, h = alto(f) * T.U, e = T.grupo.filter(p => p.t === 'circulo'), p0 = T.F(x, f[3], -0.3);
        return [...e.map((p, i) => T.O.torno(`mo${i}`, ...T.F(p.x - (p.x - x) * 0.12, p.y + 3.4, -0.3), [[p.r * T.U * 1.12, 0], [p.r * T.U * 1.12, 0.17]], undefined, { m: 'bronce', atras: 8 })), T.O.torno('fr', ...p0, [[r * 0.9, 0], [r, h * 0.08], [r, h * 0.84], [r * 0.76, h]], undefined, { m: 'vidrio', vidrio: 0.28, abierto: true, atras: 5 }), T.O.torno('ta', ...T.F(x, t[3], -0.3), [[ancho(t) / 2 * T.U, 0], [ancho(t) / 2 * T.U, alto(t) * T.U]], undefined, { m: 'teja', atras: 4 })];
      },
      libreta: T => { const r = bordes(T.grupo.find(rect)), l = T.grupo.find(recta), c = T.grupo.filter(p => p.t === 'circulo'); return [T.placa('lt', caja([r[0] - 8, r[1] - 3, r[2] + 3, r[3] + 3]), -0.2, -0.04, 'teja', { atras: 14 }), T.placa('lh', caja([r[0] - 6, r[1] - 1, r[2] + 1, r[3] + 1]), -0.04, 0.03, 'leche', { atras: 12 }), T.hilo('ll', puntas(l), 't', { g: 2, h: 0.04, atras: 10 }), ...c.map((p, i) => T.M.vara(`le${i}`, T.F(p.x + 5, p.y, 0.05), T.F(p.x - 5, p.y, 0.05), 0.05, undefined, { m: 'hierro', atras: 6 }))]; },
      // La máquina: dos ranuras arriba, una manija y una bandeja por donde sale la tarjeta.
      maquina: T => {
        const out = [], cajas = T.grupo.filter(p => rect(p) && p.w === 2.5); cajas.forEach((p, i) => { const b = bordes(p), [x, y] = medio(b); out.push(T.placa(`mq${i}`, redondo(b, 6), -0.5, 0.3, 'acero', { atras: 10 }), T.placa(`mp${i}`, redondo([x - 20, b[1] + 5, x + 20, b[3] - 5], 5), 0.3, 0.32, 'leche', { atras: 6, sinFilo: true }), ...[-28, 28].map((v, j) => T.placa(`mr${i}${j}`, cuadro(x + v - 23, b[1] - 3.4, x + v + 23, b[1] + 1), -0.2, 0.34, 'hierro', { atras: 7 })), T.placa(`ms${i}`, cuadro(x - 28, b[3] - 1, x + 28, b[3] + 3.4), -0.2, 0.34, 'hierro', { atras: 7 }), T.M.vara(`mj${i}`, T.F(b[2], y, 0), T.F(b[2] + 7, y, 0), 0.05, undefined, { m: 'hierro', atras: 5 }), T.vara(`mk${i}`, [b[2] + 7, y], [b[2] + 7, y - 11], 0.05, 't', 'hierro', 0, { atras: 5 }), T.M.esfera(`ml${i}`, T.F(b[2] + 7, y - 12, 0), 0.11, undefined, { m: 'teja', atras: 4 }), ...[-34, 34].flatMap((v, j) => [disco(T, `mt${i}${j}`, x + v, y, 2.4, 0.3, 0.33, 'hierro', { atras: 5 })])); });
        T.grupo.forEach(p => { if (rect(p) && p.w === 2) { const b = bordes(p); cartas.push(b); return out.push(...tarjeta(T, T.clave(p, 'ta'), b, color(tinta(p.raya)), 0, { gr: 0.06, atras: 6 })); } if (!rect(p)) out.push(...T.trazo(p)); }); return out;
      },
      tabla: T => {
        const r = T.grupo.filter(rect), cel = r.filter(p => p.raya && p.w === 1), b = junta(T, cel), out = [T.placa('tf', caja(b), -0.16, 0, 'tabla', { atras: 18 }), ...marco(T, 'tm', b, 3.6, -0.18, 0.1, 'madera', { atras: 16 })];
        cel.forEach((p, i) => out.push(T.placa(`tc${i}`, caja(mete(bordes(p), 0.8)), 0, 0.06, p.ro >= 0.1 ? 'cartulina' : 'leche', { atras: 14, sinFilo: true })));
        r.filter(p => !p.raya && p.relleno).forEach((p, i) => { const c = color(tinta(p.relleno)); out.push(T.placa(`tr${c}${i}`, caja(mete(bordes(p), 0.8)), 0.06, 0.07, undefined, { c, op: 0.32, atras: 12, sinFilo: true })); });
        r.filter(p => p.raya && p.w === 3).forEach(p => out.push(borde(T, T.clave(p, 'tk'), redondo(bordes(p), 3), color(tinta(p.raya)), { g: 4, h: 0.1, atras: 8 }))); return out;
      },
      perilla: T => { const g = T.grupo, c = g.find(p => p.t === 'circulo' && p.r > 10), l = g.filter(recta), out = [T.placa('po', redondo([c.x - 58, c.y - 56, c.x + 58, c.y + 56], 8), -0.24, -0.08, 'acero', { atras: 16 }), disco(T, 'pe', c.x, c.y, c.r, -0.08, 0.16, 'hierro', { atras: 12 }), disco(T, 'pi', c.x, c.y, c.r - 4, 0.16, 0.2, 'plastico', { atras: 10 })]; l.forEach(p => (p.guion ? out.push(T.hilo(T.clave(p, 'pd'), puntas(p), color(tinta(p.raya)), { g: 3, guion: [5, 4], h: 0.23, atras: 6 })) : out.push(T.placa(T.clave(p, 'pf'), (() => { const [a, b] = puntas(p), L = T.largo(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1] * 4, u[0] * 4]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0] * 0.5, b[1] + n[1] * 0.5], [b[0] - n[0] * 0.5, b[1] - n[1] * 0.5], [a[0] - n[0], a[1] - n[1]]]; })(), 0.2, 0.3, 'teja', { atras: 7 })))); return out; },
    };
    const antes = T => {
      const out = [], n = T.suelto.filter(nodo); T.quita = T.quita || new Set();
      if (n.length) { const l = T.suelto.filter(p => (der ? junta(T, [p])[2] < 200 : true)), b = junta(T, l), z = [b[0] - 7, b[1] - 7, Math.min(b[2] + (der ? 9 : 20), der ? 205 : 320), b[3] + 7]; out.push(['la pizarra blanca', [T.placa('bl', caja(z), -0.24, -0.06, 'leche', { atras: 22 }), ...marco(T, 'bm', z, 3, -0.26, 0, 'acero', { atras: 20 })]]); }
      // La tabla de estados: una hoja con su gancho.
      const h = T.suelto.find(p => rect(p) && p.ro === 0.04); if (h) { const b = bordes(h); T.quita.add(h); out.push(['la hoja de apuntes', [T.placa('ht', caja([b[0] - 3, b[1] - 1.6, b[2] + 3, b[3] + 3]), -0.2, -0.05, 'madera', { atras: 16 }), T.placa('hh', caja(b), -0.05, 0.02, 'leche', { atras: 14 })]]); }
      return out;
    };
    const suelto = (p, T) => {
      const op = p.op < 1 ? { op: Math.max(0.42, p.op) } : null, k = T.clave(p, 'fl');
      if (nodo(p)) { const b = T.caja(puntas(p)), on = p.w === 3, pil = rect(p) && Math.abs(ancho(b) - 150) < 1, f = rect(p) ? (pil ? z => redondo(z, alto(z) / 2 - 0.2, 8) : z => redondo(z, 3)) : z => { const w = ancho(z) / ancho(b), y = alto(z) / alto(b), [cx, cy] = medio(b); return puntas(p).map(v => [cx + (v[0] - cx) * w, cy + (v[1] - cy) * y]); }; cartas.push(b);
        return [...tarjeta(T, k, b, undefined, -0.06, { gr: 0.1, punta: f, m: on ? 'noche' : 'hierro', cara: on ? 'queso' : 'cartulina', atras: 10, ...op }), ...(rect(p) && !pil ? [disco(T, `${k}i`, b[0] + 6, b[1] + 6, 2.6, 0.04, 0.12, 'teja', { atras: 7, ...op })] : [])]; }
      if (recta(p) && !p.guion) return [T.hilo(k, puntas(p), 't', { g: 3, h: -0.03, atras: 14, ...op })];
      if (cerrado(p) && p.relleno && puntas(p).length < 6) return [T.placa(k, puntas(p), -0.06, -0.02, 'noche', { atras: 13, sinFilo: true, ...op })];
      return null;
    };
    const clava = p => cartas.some(b => p.x > b[0] - 1 && p.x < b[2] + 1 && p.y > b[1] && p.y < b[3] + 3);
    return { pie: true, vuelca: 0.1, h: 0.12, fondo: 0.6, objetos, antes, suelto, mueve: (p, z) => (z === 'no' && p.obj === '' ? [-7, -1] : d.tabla && d.objeto && p.x === 260 && p.obj === '' && p.peso === 700 && p.y > 80 && p.y < 126 ? [z.length > 11 ? 4 : 0, -3.6] : null), nombres: { tabla: 'la tabla' }, letra: (p, z) => (clava(p) && d.escena === 'flujo' ? { clavada: true, ...((d.nodos || []).length > 5 ? { tam: z.length > 14 ? 10.6 : 12 } : null) } : d.escena === 'tabla' || clava(p) || z === '∗' ? { clavada: true } : p.obj === '' && p.x === 260 && p.peso === 700 && z.length > 11 ? { tam: 12.4 } : p.obj === '' && d.escena === 'flujo' && p.x > 200 && p.tam === 14 && d.tabla ? { clavada: true } : null) };
  };

  // ---------- ordenamiento ----------
  const PELO = ['carbon', 'cacao', 'teja', 'carbon', 'cacao', 'carbon'], ROPA = ['tela', 'jabon', 'burro', 'arena', 'piedra', 'mojada'];
  const orden = q => {
    const d = q.datos, e = d.escena, mesa = e === 'mesa', ns = d.nombres || [];
    const cual = (T, x) => { const l = T.L.filter(p => p.t === 'texto' && ns.includes(p.partes.map(z => z.t).join(''))).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; return l && Math.abs(l.x - x) < 26 ? ns.indexOf(l.partes.map(z => z.t).join('')) : 0; };
    // Un compañero de espaldas: la ropa y el peinado lo distinguen, como en la figura.
    const deEspaldas = (T, k, x, yc, pies, j, h) => {
      const u = T.U, v = j % 6, pe = PELO[v], hx = (a, b, r, n, o) => T.M.esfera(`${k}${n}`, T.F(x + a, yc + b, h + (o || 0)), r * u, undefined, { m: pe, atras: 3 }), out = [T.O.torno(k, ...T.F(x, pies ? 80 : 84, h), [[10 * u, 0], [11 * u, 6 * u], [10 * u, 20 * u], [5 * u, 27 * u], [2.6 * u, 29 * u]], undefined, { m: ROPA[v], atras: 5 }), T.M.esfera(`${k}c`, T.F(x, yc, h), 8 * u, undefined, { m: pe, atras: 4 })];
      if (pies) out.push(...[-4, 4].map((a, i) => T.vara(`${k}p${i}`, [x + a, 79], [x + a * 1.2, 87], 2 * u, 't', 'noche', h, { atras: 6 })), ...[-1, 1].map((a, i) => T.vara(`${k}m${i}`, [x + a * 9, 58], [x + a * 13, 73], 1.8 * u, 't', 'piel', h, { atras: 6 })));
      if (v === 0) out.push(T.M.vara(`${k}q`, T.F(x, yc + 5, h + 0.24), T.F(x + 1, yc + 19, h + 0.32), 2.2 * u, undefined, { m: pe, atras: 2 })); else if (v === 1) out.push(T.M.esfera(`${k}q`, T.F(x, yc + 5.4, h + 0.06), 5.4 * u, undefined, { m: 'piel', atras: 3 })); else if (v === 2) out.push(T.O.torno(`${k}q`, ...T.F(x, yc - 1, h), [[8.8 * u, 0], [8.4 * u, 3 * u], [5 * u, 8 * u], [0, 9.4 * u]], undefined, { m: 'ladrillo', atras: 2 }));
      else if (v === 3) out.push(...[-1, 1].map((a, i) => T.M.vara(`${k}q${i}`, T.F(x + a * 6, yc + 4, h + 0.12), T.F(x + a * 8, yc + 18, h + 0.24), 1.7 * u, undefined, { m: pe, atras: 2 }))); else if (v === 4) out.push(hx(0, 5, 8.6, 'q')); else out.push(T.M.vara(`${k}q`, T.F(x, yc - 6, h), T.F(x + 1, yc - 12, h), 1.8 * u, undefined, { m: pe, atras: 2 }));
      return out;
    };
    const banca = T => {
      const g = T.grupo, out = [], r = g.filter(rect), ta = r.filter(p => Math.abs(alto(bordes(p)) - 7) < 0.1).map(bordes), ca = g.filter(p => p.t === 'circulo' && p.r === 8), x0 = ta[0][0], x1 = ta[0][2]; let n = 0;
      out.push(T.placa('su', cuadro(4, 88, 316, 92), -1, 0.7, 'losa', { atras: 26 }));
      ca.forEach((p, i) => { const j = cual(T, p.x), s = p.x > x0; out.push(...deEspaldas(T, `co${i}`, p.x, p.y, !s, j, s ? -0.12 : 0)); });
      ta.forEach((b, i) => out.push(T.placa(`ba${i}`, caja(b), 0.32, 0.44, 'madera', { atras: 0 }))); out.push(T.placa('as', cuadro(x0 - 2, 81, x1 + 2, 84.5), -0.5, 0.44, 'madera', { atras: 1 }));
      const pa = g.filter(p => recta(p) && parada(p)); pa.filter(p => Math.abs(puntas(p)[0][1] - 60) < 0.5).forEach(p => out.push(T.placa(`di${n++}`, cuadro(puntas(p)[0][0] - 0.8, 61, puntas(p)[0][0] + 0.8, 80), 0.44, 0.47, 'tabla', { atras: -1, sinFilo: true }))); [x0 + 8, x1 - 8].forEach((x, i) => out.push(T.vara(`pt${i}`, [x, 84], [x, 88], 0.07, 't', 'hierro', 0.36, { atras: 1 }), T.vara(`ps${i}`, [x, 62], [x, 84], 0.05, 't', 'hierro', 0.28, { atras: 2 })));
      // El arco de la canchita, atrás.
      const a = g.find(p => uno(p) && puntas(p).length === 4 && !p.L[0].cerrada && puntas(p)[0][1] < 40); if (a) { const l = puntas(a), z = -0.9, b = T.caja(l); l.slice(1).forEach((v, i) => out.push(T.vara(`ar${i}`, l[i], v, 0.055, 't', 'leche', z, { atras: 20 }))); for (let i = 1; i < 6; i++) out.push(T.hilo(`rv${i}`, [[b[0] + ancho(b) * i / 6, b[1]], [b[0] + ancho(b) * i / 6, b[3]]], 't', { m: 'piedra', g: 1, h: z, atras: 22 })); for (let i = 1; i < 3; i++) out.push(T.hilo(`rh${i}`, [[b[0], b[1] + alto(b) * i / 3], [b[2], b[1] + alto(b) * i / 3]], 't', { m: 'piedra', g: 1, h: z, atras: 22 })); out.push(T.placa('ce', cuadro(b[0] - 12, b[3], b[2] + 26, b[3] + 2.4), z - 0.3, z + 0.3, 'pasto', { atras: 23 })); }
      const bo = g.find(p => p.t === 'circulo' && p.r === 4.5); if (bo) out.push(T.M.esfera('bo', T.F(bo.x, bo.y, -0.8), 0.15, undefined, { m: 'leche', atras: 19 }));
      return out;
    };
    const edificio = T => {
      const g = T.grupo, out = [], c = g.filter(p => rect(p) && p.w === 2 && ancho(bordes(p)) > 60), ed = c.map(bordes), so = g.find(p => recta(p) && echada(p) && p.so < 0.5 && ancho(junta(T, [p])) > 200); if (so) { const [a, b] = puntas(so); out.push(T.placa('su', cuadro(a[0], a[1], b[0], b[1] + 4), -1.1, 0.7, 'losa', { atras: 26 })); }
      ed.forEach((b, i) => out.push(T.placa(`ed${i}`, caja(b), -0.9, 0, 'pared', { atras: 20 }), T.placa(`te${i}`, cuadro(b[0] - 4, b[1] - 3.4, b[2] + 4, b[1] + 1), -1, 0.12, 'ladrillo', { atras: 17 })));
      g.forEach(p => {
        const k = T.clave(p, 'ed'); if (p.t === 'circulo') return out.push(T.M.esfera(k, T.F(p.x, p.y, 0.05), p.r * T.U, undefined, { m: 'piel', atras: 6, op: p.op })); if (c.includes(p) || p === so) return;
        if (rect(p)) { const b = bordes(p), w = ancho(b); if (Math.abs(w - 22) < 0.1) return out.push(T.O.torno(k, ...T.F(medio(b)[0], b[3] + 1, -0.4), [[11 * T.U, 0], [11 * T.U, 10 * T.U], [7 * T.U, 13 * T.U], [0, 13.6 * T.U]], undefined, { m: 'noche', atras: 15 })); if (Math.abs(w - 14) < 0.1) return out.push(T.placa(k, redondo(b, 2.6), 0.02, 0.12, 'tela', { atras: 5, op: p.op })); if (Math.abs(w - 26) < 0.1) return p.guion ? out.push(borde(T, k, caja(b), 't', { g: 1.8, guion: [5, 4], op: 0.6, h: 0.04, atras: 8 })) : out.push(T.placa(k, caja(b), 0, 0.012, 'vidrio', { atras: 10, sinFilo: true }), ...marco(T, `${k}m`, mete(b, 0.6), 2, 0, 0.07, 'madera', { atras: 9 })); return out.push(T.placa(k, caja(b), 0, 0.008, 'piedra', { op: 0.8, atras: 13, sinFilo: true })); }
        if (recta(p)) { const [a, b] = puntas(p); if (echada(p) && p.so < 0.5) return out.push(T.placa(k, cuadro(a[0], a[1] - 1, b[0], b[1] + 1), 0, 0.1, 'losa', { atras: 12 })); if (echada(p) && p.w === 3 || parada(p) && T.largo(a, b) < 6) return; }
        out.push(...T.trazo(p));
      }); return out;
    };
    const formacion = T => {
      const g = T.grupo, out = [], so = g.find(p => recta(p) && echada(p) && ancho(junta(T, [p])) > 200), y = puntas(so)[0][1], u = T.U, ti = g.filter(p => recta(p) && puntas(p)[0][0] < 21); out.push(T.placa('su', cuadro(4, y, 316, y + 4), -0.7, 0.6, 'losa', { atras: 22 }));
      if (ti.length) { const b = junta(T, ti); out.push(T.placa('ti', cuadro(b[0] - 3, b[1] - 4, b[0] + 13, y), -0.2, -0.08, 'madera', { atras: 18 })); ti.filter(echada).forEach((p, i) => out.push(T.hilo(`tr${i}`, puntas(p), 't', { g: 2, h: -0.07, atras: 15 }))); }
      g.filter(p => p.t === 'circulo' && p.r === 7).forEach((p, i) => { const r = g.filter(z => rect(z) && Math.abs(medio(bordes(z))[0] - p.x) < 1).map(bordes)[0], v = i % 6, k = `ni${i}`; out.push(T.placa(`${k}r`, redondo(r, 5), -0.18, 0.18, ROPA[v], { atras: 6 }), T.M.esfera(`${k}c`, T.F(p.x, p.y, 0), 7 * u, undefined, { m: 'piel', atras: 4 }), T.O.torno(`${k}q`, ...T.F(p.x, p.y - 1, -0.03), [[7.5 * u, 0], [6.6 * u, 4 * u], [3.4 * u, 7 * u], [0, 7.8 * u]], undefined, { m: PELO[v], atras: 3 }), ...[-2.4, 2.4].map((a, j) => T.M.esfera(`${k}o${j}`, T.F(p.x + a, p.y + 1.4, 6.6 * u), 0.9 * u, undefined, { m: 'noche', atras: 2 })), ...[-4, 4].map((a, j) => T.vara(`${k}p${j}`, [p.x + a, r[3] - 2], [p.x + a, y - 1], 2.2 * u, 't', 'noche', 0, { atras: 8 })), ...[-1, 1].map((a, j) => T.vara(`${k}m${j}`, [p.x + a * 9, r[1] + 3], [p.x + a * 13, r[1] + alto(r) * 0.8], 1.8 * u, 't', 'piel', 0, { atras: 7 }))); });
      return out;
    };
    const sobres = T => T.grupo.filter(rect).flatMap((p, i) => { const b = bordes(p), x = medio(b)[0], y = b[1] + 17; return [T.placa(`so${i}`, caja(b), -0.06, 0.1, 'yute', { atras: 10 }), T.placa(`sf${i}`, [[b[0] + 0.5, b[1] + 0.5], [b[2] - 0.5, b[1] + 0.5], [x, y]], 0.1, 0.15, 'papel', { atras: 8 }), disco(T, `sl${i}`, x, y - 2, 3, 0.15, 0.2, 'teja', { atras: 6 })]; });
    const dados = T => T.grupo.flatMap((p, i) => (rect(p) ? [T.placa(`da${i}`, redondo(bordes(p), 7), -0.6, 0.4, 'hueso', { atras: 10 })] : [disco(T, `dp${i}`, p.x, p.y, p.r, 0.4, 0.41, 'noche', { atras: 6, sinFilo: true })]));
    // La mesa servida, vista desde arriba: sillas, platos con su cuchara, y cada quien en su sitio.
    const servida = T => {
      const g = T.grupo, out = [], t = g[0], H = 0.34, cuad = rect(t); let n = 0; F = T.F;
      if (cuad) out.push(T.placa('me', caja(bordes(t)), H - 0.1, H, 'madera', { atras: 14 }), ...[[4, 4], [-4, 4], [4, -4], [-4, -4]].map(([a, b], i) => { const z = bordes(t), x = a > 0 ? z[0] + a : z[2] + a, y = b > 0 ? z[1] + b : z[3] + b; return T.M.vara(`mp${i}`, T.F(x, y, 0), T.F(x, y, H), 0.07, undefined, { m: 'tabla', atras: 18 }); })); else out.push(disco(T, 'me', t.x, t.y, t.r, H - 0.1, H, 'madera', { atras: 14 }), T.M.vara('mp', T.F(t.x, t.y, 0), T.F(t.x, t.y, H), 0.2, undefined, { m: 'tabla', atras: 18 }));
      const [cx, cy] = cuad ? medio(bordes(t)) : [t.x, t.y];
      g.slice(1).forEach(p => {
        const c = color(tinta(p.raya)) || color(tinta(p.relleno)), k = T.clave(p, 'me');
        if (rect(p)) { const b = bordes(p), [x, y] = medio(b); if (Math.abs(alto(b) - 20) < 0.1) { const a = Math.abs(x - cx) < 0.1 ? 0 : x - cx, z = Math.abs(y - cy) < 0.1 ? 0 : y - cy, L = Math.hypot(a, z), v = cuad ? (Math.abs(a) > Math.abs(z) ? [Math.sign(a), 0] : [0, Math.sign(z)]) : [a / L, z / L], w = [-v[1], v[0]], f = (i, j) => [x + v[0] * i + w[0] * j, y + v[1] * i + w[1] * j]; return out.push(T.placa(k, [f(-9, -9), f(9, -9), f(9, 9), f(-9, 9)], 0.1, 0.17, 'tabla', { atras: 16 }), T.placa(`${k}e`, [f(8, -9), f(10.6, -9), f(10.6, 9), f(8, 9)], 0.1, 0.46, 'tabla', { atras: 15 })); }
          return out.push(...tarjeta(T, k, b, c, H, { gr: 0.03, atras: 6, ...(p.w > 2 && !c ? { m: 'noche' } : null) }), ...(p.w > 2 ? [borde(T, `${k}g`, redondo(b, 3), c, { g: 3.6, h: H + 0.05, atras: 4 })] : [])); }
        if (p.t === 'circulo') { if (p.r === 7.5) return out.push(T.M.esfera(k, T.F(p.x, p.y, 0.5), 0.22, undefined, { m: PELO[n++ % 6], atras: 5 })); if (p.r === 11) return out.push(aro(T, k, p.x, p.y, 12, c, { g: 3.4, h: 0.5, atras: 3 })); if (p.r === 8) return out.push(disco(T, k, p.x, p.y, 8, H, H + 0.04, 'leche', { atras: 9 })); if (p.r === 4) return out.push(aro(T, k, p.x, p.y, 4.6, 't', { m: 'piedra', g: 1.4, h: H + 0.05, atras: 8 })); if (p.r === 2.6) return out.push(disco(T, k, p.x, p.y, 2.8, H, H + 0.05, 'acero', { atras: 7 })); }
        if (recta(p) && p.w === 9) { const [a, b] = puntas(p); return out.push(T.M.globo(k, T.F(...a, 0.3), T.F(...b, 0.3), 0.15, 0.15, undefined, { m: ROPA[n % 6], atras: 7 })); }
        if (recta(p) && p.w === 2) return out.push(T.vara(k, ...puntas(p), 0.04, 't', 'acero', H + 0.05, { atras: 7 }));
        if (recta(p) && p.w === 1) return out.push(T.hilo(k, puntas(p), 't', { g: 1.6, op: 0.6, h: H + 0.01, atras: 12 }));
        if (recta(p) && p.w === 3) return out.push(T.hilo(k, puntas(p), c, { g: 4.4, h: H + 0.02, atras: 10 }));
        if (c && cerrado(p)) return out.push(T.placa(k, puntas(p), 0.3, 0.36, undefined, { c, atras: 3, sinFilo: true })); if (c) return out.push(T.hilo(k, puntas(p), c, { g: 4.4, h: 0.33, atras: 4 }));
        out.push(...T.trazo(p));
      }); return out;
    };
    // El cuadro de los órdenes: una tarjeta por casilla en su tablero.
    const celda = p => rect(p) && tinta(p.relleno) === 'papel' && p.so < 0.5;
    const antes = T => { const c = T.suelto.filter(celda), out = []; if (c.length) { const b = junta(T, c); out.push(['el tablero', [T.placa('tb', caja(b), -0.12, 0, 'tabla', { atras: 18 }), ...marco(T, 'tm', b, 2.6, -0.14, 0.05, 'madera', { atras: 16 })]]); } const pa = T.suelto.filter(p => rect(p) && !p.relleno && p.w === 1 && p.so < 0.5); T.quita = T.quita || new Set(); pa.forEach((p, i) => { T.quita.add(p); const b = bordes(p); out.push([`el corcho ${i + 1}`, [T.placa(`pn${i}`, caja(b), -0.14, -0.02, 'carton', { atras: 18 }), ...marco(T, `pf${i}`, mete(b, 1), 2.6, -0.16, 0.04, 'madera', { atras: 16 })]]); }); return out; };
    const suelto = (p, T) => {
      const k = T.clave(p, 'or'), op = p.op < 1 ? { op: Math.max(0.4, p.op) } : null, c = color(tinta(p.raya));
      if (celda(p)) return [T.placa(k, caja(mete(bordes(p), 0.7)), 0, 0.05, 'leche', { atras: 14, sinFilo: true, ...op })];
      if (rect(p) && tinta(p.relleno) === 'papel' && alto(bordes(p)) === 24) { const b = bordes(p); return [...tarjeta(T, k, b, c, -0.02, { gr: 0.07, atras: 9, ...op }), ...(p.guion ? [borde(T, `${k}g`, redondo(b, 5), 't', { g: 2, guion: [5, 4], h: 0.08, atras: 6 })] : [disco(T, `${k}i`, medio(b)[0], b[1] + 1.6, 1.9, 0.06, 0.16, 'teja', { atras: 5 })])]; }
      if (rect(p) && !p.relleno) return [borde(T, k, redondo(bordes(p), 4), c, { g: 3.2, h: 0.08, atras: 6, ...(p.guion ? { guion: [5, 4] } : null), ...op })];
      if (rect(p) && p.ro <= 0.06 && p.raya) return [T.placa(k, redondo(bordes(p), 4), -0.02, 0.08, 'cartulina', { atras: 12 })];
      if (rect(p) && p.ro > 0.1 && !p.raya) return [T.placa(k, caja(bordes(p)), 0.08, 0.09, 'hierro', { op: 0.4, sinFilo: true, atras: 9 })];
      if (recta(p) && p.guion) return [T.hilo(k, puntas(p), c || 't', { g: 2, guion: [5, 4], h: 0.11, atras: 6 })];
      if (recta(p)) return [T.hilo(k, puntas(p), c || 't', { g: Math.max(2.4, p.w * 1.2), h: 0.09, atras: 5, ...op })];
      if (cerrado(p) && p.relleno) return [T.placa(k, puntas(p), 0.03, 0.1, c ? undefined : 'noche', { c, atras: 4, sinFilo: true })];
      return null;
    };
    let F = null; const num = mesa && d.numeros ? new Set(d.numeros.map(String)) : null;
    return { ...(mesa ? { vuelca: 0.98, h: 0.12 } : { pie: true, vuelca: 0.12, h: e === 'edificio' ? 0.16 : 0.12, fondo: 0.9 }), objetos: { banca, edificio, formacion, sobres, dados, tarjetas: T => T.grupo.filter(rect).flatMap((p, i) => tarjeta(T, `tj${i}`, bordes(p), undefined, 0)), mesa: servida }, antes, suelto,
      letra: (p, z) => (num && p.obj === 'mesa' && num.has(z) && F ? { clavada: true, p: F(p.x, p.y - p.tam * 0.35, 0.4) } : e === 'banca' && p.obj === 'banca' && z.length > 1 ? { tam: 11.2 } : e === 'edificio' && p.obj ? { clavada: true } : !p.obj && !mesa && p.tam === 14 && p.ancla === 'middle' && !/^\d+\. /.test(z) && z.length < 9 ? (e === 'banca' ? { clavada: true, tam: 12.6 } : { clavada: true }) : null) };
  };

  // ---------- planteo de ecuaciones ----------
  const enunciado = (q, patio) => {
    const d = q.datos, e = d.escena, lap = /lapicer/i.test(JSON.stringify(d));
    const tanque = T => {
      const g = T.grupo, u = g.find(p => uno(p) && puntas(p).length === 4 && !p.L[0].cerrada && p.w === 2.5), b = T.caja(puntas(u)), do_ = g.find(p => cerrado(p) && p.w === 2), D = T.caja(puntas(do_)), out = [], Z0 = -0.5, Z1 = 0.36;
      out.push(T.placa('ba', cuadro(b[0] - 8, b[3], b[2] + 8, b[3] + 5), Z0 - 0.2, Z1 + 0.16, 'losa', { atras: 20 }), T.placa('fo', caja(b), Z0, Z0 + 0.05, 'plastico', { atras: 18 }));
      g.forEach(p => {
        if (p === u || p === do_) return; const k = T.clave(p, 'tq'), c = color(tinta(p.raya)) || color(tinta(p.relleno));
        if (rect(p) && !p.guion) { const z = bordes(p); return out.push(T.placa(k, cuadro(b[0] + 2, z[1], b[2] - 2, z[3]), Z1 - 0.12, Z1 - 0.03, c ? undefined : 'agua', { c, op: 0.62, sinFilo: true, atras: 12 })); }
        if (rect(p)) return out.push(borde(T, k, caja(bordes(p)), 't', { g: 1.8, guion: [5, 4], op: 0.75, h: Z1 + 0.01, atras: 5 }));
        if (recta(p)) { const [a, z] = puntas(p); if (p.w === 3 && echada(p) && T.largo(a, z) > 90) return; if (echada(p) && p.w === 2 && T.largo(a, z) > 80) return out.push(T.hilo(k, [[b[0] + 2, a[1]], [b[2] - 2, a[1]]], c || 't', { g: 3, h: Z1, atras: 6 })); if (p.guion) return out.push(...[0, 1, 2].map(i => T.M.globo(`${k}${i}`, T.F(a[0], a[1] + (z[1] - a[1]) * (i + 0.15) / 3, 0), T.F(a[0], a[1] + (z[1] - a[1]) * (i + 0.75) / 3, 0), 0.03, 0.065, c, { atras: 3 }))); if (p.w === 2.5) return out.push(T.hilo(k, puntas(p), c || 't', { g: 4, h: Z1 + 0.03, atras: 2 })); }
        if (p.t === 'trazo' && !p.relleno && (p.w === 4 || p.w === 2.5)) return p.L.forEach((s, j) => s.pts.slice(1).forEach((z, i) => out.push(T.vara(`${k}${j}${i}`, s.pts[i], z, p.w === 4 ? 0.09 : 0.05, c || 't', 'hierro', 0, { atras: 4 }))));
        out.push(...T.trazo(p));
      });
      out.push(...[[b[0], b[0] + 2.4], [b[2] - 2.4, b[2]]].flatMap(([a, z], i) => [T.placa(`pa${i}`, cuadro(a, b[1], z, b[3]), Z1 - 0.06, Z1 + 0.02, 'hierro', { atras: 7, sinFilo: true })]), T.placa('vi', caja(b), Z1 - 0.03, Z1, 'vidrio', { op: 0.16, sinFilo: true, atras: 8 }), T.placa('br', [[D[0], D[3] + 1.6], [D[0], D[3]], [D[0] + 14, D[1]], [D[2] - 14, D[1]], [D[2], D[3]], [D[2], D[3] + 1.6]], Z0, Z1 + 0.04, 'noche', { atras: 6 }), T.placa('bt', cuadro(D[0] + 34, D[1] - 3, D[2] - 34, D[1]), -0.4, 0.1, 'hierro', { atras: 5 }));
      return out;
    };
    const bancas = T => {
      const g = T.grupo, out = [], u = T.U; let n = 0; const y0 = {};
      g.forEach((p, i) => {
        if (rect(p)) { const b = bordes(p), v = p.guion; n++; y0[Math.round(b[1])] = 1; out.push(T.placa(`bn${n}`, caja([b[0], b[1], b[2], b[1] + 3.4]), -0.36, 0.34, v ? 'cartulina' : 'tabla', { atras: 6, ...(v ? { op: 0.5 } : null) }), ...[b[0] + 2, b[2] - 2].map((x, j) => T.vara(`bp${n}${j}`, [x, b[1] + 3], [x, b[1] + 10], 0.05, 't', 'hierro', 0.28, { atras: 7, ...(v ? { op: 0.5 } : null) }))); if (v) out.push(borde(T, `bg${n}`, caja([b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 5]), 't', { g: 1.6, guion: [4, 3], h: 0.36, op: 0.8, atras: 3 })); return; }
        if (p.t !== 'circulo') return; const c = color(tinta(p.relleno)), s = g[i + 1] && recta(g[i + 1]) && g[i + 1].w === 2, k = `al${i}`;
        if (s) { const z = puntas(g[i + 1])[1][1]; return out.push(T.O.torno(k, ...T.F(p.x, z, 0), [[2.9 * u, 0], [2.5 * u, 5 * u], [1.2 * u, 8 * u]], undefined, cuerpo('noche', c, { atras: 3 })), T.M.esfera(`${k}c`, T.F(p.x, z - 10.4, 0), 2.7 * u, undefined, { m: 'piel', atras: 2 })); }
        const bn = g.filter(z => rect(z) && bordes(z)[1] > p.y).map(bordes).sort((a, b) => a[1] - b[1])[0], base = bn[1], atras = base - p.y > 8, h = atras ? -0.2 : 0.12, y = atras ? base - 6 : base;
        out.push(T.O.torno(k, ...T.F(p.x, y, h), [[2.5 * u, 0], [2.3 * u, 3.4 * u], [1 * u, 5 * u]], undefined, cuerpo('noche', c, { atras: atras ? 5 : 3 })), T.M.esfera(`${k}c`, T.F(p.x, y - 6.6, h), 2.3 * u, undefined, { m: 'piel', atras: atras ? 4 : 2 }));
      });
      const f = Object.keys(y0).map(Number); return [...f.map((y, i) => T.placa(`pi${i}`, cuadro(4, y + 10, 316, y + 12.4), -0.6, 0.6, 'losa', { atras: 18 })), ...out];
    };
    const edades = T => {
      const g = T.grupo, r = bordes(g.find(rect)), out = [T.placa('ho', caja(r), -0.05, 0.03, 'leche', { atras: 14 }), T.placa('ta', caja([r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4]), -0.22, -0.05, 'madera', { atras: 16 })]; g.filter(recta).forEach((p, i) => out.push(T.hilo(`li${i}`, puntas(p), 't', { g: 1.6, op: 0.7, h: 0.04, atras: 11 })));
      g.filter(p => p.t === 'circulo').forEach((p, i) => { const z = g.find(v => cerrado(v) && Math.abs(medio(T.caja(puntas(v)))[0] - p.x) < 1 && T.caja(puntas(v))[1] > p.y && T.caja(puntas(v))[1] - p.y < 14), b = T.caja(puntas(z)); out.push(...patio.persona(T, `pe${i}`, p.x, b[3], (b[3] - p.y) * 1.24, undefined, 0), T.placa(`pi${i}`, cuadro(p.x - 13, b[3], p.x + 13, b[3] + 3), -0.4, 0.4, 'losa', { atras: 9 })); }); return out;
    };
    const ruta = T => {
      const g = T.grupo, out = [], via = g.find(p => recta(p) && p.w === 5), cu = g.filter(p => p.t === 'circulo' && p.r === 5), tr = g.filter(p => rect(p) && Math.abs(alto(bordes(p)) - 8) < 0.1), co = g.filter(p => rect(p) && Math.abs(alto(bordes(p)) - 13) < 0.1); let n = 0;
      if (via) { const [a, b] = puntas(via); out.push(T.placa('vi', cuadro(a[0], a[1] - 2, b[0], b[1] + 4), -0.34, 0.34, 'pista', { atras: 14 })); for (let i = 0; i < 14; i++) { const x = a[0] + 12 + (b[0] - a[0] - 24) * i / 13; out.push(T.placa(`vl${i}`, cuadro(x - 4, a[1] - 2.06, x + 4, a[1] - 1.9), -0.03, 0.03, 'leche', { atras: 12, sinFilo: true })); } }
      cu.forEach((p, i) => out.push(T.placa(`ca${i}`, cuadro(p.x - 6, p.y - 7, p.x + 6, p.y + 3), -0.2, 0.36, 'pared', { atras: 8 }), T.placa(`ct${i}`, [[p.x - 8, p.y - 7], [p.x, p.y - 13], [p.x + 8, p.y - 7]], -0.24, 0.42, 'teja', { atras: 7 }), T.placa(`cp${i}`, cuadro(p.x - 1.8, p.y - 3, p.x + 1.8, p.y + 3), 0.36, 0.38, 'tabla', { atras: 6, sinFilo: true })));
      tr.forEach((p, i) => { const b = bordes(p), c = color(tinta(p.raya)); out.push(T.placa(`tr${i}`, cuadro(b[0], b[1], b[2], b[3] - 1), -0.34, 0.34, 'pista', { atras: 11 }), T.placa(`tc${i}`, cuadro(b[0], b[1] + 1.4, b[2], b[3] - 1), 0.34, 0.37, c ? undefined : 'noche', { c, atras: 9, sinFilo: true })); });
      g.filter(p => recta(p) && parada(p) && T.largo(...puntas(p)) > 11 && T.largo(...puntas(p)) < 13).forEach((p, i) => { const [a, b] = puntas(p); out.push(T.placa(`hi${i}`, cuadro(a[0] - 1.4, a[1] - 3, a[0] + 1.4, b[1]), 0.37, 0.46, 'leche', { atras: 5 }), T.placa(`hj${i}`, cuadro(a[0] - 1.4, a[1] - 3, a[0] + 1.4, a[1] + 1), 0.46, 0.47, 'noche', { atras: 4, sinFilo: true })); });
      if (co.length) co.forEach(p => { const b = bordes(p), [x] = medio(b); out.push(...patio.COSA.combi(T, `cb${n++}`, x, b[3] - 6.4, 1.1, color(tinta(p.raya)))); });
      else g.filter(p => p !== via && !cu.includes(p) && !tr.includes(p) && !(recta(p) && parada(p))).forEach(p => out.push(...T.trazo(p)));
      return out;
    };
    const estante = T => {
      const g = T.grupo, out = []; let n = 0, m = 0; g.forEach(p => {
        if (recta(p)) { const [a, b] = puntas(p); return out.push(T.placa(`re${m++}`, cuadro(a[0], a[1] - 1, b[0], b[1] + 2.4), -0.4, 0.36, 'tabla', { atras: 12 })); } if (!rect(p)) return;
        const b = bordes(p), c = color(tinta(p.raya)), k = `cu${n++}`, w = ancho(b), x = medio(b)[0];
        if (lap) { const r = Math.min(3.2, w / 2) * T.U; return out.push(T.M.vara(k, T.F(x, b[3], 0), T.F(x, b[1] + 6, 0), r, c, { ...(c ? null : { m: 'piedra' }), atras: 5 }), T.O.torno(`${k}p`, ...T.F(x, b[1] + 6.4, 0), [[r, 0], [r * 0.3, 4.4 * T.U], [0, 6 * T.U]], undefined, { m: 'madera', atras: 4 })); }
        out.push(T.placa(k, caja(b), -0.34, 0.26, c ? undefined : 'piedra', { c, atras: 6 }), T.placa(`${k}e`, cuadro(b[0] + w * 0.2, b[1] + 6, b[2] - w * 0.2, b[1] + 15), 0.26, 0.27, 'leche', { atras: 4, sinFilo: true }), T.placa(`${k}h`, cuadro(b[0] + 1.2, b[1] - 0.4, b[2] - 1.2, b[1] + 0.6), -0.3, 0.2, 'leche', { atras: 5, sinFilo: true }));
      }); return out;
    };
    return { pie: true, vuelca: e === 'ruta' ? 0.16 : e === 'estante' || e === 'bancas' ? 0.08 : 0.14, h: e === 'tanque' ? 0.4 : e === 'edades' ? 0.1 : 0.38, fondo: 0.9, objetos: { tanque, bancas, edades, ruta, estante }, mueve: (p, z) => (p.obj === 'tanque' && z.length === 1 ? null : e === 'tanque' && !p.obj && p.y < 26 ? [0, -7] : p.obj === 'estante' && p.peso === 700 && z !== '…' ? [0, -3] : p.obj === 'bancas' && z !== '…' ? [0, -3] : p.obj === 'ruta' ? [0, p.y > 40 ? -6 : -3] : p.obj === 'edades' && p.ancla === 'middle' && p.tam === 14 ? [0, -5] : null), letra: p => (e === 'edades' && p.ancla === 'middle' && p.tam === 16 ? { clavada: true } : null) };
  };

  function de(q, patio) {
    if (q.pieza === 'rm-casillas') return casillas(q);
    if (q.pieza === 'rm-flujo') return flujo(q);
    if (q.pieza === 'rm-orden') return orden(q);
    if (q.pieza === 'rm-enunciado') return enunciado(q, patio);
    return {};
  }
  return { util: { tinta, color, cuadro, caja, puntas, uno, rect, bordes, recta, cerrado, ancho, alto, medio, mete, parada, echada, junta, disco, aro, borde, marco, redondo, tarjeta }, de };
});
