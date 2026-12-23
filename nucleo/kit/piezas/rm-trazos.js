/*
 * Pieza «rm-trazos» (22 dic 2026, etapa 18): los objetos de «Trazos de figuras y perímetros»
 * (contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js), dibujados por la sesión como prueba (data-prueba;
 * Gerson decide después cuáles reemplaza, docs/plan-calidad.md M4), sobre un plano a escala.
 *
 * Afirmación de la figura: lo que decide un trazo son las uniones (cuántas líneas llegan a cada vértice) y lo que decide
 * un perímetro es el borde de afuera; cada tramo está donde el dato dice, con una sola escala, y lo que se repite o se
 * corre al borde se ve al lado de lo que ya estaba.
 *
 * Objetos (datos.objeto): 'reja' (la reja de una ventana sobre su pared, varillas gruesas y soldaduras), 'hoja' (un
 * dibujo hecho con plumón en una hoja), 'alambre' (una estructura de alambre, con la hormiga en datos.hormiga), 'mural'
 * (tarjetas de cartulina sobre el corcho del periódico mural), 'huerta' (una huerta con un poste del cerco en cada
 * esquina) y 'adorno' (alambre doblado sobre un listón de madera).
 *
 * Coordenadas en unidades del problema, con y hacia abajo. datos = {
 *   ancho, alto, objeto, pie,
 *   nodos: [{ id, x, y, etq, lado: 'arriba'|'abajo'|'izq'|'der'|'ai'|'ad'|'bi'|'bd', num, papel: 'impar'|'par', desde, hasta }],
 *          num: el número de líneas que llegan (va dentro del círculo); papel 'impar' lo pinta naranja.
 *   aristas: [{ de, a, largo, lado: 1|-1, rep: true, papel: 'tenue'|'hecha', desde, hasta }],
 *          largo: la medida, al lado del tramo, a la altura f del tramo (0,5 si no se dice) (sinRotulo: true la guarda sin dibujarla, para un tramo igual a otro rotulado); rep: el tramo se repite (una copia turquesa al lado, del lado −lado).
 *   regiones: [{ puntos, color, relleno, desde, hasta }]       polígonos rellenos (tarjetas, la huerta)
 *   tramos: [{ de: [x, y], a: [x, y], color, grueso, discontinua, desde, hasta }]
 *   arcos: [{ cx, cy, r, arriba, vertical, lado, color, grueso, discontinua, desde, hasta }]   semicircunferencias sobre
 *          y = cy (con vertical: true, sobre x = cx, hacia la derecha con lado 1 o a la izquierda con lado −1)
 *   cotas: [{ de: [x, y], a: [x, y], t, color, lado: 1|-1, sep, txt: 'punta', desde, hasta }]  medida de un tramo entero, en cota
 *   pared: false   la reja va sin su pared (rejas que no son un rectángulo)
 *   flechas: [{ de: [x, y], a: [x, y], color, desde, hasta }]
 *   textos: [{ x, y, t, color, ancla, desde, hasta }]
 *   hormiga: [x, y]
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
  const W = 320, PAD = 22, PIE = 30, R_NUM = 11;
  const PAPELES = { impar: 'o', repetido: 'i', pedido: 'f', adentro: 'h' };
  const COL = c => (['o', 'i', 'f', 'h'].includes(c) ? c : null);
  const ve = (x, corte) => (x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta);
  const n = T.n;

  function geometria(d) {
    const ancho = d.ancho > 0 ? d.ancho : 10, alto = d.alto > 0 ? d.alto : 6;
    const k = (W - 2 * PAD) / ancho;
    return { k, X: x => PAD + x * k, Y: y => PAD + y * k, alto: Math.round(2 * PAD + alto * k + PIE), base: PAD + alto * k };
  }
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linecap="round"${o.disc ? ' stroke-dasharray="6 5"' : ''}${o.op !== undefined ? ` stroke-opacity="${o.op}"` : ''}/>`;
  const camino = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrado ? 'Z' : ''}" fill="${o.relleno !== undefined ? T.color(o.color) : 'none'}"${o.relleno !== undefined ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.disc ? ' stroke-dasharray="6 5"' : ''}${o.caja ? ' data-caja="si"' : ''}/>`;

  // ---------- Objetos (dibujo de prueba) ----------
  function caja(d, g) {
    const xs = [], ys = [];
    for (const nd of d.nodos || []) { xs.push(nd.x); ys.push(nd.y); }
    for (const r of d.regiones || []) for (const p of r.puntos) { xs.push(p[0]); ys.push(p[1]); }
    for (const t of d.tramos || []) { xs.push(t.de[0], t.a[0]); ys.push(t.de[1], t.a[1]); }
    for (const a of d.arcos || []) { xs.push(a.cx - a.r, a.cx + a.r); ys.push(a.cy - a.r, a.cy + a.r); }
    if (!xs.length) return null;
    return { x0: g.X(Math.min(...xs)), x1: g.X(Math.max(...xs)), y0: g.Y(Math.min(...ys)), y1: g.Y(Math.max(...ys)) };
  }
  function objeto(d, g) {
    const o = d.objeto, b = caja(d, g);
    if (!o || !b) return '';
    let s = '';
    const lim = (v, a, z) => Math.max(a, Math.min(z, v));
    if (o === 'reja' && d.pared === false) {
      // Una reja que no es rectangular (o son dos marcos) va sin pared: el vano dibujado parecía una varilla más.
      // Quedan las soldaduras, un nudo en cada vértice.
      for (const nd of d.nodos || []) s += `<circle cx="${n(g.X(nd.x))}" cy="${n(g.Y(nd.y))}" r="7" fill="currentColor" fill-opacity="0.18" data-caja="si"/>`;
    } else if (o === 'reja') {
      // La pared alrededor de la ventana: un marco de ladrillos (hileras) y el vano claro detrás de las varillas.
      const m = 12, x0 = lim(b.x0 - m, 5, W), x1 = lim(b.x1 + m, 0, W - 5), y0 = lim(b.y0 - m, 5, 1e4), y1 = lim(b.y1 + m, 0, g.base + PAD - 5);
      s += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="3" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1" stroke-opacity="0.4" data-caja="si"/>`;
      s += `<rect x="${n(b.x0)}" y="${n(b.y0)}" width="${n(b.x1 - b.x0)}" height="${n(b.y1 - b.y0)}" fill="var(--card)" data-caja="si"/>`;
    } else if (o === 'hoja') {
      // La hoja deja adentro las medidas y los nombres que van junto a los tramos: su borde no tacha ningún rótulo.
      const mx = 62, my = 35, x0 = lim(b.x0 - mx, 5, W), x1 = lim(b.x1 + mx, 0, W - 8), y0 = lim(b.y0 - my, 5, 1e4), y1 = lim(b.y1 + my, 0, g.base + PAD - 8);
      s += `<rect x="${n(x0 + 3)}" y="${n(y0 + 3)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="2" fill="currentColor" fill-opacity="0.08" data-caja="si"/>`;
      s += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1" stroke-opacity="0.45" data-caja="si"/>`;
      for (let y = y0 + 12; y < y1 - 4; y += 14) s += `<line x1="${n(x0 + 4)}" y1="${n(y)}" x2="${n(x1 - 4)}" y2="${n(y)}" stroke="var(--c-i)" stroke-width="1" stroke-opacity="0.18" data-caja="si"/>`;
    } else if (o === 'mural') {
      const m = 12, x0 = lim(b.x0 - m, 5, W), x1 = lim(b.x1 + m, 0, W - 5), y0 = lim(b.y0 - m, 5, 1e4), y1 = lim(b.y1 + m, 0, g.base + PAD - 5);
      s += `<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="4" fill="var(--c-o)" fill-opacity="0.1" stroke="var(--c-o)" stroke-width="1" stroke-opacity="0.5" data-caja="si"/>`;
    } else if (o === 'huerta') {
      // Los postes del cerco: uno en cada esquina de la huerta.
      for (const p of ((d.regiones || [])[0] || { puntos: [] }).puntos) s += `<rect x="${n(g.X(p[0]) - 3)}" y="${n(g.Y(p[1]) - 3)}" width="6" height="6" rx="1" fill="currentColor" data-caja="si"/>`;
    } else if (o === 'alambre') {
      // Las soldaduras: un nudo de estaño en cada vértice del alambre.
      for (const nd of d.nodos || []) s += `<circle cx="${n(g.X(nd.x))}" cy="${n(g.Y(nd.y))}" r="7" fill="currentColor" fill-opacity="0.18" data-caja="si"/>`;
    } else if (o === 'adorno') {
      // El listón de madera bajo el segmento (una barra baja con vetas).
      const y = b.y1 - (b.y1 - b.y0) / 2;
      s += `<rect x="${n(b.x0 - 6)}" y="${n(y - 3)}" width="${n(b.x1 - b.x0 + 12)}" height="6" rx="2" fill="var(--c-o)" fill-opacity="0.22" data-caja="si"/>`;
    }
    return s ? `<g data-objeto="${o}" data-prueba="si">${s}</g>` : '';
  }
  function hormiga(x, y) {
    // Tres bolitas (cabeza con antenas, tórax, abdomen) y seis patas: 20 px de largo.
    let s = '';
    for (const [dx, r] of [[-8, 3.2], [-2, 2.6], [6, 4.6]]) s += `<circle cx="${n(x + dx)}" cy="${n(y)}" r="${r}" fill="currentColor"/>`;
    for (const dx of [-4, -2, 0]) s += linea(x + dx, y, x + dx - 3, y - 7, { g: 1.3 }) + linea(x + dx, y, x + dx - 3, y + 7, { g: 1.3 });
    s += linea(x - 9, y - 2, x - 13, y - 6, { g: 1 }) + linea(x - 9, y + 2, x - 13, y + 6, { g: 1 });
    return `<g data-objeto="hormiga" data-prueba="si">${s}</g>`;
  }

  // ---------- Elementos ----------
  const DESPL = { arriba: [0, -1], abajo: [0, 1], izq: [-1, 0], der: [1, 0], ai: [-0.75, -0.75], ad: [0.75, -0.75], bi: [-0.75, 0.75], bd: [0.75, 0.75] };
  function nodoSVG(g, nd) {
    const x = g.X(nd.x), y = g.Y(nd.y), c = nd.papel === 'impar' ? 'o' : null;
    let s = '';
    if (nd.num !== undefined) {
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${R_NUM}" fill="var(--card)" stroke="${T.color(c)}" stroke-width="${c ? 3 : 2}" data-caja="si"/>`;
      s += `<text class="kit-txt" x="${n(x)}" y="${n(y + 5)}" fill="${T.color(c)}" font-size="14" font-weight="700" text-anchor="middle" style="font-variant-numeric:tabular-nums">${T.esc(nd.num)}</text>`;
    } else s += `<circle cx="${n(x)}" cy="${n(y)}" r="4.5" fill="currentColor"/>`;
    if (nd.etq) {
      const c0 = nd._pos || candidatosEtq(g, nd)[0];
      s += T.rotulo(c0.x, c0.y, nd.etq, { peso: 700, ancla: c0.ancla });
    }
    return s;
  }
  function aristaSVG(g, mapa, a, dib) {
    const p = mapa[a.de], q = mapa[a.a];
    if (!p || !q) return '';
    const x1 = g.X(p.x), y1 = g.Y(p.y), x2 = g.X(q.x), y2 = g.Y(q.y);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, lado = a.lado || 1;
    const gruesa = dib.objeto === 'reja' ? 4 : 3, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    // El tramo para en el borde del círculo de un vértice con número (el número no queda tachado).
    const c1 = p.num !== undefined ? R_NUM : 0, c2 = q.num !== undefined ? R_NUM : 0;
    let s = linea(x1 + ux * c1, y1 + uy * c1, x2 - ux * c2, y2 - uy * c2, { g: gruesa, op: a.papel === 'tenue' ? 0.3 : undefined });
    if (a.rep) {
      // La copia repetida va pegada al tramo, del otro lado de su medida; recortada en los extremos para no tapar el vértice.
      const o = -lado * 7, r1 = (p.num !== undefined ? R_NUM + 3 : 6) / L, r2 = (q.num !== undefined ? R_NUM + 3 : 6) / L;
      s += linea(x1 + (x2 - x1) * r1 + nx * o, y1 + (y2 - y1) * r1 + ny * o, x2 - (x2 - x1) * r2 + nx * o, y2 - (y2 - y1) * r2 + ny * o, { color: 'i', g: 3 });
    }
    if (a.largo && !a.sinRotulo) {
      const c0 = a._pos || candidatosLargo(g, mapa, a)[0];
      s += T.rotulo(c0.x, c0.y, a.largo, { peso: 600, ancla: c0.ancla, color: COL(a.color) });
    }
    return s;
  }
  function cotaSVG(g, c) {
    const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, lado = c.lado || 1, sep = (c.sep === undefined ? 12 : c.sep) * lado;
    const ax = x1 + nx * sep, ay = y1 + ny * sep, bx = x2 + nx * sep, by = y2 + ny * sep, t = 5, col = COL(c.color);
    let s = linea(ax, ay, bx, by, { color: col, g: 1.5 }) + linea(ax - nx * t, ay - ny * t, ax + nx * t, ay + ny * t, { color: col, g: 1.5 }) + linea(bx - nx * t, by - ny * t, bx + nx * t, by + ny * t, { color: col, g: 1.5 });
    if (c.t) { const p = c._pos || cotaTxts(g, c)[0]; s += T.rotulo(p.x, p.y, c.t, { peso: 700, ancla: p.ancla, color: col }); }
    return s;
  }
  // Lugares de la medida de una cota: a su lado de afuera, al otro lado de la línea de cota, y pasando sus puntas.
  function cotaTxts(g, c) {
    const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, lado = c.lado || 1, sep = (c.sep === undefined ? 12 : c.sep) * lado;
    const mx = (x1 + x2) / 2 + nx * sep, my = (y1 + y2) / 2 + ny * sep;
    // c.txt elige el primer lugar que se prueba: 'punta' pone la medida pasando la punta de arriba (cota vertical).
    const orden = l => (c.txt === 'punta' ? [l[2], l[0], l[1], l[3]] : l);
    if (Math.abs(ny) > 0.7) {
      const fuera = ny * lado > 0;
      return [{ x: mx, y: my + (fuera ? 20 : -8), ancla: 'middle' }, { x: mx, y: my + (fuera ? -8 : 20), ancla: 'middle' },
        { x: Math.max(x1, x2) + 8, y: my + 5, ancla: 'start' }, { x: Math.min(x1, x2) - 8, y: my + 5, ancla: 'end' }];
    }
    const der = nx * lado > 0, top = Math.min(y1, y2) + ny * 0, bot = Math.max(y1, y2);
    return orden([{ x: mx + (der ? 9 : -9), y: my + 5, ancla: der ? 'start' : 'end' }, { x: mx + (der ? -9 : 9), y: my + 5, ancla: der ? 'end' : 'start' },
      { x: mx, y: top - 8, ancla: 'middle' }, { x: mx, y: bot + 20, ancla: 'middle' }]);
  }
  function semiPts(g, a) {
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = Math.PI * k / 24;
      // vertical: el diámetro es vertical y la curva sale hacia la derecha (lado 1) o hacia la izquierda (lado −1).
      if (a.vertical) pts.push([g.X(a.cx + (a.lado || 1) * a.r * Math.sin(t)), g.Y(a.cy - a.r * Math.cos(t))]);
      else pts.push([g.X(a.cx - a.r * Math.cos(t)), g.Y(a.cy + (a.arriba ? -1 : 1) * a.r * Math.sin(t))]);
    }
    return pts;
  }

  // ---------- Colocador de rótulos ----------
  // Cada nombre de vértice y cada medida de tramo prueba sus lugares posibles en orden (el pedido en los datos va
  // primero) y se queda con el primero que no toca ningún trazo, círculo ni otro rótulo y cabe en el lienzo. Los
  // obstáculos son todos los elementos de todos los cortes: así un rótulo no salta de lugar al avanzar los pasos.
  const TAM = 16;   // el tamaño de T.rotulo (TEXTO del kit)
  const cajaTxt = (c, t, peso) => { const w = T.ancho(t, TAM, peso), x0 = c.ancla === 'middle' ? c.x - w / 2 : c.ancla === 'end' ? c.x - w : c.x; return { x0, y0: c.y - TAM * 0.8, x1: x0 + w, y1: c.y + TAM * 0.25 }; };
  function cortaSeg(b, sg, m) {
    // ¿El segmento (con medio grosor + m) toca la caja? Liang-Barsky sobre la caja agrandada.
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
  function candidatosEtq(g, nd) {
    const x = g.X(nd.x), y = g.Y(nd.y), dist = nd.num !== undefined ? 22 : 15, orden = ['arriba', 'abajo', 'izq', 'der', 'ai', 'ad', 'bi', 'bd'];
    const pref = nd.lado || 'arriba', lados = [pref].concat(orden.filter(l => l !== pref)), out = [];
    for (const f of [1, 1.45]) for (const l of lados) {
      const [dx, dy] = DESPL[l], tx = x + dx * dist * f, ty = y + dy * dist * f + 6, anc = dx > 0.1 ? 'start' : dx < -0.1 ? 'end' : 'middle';
      out.push({ x: anc === 'start' ? tx - 4 : anc === 'end' ? tx + 4 : tx, y: ty, ancla: anc });
    }
    // Si las ocho direcciones están ocupadas (un centro con muchas ramas), cualquier ángulo, cada 15°.
    for (const m of [1.3, 1.8]) for (let k = 0; k < 24; k++) {
      const t = k * Math.PI / 12, dx = Math.cos(t), dy = Math.sin(t), r = dist * m, anc = dx > 0.3 ? 'start' : dx < -0.3 ? 'end' : 'middle';
      out.push({ x: x + dx * r + (anc === 'start' ? -4 : anc === 'end' ? 4 : 0), y: y + dy * r + 6, ancla: anc });
    }
    return out;
  }
  function candidatosLargo(g, mapa, a) {
    const p = mapa[a.de], q = mapa[a.a];
    if (!p || !q) return [{ x: 0, y: 0, ancla: 'middle' }];
    const x1 = g.X(p.x), y1 = g.Y(p.y), x2 = g.X(q.x), y2 = g.Y(q.y);
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, pref = a.lado || 1, out = [];
    for (const sep of [1, 1.6, 2.3]) for (const f of [a.f || 0.5, 0.5, 0.32, 0.68, 0.2, 0.8]) for (const lado of [pref, -pref]) {
      const mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f, sx = nx * lado, sy = ny * lado;
      // Al costado: el ancla del lado del tramo; arriba o abajo: centrado.
      if (Math.abs(sx) > 0.55) out.push({ x: mx + sx * 8 * sep, y: my + sy * 8 * sep + 5, ancla: sx > 0 ? 'start' : 'end' });
      else out.push({ x: mx + sx * 14 * sep, y: my + (sy > 0 ? 16 : -7) * sep + (sy > 0 ? 0 : 0), ancla: 'middle' });
    }
    return out;
  }
  function obstaculos(d, g, mapa) {
    const segs = [], circs = [], cajas = [];
    const seg = (x1, y1, x2, y2, w) => segs.push({ x1, y1, x2, y2, w });
    const poli = (pts, w, cerrado) => { for (let i = 0; i + 1 < pts.length; i++) seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w); if (cerrado) seg(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], w); };
    for (const r of d.regiones || []) poli(r.puntos.map(p => [g.X(p[0]), g.Y(p[1])]), r.grueso ? 3 : 2, true);
    for (const t of d.tramos || []) seg(g.X(t.de[0]), g.Y(t.de[1]), g.X(t.a[0]), g.Y(t.a[1]), 3.5);
    for (const a of d.arcos || []) poli(semiPts(g, a), 3);
    for (const a of d.aristas || []) {
      const p = mapa[a.de], q = mapa[a.a];
      if (!p || !q) continue;
      const x1 = g.X(p.x), y1 = g.Y(p.y), x2 = g.X(q.x), y2 = g.Y(q.y), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
      seg(x1, y1, x2, y2, d.objeto === 'reja' ? 4 : 3);
      if (a.rep) {
        // La copia, igual que en aristaSVG: corrida 7 px y recortada en sus puntas.
        const o = -(a.lado || 1) * 7, r1 = (p.num !== undefined ? R_NUM + 3 : 6) / L, r2 = (q.num !== undefined ? R_NUM + 3 : 6) / L;
        seg(x1 + (x2 - x1) * r1 + nx * o, y1 + (y2 - y1) * r1 + ny * o, x2 - (x2 - x1) * r2 + nx * o, y2 - (y2 - y1) * r2 + ny * o, 3);
      }
    }
    for (const f of d.flechas || []) seg(g.X(f.de[0]), g.Y(f.de[1]), g.X(f.a[0]), g.Y(f.a[1]), 8);
    for (const c of d.cotas || []) {
      const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L, sep = (c.sep === undefined ? 12 : c.sep) * (c.lado || 1);
      seg(x1 + nx * (sep - 5), y1 + ny * (sep - 5), x2 + nx * (sep + 5), y2 + ny * (sep + 5), 1.5);
      seg(x1 + nx * (sep + 5), y1 + ny * (sep + 5), x2 + nx * (sep - 5), y2 + ny * (sep - 5), 1.5);
    }
    for (const nd of d.nodos || []) circs.push({ x: g.X(nd.x), y: g.Y(nd.y), r: nd.num !== undefined ? R_NUM + 1.5 : 5 });
    if (d.hormiga) cajas.push({ x0: g.X(d.hormiga[0]) - 14, y0: g.Y(d.hormiga[1]) - 8, x1: g.X(d.hormiga[0]) + 11, y1: g.Y(d.hormiga[1]) + 8 });
    for (const t of d.textos || []) cajas.push(cajaTxt({ x: g.X(t.x), y: g.Y(t.y) + 5, ancla: t.ancla || 'middle' }, t.t, t.peso || 700));
    if (d.pie) cajas.push(cajaTxt({ x: W / 2, y: g.base + PAD / 2 + 18, ancla: 'middle' }, d.pie, 700));
    return { segs, circs, cajas };
  }
  function colocar(d, g, mapa) {
    const ob = obstaculos(d, g, mapa), libre = b => b.x0 >= 4.5 && b.x1 <= W - 4.5 && b.y0 >= 4.5 && b.y1 <= g.alto - 4.5 &&
      !ob.segs.some(sg => cortaSeg(b, sg, 1)) && !ob.circs.some(c => cortaCirc(b, c, 1)) && !ob.cajas.some(o => cortaCaja(b, o, 1));
    // Sin lugar libre, el de menos choques (a igualdad, el primero de la lista).
    const choques = b => (b.x0 >= 4.5 && b.x1 <= W - 4.5 && b.y0 >= 4.5 && b.y1 <= g.alto - 4.5 ? 0 : 99) + ob.segs.filter(sg => cortaSeg(b, sg, 1)).length + ob.circs.filter(c => cortaCirc(b, c, 1)).length + 2 * ob.cajas.filter(o => cortaCaja(b, o, 1)).length;
    const pon = (cands, t, peso) => {
      let c = cands.find(c => libre(cajaTxt(c, t, peso)));
      if (!c) { let m = Infinity; for (const x of cands) { const k = choques(cajaTxt(x, t, peso)); if (k < m) { m = k; c = x; } } }
      ob.cajas.push(cajaTxt(c, t, peso));
      return c;
    };
    const pos = { aristas: new Map(), nodos: new Map(), cotas: new Map() };
    for (const c of d.cotas || []) if (c.t) pos.cotas.set(c, pon(cotaTxts(g, c), c.t, 700));
    // Primero los nombres de los vértices (tienen menos lugares posibles), después las medidas de los tramos.
    for (const nd of d.nodos || []) if (nd.etq) pos.nodos.set(nd, pon(candidatosEtq(g, nd), nd.etq, 700));
    for (const a of d.aristas || []) if (a.largo && !a.sinRotulo) pos.aristas.set(a, pon(candidatosLargo(g, mapa, a), a.largo, 600));
    return pos;
  }

  function dibujar(d, e = {}) {
    const g = geometria(d), corte = e.corte || 0, sel = l => (l || []).filter(x => ve(x, corte));
    let s = objeto(d, g);
    const mapa = {};
    // Posición de cada vértice; si hay dos versiones (sin número y con número), manda la que se ve en este corte.
    for (const nd of d.nodos || []) if (!mapa[nd.id] || ve(nd, corte)) mapa[nd.id] = nd;
    const pos = colocar(d, g, mapa);
    for (const r of sel(d.regiones)) s += `<g class="kit-aparece">${camino(r.puntos.map(p => [g.X(p[0]), g.Y(p[1])]), { cerrado: true, color: COL(r.color), relleno: r.relleno === undefined ? 0.12 : r.relleno, g: r.grueso ? 3 : 2, disc: r.discontinua })}</g>`;
    for (const t of sel(d.tramos)) s += `<g class="kit-aparece">${linea(g.X(t.de[0]), g.Y(t.de[1]), g.X(t.a[0]), g.Y(t.a[1]), { color: COL(t.color), g: t.grueso ? 3.5 : 2, disc: t.discontinua })}</g>`;
    for (const a of sel(d.arcos)) s += `<g class="kit-aparece">${camino(semiPts(g, a), { color: COL(a.color), g: a.grueso === false ? 2 : 3, disc: a.discontinua })}</g>`;
    for (const a of sel(d.aristas)) s += `<g class="kit-aparece">${aristaSVG(g, mapa, Object.assign({}, a, { _pos: pos.aristas.get(a) }), d)}</g>`;
    for (const f of sel(d.flechas)) s += `<g class="kit-aparece">${T.flecha(g.X(f.de[0]), g.Y(f.de[1]), g.X(f.a[0]), g.Y(f.a[1]), { color: COL(f.color), grosor: 2 })}</g>`;
    for (const c of sel(d.cotas)) s += `<g class="kit-aparece">${cotaSVG(g, Object.assign({}, c, { _pos: pos.cotas.get(c) }))}</g>`;
    for (const nd of sel(d.nodos)) s += `<g class="kit-aparece">${nodoSVG(g, Object.assign({}, nd, { _pos: pos.nodos.get(nd) }))}</g>`;
    if (d.hormiga) s += hormiga(g.X(d.hormiga[0]), g.Y(d.hormiga[1]));
    for (const t of sel(d.textos)) s += `<g class="kit-aparece">${T.rotulo(g.X(t.x), g.Y(t.y) + 5, t.t, { color: COL(t.color), peso: t.peso || 700, ancla: t.ancla || 'middle' })}</g>`;
    if (d.pie) s += T.rotulo(W / 2, g.base + PAD / 2 + 18, d.pie, { ancla: 'middle', peso: 700 });
    return T.svg(W, g.alto, s, { alt: alt(d) });
  }

  const OBJ = { reja: 'Reja de una ventana', hoja: 'Dibujo hecho con plumón en una hoja', alambre: 'Estructura de alambre', mural: 'Tarjetas en el periódico mural', huerta: 'Huerta con su cerco', adorno: 'Adorno de alambre sobre un listón' };
  function alt(d) {
    const partes = [];
    const nom = id => { const x = (d.nodos || []).find(z => z.id === id); return x ? (x.etq || id) : id; };
    const nds = (d.nodos || []).filter(x => x.etq || x.num !== undefined).map(x => `${x.etq || ''}${x.num !== undefined ? ` (${x.num} líneas)` : ''}`.trim());
    if (nds.length) partes.push(`vértices ${nds.join(', ')}`);
    if ((d.aristas || []).length) partes.push(`${d.aristas.length} tramos (${d.aristas.map(a => `${nom(a.de)}${nom(a.a)}${a.largo ? ' ' + a.largo : ''}${a.rep ? ' repetido' : ''}`).join(', ')})`);
    if ((d.regiones || []).length) {
      const med = r => { const xs = r.puntos.map(p => p[0]), ys = r.puntos.map(p => p[1]); return `${+(Math.max(...xs) - Math.min(...xs)).toFixed(2)} × ${+(Math.max(...ys) - Math.min(...ys)).toFixed(2)}`; };
      partes.push(`${d.regiones.length === 1 ? 'una pieza' : `${d.regiones.length} piezas`} (${d.regiones.map(med).join('; ')}, en unidades del problema)`);
    }
    if ((d.arcos || []).length) partes.push(`${d.arcos.length} semicircunferencias`);
    if ((d.cotas || []).length) partes.push(`medidas ${d.cotas.map(c => c.t).filter(Boolean).join(', ')}`);
    if ((d.textos || []).length) partes.push(`rótulos ${d.textos.map(t => t.t).join(', ')}`);
    return `${OBJ[d.objeto] || 'Figura a escala'}: ${partes.join('; ') || 'sin trazos'}${d.pie ? `. ${d.pie}` : ''}.`;
  }

  return { id: 'rm-trazos', dibujar, alt, geometria, PAPELES, constantes: { W, PAD } };
});
