/*
 * Pieza «alg-sistema» (3 dic 2026, Etapa 13): los objetos de la unidad «Sistemas de ecuaciones»
 * (contenido/teoria/algebra/sistemas-de-ecuaciones.js; docs/etapa13/propuesta-algebra.md §2). Dibujo de prueba
 * (data-prueba): Gerson decide después si lo reemplaza (docs/plan-calidad.md, M4).
 *
 * Afirmación de la figura: cada apunte (una boleta, una fila de la pizarra, un renglón del cuaderno, un dato de la
 * alcancía) es una ecuación sobre las mismas cantidades desconocidas; el corral muestra un largo y un ancho que se
 * amarran por el perímetro y el área.
 *
 * Objetos (datos.objeto):
 *   'boletas'  dos boletas de papel, lado a lado, con su negocio arriba, sus renglones «2 × jugo» (con un ícono) y su
 *              total. datos = { objeto: 'boletas', negocio: 'Juguería', boletas: [{ lineas: [{ n: 2, cosa: 'jugo',
 *              color: 'o' }, …], total: 'S/ 16' }, …] } (dos boletas, hasta tres renglones; cosa: 'jugo', 'sándwich',
 *              'adulto', 'niño' o cualquier otra, sin ícono).
 *   'pizarra'  la pizarra de un puesto, con dos o tres pedidos escritos con tiza: datos = { objeto: 'pizarra',
 *              titulo: 'Frutas', renglones: [{ t: 'Pedido A', sub: '3 kg mango, 2 kg papaya: S/ 23' }, …] }.
 *   'cuaderno' un cuaderno con espiral y renglones a mano: datos = { objeto: 'cuaderno', renglones: ['…', '…'] }.
 *   'alcancia' tres monedas (S/ 1, S/ 2 y S/ 5) sobre una tarjeta con los datos del conteo:
 *              datos = { objeto: 'alcancia', renglones: ['…', '…', '…'] }.
 *   'corral'   un corral rectangular visto desde arriba, con postes y malla; el largo abajo y el ancho a la derecha:
 *              datos = { objeto: 'corral', largo: 7, ancho: 3, rotuloLargo: 'x = 7 m', rotuloAncho: 'y = 3 m',
 *              centro: 'Área: 21 m²' } (largo y ancho de 1 a 10; el dibujo está a escala dentro de su recuadro).
 *
 * Función pura de (datos, estado): sin ids, sin azar, sin reloj. Ancho 320, alto 200. Colores: tinta (currentColor),
 * var(--c-o) (lo que va con x) y var(--c-i) (lo que va con y). Nunca carmín ni verde. geometria(datos) da las cajas de los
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
  const W = 320, H = 200, M = 4, TAM = 13;
  const n2 = T.n;
  const COLOR_OK = c => (c === 'o' || c === 'i' || c === 'f' ? c : null);
  function ponTexto(textos, x, y, txt, o = {}) {
    const tam = o.tam || TAM, peso = o.peso || 400, w = T.ancho(txt, tam, peso);
    const ancla = o.ancla || 'start', x0 = ancla === 'end' ? x - w : ancla === 'middle' ? x - w / 2 : x;
    textos.push({ txt: String(txt), x, y, x0, x1: x0 + w, y0: y - tam * 0.8, y1: y + tam * 0.25, tam, peso, ancla, color: COLOR_OK(o.color) });
  }
  const texto = t => `<text class="kit-txt" x="${n2(t.x)}" y="${n2(t.y)}" font-size="${t.tam}" fill="${T.color(t.color)}"${t.peso !== 400 ? ` font-weight="${t.peso}"` : ''}${t.ancla !== 'start' ? ` text-anchor="${t.ancla}"` : ''} style="font-variant-numeric:tabular-nums">${T.esc(t.txt)}</text>`;
  const rect = (x, y, w, h, o = {}) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${o.rx === undefined ? 3 : o.rx}" fill="${o.relleno ? T.color(o.color) : 'none'}"${o.relleno ? ` fill-opacity="${o.relleno}"` : ''} stroke="${T.color(o.color)}" stroke-width="${o.grosor || 1.6}"${o.discontinua ? ' stroke-dasharray="4 3"' : ''}/>`;
  const str = x => (x === undefined || x === null ? '' : String(x));

  // ---------- Íconos pequeños (16 × 16, con su esquina superior izquierda en x, y) ----------
  function icono(cosa, x, y, color) {
    const c = T.color(COLOR_OK(color));
    if (cosa === 'jugo') return `<path d="M${n2(x + 3)} ${n2(y + 3)}h10l-1.6 12h-6.8z" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="1.4"/><path d="M${n2(x + 10)} ${n2(y + 3)}l2-4" stroke="${c}" stroke-width="1.4"/>`;
    // Un pan con relleno (lector en frío, 3 dic: el triángulo de antes no se reconocía como sándwich): la tapa abombada,
    // la lechuga en zigzag, el relleno y la base del pan.
    if (cosa === 'sándwich') return `<path d="M${n2(x + 1)} ${n2(y + 7)}A7 5 0 0 1 ${n2(x + 15)} ${n2(y + 7)}Z" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="1.4"/>` +
      `<path d="M${n2(x + 1)} ${n2(y + 9)}l2 -1.5l2 1.5l2 -1.5l2 1.5l2 -1.5l2 1.5l2 -1.5" fill="none" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<rect x="${n2(x + 1.5)}" y="${n2(y + 10)}" width="13" height="2.2" rx="1" fill="${c}"/>` +
      `<rect x="${n2(x + 1)}" y="${n2(y + 13)}" width="14" height="3" rx="1.5" fill="${c}" fill-opacity="0.25" stroke="${c}" stroke-width="1.4"/>`;
    if (cosa === 'adulto' || cosa === 'niño') {
      const r = cosa === 'adulto' ? 3 : 2.4, alto = cosa === 'adulto' ? 0 : 3;
      return `<circle cx="${n2(x + 8)}" cy="${n2(y + 3 + alto + r)}" r="${r}" fill="${c}"/><path d="M${n2(x + 8 - r - 1.5)} ${n2(y + 16)}v-3a${r + 1.5} ${r + 1.5} 0 0 1 ${n2(2 * r + 3)} 0v3z" fill="${c}"/>`;
    }
    return '';
  }

  // ---------- Boletas ----------
  function geoBoletas(d) {
    const textos = [], boletas = (Array.isArray(d.boletas) && d.boletas.length ? d.boletas : [
      { lineas: [{ n: 2, cosa: 'jugo', color: 'o' }, { n: 1, cosa: 'sándwich', color: 'i' }], total: 'S/ 16' },
      { lineas: [{ n: 1, cosa: 'jugo', color: 'o' }, { n: 3, cosa: 'sándwich', color: 'i' }], total: 'S/ 18' }]).slice(0, 2);
    const negocio = str(d.negocio || 'Juguería');
    const cajas = boletas.map((b, i) => {
      const x0 = i ? 166 : 14, ancho = 140;
      ponTexto(textos, x0 + ancho / 2, 34, negocio, { ancla: 'middle', peso: 700, tam: 12 });
      ponTexto(textos, x0 + ancho / 2, 50, `Boleta ${i + 1}`, { ancla: 'middle', tam: 11 });
      (b.lineas || []).slice(0, 3).forEach((l, j) => {
        const y = 78 + j * 26, icon = ['jugo', 'sándwich', 'adulto', 'niño'].includes(l.cosa);
        ponTexto(textos, x0 + 12, y, `${str(l.n)} ×`, { peso: 700 });
        ponTexto(textos, x0 + (icon ? 56 : 36), y, str(l.cosa), { color: l.color });
      });
      ponTexto(textos, x0 + ancho - 10, 168, `Total: ${str(b.total)}`, { ancla: 'end', peso: 700 });
      return { x0, ancho, lineas: (b.lineas || []).slice(0, 3) };
    });
    return { tipo: 'boletas', d, textos, cajas };
  }
  function dibBoletas(g) {
    let s = '';
    for (const c of g.cajas) {
      const x0 = c.x0, x1 = c.x0 + c.ancho;
      let zig = `M${x0} 14H${x1}V180`;
      for (let k = 0; k < 10; k++) zig += `L${n2(x1 - (k + 0.5) * c.ancho / 10)} ${k % 2 ? 180 : 186}`;
      zig += `L${x0} 180Z`;
      s += `<path d="${zig}" fill="currentColor" fill-opacity="0.04" stroke="currentColor" stroke-width="1.4"/>`;
      s += T.linea(x0 + 8, 58, x1 - 8, 58, { grosor: 1, discontinua: true });
      s += T.linea(x0 + 8, 150, x1 - 8, 150, { grosor: 1, discontinua: true });
      c.lineas.forEach((l, j) => { s += icono(l.cosa, x0 + 34, 78 + j * 26 - 13, l.color); });
    }
    return s;
  }

  // ---------- Pizarra de un puesto ----------
  function geoPizarra(d) {
    const textos = [], renglones = (Array.isArray(d.renglones) && d.renglones.length ? d.renglones : [{ t: 'Pedido A', sub: '3 kg mango, 2 kg papaya: S/ 23' }]).slice(0, 3);
    ponTexto(textos, 160, 38, str(d.titulo || 'Frutas'), { ancla: 'middle', peso: 700, tam: 14 });
    const paso = renglones.length > 2 ? 44 : 56;
    renglones.forEach((r, j) => {
      const y = 70 + j * paso;
      ponTexto(textos, 30, y, str(r.t), { peso: 700, tam: 12 });
      ponTexto(textos, 30, y + 18, str(r.sub), { tam: 12.5 });
    });
    return { tipo: 'pizarra', d, textos };
  }
  function dibPizarra() {
    let s = rect(10, 12, 300, 176, { rx: 4, grosor: 5, relleno: 0.1 });               // marco de madera y fondo
    s += rect(10, 12, 300, 176, { rx: 4, grosor: 1 });
    s += T.linea(110, 188, 90, 196, { grosor: 2 }) + T.linea(210, 188, 230, 196, { grosor: 2 });   // patas del caballete
    s += `<rect x="268" y="176" width="22" height="5" rx="2" fill="currentColor" fill-opacity="0.5"/>`;   // la tiza
    return s;
  }

  // ---------- Cuaderno ----------
  function geoCuaderno(d) {
    const textos = [], renglones = (Array.isArray(d.renglones) && d.renglones.length ? d.renglones : ['Pedido']).slice(0, 5);
    if (d.titulo) ponTexto(textos, 48, 34, str(d.titulo), { peso: 700 });
    renglones.forEach((r, j) => ponTexto(textos, 48, 62 + j * 26, str(r), { tam: 12.5 }));
    return { tipo: 'cuaderno', d, textos };
  }
  function dibCuaderno() {
    let s = rect(14, 10, 292, 180, { rx: 6, relleno: 0.03, grosor: 1.4 });
    // Cinco renglones (66 a 170): el sexto caía en y = 196, fuera de la hoja (lector en frío, 3 dic: «una raya suelta»).
    for (let k = 0; k < 5; k++) s += T.linea(40, 66 + k * 26, 296, 66 + k * 26, { grosor: 0.6 });
    s += T.linea(42, 14, 42, 186, { grosor: 0.8, discontinua: true });                   // margen
    for (let k = 0; k < 9; k++) s += `<circle cx="22" cy="${24 + k * 19}" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/>`;   // espiral
    return s;
  }

  // ---------- Alcancía con monedas de S/ 1, S/ 2 y S/ 5 ----------
  const MONEDAS = [{ v: 'S/ 1', c: 'o', r: 16 }, { v: 'S/ 2', c: 'i', r: 15 }, { v: 'S/ 5', c: 'f', r: 18 }];
  function geoAlcancia(d) {
    const textos = [], renglones = (Array.isArray(d.renglones) && d.renglones.length ? d.renglones : ['Monedas']).slice(0, 3);
    MONEDAS.forEach((m, k) => ponTexto(textos, 70 + k * 90, 47, m.v, { ancla: 'middle', peso: 700, tam: 11, color: m.c }));
    renglones.forEach((r, j) => ponTexto(textos, 30, 110 + j * 26, str(r), { tam: 12.5 }));
    return { tipo: 'alcancia', d, textos };
  }
  function dibAlcancia() {
    let s = '';
    MONEDAS.forEach((m, k) => {
      const cx = 70 + k * 90;
      s += `<circle cx="${cx}" cy="43" r="${m.r + 6}" fill="${T.color(m.c)}" fill-opacity="0.1" stroke="${T.color(m.c)}" stroke-width="1.8"/>`;
      s += `<circle cx="${cx}" cy="43" r="${m.r + 2}" fill="none" stroke="${T.color(m.c)}" stroke-width="0.8"/>`;
    });
    s += rect(16, 84, 288, 106, { rx: 5, relleno: 0.03, grosor: 1.4 });
    return s;
  }

  // ---------- Corral visto desde arriba ----------
  const C_X0 = 30, C_Y0 = 22, C_W = 210, C_H = 140;   // recuadro donde cabe un corral de hasta 10 × 10
  const esc = (largo, ancho) => Math.min(C_W / Math.max(largo, 1), C_H / Math.max(ancho, 1), C_W / 10);
  function geoCorral(d) {
    const textos = [], largo = Math.max(1, Math.min(10, +d.largo || 7)), ancho = Math.max(1, Math.min(10, +d.ancho || 3));
    const e = esc(largo, ancho), w = largo * e, h = ancho * e;
    const x0 = C_X0, y0 = C_Y0 + (C_H - h) / 2;
    ponTexto(textos, x0 + w / 2, y0 + h + 28, str(d.rotuloLargo || ''), { ancla: 'middle', peso: 700, color: 'o' });
    ponTexto(textos, x0 + w + 12, y0 + h / 2 + 4, str(d.rotuloAncho || ''), { peso: 700, color: 'i' });
    if (d.centro && h >= 26 && w >= T.ancho(str(d.centro), 12, 400) + 8) ponTexto(textos, x0 + w / 2, y0 + h / 2 + 4, str(d.centro), { ancla: 'middle', tam: 12 });
    return { tipo: 'corral', d, textos, x0, y0, w, h, largo, ancho };
  }
  function dibCorral(g) {
    let s = rect(g.x0, g.y0, g.w, g.h, { rx: 1, grosor: 2, relleno: 0.05 });
    // la malla: rombos tenues sobre el borde
    s += `<rect x="${n2(g.x0)}" y="${n2(g.y0)}" width="${n2(g.w)}" height="${n2(g.h)}" fill="none" stroke="currentColor" stroke-width="5" stroke-opacity="0.18" stroke-dasharray="2 3"/>`;
    const postes = [];
    for (let k = 0; k <= g.largo; k++) postes.push([g.x0 + k * g.w / g.largo, g.y0], [g.x0 + k * g.w / g.largo, g.y0 + g.h]);
    for (let k = 1; k < g.ancho; k++) postes.push([g.x0, g.y0 + k * g.h / g.ancho], [g.x0 + g.w, g.y0 + k * g.h / g.ancho]);
    for (const [px, py] of postes) s += `<circle cx="${n2(px)}" cy="${n2(py)}" r="2.6" fill="currentColor"/>`;
    // cotas: el largo abajo (naranja) y el ancho a la derecha (turquesa)
    const yc = g.y0 + g.h + 12, xc = g.x0 + g.w + 6;
    s += `<path d="M${n2(g.x0)} ${yc}H${n2(g.x0 + g.w)}M${n2(g.x0)} ${yc - 4}v8M${n2(g.x0 + g.w)} ${yc - 4}v8" stroke="var(--c-o)" stroke-width="1.6" fill="none"/>`;
    s += `<path d="M${n2(xc)} ${n2(g.y0)}V${n2(g.y0 + g.h)}M${n2(xc - 4)} ${n2(g.y0)}h8M${n2(xc - 4)} ${n2(g.y0 + g.h)}h8" stroke="var(--c-i)" stroke-width="1.6" fill="none"/>`;
    return s;
  }

  const OBJETOS = {
    boletas: [geoBoletas, dibBoletas, g => `Dos boletas de ${g.d.negocio || 'una juguería'}: ${g.cajas.map((c, i) => `la ${i + 1} con ${c.lineas.map(l => `${l.n} ${l.cosa}`).join(' y ')}`).join('; ')}, cada una con su total.`],
    pizarra: [geoPizarra, dibPizarra, g => `Pizarra de un puesto con los pedidos escritos con tiza: ${(g.d.renglones || []).map(r => `${r.t}, ${r.sub}`).join('; ')}.`],
    cuaderno: [geoCuaderno, dibCuaderno, g => `Cuaderno con espiral y apuntes a mano: ${(g.d.renglones || []).join('; ')}.`],
    alcancia: [geoAlcancia, dibAlcancia, g => `Monedas de 1, 2 y 5 soles sobre una tarjeta con los datos del conteo: ${(g.d.renglones || []).join('; ')}.`],
    corral: [geoCorral, dibCorral, g => `Corral rectangular visto desde arriba, con postes y malla: largo ${g.largo} m y ancho ${g.ancho} m${g.d.centro ? `; ${g.d.centro}` : ''}.`],
  };
  const de = d => OBJETOS[(d && d.objeto) in OBJETOS ? d.objeto : 'boletas'];
  function geometria(datos) { return de(datos)[0](datos || {}); }
  function dibujar(datos, estado = {}) {
    const g = geometria(datos, estado);
    return T.svg(W, H, `<g class="kit-objeto" data-objeto="${g.tipo}" data-prueba="si">${de(datos)[1](g)}${g.textos.map(texto).join('')}</g>`, { alt: alt(datos) });
  }
  function alt(datos) { return de(datos)[2](geometria(datos)); }
  function cabe(datos) {
    return geometria(datos).textos.every(q => q.x0 >= M - 1e-9 && q.y0 >= M - 1e-9 && q.x1 <= W - M + 1e-9 && q.y1 <= H - M + 1e-9);
  }
  return { id: 'alg-sistema', dibujar, alt, geometria, cabe, constantes: { W, H, M, esc, C_W, C_H } };
});
