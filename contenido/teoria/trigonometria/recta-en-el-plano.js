/*
 * Teoría interactiva de «Plano cartesiano y la recta» (trigonometria.recta-en-el-plano). Contrato: docs/teoria.md; molde:
 * docs/molde-unidad.md. Rehecha el 23 dic 2026 (tanda B3; docs/tanda-b3/propuesta-recta-en-el-plano.md). Conserva los seis ids, las
 * cuatro mesas y los controles de sus juegos. Dos Predice son otras (pendiente y paralelas-perpendiculares): el avance
 * viejo se trata en REHECHAS_E6 de nucleo/avance.js.
 *
 * Reparto con geometria.geometria-analitica (la vecina): allá están la fracción del camino, la pendiente como avance y la
 * distancia a una recta desde cero. Aquí van los pesos cruzados, el baricentro, el área por determinante, la inclinación
 * (m = tan θ), las formas de la ecuación, las paralelas y perpendiculares y el ángulo entre dos rectas.
 *
 * Colores del curso: turquesa (i) lo horizontal (x, Δx), naranja (o) lo vertical (y, Δy), carmín (h) los ángulos y violeta
 * (f) lo que se halla (d, m, el área, M, P, G). Las rectas y los triángulos van en tinta.
 *
 * Errores: PEND-ORIGEN-CERO y los de signo y coeficiente se apoyan en Birgin (2012), docs/investigacion/etapa20/; los demás
 * códigos son hipótesis de distractor, sin medir. Cada código nombra un solo error (auditoría del 23 dic): el que solo da el
 * avance sin sumarlo al punto de partida es SOLO-AVANCE en todas las ideas, y la práctica usa los mismos nombres.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../nucleo/kit/piezas/geo-figura.js'), () => require('../../../nucleo/recta3d.js'))
    : fabrica(root.Kit, root.Kit.piezas['geo-figura'], () => root.Recta3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, G, recta3d) {
  'use strict';
  const GF = 'geo-figura';
  const U = G.util;
  const f = (n, d = 2) => Kit.formatear(n, d);

  // ---------- Colores: un color fijo por magnitud ----------
  const COLORES = { 'lo horizontal': 'i', 'lo vertical': 'o', 'ángulo': 'h', 'lo pedido': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const HO = ficha('lo horizontal'), VE = ficha('lo vertical'), AG = ficha('ángulo'), RE = ficha('lo pedido');
  // C('…') y EC('…') → partes de nucleo/ecuacion.js: √( ) con su techo, {a¦b} como fracción, cada letra con su color. En la
  // prosa se colorean Δx, Δy, θ y la x y la y de una ecuación (no la «y» que une).
  const BASE = '√\\(((?:[^()]|\\([^()]*\\))+)\\)|\\{((?:[^{}¦]|\\{[^{}]*\\})+)¦([^{}¦]+)\\}';
  const NL = '(?<![A-Za-zÀ-ÿ])', NR = '(?![A-Za-zÀ-ÿ])';
  const PROSA = new RegExp(`${BASE}|(Δx[₁₂]?|Δy[₁₂]?|θ[₁₂]?|${NL}x${NR}|${NL}y(?=\\)| [=+−] )|(?<=\\d|[(+−=] ?)y${NR}|(?<=${NL}(?:la|las|con|Con) )y${NR}|(?<=${NL}eje )y(?![A-Za-zÀ-ÿ]| \\d| a | el | la )|(?<![A-Za-zÀ-ÿ]|\\d )y(?= (?:vale|sube|baja)${NR}))`, 'g');
  const ECUACION = new RegExp(`${BASE}|(Δx[₁₂]?|Δy[₁₂]?|θ[₁₂]?|(?<!\\d |[A-Za-zÀ-ÿ])m[₁₂]?(?![A-WYZa-wyzÀ-ÿ])|${NL}[dMGP]${NR}|${NL}Área${NR}|(?<=[ABCm]|${NL})[xy][₁₂]?${NR})`, 'g');
  const colorDe = t => (/^(Δx|x)/.test(t) ? HO : /^(Δy|y)/.test(t) ? VE : /^θ/.test(t) ? AG : RE);
  function parte(t, patron) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(patron)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      out.push(m[1] !== undefined ? { raiz: parte(m[1], patron) } : m[2] !== undefined ? { frac: [parte(m[2], patron), parte(m[3], patron)] } : colorDe(m[4])(m[4]));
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
  const gru = t => (/ /.test(t) ? `(${t})` : t);                                      // «(x − 2)», pero «x» solo
  const frac = (p, q) => { const g = mcd(p, q) || 1, s = q < 0 ? -1 : 1, a = s * p / g, b = s * q / g; return b === 1 ? f(a) : `${f(a)}/${f(b)}`; };
  const uno = (v, l) => (Math.abs(v) === 1 ? l : `${f(Math.abs(v))}${l}`);            // «3x», «x»
  // Ax + By + C = 0 con sus signos.
  const recta = (A, B, D) => {
    const l = []; if (A) l.push(`${A < 0 ? '−' : ''}${uno(A, 'x')}`);
    if (B) l.push(l.length ? `${B < 0 ? '−' : '+'} ${uno(B, 'y')}` : `${B < 0 ? '−' : ''}${uno(B, 'y')}`);
    return `${l.join(' ')}${mas(D)} = 0`;
  };
  // √n simplificada: «5», «3√2».
  function raiz(n) { let k = 1, r = n; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; r = n / (i * i); break; } return r === 1 ? f(k) : `${k === 1 ? '' : k}√${r}`; }
  // y = mx + b con sus signos; m puede ser una fracción p/q.
  const ecRecta = (p, q, b) => { const t = frac(p, q); return p === 0 ? `y = ${f(b)}` : `y = ${t === '1' ? '' : t === '−1' ? '−' : /\//.test(t) ? `${t.replace(/(−?)(\d+)\/(\d+)/, '$1($2/$3)')}` : t}x${mas(b)}`; };
  // La ecuación general con enteros y el primer coeficiente positivo.
  function general(A, B, D) { const g = mcd(mcd(A, B), D) || 1, s = A < 0 || (A === 0 && B < 0) ? -1 : 1; return recta(s * A / g, s * B / g, s * D / g); }
  const det = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);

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
  // alt(correcta, lugar, […cuatro]): las cinco alternativas del nivel 3 con la correcta en el lugar pedido (0 = A).
  const alt = (c, k, o) => { const l = o.slice(); l.splice(k, 0, c); return l; };

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    dist: 'Distancia: la raíz de la suma de los cuadrados de Δx y Δy',
    delta: 'Δx y Δy: coordenada de llegada menos coordenada de partida',
    medio: 'Punto medio: la mitad de la suma de las x, y la mitad de la suma de las y',
    razon: 'AP : PB compara los dos tramos en ese orden',
    pesos: 'Con AP : PB = p : q, x de P: (q · x de A + p · x de B) ÷ (p + q); la y, igual',
    eje: 'En el eje y, x vale 0; en el eje x, y vale 0',
    diag: 'Las diagonales de un paralelogramo se cortan en su punto medio',
    bari: 'Baricentro: la suma de las x entre 3, y la suma de las y entre 3',
    area: 'Área: la mitad del valor absoluto de Δx₁ · Δy₂ − Δx₂ · Δy₁, con dos lados del mismo vértice',
    abs: '|−7| = 7 y |7| = 7: el valor absoluto quita el signo',
    linea: 'Tres puntos en línea forman un triángulo de área 0',
    pend: 'Pendiente: m = Δy ÷ Δx',
    tan: 'La pendiente es la tangente de la inclinación: m = tan θ',
    supl: 'tan(180° − α) = −tan α',
    notables: 'tan 30° = √3/3, tan 45° = 1, tan 60° = √3',
    t37: 'tan 37° ≈ 3/4 y tan 53° ≈ 4/3',
    pp: 'La recta que pasa por (1; 3) con pendiente 2 cumple y − 3 = 2(x − 1)',
    mb: 'En y = mx + b, m es la pendiente y b, el corte con el eje y',
    para: 'Dos rectas paralelas tienen la misma pendiente',
    perp: 'Las pendientes de dos rectas perpendiculares, multiplicadas, dan −1',
    dpr: 'Distancia de un punto a Ax + By + C = 0: |Ax + By + C| entre √(A² + B²)',
    ext: 'En un triángulo, un ángulo exterior es la suma de los dos interiores que no lo tocan',
  };

  // ---------- Figuras ----------
  // Un segmento con texto puede decir hacia dónde va su letra (hacia: [a la derecha, arriba]); geo-figura solo sabe
  // «lejos del centro» (lado 1) o «cerca» (lado −1), y el centro es el promedio de los puntos.
  function orienta(d) {
    const N = d.puntos.length, cx = d.puntos.reduce((s, p) => s + p.x, 0) / N, cy = d.puntos.reduce((s, p) => s + p.y, 0) / N, P0 = id => d.puntos.find(p => p.id === id);
    for (const s of d.segmentos) if (s.hacia) {
      const a = P0(s.de), b = P0(s.a), n = [-(b.y - a.y), b.x - a.x], v = [(a.x + b.x) / 2 - cx, (a.y + b.y) / 2 - cy], lejos = n[0] * v[0] + n[1] * v[1] > 1e-9 ? 1 : -1, pide = n[0] * s.hacia[0] + n[1] * s.hacia[1] >= 0 ? 1 : -1;
      s.lado = lejos === pide ? 1 : -1; delete s.hacia;
    }
    return d;
  }
  // Un rótulo largo, como «P(8; 4)», se aleja lo que mide para no tapar su punto (geo-figura lo centra a 15 px).
  function aparte(o) {
    const n = String(o.rotulo || '').length; if (n < 4 || o.lejos !== undefined || o.lado === undefined) return {};
    const a = o.lado * Math.PI / 180, dl = Math.min((4.3 * n + 7) / Math.max(1e-6, Math.abs(Math.cos(a))), 16 / Math.max(1e-6, Math.abs(Math.sin(a))));
    return { lejos: Math.max(0, Math.round(dl - 15)) };
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1] }, o, o.lejos === undefined ? aparte(o) : {});
  // En «Juega», la letra de un punto que se arrastra se aparta para que la manija no la tape.
  const manija = (d, ...ids) => Object.assign(d, { puntos: d.puntos.map(p => (ids.includes(p.id) ? Object.assign({}, p, { lejos: 8 + (p.lejos || 0) }) : p)) });
  const mudo = (id, p, o = {}) => pt(id, p, Object.assign({ sinPunto: true }, o));
  const cuadricula = (x = [-6, 6], y = [-5, 5]) => ({ vista: { x, y }, cuadricula: { paso: 1 }, ejes: true });
  const FIG = datos => ({ pieza: GF, datos, estado: {} });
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

  // ---------- Idea 1: la distancia es una hipotenusa ----------
  // Cambia: B · Permanece: A(1; 1) · Progresa: el triángulo de Δx y Δy · Se reserva: puntos en cuadrantes distintos (la
  // predicción) · Debe verse: d es la hipotenusa, más larga que cada cateto y más corta que los dos juntos.
  // avances(A, B): los dos catetos y la hipotenusa. o.dx, o.dy, o.d: rótulos; o.c: desde qué corte sale cada uno.
  function avances(A, B, o = {}) {
    const Q = [B[0], A[1]], hor = Math.sign(B[0] - A[0]) || 1, ver = Math.sign(B[1] - A[1]) || 1, c = o.c || {}, plana = A[1] === B[1], tiesa = A[0] === B[0];
    return orienta(Object.assign({}, o.base || marco([A, B]), { alt: o.alt || `De A${par(...A)} a B${par(...B)} hay un avance horizontal de ${f(B[0] - A[0])} y uno vertical de ${f(B[1] - A[1])}`,
      puntos: [pt('A', A, { rotulo: o.A || 'A', lado: o.ladoA === undefined ? (hor > 0 ? 200 : -20) : o.ladoA }), pt('B', B, { rotulo: o.B || 'B', lado: o.ladoB === undefined ? (hor > 0 ? 20 : 160) : o.ladoB }), mudo('Q', Q)],
      segmentos: [...(plana ? [] : [{ de: 'Q', a: 'B', color: 'o', grosor: 'variable', discontinua: true, texto: o.dy, hacia: [hor, 0], desde: c.y }]), ...(tiesa ? [] : [{ de: 'A', a: 'Q', color: 'i', grosor: 'variable', discontinua: true, texto: o.dx, hacia: [0, -ver], desde: c.x }]),
        { de: 'A', a: 'B', color: 'f', grosor: 'variable', texto: o.d, hacia: [-hor, ver], desde: c.d }],
      angulos: plana || tiesa ? [] : [{ en: 'Q', de: 'A', a: 'B', desde: c.y }] }));
  }
  const PITAG = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  const CTX_DIST = [['Un mapa cuadriculado marca la plaza A', 'y el mercado B', 'cuadras'], ['En un plano de obra, una columna está en A', 'y otra en B', 'm'], ['Un explorador marca el campamento A', 'y el manantial B', 'km'], ['Dos antenas están en A', 'y en B', 'km'], ['En una pantalla, una tecla está en A', 'y otra en B', 'cm']];
  function casoSignos(r) {
    const c = CTX_DIST[r.variante], [p, q] = r.uno([[2, 4], [3, 3], [2, 6], [4, 6], [1, 7], [3, 6], [4, 8], [5, 5], [6, 8], [8, 6], [5, 12], [3, 9]]), A = [-r.ent(1, p), r.ent(1, q)], B = [A[0] + p, A[1] - q];
    if (B[0] <= 0 || B[1] >= 0) return null;
    const p2 = Math.abs(B[0] + A[0]), q2 = Math.abs(B[1] + A[1]), u = t => `${t} ${c[2]}`, d = p * p + q * q;
    return { pregunta: `${c[0]}${par(...A)} ${c[1]}${par(...B)}, con las coordenadas en ${c[2]}. ¿Cuánto mide la distancia en línea recta entre A y B?`, datos: [DD.dist, DD.delta],
      ops: opciones(u(raiz(d)),
        p2 || q2 ? mal('signo', u(raiz(p2 * p2 + q2 * q2)), 'DIST-SIGNO', 'usar Pitágoras', `al restar se perdió un signo: ${f(B[0])} − (${f(A[0])}) es ${f(p)}, no ${f(B[0] + A[0])}`) : null,
        mal('suma', u(f(p + q)), 'DIST-SUMA', `hallar los dos catetos, ${f(p)} y ${f(q)}`, 'sumarlos da el camino en escalera, no la línea recta'),
        mal('sin-raiz', u(f(d)), 'DIST-SIN-RAIZ', 'sumar los cuadrados de los catetos', 'falta sacar la raíz cuadrada'),
        mal('uno', u(f(Math.max(p, q))), 'DIST-UN-CATETO', 'hallar un cateto', 'falta contar el otro')),
      sol: ['Se restan las coordenadas con su signo y se usa Pitágoras.', `Δx = ${f(B[0])} − (${f(A[0])}) = ${f(p)}`, `Δy = ${f(B[1])} − ${f(A[1])} = ${f(-q)}`, `d = √(${f(p)}² + (${f(-q)})²) = ${raiz(d)}`],
      dib: FIG(avances(A, B, { dx: f(p), dy: f(q) })),
      pasos: [P('pide', 'Piden el largo del segmento AB.'), P('datos', 'Resto las coordenadas de A a las de B. Una coordenada negativa entra a la resta con su signo, entre paréntesis.', `Δx = ${f(B[0])} − (${f(A[0])}) = ${f(p)}`, `Δy = ${f(B[1])} − ${f(A[1])} = ${f(-q)}`),
        P('regla', 'Los dos avances son los catetos de un triángulo rectángulo y la distancia es la hipotenusa.', 'd = √(Δx² + Δy²)'), P('cuentas', 'El cuadrado de un número negativo es positivo.', `d = √(${f(p * p)} + ${f(q * q)}) = √(${f(d)})${raiz(d) === `√${d}` ? '' : ` = ${raiz(d)}`}`),
        P('sentido', `La distancia tiene que ser mayor que el cateto ${f(Math.max(p, q))} y menor que ${f(p + q)}, la suma de los dos. Lo es.`)],
      resp: RE(u(raiz(d))), _v: { tipo: 'signos', A, B } };
  }
  function casoFaltante(r) {
    const [p, q, d] = r.uno(PITAG), A = [r.ent(-6, 6), r.ent(-5, 5)], c = A[1] + r.signo() * q, n = A[0] + p;
    return { pregunta: `El punto B(n; ${f(c)}) está a ${f(d)} unidades de A${par(...A)}, y n es mayor que ${f(A[0])}. ¿Cuánto vale n?`, datos: [DD.dist],
      ops: opciones(f(n),
        mal('izquierda', f(A[0] - p), 'DIST-SIGNO', `hallar que el cateto horizontal mide ${f(p)}`, `se restó desde A, y n tiene que ser mayor que ${f(A[0])}`),
        mal('sin-a', f(p), 'SOLO-AVANCE', 'hallar el cateto horizontal', 'eso es lo que se avanza, y falta sumarlo a la x de A'),
        mal('todo', f(A[0] + d), 'DIST-HIP-CATETO', 'sumar desde la x de A', `se sumó la distancia completa, ${f(d)}, en lugar del cateto horizontal`),
        mal('resta', f(A[0] + d - q), 'DIST-RESTA', 'separar el cateto vertical', 'los catetos y la hipotenusa se relacionan por sus cuadrados, no por una resta')),
      sol: ['El cateto horizontal sale de Pitágoras y se suma a la x de A.', `Δx = √(${f(d)}² − ${f(q)}²) = ${f(p)}`, `n = ${f(A[0])} + ${f(p)} = ${f(n)}`],
      dib: FIG(avances(A, [n, c], { dx: f(p), dy: f(q), d: f(d) })),
      pasos: [P('pide', 'Piden la x de B. Se conoce la hipotenusa, que es la distancia, y falta un cateto.'), P('datos', 'El cateto vertical sale de las y.', `Δy = ${f(c)} − ${pz(A[1])} = ${f(c - A[1])}`),
        P('regla', 'En un triángulo rectángulo, un cateto al cuadrado es la hipotenusa al cuadrado menos el otro cateto al cuadrado.', 'Δx² = d² − Δy²'), P('cuentas', 'B está a la derecha de A, así que el avance horizontal es positivo.', `Δx = √(${f(d * d)} − ${f(q * q)}) = ${f(p)}`, `n = ${f(A[0])} + ${f(p)} = ${f(n)}`),
        P('sentido', `Compruebo: los catetos ${f(p)} y ${f(q)} tienen por hipotenusa ${f(d)}, la distancia que dieron.`)],
      resp: RE(f(n)), _v: { tipo: 'faltante', A, c, d } };
  }
  const RUTAS = [['Un mototaxi va en línea recta de A', 'km'], ['Un perro corre en línea recta de A', 'm'], ['Un cable va tenso de A', 'm'], ['Una lancha va en línea recta de A', 'km'], ['Un robot avanza en línea recta de A', 'cm']];
  function casoCamino(r) {
    const c = RUTAS[r.variante], [p, q, d] = r.uno(PITAG), [s, t, e] = r.uno(PITAG), A = [r.ent(-5, 3), r.ent(-5, 3)], B = [A[0] + p, A[1] + q], D = [B[0] + s, B[1] - t];
    if (p === s && q === t) return null;
    const u = v => `${v} ${c[1]}`, dir = (p + s) ** 2 + (q - t) ** 2;
    return { pregunta: `${c[0]}${par(...A)} a B${par(...B)} y después de B a C${par(...D)}, con las coordenadas en ${c[1]}. ¿Cuánto mide el recorrido completo?`, datos: [DD.dist],
      ops: opciones(u(f(d + e)),
        mal('directo', u(raiz(dir)), 'DIST-DIRECTO', 'usar Pitágoras', 'eso mide de A a C en línea recta, sin pasar por B'),
        mal('avances', u(f(p + q + s + t)), 'DIST-SUMA', 'separar los dos tramos', 'en cada uno se sumaron los catetos en lugar de hallar la hipotenusa'),
        mal('primero', u(f(d)), 'DIST-UN-TRAMO', 'hallar el tramo AB', 'falta sumar el tramo BC'),
        mal('segundo', u(f(e)), 'DIST-UN-TRAMO', 'hallar el tramo BC', 'falta sumar el tramo AB')),
      sol: ['Se halla cada tramo por separado y se suman.', `AB = √(${f(p)}² + ${f(q)}²) = ${f(d)}`, `BC = √(${f(s)}² + ${f(t)}²) = ${f(e)}`, `${f(d)} + ${f(e)} = ${f(d + e)}`],
      dib: FIG(Object.assign(marco([A, B, D]), { alt: `Recorrido de A a B y de B a C: tramos de ${f(d)} y ${f(e)}`, puntos: [pt('A', A, { rotulo: 'A', lado: 200 }), pt('B', B, { rotulo: 'B', lado: 90 }), pt('C', D, { rotulo: 'C', lado: -20 })], segmentos: [{ de: 'A', a: 'B', color: 'f', grosor: 'variable', texto: f(d) }, { de: 'B', a: 'C', color: 'f', grosor: 'variable', texto: f(e) }] })),
      pasos: [P('pide', 'Piden el largo de un recorrido con dos tramos rectos.'), P('datos', 'Hallo los catetos de cada tramo. Aquí importa su tamaño, no su signo.', `AB: ${f(p)} y ${f(q)}`, `BC: ${f(s)} y ${f(t)}`),
        P('regla', 'Cada tramo es la hipotenusa de su triángulo.', `AB = √(${f(p * p)} + ${f(q * q)}) = ${f(d)}`, `BC = √(${f(s * s)} + ${f(t * t)}) = ${f(e)}`), P('cuentas', 'El recorrido es la suma de los dos tramos.', `${f(d)} + ${f(e)} = ${f(d + e)}`),
        P('sentido', 'Pasar por B alarga el camino: el recorrido mide más que ir directo de A a C.')],
      resp: RE(u(f(d + e))), _v: { tipo: 'camino', A, B, D } };
  }
  const TIPOS1 = [casoSignos, casoFaltante, casoCamino];
  const EJEMPLOS_1 = [
    ej(1, 'Del poste al árbol', 'Un poste está en A(1; 1) y un árbol, en B(6; 13), con las coordenadas en m. ¿Qué distancia los separa?', [DD.dist, NO_ESC], [['Los catetos miden 6 − 1 = 5 y 13 − 1 = 12.', 'd = √(5² + 12²) = 13']], RE('13 m'),
      { figura: FIG(avances([0, 0], [6, 4], { base: { vista: { x: [-1, 7], y: [-1, 5] } }, dx: '', dy: '', d: '?', alt: 'Esquema: el segmento AB y sus dos catetos, uno horizontal y otro vertical' })) }),
    ej(1, 'Uno encima del otro', '¿Cuál es la distancia entre (3; −4) y (3; 5)?', [DD.dist], [['Los dos puntos tienen x = 3: solo hay avance vertical.', '5 − (−4) = 9']], RE('9')),
    ej(1, 'Desde el origen', '¿A qué distancia del origen está el punto (−8; 6)?', [DD.dist], [['El origen es (0; 0), así que los catetos miden 8 y 6.', 'd = √((−8)² + 6²) = 10']], RE('10')),
    ej(1, 'Restar un negativo', '¿Cuánto mide el avance horizontal, Δx, de (−3; 2) a (5; 7)?', [DD.delta], [['Es la x de llegada menos la de partida. Restar −3 es lo mismo que sumar 3.', 'Δx = 5 − (−3) = 8']], RE('8')),
    ej(1, 'Un avance que baja', '¿Cuánto vale el avance vertical, Δy, de (1; 6) a (4; −2)?', [DD.delta], [['El resultado es negativo porque se baja.', 'Δy = −2 − 6 = −8']], RE('−8')),
    ej(2, 'Una distancia con raíz', '¿Cuál es la distancia entre (−1; 2) y (3; −2)?', [DD.dist], [['Se hallan los avances, con su signo.', 'Δx = 3 − (−1) = 4', 'Δy = −2 − 2 = −4'], ['La raíz se simplifica: 32 es 16 por 2.', 'd = √(16 + 16) = 4√2']], RE('4√2')),
    ej(2, 'El radio de una rueda', 'El centro de una rueda está en (2; 3) y pasa por (7; −9). ¿Cuánto mide su radio?', [DD.dist], [['El radio va del centro a un punto del borde.', 'Δx = 7 − 2 = 5', 'Δy = −9 − 3 = −12'], ['Se usa Pitágoras.', 'd = √(25 + 144) = 13']], RE('13')),
    ej(2, 'La diagonal de un patio', 'Dos esquinas opuestas de un patio rectangular están en (−4; −1) y (11; 7), en m. ¿Cuánto mide su diagonal?', [DD.dist], [['Los lados del patio son los dos avances.', 'Δx = 11 − (−4) = 15', 'Δy = 7 − (−1) = 8'], ['La diagonal es la hipotenusa.', 'd = √(225 + 64) = 17']], RE('17 m')),
    ej(2, 'Falta una altura', 'El punto (4; n) está a 5 unidades de (1; 2), más arriba que él. ¿Cuánto vale n?', [DD.dist], [['El cateto horizontal mide 3, así que el vertical sale de Pitágoras.', '√(5² − 3²) = 4'], ['El punto está más arriba: se suma.', 'n = 2 + 4 = 6']], RE('6')),
    ej(2, '¿Cuál está más lejos?', '¿Qué punto está más lejos del origen, (6; 7) o (−9; 2)?', [DD.dist], [['Se comparan los cuadrados de las distancias.', '6² + 7² = 85', '(−9)² + 2² = 85'], ['Salen iguales: ninguno está más lejos.', 'd = √(85)']], RE('están a la misma distancia')),
    ej(3, 'La cerca del corral', 'Un corral triangular tiene sus esquinas en (−2; 1), (2; 4) y (10; −2), en m. ¿Cuántos metros mide el cerco de los dos lados que salen de (2; 4)?', [DD.dist], [['El lado que llega a (−2; 1) tiene catetos 4 y 3; el que llega a (10; −2), 8 y 6.', '√(4² + 3²) = 5', '√(8² + 6²) = 10', '5 + 10 = 15'],
      ['El 21 suma los catetos, 4 + 3 + 8 + 6. El 5 y el 10 son un solo lado cada uno, y el 125 suma los cuadrados sin sacar las raíces.']], RE('15 m'), { alt: alt('15 m', 1, ['21 m', '5 m', '10 m', '125 m']) }),
    ej(3, '¿Qué triángulo es?', 'Los vértices de un triángulo están en (0; 0), (4; 2) y (1; 3). ¿Qué clase de triángulo es?', [DD.dist], [['Se hallan los cuadrados de los tres lados.', '4² + 2² = 20', '1² + 3² = 10', '3² + 1² = 10'], ['Hay dos lados iguales, así que es isósceles, y no equilátero ni escaleno. Como 10 + 10 = 20, también es rectángulo.'],
      ['Por eso no basta «rectángulo escaleno», y «obtusángulo» pediría que 20 fuera mayor que 10 + 10.']], RE('rectángulo isósceles'), { alt: alt('rectángulo isósceles', 3, ['equilátero', 'escaleno', 'rectángulo escaleno', 'obtusángulo']) }),
    ej(3, 'Dos lugares posibles', 'El punto (n; 5) está a 10 unidades de (3; −1). ¿Cuánto suman los dos valores posibles de n?', [DD.dist], [['El cateto vertical mide 6, así que el horizontal mide 8.', '√(10² − 6²) = 8'], ['El punto puede estar a la derecha o a la izquierda de x = 3.', '3 + 8 = 11', '3 − 8 = −5', '11 + (−5) = 6'],
      ['El 11 y el −5 son un solo valor cada uno. El 16 los suma sin el signo, y el 8 es el cateto.']], RE('6'), { alt: alt('6', 0, ['11', '−5', '16', '8']) }),
    ej(3, 'La misma distancia a dos puntos', 'Un punto del eje y está a la misma distancia de (4; 1) y de (2; 7). ¿Cuál es ese punto?', [DD.dist, DD.eje], [['El punto es (0; n). Los cuadrados de sus distancias son iguales.', '16 + (n − 1)² = 4 + (n − 7)²'], ['Se desarrolla, y n² se va.', '17 − 2n = 53 − 14n', '12n = 36', 'n = 3'],
      ['El (3; 4) es el punto medio y no está en el eje y; el (0; 4) copia su altura. El (3; 0) está en el otro eje, y en (0; 5) los cuadrados son 32 y 8.']], RE('(0; 3)'), { alt: alt('(0; 3)', 4, ['(3; 4)', '(0; 4)', '(3; 0)', '(0; 5)']) }),
    ej(3, 'El lado de un cuadrado', 'Dos vértices opuestos de un cuadrado están en (−1; 2) y (5; 8). ¿Cuánto mide su lado?', [DD.dist, 'La diagonal de un cuadrado mide su lado por √2'], [['La distancia entre los vértices opuestos es la diagonal.', '√(6² + 6²) = 6√2'], ['El lado es la diagonal entre √2.', '{6√2¦√2} = 6'],
      ['El 6√2 es la diagonal, y el 12, la suma de los avances. El 3√2 es media diagonal, y el 36 es el área.']], RE('6'), { alt: alt('6', 2, ['6√2', '12', '3√2', '36']) }),
  ];
  // «En el mundo» 1. Ley 30428 (SINIA, abierto el 23 dic 2026): «sobre la base de una cuadrícula de un kilómetro de lado,
  // equivalente a 100 hectáreas».
  const MUNDO_1 = {
    hecho: 'El Perú está cuadriculado para repartir las minas',
    parrafos: ['Una concesión minera no se pide con una cerca ni con un dibujo. Una ley peruana divide el territorio en cuadrículas de un kilómetro de lado, y cada una ocupa 100 hectáreas. Los vértices de las concesiones se escriben con coordenadas en metros, como los puntos de un plano.',
      'Con esas coordenadas nadie tiene que ir al cerro con una cinta para saber cuánto mide un borde: basta restar. Entre dos esquinas opuestas también se puede, porque los dos avances son catetos y la distancia es la hipotenusa.'],
    pregunta: { texto: 'Dos esquinas opuestas de una cuadrícula están en (300 000; 8 500 000) y (301 000; 8 501 000), en metros. ¿Cuánto las separa, más o menos?',
      opciones: [{ id: 'c', texto: '1414 m', correcta: true },
        { id: 'suma', texto: '2000 m', error: 'DIST-SUMA', siFuera: 'Bien hallar los dos avances, de 1000 m cada uno. Pero sumarlos mide el camino por los bordes, y se pide la línea recta.' },
        { id: 'lado', texto: '1000 m', error: 'DIST-UN-CATETO', siFuera: 'Bien restar las coordenadas. Pero 1000 m es un lado de la cuadrícula, y dos esquinas opuestas están más lejos.' }],
      porque: 'Los dos catetos miden 1000 m, así que la diagonal mide 1000√2, que son unos 1414 m.' },
    fuente: 'Congreso de la República, Ley 30428, que oficializa el Sistema de Cuadrículas Mineras (SINIA, Ministerio del Ambiente).',
    voz: 'La próxima vez que veas un mapa minero, busca los cuadrados.',
  };
  const jDist = v => manija(avances([1, 1], [v.x, v.y], { base: cuadricula([-1, 7.5], [-1, 7.5]), dx: 'Δx', dy: 'Δy', d: 'd', B: 'B', alt: `A(1; 1) y B${par(v.x, v.y)}: catetos de ${f(v.x - 1)} y ${f(v.y - 1)}` }), 'B');
  const distancia = {
    id: 'distancia',
    titulo: 'La distancia es una hipotenusa',
    pregunta: '¿Cómo se mide la distancia entre dos puntos sin usar una regla?',
    temas: ['Distancia entre dos puntos'],
    pieza: GF,
    aprendizaje: 'La distancia entre dos puntos es la hipotenusa del triángulo que forman la resta de las x y la resta de las y.',
    actividad: 'Mover un punto por la cuadrícula y ver el triángulo rectángulo que forma con otro.',
    lee: { tarjetas: [
      { titulo: 'Un mapa con cuadrícula', texto: 'El plano cartesiano funciona como un mapa cuadriculado. Cada punto se ubica con dos números, (x; y): el primero dice cuánto va a la derecha del origen y el segundo, cuánto sube. Si el punto está a la izquierda o abajo, ese número es negativo.' },
      { titulo: 'Restar coordenadas', texto: 'Para ir de A a B se avanza en horizontal y en vertical. El avance horizontal se escribe Δx, que se lee «delta x», y es la x de llegada menos la x de partida. El avance vertical, Δy, se halla igual con las y. Un avance negativo va a la izquierda o hacia abajo.', ecuacion: [HO('Δx'), ' = ', { sub: [HO('x'), 'B'] }, ' − ', { sub: [HO('x'), 'A'] }, SEP, VE('Δy'), ' = ', { sub: [VE('y'), 'B'] }, ' − ', { sub: [VE('y'), 'A'] }] },
      { titulo: 'Qué mirar al jugar', texto: 'Los dos avances son perpendiculares, así que forman un triángulo rectángulo con el segmento AB. Llamamos d al largo de ese segmento. Mientras mueves B, cuenta los cuadritos de cada avance y compáralos con d.' },
    ] },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'A está fijo en (1; 1). Arrastra B y mira cómo cambia su distancia a A.',
      mision: { texto: 'Deja B a una distancia de 5 exactos.', logrado: v => (v.x - 1) ** 2 + (v.y - 1) ** 2 === 25, bien: 'Listo: con catetos 3 y 4, la hipotenusa mide 5. Busca otro lugar para B.', pista: 'Busca dos avances cuyos cuadrados sumen 25.' },
      voz: 'Cuenta los cuadritos de cada avance antes de mirar la lectura.',
      leyenda: [{ s: HO('Δx'), t: 'el avance horizontal' }, { s: VE('Δy'), t: 'el avance vertical' }, { s: RE('d'), t: 'la distancia de A a B' }],
      controles: [
        { id: 'x', etiqueta: 'x de B', color: 'c-i', min: 2, max: 6, paso: 1, inicio: 4, decimales: 0 },
        { id: 'y', etiqueta: 'y de B', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 4, decimales: 0 },
      ],
      arrastres: [{ id: 'punto-b', etiqueta: 'punto B', donde: v => enPantalla(jDist(v), [v.x, v.y]), mover: (q, v) => { const [x, y] = alPlano(jDist(v), q); return { x, y }; } }],
      dibujo: v => ({ datos: jDist(v), estado: {} }),
      lectura: v => { const n = (v.x - 1) ** 2 + (v.y - 1) ** 2, d = Math.sqrt(n); return EC(`d = √(${f(v.x - 1)}² + ${f(v.y - 1)}²) ${Number.isInteger(d) ? '=' : '≈'} ${f(d)}`); },
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuánto mide la distancia entre A = (−2; 3) y B = (4; −5)?',
      datos: [DD.delta, 'Los dos avances y el segmento AB forman un triángulo rectángulo'],
      voz: 'Cuida el signo al restar coordenadas negativas.',
      opciones: [
        { id: 'c', texto: '10', correcta: true },
        { id: 'suma', texto: '14', error: 'DIST-SUMA', siFuera: 'Bien hallar los catetos, 6 y 8. Pero sumarlos da el camino en escalera por la cuadrícula, y la distancia va en línea recta: 14 es demasiado.' },
        { id: 'signo', texto: `2√2 ≈ ${f(2 * Math.SQRT2)}`, error: 'DIST-SIGNO', siFuera: 'Bien usar Pitágoras. Pero al restar se perdieron los signos: 4 − (−2) es 6, no 2, y −5 − 3 es −8, no −2. Con catetos de 2 y 2 sale 2√2.' },
        { id: 'raiz', texto: '100', error: 'DIST-SIN-RAIZ', siFuera: 'Bien sumar 36 y 64. Pero eso es la distancia al cuadrado, y falta sacar la raíz; por eso sale 100.' },
      ],
      dibujo: { datos: Object.assign(cuadricula([-4, 6], [-7, 5]), { alt: 'Los puntos A(−2; 3) y B(4; −5), sin el segmento que los une', puntos: [pt('A', [-2, 3], { rotulo: 'A(−2; 3)', lado: 90 }), pt('B', [4, -5], { rotulo: 'B(4; −5)', lado: 270 })] }), estado: {} },
      revelar: { datos: avances([-2, 3], [4, -5], { base: cuadricula([-4, 6], [-7, 5]), dx: '6', dy: '8', d: '10', alt: 'Catetos de 6 y 8, hipotenusa de 10' }), estado: {} },
      coincide: 'Coincide: los catetos miden 6 y 8, y la hipotenusa, 10.',
      noCoincide: 'Revisemos los catetos: de −2 a 4 hay 6 y de 3 a −5 hay 8. La hipotenusa es la raíz de 36 + 64, que es 10.',
    },
    mira: {
      haz: ['Resta las y', 'Halla la hipotenusa', 'Hazlo de B a A'],
      voz: 'Fíjate en el signo de cada avance.',
      datos: avances([-2, 3], [4, -5], { base: cuadricula([-4, 6], [-7, 5]), dx: '6', dy: '8', d: 'd', c: { x: 1, y: 2, d: 3 }, alt: 'De A(−2; 3) a B(4; −5): 6 a la derecha, 8 hacia abajo y la hipotenusa' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'El avance horizontal es la resta de las x. Restar −2 es lo mismo que sumar 2.', ecuacion: EC('Δx = 4 − (−2) = 6') },
        { estado: { corte: 2 }, texto: 'El avance vertical es la resta de las y. Sale negativo porque de A a B se baja.', ecuacion: EC('Δy = −5 − 3 = −8') },
        { estado: { corte: 3 }, texto: 'Los dos avances son catetos y la distancia es la hipotenusa. El cuadrado de −8 es positivo.', ecuacion: EC('d = √(6² + (−8)²)', 'd = √(100) = 10') },
        { estado: { corte: 3 }, texto: 'De B a A los avances cambian de signo, −6 y 8, pero sus cuadrados son los mismos. La distancia no depende de por dónde empieces.' },
      ],
    },
    regla: {
      texto: 'La distancia entre dos puntos es la hipotenusa de un triángulo rectángulo. Sus catetos son el avance horizontal, que es la resta de las x, y el avance vertical, que es la resta de las y. En el ejemplo, B está 4 a la izquierda de A y 3 más arriba.',
      ecuacion: EC('d = √(Δx² + Δy²)', 'A(3; −1), B(−1; 2)', 'Δx = −1 − 3 = −4', 'Δy = 2 − (−1) = 3', 'd = √(16 + 9) = 5'),
      condicion: 'las dos escalas del plano son iguales: un cuadrito mide lo mismo a lo ancho y a lo alto.',
      voz: 'Resta con signo; el cuadrado se encarga del resto.',
      dibujo: FIG(avances([3, -1], [-1, 2], { base: cuadricula([-3, 5], [-3, 4]), dx: '4', dy: '3', d: '5', alt: 'De A(3; −1) a B(−1; 2): catetos de 4 y 3, hipotenusa de 5' })),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: GF, voz: 'Dibuja el triángulo y anota sus catetos. ¿Qué lado falta?', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: dividir un segmento con pesos ----------
  // Cambia: el extremo B · Permanece: A(−4; −4) y la razón 1 : 1 · Progresa: M como promedio · Se reserva: pesos distintos
  // (la predicción) · Debe verse: M promedia las x por un lado y las y por otro.
  // Letras: la razón se escribe p : q, porque m es la pendiente.
  function tramo(A, B, o = {}) {
    const hor = Math.sign(B[0] - A[0]) || 1, n = [-(B[1] - A[1]), B[0] - A[0]], L = Math.hypot(...n) || 1, rayas = [], esc = o.raya || 0.2, c = o.c || {};
    if (o.partes) for (let i = 1; i < o.partes; i++) { const q = U.mezcla(A, B, i / o.partes); rayas.push({ de: [q[0] - n[0] / L * esc, q[1] - n[1] / L * esc], a: [q[0] + n[0] / L * esc, q[1] + n[1] / L * esc], grosor: 'fino', desde: c.r }); }
    return Object.assign({}, o.base || marco([A, B]), { alt: o.alt,
      puntos: [pt('A', A, { rotulo: o.A || 'A', lado: hor > 0 ? 200 : -20 }), pt('B', B, { rotulo: o.B || 'B', lado: hor > 0 ? 20 : 160 }), ...(o.Pp ? [pt('Pp', o.Pp, { rotulo: o.P || 'P', color: 'f', lado: lado(A, B) + 90 * hor, desde: c.p })] : []), ...(o.otros || [])],
      segmentos: [...(o.Pp ? [{ de: 'A', a: 'Pp', grosor: 'variable', texto: o.tap }, { de: 'Pp', a: 'B', grosor: 'variable', texto: o.tpb }] : [{ de: 'A', a: 'B', grosor: 'variable' }]), ...rayas] });
  }
  const RAZ = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 5], [5, 3]];
  const PESOS = [['Un paradero P está en la pista recta', 'que va del barrio A', 'al barrio B'], ['Un poste P está en el camino recto', 'que va de la escuela A', 'a la posta B'], ['Un puente P está en la trocha recta', 'que va del pueblo A', 'al pueblo B'], ['Un sensor P está en la tubería recta', 'que va del tanque A', 'al tanque B'], ['Una banderola P está en la cuerda tensa', 'que va del poste A', 'al poste B']];
  const pesada = (u, a, v, b) => `{${f(u)} · ${pz(a)} + ${f(v)} · ${pz(b)}¦${f(u)} + ${f(v)}}`;
  function casoPesos(r) {
    const c = PESOS[r.variante], [p, q] = r.uno(RAZ), n = p + q, a = r.noCero(-3, 3), b = r.noCero(-3, 3), A = [r.ent(-6, 6), r.ent(-6, 6)], B = [A[0] + n * a, A[1] + n * b], Q = [A[0] + p * a, A[1] + p * b], t = par(...Q);
    if (Q[0] === Q[1] || (A[0] === 1 && A[1] === 2) || !A[0] || !A[1] || !B[0] || !B[1]) return null;
    const suma = [q * A[0] + p * B[0], q * A[1] + p * B[1]];
    return { pregunta: `${c[0]} ${c[1]}${par(...A)} ${c[2]}${par(...B)}. Cumple AP : PB = ${p} : ${q}. ¿Cuáles son las coordenadas de P?`, datos: [DD.razon, DD.pesos],
      ops: opciones(t,
        mal('pesos', par(A[0] + q * a, A[1] + q * b), 'DIV-PESOS', `dividir entre ${n}`, `los pesos no se cruzaron: A se multiplicó por ${p} y B, por ${q}`),
        mal('medio', par((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), 'DIV-MEDIO', 'promediar los dos extremos', 'así pesan lo mismo, y los dos tramos no son iguales'),
        mal('sin-dividir', par(...suma), 'DIV-SIN-DIVIDIR', 'cruzar los pesos', `falta dividir entre ${n}, la suma de los pesos`),
        mal('avance', par(p * a, p * b), 'SOLO-AVANCE', 'hallar lo que se avanza desde A', 'falta sumarlo a las coordenadas de A')),
      sol: [`A se multiplica por ${q} y B, por ${p}. La suma se divide entre ${n}.`, `x = ${pesada(q, A[0], p, B[0])} = ${f(Q[0])}`, `y = ${pesada(q, A[1], p, B[1])} = ${f(Q[1])}`],
      dib: FIG(tramo(A, B, { Pp: Q, partes: n, raya: 0.25 * Math.max(1, Math.hypot(n * a, n * b) / 12), alt: `P queda en ${t}: AP tiene ${p} de las ${n} partes iguales de AB` })),
      pasos: [P('pide', `Piden las coordenadas de P. Está más cerca de ${p < q ? 'A' : 'B'}, porque ese tramo tiene menos partes.`), P('regla', `El extremo que está más cerca pesa más. Por eso los números de la razón se cruzan: A se multiplica por ${q}, que es el de PB, y B por ${p}, que es el de AP.`),
        P('cuentas', 'Primero la x.', `x = ${pesada(q, A[0], p, B[0])} = {${f(suma[0])}¦${n}} = ${f(Q[0])}`), P('cuentas', 'Después la y, con los mismos pesos.', `y = ${pesada(q, A[1], p, B[1])} = {${f(suma[1])}¦${n}} = ${f(Q[1])}`),
        P('sentido', `De A a P la x cambia ${f(p * a)} y de P a B, ${f(q * a)}. Los dos avances guardan la razón ${p} : ${q}.`)],
      resp: RE(t), _v: { tipo: 'pesos', A, B, p, q } };
  }
  const PARALELOG = ['Un parque tiene forma de paralelogramo ABCD', 'Una chacra tiene forma de paralelogramo ABCD', 'Una ventana inclinada tiene forma de paralelogramo ABCD', 'Una mayólica tiene forma de paralelogramo ABCD', 'Un estacionamiento tiene forma de paralelogramo ABCD'];
  const cuadrilatero = (V, o = {}) => Object.assign({}, o.base || marco(V), { alt: o.alt, puntos: V.map((q, k) => pt('ABCD'[k], q, { rotulo: 'ABCD'[k], lado: lado([(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2], q), color: k === 3 ? 'f' : undefined })).concat(pt('M', [(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2], { rotulo: 'M', lado: 90, color: 'f' })),
    segmentos: [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([x, y]) => ({ de: x, a: y, grosor: 'variable' })).concat([['A', 'C'], ['B', 'D']].map(([x, y]) => ({ de: x, a: y, grosor: 'fino', discontinua: true }))) });
  function casoParalelogramo(r) {
    const A = [r.ent(-5, 2), r.ent(-5, 2)], u = [r.ent(2, 6), r.ent(-2, 2)], w = [r.ent(-2, 3), r.ent(3, 6)], B = [A[0] + u[0], A[1] + u[1]], Cc = [B[0] + w[0], B[1] + w[1]], D = [A[0] + w[0], A[1] + w[1]], M = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2], t = par(...D);
    return { pregunta: `${PARALELOG[r.variante]}, con los vértices en ese orden. Están en A${par(...A)}, B${par(...B)} y C${par(...Cc)}. ¿Dónde está D?`, datos: [DD.diag, DD.medio],
      ops: opciones(t,
        mal('ab', par(A[0] + B[0] - Cc[0], A[1] + B[1] - Cc[1]), 'PARAL-OPUESTO', 'sumar dos vértices y restar el tercero', 'D es opuesto a B, no a C'),
        mal('bc', par(B[0] + Cc[0] - A[0], B[1] + Cc[1] - A[1]), 'PARAL-OPUESTO', 'sumar dos vértices y restar el tercero', 'D es opuesto a B, no a A'),
        mal('centro', par(...M), 'PARAL-CENTRO', 'hallar el punto medio de AC', 'ese es el centro, y D está al otro lado de él'),
        mal('suma', par(A[0] + Cc[0], A[1] + Cc[1]), 'PARAL-SIN-RESTAR', 'sumar las coordenadas de A y C', 'falta restar las de B')),
      sol: ['M es el punto medio de AC y también de BD. D está tan lejos de M como B, al otro lado.', `M = ${par(...M)}`, `x = 2 · ${pz(M[0])} − ${pz(B[0])} = ${f(D[0])}`, `y = 2 · ${pz(M[1])} − ${pz(B[1])} = ${f(D[1])}`],
      dib: FIG(cuadrilatero([A, B, Cc, D], { alt: `Paralelogramo ABCD con D en ${t} y las diagonales cruzadas en M` })),
      pasos: [P('pide', 'Piden el cuarto vértice de un paralelogramo. En ABCD, los opuestos son A con C y B con D.'), P('regla', 'Las diagonales AC y BD comparten su punto medio, M. Lo hallo con A y C, que son conocidos.', `M = ${par(...M)}`),
        P('regla', 'M también promedia B y D. La suma de las x de B y D es el doble de la x de M.', `${pz(B[0])} + x = ${f(2 * M[0])}`, `${pz(B[1])} + y = ${f(2 * M[1])}`),
        P('cuentas', 'Despejo cada coordenada.', `x = ${f(2 * M[0])} − ${pz(B[0])} = ${f(D[0])}`, `y = ${f(2 * M[1])} − ${pz(B[1])} = ${f(D[1])}`),
        P('sentido', `Compruebo con los lados: de A a B la x cambia ${f(u[0])} y de D a C, también ${f(Cc[0] - D[0])}.`)],
      resp: RE(t), _v: { tipo: 'paralelogramo', A, B, C: Cc } };
  }
  function casoEje(r) {
    const vert = r.variante % 2 === 0, [p, q] = r.uno(RAZ), k = r.ent(1, 2), h = r.ent(-5, 5), s = r.noCero(-2, 2), ga = -p * k, gb = q * k, sg = r.signo();
    const A = vert ? [sg * ga, h] : [h, sg * ga], B = vert ? [sg * gb, h + s * (p + q)] : [h + s * (p + q), sg * gb], ot = vert ? [h, B[1]] : [h, B[0]], e = vert ? 'y' : 'x', l = vert ? 'x' : 'y', R = (u, w) => { const g = mcd(u, w) || 1; return `${f(u / g)} : ${f(w / g)}`; };
    if (h === 0) return null;
    const cortado = vert ? [0, h + s * p] : [h + s * p, 0];
    return { pregunta: `El eje ${e} corta en P el segmento que va de A${par(...A)} a B${par(...B)}. ¿Cuál es la razón AP : PB?`, datos: [DD.razon, DD.pesos, DD.eje],
      ops: opciones(R(p, q),
        mal('al-reves', R(q, p), 'DIV-ORDEN', 'mirar la distancia de cada extremo al eje', 'primero va AP, el tramo que sale de A'),
        mal('todo', R(p, p + q), 'DIV-TERCIO', 'poner primero AP', 'se comparó con todo AB, y se pide con PB'),
        ot[0] && ot[1] ? mal('otra', R(Math.abs(ot[0]), Math.abs(ot[1])), 'DIV-OTRA-COORD', 'comparar dos coordenadas', `se usaron las ${vert ? 'y' : 'x'}, y el eje ${e} está donde ${l} vale 0`) : null,
        mal('medio', '1 : 1', 'DIV-MEDIO', 'ver que P está entre A y B', 'los extremos no están a la misma distancia del eje'),
        mal('todo2', R(p + q, q), 'DIV-TERCIO', 'usar el tramo PB', 'primero se puso todo AB, y se pide AP')),
      sol: [`En P la ${l} vale 0. Con pesos cruzados, los dos productos se anulan.`, `q · ${pz(sg * ga)} + p · ${pz(sg * gb)} = 0`, `AP : PB = ${f(Math.abs(ga))} : ${f(Math.abs(gb))}${k > 1 ? ` = ${p} : ${q}` : ''}`],
      dib: FIG(tramo(A, B, { Pp: cortado, partes: p + q, alt: `El eje ${e} corta AB en P: AP tiene ${p} partes y PB, ${q}` })),
      pasos: [P('pide', 'Piden comparar AP con PB. No hace falta hallar P.'), P('datos', `P está en el eje ${e}, así que su ${l} vale 0. Basta trabajar con las ${l}.`),
        P('regla', `Llamo p : q a la razón. Con pesos cruzados, la ${l} de P es 0.`, `q · ${pz(sg * ga)} + p · ${pz(sg * gb)} = 0`), P('cuentas', 'Los dos productos tienen que ser iguales en tamaño.', `${f(Math.abs(gb))} · p = ${f(Math.abs(ga))} · q`, `{p¦q} = {${f(Math.abs(ga))}¦${f(Math.abs(gb))}}${k > 1 ? ` = {${p}¦${q}}` : ''}`),
        P('sentido', `A está a ${f(Math.abs(ga))} del eje y B, a ${f(Math.abs(gb))}: los tramos guardan esa misma razón.`)],
      resp: RE(R(p, q)), _v: { tipo: 'eje', A, B, vert } };
  }
  const TIPOS2 = [casoPesos, casoParalelogramo, casoEje];
  const EJEMPLOS_2 = [
    ej(1, 'El medio de una soga', 'Una soga tensa va de (−6; 2) a (4; 8). ¿Dónde se ata un nudo en su punto medio?', [DD.medio], [['Se promedian las x y se promedian las y.', '{−6 + 4¦2} = −1', '{2 + 8¦2} = 5']], RE('(−1; 5)')),
    ej(1, 'Quién pesa más', 'P está en el segmento AB, y AP : PB = 2 : 5. ¿Por qué número se multiplica la x de A?', [DD.razon, DD.pesos, NO_ESC], [['Los números se cruzan: A lleva el de PB. Como P está más cerca de A, A pesa más.', 'q = 5']], RE('por 5'),
      { figura: FIG({ alt: 'Esquema: P en el segmento AB, más cerca de A; AP tiene 2 partes y PB, 5', vista: { x: [0, 10], y: [-1, 1] }, puntos: [pt('A', [0, 0], { rotulo: 'A', lado: 90 }), pt('Pp', [3, 0], { rotulo: 'P', lado: 90, color: 'f' }), pt('B', [10, 0], { rotulo: 'B', lado: 90 })], segmentos: [{ de: 'A', a: 'Pp', grosor: 'variable', texto: '2', lado: -1 }, { de: 'Pp', a: 'B', grosor: 'variable', texto: '5', lado: -1 }] }) }),
    ej(1, 'Entre cuánto se divide', 'P está en el segmento AB, y AP : PB = 4 : 3. ¿Entre qué número se divide al final?', [DD.razon, DD.pesos], [['Se divide entre la suma de los dos pesos.', '4 + 3 = 7']], RE('entre 7')),
    ej(1, 'El centro de una mesa', 'Dos esquinas opuestas de una mesa rectangular están en (1; −3) y (9; 1). ¿Dónde está su centro?', [DD.diag, DD.medio], [['El centro es el punto medio de la diagonal.', '{1 + 9¦2} = 5', '{−3 + 1¦2} = −1']], RE('(5; −1)')),
    ej(1, 'Pesos iguales', 'P está en el segmento de A(3; 7) a B(11; −1), y AP : PB = 1 : 1. ¿Dónde está P?', [DD.razon, DD.medio], [['Con tramos iguales, P es el punto medio.', '{3 + 11¦2} = 7', '{7 + (−1)¦2} = 3']], RE('(7; 3)')),
    ej(2, 'La razón 1 : 2', 'P está en el segmento de A(−5; 4) a B(7; −2), y AP : PB = 1 : 2. ¿Cuáles son sus coordenadas?', [DD.razon, DD.pesos], [['A se multiplica por 2 y B, por 1.', 'x = {2 · (−5) + 1 · 7¦1 + 2} = {−3¦3} = −1'], ['Con las y se usan los mismos pesos.', 'y = {2 · 4 + 1 · (−2)¦1 + 2} = {6¦3} = 2']], RE('(−1; 2)')),
    ej(2, 'La razón 3 : 1', 'P está en el segmento de A(2; −6) a B(10; 2), y AP : PB = 3 : 1. ¿Cuáles son sus coordenadas?', [DD.razon, DD.pesos], [['A se multiplica por 1 y B, por 3: P está cerca de B.', 'x = {1 · 2 + 3 · 10¦3 + 1} = {32¦4} = 8'], ['Con las y se usan los mismos pesos.', 'y = {1 · (−6) + 3 · 2¦3 + 1} = {0¦4} = 0']], RE('(8; 0)')),
    ej(2, 'El otro extremo', 'M(1; 4) es el punto medio de un segmento, y uno de sus extremos es (−5; 6). ¿Cuál es el otro?', [DD.medio], [['Las x de los dos extremos suman el doble de la x de M.', '−5 + x = 2 · 1', 'x = 7'], ['Con las y pasa lo mismo.', '6 + y = 2 · 4', 'y = 2']], RE('(7; 2)')),
    ej(2, 'El cuarto vértice', 'ABCD es un paralelogramo con A(0; 1), B(5; 2) y C(7; 6). ¿Dónde está D?', [DD.diag, DD.medio], [['El punto medio de AC es también el de BD.', 'M = (3,5; 3,5)'], ['Las coordenadas de B y D suman el doble de las de M.', '5 + x = 7', 'x = 2', '2 + y = 7', 'y = 5']], RE('(2; 5)')),
    ej(2, 'Donde cruza el eje', 'El eje y corta en P el segmento de A(−2; 1) a B(6; 9). ¿Cuál es la razón AP : PB?', [DD.razon, DD.pesos, DD.eje], [['En P la x vale 0.', 'q · (−2) + p · 6 = 0', '6 · p = 2 · q'], ['La razón p : q se simplifica.', 'p : q = 2 : 6 = 1 : 3']], RE('1 : 3')),
    ej(3, 'La altura de P', 'El eje y corta el segmento de A(−3; 8) a B(2; −2). ¿En qué punto lo corta?', [DD.eje, DD.pesos], [['A está a 3 del eje y B, a 2: la razón de los tramos es 3 : 2.', 'q · (−3) + p · 2 = 0', 'p : q = 3 : 2'], ['Se cruzan los pesos en las y.', 'y = {2 · 8 + 3 · (−2)¦3 + 2} = {10¦5} = 2'],
      ['El (0; 4) no cruza los pesos: 3 · 8 − 2 · 2 es 20. El (0; 3) es el promedio de las y, el (0; 10) olvida dividir y el (2; 0) invierte las coordenadas.']], RE('(0; 2)'), { alt: alt('(0; 2)', 2, ['(0; 4)', '(0; 3)', '(0; 10)', '(2; 0)']) }),
    ej(3, 'Tres postes iguales', 'Dos postes parten en tres tramos iguales el cable recto de A(−7; 1) a B(5; 10). ¿Dónde está el poste más cercano a A?', [DD.pesos], [['Para ese poste, AP tiene 1 parte y PB, 2.', 'x = {2 · (−7) + 1 · 5¦3} = −3', 'y = {2 · 1 + 1 · 10¦3} = 4'],
      ['El (1; 7) es el otro poste y el (−1; 5,5), el punto medio.'], ['El (4; 3) es solo el avance desde A, y el (−9; 12) no divide entre 3.']], RE('(−3; 4)'), { alt: alt('(−3; 4)', 0, ['(1; 7)', '(−1; 5,5)', '(4; 3)', '(−9; 12)']) }),
    ej(3, 'Hallar B con los pesos', 'P(1; 3) está en el segmento AB y cumple AP : PB = 2 : 3. A está en (−3; 5). ¿Dónde está B?', [DD.razon, DD.pesos], [['Se escribe la fórmula y se despeja la x de B.', '{3 · (−3) + 2 · x¦5} = 1', '2x = 14', 'x = 7'], ['Lo mismo con la y.', '{3 · 5 + 2 · y¦5} = 3', '2y = 0', 'y = 0'],
      ['El (5; 1) toma P como punto medio. El (10; −5) es el avance de A a B, sin sumar A.'], ['Cada parte avanza 2 y −1. El (9; −1) cuenta seis partes desde A, y el (3; 2), tres.']], RE('(7; 0)'), { alt: alt('(7; 0)', 4, ['(5; 1)', '(10; −5)', '(9; −1)', '(3; 2)']) }),
    ej(3, 'La mediana de un triángulo', 'Un triángulo tiene vértices A(1; 9), B(−2; 1) y C(6; 5). ¿Cuánto mide el segmento que une A con el punto medio de BC?', [DD.medio, DD.dist], [['El punto medio de BC promedia sus coordenadas.', 'M = (2; 3)'], ['De A a M los avances son 1 y −6.', '√(1² + 6²) = √(37)'],
      ['El 7 suma los avances, y el 37 no saca la raíz.'], ['El √80 es el lado BC y el √41, el lado AC.']], RE('√37'), { alt: alt('√37', 1, ['7', '37', '√80', '√41']) }),
    ej(3, 'La razón con P conocido', 'P(4; n) está en el segmento de A(−2; −3) a B(6; 5). ¿Cuánto vale n?', [DD.razon, DD.pesos], [['Los avances en x dan la razón de los tramos.', '4 − (−2) = 6', '6 − 4 = 2', 'AP : PB = 3 : 1'], ['Se cruzan los pesos en las y.', 'n = {1 · (−3) + 3 · 5¦4} = 3'],
      ['El −1 no cruza los pesos: 3 · (−3) + 5 es −4, entre 4. El 1 es el promedio de las y.'], ['El 12 olvida dividir entre 4, y el 6 es el avance en x de A a P.']], RE('3'), { alt: alt('3', 3, ['−1', '1', '12', '6']) }),
  ];
  // «En el mundo» 2. U.S. Census Bureau (abierto el 23 dic 2026): «a point at where an imaginary, flat, weightless and rigid map
  // of the United States would balance perfectly», si todos pesaran igual; en 1790 quedó en Kent County, Maryland, y en 2020, cerca
  // de Hartville, Missouri. Los dos pueblos de la pregunta son inventados y el texto lo dice.
  const MUNDO_2 = {
    hecho: 'Un país también tiene un punto de equilibrio',
    parrafos: ['Imagina un mapa plano, rígido y sin peso, con todos los habitantes parados en el lugar donde viven. Si cada persona pesara lo mismo, el mapa se podría sostener sobre un solo punto. En Estados Unidos lo calculan con cada censo desde 1790, y lo llaman centro de población.',
      'El primero cayó en Maryland, cerca del Atlántico; el de 2020 quedó en Missouri, mucho más al oeste, porque la gente se fue mudando hacia allá. El punto es un promedio con pesos: el lugar donde vive más gente lo jala hacia él.'],
    pregunta: { texto: 'En una carretera recta hay dos pueblos: A, en el km 0, con 3000 habitantes, y B, en el km 20, con 1000. ¿En qué km está su centro de población?',
      opciones: [{ id: 'c', texto: 'en el km 5', correcta: true },
        { id: 'pesos', texto: 'en el km 15', error: 'DIV-PESOS', siFuera: 'Bien dividir entre 4000. Pero en el km 15 el punto queda cerca de B, y en A vive el triple de gente: el pueblo grande lo jala hacia él.' },
        { id: 'medio', texto: 'en el km 10', error: 'DIV-MEDIO', siFuera: 'Bien promediar 0 y 20. Pero ese promedio da el mismo peso a los dos pueblos, y uno tiene el triple de habitantes.' }],
      porque: 'Cada km se multiplica por sus habitantes: 3000 · 0 + 1000 · 20 es 20 000, y entre 4000 da 5. Los tramos guardan la razón 5 : 15, que es 1 : 3.' },
    fuente: 'U.S. Census Bureau, comunicado sobre el centro de población de 2020 (census.gov).',
    voz: 'El que pesa más se queda más cerca.',
  };
  const jMed = v => { const M = [(-4 + v.x) / 2, (-4 + v.y) / 2]; return manija(tramo([-4, -4], [v.x, v.y], { base: cuadricula([-6, 6], [-6, 6]), Pp: M, P: 'M', otros: [pt('meta', [-1, 0], { hueco: true })], alt: `M${par(...M)} es el punto medio de A(−4; −4) y B${par(v.x, v.y)}; un aro marca el punto (−1; 0)` }), 'B'); };
  const division = {
    id: 'division',
    titulo: 'Dividir un segmento con pesos',
    pregunta: '¿Dónde queda un punto que está más cerca de un extremo que del otro?',
    temas: ['División de un segmento y punto medio'],
    pieza: GF,
    aprendizaje: 'El punto que divide un segmento es un promedio con pesos: el extremo más cercano pesa más, así que los números se cruzan.',
    actividad: 'Mover un extremo de un segmento y seguir a su punto medio.',
    lee: { tarjetas: [
      { titulo: 'Un paradero en el camino', texto: 'Entre dos barrios, A y B, hay una pista recta. Si el paradero está justo en la mitad, su x es el promedio de las dos x, y su y es el promedio de las dos y. Ese lugar se llama punto medio y se escribe M.' },
      { titulo: 'Promediar es repartir el peso', texto: 'Un promedio trata igual a los dos extremos: cada uno pesa lo mismo. También se puede dar más peso a uno. Si una nota vale el triple que otra, el promedio se acerca a la que vale más. Con los puntos pasa lo mismo.' },
      { titulo: 'Cómo se lee la razón', texto: 'Llamamos P a un punto cualquiera del segmento. La razón AP : PB compara los dos tramos en ese orden: primero el que sale de A y después el que llega a B. En el juego empezamos por el caso parejo, con los dos tramos iguales.' },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'A está fijo en (−4; −4). Arrastra B y mira cómo se mueve M, el punto medio.',
      mision: { texto: 'Haz que M caiga dentro del aro, en (−1; 0).', logrado: v => v.x === 2 && v.y === 4, bien: 'Listo: las x suman −2 y las y suman 0. M tiene la mitad.', pista: 'De A al aro, la x sube 3. De ahí a B sube otro tanto.' },
      voz: 'Cuando B se mueve 2, ¿cuánto se mueve M?',
      leyenda: [{ s: 'A', t: 'el extremo fijo' }, { s: 'B', t: 'el extremo que mueves' }, { s: RE('M'), t: 'el punto medio' }],
      controles: [
        { id: 'x', etiqueta: 'x de B', color: 'c-i', min: -2, max: 4, paso: 2, inicio: 2, decimales: 0 },
        { id: 'y', etiqueta: 'y de B', color: 'c-o', min: -2, max: 4, paso: 2, inicio: 0, decimales: 0 },
      ],
      arrastres: [{ id: 'punto-b', etiqueta: 'extremo B', donde: v => enPantalla(jMed(v), [v.x, v.y]), mover: (q, v) => { const [x, y] = alPlano(jMed(v), q); return { x, y }; } }],
      dibujo: v => ({ datos: jMed(v), estado: {} }),
      lectura: v => EC(`{−4 + ${pz(v.x)}¦2} = ${f((v.x - 4) / 2)}`, `{−4 + ${pz(v.y)}¦2} = ${f((v.y - 4) / 2)}`, `M${par((v.x - 4) / 2, (v.y - 4) / 2)}`),
      minimo: 3,
    },
    predice: {
      pregunta: 'A = (1; 2) y B = (9; 6). El punto P está en el segmento AB con AP : PB = 1 : 3. ¿Cuáles son las coordenadas de P?',
      datos: [DD.razon, 'De A a B se avanza 8 en horizontal y 4 en vertical'],
      voz: 'Piensa de qué extremo queda más cerca P.',
      opciones: [
        { id: 'c', texto: '(3; 3)', correcta: true },
        { id: 'pesos', texto: '(7; 5)', error: 'DIV-PESOS', siFuera: 'Bien partir AB en 4 partes iguales. Pero en (7; 5) el tramo largo es AP: la razón sería 3 : 1.' },
        { id: 'medio', texto: '(5; 4)', error: 'DIV-MEDIO', siFuera: 'Bien buscar un punto entre A y B. Pero (5; 4) es el punto medio, y ahí los dos tramos miden lo mismo.' },
        { id: 'tercio', texto: `(${f(11 / 3)}; ${f(10 / 3)})`, error: 'DIV-TERCIO', siFuera: 'Bien contar desde A. Pero (3,67; 3,33) está a un tercio de AB, y con 1 : 3 el segmento tiene 4 partes, no 3.' },
      ],
      dibujo: { datos: tramo([1, 2], [9, 6], { base: cuadricula([-1, 11], [-1, 8]), alt: 'El segmento de A(1; 2) a B(9; 6), sin marcar dónde está P' }), estado: {} },
      revelar: { datos: tramo([1, 2], [9, 6], { base: cuadricula([-1, 11], [-1, 8]), Pp: [3, 3], partes: 4, alt: 'P(3; 3) está a una de cuatro partes iguales desde A' }), estado: {} },
      coincide: 'Coincide: P está a un cuarto del camino, cerca de A.',
      noCoincide: 'Revisemos: 1 parte y 3 partes son 4. Un cuarto de 8 es 2 y un cuarto de 4 es 1, así que P está en (3; 3).',
    },
    mira: {
      haz: ['Pon los pesos', 'Promedia las x', 'Promedia las y', 'Prueba con pesos iguales'],
      voz: 'Fíjate en qué extremo queda más cerca de P.',
      datos: tramo([1, 2], [9, 6], { base: cuadricula([-1, 11], [-1, 8]), Pp: [3, 3], partes: 4, c: { r: 1, p: 2 }, alt: 'El segmento de A(1; 2) a B(9; 6), partido en cuatro; P(3; 3) está en la primera marca' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'La razón 1 : 3 parte AB en 4 trozos iguales: 1 para AP y 3 para PB.', ecuacion: ['1 + 3 = 4'] },
        { estado: { corte: 2 }, texto: 'P queda en la primera marca, cerca de A. Entonces A tiene que pesar más que B: le toca el 3, y a B le toca el 1.' },
        { estado: { corte: 2 }, texto: 'La x de P es el promedio de las x con esos pesos.', ecuacion: EC('x = {3 · 1 + 1 · 9¦4} = 3') },
        { estado: { corte: 2 }, texto: 'La y de P usa los mismos pesos.', ecuacion: EC('y = {3 · 2 + 1 · 6¦4} = 3') },
        { estado: { corte: 2 }, texto: 'Si los pesos fueran 1 y 1, saldría (5; 4), el punto medio. El punto medio es el caso en que los dos extremos pesan lo mismo.' },
      ],
    },
    regla: {
      texto: 'El punto P que divide AB en la razón p : q es un promedio con pesos. El extremo más cercano a P pesa más, así que los números se cruzan: A se multiplica por q y B, por p. La suma se divide entre p + q. En el punto medio, p y q valen 1.',
      ecuacion: ['AP : PB = p : q', SEP, HO('x'), ' = ', { frac: [['q · ', { sub: [HO('x'), 'A'] }, ' + p · ', { sub: [HO('x'), 'B'] }], 'p + q'] }, SEP].concat(EC('A(−2; 1), B(8; 6)', 'AP : PB = 3 : 2', 'x = {2 · (−2) + 3 · 8¦5} = 4', 'y = {2 · 1 + 3 · 6¦5} = 4')),
      condicion: 'P está entre A y B, y la razón se lee en el orden AP : PB.',
      voz: 'Pregunta primero quién está más cerca de P.',
      dibujo: FIG(tramo([-2, 1], [8, 6], { base: cuadricula([-4, 10], [-1, 8]), Pp: [4, 4], P: 'P', partes: 5, tap: '3', tpb: '2', alt: 'P(4; 4) divide el segmento de A(−2; 1) a B(8; 6) en 3 partes y 2 partes' })),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: GF, voz: 'Antes de calcular, di de qué extremo está más cerca.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: baricentro y área con coordenadas ----------
  // Cambia: el vértice C · Permanece: la base AB, horizontal · Progresa: el área y G · Se reserva: un triángulo sin lados
  // horizontales (la predicción) · Debe verse: correr C en horizontal no cambia el área, y sí mueve a G.
  function tri(V, o = {}) {
    const g = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3], c = o.c || {}, nom = o.nombres || 'ABC', ids = [...nom];
    return Object.assign({}, o.base || marco(V), { alt: o.alt || `Triángulo de vértices ${V.map(q => par(...q)).join(', ')}`,
      puntos: V.map((q, k) => pt(ids[k], q, { rotulo: (o.rot || ids)[k], lado: (o.lados || [])[k] === undefined ? lado(g, q) : o.lados[k] })).concat(o.G ? [pt('G', g, { rotulo: 'G', color: 'f', lado: o.ladoG === undefined ? 0 : o.ladoG, desde: c.g })] : [], o.otros || []),
      regiones: [{ puntos: ids, color: o.sinArea ? undefined : 'f', sinBorde: true, desde: c.a }],
      segmentos: [[0, 1], [1, 2], [2, 0]].map(([i, j]) => ({ de: ids[i], a: ids[j], grosor: 'variable' })).concat(o.segmentos || []), angulos: o.angulos || [] });
  }
  // Los dos lados que salen del primer vértice, con sus avances (para la solución por determinante).
  const lados2 = V => { const a = [V[1][0] - V[0][0], V[1][1] - V[0][1]], b = [V[2][0] - V[0][0], V[2][1] - V[0][1]]; return { a, b, D: a[0] * b[1] - b[0] * a[1] }; };
  const TERRENOS = [['Un topógrafo anota las esquinas de una chacra triangular', 'hm', 'hm²'], ['Un plano marca las esquinas de un jardín triangular', 'm', 'm²'], ['Una vela triangular se dibuja en un plano', 'm', 'm²'], ['Una mayólica triangular se dibuja en una cuadrícula', 'cm', 'cm²'], ['Un cartel triangular se dibuja en una cuadrícula', 'dm', 'dm²']];
  function casoArea(r) {
    const c = TERRENOS[r.variante], V = [[r.ent(-4, 2), r.ent(-4, 2)], [r.ent(-2, 6), r.ent(0, 6)], [r.ent(1, 7), r.ent(-5, 3)]], { a, b, D } = lados2(V), u = t => `${f(t)} ${c[2]}`, S = Math.abs(D) / 2;
    if (S < 5 || a.concat(b).some(z => !z) || a[1] === b[1] || a[0] === b[0]) return null;
    const an = Math.max(...V.map(q => q[0])) - Math.min(...V.map(q => q[0])), al = Math.max(...V.map(q => q[1])) - Math.min(...V.map(q => q[1])), mala = Math.abs(a[0] * b[1] + b[0] * a[1]) / 2;
    return { pregunta: `${c[0]}, con las coordenadas en ${c[1]}: A${par(...V[0])}, B${par(...V[1])} y C${par(...V[2])}. ¿Cuál es su área?`, datos: [DD.area],
      ops: opciones(u(S),
        mal('mitad', u(2 * S), 'AREA-MITAD', 'restar los productos cruzados', 'ese número es el doble del área, porque falta tomar la mitad'),
        D < 0 ? mal('abs', u(D / 2), 'AREA-SIN-ABS', 'restar los productos y tomar la mitad', 'un área no puede ser negativa, y falta el valor absoluto') : null,
        mala ? mal('suma', u(mala), 'AREA-CRUZ', 'usar los avances de los dos lados', 'los productos cruzados se restan, y aquí se sumaron') : null,
        mal('caja', u(an * al / 2), 'AREA-CAJA', 'buscar un rectángulo que contenga al triángulo', 'su mitad solo es el área cuando un lado del triángulo coincide con un lado del rectángulo'),
        mal('caja2', u(an * al), 'AREA-CAJA', 'buscar un rectángulo que contenga al triángulo', 'falta quitar lo que sobra en las esquinas')),
      sol: ['Se toman los dos lados que salen de A y se restan los productos cruzados.', `AB: Δx₁ = ${f(a[0])}, Δy₁ = ${f(a[1])}`, `AC: Δx₂ = ${f(b[0])}, Δy₂ = ${f(b[1])}`, `${pz(a[0])} · ${pz(b[1])} − ${pz(b[0])} · ${pz(a[1])} = ${f(D)}`, `Área = {|${f(D)}|¦2} = ${f(S)}`],
      dib: FIG(tri(V, { alt: `Triángulo ABC con un área de ${f(S)}` })),
      pasos: [P('pide', 'Piden el área de un triángulo sin conocer su base ni su altura.'), P('datos', 'Hallo los avances de los dos lados que salen de A.', `AB: Δx₁ = ${f(a[0])}, Δy₁ = ${f(a[1])}`, `AC: Δx₂ = ${f(b[0])}, Δy₂ = ${f(b[1])}`),
        P('regla', 'El determinante es el Δx de un lado por el Δy del otro, menos el producto cruzado. El área es la mitad de su valor absoluto.', 'Área = {|Δx₁ · Δy₂ − Δx₂ · Δy₁|¦2}'),
        P('cuentas', 'Primero el determinante; después, la mitad.', `${f(a[0] * b[1])} − ${pz(b[0] * a[1])} = ${f(D)}`, `Área = {${f(Math.abs(D))}¦2} = ${f(S)}`),
        P('sentido', `El triángulo cabe en un rectángulo de ${f(an)} por ${f(al)}, así que su área no puede pasar de la mitad de ${f(an * al)}. Se cumple.`)],
      resp: RE(u(S)), _v: { tipo: 'area', V } };
  }
  const CARTON = ['Un triángulo de cartón se sostiene sobre un dedo puesto en su baricentro', 'Una cometa triangular se amarra en su baricentro', 'Una plancha triangular cuelga de su baricentro', 'Una bandeja triangular se apoya en su baricentro', 'Un móvil triangular cuelga de su baricentro'];
  function casoVertice(r) {
    const A = [r.ent(-6, 4), r.ent(-6, 4)], B = [r.ent(-4, 7), r.ent(-5, 6)], Cc = [r.ent(-6, 8), r.ent(-6, 8)], g = [A[0] + B[0] + Cc[0], A[1] + B[1] + Cc[1]];
    if (g[0] % 3 || g[1] % 3 || Math.abs(det(A, B, Cc)) < 10) return null;
    const Gc = [g[0] / 3, g[1] / 3], t = par(...Cc);
    return { pregunta: `${CARTON[r.variante]}, G${par(...Gc)}. Dos de sus vértices están en A${par(...A)} y B${par(...B)}. ¿Dónde está el tercero, C?`, datos: [DD.bari],
      ops: opciones(t,
        mal('sin-restar', par(...g), 'BAR-SUMA', 'multiplicar por 3 las coordenadas de G', 'esa es la suma de los tres vértices, y falta restar A y B'),
        mal('sin-triple', par(Gc[0] - A[0] - B[0], Gc[1] - A[1] - B[1]), 'BAR-SIN-TRIPLE', 'restar las coordenadas de A y B', 'antes había que multiplicar por 3 las de G'),
        mal('doble', par(2 * Gc[0] - A[0], 2 * Gc[1] - A[1]), 'BAR-MEDIO-LADO', 'usar G y un vértice', 'G se trató como punto medio de A y C, y es el promedio de tres puntos'),
        mal('medio', par((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), 'BAR-MEDIO-LADO', 'usar los dos vértices conocidos', 'ese es el punto medio de AB')),
      sol: ['La suma de los tres vértices es el triple de G.', `x = 3 · ${pz(Gc[0])} − ${pz(A[0])} − ${pz(B[0])} = ${f(Cc[0])}`, `y = 3 · ${pz(Gc[1])} − ${pz(A[1])} − ${pz(B[1])} = ${f(Cc[1])}`],
      dib: FIG(tri([A, B, Cc], { G: true, sinArea: true, alt: `Triángulo ABC con C en ${t} y su baricentro G` })),
      pasos: [P('pide', 'Piden un vértice. Se conocen los otros dos y el promedio de los tres.'), P('regla', 'Si el promedio de tres números es G, su suma es el triple de G.', `${pz(A[0])} + ${pz(B[0])} + x = 3 · ${pz(Gc[0])}`, `${pz(A[1])} + ${pz(B[1])} + y = 3 · ${pz(Gc[1])}`),
        P('cuentas', 'Despejo cada coordenada.', `x = ${f(3 * Gc[0])} − ${pz(A[0] + B[0])} = ${f(Cc[0])}`, `y = ${f(3 * Gc[1])} − ${pz(A[1] + B[1])} = ${f(Cc[1])}`),
        P('sentido', `Compruebo con las x: ${f(A[0])} + ${pz(B[0])} + ${pz(Cc[0])} es ${f(g[0])}, y entre 3 da ${f(Gc[0])}.`)],
      resp: RE(t), _v: { tipo: 'vertice', A, B, G: Gc } };
  }
  const FILAS = ['Tres postes', 'Tres boyas', 'Tres estacas', 'Tres antenas', 'Tres árboles'];
  function casoAlineados(r) {
    const u = r.noCero(-4, 4), w = r.noCero(-3, 3), s = r.ent(1, 2), t = r.ent(3, 5), A = [r.ent(-5, 5), r.ent(-5, 5)], B = [A[0] + s * u, A[1] + s * w], Cc = [A[0] + t * u, A[1] + t * w], n = Cc[0];
    if (Math.abs(u) === Math.abs(w)) return null;
    return { pregunta: `${FILAS[r.variante]} están en A${par(...A)}, B${par(...B)} y C(n; ${f(Cc[1])}). Quedaron en línea recta. ¿Cuánto vale n?`, datos: [DD.linea, DD.area],
      ops: opciones(f(n),
        mal('sin-a', f(t * u), 'SOLO-AVANCE', 'hallar cuánto se avanza de A a C', 'falta sumar la x de A'),
        mal('desde-b', f(B[0] + t * u), 'ALIN-DESDE-B', 'hallar cuánto se avanza de A a C', 'ese avance se sumó a la x de B, y sale de A'),
        mal('repite', f(B[0] + s * u), 'ALIN-REPITE', 'seguir la línea de A a B', 'se repitió el mismo avance, y la y de C pide otro'),
        mal('igual', f(B[0] + Cc[1] - B[1]), 'ALIN-IGUAL', 'restar las y de B y C', 'el avance horizontal no es igual al vertical'),
        mal('signo', f(A[0] - t * u), 'ALIN-SIGNO', 'hallar el tamaño del avance', 'se restó en lugar de sumar')),
      sol: ['En línea, el determinante de los dos lados que salen de A vale 0.', `${pz(s * u)} · ${pz(t * w)} − (n − ${pz(A[0])}) · ${pz(s * w)} = 0`, `n − ${pz(A[0])} = ${f(t * u)}`, `n = ${f(n)}`],
      dib: FIG(Object.assign(marco([A, B, Cc]), { alt: `A, B y C${par(...Cc)} en una misma recta`, puntos: [pt('A', A, { rotulo: 'A', lado: lado(A, Cc) + 90 }), pt('B', B, { rotulo: 'B', lado: lado(A, Cc) + 90 }), pt('C', Cc, { rotulo: 'C', color: 'f', lado: lado(A, Cc) + 90 })], segmentos: [{ de: 'A', a: 'C', recta: true, grosor: 'variable' }] })),
      pasos: [P('pide', 'Piden la x del tercer punto, para que los tres queden en línea.'), P('regla', 'Si tres puntos están en línea, el triángulo se aplasta: su área es 0 y el determinante también.', 'Δx₁ · Δy₂ − Δx₂ · Δy₁ = 0'),
        P('datos', 'Escribo los avances de A a B y de A a C.', `AB: Δx₁ = ${f(s * u)}, Δy₁ = ${f(s * w)}`, `AC: Δx₂ = n − ${pz(A[0])}, Δy₂ = ${f(t * w)}`), P('cuentas', 'Reemplazo y despejo.', `${f(s * u * t * w)} − (n − ${pz(A[0])}) · ${pz(s * w)} = 0`, `n − ${pz(A[0])} = ${f(t * u)}`, `n = ${f(n)}`),
        P('sentido', `De A a B se avanza ${f(s * u)} y ${f(s * w)}; de A a C, ${f(t * u)} y ${f(t * w)}. Los dos avances crecen en la misma proporción.`)],
      resp: RE(f(n)), _v: { tipo: 'alineados', A, B, yC: Cc[1] } };
  }
  const TIPOS3 = [casoArea, casoVertice, casoAlineados];
  const EJEMPLOS_3 = [
    ej(1, 'Una base horizontal', 'Un triángulo tiene vértices (1; 2), (7; 2) y (4; 6). ¿Cuál es su área?', ['Área de un triángulo: base por altura, entre 2'], [['Dos vértices tienen la misma y, así que la base es horizontal: mide 7 − 1 = 6. La altura es 6 − 2 = 4.', '{6 · 4¦2} = 12']], RE('12')),
    ej(1, 'El punto de equilibrio', '¿Dónde está el baricentro del triángulo de vértices (0; 0), (6; 3) y (3; 9)?', [DD.bari], [['Se suman las x y las y por separado, y cada suma se divide entre 3.', '{0 + 6 + 3¦3} = 3', '{0 + 3 + 9¦3} = 4']], RE('(3; 4)')),
    ej(1, 'Un lado en el eje', 'Un triángulo tiene vértices (0; 0), (0; 8) y (5; 3). ¿Cuál es su área?', ['Área de un triángulo: base por altura, entre 2'], [['La base está en el eje y, y mide 8. La altura es horizontal: la x del tercer vértice, 5.', '{8 · 5¦2} = 20']], RE('20')),
    ej(1, 'Un determinante', 'Dos lados de un triángulo salen del mismo vértice. En uno, Δx₁ = 4 y Δy₁ = 1; en el otro, Δx₂ = 2 y Δy₂ = 3. ¿Cuál es su área?', [DD.area], [['Se restan los productos cruzados y se toma la mitad.', '4 · 3 − 2 · 1 = 10', 'Área = {10¦2} = 5']], RE('5')),
    ej(1, 'Un determinante negativo', 'El determinante de dos lados que salen del mismo vértice de un triángulo vale −14. ¿Cuál es el área del triángulo?', ['El área es la mitad del valor absoluto del determinante', DD.abs], [['El signo solo dice en qué sentido se recorrieron los vértices.', '{|−14|¦2} = 7']], RE('7')),
    ej(2, 'Área sin base horizontal', '¿Cuál es el área del triángulo de vértices A(0; 0), B(5; 1) y C(2; 4)?', [DD.area], [['Los lados que salen de A tienen avances (5; 1) y (2; 4).', '5 · 4 − 2 · 1 = 18'], ['Se toma la mitad.', 'Área = {18¦2} = 9']], RE('9')),
    ej(2, 'Con un vértice lejos del origen', '¿Cuál es el área del triángulo de vértices A(2; −1), B(6; 1) y C(3; 5)?', [DD.area], [['Se restan las coordenadas de A.', 'AB: Δx₁ = 4, Δy₁ = 2', 'AC: Δx₂ = 1, Δy₂ = 6'], ['Se restan los productos cruzados y se toma la mitad.', '4 · 6 − 1 · 2 = 22', 'Área = {22¦2} = 11']], RE('11')),
    ej(2, 'El vértice que falta', 'El baricentro de un triángulo es (2; 1). Dos vértices están en (−1; 4) y (5; 2). ¿Dónde está el tercero?', [DD.bari], [['Las tres x suman el triple de 2.', '−1 + 5 + x = 6', 'x = 2'], ['Las tres y suman el triple de 1.', '4 + 2 + y = 3', 'y = −3']], RE('(2; −3)')),
    ej(2, '¿Están en línea?', '¿Están en línea recta los puntos (−1; −3), (1; 1) y (4; 7)?', [DD.linea, DD.area], [['Los avances desde el primer punto son (2; 4) y (5; 10).', '2 · 10 − 5 · 4 = 0'], ['El determinante vale 0, así que el triángulo no tiene área.']], RE('sí')),
    ej(2, 'El área de un paralelogramo', 'Tres vértices seguidos de un paralelogramo son A(1; 1), B(6; 2) y C(8; 5). ¿Cuál es su área?', ['Una diagonal parte al paralelogramo en dos triángulos iguales', DD.area], [['Se halla el triángulo ABC con los lados que salen de B.', 'BA: Δx₁ = −5, Δy₁ = −1', 'BC: Δx₂ = 2, Δy₂ = 3', '−5 · 3 − 2 · (−1) = −13'], ['El triángulo mide la mitad de 13, y el paralelogramo, el doble del triángulo.', '2 · {13¦2} = 13']], RE('13')),
    ej(3, 'La chacra de Pilar', 'Una chacra triangular tiene esquinas en A(−3; 2), B(4; −1) y C(1; 6), en hm. Un hm² es una hectárea. ¿Cuántas hectáreas mide?', [DD.area], [['Los avances desde A son (7; −3) y (4; 4).', '7 · 4 − 4 · (−3) = 40', 'Área = {40¦2} = 20'],
      ['El 40 olvida la mitad. El 8 suma los productos, 28 − 12, en lugar de restarlos, y toma la mitad.'], ['El 24,5 es la mitad del rectángulo de 7 por 7 que la contiene, y el 49, el rectángulo entero.']], RE('20'), { alt: alt('20', 4, ['40', '8', '24,5', '49']) }),
    ej(3, 'Un vértice con área conocida', 'El triángulo de vértices (1; 1), (5; 1) y (3; n) tiene área 10, con n positivo. ¿Cuánto vale n?', ['Área de un triángulo: base por altura, entre 2'], [['La base es horizontal y mide 4.', '{4 · altura¦2} = 10', 'altura = 5'], ['La altura se cuenta desde y = 1.', 'n = 1 + 5 = 6'],
      ['El 5 es la altura, sin sumar 1. El 3,5 olvida el 2 de la fórmula: altura 2,5.'], ['El −4 está debajo de la base y no es positivo, y el 11 suma el área.']], RE('6'), { alt: alt('6', 1, ['5', '3,5', '−4', '11']) }),
    ej(3, 'Un cuadrilátero en dos partes', 'Un terreno tiene esquinas en (0; 0), (6; 1), (7; 5) y (1; 4), en orden. ¿Cuál es su área?', [DD.area, 'Una diagonal parte un cuadrilátero en dos triángulos'], [['La diagonal une (0; 0) con (7; 5). Primer triángulo, con (6; 1):', '6 · 5 − 7 · 1 = 23'], ['Segundo triángulo, con (1; 4):', '7 · 4 − 1 · 5 = 23'], ['Cada área es 11,5 y juntas suman 23.', '11,5 + 11,5 = 23'],
      ['El 46 olvida las dos mitades y el 11,5 cuenta un solo triángulo. El 35 es el rectángulo de 7 por 5, y el 17,5, su mitad.']], RE('23'), { alt: alt('23', 3, ['46', '11,5', '35', '17,5']) }),
    ej(3, 'Baricentro y punto medio', 'En el triángulo ABC, A está en (2; 8) y el punto medio de BC, en (5; −1). ¿Dónde está el baricentro?', [DD.bari, DD.medio], [['Las x de B y C suman el doble de 5; las y, el doble de −1.', 'x = {2 + 10¦3} = 4', 'y = {8 − 2¦3} = 2'],
      ['El (3,5; 3,5) promedia A con el punto medio, como si pesaran igual. El (3; 5) da a A el peso doble.'], ['El (12; 6) no divide entre 3. El (2,33; 2,33) suma una sola vez el punto medio: 7 entre 3.']], RE('(4; 2)'), { alt: alt('(4; 2)', 0, ['(3,5; 3,5)', '(3; 5)', '(12; 6)', '(2,33; 2,33)']) }),
    ej(3, 'Seis triángulos iguales', 'El triángulo A(0; 0), B(9; 0), C(3; 6) tiene baricentro G. ¿Cuál es el área del triángulo ABG?', [DD.bari, 'Área de un triángulo: base por altura, entre 2'], [['El baricentro está en (4; 2). AB es horizontal y mide 9, y la altura de G es 2.', '{9 · 2¦2} = 9'], ['Es un tercio del triángulo completo, que mide 27.', '{9 · 6¦2} = 27'],
      ['El 27 es el triángulo ABC y el 13,5, su mitad. El 18 olvida dividir entre 2, y el 4,5 es la sexta parte.']], RE('9'), { alt: alt('9', 2, ['27', '13,5', '18', '4,5']) }),
  ];
  // «En el mundo» 3. IETF, RFC 7946, The GeoJSON Format, §3.1.6 (abierto el 23 dic 2026): «A linear ring MUST follow the
  // right-hand rule with respect to the area it bounds, i.e., exterior rings are counterclockwise, and holes are clockwise».
  const MUNDO_3 = {
    hecho: 'En un mapa digital, el orden de las esquinas importa',
    parrafos: ['Muchos mapas de internet guardan cada distrito como una lista de esquinas con coordenadas, en un formato llamado GeoJSON. Su norma pide un orden: el borde de afuera se recorre en sentido antihorario, y el borde de un hueco, en sentido horario. Una laguna que está dentro de un distrito, por ejemplo, es un hueco.',
      'Un programa puede revisar ese orden sin dibujar nada, con el determinante de dos lados que salen de una esquina. Si da positivo, los tres puntos van en sentido antihorario; si da negativo, van en sentido horario. El tamaño del número es siempre el doble del área.'],
    pregunta: { texto: 'Un archivo guarda un triángulo así: (0; 0), (2; 5), (6; 1). ¿En qué sentido lo recorre?',
      opciones: [{ id: 'c', texto: 'horario, porque el determinante es −28', correcta: true },
        { id: 'signo', texto: 'antihorario, porque el determinante es 28', error: 'AREA-ORDEN', siFuera: 'Bien multiplicar en cruz: 2 y 30. Pero el orden de la resta es 2 · 1 − 6 · 5, y sale −28. Con 28 el recorrido sería al revés.' },
        { id: 'nada', texto: 'no se puede saber sin dibujarlo', error: 'AREA-SIN-DIBUJO', siFuera: 'Dibujarlo también sirve. Pero el signo del determinante ya lo dice: por eso un programa puede revisar miles de bordes.' }],
      porque: 'Los avances desde (0; 0) son (2; 5) y (6; 1): 2 · 1 − 6 · 5 = −28. El signo negativo indica sentido horario.' },
    fuente: 'IETF, RFC 7946, «The GeoJSON Format» (rfc-editor.org).',
    voz: 'Para el área se quita el signo. Para el orden, el signo es la respuesta.',
  };
  const jTri = v => manija(tri([[-3, -3], [3, -3], [v.x, v.y]], { base: cuadricula([-5, 5], [-5, 5]), G: true, lados: [225, 315, 90], segmentos: [{ de: 'C', a: [v.x, -3], color: 'o', grosor: 'fino', discontinua: true }], alt: `Triángulo de base AB y vértice C${par(v.x, v.y)}; su área es ${f(3 * (v.y + 3))} y su baricentro está en ${par(v.x / 3, (v.y - 6) / 3)}` }), 'C');
  const PQR = [[1, 1], [2, 6], [5, 2]];
  const area = {
    id: 'baricentro-area',
    titulo: 'Baricentro y área con coordenadas',
    pregunta: '¿Cómo se halla el área de un triángulo si solo tienes las coordenadas de sus vértices?',
    temas: ['Baricentro y área con coordenadas'],
    pieza: GF,
    aprendizaje: 'El baricentro promedia los tres vértices, y el área es la mitad del valor absoluto de un determinante hecho con dos lados.',
    actividad: 'Mover un vértice de un triángulo y ver cuándo cambian su área y su baricentro.',
    lee: { tarjetas: [
      { titulo: 'Medir sin pisar', texto: 'Para medir un terreno, un topógrafo anota las coordenadas de sus esquinas. Con esos números puede calcular el área en la oficina, sin volver a caminar el terreno. En esta idea aprenderás la cuenta para un terreno de tres esquinas.' },
      { titulo: 'El punto de equilibrio', texto: 'Un triángulo de cartón se sostiene sobre un dedo si lo pones justo debajo de un punto: el baricentro, G. Como los tres vértices pesan lo mismo, sus coordenadas son el promedio de los tres.', ecuacion: ['G = ', { frac: ['suma de los tres vértices', '3'] }] },
      { titulo: 'Dos productos cruzados', texto: 'Dos lados que salen del mismo vértice tienen, cada uno, su Δx y su Δy. Con esos cuatro números se arma el determinante: el Δx de un lado por el Δy del otro, menos el producto que falta. El área del triángulo sale de ese número.', ecuacion: EC('Δx₁ · Δy₂ − Δx₂ · Δy₁') },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'La base AB está fija. Arrastra C y mira qué le pasa al área y qué le pasa a G.',
      mision: { texto: 'Haz que el área valga 18 y que G quede sobre el eje y.', logrado: v => v.y === 3 && v.x === 0, bien: 'Listo: la altura decide el área, y al correr C de lado se corre G.', pista: 'La base mide 6. ¿Qué altura da 18? Después corre C de lado.' },
      voz: 'Mueve C solo de lado. ¿Qué número no cambia?',
      leyenda: [{ s: VE('altura'), t: 'la línea de guiones que baja de C' }, { s: RE('Área'), t: 'la región sombreada' }, { s: RE('G'), t: 'el baricentro' }],
      controles: [
        { id: 'x', etiqueta: 'x de C', color: 'c-i', min: -3, max: 3, paso: 3, inicio: 3, decimales: 0 },
        { id: 'y', etiqueta: 'y de C', color: 'c-o', min: 0, max: 3, paso: 3, inicio: 0, decimales: 0 },
      ],
      arrastres: [{ id: 'vertice-c', etiqueta: 'vértice C', donde: v => enPantalla(jTri(v), [v.x, v.y]), mover: (q, v) => { const [x, y] = alPlano(jTri(v), q); return { x, y }; } }],
      dibujo: v => ({ datos: jTri(v), estado: {} }),
      lectura: v => EC(`Área = {6 · ${f(v.y + 3)}¦2} = ${f(3 * (v.y + 3))}`, `G${par(v.x / 3, (v.y - 6) / 3)}`),
      minimo: 3,
    },
    predice: {
      pregunta: '¿Cuál es el área del triángulo de vértices P = (1; 1), Q = (2; 6) y R = (5; 2)?',
      datos: ['Determinante de los dos lados que salen de P: Δx₁ · Δy₂ − Δx₂ · Δy₁'],
      voz: 'Ningún lado es horizontal: usa los dos lados que salen de P.',
      opciones: [
        { id: 'c', texto: '9,5', correcta: true },
        { id: 'mitad', texto: '19', error: 'AREA-MITAD', siFuera: 'Bien restar los productos cruzados. Pero 19 es el doble del área: falta tomar la mitad.' },
        { id: 'abs', texto: '−9,5', error: 'AREA-SIN-ABS', siFuera: 'Bien la cuenta y la mitad. Pero un área no puede ser negativa: el signo de −9,5 solo dice en qué sentido se recorrieron los vértices.' },
        { id: 'caja', texto: '20', error: 'AREA-CAJA', siFuera: 'Bien buscar un rectángulo que lo contenga: mide 4 por 5. Pero el triángulo no lo llena, y falta quitar las tres esquinas que sobran de los 20.' },
      ],
      dibujo: { datos: tri(PQR, { base: cuadricula([-1, 7], [-1, 8]), nombres: 'PQR', sinArea: true, alt: 'Triángulo de vértices P(1; 1), Q(2; 6) y R(5; 2)' }), estado: {} },
      revelar: { datos: tri(PQR, { base: cuadricula([-1, 7], [-1, 8]), nombres: 'PQR', otros: [mudo('E1', [1, 6]), mudo('E2', [5, 6]), mudo('E3', [5, 1])], segmentos: [['P', 'E1'], ['E1', 'E2'], ['E2', 'E3'], ['E3', 'P']].map(([a, b]) => ({ de: a, a: b, grosor: 'fino', discontinua: true })), alt: 'El triángulo PQR dentro de un rectángulo de 4 por 5: sobran tres esquinas' }), estado: {} },
      coincide: 'Coincide: 1 · 1 − 4 · 5 es −19, y la mitad de 19 es 9,5.',
      noCoincide: 'Revisemos: los lados que salen de P avanzan (1; 5) y (4; 1). El determinante es 1 · 1 − 4 · 5 = −19, y la mitad de su valor absoluto es 9,5.',
    },
    mira: {
      haz: ['Resta los productos', 'Comprueba con un rectángulo', 'Compara las dos cuentas'],
      voz: 'Sigue los dos lados que salen de P.',
      datos: tri(PQR, { base: cuadricula([-1, 7], [-1, 8]), nombres: 'PQR', c: { a: 1 }, otros: [mudo('E1', [1, 6]), mudo('E2', [5, 6]), mudo('E3', [5, 1])],
        segmentos: [['P', 'E1'], ['E1', 'E2'], ['E2', 'E3'], ['E3', 'P']].map(([a, b]) => ({ de: a, a: b, grosor: 'fino', discontinua: true, desde: 2 })), alt: 'El triángulo PQR y el rectángulo de 4 por 5 que lo contiene' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Desde P salen dos lados. Se escriben sus avances, con su signo.', ecuacion: EC('PQ: Δx₁ = 1, Δy₁ = 5', 'PR: Δx₂ = 4, Δy₂ = 1') },
        { estado: { corte: 1 }, texto: 'Se restan los productos cruzados y se toma la mitad del valor absoluto.', ecuacion: EC('1 · 1 − 4 · 5 = −19', 'Área = {|−19|¦2} = 9,5') },
        { estado: { corte: 2 }, texto: 'Se comprueba con un rectángulo de 4 por 5. Sobran tres triángulos rectángulos en las esquinas.', ecuacion: ['20 − 2,5 − 6 − 2 = 9,5'] },
        { estado: { corte: 2 }, texto: 'La cuenta del rectángulo da lo mismo, pero hay que dibujar. El determinante solo pide restar y multiplicar, y sirve en cualquier posición.' },
      ],
    },
    regla: {
      texto: 'El baricentro G promedia los tres vértices. Para el área se toman los dos lados que salen de un mismo vértice: se restan sus productos cruzados y se toma la mitad del valor absoluto. Si sale 0, los tres puntos están en línea.',
      ecuacion: EC('Área = {|Δx₁ · Δy₂ − Δx₂ · Δy₁|¦2}', 'A(0; −1), B(6; 1), C(3; 6)', 'AB: Δx₁ = 6, Δy₁ = 2', 'AC: Δx₂ = 3, Δy₂ = 7', '6 · 7 − 3 · 2 = 36', 'Área = {36¦2} = 18', 'x de G = {0 + 6 + 3¦3} = 3', 'y de G = {−1 + 1 + 6¦3} = 2', 'G(3; 2)'),
      condicion: 'los dos lados salen del mismo vértice y sus avances se restan en el mismo orden.',
      voz: 'Elige el vértice con los números más fáciles de restar.',
      dibujo: FIG(tri([[0, -1], [6, 1], [3, 6]], { base: cuadricula([-2, 8], [-3, 7]), G: true, alt: 'Triángulo A(0; −1), B(6; 1), C(3; 6) con baricentro G(3; 2)' })),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: GF, voz: 'Ubica los puntos en tu cuaderno y anota los avances desde uno de ellos.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: la pendiente es la tangente de la inclinación ----------
  // Cambia: Δx y Δy · Permanece: el punto de partida · Progresa: m y θ juntos · Se reserva: una pendiente con raíz (la
  // predicción) · Debe verse: si la recta baja, m es negativa y θ pasa de 90°; θ nunca es negativo.
  // La inclinación se marca en el punto más bajo del triángulo: de la horizontal, hacia la derecha, a la recta, hacia arriba.
  function inclinada(A, B, o = {}) {
    const sube = B[1] > A[1], L = sube ? A : B, H = sube ? B : A, dxx = B[0] - A[0], dyy = B[1] - A[1], c = o.c || {}, ancho = o.ancho || Math.max(1.6, Math.abs(dxx) * 0.6);
    // Si la recta baja, el triángulo va por debajo: su ángulo agudo queda junto al suplemento, que es θ.
    const Q = sube ? [B[0], A[1]] : [A[0], B[1]], base = o.base || marco([A, B, [L[0] + ancho, L[1]]]);
    return orienta(Object.assign({}, base, { alt: o.alt || `Recta que pasa por A${par(...A)} y B${par(...B)}`,
      puntos: [pt('A', A, { rotulo: o.A === undefined ? 'A' : o.A, lado: sube ? 200 : 45 }), pt('B', B, { rotulo: o.B === undefined ? 'B' : o.B, lado: o.ladoB === undefined ? (sube ? 110 : 250) : o.ladoB, lejos: o.lejosB }), mudo('Q', Q), mudo('L', L), mudo('H', H), mudo('R', [L[0] + ancho, L[1]])],
      segmentos: [{ de: 'A', a: 'B', recta: true, grosor: 'variable' }, ...(o.sinAvances || !dxx ? [] : [{ de: sube || !dyy ? 'A' : 'B', a: dyy ? 'Q' : 'B', color: 'i', grosor: 'variable', discontinua: true, texto: o.dx, hacia: [0, -1], desde: c.x }, ...(dyy ? [{ de: 'Q', a: sube ? 'B' : 'A', color: 'o', grosor: 'variable', discontinua: true, texto: o.dy, hacia: [sube ? 1 : -1, 0], desde: c.x }] : [])]),
        ...(o.th === undefined || !dyy ? [] : [{ de: 'L', a: 'R', grosor: 'fino', desde: c.t }])],
      angulos: o.th === undefined || !dyy ? [] : [{ en: 'L', de: 'R', a: 'H', color: 'h', texto: o.th, radio: o.radio || 22, desde: c.t }] }));
  }
  const theta = (dxx, dyy) => { const t = U.grados(Math.atan2(dyy, dxx)); return t < 0 ? t + 180 : t; };
  const TAN = { 30: '√3/3', 60: '√3', 120: '−√3', 135: '−1', 150: '−√3/3', 37: '3/4', 53: '4/3', 127: '−4/3', 143: '−3/4' };
  const INV = { 30: '√3', 60: '√3/3', 120: '−√3/3', 150: '−√3', 37: '4/3', 53: '3/4', 127: '−3/4', 143: '−4/3' };
  const aprox = th => [37, 53, 127, 143].includes(th);
  const datoTan = th => (aprox(th) ? DD.t37 : DD.notables);
  const CABLES = ['El cable de un poste', 'El borde de un techo', 'Una escalera apoyada en un muro', 'La baranda de una grada', 'El riel de un funicular'];
  function casoDeAngulo(r) {
    const th = r.uno([[30, 53], [135, 127], [60, 37], [150, 143], [120]][r.variante]), m = TAN[th], obt = th > 90, ag = obt ? 180 - th : th, ap = aprox(th), sin = obt ? m.slice(1) : `−${m}`;
    const rad = th * Math.PI / 180, B = [3 * Math.cos(rad) + (obt ? 3 : 0), 3 * Math.sin(rad)], A = [obt ? 3 : 0, 0];
    return { pregunta: `${CABLES[r.variante]} se dibuja en el plano como una recta con una inclinación de ${th}°. ¿Cuál es${ap ? ', aproximadamente,' : ''} su pendiente?`, datos: [DD.tan, datoTan(th), ...(obt ? [DD.supl] : [])],
      ops: opciones(m,
        mal('signo', sin, 'PEND-SIGNO', `usar la tangente de ${ag}°`, obt ? 'la inclinación pasa de 90°, así que la recta baja y su pendiente es negativa' : 'la inclinación es aguda, así que la recta sube y su pendiente es positiva'),
        INV[th] ? mal('inversa', INV[th], 'PEND-INVERSA', 'fijarse en el signo', 'se dividió el avance horizontal entre el vertical, y la tangente es al revés') : null,
        mal('grados', f(th / 45), 'INCL-PROPORCIONAL', 'recordar que con 45° la pendiente es 1', 'la pendiente no crece en proporción al ángulo'),
        mal('seno', f(Math.round(Math.sin(rad) * 100) / 100), 'PEND-SENO', 'usar una razón trigonométrica', 'ese es el seno, y la pendiente compara los dos catetos entre sí')),
      sol: [obt ? `La pendiente es la tangente de la inclinación. Como ${th}° pasa de 90°, se usa su suplemento, ${ag}°.` : 'La pendiente es la tangente de la inclinación.', obt ? `m = tan ${th}° = −tan ${ag}°` : `m = tan ${th}°`, `m ${ap ? '≈' : '='} ${m}`],
      dib: FIG(inclinada(A, B, { base: { vista: { x: [-2, 5.5], y: [-1, 4] }, ejes: true }, A: '', B: '', sinAvances: true, ancho: 1.8, th: `${th}°`, alt: `Recta con una inclinación de ${th}°` })),
      pasos: [P('pide', 'Piden la pendiente, que es un número, y dan la inclinación, que es un ángulo.'), P('regla', 'Las une la tangente: el cateto vertical entre el horizontal es lo mismo que Δy entre Δx.', 'm = tan θ'),
        P('cuentas', obt ? `El ángulo ${th}° es obtuso. Su suplemento es 180° − ${th}° = ${ag}°, y la tangente cambia de signo.` : `Busco la tangente de ${th}° entre las conocidas.`, obt ? `tan ${th}° = −tan ${ag}°` : `m = tan ${th}°`, `m ${ap ? '≈' : '='} ${m}`),
        P('sentido', obt ? 'La recta baja hacia la derecha, y una pendiente negativa dice justamente eso.' : `La recta sube, así que la pendiente es positiva. ${ag > 45 ? 'Como pasa de 45°, sube más de lo que avanza.' : 'Como no llega a 45°, sube menos de lo que avanza.'}`)],
      resp: RE(m), _v: { tipo: 'de-angulo', th } };
  }
  const VISTAS = ['Un cable recto pasa', 'La ladera de un cerro se dibuja como una recta que pasa', 'Un rayo de luz pasa', 'La cuerda tensa de una cometa pasa', 'Una viga recta pasa'];
  function casoDePuntos(r) {
    const [p, q] = r.uno([[1, 1], [4, 3], [3, 4]]), s = r.signo(), k = p === 1 ? r.ent(2, 7) : r.ent(1, 2), A = [r.ent(-5, 3), r.ent(-5, 5)], B = [A[0] + k * p, A[1] + s * k * q], ag = { '1,1': 45, '4,3': 37, '3,4': 53 }[[p, q]], th = s > 0 ? ag : 180 - ag, ap = ag !== 45, m = s * q / p, u = t => `${f(t)}°`;
    return { pregunta: `${VISTAS[r.variante]} por A${par(...A)} y B${par(...B)}. ¿Cuál es${ap ? ', aproximadamente,' : ''} su ángulo de inclinación?`, datos: [DD.pend, DD.tan, ap ? DD.t37 : DD.notables, ...(s < 0 ? [DD.supl] : [])],
      ops: opciones(u(th),
        s < 0 ? mal('negativo', u(-ag), 'INCL-NEGATIVA', `hallar que la pendiente es ${frac(s * q, p)}`, 'la inclinación se mide desde el eje x hacia arriba y va de 0° a 180°, nunca es negativa') : null,
        mal('signo', u(180 - th), 'PEND-SIGNO', `hallar el tamaño de la pendiente, ${frac(q, p)}`, `se perdió el signo: de A a B la recta ${s > 0 ? 'sube' : 'baja'}`),
        ap ? mal('inversa', u(s > 0 ? 90 - ag : 90 + ag), 'INCL-COMPLEMENTO', 'usar los dos avances', 'se dividió el horizontal entre el vertical, y sale el otro ángulo del triángulo') : null,
        mal('grados', u(m), 'PEND-GRADOS', `hallar la pendiente, ${frac(s * q, p)}`, 'la pendiente no se mide en grados, y falta buscar el ángulo que tiene esa tangente'),
        mal('recto', '90°', 'INCL-RECTO', 'pensar en un ángulo', 'solo una recta vertical tiene esa inclinación')),
      sol: ['Primero la pendiente; después, el ángulo con esa tangente.', `m = {${f(s * k * q)}¦${f(k * p)}}${k > 1 ? ` = ${frac(s * q, p)}` : ''}`, `θ ${ap ? '≈' : '='} ${s < 0 ? `180° − ${ag}° = ` : ''}${th}°`],
      dib: FIG(inclinada(A, B, { dx: f(k * p), dy: f(k * q), th: `${th}°`, alt: `Recta por A y B con una inclinación de ${th}°` })),
      pasos: [P('pide', 'Piden un ángulo: el que forma la recta con el eje x, medido hacia arriba.'), P('cuentas', 'Con dos puntos se halla la pendiente.', `m = {${f(B[1])} − ${pz(A[1])}¦${f(B[0])} − ${pz(A[0])}} = {${f(s * k * q)}¦${f(k * p)}}${k > 1 ? ` = ${frac(s * q, p)}` : ''}`),
        P('regla', 'La pendiente es la tangente de la inclinación. Busco el ángulo agudo con esa tangente, sin el signo.', `tan ${ag}° ${ap ? '≈' : '='} ${frac(q, p)}`),
        P('cuentas', s < 0 ? 'La pendiente es negativa, así que la inclinación es obtusa: se toma el suplemento.' : 'La pendiente es positiva, así que la inclinación es ese mismo ángulo agudo.', `θ ${ap ? '≈' : '='} ${s < 0 ? `180° − ${ag}° = ` : ''}${th}°`),
        P('sentido', s < 0 ? 'La recta baja hacia la derecha, y su inclinación pasa de 90°. Coinciden.' : 'La recta sube hacia la derecha, y su inclinación es menor que 90°. Coinciden.')],
      resp: RE(u(th)), _v: { tipo: 'de-puntos', A, B } };
  }
  function casoLlegada(r) {
    const [ag, p, q] = r.uno([[45, 1, 1], [37, 4, 3], [53, 3, 4]]), s = r.signo(), k = p === 1 ? r.ent(3, 8) : r.ent(1, 3), A = [r.ent(-5, 4), r.noCero(-5, 6)], x1 = A[0] + k * p, y1 = A[1] + s * k * q, th = s > 0 ? ag : 180 - ag, ap = ag !== 45;
    return { pregunta: `Una recta pasa por A${par(...A)} y su inclinación es de ${th}°. ¿Cuánto vale${ap ? ', aproximadamente,' : ''} su y cuando x vale ${f(x1)}?`, datos: [DD.pend, DD.tan, ap ? DD.t37 : DD.notables, ...(s < 0 ? [DD.supl] : [])],
      ops: opciones(f(y1),
        mal('sin-a', f(s * k * q), 'SOLO-AVANCE', 'hallar el avance vertical', 'falta sumarlo a la y de A'),
        mal('signo', f(A[1] - s * k * q), 'PEND-SIGNO', 'hallar el tamaño del avance vertical', `con ${th}° la recta ${s > 0 ? 'sube' : 'baja'}, y se fue para el otro lado`),
        ap ? mal('inversa', f(Math.round((A[1] + s * k * p * p / q) * 100) / 100), 'PEND-INVERSA', 'multiplicar la pendiente por el avance horizontal', `se usó ${frac(p, q)} en lugar de ${frac(q, p)}`) : null,
        mal('origen', f(Math.round((s * q / p) * x1 * 100) / 100), 'PEND-ORIGEN-CERO', 'usar la pendiente', 'se multiplicó por la x completa, como si la recta saliera del origen'),
        mal('horizontal', f(A[1] + k * p), 'PEND-SOLO-DX', 'partir de la y de A', 'se sumó el avance horizontal, y falta multiplicarlo por la pendiente')),
      sol: ['La pendiente sale de la inclinación, y con ella el avance vertical.', `m = tan ${th}° ${ap ? '≈' : '='} ${frac(s * q, p)}`, `Δy ${ap ? '≈' : '='} ${/\//.test(frac(q, p)) ? `(${frac(s * q, p)})` : pz(s)} · ${f(k * p)} = ${f(s * k * q)}`, `y ${ap ? '≈' : '='} ${f(A[1])} ${s > 0 ? '+' : '−'} ${f(k * q)} = ${f(y1)}`],
      dib: FIG(inclinada(A, [x1, y1], { dx: f(k * p), dy: f(k * q), th: `${th}°`, B: '', alt: `La recta pasa por ${par(x1, y1)}` })),
      pasos: [P('pide', `Piden la altura de la recta en x = ${f(x1)}.`), P('datos', 'La inclinación da la pendiente.', `m = tan ${th}° ${ap ? '≈' : '='} ${frac(s * q, p)}`), P('regla', 'La pendiente dice cuánto cambia la y por cada unidad que avanza la x.', 'Δy = m · Δx'),
        P('cuentas', 'Hallo el avance horizontal desde A, y con él, el vertical.', `Δx = ${f(x1)} − ${pz(A[0])} = ${f(k * p)}`, `Δy ${ap ? '≈' : '='} ${f(s * k * q)}`, `y ${ap ? '≈' : '='} ${f(A[1])} ${s > 0 ? '+' : '−'} ${f(k * q)} = ${f(y1)}`),
        P('sentido', `Con ${th}° la recta ${s > 0 ? 'sube, y la y pasó' : 'baja, y la y pasó'} de ${f(A[1])} a ${f(y1)}.`)],
      resp: RE(f(y1)), _v: { tipo: 'llegada', A, x1, th } };
  }
  const TIPOS4 = [casoDeAngulo, casoDePuntos, casoLlegada];
  const EJEMPLOS_4 = [
    ej(1, 'Pendiente con dos puntos', '¿Cuál es la pendiente de la recta que pasa por (−1; 4) y (3; −2)?', [DD.pend], [['Las dos restas van en el mismo orden: el segundo punto menos el primero.', 'm = {−2 − 4¦3 − (−1)} = {−6¦4} = −{3¦2}']], RE('−3/2')),
    ej(1, 'De 45° a un número', 'Una recta tiene una inclinación de 45°. ¿Cuál es su pendiente?', [DD.tan], [['En un triángulo de 45°, los dos catetos son iguales.', 'm = tan 45° = 1']], RE('1')),
    ej(1, 'La raíz de 3', 'Una recta tiene pendiente √3. ¿Cuál es su inclinación?', [DD.tan, DD.notables], [['Se busca el ángulo que tiene esa tangente.', 'tan θ = √(3)', 'θ = 60°']], RE('60°')),
    ej(1, 'Una recta horizontal', '¿Cuál es la pendiente de la recta que pasa por (−2; 5) y (6; 5)?', [DD.pend], [['La recta avanza sin subir ni bajar.', 'm = {5 − 5¦6 − (−2)} = {0¦8} = 0']], RE('0')),
    ej(1, 'Sube o baja', 'Una recta tiene una inclinación de 110°. ¿Su pendiente es positiva o negativa?', [DD.tan], [['Pasa de 90°, así que la recta baja hacia la derecha: por cada paso que avanza, la y disminuye.']], RE('negativa')),
    ej(2, 'El suplemento', 'Una recta tiene una inclinación de 150°. ¿Cuál es su pendiente?', [DD.tan, DD.notables, DD.supl], [['El suplemento de 150° es 30°.', 'tan 150° = −tan 30°'], ['La pendiente es negativa porque la recta baja.', 'm = −{√3¦3}']], RE('−√3/3')),
    ej(2, 'De dos puntos al ángulo', '¿Cuál es la inclinación de la recta que pasa por (2; 7) y (6; 3)?', [DD.pend, DD.tan, DD.notables, DD.supl], [['Primero la pendiente.', 'm = {3 − 7¦6 − 2} = −1'], ['Como tan 45° = 1 y la pendiente es negativa, se toma el suplemento.', 'θ = 180° − 45° = 135°']], RE('135°')),
    ej(2, 'Un techo de 37°', 'Un techo sube con una inclinación de 37° y avanza 8 m en horizontal. ¿Cuántos metros sube, aproximadamente?', [DD.tan, DD.pend, DD.t37, NO_ESC], [['La inclinación da la pendiente.', 'm = tan 37° ≈ {3¦4}'], ['Por cada 4 que avanza sube 3.', 'Δy ≈ {3¦4} · 8 = 6']], RE('6 m'),
      { figura: FIG({ alt: 'Esquema: un techo que sube con 37° de inclinación y avanza 8 m en horizontal', vista: { x: [-1, 9], y: [-1, 6] }, puntos: [mudo('L', [0, 0]), mudo('Q', [8, 0]), mudo('H', [8, 5.2])], segmentos: [{ de: 'L', a: 'H', grosor: 'variable' }, { de: 'L', a: 'Q', color: 'i', grosor: 'variable', discontinua: true, texto: '8 m' }, { de: 'Q', a: 'H', color: 'o', grosor: 'variable', discontinua: true, texto: '?' }], angulos: [{ en: 'L', de: 'Q', a: 'H', color: 'h', texto: '37°' }, { en: 'Q', de: 'L', a: 'H' }] }) }),
    ej(2, 'La recta vertical', '¿Cuál es la inclinación de la recta que pasa por (4; −1) y (4; 6)? ¿Y su pendiente?', [DD.pend], [['Los dos puntos tienen x = 4: la recta es vertical y forma 90° con el eje x.', 'Δx = 4 − 4 = 0'], ['Dividir entre 0 no se puede. La recta no tiene pendiente, y por eso tampoco existe tan 90°.']], RE('90°; no tiene pendiente')),
    ej(2, 'Una coordenada que falta', 'La recta que pasa por (1; 2) y (n; 8) tiene una inclinación de 45°. ¿Cuánto vale n?', [DD.pend, DD.tan, DD.notables], [['Con 45° la pendiente es 1: sube lo mismo que avanza.', '8 − 2 = 6'], ['También avanza 6.', 'n = 1 + 6 = 7']], RE('7')),
    ej(3, 'La inclinación de un lado', 'Un triángulo tiene vértices A(−2; 1), B(2; 4) y C(5; 0). ¿Cuál es, aproximadamente, la inclinación del lado BC?', [DD.pend, DD.tan, DD.t37, DD.supl], [['Se halla la pendiente de BC.', 'm = {0 − 4¦5 − 2} = −{4¦3}'], ['El ángulo agudo con tangente 4/3 mide 53°. La recta baja.', 'θ ≈ 180° − 53° = 127°'],
      ['El 53° pierde el signo y el −53° mide hacia abajo. El 143° usa 3/4, y el 37° es la inclinación de AB.']], RE('127°'), { alt: alt('127°', 1, ['53°', '−53°', '143°', '37°']) }),
    ej(3, 'La mitad del ángulo', 'Una recta tiene una inclinación de 60°. Otra tiene la mitad de esa inclinación. ¿Entre cuánto se divide la pendiente?', [DD.tan, DD.notables], [['Se hallan las dos pendientes.', 'tan 60° = √(3)', 'tan 30° = {√3¦3}'], ['Se divide la primera entre la segunda.', '√(3) ÷ {√3¦3} = 3'],
      ['El 2 cree que la pendiente crece igual que el ángulo. El √3 es solo la primera pendiente y el 30 es el ángulo.'], ['El 1,5 no sale de ninguna de las dos tangentes: es la mitad de 3.']], RE('entre 3'), { alt: alt('entre 3', 3, ['entre 2', 'entre √3', 'entre 1,5', 'entre 30']) }),
    ej(3, 'Hasta tocar el eje', 'Una recta pasa por (−1; 9) con una inclinación de 143°. ¿En qué punto corta, aproximadamente, al eje x?', [DD.tan, DD.t37, DD.supl, DD.eje], [['La recta baja 3 por cada 4 que avanza.', 'm = −tan 37° ≈ −{3¦4}'], ['Tiene que bajar 9, así que avanza 12.', '−1 + 12 = 11'],
      ['El (12; 0) olvida partir de −1. El (5,75; 0) usa 4/3: avanza 6,75.'], ['El (−13; 0) avanza a la izquierda y el (0; 8,25) es el corte con el eje y.']], RE('(11; 0)'), { alt: alt('(11; 0)', 4, ['(12; 0)', '(5,75; 0)', '(−13; 0)', '(0; 8,25)']) }),
    ej(3, 'La recta que gira', 'Una recta de pendiente 1 gira 90° en sentido antihorario alrededor de uno de sus puntos. ¿Cuál es su nueva pendiente?', [DD.tan, DD.notables, DD.supl], [['Su inclinación era de 45°, y aumenta 90°.', '45° + 90° = 135°'], ['Con 135° la recta baja.', 'm = tan 135° = −1'],
      ['El 1 no cambia nada. El 0 y «no tiene» serían una recta horizontal y una vertical: giros de 135° y de 45°.'], ['El 2 suma 1 por cada 90°, como si la pendiente creciera igual que el ángulo.']], RE('−1'), { alt: alt('−1', 0, ['1', '0', 'no tiene', '2']) }),
    ej(3, 'Tres pendientes en orden', 'Las rectas r, s y t tienen inclinaciones de 30°, 100° y 135°. ¿Cuál es el orden de sus pendientes, de menor a mayor?', [DD.tan], [['La pendiente de r es positiva. Las de s y t son negativas porque pasan de 90°.'], ['s está casi vertical y baja mucho más que t, así que su pendiente es la menor.', 'tan 100° ≈ −5,67', 'tan 135° = −1', 'tan 30° ≈ 0,58'],
      ['El orden r, s, t sigue los ángulos, y t, s, r lo invierte. En r, t, s y en t, r, s alguna negativa queda después de la positiva.']], RE('s, t, r'), { alt: alt('s, t, r', 2, ['r, s, t', 't, s, r', 'r, t, s', 't, r, s']) }),
  ];
  // «En el mundo» 4. USGS, Geology of Great Sand Dunes National Park (abierto el 23 dic 2026): «This is called the angle of
  // repose and is usually around 30-34°, but depends on factors such as grain size, wind speed, and roundedness of the individual
  // grains». Rehecho: tan 30° ≈ 0,58 y tan 34° ≈ 0,67; 30/0,67 ≈ 45.
  const MUNDO_4 = {
    hecho: 'Una duna no puede ser tan empinada como quiera',
    parrafos: ['Si echas arena seca en un montón, los lados se inclinan hasta cierto ángulo y ahí se detienen. Si agregas más, la arena resbala y el ángulo vuelve al mismo valor. Se llama ángulo de reposo, y en las dunas suele estar entre 30° y 34°.',
      'La tangente convierte ese ángulo en una pendiente: con 34°, la arena sube unos 67 cm por cada metro que avanza. Con otro tamaño de grano o con granos más redondos el ángulo cambia un poco, y la pendiente también.'],
    pregunta: { texto: 'La cara de una duna tiene una inclinación de 30° y sube 20 m. Si tan 30° ≈ 0,58, ¿cuánto avanza en horizontal, más o menos?',
      opciones: [{ id: 'c', texto: '34 m', correcta: true },
        { id: 'multiplica', texto: '12 m', error: 'PEND-INVERSA', siFuera: 'Bien usar la tangente de 30°. Pero al multiplicar 20 por 0,58 se trata a los 20 m como avance horizontal, y son la subida.' },
        { id: 'igual', texto: '20 m', error: 'INCL-45', siFuera: 'Sube y avanza lo mismo solo si la inclinación es de 45°. Con 30° la cara es más tendida, así que avanza más de lo que sube.' }],
      porque: 'La pendiente es subida entre avance: 0,58 = 20 ÷ avance. El avance es 20 ÷ 0,58, unos 34 m.' },
    fuente: 'U.S. Geological Survey, «Geology of Great Sand Dunes National Park» (usgs.gov).',
    voz: 'La próxima vez que veas un montón de arena, mira su inclinación.',
  };
  const jPen = v => manija(inclinada([1, -3], [1 + v.x, -3 + v.y], { base: cuadricula([-2, 7.5], [-8, 3]), dx: 'Δx', dy: v.y ? 'Δy' : undefined, th: 'θ', A: '', ancho: v.x === 1 && v.y > 0 ? 3 : 2, radio: v.x === 1 && v.y > 0 ? (v.y > 2 ? 14 : 44) : 22, ladoB: v.y < 0 ? 270 : undefined, lejosB: v.y < 0 ? (v.x < 3 ? 20 : 6) : undefined, alt: `Recta que sale de (1; −3), avanza ${v.x} y ${v.y < 0 ? 'baja' : 'sube'} ${Math.abs(v.y)}; su inclinación es de ${f(theta(v.x, v.y), 0)}°` }), 'B');
  const pendiente = {
    id: 'pendiente',
    titulo: 'La pendiente es una tangente',
    pregunta: '¿Cómo se pasa del ángulo de una recta a su pendiente, y al revés?',
    temas: ['Pendiente e inclinación'],
    pieza: GF,
    aprendizaje: 'La pendiente es Δy entre Δx, y es también la tangente del ángulo de inclinación: positiva si es agudo y negativa si es obtuso.',
    actividad: 'Inclinar una recta y leer juntos su pendiente y su ángulo.',
    lee: { tarjetas: [
      { titulo: 'Dos maneras de decir lo mismo', texto: 'La inclinación de una escalera se puede decir con un ángulo o con dos medidas: cuánto sube y cuánto avanza. En el plano pasa igual. El ángulo se llama inclinación, θ («teta»), y el número que compara las dos medidas se llama pendiente, m.', ecuacion: EC('m = {Δy¦Δx}') },
      { titulo: 'La tangente las une', texto: 'Los dos avances son los catetos de un triángulo rectángulo. El vertical es el cateto opuesto a θ y el horizontal es el adyacente. Opuesto entre adyacente es la tangente, así que la pendiente y el ángulo quedan unidos.', ecuacion: EC('m = tan θ') },
      { titulo: 'Desde dónde se mide θ', texto: 'La inclinación se mide siempre igual: se parte del eje x, hacia la derecha, y se gira en sentido antihorario hasta la recta. Por eso va de 0° a 180° y nunca es negativa, aunque la recta baje.' },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La recta sale de (1; −3). Arrastra B y mira su pendiente y su ángulo θ.',
      mision: { texto: 'Consigue una recta que baje y cuya inclinación sea de 135° exactos.', logrado: v => v.y === -v.x, bien: 'Listo: baja lo mismo que avanza. Búscala con otro Δx y compara m.', pista: 'Con 135° el ángulo de abajo mide 45°: los dos catetos son iguales.' },
      voz: 'Pasa Δy de positivo a negativo. ¿Qué hace θ?',
      leyenda: [{ s: HO('Δx'), t: 'el avance horizontal' }, { s: VE('Δy'), t: 'el avance vertical' }, { s: AG('θ'), t: 'la inclinación' }, { s: RE('m'), t: 'la pendiente' }],
      controles: [
        { id: 'x', etiqueta: 'Δx', color: 'c-i', min: 1, max: 4, paso: 1, inicio: 2, decimales: 0 },
        { id: 'y', etiqueta: 'Δy', color: 'c-o', min: -4, max: 4, paso: 1, inicio: 3, decimales: 0 },
      ],
      arrastres: [{ id: 'punto-b', etiqueta: 'punto B', donde: v => enPantalla(jPen(v), [1 + v.x, -3 + v.y]), mover: (q, v) => { const [x, y] = alPlano(jPen(v), q); return { x: x - 1, y: y + 3 }; } }],
      dibujo: v => ({ datos: jPen(v), estado: {} }),
      lectura: v => { const t = theta(v.x, v.y), e = Number.isInteger(+t.toFixed(6)); return EC(`m = {${f(v.y)}¦${f(v.x)}}${v.x === 1 ? ` = ${f(v.y)}` : mcd(v.y, v.x) > 1 || v.y === 0 ? ` = ${frac(v.y, v.x)}` : ''}`, `θ ${e ? '=' : '≈'} ${f(t, 0)}°`); },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una recta tiene pendiente −√3. ¿Cuál es su ángulo de inclinación?',
      datos: ['La pendiente es la tangente de la inclinación', DD.notables, NO_ESC],
      voz: 'Fíjate primero en el signo: ¿sube o baja?',
      opciones: [
        { id: 'c', texto: '120°', correcta: true },
        { id: 'negativo', texto: '−60°', error: 'INCL-NEGATIVA', siFuera: 'Bien reconocer que √3 es la tangente de 60°. Pero la inclinación se mide desde el eje x en sentido antihorario y va de 0° a 180°: no sale −60°.' },
        { id: 'sin-signo', texto: '60°', error: 'PEND-SIGNO', siFuera: 'Bien reconocer que √3 es la tangente de 60°. Pero una recta de 60° sube, y con pendiente negativa la recta baja.' },
        { id: 'treinta', texto: '150°', error: 'INCL-COMPLEMENTO', siFuera: 'Bien buscar un ángulo obtuso. Pero 150° es el suplemento de 30°, y la tangente de 30° es √3/3.' },
      ],
      dibujo: { datos: { alt: 'Esquema: una recta que baja hacia la derecha y corta los dos ejes', vista: { x: [-2, 5], y: [-2, 4] }, ejes: true, puntos: [mudo('L', [3, 0]), mudo('H', [0, 3])], segmentos: [{ de: 'H', a: 'L', recta: true, grosor: 'variable' }] }, estado: {} },
      revelar: { datos: inclinada([2, 2 * Math.sqrt(3)], [4, 0], { base: { vista: { x: [-1, 7], y: [-1, 4.5] }, ejes: true }, A: '', B: '', sinAvances: true, ancho: 2, th: '120°', alt: 'La recta baja, y su inclinación, medida desde el eje x en sentido antihorario, es de 120°' }), estado: {} },
      coincide: 'Coincide: el suplemento de 60° es 120°, y la recta baja.',
      noCoincide: 'Revisemos: la tangente de 60° es √3. Con el signo menos, la recta baja y su inclinación es el suplemento: 180° − 60° = 120°.',
    },
    mira: {
      haz: ['Busca el ángulo agudo', 'Mide la inclinación', 'Prueba con una vertical'],
      voz: 'Fíjate desde dónde se mide el ángulo.',
      datos: inclinada([2, 2 * Math.sqrt(3)], [4, 0], { base: { vista: { x: [-1, 7], y: [-1, 4.5] }, ejes: true }, A: '', B: '', dx: '2', dy: '2√3', ancho: 2, th: '120°', c: { x: 1, t: 2 }, alt: 'Recta de pendiente −√3 con su triángulo de avances y su inclinación de 120°' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'La pendiente −√3 dice que la recta baja √3 por cada unidad que avanza. Si avanza 2, baja 2√3.', ecuacion: EC('m = {Δy¦Δx} = −√(3)') },
        { estado: { corte: 1 }, texto: 'En ese triángulo, el ángulo agudo junto al eje x tiene tangente √3: mide 60°.', ecuacion: EC('tan 60° = √(3)') },
        { estado: { corte: 2 }, texto: 'La inclinación se mide desde el eje x, hacia la derecha, en sentido antihorario. Es el suplemento de ese ángulo.', ecuacion: EC('θ = 180° − 60° = 120°') },
        { estado: { corte: 2 }, texto: 'Si la recta fuera vertical, θ sería 90° y Δx valdría 0. No se puede dividir entre 0, así que una recta vertical no tiene pendiente.' },
      ],
    },
    regla: {
      texto: 'La pendiente de una recta es su avance vertical entre su avance horizontal, y es igual a la tangente de su inclinación. Si la inclinación es aguda, la recta sube y m es positiva. Si es obtusa, la recta baja y m es negativa. Una recta horizontal tiene pendiente 0.',
      ecuacion: EC('m = {Δy¦Δx} = tan θ', 'A(−2; 3), B(2; −1)', 'm = {−1 − 3¦2 − (−2)} = −1', 'θ = 180° − 45° = 135°'),
      condicion: 'la recta no es vertical. En una recta vertical, θ vale 90°, Δx vale 0 y la pendiente no está definida.',
      voz: 'El signo primero, el ángulo después.',
      dibujo: FIG(inclinada([-2, 3], [2, -1], { base: cuadricula([-4, 6], [-3, 5]), dx: '4', dy: '4', th: '135°', alt: 'Recta por A(−2; 3) y B(2; −1): avanza 4, baja 4 y su inclinación es de 135°' })),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: GF, voz: 'Haz un trazo rápido: ¿la recta sube o baja? Eso decide el signo.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: las formas de la ecuación ----------
  // Cambia: m y b · Permanece: la forma y = mx + b · Progresa: la recta entera · Se reserva: hallar b cuando el punto
  // conocido no está en el eje y (la predicción) · Debe verse: b sube o baja la recta sin inclinarla; m la gira.
  function conEcuacion(m, b, o = {}) {
    const c = o.c || {}, paso = o.paso || 1;
    return orienta(Object.assign({}, o.base || cuadricula([-6, 6], [-6, 6]), { alt: o.alt,
      puntos: [pt('C', [0, b], { rotulo: o.rb === undefined ? 'b' : o.rb, color: 'o', lado: m > 0 ? 160 : 200, desde: c.b }), pt('U', [paso, b + m * paso], { sinPunto: !!o.sinU, desde: c.u }), mudo('Q', [paso, b]), ...(o.otros || [])],
      segmentos: [{ de: 'C', a: 'U', recta: true, grosor: 'variable', desde: c.r }, ...(o.sinU ? [] : [{ de: 'C', a: 'Q', color: 'i', grosor: 'variable', discontinua: true, texto: o.dx, hacia: [0, m > 0 ? -1 : 1], desde: c.u }, ...(m ? [{ de: 'Q', a: 'U', color: 'o', grosor: 'variable', discontinua: true, texto: o.dy, hacia: [1, 0], desde: c.u }] : [])])] }));
  }
  // La recta que pasa por A y B, con los puntos rotulados.
  const porPuntos = (A, B, o = {}) => Object.assign({}, o.base || marco([A, B]), { alt: o.alt, puntos: [pt('A', A, { rotulo: o.A || 'A', lado: lado(A, B) + 90 }), pt('B', B, { rotulo: o.B === undefined ? 'B' : o.B, lado: lado(A, B) + 90, sinPunto: o.B === '' })], segmentos: [{ de: 'A', a: 'B', recta: true, grosor: 'variable' }] });
  const TRAZOS = ['Una recta', 'El borde de una pista, visto en un plano, sigue una recta que', 'Un rayo láser sigue una recta que', 'Una tubería sigue una recta que', 'El vuelo de un dron sigue una recta que'];
  function casoPuntoPendiente(r) {
    const conAng = r.variante % 2 === 0, m = conAng ? r.signo() : r.signo() * r.ent(2, 4), P0 = [r.noCero(-4, 5), r.noCero(-6, 6)], b = P0[1] - m * P0[0], th = m === 1 ? 45 : 135, e = q => ecRecta(m, 1, q);
    if (!b || P0[0] === P0[1] || (m === 3 && P0[0] === 2 && P0[1] === 1)) return null;
    return { pregunta: `${TRAZOS[r.variante]} pasa por (${f(P0[0])}; ${f(P0[1])}) y tiene ${conAng ? `una inclinación de ${th}°` : `pendiente ${f(m)}`}. ¿Cuál es su ecuación?`, datos: conAng ? [DD.tan, DD.notables, ...(th > 90 ? [DD.supl] : []), DD.mb] : [DD.mb, DD.pp],
      ops: opciones(e(b),
        mal('b-punto', e(P0[1]), 'ECU-B-PUNTO', 'poner la pendiente junto a la x', `${f(P0[1])} es la y del punto dado, y b es la y donde x vale 0`),
        mal('signo', e(P0[1] + m * P0[0]), 'ECU-SIGNO', 'usar el punto para hallar b', 'el producto m · x se sumó, y al despejar b se resta'),
        mal('invierte', e(P0[0] - m * P0[1]), 'ECU-INVIERTE', 'reemplazar el punto en la ecuación', 'se cambiaron de lugar la x y la y'),
        mal('m-signo', ecRecta(-m, 1, P0[1] + m * P0[0]), 'PEND-SIGNO', 'hacer que la recta pase por el punto', `esa recta ${m > 0 ? 'baja' : 'sube'}, y la pedida ${m > 0 ? 'sube' : 'baja'}`)),
      sol: [conAng ? `La inclinación da la pendiente, ${f(m)}. Con el punto se halla b.` : 'Se reemplaza el punto en y = mx + b para hallar b.', `${f(P0[1])} = ${pz(m)} · ${pz(P0[0])} + b`, `b = ${f(b)}`, e(b)],
      dib: FIG(conEcuacion(m, b, { base: marco([[0, b], P0], 2), sinU: true, otros: [pt('D', P0, { rotulo: par(...P0), lado: m > 0 ? 330 : 30 })], alt: `La recta ${e(b)} pasa por ${par(...P0)} y corta al eje y en ${f(b)}` })),
      pasos: [P('pide', 'Piden una igualdad entre x e y que cumplan todos los puntos de la recta.'), P('datos', conAng ? `La pendiente sale de la inclinación.` : 'La pendiente ya se conoce.', conAng ? `m = tan ${th}° = ${f(m)}` : `m = ${f(m)}`),
        P('regla', 'En la forma y = mx + b falta b. El punto dado está en la recta, así que cumple la ecuación.', `${f(P0[1])} = ${pz(m)} · ${pz(P0[0])} + b`), P('cuentas', 'Despejo b y escribo la ecuación.', `b = ${f(P0[1])} − ${pz(m * P0[0])} = ${f(b)}`, e(b)),
        P('sentido', `La recta corta al eje y en ${f(b)}. Desde ahí, hasta x = ${f(P0[0])}, la y cambia ${f(m * P0[0])} y llega a ${f(P0[1])}.`)],
      resp: RE(e(b)), _v: { tipo: 'punto-pendiente', P: P0, m } };
  }
  function casoDosPuntos(r) {
    const u = r.ent(1, 5), w = r.noCero(-5, 5), A = [r.ent(-5, 4), r.ent(-5, 5)], B = [A[0] + u, A[1] + w], L = (dx, dy, p) => general(dy, -dx, dx * p[1] - dy * p[0]), t = L(u, w, A), D = u * A[1] - w * A[0];
    if (mcd(u, w) > 1 || Math.abs(u) === Math.abs(w) || !D) return null;
    return { pregunta: `${TRAZOS[r.variante]} pasa por A${par(...A)} y B${par(...B)}. ¿Cuál es su ecuación general?`, datos: [DD.pend, DD.pp, 'Ecuación general: Ax + By + C = 0, con todo en un solo lado'],
      ops: opciones(t,
        mal('inversa', L(w, u, A), 'PEND-INVERSA', 'hacer que la recta pase por A', 'la pendiente salió al revés, el avance horizontal entre el vertical'),
        mal('signo', L(u, -w, A), 'PEND-SIGNO', 'hacer que la recta pase por A', 'la pendiente perdió su signo, porque las dos restas no van en el mismo orden'),
        mal('origen', general(w, -u, 0), 'PEND-ORIGEN-CERO', `hallar la pendiente, ${frac(w, u)}`, 'esa recta pasa por el origen, no por A'),
        mal('termino', general(w, -u, -D), 'ECU-SIGNO', `hallar la pendiente, ${frac(w, u)}`, 'el último término cambió de signo al pasar de lado')),
      sol: ['Se halla la pendiente y se escribe la recta por A. Después se pasa todo a un lado.', `m = {${f(w)}¦${f(u)}}`, `${f(u)} · ${gru(de('y', A[1]))} = ${f(w)} · ${gru(de('x', A[0]))}`, t],
      dib: FIG(porPuntos(A, B, { alt: `La recta ${t} pasa por A${par(...A)} y B${par(...B)}` })),
      pasos: [P('pide', 'Piden la ecuación con todos los términos en un solo lado y sin fracciones.'), P('cuentas', 'Con los dos puntos se halla la pendiente.', `m = {${f(B[1])} − ${pz(A[1])}¦${f(B[0])} − ${pz(A[0])}} = {${f(w)}¦${f(u)}}`),
        P('regla', 'Uso el punto A y la pendiente. Multiplico por el denominador para quitar la fracción.', `${f(u)} · ${gru(de('y', A[1]))} = ${f(w)} · ${gru(de('x', A[0]))}`), P('cuentas', 'Multiplico, paso todo a un lado y dejo positivo el número de la x.', t),
        P('sentido', `Compruebo con B: al reemplazar x = ${f(B[0])} e y = ${f(B[1])}, el lado izquierdo da 0.`)],
      resp: RE(t), _v: { tipo: 'dos-puntos', A, B } };
  }
  function casoLeer(r) {
    const A = r.ent(1, 7), B = r.noCero(-6, 6), Cc = r.noCero(-12, 12), m = frac(-A, B);
    if (Math.abs(B) === 1 || mcd(A, B) > 1 || A === Math.abs(B) || mcd(mcd(A, B), Cc) > 1) return null;
    const q = v => (v < 0 ? '−' : '');
    return { pregunta: `${TRAZOS[r.variante]} ${/que$/.test(TRAZOS[r.variante]) ? 'cumple' : 'tiene por ecuación'} ${recta(A, B, Cc)}. ¿Cuál es su pendiente?`, datos: [DD.mb],
      ops: opciones(m,
        mal('coeficiente', f(A), 'ECU-M-GENERAL', 'mirar el número que va con x', 'ese número es la pendiente solo cuando y está despejada'),
        mal('signo', frac(A, B), 'PEND-SIGNO', 'dividir entre el número que va con y', 'al pasar el término con x al otro lado cambia de signo'),
        mal('inversa', frac(-B, A), 'PEND-INVERSA', 'cambiar el signo', 'se dividió al revés: hay que dejar sola a la y, no a la x'),
        mal('corte', frac(-Cc, B), 'ECU-CORTE-POR-M', 'despejar la y', 'ese es el número sin x, el corte con el eje y')),
      sol: ['Se despeja y; la pendiente es el número que queda con x.', `${B < 0 ? '−' : ''}${uno(B, 'y')} = ${q(-A)}${uno(A, 'x')}${mas(-Cc)}`, `m = ${m}`],
      dib: null,
      pasos: [P('pide', 'Piden la pendiente. En esta forma la y no está sola, así que todavía no se puede leer.'), P('regla', 'En y = mx + b, la pendiente es el número que va con x. Para llegar a esa forma hay que despejar la y.'),
        P('cuentas', 'Paso el término con x y el número solo al otro lado. Los dos cambian de signo.', `${B < 0 ? '−' : ''}${uno(B, 'y')} = ${q(-A)}${uno(A, 'x')}${mas(-Cc)}`), P('cuentas', `Divido todo entre ${f(B)}. Lo que queda con x es la pendiente.`, `m = {${f(-A)}¦${f(B)}} = ${m}`),
        P('sentido', `La pendiente es ${-A / B > 0 ? 'positiva: la recta sube' : 'negativa: la recta baja'} hacia la derecha.`)],
      resp: RE(m), _v: { tipo: 'leer', A, B, C: Cc } };
  }
  const simetrica = (a, b, k = 1) => `x/${f(a) === '1' ? '1' : a < 0 ? `(${f(a)})` : f(a)} ${b < 0 ? '−' : '+'} y/${f(Math.abs(b))} = ${k}`;
  function casoCortes(r) {
    const a = 2 + r.variante + r.ent(0, 2), b = r.signo() * r.ent(2, 9);
    if (a === Math.abs(b)) return null;
    const t = simetrica(a, b);
    return { pregunta: `${TRAZOS[r.variante]} corta al eje x en (${f(a)}; 0) y al eje y en (0; ${f(b)}). ¿Cuál es su ecuación?`, datos: [DD.eje, 'Un punto está en una recta si cumple su ecuación'],
      ops: opciones(t,
        mal('cruza', b > 0 ? simetrica(b, a) : `x/(${f(b)}) + y/${f(a)} = 1`, 'ECU-INVIERTE', 'usar los dos cortes', `los denominadores se cambiaron de lugar: con y = 0, x tiene que dar ${f(a)}`),
        mal('signo', simetrica(a, -b), 'ECU-SIGNO', 'dividir cada letra entre su corte', `se perdió el signo de ${f(b)}: con x = 0, y saldría ${f(-b)}`),
        mal('cero', simetrica(a, b, 0), 'PEND-ORIGEN-CERO', 'dividir cada letra entre su corte', 'igualada a 0, la recta pasa por el origen'),
        mal('coef', `${uno(a, 'x')} ${b < 0 ? '−' : '+'} ${uno(b, 'y')} = 1`, 'ECU-CORTES-MULT', 'usar los dos cortes', `se multiplicó en lugar de dividir: con y = 0, x saldría 1/${f(a)}`)),
      sol: ['Cada letra se divide entre su corte, y la suma es 1.', t, `y = 0: {x¦${f(a)}} = 1`, `x = 0: {y¦${f(b)}} = 1`],
      dib: FIG(porPuntos([a, 0], [0, b], { A: par(a, 0), B: par(0, b), alt: `La recta corta a los ejes en ${par(a, 0)} y ${par(0, b)}` })),
      pasos: [P('pide', 'Piden la ecuación de una recta de la que se conocen los cortes con los ejes.'), P('regla', 'Hay una forma hecha para este caso, la simétrica: la x entre su corte más la y entre su corte da 1.', `{x¦${f(a)}} + {y¦${f(b)}} = 1`),
        P('cuentas', b < 0 ? 'El corte con el eje y es negativo: el signo pasa adelante de la fracción.' : 'Los dos cortes son positivos, así que se escribe tal cual.', t), P('cuentas', 'Compruebo con cada corte. En uno, y vale 0; en el otro, x vale 0.', `{${f(a)}¦${f(a)}} = 1`, `{${f(b)}¦${f(b)}} = 1`),
        P('sentido', `La recta ${b > 0 ? 'baja' : 'sube'}: va de (0; ${f(b)}) a (${f(a)}; 0).`)],
      resp: RE(t), _v: { tipo: 'cortes', a, b } };
  }
  const TIPOS5 = [casoPuntoPendiente, casoDosPuntos, casoLeer, casoCortes];
  const EJEMPLOS_5 = [
    ej(1, 'Leer m y b', '¿Cuál es la pendiente de la recta y = 5 − 2x?', [DD.mb], [['El orden cambia, pero la pendiente sigue siendo el número que va con x.', 'y = −2x + 5']], RE('−2')),
    ej(1, '¿Está en la recta?', '¿El punto (3; 4) está en la recta y = 2x − 1?', ['Un punto está en una recta si cumple su ecuación'], [['Se reemplaza x por 3 y se compara con la y del punto.', '2 · 3 − 1 = 5'], ['Sale 5, y el punto tiene y = 4: está debajo de la recta.']], RE('no')),
    ej(1, 'El corte con el eje y', '¿En qué punto corta al eje y la recta y = 3x − 7?', [DD.mb, DD.eje], [['En el eje y, x vale 0.', 'y = 3 · 0 − 7 = −7']], RE('(0; −7)')),
    ej(1, 'Con pendiente y corte', 'Una recta tiene pendiente −4 y corta al eje y en 6. ¿Cuál es su ecuación?', [DD.mb], [['Los dos números van directo a su lugar.', 'y = −4x + 6']], RE('y = −4x + 6')),
    ej(1, 'Una recta vertical', '¿Cuál es la ecuación de la recta vertical que pasa por (5; −2)?', ['En una recta vertical, todos los puntos tienen la misma x'], [['La y puede ser cualquiera y la x siempre es 5. No se puede escribir como y = mx + b, porque no tiene pendiente.', 'x = 5']], RE('x = 5')),
    ej(2, 'Una inclinación y un punto', 'Una recta tiene una inclinación de 135° y pasa por (2; 3). ¿Cuál es su ecuación?', [DD.tan, DD.notables, DD.supl, DD.mb], [['La inclinación da la pendiente.', 'm = tan 135° = −1'], ['El punto da b.', '3 = −1 · 2 + b', 'b = 5', 'y = −x + 5']], RE('y = −x + 5')),
    ej(2, 'De general a despejada', '¿Cuál es la pendiente de la recta 2x + 5y − 10 = 0?', [DD.mb], [['Se despeja y.', '5y = −2x + 10', 'y = −{2¦5}x + 2'], ['La pendiente es el número que va con x. El 2 de la ecuación original no lo es.']], RE('−2/5')),
    ej(2, 'Dos puntos', '¿Cuál es la ecuación de la recta que pasa por (−1; −1) y (2; 5)?', [DD.pend, DD.mb], [['Primero la pendiente.', 'm = {5 − (−1)¦2 − (−1)} = 2'], ['Con el punto (2; 5) se halla b.', '5 = 2 · 2 + b', 'b = 1', 'y = 2x + 1']], RE('y = 2x + 1')),
    ej(2, 'El recibo de agua', 'Un recibo tiene un cargo fijo de 6 soles y cobra 2 soles por cada metro cúbico. Si x son los metros cúbicos e y, el total en soles, ¿qué ecuación los une?', [DD.mb], [['Con x = 0 igual se pagan 6 soles: ese es b.', 'b = 6'], ['Por cada metro cúbico más, el total sube 2: esa es la pendiente.', 'y = 2x + 6']], RE('y = 2x + 6')),
    ej(2, 'Con los dos cortes', 'Una recta corta a los ejes en (3; 0) y (0; 2). ¿Cuál es su ecuación general?', [DD.eje, 'La recta que corta a los ejes en (5; 0) y (0; 7) cumple x/5 + y/7 = 1'], [['Se escribe con los cortes.', '{x¦3} + {y¦2} = 1'], ['Se multiplica todo por 6 y se pasa a un lado.', '2x + 3y − 6 = 0']], RE('2x + 3y − 6 = 0')),
    ej(3, 'La recta de la mediana', 'Un triángulo tiene vértices A(1; 7), B(2; −1) y C(6; 3). ¿Cuál es la ecuación de la recta que pasa por A y por el punto medio de BC?', [DD.medio, DD.pend, DD.mb], [['El punto medio de BC es (4; 1).', 'm = {1 − 7¦4 − 1} = −2'], ['Con A se halla b.', '7 = −2 · 1 + b', 'b = 9', 'y = −2x + 9'],
      ['En y = 2x + 5 la pendiente perdió el signo. La recta y = −2x + 7 usa la y de A como b.'], ['La recta y = x − 3 contiene al lado BC. En y = −2x + 5 el producto se restó en lugar de sumarse.']], RE('y = −2x + 9'), { alt: alt('y = −2x + 9', 3, ['y = 2x + 5', 'y = −2x + 7', 'y = x − 3', 'y = −2x + 5']) }),
    ej(3, 'Donde se cruzan', '¿En qué punto se cortan las rectas y = 3x − 4 e y = −x + 8?', ['El punto común cumple las dos ecuaciones'], [['En el cruce las dos y son iguales.', '3x − 4 = −x + 8', '4x = 12', 'x = 3', 'y = 3 · 3 − 4 = 5'],
      ['El (5; 3) cambia el orden de las coordenadas. El (1; 7) solo está en la segunda recta y el (2; 2), solo en la primera.'], ['El (6; 14) resta x en lugar de sumarla y llega a 2x = 12.']], RE('(3; 5)'), { alt: alt('(3; 5)', 1, ['(5; 3)', '(1; 7)', '(2; 2)', '(6; 14)']) }),
    ej(3, 'El corte que da la inclinación', 'Una recta corta al eje x en (4; 0) y su inclinación es de 60°. ¿En qué punto corta al eje y?', [DD.tan, DD.notables, DD.eje], [['La pendiente es √3. Se usa el punto (4; 0).', '0 = √(3) · 4 + b', 'b = −4√3'],
      ['El (0; 4√3) pierde el signo: la recta sube, así que a la izquierda de x = 4 está debajo del eje. El (0; −4) usa pendiente 1.'], ['El (0; −4√3/3) usa la tangente de 30°, y el (−4√3; 0) está en el otro eje.']], RE('(0; −4√3)'), { alt: alt('(0; −4√3)', 0, ['(0; 4√3)', '(0; −4)', '(0; −4√3/3)', '(−4√3; 0)']) }),
    ej(3, 'Un número por hallar', 'La recta kx + 3y − 12 = 0 pasa por (3; 2). ¿Cuál es su pendiente?', ['Un punto está en una recta si cumple su ecuación', DD.mb], [['El punto cumple la ecuación.', '3k + 6 − 12 = 0', 'k = 2'], ['Se despeja y.', '3y = −2x + 12', 'm = −{2¦3}'],
      ['El 2 es k, el número que va con x antes de despejar. El 2/3 pierde el signo y el −3/2 divide al revés.'], ['El 4 es el corte con el eje y.']], RE('−2/3'), { alt: alt('−2/3', 4, ['2', '2/3', '−3/2', '4']) }),
    ej(3, 'Dos tarifas', 'Un taller cobra 10 soles de entrada y 4 por hora. Otro cobra 2 soles de entrada y 6 por hora. ¿Con cuántas horas cobran lo mismo?', [DD.mb], [['Cada tarifa es una recta: x son las horas e y, los soles.', 'y = 4x + 10', 'y = 6x + 2'], ['En el cruce las y son iguales.', '4x + 10 = 6x + 2', '2x = 8', 'x = 4'],
      ['El 26 son los soles que cobran con 4 horas. El 6 suma 10 y 2 antes de dividir: 12 entre 2.'], ['El 8 olvida dividir entre 2, y el 1,2 divide 12 entre 10, la suma de las tarifas por hora.']], RE('4'), { alt: alt('4', 2, ['26', '6', '8', '1,2']) }),
  ];
  // «En el mundo» 5. Trotter y Gleser (1952), en la tabla 1 de un artículo de Forensic Sciences Research (PMC10265954; abierto el
  // 23 dic 2026): «2.38 × Fem + 61.41», en cm, para varones blancos de Estados Unidos. 2,38 · 45 + 61,41 = 168,51.
  const MUNDO_5 = {
    hecho: 'Una recta estima la estatura con un solo hueso',
    parrafos: ['Cuando aparece un esqueleto incompleto, los peritos pueden estimar cuánto medía la persona con el fémur, el hueso del muslo. En 1952 se publicó una ecuación para varones blancos de Estados Unidos: la estatura es 2,38 veces el largo del fémur más 61,41, todo en centímetros.',
      'Es la ecuación de una recta, y su pendiente dice que un fémur 1 cm más largo corresponde a unos 2,4 cm más de estatura. La fórmula solo vale para fémures de adultos y para la población con la que se midió: en otra población la recta es otra.'],
    pregunta: { texto: 'Con esa ecuación, ¿qué estatura se estima para un fémur de 45 cm?',
      opciones: [{ id: 'c', texto: 'unos 169 cm', correcta: true },
        { id: 'sin-b', texto: 'unos 107 cm', error: 'ECU-SIN-B', siFuera: 'Bien multiplicar 2,38 por 45. Pero falta sumar 61,41, el número que va sin x en la ecuación.' },
        { id: 'suma-antes', texto: 'unos 253 cm', error: 'ECU-ORDEN-CUENTA', siFuera: 'Bien usar los tres números. Pero primero se sumó 45 y 61,41, y la pendiente solo multiplica al largo del fémur.' }],
      porque: '2,38 · 45 es 107,1. Al sumar 61,41 sale 168,51 cm, unos 169 cm.' },
    fuente: 'Trotter y Gleser (1952), en un artículo de «Forensic Sciences Research» sobre estimación de la estatura (PMC, 2023).',
    voz: 'Dos números, m y b, resumen muchas medidas.',
  };
  // El segundo punto que se arrastra va en x = 2 si cabe en el dibujo; si no, en x = 1.
  const pasoEcu = v => (Math.abs(2 * v.m + v.b) <= 4.5 ? 2 : 1);
  const jEcu = v => manija(conEcuacion(v.m, v.b, { base: cuadricula([-5, 5], [-5, 5]), paso: pasoEcu(v), otros: [pt('meta', [2, 0], { hueco: true })], alt: `La recta ${ecRecta(v.m * 2, 2, v.b)}; un aro marca el punto (2; 0)` }), 'C', 'U');
  const ecuaciones = {
    id: 'ecuaciones',
    titulo: 'Las formas de la ecuación',
    pregunta: '¿Cómo se escribe una recta entera con una sola igualdad?',
    temas: ['Ecuaciones de la recta'],
    pieza: GF,
    aprendizaje: 'La ecuación de una recta sale de su pendiente y de un punto; se puede escribir de varias formas, y todas dicen lo mismo.',
    actividad: 'Cambiar la pendiente y el corte de una recta y seguir su ecuación.',
    lee: { tarjetas: [
      { titulo: 'Una regla para todos los puntos', texto: 'Una recta tiene infinitos puntos y no se pueden anotar uno por uno. Pero todos cumplen una misma igualdad entre su x y su y, y ningún otro punto la cumple. Esa igualdad es la ecuación de la recta.' },
      { titulo: 'La forma con m y b', texto: 'Si la recta corta al eje y a la altura b, desde ahí sube m por cada unidad que avanza. Por eso, al llegar a una x cualquiera, la y vale b más m veces x. El número b se llama corte con el eje y.', ecuacion: EC('y = mx + b') },
      { titulo: 'Otras formas', texto: 'La misma recta se puede escribir con todos los términos en un lado: es la ecuación general. También se puede escribir con un punto cualquiera y la pendiente. Se elige la forma según lo que se conoce, y se pasa de una a otra despejando.', ecuacion: EC('y = 2x + 1', '2x − y + 1 = 0', 'y − 3 = 2(x − 1)') },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Arrastra b para subir la recta. Arrastra el otro punto para inclinarla.',
      mision: { texto: 'Haz que la recta pase por el aro, en (2; 0), sin que sea horizontal.', logrado: v => v.m !== 0 && Math.abs(2 * v.m + v.b) < 1e-9, bien: 'Listo: con x = 2, sale y = 0. Busca otra recta que también pase.', pista: 'Desde el corte b hasta el aro se avanza 2. ¿Cuánto tiene que cambiar la y?' },
      voz: 'Mueve solo b. ¿Cambia la inclinación?',
      leyenda: [{ s: VE('b'), t: 'donde corta el eje y' }, { s: RE('m'), t: 'la pendiente' }],
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-f', min: -2, max: 2, paso: 0.5, inicio: 1, decimales: 1 },
        { id: 'b', etiqueta: 'b', color: 'c-o', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      ],
      arrastres: [{ id: 'corte-b', etiqueta: 'corte con el eje y: cambia b', donde: v => enPantalla(jEcu(v), [0, v.b]), mover: (q, v) => ({ b: alPlano(jEcu(v), q)[1] }) },
        { id: 'inclinar', etiqueta: 'punto de la recta: cambia m', donde: v => enPantalla(jEcu(v), [pasoEcu(v), v.b + v.m * pasoEcu(v)]), mover: (q, v) => ({ m: (alPlano(jEcu(v), q)[1] - v.b) / pasoEcu(v) }) }],
      dibujo: v => ({ datos: jEcu(v), estado: {} }),
      lectura: v => EC(v.m ? `y = ${v.m === 1 ? '' : v.m === -1 ? '−' : f(v.m)}x${mas(v.b)}` : `y = ${f(v.b)}`),
      minimo: 3,
    },
    predice: {
      pregunta: 'Una recta tiene pendiente 3 y pasa por el punto (2; 1). ¿Cuál es su ecuación?',
      datos: ['Un punto está en una recta si cumple su ecuación', 'La recta sube 3 por cada unidad que avanza'],
      voz: 'Prueba cada opción con el punto (2; 1).',
      opciones: [
        { id: 'c', texto: 'y = 3x − 5', correcta: true },
        { id: 'b', texto: 'y = 3x + 1', error: 'ECU-B-PUNTO', siFuera: 'Bien poner la pendiente con la x. Pero 1 es la y del punto dado, no el corte con el eje y: con x = 2, y = 3x + 1 da 7.' },
        { id: 'invierte', texto: 'y − 2 = 3(x − 1)', error: 'ECU-INVIERTE', siFuera: 'Bien usar la forma con un punto y la pendiente. Pero las coordenadas se cambiaron de lugar: y − 2 = 3(x − 1) pasa por (1; 2).' },
        { id: 'signo', texto: '3x + y − 5 = 0', error: 'ECU-SIGNO', siFuera: 'Bien pasar todo a un lado. Pero al despejar la y sale y = −3x + 5: la recta 3x + y − 5 = 0 baja, y la pedida sube.' },
      ],
      dibujo: { datos: Object.assign(cuadricula([-2, 7], [-6, 4]), { alt: 'El punto (2; 1) en el plano, sin la recta', puntos: [pt('D', [2, 1], { rotulo: '(2; 1)', lado: 0 })] }), estado: {} },
      revelar: { datos: conEcuacion(3, -5, { base: cuadricula([-2, 7], [-6, 4]), dx: '1', dy: '3', rb: '−5', otros: [pt('D', [2, 1], { rotulo: '(2; 1)', lado: 0 })], alt: 'La recta y = 3x − 5 pasa por (2; 1) y corta al eje y en −5' }), estado: {} },
      coincide: 'Coincide: con x = 2, la ecuación da 3 · 2 − 5 = 1.',
      noCoincide: 'Revisemos: el punto cumple la ecuación, así que 1 = 3 · 2 + b. De ahí b = −5, y la recta es y = 3x − 5.',
    },
    mira: {
      haz: ['Pon el punto en la ecuación', 'Escribe la ecuación', 'Hazlo sin hallar b'],
      voz: 'Sigue cómo el punto da el número que falta.',
      datos: conEcuacion(3, -5, { base: cuadricula([-2, 7], [-6, 4]), dx: '1', dy: '3', rb: '−5', c: { b: 2, r: 3, u: 3 }, otros: [pt('D', [2, 1], { rotulo: '(2; 1)', lado: 0 })], alt: 'El punto (2; 1), el corte −5 y la recta y = 3x − 5' }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Se conocen la pendiente y un punto. En la forma y = mx + b falta b.', ecuacion: EC('y = 3x + b') },
        { estado: { corte: 2 }, texto: 'El punto (2; 1) está en la recta, así que cumple su ecuación. Se reemplaza y se despeja b.', ecuacion: EC('1 = 3 · 2 + b', 'b = −5') },
        { estado: { corte: 3 }, texto: 'Ya se puede escribir. La recta corta al eje y en −5 y sube 3 por cada unidad que avanza.', ecuacion: EC('y = 3x − 5') },
        { estado: { corte: 3 }, texto: 'También sale sin hallar b, con el punto y la pendiente. Al desarrollar se llega a lo mismo.', ecuacion: EC('y − 1 = 3(x − 2)', 'y = 3x − 5') },
      ],
    },
    regla: {
      texto: 'Con la pendiente m y un punto se escribe la recta. Si el punto es el corte con el eje y, a la altura b, se usa y = mx + b. Si es otro punto, se reemplaza en esa forma y se despeja b. Para leer la pendiente en una ecuación general, primero se despeja la y.',
      ecuacion: EC('y = mx + b', 'm = −2, punto (1; 3)', '3 = −2 · 1 + b', 'b = 5', 'y = −2x + 5', '2x + y − 5 = 0'),
      condicion: 'la recta no es vertical. Una recta vertical se escribe con una sola letra, como x = 4.',
      voz: 'Al final, prueba tu ecuación con el punto.',
      dibujo: FIG(conEcuacion(-2, 5, { base: cuadricula([-2, 5], [-2, 7]), rb: '5', dx: '1', dy: '2', otros: [], alt: 'La recta y = −2x + 5 corta al eje y en 5 y pasa por (1; 3)' })),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: GF, voz: '¿Qué te dan: una pendiente, un ángulo, dos puntos o la ecuación?', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: dos rectas ----------
  // Cambia: la pendiente de la segunda · Permanece: la primera, de pendiente 1/2 · Progresa: el ángulo entre las dos · Se
  // reserva: otra pendiente dada (la predicción) · Debe verse: con igual pendiente no se cortan; el ángulo recto pide otro signo.
  // Dos rectas por O con sus inclinaciones: ang = 'recto' o el texto del ángulo.
  function dosRectas(m1, m2, o = {}) {
    const O = o.O || [0, 0], e = (m, q = 1) => { const L = 3 * q / Math.hypot(1, m); return [O[0] + L, O[1] + L * m]; }, a = e(m1), b0 = e(m2), t1 = theta(1, m1), t2 = theta(1, m2), dif = Math.abs(t1 - t2), b = 1 + m1 * m2 < -1e-9 ? [2 * O[0] - b0[0], 2 * O[1] - b0[1]] : b0;
    const iguales = Math.abs(m1 - m2) < 1e-9, sep = iguales ? 2 : 0;
    return Object.assign({}, o.base || cuadricula([-5, 5], [-5, 5]), { alt: o.alt,
      puntos: [mudo('O', O), mudo('a', a), mudo('b', [b[0], b[1] + sep]), mudo('O2', [O[0], O[1] + sep]), ...(o.otros || [])],
      segmentos: [{ de: 'O', a: 'a', recta: true, grosor: 'variable', desde: 0 }, { de: 'O2', a: 'b', recta: true, grosor: 'variable', color: o.c2, desde: o.d2 }, ...(o.segmentos || [])],
      angulos: iguales || !o.ang ? [] : [{ en: 'O', de: 'a', a: 'b', color: 'h', texto: Math.abs(dif - 90) < 1e-6 ? undefined : o.ang, radio: 30, desde: o.dA }],
      rotulos: o.rotulos || [] });
  }
  const PARES = ['La recta r', 'Una vereda sigue la recta r, que', 'Un riel sigue la recta r, que', 'Un surco de una chacra sigue la recta r, que', 'Una calle sigue la recta r, que'];
  const porDirec = (dxx, dyy, p) => general(dyy, -dxx, dxx * p[1] - dyy * p[0]);
  function casoPorPunto(r, para) {
    const u = r.ent(1, 5), w = r.noCero(-5, 5), Q = [r.noCero(-4, 5), r.noCero(-5, 5)], b = r.noCero(-4, 4), S0 = [0, b];
    if (mcd(u, w) > 1 || Math.abs(u) === Math.abs(w) || Math.abs(w) === 0) return null;
    const dado = porDirec(u, w, S0), t = para ? porDirec(u, w, Q) : porDirec(-w, u, Q), m2 = para ? frac(w, u) : frac(-u, w);
    if (t === dado || w * Q[0] - u * Q[1] + u * b === 0 || /[xy] = 0$/.test(t) && !/[+−] /.test(t)) return null;
    const inicial = r.variante === 0 ? 'La recta r es' : `${PARES[r.variante]} es`, D0 = t.match(/([+−] \d+) = 0$/);
    const otro = para ? porDirec(-w, u, Q) : porDirec(u, w, Q), cruz = para ? porDirec(u, -w, Q) : porDirec(w, u, Q);
    const mismo = dado.replace(/ [+−] \d+ = 0$/, ' = 0'), cte = dado.match(/ [+−] \d+ = 0$/)[0], sinC = t.replace(/ [+−] \d+ = 0$/, ' = 0').replace(/ = 0$/, '');
    return { pregunta: `${inicial} ${dado}. ¿Cuál es la ecuación de la recta ${para ? 'paralela' : 'perpendicular'} a r que pasa por P${par(...Q)}?`, datos: [para ? DD.para : DD.perp, DD.mb, DD.pp],
      ops: opciones(t,
        mal('otra', otro, 'PAR-PERP', 'hacer que la recta pase por P', para ? 'esa es la perpendicular a r' : 'esa es la paralela a r'),
        mal('signo', cruz, 'PERP-SIGNO', 'hacer que la recta pase por P', para ? 'la pendiente cambió de signo, y en una paralela es la misma' : 'la pendiente se invirtió sin cambiarle el signo'),
        sinC + cte !== t && sinC !== mismo.replace(/ = 0$/, '') ? mal('punto', `${sinC}${cte}`, 'ECU-COPIA-CORTE', 'hallar la dirección de la recta', 'el último número se copió de r, y esa recta no pasa por P') : null,
        D0 ? mal('termino', t.replace(/([+−]) (\d+) = 0$/, (_, s, n) => `${s === '+' ? '−' : '+'} ${n} = 0`), 'ECU-SIGNO', 'hallar la dirección de la recta', 'el último número tiene el signo cambiado, y al reemplazar P no da 0') : null,
        mal('origen', `${sinC} = 0`, 'PEND-ORIGEN-CERO', 'hallar la dirección de la recta', 'esa recta pasa por el origen, no por P')),
      sol: [para ? 'La paralela tiene la misma pendiente que r. Se escribe por P y se pasa todo a un lado.' : 'La pendiente de la perpendicular se invierte y cambia de signo. Se escribe por P y se pasa todo a un lado.', `pendiente de r: ${frac(w, u)}`, `pendiente pedida: ${m2}`, t],
      dib: FIG(Object.assign(marco([Q, S0], 2), { alt: `La recta r y su ${para ? 'paralela' : 'perpendicular'} por P${par(...Q)}`, puntos: [mudo('s0', S0), mudo('s1', [u, b + w]), pt('Pp', Q, { rotulo: 'P', color: 'f', lado: lado([0, 0], para ? [u, w] : [-w, u]) + 90 }), mudo('p1', para ? [Q[0] + u, Q[1] + w] : [Q[0] - w, Q[1] + u])], segmentos: [{ de: 's0', a: 's1', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'p1', recta: true, grosor: 'variable', color: 'f' }] })),
      pasos: [P('pide', `Piden una recta ${para ? 'que no se corte con r' : 'que forme un ángulo recto con r'} y que pase por P.`), P('datos', 'Despejo y en la ecuación de r para leer su pendiente.', `m₁ = ${frac(w, u)}`),
        P('regla', para ? 'Dos rectas paralelas tienen la misma pendiente.' : 'Las dos pendientes, multiplicadas, dan −1: se invierte la fracción y se cambia el signo.', `m₂ = ${m2}`), P('cuentas', 'Escribo la recta por P con esa pendiente y paso todo a un lado.', `${de('y', Q[1])} = ${/\//.test(m2) ? `(${m2})` : f(para ? w / u : -u / w)} · ${gru(de('x', Q[0]))}`, t),
        P('sentido', `Compruebo con P: al reemplazar x = ${f(Q[0])} e y = ${f(Q[1])}, el lado izquierdo da 0.`)],
      resp: RE(t), _v: { tipo: para ? 'paralela' : 'perpendicular', u, w, b, P: Q } };
  }
  const casoParalela = r => casoPorPunto(r, true), casoPerpendicular = r => casoPorPunto(r, false);
  const NOT = [[0, '0'], [30, '√3/3'], [45, '1'], [60, '√3'], [120, '−√3'], [135, '−1'], [150, '−√3/3']];
  function casoAngulo(r) {
    const i = r.variante + 1, j = r.ent(0, 6), [t1, m1] = NOT[i], [t2, m2] = NOT[j], dif = Math.abs(t1 - t2), ag = dif > 90 ? 180 - dif : dif, mayor = Math.max(t1, t2), menor = Math.min(t1, t2), u = t => `${f(t)}°`;
    if (!dif || dif === 90 || !menor) return null;
    return { pregunta: `Dos ${['calles rectas', 'cables tensos', 'rayos de luz', 'vigas rectas', 'veredas rectas'][r.variante]} se cruzan. En un plano, una tiene pendiente ${m1} y la otra, pendiente ${m2}. ¿Qué ángulo agudo forman?`, datos: [DD.tan, DD.notables, DD.supl],
      ops: opciones(u(ag),
        dif > 90 ? mal('obtuso', u(dif), 'ANG-OBTUSO', 'restar las dos inclinaciones', 'ese es el ángulo obtuso del cruce, y piden el agudo') : mal('obtuso', u(180 - dif), 'ANG-OBTUSO', 'mirar los ángulos del cruce', 'ese es el obtuso, y piden el agudo'),
        t1 !== ag ? mal('uno', u(t1), 'ANG-UNA', `hallar la inclinación de la recta de pendiente ${m1}`, 'ese ángulo es con el eje x, no con la otra recta') : null,
        t2 !== ag ? mal('dos', u(t2), 'ANG-UNA', `hallar la inclinación de la recta de pendiente ${m2}`, 'ese ángulo es con el eje x, no con la otra recta') : null,
        t1 + t2 < 180 ? mal('suma', u(t1 + t2), 'ANG-SUMA', 'hallar las dos inclinaciones', 'se sumaron, y el ángulo entre las rectas es lo que se gira de una a la otra') : null,
        mal('signo', u(Math.abs(t1 - (t2 > 90 ? 180 - t2 : t2 + 30))), 'ANG-INCLINACION', 'restar dos ángulos', t2 > 90 ? 'a la recta que baja se le puso un ángulo agudo, y su inclinación es obtusa' : `la inclinación de la segunda recta no es ${f(t2 + 30)}°`)),
      sol: ['Se hallan las dos inclinaciones y se restan.', `θ₁ = ${u(t1)}`, `θ₂ = ${u(t2)}`, `${u(mayor)} − ${u(menor)} = ${u(dif)}`].concat(dif > 90 ? [`180° − ${u(dif)} = ${u(ag)}`] : []),
      dib: FIG(dosRectas(Math.tan(t1 * Math.PI / 180), Math.tan(t2 * Math.PI / 180), { ang: u(ag), alt: `Dos rectas que se cruzan y forman un ángulo agudo de ${u(ag)}` })),
      pasos: [P('pide', 'Piden el menor de los dos ángulos que se forman en el cruce.'), P('datos', 'Cada pendiente da una inclinación.', `tan θ₁ = ${m1}`, `θ₁ = ${u(t1)}`, `tan θ₂ = ${m2}`, `θ₂ = ${u(t2)}`),
        P('regla', 'Las dos inclinaciones se miden desde el eje x. Lo que se gira de una recta a la otra es su diferencia.', `${u(mayor)} − ${u(menor)} = ${u(dif)}`),
        P('cuentas', dif > 90 ? 'Salió el obtuso. El agudo es su suplemento.' : 'Es menor que 90°, así que ya es el agudo.', dif > 90 ? `180° − ${u(dif)} = ${u(ag)}` : `${u(ag)}`),
        P('sentido', `En el cruce, los dos ángulos suman 180°: ${u(ag)} y ${u(180 - ag)}.`)],
      resp: RE(u(ag)), _v: { tipo: 'angulo', m1, m2 } };
  }
  function casoDistancia6(r) {
    const [A, B0, n] = r.uno([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [1, 1, 0]]); if (!n) return null;
    const B = r.signo() * B0, Q = [r.ent(-5, 6), r.ent(-5, 6)], k = r.ent(1, 5), lleno = r.signo() * k * n, Cc = lleno - A * Q[0] - B * Q[1];
    if (!Cc || mcd(mcd(A, B), Cc) > 1 || Math.abs(Cc) > 60 || (!Q[0] && !Q[1]) || A * Q[0] + B * Q[1] === 0) return null;
    const h = [Q[0] - A * lleno / (n * n), Q[1] - B * lleno / (n * n)];
    return { pregunta: `${['Un pozo P', 'Una casa P', 'Un poste P', 'Un árbol P', 'Un caño P'][r.variante]} está en (${f(Q[0])}; ${f(Q[1])}) y una pista sigue la recta ${recta(A, B, Cc)}, con las coordenadas en km. ¿A qué distancia está P de la pista?`, datos: [DD.dpr],
      ops: opciones(`${f(k)} km`,
        mal('norma', `${f(k * n)} km`, 'DIST-SIN-NORMA', 'reemplazar el punto en la ecuación', `falta dividir entre ${n}, la raíz de la suma de los cuadrados`),
        mal('suma', `${f(k * n / (A + B0))} km`, 'DIST-SUMA-COEF', 'reemplazar el punto en la ecuación', `se dividió entre ${f(A)} + ${f(B0)}, y va la raíz de la suma de sus cuadrados`),
        mal('sin-c', `${f(Math.abs(A * Q[0] + B * Q[1]) / n)} km`, 'DIST-SIN-C', `dividir entre ${n}`, `falta contar el ${f(Cc)} de la ecuación`),
        mal('vertical', `${f(k * n / B0)} km`, 'DIST-NO-PERP', 'reemplazar el punto en la ecuación', 'eso mide el camino vertical hasta la pista, y el más corto es el perpendicular')),
      sol: ['Se reemplaza el punto en la ecuación y se divide entre la raíz.', `d = {|${f(A)} · ${pz(Q[0])} ${B < 0 ? '−' : '+'} ${f(B0)} · ${pz(Q[1])}${mas(Cc)}|¦√(${f(A)}² + ${f(B0)}²)}`, `d = {${f(k * n)}¦${n}} = ${f(k)}`],
      dib: FIG(Object.assign(marco([Q, h], 2), { alt: `P y su perpendicular a la recta, de largo ${f(k)}`, puntos: [pt('Pp', Q, { rotulo: 'P', lado: lado(h, Q) }), pt('H', h, { sinPunto: true }), mudo('T', [h[0] + B, h[1] - A])], segmentos: [{ de: 'H', a: 'T', recta: true, grosor: 'variable' }, { de: 'Pp', a: 'H', color: 'f', grosor: 'variable', texto: f(k) }], angulos: [{ en: 'H', de: 'Pp', a: 'T' }] })),
      pasos: [P('pide', 'Piden el camino más corto de P a la pista. Es perpendicular a ella.'), P('regla', 'La distancia sale de reemplazar el punto en la ecuación general, sin el signo, y dividir entre la raíz de A² + B².', `√(${f(A)}² + ${f(B0)}²) = ${n}`),
        P('cuentas', 'Reemplazo las coordenadas de P.', `${f(A)} · ${pz(Q[0])} ${B < 0 ? '−' : '+'} ${f(B0)} · ${pz(Q[1])}${mas(Cc)} = ${f(lleno)}`), P('cuentas', 'Tomo el valor absoluto y divido.', `d = {${f(k * n)}¦${n}} = ${f(k)}`),
        P('sentido', 'Una distancia nunca es negativa. El signo solo dice de qué lado de la recta está el punto.')],
      resp: RE(`${f(k)} km`), _v: { tipo: 'distancia', A, B, C: Cc, P: Q } };
  }
  const TIPOS6 = [casoParalela, casoPerpendicular, casoAngulo, casoDistancia6];
  const EJEMPLOS_6 = [
    ej(1, 'La misma pendiente', '¿Cuál es la pendiente de una recta paralela a y = −3x + 8?', [DD.para, DD.mb], [['Las paralelas tienen la misma pendiente. El 8 solo dice dónde corta al eje y.', 'm = −3']], RE('−3')),
    ej(1, '¿Se cortan?', '¿Se cortan las rectas y = 2x + 1 e y = 2x − 6?', [DD.para, DD.mb], [['Las dos tienen pendiente 2 y cortes distintos: son paralelas.']], RE('no')),
    ej(1, '¿Forman un ángulo recto?', '¿Son perpendiculares dos rectas de pendientes 5 y −1/5?', [DD.perp], [['Se multiplican las pendientes.', '5 · (−{1¦5}) = −1']], RE('sí')),
    ej(1, 'Horizontal y vertical', 'Una recta es perpendicular a y = 4 y pasa por (3; 1). ¿Cuál es su ecuación?', ['Una recta horizontal y una vertical son perpendiculares'], [['La recta y = 4 es horizontal, así que la otra es vertical. Todos sus puntos tienen x = 3.', 'x = 3']], RE('x = 3')),
    ej(1, 'Dos inclinaciones', 'Dos rectas tienen inclinaciones de 20° y 75°. ¿Qué ángulo agudo forman?', ['La inclinación se mide desde el eje x, en sentido antihorario'], [['Es lo que se gira de una a la otra.', '75° − 20° = 55°']], RE('55°')),
    ej(2, 'Una paralela por un punto', '¿Cuál es la ecuación de la recta paralela a y = 4x + 1 que pasa por (2; 3)?', [DD.para, DD.mb], [['La pendiente es la misma, 4. El punto da b.', '3 = 4 · 2 + b', 'b = −5'], ['Se escribe la ecuación.', 'y = 4x − 5']], RE('y = 4x − 5')),
    ej(2, 'Una perpendicular por un punto', '¿Cuál es la ecuación de la recta perpendicular a y = 2x − 3 que pasa por (4; 1)?', [DD.perp, DD.mb], [['La pendiente se invierte y cambia de signo.', 'm = −{1¦2}'], ['El punto da b.', '1 = −{1¦2} · 4 + b', 'b = 3', 'y = −{1¦2}x + 3']], RE('y = −(1/2)x + 3')),
    ej(2, 'El ángulo entre dos rectas', 'Dos rectas tienen pendientes 1 y √3. ¿Qué ángulo agudo forman?', [DD.tan, DD.notables], [['Cada pendiente da una inclinación.', 'tan 45° = 1', 'tan 60° = √(3)'], ['Se restan.', '60° − 45° = 15°']], RE('15°')),
    ej(2, 'De un punto a una recta', '¿A qué distancia está el punto (2; −1) de la recta 4x − 3y + 9 = 0?', [DD.dpr], [['Se reemplaza el punto.', '4 · 2 − 3 · (−1) + 9 = 20'], ['Se divide entre la raíz.', 'd = {20¦√(4² + 3²)} = {20¦5} = 4']], RE('4')),
    ej(2, 'Un número por hallar', 'Las rectas y = kx + 2 e y = −(2/5)x + 1 son perpendiculares. ¿Cuánto vale k?', [DD.perp, DD.mb], [['El producto de las pendientes es −1.', 'k · (−{2¦5}) = −1'], ['Se despeja.', 'k = {5¦2} = 2,5']], RE('5/2')),
    ej(3, 'La altura de un triángulo', 'Un triángulo tiene vértices A(1; 5), B(−2; 0) y C(4; 3). ¿Cuál es la ecuación de la recta que contiene la altura que sale de A?', ['La altura es perpendicular al lado opuesto', DD.pend, DD.perp], [['Primero, la pendiente de BC.', 'm = {3 − 0¦4 − (−2)} = {1¦2}'], ['La altura es perpendicular a BC y pasa por A.', 'm = −2', '5 = −2 · 1 + b', 'y = −2x + 7'],
      ['En y = 2x + 3 falta cambiar el signo. La recta y = (1/2)x + 4,5 es paralela a BC.'], ['La recta y = −2x + 5 usa la y de A como b, y la recta y = −2x − 4 pasa por B, no por A.']], RE('y = −2x + 7'), { alt: alt('y = −2x + 7', 2, ['y = 2x + 3', 'y = (1/2)x + 4,5', 'y = −2x + 5', 'y = −2x − 4']) }),
    ej(3, 'La mediatriz', '¿Cuál es la ecuación de la recta perpendicular al segmento que une (−1; 2) con (5; 4), y que pasa por su punto medio?', [DD.medio, DD.pend, DD.perp], [['El punto medio es (2; 3) y la pendiente del segmento, 1/3.', 'm = {4 − 2¦5 − (−1)} = {1¦3}'], ['La perpendicular tiene pendiente −3.', '3 = −3 · 2 + b', 'y = −3x + 9'],
      ['La recta y = 3x − 3 no cambia el signo. La recta y = −3x + 3 usa la y del punto medio como b.'], ['La recta y = −3x − 1 pasa por el extremo (−1; 2). La recta 3y = x + 7 contiene al segmento.']], RE('y = −3x + 9'), { alt: alt('y = −3x + 9', 0, ['y = 3x − 3', 'y = −3x + 3', 'y = −3x − 1', '3y = x + 7']) }),
    ej(3, 'Un ángulo de 45°', 'La recta r tiene una inclinación de 15°. La recta s se obtiene girando r 45° en sentido antihorario. ¿Cuál es la pendiente de s?', [DD.tan, DD.notables], [['Al girar en sentido antihorario, la inclinación aumenta.', '15° + 45° = 60°', 'm = tan 60° = √(3)'],
      ['El √3/3 corresponde a 30° y el −√3/3, a −30°: girar en sentido horario lleva a ese ángulo.'], ['El 1 usa solo los 45° del giro, y el −√3 pone un signo que solo tienen las rectas que bajan.']], RE('√3'), { alt: alt('√3', 4, ['√3/3', '−√3/3', '1', '−√3']) }),
    ej(3, 'La vereda y la pista', 'Una pista sigue la recta 3x − 4y + 2 = 0 y una vereda paralela pasa por (5; 3), en decenas de metros. ¿Qué distancia separa a la vereda de la pista?', [DD.dpr, DD.para], [['Como son paralelas, basta la distancia de (5; 3) a la pista.', '3 · 5 − 4 · 3 + 2 = 5', 'd = {5¦√(3² + 4²)} = 1'],
      ['El 5 no divide entre la raíz. El 0,71 divide entre 7, que es 3 + 4.'], ['El 0,6 olvida sumar 2, y el 1,25 mide en vertical: 5 entre 4.']], RE('1 decena de metros'), { alt: alt('1', 1, ['5', '0,71', '0,6', '1,25']) }),
    ej(3, '¿Rectángulo en qué vértice?', 'Un triángulo tiene vértices P(0; 1), Q(4; 3) y R(1; 9). ¿Cuánto vale el producto de las pendientes de los dos lados perpendiculares, y en qué vértice se cortan?', [DD.pend, DD.perp], [['Se hallan las tres pendientes.', 'PQ: {3 − 1¦4 − 0} = {1¦2}', 'QR: {9 − 3¦1 − 4} = −2', 'PR: {9 − 1¦1 − 0} = 8'], ['Solo un par da −1.', '{1¦2} · (−2) = −1'],
      ['Son PQ y QR, que se cortan en Q. En «4, en P» se multiplican 1/2 y 8, y en «−16, en R», −2 y 8.'], ['En «−1, en P» y en «1, en Q» falla el vértice o el signo.']], RE('−1, en Q'), { alt: alt('−1, en Q', 3, ['4, en P', '−16, en R', '−1, en P', '1, en Q']) }),
  ];
  // «En el mundo» 6. JPL/NASA, «Apollo 11 Experiment Still Going Strong after 35 Years» (abierto el 23 dic 2026): «Corner cubes
  // reflect a beam of light directly back toward its point of origin». ILRS (NASA): cada panel de los Apolo 11 y 14 tiene 100
  // esquinas de sílice. Rehecho: un espejo sobre el eje x cambia el signo de Δy; uno sobre el eje y, el de Δx; con los dos,
  // (Δx; Δy) pasa a (−Δx; −Δy) y la pendiente es la misma. El modelo de dos espejos es nuestro, y el texto lo dice.
  const MUNDO_6 = {
    hecho: 'Una esquina de espejos devuelve la luz por donde vino',
    parrafos: ['En 1969, los astronautas del Apolo 11 dejaron en la Luna un panel con 100 piezas de vidrio, cada una con forma de esquina de caja. Desde la Tierra se le apunta un láser, y la luz regresa hacia el lugar de donde salió. Con ese viaje se mide la distancia a la Luna.',
      'En el plano se entiende con dos espejos perpendiculares, puestos sobre los ejes. El espejo del eje x cambia el signo de Δy, y el del eje y cambia el de Δx. Después de rebotar en los dos, cambian ambos signos, y la división de uno entre otro no se altera.'],
    pregunta: { texto: 'Un rayo llega con pendiente 2/3 y rebota en los dos espejos perpendiculares. ¿Con qué pendiente sale?',
      opciones: [{ id: 'c', texto: '2/3: sale paralelo al de llegada', correcta: true },
        { id: 'perp', texto: '−3/2: sale perpendicular', error: 'PAR-PERP', siFuera: 'Los perpendiculares son los espejos, no los rayos. En cada rebote cambia un signo, y ningún avance ocupa el lugar del otro.' },
        { id: 'uno', texto: '−2/3', error: 'REFLEJO-UN-REBOTE', siFuera: 'Bien para un solo rebote: ahí cambia un signo. Pero el segundo espejo cambia el otro signo, y la pendiente vuelve a ser positiva.' }],
      porque: 'Los avances 3 y 2 pasan a −3 y −2. La división da otra vez 2/3: el rayo vuelve por una recta paralela.' },
    fuente: 'Jet Propulsion Laboratory (NASA), «Apollo 11 Experiment Still Going Strong after 35 Years» (jpl.nasa.gov).',
    voz: 'Dos rectas paralelas, desde aquí hasta la Luna.',
  };
// La fija pasa por el origen; la violeta gira sobre (0; 2). Así se cruzan siempre, salvo cuando son paralelas.
  const angDos = v => { const t = Math.abs(theta(1, v.m) - theta(2, 1)); return t > 90 ? 180 - t : t; };
  const manoDos = v => { const x = 3 / Math.hypot(1, v.m); return [x, 2 + v.m * x]; };
  function jDos(v) {
    const T = manoDos(v), par2 = v.m === 0.5, k = par2 ? 0 : 2 / (0.5 - v.m), O = [k, k / 2], u1 = [2 / Math.sqrt(5), 1 / Math.sqrt(5)], L = Math.hypot(1, v.m), u2 = [1 / L, v.m / L], s = u1[0] * u2[0] + u1[1] * u2[1] < -1e-9 ? -1 : 1;
    // El ángulo se marca del lado que mira hacia el centro del dibujo.
    const h = k > 0 ? -1 : 1;
    return manija({ ...cuadricula([-5, 5], [-5, 5]), alt: `Una recta fija de pendiente 1/2 y otra de pendiente ${f(v.m)}${par2 ? ', paralela a ella' : `; forman ${f(angDos(v), 0)}°`}`,
      puntos: [mudo('a', [0, 0]), mudo('b', [2, 1]), mudo('c', [0, 2]), mudo('T', T, { color: 'f' }), ...(par2 ? [] : [mudo('O', O), mudo('p', [O[0] + h * u1[0], O[1] + h * u1[1]]), mudo('q', [O[0] + h * s * u2[0], O[1] + h * s * u2[1]])])],
      segmentos: [{ de: 'a', a: 'b', recta: true, grosor: 'variable' }, { de: 'c', a: 'T', recta: true, grosor: 'variable', color: 'f' }],
      angulos: par2 ? [] : [{ en: 'O', de: 'p', a: 'q', color: 'h', texto: Math.abs(angDos(v) - 90) < 1e-6 ? undefined : `${f(angDos(v), 0)}°`, radio: 24 }] }, 'T');
  }
  const perpendicular = {
    id: 'paralelas-perpendiculares',
    titulo: 'Paralelas, perpendiculares y ángulos',
    pregunta: '¿Cómo se sabe si dos rectas son paralelas o perpendiculares con solo ver sus ecuaciones?',
    temas: ['Paralelas, perpendiculares y distancia a una recta'],
    pieza: GF,
    aprendizaje: 'Las paralelas tienen la misma pendiente; las perpendiculares, pendientes con producto −1; y el ángulo entre dos rectas es la diferencia de sus inclinaciones.',
    actividad: 'Girar una recta frente a otra hasta que queden paralelas o en ángulo recto.',
    lee: { tarjetas: [
      { titulo: 'Los rieles y los durmientes', texto: 'Los dos rieles de un tren van siempre a la misma distancia y nunca se cruzan: son paralelos. Los durmientes, las piezas que los unen, los cruzan en ángulo recto: son perpendiculares a ellos. En el plano, las dos situaciones se reconocen con las pendientes.' },
      { titulo: 'El ángulo entre dos rectas', texto: 'Cada recta tiene su inclinación, medida desde el eje x. Para pasar de una recta a la otra hay que girar la diferencia de las dos inclinaciones. Si las inclinaciones son iguales, no hay nada que girar, y las rectas van en la misma dirección.', ecuacion: EC('θ₂ − θ₁') },
      { titulo: 'Qué mirar al jugar', texto: 'Hay una recta fija, de pendiente 1/2, y otra que tú giras. Llamamos m₁ y m₂ a sus pendientes. Busca cuándo no se cruzan y cuándo aparece la marca de ángulo recto. En los dos momentos, compara los dos números.' },
    ] },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Gira la recta violeta. La otra está fija y tiene pendiente 1/2.',
      mision: { texto: 'Haz que las dos rectas se crucen en ángulo recto.', logrado: v => v.m === -2, bien: 'Listo: ángulo recto. Compara las dos pendientes: mira el signo y mira la fracción.', pista: 'La fija sube, así que la otra tiene que bajar, y más empinada.' },
      voz: 'Primero búscalas paralelas. Después, en ángulo recto.',
      leyenda: [{ s: { sub: ['m', '1'] }, t: 'la pendiente de la recta fija' }, { s: { sub: [RE('m'), '2'] }, t: 'la pendiente de la recta violeta' }, { s: AG('ángulo'), t: 'el menor que forman las dos' }],
      controles: [{ id: 'm', etiqueta: 'm₂', color: 'c-f', min: -3, max: 3, paso: 0.5, inicio: 2, decimales: 1 }],
      arrastres: [{ id: 'girar', etiqueta: 'recta violeta', color: 'c-f', donde: v => enPantalla(jDos(v), manoDos(v)), mover: (q, v) => { const [x, y] = alPlano(jDos(v), q); return { m: (y - 2) / Math.max(0.5, x) }; } }],
      dibujo: v => ({ datos: jDos(v), estado: {} }),
      // m₁ va en tinta, como la recta fija: el violeta es de la recta que se gira y de su m₂.
      lectura: v => { const ag = angDos(v), e = Math.abs(ag - Math.round(ag)) < 1e-6; return [{ sub: ['m', '1'] }, ' = 0,5', SEP].concat(EC(`m₂ = ${f(v.m)}`), SEP, v.m === 0.5 ? ['no se cruzan'] : [AG('ángulo'), ` ${e ? '=' : '≈'} ${f(ag, 0)}°`]); },
      minimo: 3,
    },
    predice: {
      pregunta: 'La recta r tiene pendiente 2/3. ¿Cuál es la pendiente de una recta perpendicular a r?',
      datos: ['La recta r avanza 3 y sube 2', 'Una recta perpendicular a r forma con ella un ángulo de 90°'],
      voz: 'Imagina que giras 90° el triángulo de los avances de r.',
      opciones: [
        { id: 'c', texto: '−3/2', correcta: true },
        { id: 'signo', texto: '−2/3', error: 'PERP-INVERSA', siFuera: 'Bien cambiar el signo: una sube y la otra baja. Pero con −2/3 la recta baja con la misma inclinación que r sube, y las dos forman unos 67°.' },
        { id: 'inversa', texto: '3/2', error: 'PERP-SIGNO', siFuera: 'Bien invertir la fracción. Pero con 3/2 las dos rectas suben, y entre ellas hay unos 23°.' },
        { id: 'igual', texto: '2/3', error: 'PAR-PERP', siFuera: 'Con la misma pendiente las rectas son paralelas: nunca se cruzan, y no forman ningún ángulo recto.' },
      ],
      dibujo: { datos: Object.assign(cuadricula([-4, 5], [-4, 4]), { alt: 'La recta r, que avanza 3 y sube 2', puntos: [mudo('O', [0, 0]), mudo('a', [3, 2]), mudo('Q', [3, 0])], segmentos: [{ de: 'O', a: 'a', recta: true, grosor: 'variable' }, { de: 'O', a: 'Q', color: 'i', grosor: 'variable', discontinua: true, texto: '3' }, { de: 'Q', a: 'a', color: 'o', grosor: 'variable', discontinua: true, texto: '2' }] }), estado: {} },
      revelar: { datos: giro(0), estado: {} },
      coincide: 'Coincide: al girar el triángulo, los avances se cambian de lugar y uno cambia de signo.',
      noCoincide: 'Revisemos: al girar 90°, el avance de 3 pasa a ser vertical y el de 2, horizontal y hacia la izquierda. La nueva pendiente es 3 entre −2, es decir, −3/2.',
    },
    mira: {
      haz: ['Gira el triángulo 90°', 'Traza la perpendicular', 'Multiplica las pendientes'],
      voz: 'Sigue el triángulo mientras gira.',
      datos: giro(1),
      pasos: [
        { estado: { corte: 0 }, texto: 'La recta r avanza 3 y sube 2. Sus avances forman un triángulo rectángulo.', ecuacion: EC('m₁ = {2¦3}') },
        { estado: { corte: 1 }, texto: 'Se gira el triángulo 90° en sentido antihorario. El lado de 3 queda vertical, y el de 2, horizontal y hacia la izquierda.', ecuacion: EC('Δx = −2', 'Δy = 3') },
        { estado: { corte: 2 }, texto: 'La recta que sigue el triángulo girado es perpendicular a r. Su pendiente sale de los nuevos avances.', ecuacion: EC('m₂ = {3¦−2} = −{3¦2}') },
        { estado: { corte: 2 }, texto: 'Al multiplicar las dos pendientes, los números se cancelan y queda el signo. Pasa con cualquier par de rectas perpendiculares que no sean una horizontal y otra vertical.', ecuacion: EC('m₁ · m₂ = {2¦3} · (−{3¦2}) = −1') },
      ],
    },
    regla: {
      texto: 'Dos rectas paralelas tienen la misma pendiente. Dos rectas perpendiculares tienen pendientes que, multiplicadas, dan −1: una es la inversa de la otra con el signo cambiado. Si no son ni lo uno ni lo otro, el ángulo entre ellas es la diferencia de sus inclinaciones; si pasa de 90°, se toma el suplemento.',
      ecuacion: EC('m₁ = {1¦3}', 'paralela: m₂ = {1¦3}', 'perpendicular: m₂ = −3', '{1¦3} · (−3) = −1'),
      condicion: 'ninguna de las dos rectas es vertical. Una vertical y una horizontal son perpendiculares, y dos verticales distintas son paralelas.',
      voz: 'Para la perpendicular: invierte la fracción y cambia el signo.',
      dibujo: FIG(Object.assign(cuadricula([-5, 5], [-4, 5]), { alt: 'Una recta de pendiente 1/3, su paralela y su perpendicular de pendiente −3', puntos: [mudo('O', [0, 0]), mudo('a', [3, 1]), mudo('O2', [0, 3]), mudo('b', [3, 4]), mudo('p', [-1, 3]), mudo('rp', [-3, 2], { rotulo: 'paralela', color: 'f', lado: 90 }), mudo('rq', [1, -3], { rotulo: 'perpendicular', color: 'f', lado: 0 })], segmentos: [{ de: 'O', a: 'a', recta: true, grosor: 'variable' }, { de: 'O2', a: 'b', recta: true, grosor: 'variable', color: 'f' }, { de: 'O', a: 'p', recta: true, grosor: 'variable', color: 'f' }], angulos: [{ en: 'O', de: 'a', a: 'p', color: 'h' }] })),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: GF, generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: GF, voz: '¿Te piden una paralela, una perpendicular, un ángulo o una distancia?', generar: s => ahoraCaso(TIPOS6, s) },
  };
  // El triángulo de avances de r (3; 2) y el mismo, girado 90° (−2; 3). con = 1: aparece por pasos.
  function giro(con) {
    const c = con ? [1, 2] : [0, 0];
    return Object.assign(cuadricula([-4, 5], [-4, 4]), { alt: 'La recta r, de avances 3 y 2, y la perpendicular, de avances −2 y 3', puntos: [mudo('O', [0, 0]), mudo('a', [3, 2]), mudo('Q', [3, 0]), mudo('b', [-2, 3]), mudo('R', [0, 3])],
      segmentos: [{ de: 'O', a: 'a', recta: true, grosor: 'variable' }, { de: 'O', a: 'Q', color: 'i', grosor: 'variable', discontinua: true, texto: '3' }, { de: 'Q', a: 'a', color: 'o', grosor: 'variable', discontinua: true, texto: '2' },
        { de: 'O', a: 'R', color: 'o', grosor: 'variable', discontinua: true, texto: '3', lado: -1, desde: c[0] }, { de: 'R', a: 'b', color: 'i', grosor: 'variable', discontinua: true, texto: '2', desde: c[0] }, { de: 'O', a: 'b', recta: true, grosor: 'variable', color: 'f', desde: c[1] }],
      angulos: [{ en: 'O', de: 'a', a: 'b', color: 'h', desde: c[1] }] });
  }

  // ---------- Laboratorio ----------
  // Cuatro mesas, con los mismos ids, controles, rangos y retos que antes de rehacer la unidad (el avance guardado los usa).
  // Van en su propia función porque dibujan con trig-plano y sus letras (P, recta, d…) nombran otras cosas que arriba.
  const laboratorio = (() => {
  const dx = HO('Δx'), dy = VE('Δy'), d = RE('d'), A = RE('A'), m = RE('m'), th = AG('θ');
  const sub = (x, i) => ({ sub: [x, i] });
  const P = (x, y) => `(${f(x)}; ${f(y)})`;
  const fr = frac;
  // y = mx + b escrita sin «1x» ni «0x»: y = x − 1, y = −2.
  const ecRecta = (mm, bb) => {
    const t = mm === 0 ? '' : `${mm === 1 ? '' : mm === -1 ? '−' : f(mm)}x`;
    return `y = ${t}${t ? (bb ? ` ${bb < 0 ? '−' : '+'} ${f(Math.abs(bb))}` : '') : f(bb)}`;
  };
  // Gesto directo (docs/teoria.md §4b): las manijas usan la geometría de la pieza (enPx y delPx).
  const TP = () => Kit.piezas['trig-plano'];
  const aPx = (dat, x, y) => TP().enPx(dat, x, y), dePx = (dat, pt) => TP().delPx(dat, pt);
  // Plano cuadriculado de la unidad (una sola escala) y una recta y = mx + b (o x = k) recortada a la ventana.
  const VEN = { x: [-6, 6], y: [-6, 6] };
  const plano = (o = {}) => Object.assign({ ventana: o.ventana || VEN, numeros: o.numeros === undefined ? 1 : o.numeros, segmentos: [], puntos: [], rotulos: [] }, o.extra || {});
  function recta(mv, bv, ven = VEN, o = {}) {
    if (mv === null) return Object.assign({ de: [bv, ven.y[0]], a: [bv, ven.y[1]] }, o);
    const pts = [];
    for (const x of ven.x) { const y = mv * x + bv; if (y >= ven.y[0] - 1e-9 && y <= ven.y[1] + 1e-9) pts.push([x, y]); }
    if (mv !== 0) for (const y of ven.y) { const x = (y - bv) / mv; if (x > ven.x[0] && x < ven.x[1]) pts.push([x, y]); }
    pts.sort((p, q) => p[0] - q[0]);
    return Object.assign({ de: pts[0] || [ven.x[0], bv], a: pts[pts.length - 1] || [ven.x[1], bv] }, o);
  }

  const triangulo = (pts, o = {}) => plano({ ventana: o.ventana, extra: {
    segmentos: pts.map((p, k) => ({ de: p, a: pts[(k + 1) % 3], color: undefined, grosor: 'variable' })).concat(o.segmentos || []),
    puntos: pts.map((p, k) => ({ x: p[0], y: p[1], rotulo: o.nombres ? `${o.nombres[k]}${P(p[0], p[1])}` : '', lado: o.lados ? o.lados[k] : 'n' })).concat(o.puntos || []),
    rotulos: o.rotulos || [],
    alt: o.alt || `Triángulo de vértices ${pts.map(p => P(p[0], p[1])).join(', ')}`,
  } });
  // Mesa 1: dos puntos libres en los cuatro cuadrantes: distancia, pendiente (también la vertical) y punto medio.
  const VLAB = { x: [-6, 7.5], y: [-6, 6] };     // más espacio a la derecha para los rótulos de Δy
  // Distancia AB de la mesa 1 y distancia de P a la recta de la mesa 2: las usan dibujo, lectura y retos.
  const distAB = v => Math.hypot(v.x2 - v.x1, v.y2 - v.y1);
  const pendAB = v => (v.x2 === v.x1 ? null : (v.y2 - v.y1) / (v.x2 - v.x1));
  const distRP = v => Math.abs(v.m * v.px - v.py + v.b) / Math.hypot(1, v.m);
  const casi = (x, y) => Math.abs(x - y) < 1e-9;
  function dosPuntos(v) {
    const ax = v.x2 - v.x1, ay = v.y2 - v.y1, mx = (v.x1 + v.x2) / 2, my = (v.y1 + v.y2) / 2;
    const linea = ax === 0 && ay === 0 ? [] : [recta(ax === 0 ? null : ay / ax, ax === 0 ? v.x1 : v.y1 - (ay / ax) * v.x1, VLAB, { grosor: 'contorno', discontinua: true })];
    return plano({ ventana: VLAB, extra: {
      segmentos: linea.concat([
        { de: [v.x1, v.y1], a: [v.x2, v.y1], color: 'i', rotulo: ax ? `Δx = ${f(ax)}` : '' },
        { de: [v.x2, v.y1], a: [v.x2, v.y2], color: 'o', rotulo: ay ? `Δy = ${f(ay)}` : '' },
        { de: [v.x1, v.y1], a: [v.x2, v.y2], color: 'f' },
      ]),
      puntos: [{ x: v.x1, y: v.y1, rotulo: 'A', lado: 'so' }, { x: v.x2, y: v.y2, rotulo: 'B', lado: 'ne' }, { x: mx, y: my, color: 'f', rotulo: 'M', lado: 'no' }],
      alt: `A ${P(v.x1, v.y1)} y B ${P(v.x2, v.y2)}: distancia ${f(distAB(v))}, punto medio ${P(mx, my)}`,
    } });
  }
  // Mesa 2: una recta y un punto: el pie de la perpendicular H y la distancia d (y el caso d = 0).
  const pasoLab = v => (Math.abs(2 * v.m + v.b) <= 5.5 ? 2 : 1);
  function rectaPunto(v) {
    const t = (v.px + (v.py - v.b) * v.m) / (1 + v.m * v.m), hx = t, hy = v.b + v.m * t;
    const dd = distRP(v);
    return plano({ extra: {
      segmentos: [recta(v.m, v.b, VEN, { grosor: 'variable' })].concat(dd > 1e-9 ? [{ de: [v.px, v.py], a: [hx, hy], color: 'f', rotulo: `d ≈ ${f(dd)}` }] : []),
      puntos: [{ x: 0, y: v.b }, { x: pasoLab(v), y: v.m * pasoLab(v) + v.b }, { x: hx, y: hy, color: 'f', rotulo: 'H', lado: 'se', abierto: true }, { x: v.px, y: v.py, rotulo: 'P', lado: 'ne' }],
      alt: `Recta ${ecRecta(v.m, v.b)} y punto P ${P(v.px, v.py)}: distancia ${f(dd)} por la perpendicular`,
    } });
  }
  // Mesa 3: tres vértices libres: el determinante con su signo (sentido de recorrido), el área y el baricentro.
  const triLab = v => [[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy]];
  function triLibre(v) {
    const pts = triLab(v), g = [(v.ax + v.bx + v.cx) / 3, (v.ay + v.by + v.cy) / 3];
    return triangulo(pts, { puntos: pts.map((q, k) => ({ x: q[0], y: q[1], rotulo: 'PQR'[k], lado: ['so', 'n', 'e'][k] })).concat([{ x: g[0], y: g[1], color: 'f', rotulo: 'G', lado: 's' }]),
      alt: `Triángulo ${pts.map(q => P(q[0], q[1])).join(', ')}: área ${f(Math.abs(det(...pts)) / 2)}` });
  }
  const manijaPunto = (id, etiqueta, dib, kx, ky) => ({ id, etiqueta,
    donde: v => aPx(dib(v), v[kx], v[ky]),
    mover: (pt, v) => { const q = dePx(dib(v), pt); return { [kx]: q.x, [ky]: q.y }; } });
  const coord = (id, etiqueta, inicio) => ({ id, etiqueta, min: -5, max: 5, paso: 1, inicio, decimales: 0 });
  // Mesa «La pendiente en cinco lugares» (Mesa 7, 22 dic 2026; docs/3d.md): m = Δy ÷ Δx = tan θ en un teleférico, una
  // escalera eléctrica (con su pasamanos paralelo), un tobogán, una carretera con señal de porcentaje y dos vigas
  // perpendiculares. Todo sale de nucleo/recta3d.js (pieza trig-pendiente-3d): la figura, la lectura y los retos usan el
  // mismo número. Al girar, la inclinación aparente cambia y m no. Lo que se mueve va a paso parejo: no es dinámica.
  const LUGARES = [{ valor: 'teleferico', texto: 'Teleférico' }, { valor: 'escalera', texto: 'Escalera eléctrica' }, { valor: 'tobogan', texto: 'Tobogán' },
    { valor: 'carretera', texto: 'Carretera' }, { valor: 'vigas', texto: 'Vigas del techo' }];
  const r3 = v => recta3d().escena(v);
  const mesaPendiente3d = {
    id: 'pendiente-3d', titulo: 'La pendiente en cinco lugares', pieza: 'trig-pendiente-3d',
    // La consigna da la escala de los dos lugares donde un paso del control no vale 1 m (22 dic, auditoría del laboratorio).
    // Que la cabina y el auto van agrandados lo dice la figura al tocarlos; el aviso de la vista desde atrás, la pieza.
    consigna: 'Cambia Δx y Δy. Un paso vale 100 m en el teleférico; en la carretera, 10 m de avance y 1 m de subida.',
    controles: [
      { id: 'caso', etiqueta: 'Lugar', opciones: LUGARES, inicio: 'teleferico' },
      { id: 'dx', etiqueta: 'Δx', color: 'c-i', min: 0, max: 6, paso: 1, inicio: 5, decimales: 0 },
      { id: 'dy', etiqueta: 'Δy', color: 'c-o', min: -4, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 't', etiqueta: 'Recorrido', min: 0, max: 1, paso: 0.01, inicio: 0, decimales: 2, auto: { velocidad: 0.16, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: r3(v).datos, estado: {} }),
    lectura: v => {
      const r = r3(v);
      if (r.punto) return ['Sin avance ni subida no hay recta: es un punto'];
      // La vertical se describe y no se resuelve: la división entre 0 queda para el alumno.
      if (r.m === null) return [dx, ' = 0: la recta es vertical y ', th, ' = 90°'];
      if (r.caso === 'carretera') return [m, ` = ${f(r.subida)} ÷ ${f(r.avance)} ${casi(r.m * 1e4, Math.round(r.m * 1e4)) ? '=' : '≈'} ${f(r.m, 4)}: ${f(Math.abs(r.porcentaje), 0)} %${r.m < 0 ? ' de bajada' : r.m > 0 ? ' de subida' : ', plana'}`];
      if (r.caso === 'vigas') return r.m2 === null ? ['Una viga horizontal y otra vertical: 90° entre ellas'] : [sub(m, '1'), ' · ', sub(m, '2'), ` = ${fr(v.dy, v.dx)} · ${fr(-v.dx, v.dy).replace(/^(−.*)$/, '($1)')} = ${f(r.m * r.m2)}`];
      // En la escalera eléctrica la figura rotula m₁ (la escalera) y m₂ (el pasamanos): la lectura usa el mismo nombre.
      // En el teleférico la figura rotula en metros (un paso, 100 m): la lectura muestra esa misma división.
      return [r.caso === 'escalera' ? sub(m, '1') : m, ' = ', dy, ' ÷ ', dx, ` = ${r.caso === 'teleferico' && v.dy ? `${f(r.subida)} ÷ ${f(r.avance)} = ` : ''}${fr(v.dy, v.dx)} ${casi(r.theta, Math.round(r.theta)) ? '=' : '≈'} tan ${f(r.theta, 0)}°`];
    },
    // Retos: m, m2 y porcentaje son los de nucleo/recta3d.js, los mismos que dibuja la pieza.
    invitaciones: [
      { texto: 'Haz que el cable del teleférico suba tanto como avanza.',
        logrado: v => v.caso === 'teleferico' && r3(v).m !== null && casi(r3(v).m, 1),
        bien: 'Sube 1 por cada 1 que avanza: m = 1 y θ = 45°.', pista: 'Iguala Δx y Δy.' },
      { texto: 'En el tobogán, consigue una pendiente de −0,5.',
        logrado: v => v.caso === 'tobogan' && r3(v).m !== null && casi(r3(v).m, -0.5),
        bien: 'Baja 1 por cada 2 que avanza: m es negativa y θ, obtuso.', pista: 'Δy tiene que ser negativa y medir la mitad que Δx.' },
      // Reto 3 (22 dic): antes pedía «una recta que no tenga pendiente» y explicaba por qué: era la respuesta de la Predice
      // de la idea «pendiente». Ahora pide armar la vertical donde es creíble y deja la división al alumno. Misma posición.
      { texto: 'En las vigas del techo, pon la primera viga vertical, como un poste.',
        logrado: v => { const r = r3(v); return v.caso === 'vigas' && r.m === null && !r.punto; },
        bien: 'La viga sube sin avanzar. Intenta dividir Δy entre Δx con esos números.', pista: 'Lleva Δx a 0 y deja Δy distinta de 0.' },
      { texto: 'Haz que la señal de la carretera marque 10 %, de subida o de bajada.',
        logrado: v => v.caso === 'carretera' && r3(v).m !== null && casi(Math.abs(r3(v).m), 0.1),
        bien: 'La altura cambia 10 m por cada 100 m de avance.', pista: 'Cada paso de Δx son 10 m y cada paso de Δy, 1 m.' },
      { texto: 'Haz que la segunda viga del techo tenga pendiente −2.',
        logrado: v => v.caso === 'vigas' && r3(v).m2 !== null && casi(r3(v).m2, -2),
        bien: 'La primera tiene pendiente 1/2: en rectas perpendiculares, el producto de pendientes es −1.', pista: 'La primera viga tiene que subir 1 por cada 2 que avanza.' },
      { texto: 'Guarda dos casos con distinto Δx y la misma pendiente, que no sea 0.',
        logrado: (v, gs) => gs.some(a => gs.some(b => a.dx !== b.dx && r3(a).m && r3(b).m && casi(r3(a).m, r3(b).m))),
        bien: 'La pendiente no depende del largo: solo de cuánto sube por cada paso que avanza.', pista: 'Duplica Δx y también Δy.' },
    ],
  };
  return [
    mesaPendiente3d,
    {
      id: 'dos-puntos', titulo: 'Dos puntos en cualquier cuadrante', pieza: 'trig-plano',
      consigna: 'Arrastra A y B por los cuatro cuadrantes. Mira cómo cambian la distancia, la pendiente y el punto medio.',
      controles: [coord('x1', 'x de A', -3), coord('y1', 'y de A', -2), coord('x2', 'x de B', 3), coord('y2', 'y de B', 4)],
      dibujo: v => ({ datos: dosPuntos(v), estado: {} }),
      lectura: v => {
        const ax = v.x2 - v.x1, ay = v.y2 - v.y1;
        // Con A y B en la misma vertical se muestra Δx = 0 y no se dice qué pasa con m.
        return [d, ` ≈ ${f(distAB(v))} · `, ...(ax ? [m, ` = ${fr(ay, ax)}`] : [dx, ' = 0']), ` · M = ${P((v.x1 + v.x2) / 2, (v.y1 + v.y2) / 2)}`];
      },
      // Retos: distAB y pendAB son las cuentas de dosPuntos (el segmento violeta y la recta de guiones).
      invitaciones: [
        { texto: 'Pon A y B en la misma vertical, a 4 unidades de distancia.',
          logrado: v => v.x1 === v.x2 && pendAB(v) === null && casi(distAB(v), 4),
          bien: 'El avance Δx vale 0: la distancia es el tamaño de Δy.' },
        { texto: 'Deja A y B a distancia 5 exacta, sin alinearlos en la cuadrícula.',
          logrado: v => v.x1 !== v.x2 && v.y1 !== v.y2 && casi(distAB(v), 5),
          bien: 'Avance 3 y subida 4, o al revés: Pitágoras da 5 exactos.' },
        { texto: 'Haz que el punto medio M caiga en el origen.',
          logrado: v => v.x1 + v.x2 === 0 && v.y1 + v.y2 === 0 && distAB(v) > 0,
          bien: 'A y B quedaron opuestos respecto al origen: cada coordenada cambió de signo.' },
        { texto: 'Pon A y B lo más lejos posible uno del otro.',
          logrado: v => casi(distAB(v), distAB({ x1: -5, y1: -5, x2: 5, y2: 5 })),
          bien: `En esquinas opuestas: √(10² + 10²) ≈ ${f(distAB({ x1: -5, y1: -5, x2: 5, y2: 5 }))}, la diagonal del tablero.` },
        { texto: 'Guarda dos casos con la misma distancia y distinta pendiente.',
          logrado: (v, gs) => gs.some(a => gs.some(b => casi(distAB(a), distAB(b)) && distAB(a) > 0 && pendAB(a) !== pendAB(b))),
          bien: 'Misma distancia, otra inclinación: d no dice hacia dónde va la recta.' },
      ],
      arrastres: [manijaPunto('punto-a', 'punto A', dosPuntos, 'x1', 'y1'), manijaPunto('punto-b', 'punto B', dosPuntos, 'x2', 'y2')],
    },
    {
      id: 'recta-y-punto', titulo: 'El camino más corto', pieza: 'trig-plano',
      consigna: 'Mueve el punto P, el corte y la inclinación de la recta. El segmento violeta es perpendicular: el camino más corto hasta ella.',
      controles: [
        { id: 'm', etiqueta: 'm', color: 'c-f', min: -3, max: 3, paso: 0.5, inicio: 0.5, decimales: 1 },
        { id: 'b', etiqueta: 'b', min: -3, max: 3, paso: 1, inicio: -1, decimales: 0 },
        coord('px', 'x de P', -2), coord('py', 'y de P', 3),
      ],
      dibujo: v => ({ datos: rectaPunto(v), estado: {} }),
      lectura: v => {
        const dd = distRP(v);
        return [`${ecRecta(v.m, v.b)} · P${P(v.px, v.py)} · `, d, dd > 1e-9 ? ` ≈ ${f(dd)}` : ' = 0: P está en la recta'];
      },
      // Retos: distRP es la cuenta con que rectaPunto dibuja el segmento violeta.
      invitaciones: [
        { texto: 'Pon el punto P justo sobre la recta.',
          logrado: v => distRP(v) < 1e-9,
          bien: 'd = 0: P cumple la ecuación y el segmento violeta desaparece.' },
        { texto: 'Haz la recta horizontal y deja P a distancia 4 de ella.',
          logrado: v => v.m === 0 && casi(distRP(v), 4),
          bien: 'Con la recta horizontal, la perpendicular es vertical: d es una resta de las y.' },
        { texto: 'Sin mover la recta, lleva P lo más lejos posible de ella.',
          logrado: v => v.m === 0.5 && v.b === -1
            && casi(distRP(v), Math.max(...[[-5, -5], [-5, 5], [5, -5], [5, 5]].map(([x, y]) => distRP({ m: 0.5, b: -1, px: x, py: y })))),
          bien: 'Una esquina del tablero: siempre se mide por la perpendicular, no por los ejes.' },
        { texto: 'Guarda dos rectas paralelas, una a cada lado de P, a la misma distancia.',
          logrado: (v, gs) => gs.some(a => gs.some(c => a.m === c.m && a.b !== c.b && a.px === c.px && a.py === c.py
            && distRP(a) > 1e-9 && casi(distRP(a), distRP(c)))),
          bien: 'Paralelas: misma pendiente. P quedó justo en medio de las dos.' },
      ],
      arrastres: [
        manijaPunto('punto-p', 'punto P', rectaPunto, 'px', 'py'),
        { id: 'inclinar', etiqueta: 'punto de la recta: cambia m', color: 'c-f',
          donde: v => aPx(rectaPunto(v), pasoLab(v), v.m * pasoLab(v) + v.b),
          mover: (pt, v) => ({ m: (dePx(rectaPunto(v), pt).y - v.b) / pasoLab(v) }) },
        { id: 'corte-b', etiqueta: 'corte con el eje y: cambia b',
          donde: v => aPx(rectaPunto(v), 0, v.b),
          mover: (pt, v) => ({ b: dePx(rectaPunto(v), pt).y }) },
      ],
    },
    {
      id: 'triangulo-libre', titulo: 'Tres vértices y el signo', pieza: 'trig-plano',
      consigna: 'Arrastra P, Q y R. El determinante cambia de signo si los recorres al revés; el área no. Prueba ponerlos en línea.',
      controles: [coord('ax', 'x de P', -3), coord('ay', 'y de P', -2), coord('bx', 'x de Q', 0), coord('by', 'y de Q', 4), coord('cx', 'x de R', 4), coord('cy', 'y de R', -1)],
      dibujo: v => ({ datos: triLibre(v), estado: {} }),
      lectura: v => {
        const D = det(...triLab(v));
        return [A, ` = ${f(Math.abs(D) / 2)} · det = ${f(D)} · `, D > 0 ? 'P, Q, R antihorario' : D < 0 ? 'P, Q, R horario' : 'en línea, sin área'];
      },
      // Retos: det es la cuenta con que la lectura da el área y el sentido; el baricentro, el G que dibuja triLibre.
      invitaciones: [
        { texto: 'Pon los tres vértices en línea: el área tiene que dar 0.',
          logrado: v => det(...triLab(v)) === 0,
          bien: 'En línea no hay triángulo: el determinante vale 0 y el área también.' },
        { texto: 'Arma un triángulo de área exacta 6.',
          logrado: v => Math.abs(det(...triLab(v))) / 2 === 6,
          bien: 'Área 6: el determinante vale 12 o −12, según el orden de los vértices.' },
        { texto: 'Recorre P, Q y R en sentido antihorario: haz positivo el determinante.',
          logrado: v => det(...triLab(v)) > 0,
          bien: 'Antihorario, signo positivo. ¿Qué pasa con el área si intercambias Q y R?' },
        { texto: 'Haz que el baricentro G caiga en el origen.',
          logrado: v => v.ax + v.bx + v.cx === 0 && v.ay + v.by + v.cy === 0 && det(...triLab(v)) !== 0,
          bien: 'G promedia los tres vértices: las x suman cero y las y también.' },
      ],
      arrastres: [manijaPunto('vertice-p', 'vértice P', triLibre, 'ax', 'ay'), manijaPunto('vertice-q', 'vértice Q', triLibre, 'bx', 'by'), manijaPunto('vertice-r', 'vértice R', triLibre, 'cx', 'cy')],
    },
  ];
  })();

  // ---------- Glosario, letras e historia ----------
  const LETRAS = {
    A: 'un punto, casi siempre el primero; en Ax + By + C = 0, el número que va con x', B: 'otro punto; en Ax + By + C = 0, el número que va con y', C: 'el tercer vértice de un triángulo; en Ax + By + C = 0, el número que va solo', D: 'el cuarto vértice de un cuadrilátero',
    P: 'un punto que se busca o que está sobre un segmento', M: 'el punto medio de un segmento', G: 'el baricentro de un triángulo',
    x: 'la coordenada horizontal de un punto', y: 'la coordenada vertical de un punto', 'Δx': 'el avance horizontal', 'Δy': 'el avance vertical',
    'Δx₁': 'el avance horizontal del primer lado', 'Δy₁': 'el avance vertical del primer lado', 'Δx₂': 'el avance horizontal del segundo lado', 'Δy₂': 'el avance vertical del segundo lado',
    d: 'una distancia', p: 'el primer número de la razón AP : PB', q: 'el segundo número de la razón AP : PB', m: 'la pendiente de una recta', b: 'la altura a la que una recta corta al eje y', 'θ': 'la inclinación de una recta', 'α': 'un ángulo agudo',
    n: 'un número que falta', k: 'un número que falta en una ecuación', r: 'una recta', s: 'otra recta', t: 'una tercera recta',
  };
  const GLOSARIO = [
    { termino: 'plano cartesiano', formas: ['plano cartesiano', 'planos cartesianos'], def: 'Plano con dos rectas numeradas que se cruzan en ángulo recto; cada punto queda fijado por dos números.', simple: 'Una hoja cuadriculada con números a lo ancho y a lo alto.', ver: ['coordenadas', 'origen'],
      ejemplos: ['(4; −1): 4 a la derecha y 1 hacia abajo.', '(0; 6) está sobre el eje y.', '(−3; 0) está sobre el eje x.'] },
    { termino: 'coordenadas', formas: ['coordenadas', 'coordenada'], def: 'Par de números (x; y) que ubica un punto: cuánto se corre de lado y cuánto sube desde el origen.', simple: 'La dirección de un punto, con dos números.', ver: ['plano cartesiano', 'origen'],
      ejemplos: ['(−4; 1): 4 a la izquierda y 1 hacia arriba.', 'En (7; 2), la x es 7 y la y es 2.', '(2; 7) y (7; 2) son puntos distintos.'] },
    { termino: 'origen', formas: ['origen'], def: 'Punto donde se cruzan los dos ejes numerados: el (0; 0), desde donde se cuentan x e y.', ver: ['coordenadas'],
      ejemplos: ['De él a (5; 12) hay √(5² + 12²) = 13.', 'La recta y = 4x pasa por él.', 'La recta y = 4x + 1 no pasa por él.'] },
    { termino: 'segmento', formas: ['segmento', 'segmentos'], def: 'Trozo de recta entre dos puntos, que son sus extremos.', ver: ['punto medio', 'distancia entre dos puntos'],
      ejemplos: ['El que va de (0; 2) a (6; 2) mide 6.', 'Cada lado de un triángulo.', 'El camino directo entre dos casas en un plano.'] },
    { termino: 'distancia entre dos puntos', simbolo: 'd', formas: ['distancia entre dos puntos'], def: 'Largo del segmento que los une; sale de Pitágoras con la resta de las x y la de las y.', simple: 'Lo que mide el camino directo.', ver: ['segmento', 'coordenadas'],
      ejemplos: ['De (1; 2) a (4; 6): √(3² + 4²) = 5.', 'De (0; 3) a (0; 9): 6.', 'De (0; 0) a (1; 1): √2.'] },
    { termino: 'punto medio', simbolo: 'M', formas: ['punto medio', 'puntos medios'], def: 'Punto de un segmento que queda a igual distancia de sus dos extremos; promedia sus coordenadas.', simple: 'La mitad del camino.', ver: ['segmento'],
      ejemplos: ['De (2; 0) a (8; 6): (5; 3).', 'De (−4; 1) a (4; 1): (0; 1).', 'De (0; 0) a (3; 5): (1,5; 2,5).'] },
    { termino: 'razón', formas: ['razón', 'razones'], def: 'Comparación de dos cantidades por división, en un orden.', simple: 'Cuántas partes de una hay por cada parte de la otra.', ver: ['segmento'],
      ejemplos: ['6 m y 2 m están en razón 3 : 1.', 'AP : PB = 1 : 4: AP es una parte y PB, cuatro.', '2 : 3 y 4 : 6 son la misma.'] },
    { termino: 'paralelogramo', formas: ['paralelogramo', 'paralelogramos'], def: 'Cuadrilátero que tiene sus lados opuestos paralelos; sus diagonales se cortan en la mitad.', simple: 'Un rectángulo empujado de costado.', ver: ['punto medio'],
      ejemplos: ['Un cuadrado y un rectángulo también lo son.', 'Vértices (0; 0), (4; 0), (5; 2) y (1; 2).', 'Un trapecio no lo es: solo tiene un par de lados paralelos.'] },
    { termino: 'baricentro', simbolo: 'G', formas: ['baricentro', 'baricentros'], def: 'Punto de equilibrio de un triángulo: sus coordenadas son el promedio de las de los tres vértices.', simple: 'Donde se apoya un triángulo de cartón para que no se caiga.', ver: ['coordenadas'],
      ejemplos: ['(0; 0), (6; 0) y (3; 9): (3; 3).', '(1; 0), (2; 0) y (3; 6): (2; 2).', 'También es el cruce de las tres medianas.'] },
    { termino: 'determinante', formas: ['determinante', 'determinantes'], def: 'Resta de productos cruzados, Δx₁ · Δy₂ − Δx₂ · Δy₁, con dos lados de un vértice.', simple: 'Su tamaño es el doble del área; su signo, el sentido de recorrido.', ver: ['valor absoluto'],
      ejemplos: ['Con avances (4; 0) y (1; 3): 4 · 3 − 1 · 0 = 12.', 'Con (1; 2) y (3; 6): 6 − 6 = 0, los dos lados están en línea.', 'Al cambiar el orden de los lados cambia su signo.'] },
    { termino: 'valor absoluto', formas: ['valor absoluto', 'valores absolutos'], def: 'Lo que vale un número sin su signo: su distancia al cero en la recta numérica.', simple: 'El tamaño de un número, sin el signo.', ver: ['determinante'],
      ejemplos: ['|−7| = 7.', '|7| = 7.', '|3 − 8| = 5.'] },
    { termino: 'pendiente', simbolo: 'm', formas: ['pendiente', 'pendientes'], def: 'Lo que sube una recta por cada unidad que avanza hacia la derecha: Δy entre Δx.', simple: 'Cuánto sube por cada paso.', ver: ['ángulo de inclinación'],
      ejemplos: ['De (2; 1) a (4; 9): 8 entre 2 es 4.', 'Si la recta baja, es negativa.', 'En una recta horizontal es 0.'] },
    { termino: 'ángulo de inclinación', simbolo: 'θ', formas: ['ángulo de inclinación', 'ángulos de inclinación', 'inclinación', 'inclinaciones'], def: 'Ángulo que forma una recta con el eje x positivo, medido en sentido antihorario, entre 0° y 180°.', simple: 'Cuánto se gira desde el eje x hasta la recta.', ver: ['pendiente'],
      ejemplos: ['Pendiente 1: como tan 45° = 1, mide 45°.', 'Una recta vertical: 90°.', 'Una recta que baja: más de 90°.'] },
    { termino: 'ecuación de la recta', formas: ['ecuación de la recta', 'ecuaciones de la recta', 'ecuación de una recta'], def: 'Igualdad entre x e y que cumplen todos los puntos de una recta, y ningún otro punto.', simple: 'La condición para estar en la recta.', ver: ['pendiente', 'intercepto'],
      ejemplos: ['y = 2x + 1: la cumple (1; 3).', '2x − y + 1 = 0 es la misma recta.', 'x = 4 es una recta vertical.'] },
    { termino: 'intercepto', simbolo: 'b', formas: ['intercepto', 'interceptos', 'corte con el eje y', 'cortes con el eje y'], def: 'Punto donde una recta cruza el eje vertical; ahí x = 0 e y vale b.', simple: 'La altura a la que la recta cruza el eje y.', ver: ['ecuación de la recta'],
      ejemplos: ['y = 2x + 7: (0; 7).', 'y = 4x − 2: (0; −2).', 'y = 6x: el origen.'] },
    { termino: 'ecuación general', local: true, formas: ['ecuación general', 'ecuaciones generales'], def: 'Ecuación de una recta con todos sus términos en un lado y 0 en el otro.', simple: 'Todo a un lado, cero al otro.', ver: ['ecuación de la recta'],
      ejemplos: ['2x + 3y − 6 = 0.', 'y = 4x − 9 pasa a 4x − y − 9 = 0.', 'x − 5 = 0 es una recta vertical.'] },
    { termino: 'rectas paralelas', formas: ['rectas paralelas', 'paralelas', 'paralela', 'paralelos', 'paralelo'], def: 'Rectas de un plano que nunca se cruzan. Si no son verticales, tienen la misma pendiente.', simple: 'Van en la misma dirección.', ver: ['rectas perpendiculares', 'pendiente'],
      ejemplos: ['y = 2x + 1 e y = 2x − 3: pendiente 2 las dos.', 'x = 1 y x = 5: las dos son verticales.', 'Los dos rieles de un tren.'] },
    { termino: 'mediatriz', formas: ['mediatriz', 'mediatrices'], def: 'Recta perpendicular a un segmento que pasa por su punto medio.', simple: 'La línea donde se dobla un papel para juntar dos puntos.', ver: ['punto medio', 'rectas perpendiculares'],
      ejemplos: ['Del segmento de (0; 0) a (6; 0): x = 3.', 'Del segmento de (1; 2) a (1; 8): y = 5.', 'Sus puntos están a igual distancia de los dos extremos.'] },
    { termino: 'rectas perpendiculares', formas: ['rectas perpendiculares', 'perpendiculares', 'perpendicular'], def: 'Rectas que se cruzan formando un ángulo recto.', ver: ['rectas paralelas', 'pendiente'],
      ejemplos: ['El eje x y el eje y.', 'y = x e y = −x.', 'Una pared y el piso, vistos de costado.'] },
  ];
  const HISTORIA = {
    texto: 'En el siglo XVII, Fermat estudió lugares geométricos con relaciones algebraicas y los compartió por cartas, al mismo tiempo que Descartes desarrollaba su geometría. El plano cartesiano no nació de una sola ocurrencia. La idea clave es que todos los puntos de una recta cumplen una misma relación entre x e y, y la pendiente la resume.',
    pregunta: '¿Qué tienen en común todos los puntos de una misma recta?',
    fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Pierre de Fermat», MacTutor, University of St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Fermat/' },
  };

  const IDEAS = [distancia, division, area, pendiente, ecuaciones, perpendicular];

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
    unidad: 'trigonometria.recta-en-el-plano',
    version: '0.2.0',
    // Las seis ideas pasaron el lector en frío y el auditor (23 dic): calidad 2, y el validador común lo exige.
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/kit/piezas/trig-plano.js', '/nucleo/recta3d.js', '/nucleo/kit/piezas/trig-pendiente-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-traza.js', '/contenido/escenas/trigonometria/recta-en-el-plano.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: la pendiente en cinco lugares en 3D, dos puntos libres (incluida la vertical), recta y punto con la
    // perpendicular (y d = 0), y un triángulo de vértices libres con el signo del determinante. Mismos ids, controles y retos.
    laboratorio,
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'pendiente-3d': ['pendiente'],
      'dos-puntos': ['pendiente'],
      'recta-y-punto': ['paralelas-perpendiculares'],
      'triangulo-libre': ['baricentro-area'],
    },
    ideas: IDEAS,
  };
});
