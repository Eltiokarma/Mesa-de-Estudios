/*
 * Pieza «fis-calor» (física, docs/teoria.md): los objetos de la unidad «Temperatura y calor»
 * (fisica.temperatura-y-calor), rehecha en la etapa 13 (docs/etapa13/propuesta-fisica.md §2). Dibujos de prueba
 * (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Escenas (datos.escena):
 *   'termometro' uno o dos termómetros de cocina de doble escala (°C a la izquierda, °F a la derecha) metidos en una
 *                jarra con agua; la columna llega a la temperatura de sus datos.
 *   'riel'       un riel del tren sujeto con un perno en su extremo izquierdo y su junta con el riel vecino, con una
 *                lupa que agranda la junta (6 px por milímetro).
 *   'barras'     de una a tres barras horizontales, con su largo y, si se quiere, lo que crecen (exagerado y rotulado).
 *   'placa'      una placa con un agujero redondo; caliente: true dibuja también la placa y el agujero de antes, punteados.
 *   'olla'       una o dos ollas, vasos, termos o bloques, con su contenido (agua, hielo, hielo y agua, arena, metal),
 *                su termómetro con la lectura escrita y, si se quiere, la hornilla encendida.
 *   'fase'       una olla con hielo que se derrite (a la izquierda) y la curva temperatura–calor con su punto (a la derecha).
 *   'termo'      dos vasos que se echan en un termo abierto, con sus masas y temperaturas, y la lectura del termo.
 *   'pared'      la pared de adobe de una casa del altiplano: adentro tibio, afuera frío, el grosor e y el calor que cruza.
 *   'tacto'      una baranda de fierro y una banca de madera que pasaron la noche afuera, cada una con su termómetro.
 *   'caminos'    una olla con mango sobre la hornilla: el mango (conducción), el agua que circula (convección) y lo que
 *                sale de la llama hacia los lados (radiación).
 *
 * Colores (los de la unidad): T y ΔT carmín (la columna del termómetro, sus lecturas); ℓ, A y V turquesa; Q violeta;
 * c y k turquesa; L naranja. Lo demás en tinta (currentColor). Solo var(--c-*) y currentColor. Ancho 320, alto fijo 230.
 * Los rótulos llevan un halo del color de la tarjeta.
 *
 * Afirmación de la figura: la columna del termómetro está a la altura de su temperatura en la escala dibujada; la junta
 * de la lupa mide 6 px por mm; las barras de una misma figura comparten escala. Lo que crece por dilatación se dibuja
 * exagerado y la figura lo dice. La pieza no calcula física: dibuja lo que le dan (los números los pone la teoría, regla 1).
 *
 * Rótulos: un solo <text> por rótulo; «_{…}» baja a subíndice con un tspan (dy). Cada rótulo anota su caja y cada objeto
 * su forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
 *
 * datos comunes: { escena, textos?: [{ x, y, t, ancla, color, peso, tam }], alt? }; para «Mira», datos = { pasos: [datos…] }
 *   con estado = { paso }.
 *  termometro: { termos: [{ T (°C), leeC?, leeF?, abajo?, titulo? }], marcasF?: true }
 *  riel:       { junta (mm, 0–8), material?, largo?: texto, dT?: texto, lupa?: texto, cerrada?: true }
 *  barras:     { barras: [{ largo (0–1), texto?, crece? (px), textoCrece?, color? }], nota? }
 *  placa:      { caliente?: bool, agujero?: texto, placa?: texto, nota? }
 *  olla:       { recipientes: [{ tipo: 'olla'|'vaso'|'termo'|'bloque', contenido?, nivel? (0–1), hielo? (0–1), lee?,
 *                titulo?, abajo?, fuego?, burbujas?, metal? }], nota? }
 *  fase:       { hielo (0–1), agua? (0–1 del nivel), vapor?: bool, lee?, puntos: [[Q, T]…], qmax, tmin, tmax, q, T, ejeQ?, ejeT? }
 *  termo:      { izq: { arriba, abajo, nivel? (0–1) }, der: { arriba, abajo, nivel? }, lee?, metal?: 'izq'|'der' }
 *  pared:      { e (m, 0,1–0,6), dentro?, fuera?, P?, textoE?, area? }
 *  tacto:      { fierro?: texto, madera?: texto, nota? }
 *  caminos:    { rotulos?: bool }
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
  const W = 320, ALTO = 230;
  const n = T.n, esc = T.esc;

  // ---- Rótulos y cajas ----
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 15, peso = o.peso || 600, ancla = o.ancla || 'start';
    const plano = String(s).replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    const xx = T.encajar(x, plano, ancla, { tam, peso, min: 5, max: W - 5 });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * 0.78, y1: y + (/_\{/.test(s) ? 5 : tam * 0.22), t: plano });
    const partes = [];
    let resto = String(s), m;
    while ((m = resto.match(/_\{([^}]*)\}/))) {
      partes.push(esc(resto.slice(0, m.index)));
      partes.push(`<tspan dy="4" font-size="${Math.round(tam * 0.72)}">${esc(m[1])}</tspan><tspan dy="-4">​</tspan>`);
      resto = resto.slice(m.index + m[0].length);
    }
    partes.push(esc(resto));
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const flecha = (ctx, x1, y1, x2, y2, color, g) => { marca(ctx, x1, y1, x2, y2); return T.flecha(x1, y1, x2, y2, { grosor: g || T.GROSOR.variable, color }); };
  const poli = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrar ? 'Z' : ''}" fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || (o.relleno && !o.borde ? 'none' : 'currentColor')}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"${o.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'currentColor'}" stroke-width="${o.g === undefined ? 2 : o.g}"${o.punteada ? ' stroke-dasharray="5 4"' : ''}/>`;
  const AGUA = 0.14;

  // ---------------- Termómetro de doble escala ----------------
  // Columna de y = Y(0) a y = Y(100) en °C; la escala Fahrenheit está a la misma altura (32 junto a 0, 212 junto a 100).
  function termometro(ctx, x, TC, o) {
    const y0 = o.y0, y1 = o.y1, Y = c => y0 - (y0 - y1) * c / 100;
    let s = `<g data-prueba="termometro">`;
    s += rect(x - 6, y1 - 12, 12, y0 - y1 + 22, { rx: 6, relleno: 'var(--card)' });
    s += `<circle cx="${n(x)}" cy="${n(y0 + 18)}" r="10" fill="var(--c-h)" stroke="currentColor" stroke-width="2"/>`;
    const yc = Y(Math.max(-4, Math.min(104, TC)));
    s += `<rect x="${n(x - 2.5)}" y="${n(yc)}" width="5" height="${n(y0 + 12 - yc)}" fill="var(--c-h)"/>`;
    marca(ctx, x - 10, y1 - 12, x + 10, y0 + 28);
    // Un número de la escala a menos de 14 px de una lectura se omite: la lectura ya dice ese valor y, al lado, se leería
    // «20 °C 20» (lector en frío, 3 dic).
    const cerca = (c, lee) => lee && Math.abs(Y(c) - Y(Math.max(0, Math.min(100, TC)))) < 14;
    for (const c of [0, 20, 40, 60, 80, 100]) {
      s += T.linea(x - 12, Y(c), x - 6, Y(c), { grosor: 1.5 }) + T.linea(x + 6, Y(c), x + 12, Y(c), { grosor: 1.5 });
      if (o.marcasC !== false && !cerca(c, o.leeC)) s += txt(ctx, x - 15, Y(c) + 5, String(c), { ancla: 'end', tam: 12, peso: 400 });
      const F = 1.8 * c + 32;
      if ((o.marcasF || c === 0 || c === 100) && !cerca(c, o.leeF)) s += txt(ctx, x + 15, Y(c) + 5, String(F), { tam: 12, peso: 400 });
    }
    s += '</g>';
    s += txt(ctx, x - 15, y1 - 18, '°C', { ancla: 'end', tam: 13 }) + txt(ctx, x + 15, y1 - 18, '°F', { tam: 13 });
    return { s, Y };
  }
  function jarra(ctx, x, yTop, yBot, w) {
    const x0 = x - w / 2, x1 = x + w / 2;
    marca(ctx, x0 - 14, yTop, x1, yBot);
    return `<g data-prueba="jarra">${rect(x0 + 2, yTop + 14, w - 4, yBot - yTop - 16, { relleno: 'currentColor', op: AGUA, g: 0 })}`
      + `${poli([[x0, yTop], [x0, yBot], [x1, yBot], [x1, yTop]])}`
      + `${poli([[x0, yTop + 12], [x0 - 12, yTop + 18], [x0 - 12, yTop + 40], [x0, yTop + 46]])}</g>`;
  }
  function escenaTermometro(ctx, d) {
    const ts = (d.termos || [{ T: 20 }]).slice(0, 2), uno = ts.length === 1;
    let s = '';
    ts.forEach((t, i) => {
      const x = uno ? 160 : 74 + i * 172;
      const o = { y0: 156, y1: ts.some(q => q.titulo) ? 58 : 40, marcasF: d.marcasF, marcasC: t.marcasC, leeC: !!t.leeC, leeF: !!t.leeF };
      s += jarra(ctx, x, 150, 204, uno ? 96 : 84);
      const r = termometro(ctx, x, t.T, o);
      s += r.s;
      const yl = r.Y(Math.max(0, Math.min(100, t.T))) + 5;
      if (t.leeF) s += txt(ctx, x + (uno ? 52 : 40), yl, t.leeF, { color: 'h', peso: 700 });
      if (t.leeC) s += txt(ctx, x - (uno ? 52 : 40), yl, t.leeC, { ancla: 'end', color: 'h', peso: 700 });
      if (t.titulo) s += txt(ctx, x, 16, t.titulo, { ancla: 'middle', tam: 14 });
      if (t.abajo) s += txt(ctx, x, 222, t.abajo, { ancla: 'middle', tam: 14, color: t.colorAbajo });
    });
    return s;
  }

  // ---------------- Riel del tren y su junta ----------------
  function escenaRiel(ctx, d) {
    const yR = 150, xJ = 236, junta = Math.max(0, Math.min(8, d.junta || 0));
    let s = `<g data-prueba="riel">`;
    // Durmientes y riel (vista de lado): cabeza, alma y patín.
    for (let x = 18; x < 312; x += 34) s += rect(x, yR + 14, 22, 10, { relleno: 'currentColor', op: 0.25, g: 1.5 });
    s += rect(8, yR - 8, xJ - 10, 10, { relleno: 'currentColor', op: 0.3 }) + rect(8, yR + 2, xJ - 10, 10, { relleno: 'currentColor', op: 0.12 });
    s += rect(xJ + 4, yR - 8, 312 - xJ - 4, 10, { relleno: 'currentColor', op: 0.3 }) + rect(xJ + 4, yR + 2, 312 - xJ - 4, 10, { relleno: 'currentColor', op: 0.12 });
    // Perno que sujeta el extremo izquierdo.
    const hex = Array.from({ length: 6 }, (_, k) => [20 + 6.5 * Math.cos(Math.PI / 6 + k * Math.PI / 3), yR + 2 + 6.5 * Math.sin(Math.PI / 6 + k * Math.PI / 3)]);
    s += `<g data-prueba="perno">${poli(hex, { cerrar: true, relleno: 'var(--card)', borde: true, g: 2 })}<circle cx="20" cy="${yR + 2}" r="2.2" fill="currentColor"/></g>`;
    s += '</g>';
    s += txt(ctx, 10, yR - 16, 'perno', { tam: 12, peso: 400 });
    marca(ctx, 8, yR - 8, 312, yR + 24);
    // Lupa sobre la junta: 6 px por mm.
    const cx = xJ + 2, cy = 66, R = 40, px = 6 * junta;
    s += `<g data-prueba="lupa"><circle cx="${n(cx)}" cy="${cy}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="2.5"/>`;
    s += `<clipPath id="fis-calor-lupa"><circle cx="${n(cx)}" cy="${cy}" r="${R - 2}"/></clipPath><g clip-path="url(#fis-calor-lupa)">`;
    s += rect(cx - R, cy - 12, R - px / 2, 24, { relleno: 'currentColor', op: 0.3 }) + rect(cx + px / 2, cy - 12, R, 24, { relleno: 'currentColor', op: 0.3 });
    s += '</g>' + T.linea(cx, cy + R + 26, xJ, yR - 10, { grosor: 1.5, opacidad: 0.6 }) + '</g>';
    marca(ctx, cx - R, cy - R, cx + R, cy + R);
    if (junta > 0) s += T.linea(cx - px / 2, cy - 20, cx - px / 2, cy - 14, { color: 'i', grosor: 2 }) + T.linea(cx + px / 2, cy - 20, cx + px / 2, cy - 14, { color: 'i', grosor: 2 });
    s += txt(ctx, cx, cy + R + 20, d.lupa || (d.cerrada ? 'junta cerrada' : `junta: ${Kit.formatear(junta, 1)} mm`), { ancla: 'middle', peso: 700, tam: 14 });
    if (d.material) s += txt(ctx, 14, 30, d.material, { tam: 14, peso: 400 });
    if (d.dT) s += txt(ctx, 14, 52, d.dT, { color: 'h', peso: 700 });
    if (d.extra) s += txt(ctx, 14, 74, d.extra, { color: d.colorExtra || 'i', peso: 700 });
    if (d.largo) {
      s += T.linea(20, yR + 34, xJ - 2, yR + 34, { color: 'i', grosor: 2 }) + T.linea(20, yR + 29, 20, yR + 39, { color: 'i' }) + T.linea(xJ - 2, yR + 29, xJ - 2, yR + 39, { color: 'i' });
      s += txt(ctx, (20 + xJ) / 2, yR + 56, d.largo, { ancla: 'middle', color: 'i', peso: 700 });
    }
    return s;
  }

  // ---------------- Barras que se alargan ----------------
  function escenaBarras(ctx, d) {
    const bs = (d.barras || [{ largo: 0.8 }]).slice(0, 3), nb = bs.length, x0 = 22, LMAX = 250;
    let s = '';
    bs.forEach((b, i) => {
      const y = nb === 1 ? 110 : 58 + i * (nb === 2 ? 84 : 58), L = LMAX * Math.max(0.1, Math.min(1, b.largo || 0.8));
      s += `<g data-prueba="barra">${rect(x0, y - 8, L, 16, { rx: 3, relleno: 'currentColor', op: 0.22 })}</g>`;
      marca(ctx, x0, y - 8, x0 + L, y + 8);
      if (b.crece > 0) {
        s += rect(x0 + L, y - 8, b.crece, 16, { rx: 3, relleno: 'var(--c-f)', op: 0.18, trazo: 'var(--c-f)', punteada: true });
        marca(ctx, x0 + L, y - 8, x0 + L + b.crece, y + 8);
        if (b.textoCrece) s += txt(ctx, x0 + L + b.crece / 2, y - 14, b.textoCrece, { ancla: 'middle', color: 'f', peso: 700, tam: 14 });
      }
      if (b.texto) s += txt(ctx, x0, y + 26, b.texto, { color: b.color === undefined ? 'i' : b.color, peso: 700, tam: 14 });
      if (b.titulo) s += txt(ctx, x0, y - 14, b.titulo, { tam: 14, peso: 400 });
    });
    if (d.nota) s += txt(ctx, 160, 222, d.nota, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Placa con agujero ----------------
  function escenaPlaca(ctx, d) {
    const cx = 160, cy = 108, w = 190, h = 126, r = 30, k = d.caliente ? 1.14 : 1;
    let s = '<g data-prueba="placa">';
    const placa = (kk, pun) => `<path d="M${n(cx - w * kk / 2)} ${n(cy - h * kk / 2)}h${n(w * kk)}v${n(h * kk)}h${n(-w * kk)}Z M${n(cx + r * kk)} ${n(cy)}a${n(r * kk)} ${n(r * kk)} 0 1 0 ${n(-2 * r * kk)} 0a${n(r * kk)} ${n(r * kk)} 0 1 0 ${n(2 * r * kk)} 0Z" fill-rule="evenodd" fill="${pun ? 'none' : 'currentColor'}" fill-opacity="${pun ? 0 : 0.2}" stroke="currentColor" stroke-width="2"${pun ? ' stroke-dasharray="5 4"' : ''}/>`;
    s += placa(k, false);
    if (d.caliente) s += placa(1, true);
    s += '</g>';
    marca(ctx, cx - w * k / 2, cy - h * k / 2, cx + w * k / 2, cy + h * k / 2);
    if (d.agujero) s += txt(ctx, cx, cy + 6, d.agujero, { ancla: 'middle', color: 'i', peso: 700, tam: 14 });
    if (d.placa) s += txt(ctx, cx, 20, d.placa, { ancla: 'middle', tam: 14, peso: 400 });
    if (d.nota) s += txt(ctx, cx, 222, d.nota, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Ollas, vasos, termos y bloques ----------------
  function llama(ctx, cx, y) {
    let s = '<g data-prueba="hornilla">' + rect(cx - 46, y + 8, 92, 10, { rx: 3, relleno: 'currentColor', op: 0.35 });
    for (const dx of [-26, -9, 9, 26]) s += `<path d="M${n(cx + dx)} ${n(y + 7)}q-6 -8 0 -16q6 8 0 16Z" fill="var(--c-o)" fill-opacity="0.75" stroke="var(--c-o)" stroke-width="1"/>`;
    marca(ctx, cx - 46, y - 10, cx + 46, y + 18);
    return s + '</g>';
  }
  function cubitos(ctx, x0, x1, yb, frac) {
    const nC = Math.round(6 * Math.max(0, Math.min(1, frac)));
    let s = '';
    for (let i = 0; i < nC; i++) {
      const fila = Math.floor(i / 3), col = i % 3, x = x0 + 6 + col * ((x1 - x0 - 12) / 3), y = yb - 18 - fila * 17;
      s += `<rect x="${n(x + 2)}" y="${n(y)}" width="${n((x1 - x0 - 12) / 3 - 4)}" height="14" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.6" transform="rotate(${(i % 2 ? 6 : -5)} ${n(x + 10)} ${n(y + 7)})"/>`;
    }
    return s;
  }
  function recipiente(ctx, r, cx, top, bot, ancho) {
    const x0 = cx - ancho / 2, x1 = cx + ancho / 2, tipo = r.tipo || 'olla';
    let s = `<g data-prueba="${tipo}">`;
    const niv = r.nivel === undefined ? 0.7 : Math.max(0, Math.min(1, r.nivel)), yN = bot - (bot - top) * niv;
    const cont = r.contenido || 'agua';
    if (tipo === 'bloque') {
      s += bloque(x0, top + 30, ancho - 10, bot - top - 30, 10) + '</g>';
      marca(ctx, x0, top + 20, x1, bot);
    } else {
      if (cont === 'arena') {
        s += rect(x0 + 2, yN, ancho - 4, bot - yN - 1, { relleno: 'currentColor', op: 0.3, g: 0 });
        for (let i = 0; i < 14; i++) s += `<circle cx="${n(x0 + 8 + (i * 37) % (ancho - 14))}" cy="${n(yN + 6 + (i * 13) % Math.max(4, bot - yN - 10))}" r="1.3" fill="currentColor" fill-opacity="0.6"/>`;
      } else if (cont !== 'vacio' && cont !== 'hielo') {
        s += rect(x0 + 2, yN, ancho - 4, bot - yN - 1, { relleno: 'currentColor', op: AGUA, g: 0 }) + T.linea(x0 + 2, yN, x1 - 2, yN, { grosor: 1.2, opacidad: 0.7 });
      }
      if (cont === 'hielo' || cont === 'hielo-agua') s += cubitos(ctx, x0, x1, bot, r.hielo === undefined ? 1 : r.hielo);
      if (r.metal) s += bloque(cx - 18, bot - 20, 30, 18, 6);
      if (r.burbujas) for (const [dx, dy] of [[-18, 10], [4, 18], [20, 8], [-6, 28]]) if (bot - dy > yN + 4) s += `<circle cx="${n(cx + dx)}" cy="${n(bot - dy)}" r="3" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
      if (tipo === 'olla') {
        s += poli([[x0, top], [x0, bot], [x1, bot], [x1, top]], { g: 2.5 }) + poli([[x0 - 10, top + 8], [x0, top + 8]], { g: 3 }) + poli([[x1, top + 8], [x1 + 10, top + 8]], { g: 3 });
        marca(ctx, x0 - 10, top, x1 + 10, bot);
      } else if (tipo === 'termo') {
        s += rect(x0, top, ancho, bot - top, { rx: 8 }) + rect(x0 + 5, top + 5, ancho - 10, bot - top - 10, { rx: 5, g: 1.2 });
        marca(ctx, x0, top, x1, bot);
      } else {
        s += poli([[x0, top], [x0 + 4, bot], [x1 - 4, bot], [x1, top]]);
        marca(ctx, x0, top, x1, bot);
      }
      s += '</g>';
    }
    if (r.fuego) s += llama(ctx, cx, bot + 12);
    if (r.lee !== undefined) {
      // Termómetro de varilla metido en el recipiente, con su lectura arriba.
      const xt = x1 - 14;
      s += `<g data-prueba="termometro">${rect(xt - 3, top - 26, 6, bot - top + 8 - 12, { rx: 3, relleno: 'var(--card)', g: 1.5 })}<circle cx="${n(xt)}" cy="${n(bot - 14)}" r="5" fill="var(--c-h)" stroke="currentColor" stroke-width="1.5"/></g>`;
      marca(ctx, xt - 5, top - 26, xt + 5, bot - 9);
      s += txt(ctx, xt, top - 32, r.lee, { ancla: 'middle', color: 'h', peso: 700, tam: 15 });
    }
    if (r.titulo) s += txt(ctx, cx - (r.lee !== undefined ? 10 : 0), r.lee !== undefined ? top - 56 : top - 12, r.titulo, { ancla: 'middle', tam: 14, peso: 400 });
    if (r.abajo) s += txt(ctx, cx, r.fuego ? 222 : bot + 20, r.abajo, { ancla: 'middle', tam: 14, color: r.colorAbajo });
    return s;
  }
  function escenaOlla(ctx, d) {
    const rs = (d.recipientes || [{ tipo: 'olla' }]).slice(0, 2), uno = rs.length === 1;
    let s = '';
    rs.forEach((r, i) => {
      const cx = uno ? 150 : 84 + i * 156, fuego = rs.some(q => q.fuego);
      const bot = fuego ? 178 : 196, top = r.tipo === 'vaso' ? bot - 80 : r.tipo === 'termo' ? bot - 104 : bot - 86;
      s += recipiente(ctx, r, cx, top, bot, r.tipo === 'vaso' ? 72 : uno ? 120 : 100);
    });
    if (d.nota) s += txt(ctx, 160, 18, d.nota, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Olla con hielo y su curva ----------------
  function escenaFase(ctx, d) {
    let s = recipiente(ctx, { tipo: 'olla', contenido: d.hielo > 0 ? 'hielo-agua' : 'agua', hielo: d.hielo, nivel: d.agua === undefined ? 0.5 : d.agua, lee: d.lee, fuego: true, burbujas: d.vapor }, 66, 100, 176, 96);
    // Ejes de la curva: x de 162 a 304, y de 196 a 40.
    const gx0 = 166, gx1 = 304, gy0 = 192, gy1 = 44, qmax = d.qmax || 16, tmin = d.tmin === undefined ? -20 : d.tmin, tmax = d.tmax === undefined ? 100 : d.tmax;
    const X = q => gx0 + (gx1 - gx0) * q / qmax, Y = t => gy0 - (gy0 - gy1) * (t - tmin) / (tmax - tmin);
    s += `<g data-prueba="curva">${T.linea(gx0, gy0, gx1, gy0, { grosor: 1.5, color: 'f' })}${T.linea(gx0, gy0, gx0, gy1 - 6, { grosor: 1.5, color: 'h' })}`;
    s += T.linea(gx0, Y(0), gx1, Y(0), { grosor: 1, opacidad: 0.35, discontinua: true });
    if (d.puntos && d.puntos.length > 1) s += poli(d.puntos.map(([q, t]) => [X(Math.min(qmax, q)), Y(t)]), { trazo: 'var(--c-h)', g: 2.5 });
    s += '</g>';
    marca(ctx, gx0, gy1 - 6, gx1, gy0);
    s += txt(ctx, gx0 - 5, Y(0) + 5, '0', { ancla: 'end', tam: 12, peso: 400 });
    s += txt(ctx, gx0 - 5, gy0 + 4, Kit.formatear(tmin, 0), { ancla: 'end', tam: 12, peso: 400 });
    s += txt(ctx, gx0 + 4, gy1 - 12, d.ejeT || 'T (°C)', { color: 'h', tam: 13 });
    // Números del eje Q (lector en frío, 3 dic: «el eje no tiene números»): los que pida la figura o cada 4 unidades.
    const mq = d.marcasQ || Array.from({ length: Math.floor(qmax / 4) }, (_, k) => 4 * (k + 1));
    for (const q of mq) { s += T.linea(X(q), gy0, X(q), gy0 + 5, { grosor: 1.5, color: 'f' }); s += txt(ctx, X(q), gy0 + 17, Kit.formatear(q, 1), { ancla: 'middle', tam: 12, peso: 400 }); }
    s += txt(ctx, gx1, gy0 + 31, d.ejeQ || 'Q (kcal)', { ancla: 'end', color: 'f', tam: 13 });
    if (d.q !== undefined && d.T !== undefined) {
      const px = X(Math.min(qmax, d.q)), py = Y(d.T);
      marca(ctx, px - 5, py - 5, px + 5, py + 5);
      s += `<circle cx="${n(px)}" cy="${n(py)}" r="5.5" fill="var(--c-h)" stroke="var(--card)" stroke-width="1.5"/>`;
    }
    return s;
  }

  // Bloque de metal en relieve: cara del frente, tapa y costado, para que se lea como un trozo macizo y no como un rótulo.
  const bloque = (x, y, w, h, p) => rect(x, y, w, h, { rx: 1, relleno: 'currentColor', op: 0.5 })
    + poli([[x, y], [x + p, y - p], [x + w + p, y - p], [x + w, y]], { cerrar: true, relleno: 'currentColor', op: 0.25, borde: true })
    + poli([[x + w, y], [x + w + p, y - p], [x + w + p, y + h - p], [x + w, y + h]], { cerrar: true, relleno: 'currentColor', op: 0.7, borde: true });

  // ---------------- Termo de mezclas ----------------
  function escenaTermo(ctx, d) {
    let s = '';
    const lado = (o, cx, metal) => {
      let t = `<g data-prueba="vaso">`;
      if (metal) t += bloque(cx - 22, 76, 44, 28, 8);
      else { const hl = 52 * Math.max(0.15, Math.min(1, o && o.nivel !== undefined ? o.nivel : 0.7)); t += rect(cx - 25, 111 - hl, 50, hl, { relleno: 'currentColor', op: AGUA, g: 0 }) + poli([[cx - 28, 54], [cx - 25, 112], [cx + 25, 112], [cx + 28, 54]]); }
      t += '</g>';
      marca(ctx, cx - 28, 54, cx + 28, 112);
      if (o && o.arriba) t += txt(ctx, cx, 40, o.arriba, { ancla: 'middle', tam: 14, peso: 400 });
      if (o && o.abajo) t += txt(ctx, cx, 132, o.abajo, { ancla: 'middle', tam: 14, color: 'h', peso: 700 });
      return t;
    };
    s += lado(d.izq, 54, d.metal === 'izq') + lado(d.der, 266, d.metal === 'der');
    s += flecha(ctx, 88, 96, 126, 132, null, 2) + flecha(ctx, 232, 96, 194, 132, null, 2);
    // Termo: cuerpo alto con hombros y boca abierta; la pared es doble (la línea de adentro, punteada, marca el vacío).
    s += `<g data-prueba="termo">${poli([[142, 128], [142, 140], [128, 150], [128, 214], [134, 220], [186, 220], [192, 214], [192, 150], [178, 140], [178, 128]], { g: 2.2 })}`
      + `${poli([[147, 128], [147, 143], [134, 152], [134, 213], [186, 213], [186, 152], [173, 143], [173, 128]], { g: 1.2, punteada: true })}`
      + `${rect(136, 168, 48, 44, { relleno: 'currentColor', op: AGUA, g: 0 })}${rect(138, 122, 44, 6, { rx: 2, relleno: 'currentColor', op: 0.35, g: 1.5 })}</g>`;
    marca(ctx, 128, 122, 192, 220);
    s += txt(ctx, 122, 204, 'termo', { ancla: 'end', tam: 13, peso: 400 });
    if (d.lee) s += txt(ctx, 160, 88, d.lee, { ancla: 'middle', color: 'h', peso: 700 });
    if (d.nota) s += txt(ctx, 160, 18, d.nota, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Pared de adobe ----------------
  function escenaPared(ctx, d) {
    const e = Math.max(0.1, Math.min(0.6, d.e || 0.3)), w = 40 + 160 * (e - 0.1) / 0.5, x0 = 160 - w / 2, y0 = 40, y1 = 186;
    let s = `<g data-prueba="pared">${rect(x0, y0, w, y1 - y0, { relleno: 'currentColor', op: 0.22 })}`;
    for (let y = y0 + 22, k = 0; y < y1; y += 22, k++) s += T.linea(x0, y, x0 + w, y, { grosor: 1, opacidad: 0.5 });
    for (let y = y0, k = 0; y < y1; y += 22, k++) for (let x = x0 + (k % 2 ? 20 : 40); x < x0 + w - 4; x += 40) s += T.linea(x, y, x, Math.min(y1, y + 22), { grosor: 1, opacidad: 0.5 });
    s += '</g>';
    marca(ctx, x0, y0, x0 + w, y1);
    // Piso.
    s += T.linea(6, y1, 314, y1, { grosor: 2 });
    if (d.dentro) s += txt(ctx, x0 / 2 + 2, 70, d.dentro, { ancla: 'middle', color: 'h', peso: 700, tam: 14 });
    if (d.fuera) s += txt(ctx, (x0 + w + 320) / 2 - 2, 70, d.fuera, { ancla: 'middle', color: 'h', peso: 700, tam: 14 });
    s += txt(ctx, x0 / 2 + 2, 48, 'adentro', { ancla: 'middle', tam: 13, peso: 400 }) + txt(ctx, (x0 + w + 320) / 2 - 2, 48, 'afuera', { ancla: 'middle', tam: 13, peso: 400 });
    if (d.P !== null) {
      s += flecha(ctx, x0 - 34, 120, x0 + w + 34, 120, null, 3);
      if (d.P) {
        // Recuadro propio sobre los ladrillos y separado de la flecha (lector en frío, 3 dic: «la flecha cruza el rótulo»).
        const wP = T.ancho(String(d.P), 15, 700) + 14;
        s += rect(160 - wP / 2, 86, wP, 24, { rx: 5, relleno: 'var(--card)', g: 1.2 }) + txt(ctx, 160, 103, d.P, { ancla: 'middle', peso: 700, tam: 15 });
      }
    }
    // Cota del grosor.
    s += T.linea(x0, y1 + 12, x0 + w, y1 + 12, { grosor: 1.5 }) + T.linea(x0, y1 + 7, x0, y1 + 17) + T.linea(x0 + w, y1 + 7, x0 + w, y1 + 17);
    s += txt(ctx, 160, y1 + 30, d.textoE || 'e', { ancla: 'middle', peso: 700, tam: 14 });
    if (d.area) s += txt(ctx, 160, 26, d.area, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Baranda de fierro y banca de madera ----------------
  function escenaTacto(ctx, d) {
    let s = '<g data-prueba="baranda">';
    // Baranda: pasamanos, travesaño de abajo, dos parantes y barrotes, como la de una escalera o un balcón.
    s += rect(26, 80, 118, 9, { rx: 4.5, relleno: 'currentColor', op: 0.55 }) + rect(34, 160, 102, 6, { relleno: 'currentColor', op: 0.5 });
    for (let x = 52; x < 122; x += 12) s += rect(x, 89, 4, 71, { relleno: 'currentColor', op: 0.45, g: 1.2 });
    s += rect(30, 89, 8, 97, { relleno: 'currentColor', op: 0.55 }) + rect(132, 89, 8, 97, { relleno: 'currentColor', op: 0.55 });
    s += '</g><g data-prueba="banca">';
    // Banca: tablas con veta y dos patas.
    s += rect(180, 122, 120, 12, { rx: 2, relleno: 'currentColor', op: 0.18 }) + rect(180, 136, 120, 12, { rx: 2, relleno: 'currentColor', op: 0.18 });
    for (const x of [196, 236, 276]) s += `<path d="M${x} 126q10 4 20 0" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.6"/>`;
    s += rect(190, 148, 8, 38, { relleno: 'currentColor', op: 0.3 }) + rect(282, 148, 8, 38, { relleno: 'currentColor', op: 0.3 }) + '</g>';
    s += T.linea(6, 186, 314, 186, { grosor: 2 });
    marca(ctx, 26, 80, 144, 186); marca(ctx, 180, 122, 300, 186);
    s += txt(ctx, 85, 210, 'baranda de fierro', { ancla: 'middle', tam: 14, peso: 400 }) + txt(ctx, 240, 210, 'banca de madera', { ancla: 'middle', tam: 14, peso: 400 });
    if (d.fierro) s += txt(ctx, 85, 64, d.fierro, { ancla: 'middle', color: 'h', peso: 700 });
    if (d.madera) s += txt(ctx, 240, 106, d.madera, { ancla: 'middle', color: 'h', peso: 700 });
    if (d.nota) s += txt(ctx, 160, 22, d.nota, { ancla: 'middle', tam: 13, peso: 400 });
    return s;
  }

  // ---------------- Tres caminos del calor ----------------
  function escenaCaminos(ctx, d) {
    let s = recipiente(ctx, { tipo: 'olla', contenido: 'agua', nivel: 0.75, fuego: true }, 110, 92, 164, 120);
    // Mango largo de metal (conducción): flechas a lo largo.
    s += `<g data-prueba="mango">${rect(170, 96, 96, 8, { rx: 3, relleno: 'currentColor', op: 0.5 })}</g>`;
    marca(ctx, 170, 96, 266, 104);
    s += flecha(ctx, 182, 86, 248, 86, 'f', 2);
    // Corrientes del agua (convección): dos lazos.
    for (const sg of [-1, 1]) s += `<path d="M${110 + sg * 12} 160 C ${110 + sg * 46} 160 ${110 + sg * 46} 116 ${110 + sg * 12} 116" fill="none" stroke="var(--c-f)" stroke-width="2"/>${T.flecha(110 + sg * 14, 116, 110 + sg * 4, 117, { color: 'f', grosor: 2 })}`;
    // Cocinero a la izquierda: cara y gorro. La radiación sale de la llama y le llega a la cara sin tocar nada en el camino.
    s += `<g data-prueba="cocinero"><circle cx="24" cy="166" r="13" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<circle cx="29" cy="163" r="1.6" fill="currentColor"/><path d="M28 172q4 2 7 -1" fill="none" stroke="currentColor" stroke-width="1.5"/>`
      + `${rect(14, 142, 20, 9, { relleno: 'var(--card)', g: 1.8 })}<path d="M12 143q-4 -12 8 -11q4 -8 10 0q10 -2 6 11Z" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/>`
      + `${rect(14, 180, 20, 26, { rx: 6, relleno: 'var(--card)', g: 1.8 })}</g>`;
    marca(ctx, 8, 130, 38, 206);
    for (const y of [176, 186]) s += `<path d="M84 ${y} q-3 -6 -10 -3 t-10 -3 t-10 -3" fill="none" stroke="var(--c-f)" stroke-width="2"/>`;
    s += T.flecha(50, 167, 42, 165, { color: 'f', grosor: 2 });
    marca(ctx, 42, 160, 84, 188);
    if (d.rotulos !== false) {
      s += txt(ctx, 216, 74, 'conducción', { ancla: 'middle', color: 'f', tam: 14 });
      s += txt(ctx, 110, 60, 'convección', { ancla: 'middle', color: 'f', tam: 14 });
      s += txt(ctx, 44, 222, 'radiación', { color: 'f', tam: 14 });
    }
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  const ESCENAS = { termometro: escenaTermometro, riel: escenaRiel, barras: escenaBarras, placa: escenaPlaca, olla: escenaOlla,
    fase: escenaFase, termo: escenaTermo, pared: escenaPared, tacto: escenaTacto, caminos: escenaCaminos };
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] };
    let s = (ESCENAS[d.escena] || escenaOlla)(ctx, d);
    for (const t of d.textos || []) s += txt(ctx, t.x, t.y, t.t, { ancla: t.ancla, color: t.color, peso: t.peso || 400, tam: t.tam || 14 });
    return { s: `<g data-prueba="fis-calor">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(c.d) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d) {
    d = elegido(d || {}, {}) || {};
    if (d.alt) return d.alt;
    switch (d.escena) {
      case 'termometro': return `Termómetro de cocina de doble escala, en grados Celsius y Fahrenheit, metido en una jarra con agua${(d.termos || []).length > 1 ? '; dos casos lado a lado' : ''}.`;
      case 'riel': return 'Un riel del tren sujeto con un perno en un extremo; una lupa agranda la junta con el riel vecino.';
      case 'barras': return 'Barras de metal dibujadas a la misma escala, con lo que crece cada una marcado aparte.';
      case 'placa': return d.caliente ? 'Una placa de metal con un agujero redondo, antes (punteada) y después de calentarla.' : 'Una placa de metal con un agujero redondo en el centro.';
      case 'fase': return 'Una olla con hielo sobre una hornilla y, al lado, la curva de su temperatura según el calor recibido.';
      case 'termo': return 'Dos vasos que se echan en un termo abierto; cada uno con su masa y su temperatura.';
      case 'pared': return 'La pared de adobe de una casa: tibio adentro, frío afuera; una flecha cruza la pared.';
      case 'tacto': return 'Una baranda de fierro y una banca de madera que pasaron la noche afuera.';
      case 'caminos': return 'Una olla con mango sobre la hornilla: calor por el mango, el agua que circula y lo que sale de la llama.';
      default: return `Recipientes con su contenido: ${(d.recipientes || []).map(r => r.tipo || 'olla').join(', ') || 'una olla'}.`;
    }
  }

  return { id: 'fis-calor', dibujar, alt, cajas, constantes: { W, ALTO } };
});
