/*
 * Pieza «fis-optica» (física, docs/teoria.md): los objetos de la unidad «Óptica geométrica» (fisica.optica-geometrica),
 * rehecha en la etapa 19 (docs/etapa19/propuesta-fisica.optica-geometrica.md §2). Dibujos de prueba (data-prueba):
 * Gerson decide después cuáles reemplaza.
 *
 * Una sola escena, la «mesa»: un plano en centímetros (datos.vista = { x0, x1, y0, y1 }) que se encaja en el lienzo con
 * una sola escala (los ángulos se ven como son). Sobre la mesa se ponen, en este orden de dibujo:
 *   medios     [{ x0, x1, y0, y1, op?, texto?, tx?, ty? }]   un medio transparente (agua, vidrio): gris claro, con su nombre
 *   rects      [{ x, y, w, h, relleno?, op?, punteada?, color?, grosor? }]   (x, y: el centro)
 *   contornos  [{ puntos: [[x, y]…], cerrar?, relleno?, op?, color?, grosor?, punteada? }]
 *   espejos    [{ x, y, alto, tipo: 'plano'|'concavo'|'convexo', mira: 'izq'|'der', curva? }]   espejo de canto; el rayado
 *              va por detrás (el lado que no refleja); curva: cuánto se hunde el centro, en cm
 *   lentes     [{ x, y, alto, tipo: 'convergente'|'divergente', grosor?, tapa?: 'arriba' }]   lente de canto
 *   lineas     [{ puntos, color?, grosor?, punteada?, op?, puntas?: [fracción del camino…] }]   rayos y la normal
 *   arcos      [{ c: [x, y], r (px), de, a (grados, 0 a la derecha, 90 arriba), color?, texto?, rt? (px), en? (grados), ancla? }]
 *              un ángulo; el rótulo va en la bisectriz, o en la dirección en si el ángulo es chico
 *   circulos   [{ c: [x, y], r, color?, grosor?, punteada?, relleno?, op? }]
 *   lasers     [{ x, y, ang }]   puntero láser: (x, y) es la boca y el cuerpo queda detrás, opuesto a ang
 *   linternas  [{ x, y, ang }]   linterna: (x, y) es la boca
 *   velas      [{ x, y, alto (cm; negativo, invertida), imagen?: true, real?: true, tenue? }]   vela de pie sobre (x, y); la
 *              imagen virtual va punteada y la real, con trazo continuo y sin relleno; tenue: con menos brillo
 *   ojos       [{ x, y, ang }]   un ojo que mira hacia ang
 *   personas   [{ x, y, alto, mira: 'izq'|'der' }]   una persona de pie sobre (x, y)
 *   puntos     [{ x, y, r?, color?, hueco? }]
 *   flechas    [{ de: [x, y], ang, largo (cm) | px, color?, grosor?, punteada?, texto?, dx?, dy?, ancla? }]
 *   cotas      [{ de, a, texto, lado?: 1|-1, color?, ancla?: 'end'|'start' }]   una medida con sus topes y su rótulo
 *              (centrado, o apoyado en el extremo derecho o izquierdo)
 *   textos     [{ x, y, t, ancla?, color?, peso?, tam? }]
 * Para «Mira», datos = { pasos: [datos…] } con estado = { paso }.
 *
 * Colores (los de la unidad): el ángulo de incidencia y dₒ naranja (c-o), el de refracción y f turquesa (c-i), el
 * ángulo crítico carmín (c-h), dᵢ violeta (c-f); los objetos y los rayos en tinta (currentColor). Solo var(--c-*) y
 * currentColor. Ancho 320, alto fijo 230.
 *
 * Afirmación de la figura: todo está a escala de la vista (un centímetro mide lo mismo en x y en y), así que un rayo
 * dibujado con su ángulo forma ese ángulo en la pantalla. La pieza no calcula física: dibuja lo que le dan (los ángulos,
 * las imágenes y los rayos los calcula la teoría, regla 1).
 *
 * Rótulos: un solo <text> por rótulo, con halo; «_{…}» baja a subíndice. Cada rótulo anota su caja y cada objeto su
 * forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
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
  const W = 320, ALTO = 230, MARGEN = 6;
  const n = T.n, esc = T.esc;
  const RAD = Math.PI / 180;
  const VISTA = { x0: -10, x1: 10, y0: -7, y1: 7 };

  function geometria(d) {
    const v = (d && d.vista) || VISTA;
    const k = Math.min((W - 2 * MARGEN) / (v.x1 - v.x0), (ALTO - 2 * MARGEN) / (v.y1 - v.y0));
    const ox = (W - k * (v.x1 - v.x0)) / 2, oy = (ALTO - k * (v.y1 - v.y0)) / 2;
    return { k, X: x => ox + (x - v.x0) * k, Y: y => ALTO - oy - (y - v.y0) * k, Xi: px => v.x0 + (px - ox) / k, Yi: py => v.y0 + (ALTO - oy - py) / k };
  }

  // ---- Rótulos y cajas ----
  const VEC = '⃗';
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 13, peso = o.peso || 600, ancla = o.ancla || 'start';
    const crudo = String(s), conVec = crudo.includes(VEC);
    const plano = crudo.split(VEC).join('').replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    const xx = T.encajar(x, plano, ancla, { tam, peso, min: 5, max: W - 5 });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * (conVec ? 1.05 : 0.78), y1: y + (/_\{/.test(crudo) ? 5 : tam * 0.22), t: plano });
    const partes = [];
    let resto = crudo.split(VEC).join(''), m;
    while ((m = resto.match(/_\{([^}]*)\}/))) {
      partes.push(esc(resto.slice(0, m.index)));
      partes.push(`<tspan dy="4" font-size="${Math.round(tam * 0.72)}">${esc(m[1])}</tspan><tspan dy="-4">​</tspan>`);
      resto = resto.slice(m.index + m[0].length);
    }
    partes.push(esc(resto));
    const col = T.color(o.color);
    // Sin halo dentro de un relleno (las mitades del imán): sobre el gris, el halo claro se leía como letra con borde.
    // kit.css pone el halo a todo .kit-txt: el estilo en línea lo quita.
    const halo = o.sinHalo ? '' : ' stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
    let out = `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${col}"${halo} font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums${o.sinHalo ? ';stroke:none' : ''}">${partes.join('')}</text>`;
    if (conVec) {
      // La flechita va sobre la letra que lleva el signo de vector (la anterior a él).
      const antes = crudo.slice(0, crudo.indexOf(VEC)), letra = antes.slice(-1);
      const x1 = izq + T.ancho(antes.slice(0, -1), tam, peso) * 0.97, x2 = x1 + T.ancho(letra, tam, peso) * 0.97, yy = y - tam * 0.9;
      out += `<path d="M${n(x1)} ${n(yy)}H${n(x2 + 1)}M${n(x2 - 2.5)} ${n(yy - 2.5)}L${n(x2 + 1)} ${n(yy)}L${n(x2 - 2.5)} ${n(yy + 2.5)}" fill="none" stroke="${col}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return out;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const trazo = (c) => T.color(c);
  const camino = (pts, cerrar) => `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${cerrar ? 'Z' : ''}`;
  function punta(x, y, ang, col, tam = 7) {
    const ca = Math.cos(ang), sa = Math.sin(ang), A = tam * 0.5;
    const p = (dx, dy) => `${n(x + dx * ca - dy * sa)} ${n(y + dx * sa + dy * ca)}`;
    return `<path d="M${p(0, 0)}L${p(-tam, A)}L${p(-tam, -A)}Z" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round"/>`;
  }

  function rect(ctx, g, r) {
    const w = r.w * g.k, h = r.h * g.k, x = g.X(r.x) - w / 2, y = g.Y(r.y) - h / 2, col = trazo(r.color);
    marca(ctx, x, y, x + w, y + h);
    return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r.rx === undefined ? 3 : r.rx}" fill="${r.relleno ? (r.relleno === 'card' ? 'var(--card)' : trazo(r.relleno)) : 'none'}"${r.op !== undefined ? ` fill-opacity="${r.op}"` : ''} stroke="${col}" stroke-width="${r.grosor === undefined ? 2 : r.grosor}"${r.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  }  function contorno(ctx, g, c) {
    const pts = c.puntos.map(p => [g.X(p[0]), g.Y(p[1])]);
    marca(ctx, Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1])));
    return `<path d="${camino(pts, c.cerrar)}" fill="${c.relleno ? (c.relleno === 'card' ? 'var(--card)' : trazo(c.relleno)) : 'none'}"${c.op !== undefined ? ` fill-opacity="${c.op}"` : ''} stroke="${trazo(c.color)}" stroke-width="${c.grosor === undefined ? 2 : c.grosor}" stroke-linejoin="round" stroke-linecap="round"${c.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  }  function linea(ctx, g, l) {
    const pts = l.puntos.map(p => [g.X(p[0]), g.Y(p[1])]), col = trazo(l.color);
    let s = `<path d="${camino(pts)}" fill="none" stroke="${col}" stroke-width="${l.grosor || 1.5}" stroke-linecap="round" stroke-linejoin="round"${l.punteada ? ' stroke-dasharray="5 4"' : ''}${l.op !== undefined ? ` stroke-opacity="${l.op}"` : ''}/>`;
    if (l.puntas && pts.length > 1) {
      const largos = [0];
      for (let i = 1; i < pts.length; i++) largos.push(largos[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      for (const fr of l.puntas) {
        const meta = fr * largos[largos.length - 1];
        let i = 1; while (i < pts.length - 1 && largos[i] < meta) i++;
        const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), u = (meta - largos[i - 1]) / Math.max(1e-9, largos[i] - largos[i - 1]);
        s += punta(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, a, col, 6.5);
      }
    }
    for (const p of pts) marca(ctx, p[0], p[1], p[0], p[1]);
    return s;
  }  function circulo(ctx, g, c) {
    const cx = g.X(c.c[0]), cy = g.Y(c.c[1]), r = c.r * g.k, col = trazo(c.color);
    let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${c.relleno ? (c.relleno === 'card' ? 'var(--card)' : trazo(c.relleno)) : 'none'}"${c.op !== undefined ? ` fill-opacity="${c.op}"` : ''} stroke="${col}" stroke-width="${c.grosor || 1.5}"${c.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
    for (const p of c.puntas || []) {
      const a = p.ang * RAD, x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
      // giro 1: antihorario (en pantalla, la tangente apunta a ang + 90°)
      const t = -(p.ang + (p.giro < 0 ? -90 : 90)) * RAD;
      s += punta(x + 3.5 * Math.cos(t), y + 3.5 * Math.sin(t), t, col, 7);
    }
    marca(ctx, cx - r, cy - r, cx + r, cy + r);
    return s;
  }  function flecha(ctx, g, f) {
    const x1 = g.X(f.de[0]), y1 = g.Y(f.de[1]), a = -f.ang * RAD, L = f.px !== undefined ? f.px : f.largo * g.k;
    const x2 = x1 + L * Math.cos(a), y2 = y1 + L * Math.sin(a), col = trazo(f.color), gr = f.grosor || 2.6;
    const fx = x2 - Math.cos(a) * 8, fy = y2 - Math.sin(a) * 8;
    let s = `<g data-flecha="${esc(f.color || 'tinta')}" data-largo="${n(L)}"><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(fx)}" y2="${n(fy)}" stroke="${col}" stroke-width="${gr}" stroke-linecap="round"${f.punteada ? ' stroke-dasharray="5 4"' : ''}/>${punta(x2, y2, a, col, 10)}</g>`;
    marca(ctx, x1, y1, x2, y2);
    if (f.texto) {
      const c = Math.cos(a), sn = Math.sin(a);   // sn < 0: hacia arriba en pantalla
      const ancla = f.ancla || (c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle');
      const tx = x2 + (f.dx !== undefined ? f.dx : c * 7), ty = y2 + (f.dy !== undefined ? f.dy : sn < -0.35 ? -7 : sn > 0.35 ? 16 : 4.5);
      s += txt(ctx, tx, ty, f.texto, { ancla, color: f.color, tam: f.tam || 13 });
    }
    return s;
  }  function cota(ctx, g, c) {
    const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, t = 4, lado = c.lado === -1 ? -1 : 1;
    let s = `<g data-prueba="cota" stroke="${trazo(c.color)}" stroke-width="1.4" stroke-linecap="round"><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`
      + `<line x1="${n(x1 - px * t)}" y1="${n(y1 - py * t)}" x2="${n(x1 + px * t)}" y2="${n(y1 + py * t)}"/><line x1="${n(x2 - px * t)}" y1="${n(y2 - py * t)}" x2="${n(x2 + px * t)}" y2="${n(y2 + py * t)}"/></g>`;
    marca(ctx, x1, y1, x2, y2);
    if (c.texto) {
      // El rótulo va al costado de la medida, centrado en ella: lado 1, arriba (o a la derecha si la medida es vertical).
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vertical = Math.abs(ux) < 0.35;
      if (vertical) s += txt(ctx, mx + lado * 8, my + 4.5, c.texto, { ancla: lado > 0 ? 'start' : 'end', tam: 12, color: c.color });
      // ancla 'end' o 'start': el rótulo se apoya en el extremo derecho (o izquierdo) de la medida y no se centra, para
      // que una medida corta junto a un espejo no lo empuje encima de lo que hay al otro lado.
      else if (c.ancla === 'end' || c.ancla === 'start') s += txt(ctx, c.ancla === 'end' ? Math.max(x1, x2) - 4 : Math.min(x1, x2) + 4, my + (lado > 0 ? -8 : 17), c.texto, { ancla: c.ancla, tam: 12, color: c.color });
      else s += txt(ctx, mx, my + (lado > 0 ? -8 : 17), c.texto, { ancla: 'middle', tam: 12, color: c.color });
    }
    return s;
  }  // ---- Objetos de óptica ----
  function medio(ctx, g, m) {
    const x0 = g.X(m.x0), x1 = g.X(m.x1), y0 = g.Y(m.y1), y1 = g.Y(m.y0);
    let s = `<g data-prueba="medio"><rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="currentColor" fill-opacity="${m.op === undefined ? 0.09 : m.op}" stroke="none"/></g>`;
    marca(ctx, x0, y0, x1, y1);
    if (m.texto) s += txt(ctx, g.X(m.tx === undefined ? m.x1 : m.tx) - (m.tx === undefined ? 6 : 0), g.Y(m.ty === undefined ? m.y0 : m.ty) - (m.ty === undefined ? 6 : -4.5), m.texto, { ancla: m.tx === undefined ? 'end' : 'middle', tam: 12, peso: 400 });
    return s;
  }
  // Un espejo de canto: la cara que refleja, gruesa; el rayado, por detrás. Los curvos se dibujan como un arco cuyo centro
  // se hunde `curva` cm (cóncavo: hacia el lado que mira desde los bordes; convexo: al revés).
  function espejo(ctx, g, e) {
    const h = e.alto * g.k / 2, cx = g.X(e.x), cy = g.Y(e.y), atras = e.mira === 'der' ? -1 : 1;
    const hunde = e.tipo === 'plano' ? 0 : (e.curva === undefined ? 0.6 : e.curva) * g.k * (e.tipo === 'concavo' ? atras : -atras);
    const pts = [];
    for (let i = 0; i <= 16; i++) { const t = -1 + i / 8, y = cy + t * h; pts.push([cx + hunde * (1 - t * t), y]); }
    let s = `<g data-prueba="espejo" data-tipo="${esc(e.tipo || 'plano')}"><path d="${camino(pts)}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    for (let i = 1; i < 16; i += 2) { const [x, y] = pts[i]; s += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + atras * 6)}" y2="${n(y + 5)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.6"/>`; }
    marca(ctx, Math.min(cx, cx + hunde, cx + atras * 6), cy - h, Math.max(cx, cx + hunde, cx + atras * 6), cy + h + 5);
    return s + '</g>';
  }
  // Una lente de canto: dos arcos que se juntan en los bordes (convergente) o un centro angosto (divergente).
  function lente(ctx, g, l) {
    const h = l.alto * g.k / 2, cx = g.X(l.x), cy = g.Y(l.y), b = 3 + 9 * (l.grosor === undefined ? 0.6 : l.grosor);
    const N = 12, izq = [], der = [];
    for (let i = 0; i <= N; i++) {
      const t = -1 + 2 * i / N, y = cy + t * h, ab = l.tipo === 'divergente' ? 3 + b * t * t : 1.5 + b * (1 - t * t);
      izq.push([cx - ab, y]); der.push([cx + ab, y]);
    }
    const pts = [...izq, ...der.reverse()];
    let s = `<g data-prueba="lente" data-tipo="${esc(l.tipo || 'convergente')}"><path d="${camino(pts, true)}" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    if (l.tapa === 'arriba') s += `<rect data-prueba="cartulina" x="${n(cx - b - 5)}" y="${n(cy - h - 3)}" width="${n(2 * b + 10)}" height="${n(h + 3)}" rx="2" fill="currentColor" fill-opacity="0.55" stroke="currentColor" stroke-width="1.5"/>`;
    marca(ctx, cx - b - 5, cy - h - 3, cx + b + 5, cy + h);
    return s + '</g>';
  }
  function arco(ctx, g, a) {
    const cx = g.X(a.c[0]), cy = g.Y(a.c[1]), r = a.r || 26, col = trazo(a.color);
    const p = ang => [cx + r * Math.cos(ang * RAD), cy - r * Math.sin(ang * RAD)];
    const [x1, y1] = p(a.de), [x2, y2] = p(a.a), grande = Math.abs(a.a - a.de) > 180 ? 1 : 0, giro = a.a > a.de ? 0 : 1;
    let s = `<path data-prueba="angulo" d="M${n(x1)} ${n(y1)}A${n(r)} ${n(r)} 0 ${grande} ${giro} ${n(x2)} ${n(y2)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
    marca(ctx, Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2));
    if (a.texto) {
      const m = a.en === undefined ? (a.de + a.a) / 2 : a.en, rt = a.rt || r + 14, tx = cx + rt * Math.cos(m * RAD), ty = cy - rt * Math.sin(m * RAD);
      const c = Math.cos(m * RAD);
      s += txt(ctx, tx, ty + 4.5, a.texto, { ancla: a.ancla || (c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle'), color: a.color, tam: a.tam || 13 });
    }
    return s;
  }
  // Puntero láser y linterna: el cuerpo queda detrás de la boca (x, y), en la dirección contraria a la que alumbran.
  function cuerpo(ctx, g, o, largo, ancho, tipo) {
    const cx = g.X(o.x), cy = g.Y(o.y), a = -o.ang * RAD, ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    const forma = tipo === 'linterna'
      ? [P(0, -ancho * 0.75), P(-largo * 0.3, -ancho * 0.75), P(-largo * 0.42, -ancho * 0.42), P(-largo, -ancho * 0.42), P(-largo, ancho * 0.42), P(-largo * 0.42, ancho * 0.42), P(-largo * 0.3, ancho * 0.75), P(0, ancho * 0.75)]
      : [P(0, -ancho * 0.3), P(-4, -ancho * 0.5), P(-largo, -ancho * 0.5), P(-largo, ancho * 0.5), P(-4, ancho * 0.5), P(0, ancho * 0.3)];
    const boton = tipo === 'linterna' ? '' : `<circle cx="${n(P(-largo * 0.55, 0)[0])}" cy="${n(P(-largo * 0.55, 0)[1])}" r="2" fill="var(--card)"/>`;
    for (const p of forma) marca(ctx, p[0], p[1], p[0], p[1]);
    return `<g data-prueba="${tipo}" data-ang="${n(o.ang)}"><path d="${camino(forma, true)}" fill="currentColor" fill-opacity="${tipo === 'linterna' ? 0.35 : 0.8}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>${boton}</g>`;
  }
  // Vela de pie sobre (x, y): cuerpo, mecha y llama. Con alto negativo, la vela va invertida. Una imagen (imagen: true)
  // va sin relleno: la real (real: true), con trazo continuo, porque la luz sí pasa por ella; la virtual, punteada, como
  // las prolongaciones de los rayos (lector en frío, 23 dic: la real punteada parecía virtual).
  function vela(ctx, g, v) {
    const cx = g.X(v.x), y0 = g.Y(v.y), H = v.alto * g.k, s = Math.sign(H) || 1, A = Math.abs(H);
    const w = Math.max(5, Math.min(12, A * 0.24)), cuerpoH = A * 0.7, yTop = y0 - s * cuerpoH, llama = A * 0.3;
    const yL = yTop - s * llama;
    const im = v.imagen, real = im && v.real, sty = im && !real ? ' stroke-dasharray="3 2.5"' : '';
    let out = `<g data-prueba="vela" data-alto="${n(v.alto)}"${im ? ` data-imagen="${real ? 'real' : 'virtual'}"` : ''}${v.tenue ? ' opacity="0.45"' : ''}>`
      + `<rect x="${n(cx - w / 2)}" y="${n(Math.min(y0, yTop))}" width="${n(w)}" height="${n(cuerpoH)}" rx="1.5" fill="${im ? 'none' : 'var(--card)'}" stroke="currentColor" stroke-width="1.8"${sty}/>`
      + `<path d="M${n(cx)} ${n(yTop)}L${n(cx)} ${n(yTop - s * llama * 0.25)}" stroke="currentColor" stroke-width="1.4"/>`
      + `<path d="M${n(cx)} ${n(yL)}C${n(cx + w * 0.55)} ${n(yL + s * llama * 0.45)} ${n(cx + w * 0.4)} ${n(yTop - s * llama * 0.15)} ${n(cx)} ${n(yTop - s * llama * 0.2)}C${n(cx - w * 0.4)} ${n(yTop - s * llama * 0.15)} ${n(cx - w * 0.55)} ${n(yL + s * llama * 0.45)} ${n(cx)} ${n(yL)}Z" fill="${im ? (real ? 'currentColor' : 'none') : 'currentColor'}" fill-opacity="${real ? 0.25 : 0.55}" stroke="currentColor" stroke-width="1.4"${sty}/></g>`;
    marca(ctx, cx - w / 2 - 1, Math.min(y0, yL), cx + w / 2 + 1, Math.max(y0, yL));
    return out;
  }
  function ojo(ctx, g, o) {
    const cx = g.X(o.x), cy = g.Y(o.y), a = -o.ang * RAD, ca = Math.cos(a), sa = Math.sin(a), L = 11, A = 6;
    const P = (u, v) => `${n(cx + u * ca - v * sa)} ${n(cy + u * sa + v * ca)}`;
    marca(ctx, cx - L, cy - L, cx + L, cy + L);
    return `<g data-prueba="ojo" data-ang="${n(o.ang)}"><path d="M${P(-L, 0)}Q${P(0, -A * 1.6)} ${P(L * 0.55, 0)}Q${P(0, A * 1.6)} ${P(-L, 0)}Z" fill="var(--card)" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`
      + `<circle cx="${n(cx + 1 * ca)}" cy="${n(cy + 1 * sa)}" r="3" fill="currentColor"/></g>`;
  }
  // Persona de pie sobre (x, y), de perfil, mirando hacia `mira`. El ojo queda al 93 % de la altura.
  function persona(ctx, g, p) {
    const cx = g.X(p.x), y0 = g.Y(p.y), H = p.alto * g.k, s = p.mira === 'izq' ? -1 : 1;
    const cab = H * 0.065, yC = y0 - H + cab, yH = y0 - H * 0.8, yCad = y0 - H * 0.47, ancho = H * 0.09;
    let out = `<g data-prueba="persona" data-alto="${n(p.alto)}">`
      + `<circle cx="${n(cx)}" cy="${n(yC)}" r="${n(cab)}" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/>`
      + `<path d="M${n(cx - ancho)} ${n(yH)}L${n(cx + ancho)} ${n(yH)}L${n(cx + ancho * 0.8)} ${n(yCad)}L${n(cx - ancho * 0.8)} ${n(yCad)}Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`
      + `<path d="M${n(cx - ancho * 0.5)} ${n(yCad)}L${n(cx - ancho * 0.6)} ${n(y0)}M${n(cx + ancho * 0.5)} ${n(yCad)}L${n(cx + ancho * 0.6)} ${n(y0)}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`
      + `<circle cx="${n(cx + s * cab * 0.45)}" cy="${n(y0 - H * 0.93)}" r="1.4" fill="currentColor"/></g>`;
    marca(ctx, cx - ancho - 1, y0 - H, cx + ancho + 1, y0);
    return out;
  }
  function punto(ctx, g, p) {
    const cx = g.X(p.x), cy = g.Y(p.y), r = p.r || 4, col = trazo(p.color);
    marca(ctx, cx - r, cy - r, cx + r, cy + r);
    return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${p.hueco ? 'var(--card)' : col}" stroke="${col}" stroke-width="1.6"/>`;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] }, g = geometria(d);
    let s = '';
    for (const m of d.medios || []) s += medio(ctx, g, m);
    for (const r of d.rects || []) s += rect(ctx, g, r);
    for (const c of d.contornos || []) s += contorno(ctx, g, c);
    for (const x of d.espejos || []) s += espejo(ctx, g, x);
    for (const x of d.lentes || []) s += lente(ctx, g, x);
    for (const l of d.lineas || []) s += linea(ctx, g, l);
    for (const c of d.circulos || []) s += circulo(ctx, g, c);
    for (const x of d.lasers || []) s += cuerpo(ctx, g, x, 46, 11, 'laser');
    for (const x of d.linternas || []) s += cuerpo(ctx, g, x, 40, 16, 'linterna');
    for (const x of d.velas || []) s += vela(ctx, g, x);
    for (const x of d.ojos || []) s += ojo(ctx, g, x);
    for (const x of d.personas || []) s += persona(ctx, g, x);
    for (const p of d.puntos || []) s += punto(ctx, g, p);
    for (const a of d.arcos || []) s += arco(ctx, g, a);
    for (const f of d.flechas || []) s += flecha(ctx, g, f);
    for (const c of d.cotas || []) s += cota(ctx, g, c);
    for (const t of d.textos || []) s += txt(ctx, g.X(t.x), g.Y(t.y) + 4.5, t.t, { ancla: t.ancla || 'middle', color: t.color, peso: t.peso || 400, tam: t.tam || 12 });
    return { s: `<g data-prueba="fis-optica">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(d, e) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d, e) {
    d = elegido(d || {}, e) || {};
    if (d.alt) return d.alt;
    const hay = [];
    if ((d.medios || []).length) hay.push('un medio transparente');
    if ((d.lasers || []).length) hay.push('un puntero láser');
    if ((d.linternas || []).length) hay.push('una linterna');
    if ((d.velas || []).length) hay.push('una vela');
    if ((d.espejos || []).length) hay.push('un espejo');
    if ((d.lentes || []).length) hay.push('una lente');
    if ((d.lineas || []).length) hay.push('rayos de luz');
    return `Figura de óptica: ${hay.length ? hay.join(', ') : 'una mesa vacía'}.`;
  }

  return { id: 'fis-optica', dibujar, alt, cajas, geometria, constantes: { W, ALTO, MARGEN } };
});
