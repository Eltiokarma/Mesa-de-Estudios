/*
 * Pieza «rm-enunciado» (1 dic 2026, etapa 10): los objetos de «Planteo de ecuaciones», dibujados por la sesión como
 * prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/razonamiento-matematico/planteo-de-ecuaciones.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (el agua que queda, los alumnos en las bancas, las
 * edades en tres momentos, el camino de la combi, los cuadernos que alcanzan); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'tanque'   el tanque de agua (cilindro con tapa), con capas de abajo arriba: el agua que queda y lo que se usó
 *              (punteado). Con llaves: ['A', 'B'], una o dos llaves arriba que lo llenan, con su chorro de agua; con
 *              desague: 'B', un caño abajo a la izquierda que lo vacía, con gotas que caen (lector en frío, 1 dic: las
 *              llaves parecían ganchos y el desagüe estaba arriba, como si llenara).
 *   'bancas'   filas de bancas del patio con alumnos sentados (cabezas); bancas vacías punteadas; «?» bancas; los que
 *              quedan de pie, parados a la derecha (lector en frío, 1 dic: no se veían ni las vacías ni los de pie).
 *   'edades'   un cuadro de edades: personas (silueta y nombre) en filas, momentos en columnas.
 *   'ruta'     la carretera entre dos pueblos (o un río, con rio: true) y, debajo, cada viaje como un tramo con sus horas
 *              marcadas y su vehículo: combi, auto, bus, camion, moto, bici o bote (lector en frío, 1 dic: todos eran la
 *              misma cajita).
 *   'estante'  el estante de la librería: una repisa por compra, con sus cuadernos.
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): el primer dato (lo que queda, lo que sobra, la diferencia, la llave A, el viaje 1, el gasto)
 *   factor .... turquesa (i): el factor o el segundo dato (fracciones, por banca, la llave B, el viaje 2, el precio)
 *   tiempo .... carmín (h): el tiempo que pasa (años, horas)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta
 *   (sin papel) tinta
 * PAPELES lo exporta para las pruebas.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }], notas: n (líneas reservadas)
 *   tanque:  capas: [{ f: 0..1 (alto, parte del tanque), papel, usada: true (punteada, sin agua), t: rótulo, desde }],
 *            llaves: ['A', 'B'] (con papel dato y factor), desague: 'B' (papel factor), marcas: [{ f: nivel 0..1, t, papel, desde }] (una raya en el
 *            borde y su rótulo a la derecha), flechas: true (flechas hacia arriba entre marcas seguidas)
 *   bancas:  filas: [{ rotulo: { t, papel } | 'texto', bancas: n | '?', por: k, sentados: s, pie: p (de pie), vacias: v y
 *            media: c (con bancas '?': las v últimas vacías y, antes, una con c), papel, desde }]
 *   edades:  columnas: ['Hace 5 años', 'Hoy', …], personas: [{ nombre, alto: 0.7..1, celdas: [{ t, papel, desde } | null] }]
 *   ruta:    origen, destino, rio, D: { t, papel } (sobre la carretera), viajes: [{ rotulo, vehiculo, largo: 0..1, desde: 'izq' | 'der',
 *            horas: h (marcas, cada una un tramo de igual largo; puede ser decimal), papel, aparece }]
 *   estante: repisas: [{ rotulo, n: k | '?', papel, desde }]
 * }
 * estado = { corte: 0..n }: se ve lo que tiene desde ≤ corte (un viaje con «aparece»). El alto no cambia con el estado.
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
  const PAPELES = { dato: 'o', factor: 'i', tiempo: 'h', seguro: 'f', tenue: 'tenue' };
  const n = T.n, esc = T.esc;
  const CAJA = ' data-caja="si"';
  const tok = p => (PAPELES[p] && PAPELES[p] !== 'tenue' ? PAPELES[p] : undefined);
  const col = p => (tok(p) ? `var(--c-${tok(p)})` : 'currentColor');
  const norm = x => (x === null || x === undefined ? null : typeof x === 'object' ? x : { t: String(x) });
  const ve = (x, corte) => !x || (x.desde || 0) <= corte;
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  // Un rótulo con su papel: { t, papel } o un texto; si no se ve todavía, nada.
  function rot(x, cx, y, corte, o = {}) {
    const c = norm(x);
    if (!c || !ve(c, corte) || c.t === undefined || c.t === '') return '';
    return g(c.papel, txt(cx, y, c.t, Object.assign({ peso: 700, color: tok(c.papel) }, o)));
  }

  // ---------- Tanque ----------
  const TX = 34, TW = 96, TH = 150, DOMO = 14;
  function geoTanque(d, y) {
    const conLlaves = (d.llaves || []).length > 0;
    const yDomo = y + (conLlaves ? 34 : 8);
    return { yDomo, yTop: yDomo + DOMO, yBot: yDomo + DOMO + TH, alto: (conLlaves ? 34 : 8) + DOMO + TH + 10 + (d.desague ? 10 : 0) };
  }
  function tanque(d, G, corte) {
    const { yTop, yBot, yDomo } = G, x0 = TX, x1 = TX + TW;
    let s = '';
    // Capas de abajo arriba.
    let acum = 0;
    const rotulos = [];
    for (const c of d.capas || []) {
      const h = Math.max(0, Math.min(1, c.f || 0)) * TH, yb = yBot - acum * TH, ya = yb - h;
      acum += c.f || 0;
      if (!ve(c, corte) || h <= 0) continue;
      if (c.usada) s += `<rect${CAJA} x="${n(x0 + 3)}" y="${n(ya + 1)}" width="${n(TW - 6)}" height="${n(Math.max(0, h - 2))}" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.5" stroke-dasharray="4 4"/>`;
      else s += g(c.papel === 'seguro' ? 'seguro' : undefined, `<rect${CAJA} x="${n(x0 + 1)}" y="${n(ya)}" width="${n(TW - 2)}" height="${n(h)}" fill="${col(c.papel)}" fill-opacity="${tok(c.papel) ? 0.28 : 0.14}"/>`
        + `<line${CAJA} x1="${n(x0 + 1)}" y1="${n(ya)}" x2="${n(x1 - 1)}" y2="${n(ya)}" stroke="${col(c.papel)}" stroke-width="2"/>`);
      if (c.t) rotulos.push({ c, y: ya + h / 2 });
    }
    // El tanque: cuerpo y tapa (contienen las capas a propósito).
    s += `<path${CAJA} d="M${n(x0)} ${n(yTop)}L${n(x0)} ${n(yBot)}L${n(x1)} ${n(yBot)}L${n(x1)} ${n(yTop)}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path${CAJA} d="M${n(x0)} ${n(yTop)}L${n(x0 + 14)} ${n(yDomo)}L${n(x1 - 14)} ${n(yDomo)}L${n(x1)} ${n(yTop)}Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<line${CAJA} x1="${n(x0 - 6)}" y1="${n(yBot + 4)}" x2="${n(x1 + 6)}" y2="${n(yBot + 4)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    // Llaves: un caño que llega de afuera, la manija arriba y el pico hacia abajo, con su chorro de agua y su letra.
    (d.llaves || []).forEach((L, k) => {
      const p = k === 0 ? 'dato' : 'factor', cx = k === 0 ? x0 + 22 : x1 - 22, lado = k === 0 ? -1 : 1, yc = yDomo - 26;
      s += `<path d="M${n(cx + lado * 20)} ${n(yc)}L${n(cx)} ${n(yc)}L${n(cx)} ${n(yc + 9)}" fill="none" stroke="${col(p)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<path d="M${n(cx + lado * 10)} ${n(yc - 2)}L${n(cx + lado * 10)} ${n(yc - 6)}M${n(cx + lado * 10 - 4)} ${n(yc - 6)}L${n(cx + lado * 10 + 4)} ${n(yc - 6)}" fill="none" stroke="${col(p)}" stroke-width="2.5" stroke-linecap="round"/>`
        + `<line x1="${n(cx)}" y1="${n(yc + 13)}" x2="${n(cx)}" y2="${n(yDomo - 1)}" stroke="${col(p)}" stroke-width="2" stroke-dasharray="2 3" stroke-linecap="round"/>`
        + txt(k === 0 ? cx + 7 : cx - 7, yDomo - 6, L, { peso: 700, color: tok(p), ancla: k === 0 ? 'start' : 'end', tam: 16 });
    });
    // Desagüe: un caño que sale por abajo, a la izquierda, con gotas que caen afuera (deshace: vacía el tanque).
    if (d.desague) {
      const p = 'factor', yc = yBot - 10, xe = x0 - 18;
      s += `<path d="M${n(x0)} ${n(yc)}L${n(xe)} ${n(yc)}L${n(xe)} ${n(yc + 7)}" fill="none" stroke="${col(p)}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<circle cx="${n(xe)}" cy="${n(yc + 14)}" r="2" fill="${col(p)}"/><circle cx="${n(xe)}" cy="${n(yc + 21)}" r="2" fill="${col(p)}"/>`
        + txt(x0 - 12, yc - 10, d.desague, { peso: 700, color: tok(p), ancla: 'middle', tam: 16, min: M, max: x0 - 2 });
    }
    // Marcas de nivel (la cadena de un método: «antes del martes», «al inicio»), con flechas hacia arriba entre ellas.
    const marcas = (d.marcas || []).filter(m => ve(m, corte)).map(m => ({ c: m, y: yBot - Math.max(0, Math.min(1, m.f)) * TH, marca: true })).sort((a, b) => b.y - a.y);
    for (const m of marcas) rotulos.push(m);
    if (d.flechas) for (let k = 1; k < marcas.length; k++) {
      const ya = marcas[k - 1].y, yb = marcas[k].y;
      if (ya - yb > 18) s += g(marcas[k].c.papel === 'seguro' ? 'seguro' : undefined, T.flecha(x1 + 8, ya - 3, x1 + 8, yb + 3, { color: tok(marcas[k].c.papel) }));
    }
    // Rótulos a la derecha, sin pisarse (separados 20).
    rotulos.sort((a, b) => b.y - a.y);
    let ult = Infinity;
    const xs = x1 + 16;
    for (const r of rotulos) {
      const yy = Math.min(r.y + 5, ult - 20, yBot + 2);
      ult = yy;
      r.yy = yy;
    }
    // Si se salen por arriba, se bajan todos juntos.
    const minY = Math.min(...rotulos.map(r => r.yy));
    const corr = rotulos.length && minY < yDomo + 2 ? yDomo + 2 - minY : 0;
    for (const r of rotulos) {
      const yy = r.yy + corr;
      if (r.marca) s += g(r.c.papel === 'seguro' ? 'seguro' : undefined, `<line x1="${n(x1 - 8)}" y1="${n(r.y)}" x2="${n(x1 + 3)}" y2="${n(r.y)}" stroke="${col(r.c.papel)}" stroke-width="2.5"/>`);
      else s += `<line x1="${n(x1 + 3)}" y1="${n(r.y)}" x2="${n(xs - 4)}" y2="${n(yy - 5)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.5"/>`;
      s += rot({ t: r.c.t, papel: r.c.papel, desde: r.c.desde }, xs, yy, corte, { min: xs, peso: r.c.usada ? 400 : 700 });
    }
    return `<g class="kit-objeto" data-objeto="tanque" data-prueba="si">${s}</g>`;
  }

  // ---------- Bancas ----------
  const FB = 62;
  function geoBancas(d, y) { return { y0: y + 4, alto: 4 + (d.filas || []).length * FB }; }
  function cabezas(cx, yb, k, p) {
    let s = '';
    for (let i = 0; i < k; i++) {
      const fila = i < 3 ? 0 : 1, j = i < 3 ? i : i - 3, enFila = fila === 0 ? Math.min(3, k) : k - 3;
      const x = cx + (j - (enFila - 1) / 2) * 5.6, yy = yb - 5 - fila * 6.2;
      s += `<circle cx="${n(x)}" cy="${n(yy)}" r="2.5" fill="${col(p)}"/>`;
    }
    return s;
  }
  function bancas(d, G, corte) {
    let s = '';
    (d.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      const y0 = G.y0 + i * FB, yb = y0 + 48;
      s += rot(f.rotulo, M + 2, y0 + 16, corte, { peso: 700 });
      const pregunta = f.bancas === '?', pie = Math.max(0, Math.min(10, f.pie || 0)), anchoPie = pie ? 56 : 0;
      // Con «?» bancas: cuatro llenas, «…», la que queda a medias y las vacías del final (hasta 3), o una llena más.
      const seq = pregunta ? ['F', 'F', 'F', 'F', '…'].concat(f.media ? ['M'] : [], Array(Math.min(3, f.vacias || 0)).fill('V')) : null;
      if (seq && !f.media && !f.vacias) seq.push('F');
      const nb = pregunta ? seq.length : Math.max(1, f.bancas || 1);
      const paso = Math.min(36, (W - 2 * M - 8 - anchoPie) / nb), bw = Math.max(10, paso - 4);
      let quedan = pregunta ? 0 : (f.sentados || 0);
      for (let k = 0; k < nb; k++) {
        const x = M + 4 + k * paso, cx = x + bw / 2;
        if (pregunta && seq[k] === '…') { s += txt(cx, yb - 2, '…', { ancla: 'middle', peso: 700, min: x - 2, max: x + bw + 2 }); continue; }
        const aqui = pregunta ? (seq[k] === 'V' ? 0 : seq[k] === 'M' ? Math.min(f.media, 6) : Math.min(f.por || 3, 6)) : Math.min(f.por || 3, quedan);
        quedan -= aqui;
        s += `<rect x="${n(x)}" y="${n(yb)}" width="${n(bw)}" height="6" rx="2" fill="${aqui ? 'currentColor' : 'none'}" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"${aqui ? '' : ' stroke-dasharray="3 3"'}/>`
          + `<line x1="${n(x + 2)}" y1="${n(yb + 6)}" x2="${n(x + 2)}" y2="${n(yb + 10)}" stroke="currentColor" stroke-width="1.5"/>`
          + `<line x1="${n(x + bw - 2)}" y1="${n(yb + 6)}" x2="${n(x + bw - 2)}" y2="${n(yb + 10)}" stroke="currentColor" stroke-width="1.5"/>`;
        if (aqui) s += cabezas(cx, yb, Math.min(aqui, 6), f.papel);
      }
      // Los que quedan de pie: parados a la derecha, en dos filas de hasta 5.
      for (let k = 0; k < pie; k++) {
        const x = W - M - 6 - (k % 5) * 10, pies = yb + 10 - Math.floor(k / 5) * 16;
        s += `<circle cx="${n(x)}" cy="${n(pies - 11)}" r="2.5" fill="currentColor"/><line x1="${n(x)}" y1="${n(pies - 8)}" x2="${n(x)}" y2="${n(pies)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
      }
    });
    return `<g class="kit-objeto" data-objeto="bancas" data-prueba="si">${s}</g>`;
  }

  // ---------- Cuadro de edades ----------
  const IZQ = 104, FE = 54, CAB = 38;
  function geoEdades(d, y) { return { y0: y + 2, alto: 2 + CAB + (d.personas || []).length * FE + 6 }; }
  function silueta(cx, yPie, alto) {
    const h = 40 * alto, r = 5.5 * Math.max(0.8, alto), yc = yPie - h + r;
    return `<circle cx="${n(cx)}" cy="${n(yc)}" r="${n(r)}" fill="currentColor" fill-opacity="0.55"/>`
      + `<path d="M${n(cx - 8 * alto)} ${n(yPie)}L${n(cx - 6)} ${n(yc + r + 2)}L${n(cx + 6)} ${n(yc + r + 2)}L${n(cx + 8 * alto)} ${n(yPie)}Z" fill="currentColor" fill-opacity="0.35"/>`;
  }
  function edades(d, G, corte) {
    const cols = d.columnas || [], nc = Math.max(1, cols.length), cw = (W - M - IZQ) / nc;
    let s = '';
    // Encabezados: en una línea si caben; si no, en dos, partidos en el espacio más cerca del medio.
    cols.forEach((c0, k) => {
      const c = norm(c0), cx = IZQ + k * cw + cw / 2, o = { ancla: 'middle', min: IZQ + k * cw + 2, max: IZQ + (k + 1) * cw - 2 };
      if (!c || T.ancho(String(c.t), TAM, 700) <= cw - 4) { s += rot(c, cx, G.y0 + 26, corte, o); return; }
      const pal = String(c.t).split(' ');
      let mejor = 1, dif = Infinity;
      for (let i = 1; i < pal.length; i++) { const dd = Math.abs(pal.slice(0, i).join(' ').length - pal.slice(i).join(' ').length); if (dd < dif) { dif = dd; mejor = i; } }
      s += rot(Object.assign({}, c, { t: pal.slice(0, mejor).join(' ') }), cx, G.y0 + 14, corte, o) + rot(Object.assign({}, c, { t: pal.slice(mejor).join(' ') }), cx, G.y0 + 30, corte, o);
    });
    s += `<rect${CAJA} x="${n(IZQ)}" y="${n(G.y0 + CAB)}" width="${n(W - M - IZQ - 1)}" height="${n((d.personas || []).length * FE)}" rx="6" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.5"/>`;
    for (let k = 1; k < nc; k++) s += `<line${CAJA} x1="${n(IZQ + k * cw)}" y1="${n(G.y0 + CAB)}" x2="${n(IZQ + k * cw)}" y2="${n(G.y0 + CAB + (d.personas || []).length * FE)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.4"/>`;
    (d.personas || []).forEach((p, i) => {
      const y0 = G.y0 + CAB + i * FE;
      if (i > 0) s += `<line${CAJA} x1="${n(IZQ)}" y1="${n(y0)}" x2="${n(W - M - 1)}" y2="${n(y0)}" stroke="currentColor" stroke-width="1" stroke-opacity="0.4"/>`;
      s += silueta(M + 14, y0 + FE - 6, p.alto || 1);
      s += txt(M + 30, y0 + FE / 2 + 5, p.nombre || '', { peso: 700, max: IZQ - 4 });
      (p.celdas || []).forEach((c, k) => { s += rot(c, IZQ + k * cw + cw / 2, y0 + FE / 2 + 6, corte, { ancla: 'middle', tam: 16, min: IZQ + k * cw + 3, max: IZQ + (k + 1) * cw - 3 }); });
    });
    return `<g class="kit-objeto" data-objeto="edades" data-prueba="si">${s}</g>`;
  }

  // ---------- Ruta ----------
  const RX0 = 16, RX1 = W - 16, FR = 56;
  function geoRuta(d, y) { return { yPueblos: y + 4, y0: y + 50, alto: 50 + (d.viajes || []).length * FR + 2 }; }
  // Cada vehículo con su silueta (de 30 de ancho a lo más): la combi alta con ventanas, el auto bajo con cabina, el bus
  // largo, el camión con cabina y carga, la moto y la bicicleta con dos ruedas grandes, el bote con casco y sin ruedas.
  function vehiculo(tipo, cx, yb, p) {
    const c = col(p), rel = `fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="1.5"`;
    const rueda = (x, r = 2.2) => `<circle cx="${n(x)}" cy="${n(yb - 1)}" r="${n(r)}" fill="currentColor"/>`;
    const ruedaHueca = x => `<circle cx="${n(x)}" cy="${n(yb - 4)}" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    switch (tipo) {
      case 'auto': return `<path d="M${n(cx - 13)} ${n(yb - 3)}L${n(cx - 13)} ${n(yb - 8)}L${n(cx - 6)} ${n(yb - 9)}L${n(cx - 3)} ${n(yb - 14)}L${n(cx + 6)} ${n(yb - 14)}L${n(cx + 9)} ${n(yb - 9)}L${n(cx + 13)} ${n(yb - 8)}L${n(cx + 13)} ${n(yb - 3)}Z" ${rel} stroke-linejoin="round"/>` + rueda(cx - 7) + rueda(cx + 7);
      case 'bus': return `<rect x="${n(cx - 15)}" y="${n(yb - 15)}" width="30" height="13" rx="2" ${rel}/>`
        + `<line x1="${n(cx - 12)}" y1="${n(yb - 11)}" x2="${n(cx + 12)}" y2="${n(yb - 11)}" stroke="${c}" stroke-width="2.5" stroke-dasharray="4 2"/>` + rueda(cx - 9) + rueda(cx + 9);
      case 'camion': return `<rect x="${n(cx - 15)}" y="${n(yb - 15)}" width="20" height="13" rx="1" ${rel}/><path d="M${n(cx + 6)} ${n(yb - 3)}L${n(cx + 6)} ${n(yb - 11)}L${n(cx + 12)} ${n(yb - 11)}L${n(cx + 15)} ${n(yb - 6)}L${n(cx + 15)} ${n(yb - 3)}Z" ${rel} stroke-linejoin="round"/>` + rueda(cx - 10) + rueda(cx - 3) + rueda(cx + 10);
      case 'moto': return ruedaHueca(cx - 8) + ruedaHueca(cx + 8) + `<path d="M${n(cx - 8)} ${n(yb - 4)}L${n(cx - 1)} ${n(yb - 9)}L${n(cx + 6)} ${n(yb - 9)}L${n(cx + 8)} ${n(yb - 4)}M${n(cx + 5)} ${n(yb - 9)}L${n(cx + 7)} ${n(yb - 14)}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${n(cx - 1)}" cy="${n(yb - 14)}" r="2.4" fill="${c}"/>`;
      case 'bici': return ruedaHueca(cx - 8) + ruedaHueca(cx + 8) + `<path d="M${n(cx - 8)} ${n(yb - 4)}L${n(cx - 2)} ${n(yb - 11)}L${n(cx + 5)} ${n(yb - 11)}L${n(cx + 8)} ${n(yb - 4)}M${n(cx - 2)} ${n(yb - 11)}L${n(cx)} ${n(yb - 4)}L${n(cx + 5)} ${n(yb - 11)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`;
      case 'bote': return `<path d="M${n(cx - 14)} ${n(yb - 9)}L${n(cx + 14)} ${n(yb - 9)}L${n(cx + 9)} ${n(yb - 2)}L${n(cx - 9)} ${n(yb - 2)}Z" ${rel} stroke-linejoin="round"/><line x1="${n(cx)}" y1="${n(yb - 9)}" x2="${n(cx)}" y2="${n(yb - 17)}" stroke="currentColor" stroke-width="1.5"/>`;
      default: return `<rect x="${n(cx - 12)}" y="${n(yb - 15)}" width="24" height="13" rx="3" ${rel}/>`
        + `<rect x="${n(cx - 8)}" y="${n(yb - 13)}" width="7" height="4" rx="1" fill="${c}" fill-opacity="0.5"/><rect x="${n(cx + 1)}" y="${n(yb - 13)}" width="7" height="4" rx="1" fill="${c}" fill-opacity="0.5"/>`
        + rueda(cx - 6) + rueda(cx + 6);
    }
  }
  function ruta(d, G, corte) {
    let s = '';
    const yR = G.yPueblos + 30;
    // Pueblos y carretera.
    if (d.rio) {
      // El río: dos orillas en zigzag suave (solo rectas, para que las pruebas midan sus cajas).
      let o1 = `M${n(RX0)} ${n(yR - 4)}`, o2 = `M${n(RX0)} ${n(yR + 4)}`;
      for (let x = RX0 + 6; x <= RX1 + 1e-9; x += 6) { const o = (Math.round((x - RX0) / 6) % 2) * 3; o1 += `L${n(x)} ${n(yR - 4 - o)}`; o2 += `L${n(x)} ${n(yR + 4 - o)}`; }
      s += `<path d="${o1}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.6"/><path d="${o2}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.6"/>`;
    } else s += `<line x1="${n(RX0)}" y1="${n(yR)}" x2="${n(RX1)}" y2="${n(yR)}" stroke="currentColor" stroke-width="5" stroke-opacity="0.35" stroke-linecap="round"/>`;
    s += `<circle cx="${n(RX0)}" cy="${n(yR)}" r="5" fill="currentColor"/><circle cx="${n(RX1)}" cy="${n(yR)}" r="5" fill="currentColor"/>`;
    s += txt(RX0 - 8, G.yPueblos + 14, d.origen || 'A', { peso: 700, ancla: 'start' });
    s += txt(RX1 + 8, G.yPueblos + 14, d.destino || 'B', { peso: 700, ancla: 'end' });
    if (d.D) s += rot(d.D, W / 2, G.yPueblos + 14, corte, { ancla: 'middle', min: W / 2 - 60, max: W / 2 + 60 });
    (d.viajes || []).forEach((v, i) => {
      // «desde» de un viaje es su lado ('izq' | 'der'); si es un número, es el corte desde el que se ve (como «aparece»).
      // Auditoría (1 dic): ve(v) con desde: 'der' escondía todo viaje de vuelta (la vuelta del bote, la combi de enfrente).
      if (!ve({ desde: typeof v.desde === 'number' ? v.desde : v.aparece || 0 }, corte)) return;
      const y0 = G.y0 + i * FR, yb = y0 + 42, largo = Math.max(0, Math.min(1, v.largo === undefined ? 1 : v.largo));
      const L = (RX1 - RX0) * largo, xa = v.desde === 'der' ? RX1 - L : RX0, xb = xa + L;
      s += rot(v.rotulo, v.desde === 'der' ? W - M - 2 : M + 2, y0 + 15, corte, { peso: 700, ancla: v.desde === 'der' ? 'end' : 'start' });
      s += `<rect x="${n(xa)}" y="${n(yb)}" width="${n(L)}" height="8" rx="3" fill="${col(v.papel)}" fill-opacity="0.3" stroke="${col(v.papel)}" stroke-width="1.5"/>`;
      const h = v.horas || 0;
      if (h > 0) {
        const paso = L / h;
        for (let k = 1; k < h - 1e-9; k++) {
          const x = v.desde === 'der' ? xb - k * paso : xa + k * paso;
          s += `<line x1="${n(x)}" y1="${n(yb - 2)}" x2="${n(x)}" y2="${n(yb + 10)}" stroke="currentColor" stroke-width="1.5"/>`;
        }
      }
      if (L > 0) s += vehiculo(v.vehiculo || d.vehiculo, v.desde === 'der' ? Math.max(xa, RX0 + 15) : Math.min(xb, RX1 - 15), yb - 2, v.papel);
    });
    return `<g class="kit-objeto" data-objeto="ruta" data-prueba="si">${s}</g>`;
  }

  // ---------- Estante ----------
  const FS = 60;
  function geoEstante(d, y) { return { y0: y + 2, alto: 2 + (d.repisas || []).length * FS + 4 }; }
  function estante(d, G, corte) {
    let s = '';
    (d.repisas || []).forEach((r, i) => {
      if (!ve(r, corte)) return;
      const y0 = G.y0 + i * FS, yb = y0 + 54;
      s += rot(r.rotulo, M + 2, y0 + 16, corte, { peso: 700 });
      s += `<line x1="${n(M + 2)}" y1="${n(yb + 1.5)}" x2="${n(W - M - 2)}" y2="${n(yb + 1.5)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
      const pregunta = r.n === '?', k = pregunta ? 8 : Math.max(0, r.n || 0);
      const paso = Math.min(16, (W - 2 * M - 12) / Math.max(1, k)), bw = Math.max(3, paso - 2);
      for (let j = 0; j < k; j++) {
        const x = M + 6 + j * paso;
        if (pregunta && j === 5) { s += txt(x + bw / 2, yb - 8, '…', { ancla: 'middle', peso: 700, min: x - 3, max: x + paso + 3 }); continue; }
        s += `<rect x="${n(x)}" y="${n(yb - 28)}" width="${n(bw)}" height="28" rx="1.5" fill="${col(r.papel)}" fill-opacity="${tok(r.papel) ? 0.3 : 0.18}" stroke="${col(r.papel)}" stroke-width="1"/>`;
      }
    });
    return `<g class="kit-objeto" data-objeto="estante" data-prueba="si">${s}</g>`;
  }

  // ---------- Geometría común ----------
  const GEO = { tanque: geoTanque, bancas: geoBancas, edades: geoEdades, ruta: geoRuta, estante: geoEstante };
  const DIB = { tanque, bancas, edades, ruta, estante };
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
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'tanque') partes.push(`Tanque de agua${(d.llaves || []).length ? ` con ${d.llaves.length > 1 ? `las llaves ${d.llaves.join(' y ')}` : `la llave ${d.llaves[0]}`}` : ''}${d.desague ? ` y el desagüe ${d.desague} abajo` : ''}${(d.capas || []).filter(c => c.t).length ? `; de abajo arriba: ${(d.capas || []).filter(c => c.t).map(c => c.t).join('; ')}` : ''}`);
    if (d.escena === 'bancas') partes.push(`Bancas del patio: ${(d.filas || []).map(f => `${tt(f.rotulo)}, ${f.bancas === '?' ? 'no se sabe cuántas bancas' : `${f.bancas} bancas`}${f.pie ? `, ${f.pie} de pie` : ''}${f.vacias ? `, ${f.vacias} vacías` : ''}`).join('; ')}`);
    if (d.escena === 'edades') partes.push(`Cuadro de edades con las columnas ${(d.columnas || []).map(tt).join(', ')}: ${(d.personas || []).map(p => `${p.nombre}, ${(p.celdas || []).map(c => (c ? tt(c) : 'vacío')).join(', ')}`).join('; ')}`);
    if (d.escena === 'ruta') partes.push(`${d.rio ? 'Río' : 'Carretera'} de ${d.origen || 'A'} a ${d.destino || 'B'}${d.D ? `, ${tt(d.D)}` : ''}: ${(d.viajes || []).map(v => tt(v.rotulo)).filter(Boolean).join('; ')}`);
    if (d.escena === 'estante') partes.push(`Estante de la librería: ${(d.repisas || []).map(r => `${tt(r.rotulo)}, ${r.n === '?' ? 'cuadernos sin contar' : `${r.n} cuadernos`}`).join('; ')}`);
    for (const x of notasDe(d)) partes.push(x.t);
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de planteo') + '.';
  }

  return { id: 'rm-enunciado', dibujar, alt, geometria, PAPELES, constantes: { W, TX, TW, TH } };
});
