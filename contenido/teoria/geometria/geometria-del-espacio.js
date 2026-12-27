/*
 * Teoría de «Rectas y planos en el espacio» (geometria.geometria-del-espacio). Molde: docs/teoria.md. Propuesta:
 * docs/etapa16/propuesta-geometria.md (etapa 16, 10 dic 2026; criterio delegado). Fuentes: Euclides, Elementos XI
 * (definiciones 3 a 6 y proposiciones 4, 20 y 21); Monge, Géométrie descriptive (1799).
 * Compañera: Neri (nutria). Pieza: geo-figura en 3D (proyección ortogonal). Los objetos (mástil, viga, poste de luz,
 * laptop, puente, caja) son dibujos de prueba hechos con esa pieza: Gerson decide cuáles se reemplazan.
 *
 * Ficha de tarea
 *   Promesa: encontrar, en una figura del espacio, el triángulo rectángulo que mide lo que se pide (una distancia o un
 *     ángulo), sin medir el dibujo, que en perspectiva deforma largos y ángulos.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: usa que una perpendicular al plano forma 90° con toda recta del plano por su pie; mide un
 *     segmento con su proyección y su altura; halla la distancia de un punto a una recta del plano con las tres
 *     perpendiculares; mide un diedro en su ángulo plano; halla el ángulo y la distancia entre dos rectas cruzadas;
 *     decide si tres caras forman un triedro.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿cuál de todos estos ángulos y segmentos es el que se pide?».
 *
 * Notación (propuesta §5): P un punto fuera del plano; O el pie de la perpendicular desde P; A, B, C puntos del plano;
 * m, n y c rectas del plano; ℓ una recta del plano a la que se mide una distancia; X un punto que recorre ℓ; B′ la
 * proyección de B; H el pie sobre la otra cara de un diedro; r y s dos rectas cruzadas; θ el ángulo de una recta con un
 * plano; α la medida de un diedro; φ el ángulo entre dos rectas cruzadas; d una distancia; a la arista de un cubo; x lo
 * que se busca; k la parte de un triángulo notable. Los segmentos se nombran por sus extremos (PA, OA).
 * Sin senos ni cosenos: el curso todavía no los usa; los ángulos de 30°, 37°, 45°, 53° y 60° se trabajan con los
 * triángulos rectángulos notables (Congruencia).
 * Fidelidad 3D: los ángulos rectos se dibujan como cuadraditos en el espacio (se ven como rombos en la proyección) y los
 * ángulos como arcos en su propio plano; la pieza no usa la marca de ángulo plana, que mediría el dibujo.
 * Colores (un color por papel en toda la unidad; propuesta §6): naranja (c-o) el segmento o la recta inclinada que se
 * estudia (la oblicua: el cable, la viga, PB, OP); turquesa (c-i) la perpendicular (al plano, a la otra cara o común);
 * carmín (c-h) los ángulos (θ, α, φ y las caras de un triedro); violeta (c-f) solo lo pedido, en el texto del resuelto y
 * en la respuesta; en las figuras lo pedido va con «?». Lo que está en el plano (proyecciones, rectas del piso) va en
 * tinta. Sin verde. La prueba de la unidad lo comprueba.
 * Códigos: GE-ESP1 a GE-ESP12, hipótesis (docs/investigacion/geometria-ideas-erroneas.md, sección de la etapa 16) y GE19.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G) {
  'use strict';
  const U = G.util;
  const f = (n, d = 2) => Kit.formatear(n, d);
  const casi = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dH = t => ({ v: 'c-h', t }), dF = t => ({ v: 'c-f', t });
  const sup2 = x => ({ sup: [x, '2'] });
  // Entre dos igualdades, «y» o una flecha (un «·» se leía como un producto). RL parte la regla en renglones.
  const Y = '   y   ', FL = '   →   ';
  const RL = '   ·   ';
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === RL ? x : x.replace(/(?<! ) (?! )/g, ' ')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  const SEP = ';   ';   // separa dos relaciones en una lectura
  const GF = 'geo-figura';
  const fig = (datos, estado = {}) => ({ pieza: GF, datos, estado });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // «k√n»: 5√3, √2, 2,5√2; n = 1 da el número solo. rz da el texto y vz el valor.
  const rz = (k, n = 1) => (n === 1 ? f(k) : `${casi(k, 1) ? '' : f(k)}√${n}`);
  const vz = (k, n = 1) => k * Math.sqrt(n);
  // Una medida con raíz y su unidad, como opción: { valor, texto }.
  const med = (k, n, u) => ({ valor: vz(k, n), texto: `${rz(k, n)} ${u}` });
  // Las opciones: la correcta y los errores que dan un valor distinto; siempre 4 si se puede. Un distractor a menos del
  // 2 % de la correcta no mide un error, confunde. Cada entrada: { valor, texto } (o un número y fmt).
  function ops(correcta, distractores, n = 4) {
    const vistos = new Set([correcta.texto]);
    const out = [{ id: 'c', texto: correcta.texto, correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor) || d.valor <= 0) continue;
      if (Math.abs(d.valor - correcta.valor) < 0.02 * Math.abs(correcta.valor)) continue;
      if (vistos.has(d.texto)) continue;
      vistos.add(d.texto);
      out.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, n);
  }
  // Un distractor: el valor que da el error (con su texto), su código y su explicación.
  const dis = (id, m, error, siFuera) => Object.assign({ id, error, siFuera }, m);
  const num = (x, u) => ({ valor: x, texto: `${f(x)} ${u}` });
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción (lección 8): firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  // Ternas pitagóricas (cateto, cateto, hipotenusa) de los ejercicios.
  const TERNAS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [20, 21, 29], [10, 24, 26]];

  // ---------- Datos (contrato, punto 13): una línea por dato; herramientas, no el paso hecho ----------
  const D_PIT = 'Teorema de Pitágoras: en un triángulo rectángulo, hipotenusa² = cateto² + cateto².';
  const D_PERP = 'Una recta perpendicular a un plano forma 90° con toda recta del plano que pasa por su pie.';
  const D_30 = 'Triángulo rectángulo de 30° y 60°: sus lados miden k, k√3 y 2k (k frente a 30°).';
  const D_45 = 'Triángulo rectángulo de 45° y 45°: sus catetos miden k y su hipotenusa, k√2.';
  const D_37 = 'Triángulo rectángulo de 37° y 53°: sus lados miden 3k, 4k y 5k (3k frente a 37°).';
  const D_PROY = 'La proyección de un punto sobre un plano es el pie de la perpendicular que baja desde él.';
  const D_ANG = 'El ángulo de una recta con un plano es el que forma con su proyección sobre ese plano.';
  const D_3P = 'Tres perpendiculares: si PA ⊥ plano y AB ⊥ ℓ, con ℓ en el plano y B en ℓ, entonces PB ⊥ ℓ.';
  const D_DREC = 'La distancia de un punto a una recta se mide por la perpendicular.';
  const D_DIE = 'Un diedro se mide con su ángulo plano: dos rayos perpendiculares a la arista, uno en cada cara, desde un mismo punto.';
  const D_DCARA = 'La distancia de un punto a un plano se mide por la perpendicular al plano.';
  const D_CRUZ_A = 'Ángulo entre dos rectas cruzadas: el que forma una de ellas con una paralela a la otra que la corta.';
  const D_CRUZ_D = 'Distancia entre dos rectas cruzadas: el largo del segmento perpendicular a las dos.';
  const D_DIAG = 'Diagonal de un cuadrado de lado a: a√2. Sus diagonales se cortan en su punto medio y forman 90°.';
  const D_EQUI = 'En un triángulo equilátero, cada ángulo mide 60°.';
  const D_TRI1 = 'En un triedro, cada cara es menor que la suma de las otras dos.';
  const D_TRI2 = 'En un triedro, las tres caras suman menos de 360°.';
  const D_ALTH = 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.';
  const D_CIRC = 'El punto a igual distancia de los tres vértices de un triángulo rectángulo es el punto medio de su hipotenusa.';
  const dato30 = th => (th === 45 ? D_45 : th === 37 || th === 53 ? D_37 : D_30);
  // Los catetos de un triángulo notable de hipotenusa L: [frente al ángulo th, junto al ángulo th], como [k, raíz].
  // 30°: L/2 y (L/2)√3 · 60°: al revés · 45°: (L/2)√2 los dos · 37°: 3L/5 y 4L/5 · 53°: al revés.
  const CAT = {
    30: L => [[L / 2, 1], [L / 2, 3]], 60: L => [[L / 2, 3], [L / 2, 1]], 45: L => [[L / 2, 2], [L / 2, 2]],
    37: L => [[3 * L / 5, 1], [4 * L / 5, 1]], 53: L => [[4 * L / 5, 1], [3 * L / 5, 1]],
  };

  // ---------- Vectores 3D (y hacia arriba, z hacia quien mira) ----------
  const sum = (...vs) => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]]);
  const por = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
  const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const lar = v => Math.hypot(v[0], v[1], v[2]);
  const uni = v => por(v, 1 / lar(v));
  const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1], z: p[2] }, o);
  // Cuadradito de ángulo recto en el espacio, en el vértice V entre las direcciones u y w.
  const escuadra = (V, u, w, s = 0.32, o = {}) => Object.assign({ puntos: [V, sum(V, por(uni(u), s)), sum(V, por(uni(u), s), por(uni(w), s)), sum(V, por(uni(w), s))], sinBorde: false, opacidad: 0.05 }, o);
  // Arco del ángulo entre u y v, dibujado en su propio plano, y el punto donde va su rótulo.
  const arco3 = (V, u, v, r, n = 18, aire = 0.42) => {
    const a = uni(u), b = uni(v), c = Math.max(-1, Math.min(1, pto(a, b))), t = Math.acos(c), w = uni(res(b, por(a, c)));
    const p = k => sum(V, por(a, r * Math.cos(t * k)), por(w, r * Math.sin(t * k)));
    return { puntos: Array.from({ length: n + 1 }, (_, k) => p(k / n)), rotulo: sum(V, por(a, (r + aire) * Math.cos(t / 2)), por(w, (r + aire) * Math.sin(t / 2))) };
  };
  const angEntre = (u, v) => U.grados(Math.acos(Math.max(-1, Math.min(1, pto(uni(u), uni(v))))));
  const TD = { giro: -32, alza: 24 };
  // Gesto directo (docs/teoria.md §4b): para un punto que se mueve en un plano del espacio (O + u·e1 + w·e2), enPlano
  // invierte la proyección y da (u, w). El lector ajusta cada valor al paso y al rango de su control.
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const enPlano = (datos, O, e1, e2, p) => {
    const g = G.geometria(datos), a = g.S(O), b = g.S(sum(O, e1)), c = g.S(sum(O, e2));
    const m = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]], x = p.x - a[0], y = p.y - a[1], det = m[0] * m[3] - m[2] * m[1];
    return [(x * m[3] - m[2] * y) / det, (m[0] * y - x * m[1]) / det];
  };
  const plano = (x = 3.6, z0 = -2.6, z1 = 2.6, o = {}) => Object.assign({ puntos: [[-x, 0, z0], [x, 0, z0], [x, 0, z1], [-x, 0, z1]], opacidad: 0.07, sinBorde: false }, o);
  const palabra = (p, texto, o = {}) => Object.assign({ x: p[0], y: p[1], z: p[2], texto }, o);

  // ---------- Rótulos que no pisan nada (lecciones 10 de las etapas 10 y 11) ----------
  // acomodar(F) coloca la letra de cada punto y la medida de cada segmento (su `texto`) donde no pisa un trazo, otro
  // rótulo ni el borde del lienzo: prueba varios sitios, en orden, y se queda con el primero libre. Es pura: los mismos
  // datos dan los mismos sitios. Las medidas pasan a `rotulos`; las letras conservan su punto y cambian de `lado`.
  const TZ = Kit.trazo, ANCHO = 320;
  const cajaTxt = (cx, base, texto, peso, aire = 2) => { const w = TZ.ancho(String(texto), 16, peso || 700) / 2 + aire; return [cx - w, base - 10 - aire, cx + w, base + 1 + aire]; };
  const pisa = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  function acomodar(F) {
    const g = G.geometria(F), S = g.S, tr = F.tresD, gi = U.rad(tr ? tr.giro || 0 : 0), al = U.rad(tr ? tr.alza || 0 : 0);
    const der = tr ? [Math.cos(gi), 0, Math.sin(gi)] : [1, 0, 0], arr = tr ? [Math.sin(gi) * Math.sin(al), Math.cos(al), -Math.cos(gi) * Math.sin(al)] : [0, 1, 0];
    const mundo = id => { if (Array.isArray(id)) return [id[0], id[1], id[2] || 0]; const q = F.puntos.find(z => z.id === id); return [q.x, q.y, q.z || 0]; };
    // Trazos de la figura, muestreados cada 3 px.
    const muestras = [];
    const linea = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k <= n; k++) muestras.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); };
    const poli = (ps, cerrada) => { for (let k = 0; k + 1 < ps.length; k++) linea(ps[k], ps[k + 1]); if (cerrada && ps.length > 2) linea(ps[ps.length - 1], ps[0]); };
    for (const l of F.segmentos || []) poli([S(l.de), S(l.a)]);
    for (const r of F.regiones || []) if (r.sinBorde === false || r.discontinua) poli(r.puntos.map(S), true);
    for (const so of F.solidos || []) for (const c of so.caras) poli(c.map(S), true);
    for (const c of F.curvas || []) poli(c.puntos.map(S), c.cerrada);
    const cajas = [];
    for (const r of F.rotulos || []) { const q = S([r.x, r.y, r.z || 0]); cajas.push(cajaTxt(q[0], q[1] + 5, r.texto)); }
    const libre = (c, propias) => c[0] >= 3 && c[2] <= ANCHO - 3 && c[1] >= 3 && c[3] <= g.alto - 3 && !cajas.some(o => pisa(c, o))
      && !muestras.some((m, k) => !(propias && propias(k)) && m[0] > c[0] && m[0] < c[2] && m[1] > c[1] && m[1] < c[3]);
    // Letras de los puntos: alrededor del punto, empezando por el lado pedido.
    for (const q of F.puntos) {
      if (!q.rotulo) continue;
      const [x, y] = S(q.id), dl = 15 + (+q.lejos || 0), pref = q.lado === undefined ? U.grados(Math.atan2(-(y - g.centro[1]), x - g.centro[0])) : q.lado;
      let elegido = null;
      busca: for (const mas of [0, 5]) for (const dd of [0, 30, -30, 60, -60, 95, -95, 135, -135, 180]) {
        const ld = pref + dd, c = cajaTxt(x + Math.cos(U.rad(ld)) * (dl + mas), y - Math.sin(U.rad(ld)) * (dl + mas) + 5, q.rotulo, 600, 1);
        if (libre(c)) { elegido = [ld, c, mas]; break busca; }
      }
      if (!elegido) { elegido = [pref, cajaTxt(x + Math.cos(U.rad(pref)) * dl, y - Math.sin(U.rad(pref)) * dl + 5, q.rotulo, 600)]; F.apretado = (F.apretado || 0) + 1; (F.apretadoEn = F.apretadoEn || []).push(q.rotulo); }
      q.lado = elegido[0]; if (elegido[2]) q.lejos = (+q.lejos || 0) + elegido[2]; cajas.push(elegido[1]);
    }
    // Medidas de los segmentos: a un lado del tramo, cerca de su centro.
    const rot = F.rotulos = (F.rotulos || []).slice();
    for (const l of F.segmentos || []) {
      if (!l.texto) continue;
      const A = mundo(l.de), B = mundo(l.a), a = S(l.de), b = S(l.a), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if ((mx - g.centro[0]) * nx + (my - g.centro[1]) * ny < 0) { nx = -nx; ny = -ny; }
      if (l.lado === -1) { nx = -nx; ny = -ny; }
      let elegido = null;
      busca: for (const dist of [15, 20, 26, 33, 41]) for (const sg of [1, -1]) for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.12, 0.88]) {
        const px = a[0] + (b[0] - a[0]) * t + sg * nx * dist, py = a[1] + (b[1] - a[1]) * t + sg * ny * dist, c = cajaTxt(px, py + 5, l.texto);
        if (libre(c)) { elegido = [t, sg * dist, c]; break busca; }
      }
      if (!elegido) { elegido = [0.5, 15, cajaTxt(mx + nx * 15, my + ny * 15 + 5, l.texto)]; F.apretado = (F.apretado || 0) + 1; (F.apretadoEn = F.apretadoEn || []).push(l.texto); }
      const [t, d, c] = elegido, dx = d * nx / g.s, dy = -d * ny / g.s;
      const W = sum(sum(A, por(res(B, A), t)), por(der, dx), por(arr, dy));
      rot.push({ x: W[0], y: W[1], z: W[2], texto: l.texto, color: l.color, desde: l.desde, hasta: l.hasta });
      cajas.push(c); l.texto = undefined;
    }
    return F;
  }

  // ---------- Figuras (geo-figura en 3D). Lo que no se dice en el texto no lleva rótulo; lo pedido va con «?» ----------
  const VISTA = { x: [-3.5, 3.5], y: [-2.1, 3.5] };
  const letra = (o, id, def) => (o[id] === undefined ? def : o[id]);
  // Un punto P sobre el plano con su pie O (un mástil, un poste) y puntos del piso (estacas) con sus cables.
  //   o.pts: [{ id, pos: [x, z], rot, lado, OA, PA, cable: false, piso: false, esc: true, ladoOA, ladoPA, desde }]
  //   o.entre: [[idA, idB, texto, { … }]] tramos del piso; o.PO: texto del poste; o.palabras: [[punto, texto, { … }]]
  function poste(o = {}) {
    const hd = o.hd || 3, O = [0, 0, 0], P = [0, hd, 0], pts = o.pts || [], pos = q => [q.pos[0], 0, q.pos[1]];
    const lO = letra(o, 'O', 'O'), lP = letra(o, 'P', 'P');
    const puntos = [pt('O', O, lO ? { rotulo: lO, lado: o.ladoO === undefined ? 250 : o.ladoO } : {}), pt('P', P, lP ? { rotulo: lP, lado: o.ladoP === undefined ? 90 : o.ladoP } : {})];
    const segmentos = [{ de: 'O', a: 'P', color: 'i', grosor: 'variable', texto: o.PO, lado: o.ladoPO }], regiones = [plano(o.px || 3.3, o.z0 || -1.7, o.z1 || 2.5)];
    for (const q of pts) {
      const rot = q.rot === undefined ? q.id : q.rot;
      puntos.push(pt(q.id, pos(q), Object.assign(rot ? { rotulo: rot, lado: q.lado === undefined ? -60 : q.lado } : {}, q.desde ? { desde: q.desde } : {})));
      if (q.piso !== false) segmentos.push({ de: 'O', a: q.id, grosor: 'contorno', texto: q.OA, lado: q.ladoOA, desde: q.desde, discontinua: q.punteado });
      if (q.cable !== false) segmentos.push({ de: 'P', a: q.id, color: 'o', grosor: 'variable', texto: q.PA, lado: q.ladoPA, desde: q.desdeCable === undefined ? q.desde : q.desdeCable });
      if (q.esc) regiones.push(escuadra(O, [0, 1, 0], pos(q), 0.34, { desde: q.desdeEsc === undefined ? q.desde : q.desdeEsc }));
    }
    for (const [a, b, texto, x] of o.entre || []) segmentos.push(Object.assign({ de: a, a: b, grosor: 'contorno', texto }, x || {}));
    const F = { alt: o.alt, alto: o.alto || 230, tresD: o.tresD || TD, vista: o.vista || VISTA, puntos, regiones: regiones.concat(o.regiones || []), segmentos: segmentos.concat(o.segmentos || []) };
    const rot = (o.palabras || []).map(([p, t, x]) => palabra(p, t, x)).concat(o.rotulos || []);
    if (rot.length) F.rotulos = rot;
    if (o.curvas) F.curvas = o.curvas;
    return acomodar(F);
  }
  // Idea 1 (juego): la varilla L sale de O; en el piso, las rectas m y n. fi: inclinación hacia m. o.c: la recta c.
  function varilla(fi, o = {}) {
    const k = o.pasos || {}, T = [3 * Math.sin(U.rad(fi)), 3 * Math.cos(U.rad(fi)), 0], O = [0, 0, 0], C = uni([1, 0, 1]);
    const conM = fi === 0 ? null : arco3(O, [1, 0, 0], T, 0.9);
    const F = {
      alt: o.alt || `Una varilla clavada en el punto O del piso, inclinada ${fi}° hacia la recta m: forma ${90 - fi}° con m y 90° con n.`,
      alto: 230, tresD: TD, vista: { x: [-3.6, 3.6], y: [-2.2, 3.5] },
      puntos: [pt('O', O, { rotulo: 'O', lado: 225 }), pt('T', T, { rotulo: 'L', color: 'o', lado: 30 }), pt('m0', [-3.2, 0, 0], { sinPunto: true }), pt('m1', [3.2, 0, 0], { sinPunto: true, rotulo: 'm', lado: 0 }),
        pt('n0', [0, 0, -2.4], { sinPunto: true }), pt('n1', [0, 0, 2.4], { sinPunto: true, rotulo: 'n', lado: 250 })],
      regiones: [plano(), ...(o.sinEsc ? [] : [escuadra(O, T, [0, 0, 1], 0.5, { desde: k.n || 0 })]), ...(fi === 0 && !o.sinEsc ? [escuadra(O, T, [1, 0, 0], 0.5, { desde: k.m || 0 })] : [])],
      segmentos: [{ de: 'm0', a: 'm1', grosor: 'contorno' }, { de: 'n0', a: 'n1', grosor: 'contorno' }, { de: 'O', a: 'T', color: 'o', grosor: 'variable' }],
      curvas: conM ? [{ puntos: conM.puntos, color: 'h', desde: k.m || 0 }] : [],
      rotulos: conM ? [palabra(conM.rotulo, `${90 - fi}°`, { color: 'h', desde: k.m || 0 })] : [],
    };
    if (o.c) {
      F.puntos.push(pt('c0', por(C, -2.9), { sinPunto: true, desde: k.c || 0 }), pt('c1', por(C, 2.9), { sinPunto: true, rotulo: 'c', lado: -80, desde: k.c || 0 }));
      F.segmentos.push({ de: 'c0', a: 'c1', grosor: 'contorno', discontinua: true, desde: k.c || 0 });
      if (o.c === '?') { const q = arco3(O, T, C, 1.7, 18, 0.36); F.curvas.push({ puntos: q.puntos, color: 'h' }); F.rotulos.push(palabra(q.rotulo, '?')); }
      else F.regiones.push(escuadra(O, T, C, 0.5, { desde: k.cEsc === undefined ? (k.c || 0) : k.cEsc }));
    }
    return acomodar(F);
  }
  // Idea 2: el segmento AB (la viga) apoyado en A, su proyección AB′ en el plano y la altura BB′. th: ángulo real.
  //   o.AB, o.ABp, o.BB: textos; o.ang: texto del ángulo (null: sin arco); o.L: largo dibujado; o.giro: cámara.
  const DIR = uni([1, 0, 0.35]), A2 = [-2.6, 0, -0.4];
  const puntaB = (th, L = 4.4) => sum(A2, por(DIR, L * Math.cos(U.rad(th))), [0, L * Math.sin(U.rad(th)), 0]);
  function proy(th, o = {}) {
    const k = o.pasos || {}, L = o.L || 4.4, A = A2, c = Math.cos(U.rad(th));
    const B = puntaB(th, L), Bp = sum(A, por(DIR, L * c)), ang = o.ang === undefined ? `${th}°` : o.ang;
    const ar = th > 0 && th < 90 && ang !== null ? arco3(A, DIR, res(B, A), Math.min(1.25, 0.6 * L)) : null;
    const F = {
      alt: o.alt || `Un segmento AB que forma ${th}° con el plano, su proyección AB′ sobre el plano y la altura BB′.`,
      alto: o.alto || 230, tresD: { giro: o.giro === undefined ? -30 : o.giro, alza: 24 }, vista: o.vista || (o.fija ? { x: [-3.7, 3.7], y: [-2.1, 4.6] } : { x: [-3.4, 3.4], y: [-1.9, Math.max(1.9, L * Math.sin(U.rad(th)) * 0.92 + 0.9)] }),
      puntos: [pt('A', A, { rotulo: letra(o, 'lA', 'A'), lado: 200 }), pt('B', B, { rotulo: letra(o, 'lB', 'B'), lado: 60 }), pt('Bp', Bp, { rotulo: letra(o, 'lBp', 'B′'), lado: -30, desde: k.p || 0, sinPunto: th === 0 })],
      regiones: [plano(), ...(th > 0 && th < 90 ? [escuadra(Bp, [0, 1, 0], res(A, Bp), 0.3, { desde: k.p || 0 })] : [])],
      segmentos: [{ de: 'A', a: 'B', color: 'o', grosor: 'variable', texto: o.AB }, ...(th > 0 ? [{ de: 'B', a: 'Bp', color: 'i', grosor: 'variable', discontinua: true, texto: o.BB, desde: k.p || 0 }] : []),
        ...(th < 90 ? [{ de: 'A', a: 'Bp', grosor: 'contorno', texto: o.ABp, lado: 1, desde: k.p || 0 }] : [])],
      curvas: ar ? [{ puntos: ar.puntos, color: 'h', desde: k.a || 0 }] : [],
      rotulos: (ar ? [palabra(ar.rotulo, ang, { color: 'h', desde: k.a || 0 })] : []).concat((o.palabras || []).map(([p, t, x]) => palabra(p, t, x))),
    };
    if (th === 0) F.puntos[2].rotulo = undefined;
    return acomodar(F);
  }
  // Idea 3: P sobre el plano con su pie A; en el plano, la recta ℓ; B, el pie de la perpendicular desde A a ℓ; X, un
  // punto que recorre ℓ. h, d: medidas dibujadas; o.t: posición de X sobre ℓ (null: sin X).
  const E3 = 0.7, XL = 2, Z3 = 0.3;
  function tres(h, d, o = {}) {
    const k = o.pasos || {}, A = [XL - d * E3, 0, Z3], B = [XL, 0, Z3], P = [XL - d * E3, h * E3, Z3], conB = o.B !== false;
    const F = {
      alt: o.alt || 'Un punto P con su pie A en el plano y una recta ℓ del plano; B es el pie de la perpendicular desde A a ℓ.',
      alto: 230, tresD: TD, vista: o.vista || { x: [-3.8, 3.8], y: [-2.2, 3.4] },
      puntos: [pt('P', P, { rotulo: letra(o, 'lP', 'P'), lado: 120 }), pt('A', A, { rotulo: letra(o, 'lA', 'A'), lado: 220 }),
        pt('l0', [XL, 0, -2.4], { sinPunto: true, rotulo: letra(o, 'lL', 'ℓ'), lado: 60 }), pt('l1', [XL, 0, 2.4], { sinPunto: true })],
      regiones: [plano(3.6, -2.4, 2.4), escuadra(A, [0, 1, 0], [1, 0, 0], 0.32)],
      segmentos: [{ de: 'l0', a: 'l1', grosor: 'contorno' }, { de: 'P', a: 'A', color: 'i', grosor: 'variable', texto: o.PA, lado: -1 }],
      curvas: [], rotulos: (o.palabras || []).map(([p, t, x]) => palabra(p, t, x)),
    };
    if (conB) {
      F.puntos.push(pt('B', B, { rotulo: letra(o, 'lB', 'B'), lado: -60, desde: k.b || 0 }));
      F.regiones.push(escuadra(B, [-1, 0, 0], [0, 0, 1], 0.32, { desde: k.b || 0 }));
      F.segmentos.push({ de: 'A', a: 'B', grosor: 'contorno', texto: o.AB, lado: -1, desde: k.b || 0 });
      if (o.PB !== null) { F.segmentos.push({ de: 'P', a: 'B', color: 'o', grosor: 'variable', texto: o.PB, desde: k.p || 0 }); if (o.escP !== false) F.regiones.push(escuadra(B, res(P, B), [0, 0, -1], 0.32, { desde: k.e === undefined ? (k.p || 0) : k.e })); }
    }
    if (o.t !== undefined && o.t !== null) {
      const X = [XL, 0, Z3 + o.t * E3];
      F.puntos.push(pt('X', X, { rotulo: 'X', lado: -50, color: 'o' }));
      F.segmentos.push({ de: 'P', a: 'X', color: 'o', grosor: 'variable' }, { de: 'A', a: 'X', grosor: 'fino', discontinua: true });
      if (o.t === 0) F.regiones.push(escuadra(X, res(P, X), [0, 0, -1], 0.32), escuadra(X, [-1, 0, 0], [0, 0, 1], 0.32));
    }
    return acomodar(F);
  }
  // Idea 4: un diedro de α grados. La cara fija es el piso (el teclado); la otra gira sobre la arista (la bisagra). P está
  // en la cara que gira; H es su pie en la otra. o.s: sesgo de los dos trazos respecto de la perpendicular a la arista.
  function diedro(al, o = {}) {
    const k = o.pasos || {}, c = Math.cos(U.rad(al)), sn = Math.sin(U.rad(al)), u2 = [c, sn, 0], O = [0, 0, o.zO === undefined ? 0.6 : o.zO], rP = o.r || 2.6;
    const s = o.s || 0, cs = Math.cos(U.rad(s)), ss = Math.sin(U.rad(s));
    const t1 = [cs, 0, -ss], t2 = sum(por(u2, cs), [0, 0, -ss]), P = sum(O, por(t2, rP)), Q = sum(O, por(t1, rP)), H = [P[0], 0, P[2]];
    const ar = arco3(O, t1, t2, 0.85), cara = (u, w) => [[0, 0, -1.8], [0, 0, 1.8], sum([0, 0, 1.8], por(u, w)), sum([0, 0, -1.8], por(u, w))];
    const ang = o.ang === undefined ? `${al}°` : o.ang, conH = o.H !== false && s === 0;
    const F = {
      alt: o.alt || `Un diedro de ${al}°: dos caras que comparten su arista; el punto P está en una cara y H es su pie en la otra.`,
      alto: o.alto || 230, tresD: { giro: -28, alza: 25 }, vista: o.vista || { x: [-2.2, 3.9], y: [-1.5, 3.1] },
      puntos: [pt('O', O, { rotulo: letra(o, 'lO', 'O'), lado: 200 }), pt('P', P, { rotulo: letra(o, 'lP', 'P'), lado: 120 }), pt('Q', Q, { sinPunto: true }),
        pt('e0', [0, 0, -1.8], { sinPunto: true }), pt('e1', [0, 0, 1.8], { sinPunto: true })],
      regiones: [{ puntos: cara([1, 0, 0], 3.4), opacidad: 0.08, sinBorde: false }, { puntos: cara(u2, 3.4), opacidad: 0.13, sinBorde: false },
        ...(al > 90 && conH ? [{ puntos: cara([-1, 0, 0], 2.8), opacidad: 0.03, discontinua: true }] : [])],
      segmentos: [{ de: 'e0', a: 'e1', grosor: 'contorno' }, { de: 'O', a: 'Q', grosor: 'contorno', desde: k.a || 0, texto: o.OQ },
        { de: 'O', a: 'P', color: 'o', grosor: 'variable', texto: o.OP, lado: o.ladoOP }],
      curvas: ang === null ? [] : [{ puntos: ar.puntos, color: 'h', desde: k.a || 0 }],
      rotulos: (ang === null ? [] : [palabra(ar.rotulo, ang, { color: 'h', desde: k.a || 0 })]).concat((o.palabras || []).map(([p, t, x]) => palabra(p, t, x))),
    };
    if (o.esc !== false && s === 0) F.regiones.push(escuadra(O, t1, [0, 0, 1], 0.3, { desde: k.a || 0 }), escuadra(O, t2, [0, 0, 1], 0.3, { desde: k.a || 0 }));
    if (conH) {
      F.puntos.push(pt('H', H, { rotulo: letra(o, 'lH', 'H'), lado: -60, desde: k.h || 0 }));
      if (al !== 90) F.regiones.push(escuadra(H, [0, 1, 0], [c >= 0 ? -1 : 1, 0, 0], 0.26, { desde: k.h || 0 }));
      F.segmentos.push({ de: 'P', a: 'H', color: 'i', grosor: 'variable', discontinua: true, texto: o.PH, lado: 1, desde: k.h || 0 });
      if (o.OH) F.segmentos.push({ de: 'O', a: 'H', grosor: 'contorno', texto: o.OH, lado: -1, desde: k.h || 0 });
    }
    return acomodar(F);
  }
  // Ideas 5 y 6: una caja (un cubo si no se da o.dim). Base ABCD, con A adelante a la izquierda; encima, EFGH (E sobre A).
  //   o.segs: [[de, a, { … }]]; o.pts: [{ id, pos, rotulo, lado, color }]; o.escs: regiones; o.sin: letras que no se ven.
  const CARAS = [['A', 'B', 'F', 'E'], ['C', 'D', 'H', 'G'], ['B', 'C', 'G', 'F'], ['D', 'A', 'E', 'H'], ['E', 'F', 'G', 'H'], ['D', 'C', 'B', 'A']];
  const LADO = { A: 225, B: -45, C: -20, D: 200, E: 150, F: 30, G: 20, H: 150 };
  const vert = (dim = [1, 1, 1]) => { const [x, y, z] = dim; return { A: [-x, -y, z], B: [x, -y, z], C: [x, -y, -z], D: [-x, -y, -z], E: [-x, y, z], F: [x, y, z], G: [x, y, -z], H: [-x, y, -z] }; };
  function caja(o = {}) {
    const V = vert(o.dim), sin = o.sin || [], X = id => (V[id] || (o.pts || []).find(q => q.id === id).pos);
    const F = {
      alt: o.alt, alto: o.alto || 230, tresD: o.tresD || TD, vista: o.vista || { x: [-2.3, 2.3], y: [-2.0, 2.1] },
      puntos: Object.keys(V).map(id => pt(id, V[id], sin === true || sin.includes(id) ? { sinPunto: true } : { sinPunto: true, rotulo: id, lado: LADO[id] }))
        .concat((o.pts || []).map(q => pt(q.id, q.pos, { rotulo: q.rotulo, lado: q.lado, color: q.color, desde: q.desde, lejos: q.lejos }))),
      solidos: [{ caras: CARAS }],
      regiones: (o.escs || []).map(([v, a, b, x]) => escuadra(X(v), res(X(a), X(v)), res(X(b), X(v)), 0.24, x || {})).concat(o.regiones || []),
      segmentos: (o.segs || []).map(([de, a, x]) => Object.assign({ de, a, grosor: 'variable' }, x || {})),
    };
    if (o.curvas) F.curvas = o.curvas;
    if (o.rotulos) F.rotulos = o.rotulos;
    return acomodar(F);
  }
  // Idea 5 (juego): la pista r en el piso y el puente s a la altura h, girado φ respecto de la pista (visto desde
  // arriba). La sombra del puente en el piso (su proyección) va punteada: con ella se lee el ángulo.
  function puente(phi, h, o = {}) {
    const k = o.pasos || {}, e = 0.55, hd = h * e, u = [Math.cos(U.rad(phi)), 0, -Math.sin(U.rad(phi))], Lr = 3.1, Ls = 2.3, M = [0, 0, 0], N = [0, hd, 0];
    const ar = phi > 0 ? arco3(M, [1, 0, 0], u, 0.9, 18, 0.5) : null, ang = o.ang === undefined ? `${phi}°` : o.ang;
    const F = {
      alt: o.alt || `Una pista recta r en el piso y un puente recto s a ${f(h)} m de altura, girado ${phi}° respecto de la pista.`,
      alto: 230, tresD: TD, vista: { x: [-3.7, 3.7], y: [-2.2, 3.6] },
      puntos: [pt('r0', [-Lr, 0, 0], { sinPunto: true }), pt('r1', [Lr, 0, 0], { sinPunto: true, rotulo: 'r', lado: -70 }),
        pt('s0', sum(N, por(u, -Ls)), { sinPunto: true }), pt('s1', sum(N, por(u, Ls)), { sinPunto: true, rotulo: 's', lado: 70 }),
        pt('q0', por(u, -Ls), { sinPunto: true }), pt('q1', por(u, Ls), { sinPunto: true })],
      regiones: [plano(3.6, -2.6, 2.6)],
      segmentos: [{ de: 'r0', a: 'r1', grosor: 'contorno' }, { de: 's0', a: 's1', color: 'o', grosor: 'variable' }],
      curvas: [], rotulos: (o.palabras || []).map(([p, t, x]) => palabra(p, t, x)),
    };
    if (h > 0) {
      F.puntos.push(pt('M', M, { rotulo: letra(o, 'lM', 'M'), lado: 230, desde: k.d || 0 }), pt('N', N, { rotulo: letra(o, 'lN', 'N'), lado: 130, desde: k.d || 0 }));
      F.segmentos.push({ de: 'M', a: 'N', color: 'i', grosor: 'variable', texto: o.MN, lado: 1, desde: k.d || 0 });
      if (phi > 0) F.segmentos.push({ de: 'q0', a: 'q1', grosor: 'fino', discontinua: true, desde: k.s || 0 });
      F.regiones.push(escuadra(M, [0, 1, 0], [-1, 0, 0], 0.3, { desde: k.d || 0 }), escuadra(N, [0, -1, 0], u, 0.3, { desde: k.d || 0 }));
    }
    if (ar && ang !== null) { F.curvas.push({ puntos: ar.puntos, color: 'h', desde: k.s || 0 }); F.rotulos.push(palabra(ar.rotulo, ang, { color: 'h', desde: k.s || 0 })); }
    return acomodar(F);
  }
  // Idea 6: el desarrollo de un triedro: tres caras (sectores) alrededor del vértice O, abiertas sobre la mesa.
  //   ts: los textos de las tres caras («?» para la que se pide).
  function cierra(a, b, c) { const m = Math.max(a, b, c); return a + b + c < 360 && m < a + b + c - m; }
  function triDes(a, b, c, o = {}) {
    const R = 2.6, O = [0, 0], cortes = [0, a, a + b, a + b + c], ts = o.ts || [`${a}°`, `${b}°`, `${c}°`], op = [0.07, 0.15, 0.24];
    return acomodar({
      alt: o.alt || `Las tres caras de un rincón, de ${a}°, ${b}° y ${c}°, abiertas sobre la mesa alrededor del vértice O: suman ${a + b + c}°.`,
      alto: o.alto || 230, vista: { x: [-3.2, 3.2], y: [-3.2, 3.2] },
      puntos: [pt('O', O, a + b + c <= 330 ? { rotulo: 'O', lado: 90 + (a + b + c) / 2 } : {}), pt('E0', U.polar(O, R, -90), { sinPunto: true }), pt('E1', U.polar(O, R, -90 + a), { sinPunto: true }),
        pt('E2', U.polar(O, R, -90 + a + b), { sinPunto: true }), pt('E3', U.polar(O, R, -90 + a + b + c), { sinPunto: true })],
      regiones: [0, 1, 2].map(i => ({ puntos: [O, ...U.arco(O, R, -90 + cortes[i], -90 + cortes[i + 1], 24)], opacidad: op[i], sinBorde: false })),
      segmentos: [{ de: 'O', a: 'E0', color: 'o', grosor: 'variable' }, { de: 'O', a: 'E3', color: 'o', grosor: 'variable' }],
      // Una cara angosta (menos de 35°) no tiene sitio adentro: su medida va afuera del arco.
      rotulos: [0, 1, 2].map(i => { const m = U.polar(O, R * (cortes[i + 1] - cortes[i] < 35 ? 1.2 : 0.62), -90 + (cortes[i] + cortes[i + 1]) / 2); return { x: m[0], y: m[1], texto: ts[i], color: 'h' }; }),
    });
  }

  // Ayudas para escribir ejemplos: un paso del resuelto y una raíz.
  const p = (texto, ecuacion) => (ecuacion ? { texto, ecuacion: junto(ecuacion) } : { texto });
  const rq = x => ({ raiz: x });
  const D_CRIT = 'Una recta es perpendicular a un plano si forma 90° con dos rectas del plano que se cortan en su pie.';

  // ---------- Idea 1: recta perpendicular a un plano ----------
  // Cambia: la inclinación de la varilla · Permanece: las rectas m y n del piso · Progresa: el ángulo con m ·
  // Se reserva: la tercera recta c (Predice) · Debe verse: a 90° de una sola recta, la varilla puede estar inclinada.
  // Un mástil con una estaca A: los textos son las medidas del poste, del piso y del cable.
  const mastil = (PO, OA, PA, o = {}) => poste(Object.assign({ PO, pts: [Object.assign({ id: 'A', pos: [2.5, 0.9], OA, PA, esc: true, lado: -50 }, o.A || {})] }, o));
  const dosEstacas = (PO, a, b, o = {}) => poste(Object.assign({ PO, pts: [Object.assign({ id: 'A', pos: [2.6, 0.5], lado: -50, esc: true }, a), Object.assign({ id: 'B', pos: [-2.2, 1.5], lado: 215 }, b)] }, o));
  const LEE1_FIG = poste({ O: null, P: 'mástil', pts: [{ id: 'A', pos: [2.3, 0.9], rot: null, PA: 'cable' }, { id: 'B', pos: [-1.7, 1.6], rot: null }, { id: 'C', pos: [-1.9, -1.2], rot: null }], palabras: [[[2.3, -0.75, 0.9], 'estaca']],
    alt: 'El mástil de un patio, bien parado sobre el piso, con tres cables que bajan de su punta a tres estacas.' });
  const REGLA1_FIG = poste({ PO: undefined, pts: [{ id: 'A', pos: [2.5, 0.9], esc: true, lado: -50 }],
    alt: 'Una recta PO perpendicular a un plano y un punto A del plano: el triángulo POA tiene su ángulo recto en O.' });

  // Ejemplos de la idea 1. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): 8-6-10, 5-12-13, 8-15-17, 12-5-13 y 12-9-15, 9-12-15,
  // 24-7-25, 6-8-10 y 6-4,5-7,5, 12-16-20 y 12-5-13; el cuadrado de lado 6√2 (diagonal 12), 9-40-41, el circuncentro del
  // 6-8-10 (radio 5), el equilátero de lado 6√3 (circunradio 6) y el rectángulo 6 × 8 (media diagonal 5).
  const EJ1 = [
    { nivel: 1, titulo: 'El cable del mástil',
      enunciado: 'El mástil de un patio es perpendicular al piso y mide 8 m. Un cable va de su punta a una estaca del piso, a 6 m del pie. ¿Cuánto mide el cable?',
      datos: [D_PERP, D_PIT],
      figura: fig(mastil('8 m', '6 m', '?', { alt: 'Un mástil de 8 m, perpendicular al piso; una estaca a 6 m de su pie y el cable, que lleva «?».' })),
      solucion: [p('El mástil forma 90° con la recta que va de su pie a la estaca. Mástil, piso y cable arman un triángulo rectángulo, y el cable es la hipotenusa.', ['cable = ', rq('8² + 6²'), ' = ', rq('100'), ' = ', dF('10 m')])],
      respuesta: ['El cable mide ', dF('10 m')] },
    { nivel: 1, titulo: 'La altura de la antena',
      enunciado: 'Un cable de 13 m une la punta de una antena vertical con un punto del techo plano donde está parada, a 5 m de su pie. ¿Cuánto mide la antena?',
      datos: [D_PERP, D_PIT],
      figura: fig(mastil('?', '5 m', '13 m', { alt: 'Una antena perpendicular al techo; un cable de 13 m llega a un punto a 5 m de su pie. La antena lleva «?».' })),
      solucion: [p('La antena forma 90° con el techo: es un cateto, y el cable es la hipotenusa. Al cuadrado del cable se le resta el del otro cateto.', ['antena = ', rq('13² − 5²'), ' = ', rq('144'), ' = ', dF('12 m')])],
      respuesta: ['La antena mide ', dF('12 m')] },
    { nivel: 1, titulo: '¿Basta una recta?',
      enunciado: 'Un tubo sale de una losa plana. Se comprueba que forma 90° con una recta pintada en la losa que pasa por su pie. ¿Se puede asegurar que el tubo es perpendicular a la losa?',
      datos: [D_CRIT],
      solucion: [p('Con una sola recta no se puede asegurar: el tubo puede estar inclinado hacia un costado y seguir a 90° de esa recta. Falta comprobar otra recta de la losa que corte a la primera en el pie.')],
      respuesta: [dF('No'), ': falta comprobar otra recta que corte a la primera'] },
    { nivel: 1, titulo: 'Una recta cualquiera del piso',
      enunciado: 'Un poste es perpendicular al patio. En el patio se pinta una recta cualquiera que pasa por el pie del poste. ¿Qué ángulo forma el poste con esa recta?',
      datos: [D_PERP],
      solucion: [p('Ser perpendicular al plano quiere decir justo eso: el poste forma un ángulo recto con todas las rectas del patio que pasan por su pie, sin importar hacia dónde apunten.')],
      respuesta: ['Forma ', dF('90°')] },
    { nivel: 1, titulo: 'Del cable al piso',
      enunciado: 'Un cable de 17 m baja de la punta de un poste vertical de 15 m hasta una estaca del piso. ¿A qué distancia del pie del poste está la estaca?',
      datos: [D_PERP, D_PIT],
      figura: fig(mastil('15 m', '?', '17 m', { alt: 'Un poste de 15 m y un cable de 17 m hasta una estaca; la distancia del pie a la estaca lleva «?».' })),
      solucion: [p('El tramo del piso entre el pie y la estaca es el otro cateto del triángulo rectángulo que forman el poste y el cable.', [rq('17² − 15²'), ' = ', rq('64'), ' = ', dF('8 m')])],
      respuesta: ['Está a ', dF('8 m'), ' del pie'] },

    { nivel: 2, titulo: 'Dos cables distintos',
      enunciado: 'De la punta de un poste vertical de 12 m bajan dos cables: uno a una estaca a 5 m del pie y otro a una estaca a 9 m del pie. ¿Cuánto miden los dos cables juntos?',
      datos: [D_PERP, D_PIT],
      figura: fig(dosEstacas('12 m', { OA: '5 m' }, { OA: '9 m' }, { alt: 'Un poste de 12 m con dos cables: a una estaca A, a 5 m del pie, y a una estaca B, a 9 m del pie.' })),
      solucion: [p('El poste forma 90° con cada recta del piso que sale de su pie: hay dos triángulos rectángulos, uno por cable.', [rq('12² + 5²'), ' = ', rq('169'), ' = 13 m']),
        p('El segundo cable, con el mismo poste y su propia distancia:', [rq('12² + 9²'), ' = ', rq('225'), ' = 15 m']),
        p('Los dos juntos:', ['13 + 15 = ', dF('28 m')])],
      respuesta: ['Miden ', dF('28 m'), ' entre los dos'] },
    { nivel: 2, titulo: 'Entre dos estacas',
      enunciado: 'Un mástil vertical de 10 m tiene dos estacas en el piso: A, a 9 m del pie, y B, a 12 m. Las rectas del pie a cada estaca forman 90°. ¿Qué distancia hay entre A y B?',
      datos: [D_PERP, D_PIT],
      figura: fig(poste({ PO: '10 m', pts: [{ id: 'A', pos: [3, 0], OA: '9 m', cable: false, lado: -50 }, { id: 'B', pos: [0, 2.4], OA: '12 m', cable: false, lado: 215 }], entre: [['A', 'B', '?', { discontinua: true }]],
        regiones: [escuadra([0, 0, 0], [1, 0, 0], [0, 0, 1], 0.34)], alt: 'Un mástil de 10 m y dos estacas en el piso: A a 9 m del pie y B a 12 m, en direcciones que forman 90°. El tramo AB lleva «?».' })),
      solucion: [p('A, B y el pie están los tres en el piso, y el ángulo recto está en el pie. La altura del mástil no entra en esta cuenta.', ['AB = ', rq('9² + 12²'), ' = ', rq('225'), ' = ', dF('15 m')])],
      respuesta: ['AB = ', dF('15 m')] },
    { nivel: 2, titulo: 'Estacas a igual distancia',
      enunciado: 'De la punta de un poste vertical de 24 m bajan tres cables de 25 m hasta tres estacas del piso. ¿A qué distancia del pie está cada estaca, y sobre qué figura quedan las tres?',
      datos: [D_PERP, D_PIT],
      solucion: [p('Cada cable forma con el poste un triángulo rectángulo. Como los tres cables miden lo mismo, las tres distancias al pie también:', [rq('25² − 24²'), ' = ', rq('49'), ' = ', dF('7 m')]),
        p('Tres puntos del piso a 7 m de un mismo punto están sobre una circunferencia de 7 m de radio con centro en el pie.')],
      respuesta: ['A ', dF('7 m'), ': sobre una circunferencia con centro en el pie'] },
    { nivel: 2, titulo: 'El cable más largo',
      enunciado: 'Un poste vertical de 6 m tiene dos cables: uno a una estaca a 8 m del pie y otro a una estaca a 4,5 m del pie. ¿Cuánto más largo es el primer cable?',
      datos: [D_PERP, D_PIT],
      solucion: [p('El primer cable:', [rq('6² + 8²'), ' = ', rq('100'), ' = 10 m']),
        p('El segundo cable:', [rq('6² + 4,5²'), ' = ', rq('56,25'), ' = 7,5 m']),
        p('La diferencia:', ['10 − 7,5 = ', dF('2,5 m')])],
      respuesta: ['Es ', dF('2,5 m'), ' más largo'] },
    { nivel: 2, titulo: 'De un cable al otro',
      enunciado: 'Desde la punta de un mástil vertical, un cable de 20 m llega a una estaca a 16 m del pie. Otro cable llega a una estaca a 5 m del pie. ¿Cuánto mide el segundo cable?',
      datos: [D_PERP, D_PIT],
      figura: fig(dosEstacas('?', { OA: '16 m', PA: '20 m' }, { OA: '5 m', PA: '?' }, { alt: 'Un mástil con dos cables: uno de 20 m a una estaca a 16 m del pie y otro, con «?», a una estaca a 5 m del pie.' })),
      solucion: [p('Primero la altura del mástil, con el primer cable:', [rq('20² − 16²'), ' = ', rq('144'), ' = 12 m']),
        p('Con esa altura y la segunda estaca sale el otro cable:', [rq('12² + 5²'), ' = ', rq('169'), ' = ', dF('13 m')])],
      respuesta: ['El segundo cable mide ', dF('13 m')] },

    { nivel: 3, titulo: 'Sobre el centro de un cuadrado',
      enunciado: 'ABCD es un cuadrado de 6√2 cm de lado y O es su centro. El segmento PO es perpendicular al plano del cuadrado y mide 8 cm. ¿Cuánto mide PA?',
      alternativas: ['10 cm', '14 cm', '2√34 cm', '4√13 cm', '2√7 cm'],
      datos: [D_PERP, D_PIT, D_DIAG],
      solucion: [p('La diagonal del cuadrado mide su lado por √2, y O está en su punto medio:', ['AC = 6√2 · √2 = 12 cm', FL, 'OA = 6 cm']),
        p('PO forma 90° con OA, que está en el plano y pasa por O:', ['PA = ', rq('8² + 6²'), ' = ', rq('100'), ' = ', dF('10 cm')]),
        p('14 cm suma los catetos; 2√34 cm usa el lado como OA; 4√13 cm usa la diagonal entera; 2√7 cm resta los cuadrados en vez de sumarlos.')],
      respuesta: ['PA = ', dF('10 cm')] },
    { nivel: 3, titulo: 'Cables iguales desde el techo',
      enunciado: 'Una varilla cuelga perpendicular de un techo plano. De su extremo bajo salen dos cables de 41 cm hasta dos ganchos del techo, alineados con el pie de la varilla y separados 80 cm. ¿Cuánto mide la varilla?',
      alternativas: ['1 cm', '9 cm', '39 cm', '40 cm', '≈ 57,3 cm'],
      datos: [D_PERP, D_PIT],
      solucion: [p('Los dos cables son iguales y salen del mismo punto: sus ganchos quedan a la misma distancia del pie. Como están alineados con él, el pie es el punto medio:', ['80 ÷ 2 = 40 cm']),
        p('La varilla es un cateto y el cable, la hipotenusa:', [rq('41² − 40²'), ' = ', rq('81'), ' = ', dF('9 cm')]),
        p('1 cm resta 41 − 40 sin elevar al cuadrado; 39 cm resta 80 − 41; 40 cm es la distancia del pie a un gancho; 57,3 cm suma los cuadrados.')],
      respuesta: ['La varilla mide ', dF('9 cm')] },
    { nivel: 3, titulo: 'A igual distancia de tres vértices',
      enunciado: 'Un punto P está a 13 cm de cada vértice de un triángulo rectángulo de catetos 6 cm y 8 cm. ¿A qué distancia está P del plano del triángulo?',
      alternativas: ['5 cm', '8 cm', '12 cm', '≈ 8,31 cm', '≈ 11,53 cm'],
      datos: [D_PERP, D_PIT, D_CIRC],
      solucion: [p('Las tres distancias iguales dicen que el pie de P está a la misma distancia de los tres vértices: es el punto medio de la hipotenusa.', [rq('6² + 8²'), ' = 10 cm', FL, '10 ÷ 2 = 5 cm']),
        p('La distancia de P al plano es el otro cateto:', [rq('13² − 5²'), ' = ', rq('144'), ' = ', dF('12 cm')]),
        p('5 cm es la distancia del pie a un vértice; 8 cm resta 13 − 5; 8,31 cm usa la hipotenusa entera; 11,53 cm usa el cateto de 6 cm como si fuera la distancia del pie a un vértice.')],
      respuesta: ['P está a ', dF('12 cm'), ' del plano'] },
    { nivel: 3, titulo: 'Sobre un triángulo equilátero',
      enunciado: 'El centro O de un triángulo equilátero ABC está a 6 cm de cada vértice. El segmento PO es perpendicular al plano del triángulo y PA mide 10 cm. ¿Cuánto mide PO?',
      alternativas: ['4 cm', '6 cm', '16 cm', '8 cm', '≈ 11,66 cm'],
      datos: [D_PERP, D_PIT],
      solucion: [p('PO forma 90° con OA, porque OA está en el plano y pasa por el pie O. En el triángulo rectángulo POA, la hipotenusa es PA:', ['PO = ', rq('10² − 6²'), ' = ', rq('64'), ' = ', dF('8 cm')]),
        p('4 cm resta 10 − 6 sin elevar al cuadrado; 6 cm repite OA; 16 cm suma 10 + 6; 11,66 cm suma los cuadrados, como si PA fuera un cateto.')],
      respuesta: ['PO = ', dF('8 cm')] },
    { nivel: 3, titulo: 'Sobre el centro de un rectángulo',
      enunciado: 'ABCD es un rectángulo con AB = 6 cm y BC = 8 cm, y O es el punto donde se cortan sus diagonales. PO es perpendicular al plano del rectángulo y PA = 13 cm. ¿Cuánto mide PO?',
      alternativas: ['8 cm', '≈ 8,31 cm', '≈ 10,25 cm', '≈ 11,53 cm', '12 cm'],
      datos: [D_PERP, D_PIT, 'Las diagonales de un rectángulo son iguales y se cortan en su punto medio.'],
      solucion: [p('La diagonal AC es la hipotenusa de un triángulo de catetos 6 y 8, y O es su punto medio:', ['AC = ', rq('6² + 8²'), ' = 10 cm', FL, 'OA = 5 cm']),
        p('En el triángulo rectángulo POA:', ['PO = ', rq('13² − 5²'), ' = ', rq('144'), ' = ', dF('12 cm')]),
        p('8 cm resta 13 − 5; 8,31 cm usa la diagonal entera; 10,25 cm y 11,53 cm usan un lado del rectángulo en lugar de OA.')],
      respuesta: ['PO = ', dF('12 cm')] },
  ];

  const PRED1 = 'La varilla ya forma 90° con m y con n. En el piso se pinta otra recta, c, que pasa por O y forma 45° con m. ¿Qué ángulo forma la varilla con c?';
  const MUNDO1 = {
    hecho: 'El nivel de burbuja se apoya dos veces',
    parrafos: [
      'Para saber si una mesa, una losa o una lavadora quedó horizontal se usa un nivel de burbuja: una regla con un tubito de líquido y una burbuja de aire. Cuando la regla está horizontal, la burbuja se queda quieta en el centro del tubito.',
      'El nivel revisa una sola recta de la superficie, y una recta horizontal no basta para que toda la superficie lo sea. Por eso se apoya dos veces, en dos direcciones que se cortan: a lo ancho y a lo largo. Si la burbuja queda centrada las dos veces, la vertical es perpendicular a toda la superficie.',
    ],
    pregunta: {
      texto: 'Un albañil apoya el nivel sobre una losa en una sola dirección y la burbuja queda centrada. ¿Qué puede asegurar?',
      opciones: [
        { id: 'c', texto: 'Que esa recta está horizontal; falta probar otra que la cruce', correcta: true },
        { id: 'toda', texto: 'Que toda la losa está horizontal', error: 'GE-ESP1',
          siFuera: 'Es cierto que esa recta de la losa quedó horizontal. Pero la losa puede estar caída hacia un costado, como la varilla que seguía a 90° de n mientras se inclinaba hacia m.' },
        { id: 'inclinada', texto: 'Que la losa está inclinada hacia un costado', error: 'GE-ESP1',
          siFuera: 'Una burbuja centrada no avisa de ninguna inclinación: dice que esa recta está horizontal. De la otra dirección todavía no se sabe nada, ni a favor ni en contra.' },
      ],
      porque: 'Una recta es perpendicular a un plano cuando lo es a dos rectas del plano que se cortan. Con el nivel centrado en dos direcciones que se cortan, la vertical cumple eso con la losa.',
    },
    fuente: 'Uso del nivel de burbuja: los manuales de instalación de lavadoras piden nivelar de lado a lado y de adelante hacia atrás.',
  };

  // «Así se resuelve» de la idea 1: las estacas de tres cables iguales (0) y la distancia de una persona al reflector (1).
  function resuelve1(s) {
    const r = azar(s + 900), [a, b, c] = r.de(TERNAS), al = s % 4 < 2;
    const [h, d] = al ? [a, b] : [b, a];
    if (s % 2 === 0) return {
      enunciado: `De la punta de un mástil vertical de ${h} m bajan tres cables de ${c} m cada uno hasta tres estacas del piso. ¿A qué distancia del pie del mástil está cada estaca?`,
      datos: [D_PERP, D_PIT],
      dibujo: fig(mastil(`${h} m`, '?', `${c} m`, { alt: `Un mástil de ${h} m con un cable de ${c} m hasta una estaca; la distancia del pie a la estaca lleva «?».` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia del pie del mástil a cada estaca: un tramo que está en el piso.' },
        { tipo: 'datos', texto: `El mástil mide ${h} m y es vertical: perpendicular al piso. Cada cable mide ${c} m y va de la punta a una estaca.` },
        { tipo: 'regla', texto: 'El mástil forma 90° con toda recta del piso que pasa por su pie. Con cada estaca arma un triángulo rectángulo: el cable es la hipotenusa.', ecuacion: junto([dO('cable'), '² = ', dI('mástil'), '² + piso²']) },
        { tipo: 'cuentas', texto: 'Al cuadrado del cable se le resta el del mástil, y se saca la raíz:', ecuacion: junto([rq(`${c}² − ${h}²`), ' = ', rq(`${c * c - h * h}`), ' = ', dF(`${d} m`)]) },
        { tipo: 'sentido', texto: `Las tres estacas quedan a ${d} m del pie, porque los tres cables son iguales: están sobre una circunferencia con centro en el pie. Si saliera ${c - h} m, se habrían restado los largos sin elevarlos al cuadrado.` },
      ],
      respuesta: ['Cada estaca está a ', dF(`${d} m`), ' del pie'],
    };
    return {
      enunciado: `Un reflector está en la punta de un poste vertical de ${h} m. Una persona está parada en el piso, a ${d} m del pie del poste. ¿A qué distancia del reflector están sus pies?`,
      datos: [D_PERP, D_PIT],
      dibujo: fig(mastil(`${h} m`, `${d} m`, '?', { alt: `Un poste de ${h} m con un reflector en la punta y un punto del piso a ${d} m del pie; la distancia de ese punto al reflector lleva «?».` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia entre el reflector y los pies de la persona: un tramo recto que va por el aire.' },
        { tipo: 'datos', texto: `El poste mide ${h} m y es perpendicular al piso. La persona está a ${d} m del pie, medidos sobre el piso.` },
        { tipo: 'regla', texto: 'El poste forma 90° con la recta del piso que va de su pie a la persona. Poste, piso y el tramo pedido arman un triángulo rectángulo.', ecuacion: junto([dO('distancia'), '² = ', dI('poste'), '² + piso²']) },
        { tipo: 'cuentas', texto: 'El tramo pedido es la hipotenusa: se suman los cuadrados de los catetos.', ecuacion: junto([rq(`${h}² + ${d}²`), ' = ', rq(`${h * h + d * d}`), ' = ', dF(`${c} m`)]) },
        { tipo: 'sentido', texto: `Sale ${c} m: más que el poste y más que el tramo del piso, como toda hipotenusa, y menos que ir por el pie, que serían ${h + d} m.` },
      ],
      respuesta: ['Están a ', dF(`${c} m`), ' del reflector'],
    };
  }
  // «Ahora tú» de la idea 1. Tipos: el cable (hipotenusa), la altura (cateto), la distancia entre dos estacas (la altura
  // sobra) y el punto a igual distancia de los vértices de un triángulo rectángulo (examen).
  const aprox = (x, u) => ({ valor: x, texto: `${casi(Math.round(x * 100) / 100, x) ? '' : '≈ '}${f(x)} ${u}` });
  function casoCable1(r) {
    const [x, y, c] = r.de(TERNAS), [a, b] = r() < 0.5 ? [x, y] : [y, x];
    return { pregunta: `Un mástil vertical de ${a} m tiene un cable que va de su punta a una estaca del piso, a ${b} m de su pie. ¿Cuánto mide el cable?`,
      datos: [D_PERP, D_PIT],
      opciones: ops(num(c, 'm'), [
        dis('suma', num(a + b, 'm'), 'GE-ESP6', `Armar el triángulo con el mástil y el piso está bien. Pero ${a + b} m es ir por el pie: el cable va derecho y es más corto. Se suman los cuadrados, no los largos.`),
        dis('resta', aprox(Math.sqrt(Math.abs(a * a - b * b)), 'm'), 'GE-ESP6', 'Usar Pitágoras está bien, pero restar los cuadrados da un cateto. El cable es la hipotenusa: se suman.'),
        dis('alto', num(Math.max(a, b), 'm'), 'GE-ESP5', `${Math.max(a, b)} m es uno de los catetos. El cable va inclinado, de la punta a la estaca, y mide más que cualquiera de los dos.`),
      ]),
      solucion: { texto: 'El mástil forma 90° con el piso: el cable es la hipotenusa.', ecuacion: junto([rq(`${a}² + ${b}²`), ' = ', rq(`${c * c}`), ' = ', dF(`${c} m`)]) } };
  }
  function casoAltura1(r) {
    const [x, y, c] = r.de(TERNAS), [a, b] = r() < 0.5 ? [x, y] : [y, x];
    return { pregunta: `Un cable de ${c} m une la punta de una antena vertical con un punto del techo plano donde está parada, a ${b} m de su pie. ¿Cuánto mide la antena?`,
      datos: [D_PERP, D_PIT],
      opciones: ops(num(a, 'm'), [
        dis('resta', num(c - b, 'm'), 'GE-ESP6', `Restar para hallar un cateto está bien, pero se restan los cuadrados, no los largos: ${c} − ${b} no es la altura.`),
        dis('hip', aprox(Math.hypot(c, b), 'm'), 'GE-ESP6', 'Usar Pitágoras está bien, pero el cable ya es la hipotenusa. Para un cateto, a su cuadrado se le resta el del otro cateto.'),
        dis('cable', num(c, 'm'), 'GE-ESP5', `${c} m es el cable, que va inclinado. La antena es un cateto del triángulo y mide menos.`),
      ]),
      solucion: { texto: 'La antena es un cateto; el cable, la hipotenusa.', ecuacion: junto([rq(`${c}² − ${b}²`), ' = ', rq(`${a * a}`), ' = ', dF(`${a} m`)]) } };
  }
  function casoEstacas1(r) {
    const [x, y, z] = r.de(TERNAS), h = r.de([6, 10, 14, 18].filter(q => q !== x && q !== y));
    return { pregunta: `Un poste vertical de ${h} m tiene dos estacas en el piso: A, a ${x} m de su pie, y B, a ${y} m. Las rectas del pie a cada estaca forman 90°. ¿Qué distancia hay entre A y B?`,
      datos: [D_PERP, D_PIT],
      opciones: ops(num(z, 'm'), [
        dis('suma', num(x + y, 'm'), 'GE-ESP6', `Ver que el ángulo recto está en el pie está bien. Pero ${x + y} m es ir de A al pie y del pie a B: el tramo AB va derecho, y se suman los cuadrados.`),
        dis('cableA', aprox(Math.hypot(h, x), 'm'), 'GE-ESP5', `Eso mide el cable de la punta del poste a A. La pregunta es por A y B, que están los dos en el piso: el poste no entra en la cuenta.`),
        dis('cableB', aprox(Math.hypot(h, y), 'm'), 'GE-ESP5', `Eso mide el cable de la punta del poste a B. La pregunta es por A y B, que están los dos en el piso: el poste no entra en la cuenta.`),
        dis('todo', aprox(Math.hypot(h, x, y), 'm'), 'GE-ESP6', 'Sumar cuadrados está bien, pero el del poste sobra: A, B y el pie forman un triángulo que está echado en el piso.'),
      ]),
      solucion: { texto: 'A, B y el pie están en el piso, con el ángulo recto en el pie.', ecuacion: junto(['AB = ', rq(`${x}² + ${y}²`), ' = ', dF(`${z} m`)]) } };
  }
  const IGUALES = [[6, 8, 13, 12], [12, 16, 26, 24], [18, 24, 17, 8], [18, 24, 25, 20], [18, 24, 39, 36], [24, 32, 25, 15], [24, 32, 29, 21], [30, 40, 65, 60], [12, 16, 26, 24], [6, 8, 13, 12]];
  function casoIguales1(r) {
    const [x, y, c, h] = r.de(IGUALES.slice(1, 8)), z = Math.hypot(x, y);
    return { pregunta: `Un punto P está a ${c} cm de cada vértice de un triángulo rectángulo de catetos ${x} cm y ${y} cm. ¿A qué distancia está P del plano del triángulo?`,
      datos: [D_PERP, D_PIT, D_CIRC],
      opciones: ops(num(h, 'cm'), [
        dis('entera', aprox(Math.sqrt(c * c - z * z), 'cm'), 'GE-ESP6', `Hallar la hipotenusa, ${z} cm, está bien. Pero el pie de P está en su punto medio: la distancia del pie a un vértice es la mitad, ${z / 2} cm.`),
        dis('resta', num(c - z / 2, 'cm'), 'GE-ESP6', `Ubicar el pie a ${z / 2} cm de cada vértice está bien. Pero se restan los cuadrados, no los largos.`),
        dis('radio', num(z / 2, 'cm'), 'GE-ESP5', `${z / 2} cm es la distancia del pie de P a cada vértice, medida en el plano. Falta subir hasta P con Pitágoras.`),
        dis('vertice', aprox(Math.sqrt(c * c - x * x), 'cm'), 'GE-ESP6', `Eso usa el cateto de ${x} cm como si el pie de P estuviera en un vértice. El pie está a la misma distancia de los tres vértices: en el punto medio de la hipotenusa.`),
      ]),
      solucion: { texto: `El pie de P es el punto medio de la hipotenusa, a ${z / 2} cm de cada vértice.`, ecuacion: junto([rq(`${c}² − ${z / 2}²`), ' = ', rq(`${h * h}`), ' = ', dF(`${h} cm`)]) } };
  }

  const ideaPerp = {
    id: 'recta-perpendicular',
    titulo: 'Recta perpendicular a un plano',
    pregunta: '¿Cuándo una recta está bien parada sobre un plano?',
    temas: ['Recta perpendicular a un plano'],
    pieza: GF,
    aprendizaje: 'Una recta es perpendicular a un plano si forma 90° con dos rectas suyas que se cortan en su pie; entonces lo hace con todas.',
    actividad: 'Inclinar una varilla clavada en el piso y leer el ángulo que forma con dos rectas.',
    // Lee: el mástil, el plano, el pie y «oblicua». No dice cuántas rectas hacen falta (lo da el juego).
    lee: {
      tarjetas: [
        { titulo: 'El mástil del patio', texto: 'El mástil de la bandera del patio se sostiene con cables que bajan de su punta hasta estacas clavadas en el piso. Los cables lo jalan por igual hacia todos lados para que quede bien parado, sin caerse hacia ninguno.',
          pieza: GF, dibujo: fig(LEE1_FIG) },
        { titulo: 'Recta y plano', texto: 'El piso del patio es un plano: una superficie lisa que sigue sin fin hacia todos lados. Una recta puede estar echada sobre el plano, no tocarlo nunca o atravesarlo en un solo punto: su pie. Si lo atraviesa a 90°, ese punto es el pie de la perpendicular.' },
        { titulo: 'Perpendicular u oblicua', texto: 'Una recta que atraviesa un plano puede hacerlo bien parada o inclinada. A la inclinada se la llama oblicua. El signo ⊥ se lee «es perpendicular a»: dos rectas perpendiculares forman un ángulo de 90°.' },
        { titulo: 'Qué mirar al jugar', texto: 'Una varilla L está clavada en el punto O del piso. Por O pasan dos rectas pintadas en el piso, m y n. Inclina la varilla hacia m: el control dice cuánto se aparta de la vertical, y la lectura, qué ángulo forma con m y con n.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      consigna: 'Una varilla L está clavada en el punto O del piso. Por O pasan dos rectas pintadas en el piso, m y n.',
      mision: { texto: 'Endereza la varilla hasta que forme 90° con m y también con n.', logrado: v => v.fi === 0,
        bien: 'Listo: a 90° de m y de n, la varilla quedó bien parada.' },
      voz: 'Inclina la varilla y mira los dos ángulos.',
      leyenda: [
        { s: { v: 'c-o', t: 'L' }, t: 'la varilla' },
        { s: 'O', t: 'el punto del piso donde está clavada' },
        { s: 'm, n', t: 'dos rectas pintadas en el piso' },
      ],
      controles: [{ id: 'fi', etiqueta: 'inclinación desde la vertical', min: 0, max: 60, paso: 15, inicio: 30, unidad: '°', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: varilla(v.fi), estado: {} }),
      // Se agarra la punta L de la varilla: gira alrededor de O en el plano vertical que contiene a la recta m.
      arrastres: [{ id: 'punta-l', etiqueta: 'punta de la varilla L', color: 'c-o',
        donde: v => enPantalla(varilla(v.fi), [3 * Math.sin(U.rad(v.fi)), 3 * Math.cos(U.rad(v.fi)), 0]),
        mover: (q, v) => { const [u, w] = enPlano(varilla(v.fi), [0, 0, 0], [1, 0, 0], [0, 1, 0], q); return { fi: U.grados(Math.atan2(u, w)) }; } }],
      lectura: v => [junto(`con m: ${90 - v.fi}°`), SEP, junto('con n: 90°'), SEP, v.fi === 0 ? 'bien parada' : 'inclinada'],
      minimo: 3,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Las rectas m, n y c están pintadas en el piso y pasan por O.', 'En el piso, c forma 45° con m y 45° con n.'],
      voz: 'La recta c no estaba en el juego. Piensa en la varilla.',
      opciones: [
        { id: 'c', texto: '90°, igual que con m y con n', correcta: true },
        { id: 'piso', texto: '45°, lo mismo que c con m', error: 'GE-ESP2', siFuera: 'Es cierto que c forma 45° con m, pero ese ángulo está echado en el piso, entre dos rectas pintadas. La varilla no está en el piso: sale hacia arriba.' },
        { id: 'menos', texto: 'Un poco menos de 90°', error: 'GE-ESP1', siFuera: 'Para formar menos de 90° con c, la varilla tendría que inclinarse hacia c. Pero entonces se acercaría a m o a n, y con las dos sigue formando 90°.' },
        { id: 'nose', texto: 'No se puede saber sin medirlo', error: 'GE-ESP1', siFuera: 'Es prudente no confiar en una sola medida. Pero aquí hay dos, con rectas que se cortan: a 90° de m y de n, a la varilla no le queda hacia dónde inclinarse.' },
      ],
      dibujo: fig(varilla(0, { c: '?', sinEsc: true, alt: 'La varilla L clavada en O, con las rectas m y n del piso. Una tercera recta c pasa por O; el ángulo de la varilla con c lleva «?». Sin marcas de ángulo recto: los 90° con m y con n los dice el texto.' })),
      revelar: fig(varilla(0, { c: true, alt: 'La varilla L forma 90° con m, con n y también con la recta c.' })),
      coincide: 'Coincide: la varilla forma 90° con c, como con cualquier recta del piso que pase por O.',
      noCoincide: 'Revisemos: para inclinarse hacia c, la varilla tendría que acercarse a m o a n. Como forma 90° con las dos, también forma 90° con c.',
    },
    mira: {
      haz: ['Pinta la recta c en el piso', 'Marca su ángulo con la varilla', 'Mira el triángulo que se arma'],
      datos: varilla(0, { c: true, pasos: { c: 1, cEsc: 2 }, alt: 'La varilla L forma 90° con m y con n; aparece una tercera recta c por O, y la varilla también forma 90° con ella.' }),
      voz: 'Dos rectas que se cortan fijan la varilla.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La varilla forma 90° con m y con n, dos rectas del piso que se cortan en O.', ecuacion: junto([dO('L'), ' ⊥ m', Y, dO('L'), ' ⊥ n']) },
        { estado: { corte: 1 }, texto: 'Aparece c, otra recta del piso que pasa por O. Para inclinarse hacia c, la varilla tendría que acercarse a m o a n, y perdería uno de sus ángulos de 90°.' },
        { estado: { corte: 2 }, texto: 'Como no pierde ninguno, también forma 90° con c. Lo mismo vale para cualquier otra recta del piso que pase por O.', ecuacion: junto([dO('L'), ' ⊥ c']) },
        { estado: { corte: 2 }, texto: 'Una recta así es perpendicular al plano. Con ella siempre aparece un triángulo rectángulo: un punto de la recta, su pie y un punto del plano.' },
      ],
    },
    regla: {
      texto: 'Una recta es perpendicular a un plano cuando forma 90° con dos rectas del plano que se cortan en su pie. Entonces forma 90° con todas las rectas del plano que pasan por su pie. Por eso un punto P de la recta, el pie O y cualquier punto A del plano forman un triángulo rectángulo en O.',
      ecuacion: junto([dO('PA'), '² = ', dI('PO'), '² + OA²']),
      condicion: 'las dos rectas del plano se cortan en el pie; con una sola recta, o con dos paralelas, la recta puede estar inclinada y el triángulo ya no es rectángulo.',
      voz: 'Con dos rectas que se cortan, basta.',
      dibujo: fig(REGLA1_FIG),
    },
    mundo: MUNDO1,
    resuelve: { generar: resuelve1 },
    ahoraTu: {
      voz: 'Busca el triángulo rectángulo: el ángulo recto está en el pie.',
      generar(s) { return conCuatro([casoCable1, casoAltura1, casoEstacas1, casoIguales1][s % 4], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ---------- Idea 2: proyección ortogonal y ángulo de una recta con un plano ----------
  // Cambia: el ángulo de la viga · Permanece: su largo, 8 m (no los 10 m de Predice, para que el juego no muestre su sombra) · Progresa: la sombra y la altura ·
  // Se reserva: el ángulo dado con la vertical (Predice) · Debe verse: viga, sombra y altura arman un triángulo rectángulo.
  const viga = (th, giro) => proy(th, { fija: true, giro, lA: 'A', lB: 'B', alt: `Una viga AB de 8 m apoyada en el piso por A, a ${th}° del piso; su sombra AB′ y la altura BB′ de su punta.` });
  const sombraDe = th => 8 * Math.cos(U.rad(th)), altoDe = th => 8 * Math.sin(U.rad(th));
  const ap2 = x => `${casi(Math.round(x * 100) / 100, x, 1e-7) ? '=' : '≈'} ${f(x)} m`;
  // Ejemplos de la idea 2. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): triángulos 30-60 (k, k√3, 2k), 45-45 (k, k, k√2) y
  // 37-53 (3k, 4k, 5k); 13-12-5, 25-24-7, 17-15-8, 10-8-6 y 20-16-12.
  const EJ2 = [
    { nivel: 1, titulo: 'La sombra de una viga',
      enunciado: 'Una viga de 13 m se apoya en el piso por un extremo; el otro queda a 5 m de altura. ¿Cuánto mide su proyección sobre el piso?',
      datos: [D_PROY, D_PIT],
      figura: fig(proy(25, { AB: '13 m', BB: '5 m', ABp: '?', ang: null, alt: 'Una viga AB de 13 m apoyada en A; su punta B está a 5 m del piso. La proyección AB′ lleva «?».' })),
      solucion: [p('La viga, la altura de su punta y la proyección arman un triángulo rectángulo: la viga es la hipotenusa.', [rq('13² − 5²'), ' = ', rq('144'), ' = ', dF('12 m')])],
      respuesta: ['La proyección mide ', dF('12 m')] },
    { nivel: 1, titulo: 'Viga a 30° del piso',
      enunciado: 'Una viga de 8 m apoyada en el piso forma 30° con él. ¿A qué altura queda su punta?',
      datos: [D_ANG, D_30],
      figura: fig(proy(30, { AB: '8 m', BB: '?', alt: 'Una viga AB de 8 m que forma 30° con el piso; la altura BB′ de su punta lleva «?».' })),
      solucion: [p('El ángulo de 30° está entre la viga y su proyección. La altura es el cateto frente a 30°: la mitad de la hipotenusa.', ['8 ÷ 2 = ', dF('4 m')])],
      respuesta: ['Queda a ', dF('4 m'), ' de altura'] },
    { nivel: 1, titulo: 'Proyección a 45°',
      enunciado: 'Un tubo de 6√2 m sale del piso y forma 45° con él. ¿Cuánto mide su proyección sobre el piso?',
      datos: [D_ANG, D_45],
      solucion: [p('En el triángulo de 45° y 45° la hipotenusa es k√2. La proyección es uno de los catetos, k:', ['k√2 = 6√2', FL, 'k = ', dF('6 m')])],
      respuesta: ['La proyección mide ', dF('6 m')] },
    { nivel: 1, titulo: 'Recta perpendicular al plano',
      enunciado: 'Un poste es perpendicular al piso. ¿Qué figura es su proyección sobre el piso y qué ángulo forma el poste con el piso?',
      datos: [D_PROY, D_ANG],
      solucion: [p('Todos los puntos del poste bajan al mismo pie: la proyección es un solo punto. No hay proyección con la cual medir, y el ángulo con el plano se toma como 90°.')],
      respuesta: ['Un punto; el ángulo es ', dF('90°')] },
    { nivel: 1, titulo: 'El ángulo con la vertical',
      enunciado: 'Una antena inclinada forma 25° con la vertical, que es perpendicular al piso. ¿Qué ángulo forma la antena con el piso?',
      datos: [D_ANG, 'La vertical forma 90° con toda recta del piso que pasa por su pie.'],
      solucion: [p('La vertical forma 90° con la proyección de la antena. El ángulo con el piso es lo que le falta a 25° para llegar a 90°.', ['90° − 25° = ', dF('65°')])],
      respuesta: ['Forma ', dF('65°'), ' con el piso'] },

    { nivel: 2, titulo: 'Rampa de 37°',
      enunciado: 'Una rampa recta de 15 m forma 37° con el piso. ¿Cuánto miden su proyección sobre el piso y la altura a la que llega?',
      datos: [D_ANG, D_37],
      figura: fig(proy(37, { AB: '15 m', alt: 'Una rampa AB de 15 m que forma 37° con el piso, con su proyección AB′ y la altura BB′.' })),
      solucion: [p('La rampa es la hipotenusa, 5k:', ['5k = 15', FL, 'k = 3 m']),
        p('La altura está frente a 37° y la proyección es el otro cateto:', ['altura = 3 · 3 = ', dF('9 m'), Y, 'proyección = 4 · 3 = ', dF('12 m')])],
      respuesta: ['Proyección ', dF('12 m'), ' y altura ', dF('9 m')] },
    { nivel: 2, titulo: 'De la altura al largo',
      enunciado: 'Un cable tenso forma 60° con el piso y su extremo alto está a 6√3 m de altura. ¿Cuánto mide el cable?',
      datos: [D_ANG, D_30],
      solucion: [p('Frente a 60° está el cateto k√3, que aquí es la altura:', ['k√3 = 6√3', FL, 'k = 6 m']),
        p('El cable es la hipotenusa, 2k:', ['2 · 6 = ', dF('12 m')])],
      respuesta: ['El cable mide ', dF('12 m')] },
    { nivel: 2, titulo: 'Hallar el ángulo',
      enunciado: 'Una escalera de 4 m está apoyada en una pared y su pie queda a 2 m de la pared. ¿Qué ángulo forma la escalera con el piso?',
      datos: [D_ANG, D_30],
      solucion: [p('La proyección de la escalera sobre el piso mide 2 m, la mitad de la escalera. Un cateto igual a media hipotenusa es el que está frente a 30°.'),
        p('Ese cateto está junto al ángulo con el piso, así que ese ángulo es el otro agudo:', ['90° − 30° = ', dF('60°')])],
      respuesta: ['Forma ', dF('60°'), ' con el piso'] },
    { nivel: 2, titulo: 'Los dos extremos en el aire',
      enunciado: 'Un cable recto de 25 m une dos puntos que están a 3 m y a 10 m de altura sobre el piso. ¿Cuánto mide la proyección del cable sobre el piso?',
      datos: [D_PROY, D_PIT],
      solucion: [p('Lo que sube el cable es la diferencia de alturas:', ['10 − 3 = 7 m']),
        p('Cable, subida y proyección arman un triángulo rectángulo:', [rq('25² − 7²'), ' = ', rq('576'), ' = ', dF('24 m')])],
      respuesta: ['La proyección mide ', dF('24 m')] },
    { nivel: 2, titulo: 'Dos vigas, una altura',
      enunciado: 'Dos vigas llegan a un mismo punto, a 6 m de altura. Una forma 30° con el piso y la otra, 45°. ¿Cuánto mide cada viga?',
      datos: [D_ANG, D_30, D_45],
      solucion: [p('En la de 30°, la altura es el cateto k y la viga es 2k:', ['2 · 6 = ', dF('12 m')]),
        p('En la de 45°, la altura es un cateto k y la viga es k√2:', ['6 · √2 = ', dF('6√2 m')])],
      respuesta: [dF('12 m'), ' la de 30° y ', dF('6√2 m'), ' la de 45°'] },

    { nivel: 3, titulo: 'La diagonal de un cubo',
      enunciado: 'En un cubo de 4 cm de arista, ¿cuánto mide la proyección de una diagonal del cubo sobre la base, y cuánto mide esa diagonal?',
      alternativas: ['4 cm y 4√2 cm', '4√2 cm y 4√3 cm', '4√2 cm y 12 cm', '2√2 cm y 2√6 cm', '4√2 cm y 8 cm'],
      datos: [D_PROY, D_PIT, D_DIAG],
      solucion: [p('La diagonal del cubo sale de un vértice de la base y llega al vértice opuesto de arriba. Su proyección es la diagonal de la base:', ['4√2 cm']),
        p('Con la arista vertical forma un triángulo rectángulo:', [rq('(4√2)² + 4²'), ' = ', rq('48'), ' = ', dF('4√3 cm')]),
        p('4 cm y 4√2 cm toma una arista como proyección; 4√2 cm y 12 cm suma tres aristas; 2√2 cm y 2√6 cm usa media diagonal de la base; 4√2 cm y 8 cm usa como altura la diagonal de una cara.')],
      respuesta: ['Proyección ', dF('4√2 cm'), ' y diagonal ', dF('4√3 cm')] },
    { nivel: 3, titulo: 'Poste inclinado',
      enunciado: 'Un poste de 10 m quedó inclinado: forma 53° con la vertical. ¿A qué altura quedó su punta?',
      alternativas: ['8 m', '5 m', '6 m', '7,5 m', '10 m'],
      datos: [D_ANG, D_37, 'La vertical es perpendicular al piso.'],
      solucion: [p('El ángulo con el piso es lo que falta para 90°:', ['90° − 53° = 37°']),
        p('El poste es la hipotenusa, 5k, y la altura está frente a 37°, 3k:', ['5k = 10', FL, 'k = 2', FL, '3 · 2 = ', dF('6 m')]),
        p('8 m usa 53° como ángulo con el piso; 5 m toma la mitad, como si fuera de 30°; 7,5 m toma tres cuartos del poste, como si el poste fuera 4k; 10 m repite el largo.')],
      respuesta: ['Quedó a ', dF('6 m')] },
    { nivel: 3, titulo: 'Proyecciones de dos oblicuas',
      enunciado: 'Desde un punto P, a 12 cm de un plano, bajan dos oblicuas de 13 cm y 20 cm. Sus proyecciones forman 90°. ¿Qué distancia hay entre los pies de las oblicuas?',
      alternativas: ['21 cm', '11 cm', '√569 cm', '√281 cm', '7 cm'],
      datos: [D_PROY, D_PIT],
      solucion: [p('Cada proyección sale de su triángulo rectángulo con la altura de 12 cm:', [rq('13² − 12²'), ' = 5 cm', Y, rq('20² − 12²'), ' = 16 cm']),
        p('Las proyecciones forman 90° en el plano:', [rq('5² + 16²'), ' = ', dF('√281 cm')]),
        p('21 cm suma las proyecciones; 11 cm las resta; √569 cm usa las oblicuas; 7 cm resta las oblicuas.')],
      respuesta: ['Hay ', dF('√281 cm'), ', unos 16,76 cm'] },
    { nivel: 3, titulo: 'El ángulo de la diagonal',
      enunciado: 'Una caja tiene base rectangular de 3 cm por 4 cm y 5 cm de altura. ¿Qué ángulo forma una diagonal de la caja con la base? El dibujo no está a escala.',
      alternativas: ['30°', '37°', '53°', '60°', '45°'],
      datos: [D_ANG, D_PIT, D_45],
      figura: fig(caja({ dim: [0.8, 0.75, 1.15], segs: [['A', 'G', { color: 'o' }]], alt: 'Una caja ABCD-EFGH de base rectangular, más baja de lo que es (no a escala), con su diagonal AG resaltada.' })),
      solucion: [p('La proyección de la diagonal de la caja es la diagonal de la base:', [rq('3² + 4²'), ' = 5 cm']),
        p('Proyección y altura miden 5 cm las dos: el triángulo rectángulo tiene catetos iguales, y sus ángulos agudos miden ', [dF('45°')]),
        p('37° y 53° salen de mirar solo la base de 3 por 4; 30° y 60° no corresponden a dos catetos iguales.')],
      respuesta: ['Forma ', dF('45°')] },
    { nivel: 3, titulo: 'Oblicua y su proyección',
      enunciado: 'Una oblicua mide 4 cm más que su proyección sobre un plano, y su extremo libre está a 8 cm del plano. ¿Cuánto mide la oblicua?',
      alternativas: ['10 cm', '6 cm', '12 cm', '8 cm', '4√5 cm'],
      datos: [D_PROY, D_PIT],
      solucion: [p('Si la proyección mide x, la oblicua mide x + 4, y con la altura de 8 cm:', ['(x + 4)² = x² + 8²', FL, '8x + 16 = 64', FL, 'x = 6']),
        p('La oblicua mide 4 cm más que su proyección:', ['6 + 4 = ', dF('10 cm')]),
        p('6 cm es la proyección; 12 cm suma la altura y los 4 cm de diferencia; 8 cm repite la altura; 4√5 cm toma 4 y 8 como catetos.')],
      respuesta: ['La oblicua mide ', dF('10 cm')] },
  ];
  const PRED2 = 'Una viga de 10 m se apoya en el piso y forma 60° con la vertical, que es la recta perpendicular al piso. ¿Cuánto mide su proyección sobre el piso?';
  const MUNDO2 = {
    hecho: 'En Juliaca hay dos mediodías sin sombra al año',
    parrafos: [
      'Juliaca y Puno están entre los trópicos, entre 15,5° y 16° al sur del ecuador. Por eso, dos veces al año, a comienzos de noviembre y de febrero, el sol del mediodía pasa casi exactamente por encima de la ciudad y sus rayos caen perpendiculares al piso.',
      'Ese mediodía, la sombra de cada cosa es su proyección ortogonal sobre el piso. Un poste bien parado se queda sin sombra, porque todos sus puntos bajan al mismo pie. Un poste inclinado sí la tiene, y esa sombra mide lo mismo que su proyección.',
    ],
    pregunta: {
      texto: 'Ese mediodía, un tubo de 6 m apoyado en el piso forma 60° con él. ¿Cuánto mide su sombra?',
      opciones: [
        { id: 'c', texto: '3 m', correcta: true },
        { id: 'nada', texto: '0 m: ese día nada tiene sombra', error: 'GE-ESP3', siFuera: 'Sin sombra se quedan las cosas perpendiculares al piso, porque su proyección es un punto. El tubo está inclinado: sus puntos bajan a lugares distintos del piso.' },
        { id: 'igual', texto: '6 m', error: 'GE-ESP3', siFuera: 'La sombra mediría 6 m si el tubo estuviera echado en el piso. Inclinado, su proyección es un cateto y el tubo, la hipotenusa: la sombra es más corta.' },
        { id: 'alto', texto: '≈ 5,2 m', error: 'GE-ESP4', siFuera: 'Usar el triángulo de 30° y 60° está bien, pero 3√3 m ≈ 5,2 m es la altura de la punta, el cateto frente a 60°. La sombra es el otro cateto.' },
      ],
      porque: 'Tubo, sombra y altura forman un triángulo rectángulo de 30° y 60°. La sombra está junto al ángulo de 60°, frente al de 30°: mide la mitad del tubo.',
    },
    fuente: 'Latitudes de Juliaca (15,5° S) y Puno (15,8° S); el sol pasa por el cenit cuando su declinación iguala la latitud (NOAA)',
  };
  const NOT2 = [[30, 2], [60, 2], [45, 1], [37, 5], [53, 5]];   // ángulo y de cuánto en cuánto va la hipotenusa
  function casoAng2(r) { const [th, paso] = r.de(NOT2.filter(q => q[0] !== 45)), L = paso * r.ent(2, 8); const [op, ad] = CAT[th](L); return { th, L, op, ad, u: th === 45 ? '√2' : '' }; }
  const largo45 = c => (c.th === 45 ? `${f(c.L / 2 * 2)}` : f(c.L));
  function resuelve2(s) {
    const r = azar(s + 900), c = casoAng2(r), pideAlt = s % 2 === 0, [k, n] = pideAlt ? c.op : c.ad, [k2, n2] = pideAlt ? c.ad : c.op;
    const L = c.th === 45 ? `${f(c.L / 2)}√2` : f(c.L), Lk = c.th === 45 ? [c.L / 2, 2] : [c.L, 1];
    if (c.th === 45) { /* la hipotenusa k√2 deja catetos enteros */ }
    const cat = c.th === 45 ? [c.L / 2, 1] : [k, n], otro = c.th === 45 ? [c.L / 2, 1] : [k2, n2];
    return {
      enunciado: `Una viga de ${L} m se apoya en el piso por un extremo y forma ${c.th}° con él. ¿${pideAlt ? 'A qué altura queda su otro extremo' : 'Cuánto mide su proyección sobre el piso'}?`,
      datos: [D_ANG, dato30(c.th)],
      dibujo: fig(proy(c.th, { AB: `${L} m`, [pideAlt ? 'BB' : 'ABp']: '?', alt: `Una viga AB de ${L} m que forma ${c.th}° con el piso; ${pideAlt ? 'la altura BB′' : 'la proyección AB′'} lleva «?».` })),
      pasos: [
        { tipo: 'pide', texto: pideAlt ? 'Piden la altura del extremo alto: el segmento que baja en perpendicular hasta el piso.' : 'Piden la proyección: el tramo del piso que va del apoyo al pie de la perpendicular que baja del extremo alto.' },
        { tipo: 'datos', texto: `La viga mide ${L} m y forma ${c.th}° con el piso, es decir, con su proyección.` },
        { tipo: 'regla', texto: 'Viga, proyección y altura arman un triángulo rectángulo con la viga como hipotenusa. El ángulo con el plano está entre la viga y su proyección.', ecuacion: junto([dO('AB'), '² = AB′² + ', dI('BB′'), '²']) },
        { tipo: 'cuentas', texto: `En el triángulo notable de ${c.th}°, ${pideAlt ? 'la altura es el cateto que está frente a ese ángulo' : 'la proyección es el cateto que está junto a ese ángulo'}:`, ecuacion: junto([dF(`${rz(cat[0], cat[1])} m`)]) },
        { tipo: 'sentido', texto: `El otro cateto mide ${rz(otro[0], otro[1])} m. Los dos son menores que la viga, como debe ser: la hipotenusa es el lado mayor.` },
      ],
      respuesta: [pideAlt ? 'Altura: ' : 'Proyección: ', dF(`${rz(cat[0], cat[1])} m`)],
    };
  }
  // «Ahora tú» de la idea 2: proyección o altura con un ángulo notable; proyección con Pitágoras; el ángulo dado con la vertical.
  function casoNotable2(r) {
    const th = r.de([30, 60, 37, 53]), L = (th === 37 || th === 53 ? 5 : 2) * r.ent(2, 9), [op, ad] = CAT[th](L), alt = r() < 0.5, [bien, mal] = alt ? [op, ad] : [ad, op];
    return { pregunta: `Una rampa recta de ${L} m forma ${th}° con el piso. ¿${alt ? 'A qué altura llega su extremo alto' : 'Cuánto mide su proyección sobre el piso'}?`,
      datos: [D_ANG, dato30(th)],
      opciones: ops(med(bien[0], bien[1], 'm'), [
        dis('otro', med(mal[0], mal[1], 'm'), 'GE-ESP4', `Usar el triángulo notable está bien, pero ${rz(mal[0], mal[1])} m es el otro cateto: ${alt ? 'la proyección, que está junto al ángulo' : 'la altura, que está frente al ángulo'} de ${th}°.`),
        dis('igual', num(L, 'm'), 'GE-ESP3', `${L} m es la rampa entera, la hipotenusa. Ni la proyección ni la altura pueden medir lo mismo: son catetos.`),
        dis('reparte', aprox(L * (alt ? th : 90 - th) / 90, 'm'), 'GE-ESP7', `La ${alt ? 'altura' : 'proyección'} no se reparte en proporción al ángulo, como si a ${alt ? th : 90 - th}° de 90° le tocara esa parte de la rampa: sale de los lados del triángulo notable.`),
        dis('mitad', num(L / 2, 'm'), 'GE-ESP4', `La mitad de la hipotenusa es el cateto frente a 30°. Aquí el ángulo es de ${th}° y se pide otro cateto.`),
      ]),
      solucion: { texto: `En el triángulo notable de ${th}°, con hipotenusa ${L} m:`, ecuacion: junto([dF(`${rz(bien[0], bien[1])} m`)]) } };
  }
  function casoPit2(r) {
    const [x, y, c] = r.de(TERNAS), [h, pr] = r() < 0.5 ? [x, y] : [y, x], h0 = r.ent(1, 6);
    return { pregunta: `Un cable recto de ${c} m une dos puntos que están a ${h0} m y a ${h0 + h} m de altura sobre el piso. ¿Cuánto mide la proyección del cable sobre el piso?`,
      datos: [D_PROY, D_PIT],
      opciones: ops(num(pr, 'm'), [
        dis('sinresta', aprox(Math.sqrt(Math.abs(c * c - (h0 + h) ** 2)), 'm'), 'GE-ESP5', `Usar Pitágoras está bien, pero el cable no baja hasta el piso: sube solo ${h} m, la diferencia de alturas.`),
        dis('resta', num(c - h, 'm'), 'GE-ESP6', `Tomar la diferencia de alturas, ${h} m, está bien. Pero se restan los cuadrados, no los largos.`),
        dis('cable', num(c, 'm'), 'GE-ESP3', `${c} m es el cable. Su proyección es un cateto del triángulo y mide menos.`),
        dis('suma', aprox(Math.hypot(c, h), 'm'), 'GE-ESP6', 'El cable ya es la hipotenusa: para la proyección, a su cuadrado se le resta el de la subida.'),
      ]),
      solucion: { texto: `El cable sube ${h0 + h} m menos ${h0} m: ${h} m.`, ecuacion: junto([rq(`${c}² − ${h}²`), ' = ', rq(`${pr * pr}`), ' = ', dF(`${pr} m`)]) } };
  }
  function casoVertical2(r) {
    const tv = r.de([30, 60, 37, 53]), th = 90 - tv, L = (th === 37 || th === 53 ? 5 : 2) * r.ent(2, 9), [op, ad] = CAT[th](L);
    return { pregunta: `Un poste de ${L} m quedó inclinado y forma ${tv}° con la vertical, que es perpendicular al piso. ¿A qué altura quedó su punta?`,
      datos: [D_ANG, dato30(th), 'La vertical forma 90° con el piso.'],
      opciones: ops(med(op[0], op[1], 'm'), [
        dis('normal', med(ad[0], ad[1], 'm'), 'GE-ESP4', `Usar el triángulo notable está bien, pero ${tv}° es el ángulo con la vertical. Con el piso forma ${th}°, y la altura está frente a ese ángulo.`),
        dis('igual', num(L, 'm'), 'GE-ESP3', `${L} m sería la altura con el poste bien parado. Inclinado, su punta queda más abajo.`),
        dis('mitad', num(L / 2, 'm'), 'GE-ESP4', 'La mitad del poste sería la altura si formara 30° con el piso. Revisa qué ángulo forma aquí con el piso.'),
        dis('resta', aprox(L * th / 90, 'm'), 'GE-ESP7', `La altura no se reparte en proporción al ángulo, como si a ${th}° de 90° le tocara esa parte del poste: sale de los lados del triángulo notable.`),
      ]),
      solucion: { texto: `Con el piso forma lo que le falta a ${tv}° para 90°, es decir, ${th}°; la altura está frente a ese ángulo.`, ecuacion: junto([dF(`${rz(op[0], op[1])} m`)]) } };
  }
  const ideaProy = {
    id: 'proyeccion-y-angulo',
    titulo: 'Proyección y ángulo con el plano',
    pregunta: '¿Cuánto mide la sombra de una viga inclinada?',
    temas: ['Proyección ortogonal', 'Ángulo entre recta y plano'],
    pieza: GF,
    aprendizaje: 'El ángulo de una recta con un plano es el que forma con su proyección; segmento, proyección y altura arman un triángulo rectángulo.',
    actividad: 'Levantar una viga apoyada en el piso y comparar su sombra con su altura.',
    lee: {
      tarjetas: [
        { titulo: 'La sombra del mediodía', texto: 'Una viga está apoyada en el piso por un extremo. Cuando el sol está justo encima, sus rayos caen perpendiculares al piso y cada punto de la viga marca su sombra justo debajo de él.',
          pieza: GF, dibujo: fig(proy(35, { ang: null, lA: null, lB: null, lBp: null, palabras: [[[-0.9, 2.15, -0.1], 'viga'], [[0.2, -0.75, 0.9], 'sombra']], alt: 'Una viga apoyada en el piso por un extremo y, debajo, su sombra con el sol justo encima.' })) },
        { titulo: 'Proyección ortogonal', texto: 'Esa sombra tiene nombre: proyección ortogonal. La proyección de un punto sobre un plano es el pie de la perpendicular que baja desde él. La de un segmento une las proyecciones de sus dos extremos.' },
        { titulo: 'Qué mirar al jugar', texto: 'La viga AB mide 8 m y se apoya en A. B′ es la proyección de B: el segmento AB′ es la sombra y BB′, la altura de la punta. Cambia la inclinación y compara los tres largos. El control «cámara» solo gira la vista.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      consigna: 'La viga AB mide 8 m y se apoya en el piso por A. El sol está justo encima: AB′ es su sombra.',
      mision: { texto: 'Levanta la viga hasta que su sombra mida la mitad de la viga.', logrado: v => v.th === 60,
        bien: 'Listo: a 60° del piso, la sombra mide 4 m, la mitad de la viga.' },
      voz: 'Sube y baja la punta B. Mira la sombra.',
      leyenda: [
        { s: { v: 'c-o', t: 'AB' }, t: 'la viga, de 8 m' },
        { s: 'AB′', t: 'la sombra: la proyección de la viga' },
        { s: { v: 'c-i', t: 'BB′' }, t: 'la altura de la punta B' },
      ],
      controles: [{ id: 'th', etiqueta: 'ángulo con el piso', min: 15, max: 75, paso: 15, inicio: 30, unidad: '°', decimales: 0, color: 'c-h' },
        { id: 'giro', etiqueta: 'cámara', min: -60, max: 60, paso: 30, inicio: -30, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: viga(v.th, v.giro), estado: {} }),
      arrastres: [{ id: 'punta-b', etiqueta: 'punta B de la viga', color: 'c-o',
        donde: v => enPantalla(viga(v.th, v.giro), puntaB(v.th)),
        mover: (q, v) => { const [u, w] = enPlano(viga(v.th, v.giro), A2, DIR, [0, 1, 0], q); return { th: U.grados(Math.atan2(w, u)) }; } }],
      lectura: v => [junto(`AB′ ${ap2(sombraDe(v.th))}`), SEP, junto(`BB′ ${ap2(altoDe(v.th))}`), SEP, junto('AB = 8 m')],
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['La vertical forma 90° con el piso.', D_30, '√3 ≈ 1,732'],
      voz: 'Ojo con cuál ángulo te dan.',
      opciones: [
        { id: 'c', texto: '≈ 8,66 m', correcta: true },
        { id: 'normal', texto: '5 m', error: 'GE-ESP4', siFuera: 'Recordar que a 60° la sombra mide la mitad de la viga está bien, pero esos 60° eran con el piso. Aquí son con la vertical: con el piso quedan 30°.' },
        { id: 'igual', texto: '10 m', error: 'GE-ESP3', siFuera: 'La proyección mediría 10 m solo con la viga echada en el piso. Inclinada, su sombra es un cateto y siempre es más corta que la viga.' },
        { id: 'larga', texto: '≈ 11,55 m', error: 'GE-ESP3', siFuera: 'Con el sol justo encima, la sombra nunca es más larga que la viga: es un cateto del triángulo y la viga es la hipotenusa.' },
      ],
      dibujo: fig(proy(30, { AB: '10 m', ABp: '?', ang: null, alt: 'Una viga AB de 10 m apoyada en el piso; su proyección AB′ lleva «?».' })),
      revelar: fig(proy(30, { AB: '10 m', ABp: '≈ 8,66 m', BB: '5 m', alt: 'La viga forma 30° con el piso: su proyección mide unos 8,66 m y su altura, 5 m.' })),
      coincide: 'Coincide: a 60° de la vertical, la viga está a 30° del piso y su proyección mide unos 8,66 m.',
      noCoincide: 'Revisemos: la vertical y el piso forman 90°. Si la viga forma 60° con la vertical, con el piso forma 30°, y su proyección mide unos 8,66 m.',
    },
    mira: {
      haz: ['Baja la plomada desde B', 'Marca el ángulo con el piso', 'Mide la sombra y la altura'],
      datos: proy(30, { AB: '10 m', ABp: '5√3 m', BB: '5 m', pasos: { p: 1, a: 2 }, alt: 'La viga AB de 10 m, su proyección AB′ y la altura BB′: un triángulo rectángulo con 30° en A.' }),
      voz: 'El ángulo con el plano se mide con la proyección.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La viga AB mide 10 m y se apoya en A. La vertical por A no se dibuja: con ella la viga forma 60°.' },
        { estado: { corte: 1 }, texto: 'Desde B baja la perpendicular al piso hasta B′. AB′ es la proyección de la viga, y BB′ forma 90° con ella.', ecuacion: junto([dI('BB′'), ' ⊥ AB′']) },
        { estado: { corte: 2 }, texto: 'El ángulo de la viga con el piso es el que forma con su proyección: lo que le falta a 60° para llegar a 90°.', ecuacion: junto([dH('θ'), ' = 90° − 60° = 30°']) },
        { estado: { corte: 2 }, texto: 'En el triángulo de 30° y 60°, el cateto frente a 30° es la mitad de la hipotenusa, y el otro, esa mitad por √3.', ecuacion: junto([dI('BB′'), ' = 5 m', Y, 'AB′ = 5√3 ≈ 8,66 m']) },
      ],
    },
    regla: {
      texto: 'La proyección de un punto sobre un plano es el pie de su perpendicular, y la de un segmento une las proyecciones de sus extremos. El ángulo de una recta con un plano es el que forma con su proyección. Segmento, proyección y altura arman un triángulo rectángulo: el segmento es la hipotenusa.',
      ecuacion: [junto([dO('AB'), '² = AB′² + ', dI('BB′'), '²']), RL, junto([dH('θ'), ' = ángulo entre ', dO('AB'), ' y AB′'])],
      condicion: 'la proyección baja en perpendicular al plano; si te dan el ángulo con la perpendicular, el ángulo con el plano es lo que falta para 90°.',
      voz: 'El ángulo se mide contra la proyección.',
      dibujo: fig(proy(35, { ang: 'θ', alt: 'Un segmento AB, su proyección AB′ sobre el plano, la altura BB′ y el ángulo θ entre AB y AB′.' })),
    },
    mundo: MUNDO2,
    resuelve: { generar: resuelve2 },
    ahoraTu: {
      voz: 'Arma el triángulo: segmento, proyección y altura.',
      generar(s) { return conCuatro([casoNotable2, casoPit2, casoVertical2][s % 3], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ---------- Idea 3: teorema de las tres perpendiculares ----------
  // Cambia: el punto X del borde · Permanece: el foco P a 4 m y su pie A a 3 m del borde · Progresa: el largo PX ·
  // Se reserva: el caso 12 y 5 (Predice) · Debe verse: PX es mínimo justo donde AX corta el borde a 90°.
  const H3 = 4, D3 = 3;
  const largoPX = t => Math.hypot(H3, D3, t), angPX = t => U.grados(Math.acos(Math.abs(t) / largoPX(t)));
  const focoJ = t => tres(H3, D3, { t, B: false, alt: `Un foco P a 4 m de altura, con su pie A a 3 m del borde ℓ de la pista; X es un punto del borde y PX mide ${f(largoPX(t))} m.` });
  // Ejemplo 14: dos rectas del plano que forman 60° en O y el punto P sobre esa abertura, con su pie A. OA lleva «?».
  function dosRectas60() {
    const e = 0.24, O = [-2.9, 0, 0], u1 = [Math.cos(U.rad(30)), 0, Math.sin(U.rad(30))], u2 = [Math.cos(U.rad(30)), 0, -Math.sin(U.rad(30))];
    const A = sum(O, [12 * e, 0, 0]), P = sum(A, [0, 8 * e, 0]), B1 = sum(O, por(u1, 6 * Math.sqrt(3) * e));
    const ar = arco3(O, u1, u2, 0.8);
    return acomodar({
      alt: 'Dos rectas del plano se cortan en O y forman 60°. P está sobre esa abertura, a 8 cm del plano, y a 10 cm de cada recta; A es su pie. OA lleva «?».',
      alto: 240, tresD: { giro: -18, alza: 34 }, vista: { x: [-3.7, 3.7], y: [-2.3, 2.7] },
      puntos: [pt('O', O, { rotulo: 'O', lado: 180 }), pt('A', A, { rotulo: 'A', lado: -20 }), pt('P', P, { rotulo: 'P', lado: 90 }),
        pt('r1', sum(O, por(u1, 6.2)), { sinPunto: true }), pt('r2', sum(O, por(u2, 6.2)), { sinPunto: true }), pt('B1', B1, { sinPunto: true })],
      regiones: [plano(3.5, -3.3, 3.3), escuadra(A, [0, 1, 0], [-1, 0, 0], 0.26)],
      segmentos: [{ de: 'O', a: 'r1', grosor: 'contorno' }, { de: 'O', a: 'r2', grosor: 'contorno' }, { de: 'P', a: 'A', color: 'i', grosor: 'variable', texto: '8 cm', lado: 1 },
        { de: 'P', a: 'B1', color: 'o', grosor: 'variable', texto: '10 cm', lado: 1 },
        { de: 'O', a: 'A', grosor: 'contorno', discontinua: true, texto: '?', lado: -1 }],
      curvas: [{ puntos: ar.puntos, color: 'h' }], rotulos: [palabra(sum(O, por([Math.cos(U.rad(16)), 0, Math.sin(U.rad(16))], 1.45)), '60°', { color: 'h' })],
    });
  }
  const tresEj = (PA, AB, PB, alt) => fig(tres(4, 5, { PA, AB, PB, alt }));
  // Ejemplos de la idea 3. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): 4-3-5, 12-5-13, 15-8-17, 24-7-25, 12-9-15, 12-16-20,
  // 6-8-10; el triángulo rectángulo 6-8-10 (altura 4,8), el equilátero de lado 6 (altura 3√3) y el rombo de diagonales 12 y 16.
  const EJ3 = [
    { nivel: 1, titulo: 'Del foco al borde',
      enunciado: 'Un foco está en la punta de un poste vertical de 4 m. El pie del poste está a 3 m del borde recto de una vereda. ¿A qué distancia está el foco del borde?',
      datos: [D_3P, D_DREC, D_PIT], figura: tresEj('4 m', '3 m', '?', 'Un foco P sobre un poste PA de 4 m; el pie A está a 3 m del borde ℓ, medidos por AB. El segmento PB lleva «?».'),
      solucion: [p('AB mide la distancia del pie al borde: es perpendicular al borde. Por las tres perpendiculares, PB también lo es, y es la distancia pedida.', ['PB = ', rq('4² + 3²'), ' = ', dF('5 m')])],
      respuesta: ['PB = ', dF('5 m')] },
    { nivel: 1, titulo: 'La altura del punto',
      enunciado: 'P está a 17 cm de una recta ℓ de un plano. El pie A de la perpendicular desde P al plano está a 8 cm de ℓ. ¿Cuánto mide PA?',
      datos: [D_3P, D_DREC, D_PIT], figura: tresEj('?', '8 cm', '17 cm', 'P sobre un plano, con pie A; A está a 8 cm de la recta ℓ y P, a 17 cm. PA lleva «?».'),
      solucion: [p('PA es perpendicular al plano, así que forma 90° con AB. En el triángulo PAB, la hipotenusa es PB:', ['PA = ', rq('17² − 8²'), ' = ', dF('15 cm')])],
      respuesta: ['PA = ', dF('15 cm')] },
    { nivel: 1, titulo: '¿Cuál es la tercera perpendicular?',
      enunciado: 'PA es perpendicular a un plano. En el plano, AB es perpendicular a la recta ℓ, con B en ℓ. ¿Qué otro segmento es perpendicular a ℓ?',
      datos: [D_3P],
      solucion: [p('Hay dos perpendiculares dadas: PA al plano y AB a la recta ℓ. El teorema asegura la tercera: el segmento que une P con B también corta a ℓ en ángulo recto.')],
      respuesta: [dF('PB'), ' es perpendicular a ℓ'] },
    { nivel: 1, titulo: 'Del pie a la recta',
      enunciado: 'Un punto P está a 24 cm de un plano y a 25 cm de una recta ℓ de ese plano. ¿A qué distancia de ℓ está el pie de la perpendicular desde P?',
      datos: [D_3P, D_DREC, D_PIT],
      solucion: [p('La distancia de P al plano es PA y la distancia a la recta es PB. El tramo AB, en el plano, es el otro cateto:', ['AB = ', rq('25² − 24²'), ' = ', dF('7 cm')])],
      respuesta: ['AB = ', dF('7 cm')] },
    { nivel: 1, titulo: 'La más corta',
      enunciado: 'Desde un punto P fuera de un plano se trazan segmentos a varios puntos de una recta ℓ del plano. ¿Cuál es el más corto?',
      datos: [D_DREC, D_3P],
      solucion: [p('El más corto es el perpendicular a ℓ. Por las tres perpendiculares, llega al punto B donde también cae la perpendicular trazada desde el pie de P.')],
      respuesta: ['El que llega a ℓ formando ', dF('90°')] },

    { nivel: 2, titulo: 'Lámpara y pared',
      enunciado: 'Una lámpara cuelga 12 dm por debajo del techo. El punto del que cuelga está a 9 dm de la arista donde el techo se junta con una pared. ¿A qué distancia está la lámpara de esa arista?',
      datos: [D_3P, D_DREC, D_PIT],
      solucion: [p('El plano es el techo: la cuerda es perpendicular a él y mide 12 dm. Del punto de colgar a la arista hay 9 dm, en perpendicular.'),
        p('La distancia de la lámpara a la arista es la hipotenusa:', [rq('12² + 9²'), ' = ', rq('225'), ' = ', dF('15 dm')])],
      respuesta: ['Está a ', dF('15 dm'), ' de la arista'] },
    { nivel: 2, titulo: 'A un lado de un cuadrado',
      enunciado: 'ABCD es un cuadrado de 16 cm de lado y O es su centro. PO es perpendicular al plano del cuadrado y mide 6 cm. ¿Qué distancia hay de P al lado AB?',
      datos: [D_3P, D_DREC, D_PIT],
      solucion: [p('Desde el centro, la perpendicular al lado AB llega a su punto medio M y mide medio lado:', ['OM = 16 ÷ 2 = 8 cm']),
        p('PO es perpendicular al plano y OM al lado: PM es la distancia pedida.', ['PM = ', rq('6² + 8²'), ' = ', dF('10 cm')])],
      respuesta: ['PM = ', dF('10 cm')] },
    { nivel: 2, titulo: 'Sobre un vértice del rectángulo',
      enunciado: 'ABCD es un rectángulo con AB = 5 cm y BC = 12 cm. PA es perpendicular a su plano y mide 12 cm. ¿Qué distancia hay de P a la recta BC?',
      datos: [D_3P, D_DREC, D_PIT],
      solucion: [p('En un rectángulo, AB es perpendicular a BC: desde el pie A, la perpendicular a la recta BC es el lado AB, de 5 cm.'),
        p('Entonces PB es perpendicular a BC:', ['PB = ', rq('12² + 5²'), ' = ', dF('13 cm')])],
      respuesta: ['PB = ', dF('13 cm')] },
    { nivel: 2, titulo: 'Dos distancias desde un punto',
      enunciado: 'P está a 12 m de un plano. Su pie A está a 5 m de una recta ℓ y a 16 m de otra recta del plano. ¿A qué distancia está P de cada recta?',
      datos: [D_3P, D_DREC, D_PIT],
      solucion: [p('Con cada recta se arma un triángulo rectángulo con la misma altura de 12 m:', [rq('12² + 5²'), ' = ', dF('13 m'), Y, rq('12² + 16²'), ' = ', dF('20 m')])],
      respuesta: [dF('13 m'), ' y ', dF('20 m')] },
    { nivel: 2, titulo: 'El triángulo PBC',
      enunciado: 'PA es perpendicular a un plano y mide 8 cm. AB es perpendicular a la recta BC del plano y mide 6 cm; BC mide 7 cm. ¿Cuál es el área del triángulo PBC?',
      datos: [D_3P, D_PIT, 'Área de un triángulo rectángulo: cateto · cateto ÷ 2.'],
      solucion: [p('Por las tres perpendiculares, PB forma 90° con BC:', ['PB = ', rq('8² + 6²'), ' = 10 cm']),
        p('El triángulo PBC es rectángulo en B, con catetos PB y BC:', ['10 · 7 ÷ 2 = ', dF('35 cm²')])],
      respuesta: ['Área = ', dF('35 cm²')] },

    { nivel: 3, titulo: 'A la hipotenusa',
      enunciado: 'ABC es un triángulo rectángulo en A, con catetos de 6 cm y 8 cm. PA es perpendicular a su plano y mide 3,6 cm. ¿Qué distancia hay de P a la hipotenusa BC?',
      alternativas: ['4,8 cm', '8,4 cm', '6 cm', '≈ 7 cm', '≈ 10,63 cm'],
      datos: [D_3P, D_DREC, D_PIT, 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.'],
      solucion: [p('Desde el pie A, la perpendicular a BC es la altura del triángulo:', ['BC = 10 cm', FL, 'AH = 6 · 8 ÷ 10 = 4,8 cm']),
        p('PH es perpendicular a BC:', ['PH = ', rq('3,6² + 4,8²'), ' = ', rq('36'), ' = ', dF('6 cm')]),
        p('4,8 cm es solo la altura AH; 8,4 cm suma sin elevar al cuadrado; 7 cm y 10,63 cm usan un cateto o la hipotenusa en lugar de AH.')],
      respuesta: ['PH = ', dF('6 cm')] },
    { nivel: 3, titulo: 'Sobre el centro de un rombo',
      enunciado: 'Las diagonales de un rombo miden 18 cm y 24 cm y se cortan en O. PO es perpendicular al plano del rombo y mide 5,4 cm. ¿Qué distancia hay de P a un lado del rombo?',
      alternativas: ['7,2 cm', '12,6 cm', '≈ 10,5 cm', '9 cm', '15 cm'],
      datos: [D_3P, D_DREC, D_PIT, 'Las diagonales de un rombo se cortan en su punto medio y forman 90°.', 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.'],
      solucion: [p('Las medias diagonales, 9 cm y 12 cm, son catetos de un triángulo cuya hipotenusa es un lado, de 15 cm. Desde O, la perpendicular al lado mide:', ['9 · 12 ÷ 15 = 7,2 cm']),
        p('Con PO:', [rq('5,4² + 7,2²'), ' = ', rq('81'), ' = ', dF('9 cm')]),
        p('7,2 cm se queda en el plano; 12,6 cm suma los largos; unos 10,5 cm usa una media diagonal, 9 cm, en vez de la perpendicular al lado; 15 cm es el lado.')],
      respuesta: ['Está a ', dF('9 cm'), ' del lado'] },
    { nivel: 3, titulo: 'Vértice de un equilátero',
      enunciado: 'ABC es un triángulo equilátero de 6 cm de lado. PA es perpendicular a su plano y mide 3 cm. ¿Qué distancia hay de P al lado BC?',
      alternativas: ['3√3 cm', '3√5 cm', '9 cm', '3√2 cm', '6 cm'],
      datos: [D_3P, D_DREC, D_PIT, D_30],
      solucion: [p('Desde A, la perpendicular a BC es la altura del equilátero. Parte el triángulo en dos de 30° y 60°, con el lado de 6 cm como hipotenusa 2k:', ['k = 3', FL, 'AM = 3√3 cm']),
        p('PM es perpendicular a BC:', ['PM = ', rq('3² + (3√3)²'), ' = ', rq('36'), ' = ', dF('6 cm')]),
        p('3√3 cm es solo la altura; 3√5 cm usa el lado en vez de la altura; 9 cm suma PA y el lado, 3 cm y 6 cm; 3√2 cm resta los cuadrados.')],
      respuesta: ['PM = ', dF('6 cm')] },
    { nivel: 3, titulo: 'Distancias iguales a dos rectas',
      enunciado: 'Dos rectas de un plano se cortan en O y forman 60°. P, sobre esa abertura, está a 10 cm de cada recta y a 8 cm del plano. Si A es el pie de P, ¿cuánto mide OA?',
      alternativas: ['12 cm', '6 cm', '6√3 cm', '4√3 cm', '3 cm'],
      figura: fig(dosRectas60()),
      datos: [D_3P, D_DREC, D_PIT, D_30],
      solucion: [p('Por las tres perpendiculares, desde el pie A la distancia a cada recta forma con PA un triángulo rectángulo de hipotenusa 10 cm. Las dos dan lo mismo:', [rq('10² − 8²'), ' = 6 cm']),
        p('A está a 6 cm de las dos rectas y dentro de la abertura de 60°: está en su bisectriz, que la parte en dos ángulos de 30°. En ese triángulo de 30° y 60°, los 6 cm están frente a 30°:', ['OA = 2 · 6 = ', dF('12 cm')]),
        p('6 cm es la distancia de A a cada recta; 6√3 cm es el otro cateto del triángulo notable; 4√3 cm pone los 6 cm frente a 60°, como si P estuviera sobre la abertura de 120°; 3 cm divide en vez de duplicar.')],
      respuesta: ['OA = ', dF('12 cm')] },
    { nivel: 3, titulo: 'El ángulo con el plano',
      enunciado: 'PA es perpendicular a un plano. AB es perpendicular a la recta ℓ del plano y mide 5 cm, y la distancia de P a ℓ es 10 cm. ¿Qué ángulo forma PB con el plano?',
      alternativas: ['30°', '60°', '53°', '37°', '45°'],
      datos: [D_3P, D_ANG, D_30],
      solucion: [p('PB es la distancia de P a ℓ, 10 cm, y su proyección sobre el plano es AB, 5 cm: la mitad.'),
        p('El cateto AB, mitad de la hipotenusa, está frente al ángulo de 30°, que queda en P. El ángulo con el plano está en B:', ['90° − 30° = ', dF('60°')]),
        p('30° es el ángulo en P, con la perpendicular; 45°, 37° y 53° son de otros triángulos notables.')],
      respuesta: ['Forma ', dF('60°')] },
  ];
  const PRED3 = 'Un foco está en la punta de un poste vertical de 12 m. El pie del poste está a 5 m del borde recto de una pista, medidos en perpendicular al borde. ¿A qué distancia está el foco del borde?';
  const MUNDO3 = {
    hecho: 'El agua de un techo baja derecho a la canaleta',
    parrafos: [
      'En un techo de calamina inclinado, la lluvia no baja en diagonal: cada gota corre por la línea de mayor pendiente y llega a la canaleta del borde formando un ángulo recto con ella. Por eso las ondas de la calamina se colocan en esa misma dirección.',
      'Aquí aparecen las tres perpendiculares del teorema, con la canaleta en el papel de recta horizontal del techo. Si desde la gota se baja una perpendicular al plano horizontal que pasa por la canaleta, y desde ese pie otra perpendicular a la canaleta, el camino de la gota es la tercera: el más corto y el más empinado.',
    ],
    pregunta: {
      texto: 'En la ladera plana de un cerro, un sendero va horizontal. ¿Por dónde baja el agua de lluvia que cae más arriba hasta llegar al sendero?',
      opciones: [
        { id: 'c', texto: 'En línea recta, hasta llegar al sendero en ángulo recto', correcta: true },
        { id: 'diag', texto: 'En diagonal, hacia un extremo del sendero', error: 'GE-ESP10', siFuera: 'Es cierto que el agua busca lo más bajo. Pero todo el sendero está a la misma altura: ningún extremo está más abajo, y la diagonal es más larga y menos empinada.' },
        { id: 'paralela', texto: 'Paralela al sendero', error: 'GE-ESP5', siFuera: 'Una recta de la ladera paralela al sendero también es horizontal. Por ella el agua no bajaría nada.' },
      ],
      porque: 'El camino más corto de un punto a una recta es el perpendicular, y por las tres perpendiculares ese camino es también el que más baja por cada metro.',
    },
    fuente: 'Junta de Agua y Suelos de Minnesota (BWSR), guía para delimitar cuencas: el agua baja en ángulo recto a las curvas de nivel.',
  };
  function resuelve3(s) {
    const r = azar(s + 900), [x, y, c] = r.de(TERNAS), [h, d] = s % 4 < 2 ? [x, y] : [y, x];
    if (s % 2 === 0) return {
      enunciado: `Un dron está quieto a ${h} m de altura. El punto del suelo que tiene justo debajo está a ${d} m de una carretera recta. ¿A qué distancia está el dron de la carretera?`,
      datos: [D_3P, D_DREC, D_PIT],
      dibujo: tresEj(`${h} m`, `${d} m`, '?', `Un dron P a ${h} m sobre su pie A; A está a ${d} m de la carretera ℓ, medidos por AB. PB lleva «?».`),
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia del dron a la carretera: el segmento más corto entre el dron y esa recta.' },
        { tipo: 'datos', texto: `El dron está a ${h} m del suelo, en la vertical de su pie. El pie está a ${d} m de la carretera, medidos en perpendicular a ella.` },
        { tipo: 'regla', texto: 'La vertical es perpendicular al suelo y el tramo del pie a la carretera es perpendicular a ella. Por las tres perpendiculares, el segmento del dron a ese punto también lo es.', ecuacion: junto([dO('PB'), '² = ', dI('PA'), '² + AB²']) },
        { tipo: 'cuentas', texto: 'La distancia pedida es la hipotenusa del triángulo PAB:', ecuacion: junto([rq(`${h}² + ${d}²`), ' = ', rq(`${c * c}`), ' = ', dF(`${c} m`)]) },
        { tipo: 'sentido', texto: `Sale ${c} m, más que la altura y más que los ${d} m del suelo. A cualquier otro punto de la carretera habría más distancia.` },
      ],
      respuesta: ['Está a ', dF(`${c} m`), ' de la carretera'],
    };
    return {
      enunciado: `Un foco cuelga a ${c} dm del borde recto de una mesa plana y a ${h} dm por encima de ella. ¿A qué distancia del borde está el punto de la mesa que queda justo debajo del foco?`,
      datos: [D_3P, D_DREC, D_PIT],
      dibujo: tresEj(`${h} dm`, '?', `${c} dm`, `Un foco P a ${h} dm sobre su pie A en la mesa y a ${c} dm del borde ℓ. AB lleva «?».`),
      pasos: [
        { tipo: 'pide', texto: 'Piden la distancia del pie del foco al borde: un tramo que está sobre la mesa.' },
        { tipo: 'datos', texto: `El foco está a ${h} dm de la mesa, medidos en perpendicular, y a ${c} dm del borde.` },
        { tipo: 'regla', texto: 'La distancia del foco al borde es perpendicular al borde. Por las tres perpendiculares, el tramo del pie a ese mismo punto del borde también lo es: es la distancia pedida.', ecuacion: junto([dO('PB'), '² = ', dI('PA'), '² + AB²']) },
        { tipo: 'cuentas', texto: 'El tramo de la mesa es un cateto: se restan los cuadrados.', ecuacion: junto([rq(`${c}² − ${h}²`), ' = ', rq(`${d * d}`), ' = ', dF(`${d} dm`)]) },
        { tipo: 'sentido', texto: `Sale ${d} dm, menos que los ${c} dm del foco al borde: el pie está más cerca del borde que el foco, que además está en alto.` },
      ],
      respuesta: ['Está a ', dF(`${d} dm`), ' del borde'],
    };
  }
  function casoBorde3(r) {
    const [x, y, c] = r.de(TERNAS), [h, d] = r() < 0.5 ? [x, y] : [y, x];
    return { pregunta: `Una cámara está en la punta de un poste vertical de ${h} m. El pie del poste está a ${d} m de una pared. ¿A qué distancia está la cámara de la línea donde la pared toca el piso?`,
      datos: [D_3P, D_DREC, D_PIT],
      opciones: ops(num(c, 'm'), [
        dis('alto', num(h, 'm'), 'GE-ESP5', `${h} m es la altura de la cámara sobre el piso. La línea de la pared está corrida ${d} m: la distancia a ella es mayor.`),
        dis('suma', num(h + d, 'm'), 'GE-ESP6', `Juntar la altura con los ${d} m del piso está bien, pero forman un ángulo recto: se suman sus cuadrados, no sus largos.`),
        dis('resta', aprox(Math.sqrt(Math.abs(h * h - d * d)), 'm'), 'GE-ESP6', 'Usar Pitágoras está bien, pero lo pedido es la hipotenusa: los cuadrados se suman.'),
        dis('piso', num(d, 'm'), 'GE-ESP5', `${d} m es la distancia del pie a la pared. La cámara está en alto, y su distancia es mayor.`),
      ]),
      solucion: { texto: 'Por las tres perpendiculares, la distancia es la hipotenusa.', ecuacion: junto([rq(`${h}² + ${d}²`), ' = ', dF(`${c} m`)]) } };
  }
  function casoPie3(r) {
    const [x, y, c] = r.de(TERNAS), [h, d] = r() < 0.5 ? [x, y] : [y, x];
    return { pregunta: `Un punto P está a ${c} cm de una recta ℓ de un plano y a ${h} cm del plano. ¿A qué distancia de ℓ está el pie de la perpendicular trazada desde P al plano?`,
      datos: [D_3P, D_DREC, D_PIT],
      opciones: ops(num(d, 'cm'), [
        dis('resta', num(c - h, 'cm'), 'GE-ESP6', 'Restar para hallar un cateto está bien, pero se restan los cuadrados y después se saca la raíz.'),
        dis('hip', aprox(Math.hypot(c, h), 'cm'), 'GE-ESP6', `Los ${c} cm ya son la hipotenusa: el pie está más cerca de ℓ que P, no más lejos.`),
        dis('igual', num(c, 'cm'), 'GE-ESP5', `${c} cm es la distancia desde P, que está en alto. El pie está en el plano y queda más cerca de ℓ.`),
      ]),
      solucion: { texto: 'El tramo del pie a ℓ es un cateto del triángulo.', ecuacion: junto([rq(`${c}² − ${h}²`), ' = ', dF(`${d} cm`)]) } };
  }
  const HIPS = [[6, 8, 3.6, 6], [6, 8, 6.4, 8], [6, 8, 14, 14.8], [12, 16, 7.2, 12], [12, 16, 12.8, 16], [9, 12, 5.4, 9], [9, 12, 9.6, 12], [15, 20, 9, 15], [15, 20, 5, 13], [15, 20, 16, 20]];
  function casoHip3(r) {
    const [b, c, h, x] = r.de(HIPS), hip = Math.hypot(b, c), alt = b * c / hip;
    return { pregunta: `ABC es un triángulo rectángulo en A con catetos de ${b} cm y ${c} cm. PA es perpendicular a su plano y mide ${f(h)} cm. ¿Qué distancia hay de P a la hipotenusa BC?`,
      datos: [D_3P, D_DREC, D_PIT, 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.'],
      opciones: ops(num(x, 'cm'), [
        dis('alt', num(alt, 'cm'), 'GE-ESP5', `${f(alt)} cm es la altura del triángulo, la distancia de A a BC. Falta subir hasta P con Pitágoras.`),
        dis('cat', aprox(Math.hypot(h, b), 'cm'), 'GE-ESP10', `Eso es PB, que une P con el vértice B. PB no corta a BC en ángulo recto: la distancia va al pie de la altura trazada desde A.`),
        dis('cat2', aprox(Math.hypot(h, c), 'cm'), 'GE-ESP10', `Eso es PC, que une P con el vértice C. PC no corta a BC en ángulo recto: la distancia va al pie de la altura trazada desde A.`),
        dis('suma', num(h + alt, 'cm'), 'GE-ESP6', `Hallar la altura de ${f(alt)} cm está bien, pero con PA forma un ángulo recto: se suman los cuadrados.`),
      ]),
      solucion: { texto: `Desde A, la perpendicular a BC es la altura AH del triángulo, y con PA forma un triángulo rectángulo:`, ecuacion: junto([`AH = ${b} · ${c} ÷ ${hip} = ${f(alt)} cm`, FL, rq(`${f(h)}² + ${f(alt)}²`), ' = ', dF(`${f(x)} cm`)]) } };
  }
  const ideaTres = {
    id: 'tres-perpendiculares',
    titulo: 'Teorema de las tres perpendiculares',
    pregunta: '¿Qué tan lejos está un foco del borde de la pista?',
    temas: ['Teorema de las tres perpendiculares'],
    pieza: GF,
    aprendizaje: 'Si PA es perpendicular al plano y AB a una recta suya, PB también lo es: es la distancia de P a esa recta.',
    actividad: 'Mover un punto por el borde de una pista hasta dejarlo lo más cerca del foco.',
    lee: {
      tarjetas: [
        { titulo: 'El foco y el borde', texto: 'Un poste de luz tiene su foco arriba y su pie en el piso, cerca del borde recto de una pista. El foco no está sobre el borde: está en alto y corrido hacia un lado.',
          pieza: GF, dibujo: fig(tres(4, 3, { B: false, lP: 'foco', lA: null, lL: 'borde', PA: 'poste', alt: 'Un poste de luz con su foco arriba, parado en el piso cerca del borde recto de una pista.' })) },
        { titulo: 'Distancia a una recta', texto: 'La distancia de un punto a una recta es el largo del segmento más corto que los une. En un plano, ese segmento es el perpendicular a la recta. En el espacio hay que encontrar a qué punto de la recta llega.' },
        { titulo: 'Qué mirar al jugar', texto: 'P es el foco, a 4 m de altura, y A es el pie del poste, a 3 m del borde ℓ. X es un punto que recorre el borde. Muévelo y mira cuánto mide PX y qué ángulo forma con el borde.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      consigna: 'El foco P está a 4 m de altura y su pie A, a 3 m del borde ℓ. X recorre el borde.',
      mision: { texto: 'Lleva X al punto del borde más cercano al foco.', logrado: v => v.t === 0,
        bien: 'Listo: ahí PX mide 5 m y corta el borde a 90°, igual que AX.' },
      voz: 'Mueve X por el borde y mira cuánto mide PX.',
      leyenda: [
        { s: 'P', t: 'el foco' }, { s: 'A', t: 'el pie del poste' }, { s: 'ℓ', t: 'el borde de la pista' }, { s: { v: 'c-o', t: 'X' }, t: 'un punto del borde' },
      ],
      controles: [{ id: 't', etiqueta: 'posición de X en el borde', min: -4, max: 4, paso: 1, inicio: 3, unidad: 'm', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: focoJ(v.t), estado: {} }),
      arrastres: [{ id: 'punto-x', etiqueta: 'punto X del borde', color: 'c-o',
        donde: v => enPantalla(focoJ(v.t), [XL, 0, Z3 + v.t * E3]),
        mover: (q, v) => ({ t: G.sobreRecta(focoJ(v.t), [XL, 0, Z3], [XL, 0, Z3 + E3], q) }) }],
      lectura: v => [junto(`PX ${casi(largoPX(v.t), 5) ? '=' : '≈'} ${f(largoPX(v.t))} m`), SEP, junto(`PX y ℓ forman ${casi(angPX(v.t), Math.round(angPX(v.t)), 1e-6) ? '' : '≈ '}${f(angPX(v.t), 0)}°`)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['El poste es perpendicular al piso.', '12² = 144 y 5² = 25.'],
      voz: 'Otro poste, más alto. Piensa en el punto más cercano.',
      opciones: [
        { id: 'c', texto: '13 m', correcta: true },
        { id: 'alto', texto: '12 m', error: 'GE-ESP5', siFuera: '12 m es la distancia del foco al piso, medida hacia abajo. El borde está corrido 5 m hacia un lado: el foco queda más lejos de él.' },
        { id: 'suma', texto: '17 m', error: 'GE-ESP6', siFuera: 'Juntar la altura con los 5 m está bien, pero 17 m es bajar por el poste y caminar al borde. La distancia va derecho, por la hipotenusa.' },
        { id: 'resta', texto: '≈ 10,91 m', error: 'GE-ESP6', siFuera: 'Usar los cuadrados está bien, pero restarlos da un cateto. La distancia del foco al borde es la hipotenusa: los cuadrados se suman.' },
      ],
      dibujo: fig(tres(4, 3, { PA: '12 m', AB: '5 m', PB: '?', escP: false, alt: 'Un foco P sobre un poste de 12 m; su pie A está a 5 m del borde ℓ. La distancia del foco al borde lleva «?».' })),
      revelar: fig(tres(4, 3, { PA: '12 m', AB: '5 m', PB: '13 m', alt: 'El segmento PB mide 13 m y es perpendicular al borde ℓ.' })),
      coincide: 'Coincide: el foco está a 13 m del borde, por el segmento que lo corta a 90°.',
      noCoincide: 'Revisemos: el punto más cercano del borde es el que está frente al pie. Con la altura de 12 m y los 5 m del piso, la hipotenusa mide 13 m.',
    },
    mira: {
      haz: ['Mide del pie al borde', 'Une el foco con ese punto', 'Marca el ángulo recto en B'],
      datos: tres(4, 3, { PA: '12 m', AB: '5 m', PB: '13 m', pasos: { b: 1, p: 2, e: 3 }, alt: 'PA perpendicular al piso, AB perpendicular al borde ℓ y PB, que también resulta perpendicular a ℓ.' }),
      voz: 'Dos perpendiculares dadas; la tercera sale sola.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primera perpendicular: el poste PA forma 90° con el piso.', ecuacion: junto([dI('PA'), ' ⊥ piso']) },
        { estado: { corte: 1 }, texto: 'Segunda: desde el pie A, el tramo AB llega al borde ℓ en ángulo recto. Es la distancia del pie al borde, 5 m.', ecuacion: junto(['AB ⊥ ℓ']) },
        { estado: { corte: 2 }, texto: 'Como en el juego, el punto del borde más cercano al foco es ese mismo B. PA forma 90° con AB, y el triángulo PAB da el largo de PB.', ecuacion: junto([dO('PB'), ' = ', rq('12² + 5²'), ' = 13 m']) },
        { estado: { corte: 3 }, texto: 'Tercera perpendicular: PB también corta el borde a 90°. Por eso PB es la distancia del foco al borde.', ecuacion: junto([dO('PB'), ' ⊥ ℓ']) },
      ],
    },
    regla: {
      texto: 'Si desde un punto P baja la perpendicular PA a un plano, y desde su pie A se traza AB perpendicular a una recta ℓ del plano, con B en ℓ, entonces PB también es perpendicular a ℓ. Por eso PB es la distancia de P a ℓ, y se calcula en el triángulo PAB, rectángulo en A.',
      ecuacion: [junto([dI('PA'), ' ⊥ plano', Y, 'AB ⊥ ℓ']), RL, junto(['→ ', dO('PB'), ' ⊥ ℓ']), RL, junto([dO('PB'), '² = ', dI('PA'), '² + AB²'])],
      condicion: 'PA es perpendicular al plano y AB a la recta, con B en ella; si AB llega a la recta inclinado, PB tampoco la corta a 90° y no es la distancia.',
      voz: 'Perpendicular al plano, perpendicular a la recta: PB también.',
      dibujo: fig(tres(4, 3, { alt: 'PA perpendicular al plano, AB perpendicular a la recta ℓ y PB perpendicular a ℓ.' })),
    },
    mundo: MUNDO3,
    resuelve: { generar: resuelve3 },
    ahoraTu: {
      voz: 'Ubica las dos perpendiculares; la tercera es la distancia.',
      generar(s) { return conCuatro([casoBorde3, casoPie3, casoHip3][s % 3], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ---------- Idea 4: ángulo diedro ----------
  // Cambia: la abertura de la laptop y el sesgo de los dos trazos · Permanece: la bisagra · Progresa: el ángulo entre los
  // trazos · Se reserva: la altura del borde de la pantalla (Predice) · Debe verse: solo los trazos perpendiculares a la
  // arista marcan la abertura completa.
  const entreTrazos = (al, s) => { const c = Math.cos(U.rad(s)) ** 2 * Math.cos(U.rad(al)) + Math.sin(U.rad(s)) ** 2; return U.grados(Math.acos(Math.max(-1, Math.min(1, c)))); };
  const laptop = (al, s) => diedro(al, { s, H: false, lP: null, lO: 'O', ang: `${f(entreTrazos(al, s), 0)}°`, alt: `Una laptop abierta ${al}°; desde un punto O de la bisagra salen dos trazos, uno por el teclado y otro por la pantalla, inclinados ${s}° respecto de la perpendicular a la bisagra: forman ${f(entreTrazos(al, s), 0)}°.` });
  const dieEj = (al, o) => fig(diedro(al, o));
  // Ejemplos de la idea 4. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): triángulos notables en la sección perpendicular a la
  // arista (30-60, 45-45, 37-53), 5-12-13 y 8-15-17; el ángulo entre dos diagonales de caras vecinas a 90° (60°).
  const EJ4 = [
    { nivel: 1, titulo: 'La tapa a 30°',
      enunciado: 'La tapa de una caja está abierta 30°. Un punto P del borde libre de la tapa está a 40 cm de la bisagra. ¿A qué distancia está P de la boca de la caja?',
      datos: [D_DIE, D_DCARA, D_30],
      figura: dieEj(30, { OP: '40 cm', PH: '?', alt: 'Un diedro de 30°: P está en una cara, a 40 cm de la arista; su distancia PH a la otra cara lleva «?».' }),
      solucion: [p('El segmento de P a la bisagra, perpendicular a ella, y su proyección forman el ángulo del diedro. La distancia pedida es el cateto frente a 30°:', ['40 ÷ 2 = ', dF('20 cm')])],
      respuesta: ['P está a ', dF('20 cm')] },
    { nivel: 1, titulo: 'Puerta entreabierta',
      enunciado: 'Una puerta de 90 cm de ancho está abierta 90° respecto de la pared donde están sus bisagras. ¿A qué distancia de esa pared queda el borde libre de la puerta?',
      datos: [D_DIE, D_DCARA],
      solucion: [p('Con un diedro de 90°, la puerta es perpendicular a la pared. El ancho de la puerta, que ya es perpendicular a la bisagra, es la distancia a la pared.')],
      respuesta: ['Queda a ', dF('90 cm')] },
    { nivel: 1, titulo: '¿Cómo se mide?',
      enunciado: 'Para medir la abertura de un libro, Rosa apoya el transportador en dos renglones cualesquiera, uno de cada hoja, que salen del lomo. ¿Mide bien el diedro?',
      datos: [D_DIE],
      solucion: [p('Solo si los dos renglones son perpendiculares al lomo. Con trazos inclinados respecto del lomo, el ángulo que marcan es otro: si los dos se inclinan hacia el mismo lado, es menor que la abertura del libro.')],
      respuesta: [dF('Solo'), ' si los dos son perpendiculares al lomo'] },
    { nivel: 1, titulo: 'Diedro de 45°',
      enunciado: 'Dos planos forman un diedro de 45°. Un punto P de uno de ellos está a 6√2 cm de la arista. ¿A qué distancia está del otro plano?',
      datos: [D_DIE, D_DCARA, D_45],
      solucion: [p('En la sección perpendicular a la arista aparece un triángulo de 45° y 45° con hipotenusa 6√2 cm. La distancia es un cateto:', ['k√2 = 6√2', FL, 'k = ', dF('6 cm')])],
      respuesta: ['Está a ', dF('6 cm')] },
    { nivel: 1, titulo: 'El pie sobre la otra cara',
      enunciado: 'En un diedro de 60°, P está en una cara, a 10 cm de la arista. H es el pie de la perpendicular desde P a la otra cara. ¿A qué distancia de la arista está H?',
      datos: [D_DIE, D_30],
      figura: dieEj(60, { OP: '10 cm', OH: '?', alt: 'Un diedro de 60°: P está a 10 cm de la arista, por OP; H es su pie en la otra cara. OH lleva «?».' }),
      solucion: [p('En el triángulo OHP, rectángulo en H, el ángulo en O es el diedro, 60°. OH está junto a ese ángulo: es el cateto frente a 30°, la mitad de la hipotenusa.', ['10 ÷ 2 = ', dF('5 cm')])],
      respuesta: ['OH = ', dF('5 cm')] },

    { nivel: 2, titulo: 'Laptop a 37°',
      enunciado: 'La pantalla de una laptop mide 20 cm desde la bisagra hasta su borde alto y está abierta 37° sobre el teclado. ¿A qué altura queda el borde alto y a qué distancia de la bisagra cae su proyección?',
      datos: [D_DIE, D_DCARA, D_37],
      solucion: [p('En la sección perpendicular a la bisagra, la pantalla es la hipotenusa:', ['5k = 20', FL, 'k = 4 cm']),
        p('La altura está frente a 37° y la proyección junto a él:', ['altura = 3 · 4 = ', dF('12 cm'), Y, 'proyección = 4 · 4 = ', dF('16 cm')])],
      respuesta: ['Altura ', dF('12 cm'), '; proyección a ', dF('16 cm')] },
    { nivel: 2, titulo: 'Hallar el diedro',
      enunciado: 'Un punto P de una cara de un diedro está a 18 cm de la arista y a 9 cm de la otra cara. ¿Cuánto mide el diedro, si es agudo?',
      datos: [D_DIE, D_DCARA, D_30],
      solucion: [p('En el triángulo de la sección, la hipotenusa mide 18 cm y el cateto frente al ángulo del diedro, 9 cm: la mitad.'),
        p('El cateto que es la mitad de la hipotenusa está frente a 30°:', ['diedro = ', dF('30°')])],
      respuesta: ['El diedro mide ', dF('30°')] },
    { nivel: 2, titulo: 'Punto entre dos paredes',
      enunciado: 'Dos paredes forman un diedro de 90°. Un clavo P está en el piso, a 5 dm de una pared y a 12 dm de la otra. ¿A qué distancia está P de la arista donde se juntan las paredes?',
      datos: [D_DCARA, D_PIT],
      solucion: [p('Las dos distancias a las paredes son perpendiculares entre sí, porque las paredes forman 90°. Con la distancia a la arista arman un triángulo rectángulo en el piso:', [rq('5² + 12²'), ' = ', dF('13 dm')])],
      respuesta: ['Está a ', dF('13 dm'), ' de la arista'] },
    { nivel: 2, titulo: 'Techo a un agua',
      enunciado: 'Un techo plano está inclinado 30° sobre la horizontal. Medido en perpendicular a su borde bajo, el techo tiene 6 m de largo. ¿Cuánto sube y cuánto avanza en horizontal?',
      datos: [D_DIE, D_30],
      solucion: [p('El techo y el plano horizontal forman un diedro de 30°, y el largo de 6 m es la hipotenusa de su sección:', ['2k = 6', FL, 'k = 3 m']),
        p('Sube el cateto frente a 30° y avanza el otro:', ['sube ', dF('3 m'), Y, 'avanza ', dF('3√3 m')])],
      respuesta: ['Sube ', dF('3 m'), ' y avanza ', dF('3√3 m')] },
    { nivel: 2, titulo: 'Diedro obtuso',
      enunciado: 'Una tapa está abierta 120° respecto de la boca de una caja. Un punto P de su borde libre está a 20 cm de la bisagra. ¿A qué altura está P sobre el plano de la boca?',
      datos: [D_DIE, D_DCARA, D_30, 'Un ángulo de 120° y uno de 60° suman 180°.'],
      solucion: [p('Con más de 90°, el pie de P cae en la prolongación de la boca, al otro lado de la bisagra. Ahí el triángulo tiene en la bisagra lo que le falta a 120° para 180°:', ['180° − 120° = 60°']),
        p('La altura está frente a 60°:', ['2k = 20', FL, 'k√3 = ', dF('10√3 cm')])],
      respuesta: ['Está a ', dF('10√3 cm'), ', unos 17,32 cm'] },

    { nivel: 3, titulo: 'Diagonales en dos caras',
      enunciado: 'Dos caras cuadradas de un cubo comparten una arista. Desde un extremo de esa arista se traza la diagonal de cada cara. ¿Qué ángulo forman las dos diagonales?',
      alternativas: ['45°', '90°', '120°', '75°', '60°'],
      datos: [D_DIAG, D_EQUI],
      solucion: [p('Las dos diagonales miden a√2. El segmento que une sus otros extremos es la diagonal de una tercera cara, y también mide a√2.'),
        p('El triángulo tiene sus tres lados iguales: es equilátero, y el ángulo pedido mide ', [dF('60°')]),
        p('90° es el diedro entre las caras, que se mide con trazos perpendiculares a la arista; 45° es el ángulo de cada diagonal con la arista; 120° es lo que le falta a 60° para 180°; 75° sale de medir el dibujo, que en perspectiva deforma los ángulos.')],
      respuesta: ['Forman ', dF('60°')] },
    { nivel: 3, titulo: 'Punto dentro del diedro',
      enunciado: 'Un punto P está dentro de un diedro de 90°, a 8 cm de una cara y a 15 cm de la otra. ¿A qué distancia está de la arista?',
      alternativas: ['17 cm', '23 cm', '7 cm', '≈ 12,69 cm', '11,5 cm'],
      datos: [D_DCARA, D_PIT],
      solucion: [p('Las perpendiculares de P a las dos caras forman 90° entre sí, y con la arista cierran un rectángulo en la sección. La distancia a la arista es su diagonal:', [rq('8² + 15²'), ' = ', rq('289'), ' = ', dF('17 cm')]),
        p('23 cm suma los largos; 7 cm los resta; 12,69 cm resta los cuadrados; 11,5 cm promedia.')],
      respuesta: ['Está a ', dF('17 cm')] },
    { nivel: 3, titulo: 'Dos puntos de una cara',
      enunciado: 'En una cara de un diedro de 30°, A está a 6 cm de la arista y B, a 14 cm. ¿Cuánto más lejos de la otra cara está B que A?',
      alternativas: ['8 cm', '4 cm', '4√3 cm', '10 cm', '7 cm'],
      datos: [D_DIE, D_DCARA, D_30],
      solucion: [p('Cada distancia a la otra cara es el cateto frente a 30° de su triángulo: la mitad de la distancia a la arista.', ['6 ÷ 2 = 3 cm', Y, '14 ÷ 2 = 7 cm']),
        p('La diferencia:', ['7 − 3 = ', dF('4 cm')]),
        p('8 cm resta las distancias a la arista; 4√3 cm usa el otro cateto; 10 cm suma; 7 cm es solo la de B.')],
      respuesta: ['B está ', dF('4 cm'), ' más lejos'] },
    { nivel: 3, titulo: 'Rectángulo doblado',
      enunciado: 'Una cartulina rectangular ABCD, con AB = 12 cm y BC = 10 cm, se dobla por la recta que une los puntos medios de AB y CD hasta formar un diedro de 90°. ¿Cuánto mide ahora el segmento AB?',
      alternativas: ['12 cm', '6 cm', '6√2 cm', '6√3 cm', '2√61 cm'],
      datos: [D_DIE, D_PIT, D_45],
      figura: dieEj(90, { H: false, ang: null, r: 2.6, lO: 'M', lP: 'A', OP: '6 cm', palabras: [[[3.05, 0.25, 0.6], 'B']], alt: 'La cartulina doblada a 90°: M es el punto medio de AB, sobre el doblez; MA está en una cara y MB en la otra, de 6 cm cada uno.' }),
      solucion: [p('Sea M el punto medio de AB, que queda sobre el doblez. El doblez deja a cada lado media cartulina. Los tramos MA y MB, de 6 cm cada uno, son perpendiculares al doblez: forman el ángulo plano, de 90°.'),
        p('A, M y B forman un triángulo rectángulo de catetos iguales:', ['AB = ', dF('6√2 cm')]),
        p('12 cm es AB antes de doblar; 6 cm es un solo tramo; 6√3 cm sería con un diedro de 120°; 2√61 cm es la diagonal AC de la cartulina sin doblar.')],
      respuesta: ['AB = ', dF('6√2 cm')] },
    { nivel: 3, titulo: 'Cumbrera de un techo',
      enunciado: 'Las dos aguas de un techo forman un diedro de 120° en la cumbrera. Cada agua mide 4 m desde la cumbrera hasta su borde bajo, en perpendicular. ¿Qué distancia hay entre los dos bordes bajos?',
      alternativas: ['8 m', '4 m', '4√2 m', '4√3 m', '2√3 m'],
      datos: [D_DIE, D_30],
      solucion: [p('La sección perpendicular a la cumbrera es un triángulo isósceles de lados 4 m y ángulo de 120°. Su altura lo parte en dos triángulos de 30° y 60° con hipotenusa 4 m.'),
        p('Media distancia es el cateto frente a 60°:', ['2√3 m', FL, '2 · 2√3 = ', dF('4√3 m')]),
        p('8 m suma las dos aguas; 4 m supone un triángulo equilátero; 4√2 m supone un diedro de 90°; 2√3 m es solo la mitad.')],
      respuesta: ['Hay ', dF('4√3 m'), ', unos 6,93 m'] },
  ];
  // La laptop de la predicción, a 30°, se ve chata: una vista más cerrada la agranda y deja sitio a los rótulos.
  const V30 = { x: [-1.4, 3.6], y: [-1.5, 2.2] };
  const PRED4 = 'Una laptop está abierta 30°: el diedro entre pantalla y teclado. El borde alto de la pantalla está a 24 cm de la bisagra. ¿A qué altura queda sobre el teclado? El dibujo no está a escala.';
  const MUNDO4 = {
    hecho: 'Los paneles solares se inclinan según la latitud',
    parrafos: [
      'Un panel solar rinde más cuando los rayos del sol le llegan de frente. Por eso no se pone echado en el techo: se levanta por un borde hasta formar con el piso un diedro parecido a la latitud del lugar, que en Puno es de unos 16°.',
      'Esa inclinación es un ángulo diedro, y los instaladores la miden como manda la regla: con un nivel apoyado en perpendicular al borde que queda abajo. Si lo apoyaran en diagonal sobre el panel, leerían un ángulo menor y lo dejarían más parado de la cuenta.',
    ],
    pregunta: {
      texto: 'Un panel de 2 m, medido en perpendicular a su borde apoyado, está inclinado 37°. El triángulo de 37° y 53° tiene lados 3k, 4k y 5k (3k frente a 37°). ¿A qué altura queda su borde alto?',
      opciones: [
        { id: 'c', texto: '1,2 m', correcta: true },
        { id: 'otro', texto: '1,6 m', error: 'GE-ESP7', siFuera: 'Usar el triángulo de 37° y 53° está bien, pero 1,6 m es el cateto junto al ángulo: lo que el panel avanza en horizontal. La altura está frente a 37°.' },
        { id: 'igual', texto: '2 m', error: 'GE-ESP8', siFuera: '2 m es el largo del panel, la distancia de su borde alto al borde apoyado. La altura se mide en perpendicular al piso y es menor.' },
        { id: 'prop', texto: '≈ 0,82 m', error: 'GE-ESP7', siFuera: 'Eso reparte los 2 m en proporción a 37° de 90°. La altura no crece así con el ángulo: sale de los lados del triángulo notable.' },
      ],
      porque: 'En la sección perpendicular al borde apoyado, el panel es la hipotenusa, 5k, de 2 m: k vale 0,4 m. La altura está frente a 37° y es 3k, 1,2 m.',
    },
    fuente: 'Regla práctica de las instalaciones fotovoltaicas fijas: inclinación cercana a la latitud del lugar (Puno, 15,8° S), mirando al norte.',
  };
  function casoDie(r, ths) { const th = r.de(ths), L = (th === 37 || th === 53 ? 5 : 2) * r.ent(2, 12), [op, ad] = CAT[th](L); return { th, L, op, ad }; }
  function resuelve4(s) {
    const r = azar(s + 900), c = casoDie(r, [30, 60, 37, 53]), alt = s % 2 === 0, [bien, otro] = alt ? [c.op, c.ad] : [c.ad, c.op];
    return {
      enunciado: alt ? `La tapa de un baúl está abierta ${c.th}°. Su borde libre está a ${c.L} cm de la bisagra. ¿A qué altura queda ese borde sobre la boca del baúl?`
        : `Una rampa plana forma un diedro de ${c.th}° con el piso y mide ${c.L} dm desde su borde apoyado hasta su borde alto. ¿A qué distancia del borde apoyado cae la proyección del borde alto?`,
      datos: [D_DIE, D_DCARA, dato30(c.th)],
      dibujo: dieEj(c.th, { OP: `${c.L} ${alt ? 'cm' : 'dm'}`, [alt ? 'PH' : 'OH']: '?', alt: `Un diedro de ${c.th}°: P está a ${c.L} de la arista; ${alt ? 'su distancia PH a la otra cara' : 'la distancia OH de la arista al pie H'} lleva «?».` }),
      pasos: [
        { tipo: 'pide', texto: alt ? 'Piden la altura del borde libre: su distancia al plano de la boca, medida en perpendicular.' : 'Piden a qué distancia de la arista cae el pie de la perpendicular que baja del borde alto.' },
        { tipo: 'datos', texto: `El diedro mide ${c.th}°. El borde está a ${c.L} ${alt ? 'cm' : 'dm'} de la arista, medidos en perpendicular a ella.` },
        { tipo: 'regla', texto: 'El diedro se mide en la sección perpendicular a la arista. Ahí, el punto P, su pie H en la otra cara y el punto O de la arista forman un triángulo rectángulo con el ángulo del diedro en O.', ecuacion: junto([dO('OP'), '² = OH² + ', dI('PH'), '²']) },
        { tipo: 'cuentas', texto: `En el triángulo notable de ${c.th}°, lo pedido es el cateto que está ${alt ? 'frente a' : 'junto a'} ese ángulo:`, ecuacion: junto([dF(`${rz(bien[0], bien[1])} ${alt ? 'cm' : 'dm'}`)]) },
        { tipo: 'sentido', texto: `El otro cateto mide ${rz(otro[0], otro[1])} ${alt ? 'cm' : 'dm'}. Los dos son menores que ${c.L}, la hipotenusa.` },
      ],
      respuesta: [dF(`${rz(bien[0], bien[1])} ${alt ? 'cm' : 'dm'}`)],
    };
  }
  function casoTapa4(r) {
    const c = casoDie(r, [30, 60, 37, 53]);
    return { pregunta: `La tapa de una caja está abierta ${c.th}°. Un punto P de su borde libre está a ${c.L} cm de la bisagra. ¿A qué distancia está P del plano de la boca de la caja?`,
      datos: [D_DIE, D_DCARA, dato30(c.th)],
      opciones: ops(med(c.op[0], c.op[1], 'cm'), [
        dis('otro', med(c.ad[0], c.ad[1], 'cm'), 'GE-ESP7', `Usar el triángulo notable está bien, pero ${rz(c.ad[0], c.ad[1])} cm es el cateto junto al ángulo: la distancia de la bisagra al pie de P. La altura está frente a ${c.th}°.`),
        dis('arista', num(c.L, 'cm'), 'GE-ESP8', `${c.L} cm es la distancia de P a la bisagra, medida sobre la tapa. La distancia al plano de la boca baja en perpendicular y es menor.`),
        dis('prop', aprox(c.L * c.th / 90, 'cm'), 'GE-ESP7', `Eso reparte los ${c.L} cm en proporción a ${c.th}° de 90°. La distancia sale de los lados del triángulo notable, no de una regla de tres.`),
        dis('mitad', num(c.L / 2, 'cm'), 'GE-ESP7', `La mitad de la hipotenusa es el cateto frente a 30°. Aquí el diedro mide ${c.th}°.`),
      ]),
      solucion: { texto: `En la sección perpendicular a la bisagra, P está frente al ángulo de ${c.th}°.`, ecuacion: junto([dF(`${rz(c.op[0], c.op[1])} cm`)]) } };
  }
  function casoArista4(r) {
    const [x, y, z] = r.de(TERNAS);
    return { pregunta: `Dos paredes forman un diedro de 90°. Un punto P del piso está a ${x} dm de una pared y a ${y} dm de la otra. ¿A qué distancia está P de la arista donde se juntan las paredes?`,
      datos: [D_DCARA, D_PIT],
      opciones: ops(num(z, 'dm'), [
        dis('suma', num(x + y, 'dm'), 'GE-ESP6', 'Juntar las dos distancias está bien, pero forman un ángulo recto: se suman sus cuadrados, no sus largos.'),
        dis('mayor', num(Math.max(x, y), 'dm'), 'GE-ESP8', `${Math.max(x, y)} dm es la distancia a una pared. La arista está más lejos que cualquiera de las dos paredes.`),
        dis('resta', aprox(Math.sqrt(Math.abs(x * x - y * y)), 'dm'), 'GE-ESP6', 'Usar Pitágoras está bien, pero la distancia a la arista es la hipotenusa: los cuadrados se suman.'),
        dis('prom', num((x + y) / 2, 'dm'), 'GE-ESP8', 'El promedio de las dos distancias no mide nada en la figura. La distancia a la arista es la diagonal del rectángulo que forman.'),
      ]),
      solucion: { texto: 'Las dos distancias forman 90°; la distancia a la arista es la hipotenusa.', ecuacion: junto([rq(`${x}² + ${y}²`), ' = ', dF(`${z} dm`)]) } };
  }
  function casoDiedro4(r) {
    const [th, k] = r.de([[30, 1], [60, 3], [45, 2]]), m = r.ent(2, 9), L = 2 * m, dist = th === 30 ? [m, 1] : th === 60 ? [m, 3] : [m, 2], Lt = th === 45 ? `${rz(m, 2)}` : `${L}`;
    const hip = th === 45 ? `${m}√2`.replace(/^1√/, '√') : `${L}`, d = th === 45 ? [m, 1] : dist;
    return { pregunta: `Un punto de una cara de un diedro agudo está a ${hip} cm de la arista y a ${rz(d[0], d[1])} cm de la otra cara. ¿Cuánto mide el diedro?`,
      datos: [D_DIE, D_DCARA, D_30, D_45],
      opciones: ops({ valor: th, texto: `${th}°` }, [
        dis('comp', { valor: 90 - th, texto: `${90 - th}°` }, 'GE-ESP7', 'Reconocer el triángulo notable está bien, pero ese es el otro ángulo agudo. El diedro está frente a la distancia a la otra cara.'),
        dis('a', { valor: th === 45 ? 30 : 45, texto: `${th === 45 ? 30 : 45}°` }, 'GE-ESP7', 'Compara los dos lados con los del triángulo notable: la razón entre el cateto y la hipotenusa no es la de ese ángulo.'),
        dis('recto', { valor: 90, texto: '90°' }, 'GE-ESP8', 'Con 90°, el punto estaría a la misma distancia de la arista y de la otra cara. Aquí la distancia a la cara es menor.'),
        dis('b', { valor: th === 60 ? 37 : 53, texto: `${th === 60 ? 37 : 53}°` }, 'GE-ESP7', 'El triángulo de 37° y 53° tiene lados 3k, 4k y 5k. Los de este no guardan esa proporción.'),
      ]),
      solucion: { texto: `Hipotenusa ${hip} cm y cateto opuesto ${rz(d[0], d[1])} cm: es el triángulo notable de ${th}°.`, ecuacion: junto(['diedro = ', dF(`${th}°`)]) } };
  }
  const ideaDiedro = {
    id: 'diedro',
    titulo: 'Ángulo diedro',
    pregunta: '¿Cómo se mide la abertura de una laptop?',
    temas: ['Ángulo diedro'],
    pieza: GF,
    aprendizaje: 'Un diedro se mide con dos rayos perpendiculares a la arista, uno en cada cara; con trazos inclinados sale otro ángulo.',
    actividad: 'Abrir una laptop y girar dos trazos, uno en el teclado y otro en la pantalla.',
    lee: {
      tarjetas: [
        { titulo: 'Una laptop abierta', texto: 'El teclado y la pantalla de una laptop son dos caras planas unidas por la bisagra. Al abrirla, la pantalla gira alrededor de la bisagra y se separa del teclado.',
          pieza: GF, dibujo: fig(diedro(110, { H: false, ang: null, lO: null, lP: null, esc: false, palabras: [[[2.2, 0.35, 1.2], 'teclado'], [[-0.9, 2.9, -0.4], 'pantalla'], [[-0.55, -0.45, 1.6], 'bisagra']], alt: 'Una laptop abierta: el teclado, la pantalla y la bisagra que los une.' })) },
        { titulo: 'Diedro y arista', texto: 'Dos caras planas que comparten una recta forman un diedro. La recta común se llama arista: en la laptop es la bisagra. La medida del diedro dice cuánto se abrieron las caras.' },
        { titulo: 'Qué mirar al jugar', texto: 'Desde un punto O de la bisagra salen dos trazos, uno por el teclado y otro por la pantalla. Puedes abrir la laptop y también inclinar los dos trazos hacia el mismo lado: con 0°, los dos son perpendiculares a la bisagra. Compara el ángulo entre los trazos con la abertura.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      consigna: 'Una laptop abierta. Desde O, en la bisagra, salen dos trazos: uno por el teclado y otro por la pantalla.',
      mision: { texto: 'Gira los trazos hasta que marquen la abertura completa de la laptop.', logrado: v => v.s === 0,
        bien: 'Listo: perpendiculares a la bisagra, los trazos marcan toda la abertura.' },
      voz: 'Gira los trazos y compara con la abertura.',
      leyenda: [{ s: 'O', t: 'un punto de la bisagra' }, { s: { v: 'c-o', t: 'trazo naranja' }, t: 'el que va por la pantalla' }, { s: 'trazo negro', t: 'el que va por el teclado' }],
      controles: [{ id: 'al', etiqueta: 'abertura de la laptop', min: 60, max: 120, paso: 30, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' },
        { id: 's', etiqueta: 'inclinación de los trazos', min: 0, max: 60, paso: 15, inicio: 45, unidad: '°', decimales: 0 }],
      dibujo: v => ({ datos: laptop(v.al, v.s), estado: {} }),
      lectura: v => [junto(`abertura: ${v.al}°`), SEP, junto(`entre los trazos: ${v.s === 0 || casi(entreTrazos(v.al, v.s), Math.round(entreTrazos(v.al, v.s)), 1e-6) ? '' : '≈ '}${f(entreTrazos(v.al, v.s), 0)}°`)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: [D_30, '√3 ≈ 1,732'],
      voz: 'La altura se mide en perpendicular al teclado.',
      opciones: [
        { id: 'c', texto: '12 cm', correcta: true },
        { id: 'otro', texto: '≈ 20,78 cm', error: 'GE-ESP7', siFuera: 'Usar el triángulo de 30° y 60° está bien, pero 20,78 cm es el cateto junto al ángulo: lo que la pantalla avanza sobre el teclado. La altura está frente a 30°.' },
        { id: 'arista', texto: '24 cm', error: 'GE-ESP8', siFuera: '24 cm es la distancia del borde a la bisagra, medida sobre la pantalla. La altura baja en perpendicular al teclado y es menor.' },
        { id: 'prop', texto: '8 cm', error: 'GE-ESP7', siFuera: 'Es cierto que 30° es la tercera parte de 90°, pero la altura no se reparte así: 8 cm sale de una regla de tres que aquí no vale.' },
      ],
      dibujo: fig(diedro(50, { ang: '30°', r: 2.6, OP: '24 cm', PH: '?', lO: null, lH: null, lP: null, alt: 'Una laptop abierta 30°, dibujada más abierta (no a escala): el borde alto de la pantalla está a 24 cm de la bisagra; su altura sobre el teclado lleva «?».' })),
      revelar: fig(diedro(30, { vista: V30, r: 3, OP: '24 cm', PH: '12 cm', alt: 'La altura del borde de la pantalla mide 12 cm: es el cateto frente a 30° de un triángulo de hipotenusa 24 cm.' })),
      coincide: 'Coincide: la altura es el cateto frente a 30°, la mitad de 24 cm.',
      noCoincide: 'Revisemos: en la sección perpendicular a la bisagra hay un triángulo rectángulo con 30° en la bisagra e hipotenusa de 24 cm. La altura está frente a 30°: 12 cm.',
    },
    mira: {
      haz: ['Traza el rayo del teclado', 'Baja la plomada desde P', 'Mide la altura PH'],
      datos: diedro(30, { vista: V30, r: 3, OP: '24 cm', PH: '12 cm', pasos: { a: 1, h: 2 }, alt: 'La sección perpendicular a la bisagra: OP de 24 cm, el ángulo de 30° en O y la altura PH de 12 cm.' }),
      voz: 'El diedro vive en la sección perpendicular a la arista.',
      pasos: [
        { estado: { corte: 0 }, texto: 'P es un punto del borde alto de la pantalla. OP va por la pantalla, perpendicular a la bisagra, y mide 24 cm.', ecuacion: junto([dO('OP'), ' = 24 cm']) },
        { estado: { corte: 1 }, texto: 'Por el teclado sale de O otro rayo perpendicular a la bisagra. El ángulo entre los dos rayos es el ángulo plano del diedro: la abertura.', ecuacion: junto([dH('α'), ' = 30°']) },
        { estado: { corte: 2 }, texto: 'Desde P baja la perpendicular al teclado hasta H, que cae sobre ese rayo. El triángulo OHP es rectángulo en H.', ecuacion: junto([dI('PH'), ' ⊥ teclado']) },
        { estado: { corte: 2 }, texto: 'La altura PH está frente al ángulo de 30°: mide la mitad de la hipotenusa OP.', ecuacion: junto([dI('PH'), ' = 24 ÷ 2 = 12 cm']) },
      ],
    },
    regla: {
      texto: 'Un diedro son dos caras planas que comparten una recta, su arista. Se mide con su ángulo plano: desde un punto O de la arista, un rayo en cada cara, los dos perpendiculares a ella. Si OP es uno de esos rayos y H es el pie de P en la otra cara, el triángulo OHP es rectángulo en H.',
      ecuacion: [junto([dH('α'), ' = ángulo entre ', dO('OP'), ' y OH']), RL, junto([dO('OP'), '² = OH² + ', dI('PH'), '²'])],
      condicion: 'los dos rayos son perpendiculares a la arista; con trazos inclinados sale otro ángulo, menor si los dos se inclinan hacia el mismo lado, como en el juego. Si el diedro pasa de 90°, H cae en la prolongación de la otra cara.',
      voz: 'Dos rayos perpendiculares a la arista.',
      dibujo: fig(diedro(50, { ang: 'α', alt: 'Un diedro de medida α: OP y OH son perpendiculares a la arista, y PH es perpendicular a la otra cara.', OH: '' })),
    },
    mundo: MUNDO4,
    resuelve: { generar: resuelve4 },
    ahoraTu: {
      voz: 'Busca la sección perpendicular a la arista.',
      generar(s) { return conCuatro([casoTapa4, casoArista4, casoDiedro4][s % 3], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ---------- Idea 5: rectas cruzadas: ángulo y distancia ----------
  // Cambia: el giro y la altura del puente · Permanece: la pista · Progresa: de cortarse a cruzarse ·
  // Se reserva: el cubo (Predice) · Debe verse: dos rectas cruzadas tienen ángulo (con la sombra) y distancia (la vertical común).
  const pista = (phi, h) => puente(phi, h, { MN: h >= 2 ? `${h} m` : undefined });
  const estado5 = v => (v.h === 0 ? (v.phi === 0 ? 'una encima de la otra' : `se cortan y forman ${v.phi}°`) : v.phi === 0 ? `paralelas, a ${v.h} m` : `se cruzan: forman ${v.phi}°, a ${v.h} m`);
  const V1 = vert();
  const cuboEj = (o) => fig(caja(o));
  const NAR = { color: 'o' }, TUR = { color: 'i' };
  // Ejemplos de la idea 5. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): en el cubo ABCD-EFGH de arista a, AE y
  // BC a distancia a; AE y BD a a√2/2; AC y FH a distancia a y 90°; AB y EG a 45°; AC y BG... (60°); AF y CH a 90°.
  const EJ5 = [
    { nivel: 1, titulo: '¿Paralelas, secantes o cruzadas?',
      enunciado: 'En un cubo ABCD-EFGH, con E encima de A, ¿cómo son entre sí las rectas AB y CG?',
      datos: ['Dos rectas cruzadas no se cortan ni son paralelas: no están en un mismo plano.'],
      figura: cuboEj({ segs: [['A', 'B', NAR], ['C', 'G', {}]], alt: 'Un cubo ABCD-EFGH con las aristas AB y CG resaltadas.' }),
      solucion: [p('AB está en la base y CG sube desde C, que no está en la recta AB: no se cortan. Tampoco son paralelas, porque una es horizontal y la otra vertical.')],
      respuesta: ['Son ', dF('rectas cruzadas')] },
    { nivel: 1, titulo: 'Ángulo entre dos aristas',
      enunciado: 'En un cubo ABCD-EFGH, ¿qué ángulo forman las rectas cruzadas AB y CG?',
      datos: [D_CRUZ_A],
      figura: cuboEj({ segs: [['A', 'B', NAR], ['C', 'G', {}], ['B', 'F', { discontinua: true }]], alt: 'Un cubo con las aristas AB y CG resaltadas, y la arista BF, paralela a CG, punteada.' }),
      solucion: [p('La arista BF es paralela a CG y corta a AB en B. El ángulo entre AB y BF es el de una cara cuadrada:', [dH('φ'), ' = ', dF('90°')])],
      respuesta: ['Forman ', dF('90°')] },
    { nivel: 1, titulo: 'Distancia entre dos aristas',
      enunciado: 'En un cubo ABCD-EFGH de 5 cm de arista, ¿qué distancia hay entre las rectas cruzadas AB y CG?',
      datos: [D_CRUZ_D],
      figura: cuboEj({ segs: [['A', 'B', NAR], ['C', 'G', {}]], alt: 'Un cubo con las aristas AB y CG resaltadas.' }),
      solucion: [p('La arista BC toca a AB en B y a CG en C, y es perpendicular a las dos: es la perpendicular común.', ['d = BC = ', dF('5 cm')])],
      respuesta: ['d = ', dF('5 cm')] },
    { nivel: 1, titulo: 'El puente y la pista',
      enunciado: 'Un puente recto pasa a 6 m sobre una pista recta y horizontal; visto desde arriba, la cruza a 70°. ¿Qué ángulo y qué distancia hay entre las dos rectas?',
      datos: [D_CRUZ_A, D_CRUZ_D],
      solucion: [p('La sombra del puente en el piso es paralela al puente y corta a la pista a 70°: ese es el ángulo. La vertical en el cruce es perpendicular a las dos: mide la distancia.')],
      respuesta: [dF('70°'), ' y ', dF('6 m')] },
    { nivel: 1, titulo: 'Arista y diagonal de arriba',
      enunciado: 'En un cubo ABCD-EFGH, ¿qué ángulo forman las rectas cruzadas AB y EG?',
      datos: [D_CRUZ_A, 'La diagonal de un cuadrado forma 45° con sus lados.'],
      solucion: [p('La diagonal AC de la base es paralela a EG y corta a AB en A. El ángulo entre un lado y la diagonal de un cuadrado mide ', [dF('45°')])],
      respuesta: ['Forman ', dF('45°')] },

    { nivel: 2, titulo: 'Arista y diagonal de la base',
      enunciado: 'En un cubo ABCD-EFGH de 6 cm de arista, ¿qué distancia hay entre la arista AE y la diagonal BD de la base?',
      datos: [D_CRUZ_D, D_DIAG, D_PERP],
      figura: cuboEj({ segs: [['A', 'E', NAR], ['B', 'D', {}], ['A', 'O', Object.assign({ texto: '?' }, TUR)]], pts: [{ id: 'O', pos: [0, -1, 0], rotulo: 'O', lado: 60 }], alt: 'Un cubo con la arista AE, la diagonal BD de la base y el segmento AO, que va de A al centro O de la base y lleva «?».' }),
      solucion: [p('AE es perpendicular a la base, así que forma 90° con AO. Y AO, media diagonal, es perpendicular a la otra diagonal, BD. AO es la perpendicular común:', ['AO = 6√2 ÷ 2 = ', dF('3√2 cm')])],
      respuesta: ['d = ', dF('3√2 cm'), ', unos 4,24 cm'] },
    { nivel: 2, titulo: 'Diagonales de caras opuestas',
      enunciado: 'En un cubo ABCD-EFGH de 7 cm de arista, ¿qué ángulo y qué distancia hay entre la diagonal AC de la base y la diagonal FH de la cara de arriba?',
      datos: [D_CRUZ_A, D_CRUZ_D, D_DIAG],
      solucion: [p('BD es paralela a FH y corta a AC en el centro de la base: las diagonales de un cuadrado forman 90°.'),
        p('El segmento que une los centros de las dos caras es vertical: perpendicular a AC y a FH. Mide una arista:', ['d = ', dF('7 cm')])],
      respuesta: [dF('90°'), ' y ', dF('7 cm')] },
    { nivel: 2, titulo: 'Diagonales de caras vecinas',
      enunciado: 'En un cubo ABCD-EFGH, ¿qué ángulo forman las rectas cruzadas AC y BG?',
      datos: [D_CRUZ_A, D_DIAG, D_EQUI],
      figura: cuboEj({ segs: [['A', 'C', {}], ['B', 'G', NAR], ['A', 'H', { discontinua: true, grosor: 'contorno' }], ['H', 'C', { discontinua: true, grosor: 'contorno' }]], alt: 'Un cubo con la diagonal AC de la base, la diagonal BG de una cara lateral y, punteadas, AH (paralela a BG) y HC.' }),
      solucion: [p('AH es paralela a BG y corta a AC en A. El ángulo pedido es el que forman AC y AH.'),
        p('AC, AH y HC son diagonales de tres caras: miden lo mismo. El triángulo ACH es equilátero:', [dH('φ'), ' = ', dF('60°')])],
      respuesta: ['Forman ', dF('60°')] },
    { nivel: 2, titulo: 'Dos cables a distinta altura',
      enunciado: 'Un cable recto y horizontal pasa a 9 m del piso. Otro, también horizontal, pasa a 5 m y lo cruza por debajo, a 30° visto desde arriba. ¿Qué distancia hay entre los dos cables?',
      datos: [D_CRUZ_D],
      solucion: [p('Los dos cables son horizontales: la vertical en el cruce es perpendicular a ambos. El ángulo de 30° no cambia esa distancia.', ['9 − 5 = ', dF('4 m')])],
      respuesta: ['Hay ', dF('4 m')] },
    { nivel: 2, titulo: 'Arista y diagonal de una cara',
      enunciado: 'En un cubo ABCD-EFGH de 8 cm de arista, ¿qué distancia hay entre la arista AB y la diagonal EG de la cara de arriba?',
      datos: [D_CRUZ_D, D_PERP],
      solucion: [p('AB está en la base y EG en la cara de arriba: dos planos paralelos separados una arista. La arista AE es perpendicular a los dos planos, toca a AB en A y a EG en E.', ['d = AE = ', dF('8 cm')])],
      respuesta: ['d = ', dF('8 cm')] },

    { nivel: 3, titulo: 'Varillas de un armazón',
      enunciado: 'Un armazón tiene forma de cubo ABCD-EFGH. Se sueldan dos varillas: una de A a F y otra de B a G. ¿Qué ángulo forman las rectas AF y BG?',
      alternativas: ['90°', '45°', '30°', '120°', '60°'],
      datos: [D_CRUZ_A, D_DIAG, D_EQUI],
      solucion: [p('AH es paralela a BG y corta a AF en A. El triángulo AFH tiene por lados tres diagonales de caras: AF, AH y FH.'),
        p('Es equilátero, y el ángulo en A mide ', [dF('60°')]),
        p('90° confunde las caras, que sí son perpendiculares, con sus diagonales; 45° es el ángulo de una diagonal con una arista; 30° y 120° salen de medir el dibujo, que en perspectiva deforma los ángulos.')],
      respuesta: ['Forman ', dF('60°')] },
    { nivel: 3, titulo: 'Diagonal del cubo y arista',
      enunciado: 'En un cubo ABCD-EFGH de 10 cm de arista, ¿qué distancia hay entre la diagonal AG del cubo y la arista BF?',
      alternativas: ['5√2 cm', '10 cm', '5 cm', '10√2 cm', '5√3 cm'],
      datos: [D_CRUZ_D, D_DIAG, D_PROY],
      solucion: [p('BF es vertical. Mirado desde arriba, BF se ve como el punto B y AG como la diagonal AC de la base. La distancia entre las rectas es la de B a AC.'),
        p('B está a media diagonal de AC:', ['10√2 ÷ 2 = ', dF('5√2 cm')]),
        p('10 cm toma la arista AB, que no es perpendicular a AG; 5 cm es media arista; 10√2 cm es la diagonal entera; 5√3 cm es media diagonal del cubo.')],
      respuesta: ['d = ', dF('5√2 cm'), ', unos 7,07 cm'] },
    { nivel: 3, titulo: 'Caja de 3, 4 y 12',
      enunciado: 'Una caja ABCD-EFGH tiene AB = 4 cm, BC = 3 cm y AE = 12 cm. ¿Qué distancia hay entre la arista AE y la diagonal BD de la base?',
      alternativas: ['2,5 cm', '5 cm', '3 cm', '2,4 cm', '4 cm'],
      datos: [D_CRUZ_D, D_PERP, 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.'],
      solucion: [p('AE es perpendicular a la base. La perpendicular común sale de A y llega a BD en ángulo recto: es la altura del triángulo rectángulo ABD.', ['BD = 5 cm', FL, '4 · 3 ÷ 5 = ', dF('2,4 cm')]),
        p('2,5 cm es media diagonal, que solo sirve en un cuadrado; 5 cm es BD; 3 cm y 4 cm son los lados, perpendiculares a AE pero no a BD.')],
      respuesta: ['d = ', dF('2,4 cm')] },
    { nivel: 3, titulo: 'Ángulo con una diagonal del cubo',
      enunciado: 'En un cubo ABCD-EFGH, ¿qué ángulo forman la diagonal AG del cubo y la diagonal BD de la base?',
      alternativas: ['60°', '45°', '90°', '30°', '≈ 55°'],
      figura: cuboEj({ segs: [['A', 'G', NAR], ['B', 'D', {}]], alt: 'Un cubo ABCD-EFGH con la diagonal AG del cubo y la diagonal BD de la base resaltadas.' }),
      datos: [D_CRUZ_A, D_PERP, 'Las diagonales de un cuadrado forman 90°.'],
      solucion: [p('BD es perpendicular a AC, la otra diagonal de la base, y a la arista CG, que es perpendicular a toda la base.'),
        p('AC y CG se cortan en C: BD es perpendicular al plano que las contiene, y AG está en ese plano. BD forma con AG ', [dF('90°')]),
        p('60° y 45° son ángulos entre diagonales de caras o con aristas; 30° y 55° salen de medir el dibujo.')],
      respuesta: ['Forman ', dF('90°')] },
    { nivel: 3, titulo: 'Dos diagonales que se cruzan',
      enunciado: 'En un cubo ABCD-EFGH de 6 cm de arista, ¿qué distancia hay entre la diagonal BD de la base y la diagonal AG del cubo?',
      alternativas: ['6 cm', '√6 cm', '2√6 cm', '3√2 cm', '3 cm'],
      datos: [D_CRUZ_D, D_PERP, D_DIAG, 'En un triángulo rectángulo, la altura sobre la hipotenusa mide cateto · cateto ÷ hipotenusa.'],
      solucion: [p('BD es perpendicular al plano de A, C y G, y lo atraviesa en O, el centro de la base. La distancia pedida es la de O a la recta AG, dentro de ese plano.'),
        p('En el triángulo ACG, rectángulo en C, los catetos son AC = 6√2 cm y CG = 6 cm, y la hipotenusa es la diagonal del cubo, 6√3 cm. La altura desde C mide cateto por cateto entre hipotenusa:', ['6√2 · 6 ÷ 6√3 = 2√6 cm']),
        p('O es el punto medio de AC: su distancia a AG es la mitad de esa altura.', ['2√6 ÷ 2 = ', dF('√6 cm')]),
        p('2√6 cm es la altura desde C, sin la mitad; 3√2 cm es OA, que no es perpendicular a AG; 3 cm y 6 cm son media arista y la arista.')],
      respuesta: ['d = ', dF('√6 cm'), ', unos 2,45 cm'] },
  ];
  const PRED5 = 'En un cubo ABCD-EFGH de 4 cm de arista, con E encima de A, ¿qué distancia hay entre la arista AE y la diagonal BD de la base?';
  const MUNDO5 = {
    hecho: 'Dos aviones se cruzan sin tocarse',
    parrafos: [
      'En una pantalla de control aéreo, las rutas de dos aviones pueden cortarse como dos calles en una esquina. No chocan, porque vuelan a alturas distintas: las normas internacionales los separan por lo menos 1 000 pies, unos 300 m, entre un nivel de vuelo y el siguiente.',
      'Las dos rutas son rectas cruzadas: no se cortan ni son paralelas. El ángulo que se ve en la pantalla, desde arriba, es el ángulo entre ellas, y su distancia es la del segmento vertical que las une en el cruce, perpendicular a las dos.',
    ],
    pregunta: {
      texto: 'Dos aviones vuelan nivelados y en línea recta, uno a 10 000 m y otro a 10 300 m de altura. En la pantalla, sus rutas se cortan a 40°. ¿Qué distancia hay entre las dos rutas?',
      opciones: [
        { id: 'c', texto: '300 m', correcta: true },
        { id: 'cero', texto: '0 m: las rutas se cortan', error: 'GE-ESP9', siFuera: 'En la pantalla se cortan porque se ven desde arriba. En el aire, una ruta pasa 300 m por encima de la otra: no tienen ningún punto en común.' },
        { id: 'angulo', texto: 'Depende del ángulo de 40°', error: 'GE-ESP10', siFuera: 'El ángulo dice cómo se cruzan vistas desde arriba, pero no las acerca ni las aleja. Como las dos rutas son horizontales, las separa solo la diferencia de alturas.' },
      ],
      porque: 'Las dos rutas son horizontales, así que el segmento vertical en el cruce es perpendicular a ambas: es la perpendicular común, y mide la diferencia de alturas.',
    },
    fuente: 'OACI, Anexo 2 (Reglamento del aire), tabla de niveles de crucero: separación vertical mínima de 1 000 pies.',
  };
  // Casos del cubo: dos rectas, su ángulo y su distancia como [coeficiente, raíz] por la arista (geometria-del-espacio.test.js los comprueba
  // con coordenadas).
  const PARES5 = [
    { r: 'AB', s: 'CG', ang: 90, d: [1, 1], que: 'las aristas AB y CG' },
    { r: 'AE', s: 'BD', ang: 90, d: [0.5, 2], que: 'la arista AE y la diagonal BD de la base' },
    { r: 'AC', s: 'FH', ang: 90, d: [1, 1], que: 'la diagonal AC de la base y la diagonal FH de la cara de arriba' },
    { r: 'AB', s: 'EG', ang: 45, d: [1, 1], que: 'la arista AB y la diagonal EG de la cara de arriba' },
    { r: 'AD', s: 'BF', ang: 90, d: [1, 1], que: 'las aristas AD y BF' },
    { r: 'CG', s: 'BD', ang: 90, d: [0.5, 2], que: 'la arista CG y la diagonal BD de la base' },
  ];
  // La arista que hace de perpendicular común (AC y FH no tienen una: va de centro a centro).
  const UNE5 = { ABCG: 'BC', ADBF: 'AB' };
  const cuboDe = (q, o = {}) => fig(caja(Object.assign({ segs: [[q.r[0], q.r[1], NAR], [q.s[0], q.s[1], {}]], alt: `Un cubo ABCD-EFGH, con E encima de A, y resaltadas las rectas ${q.r} y ${q.s}.` }, o)));
  function resuelve5(s) {
    const r = azar(s + 900), q = PARES5[[0, 4, 2][s % 3]], a = r.de([10, 14, 18, 22]), d = rz(a * q.d[0], q.d[1]);   // pares de caras opuestas: la Predice (AE y BD) no se repite; «Ahora tú» usa una caja
    return {
      enunciado: `En un cubo ABCD-EFGH de ${a} cm de arista, con E encima de A, ¿qué distancia hay entre ${q.que}?`,
      datos: [D_CRUZ_D, D_PERP, D_DIAG],
      dibujo: cuboDe(q),
      pasos: [
        { tipo: 'pide', texto: `Piden la distancia entre las rectas ${q.r} y ${q.s}: el largo del segmento que es perpendicular a las dos.` },
        { tipo: 'datos', texto: `El cubo tiene ${a} cm de arista. ${q.r} y ${q.s} no se cortan ni son paralelas: son rectas cruzadas.` },
        { tipo: 'regla', texto: 'La distancia entre dos rectas cruzadas es el largo de su perpendicular común: el único segmento que toca a las dos y forma 90° con cada una.', ecuacion: junto(['d = ', dI('MN'), ', con ', dI('MN'), ' ⊥ r', Y, dI('MN'), ' ⊥ s']) },
        { tipo: 'cuentas', texto: q.d[1] === 2 ? `La arista ${q.r} es perpendicular a la base. Desde su pie, la perpendicular a ${q.s} es media diagonal de la base, y forma 90° con las dos rectas:` : (UNE5[q.r + q.s] ? `${q.r} y ${q.s} están en dos caras opuestas del cubo. La arista ${UNE5[q.r + q.s]} toca a las dos rectas y es perpendicular a las dos caras, así que forma 90° con cada recta, y mide una arista:` : `${q.r} y ${q.s} están en dos caras opuestas del cubo. El segmento que une los centros de esas caras es perpendicular a las dos y mide una arista:`),
          ecuacion: junto(q.d[1] === 2 ? [`${a}√2 ÷ 2 = `, dF(`${d} cm`)] : ['d = ', dF(`${d} cm`)]) },
        { tipo: 'sentido', texto: q.d[1] === 2 ? `Sale ${d} cm, menos que la arista de ${a} cm: la arista que une las dos rectas toca a ambas, pero solo es perpendicular a una.` : `Sale ${d} cm, lo que separa a las dos caras: ningún segmento entre ellas puede ser más corto.` },
      ],
      respuesta: ['d = ', dF(`${d} cm`)],
    };
  }
  // «Ahora tú» de la distancia: una caja de base rectangular (no el cubo de Predice ni el de «Así se resuelve»). La
  // perpendicular común de AE y BD es la altura del triángulo rectángulo ABD sobre su hipotenusa (lector en frío, 10 dic).
  function casoDist5(r) {
    const k = r.ent(2, 5), [p, q] = r.de([[3, 4], [4, 3]]), h = r.de([10, 12, 15]), ab = p * k, ad = q * k, bd = 5 * k, d = ab * ad / bd;
    const esc = 1.25 / Math.max(ab, ad, h), dim = [ab * esc, h * esc, ad * esc];
    return { pregunta: `Una caja ABCD-EFGH, con E encima de A, tiene AB = ${ab} cm, AD = ${ad} cm y AE = ${h} cm. ¿Qué distancia hay entre la arista AE y la diagonal BD de la base?`,
      datos: [D_CRUZ_D, D_PERP, D_PIT, D_ALTH],
      dibujo: fig(caja({ dim, segs: [['A', 'E', NAR], ['B', 'D', {}]], alt: `Una caja ABCD-EFGH de base rectangular, con la arista AE y la diagonal BD de la base resaltadas.` })),
      opciones: ops(num(d, 'cm'), [
        dis('media', num(bd / 2, 'cm'), 'GE-ESP10', `${f(bd / 2)} cm es media diagonal de la base. En un cuadrado, la perpendicular común llega al centro; en este rectángulo, las diagonales no forman 90° y no llega ahí.`),
        dis('lado', num(Math.min(ab, ad), 'cm'), 'GE-ESP10', `${Math.min(ab, ad)} cm es un lado de la base: toca a las dos rectas y es perpendicular a AE, pero no a BD.`),
        dis('diag', num(bd, 'cm'), 'GE-ESP10', `${bd} cm es la diagonal BD entera. La distancia es la altura del triángulo ABD trazada desde A.`),
        dis('alto', num(h, 'cm'), 'GE-ESP5', `${h} cm es la arista AE, que es una de las dos rectas: no las une.`),
      ]),
      solucion: { texto: 'AE es perpendicular a la base: la perpendicular común es la altura del triángulo ABD desde A.', ecuacion: junto([`BD = ${bd} cm`, FL, `${ab} · ${ad} ÷ ${bd} = `, dF(`${f(d)} cm`)]) } };
  }
  function casoAng5(r) {
    // Pares distintos de los ejemplos (AB y EG, AC y BG, AB y CG): la paralela corta a la otra recta en «en».
    const t = r.de([0, 1, 2]), q = [{ r: 'AD', s: 'FH', ang: 45, par: 'BD', en: 'D', por: 'un lado y la diagonal de un cuadrado forman 45°' }, { r: 'AC', s: 'DE', ang: 60, par: 'CF', en: 'C', por: 'el triángulo ACF tiene por lados tres diagonales de caras: es equilátero' }, { r: 'CH', s: 'AF', ang: 90, par: 'DG', en: 'el centro de la cara CDHG', por: 'las diagonales de un cuadrado forman 90°' }][t], a = r.ent(3, 15);
    return { pregunta: `En un cubo ABCD-EFGH de ${a} cm de arista, con E encima de A, ¿qué ángulo forman las rectas cruzadas ${q.r} y ${q.s}?`,
      datos: [D_CRUZ_A, D_DIAG, D_EQUI], dibujo: cuboDe(q),
      opciones: ops({ valor: q.ang, texto: `${q.ang}°` }, [
        dis('a90', { valor: 90, texto: '90°' }, 'GE-ESP9', 'Que las caras del cubo sean perpendiculares no hace perpendiculares a todas sus rectas. Traslada una de las dos hasta que corte a la otra y mira el triángulo que se forma.'),
        dis('a45', { valor: 45, texto: '45°' }, 'GE-ESP9', '45° es el ángulo entre un lado y la diagonal de una misma cara. Traslada una de las rectas hasta que corte a la otra: aquí se forma otro ángulo.'),
        dis('a60', { valor: 60, texto: '60°' }, 'GE-ESP9', '60° sale cuando las dos rectas, puestas a cortarse, son lados de un triángulo equilátero. Aquí, al trasladar una, no se forma ese triángulo.'),
        dis('a0', { valor: 30, texto: '30°' }, 'GE-ESP2', 'Ese ángulo sale de medir el dibujo, que en perspectiva deforma los ángulos. Hay que trasladar una recta y razonar con la figura real.'),
      ]),
      solucion: { texto: `${q.par} es paralela a ${q.s} y corta a ${q.r} en ${q.en}; ${q.por}.`, ecuacion: junto([dH('φ'), ' = ', dF(`${q.ang}°`)]) } };
  }
  function casoCables5(r) {
    const h1 = r.ent(4, 9), dh = r.ent(2, 8), ang = r.de([30, 40, 50, 60, 70]);
    return { pregunta: `Un cable recto y horizontal pasa a ${h1 + dh} m del piso. Otro, también horizontal, pasa a ${h1} m y lo cruza por debajo a ${ang}°, visto desde arriba. ¿Qué distancia hay entre los dos cables?`,
      datos: [D_CRUZ_D, D_PERP],
      opciones: ops(num(dh, 'm'), [
        dis('cero', num(h1 + dh, 'm'), 'GE-ESP5', `${h1 + dh} m es la altura del cable de arriba sobre el piso. La distancia entre los cables es lo que hay de uno al otro.`),
        dis('bajo', num(h1, 'm'), 'GE-ESP5', `${h1} m es la altura del cable de abajo sobre el piso. La distancia entre los cables es la diferencia de alturas.`),
        dis('suma', num(2 * h1 + dh, 'm'), 'GE-ESP6', 'Sumar las alturas no mide nada entre los cables: uno está encima del otro, y los separa la diferencia.'),
        dis('medio', num(dh / 2, 'm'), 'GE-ESP10', `El ángulo de ${ang}° no acorta la distancia: los dos cables son horizontales y los separa toda la diferencia de alturas.`),
      ]),
      solucion: { texto: 'La vertical en el cruce es perpendicular a los dos cables horizontales.', ecuacion: junto([`${h1 + dh} − ${h1} = `, dF(`${dh} m`)]) } };
  }
  const ideaCruz = {
    id: 'rectas-cruzadas',
    titulo: 'Rectas cruzadas: ángulo y distancia',
    pregunta: '¿Qué ángulo forman dos rectas que no se tocan?',
    temas: ['Distancia entre rectas cruzadas'],
    pieza: GF,
    aprendizaje: 'Dos rectas cruzadas no se cortan ni son paralelas; su ángulo se mide trasladando una, y su distancia es la perpendicular común.',
    actividad: 'Subir y girar un puente sobre una pista, y leer cómo quedan las dos rectas.',
    lee: {
      tarjetas: [
        { titulo: 'El puente y la pista', texto: 'Un puente peatonal pasa por encima de una pista. Visto desde arriba, el puente y la pista parecen cortarse, pero nadie choca: el puente va más alto.',
          pieza: GF, dibujo: fig(puente(60, 4, { lM: null, lN: null, ang: null, palabras: [[[-1.6, 2.75, 1.3], 'puente'], [[-2.3, 0.45, -0.2], 'pista']], alt: 'Un puente peatonal que pasa por encima de una pista recta, sin tocarla.' })) },
        { titulo: 'Tres maneras de estar', texto: 'En un plano, dos rectas se cortan o son paralelas. En el espacio hay una tercera posibilidad: que no se corten ni sean paralelas, como el puente y la pista. Se llaman rectas cruzadas, y no caben juntas en ningún plano.' },
        { titulo: 'Qué mirar al jugar', texto: 'La pista es la recta r y el puente, la recta s. El signo ∥ se lee «es paralela a». Sube y gira el puente, y lee si las rectas se cortan, son paralelas o se cruzan. La línea punteada es la sombra del puente.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      consigna: 'La pista es la recta r, en el piso. El puente es la recta s: puedes subirlo y girarlo.',
      mision: { texto: 'Deja el puente a 5 m de la pista y cruzándola a 90°.', logrado: v => v.h === 5 && v.phi === 90,
        bien: 'Listo: se cruzan a 90° sin tocarse, separadas 5 m.' },
      voz: 'Sube el puente y gíralo. ¿Se tocan las rectas?',
      leyenda: [{ s: 'r', t: 'la pista' }, { s: { v: 'c-o', t: 's' }, t: 'el puente' }, { s: 'M, N', t: 'los puntos donde quedan más cerca' }],
      controles: [{ id: 'phi', etiqueta: 'giro del puente', min: 0, max: 90, paso: 30, inicio: 30, unidad: '°', decimales: 0, color: 'c-h' },
        { id: 'h', etiqueta: 'altura del puente', min: 0, max: 5, paso: 1, inicio: 3, unidad: 'm', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: pista(v.phi, v.h), estado: {} }),
      lectura: v => [junto(`r y s: ${estado5(v)}`)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['La diagonal de un cuadrado de 4 cm de lado mide 4√2 cm ≈ 5,66 cm.', 'Las diagonales de un cuadrado se cortan en su punto medio y forman 90°.', 'La arista AE es perpendicular a la base ABCD.'],
      voz: 'Busca el segmento perpendicular a las dos.',
      opciones: [
        { id: 'c', texto: '2√2 cm ≈ 2,83 cm', correcta: true },
        { id: 'arista', texto: '4 cm', error: 'GE-ESP10', siFuera: 'La arista AB une las dos rectas y es perpendicular a AE. Pero con la diagonal BD forma 45°: no es perpendicular a las dos, y hay un segmento más corto.' },
        { id: 'diag', texto: '4√2 cm ≈ 5,66 cm', error: 'GE-ESP10', siFuera: 'Mirar la otra diagonal de la base está bien: sale de A y corta a BD a 90°. Pero llega a BD en su punto medio: sirve solo la mitad.' },
        { id: 'cero', texto: '0 cm: si se prolongan, se cortan', error: 'GE-ESP9', siFuera: 'En un plano, dos rectas que no son paralelas se cortan. En el espacio no: AE sube desde A, y BD se queda en la base sin pasar por A.' },
      ],
      dibujo: fig(caja({ segs: [['A', 'E', NAR], ['B', 'D', {}]], alt: 'Un cubo ABCD-EFGH con la arista AE y la diagonal BD de la base resaltadas.' })),
      revelar: fig(caja({ segs: [['A', 'E', NAR], ['B', 'D', {}], ['A', 'O', Object.assign({ texto: '2√2 cm' }, TUR)]], pts: [{ id: 'O', pos: [0, -1, 0], rotulo: 'O', lado: 60 }], alt: 'El segmento AO, de A al centro O de la base, mide 2√2 cm y es perpendicular a AE y a BD.' })),
      coincide: 'Coincide: la perpendicular común va de A al centro de la base y mide 2√2 cm.',
      noCoincide: 'Revisemos: AE es perpendicular a la base, así que forma 90° con AO. Y AO, media diagonal, forma 90° con BD. AO mide la mitad de 4√2 cm.',
    },
    mira: {
      haz: ['Traza la otra diagonal', 'Marca los ángulos en A', 'Mide de A al centro'],
      datos: caja({ segs: [['A', 'E', NAR], ['B', 'D', {}], ['A', 'C', { grosor: 'contorno', discontinua: true, desde: 1 }], ['A', 'O', Object.assign({ texto: '2√2 cm', desde: 2 }, TUR)]], pts: [{ id: 'O', pos: [0, -1, 0], rotulo: 'O', lado: 60, desde: 1 }],
        alt: 'El cubo con AE y BD; la diagonal AC corta a BD en O; AO es perpendicular a AE y a BD.' }),
      voz: 'Perpendicular a una y a la otra.',
      pasos: [
        { estado: { corte: 0 }, texto: 'AE y BD no se cortan: BD está en la base y no pasa por A. Tampoco son paralelas. Son rectas cruzadas.' },
        { estado: { corte: 1 }, texto: 'La otra diagonal de la base, AC, corta a BD en su punto medio O y forma 90° con ella.', ecuacion: junto(['AO ⊥ BD']) },
        { estado: { corte: 2 }, texto: 'AE es perpendicular a la base: forma 90° con toda recta de la base que pasa por A, también con AO.', ecuacion: junto([dO('AE'), ' ⊥ ', dI('AO')]) },
        { estado: { corte: 2 }, texto: 'AO es perpendicular a las dos rectas: es su perpendicular común, y mide media diagonal.', ecuacion: junto([dI('AO'), ' = 4√2 ÷ 2 = 2√2 cm']) },
      ],
    },
    regla: {
      texto: 'Dos rectas cruzadas no se cortan ni son paralelas: no caben en un mismo plano. Su ángulo es el que forma una de ellas con una paralela a la otra que la corte. Su distancia es el largo de la perpendicular común: el único segmento que toca a las dos y forma 90° con cada una.',
      ecuacion: [junto([dH('φ'), ' = ángulo entre r y s′']), RL, junto(['con s′ ∥ s']), RL, junto([dI('MN'), ' ⊥ r', Y, dI('MN'), ' ⊥ s']), RL, junto(['→ d = ', dI('MN')])],
      condicion: 'el segmento es perpendicular a las dos rectas; uno que las une y forma 90° con una sola no mide la distancia: es más largo.',
      voz: 'Ángulo: traslada una. Distancia: perpendicular a las dos.',
      dibujo: fig(puente(60, 4, { ang: 'φ', alt: 'Dos rectas cruzadas r y s; la sombra de s sobre el plano de r forma con r el ángulo φ; MN es perpendicular a las dos.' })),
    },
    mundo: MUNDO5,
    resuelve: { generar: resuelve5 },
    ahoraTu: {
      voz: 'Ángulo: traslada una recta. Distancia: perpendicular común.',
      generar(s) { return conCuatro([casoDist5, casoAng5, casoCables5][s % 3], azar(s + 7), firmasDe(EJ5, [PRED5])); },
    },
  };

  // ---------- Idea 6: ángulo triedro ----------
  // Cambia: la tercera cara · Permanecen: las caras de 120° y 100° · Progresa: si el rincón cierra ·
  // Se reserva: las caras de 150° y 130° (Predice) · Debe verse: dos condiciones (la cara mayor y la suma).
  const CA = 120, CB = 100;
  const rincon = c => triDes(CA, CB, c, { alt: `Tres caras de cartulina, de ${CA}°, ${CB}° y ${c}°, abiertas sobre la mesa alrededor del vértice O: suman ${CA + CB + c}°.` });
  const diceTri = c => { const s = CA + CB + c; return s > 360 ? `suman ${s}°: sobra cartulina, no cierra` : s === 360 ? 'suman 360°: queda plano, no cierra' : c + CB <= CA ? `${CB}° + ${c}° no pasa de ${CA}°: no cierra` : `suman ${s}°: cierra en punta`; };
  const D_TRI = [D_TRI1, D_TRI2];
  // Ejemplos de la idea 6. Cuentas rehechas aparte en geometria-del-espacio.test.js (coordenadas y fuerza bruta): rangos de la tercera
  // cara, conteos de valores enteros y máximos.
  const EJ6 = [
    { nivel: 1, titulo: '¿Cierra este rincón?',
      enunciado: '¿Pueden ser 80°, 100° y 120° las tres caras de un triedro?',
      datos: D_TRI, figura: fig(triDes(80, 100, 120)),
      solucion: [p('La cara mayor es menor que la suma de las otras dos, y las tres suman menos de 360°:', ['120° < 80° + 100°', Y, '80° + 100° + 120° = 300°'])],
      respuesta: [dF('Sí'), ': cumple las dos condiciones'] },
    { nivel: 1, titulo: 'Tres caras muy abiertas',
      enunciado: '¿Pueden ser 130°, 120° y 110° las tres caras de un triedro?',
      datos: D_TRI,
      solucion: [p('Cada cara es menor que la suma de las otras dos, pero falta mirar la suma total:', ['130° + 120° + 110° = 360°']),
        p('Con 360° justos, las tres caras quedan extendidas sobre un plano: no forman un rincón.')],
      respuesta: [dF('No'), ': suman 360°'] },
    { nivel: 1, titulo: 'Una cara demasiado grande',
      enunciado: '¿Pueden ser 40°, 50° y 100° las tres caras de un triedro?',
      datos: D_TRI,
      solucion: [p('La suma total es 190°, menos de 360°. Pero la cara mayor no es menor que las otras dos juntas:', ['40° + 50° = 90°', Y, '100° > 90°']),
        p('Las dos caras chicas no alcanzan a cerrar sobre la grande.')],
      respuesta: [dF('No'), ': 100° es mayor que 40° + 50°'] },
    { nivel: 1, titulo: 'La esquina de una caja',
      enunciado: 'En la esquina de una caja se juntan tres caras rectangulares. ¿Cuánto mide cada cara del triedro que forman y cuánto suman las tres?',
      datos: ['Las caras de un triedro son los ángulos que forman sus aristas de dos en dos.', 'Cada ángulo de un rectángulo mide 90°.'],
      solucion: [p('Cada cara del triedro es un ángulo de un rectángulo: 90°. Las tres suman:', ['90° + 90° + 90° = ', dF('270°')])],
      respuesta: ['90° cada una; suman ', dF('270°')] },
    { nivel: 1, titulo: 'Tres caras iguales',
      enunciado: 'Las tres caras de un triedro miden lo mismo. ¿Pueden medir 120° cada una?',
      datos: D_TRI,
      solucion: [p('Tres caras de 120° suman justo 360°: quedan planas, como tres mayólicas hexagonales en el piso. Para un triedro, cada una tiene que medir menos de 120°.')],
      respuesta: [dF('No'), ': sumarían 360°'] },

    { nivel: 2, titulo: 'Entre qué valores',
      enunciado: 'Dos caras de un triedro miden 70° y 110°. ¿Entre qué valores está la tercera cara?',
      datos: D_TRI,
      solucion: [p('Para que 110° sea menor que la suma de las otras dos, la tercera pasa de:', ['110° − 70° = 40°']),
        p('Por arriba hay dos topes: la suma de las otras dos caras y lo que les falta para 360°. Aquí dan lo mismo:', ['70° + 110° = 180°', Y, '360° − 180° = 180°']),
        p('Queda entre los dos límites:', [dF('40° < x < 180°')])],
      respuesta: [dF('Entre 40° y 180°'), ', sin tocarlos'] },
    { nivel: 2, titulo: 'El límite es la suma',
      enunciado: 'Dos caras de un triedro miden 140° y 130°. ¿Entre qué valores está la tercera cara?',
      datos: D_TRI,
      solucion: [p('Por abajo, la tercera pasa de la diferencia:', ['140° − 130° = 10°']),
        p('Por arriba hay dos topes: la suma de las otras dos caras y lo que les falta para 360°. Manda el menor:', ['140° + 130° = 270°', Y, '360° − 270° = 90°']),
        p('Queda:', [dF('10° < x < 90°')])],
      respuesta: [dF('Entre 10° y 90°'), ', sin tocarlos'] },
    { nivel: 2, titulo: 'La mayor cara entera',
      enunciado: 'Dos caras de un triedro miden 100° cada una. Si la tercera mide un número entero de grados, ¿cuál es su mayor valor?',
      datos: D_TRI,
      solucion: [p('La tercera es menor que la suma de las otras dos y menor que lo que les falta para 360°. Manda el menor de los dos topes:', ['100° + 100° = 200°', Y, '360° − 200° = 160°']),
        p('El mayor entero menor que 160:', [dF('159°')])],
      respuesta: ['Su mayor valor es ', dF('159°')] },
    { nivel: 2, titulo: 'Caras iguales, valor entero',
      enunciado: 'Un triedro tiene sus tres caras iguales y cada una mide un número entero de grados. ¿Cuál es el mayor valor de cada cara?',
      datos: D_TRI,
      solucion: [p('Con caras iguales, la primera condición se cumple siempre. La suma pide:', ['3x < 360°', FL, 'x < 120°']),
        p('El mayor entero:', [dF('119°')])],
      respuesta: ['Cada cara mide como máximo ', dF('119°')] },
    { nivel: 2, titulo: 'Pentágonos en un vértice',
      enunciado: 'Cada ángulo de un pentágono regular mide 108°. ¿Se pueden juntar tres pentágonos regulares en un vértice para formar un triedro? ¿Y cuatro para formar una esquina?',
      datos: [D_TRI2, 'Las caras que se juntan en una esquina siempre suman menos de 360°.'],
      solucion: [p('Con tres pentágonos:', ['3 · 108° = 324°']),
        p('Es menos de 360°: sí cierran. Con cuatro:', ['4 · 108° = 432°']),
        p('Pasa de 360°: cuatro no caben alrededor de un punto.')],
      respuesta: ['Tres ', dF('sí'), '; cuatro ', dF('no')] },

    { nivel: 3, titulo: 'Cuántos valores enteros',
      enunciado: 'Dos caras de un triedro miden 150° y 130°. ¿Cuántos valores enteros, en grados, puede tomar la tercera cara?',
      alternativas: ['59', '60', '61', '79', '259'],
      datos: D_TRI,
      solucion: [p('La tercera pasa de la diferencia de las otras dos y no llega a lo que les falta para 360°:', ['150° − 130° = 20°', Y, '360° − 280° = 80°']),
        p('Entre 20° y 80°, sin los extremos, los enteros van de 21 a 79:', ['79 − 21 + 1 = ', dF('59')]),
        p('60 y 61 cuentan uno o los dos extremos, que no valen; 79 cuenta desde 1; 259 usa como tope 150° + 130°.')],
      respuesta: ['Puede tomar ', dF('59'), ' valores'] },
    { nivel: 3, titulo: 'Caras x, 2x y 3x',
      enunciado: 'Las caras de un supuesto triedro miden x, 2x y 3x. ¿Qué se puede afirmar?',
      alternativas: ['x es menor que 60°', 'No existe ese triedro', 'x es menor que 120°', 'x mide 60°', 'Existe para cualquier x'],
      datos: D_TRI,
      solucion: [p('La cara mayor tendría que ser menor que la suma de las otras dos:', ['3x < x + 2x', FL, '3x < 3x']),
        p('Eso nunca se cumple: las dos caras chicas quedan pegadas sobre la grande, sin formar rincón. ', [dF('No existe')], '.'),
        p('«Menor que 60°» mira solo la suma de las tres caras; «menor que 120°» pide solo que la cara mayor no llegue a 360°; «mide 60°» toma la suma igual a 360°; «para cualquier x» acepta que la cara mayor iguale a las otras dos juntas.')],
      respuesta: [dF('No existe'), ' ese triedro'] },
    { nivel: 3, titulo: 'Caras 2x, 3x y 4x',
      enunciado: 'Las caras de un triedro miden 2x, 3x y 4x, con x un número entero de grados. ¿Cuál es el mayor valor de la cara mayor?',
      alternativas: ['160°', '176°', '156°', '39°', '117°'],
      datos: D_TRI,
      solucion: [p('La cara mayor, 4x, es menor que la suma de las otras dos, 5x, para cualquier x positivo. La suma de las tres pide:', ['9x < 360°', FL, 'x < 40°']),
        p('El mayor entero que cumple es 39°, y la cara mayor:', ['4 · 39° = ', dF('156°')]),
        p('160° usa x = 40°, que da justo 360°; 176° pide solo que la cara mayor sea menor que 180°, con x = 44°; 39° es x y no la cara; 117° es la cara de 3x.')],
      respuesta: ['La cara mayor mide ', dF('156°')] },
    { nivel: 3, titulo: 'Dos caras iguales',
      enunciado: 'Un triedro tiene dos caras de 75° cada una. ¿Cuántos valores enteros, en grados, puede tomar la tercera cara?',
      alternativas: ['150', '209', '148', '149', '151'],
      datos: D_TRI,
      solucion: [p('Por abajo, la tercera pasa de la diferencia de las otras dos, que aquí es 0°: basta que sea positiva. Por arriba, la suma de las dos caras manda sobre lo que les falta para 360°:', ['75° + 75° = 150°', Y, '360° − 150° = 210°']),
        p('Entre 0° y 150°, sin los extremos, los enteros van de 1 a 149:', [dF('149')]),
        p('150 cuenta el extremo; 209 usa 360° − 150° como tope; 151 cuenta el 0 y el 150; 148 quita dos extremos a la lista del 1 al 150, aunque el 1 sí vale.')],
      respuesta: ['Puede tomar ', dF('149'), ' valores'] },
    { nivel: 3, titulo: 'La menor cara entera',
      enunciado: 'Las caras de un triedro miden 3x, 4x y 110°, con x un número entero de grados. ¿Cuál es el mayor valor de x?',
      alternativas: ['36°', '110°', '16°', '15°', '35°'],
      datos: D_TRI,
      solucion: [p('La suma pide:', ['7x + 110° < 360°', FL, 'x < 250 ÷ 7 ≈ 35,7°']),
        p('Con x = 35°, las caras son 105°, 140° y 110°. La mayor, 140°, es menor que las otras dos juntas: cumple.', ['140° < 105° + 110°', FL, 'x = ', dF('35°')]),
        p('36° da 362°, más de 360°; 110° repite un dato; 16° y 15° salen de la otra condición, que da el menor valor de x.')],
      respuesta: ['x = ', dF('35°')] },
  ];
  const PRED6 = 'Dos caras de un triedro miden 150° y 130°. ¿Cuál de estas medidas puede tener la tercera cara? El dibujo no está a escala.';
  const MUNDO6 = {
    hecho: 'El balón clásico: dos hexágonos y un pentágono',
    parrafos: [
      'El balón de fútbol clásico, de gajos blancos y negros, se arma con 20 hexágonos y 12 pentágonos de cuero. En cada vértice se juntan dos hexágonos y un pentágono, y entre los tres suman menos de una vuelta completa.',
      ['Esa es la cuenta que decide la forma del balón, vértice por vértice:',
        { linea: junto('120° + 120° + 108° = 348°') },
        'Como faltan 12° para la vuelta, las tres piezas no pueden quedar planas y forman una esquina muy suave. Con tres hexágonos, que suman 360°, saldría un piso de mayólicas y no una pelota.'],
    ],
    pregunta: {
      texto: 'Cada ángulo de un octógono regular mide 135°. ¿Se puede armar una esquina juntando tres octógonos regulares en un vértice?',
      opciones: [
        { id: 'c', texto: 'No: suman 405°, más de una vuelta', correcta: true },
        { id: 'desig', texto: 'Sí: cada cara es menor que las otras dos juntas', error: 'GE-ESP11', siFuera: 'Esa condición se cumple: 135° es menor que 270°. Pero falta la otra: las tres caras tienen que sumar menos de 360°, y suman 405°.' },
        { id: 'agudo', texto: 'Sí: cada ángulo mide menos de 180°', error: 'GE-ESP11', siFuera: 'Que cada cara mida menos de 180° no basta. Alrededor de un punto solo caben 360°, y tres caras de 135° necesitarían 405°.' },
      ],
      porque: 'Las caras de un triedro suman menos de 360°. Tres ángulos de 135° suman 405°: no caben alrededor de un punto ni siquiera en un plano.',
    },
    fuente: 'Balón Telstar (Adidas, Mundial de México 1970): 32 gajos con forma de icosaedro truncado, 20 hexágonos y 12 pentágonos.',
  };
  const rangoDe = (a, b) => [Math.abs(a - b), Math.min(a + b, 360 - a - b)];
  // Pares que ya usan la predicción, la misión y los ejemplos: «Así se resuelve» y «Ahora tú» no los repiten.
  const VISTOS6 = new Set([[150, 130], [140, 130], [110, 70], [120, 100]].flatMap(([x, y]) => [`${x}-${y}`, `${y}-${x}`]));
  function resuelve6(s) {
    const r = azar(s + 900);
    let a, b, lo, hi;
    do { a = 10 * r.ent(5, 15); b = 10 * r.ent(4, 14); [lo, hi] = rangoDe(a, b); } while (a === b || VISTOS6.has(`${a}-${b}`) || hi - lo < 20);
    const n = hi - lo - 1, porSuma = 360 - a - b < a + b;
    return {
      enunciado: `Dos caras de un triedro miden ${a}° y ${b}°. La tercera mide un número entero de grados. ¿Cuántos valores puede tomar?`,
      datos: D_TRI,
      dibujo: fig(triDes(a, b, Math.round((lo + hi) / 20) * 10, { ts: [`${a}°`, `${b}°`, '?'], alt: `Las caras de un triedro abiertas sobre la mesa: ${a}°, ${b}° y una tercera que lleva «?».` })),
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos valores enteros puede tener la tercera cara, en grados.' },
        { tipo: 'datos', texto: `Dos caras miden ${a}° y ${b}°. La tercera, x, es un número entero de grados.` },
        { tipo: 'regla', texto: 'En un triedro, cada cara es menor que la suma de las otras dos, y las tres suman menos de 360°. De ahí salen un límite por abajo y uno por arriba.', ecuacion: junto(['cara mayor < las otras dos', Y, 'suma de las tres < 360°']) },
        { tipo: 'cuentas', texto: `Por abajo, x pasa de la diferencia: ${Math.max(a, b)}° menos ${Math.min(a, b)}° da ${lo}°. Por arriba hay dos topes, la suma, ${a + b}°, y lo que le falta para 360°, ${360 - a - b}°: manda el menor. Los enteros entre los dos límites se cuentan así:`, ecuacion: junto([`${lo}° < x < ${hi}°`, FL, `${hi - 1} − ${lo + 1} + 1 = `, dF(`${n}`)]) },
        { tipo: 'sentido', texto: `Los extremos no valen: con ${lo}° las dos caras menores quedan pegadas sobre la mayor, y con ${hi}° ${porSuma ? 'las tres suman 360° y quedan planas' : 'la tercera iguala a las otras dos juntas'}.` },
      ],
      respuesta: ['Puede tomar ', dF(`${n}`), ' valores'],
    };
  }
  const grados = x => ({ valor: x, texto: `${x}°` });
  function casoRango6(r) {
    let a, b, lo, hi;
    do { a = 10 * r.ent(6, 15); b = 10 * r.ent(4, 14); [lo, hi] = rangoDe(a, b); } while (a === b || VISTOS6.has(`${a}-${b}`) || hi - lo < 30 || a + b === 180);
    const mayor = r() < 0.5, ok = mayor ? hi - 1 : lo + 1, porSuma = 360 - a - b < a + b;
    return { pregunta: `Dos caras de un triedro miden ${a}° y ${b}°. La tercera mide un número entero de grados. ¿Cuál es su ${mayor ? 'mayor' : 'menor'} valor?`,
      datos: D_TRI,
      opciones: ops(grados(ok), mayor ? [
        dis('tope', grados(hi), 'GE-ESP12', `Hallar el tope de ${hi}° está bien, pero la tercera cara tiene que ser menor que él: con ${hi}° justos el rincón no cierra.`),
        dis('otro', grados((porSuma ? a + b : 360 - a - b) - 1), 'GE-ESP11', `Ese valor sale del otro tope. Hay dos, ${a + b}° y ${360 - a - b}°, y manda el menor.`),
        dis('otro2', grados(porSuma ? a + b : 360 - a - b), 'GE-ESP11', `Hay dos topes, ${a + b}° y ${360 - a - b}°: manda el menor, y además la cara tiene que quedar por debajo de él.`),
        dis('lo', grados(lo + 1), 'GE-ESP12', `${lo + 1}° es el menor valor posible. Preguntan por el mayor.`),
      ] : [
        dis('tope', grados(lo), 'GE-ESP12', `Hallar la diferencia, ${lo}°, está bien, pero la tercera tiene que pasar de ese valor: con ${lo}° justos el rincón queda aplastado.`),
        dis('uno', grados(1), 'GE-ESP12', `Con 1°, la cara de ${Math.max(a, b)}° sería mayor que las otras dos juntas, ${Math.min(a, b) + 1}°: no cierra.`),
        dis('hi', grados(hi - 1), 'GE-ESP12', `${hi - 1}° es el mayor valor posible. Preguntan por el menor.`),
        dis('menos', grados(Math.max(1, lo - 1)), 'GE-ESP12', `Con ese valor, la cara de ${Math.max(a, b)}° sería mayor que las otras dos juntas: la tercera tiene que pasar de ${lo}°.`),
      ]),
      solucion: { texto: `La tercera cara cumple ${lo}° < x < ${hi}°.`, ecuacion: junto(['x = ', dF(`${ok}°`)]) } };
  }
  function casoCuenta6(r) {
    let a, b, lo, hi;
    do { a = 10 * r.ent(6, 15); b = 10 * r.ent(4, 14); [lo, hi] = rangoDe(a, b); } while (a === b || VISTOS6.has(`${a}-${b}`) || hi - lo < 30 || a + b === 180);
    const n = hi - lo - 1, otro = (360 - a - b < a + b ? a + b : 360 - a - b) - lo - 1;
    return { pregunta: `Dos caras de un triedro miden ${a}° y ${b}°. ¿Cuántos valores enteros, en grados, puede tomar la tercera cara?`,
      datos: D_TRI,
      opciones: ops({ valor: n, texto: `${n}` }, [
        dis('mas1', { valor: n + 1, texto: `${n + 1}` }, 'GE-ESP12', `Eso cuenta uno de los extremos, ${lo}° o ${hi}°. Ninguno de los dos vale: en ellos el rincón no cierra.`),
        dis('mas2', { valor: n + 2, texto: `${n + 2}` }, 'GE-ESP12', `Eso cuenta los dos extremos, ${lo}° y ${hi}°. Ninguno vale: la tercera cara está estrictamente entre ellos.`),
        dis('otro', { valor: otro, texto: `${otro}` }, 'GE-ESP11', `Eso usa el otro tope de arriba. Hay dos, ${a + b}° y ${360 - a - b}°, y manda el menor.`),
        dis('hi', { valor: hi - 1, texto: `${hi - 1}` }, 'GE-ESP12', `Eso cuenta desde 1° hasta ${hi - 1}°. Los valores que no pasan de ${lo}° no sirven: la cara mayor no sería menor que las otras dos juntas.`),
      ]),
      solucion: { texto: `La tercera cara cumple ${lo}° < x < ${hi}°: los enteros van de ${lo + 1} a ${hi - 1}.`, ecuacion: junto([`${hi - 1} − ${lo + 1} + 1 = `, dF(`${n}`)]) } };
  }
  function casoMult6(r) {
    const [p1, p2, p3] = r.de([[3, 4, 5], [2, 2, 3], [3, 5, 7], [4, 5, 6], [1, 1, 1], [2, 3, 3], [1, 2, 2]]), S = p1 + p2 + p3, xm = Math.ceil(360 / S) - 1, ok = p3 * xm;
    const nombre = k => (k === 1 ? 'x' : `${k}x`);
    return { pregunta: `Las caras de un triedro miden ${nombre(p1)}, ${nombre(p2)} y ${nombre(p3)}, con x un número entero de grados. ¿Cuál es el mayor valor de la cara de ${nombre(p3)}?`,
      datos: D_TRI,
      opciones: ops(grados(ok), [
        dis('x', grados(xm), 'GE-ESP12', `${xm}° es el mayor valor de x. Preguntan por la cara de ${nombre(p3)}, que mide ${p3} veces eso.`),
        dis('justo', grados(p3 * Math.ceil(360 / S)), 'GE-ESP11', `Con x de ${Math.ceil(360 / S)}°, las tres caras suman ${S * Math.ceil(360 / S)}°, y tienen que sumar menos de 360°.`),
        dis('menos', grados(p3 * (xm - 1)), 'GE-ESP12', `Con x de ${xm - 1}° el triedro existe, pero x todavía puede valer ${xm}°: las caras sumarían ${S * xm}°, menos de 360°.`),
        dis('p2', grados(p2 * xm), 'GE-ESP12', `${p2 * xm}° es la cara de ${nombre(p2)} con x de ${xm}°. Preguntan por la de ${nombre(p3)}.`),
        dis('180', grados(179), 'GE-ESP11', 'Que una cara sea menor que 180° no basta: las tres juntas tienen que sumar menos de 360°.'),
      ]),
      solucion: { texto: `La suma de las tres caras, ${S}x, tiene que ser menor que 360°: el mayor entero que cumple es ${xm}°.`, ecuacion: junto([`${p3} · ${xm}° = `, dF(`${ok}°`)]) } };
  }
  const ideaTri = {
    id: 'triedro',
    titulo: 'Ángulo triedro',
    pregunta: '¿Con qué tres caras se arma una esquina?',
    temas: ['Ángulo triedro'],
    pieza: GF,
    aprendizaje: 'Tres caras forman un triedro si la mayor es menor que la suma de las otras dos y las tres suman menos de 360°.',
    actividad: 'Cambiar la tercera cara de un rincón de cartulina y ver si cierra.',
    lee: {
      tarjetas: [
        { titulo: 'La esquina de una caja', texto: 'En cada esquina de una caja se juntan tres caras de cartón y tres aristas. Si cortas la caja por dos aristas y la abres sobre la mesa, las tres caras quedan extendidas alrededor del vértice.',
          pieza: GF, dibujo: fig(caja({ sin: ['A', 'B', 'C', 'D', 'E', 'G', 'H'], segs: [['F', 'E', NAR], ['F', 'G', NAR], ['F', 'B', NAR]], alt: 'Una caja con una esquina resaltada: tres aristas que salen del vértice F y las tres caras que se juntan ahí.' })) },
        { titulo: 'Triedro y sus caras', texto: 'Ese rincón se llama triedro. Sus caras son los tres ángulos planos que se juntan en el vértice. Abiertas sobre la mesa forman el desarrollo del triedro: tres sectores pegados, con dos bordes sueltos que hay que volver a juntar.' },
        { titulo: 'Qué mirar al jugar', texto: 'Tienes dos caras de cartulina, de 120° y 100°, y puedes cambiar la tercera. Los dos bordes naranjas son los que se pegan. Mira con qué medidas el rincón cierra en punta y con cuáles no.' },
      ],
    },
    ejemplos: EJ6,
    juega: {
      consigna: 'Tres caras de cartulina alrededor del vértice O. Dos miden 120° y 100°; la tercera cambia.',
      mision: { texto: 'Baja la tercera cara, de 10° en 10°, hasta la menor que todavía cierra el rincón.', logrado: v => v.c === 30,
        bien: 'Listo: con 30° cierra; con 20°, las dos caras chicas no pasan de 120°.' },
      voz: 'Cambia la tercera cara y mira si cierra.',
      leyenda: [{ s: 'O', t: 'el vértice del rincón' }, { s: { v: 'c-o', t: 'bordes naranjas' }, t: 'los que se pegan al cerrar' }],
      controles: [{ id: 'c', etiqueta: 'tercera cara', min: 10, max: 170, paso: 10, inicio: 80, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => ({ datos: rincon(v.c), estado: {} }),
      lectura: v => [junto(`${CA}°, ${CB}° y ${v.c}°`), ':   ', diceTri(v.c)],
      minimo: 3,
    },
    predice: {
      pregunta: PRED6,
      datos: ['Las tres caras se juntan alrededor de un mismo vértice.', 'Una vuelta completa mide 360°.'],
      voz: 'Otras dos caras. Prueba cada opción.',
      opciones: [
        { id: 'c', texto: '70°', correcta: true },
        { id: 'plano', texto: '80°', error: 'GE-ESP11', siFuera: 'Sumar las tres está bien: dan 360° justos. Pero con una vuelta completa las caras quedan planas sobre la mesa: para cerrar en punta tiene que faltar algo.' },
        { id: 'aplastado', texto: '20°', error: 'GE-ESP12', siFuera: 'La suma total alcanza, pero 130° y 20° juntas dan 150°: las dos caras menores juntas miden lo mismo que la mayor y quedan pegadas sobre ella, sin levantar punta.' },
        { id: 'pasa', texto: '100°', error: 'GE-ESP11', siFuera: 'Cada cara es menor que las otras dos juntas, pero las tres suman 380°. Sobra cartulina: no caben alrededor de un punto.' },
      ],
      dibujo: fig(triDes(125, 105, 55, { ts: ['150°', '130°', '?'], alt: 'Dos caras de 150° y 130° abiertas sobre la mesa y una tercera, que lleva «?». No está a escala: las caras se dibujan con otras medidas.' })),
      revelar: fig(triDes(150, 130, 70, { alt: 'Caras de 150°, 130° y 70°: suman 350° y cierran en punta.' })),
      coincide: 'Coincide: con 70°, las caras suman 350° y la mayor es menor que las otras dos juntas.',
      noCoincide: 'Revisemos: la tercera tiene que pasar de la diferencia, 20°, y quedar por debajo de lo que les falta a 150° y 130° para 360°, 80°. De las cuatro, solo 70° está entre 20° y 80°.',
    },
    mira: {
      haz: ['Suma las tres caras', 'Compara la tercera cara', 'Prueba cada opción'],
      datos: triDes(150, 130, 70, { alt: 'Caras de 150°, 130° y 70° alrededor del vértice O: suman 350°.' }),
      voz: 'Dos condiciones: la cara mayor y la suma.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Primera condición: la cara mayor tiene que ser menor que las otras dos juntas, o estas no alcanzan a taparla.', ecuacion: junto(['150° < 130° + x', FL, 'x > 20°']) },
        { estado: { corte: 0 }, texto: 'Segunda condición: las tres caras suman menos que una vuelta, o no queda hueco para levantar la punta.', ecuacion: junto(['150° + 130° + x < 360°', FL, 'x < 80°']) },
        { estado: { corte: 0 }, texto: 'La tercera cara también es menor que las otras dos juntas, 280°; ese tope ya queda cubierto por el de 80°.', ecuacion: junto(['20° < x < 80°']) },
        { estado: { corte: 0 }, texto: 'De las opciones, solo 70° está entre los dos límites. Con 20° o con 80° justos, el rincón queda aplastado o plano.' },
      ],
    },
    regla: {
      texto: 'Un triedro es el rincón de tres planos que pasan por su vértice; sus caras son ángulos. Para cerrar, cada cara es menor que la suma de las otras dos, y las tres suman menos de 360°. Dadas dos caras, la tercera supera su diferencia y no llega a su suma ni a lo que falta para 360°.',
      ecuacion: [junto(['cara mayor < las otras dos']), RL, junto(['suma de las tres < 360°'])],
      condicion: 'se cumplen las dos condiciones a la vez; si las caras suman 360° quedan planas, y si la mayor iguala a las otras dos juntas quedan pegadas sobre ella.',
      voz: 'La mayor, menor que las otras dos; la suma, menor que 360°.',
      dibujo: fig(triDes(110, 90, 70, { alt: 'Las tres caras de un triedro, de 110°, 90° y 70°, abiertas alrededor del vértice O: suman 270°.' })),
    },
    mundo: MUNDO6,
    resuelve: { generar: resuelve6 },
    ahoraTu: {
      voz: 'Revisa las dos condiciones, no solo una.',
      generar(s) { return conCuatro([casoRango6, casoCuenta6, casoMult6][s % 3], azar(s + 7), firmasDe(EJ6, [PRED6])); },
    },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 1, más rica que la idea 2: también cambia el largo de AB, y el ángulo llega a 0° (AB echado: la sombra es el
  // segmento entero) y a 90° (AB de pie: la sombra es un punto). Se arrastra B en su plano vertical: ángulo y largo.
  const ESC = 1.1;
  // Las mesas cambian mucho de tamaño: si una medida no encuentra sitio libre, se quita del dibujo (la lectura la da).
  const sinApretar = (arma, quitables) => { let F = arma({}); for (let k = 1; F.apretado && k <= quitables.length; k++) F = arma(Object.fromEntries(quitables.slice(0, k).map(q => [q, q === 'ang' ? null : '']))); return F; };
  // «= 2,5» si el valor es exacto con dos decimales; «≈ 3,46» si se redondeó (lección 1 de la etapa 5).
  const igual = x => `${casi(Math.round(x * 100) / 100, x, 1e-7) ? '=' : '≈'} ${f(x)}`;
  const unos = x => `${casi(Math.round(x * 100) / 100, x, 1e-7) ? '' : 'unos '}${f(x)}`;
  // Motor de la mesa: la sombra AB′ y la altura BB′ del segmento AB a θ grados del plano (triángulo rectángulo ABB′).
  const largoSombra = v => v.ab * Math.cos(U.rad(v.th)), alturaB = v => v.ab * Math.sin(U.rad(v.th));
  const sombra = v => sinApretar(q => proy(v.th, Object.assign({ fija: true, giro: v.giro, L: ESC * v.ab, AB: '', ABp: v.th < 90 ? f(largoSombra(v)) : '', BB: v.th > 0 ? f(alturaB(v)) : '',
    alt: `Un segmento AB de ${f(v.ab)} m a ${v.th}° del plano: su sombra AB′ mide ${unos(largoSombra(v))} m y la altura BB′, ${unos(alturaB(v))} m.` }, q)), ['ABp', 'BB', 'ang']);
  const mesaSombra = {
    id: 'sombra-libre', titulo: 'Sombra de cualquier segmento', pieza: GF,
    consigna: 'Arrastra B: cambia el ángulo y el largo de AB. Prueba 0° y 90°. Gira la cámara y compara la sombra.',
    controles: [
      { id: 'th', etiqueta: 'ángulo real', min: 0, max: 90, paso: 15, inicio: 30, unidad: '°', decimales: 0, color: 'c-h' },
      { id: 'ab', etiqueta: 'AB', min: 2, max: 4, paso: 0.5, inicio: 4, unidad: 'm', decimales: 1, color: 'c-o' },
      { id: 'giro', etiqueta: 'cámara', min: -60, max: 60, paso: 10, inicio: -30, unidad: '°', decimales: 0 },
    ],
    dibujo: v => ({ datos: sombra(v), estado: {} }),
    arrastres: [{ id: 'punta-b', etiqueta: 'punta B del segmento', color: 'c-o',
      donde: v => enPantalla(sombra(v), puntaB(v.th, ESC * v.ab)),
      mover: (q, v) => { const [u, w] = enPlano(sombra(v), A2, DIR, [0, 1, 0], q); return { th: U.grados(Math.atan2(w, u)), ab: Math.hypot(u, w) / ESC }; } }],
    lectura: v => [junto(`θ = ${v.th}°`), SEP, junto(`AB = ${f(v.ab)} m`), SEP, junto(`AB′ ${igual(largoSombra(v))} m`), SEP, junto(`BB′ ${igual(alturaB(v))} m`)],
    invitaciones: [
      { texto: 'Haz que la sombra AB′ mida justo la mitad de AB.',
        logrado: v => casi(largoSombra(v), v.ab / 2),
        bien: 'La mitad pide 60°: es el triángulo de 30° y 60°, con cualquier largo de AB.' },
      { texto: 'Consigue que la sombra de AB se reduzca a un solo punto.',
        logrado: v => casi(largoSombra(v), 0),
        bien: 'AB de pie, a 90°: la sombra es solo el punto A.' },
      { texto: 'Haz que la sombra AB′ y la altura BB′ midan lo mismo.',
        logrado: v => v.th > 0 && v.th < 90 && casi(largoSombra(v), alturaB(v)),
        bien: 'A 45° los dos catetos son iguales: el triángulo ABB′ es isósceles.' },
      { texto: 'Guarda dos casos con la misma sombra AB′ y distinto ángulo real.',
        logrado: (v, guardados) => guardados.some(g => g.th !== v.th && casi(largoSombra(g), largoSombra(v)))
          && guardados.some(g => g.th === v.th && g.ab === v.ab && g.giro === v.giro),
        bien: 'La misma sombra no dice el ángulo: también importa el largo de AB.' },
      { texto: 'Guarda dos casos con el mismo AB y ángulo, y otra cámara.',
        logrado: (v, guardados) => guardados.some(g => g.th === v.th && g.ab === v.ab && g.giro !== v.giro)
          && guardados.some(g => g.th === v.th && g.ab === v.ab && g.giro === v.giro),
        bien: 'El dibujo cambió y AB′ no: el ángulo real no depende de la cámara.' },
    ],
  };
  // Mesa 2, más rica que la idea 3: A puede caer sobre la recta ℓ (AB = 0, entonces PB = PA) y las medidas van de
  // medio en medio. Se arrastran P y A.
  // Motor de la mesa: PB = √(PA² + AB²), por las tres perpendiculares.
  const largoPB = v => Math.hypot(v.h, v.d);
  const tresLibre = v => sinApretar(q => tres(v.h, v.d, Object.assign({ PA: v.h >= 1.5 ? f(v.h) : '', AB: v.d >= 1.5 ? f(v.d) : '', PB: f(largoPB(v)), B: v.d > 0 ? undefined : false,
    alt: `PA de ${f(v.h)} m, perpendicular al plano, y A a ${f(v.d)} m de la recta ℓ: PB mide ${unos(largoPB(v))} m y es perpendicular a ℓ.` }, q)), ['PB', 'PA', 'AB']);
  const mesaTres = {
    id: 'tres-perpendiculares-libre', titulo: 'Tres perpendiculares sin límites', pieza: GF,
    consigna: 'Arrastra P y A. Lleva A hasta la recta ℓ: ¿qué pasa con PB? Compara PB con PA y AB.',
    controles: [
      { id: 'h', etiqueta: 'PA', min: 1, max: 4, paso: 0.5, inicio: 3, unidad: 'm', decimales: 1, color: 'c-i' },
      { id: 'd', etiqueta: 'AB', min: 0, max: 4, paso: 0.5, inicio: 2, unidad: 'm', decimales: 1 },
    ],
    dibujo: v => ({ datos: tresLibre(v), estado: {} }),
    arrastres: [
      { id: 'punto-p', etiqueta: 'punto P', color: 'c-i',
        donde: v => enPantalla(tresLibre(v), [XL - v.d * E3, v.h * E3, Z3]),
        mover: (q, v) => ({ h: G.sobreRecta(tresLibre(v), [XL - v.d * E3, 0, Z3], [XL - v.d * E3, E3, Z3], q) }) },
      { id: 'pie-a', etiqueta: 'pie A en el piso', color: 'c-i',
        donde: v => enPantalla(tresLibre(v), [XL - v.d * E3, 0, Z3]),
        mover: (q, v) => ({ d: G.sobreRecta(tresLibre(v), [XL, 0, Z3], [XL - E3, 0, Z3], q) }) },
    ],
    lectura: v => [junto(`PA = ${f(v.h)} m`), SEP, junto(`AB = ${f(v.d)} m`), SEP, junto(`PB ${igual(largoPB(v))} m`)],
    invitaciones: [
      { texto: 'Haz que la distancia PB de P a la recta ℓ mida justo 5 m.',
        logrado: v => casi(largoPB(v), 5),
        bien: 'PA y AB miden 3 m y 4 m: es el triángulo 3-4-5.' },
      { texto: 'Con PA = 2 m, busca la distancia PB más corta posible.',
        logrado: v => v.h === 2 && largoPB(v) <= v.h + 1e-9,
        bien: 'A sobre ℓ: PB = PA. Más cerca de ℓ, imposible.' },
      { texto: 'Consigue que el triángulo PAB tenga sus dos catetos iguales.',
        logrado: v => v.d > 0 && casi(v.h, v.d),
        bien: 'PA = AB: PB mide PA · √2, como la diagonal de un cuadrado.' },
      { texto: 'Guarda dos casos con la misma PB y distinta altura PA.',
        logrado: (v, guardados) => guardados.some(g => g.h !== v.h && casi(largoPB(g), largoPB(v)))
          && guardados.some(g => g.h === v.h && g.d === v.d),
        bien: 'P más alto y A más cerca de ℓ dan la misma distancia.' },
    ],
  };
  // Mesa 3, más rica que la idea 4: el diedro pasa de 90° (obtuso: H cae en la prolongación de la otra cara) y OP
  // cambia. Se arrastra P: el ángulo y la distancia a la arista a la vez.
  const RD = 0.65, VD = { x: [-3.6, 3.9], y: [-1.9, 3.1] };
  // Motor de la mesa: PH es la distancia a la otra cara; OH dice dónde cae H (negativo: fuera de la cara).
  const largoPH = v => v.d * Math.sin(U.rad(v.al)), pieH = v => v.d * Math.cos(U.rad(v.al));
  const diedroLibre = v => sinApretar(q => diedro(v.al, Object.assign({ r: RD * v.d, vista: VD, OP: '', PH: f(largoPH(v)),
    alt: `Un diedro de ${v.al}°: P, a ${f(v.d)} m de la arista, está a ${unos(largoPH(v))} m de la otra cara${v.al > 90 ? '; H cae en la prolongación de esa cara' : ''}.` }, q)), ['PH', 'ang']);
  const mesaDiedro = {
    id: 'diedro-abierto', titulo: 'Diedro hasta obtuso', pieza: GF,
    consigna: 'Arrastra P: abre la cara más allá de 90° y aleja P de la arista. Mira dónde cae H.',
    controles: [
      { id: 'al', etiqueta: 'diedro', min: 30, max: 150, paso: 15, inicio: 120, unidad: '°', decimales: 0, color: 'c-h' },
      { id: 'd', etiqueta: 'OP', min: 2, max: 4, paso: 0.5, inicio: 4, unidad: 'm', decimales: 1, color: 'c-o' },
    ],
    dibujo: v => ({ datos: diedroLibre(v), estado: {} }),
    arrastres: [{ id: 'punto-p', etiqueta: 'punto P de la cara que gira', color: 'c-o',
      donde: v => enPantalla(diedroLibre(v), sum([0, 0, 0.6], por([Math.cos(U.rad(v.al)), Math.sin(U.rad(v.al)), 0], RD * v.d))),
      mover: (q, v) => { const [u, w] = enPlano(diedroLibre(v), [0, 0, 0.6], [1, 0, 0], [0, 1, 0], q); return { al: U.grados(Math.atan2(w, u)), d: Math.hypot(u, w) / RD }; } }],
    lectura: v => [junto(`α = ${v.al}°`), SEP, junto(`OP = ${f(v.d)} m`), SEP, junto(`PH ${igual(largoPH(v))} m${v.al > 90 ? ', H fuera' : ''}`)],
    invitaciones: [
      { texto: 'Haz que P quede justo a 2 m de la otra cara.',
        logrado: v => casi(largoPH(v), 2),
        bien: 'OP y el diedro se compensan. ¿Hay otra manera de llegar a 2 m?' },
      { texto: 'Con OP = 3 m, aleja P lo más posible de la otra cara.',
        logrado: v => v.d === 3 && largoPH(v) >= v.d - 1e-9,
        bien: 'A 90°, P queda justo encima de la arista: PH mide lo mismo que OP.' },
      { texto: 'Consigue que H caiga sobre la otra cara, no en su prolongación.',
        logrado: v => pieH(v) > 1e-9,
        bien: 'Con diedro agudo, H cae en la cara; con obtuso, fuera de ella.' },
      { texto: 'Guarda dos diedros distintos con el mismo OP y la misma PH.',
        logrado: (v, guardados) => guardados.some(g => g.al !== v.al && g.d === v.d && casi(largoPH(g), largoPH(v)))
          && guardados.some(g => g.al === v.al && g.d === v.d),
        bien: 'Un diedro y su suplemento, como 60° y 120°, dejan a P a igual altura.' },
    ],
  };

  // ---------- La varilla y el diedro (laboratorio 3D: exploración libre, sin predicciones) ----------
  // Sombra, altura, PH y el pie H los calcula nucleo/solidos3d.js (varilla, diedro) a través de la pieza geo-espacio-3d:
  // los retos miden lo mismo que se dibuja (regla 1).
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const var3 = v => S3().varilla(v.a, v.L, 30), die3 = v => S3().diedro(v.phi, v.p);
  const mesaEspacio3d = {
    id: 'varilla-diedro-3d', titulo: 'La varilla y el diedro', pieza: 'geo-espacio-3d',
    consigna: 'Gira la escena con el dedo. Levanta la varilla y mira su sombra; después abre el diedro y sigue el pie de P.',
    controles: [
      { id: 'modo', etiqueta: 'Escena', opciones: [{ valor: 'varilla', texto: 'varilla y sombra' }, { valor: 'diedro', texto: 'diedro' }] },
      { id: 'a', etiqueta: 'ángulo de la varilla', color: 'c-h', min: 0, max: 90, paso: 5, inicio: 30, unidad: '°', decimales: 0 },
      { id: 'L', etiqueta: 'largo de la varilla', color: 'c-o', min: 1, max: 3, paso: 0.5, inicio: 2, decimales: 1 },
      { id: 'phi', etiqueta: 'abertura del diedro', color: 'c-h', min: 15, max: 165, paso: 15, inicio: 60, unidad: '°', decimales: 0 },
      { id: 'p', etiqueta: 'P a la arista', color: 'c-o', min: 1, max: 2.5, paso: 0.5, inicio: 2, decimales: 1 },
    ],
    dibujo: v => ({ datos: v.modo === 'diedro' ? { modo: 'diedro', phi: v.phi, p: v.p } : { modo: 'varilla', a: v.a, L: v.L }, estado: {} }),
    lectura: v => (v.modo === 'diedro'
      ? [{ v: 'c-h', t: `diedro ${f(v.phi, 0)}°` }, SEP, { v: 'c-i', t: `PH ${igual(die3(v).PH)}` }, SEP, die3(v).dentro ? 'H en la cara' : 'H fuera de la cara']
      : [`sombra ${igual(var3(v).sombra)}`, SEP, { v: 'c-i', t: `altura ${igual(var3(v).altura)}` }, SEP, { v: 'c-h', t: `${f(v.a, 0)}°` }]),
    invitaciones: [
      { texto: 'Haz que la sombra mida justo la mitad de la varilla.',
        logrado: v => v.modo === 'varilla' && Math.abs(var3(v).sombra - v.L / 2) < 1e-9,
        bien: 'Con 60° pasa aquí. ¿Y con otro largo? Pruébalo: depende solo del ángulo.',
        pista: 'Levanta la varilla: cuanto más parada, más corta la sombra.' },
      { texto: 'Deja la varilla con la sombra y la altura iguales.',
        logrado: v => v.modo === 'varilla' && v.a > 0 && Math.abs(var3(v).sombra - var3(v).altura) < 1e-9,
        bien: 'A 45°, sombra igual a altura. Mídelo en el triángulo, no en el dibujo.',
        pista: 'Mira cuándo el triángulo A, H, B tiene dos catetos iguales.' },
      { texto: 'Levanta la varilla hasta que su sombra sea solo un punto.',
        logrado: v => v.modo === 'varilla' && var3(v).sombra < 1e-9,
        bien: 'Perpendicular al plano: su proyección ortogonal es su pie, un punto.' },
      { texto: 'Abre el diedro hasta que el pie H caiga fuera de la cara del piso.',
        logrado: v => v.modo === 'diedro' && !die3(v).dentro,
        bien: 'Diedro obtuso: H cae en la prolongación del piso. PH sigue siendo la distancia.',
        pista: 'Pasa de 90°: la cara se inclina hacia atrás.' },
      { texto: 'Guarda dos diedros distintos en que P quede a la misma distancia PH.',
        logrado: (v, guardados) => v.modo === 'diedro' && guardados.some(g => g.modo === 'diedro' && g.phi !== v.phi
          && Math.abs(die3(g).PH - die3(v).PH) < 1e-9),
        bien: 'Mismo PH con otra abertura: PH no basta para saber el diedro.' },
    ],
  };

  // ---------- Rectas y planos en el aula (laboratorio 3D, Mesa 3.0: exploración libre, sin predicciones) ----------
  // Siete situaciones de examen dentro de un aula ABCD-EFGH (E encima de A). Ángulos, distancias y posiciones los
  // calcula nucleo/solidos3d.js (aula, posicionRectas); la pieza geo-espacio-3d dibuja lo mismo y los retos lo miden.
  const aula3 = v => S3().aula(v.sit, v.a, v.b, v.c);
  const grad = x => `${igual(x)}°`;
  const LEE_AULA = {
    secantes: g => ['AG y CE se cortan', SEP, dH(`φ ${grad(g.angulo)}`)],
    paralelas: g => ['AB y HG son paralelas', SEP, dI(`AH ${igual(g.distancia)} m`)],
    cruzadas: g => ['AC y EF se cruzan', SEP, dH(`φ ${grad(g.angulo)}`), SEP, dI(`AE ${igual(g.distancia)} m`)],
    perpendicular: g => [dI('AE ⟂ piso'), SEP, `90° con AB, AC y AD`, SEP, dI(`AE ${igual(g.distancia)} m`)],
    proyeccion: g => [dH(`θ ${grad(g.angulo)}`), SEP, `sombra AC ${igual(g.sombra)} m`, SEP, dI(`GC ${igual(g.altura)} m`)],
    tres: g => ['EA ⟂ piso, AB ⟂ ℓ', SEP, dO(`EB ${igual(g.distancia)} m`)],
    diedro: g => [dH(`α ${grad(g.angulo)}`), SEP, 'ángulo plano DAH'],
  };
  const mesaAula3d = {
    id: 'rectas-aula-3d', titulo: 'Rectas y planos en el aula', pieza: 'geo-espacio-3d',
    consigna: 'Elige una situación y gira el aula con el dedo. Cambia el largo, el ancho y el alto: mira qué medida cambia y cuál no.',
    controles: [
      { id: 'sit', etiqueta: 'Situación', opciones: [
        { valor: 'secantes', texto: 'se cortan' }, { valor: 'paralelas', texto: 'paralelas' }, { valor: 'cruzadas', texto: 'se cruzan' },
        { valor: 'perpendicular', texto: 'perpendicular al piso' }, { valor: 'proyeccion', texto: 'sombra en el piso' },
        { valor: 'tres', texto: 'tres perpendiculares' }, { valor: 'diedro', texto: 'diedro' }] },
      { id: 'a', etiqueta: 'largo AB', min: 3, max: 8, paso: 1, inicio: 6, unidad: 'm', decimales: 0 },
      { id: 'b', etiqueta: 'ancho AD', min: 3, max: 6, paso: 1, inicio: 4, unidad: 'm', decimales: 0 },
      { id: 'c', etiqueta: 'alto AE', min: 2, max: 6, paso: 1, inicio: 3, unidad: 'm', decimales: 0 },
    ],
    dibujo: v => ({ datos: { modo: 'aula', sit: v.sit, a: v.a, b: v.b, c: v.c }, estado: {} }),
    lectura: v => LEE_AULA[v.sit](aula3(v)),
    invitaciones: [
      { texto: 'En «se cruzan», haz que AC y EF formen 45°.',
        logrado: v => v.sit === 'cruzadas' && casi(aula3(v).angulo, 45, 1e-7),
        bien: 'Piso cuadrado: AC va a 45° de AB, y AB es la copia de EF.',
        pista: 'φ depende del largo y del ancho; el alto solo cambia AE.' },
      { texto: 'En «sombra en el piso», deja la diagonal AG a 45° del piso.',
        logrado: v => v.sit === 'proyeccion' && casi(aula3(v).angulo, 45, 1e-7),
        bien: 'La altura GC mide lo mismo que la sombra AC: el triángulo ACG es isósceles.',
        pista: 'Con largo 3 y ancho 4, la sombra AC mide 5. ¿Y el alto?' },
      { texto: 'En «tres perpendiculares», lleva a 5 m la distancia EB de E a la recta ℓ.',
        logrado: v => v.sit === 'tres' && casi(aula3(v).distancia, 5, 1e-9),
        bien: 'EA y AB son los catetos: 3 y 4 dan 5. El ancho no cuenta.' },
      { texto: 'Abre el diedro entre el piso y el plano ABGH hasta 45°.',
        logrado: v => v.sit === 'diedro' && casi(aula3(v).angulo, 45, 1e-7),
        bien: 'Alto igual al ancho: DAH es medio ángulo recto. El largo no cuenta.',
        pista: 'El ángulo plano vive en la pared ADHE: mira el ancho AD y el alto AE.' },
      { texto: 'En «se cortan», consigue que las diagonales AG y CE formen 90°.',
        logrado: v => v.sit === 'secantes' && casi(aula3(v).angulo, 90, 1e-7),
        bien: 'El rectángulo ACGE es un cuadrado: sus diagonales son perpendiculares.',
        pista: 'Busca que el alto AE mida lo mismo que la diagonal AC del piso.' },
      // Con el aula más alta que ancha: con las medidas de partida (ancho 4, alto 3) AH ya mide 5 y el reto venía cumplido.
      { texto: 'En «paralelas», separa AB y HG justo 5 m en un aula más alta que ancha.',
        logrado: v => v.sit === 'paralelas' && casi(aula3(v).distancia, 5, 1e-9) && v.c > v.b,
        bien: 'AH es la diagonal de la pared ADHE: ancho 3 y alto 4 dan 5.' },
    ],
  };

  return {
    unidad: 'geometria.geometria-del-espacio',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/solidos3d.js', '/nucleo/kit/piezas/geo-espacio-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-espacio.js', '/contenido/escenas/geometria/geometria-del-espacio.js'],
    historia: {
      texto: 'Un dibujo en perspectiva deforma ángulos y longitudes. En 1799, Gaspard Monge publicó un método para dibujar un objeto con dos proyecciones ortogonales sobre planos perpendiculares: una vista desde arriba y otra de frente. Con ellas, ingenieros y canteros podían medir en el papel las longitudes y los ángulos reales de una pieza antes de cortarla.',
      pregunta: '¿Por qué el ángulo que ves dibujado no siempre es el real?',
      fuente: { titulo: 'Euclides, Elementos XI (edición de D. E. Joyce)', url: 'https://math.clarku.edu/~djoyce/java/elements/bookXI/bookXI.html' },
    },
    letras: { P: 'punto fuera del plano', O: 'pie de la perpendicular', k: 'parte de un triángulo notable', a: 'arista de un cubo', x: 'lo que se busca', d: 'distancia',
      m: 'recta del plano', n: 'recta del plano', c: 'recta del plano', 'ℓ': 'recta del plano a la que se mide una distancia', r: 'recta', s: 'recta',
      'θ': 'ángulo de una recta con un plano', 'α': 'medida de un diedro', 'φ': 'ángulo entre dos rectas cruzadas' },
    glosario: [
      { termino: 'pie de la perpendicular', simple: 'El punto donde una recta parada toca el piso.',
        def: 'Punto donde toca el plano, o la recta, la línea que baja a 90° desde un punto.',
        ejemplos: ['El pie de un mástil es el punto del patio donde está plantado.', 'Si sueltas una plomada, su punta marca en el piso el pie de la perpendicular.', 'En un poste vertical, el pie de la perpendicular desde el foco es la base del poste.'] },
      { termino: 'oblicua', formas: ['oblicuas', 'oblicua', 'oblicuo'], simple: 'Inclinada: ni echada ni bien parada.',
        def: 'Recta o segmento que corta a un plano sin formar 90° con él.',
        ejemplos: ['El cable que baja de la punta de un mástil a una estaca es una oblicua.', 'Una escalera apoyada en la pared es oblicua respecto del piso.', 'Una varilla inclinada 30° hacia un lado es oblicua, aunque forme 90° con una recta del piso.'] },
      { termino: 'proyección ortogonal', simple: 'La sombra de algo cuando el sol está justo encima.',
        def: 'Figura que queda en un plano cuando cada punto baja hasta él por una perpendicular.',
        ejemplos: ['Con el sol justo encima, tu sombra en el piso es tu proyección ortogonal.', 'La proyección ortogonal de un poste bien parado es un solo punto.', 'Una viga de 13 m con la punta a 5 m de altura se proyecta en 12 m.'] },
      { termino: 'ángulo con el plano', formas: ['ángulo con el plano', 'ángulo de una recta con un plano', 'ángulo entre una recta y un plano'], simbolo: 'θ', simple: 'Cuánto se levanta una recta sobre el piso.',
        def: 'El que forma una recta con su sombra perpendicular sobre ese plano. Va de 0° a 90°.',
        ejemplos: ['Una rampa que sube poco tiene un ángulo chico con el plano del piso.', 'Una escalera casi parada forma cerca de 90° con el piso.', 'Si una antena forma 25° con la vertical, con el techo forma 65°.'] },
      { termino: 'tres perpendiculares', formas: ['teorema de las tres perpendiculares', 'tres perpendiculares'], simple: 'Dos ángulos rectos conocidos que aseguran un tercero.',
        def: 'Teorema: si PA cae a 90° sobre un plano y AB forma 90° con una recta suya, PB también.',
        ejemplos: ['Foco a 4 m de alto, pie a 3 m del borde: está a 5 m.', 'El agua de un techo inclinado llega a la canaleta en ángulo recto.', 'La distancia de una lámpara colgada a la arista del techo sale de un triángulo rectángulo.'] },
      { termino: 'distancia a una recta', formas: ['distancia a una recta', 'distancia de un punto a una recta'], simple: 'El camino más corto desde un punto hasta una línea.',
        def: 'Largo del segmento perpendicular que va de un punto a una recta.',
        ejemplos: ['De una cámara en un poste a la línea donde una pared toca el piso.', 'De un dron quieto en el aire a una carretera recta.', 'De la punta de una pirámide a un lado de su base.'] },
      { termino: 'diedro', formas: ['ángulo diedro', 'diedros', 'diedro'], simbolo: 'α', simple: 'La abertura entre dos tapas unidas por un lomo.',
        def: 'Abertura entre dos caras planas que comparten su borde recto, como una puerta entreabierta y la pared.',
        ejemplos: ['Una laptop abierta: la pantalla y el teclado, unidos por la bisagra.', 'Un libro entreabierto: dos hojas y el lomo.', 'Las dos aguas de un techo, unidas en la cumbrera.'] },
      { termino: 'ángulo plano', formas: ['ángulo plano del diedro', 'ángulo plano'], simple: 'El ángulo que mide de verdad cuánto se abrió.',
        def: 'Medida de un diedro: dos rayos a 90° de la arista, uno en cada cara, desde un mismo punto.',
        ejemplos: ['En una puerta, el ángulo entre su borde de abajo y el zócalo de la pared.', 'En un libro, el ángulo entre dos renglones que salen del mismo punto del lomo.', 'En una laptop, el que se ve mirándola justo de costado.'] },
      { termino: 'rectas cruzadas', formas: ['rectas cruzadas', 'recta cruzada'], simple: 'Dos líneas que pasan una sobre otra sin tocarse.',
        def: 'Dos rectas del espacio que no se cortan ni son paralelas: no caben en un mismo plano.',
        ejemplos: ['Un puente peatonal y la pista que pasa por debajo.', 'En un cubo, una arista vertical y una diagonal de la base que no la toca.', 'Las rutas de dos aviones que vuelan a alturas distintas.'] },
      { termino: 'perpendicular común', simple: 'El puentecito más corto entre dos líneas que no se tocan.',
        def: 'Único segmento que forma 90° con dos rectas cruzadas a la vez. Su largo es la distancia entre ellas.',
        ejemplos: ['Entre un puente y la pista, el segmento vertical en el punto donde se cruzan.', 'Entre dos cables horizontales a distinta altura, el tramo vertical en el cruce.', 'Entre dos aristas cruzadas de un cubo, la arista que las une.'] },
      { termino: 'triedro', formas: ['ángulo triedro', 'triedros', 'triedro'], simple: 'Un rincón de tres caras, como la esquina de una caja.',
        def: 'Rincón de tres caras planas que salen de un mismo vértice.',
        ejemplos: ['La esquina de un cuarto: dos paredes y el piso.', 'La punta de una carpa de tres lados.', 'Caras de 80°, 100° y 120°: suman 300° y cierran.'] },
      { termino: 'desarrollo', simple: 'La caja desarmada y extendida sobre la mesa.',
        def: 'Figura plana que se obtiene al abrir las caras de un sólido o de un rincón sobre la mesa.',
        ejemplos: ['Una caja de cartón desarmada y aplanada.', 'Las tres caras de un rincón cortadas por una arista y abiertas.', 'El molde de papel con el que se arma un dado.'] },
    ],
    // Laboratorio: primero el aula en 3D (siete situaciones, Mesa 3.0) y la varilla y el diedro; las tres mesas libres
    // son más ricas que sus ideas (rango completo, caso límite y un control más).
    laboratorio: [mesaAula3d, mesaEspacio3d, mesaSombra, mesaTres, mesaDiedro],
    laboratorioIdeas: {
      'rectas-aula-3d': ['rectas-cruzadas', 'recta-perpendicular', 'proyeccion-y-angulo', 'tres-perpendiculares', 'diedro'],
      'varilla-diedro-3d': ['proyeccion-y-angulo', 'diedro'],
      'sombra-libre': ['proyeccion-y-angulo'],
      'tres-perpendiculares-libre': ['tres-perpendiculares'],
      'diedro-abierto': ['diedro'],
    },
    ideas: [ideaPerp, ideaProy, ideaTres, ideaDiedro, ideaCruz, ideaTri],
  };
});
