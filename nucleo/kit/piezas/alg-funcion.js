/*
 * Pieza «alg-funcion» (22 dic 2026, tanda B1): los objetos de la unidad «Funciones y sus gráficas»
 * (contenido/teoria/algebra/funciones.js; docs/tanda-b1/propuesta-algebra.md). Dibujo de prueba (data-prueba): Gerson
 * decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: a cada entrada le toca una sola salida, en objetos que se ven.
 *
 * Objetos (datos.objeto):
 *   'jarra'   una jarra recta con agua. datos = { objeto: 'jarra', litros: 2, capacidad: 3, altura: '10 cm' }: el nivel es
 *             fiel, litros/capacidad de la altura de la jarra.
 *   'pelota'  el camino de una pelota pateada: cinco posiciones sobre una parábola.
 *   'torta'   una torta con dos velas de número. datos = { objeto: 'torta', numero: '17' }.
 *   'cadena'  dos máquinas en fila. datos = { objeto: 'cadena', entra: '3 kg', uno: 'g: · 4', medio: '12', dos: 'f: + 2', sale: '14' };
 *             «?» donde se pide.
 *   'calco'   un cerro dibujado y el mismo cerro en un papel de calco corrido.
 *   'delfin'  la superficie del agua y el camino de un delfín que salta y bucea.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 190. Colores: tinta (currentColor),
 * naranja (la entrada), turquesa (la salida) y violeta (el valor intermedio). geometria(datos) da las cajas de los textos
 * para la prueba numérica de encuadre.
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
  const W = 320, H = 190, M = 4;
  const n2 = T.n;
  const linea = (d, o = {}) => `<path d="${d}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 2}" stroke-linecap="round" stroke-linejoin="round"${o.disc ? ' stroke-dasharray="5 4"' : ''}${o.opacidad ? ` stroke-opacity="${o.opacidad}"` : ''}/>`;
  const caja = (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${o.rx === undefined ? 4 : o.rx}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 2}"/>`;
  const circulo = (x, y, r, o = {}) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${o.lleno ? T.color(o.color) : 'var(--card)'}" stroke="${T.color(o.color)}" stroke-width="${o.grosor || 2}"/>`;
  function pon(textos, x, y, txt, o = {}) {
    const tam = o.tam || 14, peso = o.peso || 400, w = T.ancho(String(txt), tam, peso);
    const ancla = o.ancla || 'middle', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt: String(txt), x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: o.color || null });
  }
  const texto = t => `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}"${t.peso !== 400 ? ` font-weight="${t.peso}"` : ''}${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${t.txt}</text>`;
  // Una curva muestreada: fn(u) con u de 0 a 1 da [x, y].
  const trazo = (fn, n = 40, a = 0, b = 1) => 'M' + Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n).map(n2).join(' ')).join('L');

  // Jarra: de y = 22 (borde) a y = 168 (fondo).
  const J = { x0: 118, x1: 202, y0: 22, y1: 168 };
  const nivel = d => J.y1 - (J.y1 - J.y0) * Math.max(0, Math.min(1, d.litros / d.capacidad));
  function gJarra(d0) {
    const d = { litros: d0.litros === undefined ? 2 : d0.litros, capacidad: d0.capacidad || 3, altura: d0.altura || '' }, textos = [], y = nivel(d);
    pon(textos, J.x0 - 16, (y + J.y1) / 2 + 5, `${Kit.formatear(d.litros)} L`, { ancla: 'end', color: 'o', peso: 700, tam: 15 });
    if (d.altura) pon(textos, J.x1 + 58, (y + J.y1) / 2 + 5, d.altura, { ancla: 'start', color: 'i', peso: 700, tam: 15 });
    const cota = J.x1 + 46;
    const s = caja(J.x0 + 2, y, J.x1 - J.x0 - 4, J.y1 - y - 1, { color: null, relleno: 0.14, grosor: 0.01, rx: 3 }) + linea(`M${J.x0 + 2} ${n2(y)}H${J.x1 - 2}`, { grosor: 2 })
      + linea(`M${J.x0 - 8} ${J.y0 - 4}L${J.x0} ${J.y0 + 6}V${J.y1 - 4}q0 4 4 4H${J.x1 - 4}q4 0 4 -4V${J.y0}`, { grosor: 3 })
      + linea(`M${J.x1} 52c34 -4 34 72 0 68`, { grosor: 3 })
      + (d.altura ? linea(`M${cota} ${n2(y)}V${J.y1}M${cota - 5} ${n2(y)}h10M${cota - 5} ${J.y1}h10`, { color: 'i', grosor: 2 }) : '') + linea('M70 172H290', { opacidad: 0.5 });
    return { textos, s, alt: `Una jarra de ${Kit.formatear(d.capacidad)} litros con ${Kit.formatear(d.litros)} litros de agua${d.altura ? `; el agua llega a ${d.altura}` : ''}` };
  }
  // Pelota: parábola de (40; 160) a (280; 160), con lo más alto en (160; 34).
  const yPelota = x => 160 - 126 * (1 - ((x - 160) / 120) ** 2);
  function gPelota() {
    let s = linea('M16 170H304', { grosor: 2.5 }) + linea(trazo(u => [40 + 240 * u, yPelota(40 + 240 * u)]), { disc: true, opacidad: 0.6 });
    for (const x of [40, 90, 160, 230, 280]) { const y = yPelota(x); s += circulo(x, y, 9) + linea(`M${x - 4} ${n2(y - 3)}l4 -3 4 3 -1.5 5h-5z`, { relleno: 0.5, grosor: 1 }); }
    return { textos: [], s, alt: 'Cinco posiciones de una pelota pateada: sube, llega a lo más alto y baja' };
  }
  function gTorta(d) {
    const textos = [], num = String(d.numero || '17');
    [...num].forEach((c, i) => pon(textos, 160 + (i - (num.length - 1) / 2) * 34, 72, c, { tam: 34, peso: 700 }));
    let s = caja(80, 92, 160, 68, { grosor: 2.5, relleno: 0.06, rx: 8 }) + linea('M80 116q13 16 27 0t27 0 26 0 27 0 27 0 26 0', { grosor: 2.5 }) + linea('M56 164H264', { grosor: 3 });
    [...num].forEach((c, i) => { const x = 160 + (i - (num.length - 1) / 2) * 34; s += linea(`M${n2(x)} 78V92`, { grosor: 4 }) + linea(`M${n2(x)} 40q-6 -8 0 -16q6 8 0 16z`, { relleno: 0.25, grosor: 1.6 }); });
    return { textos, s, alt: `Una torta de cumpleaños con velas de ${num} años` };
  }
  // Cadena: tres valores (redondeados) y dos máquinas (rectas) en una fila.
  function gCadena(d0) {
    const d = Object.assign({ entra: '3 kg', uno: 'g: · 4', medio: '12', dos: 'f: + 2', sale: '14' }, d0), textos = [], Y = 96;
    const xs = [{ t: d.entra, w: 46, c: 'o', v: 1 }, { t: d.uno, w: 66 }, { t: d.medio, w: 46, c: 'f', v: 1 }, { t: d.dos, w: 66 }, { t: d.sale, w: 46, c: 'i', v: 1 }];
    let x = 5, s = ''; const aire = (W - 10 - xs.reduce((q, e) => q + e.w, 0)) / 4;
    xs.forEach((e, i) => {
      const h = e.v ? 34 : 60;
      s += caja(x, Y - h / 2, e.w, h, { color: e.c, rx: e.v ? 17 : 5, grosor: e.v ? 2 : 2.6, relleno: e.v ? 0.08 : 0.05 });
      pon(textos, x + e.w / 2, Y + 5, e.t, { color: e.c, peso: 700, tam: 13 });
      if (i < 4) s += linea(`M${n2(x + e.w + 1.5)} ${Y}h${n2(aire - 4)}m-4 -4l4 4l-4 4`, { grosor: 1.8 });
      x += e.w + aire;
    });
    pon(textos, 28, Y - 30, 'entra', { tam: 12 }); pon(textos, W - 28, Y - 30, 'sale', { tam: 12 });
    return { textos, s, alt: `Dos máquinas en fila: entra ${d.entra}, pasa por ${d.uno} y da ${d.medio}; pasa por ${d.dos} y sale ${d.sale}` };
  }
  // Calco: el mismo cerro, corrido (+76; −22) en el papel.
  const CERRO = (dx, dy) => `M${40 + dx} ${150 + dy}q26 -10 40 -48q10 -26 24 -4q10 16 20 6q14 -14 26 16q8 22 30 30`;
  function gCalco() {
    const s = linea(CERRO(0, 0), { disc: true, grosor: 2.4, opacidad: 0.7 }) + caja(100, 40, 200, 106, { relleno: 0.06, grosor: 1.6, rx: 2 }) + linea('M280 40v20h20', { grosor: 1.4 })
      + linea(CERRO(76, -22), { grosor: 3, color: 'i' });
    return { textos: [], s, alt: 'Un cerro dibujado con línea cortada y el mismo cerro, igual de grande, en un papel de calco corrido hacia un lado' };
  }
  // Delfín: cruza la superficie (y = 100) dos veces.
  const camino = u => [20 + 280 * u, 100 - 330 * u * (u - 0.32) * (u - 0.8) * -4.2 * (u < 0 ? 0 : 1)];
  function gDelfin() {
    const textos = []; pon(textos, 312, 90, 'agua', { ancla: 'end', tam: 13 });
    let olas = 'M8 100'; for (let i = 0; i < 19; i++) olas += `q4 ${i % 2 ? 5 : -5} 8 0t8 0`;
    const s = caja(8, 100, 304, 82, { relleno: 0.07, grosor: 0.01, rx: 0 }) + linea(olas, { grosor: 2.4 })
      + linea(trazo(camino, 60, 0.04, 0.89), { disc: true, opacidad: 0.6 })
      + `<g transform="translate(176 46) rotate(-4)">${linea('M-34 8C-22 -10 6 -16 26 -2L38 4L25 8C8 14 -14 10 -30 14L-46 24L-42 10L-52 0Z', { relleno: 0.22, grosor: 2.2 })}${linea('M-4 -9L-14 -22L-16 -6', { relleno: 0.22, grosor: 2.2 })}${circulo(20, -1, 1.4, { lleno: true })}</g>`;
    return { textos, s, alt: 'Un delfín que salta sobre la superficie del agua; su camino cruza la superficie al salir y al entrar' };
  }
  const OBJ = { jarra: gJarra, pelota: gPelota, torta: gTorta, cadena: gCadena, calco: gCalco, delfin: gDelfin };
  const geometria = d => (OBJ[(d || {}).objeto] || gJarra)(d || {});
  const cabe = d => geometria(d).textos.every(t => t.x0 >= M && t.x1 <= W - M && t.y0 >= M && t.y1 <= H - M);
  function dibujar(d) {
    const g = geometria(d);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${(d || {}).objeto || 'jarra'}" data-prueba="si">${g.s}${g.textos.map(texto).join('')}</g>`, { alt: g.alt });
  }
  return { id: 'alg-funcion', dibujar, geometria, cabe, alt: d => geometria(d).alt, constantes: { J, nivel, yPelota, OBJETOS: Object.keys(OBJ) } };
});
