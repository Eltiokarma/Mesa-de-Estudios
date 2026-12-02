/*
 * Pieza «arit-razona» (1 dic 2026, etapa 11): los objetos de «Problemas de razonamiento numérico», dibujados por la sesión
 * como prueba (data-prueba; Gerson decide después cuáles reemplaza). La usa
 * contenido/teoria/aritmetica/razonamiento-numerico.js.
 *
 * Afirmación de la figura: lo que dice el enunciado se ve como objeto (los animales del corral y sus patas, la hoja de
 * respuestas con sus marcas, el monedero paso a paso, la tabla de las partidas de canicas, la suma escrita en la pizarra,
 * la alcancía con sus monedas); lo que se pide va con «?» hasta resolver.
 *
 * Escenas:
 *   'corral'    animales (o monedas, boletos, motos y mototaxis) en filas de hasta 10, de dos tipos; o, si no se sabe
 *               cuántos hay de cada uno, una muestra de cada tipo con su rótulo («gallina: 2 patas»).
 *   'cartilla'  la hoja de respuestas de un simulacro: una casilla por pregunta, con ✓ (correcta), ✗ (incorrecta), vacía
 *               (en blanco) o gris (sin saber cómo se respondió).
 *   'cadena'    el monedero de un día: una caja por momento, de arriba abajo, y entre dos cajas la operación que pasó
 *               (a la derecha, flecha hacia abajo). Con vuelta: true, a la izquierda la operación que la deshace, con
 *               flecha hacia arriba.
 *   'rondas'    la tabla de las partidas de canicas: una columna por jugador y una del total, una fila por momento.
 *   'pizarra'   la pizarra con una operación escrita en columnas (letras y cifras), la raya y el resultado.
 *   'alcancia'  la alcancía (un chanchito) con su cartel y, debajo, una fila de monedas por clase («× ?» si se pide).
 *
 * Papeles de color (quien llama dice el papel, no el color; el mapa de la unidad):
 *   dato ...... naranja (o): el primer tipo (las gallinas, la moneda menor, la pregunta correcta, la letra A, Ana)
 *   factor .... turquesa (i): el segundo tipo o la operación (los cuyes, la moneda mayor, la incorrecta, la letra B, Beto)
 *   seguro .... violeta (f): lo pedido, ya hallado (solo al resolver)
 *   tenue ..... gris: lo que ya no cuenta o no se sabe
 *   (sin papel) tinta. Sin verde ni carmín.
 *
 * datos = {
 *   escena, meta: 'texto' (línea de arriba), nota: 'texto' | [{ t, papel, desde }] (líneas de abajo), notas: n (reserva)
 *   corral:   animales: { n, k, iconos: ['gallina', 'cuy'] } (n en total; los k últimos del segundo tipo) o
 *             muestras: [{ icono, t, papel }] (una muestra por tipo, con su rótulo)
 *             iconos: gallina, cuy, moneda (con valor: texto dentro), boleto, moto, mototaxi
 *   cartilla: marcas: 'ccxb?…' (una letra por pregunta: c correcta, x incorrecta, b en blanco, ? sin saber), columnas: 10
 *   cadena:   valores: [{ t, papel } | '?'], ops: ['× 2', '− 6'], vuelta: ['÷ 2', '+ 6'] (opcional, alineada con ops),
 *             desdeVuelta: k (la vuelta aparece desde el corte k)
 *   rondas:   jugadores: [{ nombre, papel }], filas: [{ rotulo, valores: [t…], total: t, desde }]
 *   pizarra:  renglones: ['AB', '+BA'] (cada carácter, una columna, alineados a la derecha), resultado: '132',
 *             colores: { A: 'dato', B: 'factor' }, llevadas: '1 ' (opcional, arriba), llevadasDesde: k (aparecen desde el corte k)
 *   alcancia: cartel: 'S/ 23', filas: [{ valor: '2', n: 4 | '?', papel, rotulo }]
 * }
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
  const notasDe = d => (d.nota === undefined ? [] : Array.isArray(d.nota) ? d.nota : [{ t: d.nota }]);
  const g = (p, s) => `<g class="kit-aparece"${p === 'seguro' ? ' data-marca="seguro"' : ''}${p === 'tenue' ? ` opacity="${TENUE}"` : ''}>${s}</g>`;
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, String(t), Object.assign({ tam: TAM, min: M, max: W - M }, o));
  function rot(x, cx, y, corte, o = {}) {
    const c = norm(x);
    if (!c || !ve(c, corte) || c.t === undefined || c.t === '') return '';
    return g(c.papel, txt(cx, y, c.t, Object.assign({ peso: 700, color: tok(c.papel) }, o)));
  }

  // ---------- Íconos (cx al centro, yb la base; caben en 24 × 24) ----------
  function icono(nombre, cx, yb, papel, valor, e = 1) {
    const X = d => n(cx + d * e), Y = d => n(yb + d * e), R = r => n(r * e);
    const c = col(papel), op = tok(papel) ? 0.3 : 0.16;
    if (nombre === 'gallina') {
      return `<ellipse cx="${X(-1)}" cy="${Y(-10)}" rx="${R(7)}" ry="${R(5.5)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5"/>`
        + `<circle cx="${X(6)}" cy="${Y(-17)}" r="${R(3.2)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5"/>`
        + `<path d="M${X(9)} ${Y(-18)}L${X(12)} ${Y(-16.5)}L${X(9)} ${Y(-15.5)}Z" fill="${c}"/>`
        + `<path d="M${X(-8)} ${Y(-13)}L${X(-11)} ${Y(-16)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
        + `<line x1="${X(-3)}" y1="${Y(-5)}" x2="${X(-3)}" y2="${Y(-1)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`
        + `<line x1="${X(1)}" y1="${Y(-5)}" x2="${X(1)}" y2="${Y(-1)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
    }
    if (nombre === 'cuy') {
      // Dibujo de prueba (1 dic, cierre): cuerpo de pan alargado y bajo, sin cuello ni cola; la cabeza es la punta
      // redonda del mismo cuerpo, con nariz y ojo; una oreja de pétalo caída (dos orejas redondas arriba parecían de
      // ratón) y una mancha de otro tono en el lomo, como los cuyes de dos colores. Gerson decide si lo reemplaza.
      const fuerte = tok(papel) ? 0.6 : 0.35;
      let s = `<ellipse cx="${X(-1)}" cy="${Y(-9)}" rx="${R(11)}" ry="${R(6.5)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5"/>`
        + `<ellipse cx="${X(-4)}" cy="${Y(-11)}" rx="${R(4.5)}" ry="${R(3.5)}" fill="${c}" fill-opacity="${fuerte}"/>`
        + `<ellipse cx="${X(4.5)}" cy="${Y(-14.5)}" rx="${R(2.6)}" ry="${R(1.7)}" fill="${c}" fill-opacity="${fuerte}" stroke="${c}" stroke-width="1.1"/>`
        + `<circle cx="${X(6.5)}" cy="${Y(-10.5)}" r="${R(1)}" fill="${c}"/>`
        + `<circle cx="${X(9.6)}" cy="${Y(-8.5)}" r="${R(0.9)}" fill="${c}"/>`;
      for (const dx of [-7, -3, 2, 5]) s += `<line x1="${X(dx)}" y1="${Y(-3)}" x2="${X(dx)}" y2="${Y(-1)}" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
      return s;
    }
    if (nombre === 'moneda') {
      return `<circle${CAJA} cx="${X(0)}" cy="${Y(-11)}" r="${R(10.5)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5"/>`
        + (valor ? txt(cx, yb - 6 * e, valor, { ancla: 'middle', peso: 700, tam: 14, color: tok(papel), min: cx - 11 * e, max: cx + 11 * e }) : '');
    }
    if (nombre === 'boleto') {
      return `<path d="M${X(-10)} ${Y(-18)}L${X(10)} ${Y(-18)}L${X(10)} ${Y(-13)}L${X(7)} ${Y(-11)}L${X(10)} ${Y(-9)}L${X(10)} ${Y(-4)}L${X(-10)} ${Y(-4)}L${X(-10)} ${Y(-9)}L${X(-7)} ${Y(-11)}L${X(-10)} ${Y(-13)}Z" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<line x1="${X(-4)}" y1="${Y(-15)}" x2="${X(4)}" y2="${Y(-15)}" stroke="${c}" stroke-width="1.5"/>`
        + `<line x1="${X(-4)}" y1="${Y(-7)}" x2="${X(4)}" y2="${Y(-7)}" stroke="${c}" stroke-width="1.5"/>`;
    }
    if (nombre === 'moto') {
      return `<circle cx="${X(-7)}" cy="${Y(-5)}" r="${R(4)}" fill="none" stroke="${c}" stroke-width="1.8"/>`
        + `<circle cx="${X(7)}" cy="${Y(-5)}" r="${R(4)}" fill="none" stroke="${c}" stroke-width="1.8"/>`
        + `<path d="M${X(-7)} ${Y(-5)}L${X(-2)} ${Y(-11)}L${X(4)} ${Y(-11)}L${X(7)} ${Y(-5)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path d="M${X(4)} ${Y(-11)}L${X(5)} ${Y(-17)}L${X(8)} ${Y(-17)}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    if (nombre === 'mototaxi') {
      return `<path d="M${X(-11)} ${Y(-6)}L${X(-11)} ${Y(-20)}L${X(1)} ${Y(-20)}L${X(1)} ${Y(-6)}Z" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<path d="M${X(1)} ${Y(-10)}L${X(8)} ${Y(-10)}L${X(9)} ${Y(-16)}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
        + `<circle cx="${X(-8)}" cy="${Y(-4)}" r="${R(3.3)}" fill="none" stroke="${c}" stroke-width="1.6"/>`
        + `<circle cx="${X(-2)}" cy="${Y(-4)}" r="${R(3.3)}" fill="none" stroke="${c}" stroke-width="1.6"/>`
        + `<circle cx="${X(8)}" cy="${Y(-4)}" r="${R(3.3)}" fill="none" stroke="${c}" stroke-width="1.6"/>`;
    }
    return '';
  }

  // ---------- Corral ----------
  // Dos muestras por fila si sus rótulos caben en media pantalla; si no, una por fila.
  const porFilaM = d => ((d.muestras || []).every(m => T.ancho(String(m.t || ''), TAM, 700) <= W / 2 - 4 - (M + 37)) ? 2 : 1);
  const PASO_C = 30, FILA_C = 36, POR_FILA = 10, ESC = 1.3;
  function geoCorral(d, y) {
    if (d.animales) { const filas = Math.ceil(Math.max(1, d.animales.n) / POR_FILA); return { y0: y + 2, alto: 6 + filas * FILA_C }; }
    return { y0: y + 2, alto: 8 + Math.ceil((d.muestras || []).length / porFilaM(d)) * 38 };
  }
  function corral(d, G, corte) {
    let s = '';
    if (d.animales) {
      const a = d.animales, iconos = a.iconos || ['gallina', 'cuy'], porFila = POR_FILA;
      s += `<line x1="${n(M + 2)}" y1="${n(G.y0 + G.alto - 3)}" x2="${n(W - M - 2)}" y2="${n(G.y0 + G.alto - 3)}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-opacity="0.5"/>`;
      for (let i = 0; i < a.n; i++) {
        const fila = Math.floor(i / porFila), j = i % porFila;
        const enFila = Math.min(porFila, a.n - fila * porFila);
        const x0 = (W - enFila * PASO_C) / 2;
        const segundo = i >= a.n - (a.k || 0), papel = a.desconocido ? 'tenue' : segundo ? 'factor' : 'dato';
        s += icono(iconos[segundo ? 1 : 0], x0 + j * PASO_C + PASO_C / 2, G.y0 + (fila + 1) * FILA_C, papel, a.valores ? a.valores[segundo ? 1 : 0] : '', a.iconos && a.iconos[0] === 'moneda' ? 1.15 : ESC);
      }
    } else {
      const pf = porFilaM(d);
      (d.muestras || []).forEach((m, k) => {
        if (!ve(m, corte)) return;
        const cx0 = pf === 1 || k % 2 === 0 ? M + 18 : W / 2 + 14, yb = G.y0 + 32 + Math.floor(k / pf) * 38;
        s += icono(m.icono, cx0, yb, m.papel, m.valor, m.icono === 'moneda' ? 1.1 : 1.3);
        s += rot({ t: m.t, papel: m.papel }, cx0 + 19, yb - 6, corte, { max: pf === 2 && k % 2 === 0 ? W / 2 - 4 : W - M });
      });
    }
    return `<g class="kit-objeto" data-objeto="corral" data-prueba="si">${s}</g>`;
  }

  // ---------- Hoja de respuestas ----------
  const CW = 28, CH = 26;
  function geoCartilla(d, y) { const cols = d.columnas || 10, filas = Math.ceil(Math.max(1, (d.marcas || '').length) / cols); return { y0: y + 2, alto: 8 + filas * CH }; }
  function cartilla(d, G, corte) {
    const cols = d.columnas || 10, marcas = String(d.marcas || ''), x0 = (W - cols * CW) / 2;
    let s = `<rect${CAJA} x="${n(x0 - 4)}" y="${n(G.y0)}" width="${n(cols * CW + 8)}" height="${n(G.alto - 4)}" rx="4" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.5"/>`;
    for (let i = 0; i < marcas.length; i++) {
      const cx = x0 + (i % cols) * CW + CW / 2, cy = G.y0 + 4 + Math.floor(i / cols) * CH + CH / 2, m = marcas[i];
      if (m === 'c') s += `<path d="M${n(cx - 6)} ${n(cy)}L${n(cx - 2)} ${n(cy + 5)}L${n(cx + 7)} ${n(cy - 6)}" fill="none" stroke="${col('dato')}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      else if (m === 'x') s += `<path d="M${n(cx - 5)} ${n(cy - 5)}L${n(cx + 5)} ${n(cy + 5)}M${n(cx + 5)} ${n(cy - 5)}L${n(cx - 5)} ${n(cy + 5)}" fill="none" stroke="${col('factor')}" stroke-width="2.5" stroke-linecap="round"/>`;
      else if (m === 'b') s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/>`;
      else s += `<g opacity="0.5">${txt(cx, cy + 5, '?', { ancla: 'middle', peso: 700, tam: 14, min: cx - CW / 2, max: cx + CW / 2 })}</g>`;
    }
    return `<g class="kit-objeto" data-objeto="cartilla" data-prueba="si">${s}</g>`;
  }

  // ---------- Monedero paso a paso ----------
  const BX0 = 116, BW = 88, BH = 30, PASO_V = 58;
  function geoCadena(d, y) { return { y0: y + 8, alto: 12 + (d.valores || []).length * PASO_V - (PASO_V - BH) }; }
  function cadena(d, G, corte) {
    const vals = d.valores || [];
    let s = '';
    vals.forEach((v0, k) => {
      const v = norm(v0), y = G.y0 + k * PASO_V, cx = BX0 + BW / 2;
      const p = v.papel;
      // Monedero: caja con el broche de dos bolitas sobre un arco. Si su valor todavía no se ve, queda la caja en
      // punteado con «?», para que las flechas no floten solas (lector en frío, 1 dic).
      const broche = cc => `<path d="M${n(cx - 16)} ${n(y + 1)}A24 24 0 0 1 ${n(cx + 16)} ${n(y + 1)}" fill="none" stroke="${cc}" stroke-width="2" stroke-linecap="round"/>`
        + `<circle cx="${n(cx - 3)}" cy="${n(y - 5.5)}" r="2.8" fill="${cc}"/><circle cx="${n(cx + 3)}" cy="${n(y - 5.5)}" r="2.8" fill="${cc}"/>`;
      if (ve(v, corte)) s += g(p === 'seguro' ? 'seguro' : undefined, `<rect${CAJA} x="${n(BX0)}" y="${n(y)}" width="${BW}" height="${BH}" rx="9" fill="${col(p)}" fill-opacity="${tok(p) ? 0.18 : 0.08}" stroke="${col(p)}" stroke-width="2"/>`
        + broche(col(p))
        + txt(cx, y + 21, v.t, { ancla: 'middle', peso: 700, color: tok(p), tam: 16, min: BX0 + 2, max: BX0 + BW - 2 }));
      else s += `<g opacity="0.5"><rect${CAJA} x="${n(BX0)}" y="${n(y)}" width="${BW}" height="${BH}" rx="9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>`
        + txt(cx, y + 21, '?', { ancla: 'middle', peso: 700, tam: 16, min: BX0 + 2, max: BX0 + BW - 2 }) + '</g>';
      if (k < vals.length - 1) {
        const op = (d.ops || [])[k], ya = y + BH + 4, yb = y + PASO_V - 6;
        const opv = norm(op);
        if (ve(opv, corte)) s += T.flecha(cx + 22, ya, cx + 22, yb, { color: 'i' }) + rot({ t: opv.t, papel: 'factor' }, cx + 30, (ya + yb) / 2 + 6, corte, { max: W - M });
        const vu = d.vuelta && d.vuelta[k];
        if (vu && (d.desdeVuelta || 0) <= corte) s += T.flecha(cx - 22, yb, cx - 22, ya) + txt(cx - 30, (ya + yb) / 2 + 6, vu, { ancla: 'end', peso: 700, min: M });
      }
    });
    return `<g class="kit-objeto" data-objeto="monedero" data-prueba="si">${s}</g>`;
  }

  // ---------- Partidas de canicas ----------
  const RX = 118, FR = 30;
  function geoRondas(d, y) { return { y0: y + 2, alto: 4 + 36 + (d.filas || []).length * FR }; }
  function rondas(d, G, corte) {
    const js = d.jugadores || [], nc = js.length + 1, cw = (W - M - RX) / nc;
    let s = `<rect${CAJA} x="${n(M + 1)}" y="${n(G.y0)}" width="${n(W - 2 * M - 2)}" height="${n(G.alto - 4)}" rx="4" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    js.forEach((j0, k) => {
      const j = norm(j0), cx = RX + k * cw + cw / 2;
      const x0 = RX + k * cw, wn = T.ancho(j.nombre || j.t, 14, 700), xi = Math.max(x0 + 6, cx - (wn + 11) / 2);
      s += `<circle cx="${n(xi)}" cy="${n(G.y0 + 19)}" r="4" fill="${col(j.papel)}" fill-opacity="0.35" stroke="${col(j.papel)}" stroke-width="1.5"/>`;
      s += txt(xi + 7, G.y0 + 24, j.nombre || j.t, { peso: 700, tam: 14, color: tok(j.papel), min: x0 + 2, max: x0 + cw - 2 });
    });
    s += txt(RX + js.length * cw + cw / 2, G.y0 + 24, 'Total', { ancla: 'middle', peso: 700, min: RX + js.length * cw + 2, max: W - M - 2 });
    s += `<line${CAJA} x1="${n(M + 1)}" y1="${n(G.y0 + 34)}" x2="${n(W - M - 1)}" y2="${n(G.y0 + 34)}" stroke="currentColor" stroke-width="1.2"/>`;
    s += `<line${CAJA} x1="${n(RX + js.length * cw)}" y1="${n(G.y0 + 4)}" x2="${n(RX + js.length * cw)}" y2="${n(G.y0 + G.alto - 8)}" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3"/>`;
    (d.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      const yb = G.y0 + 36 + i * FR + 20;
      s += rot({ t: f.rotulo, papel: f.papel }, M + 6, yb, corte, { max: RX - 4, peso: 400 });
      (f.valores || []).forEach((v0, k) => { const v = norm(v0); if (v) s += rot({ t: v.t, papel: v.papel, desde: v.desde }, RX + k * cw + cw / 2, yb, corte, { ancla: 'middle', min: RX + k * cw + 2, max: RX + (k + 1) * cw - 2 }); });
      if (f.total !== undefined) { const tt0 = norm(f.total); s += rot({ t: tt0.t, papel: tt0.papel, desde: tt0.desde }, RX + js.length * cw + cw / 2, yb, corte, { ancla: 'middle', peso: 400, min: RX + js.length * cw + 2, max: W - M - 2 }); }
    });
    return `<g class="kit-objeto" data-objeto="canicas" data-prueba="si">${s}</g>`;
  }

  // ---------- Pizarra ----------
  const CC = 30, FP = 32;
  function geoPizarra(d, y) { return { y0: y + 2, alto: 12 + (d.llevadas ? 22 : 0) + ((d.renglones || []).length + 1) * FP + 6 }; }
  function pizarra(d, G, corte) {
    const rs = d.renglones || [], res = norm(d.resultado), cols = Math.max(...rs.map(r => r.length), res ? String(res.t).length : 0, 1);
    const xDer = W / 2 + cols * CC / 2, colores = d.colores || {};
    let s = `<rect${CAJA} x="${n(xDer - cols * CC - 24)}" y="${n(G.y0)}" width="${n(cols * CC + 48)}" height="${n(G.alto - 4)}" rx="6" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="3"/>`;
    let y = G.y0 + 8;
    const fila = (cadena, papelDe, peso) => {
      const cs = [...cadena];
      cs.forEach((ch, k) => {
        if (ch === ' ') return;
        const cx = xDer - (cs.length - k) * CC + CC / 2, p = papelDe(ch);
        s += g(p === 'seguro' ? 'seguro' : undefined, txt(cx, y + 23, ch, { ancla: 'middle', peso, color: tok(p), tam: 20, min: cx - CC / 2, max: cx + CC / 2 }));
      });
    };
    if (d.llevadas) { const yy = y; y -= 8; if ((d.llevadasDesde || 0) <= corte) fila(d.llevadas, () => undefined, 400); y = yy + 22; }
    rs.forEach(r => { fila(r, ch => colores[ch], 700); y += FP; });
    s += `<line x1="${n(xDer - cols * CC - 12)}" y1="${n(y + 2)}" x2="${n(xDer + 12)}" y2="${n(y + 2)}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`;
    if (res && ve(res, corte)) { y += 4; fila(String(res.t), ch => (res.papel ? res.papel : colores[ch]), 700); }
    return `<g class="kit-objeto" data-objeto="pizarra" data-prueba="si">${s}</g>`;
  }

  // ---------- Alcancía ----------
  const FA = 34;
  function geoAlcancia(d, y) { return { y0: y + 2, alto: 66 + (d.filas || []).length * FA }; }
  function alcancia(d, G, corte) {
    const cx = 52, cy = G.y0 + 30;
    let s = `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="30" ry="21" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M${n(cx + 29)} ${n(cy - 7)}L${n(cx + 37)} ${n(cy - 7)}L${n(cx + 37)} ${n(cy + 6)}L${n(cx + 29)} ${n(cy + 6)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M${n(cx + 10)} ${n(cy - 19)}L${n(cx + 16)} ${n(cy - 27)}L${n(cx + 20)} ${n(cy - 16)}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<line x1="${n(cx - 8)}" y1="${n(cy - 21)}" x2="${n(cx + 4)}" y2="${n(cy - 21)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="${n(cx + 18)}" cy="${n(cy - 5)}" r="1.8" fill="currentColor"/>`;
    for (const dx of [-17, 13]) s += `<line x1="${n(cx + dx)}" y1="${n(cy + 19)}" x2="${n(cx + dx)}" y2="${n(cy + 25)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
    if (d.cartel) s += rot(d.cartel, 106, cy + 7, corte, { tam: 18 });
    (d.filas || []).forEach((f, i) => {
      if (!ve(f, corte)) return;
      const yb = G.y0 + 64 + i * FA + 24, pregunta = f.n === '?', k = pregunta ? 1 : Math.max(0, Math.min(10, f.n || 0));
      const wr = f.rotulo ? T.ancho(String(f.rotulo), TAM, 700) : 0;
      const paso = k > 1 ? Math.max(12, Math.min(24, (W - 2 * M - wr - 44) / (k - 1))) : 24;
      for (let j = 0; j < k; j++) s += icono('moneda', M + 16 + j * paso, yb, f.papel, f.valor);
      if (pregunta) s += txt(M + 34, yb - 6, '× ?', { peso: 700, color: tok(f.papel) });
      if (f.rotulo) s += rot({ t: f.rotulo, papel: f.papel }, W - M, yb - 6, corte, { ancla: 'end', min: M + (pregunta ? 72 : 30 + (k - 1) * paso) });
    });
    return `<g class="kit-objeto" data-objeto="alcancia" data-prueba="si">${s}</g>`;
  }

  // ---------- Geometría común ----------
  const GEO = { corral: geoCorral, cartilla: geoCartilla, cadena: geoCadena, rondas: geoRondas, pizarra: geoPizarra, alcancia: geoAlcancia };
  const DIB = { corral, cartilla, cadena, rondas, pizarra, alcancia };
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
    notasDe(d).forEach((x0, k) => { const x = norm(x0); if (ve(x, corte)) s += g(x.papel, txt(M + 2, G.yNota + 16 + k * NOTA, x.t, { peso: tok(x.papel) ? 700 : 400, color: tok(x.papel) })); });
    return T.svg(W, G.altoTotal, s, { alt: alt(d) });
  }

  // ---------- Texto alternativo ----------
  const tt = x => { const c = norm(x); return !c ? '' : String(c.t); };
  const NOMBRE = { gallina: 'gallinas', cuy: 'cuyes', moneda: 'monedas', boleto: 'boletos', moto: 'motos', mototaxi: 'mototaxis' };
  function alt(d) {
    const partes = [];
    if (d.meta) partes.push(d.meta);
    if (d.escena === 'corral') {
      if (d.animales) { const a = d.animales, ic = a.iconos || ['gallina', 'cuy']; const nom = j => (a.valores ? `${NOMBRE[ic[j]]} de S/ ${a.valores[j]}` : NOMBRE[ic[j]]); partes.push(`${a.n} en total: ${a.n - (a.k || 0)} ${nom(0)} y ${a.k || 0} ${nom(1)}`); }
      else partes.push(`Una muestra de cada tipo: ${(d.muestras || []).map(m => tt(m.t)).join('; ')}`);
    }
    if (d.escena === 'cartilla') { const m = String(d.marcas || ''), c = k => [...m].filter(x => x === k).length; partes.push(`Hoja de respuestas de ${m.length} preguntas: ${c('c')} correctas, ${c('x')} incorrectas, ${c('b')} en blanco${c('?') ? `, ${c('?')} sin saber cómo se respondieron` : ''}`); }
    if (d.escena === 'cadena') partes.push(`Monedero paso a paso, de arriba abajo: ${(d.valores || []).map(tt).join(', ')}; operaciones: ${(d.ops || []).map(tt).join(', ')}${d.vuelta ? `; para deshacer: ${d.vuelta.join(', ')}` : ''}`);
    if (d.escena === 'rondas') partes.push(`Tabla de partidas de canicas de ${(d.jugadores || []).map(j => tt(j.nombre ? { t: j.nombre } : j)).join(', ')}: ${(d.filas || []).map(f => `${tt(f.rotulo)}: ${(f.valores || []).map(tt).join(', ')}`).join('; ')}`);
    if (d.escena === 'pizarra') partes.push(`Pizarra con la operación ${(d.renglones || []).join(' ')} = ${tt(d.resultado)}`);
    if (d.escena === 'alcancia') partes.push(`Alcancía con ${tt(d.cartel)}: ${(d.filas || []).map(f => `monedas de S/ ${f.valor}, ${f.n === '?' ? 'no se sabe cuántas' : f.n}`).join('; ')}`);
    for (const x of notasDe(d)) partes.push(tt(x));
    return (partes.length ? partes.join('. ') : 'Objetos de un problema de razonamiento numérico') + '.';
  }

  return { id: 'arit-razona', dibujar, alt, geometria, PAPELES, constantes: { W, BX0, BW } };
});
