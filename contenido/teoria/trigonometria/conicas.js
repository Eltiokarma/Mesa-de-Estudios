/*
 * Teoría interactiva de «Lugar geométrico y cónicas» (trigonometria.conicas). Contrato: docs/teoria.md; molde:
 * docs/molde-unidad.md. Rehecha el 23 dic 2026 (etapa 20; docs/etapa20/propuesta-trigonometria.conicas.md) desde la
 * investigación docs/investigacion/etapa21/trigonometria.conicas.md. Conserva los cinco ids de antes y suma uno al
 * principio (lugar-geometrico: la mediatriz y la circunferencia). Las cinco Predice de antes son otras: el avance viejo
 * se trata en REHECHAS_E6 de nucleo/avance.js, y el juego de recta-tangente, que cambió de control, en JUEGOS_CAMBIADOS.
 *
 * Reparto con geometria.geometria-analitica (la vecina, que usa la misma escena): allá va la circunferencia como
 * primera curva del plano y la distancia a una recta; aquí, el lugar geométrico como condición, las cuatro cónicas por
 * su definición con distancias, la tangencia por la raíz doble y la clasificación con B² − 4AC tras girar los ejes.
 *
 * Colores (un color por magnitud en las seis ideas): turquesa (i) la primera distancia de la condición (d₁, PF, PF₁, el
 * eje x′); naranja (o) la segunda (d₂, PD, PF₂, el eje y′); violeta (f) lo que fija el tamaño (r, p, a), el punto de
 * contacto y Δ; carmín (h) la distancia c del centro al foco y el ángulo θ del giro, que no salen juntos; b, e y las
 * curvas van en tinta. Verde no se usa en las ideas (va junto al naranja). Las mesas del laboratorio usan la misma
 * tabla (24 dic 2026, decisión de Karma): solo cambiaron sus colores; ids, controles, retos y lecturas siguen igual.
 * Segunda auditoría (24 dic): en las mesas 2D las curvas pasan a tinta (iban en carmín, el color de c), la recta que se
 * mueve en «Recta contra parábola» va en carmín como la regla de la idea 5 y su corte se llama n (el id del control
 * sigue siendo k).
 *
 * Errores: los códigos de la investigación (D-*, S-*, H-*); los que llevan H son hipótesis de distractor, sin medir.
 * Toda cónica que sale de un generador existe: a > c en la elipse, b real en la hipérbola, radio positivo, el foco del
 * lado hacia el que abre la parábola y la directriz del otro (la prueba propia lo mira en 400 semillas).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // nucleo/dandelin3d.js calcula las esferas, los focos y las distancias de la mesa 3D «Las esferas del cono» (Mesa 5).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/conicas/motor.js'), require('../../../nucleo/dandelin3d.js'))
    : fabrica(root.Kit, root.MotorConicas, root.Dandelin3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MCo, DD) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  // Fichas de color de las mesas del laboratorio: los mismos colores que en la teoría (TOKC, más abajo; 24 dic 2026).
  // b y e van en tinta, sin ficha.
  const PF = { v: 'c-i', t: 'PF' }, PF1 = { sub: [{ v: 'c-i', t: 'PF' }, '1'] }, PF2 = { sub: [{ v: 'c-o', t: 'PF' }, '2'] }, PD = { v: 'c-o', t: 'PD' };
  const p = { v: 'c-f', t: 'p' }, b = 'b', LA = { v: 'c-f', t: 'a' }, LC = { v: 'c-h', t: 'c' }, DOSA = { v: 'c-f', t: '2a' }, DELTA = { v: 'c-f', t: 'Δ' };
  // La pieza 3D de Dandelin pinta por omisión PF₂, PD y F₂ en verde y 2a en naranja: la mesa le pide los de la teoría.
  const COLORES_DANDELIN = { 'c-d': 'c-o', 'c-o': 'c-f', directriz: 'tinta' };
  const RAD = Math.PI / 180;
  const sen = g => Math.sin(g * RAD), cos = g => Math.cos(g * RAD);
  const SEP = '   ·   ';
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de la pieza (la misma en trig-plano y trig-conica).
  const TP = () => Kit.piezas['trig-plano'];
  const gr = r => r / RAD;
  const curva = (fn, t0, t1, n = 120) => Array.from({ length: n + 1 }, (_, i) => fn(t0 + (t1 - t0) * i / n));
  const par = (x, y) => `(${f(x)}; ${f(y)})`;
  const angExc = (u, v) => { const g = gr(Math.atan2(v, u)); return g < 0 ? g + 360 : g; };
  const PX = { puntos: curva(x => [x, x * x / 4], -4, 5.6), color: 'tinta' };
  const PZ = 'trig-conica';

  // ---------- Colores: un color fijo por magnitud ----------
  const COLORES = { 'la primera distancia (d₁, PF, PF₁, x′)': 'i', 'la segunda distancia (d₂, PD, PF₂, y′)': 'o', 'el tamaño (r, p, a), el contacto y Δ': 'f', 'c y el ángulo de giro θ': 'h' };
  const TOKC = { 'PF₁': 'i', 'PF₂': 'o', PF: 'i', PD: 'o', 'd₁': 'i', 'd₂': 'o', a: 'f', r: 'f', p: 'f', c: 'h', 'θ': 'h', 'Δ': 'f', I: 'f', 'x′': 'i', 'y′': 'o' };
  const ficha = t => ({ v: `c-${TOKC[t]}`, t });
  // C('…') y EC('…') → partes de nucleo/ecuacion.js: √( ) con su techo, {a¦b} como fracción y cada letra con su color.
  // En la ecuación se colorean las letras de TOKC sueltas; en la prosa, solo las distancias (PF, d₁…) y la letra que va
  // marcada con $ ($a, $c), para no pintar la «a» que es preposición.
  const BASE = '√\\(((?:[^()]|\\([^()]*\\))+)\\)|\\{((?:[^{}¦]|\\{[^{}]*\\})+)¦([^{}¦]+)\\}';
  const NL = '(?<![A-Za-zÀ-ÿ])';
  const ECUACION = new RegExp(`${BASE}|(PF[₁₂]?|PD|d[₁₂]|[xy]′|Δ|θ|${NL}[acrI](?![A-Za-zÀ-ÿ′(])|${NL}p(?=[xy]|[^A-Za-zÀ-ÿ′(]|$))`, 'g');
  const PROSA = new RegExp(`${BASE}|(PF[₁₂]?|PD|d[₁₂]|Δ(?![A-Za-zÀ-ÿ])|\\$[A-Za-zθ][′]?)`, 'g');
  function parte(t, patron) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(patron)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      if (m[1] !== undefined) out.push({ raiz: parte(m[1], patron) });
      else if (m[2] !== undefined) out.push({ frac: [parte(m[2], patron), parte(m[3], patron)] });
      else { const k = m[4].replace('$', ''); out.push(TOKC[k] ? ficha(k) : k); }
      i = m.index + m[0].length;
    }
    if (i < t.length) out.push(t.slice(i));
    return out;
  }
  const C = t => parte(t, PROSA);
  const EC = (...l) => l.flatMap((e, i) => (i ? [SEP] : []).concat(parte(e, ECUACION)));

  // ---------- Números y escritura ----------
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.noCero = (lo, hi) => { let v = 0; while (!v) v = r.ent(lo, hi); return v; };
    r.uno = l => l[Math.floor(r() * l.length)];
    r.signo = () => (r() < 0.5 ? -1 : 1);
    return r;
  }
  const mcd = (u, v) => (v ? mcd(v, u % v) : Math.abs(u));
  const pz = v => (v < 0 ? `(${f(v)})` : f(v));                                      // un negativo, entre paréntesis
  const mas = v => (v ? ` ${v < 0 ? '−' : '+'} ${f(Math.abs(v))}` : '');              // «+ 3», «− 3» o nada
  // (x − 3)², (y + 2)² o x²: la coordenada del centro se resta con su signo.
  const cuad = (l, h) => (h ? `(${l}${mas(-h)})²` : `${l}²`);
  const ecCirc = (h, k, r2) => `${cuad('x', h)} + ${cuad('y', k)} = ${f(r2)}`;
  const frac = (u, v) => { const g = mcd(u, v) || 1, s = v < 0 ? -1 : 1, x = s * u / g, y = s * v / g; return y === 1 ? f(x) : `${f(x)}/${f(y)}`; };
  // «3x», «x», «−x»: un coeficiente entero delante de una letra.
  const coef = (v, l) => (v === 1 ? l : v === -1 ? `−${l}` : `${f(v)}${l}`);
  // Una suma de términos con sus signos: [[3, 'x²'], [−2, 'xy'], [5, '']] → «3x² − 2xy + 5».
  function suma(ts) {
    const l = ts.filter(t => t[0]);
    if (!l.length) return '0';
    return l.map(([v, s], i) => { const ab = Math.abs(v), cuerpo = s ? (ab === 1 ? s : `${f(ab)}${s}`) : f(ab); return i ? ` ${v < 0 ? '−' : '+'} ${cuerpo}` : `${v < 0 ? '−' : ''}${cuerpo}`; }).join('');
  }
  // Ax + By = C con enteros primos entre sí y el primer coeficiente positivo.
  function rectaGen(A, B, D) { const g = mcd(mcd(A, B), D) || 1, s = A < 0 || (A === 0 && B < 0) ? -1 : 1; return `${suma([[s * A / g, 'x'], [s * B / g, 'y']])} = ${f(s * D / g)}`; }
  function raiz(n) { let k = 1, r = n; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; r = n / (i * i); break; } return r === 1 ? f(k) : `${k === 1 ? '' : f(k)}√${r}`; }

  // ---------- Opciones y casos ----------
  // mal(id, texto, error, bien, pero): la explicación empieza por lo que el alumno hizo bien, dice por qué falla y termina
  // en el valor de esa opción. «pero» dice a veces el paso correcto: por eso el cierre nombra el tropiezo y no dice «así
  // sale», que se leía como si el paso correcto diera la opción mala (auditoría, 24 dic).
  const mal = (id, texto, error, bien, pero) => ({ id, texto, error, siFuera: `Bien ${bien}. Pero ${pero}. Con ese tropiezo sale ${texto}.` });
  function opciones(correcta, ...l) {
    const vistos = new Set(), out = [];
    for (const o of [{ id: 'c', texto: correcta, correcta: true }, ...l]) {
      if (!o || vistos.has(o.texto) || /NaN|undefined|Infinity/.test(o.texto)) continue;
      vistos.add(o.texto); out.push(o);
    }
    return out.slice(0, 4);
  }
  const P = (tipo, texto, ...ec) => Object.assign({ tipo, texto: C(texto) }, ec.length ? { ecuacion: EC(...ec) } : {});
  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos; la semilla de «Así se resuelve» va + 900. _v guarda los
  // números del caso para la prueba propia, que rehace la respuesta por otro camino.
  // «Ahora tú» y «Así se resuelve» no comparten casos: cada uno toma solo los enunciados de su paridad (suma de códigos).
  const paridad = t => { let h = 0; for (const ch of t) h = (h * 31 + ch.codePointAt(0)) % 1000003; return h % 2; };
  const buenCaso = (tipo, r, par = null) => { for (let i = 0; i < 600; i++) { const c = tipo(r); if (c && c.ops.length === 4 && (par === null || paridad(c.pregunta) === par)) return c; } throw new Error(`${tipo.name}: no salieron cuatro opciones distintas`); };
  const conVariante = (r, TIPOS, s) => Object.assign(r, { variante: Math.floor(s / TIPOS.length) % 5 });
  function ahoraCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 17), TIPOS, s), 0);
    return { pregunta: C(c.pregunta), datos: c.datos, opciones: c.ops, solucion: Object.assign({ texto: C(c.sol[0]), ecuacion: EC(...c.sol.slice(1)) }, c.dib ? { dibujo: c.dib } : {}), _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 900), TIPOS, s), 1);
    const pasos = c.pasos.slice(); if (c.dib) pasos[pasos.length - 1] = Object.assign({}, pasos[pasos.length - 1], { dibujo: c.dib });
    return { enunciado: C(c.pregunta), datos: c.datos, pasos, respuesta: [c.resp], _v: c._v };
  }

  // ---------- Ejemplos ----------
  // ej(nivel, título, enunciado, datos, pasos, respuesta, extra); pasos = [[texto, ecuación, …], …]. En nivel 3, extra.alt son
  // las cinco alternativas y la respuesta se dice por su valor.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(C(enunciado)), datos },
    extra.alt ? { alternativas: extra.alt } : {}, extra.figura ? { figura: extra.figura } : {},
    { solucion: pasos.map(q => Object.assign({ texto: C(q[0]) }, q.length > 1 ? { ecuacion: EC(...q.slice(1)) } : {})), respuesta: [respuesta] });
  // alt(correcta, lugar, […cuatro]): las cinco alternativas del nivel 3 con la correcta en el lugar pedido (0 = A).
  const alt = (c, k, o) => { const l = o.slice(); l.splice(k, 0, c); return l; };

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DAT = {
    dist: 'Distancia entre dos puntos: √((resta de las x)² + (resta de las y)²)',
    circ: 'Circunferencia de centro (h; k) y radio r: (x − h)² + (y − k)² = r²',
    medio: 'Punto medio: la mitad de la suma de las x, y la mitad de la suma de las y',
    perp: 'Las pendientes de dos rectas perpendiculares, multiplicadas, dan −1',
    cuadrado: 'x² − 6x = (x − 3)² − 9: así se completa el cuadrado',
    parab: 'Parábola de vértice (0; 0) y foco (0; p): x² = 4py, con directriz y = −p; con foco (p; 0): y² = 4px',
    pfpd: 'En la parábola, la distancia al foco es igual a la distancia a la directriz',
    lado: 'El lado recto de una parábola mide 4|p|',
    elipse: 'Elipse con centro en el origen: x²/a² + y²/b² = 1 o x²/b² + y²/a² = 1, con a el semieje mayor',
    bac: 'En la elipse, b² = a² − c²',
    suma: 'En la elipse, PF₁ + PF₂ = 2a',
    exc: 'Excentricidad: e = c/a',
    hip: 'Hipérbola con focos en el eje x: x²/a² − y²/b² = 1',
    cab: 'En la hipérbola, c² = a² + b²',
    dif: 'En la hipérbola, |PF₁ − PF₂| = 2a',
    asin: 'Asíntotas de x²/a² − y²/b² = 1: y = (b/a)x e y = −(b/a)x',
    disc: 'En ax² + bx + c = 0, el discriminante es Δ = b² − 4ac; hay una raíz doble si Δ = 0',
    sust: 'Para cortar una recta con una curva, se reemplaza la recta en la ecuación de la curva',
    drecta: 'Distancia de (0; 0) a la recta Ax + By = C: |C| ÷ √(A² + B²)',
    gen: 'En la ecuación general, A acompaña a x², B a xy y C a y²',
    clase: 'Con I = B² − 4AC: si I < 0, elipse; si I = 0, parábola; si I > 0, hipérbola (si no es degenerada)',
    giro: 'El giro que quita el término xy cumple tan 2θ = B/(A − C); si A = C, θ = 45°',
    g45: 'Con un giro de 45°: x² + y² = x′² + y′² y xy = (x′² − y′²)/2',
  };

  // ---------- Figuras: cada curva sale de su ecuación, a la escala de trig-plano (la misma en x y en y) ----------
  const FIG = datos => ({ pieza: PZ, datos, estado: {} });
  const V = (x0, x1, y0, y1) => ({ x: [x0, x1], y: [y0, y1] });
  // Puntos de cada curva con su ecuación (ec) al lado: la prueba propia comprueba que cada punto la cumple.
  const circ = (h, k, r, o = {}) => Object.assign({ puntos: curva(t => [h + r * Math.cos(t), k + r * Math.sin(t)], 0, 2 * Math.PI, 160), color: 'tinta', ec: { tipo: 'circ', h, k, r } }, o);
  const elip = (h, k, a, bb, vertical, o = {}) => Object.assign({ puntos: curva(t => (vertical ? [h + bb * Math.cos(t), k + a * Math.sin(t)] : [h + a * Math.cos(t), k + bb * Math.sin(t)]), 0, 2 * Math.PI, 160), color: 'tinta', ec: { tipo: 'elip', h, k, a, b: bb, vertical } }, o);
  // Parábola x² = 4py (eje 'y') o y² = 4px (eje 'x'), entre −L y L sobre el otro eje.
  const parab = (pp, eje, L, o = {}) => Object.assign({ puntos: curva(s => (eje === 'y' ? [s, s * s / (4 * pp)] : [s * s / (4 * pp), s]), -L, L, 120), color: 'tinta', ec: { tipo: 'parab', p: pp, eje } }, o);
  // Hipérbola x²/a² − y²/b² = 1 (o la vertical), las dos ramas hasta |t| = T.
  const hiper = (a, bb, vertical, T, o = {}) => {
    const rama = s => curva(t => { const u = s * a * Math.cosh(t), v = bb * Math.sinh(t); return vertical ? [v, u] : [u, v]; }, -T, T, 100);
    return Object.assign({ puntos: [...rama(1), null, ...rama(-1)], color: 'tinta', ec: { tipo: 'hip', a, b: bb, vertical } }, o);
  };
  // Una curva dada por sus puntos (girada): la ecuación general Ax² + Bxy + Cy² + Dx + Ey + G = 0 va en ec.
  const general = (puntos, A, B, Cc, D, E, G, o = {}) => Object.assign({ puntos, color: 'tinta', ec: { tipo: 'gen', A, B, C: Cc, D, E, G } }, o);
  // La recta y = mx + n recortada a la ventana (o la vertical x = k), como segmento.
  function recta(m, n, v, o = {}) {
    if (m === Infinity) return Object.assign({ de: [n, v.y[0]], a: [n, v.y[1]] }, o);
    let x0 = v.x[0], x1 = v.x[1];
    if (Math.abs(m) > 1e-12) { const ya = (v.y[0] - n) / m, yb = (v.y[1] - n) / m; x0 = Math.max(x0, Math.min(ya, yb)); x1 = Math.min(x1, Math.max(ya, yb)); }
    return Object.assign({ de: [x0, m * x0 + n], a: [x1, m * x1 + n] }, o);
  }


  // ---------- Idea 1: el lugar geométrico y la circunferencia ----------
  // Cambia: la tiza P · Permanece: la estaca (1; 2) y la cuerda de 5 · Progresa: la distancia de P a la estaca · Se reserva:
  // la ecuación con la estaca en otro lugar, con una coordenada negativa (la predicción) · Debe verse: el borde es el
  // conjunto de los puntos a distancia 5, y solo de ellos.
  const ESTACA = [1, 2], CUERDA = 5;
  const VJ1 = V(-4.5, 6.5, -3.5, 7.5);
  function jardin(v) {
    const d2 = (v.x - ESTACA[0]) ** 2 + (v.y - ESTACA[1]) ** 2, borde = d2 === CUERDA * CUERDA;
    return {
      ventana: VJ1, numeros: 1,
      curvas: [circ(ESTACA[0], ESTACA[1], CUERDA, { discontinua: true })],
      segmentos: [{ de: ESTACA, a: [v.x, v.y], color: 'f', rotulo: 'd' }],
      puntos: [{ x: v.x, y: v.y, color: borde ? 'f' : undefined, rotulo: 'P', lado: v.x >= ESTACA[0] ? 'se' : 'so' }],
      // El rótulo de la estaca va del lado contrario a P, para que la cuerda no lo cruce.
      rotulos: [{ x: ESTACA[0] + (v.x > ESTACA[0] ? -0.45 : 0.45), y: ESTACA[1] + (v.y > ESTACA[1] ? -0.85 : 0.55), texto: '(1; 2)', ancla: v.x > ESTACA[0] ? 'end' : 'start' }],
      // La tiza se oculta pegada a la estaca (a 1,5 o menos): ahí taparía su cabeza, y P sigue a la vista.
      objetos: [{ tipo: 'estaca', x: ESTACA[0], y: ESTACA[1] }, ...(Math.hypot(v.x - ESTACA[0], v.y - ESTACA[1]) > 1.5 ? [{ tipo: 'tiza', x: v.x, y: v.y }] : [])],
      alt: `Estaca en (1; 2), cuerda de 5 y tiza en P${par(v.x, v.y)}, a ${f(Math.sqrt(d2))} de la estaca`,
    };
  }
  // ecCaso: el centro (h; k), un punto del borde y su ecuación; los radios salen de ternas pitagóricas.
  const TERNAS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17]];
  const CTX_C = [['Una jardinera clava la estaca en', 'y estira la cuerda hasta', 'm'], ['El centro de una pileta circular está en', 'y su borde pasa por', 'm'], ['Una antena está en', 'y su señal llega justo hasta', 'km'], ['El pivote de un aspersor está en', 'y el chorro moja justo', 'm'], ['El centro de una rueda dibujada está en', 'y su borde pasa por', 'cm']];
  function casoEcuacion(r) {
    const c = CTX_C[r.variante], [u, w, rr] = r.uno(TERNAS), h = r.noCero(-6, 6), k = r.noCero(-6, 6), Pp = [h + r.signo() * u, k + r.signo() * w];
    const ec = ecCirc(h, k, rr * rr);
    return { pregunta: `${c[0]} (${f(h)}; ${f(k)}) ${c[1]} ${par(...Pp)}, con las coordenadas en ${c[2]}. ¿Qué ecuación cumplen todos los puntos del borde?`, datos: [DAT.dist],
      ops: opciones(ec,
        mal('signo', ecCirc(-h, -k, rr * rr), 'H-SIGNO', 'elevar al cuadrado las dos restas', `cada coordenada del centro se resta con su signo: x − (${f(h)}) e y − (${f(k)})`),
        mal('radio', ecCirc(h, k, rr), 'H-RADIO', `hallar que el radio mide ${f(rr)}`, 'la ecuación iguala el cuadrado de la distancia, y falta elevar el radio al cuadrado'),
        mal('origen', `x² + y² = ${f(rr * rr)}`, 'S-INVAR', 'hallar el cuadrado del radio', 'esa circunferencia tiene el centro en el origen, y aquí el centro está en otro lugar')),
      sol: ['El radio es la distancia del centro al punto, y la ecuación iguala los cuadrados.', `r² = ${f(u)}² + ${f(w)}² = ${f(rr * rr)}`, ec],
      pasos: [P('pide', 'Piden la ecuación de la circunferencia: la condición que cumple cada punto del borde.'), P('datos', `El centro es (${f(h)}; ${f(k)}) y el radio es la distancia del centro al punto ${par(...Pp)}.`, `r² = ${f(u)}² + ${f(w)}² = ${f(rr * rr)}`),
        P('regla', 'Un punto (x; y) del borde está a distancia r del centro. Se eleva al cuadrado para quitar la raíz.', '(x − h)² + (y − k)² = r²'), P('cuentas', 'Cada coordenada del centro se resta con su signo.', ec),
        P('sentido', `Compruebo con el punto dado: ${f(u)}² + ${f(w)}² = ${f(rr * rr)}. Cumple.`)],
      resp: ec, _v: { tipo: 'ecuacion', h, k, P: Pp } };
  }
  // completar: x² + y² + Dx + Ey + G = 0 con D y E pares; centro (−D/2; −E/2) y r² = h² + k² − G.
  function casoCompletar(r) {
    const [u, w, rr] = r.uno(TERNAS.concat([[0, 3, 3], [0, 4, 4], [0, 6, 6], [0, 7, 7]])), h = r.noCero(-6, 6), k = r.noCero(-6, 6), D = -2 * h, E = -2 * k, G = h * h + k * k - rr * rr;
    if (u === 0 && w === 0) return null;
    const ec = `${suma([[1, 'x²'], [1, 'y²'], [D, 'x'], [E, 'y'], [G, '']])} = 0`, t = (x, y, z) => `centro (${f(x)}; ${f(y)}), radio ${z}`, bien = t(h, k, f(rr));
    const otroG = h * h + k * k + G;
    return { pregunta: `¿Cuál es el centro y cuál el radio de la circunferencia ${ec}?`, datos: [DAT.cuadrado, DAT.circ],
      ops: opciones(bien,
        mal('signo', t(-h, -k, f(rr)), 'H-SIGNO', 'completar los dos cuadrados', `el centro tiene el signo contrario al número que acompaña a x y a y: ${f(D)}x da x = ${f(h)}`),
        mal('cuadrado', t(h, k, f(rr * rr)), 'H-RADIO', `hallar ${f(rr * rr)} al otro lado`, 'ese número es r², y el radio es su raíz'),
        otroG > 0 ? mal('g', t(h, k, Number.isInteger(Math.sqrt(otroG)) ? f(Math.sqrt(otroG)) : raiz(otroG)), 'CC-G', 'sumar los cuadrados que se completan', `${f(G)} pasa al otro lado con el signo cambiado`)
          // Con el signo de G cambiado, el lado derecho no siempre es positivo (salía «radio √-15»): ahí va otro error real.
          : mal('mitad', t(2 * h, 2 * k, f(rr)), 'H-MITAD', 'hallar el radio', `el centro sale de dividir entre −2 el número que acompaña a x: ${f(D)} ÷ (−2) = ${f(h)}`)),
      sol: ['Se completan los dos cuadrados y se pasa el número suelto al otro lado.', `${cuad('x', h)} + ${cuad('y', k)} = ${f(h * h)} + ${f(k * k)}${mas(-G)} = ${f(rr * rr)}`, `r = √(${f(rr * rr)}) = ${f(rr)}`],
      pasos: [P('pide', 'Piden el centro y el radio: hay que llevar la ecuación a la forma con los dos cuadrados.'), P('datos', 'Agrupo los términos de x y los de y.', `${suma([[1, 'x²'], [D, 'x']])} + ${suma([[1, 'y²'], [E, 'y']])} = ${f(-G)}`),
        P('regla', `Para completar el cuadrado se suma el cuadrado de la mitad del número que acompaña a la letra: ${f(h * h)} para x y ${f(k * k)} para y, a los dos lados.`, `${cuad('x', h)} + ${cuad('y', k)} = ${f(-G)} + ${f(h * h)} + ${f(k * k)}`),
        P('cuentas', 'El lado derecho es el cuadrado del radio.', `r² = ${f(rr * rr)}`, `r = ${f(rr)}`), P('sentido', `El centro (${f(h)}; ${f(k)}) tiene los signos contrarios a ${f(D)} y ${f(E)}, divididos entre 2. El radio es positivo.`)],
      resp: bien, _v: { tipo: 'completar', D, E, G } };
  }
  const raizTxt = n => (n > 0 ? raiz(n) : 'imposible');
  // mediatriz: M y N con restas pares; la recta de los puntos a igual distancia de los dos.
  function casoMediatriz(r) {
    const M = [r.ent(-6, 4), r.ent(-6, 4)], N = [M[0] + 2 * r.ent(1, 4), M[1] + r.signo() * 2 * r.ent(1, 4)], Q = [(M[0] + N[0]) / 2, (M[1] + N[1]) / 2], dx = N[0] - M[0], dy = N[1] - M[1];
    const ec = rectaGen(dx, dy, dx * Q[0] + dy * Q[1]);
    return { pregunta: `Un punto P está siempre a la misma distancia de M${par(...M)} que de N${par(...N)}. ¿Qué recta recorre P?`, datos: [DAT.medio, DAT.perp],
      ops: opciones(ec,
        mal('paralela', rectaGen(dy, -dx, dy * Q[0] - dx * Q[1]), 'H-PERP', 'pasar por el punto medio', 'esa recta va en la dirección de MN, y la mediatriz es perpendicular a MN'),
        mal('por-m', rectaGen(dx, dy, dx * M[0] + dy * M[1]), 'H-MITAD', 'trazar la perpendicular a MN', 'pasa por M, y tiene que pasar por el punto medio de MN'),
        mal('suma', rectaGen(dx, dy, dx * (M[0] + N[0]) + dy * (M[1] + N[1])), 'H-MITAD', 'trazar la perpendicular a MN', 'se usó la suma de las coordenadas sin dividirla entre 2')),
      sol: ['La mediatriz pasa por el punto medio de MN y es perpendicular a MN.', `Punto medio: ${par(...Q)}`, ec],
      pasos: [P('pide', 'Piden el lugar de los puntos que están a igual distancia de M y de N: la mediatriz de MN.'), P('datos', 'El punto medio de MN está en ese lugar.', `(${f(M[0])} + ${pz(N[0])}) ÷ 2 = ${f(Q[0])}`, `(${f(M[1])} + ${pz(N[1])}) ÷ 2 = ${f(Q[1])}`),
        P('regla', 'Se igualan los cuadrados de las dos distancias: los términos x² e y² se van y queda una recta.', `(x − ${pz(M[0])})² + (y − ${pz(M[1])})² = (x − ${pz(N[0])})² + (y − ${pz(N[1])})²`),
        P('cuentas', 'Al desarrollar y simplificar, queda la ecuación de la recta.', ec), P('sentido', `Compruebo: el punto medio ${par(...Q)} cumple la ecuación.`)],
      resp: ec, _v: { tipo: 'mediatriz', M, N } };
  }
  const TIPOS1 = [casoEcuacion, casoCompletar, casoMediatriz];
  const EJEMPLOS_1 = [
    ej(1, 'Centro y radio', '¿Cuál es el centro y cuál es el radio de (x − 2)² + (y + 5)² = 49?', [DAT.circ], [['Cada coordenada del centro tiene el signo contrario al número que la acompaña. El radio es la raíz de 49.', 'h = 2', 'k = −5', 'r = √(49) = 7']], 'centro (2; −5) y radio 7'),
    ej(1, 'Con el centro en el origen', 'Escribe la ecuación de la circunferencia de centro (0; 0) y radio 6.', [DAT.circ], [['Con h = 0 y k = 0, las restas quedan como x e y.', 'x² + y² = 6²', 'x² + y² = 36']], 'x² + y² = 36'),
    ej(1, '¿Está en el borde?', '¿El punto (5; 1) está sobre la circunferencia (x − 1)² + (y + 2)² = 25?', [DAT.circ], [['Se reemplaza el punto en la ecuación.', '(5 − 1)² + (1 + 2)² = 16 + 9 = 25'], ['Da 25, así que el punto cumple.']], 'sí, está en el borde'),
    ej(1, 'Igual de lejos', '¿Qué recta forman los puntos que están a la misma distancia de (2; 0) y de (8; 0)?', [DAT.medio], [['Es la mediatriz del segmento: pasa por el punto medio, (5; 0), y es perpendicular al eje x.', 'x = 5']], 'la recta x = 5'),
    ej(1, 'Un radio imposible', '¿Qué puntos cumplen (x − 1)² + y² = −4?', [DAT.circ], [['Un cuadrado nunca es negativo, así que la suma de dos cuadrados tampoco.'], ['Ningún punto da −4: la ecuación no describe una curva.']], 'ningún punto'),
    ej(2, 'Por un punto dado', 'Una circunferencia tiene centro (−2; 3) y pasa por (4; 11). ¿Cuál es su ecuación?', [DAT.dist, DAT.circ], [['El radio es la distancia del centro al punto.', 'r² = (4 − (−2))² + (11 − 3)²', 'r² = 36 + 64 = 100'], ['Cada coordenada del centro se resta con su signo.', '(x + 2)² + (y − 3)² = 100']], '(x + 2)² + (y − 3)² = 100'),
    ej(2, 'Completar los cuadrados', '¿Cuál es el centro y cuál el radio de x² + y² − 6x + 4y − 12 = 0?', [DAT.cuadrado, DAT.circ], [['Se completa un cuadrado con las x y otro con las y.', 'x² − 6x = (x − 3)² − 9', 'y² + 4y = (y + 2)² − 4'], ['El número suelto pasa al otro lado.', '(x − 3)² + (y + 2)² = 12 + 9 + 4 = 25']], 'centro (3; −2) y radio 5'),
    ej(2, 'Con el diámetro', 'Los extremos de un diámetro son (−1; 2) y (7; 8). ¿Cuál es la ecuación de la circunferencia?', [DAT.medio, DAT.dist], [['El centro es el punto medio del diámetro.', '((−1 + 7) ÷ 2; (2 + 8) ÷ 2) = (3; 5)'], ['El radio es la mitad del diámetro.', 'Diámetro: √(8² + 6²) = 10', 'r = 5'], ['Se arma la ecuación.', '(x − 3)² + (y − 5)² = 25']], '(x − 3)² + (y − 5)² = 25'),
    ej(2, 'La mediatriz', '¿Cuál es la ecuación de la mediatriz del segmento que va de (0; 0) a (6; 4)?', [DAT.dist], [['Los puntos de la mediatriz están a igual distancia de los dos extremos.', 'x² + y² = (x − 6)² + (y − 4)²'], ['Los cuadrados x² e y² se van de los dos lados.', '0 = −12x + 36 − 8y + 16', '3x + 2y = 13']], '3x + 2y = 13'),
    ej(2, 'Tocando un eje', 'Una circunferencia tiene centro (4; −3) y toca al eje x en un solo punto. ¿Cuál es su ecuación?', [DAT.circ], [['El punto más alto del borde está en el eje x, así que el radio es la distancia del centro a ese eje.', 'r = 3'], ['Se arma la ecuación.', '(x − 4)² + (y + 3)² = 9']], '(x − 4)² + (y + 3)² = 9'),
    ej(3, 'El número que falta', 'La ecuación x² + y² + 8x − 2y + n = 0 describe una circunferencia de radio 3. ¿Cuánto vale n?', [DAT.cuadrado], [['Se completan los dos cuadrados.', '(x + 4)² + (y − 1)² = 16 + 1 − n', '17 − n = 3²'], ['Se despeja n.', 'n = 17 − 9 = 8'],
      ['El 14 iguala 17 − n al radio y no a su cuadrado, el 26 suma 9 en lugar de restarlo, el 17 olvida el radio y el −8 cambia el signo al despejar.']], '8', { alt: alt('8', 2, ['14', '26', '17', '−8']) }),
    ej(3, 'Tres puntos del borde', 'Una circunferencia pasa por (0; 0), (8; 0) y (0; 6). ¿Cuánto mide su radio?', [DAT.dist, DAT.medio, 'Un ángulo inscrito recto se apoya en un diámetro'], [['El ángulo en (0; 0) es recto, así que el segmento de (8; 0) a (0; 6) es un diámetro.', '√(8² + 6²) = 10'], ['El radio es la mitad.', 'r = 5'],
      ['El 10 es el diámetro y el 25 es r². El 7 promedia 8 y 6, y el 4 es la mitad de 8.']], '5', { alt: alt('5', 0, ['10', '25', '7', '4']) }),
    ej(3, 'Dos condiciones a la vez', 'Un punto está a 5 del origen y a la misma distancia de (0; 0) que de (0; 8). ¿Cuáles son los dos puntos posibles?', [DAT.circ, DAT.medio], [['Por la segunda condición, el punto está en la mediatriz, la recta y = 4.', 'y = 4'], ['Por la primera, está en x² + y² = 25.', 'x² + 16 = 25', 'x = 3 o x = −3'],
      ['(4; 3) y (−4; 3) cambian x por y. (3; 4) y (3; −4) dejan la x fija. (0; 4) y (0; −4) no están a 5 del origen, y (5; 4) y (−5; 4) están a √41.']], '(3; 4) y (−3; 4)', { alt: alt('(3; 4) y (−3; 4)', 3, ['(4; 3) y (−4; 3)', '(3; 4) y (3; −4)', '(0; 4) y (0; −4)', '(5; 4) y (−5; 4)']) }),
    ej(3, 'Lo más lejos posible', '¿Cuál es la mayor distancia entre el punto (10; 8) y un punto de la circunferencia (x − 2)² + (y − 2)² = 9?', [DAT.dist], [['El centro es (2; 2) y el radio, 3. Del punto (10; 8) al centro hay 10 − 2 = 8 a lo ancho y 8 − 2 = 6 a lo alto.', '√(8² + 6²) = 10'], ['El punto más lejano está al otro lado del centro: se suma el radio.', '10 + 3 = 13'],
      ['El 7 es la menor distancia, 10 − 3. El 10 llega solo al centro, el 19 suma el cuadrado del radio y el 17 suma los catetos 8 y 6 en vez de usar la distancia, y le suma el radio.']], '13', { alt: alt('13', 1, ['7', '10', '19', '17']) }),
    ej(3, 'La mediatriz corta un eje', 'La mediatriz del segmento que va de (1; 2) a (5; 6) corta al eje x. ¿En qué punto?', [DAT.medio, DAT.perp], [['La mediatriz pasa por el punto medio, (3; 4), con pendiente −1, perpendicular a la pendiente 1 del segmento.', 'y − 4 = −(x − 3)', 'y = −x + 7'], ['En el eje x, y vale 0.', '0 = −x + 7', 'x = 7'],
      ['El (3; 0) copia la x del punto medio. El (0; 7) es el corte con el eje y. El (−1; 0) usa la pendiente 1 del segmento sin cambiarla, y el (3; 4) es el punto medio.']], '(7; 0)', { alt: alt('(7; 0)', 4, ['(3; 0)', '(0; 7)', '(−1; 0)', '(3; 4)']) }),
  ];
  // «En el mundo» 1. CIJ, sentencia del 27 ene 2014 (resumen oficial y ASIL, abiertos el 23 dic 2026): el límite sigue el
  // paralelo hasta el punto A, a 80 millas marinas, y desde ahí una línea equidistante hasta el punto B.
  const MUNDO_1 = {
    hecho: 'La frontera marítima con Chile sigue puntos equidistantes',
    parrafos: ['El 27 de enero de 2014, la Corte Internacional de Justicia fijó el límite marítimo entre el Perú y Chile. Desde la costa, la frontera sigue un paralelo hasta las 80 millas marinas, y desde ahí continúa por una línea equidistante, que se aleja hacia el suroeste.',
      'Cada punto de esa línea está a la misma distancia de la costa peruana que de la chilena, así que la línea es un lugar geométrico. Si solo contaran dos puntos de la costa, la línea equidistante sería la mediatriz del segmento que los une.'],
    pregunta: { texto: 'Supón que solo cuentan dos puntos de costa, M(−4; 0) y N(4; 6), con las distancias en millas marinas. ¿Cuál de estos puntos está en su línea equidistante?',
      opciones: [{ id: 'c', texto: '(3; −1)', correcta: true },
        { id: 'origen', texto: '(0; 0)', error: 'D-LUGAR', siFuera: 'Bien buscar un punto entre las dos costas. Pero (0; 0) está a 4 millas de M y a √52, unas 7,2 millas, de N: no es equidistante.' },
        { id: 'debajo', texto: '(4; 0)', error: 'D-DIST', siFuera: 'Bien buscar un punto lejos de los dos. Pero (4; 0) está a 8 millas de M y a 6 de N: queda más cerca de N.' }],
      porque: 'De (3; −1) a M hay √(7² + 1²) = √50, y a N, √(1² + 7²) = √50: las dos distancias son iguales.' },
    fuente: 'Corte Internacional de Justicia, sentencia del 27 de enero de 2014, Controversia marítima (Perú c. Chile).',
    voz: 'Una frontera en el mar también puede ser un lugar geométrico.',
  };
  const lugarGeometrico = {
    id: 'lugar-geometrico',
    titulo: 'La cuerda dibuja una circunferencia',
    pregunta: '¿Cómo se pasa de una condición sobre distancias a una ecuación?',
    temas: ['Lugar geométrico'],
    pieza: PZ,
    aprendizaje: 'Un lugar geométrico reúne los puntos que cumplen una condición; estar a la distancia r de un centro da una circunferencia.',
    actividad: 'Mover la tiza de una jardinera atada a una estaca y ver qué puntos alcanza.',
    lee: { tarjetas: [
      { titulo: 'Una condición, muchos puntos', texto: 'Un lugar geométrico es el conjunto de todos los puntos que cumplen una condición, y de ningún otro. Si la condición es estar a la misma distancia de dos puntos M y N, el lugar es la mediatriz de MN, la recta perpendicular que pasa por su punto medio.' },
      { titulo: 'La circunferencia', texto: 'Una jardinera ata una cuerda a una estaca, la estira y marca el suelo con una tiza. Cada marca está a la misma distancia r de la estaca, el centro. Ese lugar es una circunferencia de radio r, y su ecuación sale de la fórmula de la distancia que ya conoces.', ecuacion: EC('d = √((x₂ − x₁)² + (y₂ − y₁)²)') },
      { titulo: 'Qué mirar al jugar', texto: 'La estaca está en (1; 2) y la cuerda mide 5. Mueve la tiza por la cuadrícula: solo algunos puntos con coordenadas enteras quedan justo en el borde, y en cada uno la cuenta de la distancia da 5.' },
    ] },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'La estaca está fija en (1; 2) y la cuerda mide 5. Arrastra la tiza y mira cuánto la separa de la estaca.',
      mision: { texto: 'Deja la tiza en el borde, fuera de la fila y la columna de la estaca.', logrado: v => (v.x - 1) ** 2 + (v.y - 2) ** 2 === 25 && v.x !== 1 && v.y !== 2,
        bien: 'Listo: con avances de 3 y 4, la distancia es 5. Hay ocho puntos así.', pista: 'Busca dos avances desde la estaca cuyos cuadrados sumen 25.' },
      voz: 'Cuenta los cuadritos desde la estaca antes de mirar la cuenta.',
      leyenda: [{ s: 'd', t: 'la distancia de la tiza a la estaca' }, { s: 'P', t: 'la punta de la tiza' }],
      controles: [
        { id: 'x', etiqueta: 'x de la tiza', min: -4, max: 6, paso: 1, inicio: 4, decimales: 0 },
        { id: 'y', etiqueta: 'y de la tiza', min: -3, max: 7, paso: 1, inicio: 2, decimales: 0 },
      ],
      arrastres: [{ id: 'tiza', etiqueta: 'tiza P', donde: v => TP().enPx(jardin(v), v.x, v.y), mover: (q, v) => TP().delPx(jardin(v), q) }],
      dibujo: v => ({ datos: jardin(v), estado: {} }),
      lectura: v => { const n = (v.x - 1) ** 2 + (v.y - 2) ** 2, d = Math.sqrt(n); return EC(`d = √(${pz(v.x - 1)}² + ${pz(v.y - 2)}²) ${Number.isInteger(d) ? '=' : '≈'} ${f(d)}`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'La jardinera clava ahora la estaca en (3; −2) y usa la misma cuerda de 5 m. ¿Qué ecuación cumplen todos los puntos del borde?',
      datos: ['La cuerda mide 5 m y queda tensa', 'Un punto cualquiera del borde tiene coordenadas (x; y)'],
      voz: 'Piensa en la cuenta de la distancia con un punto cualquiera, (x; y).',
      opciones: [
        { id: 'c', texto: '(x − 3)² + (y + 2)² = 25', correcta: true },
        mal('signo', '(x + 3)² + (y − 2)² = 25', 'H-SIGNO', 'elevar al cuadrado las dos restas', 'se resta la coordenada de la estaca: x − 3, y la resta y − (−2), que es y + 2'),
        mal('radio', '(x − 3)² + (y + 2)² = 5', 'H-RADIO', 'armar las restas con su signo', 'al quitar la raíz se elevan los dos lados al cuadrado, y 5 al cuadrado es 25'),
        mal('origen', 'x² + y² = 25', 'S-INVAR', 'usar el largo de la cuerda', 'esa es la circunferencia con la estaca en (0; 0), y la estaca se movió a (3; −2)'),
      ],
      dibujo: { datos: { ventana: V(-3, 9, -8, 4), numeros: 1, objetos: [{ tipo: 'estaca', x: 3, y: -2 }], rotulos: [{ x: 3.4, y: -2.85, texto: '(3; −2)', ancla: 'start' }], alt: 'La estaca en (3; −2), sin el borde dibujado' }, estado: {} },
      revelar: { datos: { ventana: V(-3, 9, -8, 4), numeros: 1, curvas: [circ(3, -2, 5, { rotulo: '(x − 3)² + (y + 2)² = 25', en: [3, 3], lado: 'n' })], segmentos: [{ de: [3, -2], a: [6, 2], color: 'f', rotulo: '5' }], objetos: [{ tipo: 'estaca', x: 3, y: -2 }], alt: 'El borde de radio 5 alrededor de la estaca en (3; −2)' }, estado: {} },
      coincide: 'Coincide: la x de la estaca se resta, y la y, que es −2, se suma.',
      noCoincide: 'Revisemos: de (x; y) a (3; −2) las restas son x − 3 e y − (−2) = y + 2. Al quitar la raíz, el 5 pasa a 25.',
    },
    mira: {
      haz: ['Quita el doble signo', 'Eleva al cuadrado', 'Comprueba con P(6; 2)'],
      voz: 'Fíjate en el signo de la y de la estaca.',
      datos: { ventana: V(-3, 9, -8, 4), numeros: 1, curvas: [circ(3, -2, 5, { desde: 3 })], segmentos: [{ de: [3, -2], a: [6, 2], color: 'f', rotulo: 'd', desde: 1 }, { de: [3, -2], a: [6, -2], color: 'tinta', discontinua: true, rotulo: 'x − 3', lado: 'adentro', desde: 2 }, { de: [6, -2], a: [6, 2], color: 'tinta', discontinua: true, rotulo: 'y + 2', desde: 2 }],
        puntos: [{ x: 6, y: 2, rotulo: 'P(x; y)', lado: 'ne', desde: 1 }], objetos: [{ tipo: 'estaca', x: 3, y: -2 }], alt: 'La estaca en (3; −2), un punto P del borde y sus dos avances' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Toma un punto cualquiera del borde, P = (x; y). Su distancia a la estaca tiene que ser 5.', ecuacion: EC('√((x − 3)² + (y − (−2))²) = 5') },
        { estado: { corte: 2 }, texto: 'Restar −2 es lo mismo que sumar 2: la resta vertical es y + 2.', ecuacion: EC('√((x − 3)² + (y + 2)²) = 5') },
        { estado: { corte: 3 }, texto: 'Se elevan al cuadrado los dos lados para quitar la raíz, y queda la ecuación del borde.', ecuacion: EC('(x − 3)² + (y + 2)² = 25') },
        { estado: { corte: 3 }, texto: 'Compruebo con P(6; 2): los avances son 3 y 4, y sus cuadrados suman 25.', ecuacion: EC('(6 − 3)² + (2 + 2)² = 9 + 16 = 25') },
      ],
    },
    regla: {
      texto: 'Los puntos que están a la distancia r de un centro (h; k) forman una circunferencia. Su ecuación iguala el cuadrado de la distancia al cuadrado del radio, y cada coordenada del centro se resta con su signo. En el ejemplo, el centro es (−5; 2) y el radio mide 3.',
      ecuacion: EC('(x − h)² + (y − k)² = r²', '(x + 5)² + (y − 2)² = 9'),
      condicion: 'el radio es positivo y las dos escalas del plano son iguales.',
      voz: 'Resta el centro con su signo y eleva el radio al cuadrado.',
      dibujo: FIG({ ventana: V(-9.5, 1, -2, 6.5), numeros: 1, curvas: [circ(-5, 2, 3, { rotulo: '(x + 5)² + (y − 2)² = 9', en: [-5, 5], lado: 'n' })], segmentos: [{ de: [-5, 2], a: [-2, 2], color: 'f', rotulo: 'r = 3' }], puntos: [{ x: -5, y: 2, rotulo: '(−5; 2)', lado: 'so' }], alt: 'Circunferencia de centro (−5; 2) y radio 3' }),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: PZ, voz: 'Primero ubica el centro y el radio; después arma la ecuación.', generar: s => ahoraCaso(TIPOS1, s) },
  };


  // ---------- Idea 2: la parábola, foco y directriz ----------
  // Cambia: el punto P · Permanece: el receptor en el foco (0; 1,5) y la directriz y = −1,5 · Progresa: PF y PD, que a
  // veces coinciden · Se reserva: la ecuación con el foco debajo de la directriz (la predicción) · Debe verse: los puntos
  // que cumplen PF = PD no están en cualquier lugar: los que tienen x = ±3 están a la altura 1,5.
  const FP = 1.5, VJ2 = V(-3.8, 3.8, -2.2, 4.6);
  function antena(v) {
    const dF = Math.hypot(v.x, v.y - FP), dD = v.y + FP, ok = Math.abs(dF - dD) < 1e-9;
    return {
      ventana: VJ2, numeros: 1,
      rectas: [{ y: -FP, color: 'tinta', rotulo: 'directriz y = −1,5' }],
      segmentos: [{ de: [v.x, v.y], a: [0, FP], color: 'i', rotulo: 'PF' }, { de: [v.x, v.y], a: [v.x, -FP], color: 'o', rotulo: 'PD', lado: 'adentro' }],
      puntos: [{ x: 0, y: FP, rotulo: 'F', lado: 'no' }, { x: v.x, y: v.y, color: ok ? 'f' : undefined, rotulo: 'P', lado: v.x >= 0 ? 'ne' : 'no' }, { x: v.x, y: -FP, rotulo: 'D', lado: 's' }],
      objetos: [{ tipo: 'receptor', x: 0, y: FP }],
      alt: `Foco F(0; 1,5), directriz y = −1,5 y P${par(v.x, v.y)}: PF = ${f(dF)} y PD = ${f(dD)}`,
    };
  }
  // ecParab(p, eje): «x² = 8y», «y² = −12x».
  const ecParab = (pp, eje) => (eje === 'y' ? `x² = ${coef(4 * pp, 'y')}` : `y² = ${coef(4 * pp, 'x')}`);
  const LADOS = { y: ['arriba', 'abajo'], x: ['a la derecha', 'a la izquierda'] };
  // focoEc: del foco y el vértice (0; 0) a la ecuación.
  function casoFocoEc(r) {
    const pp = r.signo() * r.ent(1, 6), eje = r.uno(['x', 'y']), F = eje === 'y' ? [0, pp] : [pp, 0], dir = eje === 'y' ? `y = ${f(-pp)}` : `x = ${f(-pp)}`;
    const ctx = ['Una antena tiene el receptor', 'Un faro tiene la lámpara', 'Un horno solar concentra la luz', 'Un micrófono parabólico tiene el sensor', 'Una linterna tiene el foco'][r.variante];
    const ec = ecParab(pp, eje), otro = eje === 'y' ? 'x' : 'y';
    return { pregunta: `${ctx} en ${par(...F)}, y el vértice del plato está en (0; 0). ¿Qué ecuación tiene el borde del plato, visto de lado?`, datos: [DAT.pfpd, `La directriz es ${dir}`],
      ops: opciones(ec,
        mal('signo', ecParab(-pp, eje), 'H-SIGNO', `hallar 4 · ${f(Math.abs(pp))} = ${f(4 * Math.abs(pp))}`, `la curva abre hacia el foco, que está ${LADOS[eje][pp > 0 ? 0 : 1]}, así que p vale ${f(pp)}`),
        mal('sin4', ecParab(pp / 4, eje), 'H-FOCO', `usar p = ${f(pp)}`, 'falta el 4: la ecuación lleva 4p'),
        mal('eje', ecParab(pp, otro), 'D-EJE', `hallar 4p = ${f(4 * pp)}`, `el foco está sobre el eje ${eje}, así que la letra que va al cuadrado es ${otro}`)),
      sol: ['El foco dice el eje y el signo de p; la ecuación lleva 4p.', `p = ${f(pp)}`, ec],
      pasos: [P('pide', 'Piden la ecuación de la parábola con vértice en el origen.'), P('datos', `El foco está sobre el eje ${eje}, a ${f(Math.abs(pp))} del vértice y ${LADOS[eje][pp > 0 ? 0 : 1]}, así que p = ${f(pp)}.`),
        P('regla', eje === 'y' ? 'Con el foco en el eje y, la parábola es x² = 4py.' : 'Con el foco en el eje x, la parábola es y² = 4px.', eje === 'y' ? 'x² = 4py' : 'y² = 4px'), P('cuentas', 'Reemplazo p con su signo.', `4p = 4 · ${pz(pp)} = ${f(4 * pp)}`, ec),
        P('sentido', `Compruebo con el punto ${eje === 'y' ? par(2 * Math.abs(pp), pp) : par(pp, 2 * Math.abs(pp))}: está a ${f(2 * Math.abs(pp))} del foco y a ${f(2 * Math.abs(pp))} de la directriz.`)],
      resp: ec, _v: { tipo: 'focoEc', p: pp, eje } };
  }
  // desdeEc: de la ecuación al foco y la directriz.
  function casoDesdeEc(r) {
    const pp = r.signo() * r.ent(1, 6), eje = r.uno(['x', 'y']), ec = ecParab(pp, eje);
    const t = (q, e) => (e === 'y' ? `foco (0; ${f(q)}), directriz y = ${f(-q)}` : `foco (${f(q)}; 0), directriz x = ${f(-q)}`), otro = eje === 'y' ? 'x' : 'y';
    const bien = t(pp, eje);
    return { pregunta: `¿Dónde está el foco y cuál es la directriz de la parábola ${ec}?`, datos: [DAT.parab],
      ops: opciones(bien,
        mal('4p', t(4 * pp, eje), 'H-FOCO', 'ubicar el foco sobre el eje correcto', `${f(4 * pp)} es 4p, y el foco está a p = ${f(pp)} del vértice`),
        mal('cambia', t(-pp, eje), 'H-SIGNO', `hallar p con su tamaño, ${f(Math.abs(pp))}`, 'se cambió el lado: el foco va hacia donde abre la curva, y la directriz al otro lado'),
        mal('eje', t(pp, otro), 'D-EJE', `hallar p = ${f(pp)}`, `en ${ec} la letra sin cuadrado es ${eje}, así que el foco está sobre el eje ${eje}`)),
      sol: ['Se compara con la forma de la regla para hallar p.', `4p = ${f(4 * pp)}`, `p = ${f(pp)}`],
      pasos: [P('pide', 'Piden el foco y la directriz.'), P('datos', `En ${ec}, la letra sin cuadrado es ${eje}: el foco está sobre el eje ${eje}.`),
        P('regla', `Se compara con ${eje === 'y' ? 'x² = 4py' : 'y² = 4px'}: el número que acompaña a ${eje} es 4p.`, `4p = ${f(4 * pp)}`), P('cuentas', 'El foco está a p del vértice y la directriz, a p del otro lado.', `p = ${f(pp)}`),
        P('sentido', `El foco y la directriz quedan a la misma distancia, ${f(Math.abs(pp))}, del vértice, cada uno a un lado.`)],
      resp: bien, _v: { tipo: 'desdeEc', p: pp, eje } };
  }
  // distFoco: un punto de x² = 4py está a PD de la directriz, que es lo mismo que PF.
  // Los distractores cambian con la variante para que la correcta no quede siempre entre los otros (auditoría, 24 dic):
  // y < y + p < √(x² + y²) < y + 2p; |x| ≤ y + p; y − p < y. Variantes 0 a 4: la correcta es la 2.ª, la mayor, la menor,
  // la 3.ª y la menor.
  function distFocoMal(v, Pp, pp) {
    const y = Pp[1], M = {
      origen: mal('origen', raiz(Pp[0] ** 2 + y ** 2), 'D-DIST', 'usar la fórmula de la distancia', 'se midió hasta el vértice (0; 0), no hasta el foco'),
      altura: mal('altura', f(y), 'H-FOCO', 'mirar la altura del punto', 'eso mide hasta el eje x, y la directriz está más abajo'),
      '2p': mal('2p', f(y + 2 * pp), 'H-MITAD', 'sumar la altura del punto y la distancia a la directriz', `la directriz está a p = ${f(pp)} debajo del vértice, no a 2p`),
      resta: mal('resta', f(y - pp), 'H-SIGNO', 'medir hasta la directriz', `la directriz está debajo del eje x, en y = ${f(-pp)}: la distancia es ${f(y)} + ${f(pp)}, no ${f(y)} − ${f(pp)}`),
      horizontal: mal('horizontal', f(Math.abs(Pp[0])), 'D-DIST', 'medir una distancia del punto', 'esa es la distancia al eje de la parábola, en horizontal, y se pide la distancia al foco'),
      '4p': mal('4p', f(y + 4 * pp), 'H-FOCO', 'sumar la altura del punto y la distancia a la directriz', `la directriz está a p = ${f(pp)} del vértice, y ${f(4 * pp)} es 4p, el número de la ecuación`),
    };
    return [['origen', 'altura', '2p'], ['altura', 'resta', 'horizontal'], ['2p', 'origen', '4p'], ['altura', 'resta', '2p'], ['origen', '2p', '4p']][v % 5].map(k => M[k]);
  }
  function casoDistFoco(r) {
    const pp = r.ent(1, 4), t = r.ent(1, 3) * r.signo(), Pp = [2 * pp * t, pp * t * t], dF = Pp[1] + pp, ec = ecParab(pp, 'y');
    return { pregunta: `El punto ${par(...Pp)} está en la parábola ${ec}. ¿A qué distancia está del foco?`, datos: [DAT.parab, DAT.pfpd],
      ops: opciones(f(dF), ...distFocoMal(r.variante || 0, Pp, pp)),
      sol: ['La distancia al foco es igual a la distancia a la directriz.', `p = ${f(pp)}`, `PF = PD = ${f(Pp[1])} + ${f(pp)} = ${f(dF)}`],
      pasos: [P('pide', 'Piden PF, la distancia del punto al foco.'), P('datos', `En ${ec}, 4p = ${f(4 * pp)}: el foco es (0; ${f(pp)}) y la directriz, y = ${f(-pp)}.`),
        P('regla', 'En la parábola, cada punto está tan lejos del foco como de la directriz.', 'PF = PD'), P('cuentas', 'La distancia a la directriz horizontal se mide en vertical.', `PD = ${f(Pp[1])} − (${f(-pp)}) = ${f(dF)}`),
        P('sentido', `Compruebo con la fórmula de la distancia: √(${pz(Pp[0])}² + ${pz(Pp[1] - pp)}²) = ${f(dF)}.`)],
      resp: f(dF), _v: { tipo: 'distFoco', p: pp, P: Pp } };
  }
  const TIPOS2 = [casoFocoEc, casoDesdeEc, casoDistFoco];
  const EJEMPLOS_2 = [
    ej(1, 'El foco desde la ecuación', 'La parábola x² = 12y, ¿dónde tiene el foco?', [DAT.parab], [['El número que acompaña a y es 4p.', '4p = 12', 'p = 3'], ['El foco está sobre el eje y, a 3 del vértice.']], '(0; 3)'),
    ej(1, 'La directriz', '¿Cuál es la directriz de la parábola y² = 8x?', [DAT.parab], [['Aquí 4p = 8, así que p = 2, y el foco es (2; 0).', 'p = 2'], ['La directriz está al otro lado del vértice, a la misma distancia.', 'x = −2']], 'x = −2'),
    ej(1, 'Hacia dónde abre', 'La parábola x² = −10y, ¿hacia dónde abre?', [DAT.parab], [['El número que acompaña a y es negativo, así que p también lo es.', '4p = −10', 'p = −2,5'], ['El foco está debajo del vértice y la curva abre hacia él: hacia abajo.']], 'hacia abajo'),
    ej(1, 'El lado recto', '¿Cuánto mide el lado recto de la parábola y² = −6x?', [DAT.lado], [['El lado recto mide el valor absoluto de 4p.', '4p = −6', '|4p| = 6']], '6'),
    ej(1, 'Del foco a la ecuación', 'Una parábola tiene el vértice en el origen y el foco en (5; 0). ¿Cuál es su ecuación?', [DAT.parab], [['El foco está en el eje x, así que la y va al cuadrado.', 'p = 5', 'y² = 4 · 5x = 20x']], 'y² = 20x'),
    ej(2, 'Con la directriz', 'Una parábola tiene el vértice en el origen y su directriz es y = 4. ¿Cuál es su ecuación?', [DAT.parab], [['El foco está al otro lado del vértice: en (0; −4). La curva abre hacia abajo.', 'p = −4'], ['Se reemplaza en la forma con x al cuadrado.', 'x² = 4 · (−4)y', 'x² = −16y']], 'x² = −16y'),
    ej(2, 'Por un punto', 'La parábola x² = 4py pasa por (6; 3). ¿Dónde está su foco?', [DAT.parab], [['Se reemplaza el punto para hallar p.', '6² = 4p · 3', '36 = 12p', 'p = 3'], ['El foco está en el eje y, a 3 del vértice.']], '(0; 3)'),
    ej(2, 'El vértice movido', '¿Dónde está el foco de la parábola (y − 2)² = 8(x + 1)?', [DAT.parab, 'Si el vértice está en (h; k), x pasa a x − h e y, a y − k'], [['El vértice es (−1; 2) y 4p = 8, así que p = 2.', 'p = 2'], ['La curva abre a la derecha: el foco está 2 a la derecha del vértice.', '−1 + 2 = 1']], '(1; 2)'),
    ej(2, 'Lejos del foco', 'El punto (4; 2) está en la parábola x² = 8y. ¿A qué distancia está del foco?', [DAT.parab, DAT.pfpd], [['Aquí 4p = 8: el foco es (0; 2) y la directriz, y = −2.', 'p = 2'], ['La distancia al foco es igual a la distancia a la directriz.', 'PD = 2 − (−2) = 4', 'PF = 4']], '4'),
    ej(2, 'Completar el cuadrado', '¿Cuál es el vértice de la parábola y² − 4y − 8x + 28 = 0?', [DAT.cuadrado], [['Se completa el cuadrado con las y.', 'y² − 4y = (y − 2)² − 4'], ['Lo demás pasa al otro lado y se saca factor común.', '(y − 2)² = 8x − 24', '(y − 2)² = 8(x − 3)']], '(3; 2)'),
    ej(3, 'El arco del puente', 'Un arco parabólico mide 12 m de ancho en la base y 9 m de alto en el centro. ¿A qué altura está el arco a 2 m de uno de sus extremos?', [DAT.parab, 'Si el vértice está en (h; k), x pasa a x − h e y, a y − k'],
      [['Con el vértice en (0; 9), la curva abre hacia abajo y pasa por (6; 0).', '6² = 4p(0 − 9)', '4p = −4'], ['A 2 m del extremo, x = 4.', '4² = −4(y − 9)', 'y = 9 − 4 = 5'],
        ['El 8 mide 2 m desde el centro. El 3 supone que el arco sube en línea recta. El 4 es lo que baja el arco desde el centro, y el 9 es la altura del centro.']], '5 m', { alt: alt('5 m', 3, ['8 m', '3 m', '4 m', '9 m']) }),
    ej(3, 'La directriz por un punto', 'La parábola y² = 4px pasa por (2; −4). ¿Cuál es su directriz?', [DAT.parab], [['Se reemplaza el punto.', '(−4)² = 4p · 2', '16 = 8p', 'p = 2'], ['La directriz está a p del vértice, del lado contrario al foco.', 'x = −2'],
      ['x = 2 pasa por el foco. y = −2 cambia el eje. x = −8 usa 4p, y x = −4 olvida multiplicar por la x del punto, 2.']], 'x = −2', { alt: alt('x = −2', 0, ['x = 2', 'y = −2', 'x = −8', 'x = −4']) }),
    ej(3, 'Una cuerda horizontal', 'En la parábola x² = 8y, una cuerda horizontal mide 16. ¿A qué distancia del vértice está esa cuerda?', [DAT.parab], [['La cuerda va de x = −8 a x = 8: sus extremos están a 8 del eje.', 'x = 8'], ['Se reemplaza en la ecuación.', '8² = 8y', 'y = 8'],
      ['El 32 usa la cuerda entera, 16² ÷ 8. El 2 es p. El 16 es el largo de la cuerda, y el 64 olvida dividir entre 8.']], '8', { alt: alt('8', 2, ['32', '2', '16', '64']) }),
    ej(3, 'Entre el foco y la directriz', 'El foco de una parábola es (3; 5) y su directriz es y = 1. ¿Cuál es su vértice?', [DAT.pfpd], [['El eje de la curva pasa por el foco y es perpendicular a la directriz horizontal: es la recta x = 3, y el vértice está en él.', 'x = 3'], ['Está tan lejos del foco como de la directriz: a mitad de camino.', '(5 + 1) ÷ 2 = 3'],
      ['El (3; 1) está en la directriz y el (3; 5) es el foco. El (3; 4) no queda a la mitad, y el (0; 3) deja la x en 0.']], '(3; 3)', { alt: alt('(3; 3)', 4, ['(3; 1)', '(3; 5)', '(3; 4)', '(0; 3)']) }),
    ej(3, 'Diez del foco', 'Un punto de la parábola y² = 12x está a 10 del foco. ¿Cuál es su coordenada x?', [DAT.parab, DAT.pfpd], [['Aquí p = 3: la directriz es x = −3.', 'p = 3'], ['La distancia a la directriz es x + 3, y vale lo mismo que la distancia al foco.', 'x + 3 = 10', 'x = 7'],
      ['El 13 resta 3 en vez de sumarlo. El 10 toma la distancia como si fuera la x. El 3 es p, y el 25/3 usa el 10 como la y del punto.']], '7', { alt: alt('7', 1, ['13', '10', '3', '25/3']) }),
  ];
  // «En el mundo» 2. DST de la India (2022): el Telescopio Internacional de Espejo Líquido, en Devasthal, vio su primera
  // luz; el espejo es una capa de mercurio de 4 m que gira. El foco de 8 m de la pregunta es un supuesto («Supón»).
  const MUNDO_2 = {
    hecho: 'En la India hay un espejo de mercurio que gira',
    parrafos: ['En el observatorio de Devasthal, en el Himalaya de la India, el Telescopio Internacional de Espejo Líquido vio su primera luz en 2022. Su espejo es una capa delgada de mercurio de 4 m de diámetro que gira sin parar sobre un plato.',
      'Al girar, el mercurio se acomoda solo en forma de parábola, con su eje vertical. Esa forma refleja la luz de las estrellas hacia el foco, donde va la cámara que registra el cielo cada noche.'],
    pregunta: { texto: 'Supón que el foco queda a 8 m del fondo del espejo. ¿Cuánto más alto que el fondo queda el borde, a 2 m del centro?',
      opciones: [{ id: 'c', texto: '12,5 cm', correcta: true },
        { id: 'sin4', texto: '50 cm', error: 'H-FOCO', siFuera: 'Bien usar p = 8 m. Pero la ecuación es x² = 4py: con x² = 8y sale 4 ÷ 8 = 0,5 m, y falta el 4.' },
        { id: 'p4', texto: '25 cm', error: 'H-MITAD', siFuera: 'Bien usar x² = 4py. Pero con p = 4 m se toma la mitad de la distancia al foco: sale 4 ÷ 16 = 0,25 m.' }],
      porque: 'Con p = 8, la parábola es x² = 32y. En el borde, x = 2: y = 4 ÷ 32 = 0,125 m, que son 12,5 cm.' },
    fuente: 'Departamento de Ciencia y Tecnología de la India, «A unique liquid-mirror telescope sees first light in the Indian Himalayas», 2022.',
    voz: 'Un líquido que gira dibuja una parábola sin que nadie lo moldee.',
  };
  const parabola = {
    id: 'lugar-parabola',
    titulo: 'El foco y la directriz',
    pregunta: '¿Qué curva forman los puntos que están tan lejos de un punto como de una recta?',
    temas: ['Parábola'],
    pieza: PZ,
    aprendizaje: 'La parábola reúne los puntos a igual distancia del foco y de la directriz; con vértice (0; 0) y foco (0; p), es x² = 4py.',
    actividad: 'Mover un punto y comparar su distancia al receptor de una antena y a una recta.',
    lee: { tarjetas: [
      { titulo: 'Un punto y una recta', texto: 'Fija un punto F, el foco, y una recta, la directriz. Un punto P cumple la condición si su distancia al foco, PF, es igual a su distancia a la directriz, PD. La distancia a una recta se mide en perpendicular, que es el camino más corto.', ecuacion: EC('PF = PD') },
      { titulo: 'La parábola', texto: 'Los puntos que cumplen forman una parábola. Su vértice es el punto de la curva más cercano al foco, y su eje es la recta que pasa por el foco y es perpendicular a la directriz. Llamamos p a la distancia del vértice al foco, con signo: positiva si el foco está arriba o a la derecha del vértice.' },
      { titulo: 'Qué mirar al jugar', texto: 'El receptor de la antena está en el foco, (0; 1,5), y la directriz es la recta y = −1,5. Mueve P y compara las dos distancias: en casi todos los lugares son distintas, y solo en algunos quedan iguales.' },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'El foco está en (0; 1,5) y la directriz es y = −1,5. Arrastra P y compara PF con PD.',
      mision: { texto: 'Pon P donde PF y PD midan lo mismo, fuera del eje y.', logrado: v => v.x !== 0 && Math.abs(Math.hypot(v.x, v.y - FP) - (v.y + FP)) < 1e-9,
        bien: 'Listo: las dos distancias miden 3. Ese punto es de la parábola, igual que su reflejo.', pista: 'Prueba con x = 3 o x = −3, y sube o baja P.' },
      voz: 'Mira qué distancia crece más rápido cuando subes P.',
      leyenda: [{ s: C('PF'), t: 'la distancia de P al foco' }, { s: C('PD'), t: 'la distancia de P a la directriz' }],
      controles: [
        { id: 'x', etiqueta: 'x de P', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
        { id: 'y', etiqueta: 'y de P', min: 0, max: 4, paso: 0.5, inicio: 2, decimales: 1 },
      ],
      arrastres: [{ id: 'punto-p', etiqueta: 'punto P', donde: v => TP().enPx(antena(v), v.x, v.y), mover: (q, v) => TP().delPx(antena(v), q) }],
      dibujo: v => ({ datos: antena(v), estado: {} }),
      lectura: v => { const dF = Math.hypot(v.x, v.y - FP), ex = Math.abs(dF - Math.round(dF * 100) / 100) < 1e-9; return EC(`PF ${ex ? '=' : '≈'} ${f(dF)}`, `PD = ${f(v.y + FP)}`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora el foco está en (0; −2) y la directriz es la recta y = 2. ¿Qué ecuación cumplen los puntos que están a igual distancia de los dos?',
      datos: ['Cada punto de la curva está a la misma distancia del foco que de la directriz', 'Un punto cualquiera de la curva tiene coordenadas (x; y)'],
      voz: 'Piensa hacia dónde se abre la curva.',
      opciones: [
        { id: 'c', texto: 'x² = −8y', correcta: true },
        mal('signo', 'x² = 8y', 'H-SIGNO', 'hallar 4 · 2 = 8', 'el foco está debajo de la directriz: la curva abre hacia abajo y p vale −2'),
        mal('sin4', 'x² = −2y', 'H-FOCO', 'usar p = −2', 'falta el 4: al igualar la distancia al foco y a la directriz aparece 4p'),
        mal('eje', 'y² = −8x', 'D-EJE', 'hallar 4p = −8', 'el foco y el vértice están sobre el eje y, así que la x es la que va al cuadrado'),
      ],
      dibujo: { datos: { ventana: V(-5, 5, -5, 3.6), numeros: 1, rectas: [{ y: 2, color: 'tinta', rotulo: 'directriz y = 2' }], puntos: [{ x: 0, y: -2, rotulo: 'F(0; −2)', lado: 'e' }], alt: 'El foco en (0; −2) y la directriz y = 2, sin la curva' }, estado: {} },
      revelar: { datos: { ventana: V(-5, 5, -5, 3.6), numeros: 1, rectas: [{ y: 2, color: 'tinta', rotulo: 'directriz y = 2' }], curvas: [parab(-2, 'y', 4.4, { rotulo: 'x² = −8y', en: [-4, -2], lado: 'o' })], segmentos: [{ de: [4, -2], a: [0, -2], color: 'i', rotulo: 'PF' }, { de: [4, -2], a: [4, 2], color: 'o', rotulo: 'PD' }], puntos: [{ x: 0, y: -2, rotulo: 'F', lado: 'so' }, { x: 4, y: -2, rotulo: 'P(4; −2)', lado: 'se' }], alt: 'La parábola x² = −8y abre hacia abajo; P(4; −2) está a 4 del foco y a 4 de la directriz' }, estado: {} },
      coincide: 'Coincide: el foco está debajo, así que p = −2 y 4p = −8.',
      noCoincide: 'Revisemos: el foco está 2 debajo del vértice, así que p = −2. La x va al cuadrado, y 4p = −8.',
    },
    mira: {
      haz: ['Iguala las dos distancias', 'Cancela lo que se repite', 'Comprueba con P(4; −2)'],
      voz: 'Fíjate en qué se cancela al restar.',
      datos: { ventana: V(-5, 5, -5, 3.6), numeros: 1, rectas: [{ y: 2, color: 'tinta', rotulo: 'directriz y = 2' }], curvas: [parab(-2, 'y', 4.4, { desde: 3 })],
        segmentos: [{ de: [4, -2], a: [0, -2], color: 'i', rotulo: 'PF', desde: 1 }, { de: [4, -2], a: [4, 2], color: 'o', rotulo: 'PD', desde: 1 }], puntos: [{ x: 0, y: -2, rotulo: 'F', lado: 'so' }, { x: 4, y: -2, rotulo: 'P(x; y)', lado: 'se', desde: 1 }], alt: 'El foco (0; −2), la directriz y = 2 y un punto P con sus dos distancias' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Para un punto P(x; y) por debajo de la directriz, se escriben las dos distancias.', ecuacion: EC('PF = √(x² + (y + 2)²)', 'PD = 2 − y') },
        { estado: { corte: 2 }, texto: 'Se igualan y se elevan al cuadrado los dos lados.', ecuacion: EC('x² + y² + 4y + 4 = y² − 4y + 4') },
        { estado: { corte: 3 }, texto: 'Se cancelan y² y el 4, y queda la ecuación de la parábola. Abre hacia abajo, hacia el foco.', ecuacion: EC('x² = −8y') },
        { estado: { corte: 3 }, texto: 'Compruebo con P(4; −2): está a 4 del foco y a 4 de la directriz.', ecuacion: EC('4² = −8 · (−2) = 16') },
      ],
    },
    regla: {
      texto: 'La parábola reúne los puntos que están a la misma distancia del foco y de la directriz. Con el vértice en el origen y el foco en (0; p), su ecuación es x² = 4py y la directriz es y = −p. Con el foco en (p; 0), es y² = 4px. En el ejemplo, p = 3.',
      ecuacion: EC('x² = 4py', 'y² = 4px', 'p = 3: x² = 12y'),
      condicion: 'el vértice está en el origen y el eje es uno de los ejes.',
      voz: 'El signo de p dice hacia dónde abre la curva.',
      dibujo: FIG({ ventana: V(-6.5, 6.5, -4, 5), numeros: 1, rectas: [{ y: -3, color: 'tinta', rotulo: 'y = −3' }], curvas: [parab(3, 'y', 6.5, { rotulo: 'x² = 12y', en: [6, 3], lado: 'e' })], segmentos: [{ de: [0, 0], a: [0, 3], color: 'f', rotulo: 'p = 3' }], puntos: [{ x: 0, y: 3, rotulo: 'F', lado: 'no' }], alt: 'La parábola x² = 12y con foco (0; 3) y directriz y = −3' }),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: PZ, voz: 'Ubica el foco: él dice el eje y el signo de p.', generar: s => ahoraCaso(TIPOS2, s) },
  };


  // ---------- Idea 3: la elipse, dos clavos y una cuerda ----------
  // Cambia: la separación de los clavos (c) y el lugar del lápiz · Permanece: la cuerda de 10 (a = 5) · Progresa: los dos
  // tramos PF₁ y PF₂, que siempre suman 10 · Se reserva: la ecuación con los clavos en vertical (la predicción) · Debe
  // verse: con c mayor, la elipse se achata; los tramos cambian, su suma no.
  const A3 = 5, VJ3 = V(-6.2, 6.2, -5.6, 5.6);
  const bDeC = cc => Math.sqrt(A3 * A3 - cc * cc);
  function carpintero(v) {
    const bb = bDeC(v.c), Pp = [A3 * cos(v.t), bb * sen(v.t)];
    return {
      ventana: VJ3, numeros: 1,
      curvas: [elip(0, 0, A3, bb, false)],
      // Con c = 0 los dos focos son uno y los dos tramos se pisan: un solo rótulo.
      segmentos: [{ de: Pp, a: [-v.c, 0], color: 'i', rotulo: v.c ? 'PF₁' : 'PF₁ = PF₂' }, { de: Pp, a: [v.c, 0], color: 'o', rotulo: v.c ? 'PF₂' : undefined }],
      puntos: [{ x: -v.c, y: 0, rotulo: 'F₁', lado: 'so' }, { x: v.c, y: 0, rotulo: 'F₂', lado: 'se' }, { x: Pp[0], y: Pp[1], rotulo: 'P', lado: Pp[1] >= 0 ? 'ne' : 'se' }],
      objetos: [{ tipo: 'clavo', x: -v.c, y: 0 }, { tipo: 'clavo', x: v.c, y: 0 }, { tipo: 'lapiz', x: Pp[0], y: Pp[1] }],
      alt: `Clavos en (${f(-v.c)}; 0) y (${f(v.c)}; 0), cuerda de 10 y lápiz en P${par(Pp[0], Pp[1])}`,
    };
  }
  const ecElip = (A, B) => `x²/${f(A)} + y²/${f(B)} = 1`;
  // Ternas (a; b; c) con a la hipotenusa: la elipse existe porque a > c.
  const TERNAS_E = [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [17, 15, 8], [17, 8, 15]];
  function casoEcElipse(r) {
    const [a, bb, cc] = r.uno(TERNAS_E), vert = r.uno([false, true]), F = vert ? `(0; ${f(cc)}) y (0; ${f(-cc)})` : `(${f(cc)}; 0) y (${f(-cc)}; 0)`;
    const ec = vert ? ecElip(bb * bb, a * a) : ecElip(a * a, bb * bb);
    const ctx = ['Un carpintero clava dos clavos en', 'Una jardinera clava dos estacas en', 'Un dibujante fija dos chinches en', 'Un albañil marca dos puntos en', 'Una artesana clava dos alfileres en'][r.variante];
    return { pregunta: `${ctx} ${F} y amarra a ellos una cuerda de ${f(2 * a)}. ¿Qué ecuación tiene la elipse que traza?`, datos: [DAT.suma, DAT.bac],
      ops: opciones(ec,
        mal('eje', vert ? ecElip(a * a, bb * bb) : ecElip(bb * bb, a * a), 'D-EJE', `hallar a² = ${f(a * a)} y b² = ${f(bb * bb)}`, `a² va debajo de la letra del eje donde están los focos, que es el eje ${vert ? 'y' : 'x'}`),
        mal('usa-c', vert ? ecElip(cc * cc, a * a) : ecElip(a * a, cc * cc), 'ELI-C', `hallar a = ${f(a)}`, `se usó c² = ${f(cc * cc)} en lugar de b² = a² − c²`),
        mal('suma', vert ? ecElip(a * a + cc * cc, a * a) : ecElip(a * a, a * a + cc * cc), 'H-SUMA', `hallar a = ${f(a)}`, 'en la elipse se resta: b² = a² − c², no a² + c²')),
      sol: ['La cuerda es 2a; los clavos dan c, y b sale de b² = a² − c².', `a = ${f(a)}`, `b² = ${f(a * a)} − ${f(cc * cc)} = ${f(bb * bb)}`, ec],
      pasos: [P('pide', 'Piden la ecuación de la elipse con centro en el origen.'), P('datos', `La cuerda mide 2a = ${f(2 * a)}, así que a = ${f(a)}. Cada clavo está a c = ${f(cc)} del centro.`),
        P('regla', 'En el punto del costado, cada tramo de cuerda mide a: un triángulo de hipotenusa a y cateto c.', 'b² = a² − c²'), P('cuentas', `Los focos están en el eje ${vert ? 'y' : 'x'}: a² va debajo de ${vert ? 'y²' : 'x²'}.`, `b² = ${f(a * a)} − ${f(cc * cc)} = ${f(bb * bb)}`, ec),
        P('sentido', `a = ${f(a)} es mayor que c = ${f(cc)}: la cuerda alcanza y la elipse existe.`)],
      resp: ec, _v: { tipo: 'ecElipse', a, b: bb, c: cc, vert } };
  }
  function casoFocosElipse(r) {
    const [a, bb, cc] = r.uno(TERNAS_E), vert = r.uno([false, true]), ec = vert ? ecElip(bb * bb, a * a) : ecElip(a * a, bb * bb);
    const t = (k, v) => { const z = typeof k === 'number' ? f(k) : k; return v ? `(0; ${z}) y (0; −${z})` : `(${z}; 0) y (−${z}; 0)`; }, bien = t(cc, vert);
    return { pregunta: `¿Dónde están los focos de la elipse ${ec}?`, datos: [DAT.elipse, DAT.bac],
      ops: opciones(bien,
        mal('eje', t(cc, !vert), 'D-EJE', `hallar c = ${f(cc)}`, `los focos van en el eje del número mayor, ${f(a * a)}, que está debajo de ${vert ? 'y²' : 'x²'}`),
        mal('suma', t(raiz(a * a + bb * bb), vert), 'H-SUMA', 'ubicar los focos en el eje correcto', 'se sumaron los dos números, y en la elipse c² = a² − b²'),
        mal('sinraiz', t(cc * cc, vert), 'H-RADIO', `hallar c² = ${f(cc * cc)}`, 'falta sacar la raíz')),
      sol: ['El número mayor es a²; c sale de c² = a² − b².', `c² = ${f(a * a)} − ${f(bb * bb)} = ${f(cc * cc)}`, `c = ${f(cc)}`],
      pasos: [P('pide', 'Piden los focos de la elipse.'), P('datos', `El número mayor, ${f(a * a)}, está debajo de ${vert ? 'y²' : 'x²'}: el eje mayor es el eje ${vert ? 'y' : 'x'}.`, `a² = ${f(a * a)}`, `b² = ${f(bb * bb)}`),
        P('regla', 'De b² = a² − c² sale c² = a² − b².', 'c² = a² − b²'), P('cuentas', 'Se saca la raíz.', `c² = ${f(cc * cc)}`, `c = ${f(cc)}`),
        P('sentido', `c = ${f(cc)} es menor que a = ${f(a)}: los focos quedan dentro de la curva.`)],
      resp: bien, _v: { tipo: 'focosElipse', a, b: bb, c: cc, vert } };
  }
  // extremos: la menor y la mayor distancia a un foco (en los extremos del eje mayor) dan a, c y b² = m · M.
  const EXTREMOS = [[1, 9], [2, 8], [4, 9], [1, 16], [3, 12], [4, 16], [2, 18], [8, 18], [9, 16]];
  function casoExtremos(r) {
    const [m, M] = r.uno(EXTREMOS), k = r.uno([100, 1000]), mm = m * k, MM = M * k, a = (mm + MM) / 2, cc = (MM - mm) / 2, bb = Math.sqrt(mm * MM);
    // Un asteroide alrededor del Sol (antes, un satélite a 100 km del centro de la Tierra: bajo tierra; auditoría, 24 dic).
    const u = v => `${f(v)} millones de km`;
    return { pregunta: `Un asteroide da vueltas en una elipse con el Sol en un foco. Su menor distancia al Sol es ${u(mm)} y la mayor, ${u(MM)}. ¿Cuánto mide el semieje menor de su órbita?`, datos: [DAT.bac, 'Las distancias menor y mayor al foco están en los extremos del eje mayor'],
      ops: opciones(u(bb), ...(() => {
        // Variantes (auditoría, 24 dic): antes la correcta era siempre la 2.ª menor de las cuatro.
        const M = {
          a: mal('a', u(a), 'ELI-C', `hallar a = ${u(a)}`, 'ese es el semieje mayor; falta b² = a² − c²'),
          c: mal('usa-c', u(cc), 'D-DIF', `hallar c = ${u(cc)}`, 'esa es la distancia del centro al foco, no el semieje menor'),
          suma: mal('suma', u(Math.round(Math.sqrt(a * a + cc * cc))), 'H-SUMA', 'hallar a y c', 'en la elipse se resta: b² = a² − c²'),
          menor: mal('menor', u(mm), 'D-DIST', 'usar las dos distancias', 'esa es la menor distancia al Sol, a − c, en un extremo del eje mayor, y el semieje menor va de costado'),
          eje: mal('eje', u(mm + MM), 'H-MITAD', 'sumar las dos distancias', 'esa suma es el eje mayor completo, 2a, y además falta usar b² = a² − c²'),
        };
        return [['a', 'c', 'suma'], ['a', 'suma', 'eje'], ['menor', 'c', 'a'], ['a', 'suma', 'eje'], ['menor', 'c', 'suma']][(r.variante || 0) % 5].map(k => M[k]);
      })()),
      sol: ['El eje mayor es la suma de las dos distancias; c es la mitad de su diferencia.', `a = (${f(mm)} + ${f(MM)}) ÷ 2 = ${f(a)}`, `c = (${f(MM)} − ${f(mm)}) ÷ 2 = ${f(cc)}`, `b = √(${f(a)}² − ${f(cc)}²) = ${f(bb)}`],
      pasos: [P('pide', 'Piden el semieje menor, b.'), P('datos', 'Las dos distancias están en los extremos del eje mayor: juntas suman 2a.', `2a = ${f(mm)} + ${f(MM)} = ${f(2 * a)}`, `a = ${f(a)}`),
        P('regla', 'El foco está a c del centro: la distancia menor es a − c.', `c = ${f(a)} − ${f(mm)} = ${f(cc)}`, 'b² = a² − c²'), P('cuentas', 'Se reemplaza y se saca la raíz.', `b² = ${f(a * a)} − ${f(cc * cc)} = ${f(bb * bb)}`, `b = ${f(bb)}`),
        P('sentido', `b = ${f(bb)} queda entre la distancia menor y a: la órbita es un poco más angosta que larga.`)],
      resp: u(bb), _v: { tipo: 'extremos', m: mm, M: MM } };
  }
  const TIPOS3 = [casoEcElipse, casoFocosElipse, casoExtremos];
  const EJEMPLOS_3 = [
    ej(1, 'Los semiejes', '¿Cuánto miden los semiejes de la elipse x²/36 + y²/16 = 1?', [DAT.elipse], [['Los semiejes son las raíces de los números de abajo.', 'a = √(36) = 6', 'b = √(16) = 4']], '6 y 4'),
    ej(1, 'Los focos', '¿Dónde están los focos de la elipse x²/25 + y²/9 = 1?', [DAT.elipse, DAT.bac], [['El número mayor está debajo de x², así que los focos están en el eje x.', 'c² = 25 − 9 = 16', 'c = 4']], '(4; 0) y (−4; 0)'),
    ej(1, 'La suma de los tramos', 'Un punto P está en la elipse x²/49 + y²/24 = 1. ¿Cuánto suman sus distancias a los dos focos?', [DAT.suma], [['La suma es el eje mayor completo.', 'a = √(49) = 7', '2a = 14']], '14'),
    ej(1, 'Alta o ancha', '¿En qué eje están los focos de la elipse x²/4 + y²/20 = 1?', [DAT.elipse], [['El número mayor, 20, está debajo de y²: la elipse es alta.'], ['Los focos van sobre el eje mayor.']], 'en el eje y'),
    ej(1, 'Los extremos', '¿Cuáles son los extremos del eje mayor de la elipse x²/100 + y²/64 = 1?', [DAT.elipse], [['El número mayor está debajo de x², así que el eje mayor es horizontal.', 'a = √(100) = 10']], '(10; 0) y (−10; 0)'),
    ej(2, 'Desde los focos', 'Una elipse tiene los focos en (6; 0) y (−6; 0) y su semieje mayor mide 10. ¿Cuál es su ecuación?', [DAT.elipse, DAT.bac], [['Se halla b.', 'b² = 100 − 36 = 64'], ['El eje mayor es horizontal.', '{x²¦100} + {y²¦64} = 1']], 'x²/100 + y²/64 = 1'),
    ej(2, 'La excentricidad', '¿Cuánto vale la excentricidad de la elipse x²/25 + y²/16 = 1?', [DAT.bac, DAT.exc], [['Se halla c.', 'c² = 25 − 16 = 9', 'c = 3'], ['La excentricidad compara c con a.', 'e = 3/5 = 0,6']], '0,6'),
    ej(2, 'La altura de la elipse', 'Una elipse con centro en (0; 0) tiene un foco en (0; 5) y pasa por (0; 13). ¿Cuánto mide su semieje menor?', [DAT.bac], [['El punto (0; 13) es un extremo del eje mayor, que es vertical.', 'a = 13', 'c = 5'], ['Se usa la relación de los semiejes.', 'b² = 169 − 25 = 144', 'b = 12']], '12'),
    ej(2, 'El centro movido', '¿Dónde están los focos de la elipse (x − 2)²/25 + (y + 1)²/9 = 1?', [DAT.bac, 'Si el centro está en (h; k), x pasa a x − h e y, a y − k'], [['El centro es (2; −1) y el eje mayor es horizontal.', 'c² = 25 − 9 = 16', 'c = 4'], ['Los focos están a 4 del centro, a cada lado.', '2 + 4 = 6', '2 − 4 = −2']], '(6; −1) y (−2; −1)'),
    ej(2, 'El arco de la ventana', 'Un arco con forma de media elipse mide 10 m de ancho y 3 m de alto. ¿Qué altura tiene a 1 m de uno de sus extremos?', [DAT.elipse], [['Con el centro en el suelo, a = 5 y b = 3. A 1 m del extremo, x = 4.', '{4²¦25} + {y²¦9} = 1'], ['Se despeja y.', 'y² = 9 · {9¦25}', 'y = 9/5 = 1,8']], '1,8 m'),
    ej(3, 'Las estacas del jardín', 'Una jardinera quiere un cantero en forma de elipse de 8 m de largo y 4 m de ancho. Lo traza con una cuerda y dos estacas. ¿A qué distancia del centro va cada estaca?', [DAT.bac], [['Los semiejes miden la mitad del largo y del ancho.', 'a = 4', 'b = 2'], ['Las estacas son los focos.', 'c² = 16 − 4 = 12', 'c = 2√3 ≈ 3,46'],
      ['El √20 suma los cuadrados en vez de restarlos. El 2 es b, el 4 es a y el 6 suma a y b.']], '2√3 m', { alt: alt('2√3 m', 1, ['√20 m', '2 m', '4 m', '6 m']) }),
    ej(3, 'El largo de la cuerda', 'Dos clavos están a 6 cm uno del otro, y la elipse que trazan debe tener un semieje menor de 4 cm. ¿Cuánto debe medir la cuerda?', [DAT.bac, DAT.suma], [['Cada clavo está a 3 cm del centro.', 'c = 3', 'b = 4'], ['Se halla a, y la cuerda mide 2a.', 'a² = 9 + 16 = 25', 'a = 5', '2a = 10'],
      ['El 5 es a, la mitad de la cuerda. El 14 suma el doble de 3 y de 4. El 2√7 resta 9 de 16 en vez de sumarlos y duplica la raíz, y el 8 es el eje menor.']], '10 cm', { alt: alt('10 cm', 4, ['5 cm', '14 cm', '2√7 cm', '8 cm']) }),
    ej(3, 'Un punto de la elipse', 'El punto (3; k), con k positivo, está en la elipse x²/25 + y²/16 = 1. ¿Cuánto vale k?', [DAT.elipse], [['Se reemplaza x = 3.', '{9¦25} + {k²¦16} = 1', 'k² = 16 · {16¦25}'], ['Se saca la raíz.', 'k = 16/5 = 3,2'],
      ['El 4 es b, el punto más alto. El √7 resta 9 de 16, el 2,4 multiplica b por 3/5, y el 5 es a.']], '3,2', { alt: alt('3,2', 0, ['4', '√7', '2,4', '5']) }),
    ej(3, 'La forma por la excentricidad', 'Una elipse tiene un eje mayor de 20 y una excentricidad de 0,8. ¿Cuánto mide su eje menor?', [DAT.exc, DAT.bac], [['El semieje mayor es la mitad del eje mayor: a = 20 ÷ 2 = 10. La excentricidad da c.', 'c = 0,8 · 10 = 8'], ['Se halla b y se duplica.', 'b² = 100 − 64 = 36', 'b = 6', '2b = 12'],
      ['El 6 es el semieje menor. El 16 es la distancia entre los focos. El 8 es c, y el 20 es el eje mayor.']], '12', { alt: alt('12', 3, ['6', '16', '8', '20']) }),
    ej(3, 'Cerca y lejos del foco', 'Un cometa gira en una elipse con el Sol en un foco. Su menor distancia al Sol es 1 y la mayor, 15, en unidades astronómicas. ¿Cuánto vale la excentricidad de su órbita?', [DAT.exc, 'Las distancias menor y mayor al foco están en los extremos del eje mayor'], [['Las dos distancias suman el eje mayor.', '2a = 1 + 15 = 16', 'a = 8'], ['El foco está a c del centro.', 'c = 8 − 1 = 7', 'e = 7/8 = 0,875'],
      ['El 0,0625 es 1/16. El 1,75 divide 2c entre a. El 0,125 es (a − c)/a, y el 15 compara las dos distancias.']], '0,875', { alt: alt('0,875', 2, ['0,0625', '1,75', '0,125', '15']) }),
  ];
  // «En el mundo» 3. NASA, Moon Fact Sheet (NSSDC, actualizada el 11 ene 2024): perigeo 0,3633 y apogeo 0,4055 millones de
  // km (medios). La órbita es, en muy buena aproximación, una elipse con la Tierra en un foco.
  const MUNDO_3 = {
    hecho: 'La Luna se acerca y se aleja de la Tierra',
    parrafos: ['La órbita de la Luna es, en muy buena aproximación, una elipse con la Tierra en uno de sus focos. Según la NASA, en el punto más cercano, el perigeo, los centros de la Tierra y de la Luna quedan a unos 363 300 km, y en el más lejano, el apogeo, a unos 405 500 km.',
      'El perigeo y el apogeo están en los dos extremos del eje mayor de la órbita, a cada lado del foco. Por eso, juntas, las dos distancias suman el eje mayor completo, 2a, y su diferencia es la distancia entre los dos focos, 2c.'],
    pregunta: { texto: '¿Cuánto mide el semieje mayor de la órbita de la Luna?',
      opciones: [{ id: 'c', texto: '384 400 km', correcta: true },
        { id: 'eje', texto: '768 800 km', error: 'H-MITAD', siFuera: 'Bien sumar las dos distancias. Pero esa suma es el eje mayor completo, 2a, y el semieje es su mitad.' },
        { id: 'dif', texto: '21 100 km', error: 'D-DIF', siFuera: 'Bien usar las dos distancias. Pero la mitad de su diferencia es c, la distancia del centro de la elipse a la Tierra.' }],
      porque: 'El eje mayor mide 363 300 + 405 500 = 768 800 km, así que a es su mitad: 384 400 km.' },
    fuente: 'NASA, Moon Fact Sheet (National Space Science Data Center), actualizada en 2024.',
    voz: 'La Luna no está siempre a la misma distancia.',
  };
  const elipseIdea = {
    id: 'elipse',
    titulo: 'Dos clavos y una cuerda',
    pregunta: '¿Qué curva forman los puntos cuyas distancias a dos puntos suman siempre lo mismo?',
    temas: ['Elipse'],
    pieza: PZ,
    aprendizaje: 'La elipse reúne los puntos cuyas distancias a los dos focos suman 2a; sus semiejes cumplen b² = a² − c².',
    actividad: 'Llevar un lápiz con la cuerda tensa entre dos clavos y separar los clavos.',
    lee: { tarjetas: [
      { titulo: 'Dos clavos y una cuerda', texto: 'Un carpintero clava dos clavos, F₁ y F₂, y amarra a ellos una cuerda más larga que la distancia entre ambos. Con el lápiz tensa la cuerda y da la vuelta. En cada punto P, los dos tramos, PF₁ y PF₂, suman el largo de la cuerda, que se llama 2a.', ecuacion: EC('PF₁ + PF₂ = 2a') },
      { titulo: 'Focos, centro y semiejes', texto: 'La curva es una elipse, una de las cónicas, y los clavos son sus focos. Cada foco queda a una distancia c del centro. El semieje mayor, a, va del centro al punto más lejano de la curva, y el semieje menor, b, al más cercano. La cuerda solo alcanza si a es mayor que c.' },
      { titulo: 'Qué mirar al jugar', texto: 'La cuerda mide 10, así que a = 5. Lleva el lápiz alrededor y mira que los dos tramos cambian, pero su suma no. Después separa o junta los clavos y fíjate en cómo cambia la forma.' },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La cuerda mide 10. Mueve el lápiz con el control de abajo y separa los clavos con c.',
      mision: { texto: 'Con los clavos en 3 y −3, lleva el lápiz al punto más cercano a F₁.', logrado: v => v.c === 3 && v.t === 180,
        bien: 'Ahí PF₁ = 2 y PF₂ = 8: suman 10, como en cualquier otro punto.', pista: 'Pon c en 3 y lleva el lápiz al extremo izquierdo.' },
      voz: 'Mira qué tramo se acorta mientras el otro se alarga.',
      leyenda: [{ s: C('PF₁'), t: 'el tramo de cuerda hasta el clavo F₁' }, { s: C('PF₂'), t: 'el tramo hasta el clavo F₂' }],
      controles: [
        { id: 'c', etiqueta: 'c', color: 'c-h', min: 0, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 't', etiqueta: 'lápiz P', min: 0, max: 330, paso: 30, inicio: 60, unidad: '°', decimales: 0 },
      ],
      arrastres: [
        { id: 'lapiz-p', etiqueta: 'lápiz P sobre la curva', donde: v => { const bb = bDeC(v.c); return TP().enPx(carpintero(v), A3 * cos(v.t), bb * sen(v.t)); },
          mover: (q, v) => { const z = TP().delPx(carpintero(v), q); return { t: angExc(z.x / A3, z.y / bDeC(v.c)) }; } },
        { id: 'foco-2', etiqueta: 'clavo F₂: cambia c', donde: v => TP().enPx(carpintero(v), v.c, 0), mover: (q, v) => ({ c: TP().delPx(carpintero(v), q).x }) },
      ],
      dibujo: v => ({ datos: carpintero(v), estado: {} }),
      lectura: v => { const d1 = A3 + v.c * cos(v.t), d2 = A3 - v.c * cos(v.t), ex = x => Math.abs(x - Math.round(x * 100) / 100) < 1e-9 ? '=' : '≈';
        return EC(`PF₁ ${ex(d1)} ${f(d1)}`, `PF₂ ${ex(d2)} ${f(d2)}`, 'PF₁ + PF₂ = 10'); },
      minimo: 3,
    },
    predice: {
      pregunta: 'El carpintero pone ahora los clavos en (0; 4) y (0; −4) y usa la misma cuerda de 10. ¿Qué ecuación tiene la elipse que dibuja?',
      datos: ['La cuerda mide 10', 'Cada clavo está a 4 del centro, uno arriba y otro abajo'],
      voz: 'Piensa primero si la elipse sale ancha o alta.',
      opciones: [
        { id: 'c', texto: 'x²/9 + y²/25 = 1', correcta: true },
        mal('eje', 'x²/25 + y²/9 = 1', 'D-EJE', 'hallar a² = 25 y b² = 9', 'los clavos están en el eje y: la elipse es alta y el 25 va debajo de y²'),
        mal('usa-c', 'x²/16 + y²/25 = 1', 'ELI-C', 'poner a² = 25 debajo de y²', 'el 16 es c², y el ancho sale de b² = 25 − 16'),
        mal('a', 'x²/9 + y²/16 = 1', 'D-DIST', 'hallar b² = 9', 'el semieje mayor es a = 5, la mitad de la cuerda, y no c = 4'),
      ],
      dibujo: { datos: { ventana: V(-6, 6, -5.8, 5.8), numeros: 1, puntos: [{ x: 0, y: 4, rotulo: 'F₁(0; 4)', lado: 'e' }, { x: 0, y: -4, rotulo: 'F₂(0; −4)', lado: 'e' }], objetos: [{ tipo: 'clavo', x: 0, y: 4 }, { tipo: 'clavo', x: 0, y: -4 }], alt: 'Dos clavos en (0; 4) y (0; −4), sin la curva' }, estado: {} },
      revelar: { datos: { ventana: V(-6, 6, -5.8, 5.8), numeros: 1, curvas: [elip(0, 0, 5, 3, true, { rotulo: 'x²/9 + y²/25 = 1', en: [2.2, 4.4], lado: 'e' })], segmentos: [{ de: [3, 0], a: [0, 4], color: 'i', rotulo: '5' }, { de: [3, 0], a: [0, -4], color: 'o', rotulo: '5' }], objetos: [{ tipo: 'clavo', x: 0, y: 4 }, { tipo: 'clavo', x: 0, y: -4 }], alt: 'La elipse alta x²/9 + y²/25 = 1; desde (3; 0), cada tramo mide 5' }, estado: {} },
      coincide: 'Coincide: la elipse es alta, a = 5 y b = 3.',
      noCoincide: 'Revisemos: la cuerda da a = 5 y los clavos, c = 4. En el costado, b² = 25 − 16 = 9, y el 25 va debajo de y² porque la elipse es alta.',
    },
    mira: {
      haz: ['Lleva el lápiz al costado', 'Busca el triángulo', 'Escribe la ecuación'],
      voz: 'Sigue la cuerda: primero los clavos, después el punto del costado.',
      datos: { ventana: V(-6, 6, -5.8, 5.8), numeros: 1, curvas: [elip(0, 0, 5, 3, true, { desde: 4 })], segmentos: [{ de: [3, 0], a: [0, 4], color: 'i', rotulo: 'a', desde: 2 }, { de: [3, 0], a: [0, -4], color: 'o', desde: 2 }, { de: [0, 0], a: [0, 4], color: 'h', rotulo: 'c', lado: 'adentro', desde: 3 }, { de: [0, 0], a: [3, 0], color: 'tinta', rotulo: 'b', lado: 'adentro', desde: 3 }],
        puntos: [{ x: 0, y: 4, rotulo: 'F₁', lado: 'no' }, { x: 0, y: -4, rotulo: 'F₂', lado: 'so' }, { x: 3, y: 0, rotulo: '(b; 0)', lado: 'e', desde: 2 }], objetos: [{ tipo: 'clavo', x: 0, y: 4 }, { tipo: 'clavo', x: 0, y: -4 }], alt: 'Los clavos en (0; 4) y (0; −4), el punto del costado y el triángulo de lados a, b y c' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Los clavos están en el eje y, así que el eje mayor es vertical: la elipse sale alta.' },
        { estado: { corte: 2 }, texto: 'La cuerda mide 10. En el punto del costado los dos tramos son iguales: cada uno mide 5, que es a.', ecuacion: EC('2a = 10', 'a = 5') },
        { estado: { corte: 3 }, texto: 'El tramo, el semieje b y la distancia c del centro al clavo forman un triángulo rectángulo.', ecuacion: EC('b² = a² − c²', 'b² = 25 − 16 = 9') },
        { estado: { corte: 4 }, texto: 'El número mayor va debajo de y², porque el eje mayor es vertical.', ecuacion: EC('{x²¦9} + {y²¦25} = 1') },
      ],
    },
    regla: {
      texto: 'La elipse reúne los puntos cuyas distancias a los dos focos suman 2a. Con centro (0; 0) y focos en el eje x, su ecuación lleva a² debajo de x² y b² debajo de y², con b² = a² − c². Si los focos están en el eje y, a² va debajo de y². En el ejemplo, a = 13 y c = 12.',
      ecuacion: EC('PF₁ + PF₂ = 2a', '{x²¦a²} + {y²¦b²} = 1', 'b² = a² − c²', 'b² = 169 − 144 = 25'),
      condicion: 'a es mayor que c: si no, la cuerda no alcanza.',
      voz: 'El número mayor dice hacia dónde se estira la elipse.',
      dibujo: FIG({ ventana: V(-14, 14, -8, 8), numeros: 2, curvas: [elip(0, 0, 13, 5, false, { rotulo: 'x²/169 + y²/25 = 1', en: [0, 6.6], lado: 'ne' })], segmentos: [{ de: [0, 0], a: [12, 0], color: 'h', rotulo: 'c = 12', lado: 'adentro' }, { de: [0, 5], a: [12, 0], color: 'f', rotulo: 'a = 13' }], puntos: [{ x: -12, y: 0, rotulo: 'F₁', lado: 'n' }, { x: 12, y: 0, rotulo: 'F₂', lado: 'n' }], alt: 'Elipse de semiejes 13 y 5 con focos en (12; 0) y (−12; 0)' }),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: PZ, voz: 'Busca a: es la mitad de la cuerda o la raíz del número mayor.', generar: s => ahoraCaso(TIPOS3, s) },
  };


  // ---------- Idea 4: la hipérbola, la diferencia que no cambia ----------
  // Cambia: la diferencia 2a y el lugar de P en la rama · Permanece: las dos antenas en (±5; 0) · Progresa: PF₁ y PF₂, que
  // crecen juntos sin que cambie su diferencia · Se reserva: qué forma toma la rama lejos del centro (la predicción) · Debe
  // verse: dos ramas que no se cierran, cada una alrededor de un foco.
  const C4 = 5, VJ4 = V(-7.2, 7.2, -5.6, 5.6);
  const bDeA = a => Math.sqrt(C4 * C4 - a * a);
  // El control u (−1,5 a 1,5) se conserva; el parámetro de la rama es K4 · u, para que P quede siempre dentro del dibujo.
  const K4 = 0.64;
  const tMax = (a, bb, X, Y) => Math.min(Math.asinh(Y / bb), Math.acosh(X / a));
  function estaciones(v) {
    const bb = bDeA(v.a), Pp = [v.a * Math.cosh(K4 * v.u), bb * Math.sinh(K4 * v.u)];
    return {
      ventana: VJ4, numeros: 1,
      curvas: [hiper(v.a, bb, false, tMax(v.a, bb, 7.1, 5.5))],
      segmentos: [{ de: Pp, a: [-C4, 0], color: 'i', rotulo: 'PF₁' }, { de: Pp, a: [C4, 0], color: 'o', rotulo: 'PF₂', lado: 'adentro' }],
      puntos: [{ x: -C4, y: 0, rotulo: 'F₁', lado: 'so' }, { x: C4, y: 0, rotulo: 'F₂', lado: 'se' }, { x: Pp[0], y: Pp[1], color: 'f', rotulo: 'P', lado: Pp[1] >= 0 ? 'no' : 'so' }],
      objetos: [{ tipo: 'poste', x: -C4, y: 0 }, { tipo: 'poste', x: C4, y: 0 }],
      alt: `Antenas en (−5; 0) y (5; 0) y P${par(Pp[0], Pp[1])} en la rama derecha de una hipérbola con 2a = ${f(2 * v.a)}`,
    };
  }
  const ecHip = (A, B, vert) => (vert ? `y²/${f(A)} − x²/${f(B)} = 1` : `x²/${f(A)} − y²/${f(B)} = 1`);
  // Ternas (c; a; b) con c la hipotenusa: la hipérbola existe porque c > a y b es real.
  const TERNAS_H = [[5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8]];
  function casoEcHip(r) {
    const [cc, a, bb] = r.uno(TERNAS_H), vert = r.uno([false, true]), F = vert ? `(0; ${f(cc)}) y (0; ${f(-cc)})` : `(${f(cc)}; 0) y (${f(-cc)}; 0)`;
    const ec = ecHip(a * a, bb * bb, vert);
    const ctx = ['Dos antenas de radio están en', 'Dos micrófonos están en', 'Dos faros están en', 'Dos sensores están en', 'Dos boyas están en'][r.variante];
    return { pregunta: `${ctx} ${F}. Los puntos cuyas distancias a esos dos puntos se diferencian en ${f(2 * a)} forman una hipérbola. ¿Cuál es su ecuación?`, datos: [DAT.dif, DAT.cab],
      ops: opciones(ec,
        mal('elipse', vert ? `x²/${f(bb * bb)} + y²/${f(a * a)} = 1` : `x²/${f(a * a)} + y²/${f(bb * bb)} = 1`, 'H-CLASE', `hallar a² = ${f(a * a)} y b² = ${f(bb * bb)}`, 'una diferencia de distancias da una resta entre los cuadrados, no una suma'),
        mal('cambia', ecHip(bb * bb, a * a, vert), 'D-EJE', `hallar b² = ${f(bb * bb)}`, `a² va con la letra del eje de los focos, y a = ${f(a)} es la mitad de ${f(2 * a)}`),
        mal('suma', ecHip(a * a, cc * cc + a * a, vert), 'H-SUMA', `hallar a = ${f(a)}`, 'en la hipérbola, b² = c² − a²; aquí se sumó')),
      sol: ['La diferencia es 2a; los focos dan c, y b sale de c² = a² + b².', `a = ${f(a)}`, `b² = ${f(cc * cc)} − ${f(a * a)} = ${f(bb * bb)}`, ec],
      pasos: [P('pide', 'Piden la ecuación de la hipérbola con centro en el origen.'), P('datos', `La diferencia es 2a = ${f(2 * a)}, así que a = ${f(a)}. Cada foco está a c = ${f(cc)} del centro.`),
        P('regla', 'En la hipérbola, c es el mayor de los tres, y b sale de restar.', 'b² = c² − a²'), P('cuentas', `Los focos están en el eje ${vert ? 'y' : 'x'}: ${vert ? 'y²' : 'x²'} va primero, con signo +.`, `b² = ${f(cc * cc)} − ${f(a * a)} = ${f(bb * bb)}`, ec),
        P('sentido', `c = ${f(cc)} es mayor que a = ${f(a)}: la diferencia es menor que la distancia entre los focos, y la curva existe.`)],
      resp: ec, _v: { tipo: 'ecHip', a, b: bb, c: cc, vert } };
  }
  function casoAsintotas(r) {
    const [, a, bb] = r.uno(TERNAS_H.concat([[0, 2, 3], [0, 3, 2], [0, 2, 5], [0, 4, 6], [0, 1, 2]])), vert = r.uno([false, true]), ec = ecHip(a * a, bb * bb, vert);
    const m = vert ? frac(a, bb) : frac(bb, a), inv = vert ? frac(bb, a) : frac(a, bb), pd = q => (q.includes('/') ? `(${q})` : q), t = q => `y = ${pd(q)}x e y = −${pd(q)}x`;
    const q = (u, w) => frac(u, w);
    return { pregunta: `¿Cuáles son las asíntotas de la hipérbola ${ec}?`, datos: [DAT.asin, 'Si y² va primero, las asíntotas son y = (a/b)x e y = −(a/b)x'],
      ops: opciones(t(m),
        mal('inv', t(inv), 'D-RAZON', 'escribir dos rectas por el centro con pendientes opuestas', `se invirtió el cociente: con ${vert ? 'y²' : 'x²'} primero, la pendiente es ${vert ? 'a entre b' : 'b entre a'}, ${m}`),
        mal('cuad', t(vert ? q(a * a, bb * bb) : q(bb * bb, a * a)), 'H-RADIO', 'dividir en el orden correcto', 'se dividieron los cuadrados, y van sus raíces'),
        mal('una', `y = ${pd(m)}x`, 'H-RAMA', `hallar la pendiente ${m}`, 'la hipérbola tiene dos asíntotas, una con cada signo')),
      sol: ['Las asíntotas pasan por el centro con pendiente igual al cociente de los semiejes.', `a = ${f(a)}`, `b = ${f(bb)}`, `pendiente: ${m}`],
      pasos: [P('pide', 'Piden las dos rectas a las que se acercan las ramas.'), P('datos', 'Los semiejes son las raíces de los números de abajo.', `a = √(${f(a * a)}) = ${f(a)}`, `b = √(${f(bb * bb)}) = ${f(bb)}`),
        P('regla', vert ? 'Si y² va primero, la rama sube a unidades por cada b de avance.' : 'Si x² va primero, la rama sube b unidades por cada a de avance.', vert ? 'y = ±(a/b)x' : 'y = ±(b/a)x'), P('cuentas', 'Se escriben las dos rectas por el centro.', t(m)),
        P('sentido', 'Las dos asíntotas se cruzan en el centro y forman una X; cada rama queda entre ellas.')],
      resp: t(m), _v: { tipo: 'asintotas', a, b: bb, vert } };
  }
  function casoOtroFoco(r) {
    const [cc, a] = r.uno(TERNAS_H), d1 = r.ent(cc - a, cc - a + 6), d2 = d1 + 2 * a;
    return { pregunta: `Las estaciones F₁(${f(-cc)}; 0) y F₂(${f(cc)}; 0) son los focos de una hipérbola con 2a = ${f(2 * a)}. Un barco en la rama derecha está a ${f(d1)} de F₂. ¿A qué distancia está de F₁?`, datos: [DAT.dif, 'La rama derecha rodea a F₂: sus puntos están más cerca de F₂ que de F₁'],
      ops: opciones(f(d2), ...(() => {
        // Variantes (auditoría, 24 dic): la correcta queda 3.ª, la mayor, 2.ª, la mayor y 2.ª, no siempre entre los otros.
        const M = {
          a: mal('a', f(d1 + a), 'H-MITAD', 'sumar a la distancia conocida', `la diferencia es 2a = ${f(2 * a)}, no a`),
          resta: mal('resta', f(Math.abs(d1 - 2 * a)), 'H-SIGNO', `usar la diferencia ${f(2 * a)}`, 'en la rama derecha, F₁ es el foco lejano: se suma, no se resta'),
          '2c': mal('2c', f(d1 + 2 * cc), 'D-DIF', 'sumar a la distancia conocida', `se sumó la distancia entre los focos, ${f(2 * cc)}, y la diferencia es 2a`),
          solo: mal('solo', f(2 * a), 'D-DIF', `usar la diferencia ${f(2 * a)}`, `${f(2 * a)} es la diferencia de las dos distancias, no la distancia a F₁: falta sumarle ${f(d1)}`),
          doble: mal('doble', f(d1 + 4 * a), 'H-MITAD', 'sumar a la distancia conocida', `se sumó 2a dos veces, y la diferencia ${f(2 * a)} se suma una sola vez`),
        };
        return [['a', 'resta', '2c'], ['a', 'resta', 'solo'], ['resta', '2c', 'doble'], ['a', 'solo', 'resta'], ['resta', 'doble', '2c']][(r.variante || 0) % 5].map(k => M[k]);
      })()),
      sol: ['En la rama derecha, la distancia al foco lejano es la cercana más 2a.', `PF₁ − PF₂ = ${f(2 * a)}`, `PF₁ = ${f(d1)} + ${f(2 * a)} = ${f(d2)}`],
      pasos: [P('pide', 'Piden PF₁, la distancia del barco al foco F₁.'), P('datos', `El barco está en la rama derecha, más cerca de F₂: PF₂ = ${f(d1)}.`),
        P('regla', 'En la hipérbola, la diferencia de las dos distancias vale 2a.', 'PF₁ − PF₂ = 2a'), P('cuentas', 'Se despeja la distancia al foco lejano.', `PF₁ = ${f(d1)} + ${f(2 * a)} = ${f(d2)}`),
        P('sentido', `PF₂ = ${f(d1)} no baja de c − a = ${f(cc - a)}, la distancia del vértice al foco: el barco puede estar ahí.`)],
      resp: f(d2), _v: { tipo: 'otroFoco', a, c: cc, d1 } };
  }
  const TIPOS4 = [casoEcHip, casoAsintotas, casoOtroFoco];
  const EJEMPLOS_4 = [
    ej(1, 'Los vértices', '¿Cuáles son los vértices de la hipérbola x²/16 − y²/9 = 1?', [DAT.hip], [['x² va primero, así que los vértices están en el eje x.', 'a = √(16) = 4']], '(4; 0) y (−4; 0)'),
    ej(1, 'Los focos', '¿Dónde están los focos de la hipérbola x²/9 − y²/16 = 1?', [DAT.hip, DAT.cab], [['En la hipérbola, c² es la suma de los dos números.', 'c² = 9 + 16 = 25', 'c = 5']], '(5; 0) y (−5; 0)'),
    ej(1, 'La diferencia', 'Un punto P está en la hipérbola x²/36 − y²/13 = 1. ¿Cuánto vale la diferencia de sus distancias a los focos, sin signo?', [DAT.dif], [['La diferencia es 2a.', 'a = √(36) = 6', '2a = 12']], '12'),
    ej(1, 'Las asíntotas', '¿Cuáles son las asíntotas de la hipérbola x²/4 − y²/9 = 1?', [DAT.asin], [['Aquí a = 2 y b = 3.', 'y = (3/2)x', 'y = −(3/2)x']], 'y = (3/2)x e y = −(3/2)x'),
    ej(1, 'Hacia dónde abre', '¿En qué eje están los focos de la hipérbola y²/25 − x²/11 = 1?', [DAT.hip], [['El término positivo es el de y², así que las ramas abren hacia arriba y hacia abajo.'], ['Los focos están sobre ese eje.']], 'en el eje y'),
    ej(2, 'Desde focos y vértices', 'Una hipérbola tiene los focos en (10; 0) y (−10; 0) y los vértices en (6; 0) y (−6; 0). ¿Cuál es su ecuación?', [DAT.hip, DAT.cab], [['Se halla b.', 'b² = 100 − 36 = 64'], ['Se arma la ecuación.', '{x²¦36} − {y²¦64} = 1']], 'x²/36 − y²/64 = 1'),
    ej(2, 'La excentricidad', '¿Cuánto vale la excentricidad de la hipérbola x²/16 − y²/9 = 1?', [DAT.cab, DAT.exc], [['Se halla c.', 'c² = 16 + 9 = 25', 'c = 5'], ['En la hipérbola, c es mayor que a.', 'e = 5/4 = 1,25']], '1,25'),
    ej(2, 'Con una asíntota', 'Una hipérbola tiene los vértices en (3; 0) y (−3; 0), y una de sus asíntotas es y = 2x. ¿Cuál es su ecuación?', [DAT.asin], [['La pendiente de la asíntota es b/a.', 'b/3 = 2', 'b = 6'], ['Se arma la ecuación.', '{x²¦9} − {y²¦36} = 1']], 'x²/9 − y²/36 = 1'),
    ej(2, 'Ramas verticales', '¿Dónde están los focos de la hipérbola y²/9 − x²/40 = 1?', [DAT.cab], [['Las ramas abren en vertical, así que los focos están en el eje y.', 'c² = 9 + 40 = 49', 'c = 7']], '(0; 7) y (0; −7)'),
    ej(2, 'Un punto de la rama', 'El punto (5; k), con k positivo, está en la hipérbola x²/9 − y²/16 = 1. ¿Cuánto vale k?', [DAT.hip], [['Se reemplaza x = 5.', '{25¦9} − {k²¦16} = 1', 'k² = 16 · {16¦9}'], ['Se saca la raíz.', 'k = 16/3']], '16/3'),
    ej(3, 'El foco lejano', 'Un punto de la rama derecha de x²/16 − y²/9 = 1 está a 3 del foco (5; 0). ¿A qué distancia está del otro foco?', [DAT.dif], [['En la rama derecha, el foco cercano es (5; 0).', '2a = 8'], ['Al foco lejano hay 2a más.', '3 + 8 = 11'],
      ['El 7 suma a en vez de 2a. El 8 es 2a, el 5 resta 3 de 8, y el 13 suma la distancia entre los focos.']], '11', { alt: alt('11', 2, ['7', '8', '5', '13']) }),
    ej(3, 'Ramas que no se cierran', 'Las dos ramas de una curva no se cierran. Sus focos son (5; 0) y (−5; 0), y sus vértices, (3; 0) y (−3; 0). ¿Cuánto vale b²?', [DAT.cab], [['Las ramas abiertas dicen que es una hipérbola, así que c es el mayor.', 'c² = a² + b²'], ['Se despeja b².', 'b² = 25 − 9 = 16'],
      ['El 34 suma c² y a². El 4 es b, el 8 suma c y a, y el 2 resta c menos a.']], '16', { alt: alt('16', 0, ['34', '4', '8', '2']) }),
    ej(3, 'Asíntotas y focos', 'Las asíntotas de una hipérbola son y = (3/4)x e y = −(3/4)x, y sus focos están en (10; 0) y (−10; 0). ¿Cuál es su ecuación?', [DAT.asin, DAT.cab], [['Las asíntotas dan b/a = 3/4: a = 4t y b = 3t.', 'c² = 16t² + 9t² = 25t²', '5t = 10'], ['Con t = 2, a = 8 y b = 6.', '{x²¦64} − {y²¦36} = 1'],
      ['x²/16 − y²/9 = 1 tiene esas asíntotas, pero focos en (±5; 0). x²/36 − y²/64 = 1 cambia a y b. x²/64 + y²/36 = 1 es una elipse, y x²/100 − y²/36 = 1 toma c como si fuera a.']], 'x²/64 − y²/36 = 1', { alt: alt('x²/64 − y²/36 = 1', 4, ['x²/16 − y²/9 = 1', 'x²/36 − y²/64 = 1', 'x²/64 + y²/36 = 1', 'x²/100 − y²/36 = 1']) }),
    ej(3, 'Semiejes iguales', 'Una hipérbola tiene a = b y sus focos en (6; 0) y (−6; 0). ¿Cuánto vale a²?', [DAT.cab], [['Con a = b, la relación queda c² = 2a².', '36 = 2a²'], ['Se despeja.', 'a² = 18'],
      ['El 36 es c². El 6 es c, el 9 toma a como la mitad de c, y el 72 es el doble de c².']], '18', { alt: alt('18', 1, ['36', '6', '9', '72']) }),
    ej(3, 'Dos micrófonos', 'Dos micrófonos están en (5; 0) y (−5; 0), en metros. Un disparo llega al de la izquierda cuando el sonido ya recorrió 6 m más que hasta el de la derecha. ¿En qué curva está el disparo?', [DAT.dif, DAT.cab], [['La diferencia de distancias es 6: 2a = 6 y c = 5.', 'a = 3', 'b² = 25 − 9 = 16'], ['Está más cerca del micrófono de la derecha: en la rama derecha.', '{x²¦9} − {y²¦16} = 1, con x positivo'],
      ['La rama izquierda sería si estuviera más cerca de (−5; 0). x²/9 + y²/16 = 1 es una elipse. x²/36 − y²/16 = 1 usa 2a como a, y x²/9 − y²/34 = 1 suma c² y a².']], 'la rama derecha de x²/9 − y²/16 = 1', { alt: alt('la rama derecha de x²/9 − y²/16 = 1', 3, ['la rama izquierda de x²/9 − y²/16 = 1', 'x²/9 + y²/16 = 1', 'x²/36 − y²/16 = 1', 'x²/9 − y²/34 = 1']) }),
  ];
  // «En el mundo» 4. Federal Register, 7 ene 2010 (Guardia Costera de EE. UU.): Loran-C es un sistema de radionavegación
  // hiperbólico, de baja frecuencia; la Guardia Costera dejó de transmitir sus señales el 8 de febrero de 2010.
  const MUNDO_4 = {
    hecho: 'Los barcos se ubicaban con hipérbolas',
    parrafos: ['Durante décadas, muchos barcos y aviones se guiaron con Loran-C, una red de estaciones de radio que emitían pulsos sincronizados. El receptor del barco no medía la distancia a cada estación, sino la diferencia entre los tiempos de llegada de los pulsos de dos estaciones.',
      'Esa diferencia de tiempos da una diferencia de distancias fija, así que el barco estaba sobre una hipérbola con las dos estaciones como focos. Con otro par de estaciones salía otra hipérbola, y el cruce de las dos daba la posición. La Guardia Costera de Estados Unidos apagó sus estaciones el 8 de febrero de 2010.'],
    pregunta: { texto: 'Dos estaciones están en (−300; 0) y (300; 0), en km. Un barco que navega sobre el eje x está 200 km más cerca de la primera que de la segunda. ¿Dónde está?',
      opciones: [{ id: 'c', texto: '(−100; 0)', correcta: true },
        { id: 'lado', texto: '(100; 0)', error: 'H-RAMA', siFuera: 'Bien buscar un punto a 100 del centro. Pero ahí el barco queda más cerca de la segunda estación, y debe estar más cerca de la primera.' },
        { id: 'a', texto: '(−200; 0)', error: 'H-MITAD', siFuera: 'Bien ponerlo del lado de la primera estación. Pero ahí está a 100 km de ella y a 500 km de la otra: la diferencia es 400 km.' }],
      porque: 'En (−100; 0), el barco está a 200 km de la primera estación y a 400 km de la segunda: la diferencia es 200 km.' },
    fuente: 'Guardia Costera de EE. UU., aviso de terminación de la señal Loran-C, Federal Register, 7 de enero de 2010.',
    voz: 'Antes del GPS, una diferencia de tiempos bastaba para saber dónde estabas.',
  };
  const hiperbolaIdea = {
    id: 'hiperbola',
    titulo: 'La diferencia que no cambia',
    pregunta: '¿Qué curva forman los puntos cuyas distancias a dos focos se diferencian siempre en lo mismo?',
    temas: ['Hipérbola'],
    pieza: PZ,
    aprendizaje: 'La hipérbola reúne los puntos cuyas distancias a dos focos se diferencian en 2a; tiene dos ramas y cumple c² = a² + b².',
    actividad: 'Mover un punto por una rama y cambiar la diferencia entre sus dos distancias.',
    lee: { tarjetas: [
      { titulo: 'Restar en lugar de sumar', texto: 'En la elipse, las distancias a los dos focos suman lo mismo. Ahora cambia la condición: un punto P cumple si sus distancias a los focos F₁ y F₂ se diferencian siempre en el mismo número, 2a. La diferencia se toma sin signo, la mayor menos la menor.', ecuacion: EC('|PF₁ − PF₂| = 2a') },
      { titulo: 'Dos ramas', texto: 'Los puntos que cumplen forman una hipérbola. Tiene dos ramas separadas: en una, los puntos están más cerca de F₂; en la otra, más cerca de F₁. Cada foco está a una distancia c del centro, y aquí c es mayor que a, porque la diferencia de dos lados de un triángulo es menor que el tercero.' },
      { titulo: 'Qué mirar al jugar', texto: 'Las antenas están en (−5; 0) y (5; 0). Mueve P por la rama de la derecha y mira las dos distancias: crecen juntas y su diferencia no cambia. Después cambia a para abrir o cerrar las ramas.' },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Las antenas están en (−5; 0) y (5; 0). Mueve P por la rama con u y cambia la diferencia 2a con a.',
      mision: { texto: 'Deja P donde PF₂ mida 1. Para eso, sube a hasta 4.', logrado: v => v.a === 4 && v.u === 0,
        bien: 'Listo: en el vértice, PF₂ = 1 y PF₁ = 9. La diferencia es 8, que es 2a.', pista: 'Abre la rama lo menos posible con a y lleva P al vértice.' },
      voz: 'Mira cómo crecen juntas las dos distancias.',
      leyenda: [{ s: C('PF₁'), t: 'distancia de P a la antena izquierda' }, { s: C('PF₂'), t: 'distancia de P a la antena derecha' }],
      controles: [
        { id: 'a', etiqueta: 'a', color: 'c-f', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'u', etiqueta: 'P en la rama', min: -1.5, max: 1.5, paso: 0.5, inicio: 0.5, decimales: 1 },
      ],
      arrastres: [{ id: 'punto-p', etiqueta: 'punto P sobre la rama', donde: v => TP().enPx(estaciones(v), v.a * Math.cosh(K4 * v.u), bDeA(v.a) * Math.sinh(K4 * v.u)),
        mover: (q, v) => ({ u: Math.asinh(TP().delPx(estaciones(v), q).y / bDeA(v.a)) / K4 }) }],
      dibujo: v => ({ datos: estaciones(v), estado: {} }),
      lectura: v => { const d1 = C4 * Math.cosh(K4 * v.u) + v.a, d2 = C4 * Math.cosh(K4 * v.u) - v.a, ex = x => (Math.abs(x - Math.round(x * 100) / 100) < 1e-9 ? '=' : '≈');
        return EC(`PF₁ ${ex(d1)} ${f(d1)}`, `PF₂ ${ex(d2)} ${f(d2)}`, `PF₁ − PF₂ = ${f(2 * v.a)}`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'Con las antenas en (−5; 0) y (5; 0) y una diferencia de 6, imagina que P se va muy lejos del centro por una rama. ¿Qué forma toma la rama allá lejos?',
      datos: ['La diferencia de las dos distancias es siempre 6', 'Lejos del centro, las dos distancias son muy grandes'],
      voz: 'Piensa si la rama se cierra, se dobla o se endereza.',
      opciones: [
        { id: 'c', texto: 'Se pega cada vez más a una recta que pasa por el centro', correcta: true },
        { id: 'cierra', texto: 'Se cierra y vuelve hacia el otro foco, como una elipse', error: 'H-RAMA', siFuera: 'Bien ver que la curva rodea a un foco. Pero la diferencia 6 se cumple con distancias tan grandes como quieras, así que la rama nunca se cierra.' },
        { id: 'vertical', texto: 'Se vuelve una recta vertical, paralela al eje y', error: 'H-ESCALA', siFuera: 'Bien ver que la rama se endereza. Pero no sube en vertical: por cada 3 que se aleja a lo ancho, sube 4.' },
        { id: 'parabola', texto: 'Se abre cada vez más, como una parábola', error: 'H-CLASE', siFuera: 'Bien ver que la rama no se cierra. Pero una parábola se curva sin acercarse a ninguna recta, y esta rama sí se acerca a una.' },
      ],
      // Solo el tramo cerca de los vértices, donde la rama todavía se curva (lector en frío, 24 dic: con más tramo ya se veía
      // recta y adelantaba la respuesta).
      dibujo: { datos: { ventana: V(-6.5, 6.5, -3, 3), numeros: 1, curvas: [hiper(3, 4, false, tMax(3, 4, 6.4, 2.6))], puntos: [{ x: -5, y: 0, rotulo: 'F₁', lado: 's' }, { x: 5, y: 0, rotulo: 'F₂', lado: 's' }], alt: 'Las dos ramas de la hipérbola cerca del centro, sin lo que pasa lejos' }, estado: {} },
      revelar: { datos: { ventana: V(-30, 30, -30, 30), numeros: 10, curvas: [hiper(3, 4, false, tMax(3, 4, 29.5, 29.5))], segmentos: [recta(4 / 3, 0, V(-30, 30, -30, 30), { color: 'f', discontinua: true, rotulo: 'y = (4/3)x' }), recta(-4 / 3, 0, V(-30, 30, -30, 30), { color: 'f', discontinua: true })], alt: 'Vista de lejos: cada rama se pega a las rectas y = (4/3)x e y = −(4/3)x' }, estado: {} },
      coincide: 'Coincide: lejos del centro, la rama casi se confunde con la recta y = (4/3)x.',
      noCoincide: 'Revisemos: con a = 3 y c = 5, b = 4. Lejos del centro, la rama casi coincide con y = (4/3)x o con y = −(4/3)x.',
    },
    mira: {
      haz: ['Despeja y', 'Mira qué pasa lejos', 'Traza las asíntotas'],
      voz: 'Fíjate en qué número deja de importar cuando x es enorme.',
      datos: { ventana: V(-16, 16, -16, 16), numeros: 4, curvas: [hiper(3, 4, false, tMax(3, 4, 15.8, 15.8), { desde: 1 })], segmentos: [recta(4 / 3, 0, V(-16, 16, -16, 16), { color: 'f', discontinua: true, rotulo: 'y = (4/3)x', desde: 3 }), recta(-4 / 3, 0, V(-16, 16, -16, 16), { color: 'f', discontinua: true, desde: 3 })],
        puntos: [{ x: -5, y: 0, rotulo: 'F₁', lado: 's' }, { x: 5, y: 0, rotulo: 'F₂', lado: 's' }], alt: 'Las ramas de x²/9 − y²/16 = 1 y sus asíntotas' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Con 2a = 6 y los focos a 5 del centro: a = 3 y c = 5. En la hipérbola, c es el mayor.', ecuacion: EC('b² = c² − a² = 25 − 9 = 16', '{x²¦9} − {y²¦16} = 1') },
        { estado: { corte: 2 }, texto: 'Se despeja y. Lo que está dentro de la raíz es x² − 9.', ecuacion: EC('y = ±{4¦3}√(x² − 9)') },
        { estado: { corte: 3 }, texto: 'Si x es muy grande, restar 9 casi no cambia x²: la raíz se parece a x. Por eso la rama casi coincide con dos rectas.', ecuacion: EC('y ≈ ±{4¦3}x') },
        { estado: { corte: 3 }, texto: 'Esas rectas son las asíntotas: pasan por el centro y la rama se acerca a ellas sin tocarlas.' },
      ],
    },
    regla: {
      texto: 'La hipérbola reúne los puntos cuyas distancias a los dos focos se diferencian en 2a. Con centro (0; 0) y focos en el eje x, su ecuación es una resta, con c² = a² + b², y sus asíntotas pasan por el centro con pendientes b/a y −b/a. En el ejemplo, a = 4 y c = 5.',
      ecuacion: EC('|PF₁ − PF₂| = 2a', '{x²¦a²} − {y²¦b²} = 1', 'c² = a² + b²', 'b² = 25 − 16 = 9'),
      condicion: 'c es mayor que a, y la diferencia se toma sin signo.',
      voz: 'En la elipse se resta para hallar b; en la hipérbola, se suma para hallar c.',
      dibujo: FIG({ ventana: V(-10, 10, -7, 7), numeros: 2, curvas: [hiper(4, 3, false, tMax(4, 3, 9.8, 6.8), { rotulo: 'x²/16 − y²/9 = 1', en: [5.4, 2], lado: 'e' })], segmentos: [recta(3 / 4, 0, V(-10, 10, -7, 7), { color: 'f', discontinua: true }), recta(-3 / 4, 0, V(-10, 10, -7, 7), { color: 'f', discontinua: true }), { de: [0, 0], a: [5, 0], color: 'h', rotulo: 'c = 5', lado: 'adentro' }],
        puntos: [{ x: -5, y: 0, rotulo: 'F₁', lado: 's' }, { x: 5, y: 0, rotulo: 'F₂', lado: 's' }], alt: 'Hipérbola x²/16 − y²/9 = 1 con focos en (5; 0) y (−5; 0) y asíntotas de pendiente 3/4 y −3/4' }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: PZ, voz: 'En la hipérbola, c es el mayor de los tres.', generar: s => ahoraCaso(TIPOS4, s) },
  };


  // ---------- Idea 5: la recta tangente y el discriminante ----------
  // Cambia: la altura n de la regla y = (3/4)x + n · Permanece: el aro x² + y² = 25 · Progresa: los puntos de corte (2, 1 o
  // 0) y el discriminante Δ de la ecuación que sale al sustituir · Se reserva: el caso de un solo punto que no es tangente
  // (la predicción) · Debe verse: la regla toca el aro en un solo punto justo cuando Δ = 0.
  const R5 = 5, M5 = 0.75, VJ5 = V(-7.6, 7.6, -7.4, 7.4);
  const disc5 = n => (625 - 16 * n * n) / 4;
  function cortes5(n) {
    const A = 1 + M5 * M5, B = 2 * M5 * n, D = disc5(n);
    if (D < -1e-9) return [];
    if (Math.abs(D) < 1e-9) { const x = -B / (2 * A); return [[x, M5 * x + n]]; }
    return [-1, 1].map(s => { const x = (-B + s * Math.sqrt(D)) / (2 * A); return [x, M5 * x + n]; });
  }
  function aro(v) {
    const P = cortes5(v.n), toca = P.length === 1;
    return {
      ventana: VJ5, numeros: 1,
      curvas: [circ(0, 0, R5, { rotulo: 'x² + y² = 25', en: [-7.4, 6.6] })],
      segmentos: [recta(M5, v.n, VJ5, { color: toca ? 'f' : 'h', rotulo: 'y = (3/4)x + n' })],
      puntos: P.map(([x, y], i) => ({ x, y, color: toca ? 'f' : 'h', rotulo: P.length === 1 ? 'T' : `P${i ? '₂' : '₁'}`, lado: P.length === 1 && v.n > 0 ? 'se' : 'no' })),
      alt: `El aro x² + y² = 25 y la regla y = (3/4)x ${v.n < 0 ? '−' : '+'} ${f(Math.abs(v.n))}: ${P.length === 0 ? 'no se tocan' : P.length === 1 ? 'se tocan en un solo punto' : 'se cortan en dos puntos'}`,
    };
  }
  const mx = m => (m === 1 ? 'x' : m === -1 ? '−x' : `${f(m)}x`);
  const ecRecta = (m, n) => (m === 0 ? `y = ${f(n)}` : `y = ${mx(m)}${mas(n)}`);
  // tangCirc: x² + y² = r² con y = mx + n da (1 + m²)x² + 2mnx + n² − r² = 0; es tangente si n² = r²(1 + m²).
  const PARES5 = [[1, 2], [2, 1], [3, 1], [1, 3], [2, 2], [1, 1], [3, 2], [2, 3]];
  function casoTangCirc(r) {
    const [m0, k] = r.uno(PARES5), m = m0 * r.signo(), q = 1 + m * m, r2 = k * k * q, nT = k * q;
    const ctx = ['Una rueda', 'Una moneda', 'Un aro', 'Una polea', 'Un disco'][r.variante], dos = v => `n = ${v} o n = −${v}`;
    return { pregunta: `${ctx} tiene por borde x² + y² = ${f(r2)}. ¿Para qué valores de n la recta y = ${mx(m)} + n toca el borde en un solo punto?`, datos: [DAT.sust, DAT.disc],
      ops: opciones(dos(f(nT)),
        mal('una', `solo n = ${f(nT)}`, 'H-RAMA', `llegar a n² = ${f(nT * nT)}`, 'un cuadrado tiene dos raíces: hay una tangente arriba y otra abajo'),
        mal('r', dos(raiz(r2)), 'H-RADIO', 'buscar dos rectas, una a cada lado', `esa es la distancia del centro al borde; la recta inclinada corta el eje y más lejos, en n = ${f(nT)}`),
        mal('sinraiz', dos(f(nT * nT)), 'H-TANG', 'llegar a Δ = 0', `de ahí sale n² = ${f(nT * nT)}, y falta sacar la raíz`)),
      sol: ['Al sustituir queda una ecuación de segundo grado; la recta es tangente si Δ = 0.', `${suma([[q, 'x²'], [2 * m, 'nx'], [1, 'n²'], [-r2, '']])} = 0`, `n² = ${f(nT * nT)}`, dos(f(nT))],
      pasos: [P('pide', 'Piden n para que la recta toque el borde en un solo punto, es decir, que sea tangente.'), P('datos', 'Se reemplaza la recta en la ecuación del borde.', `x² + (${mx(m)} + n)² = ${f(r2)}`, `${suma([[q, 'x²'], [2 * m, 'nx'], [1, 'n²'], [-r2, '']])} = 0`),
        P('regla', 'Un solo punto de corte quiere decir una raíz doble: el discriminante vale 0.', 'Δ = 0'),
        P('cuentas', 'Se calcula Δ, se iguala a 0 y se despeja n.', `Δ = ${f(4 * m * m)}n² − ${f(4 * q)}(n² − ${f(r2)})`, `${f(4 * q * r2)} − 4n² = 0`, dos(f(nT))),
        P('sentido', 'Hay dos tangentes con esa inclinación, una a cada lado del centro, como era de esperar.')],
      resp: dos(f(nT)), _v: { tipo: 'tangCirc', m, r2, n: nT } };
  }
  // tangParab: y² = 4px con y = mx + n da m²x² + (2mn − 4p)x + n² = 0; Δ = 16p(p − mn), tangente si n = p ÷ m.
  function casoTangParab(r) {
    // Variantes 1 y 4: n > 0 y m < 0, y la correcta es la mayor; variante 2: n < 0 y m < 0, y es la menor; 0 y 3, al azar
    // (la 2.ª o la 3.ª). Así la correcta no queda siempre entre los otros (auditoría, 24 dic).
    const v = (r.variante || 0) % 5, extremo = v === 1 || v === 4 || v === 2;
    const m = extremo ? r.uno([-2, -3]) : r.uno([2, -2, 3, -3]), nT = (v === 1 || v === 4 ? 1 : v === 2 ? -1 : r.signo()) * r.ent(1, 4), pp = m * nT, ec = ecParab(pp, 'x');
    return { pregunta: `¿Para qué valor de n la recta y = ${mx(m)} + n es tangente a la parábola ${ec}?`, datos: [DAT.sust, DAT.disc],
      ops: opciones(f(nT),
        mal('signo', f(-nT), 'H-SIGNO', 'llegar a Δ = 0', `al despejar, n = p ÷ m = ${f(pp)} ÷ ${pz(m)}, con su signo`),
        mal('p', f(pp), 'H-FOCO', 'sustituir y pedir Δ = 0', `de Δ = 0 sale n = p ÷ m, y falta dividir entre ${pz(m)}`),
        extremo ? mal('vertice', '0', 'H-TANG', 'buscar la recta que toca en un solo punto', 'con n = 0 la recta pasa por el vértice y vuelve a cortar la curva en otro punto')
          : mal('4p', f(4 * nT), 'H-DISC', 'sustituir la recta', 'se usó 4p en lugar de p: Δ = 0 da 16p² = 16pmn, así que n = p ÷ m')),
      sol: ['Al sustituir queda una ecuación de segundo grado en x; la recta es tangente si Δ = 0.', `p = ${f(pp)}`, `n = ${f(pp)} ÷ ${pz(m)} = ${f(nT)}`],
      pasos: [P('pide', 'Piden n para que la recta toque la parábola en un solo punto, sin cruzarla.'), P('datos', `En ${ec}, 4p = ${f(4 * pp)}. Se reemplaza la recta.`, `(${mx(m)} + n)² = ${coef(4 * pp, 'x')}`),
        P('regla', 'La recta inclinada da una ecuación de segundo grado, y es tangente si su discriminante vale 0.', 'Δ = 0'),
        P('cuentas', 'Se desarrolla, se calcula Δ y se despeja n.', `Δ = (${f(2 * m)}n${mas(-4 * pp)})² − ${f(4 * m * m)}n²`, `Δ = ${f(16 * pp * pp)}${mas(-16 * pp * m)}n = 0`, `n = ${f(nT)}`),
        P('sentido', `Con n = ${f(nT)}, la ecuación queda ${suma([[m * m, 'x²'], [-2 * pp, 'x'], [nT * nT, '']])} = 0, que tiene una raíz doble.`)],
      resp: f(nT), _v: { tipo: 'tangParab', m, p: pp, n: nT } };
  }
  // cuantos: cuántos puntos comparten un aro y una recta; el caso tangente es horizontal (n = ±r).
  function casoCuantos(r) {
    const rr = r.ent(3, 7), clase = r.ent(0, 2), m = clase === 0 ? 0 : r.uno([0, 1, -1]), s = r.signo();
    const n = clase === 0 ? s * rr : clase === 1 ? s * r.ent(0, rr - 1) : s * (rr + r.ent(1, 3)) * (m ? 2 : 1);
    const A = 1 + m * m, D = 4 * m * m * n * n - 4 * A * (n * n - rr * rr), k = D === 0 ? 1 : D > 0 ? 2 : 0;
    const t = j => ['ninguno', 'uno', 'dos'][j], bien = t(k), sg = D > 0 ? 'positivo' : D < 0 ? 'negativo' : 'cero';
    const ecu = `${suma([[A, 'x²'], [2 * m * n, 'x'], [n * n - rr * rr, '']])} = 0`;
    return { pregunta: `¿Cuántos puntos comparten la circunferencia x² + y² = ${f(rr * rr)} y la recta ${ecRecta(m, n)}?`, datos: [DAT.sust, 'Si Δ es positivo hay dos raíces; si vale 0, una; si es negativo, ninguna'],
      ops: opciones(bien, ...[0, 1, 2].filter(j => j !== k).map(j => mal(`k${j}`, t(j), j === 1 ? 'H-TANG' : 'H-DISC', 'sustituir la recta en la circunferencia', `se tomó Δ = ${f(D)} como si ${['fuera negativo', 'valiera 0', 'fuera positivo'][j]}`)),
        mal('inf', 'infinitos', 'H-CLASE', 'comparar las dos ecuaciones', 'se confundió la recta con la curva, y una recta y una circunferencia comparten a lo más dos puntos')),
      sol: ['Se sustituye la recta y se mira el signo del discriminante.', ecu, `Δ = ${f(D)}`],
      pasos: [P('pide', 'Piden cuántos puntos comparten la recta y la circunferencia.'), P('datos', 'Se reemplaza la recta en la circunferencia y se ordena.', ecu),
        P('regla', 'El discriminante es el cuadrado del número que acompaña a x, menos 4 por el de x² y por el término sin x. Su signo dice cuántas raíces hay.'),
        P('cuentas', 'Se calcula con los números de la ecuación.', `Δ = ${f(D)}`), P('sentido', `Δ es ${sg}: ${bien === 'ninguno' ? 'ningún punto' : bien === 'uno' ? 'un punto' : 'dos puntos'} en común.`)],
      resp: bien, _v: { tipo: 'cuantos', r: rr, m, n, k } };
  }
  const TIPOS5 = [casoTangCirc, casoTangParab, casoCuantos];
  const EJEMPLOS_5 = [
    ej(1, 'Sustituir', 'Al reemplazar y = 2 en x² + y² = 13, ¿qué ecuación queda?', [DAT.sust], [['Donde dice y se escribe 2.', 'x² + 4 = 13', 'x² = 9']], 'x² = 9'),
    ej(1, 'Dos cortes', '¿Cuántos puntos comparten x² + y² = 25 y la recta y = 3?', [DAT.sust], [['Se reemplaza y = 3.', 'x² = 16'], ['Salen dos valores de x.', 'x = 4 o x = −4']], 'dos'),
    ej(1, 'El discriminante', '¿Cuánto vale el discriminante de x² − 6x + 9 = 0?', [DAT.disc], [['Se calcula con los coeficientes.', 'Δ = 36 − 4 · 1 · 9 = 0']], '0'),
    ej(1, 'Ningún corte', '¿Cuántos puntos comparten x² + y² = 4 y la recta y = 5?', [DAT.sust], [['Se reemplaza y = 5.', 'x² = 4 − 25 = −21'], ['Ningún número al cuadrado da negativo.']], 'ninguno'),
    ej(1, 'Tangente horizontal', '¿Qué valores de k hacen que y = k sea tangente a x² + y² = 49?', [DAT.sust], [['La recta horizontal toca el borde arriba o abajo.', 'x² = 49 − k²'], ['Hay un solo x si 49 − k² = 0.', 'k = 7 o k = −7']], 'k = 7 o k = −7'),
    ej(2, 'El punto de contacto', 'La recta y = x + 2 es tangente a la parábola y² = 8x. ¿En qué punto la toca?', [DAT.sust, DAT.disc], [['Se reemplaza la recta.', '(x + 2)² = 8x', 'x² − 4x + 4 = 0'], ['La raíz doble es x = 2.', 'y = 2 + 2 = 4']], '(2; 4)'),
    ej(2, 'Una recta inclinada', '¿Para qué valores de n la recta y = x + n es tangente a x² + y² = 8?', [DAT.sust, DAT.disc], [['Se reemplaza y se ordena.', '2x² + 2nx + n² − 8 = 0'], ['Se pide Δ = 0.', '4n² − 8(n² − 8) = 0', 'n² = 16']], 'n = 4 o n = −4'),
    ej(2, 'Secante', 'La recta y = x corta a la elipse x²/4 + y² = 1. ¿Cuántas veces?', [DAT.sust], [['Se reemplaza y = x.', 'x²/4 + x² = 1', 'x² = 4/5'], ['Salen dos valores, uno positivo y otro negativo.']], 'dos veces'),
    ej(2, 'Con la hipérbola', '¿Cuántos puntos comparten la hipérbola x² − y² = 9 y la recta y = 4?', [DAT.sust], [['Se reemplaza y = 4.', 'x² = 9 + 16 = 25'], ['Salen dos valores.', 'x = 5 o x = −5']], 'dos'),
    ej(2, 'Una raíz doble', '¿Para qué valor de k la ecuación x² + kx + 16 = 0 tiene una raíz doble, si k es positivo?', [DAT.disc], [['Se pide Δ = 0.', 'k² − 64 = 0'], ['Se toma el valor positivo.', 'k = 8']], '8'),
    ej(3, 'La pendiente que toca', 'La recta y = mx + 1 es tangente a la parábola y² = 4x. ¿Cuánto vale m?', [DAT.sust, DAT.disc], [['Se reemplaza y se ordena.', '(mx + 1)² = 4x', 'm²x² + (2m − 4)x + 1 = 0'], ['Se pide Δ = 0.', '(2m − 4)² − 4m² = 0', '16 − 16m = 0', 'm = 1'],
      ['El 2 sale de 2m − 4 = 0, sin la otra parte de Δ. El −1 cambia el signo. El 4 es 4p, y el 1/2 divide entre 2 de más.']], '1', { alt: alt('1', 3, ['2', '−1', '4', '1/2']) }),
    ej(3, 'Toca o cruza', 'La recta y = 2x + 3 y la parábola y = x² + 4 se encuentran. ¿En cuántos puntos?', [DAT.sust, DAT.disc], [['Se igualan las dos.', 'x² + 4 = 2x + 3', 'x² − 2x + 1 = 0'], ['Δ = 4 − 4 = 0: una raíz doble.', 'x = 1'],
      ['Dos supone que toda recta inclinada cruza. Ninguno confunde el signo del 1. Tres no es posible con una ecuación de segundo grado, e infinitos sería la misma curva.']], 'uno, donde la toca', { alt: alt('uno, donde la toca', 0, ['dos', 'ninguno', 'tres', 'infinitos']) }),
    ej(3, 'Paralela a una recta', 'Una recta paralela a y = 2x es tangente a x² + y² = 5. ¿Cuál puede ser, por encima del centro?', [DAT.sust, DAT.disc], [['La paralela tiene la misma pendiente: y = 2x + n.', '5x² + 4nx + n² − 5 = 0'], ['Se pide Δ = 0.', '16n² − 20(n² − 5) = 0', 'n² = 25', 'n = 5'],
      ['y = 2x + √5 usa el radio como n. y = 2x + 25 olvida la raíz. y = −x/2 + 5 es perpendicular, y y = 2x + 10 dobla el valor.']], 'y = 2x + 5', { alt: alt('y = 2x + 5', 2, ['y = 2x + √5', 'y = 2x + 25', 'y = −x/2 + 5', 'y = 2x + 10']) }),
    ej(3, 'Sin tocarse', '¿Para qué valores de n la recta y = x + n no toca la circunferencia x² + y² = 2?', [DAT.sust, DAT.disc], [['Se reemplaza y se ordena.', '2x² + 2nx + n² − 2 = 0', 'Δ = 16 − 4n²'], ['No hay corte si Δ es negativo.', 'n² > 4'],
      ['Entre −2 y 2 hay dos cortes. Igual a 2 o −2 la toca. Mayor que √2 usa el radio, y mayor que 4 olvida la raíz.']], 'n > 2 o n < −2', { alt: alt('n > 2 o n < −2', 4, ['−2 < n < 2', 'n = 2 o n = −2', 'n > √2 o n < −√2', 'n > 4 o n < −4']) }),
    ej(3, 'Tangente a la elipse', '¿Para qué valores de n la recta y = x + n es tangente a la elipse x²/3 + y² = 1?', [DAT.sust, DAT.disc], [['Se multiplica por 3 y se reemplaza.', 'x² + 3(x + n)² = 3', '4x² + 6nx + 3n² − 3 = 0'], ['Se pide Δ = 0.', '36n² − 48(n² − 1) = 0', 'n² = 4'],
      ['n = √3 o −√3 usa el semieje mayor. n = 1 o −1 usa el semieje menor. n = 4 o −4 olvida la raíz, y solo n = 2 deja una de las dos tangentes.']], 'n = 2 o n = −2', { alt: alt('n = 2 o n = −2', 1, ['n = √3 o n = −√3', 'n = 1 o n = −1', 'n = 4 o n = −4', 'solo n = 2']) }),
  ];
  // «En el mundo» 5. World Athletics, «What is the hammer throw?»: el atleta lanza desde un círculo de 2,135 m de diámetro
  // rodeado por una jaula de protección. Que el martillo salga por la tangente es física (sin fuerza del cable, sigue
  // recto con la velocidad que tenía); el radio de 2 m de la pregunta es un supuesto («Supón»).
  const MUNDO_5 = {
    hecho: 'El martillo sale por la tangente',
    parrafos: ['En el lanzamiento de martillo, el atleta gira dentro de un círculo de 2,135 m de diámetro, rodeado por una jaula de protección. El martillo es una bola de metal unida a un cable con una empuñadura, y da vueltas alrededor del atleta antes de salir.',
      'Mientras gira, el cable tira de la bola hacia el centro. Cuando el atleta suelta la empuñadura, ya nadie tira de ella, y la bola sigue en línea recta en la dirección que llevaba en ese instante: la de la recta tangente a la circunferencia que recorría, perpendicular al cable.'],
    pregunta: { texto: 'Supón que, vista desde arriba, la bola recorre x² + y² = 4, en metros, y se suelta en el punto (0; 2). ¿Sobre qué recta sale?',
      opciones: [{ id: 'c', texto: 'y = 2', correcta: true },
        { id: 'radio', texto: 'x = 0', error: 'H-TANG', siFuera: 'Bien buscar una recta que pase por (0; 2). Pero x = 0 sigue al cable, hacia afuera del centro, y la bola sale perpendicular al cable.' },
        { id: 'diag', texto: 'y = x + 2', error: 'H-DISC', siFuera: 'Bien que pase por (0; 2). Pero al reemplazarla en x² + y² = 4 sale 2x² + 4x = 0, con dos raíces: corta la circunferencia en dos puntos.' }],
      porque: 'Al reemplazar y = 2 en x² + y² = 4 queda x² = 0: un solo punto, (0; 2). Esa recta es la tangente, perpendicular al radio.' },
    fuente: 'World Athletics, «What is the hammer throw?», página oficial de la disciplina.',
    voz: 'Cuando nada lo jala, el martillo sigue derecho.',
  };
  const tangenteIdea = {
    id: 'recta-tangente',
    titulo: 'Tocar sin cruzar',
    pregunta: '¿Cómo se sabe, con la ecuación, si una recta toca una cónica en un solo punto?',
    temas: ['Recta tangente a una cónica'],
    pieza: PZ,
    aprendizaje: 'Al sustituir la recta en la cónica sale una ecuación de segundo grado; la recta es tangente si su discriminante vale 0.',
    actividad: 'Subir y bajar una regla junto a un aro y contar los puntos donde se tocan.',
    lee: { tarjetas: [
      { titulo: 'Cortar con una recta', texto: 'Una recta y una cónica comparten los puntos que cumplen las dos ecuaciones. Para hallarlos, se despeja y en la recta y se reemplaza en la ecuación de la cónica. Si queda una ecuación de segundo grado en x, sus raíces son las x de los puntos de corte.', ecuacion: EC('x² + y² = 25', 'y = (3/4)x + n') },
      { titulo: 'Secante y tangente', texto: 'Una recta que corta la curva en dos puntos se llama secante. Una recta tangente toca la curva en un solo punto y no la cruza: queda toda de un lado. El número de raíces lo dice el discriminante, Δ: dos raíces si es positivo, una si vale 0 y ninguna si es negativo.', ecuacion: EC('Δ > 0: dos', 'Δ = 0: una', 'Δ < 0: ninguna') },
      { titulo: 'Qué mirar al jugar', texto: 'El aro es x² + y² = 25 y la regla, y = (3/4)x + n. Sube y baja la regla con n. Fíjate en cuántos puntos toca el aro y en el signo de Δ, que aparece debajo del dibujo.' },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Sube y baja la regla con n y cuenta en cuántos puntos toca el aro.',
      mision: { texto: 'Deja la regla tocando el aro en un solo punto.', logrado: v => Math.abs(Math.abs(v.n) - 6.25) < 1e-9,
        bien: 'Listo: con n = 6,25 o −6,25, Δ vale 0 y la regla no cruza el aro.', pista: 'Mira Δ mientras mueves n: busca que llegue a 0.' },
      voz: 'Mira el signo de Δ justo cuando la regla deja de cruzar.',
      leyenda: [{ s: 'n', t: 'dónde corta la regla al eje y' }, { s: 'T', t: 'el punto de contacto, cuando lo hay' }],
      controles: [{ id: 'n', etiqueta: 'n', color: 'c-h', min: -8, max: 8, paso: 0.25, inicio: 2, decimales: 2 }],
      arrastres: [{ id: 'recta', etiqueta: 'regla y = (3/4)x + n', donde: v => TP().enPx(aro(v), 0, v.n), mover: (q, v) => ({ n: TP().delPx(aro(v), q).y }) }],
      dibujo: v => ({ datos: aro(v), estado: {} }),
      lectura: v => { const k = cortes5(v.n).length; return EC(`Δ = ${f(disc5(v.n))}`, `${['ningún punto', 'un punto', 'dos puntos'][k]} de corte`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'La recta y = 2 y la parábola y² = 4x comparten un solo punto, (1; 2). ¿Es la recta tangente a la parábola?',
      datos: ['Al reemplazar y = 2 en y² = 4x queda 4 = 4x', 'De ahí sale un solo valor, x = 1'],
      voz: 'Piensa si la recta queda toda de un lado de la curva.',
      opciones: [
        { id: 'c', texto: 'No: la cruza, porque es paralela al eje de la parábola', correcta: true },
        { id: 'uno', texto: 'Sí: un solo punto común basta para ser tangente', error: 'H-TANG', siFuera: 'Bien ver que comparten un solo punto. Pero la recta entra a la curva por (1; 2) y sigue adentro: la cruza. Un solo punto no siempre es tangencia.' },
        { id: 'disc', texto: 'Sí, porque el discriminante vale 0', error: 'H-DISC', siFuera: 'Bien pensar en el discriminante. Pero aquí queda 4 = 4x, de primer grado: no hay discriminante, y la recta cruza la curva.' },
        { id: 'ninguno', texto: 'No: la recta no toca la parábola', error: 'D-DIST', siFuera: 'Bien sospechar que no es tangente. Pero sí la toca: el punto (1; 2) cumple las dos ecuaciones, porque 2² = 4 · 1.' },
      ],
      dibujo: { datos: { ventana: V(-1.5, 6.5, -4.6, 4.6), numeros: 1, curvas: [parab(1, 'x', 4.5, { rotulo: 'y² = 4x', en: [4.4, -4.2] })], puntos: [{ x: 1, y: 2, rotulo: '(1; 2)', lado: 'se' }], alt: 'La parábola y² = 4x y el punto (1; 2), sin la recta' }, estado: {} },
      revelar: { datos: { ventana: V(-1.5, 6.5, -4.6, 4.6), numeros: 1, curvas: [parab(1, 'x', 4.5, { rotulo: 'y² = 4x', en: [4.4, -4.2] })], segmentos: [recta(0, 2, V(-1.5, 6.5, -4.6, 4.6), { color: 'h', rotulo: 'y = 2' }), recta(1, 1, V(-1.5, 6.5, -4.6, 4.6), { color: 'f', discontinua: true, rotulo: 'y = x + 1' })], puntos: [{ x: 1, y: 2, rotulo: '(1; 2)', lado: 'se' }], alt: 'La recta y = 2 entra en la parábola por (1; 2) y sigue adentro; la tangente en ese punto es y = x + 1' }, estado: {} },
      coincide: 'Coincide: la recta y = 2 entra a la parábola por (1; 2) y no vuelve a salir. La tangente en ese punto es y = x + 1.',
      noCoincide: 'Revisemos: la recta y = 2 es paralela al eje de la parábola. Entra por (1; 2) y se queda adentro: la cruza. La tangente ahí es y = x + 1.',
    },
    mira: {
      haz: ['Mira si la cruza', 'Prueba con y = x + 1', 'Calcula el discriminante'],
      voz: 'Compara las dos ecuaciones que salen al sustituir.',
      datos: { ventana: V(-1.5, 6.5, -4.6, 4.6), numeros: 1, curvas: [parab(1, 'x', 4.5)], segmentos: [recta(0, 2, V(-1.5, 6.5, -4.6, 4.6), { color: 'h', rotulo: 'y = 2', desde: 1 }), recta(1, 1, V(-1.5, 6.5, -4.6, 4.6), { color: 'f', discontinua: true, rotulo: 'y = x + 1', desde: 3 })], puntos: [{ x: 1, y: 2, rotulo: '(1; 2)', lado: 'se' }], alt: 'La parábola y² = 4x con la recta y = 2 y la tangente y = x + 1' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Con y = 2 queda una ecuación de primer grado. Tiene una sola raíz, pero no es una raíz doble.', ecuacion: EC('2² = 4x', 'x = 1') },
        { estado: { corte: 2 }, texto: 'La recta es paralela al eje de la parábola: a la izquierda de (1; 2) está afuera y a la derecha queda adentro. La cruza.' },
        { estado: { corte: 3 }, texto: 'Con la recta y = x + 1, que también pasa por (1; 2), sí queda una ecuación de segundo grado.', ecuacion: EC('(x + 1)² = 4x', 'x² − 2x + 1 = 0') },
        { estado: { corte: 3 }, texto: 'Su discriminante vale 0: hay una raíz doble, y esa recta es la tangente en (1; 2).', ecuacion: EC('Δ = 4 − 4 = 0') },
      ],
    },
    regla: {
      texto: 'Para saber cuántos puntos comparten una recta y una cónica, se sustituye la recta en la cónica. Si queda una ecuación de segundo grado, la recta es tangente si Δ = 0, secante si Δ es positivo, y no la toca si es negativo. En el ejemplo, la cónica es x² + y² = 20 y la recta, y = 2x + n.',
      ecuacion: EC('5x² + 4nx + n² − 20 = 0', 'Δ = 400 − 4n² = 0', 'n = 10 o n = −10'),
      condicion: 'al sustituir queda una ecuación de segundo grado.',
      voz: 'Un solo punto no basta: hace falta una raíz doble.',
      dibujo: FIG({ ventana: V(-8, 8, -8, 8), numeros: 2, curvas: [circ(0, 0, Math.sqrt(20), { rotulo: 'x² + y² = 20', en: [2.6, -5] })], segmentos: [recta(2, 10, V(-8, 8, -8, 8), { color: 'f', rotulo: 'y = 2x + 10' }), recta(2, -10, V(-8, 8, -8, 8), { color: 'f', rotulo: 'y = 2x − 10' })], puntos: [{ x: -4, y: 2, rotulo: '(−4; 2)', lado: 'no' }, { x: 4, y: -2, rotulo: '(4; −2)', lado: 'se' }], alt: 'La circunferencia x² + y² = 20 con sus dos tangentes de pendiente 2, que la tocan en (−4; 2) y (4; −2)' }),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: PZ, voz: 'Sustituye primero; después mira el discriminante.', generar: s => ahoraCaso(TIPOS5, s) },
  };


  // ---------- Idea 6: la ecuación general y el giro de ejes ----------
  // Cambia: el ángulo θ de los ejes x′ y′ · Permanece: la elipse 5x² − 6xy + 5y² = 8 · Progresa: los números A′, B′ y C′ de
  // la ecuación en los ejes girados · Se reserva: qué curva es x² + 4xy + y² = 1 (la predicción) · Debe verse: a 45° el
  // término x′y′ desaparece y la elipse queda con sus ejes sobre los nuevos ejes.
  const VJ6 = V(-3, 3, -2.7, 2.7), S2 = Math.SQRT1_2;
  const elipse6 = curva(t => { const u = 2 * Math.cos(t), w = Math.sin(t); return [S2 * (u - w), S2 * (u + w)]; }, 0, 2 * Math.PI, 160);
  const coefs6 = t => ({ A: 5 - 3 * sen(2 * t), B: -6 * cos(2 * t), C: 5 + 3 * sen(2 * t) });
  function giro6(v) {
    const L = 2.6, c = cos(v.t), s = sen(v.t);
    return {
      ventana: VJ6, numeros: 1,
      curvas: [general(elipse6, 5, -6, 5, 0, 0, -8, { rotulo: '5x² − 6xy + 5y² = 8', en: [-2.95, -2.45] })],
      segmentos: [{ de: [-L * c, -L * s], a: [L * c, L * s], color: 'i' }, { de: [L * s, -L * c], a: [-L * s, L * c], color: 'o' }],
      // Cada eje nuevo lleva su nombre en la punta positiva, un poco fuera de la elipse.
      rotulos: [{ x: L * c + 0.3 * s, y: L * s - 0.3 * c, texto: 'x′', color: 'i' }, { x: -L * s - 0.3 * c, y: L * c - 0.3 * s, texto: 'y′', color: 'o' }],
      arcos: v.t > 0 ? [{ de: 0, a: v.t, r: 0.7, color: 'h', rotulo: 'θ' }] : [],
      alt: `La elipse 5x² − 6xy + 5y² = 8 y los ejes x′ y′ girados ${f(v.t)}°`,
    };
  }
  const ecGen = (A, B, Cc, D, E, G) => `${suma([[A, 'x²'], [B, 'xy'], [Cc, 'y²'], [D, 'x'], [E, 'y'], [G, '']])} = 0`;
  const CLASES = ['elipse', 'parábola', 'hipérbola'];
  // clase: Ax² + Bxy + Cy² … = 0 con B distinto de 0 (nunca es circunferencia) y sin casos degenerados.
  function casoClase(r) {
    const cl = r.ent(0, 2);
    let A, B, Cc, D = 0, E = 0, G;
    if (cl === 0) { A = r.ent(2, 6); Cc = r.ent(2, 6); const lim = Math.floor(Math.sqrt(4 * A * Cc - 1)); B = r.signo() * r.ent(1, lim); G = -r.ent(2, 9); }
    else if (cl === 1) { const s = r.ent(1, 3), t = r.signo() * r.ent(1, 3); A = s * s; Cc = t * t; B = 2 * s * t; E = r.noCero(-6, 6); G = r.ent(-5, 5); }
    else { A = r.noCero(-4, 4); Cc = r.noCero(-4, 4); const m = Math.floor(Math.sqrt(Math.max(0, 4 * A * Cc))) + 1; B = r.signo() * r.ent(m, m + 4); G = r.noCero(-9, 9); }
    const I = B * B - 4 * A * Cc, ec = ecGen(A, B, Cc, D, E, G), bien = CLASES[cl];
    const sg = I < 0 ? 'negativo' : I > 0 ? 'positivo' : 'cero';
    return { pregunta: `¿Qué cónica representa la ecuación ${ec}?`, datos: [DAT.gen, DAT.clase],
      ops: opciones(bien, ...[0, 1, 2].filter(j => j !== cl).map(j => mal(`k${j}`, CLASES[j], 'H-CLASE', `calcular I = ${f(B * B)} − ${pz(4 * A * Cc)}`, `se leyó I = ${f(I)} como si fuera ${['negativo', 'cero', 'positivo'][j]}`)),
        mal('circ', 'circunferencia', 'H-CLASE', 'mirar los números de x² y de y²', `el término ${coef(B, 'xy')} no aparece en una circunferencia`)),
      sol: ['El número I = B² − 4AC dice la clase sin girar los ejes.', `I = ${pz(B)}² − 4 · ${pz(A)} · ${pz(Cc)} = ${f(I)}`],
      pasos: [P('pide', 'Piden qué cónica es, sin dibujarla.'), P('datos', 'Se leen los números de x², xy e y².', `A = ${f(A)}`, `B = ${f(B)}`, `C = ${f(Cc)}`),
        P('regla', 'El signo de I = B² − 4AC dice la clase.', 'I = B² − 4AC'), P('cuentas', 'Se reemplaza.', `I = ${f(B * B)} − ${pz(4 * A * Cc)} = ${f(I)}`),
        P('sentido', `I es ${sg}: la cónica es una ${bien}.`)],
      resp: bien, _v: { tipo: 'clase', A, B, C: Cc, D, E, G, cl } };
  }
  // angulo: tan 2θ = B/(A − C) con 2θ de 45°, 90° o 135°.
  function casoAngulo(r) {
    const tipo = r.ent(0, 2), d = r.noCero(-5, 5), Cc = r.ent(1, 6), A = tipo === 1 ? Cc : Cc + Math.abs(d), B = tipo === 0 ? A - Cc : tipo === 1 ? 2 * d : -(A - Cc);
    const th = [22.5, 45, 67.5][tipo], ec = ecGen(A, B, Cc, 0, 0, -r.ent(2, 9)), g = v => `${f(v)}°`;
    // Con la variante, la correcta no queda siempre entre los otros (auditoría, 24 dic): con 22,5° a veces es la menor, y
    // con 67,5°, casi siempre la mayor.
    const vv = (r.variante || 0) % 5;
    const ops = tipo === 0 ? [mal('doble', g(45), 'H-MITAD', 'hallar tan 2θ igual a 1', 'ese ángulo es 2θ, y falta sacar la mitad'), mal('signo', g(67.5), 'H-SIGNO', 'sacar la mitad', 'se tomó tan 2θ negativo, y así 2θ da 135°'),
      vv >= 1 && vv <= 3 ? mal('doble-signo', g(135), 'H-SIGNO', 'calcular tan 2θ', 'se tomó tan 2θ negativo y faltó sacar la mitad: 135° sería 2θ') : mal('cuarenta', g(0), 'H-CLASE', 'buscar un giro', 'se supuso que no hace falta girar, y con B distinto de 0 sí hace falta')]
      : tipo === 1 ? [mal('doble', g(90), 'H-MITAD', 'ver que A y C son iguales', 'ese ángulo es 2θ, y falta sacar la mitad'), mal('cero', g(0), 'H-CLASE', 'mirar A y C', 'se supuso que no hace falta girar, y que A y C sean iguales no quita el término xy'), mal('veinte', g(22.5), 'H-SIGNO', 'sacar la mitad', 'se tomó tan 2θ igual a 1, y aquí A − C vale 0, así que no hay cociente')]
        : [vv === 0 ? mal('doble', g(135), 'H-MITAD', 'hallar tan 2θ negativo', 'ese ángulo es 2θ, y falta sacar la mitad') : mal('cero', g(0), 'H-CLASE', 'mirar A, B y C', 'se supuso que no hace falta girar, y con B distinto de 0 sí hace falta'),
          mal('signo', g(22.5), 'H-SIGNO', 'sacar la mitad', 'se perdió el signo de tan 2θ, y así 2θ da 45°'), mal('cuarenta', g(45), 'H-CLASE', 'buscar un giro', 'se usó el giro de cuando A y C son iguales, y aquí no lo son')];
    return { pregunta: `¿Qué giro θ, entre 0° y 90°, quita el término xy de ${ec}?`, datos: [DAT.giro],
      ops: opciones(g(th), ...ops),
      sol: ['El giro que quita el término xy cumple tan 2θ = B/(A − C).', tipo === 1 ? 'A − C = 0' : `tan 2θ = ${f(B)}/${f(A - Cc)} = ${f(B / (A - Cc))}`, `2θ = ${g(2 * th)}`, `θ = ${g(th)}`],
      pasos: [P('pide', 'Piden el ángulo de giro que deja la ecuación sin término xy.'), P('datos', 'Se leen los números de x², xy e y².', `A = ${f(A)}`, `B = ${f(B)}`, `C = ${f(Cc)}`),
        P('regla', 'El giro cumple tan 2θ = B/(A − C); si A = C, 2θ = 90°.', 'tan 2θ = B/(A − C)'), P('cuentas', 'Se calcula 2θ y se saca la mitad.', tipo === 1 ? 'A − C = 0, así que 2θ = 90°' : `tan 2θ = ${f(B / (A - Cc))}`, `θ = ${g(th)}`),
        P('sentido', `θ = ${g(th)} queda entre 0° y 90°, como se pidió.`)],
      resp: g(th), _v: { tipo: 'angulo', A, B, C: Cc, th } };
  }
  // giro45: Ax² + Bxy + Ay² = K con un giro de 45° da (A + B/2)x′² + (A − B/2)y′² = K.
  function casoGiro45(r) {
    const A = r.ent(2, 7), h = r.noCero(-6, 6), B = 2 * h, K = r.ent(1, 12);
    if (Math.abs(h) === A) return null;
    const ep = (u, w) => `${suma([[u, 'x′²'], [w, 'y′²']])} = ${f(K)}`, bien = ep(A + h, A - h);
    return { pregunta: `Al girar los ejes 45°, ¿en qué se convierte ${suma([[A, 'x²'], [B, 'xy'], [A, 'y²']])} = ${f(K)}?`, datos: [DAT.g45],
      ops: opciones(bien,
        mal('cambia', ep(A - h, A + h), 'H-SIGNO', 'usar xy = (x′² − y′²)/2', 'se cambió el signo: el término xy suma en x′² y resta en y′²'),
        mal('mitad', ep(A + B, A - B), 'H-MITAD', 'repartir el término xy', `falta la mitad: xy = (x′² − y′²)/2, así que se suma ${f(h)}, no ${f(B)}`),
        mal('igual', ep(A, A), 'H-CLASE', 'ver que x² + y² no cambia', `el término ${coef(B, 'xy')} no desaparece sin más: se reparte en x′² e y′²`)),
      sol: ['Con 45°, x² + y² queda igual y xy se reparte en x′² e y′².', `${f(A)}(x′² + y′²) ${B > 0 ? '+' : '−'} ${f(Math.abs(h))}(x′² − y′²) = ${f(K)}`, bien],
      pasos: [P('pide', 'Piden la ecuación en los ejes girados 45°.'), P('datos', `A = C = ${f(A)}, así que el giro de 45° quita el término xy.`),
        P('regla', 'Con un giro de 45°, x² + y² no cambia y xy pasa a (x′² − y′²)/2.', 'xy = (x′² − y′²)/2'),
        P('cuentas', 'Se reemplaza y se agrupa.', `${f(A)}(x′² + y′²) + ${pz(h)}(x′² − y′²) = ${f(K)}`, bien),
        P('sentido', `Ya no hay término x′y′: los ejes de la cónica quedaron sobre los ejes girados.`)],
      resp: bien, _v: { tipo: 'giro45', A, B, K } };
  }
  const TIPOS6 = [casoClase, casoAngulo, casoGiro45];
  const EJEMPLOS_6 = [
    ej(1, 'Los números', 'En la ecuación 3x² − 2xy + 4y² + x − 7 = 0, ¿cuánto valen A, B y C?', [DAT.gen], [['A acompaña a x², B a xy y C a y².', 'A = 3', 'B = −2', 'C = 4']], 'A = 3, B = −2, C = 4'),
    ej(1, 'El indicador', '¿Cuánto vale I = B² − 4AC en x² + 2xy + 3y² = 6?', [DAT.clase], [['Aquí A = 1, B = 2 y C = 3.', 'I = 4 − 12 = −8']], '−8'),
    ej(1, 'Qué curva', '¿Qué cónica es x² + 6xy + y² = 4?', [DAT.clase], [['Se calcula I.', 'I = 36 − 4 = 32'], ['I es positivo.']], 'hipérbola'),
    ej(1, 'Una parábola girada', '¿Qué cónica es x² − 2xy + y² + 4x = 0?', [DAT.clase], [['Se calcula I.', 'I = 4 − 4 = 0'], ['I vale 0.']], 'parábola'),
    ej(1, 'El giro con A = C', '¿Qué giro quita el término xy de 2x² + 7xy + 2y² = 5?', [DAT.giro], [['Los números de x² y de y² son iguales.', 'A = C = 2'], ['Con A = C, el giro es de 45°.']], '45°'),
    ej(2, 'El giro con tangente', '¿Qué giro, entre 0° y 90°, quita el término xy de 4x² + 2xy + 2y² = 9?', [DAT.giro], [['Se calcula tan 2θ.', 'tan 2θ = 2/(4 − 2) = 1'], ['Se saca la mitad.', '2θ = 45°', 'θ = 22,5°']], '22,5°'),
    ej(2, 'Girar 45°', 'Al girar los ejes 45°, ¿en qué se convierte x² + xy + y² = 3?', [DAT.g45], [['Se reemplaza x² + y² y xy.', 'x′² + y′² + (x′² − y′²)/2 = 3'], ['Se agrupa y se multiplica por 2.', '(3/2)x′² + (1/2)y′² = 3', '3x′² + y′² = 6']], '3x′² + y′² = 6'),
    ej(2, 'Ver los semiejes', 'Después de girar, una cónica queda x′²/9 + y′²/4 = 1. ¿Cuánto mide su semieje mayor?', [DAT.elipse], [['Es una elipse en los ejes girados.', 'a² = 9'], ['Se saca la raíz.', 'a = 3']], '3'),
    ej(2, 'Con signos opuestos', '¿Qué cónica es 2x² + 3xy − 2y² = 5?', [DAT.clase], [['A y C tienen signos opuestos, así que −4AC es positivo.', 'I = 9 + 16 = 25'], ['I es positivo.']], 'hipérbola'),
    ej(2, 'Elipse sin girar', '¿Qué cónica es 4x² + y² − 8x = 0?', [DAT.clase, DAT.cuadrado], [['Aquí B = 0, así que I = −4 · 4 · 1 = −16.', 'I = −16'], ['Se completa el cuadrado para ver que es real.', '4(x − 1)² + y² = 4']], 'elipse'),
    ej(3, 'El giro que la endereza', '¿Qué ecuación tiene 5x² − 4xy + 5y² = 21 en los ejes girados 45°?', [DAT.g45], [['Se reemplaza: x² + y² no cambia y xy = (x′² − y′²)/2.', '5(x′² + y′²) − 2(x′² − y′²) = 21'], ['Se agrupa.', '3x′² + 7y′² = 21'],
      ['7x′² + 3y′² = 21 cambia el signo del término xy. x′² + 9y′² = 21 olvida la mitad. 5x′² + 5y′² = 21 borra el xy sin repartirlo, y 3x′² − 7y′² = 21 cambia un signo.']], '3x′² + 7y′² = 21', { alt: alt('3x′² + 7y′² = 21', 1, ['7x′² + 3y′² = 21', 'x′² + 9y′² = 21', '5x′² + 5y′² = 21', '3x′² − 7y′² = 21']) }),
    ej(3, 'Un valor de k', '¿Para qué valor positivo de k la ecuación x² + kxy + 4y² + 2x = 0 es una parábola?', [DAT.clase], [['Es parábola si I = 0.', 'k² − 4 · 1 · 4 = 0'], ['Se despeja y se toma el valor positivo.', 'k² = 16', 'k = 4'],
      ['El 16 olvida la raíz. El 2 usa 4AC sin el 4. El 8 duplica, y el 5 suma A y C.']], '4', { alt: alt('4', 4, ['16', '2', '8', '5']) }),
    ej(3, 'Elipse o hipérbola', '¿Para qué valores de k la ecuación 2x² + kxy + 8y² = 1 es una elipse?', [DAT.clase], [['Es elipse si I es negativo.', 'k² − 64 < 0'], ['Se despeja.', 'k² < 64', '−8 < k < 8'],
      ['Mayor que 8 o menor que −8 da hipérbola. Igual a 8 o −8 da parábola. Entre −4 y 4 usa 4AC = 16, y solo k = 0 deja fuera los otros valores.']], '−8 < k < 8', { alt: alt('−8 < k < 8', 0, ['k > 8 o k < −8', 'k = 8 o k = −8', '−4 < k < 4', 'solo k = 0']) }),
    ej(3, 'Dos signos menos', '¿Qué giro, entre 0° y 90°, quita el término xy de x² − 3xy + 4y² = 2?', [DAT.giro], [['Se calcula tan 2θ.', 'tan 2θ = −3/(1 − 4) = 1'], ['Se saca la mitad.', '2θ = 45°', 'θ = 22,5°'],
      ['El 67,5° pierde un signo. El 45° es 2θ. El 135° es 2θ con el signo perdido, y el 0° supone que no hace falta girar.']], '22,5°', { alt: alt('22,5°', 2, ['67,5°', '45°', '135°', '0°']) }),
    ej(3, 'Las tres a la vez', 'Después de un giro, la ecuación 3x² + 2xy + 3y² = 8 queda sin término x′y′. ¿Qué cónica es y cuánto mide su semieje mayor?', [DAT.g45, DAT.elipse], [['Con 45°: 3(x′² + y′²) + (x′² − y′²) = 8.', '4x′² + 2y′² = 8', '{x′²¦2} + {y′²¦4} = 1'], ['Es una elipse con a² = 4.', 'a = 2'],
      ['Una hipérbola cambiaría un signo. El semieje √2 es el menor. El 4 olvida la raíz, y la circunferencia supone que A = C basta.']], 'elipse, semieje 2', { alt: alt('elipse, semieje 2', 3, ['hipérbola, semieje 2', 'elipse, semieje √2', 'elipse, semieje 4', 'circunferencia de radio 2']) }),
  ];
  // «En el mundo» 6. NASA, «Comet 3I/ATLAS: Facts and FAQs» (2025): descubierto el 1 de julio de 2025 por ATLAS en Río
  // Hurtado, Chile; es el tercer objeto interestelar visto; su órbita es hiperbólica; la excentricidad publicada va de 6,1 a 6,2 según la fuente (24 dic), por eso «unos 6».
  const MUNDO_6 = {
    hecho: 'Un cometa de otra estrella pasó y no volverá',
    parrafos: ['El 1 de julio de 2025, un telescopio del sistema ATLAS en Río Hurtado, Chile, descubrió el cometa 3I/ATLAS. Es el tercer objeto visto que llega desde fuera del sistema solar: viene del espacio entre las estrellas.',
      'Su órbita es una hipérbola, con una excentricidad de unos 6, muy por encima de 1. Por eso pasa una sola vez cerca del Sol y se aleja para siempre. Los cometas que sí vuelven, como los que llegan cada cierto número de años, recorren elipses.'],
    pregunta: { texto: 'En unos ejes cualesquiera, la órbita de un cometa cumple 3x² + 10xy + 3y² − 8 = 0. ¿El cometa vuelve?',
      opciones: [{ id: 'c', texto: 'No: la órbita es una hipérbola', correcta: true },
        { id: 'elipse', texto: 'Sí: la órbita es una elipse', error: 'H-SIGNO', siFuera: 'Bien calcular I = 100 − 36 = 64. Pero un I positivo indica hipérbola; la elipse pide I negativo.' },
        { id: 'circ', texto: 'Sí: la órbita es una circunferencia', error: 'H-CLASE', siFuera: 'Bien ver que A = C = 3. Pero el término 10xy no aparece en una circunferencia: I = 64 da una hipérbola.' }],
      porque: 'I = B² − 4AC = 100 − 36 = 64, que es positivo: la órbita es una hipérbola, y el cometa no vuelve.' },
    fuente: 'NASA, «Comet 3I/ATLAS: Facts and FAQs», ciencia de la NASA, 2025.',
    voz: 'Una hipérbola es un pasaje de ida, sin vuelta.',
  };
  const rotacion = {
    id: 'rotacion-ecuacion-general',
    titulo: 'Girar los ejes',
    pregunta: '¿Cómo se reconoce una cónica cuando su ecuación trae un término con xy?',
    temas: ['Ecuación general de segundo grado', 'Rotación de ejes'],
    pieza: PZ,
    aprendizaje: 'El término xy indica ejes girados; un giro con tan 2θ = B/(A − C) lo quita, e I = B² − 4AC dice la clase.',
    actividad: 'Girar unos ejes nuevos sobre una elipse inclinada hasta que su ecuación quede sin xy.',
    lee: { tarjetas: [
      { titulo: 'La ecuación general', texto: 'Toda cónica cabe en la ecuación general de segundo grado. Sus números A, B, C, D, E y G dicen la forma. El número B acompaña al término mixto, xy. Si B vale 0, los ejes de la cónica son paralelos a los ejes x e y; si no, la cónica está inclinada.', ecuacion: EC('Ax² + Bxy + Cy² + Dx + Ey + G = 0') },
      { titulo: 'Girar los ejes', texto: 'Una rotación de ejes dibuja unos ejes nuevos, x′ e y′, girados un ángulo θ desde los de siempre. La curva no se mueve: cambia la ecuación que la describe. Con el giro justo, el término mixto desaparece y la cónica se reconoce.' },
      { titulo: 'Qué mirar al jugar', texto: 'La elipse inclinada es 5x² − 6xy + 5y² = 8. Gira los ejes x′ e y′ con θ y mira la ecuación en los ejes nuevos, debajo del dibujo. Busca el giro en que el número que acompaña a x′y′ vale 0.' },
    ] },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Gira los ejes x′ e y′ con θ y mira cómo cambia la ecuación en los ejes nuevos.',
      mision: { texto: 'Deja los ejes donde la ecuación no tenga término x′y′.', logrado: v => v.t === 45,
        bien: 'Listo: a 45°, queda 2x′² + 8y′² = 8, una elipse sobre los ejes nuevos.', pista: 'Mira el número de x′y′: cambia de signo entre dos giros.' },
      voz: 'Mira cuándo los ejes nuevos pasan por lo más largo de la elipse.',
      leyenda: [{ s: 'x′', t: 'el eje nuevo que gira' }, { s: 'θ', t: 'el ángulo de giro' }],
      controles: [{ id: 't', etiqueta: 'θ', color: 'c-h', min: 0, max: 90, paso: 15, inicio: 15, unidad: '°', decimales: 0 }],
      arrastres: [{ id: 'eje-x', etiqueta: 'eje x′: gira θ', donde: v => TP().enPx(giro6(v), 2.2 * cos(v.t), 2.2 * sen(v.t)),
        mover: (q, v) => { const z = TP().delPx(giro6(v), q); return { t: Math.max(0, Math.min(90, Math.atan2(z.y, z.x) / RAD)) }; } }],
      dibujo: v => ({ datos: giro6(v), estado: {} }),
      lectura: v => { const k = coefs6(v.t), r2 = x => Math.round(x * 100) / 100, ex = ['A', 'B', 'C'].every(l => Math.abs(k[l] - r2(k[l])) < 1e-9);
        return EC(`${suma([[r2(k.A), 'x′²'], [r2(k.B), 'x′y′'], [r2(k.C), 'y′²']])} ${ex ? '=' : '≈'} 8`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'La ecuación x² + 4xy + y² = 1 trae término xy. ¿Qué curva describe?',
      datos: ['Los números de x² y de y² son iguales, así que un giro de 45° quita el término xy', 'Después del giro, quedan solo x′², y′² y el 1'],
      voz: 'Piensa qué signos quedan después del giro.',
      opciones: [
        { id: 'c', texto: 'Una hipérbola', correcta: true },
        { id: 'elipse', texto: 'Una elipse', error: 'H-CLASE', siFuera: 'Bien ver que x² e y² tienen el mismo signo. Pero al girar 45° queda 3x′² − y′² = 1: un signo cambia, y eso es una hipérbola.' },
        { id: 'circ', texto: 'Una circunferencia', error: 'H-CLASE', siFuera: 'Bien ver que los números de x² y de y² son iguales. Pero el término 4xy no aparece en una circunferencia: al girar queda 3x′² − y′² = 1.' },
        { id: 'parab', texto: 'Una parábola', error: 'H-CLASE', siFuera: 'Bien sospechar una curva abierta. Pero al girar quedan x′² e y′², los dos con su cuadrado: 3x′² − y′² = 1, una hipérbola.' },
      ],
      dibujo: { datos: { ventana: V(-3, 3, -2.7, 2.7), numeros: 1, segmentos: [{ de: [-2.4 * S2, -2.4 * S2], a: [2.4 * S2, 2.4 * S2], color: 'i', rotulo: 'x′', rotuloEn: 'punta' }, { de: [2.4 * S2, -2.4 * S2], a: [-2.4 * S2, 2.4 * S2], color: 'o', rotulo: 'y′', rotuloEn: 'punta' }], alt: 'Los ejes x′ e y′ girados 45°, sin la curva' }, estado: {} },
      revelar: { datos: { ventana: V(-3, 3, -2.7, 2.7), numeros: 1, curvas: [general([...curva(t => { const u = Math.cosh(t) / Math.sqrt(3), w = Math.sinh(t); return [S2 * (u - w), S2 * (u + w)]; }, -1.75, 1.75, 90), null, ...curva(t => { const u = -Math.cosh(t) / Math.sqrt(3), w = Math.sinh(t); return [S2 * (u - w), S2 * (u + w)]; }, -1.75, 1.75, 90)], 1, 4, 1, 0, 0, -1, { rotulo: 'x² + 4xy + y² = 1', en: [-2.9, -2.45] })],
        segmentos: [{ de: [-2.4 * S2, -2.4 * S2], a: [2.4 * S2, 2.4 * S2], color: 'i', rotulo: 'x′', rotuloEn: 'punta' }, { de: [2.4 * S2, -2.4 * S2], a: [-2.4 * S2, 2.4 * S2], color: 'o', rotulo: 'y′', rotuloEn: 'punta' }], alt: 'Las dos ramas de la hipérbola x² + 4xy + y² = 1, que en los ejes girados es 3x′² − y′² = 1' }, estado: {} },
      coincide: 'Coincide: en los ejes girados queda 3x′² − y′² = 1, con un signo menos.',
      noCoincide: 'Revisemos: al girar 45° queda 3x′² − y′² = 1. Los dos cuadrados tienen signos opuestos: es una hipérbola.',
    },
    mira: {
      haz: ['Gira los ejes 45°', 'Agrupa los cuadrados', 'Comprueba sin girar'],
      voz: 'Fíjate en el signo del número de y′².',
      datos: { ventana: V(-3, 3, -2.7, 2.7), numeros: 1, curvas: [general([...curva(t => { const u = Math.cosh(t) / Math.sqrt(3), w = Math.sinh(t); return [S2 * (u - w), S2 * (u + w)]; }, -1.75, 1.75, 90), null, ...curva(t => { const u = -Math.cosh(t) / Math.sqrt(3), w = Math.sinh(t); return [S2 * (u - w), S2 * (u + w)]; }, -1.75, 1.75, 90)], 1, 4, 1, 0, 0, -1, { desde: 3 })],
        segmentos: [{ de: [-2.4 * S2, -2.4 * S2], a: [2.4 * S2, 2.4 * S2], color: 'i', rotulo: 'x′', rotuloEn: 'punta', desde: 1 }, { de: [2.4 * S2, -2.4 * S2], a: [-2.4 * S2, 2.4 * S2], color: 'o', rotulo: 'y′', rotuloEn: 'punta', desde: 1 }], alt: 'Los ejes girados 45° y la hipérbola x² + 4xy + y² = 1' },
      pasos: [
        { estado: { corte: 1 }, texto: 'Como A = C = 1, el giro que quita el término xy es de 45°.', ecuacion: EC('A = C', 'θ = 45°') },
        { estado: { corte: 2 }, texto: 'Con 45°, x² + y² no cambia y el término xy se reparte en x′² e y′².', ecuacion: EC('x′² + y′² + 4 · {x′² − y′²¦2} = 1') },
        { estado: { corte: 3 }, texto: 'Al agrupar, el número de y′² sale negativo. Dos cuadrados con signos opuestos: es una hipérbola.', ecuacion: EC('3x′² − y′² = 1') },
        { estado: { corte: 3 }, texto: 'Sin girar se llega a lo mismo: I = B² − 4AC es positivo.', ecuacion: EC('I = 16 − 4 = 12') },
      ],
    },
    regla: {
      texto: 'El término mixto Bxy dice que la cónica está inclinada. El giro con tan 2θ = B/(A − C) lo quita; si A = C, θ = 45°. Sin girar, el signo de I = B² − 4AC dice la clase: elipse si es negativo, parábola si vale 0 e hipérbola si es positivo. En el ejemplo, I = 36 − 100 = −64.',
      ecuacion: EC('tan 2θ = {B¦A − C}', 'I = B² − 4AC', '5x² − 6xy + 5y² = 8: I = −64'),
      condicion: 'la cónica no es degenerada, como un par de rectas o un punto.',
      voz: 'El signo de I basta para saber la clase.',
      dibujo: FIG({ ventana: V(-3, 3, -2.7, 2.7), numeros: 1, curvas: [general(elipse6, 5, -6, 5, 0, 0, -8, { rotulo: '5x² − 6xy + 5y² = 8', en: [-2.95, -2.45] })], segmentos: [{ de: [-2.6 * S2, -2.6 * S2], a: [2.6 * S2, 2.6 * S2], color: 'i', rotulo: 'x′', rotuloEn: 'punta' }, { de: [2.6 * S2, -2.6 * S2], a: [-2.6 * S2, 2.6 * S2], color: 'o', rotulo: 'y′', rotuloEn: 'punta' }], arcos: [{ de: 0, a: 45, r: 0.7, color: 'h', rotulo: '45°' }], alt: 'La elipse 5x² − 6xy + 5y² = 8 con sus ejes girados 45°' }),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: PZ, generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: PZ, voz: 'Lee A, B y C; después calcula I.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  const IDEAS = [lugarGeometrico, parabola, elipseIdea, hiperbolaIdea, tangenteIdea, rotacion];
  // ---------- Laboratorio: figuras propias de las mesas ----------
  // Mesa 1: el foco F(0; p) y la directriz y = −p se mueven juntos; P se mueve libre, también bajo la directriz.
  const VL1 = { x: [-4, 4], y: [-2.8, 5.2] };
  // Las dos distancias de P: al foco F(0; p) y a la directriz y = −p (figura, lectura y retos).
  const distF = val => Math.hypot(val.x, val.y - val.p), distD = val => Math.abs(val.y + val.p);
  function focoLibre(val) {
    const pv = val.p, dF = distF(val), dD = distD(val), ok = Math.abs(dF - dD) < 1e-9, X = 2 * Math.sqrt(pv * 5.2);
    return {
      ventana: VL1, numeros: 1,
      curvas: [{ puntos: curva(x => [x, x * x / (4 * pv)], -Math.min(4, X), Math.min(4, X)), color: 'tinta', discontinua: true }],
      rectas: [{ y: -pv, color: 'tinta' }],
      segmentos: [{ de: [val.x, val.y], a: [0, pv], color: 'i' }, { de: [val.x, val.y], a: [val.x, -pv], color: 'o' }],
      // El nombre del foco se aparta de su manija.
      puntos: [{ x: 0, y: pv }, { x: val.x, y: val.y, color: ok ? 'f' : undefined, rotulo: 'P', lado: val.x >= 0 ? 'e' : 'o' }],
      rotulos: [{ x: -0.35, y: pv + 0.3, texto: 'F', ancla: 'end' }],
      alt: `Foco F(0; ${f(pv)}), directriz y = ${f(-pv)} y P${par(val.x, val.y)}: PF = ${f(dF)}, PD = ${f(dD)}`,
    };
  }
  // Mesa 2: la cuerda 2a y la separación 2c, libres. Si c = a, la curva se aplana en el segmento F₁F₂; si c > a,
  // la cuerda no alcanza el otro foco: se dibuja tendida desde F₁ y su punta estira a.
  const VL2 = { x: [-6.6, 6.6], y: [-6, 6] };
  const bDe = val => Math.sqrt(Math.max(0, val.a * val.a - val.c * val.c));
  const puntaCuerda = val => (val.c > val.a + 1e-9 ? [2 * val.a - val.c, 0] : [val.a * cos(val.t), bDe(val) * sen(val.t)]);
  function cuerdaLibre(val) {
    const bv = bDe(val), P = puntaCuerda(val), corta = val.c > val.a + 1e-9;
    const F = [{ x: -val.c, y: 0, rotulo: 'F₁', lado: 's' }, { x: val.c, y: 0, rotulo: 'F₂', lado: 's' }];
    return {
      ventana: VL2, numeros: 1,
      curvas: corta ? [] : [{ puntos: curva(t => [val.a * Math.cos(t), bv * Math.sin(t)], 0, 2 * Math.PI), color: 'tinta' }],
      segmentos: corta ? [{ de: [-val.c, 0], a: P, color: 'i' }] : [{ de: P, a: [-val.c, 0], color: 'i' }, { de: P, a: [val.c, 0], color: 'o' }],
      puntos: F.concat([{ x: P[0], y: P[1], rotulo: 'P', lado: P[1] >= 0 ? 'n' : 's' }]),
      alt: corta ? `Cuerda de ${f(2 * val.a)} y focos a ${f(2 * val.c)}: la cuerda no alcanza, no hay curva`
        : `Elipse de cuerda 2a = ${f(2 * val.a)} y focos en más y menos ${f(val.c)}; semieje menor ${f(bv)}`,
    };
  }
  // Mesa 3: la recta y = mx + n (el control conserva su id de antes, k) contra la parábola x² = 4y, con pasos finos para atrapar la tangente (k = −m²).
  const VL3 = { x: [-4, 6], y: [-4.4, 7.6] };
  // Discriminante de x² = 4(mx + k), es decir x² − 4mx − 4k = 0 (figura, lectura y retos).
  const deltaRP = val => 16 * val.m * val.m + 16 * val.k;
  // La elipse más achatada de la grilla de la mesa 2 (menor b/a con b > 0), para el reto del extremo.
  let achatada = null;
  const masAchatada = () => {
    if (achatada === null) { achatada = Infinity; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 12; j++) { const v = { a: 2 + i / 2, c: j / 2 }, bv = bDe(v); if (bv > 1e-9) achatada = Math.min(achatada, bv / v.a); } }
    return achatada;
  };
  function rectaLibre(val) {
    const D = deltaRP(val), xs = D < -1e-9 ? [] : Math.abs(D) < 1e-9 ? [2 * val.m] : [2 * val.m - Math.sqrt(D) / 2, 2 * val.m + Math.sqrt(D) / 2];
    // La recta se recorta a la ventana: entre los x donde y sale por arriba o por abajo.
    let x0 = VL3.x[0], x1 = VL3.x[1];
    if (Math.abs(val.m) > 1e-9) {
      const ya = (VL3.y[0] - val.k) / val.m, yb = (VL3.y[1] - val.k) / val.m;
      x0 = Math.max(x0, Math.min(ya, yb)); x1 = Math.min(x1, Math.max(ya, yb));
    }
    return {
      ventana: VL3, numeros: 1,
      curvas: [Object.assign({ rotulo: 'x² = 4y', en: [-3.9, 6.9], lado: 'e' }, PX)],
      segmentos: [{ de: [x0, val.m * x0 + val.k], a: [x1, val.m * x1 + val.k], color: 'h' }],
      puntos: xs.map(x => ({ x, y: x * x / 4, color: xs.length === 1 ? 'f' : 'h' })),
      alt: `Parábola x² = 4y y recta de pendiente ${f(val.m)} y corte ${f(val.k)}: ${xs.length === 0 ? 'no se cortan' : xs.length === 1 ? 'se tocan en un punto' : 'se cortan en dos puntos'}`,
    };
  }

  // ---------- El cono que se corta (laboratorio 3D, 15 nov: exploración libre, sin predicciones) ----------
  // El tipo de curva y sus puntos los calcula plantillas/conicas/motor.js (corte3d), el mismo que usa la pieza
  // trig-cono-3d para dibujar: los retos miden lo que se ve (regla 1). φ es la inclinación del plano y g la de la
  // generatriz, las dos desde la horizontal; a, cuánto baja el plano bajo el vértice (a = 0: cónica degenerada).
  const corteDe = v => MCo.corte3d({ inclinacion: v.fi, generatriz: v.g, altura: v.a, alto: 2 });
  const mesaCono = {
    id: 'cono-corte', titulo: 'El cono que se corta', pieza: 'trig-cono-3d',
    consigna: 'Gira el cono doble con el dedo. Inclina el plano, cambia la generatriz y baja el plano: compara φ con g.',
    controles: [
      { id: 'fi', etiqueta: 'φ del plano', color: 'c-o', min: 0, max: 85, paso: 5, inicio: 30, unidad: '°', decimales: 0 },
      { id: 'g', etiqueta: 'g de la generatriz', color: 'c-i', min: 40, max: 75, paso: 5, inicio: 60, unidad: '°', decimales: 0 },
      { id: 'a', etiqueta: 'plano bajo el vértice', color: 'c-d', min: 0, max: 1.5, paso: 0.5, inicio: 1, decimales: 1 },
    ],
    dibujo: v => ({ datos: { inclinacion: v.fi, generatriz: v.g, altura: v.a }, estado: { plano: true } }),
    lectura: v => ['Corte: ', { v: 'c-h', t: corteDe(v).nombre }, ' · ', { v: 'c-o', t: 'φ' }, ` = ${v.fi}° · `, { v: 'c-i', t: 'g' }, ` = ${v.g}°`],
    invitaciones: [
      { texto: 'Corta el cono y saca una circunferencia.',
        logrado: v => corteDe(v).tipo === 'circunferencia',
        bien: 'Plano horizontal: cada punto del corte queda a la misma distancia del eje.',
        pista: 'Deja el plano sin inclinar: φ en 0°.' },
      { texto: 'Consigue una parábola.',
        logrado: v => corteDe(v).tipo === 'parabola',
        bien: 'El plano va paralelo a una generatriz: la curva nunca se cierra.',
        pista: 'Inclina el plano justo lo mismo que la generatriz: φ igual a g.' },
      { texto: 'Logra un corte que toque las dos hojas del cono.',
        logrado: v => v.a > 0 && corteDe(v).hojas === 2,
        bien: 'Más inclinado que la generatriz: una hipérbola, con una rama en cada hoja.',
        pista: 'Inclina el plano más que la generatriz.' },
      { texto: 'Pasa el plano por el vértice y saca dos rectas.',
        logrado: v => corteDe(v).tipo === 'rectas',
        bien: 'Por el vértice, la hipérbola se aplasta en dos rectas: una cónica degenerada.',
        pista: 'Baja el plano a 0 y que φ pase a g.' },
      { texto: 'Guarda dos casos con la misma φ y distinta curva.',
        logrado: (v, gs) => gs.some(p => gs.some(q => p.fi === q.fi && p.a > 0 && q.a > 0 && corteDe(p).tipo !== corteDe(q).tipo)),
        bien: 'φ sola no decide la curva: decide compararla con g.' },
    ],
  };

  // ---------- Las esferas del cono (Mesa 5, 17 dic 2026: laboratorio 3D, exploración libre, sin predicciones) ----------
  // El cono doble es el haz de una lámpara en el vértice; el plano, una pizarra. Las esferas de Dandelin tocan la pizarra
  // en los focos, y P recorre la curva (t se mueve solo). Todo sale de nucleo/dandelin3d.js, el mismo cálculo que dibuja la
  // pieza trig-dandelin-3d: las dos columnas, la lectura y los retos miden lo que se ve (regla 1).
  const esfDe = v => DD.escena({ caso: v.caso, d: v.d, t: v.t / 100 });
  const ELIPSES = ['elipse', 'alargada'];
  const sub = (c, t, i) => ({ sub: [{ v: c, t }, i] });
  function lecturaEsferas(v) {
    const e = esfDe(v), M = e.medidas, eT = ['e', ` = ${f(e.e)}`];
    if (e.tipo === 'circunferencia') return [sub('c-i', 'PF', '1'), ' = ', sub('c-o', 'PF', '2'), ' = ', { v: 'c-f', t: 'r' }, ` = ${f(M.PF1)}`, SEP, ...eT];
    if (e.tipo === 'parabola') return [PF, ' = ', PD, ` = ${f(M.PF1)}`, SEP, 'e', ' = 1'];
    if (e.tipo === 'hiperbola') return [sub('c-o', 'PF', '2'), ' − ', sub('c-i', 'PF', '1'), ' = ', DOSA, SEP, `${f(M.PF2)} − ${f(M.PF1)} ≈ ${f(M.dif)}`, SEP, ...eT];
    return [sub('c-i', 'PF', '1'), ' + ', sub('c-o', 'PF', '2'), ' = ', DOSA, SEP, `${f(M.PF1)} + ${f(M.PF2)} ≈ ${f(M.suma)}`, SEP, ...eT];   // e también aquí: dos retos piden compararla
  }
  const mesaEsferas = {
    id: 'esferas-dandelin', titulo: 'Las esferas del cono', pieza: 'trig-dandelin-3d',
    consigna: 'Elige un corte y gira el cono. Las esferas de Dandelin tocan el plano en los focos. Mientras P recorre la curva, las columnas igualan.',
    controles: [
      { id: 'caso', etiqueta: 'Corte', inicio: 'elipse', opciones: DD.CASOS.map(c => ({ valor: c.id, texto: c.texto })) },
      { id: 'd', etiqueta: 'd: plano bajo el vértice', min: 0.6, max: 1.2, paso: 0.2, inicio: 1, decimales: 1 },
      { id: 't', etiqueta: 'P recorre la curva', color: 'c-h', min: 0, max: 100, paso: 2.5, inicio: 0, unidad: '%', decimales: 1,
        auto: { velocidad: 8, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: { caso: v.caso, d: v.d, t: v.t / 100, colores: COLORES_DANDELIN }, estado: {} }),
    lectura: lecturaEsferas,
    invitaciones: [
      { texto: 'En la elipse, deja P donde PF₁ y PF₂ midan lo mismo.',
        logrado: v => ELIPSES.includes(v.caso) && Math.abs(esfDe(v).medidas.PF1 - esfDe(v).medidas.PF2) < 1e-9,
        bien: 'Ahí cada tramo mide a: las columnas siguen igualando 2a.',
        pista: 'Pausa y mueve P con − y + hasta que las dos columnas igualen su altura.' },
      { texto: 'Guarda la elipse y la elipse alargada con igual d. Compara e.',
        logrado: (v, gs) => gs.some(x => gs.some(y => x.caso === 'elipse' && y.caso === 'alargada' && x.d === y.d)),
        bien: 'Más inclinado el plano, excentricidad más cerca de 1: F₂ se aleja.',
        pista: 'Guarda un caso de cada corte sin tocar d.' },
      { texto: 'Junta los dos focos en uno solo.',
        logrado: v => { const e = esfDe(v); return e.focos.length === 2 && Math.hypot(...e.focos[0].map((x, i) => x - e.focos[1][i])) < 1e-9; },
        bien: 'Plano horizontal: las dos esferas tocan el mismo punto, el centro. Por eso e = 0.',
        pista: 'Busca el corte que deja el plano sin inclinar.' },
      { texto: 'Con una sola esfera, lleva P al punto de la curva más cercano al foco.',
        logrado: v => v.caso === 'parabola' && v.t === 50,
        bien: 'Es el vértice: PF = PD = p, a mitad de camino entre el foco y la directriz.',
        pista: 'Elige la parábola y deja P en 50 %.' },
      { texto: 'En la hipérbola, busca dónde PF₁ es más corto.',
        logrado: v => v.caso === 'hiperbola' && v.t === 50,
        bien: 'En el vértice de la rama. Lejos o cerca, PF₂ − PF₁ sigue valiendo 2a.',
        pista: 'Elige la hipérbola y deja P en 50 %.' },
      { texto: 'Guarda dos casos del mismo corte con distinto d.',
        logrado: (v, gs) => gs.some(x => gs.some(y => x.caso === y.caso && x.d !== y.d)),
        bien: 'Con más d la curva crece, pero e no cambia: la forma la decide la inclinación.',
        pista: 'Guarda un caso, cambia d y guarda otro.' },
    ],
  };


  // ---------- Letras y glosario ----------
  const LETRAS = {
    P: 'un punto que se mueve o que cumple la condición', M: 'un extremo del segmento cuya mediatriz se busca', N: 'el otro extremo de ese segmento',
    F: 'un foco', 'F₁': 'el primer foco', 'F₂': 'el segundo foco', D: 'el pie de la perpendicular de P a la directriz; en la ecuación general, el número que va con x',
    x: 'la coordenada horizontal de un punto', y: 'la coordenada vertical de un punto', h: 'la x del centro o del vértice', k: 'la y del centro o del vértice',
    d: 'una distancia', 'd₁': 'la distancia de P al primer punto fijo', 'd₂': 'la distancia de P al segundo punto fijo', r: 'el radio de una circunferencia',
    p: 'la distancia con signo del vértice al foco de una parábola', a: 'el semieje mayor de la elipse o el semieje real de la hipérbola', b: 'el semieje menor de la elipse o el semieje imaginario de la hipérbola',
    c: 'la distancia del centro a cada foco', e: 'la excentricidad, c entre a', m: 'la pendiente de una recta', n: 'la altura a la que una recta corta el eje y',
    A: 'en la ecuación general, el número que va con x²', B: 'en la ecuación general, el número que va con xy', C: 'en la ecuación general, el número que va con y²',
    E: 'en la ecuación general, el número que va con y', G: 'en la ecuación general, el número que va solo (no se usa F, que es el foco)',
    I: 'el indicador B² − 4AC de la ecuación general', 'Δ': 'el discriminante de una ecuación de segundo grado', 'θ': 'el ángulo que se giran los ejes',
    'x′': 'la coordenada sobre el eje girado x′', 'y′': 'la coordenada sobre el eje girado y′', "A′": 'el número que va con x′² después del giro', "B′": 'el número que va con x′y′ después del giro', "C′": 'el número que va con y′² después del giro',
    u: 'un número que mueve el punto P por la rama', t: 'el ángulo que recorre el lápiz alrededor del centro',
  };
  const GLOSARIO = [
    { termino: 'lugar geométrico', formas: ['lugar geométrico', 'lugares geométricos'], def: 'Conjunto de todos los puntos que cumplen una condición, y de ningún otro.', simple: 'Todos los puntos que cumplen una misma condición.', ver: ['mediatriz', 'circunferencia'],
      ejemplos: ['Los puntos a 3 del origen: x² + y² = 9.', 'Los puntos a igual distancia de (0; 0) y (4; 0): la recta x = 2.', 'Los puntos con y = 1: una recta horizontal.'] },
    { termino: 'equidistante', formas: ['equidistante', 'equidistantes'], def: 'Que está a la misma distancia de dos puntos, o de dos objetos.', simple: 'Igual de lejos de dos lugares.', ver: ['lugar geométrico'],
      ejemplos: ['(3; 0) es equidistante de (0; 0) y de (6; 0).', 'Cada punto de una mediatriz es equidistante de los dos extremos.', 'Una frontera equidistante deja cada punto igual de lejos de las dos costas.'] },
    { termino: 'foco', formas: ['foco', 'focos'], def: 'Punto fijo desde el que se mide una de las distancias que definen una cónica.', simple: 'El punto fijo de donde se miden las distancias.', ver: ['directriz', 'parábola'], simbolo: 'F',
      ejemplos: ['x² = 4y tiene su foco en (0; 1).', 'x²/25 + y²/16 = 1 tiene focos en (3; 0) y (−3; 0).', 'En una antena parabólica, el receptor va en el foco.'] },
    { termino: 'directriz', formas: ['directriz', 'directrices'], def: 'Recta fija de una parábola: cada punto de la curva está tan lejos de ella como del foco.', simple: 'La recta fija con la que se compara la distancia al foco.', ver: ['foco', 'parábola'],
      ejemplos: ['x² = 4y tiene directriz y = −1.', 'y² = 12x tiene directriz x = −3.', 'x² = −4y tiene directriz y = 1.'] },
    { termino: 'parábola', formas: ['parábola', 'parábolas'], def: 'Lugar de los puntos a igual distancia de un punto fijo, el foco, y de una recta fija, la directriz.', simple: 'La curva de los puntos igual de lejos del foco y de la directriz.', ver: ['foco', 'directriz', 'lado recto'],
      ejemplos: ['x² = 4py: vértice en el origen y foco en (0; p).', 'y² = 4px abre hacia la derecha si p es positivo.', 'El plato de una antena satelital tiene esa forma.'] },
    { termino: 'lado recto', formas: ['lado recto', 'lados rectos'], def: 'Cuerda de la parábola que pasa por el foco y es perpendicular a su eje; mide 4|p|.', ver: ['parábola', 'foco'],
      ejemplos: ['En x² = 8y mide 8.', 'En y² = −12x mide 12.', 'Sus extremos en x² = 4y son (−2; 1) y (2; 1).'] },
    { termino: 'cónica', formas: ['cónica', 'cónicas'], def: 'Curva que sale de cortar un cono con un plano: circunferencia, elipse, parábola o hipérbola.', simple: 'La curva que deja un plano al cortar un cono.', ver: ['parábola', 'elipse', 'hipérbola'],
      ejemplos: ['Un corte horizontal deja una circunferencia.', 'Un corte paralelo a un borde del cono deja una parábola.', 'Las cuatro tienen ecuación de segundo grado en x e y.'] },
    { termino: 'elipse', formas: ['elipse', 'elipses'], def: 'Lugar de los puntos cuya suma de distancias a dos puntos fijos, los focos, vale siempre 2a.', simple: 'La curva cerrada que dibuja un lápiz con una cuerda atada a dos clavos.', ver: ['foco', 'semieje', 'excentricidad'],
      ejemplos: ['a = 5 y c = 3 dan b = 4: x²/25 + y²/16 = 1.', 'La órbita de la Tierra es una elipse casi redonda.', 'x²/4 + y²/36 = 1 tiene los focos en el eje y.'] },
    { termino: 'semieje', formas: ['semieje mayor', 'semiejes mayores', 'semieje menor', 'semiejes menores', 'semieje', 'semiejes'], def: 'Mitad de un eje de la elipse: a llega al punto más lejano de la curva; b, al más cercano.', simple: 'La mitad del largo o del ancho de la elipse.', ver: ['elipse'],
      ejemplos: ['x²/36 + y²/4 = 1 tiene semiejes 6 y 2.', 'En x²/16 + y²/49 = 1, el semieje mayor es 7 y va sobre el eje y.', 'En una circunferencia, los dos miden lo mismo: el radio.'] },
    { termino: 'excentricidad', formas: ['excentricidad', 'excentricidades'], def: 'Cociente c/a: 0 en la circunferencia, menor que 1 en la elipse, 1 en la parábola, mayor en la hipérbola.', simple: 'Cuánto se aleja la curva de ser una circunferencia.', ver: ['elipse', 'hipérbola'], simbolo: 'e',
      ejemplos: ['x²/25 + y²/16 = 1: c = 3, así que e = 3/5.', 'x²/16 − y²/9 = 1: c = 5, así que e = 5/4.', 'La órbita de la Luna tiene e ≈ 0,055.'] },
    { termino: 'hipérbola', formas: ['hipérbola', 'hipérbolas'], def: 'Lugar de los puntos cuya diferencia de distancias a dos puntos fijos, sin signo, vale siempre 2a.', simple: 'La curva de dos ramas abiertas alrededor de dos focos.', ver: ['foco', 'asíntota', 'rama'],
      ejemplos: ['Focos (5; 0) y (−5; 0) con 2a = 6: x²/9 − y²/16 = 1.', 'xy = 4 también lo es, girada 45°.', 'y²/9 − x²/16 = 1 abre hacia arriba y hacia abajo.'] },
    { termino: 'rama', local: true, formas: ['rama', 'ramas'], def: 'Cada una de las dos partes separadas de una hipérbola; cada una rodea a uno de los focos.', simple: 'Cada una de las dos mitades sueltas de la hipérbola.', ver: ['hipérbola'],
      ejemplos: ['En x²/9 − y²/16 = 1, una rama tiene x ≥ 3 y la otra, x ≤ −3.', 'En la rama derecha, PF₁ − PF₂ = 2a.', 'En la izquierda, PF₂ − PF₁ = 2a.'] },
    { termino: 'recta tangente', formas: ['recta tangente', 'rectas tangentes', 'tangente', 'tangentes'], def: 'Recta que toca la curva en un punto sin cruzarla allí; al reemplazarla queda una raíz doble.', simple: 'La recta que roza la curva en un punto, sin entrar.', ver: ['discriminante', 'secante'],
      ejemplos: ['y = 5 es tangente a x² + y² = 25 en (0; 5).', 'y = x − 1 es tangente a x² = 4y en (2; 1).', 'x = 0 es tangente a y² = 8x en el vértice.'] },
    { termino: 'secante', local: true, formas: ['secante', 'secantes'], def: 'Recta que corta una curva en dos puntos.', simple: 'La recta que corta la curva en dos puntos.', ver: ['recta tangente'],
      ejemplos: ['y = 3 corta a x² + y² = 25 en (4; 3) y (−4; 3).', 'y = 1 corta a x² = 4y en (2; 1) y (−2; 1).', 'Si se acerca a la tangente, sus dos cortes se juntan.'] },
    { termino: 'discriminante', formas: ['discriminante', 'discriminantes'], simbolo: 'Δ', def: 'Dice cuántas raíces reales tiene una cuadrática: dos si es positivo, una doble si es cero, ninguna si es negativo.', simple: 'El número que cuenta las soluciones de una cuadrática.', ver: ['recta tangente'],
      ejemplos: ['x² − 6x + 9 = 0: 36 − 36 = 0, una raíz doble.', 'x² − 5x + 4 = 0: 25 − 16 = 9, dos raíces.', 'x² + 1 = 0: 0 − 4 = −4, ninguna raíz real.'] },
    { termino: 'ecuación general', formas: ['ecuación general', 'ecuaciones generales'], def: 'Ecuación de segundo grado en x e y con todos sus términos a un lado y 0 al otro.', simple: 'Todos los términos a un lado, con x², xy e y².', ver: ['rotación de ejes', 'término mixto'],
      ejemplos: ['x² + y² − 6x + 4y − 12 = 0 es una circunferencia.', '5x² − 6xy + 5y² − 8 = 0 tiene A = 5, B = −6 y C = 5.', 'y² − 8x = 0 es una parábola.'] },
    { termino: 'término mixto', formas: ['término mixto', 'términos mixtos'], def: 'El término Bxy de la ecuación general; aparece cuando los ejes de la cónica están girados.', simple: 'El término que lleva x e y juntas.', ver: ['ecuación general', 'rotación de ejes'],
      ejemplos: ['En x² + 3xy + 2y² = 5 es 3xy.', 'Si B = 0, los ejes de la cónica son paralelos a x e y.', 'Girar los ejes lo quita.'] },
    { termino: 'rotación de ejes', formas: ['rotación de ejes', 'giro de los ejes', 'girar los ejes', 'gira los ejes'], simbolo: 'θ', def: 'Cambio a ejes x′, y′ girados un ángulo θ; con el ángulo justo, la ecuación pierde el término xy.', simple: 'Mirar la misma curva con ejes inclinados.', ver: ['ecuación general', 'término mixto'],
      ejemplos: ['5x² − 6xy + 5y² = 8 con θ = 45° queda x′²/4 + y′² = 1.', 'xy = 2 con θ = 45° queda x′² − y′² = 4.', 'Si A = C, el giro justo es de 45°.'] },
    { termino: 'cónica degenerada', formas: ['cónica degenerada', 'cónicas degeneradas', 'degenerada', 'degeneradas'], def: 'Ecuación de segundo grado que no da una curva: un punto, una o dos rectas, o ningún punto.', ver: ['ecuación general', 'cono doble'],
      ejemplos: ['x² − y² = 0: las rectas y = x e y = −x.', '(x − 2)² + (y + 3)² = 0: solo el punto (2; −3).', 'x² + y² + 4 = 0: ningún punto.'] },
    { termino: 'generatriz', simbolo: 'g', formas: ['generatriz', 'generatrices'], def: 'Recta del cono que va del vértice al borde: al girarla alrededor del eje se arma el cono.', ver: ['cono doble'],
      ejemplos: ['Con g = 60° desde la horizontal, el cono es angosto y alto.', 'Un corte paralelo a una generatriz deja una parábola.', 'En un cono de helado, es el borde que va de la punta a la boca.'] },
    { termino: 'cono doble', formas: ['cono doble', 'conos dobles'], def: 'Dos conos unidos por su vértice, con el mismo eje: cada mitad es una hoja.', ver: ['generatriz', 'cónica'],
      ejemplos: ['Una hipérbola deja una rama en cada hoja.', 'El haz de una lámpara colgada forma una hoja.', 'Un corte por el vértice deja una cónica degenerada.'] },
    { termino: 'esferas de Dandelin', formas: ['esferas de Dandelin', 'esfera de Dandelin'], def: 'Esferas metidas en el cono que tocan al plano del corte justo en los focos de la cónica.', ver: ['foco', 'cono doble'],
      ejemplos: ['En la elipse hay dos, en la misma hoja.', 'En la parábola hay una sola.', 'En la hipérbola hay una en cada hoja.'] },
  ];


  return {
    unidad: 'trigonometria.conicas',
    version: '0.2.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/trig-plano.js', '/nucleo/kit/piezas/trig-conica.js', '/plantillas/conicas/motor.js', '/nucleo/kit/piezas/trig-cono-3d.js',
      '/nucleo/dandelin3d.js', '/nucleo/kit/piezas/trig-dandelin-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-traza.js', '/contenido/escenas/trigonometria/conicas.js'],
    colores: COLORES,
    letras: LETRAS,
    glosario: GLOSARIO,
    // Laboratorio (docs/teoria.md §4b): las cinco mesas de antes, con sus ids, su orden y sus controles (no se tocan).
    laboratorio: [
      mesaEsferas,
      mesaCono,
      {
        id: 'foco-y-directriz', titulo: 'Foco y directriz libres', pieza: 'trig-plano',
        consigna: 'Arrastra P y también el foco F: la directriz se aleja con él. Sobre la curva punteada, las dos distancias coinciden.',
        controles: [
          { id: 'x', etiqueta: 'x de P', min: -3.5, max: 3.5, paso: 0.25, inicio: 2, decimales: 2 },
          { id: 'y', etiqueta: 'y de P', min: -2, max: 4.5, paso: 0.25, inicio: 1, decimales: 2 },
          { id: 'p', etiqueta: 'p', color: 'c-f', min: 0.5, max: 2, paso: 0.25, inicio: 1, decimales: 2 },
        ],
        dibujo: val => ({ datos: focoLibre(val), estado: {} }),
        lectura: val => {
          const dF = distF(val), dD = distD(val);
          return [p, ` = ${f(val.p)}`, SEP, PF, ` ${Math.abs(dF - Math.round(dF * 100) / 100) < 1e-9 ? '=' : '≈'} ${f(dF)}`, SEP, PD, ` = ${f(dD)}`, SEP, Math.abs(dF - dD) < 1e-9 ? 'cumple' : 'no cumple'];
        },
        arrastres: [
          { id: 'punto-p', etiqueta: 'punto P',
            donde: val => TP().enPx(focoLibre(val), val.x, val.y),
            mover: (pt, val) => TP().delPx(focoLibre(val), pt) },
          { id: 'foco', etiqueta: 'foco F: cambia p', color: 'c-f',
            donde: val => TP().enPx(focoLibre(val), 0, val.p),
            mover: (pt, val) => ({ p: TP().delPx(focoLibre(val), pt).y }) },
        ],
        invitaciones: [
          { texto: 'Cambia p y vuelve a poner P sobre la curva: PF = PD.',
            logrado: val => val.p !== 1 && Math.abs(distF(val) - distD(val)) < 1e-9,
            bien: 'Otro foco, otra parábola: la condición PF = PD es la misma.' },
          { texto: 'Pon P en el punto de la curva más cercano al foco.',
            logrado: val => val.x === 0 && Math.abs(distF(val) - distD(val)) < 1e-9,
            bien: 'Es el vértice: queda a mitad de camino entre el foco y la directriz.' },
          { texto: 'Pon P debajo de la directriz y compara las dos distancias.',
            logrado: val => val.y < -val.p - 1e-9,
            bien: 'Ahí P está siempre más cerca de la directriz que del foco: nunca cumple.' },
          { texto: 'Guarda dos puntos simétricos respecto al eje y, con el mismo p.',
            logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.x !== 0 && g.x === -q.x && g.y === q.y && g.p === q.p
              && Math.abs(distF(g) - distF(q)) < 1e-9)),
            bien: 'Mismas distancias al foco y a la directriz: la parábola es simétrica.' },
        ],
      },
      {
        id: 'cuerda-libre', titulo: 'Cuerda y focos libres', pieza: 'trig-plano',
        consigna: 'Cambia el largo de la cuerda 2a y separa los focos. ¿Qué pasa cuando c llega a a? ¿Y si la cuerda no alcanza?',
        controles: [
          { id: 'a', etiqueta: 'a', color: 'c-f', min: 2, max: 6, paso: 0.5, inicio: 5, decimales: 1 },
          { id: 'c', etiqueta: 'c', color: 'c-h', min: 0, max: 6, paso: 0.5, inicio: 3, decimales: 1 },
          { id: 't', etiqueta: 'lápiz P', min: 0, max: 350, paso: 10, inicio: 60, unidad: '°', decimales: 0 },
        ],
        dibujo: val => ({ datos: cuerdaLibre(val), estado: {} }),
        lectura: val => {
          if (val.c > val.a + 1e-9) return [DOSA, ` = ${f(2 * val.a)} < 2`, LC, ` = ${f(2 * val.c)}: ningún punto`];
          if (Math.abs(val.c - val.a) < 1e-9) return [LA, ' = ', LC, ` = ${f(val.a)}: el segmento F₁F₂`];
          const P = puntaCuerda(val), d1 = Math.hypot(P[0] + val.c, P[1]);
          return [PF1, ' + ', PF2, ` ≈ ${f(d1)} + ${f(2 * val.a - d1)}`, SEP, b, ` ≈ ${f(bDe(val))}`];
        },
        // P recorre la curva (en el segmento, conserva su mitad, arriba o abajo); si la cuerda no alcanza, su punta estira a.
        arrastres: [
          { id: 'lapiz-p', etiqueta: 'lápiz P: recorre la curva o estira la cuerda',
            donde: val => { const P = puntaCuerda(val); return TP().enPx(cuerdaLibre(val), P[0], P[1]); },
            mover: (pt, val) => {
              const q = TP().delPx(cuerdaLibre(val), pt);
              if (val.c > val.a + 1e-9) return { a: (q.x + val.c) / 2 };
              const bv = bDe(val);
              if (bv < 1e-9) { const g = gr(Math.acos(Math.max(-1, Math.min(1, q.x / val.a)))); return { t: sen(val.t) >= -1e-9 ? g : 360 - g }; }
              return { t: angExc(q.x / val.a, q.y / bv) };
            } },
          { id: 'foco-2', etiqueta: 'foco F₂: cambia c', color: 'c-h',
            donde: val => TP().enPx(cuerdaLibre(val), val.c, 0),
            mover: (pt, val) => ({ c: TP().delPx(cuerdaLibre(val), pt).x }) },
        ],
        invitaciones: [
          { texto: 'Lleva el lápiz P a la punta más alta de la elipse.',
            logrado: val => val.c < val.a - 1e-9 && val.t === 90 && Math.abs(Math.hypot(val.c, bDe(val)) - val.a) < 1e-9,
            bien: 'Arriba, cada tramo de cuerda mide a: por eso b² = a² − c².' },
          { texto: 'Junta los dos focos y mira qué curva dibuja la cuerda.',
            logrado: val => val.c === 0,
            bien: 'Focos juntos: todos los puntos a distancia a. Es una circunferencia.' },
          { texto: 'Haz que la curva se aplane en el segmento entre los focos.',
            logrado: val => Math.abs(val.a - val.c) < 1e-9,
            bien: 'Con c = a, b = 0: la cuerda va tensa de foco a foco.' },
          { texto: 'Busca la elipse más achatada sin que llegue a ser un segmento.',
            logrado: val => bDe(val) > 1e-9 && bDe(val) / val.a <= masAchatada() + 1e-12,
            bien: 'Con c casi igual a a, los focos llegan casi a los extremos.' },
          { texto: 'Guarda dos elipses con el mismo semieje b y distinto a.',
            logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.a !== q.a && g.c < g.a && q.c < q.a
              && Math.abs(bDe(g) - bDe(q)) < 1e-9)),
            bien: 'Mismo b, otro a: los focos se acomodan para que b² = a² − c².' },
        ],
      },
      {
        id: 'recta-y-parabola', titulo: 'Recta contra parábola', pieza: 'trig-plano',
        consigna: 'Mueve la recta por su corte con el eje y; inclínala con su otro punto. Busca la posición exacta en que toca una sola vez.',
        controles: [
          { id: 'm', etiqueta: 'm', color: 'c-h', min: -1, max: 1.5, paso: 0.25, inicio: 0.5, decimales: 2 },
          { id: 'k', etiqueta: 'n', color: 'c-h', min: -2.5, max: 2, paso: 0.0625, inicio: 0.5, decimales: 4 },
        ],
        dibujo: val => ({ datos: rectaLibre(val), estado: {} }),
        lectura: val => {
          const D = deltaRP(val);
          return [DELTA, ` = ${f(D, 3)}`, SEP, D > 1e-9 ? 'dos cortes' : D < -1e-9 ? 'ningún corte' : `tangente: n = −m² = ${f(val.k, 4)}`];
        },
        arrastres: [
          { id: 'corte-k', etiqueta: 'corte con el eje y: cambia n', color: 'c-h',
            donde: val => TP().enPx(rectaLibre(val), 0, val.k),
            mover: (pt, val) => { const q = TP().delPx(rectaLibre(val), pt); return { k: q.y - val.m * q.x }; } },
          { id: 'inclinacion', etiqueta: 'otro punto de la recta: cambia m', color: 'c-h',
            donde: val => TP().enPx(rectaLibre(val), 1.5, 1.5 * val.m + val.k),
            mover: (pt, val) => { const q = TP().delPx(rectaLibre(val), pt); return { m: (q.y - val.k) / Math.max(0.5, q.x) }; } },
        ],
        invitaciones: [
          { texto: 'Haz que la recta toque la parábola una sola vez.',
            logrado: val => Math.abs(deltaRP(val)) < 1e-9,
            bien: 'Δ = 0, raíz doble: es una recta tangente. ¿Habrá una para cada m?' },
          { texto: 'Consigue que la recta no corte la parábola.',
            logrado: val => deltaRP(val) < -1e-9,
            bien: 'Δ negativo: al sustituir, la ecuación no tiene raíces reales.' },
          { texto: 'Con la recta horizontal, haz que toque la parábola solo en su vértice.',
            logrado: val => val.m === 0 && Math.abs(deltaRP(val)) < 1e-9,
            bien: 'y = 0 se apoya en x² = 4y justo en (0; 0).' },
          { texto: 'Con m = 1, busca el menor n que todavía toque la parábola.',
            logrado: val => val.m === 1 && deltaRP(val) > -1e-9 && deltaRP({ m: 1, k: val.k - 0.0625 }) < -1e-9,
            bien: 'Justo en n = −m² la recta toca: más abajo, ya no hay corte.' },
          { texto: 'Guarda dos rectas paralelas: una que corte dos veces y otra que no corte.',
            logrado: (val, guardados) => guardados.some(g => guardados.some(q => g.m === q.m && deltaRP(g) > 1e-9 && deltaRP(q) < -1e-9)),
            bien: 'Misma inclinación: subir o bajar la recta cambia el signo de Δ.' },
        ],
      },
    ],
    historia: {
      texto: 'Apolonio de Perga estudió las curvas que salen de cortar un cono con un plano, y su obra nos llegó en griego y en traducciones árabes. Las ecuaciones cartesianas llegaron siglos después. Hoy hay tres maneras de describir la misma curva: cortar un sólido, poner una condición sobre distancias y escribir una ecuación. La tarea es reconocer cuándo coinciden.',
      pregunta: '¿Cómo saber que una condición y una ecuación describen la misma curva?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Apollonius of Perga», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Apollonius/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'esferas-dandelin': ['elipse', 'hiperbola'],
      'cono-corte': [],
      'foco-y-directriz': ['lugar-parabola'],
      'cuerda-libre': ['elipse'],
      'recta-y-parabola': ['recta-tangente'],
    },
    ideas: IDEAS,
  };
});
