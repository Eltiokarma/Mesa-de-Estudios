/*
 * Teoría interactiva de «Geometría analítica» (geometria.geometria-analitica). Contrato: docs/teoria.md; molde:
 * docs/molde-unidad.md. Rehecha el 23 dic 2026 (tanda B2; docs/tanda-b2/propuesta-geometria.md). Las seis ideas, sus ids y
 * sus Predice son las de antes, así que el avance guardado sigue valiendo.
 *
 * Reparto con trigonometria.recta-en-el-plano (la vecina): aquí el punto que divide AB sale de la fracción del camino que
 * es AP (t = AP/AB, desde A) y la recta termina en la distancia de un punto a ella; allá van los pesos cruzados, el
 * baricentro, el área, la inclinación y las paralelas y perpendiculares.
 *
 * Letras: A y B son los extremos de un segmento; solo en Ax + By + C = 0 son los números de la recta (la idea 3 lo dice en
 * «Lee»). C es el centro en la idea 4. m, la pendiente; t, la fracción del camino; p, del vértice al foco; a, b y c, las
 * medidas de la elipse. Colores: naranja lo que va a lo ancho (x, Δx, h) y los focos; turquesa lo que va a lo alto (y, Δy, k)
 * y la directriz; violeta las distancias (d, r, p, PF) y la respuesta. Rectas y curvas, en tinta.
 *
 * Figuras de ejercicio: esquemas sin cuadrícula ni números en los ejes, con «El dibujo no está a escala» en los datos, para
 * que lo pedido no se mida. A escala van el juego, «Mira», la regla y las soluciones.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura']);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G) {
  'use strict';
  const GF = 'geo-figura', LU = 'geo-lugar';
  const U = G.util;
  const f = (n, d = 2) => Kit.formatear(n, d);

  // ---------- Colores: un color fijo por magnitud ----------
  const COLORES = { 'lo ancho': 'o', foco: 'o', 'lo alto': 'i', directriz: 'i', distancia: 'f', 'lo pedido': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const AN = ficha('lo ancho'), AL = ficha('lo alto'), DI = ficha('distancia'), RE = ficha('lo pedido'), FO = ficha('foco'), DR = ficha('directriz');
  // C('d = √(3² + 4²)') → partes de nucleo/ecuacion.js: √( ) con su techo, {a¦b} como fracción. En la prosa se colorean
  // la x y la y de una ecuación (no la «y» que une); en las ecuaciones (EC), cada letra con el color de su magnitud.
  const BASE = '√\\(((?:[^()]|\\([^()]*\\))+)\\)|\\{((?:[^{}¦]|\\{[^{}]*\\})+)¦([^{}¦]+)\\}';
  const PROSA = new RegExp(`${BASE}|((?<![A-Za-zÀ-ÿ])x(?![A-Za-zÀ-ÿ])|(?<![A-Za-zÀ-ÿ])y(?=²|\\)| [=+−] )|(?<=\\d|[(+−=] ?)y(?![A-Za-zÀ-ÿ])|(?<=(?<![A-Za-zÀ-ÿ])(?:la|las|con|Con) )y(?![A-Za-zÀ-ÿ²])|(?<=(?<![A-Za-zÀ-ÿ])eje )y(?![A-Za-zÀ-ÿ²]| \\d| a | el | la )|(?<![A-Za-zÀ-ÿ]|\\d )y(?= (?:vale|sube|baja|sola)(?![A-Za-zÀ-ÿ])))`, 'g');
  const ECUACION = new RegExp(`${BASE}|(Δx|Δy|PF₁|PF₂|PF|PD|(?<![A-Za-zÀ-ÿ])[xyhkdrp](?![A-Za-zÀ-ÿ])|(?<![A-Za-zÀ-ÿ])p(?=[xy]\\b)|(?<=\\dp|[ABm])[xy](?![A-Za-zÀ-ÿ]))`, 'g');
  const COLOR_LETRA = { x: AN, 'Δx': AN, h: AN, y: AL, 'Δy': AL, k: AL };
  function parte(t, patron) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(patron)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      out.push(m[1] !== undefined ? { raiz: parte(m[1], patron) } : m[2] !== undefined ? { frac: [parte(m[2], patron), parte(m[3], patron)] } : (COLOR_LETRA[m[4]] || DI)(m[4]));
      i = m.index + m[0].length;
    }
    if (i < t.length) out.push(t.slice(i));
    return out;
  }
  const C = t => parte(t, PROSA);
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (una ecuación por línea)
  const EC = (...l) => l.flatMap((e, i) => (i ? [SEP] : []).concat(parte(e, ECUACION)));
  // El texto llano de una línea, también con fracciones y raíces: para comparar enunciados.
  function plano(t) {
    if (Array.isArray(t)) return t.map(plano).join('');
    if (!t || typeof t !== 'object') return t == null ? '' : String(t);
    if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
    if (t.raiz) return `√(${plano(t.raiz)})`;
    return plano(t.linea || t.t);
  }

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
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const par = (u, v) => `(${f(u)}; ${f(v)})`;
  const pz = v => (v < 0 ? `(${f(v)})` : f(v));                                      // un negativo, entre paréntesis
  const mas = v => (v ? ` ${v < 0 ? '−' : '+'} ${f(Math.abs(v))}` : '');              // «+ 3», «− 3» o nada
  const de = (v, q) => (q ? `${v}${mas(-q)}` : v);                                   // «x − 2», «x + 2», «x»
  const cuad = (v, q) => (q ? `(${de(v, q)})²` : `${v}²`);                           // «(x − 2)²», «x²»
  const frac = (p, q) => { const g = mcd(p, q) || 1, s = q < 0 ? -1 : 1, a = s * p / g, b = s * q / g; return b === 1 ? f(a) : `${f(a)}/${f(b)}`; };
  const uno = (v, l) => (Math.abs(v) === 1 ? l : `${f(Math.abs(v))}${l}`);            // «3x», «x»
  // Ax + By + C = 0 con sus signos.
  const recta = (A, B, D) => {
    const l = []; if (A) l.push(`${A < 0 ? '−' : ''}${uno(A, 'x')}`);
    if (B) l.push(l.length ? `${B < 0 ? '−' : '+'} ${uno(B, 'y')}` : `${B < 0 ? '−' : ''}${uno(B, 'y')}`);
    return `${l.join(' ')}${mas(D)} = 0`;
  };
  const circ = (h, k, rr) => `${cuad('x', h)} + ${cuad('y', k)} = ${f(rr)}`;
  const general = (D, E, q) => `x² + y²${D ? ` ${D < 0 ? '−' : '+'} ${uno(D, 'x')}` : ''}${E ? ` ${E < 0 ? '−' : '+'} ${uno(E, 'y')}` : ''}${mas(q)} = 0`;

  // ---------- Opciones y casos ----------
  // mal(id, texto, error, bien, pero): la explicación empieza por lo que el alumno hizo bien, dice por qué falla y termina
  // en el valor de esa opción.
  const mal = (id, texto, error, bien, pero) => ({ id, texto, error, siFuera: `Bien ${bien}. Pero ${pero}; así sale ${texto}.` });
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
  const buenCaso = (tipo, r) => { for (let i = 0; i < 600; i++) { const c = tipo(r); if (c && c.ops.length === 4) return c; } throw new Error(`${tipo.name}: no salieron cuatro opciones distintas`); };
  const conVariante = (r, TIPOS, s) => Object.assign(r, { variante: Math.floor(s / TIPOS.length) % 5 });
  function ahoraCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 17), TIPOS, s));
    return { pregunta: C(c.pregunta), datos: c.datos, opciones: c.ops, solucion: Object.assign({ texto: C(c.sol[0]), ecuacion: EC(...c.sol.slice(1)) }, c.dib ? { dibujo: c.dib } : {}), _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = buenCaso(TIPOS[s % TIPOS.length], conVariante(azar(s + 900), TIPOS, s));
    const pasos = c.pasos.slice(); if (c.dib) pasos[pasos.length - 1] = Object.assign({}, pasos[pasos.length - 1], { dibujo: c.dib });
    return { enunciado: C(c.pregunta), datos: c.datos, pasos, respuesta: [c.resp], _v: c._v };
  }

  // ---------- Ejemplos ----------
  // ej(nivel, título, enunciado, datos, pasos, respuesta, extra); pasos = [[texto, ecuación, …], …]. En nivel 3, extra.alt son
  // las cinco alternativas y la respuesta se dice por su valor, porque en esta unidad A, B y C nombran puntos.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(C(enunciado)), datos },
    extra.alt ? { alternativas: extra.alt } : {}, extra.figura ? { figura: extra.figura } : {},
    { solucion: pasos.map(p => Object.assign({ texto: C(p[0]) }, p.length > 1 ? { ecuacion: EC(...p.slice(1)) } : {})), respuesta: [respuesta] });
  const NO_ESC = 'El dibujo no está a escala';

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    dist: 'Distancia: la raíz de la suma de los cuadrados de los dos avances',
    razon: 'La razón AP : PB compara los tramos en ese orden, desde A',
    medio: 'El punto medio está a la mitad del camino entre los extremos',
    pend: 'Pendiente: Δy entre Δx',
    puntoPend: 'La recta que pasa por (1; 3) con pendiente 2 cumple y − 3 = 2(x − 1)',
    ejes: 'Sobre el eje x, y vale 0; sobre el eje y, x vale 0',
    enRecta: 'Un punto está en una recta si cumple su ecuación',
    dpr: 'Distancia de un punto a Ax + By + C = 0: |Ax + By + C| entre √(A² + B²)',
    absol: '|−7| = 7 y |7| = 7: el valor absoluto quita el signo',
    tang: 'Una recta tangente a una circunferencia está del centro a una distancia igual al radio',
    circ: 'Circunferencia de centro (h; k) y radio r: (x − h)² + (y − k)² = r²',
    completar: 'Por ejemplo, x² − 10x + 25 = (x − 5)², y x² + 10x + 25 = (x + 5)²',
    parV: 'Con vértice en el origen: x² = 4py abre arriba, e y² = 4px, a la derecha; p va del vértice al foco',
    parVT: 'Con el vértice en (h; k), en lugar de x va x − h, y en lugar de y va y − k',
    parDef: 'Cada punto de la parábola está tan lejos del foco como de la directriz',
    signoP: 'Con un signo menos, x² = −4py abre abajo, e y² = −4px, a la izquierda',
    elip: 'En la elipse, a es el semieje mayor, b el menor y c va del centro a un foco: c² = a² − b²',
    suma: 'Las distancias de cada punto de la elipse a los dos focos suman 2a',
    exc: 'La excentricidad es e = c/a',
    elipEc: 'Elipse con centro en el origen: x² entre un semieje al cuadrado, más y² entre el otro al cuadrado, da 1',
  };

  // ---------- Figuras ----------
  // Un rótulo largo, como «P(8; 4)», se aleja lo que mide para no tapar su punto (geo-figura lo centra a 15 px).
  function aparte(o) {
    const n = String(o.rotulo || '').length; if (n < 4 || o.lejos !== undefined || o.lado === undefined) return {};
    const a = o.lado * Math.PI / 180, dl = Math.min((4.3 * n + 7) / Math.max(1e-6, Math.abs(Math.cos(a))), 16 / Math.max(1e-6, Math.abs(Math.sin(a))));
    return { lejos: Math.max(0, Math.round(dl - 15)) };
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1] }, o, aparte(o));
  // En «Juega», la letra de un punto que se arrastra se aparta para que la manija no la tape.
  const manija = (d, ...ids) => Object.assign(d, { puntos: d.puntos.map(p => (ids.includes(p.id) ? Object.assign({}, p, { lejos: 8 + (p.lejos || 0) }) : p)) });
  const mudo = (id, p, o = {}) => pt(id, p, Object.assign({ sinPunto: true }, o));
  const cuadricula = (x = [-6, 6], y = [-5, 5]) => ({ vista: { x, y }, cuadricula: { paso: 1 }, ejes: true });
  const FIG = datos => ({ pieza: GF, datos, estado: {} });
  const LUGAR = (objeto, o = {}) => ({ pieza: LU, datos: Object.assign({ objeto }, o), estado: {} });
  // Marco que contiene los puntos y el origen, con un margen; la cuadrícula crece si el marco es grande.
  function marco(ps, m = 1.5) {
    const xs = ps.map(p => p[0]).concat(0), ys = ps.map(p => p[1]).concat(0), x = [Math.floor(Math.min(...xs) - m), Math.ceil(Math.max(...xs) + m)], y = [Math.floor(Math.min(...ys) - m), Math.ceil(Math.max(...ys) + m)];
    const L = Math.max(x[1] - x[0], y[1] - y[0]);
    return { vista: { x, y }, cuadricula: { paso: L <= 14 ? 1 : L <= 28 ? 2 : L <= 70 ? 5 : 10 }, ejes: true };
  }
  const lado = (de0, a) => U.grados(Math.atan2(a[1] - de0[1], a[0] - de0[0]));
  // Gesto directo (docs/teoria.md §4b): la manija vive en el lienzo de geo-figura; alPlano la vuelve coordenadas.
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const alPlano = (datos, q) => G.aPlano(datos, q);
  // Ángulo (de 0 a 360) del punto q sobre la elipse de semiejes a y b; cerca de 360 vuelve a 0.
  const vuelta = (q, a, b, paso) => { let g = U.grados(Math.atan2(q[1] / b, q[0] / a)); if (g < 0) g += 360; return g > 360 - paso / 2 ? g - 360 : g; };

  // ---------- Idea 1: distancia y punto que divide un segmento (la lancha) ----------
  // Cambia: el lugar de P en el camino · Permanece: A y B · Progresa: la fracción del camino desde A · Se reserva: la razón
  // 1 : 2 (la predicción) · Debe verse: con AP : PB = 1 : 3, P está a 1/4 del camino, no a 1/3.
  // Triángulo de los avances de A a B, con P opcional. o.partes parte el camino en rayitas iguales.
  function camino(A, B, o = {}) {
    const Q = [B[0], A[1]], hor = Math.sign(B[0] - A[0]) || 1, ver = Math.sign(B[1] - A[1]) || 1, c = o.c || {};
    const n = [-(B[1] - A[1]), B[0] - A[0]], L = Math.hypot(...n), rayas = [];
    if (o.partes) for (let i = 1; i < o.partes; i++) { const q = U.mezcla(A, B, i / o.partes), e = 0.18; rayas.push({ de: [q[0] - n[0] / L * e, q[1] - n[1] / L * e], a: [q[0] + n[0] / L * e, q[1] + n[1] / L * e], grosor: 'fino' }); }
    const ab = o.Pp ? [{ de: 'A', a: 'Pp', color: 'f', grosor: 'variable', texto: o.tap, desde: c.p }, { de: 'Pp', a: 'B', grosor: 'variable', texto: o.tpb, desde: c.p }] : [];
    return Object.assign(o.base || {}, { alt: o.alt,
      puntos: [pt('A', A, { rotulo: o.A || 'A', lado: hor > 0 ? 200 : -20 }), pt('B', B, { rotulo: o.B || 'B', lado: hor > 0 ? 20 : 160 }), mudo('Q', Q), ...(o.Pp ? [pt('Pp', o.Pp, { rotulo: o.P === undefined ? 'P' : o.P, color: 'f', lado: lado(A, B) + 90 * hor, desde: c.p })] : [])],
      segmentos: [...(o.Pp && !c.p ? [] : [{ de: 'A', a: 'B', grosor: 'variable', texto: o.tab, lado: hor * ver > 0 ? 1 : -1 }]), ...ab, ...rayas,
        ...(o.dx === undefined ? [] : [{ de: 'A', a: 'Q', color: 'o', grosor: 'variable', discontinua: true, texto: o.dx, lado: hor * ver > 0 ? -1 : 1, desde: c.d }, { de: 'Q', a: 'B', color: 'i', grosor: 'variable', discontinua: true, texto: o.dy, lado: hor * ver > 0 ? -1 : 1, desde: c.d }])],
      angulos: o.dx === undefined ? [] : [{ en: 'Q', de: 'A', a: 'B', desde: c.d }] });
  }
  const caminoEsc = (A, B, o = {}) => FIG(camino(A, B, Object.assign({ base: marco([A, B]) }, o)));
  const PITAG = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17], [15, 8, 17]];
  const CTX_DIST = [['Una lancha va en línea recta del muelle A', 'a la isla B', 'km'], ['Un dron vuela en línea recta del punto A', 'al punto B', 'm'], ['Un cable recto une el poste A', 'con el poste B', 'm'], ['Una hormiga va en línea recta de A', 'a B', 'cm'], ['Un sendero recto une el refugio A', 'con la laguna B', 'km']];
  function casoDistancia(r) {
    const c = CTX_DIST[r.variante], [p, q, d] = r.uno(PITAG), A = [r.ent(-6, 6), r.ent(-6, 6)], B = [A[0] + r.signo() * p, A[1] + r.signo() * q], u = v => `${f(v)} ${c[2]}`;
    return { pregunta: `${c[0]}${par(...A)} ${c[1]}${par(...B)}. Las coordenadas están en ${c[2]}. ¿Cuál es la distancia entre los dos?`, datos: [DD.dist],
      ops: opciones(u(d),
        mal('suma', u(p + q), 'GE-AN1', `hallar los avances, ${f(p)} y ${f(q)}`, 'sumarlos da un camino en escalera, más largo que el recto'),
        mal('sin-raiz', u(d * d), 'GE19', 'sumar los cuadrados de los avances', 'falta sacar la raíz cuadrada'),
        mal('resta', u(Math.abs(p - q)), 'GE-AN1', `hallar los avances, ${f(p)} y ${f(q)}`, 'los avances no se restan entre sí'),
        mal('uno', u(Math.max(p, q)), 'GE-AN1', 'hallar un avance', 'falta contar el otro avance')),
      sol: ['Se hallan los dos avances y se usa Pitágoras.', `d = √(${f(p)}² + ${f(q)}²) = ${f(d)}`], dib: caminoEsc(A, B, { dx: f(p), dy: f(q), alt: `De A a B se avanza ${f(p)} a lo ancho y ${f(q)} a lo alto` }),
      pasos: [P('pide', 'Piden cuánto mide el segmento AB.'), P('datos', 'Resto las coordenadas para hallar los avances. Aquí importa su tamaño, no su signo.', `Δx = ${f(B[0])} − ${pz(A[0])} = ${f(B[0] - A[0])}`, `Δy = ${f(B[1])} − ${pz(A[1])} = ${f(B[1] - A[1])}`),
        P('regla', 'Los dos avances son los catetos de un triángulo rectángulo, y AB es su hipotenusa.', 'd = √(Δx² + Δy²)'), P('cuentas', 'Un avance negativo da un cuadrado positivo.', `d = √(${f(p * p)} + ${f(q * q)}) = ${f(d)}`),
        P('sentido', `El camino recto mide ${u(d)}: más que cada avance, pero menos que los dos juntos.`)],
      resp: RE(u(d)), _v: { tipo: 'distancia', A, B } };
  }
  const armaRazon = r => { const [u, w] = r.uno([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 5], [5, 3]]), n = u + w, a = r.noCero(-3, 3), b = r.noCero(-3, 3), A = [r.ent(-6, 6), r.ent(-6, 6)]; return { u, w, n, a, b, A, B: [A[0] + n * a, A[1] + n * b], Pp: [A[0] + u * a, A[1] + u * b] }; };
  const RAZONES = [['Una boya P', 'entre el muelle A', 'y la isla B'], ['Un paradero P', 'entre el pueblo A', 'y el pueblo B'], ['Un poste P', 'entre la casa A', 'y el colegio B'], ['Un nudo P', 'entre el extremo A', 'y el extremo B'], ['Un puesto de agua P', 'entre la salida A', 'y la meta B']];
  function casoDivide(r) {
    const q = armaRazon(r), { u, w, n, a, b, A, B, Pp } = q, c = RAZONES[r.variante], t = par(...Pp), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], mitad = [A[0] + u * n * a / w, A[1] + u * n * b / w];
    if (Pp[0] === Pp[1] || (A[0] === 1 && A[1] === 2 && B[0] === 7)) return null;
    return { pregunta: `${c[0]} está en el tramo recto ${c[1]}${par(...A)} ${c[2]}${par(...B)}. Cumple AP : PB = ${u} : ${w}. ¿Cuáles son las coordenadas de P?`, datos: [DD.razon],
      ops: opciones(t,
        mal('al-reves', par(A[0] + w * a, A[1] + w * b), 'GE-AN1', `partir el camino en ${n} partes`, 'la razón se leyó desde B, y va desde A'),
        mal('sin-a', par(u * a, u * b), 'GE-AN1', `hallar cuánto se avanza desde A`, 'falta sumarlo a las coordenadas de A'),
        [1, 2, 4, 5].includes(w) && u < w ? mal('parte', par(...mitad), 'GE-AN1', 'usar los dos números de la razón', `${u}/${w} compara los dos tramos entre sí, no con todo el camino`) : null,
        mal('medio', par(...M), 'GE-AN1', 'buscar un punto de AB', 'ese es el punto medio, con los dos tramos iguales'),
        mal('una', par(A[0] + a, A[1] + b), 'GE-AN1', `partir el camino en ${n} partes`, `se avanzó una sola parte, y AP tiene ${u}`)),
      sol: [`AP es ${u} de las ${n} partes del camino. Desde A se avanza esa fracción a lo ancho y a lo alto.`, `x = ${f(A[0])} + {${u}¦${n}} · ${pz(n * a)} = ${f(Pp[0])}`, `y = ${f(A[1])} + {${u}¦${n}} · ${pz(n * b)} = ${f(Pp[1])}`],
      dib: caminoEsc(A, B, { Pp, partes: n, alt: `P queda en ${t}, a ${u} de ${n} partes del camino desde A` }),
      pasos: [P('pide', 'Piden las dos coordenadas de P, un punto que está entre A y B.'), P('datos', `AP : PB = ${u} : ${w} quiere decir que AP tiene ${u} ${u === 1 ? 'parte' : 'partes'} y PB, ${w}. El camino completo tiene ${n}.`, `{AP¦AB} = {${u}¦${u} + ${w}} = {${u}¦${n}}`),
        P('regla', 'De A a B hay un avance a lo ancho y otro a lo alto. Hasta P se avanza la misma fracción de los dos.', `Δx = ${f(n * a)}`, `Δy = ${f(n * b)}`),
        P('cuentas', 'Parto de A y sumo la fracción de cada avance.', `x = ${f(A[0])} + {${u}¦${n}} · ${pz(n * a)} = ${f(Pp[0])}`, `y = ${f(A[1])} + {${u}¦${n}} · ${pz(n * b)} = ${f(Pp[1])}`),
        P('sentido', `P queda más cerca de ${u < w ? 'A' : 'B'}, y está bien: el tramo ${u < w ? 'AP' : 'PB'} es el más corto.`)],
      resp: RE(t), _v: { tipo: 'divide', A, B, u, w } };
  }
  function casoExtremo(r) {
    const medio = r.variante % 2 === 0, A = [r.ent(-7, 7), r.ent(-7, 7)], a = r.noCero(-4, 4), b = r.noCero(-4, 4), k = medio ? 2 : 3, Q = [A[0] + a, A[1] + b], B = [A[0] + k * a, A[1] + k * b], t = par(...B);
    const l = medio ? 'M' : 'P';
    return { pregunta: medio ? `M${par(...Q)} es el punto medio del segmento AB, y A está en ${par(...A)}. ¿Dónde está B?` : `P${par(...Q)} está en el segmento AB y cumple AP : PB = 1 : 2. El extremo A está en ${par(...A)}. ¿Dónde está B?`,
      datos: medio ? [DD.medio] : [DD.razon],
      ops: opciones(t,
        mal('corto', par(A[0] + (k === 2 ? a / 2 : 2 * a), A[1] + (k === 2 ? b / 2 : 2 * b)), 'GE-AN1', `usar el avance de A a ${l}`, medio ? 'se promedió A con M, y ese punto queda a la mitad de AM' : 'se avanzó dos veces AP, y AB tiene tres'),
        mal('avance', par(k * a, k * b), 'GE-AN1', `hallar el avance de A a B`, 'falta sumarlo a las coordenadas de A'),
        mal('suma', par(A[0] + Q[0], A[1] + Q[1]), 'GE-AN1', `usar los dos puntos`, `sumar las coordenadas de A y ${l} no da un avance`),
        mal('atras', par(A[0] - (k - 1) * a, A[1] - (k - 1) * b), 'GE-AN1', `hallar el tamaño del avance`, `se fue hacia el otro lado de A, lejos de ${l}`)),
      sol: [`De A a ${l} se avanza ${f(a)} a lo ancho y ${f(b)} a lo alto. Todo el camino es ${k} veces eso.`, `x = ${f(A[0])} + ${k} · ${pz(a)} = ${f(B[0])}`, `y = ${f(A[1])} + ${k} · ${pz(b)} = ${f(B[1])}`],
      dib: caminoEsc(A, B, { Pp: Q, P: l, partes: k, alt: `B queda en ${t}` }),
      pasos: [P('pide', `Piden el extremo B, que está más allá de ${l}.`), P('datos', `Primero hallo cuánto se avanza de A a ${l}.`, `Δx = ${f(Q[0])} − ${pz(A[0])} = ${f(a)}`, `Δy = ${f(Q[1])} − ${pz(A[1])} = ${f(b)}`),
        P('regla', medio ? 'M está a la mitad del camino, así que de A a B se avanza el doble.' : 'AP es 1 de las 3 partes del camino, así que de A a B se avanza el triple.'),
        P('cuentas', 'Parto de A con el avance completo.', `x = ${f(A[0])} + ${k} · ${pz(a)} = ${f(B[0])}`, `y = ${f(A[1])} + ${k} · ${pz(b)} = ${f(B[1])}`),
        P('sentido', medio ? `Compruebo: entre ${f(A[0])} y ${f(B[0])}, la mitad es ${f(Q[0])}, la x de M.` : `Compruebo: de P a B se avanza ${f(2 * a)} a lo ancho, el doble que de A a P.`)],
      resp: RE(t), _v: { tipo: 'extremo', A, Q, k } };
  }
  function casoRazon(r) {
    const { u, w, n, a, b, A, B, Pp } = armaRazon(r); if (u === 1 && w === 2) return null;
    const R = (p, q) => { const g = mcd(p, q); return `${f(p / g)} : ${f(q / g)}`; };
    return { pregunta: `El punto P${par(...Pp)} está en el segmento que va de A${par(...A)} a B${par(...B)}. ¿Cuál es la razón AP : PB?`, datos: [DD.razon],
      ops: opciones(R(u, w),
        mal('al-reves', R(w, u), 'GE-AN1', 'hallar los dos tramos', 'primero va AP, y se escribió primero PB'),
        mal('todo', R(u, n), 'GE-AN1', 'poner primero AP', 'se comparó con todo AB, y se pide con PB'),
        mal('pb-ab', R(w, n), 'GE-AN1', 'hallar el tramo PB', 'se comparó PB con todo AB, y se pide AP con PB'),
        mal('medio', '1 : 1', 'GE-AN1', 'ver que P está entre A y B', 'los dos tramos no miden lo mismo')),
      sol: ['En una misma recta, los avances a lo ancho guardan la misma razón que los tramos.', `AP: ${f(Pp[0])} − ${pz(A[0])} = ${f(u * a)}`, `PB: ${f(B[0])} − ${pz(Pp[0])} = ${f(w * a)}`],
      dib: caminoEsc(A, B, { Pp, partes: n, alt: `AP tiene ${u} partes y PB, ${w}` }),
      pasos: [P('pide', 'Piden comparar el tramo AP con el tramo PB, en ese orden.'), P('regla', 'A, P y B están en una misma recta. Basta comparar los avances a lo ancho: guardan la misma razón que los tramos.'),
        P('cuentas', 'Resto las x: primero de A a P, después de P a B.', `${f(Pp[0])} − ${pz(A[0])} = ${f(u * a)}`, `${f(B[0])} − ${pz(Pp[0])} = ${f(w * a)}`),
        P('cuentas', `Los tamaños son ${f(Math.abs(u * a))} y ${f(Math.abs(w * a))}.${Math.abs(a) > 1 ? ' Los simplifico.' : ''}`, `AP : PB = ${R(u, w)}`),
        P('sentido', `Con las y sale lo mismo: los avances son ${f(u * b)} y ${f(w * b)}.`)],
      resp: RE(R(u, w)), _v: { tipo: 'razon', A, B, Pp } };
  }
  const TIPOS1 = [casoDistancia, casoDivide, casoExtremo, casoRazon];
  const EJEMPLOS_1 = [
    ej(1, 'Del muelle a la isla', 'Un muelle está en A(1; 2) y una isla, en B(4; 6), con las coordenadas en km. ¿Qué distancia los separa?', [DD.dist, NO_ESC], [['De A a B se avanza 3 a lo ancho y 4 a lo alto.', 'd = √(3² + 4²) = 5']], RE('5 km'),
      { figura: FIG(camino([0, 0], [5, 3], { dx: '', dy: '', tab: '?', alt: 'Esquema: el segmento AB y sus dos avances' })) }),
    ej(1, 'Dos puntos a la misma altura', '¿Cuál es la distancia entre (−3; 4) y (5; 4)?', [DD.dist], [['Los dos puntos tienen y = 4: solo hay avance a lo ancho.', '5 − (−3) = 8']], RE('8')),
    ej(1, 'El punto medio', '¿Cuál es el punto medio del segmento que une (2; −1) con (8; 5)?', [DD.medio], [['De un extremo al otro se avanza 6 y 6. Hasta la mitad se avanza 3 y 3.', 'x = 2 + 3 = 5', 'y = −1 + 3 = 2']], RE('(5; 2)')),
    ej(1, 'De tramo a fracción', 'P está en el segmento AB y AP : PB = 3 : 2. ¿Qué fracción de AB es AP?', [DD.razon], [['AP tiene 3 partes y PB, 2. En total son 5.', '{AP¦AB} = {3¦3 + 2} = {3¦5}']], RE('3/5')),
    ej(1, 'El orden de la razón', 'P está en el segmento AB, con AP = 2 cm y PB = 6 cm. ¿Cuál es la razón AP : PB?', [DD.razon, NO_ESC], [['Primero va AP y después PB. Se divide todo entre 2.', '2 : 6 = 1 : 3']], RE('1 : 3'),
      { figura: FIG({ alt: 'Esquema: P en el segmento AB, con AP de 2 cm y PB de 6 cm', vista: { x: [0, 10], y: [-1, 1] }, puntos: [pt('A', [0, 0], { rotulo: 'A', lado: 90 }), pt('Pp', [4, 0], { rotulo: 'P', lado: 90, color: 'f' }), pt('B', [10, 0], { rotulo: 'B', lado: 90 })], segmentos: [{ de: 'A', a: 'Pp', color: 'f', grosor: 'variable', texto: '2 cm', lado: -1 }, { de: 'Pp', a: 'B', grosor: 'variable', texto: '6 cm', lado: -1 }] }) }),
    ej(2, 'Una razón de 1 a 3', 'P está en el segmento que va de A(−2; 1) a B(6; 9), y AP : PB = 1 : 3. ¿Cuáles son sus coordenadas?', [DD.razon], [['AP es 1 de 4 partes.', '{AP¦AB} = {1¦1 + 3} = {1¦4}'], ['De A a B se avanza 8 y 8; hasta P, un cuarto de cada uno.', 'x = −2 + {1¦4} · 8 = 0', 'y = 1 + {1¦4} · 8 = 3']], RE('(0; 3)')),
    ej(2, 'Cuando se baja', 'P está en el segmento que va de A(1; 10) a B(11; 0), y AP : PB = 2 : 3. ¿Cuáles son sus coordenadas?', [DD.razon], [['AP es 2 de 5 partes. De A a B se avanza 10 a lo ancho y −10 a lo alto.', 'x = 1 + {2¦5} · 10 = 5', 'y = 10 + {2¦5} · (−10) = 6']], RE('(5; 6)')),
    ej(2, 'El otro extremo', 'M(3; 1) es el punto medio del segmento AB, y A está en (−1; 4). ¿Dónde está B?', [DD.medio], [['De A a M se avanza 4 a lo ancho y −3 a lo alto.', '3 − (−1) = 4', '1 − 4 = −3'], ['Desde M se repite el mismo avance.', 'x = 3 + 4 = 7', 'y = 1 − 3 = −2']], RE('(7; −2)')),
    ej(2, 'Con coordenadas negativas', '¿Cuál es la distancia entre (−4; 3) y (8; −2)?', [DD.dist], [['Se restan las coordenadas, cada una con su signo.', '8 − (−4) = 12', '−2 − 3 = −5'], ['El cuadrado de −5 es positivo.', 'd = √(144 + 25) = 13']], RE('13')),
    ej(2, 'La razón escondida', 'P(4; 3) está en el segmento que va de A(0; 1) a B(10; 6). ¿Cuál es la razón AP : PB?', [DD.razon], [['Los avances a lo ancho guardan la misma razón que los tramos.', '4 − 0 = 4', '10 − 4 = 6'], ['Se simplifica.', '4 : 6 = 2 : 3']], RE('2 : 3')),
    ej(3, 'La malla del terreno', 'Un terreno triangular tiene sus esquinas en (0; 0), (8; 0) y (4; 3), en decenas de metros. ¿Cuántas decenas de metros de malla lo rodean?', [DD.dist], [['Un lado mide 8. Los otros dos tienen avances de 4 y 3.', '√(4² + 3²) = 5', '8 + 5 + 5 = 18'],
      ['El 13 olvida un lado, y el 22 suma los avances 4 + 3 en vez de usar Pitágoras.'], ['El 58 no saca las raíces: 8 + 25 + 25. El 16 solo cuenta lo que se avanza a lo ancho: 8 + 4 + 4.']], RE('18'), { alt: ['13', '18', '22', '58', '16'] }),
    ej(3, 'Más allá de P', 'P(2; 3) está en el segmento AB y cumple AP : PB = 2 : 1. A está en (−2; 1). ¿Dónde está B?', [DD.razon], [['De A a P se avanza 4 y 2, y eso es 2 de 3 partes. Cada parte es 2 y 1.', 'x = −2 + 3 · 2 = 4', 'y = 1 + 3 · 1 = 4'],
      ['El (10; 7) cree que AP es un tercio del camino. El (6; 5) usa P como punto medio.'], ['El (6; 3) es el avance de A a B, sin sumar A. El (0; 2) está a la mitad de AP.']], RE('(4; 4)'), { alt: ['(4; 4)', '(10; 7)', '(6; 5)', '(6; 3)', '(0; 2)'] }),
    ej(3, 'A igual distancia de dos pueblos', 'Los pueblos A(1; 3) y B(5; 1) están al lado de una carretera que va por el eje x. ¿En qué punto de la carretera se está a la misma distancia de los dos?', [DD.dist, DD.ejes], [['El punto es (x; 0). Sus distancias al cuadrado son iguales.', '(x − 1)² + 9 = (x − 5)² + 1'], ['Se desarrolla: x² se va.', '−2x + 10 = −10x + 26', '8x = 16', 'x = 2'],
      ['El (3; 2) es el punto medio de AB, y no está en la carretera. El (3; 0) está debajo de él, pero no equidista.'], ['El (0; 2) está en el otro eje. En (4; 0), los cuadrados de las distancias son 18 y 2.']], RE('(2; 0)'), { alt: ['(3; 0)', '(3; 2)', '(0; 2)', '(2; 0)', '(4; 0)'] }),
    ej(3, 'Dos boyas a pasos iguales', 'Dos boyas parten en tres tramos iguales el camino recto de A(−4; 5) a B(8; −1). ¿Dónde está la boya más cercana a B?', [DD.razon], [['De A a B se avanza 12 y −6. La boya está a 2 de 3 partes desde A.', 'x = −4 + {2¦3} · 12 = 4', 'y = 5 + {2¦3} · (−6) = 1'],
      ['El (0; 3) es la otra boya, y el (2; 2), el punto medio.'], ['El (5; 0,5) está a 3/4 del camino. El (8; −4) es el avance desde A, sin sumar A.']], RE('(4; 1)'), { alt: ['(0; 3)', '(2; 2)', '(4; 1)', '(5; 0,5)', '(8; −4)'] }),
    ej(3, 'Cuánto mide un tramo', 'P está en el segmento que va de A(−3; −2) a B(17; 13), y AP : PB = 1 : 4. ¿Cuánto mide AP?', [DD.dist, DD.razon], [['Los avances de A a B son 20 y 15.', 'AB = √(20² + 15²) = 25'], ['AP es 1 de 5 partes.', 'AP = {1¦5} · 25 = 5'],
      ['El 6,25 toma un cuarto de AB, y el 12,5, la mitad. El 20 es PB y el 25, todo AB.']], RE('5'), { alt: ['6,25', '20', '25', '12,5', '5'] }),
  ];
  // «En el mundo» 1. Android Developers, ScaleGestureDetector (abierto el 23 dic 2026): «the focal point is between each of the
  // pointers forming the gesture» y «the average distance between each of the pointers … through the focal point». Que sea el
  // promedio de las coordenadas se leyó en el código del proyecto Android (AOSP): focusX = sumX / div.
  const MUNDO_1 = {
    hecho: 'El mapa se agranda desde el medio de tus dedos',
    parrafos: ['Cuando separas dos dedos sobre un mapa del celular, el mapa crece alrededor de un punto. En Android hay una herramienta que lo calcula: suma las x de los dos dedos y divide entre 2, y con las y hace lo mismo. Ese punto está a la mitad del camino entre los dedos.',
      'La misma herramienta mide también la distancia entre los dedos, con los dos avances y Pitágoras. Si esa distancia pasa a ser el doble, el mapa se puede dibujar el doble de grande.'],
    pregunta: { texto: 'Un dedo toca la pantalla en (100; 300) y el otro, en (500; 900), en píxeles. ¿Alrededor de qué punto crece el mapa?',
      opciones: [{ id: 'c', texto: '(300; 600)', correcta: true },
        { id: 'resta', texto: '(200; 300)', error: 'GE-AN1', siFuera: 'Bien tomar la mitad de cada avance: 400 y 600 dan 200 y 300. Pero esos píxeles se cuentan desde el primer dedo, que está en (100; 300).' },
        { id: 'suma', texto: '(600; 1200)', error: 'GE-AN1', siFuera: 'Bien sumar las coordenadas de los dos dedos. Pero falta dividir entre 2: ese punto no queda entre ellos.' }],
      porque: 'El punto medio está a la mitad de cada avance: 100 + 200 es 300, y 300 + 300 es 600.' },
    fuente: 'Android Developers, «ScaleGestureDetector» (developer.android.com), y su código en el proyecto Android.',
    voz: 'Esto pasa de verdad: tu celular calcula puntos medios.',
  };
  const NP = 8, JA = [-4, -3], JB = [4, 3];
  const jDiv = v => manija(camino(JA, JB, { base: cuadricula(), Pp: U.mezcla(JA, JB, v.t / NP), partes: NP, alt: `P está a ${v.t} de ${NP} tramos iguales del camino de A a B` }), 'Pp');
  const divIdea = {
    id: 'distancia-y-division',
    titulo: 'Distancia y reparto de un segmento',
    pregunta: '¿Dónde está un punto que parte un camino en una razón dada?',
    temas: ['Distancia y punto que divide un segmento'],
    pieza: GF,
    aprendizaje: 'La distancia sale de los dos avances con Pitágoras; un punto que divide AB está a una fracción de esos avances, contada desde A.',
    actividad: 'Mover una boya por el camino de una lancha y leer la razón de los tramos.',
    lee: { tarjetas: [
      { titulo: 'Del muelle a la isla', texto: 'Una lancha sale del muelle A y va en línea recta hasta la isla B. En un mapa con ejes, cada lugar es un par (x; y). El primer número dice dónde está a lo ancho y el segundo, dónde está a lo alto.', pieza: LU, dibujo: { datos: { objeto: 'lancha' }, estado: {} } },
      { titulo: 'Los dos avances', texto: 'Para ir de A a B se avanza Δx a lo ancho y Δy a lo alto. Se leen «delta x» y «delta y», y cada uno es la coordenada de llegada menos la de partida. Los dos avances son los catetos de un triángulo rectángulo, así que la distancia d sale de Pitágoras.', ecuacion: EC('d = √(Δx² + Δy²)') },
      { titulo: 'Cómo se lee una razón', texto: 'Una boya P está en el camino. La razón AP : PB compara los dos tramos en ese orden: primero el que sale de A y después el que llega a B. En el juego, mira cuántas partes tiene cada tramo y cuántas tiene el camino completo.' },
    ] },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'El camino de A a B está partido en 8 tramos iguales. Arrastra la boya P y mira la razón.',
      mision: { texto: 'Deja la boya donde se cumpla AP : PB = 1 : 3.', logrado: v => v.t === 2, bien: 'Listo: AP tiene 2 tramos y PB, 6. ¿Qué fracción de todo el camino es AP?', pista: 'El tramo PB tiene que medir el triple que AP.' },
      voz: 'Compara AP con PB. Después, AP con todo el camino.',
      leyenda: [{ s: 'A', t: 'la salida de la lancha' }, { s: 'B', t: 'la llegada' }, { s: RE('P'), t: 'la boya' }, { s: 'AP : PB', t: 'primer tramo comparado con el segundo' }],
      controles: [{ id: 't', etiqueta: 'tramos hasta P', min: 1, max: 7, paso: 1, inicio: 5, decimales: 0, color: 'c-f' }],
      arrastres: [{ id: 'punto-p', etiqueta: 'boya P', color: 'c-f', donde: v => enPantalla(cuadricula(), U.mezcla(JA, JB, v.t / NP)),
        mover: q => { const [x, y] = alPlano(cuadricula(), q); return { t: NP * ((x - JA[0]) * 8 + (y - JA[1]) * 6) / 100 }; } }],
      dibujo: v => ({ datos: jDiv(v), estado: {} }),
      lectura: v => { const g = mcd(v.t, NP - v.t), Q = U.mezcla(JA, JB, v.t / NP); return [`AP : PB = ${v.t} : ${NP - v.t}${g > 1 ? ` = ${v.t / g} : ${(NP - v.t) / g}` : ''}`, SEP, RE('P'), par(...Q)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'A(1; 2) y B(7; 8). El punto P de AB cumple AP : PB = 1 : 2. ¿Cuáles son las coordenadas de P?',
      datos: ['De A a B se avanza 6 a lo ancho y 6 a lo alto', DD.razon],
      voz: 'AP es la parte chica: P está cerca de A.',
      opciones: [
        { id: 'c', texto: '(3; 4)', correcta: true },
        { id: 'al-reves', texto: '(5; 6)', error: 'GE-AN1', siFuera: 'Bien partir el camino en 3 partes. Pero AP es el tramo que sale de A, y en (5; 6) ese tramo es el largo: la razón sería 2 : 1.' },
        { id: 'medio', texto: '(4; 5)', error: 'GE-AN1', siFuera: 'Bien buscar un punto entre A y B. Pero (4; 5) es el punto medio: ahí los dos tramos son iguales, y la razón sería 1 : 1.' },
        { id: 'sin-div', texto: '(9; 12)', error: 'GE-AN1', siFuera: 'Bien usar los dos extremos. Pero (9; 12) está más allá de B, y P tiene que quedar entre A y B.' },
      ],
      dibujo: { datos: camino([1, 2], [7, 8], { base: { vista: { x: [0, 8], y: [1, 9] } }, alt: 'El segmento AB, sin marcar dónde está P' }), estado: {} },
      revelar: { datos: camino([1, 2], [7, 8], { base: cuadricula([-1, 9], [-1, 9]), Pp: [3, 4], P: 'P(3; 4)', partes: 3, alt: 'P está a un tercio del camino desde A, en (3; 4)' }), estado: {} },
      coincide: 'Coincide: P está a un tercio del camino, contado desde A.',
      noCoincide: 'Revisemos: 1 parte para AP y 2 para PB son 3 partes. Un tercio de 6 es 2, así que desde A se avanza 2 a lo ancho y 2 a lo alto: (3; 4).',
    },
    mira: {
      haz: ['Cuenta las partes del camino', 'Avanza un tercio desde A', 'Comprueba con el otro tramo'],
      datos: camino([1, 2], [7, 8], { base: cuadricula([-1, 9], [-1, 9]), Pp: [3, 4], partes: 3, dx: '6', dy: '6', c: { p: 3, d: 1 }, alt: 'De A(1; 2) a B(7; 8) se avanza 6 y 6; P(3; 4) está a un tercio' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'De A a B se avanza 6 a lo ancho y 6 a lo alto. Con esos dos avances, la distancia sale de Pitágoras.', ecuacion: EC('AB = √(6² + 6²) = 6√2') },
        { estado: { corte: 2 }, texto: 'AP tiene 1 parte y PB, 2. El camino completo tiene 3 partes, y AP es una de ellas.', ecuacion: EC('{AP¦AB} = {1¦1 + 2} = {1¦3}') },
        { estado: { corte: 3 }, texto: 'Hasta P se avanza un tercio de cada avance. Ese avance se suma a las coordenadas de A.', ecuacion: EC('x = 1 + {1¦3} · 6 = 3', 'y = 2 + {1¦3} · 6 = 4') },
        { estado: { corte: 3 }, texto: 'Se comprueba con el otro tramo: de P a B se avanza 4 y 4, el doble que de A a P. La razón es 1 : 2.' },
      ],
    },
    regla: {
      texto: 'La distancia entre dos puntos es la hipotenusa del triángulo que forman sus dos avances. Para hallar el punto P que divide AB, se calcula qué fracción del camino es AP, t, y desde A se avanza esa fracción a lo ancho y a lo alto. En el punto medio, t vale un medio.',
      ecuacion: EC('d = √(Δx² + Δy²)', 't = {AP¦AB}', 'A(2; 1), B(10; 5)', 'AP : PB = 3 : 1', 't = {3¦3 + 1} = {3¦4}', 'x = 2 + {3¦4} · 8 = 8', 'y = 1 + {3¦4} · 4 = 4'),
      condicion: 'P está entre A y B y la razón se lee desde A. Si P está más allá de B, el tramo AP es más largo que AB, y t pasa de 1.',
      voz: 'Primero la fracción del camino. Después, los avances.',
      dibujo: caminoEsc([2, 1], [10, 5], { Pp: [8, 4], P: 'P(8; 4)', partes: 4, alt: 'P(8; 4) está a tres cuartos del camino de A(2; 1) a B(10; 5)' }),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: GF, voz: 'Busca los avances de A a B. ¿Piden una distancia, un punto o una razón?', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: pendiente y ecuación de la recta (la rampa) ----------
  // Cambia: el punto B · Permanece: A · Progresa: el triángulo de los avances · Se reserva: la recta vertical (la predicción) ·
  // Debe verse: la pendiente crece mucho cuando B se acerca a la vertical de A.
  // Recta por A y B en los ejes, con su triángulo de avances. o.e: etiquetas de los avances.
  function rectaFig(A, B, o = {}) {
    const Q = [B[0], A[1]], c = o.c || {}, sube = (B[1] - A[1]) * (B[0] - A[0]) >= 0;
    return Object.assign(o.base || marco([A, B]), { alt: o.alt,
      puntos: [pt('A', A, { rotulo: o.A === undefined ? 'A' : o.A, lado: o.ladoA || (sube ? 135 : 225) }), pt('B', B, { rotulo: o.B === undefined ? 'B' : o.B, lado: sube ? 135 : 45 }), mudo('Q', Q), ...(o.mas || [])],
      segmentos: [{ de: 'A', a: 'B', recta: true, grosor: 'variable', desde: c.r },
        ...(o.dx === undefined ? [] : [{ de: 'A', a: 'Q', color: 'o', grosor: 'variable', discontinua: true, texto: o.dx, lado: sube ? -1 : 1, desde: c.d }, { de: 'Q', a: 'B', color: 'i', grosor: 'variable', discontinua: true, texto: o.dy, lado: sube ? 1 : -1, desde: c.d }])],
    });
  }
  const esRecta = (A, B, o) => FIG(rectaFig(A, B, o));
  const CTX_REC = ['Una recta pasa por', 'Un camino recto, en un plano, pasa por', 'El borde de un techo, en un plano, une', 'Un rayo de luz, en un dibujo, pasa por', 'Una cerca recta, en un plano, une'];
  function casoPendiente(r) {
    const A = [r.ent(-6, 6), r.ent(-6, 6)], p = r.ent(2, 8), q = r.noCero(-8, 8), B = [A[0] + p, A[1] + q]; if (Math.abs(q) === p) return null;
    return { pregunta: `${CTX_REC[r.variante]} los puntos ${par(...A)} y ${par(...B)}. ¿Cuál es su pendiente?`, datos: [DD.pend],
      ops: opciones(frac(q, p),
        mal('inv', frac(p, q), 'GE-AN2', 'hallar los dos avances', 'se dividió Δx entre Δy, y va al revés'),
        mal('signo', frac(-q, p), 'GE-AN2', 'dividir lo que cambia y entre lo que cambia x', `la recta ${q > 0 ? 'sube' : 'baja'}, y se restó en orden distinto arriba y abajo`),
        mal('dy', f(q), 'GE-AN2', 'hallar cuánto cambia y', `falta dividir entre ${f(p)}, lo que avanza a lo ancho`),
        mal('inv-signo', frac(-p, q), 'GE-AN2', 'hallar los dos avances', 'están invertidos y con un signo de más')),
      sol: ['Se restan las coordenadas en el mismo orden, arriba y abajo.', `m = {${f(B[1])} − ${pz(A[1])}¦${f(B[0])} − ${pz(A[0])}} = ${frac(q, p)}`], dib: esRecta(A, B, { A: '', B: '', dx: f(p), dy: f(q), alt: `La recta ${q > 0 ? 'sube' : 'baja'} ${f(Math.abs(q))} cuando avanza ${f(p)}` }),
      pasos: [P('pide', 'Piden la pendiente: cuánto cambia y por cada unidad que avanza x.'), P('datos', 'Voy del primer punto al segundo y resto las coordenadas.', `Δy = ${f(B[1])} − ${pz(A[1])} = ${f(q)}`, `Δx = ${f(B[0])} − ${pz(A[0])} = ${f(p)}`),
        P('regla', 'La pendiente es el cambio de y entre el cambio de x.', 'm = {Δy¦Δx}'), P('cuentas', mcd(p, q) > 1 || p < 0 ? 'Divido y simplifico.' : 'Divido; la fracción ya está simplificada.', `m = {${f(q)}¦${f(p)}}${mcd(p, q) > 1 ? ` = ${frac(q, p)}` : ''}`),
        P('sentido', `El signo ${q > 0 ? 'positivo' : 'negativo'} dice que la recta ${q > 0 ? 'sube' : 'baja'} de izquierda a derecha.`)],
      resp: RE(frac(q, p)), _v: { tipo: 'pendiente', A, B } };
  }
  function casoEcuacion(r) {
    const A = [r.ent(-5, 5), r.ent(-5, 5)], m = r.uno([2, 3, -2, -3, 4, -4, 5, -1]), p = r.ent(1, 3), B = [A[0] + p, A[1] + m * p], n = A[1] - m * A[0]; if (!n || !A[0] || !A[1]) return null;
    const e = (M, N) => (M > 0 ? recta(M, -1, N) : recta(-M, 1, -N));
    return { pregunta: `¿Cuál es la ecuación de la recta que pasa por ${par(...A)} y ${par(...B)}?`, datos: [DD.pend, DD.enRecta],
      ops: opciones(e(m, n),
        mal('signo-m', e(-m, A[1] + m * A[0]), 'GE-AN2', `usar el punto ${par(...A)}`, `la pendiente es ${f(m)} y se usó ${f(-m)}: el otro punto no la cumple`),
        mal('signo-n', e(m, -n), 'GE-AN2', `hallar la pendiente, ${f(m)}`, `el número suelto quedó con el signo cambiado, y ${par(...A)} no la cumple`),
        mal('cruce', e(m, A[0] - m * A[1]), 'GE-AN2', `hallar la pendiente, ${f(m)}`, `se cambiaron de lugar la x y la y del punto`),
        mal('sin', e(m, A[1]), 'GE-AN2', `hallar la pendiente, ${f(m)}`, `${f(A[1])} es la altura en x = ${f(A[0])}, no en x = 0`)),
      sol: ['Primero la pendiente. Después, un punto.', `m = {${f(m * p)}¦${f(p)}} = ${f(m)}`, `y ${A[1] < 0 ? '+' : '−'} ${f(Math.abs(A[1]))} = ${m === -1 ? '−' : f(m)}(${de('x', A[0])})`, e(m, n)], dib: esRecta(A, B, { A: '', B: '', alt: `La recta por ${par(...A)} y ${par(...B)}` }),
      pasos: [P('pide', 'Piden una ecuación que cumplan los dos puntos.'), P('datos', 'Con los dos puntos hallo la pendiente.', `m = {${f(B[1])} − ${pz(A[1])}¦${f(B[0])} − ${pz(A[0])}} = ${f(m)}`),
        P('regla', `Lo que cambia y desde ${par(...A)} es m veces lo que cambia x.`, `y ${A[1] < 0 ? '+' : '−'} ${f(Math.abs(A[1]))} = ${m === -1 ? '−' : f(m)}(${de('x', A[0])})`), P('cuentas', 'Quito el paréntesis y paso todo a un lado.', e(m, n)),
        P('sentido', `Compruebo con el otro punto, ${par(...B)}: al reemplazar, la expresión da 0.`)],
      resp: RE(e(m, n)), _v: { tipo: 'ecuacion', A, B } };
  }
  function casoCorte(r) {
    const enX = r.variante % 2 === 0, a = r.noCero(-6, 6), b = r.noCero(-6, 6); if (Math.abs(a) === Math.abs(b)) return null;
    const g = mcd(a, b), s = b < 0 ? -1 : 1, A = s * b / g, B = s * a / g, D = -s * a * b / g; if (Math.abs(A) === 1 && Math.abs(B) === 1) return null;
    const bien = enX ? par(a, 0) : par(0, b), l = enX ? 'x' : 'y', o = enX ? 'y' : 'x', K = enX ? A : B, V = enX ? a : b, W = enX ? b : a;
    return { pregunta: `¿En qué punto corta la recta ${recta(A, B, D)} al eje ${l}?`, datos: [DD.ejes],
      ops: opciones(bien,
        mal('otro', enX ? par(0, b) : par(a, 0), 'GE-AN2', 'reemplazar un 0 en la ecuación', `se puso 0 en ${l}, y ese es el corte con el otro eje`),
        mal('signo', enX ? par(-a, 0) : par(0, -b), 'GE-AN2', `poner ${o} = 0`, 'al pasar el número suelto al otro lado falta cambiarle el signo'),
        mal('orden', enX ? par(0, a) : par(b, 0), 'GE-AN2', `hallar ${l} = ${f(V)}`, 'está escrito en el lugar de la otra coordenada'),
        mal('juntos', par(a, b), 'GE-AN2', 'hallar los dos cortes', 'cada corte es un punto distinto, y se juntaron en uno')),
      sol: [`Sobre el eje ${l}, ${o} vale 0.`, `${K < 0 ? '−' : ''}${uno(K, l)}${mas(D)} = 0`, `${l} = ${f(V)}`], dib: esRecta([a, 0], [0, b], { A: enX ? bien : '', B: enX ? '' : bien, alt: `La recta corta los ejes en ${par(a, 0)} y ${par(0, b)}` }),
      pasos: [P('pide', `Piden un punto que está en la recta y también en el eje ${l}.`), P('regla', `Todos los puntos del eje ${l} tienen ${o} = 0.`), P('cuentas', `Pongo ${o} = 0 en la ecuación.`, `${K < 0 ? '−' : ''}${uno(K, l)}${mas(D)} = 0`, `${l} = ${f(V)}`),
        P('sentido', `El corte es ${bien}: la primera coordenada siempre es la x. La recta corta el otro eje en ${f(W)}.`)],
      resp: RE(bien), _v: { tipo: 'corte', A, B, D, enX } };
  }
  function casoFalta(r) {
    const vert = r.variante % 5 === 4;
    if (vert) {
      const a = r.noCero(-8, 8), y1 = r.ent(-6, 2), y2 = y1 + r.ent(2, 6); if (!y1 || !y2 || a === y1 || a === y2) return null;
      return { pregunta: `¿Cuál es la ecuación de la recta que pasa por ${par(a, y1)} y ${par(a, y2)}?`, datos: [DD.enRecta],
        ops: opciones(`x = ${f(a)}`,
          mal('hor', `y = ${f(a)}`, 'GE-AN2', `ver que ${f(a)} se repite`, 'el número que se repite es la x, no la y'),
          mal('y1', `y = ${f(y1)}`, 'GE-AN2', 'usar un punto', `esa recta es horizontal, y no pasa por ${par(a, y2)}`),
          mal('signo', `x = ${f(-a)}`, 'GE-AN2', 'ver que la recta es vertical', 'el signo quedó cambiado'),
          mal('y2', `y = ${f(y2)}`, 'GE-AN2', 'usar un punto', `esa recta es horizontal, y no pasa por ${par(a, y1)}`)),
        sol: [`Los dos puntos tienen x = ${f(a)}. La recta es vertical: no tiene pendiente, pero sí ecuación.`, `x = ${f(a)}`], dib: esRecta([a, y1], [a, y2], { A: '', B: '', alt: `Recta vertical en x = ${f(a)}` }),
        pasos: [P('pide', 'Piden la condición que cumplen todos los puntos de la recta.'), P('datos', 'Comparo los dos puntos: la x es la misma y cambia la y.', `Δx = ${f(a)} − ${pz(a)} = 0`), P('regla', 'Con Δx = 0 no hay pendiente, porque no se puede dividir entre 0. La recta es vertical.'),
          P('cuentas', `Todos sus puntos tienen la misma x, sin importar la y.`, `x = ${f(a)}`), P('sentido', `Los dos puntos la cumplen, y también ${par(a, y2 + 3)} o cualquier otro que tenga esa x.`)],
        resp: RE(`x = ${f(a)}`), _v: { tipo: 'vertical', a, y1, y2 } };
    }
    const q = r.ent(2, 5), p = r.noCero(-6, 6); if (mcd(p, q) !== 1 || Math.abs(p) === 1) return null;
    const j = r.ent(2, 4), A = [r.ent(-5, 5), r.ent(-6, 6)], X = A[0] + q * j, Y = A[1] + p * j;
    return { pregunta: `Una recta pasa por ${par(...A)} y tiene pendiente ${frac(p, q)}. ¿Qué valor de y le toca cuando x = ${f(X)}?`, datos: [DD.pend],
      ops: opciones(f(Y),
        mal('sin-a', f(p * j), 'GE-AN2', `hallar que y cambia ${f(p * j)}`, `falta sumar la altura de partida, ${f(A[1])}`),
        mal('signo', f(A[1] - p * j), 'GE-AN2', `hallar cuánto cambia y`, `con pendiente ${p > 0 ? 'positiva, la recta sube' : 'negativa, la recta baja'}`),
        mal('entero', f(A[1] + p * q * j), 'GE-AN2', `multiplicar el avance por ${f(p)}`, `falta dividir entre ${f(q)}`),
        mal('una', f(A[1] + p), 'GE-AN2', `usar el ${f(p)} de la pendiente`, `ese cambio es para un avance de ${f(q)}, y aquí se avanza ${f(q * j)}`)),
      sol: [`De x = ${f(A[0])} a x = ${f(X)} se avanza ${f(q * j)}.`, `Δy = {${f(p)}¦${f(q)}} · ${f(q * j)} = ${f(p * j)}`, `y = ${f(A[1])} + ${pz(p * j)} = ${f(Y)}`], dib: esRecta(A, [X, Y], { A: '', B: '', dx: f(q * j), dy: f(p * j), alt: `La recta va de ${par(...A)} a ${par(X, Y)}` }),
      pasos: [P('pide', 'Piden la altura de la recta en otra x.'), P('datos', 'Hallo cuánto se avanza desde el punto conocido.', `Δx = ${f(X)} − ${pz(A[0])} = ${f(q * j)}`), P('regla', 'Lo que cambia y es la pendiente por lo que avanza x.', 'Δy = m · Δx'),
        P('cuentas', 'Hallo el cambio y se lo sumo a la altura de partida.', `Δy = {${f(p)}¦${f(q)}} · ${f(q * j)} = ${f(p * j)}`, `y = ${f(A[1])} + ${pz(p * j)} = ${f(Y)}`), P('sentido', `Con pendiente ${p > 0 ? 'positiva, y tiene que aumentar' : 'negativa, y tiene que disminuir'}: pasa de ${f(A[1])} a ${f(Y)}.`)],
      resp: RE(f(Y)), _v: { tipo: 'falta', A, p, q, X } };
  }
  const TIPOS2 = [casoPendiente, casoEcuacion, casoCorte, casoFalta];
  const EJEMPLOS_2 = [
    ej(1, 'Cuánto sube', '¿Cuál es la pendiente de la recta que pasa por (1; 2) y (4; 8)?', [DD.pend], [['De un punto al otro, x avanza 3, mientras que y sube 6.', 'm = {8 − 2¦4 − 1} = 2']], RE('2')),
    ej(1, 'Una recta que baja', '¿Cuál es la pendiente de la recta que pasa por (−2; 5) y (2; 3)?', [DD.pend], [['Mientras x avanza 4, y baja 2.', 'm = {3 − 5¦2 − (−2)} = −{1¦2}']], RE('−1/2'),
      { figura: esRecta([-2, 5], [2, 3], { A: '(−2; 5)', B: '(2; 3)', base: { vista: { x: [-5, 5], y: [0, 7] }, ejes: true }, alt: 'Una recta que baja de izquierda a derecha y pasa por (−2; 5) y (2; 3)' }) }),
    ej(1, '¿Está en la recta?', '¿El punto (3; 7) está en la recta 2x − y + 1 = 0?', [DD.enRecta], [['Se reemplazan la x y la y del punto.', '2 · 3 − 7 + 1 = 0'], ['Sale 0: el punto cumple la ecuación.']], RE('Sí')),
    ej(1, 'Una recta horizontal', '¿Cuál es la ecuación de la recta que pasa por (−1; 4) y (6; 4)?', [DD.pend, DD.enRecta], [['La y no cambia, así que la pendiente es 0 y todos los puntos tienen la misma altura.', 'm = {4 − 4¦6 − (−1)} = 0', 'y = 4']], RE('y = 4')),
    ej(1, 'Con un punto y la pendiente', 'Una recta tiene pendiente 3 y pasa por (2; 5). ¿Cuál es su ecuación?', [DD.puntoPend], [['Lo que cambia y desde 5 es 3 veces lo que cambia x desde 2.', 'y − 5 = 3(x − 2)', '3x − y − 1 = 0']], RE('3x − y − 1 = 0')),
    ej(2, 'Con dos puntos', '¿Cuál es la ecuación de la recta que pasa por (1; 4) y (3; −2)?', [DD.pend, DD.puntoPend], [['Primero, la pendiente.', 'm = {−2 − 4¦3 − 1} = −3'], ['Después, un punto.', 'y − 4 = −3(x − 1)', '3x + y − 7 = 0']], RE('3x + y − 7 = 0')),
    ej(2, 'Dónde corta el eje x', '¿En qué punto corta la recta 2x − 5y − 10 = 0 al eje x?', [DD.ejes], [['En el eje x, y vale 0.', '2x − 10 = 0', 'x = 5'], ['El punto lleva primero la x y después la y.']], RE('(5; 0)')),
    ej(2, 'La pendiente dentro de la ecuación', '¿Cuál es la pendiente de la recta 3x + 4y − 8 = 0?', ['En y = 2x + 7, la pendiente es 2'], [['Se deja y sola a un lado.', '4y = −3x + 8', 'y = −{3¦4}x + 2'], ['La pendiente es el número que va con x: lo que cambia la y cuando x avanza 1.']], RE('−3/4')),
    ej(2, 'Una recta vertical', '¿Cuál es la ecuación de la recta que pasa por (−3; 1) y (−3; 6)?', [DD.enRecta], [['Los dos puntos tienen x = −3, y la y cambia. La recta es vertical y no tiene pendiente.'], ['Su ecuación dice lo único que todos sus puntos comparten.', 'x = −3']], RE('x = −3')),
    ej(2, 'La altura que falta', 'Una recta pasa por (1; 2) y tiene pendiente 2/3. ¿Cuánto vale y cuando x = 7?', [DD.pend], [['De x = 1 a x = 7 se avanza 6.', 'Δy = {2¦3} · 6 = 4'], ['Se suma a la altura de partida.', 'y = 2 + 4 = 6']], RE('6')),
    ej(3, 'Tres puntos en fila', 'Los puntos (1; 1), (3; 5) y (6; n) están en una misma recta. ¿Cuánto vale n?', [DD.pend], [['La pendiente es la misma en toda la recta.', 'm = {5 − 1¦3 − 1} = 2'], ['De x = 3 a x = 6 se avanza 3.', 'n = 5 + 2 · 3 = 11'],
      ['El 12 multiplica 2 por 6 y olvida el punto de partida. El 6 es solo lo que sube.'], ['El 8 sube 1 por cada paso. El 9 repite la subida de antes, 4, aunque el avance es otro.']], RE('11'), { alt: ['11', '12', '8', '9', '6'] }),
    ej(3, 'El triángulo de los ejes', 'La recta 3x + 4y − 24 = 0 forma un triángulo con los ejes. ¿Cuál es su área?', [DD.ejes, 'El área de un triángulo es la base por la altura, entre 2', NO_ESC], [['Se hallan los cortes con los ejes.', '3x − 24 = 0', 'x = 8', '4y − 24 = 0', 'y = 6'], ['Son la base y la altura.', '{8 · 6¦2} = 24'],
      ['El 48 olvida dividir entre 2. El 14 suma los cortes: 8 + 6.'], ['El 12 multiplica 3 por 4 y el 7 los suma: son números de la ecuación, no medidas.']], RE('24'), { alt: ['48', '14', '24', '12', '7'],
      figura: FIG({ alt: 'Esquema: una recta que baja y corta los dos ejes; el triángulo que forma con ellos está sombreado', vista: { x: [-2, 9], y: [-2, 7] }, ejes: true, puntos: [mudo('O', [0, 0]), mudo('X', [7, 0]), mudo('Y', [0, 5.5])], regiones: [{ puntos: ['O', 'X', 'Y'], color: 'f', sinBorde: true }], segmentos: [{ de: 'Y', a: 'X', recta: true, grosor: 'variable' }] }) }),
    ej(3, 'El número que da la pendiente', 'La recta nx + 2y − 6 = 0 tiene pendiente 4. ¿Cuánto vale n?', ['En y = 2x + 7, la pendiente es 2'], [['Se deja y sola a un lado.', '2y = −nx + 6', 'y = −{n¦2}x + 3'], ['Se iguala con la pendiente.', '−{n¦2} = 4', 'n = −8'],
      ['El 8 pierde el signo al pasar nx al otro lado. El 4 cree que n es la pendiente, y el −4 solo le cambia el signo.'], ['El −2 divide 4 entre −2, en vez de multiplicar.']], RE('−8'), { alt: ['8', '−4', '4', '−2', '−8'] }),
    ej(3, 'La vela que se consume', 'Una vela se acorta lo mismo cada hora. A las 2 horas de encenderla mide 14 cm y a las 5 horas, 8 cm. ¿Cuántas horas después de encenderla se acaba?', [DD.pend], [['La altura es una recta que pasa por (2; 14) y (5; 8).', 'm = {8 − 14¦5 − 2} = −2'], ['Desde las 5 h le quedan 8 cm, a 2 cm por hora: 4 horas más.', '5 + 4 = 9'],
      ['Las 7 h dividen 14 entre 2 y olvidan las 2 horas que ya pasaron. Las 4 h se cuentan desde las 5 h.'], ['El 18 es la altura en cm al encenderla, y el 8, la altura a las 5 h: ninguno es una hora.']], RE('9 h'), { alt: ['7 h', '9 h', '18 h', '4 h', '8 h'] }),
    ej(3, 'Por el medio de un segmento', 'Una recta pasa por el origen y por el punto medio del segmento que une (2; 7) con (6; 1). ¿Cuál es su ecuación?', [DD.medio, DD.pend], [['El punto medio es (4; 4).', '{2 + 6¦2} = 4', '{7 + 1¦2} = 4'], ['Desde (0; 0) avanza 4 y sube 4: la pendiente es 1.', 'y = x'],
      ['Las rectas y = 4 y x = 4 pasan por el punto medio, pero no por el origen.'], ['Con y = −x la recta baja. Con y = 4x, a x = 4 le toca 16.']], RE('y = x'), { alt: ['y = 4', 'x = 4', 'y = −x', 'y = x', 'y = 4x'] }),
  ];
  // «En el mundo» 2. MTC, Manual de Carreteras: Diseño Geométrico DG-2018, §303.03.01 (PDF oficial abierto el 23 dic 2026): «Es
  // conveniente proveer una pendiente mínima del orden de 0.5%, a fin de asegurar en todo punto de la calzada un drenaje de
  // las aguas superficiales». El manual admite casos especiales, y el texto lo dice.
  const MUNDO_2 = {
    hecho: 'Una carretera casi nunca es del todo horizontal',
    parrafos: ['En la carretera más plana de la pampa también hay una pendiente. El manual con el que se diseñan las carreteras del Perú recomienda que, salvo casos especiales, sea de un 0,5 % como mínimo. El motivo es la lluvia: en un tramo sin pendiente el agua no sabe hacia dónde correr.',
      'Una pendiente de 0,5 % es un cambio de altura de 0,5 m por cada 100 m de avance, es decir, 0,5 entre 100. Casi no se nota al manejar, pero basta para que el charco se vacíe.'],
    pregunta: { texto: 'Un tramo recto avanza 800 m en horizontal con una pendiente de 0,5 %. ¿Cuánto cambia la altura de un extremo al otro?',
      opciones: [{ id: 'c', texto: '4 m', correcta: true },
        { id: 'cien', texto: '400 m', error: 'GE-AN2', siFuera: 'Bien multiplicar por 0,5. Pero el signo % dice «de cada 100»: falta dividir entre 100. Con 400 m, sería la ladera de un cerro.' },
        { id: 'una', texto: '0,5 m', error: 'GE-AN2', siFuera: 'Bien leer el 0,5. Pero esos 0,5 m son por cada 100 m de avance, y el tramo tiene ocho veces 100 m.' }],
      porque: 'En 800 m hay 8 tramos de 100 m, y en cada uno la altura cambia 0,5 m: 8 por 0,5 es 4.' },
    fuente: 'MTC, Manual de Carreteras: Diseño Geométrico DG-2018, §303.03.01, «Pendiente mínima» (portal.mtc.gob.pe).',
    voz: 'Esto pasa de verdad: la pista más plana también baja.',
  };
  const PA = [-2, -1];
  const jRec = v => manija(rectaFig(PA, [v.bx, v.by], { base: cuadricula(), dx: v.by === PA[1] ? undefined : 'Δx', dy: 'Δy', alt: `La recta pasa por A(−2; −1) y B${par(v.bx, v.by)}` }), 'B');
  const rectaIdea = {
    id: 'pendiente-y-recta',
    titulo: 'Pendiente y ecuación de la recta',
    pregunta: '¿Cómo se dice con números que una recta es empinada?',
    temas: ['Pendiente y ecuación de la recta'],
    pieza: GF,
    aprendizaje: 'La pendiente es Δy entre Δx; con ella y un punto se escribe la ecuación que cumplen todos los puntos de la recta.',
    actividad: 'Mover un punto de una recta y ver cómo cambia lo que sube por cada paso.',
    lee: { tarjetas: [
      { titulo: 'Una rampa y su subida', texto: 'Una rampa sube poco a poco mientras avanza. Para saber si es empinada no basta con su altura: 1 m de subida en 12 m de avance se hace sin esfuerzo, y el mismo metro en 2 m de avance cuesta mucho más. Hay que comparar lo que sube con lo que avanza.', pieza: LU, dibujo: { datos: { objeto: 'rampa' }, estado: {} } },
      { titulo: 'La pendiente', texto: 'Esa comparación se llama pendiente, m: el avance a lo alto, Δy, entre el avance a lo ancho, Δx. La recta se recorre de izquierda a derecha. Si sube, m es positiva; si baja, es negativa. Da lo mismo con dos puntos cualesquiera de la recta.', ecuacion: EC('m = {Δy¦Δx}') },
      { titulo: 'La ecuación de una recta', texto: 'La ecuación es una condición que cumplen los puntos de la recta y ningún otro. Con un punto y la pendiente ya se puede escribir: lo que cambia y desde ese punto es m veces lo que cambia x. Esta recta pasa por (1; 3) y tiene pendiente 2.', ecuacion: EC('y − 3 = 2(x − 1)') },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Arrastra B y mira la pendiente. Lleva B hacia abajo, y después acércalo todo lo que puedas a la vertical de A.',
      mision: { texto: 'Haz una recta que baje 1 por cada 2 que avanza.', logrado: v => 2 * (v.by - PA[1]) === -(v.bx - PA[0]), bien: 'Listo: Δy es la mitad de Δx y lleva signo menos.', pista: 'Avanza un número par desde A y baja la mitad.' },
      voz: 'Primero, mira si sube o baja. Después, cuánto.',
      leyenda: [{ s: 'm', t: 'la pendiente' }, { s: AL('Δy'), t: 'lo que sube de A a B' }, { s: AN('Δx'), t: 'lo que avanza de A a B' }],
      controles: [{ id: 'bx', etiqueta: 'x de B', min: -1, max: 5, paso: 1, inicio: 2, decimales: 0, color: 'c-o' }, { id: 'by', etiqueta: 'y de B', min: -4, max: 4, paso: 1, inicio: 3, decimales: 0, color: 'c-i' }],
      arrastres: [{ id: 'punto-b', etiqueta: 'punto B', color: 'c-i', donde: v => enPantalla(cuadricula(), [v.bx, v.by]), mover: q => { const [x, y] = alPlano(cuadricula(), q); return { bx: x, by: y }; } }],
      dibujo: v => ({ datos: jRec(v), estado: {} }),
      lectura: v => { const q = v.by - PA[1], p = v.bx - PA[0]; return ['m = ', { frac: [AL('Δy'), AN('Δx')] }, ' = ', { frac: [AL(f(q)), AN(f(p))] }, ...(mcd(q, p) > 1 || p === 1 || !q ? [` = ${frac(q, p)}`] : [])]; },
      minimo: 4,
    },
    predice: {
      pregunta: '¿Cuál es la pendiente de la recta que pasa por (2; 1) y (2; 5)?',
      datos: [DD.pend],
      voz: 'Halla los dos avances antes de responder.',
      opciones: [
        { id: 'c', texto: 'No está definida: es vertical', correcta: true },
        { id: 'cero', texto: '0', error: 'GE-AN2', siFuera: 'Bien ver que un avance vale 0. Pero el que vale 0 es Δx, el de abajo. Con pendiente 0 la recta es horizontal, y esta sube de 1 a 5.' },
        { id: 'cuatro', texto: '4', error: 'GE-AN2', siFuera: 'Bien hallar que y sube 4. Pero 4 es solo Δy: falta dividirlo entre Δx, y aquí x no avanza nada.' },
        { id: 'inf', texto: '1', error: 'GE-AN2', siFuera: 'Bien buscar cuánto sube por cada paso. Pero con pendiente 1 la recta sube 1 y avanza 1, y esta no avanza a lo ancho.' },
      ],
      dibujo: { datos: Object.assign(cuadricula([-2, 7], [-1, 6]), { alt: 'Los puntos (2; 1) y (2; 5) en la cuadrícula, sin la recta', puntos: [pt('A', [2, 1], { rotulo: '(2; 1)', lado: 0 }), pt('B', [2, 5], { rotulo: '(2; 5)', lado: 0 })] }), estado: {} },
      revelar: { datos: Object.assign(cuadricula([-2, 7], [-1, 6]), { alt: 'La recta vertical que pasa por (2; 1) y (2; 5): sube 4 y avanza 0', puntos: [pt('A', [2, 1], { rotulo: '(2; 1)', lado: 0 }), pt('B', [2, 5], { rotulo: '(2; 5)', lado: 0 })], segmentos: [{ de: 'A', a: 'B', recta: true, grosor: 'variable' }] }), estado: {} },
      coincide: 'Coincide: x no avanza, y no se puede dividir entre 0.',
      noCoincide: 'Revisemos: y sube 4, pero x no avanza: Δx = 2 − 2 = 0. Habría que dividir 4 entre 0, y eso no se puede. La recta es vertical y no tiene pendiente.',
    },
    mira: {
      haz: ['Sube el doble de lo que avanzas', 'Pasa todo a un solo lado', 'Mira ahora la recta vertical'],
      datos: Object.assign(cuadricula([-2, 7], [-1, 6]), { alt: 'La recta que pasa por (1; 1) y (3; 5), con sus avances 2 y 4; después, la recta vertical x = 5',
        puntos: [pt('A', [1, 1], { rotulo: '(1; 1)', lado: 315 }), pt('B', [3, 5], { rotulo: '(3; 5)', lado: 180 }), mudo('Q', [3, 1]), mudo('V', [5, 0], { desde: 4 }), mudo('W', [5, 5], { desde: 4 })],
        segmentos: [{ de: 'A', a: 'B', recta: true, grosor: 'variable' }, { de: 'A', a: 'Q', color: 'o', grosor: 'variable', discontinua: true, texto: '2', lado: -1, desde: 1 }, { de: 'Q', a: 'B', color: 'i', grosor: 'variable', discontinua: true, texto: '4', lado: -1, desde: 1 }, { de: 'V', a: 'W', recta: true, color: 'f', grosor: 'variable', desde: 4 }],
        rotulos: [{ x: 5.9, y: 5, texto: 'x = 5', color: 'f', desde: 4 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'De (1; 1) a (3; 5), la recta avanza 2 y sube 4. La pendiente dice cuánto sube por cada paso.', ecuacion: EC('m = {5 − 1¦3 − 1} = 2') },
        { estado: { corte: 2 }, texto: 'Desde (1; 1), cualquier punto de la recta sube el doble de lo que avanza. Eso es la ecuación.', ecuacion: EC('y − 1 = 2(x − 1)') },
        { estado: { corte: 3 }, texto: 'Se puede pasar todo a un lado. El punto (3; 5) la cumple: al reemplazarlo sale 0.', ecuacion: EC('2x − y − 1 = 0', '2 · 3 − 5 − 1 = 0') },
        { estado: { corte: 4 }, texto: 'Si la recta es vertical, x no avanza y no hay pendiente. Aun así tiene ecuación: todos sus puntos tienen la misma x.', ecuacion: EC('x = 5') },
      ],
    },
    regla: {
      texto: 'La pendiente es lo que sube la recta entre lo que avanza. Con ella y un punto se escribe la ecuación, y un punto está en la recta si la cumple. Para hallar el corte con el eje x se pone y = 0; para el corte con el eje y, x = 0.',
      ecuacion: EC('m = {Δy¦Δx}', '(1; 3), (3; 7)', 'm = {7 − 3¦3 − 1} = 2', 'y − 3 = 2(x − 1)', '2x − y + 1 = 0'),
      condicion: 'los dos puntos tienen distinta x. Si tienen la misma, la recta es vertical: no hay pendiente, porque habría que dividir entre 0, y su ecuación es del tipo x = 5.',
      voz: 'Resta en el mismo orden arriba y abajo.',
      dibujo: esRecta([1, 3], [3, 7], { A: '(1; 3)', ladoA: 315, B: '(3; 7)', dx: '2', dy: '4', base: cuadricula([-3, 7], [-1, 8]), alt: 'La recta por (1; 3) y (3; 7) avanza 2 y sube 4' }),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: GF, voz: '¿Qué avance va arriba y cuál va abajo?', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: distancia de un punto a una recta (la tubería) ----------
  // Cambia: el punto Q de la recta · Permanece: la recta y P · Progresa: el largo PQ · Se reserva: la cuenta con la fórmula (la
  // predicción) · Debe verse: PQ es mínimo cuando llega en ángulo recto.
  const TERNAS = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]];
  const eq = (A, B, D, p) => A * p[0] + B * p[1] + D;
  // |Ax + By + C| reemplazado y su raíz, como texto de EC. Las barras se escriben juntas al número.
  const reemplazo = (A, B, D, p) => { const l = []; if (A) l.push(`${f(A)} · ${pz(p[0])}`); if (B) l.push(l.length ? `${B < 0 ? '−' : '+'} ${f(Math.abs(B))} · ${pz(p[1])}` : `${f(B)} · ${pz(p[1])}`); return `${l.join(' ')}${mas(D)}`; };
  // Una recta, un punto P y el pie H de la perpendicular, a escala.
  function pieFig(A, B, D, p, o = {}) {
    const k = eq(A, B, D, p) / (A * A + B * B), H = [p[0] - A * k, p[1] - B * k], L = Math.hypot(A, B), d1 = [H[0] - B / L * 2, H[1] + A / L * 2], d2 = [H[0] + B / L * 2, H[1] - A / L * 2], base = o.base || marco([p, H]);
    return Object.assign({}, base, { alt: o.alt, puntos: [pt('Pp', p, { rotulo: o.P === undefined ? 'P' : o.P, lado: lado(H, p) }), mudo('H', H), mudo('u', d1), mudo('v', d2)],
      segmentos: [{ de: 'u', a: 'v', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'H', color: 'f', grosor: 'variable', texto: o.d }], angulos: [{ en: 'H', de: 'Pp', a: 'v', color: 'f' }] });
  }
  function armaPR(r) {
    const [A0, B0, c] = r.uno(TERNAS), A = A0, B = B0 * r.signo(), p = [r.ent(-6, 8), r.ent(-6, 8)], d = r.ent(1, 6), s = r.signo(), D = s * c * d - A * p[0] - B * p[1];
    return !D || Math.abs(D) > 60 || !p[0] || !p[1] ? null : { A, B, c, p, d, D, v: s * c * d };
  }
  const CTX_DPR = [q => ['¿Cuál es la distancia', ''], q => ['Una casa está en el punto P de un plano, y una tubería sigue una recta. ¿Cuántos metros hay, como mínimo,', ' Las coordenadas están en m.'], q => ['Un barco está en el punto P de un mapa y la costa es recta. ¿Cuántos km hay, como mínimo,', ' Las coordenadas están en km.'], q => ['¿Cuánto mide el segmento más corto', ''], q => ['Un poste está en el punto P de un plano y un cerco sigue una recta. ¿Cuántos metros hay, como mínimo,', ' Las coordenadas están en m.']];
  function casoDirecta(r) {
    const q = armaPR(r); if (!q) return null; const { A, B, c, p, d, D, v } = q, x = CTX_DPR[r.variante]();
    return { pregunta: `${x[0]} de P${par(...p)} a la recta ${recta(A, B, D)}?${x[1]}`, datos: [DD.dpr, DD.absol],
      ops: opciones(f(d),
        v < 0 ? mal('neg', f(-d), 'GE-AN3', 'reemplazar el punto y dividir', 'una distancia nunca es negativa, y falta el valor absoluto') : null,
        mal('sin-div', f(Math.abs(v)), 'GE-AN3', `reemplazar el punto y hallar ${f(v)}`, `falta dividir entre ${f(c)}`),
        mal('cuad', f(Math.abs(v) / (c * c)), 'GE19', `reemplazar el punto y hallar ${f(v)}`, `se dividió entre ${f(c * c)}, y falta sacarle la raíz`),
        mal('sin-c', f(Math.abs(v - D) / c), 'GE-AN3', `dividir entre ${f(c)}`, `se olvidó el ${f(D)} de la ecuación`),
        mal('suma', f(Math.abs(v) / (Math.abs(A) + Math.abs(B))), 'GE19', `hallar ${f(v)}`, `la raíz de ${f(A * A)} + ${f(B * B)} no es ${f(A)} + ${f(Math.abs(B))}`)),
      sol: ['Se reemplaza el punto, se toma el valor absoluto y se divide.', `${reemplazo(A, B, D, p)} = ${f(v)}`, `d = {|${f(v)}|¦√(${f(A * A)} + ${f(B * B)})} = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`], dib: FIG(pieFig(A, B, D, p, { d: f(d), alt: `De P a la recta, por la perpendicular, hay ${f(d)}` })),
      pasos: [P('pide', 'Piden la distancia de un punto a una recta: el largo del segmento más corto.'), P('datos', `La ecuación ya está igualada a 0. Leo sus tres números: A = ${f(A)}, B = ${f(B)} y C = ${f(D)}.`),
        P('regla', 'Reemplazo el punto en la ecuación y divido entre la raíz de A² + B².', `${reemplazo(A, B, D, p)} = ${f(v)}`, `√(${f(A * A)} + ${f(B * B)}) = ${f(c)}`), P('cuentas', v < 0 ? 'El resultado es negativo: tomo su valor absoluto.' : 'El resultado es positivo: su valor absoluto es él mismo.', `d = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`),
        P('sentido', 'El valor no es 0, así que P no está en la recta. La distancia sale positiva, como debe ser.')],
      resp: RE(f(d)), _v: { tipo: 'directa', A, B, D, p } };
  }
  function casoTangente(r) {
    const q = armaPR(r); if (!q) return null; const { A, B, c, p, d, D, v } = q; if (d < 2) return null;
    return { pregunta: `Una circunferencia tiene su centro en ${par(...p)} y es tangente a la recta ${recta(A, B, D)}. ¿Cuánto mide su radio?`, datos: [DD.tang, DD.dpr],
      ops: opciones(f(d),
        mal('diam', f(2 * d), 'GE-AN3', `hallar la distancia ${f(d)}`, 'eso es el diámetro, y piden el radio'),
        mal('sin-div', f(Math.abs(v)), 'GE-AN3', 'reemplazar el centro en la ecuación', `falta dividir entre ${f(c)}`),
        mal('cuad', f(d * d), 'GE-AN4', `hallar la distancia ${f(d)}`, 'eso es el radio al cuadrado, el número de la ecuación'),
        mal('sin-c', f(Math.abs(v - D) / c), 'GE-AN3', `dividir entre ${f(c)}`, `se olvidó el ${f(D)} de la ecuación`)),
      sol: ['El radio es la distancia del centro a la recta tangente.', `${reemplazo(A, B, D, p)} = ${f(v)}`, `r = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`],
      pasos: [P('pide', 'Piden el radio de una circunferencia que toca a la recta en un solo punto.'), P('regla', 'El radio que llega al punto de contacto es perpendicular a la tangente. Por eso el radio es la distancia del centro a la recta.'),
        P('cuentas', 'Reemplazo el centro en la ecuación.', `${reemplazo(A, B, D, p)} = ${f(v)}`), P('cuentas', `Divido su valor absoluto entre la raíz de ${f(A * A)} + ${f(B * B)}.`, `r = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`),
        P('sentido', `Con un radio menor que ${f(d)} no llegaría a la recta; con uno mayor, la cortaría en dos puntos.`)],
      resp: RE(f(d)), _v: { tipo: 'tangente', A, B, D, p } };
  }
  function casoParalelas(r) {
    const [A, B0, c] = r.uno(TERNAS.slice(0, 6)), B = B0 * r.signo(), D1 = r.noCero(-20, 20), d = r.ent(2, 6), D2 = D1 + r.signo() * c * d; if (!D2 || Math.abs(D2) > 60 || D1 + D2 === 0 || mcd(mcd(A, B), mcd(D1, D2)) > 1) return null;
    return { pregunta: `Dos veredas siguen las rectas paralelas ${recta(A, B, D1)} y ${recta(A, B, D2)}, con las coordenadas en m. ¿Cuántos metros las separan?`, datos: ['Entre dos rectas paralelas, la distancia es la misma desde cualquier punto', DD.dpr],
      ops: opciones(f(d),
        mal('sin-div', f(c * d), 'GE-AN3', 'restar los números sueltos', `falta dividir entre ${f(c)}`),
        mal('suma', f(Math.abs(D1 + D2) / c), 'GE-AN3', `dividir entre ${f(c)}`, `se sumaron ${f(D1)} y ${pz(D2)}, y hay que restarlos`),
        mal('cuad', f(d / c), 'GE19', 'restar los números sueltos', `se dividió entre ${f(c * c)}, y falta sacarle la raíz`),
        mal('coef', f(c * d / (A + Math.abs(B))), 'GE19', 'restar los números sueltos', `se dividió entre ${f(A)} + ${f(Math.abs(B))}, y va la raíz de la suma de sus cuadrados`)),
      sol: [`Las dos ecuaciones solo se diferencian en el número suelto. Se resta y se divide entre ${f(c)}.`, `d = {|${f(D2)} − ${pz(D1)}|¦√(${f(A * A)} + ${f(B * B)})} = {${f(c * d)}¦${f(c)}} = ${f(d)}`],
      pasos: [P('pide', 'Piden el ancho entre dos rectas paralelas, medido en perpendicular.'), P('datos', `Las dos ecuaciones tienen los mismos números con x y con y. Solo cambia el número suelto: ${f(D1)} en la primera y ${f(D2)} en la segunda.`),
        P('regla', `En un punto de la primera recta, la parte con x e y vale ${f(-D1)}. Al ponerlo en la segunda ecuación queda la resta de los números sueltos.`, `${f(-D1)} + ${pz(D2)} = ${f(D2 - D1)}`), P('cuentas', 'Tomo el valor absoluto y divido.', `d = {${f(c * d)}¦${f(c)}} = ${f(d)}`),
        P('sentido', 'Da lo mismo empezar por la otra recta: la resta cambia de signo, pero su valor absoluto no.')],
      resp: RE(f(d)), _v: { tipo: 'paralelas', A, B, D1, D2 } };
  }
  function casoDespejada(r) {
    const eje = r.variante % 5 >= 3;
    if (eje) {
      const hor = r.variante % 5 === 3, k = r.noCero(-7, 7), p = [r.noCero(-7, 7), r.noCero(-7, 7)], u = hor ? p[1] : p[0], o = hor ? p[0] : p[1], d = Math.abs(u - k); if (!d || k * u > 0) return null;
      return { pregunta: `¿Cuál es la distancia de ${par(...p)} a la recta ${hor ? 'y' : 'x'} = ${f(k)}?`, datos: [`La recta ${hor ? 'y' : 'x'} = ${f(k)} es ${hor ? 'horizontal' : 'vertical'}`],
        ops: opciones(f(d),
          mal('suma', f(Math.abs(u + k)), 'GE-AN3', `usar la ${hor ? 'y' : 'x'} del punto`, `los dos números están a distinto lado del 0, y se compararon sin sus signos`),
          mal('otra', f(Math.abs(o - k)), 'GE-AN3', 'restar', `se usó la ${hor ? 'x' : 'y'} del punto, y la recta fija la ${hor ? 'y' : 'x'}`),
          mal('neg', f(-d), 'GE-AN3', 'restar en el orden de la recta', 'una distancia nunca es negativa'),
          mal('coord', f(Math.abs(u)), 'GE-AN3', `mirar la ${hor ? 'y' : 'x'} del punto`, `esa es la distancia al eje, no a la recta`)),
        sol: [`La recta es ${hor ? 'horizontal' : 'vertical'}: solo cuenta la diferencia entre las ${hor ? 'y' : 'x'}.`, `d = |${f(u)} − ${pz(k)}| = ${f(d)}`],
        pasos: [P('pide', `Piden la distancia a una recta ${hor ? 'horizontal' : 'vertical'}.`), P('regla', `El camino más corto es ${hor ? 'vertical' : 'horizontal'}, así que solo cambia la ${hor ? 'y' : 'x'}.`), P('cuentas', `Resto las dos ${hor ? 'y' : 'x'} y tomo el valor absoluto.`, `d = |${f(u)} − ${pz(k)}| = ${f(d)}`),
          P('sentido', `El punto y la recta están a distinto lado del 0: hay ${f(Math.abs(u))} hasta el eje y ${f(Math.abs(k))} más hasta la recta.`)],
        resp: RE(f(d)), _v: { tipo: 'eje', hor, k, p } };
    }
    const [A, B, c] = r.uno([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13]]), s = r.signo(), n = r.noCero(-4, 4), p = [r.ent(-6, 6), r.ent(-6, 6)], v = s * A * p[0] - B * p[1] + B * n, d = Math.abs(v) / c; if (!Number.isInteger(d) || !d || !p[0] || !p[1]) return null;
    const e = `y = ${s < 0 ? '−' : ''}{${A}¦${B}}x${mas(n)}`, falso = Math.abs(s * A * p[0] - B * p[1] + n) / c;
    return { pregunta: `¿Cuál es la distancia de ${par(...p)} a la recta ${e}?`, datos: [DD.dpr, DD.absol],
      ops: opciones(f(d),
        mal('n', f(falso), 'GE-AN3', 'quitar la fracción', `al multiplicar por ${f(B)} también se multiplica el ${f(n)}`),
        mal('sin-div', f(Math.abs(v)), 'GE-AN3', 'pasar todo a un lado y reemplazar', `falta dividir entre ${f(c)}`),
        mal('vert', f(Math.abs(v) / B), 'GE-AN3', 'comparar la altura del punto con la de la recta', 'esa es la distancia en vertical, y el camino más corto es el perpendicular'),
        mal('cuad', f(Math.abs(v) / (c * c)), 'GE19', 'pasar todo a un lado y reemplazar', `se dividió entre ${f(c * c)}, y falta sacarle la raíz`)),
      sol: [`Se multiplica todo por ${f(B)} y se pasa a un lado. Después se reemplaza el punto.`, recta(s * A, -B, B * n), `${reemplazo(s * A, -B, B * n, p)} = ${f(v)}`, `d = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`], dib: FIG(pieFig(s * A, -B, B * n, p, { d: f(d), P: '', alt: `Del punto a la recta, por la perpendicular, hay ${f(d)}` })),
      pasos: [P('pide', 'Piden la distancia de un punto a una recta que tiene la y despejada.'), P('datos', `Primero igualo a 0. Multiplico todo por ${f(B)} para quitar la fracción y paso la y al otro lado.`, recta(s * A, -B, B * n)),
        P('regla', 'Reemplazo el punto y hallo la raíz de la suma de los cuadrados.', `${reemplazo(s * A, -B, B * n, p)} = ${f(v)}`, `√(${f(A * A)} + ${f(B * B)}) = ${f(c)}`), P('cuentas', 'Divido el valor absoluto entre la raíz.', `d = {${f(Math.abs(v))}¦${f(c)}} = ${f(d)}`),
        P('sentido', `En vertical, del punto a la recta hay ${Number.isInteger(Math.abs(v) / B * 100) ? '' : 'unos '}${f(Math.abs(v) / B)}. La distancia es menor, como debe ser.`)],
      resp: RE(f(d)), _v: { tipo: 'despejada', A: s * A, B, n, p } };
  }
  const TIPOS3 = [casoDirecta, casoTangente, casoParalelas, casoDespejada];
  const EJEMPLOS_3 = [
    ej(1, 'A una recta horizontal', '¿Cuál es la distancia de (3; 7) a la recta y = 2?', ['La recta y = 2 es horizontal'], [['El camino más corto es vertical: solo cambia la y.', '7 − 2 = 5']], RE('5')),
    ej(1, 'A una recta vertical', '¿Cuál es la distancia de (−4; 1) a la recta x = 5?', ['La recta x = 5 es vertical'], [['El camino más corto es horizontal: solo cambia la x.', '5 − (−4) = 9']], RE('9')),
    ej(1, 'Reemplazar el punto', '¿Cuál es la distancia de (4; 3) a la recta 3x − 4y = 0?', [DD.dpr], [['Se reemplaza el punto.', '3 · 4 − 4 · 3 = 0'], ['Sale 0: el punto está en la recta, y su distancia a ella es 0.']], RE('0')),
    ej(1, 'La fórmula en una línea', '¿Cuál es la distancia de P(2; 1) a la recta 3x + 4y + 5 = 0?', [DD.dpr, NO_ESC], [['Se reemplaza P y se divide entre la raíz.', '3 · 2 + 4 · 1 + 5 = 15', 'd = {15¦√(9 + 16)} = 3']], RE('3'),
      { figura: FIG({ alt: 'Esquema: el punto P y el segmento perpendicular, d, hasta la recta', vista: { x: [0, 9], y: [0, 6] }, puntos: [pt('Pp', [5.5, 5], { rotulo: 'P', lado: 60 }), mudo('u', [0.5, 3]), mudo('v', [8.5, 0.5]), mudo('H', U.pie([5.5, 5], [0.5, 3], [8.5, 0.5]))], segmentos: [{ de: 'u', a: 'v', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'H', color: 'f', grosor: 'variable', texto: 'd' }], angulos: [{ en: 'H', de: 'Pp', a: 'v', color: 'f' }] }) }),
    ej(1, 'Desde el origen', '¿Cuál es la distancia del origen a la recta 5x + 12y − 26 = 0?', [DD.dpr, DD.absol], [['Con x = 0 y y = 0 solo queda el número suelto.', 'd = {|−26|¦√(25 + 144)} = {26¦13} = 2']], RE('2')),
    ej(2, 'Cuando sale negativo', '¿Cuál es la distancia de (−1; 2) a la recta 4x − 3y − 5 = 0?', [DD.dpr, DD.absol], [['Se reemplaza con cuidado de los signos.', '4 · (−1) − 3 · 2 − 5 = −15'], ['Una distancia no es negativa: va el valor absoluto.', 'd = {15¦√(16 + 9)} = 3']], RE('3')),
    ej(2, 'Primero, igualar a cero', '¿Cuál es la distancia de (4; −1) a la recta y = (3/4)x + 1?', [DD.dpr], [['Se multiplica todo por 4 y se pasa a un lado.', '4y = 3x + 4', '3x − 4y + 4 = 0'], ['Se reemplaza y se divide.', '3 · 4 − 4 · (−1) + 4 = 20', 'd = {20¦5} = 4']], RE('4')),
    ej(2, 'Una raíz que no es exacta', '¿Cuál es la distancia de (3; 1) a la recta x + y − 2 = 0?', [DD.dpr, '√2 ≈ 1,41'], [['Se reemplaza el punto.', '3 + 1 − 2 = 2'], ['Los números que van con x y con y son 1 y 1.', 'd = {2¦√(1 + 1)} = √2']], RE('√2')),
    ej(2, 'Entre dos paralelas', '¿Qué distancia hay entre las rectas 3x + 4y − 5 = 0 y 3x + 4y + 10 = 0?', [DD.dpr, 'Entre dos rectas paralelas, la distancia es la misma desde cualquier punto'], [['En la primera recta, 3x + 4y vale 5. Se pone ese 5 en la segunda.', '5 + 10 = 15'], ['Se divide entre la raíz.', 'd = {15¦√(9 + 16)} = 3']], RE('3')),
    ej(2, 'El radio que toca', 'Una circunferencia con centro en (2; −1) es tangente a la recta 8x − 6y + 8 = 0. ¿Cuánto mide su radio?', [DD.tang, DD.dpr], [['El radio es la distancia del centro a la recta.', '8 · 2 − 6 · (−1) + 8 = 30'], ['Se divide.', 'r = {30¦√(64 + 36)} = 3']], RE('3')),
    ej(3, 'La conexión de agua', 'Una tubería sigue la recta 3x − 4y = 0 y una casa está en (10; 5), en metros. Cada metro de zanja cuesta S/ 60. ¿Cuánto cuesta la zanja más corta?', [DD.dpr, NO_ESC], [['La zanja más corta es la perpendicular.', '3 · 10 − 4 · 5 = 10', 'd = {10¦√(9 + 16)} = 2', '2 · 60 = 120'],
      ['S/ 600 no divide entre 5: usa 10 m. S/ 24 divide entre 25, sin sacar la raíz.'], ['S/ 150 cava en vertical, 2,5 m. S/ 200 cava en horizontal, unos 3,33 m. Las dos zanjas son más largas.']], RE('S/ 120'), { alt: ['S/ 600', 'S/ 150', 'S/ 120', 'S/ 200', 'S/ 24'], figura: LUGAR('tuberia') }),
    ej(3, 'La recta que se aleja', 'La recta 3x + 4y + n = 0, con n positivo, está a 6 unidades del origen. ¿Cuánto vale n?', [DD.dpr], [['Desde el origen solo queda n en la cuenta.', '{n¦√(9 + 16)} = 6', 'n = 6 · 5 = 30'],
      ['El 6 confunde n con la distancia. El 1,2 divide 6 entre 5, y hay que multiplicar.'], ['El 150 usa 25 sin sacar la raíz. El 42 suma 3 + 4 en lugar de la raíz.']], RE('30'), { alt: ['6', '30', '150', '1,2', '42'] }),
    ej(3, 'La altura de un triángulo', 'Un triángulo tiene la base sobre la recta que pasa por (0; 0) y (4; 3). El tercer vértice está en (1; 7). ¿Cuánto mide la altura sobre esa base?', [DD.pend, DD.dpr], [['La recta de la base tiene pendiente 3/4.', 'y = {3¦4}x', '3x − 4y = 0'], ['La altura es la distancia del vértice a ella.', '3 · 1 − 4 · 7 = −25', 'd = {25¦5} = 5'],
      ['El −5 olvida el valor absoluto, y el 25, dividir entre 5. El 7 es la y del vértice.'], ['El 6,25 mide en vertical hasta la recta.']], RE('5'), { alt: ['−5', '25', '7', '6,25', '5'] }),
    ej(3, 'La paralela más lejana', 'Hay dos rectas paralelas a 4x + 3y − 6 = 0 que están a 2 unidades de ella. ¿Cuál es la más alejada del origen?', [DD.dpr], [['Son 4x + 3y + n = 0, y su número suelto cumple:', '|n + 6| = 2 · 5 = 10', 'n = 4', 'n = −16'], ['Desde el origen: 4/5 y 16/5. La más lejana es la de −16.'],
      ['La que tiene + 4 es la otra paralela, más cercana. Las de − 8 y de − 4 suman y restan 2 al 6 sin multiplicarlo por 5.'], ['La de − 56 suma 2 · 25: no sacó la raíz.']], RE('4x + 3y − 16 = 0'), { alt: ['4x + 3y − 16 = 0', '4x + 3y + 4 = 0', '4x + 3y − 8 = 0', '4x + 3y − 4 = 0', '4x + 3y − 56 = 0'] }),
    ej(3, 'Un cuadrado entre paralelas', 'Dos lados opuestos de un cuadrado están en las rectas 3x + 4y − 2 = 0 y 6x + 8y + 26 = 0. ¿Cuál es el área del cuadrado?', [DD.dpr, 'Una ecuación dividida entre un mismo número representa la misma recta'], [['Se divide la segunda entre 2: así las dos tienen 3x + 4y.', '3x + 4y + 13 = 0'], ['El lado es la distancia entre ellas.', '{13 + 2¦√(9 + 16)} = 3', '3² = 9'],
      ['El 7,84 resta 26 y −2 sin igualar las ecuaciones: 2,8².'], ['El 3 es el lado, el 12, el perímetro, y el 225 no divide entre 5: 15².']], RE('9'), { alt: ['7,84', '3', '12', '9', '225'] }),
  ];
  // «En el mundo» 3. Código Nacional de Electricidad (Suministro 2011), aprobado por la R. M. 214-2011-MEM/DM, tabla 219 (PDF
  // de gob.pe abierto el 23 dic 2026): «Anchos mínimos de fajas de servidumbres», 220 kV: 25 m, con la línea «ubicada
  // centralmente en dicha faja». La mitad, 12,5 m, es una cuenta nuestra.
  const MUNDO_3 = {
    hecho: 'Una línea de alta tensión lleva una faja reservada debajo',
    parrafos: ['Una línea de 220 000 voltios necesita terreno libre a sus lados. El código eléctrico del Perú le reserva una faja de 25 m de ancho como mínimo, con la línea justo en el centro, así que a cada lado quedan 12,5 m. Salvo excepciones, dentro de esa faja no debe haber casas.',
      'Para saber si una casa está dentro de la faja no sirve medir por la calle ni en diagonal. Lo que cuenta es la distancia de un punto a una recta, medida en perpendicular a los cables.'],
    pregunta: { texto: 'En un plano en metros, la línea sigue la recta 3x + 4y = 0 y la esquina de una casa está en (8; 9). ¿Está dentro de la faja?',
      opciones: [{ id: 'c', texto: 'Sí: está a 12 m de la línea', correcta: true },
        { id: 'sin-div', texto: 'No: está a 60 m', error: 'GE-AN3', siFuera: 'Bien reemplazar el punto: 24 + 36 da 60. Pero 60 todavía no es la distancia: falta dividir entre 5.' },
        { id: 'vert', texto: 'No: está a 15 m', error: 'GE-AN3', siFuera: 'Bien buscar la recta debajo de la casa: ahí y = −6, y hay 15 m en vertical. Pero el camino perpendicular es más corto.' }],
      porque: '3 · 8 + 4 · 9 da 60, y 60 entre 5 es 12. Como 12 m es menos que 12,5 m, la esquina está dentro.' },
    fuente: 'Código Nacional de Electricidad (Suministro 2011), regla 219.B y tabla 219, R. M. 214-2011-MEM/DM (gob.pe).',
    voz: 'Esto pasa de verdad: esa faja se mide en perpendicular.',
  };
  // Juego: la recta x − 2y + 4 = 0 y P(2; −2). El pie de la perpendicular es (0; 2), un cruce de la cuadrícula.
  const JP = [2, -2], qy = q => (q + 4) / 2, MJ = cuadricula([-5, 6], [-3, 5]);
  const jDist = v => { const Q = [v.q, qy(v.q)]; return Object.assign({}, MJ, { alt: `De P(2; −2) a Q${par(...Q)}, un punto de la recta`, puntos: [pt('Pp', JP, { rotulo: 'P', lado: -60 }), pt('Q', Q, { rotulo: 'Q', color: 'f', lado: 116, lejos: 8 }), mudo('u', [-4, 0]), mudo('v', [4, 4])],
    segmentos: [{ de: 'u', a: 'v', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'Q', color: 'f', grosor: 'variable' }], angulos: [{ en: 'Q', de: 'Pp', a: v.q === 4 ? 'u' : [6, 5], color: v.q ? undefined : 'f' }] }); };
  const angQ = q => { const g = U.angulo([q, qy(q)], JP, [q + 2, qy(q) + 1]); return Math.round(Math.min(g, 180 - g)); };
  const distIdea = {
    id: 'distancia-punto-recta',
    titulo: 'Distancia de punto a recta',
    pregunta: '¿Cuál es el camino más corto de un punto a una recta?',
    temas: ['Distancia de un punto a una recta'],
    pieza: GF,
    aprendizaje: 'La distancia de un punto a una recta va por la perpendicular: se reemplaza el punto en la ecuación y se divide entre √(A² + B²).',
    actividad: 'Mover el extremo de una manguera por una tubería y buscar la más corta.',
    lee: { tarjetas: [
      { titulo: 'La casa y la tubería', texto: 'Una casa quiere conectarse a la tubería de agua que pasa en línea recta por la calle. Se puede llegar a ella por muchos caminos rectos, y unos son más largos que otros. La distancia de la casa a la tubería es el largo del más corto.', pieza: LU, dibujo: { datos: { objeto: 'tuberia' }, estado: {} } },
      { titulo: 'La recta igualada a cero', texto: 'La ecuación de una recta se puede escribir con todo a un lado y un 0 al otro: es la forma general. A es el número que va con x, B el que va con y, y C el que va solo. Aquí A, B y C son números, no puntos.', ecuacion: EC('Ax + By + C = 0', '2x − y + 5 = 0') },
      { titulo: 'Un punto fuera de la recta', texto: 'Si se reemplaza un punto de la recta en Ax + By + C, sale 0. Si el punto está fuera, sale otro número, positivo a un lado y negativo al otro. En el juego, mueve el extremo Q de la manguera y mira su largo y su ángulo con la recta.' },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La manguera va de la casa P a la tubería. Arrastra su extremo Q por la recta y mira cuánto mide.',
      mision: { texto: 'Busca el lugar de Q donde la manguera mide menos.', logrado: v => v.q === 0, bien: 'Listo: ninguna otra manguera es más corta. Mira su ángulo con la recta.', pista: 'Mueve Q de a uno y compara cada largo con el anterior.' },
      voz: 'Mira el largo y el ángulo a la vez.',
      leyenda: [{ s: 'P', t: 'la casa' }, { s: RE('Q'), t: 'el extremo de la manguera' }, { s: DI('PQ'), t: 'el largo de la manguera' }],
      controles: [{ id: 'q', etiqueta: 'x de Q', min: -4, max: 5, paso: 1, inicio: 4, decimales: 0, color: 'c-o' }],
      arrastres: [{ id: 'punto-q', etiqueta: 'extremo Q', color: 'c-f', donde: v => enPantalla(MJ, [v.q, qy(v.q)]), mover: q => { const [x, y] = alPlano(MJ, q); return { q: -4 + 2 * ((x + 4) * 2 + y) / 5 }; } }],
      dibujo: v => ({ datos: jDist(v), estado: {} }),
      lectura: v => { const L = Math.hypot(v.q - JP[0], qy(v.q) - JP[1]); return [DI('PQ'), ` ${Number.isInteger(L) ? '=' : '≈'} ${f(L)}`, SEP, `ángulo con la recta: ${angQ(v.q)}°`]; },
      minimo: 4,
    },
    predice: {
      pregunta: '¿Cuál es la distancia del punto P(0; −2) a la recta 3x + 4y − 12 = 0?',
      datos: ['De P a la recta, en vertical, hay 5', 'En P, la expresión 3x + 4y − 12 vale −20'],
      voz: 'En vertical hay 5. ¿Habrá un camino más corto?',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'neg', texto: '−4', error: 'GE-AN3', siFuera: 'Bien ver que la expresión da un valor negativo. Pero ese signo solo dice de qué lado está P: una distancia no puede ser negativa.' },
        { id: 'sin-div', texto: '20', error: 'GE-AN3', siFuera: 'Bien reemplazar P en la ecuación. Pero en vertical hay solo 5, así que la distancia no puede ser 20: falta dividir.' },
        { id: 'vert', texto: '5', error: 'GE-AN3', siFuera: 'Bien medir un camino de P a la recta. Pero ese es el vertical, que llega inclinado: el perpendicular es más corto.' },
      ],
      dibujo: { datos: { alt: 'Esquema: el punto P, la recta y el camino vertical, que mide 5', vista: { x: [-2, 6], y: [-3, 4] }, puntos: [pt('Pp', [0, -2], { rotulo: 'P', lado: 200 }), mudo('T', [0, 3]), mudo('X', [4, 0])], segmentos: [{ de: 'T', a: 'X', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'T', grosor: 'fino', discontinua: true, texto: '5', lado: 1 }] }, estado: {} },
      revelar: { datos: pieFig(3, 4, -12, [0, -2], { d: '4', base: cuadricula([-2, 6], [-3, 4]), alt: 'De P a la recta, por la perpendicular, hay 4' }), estado: {} },
      coincide: 'Coincide: es menos que 5, porque el camino perpendicular es el más corto.',
      noCoincide: 'Revisemos: la distancia no puede ser negativa ni llegar a 5, el camino vertical. El valor −20, sin su signo, se divide entre √(9 + 16) = 5, y sale 4.',
    },
    mira: {
      haz: ['Baja en ángulo recto a la recta', 'Quítale el signo', 'Divide entre la raíz'],
      datos: Object.assign(cuadricula([-2, 6], [-3, 4]), { alt: 'Del punto P(0; −2) a la recta 3x + 4y − 12 = 0: 5 en vertical y 4 en perpendicular',
        puntos: [pt('Pp', [0, -2], { rotulo: 'P', lado: 200 }), mudo('T', [0, 3]), mudo('X', [4, 0]), mudo('H', U.pie([0, -2], [0, 3], [4, 0]))],
        segmentos: [{ de: 'T', a: 'X', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'T', color: 'i', grosor: 'variable', discontinua: true, texto: '5', lado: 1, desde: 1 }, { de: 'Pp', a: 'H', color: 'f', grosor: 'variable', texto: '4', lado: -1, desde: 2 }], angulos: [{ en: 'H', de: 'Pp', a: 'T', color: 'f', desde: 2 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Encima de P, la recta pasa por (0; 3). En vertical hay 5, pero ese camino llega inclinado a la recta.', ecuacion: EC('3 − (−2) = 5') },
        { estado: { corte: 2 }, texto: 'El camino más corto llega en ángulo recto. Para hallarlo se reemplaza P en la ecuación.', ecuacion: EC('3 · 0 + 4 · (−2) − 12 = −20') },
        { estado: { corte: 2 }, texto: 'El signo dice de qué lado está P. Como se pide una distancia, se toma el valor absoluto.', ecuacion: EC('|−20| = 20') },
        { estado: { corte: 2 }, texto: 'Falta dividir entre la raíz de la suma de los cuadrados de 3 y 4, los números que van con x y con y.', ecuacion: EC('d = {20¦√(3² + 4²)} = {20¦5} = 4') },
      ],
    },
    regla: {
      texto: 'La distancia de un punto a una recta es el largo del segmento perpendicular, el más corto de todos. Se reemplaza el punto en la ecuación igualada a 0, se toma el valor absoluto y se divide entre la raíz de la suma de los cuadrados de los números que van con x y con y.',
      ecuacion: EC('d = {|Ax + By + C|¦√(A² + B²)}', 'P(5; 2), 4x + 3y − 6 = 0', '4 · 5 + 3 · 2 − 6 = 20', 'd = {20¦√(16 + 9)} = 4'),
      condicion: 'la ecuación está igualada a 0. Si viene con la y despejada, primero se pasa todo a un lado; si no, el número que sale al reemplazar es otro.',
      voz: 'Iguala a 0, reemplaza y divide.',
      dibujo: FIG(pieFig(4, 3, -6, [5, 2], { d: '4', P: 'P(5; 2)', base: cuadricula([-2, 7], [-3, 5]), alt: 'De P(5; 2) a la recta 4x + 3y − 6 = 0, por la perpendicular, hay 4' })),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: GF, voz: '¿La ecuación ya está igualada a 0?', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: la circunferencia (la cabra atada) ----------
  // Cambia: centro y radio · Permanece: los ejes · Progresa: la ecuación con paréntesis · Se reserva: la ecuación sin paréntesis
  // (la predicción) · Debe verse: el signo de adentro es el contrario al de la coordenada del centro.
  function circFig(h, k, r, o = {}) {
    const g = o.g === undefined ? 0 : o.g, Q = U.polar([h, k], r, g), c = o.c || {};
    return Object.assign(o.base || marco([[h - r, k - r], [h + r, k + r]], 0.6), { alt: o.alt, puntos: [pt('C', [h, k], { rotulo: o.C === undefined ? 'C' : o.C, lado: o.lado || 250, desde: c.c }), mudo('Q', Q), ...(o.mas || [])],
      circulos: [{ centro: [h, k], r, grosor: 'variable' }], segmentos: [...(o.r === undefined ? [] : [{ de: 'C', a: 'Q', color: 'f', grosor: 'variable', texto: o.r, desde: c.r }]), ...(o.segs || [])] });
  }
  const esCirc = (h, k, r, o) => FIG(circFig(h, k, r, o));
  const CTX_CIR = ['Una cabra está atada a una estaca', 'Una antena de celular está', 'Un aspersor que gira está', 'El centro de una pista circular está', 'Un faro está'];
  function casoCircEc(r) {
    const h = r.noCero(-6, 6), k = r.noCero(-6, 6), rad = r.ent(2, 9), con = r.variante % 2 === 1, [p, q, d] = r.uno([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]), R = con ? d : rad, Q = [h + r.signo() * p, k + r.signo() * q]; if (Math.abs(h) === Math.abs(k)) return null;
    const lazo = ['y llega a 0 de ella', 'y su señal alcanza 0', 'y su agua llega a 0', 'y la pista tiene 0 de radio', 'y su luz alcanza 0'][r.variante].replace('0', `${f(rad)} m`);
    return { pregunta: con ? `Una circunferencia tiene su centro en ${par(h, k)} y pasa por ${par(...Q)}. ¿Cuál es su ecuación?` : `${CTX_CIR[r.variante]} en ${par(h, k)}, con las coordenadas en m, ${lazo}. ¿Qué ecuación tiene ese borde circular?`, datos: con ? [DD.circ, DD.dist] : [DD.circ],
      ops: opciones(circ(h, k, R * R),
        mal('signos', circ(-h, -k, R * R), 'GE-AN4', 'elevar el radio al cuadrado', 'dentro del paréntesis se resta la coordenada del centro, y se cambiaron los signos'),
        mal('r', circ(h, k, R), 'GE-AN4', 'ubicar el centro', 'a la derecha va el radio al cuadrado, y falta elevarlo'),
        mal('cruce', circ(k, h, R * R), 'GE-AN4', 'elevar el radio al cuadrado', 'la x y la y del centro se cambiaron de lugar'),
        mal('doble', circ(h, k, 2 * R), 'GE-AN4', 'ubicar el centro', 'elevar al cuadrado no es multiplicar por 2')),
      sol: con ? ['El radio es la distancia del centro al punto.', `r² = ${f(p)}² + ${f(q)}² = ${f(R * R)}`, circ(h, k, R * R)] : ['Se restan las coordenadas del centro, y a la derecha va el radio al cuadrado.', circ(h, k, R * R)],
      dib: esCirc(h, k, R, { r: `${f(R)}`, g: con ? lado([h, k], Q) : 30, alt: `Circunferencia de centro ${par(h, k)} y radio ${f(R)}` }),
      pasos: [P('pide', 'Piden la ecuación que cumplen todos los puntos de la circunferencia.'), con ? P('datos', 'Conozco el centro y un punto. El radio es la distancia entre los dos.', `r² = ${f(p)}² + ${f(q)}² = ${f(R * R)}`) : P('datos', `El centro es ${par(h, k)} y el radio, ${f(R)}.`),
        P('regla', 'Un punto está en la curva si su distancia al centro es el radio.', '(x − h)² + (y − k)² = r²'), P('cuentas', 'Reemplazo el centro. Restar un negativo es sumar.', circ(h, k, R * R)), P('sentido', `Compruebo con el centro: ahí los dos paréntesis valen 0. A la derecha queda ${f(R * R)}, el cuadrado de ${f(R)}.`)],
      resp: RE(circ(h, k, R * R)), _v: { tipo: 'ecuacion', h, k, R } };
  }
  const CR = (h, k, r) => `C${par(h, k)}, r = ${r}`;
  function casoGeneral(r) {
    const h = r.noCero(-6, 6), k = r.ent(-6, 6), R = r.ent(2, 8), q = h * h + k * k - R * R; if (!q || Math.abs(h) === Math.abs(k) || (h === 2 && k === -3)) return null;
    const e = general(-2 * h, -2 * k, q);
    return { pregunta: `¿Cuáles son el centro y el radio de la circunferencia ${e}?`, datos: [DD.circ, DD.completar],
      ops: opciones(CR(h, k, f(R)),
        mal('signos', CR(-h, -k, f(R)), 'GE-AN4', 'completar los cuadrados', 'el centro lleva el signo contrario al de cada paréntesis'),
        mal('r2', CR(h, k, f(R * R)), 'GE-AN4', 'hallar el centro', `${f(R * R)} es el radio al cuadrado, y falta la raíz`),
        mal('mitad', CR(2 * h, 2 * k, f(R)), 'GE-AN4', 'cambiar el signo de los números que van con x y con y', 'falta tomar su mitad'),
        mal('suelto', CR(h, k, Number.isInteger(Math.sqrt(Math.abs(q))) ? f(Math.sqrt(Math.abs(q))) : `√${f(Math.abs(q))}`), 'GE-AN4', 'hallar el centro', 'al número suelto le falta sumar los cuadrados que se completaron')),
      sol: ['Se completa un cuadrado con x y otro con y, y se suma lo mismo a la derecha.', `${circ(h, k, '').replace(/ = .*/, '')} = ${f(-q)} + ${f(h * h)}${k ? ` + ${f(k * k)}` : ''}`, circ(h, k, R * R)], dib: esCirc(h, k, R, { r: `${f(R)}`, g: 30, alt: `Circunferencia de centro ${par(h, k)} y radio ${f(R)}` }),
      pasos: [P('pide', 'Piden el centro y el radio, que en esta ecuación no se ven.'), P('regla', 'Para que aparezcan, completo cuadrados. La mitad del número que va con x, al cuadrado, se suma a los dos lados; con y, lo mismo.', `(${f(-h)})² = ${f(h * h)}`.replace(/^\((\d+)\)/, '$1'), ...(k ? [`(${f(-k)})² = ${f(k * k)}`.replace(/^\((\d+)\)/, '$1')] : [])),
        P('cuentas', `Paso el ${f(q)} al otro lado, con el signo cambiado, y le sumo esos cuadrados.`, `${f(-q)} + ${f(h * h)}${k ? ` + ${f(k * k)}` : ''} = ${f(R * R)}`, circ(h, k, R * R)),
        P('cuentas', `Leo el centro con el signo contrario y saco la raíz de ${f(R * R)}.`, `C${par(h, k)}`, `r = ${f(R)}`), P('sentido', `El radio es positivo, y ${par(h + R, k)}, a ${f(R)} del centro, cumple la ecuación.`)],
      resp: RE(CR(h, k, f(R))), _v: { tipo: 'general', D: -2 * h, E: -2 * k, q } };
  }
  function casoPuntoCirc(r) {
    const h = r.noCero(-5, 5), k = r.noCero(-5, 5), [p, q, d] = r.uno(PITAG), R = r.ent(2, d - 2), Q = [h + r.signo() * p, k + r.signo() * q], lejos = r.variante % 2 === 0, V = lejos ? d + R : d - R; if (d === 2 * R) return null;
    return { pregunta: `¿Cuál es la ${lejos ? 'mayor' : 'menor'} distancia entre el punto ${par(...Q)} y un punto de la circunferencia ${circ(h, k, R * R)}?`, datos: [DD.circ, DD.dist, NO_ESC],
      ops: opciones(f(V),
        mal('centro', f(d), 'GE-AN4', 'hallar la distancia al centro', `el centro no está en la curva: falta ${lejos ? 'sumar' : 'restar'} el radio`),
        mal('otra', f(lejos ? d - R : d + R), 'GE-AN4', 'usar la distancia al centro y el radio', `esa es la distancia al punto más ${lejos ? 'cercano' : 'lejano'}`),
        mal('r2', f(lejos ? d + R * R : Math.abs(d - R * R)), 'GE-AN4', `hallar la distancia al centro, ${f(d)}`, `${f(R * R)} es el radio al cuadrado, y se usó como radio`),
        mal('suma', f(lejos ? p + q + R : p + q - R), 'GE-AN1', 'usar el radio', `se sumaron los avances ${f(p)} y ${f(q)} en lugar de usar Pitágoras`)),
      sol: ['El punto pedido está en la recta que une el punto con el centro.', `√(${f(p)}² + ${f(q)}²) = ${f(d)}`, `${f(d)} ${lejos ? '+' : '−'} ${f(R)} = ${f(V)}`],
      dib: FIG({ alt: `Esquema: el punto, el centro y el diámetro que está en la misma recta; la distancia ${lejos ? 'mayor llega al otro lado' : 'menor llega al borde más cercano'}`, vista: { x: [0, 12], y: [-3, 3] }, puntos: [pt('Pp', [0, 0], { rotulo: 'P', lado: 90 }), pt('C', [8, 0], { rotulo: 'C', lado: 90 }), pt('N', [lejos ? 11 : 5, 0], { color: 'f' })], circulos: [{ centro: [8, 0], r: 3, grosor: 'variable' }], segmentos: [{ de: 'Pp', a: 'N', color: 'f', grosor: 'variable' }] }),
      pasos: [P('pide', `Piden la distancia al punto más ${lejos ? 'lejano' : 'cercano'} de la curva.`), P('datos', 'De la ecuación leo el centro y el radio.', `C${par(h, k)}`, `r = √(${f(R * R)}) = ${f(R)}`),
        P('cuentas', 'Hallo la distancia del punto al centro, con los dos avances.', `√(${f(p)}² + ${f(q)}²) = ${f(d)}`), P('regla', `Como ${f(d)} es mayor que ${f(R)}, el punto está fuera. En la recta que pasa por el centro, el borde ${lejos ? 'más lejano está un radio después' : 'más cercano está un radio antes'}.`, `${f(d)} ${lejos ? '+' : '−'} ${f(R)} = ${f(V)}`),
        P('sentido', `Todos los demás puntos de la curva están a más de ${f(d - R)} y a menos de ${f(d + R)}.`)],
      resp: RE(f(V)), _v: { tipo: 'punto', h, k, R, Q, lejos } };
  }
  function casoNumero(r) {
    const h = r.noCero(-5, 5), k = r.noCero(-5, 5), R = r.ent(1, 7), s = h * h + k * k, n = s - R * R, un = r.variante % 5 === 4; if (Math.abs(h) === Math.abs(k) || !n) return null;
    const V = un ? s : n, e = general(-2 * h, -2 * k, 0).replace(' = 0', ' + n = 0');
    return { pregunta: un ? `La ecuación ${e} la cumple un solo punto. ¿Cuánto vale n?` : `La circunferencia ${e} tiene radio ${f(R)}. ¿Cuánto vale n?`, datos: [DD.circ, DD.completar],
      ops: opciones(f(V),
        mal('signo', f(-V), 'GE-AN4', 'completar los cuadrados', 'n pasa al otro lado con el signo cambiado, y eso se perdió'),
        mal('suma', un ? f(4 * s) : f(s + R * R), 'GE-AN4', `sumar los cuadrados`, un ? 'antes de elevar al cuadrado se toma la mitad' : 'el radio al cuadrado se resta, y se sumó'),
        un ? mal('uno', f(2 * Math.abs(h) + 2 * Math.abs(k)), 'GE-AN4', 'usar los números que van con x y con y', 'se suman los cuadrados de sus mitades, no los números') : mal('sinr2', f(s - R), 'GE-AN4', `sumar los cuadrados: ${f(s)}`, 'se restó el radio sin elevarlo al cuadrado'),
        mal('r', un ? f(s - 1) : f(4 * s - R * R), 'GE-AN4', un ? `llegar a ${f(s)}` : 'restar el radio al cuadrado', un ? 'con ese valor queda un círculo de radio 1, no un punto' : 'antes de elevar al cuadrado se toma la mitad'),
        un ? null : mal('todo', f(-R * R), 'GE-AN4', 'usar el radio al cuadrado', 'faltan los cuadrados que se completan')),
      sol: ['Al completar cuadrados, a la derecha queda el radio al cuadrado.', `r² = ${f(h * h)} + ${f(k * k)} − n`, `${f(un ? 0 : R * R)} = ${f(s)} − n`, `n = ${f(V)}`],
      pasos: [P('pide', un ? 'Piden el número que deja a la circunferencia sin tamaño: radio 0.' : `Piden el número suelto que hace que el radio sea ${f(R)}.`), P('datos', `Completo los cuadrados con las mitades de los números que van con x y con y: ${f(-h)} y ${f(-k)}.`, `${circ(h, k, '').replace(/ = .*/, '')} = ${f(s)} − n`),
        P('regla', `Lo que queda a la derecha es r², y r vale ${f(un ? 0 : R)}.`, `${f(un ? 0 : R * R)} = ${f(s)} − n`), P('cuentas', 'Despejo n.', `n = ${f(s)} − ${f(un ? 0 : R * R)} = ${f(V)}`), P('sentido', un ? `Con un n menor hay una circunferencia; con uno mayor, ningún punto la cumple.` : `Con ese n, a la derecha queda ${f(R * R)}, cuya raíz es ${f(R)}.`)],
      resp: RE(f(V)), _v: { tipo: 'numero', D: -2 * h, E: -2 * k, R: un ? 0 : R } };
  }
  const TIPOS4 = [casoCircEc, casoGeneral, casoPuntoCirc, casoNumero];
  const EJEMPLOS_4 = [
    ej(1, 'Leer el centro y el radio', '¿Cuáles son el centro y el radio de (x − 3)² + (y + 1)² = 49?', [DD.circ], [['Para que y − k sea y + 1, k tiene que valer −1.', 'C(3; −1)', 'r = √(49) = 7']], RE('C(3; −1), r = 7')),
    ej(1, 'Centro en el origen', '¿Cuánto mide el radio de la circunferencia x² + y² = 36?', [DD.circ], [['El centro es (0; 0), y 36 es el radio al cuadrado.', 'r = √(36) = 6']], RE('6')),
    ej(1, 'Escribir la ecuación', 'Una circunferencia tiene centro en (−2; 4) y radio 3. ¿Cuál es su ecuación?', [DD.circ], [['Restar −2 es sumar 2.', '(x + 2)² + (y − 4)² = 9']], RE('(x + 2)² + (y − 4)² = 9')),
    ej(1, '¿Está en la curva?', '¿El punto (5; 1) está en la circunferencia (x − 2)² + (y + 3)² = 25?', ['Un punto está en una curva si cumple su ecuación'], [['Se reemplazan sus coordenadas.', '(5 − 2)² + (1 + 3)² = 9 + 16 = 25'], ['Sale 25, igual que a la derecha.']], RE('Sí')),
    ej(1, 'El número que completa', '¿Qué número hay que sumar a x² + 10x para que sea el cuadrado de una suma?', ['(x + 3)² = x² + 6x + 9'], [['Se toma la mitad de 10 y se eleva al cuadrado.', '5² = 25', 'x² + 10x + 25 = (x + 5)²']], RE('25')),
    ej(2, 'Completar los dos cuadrados', '¿Cuánto mide el radio de x² + y² − 6x + 2y − 15 = 0?', [DD.circ, DD.completar], [['Las mitades son −3 y 1; sus cuadrados, 9 y 1.', '(x − 3)² + (y + 1)² = 15 + 9 + 1'], ['A la derecha queda r².', 'r = √(25) = 5']], RE('5')),
    ej(2, 'Con el centro y un punto', 'Una circunferencia tiene centro en (1; −2) y pasa por (7; 6). ¿Cuál es su ecuación?', [DD.circ, DD.dist], [['El radio es la distancia del centro al punto.', 'r² = 6² + 8² = 100'], ['Se escribe con el centro.', '(x − 1)² + (y + 2)² = 100']], RE('(x − 1)² + (y + 2)² = 100')),
    ej(2, 'Con los extremos de un diámetro', 'Los extremos de un diámetro son (−3; 2) y (5; 8). ¿Cuáles son el centro y el radio?', [DD.medio, DD.dist], [['El centro es el punto medio.', '{−3 + 5¦2} = 1', '{2 + 8¦2} = 5'], ['El diámetro tiene avances de 8 y 6.', '√(8² + 6²) = 10', 'r = 5']], RE('C(1; 5), r = 5')),
    ej(2, 'Cuando solo hay y', '¿Cuáles son el centro y el radio de x² + y² − 8y = 0?', [DD.circ, DD.completar], [['Con x no hay nada que completar. Con y, la mitad de −8 es −4.', 'x² + (y − 4)² = 16'], ['Se leen el centro y la raíz.']], RE('C(0; 4), r = 4')),
    ej(2, 'Toca el eje x', 'Una circunferencia con centro en (3; −5) es tangente al eje x. ¿Cuál es su ecuación?', [DD.circ, DD.tang, NO_ESC], [['Del centro al eje x hay 5: ese es el radio.', '(x − 3)² + (y + 5)² = 25']], RE('(x − 3)² + (y + 5)² = 25'),
      { figura: FIG({ alt: 'Esquema: una circunferencia debajo del eje x, que la toca en un solo punto', vista: { x: [-3, 9], y: [-7, 1.5] }, ejes: true, puntos: [pt('C', [4, -3], { rotulo: 'C', lado: 250 })], circulos: [{ centro: [4, -3], r: 3, grosor: 'variable' }] }) }),
    ej(3, 'El punto más cercano', '¿Cuál es la menor distancia entre el punto (9; 11) y la circunferencia (x − 1)² + (y + 4)² = 49?', [DD.circ, DD.dist], [['El centro es (1; −4). Los avances hasta él son 8 y 15.', '√(8² + 15²) = 17'], ['El borde más cercano está un radio antes.', '17 − 7 = 10'],
      ['El 17 llega hasta el centro, y el 24 llega al otro lado: 17 + 7.'], ['El 32 usa 49 como radio. El 16 suma los avances: 8 + 15 − 7.']], RE('10'), { alt: ['17', '24', '10', '32', '16'] }),
    ej(3, 'El número suelto', 'La circunferencia x² + y² + 4x − 10y + n = 0 tiene radio 6. ¿Cuánto vale n?', [DD.circ, DD.completar], [['Las mitades son 2 y −5; sus cuadrados, 4 y 25.', '(x + 2)² + (y − 5)² = 29 − n'], ['Eso es el radio al cuadrado.', '29 − n = 36', 'n = −7'],
      ['El 7 pierde el signo. El 65 suma 29 + 36 en vez de restar.'], ['El 23 resta el radio sin elevarlo: 29 − 6. El −36 olvida los cuadrados que se completan.']], RE('−7'), { alt: ['−7', '7', '65', '23', '−36'] }),
    ej(3, 'Una cuerda', 'La recta 3x + 4y − 25 = 0 corta a la circunferencia x² + y² = 169 en dos puntos. ¿Cuánto mide la cuerda que une esos puntos?', [DD.dpr, 'La perpendicular desde el centro parte la cuerda en dos mitades iguales', NO_ESC], [['Del centro, (0; 0), a la recta:', 'd = {25¦5} = 5'], ['El radio es la hipotenusa y media cuerda, un cateto.', '√(13² − 5²) = 12', '2 · 12 = 24'],
      ['El 12 es media cuerda. El 26 es el diámetro, y el 5, la distancia a la recta. El 18 suma 13 + 5.']], RE('24'), { alt: ['12', '26', '5', '24', '18'],
      figura: FIG({ alt: 'Esquema: una circunferencia y una cuerda; del centro a la cuerda hay un segmento perpendicular', vista: { x: [-5, 5], y: [-5, 5] }, puntos: [pt('C', [0, 0], { lado: 250 }), mudo('u', U.polar([0, 0], 5, 5)), mudo('v', U.polar([0, 0], 5, 101)), mudo('H', U.medio(U.polar([0, 0], 5, 5), U.polar([0, 0], 5, 101)))], circulos: [{ centro: [0, 0], r: 5, grosor: 'variable' }], segmentos: [{ de: 'u', a: 'v', color: 'f', grosor: 'variable' }, { de: 'C', a: 'H', grosor: 'fino', discontinua: true }], angulos: [{ en: 'H', de: 'C', a: 'u' }] }) }),
    ej(3, 'Una circunferencia sin tamaño', 'La ecuación x² + y² − 2x + 6y + n = 0 la cumple un solo punto. ¿Cuánto vale n?', [DD.circ, DD.completar], [['Se completan los cuadrados.', '(x − 1)² + (y + 3)² = 10 − n'], ['Con un solo punto, el radio es 0.', '10 − n = 0', 'n = 10'],
      ['El −10 pierde el signo. El 40 no toma las mitades: 4 + 36. El 8 suma 2 y 6 sin elevarlos.'], ['Con n = 0 hay una circunferencia de radio √10.']], RE('10'), { alt: ['−10', '40', '8', '0', '10'] }),
    ej(3, 'Que toque a la recta', 'Una circunferencia con centro en (2; 3) es tangente a la recta 3x − 4y − 9 = 0. ¿Cuál es su ecuación?', [DD.tang, DD.dpr, DD.circ], [['El radio es la distancia del centro a la recta.', '3 · 2 − 4 · 3 − 9 = −15', 'r = {15¦5} = 3', '(x − 2)² + (y − 3)² = 9'],
      ['La que termina en 3 no eleva el radio al cuadrado, y la que termina en 15 no divide entre 5.', '(x − 2)² + (y − 3)² = 3', '(x − 2)² + (y − 3)² = 15'], ['Otra tiene los signos cambiados, y la última, el centro al revés.', '(x + 2)² + (y + 3)² = 9', '(x − 3)² + (y − 2)² = 9']], RE('(x − 2)² + (y − 3)² = 9'), { alt: ['(x − 2)² + (y − 3)² = 3', '(x − 2)² + (y − 3)² = 9', '(x + 2)² + (y + 3)² = 9', '(x − 2)² + (y − 3)² = 15', '(x − 3)² + (y − 2)² = 9'] }),
  ];
  // «En el mundo» 4. IFAB, Reglas de Juego, regla 1 (theifab.com, abierta el 23 dic 2026): «An arc of a circle with a radius of
  // 9.15 m (10 yds) from the centre of each penalty mark is drawn outside the penalty area»; punto penal a 11 m y área de 16,5 m.
  const MUNDO_4 = {
    hecho: 'La media luna del área es parte de una circunferencia',
    parrafos: ['En una cancha de fútbol, sobre la línea del área grande sobresale un arco que todos llaman la media luna. Es un pedazo de la circunferencia de 9,15 m de radio que tiene su centro en el punto penal. El resto no se pinta, porque cae dentro del área.',
      'Del punto penal a la línea del área hay 5,5 m, menos que el radio, y por eso la curva se asoma. Todos los puntos del arco están a la misma distancia del punto penal.'],
    pregunta: { texto: 'El origen es el punto penal y las medidas van en metros. Un jugador está en (6; 8). ¿Dónde queda respecto de esa circunferencia?',
      opciones: [{ id: 'c', texto: 'Fuera: está a 10 m', correcta: true },
        { id: 'dentro', texto: 'Dentro: 6 y 8 son menores que 9,15', error: 'GE-AN4', siFuera: 'Bien comparar con 9,15. Pero cada coordenada es solo un avance: la distancia al centro junta los dos con Pitágoras.' },
        { id: 'suma', texto: 'Fuera: está a 14 m', error: 'GE-AN1', siFuera: 'Bien ver que queda fuera. Pero 14 suma los avances, como si caminara en escalera; en línea recta hay menos.' }],
      porque: '6² + 8² es 100, y su raíz es 10. Como 10 m es más que 9,15 m, el jugador está fuera.' },
    fuente: 'IFAB, Reglas de Juego, regla 1, «El terreno de juego» (theifab.com).',
    voz: 'Esto pasa de verdad: cada domingo se pinta una circunferencia incompleta.',
  };
  const jCirc = v => manija(circFig(v.h, v.k, v.r, { base: cuadricula([-7, 7], [-5, 5]), r: 'r', g: 20, alt: `Circunferencia de centro ${par(v.h, v.k)} y radio ${f(v.r)}` }), 'C');
  const circIdea = {
    id: 'circunferencia',
    titulo: 'Ecuación de la circunferencia',
    pregunta: '¿Qué ecuación cumplen todos los puntos que están a la misma distancia de otro?',
    temas: ['Ecuación de la circunferencia'],
    pieza: GF,
    aprendizaje: 'La ecuación de la circunferencia es Pitágoras: los avances desde el centro, al cuadrado, suman r²; si no se ven, se completan cuadrados.',
    actividad: 'Mover el centro y cambiar el radio de una circunferencia, y leer su ecuación.',
    lee: { tarjetas: [
      { titulo: 'Una cabra atada a una estaca', texto: 'Una cabra está atada a una estaca con una soga. Si camina con la soga estirada, recorre una circunferencia: todos los lugares que están a la misma distancia de la estaca. La estaca es el centro, C, y el largo de la soga es el radio, r.', pieza: LU, dibujo: { datos: { objeto: 'cabra' }, estado: {} } },
      { titulo: 'De la distancia a la ecuación', texto: 'Si el centro es (h; k), de él a un punto (x; y) hay dos avances: x − h a lo ancho e y − k a lo alto. El punto está en la circunferencia cuando esa distancia es r. Con Pitágoras, y con todo al cuadrado, sale la ecuación.', ecuacion: EC('(x − h)² + (y − k)² = r²') },
      { titulo: 'La ecuación desarrollada', texto: 'Si se abren los paréntesis y se pasa todo a un lado, la misma circunferencia queda en su forma general. El centro y el radio ya no se ven, pero siguen ahí. Las dos ecuaciones de abajo son la misma curva.', ecuacion: EC('(x − 1)² + y² = 4', 'x² + y² − 2x − 3 = 0') },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Arrastra el centro C y la punta del radio. Mira los signos de la ecuación cuando C cruza cada eje.',
      mision: { texto: 'Arma la circunferencia de ecuación (x + 2)² + (y − 1)² = 9.', logrado: v => v.h === -2 && v.k === 1 && v.r === 3, bien: 'Listo. Compara los signos de C con los de la ecuación.', pista: 'Lleva C a la izquierda del eje y hasta que aparezca x + 2.' },
      voz: 'Mueve el centro a los dos lados de cada eje.',
      leyenda: [{ s: 'C', t: 'el centro' }, { s: DI('r'), t: 'el radio' }, { s: AN('x'), t: 'dónde está un punto a lo ancho' }, { s: AL('y'), t: 'dónde está a lo alto' }],
      controles: [{ id: 'h', etiqueta: 'x del centro', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-o' }, { id: 'k', etiqueta: 'y del centro', min: -2, max: 2, paso: 1, inicio: -1, decimales: 0, color: 'c-i' }, { id: 'r', etiqueta: 'radio', min: 1, max: 3, paso: 1, inicio: 2, decimales: 0, color: 'c-f' }],
      arrastres: [{ id: 'centro', etiqueta: 'centro C', color: 'c-o', donde: v => enPantalla(jCirc(v), [v.h, v.k]), mover: (q, v) => { const [x, y] = alPlano(jCirc(v), q); return { h: x, k: y }; } },
        { id: 'radio', etiqueta: 'punta del radio', color: 'c-f', donde: v => enPantalla(jCirc(v), U.polar([v.h, v.k], v.r, 20)), mover: (q, v) => ({ r: U.dist([v.h, v.k], alPlano(jCirc(v), q)) }) }],
      dibujo: v => ({ datos: jCirc(v), estado: {} }),
      lectura: v => EC(circ(v.h, v.k, v.r * v.r)),
      minimo: 4,
    },
    predice: {
      pregunta: '¿Cuál es el centro y el radio de la circunferencia x² + y² − 4x + 6y − 3 = 0?',
      datos: ['x² − 4x + 4 = (x − 2)²', 'y² + 6y + 9 = (y + 3)²', DD.circ],
      voz: 'Completa los dos cuadrados sin perder la igualdad.',
      opciones: [
        { id: 'c', texto: 'C(2; −3), r = 4', correcta: true },
        { id: 'signos', texto: 'C(−2; 3), r = 4', error: 'GE-AN4', siFuera: 'Bien hallar el radio. Pero en (x − h)² el centro se resta: x − 2 da h = 2, e y + 3 da k = −3.' },
        { id: 'r3', texto: 'C(2; −3), r = √3', error: 'GE-AN4', siFuera: 'Bien hallar el centro. Pero al completar los cuadrados se sumaron 4 y 9, y hay que sumarlos también al 3 de la derecha.' },
        { id: 'r2', texto: 'C(2; −3), r = 16', error: 'GE-AN4', siFuera: 'Bien completar los cuadrados: a la derecha queda 16. Pero 16 es el radio al cuadrado, y falta sacar la raíz.' },
      ],
      dibujo: { datos: { alt: 'El plano con sus ejes, sin la circunferencia', vista: { x: [-5, 9], y: [-8, 2] }, cuadricula: true, ejes: true, puntos: [] }, estado: {} },
      revelar: { datos: circFig(2, -3, 4, { base: cuadricula([-5, 9], [-8, 2]), C: 'C(2; −3)', r: '4', g: 20, alt: 'Circunferencia de centro (2; −3) y radio 4' }), estado: {} },
      coincide: 'Coincide: centro con el signo contrario y radio, la raíz de 16.',
      noCoincide: 'Revisemos: al sumar 4 y 9 a los dos lados, a la derecha queda 3 + 4 + 9 = 16. La ecuación es (x − 2)² + (y + 3)² = 16: el centro es (2; −3) y el radio, 4.',
    },
    mira: {
      haz: ['Completa cada cuadrado', 'Lee el centro', 'Saca la raíz del 16'],
      datos: circFig(2, -3, 4, { base: cuadricula([-5, 9], [-8, 2]), C: 'C(2; −3)', r: '4', g: 20, c: { c: 3, r: 4 }, alt: 'Circunferencia de centro (2; −3) y radio 4' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'La ecuación describe la curva, pero no muestra su centro. Primero se pasa el −3 al otro lado.', ecuacion: EC('x² − 4x + y² + 6y = 3') },
        { estado: { corte: 2 }, texto: 'A cada par le falta un número para ser un cuadrado. Es la mitad del que va con x, o con y, al cuadrado.', ecuacion: EC('(−2)² = 4', '3² = 9') },
        { estado: { corte: 3 }, texto: 'Esos números se suman a los dos lados. Ya se ve el centro, con el signo contrario.', ecuacion: EC('(x − 2)² + (y + 3)² = 3 + 4 + 9') },
        { estado: { corte: 4 }, texto: 'A la derecha queda 16, que es el radio al cuadrado. Su raíz es el radio.', ecuacion: EC('r = √(16) = 4') },
      ],
    },
    regla: {
      texto: 'En la ecuación con paréntesis, el centro se lee con el signo contrario, y a la derecha está el radio al cuadrado. Si viene desarrollada, se completan cuadrados: la mitad del número que va con x, al cuadrado, se suma a los dos lados, y se hace lo mismo con y.',
      ecuacion: EC('(x − h)² + (y − k)² = r²', 'x² + y² − 2x + 8y − 8 = 0', '(x − 1)² + (y + 4)² = 25', 'C(1; −4), r = 5'),
      condicion: 'a la derecha queda un número positivo. Si queda 0, un solo punto cumple la ecuación; si queda un negativo, ninguno la cumple.',
      voz: 'Lo que sumas a la izquierda, súmalo a la derecha.',
      dibujo: esCirc(1, -4, 5, { base: cuadricula([-6, 8], [-10, 2]), C: 'C(1; −4)', lado: 335, r: '5', g: 60, alt: 'Circunferencia de centro (1; −4) y radio 5' }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: GF, voz: '¿Se ven el centro y el radio, o hay que completar?', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: la parábola (el plato de antena) ----------
  // Cambia: p y el punto P · Permanece: el vértice en el origen · Progresa: PF y PD siempre iguales · Se reserva: x² = 8y (la
  // predicción; el juego llega a p = 1,5) · Debe verse: PF = PD, y el número que va con y es 4p.
  const paraY = (p, X) => X * X / (4 * p);
  function curvaPar(p, x0, x1, h = 0, k = 0, giro = false) { return Array.from({ length: 61 }, (_, i) => { const u = x0 + (x1 - x0) * i / 60, w = paraY(p, u); return giro ? [h + w, k + u] : [h + u, k + w]; }); }
  // Parábola vertical u horizontal (giro) con vértice en (h; k); p con signo. o.ancho: cuánto se abre a cada lado.
  function parFig(p, o = {}) {
    const h = o.h || 0, k = o.k || 0, A = o.ancho || Math.max(4, 3 * Math.abs(p)), g = !!o.giro, F = g ? [h + p, k] : [h, k + p], c = o.c || {}, D0 = g ? [h - p, k - A] : [h - A, k - p], D1 = g ? [h - p, k + A] : [h + A, k - p], cs = curvaPar(p, -A, A, h, k, g);
    return Object.assign(o.base || marco([...cs.filter((_, i) => i % 60 === 0), D0, D1, F], 0.8), { alt: o.alt, puntos: [pt('F', F, { rotulo: o.F === undefined ? 'F' : o.F, color: 'o', lado: o.ladoF || (g ? 90 : 20), desde: c.f }), pt('V', [h, k], { rotulo: o.V || '', lado: g ? 135 : 250 }), mudo('D0', D0), mudo('D1', D1), ...(o.mas || [])],
      curvas: [{ puntos: cs, grosor: 'variable' }], segmentos: [{ de: 'D0', a: 'D1', recta: true, color: 'i', grosor: 'variable', discontinua: true, desde: c.d }, ...(o.segs || [])], angulos: o.angulos || [], rotulos: o.rotulos || [] });
  }
  const VP = (v, p) => `${Math.abs(4 * p) === 1 ? '' : f(4 * Math.abs(p))}${v}`;
  const ecPar = (giro, p) => (giro ? `y² = ${p < 0 ? '−' : ''}${VP('x', p)}` : `x² = ${p < 0 ? '−' : ''}${VP('y', p)}`);
  function casoFoco(r) {
    const giro = r() < 0.5, q = r.uno([1, 1.5, 2.5, 3, 4, 5, 6]), p = r.signo() * q, dir = r.variante % 2 === 1; if (!giro && p === 2) return null;
    const F = v => (giro ? par(v, 0) : par(0, v)), X = v => (giro ? par(0, v) : par(v, 0)), L = v => `${giro ? 'x' : 'y'} = ${f(v)}`, hacia = giro ? (p > 0 ? 'a la derecha' : 'a la izquierda') : (p > 0 ? 'hacia arriba' : 'hacia abajo');
    const bien = dir ? L(-p) : F(p);
    return { pregunta: dir ? `¿Cuál es la directriz de la parábola ${ecPar(giro, p)}?` : `¿Dónde está el foco de la parábola ${ecPar(giro, p)}?`, datos: [DD.parV, DD.signoP],
      ops: dir ? opciones(bien,
        mal('foco', L(p), 'GE-AN5', `hallar p = ${f(q)}`, 'esa recta pasa por el foco, y la directriz está al otro lado del vértice'),
        mal('cuatro', L(-4 * p), 'GE-AN5', 'ponerla del lado contrario al foco', `${f(4 * q)} es 4p, y falta dividir entre 4`),
        mal('eje', `${giro ? 'y' : 'x'} = ${f(-p)}`, 'GE-AN5', `hallar p = ${f(q)}`, `la parábola abre ${hacia}, y su directriz es ${giro ? 'vertical' : 'horizontal'}`),
        mal('doble', L(-2 * p), 'GE-AN5', 'ponerla del lado contrario al foco', 'se dividió entre 2, y va entre 4'))
        : opciones(bien,
          mal('cuatro', F(4 * p), 'GE-AN5', 'ubicar el eje de la curva', `${f(4 * q)} es 4p, y falta dividir entre 4`),
          mal('eje', X(p), 'GE-AN5', `hallar p = ${f(q)}`, `la letra al cuadrado es ${giro ? 'y' : 'x'}, así que la curva abre ${hacia}`),
          mal('lado', F(-p), 'GE-AN5', `hallar p = ${f(q)}`, `la curva abre ${hacia}, y el foco está de ese lado`),
          mal('doble', F(2 * p), 'GE-AN5', 'ubicar el eje de la curva', 'se dividió entre 2, y va entre 4')),
      sol: [`Abre ${hacia}. El número de la ecuación, sin su signo, es 4p.`, `4p = ${f(4 * q)}`, `p = ${f(q)}`], dib: FIG(parFig(p, { giro, alt: `La parábola abre ${hacia}, con el foco a ${f(q)} del vértice` })),
      pasos: [P('pide', dir ? 'Piden una recta: la directriz.' : 'Piden un punto: el foco.'), P('datos', `La letra al cuadrado es ${giro ? 'y' : 'x'}, así que el eje de la curva es el eje ${giro ? 'x' : 'y'}. El signo dice hacia dónde: abre ${hacia}.`),
        P('regla', 'El número que va con la otra letra, sin su signo, es 4p.', `4p = ${f(4 * q)}`, `p = ${f(q)}`), P('cuentas', dir ? `La directriz está a ${f(q)} del vértice, del lado contrario al que abre la curva.` : `El foco está a ${f(q)} del vértice, del lado al que abre la curva.`, bien),
        P('sentido', dir ? `El foco está al otro lado, en ${F(p)}: el vértice queda a la mitad.` : `La directriz es ${L(-p)}, al otro lado: el vértice queda a la mitad.`)],
      resp: RE(bien), _v: { tipo: 'foco', giro, p, dir } };
  }
  function casoTrasladada(r) {
    const giro = r() < 0.4, h = r.noCero(-5, 5), k = r.noCero(-5, 5), p = r.signo() * r.ent(1, 4); if (Math.abs(h) === Math.abs(k)) return null;
    const e = giro ? `${cuad('y', k)} = ${p < 0 ? '−' : ''}${f(4 * Math.abs(p))}(${de('x', h)})` : `${cuad('x', h)} = ${p < 0 ? '−' : ''}${f(4 * Math.abs(p))}(${de('y', k)})`, bien = giro ? par(h + p, k) : par(h, k + p);
    const hacia = giro ? (p > 0 ? 'a la derecha' : 'a la izquierda') : (p > 0 ? 'hacia arriba' : 'hacia abajo');
    return { pregunta: `¿Dónde está el foco de la parábola ${e}?`, datos: [DD.parV, DD.signoP, DD.parVT],
      ops: opciones(bien,
        mal('vertice', par(h, k), 'GE-AN5', 'leer el vértice', `el foco está a ${f(Math.abs(p))} de él`),
        mal('cuatro', giro ? par(h + 4 * p, k) : par(h, k + 4 * p), 'GE-AN5', 'partir del vértice en la dirección correcta', `${f(4 * Math.abs(p))} es 4p, y falta dividir entre 4`),
        mal('eje', giro ? par(h, k + p) : par(h + p, k), 'GE-AN5', 'hallar el vértice y p', `la curva abre ${hacia}, y se avanzó en la otra dirección`),
        mal('signos', giro ? par(-h + p, -k) : par(-h, -k + p), 'GE-AN5', `hallar p = ${f(Math.abs(p))}`, 'el vértice se lee con el signo contrario al de cada paréntesis'),
        mal('origen', giro ? par(p, 0) : par(0, p), 'GE-AN5', `hallar p = ${f(Math.abs(p))}`, 'el vértice no está en el origen')),
      sol: [`El vértice es ${par(h, k)}, y 4p = ${f(4 * Math.abs(p))}. La curva abre ${hacia}.`, `p = ${f(Math.abs(p))}`, giro ? `${f(h)} ${p < 0 ? '−' : '+'} ${f(Math.abs(p))} = ${f(h + p)}` : `${f(k)} ${p < 0 ? '−' : '+'} ${f(Math.abs(p))} = ${f(k + p)}`], dib: FIG(parFig(p, { h, k, giro, alt: `Parábola de vértice ${par(h, k)} que abre ${hacia}` })),
      pasos: [P('pide', 'Piden el foco de una parábola que no tiene su vértice en el origen.'), P('datos', 'Leo el vértice con el signo contrario al de cada paréntesis.', `V${par(h, k)}`), P('regla', `La letra al cuadrado es ${giro ? 'y' : 'x'} y el signo es ${p > 0 ? 'positivo' : 'negativo'}: abre ${hacia}. El número es 4p.`, `4p = ${f(4 * Math.abs(p))}`, `p = ${f(Math.abs(p))}`),
        P('cuentas', `Desde el vértice avanzo ${f(Math.abs(p))} ${hacia}. Cambia solo la ${giro ? 'x' : 'y'}.`, giro ? `${f(h)} ${p < 0 ? '−' : '+'} ${f(Math.abs(p))} = ${f(h + p)}` : `${f(k)} ${p < 0 ? '−' : '+'} ${f(Math.abs(p))} = ${f(k + p)}`), P('sentido', `El foco queda del lado al que abre la curva, a ${f(Math.abs(p))} del vértice.`)],
      resp: RE(bien), _v: { tipo: 'trasladada', giro, h, k, p } };
  }
  const CTX_PLATO = ['Un plato de antena', 'Una cocina solar con forma de plato', 'El reflector de un faro', 'Un micrófono de plato', 'Un horno solar con forma de plato'];
  function casoPlato(r) {
    const arco = r.variante >= 3;
    if (arco) {
      const w = r.uno([4, 5, 10, 8]), j = r.uno([1, 2, 3, 4]), X = w * r.uno([0.25, 0.5, 0.75, 0.2, 0.4, 0.6, 0.8]), H = j * (w === 5 || w === 10 ? 5 : 8), Y = H - H * X * X / (w * w); if (!Number.isInteger(X) || H > 2 * w || Math.abs(Y * 100 - Math.round(Y * 100)) > 1e-9) return null;   // un arco más alto que ancho no se cree
      const u = v => `${f(v)} m`, obj = r.variante === 3 ? 'Un arco de puente' : 'La entrada de un túnel';
      return { pregunta: `${obj} tiene forma de parábola: mide ${f(2 * w)} m de ancho en el piso y ${f(H)} m de alto en el centro. ¿Qué altura tiene a ${f(X)} m del centro?`, datos: ['Con el origen en el piso, bajo el centro, y H la altura del centro: y = H − cx²'],
        ops: opciones(u(Y),
          mal('lineal', u(H * (1 - X / w)), 'GE-AN5', 'ver que baja desde el centro', 'se bajó siempre lo mismo por metro, como en una recta'),
          mal('baja', u(H - Y), 'GE-AN5', 'hallar un cambio de altura', `eso es lo que baja desde los ${f(H)} m, no la altura que queda`),
          mal('ancho', u(+(H - H * X * X / (4 * w * w)).toFixed(4)), 'GE-AN5', 'usar los cuadrados', `se usó todo el ancho, ${f(2 * w)} m, y desde el centro hay ${f(w)} m`),
          mal('sin-cuad', u(H - X), 'GE-AN5', 'restar desde lo más alto', `se restaron los ${f(X)} m de avance como si fueran de altura`)),
        sol: [`En x = ${f(w)} la altura es 0. De ahí sale c; después se pone x = ${f(X)}.`, `c = {${f(H)}¦${f(w * w)}}`, `y = ${f(H)} − {${f(H)}¦${f(w * w)}} · ${f(X * X)} = ${f(Y)}`],
        pasos: [P('pide', `Piden la altura de la curva a ${f(X)} m del centro.`), P('datos', `Pongo el origen en el piso, bajo el centro. La curva abre hacia abajo desde ${f(H)} m.`, `y = ${f(H)} − cx²`), P('regla', `En el piso, a ${f(w)} m del centro, la altura es 0.`, `0 = ${f(H)} − c · ${f(w * w)}`, `c = {${f(H)}¦${f(w * w)}}`),
          P('cuentas', `Reemplazo x = ${f(X)}.`, `y = ${f(H)} − {${f(H)}¦${f(w * w)}} · ${f(X * X)} = ${f(Y)}`), P('sentido', `Una parábola baja despacio cerca del centro: ${f(Y)} m es más que los ${f(H * (1 - X / w))} m que daría una recta.`)],
        resp: RE(u(Y)), _v: { tipo: 'arco', w, H, X } };
    }
    const z = r.uno([0.5, 1, 2, 0.25]), p = r.uno([0.5, 1, 2, 3, 4, 1.5, 4.5]), w = Math.sqrt(4 * p * z); if (!Number.isInteger(w * 2) || w <= z || p === z || (w === 4 && z === 1) || (w === 2 && z === 0.5)) return null;
    const u = v => `${f(v)} m`;
    return { pregunta: `${CTX_PLATO[r.variante]} es una parábola en su corte: mide ${f(2 * w)} m de ancho y ${f(z)} m de profundidad. ¿A qué distancia del fondo está su foco?`, datos: [DD.parV],
      ops: opciones(u(p),
        mal('ancho', u(4 * p), 'GE-AN5', 'reemplazar un punto del borde', `se usó todo el ancho, y del eje al borde hay la mitad, ${f(w)} m`),
        mal('prof', u(z / 2), 'GE-AN5', 'buscar un punto del eje', 'el foco no está a la mitad de la profundidad: depende también del ancho'),
        mal('dos', u(2 * p), 'GE-AN5', 'reemplazar el punto del borde', 'el número que va con y es 4p, y se dividió entre 2'),
        mal('sinz', u(w * w / 4), 'GE-AN5', 'usar la mitad del ancho al cuadrado', `falta dividir entre la profundidad, ${f(z)}`),
        mal('mitad', u(w), 'GE-AN5', 'hallar la mitad del ancho', 'esa medida va del eje al borde, no del fondo al foco')),
      sol: [`Con el vértice en el fondo, el borde es el punto ${par(w, z)}.`, `${pz(w)}² = 4p · ${f(z)}`, `p = {${f(w * w)}¦${f(4 * z)}} = ${f(p)}`],
      pasos: [P('pide', 'Piden p, la distancia del vértice al foco.'), P('datos', `Pongo el origen en el fondo del plato. El borde está a ${f(w)} m del eje y a ${f(z)} m de altura.`, par(w, z)), P('regla', 'Ese punto cumple la ecuación de la parábola que abre hacia arriba.', 'x² = 4py', `${f(w)}² = 4p · ${f(z)}`),
        P('cuentas', 'Despejo p.', `p = {${f(w * w)}¦4 · ${f(z)}} = ${f(p)}`), P('sentido', `El plato tiene ${f(z)} m de profundidad, así que el foco queda ${p > z ? 'más arriba que el borde' : 'dentro del plato'}.`)],
      resp: RE(u(p)), _v: { tipo: 'plato', w, z } };
  }
  function casoDefinicion(r) {
    const p = r.ent(1, 6), giro = r() < 0.5, Y = r.ent(2, 12), l = giro ? 'x' : 'y'; if (Y === p || (!giro && p === 2)) return null;
    const c2 = 4 * p * Y, otra = Number.isInteger(Math.sqrt(c2)) ? f(Math.sqrt(c2)) : `√${f(c2)}`;
    return { pregunta: `Un punto de la parábola ${ecPar(giro, p)} tiene ${l} = ${f(Y)}. ¿A qué distancia está del foco?`, datos: [DD.parV, DD.parDef],
      ops: opciones(f(Y + p),
        mal('resta', f(Math.abs(Y - p)), 'GE-AN5', `hallar p = ${f(p)}`, 'la directriz está al otro lado del vértice, así que p se suma'),
        mal('cuatro', f(Y + 4 * p), 'GE-AN5', 'medir hasta la directriz', `se sumó ${f(4 * p)}, que es 4p, en lugar de p`),
        mal('solo', f(Y), 'GE-AN5', `medir desde el vértice`, 'la directriz está más allá: falta sumar p'),
        mal('otra', otra, 'GE-AN5', 'reemplazar en la ecuación', `esa es la otra coordenada del punto, no una distancia al foco`)),
      sol: ['La distancia al foco es igual a la distancia a la directriz.', `p = ${f(p)}`, `${f(Y)} + ${f(p)} = ${f(Y + p)}`],
      pasos: [P('pide', 'Piden la distancia de un punto de la curva al foco.'), P('datos', 'El número de la ecuación es 4p.', `4p = ${f(4 * p)}`, `p = ${f(p)}`), P('regla', `Esa distancia es igual a la que hay hasta la directriz, la recta ${l} = ${f(-p)}, que es más fácil de medir.`),
        P('cuentas', `Del punto a la directriz hay ${f(Y)} hasta el vértice y ${f(p)} más.`, `${f(Y)} + ${f(p)} = ${f(Y + p)}`), P('sentido', `Con la fórmula de la distancia sale lo mismo, pero hay que hallar antes la otra coordenada.`)],
      resp: RE(f(Y + p)), _v: { tipo: 'definicion', p, Y } };
  }
  const TIPOS5 = [casoFoco, casoTrasladada, casoPlato, casoDefinicion];
  const EJEMPLOS_5 = [
    ej(1, 'Una que abre hacia arriba', '¿Dónde está el foco de la parábola x² = 12y?', [DD.parV], [['El 12 es 4p.', 'p = {12¦4} = 3'], ['Abre hacia arriba, así que el foco está en el eje y.']], RE('(0; 3)')),
    ej(1, 'La directriz', '¿Cuál es la directriz de la parábola x² = 20y?', [DD.parV, DD.parDef], [['El 20 es 4p.', 'p = {20¦4} = 5'], ['La directriz está a 5 del vértice, debajo.', 'y = −5']], RE('y = −5')),
    ej(1, 'Hacia dónde abre', '¿Hacia dónde abre la parábola y² = −4x?', [DD.parV, 'Un signo menos delante del número abre la curva hacia el lado contrario'], [['La letra al cuadrado es y: el eje de la curva es el eje x. El signo menos la abre a la izquierda.']], RE('A la izquierda')),
    ej(1, 'La misma distancia', 'Un punto de una parábola está a 7 del foco. ¿A qué distancia está de la directriz?', [DD.parDef, NO_ESC], [['Es la definición de la curva: las dos distancias son iguales.', 'PF = PD = 7']], RE('7'),
      { figura: FIG({ alt: 'Esquema: un punto P de la parábola, unido con el foco F y con la directriz', vista: { x: [-5, 6], y: [-2, 6] }, puntos: [pt('F', [0, 1.5], { rotulo: 'F', color: 'o', lado: 180 }), pt('Pp', [4, paraY(1.5, 4)], { rotulo: 'P', lado: 60 }), mudo('D', [4, -1.5], {}), mudo('a', [-5, -1.5]), mudo('b', [6, -1.5])], curvas: [{ puntos: curvaPar(1.5, -5, 5.6), grosor: 'variable' }],
        segmentos: [{ de: 'a', a: 'b', recta: true, color: 'i', grosor: 'variable', discontinua: true }, { de: 'F', a: 'Pp', color: 'f', grosor: 'variable', texto: '7', lado: 1 }, { de: 'Pp', a: 'D', color: 'f', grosor: 'variable', texto: '?', lado: 1 }], angulos: [{ en: 'D', de: 'Pp', a: 'b' }] }) }),
    ej(1, 'Del foco a la ecuación', 'Una parábola tiene el vértice en el origen y el foco en (0; 5). ¿Cuál es su ecuación?', [DD.parV], [['Del vértice al foco hay 5: p = 5. El foco está arriba.', '4 · 5 = 20', 'x² = 20y']], RE('x² = 20y')),
    ej(2, 'Una que abre a la derecha', '¿Dónde está el foco de la parábola y² = 16x?', [DD.parV], [['La letra al cuadrado es y, y el número es positivo: abre a la derecha.'], ['El foco está en el eje x.', 'p = {16¦4} = 4']], RE('(4; 0)')),
    ej(2, 'Una que abre hacia abajo', '¿Dónde está el foco de la parábola x² = −6y?', [DD.parV, DD.signoP], [['El signo menos la abre hacia abajo.', '4p = 6', 'p = 1,5'], ['El foco está debajo del vértice.']], RE('(0; −1,5)')),
    ej(2, 'El vértice fuera del origen', '¿Dónde está el foco de la parábola (x − 3)² = 8(y + 1)?', [DD.parV, DD.parVT], [['El vértice es (3; −1), con los signos contrarios.', '4p = 8', 'p = 2'], ['Abre hacia arriba: desde el vértice se sube 2.', '−1 + 2 = 1']], RE('(3; 1)')),
    ej(2, 'Con el foco y la directriz', 'El foco es (2; 5) y la directriz, y = 1. ¿Cuál es la ecuación de la parábola?', [DD.parDef, DD.parV, DD.parVT], [['El vértice está a la mitad, entre y = 1 e y = 5.', '{1 + 5¦2} = 3', 'V(2; 3)'], ['Del vértice al foco hay 2.', '4p = 8', '(x − 2)² = 8(y − 3)']], RE('(x − 2)² = 8(y − 3)')),
    ej(2, 'Pasa por un punto', 'La parábola x² = 4py pasa por (6; 3). ¿Cuánto vale p?', ['Un punto está en una curva si cumple su ecuación'], [['Se reemplaza el punto.', '6² = 4p · 3', '36 = 12p', 'p = 3']], RE('3')),
    ej(3, 'Dónde va el receptor', 'Un plato de antena mide 4 m de ancho y 0,5 m de profundidad. Su corte es una parábola. ¿A qué distancia del fondo va el receptor, que está en el foco?', [DD.parV, NO_ESC], [['El borde está a 2 m del eje y a 0,5 m de altura.', '2² = 4p · 0,5', '4 = 2p', 'p = 2'],
      ['Los 8 m usan todo el ancho: 4² entre 2. El 1 m olvida la profundidad: 4 = 4p.'], ['Los 0,5 m y los 4 m son las medidas del plato, no la distancia al foco.']], RE('2 m'), { alt: ['8 m', '2 m', '0,5 m', '4 m', '1 m'], figura: LUGAR('antena') }),
    ej(3, 'El arco del puente', 'Un arco con forma de parábola mide 20 m de ancho en el piso y 10 m de alto en el centro. ¿Qué altura tiene a 6 m del centro?', ['Con el origen en el piso, bajo el centro, y H la altura del centro: y = H − cx²'], [['A 10 m del centro la altura es 0.', '0 = 10 − c · 100', 'c = 0,1'], ['A 6 m del centro:', 'y = 10 − 0,1 · 36 = 6,4'],
      ['Los 3,6 m son lo que baja. Los 4 m bajan en línea recta: 10 menos 6.'], ['Los 9,64 m dividen entre 100 en vez de multiplicar por 0,1. Los 6 m son el avance.']], RE('6,4 m'), { alt: ['3,6 m', '4 m', '9,64 m', '6,4 m', '6 m'] }),
    ej(3, 'Una cuerda por el foco', 'En la parábola x² = 12y, una cuerda horizontal pasa por el foco. ¿Cuánto mide?', [DD.parV], [['El foco está en (0; 3). A esa altura:', 'x² = 12 · 3 = 36', 'x = ±6'], ['La cuerda va de −6 a 6.', '6 − (−6) = 12'],
      ['El 6 es media cuerda. El 3 es p, y el 9, p más la mitad.'], ['El 24 duplica otra vez.']], RE('12'), { alt: ['12', '3', '6', '24', '9'] }),
    ej(3, 'Completar para ver el vértice', '¿Dónde está el foco de la parábola x² − 4x − 8y + 20 = 0?', [DD.parV, DD.parVT, 'x² − 4x + 4 = (x − 2)²'], [['Se deja x a un lado y se completa el cuadrado.', 'x² − 4x + 4 = 8y − 20 + 4', '(x − 2)² = 8(y − 2)'], ['El vértice es (2; 2) y p = 2. Abre hacia arriba.', '2 + 2 = 4'],
      ['El (2; 2) es el vértice. El (4; 2) avanza de lado, y el (2; 10) sube 8, que es 4p.'], ['El (−2; 4) lee mal el signo del paréntesis.']], RE('(2; 4)'), { alt: ['(2; 2)', '(4; 2)', '(2; 10)', '(−2; 4)', '(2; 4)'] }),
    ej(3, 'Sin hallar la otra coordenada', 'Un punto de la parábola y² = 8x tiene x = 10. ¿A qué distancia está del foco?', [DD.parV, DD.parDef], [['Con 4p = 8, p = 2. La directriz es x = −2.', '10 + 2 = 12'], ['La distancia al foco es la misma.'],
      ['El 8 resta p, y el 18 suma 4p. El 10 llega solo hasta el eje y.'], ['El √80 es la y del punto, no una distancia al foco.']], RE('12'), { alt: ['10', '8', '12', '18', '√80'] }),
  ];
  // «En el mundo» 5. J. Ishitsuka y otros (2017), RMxAC 49, 59 (resumen abierto el 23 dic 2026): «the whole communications station
  // with a 32-meters parabolic antenna was donated to the Geophysical Institute of Peru»; «Sicaya is situated on the central
  // part of Peru at 3,370 meters of altitude». Las medidas del plato de la pregunta son inventadas, y el texto lo dice.
  const MUNDO_5 = {
    hecho: 'Cerca de Huancayo hay una antena parabólica de 32 m',
    parrafos: ['En Sicaya, cerca de Huancayo y a 3370 m de altitud, hay una antena parabólica de 32 m de diámetro que se usó para las telecomunicaciones. Después la recibió el Instituto Geofísico del Perú para convertirla en un radiotelescopio, que escucha ondas de radio del espacio.',
      'El plato es enorme porque las señales del espacio llegan muy débiles. Las que entran paralelas a su eje rebotan y se juntan en el foco de la parábola.'],
    pregunta: { texto: 'Otro plato, más chico, mide 8 m de ancho y 1 m de profundidad. ¿A qué distancia de su fondo se juntan las señales?',
      opciones: [{ id: 'c', texto: '4 m', correcta: true },
        { id: 'ancho', texto: '16 m', error: 'GE-AN5', siFuera: 'Bien usar el borde del plato. Pero del eje al borde hay 4 m, la mitad del ancho, y se usaron los 8 m.' },
        { id: 'medio', texto: '0,5 m', error: 'GE-AN5', siFuera: 'Bien buscar un punto del eje. Pero el foco no está a la mitad de la profundidad: en un plato poco hondo queda afuera.' }],
      porque: 'El borde es el punto (4; 1). El cuadrado de 4, que es 16, se divide entre 4 veces la altura: el foco queda a 4 m.' },
    fuente: 'J. Ishitsuka y otros (2017), Revista Mexicana de Astronomía y Astrofísica, Serie de Conferencias, 49, p. 59.',
    voz: 'Esto pasa de verdad: en Junín hay una parábola gigante.',
  };
  const MP = cuadricula([-6, 6], [-2, 9]);
  const jPar = v => manija(parFig(v.p, { base: MP, rotulos: [{ x: v.t > 0 ? -6 : 6, y: -v.p + 0.75, texto: 'directriz', color: 'i', ancla: v.t > 0 ? 'start' : 'end' }], ladoF: v.t < 0 ? 20 : 160, ancho: Math.sqrt(4 * v.p * 9.4), alt: `Parábola con p = ${f(v.p)}; el punto P está a la misma distancia del foco que de la directriz`,
    mas: [pt('Pp', [v.t, paraY(v.p, v.t)], { rotulo: 'P', lado: v.t < 0 ? 180 : 0 }), mudo('D', [v.t, -v.p], { rotulo: 'D', lado: 270 }), mudo('D2', [v.t + 1, -v.p])], segs: [{ de: 'Pp', a: 'F', color: 'f', grosor: 'variable' }, { de: 'Pp', a: 'D', color: 'f', grosor: 'variable' }], angulos: [{ en: 'D', de: 'Pp', a: 'D2' }] }), 'F', 'Pp');
  const parIdea = {
    id: 'parabola',
    titulo: 'La parábola y su foco',
    pregunta: '¿En qué punto de un plato de antena se juntan las señales?',
    temas: ['Parábola'],
    pieza: GF,
    aprendizaje: 'Cada punto de la parábola está a la misma distancia del foco que de la directriz, y el número de su ecuación es 4p.',
    actividad: 'Mover el foco de una parábola y comparar dos distancias en cada punto.',
    lee: { tarjetas: [
      { titulo: 'Un plato que junta señales', texto: 'Las señales de un satélite llegan muy débiles. Un plato de antena las recibe en toda su superficie y las junta en un solo punto, el foco, F. Ahí se pone el receptor. Si se corta el plato por la mitad, el borde del corte es una parábola.', pieza: LU, dibujo: { datos: { objeto: 'antena' }, estado: {} } },
      { titulo: 'Un punto y una recta', texto: 'La parábola se arma con el foco y con una recta que se llama directriz. Un punto P está en la curva cuando su distancia al foco, PF, es igual a su distancia a la directriz, PD. El vértice, V, es el punto de la curva más cercano a la directriz.' },
      { titulo: 'La letra p', texto: 'La distancia del vértice al foco se llama p. Como el vértice también es un punto de la curva, la directriz está a p del otro lado. En el juego, cambia p y mira qué número aparece junto a y en la ecuación.' },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Arrastra el foco F y el punto P. Compara PF con PD, y mira cómo cambia la ecuación.',
      mision: { texto: 'Haz que P quede a 5 del foco.', logrado: v => Math.abs(paraY(v.p, v.t) + v.p - 5) < 1e-9, bien: 'Listo: también está a 5 de la directriz.', pista: 'Prueba con p = 1 y aleja P del vértice.' },
      voz: 'Mueve P por toda la curva. ¿Qué no cambia?',
      leyenda: [{ s: FO('F'), t: 'el foco' }, { s: DI('PF'), t: 'distancia de P al foco' }, { s: DI('PD'), t: 'distancia de P a la directriz' }, { s: DI('p'), t: 'distancia del vértice al foco' }],
      controles: [{ id: 'p', etiqueta: 'p', min: 0.5, max: 1.5, paso: 0.5, inicio: 1, decimales: 1, color: 'c-f' }, { id: 't', etiqueta: 'x de P', min: -4, max: 4, paso: 1, inicio: 2, decimales: 0, color: 'c-o' }],
      arrastres: [{ id: 'punto-p', etiqueta: 'punto P de la parábola', color: 'c-f', donde: v => enPantalla(MP, [v.t, paraY(v.p, v.t)]), mover: q => ({ t: alPlano(MP, q)[0] }) },
        { id: 'foco', etiqueta: 'foco F', color: 'c-o', donde: v => enPantalla(MP, [0, v.p]), mover: q => ({ p: alPlano(MP, q)[1] }) }],
      dibujo: v => ({ datos: jPar(v), estado: {} }),
      lectura: v => { const d = paraY(v.p, v.t) + v.p, r2 = Math.round(d * 100) / 100; return [...EC(`x² = ${f(4 * v.p)}y`), SEP, DI('PF'), ' = ', DI('PD'), ` ${Math.abs(r2 - d) < 1e-9 ? '=' : '≈'} ${f(d)}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: '¿Dónde está el foco de la parábola x² = 8y?',
      datos: ['El vértice está en (0; 0)', 'El punto (4; 2) está en la curva'],
      voz: 'El foco y la directriz están igual de lejos del vértice. Prueba con (4; 2).',
      opciones: [
        { id: 'c', texto: '(0; 2)', correcta: true },
        { id: 'ocho', texto: '(0; 8)', error: 'GE-AN5', siFuera: 'Bien ponerlo sobre el eje y. Pero 8 es 4p: con el foco ahí, (4; 2) estaría a más de 7 del foco y a 10 de la directriz.' },
        { id: 'eje', texto: '(2; 0)', error: 'GE-AN5', siFuera: 'Bien hallar la distancia, 2. Pero la letra al cuadrado es x: la curva abre hacia arriba, y el foco está en el eje y.' },
        { id: 'dir', texto: '(0; −2)', error: 'GE-AN5', siFuera: 'Bien hallar la distancia, 2. Pero debajo del vértice está la directriz; el foco va del lado al que abre la curva.' },
      ],
      dibujo: { datos: { alt: 'La parábola x² = 8y, sin marcar el foco', vista: { x: [-6, 6], y: [-3, 5] }, ejes: true, puntos: [pt('V', [0, 0]), pt('Q', [4, 2], { rotulo: '(4; 2)', lado: -40 })], curvas: [{ puntos: curvaPar(2, -6, 6), grosor: 'variable' }] }, estado: {} },
      revelar: { datos: parFig(2, { base: cuadricula([-6, 6], [-3, 5]), ancho: 6, F: 'F(0; 2)', alt: 'La parábola x² = 8y con su foco en (0; 2) y su directriz y = −2' }), estado: {} },
      coincide: 'Coincide: 4p = 8, así que el foco está a 2 del vértice.',
      noCoincide: 'Revisemos: 8 es 4p, y p = 2. La curva abre hacia arriba, así que el foco es (0; 2). Desde ahí, el punto (4; 2) está a 4, igual que de la recta y = −2.',
    },
    mira: {
      haz: ['Mide de (4; 2) al foco', 'Iguala las dos distancias', 'Lleva el vértice a (h; k)'],
      datos: parFig(2, { base: cuadricula([-6, 6], [-3, 5]), ancho: 6, c: { f: 1, d: 1 }, rotulos: [{ x: -6, y: -1.25, texto: 'directriz', color: 'i', ancla: 'start', desde: 1 }], alt: 'La parábola x² = 8y, su foco (0; 2), su directriz y = −2 y el punto (4; 2), a 4 de los dos',
        mas: [pt('Pp', [4, 2], { rotulo: '(4; 2)', lado: 60, desde: 2 }), mudo('D', [4, -2], { rotulo: 'D', lado: 270, desde: 2 }), mudo('D2', [5, -2], { desde: 2 })], segs: [{ de: 'F', a: 'Pp', color: 'f', grosor: 'variable', texto: '4', desde: 2 }, { de: 'Pp', a: 'D', color: 'f', grosor: 'variable', texto: '4', desde: 2 }], angulos: [{ en: 'D', de: 'Pp', a: 'D2', desde: 2 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'En x² = 8y, el 8 es 4p. El foco está a 2 del vértice, hacia arriba, y la directriz, a 2 hacia abajo.', ecuacion: EC('4p = 8', 'p = 2') },
        { estado: { corte: 2 }, texto: 'El punto (4; 2) está en la curva. Hasta el foco hay 4, y hasta la directriz, también 4.', ecuacion: EC('PF = 4 − 0 = 4', 'PD = 2 − (−2) = 4') },
        { estado: { corte: 2 }, texto: 'El 4p sale de igualar las dos distancias al cuadrado en un punto cualquiera, (x; y).', ecuacion: EC('x² + (y − p)² = (y + p)²', 'x² = (y + p)² − (y − p)²', 'x² = 4py') },
        { estado: { corte: 2 }, texto: 'Si el vértice pasa a (h; k), la curva es la misma, movida: en lugar de x va x − h, y en lugar de y va y − k.', ecuacion: EC('(x − h)² = 4p(y − k)') },
      ],
    },
    regla: {
      texto: 'Cada punto de la parábola está tan lejos del foco como de la directriz. El foco está a p del vértice, del lado al que abre la curva, y la directriz, a p del otro lado. En la ecuación, el número que va con la letra sin cuadrado es 4p; con signo menos, abre hacia el lado contrario.',
      ecuacion: EC('x² = 4py', '(x − h)² = 4p(y − k)', '(x − 1)² = 12(y − 2)', '4p = 12, p = 3', 'V(1; 2), F(1; 5)', 'directriz: y = −1'),
      condicion: 'la letra al cuadrado es x: la curva abre hacia arriba o hacia abajo. Si es y, como en y² = 4px, abre a la derecha o a la izquierda, y el foco avanza en x.',
      voz: 'Mira qué letra está al cuadrado y divide entre 4.',
      dibujo: FIG(parFig(3, { h: 1, k: 2, ancho: 6, F: 'F(1; 5)', ladoF: 340, base: cuadricula([-6, 8], [-2, 6]), rotulos: [{ x: -6, y: -0.25, texto: 'directriz', color: 'i', ancla: 'start' }], alt: 'Parábola de vértice (1; 2), foco (1; 5) y directriz y = −1' })),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: GF, voz: '¿Hacia dónde abre? Después, busca p.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: la elipse (la cuerda del jardinero) ----------
  // Cambia: la separación de los focos y el punto P · Permanece: la cuerda, 10 · Progresa: los dos tramos, que siempre suman 10 ·
  // Se reserva: hallar c con a = 5 y b = 3 (la predicción; el juego llega a c = 3) · Debe verse: en la punta del semieje menor
  // cada tramo mide a.
  const elipsePts = (a, b, h = 0, k = 0) => Array.from({ length: 73 }, (_, i) => [h + a * Math.cos(2 * Math.PI * i / 72), k + b * Math.sin(2 * Math.PI * i / 72)]);
  // Elipse de semiejes u (en x) y w (en y). o.P: un punto de la curva; o.tri: el triángulo b, c, a en la punta del eje menor.
  function elFig(u, w, o = {}) {
    const c = Math.sqrt(Math.abs(u * u - w * w)), enX = u >= w, F1 = enX ? [-c, 0] : [0, -c], F2 = enX ? [c, 0] : [0, c], k = o.c || {}, B = enX ? [0, w] : [u, 0];
    return Object.assign(o.base || marco([[-u, -w], [u, w]], 0.6), { alt: o.alt, puntos: [...(o.sinF ? [] : [pt('F1', F1, { rotulo: o.F1 === undefined ? 'F₁' : o.F1, color: 'o', lado: enX ? 250 : 180, desde: k.f }), pt('F2', F2, { rotulo: o.F2 === undefined ? 'F₂' : o.F2, color: 'o', lado: enX ? 290 : 180, desde: k.f })]), mudo('O', [0, 0]), mudo('B', B), ...(o.mas || [])],
      curvas: [{ puntos: elipsePts(u, w), cerrada: true, grosor: 'variable' }], segmentos: [...(o.tri ? [{ de: 'O', a: 'B', color: 'i', grosor: 'variable', texto: o.tri[0], lado: enX ? -1 : 1, desde: k.t }, { de: 'O', a: 'F2', color: 'o', grosor: 'variable', texto: o.tri[1], lado: enX ? 1 : -1, desde: k.t }, { de: 'B', a: 'F2', color: 'f', grosor: 'variable', texto: o.dentro ? undefined : o.tri[2], lado: enX ? 1 : -1, desde: k.t }] : []), ...(o.segs || [])],
      angulos: o.tri ? [{ en: 'O', de: 'B', a: 'F2', desde: k.t }] : [], rotulos: o.rot || [] });
  }
  const ecElipse = (u, w) => `{x²¦${f(u * u)}} + {y²¦${f(w * w)}} = 1`;
  const TERNA_E = [[5, 4, 3], [5, 3, 4], [10, 8, 6], [10, 6, 8], [13, 12, 5], [13, 5, 12], [15, 12, 9], [15, 9, 12], [17, 15, 8], [17, 8, 15]];   // [a, b, c]
  function casoFocosE(r) {
    const [a, b, c] = r.uno(TERNA_E), vert = r.variante % 2 === 1; if (a === 5 && b === 3 && !vert) return null;
    const F = v => (vert ? `(0; ±${v})` : `(±${v}; 0)`), X = v => (vert ? `(±${v}; 0)` : `(0; ±${v})`), s = a * a + b * b;
    return { pregunta: `En la elipse ${vert ? ecElipse(b, a) : ecElipse(a, b)}, ¿dónde están los focos?`, datos: [DD.elip],
      ops: opciones(F(f(c)),
        mal('suma', F(`√${f(s)}`), 'GE-AN5', 'ver en qué eje están los focos', 'se sumaron los cuadrados, y a es la hipotenusa: van restados'),
        mal('eje', X(f(c)), 'GE-AN5', `hallar c = ${f(c)}`, `el número mayor está bajo ${vert ? 'y²' : 'x²'}, así que los focos van en el eje ${vert ? 'y' : 'x'}`),
        mal('resta', F(f(a - b)), 'GE19', 'ver en qué eje están los focos', 'se restaron los semiejes, y hay que restar sus cuadrados'),
        mal('a', F(f(a)), 'GE-AN5', 'ver en qué eje están los focos', `esas son las puntas del eje mayor`)),
      sol: [`El mayor de los dos números es ${f(a * a)}: ese es a².`, `c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}`, `c = ${f(c)}`], dib: FIG(elFig(vert ? b : a, vert ? a : b, { F1: '', F2: '', tri: [f(b), f(c), f(a)], alt: `Elipse con los focos a ${f(c)} del centro, en el eje ${vert ? 'y' : 'x'}` })),
      pasos: [P('pide', 'Piden los dos puntos fijos de la elipse, con sus coordenadas.'), P('datos', `El número mayor es a², y está bajo ${vert ? 'y²' : 'x²'}. El eje mayor es ${vert ? 'vertical' : 'horizontal'}.`, `a² = ${f(a * a)}`, `b² = ${f(b * b)}`),
        P('regla', 'En la punta del semieje menor hay un triángulo rectángulo. Su hipotenusa es a, y sus catetos, b y c.', 'c² = a² − b²'), P('cuentas', 'Resto los cuadrados y saco la raíz.', `c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}`, `c = ${f(c)}`),
        P('sentido', `Los focos están en el eje mayor y dentro de la curva: ${f(c)} es menor que ${f(a)}.`)],
      resp: RE(F(f(c))), _v: { tipo: 'focos', a, b, vert } };
  }
  function casoExc(r) {
    const [a, b, c] = r.uno(TERNA_E), datos = r.variante % 2 === 0;
    return { pregunta: datos ? `En la elipse ${ecElipse(a, b)}, ¿cuál es la excentricidad?` : `Una pista en forma de elipse mide ${f(2 * a)} m de largo y ${f(2 * b)} m de ancho. ¿Cuál es su excentricidad?`, datos: [DD.elip, DD.exc],
      ops: opciones(frac(c, a),
        mal('b', frac(b, a), 'GE-AN5', 'dividir entre a', 'arriba va c, la distancia del centro al foco, y se puso b'),
        mal('inv', frac(a, c), 'GE-AN5', `hallar c = ${f(c)}`, 'se dividió al revés: en una elipse la excentricidad es menor que 1'),
        mal('entre-b', frac(c, b), 'GE-AN5', `hallar c = ${f(c)}`, 'se dividió entre b, y va entre a'),
        mal('resta', frac(a - b, a), 'GE19', 'dividir entre a', 'para c se restaron los semiejes, y hay que restar sus cuadrados')),
      sol: [datos ? 'Se halla c con los dos cuadrados.' : 'Los semiejes son la mitad del largo y del ancho.', `c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}`, `e = {c¦a} = ${frac(c, a) === `${c}/${a}` ? `{${c}¦${a}}` : `{${c}¦${a}} = ${frac(c, a)}`}`],
      pasos: [P('pide', 'Piden un número entre 0 y 1 que dice cuánto se alejan los focos del centro.'), P('datos', datos ? 'Leo los semiejes: son las raíces de los dos números.' : 'El largo y el ancho son los ejes completos. Los semiejes son la mitad.', `a = ${f(a)}`, `b = ${f(b)}`),
        P('regla', 'Hallo c con el triángulo de hipotenusa a.', `c² = ${f(a * a)} − ${f(b * b)} = ${f(c * c)}`, `c = ${f(c)}`), P('cuentas', 'Divido c entre a.', `e = {${f(c)}¦${f(a)}}${frac(c, a) === `${c}/${a}` ? '' : ` = ${frac(c, a)}`}`),
        P('sentido', `Sale menor que 1. ${c / a > 0.7 ? 'Como está cerca de 1, la elipse es alargada.' : 'Como no está cerca de 1, la elipse es poco alargada.'}`)],
      resp: RE(frac(c, a)), _v: { tipo: 'exc', a, b } };
  }
  function casoDistE(r) {
    const [a, b, c] = r.uno(TERNA_E), q = r.variante % 3, vert = r() < 0.4, e = vert ? ecElipse(b, a) : ecElipse(a, b);
    const V = q === 0 ? a + c : q === 1 ? a - c : 2 * a + 2 * c;
    return { pregunta: q === 2 ? `En la elipse ${e} se marca un punto P, fuera del eje mayor. ¿Cuál es el perímetro del triángulo que forma con los dos focos?` : `En la elipse ${e}, ¿cuál es la ${q === 0 ? 'mayor' : 'menor'} distancia de un punto de la curva a un foco?`, datos: [DD.elip, q === 2 ? DD.suma : 'El punto más cercano y el más lejano a un foco están en las puntas del eje mayor'],
      ops: opciones(f(V),
        q === 2 ? mal('suma', f(2 * a), 'GE-AN5', 'sumar las distancias a los dos focos', 'falta el tercer lado, que va de un foco al otro') : mal('otra', f(q === 0 ? a - c : a + c), 'GE-AN5', 'usar a y c', `esa es la ${q === 0 ? 'menor' : 'mayor'} distancia`),
        q === 2 ? mal('medio', f(2 * a + c), 'GE-AN5', 'sumar las distancias a los dos focos', `de un foco al otro hay ${f(2 * c)}, no ${f(c)}`) : mal('a', f(a), 'GE-AN5', 'usar el semieje mayor', 'esa distancia sale del centro, no del foco'),
        q === 2 ? mal('mitad', f(a + c), 'GE-AN5', 'usar a y c', 'esa es la mitad del perímetro') : mal('eje', f(2 * a), 'GE-AN5', 'mirar el eje mayor', 'eso mide el eje completo, de punta a punta'),
        mal('b', f(q === 2 ? 2 * a + 2 * b : q === 0 ? a + b : a - b), 'GE-AN5', 'usar a', `se usó b = ${f(b)} en lugar de c = ${f(c)}`)),
      sol: [q === 2 ? 'Las distancias a los focos suman 2a, y entre los focos hay 2c.' : `Del foco a la punta más ${q === 0 ? 'lejana' : 'cercana'} hay ${q === 0 ? 'c hasta el centro y a más' : 'a menos c'}.`, `c = √(${f(a * a)} − ${f(b * b)}) = ${f(c)}`, q === 2 ? `2 · ${f(a)} + 2 · ${f(c)} = ${f(V)}` : `${f(a)} ${q === 0 ? '+' : '−'} ${f(c)} = ${f(V)}`],
      pasos: [P('pide', q === 2 ? 'Piden la suma de tres lados: de P a cada foco y de un foco al otro.' : `Piden la distancia al punto más ${q === 0 ? 'lejano' : 'cercano'} de un foco.`), P('datos', 'Leo a en el número mayor y b en el menor, y hallo c.', `a = ${f(a)}`, `c = √(${f(a * a)} − ${f(b * b)}) = ${f(c)}`),
        P('regla', q === 2 ? 'Las distancias de P a los dos focos suman 2a, esté donde esté P. Entre los focos hay 2c.' : `Ese punto está en ${q === 0 ? 'la punta del eje mayor que queda al otro lado del centro' : 'la punta del eje mayor más próxima'}.`), P('cuentas', q === 2 ? 'Sumo los tres lados.' : 'Uso la distancia del foco al centro y el semieje mayor.', q === 2 ? `2 · ${f(a)} + 2 · ${f(c)} = ${f(V)}` : `${f(a)} ${q === 0 ? '+' : '−'} ${f(c)} = ${f(V)}`),
        P('sentido', q === 2 ? 'No hizo falta saber dónde está P: el perímetro es el mismo para todos.' : `La ${q === 0 ? 'mayor y la menor' : 'menor y la mayor'}, ${f(V)} y ${f(2 * a - V)}, suman ${f(2 * a)}, el eje mayor.`)],
      resp: RE(f(V)), _v: { tipo: 'dist', a, b, q } };
  }
  const CTX_ARCO = ['El arco de un puente', 'La boca de un túnel', 'El techo de un invernadero', 'La entrada de una bóveda', 'El arco de una portada'];
  function casoArcoE(r) {
    const a = r.uno([5, 10, 15, 20]), z = r.uno([0.6, 0.8]), X = a * z, H = r.uno([2.5, 3, 4, 5, 6, 8].filter(v => v < a)), q = z === 0.6 ? 0.8 : 0.6, Y = H * q, u = v => `${f(+v.toFixed(4))} m`;
    return { pregunta: `${CTX_ARCO[r.variante]} es media elipse: mide ${f(2 * a)} m de ancho en el piso y ${f(H)} m de alto en el centro. ¿Qué altura tiene a ${f(X)} m del centro?`, datos: [DD.elipEc],
      ops: opciones(u(Y),
        mal('sin-raiz', u(H * q * q), 'GE19', 'hallar qué parte del cuadrado queda', 'falta sacar la raíz antes de multiplicar por la altura'),
        mal('lineal', u(H * (1 - z)), 'GE-AN5', 'ver que la altura baja', 'se bajó siempre lo mismo por metro, como en una recta'),
        mal('parte', u(H * z), 'GE-AN5', `ver que ${f(X)} es ${f(z)} de ${f(a)}`, 'esa parte es del ancho, y la altura no es la misma parte'),
        mal('ancho', u(H * Math.round(100 * Math.sqrt(1 - z * z / 4)) / 100), 'GE-AN5', 'usar la ecuación', `el semieje es la mitad del ancho, ${f(a)} m, y se usaron ${f(2 * a)} m`)),
      sol: [`Los semiejes son ${f(a)} y ${f(H)}. Se reemplaza x = ${f(X)}.`, `{y²¦${f(H * H)}} = 1 − {${f(X * X)}¦${f(a * a)}} = ${f(q * q)}`, `y = ${f(H)} · ${f(q)} = ${f(Y)}`],
      pasos: [P('pide', `Piden la altura de la curva a ${f(X)} m del centro.`), P('datos', `Pongo el origen en el piso, bajo el centro. Un semieje es la mitad del ancho, ${f(a)}, y el otro es la altura, ${f(H)}.`, `{x²¦${f(a * a)}} + {y²¦${f(H * H)}} = 1`),
        P('regla', `Reemplazo x = ${f(X)} y dejo a un lado la parte con y.`, `{y²¦${f(H * H)}} = 1 − {${f(X * X)}¦${f(a * a)}} = ${f(q * q)}`), P('cuentas', 'Saco la raíz y multiplico.', `y = ${f(H)} · √(${f(q * q)}) = ${f(Y)}`), P('sentido', `Sale menos que ${f(H)} m, la altura del centro, y más que los ${u(H * (1 - z))} de una bajada recta.`)],
      resp: RE(u(Y)), _v: { tipo: 'arco', a, H, X } };
  }
  const TIPOS6 = [casoFocosE, casoExc, casoDistE, casoArcoE];
  const EJEMPLOS_6 = [
    ej(1, 'El largo de la cuerda', 'En una elipse, el semieje mayor mide 7. ¿Cuánto suman las distancias de un punto de la curva a los dos focos?', [DD.suma], [['La suma es siempre dos veces el semieje mayor.', '2 · 7 = 14']], RE('14')),
    ej(1, 'Hacia dónde se alarga', '¿El eje mayor de {x²¦16} + {y²¦49} = 1 es horizontal o vertical?', [DD.elipEc], [['El número mayor es 49 y está bajo y². Los semiejes son 4 a lo ancho y 7 a lo alto.']], RE('Vertical')),
    ej(1, 'El otro tramo de la cuerda', 'En una elipse, a = 10. Un punto P está a 13 de un foco. ¿A qué distancia está del otro?', [DD.suma, NO_ESC], [['Las dos distancias suman 20.', '20 − 13 = 7']], RE('7'),
      { figura: FIG(elFig(5, 3.6, { base: { vista: { x: [-5.5, 5.5], y: [-4, 4] } }, mas: [pt('Pp', [5 * Math.cos(U.rad(50)), 3.6 * Math.sin(U.rad(50))], { rotulo: 'P', lado: 50 })], segs: [{ de: 'F1', a: 'Pp', color: 'f', grosor: 'variable', texto: '13', lado: 1 }, { de: 'Pp', a: 'F2', color: 'f', grosor: 'variable', texto: '?', lado: 1 }], alt: 'Esquema: un punto P de una elipse, unido con los dos focos' })) }),
    ej(1, 'Una división', 'En una elipse, a = 8 y c = 2. ¿Cuál es su excentricidad?', [DD.exc], [['Se divide c entre a.', 'e = {2¦8} = {1¦4}']], RE('1/4')),
    ej(1, 'El semieje menor', 'En una elipse, a = 13 y c = 5. ¿Cuánto mide b?', [DD.elip], [['a es la hipotenusa, y b y c son los catetos.', 'b² = 169 − 25 = 144', 'b = 12']], RE('12')),
    ej(2, 'Los focos en el eje x', '¿Dónde están los focos de {x²¦100} + {y²¦36} = 1?', [DD.elip], [['El mayor es 100, bajo x²: los focos están en el eje x.', 'c² = 100 − 36 = 64', 'c = 8'], ['Hay uno a cada lado del centro.']], RE('(±8; 0)')),
    ej(2, 'Los focos en el eje y', '¿Dónde están los focos de {x²¦144} + {y²¦169} = 1?', [DD.elip], [['El mayor es 169, bajo y²: los focos están en el eje y.', 'c² = 169 − 144 = 25', 'c = 5'], ['Uno está arriba del centro y el otro, abajo.']], RE('(0; ±5)')),
    ej(2, 'De las medidas a la ecuación', 'Los focos de una elipse son (±6; 0) y su semieje mayor mide 10. ¿Cuál es su ecuación?', [DD.elip, DD.elipEc], [['Falta el semieje menor.', 'b² = 100 − 36 = 64'], ['El eje mayor es horizontal: el 100 va bajo x².', '{x²¦100} + {y²¦64} = 1']], RE('x²/100 + y²/64 = 1')),
    ej(2, 'Primero, un 1 a la derecha', '¿Cuánto mide el eje mayor de la elipse 4x² + 25y² = 100?', [DD.elipEc], [['Se divide todo entre 100.', '{x²¦25} + {y²¦4} = 1'], ['El semieje mayor mide 5, y el eje completo, el doble.', '2 · 5 = 10']], RE('10')),
    ej(2, 'De la ecuación a la excentricidad', '¿Cuál es la excentricidad de {x²¦25} + {y²¦16} = 1?', [DD.elip, DD.exc], [['Primero, c.', 'c² = 25 − 16 = 9', 'c = 3'], ['Se divide entre el semieje mayor, 5.', 'e = {3¦5}']], RE('3/5')),
    ej(3, 'La boca del túnel', 'La boca de un túnel es media elipse de 20 m de ancho y 6 m de alto en el centro. ¿Qué altura tiene a 8 m del centro?', [DD.elipEc, NO_ESC], [['Los semiejes son 10 y 6. Con x = 8:', '{y²¦36} = 1 − {64¦100} = 0,36', 'y = 6 · 0,6 = 3,6'],
      ['Los 1,2 m bajan en línea recta. Los 2,16 m no sacan la raíz: 6 · 0,36.'], ['Los 4,8 m toman 0,8 de la altura, y los 3 m, la mitad.']], RE('3,6 m'), { alt: ['1,2 m', '2,16 m', '3,6 m', '4,8 m', '3 m'],
      figura: FIG({ alt: 'Esquema: la boca de un túnel con forma de media elipse; se pide la altura en un punto alejado del centro', vista: { x: [-10.5, 10.5], y: [-1, 7] }, puntos: [mudo('a', [-10, 0]), mudo('b', [10, 0]), mudo('O', [0, 0]), mudo('N', [0, 6]), mudo('X', [7, 0]), mudo('Y', [7, 6 * Math.sqrt(1 - 0.49)])], curvas: [{ puntos: elipsePts(10, 6).slice(0, 37), grosor: 'variable' }], segmentos: [{ de: 'a', a: 'b', grosor: 'variable' }, { de: 'O', a: 'N', color: 'i', grosor: 'variable', texto: '6 m', lado: 1 }, { de: 'O', a: 'X', color: 'o', grosor: 'variable', texto: '8 m', lado: -1 }, { de: 'X', a: 'Y', color: 'f', grosor: 'variable', texto: '?', lado: 1 }] }) }),
    ej(3, 'Lo más lejos de un foco', '¿Cuál es la mayor distancia de un punto de {x²¦169} + {y²¦25} = 1 a uno de sus focos?', [DD.elip], [['Se halla c.', 'c² = 169 − 25 = 144', 'c = 12'], ['El punto más lejano es la punta del eje mayor del otro lado.', '12 + 13 = 25'],
      ['El 13 mide desde el centro. El 1 es la menor distancia: 13 − 12.'], ['El 12 llega del foco al centro. El 26 es el eje completo.']], RE('25'), { alt: ['13', '25', '1', '12', '26'] }),
    ej(3, 'Un triángulo con los focos', 'P está en {x²¦100} + {y²¦64} = 1, fuera del eje mayor. ¿Cuál es el perímetro del triángulo que forma con los focos?', [DD.elip, DD.suma], [['De P a los focos hay, en total, 2a.', '2 · 10 = 20'], ['Entre los focos hay 2c.', 'c = √(100 − 64) = 6', '20 + 2 · 6 = 32'],
      ['El 20 olvida el lado entre los focos, y el 26 cuenta solo c.'], ['El 22 suma a y 2c. El 16 es la mitad del perímetro.']], RE('32'), { alt: ['20', '22', '26', '16', '32'] }),
    ej(3, 'Una elipse movida', '¿Dónde está el foco derecho de {(x − 2)²¦25} + {(y + 1)²¦9} = 1?', [DD.elip, 'Con el centro en (h; k), en lugar de x va x − h, y en lugar de y va y − k'], [['El centro es (2; −1), y c sale de los semiejes 5 y 3.', 'c = √(25 − 9) = 4'], ['El eje mayor es horizontal: se avanza 4 a la derecha.', '2 + 4 = 6'],
      ['El (4; 0) olvida que el centro se movió. El (2; 3) avanza hacia arriba.'], ['El (7; −1) es la punta del eje mayor. El (2; 1) lee mal los signos del centro.']], RE('(6; −1)'), { alt: ['(6; −1)', '(4; 0)', '(2; 3)', '(7; −1)', '(2; 1)'] }),
    ej(3, 'El jardín con cuerda', 'Un jardinero clava dos estacas a 8 m y ata a ellas los extremos de una cuerda de 10 m. Con la cuerda tensa traza una elipse. ¿Cuánto mide su ancho menor?', [DD.elip, DD.suma, NO_ESC], [['La cuerda es 2a, y entre las estacas hay 2c.', 'a = 5', 'c = 4'], ['Se halla el semieje menor y se duplica.', 'b = √(25 − 16) = 3', '2 · 3 = 6'],
      ['Los 3 m son solo el semieje. Los 10 m son el largo mayor, y los 8 m, la separación de las estacas.'], ['Los 2 m restan 10 − 8 en vez de usar Pitágoras.']], RE('6 m'), { alt: ['3 m', '10 m', '8 m', '6 m', '2 m'], figura: LUGAR('jardin') }),
  ];
  // «En el mundo» 6. Y. Zhou y P. Zhong (2006), J. Acoust. Soc. Am. (pmc.ncbi.nlm.nih.gov/articles/PMC1994997, abierto el 23 dic
  // 2026): el reflector elipsoidal del litotriptor HM-3 tiene «a semi-major axis a=138 mm, a semi-minor axis b=77.5 mm, and
  // half-focal length c=114 mm»; la chispa salta en F1 y la onda se concentra hacia F2. 138² − 77,5² = 13 037,75 y √ ≈ 114,2.
  const MUNDO_6 = {
    hecho: 'Un tazón con forma de elipse rompe piedras del riñón',
    parrafos: ['Hay cálculos o piedras del riñón que se rompen sin abrir el cuerpo. Un equipo usa un reflector con forma de tazón, cortado de una elipse que gira. En un foco salta una chispa, y su golpe se propaga por el agua. Al rebotar en el tazón, se concentra en el otro foco.',
      'El paciente se coloca de modo que la piedra quede en ese segundo foco. Funciona por la cuerda del jardinero: de un foco al tazón y de ahí al otro foco, todos los caminos miden 2a, así que los golpes rebotados llegan juntos.'],
    pregunta: { texto: 'En un modelo de ese reflector, a = 138 mm y c = 114 mm. ¿A qué distancia de la chispa hay que poner la piedra?',
      opciones: [{ id: 'c', texto: '228 mm', correcta: true },
        { id: 'c1', texto: '114 mm', error: 'GE-AN5', siFuera: 'Bien usar c. Pero c va del centro a un foco, y la piedra está en el foco opuesto a la chispa.' },
        { id: 'a2', texto: '276 mm', error: 'GE-AN5', siFuera: 'Bien duplicar una medida. Pero 2a es el camino que rebota en el tazón; entre los focos, en línea recta, hay menos.' }],
      porque: 'De un foco al otro hay 2c: dos veces 114 mm son 228 mm.' },
    fuente: 'Y. Zhou y P. Zhong (2006), reflector del equipo HM-3, en PubMed Central (pmc.ncbi.nlm.nih.gov, PMC1994997).',
    voz: 'Esto pasa de verdad: los dos focos trabajan en equipo.',
  };
  const ME = cuadricula([-6, 6], [-6, 6]), JB6 = v => Math.sqrt(25 - v.c * v.c), JP6 = v => [5 * Math.cos(U.rad(v.t)), JB6(v) * Math.sin(U.rad(v.t))];
  const jEl = v => manija(elFig(5, JB6(v), { base: ME, mas: [pt('Pp', JP6(v), { rotulo: 'P', lado: v.t })], segs: [{ de: 'Pp', a: 'F1', color: 'f', grosor: 'variable' }, { de: 'Pp', a: 'F2', color: 'f', grosor: 'variable' }], alt: `Elipse trazada con una cuerda de 10; los focos están a ${f(v.c)} del centro` }), 'Pp');
  const tramos = v => { const q = JP6(v); return [Math.hypot(q[0] + v.c, q[1]), Math.hypot(q[0] - v.c, q[1])]; };
  const elIdea = {
    id: 'elipse',
    titulo: 'La elipse y sus dos focos',
    pregunta: '¿Qué curva se dibuja con dos estacas y una cuerda?',
    temas: ['Elipse'],
    pieza: GF,
    aprendizaje: 'En una elipse, las distancias de cada punto a los dos focos suman 2a, y las tres medidas cumplen c² = a² − b².',
    actividad: 'Trazar una elipse con una cuerda atada a dos estacas y comparar los dos tramos.',
    lee: { tarjetas: [
      { titulo: 'La cuerda del jardinero', texto: 'Un jardinero clava dos estacas y ata a ellas los extremos de una cuerda más larga que la separación. Con un palo estira la cuerda y lo mueve sin aflojarla. El palo dibuja una curva cerrada, la elipse. Las estacas son sus dos focos, F₁ y F₂.', pieza: LU, dibujo: { datos: { objeto: 'jardin' }, estado: {} } },
      { titulo: 'Los dos tramos', texto: 'Si el palo está en P, la cuerda se parte en dos tramos, PF₁ y PF₂. Cuando P se mueve, uno se alarga y el otro se acorta. En el juego, la cuerda mide 10. Fíjate en los dos números mientras P da la vuelta.' },
      { titulo: 'Las tres medidas', texto: 'El segmento más largo que cruza la elipse por el centro es el eje mayor, y el más corto, el eje menor. Sus mitades son los semiejes, a y b. La distancia del centro a cada foco se llama c. Los focos están siempre en el eje mayor.' },
    ] },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Arrastra P por la curva y mira los dos tramos de la cuerda. Después separa los focos con c.',
      mision: { texto: 'Pon P donde los dos tramos miden lo mismo.', logrado: v => v.t % 180 === 90, bien: 'Listo: cada tramo es la mitad de la cuerda. ¿Cuánto mide, comparado con a?', pista: 'Busca un punto de la curva justo encima del centro, entre los dos focos.' },
      voz: 'Suma los dos tramos en cada lugar.',
      leyenda: [{ s: FO('F₁'), t: 'un foco: una estaca' }, { s: FO('F₂'), t: 'el otro foco' }, { s: DI('PF₁'), t: 'el tramo hasta F₁' }, { s: DI('PF₂'), t: 'el tramo hasta F₂' }],
      controles: [{ id: 'c', etiqueta: 'c', min: 1, max: 3, paso: 1, inicio: 3, decimales: 0, color: 'c-o' }, { id: 't', etiqueta: 'giro de P', min: 0, max: 330, paso: 30, inicio: 30, unidad: '°', decimales: 0, color: 'c-f' }],
      arrastres: [{ id: 'punto-p', etiqueta: 'punto P de la elipse', color: 'c-f', donde: v => enPantalla(ME, JP6(v)), mover: (q, v) => ({ t: vuelta(alPlano(ME, q), 5, JB6(v), 30) }) }],
      dibujo: v => ({ datos: jEl(v), estado: {} }),
      lectura: v => { const [p, q] = tramos(v), e = z => (Math.abs(z * 10 - Math.round(z * 10)) < 1e-9 ? '=' : '≈'); return [DI('PF₁'), ` ${e(p)} ${f(p, 1)}`, SEP, DI('PF₂'), ` ${e(q)} ${f(q, 1)}`, SEP, 'suma: 10']; },
      minimo: 4,
    },
    predice: {
      pregunta: ['En la elipse ', { frac: ['x²', '25'] }, ' + ', { frac: ['y²', '9'] }, ' = 1, ¿a qué distancia del centro están los focos?'],
      datos: ['El semieje mayor mide 5 y el menor, 3', 'De la punta del semieje menor a cada foco hay 5'],
      voz: 'Dibuja el triángulo de la punta del semieje menor.',
      opciones: [
        { id: 'c', texto: '4', correcta: true },
        { id: 'suma', texto: '√34', error: 'GE-AN5', siFuera: 'Bien usar los cuadrados, 25 y 9. Pero 5 es la hipotenusa, no un cateto: se restan. Con √34 los focos quedarían fuera de la curva.' },
        { id: 'a', texto: '5', error: 'GE-AN5', siFuera: 'Bien mirar el eje mayor. Pero a 5 del centro está la punta de la curva, y los focos quedan más adentro.' },
        { id: 'b', texto: '3', error: 'GE-AN5', siFuera: 'Bien usar una medida de la elipse. Pero 3 es el semieje menor, que va hacia arriba; los focos están en el eje mayor.' },
      ],
      dibujo: { datos: elFig(5, 3, { base: { vista: { x: [-5.5, 5.5], y: [-3.5, 3.5] } }, sinF: true, segs: [{ de: 'O', a: 'B', color: 'i', grosor: 'variable', texto: '3', lado: 1 }, { de: 'O', a: [5, 0], color: 'f', grosor: 'variable', texto: '5', lado: -1 }], mas: [pt('O2', [0, 0])], alt: 'Una elipse con sus semiejes, 5 y 3, sin los focos' }), estado: {} },
      revelar: { datos: elFig(5, 3, { base: cuadricula([-6, 6], [-4, 4]), tri: ['3', '4', '5'], alt: 'La elipse con sus focos a 4 del centro: el triángulo de lados 3, 4 y 5' }), estado: {} },
      coincide: 'Coincide: 5 es la hipotenusa, 3 un cateto, y falta el 4.',
      noCoincide: 'Revisemos: en la punta del semieje menor hay un triángulo rectángulo de hipotenusa 5 y cateto 3. El otro cateto va del centro al foco: √(25 − 9) = 4.',
    },
    mira: {
      haz: ['Suma los dos tramos', 'Párate en la punta de arriba', 'Compara c con a'],
      datos: elFig(5, 3, { base: cuadricula([-6, 6], [-4, 4]), tri: ['3', '4', '5'], c: { t: 3, f: 1 }, alt: 'La elipse de semiejes 5 y 3, con sus focos a 4 del centro y el triángulo 3, 4 y 5' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'El número mayor, 25, está bajo x²: el eje mayor es horizontal. Los focos están en él, a una distancia c del centro.', ecuacion: EC('a = √(25) = 5', 'b = √(9) = 3') },
        { estado: { corte: 2 }, texto: 'Las distancias de cualquier punto a los dos focos suman 2a, igual que una cuerda de largo fijo.', ecuacion: EC('PF₁ + PF₂ = 2 · 5 = 10') },
        { estado: { corte: 3 }, texto: 'En la punta del semieje menor los dos tramos son iguales: cada uno mide 5. Se forma un triángulo rectángulo.', ecuacion: EC('5² = 3² + c²', 'c = √(25 − 9) = 4') },
        { estado: { corte: 3 }, texto: 'La excentricidad compara c con a. Si es cercana a 0, la elipse casi es una circunferencia; si es cercana a 1, es muy alargada.', ecuacion: EC('e = {c¦a} = {4¦5}') },
      ],
    },
    regla: {
      texto: 'Las distancias de cada punto de la elipse a los dos focos suman 2a. El número mayor de la ecuación es a² y dice en qué eje están los focos. Con a de hipotenusa y b de cateto sale c. La excentricidad, e, es c entre a, y siempre es menor que 1.',
      ecuacion: EC('PF₁ + PF₂ = 2a', '{x²¦a²} + {y²¦b²} = 1', 'c² = a² − b²', '{x²¦169} + {y²¦25} = 1', 'c = √(169 − 25) = 12', 'e = {c¦a} = {12¦13}'),
      condicion: 'el centro está en el origen y a la derecha hay un 1. Si el centro es (h; k), van x − h e y − k; si a la derecha hay otro número, se divide todo entre él.',
      voz: 'Busca el número mayor: ese es a al cuadrado.',
      dibujo: FIG(elFig(13, 5, { tri: ['5', '12', '13'], dentro: true, rot: [{ x: 3.4, y: 2.1, texto: '13', color: 'f' }], F1: '', F2: '', alt: 'Elipse de semiejes 13 y 5, con los focos a 12 del centro' })),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: GF, voz: '¿Cuál de los dos números es el mayor?', generar: s => ahoraCaso(TIPOS6, s) },
  };
  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa «Lugares en el plano cartesiano» (Mesa 7, 22 dic 2026; docs/3d.md): un punto Q mueve cinco lugares en 3D. Mirados
  // de frente al plano, quedan como la figura del cuaderno. Todo sale de nucleo/analitica3d.js (pieza geo-analitica-3d).
  const lugares3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/analitica3d.js') : self.Analitica3D);
  const lugar = v => lugares3d().escena(v);
  const enCruce = p => p.every(q => Math.abs(q - Math.round(q)) < 1e-9);
  const mesaLugares = {
    id: 'lugares-3d', titulo: 'Lugares en el plano cartesiano', pieza: 'geo-analitica-3d',
    consigna: 'Elige un lugar y mueve el punto Q. Gira la escena o elige «De frente» para verla como en tu cuaderno.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: [{ valor: 'dron', texto: 'Dron' }, { valor: 'carretera', texto: 'Carretera' }, { valor: 'puente', texto: 'Puente' }, { valor: 'aspersor', texto: 'Aspersor' }, { valor: 'antena', texto: 'Antena' }], inicio: 'dron' },
      { id: 'mira', etiqueta: 'Vista', opciones: [{ valor: 'escena', texto: 'El lugar' }, { valor: 'plano', texto: 'De frente' }], inicio: 'escena' },
      { id: 'x', etiqueta: 'x de Q', min: 2, max: 6, paso: 1, inicio: 4, decimales: 0 },
      { id: 'y', etiqueta: 'y de Q', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'avance', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.2, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: lugar(v).datos, estado: {} }),
    lectura: v => {
      const r = lugar(v), L = lugares3d();
      if (r.caso === 'dron') return [`d² = ${r.dx}² + ${r.dy}² = ${r.dx * r.dx + r.dy * r.dy}`, SEP, `d ${L.igual(r.d)}`];
      if (r.caso === 'carretera') return [`m = Δy ÷ Δx = ${r.dy} ÷ ${r.dx} ${L.igual(r.m)}`];
      if (r.caso === 'puente') return [`M = ${L.par(r.M)}: el promedio de A y Q`];
      if (r.caso === 'aspersor') return [`${cuad('x', r.A[0])} + y² = ${r.r2}`, SEP, `r ${L.igual(r.r)}`];
      return [`QF = QD ${L.igual(r.QF)}`, SEP, `foco a ${L.num(r.p)} del vértice`];
    },
    invitaciones: [
      { texto: 'Haz que el dron vuele una distancia de justo 5 unidades.',
        logrado: v => v.caso === 'dron' && Math.abs(lugar(v).d - 5) < 1e-9,
        bien: 'Con catetos 4 y 3, la hipotenusa mide 5: es el triángulo 3, 4 y 5.', pista: 'Busca dos avances cuyos cuadrados sumen 25.' },
      { texto: 'Haz que la carretera suba 1 por cada 2 que avanza.',
        logrado: v => v.caso === 'carretera' && Math.abs(lugar(v).m - 0.5) < 1e-9,
        bien: 'La pendiente es 1/2: Δy es la mitad de Δx.', pista: 'Δy tiene que ser la mitad de Δx.' },
      { texto: 'Pon la torre del puente justo en un cruce de la cuadrícula.',
        logrado: v => v.caso === 'puente' && enCruce(lugar(v).M),
        bien: 'Las dos sumas de coordenadas son pares, y su mitad es entera.', pista: 'La suma de las x y la suma de las y deben ser pares.' },
      { texto: 'Con el aspersor, guarda dos puntos Q distintos que tengan el mismo radio.',
        logrado: (v, gs) => v.caso === 'aspersor' && gs.some(q => q.x === v.x && q.y === v.y && q.caso === v.caso) && gs.some(q => q.caso === 'aspersor' && (q.x !== v.x || q.y !== v.y) && lugar(q).r2 === lugar(v).r2),
        bien: 'Los dos están a la misma distancia del centro: son de la misma circunferencia.', pista: 'Cuenta desde el centro: intercambia cuánto avanzas y cuánto subes.' },
      { texto: 'Haz una antena con el foco a justo 1 unidad del vértice de la parábola.',
        logrado: v => v.caso === 'antena' && Math.abs(lugar(v).p - 1) < 1e-9,
        bien: 'La directriz queda a 1 unidad del vértice, al otro lado.', pista: 'Haz el plato más hondo y mira cómo baja el foco.' },
    ],
  };
  // Mesa 1, más rica que la idea 1: A y B se arrastran y la razón m : k es libre (de 1 a 5 cada parte), no solo
  // cinco razones fijas. Deja ver que P siempre queda del lado del extremo con el número más chico de su tramo.
  const repartoFig = (A, B, m, k) => camino(A, B, { base: cuadricula(), Pp: U.mezcla(A, B, m / (m + k)), tap: A[0] === B[0] && A[1] === B[1] ? undefined : `${m}`, tpb: A[0] === B[0] && A[1] === B[1] ? undefined : `${k}`, partes: A[0] === B[0] && A[1] === B[1] ? 0 : m + k,
    alt: `A${par(...A)} y B${par(...B)}; P divide AB en razón ${m} : ${k} y queda en ${par(...U.mezcla(A, B, m / (m + k)))}` });
  // P = A + m/(m + k) · (B − A), que es (k · A + m · B)/(m + k), y AB por Pitágoras.
  const reparto = v => ({ P: [(v.k * v.ax + v.m * v.bx) / (v.m + v.k), (v.k * v.ay + v.m * v.by) / (v.m + v.k)], AB: Math.hypot(v.bx - v.ax, v.by - v.ay) });
  // Extremos de la mesa, calculados con sus rangos: la menor fracción del camino m/(m + k) y el AB más largo.
  const REPARTO_MIN = (() => { let q = 1; for (let m = 1; m <= 5; m++) for (let k = 1; k <= 5; k++) q = Math.min(q, m / (m + k)); return q; })();
  const REPARTO_AB_MAX = Math.hypot(5 - -5, 4 - -4);
  const mesaReparto = {
    id: 'reparto-libre', titulo: 'Segmento con reparto libre', pieza: 'geo-figura',
    consigna: 'Arrastra A y B por el plano cartesiano. Cambia las partes de cada tramo. Mira hacia qué extremo se corre P y cuánto mide AB.',
    controles: [
      { id: 'ax', etiqueta: 'x de A', min: -5, max: 5, paso: 1, inicio: -4, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'ay', etiqueta: 'y de A', min: -4, max: 4, paso: 1, inicio: -3, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'bx', etiqueta: 'x de B', min: -5, max: 5, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'by', etiqueta: 'y de B', min: -4, max: 4, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'm', etiqueta: 'partes de AP', min: 1, max: 5, paso: 1, inicio: 1, unidad: '', decimales: 0, color: 'c-f' },
      { id: 'k', etiqueta: 'partes de PB', min: 1, max: 5, paso: 1, inicio: 2, unidad: '', decimales: 0 },
    ],
    dibujo: v => ({ datos: repartoFig([v.ax, v.ay], [v.bx, v.by], v.m, v.k), estado: {} }),
    // Se agarran los dos extremos; P se recalcula con la razón.
    arrastres: [
      { id: 'punto-a', etiqueta: 'extremo A',
        donde: v => enPantalla(repartoFig([v.ax, v.ay], [v.bx, v.by], v.m, v.k), [v.ax, v.ay]),
        mover: (pt, v) => { const q = alPlano(repartoFig([v.ax, v.ay], [v.bx, v.by], v.m, v.k), pt); return { ax: q[0], ay: q[1] }; } },
      { id: 'punto-b', etiqueta: 'extremo B',
        donde: v => enPantalla(repartoFig([v.ax, v.ay], [v.bx, v.by], v.m, v.k), [v.bx, v.by]),
        mover: (pt, v) => { const q = alPlano(repartoFig([v.ax, v.ay], [v.bx, v.by], v.m, v.k), pt); return { bx: q[0], by: q[1] }; } },
    ],
    lectura: v => { const R = reparto(v); return [`AP : PB = ${v.m} : ${v.k}`, SEP, RE('P'), par(...R.P), SEP, DI('AB'), ` ${Math.abs(R.AB * 100 - Math.round(R.AB * 100)) < 1e-9 ? '=' : '≈'} ${f(R.AB)}`]; },
    // Retos: se comprueban con reparto(), la misma cuenta de la lectura (la razón y Pitágoras).
    invitaciones: [
      { texto: 'Haz que P caiga justo en el origen, con A y B distintos.',
        logrado: v => { const R = reparto(v); return R.AB > 0 && Math.abs(R.P[0]) < 1e-9 && Math.abs(R.P[1]) < 1e-9; },
        bien: 'El origen reparte AB en la razón que elegiste. ¿Funciona con otra razón?' },
      { texto: 'Haz que P caiga en un cruce de la cuadrícula sin ser el punto medio.',
        logrado: v => { const R = reparto(v); return R.AB > 0 && v.m !== v.k && Number.isInteger(+R.P[0].toFixed(9)) && Number.isInteger(+R.P[1].toFixed(9)); },
        bien: 'Coordenadas enteras: cada avance de A a B se partió en partes exactas.' },
      { texto: 'Lleva P lo más cerca de A que permitan las partes.',
        logrado: v => reparto(v).AB > 0 && v.m / (v.m + v.k) === REPARTO_MIN,
        bien: 'Con 1 : 5, AP es 1 de 6 partes: P avanza solo un sexto del camino.' },
      { texto: 'Estira AB todo lo que permite la mesa.',
        logrado: v => Math.abs(reparto(v).AB - REPARTO_AB_MAX) < 1e-9,
        bien: 'De esquina a esquina: √(10² + 8²). Pitágoras con los avances.' },
    ],
  };

  // Mesa 2: junta las ideas 2 y 3. La recta pasa por A y B, los dos libres (también vertical u horizontal), y P mide
  // su distancia por la perpendicular. Ninguna idea deja mover la recta y el punto a la vez.
  const MARCO = { x: [-6, 6], y: [-5, 5] };
  const recorte = (A, B) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], dentro = q => q[0] >= MARCO.x[0] - 1e-9 && q[0] <= MARCO.x[1] + 1e-9 && q[1] >= MARCO.y[0] - 1e-9 && q[1] <= MARCO.y[1] + 1e-9;
    const ts = [];
    if (dx) for (const x of MARCO.x) ts.push((x - A[0]) / dx);
    if (dy) for (const y of MARCO.y) ts.push((y - A[1]) / dy);
    const qs = ts.map(t => [A[0] + t * dx, A[1] + t * dy]).filter(dentro).sort((u, w) => u[0] - w[0] || u[1] - w[1]);
    return [qs[0], qs[qs.length - 1]];
  };
  const rectaPunto = (A, B, Q) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    if (L === 0) return Object.assign(cuadricula(), {
      alt: `A y B coinciden en ${par(...A)}: no definen una recta`,
      puntos: [pt('A', A, { rotulo: 'A = B', lado: 225, lejos: 8 }), pt('Q', Q, { rotulo: 'P', color: 'f', lado: 135, lejos: 8 })],
    });
    const t = ((Q[0] - A[0]) * dx + (Q[1] - A[1]) * dy) / (L * L), H = [A[0] + t * dx, A[1] + t * dy], d = Math.abs(dx * (Q[1] - A[1]) - dy * (Q[0] - A[0])) / L, [e0, e1] = recorte(A, B);
    const lejos = d > 1e-9;
    return Object.assign(cuadricula(), {
      alt: `Recta por A${par(...A)} y B${par(...B)}; el punto P${par(...Q)} está a ${f(d)} de ella, medido por la perpendicular`,
      puntos: [pt('A', A, { rotulo: 'A', lado: 225, lejos: 8 }), pt('B', B, { rotulo: 'B', lado: 45, lejos: 8 }), pt('Q', Q, { rotulo: 'P', color: 'f', lado: 135, lejos: 8 }),
        pt('H', H, { color: 'f', sinPunto: !lejos }), pt('e0', e0, { sinPunto: true }), pt('e1', e1, { sinPunto: true })],
      segmentos: [{ de: 'e0', a: 'e1', grosor: 'variable' }, ...(lejos ? [{ de: 'Q', a: 'H', color: 'f', grosor: 'variable', texto: f(d) }] : [])],
      angulos: lejos ? [{ en: 'H', de: 'Q', a: U.dist(H, e1) > 0.5 ? 'e1' : 'e0', color: 'f' }] : [],
    });
  };
  // Avances de A a B, su largo y la distancia de P a la recta AB (la misma cuenta de rectaPunto).
  const medirRecta = v => { const dx = v.bx - v.ax, dy = v.by - v.ay, L = Math.hypot(dx, dy); return { dx, dy, L, d: L ? Math.abs(dx * (v.py - v.ay) - dy * (v.px - v.ax)) / L : NaN }; };
  // La mayor pendiente no vertical de la mesa: todo el alto de y en un solo paso de x.
  const RECTA_M_MAX = (4 - -4) / 1;
  const mesaRecta = {
    id: 'recta-y-punto', titulo: 'Recta y punto libres', pieza: 'geo-figura',
    consigna: 'Arrastra A y B para mover la recta, y P para alejarlo. Prueba una recta vertical y P sobre la recta.',
    controles: [
      { id: 'ax', etiqueta: 'x de A', min: -5, max: 5, paso: 1, inicio: -4, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'ay', etiqueta: 'y de A', min: -4, max: 4, paso: 1, inicio: -2, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'bx', etiqueta: 'x de B', min: -5, max: 5, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'by', etiqueta: 'y de B', min: -4, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-i' },
      { id: 'px', etiqueta: 'x de P', min: -5, max: 5, paso: 1, inicio: -1, unidad: '', decimales: 0, color: 'c-o' },
      { id: 'py', etiqueta: 'y de P', min: -4, max: 4, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: rectaPunto([v.ax, v.ay], [v.bx, v.by], [v.px, v.py]), estado: {} }),
    // Se agarran A y B (la recta) y P (el punto); la vista es fija, así que cualquier dato sirve para convertir.
    arrastres: [['punto-a', 'punto A de la recta', undefined, 'ax', 'ay'], ['punto-b', 'punto B de la recta', undefined, 'bx', 'by'], ['punto-p', 'punto P', 'c-f', 'px', 'py']].map(([id, etiqueta, color, cx, cy]) => ({
      id, etiqueta, color,
      donde: v => enPantalla(cuadricula(), [v[cx], v[cy]]),
      mover: pt => { const q = alPlano(cuadricula(), pt); return { [cx]: q[0], [cy]: q[1] }; },
    })),
    lectura: v => {
      const dx = v.bx - v.ax, dy = v.by - v.ay, L = Math.hypot(dx, dy);
      if (L === 0) return ['A y B coinciden: no hay recta'];
      const d = Math.abs(dx * (v.py - v.ay) - dy * (v.px - v.ax)) / L;
      return [dx === 0 ? `vertical, x = ${f(v.ax)}` : `m = ${frac(dy, dx)}`, SEP, { v: 'c-f', t: 'd' }, ` ${Math.abs(d * 100 - Math.round(d * 100)) < 1e-9 ? '=' : '≈'} ${f(d)}${d < 1e-9 ? ': P está en la recta' : ''}`];
    },
    // Retos: se comprueban con medirRecta(), las mismas cuentas de la lectura y del dibujo (rectaPunto).
    invitaciones: [
      { texto: 'Haz una recta vertical. ¿Qué le pasa a la pendiente?',
        logrado: v => { const R = medirRecta(v); return R.L > 0 && R.dx === 0; },
        bien: 'Δx = 0: no hay división posible. La recta es x = k, sin pendiente.' },
      { texto: 'Pon P justo a 5 de la recta.',
        logrado: v => { const R = medirRecta(v); return R.L > 0 && Math.abs(R.d - 5) < 1e-9; },
        bien: 'La distancia va por la perpendicular. ¿Encuentras otro P a 5?' },
      { texto: 'Arma la recta de mayor pendiente positiva que no sea vertical.',
        logrado: v => { const R = medirRecta(v); return R.L > 0 && R.dx !== 0 && R.dy / R.dx === RECTA_M_MAX; },
        bien: 'Sube 8 por cada 1 que avanza. Un paso más y sería vertical.' },
      { texto: 'Pon P sobre la recta, lejos de A y de B.',
        logrado: v => { const R = medirRecta(v); return R.L > 0 && R.d < 1e-9 && (v.px !== v.ax || v.py !== v.ay) && (v.px !== v.bx || v.py !== v.by); },
        bien: 'Distancia 0: P cumple la ecuación de la recta.' },
      { texto: 'Guarda dos rectas paralelas que no sean la misma.',
        logrado: (v, guardados) => { const R = medirRecta(v); return R.L > 0 && guardados.some(g => { const S = medirRecta(g); return S.L > 0
          && R.dx * S.dy - R.dy * S.dx === 0 && R.dx * (g.ay - v.ay) - R.dy * (g.ax - v.ax) !== 0; }); },
        bien: 'Misma pendiente, otro lugar: las paralelas nunca se cortan.' },
    ],
  };

  // Mesa 3: la elipse con semiejes libres. La idea 6 fija a = 5 y b = 3; aquí, si b pasa a a, los focos saltan al eje y,
  // y con a = b es una circunferencia (c = 0). El caso raro que la idea no deja probar.
  const elipseLibre = (a, b, t) => {
    const M = Math.max(a, b), c = Math.sqrt(Math.abs(a * a - b * b)), enX = a >= b, F1 = enX ? [-c, 0] : [0, -c], F2 = enX ? [c, 0] : [0, c];
    const Pp = [a * Math.cos(U.rad(t)), b * Math.sin(U.rad(t))];
    return Object.assign(cuadricula(), {
      alt: `Elipse de semiejes ${f(a)} en x y ${f(b)} en y, focos a ${f(c)} del centro${c === 0 ? ' (coinciden: es una circunferencia)' : enX ? ' sobre el eje x' : ' sobre el eje y'}; PF₁ + PF₂ = ${f(2 * M)}`,
      puntos: [pt('F1', F1, { rotulo: c === 0 ? 'F' : 'F₁', color: 'o', lado: enX ? 250 : 200, lejos: 8 }), pt('F2', F2, { rotulo: 'F₂', color: 'o', lado: enX ? 290 : 160, lejos: 8, sinPunto: c === 0, hueco: false }),
        pt('P', Pp, { rotulo: 'P', color: 'f', lado: U.grados(Math.atan2(Pp[1], Pp[0])) }), pt('A', [-a, 0], { color: 'f' }), pt('B', [0, -b], { color: 'i' })],
      curvas: [{ puntos: Array.from({ length: 73 }, (_, i) => [a * Math.cos(2 * Math.PI * i / 72), b * Math.sin(2 * Math.PI * i / 72)]), grosor: 'variable' }],
      segmentos: [{ de: 'P', a: 'F1', color: 'f', grosor: 'variable' }, ...(c === 0 ? [] : [{ de: 'P', a: 'F2', color: 'f', grosor: 'variable' }])],
    });
  };
  // Distancia centro–foco, eje de los focos y excentricidad c / (semieje mayor) de la elipse de la mesa.
  const focos = v => { const c = Math.sqrt(Math.abs(v.a * v.a - v.b * v.b)); return { c, enX: v.a >= v.b, e: c / Math.max(v.a, v.b) }; };
  // La mayor excentricidad de la mesa, buscada en la grilla de los dos semiejes.
  const ELIPSE_E_MAX = (() => { let m = 0; for (let a = 1; a <= 5.5; a += 0.5) for (let b = 1; b <= 4.5; b += 0.5) m = Math.max(m, focos({ a, b }).e); return m; })();
  const mesaElipse = {
    id: 'elipse-libre', titulo: 'Elipse con semiejes libres', pieza: 'geo-figura',
    consigna: 'Arrastra P por la curva y los vértices para cambiar a y b. Haz b mayor que a, y luego iguales.',
    controles: [
      { id: 'a', etiqueta: 'semieje en x', min: 1, max: 5.5, paso: 0.5, inicio: 5, unidad: '', decimales: 1, color: 'c-f' },
      { id: 'b', etiqueta: 'semieje en y', min: 1, max: 4.5, paso: 0.5, inicio: 3, unidad: '', decimales: 1, color: 'c-i' },
      { id: 't', etiqueta: 'P', min: 0, max: 345, paso: 15, inicio: 60, unidad: '°', decimales: 0, color: 'c-f' },
    ],
    dibujo: v => ({ datos: elipseLibre(v.a, v.b, v.t), estado: {} }),
    // Se agarran P (corre por la curva), el vértice izquierdo (mueve a) y el de abajo (mueve b): del lado opuesto al
    // inicio de P, para que las manijas no se encimen.
    arrastres: [
      { id: 'punto-p', etiqueta: 'punto P de la elipse', color: 'c-f',
        donde: v => enPantalla(cuadricula(), [v.a * Math.cos(U.rad(v.t)), v.b * Math.sin(U.rad(v.t))]),
        mover: (pt, v) => ({ t: vuelta(alPlano(cuadricula(), pt), v.a, v.b, 15) }) },
      { id: 'vertice-x', etiqueta: 'vértice en el eje x', color: 'c-f',
        donde: v => enPantalla(cuadricula(), [-v.a, 0]),
        mover: pt => ({ a: -alPlano(cuadricula(), pt)[0] }) },
      { id: 'vertice-y', etiqueta: 'vértice en el eje y', color: 'c-i',
        donde: v => enPantalla(cuadricula(), [0, -v.b]),
        mover: pt => ({ b: -alPlano(cuadricula(), pt)[1] }) },
    ],
    lectura: v => {
      const Pp = [v.a * Math.cos(U.rad(v.t)), v.b * Math.sin(U.rad(v.t))], c = Math.sqrt(Math.abs(v.a * v.a - v.b * v.b)), enX = v.a >= v.b;
      const F = enX ? [c, 0] : [0, c], s = Math.hypot(Pp[0] - F[0], Pp[1] - F[1]) + Math.hypot(Pp[0] + F[0], Pp[1] + F[1]);
      return [{ v: 'c-o', t: 'c' }, ` ${Math.abs(c * 100 - Math.round(c * 100)) < 1e-9 ? '=' : '≈'} ${f(c)}${c === 0 ? ' (circunferencia)' : enX ? ' en x' : ' en y'}`, SEP, `PF₁ + PF₂ = ${f(s)}`];
    },
    // Retos: se comprueban con focos(), la misma cuenta de la lectura (c² = a² − b² con el eje mayor que toque).
    invitaciones: [
      { texto: 'Haz que los dos focos se junten en el centro. ¿Qué curva queda?',
        logrado: v => focos(v).c === 0,
        bien: 'c = 0: todos los puntos a la misma distancia del centro. Una circunferencia.' },
      { texto: 'Arma una elipse con los focos a 3 del centro.',
        logrado: v => Math.abs(focos(v).c - 3) < 1e-9,
        bien: 'Semiejes 5 y 4: c² = 25 − 16 = 9. Se resta, no se suma.' },
      { texto: 'Haz que los focos salten al eje vertical.',
        logrado: v => focos(v).c > 0 && !focos(v).enX,
        bien: 'Los focos van siempre sobre el eje mayor, ahora el vertical.' },
      { texto: 'Arma la elipse más achatada que permite la mesa.',
        logrado: v => Math.abs(focos(v).e - ELIPSE_E_MAX) < 1e-9,
        bien: 'Excentricidad casi 1: los focos se van hacia los vértices.' },
      { texto: 'Guarda dos elipses de distinto tamaño con los mismos focos.',
        logrado: (v, guardados) => focos(v).c > 0 && guardados.some(g => g.a !== v.a && focos(g).enX === focos(v).enX && Math.abs(focos(g).c - focos(v).c) < 1e-9),
        bien: 'Mismos focos, otra suma 2a: elipses una dentro de otra.' },
    ],
  };

  // ---------- Letras, glosario e historia ----------
  const LETRAS = {
    A: 'un extremo de un segmento; en Ax + By + C = 0, el número que va con x', B: 'el otro extremo; en Ax + By + C = 0, el número que va con y', C: 'el centro de una circunferencia; en Ax + By + C = 0, el número que va solo',
    P: 'un punto que se mueve o que se busca', Q: 'otro punto que se mueve', M: 'el punto medio de un segmento', 
    x: 'dónde está un punto a lo ancho', y: 'dónde está un punto a lo alto', 'Δx': 'lo que se avanza a lo ancho', 'Δy': 'lo que se avanza a lo alto',
    d: 'una distancia', t: 'qué fracción del camino AB es AP', m: 'la pendiente de una recta', n: 'un número que falta en una ecuación',
    h: 'la x del centro o del vértice', k: 'la y del centro o del vértice', r: 'el radio de una circunferencia', p: 'la distancia del vértice al foco de una parábola',
    F: 'el foco de una parábola', V: 'el vértice de una parábola', H: 'la altura del centro de un arco', 'F₁': 'un foco de la elipse', 'F₂': 'el otro foco de la elipse',
    a: 'el semieje mayor de una elipse', b: 'el semieje menor de una elipse', c: 'la distancia del centro a un foco de la elipse; en y = H − cx², cuánto se cierra el arco', e: 'la excentricidad de una elipse: c entre a',
  };
  const GLOSARIO = [
    // Idea 1. Ninguno trae la razón 1 : 2 (la predicción).
    { termino: 'plano cartesiano', formas: ['plano cartesiano', 'planos cartesianos'], def: 'Plano con dos rectas numeradas perpendiculares, los ejes x e y; cada punto queda nombrado por un par (x; y).', simple: 'Un mapa con números a lo ancho y a lo alto.', ver: ['coordenadas'],
      ejemplos: ['(3; −2): 3 a la derecha del origen y 2 hacia abajo.', '(0; 4) está sobre el eje y.', '(−5; 0) está sobre el eje x.'] },
    { termino: 'avance', formas: ['avance', 'avances'], def: 'Lo que cambia una coordenada al ir de un punto a otro: llegada menos partida.', simple: 'Cuánto te corres de lado y cuánto subes o bajas.', ver: ['coordenadas'],
      ejemplos: ['De (1; 2) a (4; 6): 3 a lo ancho y 4 a lo alto.', 'De (5; 1) a (2; 1): −3 a lo ancho.', 'Si es negativo, se va a la izquierda o hacia abajo.'] },
    { termino: 'razón de división', formas: ['razón de división', 'razón AP : PB', 'razón AP\u00a0:\u00a0PB'], def: 'Comparación de los dos tramos en que un punto P parte al segmento AB: primero AP y después PB.', simple: 'Cuántas partes tiene cada tramo, empezando por el que sale de A.', ver: ['punto medio'],
      ejemplos: ['AP = 6 y PB = 2: razón 3 : 1.', 'Con 1 : 1, P es el punto medio.', 'Con 2 : 3, el camino tiene 5 partes.'] },
    // Idea 2. Ninguno habla de la recta vertical (la predicción).
    { termino: 'pendiente', simbolo: 'm', formas: ['pendiente', 'pendientes'], def: 'Lo que cambia y entre lo que cambia x al ir de un punto a otro de una recta.', simple: 'Cuánto sube la recta por cada paso a la derecha.', ver: ['avance'],
      ejemplos: ['De (1; 2) a (4; 8): 6 entre 3 es 2.', 'Si la recta baja, es negativa.', 'Una rampa que sube 1 m en 10 m: 1/10.'] },
    { termino: 'ecuación de la recta', formas: ['ecuación de la recta', 'ecuación de una recta'], def: 'Igualdad que cumplen todos los puntos de una recta y ningún otro.', simple: 'La condición para pertenecer a la recta.', ver: ['pendiente', 'forma general'],
      ejemplos: ['y = 2x + 1: la cumple (3; 7).', '3x + y − 7 = 0.', '(0; 0) no cumple y = 2x + 1: está fuera.'] },
    { termino: 'forma general', formas: ['forma general'], def: 'Ecuación con todos sus términos a un lado y un 0 al otro.', simple: 'Todo a la izquierda, 0 a la derecha.', ver: ['ecuación de la recta', 'completar cuadrados'],
      ejemplos: ['De una recta: 2x − y + 5 = 0.', 'De una circunferencia: x² + y² − 2x − 3 = 0.', 'y = 3x − 1 pasa a 3x − y − 1 = 0.'] },
    // Idea 3. Ninguno trae la recta ni el punto de la predicción.
    { termino: 'valor absoluto', formas: ['valor absoluto'], simbolo: '|x|', def: 'Un número sin su signo: su distancia al cero. Por eso nunca es negativo.', simple: 'El tamaño del número, sin mirar si es negativo.', ver: ['distancia a una recta'],
      ejemplos: ['|−7| = 7.', '|7| = 7.', '|0| = 0.'] },
    // Idea 4.
    { termino: 'ecuación de la circunferencia', formas: ['ecuación de la circunferencia', 'ecuación de una circunferencia'], def: 'Igualdad que dice que un punto está a la distancia r del centro (h; k).', simple: 'Pitágoras, desde el centro hasta el borde.', ver: ['radio', 'completar cuadrados'],
      ejemplos: ['Centro (0; 0) y radio 6: x² + y² = 36.', 'Centro (3; −1) y radio 7: (x − 3)² + (y + 1)² = 49.', '(6; 0) cumple x² + y² = 36: está en el borde.'] },
    { termino: 'completar cuadrados', formas: ['completar cuadrados', 'completa cuadrados', 'completan cuadrados', 'completar los cuadrados', 'completar el cuadrado'], def: 'Sumar a x² + bx el cuadrado de la mitad de b, para que quede un binomio al cuadrado.', simple: 'Agregar el número que falta para formar un cuadrado perfecto.', ver: ['forma general'],
      ejemplos: ['x² + 10x + 25 = (x + 5)².', 'x² − 8x + 16 = (x − 4)².', 'Lo que se suma a un lado se suma también al otro.'] },
    // Idea 5. Ninguno trae x² = 8y (la predicción).
    { termino: 'parábola', formas: ['parábola', 'parábolas'], def: 'Curva cuyos puntos están a igual distancia de un punto, el foco, y de una recta, la directriz.', simple: 'La forma del corte de un plato de antena.', ver: ['foco', 'directriz'],
      ejemplos: ['x² = 12y abre hacia arriba.', 'y² = 16x abre a la derecha.', 'El camino de una pelota en el aire se le parece mucho.'] },
    { termino: 'foco', formas: ['foco', 'focos'], def: 'Punto fijo que define la curva: la parábola tiene uno y la elipse, dos.', simple: 'El punto donde se juntan las señales de un plato de antena.', ver: ['parábola', 'elipse'],
      ejemplos: ['En x² = 12y es (0; 3).', 'En la elipse, las dos estacas de la cuerda.', 'Está siempre del lado de adentro de la curva.'] },
    { termino: 'directriz', formas: ['directriz'], def: 'Recta fija de la parábola: cada punto de la curva está tan lejos de ella como del foco.', simple: 'La recta con la que se compara la distancia al foco.', ver: ['parábola', 'foco'],
      ejemplos: ['En x² = 12y es y = −3.', 'En y² = 16x es x = −4.', 'La curva nunca la toca.'] },
    { termino: 'vértice de la parábola', formas: ['vértice de la parábola', 'vértice de una parábola'], def: 'Punto de la parábola más cercano a la directriz: está a la mitad entre ella y el foco.', simple: 'El fondo del plato.', ver: ['foco', 'directriz'],
      ejemplos: ['En x² = 12y es (0; 0).', 'En (x − 3)² = 12(y + 1) es (3; −1).', 'Con foco (0; 3) y directriz y = −3, es el origen.'] },
    // Idea 6. Ninguno trae la elipse 25 y 9 (la predicción).
    { termino: 'elipse', formas: ['elipse', 'elipses'], def: 'Curva cerrada: las distancias de cada punto a los dos focos suman siempre lo mismo, 2a.', simple: 'La curva que se dibuja con dos estacas y una cuerda.', ver: ['foco', 'semieje'],
      ejemplos: ['x²/100 + y²/36 = 1.', 'El borde redondo de un vaso, mirado en diagonal.', 'Con a = b es una circunferencia.'] },
    { termino: 'semieje', formas: ['semieje', 'semiejes'], def: 'Mitad de un eje de la elipse. El mayor es a y el menor, b.', simple: 'Del centro a la punta.', ver: ['ejes de la elipse'],
      ejemplos: ['En x²/100 + y²/36 = 1: a = 10 y b = 6.', 'Un jardín de 20 m de largo tiene a = 10 m.', 'El mayor puede ser horizontal o vertical.'] },
    { termino: 'ejes de la elipse', formas: ['eje mayor', 'eje menor', 'ejes de la elipse'], def: 'El segmento más largo y el más corto que cruzan la elipse por su centro; miden 2a y 2b.', simple: 'El largo y el ancho de la elipse.', ver: ['semieje', 'foco'],
      ejemplos: ['Con a = 10 y b = 6, miden 20 y 12.', 'En x²/16 + y²/49 = 1, el mayor es vertical.', 'Los focos están siempre en el mayor.'] },
    { termino: 'excentricidad', formas: ['excentricidad', 'excentricidades'], simbolo: 'e', def: 'Cociente entre la distancia del centro a un foco y el semieje mayor: c/a.', simple: 'Qué tan alargada es la elipse.', ver: ['elipse', 'semieje'],
      ejemplos: ['Con c = 2 y a = 8: 1/4.', 'Cerca de 0: casi una circunferencia.', 'Cerca de 1: muy alargada.'] },
  ];
  const HISTORIA = {
    texto: 'En 1637, René Descartes publicó La Géométrie, donde problemas de rectas y curvas se resolvían con operaciones algebraicas. Una condición sobre distancias o posiciones podía escribirse como ecuación y estudiarse con álgebra. Su notación era distinta de la escolar de hoy, pero la idea de unir figura y ecuación cambió la geometría.',
    pregunta: '¿Cómo se vuelve ecuación una condición sobre distancias?',
    fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «René Descartes», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Descartes/' },
  };
  const IDEAS = [divIdea, rectaIdea, distIdea, circIdea, parIdea, elIdea];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo ni de la predicción de su idea, y los cuatro
  // primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (reglas 8 y 15; resuelve-repite).
  // Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 y la variante no cambian).
  // Una ecuación metida en una oración no se parte entre dos renglones: los espacios de sus signos no se cortan.
  const JUNTO = / ([=+−·±≈:]) /g, DURO = '\u00a0', FUERA = new Set(['ecuacion', 'alt', 'dibujo', 'figura', 'revelar', 'pieza', 'id', '_v']);
  function junta(o) {
    if (typeof o === 'string') return o.replace(JUNTO, `${DURO}$1${DURO}`).replace(JUNTO, `${DURO}$1${DURO}`).replace(/(\d) (%|m|km|cm|mm)(?![A-Za-zÀ-ÿ])/g, `$1${DURO}$2`)
      .replace(/\(([^() ;]{1,7}); (?=[^() ;]{1,7}\))/g, `($1;${DURO}`);   // la cifra con su unidad y las dos coordenadas de un punto
    if (Array.isArray(o)) return o.map(junta);
    if (!o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) if (!FUERA.has(k) && typeof o[k] !== 'function') o[k] = junta(o[k]);
    return o;
  }
  const normal = t => plano(t).replace(/\s+/g, ' ').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j), t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }

  for (const idea of IDEAS) {
    junta(idea);
    for (const m of ['ahoraTu', 'resuelve']) { const g = idea[m].generar; idea[m].generar = s => junta(g(s)); }
  }

  return {
    unidad: 'geometria.geometria-analitica',
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/geo-lugar.js', '/nucleo/analitica3d.js', '/nucleo/kit/piezas/geo-analitica-3d.js', '/app/sala/holo-plano.js', '/contenido/escenas/geometria/geometria-analitica.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: la mesa 3D de los lugares (Mesa 7) y tres mesas en el plano; mismos ids, controles y valores de antes.
    laboratorio: [mesaLugares, mesaReparto, mesaRecta, mesaElipse],
    // Aquí la cuerda es una soga, el vértice es el de la parábola y la altura puede ser la de un arco: no son los términos de Circunferencia, Segmentos y Triángulos.
    glosarioSin: ['cuerda', 'vértice', 'altura'],
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'lugares-3d': ['distancia-y-division', 'pendiente-y-recta', 'circunferencia', 'parabola'],
      'reparto-libre': ['distancia-y-division'],
      'recta-y-punto': ['distancia-punto-recta'],
      'elipse-libre': ['elipse'],
    },
    ideas: IDEAS,
  };
});
