/*
 * Pieza «arit-encomienda» (10 dic 2026, etapa 17): los objetos de «Lógica proposicional», dibujados por la sesión como
 * prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/aritmetica/logica-proposicional.js
 * (docs/etapa17/propuesta-aritmetica.md §2).
 *
 * Afirmación de la figura: cada caja muestra lo que tiene (etiqueta, sello, cinta); una frase sobre la caja se revisa
 * mirándola. Lo que se pide va con «?» o no va, hasta resolver.
 *
 * Una figura apila una o más escenas: datos = { escenas: [escena, …], nota } o una sola escena en `escena` (con sus
 * campos al mismo nivel). Escenas:
 *   cajas   { cajas: [{ nombre, etiqueta, sello, cinta, funda, marca, desde }], porFila }: cajas de encomienda vistas de
 *             frente. etiqueta: un rectángulo con renglones (naranja); sello: un círculo con un visto (turquesa); cinta: una
 *             banda oscura que cierra la tapa (tinta). funda: true tapa la caja con una funda rayada (no se ve qué tiene).
 *             nombre va debajo; marca ({ t, papel, desde } o texto), debajo del nombre («pasa», «no pasa»).
 *   papel   { tipo: 'cartel' | 'nota', lineas: [texto | { t, papel, desde }, …] }: el cartel de la agencia (centrado, con
 *             dos tornillos) o una nota escrita a mano (con la esquina doblada). Hasta cuatro renglones.
 *   tabla   { columnas: [{ t, papel }], filas: [[celda, …], …], fila }: tabla de verdad. celda: 'V' | { t, papel, desde,
 *             marco }. fila: índice (o lista) de la fila que se mira. marco: true rodea la celda.
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   p ....... naranja (o): la proposición p y la etiqueta
 *   q ....... turquesa (i): la proposición q y el sello
 *   seguro .. violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ... gris: lo que ya no cuenta
 *   (sin papel) tinta: r y la cinta, los valores V y F que son datos. Sin verde ni carmín.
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
  const PAPELES = { p: 'o', q: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  const rot = (x, y, c, o = {}) => { const z = norm(c); if (!z || z.t === '') return ''; return g(z.papel === 'seguro' ? 'seguro' : z.papel === 'tenue' ? 'tenue' : undefined, txt(x, y, z.t, Object.assign({ color: tok(z.papel), peso: tok(z.papel) ? 700 : (o.peso || 400) }, o))); };
  const obj = (nombre, s) => `<g class="kit-objeto" data-objeto="${nombre}" data-prueba="si">${s}</g>`;
  const P = pts => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${n(a)} ${n(b)}`).join('');

  // ---------- Una caja de encomienda (x, y: esquina de arriba a la izquierda de su cara de frente; e: escala) ----------
  function caja(c, x, y, e) {
    const bw = 58 * e, bh = 42 * e, k = 10 * e, st = 'stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"';
    let s = '';
    if (c.funda) {
      // La funda: un bulto rayado, sin nada de lo que la caja tiene.
      s += `<path${CAJA} d="${P([[x - 3, y + bh], [x - 3, y - k + 2], [x + 6, y - k - 3], [x + bw + k - 2, y - k - 3], [x + bw + k + 3, y - k + 4], [x + bw + k + 3, y + bh - k + 2], [x + bw + 3, y + bh]])}Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-dasharray="5 3" stroke-linejoin="round"/>`;
      for (let i = 1; i <= 4; i++) { const xx = x + (bw + k) * i / 5; s += `<line${CAJA} x1="${n(xx)}" y1="${n(y - k + 3)}" x2="${n(xx - 8 * e)}" y2="${n(y + bh - 3)}" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.55"/>`; }
      return s;
    }
    // Cara de arriba, cara lateral y cara de frente.
    s += `<path${CAJA} d="${P([[x, y], [x + k, y - k], [x + bw + k, y - k], [x + bw, y]])}Z" fill="currentColor" fill-opacity="0.05" ${st}/>`;
    s += `<path${CAJA} d="${P([[x + bw, y], [x + bw + k, y - k], [x + bw + k, y + bh - k], [x + bw, y + bh]])}Z" fill="currentColor" fill-opacity="0.14" ${st}/>`;
    s += `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(bw)}" height="${n(bh)}" fill="currentColor" fill-opacity="0.08" ${st}/>`;
    const cx = x + bw / 2;
    if (c.cinta) {
      // La cinta: una banda oscura que cruza la tapa y baja por el frente.
      s += `<path${CAJA} d="${P([[cx - 5 * e, y], [cx - 5 * e + k, y - k], [cx + 5 * e + k, y - k], [cx + 5 * e, y]])}Z" fill="currentColor" fill-opacity="0.7"/>`;
      s += `<rect${CAJA} x="${n(cx - 5 * e)}" y="${n(y)}" width="${n(10 * e)}" height="${n(13 * e)}" fill="currentColor" fill-opacity="0.7"/>`;
    } else if (c.cinta === false) {
      // Sin cinta: se ve la unión de las dos solapas de la tapa.
      s += `<line${CAJA} x1="${n(cx)}" y1="${n(y)}" x2="${n(cx + k)}" y2="${n(y - k)}" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.6"/>`;
    }
    if (c.etiqueta) {
      const ex = x + 5 * e, ey = y + bh - 21 * e, ew = 24 * e, eh = 16 * e;
      s += `<rect${CAJA} x="${n(ex)}" y="${n(ey)}" width="${n(ew)}" height="${n(eh)}" fill="var(--c-o)" fill-opacity="0.2" stroke="var(--c-o)" stroke-width="1.8"/>`;
      for (const f of [0.38, 0.68]) s += `<line${CAJA} x1="${n(ex + 4 * e)}" y1="${n(ey + eh * f)}" x2="${n(ex + ew - 4 * e)}" y2="${n(ey + eh * f)}" stroke="var(--c-o)" stroke-width="1.4"/>`;
    }
    if (c.sello) {
      const sx = x + bw - 14 * e, sy = y + bh - 13 * e, r = 9 * e;
      s += `<circle${CAJA} cx="${n(sx)}" cy="${n(sy)}" r="${n(r)}" fill="var(--c-i)" fill-opacity="0.16" stroke="var(--c-i)" stroke-width="2"/>`;
      s += `<path${CAJA} d="${P([[sx - 4.5 * e, sy], [sx - 1.2 * e, sy + 3.6 * e], [sx + 4.8 * e, sy - 3.6 * e]])}" fill="none" stroke="var(--c-i)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s;
  }

  // ---------- Cajas en filas ----------
  function cajas(d, y0, corte) {
    const cs = d.cajas || [], N = cs.length, porFila = d.porFila || (N <= 4 ? Math.max(N, 1) : N <= 8 ? 4 : 5);
    const e = porFila <= 3 ? 1.15 : porFila === 4 ? 1 : 0.8, bw = 58 * e, bh = 42 * e, k = 10 * e;
    const cw = (W - 2 * M) / Math.max(porFila, N === 1 ? 1 : 2), conMarca = cs.some(c => c.marca), conNombre = cs.some(c => c.nombre);
    const filaAlto = k + 6 + bh + (conNombre ? 20 : 4) + (conMarca ? 18 : 0) + 4, filas = Math.max(1, Math.ceil(N / porFila));
    let s = '';
    cs.forEach((c, i) => {
      if (!ve(c, corte)) return;
      const enFila = Math.min(porFila, N - Math.floor(i / porFila) * porFila), col0 = i % porFila;
      const ancho = enFila * cw, xIni = W / 2 - ancho / 2, cx = xIni + cw * (col0 + 0.5);
      const x = cx - (bw + k) / 2, y = y0 + Math.floor(i / porFila) * filaAlto + k + 6;
      s += caja(c, x, y, e);
      const lim = { min: cx - cw / 2 + 1, max: cx + cw / 2 - 1 };
      if (c.nombre) s += rot(cx, y + bh + 17, c.nombre, Object.assign({ ancla: 'middle', tam: 14 }, lim));
      const m = norm(c.marca);
      if (m && ve(m, corte)) s += rot(cx, y + bh + (conNombre ? 35 : 17), m, Object.assign({ ancla: 'middle', tam: 14, peso: 700 }, lim));
    });
    return { alto: filas * filaAlto, svg: obj('cajas', s) };
  }

  // ---------- Cartel de la agencia o nota escrita ----------
  function papel(d, y0, corte) {
    const ls = (d.lineas || []).slice(0, 4), esNota = d.tipo === 'nota', alto = 14 + ls.length * 21 + 6;
    const anchoT = Math.max(120, ...ls.map(l => T.ancho(norm(l).t, TAM, 700) + 30));
    const w = Math.min(W - 2 * M - 4, anchoT), x = W / 2 - w / 2, y = y0 + 3;
    let s = '';
    if (esNota) {
      s += `<path${CAJA} d="${P([[x, y], [x + w - 12, y], [x + w, y + 12], [x + w, y + alto], [x, y + alto]])}Z" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += `<path${CAJA} d="${P([[x + w - 12, y], [x + w - 12, y + 12], [x + w, y + 12]])}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
    } else {
      s += `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(alto)}" rx="5" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="2.2"/>`;
      for (const xx of [x + 8, x + w - 8]) s += `<circle${CAJA} cx="${n(xx)}" cy="${n(y + 8)}" r="2" fill="currentColor"/>`;
    }
    ls.forEach((l, i) => { if (ve(norm(l), corte)) s += rot(W / 2, y + 25 + i * 21, l, { ancla: 'middle', peso: esNota ? 400 : 700, min: x + 6, max: x + w - 6 }); });
    return { alto: alto + 8, svg: obj(esNota ? 'nota' : 'cartel', s) };
  }

  // ---------- Tabla de verdad ----------
  const FILA = 24, CAB = 28;
  function tabla(d, y0, corte) {
    const cs = d.columnas || [], fs = d.filas || [], X0 = M + 2, X1 = W - M - 2;
    const anchos = cs.map((c, j) => Math.max(T.ancho(norm(c).t, TAM, 700), ...fs.map(f => T.ancho((norm(f[j]) || { t: '' }).t, TAM, 700))) + 16);
    const suma = anchos.reduce((a, b) => a + b, 0) || 1, libre = (X1 - X0) - suma;
    const ws = libre >= 0 ? anchos.map(a => a + libre / anchos.length) : anchos.map(a => a * (X1 - X0) / suma);
    const xs = [X0];
    for (const a of ws) xs.push(xs[xs.length - 1] + a);
    const mira = new Set([].concat(d.fila === undefined || d.fila === null ? [] : d.fila));
    let s = '';
    for (const i of mira) if (i >= 0 && i < fs.length) s += `<rect${CAJA} x="${n(X0)}" y="${n(y0 + CAB + FILA * i)}" width="${n(X1 - X0)}" height="${FILA}" rx="4" fill="currentColor" fill-opacity="0.12"/>`;
    cs.forEach((c, j) => { if (!ve(norm(c), corte)) return; s += rot((xs[j] + xs[j + 1]) / 2, y0 + 19, c, { ancla: 'middle', peso: 700, min: xs[j] + 1, max: xs[j + 1] - 1 }); });
    s += `<line${CAJA} x1="${n(X0)}" y1="${n(y0 + CAB - 2)}" x2="${n(X1)}" y2="${n(y0 + CAB - 2)}" stroke="currentColor" stroke-width="1.6"/>`;
    for (let j = 1; j < cs.length; j++) s += `<line${CAJA} x1="${n(xs[j])}" y1="${n(y0 + 4)}" x2="${n(xs[j])}" y2="${n(y0 + CAB + FILA * fs.length)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.35"/>`;
    fs.forEach((f, i) => {
      f.forEach((c0, j) => {
        const c = norm(c0);
        if (!c || !ve(c, corte)) return;
        const cx = (xs[j] + xs[j + 1]) / 2, yb = y0 + CAB + FILA * i + 17;
        if (c.marco) s += g(c.papel, `<rect${CAJA} x="${n(xs[j] + 3)}" y="${n(yb - 15)}" width="${n(xs[j + 1] - xs[j] - 6)}" height="${FILA - 4}" rx="4" fill="${col(c.papel)}" fill-opacity="0.16" stroke="${col(c.papel)}" stroke-width="1.6"/>`);
        s += rot(cx, yb, c, { ancla: 'middle', min: xs[j] + 1, max: xs[j + 1] - 1 });
      });
    });
    return { alto: CAB + FILA * fs.length + 6, svg: obj('tabla', s) };
  }

  const DIB = { cajas, papel, tabla };
  const escenasDe = d => (Array.isArray(d.escenas) ? d.escenas : d.escena ? [d] : []);
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  function dibujar(d, e = {}) {
    const corte = e.corte || 0;
    let y = M, s = '';
    for (const es of escenasDe(d)) {
      const f = DIB[es.escena];
      if (!f) continue;
      const r = f(es, y, corte);
      s += r.svg; y += r.alto;
    }
    notasDe(d).forEach(x0 => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, y + 16, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); y += NOTA; });
    return T.svg(W, Math.max(y + M, 40), s, { alt: alt(d) });
  }
  function geometria(d) { return { alto: +dibujar(d).match(/viewBox="0 0 320 ([\d.]+)"/)[1] }; }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t === undefined ? '' : c.t); };
  function altCaja(c) {
    if (c.funda) return `${c.nombre ? tt(c.nombre) + ': ' : ''}tapada con una funda`;
    const partes = [];
    for (const [k, si, no] of [['etiqueta', 'con etiqueta', 'sin etiqueta'], ['sello', 'con sello', 'sin sello'], ['cinta', 'con cinta', 'sin cinta']]) if (c[k] !== undefined) partes.push(c[k] ? si : no);
    return `${c.nombre ? tt(c.nombre) + ': ' : ''}${partes.join(', ') || 'una caja'}`;
  }
  function alt(d) {
    if (d.alt) return d.alt;
    const out = [];
    for (const es of escenasDe(d)) {
      if (es.escena === 'cajas') out.push(`Cajas de encomienda. ${(es.cajas || []).map(altCaja).join('; ')}`);
      else if (es.escena === 'papel') out.push(`${es.tipo === 'nota' ? 'Una nota que dice' : 'Un cartel que dice'}: ${(es.lineas || []).map(tt).join(' ')}`);
      else if (es.escena === 'tabla') out.push(`Tabla de verdad con las columnas ${(es.columnas || []).map(tt).join(', ')} y ${(es.filas || []).length} filas`);
    }
    const t = out.join('. ');
    return t.length > 30 ? t : `Figura de la agencia de encomiendas. ${t}`;
  }

  return { id: 'arit-encomienda', dibujar, alt, geometria, PAPELES };
});
