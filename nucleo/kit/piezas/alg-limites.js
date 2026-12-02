/*
 * Pieza «alg-limites» (1 dic 2026, Etapa 11): los objetos de la unidad «Inecuaciones»
 * (contenido/teoria/algebra/inecuaciones.js; docs/etapa11/propuesta-algebra.md §2). Dibujo de prueba (data-prueba): Gerson
 * decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: una inecuación es un límite de un objeto real; no pide un valor exacto sino todos los que
 * caben: la carga de un ascensor, la estatura que deja subir a un juego, el tiempo en que una pelota está sobre una
 * marca, el corte que deja armar una caja, el costo por volante de una imprenta.
 *
 * Objetos (datos.objeto):
 *   'ascensor'  el marco con el indicador de piso, las puertas corridas, la botonera y la cabina con su placa y cajas.
 *               datos = { objeto: 'ascensor', placa: '600 kg', cajas: 0 a 4 }.
 *   'estatura'  la regla de estatura de un juego mecánico: un poste con marcas cada 10 cm, de 100 a 200 cm, dos rayas
 *               (por lo menos y a lo más, en turquesa: son los bordes) y un niño a la misma escala, a la izquierda.
 *               datos = { objeto: 'estatura', min: 120, max: 190, alto: 150 (cm del niño) }.
 *   'pelota'    una pared con una marca en turquesa, el piso, quien lanza y la pelota que sube y baja en vertical.
 *               datos = { objeto: 'pelota', marca: '15 m' }.
 *   'caja'      la lámina de 10 por 8 (medidas pegadas a ella) con los cuadrados de lado x por cortar y la caja abierta.
 *               datos = { objeto: 'caja', largo: '10 cm', ancho: '8 cm' }.
 *   'recibo'    una pila de volantes y el recibo de la imprenta con sus líneas.
 *               datos = { objeto: 'recibo', lineas: ['Preparación: S/ 40', …] (hasta 4) }.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 214. Colores: tinta (currentColor) y
 * var(--c-i) (los bordes) o var(--c-f) (la incógnita). Nunca carmín ni verde. geometria(datos) da las cajas de los
 * textos para la prueba numérica de encuadre.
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
  const ent = (v, lo, hi, def) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : def);

  // ---------- Ascensor ----------
  // Lector en frío (1 dic): sin puertas ni botones parecía un cuarto. Ahora: el marco con el indicador de piso arriba,
  // las dos hojas de la puerta corridas a los lados, la botonera afuera (▲ y ▼) y la cabina con la placa y las cajas.
  function geoAscensor(d) {
    const textos = [], cajas = ent(d.cajas, 0, 4, 3);
    ponTexto(textos, 145, 70, 'CARGA MÁXIMA', { ancla: 'middle', tam: 11, peso: 700 });
    ponTexto(textos, 145, 88, String(d.placa || '600 kg'), { ancla: 'middle', tam: 15, peso: 700 });
    return { tipo: 'ascensor', d, cajas, textos };
  }
  function dibAscensor(g) {
    let s = rect(56, 28, 178, 176, { rx: 3, grosor: 2.4 });                    // el marco de la puerta
    s += rect(64, 36, 162, 162, { rx: 2, relleno: 0.05 });                      // la cabina
    s += rect(122, 8, 46, 16, { rx: 3, grosor: 1.6 });                          // el indicador de piso
    s += `<path d="M140 20l5 -8l5 8z" fill="currentColor"/>`;
    // Las dos hojas de la puerta, corridas a los costados.
    s += rect(64, 36, 22, 162, { rx: 0, relleno: 0.16, grosor: 1.4 }) + rect(204, 36, 22, 162, { rx: 0, relleno: 0.16, grosor: 1.4 });
    s += rect(100, 54, 90, 42, { rx: 4, grosor: 1.8 });                         // la placa
    s += T.linea(64, 198, 226, 198, { grosor: 2.4 });                           // el piso
    // La botonera, afuera, a la derecha del marco: subir y bajar.
    s += rect(248, 96, 26, 52, { rx: 4, grosor: 1.6, relleno: 0.06 });
    s += `<circle cx="261" cy="111" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M257 114l4 -6l4 6z" fill="currentColor"/>`;
    s += `<circle cx="261" cy="133" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M257 130l4 6l4 -6z" fill="currentColor"/>`;
    // Las cajas en el piso de la cabina, una al lado de la otra.
    for (let k = 0; k < g.cajas; k++) {
      const x = 92 + k * 27, h = k % 2 ? 26 : 32;
      s += rect(x, 198 - h, 23, h, { rx: 2, relleno: 0.12 });
      s += T.linea(x, 198 - h + 8, x + 23, 198 - h + 8, { grosor: 1.2 });
    }
    return s;
  }

  // ---------- Regla de estatura ----------
  const Y_CM = cm => 200 - (cm - 100) * 1.75;   // 100 cm en y = 200; 200 cm en y = 25
  function geoEstatura(d) {
    const textos = [], min = ent(d.min, 100, 200, 120), max = ent(d.max, 100, 200, 190), alto = ent(d.alto, 100, 200, 150);
    // Los números de la regla, salvo los que caen junto a una raya (ahí va el rótulo de la raya).
    for (let cm = 120; cm <= 200; cm += 20) if (Math.abs(cm - min) > 8 && Math.abs(cm - max) > 8) ponTexto(textos, 100, Y_CM(cm) + 4, `${cm}`, { tam: 11 });
    ponTexto(textos, 140, Y_CM(max) + 4, `a lo más ${max} cm`, { color: 'i', peso: 700 });
    ponTexto(textos, 140, Y_CM(min) + 4, `por lo menos ${min} cm`, { color: 'i', peso: 700 });
    return { tipo: 'estatura', d, min, max, alto, textos };
  }
  function dibEstatura(g) {
    let s = rect(70, 20, 22, 182, { rx: 3, relleno: 0.08 });                     // el poste con la regla
    for (let cm = 100; cm <= 200; cm += 10) s += T.linea(92, Y_CM(cm), cm % 20 ? 86 : 80, Y_CM(cm), { grosor: 1.2 });
    for (const cm of [g.min, g.max]) s += T.linea(70, Y_CM(cm), 134, Y_CM(cm), { color: 'i', grosor: 2.6 });
    // El niño, a la misma escala, junto al poste: cabeza, cuerpo, brazos y piernas.
    const top = Y_CM(g.alto), pie = Y_CM(100), cx = 38, r = 8;
    s += `<circle cx="${cx}" cy="${n2(top + r)}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    const hombro = top + 2 * r + 2, cadera = hombro + (pie - hombro) * 0.48;
    s += rect(cx - 10, hombro, 20, cadera - hombro, { rx: 5, relleno: 0.1 });
    s += T.linea(cx - 5, cadera, cx - 6, pie, { grosor: 2.4 }) + T.linea(cx + 5, cadera, cx + 6, pie, { grosor: 2.4 });
    s += T.linea(cx - 10, hombro + 4, cx - 16, cadera - 6, { grosor: 2 }) + T.linea(cx + 10, hombro + 4, cx + 16, cadera - 6, { grosor: 2 });
    s += T.linea(cx, top, 70, top, { grosor: 1, discontinua: true });
    s += T.linea(12, Y_CM(100), 310, Y_CM(100), { grosor: 2 });               // el piso
    return s;
  }

  // ---------- Pelota y pared ----------
  // Lector en frío (1 dic): el arco de lado parecía un tiro a canasta y no tocaba la marca. Ahora la pelota sube y baja
  // en vertical junto a la pared (flecha de subida y de bajada) y la marca de la pared llega hasta su camino.
  const PISO = 196, TOPE = 30, XC = 196;
  function geoPelota(d) {
    const textos = [], yMarca = PISO - (PISO - TOPE) * 0.75;   // la marca a 3/4 de la altura máxima (15 de 20 m)
    ponTexto(textos, 248, yMarca - 7, String(d.marca || '15 m'), { ancla: 'end', color: 'i', peso: 700 });
    return { tipo: 'pelota', d, yMarca, textos };
  }
  function dibPelota(g) {
    let s = rect(254, 18, 48, PISO - 18, { rx: 0, relleno: 0.1 });              // la pared
    for (let y = 30; y < PISO; y += 22) s += T.linea(254, y, 302, y, { grosor: 0.8, opacidad: 0.5 });
    s += T.linea(18, PISO, 310, PISO, { grosor: 2.2 });                         // el piso
    s += T.linea(150, g.yMarca, 302, g.yMarca, { color: 'i', grosor: 2, discontinua: true });   // la marca, hasta el camino
    // El camino: sube por la izquierda y baja por la derecha, con su flecha; arriba da la vuelta.
    s += `<path d="M${XC - 7} ${PISO - 4}V${TOPE + 8}A7 7 0 0 1 ${XC + 7} ${TOPE + 8}V${PISO - 4}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 4"/>`;
    s += `<path d="M${XC - 12} ${PISO - 36}l5 -9l5 9z" fill="currentColor"/><path d="M${XC + 2} ${TOPE + 90}l5 9l5 -9z" fill="currentColor"/>`;
    s += `<circle cx="${XC - 7}" cy="${n2(g.yMarca)}" r="8" fill="var(--c-f)" fill-opacity="0.25" stroke="var(--c-f)" stroke-width="2"/>`;
    // Quien la lanza: una persona con el brazo arriba, a la izquierda del camino.
    const px = 150, pie = PISO, cab = PISO - 62;
    s += `<circle cx="${px}" cy="${cab}" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    s += T.linea(px, cab + 7, px, pie - 24, { grosor: 2.2 }) + T.linea(px, pie - 24, px - 7, pie, { grosor: 2.2 }) + T.linea(px, pie - 24, px + 7, pie, { grosor: 2.2 });
    s += T.linea(px, cab + 14, px - 12, cab + 30, { grosor: 2 }) + T.linea(px, cab + 14, XC - 12, cab - 4, { grosor: 2 });
    return s;
  }

  // ---------- La caja de cartón ----------
  // Lector en frío (1 dic): el «8 cm» quedaba entre la lámina y la caja, y la caja se veía cerrada. Ahora las dos medidas
  // van pegadas a la lámina (abajo y a la izquierda) y la caja muestra su boca abierta y la pared de adentro.
  const LX = 44, LY = 50, LA = 140, LB = 112, LQ = 28;   // la lámina: 10 por 8 a 14 px por cm; cuadrados de x = 2
  function geoCaja(d) {
    const textos = [];
    ponTexto(textos, LX + LA / 2, LY + LB + 18, String(d.largo || '10 cm'), { ancla: 'middle' });
    ponTexto(textos, LX - 6, LY + LB / 2 + 4, String(d.ancho || '8 cm'), { ancla: 'end' });
    ponTexto(textos, LX + LQ / 2, LY + LQ / 2 + 5, 'x', { ancla: 'middle', color: 'f', peso: 700 });
    ponTexto(textos, 256, 200, 'la caja, sin tapa', { ancla: 'middle', tam: 12 });
    return { tipo: 'caja', d, textos };
  }
  function dibCaja() {
    const X = LX, Y = LY, A = LA, B = LB, q = LQ;
    let s = rect(X, Y, A, B, { rx: 1, relleno: 0.08 });
    for (const [x, y] of [[X, Y], [X + A - q, Y], [X, Y + B - q], [X + A - q, Y + B - q]]) s += rect(x, y, q, q, { rx: 0, color: 'f', discontinua: true });
    s += T.linea(X + q, Y + q, X + A - q, Y + q, { grosor: 1, discontinua: true }) + T.linea(X + q, Y + B - q, X + A - q, Y + B - q, { grosor: 1, discontinua: true });
    s += T.linea(X + q, Y + q, X + q, Y + B - q, { grosor: 1, discontinua: true }) + T.linea(X + A - q, Y + q, X + A - q, Y + B - q, { grosor: 1, discontinua: true });
    // Las medidas pegadas a la lámina: una cota abajo (10 cm) y otra a la izquierda (8 cm).
    s += T.linea(X, Y + B + 6, X + A, Y + B + 6, { grosor: 1 }) + T.linea(X - 4, Y, X - 4, Y + B, { grosor: 1 });
    // La caja: prisma sin tapa en perspectiva oblicua; la boca abierta deja ver la pared de atrás por dentro.
    const bx = 204, by = 128, bw = 70, bh = 40, dx = 24, dy = -20;
    s += `<path d="M${bx} ${by}l${dx} ${dy}h${bw}l${-dx} ${-dy}z" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.8"/>`;   // la boca
    // Por la boca se ve la pared de atrás por dentro (franja sombreada) y la arista de adentro de la izquierda.
    s += `<path d="M${bx + dx} ${by + dy}h${bw}v16h${-bw}z" fill="currentColor" fill-opacity="0.22" stroke="none"/>`;
    s += T.linea(bx + dx, by + dy, bx + dx, by + dy + 16, { grosor: 1.2 }) + T.linea(bx + dx, by + dy + 16, bx + dx + bw, by + dy + 16, { grosor: 1.2 }) + T.linea(bx + dx, by + dy + 16, bx + 8, by, { grosor: 1.2 });
    s += `<path d="M${bx} ${by}h${bw}v${bh}h${-bw}z" fill="var(--card)" stroke="currentColor" stroke-width="1.8"/>`;                                  // el frente
    s += `<path d="M${bx + bw} ${by}l${dx} ${dy}v${bh}l${-dx} ${-dy}z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.8"/>`;
    return s;
  }

  // ---------- El recibo de la imprenta ----------
  function geoRecibo(d) {
    const textos = [], lineas = (Array.isArray(d.lineas) ? d.lineas : ['Preparación: S/ 40', 'Por volante: S/ 2']).slice(0, 4);
    ponTexto(textos, 236, 46, 'IMPRENTA', { ancla: 'middle', peso: 700 });
    lineas.forEach((l, k) => ponTexto(textos, 168, 80 + k * 26, String(l), { tam: 12 }));
    return { tipo: 'recibo', d, lineas, textos };
  }
  function dibRecibo(g) {
    let s = '';
    // La pila de volantes, cada hoja un poco corrida.
    for (let k = 0; k < 7; k++) s += rect(20 + k * 3, 150 - k * 12, 110, 46, { rx: 2, relleno: 0.06 });
    s += T.linea(36 + 18, 84 + 2, 36 + 18 + 70, 84 + 2, { grosor: 1 });
    // El recibo, con el borde de abajo dentado.
    let p = 'M160 26H312V188';
    for (let k = 0; k < 8; k++) p += `L${n2(312 - 19 * k - 9.5)} 196L${n2(312 - 19 * (k + 1))} 188`;
    s += `<path d="${p}Z" fill="currentColor" fill-opacity="0.05" stroke="currentColor" stroke-width="1.6"/>`;
    s += T.linea(168, 56, 304, 56, { grosor: 1 });
    return s;
  }

  const OBJETOS = {
    ascensor: [geoAscensor, dibAscensor, g => `Ascensor con las puertas abiertas, botonera e indicador de piso; adentro, la placa «carga máxima ${g.d.placa || '600 kg'}» y ${g.cajas} cajas en el piso.`],
    estatura: [geoEstatura, dibEstatura, g => `Regla de estatura de un juego mecánico, de 100 a 200 cm: por lo menos ${g.min} cm y a lo más ${g.max} cm; un niño de ${g.alto} cm junto al poste.`],
    pelota: [geoPelota, dibPelota, g => `Una persona lanza una pelota hacia arriba junto a una pared; la pelota sube y baja y cruza la marca de ${g.d.marca || '15 m'}.`],
    caja: [geoCaja, dibCaja, () => 'Lámina de 10 cm por 8 cm con un cuadrado de lado x por cortar en cada esquina, y la caja sin tapa que sale al doblarla.'],
    recibo: [geoRecibo, dibRecibo, g => `Una pila de volantes y el recibo de la imprenta: ${g.lineas.join('; ')}.`],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'ascensor'];
  function geometria(datos) { return de(datos)[0](datos || {}); }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${de(datos)[1](g)}${g.textos.map(texto).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos) {
    return geometria(datos).textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-limites', dibujar, alt, geometria, cabe, constantes: { W, H, M } };
});
