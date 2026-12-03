/*
 * Pieza «quim-soluciones» (3 dic 2026, etapa 13 de química, «Soluciones y coloides»): los objetos de la primera pantalla
 * de cada idea y tres esquemas de la unidad. Los objetos son dibujo de prueba (data-prueba; Gerson decide después si los
 * reemplaza, docs/plan-calidad.md M4).
 *
 * Cuatro vistas:
 *   objeto:   `objeto`: 'vasos' (tres vasos en la mesa: agua con sal, leche y agua turbia del río, con su nombre
 *             arriba), 'saturado' (vaso con sal sin disolver en el fondo y una cuchara), 'suero' (bolsa de suero colgada,
 *             con su etiqueta «NaCl 0,9 %»), 'matraz' (matraz aforado con su marca y un sobre de glucosa), 'jarabe'
 *             (botella de jarabe concentrado y una jarra de agua), 'bureta' (bureta en su soporte sobre un matraz);
 *             `titulo` arriba y `nombre` debajo.
 *   balanza:  una balanza de cocina con un frasco tapado encima y su lectura: { lectura: '300 g' | '?', contenido: 'agua' |
 *             'granos' (azúcar en el fondo) | 'disuelto' (igual que agua), sobre: '20 g' | null (sobre de azúcar en la
 *             mesa, al lado), rotulo }.
 *   barra:    la masa de una solución como una columna: el soluto abajo (más oscuro) y el solvente arriba, con la escala
 *             de 0 a 100 % a la izquierda y una raya naranja (la concentración) en el tope del soluto: { sto, ste
 *             (gramos), nombre ('sal'), oculto (true: la raya y el % no se ven) }.
 *   botellas: dos frascos opacos del mismo tamaño (no se ve cuánto tienen), cada uno con su letra y su etiqueta:
 *             { etiquetas: [{ titulo: 'A', lineas: [{ t: 'glucosa' }, { t: '0,2 mol', c: 'f' }, …] }, …] }.
 * Colores: los objetos, la balanza y los frascos en tinta; en la barra, la raya y el % del soluto en naranja (la
 * concentración en toda la unidad); en las etiquetas, cada línea con el color de su magnitud (n violeta, M naranja).
 * Nada usa la paleta de elementos: aquí no hay partículas (un dibujo es de partículas o de variables, etapa 2).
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

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  // Un vaso de vidrio: borde de arriba ancho, fondo un poco más angosto; líquido hasta yL con la opacidad dada.
  function vaso(cx, yL, opac, extra = '') {
    let s = `<path d="M${cx - 22} 146L${cx - 26} 62H${cx + 26}L${cx + 22} 146Z" fill="none" ${tinta(2)}/>`;
    const xa = cx - 26 + 4 * (yL - 62) / 84, xb = cx + 26 - 4 * (yL - 62) / 84;
    s += `<path d="M${n(xa + 1)} ${yL}H${n(xb - 1)}L${cx + 21} 145H${cx - 21}Z" fill="currentColor" fill-opacity="${opac}"/><path d="M${n(xa + 1)} ${yL}H${n(xb - 1)}" ${tinta(1.2)}/>`;
    return s + extra;
  }
  const VASOS = [[64, 'con sal', 0.06], [160, 'leche', 0.16], [256, 'agua de río', 0.2]];
  function vasos() {
    let s = '';
    for (const [cx, , op] of VASOS) {
      let granos = '';
      if (op === 0.2) for (const [dx, dy] of [[-12, 96], [6, 104], [-4, 118], [12, 126], [-14, 134], [2, 138], [14, 112]]) granos += `<circle cx="${cx + dx}" cy="${dy}" r="1.8" fill="currentColor" fill-opacity="0.7"/>`;
      if (op === 0.16) for (const [dx, dy] of [[-12, 88], [0, 94], [12, 90], [-8, 106], [6, 112], [-14, 122], [10, 128], [-2, 136], [14, 140]]) granos += `<circle cx="${cx + dx}" cy="${dy}" r="1.2" fill="var(--card)" ${tinta(0.6)}/>`;
      s += vaso(cx, 76, op, granos);
    }
    for (const [cx, txt] of VASOS) s += rot(cx, 50, txt, { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(20, 300);
  }
  function saturado() {
    let s = vaso(140, 74, 0.1);
    for (const [x, y] of [[126, 138], [133, 140], [140, 136], [147, 140], [154, 138], [130, 133], [144, 131], [150, 134], [137, 131]]) s += `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="currentColor" fill-opacity="0.65" ${tinta(0.7)}/>`;
    s += `<path d="M168 40L146 124" ${tinta(3)}/><ellipse cx="144" cy="130" rx="5" ry="8" transform="rotate(15 144 130)" fill="currentColor" fill-opacity="0.3" ${tinta(1.4)}/>`;
    s += `<path d="M214 146V100Q214 92 222 92H262Q270 92 270 100V146Z" fill="currentColor" fill-opacity="0.08" ${tinta(1.8)}/><path d="M220 92L226 80H258L264 92" fill="none" ${tinta(1.4)}/>`;
    s += rot(242, 126, 'sal', { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(40, 296);
  }
  function suero() {
    let s = `<path d="M240 146V28H148" fill="none" ${tinta(2.6)}/><path d="M216 146H264" ${tinta(2.6)}/><path d="M148 28V34" ${tinta(1.6)}/>`;
    s += `<rect x="100" y="34" width="96" height="70" rx="12" fill="currentColor" fill-opacity="0.07" ${tinta(2)}/>`;
    s += `<rect x="108" y="52" width="80" height="26" rx="3" fill="var(--card)" ${tinta(1.2)}/>`;
    s += rot(148, 70, 'NaCl 0,9 %', { ancla: 'middle', tam: 14, peso: 700 });
    s += `<path d="M148 104V112M148 112Q148 140 120 140H80" fill="none" ${tinta(1.6)}/><rect x="143" y="112" width="10" height="14" rx="2" fill="none" ${tinta(1.3)}/>`;
    return s + mesa(40, 290);
  }
  function matraz() {
    let s = `<path d="M124 40V92Q100 98 100 120Q100 146 130 146Q160 146 160 120Q160 98 136 92V40" fill="none" ${tinta(2)}/>`;
    s += `<path d="M125 58V93Q102 99 102 120Q102 144 130 144Q158 144 158 120Q158 99 135 93V58Z" fill="currentColor" fill-opacity="0.12"/>`;
    s += `<path d="M116 58H144" ${tinta(1.6)}/><rect x="121" y="32" width="18" height="8" rx="2" fill="currentColor" fill-opacity="0.35" ${tinta(1.2)}/>`;
    s += `<path d="M196 146V98H262V146Z" fill="currentColor" fill-opacity="0.06" ${tinta(1.8)}/><path d="M196 104H262" ${tinta(1)}/>`;
    s += rot(229, 130, 'glucosa', { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(60, 290);
  }
  function jarabe() {
    let s = `<path d="M66 146V82Q66 72 80 68V54H102V68Q116 72 116 82V146Z" fill="currentColor" fill-opacity="0.3" ${tinta(2)}/>`;
    s += `<rect x="78" y="42" width="26" height="12" rx="2" fill="currentColor" fill-opacity="0.5" ${tinta(1.3)}/>`;
    s += `<rect x="70" y="96" width="42" height="30" rx="3" fill="var(--card)" ${tinta(1.2)}/>`;
    s += rot(91, 116, 'jarabe', { ancla: 'middle', tam: 14, peso: 700 });
    s += `<path d="M184 146L180 70H246L242 146Z" fill="none" ${tinta(2)}/><path d="M180 70L170 64" ${tinta(2)}/><path d="M246 84Q268 86 266 106Q264 124 243 124" fill="none" ${tinta(2)}/>`;
    s += `<path d="M182 94H244L242 145H184Z" fill="currentColor" fill-opacity="0.08"/><path d="M182 94H244" ${tinta(1.2)}/>`;
    s += rot(213, 120, 'agua', { ancla: 'middle', tam: 14, peso: 600 });
    return s + mesa(40, 290);
  }
  function bureta() {
    let s = `<path d="M100 146H160M110 146V26" ${tinta(2.6)}/><path d="M110 50H156" ${tinta(2)}/>`;
    s += `<rect x="156" y="24" width="10" height="86" rx="2" fill="none" ${tinta(1.6)}/><rect x="157" y="40" width="8" height="69" fill="currentColor" fill-opacity="0.18"/>`;
    for (let y = 34; y <= 100; y += 11) s += `<path d="M156 ${y}H161" ${tinta(1)}/>`;
    s += `<path d="M152 112H170" ${tinta(2.4)}/><path d="M161 110V119" ${tinta(1.6)}/>`;
    // Matraz de Erlenmeyer: cuello recto y cuerpo cónico alto, para que no parezca un triángulo aplastado (lector, 3 dic).
    s += `<path d="M154 113H168M155 113V124L128 146H194L167 124V113" fill="none" ${tinta(2)}/><path d="M141 135H181L193 145H129Z" fill="currentColor" fill-opacity="0.15"/>`;
    return s + mesa(80, 240);
  }
  const OBJETOS = { vasos, saturado, suero, matraz, jarabe, bureta };
  const CAJA_OBJ = { vasos: [36, 60, 284, 148], saturado: [110, 38, 272, 148], suero: [100, 26, 266, 148], matraz: [98, 30, 264, 148], jarabe: [64, 40, 268, 148], bureta: [98, 22, 196, 148] };
  const NOMBRE_OBJ = {
    vasos: 'Tres vasos en la mesa: agua con sal, transparente; leche, blanca; y agua de río, turbia, con granitos',
    saturado: 'Un vaso con agua y una cuchara, con granos de sal sin disolver en el fondo, y al lado una bolsa de sal',
    suero: 'Una bolsa de suero colgada de su soporte, con la etiqueta NaCl 0,9 %, y su manguera que baja',
    matraz: 'Un matraz aforado con su tapa y una raya en el cuello, lleno hasta la raya, y al lado un sobre de glucosa',
    jarabe: 'Una botella de jarabe concentrado con su etiqueta y, al lado, una jarra con agua',
    bureta: 'Una bureta llena, sujeta a un soporte, con su llave abierta sobre un matraz con un poco de líquido',
  };
  function dibujarObjeto(d) {
    let s = '';
    if (d.titulo) s += rot(W / 2, 18, d.titulo, { ancla: 'middle', peso: 700, tam: 16 });
    s += `<g class="kit-objeto" data-objeto="${T.esc(d.objeto)}" data-prueba="si">${OBJETOS[d.objeto](d)}</g>`;
    if (d.nombre) s += rot(W / 2, ALTO_OBJ - 8, d.nombre, { ancla: 'middle', tam: 15, peso: 600 });
    return T.svg(W, ALTO_OBJ, s, { alt: alt(d) });
  }
  const TEXTOS_OBJ = {
    vasos: VASOS.map(([cx, t]) => [t, cx, 50, 14, 600]), saturado: [['sal', 242, 126, 14, 600]], suero: [['NaCl 0,9 %', 148, 70, 14, 700]],
    matraz: [['glucosa', 229, 130, 14, 600]], jarabe: [['jarabe', 91, 116, 14, 700], ['agua', 213, 120, 14, 600]], bureta: [],
  };
  function geometriaObjeto(d) {
    const textos = [], [x0, y0, x1, y1] = CAJA_OBJ[d.objeto];
    if (d.titulo) textos.push(cajaTexto(d.titulo, W / 2, 18, 16, 700));
    if (d.nombre) textos.push(cajaTexto(d.nombre, W / 2, ALTO_OBJ - 8, 15, 600));
    const dentro = TEXTOS_OBJ[d.objeto].map(([t, x, y, tam, peso]) => cajaTexto(t, x, y, tam, peso));
    return { W, H: ALTO_OBJ, M, textos, dentro, objetos: [caja(d.objeto, x0, y0, x1, y1)] };
  }

  // ---------- Vista «balanza» ----------
  const ALTO_BAL = 196;
  function dibujarBalanza(d) {
    let s = '';
    if (d.rotulo) s += rot(W / 2, 18, d.rotulo, { ancla: 'middle', peso: 700, tam: 15 });
    s += '<g class="kit-objeto" data-objeto="balanza" data-prueba="si">';
    s += `<path d="M84 128H236L248 166H72Z" fill="currentColor" fill-opacity="0.08" ${tinta(2)}/><path d="M96 122H224" ${tinta(3)}/>`;
    s += `<rect x="122" y="136" width="76" height="24" rx="3" fill="var(--card)" ${tinta(1.4)}/>`;
    s += rot(160, 154, d.lectura || '?', { ancla: 'middle', tam: 15, peso: 700 });
    s += `<path d="M128 120V64Q128 58 134 58H186Q192 58 192 64V120Z" fill="currentColor" fill-opacity="0.04" ${tinta(2)}/><rect x="132" y="46" width="56" height="12" rx="2" fill="currentColor" fill-opacity="0.35" ${tinta(1.4)}/>`;
    s += `<path d="M130 76H190V119H130Z" fill="currentColor" fill-opacity="0.13"/><path d="M130 76H190" ${tinta(1.2)}/>`;
    if (d.contenido === 'granos') for (const [x, y] of [[146, 115], [154, 116], [162, 114], [170, 116], [158, 110], [150, 111]]) s += `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="currentColor" fill-opacity="0.7"/>`;
    if (d.sobre) {
      s += `<path d="M262 166V134H306V166Z" fill="currentColor" fill-opacity="0.06" ${tinta(1.6)}/><path d="M262 140H306" ${tinta(1)}/>`;
      s += rot(284, 160, d.sobre, { ancla: 'middle', tam: 14, peso: 600 });
    }
    s += '</g>' + mesa(24, 314, 167);
    s += rot(W / 2, ALTO_BAL - 8, d.nombre || 'Balanza de cocina', { ancla: 'middle', tam: 14 });
    return T.svg(W, ALTO_BAL, s, { alt: alt(d) });
  }
  function geometriaBalanza(d) {
    const textos = [Object.assign(cajaTexto(d.lectura || '?', 160, 154, 15, 700), { marco: [122, 136, 198, 160] }), cajaTexto(d.nombre || 'Balanza de cocina', W / 2, ALTO_BAL - 8, 14, 400)];
    if (d.rotulo) textos.push(cajaTexto(d.rotulo, W / 2, 18, 15, 700));
    if (d.sobre) textos.push(Object.assign(cajaTexto(d.sobre, 284, 160, 14, 600), { marco: [262, 134, 306, 166] }));
    return { W, H: ALTO_BAL, M, textos, objetos: [caja('frasco', 128, 46, 192, 120), caja('balanza', 72, 122, 248, 166)].concat(d.sobre ? [caja('sobre', 262, 134, 306, 166)] : []) };
  }

  // ---------- Vista «barra» ----------
  const ALTO_BARRA = 236, BX0 = 128, BX1 = 182, BY0 = 40, BY1 = 214;
  const gTxt = x => `${String(Math.round(x * 10) / 10).replace('.', ',')} g`;
  function barraDe(d) {
    const sto = Math.max(0, +d.sto || 0), ste = Math.max(0, +d.ste || 0), tot = sto + ste || 1, f = sto / tot, yS = BY1 - (BY1 - BY0) * f;
    const nombre = d.nombre || 'soluto', lSto = `${nombre}: ${gTxt(sto)}`, lSte = `agua: ${gTxt(ste)}`;
    // Rótulos a la derecha, cada uno en el medio de su tramo, con 20 px de aire entre los dos.
    let ySto = Math.min(BY1 + 4, (yS + BY1) / 2 + 5), ySte = Math.max(BY0 + 14, (BY0 + yS) / 2 + 5);
    if (ySto - ySte < 20) ySte = ySto - 20;
    return { sto, ste, tot, f, yS, lSto, lSte, ySto, ySte, pct: `${String(Math.round(1000 * f) / 10).replace('.', ',')} %` };
  }
  function dibujarBarra(d) {
    const b = barraDe(d);
    let s = rot(W / 2, 22, `Solución: ${gTxt(b.tot)}`, { ancla: 'middle', tam: 15, peso: 700 });
    s += `<rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    if (b.f > 0) s += `<rect x="${BX0}" y="${n(b.yS)}" width="${BX1 - BX0}" height="${n(BY1 - b.yS)}" fill="currentColor" fill-opacity="0.4"/>`;
    for (let k = 0; k <= 4; k++) {
      const y = BY1 - (BY1 - BY0) * k / 4;
      s += `<path d="M${BX0 - 6} ${n(y)}H${BX0}" ${tinta(1.2)}/>` + rot(BX0 - 10, y + 5, `${25 * k} %`, { ancla: 'end', tam: 14 });
    }
    if (!d.oculto && b.f > 0) s += `<path d="M${BX0 - 8} ${n(b.yS)}H${BX1 + 6}" stroke="var(--c-o)" stroke-width="3" stroke-linecap="round"/>`;
    s += rot(BX1 + 10, b.ySte, b.lSte, { tam: 14 }) + rot(BX1 + 10, b.ySto, b.lSto, { tam: 14, peso: 700 });
    return T.svg(W, ALTO_BARRA, s, { alt: alt(d) });
  }
  function geometriaBarra(d) {
    const b = barraDe(d), textos = [cajaTexto(`Solución: ${gTxt(b.tot)}`, W / 2, 22, 15, 700), cajaTexto(b.lSte, BX1 + 10, b.ySte, 14, 400, 'start'), cajaTexto(b.lSto, BX1 + 10, b.ySto, 14, 700, 'start')];
    for (let k = 0; k <= 4; k++) textos.push(cajaTexto(`${25 * k} %`, BX0 - 10, BY1 - (BY1 - BY0) * k / 4 + 5, 14, 400, 'end'));
    return { W, H: ALTO_BARRA, M, textos, objetos: [caja('columna', BX0 - 8, BY0, BX1 + 6, BY1)], barra: b };
  }

  // ---------- Vista «botellas» ----------
  const ALTO_BOT = 200, CX_BOT = [90, 230];
  function dibujarBotellas(d) {
    let s = '<g class="kit-objeto" data-objeto="botellas" data-prueba="si">';
    (d.etiquetas || []).slice(0, 2).forEach((e, k) => {
      const cx = CX_BOT[k];
      s += rot(cx, 22, e.titulo, { ancla: 'middle', tam: 16, peso: 700 });
      s += `<path d="M${cx - 38} 180V82Q${cx - 38} 70 ${cx - 14} 66V50H${cx + 14}V66Q${cx + 38} 70 ${cx + 38} 82V180Z" fill="currentColor" fill-opacity="0.3" ${tinta(2)}/>`;
      s += `<rect x="${cx - 16}" y="34" width="32" height="16" rx="3" fill="currentColor" fill-opacity="0.5" ${tinta(1.3)}/>`;
      s += `<rect x="${cx - 34}" y="92" width="68" height="64" rx="3" fill="var(--card)" ${tinta(1.2)}/>`;
      (e.lineas || []).slice(0, 3).forEach((l, i) => { s += rot(cx, 112 + 19 * i, l.t, { ancla: 'middle', tam: 14, peso: i ? 700 : 400, color: l.c }); });
    });
    s += '</g>' + mesa(30, 290, 181);
    return T.svg(W, ALTO_BOT, s, { alt: alt(d) });
  }
  function geometriaBotellas(d) {
    const textos = [], objetos = [];
    (d.etiquetas || []).slice(0, 2).forEach((e, k) => {
      const cx = CX_BOT[k];
      textos.push(cajaTexto(e.titulo, cx, 22, 16, 700));
      (e.lineas || []).slice(0, 3).forEach((l, i) => textos.push(Object.assign(cajaTexto(l.t, cx, 112 + 19 * i, 14, i ? 700 : 400), { marco: [cx - 34, 92, cx + 34, 156] })));
      objetos.push(caja('botella', cx - 38, 34, cx + 38, 180));
    });
    return { W, H: ALTO_BOT, M, textos, objetos };
  }

  function alt(d) {
    if (d.alt) return d.alt;
    if (d.vista === 'balanza') return `Una balanza de cocina con un frasco tapado de agua encima${d.contenido === 'granos' ? ', con granos de azúcar en el fondo' : ''}; la pantalla marca ${d.lectura || '?'}${d.sobre ? `; al lado, un sobre de azúcar de ${d.sobre}` : ''}. Dibujo de prueba.`;
    if (d.vista === 'barra') { const b = barraDe(d); return `Una columna que representa ${gTxt(b.tot)} de solución: abajo, ${b.lSto}; arriba, ${b.lSte}${d.oculto ? '' : `; el soluto llega al ${b.pct} de la escala`}.`; }
    if (d.vista === 'botellas') return `Dos frascos opacos del mismo tamaño: ${(d.etiquetas || []).map(e => `${e.titulo}, con la etiqueta ${(e.lineas || []).map(l => l.t).join(', ')}`).join('; ')}. No se ve cuánto líquido tiene cada uno.`;
    return `${NOMBRE_OBJ[d.objeto]}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  }
  const VISTAS = { objeto: [dibujarObjeto, geometriaObjeto], balanza: [dibujarBalanza, geometriaBalanza], barra: [dibujarBarra, geometriaBarra], botellas: [dibujarBotellas, geometriaBotellas] };
  const vista = d => VISTAS[d && d.vista] || VISTAS.objeto;
  const dibujar = (d, estado) => vista(d)[0](d, estado || {});
  const geometria = (d, estado) => vista(d)[1](d, estado || {});
  return { id: 'quim-soluciones', dibujar, alt: d => alt(d), geometria, barraDe, constantes: { W, M, ALTO_OBJ, BX0, BX1, BY0, BY1 }, OBJETOS: Object.keys(OBJETOS) };
});
