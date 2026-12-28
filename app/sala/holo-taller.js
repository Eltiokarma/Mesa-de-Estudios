/*
 * El taller de las explicaciones en 3D (docs/holograma.md, «El molde»): las herramientas con que contenido/escenas/<curso>/
 * <unidad>.js arma sus cuerpos. Cada escena se escribe en sus propias unidades (metros del terreno, centímetros del taco,
 * unidades del vector) y holo.js la encuadra: `caja: [medio ancho, medio fondo, alto]`.
 *
 *   EscenasDe[unidad] = (q, M) → { cuerpos, caja, vuelca, giro, dura, libre, toque } | null
 *   q: { idea, momento, pieza, datos, estado, valores, apuesta, real, paso }. Con null se usa la figura de siempre.
 */
(function (root, fabrica) {
  const api = fabrica(); if (typeof module === 'object' && module.exports) module.exports = api; else root.Holo = Object.assign(root.Holo || {}, { taller: api });
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = (x, d = 2) => { const p = 10 ** d, r = Math.round(x * p) / p; return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−'); };
  const R = Math.PI / 180;
  const partes = t => (Array.isArray(t) ? t : [t]).map(p => (typeof p === 'object' ? p : { t: String(p) }));
  // Un numeral con su base: las cifras y, abajo y en chico, la base.
  const enBase = (cifras, n) => [{ t: String(cifras), c: 'o' }, { t: `(${n})`, c: 'i', sub: true }];
  // letra: M.l('k', [x, y, z], 'texto' o [{ t, c }], { tam, dy, ancla })
  const l = (k, p, t, o) => Object.assign({ k, t: 'letra', p, partes: partes(t), tam: 16 }, o);
  const b = (k, x0, y0, z0, x1, y1, z1, c, o) => Object.assign({ k, t: 'caja', p: [(x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0], c }, o);   // de esquina a esquina
  const linea = (k, pts, c, o) => Object.assign({ k, t: 'linea', p: pts.flat(), c }, o);
  const lamina = (k, pts, c, o) => Object.assign({ k, t: 'lamina', p: pts.flat(), c, a: 0.2, borde: 0.8 }, o);
  const punto = (k, p, c, o) => Object.assign({ k, t: 'punto', p: [...p, (o && o.r) || 5], c }, o);
  const esfera = (k, p, r, c, o) => Object.assign({ k, t: 'esfera', p: [...p, r], c }, o);
  const vara = (k, a, z, r, c, o) => Object.assign({ k, t: 'capsula', p: [...a, r, ...z, r], c }, o);
  const globo = (k, a, z, r0, r1, c, o) => Object.assign({ k, t: 'capsula', p: [...a, r0, ...z, r1], c }, o);
  const flecha = (k, a, z, c, o) => Object.assign({ k, t: 'flecha', p: [...a, ...z], c }, o);
  const giro = (k, p, r, a0, a1, c, o) => Object.assign({ k, t: 'helice', p: [...p, r, a0, a1, (o && o.sube) || 0], c, plano: 'v', punta: true }, o);
  const asa = (k, p, mueve, c) => ({ k, t: 'asa', p, mueve, c });
  // Una medida: la línea con sus dos topes y su número.
  const cota = (k, a, z, t, c, o = {}) => [linea(k, [a, z], c, { g: 1.8, halo: 0 }), punto(`${k}0`, a, c, { r: 2.6 }), punto(`${k}1`, z, c, { r: 2.6 }), l(`${k}t`, a.map((v, i) => (v + z[i]) / 2), Array.isArray(t) ? t : [{ t, c }], Object.assign({ tam: 15 }, o))];

  // ---------- sólidos de cualquier forma ----------
  const res = (a, c) => a.map((v, i) => v - c[i]), cruz = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]], pto = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], largo = a => Math.hypot(...a), uno = a => { const m = largo(a) || 1; return a.map(v => v / m); };
  const memo = new Map();
  // Las caras de un sólido convexo a partir de sus vértices, cada una en orden y mirando hacia afuera.
  function caras(v) {
    const id = v.map(p => p.map(x => x.toFixed(4)).join()).join(';'); if (memo.has(id)) return memo.get(id);
    const n = v.length, out = [], ya = new Set(), m = v.reduce((s, p) => s.map((x, i) => x + p[i] / n), [0, 0, 0]), T = 1e-4 * Math.max(...v.map(p => largo(res(p, m))));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let u = cruz(res(v[j], v[i]), res(v[k], v[i])); if (largo(u) < T * T) continue; u = uno(u); if (pto(u, res(v[i], m)) < 0) u = u.map(x => -x);
      const d = v.map(p => pto(u, res(p, v[i]))); if (d.some(x => x > T)) continue; const f = d.map((x, q) => (x > -T ? q : -1)).filter(q => q >= 0), h = f.join(); if (ya.has(h)) continue; ya.add(h);
      const c = f.reduce((s, q) => s.map((x, w) => x + v[q][w] / f.length), [0, 0, 0]), e1 = uno(res(v[f[0]], c)), e2 = cruz(u, e1); out.push(f.slice().sort((a, b2) => { const g = q => Math.atan2(pto(res(v[q], c), e2), pto(res(v[q], c), e1)); return g(a) - g(b2); }));
    }
    memo.set(id, out); return out;
  }
  const poli = (k, v, c, o) => Object.assign({ k, t: 'poli', p: v.flat(), caras: (o && o.caras) || caras(v), c }, o);
  const prisma = (k, base, z0, h, c, o) => poli(k, [...base.map(p => [p[0], p[1], z0]), ...base.map(p => [p[0], p[1], z0 + h])], c, o);
  // Un sólido parado frente al alumno: el perfil va en (x, z) y se le da fondo en y.
  const perfil = (k, pts, y0, y1, c, o) => poli(k, [...pts.map(p => [p[0], y0, p[1]]), ...pts.map(p => [p[0], y1, p[1]])], c, o);
  const mover = (v, d) => v.map(p => p.map((x, i) => x + d[i]));
  // Corre una lista de cuerpos ya hechos.
  const corre = (lista, dx, dy = 0, dz = 0) => lista.map(c => { const p = c.p.slice(), d = [dx, dy, dz], paso = c.t === 'capsula' ? 4 : 3, todos = ['linea', 'lamina', 'poli', 'flecha', 'capsula'].includes(c.t); for (let i = 0; i < (todos ? p.length : 3); i += paso) for (let j = 0; j < 3; j++) p[i + j] += d[j]; return Object.assign({}, c, { p }); });
  const veces = (v, k) => v.map(p => p.map(x => x * k));

  // ---------- piezas que se repiten ----------
  // La apuesta del alumno, que se queda escrita cuando lo que pasa de verdad ocurre encima.
  const apuesta = (p, t, o) => l('apuesta', p, [{ t: 'Tu apuesta: ' }, ...partes(t)], Object.assign({ tam: 15, peso: 600, fija: true }, o));
  // El cuaderno del cuento: una o dos líneas de cuentas en el borde de la mesa, que no giran con lo demás.
  const cuaderno = (p, ls, o) => (ls || []).map((t, i) => l(`cu${i}`, p, t, Object.assign({ tam: 18, dy: 24 + i * 25, fija: true }, o)));
  // Lo cedido de un cuadrado (a − b)²: la altura es cuántas veces se quitó cada pedazo.
  // fase 0 entero · 1 franja del costado · 2 las dos: la esquina, dos veces · 3 se devuelve una · 4 se retira lo cedido
  function cede(a, d, fase, o = {}) {
    const u = o.u || a / 7, h = o.h || 0.45 * u, H = o.alto || 0.8 * u, x0 = -a / 2, y0 = -a / 2, r = a - d, out = [], n = o.celdas ? Math.round(a) : 0, no = f => ({ hueco: true, sinFilo: false, op: f });
    if (n) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = i >= Math.round(r) || j >= Math.round(r), g = 0.035; if (fase === 4 && c) { out.push(b(`c${i}-${j}`, x0 + i + g, y0 + j + g, 0, x0 + i + 1 - g, y0 + j + 1 - g, h * 0.12, 't', Object.assign(no(0.45), { g: 1 }))); continue; } out.push(b(`c${i}-${j}`, x0 + i + g, y0 + j + g, 0, x0 + i + 1 - g, y0 + j + 1 - g, h, 'o', { g: 1, toca: c ? undefined : 'queda' })); }
    else { out.push(b('queda', x0, y0, 0, x0 + r, y0 + r, h, 'o', { toca: 'queda' })); if (fase < 4) out.push(b('q1', x0 + r, y0, 0, x0 + a, y0 + r, h, 'o'), b('q2', x0, y0 + r, 0, x0 + r, y0 + a, h, 'o'), b('q3', x0 + r, y0 + r, 0, x0 + a, y0 + a, h, 'o')); }
    const e = 0.02 * u, sale = fase >= 4 ? 0.6 * u : 0, z = fase >= 4 ? 0 : h + e, cae = [0, 0, 3.2 * u];
    if (fase >= 1) out.push(b('ca', x0 + r + e + sale, y0 + e, z, x0 + a - e + sale, y0 + r - e, z + H, 'f', { toca: 'costado', viene: cae }), b('ce1', x0 + r + e + sale, y0 + r + e + sale, z, x0 + a - e + sale, y0 + a - e + sale, z + H, fase >= 2 ? 'i' : 'f', { toca: fase >= 2 ? 'esquina' : 'costado', viene: cae }));
    if (fase >= 2) { out.push(b('cf', x0 + e, y0 + r + e + sale, z, x0 + r - e, y0 + a - e + sale, z + H, 'f', { toca: 'fondo', viene: cae }));
      // La segunda franja cae sobre la esquina que ya estaba quitada: ahí hay dos pisos. Devolver una es bajarla al costado.
      const f = fase >= 3 ? a - r + 0.45 * u + sale : 0; out.push(b('ce2', x0 + r + e + f, y0 + r + e, fase >= 3 ? 0 : h + 2 * e + H, x0 + a - e + f, y0 + a - e, (fase >= 3 ? 0 : h + 2 * e + H) + H, 'i', { toca: 'esquina', viene: cae, arco: 1.6 * u })); }
    return { cuerpos: out, x0, y0, r, h, H, sale };
  }
  // Los objetos de una escena, con nombre y en el orden en que conviene que salgan: [['la olla', cuerpos], ['la lupa', cuerpos]…].
  // Quien dirige la mesa los guarda y los saca con una señal (Holo.guarda, Holo.saca en holo-sala.js).
  const actos = l => ({ cuerpos: l.flatMap(a => a[1]), actos: l.filter(a => a[1].length).map(a => [a[0], a[1].map(c => c.k)]) });
  // Las cosas de la vida real (holo-objetos.js) se arman recién cuando una escena las pide.
  let cosas = null; const objetos = () => (typeof module === 'object' && module.exports ? require('./holo-objetos.js') : self.Holo.objetos);
  // Un objeto por su nombre (holo-nombra.js): { hace(alto) → [cuerpos…], w: ancho entre alto }.
  let nombres = null; const losNombres = () => (typeof module === 'object' && module.exports ? require('./holo-nombra.js') : self.Holo && self.Holo.nombres);
  return { nombra(n) { if (!nombres) { const f = losNombres(); if (!f) return null; nombres = f(this); } return nombres(n); }, get cosas() { return (cosas = cosas || objetos()(this)); }, num, R, l, b, linea, lamina, punto, esfera, vara, globo, flecha, giro, asa, cota, caras, poli, prisma, perfil, mover, corre, veces, apuesta, cuaderno, enBase, cede, res, cruz, pto, largo, uno, partes, actos };
});
