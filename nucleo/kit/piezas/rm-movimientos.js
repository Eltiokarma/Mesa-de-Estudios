/*
 * Pieza «rm-movimientos» (23 dic 2026, etapa 20): los objetos de «Movimiento y comparación de figuras»
 * (contenido/teoria/razonamiento-matematico/transformaciones-de-figuras.js), dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4), sobre un plano a escala.
 *
 * Afirmación de la figura: cada figura está donde dicen las coordenadas de sus vértices, con una sola escala para los dos
 * ejes. La pieza no calcula ningún movimiento: la imagen (trasladada, girada, reflejada o ampliada) la calcula la unidad
 * desde las coordenadas de la original y la pieza solo la dibuja.
 *
 * Coordenadas en unidades del problema, con y hacia ARRIBA (como en el plano cartesiano). datos = {
 *   ventana: [x0, x1, y0, y1],          lo que se ve del plano (una sola escala: el ancho manda)
 *   cuadricula: 1 | 0,                  líneas tenues en cada entero (fondo: no cuentan como trazo)
 *   ejes: true,                         eje x y eje y con su letra, si pasan por la ventana
 *   arribaX: [5],                      números del eje x que van sobre el eje (debajo taparían un punto)
 *   numeros: true,                      números de los ejes (cada entero menos los de los bordes; se salta el que choca)
 *   objeto: 'mesa' | 'lamina' | 'espejo' | 'foto' | 'caja' | 'moneda' | null   el soporte de la escena
 *   figuras: [{ puntos: [[x, y], …], color: 'o'|'i'|'f'|'h'|null, relleno, discontinua, grueso, abierta,
 *              nombres: ['A', 'B', …] (uno por vértice; '' sin nombre), marca: índice del vértice con un punto lleno,
 *              foto: true (una montaña y un sol adentro: la foto), estrella: índice del vértice con una estrella,
 *              tenue: true (borde fino y claro: la lámina transparente), desde, hasta }]
 *   puntos: [{ x, y, t, color, hueco, lado: [dx, dy], desde, hasta }]       un punto con su nombre
 *   lineas: [{ de: [x, y], a: [x, y], color, discontinua, grueso, flecha, desde, hasta }]
 *   arcos: [{ cx, cy, r, a0, a1, color, discontinua, flecha, grueso, desde, hasta }]   grados, antihorario desde el eje x
 *   sectores: [{ cx, cy, r, a0, a1, color, relleno, desde, hasta }]
 *   ruedas: [{ x, y, r, color, marca: grados, desde, hasta }]                una moneda con un radio pintado
 *   espejo: { x: c } | { y: c }          el espejo de pie (una recta gruesa carmín con su respaldo rayado)
 *   piso: y                              el piso (una línea con rayas abajo)
 *   chinche: [x, y]                      el chinche que sujeta la lámina (el centro de giro)
 *   textos: [{ x, y, t, color, ancla, desde, hasta }]
 *   cotas: [{ de, a, t, color, lado: 1|-1, desde, hasta }]
 *   pie: 'texto'                         una línea bajo el lienzo (el alto se reserva siempre)
 * }
 * estado = { corte }: se ve lo que tiene desde ≤ corte ≤ hasta. El alto no cambia con el corte.
 * Colores: solo var(--c-o|i|f|h) y currentColor (nunca verde: va junto al naranja). Pura: sin ids, azar ni reloj.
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
  const W = 320, PAD = 22, PIE = 30, TAM = 16, TAMN = 14;
  const COL = c => (['o', 'i', 'f', 'h'].includes(c) ? c : null);
  const ve = (x, corte) => (x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta);
  const n = T.n;
  const num = v => String(Math.round(v * 100) / 100).replace('-', '−').replace('.', ',');

  function geometria(d) {
    const [x0, x1, y0, y1] = d.ventana || [0, 10, 0, 6];
    const k = (W - 2 * PAD) / (x1 - x0);
    return { k, X: x => PAD + (x - x0) * k, Y: y => PAD + (y1 - y) * k, alto: Math.round(2 * PAD + (y1 - y0) * k + PIE), base: PAD + (y1 - y0) * k, v: [x0, x1, y0, y1] };
  }
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linecap="round"${o.disc ? ' stroke-dasharray="6 5"' : ''}${o.op !== undefined ? ` stroke-opacity="${o.op}"` : ''}${o.caja ? ' data-caja="si"' : ''}/>`;
  const camino = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrado ? 'Z' : ''}" fill="${o.relleno !== undefined ? T.color(o.color) : 'none'}"${o.relleno !== undefined ? ` fill-opacity="${o.relleno}"` : ''} stroke="${o.sinBorde ? 'none' : T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.disc ? ' stroke-dasharray="6 5"' : ''}${o.caja ? ' data-caja="si"' : ''}/>`;
  const arcoPts = (g, a) => { const N = Math.max(8, Math.ceil(Math.abs(a.a1 - a.a0) / 6)), out = []; for (let i = 0; i <= N; i++) { const t = (a.a0 + (a.a1 - a.a0) * i / N) * Math.PI / 180; out.push([g.X(a.cx + a.r * Math.cos(t)), g.Y(a.cy + a.r * Math.sin(t))]); } return out; };

  // ---------- Fondo: cuadrícula, ejes y el soporte (dibujo de prueba) ----------
  function fondo(d, g) {
    const [x0, x1, y0, y1] = g.v;
    let s = '';
    if (d.objeto === 'mesa' || d.objeto === 'lamina' || d.objeto === 'espejo' || d.objeto === 'foto') {
      // La mesa del taller: un tablero de madera con su canto, detrás de todo el plano.
      s += `<g data-objeto="${d.objeto === 'mesa' ? 'mesa' : 'mesa-' + d.objeto}" data-prueba="si"><rect x="6" y="6" width="${W - 12}" height="${n(g.base + PAD - 12)}" rx="8" fill="var(--c-o)" fill-opacity="0.07" stroke="var(--c-o)" stroke-opacity="0.35" stroke-width="1.5" data-caja="si"/></g>`;
    }
    if (d.cuadricula) {
      for (let x = Math.ceil(x0); x <= x1 + 1e-9; x++) s += linea(g.X(x), g.Y(y1), g.X(x), g.Y(y0), { g: 1, op: 0.16, caja: true });
      for (let y = Math.ceil(y0); y <= y1 + 1e-9; y++) s += linea(g.X(x0), g.Y(y), g.X(x1), g.Y(y), { g: 1, op: 0.16, caja: true });
    }
    if (d.ejes) {
      if (y0 <= 0 && 0 <= y1) s += T.flecha(g.X(x0), g.Y(0), g.X(x1) - 2, g.Y(0), { grosor: 1.5 });
      if (x0 <= 0 && 0 <= x1) s += T.flecha(g.X(0), g.Y(y0), g.X(0), g.Y(y1) + 2, { grosor: 1.5 });
    }
    if (d.piso !== undefined) {
      const y = g.Y(d.piso);
      s += `<g data-objeto="piso" data-prueba="si">${linea(g.X(x0), y, g.X(x1), y, { g: 2.5 })}`;
      for (let x = g.X(x0) + 6; x < g.X(x1); x += 12) s += linea(x, y + 2, x - 6, y + 8, { g: 1, op: 0.45, caja: true });
      s += '</g>';
    }
    return s;
  }
  function espejoSVG(d, g) {
    const e = d.espejo, [x0, x1, y0, y1] = g.v;
    if (!e) return '';
    let s = '';
    if (e.x !== undefined) {
      const x = g.X(e.x), ya = g.Y(y1) + 4, yb = g.Y(y0) - 4;
      for (let y = ya + 6; y < yb - 2; y += 10) s += linea(x + 3, y, x + 9, y - 6, { color: 'h', g: 1, op: 0.5, caja: true });
      s += linea(x, ya, x, yb, { color: 'h', g: 4 });
      s += `<rect x="${n(x - 10)}" y="${n(yb - 3)}" width="20" height="5" rx="2" fill="var(--c-h)" fill-opacity="0.35" data-caja="si"/>`;
    } else {
      const y = g.Y(e.y), xa = g.X(x0) + 4, xb = g.X(x1) - 4;
      for (let x = xa + 6; x < xb - 2; x += 10) s += linea(x, y + 3, x - 6, y + 9, { color: 'h', g: 1, op: 0.5, caja: true });
      s += linea(xa, y, xb, y, { color: 'h', g: 4 });
    }
    return `<g data-objeto="espejo" data-prueba="si">${s}</g>`;
  }
  function fotoSVG(g, pts, color) {
    // Una montaña con nieve y un sol, dentro del rectángulo de la foto (escalados con él).
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys);
    const P = (u, v) => [g.X(a + (b - a) * u), g.Y(c + (e - c) * v)];
    const mont = [P(0.08, 0.08), P(0.42, 0.72), P(0.62, 0.42), P(0.76, 0.6), P(0.94, 0.08)];
    const sol = P(0.8, 0.8), rs = Math.min((b - a), (e - c)) * g.k * 0.1;
    return `<g data-objeto="foto" data-prueba="si">${camino(mont, { cerrado: true, color, relleno: 0.22, g: 1.2, caja: true })}<circle cx="${n(sol[0])}" cy="${n(sol[1])}" r="${n(rs)}" fill="${T.color(color)}" fill-opacity="0.35" data-caja="si"/></g>`;
  }
  function chincheSVG(g, c) {
    const x = g.X(c[0]), y = g.Y(c[1]);
    return `<g data-objeto="chinche" data-prueba="si"><circle cx="${n(x)}" cy="${n(y)}" r="7" fill="var(--c-h)" stroke="var(--card)" stroke-width="1.5"/><circle cx="${n(x - 2)}" cy="${n(y - 2)}" r="2" fill="var(--card)" fill-opacity="0.7" data-caja="si"/></g>`;
  }
  function ruedaSVG(g, r) {
    const x = g.X(r.x), y = g.Y(r.y), R = r.r * g.k, c = COL(r.color);
    let s = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R)}" fill="${T.color(c)}" fill-opacity="0.14" stroke="${T.color(c)}" stroke-width="2.5"/>`;
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="2.5" fill="${T.color(c)}"/>`;
    if (Number.isFinite(r.marca)) { const t = r.marca * Math.PI / 180, px = x + R * Math.cos(t), py = y - R * Math.sin(t); s += linea(x, y, px, py, { color: c, g: 2 }) + `<circle cx="${n(px)}" cy="${n(py)}" r="3.5" fill="${T.color(c)}"/>`; }
    return `<g data-objeto="moneda" data-prueba="si">${s}</g>`;
  }

  // ---------- Colocador de rótulos (como en rm-trazos) ----------
  // Cada nombre de vértice y cada medida prueba sus lugares posibles en orden y se queda con el primero que no toca ningún
  // trazo, círculo ni otro rótulo y cabe en el lienzo. Los obstáculos son los elementos de todos los cortes: así un rótulo
  // no salta de lugar al avanzar los pasos. Los números de los ejes van primero (con halo) y los demás los esquivan.
  const cajaTxt = (c, t, peso, tam = TAM) => { const w = T.ancho(t, tam, peso), x0 = c.ancla === 'middle' ? c.x - w / 2 : c.ancla === 'end' ? c.x - w : c.x; return { x0, y0: c.y - tam * 0.8, x1: x0 + w, y1: c.y + tam * 0.25 }; };
  function cortaSeg(b, sg, m) {
    const e = sg.w / 2 + m, x0 = b.x0 - e, x1 = b.x1 + e, y0 = b.y0 - e, y1 = b.y1 + e;
    let t0 = 0, t1 = 1;
    const dx = sg.x2 - sg.x1, dy = sg.y2 - sg.y1;
    for (const [p, q] of [[-dx, sg.x1 - x0], [dx, x1 - sg.x1], [-dy, sg.y1 - y0], [dy, y1 - sg.y1]]) {
      if (p === 0) { if (q < 0) return false; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  }
  const cortaCirc = (b, c, m) => { const px = Math.max(b.x0, Math.min(c.x, b.x1)), py = Math.max(b.y0, Math.min(c.y, b.y1)); return Math.hypot(px - c.x, py - c.y) < c.r + m; };
  const cortaCaja = (b, o, m) => b.x0 < o.x1 + m && o.x0 < b.x1 + m && b.y0 < o.y1 + m && o.y0 < b.y1 + m;
  function obstaculos(d, g) {
    const segs = [], circs = [], cajas = [], [x0, x1, y0, y1] = g.v;
    const seg = (a, b, c, e, w) => segs.push({ x1: a, y1: b, x2: c, y2: e, w });
    const poli = (pts, w, cerrado) => { for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w); if (cerrado && pts.length > 2) seg(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], w); };
    if (d.ejes) {
      if (y0 <= 0 && 0 <= y1) seg(g.X(x0), g.Y(0), g.X(x1), g.Y(0), 8);
      if (x0 <= 0 && 0 <= x1) seg(g.X(0), g.Y(y0), g.X(0), g.Y(y1), 8);
    }
    if (d.piso !== undefined) seg(g.X(x0), g.Y(d.piso), g.X(x1), g.Y(d.piso), 6);
    if (d.espejo && d.espejo.x !== undefined) seg(g.X(d.espejo.x), g.Y(y1), g.X(d.espejo.x) + 6, g.Y(y0), 14);
    if (d.espejo && d.espejo.y !== undefined) seg(g.X(x0), g.Y(d.espejo.y) + 3, g.X(x1), g.Y(d.espejo.y) + 3, 12);
    for (const f of d.figuras || []) {
      const pts = f.puntos.map(p => [g.X(p[0]), g.Y(p[1])]);
      poli(pts, f.grueso ? 3.5 : 2.5, !f.abierta);
      if (f.marca !== undefined) circs.push({ x: pts[f.marca][0], y: pts[f.marca][1], r: 6 });
      if (f.estrella !== undefined) circs.push({ x: pts[f.estrella][0], y: pts[f.estrella][1], r: 9 });
    }
    for (const l of d.lineas || []) {
      seg(g.X(l.de[0]), g.Y(l.de[1]), g.X(l.a[0]), g.Y(l.a[1]), l.flecha ? 9 : 3);
      // La punta de la flecha es más ancha que la línea: cuenta como un círculo en su extremo.
      if (l.flecha) circs.push({ x: g.X(l.a[0]), y: g.Y(l.a[1]), r: 9 });
    }
    for (const a of d.arcos || []) poli(arcoPts(g, a), a.flecha ? 6 : 3);
    for (const a of d.sectores || []) poli([[g.X(a.cx), g.Y(a.cy)]].concat(arcoPts(g, a)), 2, true);
    for (const r of d.ruedas || []) circs.push({ x: g.X(r.x), y: g.Y(r.y), r: r.r * g.k + 1.5 });
    for (const p of d.puntos || []) circs.push({ x: g.X(p.x), y: g.Y(p.y), r: 5 });
    if (d.chinche) circs.push({ x: g.X(d.chinche[0]), y: g.Y(d.chinche[1]), r: 8 });
    for (const c of d.cotas || []) {
      const q = cotaGeo(g, c);
      seg(q.ax, q.ay, q.bx, q.by, 6);
      // Las rayitas de los extremos (5 a cada lado de la cota).
      seg(q.ax - q.nx * 5, q.ay - q.ny * 5, q.ax + q.nx * 5, q.ay + q.ny * 5, 3);
      seg(q.bx - q.nx * 5, q.by - q.ny * 5, q.bx + q.nx * 5, q.by + q.ny * 5, 3);
    }
    if (d.pie) cajas.push(cajaTxt({ x: W / 2, y: g.base + PAD / 2 + 18, ancla: 'middle' }, d.pie, 700));
    return { segs, circs, cajas };
  }
  function cotaGeo(g, c) {
    const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, sep = 12 * (c.lado || 1);
    return { ax: x1 + nx * sep, ay: y1 + ny * sep, bx: x2 + nx * sep, by: y2 + ny * sep, nx, ny, sep, L };
  }
  function candCota(g, c) {
    const q = cotaGeo(g, c), mx = (q.ax + q.bx) / 2, my = (q.ay + q.by) / 2, sx = q.nx * (c.lado || 1), sy = q.ny * (c.lado || 1), out = [];
    for (const f of [1, 1.8, 2.6]) {
      if (Math.abs(sx) > 0.6) out.push({ x: mx + sx * 7 * f, y: my + 5, ancla: sx > 0 ? 'start' : 'end' });
      else out.push({ x: mx, y: my + (sy > 0 ? 18 : -7) * f, ancla: 'middle' });
    }
    for (const u of [0.3, 0.7, 0.85, 0.15]) out.push({ x: q.ax + (q.bx - q.ax) * u + sx * 10, y: q.ay + (q.by - q.ay) * u + sy * 12 + 5, ancla: 'middle' });
    return out;
  }
  function candVertice(g, x, y, dir) {
    // Primero hacia afuera de la figura (dir), después girando a los dos lados; luego más lejos.
    const out = [], a0 = Math.atan2(dir[1], dir[0]);
    for (const r of [15, 22, 30, 40, 52]) for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
      const t = a0 + k * Math.PI / 6, dx = Math.cos(t), dy = Math.sin(t), anc = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle';
      out.push({ x: x + dx * r + (anc === 'start' ? -3 : anc === 'end' ? 3 : 0), y: y - dy * r + 6, ancla: anc });
    }
    return out;
  }
  function colocar(d, g) {
    const ob = obstaculos(d, g), dentro = b => b.x0 >= 4.5 && b.x1 <= W - 4.5 && b.y0 >= 4.5 && b.y1 <= g.alto - 4.5;
    const libre = b => dentro(b) && !ob.segs.some(sg => cortaSeg(b, sg, 1)) && !ob.circs.some(c => cortaCirc(b, c, 1)) && !ob.cajas.some(o => cortaCaja(b, o, 1));
    const choques = b => (dentro(b) ? 0 : 99) + ob.segs.filter(sg => cortaSeg(b, sg, 1)).length + ob.circs.filter(c => cortaCirc(b, c, 1)).length + 2 * ob.cajas.filter(o => cortaCaja(b, o, 1)).length;
    const pon = (cands, t, peso) => {
      let c = cands.find(c => libre(cajaTxt(c, t, peso)));
      if (!c) { let m = Infinity; for (const x of cands) { const k = choques(cajaTxt(x, t, peso)); if (k < m) { m = k; c = x; } } }
      ob.cajas.push(cajaTxt(c, t, peso));
      return c;
    };
    const pos = { cotas: new Map(), nombres: new Map(), puntos: new Map(), numeros: [], textos: new Map() };
    // Los números de los ejes van primero y van todos (auditoría y lector en frío del 23 dic: se saltaban el que chocaba y
    // faltaban el −1, el 1 o el 2). Llevan un halo del color del fondo, así se leen aunque pase por encima un lado de la
    // figura o el espejo; los nombres, medidas y textos se colocan después y los esquivan.
    if (d.ejes && d.numeros) {
      // Cada número prueba su lugar de siempre y, si choca con otro número (el −1 de un eje con el del otro), el otro lado.
      const [x0, x1, y0, y1] = g.v, numCajas = [];
      const ponN = (cands, t, peso, tam) => { for (const c of cands) { const b = cajaTxt(c, t, peso || 400, tam || TAMN); if (dentro(b) && !numCajas.some(o => cortaCaja(b, o, 1))) { numCajas.push(b); ob.cajas.push(b); pos.numeros.push([c, t, peso]); return; } } };
      const ejeX = y0 <= 0 && 0 <= y1, ejeY = x0 <= 0 && 0 <= x1;
      if (ejeX) for (let x = Math.floor(x0) + 1; x <= Math.ceil(x1) - 1; x++) if (x !== 0) { const c = [{ x: g.X(x), y: g.Y(0) + 18, ancla: 'middle' }, { x: g.X(x), y: g.Y(0) - 7, ancla: 'middle' }]; ponN((d.arribaX || []).includes(x) ? c.reverse() : c, num(x)); }
      if (ejeY) for (let y = Math.floor(y0) + 1; y <= Math.ceil(y1) - 1; y++) if (y !== 0) ponN([{ x: g.X(0) - 6, y: g.Y(y) + 5, ancla: 'end' }, { x: g.X(0) + 6, y: g.Y(y) + 5, ancla: 'start' }], num(y));
      if (ejeX && ejeY) ponN([{ x: g.X(0) - 5, y: g.Y(0) + 15, ancla: 'end' }, { x: g.X(0) - 5, y: g.Y(0) - 5, ancla: 'end' }, { x: g.X(0) + 5, y: g.Y(0) + 15, ancla: 'start' }], 'O', 700, TAM);
      const cxl = { x: g.X(x1) - 4, y: g.Y(0) - 8, ancla: 'end' }, bx = cajaTxt(cxl, 'x', 700);
      if (ejeX && libre(bx)) { ob.cajas.push(bx); pos.numeros.push([cxl, 'x', 700]); }
      const cyl = { x: g.X(0) + 9, y: g.Y(y1) + 12, ancla: 'start' }, by = cajaTxt(cyl, 'y', 700);
      if (ejeY && libre(by)) { ob.cajas.push(by); pos.numeros.push([cyl, 'y', 700]); }
    }
    // Los textos sueltos van primero, en su lugar o, si ahí pisan algo, corridos un poco hacia arriba, abajo o a un lado.
    for (const t of d.textos || []) {
      const x = g.X(t.x), y = g.Y(t.y) + 5, an = t.ancla || 'middle', cands = [];
      for (const [dx, dy] of [[0, 0], [0, -14], [0, 14], [18, 0], [-18, 0], [0, -26], [0, 26], [34, 0], [-34, 0], [18, -18], [-18, -18], [18, 18], [-18, 18], [0, -40], [0, 40], [52, 0], [-52, 0]]) cands.push({ x: x + dx, y: y + dy, ancla: an });
      pos.textos.set(t, pon(cands, t.t, t.peso || 700));
    }
    for (const c of d.cotas || []) if (c.t) pos.cotas.set(c, pon(candCota(g, c), c.t, 700));
    for (const p of d.puntos || []) if (p.t) {
      const dir = p.lado || [1, 1];
      pos.puntos.set(p, pon(candVertice(g, g.X(p.x), g.Y(p.y), dir), p.t, 700));
    }
    for (const f of d.figuras || []) if (f.nombres) {
      const cx = f.puntos.reduce((s, p) => s + p[0], 0) / f.puntos.length, cy = f.puntos.reduce((s, p) => s + p[1], 0) / f.puntos.length;
      const lista = f.puntos.map((p, i) => {
        if (!f.nombres[i]) return null;
        let dx = p[0] - cx, dy = p[1] - cy; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
        return pon(candVertice(g, g.X(p[0]), g.Y(p[1]), [dx, dy]), f.nombres[i], 700);
      });
      pos.nombres.set(f, lista);
    }
    return pos;
  }

  // El espejo dice dónde está: «x = 2», «y = 2» o «eje x» (lector en frío, 23 dic), si la figura no trae ya ese rótulo.
  function conRotuloEspejo(d) {
    const e = d.espejo;
    if (!e || (d.textos || []).some(t => /^[xy] = |^eje /.test(t.t))) return d;
    const [x0, x1, y0, y1] = (d.ventana || [0, 10, 0, 6]), vert = e.x !== undefined, c = vert ? e.x : e.y;
    const t = d.ejes ? (c === 0 ? (vert ? 'eje y' : 'eje x') : `${vert ? 'x' : 'y'} = ${num(c)}`) : null;
    if (!t) return d;
    const r = vert ? { x: c + 0.3, y: y1 - 0.45, t, color: 'h', ancla: 'start' } : { x: x1 - (x1 - x0) * 0.18, y: c + 0.5, t, color: 'h' };
    return Object.assign({}, d, { textos: (d.textos || []).concat([r]) });
  }
  function dibujar(d0, e = {}) {
    const d = conRotuloEspejo(d0);
    const g = geometria(d), corte = e.corte || 0, sel = l => (l || []).filter(x => ve(x, corte));
    const pos = colocar(d, g);
    let s = fondo(d, g);
    for (const a of sel(d.sectores)) s += `<g class="kit-aparece">${camino([[g.X(a.cx), g.Y(a.cy)]].concat(arcoPts(g, a)), { cerrado: true, color: COL(a.color), relleno: a.relleno === undefined ? 0.22 : a.relleno, g: 2, disc: true })}</g>`;
    s += espejoSVG(d, g);
    for (const f of sel(d.figuras)) {
      const pts = f.puntos.map(p => [g.X(p[0]), g.Y(p[1])]), c = COL(f.color);
      let h = camino(pts, { cerrado: !f.abierta, color: c, relleno: f.abierta ? undefined : f.relleno === undefined ? 0.14 : f.relleno, g: f.grueso ? 3.5 : f.tenue ? 1.5 : 2.5, disc: f.discontinua });
      if (f.tenue) h = h.replace(/\/>$/, ' stroke-opacity="0.45"/>');
      if (f.estrella !== undefined) {
        // Una estrella de cinco puntas en ese vértice (la que el juego pide llevar al casillero).
        const [ex, ey] = pts[f.estrella], est = [];
        for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8.5; est.push([ex + r * Math.cos(t), ey + r * Math.sin(t)]); }
        h += f.discontinua ? camino(est, { cerrado: true, color: c, g: 1.5, disc: false }) : camino(est, { cerrado: true, color: c, relleno: 1, g: 1 });
      }
      if (f.foto) h += fotoSVG(g, f.puntos, c);
      if (f.marca !== undefined) h += `<circle cx="${n(pts[f.marca][0])}" cy="${n(pts[f.marca][1])}" r="5" fill="${T.color(c)}"/>`;
      const nm = pos.nombres.get(f) || [];
      for (let i = 0; i < nm.length; i++) if (nm[i]) h += T.rotulo(nm[i].x, nm[i].y, f.nombres[i], { peso: 700, ancla: nm[i].ancla, color: c });
      s += `<g class="kit-aparece">${h}</g>`;
    }
    for (const l of sel(d.lineas)) {
      const o = { color: COL(l.color), grosor: l.grueso ? 3 : 2 };
      s += `<g class="kit-aparece">${l.flecha ? T.flecha(g.X(l.de[0]), g.Y(l.de[1]), g.X(l.a[0]), g.Y(l.a[1]), o) : linea(g.X(l.de[0]), g.Y(l.de[1]), g.X(l.a[0]), g.Y(l.a[1]), { color: o.color, g: o.grosor, disc: l.discontinua })}</g>`;
    }
    for (const a of sel(d.arcos)) {
      const pts = arcoPts(g, a), c = COL(a.color);
      let h = camino(pts, { color: c, g: a.grueso ? 3.5 : 2.5, disc: a.discontinua });
      if (a.flecha && pts.length > 2) { const p = pts[pts.length - 1], q = pts[pts.length - 3]; h += T.flecha(q[0], q[1], p[0], p[1], { color: c, grosor: 2 }); }
      s += `<g class="kit-aparece">${h}</g>`;
    }
    for (const r of sel(d.ruedas)) s += `<g class="kit-aparece">${ruedaSVG(g, r)}</g>`;
    if (d.chinche) s += chincheSVG(g, d.chinche);
    for (const p of sel(d.puntos)) {
      const x = g.X(p.x), y = g.Y(p.y), c = COL(p.color);
      let h = p.hueco ? `<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="var(--card)" stroke="${T.color(c)}" stroke-width="2"/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="${T.color(c)}"/>`;
      const q = pos.puntos.get(p);
      if (q) h += T.rotulo(q.x, q.y, p.t, { peso: 700, ancla: q.ancla, color: c });
      s += `<g class="kit-aparece">${h}</g>`;
    }
    for (const c of sel(d.cotas)) {
      const q = cotaGeo(g, c), col = COL(c.color), t = 5;
      let h = linea(q.ax, q.ay, q.bx, q.by, { color: col, g: 1.5 }) + linea(q.ax - q.nx * t, q.ay - q.ny * t, q.ax + q.nx * t, q.ay + q.ny * t, { color: col, g: 1.5 }) + linea(q.bx - q.nx * t, q.by - q.ny * t, q.bx + q.nx * t, q.by + q.ny * t, { color: col, g: 1.5 });
      const p = pos.cotas.get(c);
      if (p) h += T.rotulo(p.x, p.y, c.t, { peso: 700, ancla: p.ancla, color: col });
      s += `<g class="kit-aparece">${h}</g>`;
    }
    for (const [c, t, peso] of pos.numeros) s += T.rotulo(c.x, c.y, t, { ancla: c.ancla, peso: peso || 400, tam: peso ? TAM : TAMN }).replace('<text', '<text data-halo="si" stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"');
    for (const t of sel(d.textos)) { const q = pos.textos.get(t); s += `<g class="kit-aparece">${T.rotulo(q.x, q.y, t.t, { color: COL(t.color), peso: t.peso || 700, ancla: q.ancla })}</g>`; }
    if (d.pie) s += T.rotulo(W / 2, g.base + PAD / 2 + 18, d.pie, { ancla: 'middle', peso: 700 });
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }

  const OBJ = { mesa: 'Mesa cuadriculada del taller', lamina: 'Lámina transparente sujeta con un chinche', espejo: 'Espejo de pie sobre la mesa', foto: 'Una foto y su ampliación', caja: 'Caja apoyada en el piso', moneda: 'Moneda que rueda pegada a una caja' };
  function alt(d) {
    const partes = [];
    const p2 = p => `(${num(p[0])}; ${num(p[1])})`;
    for (const f of d.figuras || []) partes.push(`${f.nombres && f.nombres.some(Boolean) ? 'figura ' + f.nombres.filter(Boolean).join('') : 'figura'} con vértices ${f.puntos.map(p2).join(', ')}${f.discontinua ? ' (punteada)' : ''}`);
    for (const p of d.puntos || []) partes.push(`punto ${p.t || ''} en ${p2([p.x, p.y])}`.replace('  ', ' '));
    if (d.espejo) partes.push(d.espejo.x !== undefined ? `espejo en la recta x = ${num(d.espejo.x)}` : `espejo en la recta y = ${num(d.espejo.y)}`);
    if (d.chinche) partes.push(`chinche en ${p2(d.chinche)}`);
    for (const r of d.ruedas || []) partes.push(`moneda de radio ${num(r.r)} con centro en ${p2([r.x, r.y])}`);
    if ((d.arcos || []).length) partes.push(`${d.arcos.length === 1 ? 'un arco' : d.arcos.length + ' arcos'}`);
    if ((d.sectores || []).length) partes.push(`${d.sectores.length === 1 ? 'un sector' : d.sectores.length + ' sectores'} sombreado${d.sectores.length === 1 ? '' : 's'}`);
    if ((d.cotas || []).length) partes.push(`medidas ${d.cotas.map(c => c.t).filter(Boolean).join(', ')}`);
    if ((d.textos || []).length) partes.push(`rótulos ${d.textos.map(t => t.t).join(', ')}`);
    return `${OBJ[d.objeto] || 'Plano cuadriculado'}${d.ejes ? ' con sus ejes' : ''}: ${partes.join('; ') || 'sin figuras'}${d.pie ? `. ${d.pie}` : ''}.`;
  }

  return { id: 'rm-movimientos', dibujar, alt, geometria, constantes: { W, PAD } };
});
