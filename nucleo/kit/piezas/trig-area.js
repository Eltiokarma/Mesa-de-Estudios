/*
 * Pieza «trig-area» (22 dic 2026, Etapa 18): objetos de la vida real para «Áreas y líneas notables con trigonometría»
 * (contenido/teoria/trigonometria/areas-y-lineas-notables.js). Dibujos de prueba (data-prueba): Gerson decide después
 * cuáles reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: el triángulo (o el cuadrilátero) es el objeto. La base de la laptop, el cordel entre las
 * estacas, el borde de la plaza, el cerco de la chacra y las varillas de la cometa son los lados y las diagonales que
 * miden las fórmulas.
 *
 * Fidelidad: dibuja sobre la figura de trig-plano (una sola escala para x e y; los ángulos con su valor real). El objeto
 * va detrás, en las mismas coordenadas del problema; los rótulos, los arcos y los segmentos los pone trig-plano.
 *
 * datos = { ...los de trig-plano, objeto }   (objeto: uno o una lista)   (ventana, segmentos, arcos, circulos, puntos, rotulos, alt…)
 * objeto, en coordenadas del problema:
 *   { tipo: 'laptop', A: [x, y], C: [x, y], B: [x, y] }   bisagra A, borde de la base C, punta de la pantalla B; la
 *        mesa va por debajo de la base, de borde a borde
 *   { tipo: 'terreno', vertices: [[x, y], …] }           pasto, una estaca en cada vértice y el cordel
 *   { tipo: 'chacra', vertices: [[x, y], …] }            surcos y estacas; el cerco lo dibuja la unidad (un segmento)
 *   { tipo: 'plaza', vertices: [[x, y], …], pileta: { cx, cy, r } }   losetas y una pileta redonda con su agua
 *   { tipo: 'cometa', vertices: [[x, y] × 4], varillas: [[[x, y], [x, y]], [[x, y], [x, y]]] }   papel, dos varillas
 *        de madera y la cola con lazos que cuelga del vértice más bajo
 * estado = { corte } de trig-plano.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Colores: currentColor y var(--c-*); el agua de la
 * pileta y el papel de la cometa, con opacidad baja. Para las pruebas: cajas(svg) da la caja de cada <text> y
 * choques(svg) los pares que se pisan; dentro(svg) dice si todo cabe con 4 de margen.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  const T = nodo ? require('../trazo.js') : root.Kit.trazo;
  const TP = nodo ? require('./trig-plano.js') : root.Kit.piezas['trig-plano'];
  const api = fabrica(Kit, T, TP);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, T, TP) {
  'use strict';
  const n = T.n;
  const pts = (g, vs) => vs.map(v => `${n(g.X(v[0]))},${n(g.Y(v[1]))}`).join(' ');
  const poli = (g, vs, extra) => `<polygon points="${pts(g, vs)}" ${extra}/>`;

  function laptop(g, o) {
    const A = [g.X(o.A[0]), g.Y(o.A[1])], C = [g.X(o.C[0]), g.Y(o.C[1])], B = [g.X(o.B[0]), g.Y(o.B[1])];
    let s = '';
    // La mesa: una línea gruesa bajo la base, de borde a borde, y su canto.
    const ym = Math.max(A[1], C[1]) + 9;
    s += `<rect x="${n(g.x0 + 2)}" y="${n(ym)}" width="${n(g.x1 - g.x0 - 4)}" height="6" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
    // La base: una tabla de 8 px de grosor bajo el lado AC, con las teclas.
    const ux = (C[0] - A[0]), uy = (C[1] - A[1]), L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L, sg = ny > 0 ? 1 : -1;
    const q = (P, k) => [P[0] + nx * k * sg, P[1] + ny * k * sg];
    const base = [A, C, q(C, 8), q(A, 8)];
    s += `<polygon points="${base.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2"/>`;
    for (let k = 1; k <= 6; k++) {
      const t = 0.15 + 0.7 * k / 7, P = [A[0] + ux * t, A[1] + uy * t], Q = q(P, 4);
      s += `<line x1="${n(P[0])}" y1="${n(P[1])}" x2="${n(Q[0])}" y2="${n(Q[1])}" stroke="currentColor" stroke-opacity="0.45" stroke-width="1"/>`;
    }
    // La pantalla: una tabla de 6 px de grosor del lado de afuera del triángulo, con su vidrio.
    const vx = B[0] - A[0], vy = B[1] - A[1], M = Math.hypot(vx, vy) || 1;
    let mx = -vy / M, my = vx / M;
    if (mx * (C[0] - A[0]) + my * (C[1] - A[1]) > 0) { mx = -mx; my = -my; }
    const w = (P, k) => [P[0] + mx * k, P[1] + my * k];
    const pan = [A, B, w(B, 7), w(A, 7)];
    s += `<polygon points="${pan.map(p => `${n(p[0])},${n(p[1])}`).join(' ')}" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2"/>`;
    const v1 = [A[0] + vx * 0.12, A[1] + vy * 0.12], v2 = [A[0] + vx * 0.92, A[1] + vy * 0.92];
    s += `<line x1="${n(w(v1, 3.5)[0])}" y1="${n(w(v1, 3.5)[1])}" x2="${n(w(v2, 3.5)[0])}" y2="${n(w(v2, 3.5)[1])}" stroke="var(--c-i)" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>`;
    // La bisagra.
    s += `<circle cx="${n(A[0])}" cy="${n(A[1])}" r="4" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
    return s;
  }

  function estacas(g, vs) {
    return vs.map(v => {
      const x = g.X(v[0]), y = g.Y(v[1]);
      // Estaca de madera clavada en la esquina (cierre, 23 dic: la de 4 × 11 no se reconocía): cuerpo, punta y cabeza.
      return `<path d="M${n(x - 3.5)} ${n(y - 15)}h7v11l-3.5 6l-3.5 -6z" fill="currentColor" fill-opacity="0.5"/>`
        + `<rect x="${n(x - 4.5)}" y="${n(y - 17)}" width="9" height="3" rx="1" fill="currentColor" fill-opacity="0.75"/>`;
    }).join('');
  }

  function terreno(g, o, surcos) {
    let s = poli(g, o.vertices, 'fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2 3"');
    const xs = o.vertices.map(v => g.X(v[0])), ys = o.vertices.map(v => g.Y(v[1]));
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    // Las matas de pasto (o los surcos) van solo donde caen dentro del terreno (sin clipPath: la pieza no usa ids).
    const P = o.vertices.map(v => [g.X(v[0]), g.Y(v[1])]);
    const adentro = (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
    s += '<g stroke="currentColor" stroke-opacity="0.22" stroke-width="1" fill="none">';
    if (surcos) {
      for (let y = y0 + 8; y < y1; y += 10) for (let x = x0; x < x1; x += 4) if (adentro(x, y) && adentro(x + 4, y)) s += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(x + 4)}" y2="${n(y)}"/>`;
    } else for (let y = y0 + 12; y < y1; y += 16) for (let x = x0 + ((y - y0) % 32 < 16 ? 8 : 18); x < x1; x += 22) if (adentro(x - 4, y) && adentro(x + 4, y) && adentro(x, y - 6)) s += `<path d="M${n(x - 3)} ${n(y)}l3 -5l3 5"/>`;
    s += '</g>';
    return s + estacas(g, o.vertices);
  }

  function plaza(g, o) {
    let s = poli(g, o.vertices, 'fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.2"');
    if (o.pileta) {
      const cx = g.X(o.pileta.cx), cy = g.Y(o.pileta.cy), r = o.pileta.r * g.k;
      // Una sola circunferencia (cierre, 23 dic): el agua y su borde, que toca los tres lados. Antes un anillo interior
      // hacía ver dos círculos y el lector no sabía cuál era la pileta.
      s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="var(--c-i)" fill-opacity="0.14" stroke="var(--c-i)" stroke-opacity="0.6" stroke-width="1.5"/>`;
    }
    return s;
  }

  function cometa(g, o) {
    let s = poli(g, o.vertices, 'fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2"');
    for (const [P, Q] of o.varillas || []) s += `<line x1="${n(g.X(P[0]))}" y1="${n(g.Y(P[1]))}" x2="${n(g.X(Q[0]))}" y2="${n(g.Y(Q[1]))}" stroke="currentColor" stroke-opacity="0.35" stroke-width="6" stroke-linecap="round"/>`;
    // La cola: cuelga del vértice más bajo, con tres lazos.
    const bajo = o.vertices.reduce((m, v) => (v[1] < m[1] ? v : m), o.vertices[0]);
    const x = g.X(bajo[0]), y = g.Y(bajo[1]), fin = Math.min(g.y1 - 6, y + 46);
    if (fin > y + 12) {
      s += `<path d="M${n(x)} ${n(y)}q8 ${n((fin - y) / 3)} 0 ${n((fin - y) * 2 / 3)}t0 ${n((fin - y) / 3)}" fill="none" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.2"/>`;
      for (let k = 1; k <= 3; k++) { const yy = y + (fin - y) * k / 3.4; s += `<path d="M${n(x - 5)} ${n(yy - 3)}l10 6m0 -6l-10 6" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.5"/>`; }
    }
    return s;
  }

  // `objeto` es uno o una lista (dos plazas lado a lado, por ejemplo).
  function capa(d) {
    const lista = (Array.isArray(d.objeto) ? d.objeto : [d.objeto]).filter(o => o && o.tipo);
    if (!lista.length) return '';
    const g = TP.geometria(d);
    const s = lista.map(o => uno(g, o)).join('');
    return s ? `<g data-prueba="1" data-objeto="${lista[0].tipo}" class="kit-objeto">${s}</g>` : '';
  }
  function uno(g, o) {
    return o.tipo === 'laptop' ? laptop(g, o) : o.tipo === 'terreno' ? terreno(g, o, false) : o.tipo === 'chacra' ? terreno(g, o, true)
      : o.tipo === 'plaza' ? plaza(g, o) : o.tipo === 'cometa' ? cometa(g, o) : '';
  }

  function dibujar(d, estado = {}) {
    const base = TP.dibujar(d, estado), obj = capa(d);
    return obj ? base.replace(/^(<svg[^>]*>)/, `$1${obj}`) : base;
  }

  // ---- Para las pruebas: cajas de los textos, choques entre ellas y margen del lienzo ----
  function cajas(svg) {
    const out = [];
    for (const m of svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)) {
      const x = +m[1], y = +m[2], tam = +m[3], resto = m[4], txt = m[5].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const peso = /font-weight="(\d+)"/.exec(resto), anc = /text-anchor="(\w+)"/.exec(resto);
      const w = T.ancho(txt, tam, peso ? +peso[1] : 400), a = anc ? anc[1] : 'start';
      const x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
      out.push({ texto: txt, x0, x1: x0 + w, y0: y - tam * 0.75, y1: y + tam * 0.2 });
    }
    return out;
  }
  function choques(svg) {
    const c = cajas(svg), r = [];
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const p = c[i], q = c[j];
      if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) r.push([p.texto, q.texto]);
    }
    return r;
  }
  function dentro(svg) {
    const vb = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg), W = +vb[1], H = +vb[2];
    const malos = cajas(svg).filter(b => b.x0 < 4 - 0.5 || b.x1 > W - 4 + 0.5 || b.y0 < 4 - 0.5 || b.y1 > H - 4 + 0.5).map(b => b.texto);
    for (const m of svg.matchAll(/(?:x1?|cx)="([-\d.]+)"/g)) if (+m[1] < 0 || +m[1] > W) malos.push(`x=${m[1]}`);
    return malos;
  }

  function alt(d) { return TP.alt(d); }

  return { id: 'trig-area', dibujar, alt, geometria: TP.geometria, enPx: TP.enPx, delPx: TP.delPx, anguloDe: TP.anguloDe, cajas, choques, dentro };
});
