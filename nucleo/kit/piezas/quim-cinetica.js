/*
 * Pieza «quim-cinetica» (3 dic 2026, etapa 14 de química, «Cinética química»): los objetos de la primera pantalla de cada
 * idea y el esquema de un mecanismo de dos etapas. Los objetos son dibujo de prueba (data-prueba; Gerson decide después si
 * los reemplaza, docs/plan-calidad.md M4).
 *
 * Dos vistas:
 *   objeto:  `objeto`: 'sensor' (vaso con colorante oscuro, la punta de un sensor de color metida en él, su pantalla con
 *            una curva que baja y un cronómetro), 'mitad' (la misma pantalla, grande, con la curva marcada a la mitad),
 *            'hornilla' (hornilla de gas con su perilla y un encendedor que da la chispa), 'marmol' (dos vasos con ácido:
 *            un trozo de mármol en uno, polvo en el otro, con burbujas), 'frasco' (frasco oscuro de agua oxigenada y un
 *            vaso con espuma; con `quieto`, 'marmol' va sin burbujas), 'gradilla' (tres tubos de ensayo numerados en su gradilla y un cronómetro); `titulo` arriba
 *            y `nombre` debajo. `tono` (de 0 a 1, solo en 'sensor') aclara el colorante: 1 recién echado, 0 sin color.
 *   etapas:  las dos etapas de un mecanismo, una debajo de otra, con la ecuación global al final:
 *            { etapas: ['H₂O₂ + I⁻ → H₂O + IO⁻', …], hasta: 1 | 2 (cuántas se ven), global: 'texto' | null, sigue: 'I⁻'
 *            (la especie que se sigue: va en negrita y enmarcada donde aparece, con «entra» o «sale» debajo) }.
 * Colores: todo en tinta (los objetos y las fórmulas). Nada usa la paleta de elementos: aquí no hay partículas.
 *
 * datos = { vista, …, alt }. estado = { corte }. Función pura: sin ids, sin azar, sin reloj. Ancho 320.
 * geometria(datos, estado) → { W, H, M, textos, objetos }: las cajas con las mismas cuentas del dibujo, para la prueba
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
  const W = 320, M = 4, n = T.n, ALTO_OBJ = 176;
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;
  const caja = (que, x0, y0, x1, y1) => ({ que, x0, y0, x1, y1 });
  const cajaTexto = (txt, x, base, tam, peso, ancla = 'middle') => {
    const xx = T.encajar(x, txt, ancla, { tam, peso, min: M, max: W - M }), w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    return { que: 'texto', txt, x0, x1: x0 + w, y0: base - 0.78 * tam, y1: base + 0.22 * tam };
  };
  const rot = (x, y, t, o = {}) => T.rotulo(x, y, t, Object.assign({ min: M, max: W - M }, o));
  const mesa = (a, b, y = 147) => `<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" ${tinta(2)}/>`;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  function vaso(cx, yL, opac, extra = '') {
    let s = `<path d="M${cx - 22} 146L${cx - 26} 62H${cx + 26}L${cx + 22} 146Z" fill="none" ${tinta(2)}/>`;
    const xa = cx - 26 + 4 * (yL - 62) / 84, xb = cx + 26 - 4 * (yL - 62) / 84;
    s += `<path d="M${n(xa + 1)} ${yL}H${n(xb - 1)}L${cx + 21} 145H${cx - 21}Z" fill="currentColor" fill-opacity="${n(opac)}"/><path d="M${n(xa + 1)} ${yL}H${n(xb - 1)}" ${tinta(1.2)}/>`;
    return s + extra;
  }
  // Cronómetro de mesa: esfera, botón arriba y una aguja.
  const crono = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="var(--card)" ${tinta(2)}/><rect x="${cx - 4}" y="${cy - 25}" width="8" height="6" rx="1.5" fill="currentColor" fill-opacity="0.5" ${tinta(1.2)}/>`
    + `<path d="M${cx} ${cy}L${cx + 8} ${cy - 9}" ${tinta(2)}/><circle cx="${cx}" cy="${cy}" r="1.8" fill="currentColor"/>`
    + [0, 1, 2, 3].map(k => { const a = k * Math.PI / 2; return `<path d="M${n(cx + 13 * Math.sin(a))} ${n(cy - 13 * Math.cos(a))}L${n(cx + 16 * Math.sin(a))} ${n(cy - 16 * Math.cos(a))}" ${tinta(1.2)}/>`; }).join('');
  // Pantalla del sensor: marco, ejes y una curva que baja (con `mitad`, la raya de la mitad y el punto donde la cruza).
  function pantalla(x0, y0, w, h, mitad) {
    let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="5" fill="var(--card)" ${tinta(2)}/>`;
    const a = x0 + 10, b = x0 + w - 8, top = y0 + 10, bot = y0 + h - 10;
    s += `<path d="M${a} ${top}V${bot}H${b}" fill="none" ${tinta(1.2)}/>`;
    const pts = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return `${n(a + (b - a) * u)} ${n(bot - (bot - top - 4) * Math.exp(-2.2 * u))}`; });
    s += `<path d="M${pts.join('L')}" fill="none" ${tinta(2)}/>`;
    if (mitad) {
      const ym = bot - (bot - top - 4) / 2, xm = a + (b - a) * Math.log(2) / 2.2;
      s += `<path d="M${a} ${n(ym)}H${n(xm)}V${bot}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3"/><circle cx="${n(xm)}" cy="${n(ym)}" r="3.5" fill="currentColor"/>`;
    }
    return s;
  }
  function sensor(d) {
    const tono = lim(d.tono === undefined ? 1 : +d.tono, 0, 1);
    let s = vaso(70, 80, 0.05 + 0.5 * tono);
    s += `<path d="M84 42V120" ${tinta(3)}/><rect x="79" y="30" width="10" height="14" rx="2" fill="currentColor" fill-opacity="0.4" ${tinta(1.3)}/>`;
    s += `<path d="M89 36Q120 30 150 46" fill="none" ${tinta(1.6)}/>`;
    s += pantalla(150, 34, 96, 72, false);
    s += crono(274, 122);
    return s + mesa(30, 300);
  }
  const mitad = () => pantalla(70, 32, 180, 112, true) + mesa(50, 270);
  function hornilla() {
    let s = `<path d="M150 146V122H290V146Z" fill="currentColor" fill-opacity="0.12" ${tinta(2)}/>`;
    s += `<ellipse cx="220" cy="116" rx="36" ry="6" fill="none" ${tinta(2)}/><ellipse cx="220" cy="114" rx="22" ry="4" fill="currentColor" fill-opacity="0.25" ${tinta(1.4)}/>`;
    s += `<circle cx="270" cy="134" r="6" fill="currentColor" fill-opacity="0.3" ${tinta(1.4)}/><path d="M270 129V134" ${tinta(1.4)}/>`;
    // Encendedor de cocina: mango, caño largo y la chispa en la punta, junto al quemador.
    s += `<path d="M44 84L58 70L104 100L90 112Z" fill="currentColor" fill-opacity="0.3" ${tinta(2)}/><path d="M104 100L180 108" ${tinta(3)}/>`;
    s += `<path d="M70 90L76 84" ${tinta(2)}/>`;
    for (const [dx, dy] of [[0, -10], [8, -6], [10, 2], [-6, -8]]) s += `<path d="M${184 + dx * 0.4} ${108 + dy * 0.4}L${184 + dx} ${108 + dy}" ${tinta(1.6)}/>`;
    return s + mesa(30, 300);
  }
  // Con `quieto` (antes de echar el ácido, para una predicción) no hay burbujas: no se adelanta cuál va más rápido.
  function marmol(d) {
    const quieto = !!(d && d.quieto);
    let s = vaso(96, 76, 0.08), b = '';
    s += `<path d="M84 144L80 134L88 126L102 128L108 138L104 144Z" fill="currentColor" fill-opacity="0.45" ${tinta(1.4)}/>`;
    if (!quieto) for (const [x, y, r] of [[92, 118, 2.2], [100, 106, 1.8], [88, 98, 2]]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${tinta(1)}/>`;
    s += b + vaso(224, 76, 0.08);
    // El polvo, un montoncito con la misma superficie de dibujo que el trozo (la misma masa; auditoría del 3 dic: antes eran
    // nueve granos sueltos, que se veían como mucho menos mármol).
    s += `<path data-polvo="1" d="M204 144Q224 116 244 144Z" fill="currentColor" fill-opacity="0.45" ${tinta(1.2)}/>`;
    for (const [x, y] of [[214, 139], [220, 134], [227, 133], [233, 138], [210, 142.5], [224, 140], [238, 142.5]]) s += `<circle cx="${x}" cy="${y}" r="1" fill="currentColor" fill-opacity="0.8"/>`;
    if (!quieto) for (const [x, y, r] of [[208, 126, 2.2], [218, 118, 2], [230, 124, 2.4], [236, 108, 1.8], [212, 100, 2], [226, 94, 1.8], [220, 108, 2.2], [234, 130, 1.8], [204, 112, 1.6]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${tinta(1)}/>`;
    for (const [cx, t] of [[96, 'trozo'], [224, 'polvo']]) s += rot(cx, 50, t, { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(40, 280);
  }
  function frasco() {
    let s = `<path d="M70 146V86Q70 74 86 70V54H108V70Q124 74 124 86V146Z" fill="currentColor" fill-opacity="0.45" ${tinta(2)}/>`;
    s += `<rect x="83" y="40" width="28" height="14" rx="2" fill="currentColor" fill-opacity="0.6" ${tinta(1.3)}/>`;
    s += `<rect x="74" y="96" width="46" height="30" rx="3" fill="var(--card)" ${tinta(1.2)}/>`;
    s += rot(97, 116, 'H₂O₂', { ancla: 'middle', tam: 14, peso: 700 });
    s += vaso(218, 110, 0.1);
    s += `<path d="M194 64Q190 50 204 48Q210 36 224 42Q238 36 242 50Q254 54 246 64Z" fill="var(--card)" ${tinta(1.6)}/><path d="M193 64H247V108H194Z" fill="var(--card)"/><path d="M193 64L195 108M247 64L242 108" ${tinta(1.4)}/>`;
    for (const [x, y, r] of [[204, 76, 4], [218, 70, 5], [234, 78, 4], [210, 92, 4], [228, 94, 5], [220, 56, 3], [240, 62, 3]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${tinta(1)}/>`;
    s += rot(218, 34, 'espuma', { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(40, 290);
  }
  function gradilla() {
    let s = `<path d="M40 146V104M200 146V104" ${tinta(2.4)}/><path d="M34 104H206" ${tinta(3)}/><path d="M34 132H206" ${tinta(2)}/>`;
    [70, 120, 170].forEach((cx, k) => {
      s += `<path d="M${cx - 9} 58V128Q${cx - 9} 138 ${cx} 138Q${cx + 9} 138 ${cx + 9} 128V58" fill="none" ${tinta(2)}/>`;
      s += `<path d="M${cx - 8} 100V128Q${cx - 8} 137 ${cx} 137Q${cx + 8} 137 ${cx + 8} 128V100Z" fill="currentColor" fill-opacity="${n(0.15 + 0.15 * k)}"/>`;
      s += rot(cx, 48, String(k + 1), { ancla: 'middle', tam: 15, peso: 700 });
    });
    return s + crono(262, 124) + mesa(24, 300);
  }
  const OBJETOS = { sensor, mitad, hornilla, marmol, frasco, gradilla };
  const CAJA_OBJ = { sensor: [44, 30, 291, 148], mitad: [70, 32, 250, 148], hornilla: [44, 70, 290, 148], marmol: [70, 62, 250, 148], frasco: [70, 38, 248, 148], gradilla: [34, 58, 279, 148] };
  const NOMBRE_OBJ = {
    sensor: 'Un vaso con colorante oscuro, la punta de un sensor de color metida en él, su pantalla con una curva que baja y un cronómetro',
    mitad: 'La pantalla de un sensor de color con una curva que baja; una raya punteada marca la mitad y el instante en que la curva la cruza',
    hornilla: 'Una hornilla de gas con su quemador y su perilla; un encendedor de cocina acerca su chispa al quemador',
    marmol: 'Dos vasos con ácido: en uno, un trozo de mármol con pocas burbujas; en el otro, mármol en polvo con muchas burbujas',
    marmolQuieto: 'Dos vasos con líquido: en uno, un trozo de mármol; en el otro, la misma masa de mármol en polvo',
    frasco: 'Un frasco oscuro de agua oxigenada, H₂O₂, y al lado un vaso del que sube espuma',
    gradilla: 'Tres tubos de ensayo numerados 1, 2 y 3 en su gradilla, cada uno más oscuro que el anterior, y un cronómetro',
  };
  const TEXTOS_OBJ = { sensor: [], mitad: [], hornilla: [], marmol: [['trozo', 96, 50, 14, 600], ['polvo', 224, 50, 14, 600]],
    frasco: [['H₂O₂', 97, 116, 14, 700], ['espuma', 218, 34, 14, 600]], gradilla: [['1', 70, 48, 15, 700], ['2', 120, 48, 15, 700], ['3', 170, 48, 15, 700]] };
  function dibujarObjeto(d) {
    let s = '';
    if (d.titulo) s += rot(W / 2, 18, d.titulo, { ancla: 'middle', peso: 700, tam: 16 });
    s += `<g class="kit-objeto" data-objeto="${T.esc(d.objeto)}" data-prueba="si">${OBJETOS[d.objeto](d)}</g>`;
    if (d.nombre) s += rot(W / 2, ALTO_OBJ - 8, d.nombre, { ancla: 'middle', tam: 15, peso: 600 });
    return T.svg(W, ALTO_OBJ, s, { alt: alt(d) });
  }
  function geometriaObjeto(d) {
    const textos = [], [x0, y0, x1, y1] = CAJA_OBJ[d.objeto];
    if (d.titulo) textos.push(cajaTexto(d.titulo, W / 2, 18, 16, 700));
    if (d.nombre) textos.push(cajaTexto(d.nombre, W / 2, ALTO_OBJ - 8, 15, 600));
    const dentro = TEXTOS_OBJ[d.objeto].map(([t, x, y, tam, peso]) => cajaTexto(t, x, y, tam, peso));
    return { W, H: ALTO_OBJ, M, textos, dentro, objetos: [caja(d.objeto, x0, y0, x1, y1)] };
  }

  // ---------- Vista «etapas» ----------
  // Cada etapa: su nombre arriba («Etapa 1») y la ecuación centrada, con la especie que se sigue en negrita y enmarcada.
  const TAM_EC = 15, FILA = 62, Y0_ET = 30;
  const trozosDe = ec => String(ec).split(' ');
  // Ancho de una fórmula: T.ancho cuenta 0,55 por letra; aquí los subíndices y superíndices son más angostos y la flecha
  // más ancha (con T.ancho, los espacios entre las especies salían disparejos).
  const anchoEc = (txt, tam, peso) => [...String(txt)].reduce((w, ch) => w + (/[₀-₉⁰-⁹⁺⁻]/.test(ch) ? 0.36 : ch === '→' ? 1 : ch === '+' ? 0.58
    : /[0-9]/.test(ch) ? 0.56 : /[ilI]/.test(ch) ? 0.28 : /[OCH]/.test(ch) ? 0.72 : 0.55), 0) * tam * (peso >= 600 ? 1.05 : 1);
  function filaDe(ec, y, sigue) {
    const tz = trozosDe(ec), pesos = tz.map(t => (sigue && t === sigue ? 700 : 400)), esp = T.ancho(' ', TAM_EC, 400);
    const anchos = tz.map((t, i) => anchoEc(t, TAM_EC, pesos[i])), total = anchos.reduce((a, b) => a + b, 0) + esp * (tz.length - 1);
    let x = W / 2 - total / 2;
    const flecha = tz.indexOf('→');
    return tz.map((t, i) => { const r = { t, x0: x, x1: x + anchos[i], y, peso: pesos[i], lado: i < flecha ? 'entra' : 'sale', marca: !!(sigue && t === sigue) }; x += anchos[i] + esp; return r; });
  }
  const etapasDe = d => {
    const hasta = Math.max(1, Math.min((d.etapas || []).length, d.hasta === undefined ? (d.etapas || []).length : +d.hasta));
    return (d.etapas || []).slice(0, hasta).map((ec, k) => ({ ec, k, y: Y0_ET + 26 + FILA * k, fila: filaDe(ec, Y0_ET + 26 + FILA * k, d.sigue) }));
  };
  const altoEtapas = d => Y0_ET + FILA * Math.max(1, (d.etapas || []).length) + (d.global ? 40 : 8);
  function dibujarEtapas(d) {
    const H = altoEtapas(d);
    let s = '';
    for (const e of etapasDe(d)) {
      s += rot(W / 2, e.y - 24, `Etapa ${e.k + 1}`, { ancla: 'middle', tam: 14 });
      for (const t of e.fila) {
        s += rot(t.x0, t.y, t.t, { tam: TAM_EC, peso: t.peso });
        if (t.marca) {
          s += `<rect x="${n(t.x0 - 4)}" y="${n(t.y - 16)}" width="${n(t.x1 - t.x0 + 8)}" height="22" rx="4" fill="none" ${tinta(1.6)}/>`;
          s += rot((t.x0 + t.x1) / 2, t.y + 22, t.lado, { ancla: 'middle', tam: 14 });
        }
      }
    }
    if (d.global && (d.hasta === undefined || +d.hasta >= (d.etapas || []).length)) {
      const yG = H - 14;
      s += `<path d="M40 ${yG - 24}H280" ${tinta(1.2)}/>` + rot(W / 2, yG, `Global: ${d.global}`, { ancla: 'middle', tam: TAM_EC, peso: 600 });
    }
    return T.svg(W, H, s, { alt: alt(d) });
  }
  function geometriaEtapas(d) {
    const H = altoEtapas(d), textos = [];
    for (const e of etapasDe(d)) {
      textos.push(cajaTexto(`Etapa ${e.k + 1}`, W / 2, e.y - 24, 14, 400));
      for (const t of e.fila) {
        textos.push({ que: 'texto', txt: t.t, x0: t.x0, x1: t.x1, y0: t.y - 0.78 * TAM_EC, y1: t.y + 0.22 * TAM_EC, marco: t.marca });
        if (t.marca) textos.push(cajaTexto(t.lado, (t.x0 + t.x1) / 2, t.y + 22, 14, 400));
      }
    }
    if (d.global && (d.hasta === undefined || +d.hasta >= (d.etapas || []).length)) textos.push(cajaTexto(`Global: ${d.global}`, W / 2, H - 14, TAM_EC, 600));
    return { W, H, M, textos, objetos: [] };
  }

  function alt(d) {
    if (d.alt) return d.alt;
    if (d.vista === 'etapas') {
      const et = etapasDe(d).map(e => `etapa ${e.k + 1}, ${e.ec}`).join('; ');
      return `Mecanismo en dos etapas: ${et}${d.sigue ? `; se sigue a ${d.sigue}, enmarcado donde aparece` : ''}${d.global ? `; ecuación global: ${d.global}` : ''}.`;
    }
    return `${NOMBRE_OBJ[d.objeto === 'marmol' && d.quieto ? 'marmolQuieto' : d.objeto]}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  }
  const VISTAS = { objeto: [dibujarObjeto, geometriaObjeto], etapas: [dibujarEtapas, geometriaEtapas] };
  const vista = d => VISTAS[d && d.vista] || VISTAS.objeto;
  const dibujar = (d, estado) => vista(d)[0](d, estado || {});
  const geometria = (d, estado) => vista(d)[1](d, estado || {});
  return { id: 'quim-cinetica', dibujar, alt: d => alt(d), geometria, constantes: { W, M, ALTO_OBJ }, OBJETOS: Object.keys(OBJETOS) };
});
