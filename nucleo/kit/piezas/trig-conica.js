/*
 * Pieza «trig-conica» (docs/teoria.md, sección 4): el plano de trig-plano, a una sola escala, con los objetos de las
 * cónicas dibujados encima de sus coordenadas: la estaca y la tiza de una jardinera, los clavos y el lápiz del
 * carpintero, el receptor y el plato de una antena, dos postes y una regla apoyada. La usa «Lugar geométrico y
 * cónicas» (trigonometria.conicas). Los objetos son dibujos de prueba (data-prueba): Gerson decide después cuáles
 * reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada curva sale de su ecuación con la misma escala en x y en y (la de trig-plano); el objeto
 * marca el punto del problema que representa (la estaca es el centro, el lápiz es P, el receptor es el foco).
 *
 * datos = todo lo de trig-plano, más
 *   objetos: [{ tipo: 'estaca' | 'tiza' | 'clavo' | 'lapiz' | 'receptor' | 'poste', x, y, desde, hasta }],
 *   bandas:  [{ puntos: [[x, y], …], desde, hasta }],      // el plato o la mesa: una franja gruesa y tenue
 *   reglas:  [{ de: [x, y], a: [x, y], desde, hasta }],    // una regla de madera apoyada sobre esa recta
 * Pura: sin ids, sin azar, sin reloj. Colores: currentColor y var(--c-*).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const TP = nodo ? require('./trig-plano.js') : root.Kit.piezas['trig-plano'];
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, TP, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, TP, T) {
  'use strict';
  const n = T.n;
  // Cada objeto, en píxeles alrededor de su punto (px, py). Devuelve el SVG y su caja [x0, y0, x1, y1] para la prueba.
  const OBJ = {
    // Estaca clavada: una cabeza redonda con su sombra; el punto es el centro.
    estaca: (x, y) => ({ s: `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2"/><circle cx="${n(x)}" cy="${n(y)}" r="3.5" fill="currentColor"/>`, caja: [x - 9, y - 9, x + 9, y + 9] }),
    // Tiza: un cilindro corto inclinado que apoya su punta en el punto.
    tiza: (x, y) => ({ s: `<path d="M${n(x)} ${n(y)}L${n(x + 5)} ${n(y - 7)}L${n(x + 15)} ${n(y - 21)}L${n(x + 21)} ${n(y - 17)}L${n(x + 11)} ${n(y - 3)}Z" fill="var(--card, #fff)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`, caja: [x, y - 21, x + 21, y] }),
    // Clavo visto desde arriba: cabeza con un brillo.
    clavo: (x, y) => ({ s: `<circle cx="${n(x)}" cy="${n(y)}" r="7" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2"/><path d="M${n(x - 3)} ${n(y - 2)}L${n(x + 1)} ${n(y - 4)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`, caja: [x - 7, y - 7, x + 7, y + 7] }),
    // Lápiz: la punta en el punto y el cuerpo hacia arriba a la izquierda.
    lapiz: (x, y) => ({ s: `<path d="M${n(x)} ${n(y)}L${n(x - 3)} ${n(y - 9)}L${n(x - 17)} ${n(y - 27)}L${n(x - 23)} ${n(y - 23)}L${n(x - 9)} ${n(y - 5)}Z" fill="var(--card, #fff)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M${n(x)} ${n(y)}L${n(x - 3)} ${n(y - 9)}L${n(x - 9)} ${n(y - 5)}Z" fill="currentColor"/>`, caja: [x - 23, y - 27, x, y] }),
    // Receptor de la antena: una cajita con su brazo hacia abajo.
    receptor: (x, y) => ({ s: `<rect x="${n(x - 8)}" y="${n(y - 6)}" width="16" height="12" rx="3" fill="var(--card, #fff)" stroke="currentColor" stroke-width="2"/><path d="M${n(x)} ${n(y + 6)}L${n(x)} ${n(y + 16)}" stroke="currentColor" stroke-width="2" stroke-opacity="0.6"/>`, caja: [x - 8, y - 6, x + 8, y + 16] }),
    // Poste visto de lado: un palo con su base, que se levanta sobre el punto.
    poste: (x, y) => ({ s: `<rect x="${n(x - 2.5)}" y="${n(y - 26)}" width="5" height="26" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/><path d="M${n(x - 8)} ${n(y)}L${n(x + 8)} ${n(y)}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`, caja: [x - 8, y - 26, x + 8, y + 1.25] }),
  };
  const TIPOS = Object.keys(OBJ);

  // Un tramo muy corto (P casi sobre un foco o el centro) no lleva rótulo: no cabe y tapa al del punto (auditoría, 24 dic).
  const TRAMO_MIN = 36;
  function sinRotulosCortos(d) {
    if (!(d.segmentos || []).some(e => e.rotulo)) return d;
    const g = TP.geometria(d);
    return Object.assign({}, d, { segmentos: d.segmentos.map(e => (e.rotulo && Math.hypot(g.X(e.a[0]) - g.X(e.de[0]), g.Y(e.a[1]) - g.Y(e.de[1])) < TRAMO_MIN
      ? Object.assign({}, e, { rotulo: undefined }) : e)) });
  }
  // ---------- Colocador de rótulos (lector en frío, 24 dic: rótulos encimados en La regla de las seis ideas) ----------
  // Antes de dibujar, cada rótulo visible (de un punto, de una curva, de un tramo y los fijos, como las ecuaciones) busca
  // un sitio libre cerca del suyo: que no lo cruce ningún trazo (curvas, tramos, rectas, ejes), que no tape un punto, un
  // objeto, el nombre de un eje ni otro rótulo ya puesto, y que quede dentro del dibujo. Si no hay sitio libre, se queda
  // en el menos malo. Después, los números de los ejes que queden cruzados por un trazo o bajo un punto no se escriben.
  const TAM = 16;
  function cajaDe(px, py, texto, ancla) {
    const w = T.ancho(String(texto), TAM, 700), x0 = ancla === 'middle' ? px - w / 2 : ancla === 'end' ? px - w : px;
    return [x0, py - TAM * 0.8, x0 + w, py + TAM * 0.2];
  }
  function cortaCaja(c, x1, y1, x2, y2) {   // ¿el tramo (x1, y1)–(x2, y2) toca la caja? (Liang–Barsky)
    let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 - c[0]], [dx, c[2] - x1], [-dy, y1 - c[1]], [dy, c[3] - y1]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  }
  function obstaculos(d, g, ve) {
    const trazos = [], marcas = [];
    const linea = l => { for (let i = 1; i < l.length; i++) if (l[i - 1] && l[i]) trazos.push([l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]]); };
    for (const cv of d.curvas || []) if (ve(cv)) linea((cv.puntos || []).map(q => (q && Number.isFinite(q[0]) && Number.isFinite(q[1]) ? [g.X(q[0]), g.Y(q[1])] : null)));
    for (const e of d.segmentos || []) if (ve(e)) linea([[g.X(e.de[0]), g.Y(e.de[1])], [g.X(e.a[0]), g.Y(e.a[1])]]);
    for (const e of d.reglas || []) if (ve(e)) linea([[g.X(e.de[0]), g.Y(e.de[1])], [g.X(e.a[0]), g.Y(e.a[1])]]);
    for (const r of d.rectas || []) if (ve(r)) linea(r.y !== undefined ? [[g.x0, g.Y(r.y)], [g.x1, g.Y(r.y)]] : [[g.X(r.x), g.y0], [g.X(r.x), g.y1]]);
    for (const r of d.rayos || []) if (ve(r)) { const cx = r.cx || 0, cy = r.cy || 0, L = r.largo === undefined ? 1 : r.largo, a = r.ang * Math.PI / 180; linea([[g.X(cx), g.Y(cy)], [g.X(cx + L * Math.cos(a)), g.Y(cy + L * Math.sin(a))]]); }
    for (const a of d.arcos || []) if (ve(a)) {
      const cx = a.cx || 0, cy = a.cy || 0, r = a.r === undefined ? 0.35 : a.r, de = a.de || 0;
      linea(Array.from({ length: 17 }, (_, i) => { const m = (de + (a.a - de) * i / 16) * Math.PI / 180; return [g.X(cx + r * Math.cos(m)), g.Y(cy + r * Math.sin(m))]; }));
    }
    const ejes = [];
    if (d.ejes !== false) {
      const v = g.v, ey = v.y[0] <= 0 && v.y[1] >= 0 ? g.Y(0) : g.y1, ex = v.x[0] <= 0 && v.x[1] >= 0 ? g.X(0) : g.x0;
      ejes.push([g.x0 - 4, ey, g.x1 + 12, ey], [ex, g.y1 + 4, ex, g.y0 - 12]);
      marcas.push(cajaDe(g.x1 + 12, ey - 10, 'x', 'end'), cajaDe(ex + 10, g.y0 - 2, 'y', 'start'));
    }
    for (const q of d.puntos || []) if (ve(q)) marcas.push([g.X(q.x) - 7, g.Y(q.y) - 7, g.X(q.x) + 7, g.Y(q.y) + 7]);
    for (const c of cajas(d)) marcas.push(c.caja);
    return { trazos, ejes, marcas };
  }
  const LADOS = { n: [0, -12], s: [0, 22], e: [10, 5], o: [-10, 5], ne: [8, -8], no: [-8, -8], se: [8, 20], so: [-8, 20] };
  const anclaDe = dx => (dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle');
  function colocar(d, g, ve) {
    const ob = obstaculos(d, g, ve), puestas = [];
    const W0 = 2, W1 = 318, H1 = g.alto - 2;
    const choques = (c, h = 4) => {
      if (c[0] < W0 || c[2] > W1 || c[1] < 2 || c[3] > H1) return 99;
      let n = 0; const ci = [c[0] - h, c[1] - h / 2, c[2] + h, c[3] + h / 2];   // holgura: la fuente de la app es algo más ancha que la estimación
      for (const t of ob.trazos) if (cortaCaja(ci, ...t)) n += 2;
      for (const t of ob.ejes) if (cortaCaja(ci, ...t)) n += 1;
      const pisa = b => c[0] < b[2] && b[0] < c[2] && c[1] < b[3] && b[1] < c[3];
      for (const b of ob.marcas) if (pisa(b)) n += 3;
      for (const b of puestas) if (pisa(b)) n += 4;
      return n;
    };
    const elegir = (texto, cands) => {   // cands: [px, py, ancla], el primero es el sitio de siempre
      let mejor = null;
      for (const [px, py, an] of cands) { const c = cajaDe(px, py, texto, an), n = choques(c); if (!mejor || n < mejor.n) mejor = { px, py, an, c, n }; if (n === 0) break; }
      if (mejor.n > 0) {
        // Ningún sitio cercano está libre: se busca en una rejilla alrededor del primero, cada vez más lejos (hasta 90 px,
        // o 160 si el rótulo es largo, como una ecuación), el sitio libre más próximo.
        const [px0, py0, an0] = cands[0], w = mejor.c[2] - mejor.c[0], R = w > 80 ? 160 : 90, rej = [];
        for (let dx = -R; dx <= R; dx += 8) for (let dy = -R; dy <= R; dy += 6) if (Math.hypot(dx, dy) <= R) rej.push([px0 + dx, py0 + dy]);
        rej.sort((u, v) => Math.hypot(u[0] - px0, u[1] - py0) - Math.hypot(v[0] - px0, v[1] - py0));
        for (const h of [4, 1]) { for (const [px, py] of rej) { const c = cajaDe(px, py, texto, an0); if (choques(c, h) === 0) { mejor = { px, py, an: an0, c, n: 0 }; break; } } if (mejor.n === 0) break; }
      }
      puestas.push(mejor.c);
      return mejor;
    };
    const rot = (e, texto, m, color) => Object.assign({ x: g.xDe(m.px), y: g.yDe(m.py), texto, color, ancla: m.an }, e.desde !== undefined ? { desde: e.desde } : {}, e.hasta !== undefined ? { hasta: e.hasta } : {});
    const nuevos = [], fuera = new Set();
    const alrededor = (px, py, lado) => {
      const orden = [lado || 'ne', 'ne', 'no', 'se', 'so', 'n', 's', 'e', 'o'], out = [];
      for (const k of [1, 1.7, 2.4]) for (const l of orden) { const L = LADOS[l] || LADOS.ne; out.push([px + L[0] * k, py + (L[1] - 5) * k + 5, anclaDe(L[0])]); }
      return out;
    };
    const puntos = (d.puntos || []).map(q => (ve(q) && q.rotulo ? (nuevos.push(rot(q, q.rotulo, elegir(q.rotulo, alrededor(g.X(q.x), g.Y(q.y), q.lado)), q.color)), Object.assign({}, q, { rotulo: undefined })) : q));
    const curvas = (d.curvas || []).map(cv => {
      if (!ve(cv) || !cv.rotulo) return cv;
      const u = cv.en || [...(cv.puntos || [])].reverse().find(q => q && Number.isFinite(q[1]));
      if (!u) return cv;
      nuevos.push(rot(cv, cv.rotulo, elegir(cv.rotulo, alrededor(g.X(u[0]), g.Y(u[1]), cv.lado)), cv.color === undefined ? 'i' : cv.color));
      return Object.assign({}, cv, { rotulo: undefined });
    });
    const segmentos = (d.segmentos || []).map(e => {
      if (!ve(e) || !e.rotulo) return e;
      const x1 = g.X(e.de[0]), y1 = g.Y(e.de[1]), x2 = g.X(e.a[0]), y2 = g.Y(e.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1;
      let nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
      const ox = g.X(0), oy = g.Y(0), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if ((mx - ox) * nx + (my - oy) * ny < 0) { nx = -nx; ny = -ny; }
      if (e.lado === 'adentro') { nx = -nx; ny = -ny; }
      const cands = [];
      // e.rotuloEn: 'punta' pone el rótulo junto al extremo «a» (los ejes girados x′ e y′), no en el medio.
      const ts = e.rotuloEn === 'punta' ? [1] : [0.5, 0.35, 0.65, 0.2, 0.8];
      for (const t of ts) for (const s of [1, -1]) for (const k of [12, 20, 30]) {
        const px = x1 + (x2 - x1) * t, py = y1 + (y2 - y1) * t;
        if (e.rotuloEn === 'punta') { const ux = (x2 - x1) / L, uy = (y2 - y1) / L; cands.push([px + ux * k + nx * s * 4, py + uy * k + 5 + ny * s * 4, Math.abs(ux) < 0.4 ? 'middle' : ux > 0 ? 'start' : 'end']); continue; }
        const an = Math.abs(nx) < 0.4 ? 'middle' : nx * s > 0 ? 'start' : 'end';
        cands.push([px + nx * s * k, py + ny * s * (k + 2) + 5, an]);
      }
      nuevos.push(rot(e, e.rotulo, elegir(e.rotulo, cands), e.color));
      return Object.assign({}, e, { rotulo: undefined });
    });
    // El rótulo de una recta de borde a borde (la directriz) va pegado a ella, en el sitio libre más a la derecha.
    const rectas = (d.rectas || []).map(r => {
      if (!ve(r) || !r.rotulo) return r;
      const hor = r.y !== undefined, cands = [];
      if (hor) { const py = g.Y(r.y); for (const s of [-8, 22]) for (let px = g.x1; px > g.x0 + 40; px -= 12) cands.push([px, py + s, 'end']); }
      else { const px = g.X(r.x); for (const s of [6, -6]) for (let py = g.y0 + 14; py < g.y1; py += 12) cands.push([px + s, py, s > 0 ? 'start' : 'end']); }
      nuevos.push(rot(r, r.rotulo, elegir(r.rotulo, cands), r.color === undefined ? 'd' : r.color));
      return Object.assign({}, r, { rotulo: undefined });
    });
    // El rótulo de un arco (el ángulo de giro θ) va junto a su mitad, hacia afuera, o a un costado si ahí hay un trazo.
    const arcos = (d.arcos || []).map(a => {
      if (!ve(a) || !a.rotulo || Math.abs(a.a - (a.de || 0)) < 1e-9) return a;
      const cx = a.cx || 0, cy = a.cy || 0, r = a.r === undefined ? 0.35 : a.r, de = a.de || 0, cands = [];
      for (const fr of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const k of [18, 28, 40]) {
        const m = (de + (a.a - de) * fr) * Math.PI / 180, ux = Math.cos(m), uy = -Math.sin(m), px = g.X(cx) + r * g.k * ux, py = g.Y(cy) + r * g.k * uy;
        cands.push([px + ux * k, py + uy * k + 5, Math.abs(ux) < 0.35 ? 'middle' : ux > 0 ? 'start' : 'end']);
      }
      nuevos.push(rot(a, a.rotulo, elegir(a.rotulo, cands), a.color === undefined ? 'o' : a.color));
      return Object.assign({}, a, { rotulo: undefined });
    });
    const rotulos = (d.rotulos || []).map(r => {
      if (!ve(r)) return r;
      const px = g.X(r.x), py = g.Y(r.y), an = r.ancla || 'middle', cands = [];
      for (const dy of [0, -14, 14, -28, 28, -42, 42]) for (const dx of [0, -24, 24, -48, 48, -72, 72]) cands.push([px + dx, py + dy, an]);
      cands.sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py));
      const m = elegir(r.texto, cands);
      return Object.assign({}, r, { x: g.xDe(m.px), y: g.yDe(m.py), ancla: m.an });
    });
    return { d: Object.assign({}, d, { puntos, curvas, segmentos, rectas, arcos, rotulos: [...rotulos, ...nuevos] }), ob };
  }
  function dibujar(d0, estado = {}) {
    const corte0 = Math.max(0, estado.corte || 0), ve0 = e => (e.desde || 0) <= corte0 && !(e.hasta < corte0);
    const { d, ob } = colocar(sinRotulosCortos(d0), TP.geometria(d0), ve0);
    const g = TP.geometria(d), corte = Math.max(0, estado.corte || 0);
    const ve = e => (e.desde || 0) <= corte && !(e.hasta < corte);
    let s = '';
    for (const b of d.bandas || []) if (ve(b)) {
      let p = '', nueva = true;
      for (const q of b.puntos || []) { if (!q) { nueva = true; continue; } p += `${nueva ? 'M' : 'L'}${n(g.X(q[0]))} ${n(g.Y(q[1]))}`; nueva = false; }
      if (p) s += `<path d="${p}" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    for (const r of d.reglas || []) if (ve(r)) {
      const x1 = g.X(r.de[0]), y1 = g.Y(r.de[1]), x2 = g.X(r.a[0]), y2 = g.Y(r.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy * 9, ny = ux * 9;
      s += `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}L${n(x2 + nx)} ${n(y2 + ny)}L${n(x1 + nx)} ${n(y1 + ny)}Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
      for (let t = 8; t < L - 4; t += 8) s += `<path d="M${n(x1 + ux * t)} ${n(y1 + uy * t)}L${n(x1 + ux * t + nx * (t % 40 ? 0.35 : 0.7))} ${n(y1 + uy * t + ny * (t % 40 ? 0.35 : 0.7))}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
    }
    let o2 = '';
    for (const o of d.objetos || []) if (ve(o) && OBJ[o.tipo]) o2 += OBJ[o.tipo](g.X(o.x), g.Y(o.y)).s;
    // Las franjas y la regla van debajo de todo; los objetos, encima de las curvas.
    let base = TP.dibujar(d, estado);
    const i = base.indexOf('>') + 1, marca = ' data-prueba="objetos de prueba de las cónicas"';
    if (s) base = `${base.slice(0, i)}<g class="kit-fondo"${marca}>${s}</g>${base.slice(i)}`;
    if (o2) base = base.replace(/<\/svg>$/, `<g class="kit-objetos"${marca} data-objeto="conica">${o2}</g></svg>`);
    return cederNumeros(cederRotulos(base, d), d, g, ob);
  }
  // Si dos rótulos se pisan, cede el de menos rango: primero el de un tramo (d, PF, PF₁…), después un rótulo fijo o el
  // nombre de un eje. Los de los puntos (P, F, F₁) y los de las curvas no ceden (auditoría, 24 dic: unos 20 casos en Juega).
  function cederRotulos(svg, d) {
    const deTramo = new Set((d.segmentos || []).map(e => e.rotulo).filter(Boolean)), fijos = new Set((d.rotulos || []).map(r => r.texto));
    const rango = t => { const x = t.replace(/^<text[^>]*>|<\/text>$/g, ''); return /kit-aparece/.test(t) && deTramo.has(x) ? 0 : fijos.has(x) || !/kit-aparece/.test(t) ? 1 : 2; };
    const pisa = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
    const todos = (svg.match(/<text[^>]*>[^<]*<\/text>/g) || []).filter(t => !/kit-num/.test(t)), fuera = new Set();
    for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
      if (fuera.has(i) || fuera.has(j) || !pisa(cajaTexto(todos[i]), cajaTexto(todos[j]))) continue;
      const ri = rango(todos[i]), rj = rango(todos[j]);
      if (Math.min(ri, rj) < 2) fuera.add(ri <= rj ? i : j);
    }
    // El rótulo de un tramo tampoco se escribe encima de un objeto (la tiza, el lápiz).
    const objs = cajas(d).map(c => c.caja);
    todos.forEach((t, k) => { if (rango(t) === 0 && objs.some(c => pisa(cajaTexto(t), c))) fuera.add(k); });
    let out = svg; for (const k of fuera) out = out.replace(todos[k], '');
    return out;
  }
  // Los números de los ejes ceden el sitio: si uno cae sobre un rótulo o sobre un objeto, no se escribe (los puntos se
  // mueven por toda la rejilla y un «2» encima de «PF₂» no se lee).
  function cajaTexto(t) {
    const x = +/ x="([-\d.]+)"/.exec(t)[1], y = +/ y="([-\d.]+)"/.exec(t)[1], tam = +(/font-size="([\d.]+)"/.exec(t) || [0, T.TEXTO])[1];
    const ancla = (/text-anchor="(\w+)"/.exec(t) || [0, 'start'])[1], peso = +(/font-weight="(\d+)"/.exec(t) || [0, 400])[1];
    const txt = t.replace(/^<text[^>]*>|<\/text>$/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    return [x0, y - tam * 0.8, x0 + w, y + tam * 0.2];
  }
  function cederNumeros(svg, d, g, ob = { trazos: [], marcas: [] }) {
    const textos = svg.match(/<text[^>]*>[^<]*<\/text>/g) || [];
    const fijas = textos.filter(t => !/kit-num/.test(t)).map(cajaTexto).concat(cajas(d).map(c => c.caja), ob.marcas);
    const pisa = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    // También ceden si un trazo (curva, tramo, recta) los cruza o si quedan bajo un punto (lector en frío, 24 dic).
    const puestos = [];
    return svg.replace(/<text[^>]*kit-num[^>]*>[^<]*<\/text>/g, t => {
      const c = cajaTexto(t);
      if (fijas.some(f => pisa(c, f)) || ob.trazos.some(s => cortaCaja(c, ...s)) || puestos.some(f => pisa(c, f))) return '';
      puestos.push(c); return t;
    });
  }
  // Caja en píxeles de cada objeto (para la prueba de encuadre).
  function cajas(d) { const g = TP.geometria(d); return (d.objetos || []).map(o => ({ tipo: o.tipo, caja: OBJ[o.tipo](g.X(o.x), g.Y(o.y)).caja })); }

  return { id: 'trig-conica', dibujar, alt: TP.alt, geometria: TP.geometria, enPx: TP.enPx, delPx: TP.delPx, anguloDe: TP.anguloDe, cajas, cajaTexto, TIPOS, ANCHO: 320 };
});
