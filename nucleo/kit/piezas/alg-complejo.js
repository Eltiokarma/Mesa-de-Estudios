/*
 * Pieza «alg-complejo» (10 dic 2026, Etapa 16): el plano complejo y los objetos de la teoría de «Números complejos»
 * (contenido/teoria/algebra/numeros-complejos.js; docs/etapa16/propuesta-algebra.md §2). Los objetos son dibujos de
 * prueba (data-prueba): Gerson decide después cuáles reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: un número complejo a + bi es el punto (a; b) del plano, o la flecha que llega a él desde el
 * origen; sumar encadena flechas, multiplicar gira y estira, conjugar refleja en el eje real y |z − w| es una distancia.
 *
 * Fidelidad: una sola escala para los dos ejes (un cuadrito mide lo mismo a lo ancho y a lo alto), así que los largos,
 * los ángulos y las circunferencias se ven como son. El eje horizontal se llama Re y el vertical, Im.
 *
 * datos (objeto 'plano', el de por defecto) = {
 *   ventana: [x0, y0, x1, y1],     en unidades (por defecto [−4, −4, 4, 4]); cada: cada cuántas unidades va un número
 *   numeros: false,                sin los números de los ejes (cuando contar cuadritos daría la respuesta)
 *   flechas:   [{ de: [x, y] (por defecto el origen), a: [x, y], color, rotulo, discontinua, en: 0..1, lado: 1 | −1 }],
 *   puntos:    [{ x, y, color, rotulo, hueco, hacia: [ux, uy] }],
 *   segmentos: [{ de, a, color, discontinua, rotulo }],
 *   arcos:     [{ c: [x, y], de, a (grados, antihorario desde el eje real positivo), radio (px), color, rotulo, punta }],
 *   circulos:  [{ c: [x, y], r, color, discontinua, relleno, r2 (anillo: de r a r2), fuera, rotulo, rotuloEn: grados }],
 *   semiplanos: [{ eje: 're' | 'im', desde: k, sentido: 1 | −1, color, discontinua }],
 *   poligonos: [{ puntos: [[x, y], …], color, discontinua }],
 *   alt: 'texto alternativo propio'
 * }
 * Todo elemento acepta `desde` y `hasta`: se ve mientras desde ≤ estado.corte ≤ hasta (para «Mira»). Los rótulos se
 * colocan solos: cada uno busca, alrededor de lo que nombra, el primer lugar libre que no pisa otro rótulo, una flecha,
 * un punto ni una circunferencia, y que queda dentro del lienzo. El lugar se calcula con todos los elementos (se vean o
 * no), para que nada salte de un paso a otro.
 *
 * Objetos (datos.objeto): 'mapa' (cuadras desde la plaza: a al este, b al norte), 'molinete' (un aspa pintada que da
 * cuartos de vuelta), 'reflejo' (un cerro y su reflejo en el lago), 'radar' (una pantalla con distancia y ángulo),
 * 'noria' (la rueda de la feria con n cabinas repartidas por igual) y 'aspersor' (un jardín con el círculo que moja).
 *
 * estado = { corte }. Función pura de (datos, estado): sin ids, sin azar, sin reloj. Lienzo de 320 de ancho; el alto
 * sale de la ventana. Colores: tinta (currentColor) y var(--c-*). geometria(datos, estado) da X, Y (de unidades a
 * píxeles), Xi, Yi (de píxeles a unidades), la escala s y las cajas de los textos que se ven, para el gesto directo y
 * para la prueba numérica de encuadre.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const api = fabrica(Kit, T);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T) {
  'use strict';
  const W = 320, M = 4, n = T.n, RAD = Math.PI / 180, TAM = 14;
  const f = x => Kit.formatear(x, 2);
  const ve = (q, e) => { const c = e && e.corte !== undefined ? e.corte : Infinity; return (q.desde === undefined || q.desde <= c) && (q.hasta === undefined || c <= q.hasta); };
  const pisa = (a, b, aire = 1) => a.x0 < b.x1 + aire && b.x0 < a.x1 + aire && a.y0 < b.y1 + aire && b.y0 < a.y1 + aire;
  // ¿El segmento [x1, y1, x2, y2] toca la caja? (recorte de Liang–Barsky)
  function corta(s, b) {
    const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1; let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, x1 - b.x0], [dx, b.x1 - x1], [-dy, y1 - b.y0], [dy, b.y1 - y1]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return t0 <= t1;
  }
  const DIRS = [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]];
  // Un texto con su caja; (x, y) es el ancla y la línea base.
  function texto(x, y, txt, o = {}) {
    const tam = Math.max(TAM, o.tam || TAM), peso = o.peso || 600, w = T.ancho(txt, tam, peso), a = o.ancla || 'middle';
    const x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
    return { x, y, x0, x1: x0 + w, y0: y - tam * 0.78, y1: y + tam * 0.22, txt: String(txt), tam, peso, ancla: a, color: o.color || null, q: o.q || {} };
  }
  // Coloca un rótulo cerca de (ax, ay): prueba ocho lados, de más cerca a más lejos, y se queda con el primero libre.
  function poner(g, ax, ay, txt, o = {}) {
    const tam = Math.max(TAM, o.tam || TAM), peso = o.peso || 600, w = T.ancho(txt, tam, peso), h = tam;
    const hacia = o.hacia || [1, -1], L = Math.hypot(hacia[0], hacia[1]) || 1;
    const dirs = DIRS.slice().sort((p, q) => (q[0] * hacia[0] + q[1] * hacia[1]) / Math.hypot(q[0], q[1]) - (p[0] * hacia[0] + p[1] * hacia[1]) / Math.hypot(p[0], p[1]));
    const prueba = (ux, uy, d) => {
      const k = ux && uy ? 0.72 : 1, cx = ax + ux * (d * k + w / 2), cy = ay + uy * (d * k + h / 2);
      return { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2, cx, cy };
    };
    let b = null;
    busca:
    for (const nivel of [0, 1, 2]) for (const d of [o.d0 || 6, 11, 17, 24, 32]) for (const [ux, uy] of dirs) {
      const c = prueba(ux, uy, d);
      if (c.x0 < M || c.x1 > W - M || c.y0 < M || c.y1 > g.H - M) continue;
      if (g.todos.some(t => pisa(t, c, 2))) continue;
      if (nivel < 2 && g.duros.some(s => corta(s, c))) continue;
      if (nivel < 1 && g.blandos.some(s => corta(s, c))) continue;
      b = c; break busca;
    }
    if (!b) { b = prueba(hacia[0] / L, hacia[1] / L, 8); const dx = Math.max(M - b.x0, 0) - Math.max(b.x1 - (W - M), 0), dy = Math.max(M - b.y0, 0) - Math.max(b.y1 - (g.H - M), 0); b.cx += dx; b.cy += dy; }
    const t = texto(b.cx, b.cy + h * 0.28, txt, { tam, peso, color: o.color, q: o.q });
    g.todos.push(t);
    return t;
  }

  // ---------- El plano complejo ----------
  function geoPlano(d, e) {
    const v = Array.isArray(d.ventana) && d.ventana.length === 4 ? d.ventana : [-4, -4, 4, 4];
    const [x0, y0, x1, y1] = v, MX = 22, MT = 20, MB = 22;
    const s = Math.min((W - 2 * MX) / (x1 - x0), 224 / (y1 - y0));
    const ox = (W - (x1 - x0) * s) / 2 - x0 * s, X = x => ox + x * s, Y = y => MT + (y1 - y) * s;
    const g = { tipo: 'plano', d, s, X, Y, Xi: px => (px - ox) / s, Yi: py => y1 - (py - MT) / s, H: MT + (y1 - y0) * s + MB, v, todos: [], duros: [], blandos: [], textos: [] };
    const P = p => [X(p[0]), Y(p[1])], de = q => q.de || [0, 0];
    const ejeRe = y0 <= 0 && y1 >= 0, ejeIm = x0 <= 0 && x1 >= 0;
    if (ejeRe) g.blandos.push([X(x0), Y(0), X(x1), Y(0)]);
    if (ejeIm) g.blandos.push([X(0), Y(y0), X(0), Y(y1)]);
    // Lo que un rótulo no debe pisar: flechas, segmentos, polígonos, circunferencias (como poligonales), arcos y puntos.
    const seg = (a, b) => g.duros.push([a[0], a[1], b[0], b[1]]);
    for (const q of d.flechas || []) seg(P(de(q)), P(q.a));
    for (const q of d.segmentos || []) seg(P(q.de), P(q.a));
    for (const q of d.poligonos || []) q.puntos.forEach((p, k) => seg(P(p), P(q.puntos[(k + 1) % q.puntos.length])));
    const ronda = (c, r, a0, a1, px) => { const N = 24, out = []; for (let k = 0; k <= N; k++) { const a = (a0 + (a1 - a0) * k / N) * RAD; out.push(px ? [X(c[0]) + r * Math.cos(a), Y(c[1]) - r * Math.sin(a)] : P([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)])); } return out; };
    for (const q of d.circulos || []) for (const r of [q.r, q.r2].filter(Boolean)) { const ps = ronda(q.c || [0, 0], r, 0, 360); ps.slice(1).forEach((p, k) => seg(ps[k], p)); }
    for (const q of d.arcos || []) { const ps = ronda(q.c || [0, 0], q.radio || 22, q.de, q.a, true); ps.slice(1).forEach((p, k) => seg(ps[k], p)); }
    for (const q of d.puntos || []) { const [px, py] = P([q.x, q.y]); g.duros.push([px - 5, py, px + 5, py], [px, py - 5, px, py + 5]); }
    // Nombres de los ejes, fijos.
    const fijo = (x, y, txt, o) => { const t = texto(x, y, txt, o); g.todos.push(t); g.textos.push(t); };
    if (ejeRe) fijo(X(x1) + 18, Y(0) - 6, 'Re', { ancla: 'end', peso: 400 });
    if (ejeIm) fijo(X(0) + 7, MT - 5, 'Im', { ancla: 'start', peso: 400 });
    // Rótulos de lo dibujado.
    for (const q of d.flechas || []) {
      if (!q.rotulo) continue;
      const a = P(de(q)), b = P(q.a), t = q.en === undefined ? 0.62 : q.en, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const lado = q.lado || 1, nx = (b[1] - a[1]) / L * lado, ny = -(b[0] - a[0]) / L * lado;
      g.textos.push(poner(g, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, q.rotulo, { hacia: [nx, ny], color: q.color, q }));
    }
    for (const q of d.puntos || []) {
      if (!q.rotulo) continue;
      const [px, py] = P([q.x, q.y]), hacia = q.hacia ? [q.hacia[0], -q.hacia[1]] : (q.x || q.y) ? [q.x, -q.y] : [1, -1];
      g.textos.push(poner(g, px, py, q.rotulo, { hacia, color: q.color, q, d0: 7 }));
    }
    for (const q of d.arcos || []) {
      if (!q.rotulo) continue;
      const m = (q.de + q.a) / 2 * RAD, c = q.c || [0, 0], r = (q.radio || 22);
      g.textos.push(poner(g, X(c[0]) + r * Math.cos(m), Y(c[1]) - r * Math.sin(m), q.rotulo, { hacia: [Math.cos(m), -Math.sin(m)], color: q.color, q, d0: 4 }));
    }
    for (const q of d.circulos || []) {
      if (!q.rotulo) continue;
      const m = (q.rotuloEn === undefined ? 45 : q.rotuloEn) * RAD, c = q.c || [0, 0], r = q.r2 || q.r;
      g.textos.push(poner(g, X(c[0] + r * Math.cos(m)), Y(c[1] + r * Math.sin(m)), q.rotulo, { hacia: [Math.cos(m), -Math.sin(m)], color: q.color, q, d0: 5 }));
    }
    for (const q of d.segmentos || []) {
      if (!q.rotulo) continue;
      const a = P(q.de), b = P(q.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      g.textos.push(poner(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, q.rotulo, { hacia: [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], color: q.color, q, d0: 5 }));
    }
    // Números de los ejes: solo los que no pisan nada.
    g.marcas = [];
    if (d.numeros !== false) {
      const cada = d.cada || (Math.max(x1 - x0, y1 - y0) > 9 ? 2 : 1);
      // Cada número prueba su lugar de siempre y, si una flecha o un rótulo lo pisan, el otro lado del eje (lector en
      // frío, 10 dic: faltaban el 1, el 2 y el 4 del eje real cuando las flechas bajaban por debajo de él).
      const libre = t => t.x0 >= M && t.x1 <= W - M && t.y0 >= 0 && t.y1 <= g.H && !g.todos.some(u => pisa(u, t, 3)) && !g.duros.some(sg => corta(sg, t));
      const marca = (...lugares) => { for (const [x, y, txt, o] of lugares) { const t = texto(x, y, txt, Object.assign({ peso: 400 }, o)); if (libre(t)) { g.todos.push(t); g.textos.push(t); g.marcas.push(t); return; } } };
      if (ejeRe) for (let k = Math.ceil(x0 / cada) * cada; k <= x1 + 1e-9; k += cada) if (Math.abs(k) > 1e-9) marca([X(k), Y(0) + 15, f(k), { ancla: 'middle' }], [X(k), Y(0) - 5, f(k), { ancla: 'middle' }], [X(k) + 4, Y(0) + 15, f(k), { ancla: 'start' }], [X(k) - 4, Y(0) + 15, f(k), { ancla: 'end' }]);
      if (ejeIm) for (let k = Math.ceil(y0 / cada) * cada; k <= y1 + 1e-9; k += cada) if (Math.abs(k) > 1e-9) marca([X(0) - 6, Y(k) + 5, f(k), { ancla: 'end' }], [X(0) + 6, Y(k) + 5, f(k), { ancla: 'start' }]);
    }
    g.textos = g.textos.filter(t => ve(t.q, e));
    g.ejeRe = ejeRe; g.ejeIm = ejeIm; g.ronda = ronda;
    return g;
  }
  const trazo = (ps, cierra) => `M${ps.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${cierra ? 'Z' : ''}`;
  function dibPlano(g, e) {
    const d = g.d, [x0, y0, x1, y1] = g.v, { X, Y } = g, P = p => [X(p[0]), Y(p[1])];
    let s = '';
    // Cuadrícula tenue (una línea por unidad) y ejes.
    let cu = '';
    for (let k = Math.ceil(x0); k <= x1 + 1e-9; k++) cu += `M${n(X(k))} ${n(Y(y0))}V${n(Y(y1))}`;
    for (let k = Math.ceil(y0); k <= y1 + 1e-9; k++) cu += `M${n(X(x0))} ${n(Y(k))}H${n(X(x1))}`;
    s += `<path d="${cu}" fill="none" stroke="currentColor" stroke-opacity="0.13" stroke-width="1"/>`;
    for (const q of d.semiplanos || []) {
      if (!ve(q, e)) continue;
      const re = q.eje !== 'im', a = re ? (q.sentido < 0 ? [x0, y0, q.desde, y1] : [q.desde, y0, x1, y1]) : (q.sentido < 0 ? [x0, y0, x1, q.desde] : [x0, q.desde, x1, y1]);
      s += `<rect x="${n(X(a[0]))}" y="${n(Y(a[3]))}" width="${n((a[2] - a[0]) * g.s)}" height="${n((a[3] - a[1]) * g.s)}" fill="${T.color(q.color)}" fill-opacity="0.14"/>`;
      s += re ? T.linea(X(q.desde), Y(y0), X(q.desde), Y(y1), { color: q.color, discontinua: q.discontinua }) : T.linea(X(x0), Y(q.desde), X(x1), Y(q.desde), { color: q.color, discontinua: q.discontinua });
    }
    for (const q of d.circulos || []) {
      if (!ve(q, e)) continue;
      const c = q.c || [0, 0], col = T.color(q.color), raya = q.discontinua ? ' stroke-dasharray="5 5"' : '';
      const aro = r => { const R = r * g.s, x = X(c[0]), y = Y(c[1]); return `M${n(x - R)} ${n(y)}a${n(R)} ${n(R)} 0 1 0 ${n(2 * R)} 0a${n(R)} ${n(R)} 0 1 0 ${n(-2 * R)} 0Z`; };
      if (q.relleno) {
        const camino = q.fuera ? `${trazo([P([x0, y0]), P([x1, y0]), P([x1, y1]), P([x0, y1])], true)}${aro(q.r)}` : q.r2 ? `${aro(q.r2)}${aro(q.r)}` : aro(q.r);
        s += `<path d="${camino}" fill="${col}" fill-opacity="0.16" fill-rule="evenodd" stroke="none"/>`;
      }
      for (const r of [q.r, q.r2].filter(Boolean)) s += `<path d="${aro(r)}" fill="none" stroke="${col}" stroke-width="2"${raya}/>`;
    }
    if (g.ejeRe) s += T.flecha(X(x0), Y(0), X(x1) + 12, Y(0), { grosor: 1.2 });
    if (g.ejeIm) s += T.flecha(X(0), Y(y0), X(0), Y(y1) - 12, { grosor: 1.2 });
    for (const q of d.poligonos || []) if (ve(q, e)) s += `<path d="${trazo(q.puntos.map(P), true)}" fill="${T.color(q.color)}" fill-opacity="0.08" stroke="${T.color(q.color)}" stroke-width="1.6" stroke-linejoin="round"${q.discontinua ? ' stroke-dasharray="5 5"' : ''}/>`;
    for (const q of d.segmentos || []) if (ve(q, e)) { const a = P(q.de), b = P(q.a); s += T.linea(a[0], a[1], b[0], b[1], { color: q.color, discontinua: q.discontinua, grosor: q.grosor || 2 }); }
    for (const q of d.arcos || []) {
      if (!ve(q, e)) continue;
      const ps = g.ronda(q.c || [0, 0], q.radio || 22, q.de, q.a, true), col = T.color(q.color);
      s += `<path d="${trazo(ps)}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`;
      if (q.punta && ps.length > 2) { const a = ps[ps.length - 3], b = ps[ps.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), p = (dx, dy) => `${n(b[0] + dx * Math.cos(an) - dy * Math.sin(an))} ${n(b[1] + dx * Math.sin(an) + dy * Math.cos(an))}`; s += `<path d="M${p(2, 0)}L${p(-6, 4)}L${p(-6, -4)}Z" fill="${col}"/>`; }
    }
    for (const q of d.flechas || []) {
      if (!ve(q, e)) continue;
      const a = P(q.de || [0, 0]), b = P(q.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 12) { s += `<circle cx="${n(b[0])}" cy="${n(b[1])}" r="4" fill="${T.color(q.color)}"/>`; continue; }
      const fl = T.flecha(a[0], a[1], b[0], b[1], { color: q.color, grosor: q.discontinua ? 2 : 3 });
      s += q.discontinua ? fl.replace('<line ', '<line stroke-dasharray="5 5" ') : fl;
    }
    for (const q of d.puntos || []) {
      if (!ve(q, e)) continue;
      const [px, py] = P([q.x, q.y]), col = T.color(q.color);
      s += q.hueco ? `<circle cx="${n(px)}" cy="${n(py)}" r="4.5" fill="none" stroke="${col}" stroke-width="2"/>` : `<circle cx="${n(px)}" cy="${n(py)}" r="4.5" fill="${col}"/>`;
    }
    return s;
  }
  const nc = (a, b) => { const bi = Math.abs(b) === 1 ? 'i' : `${f(Math.abs(b))}i`; return !b ? f(a) : !a ? `${b < 0 ? '−' : ''}${bi}` : `${f(a)} ${b < 0 ? '−' : '+'} ${bi}`; };
  function altPlano(g) {
    const d = g.d;
    if (d.alt) return String(d.alt);
    const partes = [];
    for (const q of d.flechas || []) partes.push(`flecha ${q.rotulo || ''} hasta ${nc(q.a[0], q.a[1])}`.replace('  ', ' '));
    for (const q of d.puntos || []) partes.push(`punto ${q.rotulo || ''} en ${nc(q.x, q.y)}`.replace('  ', ' '));
    for (const q of d.circulos || []) partes.push(`circunferencia de centro ${nc((q.c || [0, 0])[0], (q.c || [0, 0])[1])} y radio ${f(q.r)}`);
    return `Plano complejo, con el eje real a lo ancho y el imaginario hacia arriba${partes.length ? `: ${partes.join('; ')}` : ''}.`;
  }

  // ---------- Objetos (dibujos de prueba) ----------
  const linea = (x1, y1, x2, y2, o = {}) => T.linea(x1, y1, x2, y2, Object.assign({ grosor: 1.6 }, o));
  const obj = (tipo, d, H) => ({ tipo, d, H, textos: [], todos: [], duros: [], blandos: [] });
  const pon = (g, x, y, txt, o) => { const t = texto(x, y, txt, o); g.textos.push(t); g.todos.push(t); return t; };

  // El mapa de cuadras: desde la plaza, a cuadras al este y b al norte.
  function geoMapa(d) {
    const g = obj('mapa', d, 196), a = Number.isFinite(d.a) ? d.a : 3, b = Number.isFinite(d.b) ? d.b : 2;
    Object.assign(g, { a, b, c: 38, px: 104, py: 146, destino: d.destino || 'librería' });
    const X = k => g.px + k * g.c, Y = k => g.py - k * g.c;
    Object.assign(g, { X, Y });
    pon(g, a < 0 ? g.px + 6 : g.px - 6, g.py + 20, 'plaza', { ancla: a < 0 ? 'start' : 'end' });
    pon(g, X(a) + 12, Y(b) - 10, g.destino, { ancla: 'start', color: 'o' });
    if (a) pon(g, (g.px + X(a)) / 2, g.py + 20, d.rotA === undefined ? `${Math.abs(a)} al ${a > 0 ? 'este' : 'oeste'}` : d.rotA, { ancla: 'middle', peso: 400 });
    if (b) pon(g, X(a) + 8, (g.py + Y(b)) / 2 + 9, d.rotB === undefined ? `${Math.abs(b)} al ${b > 0 ? 'norte' : 'sur'}` : d.rotB, { ancla: 'start', peso: 400 });
    pon(g, 22, 30, 'N', { ancla: 'middle' });
    return g;
  }
  function dibMapa(g) {
    const { X, Y, a, b, c } = g; let s = '';
    for (let i = -2; i <= 4; i++) for (let j = -1; j <= 2; j++) s += `<rect x="${n(X(i) + 5)}" y="${n(Y(j + 1) + 5)}" width="${c - 10}" height="${c - 10}" rx="4" fill="currentColor" fill-opacity="0.07"/>`;
    s += linea(22, 58, 22, 36) + `<path d="M22 34L17.5 43H26.5Z" fill="currentColor"/>`;
    if (a) s += T.flecha(X(0), Y(0), X(a), Y(0), { grosor: 2 });
    if (b) s += T.flecha(X(a), Y(0), X(a), Y(b), { grosor: 2 });
    if (g.d.directa) s += T.flecha(X(0), Y(0), X(a), Y(b), { color: 'o', grosor: 3 });
    // La plaza: una pileta redonda. La tienda: una casita.
    s += `<circle cx="${n(X(0))}" cy="${n(Y(0))}" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="${n(X(0))}" cy="${n(Y(0))}" r="2.5" fill="currentColor"/>`;
    const hx = X(a), hy = Y(b);
    s += `<path d="M${n(hx - 9)} ${n(hy + 8)}V${n(hy - 2)}L${n(hx)} ${n(hy - 11)}L${n(hx + 9)} ${n(hy - 2)}V${n(hy + 8)}Z" fill="${T.color('o')}" fill-opacity="0.3" stroke="${T.color('o')}" stroke-width="2" stroke-linejoin="round"/>`;
    return s;
  }

  // El molinete de papel: cuatro aspas, una pintada; giros cuartos de vuelta en sentido antihorario.
  function geoMolinete(d) {
    const g = obj('molinete', d, 196);
    Object.assign(g, { cx: 160, cy: 84, giros: ((d.giros || 0) % 4 + 4) % 4 });
    if (d.rotulo) pon(g, 84, 24, d.rotulo, { ancla: 'middle', peso: 400, color: 'h' });
    if (d.pie) pon(g, 160, 190, d.pie, { ancla: 'middle', peso: 400 });
    // Con «antes», cada aspa pintada dice cuál es: la de antes (punteada) y la de después.
    if (d.antes !== undefined) {
      const lugar = k => [[250, 112, 'start'], [118, 50, 'end'], [70, 112, 'end'], [118, 160, 'end']][((k % 4) + 4) % 4];
      const [ax, ay, aa] = lugar(d.antes), [bx, by, ba] = lugar(g.giros);
      pon(g, ax, ay, 'antes', { ancla: aa === 'start' ? 'middle' : aa, peso: 400, color: 'o' });
      pon(g, bx, by, 'después', { ancla: ba, peso: 600, color: 'o' });
    }
    return g;
  }
  function dibMolinete(g) {
    const { cx, cy, giros, d } = g; let s = linea(cx, cy, cx, 172, { grosor: 3 });
    const pt = (r, a) => `${n(cx + r * Math.cos(a * RAD))} ${n(cy - r * Math.sin(a * RAD))}`;
    const aspa = (k, o) => `<path d="M${n(cx)} ${n(cy)}L${pt(62, 90 * k)}L${pt(40, 90 * k + 52)}Z" stroke-linejoin="round" ${o}/>`;
    for (let k = 0; k < 4; k++) s += k === giros ? aspa(k, `fill="${T.color('o')}" fill-opacity="0.45" stroke="${T.color('o')}" stroke-width="2"`) : aspa(k, 'fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.6"');
    // La posición de antes va encima del aspa gris que ocupa ese lugar, para que se vea (lector en frío, 10 dic).
    if (d.antes !== undefined) s += aspa(d.antes, `fill="${T.color('o')}" fill-opacity="0.12" stroke="${T.color('o')}" stroke-width="2" stroke-dasharray="5 4"`);
    s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="4" fill="currentColor"/>`;
    if (d.arco) {
      const a0 = 90 * (d.antes === undefined ? giros : d.antes) + 8, a1 = a0 + 74, ps = []; for (let a = a0; a <= a1; a += 6) ps.push([cx + 76 * Math.cos(a * RAD), cy - 76 * Math.sin(a * RAD)]);
      const u = ps[ps.length - 1], w = ps[ps.length - 2], an = Math.atan2(u[1] - w[1], u[0] - w[0]), p = (dx, dy) => `${n(u[0] + dx * Math.cos(an) - dy * Math.sin(an))} ${n(u[1] + dx * Math.sin(an) + dy * Math.cos(an))}`;
      s += `<path d="${trazo(ps)}" fill="none" stroke="${T.color('h')}" stroke-width="2" stroke-linecap="round"/><path d="M${p(3, 0)}L${p(-6, 4.5)}L${p(-6, -4.5)}Z" fill="${T.color('h')}"/>`;
    }
    return s;
  }

  // Un cerro y su reflejo en el lago: cada punto y su reflejo quedan a la misma distancia de la orilla.
  function geoReflejo(d) {
    const g = obj('reflejo', d, 196);
    g.orilla = 98; g.cerro = [[46, 98], [104, 52], [134, 70], [178, 26], [246, 98]];
    pon(g, 190, 22, d.arriba || 'cumbre', { ancla: 'start', color: 'o' });
    pon(g, 190, 186, d.abajo || 'su reflejo', { ancla: 'start', color: 'f' });
    pon(g, 304, 92, 'orilla', { ancla: 'end', peso: 400 });
    return g;
  }
  function dibReflejo(g) {
    const y0 = g.orilla, c = g.cerro, r = c.map(p => [p[0], 2 * y0 - p[1]]);
    let s = `<path d="${trazo(c, true)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<path d="${trazo(r, true)}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" stroke-linejoin="round"/>`;
    s += linea(14, y0, 306, y0, { grosor: 2 });
    for (const [x, y, w] of [[30, 118, 22], [262, 126, 26], [70, 162, 20], [236, 158, 24], [20, 146, 16]]) s += linea(x, y, x + w, y, { grosor: 1.2, opacidad: 0.4 });
    s += linea(178, 26, 178, 170, { discontinua: true, grosor: 1.4 });
    s += `<circle cx="178" cy="26" r="5" fill="${T.color('o')}"/><circle cx="178" cy="170" r="5" fill="${T.color('f')}"/>`;
    return s;
  }

  // La pantalla de un radar: un punto con su distancia al centro y su ángulo desde la dirección este.
  function geoRadar(d) {
    const g = obj('radar', d, 216), ang = Number.isFinite(d.ang) ? d.ang : 60, r = Number.isFinite(d.anillo) ? d.anillo : 2;
    Object.assign(g, { cx: 150, cy: 108, ang, r: r * 33 });
    const a = ang * RAD, bx = g.cx + g.r * Math.cos(a), by = g.cy - g.r * Math.sin(a);
    Object.assign(g, { bx, by });
    pon(g, bx - 8, by - 8, d.nombre || 'avión', { ancla: 'end', color: 'o' });
    pon(g, g.cx + 36, g.cy - 7, d.rotAng === undefined ? `${f(ang)}°` : d.rotAng, { ancla: 'start', color: 'h' });
    pon(g, (g.cx + bx) / 2 + 12, (g.cy + by) / 2 - 6, d.rotDist === undefined ? '40 km' : d.rotDist, { ancla: 'start', color: 'o', peso: 400 });
    pon(g, 304, g.cy - 6, 'este', { ancla: 'end', peso: 400 });
    return g;
  }
  function dibRadar(g) {
    const { cx, cy, bx, by } = g; let s = '';
    for (const r of [33, 66, 99]) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity="${r === 99 ? 0.8 : 0.22}" stroke-width="${r === 99 ? 2 : 1.2}"/>`;
    s += linea(cx - 99, cy, cx + 99, cy, { grosor: 1, opacidad: 0.3 }) + linea(cx, cy - 99, cx, cy + 99, { grosor: 1, opacidad: 0.3 });
    s += linea(cx, cy, cx + 112, cy, { grosor: 1.6 });
    s += T.linea(cx, cy, bx, by, { color: 'o', grosor: 2.4 });
    const ps = []; for (let a = 0; a <= g.ang + 1e-9; a += g.ang / 12) ps.push([cx + 24 * Math.cos(a * RAD), cy - 24 * Math.sin(a * RAD)]);
    s += `<path d="${trazo(ps)}" fill="none" stroke="${T.color('h')}" stroke-width="2"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="3.5" fill="currentColor"/><circle cx="${n(bx)}" cy="${n(by)}" r="5" fill="${T.color('o')}"/>`;
    return s;
  }

  // La rueda de la feria: n cabinas repartidas por igual alrededor del eje.
  function geoNoria(d) {
    const g = obj('noria', d, 206), N = Math.max(3, Math.min(12, d.n || 8));
    Object.assign(g, { cx: 150, cy: 92, R: 66, N });
    if (d.angulo !== false) pon(g, g.cx + 46 * Math.cos(180 / N * RAD), g.cy - 46 * Math.sin(180 / N * RAD) + 5, d.angulo === undefined ? `${f(360 / N)}°` : d.angulo, { ancla: 'middle', color: 'h' });
    pon(g, 304, 30, d.rotulo || `${N} cabinas`, { ancla: 'end', peso: 400 });
    return g;
  }
  function dibNoria(g) {
    const { cx, cy, R, N } = g; let s = '';
    s += linea(cx, cy, cx - 44, 194, { grosor: 3 }) + linea(cx, cy, cx + 44, 194, { grosor: 3 }) + linea(70, 194, 230, 194, { grosor: 2 });
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
    for (let k = 0; k < N; k++) {
      const a = 360 / N * k * RAD, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
      s += linea(cx, cy, x, y, { grosor: 1.2, opacidad: 0.55 });
      s += `<rect x="${n(x - 8)}" y="${n(y - 3)}" width="16" height="13" rx="4" fill="${T.color(k === 0 ? 'o' : null)}" fill-opacity="${k === 0 ? 0.5 : 0.15}" stroke="${T.color(k === 0 ? 'o' : null)}" stroke-width="1.8"/>`;
    }
    if (g.d.angulo !== false) { const ps = []; for (let a = 0; a <= 360 / N + 1e-9; a += 360 / N / 10) ps.push([cx + 30 * Math.cos(a * RAD), cy - 30 * Math.sin(a * RAD)]); s += `<path d="${trazo(ps)}" fill="none" stroke="${T.color('h')}" stroke-width="2"/>`; }
    s += `<circle cx="${cx}" cy="${cy}" r="5" fill="currentColor"/>`;
    return s;
  }

  // El aspersor del jardín: moja todo lo que está a su alcance o más cerca.
  function geoAspersor(d) {
    const g = obj('aspersor', d, 196);
    Object.assign(g, { cx: 142, cy: 98, R: 66 });
    pon(g, g.cx + 33, g.cy - 7, d.radio || '3 m', { ancla: 'middle', color: 'i' });
    pon(g, g.cx - 30, g.cy + 50, d.dentro || 'se moja', { ancla: 'middle', peso: 400 });
    pon(g, 262, 50, d.fuera || 'queda seco', { ancla: 'middle', peso: 400 });
    return g;
  }
  function dibAspersor(g) {
    const { cx, cy, R } = g; let s = '';
    s += `<rect x="10" y="12" width="300" height="172" rx="10" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.6"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${T.color('i')}" fill-opacity="0.16" stroke="${T.color('i')}" stroke-width="2" stroke-dasharray="5 5"/>`;
    s += T.linea(cx, cy, cx + R, cy, { color: 'i', grosor: 2 });
    // El aspersor (dibujo de prueba): base, tubo y cabeza, con chorros punteados que salen hacia todos lados.
    s += `<rect x="${cx - 7}" y="${cy + 6}" width="14" height="5" rx="2" fill="currentColor"/><rect x="${cx - 2}" y="${cy - 2}" width="4" height="9" fill="currentColor"/><circle cx="${cx}" cy="${cy - 3}" r="4.5" fill="currentColor"/>`;
    for (const a of [40, 90, 140, 200, 250, 300]) {
      const c = Math.cos(a * RAD), sn = Math.sin(a * RAD);
      s += `<path d="M${n(cx + 8 * c)} ${n(cy - 3 - 8 * sn)}Q${n(cx + 22 * c)} ${n(cy - 3 - 22 * sn - 6)} ${n(cx + 34 * c)} ${n(cy - 3 - 34 * sn)}" fill="none" stroke="${T.color('i')}" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 4"/>`;
    }
    const flor = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="${x}" cy="${y}" r="1.8" fill="currentColor"/>`;
    s += flor(cx - 30, cy + 20) + flor(262, 72);
    return s;
  }

  const OBJETOS = {
    plano: [geoPlano, dibPlano, altPlano],
    mapa: [geoMapa, dibMapa, g => `Mapa de cuadras visto desde arriba: desde la plaza, la ${g.destino} queda ${Math.abs(g.a)} ${Math.abs(g.a) === 1 ? 'cuadra' : 'cuadras'} al ${g.a >= 0 ? 'este' : 'oeste'} y ${Math.abs(g.b)} al ${g.b >= 0 ? 'norte' : 'sur'}.`],
    molinete: [geoMolinete, dibMolinete, g => `Molinete de papel de cuatro aspas con una pintada, que apunta hacia ${['la derecha', 'arriba', 'la izquierda', 'abajo'][g.giros]}${g.d.arco ? '; una flecha curva marca un cuarto de vuelta en contra de las agujas del reloj' : ''}.`],
    reflejo: [geoReflejo, dibReflejo, () => 'Un cerro a la orilla de un lago y su reflejo en el agua: la cumbre y su reflejo quedan a la misma distancia de la orilla, una arriba y otro abajo.'],
    radar: [geoRadar, dibRadar, g => `Pantalla de radar con círculos de distancia: un punto a ${g.d.rotDist || '40 km'} del centro, en una dirección que forma ${g.d.rotAng || `${f(g.ang)}°`} con la dirección este.`],
    noria: [geoNoria, dibNoria, g => `Rueda de la feria con ${g.N} cabinas repartidas por igual alrededor del eje; el ángulo entre dos cabinas vecinas está marcado.`],
    aspersor: [geoAspersor, dibAspersor, g => `Jardín visto desde arriba con un aspersor: moja un círculo de radio ${g.d.radio || '3 m'}; una flor queda dentro del círculo y otra fuera.`],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'plano'];
  function geometria(datos, estado = {}) { return de(datos)[0](datos || {}, estado || {}); }
  const pinta = t => T.rotulo(t.x, t.y, t.txt, { ancla: t.ancla, color: t.color, peso: t.peso, tam: t.tam, min: -40, max: W + 40 });
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado), o = de(datos);
    return T.svg(W, n(g.H), `<g class="kit-objeto" data-objeto="${g.tipo}"${g.tipo === 'plano' ? '' : ' data-prueba="si"'}>${o[1](g, estado || {})}${g.textos.map(pinta).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos, estado = {}) {
    const g = geometria(datos, estado);
    return g.textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= g.H - M + 1e-9);
  }
  return { id: 'alg-complejo', dibujar, alt, geometria, cabe, constantes: { W, M } };
});
