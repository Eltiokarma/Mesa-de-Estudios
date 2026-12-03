/*
 * Pieza «rm-pesadas» (3 dic 2026, etapa 12): los objetos de «Cortes, pesadas y balanzas», dibujados por la sesión como
 * prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/razonamiento-matematico/cortes-y-pesadas.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (la soga con sus cortes y sus trozos, el aro
 * cerrado, los postes de una calle, la cartulina con la guillotina, la balanza de platillos con frutas, pesas, sacos,
 * montones de arroz o canicas); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'soga'       una soga abierta (con sus dos puntas) o un aro cerrado, partida por c cortes en trozos iguales; con
 *                postes: true, una calle (o un contorno cerrado) con postes en vez de cortes (con arbol: true, árboles).
 *   'cartulina'  una cartulina de filas × columnas tarjetas bajo la cuchilla de una guillotina; los cortes son líneas
 *                (punteadas hasta hacerse) o, en una tira, las piezas ya separadas (piezas: [4, 4]).
 *   'balanza'    una o varias balanzas de platillos (de las que tienen los platillos arriba, como en el mercado), con lo
 *                que hay en cada platillo y, si se pide, lo que queda afuera en la mesa.
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): el primer dato (L, T, M, N, el saco)
 *   factor .... turquesa (i): el segundo dato o el factor (d, p, las pesas)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta
 *   (sin papel) tinta
 * Cada objeto tiene color fijo en toda la unidad: piña naranja, papaya turquesa, mango y canica en tinta, saco y montón
 * naranja, pesa turquesa. El papel de un objeto colorea solo su número (rótulo o «×n»): así el mango no se vuelve violeta
 * al resolver, solo su «×12». Sin verde ni carmín. PAPELES lo exporta para las pruebas.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], notas: n (líneas reservadas)
 *   soga:      cerrada, cortes: c, separar (los trozos se ven sueltos), postes (postes en vez de cortes: abierta, c + 1
 *              postes con las dos puntas; cerrada, c postes; con parcial, solo los dos primeros, sin decir cuántos son), arbol,
              rotL, rotTrozo: { t, papel } | 'texto' (en una cota sobre el primer trozo), trozo: d ÷ L (sin cortes, el largo
              de esa cota), marcas: c que se ven
 *              (por corte: una lista)
 *   cartulina: filas, columnas, piezas: [tamaños] (una tira partida: suman las columnas), lineas: [{ eje: 'v' | 'h', en,
 *              hecho, desde }] (línea entre la columna en − 1 y la en, o entre las filas), rotulo: 'texto' (debajo)
 *   balanza:   balanzas: [{ izq: [cosa], der: [cosa], estado: 'igual' | 'izq' | 'der', rotIzq, rotDer, desde }],
 *              afuera: [cosa] (en la mesa, con su rótulo «Afuera»), rotAfuera
 *              cosa = { tipo: 'pina' | 'papaya' | 'mango' | 'pesa' | 'saco' | 'monton' | 'canica', n, t, papel, desde }
 *              (n: cuántas; hasta 4 se dibujan una por una, más van con «×n»; t: el rótulo de la pesa, el saco o el montón)
 *   Por corte (pasos de «Mira»): estado, rotIzq, rotDer, cortes, piezas y marcas pueden ser una lista (un valor por corte).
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

  // ---------- Soga, aro y postes ----------
  const SX0 = 24, SX1 = 296, RA = 56, PASO = 64;
  function geoSoga(d, y) {
    if (d.cerrada) return { y0: y + 8, alto: 8 + 2 * RA + 42 + 2 * 22 + 4 };
    return { y0: y + 34, alto: 34 + 12 + 22 + 30 + 4 };
  }
  // Un pedazo de soga entre x0 y x1 (abierta): banda con su trenzado.
  function trozoAbierto(x0, x1, ym, p) {
    const c = col(p);
    let s = `<rect${CAJA} x="${n(x0)}" y="${n(ym - 5)}" width="${n(Math.max(2, x1 - x0))}" height="10" rx="5" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="1.5"/>`;
    for (let x = x0 + 6; x + 4 <= x1 - 3; x += 8) s += `<line${CAJA} x1="${n(x)}" y1="${n(ym + 4)}" x2="${n(x + 4)}" y2="${n(ym - 4)}" stroke="${c}" stroke-width="1" stroke-opacity="0.6"/>`;
    return s;
  }
  function soga(d, G, corte) {
    const c = Math.max(0, Math.round(d.cortes || 0)), marcas = d.marcas === undefined ? c : Math.max(0, Math.round(d.marcas));
    let s = '';
    if (d.cerrada) {
      const cx = W / 2, cy = G.y0 + RA + 20, hueco = d.separar === false ? 0 : 0.12;
      if (d.postes) {
        s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(RA)}" fill="none" stroke="currentColor" stroke-width="2"/>`;
        // Con parcial, solo los dos primeros postes (el dibujo no dice cuántos son).
        const angulos = d.parcial ? [-Math.PI / 2, -Math.PI / 2 + 0.7] : Array.from({ length: c }, (_, i) => 2 * Math.PI * i / Math.max(c, 1) - Math.PI / 2);
        for (const a of angulos) {
          const px = cx + RA * Math.cos(a), py = cy + RA * Math.sin(a);
          s += d.arbol
            ? `<rect${CAJA} x="${n(px - 2)}" y="${n(py - 2)}" width="4" height="8" rx="0.5" fill="var(--c-i)" fill-opacity="0.5" stroke="var(--c-i)" stroke-width="1.2"/><circle${CAJA} cx="${n(px)}" cy="${n(py - 8)}" r="6.5" fill="var(--c-i)" fill-opacity="0.3" stroke="var(--c-i)" stroke-width="1.5"/>`
            : `<rect${CAJA} x="${n(px - 3)}" y="${n(py - 9)}" width="6" height="14" rx="1" fill="var(--c-i)" fill-opacity="0.4" stroke="var(--c-i)" stroke-width="1.5"/>`;
        }
      } else if (c === 0) {
        s += `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(RA)}" fill="none" stroke="currentColor" stroke-width="10" stroke-opacity="0.22"/>`
          + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(RA + 5)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`
          + `<circle${CAJA} cx="${n(cx)}" cy="${n(cy)}" r="${n(RA - 5)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
      } else {
        for (let i = 0; i < c; i++) {
          const a0 = 2 * Math.PI * i / c - Math.PI / 2 + hueco / 2, a1 = 2 * Math.PI * (i + 1) / c - Math.PI / 2 - hueco / 2;
          const p = (r, a) => `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`, grande = a1 - a0 > Math.PI ? 1 : 0;
          s += `<path${CAJA} d="M${p(RA + 5, a0)}A${RA + 5} ${RA + 5} 0 ${grande} 1 ${p(RA + 5, a1)}L${p(RA - 5, a1)}A${RA - 5} ${RA - 5} 0 ${grande} 0 ${p(RA - 5, a0)}Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
        }
        // Las marcas de corte, afuera del aro.
        for (let i = 0; i < Math.min(marcas, c); i++) {
          const a = 2 * Math.PI * i / c - Math.PI / 2;
          s += `<line x1="${n(cx + (RA + 9) * Math.cos(a))}" y1="${n(cy + (RA + 9) * Math.sin(a))}" x2="${n(cx + (RA + 17) * Math.cos(a))}" y2="${n(cy + (RA + 17) * Math.sin(a))}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`;
        }
      }
      const yl = cy + RA + 30;
      s += rot(d.rotL, cx, yl, corte, { ancla: 'middle' });
      s += rot(d.rotTrozo, cx, yl + 22, corte, { ancla: 'middle' });
      return `<g class="kit-objeto" data-objeto="soga" data-prueba="si">${s}</g>`;
    }
    const ym = G.y0 + 6, largo = SX1 - SX0;
    if (d.postes) {
      s += `<line${CAJA} x1="${n(SX0)}" y1="${n(ym + 6)}" x2="${n(SX1)}" y2="${n(ym + 6)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
      // Con parcial, solo los dos primeros postes, a PASO uno del otro (el dibujo no dice cuántos son).
      const xs = d.parcial ? [SX0, SX0 + PASO] : Array.from({ length: c + 1 }, (_, i) => SX0 + largo * i / Math.max(c, 1));
      for (const x of xs) s += d.arbol
        ? `<rect${CAJA} x="${n(x - 2)}" y="${n(ym - 3)}" width="4" height="9" rx="0.5" fill="var(--c-i)" fill-opacity="0.5" stroke="var(--c-i)" stroke-width="1.2"/><circle${CAJA} cx="${n(x)}" cy="${n(ym - 9)}" r="7" fill="var(--c-i)" fill-opacity="0.3" stroke="var(--c-i)" stroke-width="1.5"/>`
        : `<rect${CAJA} x="${n(x - 3)}" y="${n(ym - 14)}" width="6" height="20" rx="1" fill="var(--c-i)" fill-opacity="0.4" stroke="var(--c-i)" stroke-width="1.5"/>`;
    } else {
      const gap = d.separar === false ? 0 : 7;
      for (let i = 0; i <= c; i++) {
        const a = SX0 + largo * i / (c + 1) + (i ? gap / 2 : 0), b = SX0 + largo * (i + 1) / (c + 1) - (i < c ? gap / 2 : 0);
        // Con cortes hechos, el primer trozo lleva el color de su largo; sin cortes, la soga entera va en tinta (su largo
        // se mide con la cota de arriba, no pintando toda la soga).
        s += trozoAbierto(a, b, ym, c > 0 && i === 0 && norm(d.rotTrozo) ? norm(d.rotTrozo).papel : undefined);
      }
      // Las puntas sueltas: un nudo en cada una.
      s += `<circle${CAJA} cx="${n(SX0)}" cy="${n(ym)}" r="6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/><circle${CAJA} cx="${n(SX1)}" cy="${n(ym)}" r="6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/>`;
      for (let i = 1; i <= Math.min(marcas, c); i++) {
        const x = SX0 + largo * i / (c + 1);
        s += `<path${CAJA} d="M${n(x - 4)} ${n(ym + 9)}L${n(x)} ${n(ym + 15)}L${n(x + 4)} ${n(ym + 9)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
      }
    }
    // El largo de un trozo, en una cota arriba del primero (o entre los dos primeros postes); el largo entero, en una cota
    // abajo. Sin cortes, trozo (d ÷ L) dice cuánto mide el trozo en la soga; si sale muy corto, se dibuja de 40 y quien
    // llama avisa que no está a escala.
    const t0 = norm(d.rotTrozo);
    if (t0 && ve(t0, corte)) {
      const frac = c > 0 ? 1 / (c + 1) : (d.trozo > 0 && d.trozo < 1 ? d.trozo : 0.25);
      const xa = SX0, xb = d.postes ? (d.parcial ? SX0 + PASO : SX0 + largo / Math.max(c, 1)) : SX0 + Math.max(40, largo * frac);
      if (!d.postes) {
        const yk = ym - 13, cc = col(t0.papel);
        s += g(t0.papel, `<line${CAJA} x1="${n(xa)}" y1="${n(yk)}" x2="${n(xb)}" y2="${n(yk)}" stroke="${cc}" stroke-width="1.5"/>`
          + `<line${CAJA} x1="${n(xa)}" y1="${n(yk - 4)}" x2="${n(xa)}" y2="${n(yk + 4)}" stroke="${cc}" stroke-width="1.5"/>`
          + `<line${CAJA} x1="${n(xb)}" y1="${n(yk - 4)}" x2="${n(xb)}" y2="${n(yk + 4)}" stroke="${cc}" stroke-width="1.5"/>`);
      }
      s += rot(t0, (xa + xb) / 2, ym - 22, corte, { ancla: 'middle', min: M, max: W - M });
    }
    const L0 = norm(d.rotL);
    if (L0 && ve(L0, corte)) {
      const yc = ym + 24;
      s += g(L0.papel, `<line${CAJA} x1="${n(SX0)}" y1="${n(yc)}" x2="${n(SX1)}" y2="${n(yc)}" stroke="${col(L0.papel)}" stroke-width="1.5"/>`
        + `<line${CAJA} x1="${n(SX0)}" y1="${n(yc - 5)}" x2="${n(SX0)}" y2="${n(yc + 5)}" stroke="${col(L0.papel)}" stroke-width="1.5"/>`
        + `<line${CAJA} x1="${n(SX1)}" y1="${n(yc - 5)}" x2="${n(SX1)}" y2="${n(yc + 5)}" stroke="${col(L0.papel)}" stroke-width="1.5"/>`);
      s += rot(L0, W / 2, yc + 24, corte, { ancla: 'middle' });
    }
    return `<g class="kit-objeto" data-objeto="soga" data-prueba="si">${s}</g>`;
  }

  // ---------- Cartulina y guillotina ----------
  const CG = 26;   // alto de la guillotina
  function medidaCelda(d) {
    // Con el hueco del mayor número de piezas sueltas de todos los cortes: así la medida no cambia al partir la tira.
    const f = Math.max(1, d.filas || 1), m = Math.max(1, d.columnas || 1);
    const ps = Array.isArray(d.piezas) ? (Array.isArray(d.piezas[0]) ? Math.max(...d.piezas.map(x => x.length)) : d.piezas.length) : 1;
    const huecos = (Math.min(m, ps) - 1) * 8;
    return Math.min(30, (W - 2 * M - 40 - huecos) / m, 120 / f);
  }
  function geoCartulina(d, y) {
    const f = Math.max(1, d.filas || 1), k = medidaCelda(d);
    return { y0: y + CG + 20, alto: CG + 20 + f * k + 10 + (d.rotulo !== undefined ? 22 : 0) + 4, k };
  }
  function cartulina(d, G, corte) {
    const f = Math.max(1, d.filas || 1), m = Math.max(1, d.columnas || 1), k = G.k;
    const piezas = d.piezas && d.piezas.length ? d.piezas : [m], huecos = (piezas.length - 1) * 8;
    const ancho = m * k + huecos, x0 = (W - ancho) / 2, y0 = G.y0;
    let s = '';
    // La guillotina: la mesa, la cuchilla arriba y su palanca.
    s += `<rect${CAJA} x="${n(x0 - 12)}" y="${n(y0 - CG - 6)}" width="${n(ancho + 24)}" height="10" rx="2" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`
      + `<path${CAJA} d="M${n(x0 - 12)} ${n(y0 - CG + 4)}L${n(x0 + ancho + 12)} ${n(y0 - CG + 4)}L${n(x0 + ancho + 12)} ${n(y0 - CG + 10)}L${n(x0 - 12)} ${n(y0 - CG + 14)}Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<line${CAJA} x1="${n(x0 + ancho + 12)}" y1="${n(y0 - CG - 1)}" x2="${n(Math.min(W - M - 2, x0 + ancho + 30))}" y2="${n(y0 - CG - 12)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    // Las tarjetas, pieza por pieza (en una tira partida, con su hueco).
    let xc = x0, col0 = 0;
    for (const p of piezas) {
      const w = p * k;
      s += `<rect${CAJA} x="${n(xc)}" y="${n(y0)}" width="${n(w)}" height="${n(f * k)}" rx="2" fill="var(--c-o)" fill-opacity="0.12" stroke="var(--c-o)" stroke-width="2"/>`;
      for (let i = 1; i < p; i++) s += `<line${CAJA} x1="${n(xc + i * k)}" y1="${n(y0)}" x2="${n(xc + i * k)}" y2="${n(y0 + f * k)}" stroke="var(--c-o)" stroke-width="1" stroke-opacity="0.5"/>`;
      for (let j = 1; j < f; j++) s += `<line${CAJA} x1="${n(xc)}" y1="${n(y0 + j * k)}" x2="${n(xc + w)}" y2="${n(y0 + j * k)}" stroke="var(--c-o)" stroke-width="1" stroke-opacity="0.5"/>`;
      xc += w + 8; col0 += p;
    }
    // Las líneas de corte: punteadas si todavía no se hacen, llenas si ya se hicieron.
    for (const l of d.lineas || []) {
      if (!ve(l, corte)) continue;
      const lleno = l.hecho === true || (typeof l.hecho === 'number' && l.hecho <= corte);
      const est = lleno ? 'stroke-width="3"' : 'stroke-width="2" stroke-dasharray="5 4"';
      if (l.eje === 'h') s += `<line${CAJA} x1="${n(x0 - 8)}" y1="${n(y0 + l.en * k)}" x2="${n(x0 + ancho + 8)}" y2="${n(y0 + l.en * k)}" stroke="currentColor" ${est} stroke-linecap="round"/>`;
      else s += `<line${CAJA} x1="${n(x0 + l.en * k)}" y1="${n(y0 - 6)}" x2="${n(x0 + l.en * k)}" y2="${n(y0 + f * k + 6)}" stroke="currentColor" ${est} stroke-linecap="round"/>`;
    }
    if (d.rotulo !== undefined) s += rot(d.rotulo, W / 2, y0 + f * k + 26, corte, { ancla: 'middle', peso: 400 });
    return `<g class="kit-objeto" data-objeto="cartulina" data-prueba="si">${s}</g>`;
  }

  // ---------- Balanza de platillos ----------
  const BX = [92, 228], PL = 52, FIL = 26, TIL = 7;
  // Ancho de una cosa en el platillo (con su «×n» si va junta).
  function cosas(lado) {
    const out = [];
    for (const c0 of lado || []) {
      const q = c0.n === undefined ? 1 : c0.n;
      if (!(q > 0)) continue;
      const base = { pina: 22, papaya: 26, mango: 20, canica: 14 }[c0.tipo];
      if (base) {
        if (q <= 4) for (let i = 0; i < q; i++) out.push({ c: c0, ancho: base });
        else out.push({ c: c0, ancho: base + 4 + T.ancho(`×${q}`, TAM, 700), junto: q });
      } else {
        // Sacos, pesas y montones: hasta 4 uno por uno; más, uno solo con su «×n» (9 bolsas se leen «×9», no 4 dibujadas).
        const t = c0.t === undefined ? '' : String(c0.t), w = T.ancho(t, TAM, 700) + (c0.tipo === 'pesa' ? 12 : c0.tipo === 'saco' ? 20 : 26);
        const b0 = Math.max(c0.tipo === 'pesa' ? 30 : 36, w);
        if (q <= 4) for (let i = 0; i < q; i++) out.push({ c: c0, ancho: b0 });
        else out.push({ c: c0, ancho: b0 + 4 + T.ancho(`×${q}`, TAM, 700), junto: q, base: b0 });
      }
    }
    return out;
  }
  function filasDe(lado) {
    const r = [[]]; let w = 0;
    for (const o of cosas(lado)) {
      if (w + o.ancho > 2 * PL + 8 && r[r.length - 1].length) { r.push([]); w = 0; }
      r[r.length - 1].push(o); w += o.ancho + 2;
    }
    return r;
  }
  const porCorte = (x, corte) => (Array.isArray(x) ? x[Math.min(corte, x.length - 1)] : x);
  // Un platillo: lista de cosas, o una lista de esas listas (una por corte).
  const ladoCorte = (x, corte) => (Array.isArray(x) && Array.isArray(x[0]) ? x[Math.min(corte, x.length - 1)] : x || []);
  function nFilas(d) {
    let m = 1;
    for (const b of d.balanzas || []) for (const l of [b.izq, b.der]) {
      const ls = Array.isArray(l) && Array.isArray(l[0]) ? l : [l];
      for (const x of ls) m = Math.max(m, filasDe(x).length);
    }
    return Math.min(3, m);
  }
  const conRotulos = d => (d.balanzas || []).some(b => b.rotIzq !== undefined || b.rotDer !== undefined);
  function geoBalanza(d, y) {
    const nf = nFilas(d), fila = nf * FIL + TIL + 8 + 22 + 30 + (conRotulos(d) ? 24 : 4);
    const af = d.afuera !== undefined ? 40 : 0;
    return { y0: y + 4, fila, nf, alto: 4 + (d.balanzas || []).length * fila + af };
  }
  // Una cosa con su base en (x, yb), de ancho w.
  function cosaSVG(o, x, yb, corte) {
    const c0 = o.c, w = o.base || o.ancho, cx = x + (o.junto ? ({ pina: 22, papaya: 26, mango: 20, canica: 14 }[c0.tipo] || w) : w) / 2;
    // Cada objeto tiene un color fijo en toda la unidad (lección 11): el papel solo colorea su número (el rótulo o el
    // «×n»), no el objeto.
    const fruta = { pina: 'o', papaya: 'i' }[c0.tipo];
    const cc = fruta ? `var(--c-${fruta})` : 'currentColor';
    let s = '';
    if (c0.tipo === 'pina') {
      s += `<ellipse${CAJA} cx="${n(cx)}" cy="${n(yb - 8)}" rx="8" ry="8" fill="${cc}" fill-opacity="0.35" stroke="${cc}" stroke-width="1.5"/>`
        + `<path${CAJA} d="M${n(cx - 5)} ${n(yb - 12)}L${n(cx + 5)} ${n(yb - 4)}M${n(cx + 5)} ${n(yb - 12)}L${n(cx - 5)} ${n(yb - 4)}" fill="none" stroke="${cc}" stroke-width="1"/>`
        + `<path${CAJA} d="M${n(cx)} ${n(yb - 16)}L${n(cx - 5)} ${n(yb - 23)}M${n(cx)} ${n(yb - 16)}L${n(cx)} ${n(yb - 24)}M${n(cx)} ${n(yb - 16)}L${n(cx + 5)} ${n(yb - 23)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (c0.tipo === 'papaya') {
      // Media papaya abierta: la cáscara, la pulpa y sus pepas negras en el medio.
      s += `<ellipse${CAJA} cx="${n(cx)}" cy="${n(yb - 8)}" rx="12" ry="7.5" fill="${cc}" fill-opacity="0.3" stroke="${cc}" stroke-width="1.5"/>`
        + `<ellipse${CAJA} cx="${n(cx)}" cy="${n(yb - 8)}" rx="7.5" ry="3.5" fill="${cc}" fill-opacity="0.25" stroke="${cc}" stroke-width="1"/>`
        + [-4, -1.3, 1.3, 4].map(dx => `<circle${CAJA} cx="${n(cx + dx)}" cy="${n(yb - 8)}" r="1.2" fill="currentColor"/>`).join('');
    } else if (c0.tipo === 'mango') {
      // El mango: un riñón ladeado (más alto de un lado), con su tallo y una hoja.
      s += `<path${CAJA} d="M${n(cx - 9)} ${n(yb - 5)}A9 7.5 0 0 1 ${n(cx + 9)} ${n(yb - 10)}A9 7 0 0 1 ${n(cx - 9)} ${n(yb - 5)}Z" fill="${cc}" fill-opacity="0.18" stroke="${cc}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<line${CAJA} x1="${n(cx + 5)}" y1="${n(yb - 13)}" x2="${n(cx + 7)}" y2="${n(yb - 16)}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`
        + `<path${CAJA} d="M${n(cx + 7)} ${n(yb - 16)}A5 2.5 0 0 1 ${n(cx - 2)} ${n(yb - 17)}A5 2.5 0 0 1 ${n(cx + 7)} ${n(yb - 16)}Z" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1"/>`;
    } else if (c0.tipo === 'canica') {
      s += `<circle${CAJA} cx="${n(cx)}" cy="${n(yb - 6.5)}" r="6" fill="${cc}" fill-opacity="0.3" stroke="${cc}" stroke-width="1.5"/>`;
    } else if (c0.tipo === 'pesa') {
      const cp = 'var(--c-i)';
      s += `<path${CAJA} d="M${n(x + 2)} ${n(yb)}L${n(x + w - 2)} ${n(yb)}L${n(x + w - 6)} ${n(yb - 20)}L${n(x + 6)} ${n(yb - 20)}Z" fill="${cp}" fill-opacity="0.15" stroke="${cp}" stroke-width="1.5" stroke-linejoin="round"/>`
        + txt(x + w / 2, yb - 5, c0.t === undefined ? '' : c0.t, { ancla: 'middle', peso: 700, color: c0.papel ? tok(c0.papel) : 'i', min: -999, max: 999 });
    } else if (c0.tipo === 'saco') {
      const cp = 'var(--c-o)';
      s += `<path${CAJA} d="M${n(x + 3)} ${n(yb)}L${n(x + 1)} ${n(yb - 16)}L${n(x + 7)} ${n(yb - 22)}L${n(x + w - 7)} ${n(yb - 22)}L${n(x + w - 1)} ${n(yb - 16)}L${n(x + w - 3)} ${n(yb)}Z" fill="${cp}" fill-opacity="0.15" stroke="${cp}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<line${CAJA} x1="${n(x + w / 2 - 5)}" y1="${n(yb - 24)}" x2="${n(x + w / 2 + 5)}" y2="${n(yb - 24)}" stroke="${cp}" stroke-width="2" stroke-linecap="round"/>`
        + txt(x + w / 2, yb - 6, c0.t === undefined ? '' : c0.t, { ancla: 'middle', peso: 700, color: c0.papel ? tok(c0.papel) : 'o', min: -999, max: 999 });
    } else if (c0.tipo === 'monton') {
      const cp = 'var(--c-o)';
      s += `<path${CAJA} d="M${n(x + 1)} ${n(yb)}A${n(w / 2 - 1)} 21 0 0 1 ${n(x + w - 1)} ${n(yb)}Z" fill="${cp}" fill-opacity="0.15" stroke="${cp}" stroke-width="1.5"/>`
        + txt(x + w / 2, yb - 5, c0.t === undefined ? '' : c0.t, { ancla: 'middle', peso: 700, color: c0.papel ? tok(c0.papel) : 'o', min: -999, max: 999 });
    }
    if (o.junto) s += txt(x + ({ pina: 22, papaya: 26, mango: 20, canica: 14 }[c0.tipo] || w) + 3, yb - 5, `×${o.junto}`, { peso: 700, color: c0.papel ? tok(c0.papel) : ({ pina: 'o', papaya: 'i', saco: 'o', monton: 'o', pesa: 'i' }[c0.tipo]), min: -999, max: 999 });
    return c0.papel || c0.desde ? (ve(c0, corte) ? g(c0.papel, s) : '') : s;
  }
  function ladoSVG(lado, cx, yb, corte) {
    let s = '';
    filasDe(lado).forEach((fila, i) => {
      const w = fila.reduce((a, o) => a + o.ancho + 2, -2);
      let x = cx - w / 2;
      for (const o of fila) { s += cosaSVG(o, x, yb - i * FIL, corte); x += o.ancho + 2; }
    });
    return s;
  }
  function unaBalanza(d, b, y0, G, corte) {
    const est = porCorte(b.estado, corte) || 'igual', baja = est === 'izq' ? [TIL, -TIL] : est === 'der' ? [-TIL, TIL] : [0, 0];
    const yP = y0 + G.nf * FIL + TIL + 4, yCaja = yP + TIL + 22;
    let s = '';
    // El cuerpo de la balanza: la caja, las dos columnas y el fiel en el medio.
    s += `<path${CAJA} d="M${n(BX[0] - 40)} ${n(yCaja + 26)}L${n(BX[1] + 40)} ${n(yCaja + 26)}L${n(BX[1] + 28)} ${n(yCaja)}L${n(BX[0] - 28)} ${n(yCaja)}Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
    // El fiel: inclinado hacia el lado que baja; con estado 'duda' (todavía no se sabe), un «?» y los platillos parejos.
    const ang = est === 'izq' ? -0.35 : est === 'der' ? 0.35 : 0;
    s += `<circle${CAJA} cx="${W / 2}" cy="${n(yCaja + 13)}" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    if (est === 'duda') s += txt(W / 2, yCaja + 18, '?', { ancla: 'middle', peso: 700 });
    else s += `<line${CAJA} x1="${W / 2}" y1="${n(yCaja + 13)}" x2="${n(W / 2 + 8 * Math.sin(ang))}" y2="${n(yCaja + 13 - 8 * Math.cos(ang))}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
    for (const k of [0, 1]) {
      const x = BX[k], y = yP + baja[k];
      s += `<line${CAJA} x1="${x}" y1="${n(y + 5)}" x2="${x}" y2="${n(yCaja)}" stroke="currentColor" stroke-width="3"/>`
        + `<path${CAJA} d="M${n(x - PL)} ${n(y)}L${n(x - PL + 8)} ${n(y + 5)}L${n(x + PL - 8)} ${n(y + 5)}L${n(x + PL)} ${n(y)}Z" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`;
      s += ladoSVG(ladoCorte(k ? b.der : b.izq, corte), x, y - 1, corte);
    }
    if (conRotulos(d)) {
      const yr = yCaja + 26 + 20;
      s += rot(porCorte(b.rotIzq, corte), BX[0], yr, corte, { ancla: 'middle', min: M, max: W / 2 - 3 });
      s += rot(porCorte(b.rotDer, corte), BX[1], yr, corte, { ancla: 'middle', min: W / 2 + 3, max: W - M });
    }
    return s;
  }
  function balanza(d, G, corte) {
    let s = '';
    (d.balanzas || []).forEach((b, i) => { if (ve(b, corte)) s += unaBalanza(d, b, G.y0 + i * G.fila, G, corte); });
    if (d.afuera !== undefined) {
      const ya = G.y0 + (d.balanzas || []).length * G.fila + 30;
      s += `<line${CAJA} x1="${n(M + 2)}" y1="${n(ya + 2)}" x2="${n(W - M - 2)}" y2="${n(ya + 2)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
      const ra = d.rotAfuera === undefined ? 'Afuera' : d.rotAfuera;
      s += rot(ra, M + 2, ya - 6, corte, { peso: 700, max: 96 });
      let x = M + 2 + (ra ? T.ancho(tt(ra), TAM, 700) + 10 : 0);
      for (const o of cosas(ladoCorte(d.afuera, corte))) { s += cosaSVG(o, x, ya, corte); x += o.ancho + 2; }
    }
    return `<g class="kit-objeto" data-objeto="balanza" data-prueba="si">${s}</g>`;
  }

  // ---------- Geometría común ----------
  const GEO = { soga: geoSoga, cartulina: geoCartulina, balanza: geoBalanza };
  const DIB = { soga, cartulina, balanza };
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
  const POR_CORTE = ['cortes', 'piezas', 'marcas', 'rotL', 'rotTrozo'];
  function resolver(d, corte) {
    const r = Object.assign({}, d);
    for (const k of POR_CORTE) if (Array.isArray(d[k]) && !(k === 'piezas' && typeof d[k][0] === 'number')) r[k] = d[k][Math.min(corte, d[k].length - 1)];
    return r;
  }
  function dibujar(d0, e = {}) {
    const corte = e.corte || 0, d = resolver(d0, corte), G = geometria(d0);
    let s = '';
    if (d.meta) s += txt(M + 2, G.yMeta + 16, d.meta, { peso: 700 });
    if (DIB[d.escena]) s += DIB[d.escena](d, G, corte);
    notasDe(d).forEach((x, k) => { if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d0) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  const NOMBRES = { pina: ['piña', 'piñas'], papaya: ['papaya', 'papayas'], mango: ['mango', 'mangos'], canica: ['canica', 'canicas'], pesa: ['pesa', 'pesas'], saco: ['saco', 'sacos'], monton: ['montón', 'montones'] };
  const describe = lado => (lado || []).map(c0 => { const q = c0.n === undefined ? 1 : c0.n, nm = NOMBRES[c0.tipo] || ['cosa', 'cosas']; return `${q} ${q === 1 ? nm[0] : nm[1]}${c0.t ? ` de ${c0.t}` : ''}`; }).join(', ') || 'nada';
  function alt(d0) {
    const d = resolver(d0, 0), partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'soga') partes.push(d.postes ? `${d.cerrada ? 'Un contorno cerrado' : 'Una calle recta'} con ${d.arbol ? 'árboles' : 'postes'} a la misma distancia${d.parcial ? ' (se ven los dos primeros)' : `: ${d.cerrada ? d.cortes : (d.cortes || 0) + 1} postes`}${[d.rotL, d.rotTrozo].filter(Boolean).length ? `; ${[d.rotL, d.rotTrozo].filter(Boolean).map(tt).join(', ')}` : ''}` : `${d.cerrada ? 'Un aro cerrado' : 'Una soga con sus dos puntas'}${d.cortes ? `, con ${d.cortes} ${d.cortes === 1 ? 'corte' : 'cortes'}` : ', sin cortes'}${[d.rotL, d.rotTrozo].filter(Boolean).length ? `: ${[d.rotL, d.rotTrozo].filter(Boolean).map(tt).join(', ')}` : ''}`);
    if (d.escena === 'cartulina') partes.push(`Una guillotina sobre una cartulina de ${d.filas || 1} por ${d.columnas || 1} tarjetas${d.piezas && d.piezas.length > 1 ? `, ya partida en ${d.piezas.length} piezas` : ''}${(d.lineas || []).length ? `, con ${(d.lineas || []).length} líneas de corte marcadas` : ''}`);
    if (d.escena === 'balanza') {
      (d.balanzas || []).forEach((b, i) => {
        const est = porCorte(b.estado, 0) || 'igual';
        partes.push(`Balanza ${i + 1}: a la izquierda ${describe(ladoCorte(b.izq, 0))}; a la derecha ${describe(ladoCorte(b.der, 0))}; ${est === 'igual' ? 'en equilibrio' : est === 'duda' ? 'todavía no se sabe hacia dónde se inclina' : est === 'izq' ? 'baja la izquierda' : 'baja la derecha'}`);
      });
      if (d.afuera !== undefined) partes.push(`Afuera: ${describe(ladoCorte(d.afuera, 0))}`);
    }
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de cortes y pesadas') + '.';
  }

  return { id: 'rm-pesadas', dibujar, alt, geometria, PAPELES, constantes: { W, BX, PL } };
});
