/*
 * Pieza «alg-reales» (22 dic 2026, Etapa 18): los objetos de la unidad «Números reales e intervalos»
 * (contenido/teoria/algebra/numeros-reales.js; docs/etapa18/propuesta-algebra.md). Dibujo de prueba (data-prueba): Gerson
 * decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: un número real es una medida o una lectura, y un tramo de la recta es lo que admite un letrero,
 * una ficha o una balanza: todos los valores entre dos extremos, no solo los enteros.
 *
 * Objetos (datos.objeto):
 *   'termometros' dos termómetros de pared con su escala de −10 °C a 10 °C y el líquido hasta su lectura.
 *                 datos = { objeto: 'termometros', t1: −8, t2: −3, n1: 'Madrugada 1', n2: 'Madrugada 2' }.
 *   'ficha'       la ficha de un taller clavada en la pared, con sus líneas de texto, y una regla de 0 a 20 cm abajo.
 *                 datos = { objeto: 'ficha', titulo: 'TALLER', lineas: ['Cintas: desde 12 cm', 'hasta 16 cm'], tramo: [12, 16] }.
 *                 tramo (opcional, en cm de 0 a 20): una cinta naranja apoyada en la regla, con sus dos medidas arriba.
 *   'letreros'    uno o dos letreros colgados de una barra, con su título y sus líneas (con dos, el primero lleva borde
 *                 naranja y el segundo turquesa: son A y B). datos = { objeto: 'letreros', carteles: [{ titulo, lineas }] }.
 *   'balanza'     la balanza del mercado con una bolsa de papas en el plato, su pantalla y un cartel de precio.
 *                 datos = { objeto: 'balanza', pantalla: '2,4 kg', precio: 'Papa: S/ 3 el kilo' }.
 *   'cinta'       una cinta métrica de 0 a 100 cm con una tela encima que no llega al 100 (una raya punteada en el 100).
 *                 datos = { objeto: 'cinta', rotulo: 'Tela: menos de 1 m' }.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 214. Colores: tinta (currentColor),
 * var(--c-o) y var(--c-i). Nunca carmín ni verde. geometria(datos) da las cajas de los textos para la prueba numérica de
 * encuadre.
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
  const W = 320, H = 214, M = 4, TAM = 13;
  const n2 = T.n;
  function ponTexto(textos, x, y, txt, o = {}) {
    const tam = o.tam || TAM, peso = o.peso || 400, w = T.ancho(txt, tam, peso);
    const ancla = o.ancla || 'start', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt, x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: o.color || null });
  }
  const texto = t => `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}"${t.peso !== 400 ? ` font-weight="${t.peso}"` : ''}${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${T.esc(t.txt)}</text>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${o.rx === undefined ? 3 : o.rx}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 1.6}"/>`;
  const linea = (x1, y1, x2, y2, o = {}) => `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${T.color(o.color)}" stroke-width="${o.grosor || 1.4}"${o.discontinua ? ' stroke-dasharray="4 3"' : ''}/>`;
  const num = (v, lo, hi, def) => (v !== undefined && v !== null && Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : def);
  const fmt = v => Kit.formatear(v, 1);

  // ---------- Dos termómetros de pared ----------
  // Escala de −10 °C (y = 176) a 10 °C (y = 56): 6 px por grado. El líquido sube del bulbo hasta la lectura.
  const Y_T = t => 116 - t * 6;
  const XT = [92, 228];
  function geoTermometros(d) {
    const textos = [], ts = [num(d.t1, -10, 10, -8), num(d.t2, -10, 10, -3)], ns = [d.n1 || 'Madrugada 1', d.n2 || 'Madrugada 2'];
    XT.forEach((x, k) => {
      ponTexto(textos, x, 20, String(ns[k]), { ancla: 'middle', tam: 12, peso: 700 });
      for (const t of [10, 0, -10]) ponTexto(textos, x - 14, Y_T(t) + 4, `${fmt(t)} °C`, { ancla: 'end', tam: 10 });
      ponTexto(textos, x + 16, Y_T(ts[k]) + 5, `${fmt(ts[k])} °C`, { tam: 13, peso: 700, color: k ? 'i' : 'o' });
    });
    return { tipo: 'termometros', d, ts, textos };
  }
  function dibTermometros(g) {
    let s = '';
    XT.forEach((x, k) => {
      const c = k ? 'i' : 'o';
      s += rect(x - 52, 30, 120, 180, { rx: 8, grosor: 1.2, relleno: 0.04 });              // la tablilla de la pared
      s += rect(x - 5, 48, 10, 144, { rx: 5, grosor: 1.6 });                               // el tubo
      s += `<circle cx="${x}" cy="199" r="8" fill="${T.color(c)}" stroke="currentColor" stroke-width="1.6"/>`;
      s += `<rect x="${n2(x - 2.5)}" y="${n2(Y_T(g.ts[k]))}" width="5" height="${n2(193 - Y_T(g.ts[k]))}" fill="${T.color(c)}"/>`;
      for (let t = -10; t <= 10; t += 2) s += linea(x - (t % 10 === 0 ? 11 : 9), Y_T(t), x - 5, Y_T(t), { grosor: t % 10 === 0 ? 1.4 : 1 });
      s += linea(x + 5, Y_T(g.ts[k]), x + 13, Y_T(g.ts[k]), { color: c, grosor: 2 });
    });
    return s;
  }

  // ---------- La ficha del taller, con una regla abajo ----------
  const X_R = c => 26 + c * 13.4;
  function geoFicha(d) {
    const textos = [], lineas = (Array.isArray(d.lineas) ? d.lineas : ['Cintas: desde 12 cm', 'hasta 16 cm']).slice(0, 3);
    ponTexto(textos, 160, 46, String(d.titulo || 'TALLER'), { ancla: 'middle', peso: 700 });
    lineas.forEach((l, k) => ponTexto(textos, 160, 76 + k * 20, String(l), { ancla: 'middle', tam: 13 }));
    for (let c = 0; c <= 20; c += 5) ponTexto(textos, X_R(c), 200, c === 20 ? '20 cm' : String(c), { ancla: 'middle', tam: 10 });
    // El tramo marcado (pasada final del 23 dic: el lector no veía en la regla de dónde a dónde iba la cinta).
    const tr = Array.isArray(d.tramo) && d.tramo.length === 2 ? [num(d.tramo[0], 0, 20, 12), num(d.tramo[1], 0, 20, 16)].sort((p, q) => p - q) : null;
    if (tr) tr.forEach(c => ponTexto(textos, X_R(c), 148, fmt(c), { ancla: 'middle', tam: 11, peso: 700, color: 'o' }));
    return { tipo: 'ficha', d, lineas, textos, tramo: tr };
  }
  function dibFicha(g) {
    let s = rect(60, 22, 200, 116, { rx: 3, grosor: 1.6, relleno: 0.05 });                 // la ficha
    s += `<circle cx="160" cy="29" r="3" fill="currentColor"/>`;                            // el chinche
    s += linea(80, 56, 240, 56, { grosor: 1 });
    s += rect(14, 152, 292, 34, { rx: 2, grosor: 1.6, relleno: 0.08 });                    // la regla
    for (let c = 0; c <= 20; c++) s += linea(X_R(c), 152, X_R(c), 152 + (c % 5 === 0 ? 14 : 8), { grosor: 1 });
    if (g && g.tramo) s += rect(X_R(g.tramo[0]), 170, X_R(g.tramo[1]) - X_R(g.tramo[0]), 10, { rx: 1, grosor: 1.6, relleno: 0.45, color: 'o' });   // la cinta
    return s;
  }

  // ---------- Uno o dos letreros colgados ----------
  function geoLetreros(d) {
    const def = [{ titulo: 'DIBUJO', lineas: ['De 12 a 16 años'] }, { titulo: 'AJEDREZ', lineas: ['De 14 a 18 años'] }];
    const textos = [], cs = (Array.isArray(d.carteles) && d.carteles.length ? d.carteles : def).slice(0, 2);
    const ancho = cs.length === 1 ? 220 : 146, xs = cs.length === 1 ? [160] : [84, 236];
    cs.forEach((c, k) => {
      ponTexto(textos, xs[k], 94, String(c.titulo || ''), { ancla: 'middle', peso: 700, color: cs.length === 2 ? (k ? 'i' : 'o') : null });
      (c.lineas || []).slice(0, 3).forEach((l, j) => ponTexto(textos, xs[k], 122 + j * 22, String(l), { ancla: 'middle', tam: 12 }));
    });
    return { tipo: 'letreros', d, cs, xs, ancho, textos };
  }
  function dibLetreros(g) {
    let s = linea(8, 22, 312, 22, { grosor: 2.4 });                                        // la barra de la que cuelgan
    g.cs.forEach((c, k) => {
      const x = g.xs[k], col = g.cs.length === 2 ? (k ? 'i' : 'o') : null;
      s += linea(x - g.ancho / 2 + 18, 22, x - g.ancho / 2 + 18, 66, { grosor: 1.2 }) + linea(x + g.ancho / 2 - 18, 22, x + g.ancho / 2 - 18, 66, { grosor: 1.2 });
      s += rect(x - g.ancho / 2, 66, g.ancho, 124, { rx: 6, grosor: 2.2, color: col, relleno: 0.05 });
    });
    return s;
  }

  // ---------- La balanza del mercado ----------
  function geoBalanza(d) {
    const textos = [], precio = String(d.precio || 'Papa: S/ 3 el kilo'), [prod, ...resto] = precio.split(': ');
    ponTexto(textos, 120, 170, String(d.pantalla || '2,4 kg'), { ancla: 'middle', tam: 16, peso: 700 });
    ponTexto(textos, 262, 58, resto.length ? `${prod}:` : prod, { ancla: 'middle', tam: 12, peso: 700 });
    if (resto.length) ponTexto(textos, 262, 78, resto.join(': '), { ancla: 'middle', tam: 12 });
    return { tipo: 'balanza', d, precio, textos };
  }
  function dibBalanza() {
    let s = rect(40, 130, 160, 70, { rx: 8, grosor: 2, relleno: 0.06 });                   // el cuerpo
    s += rect(78, 152, 84, 26, { rx: 3, grosor: 1.4 });                                     // la pantalla
    s += `<path d="M30 118H210" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;   // el plato
    s += linea(120, 118, 120, 130, { grosor: 3 });
    // La bolsa con papas, encima del plato.
    s += `<path d="M76 116C72 80 82 52 104 46L136 46C158 52 168 80 164 116Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="1.8"/>`;
    s += `<path d="M104 46L98 34M136 46L142 34" stroke="currentColor" stroke-width="1.6" fill="none"/>`;
    for (const [x, y] of [[104, 96], [128, 88], [146, 102], [116, 72], [138, 68]]) s += `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="none" stroke="currentColor" stroke-width="1.2"/>`;
    s += rect(216, 38, 92, 54, { rx: 4, grosor: 1.6, relleno: 0.05 });                     // el cartel de precio
    s += linea(262, 92, 262, 200, { grosor: 1.6 });
    return s;
  }

  // ---------- La cinta métrica con una tela ----------
  const X_CM = c => 24 + c * 2.72;     // 0 cm en 24; 100 cm en 296
  function geoCinta(d) {
    const textos = [];
    for (let c = 0; c <= 100; c += 20) ponTexto(textos, X_CM(c), 166, String(c), { ancla: 'middle', tam: 11 });
    ponTexto(textos, 160, 190, 'centímetros', { ancla: 'middle', tam: 11 });
    ponTexto(textos, 140, 58, String(d.rotulo || 'Tela: menos de 1 m'), { ancla: 'middle', tam: 13, peso: 700, color: 'o' });
    return { tipo: 'cinta', d, textos };
  }
  function dibCinta() {
    let s = rect(14, 120, 292, 30, { rx: 3, grosor: 1.6, relleno: 0.12 });                 // la cinta
    for (let c = 0; c <= 100; c += 2) s += linea(X_CM(c), 120, X_CM(c), 120 + (c % 10 === 0 ? 14 : 7), { grosor: c % 10 === 0 ? 1.2 : 0.8 });
    // La tela, desde 0 hasta muy cerca de 100: su punta no llega a la raya punteada del 100.
    s += `<path d="M${n2(X_CM(0))} 76H${n2(X_CM(95))}L${n2(X_CM(98))} 94L${n2(X_CM(95))} 112H${n2(X_CM(0))}Z" fill="${T.color('o')}" fill-opacity="0.16" stroke="${T.color('o')}" stroke-width="1.8"/>`;
    s += linea(X_CM(100), 68, X_CM(100), 118, { discontinua: true, grosor: 1.4 });
    return s;
  }

  const OBJETOS = {
    termometros: [geoTermometros, dibTermometros, g => `Dos termómetros de pared con escala de −10 °C a 10 °C: uno marca ${fmt(g.ts[0])} °C y el otro, ${fmt(g.ts[1])} °C.`],
    ficha: [geoFicha, dibFicha, g => `Ficha de un taller clavada en la pared: ${g.lineas.join(' ')}; abajo, una regla de 0 a 20 cm${g.tramo ? `, con una cinta de ${fmt(g.tramo[0])} cm a ${fmt(g.tramo[1])} cm` : ''}.`],
    letreros: [geoLetreros, dibLetreros, g => `Letreros colgados: ${g.cs.map(c => `${c.titulo}, ${(c.lineas || []).join(' ')}`).join('; ')}.`],
    balanza: [geoBalanza, dibBalanza, g => `Balanza del mercado con una bolsa de papas en el plato; la pantalla marca ${g.d.pantalla || '2,4 kg'} y el cartel dice ${g.precio}.`],
    cinta: [geoCinta, dibCinta, () => 'Cinta métrica de 0 a 100 cm con una tela encima que empieza en 0 y no llega al 100.'],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'termometros'];
  function geometria(datos) { return de(datos)[0](datos || {}); }
  function dibujar(datos) {
    const g = geometria(datos);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${de(datos)[1](g)}${g.textos.map(texto).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos) {
    return geometria(datos).textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-reales', dibujar, alt, geometria, cabe, constantes: { W, H, M } };
});
