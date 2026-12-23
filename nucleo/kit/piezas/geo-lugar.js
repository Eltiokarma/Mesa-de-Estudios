/*
 * Pieza «geo-lugar» (23 dic 2026, tanda B2): los objetos de la unidad «Geometría analítica»
 * (contenido/teoria/geometria/geometria-analitica.js; docs/tanda-b2/propuesta-geometria.md). Dibujo de prueba (data-prueba):
 * Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada curva o distancia de la unidad está en un objeto que se ve.
 *
 * Objetos (datos.objeto):
 *   'lancha'   el muelle A, la isla B y el camino recto de la lancha.
 *   'rampa'    una rampa que sube 1 m en 12 m, con su proporción real, y una silla de ruedas.
 *   'tuberia'  una casa, una tubería recta e inclinada y tres mangueras posibles (la perpendicular no se destaca).
 *   'cabra'    la estaca C, la soga r y la circunferencia que recorre la cabra (vista desde arriba).
 *   'antena'   el corte de un plato: parábola fiel, señales paralelas al eje que rebotan en el foco F.
 *   'jardin'   dos estacas F₁ y F₂, la cuerda tensa y la elipse que traza el palo (elipse fiel a la cuerda).
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 190. Colores: tinta (currentColor), naranja (lo
 * ancho, los focos), turquesa (lo alto) y violeta (las distancias). geometria(datos) da las cajas de los textos y las medidas
 * que comprueba geo-lugar.test.js.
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
  const W = 320, H = 190;
  const n2 = T.n;
  const linea = (d, o = {}) => `<path d="${d}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 2}" stroke-linecap="round" stroke-linejoin="round"${o.disc ? ' stroke-dasharray="6 5"' : ''}${o.opacidad ? ` stroke-opacity="${o.opacidad}"` : ''}/>`;
  const circulo = (x, y, r, o = {}) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${o.lleno ? T.color(o.color) : o.hueco ? 'none' : 'var(--card)'}" stroke="${T.color(o.color)}" stroke-width="${o.grosor || 2}"${o.disc ? ' stroke-dasharray="6 5"' : ''}/>`;
  const de = (...ps) => 'M' + ps.map(p => `${n2(p[0])} ${n2(p[1])}`).join('L');
  function pon(textos, x, y, txt, o = {}) {
    const tam = o.tam || 15, peso = o.peso || 700, w = T.ancho(String(txt), tam, peso), ancla = o.ancla || 'middle', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt: String(txt), x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: o.color || null });
  }
  const texto = t => `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}" font-weight="${t.peso}"${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''}>${t.txt}</text>`;
  // Punta de flecha en q, que viene de p.
  const punta = (p, q, o = {}) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), k = 7; return linea(de([q[0] - k * Math.cos(a - 0.45), q[1] - k * Math.sin(a - 0.45)], q, [q[0] - k * Math.cos(a + 0.45), q[1] - k * Math.sin(a + 0.45)]), o); };

  function gLancha() {
    const A = [58, 148], B = [252, 48], m = [155, 98], textos = [];
    pon(textos, 34, 178, 'muelle A', { ancla: 'start', tam: 14 }); pon(textos, 300, 22, 'isla B', { ancla: 'end', tam: 14 });
    let s = '';
    for (const [x, y] of [[96, 34], [40, 78], [150, 158], [226, 128], [262, 164], [130, 56]]) s += linea(`M${x} ${y}q5 -5 10 0t10 0 10 0`, { opacidad: 0.35, grosor: 1.6 });
    s += linea(de(A, B), { disc: true, color: 'f', grosor: 2.5 });
    s += linea(`M12 152H${A[0]}M20 152v10M34 152v10M48 152v10`, { grosor: 3 });
    s += linea('M222 52q10 -24 28 -20q8 -8 20 0q22 0 26 20q-36 12 -74 0z', { relleno: 0.14 }) + linea('M262 34v-1', {});
    s += circulo(A[0], A[1], 4, { lleno: true }) + circulo(B[0], B[1], 4, { lleno: true });
    // La lancha, orientada por el camino.
    s += `<g transform="translate(${m[0]} ${m[1]}) rotate(${n2(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI)})">${linea('M-22 -4H24L14 9H-16z', { relleno: 0.2, grosor: 2.2 })}${linea('M-8 -4V-15H6L10 -4', { grosor: 2.2 })}</g>`;
    return { textos, s, recta: [A, m, B], alt: 'Una lancha va en línea recta del muelle A a la isla B' };
  }
  function gRampa() {
    const x0 = 40, x1 = 280, y0 = 140, y1 = y0 - (x1 - x0) / 12, textos = [], y = x => y0 + (y1 - y0) * (x - x0) / (x1 - x0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    pon(textos, 160, 170, '12 m', { color: 'o' }); pon(textos, 286, y0 - 6, '1 m', { color: 'i', ancla: 'start', tam: 14 });
    let s = linea(de([12, y0], [x0, y0], [x1, y1], [x1, y0], [x0, y0]), { relleno: 0.12, grosor: 2.5 }) + linea(de([x1, y1], [308, y1]), { grosor: 2.5 });
    s += linea(`M${x0} 152v8M${x1} 152v8M${x0} 156H${x1}`, { color: 'o' }) + linea(de([x1, y1], [x1, y0]), { color: 'i', grosor: 3 });
    // Silla de ruedas: rueda grande apoyada en la rampa.
    s += `<g transform="translate(150 ${n2(y(150))}) rotate(${n2(a)})">${circulo(0, -20, 19, { hueco: true, grosor: 2.5 })}${circulo(0, -20, 2.5, { lleno: true })}${circulo(31, -6, 5, { hueco: true })}${linea('M-13 -58V-32H18L26 -10H37', { grosor: 3 })}${linea('M-13 -54l-9 -3')}${circulo(-3, -77, 8)}${linea('M-4 -67L-5 -38H14L22 -16', { grosor: 5, opacidad: 0.55 })}${linea('M-4 -60L10 -44', { grosor: 3.5, opacidad: 0.55 })}</g>`;
    return { textos, s, avance: x1 - x0, subida: y0 - y1, alt: 'Una persona en silla de ruedas en una rampa que avanza 12 m y sube 1 m' };
  }
  function gTuberia() {
    const a = [14, 168], b = [306, 95], P = [110, 62], textos = [], q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n = [-(b[1] - a[1]), b[0] - a[0]], L = Math.hypot(...n), u = n.map(v => v / L * 5), ts = [0.2, 0.43, 0.76];
    pon(textos, 262, 146, 'tubería', { tam: 14 });
    let s = [-1, 1].map(k => linea(de([a[0] + k * u[0], a[1] + k * u[1]], [b[0] + k * u[0], b[1] + k * u[1]]), { grosor: 2.5 })).join('');
    for (const t of ts) s += linea(de(P, q(t)), { disc: true, color: 'f', grosor: 2 });
    s += circulo(P[0], P[1], 4, { lleno: true }) + linea('M88 58V30H132V58z', { relleno: 0.1, grosor: 2.5 }) + linea('M80 32L110 8L140 32', { grosor: 3 }) + linea('M104 58V42H116V58');
    return { textos, s, P, mangueras: ts.map(q), tubo: [a, b], alt: 'Una casa y una tubería recta en la calle, con tres caminos rectos posibles entre las dos' };
  }
  function gCabra() {
    const C = [150, 98], r = 74, g = -28 * Math.PI / 180, Q = [C[0] + r * Math.cos(g), C[1] + r * Math.sin(g)], textos = [];
    pon(textos, C[0] - 12, C[1] + 6, 'C', { ancla: 'end' }); pon(textos, (C[0] + Q[0]) / 2 - 4, (C[1] + Q[1]) / 2 - 8, 'r', { color: 'f' });
    let s = circulo(C[0], C[1], r, { hueco: true, disc: true, grosor: 2.5 });
    for (const [x, y] of [[112, 60], [172, 142], [110, 128], [186, 106], [40, 40], [276, 150], [38, 150], [150, 48]]) s += linea(`M${x} ${y}l-3 -8M${x} ${y}v-10M${x} ${y}l3 -8`, { opacidad: 0.4, grosor: 1.5 });
    s += linea(de(C, Q), { color: 'f', grosor: 2.5 }) + circulo(C[0], C[1], 5, { lleno: true });
    const [x, y] = Q;   // la cabra, con el cuello en la punta de la soga
    s += linea(`M${n2(x)} ${n2(y)}l12 -2h24q8 1 8 10v16M${n2(x + 12)} ${n2(y - 2)}q-2 12 3 16v14M${n2(x + 15)} ${n2(y + 14)}h22l7 -4M${n2(x + 37)} ${n2(y + 14)}v14M${n2(x + 44)} ${n2(y + 6)}l5 -5`, { grosor: 2.5 })
      + linea(`M${n2(x + 8)} ${n2(y - 2)}l-4 -12l-12 2l-3 5l8 5l11 0M${n2(x + 3)} ${n2(y - 14)}q2 -10 10 -11M${n2(x - 1)} ${n2(y - 13)}q0 -9 6 -12`, { grosor: 2.2 }) + linea(`M${n2(x - 6)} ${n2(y - 4)}l-1 6`, { grosor: 1.8 });
    return { textos, s, C, r, Q, alt: 'Una cabra atada con una soga r a la estaca C; al caminar con la soga estirada recorre una circunferencia' };
  }
  function gAntena() {
    const V = [160, 160], p = 62, yP = x => V[1] - (x - V[0]) ** 2 / (4 * p), F = [V[0], V[1] - p], textos = [], rayos = [70, 115, 205, 250];
    pon(textos, F[0] + 13, F[1] - 8, 'F', { color: 'o', ancla: 'start' });
    let s = linea('M' + Array.from({ length: 41 }, (_, i) => { const x = 48 + 224 * i / 40; return `${n2(x)} ${n2(yP(x))}`; }).join('L'), { grosor: 4 });
    for (const x of rayos) { const q = [x, yP(x)], m = [x + (F[0] - x) * 0.55, q[1] + (F[1] - q[1]) * 0.55]; s += linea(de([x, 14], q)) + punta([x, 14], [x, 58]) + linea(de(q, F), { color: 'f' }) + punta(q, m, { color: 'f' }); }
    s += linea(`M${V[0] - 20} 182H${V[0] + 20}M${V[0]} ${V[1]}V182`, { grosor: 3 }) + circulo(F[0], F[1], 6, { lleno: true, color: 'o' });
    return { textos, s, V, F, p, rebotes: rayos.map(x => [x, yP(x)]), alt: 'El corte de un plato de antena: las señales bajan paralelas, rebotan en el plato y se juntan en el foco F' };
  }
  function gJardin() {
    const O = [160, 100], a = 125, bb = 84, cc = Math.sqrt(a * a - bb * bb), F1 = [O[0] - cc, O[1]], F2 = [O[0] + cc, O[1]], g = -52 * Math.PI / 180, P = [O[0] + a * Math.cos(g), O[1] + bb * Math.sin(g)], textos = [];
    pon(textos, F1[0], F1[1] + 24, 'F₁', { color: 'o' }); pon(textos, F2[0], F2[1] + 24, 'F₂', { color: 'o' }); pon(textos, P[0] + 14, P[1] - 4, 'P', { ancla: 'start' });
    let s = `<ellipse cx="${O[0]}" cy="${O[1]}" rx="${a}" ry="${n2(bb)}" fill="none" stroke="${T.color(null)}" stroke-width="2.5" stroke-dasharray="6 5"/>`;
    s += linea(de(F1, P, F2), { color: 'f', grosor: 2.5 });
    for (const F of [F1, F2]) s += circulo(F[0], F[1], 6, { lleno: true, color: 'o' });
    s += circulo(P[0], P[1], 6, { lleno: true });
    for (const [x, y] of [[150, 128], [108, 124], [222, 122], [130, 152], [190, 150]]) s += circulo(x, y, 3, { grosor: 1.5 }) + linea(`M${x} ${y + 3}v7`, { grosor: 1.5, opacidad: 0.6 });
    return { textos, s, a, F1, F2, P, alt: 'Dos estacas F₁ y F₂ con una cuerda atada; el palo P la mantiene tensa y traza una elipse' };
  }
  const OBJETOS = { lancha: gLancha, rampa: gRampa, tuberia: gTuberia, cabra: gCabra, antena: gAntena, jardin: gJardin };
  const geometria = d => { const g = OBJETOS[(d && d.objeto)] || OBJETOS.lancha; return Object.assign({ W, H }, g(d || {})); };
  const M = 4;
  const cabe = d => geometria(d).textos.every(t => t.x0 >= M && t.x1 <= W - M && t.y0 >= M && t.y1 <= H - M);
  function dibujar(d) {
    const g = geometria(d);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${(d || {}).objeto || 'lancha'}" data-prueba="si">${g.s}${g.textos.map(texto).join('')}</g>`, { alt: g.alt });
  }
  return { id: 'geo-lugar', dibujar, geometria, cabe, alt: d => geometria(d).alt, constantes: { OBJETOS: Object.keys(OBJETOS), W, H } };
});
