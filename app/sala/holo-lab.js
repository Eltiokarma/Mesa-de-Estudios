/*
 * El laboratorio de Química en la luz (docs/holograma.md, «Objetos de verdad»): lo que comparten las escenas que muestran
 * partículas, vasos y gráficas. Las partículas salen de los datos de la pieza quim-particulas (cuántas, de qué especie y en
 * qué sitio de su caja); aquí se reparten además en el fondo, porque un vaso no es una hoja. El nivel de un líquido o de un
 * émbolo es la misma fracción que trae la caja: el volumen dibujado es el volumen.
 *
 *   const L = Holo.lab(M, datos, medioAncho, corte)        medioAncho: el de la `caja` de la escena; con él, L.u es un px
 *   L.dentro(caja, s, región)     las partículas visibles, en las coordenadas del recipiente { r | w, f | bola, z0, z1 }
 *   L.lupa(k, centro, R, foco, caja, s)   las mismas, en una lupa que sale de una cosa
 *   L.pie(k, x, líneas) · L.clave(k, x, cuenta, fila)      los rótulos al pie, en filas
 *   L.grafica(ejes, sitio)        los datos de la pieza «ejes» en una pizarra
 *   L.repisa(k, x0, x1, z, eje) · L.reglon(recta, x0, x1, z)      una recta numérica de madera, y la pieza «recta» sobre ella
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { lab: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI;
  const hash = (a, b) => { let h = (Math.imul(a + 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35)) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x7FEB352D); h ^= h >>> 15; h = Math.imul(h, 0x846CA68B); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  return function (M, d, W, corte = 0) {
    const O = M.cosas, u = 2 * W / 336, ve = x => (x.desde || 0) <= corte && !(x.hasta < corte), especies = d.especies || {}, atomos = d.atomos || {};
    // Un título; si no cabe en `max` letras, en dos líneas parejas.
    const dos = (t, max = 99) => { if (!t || t.length <= max) return t ? [t] : []; const p = t.split(' '); let m = null; for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), w = Math.max(a.length, b.length); if (!m || w < m.w) m = { w, r: [a, b] }; } return m ? m.r : [t]; };
    // Filas al pie de un objeto: textos, o { t, c, tam, peso }. Van en px, así que no crecen con la escena.
    const pie = (k, x, filas, o = {}) => filas.filter(Boolean).map((f, i) => { const g = typeof f === 'object' && !Array.isArray(f) ? f : { t: f }; return M.l(`${k}${i}`, [x, o.y || 0, 0], Array.isArray(g.t) ? g.t : [{ t: g.t, c: g.c }], { tam: g.tam || o.tam || 14.5, peso: g.peso, dy: (o.dy || 16) + i * 17 }); });

    // ---------- partículas ----------
    const molecula = (k, e, [x, y, z], s, o = {}) => (especies[e] || [[e, 0, 0]]).flatMap(([t, dx, dy], i) => { const A = Object.assign({ r: 6 }, atomos[t]), ra = A.r * s, X = x + dx * s, Y = y - (i % 3) * ra * 0.1, Z = z - dy * s, L = ra * 0.56, at = o.atras === undefined ? undefined : o.atras - 0.004, signo = (n, a, b) => M.linea(`${k}.${i}${n}`, [a, b], 'luz', { g: Math.max(1.8, ra / u * 0.36), halo: 0, atras: at, op: o.op, viene: o.viene, adentro: o.adentro }); return [M.esfera(`${k}.${i}`, [X, Y, Z], ra, A.el ? undefined : A.color, Object.assign({ el: A.el, m: A.m, vidrio: A.el === 'H' && !A.carga ? 0.55 : undefined, sinSombra: true, filo: 0.8 }, o)), ...(A.carga ? [signo('h', [X - L, Y - ra * 1.02, Z], [X + L, Y - ra * 1.02, Z]), ...(A.carga === '+' ? [signo('v', [X, Y - ra * 1.02, Z - L], [X, Y - ra * 1.02, Z + L])] : [])] : [])]; });
    // Las que se ven en este paso, con un nombre que no cambia entre pasos: por eso se las ve viajar.
    const vivas = c => { const out = [], n = {}; let i = 0, total = 0; for (const g of c.particulas || []) total += g.n === undefined ? 1 : g.n; const col = d.columnas || Math.max(1, Math.ceil(Math.sqrt(total * 1.3))), fil = Math.max(1, Math.ceil(total / col));
      for (const g of c.particulas || []) for (let j = 0; j < Math.max(0, Math.round(g.n === undefined ? 1 : g.n)); j++, i++) {
        let x = g.x, y = g.y; if (!Number.isFinite(x) || !Number.isFinite(y)) { x = ((i % col) + 0.5 + (hash(i, 3) - 0.5) * 0.4) / col; y = (Math.floor(i / col) + 0.5 + (hash(3, i) - 0.5) * 0.4) / fil; }
        // El temblor de la pieza (`agita`, en segundos), pasado a fracción de la caja.
        if (Number.isFinite(d.agita)) { const a = Number.isFinite(d.agitaAmp) ? d.agitaAmp : (d.separacion || 20) / 6; x += a / 300 * Math.sin(2 * PI * ((0.6 + 0.8 * hash(i + 3, 29)) * d.agita + hash(i + 41, 1))); y += a / 130 * Math.sin(2 * PI * ((0.6 + 0.8 * hash(31, i + 7)) * d.agita + hash(43, i + 2))); }
        if (!ve(g)) continue; const m = (n[g.e] = (n[g.e] || 0) + 1) - 1; out.push({ e: g.e, id: `${g.e}${m}`, x, y, i, resalta: g.resalta }); }
      return out; };
    const largo = e => Math.max(...(especies[e] || [[e, 0, 0]]).map(([t, x, y]) => Math.max(Math.abs(x), Math.abs(y)) + ((atomos[t] || {}).r || 6)));
    // Lo que la pieza resalta (lo que sobra) lleva un aro de puntos.
    const aroDe = (k, [x, y, z], r) => M.linea(k, Array.from({ length: 25 }, (_, j) => [x + r * Math.cos(j * PI / 12), y, z + r * Math.sin(j * PI / 12)]), 't', { g: 1.8, guion: [4, 3], halo: 0, atras: -2 });
    const dentro = (c, s, g, o = {}) => vivas(c).flatMap(q => { const b = largo(q.e) * s, w = hash(q.i + 5, 17) * 2 - 1; let x, y, z;
      if (g.bola) { const R = g.bola - b; x = (2 * q.x - 1) * R * 0.66; z = g.z + (1 - 2 * q.y) * R * 0.66; y = w * Math.sqrt(Math.max(0, R * R - x * x - (z - g.z) ** 2)) * 0.7; }
      else { z = g.z1 - b - q.y * Math.max(0, g.z1 - g.z0 - 2 * b); if (g.z1 - g.z0 < 2 * b) z = (g.z0 + g.z1) / 2; if (g.r) { const R = Math.max(0, g.r - b); x = (2 * q.x - 1) * R * 0.94; y = w * Math.sqrt(Math.max(0, R * R - x * x)) * 0.8; } else { x = (2 * q.x - 1) * Math.max(0, g.w - b); y = w * Math.max(0, g.f - b); } }
      return [...molecula(`p${q.id}`, q.e, [x, y, z], s, Object.assign({ viene: [0, 0, 26 * u], adentro: true }, o)), ...(q.resalta ? [aroDe(`p${q.id}.aro`, [x, y - b, z], b * 1.35)] : [])]; });
    // La lupa: aro de bronce, su mango y, adentro, las partículas. El cono dice de dónde sale la vista.
    const lupa = (k, [cx, cy, cz], R, [fx, fy, fz], c, s, o = {}) => { const aro = (r, y) => Array.from({ length: 33 }, (_, j) => [cx + r * Math.cos(j * PI / 16), y, cz + r * Math.sin(j * PI / 16)]), lado = Math.abs(cx - fx) > R * 0.9, sg = Math.sign(fx - cx) || 1;
      return [M.lamina(`${k}c`, lado ? [[fx, fy, fz], [cx + sg * R * 0.5, cy, cz + R * 0.86], [cx + sg * R * 0.5, cy, cz - R * 0.86]] : [[fx, fy, fz], [cx - R * 0.8, cy, cz - R * 0.6], [cx + R * 0.8, cy, cz - R * 0.6]], undefined, { m: 'papel', a: 0.16, a0: 0.3, borde: 0.18, atras: 0.6 }), M.punto(`${k}f`, [fx, fy, fz], 't', { r: 3.4, hueco: true, atras: -5 }),
        M.lamina(`${k}l`, aro(R, cy).slice(0, 32), undefined, { m: o.m || 'papel', a: o.m ? 0.4 : 0.5, a0: o.m ? 0.4 : 0.5, borde: 0, atras: 0.5 }), M.linea(`${k}a`, aro(R, cy), undefined, { m: 'bronce', g: 4.4, atras: 0.45 }), ...(o.mango === false ? [] : [M.vara(`${k}m`, [cx + R * 0.74, cy, cz - R * 0.74], [cx + R * 1.02, cy, cz - R * 1.02], R * 0.075, undefined, { m: 'tabla', atras: 0.55 })]),
        ...(c ? vivas(c).flatMap((q, n) => { const b = largo(q.e) * s, r = R - b * 0.8; let x = (2 * q.x - 1) * R * 0.86, z = (1 - 2 * q.y) * R * 0.8; const h = Math.hypot(x, z); if (h > r) { x *= r / h; z *= r / h; } return molecula(`${k}p${q.id}`, q.e, [cx + x, cy - 0.25, cz + z], s, { atras: -1 - n * 0.01, viene: [0, 0, 14 * u] }); }) : [M.l(`${k}q`, [cx, cy - 0.2, cz], '?', { tam: 34 })])]; };
    // La clave: cada especie en chico y su texto, en una fila al pie.
    const clave = (k, x, cuenta, fila, o = {}) => { const l = (cuenta || []).filter(ve), s = u * 0.92, an = l.map(q => largo(q.e) * 2 * 0.92 + 9 + q.texto.length * 7.9), por = o.por || l.length || 1, out = []; const y0 = o.y || 0, z = f => -((o.dy || 16) + (fila + f) * 18) * u;
      for (let f = 0; f * por < l.length; f++) { const gr = l.slice(f * por, (f + 1) * por), ga = an.slice(f * por, (f + 1) * por), tot = ga.reduce((a, b) => a + b, 0) + 14 * (gr.length - 1); let px = -tot / 2; gr.forEach((q, i) => { const b = largo(q.e) * 0.92; out.push(...molecula(`${k}${q.e}`, q.e, [x + (px + b) * u, y0, z(f)], s, { atras: -3 }), M.l(`${k}t${q.e}`, [x + (px + 2 * b + 8) * u, y0, z(f)], q.texto, { tam: 14, ancla: 'izq', dy: 1 })); px += ga[i] + 14; }); }
      return out; };

    // ---------- gráficas ----------
    // La pieza «ejes» en una pizarra de papel. sitio: { x0, x1, z0, z1, y } es el rectángulo de los ejes.
    const grafica = (e, { x0, x1, z0, z1, y = 0 }, o = {}) => {
      const X = v => x0 + (x1 - x0) * (v - e.x.min) / (e.x.max - e.x.min), Z = v => z0 + (z1 - z0) * (v - e.y.min) / (e.y.max - e.y.min), f = (a, v) => M.num(v, a.decimales || 0), marcas = a => { const n = Math.round((a.max - a.min) / a.paso), out = []; for (let i = 0; i <= n; i++) out.push([a.min + i * a.paso, i % (a.cada || 1) === 0]); return out.filter(q => q[0] <= a.max + 1e-9); }, dentroDe = (px, py) => px >= e.x.min - 1e-9 && px <= e.x.max + 1e-9 && py >= e.y.min - 1e-9 && py <= e.y.max + 1e-9, q = 36 * u, nx = Math.ceil((e.x.max - e.x.min) / e.x.paso / 4);
      const out = [O.caja('gp', x0 - q, y, z0 - 40 * u, x1 + 12 * u, y + 0.12, z1 + 24 * u, 'papel', { atras: 2 }), ...[x0 - q * 0.5, x1 - 4 * u].map((x, i) => O.palo(`gl${i}`, [x, y + 0.5, 0], [x, y + 0.16, z1 + 10 * u], 2.2 * u, 'tabla', { atras: 3 })),
        M.linea('gx', [[x0, y - 0.05, z0], [x1 + 5 * u, y - 0.05, z0]], 't', { g: 1.8, halo: 0, atras: 1 }), M.linea('gy', [[x0, y - 0.05, z0], [x0, y - 0.05, z1 + 6 * u]], 't', { g: 1.8, halo: 0, atras: 1 }),
        ...marcas(e.x).filter((m, i) => m[1] && i % nx === 0).map(([v], i) => M.l(`gmx${i}`, [X(v), y - 0.05, z0], f(e.x, v), { tam: 12.5, dy: 11 })), ...marcas(e.y).filter(m => m[1]).flatMap(([v], i) => [M.l(`gmy${i}`, [x0, y - 0.05, Z(v)], f(e.y, v), { tam: 12.5, ancla: 'der', dx: -5 }), ...(v > e.y.min ? [M.linea(`ggy${i}`, [[x0, y - 0.05, Z(v)], [x1, y - 0.05, Z(v)]], 't', { g: 0.8, a: 0.25, halo: 0, atras: 1 })] : [])]),
        M.l('gnx', [x1, y - 0.05, z0], [{ t: `${e.x.nombre}${e.x.unidad ? ` (${e.x.unidad})` : ''}`, c: e.x.color }], { tam: 14, dy: 28, ancla: 'der' }), M.l('gny', [x0, y - 0.05, z1], [{ t: o.nombreY || `${e.y.nombre}${e.y.unidad ? ` (${e.y.unidad})` : ''}`, c: e.y.color }], { tam: 14, dy: -15, ancla: 'izq', dx: -26 })];
      (e.curvas || []).forEach((c, i) => { if (!ve(c)) return; let pts = c.puntos, t = []; for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[j + 1]; if (dentroDe(...a)) t.push(a); if (b && dentroDe(...a) !== dentroDe(...b)) { const [p, r] = dentroDe(...a) ? [a, b] : [b, a], tope = r[1] > e.y.max ? e.y.max : r[1] < e.y.min ? e.y.min : null; if (tope !== null) t.push([p[0] + (r[0] - p[0]) * (tope - p[1]) / (r[1] - p[1]), tope]); } }
        if (t.length > 1) out.push(M.linea(`gc${i}`, t.map(([a, b]) => [X(a), y - 0.12, Z(b)]), c.color === 'tinta' ? 't' : c.color || 't', { g: c.discontinua ? 2.4 : 3.4, guion: c.discontinua ? [6, 4] : undefined, atras: -1 })); if (c.rotulo && c.en) out.push(M.l(`gr${i}`, [Math.max(X(c.en[0]), x0 + (c.rotulo.length * 5 + 6) * u), y - 0.12, Z(c.en[1])], [{ t: c.rotulo, c: c.color === 'tinta' ? 't' : c.color }], { tam: 13.5, sola: true, dentro: true })); });
      (e.puntos || []).forEach((p, i) => { if (!ve(p)) return; const P = [X(p.x), y - 0.2, Z(p.y)], c = p.color === 'tinta' ? 't' : p.color || 't'; if (p.guias) out.push(M.linea(`gh${i}`, [[x0, y - 0.1, P[2]], P, [P[0], y - 0.1, z0]], c, { g: 1.2, guion: [4, 3], halo: 0, atras: -0.5 })); out.push(M.punto(`gq${i}`, P, c, { r: 5, hueco: p.abierto, atras: -2 })); if (p.rotulo) out.push(M.l(`gs${i}`, P, [{ t: p.rotulo, c }], { tam: 14, dy: -13, sola: true, dentro: true, ancla: (p.x - e.x.min) / (e.x.max - e.x.min) > 0.6 ? 'der' : 'izq', dx: (p.x - e.x.min) / (e.x.max - e.x.min) > 0.6 ? -4 : 6 })); });
      return { cuerpos: out, X, Z };
    };
    // ---------- rectas numéricas de madera ----------
    // La repisa: una tabla con marcas de `e.min` a `e.max`; X(valor) dice dónde pararse encima.
    const repisa = (k, x0, x1, z, e, o = {}) => { const n = Math.round((e.max - e.min) / e.paso), cada = e.cada || 1, X = v => x0 + (x1 - x0) * (v - e.min) / (e.max - e.min), g = o.g || 0.16; return { X, cuerpos: [O.caja(`${k}t`, x0 - 0.3, -0.45, z - g, x1 + 0.3, 0.45, z, 'madera'), ...Array.from({ length: n + 1 }, (_, i) => O.raya(`${k}r${i}`, [[X(e.min + i * e.paso), -0.46, z], [X(e.min + i * e.paso), -0.46, z - g * (i % cada ? 0.4 : 0.85)]], 'noche', { g: i % cada ? 1 : 1.8, halo: 0 })), ...(o.mudo ? [] : Array.from({ length: Math.floor(n / cada) + 1 }, (_, i) => M.l(`${k}n${i}`, [X(e.min + i * cada * e.paso), -0.46, z - g], M.num(e.min + i * cada * e.paso, e.decimales || 0), { tam: 13, dy: 10 })))] }; };
    // Los datos de la pieza «recta» sobre una repisa: un punto es una bolita, o una estaca si `o.estaca(punto)`; un salto, un arco con flecha.
    const reglon = (e, x0, x1, z, o = {}) => { const R = repisa('rg', x0, x1, z, e, { g: 0.24 }), out = [...R.cuerpos]; (e.elementos || []).filter(ve).forEach((p, i) => { const c = p.color || 't';
      if (p.tipo === 'salto') { const a = R.X(p.a), b = R.X(p.b), h = 0.55 + Math.abs(b - a) * 0.12, pts = Array.from({ length: 17 }, (_, j) => [a + (b - a) * j / 16, -0.35, z + 0.32 + h * Math.sin(PI * j / 16)]); out.push(M.linea(`rs${i}`, pts.slice(0, 15), c, { g: 3, halo: 0, atras: -2 }), M.flecha(`rf${i}`, pts[13], pts[16], c, { g: 3, atras: -2 })); if (p.rotulo) out.push(M.l(`rl${i}`, pts[8], [{ t: p.rotulo, c }], { tam: 15, peso: 700, dy: -12 })); return; }
      const x = R.X(p.x), es = o.estaca && o.estaca(p), alto = es ? (p.fila === 3 ? 1.6 : 1) : 0, orilla = x > x1 - 1 ? 1 : x < x0 + 1 ? -1 : 0; if (es) out.push(M.vara(`rp${i}`, [x, 0, z], [x, 0, z + alto], 0.05, c), M.esfera(`rb${i}`, [x, 0, z + alto], 0.13, c)); else out.push(M.esfera(`rb${i}`, [x, -0.35, z + 0.17], 0.17, o.bola ? undefined : c, o.bola ? { m: o.bola } : undefined));
      if (p.rotulo) out.push(M.l(`re${i}`, [x, es ? 0 : -0.45, z + alto], [{ t: p.rotulo, c: p.color }], { tam: 16, peso: 700, dy: es ? -14 : 33, ancla: orilla > 0 ? 'der' : orilla < 0 ? 'izq' : undefined, dx: 14 * orilla })); }); return out; };

    // ---------- uno, dos o tres recipientes con lo que guardan ----------
    // El nivel es la fracción de la caja; una caja sin nivel es un frasco tapado, con su contenido repartido en todo el alto.
    // Da los actos (objeto por objeto) y necesita E(W, H + 0.25, …).
    const vasos = (cs, o = {}) => { const N = cs.length, CW = o.CW || (N === 3 ? 3.45 : 4.5), R = o.R || (N === 3 ? 1.2 : 1.5), H = o.H || 4.2, s = u * (o.s || (N === 3 ? 0.95 : 1.15)), X = i => (i - (N - 1) / 2) * CW, y = -R * 0.85;
      return [...cs.map((c, i) => { const n = c.forma === 'vaso' ? c.nivel : 0, z = c.forma === 'vaso' ? H * n : H * 0.92; return [c.titulo, [...O.cilindro(`c${i}`, [X(i), 0, 0], R, H, n, { tapa: c.forma !== 'vaso', dentro: [...dentro(c, s, { r: R * 0.95, z0: 0.05, z1: z }), ...((o.dentro && o.dentro(c, i)) || [])] }), ...pie(`n${i}`, X(i), [{ t: c.titulo, peso: 600 }, c.rotulo], { tam: N === 3 ? 14 : 15, y }), ...clave(`k${i}`, X(i), c.cuenta, 1, { dy: 20, y, por: o.por }), ...(vivas(c).length || !o.duda ? [] : [M.l(`q${i}`, [X(i), -R, H * 0.5], '?', { tam: 40 })])]]; }), ...(o.flecha && N > 1 ? [['la flecha', [M.flecha('fl', [-0.42, -0.6, 0.9], [0.42, -0.6, 0.9], 't', { g: 0.11, atras: -0.5 })]]] : [])]; };

    // ---------- la balanza que compara los dos lados de una ecuación ----------
    // izq y der: especies repetidas tantas veces como su coeficiente. Los átomos no aparecen ni se pierden, así que los
    // platillos quedan a nivel solo cuando la ecuación está balanceada: se inclina con la masa de verdad (en u).
    const MASA = { H: 1, C: 12, N: 14, O: 16, Mg: 24, S: 32, Cl: 35.5, Mn: 55, Fe: 56, e: 0 };
    const masaDe = l => l.reduce((t, e) => t + (especies[e] || [[e]]).reduce((q, [x]) => { const el = (atomos[x] || {}).el || x; return q + (MASA[el] === undefined ? NaN : MASA[el]); }, 0), 0);
    const platillos = (izq, der, w, o = {}) => { const a = masaDe(izq), b = masaDe(der), dif = (b - a) / Math.max(a, b, 1), g = !izq.length || !der.length || Math.abs(dif) < 1e-6 ? (o.vacia && !der.length ? 0 : Math.sign(b - a) * (Math.abs(dif) < 1e-6 ? 0 : 13)) : Math.sign(dif) * Math.max(4, Math.min(13, 26 * Math.abs(dif))), B = O.balanza('ba', [0, 0, 0], w, g, { h: w * 1.42, cuelga: w * 0.92 });
      const pone = (l, [x, , z], k) => { const s = u * (o.s || 0.86), n = {}, filas = [[]]; let an = 0; const ancho = B.r * 1.72; l.forEach(e => { const q = largo(e) * 2 * s * 1.06; if (an + q > ancho && filas[filas.length - 1].length) { filas.push([]); an = 0; } filas[filas.length - 1].push([e, q]); an += q; }); let zz = z + B.r * 0.12; return filas.flatMap((f, i) => { const tot = f.reduce((t, q) => t + q[1], 0), alto = Math.max(...f.map(q => q[1])) * 0.72; let px = x - tot / 2; zz += alto / 2; const out = f.flatMap(([e, q]) => { n[e] = (n[e] || 0) + 1; const c = molecula(`${k}${e}${n[e]}`, e, [px + q / 2, -B.r * 0.2 + i * B.r * 0.16, zz], s, { viene: [0, 0, 30 * u] }); px += q; return c; }); zz += alto / 2; return out; }); };
      return { balanza: [...B.cuerpos, ...(der.length || !o.duda ? [] : [M.l('bq', [B.der[0], -B.r * 0.4, B.der[2] + B.r * 0.5], '?', { tam: 36 })])], izq: pone(izq, B.izq, 'bi'), der: pone(der, B.der, 'bd'), xi: B.izq[0], xd: B.der[0], r: B.r, alto: B.alto, nivel: g === 0 && der.length > 0, masas: [a, b] }; };
    return { O, u, ve, repisa, reglon, dos, pie, molecula, vivas, dentro, lupa, clave, grafica, hash, aroDe, vasos, masaDe, platillos };
  };
});
