/*
 * Pieza «fis-electro» (física, docs/teoria.md): los objetos de la unidad «Electrostática» (fisica.electrostatica), rehecha
 * en la etapa 15 (docs/etapa15/propuesta-fisica.md §2). Dibujos de prueba (data-prueba): Gerson decide después cuáles
 * reemplaza.
 *
 * Escenas (datos.escena):
 *   'frotar'  una chompa de lana y un globo, con las marcas «+» y «−» de la carga que ganó cada uno; abajo, a elección,
 *             unos papelitos sobre la mesa (o pegados al globo).
 *   'papel'   el globo de cerca y un papelito ampliado, con sus cargas corridas: «+» del lado del globo y «−» del otro.
 *   'mesa'    una mesa con esferas metálicas sobre soportes de plástico, puestas a escala sobre una regla en centímetros:
 *             cada una con su signo y su rótulo debajo; flechas (fuerzas o campos) con una sola escala; puntos; cotas.
 *   'mesas'   dos mesas, una sobre otra (antes y después), cada una con su título.
 *   'placas'  una o dos parejas de placas paralelas, de separación proporcional a d, con su fuente (o los cables abiertos
 *             si está aislada), las líneas del campo, una partícula y líneas de igual potencial.
 *   'lata'    un condensador de los que traen los aparatos y, al lado, sus dos láminas con el aislante en medio.
 *
 * Colores (los de la unidad): la carga naranja (signos y rótulos de q y Q), la distancia turquesa (cotas), la fuerza
 * carmín y el potencial violeta; el campo y todo lo demás, en tinta (currentColor). Solo var(--c-*) y currentColor.
 * Ancho 320, alto fijo 214. Los rótulos llevan un halo.
 *
 * Afirmación de la figura: en 'mesa', cada esfera y cada punto están en su centímetro de la regla, y las flechas de una
 * misma figura comparten escala (largo = valor · escala, con signo: positivo hacia la derecha); en 'placas', la
 * separación dibujada es proporcional a d. La pieza no calcula física: dibuja lo que le dan (regla 1).
 *
 * Rótulos: un solo <text> por rótulo; «_{…}» baja a subíndice con un tspan. Cada rótulo anota su caja y cada objeto su
 * forma (cajas(datos, estado)) para la prueba de encuadre y de choques.
 *
 * datos comunes: { escena, titulo?, alt? }; para «Mira», datos = { pasos: [datos…] } con estado = { paso }.
 *  frotar: { marcas: 0..10, chompa: texto, globo: texto, papel?: { texto, pegados?: true } }
 *  papel:  { cerca?: texto, lejos?: texto, abajo?: texto, flechas?: true }
 *  mesa:   { vista: [x0, x1], esferas: [{ x, signo?, abajo?, sonda?: true, r? }], puntos: [{ x, nombre }],
 *            flechas: [{ x, valor, texto?, color?, nivel?: 0 | 1 | 2 }], escala, cotas: [{ de, a, texto }],
 *            arriba: [{ x, texto, color? }] }
 *  mesas:  { filas: [mesa, mesa] }   (cada mesa con su titulo; sin cotas dobles: una sola cota por fila)
 *  placas: { casos: [{ d, dmax, titulo?, arriba?, fuente?: texto | null, izq?, der?, lineas?: n, cota?, abajo?,
 *            particula?: { en: 0..1, signo, valor?, texto?, y? }, iguales?: [{ en: 0..1, texto }] }] }
 *  lata:   { texto?, laminas?: [texto, texto], medio?: texto }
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
  const W = 320, ALTO = 214;
  const n = T.n, esc = T.esc;

  // ---- Rótulos y cajas ----
  function txt(ctx, x, y, s, o = {}) {
    const tam = o.tam || 13, peso = o.peso || 600, ancla = o.ancla || 'start';
    const plano = String(s).replace(/_\{([^}]*)\}/g, '$1');
    const w = T.ancho(plano, tam, peso) * 0.97;
    const xx = T.encajar(x, plano, ancla, { tam, peso, min: o.min === undefined ? 5 : o.min, max: o.max === undefined ? W - 5 : o.max });
    const izq = ancla === 'middle' ? xx - w / 2 : ancla === 'end' ? xx - w : xx;
    ctx.cajas.push({ x0: izq, x1: izq + w, y0: y - tam * 0.78, y1: y + (/_\{/.test(s) ? 5 : tam * 0.22), t: plano });
    const partes = [];
    let resto = String(s), m;
    while ((m = resto.match(/_\{([^}]*)\}/))) {
      partes.push(esc(resto.slice(0, m.index)));
      partes.push(`<tspan dy="4" font-size="${Math.round(tam * 0.72)}">${esc(m[1])}</tspan><tspan dy="-4">​</tspan>`);
      resto = resto.slice(m.index + m[0].length);
    }
    partes.push(esc(resto));
    return `<text class="kit-txt" x="${n(xx)}" y="${n(y)}" fill="${T.color(o.color)}" stroke="var(--card)" stroke-width="4" stroke-linejoin="round" paint-order="stroke" font-size="${tam}"${peso !== 400 ? ` font-weight="${peso}"` : ''}${ancla !== 'start' ? ` text-anchor="${ancla}"` : ''} style="font-variant-numeric:tabular-nums">${partes.join('')}</text>`;
  }
  const marca = (ctx, x0, y0, x1, y1) => { ctx.formas.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y0: Math.min(y0, y1), y1: Math.max(y0, y1) }); };
  const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}"${o.rx ? ` rx="${o.rx}"` : ''} fill="${o.relleno || 'none'}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''} stroke="${o.trazo || 'currentColor'}" stroke-width="${o.g === undefined ? 2 : o.g}"/>`;
  // Un signo «+» o «−» dibujado con trazos (no depende de la fuente), del color de la carga.
  const signo = (x, y, s, t = 4, col = 'var(--c-o)') => (s === '+' || s === '−' || s === '-'
    ? `<path data-signo="${s === '+' ? 'mas' : 'menos'}" d="M${n(x - t)} ${n(y)}H${n(x + t)}${s === '+' ? `M${n(x)} ${n(y - t)}V${n(y + t)}` : ''}" stroke="${col}" stroke-width="2.2" stroke-linecap="round" fill="none"/>` : '');
  // Flecha horizontal a escala: de x0 a x0 + largo (con signo). Si es muy corta, la punta se achica con ella.
  function flechaH(ctx, x0, y, largo, col) {
    const c = T.color(col), s = Math.sign(largo) || 1, L = Math.abs(largo);
    if (L < 0.5) return '';
    marca(ctx, x0, y - 5, x0 + largo, y + 5);
    if (L >= 14) return `<g data-flecha="${n(largo)}">${T.flecha(x0, y, x0 + largo, y, { color: col, grosor: 2.6 })}</g>`;
    const h = Math.max(3, L * 0.45);
    return `<path data-flecha="${n(largo)}" d="M${n(x0)} ${n(y - h)}L${n(x0 + largo)} ${n(y)}L${n(x0)} ${n(y + h)}Z" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`;
  }

  // ---------------- El globo y la chompa ----------------
  const MARCAS_GLOBO = [[0, -22], [-16, -6], [16, -6], [0, 8], [-18, 18], [18, 18], [-6, -38], [8, 30], [-26, -22], [24, -24]];
  const MARCAS_CHOMPA = [[-14, -18], [14, -18], [0, -2], [-16, 14], [16, 14], [0, 28], [-2, -32], [2, 44], [-16, 38], [17, 34]];
  function chompa(ctx, cx, cy) {
    marca(ctx, cx - 52, cy - 50, cx + 52, cy + 58);
    const p = (dx, dy) => `${n(cx + dx)} ${n(cy + dy)}`;
    return `<g data-prueba="chompa"><path d="M${p(-12, -50)}Q${p(0, -40)} ${p(12, -50)}L${p(34, -42)}L${p(52, 20)}L${p(36, 26)}L${p(28, -6)}L${p(28, 58)}L${p(-28, 58)}L${p(-28, -6)}L${p(-36, 26)}L${p(-52, 20)}L${p(-34, -42)}Z" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`
      + `<path d="M${p(-28, 50)}L${p(28, 50)}" stroke="currentColor" stroke-width="1.4" stroke-opacity="0.5"/></g>`;
  }
  function globo(ctx, cx, cy, hilo = 40) {
    marca(ctx, cx - 38, cy - 46, cx + 38, cy + 46 + hilo);
    return `<g data-prueba="globo"><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="38" ry="46" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/>`
      + `<path d="M${n(cx - 5)} ${n(cy + 46)}L${n(cx + 5)} ${n(cy + 46)}L${n(cx)} ${n(cy + 52)}Z" fill="currentColor"/>`
      + `<path d="M${n(cx)} ${n(cy + 52)}q8 ${n(hilo / 3)} 0 ${n(hilo / 2)}t0 ${n(hilo / 2 - 6)}" fill="none" stroke="currentColor" stroke-width="1.4"/></g>`;
  }
  function escenaFrotar(ctx, d) {
    const k = Math.max(0, Math.min(10, Math.round(d.marcas || 0)));
    let s = chompa(ctx, 70, 100) + globo(ctx, 214, 86, d.papel ? 26 : 44);
    for (let i = 0; i < k; i++) {
      s += signo(214 + MARCAS_GLOBO[i][0], 86 + MARCAS_GLOBO[i][1], '−');
      s += signo(70 + MARCAS_CHOMPA[i][0], 100 + MARCAS_CHOMPA[i][1], '+');
    }
    if (d.chompa) s += txt(ctx, 70, 24, d.chompa, { ancla: 'middle', color: 'o' });
    if (d.globo) s += txt(ctx, 214, 24, d.globo, { ancla: 'middle', color: 'o' });
    if (d.papel) {
      const peg = !!d.papel.pegados, y = peg ? 137 : 176;
      if (!peg) s += T.linea(150, 182, 300, 182, { grosor: 2 });
      marca(ctx, 180, y - 6, 250, y + 6);
      [[184, -8], [202, 6], [224, -4], [240, 10]].forEach(([x, giro], i) => {
        s += `<rect data-prueba="papelito" x="${x}" y="${n(y - 5 + (peg ? (i % 2) * 3 : 0))}" width="12" height="8" fill="var(--card)" stroke="currentColor" stroke-width="1.5" transform="rotate(${giro} ${x + 6} ${y})"/>`;
      });
      if (d.papel.texto) s += txt(ctx, 214, 201, d.papel.texto, { ancla: 'middle', peso: 400 });
    }
    return s;
  }
  // El papelito ampliado: sus cargas se corren un poco, sin salir de él.
  function escenaPapel(ctx, d) {
    let s = `<g data-prueba="globo"><path d="M5 36Q92 105 5 174" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="2"/></g>`;
    marca(ctx, 5, 36, 50, 174);
    for (const y of [70, 92, 114, 136]) s += signo(26 - Math.abs(y - 103) / 5, y, '−');
    s += txt(ctx, 8, 24, d.globo || 'globo', { peso: 400 });
    s += `<g data-prueba="papelito">${rect(120, 62, 150, 82, { relleno: 'var(--card)', g: 2 })}</g>`;
    marca(ctx, 120, 62, 270, 144);
    for (const y of [82, 103, 124]) { s += signo(136, y, '+'); s += signo(254, y, '−'); }
    s += txt(ctx, 195, 52, d.titulo || 'un papelito, de cerca', { ancla: 'middle', peso: 400 });
    if (d.cerca) s += txt(ctx, 148, 95, d.cerca, { peso: 400, tam: 12 });
    if (d.lejos) s += txt(ctx, 244, 121, d.lejos, { ancla: 'end', peso: 400, tam: 12 });
    if (d.flechas) {
      s += flechaH(ctx, 116, 160, -44, 'h') + flechaH(ctx, 274, 160, 20, 'h');
      s += txt(ctx, 94, 184, 'la atrae más', { ancla: 'middle', color: 'h', tam: 12 }) + txt(ctx, 268, 184, 'la repele menos', { ancla: 'middle', color: 'h', tam: 12 });
    }
    if (d.abajo) s += txt(ctx, 160, 203, d.abajo, { ancla: 'middle', peso: 400 });
    return s;
  }

  // ---------------- La mesa con esferas, a escala sobre la regla ----------------
  // g = { cy: centro de las esferas, mesa: y del tablero, abajo: y del rótulo, cota: y de la cota, tit: y del título }
  const G1 = { cy: 104, mesa: 146, abajo: 165, cota: 181, cotaT: 200, tit: 16, arriba: 38, niv: [104, 66, 44] };
  const X0 = 30, X1 = 290;
  function mesa(ctx, d, g) {
    const [a, b] = d.vista || [0, 12], X = x => X0 + (x - a) / (b - a) * (X1 - X0);
    let s = '';
    if (d.titulo) s += txt(ctx, 8, g.tit, d.titulo, { peso: 400 });
    s += T.linea(10, g.mesa, 310, g.mesa, { grosor: 2.4 });
    // La regla: una marca por centímetro en el canto de la mesa.
    for (let x = Math.ceil(a); x <= b + 1e-9; x++) s += `<path data-cm="${x}" d="M${n(X(x))} ${n(g.mesa)}v${x % 5 === 0 ? 7 : 4}" stroke="currentColor" stroke-width="1" stroke-opacity="0.6"/>`;
    const radios = {};
    for (const e of d.esferas || []) {
      const x = X(e.x), R = e.r || (e.sonda ? 7 : 11);
      radios[e.x] = R;
      marca(ctx, x - R, g.cy - R, x + R, g.mesa);
      s += `<g data-prueba="${e.sonda ? 'sonda' : 'esfera'}" data-x="${n(x)}">`
        + `<path d="M${n(x)} ${n(g.cy + R)}V${n(g.mesa - 3)}M${n(x - 8)} ${n(g.mesa - 2)}H${n(x + 8)}" stroke="currentColor" stroke-width="${e.sonda ? 2 : 3.4}" stroke-opacity="0.55" stroke-linecap="round" fill="none"/>`
        + `<circle cx="${n(x)}" cy="${n(g.cy)}" r="${R}" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`
        + `<circle cx="${n(x)}" cy="${n(g.cy)}" r="${R}" fill="${e.signo ? 'var(--c-o)' : 'currentColor'}" fill-opacity="${e.signo ? 0.16 : 0.05}" stroke="none"/></g>`;
      s += signo(x, g.cy, e.signo, R > 8 ? 4.5 : 3.2);
      if (e.abajo) s += txt(ctx, x, g.abajo, e.abajo, { ancla: 'middle', color: 'o', tam: 12.5 });
    }
    for (const p of d.puntos || []) {
      const x = X(p.x);
      marca(ctx, x - 4, g.cy - 4, x + 4, g.cy + 4);
      s += `<circle data-punto="${n(x)}" cx="${n(x)}" cy="${n(g.cy)}" r="3.5" fill="var(--card)" stroke="currentColor" stroke-width="2"/>`;
      if (p.nombre) s += txt(ctx, x, g.cy + 24, p.nombre, { ancla: 'middle', tam: 13 });
    }
    const esc_ = d.escala || 1;
    for (const f of d.flechas || []) {
      const niv = f.nivel || 0, y = g.niv[niv], L = f.valor * esc_, sg = Math.sign(L) || 1;
      const x0 = X(f.x) + (niv === 0 ? sg * ((radios[f.x] || 4) + 4) : 0);
      s += flechaH(ctx, x0, y, L, f.color);
      if (f.texto) s += txt(ctx, x0 + L / 2, niv === 0 ? y - 21 : y - 9, f.texto, { ancla: 'middle', color: f.color, tam: 12.5 });
    }
    for (const t of d.arriba || []) s += txt(ctx, X(t.x), g.arriba, t.texto, { ancla: 'middle', color: t.color, tam: 12.5 });
    for (const c of d.cotas || []) {
      const x1 = X(c.de), x2 = X(c.a);
      marca(ctx, x1, g.cota - 5, x2, g.cota + 5);
      s += `<path data-cota="1" d="M${n(x1)} ${n(g.cota)}H${n(x2)}M${n(x1)} ${n(g.cota - 5)}v10M${n(x2)} ${n(g.cota - 5)}v10" stroke="var(--c-i)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      if (c.texto) s += txt(ctx, (x1 + x2) / 2, g.cotaT, c.texto, { ancla: 'middle', color: 'i', tam: 12.5 });
    }
    return s;
  }
  const escenaMesa = (ctx, d) => mesa(ctx, d, G1);
  // Dos mesas apiladas: más bajas, sin nivel 2 y con la cota en el mismo renglón que los rótulos de abajo.
  const GA = { cy: 44, mesa: 70, abajo: 88, cota: 86, cotaT: 99, tit: 14, arriba: 14, niv: [44, 22, 22] };
  const GB = { cy: 148, mesa: 174, abajo: 192, cota: 190, cotaT: 203, tit: 118, arriba: 118, niv: [148, 126, 126] };
  function escenaMesas(ctx, d) {
    const fs = d.filas || [];
    return (fs[0] ? mesa(ctx, fs[0], GA) : '') + (fs[1] ? mesa(ctx, fs[1], GB) : '');
  }

  // ---------------- Placas paralelas ----------------
  function placas(ctx, c, cx, ancho) {
    const sepMax = ancho - 86, sep = 22 + (sepMax - 22) * Math.max(0, Math.min(1, (c.d || 1) / (c.dmax || c.d || 1)));
    const xl = cx - sep / 2, xr = cx + sep / 2, y0 = 56, y1 = 128, ym = (y0 + y1) / 2;
    let s = '';
    if (c.titulo) s += txt(ctx, cx, 16, c.titulo, { ancla: 'middle', peso: 400, min: cx - ancho / 2 + 4, max: cx + ancho / 2 - 4 });
    if (c.arriba) s += txt(ctx, cx, 36, c.arriba, { ancla: 'middle', color: 'f', min: cx - ancho / 2 + 4, max: cx + ancho / 2 - 4 });
    marca(ctx, xl - 3, y0, xr + 3, y1);
    s += `<g data-prueba="placas" data-sep="${n(sep)}">${rect(xl - 3, y0, 6, y1 - y0, { relleno: 'currentColor', op: 0.55, g: 0 })}${rect(xr - 3, y0, 6, y1 - y0, { relleno: 'currentColor', op: 0.55, g: 0 })}</g>`;
    // Las líneas del campo van de la placa positiva (izquierda) a la negativa.
    const k = c.lineas || 0;
    for (let i = 0; i < k; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / k; if (sep > 34) s += `<g data-campo="1" opacity="0.5">${T.flecha(xl + 7, y, xr - 7, y, { grosor: 1.4 })}</g>`; }
    for (const q of c.iguales || []) {
      const x = xl + sep * q.en;
      s += T.linea(x, y0 - 4, x, y1 + 4, { color: 'f', grosor: 1.6, discontinua: true });
      if (q.texto) s += txt(ctx, x, y0 - 10, q.texto, { ancla: 'middle', color: 'f', tam: 12 });
    }
    // Con dos casos lado a lado, la carga de la izquierda va arriba y la de la derecha abajo: así la «−» de un caso y la
    // «+» del otro no quedan juntas en el medio, como si fueran un par (lector en frío, 10 dic).
    const dos = ancho < 200, yI = dos ? y0 + 12 : ym + 4, yD = dos ? y1 - 2 : ym + 4;
    if (c.izq) s += txt(ctx, xl - 8, yI, c.izq, { ancla: 'end', color: 'o', tam: 12.5, min: cx - ancho / 2 + 2 });
    if (c.der) s += txt(ctx, xr + 8, yD, c.der, { color: 'o', tam: 12.5, max: cx + ancho / 2 - 2 });
    if (c.particula) {
      const p = c.particula, x = xl + sep * p.en, y = p.y || ym;
      marca(ctx, x - 6, y - 6, x + 6, y + 6);
      s += `<circle data-prueba="particula" cx="${n(x)}" cy="${n(y)}" r="6" fill="var(--card)" stroke="currentColor" stroke-width="2"/>` + signo(x, y, p.signo, 3);
      if (p.valor) s += flechaH(ctx, x + Math.sign(p.valor) * 9, y, p.valor, 'h');
      if (p.texto) s += txt(ctx, x + (p.valor ? Math.sign(p.valor) * 9 + p.valor / 2 : 0), y - 11, p.texto, { ancla: 'middle', color: 'h', tam: 12 });
    }
    // Cables y fuente (o cables abiertos si está aislado).
    const yc = 168, hilo = (x, yA, yB) => T.linea(x, yA, x, yB, { grosor: 1.8 });
    s += hilo(xl, y1, yc) + hilo(xr, y1, yc);
    marca(ctx, xl, y1, xr, yc + 8);
    if (c.fuente) {
      s += T.linea(xl, yc, cx - 5, yc, { grosor: 1.8 }) + T.linea(cx + 5, yc, xr, yc, { grosor: 1.8 });
      s += `<g data-prueba="fuente"><path d="M${n(cx - 5)} ${yc - 9}v18M${n(cx + 5)} ${yc - 5}v10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></g>`;
      s += txt(ctx, cx, yc + 22, c.fuente, { ancla: 'middle', color: 'f', tam: 12.5, min: cx - ancho / 2 + 4, max: cx + ancho / 2 - 4 });
    } else if (c.fuente === null) {
      s += `<g data-prueba="abierto"><circle cx="${n(xl)}" cy="${yc}" r="2.6" fill="currentColor"/><circle cx="${n(xr)}" cy="${yc}" r="2.6" fill="currentColor"/></g>`;
      if (c.abajo === undefined) s += txt(ctx, cx, yc + 22, 'desconectado', { ancla: 'middle', peso: 400, tam: 12.5 });
    }
    if (c.cota) {
      s += `<path data-cota="1" d="M${n(xl)} 138H${n(xr)}M${n(xl)} 133v10M${n(xr)} 133v10" stroke="var(--c-i)" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      s += txt(ctx, cx, 153, c.cota, { ancla: 'middle', color: 'i', tam: 12.5, min: xl + 6, max: xr - 6 });
    }
    if (c.abajo) s += txt(ctx, cx, yc + (c.fuente ? 38 : 22), c.abajo, { ancla: 'middle', peso: 400, tam: 12.5, min: cx - ancho / 2 + 4, max: cx + ancho / 2 - 4 });
    return s;
  }
  function escenaPlacas(ctx, d) {
    const cs = (d.casos || [{}]).slice(0, 2);
    return cs.length === 2 ? placas(ctx, cs[0], 82, 156) + placas(ctx, cs[1], 240, 156) : placas(ctx, cs[0] || {}, 160, 250);
  }

  // ---------------- El condensador de un aparato y sus dos láminas ----------------
  function escenaLata(ctx, d) {
    let s = `<g data-prueba="condensador">${rect(40, 46, 50, 92, { rx: 8, relleno: 'currentColor', op: 0.1 })}${rect(40, 46, 13, 92, { rx: 6, relleno: 'currentColor', op: 0.35, g: 0 })}`
      + `<path d="M55 138v34M77 138v26" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></g>`;
    marca(ctx, 40, 46, 90, 172);
    if (d.texto) s += txt(ctx, 65, 30, d.texto, { ancla: 'middle', peso: 400, tam: 12.5 });
    s += txt(ctx, 65, 196, 'el condensador', { ancla: 'middle', peso: 400, tam: 12.5 });
    // Por dentro: dos láminas metálicas enrolladas, con un aislante en medio (aquí, estiradas).
    s += `<g data-prueba="laminas">${rect(160, 72, 130, 9, { relleno: 'currentColor', op: 0.55, g: 0 })}${rect(160, 86, 130, 12, { relleno: 'currentColor', op: 0.08, g: 1 })}${rect(160, 103, 130, 9, { relleno: 'currentColor', op: 0.55, g: 0 })}</g>`;
    marca(ctx, 160, 72, 290, 112);
    s += `<path d="M96 80L152 76M96 110L152 108" stroke="currentColor" stroke-width="1" stroke-opacity="0.5" stroke-dasharray="3 4" fill="none"/>`;
    const [la, lb] = d.laminas || ['lámina de metal', 'lámina de metal'];
    s += txt(ctx, 225, 62, la, { ancla: 'middle', tam: 12.5 }) + txt(ctx, 225, 130, lb, { ancla: 'middle', tam: 12.5 });
    s += txt(ctx, 225, 152, d.medio || 'en medio, un aislante', { ancla: 'middle', peso: 400, tam: 12.5 });
    s += txt(ctx, 225, 196, 'por dentro', { ancla: 'middle', peso: 400, tam: 12.5 });
    return s;
  }

  const elegido = (d, e) => (d && Array.isArray(d.pasos) ? d.pasos[Math.max(0, Math.min(d.pasos.length - 1, (e && e.paso) || 0))] : d);
  const ESCENAS = { frotar: escenaFrotar, papel: escenaPapel, mesa: escenaMesa, mesas: escenaMesas, placas: escenaPlacas, lata: escenaLata };
  function construir(d, e) {
    d = elegido(d || {}, e) || {};
    const ctx = { cajas: [], formas: [] };
    const s = (ESCENAS[d.escena] || escenaMesa)(ctx, d);
    return { s: `<g data-prueba="fis-electro">${s}</g>`, ctx, d };
  }
  function dibujar(d, e) { const c = construir(d, e); return T.svg(W, ALTO, c.s, { alt: alt(c.d) }); }
  function cajas(d, e) { return construir(d, e).ctx; }

  function alt(d) {
    d = elegido(d || {}, {}) || {};
    if (d.alt) return d.alt;
    switch (d.escena) {
      case 'frotar': return `Una chompa de lana y un globo${d.papel ? (d.papel.pegados ? ', con unos papelitos pegados al globo' : ', con unos papelitos sobre la mesa') : ''}; cada uno lleva escrita su carga.`;
      case 'papel': return 'El globo cargado, de cerca, junto a un papelito ampliado: las cargas del papel se corren un poco sin salir de él.';
      case 'mesas': return 'Dos mesas, una sobre otra, con esferas metálicas sobre soportes: la situación de antes y la de después.';
      case 'placas': return (d.casos || []).length === 2 ? 'Dos parejas de placas paralelas, lado a lado, para comparar su separación, su carga y su voltaje.' : 'Dos placas metálicas paralelas conectadas a una fuente, con el campo eléctrico entre ellas.';
      case 'lata': return 'Un condensador de los que traen los aparatos y, al lado, sus dos láminas metálicas con un aislante en medio.';
      default: return `Una mesa con ${(d.esferas || []).length === 1 ? 'una esfera metálica sobre su soporte' : 'esferas metálicas sobre soportes'}, puestas sobre una regla en centímetros${(d.flechas || []).length ? ', con flechas que salen de ellas' : ''}.`;
    }
  }

  return { id: 'fis-electro', dibujar, alt, cajas, constantes: { W, ALTO, X0, X1 } };
});
