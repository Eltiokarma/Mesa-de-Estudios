/*
 * Pieza «fis-mas» (física, docs/teoria.md): los objetos del movimiento armónico simple de fisica.oscilaciones
 * (docs/etapa11/propuesta-fisica.md §2). Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Escenas (datos.escena):
 *   'resorte'  un carrito de juguete sobre un riel, unido a la pared por un resorte; regla con el equilibrio en 0.
 *              Uno o dos carriles (datos.carros), con flechas de v (arriba) y de a o F (sobre el carrito), carritos
 *              fantasma (punteados), cronómetro y barras de energía apiladas.
 *   'vertical' una pesa colgada de un resorte del techo; el extremo sin pesa punteado y la cota del estiramiento δ.
 *   'pendulo'  uno o dos péndulos (bolita y hilo) con su largo L y el arco del vaivén.
 *   'grafica'  la gráfica x–t de un paso de «Mira»: la dibuja la pieza «ejes» con datos.ejes (sus mismos datos).
 *   'sombra'   una rueda con una clavija, la linterna de costado y la sombra de la clavija en la pared, con una pesa
 *              colgada que sube y baja a la misma altura que la sombra.
 *
 * Colores: x y A turquesa, v naranja, a carmín, F (empujón del resorte) naranja, el peso carmín, T violeta, L y δ verde.
 * F y v nunca van en la misma figura; el peso y a tampoco.
 *
 * Afirmación de la figura: cada objeto está donde dicen sus datos, en una sola escala por figura; las flechas de una
 * misma magnitud comparten escala y apuntan con su signo. La pieza no calcula física: dibuja lo que le dan.
 *
 * Rótulos: un solo <text> por rótulo; «v_{máx}» baja «máx» con un tspan (dy), sin partir el texto letra por letra
 * (auditoría de Gravitación, A1). Colores: solo var(--c-*) y currentColor. Ancho 320 y alto fijo 220.
 *
 * datos (comunes): { escena, colores?: { x, v, a, F, T, L }, textos?: [{ x, y, t, ancla, color, peso }], alt? }
 *  resorte:  { A (amplitud de la regla, en las unidades que se quieran), regla?: [{ x, t }] (marcas; por defecto −A, 0, +A),
 *              unidad?: 'cm', carros: [{ x, v?, a?, F?, textoV?, textoA?, textoF?, fantasmas?: [x o { x, t }…], etiqueta?, cotaX?: texto }],
 *              escalaV?, escalaA?, escalaF?   (px por unidad; comunes a todos los carros)
 *              crono?: '0,63 s', barras?: { EPE, EC, EM, textoPE, textoC, textoM } (en joules; escala al ancho) }
 *  vertical: { delta (m), escala (px por m), x? (elongación, + hacia abajo), A?, textoDelta?, textoNat?, sinPesa?,
 *              fuerzas?: { arriba, abajo },
 *              pesa?: '0,4 kg', regla?: true }
 *  pendulo:  { pendulos: [{ L (m), ang (grados), tam (radio en px), relleno? (0 a 1: más lleno, más pesada; mismo tamaño),
 *              texto?, textoL?, arco? }], escala? (px por m) }
 *  sombra:   { fase (rad, desde la derecha, contra el reloj), textoFase?, textoA?, flechas?: { v?, a? }, sombraV?, pesa?: true,
 *              marcas?: true }
 * estado = {} o, para «Mira», datos = { pasos: [datos…] } con estado = { paso: k }.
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
  const W = 320, ALTO = 220;
  const n = T.n, esc = T.esc;
  const COL = { x: 'i', v: 'o', a: 'h', F: 'o', P: 'h', T: 'f', L: 'd' };
  const col = (d, q) => (d.colores && d.colores[q]) || COL[q];

  // Rótulo de una línea; «_{…}» baja a subíndice con dy. Devuelve el SVG y anota su caja en ctx.cajas.
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 15, peso = o.peso || 600, ancla = o.ancla || 'start';
    const plano = String(s).replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    let xx = T.encajar(x, plano, ancla, { tam, peso, min: 4, max: W - 4 });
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
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const flecha = (ctx, x1, y1, x2, y2, color) => { marca(ctx, x1, y1, x2, y2); return T.flecha(x1, y1, x2, y2, { grosor: T.GROSOR.variable, color }); };

  // Zigzag de un resorte entre dos puntos (horizontal o vertical).
  function zigzag(x1, y1, x2, y2, vueltas = 10, h = 8) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, px = -uy, py = ux;
    const pt = (s, q) => `${n(x1 + ux * s + px * q)} ${n(y1 + uy * s + py * q)}`;
    const ext = Math.min(8, L / 6), paso = (L - 2 * ext) / vueltas;
    let d = `M${pt(0, 0)}L${pt(ext, 0)}`;
    for (let i = 0; i < vueltas; i++) d += `L${pt(ext + paso * (i + 0.5), i % 2 ? h : -h)}`;
    d += `L${pt(L - ext, 0)}L${pt(L, 0)}`;
    return `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  // ---------------- Carrito con resorte ----------------
  const PARED = 14, X0 = 188, MEDIO = 92, CW = 46, CH = 24;
  const escalaX = d => MEDIO / (d.A > 0 ? d.A : 1);
  const posX = (d, x) => X0 + escalaX(d) * (Number.isFinite(x) ? x : 0);
  function carro(ctx, d, c, riel, compacto) {
    let s = '';
    const xc = posX(d, c.x), yTop = riel - 6 - CH;
    // Un fantasma es un número (x) o { x, t }: con t, el recuadro punteado lleva su rótulo encima («suelta aquí»,
    // «centro»), para que no quede un recuadro sin explicar (lector en frío, 1 dic).
    for (const fo of c.fantasmas || []) {
      const fx = typeof fo === 'object' && fo ? fo.x : fo, xf = posX(d, fx);
      s += `<rect x="${n(xf - CW / 2)}" y="${n(yTop)}" width="${CW}" height="${CH}" rx="5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.55"/>`;
      if (typeof fo === 'object' && fo && fo.t) s += txt(ctx, xf, yTop - 5, fo.t, { ancla: 'middle', tam: 13, peso: 400 });
    }
    s += zigzag(PARED, riel - 6 - CH / 2, xc - CW / 2, riel - 6 - CH / 2, 10, 7);
    s += `<g data-prueba="carrito"><rect class="kit-carro" x="${n(xc - CW / 2)}" y="${n(yTop)}" width="${CW}" height="${CH}" rx="5" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<rect x="${n(xc - CW / 2 + 8)}" y="${n(yTop + 5)}" width="${CW - 16}" height="7" rx="2" fill="currentColor" fill-opacity="0.18"/>`
      + `<circle cx="${n(xc - 12)}" cy="${n(riel - 5)}" r="5" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<circle cx="${n(xc + 12)}" cy="${n(riel - 5)}" r="5" fill="var(--card)" stroke="currentColor" stroke-width="2"/></g>`;
    marca(ctx, xc - CW / 2, yTop, xc + CW / 2, riel);
    if (c.etiqueta) s += txt(ctx, 30, yTop - (compacto ? 4 : 8), c.etiqueta, { peso: 600, tam: 14 });
    // Fuerza del resorte o aceleración: sobre el carrito, del centro hacia donde apunta.
    const ya = yTop - 14;
    const una = (val, esc_, texto, color, y) => {
      if (!Number.isFinite(val)) return '';
      if (Math.abs(val) < 1e-9) return txt(ctx, xc, y + 5, texto, { ancla: 'middle', color });
      const L = Math.max(14, Math.abs(val) * esc_), sg = Math.sign(val);
      return flecha(ctx, xc, y, xc + sg * L, y, color) + txt(ctx, xc + sg * (L + 6), y + 5, texto, { ancla: sg > 0 ? 'start' : 'end', color });
    };
    s += una(c.F, d.escalaF || 10, c.textoF || 'F', col(d, 'F'), ya);
    s += una(c.a, d.escalaA || 4, c.textoA || 'a', col(d, 'a'), Number.isFinite(c.F) ? ya - 24 : ya);
    if (!compacto) s += una(c.v, d.escalaV || 40, c.textoV || 'v', col(d, 'v'), ya - (Number.isFinite(c.F) || Number.isFinite(c.a) ? 26 : 0));
    return s;
  }
  function escenaResorte(ctx, d) {
    let s = '';
    const carros = d.carros && d.carros.length ? d.carros : [{ x: 0 }];
    const dos = carros.length > 1;
    const rieles = dos ? [92, 166] : [128];
    // Pared y rieles.
    const yArr = dos ? 46 : 64;
    s += T.linea(PARED, yArr, PARED, rieles[rieles.length - 1], { grosor: 2 });
    for (let k = 0; k < 7; k++) { const y = yArr + 4 + k * ((rieles[rieles.length - 1] - yArr) / 7); s += T.linea(PARED, y, PARED - 8, y + 8, { grosor: 1 }); }
    carros.forEach((c, i) => {
      const r = rieles[i];
      s += T.linea(PARED, r, W - 8, r, { grosor: 2, opacidad: 0.7 });
      s += T.linea(X0, r - 4, X0, r + 6, { grosor: 1, discontinua: true });
      s += carro(ctx, d, c, r, dos);
    });
    // Regla bajo el último riel.
    const yR = rieles[rieles.length - 1] + 14;
    const marcas = d.regla || [{ x: -d.A, t: '−A' }, { x: 0, t: '0' }, { x: d.A, t: '+A' }];
    s += T.linea(X0 - MEDIO - 12, yR, X0 + MEDIO + 12, yR, { grosor: 1.5 });
    for (const m of marcas) {
      s += T.linea(posX(d, m.x), yR - 5, posX(d, m.x), yR + 5, { grosor: 1.5 });
      if (m.t) s += txt(ctx, posX(d, m.x), yR + 20, m.t, { ancla: 'middle', peso: 400, tam: 14 });
    }
    const ult = carros[carros.length - 1];
    if (!dos && Number.isFinite(ult.x)) s += `<circle cx="${n(posX(d, ult.x))}" cy="${n(yR)}" r="4.5" fill="${T.color(col(d, 'x'))}"/>`;
    if (!dos && ult.cotaX && Math.abs(ult.x) > 1e-9) {
      const xa = posX(d, 0), xb = posX(d, ult.x), y = yR + 34;
      s += T.linea(xa, y, xb, y, { color: col(d, 'x'), grosor: 2 }) + T.linea(xa, y - 5, xa, y + 5, { color: col(d, 'x'), grosor: 2 }) + T.linea(xb, y - 5, xb, y + 5, { color: col(d, 'x'), grosor: 2 });
      s += txt(ctx, (xa + xb) / 2, y + 18, ult.cotaX, { ancla: 'middle', color: col(d, 'x') });
    }
    if (d.unidad && !dos) s += txt(ctx, W - 6, yR + 38, `x (${d.unidad})`, { ancla: 'end', color: col(d, 'x'), tam: 14 });
    if (d.crono) {
      // El cronómetro va a la izquierda de su texto, que termina en el borde derecho.
      const w = T.ancho(d.crono, 15, 600), cxr = Math.max(14, W - 6 - w - 18);
      s += `<g data-prueba="cronometro"><circle cx="${n(cxr)}" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="2"/><line x1="${n(cxr)}" y1="22" x2="${n(cxr)}" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="${n(cxr - 3)}" y="8" width="6" height="4" rx="1" fill="currentColor"/></g>`;
      marca(ctx, cxr - 10, 8, cxr + 10, 32);
      s += txt(ctx, W - 6, 28, d.crono, { color: col(d, 'T'), ancla: 'end' });
    }
    if (d.barras) s += barras(ctx, d.barras);
    return s;
  }
  // Barras de energía apiladas: E_PE (rayada) + E_C (llena) = E_M (marco), arriba de la figura.
  function barras(ctx, b) {
    const x0 = 30, ancho = 250, y = 8, h = 16, EM = b.EM || 1, u = ancho / EM;
    let s = `<defs><pattern id="fis-mas-raya" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="2"/></pattern></defs>`;
    const wp = Math.max(0, (b.EPE || 0) * u), wc = Math.max(0, (b.EC || 0) * u);
    s += `<rect x="${x0}" y="${y}" width="${ancho}" height="${h}" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>`;
    if (wp > 0.5) s += `<rect x="${x0}" y="${y}" width="${n(wp)}" height="${h}" fill="url(#fis-mas-raya)" fill-opacity="0.55"/>`;
    if (wc > 0.5) s += `<rect x="${n(x0 + wp)}" y="${y}" width="${n(wc)}" height="${h}" fill="currentColor" fill-opacity="0.32"/>`;
    marca(ctx, x0, y, x0 + ancho, y + h);
    if (b.textoPE) s += txt(ctx, x0, y + h + 16, b.textoPE, { tam: 14 });
    if (b.textoC) s += txt(ctx, x0 + ancho, y + h + 16, b.textoC, { tam: 14, ancla: 'end' });
    if (b.textoM) s += txt(ctx, W - 4, y + h - 2, b.textoM, { tam: 14, ancla: 'end' });
    return s;
  }

  // ---------------- Resorte vertical ----------------
  function escenaVertical(ctx, d) {
    let s = '';
    const cx = 128, techo = 16, L0 = 58, e = d.escala || 400;
    const yNat = techo + L0, yEq = yNat + (d.delta || 0) * e, yP = yEq + (d.x || 0) * e, PW = 56, PH = 30;
    s += T.linea(cx - 50, techo, cx + 50, techo, { grosor: 2 });
    for (let k = 0; k < 8; k++) s += T.linea(cx - 46 + k * 12, techo, cx - 40 + k * 12, techo - 8, { grosor: 1 });
    // Extremo del resorte sin pesa, punteado, y la línea del equilibrio.
    if (d.delta > 0) s += T.linea(cx - 34, yNat, cx + 34, yNat, { grosor: 1.5, discontinua: true });
    s += T.linea(cx - 44, yEq, cx + 52, yEq, { grosor: 1, discontinua: true, opacidad: 0.8 });
    s += zigzag(cx, techo, cx, d.sinPesa ? yNat : yP, 12, 9);
    if (!d.sinPesa) s += `<g data-prueba="pesa-colgada"><rect class="kit-pesa" x="${n(cx - PW / 2)}" y="${n(yP)}" width="${PW}" height="${PH}" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/></g>`;
    if (!d.sinPesa) marca(ctx, cx - PW / 2, yP, cx + PW / 2, yP + PH);
    if (d.pesa && !d.sinPesa) s += txt(ctx, cx, yP + 20, d.pesa, { ancla: 'middle', tam: 14 });
    // Cota del estiramiento δ, a la izquierda.
    if (d.delta > 0 && d.textoDelta) {
      const xc = cx - 52, c = col(d, 'L');
      s += T.linea(xc, yNat, xc, yEq, { color: c, grosor: 2.5 }) + T.linea(xc - 5, yNat, xc + 5, yNat, { color: c, grosor: 2.5 }) + T.linea(xc - 5, yEq, xc + 5, yEq, { color: c, grosor: 2.5 });
      marca(ctx, xc - 5, yNat, xc + 5, yEq);
      s += txt(ctx, xc - 8, (yNat + yEq) / 2 + 5, d.textoDelta, { ancla: 'end', color: c });
    }
    // Con flechas de fuerza, la línea punteada del equilibrio queda sin rótulo (lo diría encima de las flechas).
    if (!d.fuerzas && !d.sinPesa) s += txt(ctx, cx + 34, yEq - 6, d.textoEq || 'equilibrio', { tam: 14, peso: 400 });
    // El rótulo del largo natural va a la derecha; con flechas de fuerza, a la izquierda, para no montarse con el
    // rótulo de la flecha de arriba (lector en frío, 1 dic: se leía «k · δ sa»).
    if (d.textoNat && d.delta > 0) s += d.fuerzas ? txt(ctx, cx - 38, yNat - 4, d.textoNat, { tam: 14, peso: 400, ancla: 'end' })
      : txt(ctx, cx + 40, yNat - 4, d.textoNat, { tam: 14, peso: 400 });
    // Fuerzas sobre la pesa: k·δ arriba, m·g abajo (tinta), a la derecha.
    if (d.fuerzas) {
      const xf = cx + 42;
      if (d.fuerzas.arriba) s += flecha(ctx, xf, yP + PH / 2, xf, yP + PH / 2 - 44, col(d, 'F')) + txt(ctx, xf + 8, yP + PH / 2 - 30, d.fuerzas.arriba, { tam: 14, color: col(d, 'F') });
      if (d.fuerzas.abajo) s += flecha(ctx, xf, yP + PH / 2, xf, yP + PH / 2 + 44, col(d, 'P')) + txt(ctx, xf + 8, yP + PH / 2 + 40, d.fuerzas.abajo, { tam: 14, color: col(d, 'P') });
    }
    // Regla vertical con ±A, a la derecha.
    if (d.regla && d.A > 0) {
      const xr = 268, c = col(d, 'x');
      s += T.linea(xr, yEq - d.A * e - 10, xr, yEq + d.A * e + 10, { grosor: 1.5 });
      for (const [v, t] of [[-1, '−A'], [0, '0'], [1, '+A']]) {
        s += T.linea(xr - 5, yEq + v * d.A * e, xr + 5, yEq + v * d.A * e, { grosor: 1.5 });
        s += txt(ctx, xr + 10, yEq + v * d.A * e + 5, t, { tam: 14, peso: 400 });
      }
      s += `<circle cx="${xr}" cy="${n(yEq + (d.x || 0) * e)}" r="4.5" fill="${T.color(c)}"/>`;
      s += txt(ctx, xr + 30, yEq - d.A * e - 22, 'x, + abajo', { tam: 14, peso: 400, ancla: 'end', color: c });
    }
    return s;
  }

  // ---------------- Péndulo ----------------
  function escenaPendulo(ctx, d) {
    let s = '';
    const ps = d.pendulos && d.pendulos.length ? d.pendulos : [{ L: 1, ang: 0, tam: 10 }];
    const Lmax = Math.max(...ps.map(p => p.L));
    const e = d.escala || 150 / Lmax, techo = 20;
    const centros = ps.length > 1 ? [92, 232] : [150];
    ps.forEach((p, i) => {
      const cx = centros[i], Lp = p.L * e, th = (p.ang || 0) * Math.PI / 180;
      const bx = cx + Lp * Math.sin(th), by = techo + Lp * Math.cos(th), r = p.tam || 10;
      s += T.linea(cx - 40, techo, cx + 40, techo, { grosor: 2 });
      for (let k = 0; k < 7; k++) s += T.linea(cx - 36 + k * 12, techo, cx - 30 + k * 12, techo - 8, { grosor: 1 });
      s += T.linea(cx, techo, cx, techo + Lp + r + 4, { grosor: 1, discontinua: true, opacidad: 0.6 });
      if (p.arco) {
        const a = p.arco * Math.PI / 180, R = Lp;
        s += `<path d="M${n(cx - R * Math.sin(a))} ${n(techo + R * Math.cos(a))}A${n(R)} ${n(R)} 0 0 0 ${n(cx + R * Math.sin(a))} ${n(techo + R * Math.cos(a))}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.6"/>`;
      }
      const cL = p.textoL ? col(d, 'L') : 'tinta';
      s += `<g data-prueba="pendulo"><line x1="${cx}" y1="${techo}" x2="${n(bx)}" y2="${n(by)}" stroke="${T.color(cL)}" stroke-width="${p.textoL ? 2.5 : 1.6}"/>`
        + `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(r)}" fill="currentColor" fill-opacity="${Number.isFinite(p.relleno) ? p.relleno : 0.75}" stroke="currentColor" stroke-width="1.5"/><circle cx="${cx}" cy="${techo}" r="3" fill="currentColor"/></g>`;
      marca(ctx, bx - r, by - r, bx + r, by + r);
      if (p.textoL) s += txt(ctx, (cx + bx) / 2 + (th >= 0 ? -12 : 12), (techo + by) / 2, p.textoL, { ancla: th >= 0 ? 'end' : 'start', color: cL });
      if (p.textoAng && Math.abs(th) > 0) {
        const R = Math.min(34, Lp * 0.4), a0 = Math.PI / 2, a1 = Math.PI / 2 - th;
        s += `<path d="M${n(cx + R * Math.cos(a0))} ${n(techo + R * Math.sin(a0))}A${n(R)} ${n(R)} 0 0 ${th > 0 ? 0 : 1} ${n(cx + R * Math.cos(a1))} ${n(techo + R * Math.sin(a1))}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
        s += txt(ctx, cx + (th > 0 ? -8 : 8), techo + R + 4, p.textoAng, { ancla: th > 0 ? 'end' : 'start', tam: 14 });
      }
      if (p.texto) s += txt(ctx, cx, Math.min(ALTO - 8, by + r + 20), p.texto, { ancla: 'middle', tam: 14 });
    });
    return s;
  }

  // ---------------- La rueda y su sombra ----------------
  const RC = { x: 118, y: 112, R: 64 }, PAR = 244;
  function escenaSombra(ctx, d) {
    let s = '';
    const fa = Number.isFinite(d.fase) ? d.fase : 0;
    const px = RC.x + RC.R * Math.cos(fa), py = RC.y - RC.R * Math.sin(fa);
    // Linterna a la izquierda.
    // Linterna de mano acostada: mango largo con botón, cabeza más ancha con su vidrio y tres rayos de luz hacia la rueda
    // (lector en frío, 1 dic: la de antes, caja corta con embudo, parecía un parlante).
    const ly = RC.y;
    s += `<g data-prueba="linterna"><rect x="5" y="${ly - 6}" width="19" height="12" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
      + `<rect x="10" y="${ly - 9}" width="6" height="3" rx="1" fill="currentColor"/>`
      + `<path d="M24 ${ly - 6}L32 ${ly - 11}L32 ${ly + 11}L24 ${ly + 6}Z" fill="var(--card)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<line x1="34" y1="${ly - 10}" x2="34" y2="${ly + 10}" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5"/>`
      + [-9, 0, 9].map(dy => `<line x1="38" y1="${ly + dy}" x2="50" y2="${ly + dy * 1.6}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>`).join('')
      + `</g>`;
    marca(ctx, 5, ly - 15, 50, ly + 15);
    // Rueda, su eje y la clavija.
    s += `<g data-prueba="rueda"><circle cx="${RC.x}" cy="${RC.y}" r="${RC.R}" fill="none" stroke="currentColor" stroke-width="2" opacity="0.8"/>`;
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; s += T.linea(RC.x, RC.y, RC.x + RC.R * Math.cos(a), RC.y - RC.R * Math.sin(a), { grosor: 1, opacidad: 0.35 }); }
    s += `<circle cx="${RC.x}" cy="${RC.y}" r="4" fill="currentColor"/></g>`;
    // Radio a la clavija y arco del ángulo girado (desde la derecha, contra el reloj).
    s += T.linea(RC.x, RC.y, RC.x + 26, RC.y, { grosor: 1, discontinua: true });
    if (d.textoFase) {
      const r = 22, gr = ((fa % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      if (gr > 0.05) s += `<path d="M${RC.x + r} ${RC.y}A${r} ${r} 0 ${gr > Math.PI ? 1 : 0} 0 ${n(RC.x + r * Math.cos(gr))} ${n(RC.y - r * Math.sin(gr))}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
      const am = gr / 2 || 0.4;
      s += txt(ctx, RC.x + 30 * Math.cos(am) + (Math.cos(am) >= 0 ? 4 : -4), RC.y - 30 * Math.sin(am) + 5, d.textoFase, { tam: 14, ancla: Math.cos(am) >= 0 ? 'start' : 'end' });
    }
    // Rayo de luz de la clavija a la pared, la pared y la sombra.
    s += T.linea(px, py, PAR, py, { grosor: 1, discontinua: true, opacidad: 0.7 });
    s += T.linea(RC.x, RC.y, px, py, { grosor: 2 });
    s += `<circle cx="${n(px)}" cy="${n(py)}" r="6" fill="var(--card)" stroke="currentColor" stroke-width="2.2"/>`;
    marca(ctx, px - 6, py - 6, px + 6, py + 6);
    s += `<rect x="${PAR}" y="22" width="8" height="182" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5"/>`;
    s += `<circle class="kit-sombra" cx="${PAR + 4}" cy="${n(py)}" r="6.5" fill="${T.color(col(d, 'x'))}"/>`;
    if (d.marcas !== false) {
      for (const [v, t] of [[1, '+A'], [0, '0'], [-1, '−A']]) {
        const y = RC.y - v * RC.R;
        s += T.linea(PAR - 6, y, PAR, y, { grosor: 1.5 });
        s += txt(ctx, PAR - 9, y + 5, t, { ancla: 'end', tam: 14, peso: 400 });
      }
    }
    if (d.textoA) s += txt(ctx, RC.x, RC.y + RC.R + 22, d.textoA, { ancla: 'middle', tam: 14, color: col(d, 'x') });
    // Flechas en la clavija: v tangente y a hacia el centro; o en la sombra (sombraV, sombraA: px con signo, + arriba).
    if (d.flechas) {
      if (Number.isFinite(d.flechas.v) && d.flechas.v) {
        const L = d.flechas.v, tx = -Math.sin(fa), ty = -Math.cos(fa);
        s += flecha(ctx, px, py, px + tx * L, py + ty * L, col(d, 'v')) + txt(ctx, px + tx * (L + 8), py + ty * (L + 8) + 5, d.flechas.textoV || 'v', { color: col(d, 'v'), ancla: tx >= 0 ? 'start' : 'end' });
      }
      if (Number.isFinite(d.flechas.a) && d.flechas.a) {
        const L = d.flechas.a, ux = (RC.x - px) / RC.R, uy = (RC.y - py) / RC.R;
        s += flecha(ctx, px, py, px + ux * L, py + uy * L, col(d, 'a'));
        if (d.flechas.textoA) s += txt(ctx, px + ux * L * 0.6 - uy * 12, py + uy * L * 0.6 + ux * 12 + 5, d.flechas.textoA, { color: col(d, 'a'), tam: 14, ancla: -uy >= 0 ? 'start' : 'end' });
      }
    }
    for (const [clave, k] of [['sombraV', 'v'], ['sombraA', 'a']]) {
      const L = d[clave];
      if (Number.isFinite(L) && Math.abs(L) > 1) {
        const x = PAR + 4 + (k === 'v' ? 22 : 40);
        s += flecha(ctx, x, py, x, py - L, col(d, k));
        if (d['texto' + (k === 'v' ? 'SV' : 'SA')]) s += txt(ctx, x + 6, py - L / 2 + 5, d['texto' + (k === 'v' ? 'SV' : 'SA')], { color: col(d, k), tam: 14 });
      }
    }
    // Pesa colgada junto a la pared, a la altura de la sombra.
    if (d.pesa) {
      const xp = 300;
      s += zigzag(xp, 8, xp, py - 10, 10, 6);
      s += `<g data-prueba="pesa-sombra"><rect x="${xp - 12}" y="${n(py - 10)}" width="24" height="20" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="2"/></g>`;
      marca(ctx, xp - 12, py - 10, xp + 12, py + 10);
    }
    return s;
  }

  // Mira con pasos: datos = { pasos: [datos del paso 0, …] } y estado = { paso } dibuja el paso pedido.
  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  function construir(d, est) {
    d = elegido(d || {}, est) || {};
    const ctx = { cajas: [], formas: [] };
    const e = d.escena || 'resorte';
    let s = e === 'vertical' ? escenaVertical(ctx, d) : e === 'pendulo' ? escenaPendulo(ctx, d) : e === 'sombra' ? escenaSombra(ctx, d) : escenaResorte(ctx, d);
    for (const t of d.textos || []) s += txt(ctx, t.x, t.y, t.t, { ancla: t.ancla, color: t.color, peso: t.peso || 400, tam: t.tam || 14 });
    return { s: `<g data-prueba="fis-mas">${s}</g>`, ctx };
  }
  // Escena 'grafica' (lector en frío, 1 dic): un paso de «Mira» con la gráfica x–t, que dibuja la pieza «ejes» con sus
  // propios datos (datos.ejes). Así «Mira» puede pasar de la sombra a la gráfica sin cambiar de pieza.
  const ejes = d => (d && d.escena === 'grafica' && Kit.piezas && Kit.piezas.ejes ? Kit.piezas.ejes : null);
  function dibujar(d, e) {
    const el = elegido(d || {}, e) || {}, E = ejes(el);
    return E ? E.dibujar(el.ejes, {}) : T.svg(W, ALTO, construir(d, e).s, { alt: alt(el) });
  }
  // Para las pruebas: las cajas de los rótulos y de los objetos, en px del lienzo.
  function cajas(d, e) {
    const el = elegido(d || {}, e) || {}, E = ejes(el);
    return E ? (E.cajas ? E.cajas(el.ejes, {}) : { cajas: [], formas: [] }) : construir(d, e).ctx;
  }

  function alt(d) {
    d = d || {};
    if (d.alt) return d.alt;
    const e = d.escena || 'resorte';
    if (e === 'vertical') return 'Una pesa colgada de un resorte del techo; el resorte se estiró hasta el equilibrio.';
    if (e === 'pendulo') return (d.pendulos || []).length > 1 ? 'Dos péndulos lado a lado, cada uno con su bolita y su hilo.' : 'Un péndulo: una bolita colgada de un hilo.';
    if (e === 'sombra') return 'Una rueda con una clavija, iluminada de costado; la sombra de la clavija sube y baja por la pared.';
    return (d.carros || []).length > 1 ? 'Dos carritos sobre rieles paralelos, cada uno unido a la pared por un resorte.' : 'Un carrito sobre un riel, unido a la pared por un resorte, con una regla debajo.';
  }

  return { id: 'fis-mas', dibujar, alt, cajas, posX, constantes: { W, ALTO, X0, MEDIO, CW, CH, PARED, rueda: RC, pared: PAR } };
});
