/*
 * Pieza «rm-juegos» (3 dic 2026, etapa 13): los objetos de «Elementos recreativos», dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/razonamiento-matematico/juegos-recreativos.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (las fichas de un dominó con sus puntos, los dados
 * comunes en perspectiva sobre la mesa, el dado que rueda por las casillas de un tablero, la cuadrícula de cerillas con
 * su cabeza); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'domino'   filas de fichas de dominó (cada ficha con sus dos mitades y sus puntos), una fila por número menor si se
 *              quiere ver el conteo por filas. Una ficha puede ir escondida («?» en las dos mitades), tenue o resaltada.
 *   'dados'    dados comunes en perspectiva: una pila (uno sobre otro) o una fila (uno junto a otro), sobre la mesa y,
 *              si se pide, contra una pared al fondo. Se ven el frente, la derecha y la cara de arriba de cada dado que
 *              no está tapada. Con abajo, al lado se dibuja plana la cara que toca la mesa.
 *   'rueda'    un tablero de casillas visto en perspectiva, con el camino del dado (flechas de casilla en casilla) y el
 *              dado sobre una casilla; rótulos cortos en las casillas («?», «Fin»).
 *   'cerillas' una cuadrícula de f × c cuadrados hecha con cerillas (palito y cabeza); las que se quitan van punteadas y
 *              tenues; los cuadrados que se señalan se rellenan.
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): el primer dato (n, el número más alto del dominó; a, la cara de arriba; m, el lado de la
 *               cuadrícula)
 *   factor .... turquesa (i): el segundo dato (k, los dados; r, las casillas; C, las cerillas)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta (una cerilla quitada, una ficha que ya salió)
 *   (sin papel) tinta
 * Sin verde ni carmín. PAPELES lo exporta para las pruebas.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], notas: n (líneas reservadas)
 *   domino:   filas: [[ficha, …], …], columnas (para el tamaño; si no, la fila más larga), nFilas (alto reservado)
 *             ficha = { v: [a, b], papel, oculta, tenue, mitades: [papel, papel], desde }
 *   dados:    disp: 'pila' | 'fila', dados: [{ arriba, frente, derecha, papeles: { arriba, frente, derecha } }]
 *             (en la pila, el primero es el de arriba; en la fila, el de la izquierda; un valor '?' se ve como «?» y 0
 *             como cara lisa), pared, abajo: { valor, papel, rot }, nMax (dados que caben en el alto)
 *   rueda:    casillas: [[X, Y], …] (el camino, en orden; X a la derecha, Y hacia el fondo), dado: { en, arriba, frente,
 *             derecha }, flechas (de casilla en casilla), marcas: [{ en, t, papel, desde }]
 *   cerillas: f, c, quitadas: ['h0-1', { id: 'v1-0', desde }, …] (h{fila de líneas}-{tramo}, v{fila}-{columna de líneas}), marcadas:
 *             { id: papel }, cuadros: [{ i, j, l, papel, desde }] (fila y columna de la esquina de arriba a la izquierda y
 *             lado en cuadraditos)
 * }
 * estado = { corte: 0..n }: se ve lo que tiene desde ≤ corte (y, si trae hasta, corte ≤ hasta). El alto no cambia con
 * el estado.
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
  const W = 320, M = 4, TAM = 14, NOTA = 22, TENUE = 0.4;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || ((x.desde || 0) <= corte && (x.hasta === undefined || corte <= x.hasta));
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota.map(x => (typeof x === 'string' ? { t: x } : x)) : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  // Puntos de una cara en una cuadrícula de 3 × 3 (índices 0..8, por filas).
  const PUNTOS = { 0: [], 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const UV = i => [0.25 + 0.25 * (i % 3), 0.25 + 0.25 * Math.floor(i / 3)];
  Object.assign(PUNTOS, { 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] });
  // Del 10 al 12, una cuadrícula de 3 columnas y 4 filas (índices 0..11, por filas).
  const PUNTOS4 = { 10: [0, 1, 2, 3, 5, 6, 8, 9, 10, 11], 11: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11], 12: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
  const UV4 = i => [0.25 + 0.25 * (i % 3), 0.17 + 0.22 * Math.floor(i / 3)];
  const MAXPUNTOS = 12;

  // ---------- Dominó ----------
  function geoDomino(d, y) {
    const filas = d.filas || [], cols = Math.max(d.columnas || Math.max(1, ...filas.map(f => f.length)), d.huecos ? d.huecos + 1 : 0);
    const t = Math.min(22, Math.floor((W - 2 * M - 8 - (cols - 1) * 6) / (2 * cols)));
    const nf = Math.max(d.nFilas || 0, filas.length, d.huecos ? d.huecos + 1 : 0, 1);
    return { y0: y + 4, t, fila: t + 10, alto: 4 + nf * (t + 10) + 2 };
  }
  function mitad(x, y, t, v, papel, oculta) {
    let s = '';
    if (papel) s += `<rect${CAJA} x="${n(x + 1.5)}" y="${n(y + 1.5)}" width="${n(t - 3)}" height="${n(t - 3)}" rx="2" fill="${col(papel)}" fill-opacity="0.22"/>`;
    if (oculta) return s + txt(x + t / 2, y + t / 2 + 5, '?', { ancla: 'middle', peso: 700 });
    const k = Math.max(0, v | 0), cuatro = k >= 10;
    for (const i of k > MAXPUNTOS ? [] : (cuatro ? PUNTOS4[k] : PUNTOS[k]) || []) {
      const [u, w] = cuatro ? UV4(i) : UV(i);
      s += `<circle cx="${n(x + u * t)}" cy="${n(y + w * t)}" r="${n(t * (k > 6 ? 0.08 : 0.1))}" fill="currentColor"/>`;
    }
    // Más de 12 puntos (no hay dominós así de grandes con puntos): el número escrito.
    if (k > MAXPUNTOS) s += txt(x + t / 2, y + t / 2 + 5, String(v), { ancla: 'middle', peso: 700 });
    return s;
  }
  function ficha(f, x, y, t) {
    const c = col(f.papel), oc = !!f.oculta;
    let s = `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(2 * t)}" height="${n(t)}" rx="3" fill="${c}" fill-opacity="${f.papel ? 0.12 : 0.05}" stroke="${c}" stroke-width="${f.papel ? 2.5 : 1.5}"/>`;
    s += `<line${CAJA} x1="${n(x + t)}" y1="${n(y + 3)}" x2="${n(x + t)}" y2="${n(y + t - 3)}" stroke="${c}" stroke-width="1.2"/>`;
    const ms = f.mitades || [];
    s += mitad(x, y, t, f.v[0], ms[0], oc) + mitad(x + t, y, t, f.v[1], ms[1], oc);
    return f.papel || f.tenue ? g(f.tenue ? 'tenue' : f.papel, s) : s;
  }
  function domino(d, G, corte) {
    let s = '';
    if (d.huecos) for (let i = 0; i <= d.huecos; i++) for (let j = ((d.filas || [])[i] || []).length; j <= d.huecos - i; j++) {
      s += `<rect x="${n(M + 4 + j * (2 * G.t + 6))}" y="${n(G.y0 + i * G.fila)}" width="${n(2 * G.t)}" height="${n(G.t)}" rx="3" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" opacity="0.3"/>`;
    }
    (d.filas || []).forEach((fila, i) => {
      fila.forEach((f, j) => { if (ve(f, corte)) s += ficha(f, M + 4 + j * (2 * G.t + 6), G.y0 + i * G.fila, G.t); });
    });
    return `<g class="kit-objeto" data-objeto="domino" data-prueba="si">${s}</g>`;
  }

  // ---------- Dados en perspectiva ----------
  const PROF = [0.5, -0.4];
  function geoDados(d, y) {
    const k = (d.dados || []).length, pila = d.disp === 'pila', nMax = Math.max(d.nMax || 0, pila ? k : 1);
    const ancho = W - 2 * M - 30 - (d.abajo ? 64 : 0);
    const s = Math.min(pila ? 46 : 52, Math.floor(ancho / ((pila ? 1 : k) + PROF[0])), pila ? Math.floor(150 / nMax) : 60);
    const alto = (pila ? nMax : 1) * s - PROF[1] * s + (d.pared ? 18 : 0) + 14;
    return { y0: y + 4, s, alto: Math.max(alto, d.abajo ? s + 30 : 0) + 4 };
  }
  function caraPuntos(P, s, v, papel, esc = 1) {
    if (v === '?') { const c = P(0.5, 0.5); return txt(c[0], c[1] + 5, '?', { ancla: 'middle', peso: 700, color: tok(papel) }); }
    let r = '';
    for (const i of PUNTOS[Math.max(0, Math.min(6, v | 0))] || []) { const [u, w] = UV(i), q = P(u, w); r += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(s * 0.07 * esc)}" fill="currentColor"/>`; }
    return r;
  }
  function cara(P, s, v, papel, esc = 1) {
    const c = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)].map(q => `${n(q[0])} ${n(q[1])}`);
    const d = `M${c[0]}L${c[1]}L${c[2]}L${c[3]}Z`;
    const fondo = `<path${CAJA} d="${d}" fill="var(--card)"/><path${CAJA} d="${d}" fill="${col(papel)}" fill-opacity="${papel ? 0.2 : 0.06}" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
    return fondo + caraPuntos(P, s, v, papel, esc);
  }
  // Un dado con la esquina de abajo, al frente y a la izquierda en (x, yb).
  function dado(o, x, yb, s, ver) {
    const dx = PROF[0] * s, dy = PROF[1] * s, p = o.papeles || {}, top = yb - s;
    let r = '';
    if (ver.frente) r += cara((u, v) => [x + u * s, top + v * s], s, o.frente, p.frente);
    if (ver.derecha) r += cara((u, v) => [x + s + u * dx, top + v * s + u * dy], s, o.derecha, p.derecha, 0.75);
    if (ver.arriba) r += cara((u, v) => [x + u * s + (1 - v) * dx, top + (1 - v) * dy], s, o.arriba, p.arriba, 0.75);
    return r;
  }
  function dados(d, G, corte) {
    const xs = d.dados || [], k = xs.length, pila = d.disp === 'pila', s = G.s, dx = PROF[0] * s, dy = PROF[1] * s;
    const anchoDados = (pila ? 1 : k) * s + dx, libre = W - 2 * M - (d.abajo ? 64 : 0);
    const x0 = M + Math.max(14, (libre - anchoDados) / 2), yb = G.y0 + G.alto - 12;
    const altoPila = (pila ? k : 1) * s;
    let r = '';
    if (d.pared) r += `<rect${CAJA} x="${n(x0 - 12 + dx)}" y="${n(yb - altoPila + dy - 16)}" width="${n(anchoDados - dx + 24)}" height="${n(altoPila + 16)}" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>`;
    r += `<path${CAJA} d="M${n(x0 - 12)} ${n(yb)}L${n(x0 + anchoDados - dx + 12)} ${n(yb)}L${n(x0 + anchoDados + 12)} ${n(yb + dy)}L${n(x0 - 12 + dx)} ${n(yb + dy)}Z" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>`;
    if (pila) xs.slice().reverse().forEach((o, i) => { r += dado(o, x0, yb - i * s, s, { frente: true, derecha: true, arriba: i === k - 1 }); });
    else xs.forEach((o, i) => { r += dado(o, x0 + i * s, yb, s, { frente: true, derecha: i === k - 1, arriba: true }); });
    if (d.abajo && ve(d.abajo, corte)) {
      const a = d.abajo, l = Math.min(40, s), x = W - M - 8 - l, y = yb - l - 2;
      r += txt(x + l / 2, y - 8, a.rot === undefined ? 'Abajo' : a.rot, { ancla: 'middle', peso: 700, min: x - 20, max: W - M });
      r += g(a.papel, cara((u, v) => [x + u * l, y + v * l], l, a.valor, a.papel));
    }
    return `<g class="kit-objeto" data-objeto="dados" data-prueba="si">${r}</g>`;
  }

  // ---------- El dado que rueda ----------
  const RD = [0.5, 0.42];
  function medidasRueda(d) {
    const cs = d.casillas || [[0, 0]], mx = Math.max(...cs.map(c => c[0])) + 1, my = Math.max(...cs.map(c => c[1])) + 1;
    const s = Math.min(44, Math.floor((W - 2 * M - 16) / (mx + (my + 1) * RD[0])));
    return { s, mx, my };
  }
  function geoRueda(d, y) {
    const { s, my } = medidasRueda(d);
    return { y0: y + 4, alto: s + (my + 0.2) * RD[1] * s + 10 };
  }
  function rueda(d, G, corte) {
    const { s, mx, my } = medidasRueda(d), dx = RD[0] * s, dy = RD[1] * s;
    const ox = M + Math.max(6, (W - 2 * M - (mx * s + (my + 1) * dx)) / 2), oy = G.y0 + G.alto - 6;
    const P = (X, Y) => [ox + X * s + Y * dx, oy - Y * dy];
    const cs = d.casillas || [];
    const centro = c => P(c[0] + 0.5, c[1] + 0.5);
    let r = '';
    for (const c of cs) {
      const q = [P(c[0], c[1]), P(c[0] + 1, c[1]), P(c[0] + 1, c[1] + 1), P(c[0], c[1] + 1)].map(z => `${n(z[0])} ${n(z[1])}`);
      r += `<path${CAJA} d="M${q[0]}L${q[1]}L${q[2]}L${q[3]}Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    if (d.flechas) for (let i = 0; i + 1 < cs.length; i++) {
      const a = centro(cs[i]), b = centro(cs[i + 1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      r += T.flecha(a[0] + ux * L * 0.3, a[1] + uy * L * 0.3, b[0] - ux * L * 0.3, b[1] - uy * L * 0.3, { grosor: 1.5 });
    }
    for (const m of d.marcas || []) {
      if (!ve(m, corte) || !cs[m.en]) continue;
      const c = centro(cs[m.en]);
      r += g(m.papel, txt(c[0], c[1] + 5, m.t, { ancla: 'middle', peso: 700, color: tok(m.papel) }));
    }
    if (d.dado && cs[d.dado.en]) {
      const c = cs[d.dado.en], b = P(c[0], c[1]);
      r += dadoRueda(d.dado, b[0], b[1], s, dx, -dy);
    }
    return `<g class="kit-objeto" data-objeto="rueda" data-prueba="si">${r}</g>`;
  }
  function dadoRueda(o, x, yb, s, dx, dy) {
    const p = o.papeles || {}, h = s * 0.92, top = yb - h;
    return cara((u, v) => [x + u * s, top + v * h], s, o.frente, p.frente)
      + cara((u, v) => [x + s + u * dx, top + v * h + u * dy], s, o.derecha, p.derecha, 0.75)
      + cara((u, v) => [x + u * s + (1 - v) * dx, top + (1 - v) * dy], s, o.arriba, p.arriba, 0.75);
  }

  // ---------- Cerillas ----------
  function medidasCerillas(d) {
    const f = Math.max(1, d.f || 1), c = Math.max(1, d.c || 1), F = Math.max(f, d.huecos || 0), C = Math.max(c, d.huecos || 0);
    return { f, c, F, C, L: Math.min(52, Math.floor((W - 2 * M - 24) / C), Math.floor(170 / F)) };
  }
  function geoCerillas(d, y) { const { F, L } = medidasCerillas(d); return { y0: y + 10, alto: F * L + 22 }; }
  function cerilla(x1, y1, x2, y2, papel, quitada) {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, a = [x1 + ux * 4, y1 + uy * 4], b = [x2 - ux * 4, y2 - uy * 4];
    if (quitada) return g('tenue', `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>`);
    // Sin colores fijos: el palito hueco (borde de tinta, relleno del color de la tarjeta) y la cabeza llena, más ancha.
    const c = col(papel);
    const s = `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0] - ux * 5)}" y2="${n(b[1] - uy * 5)}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`
      + `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0] - ux * 5)}" y2="${n(b[1] - uy * 5)}" stroke="${papel ? c : 'var(--card)'}" stroke-width="3" stroke-linecap="round"/>`
      + `<ellipse cx="${n(b[0] - ux * 3)}" cy="${n(b[1] - uy * 3)}" rx="${n(Math.abs(ux) * 2.2 + Math.abs(uy) * 3.4 + 0.6)}" ry="${n(Math.abs(uy) * 2.2 + Math.abs(ux) * 3.4 + 0.6)}" fill="${c}"/>`;
    return papel ? g(papel, s) : s;
  }
  function cerillas(d, G, corte) {
    const { f, c, F, C, L } = medidasCerillas(d), x0 = M + (W - 2 * M - C * L) / 2, y0 = G.y0;
    const fuera = new Set((d.quitadas || []).filter(x => typeof x === 'string' || ve(x, corte)).map(x => (typeof x === 'string' ? x : x.id))), marc = d.marcadas || {};
    let r = '';
    // Los lugares de la cuadrícula más grande que todavía no tienen cerilla, punteados y tenues.
    if (d.huecos) {
      const h = (x1, y1, x2, y2) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4" opacity="0.3"/>`;
      for (let i = 0; i <= F; i++) for (let j = 0; j < C; j++) if (i > f || j >= c) r += h(x0 + j * L, y0 + i * L, x0 + (j + 1) * L, y0 + i * L);
      for (let i = 0; i < F; i++) for (let j = 0; j <= C; j++) if (i >= f || j > c) r += h(x0 + j * L, y0 + i * L, x0 + j * L, y0 + (i + 1) * L);
    }
    for (const q of d.cuadros || []) {
      if (!ve(q, corte)) continue;
      r += g(q.papel, `<rect${CAJA} x="${n(x0 + q.j * L + 3)}" y="${n(y0 + q.i * L + 3)}" width="${n(q.l * L - 6)}" height="${n(q.l * L - 6)}" rx="2" fill="${col(q.papel)}" fill-opacity="0.18"/>`);
    }
    for (let i = 0; i <= f; i++) for (let j = 0; j < c; j++) { const id = `h${i}-${j}`; r += cerilla(x0 + j * L, y0 + i * L, x0 + (j + 1) * L, y0 + i * L, marc[id], fuera.has(id)); }
    for (let i = 0; i < f; i++) for (let j = 0; j <= c; j++) { const id = `v${i}-${j}`; r += cerilla(x0 + j * L, y0 + i * L, x0 + j * L, y0 + (i + 1) * L, marc[id], fuera.has(id)); }
    return `<g class="kit-objeto" data-objeto="cerillas" data-prueba="si">${r}</g>`;
  }

  // ---------- Geometría común ----------
  const GEO = { domino: geoDomino, dados: geoDados, rueda: geoRueda, cerillas: geoCerillas };
  const DIB = { domino, dados, rueda, cerillas };
  function geometria(d) {
    let y = M;
    const G = { yMeta: y };
    if (d.meta) y += 24;
    if (GEO[d.escena]) { Object.assign(G, GEO[d.escena](d, y)); y += G.alto; }
    const nNotas = Math.max(d.notas || 0, notasDe(d).length);
    G.yNota = y; G.nNotas = nNotas;
    y += nNotas * NOTA;
    G.altoTotal = Math.max(y + M, 40);
    return G;
  }
  function dibujar(d, e = {}) {
    const corte = e.corte || 0, G = geometria(d);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d) });
  }

  // ---------- Texto alternativo ----------
  const val = v => (v === '?' ? 'un número que no se dice' : v === 0 || v === undefined ? 'una cara lisa' : `el ${v}`);
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'domino') {
      const fs = (d.filas || []).flat();
      partes.push(`${fs.length === 1 ? 'Una ficha' : `${fs.length} fichas`} de dominó, con los puntos de sus dos mitades${fs.length ? `: ${fs.map(f => (f.oculta ? 'una escondida' : `${f.v[0]}–${f.v[1]}`)).join(', ')}` : ''}`);
    }
    if (d.escena === 'dados') {
      const xs = d.dados || [];
      partes.push(`${xs.length === 1 ? 'Un dado común' : `${xs.length} dados comunes`} ${d.disp === 'pila' ? 'apilados' : 'en fila'} sobre la mesa${d.pared ? ', contra una pared' : ''}`);
      xs.forEach((o, i) => partes.push(`${xs.length > 1 ? `Dado ${i + 1}: ` : ''}arriba ${val(o.arriba)}, al frente ${val(o.frente)}, a la derecha ${val(o.derecha)}`));
      if (d.abajo) partes.push(`Abajo, ${val(d.abajo.valor)}`);
    }
    if (d.escena === 'rueda') {
      const cs = d.casillas || [];
      partes.push(`Un tablero con un camino de ${cs.length} casillas${d.dado ? `; el dado está en la casilla ${d.dado.en + 1} con ${val(d.dado.arriba)} arriba, ${val(d.dado.frente)} al frente y ${val(d.dado.derecha)} a la derecha` : ''}`);
      for (const m of d.marcas || []) partes.push(`En la casilla ${m.en + 1}: ${m.t}`);
    }
    if (d.escena === 'cerillas') {
      const { f, c } = medidasCerillas(d), q = (d.quitadas || []).length;
      partes.push(`Una cuadrícula de ${f} × ${c} cuadrados hecha con cerillas${q ? `, con ${q} ${q === 1 ? 'cerilla quitada' : 'cerillas quitadas'}` : ''}`);
    }
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Objetos de un juego recreativo') + '.';
  }

  return { id: 'rm-juegos', dibujar, alt, geometria, PAPELES };
});
