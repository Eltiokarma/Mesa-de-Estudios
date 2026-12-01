/*
 * Pieza «quim-estequio» (1 dic 2026, etapa 10 de química, «Estequiometría»): los objetos de todos los días de la primera
 * pantalla de cada idea y la balanza de masas de antes y después de una reacción. Los objetos son dibujo de prueba
 * (data-prueba; Gerson decide después si los reemplaza, docs/plan-calidad.md M4).
 *
 * Afirmación de la figura: en la vista balanza, las dos barras van a la misma escala, así que el largo es la masa; lo que
 * no reaccionó va punteado y sigue en la barra de después: la masa total no cambia si se cuenta lo que sobra.
 *
 * Dos vistas:
 *   objeto: `objeto`: 'electrolisis' (aparato de electrólisis del agua: dos tubos con gas, uno con el doble que el otro),
 *           'magnesio' (cinta de magnesio que arde, en una pinza sobre el mechero), 'cohete' (cohete con dos tanques,
 *           hidrógeno abajo y oxígeno arriba), 'hierro' (tubo de ensayo con limaduras de hierro y azufre sobre el mechero),
 *           'caliza' (saco de piedra caliza junto a una balanza), 'antiacido' (frasco de pastillas antiácidas);
 *           `etiqueta`: texto corto en la etiqueta (solo 'caliza' y 'antiacido'); `nombre` debajo y `titulo` arriba.
 *   balanza: `filas`: [{ titulo, tramos: [{ t, m, sobra, desde }], desde }] (1 o 2): cada tramo es una sustancia con su
 *           masa `m` (en g); `sobra: true` lo dibuja punteado (lo que no reaccionó). `escala`: la masa del ancho entero
 *           (por omisión, la fila más pesada). Bajo cada barra, la cuenta «Fe 56 g + S 40 g = 96 g», con las masas en
 *           naranja (c-o: la masa es naranja en toda la unidad). Con `desde: k`, la fila o el tramo aparece con corte ≥ k.
 * Colores: las masas en naranja (c-o); los objetos, las fórmulas y las barras en tinta; sin verde.
 *
 * datos = { vista: 'objeto' | 'balanza', … , alt }. estado = { corte }. Función pura: sin ids, sin azar, sin reloj.
 * Ancho 320; alto 176 en la vista objeto y 16 + 84 por fila en la balanza.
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
  const fmt = x => Kit.formatear(x, 2);

  // ---------- Vista «objeto» (banda y = 24 a 148, sobre la mesa en y = 147) ----------
  const mechero = cx => `<path d="M${cx - 16} 146L${cx - 10} 110H${cx + 10}L${cx + 16} 146Z" fill="currentColor" fill-opacity="0.12" ${tinta(2)}/>`
    + `<rect x="${cx - 6}" y="98" width="12" height="12" rx="2" fill="none" ${tinta(1.6)}/>`
    + `<path d="M${cx - 6} 98Q${cx - 9} 84 ${cx} 70Q${cx + 9} 84 ${cx + 6} 98Z" fill="currentColor" fill-opacity="0.2" ${tinta(1.4)}/>`;
  function electrolisis() {
    // Dos tubos invertidos en una cubeta con agua; arriba de cada uno, gas: el de la izquierda (hidrógeno) con el doble
    // de alto que el de la derecha (oxígeno). Cables hasta una pila.
    let s = `<path d="M70 104V146H250V104" fill="none" ${tinta(2)}/>`;
    s += `<rect x="72" y="112" width="176" height="33" fill="currentColor" fill-opacity="0.1"/>`;
    for (const [x, gas] of [[110, 56], [190, 28]]) {
      s += `<path d="M${x - 14} 132V40Q${x - 14} 30 ${x} 30Q${x + 14} 30 ${x + 14} 40V132" fill="none" ${tinta(2)}/>`;
      s += `<rect x="${x - 12}" y="${32 + gas}" width="24" height="${100 - gas}" fill="currentColor" fill-opacity="0.12"/>`;
      s += `<line x1="${x - 12}" y1="${32 + gas}" x2="${x + 12}" y2="${32 + gas}" ${tinta(1.2)}/>`;
      for (const k of [0, 1, 2]) s += `<circle cx="${x - 4 + 4 * k}" cy="${124 - 10 * k}" r="2" fill="none" ${tinta(1)}/>`;
      s += `<path d="M${x} 136V146" ${tinta(1.6)}/>`;
    }
    // Rótulos de los gases, a la izquierda de cada tubo (en la serif de las fórmulas).
    s += T.rotulo(84, 52, 'H₂', { ancla: 'middle', tam: 15, peso: 700, familia: T.SERIF }) + T.rotulo(160, 52, 'O₂', { ancla: 'middle', tam: 15, peso: 700, familia: T.SERIF });
    // La pila de pie, con sus dos bornes marcados + y − (lector en frío, 1 dic: la cajita sola no se reconocía). Cables sin
    // cruzarse: el del O₂ va al borne + por la izquierda; el del H₂, al borne − por la derecha.
    s += `<rect x="264" y="114" width="28" height="33" rx="3" fill="currentColor" fill-opacity="0.15" ${tinta(1.6)}/>`;
    s += `<rect x="268" y="109" width="6" height="5" fill="currentColor" ${tinta(1.2)}/><rect x="282" y="109" width="6" height="5" fill="currentColor" ${tinta(1.2)}/>`;
    s += `<path d="M267 130H275M271 126V134M281 130H289" fill="none" ${tinta(2)}/>`;
    s += `<path d="M190 146V150H258V104H271V109M110 146V153H298V104H285V109" fill="none" ${tinta(1.6)}/>`;
    s += `<line x1="40" y1="147" x2="300" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function magnesio() {
    // Una pinza sostiene una cinta de magnesio que arde con una luz blanca muy fuerte (rayos), sobre el mechero.
    let s = mechero(120);
    s += `<path d="M230 60L176 70" ${tinta(3)}/><path d="M230 56L176 66" ${tinta(2)}/>`;
    s += `<path d="M176 68L140 72" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<circle cx="136" cy="72" r="9" fill="var(--card)" ${tinta(1.6)}/>`;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = Math.cos(a), si = Math.sin(a); s += `<line x1="${n(136 + 13 * c)}" y1="${n(72 + 13 * si)}" x2="${n(136 + 22 * c)}" y2="${n(72 + 22 * si)}" ${tinta(1.6)}/>`; }
    s += `<line x1="40" y1="147" x2="280" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function cohete() {
    // Un cohete parado en su plataforma: arriba el tanque de oxígeno, abajo el de hidrógeno (más grande), la tobera y la
    // llama. Los tanques se ven por una ventana del casco.
    let s = `<path d="M160 26Q178 40 180 60V128H140V60Q142 40 160 26Z" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    s += `<rect x="146" y="58" width="28" height="22" rx="8" fill="none" ${tinta(1.6)}/><rect x="146" y="84" width="28" height="38" rx="8" fill="none" ${tinta(1.6)}/>`;
    s += `<path d="M140 108L124 130H140M180 108L196 130H180" fill="currentColor" fill-opacity="0.12" ${tinta(1.8)}/>`;
    s += `<path d="M150 128L146 138H174L170 128" fill="none" ${tinta(1.8)}/>`;
    s += `<path d="M150 139Q160 152 170 139" fill="currentColor" fill-opacity="0.25" ${tinta(1.2)}/>`;
    s += `<line x1="60" y1="147" x2="260" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function hierro() {
    // Un tubo de ensayo inclinado, sujeto con pinza, con la mezcla de limaduras de hierro (puntos) y azufre (granos) al
    // fondo, sobre el mechero.
    let s = mechero(110);
    s += `<path d="M190 34L124 82Q114 90 122 98Q130 104 140 96L206 48" fill="none" ${tinta(2)}/>`;
    for (const [x, y] of [[124, 92], [130, 90], [134, 95], [127, 86], [138, 88], [132, 84]]) s += `<circle cx="${x}" cy="${y}" r="1.8" fill="currentColor"/>`;
    for (const [x, y] of [[128, 94], [136, 92], [122, 90], [140, 92]]) s += `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--card)" ${tinta(1)}/>`;
    s += `<path d="M206 44L250 70L250 146" fill="none" ${tinta(2)}/><path d="M236 146H266" ${tinta(3)}/>`;
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function caliza() {
    // Un saco abierto con piedras de caliza asomando, y al lado una balanza de plataforma con piedras encima.
    let s = `<path d="M60 146Q54 100 70 70L74 62H136L140 70Q156 100 150 146Z" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    for (const [x, r] of [[86, 9], [104, 10], [122, 9]]) s += `<circle cx="${x}" cy="${62 - r + 3}" r="${r}" fill="var(--card)" ${tinta(1.6)}/>`;
    // La balanza de cocina (lector en frío, 1 dic: parecía una bandeja): cuerpo con su pantalla, columna y plato.
    s += `<path d="M196 146L204 122H256L264 146Z" fill="currentColor" fill-opacity="0.1" ${tinta(2)}/>`;
    s += `<rect x="218" y="130" width="24" height="10" rx="2" fill="currentColor" fill-opacity="0.3" ${tinta(1.2)}/>`;
    s += `<line x1="230" y1="122" x2="230" y2="114" ${tinta(2)}/><rect x="196" y="110" width="68" height="4" rx="2" fill="currentColor" fill-opacity="0.2" ${tinta(1.6)}/>`;
    for (const [x, r] of [[214, 8], [232, 9], [248, 7]]) s += `<circle cx="${x}" cy="${110 - r}" r="${r}" fill="var(--card)" ${tinta(1.6)}/>`;
    s += `<line x1="40" y1="147" x2="290" y2="147" ${tinta(2)}/>`;
    return s;
  }
  function antiacido() {
    // Un frasco de pastillas con su tapa y su etiqueta; al lado, tres pastillas redondas.
    let s = `<path d="M90 64Q90 58 96 58H164Q170 58 170 64V146H90Z" fill="currentColor" fill-opacity="0.06" ${tinta(2)}/>`;
    s += `<rect x="96" y="40" width="68" height="18" rx="4" fill="currentColor" fill-opacity="0.25" ${tinta(1.8)}/>`;
    for (const [x, y] of [[206, 138], [234, 138], [220, 126]]) s += `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="var(--card)" ${tinta(1.6)}/><line x1="${x - 8}" y1="${y}" x2="${x + 8}" y2="${y}" ${tinta(1)}/>`;
    s += `<line x1="50" y1="147" x2="280" y2="147" ${tinta(2)}/>`;
    return s;
  }
  const OBJETOS = { electrolisis, magnesio, cohete, hierro, caliza, antiacido };
  const CAJA_OBJ = { electrolisis: [40, 29, 300, 153], magnesio: [40, 49, 280, 148], cohete: [60, 25, 260, 148], hierro: [40, 33, 290, 148],
    caliza: [40, 50, 290, 148], antiacido: [50, 39, 280, 148] };
  const ETQ = { caliza: [74, 92, 136, 116], antiacido: [96, 84, 164, 108] };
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
    if (d.objeto === 'electrolisis') dentro.push(Object.assign(cajaTexto('H₂', 84, 52, 15, 700), { marco: [70, 30, 95, 70] }), Object.assign(cajaTexto('O₂', 160, 52, 15, 700), { marco: [146, 30, 175, 70] }));
    // El cable de la electrólisis baja hasta 153: el nombre va debajo, desde 156.
    return { W, H: ALTO_OBJ, M, textos, objetos: [caja(d.objeto, x0, y0, x1, Math.min(y1, 158))], dentro };
  }

  // ---------- Vista «balanza» ----------
  const FILA_B = 84, X0 = 14, X1 = 306;
  const visible = (x, corte) => !(x.desde && corte < x.desde);
  const totalDe = (f, corte) => f.tramos.filter(t => visible(t, corte)).reduce((a, t) => a + t.m, 0);
  const escalaDe = d => d.escala || Math.max(...d.filas.map(f => f.tramos.reduce((a, t) => a + t.m, 0)));
  // La cuenta bajo la barra: «Fe 56 g + S 40 g = 96 g» (sin «=» si hay un solo tramo). Partes con la masa en naranja.
  function cuenta(f, corte) {
    const ts = f.tramos.filter(t => visible(t, corte)), ps = [];
    ts.forEach((t, k) => { if (k) ps.push({ t: ' + ' }); ps.push({ t: `${t.sobra ? 'sobra ' : ''}${t.t} ` }, { t: `${fmt(t.m)} g`, color: 'o' }); });
    if (ts.length > 1) ps.push({ t: ' = ' }, { t: `${fmt(totalDe(f, corte))} g`, color: 'o' });
    return ps;
  }
  const plano = ps => ps.map(p => p.t).join('');
  const tamCuenta = ps => { let tam = 16; while (tam > 13 && T.ancho(plano(ps), tam, 600) > X1 - X0) tam -= 0.5; return tam; };
  function lineaTexto(ps, cx, base, tam) {
    const spans = ps.map(p => `<tspan fill="${T.color(p.color)}">${T.esc(p.t)}</tspan>`).join('');
    return `<text class="kit-txt" x="${n(cx)}" y="${n(base)}" fill="currentColor" font-size="${n(tam)}" font-weight="600" text-anchor="middle" style="font-variant-numeric:tabular-nums">${spans}</text>`;
  }
  const altoB = d => 16 + FILA_B * d.filas.length;
  function dibujarBalanza(d, estado = {}) {
    const corte = estado.corte || 0, esc = (X1 - X0) / escalaDe(d);
    let s = '';
    d.filas.forEach((f, k) => {
      const y = 8 + FILA_B * k;
      if (!visible(f, corte)) return;
      s += T.rotulo(X0, y + 16, f.titulo, { peso: 700, tam: 15 });
      let x = X0;
      for (const t of f.tramos) {
        if (!visible(t, corte)) continue;
        const w = t.m * esc;
        s += `<rect x="${n(x)}" y="${n(y + 24)}" width="${n(w)}" height="28" rx="3" fill="currentColor" fill-opacity="${t.sobra ? 0.04 : 0.14}" ${tinta(1.8)}${t.sobra ? ' stroke-dasharray="5 4"' : ''}/>`;
        if (T.ancho(t.t, 14, 700) + 6 <= w) s += T.rotulo(x + w / 2, y + 43, t.t, { ancla: 'middle', tam: 14, peso: 700, familia: T.SERIF, min: x, max: x + w });
        x += w;
      }
      const ps = cuenta(f, corte);
      s += lineaTexto(ps, W / 2, y + 72, tamCuenta(ps));
    });
    return T.svg(W, altoB(d), s, { alt: alt(d, corte) });
  }
  function geometriaBalanza(d, estado = {}) {
    const corte = estado.corte || 0, esc = (X1 - X0) / escalaDe(d), textos = [], objetos = [], dentro = [];
    d.filas.forEach((f, k) => {
      const y = 8 + FILA_B * k;
      if (!visible(f, corte)) return;
      textos.push(cajaTexto(f.titulo, X0, y + 16, 15, 700, 'start'));
      let x = X0;
      for (const t of f.tramos) {
        if (!visible(t, corte)) continue;
        const w = t.m * esc;
        objetos.push(caja(t.t, x, y + 24, x + w, y + 52));
        if (T.ancho(t.t, 14, 700) + 6 <= w) dentro.push(Object.assign(cajaTexto(t.t, x + w / 2, y + 43, 14, 700), { marco: [x, y + 24, x + w, y + 52] }));
        x += w;
      }
      const ps = cuenta(f, corte);
      textos.push(cajaTexto(plano(ps), W / 2, y + 72, tamCuenta(ps), 600));
    });
    return { W, H: altoB(d), M, textos, objetos, dentro };
  }

  const NOMBRE_OBJ = {
    electrolisis: 'El aparato de electrólisis del agua: dos tubos con gas sobre una cubeta; el del hidrógeno, a la izquierda, tiene el doble de gas que el del oxígeno',
    magnesio: 'Una cinta de magnesio que arde con luz blanca, sostenida con una pinza sobre el mechero',
    cohete: 'Un cohete en su plataforma con sus dos tanques: oxígeno arriba e hidrógeno abajo',
    hierro: 'Un tubo de ensayo con limaduras de hierro y azufre, sujeto con una pinza sobre el mechero',
    caliza: 'Un saco de piedra caliza y, al lado, una balanza con piedras encima',
    antiacido: 'Un frasco de pastillas antiácidas y tres pastillas al lado',
  };
  function alt(d, corte = 0) {
    if (d.alt) return d.alt;
    if (d.vista === 'balanza') return `Balanza de masas, a la misma escala: ${d.filas.filter(f => visible(f, corte)).map(f => `${f.titulo}: ${plano(cuenta(f, corte))}`).join('; ')}. Lo que sobra va punteado.`;
    return `${NOMBRE_OBJ[d.objeto]}${d.etiqueta ? `, con la etiqueta ${d.etiqueta}` : ''}${d.nombre ? ` (${d.nombre})` : ''}. Dibujo de prueba.`;
  }
  const dibujar = (d, estado) => (d.vista === 'balanza' ? dibujarBalanza(d, estado) : dibujarObjeto(d));
  const geometria = (d, estado) => (d.vista === 'balanza' ? geometriaBalanza(d, estado) : geometriaObjeto(d));
  return { id: 'quim-estequio', dibujar, alt: d => alt(d), geometria, constantes: { W, M, ALTO_OBJ, FILA_B }, OBJETOS: Object.keys(OBJETOS) };
});
