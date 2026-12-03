/*
 * Pieza «alg-matriz» (3 dic 2026, Etapa 14): los objetos de la unidad «Matrices y determinantes»
 * (contenido/teoria/algebra/matrices-y-determinantes.js; docs/etapa14/propuesta-algebra.md §2). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada objeto guarda números en filas y columnas (el anaquel, el pedido y sus precios, las bolsas
 * de mezcla) o muestra una figura que se aplasta (la reja plegable); la casa de cambio, un cambio que se deshace.
 *
 * Objetos (datos.objeto):
 *   'anaquel'  un anaquel de dos repisas y tres compartimientos con paquetes: datos = { objeto: 'anaquel',
 *              productos: ['leche', 'fideos', 'arroz'], cantidades: [[7, 4, 6], [2, 0, 5]], marca: { f: 1, c: 0 } }
 *              (marca opcional: el compartimiento resaltado; f y c desde 0). Las cantidades van de 0 a 9.
 *   'pedido'   la hoja del pedido de pan de dos colegios y la tarjeta de precios de la panadería:
 *              datos = { objeto: 'pedido', panes: ['francés', 'yema'], pedidos: [['San Juan', 40, 20], …],
 *              precios: ['S/ 0,30', 'S/ 0,50'] }.
 *   'reja'     una reja plegable de tienda entre dos postes: datos = { objeto: 'reja', apertura: 0.6 } (de 0, cerrada,
 *              a 1, abierta); los rombos se aplastan al cerrarla.
 *   'cambio'   el letrero de una casa de cambio: datos = { objeto: 'cambio', renglones: ['…', '…'] } (hasta tres).
 *   'bolsas'   tres bolsas de mezcla con sus gramos: datos = { objeto: 'bolsas', granos: ['quinua', 'kiwicha', 'cañihua'],
 *              filas: [[100, 200, 300], …] } (tres filas, una por bolsa).
 *   'matrices' una o varias matrices entre corchetes, con operadores entre ellas: datos = { objeto: 'matrices',
 *              bloques: [{ nombre: 'A', color: 'o', filas: [[7, 4, 6], [2, 0, 5]], resalta: [{ f: 0 }, { c: 1, color: 'i' }] },
 *              '+', { … }], pie: 'una línea debajo' }. Una celda es número, texto o { t, color, desde }: con desde > corte
 *              (estado.corte) se dibuja vacía, con borde discontinuo. resalta enmarca una fila (f), una columna (c) o una
 *              celda (f y c), en violeta si no se dice otro color. Hasta tres filas y cuatro columnas por matriz.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 200. Colores: tinta (currentColor),
 * var(--c-o) (la primera matriz) y var(--c-f) (lo que se pide). Nunca carmín ni verde. geometria(datos) da las cajas de
 * los textos para la prueba numérica de encuadre.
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
  const W = 320, H = 200, M = 4, TAM = 12;
  const n2 = T.n;
  const COLOR_OK = c => (c === 'o' || c === 'i' || c === 'f' ? c : null);
  const str = x => (x === undefined || x === null ? '' : String(x));
  function ponTexto(textos, x, y, txt, o = {}) {
    const tam = o.tam || TAM, peso = o.peso || 400, w = T.ancho(str(txt), tam, peso);
    const ancla = o.ancla || 'start', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt: str(txt), x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: COLOR_OK(o.color) });
  }
  const texto = t => `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}"${t.peso !== 400 ? ` font-weight="${t.peso}"` : ''}${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${T.esc(t.txt)}</text>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${o.rx === undefined ? 3 : o.rx}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 1.6}"${o.discontinua ? ' stroke-dasharray="4 3"' : ''}/>`;
  const entre = (v, a, b, def) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : def);

  // ---------- Anaquel: dos repisas (filas) y tres compartimientos (columnas) ----------
  const AN = { x0: 52, x1: 308, y0: 34, alto: 72 };
  function geoAnaquel(d) {
    const textos = [], prods = (Array.isArray(d.productos) && d.productos.length === 3 ? d.productos : ['leche', 'fideos', 'arroz']).map(str);
    const cant = Array.isArray(d.cantidades) && d.cantidades.length === 2 ? d.cantidades : [[7, 4, 6], [2, 0, 5]];
    const ancho = (AN.x1 - AN.x0) / 3;
    prods.forEach((p, c) => ponTexto(textos, AN.x0 + ancho * (c + 0.5), 24, `${p} (col. ${c + 1})`, { ancla: 'middle', tam: 11, peso: 700 }));
    [0, 1].forEach(f => ponTexto(textos, 6, AN.y0 + AN.alto * (f + 0.5) + 4, `fila ${f + 1}`, { tam: 11, peso: 700 }));
    const celdas = [];
    cant.forEach((fila, f) => fila.slice(0, 3).forEach((v, c) => {
      const n = Math.round(entre(v, 0, 9, 0)), cx = AN.x0 + ancho * c, cy = AN.y0 + AN.alto * f;
      ponTexto(textos, cx + ancho - 8, cy + AN.alto - 10, String(n), { ancla: 'end', tam: 15, peso: 700 });
      celdas.push({ f, c, n, cx, cy });
    }));
    const m = d.marca && Number.isInteger(d.marca.f) && Number.isInteger(d.marca.c) ? { f: entre(d.marca.f, 0, 1, 0), c: entre(d.marca.c, 0, 2, 0) } : null;
    return { tipo: 'anaquel', d, textos, celdas, ancho, marca: m, prods };
  }
  function dibAnaquel(g) {
    let s = rect(AN.x0, AN.y0, AN.x1 - AN.x0, AN.alto * 2, { rx: 2, grosor: 2.4, relleno: 0.04 });
    s += T.linea(AN.x0, AN.y0 + AN.alto, AN.x1, AN.y0 + AN.alto, { grosor: 3 });            // la repisa del medio
    for (let c = 1; c < 3; c++) s += T.linea(AN.x0 + g.ancho * c, AN.y0, AN.x0 + g.ancho * c, AN.y0 + 2 * AN.alto, { grosor: 1.4 });
    s += T.linea(AN.x0 + 6, AN.y0 + 2 * AN.alto, AN.x0 + 6, AN.y0 + 2 * AN.alto + 14, { grosor: 2.4 });   // patas
    s += T.linea(AN.x1 - 6, AN.y0 + 2 * AN.alto, AN.x1 - 6, AN.y0 + 2 * AN.alto + 14, { grosor: 2.4 });
    // Los paquetes: cajitas apoyadas en la repisa, hasta 9 en dos pisos (5 abajo, 4 arriba).
    for (const q of g.celdas) {
      for (let k = 0; k < q.n; k++) {
        const piso = k < 5 ? 0 : 1, col = piso ? k - 5 : k;
        const x = q.cx + 6 + col * 11, y = q.cy + AN.alto - 16 - piso * 15;
        s += `<rect x="${n2(x)}" y="${n2(y)}" width="9" height="13" rx="1.5" fill="var(--c-o)" fill-opacity="0.22" stroke="var(--c-o)" stroke-width="1.1"/>`;
      }
    }
    if (g.marca) {
      const x = AN.x0 + g.ancho * g.marca.c, y = AN.y0 + AN.alto * g.marca.f;
      s += `<rect x="${n2(x + 2)}" y="${n2(y + 2)}" width="${n2(g.ancho - 4)}" height="${AN.alto - 4}" rx="3" fill="none" stroke="var(--c-f)" stroke-width="3"/>`;
    }
    return s;
  }

  // ---------- Pedido de pan y lista de precios ----------
  function geoPedido(d) {
    const textos = [], panes = (Array.isArray(d.panes) && d.panes.length ? d.panes : ['francés', 'yema']).slice(0, 2).map(str);
    const pedidos = (Array.isArray(d.pedidos) && d.pedidos.length ? d.pedidos : [['San Juan', 40, 20], ['Santa Rosa', 30, 50]]).slice(0, 2);
    const precios = (Array.isArray(d.precios) && d.precios.length ? d.precios : ['S/ 0,30', 'S/ 0,50']).slice(0, 2).map(str);
    ponTexto(textos, 104, 34, 'Pedido de pan', { ancla: 'middle', peso: 700, tam: 13 });
    panes.forEach((p, k) => ponTexto(textos, 104 + k * 56, 62, p, { ancla: 'middle', tam: 11, peso: 700 }));
    pedidos.forEach((r, j) => {
      const y = 92 + j * 32;
      ponTexto(textos, 22, y, str(r[0]), { tam: 11 });
      ponTexto(textos, 104, y, str(r[1]), { ancla: 'middle', tam: 13, peso: 700, color: 'o' });
      ponTexto(textos, 160, y, str(r[2]), { ancla: 'middle', tam: 13, peso: 700, color: 'o' });
    });
    ponTexto(textos, 256, 46, 'Precios', { ancla: 'middle', peso: 700, tam: 13 });
    panes.forEach((p, k) => {
      ponTexto(textos, 256, 80 + k * 44, p, { ancla: 'middle', tam: 11 });
      ponTexto(textos, 256, 98 + k * 44, precios[k] || '', { ancla: 'middle', tam: 13, peso: 700, color: 'i' });
    });
    return { tipo: 'pedido', d, textos, panes, pedidos, precios };
  }
  function dibPedido() {
    let s = rect(12, 12, 184, 176, { rx: 4, relleno: 0.03, grosor: 1.4 });           // la hoja del pedido
    s += T.linea(20, 44, 188, 44, { grosor: 0.8 }) + T.linea(20, 72, 188, 72, { grosor: 0.8, discontinua: true });
    s += rect(214, 22, 84, 140, { rx: 6, relleno: 0.05, grosor: 1.6, color: 'i' });   // la tarjeta de precios
    return s;
  }

  // ---------- Reja plegable ----------
  function geoReja(d) {
    const textos = [], ap = entre(d.apertura, 0, 1, 0.7);
    ponTexto(textos, 160, 192, ap < 0.05 ? 'cerrada: los rombos quedan planos' : 'reja plegable', { ancla: 'middle', tam: 11 });
    return { tipo: 'reja', d, textos, ap };
  }
  function dibReja(g) {
    const x0 = 30, x1 = 30 + 40 + 220 * g.ap, y0 = 22, y1 = 172, n = 5;
    let s = rect(14, 14, 14, 164, { rx: 2, relleno: 0.2, grosor: 1.4 }) + rect(x1, 14, 14, 164, { rx: 2, relleno: 0.2, grosor: 1.4 });
    s += T.linea(10, 178, 310, 178, { grosor: 1.4 });                                // el piso
    const paso = (x1 - x0) / n, alto = (y1 - y0) / 3;
    for (let k = 0; k < n; k++) for (let r = 0; r < 3; r++) {
      const a = x0 + k * paso, b = a + paso, ya = y0 + r * alto, yb = ya + alto;
      s += `<path d="M${n2(a)} ${n2((ya + yb) / 2)}L${n2((a + b) / 2)} ${n2(ya)}L${n2(b)} ${n2((ya + yb) / 2)}L${n2((a + b) / 2)} ${n2(yb)}Z" fill="var(--c-f)" fill-opacity="0.12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // ---------- Casa de cambio ----------
  function geoCambio(d) {
    const textos = [], renglones = (Array.isArray(d.renglones) && d.renglones.length ? d.renglones : ['Soles a dólares: divide entre 3,70']).slice(0, 3).map(str);
    ponTexto(textos, 160, 40, 'CASA DE CAMBIO', { ancla: 'middle', peso: 700, tam: 15 });
    // Las dos monedas del letrero dicen cuáles son: soles (naranja) y dólares (violeta); el lector en frío no las reconocía.
    ponTexto(textos, 40, 40, 'S/', { ancla: 'middle', peso: 700, tam: 10 });
    ponTexto(textos, 280, 40, 'US$', { ancla: 'middle', peso: 700, tam: 9 });
    renglones.forEach((r, j) => ponTexto(textos, 160, 96 + j * 30, r, { ancla: 'middle', tam: 12.5 }));
    return { tipo: 'cambio', d, textos };
  }
  function dibCambio() {
    let s = rect(12, 14, 296, 168, { rx: 6, relleno: 0.05, grosor: 2 });
    s += rect(30, 54, 260, 2, { rx: 1, relleno: 0.6, grosor: 0.5 });
    s += `<circle cx="40" cy="36" r="11" fill="var(--c-o)" fill-opacity="0.15" stroke="var(--c-o)" stroke-width="1.6"/>`;
    s += `<circle cx="280" cy="36" r="11" fill="var(--c-f)" fill-opacity="0.15" stroke="var(--c-f)" stroke-width="1.6"/>`;
    return s;
  }

  // ---------- Bolsas de mezcla ----------
  function geoBolsas(d) {
    const textos = [], granos = (Array.isArray(d.granos) && d.granos.length === 3 ? d.granos : ['quinua', 'kiwicha', 'cañihua']).map(str);
    const filas = (Array.isArray(d.filas) && d.filas.length ? d.filas : [[100, 200, 300], [200, 100, 0], [300, 300, 300]]).slice(0, 3);
    filas.forEach((fl, b) => {
      const cx = 56 + b * 104;
      ponTexto(textos, cx, 98, `bolsa ${b + 1}`, { ancla: 'middle', peso: 700, tam: 12 });
      granos.forEach((gr, k) => ponTexto(textos, cx, 132 + k * 18, `${gr} ${str(fl[k])} g`, { ancla: 'middle', tam: 11 }));
    });
    return { tipo: 'bolsas', d, textos, n: filas.length };
  }
  function dibBolsas(g) {
    let s = '';
    for (let b = 0; b < g.n; b++) {
      const cx = 56 + b * 104;
      s += `<path d="M${cx - 30} 108C${cx - 38} 70 ${cx - 26} 40 ${cx - 14} 30L${cx + 14} 30C${cx + 26} 40 ${cx + 38} 70 ${cx + 30} 108Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += `<path d="M${cx - 16} 30l-4 -10h40l-4 10" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
      s += rect(cx - 46, 114, 92, 62, { rx: 4, grosor: 1 });
    }
    return s;
  }

  // ---------- Matrices entre corchetes ----------
  const celdaM = x => (x !== null && typeof x === 'object' ? x : { t: str(x) });
  const txtM = x => { const c = celdaM(x); return typeof c.t === 'number' ? Kit.formatear(c.t, 2) : str(c.t); };
  function geoMatrices(d, estado = {}) {
    const bloques = (Array.isArray(d.bloques) && d.bloques.length ? d.bloques : [{ filas: [[1, 0], [0, 1]] }]).slice(0, 7);
    const corte = estado.corte === undefined ? Infinity : estado.corte;
    let tam = 15, items = [];
    const medir = t => bloques.map(b => {
      if (typeof b === 'string') return { op: b, w: T.ancho(b, t, 700) + 12 };
      const filas = (b.filas || []).slice(0, 3).map(f => f.slice(0, 4)), nc = Math.max(1, ...filas.map(f => f.length));
      const cw = Math.max(t * 1.75, ...filas.flat().map(x => T.ancho(txtM(x), t, 700) + 10));
      return { b, filas, nc, nf: filas.length, cw, w: nc * cw + 16 };
    });
    for (tam of [15, 13, 11.5]) { items = medir(tam); if (items.reduce((s, q) => s + q.w, 0) <= W - 2 * M) break; }
    const total = items.reduce((s, q) => s + q.w, 0), escala = Math.min(1, (W - 2 * M) / total);
    items.forEach(q => { q.w *= escala; if (q.cw) q.cw *= escala; });
    const rh = tam + 13, cy = d.pie ? 98 : 104, textos = [], cajas = [];
    let x = (W - total * escala) / 2;
    for (const q of items) {
      if (q.op !== undefined) { ponTexto(textos, x + q.w / 2, cy + tam * 0.35, q.op, { ancla: 'middle', tam, peso: 700 }); x += q.w; continue; }
      const h = q.nf * rh, y0 = cy - h / 2, xc = x + 8, color = COLOR_OK(q.b.color);
      if (q.b.nombre) ponTexto(textos, x + q.w / 2, y0 - 9, str(q.b.nombre), { ancla: 'middle', tam: 13, peso: 700, color });
      const vacias = [];
      q.filas.forEach((fila, i) => fila.forEach((v, j) => {
        const c = celdaM(v), px = xc + q.cw * (j + 0.5), py = y0 + rh * (i + 0.5);
        if (c.desde !== undefined && c.desde > corte) { vacias.push({ x: px - q.cw / 2 + 3, y: py - rh / 2 + 4, w: q.cw - 6, h: rh - 8 }); return; }
        ponTexto(textos, px, py + tam * 0.35, txtM(c), { ancla: 'middle', tam, peso: 700, color: c.color !== undefined ? COLOR_OK(c.color) : color });
      }));
      const marcos = (Array.isArray(q.b.resalta) ? q.b.resalta : []).map(r => {
        const fi = Number.isInteger(r.f) ? r.f : null, co = Number.isInteger(r.c) ? r.c : null;
        return { x: xc + (co === null ? 0 : q.cw * co) + 1, y: y0 + (fi === null ? 0 : rh * fi) + 2, w: (co === null ? q.cw * q.nc : q.cw) - 2, h: (fi === null ? h : rh) - 4, color: COLOR_OK(r.color) || 'f' };
      });
      cajas.push({ x, xc, y0, h, w: q.w, cw: q.cw, nc: q.nc, vacias, marcos });
      x += q.w;
    }
    if (d.pie) ponTexto(textos, W / 2, 186, str(d.pie), { ancla: 'middle', tam: 12 });
    return { tipo: 'matrices', d, textos, cajas, tam };
  }
  function dibMatrices(g) {
    let s = '';
    for (const c of g.cajas) {
      const a = c.xc - 2, b = c.xc + c.cw * c.nc + 2, y0 = c.y0 - 2, y1 = c.y0 + c.h + 2;
      s += `<path d="M${n2(a + 6)} ${n2(y0)}H${n2(a)}V${n2(y1)}H${n2(a + 6)}M${n2(b - 6)} ${n2(y0)}H${n2(b)}V${n2(y1)}H${n2(b - 6)}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
      for (const m of c.marcos) s += `<rect x="${n2(m.x)}" y="${n2(m.y)}" width="${n2(m.w)}" height="${n2(m.h)}" rx="5" fill="${T.color(m.color)}" fill-opacity="0.1" stroke="${T.color(m.color)}" stroke-width="2"/>`;
      for (const v of c.vacias) s += rect(v.x, v.y, v.w, v.h, { discontinua: true, grosor: 1.2 });
    }
    return s;
  }
  const altMatrices = g => {
    const partes = (Array.isArray(g.d.bloques) && g.d.bloques.length ? g.d.bloques : [{ filas: [[1, 0], [0, 1]] }]).map(b => (typeof b === 'string' ? b : `${b.nombre ? `${b.nombre} = ` : ''}[${(b.filas || []).map(f => f.map(x => (celdaM(x).desde !== undefined ? '?' : txtM(x))).join(', ')).join('; ')}]`));
    return `Matrices: ${partes.join(' ')}${g.d.pie ? `. ${g.d.pie}` : ''}.`;
  };

  const OBJETOS = {
    anaquel: [geoAnaquel, dibAnaquel, g => `Anaquel de dos repisas (filas) y tres compartimientos (columnas: ${g.prods.join(', ')}), con ${g.celdas.map(q => `${q.n} en la fila ${q.f + 1}, columna ${q.c + 1}`).join('; ')}${g.marca ? `; resaltado el de la fila ${g.marca.f + 1}, columna ${g.marca.c + 1}` : ''}.`],
    pedido: [geoPedido, dibPedido, g => `Hoja del pedido de pan: ${g.pedidos.map(r => `${r[0]}, ${r[1]} de ${g.panes[0]} y ${r[2]} de ${g.panes[1]}`).join('; ')}; tarjeta de precios: ${g.panes.map((p, k) => `${p} ${g.precios[k]}`).join(', ')}.`],
    reja: [geoReja, dibReja, g => `Reja plegable de tienda entre dos postes, ${g.ap < 0.05 ? 'cerrada: sus rombos quedan planos, sin área' : 'abierta: sus rombos se estiran'}.`],
    cambio: [geoCambio, dibCambio, g => `Letrero de una casa de cambio: ${(g.d.renglones || []).join('; ') || 'soles a dólares'}.`],
    matrices: [geoMatrices, dibMatrices, altMatrices],
    bolsas: [geoBolsas, dibBolsas, g => `Tres bolsas de mezcla con sus gramos de quinua, kiwicha y cañihua: ${(g.d.filas || []).map((f, b) => `bolsa ${b + 1}, ${f.join(', ')}`).join('; ')}.`],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'anaquel'];
  function geometria(datos, estado = {}) { return de(datos)[0](datos || {}, estado || {}); }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${de(datos)[1](g)}${g.textos.map(texto).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos, estado = {}) {
    return geometria(datos, estado).textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-matriz', dibujar, alt, geometria, cabe, constantes: { W, H, M, AN } };
});
