/*
 * Pieza «fis-energia-3d» (15 dic 2026, escena 1.0 de Trabajo y energía): una pista en 3D donde algo se mueve de verdad
 * (la maleta que rueda, el carrito empujado, el niño en el tobogán, la caja que baja la rampa, la carga del montacargas,
 * la maceta en el edificio) y, al lado, las columnas de energía que cambian en vivo, cada energía con su color. Se gira
 * con el dedo. No calcula física (regla 1): cada posición y cada joule salen del motor de plantillas/energia/motor.js,
 * que la unidad llama en cada cuadro, y llegan aquí ya convertidos en metros y en joules.
 *
 * Coordenadas en metros: x a lo largo de la pista (a la derecha), y hacia arriba, z hacia el que mira (0 en el centro de la
 * pista). Un punto es [x, y] o [x, y, z].
 *
 * datos = {
 *   escena:   texto                       nombre de la escena: si cambia, se vuelve a la vista de partida
 *   vista:    { giro, inclinacion }       vista de partida, en grados
 *   marco:    [x0, y0, x1, y1]            lo que tiene que caber en el cuadro (y en el plano)
 *   piso:     { x0, x1, fondo }           el piso (y = 0), de x0 a x1, con su ancho hacia z
 *   pista:    { puntos: [[x, y]…], ancho, tipo: 'tobogan' | 'tablon' }   tobogán: canal con bordes sobre postes; tablón:
 *                                          una rampa maciza hasta el piso
 *   escalera: { x, alto }                 escalera y plataforma del tobogán (la plataforma termina en x)
 *   edificio: { x0, x1, alto, pisos: [h…], fondo }   edificio con un balcón a cada altura de pisos
 *   torre:    { x, alto, polea: [x, y] }  andamio del montacargas, con su viga y su polea arriba
 *   motor:    { x }                       el motor del montacargas, en el piso
 *   marcas:   [{ x, texto }]              rayas pintadas en el piso (partida, meta)
 *   cuerpo:   { forma, en: [x, y], ang, asa }   lo que se mueve. forma: 'maleta' | 'carrito' | 'nino' | 'caja' | 'maceta'
 *                                          | 'carga'; en: el punto de apoyo; ang: inclinación del camino (grados, bajando
 *                                          hacia +x); asa: ángulo del asa de la maleta sobre el piso
 *   rastro:   { de, a, color, opacidad }  franja sobre la pista (el calor que deja el rozamiento)
 *   cables:   [{ de, a }]                 cables rectos (el del montacargas)
 *   plano:    { y, rotulo }               el nivel de referencia: un plano translúcido a la altura y
 *   flechas:  [{ de, a, color, rotulo, punteada }]   color: 'c-o' | 'c-i' | 'c-h' | 'c-f' | 'tinta'
 *   cotas:    [{ de, a, texto, color }]   una medida con sus dos topes y su rótulo
 *   barras:   [{ en: [x, y, z], k, partes: [{ v, color, nombre }], total }]   columna de energía: las partes se apilan
 *                                          desde en (las negativas, hacia abajo); k: metros por joule; total: el borde de
 *                                          lo que había al empezar (la energía que no cambia), si se da
 *   rotulos:  [{ en, texto, color }]
 *   alt
 * }
 * Un nombre o un texto con «_» se escribe con subíndice: «E_PG» es E con PG abajo.
 *
 * Respaldo (dibujar): la vista de frente en SVG (x a la derecha, y hacia arriba), con las columnas y sus rótulos del color
 * de su energía. Se usa mientras carga three.js, sin WebGL 2, en Node (pruebas) y en las miniaturas de la colección.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  const lista = x => (Array.isArray(x) ? x : []);
  const z3 = p => (p.length > 2 ? p[2] : 0);
  const vistaDe = d => d.vista || { giro: 24, inclinacion: 14 };
  const marcoDe = d => d.marco || [0, 0, 6, 4];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  // «E_PG = 30 J» → E con «PG» abajo (HTML para los rótulos vivos, tspan para el plano).
  const conSub = (t, html) => {
    const s = String(t), m = /^([^_\s]*)_([^\s=:,]+)(.*)$/.exec(s);
    if (!m) return esc(s);
    return html ? `${esc(m[1])}<sub>${esc(m[2])}</sub>${esc(m[3])}` : `${esc(m[1])}<tspan baseline-shift="sub" font-size="10">${esc(m[2])}</tspan>${esc(m[3])}`;
  };
  // Medidas de cada cuerpo (ancho a lo largo de x, alto), las mismas en el plano y en 3D.
  const TAM = { maleta: [0.42, 0.62], carrito: [0.95, 0.75], nino: [0.55, 0.75], caja: [0.5, 0.36], maceta: [0.34, 0.6], carga: [0.9, 0.6] };

  function alt(d) { return d.alt || 'Una escena de energía que se gira con el dedo.'; }

  // ---------- Columnas: dónde empieza y termina cada parte (las positivas suben desde la base; las negativas bajan) ----------
  function tramos(b) {
    let arriba = 0, abajo = 0;
    return lista(b.partes).map(p => {
      const h = Math.abs(p.v || 0) * (b.k || 0.01);
      if ((p.v || 0) >= 0) { const r = { y0: arriba, y1: arriba + h }; arriba += h; return Object.assign(r, p); }
      const r = { y0: abajo - h, y1: abajo }; abajo -= h; return Object.assign(r, p);
    });
  }
  const topeDe = b => { const t = tramos(b); return Math.max(0, (b.total || 0) * (b.k || 0.01), ...t.map(x => x.y1)); };
  const fondoDe = b => Math.min(0, ...tramos(b).map(x => x.y0));
  // La leyenda de una columna: un renglón por parte, la de más arriba primero, y al final el borde (nombreTotal), si lo hay.
  const leyenda = (b, html) => {
    const filas = lista(b.partes).map(p => ({ color: p.color, t: `${p.nombre}: ${Kit.formatear(p.v || 0, 2)} J` })).reverse();
    if (b.total && b.nombreTotal) filas.push({ color: null, t: `${b.nombreTotal}: ${Kit.formatear(b.total, 2)} J`, borde: true });
    return filas.map(x => (html ? `<span class="te3-l${x.color && VAR[x.color] ? ` ${x.color}` : ''}${x.borde ? ' borde' : ''}">${conSub(x.t, true)}</span>` : x));
  };

  // ---------- Respaldo plano: la vista de frente ----------
  function dibujar(d) {
    const [x0, y0, x1, y1] = marcoDe(d), W = 320, H = 240, m = 14;
    const s = Math.min((W - 2 * m) / Math.max(1e-6, x1 - x0), (H - 2 * m - 10) / Math.max(1e-6, y1 - y0));
    const ox = m + ((W - 2 * m) - (x1 - x0) * s) / 2, oy = H - m - 4 - ((H - 2 * m - 10) - (y1 - y0) * s) / 2;
    const X = x => n(ox + (x - x0) * s), Y = y => n(oy - (y - y0) * s);
    const P = p => `${X(p[0])},${Y(p[1])}`;
    const out = [], txt = (x, y, t, c, ancla = 'start', peso = 700) => out.push(`<text x="${n(x)}" y="${n(y)}" fill="${col(c)}" font-size="13" font-weight="${peso}" text-anchor="${ancla}">${conSub(t)}</text>`);
    const linea = (a, b, extra = '') => out.push(`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="currentColor" ${extra}/>`);
    if (d.plano) {
      out.push(`<line class="te3-ref" x1="${X(x0)}" y1="${Y(d.plano.y)}" x2="${X(x1)}" y2="${Y(d.plano.y)}" stroke="currentColor" stroke-dasharray="6 4" stroke-opacity="0.7"/>`);
      if (d.plano.rotulo) txt(X(x0) + 2, Y(d.plano.y) - 4, d.plano.rotulo, null, 'start', 400);
    }
    if (d.edificio) {
      const e = d.edificio;
      out.push(`<rect x="${X(e.x0)}" y="${Y(e.alto)}" width="${n((e.x1 - e.x0) * s)}" height="${n(e.alto * s)}" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-opacity="0.6"/>`);
      for (const p of lista(e.pisos)) linea([e.x0, p], [e.x1 + 0.9, p], 'stroke-width="2"');
    }
    if (d.torre) {
      const t = d.torre;
      out.push(`<rect x="${X(t.x - 0.5)}" y="${Y(t.alto)}" width="${n(s)}" height="${n(t.alto * s)}" fill="none" stroke="currentColor" stroke-opacity="0.5"/>`);
      if (t.polea) out.push(`<circle cx="${X(t.polea[0])}" cy="${Y(t.polea[1])}" r="${n(Math.max(4, 0.3 * s))}" fill="none" stroke="currentColor"/>`);
    }
    if (d.motor) out.push(`<rect x="${X(d.motor.x - 0.5)}" y="${Y(0.7)}" width="${n(s)}" height="${n(0.7 * s)}" fill="currentColor" fill-opacity="0.25" stroke="currentColor"/>`);
    if (d.piso) linea([d.piso.x0, 0], [d.piso.x1, 0], 'stroke-width="2"');
    if (d.pista) {
      const pts = lista(d.pista.puntos);
      if (d.pista.tipo === 'tablon') out.push(`<polygon points="${pts.map(P).join(' ')} ${P([pts[pts.length - 1][0], 0])} ${P([pts[0][0], 0])}" fill="currentColor" fill-opacity="0.1" stroke="currentColor"/>`);
      else out.push(`<polyline points="${pts.map(P).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`);
    }
    if (d.escalera) linea([d.escalera.x - 0.6, 0], [d.escalera.x - 0.6, d.escalera.alto], 'stroke-opacity="0.6"');
    for (const mk of lista(d.marcas)) { linea([mk.x, 0], [mk.x, -0.25], 'stroke-width="2"'); if (mk.texto) txt(X(mk.x), Y(0) + 15, mk.texto, null, 'middle', 400); }
    if (d.rastro) out.push(`<line x1="${X(d.rastro.de[0])}" y1="${Y(d.rastro.de[1])}" x2="${X(d.rastro.a[0])}" y2="${Y(d.rastro.a[1])}" stroke="${col(d.rastro.color)}" stroke-width="5" stroke-opacity="${d.rastro.opacidad || 0.5}" stroke-linecap="round"/>`);
    for (const c of lista(d.cables)) linea(c.de, c.a, 'stroke-opacity="0.8"');
    if (d.cuerpo) {
      const c = d.cuerpo, [w, h] = TAM[c.forma] || [0.5, 0.5], [cx, cy] = c.en;
      out.push(`<g class="te3-cuerpo" transform="translate(${X(cx)} ${Y(cy)}) rotate(${n(c.ang || 0)})"><rect x="${n(-w * s / 2)}" y="${n(-h * s)}" width="${n(w * s)}" height="${n(h * s)}" rx="3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/></g>`);
    }
    for (const c of lista(d.cotas)) {
      linea(c.de, c.a, `stroke="${col(c.color)}"`);
      txt((X(c.de[0]) + X(c.a[0])) / 2 + 6, (Y(c.de[1]) + Y(c.a[1])) / 2 + 4, c.texto, c.color);
    }
    for (const f of lista(d.flechas)) {
      const a = [X(f.de[0]), Y(f.de[1])], b = [X(f.a[0]), Y(f.a[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1) continue;
      const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, k = Math.min(9, L * 0.45);
      out.push(`<g class="kit-flecha"><line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0] - ux * k * 0.6)}" y2="${n(b[1] - uy * k * 0.6)}" stroke="${col(f.color)}" stroke-width="3"${f.punteada ? ' stroke-dasharray="5 4"' : ''}/><polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * k - uy * k * 0.5)},${n(b[1] - uy * k + ux * k * 0.5)} ${n(b[0] - ux * k + uy * k * 0.5)},${n(b[1] - uy * k - ux * k * 0.5)}" fill="${col(f.color)}"/></g>`);
      if (f.rotulo) txt(b[0] + 4, b[1] - 5, f.rotulo, f.color);
    }
    for (const b of lista(d.barras)) {
      const bx = X(b.en[0]), by = Y(b.en[1]), w = 16;
      for (const t of tramos(b)) if (t.y1 - t.y0 > 1e-9) out.push(`<rect class="te3-barra" x="${n(bx - w / 2)}" y="${n(by - t.y1 * s)}" width="${w}" height="${n((t.y1 - t.y0) * s)}" fill="${col(t.color)}" fill-opacity="${t.color && VAR[t.color] ? 0.85 : 0.55}"/>`);
      if (b.total) out.push(`<rect x="${n(bx - w / 2 - 3)}" y="${n(by - b.total * b.k * s)}" width="${w + 6}" height="${n(b.total * b.k * s)}" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>`);
      leyenda(b).forEach((x, i) => txt(bx + w / 2 + 6, Y(b.en[1]) - topeDe(b) * s + 4 + i * 16, x.t, x.color));
    }
    for (const r of lista(d.rotulos)) txt(X(r.en[0]), Y(r.en[1]), r.texto, r.color);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}</svg>`;
  }

  // Qué arma la escena: si esto no cambia de un cuadro al siguiente, mover basta (docs/3d.md §6).
  function forma(d) {
    const c = d.cuerpo;
    return JSON.stringify([d.escena || '', marcoDe(d), d.piso || null, d.pista || null, d.escalera || null, d.edificio || null, d.torre || null,
      d.motor || null, lista(d.marcas), c ? [c.forma, c.asa === undefined ? null : c.asa] : null, !!d.rastro && (d.rastro.color || ''), lista(d.cables).length, !!d.plano,
      lista(d.flechas).map(f => [f.color || '', !!f.punteada, !!f.rotulo]), lista(d.cotas).map(x => x.color || ''),
      lista(d.barras).map(b => [b.en, b.k, !!b.total, lista(b.partes).map(p => p.color || '')]), lista(d.rotulos).map(r => r.color || '')]);
  }

  // ---------- En vivo ----------
  // Unión de geometrías (cada una ya puesta en su lugar) en una sola malla: así un edificio o un andamio cuestan una o dos
  // mallas del presupuesto (60) y no veinte.
  function fundir(T, geos) {
    const pos = [], nor = [];
    for (const g0 of geos) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      pos.push(...g.getAttribute('position').array); nor.push(...g.getAttribute('normal').array);
      g.dispose(); if (g !== g0) g0.dispose();
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    return geo;
  }
  const caja = (T, w, h, f, x, y, z, rz) => { const g = new T.BoxGeometry(w, h, f); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
  const cil = (T, r, a, b, seg) => {   // cilindro de r entre dos puntos (Vector3)
    const v = new T.Vector3().subVectors(b, a), g = new T.CylinderGeometry(r, r, Math.max(1e-4, v.length()), seg || 10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g;
  };
  // Colores de los objetos: neutros, para no confundirse con los de las variables (regla 4).
  const NEUTRO = { piso: '#ddd5c8', pisoOsc: '#4a4458', raya: '#9b9184', tobogan: '#9db0c4', poste: '#7d8691', tablon: '#c9b99c', tablonLado: '#a8977b',
    pared: '#ebe4d8', ventana: '#8e99a3', losa: '#b5ada1', andamio: '#8d949c', motor: '#5b6470', maleta: '#4b5a70', rueda: '#2f3540',
    metal: '#7b8590', bloque: '#a9a59d', ropa: '#e0b13a', pantalon: '#4f5d75', piel: '#d6a27c', pelo: '#3b2f2a', caja: '#b8ab96',
    maceta: '#8c8f93', planta: '#6f8f5e', saco: '#c9c4b8', tarima: '#8a7c68', cable: '#3a3f46' };

  // Arma el cuerpo con su punto de apoyo en el origen y su largo a lo largo de +x.
  function cuerpo(T, c, h, mat) {
    const g = new T.Group(), [w, alto] = TAM[c.forma] || [0.5, 0.5];
    const S = h.SEG;
    if (c.forma === 'maleta') {
      g.add(new T.Mesh(fundir(T, [caja(T, w, alto - 0.08, 0.26, 0, 0.08 + (alto - 0.08) / 2, 0), caja(T, w * 0.6, 0.03, 0.06, 0, alto + 0.01, 0)]), mat(NEUTRO.maleta)));
      const r1 = new T.CylinderGeometry(0.045, 0.045, 0.04, S / 2); r1.rotateX(Math.PI / 2);
      const ruedas = [-1, 1].map(s => r1.clone().translate(-w / 2 + 0.06, 0.045, s * 0.1));
      // el asa sale de la esquina de arriba, adelante, con el ángulo del asa sobre el piso
      const de = new T.Vector3((c.asa || 0) > 90 ? -w / 2 : w / 2, alto - 0.06, 0), u = new T.Vector3(Math.cos(rad(c.asa || 0)), Math.sin(rad(c.asa || 0)), 0);
      g.add(new T.Mesh(fundir(T, [...ruedas, cil(T, 0.018, de, de.clone().addScaledVector(u, 0.5), 8), caja(T, 0.04, 0.04, 0.16, de.x + u.x * 0.5, de.y + u.y * 0.5, 0)]), mat(NEUTRO.rueda)));
      r1.dispose();
    } else if (c.forma === 'carrito') {
      g.add(new T.Mesh(fundir(T, [caja(T, w, 0.32, 0.6, 0, 0.36, 0), caja(T, 0.05, 0.05, 0.6, -w / 2 - 0.25, 0.75, 0),
        cil(T, 0.025, new T.Vector3(-w / 2, 0.5, 0.25), new T.Vector3(-w / 2 - 0.25, 0.75, 0.25), 8), cil(T, 0.025, new T.Vector3(-w / 2, 0.5, -0.25), new T.Vector3(-w / 2 - 0.25, 0.75, -0.25), 8)]), mat(NEUTRO.metal)));
      const lad = []; for (const i of [-1, 0, 1]) for (const j of [-1, 1]) lad.push(caja(T, 0.26, 0.12, 0.24, i * 0.29, 0.58, j * 0.14));
      g.add(new T.Mesh(fundir(T, lad), mat(NEUTRO.bloque)));
      const r1 = new T.CylinderGeometry(0.1, 0.1, 0.06, S / 2); r1.rotateX(Math.PI / 2);
      g.add(new T.Mesh(fundir(T, [-1, 1].flatMap(i => [-1, 1].map(j => r1.clone().translate(i * w * 0.33, 0.1, j * 0.32)))), mat(NEUTRO.rueda)));
      r1.dispose();
    } else if (c.forma === 'nino') {
      // sentado, con las piernas hacia adelante (+x)
      g.add(new T.Mesh(fundir(T, [caja(T, 0.2, 0.32, 0.26, -0.12, 0.28, 0)]), mat(NEUTRO.ropa)));
      g.add(new T.Mesh(fundir(T, [caja(T, 0.42, 0.1, 0.22, 0.08, 0.08, 0)]), mat(NEUTRO.pantalon)));
      const cab = new T.SphereGeometry(0.11, S, S / 2); cab.translate(-0.12, 0.56, 0);
      g.add(new T.Mesh(fundir(T, [cab, caja(T, 0.06, 0.2, 0.06, -0.02, 0.34, 0.16), caja(T, 0.06, 0.2, 0.06, -0.02, 0.34, -0.16)]), mat(NEUTRO.piel)));
    } else if (c.forma === 'maceta') {
      const m = new T.CylinderGeometry(0.17, 0.12, 0.3, S); m.translate(0, 0.15, 0);
      g.add(new T.Mesh(fundir(T, [m]), mat(NEUTRO.maceta)));
      const p = new T.IcosahedronGeometry(0.2, 1); p.scale(1, 1.15, 1); p.translate(0, 0.44, 0);
      g.add(new T.Mesh(fundir(T, [p]), mat(NEUTRO.planta, { flatShading: true })));
    } else if (c.forma === 'carga') {
      g.add(new T.Mesh(fundir(T, [caja(T, w, 0.08, 0.7, 0, 0.04, 0)]), mat(NEUTRO.tarima)));
      const s = []; for (const i of [-1, 1]) for (const j of [0, 1]) s.push(caja(T, w * 0.46, 0.22, 0.6, i * w * 0.24, 0.19 + j * 0.24, 0));
      g.add(new T.Mesh(fundir(T, s), mat(NEUTRO.saco)));
      g.add(new T.Mesh(fundir(T, [cil(T, 0.02, new T.Vector3(-w / 2, 0.08, 0), new T.Vector3(0, alto + 0.25, 0), 6), cil(T, 0.02, new T.Vector3(w / 2, 0.08, 0), new T.Vector3(0, alto + 0.25, 0), 6)]), mat(NEUTRO.cable)));
    } else {
      g.add(new T.Mesh(fundir(T, [caja(T, w, alto, 0.42, 0, alto / 2, 0)]), mat(NEUTRO.caja)));
    }
    return g;
  }

  const SPEC = {
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: 8.6, distMin: 4.5, distMax: 14,
    construir(T, grupo, d, e, h) {
      const [x0, y0, x1, y1] = marcoDe(d), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, E = 5.4 / Math.max(x1 - x0, y1 - y0, 1e-6);
      const mundo = new T.Group(); mundo.scale.setScalar(E); mundo.position.set(-cx * E, -cy * E, 0); grupo.add(mundo);
      const V = p => new T.Vector3(p[0], p[1], z3(p));
      const P = p => new T.Vector3((p[0] - cx) * E, (p[1] - cy) * E, z3(p) * E);     // en coordenadas del grupo (rótulos)
      const tinta = h.varCss('--ink', '#2d2340');
      const color = c => (c && VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const mat = (c, o) => h.material(c, o);
      const R = 0.032 / E;                    // grosor de una flecha: el mismo en pantalla en cualquier escena
      const vivos = { flechas: [], cables: [], cotas: [], barras: [], rotulos: [] };
      grupo.userData.vivos = vivos; grupo.userData.marco = { cx, cy, E };
      const tocables = [];
      const etq = (p, t, c) => { const el = h.etiqueta(P(p), '', c && VAR[c] ? { color: c } : {}); el.innerHTML = conSub(t, true); el._t = t; return el; };

      // El piso, con rayas cada metro
      if (d.piso) {
        const p = d.piso, f = p.fondo || 2;
        grupo.userData.piso = p;
        mundo.add(new T.Mesh(fundir(T, [caja(T, p.x1 - p.x0, 0.08, f, (p.x0 + p.x1) / 2, -0.04, 0)]), mat(h.oscuro() ? NEUTRO.pisoOsc : NEUTRO.piso)));
        const rayas = [];
        for (let x = Math.ceil(p.x0); x <= p.x1; x++) rayas.push(x, 0.002, -f / 2, x, 0.002, f / 2);
        const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(rayas, 3));
        mundo.add(new T.LineSegments(gr, new T.LineBasicMaterial({ color: new T.Color(NEUTRO.raya), transparent: true, opacity: 0.6 })));
      }
      for (const mk of lista(d.marcas)) {
        const f = (d.piso && d.piso.fondo) || 2;
        mundo.add(new T.Mesh(fundir(T, [caja(T, 0.06, 0.01, f * 0.9, mk.x, 0.006, 0)]), mat(tinta)));
        if (mk.texto) etq([mk.x, 0, f * 0.45 + 0.25], mk.texto, null);
      }
      // La pista: un canal de tobogán sobre postes o un tablón macizo hasta el piso
      if (d.pista) {
        const pts = lista(d.pista.puntos), w = d.pista.ancho || 0.8;
        if (d.pista.tipo === 'tablon') {
          // el perfil de la rampa cerrado por el piso, sin puntos repetidos (un punto doble rompe la triangulación)
          const poli = [[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], 0]].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
          if (Math.hypot(poli[0][0] - poli[poli.length - 1][0], poli[0][1] - poli[poli.length - 1][1]) < 1e-6) poli.pop();
          const s = new T.Shape(); s.moveTo(poli[0][0], poli[0][1]); for (const p of poli.slice(1)) s.lineTo(p[0], p[1]); s.closePath();
          const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2);
          mundo.add(new T.Mesh(g, mat(NEUTRO.tablonLado)));
          // tablas sobre la rampa: una franja clara con sus junturas
          const a = V(pts[0]), b = V(pts[pts.length - 1]), u = b.clone().sub(a), L = u.length(), ang = Math.atan2(u.y, u.x);
          mundo.add(new T.Mesh(fundir(T, [caja(T, L, 0.04, w, (a.x + b.x) / 2, (a.y + b.y) / 2, 0, ang)]), mat(NEUTRO.tablon)));
          const j = []; for (const zz of [-w / 4, 0, w / 4]) j.push(a.x, a.y + 0.045, zz, b.x, b.y + 0.045, zz);
          const gj = new T.BufferGeometry(); gj.setAttribute('position', new T.Float32BufferAttribute(j, 3));
          mundo.add(new T.LineSegments(gj, new T.LineBasicMaterial({ color: new T.Color(NEUTRO.tablonLado) })));
        } else {
          const pos = [], borde = 0.22;
          for (let i = 1; i < pts.length; i++) {
            const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
            pos.push(ax, ay, -w / 2, bx, by, -w / 2, bx, by, w / 2, ax, ay, -w / 2, bx, by, w / 2, ax, ay, w / 2);
            for (const zz of [-w / 2, w / 2]) pos.push(ax, ay, zz, bx, by, zz, bx, by + borde, zz, ax, ay, zz, bx, by + borde, zz, ax, ay + borde, zz);
          }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
          mundo.add(new T.Mesh(g, mat(NEUTRO.tobogan, { side: T.DoubleSide })));
          const xs = pts.map(p => p[0]), xa = Math.min(...xs), xb = Math.max(...xs), postes = [];
          for (const k of [0.3, 0.62]) {
            const x = xa + (xb - xa) * k, i = pts.findIndex(p => p[0] >= x), yv = pts[Math.max(0, i)][1];
            if (yv > 0.3) for (const zz of [-w / 2, w / 2]) postes.push(cil(T, 0.04, new T.Vector3(x, 0, zz), new T.Vector3(x, yv, zz), 8));
          }
          if (postes.length) mundo.add(new T.Mesh(fundir(T, postes), mat(NEUTRO.poste)));
        }
      }
      if (d.escalera) {
        const s = d.escalera, xe = s.x - 0.9, w = (d.pista && d.pista.ancho) || 0.8, partes = [];
        partes.push(caja(T, 0.9, 0.08, w + 0.3, s.x - 0.45, s.alto - 0.04, 0));
        for (const zz of [-w / 2, w / 2]) partes.push(cil(T, 0.035, new T.Vector3(xe, 0, zz), new T.Vector3(xe, s.alto + 0.8, zz), 8), cil(T, 0.03, new T.Vector3(s.x, s.alto, zz), new T.Vector3(s.x, s.alto + 0.6, zz), 8),
          cil(T, 0.03, new T.Vector3(xe, s.alto + 0.6, zz), new T.Vector3(s.x, s.alto + 0.6, zz), 8));
        for (let y = 0.35; y < s.alto; y += 0.35) partes.push(cil(T, 0.025, new T.Vector3(xe, y, -w / 2), new T.Vector3(xe, y, w / 2), 6));
        mundo.add(new T.Mesh(fundir(T, partes), mat(NEUTRO.poste)));
      }
      if (d.edificio) {
        const b = d.edificio, f = b.fondo || 3, frente = 0, pared = [caja(T, b.x1 - b.x0, b.alto, f, (b.x0 + b.x1) / 2, b.alto / 2, frente - f / 2)], vent = [], losa = [];
        const pisos = [0, ...lista(b.pisos), b.alto];
        for (let i = 0; i + 1 < pisos.length; i++) for (let x = b.x0 + 0.7; x < b.x1 - 0.5; x += 1.3) vent.push(caja(T, 0.7, 1.2, 0.06, x + 0.35, pisos[i] + 1.2, frente + 0.02));
        for (const p of lista(b.pisos)) {
          losa.push(caja(T, b.x1 - b.x0 + 0.3, 0.16, 1.1, (b.x0 + b.x1) / 2 + 0.15, p - 0.08, frente + 0.55));
          losa.push(caja(T, b.x1 - b.x0 + 0.3, 0.06, 0.05, (b.x0 + b.x1) / 2 + 0.15, p + 0.9, frente + 1.08));
          for (let x = b.x0; x <= b.x1 + 0.3; x += 0.6) losa.push(caja(T, 0.04, 0.9, 0.04, x, p + 0.45, frente + 1.08));
        }
        losa.push(caja(T, b.x1 - b.x0, 0.5, 0.12, (b.x0 + b.x1) / 2, b.alto + 0.25, frente - 0.06));
        mundo.add(new T.Mesh(fundir(T, pared), mat(NEUTRO.pared)));
        mundo.add(new T.Mesh(fundir(T, vent), mat(NEUTRO.ventana)));
        mundo.add(new T.Mesh(fundir(T, losa), mat(NEUTRO.losa)));
      }
      if (d.torre) {
        const t = d.torre, a = [], half = 0.5;
        for (const i of [-1, 1]) for (const j of [-1, 1]) a.push(cil(T, 0.035, new T.Vector3(t.x + i * half, 0, j * half - 0.9), new T.Vector3(t.x + i * half, t.alto + 0.4, j * half - 0.9), 6));
        for (let y = 1; y <= t.alto; y += 1.5) for (const j of [-1, 1]) a.push(cil(T, 0.025, new T.Vector3(t.x - half, y, j * half - 0.9), new T.Vector3(t.x + half, y, j * half - 0.9), 6));
        if (t.polea) a.push(caja(T, Math.abs(t.polea[0] - t.x) + 0.8, 0.12, 0.12, (t.x + t.polea[0]) / 2, t.alto + 0.46, 0), caja(T, 0.1, 0.1, 1.2, t.x, t.alto + 0.46, -0.4));
        mundo.add(new T.Mesh(fundir(T, a), mat(NEUTRO.andamio)));
        if (t.polea) {
          const pl = new T.CylinderGeometry(0.22, 0.22, 0.08, h.SEG); pl.rotateX(Math.PI / 2); pl.translate(t.polea[0], t.polea[1], 0);
          mundo.add(new T.Mesh(fundir(T, [pl]), mat(NEUTRO.motor)));
        }
      }
      if (d.motor) {
        const tm = new T.CylinderGeometry(0.22, 0.22, 0.5, h.SEG); tm.rotateX(Math.PI / 2); tm.translate(d.motor.x + 0.15, 0.62, 0);
        mundo.add(new T.Mesh(fundir(T, [caja(T, 0.9, 0.4, 0.7, d.motor.x, 0.2, 0), tm]), mat(NEUTRO.motor)));
      }
      if (d.plano) {
        const m = new T.Mesh(new T.PlaneGeometry(x1 - x0 + 1.5, 4), mat(tinta, { transparent: true, opacity: 0.12, side: T.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(cx, d.plano.y, 0.6);
        mundo.add(m);
        vivos.plano = { m, el: d.plano.rotulo ? etq([x0 + 0.2, d.plano.y, 2.4], d.plano.rotulo, null) : null };
      }
      if (d.rastro) {
        const m = new T.Mesh(new T.BoxGeometry(1, 0.012, ((d.pista && d.pista.ancho) || 0.8) * 0.8), mat(color(d.rastro.color), { transparent: true, opacity: d.rastro.opacidad || 0.55, depthWrite: false }));
        mundo.add(m); vivos.rastro = m;
      }
      if (d.cuerpo) { const g = cuerpo(T, d.cuerpo, h, mat); mundo.add(g); vivos.cuerpo = g; g.traverse(o => { if (o.isMesh) o.userData.dice = d.cuerpo.dice; }); if (d.cuerpo.dice) tocables.push(g); }
      for (let i = 0; i < lista(d.cables).length; i++) { const m = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 6), mat(NEUTRO.cable)); mundo.add(m); vivos.cables.push(m); }
      for (const f of lista(d.flechas)) {
        const g = new T.Group(), c = color(f.color), m = mat(c);
        const tramosF = f.punteada ? 5 : 1;
        for (let i = 0; i < tramosF; i++) g.add(new T.Mesh(new T.CylinderGeometry(R, R, 1, 8), m));
        g.add(new T.Mesh(new T.ConeGeometry(R * 2.6, 1, 10), m));
        mundo.add(g);
        vivos.flechas.push({ g, el: f.rotulo ? etq(f.a, f.rotulo, f.color) : null });
      }
      for (const c of lista(d.cotas)) {
        const g = new T.Group(), m = mat(color(c.color));
        g.add(new T.Mesh(new T.CylinderGeometry(R * 0.6, R * 0.6, 1, 6), m));
        for (let i = 0; i < 2; i++) g.add(new T.Mesh(new T.CylinderGeometry(R * 3.2, R * 3.2, R * 1.2, 10), m));
        mundo.add(g);
        vivos.cotas.push({ g, el: c.texto ? etq(c.a, c.texto, c.color) : null });
      }
      for (const b of lista(d.barras)) {
        const partes = lista(b.partes).map(p => {
          const m = new T.Mesh(new T.BoxGeometry(0.5, 1, 0.5), mat(color(p.color), p.color && VAR[p.color] ? {} : { transparent: true, opacity: 0.8 }));
          m.position.set(b.en[0], b.en[1], z3(b.en)); mundo.add(m); tocables.push(m); return m;
        });
        let borde = null;
        if (b.total) {
          borde = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.62, 1, 0.62)), new T.LineBasicMaterial({ color: new T.Color(tinta) }));
          mundo.add(borde);
        }
        const base = new T.Mesh(new T.BoxGeometry(0.8, 0.04, 0.8), mat(NEUTRO.losa)); base.position.set(b.en[0], b.en[1] - 0.02, z3(b.en)); mundo.add(base);
        const el = h.etiqueta(P(b.en), '', {}); el.classList.add('te3-leyenda');
        vivos.barras.push({ partes, borde, el });
      }
      for (const r of lista(d.rotulos)) vivos.rotulos.push(etq(r.en, r.texto, r.color));
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d), tocables };
    },
    tocar: o => { let x = o; while (x && !(x.userData && x.userData.dice)) x = x.parent; return x ? x.userData.dice : ''; },
    forma: d => forma(d),
    // Animación: cada cuadro solo mueve lo armado (posiciones, giros, escalas y el texto de los rótulos).
    mover(T, grupo, d, e, h) {
      const vivos = grupo.userData.vivos, mc = grupo.userData.marco;
      if (!vivos || !mc) return false;
      const { cx, cy, E } = mc, R = 0.032 / E, arriba = new T.Vector3(0, 1, 0);
      const V = p => new T.Vector3(p[0], p[1], z3(p));
      const P = p => new T.Vector3((p[0] - cx) * E, (p[1] - cy) * E, z3(p) * E);
      const texto = (el, t) => { if (el && el._t !== t) { el._t = t; el.innerHTML = conSub(t, true); } };
      const tramo = (m, a, b) => {       // pone un cilindro de alto 1 entre a y b
        const v = b.clone().sub(a), L = v.length();
        m.visible = L > 1e-6; if (!m.visible) return;
        m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1);
      };
      if (vivos.cuerpo && d.cuerpo) { vivos.cuerpo.position.set(d.cuerpo.en[0], d.cuerpo.en[1], z3(d.cuerpo.en)); vivos.cuerpo.rotation.set(0, 0, -rad(d.cuerpo.ang || 0)); }
      if (vivos.rastro && d.rastro) {
        const a = V(d.rastro.de), b = V(d.rastro.a), u = b.clone().sub(a), L = u.length();
        vivos.rastro.visible = L > 0.02;
        vivos.rastro.position.copy(a).add(b).multiplyScalar(0.5).add(new T.Vector3(0, 0.05, 0));
        vivos.rastro.rotation.set(0, 0, Math.atan2(u.y, u.x)); vivos.rastro.scale.set(Math.max(L, 1e-3), 1, 1);
        vivos.rastro.material.opacity = d.rastro.opacidad || 0.55;
      }
      lista(d.cables).forEach((c, i) => tramo(vivos.cables[i], V(c.de), V(c.a)));
      if (vivos.plano && d.plano) { vivos.plano.m.position.y = d.plano.y; if (vivos.plano.el) { h.moverEtiqueta(vivos.plano.el, P([marcoDe(d)[0] + 0.2, d.plano.y, 2.4])); texto(vivos.plano.el, d.plano.rotulo); } }
      lista(d.flechas).forEach((f, k) => {
        const q = vivos.flechas[k], a = V(f.de), b = V(f.a), v = b.clone().sub(a), L = v.length();
        q.g.visible = L > 1e-6;
        if (q.el) q.el.style.visibility = q.g.visible ? '' : 'hidden';
        if (!q.g.visible) return;
        const u = v.clone().normalize(), punta = Math.min(R * 9, L * 0.45), cuerpoL = L - punta, ms = q.g.children, nT = ms.length - 1;
        for (let i = 0; i < nT; i++) {
          const s0 = nT > 1 ? cuerpoL * i / nT : 0, s1 = nT > 1 ? cuerpoL * (i + 0.6) / nT : cuerpoL;
          tramo(ms[i], a.clone().addScaledVector(u, s0), a.clone().addScaledVector(u, s1));
        }
        const cono = ms[nT]; cono.position.copy(a).addScaledVector(u, L - punta / 2); cono.quaternion.setFromUnitVectors(arriba, u); cono.scale.set(1, punta, 1);
        if (q.el) { h.moverEtiqueta(q.el, P([b.x, b.y, b.z]).addScaledVector(u, 0.22)); texto(q.el, f.rotulo); }
      });
      lista(d.cotas).forEach((c, k) => {
        const q = vivos.cotas[k], a = V(c.de), b = V(c.a), [linea, t1, t2] = q.g.children, u = b.clone().sub(a);
        tramo(linea, a, b);
        const n2 = u.lengthSq() > 1e-12 ? u.clone().normalize() : arriba;
        for (const [t, p] of [[t1, a], [t2, b]]) { t.position.copy(p); t.quaternion.setFromUnitVectors(arriba, n2); }
        q.g.visible = u.length() > 1e-6;
        if (q.el) { h.moverEtiqueta(q.el, P([(a.x + b.x) / 2, (a.y + b.y) / 2, a.z]).add(new T.Vector3(0.28, 0, 0))); texto(q.el, c.texto); }
      });
      lista(d.barras).forEach((b, k) => {
        const q = vivos.barras[k], ts = tramos(b);
        ts.forEach((t, i) => { const m = q.partes[i], hh = t.y1 - t.y0; m.visible = hh > 1e-4; m.scale.set(1, Math.max(hh, 1e-4), 1); m.position.set(b.en[0], b.en[1] + (t.y0 + t.y1) / 2, z3(b.en)); m.userData.dice = `${t.nombre.replace('_', '')}: ${Kit.formatear(t.v || 0, 2)} J`; });
        if (q.borde) { const hh = b.total * b.k; q.borde.scale.set(1, Math.max(hh, 1e-4), 1); q.borde.position.set(b.en[0], b.en[1] + hh / 2, z3(b.en)); }
        h.moverEtiqueta(q.el, P([b.en[0], b.en[1] + topeDe(b) + 0.12, z3(b.en)]));
        const html = leyenda(b, true).join('<br>');
        if (q.el._t !== html) { q.el._t = html; q.el.innerHTML = html; }
      });
      lista(d.rotulos).forEach((r, k) => { h.moverEtiqueta(vivos.rotulos[k], P(r.en)); texto(vivos.rotulos[k], r.texto); });
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-energia-3d', dibujar, alt, montar, forma, tramos, SPEC };
});
