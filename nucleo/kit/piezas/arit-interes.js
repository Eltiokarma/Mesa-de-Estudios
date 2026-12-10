/*
 * Pieza «arit-interes» (10 dic 2026, etapa 15): los objetos de «Interés y descuento», dibujados por la sesión como
 * prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/aritmetica/interes-y-descuento.js
 * (docs/etapa15/propuesta-aritmetica.md §2).
 *
 * Afirmación de la figura: el dinero se lee en su documento (la libreta, el aviso, la letra) y el tiempo en una línea;
 * lo que se pide va con «?» hasta resolver.
 *
 * Una figura apila una o más escenas: datos = { escenas: [escena, …], nota } o una sola escena en `escena` (con sus
 * campos al mismo nivel). Escenas:
 *   libreta { titulo, lineas: [texto, …], columnas: [texto, …], filas: [{ t, monto, desde } | { celdas: [c, …], desde }],
 *             filasMax, pie: [{ t, monto, negrita, desde }] }: la libreta de ahorros. Sin columnas, cada fila es un texto
 *             a la izquierda y su monto a la derecha; con columnas, las celdas van centradas. filasMax reserva el alto
 *             para ese número de filas (el alto no cambia al sumar años en el juego).
 *   aviso   { lineas: [texto, …] }: el aviso pegado en la ventanilla; la primera línea va grande.
 *   letra   { titulo, monto, lineas: [texto, …] }: la letra de cambio, con su valor arriba a la derecha y la firma.
 *   tiempo  { titulo, min, max, cada, ticks: [{ x, t }], marcas: [{ x, t, t2, papel, hueco, desde }],
 *             tramo: { de, a, t, papel, desde } }: la línea del tiempo. Cada marca es un punto con su rótulo arriba (una
 *             o dos líneas), unido por una guía; los rótulos se corren para no pisarse. tramo resalta un intervalo y lo
 *             nombra abajo. ticks: marcas con texto propio (fechas); sin ticks, números de min a max cada `cada`.
 *   barras  { barras: [{ rotulo, texto, partes: [{ valor, papel, tenue }], desde }], max }: barras a la misma escala.
 *   tabla   { columnas: [texto, …], filas: [[celda, …], …] }: una tabla.
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato .... naranja (o): el capital y el valor nominal
 *   factor .. turquesa (i): la tasa y su factor
 *   seguro .. violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ... gris: lo que ya no cuenta
 *   (sin papel) tinta: el tiempo, el interés, el monto, el descuento y el valor actual cuando son datos. Sin verde ni carmín.
 * estado = { corte }: se ve lo que tiene desde ≤ corte. El alto no cambia con el estado.
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Todo texto lo trae quien llama.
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
  const W = 320, M = 4, TAM = 15, NOTA = 22, TENUE = 0.45;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  // Un texto con su papel: { t, papel } o 'texto'.
  const rot = (x, y, c, o = {}) => { const z = norm(c); if (!z || z.t === '' || z.t === undefined) return ''; return g(z.papel === 'seguro' ? 'seguro' : z.papel === 'tenue' ? 'tenue' : undefined, txt(x, y, z.t, Object.assign({ color: tok(z.papel), peso: tok(z.papel) ? 700 : (o.peso || 400) }, o))); };
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const linea = (x1, y1, x2, y2, o = {}) => `<line${o.caja ? CAJA : ''} x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${o.c || 'currentColor'}" stroke-width="${o.w || 2}"${o.op ? ` stroke-opacity="${o.op}"` : ''}${o.da ? ' stroke-dasharray="5 4"' : ''} stroke-linecap="round"/>`;
  const marco = (x, y, w, h, o = {}) => `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.rx === undefined ? 8 : o.rx}" fill="currentColor" fill-opacity="${o.fondo === undefined ? 0.04 : o.fondo}" stroke="currentColor" stroke-width="${o.w || 1.8}"${o.da ? ' stroke-dasharray="6 4"' : ''}/>`;
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };

  // ---------- Libreta de ahorros ----------
  const FILA = 22;
  function libreta(d, y0, corte) {
    const x0 = M + 2, x1 = W - M - 2, tx = x0 + 26, tr = x1 - 10;
    let y = y0 + 6, s = '';
    if (d.titulo) { s += rot(tx, y + 16, d.titulo, { peso: 700, min: tx, max: tr }); y += 24; }
    for (const l of d.lineas || []) { if (ve(norm(l), corte)) s += rot(tx, y + 16, l, { min: tx, max: tr }); y += 21; }
    const filas = d.filas || [], nf = Math.max(filas.length, d.filasMax || 0), cols = d.columnas;
    if (nf) {
      y += 5; s += linea(tx, y, tr, y, { w: 1.2, op: 0.6 });
      const nc = cols ? cols.length : 2, cw = (tr - tx) / nc;
      const celda = (c, j, yy, o = {}) => rot(tx + cw * (j + 0.5), yy, c, Object.assign({ ancla: 'middle', min: tx + cw * j + 1, max: tx + cw * (j + 1) - 1 }, o));
      if (cols) { cols.forEach((c, j) => { s += celda(c, j, y + 18, { peso: 700, tam: 14 }); }); y += 25; s += linea(tx, y, tr, y, { w: 1, op: 0.35 }); }
      filas.forEach((f, i) => {
        if (!ve(f.desde !== undefined ? f : null, corte)) return;
        const yy = y + 17 + i * FILA;
        if (cols) (Array.isArray(f) ? f : f.celdas).forEach((c, j) => { if (ve(norm(c), corte)) s += celda(c, j, yy); });
        else {
          s += rot(tx, yy, f.t, { min: tx, max: tr });
          const m = norm(f.monto); if (m && ve(m, corte)) s += rot(tr, yy, m, { ancla: 'end', min: tx, max: tr });
        }
      });
      y += nf * FILA + 3;
    }
    const pie = d.pie ? (Array.isArray(d.pie) ? d.pie : [d.pie]) : [];
    if (pie.length) {
      y += 3; s += linea(tx, y, tr, y, { w: 1.6 });
      pie.forEach((f, i) => {
        const yy = y + 19 + i * FILA;
        if (!ve(f.desde !== undefined ? f : null, corte)) return;
        s += rot(tx, yy, f.t, { min: tx, max: tr, peso: f.negrita ? 700 : 400 });
        const m = norm(f.monto); if (m && ve(m, corte)) s += rot(tr, yy, m, { ancla: 'end', min: tx, max: tr, peso: 700 });
      });
      y += pie.length * FILA + 4;
    }
    y += 6;
    // La libreta: tapa con anillado a la izquierda.
    let caja = marco(x0, y0 + 2, x1 - x0, y - y0 - 2);
    caja += linea(x0 + 19, y0 + 4, x0 + 19, y - 2, { w: 1, op: 0.4, caja: true });
    for (let yy = y0 + 16; yy < y - 8; yy += 20) caja += `<circle${CAJA} cx="${n(x0 + 10)}" cy="${n(yy)}" r="3.2" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
    return { alto: y - y0 + 4, svg: obj('libreta', caja + s) };
  }

  // ---------- Aviso de la ventanilla ----------
  function aviso(d, y0, corte) {
    const ls = d.lineas || [], x0 = M + 14, x1 = W - M - 14;
    let y = y0 + 12, s = '';
    ls.forEach((l, i) => { if (ve(norm(l), corte)) s += rot(W / 2, y + 18, l, { ancla: 'middle', peso: i === 0 ? 700 : 400, tam: i === 0 ? 17 : TAM, min: x0 + 8, max: x1 - 8 }); y += i === 0 ? 26 : 22; });
    y += 8;
    let caja = marco(x0, y0 + 4, x1 - x0, y - y0 - 4, { rx: 3, fondo: 0.07 });
    for (const px of [x0 + 9, x1 - 9]) caja += `<circle${CAJA} cx="${n(px)}" cy="${n(y0 + 13)}" r="2.6" fill="currentColor" fill-opacity="0.5" stroke="currentColor" stroke-width="1"/>`;
    return { alto: y - y0 + 6, svg: obj('aviso', caja + s) };
  }

  // ---------- Letra de cambio ----------
  function letra(d, y0, corte) {
    const x0 = M + 2, x1 = W - M - 2, tx = x0 + 12, tr = x1 - 12;
    let y = y0 + 8, s = '';
    s += rot(tx, y + 16, d.titulo || 'LETRA DE CAMBIO', { peso: 700, tam: 14, min: tx, max: tr });
    const m = norm(d.monto);
    if (m && ve(m, corte)) s += rot(tr, y + 16, m, { ancla: 'end', peso: 700, min: tx + 130, max: tr });
    y += 25; s += linea(tx, y, tr, y, { w: 1.2, op: 0.6 }); y += 3;
    for (const l of d.lineas || []) { if (ve(norm(l), corte)) s += rot(tx, y + 17, l, { min: tx, max: tr }); y += 21; }
    y += 6;
    // La firma: un garabato sobre su raya, abajo a la derecha.
    const fx = tr - 70, fy = y + 10, P = [[0, 0], [6, -8], [11, 2], [17, -9], [23, 1], [30, -6], [38, 0], [52, -3]];
    s += `<path d="M${P.map(([a, b]) => `${n(fx + a)} ${n(fy + b)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += linea(fx - 6, fy + 5, tr, fy + 5, { w: 1, op: 0.5 });
    y += 22;
    const caja = marco(x0, y0 + 2, x1 - x0, y - y0 - 2, { rx: 3 }) + `<rect${CAJA} x="${n(x0 + 4)}" y="${n(y0 + 6)}" width="${n(x1 - x0 - 8)}" height="${n(y - y0 - 10)}" rx="2" fill="none" stroke="currentColor" stroke-width="0.8" stroke-opacity="0.45"/>`;
    return { alto: y - y0 + 4, svg: obj('letra', caja + s) };
  }

  // ---------- Línea del tiempo ----------
  function tiempo(d, y0, corte) {
    const xa = M + 14, xb = W - M - 14, lo = +d.min || 0, hi = d.max === undefined ? 12 : +d.max;
    const X = v => xa + (v - lo) * (xb - xa) / Math.max(1e-9, hi - lo);
    let y = y0 + 2, s = '';
    if (d.titulo) { s += rot(M + 2, y + 16, d.titulo, { peso: 700, tam: 14 }); y += 24; }
    const marcas = (d.marcas || []).slice().sort((a, b) => a.x - b.x);
    const dos = marcas.some(m => m.t2 !== undefined && m.t2 !== null);
    // Los rótulos se corren, sin cambiar de orden, hasta no pisarse (10 de aire). Si alguno quedaría lejos de su punto
    // (más de 14 px; lector en frío, 10 dic: «letra 2» sobre el 9 con su punto en el 6), van en dos filas alternadas.
    const ws = marcas.map(m => Math.max(T.ancho(tt(m.t), TAM, 700), dos ? T.ancho(tt(m.t2), TAM, 400) : 0));
    // correr(items): items = [{ x, w }] en orden; los corre hasta que no se pisen, sin cambiar el orden.
    const correr = items => {
      const c = items.map(it => it.x);
      for (let k = 0; k < c.length; k++) c[k] = Math.max(c[k], (k ? c[k - 1] + items[k - 1].w / 2 + 10 : M + 2) + items[k].w / 2);
      for (let k = c.length - 1; k >= 0; k--) c[k] = Math.min(c[k], (k < c.length - 1 ? c[k + 1] - items[k + 1].w / 2 - 10 : W - M - 2) - items[k].w / 2);
      return c;
    };
    const todos = marcas.map((_, i) => i), cx = correr(todos.map(i => ({ x: X(marcas[i].x), w: ws[i] })));
    let filas = cx.some((c, i) => Math.abs(c - X(marcas[i].x)) > 14) ? 2 : 1, fila = marcas.map((_, i) => (filas === 2 ? i % 2 : 0));
    if (filas === 2) {
      // Dos filas: cada fila se corre aparte. Si una guía de la fila de arriba cruza un rótulo de la de abajo, se vuelve
      // a una sola fila (puntos muy juntos al borde).
      const dosF = todos.map(i => X(marcas[i].x));
      for (const r of [0, 1]) { const idx = todos.filter(i => fila[i] === r), c = correr(idx.map(i => ({ x: X(marcas[i].x), w: ws[i] }))); idx.forEach((i, k) => { dosF[i] = c[k]; }); }
      const cruza = todos.some(i => fila[i] === 1 && todos.some(j => fila[j] === 0 && Math.abs((dosF[i] + X(marcas[i].x)) / 2 - dosF[j]) < ws[j] / 2 + 4));
      if (cruza) { filas = 1; fila = marcas.map(() => 0); } else todos.forEach(i => { cx[i] = dosF[i]; });
    }
    const altoF = dos ? 38 : 19, yL1s = [y + 15 + (filas - 1) * (altoF + 4), y + 15];
    const yBase = yL1s[0] + (dos ? 19 : 0), yA = yBase + 30;
    s += linea(xa, yA, xb, yA, { w: 2 });
    const ticks = d.ticks || (() => { const o = [], c = +d.cada || 1; for (let v = lo; v <= hi + 1e-9; v += c) o.push({ x: v, t: String(Math.round(v * 100) / 100).replace('.', ',') }); return o; })();
    for (const k of ticks) { s += linea(X(k.x), yA - 4, X(k.x), yA + 4, { w: 1.2 }); s += txt(X(k.x), yA + 20, k.t, { ancla: 'middle', tam: 14 }); }
    const tr = d.tramo;
    if (tr && ve(tr, corte)) {
      s += g(tr.papel, `<line x1="${n(X(tr.de))}" y1="${n(yA)}" x2="${n(X(tr.a))}" y2="${n(yA)}" stroke="${col(tr.papel)}" stroke-width="6" stroke-opacity="0.55" stroke-linecap="butt"/>`);
      if (tr.t) s += rot((X(tr.de) + X(tr.a)) / 2, yA + 41, { t: tr.t, papel: tr.papel }, { ancla: 'middle', tam: 14 });
    }
    marcas.forEach((m, i) => {
      if (!ve(m, corte)) return;
      const c = col(m.papel), px = X(m.x);
      const yL1 = yL1s[fila[i]], yL2 = yL1 + 19;
      let z = `<line x1="${n(cx[i])}" y1="${n((dos ? yL2 : yL1) + 8)}" x2="${n(px)}" y2="${n(yA - 7)}" stroke="${c}" stroke-width="1.2" stroke-opacity="0.7" stroke-linecap="round"/>`
        + `<circle cx="${n(px)}" cy="${n(yA)}" r="4.5" fill="${m.hueco ? 'none' : c}" stroke="${c}" stroke-width="1.8"/>`;
      z += txt(cx[i], yL1, tt(m.t), { ancla: 'middle', peso: 700, color: tok(m.papel) });
      if (dos && tt(m.t2)) z += txt(cx[i], yL2, tt(m.t2), { ancla: 'middle', color: tok(m.papel) });
      s += g(m.papel, z);
    });
    return { alto: yA + (tr ? 50 : 28) - y0, svg: obj('tiempo', s) };
  }

  // ---------- Barras a la misma escala ----------
  function barras(d, y0, corte) {
    const bs = d.barras || [], x0 = M + 4, wMax = W - 2 * M - 8;
    const total = b => (b.partes || []).reduce((a, p) => a + Math.max(0, +p.valor || 0), 0);
    const max = +d.max || Math.max(1, ...bs.map(total));
    let s = '';
    bs.forEach((b, i) => {
      const y = y0 + i * 46;
      if (!ve(b.desde !== undefined ? b : null, corte)) return;
      s += rot(x0, y + 16, b.rotulo, { peso: 700, tam: 14 });
      const tx = norm(b.texto); if (tx && ve(tx, corte)) s += rot(W - M - 4, y + 16, tx, { ancla: 'end', min: x0 + T.ancho(tt(b.rotulo), 14, 700) + 8 });
      let x = x0;
      for (const p of b.partes || []) {
        const w = Math.max(0, +p.valor || 0) / max * wMax;
        if (w > 0.2) s += `<rect${CAJA} x="${n(x)}" y="${n(y + 24)}" width="${n(w)}" height="14" rx="2" fill="${col(p.papel)}" fill-opacity="${p.tenue ? 0.12 : p.papel ? 0.45 : 0.3}" stroke="${col(p.papel)}" stroke-width="1.4"${p.tenue ? ' stroke-dasharray="4 3"' : ''}/>`;
        x += w;
      }
    });
    return { alto: bs.length * 46 + 2, svg: obj('barras', s) };
  }

  // ---------- Tabla ----------
  function tabla(d, y0, corte) {
    const cs = d.columnas || [], nc = Math.max(1, cs.length), cw = (W - 2 * M) / nc, fs = d.filas || [];
    let s = '';
    cs.forEach((c, j) => { s += rot(M + cw * (j + 0.5), y0 + 18, c, { ancla: 'middle', peso: 700, tam: 14, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    s += linea(M + 2, y0 + 26, W - M - 2, y0 + 26, { w: 1.2, op: 0.6 });
    fs.forEach((f, i) => {
      if (!ve(f.desde !== undefined ? f : null, corte)) return;
      (Array.isArray(f) ? f : f.celdas).forEach((c, j) => { if (ve(norm(c), corte)) s += rot(M + cw * (j + 0.5), y0 + 48 + i * 26, c, { ancla: 'middle', peso: j === 0 ? 700 : 400, min: M + cw * j + 1, max: M + cw * (j + 1) - 1 }); });
    });
    return { alto: 32 + fs.length * 26 + 4, svg: obj('tabla', s) };
  }

  const DIB = { libreta, aviso, letra, tiempo, barras, tabla };
  const escenasDe = d => (Array.isArray(d.escenas) ? d.escenas : d.escena ? [d] : []);
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  function dibujar(d, e = {}) {
    const corte = e.corte || 0;
    let y = M, s = '';
    for (const es of escenasDe(d)) {
      const f = DIB[es.escena];
      if (!f) continue;
      const r = f(es, y, corte);
      s += r.svg; y += r.alto + 2;
    }
    notasDe(d).forEach(x0 => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, y + 16, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); y += NOTA; });
    return T.svg(W, Math.max(y + M, 40), s, { alt: alt(d) });
  }
  function geometria(d) { return { alto: +dibujar(d).match(/viewBox="0 0 320 ([\d.]+)"/)[1] }; }

  // ---------- Texto alternativo ----------
  function altEscena(x) {
    switch (x.escena) {
      case 'libreta': return `Libreta de ahorros${x.titulo ? ` «${tt(x.titulo)}»` : ''}: ${(x.lineas || []).map(tt).concat((x.filas || []).map(f => (f.celdas || (Array.isArray(f) ? f : [f.t, f.monto])).map(tt).filter(Boolean).join(' ')), (Array.isArray(x.pie) ? x.pie : x.pie ? [x.pie] : []).map(f => `${tt(f.t)} ${tt(f.monto)}`)).filter(Boolean).join('; ')}`;
      case 'aviso': return `Aviso pegado en la ventanilla: ${(x.lineas || []).map(tt).join('; ')}`;
      case 'letra': return `Letra de cambio por ${tt(x.monto) || '?'}: ${(x.lineas || []).map(tt).join('; ')}`;
      case 'tiempo': return `Línea del tiempo${x.titulo ? ` (${tt(x.titulo)})` : ''}: ${(x.marcas || []).map(m => [tt(m.t), tt(m.t2)].filter(Boolean).join(', ')).join('; ')}${x.tramo && x.tramo.t ? `; ${tt(x.tramo.t)}` : ''}`;
      case 'barras': return `Barras a la misma escala: ${(x.barras || []).map(b => `${tt(b.rotulo)} ${tt(b.texto)}`).join('; ')}`;
      case 'tabla': return `Tabla con las columnas ${(x.columnas || []).map(tt).join(', ')}: ${(x.filas || []).map(f => (Array.isArray(f) ? f : f.celdas).map(tt).join(', ')).join('; ')}`;
      default: return '';
    }
  }
  function alt(d) {
    const partes = [];
    for (const x of escenasDe(d)) partes.push(altEscena(x));
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.filter(Boolean).join('. ') || 'Documentos de un problema de interés y descuento') + '.';
  }

  return { id: 'arit-interes', dibujar, alt, geometria, PAPELES };
});
