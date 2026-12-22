/*
 * Pieza «quim-ph-3d» (Mesa 6, 17 dic 2026; docs/3d.md): «El banco del pH», la mesa 3D de Ácidos y bases. Un banco de
 * laboratorio (mesada oscura, pared de azulejos, una repisa con frascos) donde se mide el pH mientras pasa algo, con una
 * lupa que aumenta una gota del líquido y deja ver sus iones:
 *   casa      siete vasos con sustancias de la casa (limón, vinagre, café, agua, sangre, bicarbonato, lejía); el medidor
 *             de pH de bolsillo pasa de uno a otro
 *   fuerza    dos matraces con la misma concentración: HCl (se separa todo) y CH₃COOH (casi nada); dos lupas
 *   titula    un soporte con bureta de NaOH que gotea sobre un matraz con HCl y fenolftaleína, sobre un agitador
 *             magnético; en la pizarra de la pared se dibuja la curva de pH mientras gotea
 *   diluye    un vaso de precipitado con 10 mL de ácido; una pizeta le echa agua hasta 100 mL
 *   estomago  un vaso con jugo gástrico y una tableta de antiácido que se disuelve; el blíster al lado
 *
 * Afirmación de la figura: en la lupa cada bolita vale lo mismo durante un caso (escala del motor), así que diez veces
 * menos H₃O⁺ se ven como diez veces menos bolitas; al neutralizar, cada H₃O⁺ que se junta con un OH⁻ queda como agua
 * (las moléculas pálidas). El agua que disuelve no se dibuja. Todo lo que se cuenta y se mide (pH, partículas, V, la curva,
 * el color del indicador) sale de nucleo/acidos3d.js, que lo pide al motor de plantillas/acidos-bases (regla 1): la pieza
 * solo lo dibuja. Girar no cambia nada.
 *
 * datos = { caso, t, e: Acidos3D.escena(caso, t), rotulos: { pH: [..], V?, lupa: [..], escala?, nombre?: [..] }, alt }
 * Colores (regla 4): el pH en el medidor, la curva y su punto, carmín (c-h); el volumen V en la bureta, el vaso y el eje,
 * turquesa (c-i). Las partículas, con la paleta de elementos (nucleo/elementos.js), como en las lupas de la unidad. Los
 * objetos llevan su color real, lejos de los de las variables: vidrio claro, mesada pizarra, azulejo crema, madera,
 * acero, líquidos de cada sustancia, fenolftaleína rosada pálida.
 * Animación (docs/3d.md §6): forma(datos) depende solo del caso; mover pone las partículas, los niveles, las gotas, el
 * medidor, la curva y los rótulos. El momento que explica: al formarse una molécula de agua, aparece grande y se asienta;
 * cuando el matraz se vuelve rosado, late; la fórmula de HCl que cae en la lupa se separa al llegar.
 * Atmósfera (docs/3d.md §7): ambiente 'mesa', con escenario propio (mesada, pared de azulejos y repisa).
 * Respaldo (dibujar): la misma disposición vista de frente, en SVG.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const E = nodo ? require('../../elementos.js') : root.Elementos;
  const api = fabrica(Kit, E);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit, Elementos) {
  'use strict';
  const PI = Math.PI;
  // Colores reales de los objetos (no son colores de variable; la prueba lo comprueba).
  const OBJ = {
    vidrio: '#dce8ee', mesada: '#4b5058', canto: '#3a3e45', azulejo: '#f1ebe1', junta: '#d8cebf', repisa: '#8a6a52', ambar: '#6b3a12',
    frasco: '#d9e4e6', tapa: '#3f4247', acero: '#9aa3ab', oscuro: '#34373d', placa: '#d9d6d0', pizarra: '#f7f5f0', marco: '#a3a7ad',
    medidor: '#2e3238', pantalla: '#c9d6c3', punta: '#e9eef0', bureta: '#cfe3ee', agua: '#b9d8ea', rosado: '#f2a3c8',
    tableta: '#f4f2ec', blister: '#c9ccd1', jugo: '#eee2a6', mango: '#7a5240', aro: '#b08d57', tinta: '#4a4250', pizeta: '#eef0ea',
    limon: '#e3c22f', pulpa: '#f6eca4', lejia: '#e9edf0', tapaLejia: '#5a6f8c', tapaPizeta: '#6f8f6c', tubo: '#b7c4bf', plato: '#bfbbb4',
    llave: '#e6e2da', barra: '#f4f2ee', chorro: '#8fc0dd', domo: '#e6ecef', blanco: '#ffffff',
    // Los tonos del tema oscuro (O) y del claro (C) para el vidrio, la lupa, su cono de vista, las guías y la pizarra.
    vidrioC: '#c6dbe6', vidrioO: '#9fb6c4', lupaC: '#e6f1f7', lupaO: '#3b4f5e', conoC: '#7d7486', conoO: '#cfc6dd', guiaC: '#a89fae', guiaO: '#9a90a8',
    pizarraO: '#2f2a38', mesadaO: '#2a2d33', tintaO: '#d8d2e0', ejeO: '#e8e2ef',
  };
  // Los líquidos de la casa (color real aproximado de cada uno).
  const LIQ = { limon: '#f1e38a', vinagre: '#efe3c4', cafe: '#5a3a26', agua: '#b9d8ea', sangre: '#7c1d24', bicarbonato: '#eef0ec', lejia: '#e7efb9' };
  const ATOMO = { O: 0.075, H: 0.044, Cl: 0.095, Na: 0.085, Mg: 0.08, C: 0.068 };
  // Cada especie: sus átomos y su desplazamiento (en escena); el agua formada va pálida (Ow, Hw).
  const r3 = 0.085, c3 = PI * 2 / 3;
  const GLIFO = {
    H3O: [['O', 0, 0, 0], ['H', r3, 0.035, 0], ['H', r3 * Math.cos(c3), 0.035, r3 * Math.sin(c3)], ['H', r3 * Math.cos(2 * c3), 0.035, r3 * Math.sin(2 * c3)]],
    OH: [['O', 0, 0, 0], ['H', 0.09, 0.03, 0]],
    Cl: [['Cl', 0, 0, 0]], Na: [['Na', 0, 0, 0]], Mg: [['Mg', 0, 0, 0]],
    HA: [['C', -0.05, 0, 0], ['O', 0.06, 0.07, 0], ['O', 0.06, -0.07, 0], ['H', 0.14, -0.1, 0]],
    A: [['C', -0.05, 0, 0], ['O', 0.06, 0.07, 0], ['O', 0.06, -0.07, 0]],
    HCl: [['Cl', 0, 0, 0], ['H', 0.12, 0, 0]],
    agua: [['Ow', 0, 0, 0], ['Hw', -0.07, 0.05, 0], ['Hw', 0.07, 0.05, 0]],
  };
  const ELEM = { O: 'O', H: 'H', Cl: 'Cl', Na: 'Na', Mg: 'Mg', C: 'C', Ow: 'O', Hw: 'H' };
  const lista = x => (Array.isArray(x) ? x : []);
  const fr = x => x - Math.floor(x);

  // ---------- Disposición de cada caso (en escena: la mesada en y = 0, la pared en z = −1,5) ----------
  // Los siete vasos de la casa, en un arco suave delante de la pared.
  const CASA_X = i => 0.72 * (i - 3), CASA_Z = i => 0.3 - 0.07 * (i - 3) ** 2;
  const VASO_CASA = { r: 0.24, h: 0.62, nivel: 0.42 };
  const MATRAZ = { R: 0.66, Rn: 0.19, Hc: 0.95, Hn: 0.36 };              // radio abajo, del cuello, alto del cono y del cuello
  const VASO_G = { r: 0.58, h: 1.32, y100: 1.1 };                        // vaso de precipitado: 100 mL llegan a y100
  const MATRAZ_ML = 125;                                                  // el cono del matraz (sin el cuello) guarda 125 mL
  const DISP = {
    casa: { centro: 1.45, dx: 0, dist: 8.0, vista: { giro: 8, inclinacion: 14 }, lupas: [{ c: [0, 2.2, -0.2], r: 0.72 }], repisa: 1.75 },
    fuerza: { centro: 1.35, dx: 0, dist: 7.4, vista: { giro: 10, inclinacion: 13 }, matraces: [-1.1, 1.1], lupas: [{ c: [-1.42, 2.35, 0.0], r: 0.72 }, { c: [1.42, 2.35, 0.0], r: 0.72 }] },   // 22 dic 2026: de ±1,1 a ±1,42; a 360 px se pisaban sus dos rótulos
    titula: { centro: 1.6, dx: -0.1, dist: 7.7, vista: { giro: 12, inclinacion: 11 }, matraz: [0, 0.16, 0.15], lupas: [{ c: [1.62, 2.25, 0.3], r: 0.66, mango: -2.2, rotulo: 'abajo' }],
      bureta: { x: 0, z: 0.15, y0: 1.75, y1: 3.45, r: 0.06 }, pizarra: { x0: -2.2, x1: -0.62, y0: 1.4, y1: 2.95, z: -1.44 } },
    diluye: { centro: 1.15, dx: -0.3, dist: 7.0, vista: { giro: 12, inclinacion: 14 }, vaso: [0, 0, 0.1], lupas: [{ c: [-1.3, 2.15, 0.35], r: 0.68 }], repisa: 1.3 },
    estomago: { centro: 1.15, dx: -0.3, dist: 7.0, vista: { giro: 12, inclinacion: 14 }, vaso: [0, 0, 0.1], lupas: [{ c: [-1.3, 2.15, 0.35], r: 0.68 }], repisa: 1.3 },
  };
  const vistaDe = d => d.vista || DISP[d.caso].vista;

  // Volumen del cono del matraz hasta la altura y (en mL): el nivel dibujado guarda el volumen (afirmación de la figura).
  const radioMatraz = y => MATRAZ.R - (MATRAZ.R - MATRAZ.Rn) * Math.min(1, y / MATRAZ.Hc);
  const volCono = y => { const r0 = MATRAZ.R, r1 = radioMatraz(y); return PI * y * (r0 * r0 + r0 * r1 + r1 * r1) / 3; };
  function nivelMatraz(mL) {
    const meta = mL / MATRAZ_ML * volCono(MATRAZ.Hc);
    let lo = 0, hi = MATRAZ.Hc;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (volCono(m) < meta) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  const nivelVaso = mL => 0.03 + (VASO_G.y100 - 0.03) * mL / 100;

  // Dónde está el medidor de pH (punta y largo) en cada caso; en «casa», viaja entre vasos levantándose.
  function medidor(d) {
    const e = d.e;
    if (d.caso === 'casa') {
      const de = e.viaje === null ? e.i : e.i - 1, u = e.viaje === null ? 1 : e.viaje;
      const s = u * u * (3 - 2 * u), alza = e.viaje === null ? 0 : 0.55 * Math.sin(PI * u);
      const x = CASA_X(de) + (CASA_X(e.i) - CASA_X(de)) * s, z = CASA_Z(de) + (CASA_Z(e.i) - CASA_Z(de)) * s;
      return { p: [x + 0.06, 0.12 + alza, z + 0.06], inc: -0.14 };
    }
    if (d.caso === 'fuerza') return null;
    if (d.caso === 'titula') return null;   // en la titulación, el pH se lee en el matraz y en la curva
    const v = DISP[d.caso].vaso;
    return { p: [v[0] + 0.3, 0.14, v[2] + 0.05], inc: -0.28 };
  }
  const medidoresFuerza = () => DISP.fuerza.matraces.map((x, i) => ({ p: [x + (i ? 0.16 : -0.16), 0.1, 0.14], inc: i ? -0.36 : 0.36 }));

  // Dónde mira cada lupa (el punto del líquido del que sale el cono de la vista).
  function mira(d, j) {
    const e = d.e;
    if (d.caso === 'casa') return [CASA_X(e.i), VASO_CASA.nivel * 0.7, CASA_Z(e.i)];
    if (d.caso === 'fuerza') return [DISP.fuerza.matraces[j], nivelMatraz(25) * 0.7, 0];
    if (d.caso === 'titula') { const m = DISP.titula.matraz; return [m[0], m[1] + nivelMatraz(e.medidas.Vt) * 0.6, m[2]]; }
    const v = DISP[d.caso].vaso, mL = d.caso === 'diluye' ? e.medidas.V : 100;
    return [v[0] - 0.12, nivelVaso(mL) * 0.6, v[2]];
  }

  // Átomos de la lupa j en este instante: [{ el, p (escena), r, s }] (pura: la usan el 3D, el plano y las pruebas).
  function atomos(d, j, t) {
    const L = d.e.lupas[j], disp = DISP[d.caso].lupas[j], out = [], R = disp.r;
    const tt = t === undefined ? d.t : t;
    lista(L.particulas).forEach((q, i) => {
      const g = GLIFO[q.tipo], giro = 2.4 * i + (q.tipo === 'agua' ? 0.8 : 0), c = Math.cos(giro), s = Math.sin(giro);
      const j0 = q.cae === undefined ? temblor(q.p, tt, i) : q.p;
      const base = [disp.c[0] + j0[0] * R, disp.c[1] + j0[1] * R, disp.c[2] + j0[2] * R];
      const k = q.s || 1;
      for (const [el, dx, dy, dz] of g) out.push({ el, tipo: q.tipo, p: [base[0] + k * (dx * c - dz * s), base[1] + k * dy, base[2] + k * (dx * s + dz * c)], r: ATOMO[el.replace('w', '')] * k });
    });
    return out;
  }
  // Temblor (esquema de la agitación térmica, no es una medida): chico, con fase propia para cada partícula.
  function temblor(p, t, i) {
    const a = 0.03, w = 2 * PI;
    return [p[0] + a * Math.sin(w * (1.3 + (i % 7) / 10) * t + i), p[1] + a * Math.sin(w * (1.1 + (i % 5) / 9) * t + 2 * i), p[2] + a * Math.sin(w * (0.9 + (i % 3) / 8) * t + 3 * i)];
  }
  // Gotas que caen de la bureta: posición de cada una (y) o null, mientras la bureta echa base.
  function gotas(d) {
    if (d.caso !== 'titula') return [];
    const B = DISP.titula.bureta, m = DISP.titula.matraz, V = d.e.medidas.V;
    if (V >= 50 - 1e-9) return [null, null, null];
    const yTope = B.y0 - 0.42, yFin = m[1] + nivelMatraz(d.e.medidas.Vt) + 0.02;
    return [0, 1, 2].map(k => { const u = fr(d.t * 2.4 + k / 3); return yTope - (yTope - yFin) * u * u; });
  }

  function alt(d) { return d.alt || 'El banco del pH.'; }

  // ---------- Respaldo plano (de frente) ----------
  function dibujar(d) {
    const W = 320, H = 260, c = DISP[d.caso], E = d.caso === 'casa' ? 52 : 58, cx = W / 2, cy = H - 22;
    const P = p => [cx + p[0] * E, cy - p[1] * E];
    const k = x => Math.round(x * 10) / 10, out = [];
    const rect = (x0, y0, x1, y1, fill, op, extra) => { const A = P([x0, y1]), B = P([x1, y0]); out.push(`<rect x="${k(A[0])}" y="${k(A[1])}" width="${k(B[0] - A[0])}" height="${k(B[1] - A[1])}" fill="${fill}" fill-opacity="${op}" ${extra || ''}/>`); };
    const borde = 'stroke="currentColor" stroke-opacity="0.5"';
    out.push(`<line x1="8" y1="${cy}" x2="${W - 8}" y2="${cy}" stroke="currentColor" stroke-opacity="0.45" stroke-width="2"/>`);
    if (d.caso === 'casa') Object.keys(LIQ).forEach((id, i) => { const x = CASA_X(i); rect(x - VASO_CASA.r, 0, x + VASO_CASA.r, VASO_CASA.nivel, LIQ[id], 0.85); rect(x - VASO_CASA.r, 0, x + VASO_CASA.r, VASO_CASA.h, 'none', 1, borde); });
    if (d.caso === 'fuerza') for (const x of c.matraces) { rect(x - MATRAZ.R * 0.8, 0, x + MATRAZ.R * 0.8, nivelMatraz(25), OBJ.agua, 0.6); rect(x - MATRAZ.R * 0.8, 0, x + MATRAZ.R * 0.8, MATRAZ.Hc + MATRAZ.Hn, 'none', 1, borde); }
    if (d.caso === 'titula') {
      const m = c.matraz, B = c.bureta, ind = d.e.indicador;
      rect(m[0] - MATRAZ.R * 0.8, m[1], m[0] + MATRAZ.R * 0.8, m[1] + nivelMatraz(d.e.medidas.Vt), ind > 0 ? OBJ.rosado : OBJ.agua, 0.35 + 0.5 * ind);
      rect(m[0] - MATRAZ.R * 0.8, m[1], m[0] + MATRAZ.R * 0.8, m[1] + MATRAZ.Hc + MATRAZ.Hn, 'none', 1, borde);
      rect(B.x - B.r, B.y0, B.x + B.r, B.y0 + (B.y1 - B.y0) * (1 - d.e.medidas.V / 50), OBJ.bureta, 0.9);
      rect(B.x - B.r, B.y0, B.x + B.r, B.y1, 'none', 1, borde);
    }
    if (d.caso === 'diluye' || d.caso === 'estomago') {
      const mL = d.caso === 'diluye' ? d.e.medidas.V : 100;
      rect(-VASO_G.r, 0, VASO_G.r, nivelVaso(mL), d.caso === 'diluye' ? OBJ.agua : OBJ.jugo, 0.7);
      rect(-VASO_G.r, 0, VASO_G.r, VASO_G.h, 'none', 1, borde);
    }
    lista(c.lupas).forEach((L, j) => {
      const q = P(L.c);
      out.push(`<circle cx="${k(q[0])}" cy="${k(q[1])}" r="${k(L.r * E)}" fill="${OBJ.agua}" fill-opacity="0.25" stroke="${OBJ.aro}" stroke-width="3"/>`);
      for (const a of atomos(d, j)) { const z = P(a.p); out.push(`<circle cx="${k(z[0])}" cy="${k(z[1])}" r="${k(Math.max(1.5, a.r * E))}" fill="${colorAtomo(a.el, false)}" class="kit-atomo"/>`); }
    });
    const R = d.rotulos || {};
    const txt = lista(R.pH).map((s, i) => `<text x="${i ? W - 10 : 10}" y="20" text-anchor="${i ? 'end' : 'start'}" font-size="14" font-weight="700" fill="var(--c-h, #c02a5c)">${s}</text>`).join('')
      + (R.V ? `<text x="${W - 10}" y="40" text-anchor="end" font-size="14" font-weight="700" fill="var(--c-i, #07746e)">${R.V}</text>` : '');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${alt(d).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${out.join('')}${txt}</svg>`;
  }
  function colorAtomo(el, oscuro) {
    const sim = ELEM[el], c = Elementos && Elementos.COLORES[sim];
    return c ? (oscuro ? c.oscuro : c.claro) : '#888888';
  }

  // ---------- Texturas de lienzo (sin archivos): azulejos de la pared ----------
  function texturas(T, oscuro) {
    if (typeof document === 'undefined') return {};
    const lienzo = (w, h2, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h2; pinta(c.getContext('2d'), w, h2); return c; };
    // Azulejo cuadrado de laboratorio: blanco crema con junta fina y un brillo suave arriba a la izquierda.
    const P = oscuro ? { base: '#3a3246', junta: '#2c2536', luz: '#463c54' } : { base: OBJ.azulejo, junta: OBJ.junta, luz: '#fbf8f3' };
    const azulejo = lienzo(64, 64, (g, w, h2) => {
      g.fillStyle = P.junta; g.fillRect(0, 0, w, h2);
      g.fillStyle = P.base; g.fillRect(2, 2, w - 4, h2 - 4);
      const gr = g.createLinearGradient(2, 2, w - 2, h2 - 2); gr.addColorStop(0, P.luz); gr.addColorStop(0.5, P.base); gr.addColorStop(1, P.base);
      g.fillStyle = gr; g.globalAlpha = 0.8; g.fillRect(2, 2, w - 4, h2 - 4);
    });
    const t = new T.CanvasTexture(azulejo); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping || 1000;
    return { azulejo: rep => { t.repeat.set(rep[0], rep[1]); return t; } };
  }

  // Ajusta un cilindro unidad (de CylinderGeometry(1, 1, 1)) a un tronco de cono: radios de abajo y arriba, alto.
  const tronco = (m, rb, ra, alto) => {
    const pos = m.geometry.attributes.position, b = m.userData.base;
    for (let i = 0; i < pos.count; i++) {
      const y = b[3 * i + 1], arriba = y > 0, r = arriba ? ra : rb;
      pos.setXYZ(i, b[3 * i] * r, arriba ? Math.max(0.002, alto) : 0, b[3 * i + 2] * r);
    }
    pos.needsUpdate = true; m.geometry.computeBoundingSphere();
  };
  const nivel = (m, y0, alto) => { m.scale.y = Math.max(0.002, alto); m.position.y = y0 + alto / 2; };

  // ---------- En vivo ----------
  const SPEC = {
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => d.caso,
    distancia: d => DISP[d.caso].dist,
    forma: d => d.caso,
    construir(T, grupo, d, e, h) {
      const D = DISP[d.caso], V = (x, y, z) => new T.Vector3(x, y, z), seg = h.SEG, osc = typeof h.oscuro === 'function' ? h.oscuro() : !!h.oscuro;
      const carmin = h.varCss('--c-h', '#c02a5c');
      if (!lista(d.e.maximos).length) return { aria: alt(d) };
      const piv = new T.Group(); piv.userData = { pivote: true, caso: d.caso }; piv.position.y = -D.centro; piv.position.x = -(D.dx || 0); grupo.add(piv);
      const U = piv.userData; U.rot = {}; U.mallas = 0;
      const baja = q => q.clone().setY(q.y - D.centro).setX(q.x - (D.dx || 0)), etq = (q, o) => h.etiqueta(baja(q), '', o);
      const mat = (c, o) => h.material(c, o), vid = o => mat(osc ? OBJ.vidrioO : OBJ.vidrioC, Object.assign({ transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }, o || {}));
      const malla = (geo, m, x, y, z, padre) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); (padre || piv).add(o); U.mallas++; return o; };
      const tex = texturas(T, osc);

      // Escenario: mesada de laboratorio, pared de azulejos y una repisa con frascos de reactivos.
      malla(new T.BoxGeometry(9, 0.16, 2.9), mat(osc ? OBJ.mesadaO : OBJ.mesada), 0, -0.08, -0.05);
      malla(new T.BoxGeometry(9, 0.07, 0.07), mat(OBJ.canto), 0, -0.03, 1.4);
      const pared = malla(new T.PlaneGeometry(9, 4.2), tex.azulejo ? new T.MeshLambertMaterial({ map: tex.azulejo([22, 10]) }) : mat(OBJ.azulejo), 0, 2.1, -1.5);
      pared.userData.fondo = true;
      if (D.repisa !== undefined) {
        const xr = D.repisa;
        malla(new T.BoxGeometry(1.7, 0.06, 0.36), mat(OBJ.repisa), xr, 2.95, -1.31);
        const fr2 = new T.InstancedMesh(new T.CylinderGeometry(0.11, 0.12, 0.42, 12), mat(OBJ.blanco), 4), cap = new T.InstancedMesh(new T.CylinderGeometry(0.065, 0.065, 0.1, 10), mat(OBJ.tapa), 4), mm = new T.Matrix4();
        [[-0.6, OBJ.ambar], [-0.25, OBJ.frasco], [0.1, OBJ.ambar], [0.5, OBJ.frasco]].forEach(([x, c], i) => {
          mm.makeTranslation(xr + x, 3.19, -1.3); fr2.setMatrixAt(i, mm); fr2.setColorAt(i, new T.Color(c));
          mm.makeTranslation(xr + x, 3.45, -1.3); cap.setMatrixAt(i, mm);
        });
        piv.add(fr2, cap); U.mallas += 2;
      }

      // Medidor de pH de bolsillo: cuerpo, pantalla y la punta de vidrio. Devuelve el grupo (se mueve entero).
      const pluma = () => {
        const g = new T.Group(); piv.add(g);
        malla(new T.CylinderGeometry(0.085, 0.085, 0.95, 14), mat(OBJ.medidor), 0, 0.72, 0, g);
        malla(new T.BoxGeometry(0.1, 0.2, 0.02), mat(OBJ.pantalla), 0, 0.98, 0.083, g);
        malla(new T.CylinderGeometry(0.04, 0.05, 0.3, 10), vid({ opacity: 0.6, color: OBJ.punta }), 0, 0.1, 0, g);
        return g;
      };
      // Matraz Erlenmeyer (torno) con su líquido (un tronco de cono que se ajusta al volumen).
      const matraz = (x, y, z) => {
        const pts = [V(0.001, 0, 0), V(MATRAZ.R, 0, 0), V(MATRAZ.R, 0.03, 0), V(MATRAZ.Rn, MATRAZ.Hc, 0), V(MATRAZ.Rn, MATRAZ.Hc + MATRAZ.Hn, 0), V(MATRAZ.Rn + 0.03, MATRAZ.Hc + MATRAZ.Hn + 0.02, 0)].map(p => new T.Vector2(p.x, p.y));
        malla(new T.LatheGeometry(pts, seg), vid(), x, y, z);
        malla(new T.TorusGeometry(MATRAZ.R - 0.01, 0.02, 6, seg), vid({ opacity: 0.55 }), x, y + 0.02, z).rotation.x = PI / 2;
        malla(new T.TorusGeometry(MATRAZ.Rn + 0.03, 0.025, 6, seg), vid({ opacity: 0.6 }), x, y + MATRAZ.Hc + MATRAZ.Hn + 0.02, z).rotation.x = PI / 2;
        const liq = malla(new T.CylinderGeometry(1, 1, 1, seg, 1), mat(OBJ.agua, { transparent: true, opacity: 0.72, depthWrite: false }), x, y, z);
        liq.userData.base = liq.geometry.attributes.position.array.slice();
        return liq;
      };
      // Vaso de precipitado grande, con marcas de 10 en 10 mL.
      const vasoGrande = (x, z, color) => {
        malla(new T.CylinderGeometry(VASO_G.r, VASO_G.r, VASO_G.h, seg, 1, true), vid(), x, VASO_G.h / 2, z);
        malla(new T.CircleGeometry(VASO_G.r, seg), vid({ opacity: 0.35 }), x, 0.005, z).rotation.x = -PI / 2;
        malla(new T.TorusGeometry(VASO_G.r, 0.025, 6, seg), vid({ opacity: 0.6 }), x, VASO_G.h, z).rotation.x = PI / 2;
        const marcas = [];
        for (let k = 1; k <= 10; k++) { const y = nivelVaso(10 * k), a0 = PI / 2 - 0.16, a1 = PI / 2 + (k % 5 ? 0.05 : 0.16); marcas.push(x + VASO_G.r * 1.005 * Math.cos(a0), y, z + VASO_G.r * 1.005 * Math.sin(a0), x + VASO_G.r * 1.005 * Math.cos(a1), y, z + VASO_G.r * 1.005 * Math.sin(a1)); }
        const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(marcas, 3));
        piv.add(new T.LineSegments(gm, new T.LineBasicMaterial({ color: osc ? OBJ.tintaO : OBJ.tinta, transparent: true, opacity: 0.8 }))); U.mallas++;
        const liq = malla(new T.CylinderGeometry(VASO_G.r - 0.03, VASO_G.r - 0.03, 1, seg), mat(color, { transparent: true, opacity: 0.72, depthWrite: false }), x, 0, z);
        return liq;
      };

      // Lupa: esfera de vidrio con aro de bronce y mango, el cono de la vista y una malla instanciada por átomo.
      const lupa = (L, j) => {
        const c = V(...L.c);
        malla(new T.SphereGeometry(L.r, 20, 10), mat(osc ? OBJ.lupaO : OBJ.lupaC, { transparent: true, opacity: osc ? 0.28 : 0.38, depthWrite: false }), c.x, c.y, c.z);
        malla(new T.TorusGeometry(L.r * 1.02, 0.045, 6, 36), mat(OBJ.aro), c.x, c.y, c.z);
        const mango = malla(new T.CylinderGeometry(0.06, 0.075, 0.75, 10), mat(OBJ.mango), 0, 0, 0);
        const ang = L.mango !== undefined ? L.mango : j === 1 ? -2.2 : -0.95, cosA = Math.cos(ang), sinA = Math.sin(ang);
        mango.position.set(c.x + (L.r + 0.4) * cosA, c.y + (L.r + 0.4) * sinA, c.z); mango.rotation.z = ang - PI / 2;
        const cono = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: osc ? OBJ.conoO : OBJ.conoC, transparent: true, opacity: 0.55 }));
        cono.geometry.setAttribute('position', new T.Float32BufferAttribute(new Array(24).fill(0), 3)); piv.add(cono); U.mallas++;
        // Capacidad por elemento: lo más que llega a haber en el caso (el motor da el máximo de cada especie), para no
        // rearmar la escena cuando cambia el número de partículas.
        const cap = {};
        for (const [tipo, n] of Object.entries(lista(d.e.maximos)[j] || {})) for (const a of GLIFO[tipo]) cap[a[0]] = (cap[a[0]] || 0) + n;
        const inst = {};
        for (const el of Object.keys(cap)) {
          const pal = el === 'Ow' || el === 'Hw', geo = el === 'H' || el === 'Hw' ? new T.IcosahedronGeometry(1, 0) : new T.SphereGeometry(1, 7, 5);   // pocas caras: son cientos
          const m = new T.InstancedMesh(geo, mat(colorAtomo(el, osc), pal ? { transparent: true, opacity: 0.5, depthWrite: false } : undefined), cap[el]);
          m.count = 0; piv.add(m); U.mallas++; inst[el] = m;
        }
        return { c, r: L.r, cono, inst };
      };

      U.lupas = D.lupas.map(lupa);
      U.rot.lupa = D.lupas.map(L => etq(V(...L.c)));
      if (d.caso === 'casa') U.rot.escala = etq(V(D.lupas[0].c[0], D.lupas[0].c[1] + D.lupas[0].r + 0.22, D.lupas[0].c[2]));

      if (d.caso === 'casa') {
        const n = 7, R = VASO_CASA, ids = Object.keys(LIQ);
        const pared = new T.InstancedMesh(new T.CylinderGeometry(R.r, R.r * 0.94, R.h, seg, 1, true), vid(), n);
        const liq = new T.InstancedMesh(new T.CylinderGeometry(R.r - 0.02, R.r * 0.94 - 0.02, R.nivel, seg), mat(OBJ.blanco, { transparent: true, opacity: 0.82 }), n);
        const aro = new T.InstancedMesh(new T.TorusGeometry(R.r, 0.018, 4, seg), vid({ opacity: 0.6 }), n);
        const q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2), uno = V(1, 1, 1), m4 = new T.Matrix4();
        ids.forEach((id, i) => {
          const x = CASA_X(i), z = CASA_Z(i);
          m4.makeTranslation(x, R.h / 2, z); pared.setMatrixAt(i, m4);
          m4.makeTranslation(x, R.nivel / 2 + 0.01, z); liq.setMatrixAt(i, m4); liq.setColorAt(i, new T.Color(LIQ[id]));
          m4.compose(V(x, R.h, z), q, uno); aro.setMatrixAt(i, m4);
        });
        piv.add(liq, pared, aro); U.mallas += 3;
        // Medio limón junto al primer vaso y una botella de lejía junto al último (para reconocerlos).
        // Medio limón junto al primer vaso y una botella de lejía detrás del último (para reconocerlos).
        const limon = new T.Group(); limon.position.set(CASA_X(0) - 0.25, 0.17, CASA_Z(0) + 0.45); limon.rotation.set(-0.9, 0.3, 0); piv.add(limon);
        malla(new T.SphereGeometry(0.17, 14, 8, 0, 2 * PI, 0, PI / 2), mat(OBJ.limon), 0, 0, 0, limon).rotation.x = PI;
        malla(new T.CircleGeometry(0.16, 16), mat(OBJ.pulpa), 0, 0.002, 0, limon).rotation.x = -PI / 2;
        malla(new T.BoxGeometry(0.34, 0.66, 0.22), mat(OBJ.lejia), CASA_X(6) + 0.2, 0.33, CASA_Z(6) - 0.5);
        malla(new T.CylinderGeometry(0.07, 0.07, 0.12, 10), mat(OBJ.tapaLejia), CASA_X(6) + 0.2, 0.72, CASA_Z(6) - 0.5);
        U.plumas = [pluma()];
        U.rot.pH = [etq(V(0, 0, 0), { color: 'c-h' })];
        U.rot.nombre = [etq(V(0, 0, 0))];
      } else if (d.caso === 'fuerza') {
        U.liqs = D.matraces.map(x => matraz(x, 0, 0));
        U.liqs.forEach(l => { tronco(l, MATRAZ.R - 0.025, radioMatraz(nivelMatraz(25)) - 0.025, nivelMatraz(25)); });
        U.plumas = [pluma(), pluma()];
        U.rot.pH = D.matraces.map(() => etq(V(0, 0, 0), { color: 'c-h' }));
        U.rot.nombre = D.matraces.map(() => etq(V(0, 0, 0)));
      } else if (d.caso === 'titula') {
        const B = D.bureta, m = D.matraz, P2 = D.pizarra;
        // Agitador magnético bajo el matraz, con su barrita que gira.
        malla(new T.BoxGeometry(1.15, 0.16, 0.95), mat(OBJ.placa), m[0], 0.08, m[2]);
        malla(new T.CylinderGeometry(0.42, 0.42, 0.012, seg), mat(OBJ.plato), m[0], 0.166, m[2]);
        malla(new T.CylinderGeometry(0.05, 0.05, 0.03, 10), mat(OBJ.oscuro), m[0] + 0.42, 0.1, m[2] + 0.48).rotation.x = PI / 2;
        U.liqs = [matraz(m[0], m[1], m[2])];
        U.barra = malla(new T.CylinderGeometry(0.03, 0.03, 0.26, 8), mat(OBJ.barra), m[0], m[1] + 0.035, m[2]);
        U.barra.rotation.z = PI / 2;
        // Soporte universal detrás de la bureta: base, varilla, nuez y pinza.
        const zr = B.z - 0.62;
        malla(new T.BoxGeometry(0.6, 0.06, 0.42), mat(OBJ.oscuro), B.x - 0.55, 0.03, zr);
        malla(new T.CylinderGeometry(0.03, 0.03, 3.7, 10), mat(OBJ.acero), B.x, 1.85, zr);
        malla(new T.BoxGeometry(0.12, 0.12, 0.12), mat(OBJ.oscuro), B.x, 2.6, zr);
        const brazo = malla(new T.CylinderGeometry(0.022, 0.022, 0.62, 8), mat(OBJ.acero), B.x, 2.6, (zr + B.z) / 2);
        brazo.rotation.x = PI / 2;
        malla(new T.TorusGeometry(B.r + 0.03, 0.02, 6, 16), mat(OBJ.oscuro), B.x, 2.6, B.z).rotation.x = PI / 2;
        // Bureta: tubo, NaOH dentro, llave y punta; marcas cada 5 mL.
        malla(new T.CylinderGeometry(B.r, B.r, B.y1 - B.y0, 16, 1, true), vid({ opacity: 0.35 }), B.x, (B.y0 + B.y1) / 2, B.z);
        U.bureta = malla(new T.CylinderGeometry(B.r - 0.012, B.r - 0.012, 1, 14), mat(OBJ.bureta, { transparent: true, opacity: 0.75, depthWrite: false }), B.x, B.y0, B.z);
        malla(new T.CylinderGeometry(0.05, 0.05, 0.16, 10), mat(OBJ.llave), B.x, B.y0 - 0.12, B.z).rotation.x = PI / 2;
        malla(new T.BoxGeometry(0.3, 0.035, 0.05), mat(OBJ.oscuro), B.x, B.y0 - 0.12, B.z + 0.1);
        malla(new T.CylinderGeometry(0.012, 0.035, 0.24, 8), vid({ opacity: 0.6 }), B.x, B.y0 - 0.3, B.z);
        const tic = [];
        for (let k = 0; k <= 10; k++) { const y = B.y1 - (B.y1 - B.y0) * k / 10, l = k % 2 ? 0.04 : 0.08; tic.push(B.x - B.r * 0.2, y, B.z + B.r + 0.004, B.x - B.r * 0.2 + l, y, B.z + B.r + 0.004); }
        const gt = new T.BufferGeometry(); gt.setAttribute('position', new T.Float32BufferAttribute(tic, 3));
        piv.add(new T.LineSegments(gt, new T.LineBasicMaterial({ color: osc ? OBJ.tintaO : OBJ.tinta }))); U.mallas++;
        U.gotas = new T.InstancedMesh(new T.SphereGeometry(0.03, 8, 6), mat(OBJ.bureta), 3); piv.add(U.gotas); U.mallas++;
        // Pizarra de la pared con los ejes (pH de 0 a 14, V de 0 a 50 mL), la guía del 7 y la curva que se dibuja.
        malla(new T.BoxGeometry(P2.x1 - P2.x0 + 0.12, P2.y1 - P2.y0 + 0.12, 0.04), mat(OBJ.marco), (P2.x0 + P2.x1) / 2, (P2.y0 + P2.y1) / 2, P2.z);
        malla(new T.PlaneGeometry(P2.x1 - P2.x0, P2.y1 - P2.y0), mat(osc ? OBJ.pizarraO : OBJ.pizarra), (P2.x0 + P2.x1) / 2, (P2.y0 + P2.y1) / 2, P2.z + 0.025);
        const ejes = [], gx = v => P2.x0 + 0.2 + (P2.x1 - P2.x0 - 0.35) * v / 50, gy = p => P2.y0 + 0.18 + (P2.y1 - P2.y0 - 0.32) * p / 14, zc = P2.z + 0.03;
        ejes.push(gx(0), gy(0), zc, gx(50), gy(0), zc, gx(0), gy(0), zc, gx(0), gy(14), zc);
        for (const v of [10, 20, 30, 40, 50]) ejes.push(gx(v), gy(0), zc, gx(v), gy(0) - 0.04, zc);
        for (const p of [7, 14]) ejes.push(gx(0), gy(p), zc, gx(0) - 0.04, gy(p), zc);
        const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(ejes, 3));
        piv.add(new T.LineSegments(ge, new T.LineBasicMaterial({ color: osc ? OBJ.ejeO : OBJ.tinta }))); U.mallas++;
        const guia = [gx(0), gy(7), zc, gx(50), gy(7), zc, gx(25), gy(0), zc, gx(25), gy(14), zc], gg = new T.BufferGeometry();
        gg.setAttribute('position', new T.Float32BufferAttribute(guia, 3));
        const lg = new T.LineSegments(gg, new T.LineDashedMaterial({ color: osc ? OBJ.guiaO : OBJ.guiaC, dashSize: 0.05, gapSize: 0.04 })); lg.computeLineDistances(); piv.add(lg); U.mallas++;
        // La curva como tubo fino (una línea de 1 px casi no se ve en el celular): 101 cilindros cortos instanciados.
        U.tramos = new T.InstancedMesh(new T.CylinderGeometry(0.016, 0.016, 1, 6, 1, true), mat(carmin), 101); U.tramos.count = 0; piv.add(U.tramos); U.mallas++;
        U.punto = malla(new T.SphereGeometry(0.055, 12, 8), mat(carmin), 0, 0, zc);
        U.gx = gx; U.gy = gy; U.zc = zc;
        U.rot.ejepH = etq(V(gx(0) + 0.02, gy(14) + 0.14, zc), { color: 'c-h' });
        U.rot.ejeV = etq(V(gx(50) - 0.05, gy(0) - 0.2, zc), { color: 'c-i' });
        U.rot.V = etq(V(B.x - 0.55, B.y1 - 0.15, B.z), { color: 'c-i' });
        U.rot.pH = [etq(V(m[0] - 0.9, m[1] + 0.4, m[2]), { color: 'c-h' })];
      } else if (d.caso === 'diluye') {
        const v = D.vaso;
        U.liqs = [vasoGrande(v[0], v[2], OBJ.agua)];
        // Pizeta: frasco blando con tapa y su tubo curvo; el chorro sale mientras se agrega agua.
        const piz = new T.Group(); piz.position.set(1.2, 0, -0.05); piz.rotation.z = 0.35; piv.add(piz);
        malla(new T.CylinderGeometry(0.2, 0.23, 0.62, seg), mat(OBJ.pizeta, { transparent: true, opacity: 0.9 }), 0, 0.32, 0, piz);
        malla(new T.CylinderGeometry(0.2, 0.2, 0.3, seg), mat(OBJ.agua, { transparent: true, opacity: 0.75 }), 0, 0.17, 0, piz);
        malla(new T.CylinderGeometry(0.09, 0.11, 0.12, 14), mat(OBJ.tapaPizeta), 0, 0.69, 0, piz);
        const curva = new T.QuadraticBezierCurve3(V(0, 0.72, 0), V(0, 1.75, 0), V(-0.5, 1.75, 0));
        malla(new T.TubeGeometry(curva, 14, 0.026, 6), mat(OBJ.tubo), 0, 0, 0, piz);
        U.boquilla = V(-0.5, 1.75, 0).applyAxisAngle(V(0, 0, 1), 0.35).add(V(1.2, 0, -0.05));
        U.chorro = malla(new T.CylinderGeometry(0.022, 0.016, 1, 8), mat(OBJ.chorro, { transparent: true, opacity: 0.85 }), 0, 0, 0);
        U.plumas = [pluma()];
        U.rot.pH = [etq(V(0, 0, 0), { color: 'c-h' })];
        U.rot.V = etq(V(v[0] - VASO_G.r - 0.32, 0.6, v[2]), { color: 'c-i' });
      } else {
        const v = D.vaso;
        U.liqs = [vasoGrande(v[0], v[2], OBJ.jugo)];
        U.tableta = malla(new T.CylinderGeometry(0.17, 0.17, 0.07, 18), mat(OBJ.tableta), v[0] - 0.05, 0.04, v[2] + 0.12);
        U.nube = malla(new T.SphereGeometry(1, 16, 10), mat(OBJ.blanco, { transparent: true, opacity: 0.3, depthWrite: false }), v[0] - 0.05, 0.12, v[2] + 0.12);
        // El blíster con dos tabletas y un hueco vacío, sobre la mesada.
        const b = malla(new T.BoxGeometry(0.95, 0.02, 0.42), mat(OBJ.blister), 1.3, 0.01, 0.55); b.rotation.y = -0.35;
        const dom = new T.InstancedMesh(new T.SphereGeometry(0.13, 12, 6, 0, 2 * PI, 0, PI / 2), mat(OBJ.domo, { transparent: true, opacity: 0.85 }), 3), m4 = new T.Matrix4();
        [-0.28, 0, 0.28].forEach((dx, i) => { m4.makeRotationY(-0.35); m4.setPosition(1.3 + dx * Math.cos(0.35), 0.02, 0.55 + dx * Math.sin(0.35)); dom.setMatrixAt(i, m4); });
        piv.add(dom); U.mallas++;
        const tab = new T.InstancedMesh(new T.CylinderGeometry(0.1, 0.1, 0.05, 14), mat(OBJ.tableta), 2);
        [0, 0.28].forEach((dx, i) => { m4.makeRotationY(-0.35); m4.setPosition(1.3 + dx * Math.cos(0.35), 0.05, 0.55 + dx * Math.sin(0.35)); tab.setMatrixAt(i, m4); });
        piv.add(tab); U.mallas++;
        U.plumas = [pluma()];
        U.rot.pH = [etq(V(0, 0, 0), { color: 'c-h' })];
      }
      // Las mallas instanciadas cambian de lugar y de número: sin recorte por la cámara (su esfera se calcularía una vez).
      piv.traverse(o => { if (o.isInstancedMesh || o.isLine) o.frustumCulled = false; });
      SPEC.mover(T, grupo, d, e, h);
      return { aria: alt(d) };
    },
    mover(T, grupo, d, e, h) {
      const piv = grupo.children.find(o => o.userData && o.userData.pivote);
      if (!piv || piv.userData.caso !== d.caso) return false;
      const U = piv.userData, D = DISP[d.caso], V = (x, y, z) => new T.Vector3(x, y, z), R = d.rotulos || {};
      const mov = (el, q, txt) => { if (el) h.moverEtiqueta(el, q.clone().setY(q.y - D.centro).setX(q.x - (D.dx || 0)), txt); };
      const m4 = new T.Matrix4(), q0 = new T.Quaternion();
      // Partículas de cada lupa.
      for (let j = 0; j < U.lupas.length; j++) {
        const L = U.lupas[j], n = {};
        for (const k in L.inst) n[k] = 0;
        for (const a of atomos(d, j)) {
          const m = L.inst[a.el];
          if (!m || n[a.el] >= m.instanceMatrix.count) return false;
          m4.compose(V(...a.p), q0, V(a.r, a.r, a.r)); m.setMatrixAt(n[a.el]++, m4);
        }
        for (const k in L.inst) { L.inst[k].count = n[k]; L.inst[k].instanceMatrix.needsUpdate = true; }
        // Cono de la vista: cuatro líneas del punto mirado a los bordes de la lupa.
        const p = V(...mira(d, j)), pos = L.cono.geometry.attributes.position;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], i) => { pos.setXYZ(2 * i, p.x, p.y, p.z); pos.setXYZ(2 * i + 1, L.c.x + a * L.r * 0.97, L.c.y + b * L.r * 0.97, L.c.z); });
        pos.needsUpdate = true; L.cono.geometry.computeBoundingSphere();
        mov(U.rot.lupa[j], V(L.c.x, D.lupas[j].rotulo === 'abajo' ? L.c.y - L.r - 0.3 : L.c.y + L.r + 0.26, L.c.z), lista(R.lupa)[j] || '');
      }
      if (U.rot.escala) mov(U.rot.escala, V(U.lupas[0].c.x, U.lupas[0].c.y + U.lupas[0].r + 0.74, U.lupas[0].c.z), R.escala || '');
      // Medidores de pH.
      const meds = d.caso === 'fuerza' ? medidoresFuerza() : d.caso === 'titula' ? [] : [medidor(d)];
      meds.forEach((m, i) => {
        const g = U.plumas[i]; g.position.set(m.p[0], m.p[1] - 0.05, m.p[2]); g.rotation.z = m.inc;   // la punta, en el líquido
        const top = V(m.p[0] - Math.sin(m.inc) * 1.2, m.p[1] + Math.cos(m.inc) * 1.2 + 0.1, m.p[2] + 0.1);
        mov(U.rot.pH[i], top, lista(R.pH)[i] || '');
      });
      if (d.caso === 'casa') {
        // El nombre va delante del canto de la mesa (z = 1,5): dentro de la losa, la base lo daba por tapado y lo atenuaba (22 dic 2026).
        mov(U.rot.nombre[0], V(CASA_X(d.e.i), -0.12, 1.5), lista(R.nombre)[0] || '');
        U.rot.nombre[0].style.visibility = d.e.viaje === null ? '' : 'hidden';
      }
      if (d.caso === 'fuerza') D.matraces.forEach((x, i) => mov(U.rot.nombre[i], V(x, -0.16, 1.5), lista(R.nombre)[i] || ''));
      if (d.caso === 'titula') {
        const B = D.bureta, md = d.e.medidas, m = D.matraz, alto = nivelMatraz(md.Vt);
        tronco(U.liqs[0], MATRAZ.R - 0.025, radioMatraz(alto) - 0.025, alto);
        const col = new T.Color(OBJ.agua).lerp(new T.Color(OBJ.rosado), d.e.indicador);
        U.liqs[0].material.color.copy(col); U.liqs[0].material.opacity = 0.72 + 0.15 * d.e.indicador;
        const hb = (B.y1 - B.y0) * (1 - md.V / 50) + 0.04; U.bureta.scale.y = hb; U.bureta.position.y = B.y0 - 0.04 + hb / 2;
        const gs = gotas(d); gs.forEach((y, k) => { m4.makeTranslation(B.x, y === null ? -50 : y, B.z); U.gotas.setMatrixAt(k, m4); }); U.gotas.instanceMatrix.needsUpdate = true;
        U.barra.rotation.y = d.t * 2 * PI * 1.5;
        // La curva hasta el volumen de ahora, como tubo de tramos; y el punto actual.
        const pts = d.e.curva.map(([v, p]) => V(U.gx(v), U.gy(p), U.zc)), up = V(0, 1, 0), dir = new T.Vector3(), qq = new T.Quaternion();
        let n = 0;
        for (let k = 1; k < pts.length && n < 101; k++) {
          dir.subVectors(pts[k], pts[k - 1]); const l = dir.length(); if (l < 1e-6) continue;
          qq.setFromUnitVectors(up, dir.clone().normalize());
          m4.compose(pts[k - 1].clone().add(pts[k]).multiplyScalar(0.5), qq, V(1, l, 1)); U.tramos.setMatrixAt(n++, m4);
        }
        U.tramos.count = n; U.tramos.instanceMatrix.needsUpdate = true;
        const ult = pts[pts.length - 1]; U.punto.position.copy(ult);
        mov(U.rot.pH[0], V(m[0] - 0.92, m[1] + 0.4, m[2] + 0.1), lista(R.pH)[0] || '');
        mov(U.rot.ejepH, V(U.gx(0) + 0.05, U.gy(14) + 0.14, U.zc), 'pH');
        mov(U.rot.ejeV, V(U.gx(50) - 0.1, U.gy(0) - 0.2, U.zc), 'V (mL)');
        mov(U.rot.V, V(B.x - 0.55, B.y1 - 0.15, B.z), R.V || '');   // junto a la escala de la bureta, a la izquierda
        // Al virar la fenolftaleína (pasa de incolora a rosada), el matraz late una vez.
        const vira = d.e.indicador > 0;
        if (U.vira !== undefined && vira && !U.vira) { const A = Kit.ambiente3d; if (A && A.pulso) A.pulso(U.liqs[0]); }
        U.vira = vira;
      }
      if (d.caso === 'diluye') {
        const md = d.e.medidas, v = D.vaso, alto = nivelVaso(md.V);
        nivel(U.liqs[0], 0.01, alto);
        const sale = md.V < 100 - 1e-9 && d.t > 0;
        U.chorro.visible = sale;
        if (sale) { const b = U.boquilla, fin = V(b.x - 0.05, alto + 0.01, b.z), l = b.y - fin.y; U.chorro.scale.y = Math.max(0.01, l); U.chorro.position.set((b.x + fin.x) / 2, (b.y + fin.y) / 2, b.z); U.chorro.rotation.z = Math.atan2(b.x - fin.x, l); }
        mov(U.rot.V, V(v[0] - VASO_G.r - 0.36, alto, v[2] + 0.3), R.V || '');
      }
      if (d.caso === 'estomago') {
        const f = d.e.medidas.fraccion, s = Math.cbrt(Math.max(0, 1 - f));
        nivel(U.liqs[0], 0.01, nivelVaso(100));
        U.tableta.visible = s > 0.02; U.tableta.scale.set(s, s, s);
        const nb = 0.15 + 0.45 * Math.sqrt(f); U.nube.visible = f > 0 && f < 1.2; U.nube.scale.set(nb, nb * 0.7, nb); U.nube.material.opacity = 0.32 * (1 - 0.6 * f);
      }
      return true;
    },
  };
  // Los números de mallas y de triángulos los cuenta la prueba armando la escena con three.js de verdad.
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'quim-ph-3d', dibujar, alt, montar, atomos, gotas, medidor, nivelMatraz, nivelVaso, volCono, MATRAZ_ML, DISP, OBJ, LIQ, GLIFO, forma: SPEC.forma, SPEC, colorAtomo };
});
