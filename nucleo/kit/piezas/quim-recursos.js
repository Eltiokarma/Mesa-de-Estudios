/*
 * Pieza «quim-recursos» (docs/teoria.md, sección 4; tanda B3, 23 dic 2026): los objetos de «Petróleo y recursos
 * naturales», dibujados para reconocerlos: la torre de la refinería, un motor con su surtidor, la hornilla, y la ruta
 * que va de la roca al metal. Todos llevan su rótulo.
 *
 * Afirmación de la figura: cada dibujo muestra de qué objeto habla la cuenta y dónde pasa lo que se mide.
 *
 * Fidelidad: en la torre, la altura de un plato es proporcional a su temperatura y cada tramo de color mide lo que mide
 * su intervalo. En las mezclas patrón, 20 círculos son el 100 % del volumen (cada uno, 5 %). Las cadenas de carbonos son
 * un modelo sin hidrógenos: se cuenta un punto por carbono. Los íconos (planta, horno, celda) no están a escala; los dos
 * cubos de «tonelada» sí lo están entre ellos.
 *
 * datos.modo:
 *   'torre'     { fracciones: [{ n, a, b }], T }           el plato a T y los tramos que lo cubren
 *   'moleculas' { partes: ['separa', 'craquea'], duda }    corte 1 a 4; duda: los estantes con «?»
 *   'motor'     { oct, pide, nombre }                      surtidor, cilindro y mezcla patrón (oct entero: el último círculo se llena en parte)
 *   'patrones'  { cols: [{ oct, titulo, rotulo, desde }] } mezclas patrón, una al lado de otra
 *   'sobre'     { objeto: 'hornilla'|'brasa'|'mena', base: { pieza, datos } }  una franja con el objeto y debajo otra pieza
 *   'ruta'      { filas: [[{ icono, a, b, desde, color }]] }   objetos en fila, unidos por flechas
 *   'ficha'     { titulo, lineas: [[nombre, valor]] }      hoja de especificaciones
 *   'vela'      {}                                         una vela y sus dos zonas
 *   'tonelada'  { lado, metal }                            cubo de roca y cubo de metal, a escala entre ellos
 * estado = { corte }: se ve lo que tiene desde ≤ corte. Función pura de (datos, estado). El alto depende solo de datos.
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
  const W = 320, n = T.n, INK = 'currentColor';
  const txt = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ ancla: 'middle' }, o));
  const caja = (x, y, w, h, o = {}) => `<rect${o.clase ? ` class="${o.clase}"` : ''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(o.r === undefined ? 3 : o.r)}" fill="${o.color ? T.color(o.color) : INK}" fill-opacity="${o.f === undefined ? 0.1 : o.f}" stroke="${o.color ? T.color(o.color) : INK}" stroke-width="${o.g || 2}"${o.disc ? ' stroke-dasharray="4 4"' : ''}/>`;
  const via = (d, o = {}) => `<path d="${d}" fill="${o.relleno ? (o.color ? T.color(o.color) : INK) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${o.color ? T.color(o.color) : INK}" stroke-width="${o.g || 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const bola = (x, y, r, o = {}) => `<circle${o.clase ? ` class="${o.clase}"` : ''} cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${o.hueco ? 'var(--card)' : o.color ? T.color(o.color) : INK}" stroke="${o.color ? T.color(o.color) : INK}" stroke-width="${o.g || 1.5}"/>`;
  const llama = (x, y, h) => via(`M${n(x)} ${n(y)}C${n(x - h * 0.55)} ${n(y - h * 0.2)} ${n(x - h * 0.2)} ${n(y - h * 0.6)} ${n(x)} ${n(y - h)}C${n(x + h * 0.2)} ${n(y - h * 0.6)} ${n(x + h * 0.55)} ${n(y - h * 0.2)} ${n(x)} ${n(y)}Z`, { relleno: 0.22 });

  // ---------- Torre: arriba lo más frío, abajo lo más caliente ----------
  const TY0 = 26, TK = 0.4, TX = 100, TA = 78, TH = 204;
  const yDe = t => TY0 + TK * t, tDe = y => (y - TY0) / TK;
  const cubre = (x, t) => (x.a === null || t >= x.a) && (x.b === null || t <= x.b);
  function torre(d) {
    const t = Math.max(0, Math.min(400, d.T || 0)), y = yDe(t);
    let s = `<path class="rec-torre" d="M${TX} 194V24Q${TX} 10 ${TX + 16} 10H${TX + TA - 16}Q${TX + TA} 10 ${TX + TA} 24V194Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="2.5"/>`;
    for (let k = 50; k < 400; k += 50) { const izq = (k / 50) % 2; s += T.linea(TX + (izq ? 2 : 26), yDe(k), TX + (izq ? TA - 26 : TA - 2), yDe(k), { grosor: 1.5, opacidad: 0.45 }); }
    s += txt(4, 30, 'frío', { ancla: 'start' }) + txt(4, 152, 'crudo', { ancla: 'start', peso: 600 }) + txt(4, 196, 'caliente', { ancla: 'start' }) + T.flecha(8, 164, TX - 3, 164);
    (d.fracciones || []).forEach((x, i) => {
      const y1 = x.a === null ? 12 : yDe(x.a), y2 = x.b === null ? 194 : yDe(x.b), si = cubre(x, t), xb = TX + TA + 10 + (i % 2) * 14;
      s += `<rect class="rec-tramo${si ? ' rec-activo' : ''}" x="${xb}" y="${n(y1)}" width="9" height="${n(y2 - y1)}" rx="2" fill="${si ? 'var(--c-h)' : INK}" fill-opacity="${si ? 0.75 : 0.18}" stroke="currentColor" stroke-width="1.2"/>`;
      s += T.linea(xb + 10, (y1 + y2) / 2, TX + TA + 39, (y1 + y2) / 2, { grosor: 1, opacidad: 0.5, clase: 'rec-guia' });
      s += txt(TX + TA + 42, (y1 + y2) / 2 + 5, x.n, { ancla: 'start', peso: si ? 700 : 400, clase: si ? 'rec-recoge' : '' });
    });
    s += T.linea(TX, y, TX + TA, y, { color: 'h', grosor: 3.5, clase: 'rec-plato' });
    s += txt(TX + TA / 2, y < 60 ? y + 27 : y - 15, `${Math.round(t)} °C`, { color: 'h', peso: 700, clase: 'kit-num' });
    return T.svg(W, TH, s, { alt: alt(d) });
  }

  // ---------- Cadenas de carbonos ----------
  const cadena = (x, y, c, dx, o = {}) => { const h = dx * 0.32, p = Array.from({ length: c }, (_, i) => [x + i * dx, y + (i % 2 ? h : -h)]);
    return `<g class="rec-cadena${o.nuevo || ''}" data-c="${c}">${via(`M${p.map(q => `${n(q[0])} ${n(q[1])}`).join('L')}`, { g: o.g || 1.6 })}${o.doble ? via(`M${n(p[0][0] + 1)} ${n(p[0][1] + 4.5)}L${n(p[1][0] + 1)} ${n(p[1][1] + 4.5)}`, { g: 1.6 }) : ''}${p.map(q => bola(q[0], q[1], o.r || 1.9)).join('')}</g>`; };
  const ESTANTES = [['gases', 4], ['gasolina', 8], ['diésel', 14]];
  const EN_CRUDO = [[14, 40, 14], [68, 42, 4], [12, 62, 8], [46, 62, 8], [80, 62, 4], [22, 84, 14]];
  function moleculas(d, corte) {
    const P = d.partes || ['separa'], ve = k => corte >= k, nv = k => (corte === k && k > 0 ? ' kit-nuevo kit-aparece' : '');
    let s = '', y = 0;
    if (P.includes('separa')) {
      if (ve(1)) { s += txt(48, 16, 'crudo: mezcla', { peso: 700 }) + caja(4, 26, 92, 70, { f: 0.04 }); for (const [x, yy, c] of EN_CRUDO) s += cadena(x, yy, c, 3.5, { nuevo: nv(1) }); }
      if (ve(1)) s += via('M116 98V34Q116 24 126 24H128Q138 24 138 34V98Z', { relleno: 0.08 }) + txt(116, 114, 'torre') + T.flecha(97, 62, 115, 62);
      ESTANTES.forEach(([nom, c], i) => { const ys = 34 + 30 * i;
        if (ve(d.duda ? 1 : 2)) { s += T.linea(139, ys + 10, 314, ys + 10, { grosor: 1.5, opacidad: 0.5 }) + txt(146, ys + 4, nom, { ancla: 'start', peso: 600 });
          s += d.duda ? txt(268, ys + 4, '?', { peso: 700, clase: 'rec-duda' }) : cadena(222, ys, c, 3.1, { nuevo: nv(2) }) + cadena(271, ys, c, 3.1, { nuevo: nv(2) }); } });
      y = 122;
    }
    if (P.includes('craquea')) {
      if (P.includes('separa')) s += T.linea(4, y - 1, 316, y - 1, { grosor: 1, opacidad: 0.35 });
      if (ve(3)) s += cadena(12, y + 34, 10, 8, { r: 3.2, g: 2.2, nuevo: nv(3) }) + txt(48, y + 62, 'C₁₀H₂₂', { peso: 600 }) + T.flecha(98, y + 34, 192, y + 34) + txt(145, y + 24, 'catalizador') + txt(145, y + 54, 'y calor');
      if (ve(4)) s += cadena(204, y + 34, 8, 8, { r: 3.2, g: 2.2, nuevo: nv(4) }) + txt(232, y + 62, 'C₈H₁₈', { peso: 600 }) + cadena(292, y + 34, 2, 10, { r: 3.2, g: 2.2, doble: true, nuevo: nv(4) }) + txt(294, y + 62, 'C₂H₄', { peso: 600 }) + txt(274, y + 38, '+', { peso: 700 });
      y += 72;
    }
    return T.svg(W, y, s, { alt: alt(d) });
  }

  // ---------- Mezcla patrón: 20 círculos, cada uno el 5 % del volumen ----------
  const llenos = oct => Math.floor(oct / 5 + 1e-9);
  const patron = (x, y, oct, p = 21) => { let s = ''; for (let i = 0; i < 20; i++) s += bola(x + (i % 4) * p, y + Math.floor(i / 4) * p, 7.5, { hueco: i >= llenos(oct), clase: i < llenos(oct) ? 'rec-iso' : 'rec-hep' }); const k = Math.floor(oct / 5 + 1e-9), q = oct / 5 - k; if (q > 1e-6) { const a = 2 * Math.PI * q, cx = x + (k % 4) * p, cy = y + Math.floor(k / 4) * p; s += `<path class="rec-parte" data-q="${n(q)}" d="M${n(cx)} ${n(cy)}V${n(cy - 7.5)}A7.5 7.5 0 ${q > 0.5 ? 1 : 0} 1 ${n(cx + 7.5 * Math.sin(a))} ${n(cy - 7.5 * Math.cos(a))}Z" fill="currentColor"/>`; } return s; };
  const leyendaPatron = (x, y, x2 = x, y2 = y + 20) => bola(x, y - 5, 5.5) + txt(x + 11, y, 'isooctano', { ancla: 'start' }) + bola(x2, y2 - 5, 5.5, { hueco: true }) + txt(x2 + 11, y2, 'heptano', { ancla: 'start' });
  const surtidor = (x, y, num) => caja(x, y, 46, 74, { r: 6 }) + caja(x + 6, y + 8, 34, 24, { f: 0, r: 2 }) + txt(x + 23, y + 25, num, { peso: 700, clase: 'kit-num rec-oct' }) + via(`M${x + 46} ${y + 20}h8v34q0 6 -5 6`) + caja(x - 4, y + 74, 54, 5, { f: 0.5, r: 1 });
  // Cámara más chica cuanto más comprime el motor. Golpea si la gasolina tiene menos octanaje que el que pide.
  const CAMARA = { 85: 58, 90: 46, 95: 34 }, golpea = d => d.oct < d.pide;
  function motor(d) {
    const cx = 146, x = 108, w = 76, y0 = 30, h = CAMARA[d.pide] || 46, yp = y0 + h, g = golpea(d);
    let s = surtidor(10, 44, String(d.oct)) + txt(35, 142, 'gasolina') + T.flecha(68, 118, 103, 118);
    s += txt(cx, 14, d.nombre || 'motor', { peso: 700, min: 84, max: 208 });
    s += via(`M${x} 170V${y0}H${x + w}V170`, { g: 4 }) + via(`M${cx} ${y0 - 8}V${y0 + 8}`, { g: 5 });
    s += caja(x + 4, yp, w - 8, 32, { f: 0.3, clase: 'rec-piston' }) + txt(cx, yp + 21, 'pistón', { peso: 600 }) + via(`M${cx} ${yp + 32}V166`, { g: 6 });
    s += llama(cx, y0 + 10 + Math.min(20, h - 14), Math.min(20, h - 14));
    if (g) { for (const q of [x + 14, x + w - 14]) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = 9; s += `<line class="rec-golpe" x1="${n(q + 3 * Math.cos(a))}" y1="${n(yp - 12 + 3 * Math.sin(a))}" x2="${n(q + r * Math.cos(a))}" y2="${n(yp - 12 + r * Math.sin(a))}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`; } }
    s += txt(cx, 190, g ? 'golpea' : 'no golpea', { peso: 700, clase: 'rec-estado' });
    s += txt(262, 14, 'mezcla patrón', { peso: 700, min: 206 }) + patron(228, 36, d.oct) + leyendaPatron(222, 156, 222, 178);
    return T.svg(W, 196, s, { alt: alt(d) });
  }
  function patrones(d, corte) {
    const c = d.cols || [], an = W / Math.max(1, c.length); let s = '';
    c.forEach((q, i) => { if ((q.desde || 0) > corte) return; const x = an * i + an / 2, nv = (q.desde || 0) === corte && corte > 0 ? ' kit-nuevo kit-aparece' : '';
      s += `<g class="rec-col${nv}">${txt(x, 16, q.titulo, { peso: 700, min: an * i + 2, max: an * (i + 1) - 2 })}${caja(x - 46, 26, 92, 112, { f: 0.03 })}${patron(x - 31.5, 40, q.oct)}${q.rotulo ? txt(x, 156, q.rotulo, { min: an * i + 2, max: an * (i + 1) - 2 }) : ''}</g>`; });
    return T.svg(W, 184, s + leyendaPatron(70, 178, 178, 178), { alt: alt(d) });
  }

  // ---------- Íconos de la ruta (44 de alto, centrados en x, con la base en y) ----------
  const ICONO = {
    roca: (x, y) => via(`M${x - 26} ${y}L${x - 20} ${y - 18}L${x - 6} ${y - 26}L${x + 8} ${y - 20}L${x + 20} ${y - 24}L${x + 28} ${y}Z`, { relleno: 0.16 }) + [[-12, -9], [2, -14], [14, -8]].map(([a, b]) => bola(x + a, y + b, 2.6, { color: 'o' })).join(''),
    concentrado: (x, y) => via(`M${x - 26} ${y - 30}V${y}H${x + 26}V${y - 30}`, { g: 2.5 }) + via(`M${x - 24} ${y - 22}H${x + 24}`, { g: 1.5 }) + [[-15, -27], [-5, -29], [5, -27], [15, -29]].map(([a, b]) => bola(x + a, y + b, 5, { hueco: true }) + bola(x + a + 2, y + b - 3, 2, { color: 'o' })).join('') + via(`M${x} ${y - 42}V${y - 8}M${x - 8} ${y - 8}H${x + 8}`),
    horno: (x, y) => via(`M${x - 24} ${y}V${y - 26}L${x - 10} ${y - 38}H${x + 10}L${x + 24} ${y - 26}V${y}Z`, { relleno: 0.12, g: 2.5 }) + llama(x, y - 3, 22),
    celda: (x, y) => via(`M${x - 28} ${y - 26}V${y}H${x + 28}V${y - 26}`, { g: 2.5 }) + via(`M${x - 26} ${y - 18}H${x + 26}`, { g: 1.2 }) + caja(x - 18, y - 32, 7, 26, { f: 0.5, r: 1 }) + caja(x + 11, y - 32, 7, 26, { color: 'o', f: 0.6, r: 1 }) + via(`M${x - 14} ${y - 32}V${y - 40}H${x - 5}M${x + 14} ${y - 32}V${y - 40}H${x + 5}`),
    lingote: (x, y) => via(`M${x - 24} ${y}L${x - 16} ${y - 18}H${x + 16}L${x + 24} ${y}Z`, { relleno: 0.35, color: 'o', g: 2.5 }),
    coque: (x, y) => [[-14, -8, 9], [4, -9, 10], [18, -6, 7], [-4, -21, 8]].map(([a, b, r]) => bola(x + a, y + b, r)).join(''),
    altohorno: (x, y) => via(`M${x - 16} ${y}L${x - 22} ${y - 16}L${x - 10} ${y - 42}H${x + 10}L${x + 22} ${y - 16}L${x + 16} ${y}Z`, { relleno: 0.12, g: 2.5 }) + llama(x, y - 3, 18),
    torre: (x, y) => via(`M${x - 13} ${y}V${y - 34}Q${x - 13} ${y - 42} ${x - 5} ${y - 42}H${x + 5}Q${x + 13} ${y - 42} ${x + 13} ${y - 34}V${y}Z`, { relleno: 0.1, g: 2.5 }) + [10, 20, 30].map(k => T.linea(x - 11, y - k, x + 11, y - k, { grosor: 1.5, opacidad: 0.5 })).join(''),
    barril: (x, y) => caja(x - 15, y - 38, 30, 38, { r: 5, f: 0.4 }) + T.linea(x - 15, y - 26, x + 15, y - 26, { grosor: 1.5 }) + T.linea(x - 15, y - 12, x + 15, y - 12, { grosor: 1.5 }),
    planta: (x, y) => via(`M${x - 26} ${y}V${y - 24}L${x - 8} ${y - 34}V${y - 24}L${x + 10} ${y - 34}V${y}Z`, { relleno: 0.12, g: 2.5 }) + caja(x + 14, y - 42, 8, 42, { f: 0.3, r: 1 }),
    hierro: (x, y) => via(`M${x - 24} ${y}L${x - 16} ${y - 18}H${x + 16}L${x + 24} ${y}Z`, { relleno: 0.35, g: 2.5 }),
  };
  const FILA = 98;
  function filaSVG(celdas, y, corte) {
    const an = W / celdas.length; let s = '';
    celdas.forEach((q, i) => { if ((q.desde || 0) > corte) return; const x = an * i + an / 2, nv = (q.desde || 0) === corte && corte > 0 ? ' kit-nuevo kit-aparece' : '', lim = { min: an * i + 1, max: an * (i + 1) - 1 };
      s += `<g class="rec-celda${nv}">${i ? T.flecha(an * i - 10, y + 30, an * i + 10, y + 30) : ''}${(ICONO[q.icono] || ICONO.planta)(x, y + 50)}${txt(x, y + 70, q.a, Object.assign({ peso: 600 }, lim))}${q.b ? txt(x, y + 88, q.b, Object.assign({ color: q.color, peso: q.color ? 700 : 400 }, lim)) : ''}</g>`; });
    return s;
  }
  const ruta = (d, corte) => T.svg(W, FILA * d.filas.length, d.filas.map((f, i) => filaSVG(f, FILA * i, corte)).join(''), { alt: alt(d) });

  // ---------- Una franja con el objeto, y debajo la pieza que cuenta ----------
  const FRANJA = 66;
  const OBJETO = {
    hornilla: () => caja(10, 44, 84, 12, { f: 0.25 }) + via('M24 44L30 38H74L80 44', { g: 2.5 }) + [36, 52, 68].map(x => llama(x, 38, 20)).join('') + via('M94 50H112') + txt(106, 26, 'hornilla de gas natural', { ancla: 'start', peso: 600 }) + txt(118, 52, 'dentro de la llama:', { ancla: 'start' }),
    brasa: () => via('M12 34H92L80 56H24Z', { relleno: 0.2, g: 2.5 }) + [26, 44, 62, 78].map(x => bola(x, 30, 7.5)).join('') + llama(36, 24, 18) + llama(68, 24, 18) + txt(106, 26, 'brasero con carbón', { ancla: 'start', peso: 600 }) + txt(118, 52, 'dentro de la brasa:', { ancla: 'start' }),
    mena: () => ICONO.roca(46, 44) + txt(46, 61, 'mena', { peso: 600 }) + T.flecha(86, 28, 122, 28) + ICONO.planta(160, 44) + txt(160, 61, 'planta', { peso: 600 }) + T.flecha(198, 28, 234, 28) + ICONO.lingote(274, 44) + txt(274, 61, 'metal', { peso: 600 }),
  };
  function sobre(d, corte) {
    const P = Kit.piezas[d.base.pieza], base = P.dibujar(d.base.datos, { corte });
    const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(base), dentro = base.slice(base.indexOf('>') + 1, base.lastIndexOf('</svg>'));
    return T.svg(+w, +h + FRANJA, `<g class="rec-objeto">${OBJETO[d.objeto]()}</g><g transform="translate(0 ${FRANJA})">${dentro}</g>`, { alt: alt(d) });
  }

  function ficha(d) {
    const L = d.lineas || []; let s = caja(8, 4, 304, 34 + 28 * L.length, { f: 0.03 }) + txt(20, 24, d.titulo, { ancla: 'start', peso: 700 });
    L.forEach(([a, b], i) => { const y = 50 + 28 * i; s += T.linea(8, y - 16, 312, y - 16, { grosor: 1, opacidad: 0.4 }) + txt(20, y + 3, a, { ancla: 'start' }) + txt(300, y + 3, b, { ancla: 'end', peso: 700, clase: 'kit-num' }); });
    return T.svg(W, 44 + 28 * L.length, s, { alt: alt(d) });
  }
  function vela(d) {
    let s = caja(70, 118, 44, 56, { f: 0.08 }) + txt(92, 192, 'vela') + via('M92 118V106', { g: 3 });
    s += via('M92 114C66 104 78 62 92 22C106 62 118 104 92 114Z', { relleno: 0.08 }) + via('M92 112C80 108 80 92 92 80C104 92 104 108 92 112Z', { relleno: 0.4 });
    for (const [x, y] of [[92, 34], [89, 44], [95, 50], [90, 58], [97, 64], [87, 68]]) s += bola(x, y, 1.8, { clase: 'rec-hollin' });
    s += via('M104 48H150M104 100H150', { g: 1.5 }) + txt(154, 46, 'la punta:', { ancla: 'start', peso: 700 }) + txt(154, 64, 'hollín que brilla', { ancla: 'start' }) + txt(154, 98, 'la base,', { ancla: 'start', peso: 700 }) + txt(154, 116, 'junto a la mecha', { ancla: 'start' });
    return T.svg(W, 200, s, { alt: alt(d) });
  }
  const cubo = (x, y, l, o) => { const p = l * 0.35; return via(`M${n(x)} ${n(y)}h${n(l)}v${n(-l)}h${n(-l)}Z`, Object.assign({ relleno: 0.18 }, o)) + via(`M${n(x)} ${n(y - l)}l${n(p)} ${n(-p)}h${n(l)}l${n(-p)} ${n(p)}M${n(x + l)} ${n(y)}l${n(p)} ${n(-p)}v${n(-l)}`, o); };
  function tonelada(d) {
    const L = 100, l = L * d.lado;
    return T.svg(W, 172, `<g class="rec-roca" data-l="${n(L)}">${cubo(24, 146, L)}</g>${txt(74, 166, '1000 kg de mena', { peso: 600 })}${T.flecha(172, 100, 216, 100)}<g class="rec-metal" data-l="${n(l)}">${cubo(258, 146, l, { color: 'o', g: 1.5 })}</g>${txt(264, 166, d.metal, { peso: 600, min: 196 })}`, { alt: alt(d) });
  }

  function alt(d) {
    if (d.alt) return d.alt;
    if (d.modo === 'torre') { const l = (d.fracciones || []).filter(x => cubre(x, d.T)).map(x => x.n); return `Torre de destilación, más fría arriba y más caliente abajo. En el plato a ${Math.round(d.T)} °C se recoge: ${l.join(' y ') || 'nada'}.`; }
    if (d.modo === 'moleculas') return `Cadenas de carbonos en la torre${(d.partes || []).includes('craquea') ? ' y en el craqueo' : ''}; cada punto es un carbono. Modelo sin hidrógenos.`;
    if (d.modo === 'motor') return `Gasolina de ${d.oct} octanos en ${d.nombre || 'un motor'}: ${golpea(d) ? 'golpea' : 'no golpea'}. Su mezcla patrón tiene ${d.oct} % de isooctano y ${100 - d.oct} % de heptano.`;
    if (d.modo === 'patrones') return `Mezclas patrón de 20 círculos: ${d.cols.map(c => `${c.titulo}, ${c.oct} % de isooctano y ${100 - c.oct} % de heptano`).join('; ')}.`;
    if (d.modo === 'sobre') { const P = Kit.piezas[d.base.pieza]; return `${{ hornilla: 'Hornilla de gas natural', brasa: 'Brasero con carbón', mena: 'De la mena al metal' }[d.objeto]}. ${P.alt ? P.alt(d.base.datos) : ''}`; }
    if (d.modo === 'ruta') return `Ruta: ${d.filas.map(f => f.map(q => `${q.a}${q.b ? ` (${q.b})` : ''}`).join(', luego ')).join('. ')}.`;
    if (d.modo === 'ficha') return `${d.titulo}: ${d.lineas.map(l => l.join(' ')).join('; ')}.`;
    if (d.modo === 'vela') return 'Una vela encendida: abajo, la base de la llama, junto a la mecha; arriba, la punta, con hollín que brilla.';
    return `Un cubo grande de 1000 kg de mena y, a la misma escala, el cubo pequeño de ${d.metal} que sale de él.`;
  }
  function dibujar(d, estado = {}) {
    const corte = Math.max(0, estado.corte || 0);
    return { torre, motor, ficha, vela, tonelada }[d.modo] ? { torre, motor, ficha, vela, tonelada }[d.modo](d) : { moleculas, patrones, sobre, ruta }[d.modo](d, corte);
  }
  return { id: 'quim-recursos', dibujar, alt, yDe, tDe, torreX: TX + TA / 2, cubre, golpea, llenos, FRANJA, EN_CRUDO, ESTANTES };
});
