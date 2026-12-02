/*
 * Pieza «quim-gases» (1 dic 2026, etapa 11 de química, «Estado gaseoso»): los objetos de todos los días de la primera
 * pantalla de cada idea y el tubo donde dos gases se encuentran (ley de Graham). Los objetos son dibujo de prueba
 * (data-prueba; Gerson decide después si los reemplaza, docs/plan-calidad.md M4).
 *
 * Afirmación de la figura: en la vista tubo, el largo dibujado es proporcional a la distancia; la marca del encuentro va
 * donde dicen los datos (o con «?» si es lo que se pide), y cada gas entra por su extremo.
 *
 * Dos vistas:
 *   objeto: `objeto`: 'llanta' (rueda de bicicleta con su inflador de pie y el manómetro), 'jeringa' (jeringa con la
 *           punta tapada), 'pelota' (pelota de fútbol), 'buceo' (tanque de buceo con su regulador), 'globo' (globo de
 *           fiesta atado a un peso), 'botella' (botella con vinagre y un globo con bicarbonato en la boca);
 *           `etiqueta`: texto corto sobre el objeto (solo 'globo' y 'buceo'); `nombre` debajo y `titulo` arriba.
 *   tubo:   `izq` y `der` (los gases de cada extremo), `largo` (rótulo del largo entero, p. ej. '100 cm'), `marca` (0..1,
 *           fracción del largo desde la izquierda; sin marca, no se dibuja), `rotuloMarca` (lo que dice la marca: '?' o
 *           '80 cm'), `desde` (el corte desde el que se ve la marca), `cotaMarca` (true: el rótulo va en una cota desde
 *           el extremo izquierdo hasta la marca, debajo de la del largo, y la figura crece 40 px).
 * Colores: todo en tinta; sin tokens de variable (un dibujo de objetos no es un dibujo de variables).
 *
 * datos = { vista: 'objeto' | 'tubo', …, alt }. estado = { corte }. Función pura: sin ids, sin azar, sin reloj.
 * Ancho 320; alto 176 en la vista objeto y 132 en la del tubo.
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
  const W = 320, M = 4, n = T.n, ALTO_OBJ = 176, ALTO_TUBO = 132;
  const tinta = (g = 2) => `stroke="currentColor" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round"`;
  const caja = (que, x0, y0, x1, y1) => ({ que, x0, y0, x1, y1 });
  const cajaTexto = (txt, x, base, tam, peso, ancla = 'middle') => {
    const w = T.ancho(txt, tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    return { que: 'texto', txt, x0, x1: x0 + w, y0: base - 0.78 * tam, y1: base + 0.22 * tam };
  };

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  function llanta() {
    // Rueda de bicicleta (llanta, aro y rayos), su válvula arriba a la derecha, la manguera y el inflador de pie con el
    // manómetro redondo y su aguja.
    let s = `<circle cx="104" cy="96" r="50" fill="none" ${tinta(6)}/><circle cx="104" cy="96" r="42" fill="none" ${tinta(1.6)}/>`;
    s += `<circle cx="104" cy="96" r="5" fill="currentColor" fill-opacity="0.3" ${tinta(1.4)}/>`;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += `<line x1="${n(104 + 5 * Math.cos(a))}" y1="${n(96 + 5 * Math.sin(a))}" x2="${n(104 + 42 * Math.cos(a))}" y2="${n(96 + 42 * Math.sin(a))}" ${tinta(0.9)}/>`; }
    s += `<path d="M136 64L142 58" ${tinta(2.4)}/>`;
    s += `<path d="M142 58Q170 40 200 70T228 136" fill="none" ${tinta(1.6)}/>`;
    // El inflador: base, cuerpo, vástago y manija; el manómetro, a media altura.
    s += `<path d="M206 146H258" ${tinta(3)}/><rect x="224" y="62" width="14" height="82" rx="3" fill="currentColor" fill-opacity="0.1" ${tinta(1.8)}/>`;
    s += `<line x1="231" y1="62" x2="231" y2="40" ${tinta(2)}/><path d="M212 38H250" ${tinta(4)}/>`;
    s += `<circle cx="252" cy="100" r="14" fill="var(--card)" ${tinta(1.6)}/><line x1="252" y1="100" x2="260" y2="92" ${tinta(1.6)}/>`;
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.8 + 0.35 * k); s += `<line x1="${n(252 + 10 * Math.cos(a))}" y1="${n(100 + 10 * Math.sin(a))}" x2="${n(252 + 13 * Math.cos(a))}" y2="${n(100 + 13 * Math.sin(a))}" ${tinta(1)}/>`; }
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function jeringa() {
    // Jeringa acostada, con la punta tapada (tapón a la izquierda), el émbolo a la derecha y su escala.
    let s = `<rect x="70" y="80" width="160" height="34" rx="3" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    s += `<path d="M70 92H58V102H70" fill="none" ${tinta(2)}/><rect x="44" y="89" width="14" height="16" rx="3" fill="currentColor" fill-opacity="0.35" ${tinta(1.6)}/>`;
    s += `<rect x="178" y="82" width="8" height="30" fill="currentColor" fill-opacity="0.45"/>`;
    s += `<line x1="186" y1="97" x2="262" y2="97" ${tinta(3)}/><path d="M262 78V116" ${tinta(4)}/><path d="M230 74V120" ${tinta(2.4)}/>`;
    for (let k = 0; k < 9; k++) s += `<line x1="${84 + 16 * k}" y1="80" x2="${84 + 16 * k}" y2="${k % 2 ? 86 : 90}" ${tinta(1)}/>`;
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/><path d="M90 114V146M210 114V146" ${tinta(1.2)}/>`;
    return s;
  }
  function pelota() {
    // Pelota de fútbol: el pentágono del centro y las costuras que salen de cada vértice.
    let s = `<circle cx="160" cy="96" r="50" fill="currentColor" fill-opacity="0.05" ${tinta(2)}/>`;
    const p = []; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; p.push([160 + 15 * Math.cos(a), 96 + 15 * Math.sin(a), a]); }
    s += `<path d="M${p.map(q => `${n(q[0])} ${n(q[1])}`).join('L')}Z" fill="currentColor" fill-opacity="0.55" ${tinta(1.4)}/>`;
    for (const [x, y, a] of p) s += `<line x1="${n(x)}" y1="${n(y)}" x2="${n(160 + 36 * Math.cos(a))}" y2="${n(96 + 36 * Math.sin(a))}" ${tinta(1.4)}/>`;
    s += `<line x1="80" y1="147" x2="240" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function buceo() {
    // Tanque de buceo parado: cuerpo redondeado, grifería arriba, manguera y boquilla del regulador.
    let s = `<path d="M108 146V60Q108 44 130 44Q152 44 152 60V146Z" fill="currentColor" fill-opacity="0.08" ${tinta(2)}/>`;
    s += `<rect x="124" y="30" width="12" height="14" rx="2" fill="currentColor" fill-opacity="0.3" ${tinta(1.6)}/><path d="M136 36H150" ${tinta(3)}/>`;
    s += `<path d="M150 36Q200 30 206 80T236 120" fill="none" ${tinta(1.8)}/><rect x="226" y="116" width="26" height="16" rx="6" fill="var(--card)" ${tinta(1.8)}/>`;
    s += `<line x1="60" y1="147" x2="280" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function globo() {
    // Globo de fiesta con su nudo y la cinta, atado a un peso sobre la mesa.
    let s = `<ellipse cx="160" cy="68" rx="34" ry="42" fill="currentColor" fill-opacity="0.08" ${tinta(2)}/>`;
    s += `<path d="M155 110L160 116L165 110Z" fill="currentColor" ${tinta(1.2)}/><path d="M160 116Q150 126 162 134T160 140" fill="none" ${tinta(1.2)}/>`;
    s += `<rect x="150" y="138" width="20" height="9" rx="2" fill="currentColor" fill-opacity="0.35" ${tinta(1.4)}/>`;
    s += `<path d="M146 46Q150 38 158 36" fill="none" ${tinta(1.4)}/>`;
    s += `<line x1="80" y1="147" x2="240" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function botella() {
    // Botella de plástico con vinagre hasta un tercio y, en la boca, un globo a medio inflar con el bicarbonato.
    let s = `<path d="M136 146V90Q136 78 148 72V60H172V72Q184 78 184 90V146Z" fill="none" ${tinta(2)}/>`;
    s += `<path d="M138 146V120H182V146Z" fill="currentColor" fill-opacity="0.18"/><line x1="138" y1="120" x2="182" y2="120" ${tinta(1.2)}/>`;
    s += `<path d="M148 60Q140 30 160 24Q180 30 172 60Z" fill="currentColor" fill-opacity="0.08" ${tinta(1.8)}/>`;
    for (const [x, y] of [[156, 50], [163, 46], [160, 54]]) s += `<circle cx="${x}" cy="${y}" r="1.8" fill="currentColor"/>`;
    for (const [x, y] of [[150, 134], [160, 128], [170, 138], [165, 112], [155, 104]]) s += `<circle cx="${x}" cy="${y}" r="2.4" fill="none" ${tinta(1)}/>`;
    s += `<line x1="80" y1="147" x2="240" y2="147" ${tinta(2)}/>`;
    return s;
  }
  const OBJETOS = { llanta, jeringa, pelota, buceo, globo, botella };
  const CAJA_OBJ = { llanta: [40, 37, 290, 148], jeringa: [40, 73, 290, 148], pelota: [80, 45, 240, 148], buceo: [60, 29, 280, 148],
    globo: [80, 25, 240, 148], botella: [80, 23, 240, 148] };
  // Etiqueta sobre el objeto: [x0, y0, x1, y1] del recuadro.
  const ETQ = { globo: [138, 56, 182, 76], buceo: [112, 84, 148, 104] };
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
    return { W, H: ALTO_OBJ, M, textos, objetos: [caja(d.objeto, x0, y0, x1, y1)], dentro };
  }

  // ---------- Vista «tubo» ----------
  // El tubo va de X0 a X1 (el largo entero); los gases se rotulan sobre cada extremo; el largo, en una cota debajo.
  const X0 = 40, X1 = 280, YT = 56, HT = 26;
  const altoTubo = d => (d.cotaMarca && Number.isFinite(d.marca) ? ALTO_TUBO + 40 : ALTO_TUBO);
  const xMarca = d => X0 + (X1 - X0) * Math.max(0, Math.min(1, d.marca));
  const veMarca = (d, corte) => Number.isFinite(d.marca) && !(d.desde && corte < d.desde);
  function dibujarTubo(d, estado = {}) {
    const corte = estado.corte || 0;
    let s = `<rect x="${X0}" y="${YT}" width="${X1 - X0}" height="${HT}" rx="6" fill="currentColor" fill-opacity="0.05" ${tinta(2)}/>`;
    s += `<path d="M${X0 - 8} ${YT - 4}V${YT + HT + 4}M${X1 + 8} ${YT - 4}V${YT + HT + 4}" ${tinta(3)}/>`;
    s += T.rotulo(X0, YT - 14, d.izq, { ancla: 'middle', peso: 700, tam: 15, familia: T.SERIF, min: M, max: W - M });
    s += T.rotulo(X1, YT - 14, d.der, { ancla: 'middle', peso: 700, tam: 15, familia: T.SERIF, min: M, max: W - M });
    s += T.flecha(X0 - 6, YT + HT / 2, X0 + 26, YT + HT / 2, { grosor: 1.6 }) + T.flecha(X1 + 6, YT + HT / 2, X1 - 26, YT + HT / 2, { grosor: 1.6 });
    // Cota del largo: dos topes y una línea, con el rótulo debajo.
    s += `<path d="M${X0} ${YT + HT + 14}V${YT + HT + 24}M${X1} ${YT + HT + 14}V${YT + HT + 24}M${X0} ${YT + HT + 19}H${X1}" fill="none" ${tinta(1.2)}/>`;
    s += T.rotulo((X0 + X1) / 2, YT + HT + 40, d.largo, { ancla: 'middle', peso: 600, tam: 15 });
    if (veMarca(d, corte)) {
      const x = xMarca(d);
      s += `<line class="kit-marca" x1="${n(x)}" y1="${YT - 6}" x2="${n(x)}" y2="${YT + HT + 6}" stroke="currentColor" stroke-width="2.4" stroke-dasharray="4 3"/>`;
      if (d.rotuloMarca && d.cotaMarca) {
        // Cota del encuentro, desde el extremo izquierdo hasta la marca, debajo de la del largo (lector en frío, 1 dic:
        // «80 cm» sobre la marca parecía medido desde el gas de la derecha).
        const yc = YT + HT + 54;
        s += `<path class="kit-marca" d="M${X0} ${yc - 5}V${yc + 5}M${n(x)} ${yc - 5}V${yc + 5}M${X0} ${yc}H${n(x)}" fill="none" ${tinta(1.6)}/>`;
        s += T.rotulo((X0 + x) / 2, yc + 21, d.rotuloMarca, { ancla: 'middle', peso: 700, tam: 15, min: M, max: W - M });
      } else if (d.rotuloMarca) s += T.rotulo(x, YT - 14, d.rotuloMarca, { ancla: 'middle', peso: 700, tam: 15, min: X0 + 30, max: X1 - 30 });
    }
    return T.svg(W, altoTubo(d), s, { alt: alt(d, corte) });
  }
  function geometriaTubo(d, estado = {}) {
    const corte = estado.corte || 0, textos = [cajaTexto(d.izq, X0, YT - 14, 15, 700), cajaTexto(d.der, X1, YT - 14, 15, 700), cajaTexto(d.largo, (X0 + X1) / 2, YT + HT + 40, 15, 600)];
    if (veMarca(d, corte) && d.rotuloMarca && d.cotaMarca) textos.push(cajaTexto(d.rotuloMarca, (X0 + xMarca(d)) / 2, YT + HT + 75, 15, 700));
    else if (veMarca(d, corte) && d.rotuloMarca) {
      const x = Math.max(X0 + 30 + T.ancho(d.rotuloMarca, 15, 700) / 2, Math.min(X1 - 30 - T.ancho(d.rotuloMarca, 15, 700) / 2, xMarca(d)));
      textos.push(cajaTexto(d.rotuloMarca, x, YT - 14, 15, 700));
    }
    return { W, H: altoTubo(d), M, textos, objetos: [caja('tubo', X0 - 9, YT - 5, X1 + 9, YT + HT + 25)], dentro: [] };
  }

  const NOMBRE_OBJ = {
    llanta: 'Una rueda de bicicleta conectada por una manguera a un inflador de pie con su manómetro redondo',
    jeringa: 'Una jeringa acostada, con la punta tapada y el émbolo a la derecha',
    pelota: 'Una pelota de fútbol sobre el piso',
    buceo: 'Un tanque de buceo parado, con su manguera y la boquilla del regulador',
    globo: 'Un globo de fiesta inflado, atado con una cinta a un peso sobre la mesa',
    botella: 'Una botella con vinagre hasta abajo y, en la boca, un globo a medio inflar con bicarbonato',
  };
  function alt(d, corte = 0) {
    if (d.alt) return d.alt;
    if (d.vista === 'tubo') return `Tubo de ${d.largo}: ${d.izq} entra por la izquierda y ${d.der} por la derecha${veMarca(d, corte) ? `; la marca del encuentro dice ${d.rotuloMarca || 'nada'}` : ''}.`;
    return `${NOMBRE_OBJ[d.objeto]}${d.etiqueta ? `, con la etiqueta ${d.etiqueta}` : ''}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  }
  const dibujar = (d, estado) => (d.vista === 'tubo' ? dibujarTubo(d, estado) : dibujarObjeto(d));
  const geometria = (d, estado) => (d.vista === 'tubo' ? geometriaTubo(d, estado) : geometriaObjeto(d));
  return { id: 'quim-gases', dibujar, alt: d => alt(d), geometria, constantes: { W, M, ALTO_OBJ, ALTO_TUBO, X0, X1 }, OBJETOS: Object.keys(OBJETOS) };
});
