/*
 * Pieza «fis-fluidos» (física, docs/teoria.md): los objetos de la unidad «Fluidos» (fisica.fluidos), rehecha en la
 * etapa 12 (docs/etapa12/propuesta-fisica.md §2). Dibujos de prueba (data-prueba): Gerson decide después cuáles reemplaza.
 *
 * Escenas (datos.escena):
 *   'ladrillos'  montones de ladrillos de 20 × 10 × 5 cm sobre arena, echados, de canto o parados; la arena se hunde
 *                lo que diga cada montón (hunde, en px). Vista oblicua: se ve la cara de arriba, y con ella el área.
 *   'buzo'       un lago o una piscina con uno o dos buzos a una profundidad; la cota h va de la superficie al buzo.
 *   'vasos'      uno a tres recipientes (recto, ancho, botella, embudo, tanque) con líquido, capas, puntos y cotas.
 *   'manguera'   la manguera de nivel doblada en U: dos ramas (anchos propios), agua y, si se quiere, aceite en una rama;
 *                con tanque: true, la rama izquierda sale de un balón de gas (manómetro).
 *   'barometro'  el tubo de Torricelli: una columna de mercurio sobre una cubeta, con su altura.
 *   'prensa'     el elevador de un taller: émbolo chico con la mano y émbolo grande con un auto encima.
 *   'balde'      un balde con agua: una piedra colgada de un dinamómetro (colgado) o bloques que flotan o se sostienen
 *                bajo el agua con una varilla (bloques), con sus flechas de empuje y de peso.
 *   'tubo'       un tubo horizontal que se angosta, con flechas de rapidez y tubitos que muestran la presión.
 *   'chorro'     una manguera de jardín con el dedo tapando parte de la salida, y el chorro.
 *   'tanque'     un tanque abierto con un agujero a una profundidad h y el chorro que sale.
 *
 * Colores (los de la unidad): P naranja, V turquesa, h y x violeta, F y el peso carmín, E violeta; T, v, ρ, A y Q en
 * tinta. Los líquidos van en tinta con distinto tono (1 agua clara, 2 aceite rayado, 3 mercurio oscuro) y con su nombre
 * escrito en la figura: no usan colores de variable. Solo var(--c-*) y currentColor. Ancho 320, alto fijo 230. Los
 * rótulos llevan un halo del color de la tarjeta (se leen aunque crucen una línea).
 *
 * Afirmación de la figura: las alturas de una misma figura están en una sola escala; las flechas de una misma magnitud
 * comparten escala. La pieza no calcula física: dibuja lo que le dan (los números los pone la teoría, regla 1).
 *
 * Rótulos: un solo <text> por rótulo; «_{…}» baja a subíndice con un tspan (dy). Cada rótulo y cada objeto anota su
 * caja (cajas(datos, estado)) para la prueba de encuadre y de choques.
 *
 * datos comunes: { escena, textos?: [{ x, y, t, ancla, color, peso, tam }], alt? }; para «Mira»,
 *   datos = { pasos: [datos…] } con estado = { paso }.
 *  ladrillos: { montones: [{ n (1–5), cara: 'echado'|'canto'|'parado', hunde (px, 0–24), alzado? (px: todavía en el aire),
 *               texto?, arriba?, flecha?: { largo, texto } }] }
 *  buzo:      { max (m, fondo de la figura), lugar?: texto, buzos: [{ prof (m), texto?, textoH?, x? }] }
 *  vasos:     { alto (m), recipientes: [{ forma, nivel (m), capas?: [{ espesor (m), tono, nombre }], rotulo? }],
 *               puntos?: [{ k, prof (m), rotulo, color }], cotas?: [{ k, de (m), a (m), texto, color, lado }] }
 *  manguera:  { alto (m), anchos?: [px, px], izq: { agua (m), aceite? (m, tope) }, der: { agua (m) }, tanque?: texto,
 *               liquido?: tono, puntos?: [{ rama, y (m), rotulo, color }], cotas?: [{ rama, y1, y2, texto, color }] }
 *  barometro: { alto (m), columna (m), texto?, rotulo? }
 *  prensa:    { k (A₂/A₁), F1?: { largo, texto }, F2?: { largo, texto }, auto?: true, texto1?, texto2?, d1?: texto, d2?: texto }
 *  balde:     { colgado?: { sum (0–1), rotulo?, lectura?, E?: { largo, texto }, P?: { largo, texto } },
 *               bloques?: [{ sum (0–1; 1 entero), sujeto?, fondo? (apoyado en el fondo), rotulo?, alto?, carga?: texto, E?, P? }], liquido?: tono }
 *  tubo:      { a1, a2, v1?: { largo, texto }, v2?: { largo, texto }, tubitos?: [px, px], rotulos?: [t, t] }
 *  chorro:    { tapa (0–0,9: parte de la salida tapada), v?: { largo, texto }, texto? }
 *  tanque:    { h (m), alto (m), texto?, chorro?: true, textoV? }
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
  // Cada líquido con su tono (lector en frío, 3 dic: «agua, aceite y mercurio son del mismo gris»): agua clara, aceite
  // más oscuro y rayado, mercurio casi lleno. Sin colores de variable; el nombre del líquido va escrito en la figura.
  const OP = { 1: 0.12, 2: 0.3, 3: 0.62 };
  const NOMBRE_LIQ = { 1: 'agua', 2: 'aceite', 3: 'mercurio' };
  const RAYA = 'fis-fl-aceite';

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
    // Halo del color de la tarjeta: el rótulo se lee aunque cruce una línea (lector en frío: «E = 1 N» tachado por el
    // agua, «F₂ = 3 000 N» cortado por el techo del auto).
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const flecha = (ctx, x1, y1, x2, y2, color) => { marca(ctx, x1, y1, x2, y2); return T.flecha(x1, y1, x2, y2, { grosor: T.GROSOR.variable, color }); };
  const poli = (pts, o = {}) => `<path d="M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${o.cerrar ? 'Z' : ''}" fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || (o.relleno && !o.borde ? 'none' : 'currentColor')}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const liq = (pts, tono) => poli(pts, { cerrar: true, relleno: 'currentColor', op: OP[tono] || OP[1] })
    + (tono === 2 ? poli(pts, { cerrar: true, relleno: `url(#${RAYA})`, op: 1 }) : '');
  const DEFS = `<defs><pattern id="${RAYA}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="1.6" stroke-opacity="0.45"/></pattern></defs>`;
  // Nombre de un líquido, dentro o junto a él.
  const nombreLiq = (ctx, x, y, tono, o = {}) => txt(ctx, x, y, o.nombre || NOMBRE_LIQ[tono] || NOMBRE_LIQ[1], { tam: 13, peso: 600, ancla: o.ancla || 'middle' });
  // Cota vertical con topes y su rótulo a un lado.
  function cotaV(ctx, x, y1, y2, texto, color, lado = 'izq') {
    const a = Math.min(y1, y2), b = Math.max(y1, y2);
    marca(ctx, x - 5, a, x + 5, b);
    let s = T.linea(x, a, x, b, { color }) + T.linea(x - 5, a, x + 5, a, { color }) + T.linea(x - 5, b, x + 5, b, { color });
    if (texto) s += txt(ctx, x + (lado === 'izq' ? -8 : 8), (a + b) / 2 + 5, texto, { ancla: lado === 'izq' ? 'end' : 'start', color, peso: 700 });
    return s;
  }
  const punto = (ctx, x, y, color) => { marca(ctx, x - 5, y - 5, x + 5, y + 5); return `<circle cx="${n(x)}" cy="${n(y)}" r="5" fill="${T.color(color)}" stroke="var(--card)" stroke-width="1.5"/>`; };

  // ---------------- Ladrillos sobre arena ----------------
  // Ancho de frente, alto y fondo (cm). Echado y de canto muestran el mismo fondo de 20 cm: la base de canto se ve de la
  // mitad de ancho, como su área (100 cm² contra 200 cm²).
  const CARAS = { echado: [10, 5, 20], canto: [5, 10, 20], parado: [10, 20, 5] };
  const SUELO = 176, PXCM = 4.5;
  function ladrillo(ctx, x, yb, cara, px = PXCM) {
    const [w, h, p] = CARAS[cara] || CARAS.echado, W1 = w * px, H1 = h * px, dx = p * px * 0.5, dy = -p * px * 0.3;
    marca(ctx, x, yb - H1 + dy, x + W1 + dx, yb);
    // Silueta opaca primero: el ladrillo de arriba tapa la cara de arriba del de abajo.
    return `<g data-prueba="ladrillo">${poli([[x, yb], [x + W1, yb], [x + W1 + dx, yb + dy], [x + W1 + dx, yb - H1 + dy], [x + dx, yb - H1 + dy], [x, yb - H1]], { cerrar: true, relleno: 'var(--card)', trazo: 'none' })}${poli([[x, yb], [x + W1, yb], [x + W1, yb - H1], [x, yb - H1]], { cerrar: true, relleno: 'currentColor', op: 0.12, borde: true })}`
      + `${poli([[x, yb - H1], [x + dx, yb - H1 + dy], [x + W1 + dx, yb - H1 + dy], [x + W1, yb - H1]], { cerrar: true, relleno: 'currentColor', op: 0.05, borde: true })}`
      + `${poli([[x + W1, yb], [x + W1 + dx, yb + dy], [x + W1 + dx, yb - H1 + dy], [x + W1, yb - H1]], { cerrar: true, relleno: 'currentColor', op: 0.22, borde: true })}</g>`;
  }
  function escenaLadrillos(ctx, d) {
    const ms = (d.montones || [{ n: 1, cara: 'echado' }]).slice(0, 3), nm = ms.length;
    let s = '', fondo = '';
    // Una sola escala por figura, la más grande que deja caber todos los montones (con su flecha y su rótulo de arriba):
    // así la figura llena la tarjeta y los montones se comparan en la misma escala.
    const PX = Math.min(7, ...ms.map(m => {
      const [w, h, p] = CARAS[m.cara] || CARAS.echado, n1 = Math.max(1, Math.min(5, m.n || 1));
      const arriba = (m.flecha && m.flecha.largo > 0 ? m.flecha.largo + 10 : 0) + (m.arriba ? 24 : 0);
      return Math.min((SUELO - 12 - arriba) / (n1 * h + p * 0.3), (W / nm - 14) / (w + p * 0.5));
    }));
    ms.forEach((m, i) => {
      const [w, h, p] = CARAS[m.cara] || CARAS.echado, W1 = w * PX, H1 = h * PX, dx = p * PX * 0.5;
      const cx = (W / nm) * (i + 0.5), x = cx - (W1 + dx) / 2, hunde = Math.max(0, Math.min(24, m.hunde || 0));
      const yb = SUELO + hunde - Math.max(0, m.alzado || 0), cuantos = Math.max(1, Math.min(5, m.n || 1));
      for (let k = 0; k < cuantos; k++) s += ladrillo(ctx, x, yb - k * H1, m.cara, PX);
      // La arena tapa lo que se hundió: la franja de adelante va encima del ladrillo.
      // Sin bordes de arena levantada: el lector en frío los leyó como «medios circulitos» sueltos. Lo hundido se ve en
      // que el ladrillo baja de la línea de la arena.
      if (m.flecha && m.flecha.largo > 0) {
        const yt = yb - cuantos * H1 - 6 + (-p * PX * 0.3);
        s += flecha(ctx, cx, yt - m.flecha.largo, cx, yt, 'h');
        if (m.flecha.texto) s += txt(ctx, cx + 8, yt - m.flecha.largo + 12, m.flecha.texto, { color: 'h', peso: 700 });
      }
      if (m.arriba) s += txt(ctx, cx, Math.max(20, yb - cuantos * H1 - p * PX * 0.3 - (m.flecha && m.flecha.largo > 0 ? m.flecha.largo + 16 : 10)), m.arriba, { ancla: 'middle' });
      if (m.texto) s += txt(ctx, cx, 220, m.texto, { ancla: 'middle', tam: 14 });
      ctx.hundidos.push({ x0: x, x1: x + W1, hunde });
    });
    // Arena: franja punteada con hoyos donde se hundió cada montón.
    let arena = `<rect x="4" y="${SUELO}" width="${W - 8}" height="32" fill="var(--card)"/><rect x="4" y="${SUELO}" width="${W - 8}" height="32" fill="currentColor" fill-opacity="0.22"/>`;
    for (let i = 0; i < 26; i++) arena += `<circle cx="${n(10 + i * 11.6)}" cy="${n(SUELO + 10 + (i % 3) * 7)}" r="1.2" fill="currentColor" fill-opacity="0.5"/>`;
    const linea = T.linea(4, SUELO, W - 4, SUELO, { grosor: 1.5, opacidad: 0.8 });
    return `<g data-prueba="arena">${s}${arena}${linea}${fondo}</g>`;
  }

  // ---------------- Buzo en el lago ----------------
  const AGUA0 = 62, AGUA1 = 214;
  // Buzo nadando de lado (lector en frío: el óvalo con cola «parece un pez»): cabeza con máscara, tanque en la espalda,
  // brazo adelante, dos piernas con aletas y burbujas que suben (solo bajo la superficie).
  function buzoDibujo(ctx, x, y) {
    marca(ctx, x - 30, y - 13, x + 30, y + 11);
    const C = 'fill="var(--card)" stroke="currentColor" stroke-width="2"';
    let s = `<g data-prueba="buzo"><rect x="${n(x - 12)}" y="${n(y - 13)}" width="20" height="7" rx="3.5" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.5"/>`
      + `<path d="M${n(x - 14)} ${n(y - 2)}L${n(x - 26)} ${n(y - 6)}M${n(x - 14)} ${n(y + 3)}L${n(x - 26)} ${n(y + 5)}" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>`
      + `<path d="M${n(x - 25)} ${n(y - 6)}L${n(x - 30)} ${n(y - 12)}L${n(x - 30)} ${n(y - 2)}ZM${n(x - 25)} ${n(y + 5)}L${n(x - 30)} ${n(y)}L${n(x - 30)} ${n(y + 11)}Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<rect x="${n(x - 16)}" y="${n(y - 5)}" width="30" height="10" rx="5" ${C}/>`
      + `<path d="M${n(x + 8)} ${n(y + 3)}L${n(x + 24)} ${n(y + 8)}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`
      + `<circle cx="${n(x + 20)}" cy="${n(y - 2)}" r="6" ${C}/>`
      + `<rect x="${n(x + 21)}" y="${n(y - 6)}" width="7" height="6" rx="2" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.5"/>`;
    for (const [dx, dy, r] of [[26, -12, 2.2], [29, -19, 2.8], [26, -27, 3.2]]) if (y + dy - r > AGUA0 + 2) s += `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.3"/>`;
    return s + '</g>';
  }
  function escenaBuzo(ctx, d) {
    const max = d.max > 0 ? d.max : 10, Y = pr => AGUA0 + (AGUA1 - AGUA0) * pr / max;
    let s = `<rect x="4" y="${AGUA0}" width="${W - 8}" height="${AGUA1 - AGUA0}" fill="currentColor" fill-opacity="${OP[1]}"/>`;
    s += `<path d="M4 ${AGUA0}${Array.from({ length: 16 }, (_, i) => `Q${n(4 + i * 19.5 + 9.75)} ${AGUA0 - 3} ${n(4 + (i + 1) * 19.5)} ${AGUA0}`).join('')}" fill="none" stroke="currentColor" stroke-width="2"/>`;
    s += T.linea(4, AGUA1, W - 4, AGUA1, { grosor: 2 });
    if (d.lugar) s += txt(ctx, 10, 30, d.lugar, { tam: 14 });
    if (d.aire) s += txt(ctx, W - 10, 30, d.aire, { ancla: 'end', color: 'o', peso: 700 });
    const bs = (d.buzos || []).slice(0, 2);
    bs.forEach((b, i) => {
      const x = b.x || (bs.length === 1 ? 190 : 120 + i * 120), y = Math.min(AGUA1 - 14, Y(b.prof || 0));
      s += buzoDibujo(ctx, x, y);
      const xc = x - 46;
      if ((b.prof || 0) > 0 && b.textoH !== null) s += cotaV(ctx, xc, AGUA0, y, b.textoH || 'h', 'f', 'izq');
      if (b.texto) s += txt(ctx, x + 32, y + 5, b.texto, { color: b.colorTexto || 'o', peso: 700 });
    });
    return s;
  }

  // ---------------- Recipientes ----------------
  const VB = 200, VT = 52;
  // Perfil de cada forma: [fracción de la altura, fracción del ancho de su ranura]. La botella tiene hombros y cuello, y
  // el «ancho» es de verdad el más ancho de los tres (lector en frío, 3 dic).
  const PERFIL = { recto: [[0, 0.42], [1, 0.42]], ancho: [[0, 0.96], [1, 0.96]], embudo: [[0, 0.2], [1, 0.62]],
    botella: [[0, 0.66], [0.5, 0.66], [0.72, 0.24], [1, 0.24]], tanque: [[0, 0.7], [1, 0.7]] };
  function formaAncho(forma, sw, fr) {
    const pf = PERFIL[forma] || PERFIL.recto, t = Math.max(0, Math.min(1, fr));
    for (let i = 1; i < pf.length; i++) if (t <= pf[i][0]) { const [a, wa] = pf[i - 1], [b, wb] = pf[i]; return sw * (wa + (wb - wa) * (t - a) / (b - a)); }
    return sw * pf[pf.length - 1][1];
  }
  function escenaVasos(ctx, d) {
    const rs = (d.recipientes || []).slice(0, 3), nr = Math.max(1, rs.length), alto = d.alto > 0 ? d.alto : 1;
    const Y = y => VB - (VB - VT) * y / alto;
    const ranura = k => (nr === 1 ? { cx: W / 2, sw: 190 } : { cx: (W / nr) * (k + 0.5), sw: W / nr - 6 });
    const ancho = (k, y) => formaAncho(rs[k].forma, ranura(k).sw, y / alto);
    // Alturas donde cambia el perfil entre a y b (m), con a y b.
    const cortes = (k, a, b) => [a, ...(PERFIL[rs[k].forma] || PERFIL.recto).map(q => q[0] * alto).filter(y => y > a && y < b), b];
    const anchoMax = (k, a, b) => Math.max(...cortes(k, Math.min(a, b), Math.max(a, b)).map(y => ancho(k, y)));
    let s = '';
    rs.forEach((r, k) => {
      const { cx } = ranura(k), niv = Math.max(0, Math.min(alto, r.nivel || 0));
      const lado = y => ancho(k, y) / 2;
      const franja = (a, b) => { const ys = cortes(k, a, b); return [...ys.map(y => [cx - lado(y), Y(y)]), ...ys.slice().reverse().map(y => [cx + lado(y), Y(y)])]; };
      // Capas desde la superficie hacia abajo; lo que sobra es la última capa (o agua).
      const capas = r.capas && r.capas.length ? r.capas : [{ espesor: niv, tono: r.tono || 1 }];
      let top = niv;
      capas.forEach((c, i) => {
        const bot = i === capas.length - 1 ? 0 : Math.max(0, top - c.espesor);
        s += liq(franja(bot, top), c.tono || 1);
        if (i > 0) s += T.linea(cx - lado(top), Y(top), cx + lado(top), Y(top), { grosor: 1, opacidad: 0.8 });
        if (c.nombre) s += txt(ctx, cx + lado((top + bot) / 2) - 6, (Y(top) + Y(bot)) / 2 + 5, c.nombre, { ancla: 'end', tam: 14, peso: 400 });
        top = bot;
      });
      s += T.linea(cx - lado(niv), Y(niv), cx + lado(niv), Y(niv), { grosor: 2, opacidad: 0.7 });
      const borde = cortes(k, 0, alto);
      s += `<g data-prueba="recipiente">${poli([...borde.slice().reverse().map(y => [cx - lado(y), Y(y)]), ...borde.map(y => [cx + lado(y), Y(y)])])}</g>`;
      const wmax = anchoMax(k, 0, alto) / 2;
      marca(ctx, cx - wmax, Y(alto), cx + wmax, Y(0));
      if (r.rotulo) s += txt(ctx, cx, 222, r.rotulo, { ancla: 'middle', peso: 700 });
    });
    for (const c of d.cotas || []) {
      const k = c.k || 0, r = rs[k]; if (!r) continue;
      const { cx } = ranura(k), niv = r.nivel || 0, y1 = Y(niv - c.de), y2 = Y(niv - c.a), w = anchoMax(k, niv - c.de, niv - c.a) / 2;
      const x = c.lado === 'der' ? cx + w + 10 : cx - w - 10;
      s += cotaV(ctx, x, y1, y2, c.texto, c.color || 'f', c.lado === 'der' ? 'der' : 'izq');
    }
    for (const p of d.puntos || []) {
      const k = p.k || 0, r = rs[k]; if (!r) continue;
      const { cx } = ranura(k), y = Y((r.nivel || 0) - p.prof);
      s += punto(ctx, cx, y, p.color || 'o');
      if (p.rotulo) s += txt(ctx, cx + 9, y - 8, p.rotulo, { color: p.color || 'o', peso: 700 });
    }
    return s;
  }

  // ---------------- Manguera de nivel (tubo en U) y manómetro ----------------
  const UB = 196, UT = 46;
  function escenaManguera(ctx, d) {
    const alto = d.alto > 0 ? d.alto : 0.5, Y = y => UB - (UB - UT) * y / alto;
    const [wi, wd] = d.anchos || [22, 22], xi = d.tanque ? 150 : 92, xd = 236;
    const tl = d.liquido || 1;
    let s = '';
    const izq = d.izq || { agua: alto * 0.5 }, der = d.der || { agua: alto * 0.5 };
    // Fondo de la U (curva gruesa) lleno del líquido de abajo.
    s += liq([[xi - wi / 2, Y(0)], [xd + wd / 2, Y(0)], [xd + wd / 2, UB + 16], [xi - wi / 2, UB + 16]], tl);
    s += liq([[xi - wi / 2, Y(0)], [xi + wi / 2, Y(0)], [xi + wi / 2, Y(izq.agua)], [xi - wi / 2, Y(izq.agua)]], tl);
    s += liq([[xd - wd / 2, Y(0)], [xd + wd / 2, Y(0)], [xd + wd / 2, Y(der.agua)], [xd - wd / 2, Y(der.agua)]], tl);
    if (izq.aceite > izq.agua) s += liq([[xi - wi / 2, Y(izq.agua)], [xi + wi / 2, Y(izq.agua)], [xi + wi / 2, Y(izq.aceite)], [xi - wi / 2, Y(izq.aceite)]], 2);
    for (const [x, w, y] of [[xi, wi, izq.agua], [xd, wd, der.agua], ...(izq.aceite > izq.agua ? [[xi, wi, izq.aceite]] : [])]) s += T.linea(x - w / 2, Y(y), x + w / 2, Y(y), { grosor: 1.5, opacidad: 0.8 });
    const topI = d.tanque ? Y(alto * 0.78) : UT;
    s += `<g data-prueba="manguera">${poli([[xi - wi / 2, topI], [xi - wi / 2, UB + 16], [xd + wd / 2, UB + 16], [xd + wd / 2, UT]])}${poli([[xi + wi / 2, topI], [xi + wi / 2, UB], [xd - wd / 2, UB], [xd - wd / 2, UT]])}</g>`;
    marca(ctx, xi - wi / 2, Math.min(topI, UT), xd + wd / 2, UB + 16);
    if (d.tanque) {
      // Balón de gas a la izquierda, unido por arriba a la rama izquierda.
      const bx = 52, by = Y(alto * 0.78);
      s += `<g data-prueba="balon"><rect x="${bx - 34}" y="${n(by - 72)}" width="68" height="96" rx="26" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
        + `${poli([[bx + 34, by - 6], [xi - wi / 2, by - 6]])}${poli([[bx + 34, by + 4], [xi + wi / 2, by + 4], [xi + wi / 2, by]])}</g>`;
      marca(ctx, bx - 34, by - 72, bx + 34, by + 24);
      s += txt(ctx, bx, by - 30, d.tanque, { ancla: 'middle', tam: 14 });
    }
    const xr = rama => (rama === 'izq' ? xi : xd), wr = rama => (rama === 'izq' ? wi : wd);
    for (const c of d.cotas || []) {
      const lado = c.lado || (c.rama === 'izq' ? 'izq' : 'der');
      const x = lado === 'izq' ? xr(c.rama) - wr(c.rama) / 2 - 10 : xr(c.rama) + wr(c.rama) / 2 + 10;
      s += cotaV(ctx, x, Y(c.y1), Y(c.y2), c.texto, c.color || 'f', lado);
    }
    for (const p of d.puntos || []) {
      s += punto(ctx, xr(p.rama), Y(p.y), p.color || 'o');
      if (p.rotulo) s += txt(ctx, xr(p.rama) + (p.rama === 'izq' ? 16 : -16), Y(p.y) + 5, p.rotulo, { ancla: p.rama === 'izq' ? 'start' : 'end', color: p.color || 'o', peso: 700 });
    }
    if (d.nivel) s += T.linea(xi - 30, Y(d.nivel), xd + 30, Y(d.nivel), { grosor: 1, discontinua: true, opacidad: 0.7 });
    // Nombre de cada líquido (lector en frío: «no sé cuál rama tiene aceite»): el de abajo, en el fondo de la U; el
    // aceite, encima de su columna. nombres: { abajo?, aceite? } los cambia («2: agua», «1: aceite»).
    const nm = d.nombres || {};
    if (d.conNombres !== false) {
      s += nombreLiq(ctx, (xi + wi / 2 + xd - wd / 2) / 2, UB + 13, tl, { nombre: nm.abajo });
      if (izq.aceite > izq.agua) s += nombreLiq(ctx, xi, Math.max(16, Y(izq.aceite) - 9), 2, { nombre: nm.aceite });
    }
    return s;
  }

  function escenaBarometro(ctx, d) {
    const alto = d.alto > 0 ? d.alto : 1, yb = 196, Y = y => yb - (yb - 40) * y / alto, cx = 150, w = 20;
    let s = liq([[cx - 70, yb + 16], [cx + 70, yb + 16], [cx + 70, yb], [cx - 70, yb]], 3);
    s += `<g data-prueba="barometro">${poli([[cx - 74, yb - 10], [cx - 74, yb + 20], [cx + 74, yb + 20], [cx + 74, yb - 10]])}`;
    s += liq([[cx - w / 2, yb + 8], [cx + w / 2, yb + 8], [cx + w / 2, Y(d.columna || 0)], [cx - w / 2, Y(d.columna || 0)]], 3);
    s += poli([[cx - w / 2, yb + 10], [cx - w / 2, Y(alto)], [cx + w / 2, Y(alto)], [cx + w / 2, yb + 10]]) + '</g>';
    marca(ctx, cx - 74, Y(alto), cx + 74, yb + 20);
    if (Y(d.columna || 0) - Y(alto) > 24) s += txt(ctx, cx + w / 2 + 6, (Y(d.columna) + Y(alto)) / 2 + 5, 'vacío', { tam: 14, peso: 400 });
    s += cotaV(ctx, cx - w / 2 - 12, yb, Y(d.columna || 0), d.texto || 'h', 'f', 'izq');
    if (d.rotulo) s += txt(ctx, cx + 80, yb + 6, d.rotulo, { tam: 14 });
    s += nombreLiq(ctx, cx - 40, yb + 13, 3);
    return s;
  }

  // ---------------- Elevador hidráulico ----------------
  function escenaPrensa(ctx, d) {
    const k = Math.max(1, d.k || 4), w1 = Math.max(18, 150 / (1 + k) * 0.9), w2 = Math.min(120, w1 * Math.sqrt(k) * 1.6);
    const x1 = 74, x2 = 200, yb = 206, yn1 = 140 + (d.baja1 || 0), yn2 = 140 - (d.sube2 || 0);
    let s = liq([[x1 - w1 / 2, yn1], [x1 + w1 / 2, yn1], [x1 + w1 / 2, yb - 18], [x2 - w2 / 2, yb - 18], [x2 - w2 / 2, yn2], [x2 + w2 / 2, yn2], [x2 + w2 / 2, yb], [x1 - w1 / 2, yb]], 2);
    s += `<g data-prueba="elevador">${poli([[x1 - w1 / 2, 122], [x1 - w1 / 2, yb], [x2 + w2 / 2, yb], [x2 + w2 / 2, 100]])}${poli([[x1 + w1 / 2, 122], [x1 + w1 / 2, yb - 18], [x2 - w2 / 2, yb - 18], [x2 - w2 / 2, 100]])}`;
    for (const [x, w, y] of [[x1, w1, yn1], [x2, w2, yn2]]) s += `<rect x="${n(x - w / 2 + 1.5)}" y="${n(y - 9)}" width="${n(w - 3)}" height="9" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    s += '</g>';
    marca(ctx, x1 - w1 / 2, 100, x2 + w2 / 2, yb);
    if (d.auto) {
      // Auto de costado sobre el émbolo grande.
      const ya = yn2 - 9, ax = x2 - 46;
      s += `<g data-prueba="auto"><path d="M${n(ax)} ${n(ya - 6)}L${n(ax)} ${n(ya - 20)}L${n(ax + 22)} ${n(ya - 22)}L${n(ax + 34)} ${n(ya - 36)}L${n(ax + 66)} ${n(ya - 36)}L${n(ax + 80)} ${n(ya - 22)}L${n(ax + 92)} ${n(ya - 20)}L${n(ax + 92)} ${n(ya - 6)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
        + `<circle cx="${n(ax + 20)}" cy="${n(ya - 6)}" r="7" fill="var(--card)" stroke="currentColor" stroke-width="2"/><circle cx="${n(ax + 72)}" cy="${n(ya - 6)}" r="7" fill="var(--card)" stroke="currentColor" stroke-width="2"/></g>`;
      marca(ctx, ax, ya - 36, ax + 92, ya + 1);
    }
    if (d.F1 && d.F1.largo > 0) {
      s += flecha(ctx, x1, yn1 - 12 - d.F1.largo, x1, yn1 - 12, 'h');
      if (d.F1.texto) s += txt(ctx, x1, yn1 - 18 - d.F1.largo, d.F1.texto, { color: 'h', peso: 700, ancla: 'middle' });
    }
    // F₂ es la fuerza del aceite sobre el émbolo grande: la flecha va dentro del aceite, empujando el émbolo hacia arriba
    // (lector en frío: al costado «queda fuera del émbolo»).
    if (d.F2 && d.F2.largo > 0) {
      const xf = x2 - w2 / 4, l = Math.min(d.F2.largo, yb - yn2 - 8);
      s += flecha(ctx, xf, yn2 + 2 + l, xf, yn2 + 2, 'h');
      if (d.F2.texto) s += txt(ctx, xf + 8, yn2 + 2 + l / 2 + 5, d.F2.texto, { color: 'h', peso: 700 });
    }
    s += txt(ctx, x1, 219, d.texto1 || 'A_{1}', { ancla: 'middle', tam: 14 }) + txt(ctx, x2, 219, d.texto2 || 'A_{2}', { ancla: 'middle', tam: 14 });
    if (d.d1) s += cotaV(ctx, x1 - w1 / 2 - 10, 140, yn1, d.d1, 'f', 'izq');
    // Lo que sube el grande, a su derecha (lector en frío: entre los dos émbolos «parece lo que baja el chico»).
    if (d.d2) s += cotaV(ctx, x2 + w2 / 2 + 9, 140, yn2, d.d2, 'f', 'der');
    s += nombreLiq(ctx, (x1 + w1 / 2 + x2 - w2 / 2) / 2, yb - 5, 2);
    return s;
  }

  // ---------------- Balde con agua ----------------
  const BX0 = 46, BX1 = 274, BY0 = 92, BY1 = 212, NIVB = 120;
  // El recipiente: un balde, o un río (rio: true) con sus orillas. El nombre del líquido va abajo, a la izquierda.
  function balde(ctx, tono, d = {}) {
    let s;
    if (d.rio) {
      s = liq([[4, NIVB], [W - 4, NIVB], [W - 4, BY1], [4, BY1]], tono || 1);
      s += `<path d="M4 ${NIVB}${Array.from({ length: 16 }, (_, i) => `Q${n(4 + i * 19.5 + 9.75)} ${NIVB - 3} ${n(4 + (i + 1) * 19.5)} ${NIVB}`).join('')}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-opacity="0.8"/>`;
      s += `<g data-prueba="rio">${T.linea(4, BY1, W - 4, BY1, { grosor: 2 })}</g>`;
      marca(ctx, 4, NIVB - 3, W - 4, BY1);
    } else {
      s = liq([[BX0 + 6, NIVB], [BX1 - 6, NIVB], [BX1 - 14, BY1], [BX0 + 14, BY1]], tono || 1);
      s += T.linea(BX0 + 6, NIVB, BX1 - 6, NIVB, { grosor: 1.5, opacidad: 0.8 });
      s += `<g data-prueba="balde">${poli([[BX0, BY0], [BX0 + 14, BY1], [BX1 - 14, BY1], [BX1, BY0]])}</g>`;
      marca(ctx, BX0, BY0, BX1, BY1);
    }
    s += nombreLiq(ctx, d.rio ? 10 : BX0 + 18, BY1 - 7, tono || 1, { nombre: d.nombreLiquido, ancla: 'start' });
    return s;
  }
  // Flechas que salen del centro del cuerpo (lector en frío: «quedan fuera de la piedra»): el empuje hacia arriba, a la
  // izquierda del centro, y el peso hacia abajo, a la derecha.
  // Los rótulos van fuera del cuerpo (media: su mitad de ancho), a la altura de la punta de cada flecha.
  function flechasEP(ctx, x, y, o, media = 0) {
    let s = '';
    if (o.E && o.E.largo > 0) { s += flecha(ctx, x - 9, y, x - 9, y - o.E.largo, 'f'); if (o.E.texto) s += txt(ctx, Math.min(x - 15, x - media - 6), y - o.E.largo + 11, o.E.texto, { ancla: 'end', color: 'f', peso: 700 }); }
    if (o.P && o.P.largo > 0) { s += flecha(ctx, x + 9, y, x + 9, y + o.P.largo, 'h'); if (o.P.texto) s += txt(ctx, Math.max(x + 15, x + media + 6), y + o.P.largo - 2, o.P.texto, { color: 'h', peso: 700 }); }
    return s;
  }
  // Contorno de la piedra (cuatro curvas) en puntos, y la parte de él que queda bajo la superficie.
  function piedraPts(cx, yt, yb) {
    const segs = [[[cx - 26, yb - 6], [cx - 30, yt + 8], [cx - 8, yt]], [[cx - 8, yt], [cx + 22, yt - 2], [cx + 26, yt + 14]],
      [[cx + 26, yt + 14], [cx + 30, yb - 4], [cx + 4, yb]], [[cx + 4, yb], [cx - 20, yb + 2], [cx - 26, yb - 6]]];
    const pts = [];
    for (const [a, c, b] of segs) for (let k = 0; k < 8; k++) { const t = k / 8; pts.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]]); }
    return pts;
  }
  function bajo(pts, y0) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], pin = p[1] >= y0, qin = q[1] >= y0;
      if (pin) out.push(p);
      if (pin !== qin) { const t = (y0 - p[1]) / (q[1] - p[1]); out.push([p[0] + t * (q[0] - p[0]), y0]); }
    }
    return out;
  }
  function escenaBalde(ctx, d) {
    let s = balde(ctx, d.liquido, d);
    const tonoL = d.liquido || 1;
    if (d.colgado) {
      const c = d.colgado, H = 44, cx = 160, sum = Math.max(0, Math.min(1, c.sum || 0)), yb = NIVB + H * sum, yt = yb - H;
      // Dinamómetro de mano colgado de un gancho, con su lectura.
      s += `<g data-prueba="dinamometro"><rect x="${cx - 13}" y="8" width="26" height="46" rx="6" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
        + `${T.linea(cx - 6, 20, cx + 6, 20, { grosor: 1 })}${T.linea(cx - 6, 30, cx + 6, 30, { grosor: 1 })}${T.linea(cx - 6, 40, cx + 6, 40, { grosor: 1 })}`
        + `${T.linea(cx, 54, cx, yt, { grosor: 1.5 })}</g>`;
      marca(ctx, cx - 13, 8, cx + 13, 54);
      // La piedra tapa el agua de atrás, y la parte hundida se tiñe con el agua, con la forma de la piedra (sin el
      // rectángulo de antes, que el lector en frío no supo qué era).
      const pts = piedraPts(cx, yt, yb), hund = bajo(pts, NIVB);
      s += `<g data-prueba="piedra">${poli(pts, { cerrar: true, relleno: 'var(--card)', trazo: 'none' })}`;
      if (hund.length > 2) s += liq(hund, tonoL);
      s += `${poli(pts, { cerrar: true })}</g>`;
      marca(ctx, cx - 30, yt - 2, cx + 30, yb + 2);
      if (c.lectura) s += txt(ctx, cx + 20, 36, c.lectura, { color: c.colorLectura || null, peso: 700 });
      if (c.rotulo && !c.E) s += txt(ctx, cx - 36, yt + 14, c.rotulo, { ancla: 'end', tam: 14 });
      s += flechasEP(ctx, cx, (yt + yb) / 2, { E: c.E, P: c.P }, 29);
    }
    const bs = (d.bloques || []).slice(0, 2);
    bs.forEach((b, i) => {
      const H = b.alto || 40, Wb = b.tronco ? 96 : 44, cx = bs.length === 1 ? 160 : 118 + i * 84, sum = Math.max(0, Math.min(1, b.sum === undefined ? 1 : b.sum));
      const yb = b.fondo ? BY1 - 4 : b.sujeto && sum >= 1 ? NIVB + H + 22 : NIVB + H * sum, yt = yb - H;
      const yAgua = Math.max(yt, NIVB);
      if (b.tronco) {
        // Un tronco echado: cilindro visto de costado, con la cara del corte (anillos) a la derecha.
        const r = H / 2, x0 = cx - Wb / 2, x1 = cx + Wb / 2 - r * 0.45;
        s += `<g data-prueba="tronco"><path d="M${n(x0 + r * 0.45)} ${n(yt)}L${n(x1)} ${n(yt)}L${n(x1)} ${n(yb)}L${n(x0 + r * 0.45)} ${n(yb)}A${n(r * 0.45)} ${n(r)} 0 0 1 ${n(x0 + r * 0.45)} ${n(yt)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
        if (yb > NIVB) s += `<rect x="${n(x0)}" y="${n(yAgua)}" width="${n(x1 - x0)}" height="${n(yb - yAgua)}" fill="currentColor" fill-opacity="${OP[tonoL]}"/>`;
        s += `<ellipse cx="${n(x1)}" cy="${n((yt + yb) / 2)}" rx="${n(r * 0.45)}" ry="${n(r)}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
          + `<ellipse cx="${n(x1)}" cy="${n((yt + yb) / 2)}" rx="${n(r * 0.22)}" ry="${n(r * 0.5)}" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
        if (yb > NIVB) s += `<path d="M${n(x1 - r * 0.45)} ${n(yAgua)}L${n(x1 + r * 0.45)} ${n(yAgua)}" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.7"/>`;
        s += '</g>';
        marca(ctx, x0, yt, x1 + r * 0.45, yb);
      } else {
        s += `<g data-prueba="bloque"><rect x="${cx - Wb / 2}" y="${n(yt)}" width="${Wb}" height="${H}" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
        if (yb > NIVB) s += liq([[cx - Wb / 2, yAgua], [cx + Wb / 2, yAgua], [cx + Wb / 2, yb], [cx - Wb / 2, yb]], tonoL);
        s += '</g>';
        marca(ctx, cx - Wb / 2, yt, cx + Wb / 2, yb);
      }
      if (b.sujeto) { s += T.linea(cx, 70, cx, yt, { grosor: 2.5 }); marca(ctx, cx - 2, 70, cx + 2, yt); }
      if (b.rotulo) s += txt(ctx, cx, b.sujeto ? 64 : yt - 8, b.rotulo, { ancla: 'middle', tam: 14 });
      if (b.carga) {
        s += `<g data-prueba="carga"><rect x="${cx - 12}" y="${n(yt - 16)}" width="24" height="16" rx="2" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="2"/></g>`;
        marca(ctx, cx - 12, yt - 16, cx + 12, yt);
        s += txt(ctx, cx + 18, yt - 4, b.carga, { tam: 14 });
      }
      s += flechasEP(ctx, cx, (yt + yb) / 2, { E: b.E, P: b.P }, b.tronco ? 0 : Wb / 2);
    });
    return s;
  }

  // ---------------- Tubo que se angosta ----------------
  function escenaTubo(ctx, d) {
    // El alto del dibujo es el diámetro: con la mitad del área, √½ ≈ 0,71 del diámetro (lector en frío: «se ve cuatro
    // veces más delgado y debería ser la mitad»).
    const tot = Math.max(d.a1 || 1, d.a2 || 1), H1 = 64 * Math.sqrt((d.a1 || 1) / tot), H2 = 64 * Math.sqrt((d.a2 || 1) / tot), ym = 168;
    const top = [[6, ym - H1 / 2], [112, ym - H1 / 2], [140, ym - H2 / 2], [230, ym - H2 / 2], [258, ym - H1 / 2], [314, ym - H1 / 2]];
    const bot = top.map(([x, y]) => [x, 2 * ym - y]);
    let s = liq([...top, ...bot.slice().reverse()], 1);
    s += `<g data-prueba="tubo">${poli(top)}${poli(bot)}</g>`;
    marca(ctx, 6, ym - H1 / 2, 314, ym + H1 / 2);
    const xs = [60, 185], ys = [ym - H1 / 2, ym - H2 / 2];
    (d.tubitos || []).slice(0, 2).forEach((hh, i) => {
      const x = xs[i], yc = ys[i] - Math.max(0, Math.min(ys[i] - 40, hh));
      s += liq([[x - 6, ys[i] + 1], [x + 6, ys[i] + 1], [x + 6, yc], [x - 6, yc]], 1);
      s += poli([[x - 7, 36], [x - 7, ys[i]]]) + poli([[x + 7, 36], [x + 7, ys[i]]]) + T.linea(x - 7, yc, x + 7, yc, { grosor: 2, opacidad: 0.9 });
      marca(ctx, x - 7, 36, x + 7, ys[i]);
      if (d.rotulos && d.rotulos[i]) s += txt(ctx, x + 12, Math.max(52, yc + 4), d.rotulos[i], { color: 'o', peso: 700 });
    });
    s += nombreLiq(ctx, 287, ym + 5, 1);
    if (d.v1 && d.v1.largo > 0) { s += flecha(ctx, 30, ym, 30 + d.v1.largo, ym, null); if (d.v1.texto) s += txt(ctx, 30, ym + H1 / 2 + 22, d.v1.texto, { peso: 700 }); }
    if (d.v2 && d.v2.largo > 0) { s += flecha(ctx, 185 - d.v2.largo / 2, ym, 185 + d.v2.largo / 2, ym, null); if (d.v2.texto) s += txt(ctx, 185, ym + H1 / 2 + 22, d.v2.texto, { ancla: 'middle', peso: 700 }); }
    return s;
  }

  // ---------------- Manguera de jardín con el dedo ----------------
  function escenaChorro(ctx, d) {
    const ym = 110, R = 13, tapa = Math.max(0, Math.min(0.9, d.tapa || 0)), abre = R * (1 - tapa);
    let s = `<g data-prueba="manguera-jardin">${poli([[4, ym - R], [112, ym - R]])}${poli([[4, ym + R], [112, ym + R]])}`;
    s += liq([[4, ym - R + 2], [112, ym - R + 2], [112, ym + R - 2], [4, ym + R - 2]], 1);
    // Rayas de la manguera de jardín, para que se lea como manguera y no como un tubo cualquiera.
    for (const x of [24, 52, 80]) s += T.linea(x, ym - R, x - 8, ym + R, { grosor: 1, opacidad: 0.35 });
    s += `<rect x="112" y="${ym - R - 4}" width="16" height="${2 * R + 8}" rx="3" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
    // El dedo tapa desde arriba una parte de la boca, con su uña.
    if (tapa > 0) {
      const yd = ym - R + 2 * R * tapa;
      s += `<path d="M118 ${n(ym - R - 34)}Q114 ${n(ym - R - 6)} 126 ${n(yd)}Q140 ${n(yd - 6)} 146 ${n(ym - R - 34)}Z" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
        + `<path d="M127 ${n(yd - 4)}Q133 ${n(yd - 10)} 139 ${n(yd - 8)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    }
    s += '</g>';
    marca(ctx, 4, ym - R - 34, 146, ym + R + 4);
    if (tapa > 0) s += txt(ctx, 112, ym - R - 18, 'dedo', { tam: 13, peso: 600, ancla: 'end' });
    // El chorro: un arco de agua con gotas que se separan al final.
    const y0 = ym + R - abre, L = 40 + 150 * (1 - tapa), xf = 128 + L, yf = ym + R + 70 * (0.6 - (1 - tapa) * 0.4);
    s += `<g data-prueba="chorro"><path d="M128 ${n(y0)}Q${n(128 + L / 2)} ${n(y0 - 6)} ${n(xf)} ${n(yf)}" fill="none" stroke="currentColor" stroke-width="${n(Math.max(2.5, abre * 0.9))}" stroke-opacity="0.35" stroke-linecap="round"/>`;
    for (const [dx, dy] of [[8, 10], [14, 22], [4, 30]]) if (xf + dx < W - 8 && yf + dy < ALTO - 10) s += `<ellipse cx="${n(xf + dx)}" cy="${n(yf + dy)}" rx="2" ry="3" fill="currentColor" fill-opacity="0.45"/>`;
    s += '</g>';
    if (d.v && d.v.largo > 0) { s += flecha(ctx, 150, ym - 44, 150 + d.v.largo, ym - 44, null); if (d.v.texto) s += txt(ctx, 150, ym - 54, d.v.texto, { peso: 700 }); }
    if (d.texto) s += txt(ctx, 8, 200, d.texto, { tam: 14, peso: 400 });
    if (d.caño) s += txt(ctx, 8, ym + R + 24, d.caño, { tam: 14, peso: 400 });
    return s;
  }

  // ---------------- Tanque con un agujero ----------------
  function escenaTanque(ctx, d) {
    const alto = d.alto > 0 ? d.alto : 2, Y = y => 196 - 150 * y / alto, x0 = 92, x1 = 196, niv = alto * 0.9;
    const yAg = Y(niv - (d.h || 0));
    let s = liq([[x0, Y(0)], [x1, Y(0)], [x1, Y(niv)], [x0, Y(niv)]], 1) + T.linea(x0, Y(niv), x1, Y(niv), { grosor: 1.5, opacidad: 0.8 });
    s += `<g data-prueba="tanque">${poli([[x0, Y(alto)], [x0, Y(0)], [x1, Y(0)], [x1, Y(alto)]])}</g>`;
    marca(ctx, x0, Y(alto), x1, Y(0));
    if (d.chorro !== false) s += `<path d="M${x1} ${n(yAg)}Q${x1 + 50} ${n(yAg)} ${x1 + 100} ${n(Math.min(212, yAg + 70))}" fill="none" stroke="currentColor" stroke-width="5" stroke-opacity="0.3" stroke-linecap="round"/>`;
    s += cotaV(ctx, x0 - 12, Y(niv), yAg, d.texto || 'h', 'f', 'izq');
    s += punto(ctx, x1, yAg, null);
    if (d.textoV) s += txt(ctx, x1 + 14, yAg - 10, d.textoV, { peso: 700 });
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  const ESCENAS = { ladrillos: escenaLadrillos, buzo: escenaBuzo, vasos: escenaVasos, manguera: escenaManguera, barometro: escenaBarometro,
    prensa: escenaPrensa, balde: escenaBalde, tubo: escenaTubo, chorro: escenaChorro, tanque: escenaTanque };
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [], hundidos: [] };
    let s = (ESCENAS[d.escena] || escenaVasos)(ctx, d);
    for (const t of d.textos || []) s += txt(ctx, t.x, t.y, t.t, { ancla: t.ancla, color: t.color, peso: t.peso || 400, tam: t.tam || 14 });
    if (s.includes(`url(#${RAYA})`)) s = DEFS + s;
    return { s: `<g data-prueba="fis-fluidos">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(c.d) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d) {
    d = elegido(d || {}, {}) || {};
    if (d.alt) return d.alt;
    const nn = x => Kit.formatear(x, 2);
    switch (d.escena) {
      case 'ladrillos': return `Ladrillos sobre arena: ${(d.montones || []).map(m => `${m.n || 1} ${m.cara || 'echado'}${(m.n || 1) > 1 ? 's' : ''}`).join('; ')}.`;
      case 'buzo': return `Un buzo bajo el agua${(d.buzos || []).length > 1 ? ', y otro más hondo' : ''}; la cota mide su profundidad desde la superficie.`;
      case 'manguera': return d.tanque ? 'Un balón de gas unido a una manguera en U con líquido; los niveles de las dos ramas no son iguales.' : 'Una manguera transparente doblada en U con agua en sus dos ramas.';
      case 'barometro': return `Un tubo de Torricelli: una columna de mercurio sobre una cubeta${d.texto ? `, de altura ${d.texto}` : ''}.`;
      case 'prensa': return `Elevador hidráulico: émbolo chico y émbolo grande de área ${nn(d.k || 4)} veces mayor${d.auto ? ', con un auto encima' : ''}.`;
      case 'balde': return d.colgado ? 'Una piedra colgada de un dinamómetro, sumergida en parte en un balde con agua.' : 'Bloques en un balde con agua, flotando o sostenidos bajo el agua.';
      case 'tubo': return 'Un tubo horizontal que pasa de un tramo ancho a uno angosto, con tubitos verticales que muestran la presión.';
      case 'chorro': return 'Una manguera de jardín con el dedo tapando parte de la salida; el chorro sale.';
      case 'tanque': return 'Un tanque abierto con agua y un agujero en la pared; el chorro sale de lado.';
      default: return `Recipientes con líquido: ${(d.recipientes || []).map(r => r.forma || 'recto').join(', ') || 'ninguno'}.`;
    }
  }

  return { id: 'fis-fluidos', dibujar, alt, cajas, constantes: { W, ALTO, SUELO, PXCM, AGUA0, AGUA1 } };
});
