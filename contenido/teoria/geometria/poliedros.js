/*
 * Teoría de «Poliedros» (geometria.poliedros). Molde: docs/teoria.md. Propuesta: docs/etapa17/propuesta-geometria.md
 * (etapa 17, 10 dic 2026; criterio delegado). Fuentes: docs/investigacion/etapas-17-20/geometria.poliedros.md (por
 * verificar) y docs/investigacion/geometria-ideas-erroneas.md; Euclides, Elementos XIII; Euler (1750) y Lhuilier (1813).
 * Compañera: Neri (nutria). Pieza: geo-figura en 3D; los sólidos se arman con su casco convexo (caras calculadas).
 *
 * Ficha de tarea
 *   Promesa: contar caras, vértices y aristas sin olvidar lo oculto ni contar dos veces; usar C + V = A + 2 y el doble
 *     conteo de las aristas; saber qué pide «regular» y por qué solo hay cinco; medir por dentro de un cubo y de un
 *     tetraedro regular con un triángulo rectángulo.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: cuenta C, V y A de prismas, pirámides y sólidos pegados o cortados; halla el que falta con
 *     Euler; cuenta aristas con los lados de las caras; reconoce los cinco regulares por n y m; calcula a√2, a√3 y a√6/3.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿cuento lo que no se ve?», «¿cómo sé que no conté dos veces?» y «¿qué es lo más largo que cabe
 *     en un cubo?».
 *
 * Notación (propuesta §5; es la del examen peruano): C caras, V vértices, A aristas; n los lados de la base (prisma o
 * pirámide) o de cada cara (regular); m las caras que se juntan en cada vértice de un regular; a la arista (longitud);
 * d la diagonal de una cara del cubo; D la diagonal del cubo; h la altura del tetraedro regular. Como A y C son
 * magnitudes, ninguna figura lleva puntos con letras y ningún resuelto nombra una alternativa por su letra.
 * Colores (propuesta §6): caras naranja (c-o); vértices turquesa (c-i); aristas violeta (c-f); ángulos carmín (c-h).
 * En la idea 4: a naranja, d turquesa, D y h violeta. Sin verde (iba junto al naranja). El sólido va en tinta; el color
 * aparece solo en lo que se está contando. En las figuras, lo pedido va con «?» o no va.
 * Códigos: GE13 y GE11 documentados; GE-POLI1 a GE-POLI10, hipótesis (docs/investigacion/geometria-ideas-erroneas.md).
 * Cuentas: contenido/teoria/geometria/poliedros.test.js rehace cada conteo con el casco convexo de un sólido armado
 * aparte y cada longitud con coordenadas.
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
  const GF = 'geo-figura';
  const fig = (datos, estado = {}) => ({ pieza: GF, datos, estado });
  const f = (x, d = 2) => Kit.formatear(x, d);
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t }), dH = t => ({ v: 'c-h', t });
  const Y = '   y   ', FL = '   →   ', SEP = ';   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros (U+00A0); los separadores no
  // (contenido/teoria/geometria/junto.test.js).
  const junto = x => (typeof x === 'string' ? (x === Y || x === FL || x === SEP ? x : x.replace(/(?<! ) (?! )/g, ' ')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto; siempre 4 si se puede. Con valor numérico, un
  // distractor a menos del 2 % de la correcta se deja fuera. Con texto, se compara el texto.
  function ops(correcta, distractores, fmt = x => `${x}`, n = 4) {
    const cv = typeof correcta === 'object' ? correcta : { valor: correcta, texto: fmt(correcta) };
    const vistos = new Set([cv.texto]);
    const out = [{ id: 'c', texto: cv.texto, correcta: true }];
    for (const d of distractores) {
      if (d.valor !== undefined && cv.valor !== undefined) {
        if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
        if (Math.abs(d.valor - cv.valor) < 0.02 * Math.abs(cv.valor) || d.valor === cv.valor) continue;
      }
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción: firma de números y pregunta.
  const firmaDe = t => { const q = Kit.plano(t); return `${(q.match(/\d+(?:,\d+)?/g) || []).join(' ')}|${((q.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#')}`; };
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1], z: p[2] }, o);

  // ---------- Casco convexo: caras calculadas y orientadas hacia fuera ----------
  const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const uni = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  function casco(P) {
    const caras = [], vistas = new Set(), n = P.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const c = cruz(res(P[j], P[i]), res(P[k], P[i]));
      if (Math.hypot(...c) < 1e-9) continue;
      let nr = uni(c), d = pto(nr, P[i]);
      const lados = P.map(p => pto(nr, p) - d);
      if (lados.every(x => x >= -1e-7)) { nr = nr.map(x => -x); d = -d; } else if (!lados.every(x => x <= 1e-7)) continue;
      const cop = P.map((p, m) => m).filter(m => Math.abs(pto(nr, P[m]) - d) < 1e-7), clave = cop.join(',');
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      const cen = cop.reduce((s, m) => [s[0] + P[m][0] / cop.length, s[1] + P[m][1] / cop.length, s[2] + P[m][2] / cop.length], [0, 0, 0]);
      const u = uni(res(P[cop[0]], cen)), w = cruz(nr, u);
      caras.push(cop.sort((a, b) => Math.atan2(pto(res(P[a], cen), w), pto(res(P[a], cen), u)) - Math.atan2(pto(res(P[b], cen), w), pto(res(P[b], cen), u))));
    }
    const aristas = new Set();
    for (const c of caras) c.forEach((a, m) => { const b = c[(m + 1) % c.length]; aristas.add(a < b ? `${a}-${b}` : `${b}-${a}`); });
    return { caras, aristas: [...aristas].map(k => k.split('-').map(Number)), V: n, A: aristas.size, C: caras.length };
  }
  const TD = { giro: -28, alza: 22 }, ALZA = 22;
  const VISTA = { x: [-2.4, 2.4], y: [-2.3, 2.3] };
  // Gesto directo (docs/teoria.md §4b): se agarra un vértice y se gira el sólido alrededor del eje vertical, para ver
  // lo que estaba detrás. enPlano invierte la proyección en el plano horizontal del vértice.
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const enPlano = (datos, O, e1, e2, p) => {
    const g = G.geometria(datos), a = g.S(O), b = g.S([O[0] + e1[0], O[1] + e1[1], O[2] + e1[2]]), c = g.S([O[0] + e2[0], O[1] + e2[1], O[2] + e2[2]]);
    const m = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]], x = p.x - a[0], y = p.y - a[1], det = m[0] * m[3] - m[2] * m[1];
    return [(x * m[3] - m[2] * y) / det, (m[0] * y - x * m[1]) / det];
  };
  const agarre = P => P.find(p => Math.hypot(p[0], p[2]) > 0.5);
  const camara = { id: 'giro', etiqueta: 'girar el sólido', min: -90, max: 90, paso: 15, inicio: -30, unidad: '°', decimales: 0 };
  const giraArrastre = (puntos, figura) => ({
    id: 'girar', etiqueta: 'vértice para girar el sólido',
    donde: v => enPantalla(figura(v), agarre(puntos(v))),
    mover: (p, v) => {
      const q = agarre(puntos(v)), [u, w] = enPlano(figura(v), [0, q[1], 0], [1, 0, 0], [0, 0, 1], p);
      const g = U.grados(Math.atan2(q[2], q[0])) - U.grados(Math.atan2(w, u)) + v.giro;
      return { giro: ((g + 180) % 360 + 360) % 360 - 180 };
    },
  });
  const tdGiro = g => ({ giro: g, alza: ALZA });
  const regular = (n, R, y, g0 = 90) => Array.from({ length: n }, (_, k) => { const t = U.rad(g0 + 360 * k / n); return [R * Math.cos(t), y, R * Math.sin(t)]; });
  const SOLIDOS = {
    prisma: n => [...regular(n, 1.5, -1.1), ...regular(n, 1.5, 1.1)],
    piramide: n => [...regular(n, 1.6, -1.1), [0, 1.5, 0]],
    bipiramide: n => [...regular(n, 1.6, 0), [0, 1.7, 0], [0, -1.7, 0]],
    caja: (w = 1.7, h = 1, p = 1.2) => [-1, 1].flatMap(y => [[-w, y * h, -p], [w, y * h, -p], [w, y * h, p], [-w, y * h, p]]),
    tetraedro: () => [...regular(3, 1.6, -0.8, 60), [0, -0.8 + 1.6 * Math.sqrt(2), 0]],
    cubo: () => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x * 1.1, y * 1.1, z * 1.1]))),
    octaedro: () => [[1.7, 0, 0], [-1.7, 0, 0], [0, 1.7, 0], [0, -1.7, 0], [0, 0, 1.7], [0, 0, -1.7]],
    dodecaedro: () => { const p = (1 + Math.sqrt(5)) / 2, q = 1 / p, e = 0.95; return [...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z]))), ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a * q, b * p], [a * q, b * p, 0], [a * p, 0, b * q]]))].map(v => v.map(x => x * e)); },
    icosaedro: () => { const p = (1 + Math.sqrt(5)) / 2, e = 0.95; return [-1, 1].flatMap(a => [-1, 1].flatMap(b => [[0, a, b * p], [a, b * p, 0], [b * p, 0, a]])).map(v => v.map(x => x * e)); },
    // Dos tetraedros regulares iguales pegados por una cara (arista 2,6).
    dosTetraedros: () => { const L = 2.6, R = L / Math.sqrt(3), h = L * Math.sqrt(6) / 3; return [...regular(3, R, 0, 60), [0, h, 0], [0, -h, 0]]; },
    // Un prisma con una pirámide de la misma base encima (una «torre con techo»).
    torre: n => [...regular(n, 1.4, -1.5), ...regular(n, 1.4, 0.3), [0, 1.7, 0]],
  };
  // Caras que miran hacia quien ve el dibujo (la misma cuenta de la pieza: área de pantalla con signo).
  const alFrente = (d, P, caras) => { const g = G.geometria(d); return caras.filter(c => U.area(c.map(i => { const s = g.S(P[i]); return [s[0], -s[1]]; })) > 1e-9); };
  // solidoFig(P, alt, o): o.vertices: los vértices como puntos turquesa; o.opaco: solo lo que se ve desde afuera (sin
  // aristas discontinuas); o.tresD, o.vista, o.alto; o.mas: más capas (regiones, segmentos, rótulos).
  function solidoFig(P, alt, o = {}) {
    const h = casco(P);
    const d = { alt, tresD: o.tresD || TD, vista: o.vista || VISTA, puntos: P.map((p, i) => pt('P' + i, p, { color: 'i', sinPunto: !o.vertices })) };
    if (o.alto) d.alto = o.alto;
    let caras = h.caras;
    if (o.opaco) {
      caras = alFrente(d, P, caras);
      const ve = new Set(caras.flat());
      d.puntos.forEach((q, i) => { if (!ve.has(i)) q.sinPunto = true; });
    }
    d.solidos = [{ caras: caras.map(c => c.map(i => 'P' + i)) }];
    for (const [k, l] of Object.entries(o.mas || {})) d[k] = (d[k] || []).concat(l);
    return d;
  }
  // Lo que se ve de un sólido cerrado y opaco: caras, aristas y vértices a la vista (lo cuenta la misma proyección).
  function aLaVista(P, tresD = TD) {
    const h = casco(P), fr = alFrente({ tresD, vista: VISTA, puntos: [] }, P, h.caras), ar = new Set();
    for (const c of fr) c.forEach((a, m) => { const b = c[(m + 1) % c.length]; ar.add(a < b ? `${a}-${b}` : `${b}-${a}`); });
    return { C: fr.length, A: ar.size, V: new Set(fr.flat()).size };
  }
  const baseDe = n => ({ 3: 'de base triangular', 4: 'de base cuadrada', 5: 'de base pentagonal', 6: 'de base hexagonal' })[n] || `con base de ${n} lados`;
  const NOMBRE = { C: 'caras', V: 'vértices', A: 'aristas' };
  const colorDe = { C: dO, V: dI, A: dF };
  const ART = { C: 'las', V: 'los', A: 'las' };
  // Las cuentas de cada familia con base de n lados.
  const CUENTA = {
    prisma: n => ({ C: n + 2, V: 2 * n, A: 3 * n }),
    piramide: n => ({ C: n + 1, V: n + 1, A: 2 * n }),
    bipiramide: n => ({ C: 2 * n, V: n + 2, A: 3 * n }),
    torre: n => ({ C: 2 * n + 1, V: 2 * n + 1, A: 4 * n }),
  };

  // Datos (contrato, punto 13): definiciones y fórmulas, nunca el paso hecho.
  const D_ELEM = 'Cara: cada polígono plano del sólido. Arista: borde donde se juntan dos caras. Vértice: punto donde terminan las aristas.';
  const D_PRISMA_DEF = 'Prisma: dos bases iguales, una frente a la otra, y una cara lateral por cada lado de la base.';
  const D_PIR_DEF = 'Pirámide: una base y una cara lateral triangular por cada lado de la base; todas llegan a la punta.';
  const D_PRISMA = 'Prisma con base de n lados: C = n + 2, V = 2n, A = 3n.';
  const D_PIR = 'Pirámide con base de n lados: C = n + 1, V = n + 1, A = 2n.';
  const D_CVA = 'C: el número de caras. V: el de vértices. A: el de aristas.';

  // ======================= Idea 1: caras, aristas y vértices =======================
  // Cambia: el sólido (prisma o pirámide) y los lados de su base · Permanece: la manera de contar · Progresa: C, V y
  // A crecen con n · Se reserva: el prisma de base hexagonal (el juego llega a 5 lados) · Debe verse: lo de atrás
  // también se cuenta, y cada arista una sola vez.
  const elemP = v => SOLIDOS[v.tipo](v.n);
  const elemFig = v => solidoFig(elemP(v), `${v.tipo === 'prisma' ? 'Prisma' : 'Pirámide'} ${baseDe(v.n)}, con sus vértices marcados; las aristas de atrás van con línea discontinua.`, { vertices: true, tresD: tdGiro(v.giro) });
  // La caja de encomienda: opaca, con su cinta de embalaje sobre la tapa (objeto de prueba).
  const CAJA = SOLIDOS.caja();
  const cajaFig = (alt, o = {}) => solidoFig(CAJA, alt, Object.assign({ opaco: true, mas: { regiones: [{ puntos: [[-0.22, 1, -1.2], [0.22, 1, -1.2], [0.22, 1, 1.2], [-0.22, 1, 1.2]], color: 'o', opacidad: 0.3 }] } }, o));
  const HEX = SOLIDOS.prisma(6), HEX_C = casco(HEX), VIS_HEX = aLaVista(HEX);
  const PRED1 = 'Una caja de bombones tiene forma de prisma de base hexagonal y está cerrada. ¿Cuántas aristas tiene en total?';
  // «Mira»: la misma caja, ahora transparente; cada paso pinta lo que cuenta.
  const miraHex = (() => {
    const id = i => 'P' + i, tapa = HEX_C.caras.find(c => c.every(i => i >= 6)), fondo = HEX_C.caras.find(c => c.every(i => i < 6));
    const vistas = new Set(alFrente({ tresD: TD, vista: VISTA, puntos: [] }, HEX, HEX_C.caras).flatMap(c => c.map((x, m) => `${x}-${c[(m + 1) % c.length]}`)));
    const d = solidoFig(HEX, 'La caja de base hexagonal vista por dentro: la tapa y el fondo en naranja, los 12 vértices en turquesa y las 18 aristas en violeta, también las de atrás.', { mas: {
      regiones: [{ puntos: tapa.map(id), color: 'o', opacidad: 0.3, sinBorde: true, desde: 1, hasta: 1 }, { puntos: fondo.map(id), color: 'o', opacidad: 0.3, sinBorde: true, desde: 1, hasta: 1 }],
      // Las aristas de atrás van en violeta con línea discontinua, como en el paso 1 (lector en frío, 10 dic).
      segmentos: HEX_C.aristas.map(([a, b]) => ({ de: id(a), a: id(b), color: 'f', grosor: 'variable', desde: 3, discontinua: !vistas.has(`${a}-${b}`) && !vistas.has(`${b}-${a}`) || undefined })),
    } });
    d.puntos.forEach(q => { q.sinPunto = false; q.desde = 2; });
    return d;
  })();

  // Ejemplos de la idea 1. Cuentas rehechas en poliedros.test.js: cada sólido se arma con sus puntos y se cuentan las
  // caras, las aristas y los vértices de su casco convexo; las inversas se resuelven probando n de 3 a 40.
  const EJ1 = [];
  EJ1.push({ nivel: 1, titulo: 'Una caja de zapatos',
    figura: fig(cajaFig('Una caja de zapatos cerrada, vista desde una esquina: se ven la tapa y dos caras laterales.', { mas: {} })),
    enunciado: 'Una caja de zapatos cerrada tiene tapa, fondo y cuatro caras laterales. ¿Cuántas aristas tiene?',
    datos: [D_ELEM],
    solucion: [{ texto: 'Se cuenta por partes, también lo de atrás: 4 aristas bordean la tapa, 4 el fondo y 4 bajan por los lados.', ecuacion: junto(['4 + 4 + 4 = ', dF('12')]) }],
    respuesta: [dF('12 aristas')] });
  EJ1.push({ nivel: 1, titulo: 'Una carpa con piso',
    figura: fig(solidoFig([[-1.8, -0.9, -1], [1.8, -0.9, -1], [1.8, -0.9, 1], [-1.8, -0.9, 1], [-1.8, 0.9, 0], [1.8, 0.9, 0]], 'Una carpa de dos aguas con piso, cerrada: se ven un frente triangular y un lado del techo.', { opaco: true, tresD: { giro: -58, alza: 16 } })),
    enunciado: 'Una carpa de dos aguas cerrada, con piso, tiene dos frentes triangulares. ¿Cuántas caras tiene?',
    datos: [D_ELEM],
    solucion: [{ texto: 'Los dos frentes son triángulos. Las otras caras son rectángulos: los dos lados del techo y el piso.', ecuacion: junto(['2 + 3 = ', dO('5')]) }],
    respuesta: [dO('5 caras')] });
  EJ1.push({ nivel: 1, titulo: 'Un pisapapeles en punta',
    figura: fig(solidoFig(SOLIDOS.piramide(4), 'Un pisapapeles con forma de pirámide de base cuadrada; la arista de atrás va con línea discontinua.')),
    enunciado: 'Un pisapapeles de vidrio tiene forma de pirámide de base cuadrada. ¿Cuántos vértices tiene?',
    datos: [D_ELEM, D_PIR_DEF],
    solucion: [{ texto: 'La base cuadrada tiene 4 esquinas; arriba está la punta, donde se juntan las caras laterales.', ecuacion: junto(['4 + 1 = ', dI('5')]) }],
    respuesta: [dI('5 vértices')] });
  EJ1.push({ nivel: 1, titulo: 'Una vela de cinco lados',
    figura: fig(solidoFig(SOLIDOS.prisma(5), 'Una vela con forma de prisma de base pentagonal; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Una vela tiene forma de prisma de base pentagonal. ¿Cuántas caras tiene?',
    datos: [D_ELEM, D_PRISMA_DEF],
    solucion: [{ texto: 'Las dos bases son pentágonos. Por cada lado del pentágono hay una cara lateral.', ecuacion: junto(['2 + 5 = ', dO('7')]) }],
    respuesta: [dO('7 caras')] });
  EJ1.push({ nivel: 1, titulo: 'La lata y la caja',
    enunciado: 'En la despensa hay una lata de leche y una caja de avena cerrada. ¿Cuál de las dos tiene forma de poliedro?',
    datos: ['Poliedro: sólido cerrado cuyas caras son todas planas.'],
    solucion: [{ texto: 'La caja tiene 6 caras planas: es un poliedro. La lata tiene dos tapas planas, pero su costado es curvo: no lo es.' }],
    respuesta: 'La caja de avena.' });
  EJ1.push({ nivel: 2, titulo: 'Un quiosco de ocho lados',
    enunciado: 'El cuerpo de un quiosco tiene forma de prisma con base de 8 lados. ¿Cuántas aristas y cuántos vértices tiene ese prisma?',
    datos: [D_PRISMA, D_CVA],
    solucion: [{ texto: 'La base tiene n = 8 lados. Aristas: 8 arriba, 8 abajo y 8 laterales.', ecuacion: junto([dF('A'), ' = 3 · 8 = ', dF('24')]) },
      { texto: 'Vértices: las 8 esquinas de cada base.', ecuacion: junto([dI('V'), ' = 2 · 8 = ', dI('16')]) }],
    respuesta: [dF('24 aristas'), ' y ', dI('16 vértices')] });
  EJ1.push({ nivel: 2, titulo: 'De las aristas a las caras',
    enunciado: 'Una pirámide tiene 10 aristas. ¿Cuántas caras tiene?',
    datos: [D_PIR, D_CVA],
    solucion: [{ texto: 'Primero la base. Una pirámide tiene 2 aristas por cada lado de la base: una en la base y una lateral.', ecuacion: junto(['2n = 10', FL, 'n = 5']) },
      { texto: 'Con base de 5 lados hay 5 caras laterales y la base.', ecuacion: junto([dO('C'), ' = 5 + 1 = ', dO('6')]) }],
    respuesta: [dO('6 caras')] });
  EJ1.push({ nivel: 2, titulo: 'De las caras a los vértices',
    enunciado: 'Un prisma tiene 9 caras. ¿Cuántos vértices tiene?',
    datos: [D_PRISMA, D_CVA],
    solucion: [{ texto: 'Dos de las caras son las bases; las demás son laterales, una por cada lado de la base.', ecuacion: junto(['n + 2 = 9', FL, 'n = 7']) },
      { texto: 'Cada base tiene 7 esquinas.', ecuacion: junto([dI('V'), ' = 2 · 7 = ', dI('14')]) }],
    respuesta: [dI('14 vértices')] });
  const VIS_CAJA = aLaVista(CAJA);
  EJ1.push({ nivel: 2, titulo: 'Las aristas escondidas',
    figura: fig(cajaFig('Una caja de cartón cerrada vista desde una esquina: se ven la tapa y dos caras laterales.')),
    enunciado: `En el dibujo de esta caja cerrada se ven ${VIS_CAJA.A} aristas. ¿Cuántas aristas de la caja no se ven?`,
    datos: [D_ELEM, 'La caja tiene tapa, fondo y cuatro caras laterales.'],
    solucion: [{ texto: 'La caja entera tiene 4 aristas en la tapa, 4 en el fondo y 4 laterales.', ecuacion: junto('4 + 4 + 4 = 12') },
      { texto: 'Se quitan las que se ven: las que faltan están detrás y debajo.', ecuacion: junto([`12 − ${VIS_CAJA.A} = `, dF(`${12 - VIS_CAJA.A}`)]) }],
    respuesta: [dF(`${12 - VIS_CAJA.A} aristas`)] });
  EJ1.push({ nivel: 2, titulo: 'La misma base, dos sólidos',
    enunciado: 'Un prisma y una pirámide tienen bases de 7 lados. ¿Cuántas aristas más tiene el prisma?',
    datos: [D_PRISMA, D_PIR, D_CVA],
    solucion: [{ texto: 'El prisma, con n = 7:', ecuacion: junto('3 · 7 = 21') }, { texto: 'La pirámide, con la misma base:', ecuacion: junto('2 · 7 = 14') },
      { texto: 'El prisma tiene una base más que la pirámide: le lleva las 7 aristas de esa base.', ecuacion: junto(['21 − 14 = ', dF('7')]) }],
    respuesta: [dF('7 aristas más')] });
  EJ1.push({ nivel: 3, titulo: 'La suma de todo',
    enunciado: 'En un prisma, el número de caras, el de vértices y el de aristas suman 50. ¿Cuántas caras tiene?',
    datos: [D_PRISMA, D_CVA],
    alternativas: ['8', '10', '16', '24', '12'],
    solucion: [{ texto: 'Se suman las tres cuentas con la base de n lados:', ecuacion: junto(['(n + 2) + 2n + 3n = 50', FL, '6n + 2 = 50', FL, 'n = 8']) },
      { texto: 'Con n = 8:', ecuacion: junto([dO('C'), ' = 8 + 2 = ', dO('10')]) },
      { texto: '8 son los lados de la base; 16, los vértices; 24, las aristas. 12 sale de sumar el 2 al despejar, en vez de restarlo: con n = 10, las caras serían 10 + 2.' }],
    respuesta: [dO('10 caras')] });
  EJ1.push({ nivel: 3, titulo: 'Un prisma y una pirámide',
    enunciado: 'Un prisma y una pirámide tienen la misma base. Entre los dos suman 30 aristas. ¿Cuántos vértices tiene la pirámide?',
    datos: [D_PRISMA, D_PIR, D_CVA],
    solucion: [{ texto: 'Con base de n lados, el prisma tiene 3n aristas y la pirámide, 2n.', ecuacion: junto(['3n + 2n = 30', FL, 'n = 6']) },
      { texto: 'La pirámide tiene las 6 esquinas de la base y la punta.', ecuacion: junto([dI('V'), ' = 6 + 1 = ', dI('7')]) }],
    respuesta: [dI('7 vértices')] });
  EJ1.push({ nivel: 3, titulo: 'Una casita de madera',
    figura: fig(solidoFig(SOLIDOS.torre(4), 'Una casita de madera: un bloque de base cuadrada con un techo en forma de pirámide, pegado sobre toda la cara de arriba.', { opaco: true })),
    enunciado: 'A un cubo de madera se le pega encima una pirámide cuya base coincide con la cara de arriba. ¿Cuántas aristas tiene la casita?',
    datos: [D_PRISMA, D_PIR, D_CVA],
    alternativas: ['20', '12', '9', '16', '24'],
    solucion: [{ texto: 'El cubo es un prisma de base cuadrada: 3 · 4 = 12 aristas. La pirámide tiene 2 · 4 = 8, pero las 4 de su base ya son las de arriba del cubo.', ecuacion: junto(['12 + 8 − 4 = ', dF('16')]) },
      { texto: '20 cuenta dos veces esas 4 aristas; 12 son las del cubo solo; 9 son las caras de la casita; 24 suma además los 4 lados del cuadrado pegado.' }],
    respuesta: [dF('16 aristas')] });
  EJ1.push({ nivel: 3, titulo: 'Dos pirámides pegadas',
    figura: fig(solidoFig(SOLIDOS.bipiramide(5), 'Un adorno: dos pirámides iguales de base pentagonal pegadas por la base, una hacia arriba y otra hacia abajo.')),
    enunciado: 'Un adorno se arma pegando por la base dos pirámides iguales de base pentagonal. ¿Cuántas caras tiene el adorno?',
    datos: [D_PIR, D_CVA],
    solucion: [{ texto: 'Cada pirámide tiene 5 + 1 = 6 caras. Al pegarlas, las dos bases quedan adentro: ya no son caras del adorno.', ecuacion: junto(['6 + 6 − 2 = ', dO('10')]) },
      { texto: 'Se comprueba mirando solo lo de afuera: 5 triángulos arriba y 5 abajo.' }],
    respuesta: [dO('10 caras')] });
  EJ1.push({ nivel: 3, titulo: 'El sólido que no existe',
    enunciado: 'Cuatro de estos sólidos existen. ¿Cuál no puede existir?',
    datos: [D_PRISMA, D_PIR, D_CVA],
    alternativas: ['Un prisma de 10 vértices', 'Un prisma de 15 aristas', 'Una pirámide de 15 vértices', 'Una pirámide de 14 aristas', 'Un prisma de 15 vértices'],
    solucion: [{ texto: 'En un prisma, V = 2n: siempre es par. Con 15 vértices, n sería 7,5 y una base no tiene medio lado.', ecuacion: junto(['2n = 15', FL, 'n = 7,5']) },
      { texto: 'Los demás existen: el prisma de 10 vértices y el de 15 aristas tienen n = 5; la pirámide de 15 vértices, n = 14; la de 14 aristas, n = 7.' }],
    respuesta: 'Un prisma de 15 vértices.' });

  // «Ahora tú» y «Así se resuelve» de la idea 1. Los objetos son macizos o cerrados: todas sus caras cuentan.
  const OBJ_PRISMA = ['Un bloque de madera', 'Una vela', 'Un jabón artesanal', 'Una caja de regalo cerrada', 'Un bloque de vidrio'];
  const OBJ_PIR = ['Un pisapapeles de vidrio', 'Un adorno de madera', 'Una vela', 'Un bloque de yeso'];
  const cuentaTxt = (tipo, n, e) => (tipo === 'prisma'
    ? { C: `2 + ${n}`, V: `${n} + ${n}`, A: `${n} + ${n} + ${n}` }
    : { C: `${n} + 1`, V: `${n} + 1`, A: `${n} + ${n}` })[e];
  const partesTxt = (tipo, e) => (tipo === 'prisma'
    ? { C: 'Las 2 bases y una cara lateral por cada lado de la base:', V: 'Las esquinas de una base y las de la otra:', A: 'Las aristas de una base, las de la otra y las laterales:' }
    : { C: 'Una cara lateral por cada lado de la base, y la base:', V: 'Las esquinas de la base y la punta:', A: 'Las aristas de la base y las laterales, que suben a la punta:' })[e];
  // Los errores de una cuenta directa: cada uno con el valor que produce.
  function malosDirecto(tipo, n, e) {
    const c = CUENTA[tipo](n), otro = { C: 'V', V: 'A', A: 'C' }[e];
    const l = [];
    if (tipo === 'prisma') {
      if (e === 'A') l.push({ id: 'bases', valor: 2 * n, error: 'GE-POLI1', siFuera: `Contaste bien las aristas de las dos bases: ${n} + ${n} = ${2 * n}. Faltan las ${n} laterales, que unen una base con la otra.` },
        { id: 'doble', valor: 6 * n, error: 'GE-POLI3', siFuera: `Sumaste bien los lados de todas las caras, ${6 * n}. Pero cada arista es lado de dos caras: quedó contada dos veces.` });
      if (e === 'V') l.push({ id: 'una', valor: n, error: 'GE-POLI1', siFuera: `Contaste bien las ${n} esquinas de una base. La otra base tiene otras ${n}.` });
      if (e === 'C') l.push({ id: 'lat', valor: n, error: 'GE-POLI1', siFuera: `Contaste bien las ${n} caras laterales. Las 2 bases también son caras.` },
        { id: 'una', valor: n + 1, error: 'GE13', siFuera: `Contaste bien las laterales y una base: ${n + 1}. La base de abajo no se ve, pero también es una cara.` });
    } else {
      if (e === 'A') l.push({ id: 'base', valor: n, error: 'GE-POLI1', siFuera: `Contaste bien las ${n} aristas de la base. Faltan las ${n} laterales, que suben a la punta.` },
        { id: 'doble', valor: 4 * n, error: 'GE-POLI3', siFuera: `Sumaste bien los lados de todas las caras, ${4 * n}. Pero cada arista es lado de dos caras: quedó contada dos veces.` });
      if (e === 'V') l.push({ id: 'base', valor: n, error: 'GE-POLI1', siFuera: `Contaste bien las ${n} esquinas de la base. Falta la punta, que también es un vértice.` },
        { id: 'prisma', valor: 2 * n, error: 'GE-POLI1', siFuera: `${2 * n} serían los de un prisma, con dos bases. La pirámide tiene una sola base y una punta.` });
      if (e === 'C') l.push({ id: 'lat', valor: n, error: 'GE13', siFuera: `Contaste bien las ${n} caras laterales. La base, aunque quede abajo, también es una cara.` },
        { id: 'prisma', valor: n + 2, error: 'GE-POLI1', siFuera: `${n + 2} serían las de un prisma, con dos bases. La pirámide tiene una sola.` });
    }
    l.push({ id: 'otro', valor: c[otro], error: 'GE-POLI1', siFuera: `${c[otro]} es el número de ${NOMBRE[otro]}. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` });
    l.push({ id: 'otro2', valor: c[{ C: 'A', V: 'C', A: 'V' }[e]], error: 'GE-POLI1', siFuera: `Ese es el número de ${NOMBRE[{ C: 'A', V: 'C', A: 'V' }[e]]}. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` });
    return l;
  }
  const cuant = e => (e === 'V' ? '¿Cuántos vértices' : `¿Cuántas ${NOMBRE[e]}`);
  function casoDirecto1(r) {
    const tipo = r.de(['prisma', 'piramide']), n = r.ent(7, 15), e = r.de(['C', 'V', 'A']), c = CUENTA[tipo](n);
    const obj = r.de(tipo === 'prisma' ? OBJ_PRISMA : OBJ_PIR);
    return { pregunta: `${obj} tiene forma de ${tipo === 'prisma' ? 'prisma' : 'pirámide'} ${baseDe(n)}. ${cuant(e)} tiene?`,
      datos: [tipo === 'prisma' ? D_PRISMA_DEF : D_PIR_DEF, D_ELEM],
      opciones: ops(c[e], malosDirecto(tipo, n, e)),
      solucion: { texto: partesTxt(tipo, e), ecuacion: junto([`${cuentaTxt(tipo, n, e)} = `, colorDe[e](`${c[e]}`)]) } };
  }
  function casoInverso1(r) {
    const tipo = r.de(['prisma', 'piramide']), n = r.ent(5, 14), c = CUENTA[tipo](n);
    const [dato, e] = r.de(tipo === 'prisma' ? [['A', 'V'], ['A', 'C'], ['V', 'C'], ['C', 'A'], ['V', 'A']] : [['A', 'C'], ['A', 'V'], ['C', 'A'], ['V', 'A']]);
    const despeje = tipo === 'prisma' ? { A: `3n = ${c.A}`, V: `2n = ${c.V}`, C: `n + 2 = ${c.C}` }[dato] : { A: `2n = ${c.A}`, V: `n + 1 = ${c.V}`, C: `n + 1 = ${c.C}` }[dato];
    const formula = tipo === 'prisma' ? { A: `3 · ${n}`, V: `2 · ${n}`, C: `${n} + 2` }[e] : { A: `2 · ${n}`, V: `${n} + 1`, C: `${n} + 1` }[e];
    const crudo = tipo === 'prisma' ? { A: 3 * c[dato], V: 2 * c[dato], C: c[dato] + 2 }[e] : { A: 2 * c[dato], V: c[dato] + 1, C: c[dato] + 1 }[e];
    const otra = CUENTA[tipo === 'prisma' ? 'piramide' : 'prisma'](n)[e];
    return { pregunta: `${tipo === 'prisma' ? 'Un prisma' : 'Una pirámide'} tiene ${c[dato]} ${NOMBRE[dato]}. ${cuant(e)} tiene?`,
      datos: [tipo === 'prisma' ? D_PRISMA : D_PIR, D_CVA],
      opciones: ops(c[e], [
        { id: 'n', valor: n, error: 'GE-POLI1', siFuera: `Hallaste bien la base: n = ${n}. Pero eso son sus lados; falta pasar a ${ART[e]} ${NOMBRE[e]}: ${formula} = ${c[e]}.` },
        { id: 'crudo', valor: crudo, error: 'GE-POLI1', siFuera: `Usaste la fórmula correcta, pero con ${c[dato]} en el lugar de n. ${c[dato]} son ${ART[dato]} ${NOMBRE[dato]}; primero se halla n = ${n}.` },
        { id: 'otra', valor: otra, error: 'GE-POLI1', siFuera: `Hallaste bien n = ${n}, pero ${otra} es la cuenta de ${tipo === 'prisma' ? 'una pirámide' : 'un prisma'} con esa base.` },
        { id: 'dato', valor: c[dato] + (tipo === 'prisma' ? 2 : 1), error: 'GE-POLI1', siFuera: `Le sumaste a ${c[dato]} sin hallar la base. Primero se despeja n = ${n} y después se usa la fórmula de lo que piden.` },
      ]),
      solucion: { texto: `Primero la base y después lo que piden:`, ecuacion: junto([despeje, FL, `n = ${n}`, FL, `${formula} = `, colorDe[e](`${c[e]}`)]) } };
  }
  function casoPegados1(r) {
    const bi = r() < 0.5, n = bi ? r.ent(3, 10) : r.ent(3, 9), e = r.de(['C', 'V', 'A']);
    const c = CUENTA[bi ? 'bipiramide' : 'torre'](n), pi = CUENTA.piramide(n), pr = CUENTA.prisma(n);
    const suma = bi ? 2 * pi[e] : pr[e] + pi[e];
    const quita = { C: 2, V: n, A: n }[e];
    const que = { C: 'las dos caras pegadas quedan adentro y ya no son caras', V: `los ${n} vértices de la base pegada son los mismos en los dos`, A: `las ${n} aristas de la base pegada son las mismas en los dos` }[e];
    return { pregunta: bi ? `Se pegan por la base dos pirámides iguales ${baseDe(n)}. ${cuant(e)} tiene el sólido que resulta?`
      : `Sobre un prisma ${baseDe(n)} se pega una pirámide con la misma base, que tapa toda la cara de arriba. ${cuant(e)} tiene el sólido que resulta?`,
      datos: bi ? [D_PIR, D_CVA] : [D_PRISMA, D_PIR, D_CVA],
      dibujo: fig(solidoFig(SOLIDOS[bi ? 'bipiramide' : 'torre'](n), bi ? `Dos pirámides iguales ${baseDe(n)} pegadas por la base.` : `Un prisma ${baseDe(n)} con una pirámide pegada encima.`, { opaco: true, tresD: { giro: -18, alza: 14 } })),
      opciones: ops(c[e], [
        { id: 'suma', valor: suma, error: 'GE-POLI5', siFuera: `Sumaste bien las cuentas de los dos sólidos sueltos: ${suma}. Pero al pegarlos, ${que}.` },
        ...(e === 'C' ? [{ id: 'media', valor: suma - 1, error: 'GE-POLI5', siFuera: 'Quitaste una sola cara. Son dos las que quedan adentro: una de cada sólido.' }] : []),
        { id: 'uno', valor: bi ? pi[e] : pr[e], error: 'GE-POLI1', siFuera: `${bi ? pi[e] : pr[e]} es la cuenta de uno solo de los dos sólidos. Falta lo que agrega el otro.` },
        ...(e === 'V' ? [{ id: 'sinpunta', valor: bi ? n : 2 * n, error: 'GE-POLI1', siFuera: `Contaste bien los vértices de ${bi ? 'la base del medio' : 'las dos bases del prisma'}: ${bi ? n : 2 * n}. ${bi ? 'Faltan las dos puntas' : 'Falta la punta'}.` }] : []),
        ...(e === 'A' ? [{ id: 'parte', valor: 2 * n, error: 'GE-POLI1', siFuera: bi ? `Contaste bien las ${2 * n} aristas que van a las dos puntas. Faltan las ${n} de la base del medio.` : `${2 * n} son las aristas de la pirámide sola. Faltan las del prisma.` }] : []),
        { id: 'otro', valor: c[{ C: 'A', V: 'A', A: 'C' }[e]], error: 'GE-POLI1', siFuera: `Ese es el número de ${NOMBRE[{ C: 'A', V: 'A', A: 'C' }[e]]} del sólido. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` },
      ]),
      solucion: { texto: `Se suman los dos sólidos y se quita lo que se repite: ${que}.`, ecuacion: junto([`${bi ? pi[e] : pr[e]} + ${pi[e]} − ${quita} = `, colorDe[e](`${c[e]}`)]) } };
  }
  function casoSuma1(r) {
    const tipo = r.de(['prisma', 'piramide']), n = r.ent(5, 12), c = CUENTA[tipo](n), S = c.C + c.V + c.A, e = r.de(['A', 'C', 'V']);
    const ec = tipo === 'prisma' ? `(n + 2) + 2n + 3n = ${S}` : `(n + 1) + (n + 1) + 2n = ${S}`;
    const formula = tipo === 'prisma' ? { A: `3 · ${n}`, V: `2 · ${n}`, C: `${n} + 2` }[e] : { A: `2 · ${n}`, V: `${n} + 1`, C: `${n} + 1` }[e];
    const o1 = { C: 'A', V: 'C', A: 'V' }[e], o2 = { C: 'V', V: 'A', A: 'C' }[e];
    return { pregunta: `En ${tipo === 'prisma' ? 'un prisma' : 'una pirámide'}, el número de caras, el de vértices y el de aristas suman ${S}. ${cuant(e)} tiene?`,
      datos: [tipo === 'prisma' ? D_PRISMA : D_PIR, D_CVA],
      opciones: ops(c[e], [
        { id: 'n', valor: n, error: 'GE-POLI1', siFuera: `Hallaste bien la base: n = ${n}. Falta pasar a lo que piden: ${formula} = ${c[e]}.` },
        { id: 'o1', valor: c[o1], error: 'GE-POLI1', siFuera: `Hallaste bien n = ${n}, pero ${c[o1]} es el número de ${NOMBRE[o1]}. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` },
        { id: 'o2', valor: c[o2], error: 'GE-POLI1', siFuera: `Hallaste bien n = ${n}, pero ${c[o2]} es el número de ${NOMBRE[o2]}. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` },
        { id: 'sin2', valor: S - 2, error: 'GE-POLI1', siFuera: `Le quitaste el 2 a la suma y te quedaste ahí. Falta repartir: ${tipo === 'prisma' ? '6n' : '4n'} = ${S - 2}, n = ${n}.` },
      ]),
      solucion: { texto: 'Se suman las tres cuentas, se despeja n y se halla lo pedido:', ecuacion: junto([ec, FL, `n = ${n}`, FL, `${formula} = `, colorDe[e](`${c[e]}`)]) } };
  }
  function resuelveElem(s) {
    const r = azar(s + 900);
    if (s % 2 === 0) {
      const tipo = s % 4 === 0 ? 'prisma' : 'piramide', n = r.ent(7, 13), e = r.de(['A', 'C', 'V']), c = CUENTA[tipo](n);
      const obj = tipo === 'prisma' ? r.de(['Una columna de piedra', 'Un banco de cemento']) : r.de(['El remate de un monumento', 'Un adorno de piedra']);
      return {
        enunciado: `${obj} tiene forma de ${tipo === 'prisma' ? 'prisma' : 'pirámide'} ${baseDe(n)}. ${cuant(e)} tiene?`,
        datos: [tipo === 'prisma' ? D_PRISMA_DEF : D_PIR_DEF, D_ELEM],
        dibujo: null,
        pasos: [
          { tipo: 'pide', texto: `Piden ${ART[e]} ${NOMBRE[e]} del sólido entero, también ${ART[e]} que no se verían en un dibujo.` },
          { tipo: 'datos', texto: `Es ${tipo === 'prisma' ? 'un prisma' : 'una pirámide'} y su base tiene ${n} lados.` },
          { tipo: 'regla', texto: 'Se cuenta por partes, y cada parte una sola vez.' },
          { tipo: 'cuentas', texto: partesTxt(tipo, e), ecuacion: junto([`${cuentaTxt(tipo, n, e)} = `, colorDe[e](`${c[e]}`)]) },
          { tipo: 'sentido', texto: tipo === 'prisma' ? `Con la fórmula sale lo mismo: C = n + 2 = ${c.C}, V = 2n = ${c.V} y A = 3n = ${c.A}.` : `Con la fórmula sale lo mismo: C = n + 1 = ${c.C}, V = n + 1 = ${c.V} y A = 2n = ${c.A}.` },
        ],
        respuesta: [colorDe[e](`${c[e]} ${NOMBRE[e]}`)],
      };
    }
    const tipo = s % 4 === 1 ? 'piramide' : 'prisma', n = r.ent(6, 12), c = CUENTA[tipo](n);
    const [dato, e] = tipo === 'prisma' ? r.de([['C', 'V'], ['V', 'A'], ['A', 'C']]) : r.de([['V', 'A'], ['A', 'C'], ['C', 'A']]);
    const despeje = tipo === 'prisma' ? { A: `3n = ${c.A}`, V: `2n = ${c.V}`, C: `n + 2 = ${c.C}` }[dato] : { A: `2n = ${c.A}`, V: `n + 1 = ${c.V}`, C: `n + 1 = ${c.C}` }[dato];
    const formula = tipo === 'prisma' ? { A: `3 · ${n}`, V: `2 · ${n}`, C: `${n} + 2` }[e] : { A: `2 · ${n}`, V: `${n} + 1`, C: `${n} + 1` }[e];
    return {
      enunciado: `De ${tipo === 'prisma' ? 'un prisma' : 'una pirámide'} se sabe que tiene ${c[dato]} ${NOMBRE[dato]}. ${cuant(e)} tiene?`,
      datos: [tipo === 'prisma' ? D_PRISMA : D_PIR, D_CVA],
      dibujo: null,
      pasos: [
        { tipo: 'pide', texto: `Piden ${ART[e]} ${NOMBRE[e]}.` },
        { tipo: 'datos', texto: `Es ${tipo === 'prisma' ? 'un prisma' : 'una pirámide'} con ${c[dato]} ${NOMBRE[dato]}. No dicen cuántos lados tiene la base.` },
        { tipo: 'regla', texto: 'Las tres cuentas dependen de los lados de la base, n. Primero se halla n y después lo que piden.' },
        { tipo: 'cuentas', texto: 'La base y, con ella, lo pedido:', ecuacion: junto([despeje, FL, `n = ${n}`, FL, `${formula} = `, colorDe[e](`${c[e]}`)]) },
        { tipo: 'sentido', texto: `Una base de ${n} lados existe: el sólido es ${tipo === 'prisma' ? 'un prisma' : 'una pirámide'} ${baseDe(n)}.` },
      ],
      respuesta: [colorDe[e](`${c[e]} ${NOMBRE[e]}`)],
    };
  }

  // En el mundo (idea 1). GIA, Gem Encyclopedia, «Diamond»: «The most common shape for rough gem quality diamond is the
  // octahedron, which looks like two pyramids back to back» (comprobado con el buscador el 10 dic 2026).
  const MUNDO_ELEM = {
    hecho: 'El diamante en bruto parece dos pirámides pegadas',
    parrafos: [
      'Un diamante recién sacado de la mina no tiene el brillo ni la forma de los que se ven en una joyería. Según el Instituto Gemológico de América, lo más común es que el cristal en bruto parezca dos pirámides de base cuadrada unidas por la base.',
      'Esa forma no la talla nadie: sale sola, porque los átomos de carbono se ordenan siempre siguiendo el mismo patrón mientras el cristal crece. Recién después, el tallador le saca otras caras para que brille.',
    ],
    figura: fig(solidoFig(SOLIDOS.bipiramide(4), 'Un cristal con forma de dos pirámides de base cuadrada unidas por la base.', { opaco: true, tresD: { giro: -18, alza: 14 } })),
    pregunta: {
      texto: 'Un cristal así es como dos pirámides de base cuadrada pegadas por la base. ¿Cuántas aristas tiene?',
      opciones: [
        { id: 'c', texto: '12', correcta: true },
        { id: 'doble', texto: '16', error: 'GE-POLI5', siFuera: 'Sumaste bien las de dos pirámides sueltas: 8 + 8 = 16. Pero las 4 aristas de la base pegada son las mismas en las dos.' },
        { id: 'caras', texto: '8', error: 'GE-POLI1', siFuera: '8 son las caras del cristal, 4 arriba y 4 abajo. Las aristas son los bordes entre ellas.' },
        { id: 'lados', texto: '24', error: 'GE-POLI3', siFuera: 'Sumaste bien los lados de sus 8 caras triangulares, 24. Pero cada arista es lado de dos caras: quedó contada dos veces.' },
      ],
      porque: 'Se cuenta por partes: 4 aristas suben a una punta, 4 bajan a la otra y 4 forman el cuadrado del medio.',
    },
    fuente: 'Gemological Institute of America (GIA), Gem Encyclopedia, «Diamond».',
  };

  const elemIdea = {
    id: 'elementos',
    titulo: 'Caras, aristas y vértices',
    pregunta: '¿Cuántas caras, aristas y vértices tiene un sólido que no veo entero?',
    temas: ['Elementos y clasificación'],
    pieza: GF,
    aprendizaje: 'Un poliedro se cuenta entero: todas sus caras, aristas y vértices, también los de atrás, y cada uno una sola vez.',
    actividad: 'Girar una caja y otros sólidos para contar sus caras, aristas y vértices.',
    lee: {
      tarjetas: [
        { titulo: 'Una caja de encomienda', texto: 'Una caja de cartón cerrada tiene partes planas: la tapa, el fondo y los costados. Cada parte plana es una cara. Desde una esquina, como en el dibujo, no se ven todas.',
          pieza: GF, dibujo: fig(cajaFig('Una caja de cartón cerrada, con su cinta de embalaje, vista desde una esquina.')) },
        { titulo: 'Aristas y vértices', texto: 'Dos caras vecinas se juntan en un borde recto: una arista. Las aristas terminan en las esquinas de la caja, que se llaman vértices. A un sólido cerrado que solo tiene caras planas se le llama poliedro.' },
        { titulo: 'Prisma y pirámide', texto: 'Un prisma tiene dos bases iguales, una frente a la otra, como la tapa y el fondo de la caja. Una pirámide tiene una sola base y termina en punta. Las caras que no son bases se llaman caras laterales, y las aristas que no están en una base, aristas laterales.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a girar la caja y a cambiarla por otros sólidos. Una línea discontinua es una arista que queda detrás. Mira cómo cambian las cuentas cuando la base gana un lado.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GF,
      consigna: 'Una caja de encomienda, ahora transparente. Gírala, cámbiala por otros sólidos y cuenta lo que tiene cada uno.',
      mision: { texto: 'Arma el sólido que tiene 6 caras y 6 vértices.', logrado: v => { const c = CUENTA[v.tipo](v.n); return c.C === 6 && c.V === 6; },
        bien: 'Listo: una pirámide de base pentagonal. La base y la punta también cuentan.' },
      voz: 'Gira el sólido y cuenta también lo de atrás.',
      leyenda: [
        { s: dO('C'), t: 'el número de caras' },
        { s: dI('V'), t: 'el número de vértices, los puntos' },
        { s: dF('A'), t: 'el número de aristas' },
        { s: '- - -', t: 'una arista que queda detrás' },
      ],
      controles: [
        { id: 'tipo', etiqueta: 'sólido', opciones: [{ valor: 'prisma', texto: 'prisma' }, { valor: 'piramide', texto: 'pirámide' }] },
        { id: 'n', etiqueta: 'lados de la base', min: 3, max: 5, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        camara,
      ],
      dibujo: v => ({ datos: elemFig(v), estado: {} }),
      arrastres: [giraArrastre(elemP, elemFig)],
      lectura: v => { const c = CUENTA[v.tipo](v.n); return [junto(dO(`C = ${c.C}`)), SEP, junto(dI(`V = ${c.V}`)), SEP, junto(dF(`A = ${c.A}`))]; },
      minimo: 4,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Las dos bases son hexágonos iguales: la tapa y el fondo.', 'La caja es de cartón: no se ve a través de ella.'],
      voz: 'En el juego llegaste a bases de 5 lados. Esta tiene 6.',
      opciones: [
        { id: 'c', texto: '18', correcta: true },
        { id: 'vistas', texto: `${VIS_HEX.A}`, error: 'GE13', siFuera: `Contaste bien las ${VIS_HEX.A} que se ven en el dibujo. Detrás y debajo quedan ${18 - VIS_HEX.A} más, que también son aristas.` },
        { id: 'bases', texto: '12', error: 'GE-POLI1', siFuera: 'Contaste bien las de la tapa y las del fondo: 6 + 6 = 12. Faltan las 6 laterales, que unen la tapa con el fondo.' },
        { id: 'doble', texto: '36', error: 'GE-POLI3', siFuera: 'Sumaste bien los lados de todas las caras: 12 de las bases y 24 de las laterales. Pero cada arista es lado de dos caras: quedó contada dos veces.' },
      ],
      dibujo: fig(solidoFig(HEX, 'Una caja de bombones cerrada, con forma de prisma de base hexagonal, vista desde una esquina: se ven la tapa y tres caras laterales.', { opaco: true })),
      revelar: fig(solidoFig(HEX, 'La misma caja vista por dentro: 6 aristas en la tapa, 6 en el fondo y 6 laterales; las de atrás van con línea discontinua.', { vertices: true })),
      coincide: 'Coincide: 6 aristas en la tapa, 6 en el fondo y 6 laterales. Son 18.',
      noCoincide: 'Revisemos: 6 aristas bordean la tapa, 6 el fondo y 6 las unen. Son 18, aunque no todas se vean.',
    },
    mira: {
      haz: ['Abre la caja y cuenta sus caras', 'Ciérrala y marca los vértices', 'Separa las aristas en pisos', 'Busca las que no se veían', 'Llévalo a cualquier prisma'],
      busca: { 3: { pregunta: '¿En cuántos grupos de 6 se reparten las aristas?', opciones: [{ id: 'dos', texto: 'En 2', no: 'Arriba hay 6 y abajo otras 6. Falta lo que une la tapa con el fondo.' }, { id: 'tres', texto: 'En 3', si: true }, { id: 'ocho', texto: 'En 8, uno por cara', no: 'Así cada arista saldría dos veces: siempre la comparten dos caras.' }] } },
      pieza: GF,
      datos: miraHex,
      voz: 'Por partes: la tapa, el fondo y los lados.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Ahora la caja se ve por dentro. Las líneas discontinuas son las aristas que el cartón tapaba.' },
        { estado: { corte: 1 }, texto: 'Las caras: la tapa, el fondo y una cara lateral por cada lado del hexágono.', ecuacion: junto([dO('C'), ' = 2 + 6 = 8']) },
        { estado: { corte: 2 }, texto: 'Los vértices: las 6 esquinas de la tapa y las 6 del fondo.', ecuacion: junto([dI('V'), ' = 6 + 6 = 12']) },
        { estado: { corte: 3 }, texto: 'Las aristas: 6 bordean la tapa, 6 el fondo y 6 bajan por los lados.', ecuacion: junto([dF('A'), ' = 6 + 6 + 6 = 18']) },
        { estado: { corte: 4 }, texto: `Con la caja cerrada se veían ${VIS_HEX.A} aristas. Las otras ${18 - VIS_HEX.A} quedan detrás y debajo, pero son aristas igual.`, ecuacion: junto(`${VIS_HEX.A} + ${18 - VIS_HEX.A} = 18`) },
        { estado: { corte: 5 }, texto: 'En cualquier prisma pasa lo mismo: si la base tiene n lados, hay n aristas arriba, n abajo y n laterales.', ecuacion: junto([dF('A'), ' = n + n + n = 3n']) },
      ],
    },
    regla: {
      texto: 'Un poliedro es un sólido cerrado por caras planas. Dos caras vecinas se juntan en una arista, y las aristas terminan en los vértices. Se cuentan todos, también los de atrás, y cada uno una sola vez. Si la base tiene n lados, las cuentas son estas:',
      ecuacion: [{ llave: junto([dO('C'), ' = n + 2;  ', dI('V'), ' = 2n;  ', dF('A'), ' = 3n']), nota: 'prisma' }, '   ',
        { llave: junto([dO('C'), ' = n + 1;  ', dI('V'), ' = n + 1;  ', dF('A'), ' = 2n']), nota: 'pirámide' }],
      condicion: 'el sólido está cerrado y todas sus caras son planas. Las bases también son caras, y la punta de una pirámide también es un vértice.',
      voz: 'Arriba, abajo y a los lados: así no se escapa nada.',
    },
    mundo: MUNDO_ELEM,
    resuelve: { pieza: GF, generar: resuelveElem },
    ahoraTu: {
      pieza: GF,
      voz: 'Cuenta por partes, y cada parte una sola vez.',
      generar(s) { return conCuatro([casoDirecto1, casoInverso1, casoPegados1, casoSuma1][s % 4], azar(s + 7), firmasDe(EJ1, [PRED1])); },
    },
  };

  // ======================= Idea 2: el teorema de Euler =======================
  // Cambia: la familia del sólido y los lados de su base · Permanece: C + V le lleva 2 a A · Progresa: de comparar las
  // cuentas a usar la igualdad y el doble conteo de las aristas · Se reserva: el cubo con una esquina cortada · Debe
  // verse: cortar quita un vértice y crea una cara, tres vértices y tres aristas; la igualdad se mantiene.
  const D_EULER = 'Teorema de Euler, en un poliedro convexo: C + V = A + 2.';
  const D_LADOS = 'Cada arista es lado de dos caras: los lados de todas las caras suman 2A.';
  const FAM = { prisma: 'prisma', piramide: 'pirámide', bipiramide: 'bipirámide' };
  const NOM_FAM = { prisma: 'Prisma', piramide: 'Pirámide', bipiramide: 'Bipirámide (dos pirámides pegadas por la base)' };
  const famP = v => SOLIDOS[v.tipo](v.n);
  const famFig = v => solidoFig(famP(v), `${NOM_FAM[v.tipo]} ${baseDe(v.n)}, con sus vértices marcados.`, { vertices: v.n <= 8, tresD: tdGiro(v.giro) });
  const CUBO = SOLIDOS.cubo();
  // La esquina que se corta: la que queda al frente y arriba. Las marcas van a 0,8 del vértice sobre sus tres aristas.
  const ESQ = [1.1, 1.1, 1.1], MARCAS = [[0.3, 1.1, 1.1], [1.1, 0.3, 1.1], [1.1, 1.1, 0.3]];
  const TRUNC = CUBO.filter(p => !(p[0] > 0 && p[1] > 0 && p[2] > 0)).concat(MARCAS), TRUNC_C = casco(TRUNC);
  const PRED2 = 'A un jabón con forma de cubo se le corta una esquina de un solo tajo plano, cerca del vértice. ¿Cómo queda el jabón?';
  const predFig2 = solidoFig(CUBO, 'Un jabón con forma de cubo. Cerca de una esquina hay tres marcas, una sobre cada arista que llega a ella: por ahí pasará el tajo.', {
    mas: { puntos: MARCAS.map((p, i) => pt('M' + i, p, { hueco: true })) } });
  const truncFig = (alt, capas) => {
    const id = i => 'P' + i, tri = TRUNC_C.caras.find(c => c.every(i => i >= 7));
    const d = solidoFig(TRUNC, alt, { mas: capas ? {
      regiones: [{ puntos: tri.map(id), color: 'o', opacidad: 0.3, sinBorde: true, desde: 1, hasta: 1 }, { puntos: tri.map(id), color: 'o', opacidad: 0.3, sinBorde: true, desde: 5 }],
      segmentos: tri.map((a, k) => ({ de: id(a), a: id(tri[(k + 1) % 3]), color: 'f', grosor: 'variable', desde: 3, hasta: 4 })),
    } : { regiones: [{ puntos: tri.map(id), color: 'o', opacidad: 0.3, sinBorde: true }] } });
    if (capas) d.puntos.forEach((q, i) => { if (i >= 7) { q.sinPunto = false; q.desde = 2; q.hasta = 4; } });
    return d;
  };

  // Poliedros convexos con caras de dos clases (o de una): [nombre para el alt, [[cuántas, lados], …]]. Sus aristas y
  // vértices salen de las caras con el doble conteo y Euler; poliedros.test.js los compara con una tabla aparte.
  const POLIG = { 3: ['triángulo', 'triángulos'], 4: ['cuadrilátero', 'cuadriláteros'], 5: ['pentágono', 'pentágonos'], 6: ['hexágono', 'hexágonos'], 8: ['octógono', 'octógonos'] };
  const MIXTOS = [
    [[8, 3], [6, 4]], [[4, 3], [4, 6]], [[6, 4], [8, 6]], [[8, 3], [6, 8]], [[20, 3], [12, 5]], [[8, 3], [18, 4]],
    [[2, 4], [8, 3]], [[2, 5], [10, 3]], [[2, 6], [12, 3]], [[2, 5], [5, 4]], [[2, 6], [6, 4]], [[2, 8], [8, 4]],
    [[1, 5], [5, 3]], [[1, 6], [6, 3]], [[1, 8], [8, 3]], [[1, 4], [4, 3]],
  ];
  const carasTxt = cs => cs.map(([k, p]) => `${k} ${POLIG[p][k === 1 ? 0 : 1]}`).join(' y ');
  const ladosTxt = cs => cs.map(([k, p]) => `${k} · ${p}`).join(' + ');
  const mixto = cs => { const C = cs.reduce((s, c) => s + c[0], 0), L = cs.reduce((s, c) => s + c[0] * c[1], 0), A = L / 2; return { C, L, A, V: A + 2 - C }; };
  const OBJ_CONVEXO = ['Una lámpara de papel', 'Un adorno de cartulina', 'Un dado de un juego de mesa', 'Una pieza de madera', 'Una piedra tallada'];

  // Ejemplos de la idea 2. Cuentas rehechas en poliedros.test.js: los sólidos con nombre se arman con sus puntos y se
  // cuentan con el casco convexo; los de caras mixtas, con la tabla de sólidos conocidos escrita en la prueba.
  const EJ2 = [];
  EJ2.push({ nivel: 1, titulo: 'Falta un número',
    enunciado: 'Un adorno con forma de poliedro convexo tiene 8 caras y 6 vértices. ¿Cuántas aristas tiene?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'Se reemplaza lo que se conoce y se despeja A:', ecuacion: junto(['8 + 6 = ', dF('A'), ' + 2', FL, dF('A'), ' = 14 − 2 = ', dF('12')]) }],
    respuesta: [dF('12 aristas')] });
  EJ2.push({ nivel: 1, titulo: 'Los vértices de un cristal',
    enunciado: 'Un cristal con forma de poliedro convexo tiene 12 caras y 30 aristas. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'Se reemplaza y se despeja V:', ecuacion: junto(['12 + ', dI('V'), ' = 30 + 2', FL, dI('V'), ' = 32 − 12 = ', dI('20')]) }],
    respuesta: [dI('20 vértices')] });
  EJ2.push({ nivel: 1, titulo: 'Un dado de muchas caras',
    enunciado: 'Un dado de un juego de mesa es un poliedro convexo con 12 vértices y 30 aristas. ¿Cuántas caras tiene?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'Se reemplaza y se despeja C:', ecuacion: junto([dO('C'), ' + 12 = 30 + 2', FL, dO('C'), ' = 32 − 12 = ', dO('20')]) }],
    respuesta: [dO('20 caras')] });
  EJ2.push({ nivel: 1, titulo: 'Comprobar una pirámide',
    figura: fig(solidoFig(SOLIDOS.piramide(6), 'Una pirámide de base hexagonal; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Una pirámide de base hexagonal tiene 7 caras, 7 vértices y 12 aristas. ¿Cumple el teorema de Euler?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'Se calcula cada lado de la igualdad por separado:', ecuacion: junto(['C + V = 7 + 7 = 14', SEP, 'A + 2 = 12 + 2 = 14']) },
      { texto: 'Los dos lados dan lo mismo.' }],
    respuesta: 'Sí: los dos lados dan 14.' });
  EJ2.push({ nivel: 1, titulo: 'Ocho triángulos',
    enunciado: 'Un poliedro tiene 8 caras y todas son triángulos. ¿Cuántas aristas tiene?',
    datos: [D_LADOS, D_CVA],
    solucion: [{ texto: 'Las 8 caras tienen 8 · 3 = 24 lados. Cada arista es lado de dos caras, así que salió contada dos veces.', ecuacion: junto(['2', dF('A'), ' = 24', FL, dF('A'), ' = ', dF('12')]) }],
    respuesta: [dF('12 aristas')] });
  EJ2.push({ nivel: 2, titulo: 'Triángulos y cuadrados',
    enunciado: 'Una lámpara de papel es un poliedro convexo con 8 caras triangulares y 6 cuadradas. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    solucion: [{ texto: 'Primero las aristas, con los lados de todas las caras:', ecuacion: junto(['8 · 3 + 6 · 4 = 48', FL, dF('A'), ' = 48 ÷ 2 = 24']) },
      { texto: 'Hay 8 + 6 = 14 caras. Ahora el teorema de Euler:', ecuacion: junto(['14 + ', dI('V'), ' = 24 + 2', FL, dI('V'), ' = ', dI('12')]) }],
    respuesta: [dI('12 vértices')] });
  EJ2.push({ nivel: 2, titulo: '¿Puede existir?',
    enunciado: 'Un compañero dice que armó un poliedro convexo con 10 caras, 7 vértices y 16 aristas. ¿Puede ser?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'Si existiera, cumpliría el teorema de Euler. Se calcula cada lado:', ecuacion: junto(['C + V = 10 + 7 = 17', SEP, 'A + 2 = 16 + 2 = 18']) },
      { texto: 'Los lados no coinciden: alguna de las tres cuentas está mal hecha.' }],
    respuesta: 'No: 17 no es igual a 18.' });
  EJ2.push({ nivel: 2, titulo: 'Doce pentágonos',
    enunciado: 'Un dado es un poliedro convexo con 12 caras, todas pentágonos. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    solucion: [{ texto: 'Las aristas, con los lados de las caras:', ecuacion: junto(['12 · 5 = 60', FL, dF('A'), ' = 60 ÷ 2 = 30']) },
      { texto: 'Y los vértices, con Euler:', ecuacion: junto(['12 + ', dI('V'), ' = 30 + 2', FL, dI('V'), ' = ', dI('20')]) }],
    respuesta: [dI('20 vértices')] });
  const TRI3 = SOLIDOS.prisma(3);
  EJ2.push({ nivel: 2, titulo: 'Una esquina menos',
    figura: fig(solidoFig(TRI3, 'Un prisma de base triangular. Cerca de una esquina de arriba hay tres marcas, una sobre cada arista que llega a ella.', {
      tresD: { giro: 12, alza: 24 }, mas: { puntos: [TRI3[4], TRI3[5], TRI3[0]].map((q, i) => pt('M' + i, U.mezcla(TRI3[3], q, 0.3), { hueco: true })) } })),
    enunciado: 'Un prisma de base triangular tiene 5 caras, 6 vértices y 9 aristas. Se le corta una esquina por las tres marcas. ¿Cuántas aristas quedan?',
    datos: [D_EULER, D_CVA],
    solucion: [{ texto: 'El corte deja una cara nueva, un triángulo. Sus 3 lados son aristas nuevas; las 9 de antes siguen, tres de ellas más cortas.', ecuacion: junto(['9 + 3 = ', dF('12')]) },
      { texto: 'Se comprueba con Euler: ahora hay 6 caras y 6 − 1 + 3 = 8 vértices.', ecuacion: junto('6 + 8 = 12 + 2') }],
    respuesta: [dF('12 aristas')] });
  EJ2.push({ nivel: 2, titulo: 'Tres aristas por vértice',
    enunciado: 'En un poliedro convexo de 20 vértices, a cada vértice llegan 3 aristas. ¿Cuántas caras tiene?',
    datos: [D_EULER, 'Cada arista une 2 vértices.', D_CVA],
    solucion: [{ texto: 'Contando por vértices salen 20 · 3 = 60 puntas de arista. Cada arista tiene dos puntas:', ecuacion: junto([dF('A'), ' = 60 ÷ 2 = 30']) },
      { texto: 'Con Euler:', ecuacion: junto([dO('C'), ' + 20 = 30 + 2', FL, dO('C'), ' = ', dO('12')]) }],
    respuesta: [dO('12 caras')] });
  EJ2.push({ nivel: 3, titulo: 'Cuadrados y hexágonos',
    enunciado: 'Un poliedro convexo tiene 6 caras cuadradas y 8 hexagonales. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    alternativas: ['36', '60', '24', '22', '50'],
    solucion: [{ texto: 'Las aristas, con los lados de todas las caras:', ecuacion: junto(['6 · 4 + 8 · 6 = 72', FL, dF('A'), ' = 72 ÷ 2 = 36']) },
      { texto: 'Hay 14 caras. Con Euler:', ecuacion: junto(['14 + ', dI('V'), ' = 36 + 2', FL, dI('V'), ' = ', dI('24')]) },
      { texto: '36 son las aristas. 60 sale de no dividir los 72 lados entre 2. 22 olvida el 2 de Euler y 50 suma caras y aristas.' }],
    respuesta: [dI('24 vértices')] });
  EJ2.push({ nivel: 3, titulo: 'Solo triángulos',
    enunciado: 'Todas las caras de un poliedro convexo son triángulos, y tiene 9 aristas. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    solucion: [{ texto: 'Cada cara tiene 3 lados y los lados de todas suman el doble de las aristas:', ecuacion: junto(['3', dO('C'), ' = 2 · 9', FL, dO('C'), ' = 6']) },
      { texto: 'Con Euler:', ecuacion: junto(['6 + ', dI('V'), ' = 9 + 2', FL, dI('V'), ' = ', dI('5')]) }],
    respuesta: [dI('5 vértices')] });
  EJ2.push({ nivel: 3, titulo: 'Los ángulos de todas las caras',
    figura: fig(solidoFig(SOLIDOS.prisma(5), 'Un prisma de base pentagonal; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Halla la suma de los ángulos interiores de todas las caras de un prisma de base pentagonal.',
    datos: ['Suma de los ángulos interiores de un polígono de n lados: 180° · (n − 2).', D_PRISMA_DEF],
    alternativas: ['1800°', '2520°', '900°', '2880°', '3780°'],
    solucion: [{ texto: 'Las 2 bases son pentágonos y las 5 caras laterales, cuadriláteros. Cada pentágono suma 180° · 3 = 540° y cada cuadrilátero, 360°.', ecuacion: junto(['2 · 540° + 5 · 360° = ', dH('2880°')]) },
      { texto: '1800° olvida las bases; 2520° toma las 7 caras como cuadriláteros y 3780°, como pentágonos; 900° suma una base y una sola cara lateral.' }],
    respuesta: [dH('2880°')] });
  // El cubo con puntas: las aristas del cubo en tinta y las que suben a las puntas, más finas y en gris; vértices del
  // cubo y puntas sin marcar (se cuentan con Euler, no en el dibujo).
  const puntasFig = (() => {
    const P = SOLIDOS.cubo().concat([[1.9, 0, 0], [-1.9, 0, 0], [0, 1.9, 0], [0, -1.9, 0], [0, 0, 1.9], [0, 0, -1.9]]);
    const d = solidoFig(P, 'Un cubo con una pirámide baja pegada sobre cada cara: cada cara del cubo queda cubierta por 4 triángulos que suben a una punta; la pirámide de arriba y la del frente van sombreadas.', { opaco: true, tresD: { giro: -20, alza: 24 } });
    // Las pirámides de arriba (punta P10) y del frente (punta P12), sombreadas para que se vea qué se pegó.
    d.regiones = casco(P).caras.filter(c => c.includes(10) || c.includes(12)).map(c => ({ puntos: c.map(i => 'P' + i), color: 'o', opacidad: c.includes(10) ? 0.3 : 0.16 }));
    return d;
  })();
  EJ2.push({ nivel: 3, titulo: 'Un cubo con puntas',
    figura: fig(puntasFig),
    enunciado: 'Sobre cada cara de un cubo se pega una pirámide baja de base cuadrada, que la cubre entera. El sólido queda convexo. ¿Cuántas aristas tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    solucion: [{ texto: 'Las caras del cubo quedan tapadas. Afuera se ven 4 triángulos por cada una de las 6 pirámides: 24 caras triangulares.', ecuacion: junto(['24 · 3 = 72', FL, dF('A'), ' = 72 ÷ 2 = ', dF('36')]) },
      { texto: 'Se comprueba con Euler: los vértices son los 8 del cubo y las 6 puntas.', ecuacion: junto('24 + 14 = 36 + 2') }],
    respuesta: [dF('36 aristas')] });
  EJ2.push({ nivel: 3, titulo: 'Cuántos cuadriláteros',
    enunciado: 'Un poliedro convexo tiene 9 vértices. Sus caras son 4 triángulos y varios cuadriláteros. ¿Cuántos cuadriláteros tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    alternativas: ['7', '9', '5', '16'],
    solucion: [{ texto: 'Si hay x cuadriláteros, las caras son 4 + x y sus lados suman 12 + 4x.', ecuacion: junto([dF('A'), ' = (12 + 4x) ÷ 2 = 6 + 2x']) },
      { texto: 'Con Euler:', ecuacion: junto(['(4 + x) + 9 = (6 + 2x) + 2', FL, 'x = 5']) },
      { texto: '7 sale de olvidar el 2 de Euler; 9 es el total de caras y 16, el de aristas.' }],
    respuesta: [dO('5 cuadriláteros')] });

  // «Ahora tú» de la idea 2. Tipos: el que falta con Euler, las aristas por los lados de las caras, los vértices con
  // los dos pasos (examen), el sólido después de un corte y el conteo que sí puede ser.
  const convexoDe = r => { const tipo = r.de(['prisma', 'piramide', 'bipiramide', 'torre']), n = r.ent(tipo === 'torre' ? 3 : 5, tipo === 'torre' ? 8 : 12); return CUENTA[tipo](n); };
  function casoFalta2(r) {
    const c = convexoDe(r), e = r.de(['A', 'V', 'C']), obj = r.de(OBJ_CONVEXO);
    const [d1, d2] = { A: ['C', 'V'], V: ['C', 'A'], C: ['V', 'A'] }[e];
    const malos = e === 'A' ? [
      { id: 'sin2', valor: c.C + c.V, error: 'GE-POLI2', siFuera: `Sumaste bien caras y vértices: ${c.C} + ${c.V} = ${c.C + c.V}. Pero esa suma le lleva 2 a las aristas: falta restar 2.` },
      { id: 'mas2', valor: c.C + c.V + 2, error: 'GE-POLI2', siFuera: `Sumaste bien caras y vértices, ${c.C + c.V}. Pero el 2 va del lado de las aristas: A + 2 = ${c.C + c.V}, así que se resta.` },
      { id: 'resta', valor: Math.abs(c.C - c.V) + 2, error: 'GE-POLI2', siFuera: 'En el teorema, las caras y los vértices se suman; no se restan.' },
      { id: 'menos1', valor: c.C + c.V - 1, error: 'GE-POLI2', siFuera: `Sumaste bien, ${c.C + c.V}, pero se restan 2, no 1.` },
    ] : [
      { id: 'sin2', valor: c.A - c[d1], error: 'GE-POLI2', siFuera: `Restaste bien ${c.A} − ${c[d1]} = ${c.A - c[d1]}. Pero falta el 2: del otro lado está A + 2 = ${c.A + 2}.` },
      { id: 'menos2', valor: c.A - c[d1] - 2, error: 'GE-POLI2', siFuera: `Restaste el 2 en vez de sumarlo. Del lado de las aristas va A + 2 = ${c.A + 2}; de ahí se quitan ${ART[d1]} ${c[d1]} ${NOMBRE[d1]}.` },
      { id: 'suma', valor: c.A + c[d1], error: 'GE-POLI2', siFuera: `Sumaste ${c.A} + ${c[d1]}. En el teorema, las aristas van de un lado y ${NOMBRE[d1]} y ${NOMBRE[e]} del otro: se despeja restando.` },
      { id: 'otro', valor: c.A + 2, error: 'GE-POLI2', siFuera: `${c.A + 2} es A + 2, un lado entero de la igualdad. Falta quitarle ${ART[d1]} ${c[d1]} ${NOMBRE[d1]}.` },
    ];
    return { pregunta: `${obj} tiene forma de poliedro convexo, con ${c[d1]} ${NOMBRE[d1]} y ${c[d2]} ${NOMBRE[d2]}. ${cuant(e)} tiene?`,
      datos: [D_EULER, D_CVA],
      opciones: ops(c[e], malos),
      solucion: { texto: 'Se reemplaza en el teorema de Euler y se despeja:', ecuacion: junto(e === 'A' ? [`${c.C} + ${c.V} = `, dF('A'), ' + 2', FL, dF('A'), ` = ${c.C + c.V} − 2 = `, dF(`${c.A}`)]
        : [e === 'V' ? `${c.C} + ` : '', colorDe[e](e), e === 'C' ? ` + ${c.V}` : '', ` = ${c.A} + 2`, FL, colorDe[e](e), ` = ${c.A + 2} − ${c[d1]} = `, colorDe[e](`${c[e]}`)]) } };
  }
  function casoLados2(r) {
    const cs = r.de(MIXTOS), m = mixto(cs);
    return { pregunta: `${r.de(OBJ_CONVEXO)} tiene forma de poliedro convexo. Sus caras son ${carasTxt(cs)}. ¿Cuántas aristas tiene?`,
      datos: [D_LADOS, D_CVA],
      opciones: ops(m.A, [
        { id: 'doble', valor: m.L, error: 'GE-POLI3', siFuera: `Sumaste bien los lados de todas las caras: ${m.L}. Pero cada arista es lado de dos caras: falta dividir entre 2.` },
        { id: 'caras', valor: m.C, error: 'GE-POLI1', siFuera: `${m.C} es el número de caras. Las aristas salen de sus lados: ${m.L} lados, y cada arista lleva dos.` },
        { id: 'cuarto', valor: m.L / 4, error: 'GE-POLI3', siFuera: `Dividiste dos veces entre 2. Los ${m.L} lados se dividen entre 2 una sola vez.` },
        { id: 'mas2', valor: m.A + 2, error: 'GE-POLI2', siFuera: `Hallaste bien la mitad de los lados, ${m.A}: esas ya son las aristas. El 2 es del teorema de Euler, que aquí no hace falta.` },
        { id: 'vert', valor: m.V, error: 'GE-POLI1', siFuera: `${m.V} es el número de vértices. Las aristas son la mitad de los ${m.L} lados de las caras.` },
      ].filter(d => Number.isInteger(d.valor))),
      solucion: { texto: 'Se suman los lados de todas las caras y se divide entre 2:', ecuacion: junto([`${ladosTxt(cs)} = ${m.L}`, FL, dF('A'), ` = ${m.L} ÷ 2 = `, dF(`${m.A}`)]) } };
  }
  function casoVert2(r) {
    const cs = r.de(MIXTOS), m = mixto(cs);
    return { pregunta: `Las caras de un poliedro convexo son ${carasTxt(cs)}. ¿Cuántos vértices tiene?`,
      datos: [D_EULER, D_LADOS, D_CVA],
      opciones: ops(m.V, [
        { id: 'aristas', valor: m.A, error: 'GE-POLI1', siFuera: `Hallaste bien las aristas: ${m.L} ÷ 2 = ${m.A}. Falta el segundo paso: con Euler, V = ${m.A} + 2 − ${m.C}.` },
        { id: 'doble', valor: m.L + 2 - m.C, error: 'GE-POLI3', siFuera: `Usaste bien Euler, pero con ${m.L} como aristas. Esos son los lados de las caras: las aristas son la mitad, ${m.A}.` },
        { id: 'sin2', valor: m.A - m.C, error: 'GE-POLI2', siFuera: `Hallaste bien las ${m.A} aristas y restaste las ${m.C} caras. Falta el 2: C + V = A + 2.` },
        { id: 'suma', valor: m.A + m.C, error: 'GE-POLI2', siFuera: `Hallaste bien las ${m.A} aristas. Pero en Euler las caras van con los vértices: se restan de A + 2, no se suman.` },
      ]),
      solucion: { texto: `Primero las aristas y después Euler, con ${m.C} caras:`, ecuacion: junto([dF('A'), ` = (${ladosTxt(cs)}) ÷ 2 = ${m.A}`, FL, dI('V'), ` = ${m.A} + 2 − ${m.C} = `, dI(`${m.V}`)]) } };
  }
  function casoCorte2(r) {
    const punta = r() < 0.35, tipo = punta ? 'piramide' : r.de(['prisma', 'piramide']), n = punta ? r.ent(4, 9) : r.ent(tipo === 'prisma' ? 5 : 4, 10);
    const c = CUENTA[tipo](n), k = punta ? n : 3, e = r.de(['V', 'A', 'C']);
    const nuevo = { C: c.C + 1, V: c.V - 1 + k, A: c.A + k };
    const malos = { C: [
      { id: 'igual', valor: c.C, error: 'GE-POLI5', siFuera: `${c.C} son las caras de antes. El tajo deja una cara nueva, donde estaba la esquina.` },
      { id: 'menos', valor: c.C - 1, error: 'GE-POLI5', siFuera: 'Cortar una esquina no quita caras: las de antes siguen, recortadas, y aparece una nueva.' },
      { id: 'k', valor: c.C + k, error: 'GE-POLI5', siFuera: `${k} son los vértices nuevos. Cara nueva hay una sola: la que deja el tajo.` },
      { id: 'dos', valor: c.C + 2, error: 'GE-POLI5', siFuera: 'El tajo es uno solo y plano: deja una sola cara nueva.' },
    ], V: [
      { id: 'quita', valor: c.V - 1, error: 'GE-POLI5', siFuera: `Bien: el vértice de la esquina se va. Pero el tajo deja ${k} vértices nuevos, uno en cada arista que cruza.` },
      { id: 'pone', valor: c.V + k, error: 'GE-POLI5', siFuera: `Bien los ${k} vértices nuevos. Pero el de la esquina se fue con el pedazo cortado: hay que restarlo.` },
      { id: 'igual', valor: c.V, error: 'GE-POLI5', siFuera: `${c.V} son los vértices de antes. Se va 1 y aparecen ${k}.` },
      { id: 'mas1', valor: c.V + 1, error: 'GE-POLI5', siFuera: `Lo que aumenta en 1 son las caras. En los vértices se va 1 y aparecen ${k}.` },
    ], A: [
      { id: 'igual', valor: c.A, error: 'GE-POLI5', siFuera: `${c.A} son las aristas de antes, y siguen todas. Pero la cara nueva trae ${k} más: sus lados.` },
      { id: 'quita', valor: c.A - k, error: 'GE-POLI5', siFuera: `Las ${k} aristas que cruza el tajo no desaparecen: quedan más cortas. Y la cara nueva agrega ${k}.` },
      { id: 'mas1', valor: c.A + 1, error: 'GE-POLI5', siFuera: `Lo que aumenta en 1 son las caras. La cara nueva tiene ${k} lados, y cada uno es una arista nueva.` },
      { id: 'doble', valor: c.A + 2 * k, error: 'GE-POLI5', siFuera: `Bien las ${k} aristas de la cara nueva. Las ${k} aristas cortadas no cuentan otra vez: siguen siendo las mismas, más cortas.` },
    ] }[e];
    const cuenta = { C: `${c.C} + 1`, V: `${c.V} − 1 + ${k}`, A: `${c.A} + ${k}` }[e];
    return { pregunta: `${tipo === 'prisma' ? 'A un prisma' : 'A una pirámide'} ${baseDe(n)} se le corta ${punta ? 'la punta' : 'una esquina de la base'} con un tajo plano, que cruza solo las ${k} aristas que llegan a ese vértice. ${cuant(e)} tiene ahora?`,
      datos: [tipo === 'prisma' ? D_PRISMA : D_PIR, D_CVA],
      opciones: ops(nuevo[e], malos),
      solucion: { texto: `Antes: ${c.C} caras, ${c.V} vértices y ${c.A} aristas. El tajo deja una cara de ${k} lados: se va 1 vértice y aparecen ${k} vértices y ${k} aristas.`, ecuacion: junto([`${cuenta} = `, colorDe[e](`${nuevo[e]}`)]) } };
  }
  function casoPosible2(r) {
    const c = convexoDe(r), t = (C, V, A) => `C = ${C}, V = ${V}, A = ${A}`;
    const lado = (C, V, A) => `${C} + ${V} = ${C + V}, y ${A} + 2 = ${A + 2}`;
    const malos = [[c.C, c.V, c.A + 2, 'Así C + V sería igual a A, sin el 2'], [c.C, c.V + 2, c.A, 'Así C + V le llevaría 4 a A'], [c.C + 1, c.V, c.A, 'Así C + V le llevaría 3 a A'], [c.C, c.V - 1, c.A, 'Así C + V le llevaría solo 1 a A']];
    return { pregunta: 'Solo uno de estos conteos puede ser el de un poliedro convexo. ¿Cuál?',
      datos: [D_EULER, D_CVA],
      opciones: ops({ texto: t(c.C, c.V, c.A) }, r.de([[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]).map(i => ({ id: `m${i}`, texto: t(malos[i][0], malos[i][1], malos[i][2]), error: 'GE-POLI2', siFuera: `${malos[i][3]}: ${lado(malos[i][0], malos[i][1], malos[i][2])}. Los dos lados tienen que dar lo mismo.` }))),
      solucion: { texto: 'En cada conteo se comparan C + V y A + 2. Solo en uno coinciden:', ecuacion: junto(`${c.C} + ${c.V} = ${c.A} + 2`) } };
  }
  function resuelveEuler(s) {
    const r = azar(s + 900);
    if (s % 2 === 0) {
      const cs = MIXTOS[(s / 2 + r.ent(0, 2)) % MIXTOS.length], m = mixto(cs), obj = r.de(['Un farol de vidrio', 'Una maqueta de cartón', 'Un pisapapeles tallado']);
      return {
        enunciado: `${obj} es un poliedro convexo. Sus caras son ${carasTxt(cs)}. ¿Cuántos vértices tiene?`,
        datos: [D_EULER, D_LADOS, D_CVA],
        dibujo: null,
        pasos: [
          { tipo: 'pide', texto: 'Piden los vértices. No hay dibujo para contarlos: hay que llegar a ellos desde las caras.' },
          { tipo: 'datos', texto: `Las caras son ${carasTxt(cs)}: en total, ${m.C} caras.` },
          { tipo: 'regla', texto: 'Dos herramientas: los lados de todas las caras suman el doble de las aristas, y el teorema de Euler une las tres cuentas.', ecuacion: junto([dO('C'), ' + ', dI('V'), ' = ', dF('A'), ' + 2']) },
          { tipo: 'cuentas', texto: 'Primero las aristas; con ellas, los vértices:', ecuacion: junto([`${ladosTxt(cs)} = ${m.L}`, FL, dF('A'), ` = ${m.L} ÷ 2 = ${m.A}`, FL, dI('V'), ` = ${m.A} + 2 − ${m.C} = `, dI(`${m.V}`)]) },
          { tipo: 'sentido', texto: `Se comprueba: ${m.C} + ${m.V} = ${m.C + m.V}, y ${m.A} + 2 = ${m.A + 2}. Los dos lados coinciden.` },
        ],
        respuesta: [dI(`${m.V} vértices`)],
      };
    }
    const tipo = r.de(['prisma', 'piramide', 'bipiramide']), n = r.ent(6, 13), c = CUENTA[tipo](n), e = s % 4 === 1 ? 'A' : 'C', d1 = e === 'A' ? 'C' : 'V', d2 = e === 'A' ? 'V' : 'A';
    return {
      enunciado: `De un poliedro convexo se sabe que tiene ${c[d1]} ${NOMBRE[d1]} y ${c[d2]} ${NOMBRE[d2]}. ${cuant(e)} tiene?`,
      datos: [D_EULER, D_CVA],
      dibujo: null,
      pasos: [
        { tipo: 'pide', texto: `Piden ${ART[e]} ${NOMBRE[e]}.` },
        { tipo: 'datos', texto: `Es convexo, con ${c[d1]} ${NOMBRE[d1]} y ${c[d2]} ${NOMBRE[d2]}.` },
        { tipo: 'regla', texto: 'Por ser convexo, vale el teorema de Euler:', ecuacion: junto([dO('C'), ' + ', dI('V'), ' = ', dF('A'), ' + 2']) },
        { tipo: 'cuentas', texto: 'Se reemplaza y se despeja:', ecuacion: junto(e === 'A' ? [`${c.C} + ${c.V} = `, dF('A'), ' + 2', FL, dF('A'), ` = ${c.C + c.V} − 2 = `, dF(`${c.A}`)]
          : [dO('C'), ` + ${c.V} = ${c.A} + 2`, FL, dO('C'), ` = ${c.A + 2} − ${c.V} = `, dO(`${c.C}`)]) },
        { tipo: 'sentido', texto: `Se comprueba: ${c.C} + ${c.V} = ${c.C + c.V}, y ${c.A} + 2 = ${c.A + 2}.` },
      ],
      respuesta: [colorDe[e](`${c[e]} ${NOMBRE[e]}`)],
    };
  }

  // En el mundo (idea 2). FIFA, «The adidas Telstar begins ball chain»; Smithsonian (National Museum of American
  // History), «Soccer Ball»: 32 parches cosidos a mano, 12 pentágonos negros y 20 hexágonos blancos (comprobado con el
  // buscador el 10 dic 2026). El balón inflado es curvo: se habla de los parches planos, antes de inflarlo.
  // El balón: un icosaedro truncado (12 pentágonos y 20 hexágonos); se ven solo los parches de adelante, con los
  // pentágonos en tinta. Así no se pueden contar las costuras en el dibujo (lector en frío, 10 dic: no tenía figura).
  const BALON = (() => {
    const p = (1 + Math.sqrt(5)) / 2, e = 0.4, base = [[0, 1, 3 * p], [1, 2 + p, 2 * p], [p, 2, 2 * p + 1]], out = [];
    for (const [x, y, z] of base) for (const sx of x ? [-1, 1] : [1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const v = [sx * x, sy * y, sz * z];
      for (const q of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) out.push(q.map(i => v[i] * e));
    }
    return out;
  })();
  const balonFig = (() => {
    const TDB = { giro: -20, alza: 18 }, d = solidoFig(BALON, 'Un balón de 12 pentágonos y 20 hexágonos cosidos; solo se ven los parches de adelante.', { opaco: true, tresD: TDB });
    const fr = alFrente(d, BALON, casco(BALON).caras);
    d.regiones = fr.filter(c => c.length === 5).map(c => ({ puntos: c.map(i => 'P' + i), opacidad: 0.75 }));
    return d;
  })();
  const MUNDO_EULER = {
    hecho: 'El balón clásico se cose con 32 parches',
    parrafos: [
      'El balón blanco y negro que casi todos dibujan es el Telstar, que se usó en el Mundial de México 1970. Estaba hecho de 32 parches de cuero cosidos: 12 pentágonos negros y 20 hexágonos blancos.',
      'Antes de inflarlo, cada parche es plano, como la cara de un poliedro. Cada costura une un lado de un parche con un lado de otro, igual que una arista junta dos caras. Por eso se puede saber cuántas costuras lleva el balón sin contarlas una por una.',
    ],
    figura: fig(balonFig),
    pregunta: {
      texto: 'Si cada costura une un lado de un parche con un lado de otro, ¿cuántas costuras tiene ese balón?',
      opciones: [
        { id: 'c', texto: '90', correcta: true },
        { id: 'doble', texto: '180', error: 'GE-POLI3', siFuera: 'Sumaste bien los lados de todos los parches: 60 + 120 = 180. Pero cada costura junta dos lados: falta dividir entre 2.' },
        { id: 'caras', texto: '32', error: 'GE-POLI1', siFuera: '32 son los parches. Las costuras son los bordes donde se juntan dos parches, y hay muchas más.' },
        { id: 'pent', texto: '60', error: 'GE-POLI1', siFuera: 'Contaste bien los lados de los 12 pentágonos, 60. Faltan los 120 lados de los hexágonos, y después dividir entre 2.' },
      ],
      porque: 'Los parches tienen 12 · 5 + 20 · 6 = 180 lados. Cada costura junta dos lados: son 180 ÷ 2 = 90.',
    },
    fuente: 'FIFA, «The adidas Telstar begins ball chain»; Smithsonian, National Museum of American History, «Soccer Ball».',
  };

  const eulerIdea = {
    id: 'euler',
    titulo: 'El teorema de Euler',
    pregunta: '¿Qué relación hay entre las caras, los vértices y las aristas?',
    temas: ['Teorema de Euler'],
    pieza: GF,
    aprendizaje: 'En un poliedro convexo, caras más vértices da aristas más 2; y los lados de todas las caras suman el doble de las aristas.',
    actividad: 'Cambiar un jabón por otros sólidos y comparar sus tres cuentas.',
    lee: {
      tarjetas: [
        { titulo: 'Un jabón de lavar', texto: 'Un jabón de lavar nuevo tiene forma de cubo: 6 caras, 8 vértices y 12 aristas. Son tres cuentas distintas, y hasta ahora cada una se hizo por su lado.',
          pieza: GF, dibujo: fig(solidoFig(CUBO, 'Un jabón de lavar con forma de cubo, visto desde una esquina.', { opaco: true })) },
        { titulo: 'Convexo', texto: 'Un poliedro es convexo si no tiene huecos ni partes hundidas: se puede apoyar sobre cualquiera de sus caras y la cara entera toca la mesa. Un cubo es un poliedro convexo. Un marco de fotos, con su hueco en el medio, no.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar el jabón por prismas, pirámides y bipirámides, que son dos pirámides pegadas por la base. Todos son convexos. Compara la suma de caras y vértices con el número de aristas.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GF,
      consigna: 'Un jabón de lavar con forma de cubo. Cámbialo por otros sólidos y compara caras más vértices con aristas.',
      mision: { texto: 'Encuentra un sólido en el que caras más vértices sumen 20.', logrado: v => { const c = CUENTA[v.tipo](v.n); return c.C + c.V === 20; },
        bien: 'Listo: caras más vértices dan 20. Mira cuántas aristas tiene.' },
      voz: 'Compara la suma con las aristas en cada sólido.',
      leyenda: [
        { s: dO('C'), t: 'el número de caras' },
        { s: dI('V'), t: 'el número de vértices, los puntos' },
        { s: dF('A'), t: 'el número de aristas' },
      ],
      controles: [
        { id: 'tipo', etiqueta: 'familia', opciones: Object.entries(FAM).map(([valor, texto]) => ({ valor, texto })) },
        { id: 'n', etiqueta: 'lados de la base', min: 3, max: 9, paso: 1, inicio: 4, unidad: '', decimales: 0 },
        camara,
      ],
      dibujo: v => ({ datos: famFig(v), estado: {} }),
      arrastres: [giraArrastre(famP, famFig)],
      lectura: v => { const c = CUENTA[v.tipo](v.n); return [junto([dO('C'), ' + ', dI('V'), ` = ${c.C} + ${c.V} = ${c.C + c.V}`]), SEP, junto([dF('A'), ` = ${c.A}`])]; },
      minimo: 4,
    },
    predice: {
      pregunta: PRED2,
      datos: ['El cubo entero tiene 6 caras, 8 vértices y 12 aristas.', 'El tajo cruza las 3 aristas que llegan a esa esquina y ninguna otra.'],
      voz: 'Piensa qué se va con el pedazo y qué aparece.',
      opciones: [
        { id: 'c', texto: '7 caras, 10 vértices y 15 aristas', correcta: true },
        { id: 'quita', texto: '7 caras, 7 vértices y 12 aristas', error: 'GE-POLI5', siFuera: 'Bien: aparece una cara y se va un vértice. Pero el tajo deja 3 vértices nuevos, uno en cada arista que cruza, y los 3 lados de la cara nueva son aristas.' },
        { id: 'pone', texto: '7 caras, 11 vértices y 15 aristas', error: 'GE-POLI5', siFuera: 'Bien la cara nueva, sus 3 vértices y sus 3 aristas. Pero el vértice de la esquina se fue con el pedazo cortado: quedan 8 − 1 + 3.' },
        { id: 'menos', texto: '6 caras, 7 vértices y 9 aristas', error: 'GE-POLI5', siFuera: 'Es cierto que se pierde un vértice. Pero cortar también crea: una cara triangular, con sus 3 vértices y sus 3 lados. Y las 3 aristas cortadas siguen ahí, más cortas.' },
      ],
      dibujo: fig(predFig2),
      revelar: fig(truncFig('El jabón con la esquina cortada: donde estaba el vértice hay una cara triangular, en naranja, con 3 vértices y 3 aristas nuevas.')),
      coincide: 'Coincide: una cara nueva, 3 vértices en lugar de 1 y 3 aristas más.',
      noCoincide: 'Revisemos: el tajo deja una cara triangular. Sus 3 esquinas son vértices nuevos y sus 3 lados, aristas nuevas; se fue 1 vértice.',
    },
    mira: {
      haz: ['Corta la esquina', 'Cuenta los vértices nuevos', 'Cuenta las aristas nuevas', 'Compara C + V con A', 'Separa todas las caras'],
      busca: { 2: { pregunta: '¿Cuántos vértices nuevos dejó el tajo?', opciones: [{ id: 'uno', texto: '1', no: 'Uno es el que se fue con el pedazo. Mira el triángulo que quedó: ¿cuántas esquinas tiene?' }, { id: 'tres', texto: '3', si: true }] } },
      pieza: GF,
      datos: truncFig('El jabón con la esquina cortada: la cara triangular nueva en naranja, sus 3 vértices en turquesa y sus 3 aristas en violeta.', true),
      voz: 'Lo que se va y lo que aparece.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Antes del corte, el cubo cumplía una igualdad: caras más vértices daba 2 más que las aristas.', ecuacion: junto(['6 + 8 = 14', SEP, '12 + 2 = 14']) },
        { estado: { corte: 1 }, texto: 'El tajo deja una cara nueva, un triángulo, donde estaba la esquina.', ecuacion: junto([dO('C'), ' = 6 + 1 = 7']) },
        { estado: { corte: 2 }, texto: 'Se va 1 vértice con el pedazo y aparecen 3, uno en cada arista que cruzó el tajo.', ecuacion: junto([dI('V'), ' = 8 − 1 + 3 = 10']) },
        { estado: { corte: 3 }, texto: 'Las 12 aristas siguen ahí, tres de ellas más cortas. Los 3 lados del triángulo son aristas nuevas.', ecuacion: junto([dF('A'), ' = 12 + 3 = 15']) },
        { estado: { corte: 4 }, texto: 'La igualdad se mantiene. En todo poliedro convexo pasa lo mismo: es el teorema de Euler.', ecuacion: junto(['7 + 10 = 17', SEP, '15 + 2 = 17']) },
        { estado: { corte: 5 }, texto: 'Otra manera de hallar las aristas: sumar los lados de todas las caras, 3 pentágonos, 3 cuadrados y 1 triángulo. Cada arista sale dos veces, una por cada cara que la toca.', ecuacion: junto(['3 · 5 + 3 · 4 + 3 = 30', FL, '30 ÷ 2 = 15']) },
      ],
    },
    regla: {
      texto: 'En todo poliedro convexo, el número de caras más el de vértices es igual al de aristas más 2: es el teorema de Euler. Además, cada arista es lado de dos caras: si se suman los lados de todas las caras, cada arista queda contada dos veces.',
      ecuacion: [junto([dO('C'), ' + ', dI('V'), ' = ', dF('A'), ' + 2']), SEP, junto(['lados de todas las caras = 2', dF('A')])],
      condicion: 'el poliedro es convexo: sin huecos ni partes hundidas. En un marco de fotos, con su agujero de lado a lado, no se cumple: contando caras sin hueco, tiene 16 caras, 16 vértices y 32 aristas, y 16 + 16 = 32.',
      voz: 'Caras más vértices: siempre 2 más que las aristas.',
    },
    mundo: MUNDO_EULER,
    resuelve: { pieza: GF, generar: resuelveEuler },
    ahoraTu: {
      pieza: GF,
      voz: 'Primero decide cuál de las dos igualdades te sirve.',
      generar(s) { return conCuatro([casoFalta2, casoLados2, casoVert2, casoCorte2, casoPosible2][s % 5], azar(s + 7), firmasDe(EJ2, [PRED2])); },
    },
  };

  // ======================= Idea 3: los cinco poliedros regulares =======================
  // Cambia: el polígono y cuántos se juntan en un vértice · Permanece: el vértice · Progresa: la suma de los ángulos ·
  // Se reserva: los dos tetraedros pegados (caras iguales, vértices distintos) · Debe verse: regular pide lo mismo en
  // cada vértice, y con 360° o más no hay punta; quedan cinco casos.
  const INT = n => 180 - 360 / n;
  const NOMP = { 3: 'triángulos equiláteros', 4: 'cuadrados', 5: 'pentágonos regulares', 6: 'hexágonos regulares', 8: 'octógonos regulares' };
  // Los cinco: caras, aristas, vértices, lados por cara (n) y caras por vértice (m). poliedros.test.js los compara con
  // el casco convexo de cada uno.
  const REG = {
    tetraedro: { C: 4, A: 6, V: 4, n: 3, m: 3, art: 'el', de: 'del' },
    hexaedro: { C: 6, A: 12, V: 8, n: 4, m: 3, art: 'el', de: 'del' },
    octaedro: { C: 8, A: 12, V: 6, n: 3, m: 4, art: 'el', de: 'del' },
    dodecaedro: { C: 12, A: 30, V: 20, n: 5, m: 3, art: 'el', de: 'del' },
    icosaedro: { C: 20, A: 30, V: 12, n: 3, m: 5, art: 'el', de: 'del' },
  };
  const NOMS = Object.keys(REG);
  const SOL_REG = { tetraedro: 'tetraedro', hexaedro: 'cubo', octaedro: 'octaedro', dodecaedro: 'dodecaedro', icosaedro: 'icosaedro' };
  const D_REG = 'Poliedro regular: caras regulares iguales y el mismo número de caras en cada vértice.';
  const D_TABLA = 'Caras: tetraedro, 4 triángulos; hexaedro, 6 cuadrados; octaedro, 8 triángulos; dodecaedro, 12 pentágonos; icosaedro, 20 triángulos.';
  // Sin el número de lados de cada cara: la tabla de arriba regalaba «¿cuál tiene caras cuadradas?» (lector en frío).
  const D_NOMBRES = 'Los poliedros regulares se nombran por su número de caras: tetraedro, 4; hexaedro, 6; octaedro, 8; dodecaedro, 12; icosaedro, 20.';
  const D_INT = 'Ángulo interior de un polígono regular de n lados: 180° · (n − 2) ÷ n.';
  const D_VERT = 'En un vértice de un poliedro, los ángulos de las caras que se juntan suman menos de 360°.';
  const D_PUNTAS = 'Cada arista une 2 vértices: si a cada vértice llegan m aristas, m · V = 2A.';
  const D_NM = 'n: los lados de cada cara. m: las caras que se juntan en cada vértice, tantas como aristas llegan a él.';
  const D_CONJ = 'Dos poliedros regulares son conjugados si cada uno tiene tantas caras como vértices tiene el otro.';
  const vertFig = (n, q, alt) => {
    const L = { 3: 2.7, 4: 2.4, 5: 2, 6: 1.75 }[n], ins = INT(n), regs = [];
    for (let k = 0; k < q; k++) {
      let p = [0, 0], dir = -90 + k * ins;
      const v = [p];
      for (let m = 0; m < n - 1; m++) { p = U.polar(p, L, dir); v.push(p); dir += 360 / n; }
      regs.push({ puntos: v, color: 'o', opacidad: 0.22, sinBorde: false }); // todas iguales y con borde: una más clara parecía un hueco (lector en frío)
    }
    const suma = q * ins, hueco = 360 - suma, dirH = -90 + suma + hueco / 2;
    // El hueco, rotulado en carmín (el color de los ángulos): adentro si cabe, afuera si es angosto.
    const rotH = hueco >= 20 ? [Object.assign({ texto: 'hueco', color: 'h' }, (([x, y]) => ({ x, y }))(U.polar([0, 0], hueco >= 70 ? L * 0.8 : L * 1.25, dirH)))] : [];
    return {
      alt: alt || `${q} ${NOMP[n]} planos alrededor de un vértice: sus ángulos suman ${suma}°; ${suma < 360 ? `queda un hueco de ${360 - suma}° y se pueden doblar en punta` : suma === 360 ? 'no queda hueco: cubren la mesa y no forman punta' : 'se montan unos sobre otros: no caben'}.`,
      vista: { x: [-3.7, 3.7], y: [-3.7, 3.7] },
      puntos: [pt('O', [0, 0, 0], { color: 'i' }), pt('E0', U.polar([0, 0], L, -90), { sinPunto: true }), pt('E1', U.polar([0, 0], L, -90 + suma), { sinPunto: true })],
      regiones: regs,
      segmentos: [{ de: 'O', a: 'E0', color: 'h', grosor: 'variable' }, { de: 'O', a: 'E1', color: 'h', grosor: 'variable' }],
      rotulos: rotH,
    };
  };
  const DOS = SOLIDOS.dosTetraedros();
  const PRED3 = 'Dos pirámides iguales, hechas cada una con 4 triángulos equiláteros, se pegan por una cara. ¿El sólido que resulta es un poliedro regular?';
  const dosFig = (alt, capas) => {
    const d = solidoFig(DOS, alt, { vertices: !capas });
    if (capas) {
      d.puntos.forEach((q, i) => { q.sinPunto = false; q.desde = i >= 3 ? 1 : 2; if (i < 3) delete q.color; }); // los de 4 caras, en tinta (el carmín es de los ángulos)
      d.rotulos = [{ x: 0.5, y: DOS[3][1] + 0.1, z: 0, texto: '3 caras', color: 'i', ancla: 'start', desde: 1 }, { x: 0.5, y: DOS[4][1] - 0.1, z: 0, texto: '3 caras', color: 'i', ancla: 'start', desde: 1 },
        { x: -1.8, y: -0.55, z: 0, texto: '4 caras', ancla: 'end', desde: 2 }];
    }
    return d;
  };
  // Los cinco regulares en una sola figura (el dibujo de la regla): tres arriba y dos abajo, cada uno con su nombre.
  const cincoFig = (() => {
    const g = U.rad(TD.giro), lugar = [[-2.75, 1.35], [0, 1.35], [2.75, 1.35], [-1.45, -1.75], [1.45, -1.75]], esc = { tetraedro: 0.62, hexaedro: 0.68, octaedro: 0.6, dodecaedro: 0.62, icosaedro: 0.62 };
    const d = { alt: 'Los cinco poliedros regulares: tetraedro, hexaedro o cubo, octaedro, dodecaedro e icosaedro.', tresD: TD, vista: { x: [-4.1, 4.1], y: [-3.4, 2.7] }, alto: 270, puntos: [], solidos: [], rotulos: [] };
    NOMS.forEach((nom, k) => {
      const [dx, dy] = lugar[k], des = [dx * Math.cos(g), dy / Math.cos(U.rad(TD.alza)), dx * Math.sin(g)];
      const P = SOLIDOS[SOL_REG[nom]]().map(p => p.map((x, i) => x * esc[nom] + des[i]));
      P.forEach((p, i) => d.puntos.push(pt(`${nom[0]}${i}`, p, { sinPunto: true })));
      // El dodecaedro y el icosaedro, sin aristas de atrás: con ellas se veían enredados en el celular (lector en frío).
      const cs = casco(P).caras, ver = /^(dodecaedro|icosaedro)$/.test(nom) ? alFrente({ tresD: TD, vista: VISTA, puntos: [] }, P, cs) : cs;
      d.solidos.push({ caras: ver.map(c => c.map(i => `${nom[0]}${i}`)) });
      d.rotulos.push({ x: des[0], y: des[1] - 1.42 / Math.cos(U.rad(TD.alza)), z: des[2], texto: nom });
    });
    return d;
  })();

  // Ejemplos de la idea 3. Cuentas rehechas en poliedros.test.js con el casco convexo de cada regular y con la suma
  // de sus ángulos calculada con coordenadas.
  const EJ3 = [];
  EJ3.push({ nivel: 1, titulo: 'Las aristas del octaedro',
    figura: fig(solidoFig(SOLIDOS.octaedro(), 'Un octaedro regular; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Un adorno tiene forma de octaedro regular. ¿Cuántas aristas tiene?',
    datos: [D_TABLA, D_LADOS],
    solucion: [{ texto: 'El octaedro tiene 8 caras triangulares: entre todas, 8 · 3 = 24 lados. Cada arista es lado de dos caras.', ecuacion: junto([dF('A'), ' = 24 ÷ 2 = ', dF('12')]) }],
    respuesta: [dF('12 aristas')] });
  EJ3.push({ nivel: 1, titulo: 'Un vértice del icosaedro',
    enunciado: 'En cada vértice de un icosaedro regular se juntan 5 triángulos equiláteros. ¿Cuánto suman los ángulos que se juntan en un vértice?',
    datos: ['Cada ángulo de un triángulo equilátero mide 60°.'],
    solucion: [{ texto: 'Son 5 ángulos de 60°:', ecuacion: junto(['5 · 60° = ', dH('300°')]) },
      { texto: 'Suman menos de 360°, y por eso las cinco caras pueden cerrar una punta.' }],
    respuesta: [dH('300°')] });
  EJ3.push({ nivel: 1, titulo: 'Cuadrados de tres en tres',
    enunciado: 'Las caras de un poliedro regular son cuadrados, y en cada vértice se juntan 3. ¿Cuál de los cinco es?',
    datos: [D_NOMBRES],
    solucion: [{ texto: 'Tres cuadrados por vértice es la esquina de una caja: cada vértice de un cubo junta 3 caras cuadradas. El sólido es el cubo.' },
      { texto: 'El cubo tiene 6 caras, y el regular de 6 caras se llama hexaedro.' }],
    respuesta: 'El hexaedro regular, o cubo.' });
  EJ3.push({ nivel: 1, titulo: 'Un vértice del dodecaedro',
    enunciado: 'En cada vértice de un dodecaedro regular se juntan 3 pentágonos regulares. ¿Cuánto suman los ángulos que se juntan en un vértice?',
    datos: ['El ángulo interior de un pentágono regular mide 108°.'],
    solucion: [{ texto: 'Son 3 ángulos de 108°:', ecuacion: junto(['3 · 108° = ', dH('324°')]) }],
    respuesta: [dH('324°')] });
  EJ3.push({ nivel: 1, titulo: 'Una pirámide muy pareja',
    figura: fig(solidoFig([...regular(4, 1.6, -0.9, 45), [0, -0.9 + 1.6, 0]], 'Una pirámide de base cuadrada cuyas caras laterales son triángulos equiláteros.')),
    enunciado: 'Una pirámide tiene base cuadrada y sus 4 caras laterales son triángulos equiláteros. ¿Es un poliedro regular?',
    datos: [D_REG],
    solucion: [{ texto: 'Sus caras no son todas iguales: una es un cuadrado y las otras cuatro, triángulos. Además, en la punta se juntan 4 caras y en las esquinas de la base, 3.' }],
    respuesta: 'No: tiene caras de dos clases.' });
  EJ3.push({ nivel: 2, titulo: 'El icosaedro entero',
    figura: fig(solidoFig(SOLIDOS.icosaedro(), 'Un icosaedro regular; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Un dado de 20 caras tiene forma de icosaedro regular. ¿Cuántas aristas y cuántos vértices tiene?',
    datos: [D_TABLA, D_LADOS, D_EULER],
    solucion: [{ texto: 'Las 20 caras son triángulos: 20 · 3 = 60 lados, y cada arista lleva dos.', ecuacion: junto([dF('A'), ' = 60 ÷ 2 = ', dF('30')]) },
      { texto: 'Los vértices, con el teorema de Euler:', ecuacion: junto(['20 + ', dI('V'), ' = 30 + 2', FL, dI('V'), ' = ', dI('12')]) }],
    respuesta: [dF('30 aristas'), ' y ', dI('12 vértices')] });
  EJ3.push({ nivel: 2, titulo: 'Seis triángulos en un vértice',
    figura: fig(vertFig(3, 6)),
    enunciado: 'Se quiere armar un sólido juntando 6 triángulos equiláteros en cada vértice. ¿Se puede?',
    datos: ['Cada ángulo de un triángulo equilátero mide 60°.', D_VERT],
    solucion: [{ texto: 'Se suman los ángulos que se juntarían en un vértice:', ecuacion: junto('6 · 60° = 360°') },
      { texto: 'Con 360° los seis triángulos dan la vuelta entera sin dejar hueco: quedan planos sobre la mesa y no se pueden doblar en punta.' }],
    respuesta: 'No: suman 360° y quedan planos.' });
  EJ3.push({ nivel: 2, titulo: 'Pentágonos en un vértice',
    enunciado: '¿Cuántos pentágonos regulares, como máximo, pueden juntarse en un vértice de un poliedro?',
    datos: [D_INT, D_VERT],
    solucion: [{ texto: 'El ángulo interior del pentágono regular:', ecuacion: junto('180° · (5 − 2) ÷ 5 = 108°') },
      { texto: 'Se prueba cuántos caben sin llegar a 360°:', ecuacion: junto(['3 · 108° = 324°', SEP, '4 · 108° = 432°']) },
      { texto: 'Con 4 ya se pasan.' }],
    respuesta: [dI('3 pentágonos')] });
  EJ3.push({ nivel: 2, titulo: 'Los vértices del dodecaedro',
    figura: fig(solidoFig(SOLIDOS.dodecaedro(), 'Un dodecaedro regular; las aristas de atrás van con línea discontinua.')),
    enunciado: 'Un dodecaedro regular tiene 12 caras pentagonales, y a cada vértice llegan 3 aristas. ¿Cuántos vértices tiene?',
    datos: [D_LADOS, D_PUNTAS],
    solucion: [{ texto: 'Las aristas, con los lados de las caras:', ecuacion: junto(['12 · 5 = 60', FL, dF('A'), ' = 30']) },
      { texto: 'Cada arista une 2 vértices, y a cada vértice llegan 3:', ecuacion: junto(['3 · ', dI('V'), ' = 2 · 30', FL, dI('V'), ' = ', dI('20')]) }],
    respuesta: [dI('20 vértices')] });
  EJ3.push({ nivel: 2, titulo: 'El conjugado del cubo',
    enunciado: '¿Cuál es el poliedro regular conjugado del cubo?',
    datos: [D_CONJ, D_TABLA],
    solucion: [{ texto: 'El cubo tiene 8 vértices: su conjugado tiene 8 caras. De los cinco regulares, el de 8 caras es el octaedro.' },
      { texto: 'Se comprueba al revés: el octaedro tiene 6 vértices y el cubo, 6 caras.' }],
    respuesta: 'El octaedro regular.' });
  EJ3.push({ nivel: 3, titulo: 'Cuatro triángulos por vértice',
    enunciado: 'Las caras de un poliedro regular son triángulos, y en cada vértice se juntan 4. Sin usar la tabla, ¿cuántas caras tiene?',
    datos: [D_EULER, D_LADOS, D_PUNTAS, D_CVA],
    alternativas: ['6', '12', '20', '4', '8'],
    solucion: [{ texto: 'Las caras y los vértices se escriben con las aristas:', ecuacion: junto(['3', dO('C'), ' = 2', dF('A'), SEP, '4', dI('V'), ' = 2', dF('A')]) },
      { texto: 'Se reemplaza en Euler y sale A:', ecuacion: junto([{ frac: ['2A', '3'] }, ' + ', { frac: ['A', '2'] }, ' = A + 2', FL, dF('A'), ' = 12']) },
      { texto: 'Con A = 12:', ecuacion: junto([dO('C'), ' = 2 · 12 ÷ 3 = ', dO('8')]) },
      { texto: '6 son los vértices y 12, las aristas. 20 y 4 son las caras del icosaedro y del tetraedro, con 5 y 3 por vértice.' }],
    respuesta: [dO('8 caras')] });
  EJ3.push({ nivel: 3, titulo: 'Todos los ángulos del dodecaedro',
    enunciado: 'Halla la suma de los ángulos interiores de todas las caras de un dodecaedro regular.',
    datos: [D_TABLA, 'Suma de los ángulos interiores de un polígono de n lados: 180° · (n − 2).'],
    solucion: [{ texto: 'Cada cara es un pentágono:', ecuacion: junto('180° · (5 − 2) = 540°') },
      { texto: 'Son 12 caras:', ecuacion: junto(['12 · 540° = ', dH('6480°')]) }],
    respuesta: [dH('6480°')] });
  EJ3.push({ nivel: 3, titulo: 'Un icosaedro de alambre',
    enunciado: 'Se arma un icosaedro regular con trozos de alambre, uno por arista. Cada arista mide 5 cm. ¿Cuánto alambre se usa?',
    datos: [D_TABLA, D_LADOS],
    alternativas: ['100 cm', '150 cm', '300 cm', '60 cm'],
    solucion: [{ texto: 'Primero las aristas: 20 caras triangulares tienen 60 lados.', ecuacion: junto([dF('A'), ' = 60 ÷ 2 = 30']) },
      { texto: 'Cada una mide 5 cm:', ecuacion: junto(['30 · 5 = ', dF('150 cm')]) },
      { texto: '100 cm multiplica por las 20 caras; 300 cm, por los 60 lados sin dividir entre 2; 60 cm, por los 12 vértices.' }],
    respuesta: [dF('150 cm')] });
  EJ3.push({ nivel: 3, titulo: 'La cara con más lados',
    enunciado: '¿Cuál es el mayor número de lados que puede tener cada cara de un poliedro regular?',
    datos: [D_INT, D_VERT, 'En un vértice de un poliedro se juntan 3 caras o más.'],
    solucion: [{ texto: 'Con el mínimo, 3 caras por vértice, se prueba el pentágono regular:', ecuacion: junto('3 · 108° = 324°') }, { texto: 'Y el hexágono regular:', ecuacion: junto('3 · 120° = 360°') },
      { texto: 'El pentágono todavía deja hueco. Con hexágonos ya se llega a 360°, y con más lados el ángulo es mayor todavía.' }],
    respuesta: [dO('5 lados')] });
  EJ3.push({ nivel: 3, titulo: 'Treinta aristas',
    enunciado: 'Un poliedro regular tiene 30 aristas y sus caras son triángulos. ¿Cuántos vértices tiene?',
    datos: [D_EULER, D_LADOS, D_CVA],
    alternativas: ['20', '10', '12', '30', '32'],
    solucion: [{ texto: 'Las caras, con sus lados:', ecuacion: junto(['3', dO('C'), ' = 2 · 30', FL, dO('C'), ' = 20']) },
      { texto: 'Con Euler:', ecuacion: junto(['20 + ', dI('V'), ' = 30 + 2', FL, dI('V'), ' = ', dI('12')]) },
      { texto: '20 son las caras; 10 olvida el 2 de Euler; 30 son las aristas y 32, las aristas más 2.' }],
    respuesta: [dI('12 vértices')] });

  // «Ahora tú» de la idea 3. Tipos: aristas o vértices de un regular con nombre, la suma en un vértice, si un vértice
  // se puede armar, el regular que sale de n y m (examen) y el conjugado.
  function casoNombre3(r) {
    // No repite los ejemplos: aristas del octaedro, el icosaedro entero ni los vértices del dodecaedro.
    const [nom, e] = r.de([['tetraedro', 'A'], ['tetraedro', 'V'], ['hexaedro', 'A'], ['hexaedro', 'V'], ['octaedro', 'V'], ['dodecaedro', 'A']]), g = REG[nom], L = g.n * g.C;
    const obj = r.de(['Un adorno', 'Un dado', 'Una lámpara', 'Un llavero']);
    return { pregunta: `${obj} tiene forma de ${nom} regular. ${cuant(e)} tiene?`,
      datos: e === 'A' ? [D_TABLA, D_LADOS] : [D_TABLA, D_LADOS, D_EULER],
      opciones: ops(g[e], e === 'A' ? [
        { id: 'doble', valor: L, error: 'GE-POLI3', siFuera: `Sumaste bien los lados de las ${g.C} caras: ${L}. Pero cada arista es lado de dos caras: falta dividir entre 2.` },
        { id: 'caras', valor: g.C, error: 'GE-POLI1', siFuera: `${g.C} son las caras. Las aristas salen de sus lados: ${L} lados, y cada arista lleva dos.` },
        { id: 'nombre', valor: g.C * g.C / 2, error: 'GE-POLI4', siFuera: `El nombre dice cuántas caras tiene, ${g.C}, no cuántos lados tiene cada cara. Cada cara tiene ${g.n} lados.` },
        { id: 'vert', valor: g.V, error: 'GE-POLI8', siFuera: `${g.V} son los vértices. Las aristas son la mitad de los ${L} lados de las caras.` },
        { id: 'mas2', valor: g.A + 2, error: 'GE-POLI2', siFuera: `Hallaste bien la mitad de los lados, ${g.A}: esas ya son las aristas. El 2 de Euler aquí no hace falta.` },
      ] : [
        { id: 'aristas', valor: g.A, error: 'GE-POLI1', siFuera: `Hallaste bien las aristas: ${L} ÷ 2 = ${g.A}. Falta el segundo paso, con Euler: V = ${g.A} + 2 − ${g.C}.` },
        { id: 'caras', valor: g.C, error: 'GE-POLI8', siFuera: `${g.C} son las caras, lo que dice el nombre. Los vértices salen de Euler: ${g.A} + 2 − ${g.C}.` },
        { id: 'sin2', valor: g.A - g.C, error: 'GE-POLI2', siFuera: `Hallaste bien las ${g.A} aristas y restaste las ${g.C} caras. Falta el 2: C + V = A + 2.` },
        { id: 'doble', valor: L + 2 - g.C, error: 'GE-POLI3', siFuera: `Usaste bien Euler, pero con ${L} como aristas. Esos son los lados de las caras: las aristas son la mitad, ${g.A}.` },
        { id: 'lados', valor: L, error: 'GE-POLI3', siFuera: `${L} son los lados de todas las caras. De ahí salen las aristas, ${g.A}, y con Euler los vértices.` },
      ]),
      solucion: e === 'A' ? { texto: `Las ${g.C} caras tienen ${g.n} lados cada una, y cada arista es lado de dos:`, ecuacion: junto([`${g.C} · ${g.n} = ${L}`, FL, dF('A'), ` = ${L} ÷ 2 = `, dF(`${g.A}`)]) }
        : { texto: 'Primero las aristas y después Euler:', ecuacion: junto([dF('A'), ` = ${g.C} · ${g.n} ÷ 2 = ${g.A}`, FL, dI('V'), ` = ${g.A} + 2 − ${g.C} = `, dI(`${g.V}`)]) } };
  }
  function casoSuma3(r) {
    // No repite los ejemplos (la suma en el icosaedro y en el dodecaedro): aquí se pide el hueco, o la suma en los otros.
    const nom = r.de(NOMS), g = REG[nom], b = INT(g.n), s = g.m * b, hueco = nom === 'icosaedro' || nom === 'dodecaedro' || r() < 0.5, x = hueco ? 360 - s : s;
    return { pregunta: `En cada vértice de un ${nom} regular se juntan ${g.m} ${NOMP[g.n]}. ${hueco ? '¿Cuánto les falta a los ángulos que se juntan en un vértice para sumar 360°?' : '¿Cuánto suman los ángulos que se juntan en un vértice?'}`,
      datos: [D_INT],
      opciones: ops(x, [
        { id: 'otro', valor: hueco ? s : 360 - s, error: 'GE-POLI7', siFuera: hueco ? `Hallaste bien la suma: ${g.m} · ${b}° = ${s}°. Pero se pide lo que le falta para 360°.` : `${360 - s}° es lo que le falta a la suma para llegar a 360°. Se pide la suma: ${g.m} · ${b}°.` },
        { id: 'cara', valor: hueco ? 360 - 180 * (g.n - 2) : 180 * (g.n - 2), error: 'GE-POLI7', siFuera: `Usaste ${180 * (g.n - 2)}°, la suma de los ángulos de una cara entera. En el vértice se junta un solo ángulo de cada cara, ${b}°, y son ${g.m} caras.` },
        { id: 'sesenta', valor: hueco ? 360 - 60 * g.m : 60 * g.m, error: 'GE-POLI7', siFuera: `Usaste 60° para cada ángulo. Eso vale en el triángulo equilátero; aquí cada ángulo mide ${b}°.` },
        { id: 'uno', valor: hueco ? 360 - b : b, error: 'GE-POLI7', siFuera: `Usaste un solo ángulo de ${b}°. En el vértice se juntan ${g.m}.` },
        { id: 'exterior', valor: hueco ? 360 - g.m * 360 / g.n : g.m * 360 / g.n, error: 'GE-POLI7', siFuera: `Usaste ${360 / g.n}°, que es 360° ÷ ${g.n}: el ángulo exterior. El interior mide ${b}°.` },
      ].filter(d => d.valor > 0 && Number.isInteger(d.valor)), v => `${v}°`),
      solucion: { texto: `Cada ángulo interior mide 180° · (${g.n} − 2) ÷ ${g.n} = ${b}°, y se juntan ${g.m}:`, ecuacion: junto(hueco ? [`${g.m} · ${b}° = ${s}°`, FL, `360° − ${s}° = `, dH(`${x}°`)] : [`${g.m} · ${b}° = `, dH(`${x}°`)]) } };
  }
  function casoCabe3(r) {
    // No repite el ejemplo de 6 triángulos ni la misión (3 pentágonos).
    const [n, m] = r.de([[3, 4], [3, 5], [4, 3], [4, 4], [5, 4], [6, 3], [8, 3], [3, 3], [4, 5], [6, 4]]), b = INT(n), s = m * b;
    const dice = (x, mal) => (mal ? (x < 360 ? `No: suman ${x}° y tendrían que llegar a 360°` : `Sí: suman ${x}°, y con llegar a 360° alcanza`) : x < 360 ? `Sí: suman ${x}°, menos de 360°` : x === 360 ? 'No: suman 360° y quedan planos' : `No: suman ${x}°, más de 360°`);
    const total = m * 180 * (n - 2), ext = m * 360 / n;
    return { pregunta: `Se quiere armar un sólido en el que se junten ${m} ${NOMP[n]} en cada vértice. ¿Se puede formar ese vértice?`,
      datos: [D_INT, D_VERT],
      opciones: ops({ texto: dice(s) }, [
        { id: 'alreves', texto: dice(s, true), error: 'GE-POLI7', siFuera: s < 360 ? `Hallaste bien la suma, ${s}°. Pero justo hace falta que sea menor que 360°: el hueco es lo que deja doblar las caras en punta.` : `Hallaste bien la suma, ${s}°. Pero con 360° o más no queda hueco para doblar: las caras quedan planas o se montan.` },
        { id: 'ext', texto: dice(ext), error: 'GE-POLI7', siFuera: `Usaste ${360 / n}°, que es 360° ÷ ${n}: el ángulo exterior. El ángulo interior mide ${b}°, y ${m} · ${b}° = ${s}°.` },
        ...(n !== 3 ? [{ id: 'sesenta', texto: dice(60 * m), error: 'GE-POLI7', siFuera: `Usaste 60° para cada ángulo. Eso vale en el triángulo equilátero; aquí cada ángulo mide ${b}°, y ${m} · ${b}° = ${s}°.` }] : []),
        { id: 'total', texto: dice(total), error: 'GE-POLI7', siFuera: `Usaste ${180 * (n - 2)}°, la suma de los ángulos de un polígono entero. En el vértice se junta un solo ángulo de cada uno: ${b}°.` },
      ]),
      solucion: { texto: `Cada ángulo interior mide ${b}°. Se suman los ${m} que se juntan y se compara con 360°:`, ecuacion: junto([`${m} · ${b}° = ${s}°`, FL, s < 360 ? `${s}° < 360°` : s === 360 ? `${s}° = 360°` : `${s}° > 360°`]) } };
  }
  function casoNM3(r) {
    const nom = r.de(['tetraedro', 'hexaedro', 'dodecaedro', 'icosaedro']), g = REG[nom], e = r.de(['A', 'C', 'V']);
    const conA = { C: `2 · ${g.A} ÷ ${g.n}`, V: `2 · ${g.A} ÷ ${g.m}` }[e];
    const o1 = { A: 'C', C: 'V', V: 'C' }[e], o2 = { A: 'V', C: 'A', V: 'A' }[e];
    return { pregunta: `En un poliedro regular, cada cara tiene ${g.n} lados y en cada vértice se juntan ${g.m} caras. Sin usar la tabla, ${cuant(e).replace('¿C', '¿c')} tiene?`,
      datos: [D_EULER, D_LADOS, D_PUNTAS, D_CVA],
      opciones: ops(g[e], [
        { id: 'o1', valor: g[o1], error: 'GE-POLI8', siFuera: `${g[o1]} es el número de ${NOMBRE[o1]} de ese poliedro. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` },
        { id: 'o2', valor: g[o2], error: 'GE-POLI8', siFuera: `${g[o2]} es el número de ${NOMBRE[o2]} de ese poliedro. Aquí se piden ${ART[e]} ${NOMBRE[e]}.` },
        { id: 'prod', valor: g.n * g.m, error: 'GE-POLI1', siFuera: `Multiplicaste ${g.n} · ${g.m}. Esos números dicen cómo es cada cara y cada vértice; el total sale de juntarlos con Euler.` },
        { id: 'sin2', valor: e === 'A' ? g.A + 2 : g[e] + 2, error: 'GE-POLI2', siFuera: 'El 2 de Euler ya está usado al despejar las aristas. No se suma otra vez al final.' },
      ]),
      solucion: { texto: `Con ${g.n}C = 2A y ${g.m}V = 2A, Euler queda solo con A. Después sale lo demás:`,
        ecuacion: junto([{ frac: ['2A', `${g.n}`] }, ' + ', { frac: ['2A', `${g.m}`] }, ' = A + 2', FL, dF('A'), ` = ${g.A}`, ...(e === 'A' ? [] : [FL, colorDe[e](e), ` = ${conA} = `, colorDe[e](`${g[e]}`)])]) } };
  }
  function casoConj3(r) {
    const nom = r.de(['octaedro', 'dodecaedro', 'icosaedro', 'tetraedro']), g = REG[nom];
    return { pregunta: `¿Cuántas caras tiene el poliedro regular conjugado ${g.de} ${nom}?`,
      datos: [D_CONJ, D_TABLA, D_LADOS, D_EULER],
      opciones: ops(g.V, [
        { id: 'mismas', valor: g.C, error: 'GE-POLI8', siFuera: `${g.C} son las caras ${g.de} ${nom}. Su conjugado tiene tantas caras como vértices tiene él.` },
        { id: 'aristas', valor: g.A, error: 'GE-POLI8', siFuera: `Hallaste bien las ${g.A} aristas ${g.de} ${nom}. Su conjugado tiene esas mismas aristas, pero sus caras son tantas como los vértices ${g.de} ${nom}.` },
        { id: 'sin2', valor: g.A - g.C, error: 'GE-POLI2', siFuera: `Hallaste bien las ${g.A} aristas y restaste las ${g.C} caras. Falta el 2 de Euler para llegar a los vértices.` },
        { id: 'lados', valor: g.n * g.C, error: 'GE-POLI3', siFuera: `${g.n * g.C} son los lados de todas las caras ${g.de} ${nom}. De ahí salen sus aristas y, con Euler, sus vértices.` },
        { id: 'mas2', valor: g.A + 2, error: 'GE-POLI2', siFuera: `${g.A + 2} es A + 2. Para los vértices ${g.de} ${nom} falta restarle sus ${g.C} caras.` },
      ]),
      solucion: { texto: `Se cuentan los vértices ${g.de} ${nom}: su conjugado tiene ese número de caras.`, ecuacion: junto([dF('A'), ` = ${g.C} · ${g.n} ÷ 2 = ${g.A}`, FL, dI('V'), ` = ${g.A} + 2 − ${g.C} = ${g.V}`, FL, dO(`${g.V} caras`)]) } };
  }
  function resuelveReg(s) {
    const r = azar(s + 900);
    if (s % 2 === 0) {
      const nom = ['dodecaedro', 'octaedro', 'tetraedro', 'hexaedro'][(s / 2) % 4], g = REG[nom], L = g.C * g.n, obj = r.de(['Una piedra tallada', 'Un farol de papel', 'Una pieza de un juego']);
      return {
        enunciado: `${obj} tiene forma de ${nom} regular. ¿Cuántas aristas y cuántos vértices tiene?`,
        datos: [D_TABLA, D_LADOS, D_EULER],
        dibujo: fig(solidoFig(SOLIDOS[SOL_REG[nom]](), `Un ${nom} regular; las aristas de atrás van con línea discontinua.`)),
        pasos: [
          { tipo: 'pide', texto: 'Piden dos cuentas: las aristas y los vértices.' },
          { tipo: 'datos', texto: `El nombre dice las caras: el ${nom} tiene ${g.C}, y cada una tiene ${g.n} lados.` },
          { tipo: 'regla', texto: 'Los lados de todas las caras suman el doble de las aristas. Con caras y aristas, el teorema de Euler da los vértices.', ecuacion: junto([dO('C'), ' + ', dI('V'), ' = ', dF('A'), ' + 2']) },
          { tipo: 'cuentas', texto: 'Las aristas y, con ellas, los vértices:', ecuacion: junto([`${g.C} · ${g.n} = ${L}`, FL, dF('A'), ` = ${L} ÷ 2 = `, dF(`${g.A}`), FL, dI('V'), ` = ${g.A} + 2 − ${g.C} = `, dI(`${g.V}`)]) },
          { tipo: 'sentido', texto: `En cada vértice se juntan ${g.m} caras: contando así, ${g.C} · ${g.n} ÷ ${g.m} = ${g.V} vértices. Coincide.` },
        ],
        respuesta: [dF(`${g.A} aristas`), ' y ', dI(`${g.V} vértices`)],
      };
    }
    const [n, m] = [[3, 5], [4, 4], [5, 4], [3, 6], [6, 3], [4, 3]][((s - 1) / 2) % 6], b = INT(n), su = m * b;
    return {
      enunciado: `Para una manualidad se quieren juntar ${m} ${NOMP[n]} de cartulina en cada vértice de un sólido. ¿Se puede formar ese vértice?`,
      datos: [D_INT, D_VERT],
      dibujo: n <= 6 && m <= 6 ? fig(vertFig(n, m, `${m} ${NOMP[n]} de cartulina, planos sobre la mesa, alrededor de un mismo vértice.`)) : null,
      pasos: [
        { tipo: 'pide', texto: 'Piden decidir si esas piezas pueden cerrar una punta alrededor de un vértice.' },
        { tipo: 'datos', texto: `Son ${m} ${NOMP[n]}: todos sus ángulos interiores miden lo mismo.` },
        { tipo: 'regla', texto: 'Los ángulos que se juntan en un vértice suman menos de 360°. Primero hace falta el ángulo interior:', ecuacion: junto(`180° · (${n} − 2) ÷ ${n} = ${b}°`) },
        { tipo: 'cuentas', texto: 'Se suman los que se juntan y se compara con 360°:', ecuacion: junto([`${m} · ${b}° = ${su}°`, FL, su < 360 ? `${su}° < 360°` : su === 360 ? `${su}° = 360°` : `${su}° > 360°`]) },
        { tipo: 'sentido', texto: su < 360 ? `Queda un hueco de ${360 - su}°: al doblar, el hueco se cierra y se forma la punta.` : su === 360 ? 'No queda hueco: las piezas cubren la mesa, como las losetas de un piso, y no se pueden doblar.' : `Se pasan por ${su - 360}°: las piezas se montan unas sobre otras.` },
      ],
      respuesta: su < 360 ? `Sí: suman ${su}°, menos de 360°.` : su === 360 ? 'No: suman 360° y quedan planos.' : `No: suman ${su}°, más de 360°.`,
    };
  }

  // En el mundo (idea 3). «Adenoviruses», en S. Baron (ed.), Medical Microbiology, 4.ª ed. (NCBI Bookshelf, NBK8503):
  // «The icosahedral capsid (70 to 100 nm) is made up of 252 capsomeres: 240 hexons forming the faces and 12 pentons at
  // the vertices. Each penton bears a slender fiber» (comprobado con el buscador el 10 dic 2026).
  const MUNDO_REG = {
    hecho: 'Muchos virus tienen forma de icosaedro',
    parrafos: [
      'Visto con un microscopio electrónico, el adenovirus, uno de los virus que causan resfríos, no es una bolita: su cáscara es un icosaedro regular. Está armada con piezas de proteína que se repiten muchas veces.',
      'La cáscara usa dos clases de piezas: las más comunes cubren las caras y las otras, llamadas pentones, van una en cada vértice. De cada pentón sale una fibra delgada, que el virus usa para engancharse a una célula.',
    ],
    figura: fig(solidoFig(SOLIDOS.icosaedro(), 'Un icosaedro regular, la forma de la cáscara del adenovirus.', { opaco: true, tresD: { giro: -12, alza: 18 } })),
    pregunta: {
      texto: 'Si hay un pentón en cada vértice del icosaedro, ¿cuántos pentones tiene la cáscara de un adenovirus?',
      opciones: [
        { id: 'c', texto: '12', correcta: true },
        { id: 'caras', texto: '20', error: 'GE-POLI8', siFuera: '20 son las caras del icosaedro. Los pentones van en los vértices, que son menos: en cada uno se juntan 5 caras.' },
        { id: 'aristas', texto: '30', error: 'GE-POLI1', siFuera: 'Hallaste bien las aristas: 20 · 3 ÷ 2 = 30. Pero los pentones van en los vértices: con Euler, 30 + 2 − 20.' },
        { id: 'sin5', texto: '60', error: 'GE-POLI3', siFuera: 'Contaste bien las esquinas de las 20 caras: 20 · 3 = 60. Pero en cada vértice se juntan 5 caras: cada vértice quedó contado 5 veces.' },
      ],
      porque: 'Hay un pentón por vértice. Las 20 caras triangulares tienen 60 esquinas y en cada vértice se juntan 5: 60 ÷ 5 = 12.',
    },
    fuente: '«Adenoviruses», en S. Baron (ed.), Medical Microbiology, 4.ª ed., cap. 67 (NCBI Bookshelf).',
  };

  const regIdea = {
    id: 'regulares',
    titulo: 'Los cinco poliedros regulares',
    pregunta: '¿Qué hace regular a un poliedro, y por qué hay solo cinco?',
    temas: ['Poliedros regulares'],
    pieza: GF,
    aprendizaje: 'Regular pide caras regulares iguales y el mismo número en cada vértice; como los ángulos de un vértice suman menos de 360°, hay cinco.',
    actividad: 'Juntar polígonos iguales alrededor de un vértice y ver cuándo cierran en punta.',
    lee: {
      tarjetas: [
        { titulo: 'Adornos de cartulina', texto: 'Para armar un adorno se recortan polígonos regulares iguales de cartulina: triángulos equiláteros, cuadrados o pentágonos. Se pegan lado con lado alrededor de una esquina y se doblan hasta cerrar una punta.',
          pieza: GF, dibujo: fig(vertFig(4, 3, 'Tres cuadrados de cartulina pegados lado con lado alrededor de una esquina, todavía planos sobre la mesa; entre el primero y el último queda un hueco.')) },
        { titulo: 'El ángulo de cada pieza', texto: 'En un polígono regular, todos los ángulos interiores miden lo mismo: 60° en el triángulo equilátero, 90° en el cuadrado, 108° en el pentágono y 120° en el hexágono.' },
        { titulo: '¿Y un sólido regular?', texto: 'Un polígono es regular cuando tiene todos sus lados iguales y todos sus ángulos iguales. De un sólido también se dice que es regular cuando es igual por todas partes. Después de jugar vas a decidir qué hay que pedirle.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a juntar piezas iguales alrededor de un vértice, planas sobre la mesa. Mira el hueco que queda entre la primera y la última: al doblar las piezas, ese hueco se cierra y se forma la punta.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GF,
      consigna: 'Piezas de cartulina iguales alrededor de un vértice, planas sobre la mesa. Cambia la pieza y cuántas se juntan.',
      mision: { texto: 'Deja un hueco de exactamente 36° alrededor del vértice.', logrado: v => 360 - v.m * INT(+v.n) === 36,
        bien: 'Listo: tres pentágonos suman 324° y dejan 36° para doblar.' },
      voz: 'Mira cuánto suman los ángulos alrededor del vértice.',
      leyenda: [
        { s: dI('m'), t: 'cuántas piezas se juntan en el vértice' },
        { s: dH('—'), t: 'los dos bordes que se unen al doblar' },
      ],
      controles: [
        { id: 'n', etiqueta: 'pieza', opciones: [{ valor: 3, texto: 'triángulo' }, { valor: 4, texto: 'cuadrado' }, { valor: 5, texto: 'pentágono' }, { valor: 6, texto: 'hexágono' }] },
        { id: 'm', etiqueta: 'm, piezas en el vértice', min: 3, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: vertFig(+v.n, v.m), estado: {} }),
      lectura: v => { const b = INT(+v.n), s = v.m * b; return [junto([dI(`${v.m}`), ` · ${b}° = `, dH(`${s}°`)]), SEP, s < 360 ? junto(`hueco de ${360 - s}°`) : s === 360 ? 'sin hueco' : junto(`se pasan por ${s - 360}°`)]; },
      minimo: 5,
    },
    predice: {
      pregunta: PRED3,
      datos: ['Por fuera quedan 6 caras: todas son triángulos equiláteros iguales.', 'El sólido que resulta no tiene huecos ni partes hundidas.'],
      voz: 'Mira las caras, y mira también los vértices.',
      opciones: [
        { id: 'c', texto: 'No: en unos vértices se juntan 3 caras y en otros, 4', correcta: true },
        { id: 'caras', texto: 'Sí: todas sus caras son triángulos equiláteros iguales', error: 'GE-POLI6', siFuera: 'Es cierto: las 6 caras son iguales y regulares. Pero regular también pide lo mismo en cada vértice, y aquí en dos vértices se juntan 3 caras y en los otros tres, 4.' },
        { id: 'convexo', texto: 'Sí: es convexo y todas sus aristas miden lo mismo', error: 'GE-POLI6', siFuera: 'Es cierto que es convexo y que sus aristas son iguales. Pero eso no basta: en dos vértices se juntan 3 caras y en los otros tres, 4.' },
        { id: 'union', texto: 'No: un sólido armado pegando otros dos nunca es regular', error: 'GE-POLI6', siFuera: 'Acertaste en que no es regular, pero no por estar pegado: dos pirámides de base cuadrada con caras equiláteras arman uno que sí lo es. Falla porque sus vértices no son todos iguales.' },
      ],
      dibujo: fig(dosFig('Dos pirámides de caras triangulares iguales pegadas por una cara: el sólido tiene 5 vértices, una punta arriba, otra abajo y tres en el medio.')),
      revelar: fig(dosFig('El mismo sólido: en la punta de arriba y en la de abajo se juntan 3 caras; en cada uno de los tres vértices del medio, 4.', true), { corte: 2 }),
      coincide: 'Coincide: en las dos puntas se juntan 3 caras y en los vértices del medio, 4.',
      noCoincide: 'Revisemos: en las dos puntas se juntan 3 caras; en los tres vértices del medio, 4. No pasa lo mismo en todos.',
    },
    mira: {
      haz: ['Cuenta las caras en las puntas', 'Cuenta las caras en el medio', 'Extiende las caras de un vértice', 'Dobla 3, 4 y 5 triángulos', 'Prueba con las demás piezas'],
      busca: { 5: { pregunta: '¿Qué pasa si juntas 6 triángulos en un vértice?', opciones: [{ id: 'plano', texto: 'Quedan planos', si: true }, { id: 'punta', texto: 'Doblan en punta', no: '6 · 60° son 360°, la vuelta entera: no queda ningún hueco para doblar.' }] } },
      pieza: GF,
      datos: dosFig('El sólido de las dos pirámides pegadas: las puntas, en turquesa, juntan 3 caras; los tres vértices del medio, con un punto sin color, juntan 4.', true),
      voz: 'Vértice por vértice.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Sus 6 caras son triángulos equiláteros iguales, y es convexo. Hasta ahí, todo parejo.' },
        { estado: { corte: 1 }, texto: 'En la punta de arriba y en la de abajo se juntan 3 caras.' },
        { estado: { corte: 2 }, texto: 'En cada uno de los tres vértices del medio se juntan 4 caras. No pasa lo mismo en todos los vértices: el sólido no es regular.' },
        { estado: { corte: 2 }, texto: 'Un poliedro regular pide caras regulares iguales y el mismo número de caras en cada vértice. Además, los ángulos de un vértice suman menos de 360°: si no, no queda hueco para doblar.' },
        { estado: { corte: 2 }, texto: 'Con triángulos equiláteros pueden juntarse 3, 4 o 5 en cada vértice. Con 6 ya suman 360°.', ecuacion: junto(['3 · 60° = 180°', SEP, '4 · 60° = 240°', SEP, '5 · 60° = 300°']) },
        { estado: { corte: 2 }, texto: 'Con cuadrados o con pentágonos solo pueden juntarse 3. Tres hexágonos ya suman 360°. Quedan cinco casos, y los cinco se pueden armar.', ecuacion: junto(['3 · 90° = 270°', SEP, '3 · 108° = 324°', SEP, '3 · 120° = 360°']) },
      ],
    },
    regla: {
      texto: 'Un poliedro regular tiene por caras polígonos regulares iguales, y en cada vértice se junta el mismo número de caras. Los ángulos que se juntan en un vértice suman menos de 360°. Por eso hay solo cinco. Aquí n es el número de lados de cada cara y m, el de caras por vértice.',
      ecuacion: NOMS.flatMap((nom, k) => [...(k ? ['   '] : []), { llave: junto(['n = ', `${REG[nom].n}`, ', ', dI('m'), ` = ${REG[nom].m}`]), nota: `${nom === 'hexaedro' ? 'hexaedro o cubo' : nom}: ${REG[nom].C} caras` }]),
      condicion: 'las caras son polígonos regulares iguales y en todos los vértices se junta el mismo número de caras. Con caras iguales y vértices distintos, como al pegar dos tetraedros, no es regular.',
      voz: 'Caras iguales y vértices iguales: las dos cosas.',
      dibujo: fig(cincoFig),
    },
    mundo: MUNDO_REG,
    resuelve: { pieza: GF, generar: resuelveReg },
    ahoraTu: {
      pieza: GF,
      voz: 'El nombre te dice las caras; lo demás se calcula.',
      generar(s) { return conCuatro([casoNombre3, casoSuma3, casoCabe3, casoNM3, casoConj3][s % 5], azar(s + 7), firmasDe(EJ3, [PRED3])); },
    },
  };

  // ======================= Idea 4: diagonales y alturas =======================
  // Cambia: la arista de la caja · Permanece: la varilla sobre la diagonal del fondo, 1,41 veces la arista · Progresa:
  // de la diagonal de una cara a la del cubo y a la altura del tetraedro · Se reserva: la diagonal del cubo (el juego
  // solo muestra la de una cara) · Debe verse: el triángulo rectángulo que el sólido esconde.
  const R2 = Math.SQRT2, R3 = Math.sqrt(3), R6 = Math.sqrt(6);
  const rz = (k, n) => (k === 1 ? `√${n}` : `${f(k)}√${n}`);   // 6√3, √6 (nunca «1√6»)
  const D_PIT = 'Teorema de Pitágoras: en un triángulo rectángulo, hipotenusa² = cateto² + cateto².';
  const D_CUBO4 = 'Cubo de arista a: diagonal de una cara, d = a√2; diagonal del cubo, D = a√3.';
  const D_TETRA = 'Tetraedro regular de arista a: altura, h = a√6/3.';
  const D_RAICES = '√2 ≈ 1,41 y √3 ≈ 1,73.';
  const D_CENTRO = 'El centro de un cubo es el punto medio de cada una de sus diagonales.';
  // El cubo con sus medidas. Vértices: P1 abajo al frente, a la izquierda; P3 arriba, sobre P1; P4 abajo al fondo, a la
  // derecha (P1–P4: diagonal del fondo; P1–P3: una arista vertical; P3–P4: la diagonal del cubo). o.a, o.d, o.D: el
  // rótulo de cada trazo (o nada). Auditoría (10 dic): la diagonal del cubo iba de P1 a P6 y, con esta vista, pasaba casi
  // por un vértice del frente; parecía dos diagonales de cara. De P3 a P4 ningún vértice le queda cerca
  // (poliedros.test.js).
  const GIRO_TET = 80, A_ROT = [-1.3, 0, 1.3], D_ROT = [0.1, -0.75, 0.1], DD_ROT = [0.05, 0.1, 0.75];
  function cuboMed(alt, o = {}) {
    const k = o.k || 1, P = CUBO.map(p => p.map(x => x * k)), seg = [], rot = [];
    const R = (p, texto, color, desde, ancla) => rot.push({ x: p[0] * k, y: p[1] * k, z: p[2] * k, texto, color, desde, ancla });
    if (o.a !== undefined) { seg.push({ de: 'P1', a: 'P3', color: 'o', grosor: 'variable', desde: o.desdeA }); if (o.a) R(A_ROT, o.a, 'o', o.desdeA, 'end'); }
    if (o.d !== undefined) { seg.push({ de: 'P1', a: 'P4', color: 'i', grosor: 'variable', discontinua: true, desde: o.desdeD }); if (o.d) R(D_ROT, o.d, 'i', o.desdeD); }
    if (o.D !== undefined) { seg.push({ de: 'P3', a: 'P4', color: 'f', grosor: 'variable', discontinua: true, desde: o.desdeD2 }); if (o.D) R(o.D.length > 3 ? [-0.3, 2.05, 0] : DD_ROT, o.D, 'f', o.desdeD2); }
    return solidoFig(P, alt, { opaco: true, vista: o.vista, mas: { segmentos: seg, rotulos: rot } });
  }
  // El tetraedro regular con su altura. P2: un vértice de la base, a la derecha; P3: la punta; G: el centro de la base.
  // La base va girada para que ninguna arista tape la altura. Va opaco: la altura y el tramo del centro al vértice,
  // que quedan adentro, van con línea discontinua.
  const TET_L = 2.7, TET = (() => { const R = TET_L / R3, y0 = -1.1; return [...regular(3, R, y0, GIRO_TET), [0, y0 + TET_L * R6 / 3, 0]]; })();
  // El envase de «En el mundo» no lleva la altura: se gira para que se vean dos caras (con el giro de los otros dibujos,
  // elegido para que la arista de adelante no tape la altura, parecía un triángulo plano).
  const GIRO_MUNDO = 57, TET_MUNDO = (() => { const R = TET_L / R3, y0 = -1.1; return [...regular(3, R, y0, GIRO_MUNDO), [0, y0 + TET_L * R6 / 3, 0]]; })();
  function tetraMed(alt, o = {}) {
    const G0 = [0, TET[0][1], 0], B = TET[2], T3 = TET[3], g = U.rad(TD.giro), der = k => [k * Math.cos(g), 0, k * Math.sin(g)];
    const d = solidoFig(TET, alt, { opaco: true, mas: { puntos: [pt('G', G0, { hueco: true })], segmentos: [], rotulos: [] } });
    const R = (p, texto, color, ancla) => d.rotulos.push({ x: p[0], y: p[1], z: p[2], texto, color, ancla });
    const mas = (p, q) => p.map((x, i) => x + q[i]);
    if (o.a !== undefined) { d.segmentos.push({ de: 'P2', a: 'P3', color: 'o', grosor: 'variable' }); if (o.a) R(mas(mas(U.medio(B, T3), der(0.22)), [0, 0.12, 0]), o.a, 'o', 'start'); }
    if (o.r !== undefined) { d.segmentos.push({ de: 'G', a: 'P2', grosor: 'variable', discontinua: true }); if (o.r) R(mas(U.medio(G0, B), [0, -0.85, 0]), o.r); } // en tinta: el turquesa es d
    if (o.h !== undefined) { d.segmentos.push({ de: 'G', a: 'P3', color: 'f', grosor: 'variable', discontinua: true }); if (o.h) R(mas(mas(U.medio(G0, T3), der(0.16)), [0, -0.2, 0]), o.h, 'f', 'start'); }
    if (o.sinCentro) d.puntos = d.puntos.filter(q => q.id !== 'G');
    return d;
  }
  const cajaJuego = v => cuboMed(`Una caja con forma de cubo de ${v.a} cm de arista; una varilla va por el fondo, de una esquina a la opuesta.`, { k: v.a / 12 * 1.2, a: 'a', d: 'd', vista: { x: [-2, 2], y: [-1.95, 1.95] } });
  const PRED4 = 'Una caja con forma de cubo mide 10 cm de arista por dentro. ¿Cabe dentro, sin doblarse, una varilla recta de 17 cm?';
  // «Mira»: el cubo de la predicción (hasta el paso 4) y, en el último paso, el tetraedro regular.
  const miraMed = (() => {
    const d = cuboMed('La caja de 10 cm de arista: la diagonal del cubo, D, en violeta; debajo, la diagonal del fondo, d, en turquesa; y una arista vertical, en naranja. En el último paso, un tetraedro regular con su altura h.', { a: '10 cm', d: 'd', D: 'D', desdeA: 1, desdeD: 1 });
    for (const k of ['puntos', 'solidos', 'segmentos', 'rotulos']) d[k].forEach(e => { e.hasta = 4; });
    const t = tetraMed('', { a: 'a', r: 'a√3/3', h: 'h' });
    t.puntos.forEach(q => d.puntos.push(Object.assign({}, q, { id: 'T' + q.id, desde: 5 })));
    t.solidos.forEach(s => d.solidos.push({ caras: s.caras.map(c => c.map(i => 'T' + i)), desde: 5 }));
    t.segmentos.forEach(s => d.segmentos.push(Object.assign({}, s, { de: 'T' + s.de, a: 'T' + s.a, desde: 5 })));
    t.rotulos.forEach(s => d.rotulos.push(Object.assign({}, s, { desde: 5 })));
    return d;
  })();
  // El dibujo de la regla: el cubo con d y D, y el tetraedro con h, lado a lado.
  const reglaMed = (() => {
    const g = U.rad(TD.giro), mover = (P, dx, k) => P.map(p => [p[0] * k + dx * Math.cos(g), p[1] * k, p[2] * k + dx * Math.sin(g)]);
    const kc = 0.85, kt = 0.8, xc = -1.85, xt = 1.9;
    const c = cuboMed('', { a: 'a', d: 'd', D: 'D' }), t = tetraMed('', { a: 'a', h: 'h' });
    const d = { alt: 'A la izquierda, un cubo con una arista a, la diagonal de una cara d y la diagonal del cubo D. A la derecha, un tetraedro regular de arista a con su altura h.',
      tresD: TD, vista: { x: [-3.6, 3.6], y: [-1.9, 1.9] }, puntos: [], solidos: [], segmentos: [], rotulos: [] };
    for (const [f0, pre, k, dx] of [[c, 'K', kc, xc], [t, 'T', kt, xt]]) {
      f0.puntos.forEach(q => { const [x, y, z] = mover([[q.x, q.y, q.z]], dx, k)[0]; d.puntos.push(Object.assign({}, q, { id: pre + q.id, x, y, z })); });
      f0.solidos.forEach(s => d.solidos.push({ caras: s.caras.map(ca => ca.map(i => pre + i)) }));
      f0.segmentos.forEach(s => d.segmentos.push(Object.assign({}, s, { de: pre + s.de, a: pre + s.a })));
      f0.rotulos.forEach(s => { const [x, y, z] = mover([[s.x, s.y, s.z]], dx, k)[0]; d.rotulos.push(Object.assign({}, s, { x, y, z })); });
    }
    return d;
  })();

  // Ejemplos de la idea 4. Cuentas rehechas en poliedros.test.js con coordenadas: cada longitud es la distancia entre
  // dos puntos de un cubo o de un tetraedro regular armado aparte.
  const EJ4 = [];
  EJ4.push({ nivel: 1, titulo: 'La diagonal de una cara',
    figura: fig(cuboMed('Un dado con forma de cubo: una arista de 2 cm y, en la cara de abajo, su diagonal marcada con un signo de pregunta.', { a: '2 cm', d: '?' })),
    enunciado: 'Un dado tiene forma de cubo de 2 cm de arista. ¿Cuánto mide la diagonal de una de sus caras?',
    datos: [D_CUBO4],
    solucion: [{ texto: 'Se pide la diagonal de una cara, d, con a = 2 cm:', ecuacion: junto([dI('d'), ' = ', dO('2'), '√2 ≈ ', dI('2,83 cm')]) }],
    respuesta: [dI('2√2 cm'), ', unos 2,83 cm'] });
  EJ4.push({ nivel: 1, titulo: 'De un vértice al opuesto',
    figura: fig(cuboMed('Una caja con forma de cubo: una arista de 6 cm y la diagonal del cubo, de un vértice al opuesto, marcada con un signo de pregunta.', { a: '6 cm', D: '?' })),
    enunciado: 'Una caja tiene forma de cubo de 6 cm de arista. ¿Cuánto mide la diagonal del cubo?',
    datos: [D_CUBO4],
    solucion: [{ texto: 'Se pide la diagonal del cubo, D, con a = 6 cm:', ecuacion: junto([dF('D'), ' = ', dO('6'), '√3 ≈ ', dF('10,39 cm')]) }],
    respuesta: [dF('6√3 cm'), ', unos 10,39 cm'] });
  EJ4.push({ nivel: 1, titulo: 'La altura de un tetraedro',
    figura: fig(tetraMed('Un tetraedro regular: una arista de 3 cm y su altura, de la punta al centro de la base, marcada con un signo de pregunta.', { a: '3 cm', h: '?' })),
    enunciado: 'Un adorno tiene forma de tetraedro regular de 3 cm de arista. ¿Cuánto mide su altura?',
    datos: [D_TETRA],
    solucion: [{ texto: 'Con a = 3 cm:', ecuacion: junto([dF('h'), ' = ', { frac: [[dO('3'), '√6'], '3'] }, ' = ', dF('√6 cm')]) },
      { texto: 'Son unos 2,45 cm: menos que la arista, porque las aristas suben inclinadas.' }],
    respuesta: [dF('√6 cm'), ', unos 2,45 cm'] });
  EJ4.push({ nivel: 1, titulo: 'Tres largos en un cubo',
    enunciado: 'En un cubo de 5 cm de arista, ¿cuál es mayor: la arista, la diagonal de una cara o la diagonal del cubo?',
    datos: [D_CUBO4, D_RAICES],
    solucion: [{ texto: 'Los tres con a = 5 cm:', ecuacion: junto(['a = 5 cm', SEP, 'd = 5√2 ≈ 7,07 cm', SEP, 'D = 5√3 ≈ 8,66 cm']) },
      { texto: 'Como √3 es mayor que √2, y √2 es mayor que 1, la diagonal del cubo es siempre la más larga.' }],
    respuesta: 'La diagonal del cubo.' });
  EJ4.push({ nivel: 1, titulo: 'Con el teorema de Pitágoras',
    figura: fig(cuboMed('Un cubo de 4 cm de arista con la diagonal de su cara de abajo marcada con un signo de pregunta.', { a: '4 cm', d: '?' })),
    enunciado: 'Sin usar la fórmula, halla la diagonal de una cara de un cubo de 4 cm de arista.',
    datos: [D_PIT],
    solucion: [{ texto: 'La diagonal parte la cara cuadrada en dos triángulos rectángulos. Sus catetos son dos aristas de 4 cm y la diagonal es la hipotenusa.', ecuacion: junto(['d² = 4² + 4² = 32', FL, dI('d'), ' = √32 = ', dI('4√2 cm')]) }],
    respuesta: [dI('4√2 cm'), ', unos 5,66 cm'] });
  EJ4.push({ nivel: 2, titulo: 'De una diagonal a la otra',
    enunciado: 'La diagonal de un cubo mide 5√3 cm. ¿Cuánto mide la diagonal de una de sus caras?',
    datos: [D_CUBO4],
    solucion: [{ texto: 'Primero la arista, con la diagonal del cubo:', ecuacion: junto(['a√3 = 5√3', FL, dO('a'), ' = 5 cm']) },
      { texto: 'Con la arista, la diagonal de una cara:', ecuacion: junto([dI('d'), ' = ', dO('5'), '√2 cm']) }],
    respuesta: [dI('5√2 cm'), ', unos 7,07 cm'] });
  EJ4.push({ nivel: 2, titulo: 'Una caja para el pincel',
    enunciado: 'Una caja con forma de cubo mide 12 cm de arista por dentro. ¿Cabe en ella, sin doblarse, un pincel de 20 cm?',
    datos: [D_CUBO4, D_RAICES],
    solucion: [{ texto: 'El lugar más largo de la caja es la diagonal del cubo:', ecuacion: junto([dF('D'), ' = ', dO('12'), '√3 ≈ 12 · 1,73 ≈ ', dF('20,8 cm')]) },
      { texto: 'Como 20,8 cm es más que 20 cm, el pincel cabe de un vértice al vértice opuesto. Sobre el fondo no cabría: su diagonal mide unos 17 cm.' }],
    respuesta: 'Sí: la diagonal del cubo mide unos 20,8 cm.' });
  EJ4.push({ nivel: 2, titulo: 'Una diagonal sin raíz',
    enunciado: 'La diagonal de una cara de un cubo mide 8 cm. ¿Cuánto mide la diagonal del cubo?',
    datos: [D_CUBO4, 'Para quitar la raíz de un denominador se multiplican el numerador y el denominador por esa raíz: √2 · √2 = 2.'],
    solucion: [{ texto: 'Primero la arista:', ecuacion: junto(['a√2 = 8', FL, dO('a'), ' = ', { frac: ['8', '√2'] }, ' = ', { frac: ['8√2', '2'] }, ' = 4√2 cm']) },
      { texto: 'Después la diagonal del cubo; las dos raíces se multiplican entre sí:', ecuacion: junto([dF('D'), ' = 4√2 · √3 = ', dF('4√6 cm')]) }],
    respuesta: [dF('4√6 cm'), ', unos 9,8 cm'] });
  EJ4.push({ nivel: 2, titulo: 'La altura, paso a paso',
    figura: fig(tetraMed('Un tetraedro regular de 6 cm de arista: la altura va de la punta al centro de la base; del centro a un vértice de la base hay 2√3 cm.', { a: '6 cm', r: '2√3 cm', h: '?' })),
    enunciado: 'Sin usar la fórmula de la altura, halla la altura de un tetraedro regular de 6 cm de arista.',
    datos: [D_PIT, 'En un triángulo equilátero de lado a, el centro está a una distancia a√3/3 de cada vértice.'],
    solucion: [{ texto: 'La altura cae en el centro de la base, que está a 6√3/3 = 2√3 cm de cada vértice de la base.' },
      { texto: 'La altura, ese tramo y una arista forman un triángulo rectángulo; la arista es la hipotenusa.', ecuacion: junto(['h² = 6² − (2√3)² = 36 − 12 = 24', FL, dF('h'), ' = √24 = ', dF('2√6 cm')]) }],
    respuesta: [dF('2√6 cm'), ', unos 4,9 cm'] });
  EJ4.push({ nivel: 2, titulo: 'El octaedro por dentro',
    figura: fig(solidoFig(SOLIDOS.octaedro(), 'Un octaedro regular: cuatro de sus vértices forman un cuadrado en el medio; los otros dos son las puntas.', { vertices: true })),
    enunciado: 'En un octaedro regular de 5 cm de arista, ¿qué distancia hay entre dos vértices opuestos?',
    datos: ['En un octaedro regular, cuatro vértices forman un cuadrado, y sus lados son aristas.', 'Diagonal de un cuadrado de lado a: a√2.'],
    solucion: [{ texto: 'Dos vértices opuestos del octaedro son esquinas opuestas de un cuadrado de 5 cm de lado: su distancia es la diagonal de ese cuadrado.', ecuacion: junto(['5√2 ≈ ', dF('7,07 cm')]) }],
    respuesta: [dF('5√2 cm'), ', unos 7,07 cm'] });
  EJ4.push({ nivel: 3, titulo: 'De la diagonal al área',
    enunciado: 'La diagonal de un cubo mide 6 cm. ¿Cuál es el área de una de sus caras?',
    datos: [D_CUBO4, 'Área de un cuadrado de lado a: a².'],
    alternativas: ['36 cm²', '18 cm²', '12 cm²', '72 cm²'],
    solucion: [{ texto: 'De la diagonal del cubo sale la arista, elevando al cuadrado:', ecuacion: junto(['a√3 = 6', FL, '3a² = 36', FL, 'a² = ', dO('12 cm²')]) },
      { texto: 'a² ya es el área de una cara. 36 cm² toma los 6 cm como arista; 18 cm² usa la fórmula de la diagonal de una cara; 72 cm² es el área de las 6 caras.' }],
    respuesta: [dO('12 cm²')] });
  EJ4.push({ nivel: 3, titulo: 'De la altura a las aristas',
    enunciado: 'La altura de un tetraedro regular mide 2√6 cm. ¿Cuánto suman las longitudes de todas sus aristas?',
    datos: [D_TETRA, 'Un tetraedro tiene 6 aristas.'],
    solucion: [{ texto: 'Primero la arista:', ecuacion: junto([{ frac: ['a√6', '3'] }, ' = 2√6', FL, dO('a'), ' = 6 cm']) },
      { texto: 'Las 6 aristas miden lo mismo:', ecuacion: junto(['6 · 6 = ', dO('36 cm')]) }],
    respuesta: [dO('36 cm')] });
  EJ4.push({ nivel: 3, titulo: 'El centro del cubo',
    enunciado: 'En un cubo de 4 cm de arista, ¿qué distancia hay de un vértice al centro del cubo?',
    datos: [D_CUBO4, D_CENTRO],
    alternativas: ['2 cm', '2√2 cm', '4√3 cm', '2√3 cm', '4 cm'],
    solucion: [{ texto: 'El centro está en la mitad de la diagonal del cubo:', ecuacion: junto([dF('D'), ' = 4√3 cm', FL, '4√3 ÷ 2 = ', dF('2√3 cm')]) },
      { texto: '2 cm es media arista; 2√2 cm, la distancia al centro de una cara; 4√3 cm, la diagonal entera; 4 cm, la arista.' }],
    respuesta: [dF('2√3 cm'), ', unos 3,46 cm'] });
  // Los centros de dos caras vecinas (la de arriba y la del frente), unidos por el punto medio de la arista común.
  const centrosFig = (() => {
    const d = solidoFig(CUBO, 'Un cubo de 6 cm de arista con los centros de la cara de arriba y de la del frente marcados; cada uno se une con el punto medio de la arista que comparten, y la distancia entre los centros va con un signo de pregunta.', { opaco: true });
    const h = 1.1;
    d.puntos.push(pt('Ct', [0, h, 0]), pt('Cf', [0, 0, h]), pt('M', [0, h, h], { sinPunto: true }));
    d.segmentos = [{ de: 'P1', a: 'P3', color: 'o', grosor: 'variable' }, { de: 'Ct', a: 'M' }, { de: 'Cf', a: 'M' }, { de: 'Ct', a: 'Cf', color: 'f', grosor: 'variable', discontinua: true }];
    d.rotulos = [{ x: A_ROT[0], y: A_ROT[1], z: A_ROT[2], texto: '6 cm', color: 'o', ancla: 'end' }, { x: 0.25, y: 0.35, z: 0.35, texto: '?', color: 'f' }];
    return d;
  })();
  EJ4.push({ nivel: 3, titulo: 'Entre dos caras vecinas',
    enunciado: 'En un cubo de 6 cm de arista, ¿qué distancia hay entre los centros de dos caras vecinas?',
    figura: fig(centrosFig),
    datos: [D_PIT, 'El centro de una cara cuadrada está a media arista de cada uno de sus lados.', 'Dos caras vecinas de un cubo son perpendiculares.'],
    solucion: [{ texto: 'Desde el punto medio de la arista que comparten las dos caras, cada centro está a 3 cm. Como las caras son perpendiculares, esos dos tramos forman un ángulo recto.', ecuacion: junto(['3² + 3² = 18', FL, '√18 = ', dF('3√2 cm')]) }],
    respuesta: [dF('3√2 cm'), ', unos 4,24 cm'] });
  EJ4.push({ nivel: 3, titulo: 'Un tetraedro dentro del cubo',
    enunciado: 'Cuatro vértices de un cubo de 3 cm de arista, tomados salteados, son los vértices de un tetraedro regular. ¿Cuánto mide la altura de ese tetraedro?',
    datos: [D_CUBO4, D_TETRA],
    alternativas: ['2√3 cm', '√6 cm', '3√2 cm', '3√3 cm'],
    solucion: [{ texto: 'Cada arista del tetraedro une dos vértices opuestos de una cara del cubo: es una diagonal de cara.', ecuacion: junto('3√2 cm') },
      { texto: 'Con esa arista, la altura; las raíces se multiplican y el resultado se simplifica:', ecuacion: junto([dF('h'), ' = 3√2 · √6 ÷ 3 = √12 = ', dF('2√3 cm')]) },
      { texto: '√6 cm usa los 3 cm del cubo como arista del tetraedro; 3√2 cm es esa arista y 3√3 cm, la diagonal del cubo.' }],
    respuesta: [dF('2√3 cm'), ', unos 3,46 cm'] });

  // «Ahora tú» de la idea 4. Tipos: una diagonal desde la arista, de una medida a otra, la altura del tetraedro, la
  // varilla más larga que cabe (examen) y la distancia al centro.
  const cm = t => `${t} cm`;
  function casoDiag4(r) {
    const a = r.de([3, 5, 7, 8, 9, 11, 13, 15]), e = r.de(['d', 'D']), obj = r.de(['Una caja', 'Un dado', 'Una caja de cartón', 'Un bloque de madera']);
    const malos = e === 'D' ? [
      { id: 'cara', valor: a * R2, texto: cm(rz(a, 2)), error: 'GE-POLI9', siFuera: `${rz(a, 2)} cm es la diagonal de una cara. La del cubo cruza por dentro, de un vértice al opuesto, y es más larga.` },
      { id: 'suma', valor: 2 * a, texto: cm(2 * a), error: 'GE11', siFuera: `Sumaste dos aristas: ${a} + ${a} = ${2 * a}. Una diagonal es una hipotenusa: se suman los cuadrados, no los lados.` },
      { id: 'tres', valor: 3 * a, texto: cm(3 * a), error: 'GE11', siFuera: `Multiplicaste la arista por 3. Bajo la raíz hay un 3, pero la diagonal es ${a}√3, no ${a} · 3.` },
      { id: 'arista', valor: a, texto: cm(a), error: 'GE-POLI9', siFuera: `${a} cm es la arista. La diagonal del cubo es más larga: la arista por √3.` },
    ] : [
      { id: 'cubo', valor: a * R3, texto: cm(rz(a, 3)), error: 'GE-POLI9', siFuera: `${rz(a, 3)} cm es la diagonal del cubo, la que cruza por dentro. La de una cara es más corta.` },
      { id: 'suma', valor: 2 * a, texto: cm(2 * a), error: 'GE11', siFuera: `Sumaste dos aristas: ${a} + ${a} = ${2 * a}. Una diagonal es una hipotenusa: se suman los cuadrados, no los lados.` },
      { id: 'sinraiz', valor: 2 * a * a, texto: cm(2 * a * a), error: 'GE11', siFuera: `Hallaste bien d² = ${2 * a * a}. Falta sacar la raíz cuadrada.` },
      { id: 'arista', valor: a, texto: cm(a), error: 'GE-POLI9', siFuera: `${a} cm es la arista. La diagonal de una cara es más larga: la arista por √2.` },
    ];
    return { pregunta: `${obj} tiene forma de cubo de ${a} cm de arista. ¿Cuánto mide ${e === 'D' ? 'la diagonal del cubo' : 'la diagonal de una de sus caras'}?`,
      datos: [D_CUBO4],
      opciones: ops({ valor: e === 'D' ? a * R3 : a * R2, texto: cm(rz(a, e === 'D' ? 3 : 2)) }, malos),
      solucion: { texto: e === 'D' ? 'Se pide la diagonal que cruza el cubo por dentro:' : 'Se pide la diagonal de una cara cuadrada:', ecuacion: junto([e === 'D' ? dF('D') : dI('d'), ' = ', dO(`${a}`), e === 'D' ? '√3 cm' : '√2 cm']) } };
  }
  function casoInv4(r) {
    const k = r.de([2, 3, 4, 6, 7, 9, 10, 12]), t = r.de(['Dd', 'dD', 'Da', 'ds']);
    const P = {
      Dd: { q: `La diagonal de un cubo mide ${rz(k, 3)} cm. ¿Cuánto mide la diagonal de una de sus caras?`, c: { valor: k * R2, texto: cm(rz(k, 2)) }, ec: [`a√3 = ${rz(k, 3)}`, FL, dO('a'), ` = ${k} cm`, FL, dI('d'), ' = ', dI(`${rz(k, 2)} cm`)],
        m: [{ id: 'arista', valor: k, texto: cm(k), error: 'GE-POLI9', siFuera: `Hallaste bien la arista, ${k} cm. Falta el segundo paso: la diagonal de una cara es la arista por √2.` },
          { id: 'seis', valor: k * R6, texto: cm(rz(k, 6)), error: 'GE-POLI9', siFuera: `Multiplicaste ${rz(k, 3)} por √2, como si ${rz(k, 3)} fuera la arista. Primero se halla la arista: ${k} cm.` },
          { id: 'igual', valor: k * R3, texto: cm(rz(k, 3)), error: 'GE-POLI9', siFuera: 'Las dos diagonales no miden lo mismo: la del cubo cruza por dentro y es más larga que la de una cara.' },
          { id: 'doble', valor: 2 * k, texto: cm(2 * k), error: 'GE11', siFuera: `Hallaste bien la arista, ${k} cm, pero sumaste dos aristas. La diagonal de una cara es una hipotenusa: ${k}√2.` }] },
      dD: { q: `La diagonal de una cara de un cubo mide ${rz(k, 2)} cm. ¿Cuánto mide la diagonal del cubo?`, c: { valor: k * R3, texto: cm(rz(k, 3)) }, ec: [`a√2 = ${rz(k, 2)}`, FL, dO('a'), ` = ${k} cm`, FL, dF('D'), ' = ', dF(`${rz(k, 3)} cm`)],
        m: [{ id: 'arista', valor: k, texto: cm(k), error: 'GE-POLI9', siFuera: `Hallaste bien la arista, ${k} cm. Falta el segundo paso: la diagonal del cubo es la arista por √3.` },
          { id: 'seis', valor: k * R6, texto: cm(rz(k, 6)), error: 'GE-POLI9', siFuera: `Multiplicaste ${rz(k, 2)} por √3, como si ${rz(k, 2)} fuera la arista. Primero se halla la arista: ${k} cm.` },
          { id: 'igual', valor: k * R2, texto: cm(rz(k, 2)), error: 'GE-POLI9', siFuera: 'Las dos diagonales no miden lo mismo: la del cubo cruza por dentro y es más larga que la de una cara.' },
          { id: 'triple', valor: 3 * k, texto: cm(3 * k), error: 'GE11', siFuera: `Hallaste bien la arista, ${k} cm, pero la multiplicaste por 3. La diagonal del cubo es ${k}√3.` }] },
      Da: { q: `La diagonal de un cubo mide ${rz(k, 3)} cm. ¿Cuánto suman las longitudes de sus 12 aristas?`, c: { valor: 12 * k, texto: cm(12 * k) }, ec: [`a√3 = ${rz(k, 3)}`, FL, dO('a'), ` = ${k} cm`, FL, `12 · ${k} = `, dO(`${12 * k} cm`)],
        m: [{ id: 'arista', valor: k, texto: cm(k), error: 'GE-POLI1', siFuera: `Hallaste bien la arista, ${k} cm. Falta sumar las 12.` },
          { id: 'seis', valor: 6 * k, texto: cm(6 * k), error: 'GE-POLI1', siFuera: `Multiplicaste por 6, el número de caras. El cubo tiene 12 aristas: 12 · ${k}.` },
          { id: 'ocho', valor: 8 * k, texto: cm(8 * k), error: 'GE-POLI1', siFuera: `Multiplicaste por 8, el número de vértices. El cubo tiene 12 aristas: 12 · ${k}.` },
          { id: 'raiz', valor: 12 * k * R3, texto: cm(rz(12 * k, 3)), error: 'GE-POLI9', siFuera: `Multiplicaste por 12 la diagonal, no la arista. Primero se halla la arista: ${k} cm.` }] },
      ds: { q: `La diagonal de una cara de un cubo mide ${rz(k, 2)} cm. ¿Cuánto suman las longitudes de sus 12 aristas?`, c: { valor: 12 * k, texto: cm(12 * k) }, ec: [`a√2 = ${rz(k, 2)}`, FL, dO('a'), ` = ${k} cm`, FL, `12 · ${k} = `, dO(`${12 * k} cm`)],
        m: [{ id: 'arista', valor: k, texto: cm(k), error: 'GE-POLI1', siFuera: `Hallaste bien la arista, ${k} cm. Falta sumar las 12.` },
          { id: 'seis', valor: 6 * k, texto: cm(6 * k), error: 'GE-POLI1', siFuera: `Multiplicaste por 6, el número de caras. El cubo tiene 12 aristas: 12 · ${k}.` },
          { id: 'ocho', valor: 8 * k, texto: cm(8 * k), error: 'GE-POLI1', siFuera: `Multiplicaste por 8, el número de vértices. El cubo tiene 12 aristas: 12 · ${k}.` },
          { id: 'raiz', valor: 12 * k * R2, texto: cm(rz(12 * k, 2)), error: 'GE-POLI9', siFuera: `Multiplicaste por 12 la diagonal, no la arista. Primero se halla la arista: ${k} cm.` }] },
    }[t];
    return { pregunta: P.q, datos: [D_CUBO4], opciones: ops(P.c, P.m), solucion: { texto: 'Primero la arista y, con ella, lo que piden:', ecuacion: junto(P.ec) } };
  }
  function casoTetra4(r) {
    // No repite los ejemplos (3 cm y 6 cm) ni el envase de «En el mundo» (9 cm).
    const k = r.de([4, 5, 7, 8, 10]), a = 3 * k, inv = r() < 0.4;
    if (inv) return { pregunta: `La altura de un tetraedro regular mide ${rz(k, 6)} cm. ¿Cuánto mide su arista?`,
      datos: [D_TETRA],
      opciones: ops({ valor: a, texto: cm(a) }, [
        { id: 'igual', valor: k * R6, texto: cm(rz(k, 6)), error: 'GE-POLI10', siFuera: 'La altura y la arista no miden lo mismo: la arista sube inclinada y es más larga.' },
        { id: 'k', valor: k, texto: cm(k), error: 'GE-POLI10', siFuera: `Quitaste bien el √6, pero falta el 3 que divide: a ÷ 3 = ${k}, así que a = ${a}.` },
        { id: 'entre3', valor: k * R6 / 3, texto: cm(`${rz(k, 6)}/3`), error: 'GE-POLI10', siFuera: 'Aplicaste la fórmula otra vez sobre la altura. Aquí la altura es el dato: se despeja la arista.' },
        { id: 'doble', valor: 2 * k, texto: cm(2 * k), error: 'GE-POLI10', siFuera: `En la fórmula, la arista se divide entre 3, no entre 2: a ÷ 3 = ${k}.` },
      ]),
      solucion: { texto: 'Se iguala la fórmula con el dato y se despeja a:', ecuacion: junto([{ frac: ['a√6', '3'] }, ` = ${rz(k, 6)}`, FL, dO('a'), ` = 3 · ${k} = `, dO(`${a} cm`)]) } };
    return { pregunta: `${r.de(['Un adorno', 'Una lámpara', 'Un envase de cartón'])} tiene forma de tetraedro regular de ${a} cm de arista. ¿Cuánto mide su altura?`,
      datos: [D_TETRA],
      opciones: ops({ valor: k * R6, texto: cm(rz(k, 6)) }, [
        { id: 'arista', valor: a, texto: cm(a), error: 'GE-POLI10', siFuera: `${a} cm es la arista, que sube inclinada. La altura baja recta al centro de la base y es más corta.` },
        { id: 'cara', valor: a * R3 / 2, texto: cm(rz(a / 2, 3)), error: 'GE-POLI10', siFuera: `${rz(a / 2, 3)} cm es la altura de una cara, un triángulo equilátero. La del tetraedro va de la punta al centro de la base.` },
        { id: 'sin3', valor: a * R6, texto: cm(rz(a, 6)), error: 'GE-POLI10', siFuera: `Multiplicaste bien por √6, pero falta dividir entre 3: ${a} ÷ 3 = ${k}.` },
        { id: 'cubo', valor: a * R2, texto: cm(rz(a, 2)), error: 'GE-POLI9', siFuera: `${rz(a, 2)} cm sale de a√2, la diagonal de una cara de un cubo. Para la altura del tetraedro se usa a√6/3.` },
      ]),
      solucion: { texto: `Con a = ${a} cm:`, ecuacion: junto([dF('h'), ' = ', { frac: [[dO(`${a}`), '√6'], '3'] }, ' = ', dF(`${rz(k, 6)} cm`)]) } };
  }
  // La varilla entera más larga que cabe: solo aristas donde 1,73 y √3 dan el mismo entero, lejos del borde.
  const ARISTAS_VARILLA = [6, 7, 8, 9, 11, 13, 14, 16, 18, 20].filter(a => Math.floor(a * 1.73) === Math.floor(a * R3) && a * R3 - Math.floor(a * R3) > 0.08 && Math.floor(a * 1.41) === Math.floor(a * R2));
  function casoVarilla4(r) {
    const a = r.de(ARISTAS_VARILLA), x = Math.floor(a * R3), obj = r.de(['una varilla recta', 'un palito de anticucho recto', 'una aguja de tejer recta']);
    return { pregunta: `Una caja con forma de cubo mide ${a} cm de arista por dentro. ¿Cuál es el mayor número entero de centímetros que puede medir ${obj} para caber en ella?`,
      datos: [D_CUBO4, D_RAICES],
      opciones: ops({ valor: x, texto: cm(x) }, [
        { id: 'cara', valor: Math.floor(a * R2), texto: cm(Math.floor(a * R2)), error: 'GE-POLI9', siFuera: `Usaste la diagonal de una cara, unos ${f(a * 1.41)} cm. De un vértice al opuesto, por dentro, cabe más: ${a}√3.` },
        { id: 'arista', valor: a, texto: cm(a), error: 'GE-POLI9', siFuera: `${a} cm es lo que cabe a lo largo de una arista. Inclinada, de un vértice al opuesto, cabe más.` },
        { id: 'arriba', valor: x + 1, texto: cm(x + 1), error: 'GE-POLI9', siFuera: `Hallaste bien la diagonal, unos ${f(a * 1.73)} cm, pero redondeaste hacia arriba: una varilla de ${x + 1} cm ya no entra.` },
        { id: 'suma', valor: 2 * a, texto: cm(2 * a), error: 'GE11', siFuera: `Sumaste dos aristas: ${a} + ${a} = ${2 * a}. Una diagonal es una hipotenusa, más corta que esa suma.` },
        { id: 'tres', valor: 3 * a, texto: cm(3 * a), error: 'GE11', siFuera: `Multiplicaste la arista por 3. La diagonal del cubo es ${a}√3, y √3 ≈ 1,73.` },
      ]),
      solucion: { texto: `Lo más largo de la caja es la diagonal del cubo. Cabe una varilla que no la pase:`, ecuacion: junto([dF('D'), ` = ${a}√3 ≈ ${f(a * 1.73)} cm`, FL, dF(`${x} cm`)]) } };
  }
  function casoCentro4(r) {
    // No repite el ejemplo del cubo de 4 cm.
    const k = r.de([3, 4, 5, 6, 7, 9]), a = 2 * k, cara = r() < 0.4;
    const c = cara ? { valor: k * R2, texto: cm(rz(k, 2)) } : { valor: k * R3, texto: cm(rz(k, 3)) };
    return { pregunta: `En un cubo de ${a} cm de arista, ¿qué distancia hay de un vértice al centro ${cara ? 'de una cara que lo contiene' : 'del cubo'}?`,
      datos: [D_CUBO4, cara ? 'El centro de una cara cuadrada es el punto medio de sus diagonales.' : D_CENTRO],
      opciones: ops(c, [
        cara ? { id: 'cubo', valor: k * R3, texto: cm(rz(k, 3)), error: 'GE-POLI9', siFuera: `${rz(k, 3)} cm es la distancia al centro del cubo. El centro de la cara está sobre la diagonal de esa cara: ${a}√2 ÷ 2.` }
          : { id: 'cara', valor: k * R2, texto: cm(rz(k, 2)), error: 'GE-POLI9', siFuera: `${rz(k, 2)} cm es la distancia al centro de una cara. El centro del cubo está sobre la diagonal del cubo: ${a}√3 ÷ 2.` },
        { id: 'entera', valor: cara ? a * R2 : a * R3, texto: cm(rz(a, cara ? 2 : 3)), error: 'GE-POLI9', siFuera: `Hallaste bien la diagonal entera, ${rz(a, cara ? 2 : 3)} cm. El centro está en su punto medio: falta dividir entre 2.` },
        { id: 'media', valor: k, texto: cm(k), error: 'GE-POLI9', siFuera: `${k} cm es media arista. El centro no está sobre una arista: está en la mitad de una diagonal.` },
        { id: 'arista', valor: a, texto: cm(a), error: 'GE-POLI9', siFuera: `${a} cm es la arista entera. La distancia al centro es la mitad de una diagonal.` },
      ]),
      solucion: { texto: `El centro es el punto medio de la diagonal ${cara ? 'de la cara' : 'del cubo'}:`, ecuacion: junto([`${rz(a, cara ? 2 : 3)} ÷ 2 = `, (cara ? dI : dF)(c.texto)]) } }; // el color de la diagonal de la que sale
  }
  function resuelveMed(s) {
    const r = azar(s + 900);
    if (s % 2 === 0) {
      const a = [5, 7, 9, 11, 3, 13][(s / 2) % 6], obj = r.de(['Una caja de regalo', 'Un cubo de madera', 'Una caja de cartón']);
      return {
        enunciado: `${obj} tiene forma de cubo de ${a} cm de arista. Sin usar la fórmula, halla la diagonal del cubo.`,
        datos: [D_PIT],
        dibujo: fig(cuboMed(`Un cubo de ${a} cm de arista con la diagonal de la cara de abajo y la diagonal del cubo, marcada con un signo de pregunta.`, { a: `${a} cm`, d: 'd', D: '?' })),
        pasos: [
          { tipo: 'pide', texto: 'Piden la diagonal del cubo: el segmento que va de un vértice al vértice opuesto, por dentro.' },
          { tipo: 'datos', texto: `Todas las aristas miden ${a} cm y se juntan en ángulo recto.` },
          { tipo: 'regla', texto: 'Se buscan dos triángulos rectángulos: uno en la cara de abajo, con la diagonal de esa cara, y otro por dentro, con esa diagonal y una arista vertical.', ecuacion: junto('hipotenusa² = cateto² + cateto²') },
          { tipo: 'cuentas', texto: 'Primero la diagonal de la cara y después la del cubo:', ecuacion: junto([`d² = ${a}² + ${a}² = ${2 * a * a}`, FL, `D² = ${2 * a * a} + ${a}² = ${3 * a * a}`, FL, dF('D'), ' = ', dF(`${rz(a, 3)} cm`)]) },
          { tipo: 'sentido', texto: `Son unos ${f(a * R3, 1)} cm: más que la arista y más que la diagonal de una cara, que mide unos ${f(a * R2, 1)} cm.` },
        ],
        respuesta: [dF(`${rz(a, 3)} cm`)],
      };
    }
    const k = [4, 5, 7, 2, 8, 10][((s - 1) / 2) % 6], a = 3 * k;
    return {
      enunciado: `Un adorno de vidrio tiene forma de tetraedro regular de ${a} cm de arista. Sin usar la fórmula de la altura, halla su altura.`,
      datos: [D_PIT, 'En un triángulo equilátero de lado a, el centro está a una distancia a√3/3 de cada vértice.'],
      dibujo: fig(tetraMed(`Un tetraedro regular de ${a} cm de arista: su altura va de la punta al centro de la base y está marcada con un signo de pregunta.`, { a: `${a} cm`, r: '', h: '?' })),
      pasos: [
        { tipo: 'pide', texto: 'Piden la altura: el segmento que baja recto desde la punta hasta la base.' },
        { tipo: 'datos', texto: `Las 6 aristas miden ${a} cm, y la base es un triángulo equilátero.` },
        { tipo: 'regla', texto: 'La altura cae en el centro de la base. Con el tramo del centro a un vértice y una arista, forma un triángulo rectángulo; la arista es la hipotenusa.', ecuacion: junto('hipotenusa² = cateto² + cateto²') },
        { tipo: 'cuentas', texto: `El centro está a ${a}√3/3 = ${rz(k, 3)} cm de cada vértice de la base. Entonces:`, ecuacion: junto([`h² = ${a}² − (${rz(k, 3)})² = ${a * a} − ${3 * k * k} = ${6 * k * k}`, FL, dF('h'), ' = ', dF(`${rz(k, 6)} cm`)]) },
        { tipo: 'sentido', texto: `Son unos ${f(k * R6, 1)} cm, menos que los ${a} cm de la arista: la arista sube inclinada y la altura, recta.` },
      ],
      respuesta: [dF(`${rz(k, 6)} cm`)],
    };
  }

  // En el mundo (idea 4). Tetra Pak, «Our trademark and brand» y su historia: «TETRA comes from tetrahedron, the shape
  // of our first liquid food carton»; en noviembre de 1952 la lechería de Lund empezó a vender crema en envases con
  // forma de tetraedro, como alternativa a las botellas de vidrio (comprobado con el buscador el 10 dic 2026).
  const MUNDO_MED = {
    hecho: 'El primer envase de Tetra Pak era un tetraedro',
    parrafos: [
      'En 1952, una lechería de Lund, en Suecia, empezó a vender crema en un envase de cartón que nadie había visto: tenía forma de tetraedro. Era liviano y muy distinto de las botellas de vidrio que se usaban entonces.',
      'De esa forma viene el nombre de la empresa que lo fabricó: «Tetra» sale de «tetraedro». Como el envase se apoya sobre una de sus caras, su alto no es el largo de una arista, sino la altura del tetraedro, que es menor.',
    ],
    figura: fig(solidoFig(TET_MUNDO, 'Un envase de cartón con forma de tetraedro, apoyado sobre una de sus caras.', { opaco: true })),
    pregunta: {
      texto: 'Un envase con forma de tetraedro regular tiene aristas de 9 cm. Apoyado sobre una cara, ¿qué alto tiene?',
      opciones: [
        { id: 'c', texto: '3√6 cm', correcta: true },
        { id: 'arista', texto: '9 cm', error: 'GE-POLI10', siFuera: '9 cm mide la arista, que sube inclinada. El alto se mide recto, de la punta al centro de la cara de abajo.' },
        { id: 'cara', texto: '4,5√3 cm', error: 'GE-POLI10', siFuera: '4,5√3 cm es la altura de una cara, un triángulo equilátero. El alto del envase va de la punta al centro de la base.' },
        { id: 'sin3', texto: '9√6 cm', error: 'GE-POLI10', siFuera: 'Multiplicaste bien por √6, pero falta dividir entre 3. Además, 9√6 cm son unos 22 cm: más que la arista.' },
      ],
      porque: 'El alto es la altura del tetraedro: 9√6 ÷ 3 = 3√6 cm, unos 7,3 cm. Es menor que la arista.',
    },
    fuente: 'Tetra Pak, «Our trademark and brand» y la historia de la empresa (tetrapak.com).',
  };

  const medIdea = {
    id: 'medidas',
    titulo: 'Diagonales y alturas',
    pregunta: '¿Cómo se mide un segmento que cruza un sólido por dentro?',
    temas: ['Medidas del cubo y del tetraedro'],
    pieza: GF,
    aprendizaje: 'Lo que cruza un sólido se mide en un triángulo rectángulo: así salen la diagonal del cubo y la altura del tetraedro regular.',
    actividad: 'Cambiar la arista de una caja y medir la varilla que va en diagonal.',
    lee: {
      tarjetas: [
        { titulo: 'Una caja y una varilla', texto: 'En una caja con forma de cubo, todas las aristas miden lo mismo. Una varilla recta apoyada en el fondo, de una esquina a la esquina opuesta, queda sobre la diagonal de esa cara.',
          pieza: GF, dibujo: fig(cuboMed('Una caja con forma de cubo; una varilla va por el fondo, de una esquina a la esquina opuesta.', { d: 'varilla' })) },
        { titulo: 'Un triángulo rectángulo', texto: 'La diagonal parte la cara cuadrada en dos triángulos rectángulos. Los catetos son dos aristas y la diagonal es la hipotenusa: ahí vale el teorema de Pitágoras.', ecuacion: junto('hipotenusa² = cateto² + cateto²') },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar la arista de la caja. Mira cuánto mide la varilla y compárala con la arista: fíjate en cuántas veces cabe la arista en la varilla.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GF,
      consigna: 'Una caja con forma de cubo y una varilla en diagonal sobre el fondo. Cambia la arista y mira la varilla.',
      mision: { texto: 'Halla la arista más corta con la que la varilla pasa de 10 cm.', logrado: v => v.a === 8,
        bien: 'Listo: con 8 cm mide unos 11,3 cm; con 7 cm no llega.' },
      voz: 'Compara siempre la varilla con la arista.',
      leyenda: [
        { s: dO('a'), t: 'la arista de la caja' },
        { s: dI('d'), t: 'la varilla: diagonal de una cara' },
      ],
      controles: [{ id: 'a', etiqueta: 'arista', min: 6, max: 12, paso: 1, inicio: 6, unidad: 'cm', decimales: 0, color: 'c-o' }],
      dibujo: v => ({ datos: cajaJuego(v), estado: {} }),
      lectura: v => [junto([dO('a'), ` = ${v.a} cm`]), SEP, junto([dI('d'), ` ≈ ${f(v.a * R2)} cm`]), SEP, junto([dI('d'), ' ÷ ', dO('a'), ' ≈ 1,41'])],
      minimo: 4,
    },
    predice: {
      pregunta: PRED4,
      datos: ['La diagonal de una cara de la caja mide unos 14,1 cm.', 'La varilla es delgada y recta, y la caja se cierra con su tapa.'],
      voz: 'En el juego la varilla iba echada en el fondo. ¿Y si se inclina?',
      opciones: [
        { id: 'c', texto: 'Sí: de un vértice al vértice opuesto, por dentro, hay más de 17 cm', correcta: true },
        { id: 'cara', texto: 'No: lo más largo que cabe es la diagonal de una cara', error: 'GE-POLI9', siFuera: 'Bien pensado que en diagonal cabe más que a lo largo de una arista. Pero hay una diagonal más larga: la que cruza la caja por dentro, de un vértice al vértice opuesto.' },
        { id: 'arista', texto: 'No: en un cubo no cabe nada más largo que su arista', error: 'GE-POLI9', siFuera: 'Es cierto para una varilla paralela a una arista. Inclinada cabe más: ya sobre el fondo, en diagonal, entran unos 14,1 cm.' },
        { id: 'suma', texto: 'Sí: echada en diagonal sobre el fondo, donde hay 20 cm', error: 'GE11', siFuera: 'Acertaste en que cabe, pero no ahí. La diagonal del fondo no mide 10 + 10 = 20 cm: es una hipotenusa, de unos 14,1 cm. La varilla solo entra de un vértice al opuesto.' },
      ],
      dibujo: fig(cuboMed('Una caja con forma de cubo de 10 cm de arista, vista por dentro.', { a: '10 cm' })),
      revelar: fig(cuboMed('La caja con la varilla de un vértice al vértice opuesto, por dentro: ahí hay unos 17,3 cm. Debajo, la diagonal del fondo.', { a: '10 cm', d: '', D: '≈ 17,3 cm' })),
      coincide: 'Coincide: de un vértice al opuesto hay unos 17,3 cm.',
      noCoincide: 'Revisemos: la diagonal que cruza la caja por dentro mide unos 17,3 cm. La varilla de 17 cm cabe, apenas.',
    },
    mira: {
      haz: ['Baja a la diagonal del fondo', 'Calcula la del fondo', 'Calcula la del cubo', 'Pásalo a cualquier arista', 'Mide la altura de un tetraedro'],
      busca: { 2: { pregunta: '¿Qué ángulo forman la arista vertical y la diagonal del fondo?', opciones: [{ id: 'recto', texto: '90°', si: true }, { id: 'medio', texto: '45°', no: '45° es lo que la diagonal del fondo forma con las aristas del fondo. La vertical cae a plomo sobre él.' }] } },
      pieza: GF,
      datos: miraMed,
      voz: 'Dos triángulos rectángulos, uno tras otro.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El lugar más largo de la caja va de un vértice al vértice opuesto, cruzando por dentro: es la diagonal del cubo, D.' },
        { estado: { corte: 1 }, texto: 'Debajo de D está la diagonal del fondo, d. Con una arista vertical forman un triángulo rectángulo, porque la arista es perpendicular al fondo.' },
        { estado: { corte: 2 }, texto: 'Primero la diagonal del fondo: sus catetos son dos aristas de 10 cm.', ecuacion: junto(['d² = 10² + 10² = 200']) },
        { estado: { corte: 3 }, texto: 'Después la diagonal del cubo: sus catetos son d y la arista vertical.', ecuacion: junto(['D² = 200 + 10² = 300', FL, dF('D'), ' = √300 ≈ 17,32 cm']) },
        { estado: { corte: 4 }, texto: 'Con cualquier arista a salen las mismas cuentas: d² es 2a² y D² es 3a².', ecuacion: junto([dI('d'), ' = ', dO('a'), '√2', SEP, dF('D'), ' = ', dO('a'), '√3']) },
        { estado: { corte: 5 }, texto: 'En un tetraedro regular, la altura h cae en el centro de la base, a a√3/3 de cada vértice. La arista es la hipotenusa.', ecuacion: junto(['h² = a² − ', { frac: ['a²', '3'] }, ' = ', { frac: ['2a²', '3'] }, FL, dF('h'), ' = ', { frac: [[dO('a'), '√6'], '3'] }]) },
      ],
    },
    regla: {
      texto: 'Un segmento que cruza un sólido por dentro se mide con un triángulo rectángulo que lo tenga de lado y con Pitágoras. En un cubo de arista a, la diagonal de una cara es d y la diagonal del cubo, D. En un tetraedro regular de arista a, la altura h cae en el centro de la cara opuesta.',
      ecuacion: [{ llave: junto([dI('d'), ' = ', dO('a'), '√2;  ', dF('D'), ' = ', dO('a'), '√3']), nota: 'cubo' }, '   ', { llave: junto([dF('h'), ' = ', dO('a'), '√6/3']), nota: 'tetraedro regular' }],
      condicion: 'el sólido es un cubo o un tetraedro regular: todas sus aristas miden a. En una caja que no es un cubo, cada diagonal se calcula con sus propias medidas.',
      voz: 'Busca el triángulo rectángulo que esconde el sólido.',
      dibujo: fig(reglaMed),
    },
    mundo: MUNDO_MED,
    resuelve: { pieza: GF, generar: resuelveMed },
    ahoraTu: {
      pieza: GF,
      voz: 'Mira bien cuál de las diagonales te piden.',
      generar(s) { return conCuatro([casoDiag4, casoInv4, casoTetra4, casoVarilla4, casoCentro4][s % 5], azar(s + 7), firmasDe(EJ4, [PRED4])); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas =======================
  // Mesa de las familias, más rica que el juego de la idea 2: bases de hasta 12 lados. La cuenta sale del casco
  // convexo de los mismos puntos que se dibujan y se guarda por (familia, n), porque los retos la piden en toda la grilla.
  const memo = new Map();
  const cuentaFam = v => { const k = `${v.tipo},${v.n}`; if (!memo.has(k)) memo.set(k, casco(SOLIDOS[v.tipo](v.n))); return memo.get(k); };
  const MAX_CARAS = Math.max(...Object.keys(FAM).flatMap(tipo => Array.from({ length: 10 }, (_, k) => cuentaFam({ tipo, n: k + 3 }).C)));
  const mesaFamilias = {
    id: 'familias', titulo: 'Tres familias, hasta 12 lados', pieza: GF,
    consigna: 'Elige la familia y los lados de la base. Gira el sólido desde un vértice. ¿Cambia C + V − A?',
    controles: [
      { id: 'tipo', etiqueta: 'familia', opciones: Object.entries(FAM).map(([valor, texto]) => ({ valor, texto })) },
      { id: 'n', etiqueta: 'lados de la base', min: 3, max: 12, paso: 1, inicio: 6, unidad: '', decimales: 0 },
      camara,
    ],
    dibujo: v => ({ datos: famFig(v), estado: {} }),
    arrastres: [giraArrastre(famP, famFig)],
    lectura: v => { const h = cuentaFam(v); return [junto([dO(`C = ${h.C}`), ', ', dI(`V = ${h.V}`), ', ', dF(`A = ${h.A}`)]), SEP, junto(`C + V − A = ${h.C + h.V - h.A}`)]; },
    invitaciones: [
      { texto: 'Arma un sólido con exactamente 20 aristas.',
        logrado: v => cuentaFam(v).A === 20,
        bien: 'Pirámide de 10 lados: 2 · 10 = 20. ¿Algún prisma llega justo a 20?' },
      { texto: 'Busca el sólido con más caras de esta mesa.',
        logrado: v => cuentaFam(v).C === MAX_CARAS,
        bien: 'La bipirámide de 12 lados: 24 caras triangulares, y Euler sigue cumpliéndose.' },
      { texto: 'Encuentra un sólido con tantas caras como vértices.',
        logrado: v => cuentaFam(v).C === cuentaFam(v).V,
        bien: 'En toda pirámide C = V = n + 1. ¿Pasa en otra familia?' },
      { texto: 'Guarda dos sólidos de familias distintas con el mismo número de aristas.',
        logrado: (v, guardados) => guardados.some(g => g.tipo !== v.tipo && cuentaFam(g).A === cuentaFam(v).A)
          && guardados.some(g => g.tipo === v.tipo && g.n === v.n),
        bien: 'Mismas aristas, otras caras y vértices; aun así C + V = A + 2.' },
    ],
  };
  // Mesa del vértice: el juego de la idea 3 con sus retos. Los cuenta la misma suma m · ángulo interior que se dibuja.
  const LADOS_MAX = Math.max(...[3, 4, 5, 6].filter(n => 3 * INT(n) < 360));
  const mesaVertice = {
    id: 'vertice', titulo: 'Polígonos en un vértice', pieza: GF,
    consigna: regIdea.juega.consigna, controles: regIdea.juega.controles, dibujo: regIdea.juega.dibujo, lectura: regIdea.juega.lectura,
    invitaciones: [
      { texto: 'Junta polígonos que cubran justo los 360°, sin hueco.',
        logrado: v => v.m * INT(+v.n) === 360,
        bien: 'Sin hueco se cubre el piso: plano, sin punta. No hay poliedro.' },
      { texto: 'Busca el polígono con más lados que todavía forme punta.',
        logrado: v => v.m * INT(+v.n) < 360 && +v.n === LADOS_MAX,
        bien: 'Pentágonos, tres por vértice: el dodecaedro. Con hexágonos ya no cabe.' },
      { texto: 'Consigue una punta con el mayor número posible de triángulos.',
        logrado: v => +v.n === 3 && v.m * INT(3) < 360 && (v.m + 1) * INT(3) >= 360,
        bien: 'Cinco triángulos: el icosaedro. Con seis, ya suman 360°.' },
      { texto: 'Guarda dos casos con el mismo polígono que formen punta.',
        logrado: (v, guardados) => v.m * INT(+v.n) < 360 && guardados.some(g => +g.n === +v.n && g.m !== v.m && g.m * INT(+g.n) < 360)
          && guardados.some(g => +g.n === +v.n && g.m === v.m),
        bien: 'El triángulo arma tres regulares distintos: cambia cuántos van por vértice.' },
    ],
  };
  // Mesa de los cinco regulares armados, con n y m en vivo.
  const cuentaReg = v => { const k = `reg,${v.so}`; if (!memo.has(k)) memo.set(k, casco(SOLIDOS[SOL_REG[v.so]]())); return memo.get(k); };
  const MAX_VERT = Math.max(...NOMS.map(so => cuentaReg({ so }).V));
  const platonFig = v => solidoFig(SOLIDOS[SOL_REG[v.so]](), `${v.so} regular con sus vértices marcados`, { vertices: true, tresD: tdGiro(v.giro) });
  const mesaPlaton = {
    id: 'cinco-regulares', titulo: 'Los cinco regulares', pieza: GF,
    consigna: 'Elige un poliedro regular y gíralo. Cuenta los lados por cara (n) y las caras por vértice (m).',
    controles: [{ id: 'so', etiqueta: 'poliedro', opciones: NOMS.map(valor => ({ valor, texto: valor })) }, camara],
    dibujo: v => ({ datos: platonFig(v), estado: {} }),
    arrastres: [giraArrastre(v => SOLIDOS[SOL_REG[v.so]](), platonFig)],
    lectura: v => { const h = cuentaReg(v), n = 2 * h.A / h.C, m = 2 * h.A / h.V; return [junto(`2A = ${2 * h.A} = ${n} · ${h.C} caras = ${m} · ${h.V} vértices`)]; },
    invitaciones: [
      { texto: 'Encuentra el regular donde se juntan 4 caras en cada vértice.',
        logrado: v => { const h = cuentaReg(v); return 2 * h.A / h.V === 4; },
        bien: 'El octaedro: 4 triángulos por vértice suman 240°, menos de 360°.' },
      { texto: 'Busca el regular con más vértices.',
        logrado: v => cuentaReg(v).V === MAX_VERT,
        bien: 'El dodecaedro: 12 pentágonos y 20 vértices. ¿Cuál tiene más caras?' },
      { texto: 'Guarda dos regulares que intercambien sus números de caras y de vértices.',
        logrado: (v, guardados) => guardados.some(g => g.so !== v.so && cuentaReg(g).C === cuentaReg(v).V && cuentaReg(g).V === cuentaReg(v).C)
          && guardados.some(g => g.so === v.so),
        bien: 'Caras y vértices cambiados, mismas aristas: son conjugados.' },
    ],
  };
  // ---------- El desarrollo que se pliega (laboratorio 3D: exploración libre, sin predicciones) ----------
  // El pliegue y el conteo los calcula nucleo/solidos3d.js (desarrollo, conteo) a través de la pieza geo-poliedro-3d:
  // los retos cuentan lo mismo que se dibuja (regla 1). El pliegue es un control (t), no una animación.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const SOL = [['cubo', 'Cubo'], ['tetraedro', 'Tetraedro'], ['octaedro', 'Octaedro'], ['dodecaedro', 'Dodecaedro'], ['icosaedro', 'Icosaedro'],
    ['prisma-3', 'Prisma triangular'], ['prisma-6', 'Prisma hexagonal'], ['piramide-4', 'Pirámide cuadrada'], ['piramide-5', 'Pirámide pentagonal']];
  const cuenta3 = id => S3().conteo(S3().poliedro(id));
  const MAX_A = Math.max(...SOL.map(([id]) => cuenta3(id).A));
  const mesaPliegue3d = {
    id: 'desarrollo-3d', titulo: 'El desarrollo que se pliega', pieza: 'geo-poliedro-3d',
    consigna: 'Elige un sólido y súbele el pliegue: el desarrollo plano se cierra. Gíralo con el dedo y cuenta.',
    controles: [
      { id: 'solido', etiqueta: 'Sólido', opciones: SOL.map(([valor, texto]) => ({ valor, texto })) },
      { id: 't', etiqueta: 'pliegue', min: 0, max: 100, paso: 10, inicio: 0, unidad: '%', decimales: 0 },
    ],
    dibujo: v => ({ datos: { solido: v.solido, t: v.t / 100 }, estado: {} }),
    lectura: v => { const { C, V, A } = cuenta3(v.solido); return [dO(`${C} caras`), ' + ', dI(`${V} vértices`), ' = ', dF(`${A} aristas`), ' + 2']; },
    invitaciones: [
      { texto: 'Pliega del todo el desarrollo del octaedro.',
        logrado: v => v.solido === 'octaedro' && v.t === 100,
        bien: 'Ocho triángulos cierran el sólido. Al plegar, los vértices sueltos se juntan de a cuatro.',
        pista: 'Elige el octaedro y sube el pliegue hasta el final.' },
      { texto: 'Busca un sólido con tantas caras como vértices.',
        logrado: v => { const c = cuenta3(v.solido); return c.C === c.V; },
        bien: 'Pasa en las pirámides: C = V = n + 1. Euler explica por qué.',
        pista: 'Mira las que tienen punta.' },
      { texto: 'Encuentra un sólido con la mayor cantidad de aristas.',
        logrado: v => cuenta3(v.solido).A === MAX_A,
        bien: 'Dodecaedro e icosaedro empatan con 30. ¿Ves que se intercambian C y V?' },
      { texto: 'Abre del todo el dodecaedro y cuenta sus pentágonos.',
        logrado: v => v.solido === 'dodecaedro' && v.t === 0,
        bien: '12 pentágonos dan 60 lados; cada arista junta dos: 30 aristas.' },
      { texto: 'Guarda dos sólidos con igual número de aristas y distinto de caras.',
        logrado: (v, guardados) => guardados.some(g => cuenta3(g.solido).A === cuenta3(v.solido).A && cuenta3(g.solido).C !== cuenta3(v.solido).C),
        bien: 'Cambian C y V, pero C + V sigue siendo A + 2.' },
    ],
  };

  // ---------- Corta las esquinas (Mesa 1.0, dic 2026: laboratorio 3D, exploración libre, sin predicciones) ----------
  // El sólido cortado y su conteo los calcula nucleo/solidos3d.js (recortar) a través de la pieza geo-esquinas-3d:
  // los retos cuentan lo mismo que se dibuja (regla 1). Cada corte entra animado; la cara nueva sale en naranja.
  const memoE = new Map();
  const cE = v => { const k = `${v.solido},${v.k},${v.q}`; if (!memoE.has(k)) memoE.set(k, S3().recortar(v.solido, v.k, v.q / 100).conteo); return memoE.get(k); };
  const SOL_E = [['cubo', 'Cubo'], ['tetraedro', 'Tetraedro'], ['octaedro', 'Octaedro'], ['dodecaedro', 'Dodecaedro'], ['icosaedro', 'Icosaedro'],
    ['prisma-3', 'Prisma triangular'], ['prisma-5', 'Prisma pentagonal'], ['prisma-6', 'Prisma hexagonal'], ['piramide-4', 'Pirámide cuadrada'], ['piramide-5', 'Pirámide pentagonal']];
  // Cuántas esquinas tiene cada sólido: el tope del control (no se cortan más de las que hay).
  const ESQUINAS = Object.fromEntries(SOL_E.map(([id]) => [id, S3().poliedro(id).vertices.length]));
  const mismoCaso = (a, b) => a.solido === b.solido && a.k === b.k && a.q === b.q;
  const delTodo = x => (x.solido === 'dodecaedro' || x.solido === 'icosaedro') && x.q === 50 && cE(x).V === 30;
  const mesaEsquinas3d = {
    id: 'esquinas-3d', titulo: 'Corta las esquinas', pieza: 'geo-esquinas-3d',
    consigna: 'Elige un sólido y córtale esquinas con − y +. Gíralo con el dedo: cada corte deja una cara nueva, en naranja.',
    controles: [
      // Abre en el tetraedro y el reto 1 lo usa (22 dic 2026): el cubo con una esquina cortada es la «Predice» de la idea 2.
      { id: 'solido', etiqueta: 'Sólido', inicio: 'tetraedro', opciones: SOL_E.map(([valor, texto]) => ({ valor, texto })) },
      { id: 'k', etiqueta: 'esquinas cortadas', min: 0, max: Math.max(...Object.values(ESQUINAS)), paso: 1, inicio: 0, unidad: '', decimales: 0, tope: v => ESQUINAS[v.solido] },
      { id: 'q', etiqueta: 'profundidad del corte', min: 10, max: 50, paso: 10, inicio: 30, unidad: '%', decimales: 0 },
    ],
    dibujo: v => ({ datos: { solido: v.solido, k: Math.min(v.k, ESQUINAS[v.solido]), q: v.q / 100 }, estado: {} }),
    lectura: v => { const { C, V, A } = cE(v); return [dO(`${C} caras`), ' + ', dI(`${V} vértices`), ' = ', dF(`${A} aristas`), ' + 2']; },
    invitaciones: [
      { texto: 'Corta el tetraedro hasta que tenga 6 vértices.',
        logrado: v => v.solido === 'tetraedro' && cE(v).V === 6,
        bien: 'Se va 1 vértice y salen 3: 4 − 1 + 3 = 6. Y 5 + 6 = 9 + 2.',
        pista: 'Con el tetraedro, corta una sola esquina.' },
      { texto: 'Corta las 8 esquinas del cubo sin que los cortes se toquen.',
        logrado: v => v.solido === 'cubo' && cE(v).V === 24,
        bien: '8 triángulos nuevos y 6 octágonos: 14 caras, 24 vértices y 36 aristas.',
        pista: 'Las 8 esquinas, con la profundidad por debajo del 50 %.' },
      { texto: 'Corta el tetraedro del todo: sus 4 esquinas, hasta la mitad de la arista.',
        logrado: v => v.solido === 'tetraedro' && v.k >= 4 && v.q === 50,
        bien: '¡Queda un octaedro! Los cortes se tocan en la mitad de cada arista.',
        pista: 'Tetraedro, 4 esquinas y profundidad 50 %.' },
      { texto: 'Arma un balón: corta las 12 esquinas del icosaedro sin que los cortes se toquen.',
        logrado: v => v.solido === 'icosaedro' && cE(v).V === 60,
        bien: '12 pentágonos nuevos y 20 hexágonos: los 32 parches del balón clásico.',
        pista: 'Icosaedro, sus 12 esquinas y profundidad por debajo del 50 %.' },
      { texto: 'Guarda dos sólidos cortados con las mismas aristas y distinto número de caras.',
        logrado: (v, guardados) => v.k > 0 && guardados.some(g => g.k > 0 && cE(g).A === cE(v).A && cE(g).C !== cE(v).C)
          && guardados.some(g => mismoCaso(g, v)),
        bien: 'Mismas aristas, otras caras: los vértices compensan. C + V = A + 2 en los dos.',
        pista: 'Prueba el cubo con 4 cortes y el octaedro con 3.' },
      { texto: 'Corta del todo el dodecaedro y el icosaedro, y guarda los dos.',
        logrado: (v, guardados) => delTodo(v) && guardados.some(g => delTodo(g) && g.solido !== v.solido) && guardados.some(g => mismoCaso(g, v)),
        bien: 'Quedan iguales: 32 caras, 30 vértices y 60 aristas. Son conjugados y se encuentran.',
        pista: 'Todas las esquinas y profundidad 50 %, en cada uno.' },
    ],
  };


  return {
    unidad: 'geometria.poliedros',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/solidos3d.js', '/nucleo/kit/piezas/geo-poliedro-3d.js', '/nucleo/kit/piezas/geo-esquinas-3d.js', '/contenido/escenas/geometria/poliedros.js'],
    historia: {
      texto: 'En una carta de 1750, Leonhard Euler anotó una relación entre las caras, los vértices y las aristas de los sólidos que estudiaba. En 1813, Simon Lhuilier examinó sólidos con agujeros y mostró que allí la cuenta falla. La relación necesitaba condiciones: no bastaba comprobarla en unos cuantos ejemplos.',
      pregunta: '¿Una regla que se cumple en muchos ejemplos vale para todos?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «A history of Topology», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Topology_in_mathematics/' },
    },
    // Tabla de letras (propuesta §5): cada letra con un solo significado en la unidad.
    letras: { C: 'el número de caras', V: 'el número de vértices', A: 'el número de aristas', n: 'el número de lados de la base (prisma o pirámide) o de cada cara (poliedro regular)', m: 'el número de caras que se juntan en cada vértice de un poliedro regular',
      a: 'la arista de un cubo o de un poliedro regular (su longitud)', d: 'la diagonal de una cara del cubo', D: 'la diagonal del cubo, de un vértice al opuesto', h: 'la altura del tetraedro regular' },
    // Glosario (docs/teoria.md, 4d): lo que este tema estrena. «Cara», «arista» y «sólido» vienen de «Simetría»;
    // «vértice» y «diagonal», de la geometría plana. Ningún ejemplo trae la respuesta de una predicción.
    glosario: [
      { termino: 'poliedro', formas: ['poliedro', 'poliedros'], def: 'Sólido cerrado limitado solo por caras planas, que son polígonos.',
        simple: 'Un cuerpo cerrado de puras caras planas, como una caja.',
        ejemplos: ['Una caja de zapatos cerrada es un poliedro.', 'Un dado es un poliedro de 6 caras.', 'Una pelota no es un poliedro: no tiene caras planas.'] },
      { termino: 'prisma', formas: ['prisma', 'prismas'], def: 'Poliedro con dos bases iguales, una frente a la otra, unidas por caras laterales.',
        simple: 'Un sólido con la misma figura arriba y abajo, como una caja.',
        ejemplos: ['Una caja de zapatos es un prisma de base rectangular.', 'Un lápiz sin punta es un prisma de base hexagonal.', 'Un prisma de base triangular tiene 5 caras.'] },
      { termino: 'pirámide', formas: ['pirámide', 'pirámides'], def: 'Poliedro con una base poligonal y caras triangulares que suben hasta un mismo punto: la punta.',
        simple: 'Un sólido con una base y una punta.',
        ejemplos: ['Una pirámide de base cuadrada tiene 5 vértices.', 'El techo de algunos quioscos es una pirámide.', 'En una pirámide, todas las caras laterales son triángulos.'] },
      { termino: 'cara lateral', formas: ['cara lateral', 'caras laterales'], def: 'Cada cara de un prisma o de una pirámide que no es base.',
        simple: 'Una cara del costado, no la de arriba ni la de abajo.',
        ejemplos: ['Una caja de zapatos tiene 4 caras laterales.', 'En una pirámide, las caras laterales son triángulos.', 'Un prisma de base pentagonal tiene 5 caras laterales.'] },
      { termino: 'arista lateral', formas: ['arista lateral', 'aristas laterales'], def: 'La que une las dos bases de un prisma, o la base con la punta de una pirámide.',
        ejemplos: ['Una caja de zapatos tiene 4 aristas laterales.', 'En una pirámide, todas las aristas laterales llegan a la punta.', 'Un prisma de base pentagonal tiene 5 aristas laterales.'] },
      { termino: 'poliedro convexo', formas: ['poliedro convexo', 'poliedros convexos', 'convexo', 'convexos'], def: 'Sólido de caras planas sin huecos ni partes hundidas: se apoya entero sobre cualquiera de sus caras.',
        simple: 'Un sólido de caras planas sin huecos ni partes hundidas.',
        ejemplos: ['Un cubo es convexo.', 'Una pirámide es convexa.', 'Un marco de fotos, con su hueco en el medio, no es convexo.'] },
      { termino: 'teorema de Euler', formas: ['teorema de Euler', 'Euler'], simbolo: 'C + V = A + 2', def: 'En todo poliedro convexo, el número de caras más el de vértices es igual al de aristas más dos.',
        simple: 'La igualdad que une las tres cuentas de un sólido.',
        ejemplos: ['Cubo: 6 caras + 8 vértices = 12 aristas + 2.', 'Pirámide de base cuadrada: 5 + 5 = 8 + 2.', 'Si un conteo no la cumple, alguna cuenta está mal.'] },
      { termino: 'bipirámide', formas: ['bipirámide', 'bipirámides'], def: 'Dos pirámides iguales pegadas por su base, una hacia arriba y otra hacia abajo.',
        simple: 'Dos pirámides pegadas por la base.',
        ejemplos: ['Una bipirámide de base cuadrada tiene 8 caras triangulares.', 'En una bipirámide, la base pegada queda adentro.', 'Una bipirámide tiene dos puntas.'] },
      { termino: 'poliedro regular', formas: ['poliedro regular', 'poliedros regulares'], def: 'Poliedro de caras regulares iguales, con el mismo número de caras en cada vértice.',
        simple: 'Un sólido igual por todas partes: en sus caras y en sus esquinas.',
        ejemplos: ['El cubo es un poliedro regular.', 'Solo hay cinco poliedros regulares.', 'Una caja de zapatos no es un poliedro regular: sus caras no son todas iguales.'] },
      { termino: 'tetraedro', formas: ['tetraedro', 'tetraedros'], def: 'Poliedro de 4 caras triangulares. Si es regular, sus caras son triángulos equiláteros y en cada vértice se juntan 3.',
        simple: 'Una pirámide de base triangular: 4 caras en total.',
        ejemplos: ['Un tetraedro tiene 4 vértices y 6 aristas.', 'En un tetraedro regular, las 6 aristas miden lo mismo.', 'Cualquier cara de un tetraedro puede hacer de base.'] },
      { termino: 'hexaedro', formas: ['hexaedro', 'hexaedros'], def: 'Poliedro de 6 caras. El regular tiene caras cuadradas y es el cubo.',
        ejemplos: ['Un dado común es un hexaedro regular.', 'El hexaedro regular tiene 8 vértices.', 'El nombre dice 6 caras, no caras de 6 lados.'] },
      { termino: 'octaedro', formas: ['octaedro', 'octaedros'], def: 'Poliedro de 8 caras. Si es regular, son triángulos equiláteros y en cada vértice se juntan 4.',
        simple: 'Dos pirámides de base cuadrada pegadas por la base: 8 caras.',
        ejemplos: ['Un octaedro regular tiene 6 vértices.', 'Las 8 caras de un octaedro regular son triángulos equiláteros.', 'El octaedro regular tiene las mismas aristas que el cubo.'] },
      { termino: 'dodecaedro', formas: ['dodecaedro', 'dodecaedros'], def: 'Poliedro de 12 caras. Si es regular, son pentágonos regulares y en cada vértice se juntan 3.',
        ejemplos: ['Un dodecaedro regular tiene 12 caras pentagonales.', 'Algunos calendarios de escritorio son dodecaedros: una cara por mes.', 'En el dodecaedro regular se juntan 3 pentágonos por vértice.'] },
      { termino: 'icosaedro', formas: ['icosaedro', 'icosaedros'], def: 'Poliedro de 20 caras. Si es regular, son triángulos equiláteros y en cada vértice se juntan 5.',
        ejemplos: ['El dado de 20 caras es un icosaedro regular.', 'Las caras de un icosaedro regular son triángulos equiláteros.', 'Es el poliedro regular con más caras.'] },
      { termino: 'conjugados', formas: ['conjugados', 'conjugado'], def: 'Dos poliedros regulares en los que cada uno tiene tantas caras como vértices tiene el otro.',
        simple: 'Dos sólidos regulares que intercambian caras por vértices.',
        ejemplos: ['El cubo y el octaedro son conjugados.', 'El tetraedro es conjugado de sí mismo.', 'Dos poliedros conjugados tienen el mismo número de aristas.'] },
      { termino: 'diagonal del cubo', formas: ['diagonal del cubo', 'diagonal de un cubo'], simbolo: 'D', def: 'Segmento que une dos vértices opuestos de un cubo, cruzándolo por dentro.',
        simple: 'El segmento que cruza un cubo por dentro, de esquina a esquina.',
        ejemplos: ['Un cubo tiene 4 diagonales que lo cruzan por dentro.', 'En un cubo de arista a, la diagonal del cubo mide a√3.', 'La diagonal del cubo pasa por su centro.'] },
      { termino: 'diagonal de una cara', formas: ['diagonal de una cara', 'diagonal de una de sus caras', 'diagonal de esa cara', 'diagonal del fondo', 'diagonal de cara'], simbolo: 'd', def: 'En un cubo, segmento que une dos esquinas opuestas de una misma cara cuadrada.',
        simple: 'La línea que cruza una cara cuadrada de esquina a esquina.',
        ejemplos: ['Cada cara de un cubo tiene 2 diagonales.', 'En un cubo de arista a, la diagonal de una cara mide a√2.', 'Una varilla echada sobre el fondo de una caja, de esquina a esquina, sigue esa diagonal.'] },
    ],
    // Laboratorio: cada mesa dice a qué idea pertenece (Gerson, 16 nov).
    laboratorio: [mesaEsquinas3d, mesaPliegue3d, mesaFamilias, mesaVertice, mesaPlaton],
    laboratorioIdeas: {
      'esquinas-3d': ['euler'],
      'desarrollo-3d': ['elementos'],
      familias: ['euler'],
      vertice: ['regulares'],
      'cinco-regulares': ['regulares'],
    },
    ideas: [elemIdea, eulerIdea, regIdea, medIdea],
  };
});
