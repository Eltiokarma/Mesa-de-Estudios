/*
 * Pieza «fis-iman» (física, docs/teoria.md): los objetos de la unidad «Campo y fuerza magnética» (fisica.magnetismo),
 * rehecha en la etapa 17 (docs/etapa17/propuesta-fisica.md §2). Dibujos de prueba (data-prueba): Gerson decide después
 * cuáles reemplaza.
 *
 * Una sola escena, la «mesa»: un plano en centímetros (datos.vista = { x0, x1, y0, y1 }) que se encaja en el lienzo con
 * una sola escala (los círculos son círculos). Sobre la mesa se ponen, en este orden de dibujo:
 *   zonas      [{ x0, x1, y0, y1, sentido: 'entra'|'sale'|'derecha'|'izquierda'|'arriba'|'abajo', paso?, borde?, huecos? }]  región con
 *              campo uniforme: × si entra en la pantalla, puntos si sale, flechitas si va en el plano (turquesa)
 *   rects      [{ x, y, w, h, relleno?, op?, punteada?, color?, grosor? }]   (x, y: el centro)
 *   contornos  [{ puntos: [[x, y]…], cerrar?, relleno?, op?, color?, grosor?, punteada? }]
 *   bobinas    [{ x, y, largo, alto, vueltas }]   un carrete visto de costado, con sus vueltas de alambre
 *   lineas     [{ puntos, color?, grosor?, punteada?, op?, puntas?: [fracción del camino…] }]   líneas de campo, haces
 *   circulos   [{ c: [x, y], r, color?, grosor?, punteada?, relleno?, op?, puntas?: [{ ang, giro: 1|-1 }] }]
 *   imanes     [{ x, y, largo, alto, norte: 'der'|'izq', marcas?: true|'?'|false }]   imán de barra con «norte» y «sur»
 *   cables     [{ x, y, sale: true|false, r? }]   cable visto de punta: ⊙ si la corriente sale, ⊗ si entra
 *   brujulas   [{ x, y, ang, r? }]   la punta marcada (turquesa) apunta a ang grados (0 a la derecha, 90 arriba)
 *   puntos     [{ x, y, r?, color?, signo?: '+'|'−', hueco? }]   una carga o un sensor
 *   pilas      [{ x, y, mas? }]  (mas: 'der' pone el «+» a la derecha; si no, a la izquierda)
 *   flechas    [{ de: [x, y], ang, largo (cm) | px, color?, grosor?, punteada?, texto?, dx?, dy?, ancla? }]
 *   cotas      [{ de, a, texto, lado?: 1|-1 }]   una medida con sus topes y su rótulo
 *   textos     [{ x, y, t, ancla?, color?, peso?, tam? }]
 * Para «Mira», datos = { pasos: [datos…] } con estado = { paso }.
 *
 * Colores (los de la unidad): el campo B turquesa (c-i), la velocidad v naranja (c-o), la fuerza F carmín (c-h); los
 * objetos, la corriente y lo demás en tinta (currentColor). Solo var(--c-*) y currentColor. Ancho 320, alto fijo 230.
 *
 * Afirmación de la figura: todo está en su lugar a escala de la vista (un centímetro mide lo mismo en x y en y); una
 * flecha con `largo` en cm mide eso a escala; la punta marcada de la brújula apunta al ángulo que le dan. La pieza no
 * calcula física: dibuja lo que le dan (los números y los sentidos los pone la teoría con el motor, regla 1).
 *
 * Rótulos: un solo <text> por rótulo, con halo; «_{…}» baja a subíndice; «B⃗» lleva su flechita trazada encima. Cada
 * rótulo anota su caja y cada objeto su forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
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

  // ---- Elementos ----
  function zona(ctx, g, z) {
    const x0 = g.X(z.x0), x1 = g.X(z.x1), y0 = g.Y(z.y1), y1 = g.Y(z.y0), paso = (z.paso || 1.5) * g.k, col = 'var(--c-i)';
    let s = '<g data-prueba="zona-de-campo">' + (z.borde === false ? '' : `<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" rx="4" fill="${col}" fill-opacity="0.07" stroke="${col}" stroke-width="1" stroke-dasharray="4 4"/>`);
    const nx = Math.max(1, Math.floor((x1 - x0) / paso)), ny = Math.max(1, Math.floor((y1 - y0) / paso));
    const px = (x1 - x0) / nx, py = (y1 - y0) / ny;
    const ANG = { derecha: 0, arriba: -90, izquierda: 180, abajo: 90 };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const cx = x0 + px * (i + 0.5), cy = y0 + py * (j + 0.5);
      // huecos: [[x, y]…] en cm, marcas que no se dibujan para dejar sitio a un rótulo o a un objeto.
      if ((z.huecos || []).some(([hx, hy]) => Math.abs(g.X(hx) - cx) < 0.3 * px && Math.abs(g.Y(hy) - cy) < 0.3 * py)) continue;
      if (z.sentido === 'entra') s += `<path d="M${n(cx - 3)} ${n(cy - 3)}L${n(cx + 3)} ${n(cy + 3)}M${n(cx - 3)} ${n(cy + 3)}L${n(cx + 3)} ${n(cy - 3)}" stroke="${col}" stroke-width="1.5" stroke-linecap="round" data-campo="entra"/>`;
      else if (z.sentido === 'sale') s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="2.2" fill="${col}" data-campo="sale"/>`;
      else {
        const a = (ANG[z.sentido] || 0) * RAD, L = 7;
        s += `<line x1="${n(cx - L * Math.cos(a))}" y1="${n(cy - L * Math.sin(a))}" x2="${n(cx + (L - 4) * Math.cos(a))}" y2="${n(cy + (L - 4) * Math.sin(a))}" stroke="${col}" stroke-width="1.5" stroke-linecap="round" data-campo="${esc(z.sentido)}"/>` + punta(cx + L * Math.cos(a), cy + L * Math.sin(a), a, col, 6);
      }
    }
    marca(ctx, x0, y0, x1, y1);
    return s + '</g>';
  }
  function rect(ctx, g, r) {
    const w = r.w * g.k, h = r.h * g.k, x = g.X(r.x) - w / 2, y = g.Y(r.y) - h / 2, col = trazo(r.color);
    marca(ctx, x, y, x + w, y + h);
    return `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r.rx === undefined ? 3 : r.rx}" fill="${r.relleno ? (r.relleno === 'card' ? 'var(--card)' : trazo(r.relleno)) : 'none'}"${r.op !== undefined ? ` fill-opacity="${r.op}"` : ''} stroke="${col}" stroke-width="${r.grosor === undefined ? 2 : r.grosor}"${r.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  }
  function contorno(ctx, g, c) {
    const pts = c.puntos.map(p => [g.X(p[0]), g.Y(p[1])]);
    marca(ctx, Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1])));
    return `<path d="${camino(pts, c.cerrar)}" fill="${c.relleno ? (c.relleno === 'card' ? 'var(--card)' : trazo(c.relleno)) : 'none'}"${c.op !== undefined ? ` fill-opacity="${c.op}"` : ''} stroke="${trazo(c.color)}" stroke-width="${c.grosor === undefined ? 2 : c.grosor}" stroke-linejoin="round" stroke-linecap="round"${c.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  }
  // Un carrete visto de costado: el tubo, sus dos topes y las vueltas del alambre, repartidas a lo largo.
  function bobina(ctx, g, b) {
    const L = b.largo * g.k, H = b.alto * g.k, cx = g.X(b.x), cy = g.Y(b.y), x0 = cx - L / 2, x1 = cx + L / 2, y0 = cy - H / 2, y1 = cy + H / 2;
    const N = Math.max(2, Math.round(b.vueltas)), paso = L / N;
    let s = `<g data-prueba="carrete" data-vueltas="${N}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(L)}" height="${n(H)}" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1"/>`;
    for (let i = 0; i < N; i++) {
      const xa = x0 + paso * (i + 0.15), xb = x0 + paso * (i + 0.85);
      s += `<line x1="${n(xa)}" y1="${n(y1)}" x2="${n(xb)}" y2="${n(y0)}" stroke="currentColor" stroke-width="${paso < 5 ? 1.2 : 1.8}" stroke-linecap="round"/>`;
    }
    for (const x of [x0 - 4, x1]) s += `<rect x="${n(x)}" y="${n(y0 - 5)}" width="4" height="${n(H + 10)}" rx="1.5" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1"/>`;
    marca(ctx, x0 - 4, y0 - 5, x1 + 4, y1 + 5);
    return s + '</g>';
  }
  function linea(ctx, g, l) {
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
  }
  function circulo(ctx, g, c) {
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
  }
  function iman(ctx, g, m) {
    const L = m.largo * g.k, H = (m.alto || 1.6) * g.k, cx = g.X(m.x), cy = g.Y(m.y), x0 = cx - L / 2, y0 = cy - H / 2;
    const nDer = m.norte !== 'izq', xN = nDer ? cx : x0;
    let s = `<g data-prueba="iman-de-barra" data-norte="${nDer ? 'der' : 'izq'}"><rect x="${n(x0)}" y="${n(y0)}" width="${n(L)}" height="${n(H)}" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<rect x="${n(xN)}" y="${n(y0)}" width="${n(L / 2)}" height="${n(H)}" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="2"/></g>`;
    marca(ctx, x0, y0, x0 + L, y0 + H);
    if (m.marcas !== false) {
      const tN = m.marcas === '?' ? '?' : 'norte', tS = m.marcas === '?' ? '?' : 'sur';
      const cN = nDer ? cx + L / 4 : cx - L / 4, cS = nDer ? cx - L / 4 : cx + L / 4;
      if (L / 2 >= 44 && H >= 16) {
        s += txt(ctx, cN, cy + 4.5, tN, { ancla: 'middle', tam: 12, sinHalo: true }) + txt(ctx, cS, cy + 4.5, tS, { ancla: 'middle', tam: 12, sinHalo: true });
      } else if (H >= 14 && [10, 9].some(t => T.ancho(tN, t, 600) <= L / 2 - 6)) {
        // Pedazo mediano (un imán partido en dos, dibujado de cerca): cada rótulo dentro de su mitad, más chico. Arriba y
        // abajo no se sabía si nombraban la mitad o el pedazo entero (lector en frío, 10 dic).
        const tam = T.ancho(tN, 10, 600) <= L / 2 - 6 ? 10 : 9;
        s += txt(ctx, cN, cy + tam * 0.36, tN, { ancla: 'middle', tam, sinHalo: true }) + txt(ctx, cS, cy + tam * 0.36, tS, { ancla: 'middle', tam, sinHalo: true });
      } else {
        // Pedazo angosto: «norte» arriba de su mitad y «sur» debajo de la suya, para que no se pisen.
        s += txt(ctx, cN, y0 - 5, tN, { ancla: 'middle', tam: 12 }) + txt(ctx, cS, y0 + H + 14, tS, { ancla: 'middle', tam: 12 });
      }
    }
    return s;
  }
  function cable(ctx, g, c) {
    const cx = g.X(c.x), cy = g.Y(c.y), r = c.r || 9;
    let s = `<g data-prueba="cable-de-punta" data-sale="${c.sale ? 1 : 0}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="var(--card)" stroke="currentColor" stroke-width="2.2"/>`;
    if (c.sale) s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.33)}" fill="currentColor"/>`;
    else if (c.sale === false) { const k = r * 0.55; s += `<path d="M${n(cx - k)} ${n(cy - k)}L${n(cx + k)} ${n(cy + k)}M${n(cx - k)} ${n(cy + k)}L${n(cx + k)} ${n(cy - k)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`; }
    marca(ctx, cx - r, cy - r, cx + r, cy + r);
    return s + '</g>';
  }
  function brujula(ctx, g, b) {
    const cx = g.X(b.x), cy = g.Y(b.y), r = b.r || 13, a = -b.ang * RAD, L = r - 3, A = 4;
    const p = (dx, dy) => `${n(cx + dx * Math.cos(a) - dy * Math.sin(a))} ${n(cy + dx * Math.sin(a) + dy * Math.cos(a))}`;
    marca(ctx, cx - r, cy - r, cx + r, cy + r);
    return `<g data-prueba="brujula" data-ang="${n(b.ang)}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M${p(L, 0)}L${p(0, A)}L${p(0, -A)}Z" fill="var(--c-i)" stroke="var(--c-i)" stroke-width="1" stroke-linejoin="round"/>`
      + `<path d="M${p(-L, 0)}L${p(0, A)}L${p(0, -A)}Z" fill="var(--card)" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<circle cx="${n(cx)}" cy="${n(cy)}" r="1.6" fill="currentColor"/></g>`;
  }
  function punto(ctx, g, p) {
    const cx = g.X(p.x), cy = g.Y(p.y), r = p.r || 7, col = trazo(p.color);
    let s = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${p.hueco ? 'var(--card)' : col}"${p.hueco || p.signo ? '' : ''} fill-opacity="${p.hueco ? 1 : p.signo ? 0.18 : 1}" stroke="${col}" stroke-width="1.8"/>`;
    if (p.signo) {
      s += `<line x1="${n(cx - r * 0.5)}" y1="${n(cy)}" x2="${n(cx + r * 0.5)}" y2="${n(cy)}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
      if (p.signo === '+') s += `<line x1="${n(cx)}" y1="${n(cy - r * 0.5)}" x2="${n(cx)}" y2="${n(cy + r * 0.5)}" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    marca(ctx, cx - r, cy - r, cx + r, cy + r);
    return `<g data-prueba="carga">${s}</g>`;
  }
  function pila(ctx, g, p) {
    const cx = g.X(p.x), cy = g.Y(p.y), w = 34, h = 18, der = p.mas === 'der';
    // El «+» (y su borne) a la izquierda; con mas: 'der', la misma pila reflejada: el «+» a la derecha.
    marca(ctx, cx - w / 2 - (der ? 0 : 3), cy - h / 2, cx + w / 2 + (der ? 3 : 0), cy + h / 2);
    return `<g data-prueba="pila"${der ? ` transform="translate(${n(2 * cx)}, 0) scale(-1, 1)"` : ''}><rect x="${n(cx - w / 2)}" y="${n(cy - h / 2)}" width="${w}" height="${h}" rx="3" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>`
      + `<rect x="${n(cx - w / 2 - 3)}" y="${n(cy - 4)}" width="3" height="8" fill="currentColor"/>`
      + `<path d="M${n(cx - 11)} ${n(cy)}h6M${n(cx - 8)} ${n(cy - 3)}v6M${n(cx + 6)} ${n(cy)}h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></g>`;
  }
  function flecha(ctx, g, f) {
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
  }
  function cota(ctx, g, c) {
    const x1 = g.X(c.de[0]), y1 = g.Y(c.de[1]), x2 = g.X(c.a[0]), y2 = g.Y(c.a[1]), L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux, t = 4, lado = c.lado === -1 ? -1 : 1;
    let s = `<g data-prueba="cota" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`
      + `<line x1="${n(x1 - px * t)}" y1="${n(y1 - py * t)}" x2="${n(x1 + px * t)}" y2="${n(y1 + py * t)}"/><line x1="${n(x2 - px * t)}" y1="${n(y2 - py * t)}" x2="${n(x2 + px * t)}" y2="${n(y2 + py * t)}"/></g>`;
    marca(ctx, x1, y1, x2, y2);
    if (c.texto) {
      // El rótulo va al costado de la medida, centrado en ella: lado 1, arriba (o a la derecha si la medida es vertical).
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vertical = Math.abs(ux) < 0.35;
      if (vertical) s += txt(ctx, mx + lado * 8, my + 4.5, c.texto, { ancla: lado > 0 ? 'start' : 'end', tam: 12 });
      else s += txt(ctx, mx, my + (lado > 0 ? -8 : 17), c.texto, { ancla: 'middle', tam: 12 });
    }
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] }, g = geometria(d);
    let s = '';
    for (const z of d.zonas || []) s += zona(ctx, g, z);
    for (const r of d.rects || []) s += rect(ctx, g, r);
    for (const c of d.contornos || []) s += contorno(ctx, g, c);
    for (const b of d.bobinas || []) s += bobina(ctx, g, b);
    for (const l of d.lineas || []) s += linea(ctx, g, l);
    for (const c of d.circulos || []) s += circulo(ctx, g, c);
    for (const m of d.imanes || []) s += iman(ctx, g, m);
    for (const c of d.cables || []) s += cable(ctx, g, c);
    for (const b of d.brujulas || []) s += brujula(ctx, g, b);
    for (const p of d.puntos || []) s += punto(ctx, g, p);
    for (const p of d.pilas || []) s += pila(ctx, g, p);
    for (const f of d.flechas || []) s += flecha(ctx, g, f);
    for (const c of d.cotas || []) s += cota(ctx, g, c);
    for (const t of d.textos || []) s += txt(ctx, g.X(t.x), g.Y(t.y) + 4.5, t.t, { ancla: t.ancla || 'middle', color: t.color, peso: t.peso || 400, tam: t.tam || 12 });
    return { s: `<g data-prueba="fis-iman">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(d, e) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d, e) {
    d = elegido(d || {}, e) || {};
    if (d.alt) return d.alt;
    const hay = [];
    if ((d.imanes || []).length) hay.push(d.imanes.length > 1 ? `${d.imanes.length} imanes de barra` : 'un imán de barra con sus mitades norte y sur');
    if ((d.bobinas || []).length) hay.push('un carrete de alambre visto de costado');
    if ((d.cables || []).length) hay.push(d.cables.length > 1 ? `${d.cables.length} cables vistos de punta` : 'un cable visto de punta');
    if ((d.brujulas || []).length) hay.push(d.brujulas.length > 1 ? `${d.brujulas.length} brújulas` : 'una brújula');
    if ((d.zonas || []).length) hay.push(`una zona con campo magnético que ${({ entra: 'entra en la pantalla', sale: 'sale de la pantalla' })[d.zonas[0].sentido] || `apunta hacia ${d.zonas[0].sentido}`}`);
    if ((d.puntos || []).length) hay.push('una carga');
    if ((d.flechas || []).length) hay.push('flechas de campo, velocidad o fuerza');
    return `Figura de magnetismo: ${hay.length ? hay.join(', ') : 'una mesa vista desde arriba'}.`;
  }

  return { id: 'fis-iman', dibujar, alt, cajas, geometria, constantes: { W, ALTO, MARGEN } };
});
