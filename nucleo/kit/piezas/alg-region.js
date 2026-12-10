/*
 * Pieza «alg-region» (10 dic 2026, Etapa 15): las figuras de la unidad «Inecuaciones con dos variables y programación
 * lineal» (contenido/teoria/algebra/programacion-lineal.js). Es un dibujo de prueba hecho por la sesión
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación: cada plan de dos cantidades (x; y) es un punto del plano; una condición lineal deja un lado de su recta,
 * varias condiciones dejan una región, y los planes con el mismo valor de Z están sobre una recta.
 *
 * Dos figuras:
 *   - el objeto solo (datos.objeto = 'carrito'): un carrito de desayunos con dos termos (x a la izquierda, y a la
 *     derecha) y un cartel con hasta cuatro renglones (datos.cartel = { titulo, lineas: [...] });
 *   - el plano (sin datos.objeto), con una franja opcional de termos arriba (datos.termos = { x, y, tope, nombreX,
 *     nombreY, unidad }) que une el objeto con su punto.
 *
 * datos del plano = {
 *   ejes: { xmin = 0, xmax = 12, ymin = 0, ymax = 10, paso = 2, nombreX = 'x', nombreY = 'y' },
 *   regiones: [{ puntos: [[x, y], ...], desde }],                    // polígonos en tinta suave
 *   rectas:   [{ p1: [x, y], p2: [x, y], discontinua, color: 'f', rotulo, en: [x, y], pos, desde, hasta }],
 *   puntos:   [{ x, y, rotulo, pos, hueco, color, grande, guias, desde, hasta }],  // pos: ne (por defecto), nw, se, sw, n, s, e, o;
 *                                                                    // guias: rayas tenues hasta los dos ejes
 *   notas:    [{ x, y, txt, pos, color, desde, hasta }],             // un texto suelto en el plano
 *   alt,
 * }
 * estado = { corte }: se ve lo que tiene desde ≤ corte (y hasta ≥ corte).
 *
 * Es pura: el mismo (datos, estado) da el mismo SVG. Colores: currentColor (la región, los bordes, los vértices),
 * var(--c-o) (x), var(--c-i) (y) y var(--c-f) (Z). Nunca carmín ni verde. geometria(datos, estado) da las cajas de los
 * textos y las escalas, para la prueba (todo cabe con 4 de margen y ningún texto pisa a otro) y para el gesto directo.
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
  const W = 320, M = 4, TAM = 13, H_OBJETO = 200, FRANJA = 58, H_PLANO = 256;
  const PX0 = 34, PX1 = 300, ALTO_MAX = 190, ARRIBA = 30;
  const n2 = T.n;
  const COLOR_OK = c => (c === 'o' || c === 'i' || c === 'f' ? c : null);
  const str = x => (x === undefined || x === null ? '' : String(x));
  function ponTexto(textos, x, y, txt, o = {}) {
    const tam = o.tam || TAM, peso = o.peso || 400, w = T.ancho(txt, tam, peso);
    const ancla = o.ancla || 'start', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt: String(txt), x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: COLOR_OK(o.color), clase: o.clase || '' });
  }
  const texto = t => `<text class="kit-txt${t.clase}" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}"${t.peso !== 400 ? ` font-weight="${t.peso}"` : ''}${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${T.esc(t.txt)}</text>`;

  // Un termo: cuerpo redondeado con su nivel, tapa y caño. (x, y) es su esquina superior izquierda.
  function termo(x, y, w, h, nivel, color) {
    const c = T.color(COLOR_OK(color)), lleno = Math.max(0, Math.min(1, nivel)) * (h - 4);
    return `<rect x="${n2(x + w * 0.2)}" y="${n2(y - h * 0.12)}" width="${n2(w * 0.6)}" height="${n2(h * 0.12 + 1)}" rx="2" fill="${c}" fill-opacity="0.35" stroke="${c}" stroke-width="1.6"/>` +
      (lleno > 0.5 ? `<rect x="${n2(x + 2)}" y="${n2(y + h - 2 - lleno)}" width="${n2(w - 4)}" height="${n2(lleno)}" rx="2" fill="${c}" fill-opacity="0.4"/>` : '') +
      `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="4" fill="none" stroke="${c}" stroke-width="2"/>` +
      `<path d="M${n2(x + w)} ${n2(y + h * 0.78)}h${n2(w * 0.28)}v${n2(h * 0.12)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // ---------- El carrito (objeto solo) ----------
  function geoCarrito(d) {
    const textos = [], t = d.termos || {}, cartel = d.cartel || null;
    ponTexto(textos, 104, 132, str(t.nombreX || 'emoliente'), { ancla: 'middle', tam: 12 });
    ponTexto(textos, 170, 132, str(t.nombreY || 'quinua'), { ancla: 'middle', tam: 12 });
    ponTexto(textos, 104, 150, str(t.rotX === undefined ? 'x litros' : t.rotX), { ancla: 'middle', tam: 12, peso: 700, color: 'o' });
    ponTexto(textos, 170, 150, str(t.rotY === undefined ? 'y litros' : t.rotY), { ancla: 'middle', tam: 12, peso: 700, color: 'i' });
    if (cartel) {
      if (cartel.titulo) ponTexto(textos, 272, 62, str(cartel.titulo), { ancla: 'middle', tam: 11, peso: 700 });
      (cartel.lineas || []).slice(0, 4).forEach((l, k) => ponTexto(textos, 272, 82 + 18 * k, str(l), { ancla: 'middle', tam: 12 }));
    }
    return { tipo: 'carrito', d, textos, W, H: H_OBJETO };
  }
  function dibCarrito(g) {
    const d = g.d, t = d.termos || {}, tope = t.tope || 10;
    const nx = t.x === undefined ? 0.6 : t.x / tope, ny = t.y === undefined ? 0.4 : t.y / tope;
    let s = '';
    // Toldo de franjas y sus dos parantes.
    s += T.linea(62, 112, 62, 34) + T.linea(212, 112, 212, 34);
    s += `<path d="M48 22H226L236 40H38Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    for (let k = 1; k < 6; k++) s += T.linea(48 + k * 29.7, 22, 38 + k * 33, 40, { grosor: 1, opacidad: 0.5 });
    // Mostrador, ruedas y manija.
    s += `<rect x="54" y="112" width="166" height="46" rx="4" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="2"/>`;
    for (const cx of [86, 188]) s += `<circle cx="${cx}" cy="168" r="14" fill="var(--card, none)" stroke="currentColor" stroke-width="2"/><circle cx="${cx}" cy="168" r="3" fill="currentColor"/>`;
    s += `<path d="M220 122h18v-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += T.linea(20, 183, 300, 183, { grosor: 1, opacidad: 0.5 });
    // Los dos termos sobre el mostrador: x a la izquierda, y a la derecha.
    s += termo(90, 58, 28, 54, nx, 'o') + termo(156, 58, 28, 54, ny, 'i');
    if (d.cartel) {
      s += T.linea(272, 158, 272, 183);
      s += `<rect x="234" y="46" width="76" height="112" rx="4" fill="var(--card, none)" stroke="currentColor" stroke-width="2"/>`;
    }
    return s;
  }

  // ---------- El plano ----------
  const POS = {
    ne: [7, -7, 'start'], nw: [-7, -7, 'end'], se: [7, 16, 'start'], sw: [-7, 16, 'end'],
    n: [0, -9, 'middle'], s: [0, 19, 'middle'], e: [9, 4, 'start'], o: [-9, 4, 'end'],
  };
  function geoPlano(d, estado = {}) {
    const e = Object.assign({ xmin: 0, xmax: 12, ymin: 0, ymax: 10, paso: 2, nombreX: 'x', nombreY: 'y' }, d.ejes || {});
    const franja = d.termos ? FRANJA : 0, H = franja + H_PLANO;
    const u = Math.min((PX1 - PX0) / (e.xmax - e.xmin), ALTO_MAX / (e.ymax - e.ymin));
    const PY1 = franja + ARRIBA + ALTO_MAX, PY0 = PY1 - u * (e.ymax - e.ymin), PXF = PX0 + u * (e.xmax - e.xmin);
    const X = v => PX0 + u * (v - e.xmin), Y = v => PY1 - u * (v - e.ymin);
    const Xi = px => e.xmin + (px - PX0) / u, Yi = py => e.ymin + (PY1 - py) / u;
    const corte = Math.max(0, estado.corte || 0);
    const ve = q => (q.desde || 0) <= corte && !(q.hasta < corte);
    const nuevo = q => ((q.desde || 0) === corte && corte > 0 ? ' kit-aparece kit-nuevo' : '');
    const textos = [];
    // Números de los ejes y sus nombres.
    const ejeY = e.xmin <= 0 && e.xmax >= 0 ? X(0) : PX0, ejeX = e.ymin <= 0 && e.ymax >= 0 ? Y(0) : PY1;
    for (let v = Math.ceil(e.xmin / e.paso) * e.paso; v <= e.xmax + 1e-9; v += e.paso) if (!(v === 0 && e.xmin < 0)) ponTexto(textos, X(v), PY1 + 17, Kit.formatear(v, 0), { ancla: 'middle', tam: 12, clase: ' kit-num' });
    for (let v = Math.ceil(e.ymin / e.paso) * e.paso; v <= e.ymax + 1e-9; v += e.paso) if (v !== 0) ponTexto(textos, PX0 - 7, Y(v) + 4, Kit.formatear(v, 0), { ancla: 'end', tam: 12, clase: ' kit-num' });
    ponTexto(textos, PXF + 10, ejeX + 4, str(e.nombreX), { peso: 700, color: 'o' });
    ponTexto(textos, ejeY, PY0 - 13, str(e.nombreY), { ancla: 'middle', peso: 700, color: 'i' });
    // Termos de la franja.
    if (d.termos) {
      const t = d.termos, un = t.unidad === undefined ? ' L' : t.unidad;
      ponTexto(textos, 46, 24, str(t.nombreX || 'emoliente'), { tam: 12 });
      ponTexto(textos, 46, 43, `x = ${Kit.formatear(t.x, 1)}${un}`, { peso: 700, color: 'o' });
      ponTexto(textos, 204, 24, str(t.nombreY || 'quinua'), { tam: 12 });
      ponTexto(textos, 204, 43, `y = ${Kit.formatear(t.y, 1)}${un}`, { peso: 700, color: 'i' });
    }
    const rotulos = [];
    const rot = (q, x, y, txt, peso) => {
      const [dx, dy, ancla] = POS[q.pos] || POS.ne, antes = textos.length;
      ponTexto(textos, X(x) + dx, Y(y) + dy, txt, { ancla, peso, color: q.color, clase: nuevo(q) });
      rotulos.push(textos[antes]);
    };
    for (const r of d.rectas || []) if (ve(r) && r.rotulo) { const en = r.en || r.p2; rot(r, en[0], en[1], str(r.rotulo), 700); }
    for (const p of d.puntos || []) if (ve(p) && p.rotulo) rot(p, p.x, p.y, str(p.rotulo), 700);
    for (const q of d.notas || []) if (ve(q)) rot(q, q.x, q.y, str(q.txt), q.peso || 400);
    return { tipo: 'plano', d, e, textos, rotulos, W, H, X, Y, Xi, Yi, PX0, PXF, PY0, PY1, ejeX, ejeY, franja, ve, nuevo, u };
  }
  function dibPlano(g) {
    const d = g.d, e = g.e;
    let s = '';
    if (d.termos) {
      const t = d.termos, tope = t.tope || 10;
      s += termo(14, 12, 22, 38, t.x / tope, 'o') + termo(172, 12, 22, 38, t.y / tope, 'i');
    }
    let grid = '';
    for (let v = Math.ceil(e.xmin); v <= e.xmax + 1e-9; v++) grid += T.linea(g.X(v), g.PY0, g.X(v), g.PY1, { grosor: 1, opacidad: v % e.paso === 0 ? 0.2 : 0.09 });
    for (let v = Math.ceil(e.ymin); v <= e.ymax + 1e-9; v++) grid += T.linea(g.PX0, g.Y(v), g.PXF, g.Y(v), { grosor: 1, opacidad: v % e.paso === 0 ? 0.2 : 0.09 });
    s += `<g class="kit-cuadricula">${grid}</g>`;
    for (const r of d.regiones || []) if (g.ve(r) && (r.puntos || []).length > 2) {
      s += `<path class="kit-crece${g.nuevo(r)}" d="M${r.puntos.map(p => `${n2(g.X(p[0]))} ${n2(g.Y(p[1]))}`).join('L')}Z" fill="currentColor" fill-opacity="${r.suave ? 0.07 : 0.14}" stroke="none"/>`;
    }
    s += `<g class="kit-eje">${T.flecha(g.ejeY, g.PY1 + 3, g.ejeY, g.PY0 - 8, { grosor: 1.6 })}${T.flecha(g.PX0 - 3, g.ejeX, g.PXF + 8, g.ejeX, { grosor: 1.6 })}</g>`;
    for (const r of d.rectas || []) if (g.ve(r)) {
      const c = T.color(COLOR_OK(r.color));
      s += `<line class="kit-crece${g.nuevo(r)}" x1="${n2(g.X(r.p1[0]))}" y1="${n2(g.Y(r.p1[1]))}" x2="${n2(g.X(r.p2[0]))}" y2="${n2(g.Y(r.p2[1]))}" stroke="${c}" stroke-width="${r.color ? 3 : 2.2}" stroke-linecap="round"${r.discontinua ? ' stroke-dasharray="6 5"' : ''}/>`;
    }
    for (const p of d.puntos || []) if (g.ve(p)) {
      const c = T.color(COLOR_OK(p.color));
      if (p.guias) s += T.linea(g.X(p.x), g.Y(p.y), g.X(p.x), g.ejeX, { grosor: 1, discontinua: true, opacidad: 0.6 }) + T.linea(g.X(p.x), g.Y(p.y), g.ejeY, g.Y(p.y), { grosor: 1, discontinua: true, opacidad: 0.6 });
      s += `<circle class="kit-punto${g.nuevo(p)}" cx="${n2(g.X(p.x))}" cy="${n2(g.Y(p.y))}" r="${p.grande ? 6 : 4.5}" fill="${p.hueco ? 'var(--card, none)' : c}" stroke="${c}" stroke-width="2.2"/>`;
    }
    return s;
  }

  const geometria = (d = {}, estado = {}) => (d.objeto === 'carrito' ? geoCarrito(d) : geoPlano(d, estado));
  function cabe(d, estado) {
    const g = geometria(d, estado);
    return g.textos.every(t => t.x0 >= M - 1e-9 && t.x1 <= W - M + 1e-9 && t.y0 >= M - 1e-9 && t.y1 <= g.H - M + 1e-9);
  }
  function alt(d = {}) {
    if (d.alt) return d.alt;
    if (d.objeto === 'carrito') {
      const c = d.cartel;
      return `Un carrito de desayunos con dos termos: uno de ${(d.termos && d.termos.nombreX) || 'emoliente'} y otro de ${(d.termos && d.termos.nombreY) || 'quinua'}${c ? `. Su cartel dice: ${[c.titulo, ...(c.lineas || [])].filter(Boolean).join('; ')}` : ''}.`;
    }
    const partes = [...(d.rectas || []), ...(d.puntos || [])].filter(q => q.rotulo).map(q => q.rotulo);
    return `Plano con x en el eje horizontal e y en el vertical${(d.regiones || []).length ? ', con una región sombreada' : ''}${partes.length ? `: ${partes.join('; ')}` : ''}.`;
  }
  function dibujar(d = {}, estado = {}) {
    const g = geometria(d, estado);
    const cuerpo = g.tipo === 'carrito' ? dibCarrito(g) : dibPlano(g);
    return T.svg(W, g.H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${cuerpo}${g.textos.map(texto).join('')}</g>`, { alt: alt(d) });
  }

  return { id: 'alg-region', dibujar, alt, geometria, cabe, constantes: { W, M, H_OBJETO, H_PLANO, FRANJA } };
});
