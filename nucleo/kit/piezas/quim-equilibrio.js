/*
 * Pieza «quim-equilibrio» (10 dic 2026, etapa 15 de química, «Equilibrio químico»): los objetos de la primera pantalla de
 * cada idea. Son dibujo de prueba (data-prueba; Gerson decide después si los reemplaza, docs/plan-calidad.md M4).
 *
 * Una vista, «objeto»: `objeto`: 'tubo' (tubo de vidrio sellado con gas, dentro de un vaso con agua y un termómetro),
 * 'bandeja' (tres tubos sellados numerados, cada uno más oscuro, en una bandeja), 'llave' (balón de vidrio con llave y
 * una jeringa de gas conectada), 'cuaderno' (el tubo sellado junto a un cuaderno con una tabla de tres filas), 'tanque'
 * (tanque de gas con su manómetro) y 'jeringa' (jeringa grande sellada con gas y su émbolo; `empujado` lo mete hasta la
 * mitad). `titulo` arriba y `nombre` debajo. `tono` (0 a 1) oscurece el gas.
 * Colores: todo en tinta. Nada usa la paleta de elementos ni colores de variable.
 *
 * datos = { vista: 'objeto', objeto, titulo, nombre, tono, empujado, alt }. Función pura: sin ids, sin azar, sin reloj.
 * Ancho 320, alto 176. geometria(datos) → { W, H, M, textos, dentro, objetos }, para la prueba de encuadre y rótulos.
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
  const rot = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ min: M, max: W - M }, o));
  const cajaTexto = (txt, x, base, tam, peso) => { const xx = T.encajar(x, txt, 'middle', { tam, peso, min: M, max: W - M }), w = T.ancho(txt, tam, peso); return { que: 'texto', txt, x0: xx - w / 2, x1: xx + w / 2, y0: base - 0.78 * tam, y1: base + 0.22 * tam }; };
  const mesa = (a, b) => `<line x1="${a}" y1="147" x2="${b}" y2="147" ${tinta(2)}/>`;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const tonoDe = d => 0.12 + 0.4 * lim(d.tono === undefined ? 0.5 : +d.tono, 0, 1);
  // Tubo de vidrio sellado (punta cerrada arriba), con el gas dentro.
  const tuboSellado = (cx, y0, y1, op) => `<path d="M${cx - 9} ${y0 + 10}Q${cx - 9} ${y0} ${cx} ${y0 - 6}Q${cx + 9} ${y0} ${cx + 9} ${y0 + 10}V${y1 - 9}Q${cx + 9} ${y1} ${cx} ${y1}Q${cx - 9} ${y1} ${cx - 9} ${y1 - 9}Z" fill="currentColor" fill-opacity="${n(op)}" ${tinta(2)}/>`;
  function tubo(d) {
    let s = `<path d="M108 146L104 70H196L192 146Z" fill="none" ${tinta(2)}/><path d="M105.500 92H194.500L192 145H108Z" fill="currentColor" fill-opacity="0.07"/><path d="M106 92H194" ${tinta(1.2)}/>`;
    s += tuboSellado(138, 46, 134, tonoDe(d));
    s += `<path d="M172 40V126" ${tinta(3)}/><circle cx="172" cy="130" r="5" fill="currentColor" ${tinta(1)}/>`;
    for (const y of [56, 68, 80]) s += `<path d="M175 ${y}H180" ${tinta(1.2)}/>`;
    return s + mesa(70, 250);
  }
  function bandeja() {
    let s = `<path d="M60 146L50 126H270L260 146Z" fill="currentColor" fill-opacity="0.12" ${tinta(2)}/>`;
    [100, 160, 220].forEach((cx, k) => { s += tuboSellado(cx, 66, 138, 0.12 + 0.17 * k) + rot(cx, 50, String(k + 1), { ancla: 'middle', tam: 15, peso: 700 }); });
    return s + mesa(30, 290);
  }
  function llave() {
    let s = `<circle cx="120" cy="108" r="36" fill="currentColor" fill-opacity="0.25" ${tinta(2)}/><path d="M112 74V52H128V74" fill="var(--card)" ${tinta(2)}/>`;
    s += `<path d="M128 60H176" ${tinta(3)}/><path d="M150 50V70" ${tinta(4)}/><path d="M144 50H156" ${tinta(2.4)}/>`;
    s += `<rect x="176" y="50" width="64" height="20" rx="3" fill="currentColor" fill-opacity="0.12" ${tinta(2)}/><path d="M214 52V68" ${tinta(3)}/><path d="M214 60H268M268 50V70" ${tinta(2.4)}/>`;
    s += `<path d="M96 146H144L136 140H104Z" fill="currentColor" fill-opacity="0.3" ${tinta(1.4)}/>`;
    return s + mesa(50, 290);
  }
  function cuaderno(d) {
    let s = tuboSellado(84, 52, 140, tonoDe(d)) + `<path d="M66 146H102" ${tinta(4)}/>`;
    s += `<path d="M140 146L150 50H270L280 146Z" fill="var(--card)" ${tinta(2)}/>`;
    for (const y of [74, 98, 122]) s += `<path d="M${n(150 - (y - 50) * 10 / 96 + 4)} ${y}H${n(270 + (y - 50) * 10 / 96 - 4)}" ${tinta(1.2)}/>`;
    s += `<path d="M190 54L186 142M232 54L236 142" ${tinta(1.2)}/>`;
    return s + mesa(40, 300);
  }
  function tanque() {
    let s = `<path d="M118 146V74Q118 52 160 52Q202 52 202 74V146Z" fill="currentColor" fill-opacity="0.15" ${tinta(2)}/><path d="M118 96H202M118 124H202" ${tinta(1.2)}/>`;
    s += `<path d="M152 52V40H168V52" fill="var(--card)" ${tinta(2)}/><path d="M168 44H214" ${tinta(2.4)}/>`;
    s += `<circle cx="234" cy="44" r="18" fill="var(--card)" ${tinta(2)}/><path d="M234 44L244 34" ${tinta(2)}/><circle cx="234" cy="44" r="1.8" fill="currentColor"/>`;
    for (const a of [-2.4, -1.6, -0.8, 0, 0.8]) s += `<path d="M${n(234 + 13 * Math.cos(a - 0.8))} ${n(44 + 13 * Math.sin(a - 0.8))}L${n(234 + 16 * Math.cos(a - 0.8))} ${n(44 + 16 * Math.sin(a - 0.8))}" ${tinta(1.2)}/>`;
    return s + mesa(70, 270);
  }
  function jeringa(d) {
    const x = d.empujado ? 150 : 210;                                 // cara del émbolo
    let s = `<rect x="70" y="86" width="150" height="40" rx="4" fill="var(--card)" ${tinta(2)}/><rect x="71" y="87" width="${x - 71}" height="38" fill="currentColor" fill-opacity="${n(d.empujado ? 0.4 : 0.22)}"/>`;
    s += `<path d="M70 106H50" ${tinta(4)}/><path d="M44 100V112" ${tinta(4)}/>`;
    s += `<path d="M${x} 88V124" ${tinta(5)}/><path d="M${x} 106H${x + 66}" ${tinta(3)}/><path d="M${x + 66} 92V120" ${tinta(4)}/><path d="M220 80V132" ${tinta(2.4)}/>`;
    for (const k of [100, 130, 160, 190]) s += `<path d="M${k} 86V94" ${tinta(1.2)}/>`;
    return s + mesa(30, 300);
  }
  const OBJETOS = { tubo, bandeja, llave, cuaderno, tanque, jeringa };
  const CAJA = { tubo: [104, 40, 196, 148], bandeja: [50, 60, 270, 148], llave: [84, 46, 270, 148], cuaderno: [66, 46, 280, 148], tanque: [118, 26, 252, 148], jeringa: [42, 80, 278, 148] };
  const NOMBRE = {
    tubo: 'Un tubo de vidrio sellado, con un gas de color dentro, metido en un vaso con agua; al lado, un termómetro',
    bandeja: 'Una bandeja con tres tubos de vidrio sellados, numerados 1, 2 y 3, cada uno más oscuro que el anterior',
    llave: 'Un balón de vidrio con gas, cerrado con una llave, y una jeringa de gas conectada a la llave',
    cuaderno: 'Un tubo de vidrio sellado con gas y, al lado, un cuaderno abierto con una tabla de tres filas y tres columnas',
    tanque: 'Un tanque de gas de metal con un manómetro de aguja conectado arriba',
    jeringa: 'Una jeringa grande sellada, echada sobre la mesa, con gas dentro y su émbolo',
  };
  const DENTRO = { tubo: [], bandeja: [['1', 100, 50, 15, 700], ['2', 160, 50, 15, 700], ['3', 220, 50, 15, 700]], llave: [], cuaderno: [], tanque: [], jeringa: [] };
  const alt = d => d.alt || `${NOMBRE[d.objeto]}${d.objeto === 'jeringa' && d.empujado ? ', empujado hasta la mitad' : ''}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  function dibujar(d) {
    let s = '';
    if (d.titulo) s += rot(W / 2, 18, d.titulo, { ancla: 'middle', peso: 700, tam: 16 });
    s += `<g class="kit-objeto" data-objeto="${T.esc(d.objeto)}" data-prueba="si">${OBJETOS[d.objeto](d)}</g>`;
    if (d.nombre) s += rot(W / 2, ALTO - 8, d.nombre, { ancla: 'middle', tam: 15, peso: 600 });
    return T.svg(W, ALTO, s, { alt: alt(d) });
  }
  function geometria(d) {
    const textos = [], [x0, y0, x1, y1] = CAJA[d.objeto];
    if (d.titulo) textos.push(cajaTexto(d.titulo, W / 2, 18, 16, 700));
    if (d.nombre) textos.push(cajaTexto(d.nombre, W / 2, ALTO - 8, 15, 600));
    return { W, H: ALTO, M, textos, dentro: DENTRO[d.objeto].map(([t, x, y, tam, peso]) => cajaTexto(t, x, y, tam, peso)), objetos: [{ que: d.objeto, x0, y0, x1, y1 }] };
  }
  return { id: 'quim-equilibrio', dibujar, alt, geometria, constantes: { W, M, ALTO }, OBJETOS: Object.keys(OBJETOS) };
});
