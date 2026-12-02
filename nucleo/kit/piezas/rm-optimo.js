/*
 * Pieza «rm-optimo» (2 dic 2026, etapa 11): los objetos de «Máximos y mínimos», dibujados por la sesión como prueba
 * (data-prueba; Gerson decide después cuáles reemplaza). La usa contenido/teoria/razonamiento-matematico/maximos-y-minimos.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (los viajes del bote con sus asientos, los palotes
 * de cada lista, el biohuerto y su malla, la boletería y el rectángulo precio × personas, el tablero con sus fichas, la
 * casa, el río y la chacra); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'viajes'   un vehículo por fila (bote, montacargas, combi o bus), con sus asientos o lugares: llenos (una persona, una
 *              bolsa o una caja) o vacíos (punteados); abajo, lo que espera todavía.
 *   'votos'    la pizarra de la elección: una fila por lista, con sus palotes de cinco en cinco (o una barra si pasan de
 *              30) y su número, o «?».
 *   'cerco'    el biohuerto rectangular con su malla y sus postes; con pared: true, el lado de arriba es la pared del
 *              colegio (sin malla); con divisiones: k, mallas interiores paralelas al alto.
 *   'ventas'   la boletería con su precio y, al lado, el rectángulo de alto «precio» y ancho «personas»: su área es lo que
 *              se recauda. fantasmas: otros rectángulos punteados para comparar.
 *   'tablero'  un tablero de damas de filas × columnas, con casillas tapadas (una moneda) y fichas de dominó encima.
 *   'rio'      la casa A, la chacra B y el río abajo; el camino de A al río y a B; con reflejo, B′ al otro lado del río y la
 *              recta de A a B′. Con calle: una segunda recta arriba (la otra orilla que hay que tocar).
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): el primer dato (N, V, P, p, a)
 *   factor .... turquesa (i): lo que se elige o el factor (c, k, x, b, la casilla que se tapa)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta
 *   (sin papel) tinta
 * Sin verde ni carmín. PAPELES lo exporta para las pruebas.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], notas: n (líneas reservadas)
 *   viajes:  vehiculo: 'bote'|'montacargas'|'combi'|'bus', cosa: 'persona'|'bolsa'|'caja', lugares: c (por viaje, ≤ 12),
 *            filas: [{ rotulo, lleva: k (≤ c), papel, desde }], espera: e (lo que queda esperando), rotuloEspera
 *   votos:   listas: [{ nombre, votos: n | '?', papel, desde }], max: tope de la escala de las barras
 *   cerco:   x, y (medidas para dibujar), pared, divisiones, rotX, rotY, rotS: { t, papel, desde } | 'texto', cuadricula
 *   ventas:  puesto: 'Boletería' | 'Pensión', precio: { t, papel } (letrero), p, q (alto y ancho del rectángulo), pMax, qMax (escala), rotP, rotQ, rotR,
 *            fantasmas: [{ p, q }]
 *   Por corte: x, y, p, q, los rótulos, precio y papelR pueden ser una lista (un valor por corte); fantasmas, una lista
 *            de listas; en votos, los votos de cada lista también.
 *   tablero: filas, columnas, tapadas: [[f, c, papel]], fichas: [[f1, c1, f2, c2]], papelFichas, desdeFichas
 *   rio:     a, b, d (medidas), x (dónde se toca el río, o null), reflejo: corte desde el que se ve B′ (o no), rotA, rotB,
 *            rotD, calle: ancho (otra recta arriba, a esa distancia del río), nombres: ['casa', 'chacra']
 * }
 * estado = { corte: 0..n }: se ve lo que tiene desde ≤ corte. El alto no cambia con el estado.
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
  const W = 320, M = 4, TAM = 14, NOTA = 22, TENUE = 0.45;
  const PAPELES = { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' };
  const n = T.n;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota.map(x => (typeof x === 'string' ? { t: x } : x)) : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  function rot(x, cx, y, corte, o = {}) {
    const c = norm(x);
    if (!c || !ve(c, corte) || c.t === undefined || c.t === '') return '';
    return g(c.papel, txt(cx, y, c.t, Object.assign({ peso: 700, color: tok(c.papel) }, o)));
  }
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Viajes ----------
  const FV = 30, IZV = 74;
  function geoViajes(d, y) {
    const filas = (d.filas || []).length, esp = d.espera === undefined ? 0 : 1;
    const sube = d.vehiculo === 'montacargas' ? 6 : 0;
    return { y0: y + 2 + sube, alto: 2 + sube + filas * FV + (esp ? 44 : 0) + 4 };
  }
  // Una cosa en su lugar: persona (cabeza y cuerpo), bolsa (saco con su boca atada) o caja.
  function cosa(tipo, cx, yb, tam, p) {
    const c = col(p), r = tam * 0.2;
    if (tipo === 'bolsa') return `<path d="M${n(cx - tam * 0.34)} ${n(yb)}L${n(cx - tam * 0.3)} ${n(yb - tam * 0.62)}L${n(cx - tam * 0.12)} ${n(yb - tam * 0.72)}L${n(cx + tam * 0.12)} ${n(yb - tam * 0.72)}L${n(cx + tam * 0.3)} ${n(yb - tam * 0.62)}L${n(cx + tam * 0.34)} ${n(yb)}Z" fill="${c}" fill-opacity="0.35" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<line x1="${n(cx - tam * 0.14)}" y1="${n(yb - tam * 0.78)}" x2="${n(cx + tam * 0.14)}" y2="${n(yb - tam * 0.78)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
    if (tipo === 'caja') return `<rect x="${n(cx - tam * 0.32)}" y="${n(yb - tam * 0.64)}" width="${n(tam * 0.64)}" height="${n(tam * 0.64)}" rx="1.5" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`;
    return `<circle cx="${n(cx)}" cy="${n(yb - tam * 0.62)}" r="${n(r)}" fill="${c}"/>`
      + `<path d="M${n(cx - tam * 0.26)} ${n(yb)}L${n(cx - tam * 0.2)} ${n(yb - tam * 0.38)}L${n(cx + tam * 0.2)} ${n(yb - tam * 0.38)}L${n(cx + tam * 0.26)} ${n(yb)}Z" fill="${c}" fill-opacity="0.55"/>`;
  }
  function vehiculoFila(tipo, x0, x1, yb) {
    // El casco del bote (con su agua), la jaula del montacargas o la carrocería con ruedas.
    if (tipo === 'bote') {
      let ola = `M${n(x0 - 2)} ${n(yb + 6)}`;
      for (let x = x0 - 2; x + 8 <= x1 + 6; x += 8) ola += `A4 3 0 0 1 ${n(x + 8)} ${n(yb + 6)}`;
      return `<path${CAJA} d="M${n(x0 - 6)} ${n(yb - 4)}L${n(x1 + 6)} ${n(yb - 4)}L${n(x1 - 4)} ${n(yb + 3)}L${n(x0 + 4)} ${n(yb + 3)}Z" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
        + `<path${CAJA} d="${ola}" fill="none" stroke="var(--c-i)" stroke-width="1" stroke-opacity="0.6"/>`;
    }
    if (tipo === 'montacargas') return `<rect${CAJA} x="${n(x0 - 4)}" y="${n(yb - 24)}" width="${n(x1 - x0 + 8)}" height="26" fill="none" stroke="currentColor" stroke-width="2"/>`
      + `<line${CAJA} x1="${n((x0 + x1) / 2)}" y1="${n(yb - 24)}" x2="${n((x0 + x1) / 2)}" y2="${n(yb - 28)}" stroke="currentColor" stroke-width="2"/>`;
    return `<rect${CAJA} x="${n(x0 - 4)}" y="${n(yb - 24)}" width="${n(x1 - x0 + 8)}" height="23" rx="5" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>`
      + `<circle${CAJA} cx="${n(x0 + 8)}" cy="${n(yb + 1)}" r="3" fill="currentColor"/><circle${CAJA} cx="${n(x1 - 8)}" cy="${n(yb + 1)}" r="3" fill="currentColor"/>`;
  }
  function viajes(d, G, corte) {
    let s = '';
    const c = lim(d.lugares || 1, 1, 12), x0 = IZV + 6, x1 = W - M - 10, paso = (x1 - x0) / c, tam = Math.min(22, paso - 2);
    (d.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      const yb = G.y0 + i * FV + FV - 6;
      s += rot(f.rotulo === undefined ? `Viaje ${i + 1}` : f.rotulo, M + 2, yb - 4, corte, { peso: 700, max: IZV });
      s += vehiculoFila(d.vehiculo, x0, x1, yb);
      let fila = '';
      for (let k = 0; k < c; k++) {
        const cx = x0 + paso * (k + 0.5);
        if (k < (f.lleva || 0)) fila += cosa(d.cosa, cx, yb - 3, tam, f.papel);
        else fila += `<circle cx="${n(cx)}" cy="${n(yb - 3 - tam * 0.35)}" r="${n(Math.min(5, tam * 0.25))}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" stroke-opacity="0.6"/>`;
      }
      s += f.papel ? g(f.papel, fila) : fila;
    });
    if (d.espera !== undefined) {
      const ye = G.y0 + (d.filas || []).length * FV + 6, e = Math.max(0, d.espera || 0);
      s += `<line${CAJA} x1="${n(M + 2)}" y1="${n(ye + 36)}" x2="${n(W - M - 2)}" y2="${n(ye + 36)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
      s += rot(d.rotuloEspera === undefined ? `Esperan: ${e}` : d.rotuloEspera, M + 2, ye + 16, corte, { peso: 700, max: IZV + 30 });
      const xi = IZV + 40, porFila = Math.floor((W - M - 8 - xi) / 9), muestra = Math.min(e, porFila * 2);
      for (let k = 0; k < muestra; k++) s += cosa(d.cosa, xi + 4 + (k % porFila) * 9, ye + 32 - Math.floor(k / porFila) * 15, 13);
    }
    return `<g class="kit-objeto" data-objeto="viajes" data-prueba="si">${s}</g>`;
  }

  // ---------- Votos ----------
  const FVO = 34, IZO = 82;
  function geoVotos(d, y) { return { y0: y + 2, alto: 2 + (d.listas || []).length * FVO + 10 }; }
  function votos(d, G, corte) {
    const ls = d.listas || [];
    let s = `<rect${CAJA} x="${n(M + 2)}" y="${n(G.y0)}" width="${n(W - 2 * M - 4)}" height="${n(ls.length * FVO + 8)}" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="2.5"/>`;
    const tope = Math.max(30, d.max || 0, ...ls.map(l => (typeof l.votos === 'number' ? l.votos : 0)));
    const barras = tope > 30, xP = IZO, xN = W - M - 12, ancho = xN - 40 - xP;
    ls.forEach((l, i) => {
      if (!ve(l, corte)) return;
      const yb = G.y0 + 4 + i * FVO + FVO - 8;
      s += txt(M + 10, yb, l.nombre || '', { peso: 700, max: IZO - 4 });
      if (l.votos === '?') { s += txt(xP + 4, yb, '?', { peso: 700, tam: 16 }); return; }
      const v = Math.max(0, l.votos || 0), c = col(l.papel);
      let pal = '';
      if (barras) pal += `<rect x="${n(xP)}" y="${n(yb - 14)}" width="${n(Math.max(2, ancho * v / tope))}" height="14" rx="3" fill="${c}" fill-opacity="0.3" stroke="${c}" stroke-width="1.5"/>`;
      else for (let k = 0; k < v; k++) {
        const grupo = Math.floor(k / 5), dentro = k % 5, xg = xP + grupo * 28;
        if (dentro < 4) pal += `<line x1="${n(xg + dentro * 5 + 2)}" y1="${n(yb - 16)}" x2="${n(xg + dentro * 5 + 2)}" y2="${n(yb)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
        else pal += `<line x1="${n(xg - 1)}" y1="${n(yb - 3)}" x2="${n(xg + 19)}" y2="${n(yb - 13)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
      }
      s += l.papel ? g(l.papel, pal) : pal;
      s += g(l.papel, txt(xN, yb, String(v), { peso: 700, ancla: 'end', color: tok(l.papel), tam: 16 }));
    });
    return `<g class="kit-objeto" data-objeto="votos" data-prueba="si">${s}</g>`;
  }

  // ---------- Cerco ----------
  const CW = 200, CH = 120, CX = 60;
  function geoCerco(d, y) { return { y0: y + 26, alto: 26 + CH + 36 }; }
  function cerco(d, G, corte) {
    const x = Math.max(0.1, d.x || 1), y = Math.max(0.1, d.y || 1), k = Math.min(CW / x, CH / y);
    const w = x * k, h = y * k, xa = CX + (CW - w) / 2, ya = G.y0 + (CH - h);
    let s = '';
    // Cuadrícula de 1 m (si se pide) y unas matas del biohuerto.
    if (d.cuadricula) {
      for (let i = 1; i < x - 1e-9; i++) s += `<line${CAJA} x1="${n(xa + i * k)}" y1="${n(ya)}" x2="${n(xa + i * k)}" y2="${n(ya + h)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.22"/>`;
      for (let j = 1; j < y - 1e-9; j++) s += `<line${CAJA} x1="${n(xa)}" y1="${n(ya + j * k)}" x2="${n(xa + w)}" y2="${n(ya + j * k)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.22"/>`;
    }
    s += `<rect${CAJA} x="${n(xa)}" y="${n(ya)}" width="${n(w)}" height="${n(h)}" fill="var(--c-i)" fill-opacity="0.07"/>`;
    // La malla: los lados con malla, en trazo doble; la pared, una franja gruesa.
    const lados = [[xa, ya + h, xa + w, ya + h], [xa, ya, xa, ya + h], [xa + w, ya, xa + w, ya + h]];
    if (!d.pared) lados.push([xa, ya, xa + w, ya]);
    for (let i = 1; i <= (d.divisiones || 0); i++) { const xx = xa + w * i / ((d.divisiones || 0) + 1); lados.push([xx, ya, xx, ya + h]); }
    for (const [p, q, r, t] of lados) s += `<line${CAJA} x1="${n(p)}" y1="${n(q)}" x2="${n(r)}" y2="${n(t)}" stroke="currentColor" stroke-width="2"/><line${CAJA} x1="${n(p)}" y1="${n(q)}" x2="${n(r)}" y2="${n(t)}" stroke="currentColor" stroke-width="5" stroke-opacity="0.15"/>`;
    if (d.pared) s += `<rect${CAJA} x="${n(xa - 10)}" y="${n(ya - 9)}" width="${n(w + 20)}" height="9" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/>`;
    // Postes en las esquinas.
    for (const [px, py] of [[xa, ya + h], [xa + w, ya + h], [xa, ya], [xa + w, ya]]) s += `<rect${CAJA} x="${n(px - 2.5)}" y="${n(py - 2.5)}" width="5" height="5" fill="currentColor"/>`;
    // Rótulos: x abajo, y a la derecha, S adentro; la pared arriba.
    if (d.pared) s += txt(xa + w / 2, ya - 13, 'pared del colegio', { ancla: 'middle', tam: 14 });
    s += rot(d.rotX, xa + w / 2, ya + h + 20, corte, { ancla: 'middle' });
    s += rot(d.rotY, xa + w + 8, ya + h / 2 + 5, corte, { min: xa + w + 6 });
    if (h >= 24 && w >= 40) s += rot(d.rotS, xa + w / 2, ya + h / 2 + 5, corte, { ancla: 'middle', min: xa + 2, max: xa + w - 2 });
    return `<g class="kit-objeto" data-objeto="cerco" data-prueba="si">${s}</g>`;
  }

  // ---------- Ventas ----------
  const VX = 118, VW = 190, VH = 130;
  function geoVentas(d, y) { return { y0: y + 6, alto: 6 + VH + 34 }; }
  function ventas(d, G, corte) {
    let s = '';
    const y0 = G.y0, base = y0 + VH;
    // La boletería: techo, ventanilla y su letrero de precio.
    s += `<path${CAJA} d="M${n(M + 6)} ${n(y0 + 34)}L${n(M + 50)} ${n(y0 + 8)}L${n(M + 94)} ${n(y0 + 34)}Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<rect${CAJA} x="${n(M + 12)}" y="${n(y0 + 34)}" width="76" height="${n(VH - 34)}" fill="none" stroke="currentColor" stroke-width="2"/>`
      + `<rect${CAJA} x="${n(M + 22)}" y="${n(y0 + 66)}" width="56" height="30" rx="3" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>`;
    s += txt(M + 50, y0 + 56, d.puesto || 'Boletería', { ancla: 'middle', tam: 14, min: M + 13, max: M + 87 });
    s += rot(d.precio, M + 50, y0 + 87, corte, { ancla: 'middle', min: M + 23, max: M + 77 });
    // El rectángulo precio × personas.
    const pM = Math.max(1e-9, d.pMax || d.p || 1), qM = Math.max(1e-9, d.qMax || d.q || 1);
    const ky = (VH - 22) / pM, kx = VW / qM;
    for (const f of d.fantasmas || []) s += `<rect${CAJA} x="${n(VX)}" y="${n(base - f.p * ky)}" width="${n(f.q * kx)}" height="${n(f.p * ky)}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.6"/>`;
    const h = (d.p || 0) * ky, w = (d.q || 0) * kx, c = col(d.papelR);
    if (h > 0 && w > 0) s += g(d.papelR, `<rect${CAJA} x="${n(VX)}" y="${n(base - h)}" width="${n(w)}" height="${n(h)}" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-width="2"/>`);
    // Ejes: el alto es el precio, el ancho son las personas.
    s += `<line${CAJA} x1="${n(VX)}" y1="${n(base)}" x2="${n(VX + VW)}" y2="${n(base)}" stroke="currentColor" stroke-width="1.5"/>`
      + `<line${CAJA} x1="${n(VX)}" y1="${n(base)}" x2="${n(VX)}" y2="${n(y0)}" stroke="currentColor" stroke-width="1.5"/>`;
    s += rot(d.rotQ, VX + Math.max(w, 60) / 2, base + 20, corte, { ancla: 'middle', min: VX, max: W - M });
    s += rot(d.rotP, VX + 6, Math.max(y0 + 14, base - h - 6), corte, { min: VX + 4 });
    if (h >= 26 && w >= 70) s += rot(d.rotR, VX + w / 2, base - h / 2 + 5, corte, { ancla: 'middle', min: VX + 3, max: VX + w - 3 });
    return `<g class="kit-objeto" data-objeto="ventas" data-prueba="si">${s}</g>`;
  }

  // ---------- Tablero ----------
  function geoTablero(d, y) {
    const f = Math.max(1, d.filas || 1), c = Math.max(1, d.columnas || 1), lado = Math.min(30, (W - 2 * M - 8) / c, 232 / f);
    return { y0: y + 4, lado, alto: 4 + f * lado + 8 };
  }
  function tablero(d, G, corte) {
    const f = Math.max(1, d.filas || 1), c = Math.max(1, d.columnas || 1), L = G.lado;
    const x0 = (W - c * L) / 2, y0 = G.y0;
    let s = `<rect${CAJA} x="${n(x0 - 2)}" y="${n(y0 - 2)}" width="${n(c * L + 4)}" height="${n(f * L + 4)}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
    for (let i = 0; i < f; i++) for (let j = 0; j < c; j++) if ((i + j) % 2 === 0) s += `<rect${CAJA} x="${n(x0 + j * L)}" y="${n(y0 + i * L)}" width="${n(L)}" height="${n(L)}" fill="currentColor" fill-opacity="0.28"/>`;
    for (const [i, j, p] of d.tapadas || []) {
      // La moneda deja ver el color de su casilla (lector en frío, 2 dic: la de antes, opaca, lo tapaba).
      const cx = x0 + (j + 0.5) * L, cy = y0 + (i + 0.5) * L, r = L * 0.3;
      s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${col(p)}" fill-opacity="0.3" stroke="currentColor" stroke-width="2"/>`
        + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.55)}" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.6"/>`;
    }
    if (ve({ desde: d.desdeFichas || 0 }, corte)) {
      const pf = d.papelFichas, cf = col(pf);
      let fs = '';
      for (const [i1, j1, i2, j2] of d.fichas || []) {
        const a = Math.min(j1, j2), b = Math.min(i1, i2), hz = i1 === i2, w = hz ? 2 * L : L, h = hz ? L : 2 * L;
        const x = x0 + a * L + 3, y = y0 + b * L + 3;
        fs += `<rect${CAJA} x="${n(x)}" y="${n(y)}" width="${n(w - 6)}" height="${n(h - 6)}" rx="4" fill="${cf}" fill-opacity="${tok(pf) ? 0.35 : 0.12}" stroke="${cf}" stroke-width="2"/>`
          + (hz ? `<line${CAJA} x1="${n(x0 + (a + 1) * L)}" y1="${n(y + 4)}" x2="${n(x0 + (a + 1) * L)}" y2="${n(y + h - 10)}" stroke="${cf}" stroke-width="1.5"/>`
            : `<line${CAJA} x1="${n(x + 4)}" y1="${n(y0 + (b + 1) * L)}" x2="${n(x + w - 10)}" y2="${n(y0 + (b + 1) * L)}" stroke="${cf}" stroke-width="1.5"/>`);
      }
      s += g(pf, fs);
    }
    return `<g class="kit-objeto" data-objeto="tablero" data-prueba="si">${s}</g>`;
  }

  // ---------- Río ----------
  const RL = 72, RR = W - 72, RH = 120;
  function geoRio(d, y) {
    const a = d.a || 1, b = d.b || 1, ancho = d.calle || 0, arriba = Math.max(a, b, ancho), abajo = d.reflejo === undefined ? 0 : b;
    const k = Math.min((RR - RL) / Math.max(1e-9, d.d || 1), RH / arriba, abajo ? 100 / abajo : Infinity);
    const yR = y + 30 + arriba * k;
    return { k, yR, alto: 30 + arriba * k + 16 + (abajo ? Math.max(abajo * k + 18, 26) : 26) };
  }
  function casa(cx, yb) {
    return `<path${CAJA} d="M${n(cx - 11)} ${n(yb - 12)}L${n(cx)} ${n(yb - 22)}L${n(cx + 11)} ${n(yb - 12)}Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<rect${CAJA} x="${n(cx - 8)}" y="${n(yb - 12)}" width="16" height="12" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`;
  }
  function chacra(cx, yb) {
    let s = `<rect${CAJA} x="${n(cx - 12)}" y="${n(yb - 10)}" width="24" height="10" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    for (const dx of [-6, 0, 6]) s += `<path${CAJA} d="M${n(cx + dx)} ${n(yb - 10)}L${n(cx + dx)} ${n(yb - 18)}M${n(cx + dx)} ${n(yb - 14)}L${n(cx + dx - 3)} ${n(yb - 17)}M${n(cx + dx)} ${n(yb - 14)}L${n(cx + dx + 3)} ${n(yb - 17)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
    return s;
  }
  function rio(d, G, corte) {
    const k = G.k, yR = G.yR, X = u => RL + u * k, Y = v => yR - v * k;
    const A = [0, d.a || 1], B = [d.d || 1, d.b || 1];
    let s = '';
    // El río: una franja con su orilla y ondas.
    s += `<rect${CAJA} x="${n(M + 2)}" y="${n(yR)}" width="${n(W - 2 * M - 4)}" height="10" fill="var(--c-i)" fill-opacity="0.22"/>`
      + `<line${CAJA} x1="${n(M + 2)}" y1="${n(yR)}" x2="${n(W - M - 2)}" y2="${n(yR)}" stroke="var(--c-i)" stroke-width="2"/>`;
    s += txt(W - M - 2, yR + 26, 'río', { ancla: 'end', color: 'i', peso: 700 });
    if (d.calle) s += `<line${CAJA} x1="${n(M + 2)}" y1="${n(Y(d.calle))}" x2="${n(W - M - 2)}" y2="${n(Y(d.calle))}" stroke="currentColor" stroke-width="3" stroke-opacity="0.5"/>`
      + txt(W - M - 2, Y(d.calle) - 6, d.nombreCalle || 'camino', { ancla: 'end', peso: 700 });
    // Medidas: a junto a A, b junto a B (líneas punteadas hasta el río), d sobre el río.
    s += `<line${CAJA} x1="${n(X(A[0]))}" y1="${n(Y(A[1]))}" x2="${n(X(A[0]))}" y2="${n(yR)}" stroke="var(--c-o)" stroke-width="1.5" stroke-dasharray="3 3"/>`
      + `<line${CAJA} x1="${n(X(B[0]))}" y1="${n(Y(B[1]))}" x2="${n(X(B[0]))}" y2="${n(yR)}" stroke="var(--c-i)" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    // a y b junto a su línea, sin pisar la orilla: si la línea es corta, el rótulo sube al lado de la casa o la chacra
    // (lector en frío, 2 dic: «6 m» quedaba encima del río).
    const yRot = v => Math.min((Y(v) + yR) / 2 + 5, yR - 6);
    s += rot(d.rotA, X(A[0]) - (yR - Y(A[1]) < 26 ? 14 : 5), yRot(A[1]), corte, { ancla: 'end', min: M, max: X(A[0]) - 3 });
    s += rot(d.rotB, X(B[0]) + (yR - Y(B[1]) < 26 ? 15 : 5), yRot(B[1]), corte, { min: X(B[0]) + 3, max: W - M });
    // El camino y el punto del río.
    const reflejoVisible = d.reflejo !== undefined && corte >= d.reflejo;
    if (d.x !== null && d.x !== undefined) {
      const P = [X(d.x), yR];
      s += g(d.papelL, `<line${CAJA} x1="${n(X(A[0]))}" y1="${n(Y(A[1]))}" x2="${n(P[0])}" y2="${n(P[1])}" stroke="${col(d.papelL)}" stroke-width="3" stroke-linecap="round"/>`
        + `<line${CAJA} x1="${n(P[0])}" y1="${n(P[1])}" x2="${n(X(B[0]))}" y2="${n(Y(B[1]))}" stroke="${col(d.papelL)}" stroke-width="3" stroke-linecap="round"/>`
        + `<circle${CAJA} cx="${n(P[0])}" cy="${n(P[1])}" r="5" fill="${col(d.papelL)}"/>`);
      if (reflejoVisible) {
        const B2 = [X(B[0]), yR + B[1] * k];
        s += `<line${CAJA} x1="${n(P[0])}" y1="${n(P[1])}" x2="${n(B2[0])}" y2="${n(B2[1])}" stroke="var(--c-i)" stroke-width="2" stroke-dasharray="5 4"/>`
          + `<line${CAJA} x1="${n(X(B[0]))}" y1="${n(yR)}" x2="${n(B2[0])}" y2="${n(B2[1])}" stroke="var(--c-i)" stroke-width="1.5" stroke-dasharray="3 3"/>`
          + `<circle${CAJA} cx="${n(B2[0])}" cy="${n(B2[1])}" r="5" fill="none" stroke="var(--c-i)" stroke-width="2"/>`
          + txt(B2[0] - 9, B2[1] + 5, 'B′', { color: 'i', peso: 700, tam: 16, ancla: 'end', max: B2[0] - 7 });
      }
    }
    // Casa A y chacra B, con su letra.
    s += casa(X(A[0]), Y(A[1]) - 2) + txt(X(A[0]) + 14, Y(A[1]) - 6, 'A', { peso: 700, tam: 16 });
    s += chacra(X(B[0]), Y(B[1]) - 2) + txt(X(B[0]) - 16, Y(B[1]) - 6, 'B', { peso: 700, tam: 16, ancla: 'end' });
    if (d.rotD) s += `<line${CAJA} x1="${n(X(A[0]))}" y1="${n(yR + 18)}" x2="${n(X(B[0]))}" y2="${n(yR + 18)}" stroke="currentColor" stroke-width="1"/>`
      + `<line${CAJA} x1="${n(X(A[0]))}" y1="${n(yR + 14)}" x2="${n(X(A[0]))}" y2="${n(yR + 22)}" stroke="currentColor" stroke-width="1"/><line${CAJA} x1="${n(X(B[0]))}" y1="${n(yR + 14)}" x2="${n(X(B[0]))}" y2="${n(yR + 22)}" stroke="currentColor" stroke-width="1"/>`;
    // d, abajo de la franja del río y separado de ella (antes quedaba pegado).
    s += rot(d.rotD, X(A[0]) - 4, yR + 28, corte, { ancla: 'end', min: M, max: X(A[0]) - 3 });
    return `<g class="kit-objeto" data-objeto="rio" data-prueba="si">${s}</g>`;
  }

  // ---------- Geometría común ----------
  const GEO = { viajes: geoViajes, votos: geoVotos, cerco: geoCerco, ventas: geoVentas, tablero: geoTablero, rio: geoRio };
  const DIB = { viajes, votos, cerco, ventas, tablero, rio };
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
  // Valores que cambian con el corte (pasos de «Mira»): una lista de valores simples, uno por corte (el último se
  // queda). Así una misma figura compara dos casos paso a paso sin cambiar de alto.
  const POR_CORTE = ['x', 'y', 'p', 'q', 'rotX', 'rotY', 'rotS', 'rotP', 'rotQ', 'rotR', 'precio', 'fantasmas', 'papelR'];
  function resolver(d, corte) {
    const r = Object.assign({}, d);
    for (const k of POR_CORTE) if (Array.isArray(d[k]) && k !== 'fantasmas') r[k] = d[k][Math.min(corte, d[k].length - 1)];
    if (Array.isArray(d.fantasmas) && Array.isArray(d.fantasmas[0])) r.fantasmas = d.fantasmas[Math.min(corte, d.fantasmas.length - 1)];
    if (d.listas) r.listas = d.listas.map(l => (Array.isArray(l.votos) ? Object.assign({}, l, { votos: l.votos[Math.min(corte, l.votos.length - 1)] }) : l));
    return r;
  }
  function dibujar(d0, e = {}) {
    const corte = e.corte || 0, d = resolver(d0, corte), G = geometria(d);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  const NOMBRE = { bote: 'Un bote', montacargas: 'Un montacargas', combi: 'Una combi', bus: 'Un bus' };
  const COSAS = { persona: 'personas', bolsa: 'bolsas', caja: 'cajas' };
  function alt(d0) {
    const d = resolver(d0, 0), partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'viajes') partes.push(`${NOMBRE[d.vehiculo] || 'Un vehículo'} con ${d.lugares || 1} lugares por viaje: ${(d.filas || []).map((f, i) => `${tt(f.rotulo === undefined ? `viaje ${i + 1}` : f.rotulo)} lleva ${f.lleva || 0} ${COSAS[d.cosa] || 'personas'}`).join('; ')}${d.espera !== undefined ? `; esperan ${d.espera}` : ''}`);
    if (d.escena === 'votos') partes.push(`Pizarra de la elección: ${(d.listas || []).map(l => `${l.nombre}, ${l.votos === '?' ? 'votos que no se saben' : `${l.votos} votos`}`).join('; ')}`);
    if (d.escena === 'cerco') partes.push(`Biohuerto rectangular cercado con malla${d.pared ? ', con la pared del colegio en un lado' : ''}${d.divisiones ? `, partido en ${d.divisiones + 1} parcelas` : ''}${[d.rotX, d.rotY, d.rotS].filter(Boolean).length ? `: ${[d.rotX, d.rotY, d.rotS].filter(Boolean).map(tt).join(', ')}` : ''}`);
    if (d.escena === 'ventas') partes.push(`${d.puesto || 'Boletería'}${d.precio ? ` con el precio ${tt(d.precio)}` : ''} y un rectángulo de alto el precio y ancho las personas${[d.rotP, d.rotQ, d.rotR].filter(Boolean).length ? `: ${[d.rotP, d.rotQ, d.rotR].filter(Boolean).map(tt).join(', ')}` : ''}`);
    if (d.escena === 'tablero') partes.push(`Tablero de ${d.filas} por ${d.columnas} casillas, oscuras y claras, con ${(d.tapadas || []).length} casillas tapadas y ${(d.fichas || []).length} fichas de dominó`);
    if (d.escena === 'rio') partes.push(`La casa A y la chacra B del mismo lado de un río${d.calle ? ' y de un camino' : ''}${[d.rotA, d.rotB, d.rotD, d.rotD].filter(Boolean).length ? `: ${[d.rotA, d.rotB, d.rotD].filter(Boolean).map(tt).join(', ')}` : ''}${d.x !== null && d.x !== undefined ? '; un camino de A al río y del río a B' : ''}`);
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de máximos y mínimos') + '.';
  }

  return { id: 'rm-optimo', dibujar, alt, geometria, PAPELES, constantes: { W, CX, CW, CH, VX, VW } };
});
