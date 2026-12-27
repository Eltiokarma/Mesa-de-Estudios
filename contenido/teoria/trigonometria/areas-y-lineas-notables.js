/*
 * Teoría de «Áreas y líneas notables con trigonometría» (trigonometria.areas-y-lineas-notables), para 5.º de secundaria y
 * preuniversitario. Fuente del contenido: la propuesta docs/etapa18/propuesta-trigonometria.areas-y-lineas-notables.md
 * (Etapa 18, 22 dic 2026; Gerson delegó el criterio: sus decisiones están en la sección 9). Compañera: Mara (coneja),
 * cercana y rigurosa: antes de sustituir, dice qué ángulo está entre qué lados.
 *
 * Cinco ideas: `area-dos-lados` (S = ½ b c sen A con el ángulo comprendido; A y 180° − A dan la misma área),
 * `heron-semiangulos` (Herón y el seno y el coseno de la mitad de un ángulo, solo con los lados), `area-y-radios`
 * (S = p · r, S = abc/(4R) y S = rₐ(p − a)), `cevianas` (una ceviana reparte el área como reparte la base; la bisectriz
 * parte la base en razón c : b y su largo sale por áreas; cualquier ceviana sale con la ley de cosenos) y
 * `area-cuadrilatero` (S = ½ d₁ d₂ sen θ, o dos triángulos con una diagonal común).
 * Objeto de cada primera pantalla (pieza nueva trig-area, dibujos de prueba): la laptop abierta vista de costado, el
 * terreno con estacas, la plaza con su pileta, la chacra partida por un cerco y la cometa de dos varillas.
 *
 * REGLA DE COLORES DE LA UNIDAD (propuesta §6; la de la rama: los ángulos en carmín, sin verde):
 *   - carmín (h): los ángulos A, B, C, θ y sus mitades, con su arco;
 *   - turquesa (i): los lados y las diagonales que se dan: a, b, c, d₁, d₂;
 *   - naranja (o): los largos que se calculan sobre la figura: la altura h, los radios r, R, rₐ y la ceviana t;
 *   - violeta (f): el área S (también S₁ y S₂), lo que se busca casi siempre;
 *   - tinta: los vértices, p, los objetos y lo que se pide antes de hallarlo («?»).
 *   La respuesta lleva el color de su magnitud. Verde: no se usa. Lo comprueba areas-y-lineas-notables.test.js.
 *   El laboratorio usa los mismos colores desde la segunda auditoría (23 dic): ángulos carmín, lados turquesa,
 *   largos calculados naranja y S violeta.
 * Letras (propuesta §5, campo `letras`): A, B, C los vértices y, en una fórmula, su ángulo; a, b, c los lados opuestos;
 * S el área (S₁, S₂ las dos partes); h una altura; p el semiperímetro; r, R, rₐ inradio, circunradio y exradio; I y O sus
 * centros; D el pie de una ceviana y t su largo; d₁, d₂, θ y E las diagonales, su ángulo y su cruce; K, L, M, N los
 * vértices de un cuadrilátero de examen.
 * Lo que se da por sabido y va en Datos cada vez: la ley de senos (a/sen A = 2R), la ley de cosenos, sen(180° − x) = sen x
 * y sen 2x = 2 sen x cos x. Lo que no entra: ley de tangentes, proyecciones, bisectriz exterior, Brahmagupta.
 * Errores: TR10 y TR25 son de docs/investigacion/trigonometria-ideas-erroneas.md (parcial); T-HM, T-PER y T-NUM de
 * docs/investigacion/etapa19/trigonometria.areas-y-lineas-notables.md (por verificar); los demás son hipótesis de aula.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: elegir la fórmula de área o de línea notable que usa justo los datos que se tienen.
 *   Persona y condiciones: postulante de 5.º o de academia, celular de 360 px de gama baja, con o sin conexión.
 *   Resultado observable: calcula áreas con dos lados y su ángulo, con Herón, con un radio o con dos diagonales;
 *     despeja un lado, un ángulo o un radio; halla el pie y el largo de una bisectriz y de cualquier ceviana.
 *   Orden de atención: 1.º el objeto · 2.º el ángulo entre los dos lados · acción: mover un vértice, un punto o un ángulo.
 *   Estados: juego sin tocar · probando · predicción pendiente · coincide / no coincide · paso de «Mira» · caso nuevo.
 *   Duda que resuelve: ¿por qué 40° y 140° dan la misma área?, ¿cuándo no hay triángulo?, ¿qué radio va en cada fórmula?
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/trig-area.js'))
    : fabrica(root.Kit, root.Kit.piezas['trig-area']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, TA) {
  'use strict';

  // ======================= Ayudas (Etapa 18) =======================
  // <<CASOS: desde aquí hasta «CASOS>>» lo copia herramientas a plantillas/trig-areas/generador.js (la práctica).
  const SEP = '   ·   ';
  const RADG = Math.PI / 180;
  const sen = g => Math.sin(g * RADG), cos = g => Math.cos(g * RADG);
  const fx = (v, d = 2) => Kit.formatear(Math.abs(v) < 5e-10 ? 0 : v, d);
  const dH = t => ({ v: 'c-h', t }), dI = t => ({ v: 'c-i', t }), dO = t => ({ v: 'c-o', t }), dF = t => ({ v: 'c-f', t });
  const AN = { A: dH('A'), B: dH('B'), C: dH('C'), th: dH('θ') };
  const LA = { a: dI('a'), b: dI('b'), c: dI('c') };
  const D1 = { sub: [dI('d'), '1'] }, D2 = { sub: [dI('d'), '2'] };
  const SS = dF('S'), HH = dO('h'), RR = dO('R'), rr_ = dO('r'), RA = { sub: [dO('r'), 'a'] }, TT = dO('t');
  const S1 = { sub: [dF('S'), '1'] }, S2 = { sub: [dF('S'), '2'] };
  const MEDIO = { frac: ['1', '2'] };
  const mitad = x => ({ frac: [x, '2'] });
  // «=» si el número se ve exacto con los decimales que se escriben; si no, «≈».
  const igu = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-9 ? '=' : '≈');
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Números exactos (n/d)·√r, con r sin cuadrados: los valores notables y sus productos.
  function EX(n, d = 1, r = 1) {
    if (n === 0) return { n: 0, d: 1, r: 1 };
    let k = 1;
    for (let q = 2; q * q <= r; q++) while (r % (q * q) === 0) { r /= q * q; k *= q; }
    n *= k; if (d < 0) { n = -n; d = -d; }
    const m = mcd(n, d);
    return { n: n / m, d: d / m, r };
  }
  const exM = (...xs) => xs.reduce((u, w) => EX(u.n * w.n, u.d * w.d, u.r * w.r));
  const exV = u => u.n / u.d * Math.sqrt(u.r);
  const exT = u => (u.n === 0 ? '0' : `${u.n < 0 ? '−' : ''}${Math.abs(u.n) === 1 && u.r > 1 ? '' : Math.abs(u.n)}${u.r > 1 ? '√' + u.r : ''}${u.d > 1 ? '/' + u.d : ''}`);
  // Un número exacto con su unidad y, si lleva raíz, su valor aproximado: «9√3 cm² (unos 15,59)».
  const exU = (u, un) => `${exT(u)}${un ? ' ' + un : ''}`;
  // Seno y coseno exactos de los ángulos de la convención del examen (30°, 37°, 45°, 53°, 60°, 90° y sus suplementos).
  const SN = { 0: EX(0), 30: EX(1, 2), 37: EX(3, 5), 45: EX(1, 2, 2), 53: EX(4, 5), 60: EX(1, 2, 3), 90: EX(1) };
  const CN = { 0: EX(1), 30: EX(1, 2, 3), 37: EX(4, 5), 45: EX(1, 2, 2), 53: EX(3, 5), 60: EX(1, 2), 90: EX(0) };
  const senEx = g => SN[g <= 90 ? g : 180 - g];
  const cosEx = g => (g <= 90 ? CN[g] : exM(EX(-1), CN[180 - g]));
  // Azar con semilla para «Ahora tú» y «Así se resuelve».
  function azar(sem) {
    let q = (sem * 2654435761 + 1818181) >>> 0;
    const rr = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    rr.ent = (lo, hi) => lo + Math.floor(rr() * (hi - lo + 1));
    rr.uno = xs => xs[Math.floor(rr() * xs.length)];
    return rr;
  }
  // Opciones de «Ahora tú»: la correcta y hasta tres distractores sin repetir texto ni valor (la app las baraja). Cada
  // distractor es [id, texto, código de error, explicación, valor?]. Un valor a menos del 2 % del de la correcta no entra.
  function opcionesAT(correcta, valorOk, distractores) {
    const vistos = new Set([correcta]), out = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || d[1] === null || d[1] === undefined || vistos.has(d[1])) continue;
      if (typeof d[4] === 'number' && (!Number.isFinite(d[4]) || d[4] <= 0 || (Number.isFinite(valorOk) && Math.abs(d[4] - valorOk) < 0.02 * Math.abs(valorOk)))) continue;
      vistos.add(d[1]);
      out.push({ id: d[0], texto: d[1], error: d[2], siFuera: d[3] });
      if (out.length === 4) break;
    }
    return out;
  }
  // Tres de cuatro distractores, sin que siempre falte el mismo (así la correcta no queda siempre en un extremo).
  const tresDe = (rr, xs) => { const k = rr.ent(0, xs.length - 1); return xs.filter((_, i) => i !== k); };
  const ciclo = (xs, sem) => xs[((sem % xs.length) + xs.length) % xs.length];
  // Un caso de «Ahora tú» que no repite un ejemplo, la predicción ni los primeros casos de «Así se resuelve».
  const firma = x => Kit.plano(x).replace(/\s+/g, ' ').trim();
  function sinRepetir(caso, sem, idea) {
    const previos = new Set((idea.ejemplos || []).map(e => firma(e.enunciado)).concat([firma(idea.predice.pregunta)]));
    if (idea.resuelve) for (let s = 0; s < 12; s++) previos.add(firma(idea.resuelve.generar(s).enunciado));
    for (let i = 0; i < 300; i++) {
      const c = caso(azar(sem * 7 + 17 + i * 7919));
      if (c && c.opciones.length >= 4 && !previos.has(firma(c.pregunta))) return c;
    }
    throw new Error(`${caso.name}: no salió un caso distinto de los ejemplos`);
  }
  // Datos que se repiten (contrato, punto 13): fórmulas y valores, nunca el paso hecho.
  const DN = {
    not: 'sen 30° = 1/2; sen 37° = 3/5; sen 45° = √2/2; sen 53° = 4/5; sen 60° = √3/2',
    cosn: 'cos 30° = √3/2; cos 37° = 4/5; cos 45° = √2/2; cos 53° = 3/5; cos 60° = 1/2',
    // 37° y 53° no son exactos (cierre, 23 dic): se dice de dónde salen, como en «Triángulos rectángulos».
    n345: '37° y 53°: los ángulos del triángulo 3-4-5, redondeados (convención del examen)',
    sup: 'sen(180° − x) = sen x y cos(180° − x) = −cos x',
    lal: 'S = ½ b c sen A, con A el ángulo comprendido entre b y c',
    suma: 'A + B + C = 180° en todo triángulo',
    p: 'p = (a + b + c)/2, el semiperímetro',
    heron: 'S = √(p(p − a)(p − b)(p − c))',
    cosMitad: 'cos(A/2) = √(p(p − a)/(bc))',
    senMitad: 'sen(A/2) = √((p − b)(p − c)/(bc))',
    altura: 'S = a · h/2, con h la altura sobre el lado a',
    pr: 'S = p · r, con r el inradio',
    abcR: 'S = abc/(4R), con R el circunradio',
    exr: 'S = rₐ(p − a), con rₐ el exradio del lado a',
    senos: 'a/sen A = b/sen B = c/sen C = 2R (ley de senos)',
    cosenos: 'Ley de cosenos: a² = b² + c² − 2bc cos A, y lo mismo con los otros lados',
    reparto: 'Con D en BC: área de ABD entre área de ADC = BD/DC',
    bisPie: 'Si AD es bisectriz de A: BD/DC = c/b',
    bisLargo: 't = 2bc cos(A/2)/(b + c), el largo de la bisectriz de A',
    doble: 'sen 2x = 2 sen x cos x',
    cuad: 'S = ½ d₁ d₂ sen θ, con θ el ángulo entre las diagonales',
  };
  const raizTxt = N => (Math.abs(Math.sqrt(N) - Math.round(Math.sqrt(N))) < 1e-9 ? fx(Math.sqrt(N)) : `√${fx(N)}`);
  // Herón: el producto p(p − a)(p − b)(p − c), que es el cuadrado del área.
  const heronN = (av, bv, cv) => { const p = (av + bv + cv) / 2; return p * (p - av) * (p - bv) * (p - cv); };
  // Número racional n/d como texto: decimal si es corto y exacto (hasta 3 cifras), si no, fracción.
  function racT(n, d) {
    const m = mcd(n, d); n /= m; d /= m;
    if (d < 0) { n = -n; d = -d; }
    let q = d; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5;
    return q === 1 && d <= 1000 ? fx(n / d, 3) : `${n}/${d}`;
  }
  // CASOS>> (fin de las ayudas comunes con la práctica; los constructores de cada idea van marcados aparte)

  // ======================= Figuras (pieza trig-area, sobre trig-plano) =======================
  // Triángulo por sus lados: B en el origen, C sobre el eje x, A arriba (a = BC, b = CA, c = AB).
  function porLados(av, bv, cv) {
    const x = (cv * cv - bv * bv + av * av) / (2 * av);
    return { A: [x, Math.sqrt(Math.max(0, cv * cv - x * x))], B: [0, 0], C: [av, 0] };
  }
  const centro = T => [(T.A[0] + T.B[0] + T.C[0]) / 3, (T.A[1] + T.B[1] + T.C[1]) / 3];
  const dirG = (V, Q) => Math.atan2(Q[1] - V[1], Q[0] - V[0]) / RADG;
  // Arco del ángulo en V, entre los rayos hacia P1 y P2 (el lado corto del giro).
  function arcoEn(V, P1, P2, r, rotulo, extra) {
    const de = dirG(V, P1);
    let s = dirG(V, P2) - de;
    while (s > 180) s -= 360;
    while (s <= -180) s += 360;
    return Object.assign({ cx: V[0], cy: V[1], de, a: de + s, r, espiral: 0, flecha: false, color: 'h', rotulo }, extra);
  }
  // Rótulo de un segmento, a un lado de su punto medio, del lado contrario al punto Opp; dist en unidades del problema.
  function rotLado(P1, P2, Opp, texto, color, dist, extra) {
    const mx = (P1[0] + P2[0]) / 2, my = (P1[1] + P2[1]) / 2, L = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]) || 1;
    let nx = -(P2[1] - P1[1]) / L, ny = (P2[0] - P1[0]) / L;
    if (nx * (Opp[0] - mx) + ny * (Opp[1] - my) > 0) { nx = -nx; ny = -ny; }
    return Object.assign({ x: mx + nx * dist, y: my + ny * dist - (ny < -0.5 ? 0.45 * dist : 0), texto, color, ancla: nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle' }, extra);
  }
  // Nombre de un vértice, hacia afuera desde el punto G.
  function rotVert(V, G, texto, dist, extra) {
    const dx = V[0] - G[0], dy = V[1] - G[1], L = Math.hypot(dx, dy) || 1;
    return Object.assign({ x: V[0] + dx / L * dist, y: V[1] + dy / L * dist - (dy < 0 ? 0.55 * dist : 0), texto }, extra);
  }
  function caja(pts, k = 0.16, abajo = 0) {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mg = k * Math.max(x1 - x0, y1 - y0);
    return { x: [x0 - mg, x1 + mg], y: [y0 - mg - abajo, y1 + mg] };
  }
  /* Triángulo de examen (o con objeto) a escala. T = { A, B, C }. o = {
   *   lados: { a: { t, color }, b, c },   el texto va junto a su lado (color 'i' para un dato; sin color, tinta)
   *   angulos: { A: 'texto', B, C },        arco carmín con su texto
   *   objeto, segmentos, rotulos, arcos, puntos, circulos (se suman), ventana, letras: false (sin nombres), alt } */
  function triFig(T, o = {}) {
    const G = centro(T), Lx = Math.max(Math.hypot(T.A[0] - T.B[0], T.A[1] - T.B[1]), Math.hypot(T.C[0] - T.B[0], T.C[1] - T.B[1]), Math.hypot(T.A[0] - T.C[0], T.A[1] - T.C[1]));
    const k = Lx * 0.075, L = o.lados || {}, An = o.angulos || {};
    const seg = (P, Q, l) => ({ de: P, a: Q, color: l && l.color ? l.color : undefined, grosor: l && l.color ? undefined : 'contorno' });
    const segs = [seg(T.B, T.C, L.a), seg(T.C, T.A, L.b), seg(T.A, T.B, L.c)];
    const rot = [];
    if (L.a) rot.push(rotLado(T.B, T.C, T.A, L.a.t, L.a.color, 1.25 * k));
    if (L.b) rot.push(rotLado(T.C, T.A, T.B, L.b.t, L.b.color, k));
    if (L.c) rot.push(rotLado(T.A, T.B, T.C, L.c.t, L.c.color, k));
    if (o.letras !== false) rot.push(rotVert(T.A, G, 'A', 1.1 * k), rotVert(T.B, G, 'B', 1.1 * k), rotVert(T.C, G, 'C', 1.1 * k));
    const arcos = [];
    const ra = 0.13 * Lx;
    if (An.A) arcos.push(arcoEn(T.A, T.B, T.C, ra, An.A));
    if (An.B) arcos.push(arcoEn(T.B, T.C, T.A, ra, An.B));
    if (An.C) arcos.push(arcoEn(T.C, T.A, T.B, ra, An.C));
    return {
      ejes: false, ventana: o.ventana || caja([T.A, T.B, T.C, ...(o.mas || [])], 0.2, 0.05 * Lx),
      objeto: o.objeto, circulos: o.circulos || [], puntos: o.puntos || [],
      segmentos: segs.concat(o.segmentos || []), arcos: arcos.concat(o.arcos || []), rotulos: rot.concat(o.rotulos || []),
      alt: o.alt || 'Triángulo ABC',
    };
  }
  const fig = (datos, estado = {}) => ({ pieza: 'trig-area', datos, estado });

  // ======================= Idea 1: dos lados y su ángulo =======================
  // Objeto: una laptop vista de costado. Bisagra A en el origen, base AC = b = 24 cm sobre la mesa, pantalla AB = c = 20 cm.
  // Cambia: el ángulo A de la bisagra, de 25° en 25° (ningún par del juego suma 180°). · Permanece: b y c. · Progresa: la
  // altura h de la punta B, que sube hasta 90° y vuelve a bajar. · Se reserva: un par suplementario (la predicción).
  const LB = 24, LC = 20;
  const VL = { x: [-19.5, 27.5], y: [-6.6, 22.6] };
  function laptop(Ad, o = {}) {
    const A = [0, 0], C = [LB, 0], B = [LC * cos(Ad), LC * sen(Ad)], H = [B[0], 0], hv = B[1];
    const segs = [{ de: A, a: C, color: 'i' }, { de: A, a: B, color: 'i' }, { de: B, a: C, grosor: 'contorno', discontinua: true }];
    if (o.altura !== false) {
      segs.push({ de: B, a: H, color: 'o', discontinua: true, desde: o.desdeH || 0 });
      if (H[0] < -0.2) segs.push({ de: H, a: A, discontinua: true, grosor: 'cuadricula', desde: o.desdeH || 0 });
    }
    const uB = [cos(Ad), sen(Ad)];
    const rot = [
      { x: LB / 2, y: -4.9, texto: 'b = 24 cm', color: 'i' },
      o.c === null ? null : Ad > 90 ? { x: B[0] + 1.6, y: Math.min(B[1] + 1.6, 20.6), texto: o.c === undefined ? 'c = 20 cm' : o.c, color: 'i', ancla: 'start' }
        : rotLado(A, B, C, o.c === undefined ? 'c = 20 cm' : o.c, 'i', 2.6),
      { x: 0, y: -4.9, texto: 'A' }, { x: LB + 0.4, y: -4.9, texto: 'C' },
      { x: B[0] + uB[0] * 1.7, y: B[1] + uB[1] * 1.7 + 0.4, texto: 'B', ancla: uB[0] > 0.3 ? 'start' : uB[0] < -0.3 ? 'end' : 'middle' },
    ].filter(Boolean);
    if (o.altura !== false && o.h !== null) rot.push({ x: H[0] - 0.7, y: hv * 0.42, texto: o.h || 'h', color: 'o', ancla: 'end', desde: o.desdeH || 0 });
    return {
      ejes: false, ventana: VL, objeto: { tipo: 'laptop', A, C, B },
      segmentos: segs.concat(o.segmentos || []),
      arcos: [arcoEn(A, C, B, Ad > 120 ? 2.6 : 3.2, o.ang === undefined ? `${fx(Ad)}°` : o.ang)].concat(o.arcos || []),
      rotulos: rot.concat(o.rotulos || []),
      alt: o.alt || `Laptop de costado: base de 24 cm, pantalla de 20 cm abierta ${fx(Ad)} grados; la punta sube ${fx(hv, 1)} cm sobre la mesa`,
    };
  }
  const areaLap = Ad => LB * LC * sen(Ad) / 2;
  function lectura1(Ad) {
    const hv = LC * sen(Ad);
    return [HH, ` ≈ ${fx(hv, 1)} cm`, SEP, SS, ' = ', { frac: [['24 · ', HH], '2'] }, ` ≈ ${fx(areaLap(Ad), 1)} cm²`];
  }

  // ---------- Ejemplos de la idea 1 (cuentas rehechas aparte en areas-y-lineas-notables.test.js, CUENTAS_1) ----------
  const tri1 = (bv, cv, Ad, o = {}) => {
    const A = [0, 0], C = [bv, 0], B = [cv * cos(Ad), cv * sen(Ad)];
    return triFig({ A, B, C }, Object.assign({ lados: { b: { t: o.b || `${fx(bv)}`, color: 'i' }, c: { t: o.c || `${fx(cv)}`, color: 'i' }, a: o.a ? { t: o.a } : undefined },
      angulos: { A: o.A === undefined ? `${fx(Ad)}°` : o.A, B: o.B, C: o.C }, alt: o.alt || `Triángulo con lados ${fx(bv)} y ${fx(cv)} que forman ${fx(Ad)} grados en A` }, o.mas || {}));
  };
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'Con un ángulo de 30°', enunciado: ['Dos lados de un triángulo miden 10 cm y 7 cm, y forman un ángulo de 30°. ¿Cuánto mide su área?'],
      datos: [DN.lal, 'sen 30° = 1/2'], figura: fig(tri1(10, 7, 30, { b: '10 cm', c: '7 cm' })),
      solucion: [{ texto: 'Los dos lados salen de la misma esquina y el ángulo de 30° está entre ellos: es el ángulo comprendido. Se reemplaza en la fórmula:', ecuacion: [SS, ' = ', MEDIO, ' · 10 · 7 · sen 30° = ', MEDIO, ' · 70 · ', MEDIO, ' = 17,5 cm²'] }],
      respuesta: [dF('17,5 cm²')] },
    { nivel: 1, titulo: 'Con un ángulo obtuso', enunciado: ['Dos lados de un triángulo miden 8 m y 9 m, y el ángulo entre ellos mide 150°. ¿Cuánto mide su área?'],
      datos: [DN.lal, DN.sup, 'sen 30° = 1/2'], figura: fig(tri1(8, 9, 150, { b: '8 m', c: '9 m' })),
      solucion: [{ texto: 'El ángulo obtuso también es el comprendido. Su seno es el de su suplemento, 30°, así que la cuenta es igual de corta:', ecuacion: [SS, ' = ', MEDIO, ' · 8 · 9 · sen 150° = ', MEDIO, ' · 72 · ', MEDIO, ' = 18 m²'] }],
      respuesta: [dF('18 m²')] },
    { nivel: 1, titulo: 'Con un ángulo de 53°', enunciado: ['Un terreno triangular tiene dos lados de 10 m y 15 m que forman un ángulo de 53°. ¿Cuánto mide su área?'],
      datos: [DN.lal, 'sen 53° = 4/5', DN.n345], figura: fig(tri1(15, 10, 53, { b: '15 m', c: '10 m', mas: { objeto: undefined } })),
      solucion: [{ texto: 'Se multiplican los dos lados, la mitad y el seno del ángulo que forman:', ecuacion: [SS, ' = ', MEDIO, ' · 15 · 10 · ', { frac: ['4', '5'] }, ' = 75 · ', { frac: ['4', '5'] }, ' = 60 m²'] }],
      respuesta: [dF('60 m²')] },
    { nivel: 1, titulo: 'Con un ángulo de 60°', enunciado: ['Dos lados de un triángulo miden 6 cm cada uno y forman un ángulo de 60°. ¿Cuánto mide su área?'],
      datos: [DN.lal, 'sen 60° = √3/2'], figura: fig(tri1(6, 6, 60, { b: '6 cm', c: '6 cm' })),
      solucion: [{ texto: 'El resultado lleva la raíz de 3, porque el seno de 60° la lleva. Se deja exacto:', ecuacion: [SS, ' = ', MEDIO, ' · 6 · 6 · ', { frac: ['√3', '2'] }, ' = 9√3 cm²'] }, { texto: 'Con calculadora, 9√3 ≈ 15,59 cm².' }],
      respuesta: [dF('9√3 cm²')] },
    { nivel: 1, titulo: 'Con el ángulo recto', enunciado: ['Los catetos de un triángulo rectángulo miden 7 cm y 12 cm. Calcula su área con la fórmula del seno.'],
      datos: [DN.lal, 'sen 90° = 1'], figura: fig(tri1(12, 7, 90, { b: '12 cm', c: '7 cm', A: '90°' })),
      solucion: [{ texto: 'Los catetos forman el ángulo recto, que es el comprendido. Como sen 90° = 1, sale lo mismo que base por altura entre dos:', ecuacion: [SS, ' = ', MEDIO, ' · 12 · 7 · 1 = 42 cm²'] }],
      respuesta: [dF('42 cm²')] },
    { nivel: 2, titulo: 'Despejar un lado', enunciado: ['Un triángulo tiene 20 cm² de área. Dos de sus lados forman 30° y uno de ellos mide 8 cm. ¿Cuánto mide el otro?'],
      datos: [DN.lal, 'sen 30° = 1/2'], figura: fig(tri1(8, 10, 30, { b: '8 cm', c: '?' })),
      solucion: [{ texto: 'Se escribe la fórmula con lo que se sabe y queda una ecuación con el lado que falta, c:', ecuacion: ['20 = ', MEDIO, ' · 8 · ', LA.c, ' · ', MEDIO, ' = 2', LA.c] }, { texto: 'Se despeja:', ecuacion: [LA.c, ' = 20 ÷ 2 = 10 cm'] }],
      respuesta: [dI('10 cm')] },
    { nivel: 2, titulo: 'Despejar el ángulo', enunciado: ['Dos lados de un triángulo miden 6 m y 10 m, y su área es 15 m². ¿Cuánto puede medir el ángulo entre esos lados?'],
      datos: [DN.lal, DN.sup, 'sen 30° = 1/2'], figura: fig(tri1(10, 6, 30, { b: '10 m', c: '6 m', A: '?' })),
      solucion: [{ texto: 'Se despeja el seno del ángulo:', ecuacion: ['15 = ', MEDIO, ' · 6 · 10 · sen ', AN.A, SEP, 'sen ', AN.A, ' = ', { frac: ['15', '30'] }, ' = ', MEDIO] },
        { texto: 'Dos ángulos de un triángulo tienen seno 1/2: 30° y su suplemento, 150°. Los dos dan un triángulo con esa área.' }],
      respuesta: [dH('30°'), ' o ', dH('150°')] },
    { nivel: 2, titulo: 'Un triángulo equilátero', enunciado: ['¿Cuánto mide el área de un triángulo equilátero de 8 cm de lado?'],
      datos: [DN.lal, 'sen 60° = √3/2', 'Cada ángulo de un triángulo equilátero mide 60°'], figura: fig(tri1(8, 8, 60, { b: '8 cm', c: '8 cm', A: '' })),
      solucion: [{ texto: 'Primero el ángulo: en un triángulo equilátero los tres miden 60°. Cualquier par de lados forma 60°:', ecuacion: [SS, ' = ', MEDIO, ' · 8 · 8 · ', { frac: ['√3', '2'] }, ' = 16√3 cm²'] }, { texto: 'Con calculadora, unos 27,71 cm².' }],
      respuesta: [dF('16√3 cm²')] },
    { nivel: 2, titulo: 'Un paralelogramo', enunciado: ['Los lados de un paralelogramo miden 10 cm y 6 cm, y forman un ángulo de 37°. ¿Cuánto mide su área?'],
      datos: [DN.lal, 'sen 37° = 3/5', DN.n345, 'El segmento entre dos esquinas opuestas parte el paralelogramo en dos triángulos iguales'],
      figura: fig((() => { const A = [0, 0], C = [10, 0], B = [6 * cos(37), 6 * sen(37)], D = [10 + B[0], B[1]];
        const d = triFig({ A, B, C }, { lados: { b: { t: '10 cm', color: 'i' }, c: { t: '6 cm', color: 'i' } }, angulos: { A: '37°' }, letras: false, mas: [D], alt: 'Paralelogramo de lados 10 y 6 cm con un ángulo de 37 grados, partido en dos triángulos' });
        d.segmentos.push({ de: B, a: D, grosor: 'contorno' }, { de: C, a: D, grosor: 'contorno' }); return d; })()),
      solucion: [{ texto: 'El segmento entre dos esquinas opuestas lo parte en dos triángulos iguales; cada uno tiene los lados 10 y 6 con el ángulo de 37° entre ellos:', ecuacion: [SS, ' de uno = ', MEDIO, ' · 10 · 6 · ', { frac: ['3', '5'] }, ' = 18 cm²'] }, { texto: 'El paralelogramo es el doble: 36 cm².' }],
      respuesta: [dF('36 cm²')] },
    { nivel: 2, titulo: 'Una altura desde el área', enunciado: ['En un triángulo, dos lados de 12 m y 10 m forman 127°. ¿Cuánto mide la altura trazada sobre el lado de 10 m?'],
      datos: [DN.lal, DN.sup, 'sen 53° = 4/5', DN.n345, DN.altura.replace('a · h/2', 'lado · h/2').replace('el lado a', 'ese lado')], figura: fig(tri1(12, 10, 127, { b: '12 m', c: '10 m' })),
      solucion: [{ texto: 'Primero el área, con los dos lados y su ángulo:', ecuacion: [SS, ' = ', MEDIO, ' · 12 · 10 · ', { frac: ['4', '5'] }, ' = 48 m²'] },
        { texto: 'Después, el área también es el lado de 10 m por su altura entre dos. Se despeja h:', ecuacion: ['48 = ', { frac: [['10 · ', HH], '2'] }, SEP, HH, ' = ', { frac: ['96', '10'] }, ' = 9,6 m'] }],
      respuesta: [dO('9,6 m')] },
    { nivel: 3, titulo: 'Lados que se diferencian', enunciado: ['Un terreno triangular tiene un ángulo de 60°. Los dos lados que lo forman se diferencian en 4 m, y el mayor mide 12 m. ¿Cuánto mide el área del terreno?'],
      alternativas: ['12√3 m²', '24√3 m²', '48 m²', '48√3 m²', '24 m²'], datos: [DN.lal, 'sen 60° = √3/2; cos 60° = 1/2'],
      figura: fig(tri1(12, 8, 60, { b: '12 m', c: '? = 12 − 4' })),
      solucion: [{ texto: 'El otro lado mide 12 − 4 = 8 m, y el de 60° es el ángulo que forman los dos:', ecuacion: [SS, ' = ', MEDIO, ' · 12 · 8 · ', { frac: ['√3', '2'] }, ' = 24√3 m²'] },
        { texto: '12√3 saca la mitad dos veces; 48√3 olvida la mitad; 48 m² y 24 m² usan el coseno o dejan fuera el seno.' }],
      respuesta: [dF('24√3 m²')] },
    { nivel: 3, titulo: 'El ángulo sale de los otros', enunciado: ['En el triángulo ABC, AB = 5 cm, AC = 8 cm y la suma de los ángulos B y C es 120°. ¿Cuánto mide su área?'],
      alternativas: ['20√3 cm²', '10 cm²', '20 cm²', '10√3 cm²', '5√3 cm²'], datos: [DN.lal, DN.suma, 'sen 60° = √3/2; sen 120° = √3/2'],
      figura: fig(tri1(8, 5, 60, { b: 'AC = 8 cm', c: 'AB = 5 cm', A: '?' })),
      solucion: [{ texto: 'AB y AC salen de A: el ángulo comprendido es A, que no se da. Sale de la suma:', ecuacion: [AN.A, ' = 180° − 120° = 60°'] },
        { texto: 'Con ese ángulo:', ecuacion: [SS, ' = ', MEDIO, ' · 5 · 8 · ', { frac: ['√3', '2'] }, ' = 10√3 cm²'] },
        { texto: '20√3 cm² olvida la mitad; 5√3 cm² la saca dos veces; 10 cm² usa el seno de 30° en vez del de 60°; 20 cm² deja fuera el seno.' }],
      respuesta: [dF('10√3 cm²')] },
    { nivel: 3, titulo: 'El seno con dos áreas', enunciado: ['En el triángulo ABC, BC = 10 cm y la altura desde A sobre BC mide 6 cm. Si AB = 8 cm, ¿cuánto vale sen B?'],
      alternativas: ['3/4', '3/5', '4/5', '3/8', '2/3'], datos: [DN.lal.replace('b c sen A', 'a c sen B').replace('A el ángulo comprendido entre b y c', 'B el ángulo entre a y c'), DN.altura],
      figura: fig((() => { const sB = 0.75, B = [0, 0], C = [10, 0], A = [8 * Math.sqrt(1 - sB * sB), 6];
        return triFig({ A, B, C }, { lados: { a: { t: '10 cm', color: 'i' }, c: { t: '8 cm', color: 'i' } }, angulos: { B: '?' }, mas: [],
          segmentos: [{ de: A, a: [A[0], 0], color: 'o', discontinua: true }], rotulos: [{ x: A[0] + 0.4, y: 2.2, texto: 'h = 6 cm', color: 'o', ancla: 'start' }],
          alt: 'Triángulo ABC con BC de 10 cm, AB de 8 cm y la altura desde A de 6 cm' }); })()),
      solucion: [{ texto: 'El área se escribe de dos maneras. Con la base BC y su altura:', ecuacion: [SS, ' = ', { frac: ['10 · 6', '2'] }, ' = 30 cm²'] },
        { texto: 'Con los lados BC y AB, que forman el ángulo B. Se igualan y se despeja:', ecuacion: ['30 = ', MEDIO, ' · 10 · 8 · sen ', AN.B, SEP, 'sen ', AN.B, ' = ', { frac: ['30', '40'] }, ' = ', { frac: ['3', '4'] }] },
        { texto: '3/5 y 4/5 suponen un ángulo de 37° o 53° que no se dio; 3/8 olvida la mitad; 2/3 divide 30 entre 45.' }],
      respuesta: [dH('sen B = 3/4')] },
    { nivel: 3, titulo: 'La mayor área posible', enunciado: ['Dos varillas de 6 dm y 8 dm se unen por un extremo con un clavo que las deja girar. Con un hilo entre sus otras puntas se forma un triángulo. ¿Cuál es la mayor área que puede tener?'],
      alternativas: ['48 dm²', '12 dm²', '7 dm²', '24√2 dm²', '24 dm²'], datos: [DN.lal, 'El seno de un ángulo de un triángulo vale como máximo 1, con 90°'],
      figura: fig(tri1(8, 6, 70, { b: '8 dm', c: '6 dm', A: 'A' })),
      solucion: [{ texto: 'Los dos lados no cambian; solo cambia el ángulo A. El área es mayor cuando sen A es mayor, y eso pasa con A = 90°:', ecuacion: [SS, ' = ', MEDIO, ' · 6 · 8 · 1 = 24 dm²'] },
        { texto: '48 dm² olvida la mitad; 24√2 dm² usa 45° y olvida la mitad; 12 dm² usa 30°; 7 dm² suma los lados en vez de multiplicarlos.' }],
      respuesta: [dF('24 dm²')] },
    { nivel: 3, titulo: 'Lados dobles, otro ángulo', enunciado: ['Un triángulo tiene dos lados que forman 30°. Se dibuja otro con esos dos lados al doble cada uno y con 150° entre ellos. ¿Cuántas veces el área del primero es el área del segundo?'],
      alternativas: ['2 veces', '20 veces', '4 veces', '10 veces', '8 veces'], datos: [DN.lal, DN.sup],
      solucion: [{ texto: 'Con lados b y c, el primero tiene S = ½ b c sen 30°. El segundo tiene lados 2b y 2c, y sen 150° = sen 30°:', ecuacion: [MEDIO, ' (2', LA.b, ')(2', LA.c, ') sen 150° = 4 · ', MEDIO, ' ', LA.b, ' ', LA.c, ' sen 30°'] },
        { texto: 'Es 4 veces el primero. 2 veces cuenta un solo lado doble; 20 veces y 10 veces suponen que el área crece con el ángulo (150 entre 30 da 5); 8 veces multiplica los dos.' }],
      respuesta: [dF('4 veces')] },
  ];

  // ---------- «En el mundo» de la idea 1 ----------
  const MUNDO1 = {
    hecho: 'Los topógrafos miden un terreno desde un solo punto',
    parrafos: [
      'Una manera de medir un terreno es poner el instrumento que mide ángulos en medio del campo, en un punto desde donde se ven todas las esquinas. Desde ahí se mide la distancia a cada esquina y el ángulo que hay entre una visual y la siguiente.',
      ['Las visuales parten el terreno en triángulos que comparten la esquina del instrumento. Cada uno tiene dos lados medidos y el ángulo que forman, así que su área sale de la regla:',
        { linea: [SS, ' = ', MEDIO, ' ', LA.b, ' ', LA.c, ' sen ', AN.A] },
        'El área del terreno es la suma de esas áreas.'],
    ],
    pregunta: {
      texto: 'Desde el instrumento, dos visuales de 40 m y 50 m forman un ángulo de 90°. ¿Cuánta área tiene ese triángulo del terreno?',
      opciones: [
        { id: 'c', texto: '1000 m²', correcta: true },
        { id: 'sinmedio', texto: '2000 m²', error: 'AREA-SIN-MEDIO', siFuera: 'Multiplicaste bien las dos visuales y el seno de 90°, que vale 1. Pero falta la mitad: 2000 m² es el rectángulo de esos lados, y el triángulo es su mitad.' },
        { id: 'suma', texto: '45 m²', error: 'AREA-SUMA', siFuera: 'Usaste las dos visuales, pero las promediaste. El área no se suma con las distancias: se multiplica, la mitad de 40 por 50 por el seno.' },
        { id: 'cero', texto: '0 m²: el coseno de 90° es 0', error: 'AREA-COS', siFuera: 'Es cierto que el coseno de 90° vale 0. Pero el área lleva el seno del ángulo comprendido, y sen 90° vale 1.' },
      ],
      porque: 'Las dos visuales salen del mismo punto y forman 90°: es el ángulo comprendido. El área es la mitad de 40 por 50 por sen 90°, que vale 1: 1000 m².',
    },
    fuente: 'C. B. Breed y G. L. Hosmer, «The Principles and Practice of Surveying», Wiley, 1906, art. 366, «Area by Triangles» (pp. 336-337).',
  };

  // ---------- «Así se resuelve» de la idea 1: un lado que falta, desde el área ----------
  const RES1 = [[30, 10, 30], [48, 12, 150], [60, 15, 53], [54, 12, 143], [84, 14, 127], [72, 16, 37]];
  function resuelve1(Sv, bv, Ad) {
    const s = senEx(Ad), cv = 2 * Sv / (bv * exV(s));
    const obt = Ad > 90;
    return {
      enunciado: [`Dos lados de un terreno triangular forman un ángulo de ${Ad}°. Uno mide ${bv} m y el área del terreno es ${Sv} m². ¿Cuánto mide el otro lado?`],
      datos: [DN.lal, DN.not, DN.n345, DN.sup],
      pasos: [
        { tipo: 'pide', texto: 'Piden un lado del terreno. No se conoce ninguna altura, pero sí el área, otro lado y el ángulo entre los dos.' },
        { tipo: 'datos', texto: [`El lado conocido es b = ${bv} m, el que falta es c y el ángulo comprendido es A = ${Ad}°.${obt ? ` Su seno es el de su suplemento, ${180 - Ad}°.` : ''}`], ecuacion: [SS, ` = ${Sv} m²`, SEP, LA.b, ` = ${bv} m`, SEP, 'sen ', AN.A, ` = ${exT(s)}`] },
        { tipo: 'regla', texto: 'El área es la mitad de los dos lados por el seno del ángulo que forman. Se escribe con lo que se sabe y queda una ecuación con c.', ecuacion: [SS, ' = ', MEDIO, ' ', LA.b, ' ', LA.c, ' sen ', AN.A] },
        { tipo: 'cuentas', texto: 'Se reemplaza y se despeja c:', ecuacion: [`${Sv} = `, MEDIO, ` · ${bv} · `, LA.c, ` · ${exT(s)}`, SEP, LA.c, ' = ', { frac: [`2 · ${Sv}`, `${bv} · ${exT(s)}`] }, ` = ${fx(cv)} m`] },
        { tipo: 'sentido', texto: `Se comprueba: la mitad de ${bv} por ${fx(cv)} es ${fx(bv * cv / 2)}, y por ${exT(s)} da ${fx(bv * cv / 2 * exV(s))} m², que es el área del enunciado.` },
      ],
      respuesta: [dI(`${fx(cv)} m`)],
    };
  }

  // ---------- «Ahora tú» de la idea 1 ----------
  // <<CASO1
  // A (nivel 1): el área con dos lados y el ángulo comprendido. Errores: AREA-SIN-MEDIO, AREA-COS, TR25 (como si fuera recto).
  const ANG1 = [30, 150, 37, 143, 53, 127, 45, 135, 60, 120];
  function casoArea1(rr) {
    const bv = rr.ent(4, 15), cv = rr.ent(4, 15), Ad = rr.uno(ANG1);
    if (bv === cv) return null;
    const ok = exM(EX(bv * cv, 2), senEx(Ad)), co = exM(EX(bv * cv, 2), cosEx(Ad)), coAbs = EX(Math.abs(co.n), co.d, co.r);
    const un = 'cm²';
    return {
      pregunta: ['Dos lados de un triángulo miden ', LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm, y el ángulo entre ellos es `, AN.A, ` = ${Ad}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.lal, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'al-area', b: bv, c: cv, A: Ad },
      opciones: opcionesAT(exU(ok, un), exV(ok), [
        ['sinmedio', exU(exM(ok, EX(2)), un), 'AREA-SIN-MEDIO', `Multiplicaste bien los dos lados por el seno de ${Ad}°, pero no sacaste la mitad: ${exU(exM(ok, EX(2)), un)} es el área del paralelogramo de esos lados. El triángulo es su mitad.`, exV(ok) * 2],
        ['cos', exU(coAbs, un), 'AREA-COS', `Usaste bien los dos lados y la mitad, pero con el coseno de ${Ad}°. La altura sobre b es c sen A, por eso el área lleva el seno.`, exV(coAbs)],
        ['recto', exU(EX(bv * cv, 2), un), 'TR25', `La mitad de ${bv} por ${cv} sería el área si el ángulo midiera 90°. Con ${Ad}° falta multiplicar por sen ${Ad}°, que es menor que 1.`, bv * cv / 2],
      ]),
      solucion: { texto: `El ángulo de ${Ad}° está entre los dos lados. Se multiplican la mitad, los lados y sen ${Ad}° = ${exT(senEx(Ad))}.`, ecuacion: [SS, ` = `, MEDIO, ` · ${bv} · ${cv} · ${exT(senEx(Ad))} = `, dF(exU(ok, un))] },
    };
  }
  // B (nivel 2): el ángulo desde el área: un ángulo y su suplemento. Errores: AREA-UNA-RAMA, AREA-COS.
  const SENOS1 = [[30, EX(1, 2)], [37, EX(3, 5)], [53, EX(4, 5)], [60, EX(1, 2, 3)]];
  function casoAngulo1(rr) {
    const [ag, s] = rr.uno(SENOS1), bv = rr.ent(4, 14), cv = rr.ent(4, 14), Sv = exM(EX(bv * cv, 2), s);
    if (bv === cv || (Sv.r === 1 && Sv.d > 2)) return null;
    const ob = 180 - ag, co = 90 - ag;
    return {
      pregunta: ['Dos lados de un triángulo miden ', LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm, y su área es `, SS, ` = ${exT(Sv)} cm². ¿Cuánto puede medir el ángulo `, AN.A, ' entre ellos?'],
      datos: [DN.lal, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'al-angulo', b: bv, c: cv, S: exV(Sv), ag },
      opciones: opcionesAT(`${ag}° o ${ob}°`, NaN, [
        ['agudo', `Solo ${ag}°`, 'AREA-UNA-RAMA', `${ag}° sí sirve: su seno es ${exT(s)}. Pero ${ob}° tiene el mismo seno, así que también da un triángulo con esa área.`],
        ['obtuso', `Solo ${ob}°`, 'AREA-UNA-RAMA', `${ob}° sí sirve. Pero su suplemento, ${ag}°, tiene el mismo seno, ${exT(s)}, y también da esa área.`],
        ['cos', `${co}° o ${180 - co}°`, 'AREA-COS', `Despejaste bien el número ${exT(s)}, pero buscaste el ángulo cuyo coseno lo vale. El área lleva el seno del ángulo comprendido.`],
      ]),
      solucion: { texto: `Se despeja sen A. Dos ángulos de un triángulo tienen ese seno: ${ag}° y su suplemento.`, ecuacion: ['sen ', AN.A, ' = ', { frac: [`2 · ${exT(Sv)}`, `${bv} · ${cv}`] }, ` = ${exT(s)}`, SEP, AN.A, ' = ', dH(`${ag}° o ${ob}°`)] },
    };
  }
  // C (nivel 3): el ángulo comprendido sale de los otros dos. Los lados cumplen la ley de senos (b/c = sen B/sen C).
  // Errores: AREA-INCLUIDO (usa sen B o sen C), AREA-SIN-MEDIO, TR25.
  const TRIOS1 = [[37, 53, 3, 4], [53, 37, 4, 3], [30, 30, 1, 1], [30, 90, 1, 2], [90, 30, 2, 1], [37, 90, 3, 5], [90, 53, 5, 4], [45, 45, 1, 1], [60, 60, 1, 1]];
  function casoIncluido1(rr) {
    const [Bd, Cd, pb, pc] = rr.uno(TRIOS1), k = rr.ent(2, 5), bv = pb * k, cv = pc * k, Ad = 180 - Bd - Cd;
    const ok = exM(EX(bv * cv, 2), senEx(Ad)), un = 'cm²';
    const conB = exM(EX(bv * cv, 2), senEx(Bd)), conC = exM(EX(bv * cv, 2), senEx(Cd));
    return {
      pregunta: ['En el triángulo ABC, ', LA.b, ` = ${bv} cm, `, LA.c, ` = ${cv} cm, `, AN.B, ` = ${Bd}° y `, AN.C, ` = ${Cd}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.lal, DN.suma, DN.not, DN.n345],
      _p: { tipo: 'al-incluido', b: bv, c: cv, B: Bd, C: Cd },
      opciones: opcionesAT(exU(ok, un), exV(ok), [
        ['conB', exU(conB, un), 'AREA-INCLUIDO', `Usaste bien b y c, pero con el ángulo B = ${Bd}°, que no está entre ellos: B está en la punta de a y c. Entre b y c está A = ${Ad}°.`, exV(conB)],
        ['conC', exU(conC, un), 'AREA-INCLUIDO', `Usaste bien b y c, pero con el ángulo C = ${Cd}°, que no está entre ellos. Entre b y c está A, que sale de restar: ${Ad}°.`, exV(conC)],
        ['sinmedio', exU(exM(ok, EX(2)), un), 'AREA-SIN-MEDIO', `El ángulo A = ${Ad}° está bien hallado y bien usado. Falta la mitad: ${exU(exM(ok, EX(2)), un)} es el área del paralelogramo.`, exV(ok) * 2],
        ['recto', exU(EX(bv * cv, 2), un), 'TR25', `La mitad de ${bv} por ${cv} sería el área con A = 90°. Aquí A mide ${Ad}° y hay que multiplicar por su seno.`, bv * cv / 2],
      ]),
      solucion: { texto: `b y c salen de A, así que el ángulo comprendido es A: ${Ad}°. Después se usa la fórmula.`, ecuacion: [AN.A, ` = 180° − ${Bd}° − ${Cd}° = ${Ad}°`, SEP, SS, ' = ', MEDIO, ` · ${bv} · ${cv} · ${exT(senEx(Ad))} = `, dF(exU(ok, un))] },
    };
  }
  // CASO1>>

  const lal = {
    id: 'area-dos-lados',
    titulo: 'Dos lados y su ángulo',
    pregunta: '¿Cómo entra el ángulo en el área de un triángulo?',
    temas: ['Área de un triángulo con dos lados y el ángulo'],
    pieza: 'trig-area',
    aprendizaje: 'El área es la mitad de dos lados por el seno del ángulo que forman; un ángulo y su suplemento dan la misma área.',
    actividad: 'Abrir y cerrar la pantalla de una laptop y seguir la altura de su punta.',
    lee: {
      tarjetas: [
        { titulo: 'El triángulo de la laptop', texto: 'Mira una laptop abierta de costado. La base sobre la mesa, la pantalla y la línea imaginaria del borde de la base a la punta de la pantalla forman un triángulo. La esquina A es la bisagra. Cada lado se nombra con la letra minúscula de la esquina que tiene enfrente: la base es b y la pantalla es c.',
          pieza: 'trig-area', dibujo: { datos: laptop(60, { altura: false, ang: 'A' }), estado: {} } },
        { titulo: 'Base por altura', texto: 'El área de un triángulo es la base por la altura, entre dos. La altura h es lo que la punta B sube sobre la mesa, medido en ángulo recto hasta la recta de la base. Para esta laptop la base es b, que mide 24 cm:',
          ecuacion: [SS, ' = ', { frac: [[LA.b, ' · ', HH], '2'] }] },
        { titulo: 'Qué mirar al jugar', texto: 'La base y la pantalla no cambian de medida: lo único que cambia es cuánto abres la bisagra. Mira cómo cambian la altura h y el área mientras abres la pantalla, también cuando se echa hacia atrás.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Una laptop tiene base de 24 cm y pantalla de 20 cm. Abre o cierra la pantalla desde la bisagra A.',
      mision: {
        texto: 'Abre la pantalla hasta lograr la mayor área posible.',
        logrado: val => val.A === 100,
        bien: 'Listo: con 100° la punta queda más alta que con 75° o 125°.',
      },
      voz: '¿Qué hace la altura cuando la pantalla se echa hacia atrás?',
      leyenda: [
        { s: AN.A, t: 'el ángulo de la bisagra' },
        { s: LA.b, t: 'la base, sobre la mesa' },
        { s: LA.c, t: 'la pantalla' },
        { s: HH, t: 'lo que sube la punta sobre la mesa' },
        { s: SS, t: 'el área del triángulo' },
      ],
      controles: [{ id: 'A', etiqueta: 'ángulo A', color: 'c-h', min: 25, max: 150, paso: 25, inicio: 50, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: laptop(val.A), estado: {} }),
      lectura: val => lectura1(val.A),
      minimo: 3,
      arrastres: [{ id: 'punta-b', etiqueta: 'punta B de la pantalla', color: 'c-h',
        donde: val => TA.enPx(laptop(val.A), LC * cos(val.A), LC * sen(val.A)),
        mover: pt => { const g = TA.anguloDe(laptop(90), pt, { cx: 0, cy: 0 }); return { A: g <= 180 ? g : g > 270 ? 0 : 180 }; } }],
    },
    predice: {
      pregunta: 'Dos laptops iguales, de base 24 cm y pantalla 20 cm: una está abierta 40° y la otra, 140°. ¿Cuál encierra más área en su triángulo?',
      datos: ['En las dos laptops, la base mide 24 cm y la pantalla, 20 cm.', 'La altura de la punta se mide en ángulo recto hasta la recta de la base.'],
      voz: 'Piensa en la altura de cada punta.',
      opciones: [
        { id: 'c', texto: 'Las dos encierran la misma área', correcta: true },
        { id: 'abierta', texto: 'La de 140°: está más abierta', error: 'AREA-ANGULO', siFuera: 'Es cierto que al abrir desde 40° el área crece, pero solo mientras la punta sube. Pasado el ángulo recto, la pantalla se echa hacia atrás y su punta baja: abrir más ya no agranda el triángulo.' },
        { id: 'echada', texto: 'La de 40°: la otra está echada', error: 'AREA-OBTUSO', siFuera: 'Es cierto que la de 140° está echada hacia atrás y se ve más chata. Pero el área depende de la altura de la punta, no de cómo se ve el triángulo.' },
        { id: 'veces', texto: 'La de 140°, con 3,5 veces más área', error: 'TR10', siFuera: 'Sería así si el área creciera igual que el ángulo, porque 140 es 3,5 veces 40. Pero el área depende de la altura de la punta, y esa altura no crece como el ángulo.' },
      ],
      dibujo: { datos: laptop(40, { h: 'h = ?', c: null, segmentos: [{ de: [0, 0], a: [LC * cos(140), LC * sen(140)], color: 'i', discontinua: true }],
        arcos: [arcoEn([0, 0], [LB, 0], [LC * cos(140), LC * sen(140)], 5.2, '140°')], rotulos: [{ x: LC * cos(140) - 1, y: LC * sen(140) + 1.6, texto: 'otra pantalla', ancla: 'start' }],
        alt: 'La laptop abierta 40 grados, con su altura sin medir, y la pantalla de otra laptop igual abierta 140 grados, punteada' }), estado: {} },
      revelar: { datos: laptop(40, { c: null, segmentos: [{ de: [0, 0], a: [LC * cos(140), LC * sen(140)], color: 'i', discontinua: true },
        { de: [LC * cos(140), LC * sen(140)], a: [LC * cos(140), 0], color: 'o', discontinua: true }, { de: [LC * cos(140), 0], a: [0, 0], discontinua: true, grosor: 'cuadricula' }],
        arcos: [arcoEn([0, 0], [LB, 0], [LC * cos(140), LC * sen(140)], 5.2, '140°')], rotulos: [{ x: LC * cos(140) - 0.7, y: LC * sen(140) * 0.42, texto: 'h', color: 'o', ancla: 'end' }, { x: 0, y: 18.2, texto: 'las dos: h ≈ 12,9 cm', color: 'o' }],
        alt: 'Las dos puntas, la de 40 grados y la de 140 grados, suben unos 12,9 cm sobre la mesa: las alturas son iguales' }), estado: {} },
      coincide: 'Coincide: las dos puntas suben unos 12,9 cm, así que con la misma base las dos áreas son iguales.',
      noCoincide: 'Mira las dos alturas: las dos puntas suben unos 12,9 cm sobre la mesa. Con la misma base, el área es la misma.',
    },
    mira: {
      haz: ['Baja la altura', 'Busca el mismo seno', 'Calcula el área', 'Pon c sen A en vez de h'],
      datos: laptop(140, { desdeH: 2, h: 'h', ang: '140°', arcos: [arcoEn([0, 0], [-6, 0], [LC * cos(140), LC * sen(140)], 3.4, '40°', { desde: 2 })],
        rotulos: [{ x: 15, y: 14, texto: 'S ≈ 154,3 cm²', color: 'f', desde: 4 }, { x: 4.6, y: 7.9, texto: 'a', color: 'i', desde: 4 }],
        alt: 'La laptop abierta 140 grados: la altura de la punta cae fuera de la base, sobre su prolongación, donde la pantalla forma 40 grados con la mesa' }),
      voz: 'La altura sale de un triángulo rectángulo.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La laptop abierta 140°. Se conocen la base, la pantalla y el ángulo de la bisagra. Para el área falta la altura h de la punta B.', ecuacion: [LA.b, ' = 24 cm', SEP, LA.c, ' = 20 cm', SEP, AN.A, ' = 140°'] },
        { estado: { corte: 2 }, texto: 'Como la pantalla está echada, la altura cae fuera, sobre la prolongación de la base. Ahí la pantalla forma 180° − 140° = 40° con la mesa, y h es el cateto opuesto a 40°:', ecuacion: [HH, ' = 20 · sen 40° ≈ 12,86 cm'] },
        { estado: { corte: 3 }, texto: 'El seno de 140° vale lo mismo que el de 40°, porque sen(180° − x) = sen x. Así, la misma altura se escribe con el ángulo de la bisagra:', ecuacion: [HH, ' = ', LA.c, ' sen ', AN.A, ' = 20 · sen 140°'] },
        { estado: { corte: 4 }, texto: 'Con la altura, el área es base por altura entre dos:', ecuacion: [SS, ' = ', { frac: [[LA.b, ' · ', HH], '2'] }, ' ≈ ', { frac: ['24 · 12,86', '2'] }, ' ≈ 154,3 cm²'] },
        { estado: { corte: 4 }, texto: 'Si en lugar de h se escribe c sen A, el área queda con los dos lados y el ángulo que forman. Con 40° sale la misma cuenta, porque los dos senos son iguales.', ecuacion: [SS, ' = ', MEDIO, ' ', LA.b, ' ', LA.c, ' sen ', AN.A] },
      ],
    },
    regla: {
      texto: 'El área de un triángulo es la mitad del producto de dos lados por el seno del ángulo que forman, el ángulo comprendido. Funciona porque c sen A es la altura sobre b. Un ángulo y su suplemento tienen el mismo seno y dan la misma área; la mayor se logra con 90°, donde el seno vale 1.',
      ecuacion: [SS, ' = ', MEDIO, ' ', LA.b, ' ', { llave: [LA.c, ' sen ', AN.A], nota: 'la altura h', color: 'c-o' }, SEP, SS, ' = ', MEDIO, ' ', LA.a, ' ', LA.c, ' sen ', AN.B, SEP, SS, ' = ', MEDIO, ' ', LA.a, ' ', LA.b, ' sen ', AN.C],
      condicion: 'el ángulo es el que forman los dos lados que se multiplican, y mide entre 0° y 180°. Si se usa el ángulo de otra esquina, la cuenta da un número que no es el área del triángulo.',
      voz: 'Dos lados y el ángulo que está entre ellos.',
    },
    mundo: MUNDO1,
    resuelve: { generar: sem => resuelve1(...ciclo(RES1, sem)) },
    ahoraTu: {
      voz: 'Ubica el ángulo que está entre los dos lados.',
      generar(sem) { return sinRepetir(ciclo([casoArea1, casoAngulo1, casoIncluido1], sem), sem, lal); },
    },
  };

  // ======================= Idea 2: Herón y los semiángulos =======================
  // Objeto: un terreno marcado con tres estacas y una cuerda. Se miden los tres lados con wincha; ningún ángulo.
  // Cambia: los tres lados, de 5 a 9 m (todos cierran). · Permanece: que solo se conocen lados. · Progresa: el área.
  // Se reserva: tres largos que no cierran (la predicción).
  const VH = { x: [-5, 11.6], y: [-1.7, 10.3] };
  function terrenoFig(av, bv, cv, o = {}) {
    const T = porLados(av, bv, cv);
    const d = triFig(T, Object.assign({ lados: { a: { t: o.ta || `a = ${fx(av)} m`, color: 'i' }, b: { t: o.tb || `b = ${fx(bv)} m`, color: 'i' }, c: { t: o.tc || `c = ${fx(cv)} m`, color: 'i' } },
      objeto: { tipo: 'terreno', vertices: [T.A, T.B, T.C] }, alt: o.alt || `Terreno triangular con estacas; lados de ${fx(av)}, ${fx(bv)} y ${fx(cv)} metros` }, o.mas || {}));
    if (o.ventana) d.ventana = o.ventana;
    return d;
  }
  function lectura2(v) {
    const p = (v.a + v.b + v.c) / 2, S = Math.sqrt(heronN(v.a, v.b, v.c));
    return ['p = ', `${fx(p, 1)} m`, SEP, SS, ` ${igu(S, 1)} ${fx(S, 1)} m²`];
  }
  // Las tres cuerdas de la predicción, tendidas en el suelo una debajo de otra.
  function cuerdas(juntas) {
    const segs = [{ de: [0, 0], a: [15, 0], color: 'i' }];
    const rot = [{ x: 7.5, y: -1.6, texto: '15 m', color: 'i' }];
    if (!juntas) {
      // Sueltas y sin alinear (cierre, 23 dic): alineadas a la izquierda, 7 + 8 = 15 se veía antes de predecir.
      segs.push({ de: [5.5, 2.6], a: [12.5, 2.6], color: 'i' }, { de: [1, 5.2], a: [9, 5.2], color: 'i' });
      rot.push({ x: 13.1, y: 2.3, texto: '7 m', color: 'i', ancla: 'start' }, { x: 9.6, y: 4.9, texto: '8 m', color: 'i', ancla: 'start' });
    } else {
      segs.push({ de: [0, 1.1], a: [7, 1.1], color: 'i' }, { de: [7, 1.1], a: [15, 1.1], color: 'i' });
      rot.push({ x: 3.5, y: 2.2, texto: '7 m', color: 'i' }, { x: 11, y: 2.2, texto: '8 m', color: 'i' }, { x: 7.5, y: 4.6, texto: '7 + 8 = 15: las estacas quedan en línea' });
    }
    return { ejes: false, ventana: { x: [-1.5, 16.5], y: [-3, 7] }, segmentos: segs, rotulos: rot,
      objeto: juntas ? { tipo: 'terreno', vertices: [[0, 0], [7, 0], [15, 0]] } : undefined,
      alt: juntas ? 'Las cuerdas de 7 y 8 metros, puestas una tras otra, cubren justo la de 15 metros: las tres estacas quedan en una recta'
        : 'Tres cuerdas sueltas de 7, 8 y 15 metros, separadas' };
  }
  // «Mira»: el terreno 13-14-15 (a = BC = 14, b = CA = 15, c = AB = 13). A cae sobre BC a 5 m de B: la altura mide 12.
  const T1315 = porLados(14, 15, 13);
  const miraHeron = terrenoFig(14, 15, 13, { mas: {
    // Lector en frío 2 (23 dic): la altura y los trozos 5 y 9 solo están en el paso que los explica (antes seguían en la
    // regla, sin explicación, y «5» bajo «B» se leía «B5»); el último paso marca el ángulo A, el de las fórmulas de la regla.
    segmentos: [{ de: T1315.A, a: [5, 0], color: 'o', discontinua: true, desde: 4, hasta: 4 }],
    rotulos: [{ x: 5.4, y: 5.2, texto: 'h', color: 'o', ancla: 'start', desde: 4, hasta: 4 }, { x: 3.2, y: 0.5, texto: '5', desde: 4, hasta: 4 }, { x: 9.5, y: 0.9, texto: '9', desde: 4, hasta: 4 }],
    arcos: [arcoEn(T1315.A, [0, 0], [14, 0], 2.4, '', { desde: 5 })],
    alt: 'Terreno de lados 13, 14 y 15 metros; la altura desde A cae sobre el lado de 14 metros y lo parte en 5 y 9' } });

  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Tres lados enteros', enunciado: ['Un terreno triangular tiene lados de 9 m, 10 m y 17 m. ¿Cuánto mide su área?'],
      datos: [DN.p, DN.heron], figura: fig(terrenoFig(17, 9, 10, { ta: '17 m', tb: '9 m', tc: '10 m' })),
      solucion: [{ texto: 'Primero el semiperímetro, la mitad de la suma de los tres lados:', ecuacion: ['p = ', { frac: ['9 + 10 + 17', '2'] }, ' = 18 m'] },
        { texto: 'Después, lo que le falta a cada lado para llegar a p: 9, 8 y 1. Se multiplica todo bajo la raíz:', ecuacion: [SS, ' = ', { raiz: '18 · 9 · 8 · 1' }, ' = ', { raiz: '1296' }, ' = 36 m²'] }],
      respuesta: [dF('36 m²')] },
    { nivel: 1, titulo: 'Un triángulo isósceles', enunciado: ['Los lados de un triángulo miden 13 cm, 13 cm y 10 cm. ¿Cuánto mide su área?'],
      datos: [DN.p, DN.heron], figura: fig(terrenoFig(10, 13, 13, { ta: '10 cm', tb: '13 cm', tc: '13 cm', mas: { objeto: null, alt: 'Triángulo isósceles de lados 13, 13 y 10 cm' } })),
      solucion: [{ texto: 'El semiperímetro es la mitad de 36:', ecuacion: ['p = ', { frac: ['13 + 13 + 10', '2'] }, ' = 18 cm'] },
        { texto: 'p menos cada lado da 5, 5 y 8. Con Herón:', ecuacion: [SS, ' = ', { raiz: '18 · 5 · 5 · 8' }, ' = ', { raiz: '3600' }, ' = 60 cm²'] }],
      respuesta: [dF('60 cm²')] },
    { nivel: 1, titulo: 'Un triángulo equilátero', enunciado: ['¿Cuánto mide el área de un triángulo equilátero de 6 cm de lado? Usa la fórmula de Herón.'],
      datos: [DN.p, DN.heron], figura: fig(terrenoFig(6, 6, 6, { ta: '6 cm', tb: '6 cm', tc: '6 cm', mas: { objeto: null, alt: 'Triángulo equilátero de 6 cm de lado' } })),
      solucion: [{ texto: 'El semiperímetro es la mitad de 18, y p menos cada lado da 3 las tres veces:', ecuacion: ['p = 9 cm', SEP, 'p − 6 = 3 cm'] },
        { texto: 'Bajo la raíz queda 9 · 3 · 3 · 3 = 243, que es 81 · 3:', ecuacion: [SS, ' = ', { raiz: '9 · 3 · 3 · 3' }, ' = ', { raiz: '243' }, ' = 9√3 cm²'] }, { texto: 'Con calculadora, unos 15,59 cm².' }],
      respuesta: [dF('9√3 cm²')] },
    { nivel: 1, titulo: '¿Cierran o no?', enunciado: ['Se quiere cercar un jardín triangular con tablas de 4 m, 6 m y 11 m. ¿Se puede formar el triángulo?'],
      datos: [DN.p, DN.heron],
      solucion: [{ texto: 'El semiperímetro es la mitad de 21:', ecuacion: ['p = 10,5 m'] },
        { texto: 'Lo que queda al restar el lado mayor es negativo: la raíz no tiene valor y no hay triángulo.', ecuacion: ['p − 11 = −0,5'] },
        { texto: 'Se ve también sin Herón: 4 + 6 = 10 es menos que 11, así que las tablas cortas no alcanzan a cerrar.' }],
      respuesta: ['No: 4 + 6 es menos que 11'] },
    { nivel: 1, titulo: 'Una vela triangular', enunciado: ['Una vela triangular tiene lados de 7 dm, 15 dm y 20 dm. ¿Cuánto mide su área?'],
      datos: [DN.p, DN.heron], figura: fig(terrenoFig(20, 7, 15, { ta: '20 dm', tb: '7 dm', tc: '15 dm', mas: { objeto: null, alt: 'Triángulo de lados 7, 15 y 20 dm' } })),
      solucion: [{ texto: 'El semiperímetro es la mitad de 42, y p menos cada lado da 14, 6 y 1:', ecuacion: ['p = 21 dm'] },
        { texto: 'Con Herón:', ecuacion: [SS, ' = ', { raiz: '21 · 14 · 6 · 1' }, ' = ', { raiz: '1764' }, ' = 42 dm²'] }],
      respuesta: [dF('42 dm²')] },
    { nivel: 2, titulo: 'Seno de la mitad', enunciado: ['En un triángulo de lados a = 6, b = 5 y c = 5, ¿cuánto vale sen(A/2)?'],
      datos: [DN.p, DN.senMitad], figura: fig(terrenoFig(6, 5, 5, { ta: 'a = 6', tb: 'b = 5', tc: 'c = 5', mas: { objeto: null, angulos: { A: 'A' }, alt: 'Triángulo isósceles de lados 5, 5 y 6, con el ángulo A entre los lados de 5' } })),
      solucion: [{ texto: 'El semiperímetro es 8. Para A se usan los dos lados que lo forman, b y c:', ecuacion: ['p − ', LA.b, ' = 3', SEP, 'p − ', LA.c, ' = 3'] },
        { texto: 'Se reemplaza:', ecuacion: ['sen ', mitad(AN.A), ' = ', { raiz: { frac: ['3 · 3', '5 · 5'] } }, ' = ', { frac: ['3', '5'] }] }],
      respuesta: [dH('sen(A/2) = 3/5')] },
    { nivel: 2, titulo: 'Una altura con Herón', enunciado: ['Un triángulo tiene lados de 8 m, 15 m y 17 m. ¿Cuánto mide la altura trazada sobre el lado de 17 m?'],
      datos: [DN.p, DN.heron, 'S = lado · h/2, con h la altura sobre ese lado'], figura: fig(terrenoFig(17, 15, 8, { ta: '17 m', tb: '15 m', tc: '8 m', mas: { objeto: null, alt: 'Triángulo de lados 8, 15 y 17 metros' } })),
      solucion: [{ texto: 'Primero el área. El semiperímetro es 20, y p menos cada lado da 12, 5 y 3:', ecuacion: [SS, ' = ', { raiz: '20 · 12 · 5 · 3' }, ' = ', { raiz: '3600' }, ' = 60 m²'] },
        { texto: 'Después se despeja la altura sobre 17:', ecuacion: ['60 = ', { frac: [['17 · ', HH], '2'] }, SEP, HH, ' = ', { frac: ['120', '17'] }, ' ≈ 7,06 m'] }],
      respuesta: [dO('120/17 m, unos 7,06 m')] },
    { nivel: 2, titulo: 'El lado que falta', enunciado: ['Un triángulo isósceles tiene base de 6 cm y área de 12 cm². ¿Cuánto mide cada uno de sus lados iguales?'],
      datos: [DN.p, DN.heron],
      solucion: [{ texto: 'Si cada lado igual mide x, el semiperímetro es x + 3, y p menos cada lado da 3, 3 y x − 3:', ecuacion: ['12 = ', { raiz: '(x + 3) · 3 · 3 · (x − 3)' }] },
        { texto: 'Se eleva al cuadrado. Como (x + 3)(x − 3) = x² − 9, queda:', ecuacion: ['144 = 9(', { sup: ['x', '2'] }, ' − 9)', SEP, { sup: ['x', '2'] }, ' − 9 = 16', SEP, { sup: ['x', '2'] }, ' = 25', SEP, 'x = 5 cm'] }],
      respuesta: [dI('5 cm')] },
    { nivel: 2, titulo: 'Tangente de la mitad', enunciado: ['En un triángulo de lados a = 21, b = 10 y c = 17, ¿cuánto vale tan(A/2)?'],
      datos: [DN.p, 'tan(A/2) = √((p − b)(p − c)/(p(p − a)))'],
      solucion: [{ texto: 'El semiperímetro es 24, y p menos cada lado da 3, 14 y 7:', ecuacion: ['p − ', LA.a, ' = 3', SEP, 'p − ', LA.b, ' = 14', SEP, 'p − ', LA.c, ' = 7'] },
        { texto: 'Se reemplaza:', ecuacion: ['tan ', mitad(AN.A), ' = ', { raiz: { frac: ['14 · 7', '24 · 3'] } }, ' = ', { raiz: { frac: ['49', '36'] } }, ' = ', { frac: ['7', '6'] }] },
        { texto: 'Sale mayor que 1, así que A/2 pasa de 45° y A es obtuso: 21 es el lado mayor y 21² = 441 supera 10² + 17² = 389.' }],
      respuesta: [dH('tan(A/2) = 7/6')] },
    { nivel: 2, titulo: 'Un resultado con raíz', enunciado: ['Un terreno tiene lados de 6 m, 9 m y 11 m. ¿Cuánto mide su área, aproximada a centésimos?'],
      datos: [DN.p, DN.heron], figura: fig(terrenoFig(11, 6, 9, { ta: '11 m', tb: '6 m', tc: '9 m' })),
      solucion: [{ texto: 'El semiperímetro es 13, y p menos cada lado da 7, 4 y 2:', ecuacion: [SS, ' = ', { raiz: '13 · 7 · 4 · 2' }, ' = ', { raiz: '728' }] },
        { texto: '728 no es un cuadrado. Se simplifica y se aproxima:', ecuacion: [{ raiz: '728' }, ' = 2', { raiz: '182' }, ' ≈ 26,98 m²'] }],
      respuesta: [dF('unos 26,98 m²')] },
    { nivel: 3, titulo: 'El tercer lado, por el perímetro', enunciado: ['Un triángulo tiene perímetro de 48 cm y dos de sus lados miden 10 cm y 17 cm. ¿Cuánto mide su área?'],
      alternativas: ['85 cm²', '7056 cm²', '42 cm²', '84 cm²', '168 cm²'], datos: [DN.p, DN.heron],
      solucion: [{ texto: 'El tercer lado es 48 − 10 − 17 = 21 cm, y el semiperímetro es 24. p menos cada lado da 14, 7 y 3:', ecuacion: [SS, ' = ', { raiz: '24 · 14 · 7 · 3' }, ' = ', { raiz: '7056' }, ' = 84 cm²'] },
        { texto: '7056 cm² olvida la raíz; 168 cm² es el doble y 42 cm² la mitad del área; 85 cm² es la mitad de 10 por 17, como si el ángulo entre ellos fuera recto.' }],
      respuesta: [dF('84 cm²')] },
    { nivel: 3, titulo: 'Lados consecutivos', enunciado: ['Los lados de un triángulo son tres números enteros consecutivos y su perímetro es 12 m. ¿Cuánto mide su área?'],
      alternativas: ['6 m²', '12 m²', '36 m²', '7,5 m²', '60 m²'], datos: [DN.p, DN.heron],
      solucion: [{ texto: 'Tres enteros seguidos que suman 12 son 3, 4 y 5. El semiperímetro es 6, y p menos cada lado da 3, 2 y 1:', ecuacion: [SS, ' = ', { raiz: '6 · 3 · 2 · 1' }, ' = ', { raiz: '36' }, ' = 6 m²'] },
        { texto: '36 m² olvida la raíz; 12 m² es 3 por 4 sin la mitad; 60 m² multiplica los tres lados; 7,5 m² es la mitad de 3 por 5, con el ángulo recto mal ubicado.' }],
      respuesta: [dF('6 m²')] },
    { nivel: 3, titulo: 'Coseno de la mitad', enunciado: ['En un triángulo de lados a = 5, b = 6 y c = 7, ¿cuánto vale cos(C/2)?'],
      alternativas: ['√10/5', '√15/5', '3/5', '√30/5', '2/5'], datos: [DN.p, 'cos(C/2) = √(p(p − c)/(ab))'],
      solucion: [{ texto: 'El semiperímetro es 9. Para C se usan p − c = 2 y los lados que forman C, a y b:', ecuacion: ['cos ', mitad(AN.C), ' = ', { raiz: { frac: ['9 · 2', '5 · 6'] } }, ' = ', { raiz: { frac: ['3', '5'] } }, ' = ', { frac: ['√15', '5'] }] },
        { texto: '3/5 olvida la raíz; √10/5 es el seno de la mitad, no el coseno; √30/5 usa p − a en vez de p − c; 2/5 divide p − c entre a.' }],
      respuesta: [dH('cos(C/2) = √15/5')] },
    { nivel: 3, titulo: 'La mayor área con un cerco', enunciado: ['Con 12 m de cerco se forma un corral triangular, y uno de sus lados debe medir 4 m. ¿Cuál es la mayor área que puede tener?'],
      alternativas: ['8 m²', '2√6 m²', '16 m²', '6 m²', '4√3 m²'], datos: [DN.p, DN.heron, 'De dos números con suma fija, el mayor producto se da cuando son iguales'],
      solucion: [{ texto: 'El semiperímetro es 6 y p − 4 = 2. Los otros lados, b y c, suman 12 − 4 = 8. Entonces (6 − b) + (6 − c) = 12 − 8 = 4, sean cuales sean b y c:', ecuacion: [SS, ' = ', { raiz: ['6 · 2 · (6 − ', LA.b, ')(6 − ', LA.c, ')'] }] },
        { texto: 'Dos números que suman 4 dan el mayor producto cuando son iguales, 2 y 2. Entonces b = c = 4:', ecuacion: [SS, ' = ', { raiz: '6 · 2 · 2 · 2' }, ' = ', { raiz: '48' }, ' = 4√3 m²'] },
        { texto: '16 m² es el cuadrado de 4; 8 m² es la mitad de 4 por 4, con ángulo recto; 2√6 m² olvida uno de los factores 2; 6 m² sale de los lados 3 y 5, que no son los mejores.' }],
      respuesta: [dF('4√3 m²')] },
    { nivel: 3, titulo: 'Dos tangentes de la mitad', enunciado: ['En un triángulo de perímetro 30 cm se cumple tan(A/2) · tan(B/2) = 1/3. ¿Cuánto mide el lado c?'],
      alternativas: ['5 cm', '7,5 cm', '12 cm', '20 cm', '10 cm'], datos: [DN.p, 'tan(A/2) = √((p − b)(p − c)/(p(p − a)))', 'tan(B/2) = √((p − a)(p − c)/(p(p − b)))'],
      solucion: [{ texto: 'Al multiplicar, p − a y p − b se cancelan, y (p − c)² sale de la raíz:', ecuacion: ['tan ', mitad(AN.A), ' · tan ', mitad(AN.B), ' = ', { frac: [['p − ', LA.c], 'p'] }] },
        { texto: 'Con p = 15:', ecuacion: [{ frac: [['15 − ', LA.c], '15'] }, ' = ', { frac: ['1', '3'] }, SEP, LA.c, ' = 15 − 5 = 10 cm'] },
        { texto: '5 cm es p − c, no c; 20 cm usa el perímetro como p; 12 cm resta 3 en lugar de 15/3 = 5; 7,5 cm es la mitad de p.' }],
      respuesta: [dI('c = 10 cm')] },
  ];

  const MUNDO2 = {
    hecho: 'Herón la escribió en un manual para medir terrenos',
    parrafos: [
      'En la Antigüedad, Herón de Alejandría escribió la «Métrica», un libro práctico para calcular áreas y volúmenes. Ahí está la regla para hallar el área de un triángulo con sus tres lados, sin medir ninguna altura ni ningún ángulo: lo que se mide con una cuerda en el campo.',
      ['Como ejemplo, Herón toma un triángulo de lados 7, 8 y 9. El semiperímetro es 12, y p menos cada lado da 5, 4 y 3:',
        { linea: [SS, ' = ', { raiz: '12 · 5 · 4 · 3' }, ' = ', { raiz: '720' }] },
        'Como 720 no es un cuadrado, el libro explica además cómo aproximar su raíz: unos 26 y 5/6.'],
    ],
    pregunta: {
      texto: 'Un terreno de lados 5, 5 y 6 metros, ¿qué número queda bajo la raíz de Herón?',
      opciones: [
        { id: 'c', texto: '144', correcta: true },
        { id: 'prod', texto: '150', error: 'HERON-LADOS', siFuera: 'Multiplicaste los tres lados, 5 · 5 · 6. Herón multiplica el semiperímetro 8 por lo que le falta a cada lado: 8 · 3 · 3 · 2.' },
        { id: 'per', texto: '19 360', error: 'T-HM', siFuera: 'Usaste el perímetro 16 en lugar de su mitad: 16 · 11 · 11 · 10 = 19 360. Herón usa p = 8.' },
        { id: 'sum', texto: '16', error: 'T-PER', siFuera: '16 es el perímetro: la suma de los lados. Bajo la raíz va el producto 8 · 3 · 3 · 2.' },
      ],
      porque: 'El semiperímetro es 8, y p menos cada lado da 3, 3 y 2. Bajo la raíz va 8 · 3 · 3 · 2 = 144, así que el área es 12 m².',
    },
    fuente: 'T. L. Heath, «A History of Greek Mathematics», vol. II, «From Aristarchus to Diophantus» (1921), capítulo sobre Herón: «Métrica», libro I.',
  };

  // «Así se resuelve» de la idea 2: Herón con un resultado que lleva raíz.
  const RES2 = [[4, 5, 7], [5, 6, 7], [3, 5, 6], [5, 7, 8], [6, 7, 9], [4, 6, 8]];
  function resuelve2(av, bv, cv) {
    const p = (av + bv + cv) / 2, N = heronN(av, bv, cv), ex = EX(1, 1, N), S = Math.sqrt(N);
    const max = av * bv / 2;
    return {
      enunciado: [`Una parcela triangular tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide su área?`],
      datos: [DN.p, DN.heron],
      pasos: [
        { tipo: 'pide', texto: 'Piden un área y solo se conocen los tres lados: no hay altura ni ángulo. Es el caso de la fórmula de Herón.' },
        { tipo: 'datos', texto: `Primero el semiperímetro, la mitad de ${av + bv + cv}. Después, p menos cada lado.`, ecuacion: ['p = ', `${fx(p)} m`, SEP, `p − ${av} = ${fx(p - av)}`, SEP, `p − ${bv} = ${fx(p - bv)}`, SEP, `p − ${cv} = ${fx(p - cv)}`] },
        { tipo: 'regla', texto: 'El área es la raíz del producto del semiperímetro por esas tres diferencias.', ecuacion: [SS, ' = ', { raiz: ['p(p − ', LA.a, ')(p − ', LA.b, ')(p − ', LA.c, ')'] }] },
        { tipo: 'cuentas', texto: `Bajo la raíz queda ${fx(N)}, que no es un cuadrado: se simplifica y se aproxima.`, ecuacion: [SS, ' = ', { raiz: `${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}` }, ' = ', { raiz: fx(N) }, ` = ${exT(ex)} ≈ ${fx(S)} m²`] },
        { tipo: 'sentido', texto: `Tiene sentido: dos lados de ${av} m y ${bv} m encierran como mucho la mitad de su producto, ${fx(max)} m², y ${fx(S)} es menos.` },
      ],
      respuesta: [dF(`${exT(ex)} m², unos ${fx(S)} m²`)],
    };
  }

  // ---------- «Ahora tú» de la idea 2 ----------
  // <<CASO2
  // Triángulos de lados enteros con área entera (de Herón): el área sale exacta y la raíz se ve.
  const HERON = [[5, 5, 6], [5, 5, 8], [6, 8, 10], [5, 12, 13], [9, 10, 17], [10, 13, 13], [13, 13, 24], [10, 17, 21], [8, 15, 17], [11, 13, 20], [13, 20, 21], [7, 15, 20], [4, 13, 15], [9, 12, 15], [13, 14, 15]];
  const mezclar3 = (rr, t) => { const x = t.slice(); for (let i = 2; i > 0; i--) { const j = rr.ent(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // A (nivel 1): el área con Herón. Errores: HERON-SIN-RAIZ, T-HM (el perímetro en lugar de p), HERON-SIN-P (sin el factor p), HERON-RECTO.
  function casoHeron2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), p = (av + bv + cv) / 2, N = heronN(av, bv, cv), S = Math.sqrt(N);
    const P = 2 * p, Np = P * (P - av) * (P - bv) * (P - cv), exP = EX(1, 1, Np), cortos = [av, bv, cv].sort((x, y) => x - y);
    const recto = EX(cortos[0] * cortos[1], 2);
    return {
      pregunta: [`Un terreno triangular tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.p, DN.heron],
      _p: { tipo: 'he-area', a: av, b: bv, c: cv },
      opciones: opcionesAT(`${fx(S)} m²`, S, tresDe(rr, [
        ['sinraiz', `${fx(N)} m²`, 'HERON-SIN-RAIZ', `Hallaste bien p = ${fx(p)} y el producto ${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)} = ${fx(N)}. Falta la raíz cuadrada: el área es √${fx(N)}.`, N],
        ['per', `${exT(exP)} m²`, 'T-HM', `Usaste el perímetro ${fx(P)} en lugar de su mitad: √(${fx(P)} · ${fx(P - av)} · ${fx(P - bv)} · ${fx(P - cv)}) = ${exT(exP)}. Herón usa p = ${fx(p)}.`, exV(exP)],
        ['sinp', `${exT(EX(1, 1, N / p))} m²`, 'HERON-SIN-P', `Dejaste fuera el factor p: √(${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}) = ${exT(EX(1, 1, N / p))}. Herón multiplica p por las tres restas.`, Math.sqrt(N / p)],
        ['recto', `${exT(recto)} m²`, 'HERON-RECTO', `Tomaste la mitad de ${cortos[0]} por ${cortos[1]}, como si el ángulo entre esos lados fuera recto. Con solo los lados no se sabe ese ángulo: va Herón.`, exV(recto)],
      ])),
      solucion: { texto: `p = ${fx(p)}, y p menos cada lado da ${fx(p - av)}, ${fx(p - bv)} y ${fx(p - cv)}. Se multiplica y se saca la raíz.`, ecuacion: [SS, ' = ', { raiz: `${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}` }, ' = ', { raiz: fx(N) }, ' = ', dF(`${fx(S)} m²`)] },
    };
  }
  // Fracción reducida «n/d» (o entero) de un racional dado como n/d.
  const fracT = (n, d) => { const m = mcd(n, d); n /= m; d /= m; return d === 1 ? `${n}` : `${n}/${d}`; };
  // Raíz de una fracción n/d, como texto exacto: √(n/d) = √(n·d)/d.
  const raizFrac = (n, d) => { const m = mcd(n, d); n /= m; d /= m; return exT(EX(1, d, n * d)); };
  // B (nivel 2): tan(A/2) con los lados. Errores: HERON-MITAD-INV, HERON-OTRO-LADO, HERON-SIN-RAIZ.
  function casoMitad2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv;
    if (av === bv || av === cv || bv === cv) return null;
    // Con todo al doble para no tener mitades: p − b = (P − 2b)/2, etc.
    const pa = P - 2 * av, pb = P - 2 * bv, pc = P - 2 * cv, n = pb * pc, d = P * pa;
    const tOk = raizFrac(n, d), vOk = Math.sqrt(n / d);
    return {
      pregunta: ['En un triángulo de lados ', LA.a, ` = ${av}, `, LA.b, ` = ${bv} y `, LA.c, ` = ${cv}, ¿cuánto vale tan(A/2)?`],
      datos: [DN.p, 'tan(A/2) = √((p − b)(p − c)/(p(p − a)))'],
      _p: { tipo: 'he-mitad', a: av, b: bv, c: cv },
      opciones: opcionesAT(tOk, vOk, [
        ['inv', raizFrac(d, n), 'HERON-MITAD-INV', `Usaste bien p y las diferencias, pero pusiste la fracción al revés: arriba van p − b y p − c. Así sale ${raizFrac(d, n)}, la cotangente.`, Math.sqrt(d / n)],
        ['otro', raizFrac(pa * pb, P * pc), 'HERON-OTRO-LADO', `Arriba pusiste p − a y p − b, y abajo p − c: eso da ${raizFrac(pa * pb, P * pc)}, la tangente de C/2. Para A, abajo va p − a.`, Math.sqrt(pa * pb / (P * pc))],
        ['sinraiz', fracT(n, d), 'HERON-SIN-RAIZ', `La fracción ${fracT(n, d)} está bien armada, pero falta la raíz cuadrada: ${fracT(n, d)} es el cuadrado de tan(A/2).`, n / d],
      ]),
      solucion: { texto: `p = ${fx(P / 2)}; p − a = ${fx(pa / 2)}, p − b = ${fx(pb / 2)} y p − c = ${fx(pc / 2)}. Se reemplaza en la fórmula.`, ecuacion: ['tan ', mitad(AN.A), ' = ', { raiz: { frac: [`${fx(pb / 2)} · ${fx(pc / 2)}`, `${fx(P / 2)} · ${fx(pa / 2)}`] } }, ' = ', dH(tOk)] },
    };
  }
  // C (nivel 3): una altura con Herón. Errores: HERON-H-MITAD (S/a), HERON-OTRA-BASE, T-SEM (2S/p).
  function casoAltura2(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), p = (av + bv + cv) / 2, S = Math.sqrt(heronN(av, bv, cv));
    if (av === bv) return null;
    const h = 2 * S / av;
    const op = v => `${fx(v)} m`;
    return {
      pregunta: [`Un triángulo tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide la altura `, HH, ` trazada sobre el lado de ${av} m?`],
      datos: [DN.p, DN.heron, 'S = lado · h/2, con h la altura sobre ese lado'],
      _p: { tipo: 'he-altura', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(h), h, [
        ['mitad', op(S / av), 'HERON-H-MITAD', `El área ${fx(S)} m² está bien. Al despejar, faltó el 2: h = 2S/lado. Dividir ${fx(S)} entre ${av} da ${fx(S / av)}, la mitad de la altura.`, S / av],
        ['otra', op(2 * S / bv), 'HERON-OTRA-BASE', `El área ${fx(S)} m² está bien, pero dividiste entre ${bv}: esa es la altura sobre el lado de ${bv} m. La pedida va sobre el de ${av} m.`, 2 * S / bv],
        ['sem', op(2 * S / p), 'T-SEM', `El área ${fx(S)} m² está bien, pero dividiste 2S entre el semiperímetro ${fx(p)}. La altura sale de dividir entre su lado, ${av}.`, 2 * S / p],
      ]),
      solucion: { texto: `Primero el área con Herón: S = ${fx(S)} m². Después se despeja la altura sobre ${av}.`, ecuacion: [HH, ' = ', { frac: [`2 · ${fx(S)}`, `${av}`] }, ` ${igu(h)} `, dO(`${fx(h)} m`)] },
    };
  }
  // CASO2>>

  const heronIdea = {
    id: 'heron-semiangulos',
    titulo: 'Herón: solo los tres lados',
    pregunta: '¿Se puede hallar el área sin medir ningún ángulo?',
    temas: ['Fórmula de Herón y semiángulos'],
    pieza: 'trig-area',
    aprendizaje: 'Con los tres lados, el semiperímetro da el área por Herón y el seno, el coseno o la tangente de la mitad de cada ángulo.',
    actividad: 'Mover las estacas de un terreno cambiando sus tres lados.',
    lee: {
      tarjetas: [
        { titulo: 'Un terreno con estacas', texto: 'Para medir un terreno se clavan tres estacas en sus esquinas y se mide con wincha de una a otra. Así se conocen los tres lados, pero ningún ángulo y ninguna altura.',
          pieza: 'trig-area', dibujo: { datos: terrenoFig(7, 6, 8, { ventana: VH }), estado: {} } },
        { titulo: 'El semiperímetro', texto: 'El perímetro es la suma de los tres lados: el largo de cuerda que rodea el terreno. Su mitad se llama semiperímetro y se escribe p. Con lados de 7, 6 y 8 m, el perímetro es 21 m:',
          ecuacion: ['p = ', { frac: [[LA.a, ' + ', LA.b, ' + ', LA.c], '2'] }, ' = ', { frac: ['21', '2'] }, ' = 10,5 m'] },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el largo de cada lado y mira el semiperímetro y el área. Fíjate qué pasa con el área cuando un lado se acerca a la suma de los otros dos.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Cambia el largo de cada lado del terreno, entre 5 m y 9 m. Solo se conocen los lados.',
      mision: {
        texto: 'Arma un terreno de 12 m² de área.',
        logrado: val => Math.abs(heronN(val.a, val.b, val.c) - 144) < 1e-9,
        bien: 'Listo: dos lados de 5 m y otro de 6 u 8 m.',
      },
      voz: 'Alarga un solo lado y mira p y el área.', // lector en frío 2: la pista habla de lo que sí está en pantalla
      leyenda: [
        { s: LA.a, t: 'el lado BC' }, { s: LA.b, t: 'el lado CA' }, { s: LA.c, t: 'el lado AB' },
        { s: 'p', t: 'el semiperímetro' }, { s: SS, t: 'el área del terreno' },
      ],
      controles: [
        { id: 'a', etiqueta: 'lado a', color: 'c-i', min: 5, max: 9, paso: 1, inicio: 7, unidad: ' m', decimales: 0 },
        { id: 'b', etiqueta: 'lado b', color: 'c-i', min: 5, max: 9, paso: 1, inicio: 6, unidad: ' m', decimales: 0 },
        { id: 'c', etiqueta: 'lado c', color: 'c-i', min: 5, max: 9, paso: 1, inicio: 8, unidad: ' m', decimales: 0 },
      ],
      dibujo: val => ({ datos: terrenoFig(val.a, val.b, val.c, { ventana: VH }), estado: {} }),
      lectura: lectura2,
      minimo: 3,
    },
    predice: {
      pregunta: 'Un vecino quiere cercar un terreno con tres cuerdas tensas de 7 m, 8 m y 15 m, una estaca en cada unión. ¿Cuánta área encierra?',
      datos: ['Las cuerdas van tensas, en línea recta, de estaca a estaca.', 'En cada estaca se amarran dos cuerdas.'],
      voz: 'Imagina las tres cuerdas tensas.',
      opciones: [
        { id: 'c', texto: 'Ninguna: las tres estacas quedan en línea', correcta: true },
        { id: 'recto', texto: '28 m², la mitad de 7 por 8', error: 'HERON-RECTO', siFuera: 'Sería así si las cuerdas de 7 y 8 m formaran un ángulo recto. Pero con lados 7, 8 y 15 no hay ángulo que elegir: 7 + 8 ya da 15.' },
        { id: 'per', texto: '30 m², su perímetro', error: 'T-PER', siFuera: '30 m es el largo de cuerda, el perímetro. El área es otra medida: cuánto suelo queda adentro, y aquí no queda nada.' },
        { id: 'falta', texto: 'No se sabe: falta medir un ángulo', error: 'HERON-FALTA-ANG', siFuera: 'Con tres lados no hace falta ningún ángulo: tres largos fijan el triángulo. Aquí, además, 7 + 8 = 15 y no hay triángulo.' },
      ],
      dibujo: { datos: cuerdas(false), estado: {} },
      revelar: { datos: cuerdas(true), estado: {} },
      coincide: 'Coincide: 7 + 8 = 15, así que las dos cuerdas cortas se tienden sobre la larga y no encierran nada.',
      noCoincide: 'Mira las cuerdas: la de 7 y la de 8, una tras otra, cubren justo la de 15. Las estacas quedan en línea y el área es 0.',
    },
    mira: {
      haz: ['Resta cada lado de p', 'Aplica la fórmula de Herón', 'Comprueba con base por altura', 'Halla el ángulo sin medirlo'],
      datos: miraHeron,
      voz: 'Primero p; después, lo que le falta a cada lado.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Un terreno de 13, 14 y 15 m. Solo se conocen los lados. Primero el semiperímetro:', ecuacion: ['p = ', { frac: ['13 + 14 + 15', '2'] }, ' = 21 m'] },
        { estado: { corte: 2 }, texto: 'Después, lo que le falta a cada lado para llegar a p. Si un lado igualara a p, los otros dos sumarían lo mismo que él y no habría triángulo.', ecuacion: ['21 − 14 = 7', SEP, '21 − 15 = 6', SEP, '21 − 13 = 8'] },
        { estado: { corte: 3 }, texto: 'La fórmula de Herón multiplica p por esas tres diferencias y saca la raíz:', ecuacion: [SS, ' = ', { raiz: '21 · 7 · 6 · 8' }, ' = ', { raiz: '7056' }, ' = 84 m²'] },
        { estado: { corte: 4 }, texto: 'Se comprueba con base por altura: la altura desde A cae sobre el lado de 14 y lo parte en 5 y 9. Como 13² − 5² = 144, la altura mide 12:', ecuacion: [SS, ' = ', { frac: ['14 · 12', '2'] }, ' = 84 m²'] },
        { estado: { corte: 5 }, texto: 'Los mismos números dan un ángulo sin medirlo: sale el coseno de su mitad. Para A, que está entre los lados b = 15 y c = 13, se usa p − a = 7:', ecuacion: ['cos ', mitad(AN.A), ' = ', { raiz: { frac: ['21 · 7', '15 · 13'] } }, ' = ', { frac: ['7', '√65'] }, ' ≈ 0,87'] },
      ],
    },
    regla: {
      texto: 'Con los tres lados, primero se halla el semiperímetro p. El área es la raíz de p por lo que le falta a cada lado para llegar a p: la fórmula de Herón. Los mismos números dan un ángulo sin medirlo: el coseno y el seno de su mitad. Abajo van para A, el ángulo entre b y c.',
      ecuacion: [SS, ' = ', { raiz: ['p(p − ', LA.a, ')(p − ', LA.b, ')(p − ', LA.c, ')'] }, SEP, 'cos ', mitad(AN.A), ' = ', { raiz: { frac: [['p(p − ', LA.a, ')'], [LA.b, LA.c]] } }, SEP, 'sen ', mitad(AN.A), ' = ', { raiz: { frac: [['(p − ', LA.b, ')(p − ', LA.c, ')'], [LA.b, LA.c]] } }],
      condicion: 'cada lado es menor que la suma de los otros dos. Si p − a, p − b o p − c sale 0 o negativo, las tres medidas no cierran un triángulo.',
      voz: 'Primero p, después las tres diferencias.',
    },
    mundo: MUNDO2,
    resuelve: { generar: sem => resuelve2(...ciclo(RES2, sem)) },
    ahoraTu: {
      voz: 'Empieza siempre por el semiperímetro.',
      generar(sem) { return sinRepetir(ciclo([casoHeron2, casoMitad2, casoAltura2], sem), sem, heronIdea); },
    },
  };

  // ======================= Idea 3: tres radios para un área =======================
  // Objeto: una plaza triangular con una pileta redonda que toca sus tres bordes (la circunferencia inscrita).
  // Cambia: los tres lados, de 6 a 10 m (todos cierran). · Permanece: que la pileta toca los tres bordes. · Progresa:
  // el área, el semiperímetro y el radio de la pileta. · Se reserva: dos plazas de igual área y distinto perímetro.
  const VP = { x: [-4.3, 12.3], y: [-1.8, 11.2] };
  const incentro = T => {
    const a = Math.hypot(T.B[0] - T.C[0], T.B[1] - T.C[1]), b = Math.hypot(T.C[0] - T.A[0], T.C[1] - T.A[1]), c = Math.hypot(T.A[0] - T.B[0], T.A[1] - T.B[1]), s = a + b + c;
    return [(a * T.A[0] + b * T.B[0] + c * T.C[0]) / s, (a * T.A[1] + b * T.B[1] + c * T.C[1]) / s];
  };
  function plazaFig(av, bv, cv, o = {}) {
    const T = porLados(av, bv, cv), I = incentro(T), p = (av + bv + cv) / 2, r = Math.sqrt(heronN(av, bv, cv)) / p;
    const un = o.un === undefined ? ' m' : o.un;
    const d = triFig(T, Object.assign({ lados: { a: { t: o.ta || `a = ${fx(av)}${un}`, color: 'i' }, b: { t: o.tb || `b = ${fx(bv)}${un}`, color: 'i' }, c: { t: o.tc || `c = ${fx(cv)}${un}`, color: 'i' } },
      objeto: { tipo: 'plaza', vertices: [T.A, T.B, T.C], pileta: { cx: I[0], cy: I[1], r } },
      segmentos: o.radio === false ? [] : [{ de: I, a: [I[0], 0], color: 'o' }],
      rotulos: o.radio === false ? [] : [{ x: I[0] + 0.35, y: r * 0.45, texto: o.tr || 'r', color: 'o', ancla: 'start' }],
      puntos: [{ x: I[0], y: I[1], rotulo: 'I', lado: 'ne' }],
      alt: o.alt || `Plaza triangular de lados ${fx(av)}, ${fx(bv)} y ${fx(cv)}, con una pileta redonda que toca los tres bordes` }, o.mas || {}));
    if (o.ventana) d.ventana = o.ventana;
    return d;
  }
  function lectura3(v) {
    const p = (v.a + v.b + v.c) / 2, S = Math.sqrt(heronN(v.a, v.b, v.c)), r = S / p;
    return ['p = ', `${fx(p, 1)} m`, SEP, SS, ` ${igu(S, 1)} ${fx(S, 1)} m²`, SEP, rr_, ` ${igu(r)} ${fx(r)} m`];
  }
  // Las dos plazas de la predicción: 13-14-15 (p = 21) y 7-24-25 (p = 28), las dos de 84 m².
  function dosPlazas(conPileta) {
    const P1 = { A: [5, 12], B: [0, 0], C: [14, 0] }, P2 = { A: [21.96, 6.72], B: [20, 0], C: [45, 0] };
    const lado = (P, Q, Opp, t) => rotLado(P, Q, Opp, t, 'i', 2.2);
    const segs = [P1, P2].flatMap(T => [{ de: T.B, a: T.C, color: 'i' }, { de: T.C, a: T.A, color: 'i' }, { de: T.A, a: T.B, color: 'i' }]);
    const rot = [lado(P1.B, P1.C, P1.A, '14 m'), lado(P1.C, P1.A, P1.B, '15 m'), lado(P1.A, P1.B, P1.C, '13 m'),
      lado(P2.B, P2.C, P2.A, '25 m'), rotLado(P2.C, P2.A, P2.B, '24 m', 'i', 1.6), { x: 21.5, y: 9, texto: '7 m', color: 'i', ancla: 'start' },
      { x: 7, y: 15.6, texto: '84 m²', color: 'f' }, { x: 36, y: 14, texto: '84 m²', color: 'f' }];
    const pil = conPileta ? [{ cx: 6, cy: 4, r: 4 }, { cx: 24, cy: 3, r: 3 }] : [null, null];
    if (conPileta) {
      segs.push({ de: [6, 4], a: [6, 0], color: 'o' }, { de: [24, 3], a: [24, 0], color: 'o' });
      rot.push({ x: 6.4, y: 1.6, texto: 'r = 4 m', color: 'o', ancla: 'start' }, { x: 24.4, y: 1.2, texto: 'r = 3 m', color: 'o', ancla: 'start' });
    }
    return { ejes: false, ventana: { x: [-6.5, 47], y: [-3.2, 17.5] }, segmentos: segs, rotulos: rot,
      objeto: [{ tipo: 'plaza', vertices: [P1.A, P1.B, P1.C], pileta: pil[0] || undefined }, { tipo: 'plaza', vertices: [P2.A, P2.B, P2.C], pileta: pil[1] || undefined }],
      alt: conPileta ? 'Las dos plazas de 84 metros cuadrados: la de lados 13, 14 y 15 tiene una pileta de radio 4; la alargada de 7, 24 y 25, de radio 3'
        : 'Dos plazas de 84 metros cuadrados: una de lados 13, 14 y 15 metros y otra alargada de 7, 24 y 25 metros, sin piletas' };
  }
  // «Mira»: la plaza 13-14-15 con su pileta (I = (6, 4), r = 4), la circunscrita (O = (7; 4,125), R = 65/8) y un
  // trozo de la exinscrita al lado a (centro (8, −12), rₐ = 12), que toca BC por abajo.
  const miraRadios = (() => {
    const d = plazaFig(14, 15, 13, { mas: { alt: 'Plaza de lados 13, 14 y 15 metros con su pileta; después, la circunferencia que pasa por las tres esquinas y un trozo de la que toca el lado de 14 por fuera' } });
    d.ventana = { x: [-3, 17], y: [-5.6, 13.6] };
    // Lector en frío 2 (23 dic): las tres líneas desde I se van cuando llega la circunscrita (hasta: 3); la regla quedaba recargada.
    d.segmentos.push({ de: [6, 4], a: T1315.A, discontinua: true, grosor: 'cuadricula', desde: 2, hasta: 3 }, { de: [6, 4], a: [0, 0], discontinua: true, grosor: 'cuadricula', desde: 2, hasta: 3 },
      { de: [6, 4], a: [14, 0], discontinua: true, grosor: 'cuadricula', desde: 2, hasta: 3 }, { de: [7, 4.125], a: [14, 0], color: 'o', desde: 4 });
    d.circulos.push({ cx: 7, cy: 4.125, r: 8.125, color: 'o', discontinua: true, desde: 4 });
    d.arcos.push({ cx: 8, cy: -12, r: 12, de: 68, a: 112, espiral: 0, flecha: false, color: 'o', desde: 5 });
    d.puntos[0].lado = 'so';
    d.puntos.push({ x: 7, y: 4.125, rotulo: 'O', lado: 'e', desde: 4 });
    // Cierre (23 dic): el rótulo «exinscrita» caía junto a la circunscrita; ahora se dibuja rₐ, el radio de la exinscrita,
    // que baja desde donde toca BC hacia su centro (fuera del dibujo, 12 m más abajo).
    d.segmentos.push({ de: [8, 0], a: [8, -5.4], color: 'o', discontinua: true, desde: 5 });
    d.rotulos.push({ x: 11.3, y: 3.4, texto: 'R', color: 'o', desde: 4 }, { x: 8.5, y: -3.3, texto: 'rₐ', color: 'o', ancla: 'start', desde: 5 });
    return d;
  })();

  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'El inradio', enunciado: ['Un triángulo tiene lados de 6 cm, 8 cm y 10 cm. ¿Cuánto mide el radio de su circunferencia inscrita?'],
      datos: [DN.p, DN.heron, DN.pr], figura: fig(plazaFig(10, 8, 6, { un: ' cm', tr: 'r = ?', mas: { objeto: undefined }, ventana: undefined })),
      solucion: [{ texto: 'El semiperímetro es 12 y, con Herón, el área es 24:', ecuacion: [SS, ' = ', { raiz: '12 · 2 · 4 · 6' }, ' = 24 cm²'] },
        { texto: 'Se despeja r de S = p · r:', ecuacion: [rr_, ' = ', { frac: ['24', '12'] }, ' = 2 cm'] }],
      respuesta: [dO('r = 2 cm')] },
    { nivel: 1, titulo: 'El circunradio', enunciado: ['Un triángulo tiene lados de 6 cm, 8 cm y 10 cm, y su área es 24 cm². ¿Cuánto mide el radio de su circunferencia circunscrita?'],
      datos: [DN.abcR],
      solucion: [{ texto: 'Se despeja R de S = abc/(4R):', ecuacion: [RR, ' = ', { frac: [[LA.a, LA.b, LA.c], ['4', SS]] }, ' = ', { frac: ['6 · 8 · 10', '4 · 24'] }, ' = ', { frac: ['480', '96'] }, ' = 5 cm'] },
        { texto: 'Es la mitad de 10: en un triángulo rectángulo, la hipotenusa es un diámetro.' }],
      respuesta: [dO('R = 5 cm')] },
    { nivel: 1, titulo: 'Un triángulo rectángulo', enunciado: ['Un triángulo tiene lados de 5 m, 12 m y 13 m. ¿Cuánto mide su inradio?'],
      datos: [DN.p, DN.heron, DN.pr],
      solucion: [{ texto: 'El semiperímetro es 15, y p menos cada lado da 10, 3 y 2:', ecuacion: [SS, ' = ', { raiz: '15 · 10 · 3 · 2' }, ' = ', { raiz: '900' }, ' = 30 m²'] },
        { texto: 'Se despeja r:', ecuacion: [rr_, ' = ', { frac: ['30', '15'] }, ' = 2 m'] },
        { texto: 'Se comprueba: 5² + 12² = 13², así que el triángulo es rectángulo y su área también es 5 · 12/2 = 30 m².' }],
      respuesta: [dO('r = 2 m')] },
    { nivel: 1, titulo: 'Área con el inradio', enunciado: ['Un triángulo tiene perímetro de 36 cm y su circunferencia inscrita tiene radio de 3 cm. ¿Cuánto mide su área?'],
      datos: [DN.p, DN.pr],
      solucion: [{ texto: 'El semiperímetro es la mitad de 36. Se multiplica por el inradio:', ecuacion: ['p = 18 cm', SEP, SS, ' = 18 · 3 = 54 cm²'] }],
      respuesta: [dF('54 cm²')] },
    { nivel: 1, titulo: 'Área con el circunradio', enunciado: ['Un triángulo de lados 5 cm, 5 cm y 6 cm está inscrito en una circunferencia de radio 25/8 cm. ¿Cuánto mide su área?'],
      datos: [DN.abcR],
      solucion: [{ texto: 'Se reemplaza en S = abc/(4R):', ecuacion: [SS, ' = ', { frac: ['5 · 5 · 6', '4 · 25/8'] }, ' = ', { frac: ['150', '12,5'] }, ' = 12 cm²'] }],
      respuesta: [dF('12 cm²')] },
    { nivel: 2, titulo: 'Un exradio', enunciado: ['Un triángulo tiene lados a = 10 cm, b = 8 cm y c = 6 cm, y área de 24 cm². ¿Cuánto mide el exradio rₐ, el del lado a?'],
      datos: [DN.p, DN.exr],
      solucion: [{ texto: 'El semiperímetro es 12, y p − a = 2:', ecuacion: [RA, ' = ', { frac: [SS, ['p − ', LA.a]] }, ' = ', { frac: ['24', '2'] }, ' = 12 cm'] },
        { texto: 'Es mucho mayor que el inradio, 2 cm: la exinscrita toca el lado a por fuera y se abre hacia las prolongaciones de los otros dos.' }],
      respuesta: [dO('rₐ = 12 cm')] },
    { nivel: 2, titulo: 'Los dos radios del equilátero', enunciado: ['¿Cuánto miden el inradio y el circunradio de un triángulo equilátero de 6 cm de lado?'],
      // Segunda auditoría (23 dic): los Datos daban el área ya calculada (un paso hecho); ahora dan Herón y el área se halla.
      datos: [DN.p, DN.heron, DN.pr, DN.abcR],
      solucion: [{ texto: 'El semiperímetro es 9, y p menos cada lado da 3:', ecuacion: [SS, ' = ', { raiz: '9 · 3 · 3 · 3' }, ' = ', { raiz: '243' }, ' = 9√3 cm²'] },
        { texto: 'Se despeja r de S = p · r:', ecuacion: [rr_, ' = ', { frac: ['9√3', '9'] }, ' = √3 cm'] },
        { texto: 'Con los tres lados de 6:', ecuacion: [RR, ' = ', { frac: ['6 · 6 · 6', '4 · 9√3'] }, ' = ', { frac: ['6', '√3'] }, ' = 2√3 cm'] },
        { texto: 'En el equilátero, R es el doble de r.' }],
      respuesta: [dO('r = √3 cm'), ' y ', dO('R = 2√3 cm')] },
    { nivel: 2, titulo: 'El lado que falta', enunciado: ['Un triángulo tiene área de 30 m² y circunradio de 6,5 m. Dos de sus lados miden 5 m y 12 m. ¿Cuánto mide el tercero?'],
      datos: [DN.abcR],
      solucion: [{ texto: 'Se escribe S = abc/(4R) con el lado que falta, x:', ecuacion: ['30 = ', { frac: ['5 · 12 · x', '4 · 6,5'] }, ' = ', { frac: ['60x', '26'] }] },
        { texto: 'Se despeja:', ecuacion: ['x = ', { frac: ['30 · 26', '60'] }, ' = 13 m'] }],
      respuesta: [dI('13 m')] },
    { nivel: 2, titulo: 'Con área y perímetro', enunciado: ['Una plaza triangular tiene 60 m² de área y 40 m de perímetro. ¿Cuánto mide el radio de la mayor pileta redonda que cabe dentro?'],
      datos: [DN.p, DN.pr, 'La mayor circunferencia dentro de un triángulo es la inscrita'],
      solucion: [{ texto: 'El semiperímetro es 20. Se despeja r de S = p · r:', ecuacion: [rr_, ' = ', { frac: ['60', '20'] }, ' = 3 m'] }],
      respuesta: [dO('r = 3 m')] },
    { nivel: 2, titulo: 'R con la ley de senos', enunciado: ['En un triángulo, el lado a mide 10 cm y el ángulo opuesto A mide 30°. ¿Cuánto mide el circunradio?'],
      datos: [DN.senos, 'sen 30° = 1/2'],
      solucion: [{ texto: 'La ley de senos dice que a/sen A es el diámetro 2R:', ecuacion: ['2', RR, ' = ', { frac: ['10', '1/2'] }, ' = 20', SEP, RR, ' = 10 cm'] }],
      respuesta: [dO('R = 10 cm')] },
    { nivel: 3, titulo: 'La pileta de una esquina recta', enunciado: ['Una plaza tiene forma de triángulo rectángulo de catetos 9 m y 12 m. ¿Cuánto mide el diámetro de la mayor pileta redonda que cabe en ella?'],
      alternativas: ['3 m', '15 m', '6 m', '7,5 m', '12 m'], datos: [DN.p, DN.pr, 'La mayor circunferencia dentro de un triángulo es la inscrita'],
      solucion: [{ texto: 'La hipotenusa mide 15 (9² + 12² = 225). El área es la mitad de los catetos, 54 m², y el semiperímetro es 18:', ecuacion: [rr_, ' = ', { frac: ['54', '18'] }, ' = 3 m'] },
        { texto: 'El diámetro es 2r = 6 m. 3 m es el radio, no el diámetro; 15 m y 7,5 m son el diámetro y el radio de la circunscrita; 12 m divide 54 entre la mitad de 9.' }],
      respuesta: [dO('6 m')] },
    { nivel: 3, titulo: 'Suma de los dos radios', enunciado: ['Un triángulo rectángulo tiene catetos de 20 cm y 21 cm. ¿Cuánto vale R + r?'],
      alternativas: ['20,5 cm', '49,5 cm', '14,5 cm', '26,5 cm', '41 cm'], datos: [DN.p, DN.pr, DN.abcR],
      solucion: [{ texto: 'La hipotenusa mide 29 (20² + 21² = 841). El área es 210 y el semiperímetro, 35:', ecuacion: [rr_, ' = ', { frac: ['210', '35'] }, ' = 6', SEP, RR, ' = ', { frac: ['20 · 21 · 29', '4 · 210'] }, ' = 14,5'] },
        { texto: 'R + r = 20,5 cm. 14,5 cm es solo R; 41 cm usa el diámetro 29 en lugar de R y suma 12 por 2r; 49,5 cm suma R con el semiperímetro; 26,5 cm suma 14,5 con 12, el doble de r.' }],
      respuesta: [dO('R + r = 20,5 cm')] },
    { nivel: 3, titulo: 'Un perímetro con dos radios', enunciado: ['En un triángulo, el inradio mide 3 cm, el exradio rₐ mide 12 cm y p − a = 5 cm. ¿Cuánto mide el semiperímetro p?'],
      alternativas: ['15 cm', '20 cm', '4 cm', '40 cm', '25 cm'], datos: [DN.pr, DN.exr],
      solucion: [{ texto: 'Las dos fórmulas dan la misma área. Se igualan:', ecuacion: ['p · 3 = 12 · 5', SEP, 'p = 20 cm'] },
        { texto: '40 cm es el perímetro, el doble de p; 15 cm suma 3 y 12; 25 cm es p + 5, el lado a confundido con p; 4 cm divide 12 entre 3.' }],
      respuesta: ['p = 20 cm'] },
    { nivel: 3, titulo: 'Los radios del 9, 10, 17', enunciado: ['Un triángulo tiene lados de 9 cm, 10 cm y 17 cm. ¿Cuánto vale R − r?'],
      alternativas: ['69/8 cm', '85/8 cm', '13/2 cm', '2 cm', '53/8 cm'], datos: [DN.p, DN.heron, DN.pr, DN.abcR],
      solucion: [{ texto: 'El semiperímetro es 18, y p menos cada lado da 9, 8 y 1. Con Herón:', ecuacion: [SS, ' = ', { raiz: '18 · 9 · 8 · 1' }, ' = ', { raiz: '1296' }, ' = 36 cm²'] },
        { texto: 'Con el área salen los dos radios:', ecuacion: [rr_, ' = ', { frac: ['36', '18'] }, ' = 2 cm', SEP, RR, ' = ', { frac: ['9 · 10 · 17', '4 · 36'] }, ' = ', { frac: ['1530', '144'] }, ' = ', { frac: ['85', '8'] }, ' cm'] },
        { texto: 'R − r = 85/8 − 2 = 69/8 cm. 85/8 cm es solo R; 2 cm es solo r; 13/2 cm toma R como la mitad del lado mayor, 17/2, que solo vale en un rectángulo; 53/8 cm resta 2r.' }],
      respuesta: [dO('R − r = 69/8 cm')] },
    { nivel: 3, titulo: 'El inradio del equilátero', enunciado: ['¿Cuánto mide el inradio de un triángulo equilátero de 12 cm de lado?'],
      alternativas: ['4√3 cm', '6 cm', '6√3 cm', '√3 cm', '2√3 cm'], datos: [DN.p, DN.pr, 'sen 60° = √3/2'],
      solucion: [{ texto: 'El área es la mitad de 12 por 12 por sen 60°, 36√3 cm², y el semiperímetro es 18:', ecuacion: [rr_, ' = ', { frac: ['36√3', '18'] }, ' = 2√3 cm'] },
        { texto: '4√3 cm es el circunradio, el doble; 6√3 cm es la altura; 6 cm es la mitad del lado; √3 cm divide entre el perímetro, no entre p.' }],
      respuesta: [dO('r = 2√3 cm')] },
  ];

  // Segunda auditoría (23 dic): la idea 3 queda sin «En el mundo». El dato de las vasijas (Orton y Hughes) no se pudo
  // cotejar en su fuente y un dato sin fuente se quita (encargo del cierre).

  // «Así se resuelve» de la idea 3: los dos radios con los tres lados.
  const RES3 = [[6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [5, 5, 6], [12, 16, 20]];
  function resuelve3(av, bv, cv) {
    const P = av + bv + cv, p = P / 2, S = Math.sqrt(heronN(av, bv, cv));
    const rT = racT(2 * S, P), RT = racT(av * bv * cv, 4 * S);
    return {
      enunciado: [`Un triángulo tiene lados de ${av} cm, ${bv} cm y ${cv} cm. ¿Cuánto miden su inradio y su circunradio?`],
      datos: [DN.p, DN.heron, DN.pr, DN.abcR],
      pasos: [
        { tipo: 'pide', texto: 'Piden dos radios: el de la circunferencia inscrita, que toca los lados, y el de la circunscrita, que pasa por los vértices.' },
        { tipo: 'datos', texto: `Las dos fórmulas usan el área. Primero el semiperímetro y, con Herón, el área.`, ecuacion: ['p = ', `${fx(p)} cm`, SEP, SS, ' = ', { raiz: `${fx(p)} · ${fx(p - av)} · ${fx(p - bv)} · ${fx(p - cv)}` }, ` = ${fx(S)} cm²`] },
        { tipo: 'regla', texto: 'El inradio sale de S = p · r, y el circunradio de S = abc/(4R).', ecuacion: [rr_, ' = ', { frac: [SS, 'p'] }, SEP, RR, ' = ', { frac: [[LA.a, LA.b, LA.c], ['4', SS]] }] },
        { tipo: 'cuentas', texto: 'Se reemplaza en las dos:', ecuacion: [rr_, ' = ', { frac: [fx(S), fx(p)] }, ` = ${rT} cm`, SEP, RR, ' = ', { frac: [`${av} · ${bv} · ${cv}`, `4 · ${fx(S)}`] }, ` = ${RT} cm`] },
        { tipo: 'sentido', texto: `Tiene sentido: la inscrita cabe dentro y la circunscrita rodea el triángulo, así que r = ${rT} es menor que R = ${RT}.` },
      ],
      respuesta: [dO(`r = ${rT} cm`), ' y ', dO(`R = ${RT} cm`)],
    };
  }

  // ---------- «Ahora tú» de la idea 3 ----------
  // <<CASO3
  // A (nivel 1): el inradio. Errores: T-SEM (divide entre el perímetro), RADIO-INV (p/S), RADIO-CIRC (da R).
  function casoIn3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv)), p = P / 2;
    const r = racT(2 * S, P), op = t => `${t} m`;
    return {
      pregunta: [`Una plaza triangular tiene lados de ${av} m, ${bv} m y ${cv} m. ¿Cuánto mide el radio `, rr_, ' de la pileta que toca sus tres bordes?'],
      datos: [DN.p, DN.heron, DN.pr],
      _p: { tipo: 'ra-in', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(r), 2 * S / P, [
        ['per', op(racT(S, P)), 'T-SEM', `El área ${fx(S)} m² está bien, pero la dividiste entre el perímetro ${P}. En S = p · r va el semiperímetro, ${fx(p)}: así sale ${racT(S, P)}, la mitad de r.`, S / P],
        ['inv', op(racT(P, 2 * S)), 'RADIO-INV', `Despejaste al revés: p/S = ${racT(P, 2 * S)}. De S = p · r sale r = S/p.`, P / (2 * S)],
        ['circ', op(racT(av * bv * cv, 4 * S)), 'RADIO-CIRC', `${racT(av * bv * cv, 4 * S)} es el radio de la circunferencia que pasa por las esquinas. La pileta toca los bordes: es la inscrita, con S = p · r.`, av * bv * cv / (4 * S)],
      ]),
      solucion: { texto: `p = ${fx(p)} y, con Herón, S = ${fx(S)} m². Se despeja r de S = p · r.`, ecuacion: [rr_, ' = ', { frac: [fx(S), fx(p)] }, ' = ', dO(op(r))] },
    };
  }
  // B (nivel 2): el circunradio. Errores: RADIO-SIN-4, RADIO-DIAM (da 2R), RADIO-INSCRITO (da r).
  function casoCirc3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv)), abc = av * bv * cv;
    const R = racT(abc, 4 * S), op = t => `${t} cm`;
    return {
      pregunta: [`Un triángulo de lados ${av} cm, ${bv} cm y ${cv} cm tiene área de ${fx(S)} cm². ¿Cuánto mide el radio `, RR, ' de la circunferencia que pasa por sus vértices?'],
      datos: [DN.abcR, DN.pr],
      _p: { tipo: 'ra-circ', a: av, b: bv, c: cv, S },
      opciones: opcionesAT(op(R), abc / (4 * S), [
        ['sin4', op(racT(abc, S)), 'RADIO-SIN-4', `Dividiste ${abc} entre ${fx(S)} y salió ${racT(abc, S)}. Faltó el 4 del denominador: R = abc/(4S).`, abc / S],
        ['diam', op(racT(abc, 2 * S)), 'RADIO-DIAM', `${racT(abc, 2 * S)} es abc/(2S): el diámetro, no el radio. El radio es la mitad.`, abc / (2 * S)],
        ['in', op(racT(2 * S, P)), 'RADIO-INSCRITO', `Usaste S = p · r y salió ${racT(2 * S, P)}: el radio de la inscrita, que toca los lados. La que pasa por los vértices usa S = abc/(4R).`, 2 * S / P],
      ]),
      solucion: { texto: 'La circunferencia que pasa por los vértices es la circunscrita. Se despeja R de S = abc/(4R).', ecuacion: [RR, ' = ', { frac: [`${av} · ${bv} · ${cv}`, `4 · ${fx(S)}`] }, ' = ', dO(op(R))] },
    };
  }
  // C (nivel 3): un exradio. Errores: RADIO-EX-IN (da r), RADIO-EX-LADO (usa p − b), RADIO-EX-A (divide entre a).
  function casoEx3(rr) {
    const [av, bv, cv] = mezclar3(rr, rr.uno(HERON)), P = av + bv + cv, S = Math.sqrt(heronN(av, bv, cv));
    if (av === bv) return null;
    const pa2 = P - 2 * av, pb2 = P - 2 * bv, op = t => `${t} cm`, ok = racT(2 * S, pa2);
    return {
      pregunta: ['Un triángulo tiene lados ', LA.a, ` = ${av} cm, `, LA.b, ` = ${bv} cm y `, LA.c, ` = ${cv} cm. ¿Cuánto mide el exradio `, RA, ', el del lado a?'],
      datos: [DN.p, DN.heron, DN.exr],
      _p: { tipo: 'ra-ex', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(ok), 2 * S / pa2, [
        ['in', op(racT(2 * S, P)), 'RADIO-EX-IN', `${racT(2 * S, P)} es S/p, el inradio. La exinscrita del lado a divide el área entre p − a = ${fx(pa2 / 2)}.`, 2 * S / P],
        ['lado', op(racT(2 * S, pb2)), 'RADIO-EX-LADO', `Dividiste entre p − b = ${fx(pb2 / 2)}: así sale ${racT(2 * S, pb2)}, el exradio del lado b. Para el lado a va p − a.`, 2 * S / pb2],
        ['a', op(racT(S, av)), 'RADIO-EX-A', `Dividiste el área ${fx(S)} entre el lado a: ${racT(S, av)}. La fórmula usa p − a, no a.`, S / av],
      ]),
      solucion: { texto: `p = ${fx(P / 2)} y, con Herón, S = ${fx(S)} cm². Se divide entre p − a = ${fx(pa2 / 2)}.`, ecuacion: [RA, ' = ', { frac: [fx(S), fx(pa2 / 2)] }, ' = ', dO(op(ok))] },
    };
  }
  // CASO3>>

  const tresRadios = {
    id: 'area-y-radios',
    titulo: 'Tres radios para una área',
    pregunta: '¿Qué tienen que ver los radios de un triángulo con su área?',
    temas: ['Área con inradio, circunradio y exradio'],
    pieza: 'trig-area',
    aprendizaje: 'El área es el semiperímetro por el inradio, abc entre 4R con el circunradio, o el exradio por p − a.',
    actividad: 'Cambiar los lados de una plaza y seguir el radio de su pileta.',
    lee: {
      tarjetas: [
        { titulo: 'La plaza y su pileta', texto: 'En una plaza triangular se construye la pileta redonda más grande que cabe. Toca los tres bordes: es la circunferencia inscrita. Su centro se llama I y su radio r es el inradio.',
          pieza: 'trig-area', dibujo: { datos: plazaFig(7, 8, 9, { ventana: VP }), estado: {} } },
        { titulo: 'Otras dos circunferencias', texto: 'La circunferencia circunscrita pasa por las tres esquinas; su radio R es el circunradio. Y hay tres circunferencias exinscritas: cada una toca un lado por fuera y las prolongaciones de los otros dos. La del lado a tiene radio rₐ, el exradio.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los lados de la plaza y compara tres números: el semiperímetro p, el área S y el radio r de la pileta.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Cambia los lados de la plaza, entre 6 m y 10 m. La pileta siempre toca los tres bordes.',
      mision: {
        texto: 'Arma una plaza con una pileta de 2 m de radio.',
        logrado: val => Math.abs(heronN(val.a, val.b, val.c) - 4 * ((val.a + val.b + val.c) / 2) ** 2) < 1e-6,
        bien: 'Listo: los lados 6, 8 y 10 dan r = 2 m.',
      },
      voz: '¿Qué número sale al dividir S entre p?',
      leyenda: [
        { s: LA.a, t: 'el lado BC' }, { s: LA.b, t: 'el lado CA' }, { s: LA.c, t: 'el lado AB' },
        { s: rr_, t: 'el radio de la pileta' }, { s: SS, t: 'el área de la plaza' },
      ],
      controles: [
        { id: 'a', etiqueta: 'lado a', color: 'c-i', min: 6, max: 10, paso: 1, inicio: 7, unidad: ' m', decimales: 0 },
        { id: 'b', etiqueta: 'lado b', color: 'c-i', min: 6, max: 10, paso: 1, inicio: 8, unidad: ' m', decimales: 0 },
        { id: 'c', etiqueta: 'lado c', color: 'c-i', min: 6, max: 10, paso: 1, inicio: 9, unidad: ' m', decimales: 0 },
      ],
      dibujo: val => ({ datos: plazaFig(val.a, val.b, val.c, { ventana: VP }), estado: {} }),
      lectura: lectura3,
      minimo: 3,
    },
    predice: {
      pregunta: 'Dos plazas tienen la misma área, 84 m². Una mide 13, 14 y 15 m; la otra, 7, 24 y 25 m. Cada una tendrá la pileta redonda más grande que le quepa. ¿Cuál tendrá la pileta más grande?',
      datos: ['Las dos plazas tienen 84 m² de área.', 'La pileta toca los tres bordes de su plaza.'],
      voz: 'Piensa en el borde de cada plaza.',
      opciones: [
        { id: 'c', texto: 'La de 13, 14 y 15 m', correcta: true },
        { id: 'igual', texto: 'Iguales: las plazas tienen la misma área', error: 'RADIO-AREA', siFuera: 'La misma área no basta: la pileta también depende del borde. La plaza alargada reparte sus 84 m² a lo largo de 56 m de borde y la otra, de solo 42 m.' },
        { id: 'larga', texto: 'La de 7, 24 y 25 m: sus lados son más largos', error: 'RADIO-LADOS', siFuera: 'Es cierto que sus lados suman más. Pero la plaza es angosta: con el mismo suelo y más borde, la pileta tiene menos espacio.' },
        { id: 'falta', texto: 'No se sabe sin los ángulos', error: 'RADIO-FALTA', siFuera: 'Con los tres lados de cada plaza ya se sabe todo de ella, también sus ángulos. No hace falta medir ninguno.' },
      ],
      dibujo: { datos: dosPlazas(false), estado: {} },
      revelar: { datos: dosPlazas(true), estado: {} },
      coincide: 'Coincide: la pileta de la plaza de 13, 14 y 15 m tiene radio 4 m, y la otra, 3 m.',
      noCoincide: 'Mira las piletas: la de 13, 14 y 15 m tiene radio 4 m; la alargada, solo 3 m.',
    },
    mira: {
      haz: ['Parte la plaza en tres', 'Despeja el radio r', 'Traza la circunscrita', 'Mira la exinscrita'],
      datos: miraRadios,
      voz: 'Parte la plaza desde el centro de la pileta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La plaza de 13, 14 y 15 m, con 84 m², y su pileta de centro I y radio r. El radio llega en ángulo recto a cada borde.', ecuacion: [LA.a, ' = 14', SEP, LA.b, ' = 15', SEP, LA.c, ' = 13', SEP, SS, ' = 84 m²'] },
        { estado: { corte: 2 }, texto: 'Desde I salen tres triángulos, uno por lado. Cada uno tiene ese lado de base y r de altura. Juntos forman la plaza:', ecuacion: [SS, ' = ', { frac: [['14', rr_], '2'] }, ' + ', { frac: [['15', rr_], '2'] }, ' + ', { frac: [['13', rr_], '2'] }, ' = 21', rr_] },
        { estado: { corte: 3 }, texto: 'El 21 es el semiperímetro: S = p · r. Así 84 = 21 r, y el radio de la pileta es 4 m. En la plaza alargada, 84 = 28 r da 3 m.', ecuacion: [rr_, ' = ', { frac: ['84', '21'] }, ' = 4 m'] },
        { estado: { corte: 4 }, texto: 'La circunscrita pasa por las tres esquinas. Con S = ½ bc sen A y a = 2R sen A de la ley de senos, sale S = abc/(4R):', ecuacion: [RR, ' = ', { frac: ['14 · 15 · 13', '4 · 84'] }, ' = ', { frac: ['65', '8'] }, ' m'] },
        { estado: { corte: 5 }, texto: 'La exinscrita del lado a toca BC por fuera y las prolongaciones de los otros dos lados: abajo se ve un trozo. Su radio es el exradio rₐ, y S = rₐ(p − a):', ecuacion: ['p − ', LA.a, ' = 21 − 14 = 7', SEP, RA, ' = ', { frac: ['84', '7'] }, ' = 12 m'] },
      ],
    },
    regla: {
      texto: 'El área de un triángulo se escribe con cada uno de sus radios. Con el inradio, es el semiperímetro por r. Con el circunradio, es el producto de los tres lados entre 4R. El exradio rₐ es el radio de la circunferencia que toca el lado a por fuera: con él, el área es rₐ por p − a.',
      ecuacion: [SS, ' = p · ', rr_, SEP, SS, ' = ', { frac: [[LA.a, LA.b, LA.c], ['4', RR]] }, SEP, SS, ' = ', RA, '(p − ', LA.a, ')'],
      condicion: 'r es el radio de la circunferencia que toca los tres lados por dentro, R el de la que pasa por los tres vértices, y rₐ el de la que toca el lado a por fuera.',
      voz: 'Antes de usar un radio, di cuál es.',
    },
    resuelve: { generar: sem => resuelve3(...ciclo(RES3, sem)) },
    ahoraTu: {
      voz: '¿La circunferencia toca los lados o pasa por los vértices?',
      generar(sem) { return sinRepetir(ciclo([casoIn3, casoCirc3, casoEx3], sem), sem, tresRadios); },
    },
  };

  // ======================= Idea 4: cevianas que parten el triángulo =======================
  // Objeto: una chacra triangular que se parte con un cerco recto desde la esquina A hasta el lado BC.
  // AB = c = 5 m, AC = b = 8 m, BC = a = 7 m, A = 60° (7² = 25 + 64 − 40). Cambia: dónde cae el pie D sobre BC.
  // Permanece: la chacra. · Progresa: las dos parcelas. · Se reserva: la bisectriz (la predicción).
  const TC = porLados(7, 8, 5);
  const VC = { x: [-2.2, 9.2], y: [-1.9, 6.9] };
  const cen3 = (P, Q, R) => [(P[0] + Q[0] + R[0]) / 3, (P[1] + Q[1] + R[1]) / 3];
  function chacraFig(bd, o = {}) {
    const D = [bd, 0], A = TC.A;
    const d = triFig(TC, Object.assign({ lados: { b: { t: 'b = 8 m', color: 'i' }, c: { t: 'c = 5 m', color: 'i' } },
      objeto: { tipo: 'chacra', vertices: [TC.A, TC.B, TC.C] }, letras: true,
      alt: o.alt || `Chacra triangular de lados 5, 8 y 7 metros, partida por un cerco desde A hasta un punto D a ${fx(bd, 2)} metros de B` }, o.mas || {}));
    d.ventana = o.ventana || VC;
    if (o.cerco !== false) {
      d.segmentos.push({ de: A, a: D, color: 'o', desde: o.desdeT || 0 });
      d.puntos.push({ x: bd, y: 0, rotulo: 'D', lado: 's', desde: o.desdeT || 0 });
      if (o.partes !== false) {
        const g1 = cen3(A, TC.B, D), g2 = cen3(A, D, TC.C);
        d.rotulos.push({ x: g1[0], y: g1[1] - 0.3, texto: 'S₁', color: 'f', desde: o.desdeT || 0 }, { x: g2[0] + 0.3, y: g2[1] - 0.3, texto: 'S₂', color: 'f', desde: o.desdeT || 0 });
      }
    }
    return d;
  }
  const S_CH = 10 * Math.sqrt(3);
  function lectura4(v) {
    const s1 = S_CH * v.d / 7;
    return ['BD = ', `${fx(v.d, 1)} m`, SEP, S1, ` ≈ ${fx(s1, 1)} m²`, SEP, S2, ` ≈ ${fx(S_CH - s1, 1)} m²`];
  }
  const BIS = 35 / 13, TBIS = 40 * Math.sqrt(3) / 13;
  const chacraPredice = chacraFig(3.5, { cerco: false, mas: { angulos: { A: '60°' }, alt: 'La chacra de lados 5 y 8 metros que forman 60 grados en A, con el lado BC de 7 metros; todavía sin cerco' } });
  chacraPredice.rotulos.push({ x: 3.5, y: -1.3, texto: 'a = 7 m', color: 'i' }); // lado dado: turquesa, como b y c (regla 4)
  const chacraBis = (desde5) => {
    const d = chacraFig(BIS, { mas: { alt: 'El cerco por la bisectriz de A cae en D, a unos 2,69 metros de B y 4,31 de C: más cerca de B' } });
    d.arcos.push(arcoEn(TC.A, TC.B, [BIS, 0], 1.25, '30°'), arcoEn(TC.A, [BIS, 0], TC.C, 1.65, '30°'));
    d.rotulos.push({ x: BIS / 2, y: -2.5, texto: 'BD ≈ 2,69' }, { x: (BIS + 7) / 2 + 0.4, y: -2.5, texto: 'DC ≈ 4,31' });
    d.ventana = { x: [-2.2, 9.2], y: [-3.4, 6.9] };
    return d;
  };
  const miraCev = (() => {
    const d = chacraBis();
    d.alt = 'La chacra partida por la bisectriz de A; después, la mediana hasta el punto medio de BC';
    d.rotulos = d.rotulos.filter(r => !/^(BD|DC) ≈/.test(r.texto));
    // Cierre (23 dic): los arcos de 30° llegan con la bisectriz; en el paso 1 tapaban la altura h y «c = 5 m».
    d.arcos.forEach(a => { if (a.desde === undefined) a.desde = 2; });
    d.segmentos.push({ de: TC.A, a: [TC.A[0], 0], color: 'o', discontinua: true, desde: 1, hasta: 1 });
    d.rotulos.push({ x: TC.A[0] - 0.3, y: 2, texto: 'h', color: 'o', ancla: 'end', desde: 1, hasta: 1 },
      { x: BIS / 2 - 0.5, y: -2.5, texto: 'BD ≈ 2,69 m', desde: 3 }, { x: (BIS + 7) / 2 + 0.7, y: -2.5, texto: 'DC ≈ 4,31 m', desde: 3 });
    d.segmentos.push({ de: TC.A, a: [3.5, 0], color: 'o', discontinua: true, desde: 5 });
    d.puntos.push({ x: 3.5, y: 0, rotulo: 'M', lado: 'n', desde: 5 });
    return d;
  })();

  const cevFig = (a, b, c, o = {}) => {
    const T = porLados(a, b, c), D = [o.bd, 0];
    const d = triFig(T, { lados: o.lados || {}, angulos: o.angulos || {}, alt: o.alt || `Triángulo con una ceviana desde A hasta D sobre BC` });
    if (o.bd !== undefined) { d.segmentos.push({ de: T.A, a: D, color: 'o' }); d.puntos.push({ x: o.bd, y: 0, rotulo: 'D', lado: o.ladoD || 'ne' }); }
    return d;
  };
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'El pie de la bisectriz', enunciado: ['En el triángulo ABC, AB = 6 cm, AC = 9 cm y BC = 10 cm. La bisectriz de A corta a BC en D. ¿Cuánto mide BD?'],
      datos: [DN.bisPie], figura: fig(cevFig(10, 9, 6, { bd: 4, lados: { a: { t: '10 cm', color: 'i' }, b: { t: '9 cm', color: 'i' }, c: { t: '6 cm', color: 'i' } }, alt: 'Triángulo de lados 6, 9 y 10 cm con la bisectriz de A' })),
      solucion: [{ texto: 'La bisectriz parte BC en la misma razón que los lados que forman A: 6 a 9, es decir, 2 a 3. BC tiene 5 partes iguales de 2 cm:', ecuacion: ['BD = 10 · ', { frac: ['6', '6 + 9'] }, ' = 4 cm'] }],
      respuesta: [dI('BD = 4 cm')] },
    { nivel: 1, titulo: 'La mediana reparte por igual', enunciado: ['Un triángulo tiene 30 m² de área. La mediana desde A lo parte en dos triángulos. ¿Cuánto mide el área de cada uno?'],
      datos: [DN.reparto, 'La mediana va de un vértice al punto medio del lado opuesto'],
      solucion: [{ texto: 'Los dos triángulos tienen la misma altura desde A, y bases iguales porque D es el punto medio. Sus áreas son iguales:', ecuacion: [S1, ' = ', S2, ' = ', { frac: ['30', '2'] }, ' = 15 m²'] }],
      respuesta: [dF('15 m² cada uno')] },
    { nivel: 1, titulo: 'Áreas en razón de las bases', enunciado: ['En un triángulo de 24 cm² de área, una ceviana desde A corta a BC en D, con BD = 2 cm y DC = 6 cm. ¿Cuánto mide el área de ABD?'],
      datos: [DN.reparto], figura: fig(cevFig(8, 7, 5, { bd: 2, lados: {}, alt: 'Triángulo con una ceviana desde A que corta BC en D, con BD de 2 cm y DC de 6 cm' })),
      solucion: [{ texto: 'Las dos partes comparten la altura desde A, así que su área va en razón de sus bases, 2 a 6. De 8 partes iguales de BC, ABD tiene 2:', ecuacion: [S1, ' = 24 · ', { frac: ['2', '8'] }, ' = 6 cm²'] }],
      respuesta: [dF('6 cm²')] },
    { nivel: 1, titulo: 'Bisectriz de un ángulo recto', enunciado: ['En un triángulo rectángulo en A, los catetos miden 6 cm y 3 cm. ¿Cuánto mide la bisectriz del ángulo recto, desde A hasta la hipotenusa?'],
      datos: [DN.bisLargo, 'cos 45° = √2/2'],
      solucion: [{ texto: 'El ángulo de 90° se parte en dos de 45°. Con b = 6 y c = 3, arriba queda 2 · 6 · 3 = 36 por cos 45°, y abajo 6 + 3 = 9:', ecuacion: [TT, ' = ', { frac: ['36 · √2/2', '9'] }, ' = 2√2 cm'] }],
      respuesta: [dO('2√2 cm')] },
    { nivel: 1, titulo: 'Una mediana con cosenos', enunciado: ['En el triángulo ABC, AB = 4 cm, BC = 6 cm y el ángulo B mide 60°. ¿Cuánto mide la mediana trazada desde A?'],
      datos: [DN.cosenos, 'cos 60° = 1/2'],
      solucion: [{ texto: 'La mediana llega al punto medio D de BC, así que BD = 3. En el triángulo ABD se conocen AB, BD y el ángulo B entre ellos:', ecuacion: [{ sup: ['AD', '2'] }, ' = 16 + 9 − 2 · 4 · 3 · ', MEDIO, ' = 13'] },
        { texto: 'La mediana mide √13 cm, unos 3,61 cm.' }],
      respuesta: [dO('√13 cm')] },
    { nivel: 2, titulo: 'Bisectriz de 120°', enunciado: ['En el triángulo ABC, AB = 3 m, AC = 6 m y el ángulo A mide 120°. ¿Cuánto mide la bisectriz de A?'],
      datos: [DN.bisLargo, 'cos 60° = 1/2'],
      solucion: [{ texto: 'La mitad de 120° es 60°, y su coseno es 1/2:', ecuacion: [TT, ' = ', { frac: ['2 · 6 · 3 · 1/2', '6 + 3'] }, ' = ', { frac: ['18', '9'] }, ' = 2 m'] },
        { texto: 'Es más corta que los dos lados: con un ángulo tan abierto, la bisectriz llega pronto al lado opuesto.' }],
      respuesta: [dO('2 m')] },
    { nivel: 2, titulo: 'Las áreas de la bisectriz', enunciado: ['En un triángulo de 20 cm² de área, AB = 8 cm y AC = 12 cm. La bisectriz de A lo parte en dos triángulos. ¿Cuánto mide el área del que tiene el lado AB?'],
      datos: [DN.bisPie, DN.reparto],
      solucion: [{ texto: 'La bisectriz parte BC en razón 8 a 12, y las áreas van en la misma razón. De 20 partes, ABD tiene 8:', ecuacion: [S1, ' = 20 · ', { frac: ['8', '20'] }, ' = 8 cm²'] }],
      respuesta: [dF('8 cm²')] },
    { nivel: 2, titulo: 'Una ceviana con ángulo obtuso', enunciado: ['En el triángulo ABC, el ángulo B mide 120°, AB = 3 m y el punto D de BC está a 5 m de B. ¿Cuánto mide AD?'],
      datos: [DN.cosenos, 'cos 120° = −1/2'],
      // Tarjeta 11 (23 dic): el arco de B es chico y «120°» va a mano, dentro del ángulo y bajo la ceviana (el rótulo
      // automático caía sobre AD); la letra D va debajo de su punto (con 'ne' flotaba sobre el lado AC).
      figura: fig((() => { const d = cevFig(6.5, Math.sqrt(70.75), 3, { bd: 5, ladoD: 's', lados: { c: { t: '3 m', color: 'i' } }, alt: 'Triángulo ABC con el ángulo B de 120 grados, AB de 3 m y un punto D sobre BC a 5 m de B; se pide AD' });
        d.arcos.push(arcoEn([0, 0], [6.5, 0], [-1.5, 2.6], 0.6, ''));
        d.rotulos.push({ x: 2.5, y: -0.8, texto: '5 m', color: 'i' }, { x: 1.6, y: 0.27, texto: '120°', color: 'h' }); return d; })()),
      solucion: [{ texto: 'En el triángulo ABD se conocen AB, BD y el ángulo B entre ellos. Como el coseno es negativo, el término se suma:', ecuacion: [{ sup: ['AD', '2'] }, ' = 9 + 25 − 2 · 3 · 5 · (−', MEDIO, ') = 49'] },
        { texto: 'AD = 7 m.' }],
      respuesta: [dO('AD = 7 m')] },
    { nivel: 2, titulo: 'El pie, desde las áreas', enunciado: ['Una ceviana desde A parte un triángulo en dos de 12 m² y 20 m². El lado BC mide 16 m. ¿A qué distancia de B está el pie D, si ABD es el de 12 m²?'],
      datos: [DN.reparto],
      solucion: [{ texto: 'Las bases van en la razón de las áreas, 12 a 20. El área total es 32:', ecuacion: ['BD = 16 · ', { frac: ['12', '32'] }, ' = 6 m'] }],
      respuesta: [dI('BD = 6 m')] },
    { nivel: 2, titulo: 'Una mediana con su fórmula', enunciado: ['Un triángulo tiene lados a = 8, b = 5 y c = 7. ¿Cuánto mide la mediana trazada al lado a?'],
      datos: ['La mediana al lado a cumple 4t² = 2b² + 2c² − a²'],
      solucion: [{ texto: 'Se reemplaza:', ecuacion: ['4', { sup: [TT, '2'] }, ' = 50 + 98 − 64 = 84', SEP, { sup: [TT, '2'] }, ' = 21'] },
        { texto: 'La mediana mide √21, unos 4,58. La fórmula sale de aplicar la ley de cosenos en los dos triángulos que forma la mediana.' }],
      respuesta: [dO('√21')] },
    { nivel: 3, titulo: 'Bisectriz de un ángulo de 120°', enunciado: ['En el triángulo ABC, AB = 6, AC = 10 y A = 120°. ¿Cuánto mide la bisectriz trazada desde A?'],
      alternativas: ['15√3/4', '7,5', '15/4', '15/8', '8'], datos: [DN.bisLargo, 'cos 60° = 1/2; sen 60° = √3/2'],
      solucion: [{ texto: 'La mitad de 120° es 60°:', ecuacion: [TT, ' = ', { frac: ['2 · 10 · 6 · 1/2', '10 + 6'] }, ' = ', { frac: ['60', '16'] }, ' = ', { frac: ['15', '4'] }] },
        { texto: '7,5 deja fuera el coseno; 15√3/4 usa el seno de 60°; 15/8 olvida el 2; 8 es el promedio de los lados.' }],
      respuesta: [dO('15/4')] },
    { nivel: 3, titulo: 'Un lado desde la bisectriz', enunciado: ['La bisectriz de A corta a BC en D, con BD = 3 y DC = 5. Si AB = 6, ¿cuánto mide AC?'],
      alternativas: ['3,6', '10', '8', '5', '12'], datos: [DN.bisPie],
      solucion: [{ texto: 'La razón de los lados es la de los trozos:', ecuacion: [{ frac: ['6', 'AC'] }, ' = ', { frac: ['3', '5'] }, SEP, 'AC = 10'] },
        { texto: '3,6 pone la razón al revés; 8 es BC; 5 es DC; 12 duplica AB.' }],
      respuesta: [dI('AC = 10')] },
    { nivel: 3, titulo: 'Dos partes que se diferencian', enunciado: ['En el triángulo ABC, el punto D de BC cumple BD = 2 · DC. La ceviana AD lo parte en dos triángulos, y el área de ABD supera en 15 cm² a la de ADC. ¿Cuánto mide el área de ABC?'],
      alternativas: ['45 cm²', '30 cm²', '15 cm²', '22,5 cm²', '7,5 cm²'], datos: [DN.reparto],
      solucion: [{ texto: 'Las áreas van como las bases: ABD tiene el doble que ADC. Si ADC mide S₂, ABD mide 2S₂, y la diferencia es S₂:', ecuacion: [S2, ' = 15 cm²', SEP, S1, ' = 2 · 15 = 30 cm²'] },
        { texto: 'El área de ABC es la suma de las dos partes, 45 cm². 30 cm² es solo ABD; 15 cm² es solo ADC; 22,5 cm² es la mitad de 45, como si D fuera el punto medio; 7,5 cm² reparte la diferencia en dos.' }],
      respuesta: [dF('45 cm²')] },
    { nivel: 3, titulo: 'La mediana del 7, 8, 13', enunciado: ['En el triángulo ABC, AB = 7 cm, BC = 8 cm y AC = 13 cm. ¿Cuánto mide la mediana AM?'],
      alternativas: ['√37 cm', '√65 cm', '√79 cm', '√93 cm', '4 cm'], datos: [DN.cosenos, 'cos 60° = 1/2; cos 120° = −1/2', 'La mediana AM va de A al punto medio M de BC'],
      solucion: [{ texto: 'Primero el ángulo B, que está entre AB y BC, con la ley de cosenos:', ecuacion: ['169 = 49 + 64 − 2 · 7 · 8 · cos ', AN.B, SEP, '112 cos ', AN.B, ' = 113 − 169 = −56'] },
        { texto: 'Entonces cos B = −56/112 = −1/2 y B = 120°. M es el punto medio de BC, así que BM = 4. En el triángulo ABM:', ecuacion: [{ sup: ['AM', '2'] }, ' = 49 + 16 − 2 · 7 · 4 · (−', MEDIO, ')', SEP, { sup: ['AM', '2'] }, ' = 65 + 28 = 93'] },
        { texto: 'AM = √93 cm. √37 cm resta el término en vez de sumarlo; √65 cm usa Pitágoras sin el ángulo; √79 cm olvida el 2; 4 cm es BM, no la mediana.' }],
      respuesta: [dO('AM = √93 cm')] },
    { nivel: 3, titulo: 'Un cateto desde la bisectriz', enunciado: ['En un triángulo rectángulo en A, el cateto AC mide 12 y la bisectriz del ángulo recto mide 4√2. ¿Cuánto mide el cateto AB?'],
      alternativas: ['24', '4√2', '12', '4', '6'], datos: [DN.bisLargo, 'cos 45° = √2/2'],
      solucion: [{ texto: 'La mitad de 90° es 45°. Con b = 12 y c = AB, la fórmula queda con una sola incógnita:', ecuacion: ['4√2 = ', { frac: ['2 · 12 · c · √2/2', '12 + c'] }, SEP, '4(12 + c) = 12c', SEP, 'c = 6'] },
        { texto: 'AB = 6. 24 olvida el 2 de la fórmula; 4√2 es la bisectriz, no el cateto; 12 supone los catetos iguales; 4 toma 12c/(12 + c) = 4 como si fuera c.' }],
      respuesta: [dI('AB = 6')] },
  ];

  // «Así se resuelve» de la idea 4: el largo de una bisectriz.
  const RES4 = [[6, 3, 60], [12, 6, 120], [10, 15, 60], [6, 12, 90], [5, 20, 120], [4, 12, 60]];
  function resuelve4(bv, cv, Ad) {
    const h = Ad / 2, cm = cosEx(h), t = exM(EX(2 * bv * cv, bv + cv), cm), sm = senEx(h);
    const chk = 0.5 * (bv + cv) * exV(t) * exV(sm), S = 0.5 * bv * cv * sen(Ad);
    return {
      enunciado: [`En el triángulo ABC, AC = ${bv} m, AB = ${cv} m y el ángulo A mide ${Ad}°. ¿Cuánto mide la bisectriz de A?`],
      datos: [DN.bisLargo, DN.not, DN.n345, DN.cosn],
      pasos: [
        { tipo: 'pide', texto: 'Piden el largo de la bisectriz de A: el segmento que parte A en dos ángulos iguales y llega al lado BC.' },
        { tipo: 'datos', texto: `Los lados que forman A son b = ${bv} y c = ${cv}. La mitad de ${Ad}° es ${h}°.`, ecuacion: [LA.b, ` = ${bv}`, SEP, LA.c, ` = ${cv}`, SEP, `cos ${h}° = ${exT(cm)}`] },
        { tipo: 'regla', texto: 'La bisectriz parte el triángulo en dos; sus dos áreas suman la del triángulo. De ahí sale la fórmula del largo:', ecuacion: [TT, ' = ', { frac: [['2', LA.b, LA.c, ' cos ', mitad(AN.A)], [LA.b, ' + ', LA.c]] }] },
        { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [TT, ' = ', { frac: [`2 · ${bv} · ${cv} · ${exT(cm)}`, `${bv + cv}`] }, ` = ${exT(t)} m`] },
        { tipo: 'sentido', texto: `Se comprueba con áreas: las dos partes suman la mitad de ${bv + cv} por ${exT(t)} por sen ${h}°, unos ${fx(chk)} m², igual que la mitad de ${bv} por ${cv} por sen ${Ad}°, ${fx(S)} m².` },
      ],
      respuesta: [dO(`${exT(t)} m`)],
    };
  }

  // ---------- «Ahora tú» de la idea 4 ----------
  // <<CASO4
  // A (nivel 1): el pie de la bisectriz. Errores: BIS-MEDIO (la mitad), BIS-INV (DC en lugar de BD), BIS-SUMA (c/b · a).
  function casoPie4(rr) {
    const bv = rr.ent(3, 12), cv = rr.ent(3, 12), av = rr.ent(Math.abs(bv - cv) + 1, bv + cv - 1);
    if (bv === cv || (av * cv) % (bv + cv) !== 0) return null;
    const bd = av * cv / (bv + cv), op = v => `${fx(v)} cm`;
    return {
      pregunta: ['En el triángulo ABC, AB = ', LA.c, ` = ${cv} cm, AC = `, LA.b, ` = ${bv} cm y BC = `, LA.a, ` = ${av} cm. La bisectriz de A corta a BC en D. ¿Cuánto mide BD?`],
      datos: [DN.bisPie],
      _p: { tipo: 'ce-pie', a: av, b: bv, c: cv },
      opciones: opcionesAT(op(bd), bd, [
        ['medio', op(av / 2), 'BIS-MEDIO', `${fx(av / 2)} es la mitad de BC: ahí cae la mediana. La bisectriz parte BC en razón ${cv} a ${bv}, no en dos mitades.`, av / 2],
        ['inv', op(av - bd), 'BIS-INV', `${fx(av - bd)} es DC, el trozo junto a AC. BD es el trozo junto a AB: ${av} por ${cv}/${bv + cv}.`, av - bd],
        ['razon', op(av * cv / bv), 'BIS-RAZON', `Multiplicaste ${av} por ${cv}/${bv} y salió ${fx(av * cv / bv)}. La razón ${cv} : ${bv} reparte BC en ${bv + cv} partes: va ${cv}/${bv + cv}.`, av * cv / bv],
      ]),
      solucion: { texto: `BD/DC = ${cv}/${bv}: BC se reparte en ${bv + cv} partes y BD tiene ${cv}.`, ecuacion: ['BD = ', `${av} · `, { frac: [`${cv}`, `${bv + cv}`] }, ' = ', dI(op(bd))] },
    };
  }
  // B (nivel 2): el largo de la bisectriz con A = 60° o 120°. Errores: BIS-SIN-COS, BIS-SEN, BIS-SIN-2.
  function casoBis4(rr) {
    const Ad = rr.uno([60, 120]), bv = rr.ent(2, 12), cv = rr.ent(2, 12);
    if (bv === cv) return null;
    const h = Ad / 2, base = EX(2 * bv * cv, bv + cv), t = exM(base, cosEx(h)), un = ' cm';
    return {
      pregunta: ['En el triángulo ABC, ', LA.b, ` = ${bv} cm, `, LA.c, ` = ${cv} cm y `, AN.A, ` = ${Ad}°. ¿Cuánto mide la bisectriz `, TT, ' de A?'],
      datos: [DN.bisLargo, 'cos 30° = √3/2; cos 60° = 1/2; sen 30° = 1/2; sen 60° = √3/2'],
      _p: { tipo: 'ce-bis', b: bv, c: cv, A: Ad },
      opciones: opcionesAT(exT(t) + un, exV(t), [
        ['sincos', exT(base) + un, 'BIS-SIN-COS', `${exT(base)} es 2bc/(b + c), sin el coseno. La bisectriz es más corta: falta multiplicar por cos ${h}° = ${exT(cosEx(h))}.`, exV(base)],
        ['sen', exT(exM(base, senEx(h))) + un, 'BIS-SEN', `Usaste sen ${h}° = ${exT(senEx(h))} y salió ${exT(exM(base, senEx(h)))}. La fórmula lleva el coseno de la mitad de A.`, exV(exM(base, senEx(h)))],
        ['sin2', exT(exM(t, EX(1, 2))) + un, 'BIS-SIN-2', `Faltó el 2 del numerador: ${exT(exM(t, EX(1, 2)))} es la mitad del largo.`, exV(t) / 2],
      ]),
      solucion: { texto: `La mitad de ${Ad}° es ${h}°, y cos ${h}° = ${exT(cosEx(h))}.`, ecuacion: [TT, ' = ', { frac: [`2 · ${bv} · ${cv} · ${exT(cosEx(h))}`, `${bv + cv}`] }, ' = ', dO(exT(t) + un)] },
    };
  }
  // C (nivel 3): una ceviana con la ley de cosenos, con B = 60°. Errores: CEV-SIGNO, T-PIT, CEV-SIN-2, CEV-SIN-COS.
  function casoCos4(rr) {
    const cv = rr.ent(2, 10), m = rr.ent(2, 10);
    if (cv === m) return null;
    const N = cv * cv + m * m - cv * m, ok = EX(1, 1, N), un = ' m';
    const mas = EX(1, 1, cv * cv + m * m + cv * m), pit = EX(1, 1, cv * cv + m * m), sin2 = EX(1, 2, 4 * (cv * cv + m * m) - 2 * cv * m);
    return {
      pregunta: ['En el triángulo ABC, AB = ', `${cv} m y el ángulo `, AN.B, ` mide 60°. El punto D está sobre BC, a ${m} m de B. ¿Cuánto mide la ceviana AD?`],
      datos: [DN.cosenos, 'cos 60° = 1/2'],
      _p: { tipo: 'ce-cos', c: cv, m, B: 60 },
      opciones: opcionesAT(exT(ok) + un, exV(ok), tresDe(rr, [
        ['signo', exT(mas) + un, 'CEV-SIGNO', `Sumaste el término 2 · ${cv} · ${m} · cos 60° = ${cv * m} en lugar de restarlo: √${cv * cv + m * m + cv * m} = ${exT(mas)}.`, exV(mas)],
        ['pit', exT(pit) + un, 'T-PIT', `Usaste Pitágoras: √(${cv}² + ${m}²) = ${exT(pit)}. El ángulo B mide 60°, no 90°: falta restar 2 · ${cv} · ${m} · cos 60°.`, exV(pit)],
        ['sin2', exT(sin2) + un, 'CEV-SIN-2', `Restaste ${cv} · ${m} · cos 60° sin el 2: √(${cv * cv + m * m} − ${fx(cv * m / 2)}) = ${exT(sin2)}.`, exV(sin2)],
        ['sincos', `${Math.abs(cv - m)}` + un, 'CEV-SIN-COS', `Restaste 2 · ${cv} · ${m} sin multiplicar por cos 60° = 1/2: √(${cv * cv + m * m} − ${2 * cv * m}) = ${Math.abs(cv - m)}.`, Math.abs(cv - m)],
      ])),
      solucion: { texto: `En el triángulo ABD se conocen AB = ${cv}, BD = ${m} y el ángulo B = 60° entre ellos.`, ecuacion: [{ sup: ['AD', '2'] }, ` = ${cv * cv} + ${m * m} − 2 · ${cv} · ${m} · `, MEDIO, ` = ${N}`, SEP, 'AD = ', dO(exT(ok) + un)] },
    };
  }
  // CASO4>>

  const cevianas = {
    id: 'cevianas',
    titulo: 'Cevianas: partir el triángulo',
    pregunta: '¿Cómo reparte el área un segmento que sale de un vértice?',
    temas: ['Longitud de cevianas, bisectrices y medianas'],
    pieza: 'trig-area',
    aprendizaje: 'Una ceviana reparte el área como reparte la base; la bisectriz parte la base como sus lados, y su largo sale de sumar áreas.',
    actividad: 'Mover el cerco que parte una chacra y comparar sus dos parcelas.',
    lee: {
      tarjetas: [
        { titulo: 'Una chacra partida', texto: 'Dos hermanos parten una chacra triangular con un cerco recto que sale de la esquina A y llega al lado BC. Ese segmento se llama ceviana. El punto D donde cae es su pie, y su largo se escribe t.',
          pieza: 'trig-area', dibujo: { datos: chacraFig(2, { mas: { rotulos: [{ x: 1.75, y: 2.7, texto: 't', color: 'o', ancla: 'start' }] } }), estado: {} } },
        { titulo: 'Dos cevianas con nombre', texto: 'Si D es el punto medio de BC, la ceviana es la mediana. Si el cerco parte el ángulo A en dos ángulos iguales, es la bisectriz de A. Cada parcela es un triángulo: S₁ el de B y S₂ el de C.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el pie D a lo largo de BC y compara dos cosas: cuánto mide BD y cuánta área tiene cada parcela.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La chacra tiene lados AB = 5 m, AC = 8 m y BC = 7 m. Mueve el pie D del cerco sobre BC.',
      mision: {
        texto: 'Parte la chacra en dos parcelas de igual área.',
        logrado: val => Math.abs(val.d - 3.5) < 1e-9,
        bien: 'Listo: con D en el punto medio, las parcelas son iguales.',
      },
      voz: '¿Qué tienen en común las dos parcelas?',
      leyenda: [
        { s: LA.b, t: 'el lado AC' }, { s: LA.c, t: 'el lado AB' }, { s: 'D', t: 'el pie del cerco, sobre BC' },
        { s: S1, t: 'la parcela junto a B' }, { s: S2, t: 'la parcela junto a C' },
      ],
      controles: [{ id: 'd', etiqueta: 'distancia BD', color: 'c-o', min: 0.5, max: 6.5, paso: 0.5, inicio: 2, unidad: ' m', decimales: 1 }],
      dibujo: val => ({ datos: chacraFig(val.d), estado: {} }),
      lectura: lectura4,
      minimo: 3,
      arrastres: [{ id: 'pie-d', etiqueta: 'pie D del cerco', color: 'c-o',
        donde: val => TA.enPx(chacraFig(val.d), val.d, 0),
        mover: pt => ({ d: Math.min(6.5, Math.max(0.5, TA.delPx(chacraFig(2), pt).x)) }) }],
    },
    predice: {
      pregunta: 'Ahora el cerco sigue la bisectriz de A: parte el ángulo de 60° en dos de 30°. ¿Dónde cae el pie D sobre BC?',
      datos: ['AB = 5 m, AC = 8 m y BC = 7 m; el ángulo A mide 60°.', 'La bisectriz parte el ángulo en dos ángulos iguales.'],
      voz: 'Compara los lados AB y AC.',
      opciones: [
        { id: 'c', texto: 'Más cerca de B', correcta: true },
        { id: 'medio', texto: 'En el punto medio de BC', error: 'BIS-MEDIO', siFuera: 'Los dos ángulos en A son iguales, pero los lados no: AB mide 5 y AC, 8. La parcela del lado más largo se lleva más base.' },
        { id: 'c-mas', texto: 'Más cerca de C', error: 'BIS-LADO', siFuera: 'Es cierto que D no queda en el medio: AB y AC son distintos. Pero es al revés: el lado corto, AB, se lleva el trozo corto de BC, y D queda del lado de B.' },
        { id: 'altura', texto: 'Justo debajo de A, donde cae la altura', error: 'BIS-ALTURA', siFuera: 'La altura llega a BC en ángulo recto; la bisectriz parte el ángulo A. Solo coinciden si AB y AC son iguales.' },
      ],
      dibujo: { datos: chacraPredice, estado: {} },
      revelar: { datos: chacraBis(), estado: {} },
      coincide: 'Coincide: D cae a unos 2,69 m de B y 4,31 m de C, en la razón 5 a 8 de los lados.',
      noCoincide: 'Mira el pie D: queda a unos 2,69 m de B y 4,31 m de C. El lado corto se lleva el trozo corto.',
    },
    mira: {
      haz: ['Usa el cerco como lado', 'Divide las dos áreas', 'Halla el largo del cerco', 'Prueba con la mediana'],
      datos: miraCev,
      voz: 'Las dos parcelas comparten la altura.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Las dos parcelas tienen la misma altura h desde A hasta la recta BC. Por eso sus áreas van en la razón de sus bases:', ecuacion: [{ frac: [S1, S2] }, ' = ', { frac: ['BD', 'DC'] }] },
        { estado: { corte: 2 }, texto: 'Ahora con el cerco como lado común. Cada parcela tiene dos lados y el ángulo de 30° entre ellos:', ecuacion: [S1, ' = ', MEDIO, ' · 5 · ', TT, ' · sen 30°', SEP, S2, ' = ', MEDIO, ' · 8 · ', TT, ' · sen 30°'] },
        { estado: { corte: 3 }, texto: 'Al dividir, todo se cancela menos 5 y 8. Entonces BD/DC = 5/8: BC se reparte en 13 partes y BD tiene 5:', ecuacion: ['BD = 7 · ', { frac: ['5', '13'] }, ' = ', { frac: ['35', '13'] }, ' ≈ 2,69 m'] },
        { estado: { corte: 4 }, texto: 'Las dos parcelas juntas son la chacra, que tiene dos lados y 60° entre ellos. Con sen 30° = 1/2 se despeja el largo del cerco:', ecuacion: [{ frac: [['5', TT], '4'] }, ' + ', { frac: [['8', TT], '4'] }, ' = ', MEDIO, ' · 5 · 8 · sen 60°', SEP, TT, ' = ', { frac: ['40√3', '13'] }, ' ≈ 5,33 m'] },
        { estado: { corte: 5 }, texto: 'Cualquier otra ceviana sale con la ley de cosenos. La mediana AM llega a 3,5 m de B, y cos B = 1/7, así que 2 · 5 · 3,5 · cos B = 5:', ecuacion: [{ sup: ['AM', '2'] }, ' = 25 + 12,25 − 5 = 32,25', SEP, 'AM ≈ 5,68 m'] },
      ],
    },
    regla: {
      texto: 'Una ceviana desde A reparte el área igual que reparte la base BC. La mediana llega al punto medio M y deja dos áreas iguales. La bisectriz de A parte BC en la razón de los lados que forman A, c a b. Su largo t sale de escribir el área del triángulo como la suma de sus dos partes.',
      ecuacion: [{ frac: [S1, S2] }, ' = ', { frac: ['BD', 'DC'] }, SEP, { frac: ['BD', 'DC'] }, ' = ', { frac: [LA.c, LA.b] }, SEP, TT, ' = ', { frac: [['2', LA.b, LA.c, ' cos ', mitad(AN.A)], [LA.b, ' + ', LA.c]] }],
      condicion: 'D está sobre el lado BC. La razón c : b y la fórmula del largo valen para la bisectriz de A, la que parte el ángulo por dentro.',
      voz: '¿Qué lado queda junto a cada trozo?',
    },
    resuelve: { generar: sem => resuelve4(...ciclo(RES4, sem)) },
    ahoraTu: {
      voz: 'El lado corto se lleva el trozo corto.',
      generar(sem) { return sinRepetir(ciclo([casoPie4, casoBis4, casoCos4], sem), sem, cevianas); },
    },
  };

  // ======================= Idea 5: cuadrilátero con dos diagonales =======================
  // Objeto: una cometa de dos varillas, d₁ = KM = 60 cm y d₂ = LN = 40 cm, amarradas en E. E parte d₁ en 25 y 35 cm, y
  // d₂ en 25 y 15 cm. Cambia: el ángulo θ entre las varillas. · Permanece: las varillas y el amarre. · Progresa: el
  // área de papel. · Se reserva: mover el amarre E (la predicción).
  const VK = { x: [-29, 39], y: [-18, 29] };
  function cuadFig(d1v, d2v, th, o = {}) {
    const e1 = o.e1 === undefined ? d1v * 5 / 12 : o.e1, e2 = o.e2 === undefined ? d2v * 5 / 8 : o.e2, Ex = o.E || [0, 0];
    const u = [cos(th), sen(th)];
    const K = [Ex[0] - e1, Ex[1]], M = [Ex[0] + d1v - e1, Ex[1]], L = [Ex[0] + e2 * u[0], Ex[1] + e2 * u[1]], N = [Ex[0] - (d2v - e2) * u[0], Ex[1] - (d2v - e2) * u[1]];
    const G = [(K[0] + L[0] + M[0] + N[0]) / 4, (K[1] + L[1] + M[1] + N[1]) / 4];
    const k = Math.max(d1v, d2v) * 0.06;
    const segs = [{ de: K, a: L, grosor: 'contorno' }, { de: L, a: M, grosor: 'contorno' }, { de: M, a: N, grosor: 'contorno' }, { de: N, a: K, grosor: 'contorno' },
      { de: K, a: M, color: 'i' }, { de: L, a: N, color: 'i' }];
    const rot = [];
    // Rótulos de las diagonales (cierre, 23 dic): cada uno junto a su varilla, en el primer sitio donde su caja de texto
    // no toca ningún lado, ninguna varilla, el arco del cruce ni el otro rótulo (antes «12 m» quedaba sobre la otra
    // diagonal y «10 m» cruzado por un lado). La caja se mide en px con la escala de trig-plano (320 de ancho).
    const v0 = o.ventana || caja([K, L, M, N], 0.2), ven = { x: v0.x.slice(), y: v0.y.slice() };
    const kp = Math.min(276 / (ven.x[1] - ven.x[0]), 270 / (ven.y[1] - ven.y[0]));
    const lados = [[K, L], [L, M], [M, N], [N, K], [K, M], [L, N]];
    const rArco = 0.16 * Math.min(d1v, d2v) + 18 / kp;
    const cajas = [];
    { // el rótulo del ángulo, en la bisectriz del arco (como lo pone trig-plano), es un obstáculo más
      const ra = 0.16 * Math.min(d1v, d2v), a = th / 2 * RADG, w = 4 * 9.8 / kp;
      for (const q of [ra + 8 / kp, ra + 16 / kp, ra + 24 / kp]) { const x = Ex[0] + q * Math.cos(a), y = Ex[1] + q * Math.sin(a); cajas.push([x - w / 2 - 4 / kp, y - 10 / kp, x + w / 2 + 4 / kp, y + 10 / kp]); }
    }
    const cajaDe = (x, y, t, ancla) => { const w = String(t).length * 9.8 / kp, x0 = ancla === 'start' ? x : ancla === 'end' ? x - w : x - w / 2; return [x0 - 3 / kp, y - 5 / kp, x0 + w + 3 / kp, y + 15 / kp]; };
    const corta = (b, P, Q) => { // ¿el segmento PQ toca la caja b? (muestreo fino)
      for (let i = 0; i <= 60; i++) { const x = P[0] + (Q[0] - P[0]) * i / 60, y = P[1] + (Q[1] - P[1]) * i / 60; if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return true; }
      return false;
    };
    // Dentro del papel: una medida afuera, junto a un lado, se lee como la medida de ese lado.
    const poli = [K, L, M, N];
    const adentro = (x, y) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) if ((poli[i][1] > y) !== (poli[j][1] > y) && x < (poli[j][0] - poli[i][0]) * (y - poli[i][1]) / (poli[j][1] - poli[i][1]) + poli[i][0]) c = !c; return c; };
    const libre = b => adentro(b[0], b[1]) && adentro(b[2], b[1]) && adentro(b[0], b[3]) && adentro(b[2], b[3]) && !lados.some(([P, Q]) => corta(b, P, Q)) && !cajas.some(c => b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3])
      && Math.hypot(Math.max(b[0] - Ex[0], 0, Ex[0] - b[2]), Math.max(b[1] - Ex[1], 0, Ex[1] - b[3])) > rArco
      && [K, L, M, N].every(V => Math.hypot(Math.max(b[0] - V[0], 0, V[0] - b[2]), Math.max(b[1] - V[1], 0, V[1] - b[3])) > 14 / kp)
      && b[0] >= ven.x[0] && b[2] <= ven.x[1] && b[1] >= ven.y[0] && b[3] <= ven.y[1];
    const poner = (P, Q, texto) => {
      const dx = Q[0] - P[0], dy = Q[1] - P[1], Lg = Math.hypot(dx, dy), nx = -dy / Lg, ny = dx / Lg;
      for (const f of [0.25, 0.75, 0.18, 0.82, 0.32, 0.68, 0.12, 0.88, 0.4, 0.6]) for (const sg of [1, -1]) for (const dpx of [9, 14, 20, 28]) {
        const x = P[0] + dx * f + sg * nx * dpx / kp, y = P[1] + dy * f + sg * ny * dpx / kp - (sg * ny < -0.3 ? 12 / kp : 0);
        const ancla = sg * nx > 0.35 ? 'start' : sg * nx < -0.35 ? 'end' : 'middle', b = cajaDe(x, y, texto, ancla);
        if (libre(b)) { cajas.push(b); return { x, y, texto, color: 'i', ancla }; }
      }
      return null;
    };
    // Si adentro no cabe (un rombo chico), la medida va arriba, con el nombre de la diagonal: «KM = 8 cm».
    const arriba = [];
    // La cometa (o.leyenda) las lleva siempre arriba, para que el lienzo no cambie de alto entre un estado y otro.
    if (o.t1 !== null) { const t = o.t1 || `d₁ = ${fx(d1v)}`, r = o.leyenda ? null : poner(K, M, t); if (r) rot.push(r); else arriba.push(o.leyenda || /=/.test(t) ? `${t} = KM` : `KM = ${t}`); }
    if (o.t2 !== null) { const t = o.t2 || `d₂ = ${fx(d2v)}`, r = o.leyenda ? null : poner(N, L, t); if (r) rot.push(r); else arriba.push(o.leyenda || /=/.test(t) ? `${t} = LN` : `LN = ${t}`); }
    const tope = ven.y[1] + arriba.length * 22 / kp;
    arriba.forEach((t, i) => rot.push({ x: ven.x[0] + 2 / kp, y: tope - 6 / kp - i * 22 / kp, texto: t, color: 'i', ancla: 'start' }));
    ven.y[1] = tope;
    if (o.letras !== false) rot.push(rotVert(K, G, 'K', 1.2 * k), rotVert(L, G, 'L', 1.2 * k), rotVert(M, G, 'M', 1.2 * k), rotVert(N, G, 'N', 1.2 * k));
    return {
      ejes: false, ventana: ven, objeto: o.objeto === false ? undefined : (o.objeto || undefined),
      segmentos: segs.concat(o.segmentos || []), circulos: [], puntos: [{ x: Ex[0], y: Ex[1], rotulo: 'E', lado: th > 90 ? 'so' : 'se' }].concat(o.puntos || []),
      arcos: [arcoEn(Ex, M, L, 0.16 * Math.min(d1v, d2v), o.ang === undefined ? `${fx(th)}°` : o.ang)].concat(o.arcos || []),
      rotulos: rot.concat(o.rotulos || []), alt: o.alt || `Cuadrilátero KLMN con diagonales de ${fx(d1v)} y ${fx(d2v)} que se cruzan en E formando ${fx(th)} grados`,
      _v: { K, L, M, N },
    };
  }
  function cometaFig(th, o = {}) {
    const d = cuadFig(60, 40, th, Object.assign({ t1: 'd₁', t2: 'd₂', ventana: VK, leyenda: true }, o));
    d.objeto = { tipo: 'cometa', vertices: [d._v.K, d._v.L, d._v.M, d._v.N], varillas: [[d._v.K, d._v.M], [d._v.L, d._v.N]] };
    d.alt = o.alt || `Cometa de varillas de 60 y 40 cm que se cruzan formando ${fx(th)} grados`;
    delete d._v;
    return d;
  }
  const areaK = th => 1200 * sen(th);
  function lectura5(v) { return [AN.th, ` = ${v.t}°`, SEP, SS, ` ${igu(areaK(v.t), 1)} ${fx(areaK(v.t), 1)} cm²`]; }
  const sinV = d => { delete d._v; return d; };
  // Predicción: la misma cometa a 60°, con el amarre corrido 15 cm hacia M (E', punteado).
  function cometaCorrida(conArea) {
    const d = cometaFig(60, { alt: conArea ? 'La cometa con el amarre en E y la otra con el amarre corrido a E: las dos encierran unos 1039 centímetros cuadrados' : 'La cometa con su amarre en E y, punteada, la misma cometa con el amarre corrido 15 cm hacia M' });
    const E2 = [15, 0], u = [cos(60), sen(60)], L2 = [E2[0] + 25 * u[0], E2[1] + 25 * u[1]], N2 = [E2[0] - 15 * u[0], E2[1] - 15 * u[1]], K = [-25, 0], M = [35, 0];
    d.segmentos.push({ de: K, a: L2, discontinua: true }, { de: L2, a: M, discontinua: true }, { de: M, a: N2, discontinua: true }, { de: N2, a: K, discontinua: true }, { de: L2, a: N2, color: 'i', discontinua: true });
    d.puntos.push({ x: 15, y: 0, rotulo: "E'", lado: 'se' });
    if (conArea) d.rotulos.push({ x: -27, y: 25, texto: 'S ≈ 1039,2 cm²', color: 'f', ancla: 'start' });
    return d;
  }
  // «Mira»: los cuatro triángulos alrededor de E, con los trozos de cada varilla.
  const miraCuad = (() => {
    const d = cometaFig(60, { alt: 'La cometa a 60 grados partida en cuatro triángulos por sus varillas, con los trozos 25 y 35 de una y 25 y 15 de la otra' });
    const u = [cos(60), sen(60)];
    d.rotulos = d.rotulos.filter(r => !/^d/.test(r.texto));
    d.rotulos.push({ x: -12.5, y: -3.4, texto: '25', color: 'i', desde: 1 }, { x: 17.5, y: -3.4, texto: '35', color: 'i', desde: 1 },
      { x: 12.5 * u[0] + 2.2, y: 12.5 * u[1], texto: '25', color: 'i', ancla: 'start', desde: 1 }, { x: -7.5 * u[0] - 2, y: -7.5 * u[1], texto: '15', color: 'i', ancla: 'end', desde: 1 },
      { x: -27, y: 25, texto: 'S ≈ 1039,2 cm²', color: 'f', ancla: 'start', desde: 5 });
    d.arcos.push(arcoEn([0, 0], [0, 25], [-25, 0], 3.2, '120°', { desde: 2 }));
    return d;
  })();

  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Un rombo', enunciado: ['Las diagonales de un rombo miden 8 cm y 6 cm, y se cortan en ángulo recto. ¿Cuánto mide su área?'],
      datos: [DN.cuad, 'sen 90° = 1'], figura: fig(sinV(cuadFig(8, 6, 90, { e1: 4, e2: 3, t1: '8 cm', t2: '6 cm', alt: 'Rombo de diagonales 8 y 6 cm que se cortan en ángulo recto' }))),
      solucion: [{ texto: 'Las diagonales forman 90°, y sen 90° = 1:', ecuacion: [SS, ' = ', MEDIO, ' · 8 · 6 · 1 = 24 cm²'] }],
      respuesta: [dF('24 cm²')] },
    { nivel: 1, titulo: 'Diagonales a 30°', enunciado: ['Las diagonales de un cuadrilátero miden 10 m y 12 m, y forman un ángulo de 30°. ¿Cuánto mide su área?'],
      datos: [DN.cuad, 'sen 30° = 1/2'], figura: fig(sinV(cuadFig(12, 10, 30, { t1: '12 m', t2: '10 m' }))),
      solucion: [{ texto: 'Se reemplaza en la fórmula:', ecuacion: [SS, ' = ', MEDIO, ' · 10 · 12 · ', MEDIO, ' = 30 m²'] }],
      respuesta: [dF('30 m²')] },
    { nivel: 1, titulo: 'Diagonales a 53°', enunciado: ['Un terreno de cuatro lados tiene diagonales de 20 m y 15 m que forman 53°. ¿Cuánto mide su área?'],
      datos: [DN.cuad, 'sen 53° = 4/5', DN.n345], figura: fig(sinV(cuadFig(20, 15, 53, { t1: '20 m', t2: '15 m' }))),
      solucion: [{ texto: 'Se reemplaza:', ecuacion: [SS, ' = ', MEDIO, ' · 20 · 15 · ', { frac: ['4', '5'] }, ' = 120 m²'] }],
      respuesta: [dF('120 m²')] },
    { nivel: 1, titulo: 'Un ángulo obtuso', enunciado: ['Las diagonales de un cuadrilátero miden 14 cm y 10 cm, y forman un ángulo de 150°. ¿Cuánto mide su área?'],
      datos: [DN.cuad, DN.sup, 'sen 30° = 1/2'], figura: fig(sinV(cuadFig(14, 10, 150, { t1: '14 cm', t2: '10 cm' }))),
      solucion: [{ texto: 'Las diagonales forman 150° de un lado y 30° del otro; los dos tienen el mismo seno:', ecuacion: [SS, ' = ', MEDIO, ' · 14 · 10 · ', MEDIO, ' = 35 cm²'] }],
      respuesta: [dF('35 cm²')] },
    { nivel: 1, titulo: 'Un cuadrado por su diagonal', enunciado: ['La diagonal de un cuadrado mide 10 cm. ¿Cuánto mide su área?'],
      datos: [DN.cuad, 'Las diagonales de un cuadrado son iguales y se cortan en ángulo recto'],
      solucion: [{ texto: 'Las dos diagonales miden 10 y forman 90°:', ecuacion: [SS, ' = ', MEDIO, ' · 10 · 10 · 1 = 50 cm²'] }, { texto: 'El lado mide √50 = 5√2, y su cuadrado da lo mismo: 50.' }],
      respuesta: [dF('50 cm²')] },
    { nivel: 2, titulo: 'Despejar una diagonal', enunciado: ['Un cuadrilátero tiene 48 m² de área. Sus diagonales forman 30° y una mide 12 m. ¿Cuánto mide la otra?'],
      datos: [DN.cuad, 'sen 30° = 1/2'],
      solucion: [{ texto: 'Se escribe la fórmula con la diagonal que falta:', ecuacion: ['48 = ', MEDIO, ' · 12 · ', D2, ' · ', MEDIO, ' = 3', D2] }, { texto: 'Se despeja:', ecuacion: [D2, ' = 16 m'] }],
      respuesta: [dI('16 m')] },
    { nivel: 2, titulo: 'El ángulo entre diagonales', enunciado: ['Las diagonales de un cuadrilátero miden 10 cm y 8 cm, y su área es 20 cm². ¿Qué ángulo forman?'],
      datos: [DN.cuad, DN.sup, 'sen 30° = 1/2'],
      solucion: [{ texto: 'Se despeja el seno:', ecuacion: ['20 = ', MEDIO, ' · 10 · 8 · sen ', AN.th, SEP, 'sen ', AN.th, ' = ', { frac: ['20', '40'] }, ' = ', MEDIO] },
        { texto: 'Las diagonales forman 30° de un lado del cruce y 150° del otro: son el mismo cruce.' }],
      respuesta: [dH('30° (o 150°, del otro lado)')] },
    { nivel: 2, titulo: 'Un rectángulo', enunciado: ['Las diagonales de un rectángulo miden 10 cm y forman un ángulo de 60°. ¿Cuánto mide su área?'],
      datos: [DN.cuad, 'sen 60° = √3/2'], figura: fig(sinV(cuadFig(10, 10, 60, { e1: 5, e2: 5, t1: '10 cm', t2: '10 cm', alt: 'Rectángulo cuyas diagonales de 10 cm forman 60 grados' }))),
      solucion: [{ texto: 'Las dos diagonales del rectángulo son iguales:', ecuacion: [SS, ' = ', MEDIO, ' · 10 · 10 · ', { frac: ['√3', '2'] }, ' = 25√3 cm²'] }, { texto: 'Con calculadora, unos 43,30 cm².' }],
      respuesta: [dF('25√3 cm²')] },
    { nivel: 2, titulo: 'Dos triángulos con una diagonal', enunciado: ['En el cuadrilátero KLMN, la diagonal KM mide 10 cm. KL = 6 cm forma 30° con KM, y KN = 8 cm forma 90° con KM. ¿Cuánto mide su área?'],
      datos: ['El área de un triángulo es la mitad de dos lados por el seno del ángulo entre ellos', 'sen 30° = 1/2'],
      solucion: [{ texto: 'La diagonal KM parte el cuadrilátero en los triángulos KLM y KMN. Cada uno tiene dos lados y el ángulo entre ellos:', ecuacion: [MEDIO, ' · 10 · 6 · ', MEDIO, ' = 15', SEP, MEDIO, ' · 10 · 8 · 1 = 40'] },
        { texto: 'El área es la suma: 15 + 40 = 55 cm².' }],
      respuesta: [dF('55 cm²')] },
    { nivel: 2, titulo: 'La mayor área', enunciado: ['Dos varillas de 9 dm y 12 dm se cruzan para armar una cometa. ¿Cuál es la mayor área que puede tener?'],
      datos: [DN.cuad, 'El seno de un ángulo vale como máximo 1, con 90°'],
      solucion: [{ texto: 'Las varillas no cambian; el área es mayor cuando sen θ es mayor, con las varillas en cruz:', ecuacion: [SS, ' = ', MEDIO, ' · 9 · 12 · 1 = 54 dm²'] }],
      respuesta: [dF('54 dm²')] },
    { nivel: 3, titulo: 'El lado de un rombo', enunciado: ['Un rombo tiene 96 cm² de área y una de sus diagonales mide 16 cm. ¿Cuánto mide su lado?'],
      alternativas: ['10 cm', '12 cm', '14 cm', '6 cm', '√73 cm'], datos: [DN.cuad, 'Las diagonales de un rombo se cortan en ángulo recto y por la mitad'],
      solucion: [{ texto: 'Con θ = 90°, 96 = ½ · 16 · d₂, así que la otra diagonal mide 12. Las mitades, 8 y 6, son los catetos de un triángulo cuyo lado mayor es el lado del rombo:', ecuacion: ['lado = ', { raiz: [{ sup: ['8', '2'] }, ' + ', { sup: ['6', '2'] }] }, ' = 10 cm'] },
        { texto: '12 cm es la otra diagonal; 14 cm suma las dos mitades; 6 cm es una mitad; √73 cm olvida el ½ y toma 6 como diagonal entera.' }],
      respuesta: [dI('10 cm')] },
    { nivel: 3, titulo: 'Dos ángulos posibles', enunciado: ['Las diagonales de un cuadrilátero miden 10 m y 14 m, y su área es 35√3 m². ¿Qué ángulo pueden formar?'],
      alternativas: ['Solo 60°', '60° o 120°', '30° o 150°', 'Solo 120°', 'Solo 30°'], datos: [DN.cuad, DN.sup, 'sen 60° = √3/2'],
      solucion: [{ texto: 'Se despeja el seno:', ecuacion: ['sen ', AN.th, ' = ', { frac: ['2 · 35√3', '140'] }, ' = ', { frac: ['√3', '2'] }] },
        { texto: 'Dos ángulos tienen ese seno: 60° y 120°, uno a cada lado del cruce. «Solo 60°» y «solo 120°» olvidan uno; 30° o 150° y «solo 30°» buscan el coseno.' }],
      respuesta: [dH('60° o 120°')] },
    { nivel: 3, titulo: 'Con una diagonal común', enunciado: ['En KLMN, la diagonal KM mide 10. KL = 8 forma 37° con KM, y KN = 5 forma 90° con KM. ¿Cuánto mide su área?'],
      alternativas: ['98', '24', '49', '57', '39'], datos: ['El área de un triángulo es la mitad de dos lados por el seno del ángulo entre ellos', 'sen 37° = 3/5; sen 53° = 4/5', DN.n345],
      solucion: [{ texto: 'KM parte el cuadrilátero en KLM y KMN:', ecuacion: [MEDIO, ' · 10 · 8 · ', { frac: ['3', '5'] }, ' = 24', SEP, MEDIO, ' · 10 · 5 · 1 = 25'] },
        { texto: 'Suman 49. 98 olvida la mitad; 24 cuenta un solo triángulo; 57 usa sen 53°; 39 junta 8 + 5 = 13 con un solo ángulo, 37°.' }],
      respuesta: [dF('49')] },
    { nivel: 3, titulo: 'El seno en un rectángulo', enunciado: ['Un rectángulo mide 8 cm por 6 cm. ¿Cuánto vale el seno del ángulo θ que forman sus diagonales?'],
      alternativas: ['3/5', '4/5', '12/25', '24/25', '7/25'], datos: [DN.cuad, 'Las dos diagonales de un rectángulo miden lo mismo, y cada una es la hipotenusa de sus lados (Pitágoras)'],
      solucion: [{ texto: 'El área es 8 · 6 = 48, y cada diagonal mide √(64 + 36) = 10:', ecuacion: ['48 = ', MEDIO, ' · 10 · 10 · sen ', AN.th, SEP, 'sen ', AN.th, ' = ', { frac: ['48', '50'] }, ' = ', { frac: ['24', '25'] }] },
        { texto: '3/5 y 4/5 son senos de los ángulos del rectángulo con su diagonal; 12/25 olvida el ½; 7/25 es el coseno.' }],
      respuesta: [dH('sen θ = 24/25')] },
    { nivel: 3, titulo: 'La mayor cometa', enunciado: ['Las diagonales de un cuadrilátero miden 6 cm y 8 cm. ¿Cuál es la mayor área que puede tener?'],
      alternativas: ['48 cm²', '12 cm²', '14 cm²', '12√3 cm²', '24 cm²'], datos: [DN.cuad, 'sen 30° = 1/2; sen 60° = √3/2; sen 90° = 1'],
      solucion: [{ texto: 'El seno vale como máximo 1, con 90°:', ecuacion: [SS, ' = ', MEDIO, ' · 6 · 8 · 1 = 24 cm²'] },
        { texto: '48 cm² olvida la mitad; 12 cm² usa 30°; 12√3 cm² usa 60°; 14 cm² suma las diagonales.' }],
      respuesta: [dF('24 cm²')] },
  ];

  // «Así se resuelve» de la idea 5.
  const RES5 = [[10, 10, 60], [12, 8, 30], [14, 10, 150], [20, 15, 53], [16, 10, 37], [8, 6, 90]];
  function resuelve5(d1v, d2v, th) {
    const s = senEx(th), S = exM(EX(d1v * d2v, 2), s);
    return {
      enunciado: [`Las diagonales de un cuadrilátero miden ${d1v} cm y ${d2v} cm, y forman un ángulo de ${th}°. ¿Cuánto mide su área?`],
      datos: [DN.cuad, DN.not, DN.n345, DN.sup],
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de un cuadrilátero. No se conocen sus lados, pero sí sus dos diagonales y el ángulo entre ellas.' },
        { tipo: 'datos', texto: `Las diagonales son d₁ = ${d1v} y d₂ = ${d2v}, y forman ${th}°.${th > 90 ? ` Del otro lado del cruce forman ${180 - th}°, con el mismo seno.` : ''}`, ecuacion: [D1, ` = ${d1v}`, SEP, D2, ` = ${d2v}`, SEP, `sen ${th}° = ${exT(s)}`] },
        { tipo: 'regla', texto: 'Las diagonales parten el cuadrilátero en cuatro triángulos alrededor del cruce; al sumarlos queda la mitad de las diagonales por el seno.', ecuacion: [SS, ' = ', MEDIO, ' ', D1, ' ', D2, ' sen ', AN.th] },
        { tipo: 'cuentas', texto: 'Se reemplaza:', ecuacion: [SS, ' = ', MEDIO, ` · ${d1v} · ${d2v} · ${exT(s)} = ${exT(S)} cm²`] },
        { tipo: 'sentido', texto: `Tiene sentido: con las diagonales en cruz el área sería la mayor, ${fx(d1v * d2v / 2)} cm², y ${exT(S)} no la pasa.` },
      ],
      respuesta: [dF(`${exT(S)} cm²`)],
    };
  }

  // ---------- «Ahora tú» de la idea 5 ----------
  // <<CASO5
  // A (nivel 1): el área con las diagonales. Errores: AREA-SIN-MEDIO, AREA-COS, CUAD-SIN-SEN.
  function casoArea5(rr) {
    const d1v = rr.ent(4, 20), d2v = rr.ent(4, 20), th = rr.uno(ANG1);
    if (d1v === d2v) return null;
    const ok = exM(EX(d1v * d2v, 2), senEx(th)), co = exM(EX(d1v * d2v, 2), cosEx(th)), coA = EX(Math.abs(co.n), co.d, co.r), un = ' cm²';
    return {
      pregunta: ['Las diagonales de un cuadrilátero miden ', D1, ` = ${d1v} cm y `, D2, ` = ${d2v} cm, y forman `, AN.th, ` = ${th}°. ¿Cuánto mide su área `, SS, '?'],
      datos: [DN.cuad, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-area', d1: d1v, d2: d2v, th },
      opciones: opcionesAT(exT(ok) + un, exV(ok), [
        ['sinmedio', exT(exM(ok, EX(2))) + un, 'AREA-SIN-MEDIO', `Multiplicaste las diagonales por sen ${th}°, pero faltó la mitad: ${exT(exM(ok, EX(2)))} es el doble del área.`, exV(ok) * 2],
        ['cos', exT(coA) + un, 'AREA-COS', `Usaste cos ${th}° en lugar del seno: ${exT(coA)}. Cada triángulo del cruce tiene el seno en su área.`, exV(coA)],
        ['sinsen', exT(EX(d1v * d2v, 2)) + un, 'CUAD-SIN-SEN', `${exT(EX(d1v * d2v, 2))} es la mitad de ${d1v} por ${d2v}: el área si las diagonales se cortaran en ángulo recto. Con ${th}° falta multiplicar por sen ${th}°.`, d1v * d2v / 2],
      ]),
      solucion: { texto: `Se multiplican la mitad, las dos diagonales y sen ${th}° = ${exT(senEx(th))}.`, ecuacion: [SS, ' = ', MEDIO, ` · ${d1v} · ${d2v} · ${exT(senEx(th))} = `, dF(exT(ok) + un)] },
    };
  }
  // B (nivel 2): una diagonal desde el área. Errores: CUAD-DESP-MEDIO, AREA-COS, CUAD-DESP-SEN.
  function casoDesp5(rr) {
    const th = rr.uno([30, 150, 37, 143, 53, 127, 90]), s = senEx(th), d1v = rr.ent(4, 20), d2v = rr.ent(4, 20);
    const S = exM(EX(d1v * d2v, 2), s);
    if (d1v === d2v || S.r !== 1 || S.d !== 1) return null;
    const Sv = exV(S), un = ' cm', cS = Math.abs(exV(cosEx(th)));
    const sinMedio = Sv / (d1v * exV(s)), conCos = cS > 1e-9 ? 2 * Sv / (d1v * cS) : NaN, sinSen = 2 * Sv / d1v;
    const t = v => `${racT(Math.round(v * 1000), 1000)}${un}`;
    return {
      pregunta: ['Un cuadrilátero tiene área ', SS, ` = ${fx(Sv)} cm². Sus diagonales forman `, AN.th, ` = ${th}° y una mide `, D1, ` = ${d1v} cm. ¿Cuánto mide la otra, `, D2, '?'],
      datos: [DN.cuad, DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-despeja', S: Sv, d1: d1v, th },
      opciones: opcionesAT(t(d2v), d2v, [
        ['medio', t(sinMedio), 'CUAD-DESP-MEDIO', `Al despejar, el ½ se perdió: ${fx(Sv)} entre ${d1v} · ${exT(s)} da ${racT(Math.round(sinMedio * 1000), 1000)}, la mitad de d₂.`, sinMedio],
        ['cos', Number.isFinite(conCos) ? t(conCos) : null, 'AREA-COS', `Usaste cos ${th}° en lugar del seno y salió ${Number.isFinite(conCos) ? racT(Math.round(conCos * 1000), 1000) : ''}. La fórmula lleva el seno.`, conCos],
        ['sinsen', t(sinSen), 'CUAD-DESP-SEN', `Despejaste sin el seno: 2 · ${fx(Sv)}/${d1v} = ${racT(Math.round(sinSen * 1000), 1000)}. Falta dividir también entre sen ${th}° = ${exT(s)}.`, sinSen],
      ]),
      solucion: { texto: `Se escribe la fórmula y se despeja d₂: ${fx(Sv)} = ½ · ${d1v} · d₂ · ${exT(s)}.`, ecuacion: [D2, ' = ', { frac: [`2 · ${fx(Sv)}`, `${d1v} · ${exT(s)}`] }, ' = ', dI(t(d2v))] },
    };
  }
  // C (nivel 3): dos triángulos con una diagonal común. Errores: AREA-SIN-MEDIO, CUAD-UNO, CUAD-UN-ANG.
  const SR = [30, 37, 53, 90, 150, 143, 127];
  function casoDos5(rr) {
    const d = rr.ent(6, 14), x = rr.ent(3, 12), y = rr.ent(3, 12), al = rr.uno(SR), be = rr.uno(SR);
    if (x === y || al === be || al + be >= 180) return null;
    const s1 = exM(EX(d * x, 2), senEx(al)), s2 = exM(EX(d * y, 2), senEx(be)), S = exV(s1) + exV(s2);
    const uno = d * (x + y) / 2 * exV(senEx(al)), op = v => `${fx(v)} cm²`;
    return {
      pregunta: [`En el cuadrilátero KLMN, la diagonal KM mide ${d} cm. KL = ${x} cm forma ${al}° con KM, y KN = ${y} cm forma ${be}° con KM. ¿Cuánto mide su área `, SS, '?'],
      datos: ['El área de un triángulo es la mitad de dos lados por el seno del ángulo entre ellos', DN.not, DN.n345, DN.sup],
      _p: { tipo: 'cu-dos', d, x, y, al, be },
      opciones: opcionesAT(op(S), S, [
        ['sinmedio', op(2 * S), 'AREA-SIN-MEDIO', `Sumaste bien los dos triángulos, pero sin la mitad: ${fx(2 * S)} es el doble.`, 2 * S],
        ['uno', op(Math.max(exV(s1), exV(s2))), 'CUAD-UNO', `${fx(Math.max(exV(s1), exV(s2)))} es solo uno de los triángulos. KM parte el cuadrilátero en dos: falta sumar el otro.`, Math.max(exV(s1), exV(s2))],
        ['unang', op(uno), 'CUAD-UN-ANG', `Juntaste ${x} + ${y} = ${x + y} con un solo ángulo, ${al}°: ${fx(uno)}. Cada triángulo lleva su propio ángulo.`, uno],
      ]),
      solucion: { texto: `KM parte el cuadrilátero en KLM y KMN: ${fx(exV(s1))} cm² y ${fx(exV(s2))} cm².`, ecuacion: [SS, ' = ', MEDIO, ` · ${d} · ${x} · ${exT(senEx(al))} + `, MEDIO, ` · ${d} · ${y} · ${exT(senEx(be))} = `, dF(op(S))] },
    };
  }
  // CASO5>>

  const cuadrilatero = {
    id: 'area-cuadrilatero',
    titulo: 'Cuadrilátero con dos diagonales',
    pregunta: '¿Se puede hallar el área de un cuadrilátero con sus diagonales?',
    temas: ['Área de un cuadrilátero'],
    pieza: 'trig-area',
    aprendizaje: 'El área de un cuadrilátero es la mitad de sus diagonales por el seno del ángulo entre ellas, se crucen donde se crucen.',
    actividad: 'Girar una varilla de una cometa y ver cuánto papel cubre.',
    lee: {
      tarjetas: [
        { titulo: 'La cometa de dos varillas', texto: 'Una cometa se arma con dos varillas amarradas en un punto E y un papel tenso entre sus cuatro puntas K, L, M y N. El papel es un cuadrilátero, y las varillas son sus diagonales: d₁ = KM y d₂ = LN.',
          pieza: 'trig-area', dibujo: { datos: cometaFig(75), estado: {} } },
        { titulo: 'El ángulo de las diagonales', texto: 'En el amarre, las varillas forman cuatro ángulos: dos iguales a θ y dos iguales a 180° − θ. De los lados de la cometa no se sabe nada: solo se miden las varillas y el ángulo.' },
        { titulo: 'Qué mirar al jugar', texto: 'Gira la varilla corta y mira cuánto papel hace falta. Compara un ángulo con su suplemento.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Las varillas miden 60 cm y 40 cm, amarradas en E. Gira la varilla corta para cambiar el ángulo θ.',
      mision: {
        texto: 'Arma una cometa que use 600 cm² de papel.',
        logrado: val => val.t === 30 || val.t === 150,
        bien: 'Listo: con 30° o con 150° la cometa tiene 600 cm².',
      },
      voz: '¿Qué pasa con θ y su suplemento?',
      leyenda: [
        { s: D1, t: 'la varilla larga, KM = 60 cm' }, { s: D2, t: 'la varilla corta, LN = 40 cm' },
        { s: AN.th, t: 'el ángulo entre las varillas' }, { s: SS, t: 'el papel de la cometa' },
      ],
      controles: [{ id: 't', etiqueta: 'ángulo θ', color: 'c-h', min: 30, max: 150, paso: 15, inicio: 60, unidad: '°', decimales: 0 }],
      dibujo: val => ({ datos: cometaFig(val.t), estado: {} }),
      lectura: lectura5,
      minimo: 3,
      arrastres: [{ id: 'punta-l', etiqueta: 'punta L de la varilla corta', color: 'c-h',
        donde: val => TA.enPx(cometaFig(val.t), 25 * cos(val.t), 25 * sen(val.t)),
        mover: pt => { const g = TA.anguloDe(cometaFig(90), pt, { cx: 0, cy: 0 }); return { t: g <= 180 ? g : g > 270 ? 0 : 180 }; } }],
    },
    predice: {
      pregunta: 'Con la cometa a 60°, se corre el amarre: E pasa 15 cm hacia M, sin cambiar las varillas ni el ángulo. ¿Qué pasa con el papel que hace falta?',
      datos: ['Las varillas siguen midiendo 60 cm y 40 cm.', 'El ángulo entre ellas sigue siendo 60°.'],
      voz: 'Piensa en los cuatro triángulos del cruce.',
      opciones: [
        { id: 'c', texto: 'No cambia', correcta: true },
        { id: 'mas', texto: 'Hace falta más papel', error: 'CUAD-CRUCE', siFuera: 'Es cierto que la cometa cambia de forma: se ve más torcida. Pero lo que un triángulo del cruce gana, otro lo pierde.' },
        { id: 'menos', texto: 'Hace falta menos papel', error: 'CUAD-CRUCE', siFuera: 'Es cierto que un lado de la cometa se achica. Pero el del otro lado crece lo mismo: los trozos de cada varilla siempre suman 60 y 40.' },
        { id: 'lados', texto: 'No se sabe: cambian los lados', error: 'CUAD-LADOS', siFuera: 'Los lados sí cambian. Pero el área no necesita los lados: alcanza con las varillas y su ángulo.' },
      ],
      dibujo: { datos: cometaCorrida(false), estado: {} },
      revelar: { datos: cometaCorrida(true), estado: {} },
      coincide: 'Coincide: las dos cometas usan unos 1039,2 cm² de papel.',
      noCoincide: 'Mira las dos cometas: las dos usan unos 1039,2 cm². Correr el amarre no cambia el papel.',
    },
    mira: {
      haz: ['Mira los cuatro triángulos', 'Suma las cuatro áreas', 'Saca factor común', 'Pon las medidas'],
      datos: miraCuad,
      voz: 'Cuatro triángulos alrededor del amarre.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El amarre E parte cada varilla en dos trozos: la de 60 en 25 y 35, y la de 40 en 25 y 15.', ecuacion: ['25 + 35 = 60', SEP, '25 + 15 = 40'] },
        { estado: { corte: 2 }, texto: 'Las varillas parten la cometa en cuatro triángulos con vértice E. Dos tienen ángulo de 60° y dos de 120°, que tienen el mismo seno:', ecuacion: ['sen 120° = sen 60°'] },
        { estado: { corte: 3 }, texto: 'Cada triángulo es la mitad de sus dos trozos por el seno. Se suman, con el seno común afuera:', ecuacion: [SS, ' = ', MEDIO, ' sen 60° (25 · 25 + 25 · 35 + 35 · 15 + 15 · 25)'] },
        { estado: { corte: 4 }, texto: 'El paréntesis es (25 + 35)(25 + 15): el producto de las dos varillas. Por eso no importa dónde esté el amarre:', ecuacion: [SS, ' = ', MEDIO, ' ', D1, ' ', D2, ' sen ', AN.th] },
        { estado: { corte: 5 }, texto: 'Con las varillas de la cometa:', ecuacion: [SS, ' = ', MEDIO, ' · 60 · 40 · ', { frac: ['√3', '2'] }, ' = 600√3 ≈ 1039,2 cm²'] },
      ],
    },
    regla: {
      texto: 'El área de un cuadrilátero es la mitad del producto de sus diagonales por el seno del ángulo que forman, sin importar dónde se crucen. Una diagonal sola parte el cuadrilátero en dos triángulos, de áreas S₁ y S₂: si de cada uno se conocen dos lados y su ángulo, el área es la suma.',
      ecuacion: [SS, ' = ', MEDIO, ' ', D1, ' ', D2, ' sen ', AN.th, SEP, SS, ' = ', S1, ' + ', S2],
      condicion: 'las diagonales se cruzan dentro del cuadrilátero, es decir, es convexo; θ puede ser cualquiera de los dos ángulos del cruce.',
      voz: 'Dos diagonales y el ángulo del cruce.',
    },
    resuelve: { generar: sem => resuelve5(...ciclo(RES5, sem)) },
    ahoraTu: {
      voz: 'Ubica el ángulo entre las diagonales.',
      generar(sem) { return sinRepetir(ciclo([casoArea5, casoDesp5, casoDos5], sem), sem, cuadrilatero); },
    },
  };

  // ======================= Letras y glosario =======================
  const LETRAS = {
    A: 'un vértice del triángulo y, en una fórmula, el ángulo de ese vértice', B: 'otro vértice y su ángulo', C: 'el tercer vértice y su ángulo',
    a: 'el lado opuesto al vértice A (BC)', b: 'el lado opuesto al vértice B (CA)', c: 'el lado opuesto al vértice C (AB)',
    S: 'el área de la figura; S₁ y S₂, las áreas de sus partes', h: 'una altura: lo que sube un vértice sobre la recta del lado opuesto',
    p: 'el semiperímetro: la mitad de la suma de los tres lados',
    r: 'el inradio: el radio de la circunferencia que toca los tres lados por dentro', R: 'el circunradio: el radio de la circunferencia que pasa por los tres vértices',
    'rₐ': 'el exradio del lado a: el radio de la circunferencia que toca el lado a por fuera',
    I: 'el centro de la circunferencia inscrita', O: 'el centro de la circunferencia circunscrita',
    D: 'el pie de una ceviana: el punto donde corta al lado opuesto', t: 'el largo de una ceviana, de una bisectriz o de una mediana',
    'd₁': 'una diagonal del cuadrilátero', 'd₂': 'la otra diagonal', 'θ': 'el ángulo que forman las dos diagonales', E: 'el punto donde se cruzan las diagonales',
    K: 'un vértice de un cuadrilátero KLMN', L: 'otro vértice del cuadrilátero KLMN', M: 'el tercer vértice del cuadrilátero KLMN', N: 'el cuarto vértice del cuadrilátero KLMN',
  };
  const GLOSARIO = [
    // Idea 1
    { termino: 'área', formas: ['área', 'áreas'],
      def: 'Cuánta superficie encierra una figura plana; se mide en unidades al cuadrado, como cm² o m².',
      simple: 'Cuánto espacio plano queda dentro de la figura.',
      ejemplos: ['Un rectángulo de 3 m por 4 m tiene 12 m² de área.', 'Un triángulo de base 6 cm y altura 4 cm tiene 12 cm².', 'Un terreno se paga por su área, no por su perímetro.'],
      ver: ['ángulo comprendido'] },
    { termino: 'suplemento', formas: ['suplemento', 'suplementos', 'suplementario', 'suplementarios'],
      def: 'Para un ángulo x, el ángulo 180° − x: lo que le falta para llegar a 180°.',
      simple: 'Lo que le falta a un ángulo para llegar a 180°.',
      ejemplos: ['El suplemento de 30° es 150°.', 'El suplemento de 127° es 53°.', 'El suplemento de 90° es 90°.'],
      ver: ['ángulo comprendido'] },
    // Idea 2
    { termino: 'semiperímetro', simbolo: 'p', formas: ['semiperímetro', 'semiperímetros'],
      def: 'La mitad del perímetro de un triángulo: p = (a + b + c)/2.',
      simple: 'La mitad de lo que mide el borde entero.',
      ejemplos: ['Con lados 3, 4 y 5, p = 6.', 'Con lados 7, 6 y 8, p = 10,5.', 'Un terreno rodeado por 40 m de cuerda tiene p = 20 m.'],
      ver: ['perímetro', 'fórmula de Herón'] },
    { termino: 'perímetro', formas: ['perímetro', 'perímetros'],
      def: 'La suma de las longitudes de todos los lados de una figura.',
      simple: 'Lo que mide el borde, dando toda la vuelta.',
      ejemplos: ['Un triángulo de lados 5, 5 y 6 cm tiene 16 cm de perímetro.', 'Un cuadrado de lado 3 m tiene 12 m de perímetro.', 'El cerco de un corral mide su perímetro.'],
      ver: ['semiperímetro'] },
    { termino: 'fórmula de Herón', formas: ['fórmula de Herón', 'Herón'],
      def: 'Área de un triángulo desde sus lados: S = √(p(p − a)(p − b)(p − c)).',
      simple: 'El área sacada solo con los tres lados.',
      ejemplos: ['Lados 3, 4 y 5: √(6 · 3 · 2 · 1) = 6.', 'Lados 5, 5 y 6: √(8 · 3 · 3 · 2) = 12.', 'Lados 13, 14 y 15: √(21 · 7 · 6 · 8) = 84.'],
      ver: ['semiperímetro'] },
    // Idea 3
    { termino: 'inradio', simbolo: 'r', formas: ['inradio', 'inradios'],
      def: 'Radio de la circunferencia que toca los tres lados de un triángulo por dentro. Su centro es I.',
      simple: 'El radio del círculo más grande que cabe dentro.',
      ejemplos: ['El triángulo 3, 4, 5 tiene inradio 1.', 'El 6, 8, 10 tiene inradio 2.', 'La pileta que toca los tres bordes de una plaza tiene radio r.'],
      ver: ['circunradio', 'exradio'] },
    { termino: 'circunradio', simbolo: 'R', formas: ['circunradio', 'circunradios'],
      def: 'Radio de la circunferencia que pasa por los tres vértices de un triángulo. Su centro es O.',
      simple: 'El radio del círculo que pasa por las tres esquinas.',
      ejemplos: ['El triángulo 6, 8, 10 tiene circunradio 5.', 'En un rectángulo, R es la mitad de la hipotenusa.', 'Un equilátero de lado 6 tiene R = 2√3.'],
      ver: ['inradio'] },
    { termino: 'exradio', simbolo: 'rₐ', formas: ['exradio', 'exradios'],
      def: 'Radio de una circunferencia que toca un lado del triángulo por fuera y las prolongaciones de los otros dos.',
      simple: 'El radio de un círculo que toca un lado desde afuera.',
      ejemplos: ['Cada triángulo tiene tres exradios, uno por lado.', 'El 6, 8, 10 tiene exradio 12 sobre el lado de 10.', 'rₐ siempre es mayor que el inradio r.'],
      ver: ['inradio'] },
    // Idea 4
    { termino: 'ceviana', formas: ['ceviana', 'cevianas'],
      def: 'Segmento que va de un vértice de un triángulo a un punto del lado opuesto, su pie.',
      simple: 'Un corte recto que sale de una esquina hasta el lado de enfrente.',
      ejemplos: ['El cerco de A a D sobre BC.', 'La mediana y la bisectriz son casos especiales.', 'La altura también lo es, cuando su pie cae sobre el lado.'],
      ver: ['mediana', 'bisectriz'] },
    { termino: 'mediana', formas: ['mediana', 'medianas'],
      def: 'Segmento que une un vértice de un triángulo con el punto medio del lado opuesto.',
      simple: 'El corte que va de una esquina a la mitad del lado de enfrente.',
      ejemplos: ['Si BC mide 7, la mediana desde A llega a 3,5 de B.', 'Todo triángulo tiene tres.', 'Se cruzan en el baricentro.'],
      ver: ['ceviana'] },
    { termino: 'bisectriz', formas: ['bisectriz', 'bisectrices'],
      def: 'Recta o segmento que parte un ángulo en dos ángulos iguales.',
      simple: 'La línea que parte un ángulo justo por la mitad.',
      ejemplos: ['La de un ángulo de 60° forma dos de 30°.', 'La de un ángulo recto forma dos de 45°.', 'En un triángulo, va del vértice hasta el lado opuesto.'],
      ver: ['ceviana'] },
    // Idea 5
    { termino: 'cuadrilátero', formas: ['cuadrilátero', 'cuadriláteros'],
      def: 'Polígono de cuatro lados, con cuatro vértices y dos diagonales.',
      simple: 'Una figura cerrada de cuatro lados rectos.',
      ejemplos: ['El cuadrado, el rombo y el rectángulo.', 'Una cometa de dos varillas.', 'Un terreno con cuatro esquinas.'],
      ver: ['diagonal'] },
    { termino: 'diagonal', formas: ['diagonal', 'diagonales'],
      def: 'Segmento que une dos vértices no vecinos de un polígono.',
      simple: 'La línea de una esquina a la esquina de enfrente.',
      ejemplos: ['En KLMN, las diagonales son KM y LN.', 'Las de un cuadrado son iguales y se cortan en ángulo recto.', 'Las varillas de una cometa.'],
      ver: ['cuadrilátero'] },
  ];

  // ======================= Laboratorio =======================
  // Las tres mesas vienen de la versión 0.1.0, dentro de su propia función (no comparten nombres con la teoría). Segunda
  // auditoría (23 dic): llevan los colores de la teoría (regla 4) y ninguna abre, pide ni explica el caso de una Predice (regla 3).
  function laboratorioViejo() {
  const f = (n, d = 2) => Kit.formatear(n, d);
  const A = { v: 'c-h', t: 'A' }, th = { v: 'c-h', t: 'θ' };
  const a = { v: 'c-i', t: 'a' }, b = { v: 'c-i', t: 'b' }, c = { v: 'c-i', t: 'c' };
  const d1 = { sub: [{ v: 'c-i', t: 'd' }, '1'] }, d2 = { sub: [{ v: 'c-i', t: 'd' }, '2'] };
  const S = { v: 'c-f', t: 'S' }, p = 'p', h = { v: 'c-o', t: 'h' }, r = { v: 'c-o', t: 'r' }, R = { v: 'c-o', t: 'R' };
  const ra = { sub: [{ v: 'c-o', t: 'r' }, 'a'] }, t = { v: 'c-o', t: 't' }, m = { v: 'c-o', t: 'm' }, n = { v: 'c-o', t: 'n' };
  const RAD = Math.PI / 180;
  const sen = g => Math.sin(g * RAD), cos = g => Math.cos(g * RAD);
  const medio = { frac: ['1', '2'] };
  const SEP = '   ·   ';
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de la pieza.
  const TP = () => Kit.piezas['trig-plano'];
  // Ángulo de un rayo que sale de V hacia el dedo, recortado a la mitad superior: abajo del eje cuenta como 0° o 180°.
  function anguloArriba(d, pt, V = [0, 0]) {
    const g = TP().anguloDe(d, pt, { cx: V[0], cy: V[1] });
    return g <= 180 ? g : g > 270 ? 0 : 180;
  }
  // ---------- Geometría compartida ----------
  const dir = (V, Q) => Math.atan2(Q[1] - V[1], Q[0] - V[0]) / RAD;
  function angulo(V, P1, P2, rr, color, rotulo, extra) {
    const de = dir(V, P1);
    let s = dir(V, P2) - de;
    while (s > 180) s -= 360;
    while (s <= -180) s += 360;
    return Object.assign({ cx: V[0], cy: V[1], de, a: de + s, r: rr, espiral: 0, flecha: false, color, rotulo }, extra);
  }
  // Rótulo de un segmento, a un lado de su punto medio, del lado contrario al punto Opp.
  function lado(P1, P2, Opp, texto, color, dist, extra) {
    const mx = (P1[0] + P2[0]) / 2, my = (P1[1] + P2[1]) / 2, L = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]) || 1;
    let nx = -(P2[1] - P1[1]) / L, ny = (P2[0] - P1[0]) / L;
    if (nx * (Opp[0] - mx) + ny * (Opp[1] - my) > 0) { nx = -nx; ny = -ny; }
    return Object.assign({ x: mx + nx * dist, y: my + ny * dist - (ny < -0.5 ? 0.6 * dist : 0), texto, color, ancla: nx > 0.35 ? 'start' : nx < -0.35 ? 'end' : 'middle' }, extra);
  }
  // Nombre de un vértice, hacia afuera desde el punto G.
  function vertice(V, G, texto, dist, extra) {
    const dx = V[0] - G[0], dy = V[1] - G[1], L = Math.hypot(dx, dy) || 1;
    return Object.assign({ x: V[0] + dx / L * dist, y: V[1] + dy / L * dist - (dy < 0 ? 0.5 * dist : 0), texto }, extra);
  }
  // Ventana que contiene los puntos, con un margen proporcional.
  function caja(pts, k = 0.14) {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mg = k * Math.max(x1 - x0, y1 - y0);
    return { x: [x0 - mg, x1 + mg], y: [y0 - mg, y1 + mg] };
  }
  // Triángulo por sus lados: B en el origen, C sobre el eje x, A arriba (a = BC, b = CA, c = AB).
  function porLados(av, bv, cv) {
    const x = (cv * cv - bv * bv + av * av) / (2 * av);
    return { A: [x, Math.sqrt(Math.max(0, cv * cv - x * x))], B: [0, 0], C: [av, 0] };
  }
  const heron = (av, bv, cv) => { const pv = (av + bv + cv) / 2; return { pv, rad: pv * (pv - av) * (pv - bv) * (pv - cv) }; };
  const raizTxt = N => (Math.abs(Math.sqrt(N) - Math.round(Math.sqrt(N))) < 1e-9 ? f(Math.sqrt(N)) : `√${f(N)} ≈ ${f(Math.sqrt(N))}`);
  // ---------- Idea 1: el área cambia con el seno del ángulo ----------
  // Cambia: el ángulo A entre los lados fijos b = 5 y c = 6, de 25 en 25 (los pasos del control son múltiplos
  // del paso: así ningún par del juego suma 180°). · Permanece: los dos lados y la base sobre el eje.
  // Progresa: la altura h = c sen A, que sube hasta 90° y vuelve a bajar. · Se reserva: un par de ángulos
  // suplementarios (la predicción; el juego no muestra ninguno). · Debe verse: que la altura, no el ángulo, decide el área.
  function abanico(Ad, extra = {}, cv = 6, bv = 5) {
    const Ap = [0, 0], Cp = [bv, 0], Bp = [cv * cos(Ad), cv * sen(Ad)], H = [Bp[0], 0];
    const seg = [{ de: Ap, a: Cp, color: 'i' }, { de: Ap, a: Bp, color: 'i' }, { de: Bp, a: Cp, grosor: 'contorno' },
      { de: Bp, a: H, discontinua: true }];
    if (H[0] < 0) seg.push({ de: H, a: Ap, discontinua: true, grosor: 'cuadricula' });
    return Object.assign({
      ejes: false, ventana: { x: [-6.6, 6.2], y: [-1, 6.6] },
      segmentos: seg,
      arcos: [angulo(Ap, Cp, Bp, 0.9, 'h', `${f(Ad)}°`)],
      // Agudo: c afuera y h a la derecha de la altura; obtuso: c adentro y h a la izquierda (afuera).
      rotulos: [{ x: bv / 2, y: -0.75, texto: `b = ${f(bv)}`, color: 'i' }, lado(Ap, Bp, Ad > 90 ? [-20, 20] : Cp, `c = ${f(cv)}`, 'i', 0.8),
        { x: H[0] + (Ad > 90 ? -0.2 : 0.2), y: Bp[1] / 2, texto: `h = ${f(Bp[1])}`, color: 'o', ancla: Ad > 90 ? 'end' : 'start' }],
      alt: `Triángulo de lados ${f(bv)} y ${f(cv)} con ángulo de ${f(Ad)} grados entre ellos; altura ${f(Bp[1])}`,
    }, extra);
  }
  function triangulo(av, bv, cv, extra = {}) {
    const T = porLados(av, bv, cv), G = [(T.A[0] + T.B[0] + T.C[0]) / 3, (T.A[1] + T.B[1] + T.C[1]) / 3], k = 0.06 * Math.max(av, bv, cv);
    return Object.assign({
      ejes: false, ventana: caja([T.A, T.B, T.C], 0.18),
      segmentos: [{ de: T.B, a: T.C, color: 'i' }, { de: T.C, a: T.A, color: 'i' }, { de: T.A, a: T.B, color: 'i' }],
      rotulos: [lado(T.B, T.C, T.A, `a = ${f(av)}`, 'i', 1.6 * k), lado(T.C, T.A, T.B, `b = ${f(bv)}`, 'i', k), lado(T.A, T.B, T.C, `c = ${f(cv)}`, 'i', k),
        vertice(T.A, G, 'A', 1.3 * k), vertice(T.B, G, 'B', 1.3 * k), vertice(T.C, G, 'C', 1.3 * k)],
      alt: `Triángulo de lados ${f(av)}, ${f(bv)} y ${f(cv)}`,
    }, extra, { T, G, k });
  }
  const limpio = d => { const x = Object.assign({}, d); delete x.T; delete x.G; delete x.k; return x; };
  // Ventana fija para arrastrar (cabe todo triángulo de lados 5 a 9): la figura no se reescala bajo el dedo.
  const VH = { x: [-3.9, 9.9], y: [-1.6, 9.4] };
  // Los nombres de A y C se apartan un poco más, para que la manija no los tape.
  const aparta = d => Object.assign(d, { rotulos: d.rotulos.map(q => (q.texto === 'C' ? Object.assign({}, q, { x: q.x + 0.5 }) : q.texto === 'A' ? Object.assign({}, q, { y: q.y + 0.4 }) : q)) });
  const triJuego = val => aparta(limpio(triangulo(val.a, val.b, val.c, { ventana: VH })));
  // ---------- Laboratorio: figuras propias de las mesas ----------
  // Mesa 1: dos lados y el ángulo libres, en una ventana fija donde caben lados de hasta 7.
  const VL1 = { x: [-8.7, 8.5], y: [-2.4, 9.2] };
  const areaLAL = val => val.b * val.c * sen(val.A) / 2;
  // La altura se rotula encima de la manija de B y el lado b, debajo de la de C: ninguno de los dos queda bajo una
  // manija ni sobre una línea (segunda auditoría, 23 dic; antes «h = 5,2» tocaba el círculo de B y «b = 5» pisaba la base).
  function abanicoLibre(val) {
    const d = abanico(val.A, { ventana: VL1 }, val.c, val.b), hv = val.c * sen(val.A);
    d.rotulos[0] = { x: val.b / 2, y: -1.75, texto: `b = ${f(val.b)}`, color: 'i' };
    d.rotulos[2] = { x: val.c * cos(val.A), y: hv + 1.3, texto: `h = ${f(hv)}`, color: 'o' };
    return d;
  }
  // Mesa 2: base de 3 a 10 y lados de 2 a 8; si no cierran, la base con dos brazos y sus arcos, que no se encuentran.
  const VL2 = { x: [-4.4, 11.2], y: [-1.7, 8.8] };
  const cierra = val => val.a < val.b + val.c && val.b < val.a + val.c && val.c < val.a + val.b;
  const brazoC = val => [val.c * cos(70), val.c * sen(70)];
  function ladosLibres(val) {
    if (cierra(val)) return aparta(limpio(triangulo(val.a, val.b, val.c, { ventana: VL2 })));
    const Bc = brazoC(val), Cb = [val.a - val.b * cos(55), val.b * sen(55)];
    return {
      ejes: false, ventana: VL2,
      segmentos: [{ de: [0, 0], a: [val.a, 0], color: 'i' }, { de: [0, 0], a: Bc, color: 'i' }, { de: [val.a, 0], a: Cb, color: 'i' }],
      // Cada arco mira hacia el otro: se ve que no alcanzan a tocarse.
      arcos: [{ cx: 0, cy: 0, de: 0, a: 90, r: val.c, espiral: 0, flecha: false, grosor: 'cuadricula', color: 'i' },
        { cx: val.a, cy: 0, de: 90, a: 150, r: val.b, espiral: 0, flecha: false, grosor: 'cuadricula', color: 'i' }],
      rotulos: [{ x: val.a / 2, y: -1.1, texto: `a = ${f(val.a)}`, color: 'i' }, { x: Bc[0] / 2 - 0.3, y: Bc[1] / 2, texto: `c = ${f(val.c)}`, color: 'i', ancla: 'end' },
        { x: (val.a + Cb[0]) / 2 + 0.3, y: Cb[1] / 2, texto: `b = ${f(val.b)}`, color: 'i', ancla: 'start' },
        { x: -0.35, y: -0.6, texto: 'B', ancla: 'end' }, { x: val.a + 0.6, y: -0.8, texto: 'C', ancla: 'start' }],
      alt: `Lados ${f(val.a)}, ${f(val.b)} y ${f(val.c)}: los brazos no alcanzan a cerrarse en un triángulo`,
    };
  }
  // Mesa 3: base a = 8 y lado c = 5 fijos; el lado b mueve el vértice A sobre la circunferencia de radio 5.
  const VL3 = { x: [-4.6, 9.4], y: [-2.3, 5.9] };
  const pieBis = bv => 8 * 5 / (5 + bv);
  // Largo t de la ceviana AD (lectura y retos): del vértice A al punto D, a m de B.
  const cevianaT = (bv, mv) => { const P = porLados(8, bv, 5).A; return Math.hypot(P[0] - mv, P[1]); };
  function cevianaLibre(val) {
    const T = porLados(8, val.b, 5), D = [val.m, 0], E = [pieBis(val.b), 0];
    return {
      ejes: false, ventana: VL3,
      segmentos: [{ de: T.B, a: T.C, color: 'i' }, { de: T.C, a: T.A, color: 'i' }, { de: T.A, a: T.B, color: 'i' },
        { de: T.A, a: [4, 0], discontinua: true, grosor: 'cuadricula' }, { de: T.A, a: E, discontinua: true, grosor: 'cuadricula' },
        { de: T.A, a: D, color: 'o' }],
      puntos: [{ x: val.m, y: 0, color: 'o', rotulo: 'D', lado: 's' }],
      rotulos: [vertice(T.A, [4, 1], 'A', 0.8), { x: -0.35, y: -0.3, texto: 'B', ancla: 'end' }, { x: 8.35, y: -0.3, texto: 'C', ancla: 'start' },
        lado(T.A, T.B, T.C, 'c = 5', 'i', 0.45), lado(T.C, T.A, T.B, `b = ${f(val.b)}`, 'i', 0.45),
        { x: 4, y: -2, texto: 'mediana', ancla: E[0] < 4 ? 'start' : 'end' }, { x: E[0], y: -2, texto: 'bisectriz', ancla: E[0] < 4 ? 'end' : 'start' }],
      alt: `Triángulo de base 8, lados 5 y ${f(val.b)}; ceviana AD con D a ${f(val.m)} de B; la bisectriz cae a ${f(E[0])} de B y la mediana a 4`,
    };
  }
    return [
      {
        id: 'lados-y-angulo', titulo: 'Dos lados y su ángulo', pieza: 'trig-plano',
        consigna: 'Arrastra el vértice B: cambian el ángulo A y el lado c. El vértice C estira b. Mira cómo cambia el área.',
        controles: [
          { id: 'A', etiqueta: 'A', color: 'c-h', min: 5, max: 175, paso: 5, inicio: 60, unidad: '°', decimales: 0 },
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 2, max: 7, paso: 1, inicio: 5, decimales: 0 },
          { id: 'c', etiqueta: 'c', color: 'c-i', min: 2, max: 7, paso: 1, inicio: 6, decimales: 0 },
        ],
        dibujo: val => ({ datos: abanicoLibre(val), estado: {} }),
        lectura: val => [S, ` = ½ · ${f(val.b)} · ${f(val.c)} · sen ${f(val.A)}° ≈ ${f(areaLAL(val))}`, SEP, h, ` ≈ ${f(val.c * sen(val.A))}`],
        arrastres: [
          { id: 'vertice-b', etiqueta: 'vértice B: cambia A y c', color: 'c-h',
            donde: val => TP().enPx(abanicoLibre(val), val.c * cos(val.A), val.c * sen(val.A)),
            mover: (pt, val) => { const q = TP().delPx(abanicoLibre(val), pt); return { A: anguloArriba(abanicoLibre(val), pt), c: Math.hypot(q.x, q.y) }; } },
          { id: 'vertice-c', etiqueta: 'vértice C: cambia b', color: 'c-i',
            donde: val => TP().enPx(abanicoLibre(val), val.b, 0),
            mover: (pt, val) => ({ b: TP().delPx(abanicoLibre(val), pt).x }) },
        ],
        invitaciones: [
          { texto: 'Sin cambiar b ni c, busca el ángulo que da el área más grande.',
            logrado: val => areaLAL(val) >= areaLAL({ A: 90, b: val.b, c: val.c }) - 1e-9,
            bien: 'Con A = 90° el seno vale 1: la altura es todo el lado c.' },
          { texto: 'Consigue un área de exactamente 6.',
            logrado: val => Math.abs(areaLAL(val) - 6) < 1e-9,
            bien: 'Varias parejas lo logran: lo que cuenta es el producto b · c · sen A.' },
          { texto: 'Haz que la altura h mida justo la mitad del lado c.',
            logrado: val => Math.abs(val.c * sen(val.A) - val.c / 2) < 1e-9,
            bien: 'La altura es c sen A: con sen A = 1/2, mide medio lado.' },
          // Segunda auditoría (23 dic): el reto de «mismos lados, ángulos distintos e igual área» era la Predice de la idea 1
          // (regla 3). El alumno puede armar ese par, pero la mesa ya no lo pide ni lo explica.
          { texto: 'Guarda dos casos con el mismo ángulo, lados distintos e igual área.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.A === q.A && (p.b !== q.b || p.c !== q.c)
              && Math.abs(areaLAL(p) - areaLAL(q)) < 1e-9)),
            bien: 'Con el mismo ángulo, el área depende del producto b · c.' },
        ],
      },
      {
        id: 'heron-sin-cierre', titulo: 'Herón con tres lados', pieza: 'trig-plano',
        consigna: 'Elige los tres lados. Mira cómo cambian p, lo que le falta al lado mayor para llegar a p y el área.',
        controles: [
          { id: 'a', etiqueta: 'a', color: 'c-i', min: 3, max: 10, paso: 1, inicio: 7, decimales: 0 },
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 2, max: 8, paso: 1, inicio: 4, decimales: 0 },
          { id: 'c', etiqueta: 'c', color: 'c-i', min: 2, max: 8, paso: 1, inicio: 5, decimales: 0 },
        ],
        dibujo: val => ({ datos: ladosLibres(val), estado: {} }),
        lectura: val => {
          const k = heron(val.a, val.b, val.c), mayor = Math.max(val.a, val.b, val.c);
          // Si no cierran, la lectura da los números y nada más: qué pasa con el área es la Predice de la idea 2 (regla 3).
          if (!cierra(val)) return [p, ` = ${f(k.pv)}`, SEP, p, ` − ${f(mayor)} = ${f(k.pv - mayor)}`];
          return [p, ` = ${f(k.pv)}`, SEP, p, ` − ${f(mayor)} = ${f(k.pv - mayor)}`, SEP, S, ` ≈ ${f(Math.sqrt(k.rad))}`];
        },
        // Si los lados cierran, el vértice A fija b y c; si no, la manija queda en la punta del brazo c.
        arrastres: [
          { id: 'vertice-a', etiqueta: 'vértice A: cambia b y c', color: 'c-i',
            donde: val => { if (!cierra(val)) { const q = brazoC(val); return TP().enPx(ladosLibres(val), q[0], q[1]); } const T = porLados(val.a, val.b, val.c); return TP().enPx(ladosLibres(val), T.A[0], T.A[1]); },
            mover: (pt, val) => { const q = TP().delPx(ladosLibres(val), pt); return cierra(val) ? { b: Math.hypot(q.x - val.a, q.y), c: Math.hypot(q.x, q.y) } : { c: Math.hypot(q.x, q.y) }; } },
          { id: 'vertice-c', etiqueta: 'vértice C: cambia a', color: 'c-i',
            donde: val => TP().enPx(ladosLibres(val), val.a, 0),
            mover: (pt, val) => ({ a: TP().delPx(ladosLibres(val), pt).x }) },
        ],
        invitaciones: [
          // Segunda auditoría (23 dic): salieron los retos de «lados que no cierren» y «p menos el lado mayor justo cero»,
          // que eran la Predice de la idea 2 (regla 3). La mesa deja armar esos casos, pero no los pide ni los explica.
          { texto: 'Arma un triángulo donde p menos el lado mayor valga 2.',
            logrado: val => cierra(val) && Math.abs(heron(val.a, val.b, val.c).pv - Math.max(val.a, val.b, val.c) - 2) < 1e-9,
            bien: 'Los dos lados menores juntos superan al mayor en 4.' },
          { texto: 'Consigue un área entera con tres lados distintos.',
            logrado: val => { const k = heron(val.a, val.b, val.c), Sv = Math.sqrt(Math.max(0, k.rad));
              return cierra(val) && val.a !== val.b && val.b !== val.c && val.a !== val.c && Math.abs(Sv - Math.round(Sv)) < 1e-9; },
            bien: 'Área entera sin medir ningún ángulo: Herón solo pidió los tres lados.' },
          { texto: 'Con a = 10, busca el área más grande que permite la mesa.',
            logrado: val => val.a === 10 && heron(10, val.b, val.c).rad >= Math.max(...[2, 3, 4, 5, 6, 7, 8].map(x => heron(10, x, 8).rad)) - 1e-9,
            bien: 'Los dos lados más largos dan la mayor área. ¿Y si a fuera más corto?' },
          { texto: 'Guarda dos triángulos con el mismo perímetro y distinta área.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => cierra(p) && cierra(q)
              && p.a + p.b + p.c === q.a + q.b + q.c && Math.abs(heron(p.a, p.b, p.c).rad - heron(q.a, q.b, q.c).rad) > 1e-9)),
            bien: 'El mismo perímetro no fija el área: la forma también cuenta.' },
        ],
      },
      {
        id: 'bisectriz-o-mediana', titulo: 'Bisectriz contra mediana', pieza: 'trig-plano',
        consigna: 'Arrastra el vértice A para cambiar el lado b y el punto D sobre la base. ¿Cuándo se separan la bisectriz y la mediana?',
        controles: [
          { id: 'b', etiqueta: 'b', color: 'c-i', min: 4, max: 12, paso: 0.5, inicio: 5, decimales: 1 },
          { id: 'm', etiqueta: 'm = BD', color: 'c-o', min: 0.5, max: 7.5, paso: 0.25, inicio: 2, decimales: 2 },
        ],
        dibujo: val => ({ datos: cevianaLibre(val), estado: {} }),
        lectura: val => [t, ` ≈ ${f(cevianaT(val.b, val.m))}`, SEP, `bisectriz en ${f(pieBis(val.b))}`, SEP, 'mediana en 4'],
        arrastres: [
          { id: 'vertice-a', etiqueta: 'vértice A: cambia b', color: 'c-i',
            donde: val => { const T = porLados(8, val.b, 5); return TP().enPx(cevianaLibre(val), T.A[0], T.A[1]); },
            mover: (pt, val) => { const q = TP().delPx(cevianaLibre(val), pt); return { b: Math.hypot(q.x - 8, q.y) }; } },
          { id: 'pie-d', etiqueta: 'punto D: cambia m', color: 'c-o',
            donde: val => TP().enPx(cevianaLibre(val), val.m, 0),
            mover: (pt, val) => ({ m: TP().delPx(cevianaLibre(val), pt).x }) },
        ],
        invitaciones: [
          // Segunda auditoría (23 dic): la mesa abre en el isósceles (b = c = 5), donde bisectriz y mediana coinciden, y no
          // dice hacia qué lado se va el pie de la bisectriz: eso es la Predice de la idea 4 (regla 3).
          { texto: 'Separa la bisectriz de la mediana todo lo que deje la mesa.',
            logrado: val => Math.abs(pieBis(val.b) - 4) >= Math.max(Math.abs(pieBis(4) - 4), Math.abs(pieBis(12) - 4)) - 1e-9,
            bien: 'Cuanto más distintos son b y c, más se separan.' },
          // Segunda auditoría (23 dic): con el pie exacto solo se lograba con b = 5 u 11 (con el b de entrada, 7, el pie
          // cae en 3,33 y D avanza de 0,25 en 0,25). Ahora vale la marca de D más cercana al pie, con cualquier b.
          { texto: 'Pon D en el pie de la bisectriz, lo más cerca que puedas.',
            logrado: val => Math.abs(val.m - pieBis(val.b)) <= 0.125 + 1e-9,
            bien: 'Ahí la ceviana AD parte el ángulo A en dos ángulos iguales.' },
          { texto: 'Sin cambiar b, mueve D hasta la ceviana más corta.',
            logrado: val => { const t0 = cevianaT(val.b, val.m);
              // Mínimo de la grilla para ese b: ningún vecino de D (un paso de 0,25 a cada lado) da una ceviana más corta.
              return (val.m - 0.25 < 0.5 - 1e-9 || t0 <= cevianaT(val.b, val.m - 0.25) + 1e-12)
                && (val.m + 0.25 > 7.5 + 1e-9 || t0 <= cevianaT(val.b, val.m + 0.25) + 1e-12); },
            bien: 'La más corta apunta lo más derecho posible a la base: la altura, si cae dentro.' },
          { texto: 'Guarda dos casos con el mismo b, distinto D y cevianas del mismo largo.',
            logrado: (val, guardados) => guardados.some(p => guardados.some(q => p.b === q.b && p.m !== q.m
              && Math.abs(cevianaT(p.b, p.m) - cevianaT(q.b, q.m)) < 1e-9)),
            bien: 'Dos pies a igual distancia de la altura dan cevianas iguales.' },
        ],
      },
    ];
  }

  return {
    unidad: 'trigonometria.areas-y-lineas-notables',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    letras: LETRAS,
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-area.js', '/app/sala/holo-plano.js', '/app/sala/holo-traza.js', '/contenido/escenas/trigonometria/areas-y-lineas-notables.js'],
    glosario: GLOSARIO,
    laboratorio: laboratorioViejo(),
    historia: {
      texto: 'En el año 628, Brahmagupta escribió una regla para el área de un cuadrilátero que hoy sabemos válida solo si sus vértices están en una circunferencia. Es la prima de la fórmula de Herón para triángulos. Al repetirse de libro en libro, esa condición a veces se perdió. Por eso aquí cada fórmula viene con su condición.',
      pregunta: '¿Bastan los cuatro lados para saber el área de un cuadrilátero?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Brahmagupta», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Brahmagupta/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'lados-y-angulo': ['area-dos-lados'],
      'heron-sin-cierre': ['heron-semiangulos'],
      'bisectriz-o-mediana': ['cevianas'],
    },
    ideas: [lal, heronIdea, tresRadios, cevianas, cuadrilatero],
  };
});
