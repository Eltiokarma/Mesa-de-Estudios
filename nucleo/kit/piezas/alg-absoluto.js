/*
 * Pieza «alg-absoluto» (3 dic 2026, Etapa 12): los objetos de la unidad «Valor absoluto y ecuaciones con radicales»
 * (contenido/teoria/algebra/valor-absoluto-y-radicales.js; docs/etapa12/propuesta-algebra.md §2). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: el valor absoluto es una distancia y la raíz cuadrada es un lado, en objetos que se ven: un
 * termómetro con temperaturas bajo cero, un micro a cierta distancia del paradero, una balanza que acepta un margen, una
 * loseta y un terreno cuadrados, y las dos sombras iguales de la varilla de Vitruvio.
 *
 * Objetos (datos.objeto):
 *   'termometro' un termómetro de pared, de −10 a 20 °C, con el 0 marcado y una o dos lecturas a la izquierda.
 *                datos = { objeto: 'termometro', lecturas: [{ t: −7, rotulo: '5 a. m.' }] } (hasta 2; t entero de −10 a 20).
 *   'paradero'   una avenida recta con un paradero y dos micros posibles, uno antes y otro después, a la misma
 *                distancia (cotas turquesa: la distancia k). datos = { objeto: 'paradero', distancia: '300 m' }.
 *   'balanza'    una balanza de mostrador con una bolsa de azúcar, su pantalla y el aviso de lo que se acepta.
 *                datos = { objeto: 'balanza', lectura: '1004 g', aviso: 'Se acepta a menos de 10 g de 1000 g' }.
 *   'loseta'     tres losetas cuadradas iguales en el piso, con su junta; la del medio con su área adentro y su lado abajo.
 *                datos = { objeto: 'loseta', area: '2025 cm²', lado: '45 cm' } (lado '?' si se pide).
 *   'terreno'    un terreno cuadrado con estacas y cerco, junto a una casita; el área adentro y el lado abajo.
 *                datos = { objeto: 'terreno', area: '400 m²', lado: '20 m' } (lado '?' si se pide).
 *   'sombras'    vista desde arriba de la varilla de Vitruvio: la circunferencia, la sombra de la mañana y la de la tarde
 *                que la tocan, y el norte justo en medio. datos = { objeto: 'sombras', manana: '10 a. m.', tarde: '2 p. m.' }.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 214. Colores: tinta (currentColor) y
 * var(--c-i) (la distancia k del paradero). Nunca carmín ni verde. geometria(datos) da las cajas de los textos para la
 * prueba numérica de encuadre.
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
  const rect = (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${o.rx === undefined ? 3 : o.rx}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 1.6}"${o.discontinua ? ' stroke-dasharray="4 3"' : ''}/>`;
  const fmt = t => (t < 0 ? `−${Math.abs(t)}` : String(t));

  // ---------- Termómetro ----------
  const T_MIN = -10, T_MAX = 20, Y_ALTO = 30, Y_BAJO = 166;
  const yT = t => Y_BAJO - (t - T_MIN) * (Y_BAJO - Y_ALTO) / (T_MAX - T_MIN);
  const XT = 150;   // eje del tubo
  function geoTermometro(d) {
    const textos = [];
    const lecturas = (Array.isArray(d.lecturas) && d.lecturas.length ? d.lecturas : [{ t: -7, rotulo: '' }]).slice(0, 2)
      .map(l => ({ t: Math.max(T_MIN, Math.min(T_MAX, Math.round(+l.t || 0))), rotulo: String(l.rotulo || '') }));
    for (const t of [20, 10, 0, -10]) ponTexto(textos, XT + 22, yT(t) + 4, `${fmt(t)} °C`, { tam: 12, peso: t === 0 ? 700 : 400 });
    lecturas.forEach(l => ponTexto(textos, XT - 22, yT(l.t) + 4, `${l.rotulo ? l.rotulo + ': ' : ''}${fmt(l.t)} °C`, { ancla: 'end', peso: 700 }));
    return { tipo: 'termometro', d, lecturas, textos };
  }
  function dibTermometro(g) {
    let s = rect(XT - 14, 14, 34, 196, { rx: 10, relleno: 0.04, grosor: 1.4 });                   // la tablilla de pared
    s += `<path d="M${XT - 6} ${Y_ALTO - 8}a6 6 0 0 1 12 0V${Y_BAJO + 12}h-12z" fill="none" stroke="currentColor" stroke-width="1.6"/>`;  // el tubo
    s += `<circle cx="${XT}" cy="${Y_BAJO + 22}" r="11" fill="currentColor" fill-opacity="0.55" stroke="currentColor" stroke-width="1.6"/>`;   // el bulbo
    const tope = Math.max(...g.lecturas.map(l => l.t));
    s += `<rect x="${XT - 3}" y="${n2(yT(tope))}" width="6" height="${n2(Y_BAJO + 14 - yT(tope))}" fill="currentColor" fill-opacity="0.55"/>`;  // el líquido
    for (let t = T_MIN; t <= T_MAX; t += 5) s += T.linea(XT + 7, yT(t), XT + (t % 10 ? 12 : 17), yT(t), { grosor: t === 0 ? 2.2 : 1.2 });
    s += T.linea(XT - 12, yT(0), XT + 17, yT(0), { grosor: 1.6, discontinua: true });            // el 0, marcado
    for (const l of g.lecturas) s += `<path d="M${XT - 19} ${n2(yT(l.t))}h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M${XT - 10} ${n2(yT(l.t) - 3.5)}l4 3.5l-4 3.5z" fill="currentColor"/>`;
    return s;
  }

  // ---------- Paradero en una avenida recta ----------
  function geoParadero(d) {
    const textos = [], dist = String(d.distancia || '300 m');
    ponTexto(textos, 160, 44, 'PARADERO', { ancla: 'middle', tam: 11, peso: 700 });
    ponTexto(textos, 98, 184, dist, { ancla: 'middle', color: 'i', peso: 700 });
    ponTexto(textos, 222, 184, dist, { ancla: 'middle', color: 'i', peso: 700 });
    ponTexto(textos, 37, 68, '¿aquí?', { ancla: 'middle', tam: 12 });
    ponTexto(textos, 283, 68, '¿aquí?', { ancla: 'middle', tam: 12 });
    return { tipo: 'paradero', d, textos };
  }
  // Un micro de lado (ventanas, puerta y dos ruedas), con el frente hacia `frente` (1: a la derecha).
  function micro(x, y, frente) {
    let s = `<path d="M${x} ${y}h56a${frente > 0 ? '6 6 0 0 1 6 6' : '6 6 0 0 1 6 6'}v26h-62z" fill="var(--card)" stroke="currentColor" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    for (let k = 0; k < 4; k++) s += rect(x + 5 + k * 13, y + 5, 10, 9, { rx: 1.5, grosor: 1.1 });
    s += `<circle cx="${x + 14}" cy="${y + 33}" r="5" fill="currentColor"/><circle cx="${x + 48}" cy="${y + 33}" r="5" fill="currentColor"/>`;
    return s;
  }
  function dibParadero() {
    let s = rect(4, 116, 312, 48, { rx: 0, relleno: 0.08, grosor: 1.2 });                  // la pista
    s += T.linea(8, 140, 312, 140, { grosor: 1.4, discontinua: true });                       // la línea del medio
    s += T.linea(160, 116, 160, 60, { grosor: 2.4 }) + rect(132, 30, 56, 20, { rx: 3, grosor: 1.6, relleno: 0.06 });   // el paradero
    s += micro(6, 76, -1) + micro(252, 76, 1);
    // Las dos cotas, del paradero a cada micro (la distancia k).
    for (const [a, b] of [[37, 160], [160, 283]]) {
      s += T.linea(a, 170, b, 170, { color: 'i', grosor: 2 });
      s += T.linea(a, 165, a, 175, { color: 'i', grosor: 2 }) + T.linea(b, 165, b, 175, { color: 'i', grosor: 2 });
    }
    return s;
  }

  // ---------- Balanza de mostrador ----------
  function geoBalanza(d) {
    const textos = [];
    ponTexto(textos, 230, 70, String(d.lectura || '1004 g'), { ancla: 'middle', tam: 16, peso: 700 });
    ponTexto(textos, 112, 108, 'AZÚCAR', { ancla: 'middle', tam: 12, peso: 700 });
    ponTexto(textos, 112, 126, '1 kg', { ancla: 'middle', tam: 12 });
    ponTexto(textos, 160, 204, String(d.aviso || 'Se acepta a menos de 10 g de 1000 g'), { ancla: 'middle', tam: 12 });
    return { tipo: 'balanza', d, textos };
  }
  function dibBalanza() {
    let s = `<path d="M40 176h240l-14 -22h-212z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.8"/>`;   // la base
    s += rect(60, 146, 160, 8, { rx: 2, relleno: 0.16 });                                    // el plato
    s += `<path d="M78 146v-58l10 -10h48l10 10v58z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.8"/>`;   // la bolsa
    s += T.linea(88, 78, 136, 78, { grosor: 1.2 });
    s += rect(186, 50, 88, 30, { rx: 4, grosor: 1.8, relleno: 0.05 });                        // la pantalla
    s += T.linea(230, 80, 230, 154, { grosor: 2 });                                           // su poste
    return s;
  }

  // ---------- Losetas y terreno: un cuadrado con su área adentro y su lado abajo ----------
  function geoCuadrado(d, o) {
    const textos = [];
    ponTexto(textos, o.cx, o.cy + 5, String(d.area || o.area), { ancla: 'middle', tam: 15, peso: 700 });
    ponTexto(textos, o.cx, o.yLado, String(d.lado === undefined ? o.lado : d.lado), { ancla: 'middle', peso: 700 });
    return textos;
  }
  const llave = (x0, x1, y) => `<path d="M${x0} ${y - 6}q0 6 6 6h${n2((x1 - x0) / 2 - 12)}q6 0 6 6q0 -6 6 -6h${n2((x1 - x0) / 2 - 12)}q6 0 6 -6" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
  // Lector en frío (3 dic): las tres losetas del mismo tamaño (las de los lados parecían rectángulos de otra cosa).
  function geoLoseta(d) { return { tipo: 'loseta', d, textos: geoCuadrado(d, { cx: 160, cy: 84, yLado: 186, area: '2025 cm²', lado: '45 cm' }) }; }
  function dibLoseta() {
    let s = rect(4, 30, 312, 116, { rx: 0, relleno: 0.05, grosor: 1 });                       // el piso
    for (const x of [8, 112, 216]) {
      const medio = x === 112;
      s += rect(x, 36, 96, 96, { rx: 1, relleno: medio ? 0.06 : 0.14, grosor: medio ? 2.4 : 1.2 });
    }
    s += llave(112, 208, 160);
    return s;
  }
  function geoTerreno(d) { return { tipo: 'terreno', d, textos: geoCuadrado(d, { cx: 150, cy: 96, yLado: 202, area: '400 m²', lado: '20 m' }) }; }
  function dibTerreno() {
    let s = `<path d="M90 36h120v120h-120z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 4"/>`;   // el cerco
    for (const [x, y] of [[90, 36], [210, 36], [90, 156], [210, 156]]) s += rect(x - 3, y - 9, 6, 14, { rx: 1, relleno: 0.5, grosor: 1 });   // estacas
    s += `<path d="M22 120l24 -22l24 22v36h-48z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.6"/>` + rect(40, 134, 12, 22, { rx: 1, grosor: 1.2 });   // la casita
    s += llave(90, 210, 176);
    return s;
  }

  // ---------- La varilla de Vitruvio, vista desde arriba ----------
  // Centro (160, 112), radio 72; las dos sombras a 50° del norte, una a cada lado: el norte queda en medio.
  const VC = [160, 112], VR = 72, VA = 50 * Math.PI / 180;
  const VM = [VC[0] - VR * Math.sin(VA), VC[1] - VR * Math.cos(VA)], VT = [VC[0] + VR * Math.sin(VA), VC[1] - VR * Math.cos(VA)];
  function geoSombras(d) {
    const textos = [];
    ponTexto(textos, VM[0] - 8, VM[1] - 6, String(d.manana || '10 a. m.'), { ancla: 'end', peso: 700 });
    ponTexto(textos, VT[0] + 8, VT[1] - 6, String(d.tarde || '2 p. m.'), { peso: 700 });
    ponTexto(textos, VC[0] + 8, 22, 'norte', { peso: 700 });
    ponTexto(textos, VC[0], VC[1] + 24, 'varilla', { ancla: 'middle' });
    return { tipo: 'sombras', d, textos };
  }
  function dibSombras() {
    let s = `<circle cx="${VC[0]}" cy="${VC[1]}" r="${VR}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4"/>`;   // la circunferencia
    s += T.flecha(VC[0], VC[1], VC[0], 20, { grosor: 1.4 });                                                     // el norte
    for (const [px, py] of [VM, VT]) s += T.linea(VC[0], VC[1], px, py, { grosor: 5 }) + `<circle cx="${n2(px)}" cy="${n2(py)}" r="4" fill="currentColor"/>`;   // sombras y marcas
    s += `<circle cx="${VC[0]}" cy="${VC[1]}" r="6" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.6"/>`;   // la varilla
    return s;
  }

  const OBJETOS = {
    termometro: [geoTermometro, dibTermometro, g => `Termómetro de pared de −10 a 20 °C, con el 0 marcado; marca ${g.lecturas.map(l => `${l.rotulo ? l.rotulo + ', ' : ''}${fmt(l.t)} °C`).join(' y ')}.`],
    paradero: [geoParadero, dibParadero, g => `Avenida recta con un paradero; un micro posible antes y otro después, cada uno a ${g.d.distancia || '300 m'} del paradero.`],
    balanza: [geoBalanza, dibBalanza, g => `Balanza de mostrador con una bolsa de 1 kg de azúcar; la pantalla marca ${g.d.lectura || '1004 g'}. Aviso: ${g.d.aviso || 'se acepta a menos de 10 g de 1000 g'}.`],
    loseta: [geoLoseta, dibLoseta, g => `Tres losetas cuadradas iguales en el piso; la del medio tiene un área de ${g.d.area || '2025 cm²'} y su lado mide ${g.d.lado === undefined ? '45 cm' : g.d.lado}.`],
    terreno: [geoTerreno, dibTerreno, g => `Terreno cuadrado con estacas y cerco, junto a una casita; área ${g.d.area || '400 m²'} y lado ${g.d.lado === undefined ? '20 m' : g.d.lado}.`],
    sombras: [geoSombras, dibSombras, g => `Vista desde arriba: una varilla en el centro de una circunferencia; su sombra la toca a las ${g.d.manana || '10 a. m.'} y otra vez a las ${g.d.tarde || '2 p. m.'}, y el norte queda justo en medio de las dos marcas.`],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'termometro'];
  function geometria(datos) { return de(datos)[0](datos || {}); }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${de(datos)[1](g)}${g.textos.map(texto).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos) {
    return geometria(datos).textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-absoluto', dibujar, alt, geometria, cabe, constantes: { W, H, M, yT } };
});
