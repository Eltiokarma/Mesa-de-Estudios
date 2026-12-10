/*
 * Pieza «quim-acidos» (10 dic 2026, etapa 16 de química, «Ácidos y bases»): los objetos de la primera pantalla de las
 * ideas. Son dibujo de prueba (data-prueba; Gerson decide después si los reemplaza, docs/plan-calidad.md M4).
 *
 * Afirmación de la figura: un ácido o una base es algo que se tiene delante (un limón, un jabón, un frasco con su
 * etiqueta, un vaso donde se mide el pH), antes de ser una fórmula.
 *
 * Una vista, «objeto», con tres objetos:
 *   limon:   medio limón (lo ácido de la cocina) y una barra de jabón con espuma (lo básico), sobre la mesa.
 *   frascos: de uno a tres frascos de laboratorio iguales, cada uno con su etiqueta de una o dos líneas:
 *            { etiquetas: [{ t: 'HCl', s: '0,001 mol/L' }, …] }. No se ve cuánto ácido hay ni qué tan fuerte es: lo dice
 *            solo la etiqueta. Cada línea cabe en 80 px (unas 11 letras a 14 px; la prueba lo mide).
 *   medidor: un medidor de pH de mesa con su pantalla ({ lectura: 'pH 3' | '?' }) y su electrodo dentro de un vaso.
 * Todo en tinta (currentColor, con tonos por opacidad): aquí no hay partículas ni variables. La lectura del medidor va en
 * tinta también; el color de la variable lo pone la unidad en su texto.
 *
 * datos = { vista: 'objeto', objeto, titulo, nombre, etiquetas, lectura, alt }. estado = { corte } (no cambia nada).
 * Función pura: sin ids, sin azar, sin reloj. Ancho 320, alto 176.
 * geometria(datos) → { W, H, M, textos, dentro, objetos }: las cajas con las mismas cuentas del dibujo, para la prueba
 * numérica de encuadre y rótulos (docs/molde-unidad.md §6).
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
  const W = 320, M = 4, n = T.n, ALTO = 176;
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;
  const caja = (que, x0, y0, x1, y1) => ({ que, x0, y0, x1, y1 });
  const cajaTexto = (txt, x, base, tam, peso, ancla = 'middle') => {
    const xx = T.encajar(x, txt, ancla, { tam, peso, min: M, max: W - M }), w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    return { que: 'texto', txt, x0, x1: x0 + w, y0: base - 0.78 * tam, y1: base + 0.22 * tam };
  };
  const rot = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ min: M, max: W - M }, o));
  const mesa = (a, b, y = 147) => `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" ${tinta(2)}/>`;

  // ---------- Medio limón y jabón ----------
  function limon() {
    const cx = 100, cy = 104, r = 40;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" fill-opacity="0.1" ${tinta(2.4)}/><circle cx="${cx}" cy="${cy}" r="${r - 7}" fill="var(--card)" ${tinta(1.2)}/>`;
    for (let k = 0; k < 8; k++) { const a = Math.PI * k / 4; s += `<path d="M${cx} ${cy}L${n(cx + (r - 8) * Math.cos(a))} ${n(cy + (r - 8) * Math.sin(a))}" ${tinta(1.1)}/>`; }
    s += `<circle cx="${cx}" cy="${cy}" r="3" fill="currentColor"/>`;
    // La barra de jabón con tres burbujas de espuma.
    s += `<rect x="186" y="108" width="92" height="38" rx="10" fill="currentColor" fill-opacity="0.14" ${tinta(2.2)}/><rect x="200" y="118" width="64" height="18" rx="6" fill="none" ${tinta(1.1)}/>`;
    for (const [x, y, q] of [[204, 96, 9], [222, 88, 6], [236, 98, 7]]) s += `<circle cx="${x}" cy="${y}" r="${q}" fill="var(--card)" ${tinta(1.4)}/>`;
    return s + mesa(36, 296);
  }
  // ---------- Frascos de laboratorio con etiqueta ----------
  const CENTROS = { 1: [160], 2: [90, 230], 3: [54, 160, 266] };
  const etiquetasDe = d => (Array.isArray(d.etiquetas) && d.etiquetas.length ? d.etiquetas.slice(0, 3) : [{ t: '?' }]);
  function frascos(d) {
    const et = etiquetasDe(d), cs = CENTROS[et.length];
    let s = '';
    et.forEach((e, i) => {
      const cx = cs[i];
      s += `<path d="M${cx - 12} 52V62Q${cx - 46} 66 ${cx - 46} 82V140Q${cx - 46} 146 ${cx - 40} 146H${cx + 40}Q${cx + 46} 146 ${cx + 46} 140V82Q${cx + 46} 66 ${cx + 12} 62V52Z" fill="currentColor" fill-opacity="0.07" ${tinta(2)}/>`;
      s += `<rect x="${cx - 15}" y="40" width="30" height="12" rx="3" fill="currentColor" fill-opacity="0.4" ${tinta(1.4)}/>`;
      s += `<rect x="${cx - 42}" y="84" width="84" height="${e.s ? 48 : 30}" rx="3" fill="var(--card)" ${tinta(1.2)}/>`;
      s += rot(cx, e.s ? 104 : 105, e.t, { ancla: 'middle', tam: 14, peso: 700 });
      if (e.s) s += rot(cx, 124, e.s, { ancla: 'middle', tam: 14 });
    });
    return s + mesa(Math.max(8, cs[0] - 60), Math.min(312, cs[cs.length - 1] + 60));
  }
  // ---------- Medidor de pH ----------
  function medidor(d) {
    let s = `<rect x="36" y="78" width="120" height="68" rx="8" fill="currentColor" fill-opacity="0.08" ${tinta(2)}/><rect x="48" y="88" width="96" height="30" rx="4" fill="var(--card)" ${tinta(1.4)}/>`;
    s += rot(96, 109, d.lectura || '?', { ancla: 'middle', tam: 16, peso: 700 });
    s += `<circle cx="60" cy="132" r="4" fill="currentColor" fill-opacity="0.5"/><circle cx="76" cy="132" r="4" fill="none" ${tinta(1.2)}/>`;
    // El cable y el electrodo dentro del vaso.
    s += `<path d="M156 96Q196 40 236 58" fill="none" ${tinta(1.6)}/><rect x="231" y="56" width="10" height="72" rx="4" fill="currentColor" fill-opacity="0.3" ${tinta(1.4)}/>`;
    s += `<path d="M206 146L202 76H270L266 146Z" fill="none" ${tinta(2)}/><path d="M204 100H268L266 145H206Z" fill="currentColor" fill-opacity="0.1"/><path d="M204 100H268" ${tinta(1.2)}/>`;
    return s + mesa(20, 300);
  }
  const OBJETOS = { limon, frascos, medidor };
  const NOMBRE_OBJ = {
    limon: () => 'Medio limón, con sus gajos a la vista, y una barra de jabón con espuma, sobre una mesa',
    frascos: d => { const et = etiquetasDe(d); return `${et.length === 1 ? 'Un frasco de laboratorio tapado, con la etiqueta' : `${et.length === 2 ? 'Dos' : 'Tres'} frascos de laboratorio iguales y tapados, con las etiquetas`} ${et.map(e => `«${e.t}${e.s ? `, ${e.s}` : ''}»`).join(', ')}`; },
    medidor: d => `Un medidor de pH de mesa con su electrodo dentro de un vaso; la pantalla marca ${d.lectura || '?'}`,
  };
  function cajasObjeto(d) {
    if (d.objeto === 'limon') return [caja('limón', 60, 64, 140, 148), caja('jabón', 186, 79, 278, 148)];
    if (d.objeto === 'medidor') return [caja('medidor', 36, 78, 156, 148), caja('vaso', 202, 44, 270, 148)];
    const cs = CENTROS[etiquetasDe(d).length];
    return cs.map((cx, i) => caja(`frasco ${i + 1}`, cx - 46, 40, cx + 46, 148));
  }
  function dentroDe(d) {
    if (d.objeto === 'medidor') return [Object.assign(cajaTexto(d.lectura || '?', 96, 109, 16, 700), { marco: [48, 88, 144, 118] })];
    if (d.objeto !== 'frascos') return [];
    const et = etiquetasDe(d), cs = CENTROS[et.length], out = [];
    et.forEach((e, i) => {
      const marco = [cs[i] - 42, 84, cs[i] + 42, e.s ? 132 : 114];
      out.push(Object.assign(cajaTexto(e.t, cs[i], e.s ? 104 : 105, 14, 700), { marco }));
      if (e.s) out.push(Object.assign(cajaTexto(e.s, cs[i], 124, 14, 400), { marco }));
    });
    return out;
  }
  function alt(d) { return d.alt || `${NOMBRE_OBJ[d.objeto](d)}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`; }
  function dibujar(d) {
    if (!OBJETOS[d.objeto]) throw new Error(`quim-acidos: objeto desconocido «${d.objeto}»`);
    let s = '';
    if (d.titulo) s += rot(W / 2, 18, d.titulo, { ancla: 'middle', peso: 700, tam: 16 });
    s += `<g class="kit-objeto" data-objeto="${T.esc(d.objeto)}" data-prueba="si">${OBJETOS[d.objeto](d)}</g>`;
    if (d.nombre) s += rot(W / 2, ALTO - 8, d.nombre, { ancla: 'middle', tam: 15, peso: 600 });
    return T.svg(W, ALTO, s, { alt: alt(d) });
  }
  function geometria(d) {
    const textos = [];
    if (d.titulo) textos.push(cajaTexto(d.titulo, W / 2, 18, 16, 700));
    if (d.nombre) textos.push(cajaTexto(d.nombre, W / 2, ALTO - 8, 15, 600));
    return { W, H: ALTO, M, textos, dentro: dentroDe(d), objetos: cajasObjeto(d) };
  }
  return { id: 'quim-acidos', dibujar, alt, geometria, constantes: { W, M, ALTO }, OBJETOS: Object.keys(OBJETOS) };
});
