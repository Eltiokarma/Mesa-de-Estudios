/*
 * Pieza «quim-liquidos» (3 dic 2026, etapa 12 de química, «Líquidos, sólidos y cambios de estado»): los objetos de la
 * primera pantalla de cada idea y cuatro esquemas de la unidad. Los objetos son dibujo de prueba (data-prueba; Gerson
 * decide después si los reemplaza, docs/plan-calidad.md M4).
 *
 * Cinco vistas:
 *   objeto:   `objeto`: 'olla' (olla que hierve en la cocina y un plato con cubos de hielo), 'salero' (salero con granos de
 *             sal y un vaso roto), 'tubos' (vaso con agua y tres tubitos de vidrio de distinto grosor), 'frasco' (frasco
 *             cerrado con agua en el fondo), 'extintor' (extintor de CO₂ con su bocina), 'ropa' (ropa tendida en un
 *             cordel), 'piel' (los jalones de una molécula del medio y una de la superficie), 'miel' (miel y agua que
 *             caen de una cuchara); `etiqueta` (solo 'extintor'), `nombre` debajo y `titulo` arriba.
 *   ciclo:    los tres estados en fila (sólido, líquido, gas) y los seis cambios con su nombre: arriba los que ganan
 *             calor, abajo los que lo pierden, y los dos arcos de la sublimación. `pide`: el id del cambio que va con «?»;
 *             `marca`: el id que se resalta; `solo`: lista de ids que se ven (los demás no se dibujan).
 *   capilar:  de 1 a 3 paneles, cada uno un vaso con un tubo: { liquido, r (mm), h (mm; negativa si baja), rotulo,
 *             oculto, desde }. La subida va a escala (2 px por mm) desde el nivel de afuera; el ancho del tubo es proporcional a r.
 *   frascos:  dos frascos cerrados con líquido en el fondo: { V (rótulo), alto (0..1), vapor (cuántos puntos de vapor, o
 *             null para un «?»), rotulo (arriba) }. Los puntos van en filas parejas por todo el espacio del vapor.
 *   mapa:     esquema de un diagrama de fases (no a escala, lo dice): `sustancia` 'agua' (la curva de fusión se inclina a
 *             la izquierda) o 'co2' (a la derecha); `puntos` [{ u, w, rotulo, desde }] en coordenadas del esquema (0..1);
 *             `recta` { w, rotulo, desde } (presión fija, punteada); `flecha` { de: [u, w], a: [u, w], desde };
 *             `marcasT` [[texto, u]] y `marcasP` [[texto, w]] (valores en los ejes); `regiones` (true: nombra las tres);
 *             `triple`, `critico` (el corte desde el que se ven sus puntos con nombre); `sinFusion` (true: sin la curva
 *             entre sólido y líquido, para una pregunta sobre ella).
 * Colores: los objetos, el ciclo y los frascos en tinta; en el mapa y en el capilar solo las letras de los ejes llevan su
 * color (T carmín, P naranja), como en toda la unidad. Nada usa la paleta de elementos.
 *
 * datos = { vista, …, alt }. estado = { corte }. Función pura: sin ids, sin azar, sin reloj. Ancho 320.
 * geometria(datos, estado) → { W, H, M, textos, objetos, dentro }: las cajas con las mismas cuentas del dibujo, para la
 * prueba numérica de encuadre y rótulos (docs/molde-unidad.md §6).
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
  const W = 320, M = 4, n = T.n, ALTO_OBJ = 176;
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;
  const caja = (que, x0, y0, x1, y1) => ({ que, x0, y0, x1, y1 });
  const cajaTexto = (txt, x, base, tam, peso, ancla = 'middle') => {
    const w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    return { que: 'texto', txt, x0, x1: x0 + w, y0: base - 0.78 * tam, y1: base + 0.22 * tam };
  };
  const ve = (o, corte) => !(o && o.desde && corte < o.desde);

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  function olla() {
    // La hornilla, la olla con su asa y la tapa corrida, el vapor que sube; al lado, un plato con tres cubos de hielo.
    let s = `<path d="M60 146H180" ${tinta(3)}/><path d="M72 140H168" ${tinta(1.4)}/>`;
    s += `<path d="M76 138V92H164V138Z" fill="currentColor" fill-opacity="0.08" ${tinta(2)}/><path d="M64 98H76M164 98H176" ${tinta(3)}/>`;
    s += `<path d="M80 104H160" ${tinta(1.2)}/>`;
    for (const [x, y] of [[96, 124], [112, 116], [130, 128], [146, 118], [120, 132]]) s += `<circle cx="${x}" cy="${y}" r="3" fill="none" ${tinta(1.1)}/>`;
    s += `<path d="M84 90L150 80" ${tinta(2.6)}/><path d="M114 84V78" ${tinta(2.4)}/>`;
    for (const x of [92, 110, 158]) s += `<path d="M${x} 74Q${x - 6} 64 ${x} 56T${x} 38" fill="none" ${tinta(1.3)}/>`;
    s += `<path d="M200 146H286" ${tinta(2.4)}/><path d="M206 146Q243 156 280 146" fill="none" ${tinta(1.4)}/>`;
    for (const [x, y] of [[212, 128], [234, 130], [256, 127]]) s += `<rect x="${x}" y="${y}" width="16" height="16" rx="2" fill="currentColor" fill-opacity="0.12" ${tinta(1.5)}/>`;
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function salero() {
    // Un salero con tapa agujereada, granos cúbicos de sal sobre la mesa y, a la derecha, un vaso con una rotura curva.
    let s = `<path d="M70 146V70Q70 58 82 58H110Q122 58 122 70V146Z" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    s += `<path d="M74 58Q74 44 96 44Q118 44 118 58" fill="currentColor" fill-opacity="0.25" ${tinta(1.6)}/>`;
    for (const x of [88, 96, 104]) s += `<circle cx="${x}" cy="50" r="1.6" fill="var(--card)"/>`;
    for (const [x, y] of [[134, 140], [144, 141], [140, 134], [152, 140]]) s += `<rect x="${x}" y="${y}" width="5" height="5" fill="currentColor" fill-opacity="0.6" ${tinta(0.8)}/>`;
    s += `<path d="M196 146L190 64H250L244 146Z" fill="currentColor" fill-opacity="0.05" ${tinta(2)}/>`;
    s += `<path d="M190 64Q206 84 214 72Q224 96 234 80Q242 92 250 64" fill="var(--card)" ${tinta(1.4)}/>`;
    s += `<path d="M262 146Q268 132 276 140Q280 130 288 144" fill="none" ${tinta(1.3)}/>`;
    s += `<line x1="40" y1="147" x2="296" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function tubos() {
    // Un vaso con agua y tres tubitos de vidrio de distinto grosor: el agua sube más en el más delgado.
    let s = `<path d="M90 66V146H230V66" fill="none" ${tinta(2)}/><path d="M92 112H228V145H92Z" fill="currentColor" fill-opacity="0.14"/>`;
    s += `<line x1="92" y1="112" x2="228" y2="112" ${tinta(1.2)}/>`;
    const T3 = [[122, 16, 100], [160, 10, 86], [196, 5, 64]];
    for (const [x, w, tope] of T3) {
      s += `<rect x="${x - w / 2}" y="${tope - 4 > 30 ? 30 : tope - 4}" width="${w}" height="${140 - 30}" fill="var(--card)" ${tinta(1.4)}/>`;
      s += `<rect x="${x - w / 2 + 1}" y="${tope}" width="${w - 2}" height="${140 - tope}" fill="currentColor" fill-opacity="0.2"/>`;
    }
    s += `<line x1="60" y1="147" x2="260" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function frasco() {
    // Un frasco de vidrio cerrado con su tapa de rosca, agua en el fondo y algunas moléculas de vapor arriba.
    let s = `<path d="M124 146V64Q124 56 132 56H188Q196 56 196 64V146Z" fill="currentColor" fill-opacity="0.04" ${tinta(2)}/>`;
    s += `<rect x="128" y="40" width="64" height="16" rx="3" fill="currentColor" fill-opacity="0.35" ${tinta(1.6)}/>`;
    s += `<path d="M126 120H194V145H126Z" fill="currentColor" fill-opacity="0.18"/><line x1="126" y1="120" x2="194" y2="120" ${tinta(1.2)}/>`;
    for (const [x, y] of [[140, 76], [170, 70], [156, 96], [184, 100], [136, 106]]) s += `<circle cx="${x}" cy="${y}" r="2.6" fill="none" ${tinta(1.1)}/>`;
    s += `<line x1="80" y1="147" x2="240" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function extintor() {
    // Un extintor parado: cilindro, válvula con su palanca, manguera y la bocina negra del CO₂.
    let s = `<path d="M136 146V62Q136 46 156 46Q176 46 176 62V146Z" fill="currentColor" fill-opacity="0.1" ${tinta(2)}/>`;
    s += `<rect x="150" y="32" width="12" height="14" rx="2" fill="currentColor" fill-opacity="0.35" ${tinta(1.6)}/>`;
    s += `<path d="M162 36L184 28" ${tinta(3)}/><path d="M150 38Q118 38 112 70T108 112" fill="none" ${tinta(1.8)}/>`;
    s += `<path d="M100 112L116 112L122 140L94 140Z" fill="currentColor" fill-opacity="0.55" ${tinta(1.6)}/>`;
    s += `<line x1="70" y1="147" x2="250" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function ropa() {
    // Dos postes, un cordel, un polo y una toalla colgados, y el sol arriba a la derecha.
    let s = `<path d="M50 146V44M270 146V44" ${tinta(3)}/><path d="M50 50Q160 66 270 50" fill="none" ${tinta(1.4)}/>`;
    s += `<path d="M84 56L72 66L80 74L86 70V118H124V70L130 74L138 66L126 56Q114 62 105 62Q96 62 84 56Z" fill="currentColor" fill-opacity="0.08" ${tinta(1.8)}/>`;
    s += `<path d="M168 59V116H222V58" fill="currentColor" fill-opacity="0.12" ${tinta(1.8)}/><path d="M168 106H222" ${tinta(1)}/>`;
    // El sol: un círculo con ocho rayos (3 dic: sin rayos, el lector en frío no lo reconocía).
    s += `<circle cx="252" cy="36" r="7" fill="currentColor" fill-opacity="0.15" ${tinta(1.6)}/>`;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), si = Math.sin(a); s += `<path d="M${n(252 + 9.5 * c)} ${n(36 + 9.5 * si)}L${n(252 + 13 * c)} ${n(36 + 13 * si)}" ${tinta(1.4)}/>`; }
    s += `<line x1="30" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  // La «piel» del agua (3 dic): un trozo de agua con su superficie; una molécula del medio, jalada por sus vecinas hacia
  // los cuatro lados, y una de la superficie, jalada solo hacia abajo y a los lados.
  function piel() {
    let s = `<path d="M60 70H260V146H60Z" fill="currentColor" fill-opacity="0.1"/><path d="M60 70H260" ${tinta(2.4)}/><path d="M60 70V146H260V70" fill="none" ${tinta(1.4)}/>`;
    const flecha = (x, y, dx, dy) => `<path d="M${x + 8 * dx} ${y + 8 * dy}L${x + 26 * dx} ${y + 26 * dy}" ${tinta(1.8)}/>`
      + `<path d="M${x + 26 * dx - 5 * dx - 4 * dy} ${y + 26 * dy - 5 * dy + 4 * dx}L${x + 26 * dx} ${y + 26 * dy}L${x + 26 * dx - 5 * dx + 4 * dy} ${y + 26 * dy - 5 * dy - 4 * dx}" fill="none" ${tinta(1.8)}/>`;
    const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="currentColor" fill-opacity="0.55" ${tinta(1.4)}/>`;
    s += mol(110, 76) + flecha(110, 76, 0, 1) + flecha(110, 76, -1, 0) + flecha(110, 76, 1, 0);
    s += mol(210, 112) + flecha(210, 112, 0, 1) + flecha(210, 112, 0, -1) + flecha(210, 112, -1, 0) + flecha(210, 112, 1, 0);
    s += T.rotulo(110, 50, 'en la superficie', { ancla: 'middle', tam: 13, min: M, max: W - M });
    s += T.rotulo(210, 60, 'en el medio', { ancla: 'middle', tam: 13, min: M, max: W - M });
    return s;
  }
  // Viscosidad (3 dic): dos cucharas inclinadas; de la miel cae un hilo grueso que se amontona, del agua caen gotas.
  function miel() {
    let s = '';
    const cuchara = x => `<ellipse cx="${x}" cy="46" rx="20" ry="9" fill="currentColor" fill-opacity="0.08" ${tinta(1.8)}/><path d="M${x - 20} 44L${x - 62} 30" ${tinta(3)}/>`;
    s += cuchara(118) + `<path d="M124 54Q128 90 126 128" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-opacity="0.55"/>`;
    s += `<path d="M104 146Q126 120 148 146Z" fill="currentColor" fill-opacity="0.55" ${tinta(1.2)}/>`;
    s += cuchara(236);
    for (const y of [66, 88, 110, 130]) s += `<path d="M242 ${y - 5}Q238 ${y + 2} 242 ${y + 4}Q246 ${y + 2} 242 ${y - 5}Z" fill="currentColor" fill-opacity="0.2" ${tinta(1.1)}/>`;
    s += `<path d="M222 146Q242 142 262 146" fill="none" ${tinta(1.2)}/>`;
    s += T.rotulo(144, 80, 'miel', { peso: 600, tam: 14 }) + T.rotulo(258, 80, 'agua', { peso: 600, tam: 14, max: W - M });
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  const OBJETOS = { olla, salero, tubos, frasco, extintor, ropa, piel, miel };
  const CAJA_OBJ = { olla: [40, 37, 290, 152], salero: [40, 43, 296, 148], tubos: [60, 29, 260, 148], frasco: [80, 39, 240, 148],
    extintor: [70, 27, 250, 148], ropa: [30, 23, 290, 148], piel: [56, 38, 264, 148], miel: [40, 26, 292, 152] };
  const ETQ = { extintor: [138, 84, 174, 104] };
  function etiquetaDe(d) {
    const r = ETQ[d.objeto];
    if (!r || !d.etiqueta) return null;
    const [x0, y0, x1, y1] = r, tam = 14;
    return { x0, y0, x1, y1, cx: (x0 + x1) / 2, base: (y0 + y1) / 2 + tam * 0.34, tam };
  }
  function dibujarObjeto(d) {
    let s = '';
    if (d.titulo) s += T.rotulo(W / 2, 18, d.titulo, { ancla: 'middle', peso: 700, tam: 16, min: M, max: W - M });
    s += `<g class="kit-objeto" data-objeto="${T.esc(d.objeto)}" data-prueba="si">${OBJETOS[d.objeto](d)}`;
    const e = etiquetaDe(d);
    if (e) {
      s += `<rect class="kit-etiqueta" x="${e.x0}" y="${e.y0}" width="${e.x1 - e.x0}" height="${e.y1 - e.y0}" rx="3" fill="var(--card)" ${tinta(1.4)}/>`;
      s += T.rotulo(e.cx, e.base, d.etiqueta, { ancla: 'middle', peso: 700, tam: e.tam, familia: T.SERIF });
    }
    s += '</g>';
    if (d.nombre) s += T.rotulo(W / 2, ALTO_OBJ - 8, d.nombre, { ancla: 'middle', tam: 15, peso: 600, min: M, max: W - M });
    return T.svg(W, ALTO_OBJ, s, { alt: alt(d) });
  }
  function geometriaObjeto(d) {
    const textos = [], [x0, y0, x1, y1] = CAJA_OBJ[d.objeto], e = etiquetaDe(d), dentro = [];
    if (d.titulo) textos.push(cajaTexto(d.titulo, W / 2, 18, 16, 700));
    if (d.nombre) textos.push(cajaTexto(d.nombre, W / 2, ALTO_OBJ - 8, 15, 600));
    if (e) dentro.push(Object.assign(cajaTexto(d.etiqueta, e.cx, e.base, e.tam, 700), { marco: [e.x0, e.y0, e.x1, e.y1] }));
    return { W, H: ALTO_OBJ, M, textos, objetos: [caja(d.objeto, x0, y0, x1, Math.min(y1, ALTO_OBJ - 22))], dentro };
  }

  // ---------- Vista «ciclo» ----------
  const ALTO_CICLO = 252;
  const CAJAS_C = { solido: [6, 100, 82, 136, 'Sólido'], liquido: [122, 100, 198, 136, 'Líquido'], gas: [238, 100, 314, 136, 'Gas'] };
  const CAMBIOS = {
    fusion: { nombre: 'fusión', de: [84, 110], a: [120, 110], txt: [102, 95] },
    vaporizacion: { nombre: 'vaporización', de: [200, 110], a: [236, 110], txt: [218, 95] },
    solidificacion: { nombre: 'solidificación', de: [120, 127], a: [84, 127], txt: [102, 155] },
    condensacion: { nombre: 'condensación', de: [236, 127], a: [200, 127], txt: [218, 155] },
    sublimacion: { nombre: 'sublimación', arco: [20, 99, 160, -30, 300, 99], txt: [160, 22] },
    inversa: { nombre: 'sublimación inversa', arco: [300, 137, 160, 280, 20, 137], txt: [160, 244] },
  };
  const CAMBIOS_ORDEN = Object.keys(CAMBIOS);
  const textoCambio = (d, k) => (d.pide === k ? '?' : CAMBIOS[k].nombre);
  const veCambio = (d, k) => !d.solo || d.solo.includes(k);
  function dibujarCiclo(d) {
    let s = '';
    for (const k of Object.keys(CAJAS_C)) {
      const [x0, y0, x1, y1, t] = CAJAS_C[k];
      s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="6" fill="currentColor" fill-opacity="0.06" ${tinta(1.8)}/>`;
      s += T.rotulo((x0 + x1) / 2, (y0 + y1) / 2 + 5, t, { ancla: 'middle', peso: 700, tam: 15 });
    }
    for (const k of CAMBIOS_ORDEN) {
      if (!veCambio(d, k)) continue;
      const c = CAMBIOS[k], g = d.marca === k ? 3.2 : 1.6;
      if (c.arco) {
        const [x1, y1, cx, cy, x2, y2] = c.arco, ang = Math.atan2(y2 - cy, x2 - cx);
        const fx = x2 - Math.cos(ang) * 9, fy = y2 - Math.sin(ang) * 9;
        s += `<g class="kit-cambio" data-cambio="${k}"><path d="M${x1} ${y1}Q${cx} ${cy} ${n(fx)} ${n(fy)}" fill="none" ${tinta(g)}/>`;
        const L = 10 + g, A = 5 + g / 2, ca = Math.cos(ang), sa = Math.sin(ang), p = (dx, dy) => `${n(x2 + dx * ca - dy * sa)} ${n(y2 + dx * sa + dy * ca)}`;
        s += `<path d="M${p(0, 0)}L${p(-L, A)}L${p(-L, -A)}Z" fill="currentColor" ${tinta(g)}/></g>`;
      } else s += `<g class="kit-cambio" data-cambio="${k}">${T.flecha(c.de[0], c.de[1], c.a[0], c.a[1], { grosor: g })}</g>`;
      s += T.rotulo(c.txt[0], c.txt[1], textoCambio(d, k), { ancla: 'middle', peso: d.marca === k || d.pide === k ? 700 : 500, tam: 14, min: M, max: W - M });
    }
    return T.svg(W, ALTO_CICLO, s, { alt: alt(d) });
  }
  function geometriaCiclo(d) {
    const textos = [], objetos = [];
    for (const k of Object.keys(CAJAS_C)) { const [x0, y0, x1, y1] = CAJAS_C[k]; objetos.push(caja(k, x0, y0, x1, y1)); }
    for (const k of CAMBIOS_ORDEN) if (veCambio(d, k)) {
      const c = CAMBIOS[k], t = textoCambio(d, k), peso = d.marca === k || d.pide === k ? 700 : 500;
      textos.push(cajaTexto(t, Math.max(M + T.ancho(t, 14, peso) / 2, Math.min(W - M - T.ancho(t, 14, peso) / 2, c.txt[0])), c.txt[1], 14, peso));
    }
    return { W, H: ALTO_CICLO, M, textos, objetos, dentro: [] };
  }

  // ---------- Vista «capilar» ----------
  const ESC_MM = 2, Y_NIVEL = 162, Y_FONDO = 194, Y_TOPE = 34, ALTO_CAP = 240;
  // El ancho del tubo es proporcional a su radio (3 dic: con el tope de antes, 1,5 mm y 2 mm se veían iguales).
  const anchoTubo = r => Math.max(4, 13 * Math.min(2, r));
  const nombreLiq = { agua: 'agua', etanol: 'etanol', glicerina: 'glicerina', mercurio: 'mercurio', aceite: 'aceite' };
  function panelesDe(d) {
    const ps = (d.paneles || []).slice(0, 3), k = Math.max(1, ps.length), ancho = (W - 2 * M) / k;
    return ps.map((p, i) => {
      const x0 = M + i * ancho, x1 = x0 + ancho, cx = (x0 + x1) / 2, w = anchoTubo(p.r);
      const h = Math.max(-14, Math.min(60, p.h || 0)), yCol = Y_NIVEL - ESC_MM * h;
      return Object.assign({}, p, { x0, x1, cx, w, yCol });
    });
  }
  function dibujarCapilar(d, estado = {}) {
    const corte = estado.corte || 0;
    let s = '';
    for (const p of panelesDe(d)) {
      if (!ve(p, corte)) continue;
      const vx0 = p.x0 + 10, vx1 = p.x1 - 10, hg = p.liquido === 'mercurio' ? 0.5 : 0.16;
      s += `<path d="M${n(vx0)} ${Y_NIVEL - 22}V${Y_FONDO}H${n(vx1)}V${Y_NIVEL - 22}" fill="none" ${tinta(2)}/>`;
      s += `<rect x="${n(vx0 + 1)}" y="${Y_NIVEL}" width="${n(vx1 - vx0 - 2)}" height="${Y_FONDO - Y_NIVEL - 1}" fill="currentColor" fill-opacity="${hg}"/>`;
      s += `<line x1="${n(vx0 + 1)}" y1="${Y_NIVEL}" x2="${n(vx1 - 1)}" y2="${Y_NIVEL}" ${tinta(1.1)}/>`;
      // El tubo: vidrio hasta Y_TOPE; adentro, el líquido hasta su columna (con menisco hacia abajo si moja, hacia arriba si no).
      const tx0 = p.cx - p.w / 2, tx1 = p.cx + p.w / 2;
      s += `<rect x="${n(tx0)}" y="${Y_TOPE}" width="${n(p.w)}" height="${Y_FONDO - 6 - Y_TOPE}" fill="var(--card)" ${tinta(1.4)}/>`;
      if (!p.oculto) {
        const moja = p.liquido !== 'mercurio', y = p.yCol, curva = moja ? y + p.w / 4 : y - p.w / 4;
        s += `<path class="kit-columna" d="M${n(tx0 + 1)} ${Y_FONDO - 7}V${n(y)}Q${n(p.cx)} ${n(curva)} ${n(tx1 - 1)} ${n(y)}V${Y_FONDO - 7}Z" fill="currentColor" fill-opacity="${hg + 0.06}"/>`;
        s += `<line x1="${n(p.x0 + 6)}" y1="${Y_NIVEL}" x2="${n(p.x1 - 6)}" y2="${Y_NIVEL}" stroke="currentColor" stroke-width="1" stroke-dasharray="3 3" stroke-opacity="0.6"/>`;
      }
      if (p.rotulo) s += T.rotulo(p.cx, 22, p.oculto ? '?' : p.rotulo, { ancla: 'middle', peso: 700, tam: 15, min: p.x0 + 2, max: p.x1 - 2 });
      s += T.rotulo(p.cx, 214, nombreLiq[p.liquido] || String(p.liquido), { ancla: 'middle', peso: 600, tam: 14, min: p.x0 + 2, max: p.x1 - 2 });
      s += T.rotulo(p.cx, 231, `r = ${String(p.r).replace('.', ',')} mm`, { ancla: 'middle', tam: 14, min: p.x0 + 2, max: p.x1 - 2 });
    }
    return T.svg(W, ALTO_CAP, s, { alt: alt(d) });
  }
  function geometriaCapilar(d, estado = {}) {
    const corte = estado.corte || 0, textos = [], objetos = [];
    for (const p of panelesDe(d)) {
      if (!ve(p, corte)) continue;
      if (p.rotulo) textos.push(cajaTexto(p.oculto ? '?' : p.rotulo, p.cx, 22, 15, 700));
      textos.push(cajaTexto(nombreLiq[p.liquido] || String(p.liquido), p.cx, 214, 14, 600));
      textos.push(cajaTexto(`r = ${String(p.r).replace('.', ',')} mm`, p.cx, 231, 14, 400));
      objetos.push(caja('vaso', p.x0 + 9, Math.min(Y_TOPE, Y_NIVEL - 22), p.x1 - 9, Y_FONDO + 1));
    }
    return { W, H: ALTO_CAP, M, textos, objetos, dentro: [] };
  }

  // ---------- Vista «frascos» ----------
  const ALTO_FR = 214, FR_BASE = 180, FR_MAX = 130;
  function frascosDe(d) {
    const fs = (d.frascos || []).slice(0, 2), k = Math.max(1, fs.length), ancho = (W - 2 * M) / k;
    return fs.map((f, i) => {
      const cx = M + ancho * (i + 0.5), w = Math.min(96, ancho - 40), alto = Math.max(40, FR_MAX * Math.min(1, f.alto || 1));
      const x0 = cx - w / 2, x1 = cx + w / 2, y0 = FR_BASE - alto, yLiq = FR_BASE - 16;
      return Object.assign({}, f, { cx, w, x0, x1, y0, yLiq });
    });
  }
  function puntosVapor(f) {
    const k = Math.max(0, Math.round(f.vapor || 0)), out = [];
    if (!k) return out;
    const ax0 = f.x0 + 10, ax1 = f.x1 - 10, ay0 = f.y0 + 14, ay1 = f.yLiq - 10;
    const cols = Math.max(1, Math.min(k, Math.round(Math.sqrt(k * (ax1 - ax0) / Math.max(1, ay1 - ay0))))), filas = Math.ceil(k / cols);
    let q = 0;
    for (let j = 0; j < filas; j++) {
      const cuantos = Math.min(cols, k - q);
      for (let i = 0; i < cuantos; i++, q++) out.push([ax0 + (ax1 - ax0) * (i + 0.5) / cuantos + (j % 2 ? 4 : -4) * (cuantos > 1 ? 1 : 0), ay0 + (ay1 - ay0) * (j + 0.5) / filas]);
    }
    return out;
  }
  function dibujarFrascos(d) {
    let s = '';
    for (const f of frascosDe(d)) {
      s += `<path d="M${n(f.x0)} ${FR_BASE}V${n(f.y0 + 8)}Q${n(f.x0)} ${n(f.y0)} ${n(f.x0 + 8)} ${n(f.y0)}H${n(f.x1 - 8)}Q${n(f.x1)} ${n(f.y0)} ${n(f.x1)} ${n(f.y0 + 8)}V${FR_BASE}Z" fill="currentColor" fill-opacity="0.04" ${tinta(2)}/>`;
      s += `<rect x="${n(f.x0 + 6)}" y="${n(f.y0 - 12)}" width="${n(f.w - 12)}" height="12" rx="3" fill="currentColor" fill-opacity="0.35" ${tinta(1.4)}/>`;
      s += `<path d="M${n(f.x0 + 2)} ${f.yLiq}H${n(f.x1 - 2)}V${FR_BASE - 1}H${n(f.x0 + 2)}Z" fill="currentColor" fill-opacity="0.18"/>`;
      if (f.vapor === null || f.vapor === undefined) s += T.rotulo(f.cx, (f.y0 + f.yLiq) / 2 + 6, '?', { ancla: 'middle', peso: 700, tam: 18 });
      else for (const [x, y] of puntosVapor(f)) s += `<circle class="kit-vapor" cx="${n(x)}" cy="${n(y)}" r="3" fill="none" ${tinta(1.2)}/>`;
      if (f.rotulo) s += T.rotulo(f.cx, f.y0 - 20, f.rotulo, { ancla: 'middle', peso: 700, tam: 14, min: M, max: W - M });
      s += T.rotulo(f.cx, FR_BASE + 22, f.V, { ancla: 'middle', peso: 600, tam: 15, min: M, max: W - M });
    }
    return T.svg(W, ALTO_FR, s, { alt: alt(d) });
  }
  function geometriaFrascos(d) {
    const textos = [], objetos = [];
    for (const f of frascosDe(d)) {
      if (f.rotulo) textos.push(cajaTexto(f.rotulo, f.cx, f.y0 - 20, 14, 700));
      textos.push(cajaTexto(f.V, f.cx, FR_BASE + 22, 15, 600));
      objetos.push(caja('frasco', f.x0, f.y0 - 12, f.x1, FR_BASE));
    }
    return { W, H: ALTO_FR, M, textos, objetos, dentro: [] };
  }

  // ---------- Vista «mapa» (esquema, no a escala) ----------
  const ALTO_MAPA = 252, MX0 = 58, MX1 = 306, MY0 = 222, MY1 = 34;
  const X = u => MX0 + (MX1 - MX0) * u, Y = w => MY0 - (MY0 - MY1) * w;
  const TRIPLE = [0.3, 0.25], CRITICO = [0.84, 0.84];
  const wSub = u => 0.25 * Math.pow(Math.max(0, (u - 0.02) / 0.28), 1.8);
  const wVap = u => 0.25 + (CRITICO[1] - 0.25) * Math.pow(Math.max(0, (u - 0.3) / (CRITICO[0] - 0.3)), 1.6);
  const uFus = (s, w) => TRIPLE[0] + (s === 'co2' ? 0.1 : -0.06) * (w - 0.25) / 0.75;
  // La fase de un punto del esquema (la usa la unidad para comprobar que sus puntos caen donde dice el texto).
  function faseEsquema(s, u, w) {
    if (u >= CRITICO[0] && w >= CRITICO[1]) return 'supercrítico';
    if (w < 0.25) return w > wSub(u) && u <= TRIPLE[0] ? 'sólido' : 'gas';
    if (u < uFus(s, w)) return 'sólido';
    return w > wVap(u) ? 'líquido' : 'gas';
  }
  const camino = pts => `M${pts.map(([u, w]) => `${n(X(u))} ${n(Y(w))}`).join('L')}`;
  function dibujarMapa(d, estado = {}) {
    const corte = estado.corte || 0, s0 = d.sustancia === 'co2' ? 'co2' : 'agua';
    let s = `<path d="M${MX0} ${MY0}H${MX1 + 6}" ${tinta(1.6)}/><path d="M${MX0} ${MY0}V${MY1 - 14}" ${tinta(1.6)}/>`;
    s += T.flecha(MX1 - 4, MY0, MX1 + 8, MY0, { grosor: 1.4 }) + T.flecha(MX0, MY1 - 6, MX0, MY1 - 18, { grosor: 1.4 });
    s += T.rotulo(MX1 + 4, MY0 - 8, 'T', { ancla: 'end', color: 'h', peso: 700, tam: 16, familia: T.SERIF });
    s += T.rotulo(MX0 + 8, MY1 - 6, 'P', { color: 'o', peso: 700, tam: 16, familia: T.SERIF });
    s += T.rotulo(W - M, 16, 'Esquema, no a escala', { ancla: 'end', tam: 14, min: M, max: W - M });
    const sub = Array.from({ length: 15 }, (_, i) => { const u = 0.02 + i * 0.28 / 14; return [u, wSub(u)]; });
    const vap = Array.from({ length: 21 }, (_, i) => { const u = 0.3 + i * (CRITICO[0] - 0.3) / 20; return [u, wVap(u)]; });
    s += `<path class="kit-curva" d="${camino(sub)}" fill="none" ${tinta(2.2)}/><path class="kit-curva" d="${camino(vap)}" fill="none" ${tinta(2.2)}/>`;
    if (!d.sinFusion) s += `<path class="kit-curva" d="${camino([TRIPLE, [uFus(s0, 1), 1]])}" fill="none" ${tinta(2.2)}/>`;
    if (d.regiones !== false) {
      const R = regionesDe(s0);
      for (const r of R) s += T.rotulo(X(r[1]), Y(r[2]), r[0], { ancla: 'middle', tam: 15, peso: 600 });
    }
    for (const [t, u] of d.marcasT || []) { s += `<path d="M${n(X(u))} ${MY0}V${MY0 + 5}" ${tinta(1.2)}/>`; s += T.rotulo(X(u), MY0 + 20, t, { ancla: 'middle', tam: 14, color: 'h', min: M, max: W - M }); }
    for (const [t, w] of d.marcasP || []) { s += `<path d="M${MX0 - 5} ${n(Y(w))}H${MX0}" ${tinta(1.2)}/>`; s += T.rotulo(MX0 - 7, Y(w) + 5, t, { ancla: 'end', tam: 14, color: 'o', min: M, max: W - M }); }
    if (d.recta && ve(d.recta, corte)) s += `<line class="kit-recta" x1="${MX0}" y1="${n(Y(d.recta.w))}" x2="${MX1}" y2="${n(Y(d.recta.w))}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="6 4"/>`;
    if (d.flecha && ve(d.flecha, corte)) s += T.flecha(X(d.flecha.de[0]), Y(d.flecha.de[1]), X(d.flecha.a[0]), Y(d.flecha.a[1]), { grosor: 2.2 });
    const pts = puntosMapa(d, corte);
    for (const p of pts) {
      s += `<circle class="kit-punto" cx="${n(X(p.u))}" cy="${n(Y(p.w))}" r="5" fill="currentColor"/>`;
      if (p.rotulo) s += T.rotulo(p.tx, p.ty, p.rotulo, { ancla: p.ancla, peso: 700, tam: 14, min: M, max: W - M });
    }
    return T.svg(W, ALTO_MAPA, s, { alt: alt(d, corte) });
  }
  const regionesDe = s0 => [['sólido', s0 === 'co2' ? 0.17 : 0.13, 0.72], ['líquido', 0.5, 0.62], ['gas', 0.74, 0.1]];
  function puntosMapa(d, corte) {
    const out = [];
    const mete = (u, w, rotulo, lado) => {
      const izq = lado === 'izq', ancla = izq ? 'end' : 'start';
      out.push({ u, w, rotulo, ancla, tx: X(u) + (izq ? -9 : 9), ty: Y(w) + 5 });
    };
    if (d.triple !== undefined && corte >= d.triple) mete(TRIPLE[0], TRIPLE[1], 'punto triple', 'der');
    if (d.critico !== undefined && corte >= d.critico) mete(CRITICO[0], CRITICO[1], 'punto crítico', 'izq');
    for (const p of d.puntos || []) if (ve(p, corte)) mete(p.u, p.w, p.rotulo, p.lado || (p.u > 0.6 ? 'izq' : 'der'));
    return out;
  }
  function geometriaMapa(d, estado = {}) {
    const corte = estado.corte || 0, s0 = d.sustancia === 'co2' ? 'co2' : 'agua', textos = [cajaTexto('Esquema, no a escala', W - M, 16, 14, 400, 'end')];
    if (d.regiones !== false) for (const r of regionesDe(s0)) textos.push(cajaTexto(r[0], X(r[1]), Y(r[2]), 15, 600));
    for (const [t, u] of d.marcasT || []) textos.push(cajaTexto(t, X(u), MY0 + 20, 14, 400));
    for (const [t, w] of d.marcasP || []) textos.push(cajaTexto(t, MX0 - 7, Y(w) + 5, 14, 400, 'end'));
    for (const p of puntosMapa(d, corte)) if (p.rotulo) textos.push(cajaTexto(p.rotulo, p.tx, p.ty, 14, 700, p.ancla));
    textos.push(cajaTexto('T', MX1 + 4, MY0 - 8, 16, 700, 'end'), cajaTexto('P', MX0 + 8, MY1 - 6, 16, 700, 'start'));
    return { W, H: ALTO_MAPA, M, textos, objetos: [], dentro: [] };
  }

  const NOMBRE_OBJ = {
    olla: 'Una olla con agua que hierve sobre la hornilla, con vapor que sale por la tapa, y al lado un plato con tres cubos de hielo',
    salero: 'Un salero con granos de sal en forma de cubitos sobre la mesa y, al lado, un vaso de vidrio con el borde roto en curvas',
    tubos: 'Un vaso con agua y tres tubitos de vidrio de distinto grosor metidos en ella; el agua sube más en el más delgado',
    frasco: 'Un frasco de vidrio cerrado con su tapa, con un poco de agua en el fondo y moléculas de vapor arriba',
    extintor: 'Un extintor parado, con su manguera y la bocina negra',
    ropa: 'Un polo y una toalla colgados en un cordel entre dos postes, con el sol arriba',
    piel: 'Un trozo de agua visto de lado: una molécula del medio, jalada por sus vecinas hacia los cuatro lados, y una de la superficie, jalada solo hacia abajo y a los lados',
    miel: 'Dos cucharas inclinadas: de la de miel cae un hilo grueso que se amontona; de la de agua caen gotas que se esparcen',
  };
  function alt(d, corte = 0) {
    if (d.alt) return d.alt;
    if (d.vista === 'ciclo') return `Los tres estados en fila, sólido, líquido y gas, con flechas: ${CAMBIOS_ORDEN.filter(k => veCambio(d, k)).map(k => textoCambio(d, k)).join(', ')}.`;
    if (d.vista === 'capilar') return `Tubos delgados metidos en un líquido: ${panelesDe(d).map(p => `${p.liquido} en un tubo de ${String(p.r).replace('.', ',')} mm, ${p.oculto ? 'subida por averiguar' : p.h >= 0 ? `sube ${p.rotulo || ''}` : `baja ${p.rotulo || ''}`}`).join('; ')}.`;
    if (d.vista === 'frascos') return `Dos frascos cerrados con líquido en el fondo: ${frascosDe(d).map(f => `${f.V}${f.rotulo ? `, ${f.rotulo}` : ''}`).join(' y ')}.`;
    if (d.vista === 'mapa') return `Esquema de un diagrama de fases ${d.sustancia === 'co2' ? 'del CO₂' : 'del agua'}, no a escala: sólido a la izquierda, líquido arriba y gas abajo.`;
    return `${NOMBRE_OBJ[d.objeto]}${d.etiqueta ? `, con la etiqueta ${d.etiqueta}` : ''}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  }
  const VISTAS = { objeto: [dibujarObjeto, geometriaObjeto], ciclo: [dibujarCiclo, geometriaCiclo], capilar: [dibujarCapilar, geometriaCapilar],
    frascos: [dibujarFrascos, geometriaFrascos], mapa: [dibujarMapa, geometriaMapa] };
  const vista = d => VISTAS[d && d.vista] || VISTAS.objeto;
  const dibujar = (d, estado) => vista(d)[0](d, estado || {});
  const geometria = (d, estado) => vista(d)[1](d, estado || {});
  return { id: 'quim-liquidos', dibujar, alt: d => alt(d), geometria, faseEsquema, uFus, wVap, wSub, puntosVapor: f => puntosVapor(frascosDe({ frascos: [f] })[0]),
    constantes: { W, M, ALTO_OBJ, ESC_MM, Y_NIVEL, TRIPLE, CRITICO }, OBJETOS: Object.keys(OBJETOS), CAMBIOS: CAMBIOS_ORDEN };
});
