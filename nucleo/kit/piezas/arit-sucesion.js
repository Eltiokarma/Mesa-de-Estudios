/*
 * Pieza «arit-sucesion» (1 dic 2026): los objetos de «Sucesiones y series numéricas»
 * (contenido/teoria/aritmetica/sucesiones-y-series.js; docs/etapa10/propuesta-aritmetica.md §2). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4). Cuatro objetos:
 *   'graderia'  la gradería del coliseo del colegio, de frente: una fila de asientos por término, la fila 1 abajo (la de
 *               adelante), cada fila arrimada a la pared de la izquierda. Con `copia`, la misma gradería girada se pone a
 *               continuación en cada fila, con asientos sin relleno: juntas forman un bloque de filas iguales.
 *               datos = { objeto: 'graderia', filas: [{ n, etiqueta?, cuenta?, tono?, salto? }], copia: [n por fila] }
 *               n: asientos de la fila; etiqueta: a la izquierda («fila 1»); cuenta: a la derecha («12» o segmentos);
 *               tono: 'o' (los asientos en naranja: un término), null (tinta) o 'hueco' (punteados: la fila que se pide);
 *               salto: true, una fila que no se dibuja (las de en medio), con «⋮».
 *               corte (opcional, sin copia): una fila de más de `corte` asientos dibuja los primeros corte − 3, un «⋯» en
 *               el lugar de dos asientos y el último; su cuenta dice cuántos son (lector en frío, 1 dic: con 57 asientos
 *               en una fila, todos quedaban como puntitos que no se contaban).
 *   'pilas'     la alcancía de Rosa: una pila de monedas por día, del día 1 a la derecha.
 *               datos = { objeto: 'pilas', pilas: [{ n, etiqueta, cuenta, tono, salto }], difs: [segmentos entre pilas],
 *               difs2: [segmentos entre difs] }. Una pila con tono 'hueco' va punteada y vacía, con su cuenta («?»).
 *   'cadena'    la cadena de avisos del colegio: un renglón de personas por nivel, el nivel 1 arriba; con más de 20
 *               personas el nivel va en renglones de 20 o menos (81 personas: 5 renglones), para que no se encimen. datos = { objeto: 'cadena', niveles: [{ n, etiqueta, cuenta,
 *               tono, salto }], factor: segmentos que van entre niveles («× 3») }.
 *   'barra'     la tira de chocolate que se parte: trozos seguidos, a una sola escala, con lo que falta punteado y una
 *               regla debajo. datos = { objeto: 'barra', max, trozos: [valor], falta: valor, rotulos: [segmentos de los
 *               primeros trozos], marca: { valor, texto } (una raya arriba: el límite o una meta), regla: paso }.
 *   En todos: letrero (una línea arriba) y pie (una línea abajo), como segmentos [[texto, color?, peso?], …].
 * Afirmación de la figura: cada asiento, moneda o persona dibujado es uno contado (12 asientos son 12 dibujos), salvo en
 * una fila con `corte`, que se ve cortada por el «⋯» y lleva su cuenta; en la
 * tira, cada trozo mide su valor con la misma regla. Lo que se pide va punteado o con «?», sin color.
 * Fidelidad: una sola escala por figura (todos los asientos del mismo tamaño, todas las monedas del mismo grosor, todas
 * las personas del mismo tamaño, una regla común en la tira). Nada se estira para que quepa un rótulo.
 * Colores (los de la unidad, def.colores): los términos en naranja (o); la copia, lo que falta y lo pedido en tinta,
 * punteados o sin relleno. Las cuentas y rótulos llevan el color que pidan los datos. Nunca verde.
 * estado = {} (sin pasos). Función pura: sin ids, sin azar, sin reloj. Lienzo de 320 de ancho.
 * geometria(datos) da las cajas de todo lo dibujado (objetos y textos), para la prueba numérica de encuadre.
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
  const W = 320, M = 4, TAM = 14, X0 = 8, X1 = 312, LIN = 20;
  const n2 = T.n;
  const entero = x => Math.max(0, Math.floor(+x || 0));
  const segsDe = x => (x === undefined || x === null || x === '' ? null : typeof x === 'string' || typeof x === 'number' ? [[String(x)]] : x);
  const segsAncho = (segs, tam = TAM) => segs.reduce((a, s) => a + T.ancho(s[0], tam, s[2] || 400), 0);
  const plano = segs => segs.map(z => z[0]).join('');
  function texto(x, y, segs, o = {}) {
    const tam = o.tam || TAM, ancla = o.ancla || 'start';
    const spans = segs.map(([t, c, p]) => `<tspan fill="${T.color(c)}"${p && p !== 400 ? ` font-weight="${p}"` : ''}>${T.esc(t)}</tspan>`).join('');
    return `<text class="kit-txt" x="${n2(x)}" y="${n2(y)}" font-size="${tam}"${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${spans}</text>`;
  }
  const colorDe = t => (t === 'o' || t === 'i' || t === 'f' || t === 'h' ? `var(--c-${t})` : 'currentColor');

  // Cajas comunes: textos (con su ancla) y objetos.
  function lienzo(d) {
    const textos = [], objetos = [], rot = [];
    const tx = (que, x, y, segs, o = {}) => {
      const tam = o.tam || TAM, w = segsAncho(segs, tam), xa = o.ancla === 'middle' ? x - w / 2 : o.ancla === 'end' ? x - w : x;
      textos.push({ que, txt: plano(segs), x0: xa, x1: xa + w, y0: y - tam * 0.8, y1: y + tam * 0.25 });
      rot.push({ x, y, segs, o });
    };
    const letrero = segsDe(d.letrero), pie = segsDe(d.pie);
    let yA = M;
    if (letrero) { tx('letrero', X0, M + 14, letrero); yA += LIN + 2; }
    return { textos, objetos, rot, tx, yA, pie };
  }
  function cerrarPie(L, yFin) {
    let H = yFin;
    if (L.pie) { L.tx('pie', W / 2, yFin + 16, L.pie, { ancla: 'middle' }); H = yFin + LIN + 2; }
    return Math.round(H + M + 2);
  }

  // ---------------- Gradería ----------------
  function geoGraderia(d) {
    const L = lienzo(d);
    const filas = (d.filas || []).map(f => Object.assign({}, f, { n: entero(f.n) }));
    const copia = Array.isArray(d.copia) ? d.copia.map(entero) : null;
    const etiq = filas.map(f => segsDe(f.etiqueta)), cuenta = filas.map(f => segsDe(f.cuenta));
    const anchoEt = Math.max(0, ...etiq.map(s => (s ? segsAncho(s, 13) : 0)));
    const anchoCu = Math.max(0, ...cuenta.map(s => (s ? segsAncho(s, 13) : 0)));
    const xA = X0 + (anchoEt ? anchoEt + 8 : 0) + 4;           // la pared
    const xFin = X1 - (anchoCu ? anchoCu + 8 : 0);
    const corte = !copia && d.corte >= 4 ? Math.floor(d.corte) : 0;
    const cortada = f => corte && !f.salto && f.n > corte;
    const largo = filas.map((f, i) => (f.salto ? 0 : cortada(f) ? corte : f.n + (copia ? copia[i] || 0 : 0)));
    const maxL = Math.max(1, ...largo);
    const nf = Math.max(1, filas.length);
    let s = Math.min(20, (xFin - xA - 4) / maxL, 150 / nf);
    s = Math.max(3, s);
    const conTexto = etiq.some(Boolean) || cuenta.some(Boolean) || filas.some(f => f.salto);
    const pasoY = Math.max(s + 4, conTexto ? 17 : 0);
    const alto = nf * pasoY;
    const yTop = L.yA + 2;
    const asientos = [], escalones = [];
    filas.forEach((f, i) => {
      const fila = nf - 1 - i;                                  // la fila 1 abajo
      const yb = yTop + fila * pasoY + pasoY - 2;
      const y = yb - s;
      if (etiq[i]) L.tx(`etiqueta ${plano(etiq[i])}`, xA - 8, yb - Math.max(0, (s - 10) / 2), etiq[i], { ancla: 'end', tam: 13 });
      if (f.salto) {
        L.tx('salto', xA + 14, yb - 1, [['⋮']]);
        return;
      }
      const lc = copia ? copia[i] || 0 : 0;
      const tipo = f.tono === 'hueco' ? 'hueco' : 'lleno';
      if (cortada(f)) {
        for (let j = 0; j < corte - 3; j++) asientos.push({ x: xA + 2 + j * s, y, s, tipo, tono: f.tono });
        L.tx('corte', xA + 2 + (corte - 2) * s, yb - 1, [['⋯']], { ancla: 'middle', tam: 12 });
        asientos.push({ x: xA + 2 + (corte - 1) * s, y, s, tipo, tono: f.tono, ultimo: true });
      } else for (let j = 0; j < f.n; j++) asientos.push({ x: xA + 2 + j * s, y, s, tipo, tono: f.tono });
      for (let j = 0; j < lc; j++) asientos.push({ x: xA + 2 + (f.n + j) * s, y, s, tipo: 'copia' });
      const x1 = xA + 2 + (cortada(f) ? corte : f.n + lc) * s;
      escalones.push({ x0: xA, x1: x1 + 2, y: yb + 1.5 });
      if (cortada(f)) {
        L.objetos.push({ que: `fila ${i + 1}`, x0: xA + 2, x1: xA + 2 + (corte - 3) * s, y0: y, y1: yb });
        L.objetos.push({ que: `fila ${i + 1} (último)`, x0: xA + 2 + (corte - 1) * s, x1, y0: y, y1: yb });
      } else L.objetos.push({ que: `fila ${i + 1}`, x0: xA + 2, x1, y0: y, y1: yb });
      if (cuenta[i]) L.tx(`cuenta ${plano(cuenta[i])}`, x1 + 8, yb - Math.max(0, (s - 10) / 2), cuenta[i], { tam: 13 });
    });
    const yFin = yTop + alto + 4;
    const H = cerrarPie(L, yFin);
    return Object.assign(L, { W, H, s, xA, yTop, yFin, asientos, escalones, filas, pasoY });
  }
  function asiento(a) {
    const { x, y, s } = a, w = s * 0.82, h = s * 0.82, x0 = x + (s - w) / 2, y0 = y + (s - h);
    const resp = h * 0.45;
    return `M${n2(x0)} ${n2(y0 + resp)}V${n2(y0 + 1)}Q${n2(x0)} ${n2(y0)} ${n2(x0 + 1)} ${n2(y0)}H${n2(x0 + w - 1)}Q${n2(x0 + w)} ${n2(y0)} ${n2(x0 + w)} ${n2(y0 + 1)}V${n2(y0 + resp)}Z`
      + `M${n2(x0)} ${n2(y0 + resp + 0.8)}H${n2(x0 + w)}V${n2(y0 + h)}H${n2(x0)}Z`;
  }
  function dibGraderia(g) {
    let s = `<path d="M${n2(g.xA)} ${n2(g.yTop - 2)}V${n2(g.yFin)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    for (const e of g.escalones) s += `<path d="M${n2(e.x0)} ${n2(e.y)}H${n2(e.x1)}" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55" stroke-linecap="round"/>`;
    const grupos = {};
    for (const a of g.asientos) { const k = a.tipo + '|' + (a.tono || ''); grupos[k] = (grupos[k] || '') + asiento(a); }
    for (const k of Object.keys(grupos)) {
      const [tipo, tono] = k.split('|');
      if (tipo === 'lleno') s += `<path class="su-asiento" d="${grupos[k]}" fill="${colorDe(tono)}" fill-opacity="0.3" stroke="${colorDe(tono)}" stroke-width="0.9"/>`;
      else if (tipo === 'copia') s += `<path class="su-copia" d="${grupos[k]}" fill="none" stroke="currentColor" stroke-width="0.9"/>`;
      else s += `<path class="su-hueco" d="${grupos[k]}" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="0.9" stroke-dasharray="1.6 1.4"/>`;
    }
    return s;
  }

  // ---------------- Pilas de monedas ----------------
  function geoPilas(d) {
    const L = lienzo(d);
    const pilas = (d.pilas || []).map(p => Object.assign({}, p, { n: entero(p.n) }));
    const difs = (d.difs || []).map(segsDe), difs2 = (d.difs2 || []).map(segsDe);
    const np = Math.max(1, pilas.length);
    const paso = (X1 - X0) / np, ancho = Math.min(34, paso - 6);
    const maxN = Math.max(1, ...pilas.map(p => (p.salto ? 0 : p.n)));
    const altoMax = 120, grosor = Math.min(7, altoMax / maxN);
    const yCuenta = L.yA + 14, yBase = yCuenta + 8 + maxN * grosor + 2;
    const monedas = [];
    pilas.forEach((p, i) => {
      const cx = X0 + paso * (i + 0.5);
      const cu = segsDe(p.cuenta), et = segsDe(p.etiqueta);
      if (p.salto) { L.tx('salto', cx, yBase - 10, [['…']], { ancla: 'middle' }); if (et) L.tx(`etiqueta ${plano(et)}`, cx, yBase + 18, et, { ancla: 'middle', tam: 12 }); return; }
      const h = p.n * grosor;
      for (let k = 0; k < p.n; k++) monedas.push({ x: cx - ancho / 2, y: yBase - (k + 1) * grosor, w: ancho, h: grosor, tipo: p.tono === 'hueco' ? 'hueco' : 'lleno', tono: p.tono });
      if (p.tono === 'hueco') monedas.push({ x: cx - ancho / 2, y: yBase - h, w: ancho, h, tipo: 'marco' });
      L.objetos.push({ que: `pila ${i + 1}`, x0: cx - ancho / 2, x1: cx + ancho / 2, y0: yBase - Math.max(h, 1), y1: yBase });
      if (cu) L.tx(`cuenta ${plano(cu)}`, cx, yBase - h - 5, cu, { ancla: 'middle', tam: 13 });
      if (et) L.tx(`etiqueta ${plano(et)}`, cx, yBase + 18, et, { ancla: 'middle', tam: 12 });
    });
    let yFin = yBase + 24;
    if (difs.some(Boolean)) {
      difs.forEach((s, i) => { if (s && i < np - 1) L.tx(`dif ${plano(s)}`, X0 + paso * (i + 1), yFin + 14, s, { ancla: 'middle', tam: 13 }); });
      yFin += LIN;
    }
    if (difs2.some(Boolean)) {
      difs2.forEach((s, i) => { if (s && i < np - 2) L.tx(`dif2 ${plano(s)}`, X0 + paso * (i + 1.5), yFin + 14, s, { ancla: 'middle', tam: 13 }); });
      yFin += LIN;
    }
    const H = cerrarPie(L, yFin);
    return Object.assign(L, { W, H, monedas, yBase, paso });
  }
  function dibPilas(g) {
    let s = `<path d="M${n2(X0)} ${n2(g.yBase + 1)}H${n2(X1)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
    const grupos = {};
    for (const m of g.monedas) {
      if (m.tipo === 'marco') { s += `<rect class="su-hueco" x="${n2(m.x)}" y="${n2(m.y)}" width="${n2(m.w)}" height="${n2(m.h)}" rx="2" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1" stroke-dasharray="2 2"/>`; continue; }
      if (m.tipo === 'hueco') continue;
      const k = m.tono || '';
      grupos[k] = (grupos[k] || '') + `M${n2(m.x)} ${n2(m.y + 0.4)}H${n2(m.x + m.w)}V${n2(m.y + m.h - 0.4)}H${n2(m.x)}Z`;
    }
    for (const k of Object.keys(grupos)) s += `<path class="su-moneda" d="${grupos[k]}" fill="${colorDe(k)}" fill-opacity="0.32" stroke="${colorDe(k)}" stroke-width="0.7"/>`;
    return s;
  }

  // ---------------- Cadena de avisos ----------------
  function geoCadena(d) {
    const L = lienzo(d);
    const niveles = (d.niveles || []).map(v => Object.assign({}, v, { n: entero(v.n) }));
    const factor = segsDe(d.factor);
    const etiq = niveles.map(v => segsDe(v.etiqueta)), cuenta = niveles.map(v => segsDe(v.cuenta));
    const anchoEt = Math.max(0, ...etiq.map(s => (s ? segsAncho(s, 13) : 0)));
    const anchoCu = Math.max(0, ...cuenta.map(s => (s ? segsAncho(s, 13) : 0)));
    const xA = X0 + anchoEt + 8, xB = X1 - (anchoCu ? anchoCu + 8 : 0);
    const renglones = niveles.map(v => (v.salto ? 1 : Math.max(1, Math.ceil(v.n / 20))));
    const porRenglon = niveles.map((v, i) => (v.salto ? 0 : Math.ceil(v.n / renglones[i])));
    const maxPR = Math.max(1, ...porRenglon);
    const totalR = renglones.reduce((a, b) => a + b, 0);
    let s = Math.min(18, (xB - xA) / maxPR, 150 / totalR);
    s = Math.max(4, s);
    const SEP = factor ? 16 : 6;
    const personas = [];
    let y = L.yA + 4;
    niveles.forEach((v, i) => {
      const hN = renglones[i] * s;
      const yc = y + hN / 2;
      if (etiq[i]) L.tx(`etiqueta ${plano(etiq[i])}`, X0, yc + 4, etiq[i], { tam: 13 });
      if (v.salto) { L.tx('salto', (xA + xB) / 2, yc + 4, [['⋮']], { ancla: 'middle' }); }
      else {
        for (let k = 0; k < v.n; k++) {
          const fila = Math.floor(k / porRenglon[i]), col = k % porRenglon[i];
          const enFila = Math.min(porRenglon[i], v.n - fila * porRenglon[i]);
          const x0 = (xA + xB) / 2 - enFila * s / 2;
          personas.push({ x: x0 + col * s, y: y + fila * s, s, tono: v.tono });
        }
        const w = Math.min(porRenglon[i], v.n) * s;
        L.objetos.push({ que: `nivel ${i + 1}`, x0: (xA + xB) / 2 - w / 2, x1: (xA + xB) / 2 + w / 2, y0: y, y1: y + hN });
        if (cuenta[i]) L.tx(`cuenta ${plano(cuenta[i])}`, X1, yc + 4, cuenta[i], { ancla: 'end', tam: 13 });
      }
      y += hN;
      if (i < niveles.length - 1) {
        if (factor) L.tx(`factor ${i}`, xA + 2, y + 12, factor, { tam: 12 });
        y += SEP;
      }
    });
    const H = cerrarPie(L, y + 4);
    return Object.assign(L, { W, H, personas });
  }
  function persona(p) {
    const { x, y, s } = p, cx = x + s / 2, r = s * 0.2;
    return `M${n2(cx - r)} ${n2(y + s * 0.26)}A${n2(r)} ${n2(r)} 0 1 0 ${n2(cx + r)} ${n2(y + s * 0.26)}A${n2(r)} ${n2(r)} 0 1 0 ${n2(cx - r)} ${n2(y + s * 0.26)}Z`
      + `M${n2(x + s * 0.14)} ${n2(y + s * 0.95)}Q${n2(x + s * 0.14)} ${n2(y + s * 0.5)} ${n2(cx)} ${n2(y + s * 0.5)}Q${n2(x + s * 0.86)} ${n2(y + s * 0.5)} ${n2(x + s * 0.86)} ${n2(y + s * 0.95)}Z`;
  }
  function dibCadena(g) {
    const grupos = {};
    for (const p of g.personas) { const k = p.tono || ''; grupos[k] = (grupos[k] || '') + persona(p); }
    let s = '';
    for (const k of Object.keys(grupos)) {
      if (k === 'hueco') s += `<path class="su-hueco" d="${grupos[k]}" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="0.8" stroke-dasharray="1.5 1.3"/>`;
      else s += `<path class="su-persona" d="${grupos[k]}" fill="${colorDe(k)}" fill-opacity="0.35" stroke="${colorDe(k)}" stroke-width="0.8"/>`;
    }
    return s;
  }

  // ---------------- Tira de chocolate ----------------
  function geoBarra(d) {
    const L = lienzo(d);
    const trozos = (d.trozos || []).map(x => Math.max(0, +x || 0));
    const falta = Math.max(0, +d.falta || 0);
    const total = trozos.reduce((a, b) => a + b, 0) + falta;
    const max = Math.max(+d.max || 0, total, 1e-9);
    const esc = (X1 - X0 - 4) / max;
    const marca = d.marca && Number.isFinite(+d.marca.valor) ? { x: X0 + 2 + +d.marca.valor * esc, segs: segsDe(d.marca.texto) } : null;
    const yRot = L.yA + 14, hayRot = (d.rotulos || []).some(Boolean);
    const yB = L.yA + (hayRot ? 22 : 4) + (marca && marca.segs && !hayRot ? 18 : 0), hB = 30;
    const piezas = [];
    let x = X0 + 2;
    trozos.forEach((t, i) => { piezas.push({ x, w: t * esc, i }); x += t * esc; });
    if (falta > 0) piezas.push({ x, w: falta * esc, hueco: true });
    L.objetos.push({ que: 'tira', x0: X0 + 2, x1: X0 + 2 + total * esc, y0: yB, y1: yB + hB });
    (d.rotulos || []).forEach((r, i) => {
      const sg = segsDe(r);
      if (sg && piezas[i] && !piezas[i].hueco) L.tx(`rótulo ${i}`, piezas[i].x + piezas[i].w / 2, yRot, sg, { ancla: 'middle', tam: 12 });
    });
    if (marca && marca.segs) L.tx('marca', Math.min(X1 - 2, marca.x), hayRot ? yB - 26 + 14 : yRot, marca.segs, { ancla: 'end', tam: 12 });
    const paso = +d.regla || 0;
    const marcasRegla = [];
    let yFin = yB + hB + 6;
    if (paso > 0) {
      for (let v = 0; v <= max + 1e-9; v += paso) {
        const xv = X0 + 2 + v * esc;
        marcasRegla.push(xv);
        L.tx(`regla ${v}`, xv, yFin + 18, [[Kit.formatear(Math.round(v * 1000) / 1000, 3)]], { ancla: v === 0 ? 'start' : 'middle', tam: 12 });
      }
      yFin += 24;
    }
    const H = cerrarPie(L, yFin);
    return Object.assign(L, { W, H, piezas, yB, hB, marca, marcasRegla, esc });
  }
  function dibBarra(g) {
    let s = '';
    for (const p of g.piezas) {
      if (p.hueco) { s += `<rect class="su-hueco" x="${n2(p.x)}" y="${n2(g.yB)}" width="${n2(p.w)}" height="${n2(g.hB)}" rx="2" fill="none" stroke="currentColor" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="3 2"/>`; continue; }
      s += `<rect class="su-trozo" x="${n2(p.x)}" y="${n2(g.yB)}" width="${n2(Math.max(0.3, p.w))}" height="${n2(g.hB)}" rx="2" fill="var(--c-o)" fill-opacity="${p.i % 2 ? 0.18 : 0.34}" stroke="var(--c-o)" stroke-width="1"/>`;
      // Las ranuras de la tableta: una raya cada 12 px dentro del trozo.
      for (let xr = p.x + 12; xr < p.x + p.w - 4; xr += 12) s += `<path d="M${n2(xr)} ${n2(g.yB + 5)}V${n2(g.yB + g.hB - 5)}" stroke="var(--c-o)" stroke-opacity="0.35" stroke-width="0.8"/>`;
    }
    if (g.marca) s += `<path class="su-marca" d="M${n2(g.marca.x)} ${n2(g.yB - 6)}V${n2(g.yB + g.hB + 4)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"/>`;
    if (g.marcasRegla.length) {
      const y = g.yB + g.hB + 6;
      s += `<path d="M${n2(g.marcasRegla[0])} ${n2(y)}H${n2(g.marcasRegla[g.marcasRegla.length - 1])}" stroke="currentColor" stroke-width="1"/>`;
      for (const xv of g.marcasRegla) s += `<path d="M${n2(xv)} ${n2(y)}V${n2(y + 5)}" stroke="currentColor" stroke-width="1"/>`;
    }
    return s;
  }

  const GEO = { graderia: geoGraderia, pilas: geoPilas, cadena: geoCadena, barra: geoBarra };
  const DIB = { graderia: dibGraderia, pilas: dibPilas, cadena: dibCadena, barra: dibBarra };
  function geometria(datos) {
    const d = datos || {};
    const f = GEO[d.objeto];
    if (!f) throw new Error(`arit-sucesion: objeto desconocido ${d.objeto}`);
    return Object.assign(f(d), { objeto: d.objeto });
  }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos);
    let s = DIB[g.objeto](g);
    for (const r of g.rot) s += texto(r.x, r.y, r.segs, r.o);
    return T.svg(W, g.H, `<g class="kit-objeto" data-objeto="${g.objeto}" data-prueba="si">${s}</g>`, { alt: alt(datos, estado) });
  }
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  function alt(datos) {
    const d = datos || {};
    if (d.alt) return d.alt;
    const lista = xs => xs.map(x => (x.salto ? '…' : x.tono === 'hueco' ? '?' : String(entero(x.n)))).join(', ');
    if (d.objeto === 'graderia') return `Gradería de ${pl((d.filas || []).length, 'fila', 'filas')} de asientos, de adelante hacia atrás: ${lista(d.filas || [])}${d.copia ? '; al lado, la misma gradería girada' : ''}.`;
    if (d.objeto === 'pilas') return `Pilas de monedas de la alcancía, una por día: ${lista(d.pilas || [])}.`;
    if (d.objeto === 'cadena') return `Cadena de avisos por niveles, de arriba abajo: ${lista(d.niveles || [])} personas.`;
    if (d.objeto === 'barra') return `Tira de chocolate partida en ${pl((d.trozos || []).length, 'trozo', 'trozos')}, cada uno más chico que el anterior${d.falta ? ', con lo que falta punteado' : ''}.`;
    return 'Figura de una sucesión.';
  }

  return { id: 'arit-sucesion', dibujar, alt, geometria, constantes: { W, M, X0, X1 } };
});
