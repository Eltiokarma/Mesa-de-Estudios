/*
 * Pieza «alg-exponencial» (23 dic 2026, tanda B2): los objetos de la unidad «Exponenciales y logaritmos»
 * (contenido/teoria/algebra/exponenciales-y-logaritmos.js; docs/tanda-b2/propuesta-algebra.md). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: en cada paso se multiplica por lo mismo, y eso se puede contar.
 *
 * Objetos (datos.objeto):
 *   'cadena'  una persona avisa a 3 y cada una avisa a otras 3: 1, 3 y 9, con el número de cada ronda.
 *   'trozos'  una torta redonda, vista desde arriba, cortada en n trozos iguales (n = 2, 4, 8, 16 o 32). datos = { objeto: 'trozos', n: 8 }.
 *   'anio'    la barra de un año en n partes iguales. datos = { objeto: 'anio', n: 2, factor: '× 1,05' }; con pide: true va
 *             «× ?» en cada parte.
 *   'vuelta'  dos máquinas en ida y vuelta. datos = { objeto: 'vuelta', b: 2, entra: '3', sale: '8', vuelve: '3' }.
 *   'barras'  una barra por etapa y un límite. datos = { objeto: 'barras', valores: [1, 2, 4, 8, 16], umbral: 8 }.
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 190. Colores: tinta (currentColor),
 * naranja (el exponente), turquesa (el número que sale) y violeta (la base). geometria(datos) da las cajas de los textos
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

  // Una persona: cabeza y hombros.
  const persona = (x, y, r) => circulo(x, y - r * 0.9, r * 0.62) + linea(`M${n2(x - r)} ${n2(y + r * 1.05)}q0 ${n2(-r * 1.15)} ${n2(r)} ${n2(-r * 1.15)}t${n2(r)} ${n2(r * 1.15)}z`, { relleno: 0.12, grosor: 1.8 });
  function gCadena() {
    const textos = []; let s = '';
    const F = [{ y: 34, xs: [140], r: 13, t: '1' }, { y: 96, xs: [50, 140, 230], r: 12, t: '3' }, { y: 160, xs: Array.from({ length: 9 }, (_, i) => 20 + 30 * i), r: 9, t: '9' }];
    F.forEach((g, i) => {
      if (i) g.xs.forEach((x, k) => { const p = F[i - 1], px = p.xs[Math.floor(k / 3)]; s += linea(`M${px} ${n2(p.y + p.r + 5)}L${x} ${n2(g.y - g.r * 1.6 - 4)}`, { grosor: 1.5, opacidad: 0.55 }); });
      g.xs.forEach(x => { s += persona(x, g.y, g.r); });
      pon(textos, 296, g.y + 5, g.t, { color: 'i', peso: 700, tam: 18 });
    });
    pon(textos, 296, 71, '× 3', { color: 'f', peso: 700, tam: 14 }); pon(textos, 296, 134, '× 3', { color: 'f', peso: 700, tam: 14 });
    return { textos, s, alt: 'Una persona avisa a 3; cada una avisa a otras 3: hay 1, 3 y 9 personas' };
  }
  // Torta redonda vista desde arriba, sobre su bandeja: n cortes desde el centro dejan n trozos iguales (auditoría del
  // 23 dic: la versión de rectángulos no se reconocía como torta).
  function gTrozos(d) {
    const n = [2, 4, 8, 16, 32].includes(d.n) ? d.n : 8, textos = [], cx = 160, cy = 95, r = 66;
    let s = circulo(cx, cy, r + 16, { grosor: 2.4 }) + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${T.color()}" fill-opacity="0.12" stroke="${T.color()}" stroke-width="2.2"/>`;
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * i / n - Math.PI / 2, m = a + Math.PI / n;
      s += linea(`M${cx} ${cy}L${n2(cx + r * Math.cos(a))} ${n2(cy + r * Math.sin(a))}`, { grosor: 1.8 });
      if (n <= 16) s += circulo(cx + r * 0.72 * Math.cos(m), cy + r * 0.72 * Math.sin(m), n <= 8 ? 4 : 3, { grosor: 1.4 });
    }
    return { textos, s, alt: `Una torta redonda en su bandeja, cortada en ${n} trozos iguales` };
  }
  function gAnio(d) {
    const n = Math.max(1, Math.min(12, d.n || 2)), textos = [], x0 = 20, w = 280, y = 78, h = 48; let s = '';
    for (let i = 0; i < n; i++) {
      s += caja(x0 + w * i / n, y, w / n, h, { relleno: i % 2 ? 0.05 : 0.14, grosor: 2, rx: 0 });
      if (n <= 4) pon(textos, x0 + w * (i + 0.5) / n, y + 30, d.pide ? '× ?' : d.factor || '', { peso: 700, tam: 16, color: d.pide ? null : 'f' });
    }
    const meses = 12 / n;
    if (n <= 4) for (let i = 0; i < n; i++) pon(textos, x0 + w * (i + 0.5) / n, y + h + 22, `${Kit.formatear(meses)} meses`, { tam: 13 });
    pon(textos, 160, 58, 'un año', { peso: 700, tam: 15 });
    s += linea(`M${x0} 66V72M${x0 + w} 66V72M${x0} 66H${x0 + w}`, { grosor: 1.6 });
    return { textos, s, alt: `Un año en ${n} partes iguales de ${Kit.formatear(meses)} meses` };
  }
  function gVuelta(d0) {
    const d = Object.assign({ b: 2, entra: '3', sale: '8' }, d0), textos = []; d.vuelve = d.vuelve === undefined ? d.entra : d.vuelve;
    const valor = (x, y, t, c) => { pon(textos, x, y + 6, t, { color: t === '?' ? null : c, peso: 700, tam: 17 }); return caja(x - 26, y - 19, 52, 38, { rx: 19, color: t === '?' ? null : c, relleno: 0.08, grosor: 2 }); };
    const maq = (y, t, u) => { pon(textos, 160, y + 6, t, { peso: 700, tam: 17 }); return caja(112, y - 27, 96, 54, { grosor: 2.6, relleno: 0.05, rx: 6 }); };
    const flecha = (x, y, h) => linea(`M${x} ${y}h${h}m${h > 0 ? -5 : 5} -5l${h > 0 ? 5 : -5} 5l${h > 0 ? -5 : 5} 5`, { grosor: 2 });
    const A = 50, B = 138, SUB = '₀₁₂₃₄₅₆₇₈₉';
    const s = valor(36, A, d.entra, 'o') + flecha(68, A, 38) + maq(A, `${d.b}ˣ`) + flecha(214, A, 38) + valor(284, A, d.sale, 'i')
      + linea('M284 74V112m-5 -5l5 5l5 -5', { grosor: 2 }) + valor(284, B, d.sale, 'i') + flecha(252, B, -38) + maq(B, `log${[...String(d.b)].map(c => SUB[c]).join('')}`) + flecha(106, B, -38) + valor(36, B, d.vuelve, 'o');
    return { textos, s, alt: `Entra ${d.entra} en ${d.b} elevado a x y sale ${d.sale}; ${d.sale} entra en el logaritmo de base ${d.b} y sale ${d.vuelve}` };
  }
  function gBarras(d) {
    const v = d.valores && d.valores.length ? d.valores : [1, 2, 4, 8, 16], textos = [], m = Math.max(...v), base = 158, alto = 124, n = v.length, paso = 250 / n; let s = linea('M20 158H300', { grosor: 2.4 });
    const Y = u => base - alto * u / m;
    v.forEach((u, i) => {
      const x = 28 + paso * i, w = paso * 0.58, pasa = d.umbral !== undefined && u > d.umbral;
      s += caja(x, Y(u), w, base - Y(u), { color: 'i', relleno: pasa ? 0.45 : 0.1, grosor: 2, rx: 2 });
      pon(textos, x + w / 2, Y(u) - 7, Kit.formatear(u), { color: 'i', peso: 700, tam: 14 });
      pon(textos, x + w / 2, 176, String(i), { color: 'o', peso: 700, tam: 14 });
    });
    pon(textos, 312, 176, 'etapa', { ancla: 'end', tam: 12 });
    if (d.umbral !== undefined) s += linea(`M20 ${n2(Y(d.umbral))}H300`, { disc: true, grosor: 2 });
    return { textos, s, alt: `Barras de las etapas 0 a ${n - 1}: ${v.join(', ')}${d.umbral !== undefined ? `; línea en ${d.umbral}` : ''}` };
  }
  const OBJ = { cadena: gCadena, trozos: gTrozos, anio: gAnio, vuelta: gVuelta, barras: gBarras };
  const geometria = d => (OBJ[(d || {}).objeto] || gCadena)(d || {});
  const cabe = d => geometria(d).textos.every(t => t.x0 >= M && t.x1 <= W - M && t.y0 >= M && t.y1 <= H - M);
  function dibujar(d) {
    const g = geometria(d);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${(d || {}).objeto || 'cadena'}" data-prueba="si">${g.s}${g.textos.map(texto).join('')}</g>`, { alt: g.alt });
  }
  return { id: 'alg-exponencial', dibujar, geometria, cabe, alt: d => geometria(d).alt, constantes: { OBJETOS: Object.keys(OBJ) } };
});
