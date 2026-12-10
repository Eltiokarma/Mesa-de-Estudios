/*
 * Pieza «quim-electro» (10 dic 2026, etapa 17 de química, «Electroquímica»): los objetos de la primera pantalla de cada
 * idea y el diagrama de Pourbaix. Los objetos son dibujo de prueba (data-prueba; Gerson decide después si los reemplaza,
 * docs/plan-calidad.md M4). Las celdas (la pila de dos vasos y la celda electrolítica) están en «quim-celda».
 *
 * Dos vistas:
 *   objeto:  `objeto`: 'linterna' (una linterna de mano abierta, con su tapa suelta y una pila al lado), 'multimetro' (un
 *            multímetro con sus dos puntas sobre una pila; `lectura`, lo que marca su pantalla), 'clavo' (un vaso con
 *            disolución y un clavo dentro; con `capa`, la parte sumergida lleva una capa), 'electrolisis' (un vaso con
 *            agua, dos barras de grafito, una fuente y burbujas en las dos barras; con `quieto`, sin burbujas), 'bano'
 *            (un baño de cobre: una cuchara y una placa colgadas, la fuente, un cronómetro y una balanza; `I`, `t` y `m`
 *            son lo que marcan la fuente, el cronómetro y la balanza; `capa`, de 0 a 1, engruesa la cuchara) y 'calamina'
 *            (una casa con techo de calamina bajo la lluvia). `titulo` arriba y `nombre` debajo.
 *   mapa:    un diagrama potencial-pH: { x: { min, max, paso }, y: { min, max, paso }, lineas: [{ puntos: [[pH, E], …],
 *            resalta, desde, rotulo, en: [pH, E] }], zonas: [{ t, x, y }], punto: { x, y } | null }. Las zonas son los
 *            nombres de las especies; `resalta` engruesa una línea; `rotulo` y `en`, una nota junto a ella; `desde`, el
 *            paso en que aparece. El punto va en violeta (el color del potencial en la unidad).
 * Colores: los objetos, las líneas y los nombres de las zonas en tinta. En 'bano', la masa de la balanza en naranja
 * (c-o). El punto del mapa, en violeta (c-f).
 *
 * datos = { vista, …, alt }. estado = { corte }. Función pura: sin ids, sin azar, sin reloj. Ancho 320.
 * geometria(datos, estado) → { W, H, M, textos, objetos, X, Y, Xi, Yi }: las cajas con las mismas cuentas del dibujo,
 * para la prueba numérica de encuadre y rótulos (docs/molde-unidad.md §6); en el mapa, además, el paso de valor a píxel y
 * de píxel a valor, para el gesto directo de la teoría.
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
  const W = 320, M = 4, n = T.n, ALTO_OBJ = 176, MESA = 147;
  const OBJETOS = ['linterna', 'multimetro', 'clavo', 'electrolisis', 'bano', 'calamina'];
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;
  const caja = (que, x0, y0, x1, y1) => ({ que, x0, y0, x1, y1 });
  const mesa = (a, b) => `<line x1="${a}" y1="${MESA}" x2="${b}" y2="${MESA}" ${tinta(2)}/>`;
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  // Un lienzo que anota las cajas de sus rótulos.
  function lienzo() {
    const textos = [];
    const rot = (x, y, t, o = {}) => {
      const tam = Math.max(14, o.tam || 16), peso = o.peso || 400, ancla = o.ancla || 'start';
      const xx = T.encajar(x, t, ancla, { tam, peso, min: M, max: W - M }), w = T.ancho(t, tam, peso), x0 = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
      textos.push({ txt: String(t), x0, x1: x0 + w, y0: y - 0.78 * tam, y1: y + 0.22 * tam });
      return T.rotulo(x, y, t, Object.assign({ min: M, max: W - M }, o));
    };
    return { textos, rot };
  }
  // Signos dibujados (no son texto): el «+» y el «−» de una pila o de una fuente.
  const mas = (x, y, r = 4) => `<path d="M${n(x - r)} ${n(y)}H${n(x + r)}M${n(x)} ${n(y - r)}V${n(y + r)}" ${tinta(1.8)}/>`;
  const menos = (x, y, r = 4) => `<path d="M${n(x - r)} ${n(y)}H${n(x + r)}" ${tinta(1.8)}/>`;
  // Una pila cilíndrica acostada: cuerpo, borne a la derecha y sus dos signos encima.
  const pila = (x, y, w = 66, h = 24) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="currentColor" fill-opacity="0.12" ${tinta(2)}/><rect x="${x + w}" y="${y + h / 2 - 5}" width="5" height="10" rx="1.5" fill="currentColor" fill-opacity="0.5" ${tinta(1.3)}/>`
    + `<path d="M${x + 16} ${y}V${y + h}" ${tinta(1.2)}/>` + menos(x + 8, y - 9) + mas(x + w - 6, y - 9);
  const vaso = (cx, yL, opac = 0.1, w = 30) => `<path d="M${cx - w + 4} ${MESA - 1}L${cx - w} 66H${cx + w}L${cx + w - 4} ${MESA - 1}Z" fill="none" ${tinta(2)}/>`
    + `<path d="M${n(cx - w + 1 + 4 * (yL - 66) / 80)} ${yL}H${n(cx + w - 1 - 4 * (yL - 66) / 80)}L${cx + w - 5} ${MESA - 2}H${cx - w + 5}Z" fill="currentColor" fill-opacity="${n(opac)}"/><path d="M${n(cx - w + 1 + 4 * (yL - 66) / 80)} ${yL}H${n(cx + w - 1 - 4 * (yL - 66) / 80)}" ${tinta(1.2)}/>`;
  const burbujas = (x, lado, ys) => ys.map(([dy, r, dx]) => `<circle cx="${n(x + lado * (dx || 7))}" cy="${dy}" r="${r}" fill="none" ${tinta(1.3)}/>`).join('');
  // Una fuente del laboratorio: caja con perilla, dos bornes y una pantalla.
  const fuente = (x, y, w = 84, h = 44) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="var(--card)" ${tinta(2)}/><rect x="${x + 8}" y="${y + 8}" width="${w - 36}" height="${h - 20}" rx="3" fill="currentColor" fill-opacity="0.08" ${tinta(1.3)}/>`
    + `<circle cx="${x + w - 14}" cy="${y + 16}" r="7" fill="none" ${tinta(1.5)}/><path d="M${x + w - 14} ${y + 16}L${x + w - 10} ${y + 11}" ${tinta(1.5)}/>`;
  const crono = (cx, cy, r = 12) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--card)" ${tinta(2)}/><rect x="${cx - 3}" y="${cy - r - 6}" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.5" ${tinta(1.2)}/><path d="M${cx} ${cy}L${cx + 5} ${cy - 6}" ${tinta(1.8)}/>`;
  const balanza = (cx, cy) => `<path d="M${cx - 13} ${cy + 8}H${cx + 13}L${cx + 9} ${cy - 1}H${cx - 9}Z" fill="currentColor" fill-opacity="0.12" ${tinta(1.8)}/><path d="M${cx - 12} ${cy - 5}H${cx + 12}" ${tinta(2)}/><path d="M${cx} ${cy - 5}V${cy - 1}" ${tinta(1.5)}/>`;

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  function objeto(d) {
    const L = lienzo(), objetos = [];
    let s = '';
    switch (d.objeto) {
      case 'linterna': {
        // Cuerpo, cabeza con su vidrio, interruptor, la tapa de atrás suelta y una pila al lado.
        s += `<rect x="58" y="104" width="100" height="30" rx="5" fill="currentColor" fill-opacity="0.1" ${tinta(2)}/><path d="M158 104L190 92V146L158 134Z" fill="currentColor" fill-opacity="0.18" ${tinta(2)}/>`;
        s += `<path d="M190 92Q198 119 190 146" fill="none" ${tinta(2)}/><rect x="100" y="97" width="22" height="7" rx="2" fill="currentColor" fill-opacity="0.45" ${tinta(1.3)}/>`;
        s += [72, 84, 96].map(x => `<path d="M${x} 108V130" ${tinta(1)}/>`).join('');
        s += `<rect x="24" y="106" width="18" height="34" rx="4" fill="currentColor" fill-opacity="0.25" ${tinta(2)}/><path d="M30 112V134M36 112V134" ${tinta(1)}/>`;
        s += pila(222, 122);
        objetos.push(caja('linterna', 24, 92, 198, 146), caja('pila', 222, 108, 293, 146));
        s += mesa(14, 306);
        break;
      }
      case 'multimetro': {
        // El multímetro, con su pantalla y su perilla; dos cables salen de abajo y tocan los extremos de una pila.
        s += `<rect x="176" y="34" width="92" height="112" rx="9" fill="var(--card)" ${tinta(2)}/><rect x="188" y="44" width="68" height="28" rx="4" fill="currentColor" fill-opacity="0.08" ${tinta(1.4)}/>`;
        s += `<circle cx="222" cy="104" r="17" fill="none" ${tinta(1.8)}/><path d="M222 104L231 92" ${tinta(2.4)}/><circle cx="190" cy="136" r="3.5" fill="currentColor"/><circle cx="204" cy="136" r="3.5" fill="none" ${tinta(1.6)}/>`;
        if (d.lectura) s += L.rot(222, 64, d.lectura, { ancla: 'middle', peso: 700, clase: 'kit-num' });
        s += pila(52, 122);
        s += `<path d="M190 136C170 136 160 100 136 116" fill="none" ${tinta(1.8)}/><path d="M204 136C204 70 70 60 40 112" fill="none" ${tinta(1.8)}/>`;
        s += `<path d="M136 116l-11 9" ${tinta(3.2)}/><path d="M40 112l9 12" ${tinta(3.2)}/>`;
        objetos.push(caja('multímetro', 176, 34, 268, 146), caja('pila', 36, 66, 140, 146));
        s += mesa(14, 306);
        break;
      }
      case 'clavo': {
        // Un vaso con disolución y un clavo apoyado dentro; con `capa`, lo sumergido lleva una capa punteada.
        s += vaso(160, 92, 0.16, 38);
        s += `<path d="M182 52L147 140" ${tinta(5)}/><path d="M174 48L190 55" ${tinta(5)}/>`;
        if (d.capa) s += `<path d="M168 92L147 140" fill="none" stroke="currentColor" stroke-width="10" stroke-opacity="0.35" stroke-linecap="round"/><path d="M174 92L153 140M162 92L141 140" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3"/>`;
        objetos.push(caja('vaso', 122, 48, 198, 146));
        s += mesa(60, 260);
        break;
      }
      case 'electrolisis': {
        // Un vaso con agua, dos barras de grafito colgadas de una regla y una fuente; burbujas en las dos barras.
        s += vaso(98, 86, 0.08, 46);
        s += `<path d="M48 56H148" ${tinta(3)}/><rect x="74" y="50" width="9" height="84" rx="2" fill="currentColor" fill-opacity="0.55" ${tinta(1.3)}/><rect x="113" y="50" width="9" height="84" rx="2" fill="currentColor" fill-opacity="0.55" ${tinta(1.3)}/>`;
        if (!d.quieto) s += burbujas(74, -1, [[126, 2.5], [112, 3.2], [98, 2.4]]) + burbujas(122, 1, [[128, 2.4], [116, 2.2], [103, 3], [93, 2.2, 12]]);
        s += fuente(206, 88) + mas(222, 140) + menos(270, 140);
        s += `<path d="M78 50V38H228V88" fill="none" ${tinta(1.6)}/><path d="M118 50V28H272V88" fill="none" ${tinta(1.6)}/>`;
        objetos.push(caja('vaso', 48, 28, 148, 146), caja('fuente', 206, 28, 290, 146));
        s += mesa(14, 306);
        break;
      }
      case 'bano': {
        // El baño: una cuba con disolución, una cuchara y una placa colgadas de una barra; la fuente, el cronómetro y la balanza.
        const capa = lim(d.capa === undefined ? 0 : +d.capa, 0, 1);
        s += `<path d="M18 74V146H150V74" fill="none" ${tinta(2)}/><rect x="20" y="86" width="128" height="59" fill="currentColor" fill-opacity="0.09"/><path d="M20 86H148" ${tinta(1.2)}/><path d="M10 62H158" ${tinta(3)}/>`;
        s += `<path d="M56 62V96" ${tinta(2.2)}/><ellipse cx="56" cy="114" rx="${n(11 + 3 * capa)}" ry="${n(17 + 3 * capa)}" fill="currentColor" fill-opacity="${n(0.2 + 0.25 * capa)}" ${tinta(1.8 + 1.6 * capa)}/>`;
        s += `<path d="M116 62V72" ${tinta(2.2)}/><rect x="106" y="72" width="20" height="62" rx="2" fill="currentColor" fill-opacity="0.4" ${tinta(1.6)}/>`;
        s += fuente(184, 26, 98, 40) + menos(210, 75) + mas(256, 75);
        s += `<path d="M56 62V50H172V72H200V66" fill="none" ${tinta(1.5)}/><path d="M116 62V22H300V72H266V66" fill="none" ${tinta(1.5)}/>`;
        s += crono(196, 102, 11) + balanza(196, 132);
        if (d.I) s += L.rot(219, 51, d.I, { ancla: 'middle', peso: 700, clase: 'kit-num' });
        if (d.t) s += L.rot(216, 107, d.t, { peso: 600, clase: 'kit-num' });
        if (d.m) s += L.rot(216, 139, d.m, { peso: 700, color: 'o', clase: 'kit-num' });
        objetos.push(caja('baño', 10, 22, 158, 146), caja('fuente', 184, 26, 282, 66), caja('cronómetro', 185, 85, 207, 113), caja('balanza', 183, 127, 209, 140));
        s += mesa(6, 314);
        break;
      }
      default: {
        // 'calamina': una casa con techo de calamina (las ondas de la plancha) y la lluvia que cae.
        s += `<rect x="96" y="96" width="128" height="50" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/><rect x="146" y="112" width="26" height="34" fill="none" ${tinta(1.6)}/><rect x="186" y="110" width="22" height="18" fill="none" ${tinta(1.4)}/>`;
        s += `<path d="M78 98L132 62H242L242 98Z" fill="currentColor" fill-opacity="0.2" ${tinta(2)}/>`;
        s += [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => `<path d="M${n(92 + k * 17.5)} 95L${n(138 + k * 12.2)} 64" ${tinta(1.1)}/>`).join('');
        if (!d.seco) s += [[60, 34], [92, 28], [126, 36], [160, 28], [196, 36], [230, 28], [262, 36], [78, 60], [270, 66]].map(([x, y]) => `<path d="M${x} ${y}l-4 11" ${tinta(1.5)}/>`).join('');
        objetos.push(caja('casa', 78, 62, 242, 146));
        s += mesa(40, 280);
      }
    }
    if (d.titulo) s += L.rot(160, 16, d.titulo, { ancla: 'middle', tam: 14, peso: 600 });
    if (d.nombre) s += L.rot(160, 168, d.nombre, { ancla: 'middle', tam: 14 });
    return { s: `<g data-objeto="${T.esc(d.objeto)}" data-prueba="si">${s}</g>`, H: ALTO_OBJ, textos: L.textos, objetos };
  }

  // ---------- Vista «mapa» (diagrama potencial-pH) ----------
  const PX0 = 52, PX1 = 306, PY0 = 24, PY1 = 184, ALTO_MAPA = 226;
  function escalas(d) {
    const sx = (d.x.max - d.x.min) || 1, sy = (d.y.max - d.y.min) || 1;
    const X = v => PX0 + (PX1 - PX0) * (v - d.x.min) / sx, Y = v => PY1 - (PY1 - PY0) * (v - d.y.min) / sy;
    const Xi = px => d.x.min + (px - PX0) * sx / (PX1 - PX0), Yi = py => d.y.min + (PY1 - py) * sy / (PY1 - PY0);
    return { X, Y, Xi, Yi };
  }
  function mapa(d, estado = {}) {
    const L = lienzo(), { X, Y, Xi, Yi } = escalas(d), corte = Math.max(0, estado.corte || 0), ve = e => (e.desde || 0) <= corte;
    const fx = v => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', '−');
    let s = `<rect x="${PX0}" y="${PY0}" width="${PX1 - PX0}" height="${PY1 - PY0}" fill="none" ${tinta(1.5)}/>`;
    for (let v = d.x.min; v <= d.x.max + 1e-9; v += d.x.paso) s += `<path d="M${n(X(v))} ${PY1}v5" ${tinta(1.2)}/>` + L.rot(X(v), PY1 + 20, fx(v), { ancla: 'middle', tam: 14 });
    for (let v = d.y.max; v >= d.y.min - 1e-9; v -= d.y.paso) s += `<path d="M${PX0} ${n(Y(v))}h-5" ${tinta(1.2)}/>` + L.rot(PX0 - 8, Y(v) + 5, fx(v), { ancla: 'end', tam: 14 });
    s += L.rot(PX1, PY1 + 38, d.x.nombre || 'pH', { ancla: 'end', tam: 14, peso: 600 }) + L.rot(M, 14, `${d.y.nombre || 'E'}${d.y.unidad ? ` (${d.y.unidad})` : ''}`, { tam: 14, peso: 600 });
    for (const l of d.lineas || []) {
      if (!ve(l)) continue;
      const pts = l.puntos.map(([a, b]) => `${n(X(a))} ${n(Y(b))}`).join('L');
      s += `<path class="kit-linea${l.resalta ? ' kit-nuevo' : ''}" d="M${pts}" fill="none" stroke="currentColor" stroke-width="${l.resalta ? 4.5 : 2.2}" stroke-linejoin="round" stroke-linecap="round"${l.tenue ? ' stroke-opacity="0.4"' : ''}/>`;
      if (l.rotulo && l.en) s += L.rot(X(l.en[0]), Y(l.en[1]), l.rotulo, { ancla: l.ancla || 'middle', tam: 14, peso: 600 });
    }
    for (const z of d.zonas || []) if (ve(z)) s += L.rot(X(z.x), Y(z.y) + 5, z.t, { ancla: 'middle', peso: 700 });
    let objetos = [];
    if (d.punto) {
      const px = X(lim(d.punto.x, d.x.min, d.x.max)), py = Y(lim(d.punto.y, d.y.min, d.y.max));
      s += `<path d="M${n(px)} ${PY1}V${n(py)}H${PX0}" fill="none" stroke="var(--c-f)" stroke-width="1.2" stroke-dasharray="3 4" stroke-opacity="0.8"/><circle class="kit-punto" cx="${n(px)}" cy="${n(py)}" r="6.5" fill="var(--c-f)" stroke="var(--card)" stroke-width="2"/>`;
      objetos = [caja('punto', px - 6.5, py - 6.5, px + 6.5, py + 6.5)];
    }
    return { s, H: ALTO_MAPA, textos: L.textos, objetos, X, Y, Xi, Yi };
  }

  const armar = (d, estado) => (d.vista === 'mapa' ? mapa(d, estado) : objeto(d));
  const dibujar = (d, estado = {}) => { const r = armar(d, estado); return T.svg(W, r.H, r.s, { alt: alt(d) }); };
  function geometria(d, estado = {}) { const r = armar(d, estado); return { W, H: r.H, M, textos: r.textos, objetos: r.objetos, X: r.X, Y: r.Y, Xi: r.Xi, Yi: r.Yi }; }
  const ALT_OBJ = {
    linterna: 'Una linterna de mano abierta, con la tapa de atrás suelta y su pila al lado, sobre una mesa.',
    multimetro: 'Un multímetro con sus dos puntas sobre los extremos de una pila.',
    clavo: 'Un vaso con una disolución y un clavo de hierro apoyado dentro.',
    electrolisis: 'Un vaso con agua y dos barras de grafito unidas por cables a una fuente; salen burbujas junto a las dos barras.',
    bano: 'Un baño de cobre: una cuchara y una placa cuelgan dentro de una cuba con disolución, unidas a una fuente; al lado, un cronómetro y una balanza.',
    calamina: 'Una casa con techo de calamina bajo la lluvia.',
  };
  function alt(d) {
    if (d.alt) return d.alt;
    if (d.vista === 'mapa') return `Diagrama de potencial contra pH con las zonas ${(d.zonas || []).map(z => z.t).join(', ')}${d.punto ? ` y un punto en pH ${String(d.punto.x).replace('.', ',')} y ${String(d.punto.y).replace('.', ',').replace('-', '−')} V` : ''}.`;
    return `${ALT_OBJ[d.objeto] || ALT_OBJ.calamina}${d.objeto === 'multimetro' && d.lectura ? ` La pantalla marca ${d.lectura}.` : ''}${d.objeto === 'bano' && d.m ? ` La fuente marca ${d.I}, el cronómetro ${d.t} y la balanza ${d.m}.` : ''}`;
  }
  return { id: 'quim-electro', dibujar, alt, geometria, OBJETOS, PLANO: { PX0, PX1, PY0, PY1 } };
});
