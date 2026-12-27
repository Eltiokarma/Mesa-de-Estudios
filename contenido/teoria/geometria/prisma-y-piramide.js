/*
 * Teoría de «Prisma y pirámide» (geometria.prisma-y-piramide). Molde: docs/teoria.md. Propuesta:
 * docs/etapa19/propuesta-geometria.prisma-y-piramide.md (etapa 19, 23 dic 2026; criterio delegado). Fuentes:
 * docs/investigacion/etapas-17-20/geometria.prisma-y-piramide.md (por verificar) y
 * docs/investigacion/geometria-ideas-erroneas.md; Euclides, Elementos XI y XII; papiro de Moscú, problema 14.
 * Compañera: Neri (nutria). Pieza: geo-figura en 3D; los sólidos se arman con su casco convexo (caras calculadas).
 *
 * Ficha de tarea
 *   Promesa: separar altura de arista y de apotema, y área de volumen, en prismas, pirámides y sus troncos.
 *   Persona y condiciones: postulante de 5.º de secundaria, celular a 360 px, sin audio, quizás sin conexión.
 *   Resultado observable: área lateral, total y volumen de prismas rectos y de cajas; volumen y sección recta del prisma
 *     oblicuo; apotema, área lateral y altura de la pirámide regular; volumen de la pirámide (un tercio); corte paralelo
 *     con k, k² y k³ y volumen del tronco de pirámide; volumen y área lateral del tronco de prisma.
 *   Orden de atención: 1.º la figura y su lectura · 2.º la pregunta · acción: «Comprobar» · fondo: Neri.
 *   Duda que resuelve: «¿cuál es la base si el prisma está echado?», «¿la arista inclinada es la altura?», «¿cada cara
 *     sube por la altura?», «¿por qué un tercio?» y «¿por qué el tronco no es el promedio de las bases?».
 *
 * Notación (propuesta §5): h la altura (perpendicular); h₁, h₂, h₃ las aristas del tronco de prisma; e la arista
 * lateral; θ su ángulo con la base; B el área de la base (B₁, B₂ las del tronco); p el semiperímetro (2p el
 * perímetro); ℓ el lado de la base regular; r la apotema de la base; R del centro a un vértice; Ap la apotema de la
 * pirámide; a, b, c las medidas de una caja; D su diagonal; x el corte de un cartón; S la sección recta; k la razón de
 * semejanza. Ningún punto de las figuras lleva letra (V es el volumen): las alternativas se nombran por su valor.
 * Colores (propuesta §6): h turquesa (c-i); Ap y k naranja (c-o; nunca en un mismo problema); lo pedido violeta
 * (c-f); θ carmín (c-h). Sin verde. La arista lateral, la base y los lados van en tinta.
 * Códigos: GE2, GE14, GE20, GE21 (docs/investigacion/geometria-ideas-erroneas.md); GE-PP1 a GE-PP7 son hipótesis.
 * Cuentas: contenido/teoria/geometria/prisma-y-piramide.test.js rehace cada respuesta leyendo el texto, con fórmulas
 * escritas aparte y, en las pirámides, con coordenadas.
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
  const f = (n, d = 2) => Kit.formatear(n, d);
  const dO = t => ({ v: 'c-o', t }), dI = t => ({ v: 'c-i', t }), dF = t => ({ v: 'c-f', t }), dH = t => ({ v: 'c-h', t });
  // Los rótulos del dibujo son texto: un dato con color (dI, dO…) deja su texto; el color lo pone el segmento.
  const tx = x => (x && typeof x === 'object' ? x.t : x);
  const SEP = '   ·   ';   // separa dos relaciones en una lectura o ecuación
  const FL = '   →   ';
  // Una relación que no se parte en dos líneas: sus espacios pasan a espacios duros; los separadores no.
  const junto = x => (typeof x === 'string' ? (x === SEP || x === FL ? x : x.replace(/(?<! ) (?! )/g, '\u00a0')) : Array.isArray(x) ? x.map(junto) : x && x.t ? Object.assign({}, x, { t: junto(x.t) }) : x);
  const nb = t => t.replace(/ /g, '\u00a0');
  const AL = c => ({ sub: [c('A'), 'L'] }), AT = c => ({ sub: [c('A'), 'T'] });
  const tinta = t => t;
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Las opciones: la correcta y los errores que dan un valor distinto; 4 si se puede. Un distractor a menos del 2 % de
  // la correcta, o que no es positivo, se deja fuera. Dos textos iguales, una sola vez.
  function ops(correcta, distractores, fmt, n = 4) {
    const cv = typeof correcta === 'object' ? correcta : { valor: correcta, texto: fmt(correcta) };
    const vistos = new Set([cv.texto]);
    const out = [{ id: 'c', texto: cv.texto, correcta: true }];
    for (const d of distractores) {
      if (d.valor !== undefined) {
        if (!Number.isFinite(d.valor) || d.valor <= 0) continue;
        if (Math.abs(d.valor - cv.valor) < 0.02 * Math.abs(cv.valor)) continue;
      }
      const txt = d.texto || fmt(d.valor);
      if (vistos.has(txt)) continue;
      vistos.add(txt);
      out.push({ id: d.id, texto: txt, error: d.error, siFuera: typeof d.siFuera === 'function' ? d.siFuera(txt) : d.siFuera });
    }
    return out.slice(0, n);
  }
  // «Ahora tú» no repite un ejemplo de su idea ni la predicción: firma de números y pregunta.
  // Firma de un problema: sus números en orden. Dos problemas con los mismos datos cuentan como el mismo, aunque cambie
  // la unidad o la forma de preguntar (la lona de la Predice 3 y el área lateral de «Ahora tú», lector en frío, 23 dic).
  const firmaDe = t => (Kit.plano(t).match(/\d+(?:,\d+)?/g) || []).join(' ');
  const firmasDe = (ejs, mas = []) => new Set(ejs.map(e => firmaDe(e.enunciado)).concat(mas.map(firmaDe)));
  function conCuatro(caso, r, vetadas) {
    for (let i = 0; i < 400; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && !(vetadas && vetadas.has(firmaDe(c.pregunta)))) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  const cm = x => `${f(x)} cm`, cm2 = x => `${f(x)} cm²`, cm3 = x => `${f(x)} cm³`, m2 = x => `${f(x)} m²`, m3 = x => `${f(x)} m³`;
  // Raíz exacta k√n (sin «1√») de un entero n que no es cuadrado; si lo es, el entero.
  function raiz(n) {
    let k = 1, m = n;
    for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; }
    return m === 1 ? `${k}` : k === 1 ? `√${m}` : `${k}√${m}`;
  }
  const pt = (id, p, o = {}) => Object.assign({ id, x: p[0], y: p[1], z: p[2] }, o);
  const frac = (a, b) => ({ frac: [a, b] });

  // ---------- Vectores, casco convexo y marcas 3D ----------
  const sum = (...vs) => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]]);
  const por = (v, k) => [v[0] * k, v[1] * k, v[2] * k];
  const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const uni = v => por(v, 1 / Math.hypot(v[0], v[1], v[2]));
  function casco(P) {
    const caras = [], vistas = new Set(), n = P.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      const c = cruz(res(P[j], P[i]), res(P[k], P[i]));
      if (Math.hypot(...c) < 1e-9) continue;
      let nr = uni(c), d = pto(nr, P[i]);
      const lados = P.map(p => pto(nr, p) - d);
      if (lados.every(x => x >= -1e-7)) { nr = por(nr, -1); d = -d; } else if (!lados.every(x => x <= 1e-7)) continue;
      const cop = P.map((p, m) => m).filter(m => Math.abs(pto(nr, P[m]) - d) < 1e-7), clave = cop.join(',');
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      const cen = por(cop.reduce((s, m) => sum(s, P[m]), [0, 0, 0]), 1 / cop.length);
      const u = uni(res(P[cop[0]], cen)), w = cruz(nr, u), ang = m => Math.atan2(pto(res(P[m], cen), w), pto(res(P[m], cen), u));
      caras.push(cop.sort((a, b) => ang(a) - ang(b)));
    }
    return caras;
  }
  const escuadra = (V, u, w, s = 0.28, o = {}) => Object.assign({ puntos: [V, sum(V, por(uni(u), s)), sum(V, por(uni(u), s), por(uni(w), s)), sum(V, por(uni(w), s))], sinBorde: false, opacidad: 0.05 }, o);
  const arco3 = (V, u, v, r, n = 16) => {
    const a = uni(u), b = uni(v), c = Math.max(-1, Math.min(1, pto(a, b))), t = Math.acos(c), w = uni(res(b, por(a, c)));
    const p = k => sum(V, por(a, r * Math.cos(t * k)), por(w, r * Math.sin(t * k)));
    return { puntos: Array.from({ length: n + 1 }, (_, k) => p(k / n)), rotulo: sum(V, por(a, (r + 0.55) * Math.cos(t / 2)), por(w, (r + 0.55) * Math.sin(t / 2))) };
  };
  const TD = { giro: -28, alza: 22 };
  // La proyección de geo-figura (la misma cuenta), para encuadrar una figura con su vista fija.
  const proy = td => { const g = U.rad(td.giro || 0), a = U.rad(td.alza || 0); return p => { const x1 = p[0] * Math.cos(g) + p[2] * Math.sin(g), z1 = -p[0] * Math.sin(g) + p[2] * Math.cos(g); return [x1, p[1] * Math.cos(a) - z1 * Math.sin(a)]; }; };
  function vistaDe(P, td = TD, mx = 0.55, my = 0.45) {
    const q = P.map(proy(td)), xs = q.map(p => p[0]), ys = q.map(p => p[1]);
    return { x: [Math.min(...xs) - mx, Math.max(...xs) + mx], y: [Math.min(...ys) - my, Math.max(...ys) + my] };
  }
  // Un sólido en tinta desde sus puntos: ids <pre>0…, sin marcar los vértices.
  const cuerpo = (P, pre, o = {}) => ({
    puntos: P.map((p, i) => pt(pre + i, p, { sinPunto: true, desde: o.desde, hasta: o.hasta })),
    solido: Object.assign({ caras: casco(P).map(c => c.map(i => pre + i)) }, o.color ? { color: o.color } : {}, o.desde !== undefined ? { desde: o.desde } : {}, o.hasta !== undefined ? { hasta: o.hasta } : {}),
  });
  const rot = (p, texto, color, o = {}) => Object.assign({ x: p[0], y: p[1], z: p[2], texto, color }, o);
  // Gesto directo (docs/teoria.md §4b): la manija vive en el viewBox de geo-figura; G.sobreRecta da el parámetro t a lo
  // largo de una recta del espacio, elegida para que t sea el valor del control.
  const enPantalla = (datos, p) => G.aPantalla(datos, p);
  const sobre = (datos, A, B, p) => G.sobreRecta(datos, A, B, p);
  const enPlano = (datos, O, e1, e2, p) => {
    const g = G.geometria(datos), a = g.S(O), b = g.S(sum(O, e1)), c = g.S(sum(O, e2));
    const m = [b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]], x = p.x - a[0], y = p.y - a[1], det = m[0] * m[3] - m[2] * m[1];
    return [(x * m[3] - m[2] * y) / det, (m[0] * y - x * m[1]) / det];
  };

  // ---------- Prismas rectos de pie y cajas ----------
  // base: lista de [x, z] del problema (el primer lado va adelante); h: el alto; o.e: escala; o.lados: rótulo de cada
  // lado de la base (null, sin rótulo); o.h: rótulo de la altura (turquesa, en la arista de adelante a la derecha);
  // o.alt; o.vista (fija para el juego); o.bases: las dos bases sombreadas.
  function prismaDe(base, h, o = {}) {
    const e = o.e || 0.42, n = base.length, cx = base.reduce((s, p) => s + p[0], 0) / n, cz = base.reduce((s, p) => s + p[1], 0) / n;
    const Bp = base.map(([x, z]) => [(x - cx) * e, -h * e / 2, -(z - cz) * e]), Tp = Bp.map(p => [p[0], p[1] + h * e, p[2]]);
    const P = [...Bp, ...Tp], S = cuerpo(P, 'S'), k = o.hEn ?? 1;
    // o.arriba: rótulos de los lados de la base de arriba (se ven enteros desde lo alto), afuera de la cara.
    const lados = [...(o.lados || []).map((t, i) => (t == null ? null : { de: 'S' + i, a: 'S' + ((i + 1) % n), texto: tx(t), grosor: 'fino' })),
      ...(o.arriba || []).map((t, i) => (t == null ? null : { de: 'S' + (i + n), a: 'S' + ((i + 1) % n + n), texto: tx(t), grosor: 'fino', lado: 1 }))].filter(Boolean);
    return {
      alt: o.alt, tresD: o.tresD || TD, vista: o.vista || vistaDe(P, o.tresD || TD, 0.75, 0.5), alto: o.alto,
      puntos: S.puntos, solidos: [S.solido],
      regiones: o.bases ? [{ puntos: Bp, opacidad: 0.12, sinBorde: true }, { puntos: Tp, opacidad: 0.12, sinBorde: true }] : [],
      segmentos: [...lados, ...(o.h !== undefined ? [{ de: 'S' + k, a: 'S' + (k + n), color: 'i', grosor: 'variable', texto: tx(o.h) }] : [])],
      rotulos: o.rotulos || [],
    };
  }
  // El forro desplegado (plano): las caras laterales en una tira de ancho 2p y alto h, con las dos bases pegadas al
  // primer lado. Los anchos de las caras van abajo; h, en el borde derecho (turquesa).
  function netoDe(base, h, o = {}) {
    const n = base.length, L = base.map((p, i) => U.dist(p, base[(i + 1) % n])), per = L.reduce((s, x) => s + x, 0);
    const xs = L.reduce((acc, x) => acc.concat(acc[acc.length - 1] + x), [0]), zmax = Math.max(...base.map(p => p[1]));
    const puntos = xs.flatMap((x, i) => [pt('b' + i, [x, 0, 0], { sinPunto: true }), pt('t' + i, [x, h, 0], { sinPunto: true })]);
    const segs = [];
    for (let i = 0; i <= n; i++) segs.push({ de: 'b' + i, a: 't' + i, grosor: i === 0 || i === n ? 'contorno' : 'fino', color: i === n ? 'i' : undefined, texto: i === n ? tx(o.h) : undefined });
    for (let i = 0; i < n; i++) segs.push({ de: 'b' + i, a: 'b' + (i + 1), texto: i === 0 ? undefined : f(L[i]) }, { de: 't' + i, a: 't' + (i + 1) });
    return {
      alt: o.alt, vista: { x: [-0.8, per + 1.6], y: [-zmax - 0.7, h + zmax + 0.5] }, puntos,
      regiones: [{ puntos: [[0, 0], [per, 0], [per, h], [0, h]], opacidad: 0.1, sinBorde: true },
        { puntos: base.map(([x, z]) => [x, h + z]), opacidad: 0.14 }, { puntos: base.map(([x, z]) => [x, -z]), opacidad: 0.14 }],
      segmentos: segs,
    };
  }
  // Una caja de largo a, ancho b y alto c: largo y ancho en la base, el alto en turquesa (es su h).
  const cajaFig = (a, b, c, o = {}) => prismaDe([[0, 0], [a, 0], [a, b], [0, b]], c, Object.assign({ lados: [o.ta ?? `${f(a)}`, o.tb ?? `${f(b)}`, null, null], h: o.tc ?? `${f(c)}` }, o));

  // «Así se resuelve» sale del mismo caso que «Ahora tú» (regla 1): cada caso trae su pregunta, sus opciones, su
  // solución corta y sus pasos; resolver() lo pasa al formato de «Así se resuelve».
  const resolver = c => ({ enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo || null,
    pasos: [{ tipo: 'pide', texto: c.pasos.pide }, { tipo: 'datos', texto: c.pasos.tengo }, { tipo: 'regla', texto: c.pasos.regla },
      ...c.pasos.cuentas.map(q => Object.assign({ tipo: 'cuentas' }, q)), { tipo: 'sentido', texto: c.pasos.sentido }],
    respuesta: c.respuesta });
  const ahora = c => ({ pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: c.opciones, solucion: c.solucion });

  // Datos (contrato, punto 13): definiciones y fórmulas, nunca el paso hecho.
  const D = {
    bases: 'Bases de un prisma: las dos caras iguales y paralelas, aunque el prisma esté echado.',
    vPrisma: 'Volumen de un prisma: V = B · h (área de la base por la altura).',
    alRecto: 'Área lateral de un prisma recto: 2p · h, con 2p el perímetro de la base.',
    atPrisma: 'Área total de un prisma: el área lateral más las dos bases.',
    vCaja: 'Caja de largo a, ancho b y alto c: V = abc.',
    atCaja: 'Área total de una caja: 2(ab + bc + ca).',
    dCaja: 'Diagonal de una caja: D = √(a² + b² + c²).',
    triangulo: 'Área de un triángulo: base por altura entre 2.',
    trapecio: 'Área de un trapecio: (base mayor + base menor) ÷ 2 por la altura.',
    pit: 'Teorema de Pitágoras: el cuadrado de la hipotenusa es la suma de los cuadrados de los catetos.',
    litro: '1 m³ = 1000 L.',
    cubo: 'Cubo de arista a: área total 6a², volumen a³.',
    vOblicuo: 'Volumen de todo prisma: V = B · h, con h perpendicular a las bases.',
    hTheta: 'Si la arista lateral e forma un ángulo θ con la base: h\u00a0=\u00a0e\u00a0·\u00a0sen\u00a0θ.',
    seccion: 'Sección recta S: el corte perpendicular a las aristas laterales. V = S · e.',
    alSeccion: 'Área lateral de un prisma oblicuo: perímetro de la sección recta por e.',
    alPir: 'Área lateral de una pirámide regular: semiperímetro de la base por la apotema, p · Ap.',
    apPit: 'Ap² = h² + r², donde Ap es la apotema de la pirámide y r, la de la base.',
    ePit: 'Arista lateral: e² = h² + R² (R: del centro de la base a un vértice).',
    atPir: 'Área total de una pirámide: el área lateral más la base.',
    cuadrado: 'En una base cuadrada de lado ℓ: r = ℓ ÷ 2 y R = ℓ√2 ÷ 2 (la mitad de la diagonal).',
    vPir: 'Volumen de una pirámide: V = B · h ÷ 3.',
    k: 'Razón de semejanza k: el cociente de dos largos que se corresponden.',
    k23: 'Sólidos semejantes con razón k: áreas en razón k², volúmenes en razón k³.',
    vTronco: 'Tronco de pirámide: V = h ÷ 3 · (B₁ + B₂ + √(B₁ · B₂)).',
    vTP: 'Tronco de prisma triangular recto: V = B · (h₁ + h₂ + h₃) ÷ 3.',
    hexagono: 'Hexágono regular de lado ℓ: seis triángulos equiláteros, área 6 · ℓ²√3 ÷ 4.',
    equilatero: 'Triángulo equilátero de lado ℓ: altura ℓ√3 ÷ 2, área ℓ²√3 ÷ 4.',
    alTP: 'Cada cara lateral de un tronco de prisma recto es un trapecio de altura igual al lado de la base.',
  };
  // Sen y cos de los ángulos de academia (37°, 53°, 30°, 60°): el valor, nunca el paso hecho.
  const NOTABLES = { 30: 'sen 30° = 1/2', 37: 'sen 37° = 3/5', 45: 'sen 45° = √2/2', 53: 'sen 53° = 4/5', 60: 'sen 60° = √3/2' };

  // ======================= Idea 1: prisma recto, forro y volumen =======================
  // Cambia: la base y el alto · Permanece: prisma recto de pie · Progresa: V = B · h y A_L = 2p · h · Se reserva: el
  // prisma echado (la carpa de la Predice) · Debe verse: el forro lateral es un rectángulo de 2p por h.
  const BASES = {
    triangulo: { P: [[0, 0], [4, 0], [0, 3]], B: 6, per: 12, txt: 'triángulo de 6 cm²', lados: ['4', null, null], arriba: [null, '5', '3'] },
    cuadrado: { P: [[0, 0], [3, 0], [3, 3], [0, 3]], B: 9, per: 12, txt: 'cuadrado de 9 cm²', lados: ['3', '3', null, null] },
    rectangulo: { P: [[0, 0], [5, 0], [5, 2], [0, 2]], B: 10, per: 14, txt: 'rectángulo de 10 cm²', lados: ['5', '2', null, null] },
  };
  const E1 = 0.62, TD1 = { giro: -32, alza: 34 };
  const VISTA1 = (() => {
    const P = Object.values(BASES).flatMap(b => { const n = b.P.length, cx = b.P.reduce((s, p) => s + p[0], 0) / n, cz = b.P.reduce((s, p) => s + p[1], 0) / n;
      return b.P.flatMap(([x, z]) => [[(x - cx) * E1, -6 * E1 / 2, -(z - cz) * E1], [(x - cx) * E1, 6 * E1 / 2, -(z - cz) * E1]]); });
    return vistaDe(P, TD1, 0.6, 0.4);
  })();
  const prisma1 = v => {
    const b = BASES[v.base], V = b.B * v.h, A = b.per * v.h;
    if (v.forro === 'abierto') return netoDe(b.P, v.h, { h: `${v.h}`, alt: `El forro lateral desplegado: un rectángulo de ${b.per} cm de ancho, el perímetro de la base, y ${v.h} cm de alto; mide ${b.per} · ${v.h} = ${A} cm². Arriba y abajo, las dos bases.` });
    return prismaDe(b.P, v.h, { e: E1, vista: VISTA1, tresD: TD1, lados: b.lados, arriba: b.arriba, h: `${v.h}`, bases: true,
      alt: `Prisma recto de pie con base de ${b.txt} y ${v.h} cm de alto: volumen ${b.B} · ${v.h} = ${V} cm³.` });
  };
  // La carpa de la Predice: frentes triangulares de ancho w y alto t, largo L (m). Apoyada en el piso rectangular.
  function carpaFig(w, t, L, o = {}) {
    const e = o.e || 0.42, k = o.pasos || {}, y0 = -t * e / 2, z0 = L * e / 2;
    const fr = [[-w * e / 2, y0, z0], [w * e / 2, y0, z0], [0, y0 + t * e, z0]], at = fr.map(p => [p[0], p[1], -z0]);
    const S = cuerpo([...fr, ...at], 'S'), td = o.tresD || { giro: -40, alza: 18 };
    const lado = Math.hypot(w / 2, t), u = o.u || 'm';
    return {
      alt: o.alt, tresD: td, vista: vistaDe([...fr, ...at], td, 0.85, 0.5),
      puntos: [...S.puntos, pt('M', [0, y0, z0], { sinPunto: true })],
      solidos: [S.solido],
      regiones: o.bases ? [{ puntos: fr, opacidad: 0.22, desde: k.b || 0 }, { puntos: at, opacidad: 0.22, desde: k.b || 0 }] : [],
      segmentos: [{ de: 'S0', a: 'S1', grosor: 'fino', texto: `${f(w)} ${u}` }, { de: 'S0', a: 'S2', grosor: 'fino', texto: `${f(lado)} ${u}`, lado: 1 },
        ...(o.sinAlto ? [] : [{ de: 'M', a: 'S2', discontinua: true, grosor: 'fino', texto: `${f(t)} ${u}`, lado: -1 }]),
        { de: 'S1', a: 'S4', color: o.hLargo ? 'i' : undefined, grosor: o.hLargo ? 'variable' : 'fino', texto: tx(o.hLargo) ? `h = ${f(L)} ${u}` : `${f(L)} ${u}`, desde: o.hLargo ? k.h || 0 : 0 }],
    };
  }

  // Ejemplos de la idea 1. Cuentas rehechas en prisma-y-piramide.test.js (fórmulas escritas aparte que leen el texto).
  const EJ1 = [];
  EJ1.push({ nivel: 1, titulo: 'Una caja de zapatos',
    figura: fig(cajaFig(30, 18, 12, { e: 0.075, ta: '30 cm', tb: '18 cm', tc: '12 cm', alt: 'Una caja de zapatos de 30 cm de largo, 18 cm de ancho y 12 cm de alto.' })),
    enunciado: 'Una caja de zapatos mide 30 cm de largo, 18 cm de ancho y 12 cm de alto. ¿Cuál es su volumen?',
    datos: [D.vCaja],
    solucion: [{ texto: 'Se multiplican las tres medidas: el largo por el ancho da la base, y la base por el alto.', ecuacion: junto(['V = 30 · 18 · 12 = ', dF('6480 cm³')]) }],
    respuesta: [dF(`${f(6480)} cm³`)] });
  EJ1.push({ nivel: 1, titulo: 'Un trozo de queso',
    enunciado: 'Un trozo de queso tiene forma de prisma de base triangular. Su base mide 15 cm² y su altura, 8 cm. ¿Cuál es su volumen?',
    datos: [D.vPrisma],
    solucion: [{ texto: 'Base por altura, con la base que da el enunciado:', ecuacion: junto(['V = 15 · ', dI('8'), ' = ', dF('120 cm³')]) }],
    respuesta: [dF('120 cm³')] });
  EJ1.push({ nivel: 1, titulo: 'El forro de una columna',
    figura: fig(prismaDe([[0, 0], [5, 0], [5, 5], [0, 5]], 12, { e: 0.2, lados: ['5 cm', '5 cm', null, null], h: '12 cm', alt: 'Un prisma recto de base cuadrada de 5 cm de lado y 12 cm de alto.' })),
    enunciado: 'Una columna de cartón tiene forma de prisma recto de base cuadrada de 5 cm de lado y 12 cm de alto. ¿Cuánto mide su área lateral?',
    datos: [D.alRecto],
    solucion: [{ texto: 'Las cuatro caras laterales son rectángulos de 12 cm de alto. Juntas forman una tira tan ancha como el perímetro de la base:', ecuacion: junto(['2p = 4 · 5 = 20']) },
      { texto: 'El área lateral es esa tira:', ecuacion: junto([AL(dF), ' = 20 · ', dI('12'), ' = ', dF('240 cm²')]) }],
    respuesta: [dF('240 cm²')] });
  EJ1.push({ nivel: 1, titulo: 'Forrar una caja',
    enunciado: 'Una caja cerrada mide 10 cm de largo, 6 cm de ancho y 4 cm de alto. ¿Cuánto papel se necesita para forrarla entera?',
    datos: [D.atCaja],
    solucion: [{ texto: 'La caja tiene tres pares de caras iguales: 10 por 6, 6 por 4 y 10 por 4.', ecuacion: junto(['2(60 + 24 + 40) = ', dF('248 cm²')]) }],
    respuesta: [dF('248 cm²')] });
  EJ1.push({ nivel: 1, titulo: 'Las bases de un chocolate',
    figura: fig(carpaFig(3, 2.6, 8, { e: 0.26, alt: 'Una barra de chocolate con forma de prisma de base triangular, echada sobre una cara rectangular.' })),
    enunciado: 'Una barra de chocolate tiene forma de prisma de base triangular y está echada sobre una cara rectangular. ¿Cuáles son sus bases?',
    datos: [D.bases],
    solucion: [{ texto: 'Las únicas caras iguales y paralelas son los dos triángulos de las puntas. Las tres caras rectangulares, también la que toca la mesa, son caras laterales.' }],
    respuesta: 'Los dos triángulos de las puntas.' });
  EJ1.push({ nivel: 2, titulo: 'Un prisma de base triangular',
    enunciado: 'Un prisma recto tiene por base un triángulo rectángulo de catetos 6 cm y 8 cm, y mide 10 cm de alto. ¿Cuál es su área total?',
    datos: [D.pit, D.triangulo, D.alRecto, D.atPrisma],
    solucion: [{ texto: 'La hipotenusa de la base mide √(36 + 64) = 10. El perímetro es 6 + 8 + 10 = 24.', ecuacion: junto([AL(tinta), ' = 24 · ', dI('10'), ' = 240']) },
      { texto: 'Cada base mide 6 · 8 ÷ 2 = 24 cm², y son dos:', ecuacion: junto([AT(dF), ' = 240 + 2 · 24 = ', dF('288 cm²')]) }],
    respuesta: [dF('288 cm²')] });
  EJ1.push({ nivel: 2, titulo: 'Una carpa chica',
    figura: fig(carpaFig(4, 1.5, 3, { alt: 'Una carpa con frentes triangulares de 4 m de ancho y 1,5 m de alto, lados de 2,5 m y 3 m de largo.' })),
    enunciado: 'Una carpa tiene frentes triangulares de 4 m de ancho y 1,5 m de alto, y mide 3 m de largo. ¿Cuánto aire cabe dentro?',
    datos: [D.bases, D.triangulo, D.vPrisma],
    solucion: [{ texto: 'Las bases son los frentes triangulares, aunque la carpa se apoye en el piso:', ecuacion: junto(['B = 4 · 1,5 ÷ 2 = 3']) },
      { texto: 'La altura del prisma es la distancia entre los frentes, el largo:', ecuacion: junto(['V = 3 · ', dI('3'), ' = ', dF('9 m³')]) }],
    respuesta: [dF('9 m³')] });
  EJ1.push({ nivel: 2, titulo: 'Del área al volumen',
    enunciado: 'Un cubo de madera necesita 150 cm² de pintura para cubrir todas sus caras. ¿Cuál es su volumen?',
    datos: [D.cubo],
    solucion: [{ texto: 'Primero la arista, con el área total:', ecuacion: junto(['6a² = 150', FL, 'a² = 25', FL, 'a = 5']) },
      { texto: 'Después el volumen:', ecuacion: junto(['V = 5³ = ', dF('125 cm³')]) }],
    respuesta: [dF('125 cm³')] });
  EJ1.push({ nivel: 2, titulo: 'Los litros de una cisterna',
    enunciado: 'Una cisterna con forma de caja mide por dentro 2 m de largo, 1,5 m de ancho y 1,2 m de alto. ¿Cuántos litros le caben?',
    datos: [D.vCaja, D.litro],
    solucion: [{ texto: 'El volumen, en metros cúbicos:', ecuacion: junto(['V = 2 · 1,5 · 1,2 = 3,6']) },
      { texto: 'Cada metro cúbico son 1000 litros:', ecuacion: junto(['3,6 · 1000 = ', dF('3600 L')]) }],
    respuesta: [dF(`${f(3600)} L`)] });
  EJ1.push({ nivel: 2, titulo: 'La piedra en la pecera',
    figura: fig(cajaFig(40, 25, 30, { e: 0.06, ta: '40 cm', tb: '25 cm', tc: '30 cm', alt: 'Una pecera con forma de caja de 40 cm de largo y 25 cm de ancho, con agua.' })),
    enunciado: 'Una pecera tiene base de 40 cm por 25 cm. Al echar una piedra, el agua sube de 20 cm a 22 cm de alto. ¿Cuál es el volumen de la piedra?',
    datos: [D.vCaja],
    solucion: [{ texto: 'La piedra ocupa lo que subió el agua: una capa de 40 por 25 y de 22 − 20 = 2 cm de alto.', ecuacion: junto(['40 · 25 · ', dI('2'), ' = ', dF('2000 cm³')]) }],
    respuesta: [dF(`${f(2000)} cm³`)] });
  EJ1.push({ nivel: 3, titulo: 'La caja del cartón',
    enunciado: 'De un cartón de 30 cm por 20 cm se corta un cuadrado de 5 cm de lado en cada esquina y se doblan los bordes para armar una caja sin tapa. ¿Cuál es su volumen?',
    datos: [D.vCaja],
    alternativas: [`${f(1875)} cm³`, `${f(3000)} cm³`, `${f(1000)} cm³`, '200 cm³', `${f(2000)} cm³`],
    solucion: [{ texto: 'Cada lado pierde dos cortes, uno en cada punta: el fondo mide 30 − 10 = 20 por 20 − 10 = 10. El alto es lo que se dobló, 5 cm.', ecuacion: junto(['V = 20 · 10 · ', dI('5'), ' = ', dF('1000 cm³')]) },
      { texto: '1875 cm³ quita un solo corte por lado (25 por 15); 3000 cm³ no quita nada; 200 cm³ es el área del fondo; 2000 cm³ toma 10 cm de alto, dos cortes en vez de uno.' }],
    respuesta: [dF(`${f(1000)} cm³`)] });
  EJ1.push({ nivel: 3, titulo: 'El volumen da el forro',
    enunciado: 'Un prisma recto tiene por base un triángulo rectángulo de catetos 6 cm y 8 cm. Su volumen es 240 cm³. ¿Cuánto mide su área lateral?',
    datos: [D.pit, D.triangulo, D.vPrisma, D.alRecto],
    alternativas: ['288 cm²', '240 cm²', '120 cm²', '140 cm²', '24 cm²'],
    solucion: [{ texto: 'La base mide 6 · 8 ÷ 2 = 24 cm². Con el volumen sale la altura:', ecuacion: junto(['24 · ', dI('h'), ' = 240', FL, dI('h'), ' = 10']) },
      { texto: 'La hipotenusa mide 10 y el perímetro, 6 + 8 + 10 = 24:', ecuacion: junto([AL(dF), ' = 24 · ', dI('10'), ' = ', dF('240 cm²')]) },
      { texto: '288 cm² suma las dos bases (es el área total); 120 cm² toma la base sin dividir entre 2; 140 cm² olvida la hipotenusa; 24 cm² es el área de la base.' }],
    respuesta: [dF('240 cm²')] });
  EJ1.push({ nivel: 3, titulo: 'Una rampa de cemento',
    enunciado: 'Una rampa de 2 m de ancho tiene un bloque de 6 m de largo y 1 m de alto, y luego una cuña de 3 m de largo que baja hasta el piso. ¿Cuánto cemento lleva?',
    datos: [D.vCaja, D.triangulo, D.vPrisma],
    alternativas: ['18 m³', '12 m³', '13,5 m³', '15 m³', '3 m³'],
    solucion: [{ texto: 'El bloque es una caja:', ecuacion: junto(['6 · 2 · 1 = 12']) },
      { texto: 'La cuña es un prisma echado: sus bases son los dos triángulos de los costados, de 3 · 1 ÷ 2 = 1,5 m², y entre ellos hay 2 m.', ecuacion: junto(['1,5 · 2 = 3', FL, '12 + 3 = ', dF('15 m³')]) },
      { texto: '18 m³ toma la cuña sin dividir entre 2; 12 m³ es el bloque solo; 13,5 m³ suma el triángulo sin multiplicarlo por el ancho; 3 m³ es la cuña sola.' }],
    respuesta: [dF('15 m³')] });
  EJ1.push({ nivel: 3, titulo: 'Una piscina con declive',
    // La piscina de costado: 20 m de largo, 8 m de ancho, 1 m de hondo a la izquierda y 3 m a la derecha (a escala).
    figura: fig((() => { const s = 0.16, x = 10 * s, z = 4 * s, y = 1.5 * s; const P = [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [-x, y - s, z], [x, y - 3 * s, z], [x, y - 3 * s, -z], [-x, y - s, -z]];
      const A = cuerpo(P, 'S'), td = { giro: -18, alza: 26 }; return { alt: 'Una piscina de 20 m de largo y 8 m de ancho; de costado, su fondo baja en línea recta de 1 m a 3 m de hondo.', tresD: td, vista: vistaDe(P, td, 0.75, 0.55),
        puntos: A.puntos, solidos: [A.solido], regiones: [{ puntos: [P[0], P[1], P[5], P[4]], opacidad: 0.22 }],
        segmentos: [{ de: 'S3', a: 'S2', grosor: 'fino', texto: '20 m', lado: 1 }, { de: 'S0', a: 'S3', grosor: 'fino', texto: '8 m', lado: 1 }, { de: 'S0', a: 'S4', grosor: 'fino', texto: '1 m', lado: 1 }, { de: 'S2', a: 'S6', grosor: 'fino', texto: '3 m', lado: 1 }] }; })()),
    enunciado: 'Una piscina mide 20 m de largo y 8 m de ancho. Su fondo baja en línea recta de 1 m de hondo en un extremo a 3 m en el otro. ¿Cuánta agua le cabe llena?',
    datos: [D.trapecio, D.vPrisma, D.bases],
    alternativas: ['480 m³', '160 m³', '640 m³', '40 m³', '320 m³'],
    solucion: [{ texto: 'Vista de costado, el agua es un trapecio de bases 1 y 3 y de 20 m de largo. Ese costado es la base del prisma:', ecuacion: junto(['B = (3 + 1) ÷ 2 · 20 = 40']) },
      { texto: 'Entre los dos costados hay 8 m, el ancho:', ecuacion: junto(['V = 40 · ', dI('8'), ' = ', dF('320 m³')]) },
      { texto: '480 m³ toma toda la piscina con 3 m de hondo; 160 m³, con 1 m; 640 m³ suma 1 y 3 sin dividir entre 2; 40 m³ es el área del costado.' }],
    respuesta: [dF('320 m³')] });
  EJ1.push({ nivel: 3, titulo: 'Del prisma al cubo',
    enunciado: 'Un prisma recto de base cuadrada de 2 cm de lado y 16 cm de alto se funde y con ese material se hace un cubo. ¿Cuánto mide la diagonal del cubo?',
    datos: [D.vPrisma, D.cubo, D.dCaja],
    alternativas: ['4√3 cm', '4√2 cm', '12 cm', '8 cm', '16√3 cm'],
    solucion: [{ texto: 'Se conserva el volumen:', ecuacion: junto(['V = 2² · 16 = 64', FL, 'a³ = 64', FL, 'a = 4']) },
      { texto: 'En el cubo las tres medidas son 4:', ecuacion: junto(['D = √(16 + 16 + 16) = ', dF('4√3 cm')]) },
      { texto: '4√2 cm es la diagonal de una cara; 12 cm suma tres aristas; 8 cm saca la raíz cuadrada de 64 en vez de la cúbica; 16√3 cm toma el alto del prisma como arista.' }],
    respuesta: [dF('4√3 cm')] });

  // «Ahora tú» y «Así se resuelve» de la idea 1. Cuatro tipos: prisma recto (área lateral, total o volumen), prisma
  // echado (identificar la base), caja (volumen, área total o diagonal) y caja abierta de un cartón.
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
  function recto1(r) {
    const tri = r() < 0.5, pide = r.de(['AL', 'AT', 'V']), h = r.ent(4, 15);
    let B, per, desc, pasoB, datos;
    if (tri) {
      const [p, q, s] = r.de(TRIPLES); B = p * q / 2; per = p + q + s; desc = `un triángulo rectángulo de catetos ${p} cm y ${q} cm`;
      pasoB = `Hipotenusa: √(${p}² + ${q}²) = ${s}. Perímetro: ${p} + ${q} + ${s} = ${per}. Base: ${p} · ${q} ÷ 2 = ${B}.`;
      datos = [D.pit, D.triangulo];
    } else {
      const a = r.ent(2, 9); B = a * a; per = 4 * a; desc = `un cuadrado de ${a} cm de lado`;
      pasoB = `Perímetro 4 · ${a} = ${per}; base ${a}² = ${B}.`; datos = [];
    }
    const AL_ = per * h, AT_ = AL_ + 2 * B, V_ = B * h, val = { AL: AL_, AT: AT_, V: V_ }[pide], u = pide === 'V' ? cm3 : cm2;
    const que = { AL: 'su área lateral', AT: 'su área total', V: 'su volumen' }[pide];
    const malos = {
      AL: [{ id: 'p', valor: per / 2 * h, error: 'GE-PP2', siFuera: `Multiplicaste bien por h = ${h}, pero con el semiperímetro, ${f(per / 2)}. La tira lateral es tan ancha como todo el perímetro, ${per}.` },
        { id: 'at', valor: AT_, error: 'GE-PP2', siFuera: `Sumaste las dos bases: eso es el área total. El área lateral son solo los costados, ${per} · ${h}.` },
        { id: 'v', valor: V_, error: 'GE14', siFuera: `Multiplicaste la base por la altura: eso es el volumen, en cm³. El forro lateral es el perímetro por la altura.` }],
      AT: [{ id: 'al', valor: AL_, error: 'GE-PP2', siFuera: `Calculaste bien el área lateral, ${AL_} cm². Faltan las dos bases, de ${B} cm² cada una.` },
        { id: 'una', valor: AL_ + B, error: 'GE-PP2', siFuera: `Sumaste una base. El prisma tiene dos, la de arriba y la de abajo.` },
        { id: 'v', valor: V_, error: 'GE14', siFuera: `Multiplicaste la base por la altura: eso es el volumen. El área total suma caras.` }],
      V: [{ id: 'tercio', valor: V_ / 3, error: 'GE20', siFuera: `Dividiste entre 3: ese tercio es de la pirámide. El prisma es la base por la altura, sin dividir.` },
        { id: 'al', valor: AL_, error: 'GE14', siFuera: `Multiplicaste el perímetro por la altura: eso es el área lateral, en cm². El volumen usa el área de la base.` },
        ...(tri ? [{ id: 'sin2', valor: 2 * B * h, error: 'GE-PP2', siFuera: `Tomaste la base como el producto de los catetos, sin dividir entre 2. El triángulo es la mitad de ese rectángulo.` }] : [{ id: 'at', valor: AT_, error: 'GE14', siFuera: 'Sumaste todas las caras: eso es el área total. El volumen es la base por la altura.' }])],
    }[pide];
    const eq = { AL: [AL(tinta), ` = ${per} · `, dI(`${h}`), ' = ', dF(u(AL_))], AT: [AT(tinta), ` = ${per} · ${h} + 2 · ${B} = `, dF(u(AT_))], V: ['V = ', `${B} · `, dI(`${h}`), ' = ', dF(u(V_))] }[pide];
    const pregunta = `Un prisma recto tiene por base ${desc} y mide ${h} cm de alto. ¿Cuánto mide ${que}?`;
    return { pregunta, datos: datos.concat(pide === 'V' ? [D.vPrisma] : pide === 'AL' ? [D.alRecto] : [D.alRecto, D.atPrisma]),
      opciones: ops(val, malos, u), solucion: { texto: pasoB, ecuacion: junto(eq) },
      pasos: { pide: `Piden ${que}, en ${pide === 'V' ? 'cm³' : 'cm²'}.`, tengo: `La base es ${desc}; la altura, ${h} cm.`,
        regla: { AL: 'Las caras laterales forman una tira de ancho 2p y alto h.', AT: 'Área lateral más las dos bases.', V: 'Base por altura.' }[pide],
        cuentas: [{ texto: pasoB }, { texto: 'Con eso:', ecuacion: junto(eq) }],
        sentido: pide === 'V' ? 'El volumen va en cm³: cuenta cubitos de 1 cm de arista.' : 'Un área va en cm²: cuenta cuadraditos de 1 cm de lado.' },
      respuesta: [dF(u(val))] };
  }
  const OBJ_ECHADO = [['Una barra de chocolate', 'cm'], ['Un bloque de queso', 'cm'], ['Una carpa', 'm'], ['Un galpón', 'm']];
  function echado1(r) {
    const [m2_, ht, lado] = r.de([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]), w = 2 * m2_;
    const [obj, u] = r.de(OBJ_ECHADO), L = u === 'm' ? r.ent(3, 9) : r.ent(10, 30);
    const [ww, hh, ll] = u === 'm' ? [w / 2, ht / 2, lado / 2] : [w, ht, lado];
    const B = ww * hh / 2, V = B * L, U3 = x => `${f(x)} ${u}³`;
    const pregunta = `${obj} tiene forma de prisma echado sobre una cara rectangular. Sus frentes son triángulos de ${f(ww)} ${u} de ancho y lados de ${f(ll)} ${u}, y mide ${L} ${u} de largo. ¿Cuál es su volumen?`;
    const hT = `√(${f(ll)}² − ${f(ww / 2)}²) = ${f(hh)}`;
    return { pregunta, datos: [D.bases, D.pit, D.triangulo, D.vPrisma],
      dibujo: fig(carpaFig(ww, hh, L, { e: 2.4 / Math.max(L, ww * 1.6), alt: `${obj}: frentes triangulares de ${f(ww)} ${u} de ancho, lados de ${f(ll)} ${u} y ${L} ${u} de largo.`, sinAlto: true, u })),
      opciones: ops(V, [
        { id: 'piso', valor: ww * L * hh, error: 'GE-PP7', siFuera: `Tomaste como base el piso, de ${f(ww)} por ${L}. Pero las bases son los dos triángulos de los frentes, las caras iguales y paralelas.` },
        { id: 'lado', valor: ww * ll / 2 * L, error: 'GE21', siFuera: `Usaste el lado inclinado, ${f(ll)}, como altura del triángulo. La altura del triángulo baja recta desde la punta y mide ${f(hh)}.` },
        { id: 'tercio', valor: V / 3, error: 'GE20', siFuera: 'Dividiste entre 3: ese tercio es de la pirámide. El prisma es la base por la altura.' },
        { id: 'sin2', valor: 2 * V, error: 'GE-PP2', siFuera: `Tomaste la base como ${f(ww)} · ${f(hh)}, sin dividir entre 2. El triángulo es la mitad.` },
      ], U3),
      solucion: { texto: `La altura del triángulo: ${hT}. La base es el triángulo, ${f(ww)} · ${f(hh)} ÷ 2 = ${f(B)}.`, ecuacion: junto(['V = ', `${f(B)} · `, dI(`${L}`), ' = ', dF(U3(V))]) },
      pasos: { pide: `Piden el volumen, en ${u}³.`, tengo: `Frentes triangulares de ${f(ww)} ${u} de ancho y lados de ${f(ll)} ${u}; largo ${L} ${u}.`,
        regla: 'Las bases son los frentes triangulares; la altura del prisma es el largo.',
        cuentas: [{ texto: 'La altura del triángulo baja recta al medio del ancho:', ecuacion: junto([hT]) }, { texto: 'Base y volumen:', ecuacion: junto([`B = ${f(ww)} · ${f(hh)} ÷ 2 = ${f(B)}`, FL, 'V = ', `${f(B)} · `, dI(`${L}`), ' = ', dF(U3(V))]) }],
        sentido: `El prisma ocupa la mitad de la caja de ${f(ww)} por ${f(hh)} por ${L}.` },
      respuesta: [dF(U3(V))] };
  }
  const CAJAS4 = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [3, 4, 12, 13], [2, 10, 11, 15], [6, 6, 7, 11], [4, 8, 8, 12], [2, 5, 14, 15]];
  function caja1(r) {
    const [a, b, c, Dg] = r.de(CAJAS4), pide = r.de(['V', 'AT', 'D']), obj = r.de(['Una caja', 'Una cajita de cartón', 'Un bloque de madera', 'Un ladrillo de juguete']);
    const V_ = a * b * c, AT_ = 2 * (a * b + b * c + a * c);
    const val = { V: V_, AT: AT_, D: Dg }[pide], u = { V: cm3, AT: cm2, D: cm }[pide];
    const que = { V: 'su volumen', AT: 'su área total', D: 'su diagonal, de una esquina a la opuesta' }[pide];
    const malos = {
      V: [{ id: 'at', valor: AT_, error: 'GE14', siFuera: 'Sumaste las áreas de las caras: eso es el área total. El volumen multiplica las tres medidas.' },
        { id: 'suma', valor: a + b + c, error: 'GE14', siFuera: 'Sumaste las tres medidas. El volumen las multiplica.' },
        { id: 'base', valor: a * b, error: 'GE14', siFuera: `${a} · ${b} es el área de la base. Falta multiplicar por el alto, ${c}.` }],
      AT: [{ id: 'mitad', valor: AT_ / 2, error: 'GE-PP2', siFuera: 'Sumaste una cara de cada par. Cada cara tiene su gemela enfrente: falta multiplicar por 2.' },
        { id: 'v', valor: V_, error: 'GE14', siFuera: 'Multiplicaste las tres medidas: eso es el volumen, en cm³.' },
        { id: 'cuatro', valor: 2 * (a * c + b * c), error: 'GE-PP2', siFuera: 'Sumaste las cuatro caras laterales y olvidaste la tapa y el fondo.' }],
      D: [{ id: 'suma', valor: a + b + c, error: 'GE-PP3', siFuera: 'Sumaste las tres medidas: ese camino va por las aristas y es más largo que la diagonal.' },
        { id: 'cara', valor: Math.hypot(b, c), error: 'GE-PP3', siFuera: 'Esa es la diagonal de una cara. La de la caja cruza por dentro, con las tres medidas.', texto: `${raiz(b * b + c * c)} cm` },
        { id: 'sinraiz', valor: a * a + b * b + c * c, error: 'GE19', siFuera: 'Ese número es D²: falta sacar la raíz cuadrada.' }],
    }[pide];
    const eq = { V: [`V = ${a} · ${b} · ${c} = `, dF(u(V_))], AT: [`2(${a} · ${b} + ${b} · ${c} + ${a} · ${c}) = `, dF(u(AT_))], D: [`D = √(${a}² + ${b}² + ${c}²) = `, dF(u(Dg))] }[pide];
    return { pregunta: `${obj} mide ${a} cm de largo, ${b} cm de ancho y ${c} cm de alto. ¿Cuánto mide ${que}?`, datos: [{ V: D.vCaja, AT: D.atCaja, D: D.dCaja }[pide]],
      opciones: ops(val, malos, u), solucion: { texto: { V: 'Las tres medidas se multiplican.', AT: 'Tres pares de caras iguales.', D: 'Cada medida al cuadrado, una sola vez.' }[pide], ecuacion: junto(eq) },
      pasos: { pide: `Piden ${que}.`, tengo: `Largo ${a} cm, ancho ${b} cm y alto ${c} cm.`, regla: { V: 'V = abc.', AT: 'Área total: 2(ab + bc + ca).', D: 'D = √(a² + b² + c²): Pitágoras dos veces.' }[pide],
        cuentas: [{ texto: 'Con las tres medidas:', ecuacion: junto(eq) }],
        sentido: pide === 'D' ? `La diagonal pasa a la arista más larga, ${Math.max(a, b, c)}, y no llega a la suma, ${a + b + c}.` : pide === 'V' ? 'El volumen va en cm³.' : 'El área va en cm².' },
      respuesta: [dF(u(val))] };
  }
  function carton1(r) {
    const [L, W, x] = r.de([[30, 20, 5], [24, 18, 3], [40, 30, 5], [36, 24, 4], [20, 16, 2], [50, 30, 6], [28, 20, 4], [32, 22, 3]]), pide = r() < 0.6 ? 'V' : 'A';
    const V_ = (L - 2 * x) * (W - 2 * x) * x, A_ = L * W - 4 * x * x, val = pide === 'V' ? V_ : A_, u = pide === 'V' ? cm3 : cm2;
    const malos = pide === 'V' ? [
      { id: 'uno', valor: (L - x) * (W - x) * x, error: 'GE-PP2', siFuera: `Restaste un solo corte por lado. Cada lado pierde ${x} cm en cada punta: le quedan ${L} − ${2 * x} y ${W} − ${2 * x}.` },
      { id: 'nada', valor: L * W * x, error: 'GE-PP2', siFuera: 'Usaste el cartón entero como fondo. Al doblar los bordes, el fondo se achica.' },
      { id: 'fondo', valor: (L - 2 * x) * (W - 2 * x), error: 'GE14', siFuera: `Ese es el área del fondo. Falta multiplicar por el alto, ${x} cm.` },
      { id: 'doble', valor: (L - 2 * x) * (W - 2 * x) * 2 * x, error: 'GE-PP2', siFuera: `Tomaste ${2 * x} cm de alto. El alto es lo que se dobla, ${x} cm.` }]
      : [{ id: 'todo', valor: L * W, error: 'GE-PP2', siFuera: 'Ese es el cartón antes de cortar. Los cuatro cuadraditos salen y no forman parte de la caja.' },
        { id: 'uno', valor: L * W - x * x, error: 'GE-PP2', siFuera: 'Quitaste un solo cuadradito. Se corta uno en cada una de las cuatro esquinas.' },
        { id: 'v', valor: V_, error: 'GE14', siFuera: 'Ese es el volumen de la caja, en cm³. Se pide el cartón que la forma, un área.' }];
    const eq = pide === 'V' ? [`V = ${L - 2 * x} · ${W - 2 * x} · `, dI(`${x}`), ' = ', dF(u(V_))] : [`${L} · ${W} − 4 · ${x}² = `, dF(u(A_))];
    return { pregunta: `De un cartón de ${L} cm por ${W} cm se corta un cuadradito de ${x} cm de lado en cada esquina y se doblan los bordes para armar una caja sin tapa. ¿${pide === 'V' ? 'Cuál es su volumen' : 'Cuánto cartón forma la caja'}?`,
      datos: [pide === 'V' ? D.vCaja : 'Área de un rectángulo: largo por ancho.'],
      opciones: ops(val, malos, u), solucion: { texto: pide === 'V' ? `El fondo mide ${L} − ${2 * x} por ${W} − ${2 * x}; el alto, ${x} cm.` : 'El cartón de la caja es el que queda después de quitar los cuatro cuadraditos.', ecuacion: junto(eq) },
      pasos: { pide: pide === 'V' ? 'Piden el volumen de la caja sin tapa.' : 'Piden el área del cartón que queda en la caja.', tengo: `Cartón de ${L} por ${W}; cuadraditos de ${x} cm en las cuatro esquinas.`,
        regla: pide === 'V' ? 'La caja es un prisma: fondo por alto. El alto es lo que se dobla.' : 'El cartón no cambia de área al doblarlo: solo se quitan los cortes.',
        cuentas: [{ texto: pide === 'V' ? 'Cada lado pierde dos cortes, uno en cada punta:' : 'Se quitan cuatro cuadraditos:', ecuacion: junto(eq) }],
        sentido: pide === 'V' ? 'El fondo es más chico que el cartón, y el alto es un solo corte.' : 'Queda menos que el cartón entero, que era de ' + `${L * W} cm².` },
      respuesta: [dF(u(val))] };
  }
  const PRED1 = 'Una carpa de campamento tiene frentes triangulares de 3 m de ancho y 2 m de alto, y mide 4 m de largo. Está apoyada en su piso rectangular. ¿Cuánto aire cabe dentro?';
  const TIPOS1 = [recto1, echado1, caja1, carton1];

  // En el mundo (idea 1). ISO 668: contenedor de 20 pies de 6,058 m × 2,438 m × 2,591 m por fuera; el de 40 pies mide
  // 12,192 m de largo con el mismo frente. TEU: la unidad de carga de un contenedor de 20 pies (comprobado con el buscador,
  // 23 dic 2026). Cuentas: 6,058 · 2,438 · 2,591 ≈ 38,3 m³; 12,192 ÷ 6,058 ≈ 2,01.
  const CONT = { L: 6.096, a: 2.438, c: 2.438 };   // 20 pies por 8 pies por 8 pies (1 pie = 0,3048 m)
  const MUNDO1 = {
    hecho: 'Los barcos cuentan su carga en cajas de 20 pies',
    parrafos: [
      `Buena parte de la carga que cruza el mar viaja en contenedores: cajas de acero de medidas iguales en todo el mundo. El más común mide 20 pies de largo y 8 pies de ancho y de alto: unos ${f(CONT.L, 1)} m por ${f(CONT.a)} m por ${f(CONT.c)} m.`,
      `Como el frente es siempre el mismo, lo que cambia de un contenedor a otro es el largo. Por eso puertos y barcos miden su capacidad en TEU: un TEU es lo que ocupa una de esas cajas, unos ${f(CONT.L * CONT.a * CONT.c, 0)} m³ por fuera.`,
    ],
    figura: fig(cajaFig(CONT.L, CONT.a, CONT.c, { e: 0.42, ta: '6,1 m', tb: '2,44 m', tc: '2,44 m', tresD: { giro: -24, alza: 20 }, alt: 'Un contenedor de 20 pies: una caja de unos 6,1 m de largo, 2,44 m de ancho y 2,44 m de alto.' })),
    pregunta: {
      texto: 'Un contenedor de 40 pies tiene el mismo frente y el doble de largo, unos 12,2 m. ¿Cuántos TEU cuenta?',
      opciones: [
        { id: 'c', texto: '2', correcta: true },
        { id: 'cuatro', texto: '4', error: 'GE2', siFuera: 'Pensaste bien que crece al doble de largo. Pero el frente, que es la base, no cambia: solo se duplica una medida, y el volumen también.' },
        { id: 'ocho', texto: '8', error: 'GE2', siFuera: 'Ocho veces sería si las tres medidas se duplicaran. Aquí solo cambia el largo; ancho y alto siguen iguales.' },
        { id: 'uno', texto: '1', error: 'GE14', siFuera: 'Es cierto que el frente es el mismo. Pero el volumen es la base por la altura del prisma, y aquí esa altura es el largo, que se duplica.' },
      ],
      porque: 'El contenedor es un prisma echado: su base es el frente y su altura, el largo. Con la misma base y el doble de largo, el volumen es el doble: 2 TEU.',
    },
    fuente: 'Informes DTIC ADA198819 (1986) y ADA215502 (1989), en archive.org: contenedor de 8 × 8 × 20 pies y TEU.',
  };

  const prismaIdea = {
    id: 'prisma',
    titulo: 'Forrar y llenar un prisma',
    pregunta: '¿Cuánto cartón forra un prisma y cuánto cabe dentro?',
    temas: ['Prisma recto y paralelepípedo'],
    pieza: GF,
    aprendizaje: 'En un prisma recto, el forro de los costados es el perímetro de la base por h, y el volumen, la base por h.',
    actividad: 'Cambiar la base y el alto de un prisma, y desplegar su forro.',
    lee: {
      tarjetas: [
        { titulo: 'Una caja con forma de prisma', texto: 'Esta caja de cartón tiene dos bases iguales y paralelas, abajo y arriba; las otras caras son las caras laterales. La altura h es la distancia entre las dos bases.',
          pieza: GF, dibujo: fig(prismaDe(BASES.triangulo.P, 4, { e: E1, vista: VISTA1, tresD: TD1, lados: BASES.triangulo.lados, h: 'h', bases: true, alt: 'Una caja de cartón con forma de prisma de base triangular, de pie.' })) },
        { titulo: 'Forrar y llenar', texto: 'Forrar la caja es cubrir sus caras: eso es un área y se mide en cm², cuadraditos de 1 cm de lado. Llenarla es ocupar su interior: eso es un volumen y se mide en cm³, cubitos de 1 cm de arista.' },
        { titulo: 'Un prisma recto', texto: 'Si las caras laterales están de pie, a 90° de las bases, el prisma es recto y sus caras laterales son rectángulos. El perímetro de la base se escribe 2p.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar la base y el alto, y a desplegar el forro de los costados. Mira qué forma tiene el forro abierto y cuánto mide de ancho.' },
      ],
    },
    ejemplos: EJ1,
    juega: {
      pieza: GF,
      consigna: 'Una caja de cartón con forma de prisma recto. Cambia su base y su alto, y despliega el forro de los costados.',
      mision: { texto: 'Arma un prisma de volumen 36 con área lateral 72.', logrado: v => BASES[v.base].B * v.h === 36 && BASES[v.base].per * v.h === 72,
        bien: 'Base triangular de 6 cm² y perímetro 12, con h = 6: volumen 36 y forro 72.' },
      voz: 'Despliega el forro: ¿qué figura queda?',
      leyenda: [
        { s: dI('h'), t: 'la altura, en cm' },
        { s: 'B', t: 'el área de la base' },
        { s: '2p', t: 'el perímetro de la base' },
        { s: dF('V'), t: 'el volumen, en cm³' },
        { s: AL(dF), t: 'el área lateral, en cm²' },
      ],
      controles: [
        { id: 'base', etiqueta: 'base', opciones: Object.entries(BASES).map(([valor, b]) => ({ valor, texto: b.txt })) },
        { id: 'h', etiqueta: 'alto', min: 1, max: 6, paso: 1, inicio: 4, unidad: ' cm', decimales: 0, color: 'c-i' },
        { id: 'forro', etiqueta: 'forro', opciones: [{ valor: 'armado', texto: 'armado' }, { valor: 'abierto', texto: 'desplegado' }] },
      ],
      dibujo: v => ({ datos: prisma1(v), estado: {} }),
      lectura: v => { const b = BASES[v.base]; return [junto(['V = B · h = ', `${b.B} · `, dI(`${v.h}`), ' = ', dF(`${b.B * v.h}`)]), SEP, junto([AL(dF), ' = 2p · h = ', `${b.per} · `, dI(`${v.h}`), ' = ', dF(`${b.per * v.h}`)])]; },
      minimo: 4,
    },
    predice: {
      pregunta: PRED1,
      datos: ['Los lados inclinados de cada frente miden 2,5 m.', '1 m³ es lo que cabe en un cubo de 1 m de arista.'],
      voz: 'En el juego los prismas estaban de pie. ¿Y echado?',
      opciones: [
        { id: 'c', texto: '12 m³', correcta: true },
        { id: 'piso', texto: '24 m³', error: 'GE-PP7', siFuera: 'Multiplicaste el piso, 3 por 4, por el alto de 2 m: eso da 24 m³. Pero el piso no es una base: las bases son los dos frentes triangulares, iguales y paralelos.' },
        { id: 'lado', texto: '15 m³', error: 'GE21', siFuera: 'Bien que la base es el triángulo. Pero su altura no es el lado inclinado de 2,5 m: es la que baja recta desde la punta, 2 m.' },
        { id: 'lona', texto: '32 m³', error: 'GE14', siFuera: 'Sumaste la lona de los costados y el piso, 20 + 12 = 32: eso es lo que cubre la carpa, un área en m². El aire de adentro es un volumen: la base por la altura.' },
      ],
      dibujo: fig(carpaFig(3, 2, 4, { alt: 'Una carpa de campamento: frentes triangulares de 3 m de ancho y 2 m de alto, lados de 2,5 m, 4 m de largo.' })),
      revelar: fig(carpaFig(3, 2, 4, { bases: true, hLargo: true, alt: 'La misma carpa con sus bases sombreadas: los dos frentes triangulares. La altura del prisma es el largo, 4 m.' })),
      coincide: 'Coincide: base triangular de 3 · 2 ÷ 2 = 3 m² y altura del prisma 4 m. Son 12 m³.',
      noCoincide: 'Revisemos: las bases son los frentes, de 3 · 2 ÷ 2 = 3 m². Entre ellos hay 4 m. Son 12 m³.',
    },
    mira: {
      haz: ['Busca las dos caras iguales', 'Mide la distancia entre ellas', 'Multiplica base por altura', 'Suma la lona de los lados'],
      pieza: GF,
      datos: carpaFig(3, 2, 4, { bases: true, hLargo: true, pasos: { b: 1, h: 2 }, alt: 'La carpa: sus dos frentes triangulares sombreados son las bases; el largo de 4 m, en turquesa, es la altura del prisma.' }),
      voz: 'Primero encuentra las bases; después, la altura.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La carpa toca el piso con una cara rectangular, pero eso no la hace base.' },
        { estado: { corte: 1 }, texto: 'Las dos caras iguales y paralelas son los frentes triangulares: esas son las bases. Cada una mide la mitad de 3 por 2.', ecuacion: junto(['B = 3 · 2 ÷ 2 = 3']) },
        { estado: { corte: 2 }, texto: 'La altura del prisma es la distancia entre las dos bases: el largo de la carpa, echado sobre el piso.', ecuacion: junto([dI('h'), ' = 4']) },
        { estado: { corte: 2 }, texto: 'El volumen es la base por esa altura, como en el juego.', ecuacion: junto(['V = 3 · ', dI('4'), ' = ', dF('12 m³')]) },
        { estado: { corte: 2 }, texto: 'La lona de los costados y el piso es el área lateral: el perímetro del triángulo por el largo.', ecuacion: junto([AL(dF), ' = (3 + 2,5 + 2,5) · ', dI('4'), ' = 32 m²']) },
      ],
    },
    regla: {
      texto: 'Las bases de un prisma son sus dos caras iguales y paralelas, aunque esté echado, y la altura h es la distancia entre ellas. En un prisma recto las caras laterales son rectángulos de alto h. Una caja (paralelepípedo rectangular) es un prisma recto de medidas a, b y c; su diagonal D une dos esquinas opuestas:',
      ecuacion: [junto([AL(dF), ' = 2p · ', dI('h')]), SEP, junto([AT(dF), ' = ', AL(tinta), ' + 2B']), SEP, junto([dF('V'), ' = B · ', dI('h')]), '   ',
        { llave: junto([dF('V'), ' = abc;  ', AT(dF), ' = 2(ab + bc + ca);  ', dF('D'), ' = √(a² + b² + c²)']), nota: 'caja' }],
      condicion: 'el prisma es recto: sus aristas laterales son perpendiculares a las bases. 2p es el perímetro de la base y B, su área.',
      voz: 'Bases iguales y paralelas; la altura, entre ellas.',
    },
    mundo: MUNDO1,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS1[s % 4](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'Ubica las bases antes de multiplicar.',
      generar(s) { return ahora(conCuatro(TIPOS1[s % 4], azar(s + 7), firmasDe(EJ1, [PRED1]))); },
    },
  };

  // ======================= Idea 2: prisma oblicuo, la altura no es la arista =======================
  // Cambia: la inclinación de una caja de costados rígidos · Permanece: la base (3 por 2) y la arista (4) · Progresa:
  // h = e · sen θ y V = B · h · Se reserva: el mazo que se empuja (se conserva h, no e) · Debe verse: la arista inclinada
  // es más larga que la altura, que baja a escuadra.
  // oblFig: caja de base a (adelante) por b (fondo), altura h, corrida dx hacia la derecha. o.e: rótulo de la arista
  // de adelante a la derecha; o.h: rótulo de la altura (turquesa, a escuadra desde la esquina de arriba); o.th: rótulo
  // del ángulo (carmín); o.lados: rótulos de la base; o.esc: escala.
  function oblFig(a, b, h, dx, o = {}) {
    const s = o.esc || 0.5, x0 = -(a + dx) * s / 2, y0 = -h * s / 2, z0 = b * s / 2;
    const Bp = [[x0, y0, z0], [x0 + a * s, y0, z0], [x0 + a * s, y0, -z0], [x0, y0, -z0]];
    const Tp = Bp.map(p => [p[0] + dx * s, p[1] + h * s, p[2]]);
    const P = [...Bp, ...Tp], S = cuerpo(P, 'S'), F = [Tp[1][0], y0, z0];
    const segs = [], regs = [], curvas = [], rots = [];
    if (o.lados) segs.push({ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.lados[0]) }, { de: 'S3', a: 'S0', grosor: 'fino', texto: tx(o.lados[1]) });   // el fondo, a la izquierda: a la derecha va h
    if (o.e) segs.push({ de: 'S1', a: 'S5', grosor: 'variable', texto: tx(o.e), lado: -1 });
    if (o.h) {
      segs.push({ de: 'S5', a: 'F', color: 'i', grosor: 'variable', discontinua: dx !== 0, texto: tx(o.h), lado: 1 });
      if (dx !== 0) regs.push(escuadra(F, [-1, 0, 0], [0, 1, 0], 0.22, { color: 'i' }));
    }
    if (o.th && dx > 0) { const ar = arco3(Bp[1], [1, 0, 0], res(Tp[1], Bp[1]), 0.55); curvas.push({ puntos: ar.puntos, color: 'h', grosor: 'fino' }); rots.push(rot(ar.rotulo, o.th, 'h', { ancla: 'middle' })); }
    return {
      alt: o.alt, tresD: o.tresD || TD, vista: o.vista || vistaDe([...P, F], o.tresD || TD, 0.8, 0.5), alto: o.alto,
      puntos: [...S.puntos, pt('F', F, { sinPunto: true })], solidos: [S.solido], regiones: regs, segmentos: segs, curvas, rotulos: rots,
    };
  }
  const E2 = 4, A2 = 3, B2 = 2, BASE2 = A2 * B2;
  const sen = g => Math.sin(U.rad(g));
  const VISTA2 = (() => { const s = 0.5, P = []; for (const th of [30, 90]) { const h = E2 * sen(th), dx = E2 * Math.cos(U.rad(th)); P.push([-(A2 + dx) * s / 2, -h * s / 2, B2 * s / 2], [(A2 + dx) * s / 2, h * s / 2, -B2 * s / 2], [-(A2 + dx) * s / 2, h * s / 2, B2 * s / 2]); } return vistaDe(P, TD, 1.1, 0.6); })();
  const h2 = th => E2 * sen(th);
  const caja2 = v => oblFig(A2, B2, h2(v.th), E2 * Math.cos(U.rad(v.th)), { e: '4', h: 'h', th: `${v.th}°`, lados: ['3', '2'], vista: VISTA2,
    alt: `Una caja sin tapa ni fondo, de base 3 cm por 2 cm, con sus costados de 4 cm inclinados ${v.th}° respecto de la mesa. Su altura mide ${f(h2(v.th))} cm.` });
  // El mazo de la Predice: base de 9 cm por 6 cm, 2 cm de alto; empujado, corre 3 cm de arriba.
  const mazo = (dx, o = {}) => oblFig(9, 6, 2, dx, Object.assign({ esc: 0.32, lados: ['9 cm', '6 cm'], tresD: { giro: -24, alza: 26 } }, o));

  const EJ2 = [];
  EJ2.push({ nivel: 1, titulo: 'Base por altura, también inclinado',
    figura: fig(oblFig(5, 4, 6, 3, { esc: 0.3, h: '6 cm', alt: 'Un prisma oblicuo de 6 cm de altura, marcada a escuadra desde una esquina de arriba.' })),
    enunciado: 'Un prisma oblicuo tiene una base de 20 cm² y una altura de 6 cm. ¿Cuál es su volumen?',
    datos: [D.vOblicuo],
    solucion: [{ texto: 'La regla es la misma que para el prisma recto, con la altura perpendicular:', ecuacion: junto(['V = 20 · ', dI('6'), ' = ', dF('120 cm³')]) }],
    respuesta: [dF('120 cm³')] });
  EJ2.push({ nivel: 1, titulo: 'La altura de una arista inclinada',
    enunciado: 'La arista lateral de un prisma oblicuo mide 10 cm y forma 30° con la base. ¿Cuánto mide la altura del prisma?',
    datos: [D.hTheta, NOTABLES[30]],
    solucion: [{ texto: 'La altura es el cateto opuesto al ángulo, en el triángulo rectángulo que forma la arista con su sombra en la base:', ecuacion: junto([dI('h'), ' = 10 · sen 30° = 10 · 1/2 = ', dF('5 cm')]) }],
    respuesta: [dF('5 cm')] });
  EJ2.push({ nivel: 1, titulo: 'Con el ángulo de 53°',
    figura: fig(oblFig(4, 3, 8, 6, { esc: 0.25, e: '10 cm', th: '53°', h: 'h', alt: 'Un prisma oblicuo con su arista lateral de 10 cm inclinada 53° respecto de la base.' })),
    enunciado: 'Un prisma oblicuo tiene una base de 12 cm². Su arista lateral mide 10 cm y forma 53° con la base. ¿Cuál es su volumen?',
    datos: [D.hTheta, NOTABLES[53], D.vOblicuo],
    solucion: [{ texto: 'Primero la altura:', ecuacion: junto([dI('h'), ' = 10 · 4/5 = 8']) },
      { texto: 'Después, base por altura:', ecuacion: junto(['V = 12 · ', dI('8'), ' = ', dF('96 cm³')]) }],
    respuesta: [dF('96 cm³')] });
  EJ2.push({ nivel: 1, titulo: 'Con la sección recta',
    enunciado: 'La sección recta de un prisma oblicuo mide 8 cm² y su arista lateral, 5 cm. ¿Cuál es su volumen?',
    datos: [D.seccion],
    solucion: [{ texto: 'Si se mira el prisma desde sus aristas, la sección recta hace de base y la arista, de altura:', ecuacion: junto(['V = 8 · 5 = ', dF('40 cm³')]) }],
    respuesta: [dF('40 cm³')] });
  EJ2.push({ nivel: 1, titulo: 'La arista es más larga',
    enunciado: 'En un prisma oblicuo, ¿qué es más largo: la arista lateral o la altura?',
    datos: [D.hTheta],
    solucion: [{ texto: 'La altura baja a escuadra; la arista va inclinada entre las mismas dos bases. En el triángulo rectángulo que forman, la arista es la hipotenusa: es la más larga.' }],
    respuesta: 'La arista lateral.' });
  EJ2.push({ nivel: 2, titulo: 'Una caja inclinada',
    enunciado: 'Una caja de base cuadrada de 4 cm de lado se inclina hasta que sus aristas laterales, de 5 cm, forman 37° con la mesa. ¿Cuál es su volumen?',
    datos: [D.hTheta, NOTABLES[37], D.vOblicuo],
    solucion: [{ texto: 'La altura:', ecuacion: junto([dI('h'), ' = 5 · 3/5 = 3']) }, { texto: 'La base mide 4² = 16:', ecuacion: junto(['V = 16 · ', dI('3'), ' = ', dF('48 cm³')]) }],
    respuesta: [dF('48 cm³')] });
  EJ2.push({ nivel: 2, titulo: 'El forro de un prisma oblicuo',
    enunciado: 'La sección recta de un prisma oblicuo es un triángulo equilátero de 3 cm de lado. Sus aristas laterales miden 10 cm. ¿Cuánto mide su área lateral?',
    datos: [D.alSeccion],
    solucion: [{ texto: 'Las caras laterales son paralelogramos; cada uno tiene base 10 y, como altura, un lado de la sección recta. Juntas, el perímetro de la sección por la arista:', ecuacion: junto([AL(dF), ' = 9 · 10 = ', dF('90 cm²')]) }],
    respuesta: [dF('90 cm²')] });
  EJ2.push({ nivel: 2, titulo: 'El ángulo desde el volumen',
    enunciado: 'Un prisma oblicuo de base 12 cm² y aristas laterales de 10 cm tiene un volumen de 72 cm³. ¿Qué ángulo forman sus aristas con la base?',
    datos: [D.vOblicuo, D.hTheta, NOTABLES[37]],
    solucion: [{ texto: 'Con el volumen sale la altura:', ecuacion: junto(['12 · ', dI('h'), ' = 72', FL, dI('h'), ' = 6']) },
      { texto: 'Con la arista, el seno del ángulo:', ecuacion: junto(['sen θ = 6 ÷ 10 = 3/5', FL, dH('θ'), ' = ', dF('37°')]) }],
    respuesta: [dF('37°')] });
  EJ2.push({ nivel: 2, titulo: 'Empujar sin bajar',
    enunciado: 'Un prisma recto de base 6 cm² y 5 cm de alto se deforma empujando su tapa de costado, sin que suba ni baje. Ahora su arista lateral mide 13 cm. ¿Cuál es su volumen?',
    datos: [D.vOblicuo],
    solucion: [{ texto: 'La tapa no subió ni bajó: la altura sigue siendo 5. La arista creció, pero no es la altura.', ecuacion: junto(['V = 6 · ', dI('5'), ' = ', dF('30 cm³')]) }],
    respuesta: [dF('30 cm³')] });
  EJ2.push({ nivel: 2, titulo: 'Un bloque inclinado',
    enunciado: 'Un bloque de concreto con forma de prisma oblicuo tiene base cuadrada de 2 m de lado y aristas laterales de 6 m que forman 60° con el suelo. ¿Cuál es su volumen?',
    datos: [D.hTheta, NOTABLES[60], D.vOblicuo],
    solucion: [{ texto: 'La altura:', ecuacion: junto([dI('h'), ' = 6 · √3/2 = 3√3']) }, { texto: 'La base mide 4 m²:', ecuacion: junto(['V = 4 · ', dI('3√3'), ' = ', dF('12√3 m³')]) }],
    respuesta: [dF('12√3 m³')] });
  EJ2.push({ nivel: 3, titulo: 'Arista, sombra y altura',
    figura: fig(oblFig(6, 4, 8, 6, { esc: 0.24, e: '10 cm', h: 'h', lados: ['6 cm', '4 cm'], alt: 'Un prisma oblicuo de base 6 cm por 4 cm, con aristas de 10 cm; la esquina de arriba quedó 6 cm corrida respecto de la de abajo.' })),
    enunciado: 'Un prisma oblicuo tiene base rectangular de 6 cm por 4 cm. Sus aristas laterales miden 10 cm, y cada esquina de arriba queda 6 cm corrida, en horizontal, respecto de la de abajo. ¿Cuál es su volumen?',
    datos: [D.pit, D.vOblicuo],
    alternativas: ['240 cm³', '144 cm³', `${f(192)} cm³`, '80 cm³', '64 cm³'],
    solucion: [{ texto: 'La arista, su sombra en la base y la altura forman un triángulo rectángulo:', ecuacion: junto([dI('h'), ' = √(10² − 6²) = 8']) },
      { texto: 'La base mide 24:', ecuacion: junto(['V = 24 · ', dI('8'), ' = ', dF('192 cm³')]) },
      { texto: '240 cm³ usa la arista como altura; 144 cm³ usa la sombra; 80 cm³ divide 240 entre 3, como en una pirámide; 64 cm³ usa bien la altura, 8, pero divide entre 3, como en una pirámide.' }],
    respuesta: [dF(`${f(192)} cm³`)] });
  EJ2.push({ nivel: 3, titulo: 'Una caja de 30°',
    enunciado: 'Una caja de base 5 cm por 3 cm se inclina hasta que sus aristas laterales, de 6 cm, forman 30° con la mesa. ¿Cuál es su volumen?',
    datos: [D.hTheta, NOTABLES[30], D.vOblicuo],
    alternativas: ['90 cm³', '45 cm³', '15 cm³', '30 cm³', '45√3 cm³'],
    solucion: [{ texto: 'La altura:', ecuacion: junto([dI('h'), ' = 6 · 1/2 = 3']) }, { texto: 'La base mide 15:', ecuacion: junto(['V = 15 · ', dI('3'), ' = ', dF('45 cm³')]) },
      { texto: '90 cm³ usa la arista como altura; 15 cm³ divide entre 3; 30 cm³ toma la altura como 2; 45√3 cm³ usa sen 60° en vez de sen 30°.' }],
    respuesta: [dF('45 cm³')] });
  EJ2.push({ nivel: 3, titulo: 'Sección recta y altura',
    enunciado: 'Un prisma oblicuo tiene aristas laterales de 8 cm y sección recta de 9 cm². Su base mide 12 cm². ¿Cuánto mide su altura?',
    datos: [D.seccion, D.vOblicuo],
    alternativas: ['8 cm', '6 cm', '32/3 cm', '96 cm', '1,5 cm'],
    solucion: [{ texto: 'El volumen sale de la sección recta y la arista:', ecuacion: junto(['V = 9 · 8 = 72']) },
      { texto: 'El mismo volumen es la base por la altura:', ecuacion: junto(['12 · ', dI('h'), ' = 72', FL, dI('h'), ' = ', dF('6 cm')]) },
      { texto: '8 cm es la arista; 32/3 cm despeja al revés, 12 · 8 ÷ 9; 96 cm multiplica base por arista; 1,5 cm divide la base entre la arista.' }],
    respuesta: [dF('6 cm')] });
  EJ2.push({ nivel: 3, titulo: 'El forro desde el volumen',
    enunciado: 'La sección recta de un prisma oblicuo es un hexágono regular de 2 cm de lado, y el prisma tiene un volumen de 60√3 cm³. ¿Cuánto mide su área lateral?',
    datos: [D.seccion, D.alSeccion, D.hexagono],
    alternativas: ['120 cm²', '60 cm²', '20 cm²', '240 cm²', '6√3 cm²'],
    solucion: [{ texto: 'La sección mide 6 · 2²√3 ÷ 4 = 6√3. Con V = S · e sale la arista:', ecuacion: junto(['e = 60√3 ÷ 6√3 = 10']) },
      { texto: 'El perímetro de la sección es 6 · 2 = 12:', ecuacion: junto([AL(dF), ' = 12 · 10 = ', dF('120 cm²')]) },
      { texto: '60 cm² usa el semiperímetro, 6; 20 cm² es una sola cara; 240 cm² cuenta cada cara dos veces; 6√3 cm² es el área de la sección, no el forro.' }],
    respuesta: [dF('120 cm²')] });
  EJ2.push({ nivel: 3, titulo: 'Recto y oblicuo',
    enunciado: 'Un prisma recto y un prisma oblicuo tienen la misma base de 10 cm². Las aristas del recto miden 6 cm; las del oblicuo, 12 cm, a 30° de la base. ¿Cómo son sus volúmenes?',
    datos: [D.vOblicuo, D.hTheta, NOTABLES[30]],
    alternativas: ['El oblicuo tiene el doble.', 'El recto tiene el doble.', 'Son iguales.', 'El oblicuo tiene la mitad.', 'No se puede saber sin el área lateral.'],
    solucion: [{ texto: 'La altura del oblicuo es 12 · 1/2 = 6, la misma del recto. Con igual base e igual altura:', ecuacion: junto(['10 · ', dI('6'), ' = 60 = 10 · ', dI('6')]) },
      { texto: '«El oblicuo tiene el doble» usa la arista 12 como altura; «El recto tiene el doble» toma 3 de altura; «El oblicuo tiene la mitad» divide la del recto; «No se puede saber sin el área lateral» olvida que el volumen no la usa.' }],
    respuesta: 'Son iguales.' });

  // «Ahora tú» de la idea 2. Tres tipos: arista y ángulo notable, sección recta (volumen o área lateral) y sombra.
  const ANG = { 30: [1, 2], 37: [3, 5], 53: [4, 5], 60: null };
  function angulo2(r) {
    const th = r.de([30, 37, 53]), [nu, de] = ANG[th], e = de * r.ent(1, 4) * (th === 30 ? 2 : 1), h = e * nu / de;
    const lad = r.de([[3, 2], [4, 3], [5, 2], [3, 3], [6, 4], [5, 4]]), B = lad[0] * lad[1], V = B * h, otro = th === 30 ? null : 90 - th;
    const malos = [
      { id: 'arista', valor: B * e, error: 'GE21', siFuera: `Usaste la arista, ${e}, como altura. La altura baja a escuadra: ${e} · sen ${th}°.` },
      ...(otro ? [{ id: 'cos', valor: B * e * ANG[otro][0] / ANG[otro][1], error: 'GE21', siFuera: `Usaste sen ${otro}°, el seno del otro ángulo agudo. El ángulo con la base es ${th}°.` }] : [{ id: 'cos', valor: B * e * Math.sqrt(3) / 2, texto: `${f(B * e / 2)}√3 cm³`, error: 'GE21', siFuera: 'Usaste sen 60°. El ángulo con la base es 30°: la altura es la mitad de la arista.' }]),
      { id: 'tercio', valor: V / 3, error: 'GE20', siFuera: 'Dividiste entre 3, como en una pirámide. Un prisma es base por altura.' },
      { id: 'perim', valor: 2 * (lad[0] + lad[1]) * h, error: 'GE14', siFuera: 'Multiplicaste el perímetro de la base por la altura. El volumen usa el área de la base.' },
    ];
    const pregunta = `Una caja de base ${lad[0]} cm por ${lad[1]} cm se inclina hasta que sus aristas laterales, de ${e} cm, forman ${th}° con la mesa. ¿Cuál es su volumen?`;
    const eqh = [dI('h'), ` = ${e} · ${nu}/${de} = ${f(h)}`], eqv = ['V = ', `${B} · `, dI(f(h)), ' = ', dF(cm3(V))];
    return { pregunta, datos: [D.hTheta, NOTABLES[th], D.vOblicuo], opciones: ops(V, malos, cm3),
      solucion: { texto: `La altura es ${e} · sen ${th}° = ${f(h)}; la base, ${B}.`, ecuacion: junto(eqv) },
      pasos: { pide: 'Piden el volumen de la caja inclinada.', tengo: `Base ${lad[0]} por ${lad[1]}; arista ${e} cm a ${th}° de la mesa.`, regla: 'V = B · h, con h perpendicular a la base: h = e · sen θ.',
        cuentas: [{ texto: 'La altura:', ecuacion: junto(eqh) }, { texto: 'Base por altura:', ecuacion: junto(eqv) }], sentido: `La caja de pie tendría ${B * e} cm³; inclinada, menos.` },
      respuesta: [dF(cm3(V))] };
  }
  function seccion2(r) {
    const pol = r.de([['un triángulo equilátero', 3], ['un cuadrado', 4], ['un hexágono regular', 6]]), l = r.ent(2, 6), e = r.ent(4, 12), pide = r.de(['AL', 'V']);
    const per = pol[1] * l, Sq = pol[1] === 4 ? l * l : null;
    if (pide === 'V' && !Sq) return seccion2V(r);
    const val = pide === 'AL' ? per * e : Sq * e, u = pide === 'AL' ? cm2 : cm3;
    const malos = pide === 'AL' ? [
      { id: 'semi', valor: per / 2 * e, error: 'GE-PP2', siFuera: `Usaste el semiperímetro, ${f(per / 2)}. Las ${pol[1]} caras juntas son tan anchas como todo el perímetro.` },
      { id: 'una', valor: l * e, error: 'GE-PP2', siFuera: `Esa es una sola cara. Son ${pol[1]}.` },
      { id: 'doble', valor: 2 * per * e, error: 'GE-PP2', siFuera: 'Contaste cada cara dos veces: el perímetro por la arista ya las suma todas.' }]
      : [{ id: 'perim', valor: per * e, error: 'GE14', siFuera: 'Multiplicaste el perímetro por la arista: eso es el área lateral. El volumen usa el área de la sección.' },
        { id: 'tercio', valor: Sq * e / 3, error: 'GE20', siFuera: 'Dividiste entre 3, como en una pirámide.' },
        { id: 'lado', valor: l * e, error: 'GE14', siFuera: `Tomaste el lado, ${l}, en vez del área de la sección, ${Sq}.` }];
    const eq = pide === 'AL' ? [AL(tinta), ` = ${per} · ${e} = `, dF(u(val))] : [`V = ${Sq} · ${e} = `, dF(u(val))];
    return { pregunta: `La sección recta de un prisma oblicuo es ${pol[0]} de ${l} cm de lado, y sus aristas laterales miden ${e} cm. ¿Cuánto mide su ${pide === 'AL' ? 'área lateral' : 'volumen'}?`,
      datos: [pide === 'AL' ? D.alSeccion : D.seccion], opciones: ops(val, malos, u),
      solucion: { texto: pide === 'AL' ? `El perímetro de la sección es ${pol[1]} · ${l} = ${per}.` : `La sección mide ${l}² = ${Sq}.`, ecuacion: junto(eq) },
      pasos: { pide: `Piden ${pide === 'AL' ? 'el área lateral' : 'el volumen'}.`, tengo: `Sección recta: ${pol[0]} de lado ${l}; arista ${e}.`,
        regla: pide === 'AL' ? 'Área lateral: perímetro de la sección recta por la arista.' : 'V = S · e.', cuentas: [{ texto: 'Con la sección recta:', ecuacion: junto(eq) }],
        sentido: 'La sección recta corta a escuadra las aristas: con ella, la arista hace de altura.' }, respuesta: [dF(u(val))] };
  }
  function seccion2V(r) {
    const S = r.ent(3, 15), e = r.ent(4, 12), V = S * e;
    return { pregunta: `La sección recta de un prisma oblicuo mide ${S} cm² y sus aristas laterales, ${e} cm. ¿Cuál es su volumen?`, datos: [D.seccion],
      opciones: ops(V, [{ id: 'tercio', valor: V / 3, error: 'GE20', siFuera: 'Dividiste entre 3, como en una pirámide.' },
        { id: 'mitad', valor: V / 2, error: 'GE-PP2', siFuera: 'Dividiste entre 2, como en un triángulo. La sección por la arista ya es el volumen.' },
        { id: 'suma', valor: S + e, error: 'GE14', siFuera: 'Sumaste la sección y la arista. Se multiplican.' }], cm3),
      solucion: { texto: 'La sección recta hace de base y la arista, de altura.', ecuacion: junto([`V = ${S} · ${e} = `, dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen.', tengo: `S = ${S} cm² y e = ${e} cm.`, regla: 'V = S · e.', cuentas: [{ texto: 'Sección por arista:', ecuacion: junto([`V = ${S} · ${e} = `, dF(cm3(V))]) }], sentido: 'Es el mismo volumen que B · h.' },
      respuesta: [dF(cm3(V))] };
  }
  const SOMBRAS = [[5, 3, 4], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [15, 9, 12], [17, 8, 15], [25, 7, 24]];
  function sombra2(r) {
    const [e, d, h] = r.de(SOMBRAS), B = r.de([6, 8, 10, 12, 15, 20, 24]), V = B * h;
    const malos = [
      { id: 'arista', valor: B * e, error: 'GE21', siFuera: `Usaste la arista, ${e}, como altura. La altura es el cateto que baja a escuadra.` },
      { id: 'sombra', valor: B * d, error: 'GE21', siFuera: `Usaste lo que se corre la esquina, ${d}: esa es la sombra de la arista en la base, no la altura.` },
      { id: 'tercio', valor: V / 3, error: 'GE20', siFuera: 'Dividiste entre 3, como en una pirámide.' },
    ];
    return { pregunta: `Un prisma oblicuo tiene base de ${B} cm² y aristas laterales de ${e} cm. Cada esquina de arriba queda ${d} cm corrida, en horizontal, respecto de la de abajo. ¿Cuál es su volumen?`,
      datos: [D.pit, D.vOblicuo], opciones: ops(V, malos, cm3),
      solucion: { texto: `La altura: √(${e}² − ${d}²) = ${h}.`, ecuacion: junto(['V = ', `${B} · `, dI(`${h}`), ' = ', dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen.', tengo: `B = ${B} cm², arista ${e} cm, corrida ${d} cm.`, regla: 'La arista, su sombra y la altura forman un triángulo rectángulo; V = B · h.',
        cuentas: [{ texto: 'La altura es un cateto:', ecuacion: junto([dI('h'), ` = √(${e}² − ${d}²) = ${h}`]) }, { texto: 'Base por altura:', ecuacion: junto(['V = ', `${B} · `, dI(`${h}`), ' = ', dF(cm3(V))]) }],
        sentido: `La altura, ${h}, es menor que la arista, ${e}.` }, respuesta: [dF(cm3(V))] };
  }
  const TIPOS2 = [angulo2, seccion2, sombra2];
  const PRED2 = 'Un mazo de cartas de 9 cm por 6 cm y 2 cm de alto se empuja de costado: las cartas resbalan unas sobre otras y la de arriba se corre. ¿Qué pasa con su volumen?';

  // En el mundo (idea 2). Torres Puerta de Europa (Madrid, 1996): 114 m de alto, inclinadas 15° respecto de la vertical,
  // es decir 75° respecto del suelo (comprobado con el buscador, 23 dic 2026). Arista: 114 ÷ sen 75° ≈ 118 m.
  const KIO = { h: 114, th: 75 };
  const MUNDO2 = {
    hecho: 'Dos torres de Madrid se inclinan 15° hacia la calle',
    parrafos: [
      'Las torres Puerta de Europa, en Madrid, son dos edificios de 114 m de alto que se inclinan uno hacia el otro, como una puerta. Cada torre se aparta 15° de la vertical: sus aristas forman 75° con el suelo.',
      'Vista de lejos, cada torre es casi un prisma oblicuo de base cuadrada. Sus 114 m son la altura, medida a plomo; las aristas inclinadas tienen que ser más largas para llegar arriba.',
    ],
    figura: fig(oblFig(2.2, 2.2, 6, 1.6, { esc: 0.42, h: '114 m', th: '75°', tresD: { giro: -20, alza: 14 }, alt: 'Una torre con forma de prisma oblicuo de base cuadrada: 114 m de altura y aristas que forman 75° con el suelo.' })),
    pregunta: {
      texto: 'Con sen 75° ≈ 0,97, ¿cuánto mide más o menos una arista inclinada de la torre?',
      opciones: [
        { id: 'c', texto: '≈ 118 m', correcta: true },
        { id: 'h', texto: '114 m', error: 'GE21', siFuera: 'Esa es la altura. La arista va inclinada entre los mismos dos pisos: es la hipotenusa, más larga.' },
        { id: 'por', texto: '≈ 111 m', error: 'GE21', siFuera: 'Multiplicaste 114 por 0,97. Pero 114 es el cateto: 114 = arista · sen 75°, y la arista sale dividiendo.' },
        { id: 'otro', texto: '≈ 440 m', error: 'GE21', siFuera: 'Usaste el ángulo de 15°, el que se mide desde la vertical. Con el suelo, el ángulo es 75°.' },
      ],
      porque: 'La altura es el cateto opuesto al ángulo de 75°: 114 = arista · sen 75°. La arista es 114 ÷ 0,97 ≈ 118 m.',
    },
    fuente: '«Imágenes de Madrid» (1995) y «Spain builds: arquitectura en España 1975-2005» (2006), en archive.org.',
  };

  const oblIdea = {
    id: 'prisma-oblicuo',
    titulo: 'La altura no es la arista',
    pregunta: '¿Qué pasa con un prisma cuando se inclina?',
    temas: ['Prisma oblicuo y sección recta'],
    pieza: GF,
    aprendizaje: 'El volumen de todo prisma es la base por la altura perpendicular; si las aristas se inclinan, son más largas que h.',
    actividad: 'Inclinar una caja de costados rígidos y leer su altura y su volumen.',
    lee: {
      tarjetas: [
        { titulo: 'Un prisma oblicuo', texto: 'Si las aristas laterales se inclinan, el prisma es oblicuo. Sus bases siguen iguales y paralelas, pero las caras laterales ya no son rectángulos: son paralelogramos.',
          pieza: GF, dibujo: fig(oblFig(3, 2, h2(60), 2, { alt: 'Una caja inclinada: un prisma oblicuo de base rectangular.' })) },
        { titulo: 'La altura va a escuadra', texto: 'La altura h de un prisma es la distancia entre sus bases, medida a 90° de ellas, como cae una plomada. La arista lateral va inclinada entre las mismas bases.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a inclinar una caja sin tapa ni fondo cuyos costados no se estiran: la arista siempre mide 4 cm. Mira qué pasa con la altura y con lo que cabe dentro.' },
      ],
    },
    ejemplos: EJ2,
    juega: {
      pieza: GF,
      consigna: 'Una caja sin tapa ni fondo, de base 3 por 2 cm y costados rígidos de 4 cm. Cambia su ángulo θ con la mesa.',
      mision: { texto: 'Inclina la caja hasta que su volumen sea la mitad que de pie.', logrado: v => Math.abs(BASE2 * h2(v.th) - BASE2 * E2 / 2) < 1e-9,
        bien: 'A 30° la altura es la mitad de la arista: 2 cm. Volumen 6 · 2 = 12.' },
      voz: 'Inclina la caja: ¿qué mide 4 y qué cambia?',
      leyenda: [
        { s: dH('θ'), t: 'el ángulo de la arista con la mesa' },
        { s: dI('h'), t: 'la altura, a escuadra' },
        { s: 'e', t: 'la arista lateral, 4 cm' },
        { s: dF('V'), t: 'el volumen, en cm³' },
      ],
      controles: [{ id: 'th', etiqueta: 'inclinación', min: 30, max: 90, paso: 15, inicio: 90, unidad: '°', decimales: 0, color: 'c-h' }],
      dibujo: v => ({ datos: caja2(v), estado: {} }),
      lectura: v => [junto(['e = 4', SEP, dI('h'), ` = 4 · sen ${v.th}° ${v.th % 90 === 0 || v.th === 30 ? '=' : '≈'} `, dI(f(h2(v.th)))]), SEP, junto(['V = 6 · ', dI(f(h2(v.th))), ` ${v.th % 90 === 0 || v.th === 30 ? '=' : '≈'} `, dF(f(BASE2 * h2(v.th)))])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED2,
      datos: ['El volumen de un prisma es la base por la altura.'],
      voz: 'En el juego la arista no se estiraba. ¿Y aquí?',
      opciones: [
        { id: 'c', texto: 'No cambia.', correcta: true },
        { id: 'baja', texto: 'Disminuye, como la caja del juego.', error: 'GE-PP5', siFuera: 'En la caja del juego la arista no se estiraba y por eso la altura bajaba. Aquí las cartas no se aplastan: el mazo sigue de 2 cm de alto.' },
        { id: 'sube', texto: 'Aumenta, porque el costado inclinado es más largo.', error: 'GE21', siFuera: 'Es cierto que el costado inclinado es más largo que 2 cm. Pero el volumen usa la altura, a escuadra, y esa no cambió.' },
        { id: 'no', texto: 'No se puede saber sin el ángulo.', error: 'GE-PP5', siFuera: 'El ángulo sirve para sacar la altura desde la arista. Aquí la altura ya se sabe: son las mismas cartas, 2 cm.' },
      ],
      dibujo: fig(mazo(0, { h: '2 cm', alt: 'Un mazo de cartas de 9 cm por 6 cm y 2 cm de alto, todavía derecho.' })),
      revelar: fig(mazo(3, { h: dI('h = 2 cm'), alt: 'El mazo empujado: las mismas cartas, corridas; la altura sigue siendo 2 cm.' })),
      coincide: 'Coincide: las mismas cartas, la misma base y la misma altura de 2 cm. Siguen siendo 108 cm³.',
      noCoincide: 'Revisemos: al resbalar, cada carta sigue igual y la pila sigue de 2 cm. Base 54 por 2: siempre 108 cm³.',
    },
    mira: {
      haz: ['Mide el alto de la pila', 'Multiplica base por altura', 'Compara los cortes', 'Compara con la caja del juego'],
      pieza: GF,
      datos: mazo(3, { h: dI('h = 2 cm'), alt: 'El mazo empujado, con su altura de 2 cm a escuadra.' }),
      voz: 'Mira una carta y después la pila entera.',
      pasos: [
        { estado: {}, texto: 'Al empujar, cada carta resbala sobre la de abajo, pero sigue siendo la misma carta de 9 por 6.' },
        { estado: {}, texto: 'La pila no se aplasta: entre la carta de abajo y la de arriba siguen habiendo 2 cm, medidos a escuadra.', ecuacion: junto([dI('h'), ' = 2']) },
        { estado: {}, texto: 'Base por altura, como antes de empujar:', ecuacion: junto(['V = 9 · 6 · ', dI('2'), ' = ', dF('108 cm³')]) },
        { estado: {}, texto: 'Esto es el principio de Cavalieri: si dos sólidos tienen, a cada altura, cortes de la misma área, tienen el mismo volumen.' },
        { estado: {}, texto: 'En la caja del juego pasaba otra cosa: la arista no cambiaba, así que al inclinarla la altura bajaba y el volumen también.' },
      ],
    },
    regla: {
      texto: 'Todo prisma, recto u oblicuo, tiene volumen base por altura, con h perpendicular a las bases. Si la arista lateral e forma un ángulo θ con la base, h = e · sen θ. Con la sección recta S, el corte perpendicular a las aristas, la arista hace de altura:',
      ecuacion: junto([dF('V'), ' = B · ', dI('h'), ' = S · e;  ', AL(dF), ' = (perímetro de S) · e']),
      condicion: 'h se mide a escuadra con las bases; S se corta a escuadra con las aristas. En un prisma recto, S es la base y e es h.',
      voz: 'Altura a plomo, no la arista.',
    },
    mundo: MUNDO2,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS2[s % 3](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'Busca la altura a escuadra.',
      generar(s) { return ahora(conCuatro(TIPOS2[s % 3], azar(s + 7), firmasDe(EJ2, [PRED2]))); },
    },
  };

  // ======================= Idea 3: pirámide regular, la cara sube por la apotema =======================
  // Cambia: la altura de la punta · Permanece: la base cuadrada de lado 6 · Progresa: Ap² = h² + r² · Se reserva: el
  // área lateral (la lona de la Predice) · Debe verse: h, r y Ap forman un triángulo rectángulo dentro de la pirámide.
  // pirFig(l, h, o): pirámide regular de base cuadrada de lado l y altura h, la punta arriba. o.h, o.r, o.ap, o.e: rótulos
  // (null, sin trazo); o.lado: rótulo del lado de adelante; o.pasos: desde qué paso de «Mira» se ve cada trazo.
  function pirFig(l, h, o = {}) {
    const s = o.esc || 0.4, y0 = -h * s / 2, c = l * s / 2, k = o.pasos || {};
    const P = [[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c], [0, y0 + h * s, 0]], S = cuerpo(P, 'S');
    // M: punto medio del lado derecho de la base. Así r va de lado y Ap baja por la cara de la derecha, lejos de h
    // (lector en frío, 23 dic: con M adelante, h, r y Ap se encimaban).
    const O = [0, y0, 0], M = [c, y0, 0];
    const segs = [];
    if (o.lado) segs.push({ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.lado) });
    if (o.h !== undefined) segs.push({ de: 'S4', a: 'O', color: 'i', grosor: 'variable', discontinua: true, texto: tx(o.h), lado: o.hLado ?? 1, desde: k.h || 0 });
    if (o.r !== undefined) segs.push({ de: 'O', a: 'M', grosor: 'fino', discontinua: true, texto: tx(o.r), lado: 1, desde: k.r || 0 });
    if (o.ap !== undefined) segs.push({ de: 'S4', a: 'M', color: 'o', grosor: 'variable', texto: tx(o.ap), lado: 1, desde: k.ap || 0 });
    if (o.e !== undefined) segs.push({ de: 'S4', a: 'S2', grosor: 'variable', texto: tx(o.e), lado: 1, desde: k.e || 0 });
    const regs = [];
    if (o.h !== undefined && o.r !== undefined) regs.push(escuadra(O, [0, 1, 0], [1, 0, 0], 0.22, { color: 'i', desde: k.r || 0 }));
    if (o.cara) regs.push({ puntos: [P[1], P[2], P[4]], color: 'f', opacidad: 0.22, desde: k.cara || 0 });
    return {
      alt: o.alt, tresD: o.tresD || { giro: -22, alza: 16 }, vista: o.vista || vistaDe(P, o.tresD || { giro: -22, alza: 16 }, 0.8, 0.45), alto: o.alto,
      puntos: [...S.puntos, pt('O', O, { sinPunto: true }), pt('M', M, { sinPunto: true })], solidos: [S.solido], regiones: regs, segmentos: segs,
    };
  }
  // La carpa de la Predice es baja (8 m de lado y 3 m de alto): vista desde más arriba, la base se abre y el rótulo de r
  // no queda tachado por el lado de adelante (segunda auditoría, 23 dic).
  const TD3B = { giro: -22, alza: 32 };
  const L3 = 6;
  const VISTA3 = vistaDe([[-1.2, -1.6, 1.2], [1.2, -1.6, 1.2], [1.2, -1.6, -1.2], [-1.2, -1.6, -1.2], [0, 1.6, 0]], { giro: -22, alza: 16 }, 0.5, 0.3);
  const ap3 = h => Math.hypot(h, L3 / 2);
  const pir3 = v => pirFig(L3, v.h, { esc: 0.4, vista: VISTA3, lado: '6', h: dI(`${v.h}`), hLado: 1, r: '3', ap: dO('Ap'),
    alt: `Una carpa con techo de pirámide regular de base cuadrada de 6 m de lado y ${v.h} m de altura; su apotema mide ${f(ap3(v.h))} m.` });

  const EJ3 = [];
  EJ3.push({ nivel: 1, titulo: 'La apotema por Pitágoras',
    figura: fig(pirFig(6, 4, { lado: '6 cm', h: dI('4 cm'), r: '3 cm', ap: dO('Ap'), alt: 'Una pirámide regular de base cuadrada: altura 4 cm, apotema de la base 3 cm y la apotema Ap de una cara.' })),
    enunciado: 'Una pirámide regular tiene 4 cm de altura, y la apotema de su base mide 3 cm. ¿Cuánto mide la apotema de la pirámide?',
    datos: [D.apPit],
    solucion: [{ texto: 'La altura, la apotema de la base y la apotema de la pirámide forman un triángulo rectángulo; la apotema de la pirámide es la hipotenusa:', ecuacion: junto([dO('Ap'), ' = √(4² + 3²) = ', dF('5 cm')]) }],
    respuesta: [dF('5 cm')] });
  EJ3.push({ nivel: 1, titulo: 'Cuatro triángulos',
    enunciado: 'Una pirámide regular de base cuadrada tiene 10 cm de lado de base y 13 cm de apotema. ¿Cuánto mide su área lateral?',
    datos: [D.alPir],
    solucion: [{ texto: 'Son cuatro triángulos de base 10 y altura 13. El semiperímetro es 20:', ecuacion: junto([AL(dF), ' = 20 · ', dO('13'), ' = ', dF('260 cm²')]) }],
    respuesta: [dF('260 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'Con la base',
    enunciado: 'Una pirámide regular de base cuadrada de 10 cm de lado tiene un área lateral de 260 cm². ¿Cuánto mide su área total?',
    datos: [D.atPir],
    solucion: [{ texto: 'La pirámide tiene una sola base, de 10² = 100:', ecuacion: junto([AT(dF), ' = 260 + 100 = ', dF('360 cm²')]) }],
    respuesta: [dF('360 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'Base triangular',
    enunciado: 'Una pirámide regular tiene por base un triángulo equilátero de 6 cm de lado, y su apotema mide 4 cm. ¿Cuánto mide su área lateral?',
    datos: [D.alPir],
    solucion: [{ texto: 'El semiperímetro es 18 ÷ 2 = 9:', ecuacion: junto([AL(dF), ' = 9 · ', dO('4'), ' = ', dF('36 cm²')]) }],
    respuesta: [dF('36 cm²')] });
  EJ3.push({ nivel: 1, titulo: 'Altura o apotema',
    enunciado: 'En una pirámide regular, ¿qué es más largo: la altura o la apotema?',
    datos: [D.apPit],
    solucion: [{ texto: 'La apotema es la hipotenusa del triángulo que forma con la altura y la apotema de la base: siempre es más larga que la altura.' }],
    respuesta: 'La apotema.' });
  EJ3.push({ nivel: 2, titulo: 'Desde la altura',
    enunciado: 'Una pirámide regular de base cuadrada tiene 12 cm de lado de base y 8 cm de altura. ¿Cuánto mide su área lateral?',
    datos: [D.cuadrado, D.apPit, D.alPir],
    solucion: [{ texto: 'La apotema de la base es la mitad del lado, 6:', ecuacion: junto([dO('Ap'), ' = √(8² + 6²) = 10']) },
      { texto: 'El semiperímetro es 24:', ecuacion: junto([AL(dF), ' = 24 · ', dO('10'), ' = ', dF('240 cm²')]) }],
    respuesta: [dF('240 cm²')] });
  EJ3.push({ nivel: 2, titulo: 'La arista lateral',
    figura: fig(pirFig(8, 7, { esc: 0.34, lado: '8 cm', h: dI('7 cm'), e: dF('e'), alt: 'Una pirámide regular de base cuadrada de 8 cm de lado y 7 cm de altura, con una arista lateral marcada.' })),
    enunciado: 'Una pirámide regular de base cuadrada tiene 8 cm de lado de base y 7 cm de altura. ¿Cuánto mide cada arista lateral?',
    datos: [D.cuadrado, D.ePit],
    solucion: [{ texto: 'La arista va del vértice de la base a la punta: del centro a un vértice hay la mitad de la diagonal, 4√2.', ecuacion: junto(['e² = 7² + (4√2)² = 49 + 32 = 81']) },
      { texto: 'Con la raíz:', ecuacion: junto(['e = ', dF('9 cm')]) }],
    respuesta: [dF('9 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Del área a la altura',
    enunciado: 'Una pirámide regular de base cuadrada de 6 cm de lado tiene un área lateral de 60 cm². ¿Cuánto mide su altura?',
    datos: [D.alPir, D.apPit, D.cuadrado],
    solucion: [{ texto: 'El semiperímetro es 12; con el área lateral sale la apotema:', ecuacion: junto(['12 · ', dO('Ap'), ' = 60', FL, dO('Ap'), ' = 5']) },
      { texto: 'La apotema de la base es 3:', ecuacion: junto([dI('h'), ' = √(5² − 3²) = ', dF('4 cm')]) }],
    respuesta: [dF('4 cm')] });
  EJ3.push({ nivel: 2, titulo: 'Base hexagonal',
    enunciado: 'Una pirámide regular tiene por base un hexágono regular de 2 cm de lado, y su apotema mide 5 cm. ¿Cuánto mide su área lateral?',
    datos: [D.alPir],
    solucion: [{ texto: 'El perímetro es 6 · 2 = 12, así que el semiperímetro es 6:', ecuacion: junto([AL(dF), ' = 6 · ', dO('5'), ' = ', dF('30 cm²')]) }],
    respuesta: [dF('30 cm²')] });
  EJ3.push({ nivel: 2, titulo: 'Un tejado de calamina',
    enunciado: 'Un tejado tiene forma de pirámide regular de base cuadrada de 6 m de lado y 4 m de altura. ¿Cuánta calamina cubre sus cuatro caras?',
    datos: [D.cuadrado, D.apPit, D.alPir],
    solucion: [{ texto: 'La apotema de la base es 3:', ecuacion: junto([dO('Ap'), ' = √(4² + 3²) = 5']) },
      { texto: 'El semiperímetro es 12:', ecuacion: junto([AL(dF), ' = 12 · ', dO('5'), ' = ', dF('60 m²')]) }],
    respuesta: [dF('60 m²')] });
  EJ3.push({ nivel: 3, titulo: 'Altura desde la arista',
    enunciado: 'Una pirámide regular de base cuadrada tiene 8 cm de lado de base y aristas laterales de 9 cm. ¿Cuánto mide su altura?',
    datos: [D.cuadrado, D.ePit],
    alternativas: ['√65 cm', '√17 cm', '9 cm', '7 cm', '5 cm'],
    solucion: [{ texto: 'Del centro a un vértice hay la mitad de la diagonal, 4√2, y (4√2)² = 32:', ecuacion: junto([dI('h'), ' = √(81 − 32) = ', dF('7 cm')]) },
      { texto: '√65 cm usa la mitad del lado, 4, en vez de la semidiagonal; √17 cm usa el lado entero; 9 cm es la arista; 5 cm resta 9 − 4.' }],
    respuesta: [dF('7 cm')] });
  EJ3.push({ nivel: 3, titulo: 'El área total',
    enunciado: 'Una pirámide regular de base cuadrada tiene 10 cm de lado de base y 12 cm de altura. ¿Cuánto mide su área total?',
    datos: [D.cuadrado, D.apPit, D.alPir, D.atPir],
    alternativas: ['260 cm²', '340 cm²', '620 cm²', '360 cm²', '460 cm²'],
    solucion: [{ texto: 'La apotema de la base es 5:', ecuacion: junto([dO('Ap'), ' = √(12² + 5²) = 13']) },
      { texto: 'Área lateral y base:', ecuacion: junto([AT(dF), ' = 20 · 13 + 100 = ', dF('360 cm²')]) },
      { texto: '260 cm² es solo el área lateral; 340 cm² usa la altura en las caras; 620 cm² no divide entre 2; 460 cm² suma dos bases.' }],
    respuesta: [dF('360 cm²')] });
  EJ3.push({ nivel: 3, titulo: 'Un cubo con techo',
    figura: fig((() => { const s = 0.36, c = 3 * s, y0 = -5 * s; const P = [[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c], [-c, y0 + 6 * s, c], [c, y0 + 6 * s, c], [c, y0 + 6 * s, -c], [-c, y0 + 6 * s, -c]], Q = [...P.slice(4), [0, y0 + 10 * s, 0]];
      const A = cuerpo(P, 'S'), B = cuerpo(Q, 'T'); return { alt: 'Un cubo de 6 m de arista con un techo de pirámide regular de 4 m de altura encima.', tresD: { giro: -22, alza: 16 }, vista: vistaDe([...P, ...Q], { giro: -22, alza: 16 }, 0.8, 0.45), puntos: [...A.puntos, ...B.puntos], solidos: [A.solido, B.solido], segmentos: [{ de: 'S0', a: 'S1', grosor: 'fino', texto: '6 m' }] }; })()),
    enunciado: 'Una caseta es un cubo de 6 m de arista con un techo de pirámide regular de 4 m de altura. ¿Cuánto mide su superficie exterior sin contar el piso?',
    datos: [D.apPit, D.alPir, D.cubo],
    alternativas: ['216 m²', '240 m²', '264 m²', '192 m²', '204 m²'],
    solucion: [{ texto: 'Del cubo quedan las 4 paredes: 4 · 36 = 144. El techo tapa la cara de arriba.', ecuacion: junto([dO('Ap'), ' = √(4² + 3²) = 5', FL, AL(tinta), ' = 12 · 5 = 60']) },
      { texto: 'Paredes y techo:', ecuacion: junto(['144 + 60 = ', dF('204 m²')]) },
      { texto: '216 m² es el área total del cubo, sin techo; 240 m² suma una cara de 36 m² que no va (el piso o la de arriba, tapada); 264 m² toma el techo sin dividir entre 2; 192 m² usa la altura del techo en sus caras.' }],
    respuesta: [dF('204 m²')] });
  EJ3.push({ nivel: 3, titulo: 'De las áreas a la altura',
    enunciado: 'Una pirámide regular de base cuadrada tiene un área total de 144 cm² y un área lateral de 80 cm². ¿Cuánto mide su altura?',
    datos: [D.atPir, D.alPir, D.apPit, D.cuadrado],
    alternativas: ['5 cm', '4 cm', '√41 cm', '3 cm', '8 cm'],
    solucion: [{ texto: 'La base mide 144 − 80 = 64, así que su lado es 8 y el semiperímetro 16:', ecuacion: junto(['16 · ', dO('Ap'), ' = 80', FL, dO('Ap'), ' = 5']) },
      { texto: 'La apotema de la base es 4:', ecuacion: junto([dI('h'), ' = √(5² − 4²) = ', dF('3 cm')]) },
      { texto: '5 cm es la apotema; 4 cm es la apotema de la base; √41 cm suma los cuadrados en vez de restarlos; 8 cm es el lado.' }],
    respuesta: [dF('3 cm')] });
  EJ3.push({ nivel: 3, titulo: 'Base de triángulo equilátero',
    enunciado: 'Una pirámide regular tiene por base un triángulo equilátero cuya apotema mide 3 cm y cuyo lado mide 6√3 cm. Su altura mide 4 cm. ¿Cuánto mide su área lateral?',
    datos: [D.apPit, D.alPir],
    alternativas: ['45√3 cm²', '36√3 cm²', '90√3 cm²', '27√3 cm²', '15√3 cm²'],
    solucion: [{ texto: 'La apotema de la pirámide:', ecuacion: junto([dO('Ap'), ' = √(4² + 3²) = 5']) },
      { texto: 'El semiperímetro es 3 · 6√3 ÷ 2 = 9√3:', ecuacion: junto([AL(dF), ' = 9√3 · ', dO('5'), ' = ', dF('45√3 cm²')]) },
      { texto: '36√3 cm² usa la altura en vez de la apotema; 90√3 cm² usa el perímetro entero; 27√3 cm² usa la apotema de la base; 15√3 cm² toma una sola cara.' }],
    respuesta: [dF('45√3 cm²')] });

  // «Ahora tú» de la idea 3. Tres tipos: apotema y áreas desde lado y altura; altura desde la arista lateral; área lateral
  // de bases triangulares o hexagonales.
  const TRI3 = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [9, 12, 15], [12, 9, 15], [15, 8, 17]];
  function cuadrada3(r) {
    const [rr, h, ap] = r.de(TRI3), l = 2 * rr, p = 2 * l, pide = r.de(['Ap', 'AL', 'AT']), AL_ = p * ap, AT_ = AL_ + l * l;
    const val = { Ap: ap, AL: AL_, AT: AT_ }[pide], u = pide === 'Ap' ? cm : cm2;
    const malos = {
      Ap: [{ id: 'lado', valor: Math.hypot(h, l), texto: `${raiz(h * h + l * l)} cm`, error: 'GE-PP1', siFuera: `Usaste el lado entero, ${l}. Del centro al medio de un lado hay la mitad: ${rr}.` },
        { id: 'h', valor: h, error: 'GE21', siFuera: `${h} es la altura de la pirámide. La apotema sube por la cara, inclinada: es más larga.` },
        { id: 'suma', valor: h + rr, error: 'GE19', siFuera: 'Sumaste los catetos. La hipotenusa sale con Pitágoras.' }],
      AL: [{ id: 'h', valor: p * h, error: 'GE21', siFuera: `Usaste la altura, ${h}, como altura de las caras. Cada cara sube por la apotema, ${ap}.` },
        { id: 'sin2', valor: 2 * AL_, error: 'GE-PP2', siFuera: 'Usaste el perímetro entero: cada cara es un triángulo, la mitad de base por altura.' },
        { id: 'base', valor: AT_, error: 'GE-PP2', siFuera: 'Sumaste la base: eso es el área total.' }],
      AT: [{ id: 'al', valor: AL_, error: 'GE-PP2', siFuera: `Eso es solo el área lateral. Falta la base, ${l * l}.` },
        { id: 'h', valor: p * h + l * l, error: 'GE21', siFuera: `Usaste la altura, ${h}, en las caras. Cada cara sube por la apotema, ${ap}.` },
        { id: 'dos', valor: AL_ + 2 * l * l, error: 'GE-PP2', siFuera: 'Sumaste dos bases. La pirámide tiene una sola.' }],
    }[pide];
    const eqA = [dO('Ap'), ` = √(${h}² + ${rr}²) = ${ap}`], eqL = { Ap: null, AL: [AL(dF), ` = ${p} · `, dO(`${ap}`), ' = ', dF(cm2(AL_))], AT: [AT(dF), ` = ${p} · ${ap} + ${l * l} = `, dF(cm2(AT_))] }[pide];
    const que = { Ap: 'su apotema', AL: 'su área lateral', AT: 'su área total' }[pide];
    return { pregunta: `Una pirámide regular de base cuadrada tiene ${l} cm de lado de base y ${h} cm de altura. ¿Cuánto mide ${que}?`,
      datos: [D.cuadrado, D.apPit, ...(pide === 'Ap' ? [] : [D.alPir]), ...(pide === 'AT' ? [D.atPir] : [])], opciones: ops(val, malos, u),
      solucion: { texto: `La apotema de la base es ${rr}.${pide === 'Ap' ? '' : ` La apotema de la pirámide, √(${h}² + ${rr}²) = ${ap}; el semiperímetro, ${p}.`}`, ecuacion: junto(eqL || [dO('Ap'), ` = √(${h}² + ${rr}²) = `, dF(cm(ap))]) },
      pasos: { pide: `Piden ${que}.`, tengo: `Lado de la base ${l} cm; altura ${h} cm.`, regla: 'h, r y Ap forman un triángulo rectángulo; el área lateral es p · Ap.',
        cuentas: [{ texto: `La apotema de la base es la mitad del lado, ${rr}:`, ecuacion: junto(eqA) }, ...(eqL ? [{ texto: `Con el semiperímetro, ${p}:`, ecuacion: junto(eqL) }] : [])],
        sentido: `La apotema, ${ap}, es más larga que la altura, ${h}.` }, respuesta: [dF(u(val))] };
  }
  const ARISTA3 = [[4, 3, 1], [8, 9, 7], [8, 6, 2], [12, 11, 7], [12, 9, 3], [16, 12, 4], [20, 15, 5], [16, 18, 14]];
  function arista3(r) {
    const [l, e, h] = r.de(ARISTA3), R2 = l * l / 2;
    const malos = [
      { id: 'mitad', valor: Math.sqrt(e * e - l * l / 4), texto: `${raiz(e * e - l * l / 4)} cm`, error: 'GE-PP1', siFuera: `Usaste la mitad del lado, ${l / 2}. La arista llega a un vértice: del centro a un vértice hay la mitad de la diagonal.` },
      { id: 'e', valor: e, error: 'GE21', siFuera: 'Esa es la arista lateral. La altura baja a plomo hasta el centro y es más corta.' },
      ...(e > l ? [{ id: 'lado', valor: Math.sqrt(e * e - l * l), texto: `${raiz(e * e - l * l)} cm`, error: 'GE-PP1', siFuera: `Usaste el lado entero, ${l}. Del centro a un vértice hay la mitad de la diagonal.` }] : []),
      { id: 'resta', valor: e - l / 2, error: 'GE19', siFuera: 'Restaste las medidas. En un triángulo rectángulo se restan los cuadrados.' },
    ];
    return { pregunta: `Una pirámide regular de base cuadrada tiene ${l} cm de lado de base y aristas laterales de ${e} cm. ¿Cuánto mide su altura?`,
      datos: [D.cuadrado, D.ePit], opciones: ops(h, malos, cm),
      solucion: { texto: `Del centro a un vértice hay ${l / 2}√2, y (${l / 2}√2)² = ${R2}.`, ecuacion: junto([dI('h'), ` = √(${e * e} − ${R2}) = `, dF(cm(h))]) },
      pasos: { pide: 'Piden la altura.', tengo: `Lado ${l} cm; arista lateral ${e} cm.`, regla: 'e² = h² + R², con R la mitad de la diagonal.',
        cuentas: [{ texto: 'La mitad de la diagonal:', ecuacion: junto([`R = ${l / 2}√2`, FL, `R² = ${R2}`]) }, { texto: 'Pitágoras:', ecuacion: junto([dI('h'), ` = √(${e}² − ${R2}) = `, dF(cm(h))]) }],
        sentido: `La altura, ${h}, es menor que la arista, ${e}.` }, respuesta: [dF(cm(h))] };
  }
  function otra3(r) {
    const [nom, n] = r.de([['un triángulo equilátero', 3], ['un hexágono regular', 6], ['un pentágono regular', 5]]), l = r.ent(2, 9);
    // La apotema de la pirámide es la hipotenusa de h y r: tiene que ser más larga que la apotema de la base (con un
    // pentágono de 8 cm de lado, r ≈ 5,5 cm: una apotema de 4 cm no existe; segunda auditoría, 23 dic).
    const rBase = l / (2 * Math.tan(Math.PI / n)), ap = r.ent(Math.max(3, Math.floor(rBase) + 1), 12), p = n * l / 2, AL_ = p * ap;
    return { pregunta: `Una pirámide regular tiene por base ${nom} de ${l} cm de lado, y su apotema mide ${ap} cm. ¿Cuánto mide su área lateral?`,
      datos: [D.alPir], opciones: ops(AL_, [
        { id: 'per', valor: 2 * AL_, error: 'GE-PP2', siFuera: 'Usaste el perímetro entero. Cada cara es un triángulo: la mitad de base por altura.' },
        { id: 'una', valor: l * ap / 2, error: 'GE-PP2', siFuera: `Esa es una sola cara. Son ${n}.` },
        { id: 'cuatro', valor: 2 * l * ap, error: 'GE-PP2', siFuera: `Contaste 4 caras, como en una base cuadrada. Esta base tiene ${n} lados.` },
      ], cm2),
      solucion: { texto: `El semiperímetro es ${n} · ${l} ÷ 2 = ${f(p)}.`, ecuacion: junto([AL(dF), ` = ${f(p)} · `, dO(`${ap}`), ' = ', dF(cm2(AL_))]) },
      pasos: { pide: 'Piden el área lateral.', tengo: `Base: ${nom} de lado ${l}; apotema ${ap}.`, regla: 'Área lateral: semiperímetro por apotema, p · Ap.',
        cuentas: [{ texto: `${n} caras iguales; semiperímetro ${f(p)}:`, ecuacion: junto([AL(dF), ` = ${f(p)} · `, dO(`${ap}`), ' = ', dF(cm2(AL_))]) }],
        sentido: `Son ${n} triángulos de base ${l} y altura ${ap}.` }, respuesta: [dF(cm2(AL_))] };
  }
  const TIPOS3 = [cuadrada3, arista3, otra3];
  const PRED3 = 'Una carpa tiene techo de pirámide regular de base cuadrada de 8 m de lado y 3 m de altura. ¿Cuánta lona cubre sus cuatro caras?';

  // En el mundo (idea 3). Pirámide del Louvre (I. M. Pei, 1989): base cuadrada de 35 m de lado y 21 m de alto según el
  // museo (comprobado con el buscador, 23 dic 2026). Apotema: √(21² + 17,5²) ≈ 27,3 m; arista: √(21² + 2 · 17,5²) ≈ 32,5 m.
  const MUNDO3 = {
    hecho: 'La pirámide de vidrio del Louvre',
    parrafos: [
      'En el patio del museo del Louvre, en París, se levanta una pirámide de vidrio diseñada por el arquitecto Ieoh Ming Pei. Se inauguró en 1989 y es una pirámide regular de base cuadrada.',
      'Su base mide unos 35 m de lado y su altura, unos 21,6 m. Los paneles de vidrio cubren las cuatro caras: para pedirlos, lo que importa es la apotema de cada cara.',
    ],
    figura: fig(pirFig(35, 21.6, { esc: 0.07, tresD: TD3B, lado: '35 m', h: dI('21,6 m'), r: '17,5 m', ap: dO('Ap'), alt: 'La pirámide del Louvre: base cuadrada de 35 m de lado y 21,6 m de altura, con la apotema de una cara.' })),
    pregunta: {
      texto: '¿Cuánto mide, más o menos, la apotema de cada cara de la pirámide del Louvre?',
      opciones: [
        { id: 'c', texto: '≈ 28 m', correcta: true },
        { id: 'h', texto: '21,6 m', error: 'GE21', siFuera: 'Esa es la altura, a plomo. La apotema sube por la cara inclinada: es más larga.' },
        { id: 'arista', texto: '≈ 33 m', error: 'GE-PP1', siFuera: 'Esa es la arista lateral, que llega a un vértice. La apotema llega al medio del lado, a 17,5 m del centro.' },
        { id: 'suma', texto: '39,1 m', error: 'GE19', siFuera: 'Sumaste 21,6 y 17,5. La hipotenusa sale con Pitágoras, no sumando los catetos.' },
      ],
      porque: 'La altura de 21,6 m y la mitad del lado, 17,5 m, son los catetos: √(21,6² + 17,5²) ≈ 27,8 m.',
    },
    fuente: '«Histoire Tle S» (2014) y guía «Paris» (2013), en archive.org: 21,64 m de alto y unos 35 m de lado.',
  };

  const pirIdea = {
    id: 'piramide',
    titulo: 'La cara sube por la apotema',
    pregunta: '¿Cuánto mide cada cara de una pirámide?',
    temas: ['Pirámide regular y apotema'],
    pieza: GF,
    aprendizaje: 'En una pirámide regular, h, r y la apotema forman un triángulo rectángulo; el área lateral es p · Ap.',
    actividad: 'Subir la punta de una pirámide y leer su apotema.',
    lee: {
      tarjetas: [
        { titulo: 'Una pirámide regular', texto: 'Una pirámide es regular si su base es un polígono regular y su punta está justo encima del centro de la base. Sus caras laterales son triángulos isósceles iguales.',
          pieza: GF, dibujo: fig(pirFig(6, 4, { vista: VISTA3, lado: '6', alt: 'Una pirámide regular de base cuadrada.' })) },
        { titulo: 'Tres medidas adentro', texto: 'La altura h baja de la punta al centro de la base. La apotema de la base, r, va del centro al medio de un lado. La apotema de la pirámide, Ap, sube por la cara, del medio de ese lado a la punta.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a subir y bajar la punta de una carpa con techo de pirámide. Mira cómo cambia la apotema cuando cambia la altura.' },
      ],
    },
    ejemplos: EJ3,
    juega: {
      pieza: GF,
      consigna: 'El techo de una carpa: una pirámide regular de base cuadrada de 6 m de lado. Sube o baja la punta.',
      mision: { texto: 'Baja la punta hasta que la apotema mida 5 m.', logrado: v => Math.abs(ap3(v.h) - 5) < 1e-9,
        bien: 'Con h = 4 y r = 3, la apotema es √(16 + 9) = 5.' },
      voz: 'Mira el triángulo que forman h, r y Ap.',
      leyenda: [
        { s: dI('h'), t: 'la altura, en m' },
        { s: 'r', t: 'la apotema de la base: 3 m' },
        { s: dO('Ap'), t: 'la apotema de la pirámide, en m' },
      ],
      controles: [{ id: 'h', etiqueta: 'altura', min: 1, max: 8, paso: 1, inicio: 7, unidad: ' m', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: pir3(v), estado: {} }),
      lectura: v => { const q = v.h * v.h + 9, ex = Number.isInteger(Math.sqrt(q)); return [junto(['r = 3', SEP, dI('h'), ` = ${v.h}`]), SEP, junto([dO('Ap'), ` = √(${v.h}² + 3²) = ${raiz(q)}${ex ? '' : ` ≈ ${f(Math.sqrt(q), 1)}`}`])]; },
      minimo: 3,
    },
    predice: {
      pregunta: PRED3,
      datos: ['Cada cara lateral es un triángulo: base por altura entre 2.'],
      voz: 'En el juego medías la apotema. ¿Y el área?',
      opciones: [
        { id: 'c', texto: '80 m²', correcta: true },
        { id: 'h', texto: '48 m²', error: 'GE21', siFuera: 'Usaste los 3 m de la altura como altura de cada cara. Pero la cara está inclinada: su altura es la apotema, más larga.' },
        { id: 'sin2', texto: '160 m²', error: 'GE-PP2', siFuera: 'Bien la apotema de 5 m. Pero cada cara es un triángulo: falta dividir entre 2.' },
        { id: 'piso', texto: '144 m²', error: 'GE-PP2', siFuera: 'Sumaste el piso de 64 m². La lona cubre solo las cuatro caras del techo.' },
      ],
      dibujo: fig(pirFig(8, 3, { esc: 0.34, lado: '8 m', h: dI('3 m'), alt: 'Una carpa con techo de pirámide regular de base cuadrada de 8 m de lado y 3 m de altura.' })),
      revelar: fig(pirFig(8, 3, { esc: 0.34, lado: '8 m', h: dI('3 m'), r: '4 m', tresD: TD3B, ap: dO('Ap = 5 m'), cara: true, alt: 'La misma pirámide con la apotema de 5 m sobre una cara sombreada.' })),
      coincide: 'Coincide: la apotema mide 5 m, cada cara 8 · 5 ÷ 2 = 20 m², y son 4. En total, 80 m².',
      noCoincide: 'Revisemos: cada cara sube por la apotema, √(3² + 4²) = 5 m. Cuatro caras de 20 m²: 80 m².',
    },
    mira: {
      haz: ['Mide del centro al lado', 'Sube por la cara', 'Mide una de las caras', 'Junta las cuatro caras'],
      pieza: GF,
      datos: pirFig(8, 3, { esc: 0.34, lado: '8 m', h: dI('3 m'), r: '4 m', tresD: TD3B, ap: dO('Ap'), cara: true, pasos: { r: 1, ap: 2, cara: 3 }, alt: 'La pirámide de la carpa: la altura, la apotema de la base, la apotema y una cara sombreada.' }),
      voz: 'Primero el triángulo de adentro; después, las caras.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La altura de 3 m está adentro de la carpa. Ninguna cara sube por ella.' },
        { estado: { corte: 1 }, texto: 'Del centro al medio de un lado hay la mitad del lado:', ecuacion: junto(['r = 8 ÷ 2 = 4']) },
        { estado: { corte: 2 }, texto: 'La apotema es la hipotenusa del triángulo que forman la altura y r:', ecuacion: junto([dO('Ap'), ' = √(3² + 4²) = 5']) },
        { estado: { corte: 3 }, texto: 'Cada cara es un triángulo de base 8 y altura 5. Las cuatro juntas:', ecuacion: junto([AL(dF), ' = 4 · 8 · ', dO('5'), ' ÷ 2 = ', dF('80 m²')]) },
        { estado: { corte: 3 }, texto: 'Es lo mismo que el semiperímetro de la base, 16, por la apotema.', ecuacion: junto(['16 · ', dO('5'), ' = 80']) },
      ],
    },
    regla: {
      texto: 'En una pirámide regular, la altura h, la apotema de la base r y la apotema de la pirámide Ap forman un triángulo rectángulo. Lo mismo h, R y la arista lateral e. El área lateral es el semiperímetro de la base por la apotema:',
      ecuacion: junto([AL(dF), ' = p · ', dO('Ap'), ';  ', AT(dF), ' = ', AL(tinta), ' + B;  ', dO('Ap'), '² = ', dI('h'), '² + r²;  e² = ', dI('h'), '² + R²']),
      condicion: 'la pirámide es regular: base regular y punta sobre su centro. r llega al medio de un lado; R, a un vértice.',
      voz: 'La cara sube por la apotema, no por la altura.',
    },
    mundo: MUNDO3,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS3[s % 3](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'Busca el triángulo rectángulo de adentro.',
      generar(s) { return ahora(conCuatro(TIPOS3[s % 3], azar(s + 7), firmasDe(EJ3, [PRED3]))); },
    },
  };

  // ======================= Idea 4: el volumen de la pirámide, un tercio del prisma =======================
  // Cambia: las medidas de una caja y si sus tres pirámides se separan · Permanece: las tres salen de una misma esquina ·
  // Progresa: V = B · h ÷ 3 · Se reserva: la pirámide regular (el molde de la Predice) · Debe verse: tres pirámides de
  // igual volumen llenan la caja.
  // tresFig(a, b, c, sep): caja de largo a, fondo b y alto c, partida en tres pirámides con la punta en la esquina de
  // arriba, adelante, a la izquierda; cada una tiene por base una de las tres caras lejanas (derecha, piso y fondo).
  const S4 = 0.42;
  function tresFig(a, b, c, sep, o = {}) {
    const x0 = -a * S4 / 2, x1 = a * S4 / 2, y0 = -c * S4 / 2, y1 = c * S4 / 2, z0 = -b * S4 / 2, z1 = b * S4 / 2, d = sep ? 0.75 : 0;
    const O = [x0, y1, z1];
    const caras = [
      { pre: 'D', P: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m: [d, 0, 0] },
      { pre: 'P', P: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], m: [0, -d, 0] },
      { pre: 'F', P: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], m: [0, 0, -d] },
    ];
    const puntos = [], solidos = [], regiones = [];
    for (const k of caras) {
      const Q = [...k.P, O].map(p => sum(p, k.m)), C = cuerpo(Q, k.pre);
      puntos.push(...C.puntos); solidos.push(C.solido);
      regiones.push({ puntos: Q.slice(0, 4), opacidad: 0.16, sinBorde: true });
    }
    return { alt: o.alt, tresD: { giro: -30, alza: 22 }, vista: o.vista, alto: o.alto, puntos, solidos, regiones,
      segmentos: o.medidas ? [{ de: 'P3', a: 'P2', grosor: 'fino', texto: `${a}` }, { de: 'P2', a: 'P1', grosor: 'fino', texto: `${b}` },
        { de: 'P3', a: 'P4', grosor: 'fino', color: 'i', texto: `${c}`, lado: 1 }] : [] };
  }
  // La vista del juego encierra la caja más grande (4 por 4 por 4) con sus tres piezas separadas, y nada más.
  // Lee (lector en frío, 23 dic: la caja con todas sus diagonales no dejaba ver nada): la caja entera y UNA pirámide,
  // con punta en la esquina de arriba a la izquierda y base en la cara de la derecha. Cuántas caben lo descubre el juego.
  function unaPir() {
    const x0 = -3 * S4 / 2, x1 = 3 * S4 / 2, y0 = -S4, y1 = S4, z0 = -S4, z1 = S4, O = [x0, y1, z1];
    const caja = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]];
    const base = [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], A = cuerpo(caja, 'S'), B = cuerpo([...base, O], 'T');
    return { alt: 'Una caja de 3 por 2 por 2. Dentro, una pirámide con la punta en una esquina de arriba y la base en la cara lejana de la derecha.', tresD: { giro: -30, alza: 22 },
      vista: vistaDe(caja, { giro: -30, alza: 22 }, 0.8, 0.5), puntos: [...A.puntos, ...B.puntos], solidos: [A.solido, B.solido],
      regiones: [{ puntos: base, opacidad: 0.25 }], segmentos: [] };
  }
  const VISTA4 = (() => { const m = 4 * S4 / 2, d = 0.75, caja = [-m, m].flatMap(x => [-m, m].flatMap(y => [-m, m].map(z => [x, y, z])));
    return vistaDe([...caja, ...[[d, 0, 0], [0, -d, 0], [0, 0, -d]].flatMap(t => caja.map(p => sum(p, t)))], { giro: -30, alza: 22 }, 0.12, 0.12); })();
  const tercio = V => (V % 3 === 0 ? `${V / 3}` : `${V}/3`);
  const tres4 = v => tresFig(v.a, v.b, v.c, v.sep === 'si', { vista: VISTA4, medidas: true,
    alt: `Una caja de ${v.a} por ${v.b} por ${v.c}, partida en tres pirámides que salen de la misma esquina${v.sep === 'si' ? ', separadas' : ''}. Cada una tiene volumen ${tercio(v.a * v.b * v.c)}.` });
  // Una caja con agua hasta la altura y (el agua, violeta: es lo que se pide).
  function aguaFig(l, H, y, o = {}) {
    const s = o.esc || 0.3, c = l * s / 2, y0 = -H * s / 2;
    const caja = cuerpo([[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c], [-c, y0 + H * s, c], [c, y0 + H * s, c], [c, y0 + H * s, -c], [-c, y0 + H * s, -c]], 'S');
    const agua = cuerpo([[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c], [-c, y0 + y * s, c], [c, y0 + y * s, c], [c, y0 + y * s, -c], [-c, y0 + y * s, -c]], 'W', { color: 'f' });
    // o.molde (para el Mira): el molde de pirámide dentro de la caja, vacío (pasos 0 y 1) y lleno (paso 2); el agua de
    // la caja aparece en el paso 3, cuando el molde ya se vació.
    if (!o.molde) return { alt: o.alt, tresD: { giro: -24, alza: 20 }, puntos: [...caja.puntos, ...agua.puntos], solidos: [caja.solido, agua.solido],
      segmentos: [{ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.lado) }, { de: 'W1', a: 'W5', color: 'f', grosor: 'variable', texto: tx(o.y), lado: 1 }] };
    const base = [[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c]], punta = [0, y0 + H * s, 0];
    const vacio = cuerpo([...base, punta], 'M'), lleno = cuerpo([...base, punta], 'N', { color: 'f' });
    return { alt: o.alt, tresD: { giro: -24, alza: 20 }, puntos: [...caja.puntos, ...agua.puntos, ...vacio.puntos, ...lleno.puntos],
      solidos: [caja.solido, Object.assign(vacio.solido, { hasta: 1 }), Object.assign(lleno.solido, { desde: 2, hasta: 2 }), Object.assign(agua.solido, { desde: 3 })],
      segmentos: [{ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.lado) }, { de: 'W0', a: 'W4', color: 'f', grosor: 'variable', texto: tx(o.y), lado: 1, desde: 3 }] };
  }

  const EJ4 = [];
  EJ4.push({ nivel: 1, titulo: 'Un tercio de base por altura',
    enunciado: 'Una pirámide tiene una base de 12 cm² y una altura de 5 cm. ¿Cuál es su volumen?',
    datos: [D.vPir],
    solucion: [{ texto: 'Base por altura, y la tercera parte:', ecuacion: junto(['V = 12 · ', dI('5'), ' ÷ 3 = ', dF('20 cm³')]) }],
    respuesta: [dF('20 cm³')] });
  EJ4.push({ nivel: 1, titulo: 'Base cuadrada',
    figura: fig(pirFig(6, 10, { esc: 0.26, lado: '6 cm', h: dI('10 cm'), alt: 'Una pirámide de base cuadrada de 6 cm de lado y 10 cm de altura.' })),
    enunciado: 'Una pirámide de base cuadrada de 6 cm de lado mide 10 cm de altura. ¿Cuál es su volumen?',
    datos: [D.vPir],
    solucion: [{ texto: 'La base mide 6² = 36:', ecuacion: junto(['V = 36 · ', dI('10'), ' ÷ 3 = ', dF('120 cm³')]) }],
    respuesta: [dF('120 cm³')] });
  EJ4.push({ nivel: 1, titulo: 'Del prisma a la pirámide',
    enunciado: 'Un prisma tiene un volumen de 90 cm³. ¿Cuál es el volumen de una pirámide con la misma base y la misma altura?',
    datos: [D.vPrisma, D.vPir],
    solucion: [{ texto: 'La pirámide ocupa la tercera parte del prisma de su misma base y altura:', ecuacion: junto(['90 ÷ 3 = ', dF('30 cm³')]) }],
    respuesta: [dF('30 cm³')] });
  EJ4.push({ nivel: 1, titulo: 'La altura desde el volumen',
    enunciado: 'Una pirámide de volumen 40 cm³ tiene una base de 20 cm². ¿Cuánto mide su altura?',
    datos: [D.vPir],
    solucion: [{ texto: 'Se despeja la altura:', ecuacion: junto(['20 · ', dI('h'), ' ÷ 3 = 40', FL, dI('h'), ' = 120 ÷ 20 = ', dF('6 cm')]) }],
    respuesta: [dF('6 cm')] });
  EJ4.push({ nivel: 1, titulo: 'Cuántas caben',
    figura: fig(tresFig(3, 2, 2, true, { alt: 'Una caja partida en tres pirámides que salen de una misma esquina, separadas.' })),
    enunciado: 'Una caja se parte en pirámides que salen todas de una misma esquina. ¿Cuántas pirámides la llenan?',
    datos: [D.vPir],
    solucion: [{ texto: 'Cada pirámide tiene por base una de las tres caras que no tocan esa esquina. Son tres, y cada una tiene la tercera parte del volumen de la caja.' }],
    respuesta: 'Tres.' });
  EJ4.push({ nivel: 2, titulo: 'Con la apotema',
    enunciado: 'Una pirámide regular de base cuadrada de 6 cm de lado tiene 5 cm de apotema. ¿Cuál es su volumen?',
    datos: [D.cuadrado, D.apPit, D.vPir],
    solucion: [{ texto: 'Primero la altura, con la apotema de la base, 3:', ecuacion: junto([dI('h'), ' = √(5² − 3²) = 4']) },
      { texto: 'La base mide 36:', ecuacion: junto(['V = 36 · ', dI('4'), ' ÷ 3 = ', dF('48 cm³')]) }],
    respuesta: [dF('48 cm³')] });
  EJ4.push({ nivel: 2, titulo: 'Dentro de un cubo',
    enunciado: 'Una pirámide tiene por base una cara de un cubo de 6 cm de arista, y su punta en el centro de la cara opuesta. ¿Cuál es su volumen?',
    datos: [D.vPir],
    solucion: [{ texto: 'La base es una cara, de 36; la altura, la arista del cubo:', ecuacion: junto(['V = 36 · ', dI('6'), ' ÷ 3 = ', dF('72 cm³')]) }],
    respuesta: [dF('72 cm³')] });
  EJ4.push({ nivel: 2, titulo: 'Base triangular',
    enunciado: 'Una pirámide tiene por base un triángulo rectángulo de catetos 6 cm y 8 cm, y mide 9 cm de altura. ¿Cuál es su volumen?',
    datos: [D.triangulo, D.vPir],
    solucion: [{ texto: 'La base mide 6 · 8 ÷ 2 = 24:', ecuacion: junto(['V = 24 · ', dI('9'), ' ÷ 3 = ', dF('72 cm³')]) }],
    respuesta: [dF('72 cm³')] });
  EJ4.push({ nivel: 2, titulo: 'Con la arista lateral',
    enunciado: 'Una pirámide regular de base cuadrada tiene 12 cm de lado de base y aristas laterales de 11 cm. ¿Cuál es su volumen?',
    datos: [D.cuadrado, D.ePit, D.vPir],
    solucion: [{ texto: 'Del centro a un vértice hay 6√2, y (6√2)² = 72:', ecuacion: junto([dI('h'), ' = √(121 − 72) = 7']) },
      { texto: 'La base mide 144:', ecuacion: junto(['V = 144 · ', dI('7'), ' ÷ 3 = ', dF('336 cm³')]) }],
    respuesta: [dF('336 cm³')] });
  EJ4.push({ nivel: 2, titulo: 'Una pirámide oblicua',
    enunciado: 'La punta de una pirámide queda fuera de su base, a 7 cm de altura sobre el plano de la base. La base mide 18 cm². ¿Cuál es su volumen?',
    datos: [D.vPir],
    solucion: [{ texto: 'La regla vale para toda pirámide: la altura se mide a plomo desde la punta hasta el plano de la base, aunque caiga fuera.', ecuacion: junto(['V = 18 · ', dI('7'), ' ÷ 3 = ', dF('42 cm³')]) }],
    respuesta: [dF('42 cm³')] });
  EJ4.push({ nivel: 3, titulo: 'Agua de la pirámide al cubo',
    enunciado: 'Un molde de pirámide de base cuadrada de 9 cm de lado y 8 cm de altura se llena de agua y se vacía en un cubo de 6 cm de arista. ¿Hasta qué altura sube el agua?',
    datos: [D.vPir, D.cubo],
    alternativas: ['18 cm', '9 cm', '8 cm', '24 cm', '6 cm'],
    solucion: [{ texto: 'El agua del molde:', ecuacion: junto(['V = 81 · ', dI('8'), ' ÷ 3 = 216']) },
      { texto: 'En el cubo, la base mide 36:', ecuacion: junto(['36 · ', dF('y'), ' = 216', FL, dF('y'), ' = ', dF('6 cm')]) },
      { texto: 'Llena el cubo justo. 18 cm olvida el tercio; 9 cm toma la mitad; 8 cm es la altura del molde; 24 cm divide entre el lado, 9, en vez de entre la base.' }],
    respuesta: [dF('6 cm')] });
  EJ4.push({ nivel: 3, titulo: 'Lo que sobra del cubo',
    enunciado: 'Dentro de un cubo de 6 cm de arista hay una pirámide con base en una cara y punta en el centro de la cara opuesta. ¿Cuánto volumen del cubo queda fuera de la pirámide?',
    datos: [D.vPir, D.cubo],
    alternativas: ['72 cm³', '108 cm³', '144 cm³', '180 cm³', '216 cm³'],
    solucion: [{ texto: 'La pirámide es un tercio del cubo: 216 ÷ 3 = 72. Lo de afuera:', ecuacion: junto(['216 − 72 = ', dF('144 cm³')]) },
      { texto: '72 cm³ es la pirámide; 108 cm³ resta la mitad; 180 cm³ resta un sexto; 216 cm³ es el cubo entero.' }],
    respuesta: [dF('144 cm³')] });
  EJ4.push({ nivel: 3, titulo: 'Cubo con techo',
    enunciado: 'Un cubo de 4 cm de arista lleva encima una pirámide de la misma base y 3 cm de altura. ¿Cuál es el volumen del sólido?',
    datos: [D.cubo, D.vPir],
    alternativas: ['112 cm³', '88 cm³', '64 cm³', '80 cm³', '16 cm³'],
    solucion: [{ texto: 'El cubo mide 4³ = 64; la pirámide, 16 · 3 ÷ 3 = 16.', ecuacion: junto(['64 + 16 = ', dF('80 cm³')]) },
      { texto: '112 cm³ olvida el tercio; 88 cm³ divide entre 2; 64 cm³ es el cubo solo; 16 cm³ es la pirámide sola.' }],
    respuesta: [dF('80 cm³')] });
  EJ4.push({ nivel: 3, titulo: 'Las esquinas de un cubo',
    // El cubo de 6 y una de sus esquinas: la pirámide de tres aristas de 3 (a escala) que se corta; las otras 7, iguales.
    figura: fig((() => { const s = 0.3, c = 3 * s, P = []; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) P.push([sx * c, sy * c, sz * c]);
      const V = [c, c, c], Q = [V, [0, c, c], [c, 0, c], [c, c, 0]], A = cuerpo(P, 'S'), B = cuerpo(Q, 'T'), td = { giro: -28, alza: 22 };
      return { alt: 'Un cubo de 6 cm de arista; en su esquina de arriba, adelante a la derecha, la pirámide que se corta: tres aristas de 3 cm que salen del vértice.', tresD: td, vista: vistaDe(P, td, 0.8, 0.5),
        puntos: [...A.puntos, ...B.puntos, pt('X', [-c, -c, c], { sinPunto: true }), pt('Y', [c, -c, c], { sinPunto: true })], solidos: [A.solido],
        regiones: [{ puntos: [Q[1], Q[2], Q[3]], color: 'f', opacidad: 0.3 }, { puntos: [Q[0], Q[1], Q[2]], color: 'f', opacidad: 0.18 }, { puntos: [Q[0], Q[2], Q[3]], color: 'f', opacidad: 0.18 }],
        segmentos: [{ de: 'X', a: 'Y', grosor: 'fino', texto: '6 cm', lado: -1 }, { de: 'T1', a: 'T2', color: 'f', grosor: 'fino' }, { de: 'T2', a: 'T3', color: 'f', grosor: 'fino' }, { de: 'T3', a: 'T1', color: 'f', grosor: 'fino' },
          { de: 'T0', a: 'T2', grosor: 'fino', texto: '3 cm', lado: 1 }] }; })()),
    enunciado: 'De cada una de las 8 esquinas de un cubo de 6 cm de arista se corta una pirámide cuyas tres aristas, perpendiculares entre sí, miden 3 cm. ¿Qué volumen queda?',
    datos: [D.cubo, D.triangulo, D.vPir],
    alternativas: ['108 cm³', '211,5 cm³', '36 cm³', '180 cm³', '144 cm³'],
    solucion: [{ texto: 'Cada esquina es una pirámide de base 3 · 3 ÷ 2 = 4,5 y altura 3, la tercera arista:', ecuacion: junto(['V = 4,5 · ', dI('3'), ' ÷ 3 = 4,5']) },
      { texto: 'Son 8 esquinas, 8 · 4,5 = 36, y el cubo tiene 6³ = 216:', ecuacion: junto(['216 − 36 = ', dF('180 cm³')]) },
      { texto: '108 cm³ olvida el tercio en cada esquina; 211,5 cm³ quita una sola esquina; 36 cm³ es lo que se quita; 144 cm³ toma la base de cada esquina sin dividir entre 2.' }],
    respuesta: [dF('180 cm³')] });
  EJ4.push({ nivel: 3, titulo: 'Mismo volumen, otra altura',
    enunciado: 'Un prisma y una pirámide tienen la misma base y el mismo volumen. El prisma mide 5 cm de alto. ¿Cuánto mide la pirámide?',
    datos: [D.vPrisma, D.vPir],
    alternativas: ['5 cm', '10 cm', '15 cm', '5/3 cm', '45 cm'],
    solucion: [{ texto: 'Con la misma base B:', ecuacion: junto(['B · ', dI('h'), ' ÷ 3 = B · 5', FL, dI('h'), ' = ', dF('15 cm')]) },
      { texto: '5 cm olvida el tercio; 10 cm multiplica por 2; 5/3 cm divide entre 3 en vez de multiplicar; 45 cm multiplica dos veces por 3.' }],
    respuesta: [dF('15 cm')] });

  // «Ahora tú» de la idea 4. Tres tipos: base y altura; apotema y lado; trasvase a una caja.
  function base4(r) {
    const tipo = r.de(['cuadrada', 'rect', 'tri']), h = r.ent(2, 12);
    let B, desc;
    if (tipo === 'cuadrada') { const l = r.ent(2, 9); B = l * l; desc = `base cuadrada de ${l} cm de lado`; }
    else if (tipo === 'rect') { const a = r.ent(3, 9), b = r.ent(2, a - 1); B = a * b; desc = `base rectangular de ${a} cm por ${b} cm`; }
    else { const [p, q] = r.de([[3, 4], [6, 8], [5, 12], [4, 6], [6, 10]]); B = p * q / 2; desc = `base de triángulo rectángulo de catetos ${p} cm y ${q} cm`; }
    if ((B * h) % 3) return base4(r);
    const V = B * h / 3;
    return { pregunta: `Una pirámide de ${desc} mide ${h} cm de altura. ¿Cuál es su volumen?`, datos: [...(tipo === 'tri' ? [D.triangulo] : []), D.vPir],
      opciones: ops(V, [
        { id: 'prisma', valor: B * h, error: 'GE20', siFuera: 'Ese es el prisma de la misma base y altura. La pirámide ocupa la tercera parte.' },
        { id: 'mitad', valor: B * h / 2, error: 'GE-PP6', siFuera: 'Dividiste entre 2, como en un triángulo. La pirámide es un tercio del prisma.' },
        ...(tipo === 'tri' ? [{ id: 'sin2', valor: 2 * V, error: 'GE-PP2', siFuera: 'Tomaste la base como el producto de los catetos. El triángulo es la mitad.' }] : [{ id: 'nueve', valor: V / 3, error: 'GE20', siFuera: 'Dividiste dos veces entre 3.' }]),
      ], cm3),
      solucion: { texto: `La base mide ${B}.`, ecuacion: junto(['V = ', `${B} · `, dI(`${h}`), ' ÷ 3 = ', dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen.', tengo: `Pirámide de ${desc}; altura ${h} cm.`, regla: 'V = B · h ÷ 3.',
        cuentas: [{ texto: `La base mide ${B}:`, ecuacion: junto(['V = ', `${B} · `, dI(`${h}`), ' ÷ 3 = ', dF(cm3(V))]) }], sentido: `Es un tercio del prisma de ${B * h} cm³.` },
      respuesta: [dF(cm3(V))] };
  }
  function apotema4(r) {
    const [rr, h, ap] = r.de(TRI3), l = 2 * rr, V = l * l * h / 3;
    return { pregunta: `Una pirámide regular de base cuadrada de ${l} cm de lado tiene ${ap} cm de apotema. ¿Cuál es su volumen?`, datos: [D.cuadrado, D.apPit, D.vPir],
      opciones: ops(V, [
        { id: 'ap', valor: l * l * ap / 3, error: 'GE21', siFuera: `Usaste la apotema, ${ap}, como altura. La altura baja a plomo y mide ${h}.` },
        { id: 'prisma', valor: l * l * h, error: 'GE20', siFuera: 'Olvidaste dividir entre 3: ese es el prisma.' },
        { id: 'lado', valor: l * l * Math.sqrt(ap * ap - l * l) / 3, error: 'GE-PP1', siFuera: `Restaste el lado entero. La apotema de la base es la mitad del lado, ${rr}.` },
      ], cm3),
      solucion: { texto: `La altura: √(${ap}² − ${rr}²) = ${h}.`, ecuacion: junto(['V = ', `${l * l} · `, dI(`${h}`), ' ÷ 3 = ', dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen.', tengo: `Lado ${l} cm; apotema ${ap} cm.`, regla: 'h² + r² = Ap²; V = B · h ÷ 3.',
        cuentas: [{ texto: `La apotema de la base es ${rr}:`, ecuacion: junto([dI('h'), ` = √(${ap}² − ${rr}²) = ${h}`]) }, { texto: 'El volumen:', ecuacion: junto(['V = ', `${l * l} · `, dI(`${h}`), ' ÷ 3 = ', dF(cm3(V))]) }],
        sentido: 'La altura es menor que la apotema.' }, respuesta: [dF(cm3(V))] };
  }
  function trasvase4(r) {
    const l = r.de([3, 4, 6, 9]), h = 3 * r.ent(2, 6), k = r.de([1, 2, 3]), L = l * k / (k === 2 ? 1 : 1), Bc = (l * k) ** 2;
    const V = l * l * h / 3, y = V / Bc;
    if (!Number.isInteger(y * 4)) return trasvase4(r);
    return { pregunta: `Un molde de pirámide de base cuadrada de ${l} cm de lado y ${h} cm de alto, lleno de agua, se vacía en una caja de base cuadrada de ${L} cm de lado. ¿Hasta dónde sube el agua?`,
      datos: [D.vPir, D.vCaja], opciones: ops(y, [
        { id: 'prisma', valor: 3 * y, error: 'GE20', siFuera: 'Olvidaste el tercio: así sería si el molde fuera un prisma.' },
        { id: 'mitad', valor: 1.5 * y, error: 'GE-PP6', siFuera: 'Dividiste entre 2. La pirámide es un tercio del prisma de su base y altura.' },
        { id: 'h', valor: h, error: 'GE20', siFuera: 'Esa es la altura del molde. El agua cambia de forma: hay que pasar por el volumen.' },
        { id: 'nueve', valor: y / 3, error: 'GE20', siFuera: 'Dividiste dos veces entre 3.' },
      ], cm),
      solucion: { texto: `El agua: ${l * l} · ${h} ÷ 3 = ${f(V)}. La caja tiene base ${Bc}.`, ecuacion: junto([`${Bc} · `, dF('y'), ` = ${f(V)}`, FL, dF('y'), ' = ', dF(cm(y))]) },
      pasos: { pide: 'Piden la altura del agua en la caja.', tengo: `Molde de lado ${l} y altura ${h}; caja de lado ${L}.`, regla: 'El volumen del agua no cambia: B · h ÷ 3 en el molde, base por altura en la caja.',
        cuentas: [{ texto: 'El agua del molde:', ecuacion: junto([`V = ${l * l} · ${h} ÷ 3 = ${f(V)}`]) }, { texto: 'En la caja:', ecuacion: junto([`${Bc} · `, dF('y'), ` = ${f(V)}`, FL, dF('y'), ' = ', dF(cm(y))]) }],
        sentido: k === 1 ? 'Con la misma base, el agua llega a un tercio de la altura del molde.' : 'La caja es más ancha: el agua queda más baja.' }, respuesta: [dF(cm(y))] };
  }
  const TIPOS4 = [base4, apotema4, trasvase4];
  const PRED4 = 'Un molde de pirámide regular de base cuadrada de 6 cm de lado y 9 cm de alto se llena de agua y se vacía en una caja de la misma base. ¿Hasta qué altura sube el agua?';

  // En el mundo (idea 4). Gran Pirámide de Guiza: base de unos 230,3 m de lado, altura original de unos 146,7 m (5776 pulgadas, Petrie),
  // volumen de unos 2,6 millones de m³ y unos 2 300 000 bloques de 50 × 50 × 28 pulgadas (Petrie, leído en archive.org, 23 dic 2026).
  // Cuentas: 230² · 146,7 ÷ 3 ≈ 2 587 000; sin dividir ≈ 7 760 000; ÷ 2 ≈ 3 880 000.
  const MUNDO4 = {
    hecho: 'Keops: una montaña de piedra con forma de pirámide',
    parrafos: [
      'La Gran Pirámide de Guiza, en Egipto, se construyó hace más de 4500 años. Cuando era nueva medía unos 146,7 m de alto, y su base cuadrada tiene unos 230 m de lado.',
      'Por dentro es casi toda de bloques de piedra caliza y granito. Saber su volumen sirve para estimar cuántos bloques se movieron: con un poco más de un metro cúbico por bloque, se habla de más de dos millones.',
    ],
    figura: fig(pirFig(230, 146.7, { esc: 0.011, lado: '230 m', h: dI('146,7 m'), hLado: -1, alt: 'La Gran Pirámide: base cuadrada de unos 230 m de lado y unos 146,7 m de altura.' })),
    pregunta: {
      texto: '¿Cuál es, más o menos, el volumen de la Gran Pirámide?',
      opciones: [
        { id: 'c', texto: '≈ 2,6 millones de m³', correcta: true },
        { id: 'prisma', texto: '≈ 7,8 millones de m³', error: 'GE20', siFuera: 'Ese sería un bloque de la misma base y la misma altura. La pirámide ocupa un tercio.' },
        { id: 'mitad', texto: '≈ 3,9 millones de m³', error: 'GE-PP6', siFuera: 'Dividiste entre 2, como en un triángulo. En un sólido, la pirámide es un tercio del prisma.' },
        { id: 'base', texto: '≈ 53 000 m³', error: 'GE14', siFuera: 'Ese número es el área de la base, en m². Falta multiplicar por la altura y dividir entre 3.' },
      ],
      porque: 'Base por altura entre 3: 230² · 146,7 ÷ 3 ≈ 2,6 millones de m³.',
    },
    fuente: 'W. M. F. Petrie, «The Pyramids and Temples of Gizeh» (1883), en archive.org; la fecha, de MacTutor.',
  };

  const volIdea = {
    id: 'volumen-piramide',
    titulo: 'Un tercio del prisma',
    pregunta: '¿Cuánto cabe en una pirámide?',
    temas: ['Volumen de la pirámide'],
    pieza: GF,
    aprendizaje: 'Toda pirámide ocupa un tercio del prisma de igual base y altura: V = B · h ÷ 3.',
    actividad: 'Partir una caja en pirámides que salen de una misma esquina.',
    lee: {
      tarjetas: [
        { titulo: 'Partir una caja', texto: 'Desde una esquina de una caja se pueden trazar pirámides cuya punta es esa esquina y cuya base es una cara lejana. Así la caja queda partida en pirámides, sin huecos.',
          pieza: GF, dibujo: fig(unaPir()) },
        { titulo: 'La altura de cada pirámide', texto: 'La altura de una pirámide va de la punta al plano de la base, a escuadra. En estas pirámides es la arista de la caja que sale de la esquina hacia esa base.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar las medidas de la caja y separar sus pirámides. Cuenta cuántas son y compara sus volúmenes con el de la caja.' },
      ],
    },
    ejemplos: EJ4,
    juega: {
      pieza: GF,
      consigna: 'Una caja partida en pirámides que salen de la misma esquina. Cambia sus medidas y sepáralas.',
      mision: { texto: 'Arma una caja cuyas pirámides midan 8 cada una.', logrado: v => v.a * v.b * v.c === 24,
        bien: 'La caja mide 24: tres pirámides de 8. Cada una es un tercio.' },
      voz: 'Separa las piezas: ¿cuántas hay y cuánto mide cada una?',
      leyenda: [
        { s: 'a', t: 'el largo de la caja' },
        { s: 'b', t: 'el fondo de la caja' },
        { s: dI('c'), t: 'el alto de la caja' },
        { s: dF('V'), t: 'el volumen' },
      ],
      controles: [
        { id: 'a', etiqueta: 'largo a', min: 1, max: 4, paso: 1, inicio: 3, unidad: '', decimales: 0 },
        { id: 'b', etiqueta: 'fondo b', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0 },
        { id: 'c', etiqueta: 'alto c', min: 1, max: 4, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-i' },
        { id: 'sep', etiqueta: 'pirámides', opciones: [{ valor: 'no', texto: 'juntas' }, { valor: 'si', texto: 'separadas' }] },
      ],
      dibujo: v => ({ datos: tres4(v), estado: {} }),
      lectura: v => { const V = v.a * v.b * v.c, t = tercio(V); return [junto(['caja: ', dF('V'), ' = ', dF(`${V}`)]), SEP, junto([`pirámides: ${t} + ${t} + ${t}`])]; },
      minimo: 3,
    },
    predice: {
      pregunta: PRED4,
      datos: ['Al trasvasar el agua, su volumen no cambia.'],
      voz: 'En el juego las pirámides eran oblicuas. ¿Y una regular?',
      opciones: [
        { id: 'c', texto: '3 cm', correcta: true },
        { id: 'igual', texto: '9 cm', error: 'GE20', siFuera: 'Así sería si el molde fuera una caja. La pirámide se angosta hacia arriba y le cabe mucho menos.' },
        { id: 'mitad', texto: '4,5 cm', error: 'GE-PP6', siFuera: 'Pensaste en la mitad, como el triángulo en el rectángulo. En el espacio, la pirámide ocupa un tercio.' },
        { id: 'triple', texto: '27 cm', error: 'GE20', siFuera: 'Multiplicaste por 3. El molde tiene menos agua que la caja de su altura, no más.' },
      ],
      dibujo: fig(pirFig(6, 9, { esc: 0.26, lado: '6 cm', h: dI('9 cm'), alt: 'Un molde de pirámide regular de base cuadrada de 6 cm de lado y 9 cm de alto.' })),
      revelar: fig(aguaFig(6, 9, 3, { lado: '6 cm', y: '3 cm', alt: 'La caja de base 6 cm por 6 cm con el agua del molde: llega a 3 cm de alto.' })),
      coincide: 'Coincide: el molde tiene 36 · 9 ÷ 3 = 108 cm³, y en la caja eso es 108 ÷ 36 = 3 cm.',
      noCoincide: 'Revisemos: el molde tiene un tercio de la caja de su altura: 36 · 9 ÷ 3 = 108 cm³. En la caja, 3 cm.',
    },
    mira: {
      haz: ['Mete la pirámide en su caja', 'Calcula el agua del molde', 'Vacía el agua en la caja'],
      pieza: GF,
      datos: aguaFig(6, 9, 3, { lado: '6 cm', y: '3 cm', molde: true, alt: 'La caja de base 6 cm por 6 cm con el molde de pirámide adentro; al vaciarlo, el agua llega a 3 cm.' }),
      voz: 'Primero el agua del molde; después, en la caja.',
      pasos: [
        { estado: { corte: 0 }, texto: 'En el juego, tres pirámides de igual volumen llenaban la caja: cada una, un tercio.' },
        { estado: { corte: 1 }, texto: 'Toda pirámide tiene un tercio del prisma de su misma base y altura, sea regular u oblicua: a cada altura, sus cortes tienen la misma área.' },
        { estado: { corte: 2 }, texto: 'El agua del molde:', ecuacion: junto(['V = 36 · ', dI('9'), ' ÷ 3 = 108']) },
        { estado: { corte: 3 }, texto: 'En la caja, la base sigue midiendo 36:', ecuacion: junto(['36 · ', dF('y'), ' = 108', FL, dF('y'), ' = ', dF('3 cm')]) },
      ],
    },
    regla: {
      texto: 'Toda pirámide, regular o no, ocupa la tercera parte del prisma que tiene su misma base y su misma altura. La altura va a escuadra desde la punta hasta el plano de la base:',
      ecuacion: junto([dF('V'), ' = ', frac(['B · ', dI('h')], '3')]),
      condicion: 'h es perpendicular al plano de la base, aunque su pie caiga fuera de la base.',
      voz: 'Un tercio de base por altura.',
    },
    mundo: MUNDO4,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS4[s % 3](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'No olvides el tercio.',
      generar(s) { return ahora(conCuatro(TIPOS4[s % 3], azar(s + 7), firmasDe(EJ4, [PRED4]))); },
    },
  };

  // ======================= Idea 5: corte paralelo y tronco de pirámide =======================
  // Cambia: la altura del corte · Permanece: la pirámide (base de lado 4, altura 6) · Progresa: k, áreas k² · Se
  // reserva: los volúmenes (k³ es la Predice) · Debe verse: la punta cortada es la misma pirámide en chico.
  // cortePir(l, H, h1, o): pirámide de base cuadrada de lado l y altura H, cortada a h1 de la punta. o.sube: cuánto se
  // levanta la punta (separada del tronco); o.lado1: rótulo del lado del corte; o.h1 / o.H: rótulos de las alturas.
  function cortePir(l, H, h1, o = {}) {
    const s = o.esc || 0.4, y0 = -H * s / 2, c = l * s / 2, t = h1 / H, yc = y0 + (H - h1) * s, cc = c * t, up = (o.sube || 0) * s;
    const V = [0, y0 + H * s, 0], base = [[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c]], cor = [[-cc, yc, cc], [cc, yc, cc], [cc, yc, -cc], [-cc, yc, -cc]];
    const T = cuerpo(h1 < H ? [...base, ...cor] : [...base, V], 'S'), P = cuerpo([...cor.map(p => sum(p, [0, up, 0])), sum(V, [0, up, 0])], 'Q');
    const segs = [{ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.lado) }];
    if (o.lado1) segs.push({ de: 'Q0', a: 'Q1', grosor: 'fino', texto: tx(o.lado1) });
    if (o.h1) segs.push({ de: 'Q4', a: 'K', color: 'i', grosor: 'variable', discontinua: true, texto: tx(o.h1), lado: -1 });
    // o.h2: la altura del tronco, del centro de la base al del corte (lector en frío: sin ella, el tronco parecía más alto).
    if (o.h2) segs.push({ de: 'B0', a: 'Kc', color: 'i', grosor: 'variable', discontinua: true, texto: tx(o.h2), lado: -1 });
    return {
      alt: o.alt, tresD: { giro: -22, alza: 18 }, vista: o.vista || vistaDe([...base, sum(V, [0, up, 0])], { giro: -22, alza: 18 }, 0.9, 0.5), alto: o.alto,
      puntos: [...(h1 < H ? T.puntos : []), ...P.puntos, pt('K', [0, yc + up, 0], { sinPunto: true }), pt('B0', [0, y0, 0], { sinPunto: true }), pt('Kc', [0, yc, 0], { sinPunto: true })],
      solidos: [...(h1 < H ? [T.solido] : []), P.solido],
      regiones: h1 < H ? [{ puntos: cor.map(p => sum(p, [0, up, 0])), opacidad: 0.22 }] : [{ puntos: base, opacidad: 0.22 }],
      segmentos: segs,
    };
  }
  const L5 = 4, H5 = 6;
  const VISTA5 = vistaDe([[-0.8, -1.2, 0.8], [0.8, -1.2, 0.8], [0.8, -1.2, -0.8], [-0.8, -1.2, -0.8], [0, 1.2, 0]], { giro: -22, alza: 18 }, 1.0, 0.5);
  const mcd = (a, b) => (b ? mcd(b, a % b) : a);
  const fr = (n, d) => { const g = mcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
  const corte5 = v => cortePir(L5, H5, v.h1, { vista: VISTA5, lado: '4', lado1: v.h1 < H5 ? fr(4 * v.h1, H5) : null, h1: dI(`${v.h1}`),
    alt: `Una pirámide de base cuadrada de lado 4 y altura 6, cortada a ${v.h1} de la punta: el corte es un cuadrado de lado ${fr(4 * v.h1, H5)}.` });

  const EJ5 = [];
  EJ5.push({ nivel: 1, titulo: 'El área del corte',
    figura: fig(cortePir(6, 9, 3, { esc: 0.26, lado: '6 cm', h1: dI('3'), alt: 'Una pirámide de base cuadrada de 6 cm de lado, cortada paralela a la base a un tercio de su altura desde la punta.' })),
    enunciado: 'Una pirámide de base 36 cm² se corta con un plano paralelo a la base, a un tercio de su altura medido desde la punta. ¿Cuánto mide el área del corte?',
    datos: [D.k, D.k23],
    solucion: [{ texto: 'La punta es semejante a la pirámide, con razón 1/3. Las áreas van con k²:', ecuacion: junto(['36 · (1/3)² = 36 ÷ 9 = ', dF('4 cm²')]) }],
    respuesta: [dF('4 cm²')] });
  EJ5.push({ nivel: 1, titulo: 'La punta de la mitad',
    enunciado: 'Una pirámide de 80 cm³ se corta paralela a la base a la mitad de su altura. ¿Cuál es el volumen de la pirámide de arriba?',
    datos: [D.k23],
    solucion: [{ texto: 'La razón es 1/2 y los volúmenes van con k³:', ecuacion: junto(['80 · (1/2)³ = 80 ÷ 8 = ', dF('10 cm³')]) }],
    respuesta: [dF('10 cm³')] });
  EJ5.push({ nivel: 1, titulo: 'La fórmula del tronco',
    enunciado: 'Un tronco de pirámide tiene bases de 16 cm² y 4 cm², y 3 cm de altura. ¿Cuál es su volumen?',
    datos: [D.vTronco],
    solucion: [{ texto: 'La raíz del producto de las bases es √64 = 8:', ecuacion: junto(['V = 3 ÷ 3 · (16 + 4 + 8) = ', dF('28 cm³')]) }],
    respuesta: [dF('28 cm³')] });
  EJ5.push({ nivel: 1, titulo: 'El problema del papiro',
    enunciado: 'Un tronco de pirámide tiene bases cuadradas de 4 y 2 de lado, y altura 6. ¿Cuál es su volumen?',
    datos: [D.vTronco],
    solucion: [{ texto: 'Las bases miden 16 y 4, y √(16 · 4) = 8:', ecuacion: junto(['V = 6 ÷ 3 · (16 + 4 + 8) = ', dF('56')]) }],
    respuesta: [dF('56')] });
  EJ5.push({ nivel: 1, titulo: 'Tres veces más grande',
    enunciado: 'Dos pirámides son semejantes y los largos de la grande son el triple de los de la chica. ¿Cuántas veces es mayor el área de su base?',
    datos: [D.k23],
    solucion: [{ texto: 'Las áreas van con el cuadrado de la razón:', ecuacion: junto(['3² = ', dF('9')]) }],
    respuesta: [dF('9 veces')] });
  EJ5.push({ nivel: 2, titulo: 'El tronco por resta',
    enunciado: 'Una pirámide de 54 cm³ se corta paralela a la base a 2/3 de su altura, medidos desde la punta. ¿Cuál es el volumen del tronco que queda abajo?',
    datos: [D.k23],
    solucion: [{ texto: 'La punta tiene razón 2/3:', ecuacion: junto(['54 · (2/3)³ = 54 · 8/27 = 16']) },
      { texto: 'El tronco es lo que queda:', ecuacion: junto(['54 − 16 = ', dF('38 cm³')]) }],
    respuesta: [dF('38 cm³')] });
  EJ5.push({ nivel: 2, titulo: 'Una maceta',
    figura: fig(cortePir(30, 72, 48, { esc: 0.05, lado: '30 cm', lado1: '20 cm', alt: 'Una maceta con forma de tronco de pirámide: bases cuadradas de 30 cm y 20 cm de lado.' })),
    enunciado: 'Una maceta tiene forma de tronco de pirámide, con bases cuadradas de 30 cm y 20 cm de lado y 24 cm de altura. ¿Cuántos litros de tierra le caben?',
    datos: [D.vTronco, '1 L = 1000 cm³.'],
    solucion: [{ texto: 'Las bases miden 900 y 400, y √(900 · 400) = 600. Con 24 ÷ 3 = 8:', ecuacion: junto(['V = 8 · (900 + 400 + 600) = 15 200']) },
      { texto: 'En litros:', ecuacion: junto(['15 200 ÷ 1000 = ', dF('15,2 L')]) }],
    respuesta: [dF('15,2 L')] });
  EJ5.push({ nivel: 2, titulo: 'Dónde cortar',
    enunciado: 'Una pirámide de 12 cm de altura tiene una base de 144 cm². Se corta paralela a la base y el corte mide 64 cm². ¿A qué distancia de la base está el corte?',
    datos: [D.k23],
    solucion: [{ texto: 'Las áreas están en razón 64/144 = 4/9, así que k = 2/3: el corte está a 2/3 · 12 = 8 cm de la punta.', ecuacion: junto(['12 − 8 = ', dF('4 cm')]) }],
    respuesta: [dF('4 cm')] });
  EJ5.push({ nivel: 2, titulo: 'Dos maneras',
    enunciado: 'Una pirámide de base cuadrada de 6 cm de lado y 9 cm de altura se corta paralela a la base a 3 cm de la punta. ¿Cuál es el volumen del tronco?',
    datos: [D.vPir, D.k23],
    solucion: [{ texto: 'La pirámide entera mide 36 · 9 ÷ 3 = 108. La punta tiene k = 3/9 = 1/3:', ecuacion: junto(['108 ÷ 27 = 4']) },
      { texto: 'El tronco:', ecuacion: junto(['108 − 4 = ', dF('104 cm³')]) }],
    respuesta: [dF('104 cm³')] });
  EJ5.push({ nivel: 2, titulo: 'Una maqueta',
    enunciado: 'La maqueta de un edificio está hecha a escala 1 : 50 y su volumen es 2 dm³. ¿Cuál es el volumen del edificio?',
    datos: [D.k23, '1 m³ = 1000 dm³.'],
    solucion: [{ texto: 'Los largos crecen 50 veces; el volumen, 50³ = 125 000 veces:', ecuacion: junto(['2 · 125 000 = 250 000 dm³']) },
      { texto: 'Cada metro cúbico tiene 1000 dm³:', ecuacion: junto(['250 000 dm³ = ', dF('250 m³')]) }],
    respuesta: [dF('250 m³')] });
  EJ5.push({ nivel: 3, titulo: 'Un octavo arriba',
    enunciado: 'Una pirámide mide 8 cm de altura. ¿A qué distancia de la punta hay que cortarla, paralela a la base, para que la pirámide de arriba tenga 1/8 del volumen?',
    datos: [D.k23],
    alternativas: ['1 cm', '2 cm', '4 cm', '6 cm', '7 cm'],
    solucion: [{ texto: 'k³ = 1/8, así que k = 1/2:', ecuacion: junto(['8 · 1/2 = ', dF('4 cm')]) },
      { texto: '1 cm multiplica la altura por 1/8; 2 cm toma k = 1/4; 6 cm toma k = 3/4; 7 cm resta 8 − 1.' }],
    respuesta: [dF('4 cm')] });
  EJ5.push({ nivel: 3, titulo: 'El forro del tronco',
    enunciado: 'Un tronco de pirámide regular tiene bases cuadradas de 8 cm y 2 cm de lado, y 4 cm de altura. ¿Cuánto mide su área lateral?',
    datos: [D.trapecio, D.pit],
    alternativas: ['80 cm²', '200 cm²', '168 cm²', '100 cm²', '25 cm²'],
    solucion: [{ texto: 'En el corte por el medio, la apotema del tronco sube 4 y se corre (8 − 2) ÷ 2 = 3:', ecuacion: junto([dO('Ap'), ' = √(4² + 3²) = 5']) },
      { texto: 'Cuatro trapecios de bases 8 y 2 y altura 5:', ecuacion: junto(['4 · (8 + 2) ÷ 2 · 5 = ', dF('100 cm²')]) },
      { texto: '80 cm² usa la altura en vez de la apotema; 200 cm² no divide entre 2; 168 cm² suma las dos bases; 25 cm² es un solo trapecio: son cuatro.' }],
    respuesta: [dF('100 cm²')] });
  EJ5.push({ nivel: 3, titulo: 'La altura que falta',
    enunciado: 'Un tronco de pirámide tiene bases cuadradas de 6 cm y 3 cm de lado, y un volumen de 105 cm³. ¿Cuánto mide su altura?',
    datos: [D.vTronco],
    alternativas: ['5/3 cm', '7 cm', '5 cm', '14/3 cm', '15 cm'],
    solucion: [{ texto: 'Las bases miden 36 y 9, y √(36 · 9) = 18. Entre paréntesis queda 36 + 9 + 18 = 63:', ecuacion: junto([dI('h'), ' ÷ 3 · 63 = 105', FL, '21 · ', dI('h'), ' = 105', FL, dI('h'), ' = ', dF('5 cm')]) },
      { texto: '5/3 cm olvida dividir entre 3; 7 cm deja fuera la raíz, 18; 14/3 cm usa el promedio de las bases, 22,5, como en un prisma; 15 cm pasa el 3 al otro lado al revés, 105 · 3 ÷ 21.' }],
    respuesta: [dF('5 cm')] });
  EJ5.push({ nivel: 3, titulo: 'Desde el volumen del tronco',
    enunciado: 'Una pirámide de 81 cm³ y 9 cm de altura se corta paralela a la base. El tronco que queda mide 78 cm³. ¿Cuánto mide la altura de la pirámide de arriba?',
    datos: [D.k23],
    alternativas: ['1 cm', '3 cm', '6 cm', '√3 cm', '9 cm'],
    solucion: [{ texto: 'La punta mide 81 − 78 = 3, un 1/27 del total: k³ = 1/27 y k = 1/3.', ecuacion: junto(['9 · 1/3 = ', dF('3 cm')]) },
      { texto: '1 cm multiplica la altura por k², 9 · 1/9; 6 cm es la altura del tronco; √3 cm usa la razón de las áreas, k² = 3/81, en vez de la de los volúmenes; 9 cm es la altura entera.' }],
    respuesta: [dF('3 cm')] });
  EJ5.push({ nivel: 3, titulo: 'Tanques semejantes',
    enunciado: 'Dos tanques tienen la misma forma y el grande mide el doble de alto que el chico. Al chico le caben 500 L. ¿Cuántos litros le caben al grande?',
    datos: [D.k23],
    alternativas: [`${f(1000)} L`, `${f(2000)} L`, `${f(4000)} L`, `${f(1500)} L`, `${f(8000)} L`],
    solucion: [{ texto: 'La razón es 2 y la capacidad es un volumen:', ecuacion: junto(['500 · 2³ = ', dF('4000 L')]) },
      { texto: '1000 L duplica; 2000 L multiplica por 2², como un área; 1500 L triplica; 8000 L multiplica por 2⁴.' }],
    respuesta: [dF(`${f(4000)} L`)] });

  // «Ahora tú» de la idea 5. Tres tipos: punta o tronco con k; área del corte; fórmula del tronco.
  const KS = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]];
  function punta5(r) {
    const [n, d] = r.de(KS), V = d ** 3 * r.ent(1, 4) * (r() < 0.5 ? 1 : 2), p = V * n ** 3 / d ** 3, pide = r.de(['punta', 'tronco']), val = pide === 'punta' ? p : V - p;
    const malos = [
      { id: 'k', valor: pide === 'punta' ? V * n / d : V - V * n / d, error: 'GE2', siFuera: `Multiplicaste por k = ${n}/${d}. En un volumen se cuenta tres veces: k³.` },
      { id: 'k2', valor: pide === 'punta' ? V * n * n / (d * d) : V - V * n * n / (d * d), error: 'GE2', siFuera: 'Usaste k², que es para las áreas. El volumen va con k³.' },
      { id: 'otro', valor: pide === 'punta' ? V - p : p, error: 'GE-PP6', siFuera: pide === 'punta' ? 'Esa es la parte de abajo, el tronco.' : 'Esa es la punta. El tronco es lo que queda.' },
    ];
    const eq = pide === 'punta' ? [`${V} · (${n}/${d})³ = `, dF(cm3(p))] : [`${V} − ${V} · (${n}/${d})³ = ${V} − ${f(p)} = `, dF(cm3(V - p))];
    return { pregunta: `Una pirámide de ${V} cm³ se corta paralela a la base a ${n}/${d} de su altura, medidos desde la punta. ¿Cuál es el volumen ${pide === 'punta' ? 'de la pirámide de arriba' : 'del tronco de abajo'}?`,
      datos: [D.k23], opciones: ops(val, malos, cm3), solucion: { texto: `La punta es semejante con k = ${n}/${d}.`, ecuacion: junto(eq) },
      pasos: { pide: `Piden el volumen ${pide === 'punta' ? 'de la punta' : 'del tronco'}.`, tengo: `V = ${V} cm³; corte a ${n}/${d} de la altura desde la punta.`, regla: 'Volúmenes en razón k³.',
        cuentas: [{ texto: `k = ${n}/${d}:`, ecuacion: junto(eq) }], sentido: pide === 'punta' ? 'La punta es mucho más chica que lo que dice k.' : 'El tronco se lleva casi todo.' },
      respuesta: [dF(cm3(val))] };
  }
  function seccion5(r) {
    const [n, d] = r.de(KS), B = d * d * r.ent(1, 6), S = B * n * n / (d * d);
    return { pregunta: `Una pirámide de base ${B} cm² se corta paralela a la base a ${n}/${d} de su altura, medidos desde la punta. ¿Cuánto mide el área del corte?`, datos: [D.k23],
      opciones: ops(S, [
        { id: 'k', valor: B * n / d, error: 'GE2', siFuera: `Multiplicaste por k = ${n}/${d}. Un área se cuenta dos veces: k².` },
        { id: 'k3', valor: B * n ** 3 / d ** 3, error: 'GE2', siFuera: 'Usaste k³, que es para los volúmenes.' },
        { id: 'resto', valor: B - S, error: 'GE-PP6', siFuera: 'Restaste el corte de la base. Se pide el corte mismo.' },
      ], cm2),
      solucion: { texto: `El corte es la base de una pirámide semejante con k = ${n}/${d}.`, ecuacion: junto([`${B} · (${n}/${d})² = `, dF(cm2(S))]) },
      pasos: { pide: 'Piden el área del corte.', tengo: `B = ${B} cm²; k = ${n}/${d}.`, regla: 'Áreas en razón k².', cuentas: [{ texto: 'Con k²:', ecuacion: junto([`${B} · (${n}/${d})² = `, dF(cm2(S))]) }], sentido: 'El corte es más chico que la base.' },
      respuesta: [dF(cm2(S))] };
  }
  function tronco5(r) {
    const a = r.ent(1, 5), b = r.ent(a + 1, 8), h = 3 * r.ent(1, 4), B1 = b * b, B2 = a * a, m = a * b, V = h / 3 * (B1 + B2 + m);
    return { pregunta: `Un tronco de pirámide tiene bases cuadradas de ${b} cm y ${a} cm de lado, y ${h} cm de altura. ¿Cuál es su volumen?`, datos: [D.vTronco],
      opciones: ops(V, [
        { id: 'prom', valor: (B1 + B2) / 2 * h, error: 'GE-PP6', siFuera: 'Ese es el promedio de las bases por la altura. La fórmula exacta suma además √(B₁ · B₂) y divide entre 3.' },
        { id: 'sin3', valor: 3 * V, error: 'GE20', siFuera: 'Olvidaste dividir entre 3.' },
        { id: 'sinm', valor: h / 3 * (B1 + B2), error: 'GE20', siFuera: `Faltó el término del medio, √(${B1} · ${B2}) = ${m}.` },
      ], cm3),
      solucion: { texto: `Las bases miden ${B1} y ${B2}; √(${B1} · ${B2}) = ${m}.`, ecuacion: junto([`V = ${h} ÷ 3 · (${B1} + ${B2} + ${m}) = `, dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen del tronco.', tengo: `Lados ${b} y ${a}; altura ${h}.`, regla: 'V = h ÷ 3 · (B₁ + B₂ + √(B₁ · B₂)).',
        cuentas: [{ texto: 'Las bases:', ecuacion: junto([`B₁ = ${B1}`, SEP, `B₂ = ${B2}`, SEP, `√(${B1} · ${B2}) = ${m}`]) }, { texto: 'La fórmula:', ecuacion: junto([`V = ${h} ÷ 3 · (${B1} + ${B2} + ${m}) = `, dF(cm3(V))]) }],
        sentido: `Queda entre la pirámide chica y el prisma de la base mayor, ${B1 * h} cm³.` }, respuesta: [dF(cm3(V))] };
  }
  const TIPOS5 = [punta5, seccion5, tronco5];
  // La Predice pregunta por el tronco contra la punta, no por la fracción de la punta: la mesa «Escala al cubo» del
  // laboratorio (que no se toca) muestra «volúmenes ×0,125» con k = 1/2 y su invitación dice «un octavo» (cierre, 23 dic).
  const PRED5 = 'Una pirámide se corta con un plano paralelo a la base, a la mitad de su altura: arriba queda una pirámide chica y abajo, un tronco. ¿Cuántas veces cabe la pirámide chica en el tronco?';

  // En el mundo (idea 5). Galileo, «Dos nuevas ciencias» (1638), segunda jornada: un animal agrandado necesita huesos
  // desproporcionadamente gruesos, porque el peso crece con el volumen y la resistencia con el área del corte del hueso
  // (comprobado con el buscador, 23 dic 2026). Cuenta: con k = 3, peso × 27 y área × 9: cada cm² carga 3 veces más.
  const MUNDO5 = {
    hecho: 'Por qué no hay gigantes, según Galileo',
    parrafos: [
      'En 1638, el italiano Galileo Galilei publicó su libro «Dos nuevas ciencias». Allí explica que un animal no puede agrandarse a cualquier tamaño conservando su forma: sus huesos terminarían quebrándose.',
      'El peso de un cuerpo va con su volumen, pero lo que aguanta un hueso va con el área de su corte. Por eso dibujó el hueso de un animal grande mucho más grueso, en proporción, que el de uno chico.',
    ],
    // Dos huesos simplificados como columnas de la misma forma, la grande con todos sus largos triples (a escala), y el
    // corte de cada una sombreado: ese corte es el que aguanta el peso (lector en frío, 23 dic: la pirámide no lo contaba).
    figura: fig((() => { const s = 0.16, col = (x, l, pre) => { const c = l * s / 2, y0 = -4.5 * s, P = [[x - c, y0, c], [x + c, y0, c], [x + c, y0, -c], [x - c, y0, -c]];
      const Q = [...P, ...P.map(p => [p[0], y0 + 3 * l * s, p[2]])], yc = y0 + 1.5 * l * s; return { C: cuerpo(Q, pre), corte: P.map(p => [p[0], yc, p[2]]) }; };
      const a = col(-1.5 * s * 3, 1, 'A'), b = col(1.2 * s * 3, 3, 'B'), td = { giro: -24, alza: 20 }, todos = [...a.C.puntos, ...b.C.puntos].map(p => [p.x, p.y, p.z]);
      return { alt: 'Dos huesos dibujados como columnas de la misma forma: la grande mide el triple que la chica en largo, ancho y grueso. En cada una se sombrea su corte, el que carga el peso.',
        tresD: td, vista: vistaDe(todos, td, 0.8, 0.5), puntos: [...a.C.puntos, ...b.C.puntos], solidos: [a.C.solido, b.C.solido],
        regiones: [{ puntos: a.corte, opacidad: 0.35 }, { puntos: b.corte, opacidad: 0.35 }],
        segmentos: [{ de: 'A1', a: 'A5', grosor: 'fino', texto: '1', lado: -1 }, { de: 'B0', a: 'B4', grosor: 'fino', texto: '3', lado: 1 }] }; })()),
    pregunta: {
      texto: 'Si un animal fuera 3 veces más grande en todas sus medidas, ¿cuántas veces más peso cargaría cada centímetro cuadrado de sus huesos?',
      opciones: [
        { id: 'c', texto: '3 veces', correcta: true },
        { id: 'igual', texto: 'Lo mismo', error: 'GE2', siFuera: 'Así sería si peso y hueso crecieran igual. Pero el peso crece con k³ y el corte del hueso con k².' },
        { id: 'nueve', texto: '9 veces', error: 'GE2', siFuera: '9 veces es lo que crece el área del corte del hueso. Se pide el peso por cada cm²: 27 ÷ 9.' },
        { id: 'veintisiete', texto: '27 veces', error: 'GE2', siFuera: '27 veces crece el peso. Pero se reparte en un hueso de 9 veces más área.' },
      ],
      porque: 'El peso crece 3³ = 27 veces y el área del hueso 3² = 9 veces: cada cm² carga 27 ÷ 9 = 3 veces más.',
    },
    fuente: 'G. Galilei, «Dos nuevas ciencias» (1638), segunda jornada; traducción de Crew y De Salvio, en archive.org.',
  };

  const troncoIdea = {
    id: 'tronco-de-piramide',
    titulo: 'Cortar paralelo a la base',
    pregunta: '¿Qué queda al cortarle la punta a una pirámide?',
    temas: ['Tronco de pirámide y semejanza'],
    pieza: GF,
    aprendizaje: 'Un corte paralelo deja una pirámide semejante: con razón k, áreas k² y volúmenes k³; el tronco es la resta.',
    actividad: 'Subir y bajar un corte paralelo a la base de una pirámide.',
    lee: {
      tarjetas: [
        { titulo: 'Un corte paralelo', texto: 'Si a una pirámide se le corta la punta con un plano paralelo a la base, abajo queda un tronco de pirámide, con dos bases. Arriba queda una pirámide chica.',
          pieza: GF, dibujo: fig(cortePir(4, 6, 3, { vista: VISTA5, sube: 1, lado: '4', alt: 'Una pirámide cortada paralela a la base: la punta, levantada, y el tronco abajo.' })) },
        { titulo: 'La razón k', texto: 'La pirámide chica y la grande tienen la misma forma. La razón k compara sus alturas medidas desde la punta: si la chica tiene la mitad de altura, k = 1/2.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a mover el corte de una pirámide de base 4 por 4 y altura 6. Compara el lado y el área del corte con los de la base.' },
      ],
    },
    ejemplos: EJ5,
    juega: {
      pieza: GF,
      consigna: 'Una pirámide de base cuadrada de lado 4 y altura 6. Mueve el corte paralelo a la base.',
      mision: { texto: 'Mueve el corte hasta que su área sea un cuarto de la base.', logrado: v => 16 * v.h1 * v.h1 === 4 * H5 * H5,
        bien: 'A 3 de la punta, k = 1/2: el corte tiene área 4.' },
      voz: 'Compara el lado y el área del corte con la base.',
      leyenda: [
        { s: { sub: [dI('h'), '1'] }, t: 'la altura de la pirámide de arriba' },
        { s: dO('k'), t: 'la razón: h₁ entre 6' },
      ],
      controles: [{ id: 'h1', etiqueta: 'altura de la punta', min: 1, max: 6, paso: 1, inicio: 4, unidad: '', decimales: 0, color: 'c-i' }],
      dibujo: v => ({ datos: corte5(v), estado: {} }),
      lectura: v => [junto([{ sub: [dI('h'), '1'] }, ` = ${v.h1}`, SEP, dO('k'), ` = ${v.h1}/6${fr(v.h1, 6) === `${v.h1}/6` ? '' : ` = ${fr(v.h1, 6)}`}`]), SEP, junto([`corte ${fr(16 * v.h1 * v.h1, 36)}, base 16`])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED5,
      datos: ['Una pirámide de arriba y la entera tienen la misma forma.'],
      voz: 'Viste lados y áreas. ¿Y el volumen?',
      opciones: [
        { id: 'c', texto: '7 veces', correcta: true },
        { id: 'igual', texto: '1 vez: son iguales', error: 'GE2', siFuera: 'Las dos partes tienen la misma altura, pero el tronco es mucho más ancho. La punta es la mitad en sus tres direcciones: 1/8 de la pirámide.' },
        { id: 'areas', texto: '3 veces', error: 'GE2', siFuera: 'Así sería con las áreas: el corte es 1/4 de la base y 4 − 1 = 3. El volumen tiene tres medidas: la punta es (1/2)³ = 1/8.' },
        { id: 'entera', texto: '8 veces', error: 'GE-PP6', siFuera: '8 veces cabe la punta en la pirámide entera. El tronco es la entera sin la punta: una vez menos.' },
      ],
      dibujo: fig(cortePir(4, 6, 3, { vista: VISTA5, lado: '4', alt: 'Una pirámide cortada paralela a la base a la mitad de su altura.' })),
      revelar: fig(cortePir(4, 6, 3, { vista: VISTA5, sube: 1, lado: '4', lado1: '2', alt: 'La punta levantada: lado 2 en vez de 4, altura 3 en vez de 6.' })),
      coincide: 'Coincide: la punta es (1/2)³ = 1/8 de la pirámide y el tronco, 7/8. Caben 7 puntas.',
      noCoincide: 'Revisemos: la punta mide la mitad en sus tres direcciones, 1/8 de la pirámide. El tronco tiene 7/8: 7 puntas.',
    },
    mira: {
      haz: ['Mide el lado del corte', 'Compara los volúmenes', 'Resta la punta'],
      pieza: GF,
      datos: cortePir(4, 6, 3, { vista: VISTA5, sube: 1, lado: '4', lado1: '2', h1: dI('3'), h2: dI('3'), alt: 'La punta separada del tronco: lado 2 y altura 3; el tronco, abajo, también mide 3 de alto.' }),
      voz: 'Mira cuántas medidas se achican a la mitad.',
      pasos: [
        { estado: {}, texto: 'La punta tiene la mitad de altura que la pirámide:', ecuacion: junto([dO('k'), ' = 3/6 = 1/2']) },
        { estado: {}, texto: 'Su base también tiene la mitad del lado: 2 de 4. El área del corte es 1/4 de la base, como en el juego.' },
        { estado: {}, texto: 'El volumen es base por altura entre 3: un cuarto de base por la mitad de altura.', ecuacion: junto(['1/4 · 1/2 = (1/2)³ = ', dF('1/8')]) },
        { estado: {}, texto: 'Lo que queda abajo, el tronco, tiene el resto: siete puntas.', ecuacion: junto(['1 − 1/8 = 7/8 = 7 · 1/8']) },
      ],
    },
    regla: {
      texto: 'Un corte paralelo a la base deja arriba una pirámide semejante a la entera, con razón k entre sus alturas desde la punta. Sus largos van con k, sus áreas con k² y sus volúmenes con k³. El tronco es la pirámide menos la punta, o directamente:',
      ecuacion: [junto([dO('k'), ' = ', frac({ sub: [dI('h'), '1'] }, dI('h')), ';  áreas · ', dO('k'), '²;  volúmenes · ', dO('k'), '³.']), '      Tronco:  ',
        junto([dF('V'), ' = ', frac('h', '3'), ' · (B₁ + B₂ + √(B₁ · B₂))'])],
      condicion: 'el corte es paralelo a la base. h₁ y h se miden desde la punta; en la fórmula del tronco, h es su altura y B₁ y B₂, sus bases.',
      voz: 'Largo, k; área, k²; volumen, k³.',
    },
    mundo: MUNDO5,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS5[s % 3](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'Primero k; después, cuántas veces se multiplica.',
      generar(s) { return ahora(conCuatro(TIPOS5[s % 3], azar(s + 7), firmasDe(EJ5, [PRED5]))); },
    },
  };

  // ======================= Idea 6: tronco de prisma, corte oblicuo =======================
  // Cambia: las tres aristas de una barra cortada en bisel · Permanece: la base (triángulo de catetos 5 y 4, B = 10) ·
  // Progresa: la altura del corte sobre el centro de la base · Se reserva: el volumen (la Predice) · Debe verse: el corte
  // pasa sobre el centro de la base a la altura promedio.
  // tpFig(hs, o): prisma triangular recto de base A(0, 0), B(5, 0), C(0, 4) (catetos 5 y 4, en el piso), con aristas
  // verticales hs = [h₁, h₂, h₃] en A, B y C. o.m: rótulo de la altura sobre el baricentro G; o.rot: rótulos de las
  // aristas; o.base: los catetos; o.recto: una tapa horizontal a la altura m (el prisma recto que lo iguala).
  const TB = [[0, 0], [5, 0], [0, 4]];
  const TD6 = { giro: 25, alza: 24 };
  function tpFig(hs, o = {}) {
    const s = o.esc || 0.38, gx = 5 / 3, gz = 4 / 3, P0 = TB.map(([x, z]) => [(x - gx) * s, -2.6, -(z - gz) * s]);
    const y = h => -2.6 + h * s, Pt = P0.map((p, i) => [p[0], y(hs[i]), p[2]]), m = (hs[0] + hs[1] + hs[2]) / 3;
    const S = cuerpo([...P0, ...Pt], 'S'), segs = [], regs = [{ puntos: Pt, opacidad: 0.18 }];
    if (o.base) segs.push({ de: 'S0', a: 'S1', grosor: 'fino', texto: tx(o.base[0]) }, { de: 'S0', a: 'S2', grosor: 'fino', texto: tx(o.base[1]) });
    (o.rot || []).forEach((t, i) => { if (t != null) segs.push({ de: 'S' + i, a: 'S' + (i + 3), color: 'i', grosor: 'variable', texto: tx(t), lado: 1 }); });
    if (o.m !== undefined) segs.push({ de: 'G', a: 'Gt', color: 'i', grosor: 'variable', discontinua: true, texto: tx(o.m) || undefined, lado: 1 });
    if (o.recto) regs.push({ puntos: P0.map(p => [p[0], y(m), p[2]]), color: 'i', opacidad: 0.14 });
    return {
      alt: o.alt, tresD: TD6, vista: o.vista || vistaDe([...P0, ...Pt], TD6, 0.9, 0.5), alto: o.alto,
      puntos: [...S.puntos, pt('G', [0, -2.6, 0], { sinPunto: true }), pt('Gt', [0, y(m), 0], { sinPunto: true })],
      solidos: [S.solido], regiones: regs, segmentos: segs,
    };
  }
  const VISTA6 = vistaDe([...TB.map(([x, z]) => [(x - 5 / 3) * 0.38, -2.6, -(z - 4 / 3) * 0.38]), ...TB.map(([x, z]) => [(x - 5 / 3) * 0.38, -2.6 + 7 * 0.38, -(z - 4 / 3) * 0.38])], TD6, 0.9, 0.5);
  const hs6 = v => [v.h1, v.h2, v.h3];
  const m6 = v => (v.h1 + v.h2 + v.h3) / 3;
  const fm = x => (Number.isInteger(x) ? `${x}` : `${f(x, 2)}`);
  const tp6 = v => tpFig(hs6(v), { vista: VISTA6, rot: [`${v.h1}`, `${v.h2}`, `${v.h3}`], m: null, base: ['5', '4'],
    alt: `Una barra de base triangular de catetos 5 y 4 cortada en bisel: aristas ${v.h1}, ${v.h2} y ${v.h3}. Sobre el centro de la base, el corte está a ${fm(m6(v))}.` });

  const EJ6 = [];
  EJ6.push({ nivel: 1, titulo: 'Base por el promedio',
    figura: fig(tpFig([3, 5, 7], { rot: ['3', '5', '7'], alt: 'Un tronco de prisma triangular recto con aristas laterales de 3, 5 y 7.' })),
    enunciado: 'Un tronco de prisma triangular recto tiene una base de 12 cm² y aristas laterales de 3 cm, 5 cm y 7 cm. ¿Cuál es su volumen?',
    datos: [D.vTP],
    solucion: [{ texto: 'El promedio de las aristas es (3 + 5 + 7) ÷ 3 = 5:', ecuacion: junto(['V = 12 · ', dI('5'), ' = ', dF('60 cm³')]) }],
    respuesta: [dF('60 cm³')] });
  EJ6.push({ nivel: 1, titulo: 'Dos aristas iguales',
    enunciado: 'Un tronco de prisma triangular recto tiene una base de 9 cm² y aristas laterales de 2 cm, 2 cm y 5 cm. ¿Cuál es su volumen?',
    datos: [D.vTP],
    solucion: [{ texto: 'El promedio es 9 ÷ 3 = 3:', ecuacion: junto(['V = 9 · ', dI('3'), ' = ', dF('27 cm³')]) }],
    respuesta: [dF('27 cm³')] });
  EJ6.push({ nivel: 1, titulo: 'Tres aristas iguales',
    enunciado: 'Un tronco de prisma triangular recto tiene aristas de 6 cm, 6 cm y 6 cm, y base de 5 cm². ¿Qué sólido es, y cuál es su volumen?',
    datos: [D.vTP, D.vPrisma],
    solucion: [{ texto: 'Con las tres aristas iguales, la tapa es paralela a la base: es un prisma recto. Las dos reglas dan lo mismo:', ecuacion: junto(['V = 5 · ', dI('6'), ' = ', dF('30 cm³')]) }],
    respuesta: 'Un prisma recto de 30 cm³.' });
  EJ6.push({ nivel: 1, titulo: 'Sobre el centro',
    enunciado: 'Las aristas laterales de un tronco de prisma triangular recto miden 4 cm, 7 cm y 10 cm. ¿A qué altura pasa el corte sobre el centro de la base?',
    datos: ['El corte pasa sobre el baricentro de la base a la altura promedio de las tres aristas.'],
    solucion: [{ texto: 'El promedio de las tres:', ecuacion: junto(['(4 + 7 + 10) ÷ 3 = ', dF('7 cm')]) }],
    respuesta: [dF('7 cm')] });
  EJ6.push({ nivel: 1, titulo: 'Una cara lateral',
    enunciado: 'En un tronco de prisma recto, una cara lateral tiene aristas de 4 cm y 6 cm, y el lado de la base mide 5 cm. ¿Cuánto mide esa cara?',
    datos: [D.alTP, D.trapecio],
    solucion: [{ texto: 'Es un trapecio de bases 4 y 6 y altura 5:', ecuacion: junto(['(4 + 6) ÷ 2 · 5 = ', dF('25 cm²')]) }],
    respuesta: [dF('25 cm²')] });
  EJ6.push({ nivel: 2, titulo: 'El forro entero',
    enunciado: 'Un tronco de prisma recto tiene base triangular de lados 3, 4 y 5 cm. Las caras de esos lados tienen aristas de 2 y 4, 4 y 6, y 6 y 2 cm. ¿Cuál es su área lateral?',
    datos: [D.alTP, D.trapecio],
    solucion: [{ texto: 'Tres trapecios: el lado de 3 entre las aristas 2 y 4; el de 4 entre 4 y 6; el de 5 entre 6 y 2.', ecuacion: junto(['9 + 20 + 20 = ', dF('49 cm²')]) }],
    respuesta: [dF('49 cm²')] });
  EJ6.push({ nivel: 2, titulo: 'Base de catetos',
    enunciado: 'Un tronco de prisma recto tiene por base un triángulo rectángulo de catetos 6 cm y 8 cm, y aristas laterales de 5 cm, 7 cm y 9 cm. ¿Cuál es su volumen?',
    datos: [D.triangulo, D.vTP],
    solucion: [{ texto: 'La base mide 24 y el promedio de las aristas es 21 ÷ 3 = 7:', ecuacion: junto(['V = 24 · ', dI('7'), ' = ', dF('168 cm³')]) }],
    respuesta: [dF('168 cm³')] });
  EJ6.push({ nivel: 2, titulo: 'La arista que falta',
    enunciado: 'Un tronco de prisma triangular recto de base 15 cm² tiene 90 cm³ de volumen. Dos de sus aristas miden 4 cm y 5 cm. ¿Cuánto mide la tercera?',
    datos: [D.vTP],
    solucion: [{ texto: 'El promedio de las aristas es 90 ÷ 15 = 6, así que suman 18:', ecuacion: junto(['18 − 4 − 5 = ', dF('9 cm')]) }],
    respuesta: [dF('9 cm')] });
  EJ6.push({ nivel: 2, titulo: 'Lo que se corta',
    enunciado: 'Un prisma triangular recto de base 10 cm² y 9 cm de alto se corta con un plano que deja aristas de 9 cm, 9 cm y 3 cm. ¿Cuánto volumen se quitó?',
    datos: [D.vPrisma, D.vTP],
    solucion: [{ texto: 'Queda un tronco con promedio 21 ÷ 3 = 7:', ecuacion: junto(['10 · 7 = 70']) }, { texto: 'El prisma tenía 90:', ecuacion: junto(['90 − 70 = ', dF('20 cm³')]) }],
    respuesta: [dF('20 cm³')] });
  EJ6.push({ nivel: 2, titulo: 'Si dos aristas son cero',
    enunciado: 'Un tronco de prisma triangular recto de base 10 cm² tiene aristas de 0, 0 y 6 cm: el corte pasa por dos vértices de la base. ¿Cuál es su volumen?',
    datos: [D.vTP],
    solucion: [{ texto: 'El promedio es 6 ÷ 3 = 2:', ecuacion: junto(['V = 10 · ', dI('2'), ' = ', dF('20 cm³')]) },
      { texto: 'El sólido es una pirámide de base 10 y altura 6, y su regla da lo mismo: 10 · 6 ÷ 3 = 20.' }],
    respuesta: [dF('20 cm³')] });
  EJ6.push({ nivel: 3, titulo: 'Base equilátera',
    enunciado: 'La base de un tronco de prisma recto es un triángulo equilátero de 2√3 cm de lado, y sus aristas laterales miden 2 cm, 4 cm y 6 cm. ¿Cuál es su volumen?',
    datos: [D.equilatero, D.vTP],
    alternativas: ['36√3 cm³', '18√3 cm³', '24√3 cm³', '12√3 cm³', '6√3 cm³'],
    solucion: [{ texto: 'La base mide (2√3)² · √3 ÷ 4 = 3√3, y el promedio de las aristas es 12 ÷ 3 = 4:', ecuacion: junto(['V = 3√3 · ', dI('4'), ' = ', dF('12√3 cm³')]) },
      { texto: '36√3 cm³ suma las aristas sin dividir; 18√3 cm³ usa la arista mayor; 24√3 cm³ toma la base como lado por altura, 2√3 · 3, sin dividir entre 2; 6√3 cm³ usa la arista menor.' }],
    respuesta: [dF('12√3 cm³')] });
  EJ6.push({ nivel: 3, titulo: 'Un montículo de tierra',
    enunciado: 'Sobre un terreno triangular de 50 m² hay un relleno de tierra con la cara de arriba plana. En las tres esquinas el relleno mide 1 m, 2 m y 3 m de alto. ¿Cuánta tierra hay?',
    datos: [D.vTP],
    alternativas: ['150 m³', '100 m³', '300 m³', '50 m³', '125 m³'],
    solucion: [{ texto: 'Es un tronco de prisma recto; el promedio de las alturas es 2:', ecuacion: junto(['V = 50 · ', dI('2'), ' = ', dF('100 m³')]) },
      { texto: '150 m³ usa la mayor; 300 m³ suma sin dividir; 50 m³ usa la menor; 125 m³ promedia solo dos esquinas, 2 y 3.' }],
    respuesta: [dF('100 m³')] });
  EJ6.push({ nivel: 3, titulo: 'Tres trapecios',
    enunciado: 'La base de un tronco de prisma recto es un triángulo equilátero de 4 cm de lado, y sus aristas laterales miden 2 cm, 4 cm y 6 cm. ¿Cuánto mide su área lateral?',
    datos: [D.alTP, D.trapecio],
    alternativas: ['96 cm²', '48 cm²', '24 cm²', '72 cm²', '16 cm²'],
    solucion: [{ texto: 'Cada arista está en dos caras, así que las tres caras suman (2 + 4) ÷ 2 · 4 + (4 + 6) ÷ 2 · 4 + (6 + 2) ÷ 2 · 4:', ecuacion: junto(['12 + 20 + 16 = ', dF('48 cm²')]) },
      { texto: '96 cm² no divide entre 2; 24 cm² es el perímetro por 2, la arista menor; 72 cm² usa la arista mayor en todas; 16 cm² toma una sola cara.' }],
    respuesta: [dF('48 cm²')] });
  EJ6.push({ nivel: 3, titulo: 'Un corte paralelo encima',
    enunciado: 'Un tronco de prisma triangular recto de base 12 cm² tiene aristas de 2 cm, 5 cm y 8 cm. Un corte paralelo a la base, a 2 cm de altura, lo parte. ¿Qué volumen queda arriba?',
    datos: [D.vTP, D.vPrisma],
    alternativas: ['60 cm³', '24 cm³', '54 cm³', '108 cm³', '36 cm³'],
    solucion: [{ texto: 'Abajo queda un prisma recto de 2 cm de alto; arriba, otro tronco con aristas de 0, 3 y 6 cm:', ecuacion: junto(['V = 12 · (0 + 3 + 6) ÷ 3 = ', dF('36 cm³')]) },
      { texto: 'Por resta da lo mismo: el tronco entero, 12 · 15 ÷ 3 = 60, menos el prisma de abajo, 12 · 2 = 24.' },
      { texto: '60 cm³ es el tronco entero; 24 cm³ es el prisma de abajo; 54 cm³ promedia solo las aristas 3 y 6, sin la de 0; 108 cm³ suma 0 + 3 + 6 sin dividir entre 3.' }],
    respuesta: [dF('36 cm³')] });
  EJ6.push({ nivel: 3, titulo: 'La cuña que sale',
    enunciado: 'Un prisma triangular recto de base 18 cm² y 10 cm de alto se corta en bisel: las aristas quedan de 10 cm, 10 cm y 4 cm. ¿Cuánto volumen sale con la cuña?',
    datos: [D.vPrisma, D.vTP],
    alternativas: ['144 cm³', '36 cm³', '108 cm³', '54 cm³', '180 cm³'],
    solucion: [{ texto: 'Queda un tronco de promedio 24 ÷ 3 = 8:', ecuacion: junto(['18 · 8 = 144', FL, '180 − 144 = ', dF('36 cm³')]) },
      { texto: '144 cm³ es lo que queda; 108 cm³ es 18 por la diferencia de 6; 54 cm³ es la mitad de 108; 180 cm³ es el prisma entero.' }],
    respuesta: [dF('36 cm³')] });

  // «Ahora tú» de la idea 6. Tres tipos: volumen; arista que falta; área lateral.
  function vol6(r) {
    const hs = [r.ent(2, 12), r.ent(2, 12), r.ent(2, 12)].sort((a, b) => a - b);
    if (hs[0] === hs[2]) return vol6(r);
    const B = r.de([6, 9, 10, 12, 15, 18, 20, 24]), S = hs[0] + hs[1] + hs[2], V = B * S / 3;
    return { pregunta: `Un tronco de prisma triangular recto tiene una base de ${B} cm² y aristas laterales de ${hs[0]} cm, ${hs[1]} cm y ${hs[2]} cm. ¿Cuál es su volumen?`, datos: [D.vTP],
      opciones: ops(V, [
        { id: 'max', valor: B * hs[2], error: 'GE-PP4', siFuera: `Usaste la arista mayor, ${hs[2]}. Las otras dos son más cortas: el corte baja.` },
        { id: 'min', valor: B * hs[0], error: 'GE-PP4', siFuera: `Usaste la arista menor, ${hs[0]}. Las otras dos son más largas.` },
        { id: 'suma', valor: B * S, error: 'GE-PP4', siFuera: 'Sumaste las tres aristas sin dividir entre 3.' },
        { id: 'dos', valor: B * (hs[0] + hs[2]) / 2, error: 'GE-PP4', siFuera: 'Promediaste solo la menor y la mayor. Se promedian las tres.' },
      ], cm3),
      solucion: { texto: `Las aristas suman ${S}; su promedio es ${S} ÷ 3.`, ecuacion: junto(['V = ', `${B} · ${S} ÷ 3 = `, dF(cm3(V))]) },
      pasos: { pide: 'Piden el volumen del tronco.', tengo: `B = ${B} cm²; aristas ${hs.join(', ')}.`, regla: 'V = B · (h₁ + h₂ + h₃) ÷ 3.',
        cuentas: [{ texto: 'La suma de las aristas:', ecuacion: junto([`${hs.join(' + ')} = ${S}`]) }, { texto: 'Base por promedio:', ecuacion: junto(['V = ', `${B} · ${S} ÷ 3 = `, dF(cm3(V))]) }],
        sentido: `Queda entre ${B * hs[0]} y ${B * hs[2]}, los prismas de la arista menor y de la mayor.` }, respuesta: [dF(cm3(V))] };
  }
  function falta6(r) {
    const a = r.ent(2, 10), b = r.ent(2, 10), c = r.ent(2, 12), B = r.de([6, 8, 10, 12, 15]), V = B * (a + b + c) / 3;
    if (!Number.isInteger(V)) return falta6(r);
    return { pregunta: `Un tronco de prisma triangular recto de base ${B} cm² mide ${V} cm³. Dos de sus aristas miden ${a} cm y ${b} cm. ¿Cuánto mide la tercera?`, datos: [D.vTP],
      opciones: ops(c, [
        { id: 'prom', valor: V / B - a - b, error: 'GE-PP4', siFuera: `${V} ÷ ${B} es el promedio de las tres, no su suma: falta multiplicar por 3.` },
        { id: 'suma', valor: 3 * V / B, error: 'GE-PP4', siFuera: 'Esa es la suma de las tres aristas. Falta restar las dos conocidas.' },
        { id: 'prom2', valor: V / B, error: 'GE-PP4', siFuera: 'Ese es el promedio de las tres aristas, no la que falta.' },
        { id: 'una', valor: 3 * V / B - a, error: 'GE-PP4', siFuera: `Restaste solo una de las aristas conocidas. Falta restar también ${b}.` },
      ], cm),
      solucion: { texto: `El promedio es ${V} ÷ ${B} = ${fm(V / B)}, así que las tres suman ${3 * V / B}.`, ecuacion: junto([`${3 * V / B} − ${a} − ${b} = `, dF(cm(c))]) },
      pasos: { pide: 'Piden la tercera arista.', tengo: `B = ${B}; V = ${V}; aristas ${a} y ${b}.`, regla: 'V = B · (h₁ + h₂ + h₃) ÷ 3.',
        cuentas: [{ texto: 'La suma de las aristas:', ecuacion: junto([`${V} · 3 ÷ ${B} = ${3 * V / B}`]) }, { texto: 'La que falta:', ecuacion: junto([`${3 * V / B} − ${a} − ${b} = `, dF(cm(c))]) }],
        sentido: 'Con las tres aristas, la regla devuelve el volumen dado.' }, respuesta: [dF(cm(c))] };
  }
  function lateral6(r) {
    const l = r.ent(2, 8), hs = [r.ent(1, 9), r.ent(1, 9), r.ent(1, 9)], S = hs[0] + hs[1] + hs[2], A = l * S;
    return { pregunta: `La base de un tronco de prisma recto es un triángulo equilátero de ${l} cm de lado, y sus aristas laterales miden ${hs[0]} cm, ${hs[1]} cm y ${hs[2]} cm. ¿Cuánto mide su área lateral?`, datos: [D.alTP, D.trapecio],
      opciones: ops(A, [
        { id: 'sin2', valor: 2 * A, error: 'GE-PP2', siFuera: 'No dividiste entre 2: cada cara es un trapecio.' },
        { id: 'mitad', valor: A / 2, error: 'GE-PP2', siFuera: 'Contaste cada arista una sola vez. Cada arista es lado de dos caras.' },
        { id: 'max', valor: 3 * l * Math.max(...hs), error: 'GE-PP4', siFuera: 'Usaste la arista mayor en las tres caras, como si fuera un prisma recto.' },
      ], cm2),
      solucion: { texto: `Cada arista está en dos trapecios; todos tienen altura ${l}.`, ecuacion: junto([`${l} · (${hs.join(' + ')}) = `, dF(cm2(A))]) },
      pasos: { pide: 'Piden el área lateral.', tengo: `Lado ${l}; aristas ${hs.join(', ')}.`, regla: 'Cada cara es un trapecio: semisuma de sus dos aristas por el lado.',
        cuentas: [{ texto: 'Las tres caras juntas: cada arista aparece dos veces y se divide entre 2:', ecuacion: junto([`${l} · (${hs.join(' + ')}) = `, dF(cm2(A))]) }],
        sentido: 'Es el perímetro por el promedio de las aristas.' }, respuesta: [dF(cm2(A))] };
  }
  const TIPOS6 = [vol6, falta6, lateral6];
  const PRED6 = 'Un tronco de prisma triangular recto tiene una base de 10 cm² y aristas laterales de 4 cm, 6 cm y 8 cm. ¿Cuál es su volumen?';

  // En el mundo (idea 6). Método de la cuadrícula («borrow-pit method») para mover tierra: cada celda se calcula como su
  // área por el promedio de los cortes de sus esquinas (Universidad de Washington, CIVE 316; comprobado con el buscador,
  // 23 dic 2026). Cuenta: (1,2 + 1,5 + 2,1 + 1,8) ÷ 4 = 1,65; 100 · 1,65 = 165. Con la cara plana (1,2 + 2,1 = 1,5 + 1,8), las
  // dos mitades triangulares dan 50 · (1,2 + 1,5 + 2,1) ÷ 3 + 50 · (1,2 + 2,1 + 1,8) ÷ 3 = 80 + 85 = 165: la regla de la idea.
  const MUNDO6 = {
    hecho: 'Cuánta tierra sacar de un terreno',
    parrafos: [
      'Antes de construir, los ingenieros calculan cuánta tierra hay que excavar. Un método clásico es el de la cuadrícula: se marca el terreno en celdas iguales y se mide el corte en cada esquina.',
      'Si la cara de arriba de una celda es plana, su diagonal la parte en dos troncos de prisma triangulares. Al sumarlos, el volumen de la celda resulta ser su área por el promedio de los cortes de sus cuatro esquinas, y el total es la suma de todas las celdas.',
    ],
    // La celda cuadrada de la pregunta, a escala (10 m de lado; cortes 1,2, 1,5, 2,1 y 1,8 en orden), con la cara de arriba
    // plana (1,2 + 2,1 = 1,5 + 1,8) y la diagonal que la parte en dos troncos de prisma triangulares.
    figura: fig((() => { const s = 0.24, c = 5 * s, hs = [1.2, 1.5, 2.1, 1.8], e = 1.4, y0 = -1.2, B = [[-c, y0, c], [c, y0, c], [c, y0, -c], [-c, y0, -c]];
      const T = B.map((p, i) => [p[0], y0 + hs[i] * e, p[2]]), A = cuerpo([...B, ...T], 'S'), td = { giro: -30, alza: 22 };
      return { alt: 'Una celda cuadrada de terreno de 10 m de lado: sus cuatro esquinas tienen cortes de 1,2 m, 1,5 m, 2,1 m y 1,8 m, en orden. Su cara de arriba es plana, y una diagonal la parte en dos troncos de prisma triangulares.',
        tresD: td, vista: vistaDe([...B, ...T], td, 0.8, 0.5), puntos: A.puntos, solidos: [A.solido], regiones: [{ puntos: T, opacidad: 0.18 }],
        segmentos: [{ de: 'S0', a: 'S4', color: 'i', grosor: 'variable', texto: '1,2', lado: 1 }, { de: 'S1', a: 'S5', color: 'i', grosor: 'variable', texto: '1,5', lado: -1 },
          { de: 'S2', a: 'S6', color: 'i', grosor: 'variable', texto: '2,1', lado: -1 }, { de: 'S3', a: 'S7', color: 'i', grosor: 'variable', texto: '1,8', lado: 1 },
          { de: 'S4', a: 'S6', grosor: 'fino', discontinua: true }] }; })()),
    pregunta: {
      texto: 'Una celda cuadrada de 100 m², con la cara de arriba plana, tiene cortes de 1,2 m; 1,5 m; 2,1 m y 1,8 m en sus esquinas, en orden. ¿Cuánta tierra sale de ella?',
      opciones: [
        { id: 'c', texto: '165 m³', correcta: true },
        { id: 'max', texto: '210 m³', error: 'GE-PP4', siFuera: 'Usaste el corte mayor. Las otras esquinas son menos hondas.' },
        { id: 'suma', texto: '660 m³', error: 'GE-PP4', siFuera: 'Sumaste los cuatro cortes sin dividir entre 4.' },
        { id: 'min', texto: '120 m³', error: 'GE-PP4', siFuera: 'Usaste el corte menor. Las otras esquinas son más hondas.' },
      ],
      porque: 'El promedio de los cuatro cortes es 6,6 ÷ 4 = 1,65 m, y 100 · 1,65 = 165 m³.',
    },
    fuente: 'T. U. Taylor, «Prismoidal Formulae and Earthwork» (1898), en archive.org: el método de la cuadrícula.',
  };

  const tpIdea = {
    id: 'tronco-de-prisma',
    titulo: 'Corte oblicuo: el promedio',
    pregunta: '¿Cuánto cabe en un prisma cortado en bisel?',
    temas: ['Tronco de prisma'],
    pieza: GF,
    aprendizaje: 'Un prisma triangular recto cortado en bisel tiene volumen B por el promedio de sus tres aristas laterales.',
    actividad: 'Cambiar las tres aristas de una barra cortada en bisel.',
    lee: {
      tarjetas: [
        { titulo: 'Un corte en bisel', texto: 'Si un prisma recto se corta con un plano que no es paralelo a la base, queda un tronco de prisma: la base sigue abajo y la tapa queda inclinada. Sus aristas laterales miden distinto.',
          pieza: GF, dibujo: fig(tpFig([3, 5, 6], { vista: VISTA6, rot: ['3', '5', '6'], alt: 'Una barra de tecnopor de base triangular cortada en bisel.' })) },
        { titulo: 'El centro de la base', texto: 'El centro de un triángulo, su baricentro, es donde se cruzan sus medianas. En la figura, una línea sube desde ese centro hasta la tapa inclinada.' },
        { titulo: 'Qué mirar al jugar', texto: 'Vas a cambiar las tres aristas de una barra de base triangular. Mira a qué altura pasa la tapa justo encima del centro de la base.' },
      ],
    },
    ejemplos: EJ6,
    juega: {
      pieza: GF,
      consigna: 'Una barra de tecnopor de base triangular, de catetos 5 y 4, cortada en bisel. Cambia sus tres aristas.',
      mision: { texto: 'Haz que la tapa pase a altura 5 sobre el centro, con aristas distintas.', logrado: v => v.h1 + v.h2 + v.h3 === 15 && !(v.h1 === v.h2 && v.h2 === v.h3),
        bien: 'Las tres aristas suman 15: sobre el centro, la tapa está a 5.' },
      voz: 'Mira la altura sobre el centro cuando cambias una arista.',
      leyenda: [
        { s: { sub: [dI('h'), '1'] }, t: 'la primera arista; h₂ y h₃, las otras' },
        { s: 'B', t: 'el área de la base, 10' },
      ],
      controles: [
        { id: 'h1', etiqueta: 'arista h₁', min: 1, max: 7, paso: 1, inicio: 2, unidad: '', decimales: 0, color: 'c-i' },
        { id: 'h2', etiqueta: 'arista h₂', min: 1, max: 7, paso: 1, inicio: 3, unidad: '', decimales: 0, color: 'c-i' },
        { id: 'h3', etiqueta: 'arista h₃', min: 1, max: 7, paso: 1, inicio: 7, unidad: '', decimales: 0, color: 'c-i' },
      ],
      dibujo: v => ({ datos: tp6(v), estado: {} }),
      lectura: v => [junto(['B = 10', SEP, `aristas ${v.h1}, ${v.h2} y ${v.h3}`]), SEP, junto(['sobre el centro: ', dI(`${fm(m6(v))}`)])],
      minimo: 3,
    },
    predice: {
      pregunta: PRED6,
      datos: ['Un prisma recto de base B y altura h tiene volumen B · h.'],
      voz: 'Viste la altura sobre el centro. ¿Y el volumen?',
      opciones: [
        { id: 'c', texto: '60 cm³', correcta: true },
        { id: 'max', texto: '80 cm³', error: 'GE-PP4', siFuera: 'Usaste la arista mayor, 8 cm: así sería un prisma que llena hasta arriba. Pero la tapa baja hacia las otras aristas.' },
        { id: 'min', texto: '40 cm³', error: 'GE-PP4', siFuera: 'Usaste la arista menor, 4 cm: eso deja fuera lo que sobresale hacia las aristas de 6 y 8.' },
        { id: 'suma', texto: '180 cm³', error: 'GE-PP4', siFuera: 'Sumaste las tres aristas, 18 cm, como si fueran una sola altura. Falta dividir entre 3.' },
      ],
      dibujo: fig(tpFig([4, 6, 8], { rot: ['4', '6', '8'], alt: 'Un tronco de prisma triangular recto con aristas de 4, 6 y 8 cm.' })),
      revelar: fig(tpFig([4, 6, 8], { rot: ['4', '6', '8'], m: dI('6'), recto: true, alt: 'El mismo tronco con la altura sobre el centro, 6 cm, y la tapa del prisma recto que tiene su mismo volumen.' })),
      coincide: 'Coincide: sobre el centro la tapa está a (4 + 6 + 8) ÷ 3 = 6, y 10 · 6 = 60.',
      noCoincide: 'Revisemos: el tronco vale lo mismo que un prisma recto de altura (4 + 6 + 8) ÷ 3 = 6. Son 60 cm³.',
    },
    mira: {
      haz: ['Pon una tapa plana ahí', 'Mide el prisma recto'],
      pieza: GF,
      datos: tpFig([4, 6, 8], { rot: ['4', '6', '8'], m: dI('6'), recto: true, alt: 'El tronco con la altura sobre el centro de la base y la tapa del prisma recto de su mismo volumen.' }),
      voz: 'Mira la tapa inclinada y la tapa plana.',
      pasos: [
        { estado: {}, texto: 'Sobre el centro de la base, la tapa inclinada pasa a la altura promedio de las aristas, como en el juego:', ecuacion: junto(['(4 + 6 + 8) ÷ 3 = ', dI('6')]) },
        { estado: {}, texto: 'Una tapa plana a esa altura deja un prisma recto. Lo que la tapa inclinada sobresale de un lado le falta del otro, y se compensa.' },
        { estado: {}, texto: 'Así, el tronco tiene el volumen del prisma recto de altura 6:', ecuacion: junto(['V = 10 · ', dI('6'), ' = ', dF('60 cm³')]) },
      ],
    },
    regla: {
      texto: 'Un tronco de prisma triangular recto tiene el volumen de un prisma recto de su misma base y de altura igual al promedio de sus tres aristas laterales. Cada cara lateral es un trapecio:',
      ecuacion: junto([dF('V'), ' = B · ', frac([{ sub: [dI('h'), '1'] }, ' + ', { sub: [dI('h'), '2'] }, ' + ', { sub: [dI('h'), '3'] }], '3')]),
      condicion: 'el prisma es triangular y recto: sus aristas laterales son perpendiculares a la base.',
      voz: 'Base por el promedio de las tres aristas.',
    },
    mundo: MUNDO6,
    resuelve: { pieza: GF, generar: s => resolver(TIPOS6[s % 3](azar(s + 900))) },
    ahoraTu: {
      pieza: GF,
      voz: 'Promedia las tres aristas antes de multiplicar.',
      generar(s) { return ahora(conCuatro(TIPOS6[s % 3], azar(s + 7), firmasDe(EJ6, [PRED6]))); },
    },
  };

  // ======================= Laboratorio: juego libre, sin preguntas (mesas de las rondas anteriores, con sus ids) =======================
  // Sólido en verde de las mesas viejas (sus figuras siguen como estaban; los colores de las variables, los de la teoría).
  const solido = (P, pre, o = {}) => ({
    puntos: P.map((p, i) => pt(pre + i, p, { sinPunto: true, desde: o.desde, hasta: o.hasta })),
    solido: Object.assign({ caras: casco(P).map(c => c.map(i => pre + i)), color: o.color || 'd' }, o.desde !== undefined ? { desde: o.desde } : {}, o.hasta !== undefined ? { hasta: o.hasta } : {}),
  });
  const vt = (a, b, h) => h / 3 * (a * a + a * b + b * b);
  // La mesa «escala» era el juego de la idea vieja «semejanza-de-solidos»: queda aquí congelada, tal como estaba.
  const corteFig = t => {
    const L = 1.6, y0 = -1.5, H = 3.4, yc = y0 + H * (1 - t), l = L * t, V = [0, y0 + H, 0];
    const Pg = [[-L, y0, L], [L, y0, L], [L, y0, -L], [-L, y0, -L], V], Sg = solido(Pg, 'G'), Pc = [[-l, yc, l], [l, yc, l], [l, yc, -l], [-l, yc, -l], V], Sc = solido(Pc, 'Q', { color: 'h' });
    return {
      alt: `Pirámide cortada por un plano paralelo a la base a ${f(t, 2)} de su altura desde la punta: la pirámide de arriba tiene ${f(t ** 3, 3)} del volumen`,
      tresD: TD, vista: { x: [-2.4, 2.4], y: [-2.2, 2.4] },
      puntos: [...Sg.puntos, ...Sc.puntos],
      solidos: [Sg.solido, Sc.solido],
      regiones: [{ puntos: Pc.slice(0, 4), color: 'h', opacidad: 0.25, sinBorde: false }],
    };
  };
  const escalaJuega = {
      consigna: 'Corta la pirámide con un plano paralelo a la base. La punta es semejante a la pirámide entera. Cambia la razón k de alturas.',
      voz: 'Mueve el corte. Compara alturas, áreas y volúmenes.',
      controles: [{ id: 't', etiqueta: 'k', min: 0.25, max: 1, paso: 0.25, inicio: 0.75, unidad: '', decimales: 2, color: 'c-o' }],
      dibujo: v => ({ datos: corteFig(v.t), estado: {} }),
      // Se agarra la esquina del corte y se desliza por la arista lateral, desde la punta V hasta la base.
      // k va en naranja, como en la regla (regla 4).
      arrastres: [{ id: 'corte', etiqueta: 'esquina del plano de corte', color: 'c-o',
        donde: v => enPantalla(corteFig(v.t), [1.6 * v.t, 1.9 - 3.4 * v.t, 1.6 * v.t]),
        mover: (p, v) => ({ t: sobre(corteFig(v.t), [0, 1.9, 0], [1.6, -1.5, 1.6], p) }) }],
      lectura: v => [nb(`alturas ×${f(v.t)}`), SEP, nb(`áreas ×${f(v.t ** 2, 4)}`), SEP, nb(`volúmenes ×${f(v.t ** 3, 4)}`)],
      minimo: 3,
  };
  const EP = 0.5, Y0 = -1.25;
  // Motor de la mesa: el prisma es base por altura y la pirámide, un tercio. Lectura, texto alternativo y retos
  // usan estas dos; la cúspide (cx, cz) no entra: misma base y misma altura.
  const volPrisma = v => v.a * v.a * v.h, volPir = v => volPrisma(v) / 3;
  const casi = (x, y) => Math.abs(x - y) < 1e-9;
  const enPrisma = v => {
    const L = v.a * EP / 2, yT = Y0 + v.h * EP, Vx = v.cx * L, Vz = v.cz * L;
    const base = [[-L, Y0, L], [L, Y0, L], [L, Y0, -L], [-L, Y0, -L]], tapa = base.map(q => [q[0], yT, q[2]]);
    const Pr = solido([...base, ...tapa], 'R'), Pi = solido([...base, [Vx, yT, Vz]], 'Q', { color: 'h' });
    return {
      alt: `Prisma de base cuadrada de lado ${f(v.a)} y altura ${f(v.h)} con una pirámide de la misma base y altura dentro: volúmenes ${f(volPrisma(v))} y ${f(volPir(v))}`,
      tresD: TD, vista: { x: [-2.6, 2.6], y: [-2.1, 2.3] },
      puntos: [...Pr.puntos, ...Pi.puntos, pt('Vc', [Vx, yT, Vz], { color: 'h' }), pt('Hc', [Vx, Y0, Vz], { sinPunto: true })],
      solidos: [Pr.solido, Pi.solido],
      regiones: [{ puntos: base, color: 'd', opacidad: 0.2 }],
      segmentos: [{ de: 'Vc', a: 'Hc', color: 'i', discontinua: true, texto: f(v.h), lado: 1 }, { de: 'R0', a: 'R1', color: 'd', grosor: 'variable', texto: f(v.a), lado: -1 }],
    };
  };
  const mesaEnPrisma = {
    id: 'piramide-en-prisma', titulo: 'Pirámide dentro del prisma', pieza: 'geo-figura',
    consigna: 'Arrastra la cúspide por la tapa, la esquina de la base y la altura. Compara los dos volúmenes.',
    controles: [
      { id: 'a', etiqueta: 'lado de la base', min: 2, max: 5, paso: 0.5, inicio: 4, unidad: '', decimales: 1, color: 'c-d' },
      { id: 'h', etiqueta: 'altura', min: 1, max: 5, paso: 0.5, inicio: 4, unidad: '', decimales: 1, color: 'c-i' },
      { id: 'cx', etiqueta: 'cúspide a lo ancho', min: -1, max: 1, paso: 0.25, inicio: 0, unidad: '', decimales: 2, color: 'c-h' },
      { id: 'cz', etiqueta: 'cúspide a lo hondo', min: -1, max: 1, paso: 0.25, inicio: 0, unidad: '', decimales: 2, color: 'c-h' },
    ],
    dibujo: v => ({ datos: enPrisma(v), estado: {} }),
    arrastres: [
      { id: 'cuspide', etiqueta: 'cúspide de la pirámide', color: 'c-h',
        donde: v => enPantalla(enPrisma(v), [v.cx * v.a * EP / 2, Y0 + v.h * EP, v.cz * v.a * EP / 2]),
        mover: (p, v) => { const L = v.a * EP / 2, [u, w] = enPlano(enPrisma(v), [0, Y0 + v.h * EP, 0], [L, 0, 0], [0, 0, L], p); return { cx: u, cz: w }; } },
      { id: 'esquina', etiqueta: 'esquina de la base', color: 'c-d',
        donde: v => enPantalla(enPrisma(v), [v.a * EP / 2, Y0, v.a * EP / 2]),
        mover: (p, v) => ({ a: sobre(enPrisma(v), [0, Y0, 0], [EP / 2, Y0, EP / 2], p) }) },
      { id: 'tapa', etiqueta: 'esquina de la tapa (altura)', color: 'c-i',
        donde: v => enPantalla(enPrisma(v), [v.a * EP / 2, Y0 + v.h * EP, v.a * EP / 2]),
        mover: (p, v) => ({ h: sobre(enPrisma(v), [v.a * EP / 2, Y0, v.a * EP / 2], [v.a * EP / 2, Y0 + EP, v.a * EP / 2], p) }) },
    ],
    lectura: v => [nb(`prisma ${f(volPrisma(v))}`), SEP, nb(`pirámide ${f(volPir(v))}`), SEP, nb('razón 3')],
    // Retos (docs/teoria.md §4d): cada logrado usa volPrisma y volPir, las mismas de la lectura.
    invitaciones: [
      { texto: 'Haz que la pirámide tenga volumen 12.',
        logrado: v => casi(volPir(v), 12),
        bien: 'Base 9 y altura 4: 9 · 4 / 3 = 12. El prisma mide 36.' },
      { texto: 'Lleva la cúspide a una esquina de la tapa. ¿Cambió el volumen?',
        logrado: v => Math.abs(v.cx) === 1 && Math.abs(v.cz) === 1,
        bien: 'Pirámide oblicua, misma base y altura: sigue siendo un tercio del prisma.' },
      { texto: 'Arma la pirámide más grande que permite esta mesa.',
        logrado: v => casi(volPir(v), VOL_MAX),
        bien: 'Lado 5 y altura 5: 125/3. El prisma sigue siendo el triple.' },
      { texto: 'Guarda dos pirámides de igual volumen y bases distintas.',
        logrado: (v, guardados) => guardados.some(g => g.a !== v.a && casi(volPir(g), volPir(v)))
          && guardados.some(g => g.a === v.a && g.h === v.h && g.cx === v.cx && g.cz === v.cz),
        bien: 'Base más chica y más altura: el volumen se compensa.' },
    ],
  };
  // La pirámide más grande de la mesa: la misma cuenta con los máximos de lado y de altura.
  const VOL_MAX = volPir({ a: mesaEnPrisma.controles[0].max, h: mesaEnPrisma.controles[1].max });
  // Colores (segunda auditoría, 23 dic): la altura va en turquesa (c-i), como h en toda la teoría; el lado de la base, en verde
  // (como en «Pirámide dentro del prisma») y el del corte de arriba, en naranja (como la sección de «El prisma que se corta»).
  // Mesa 2, más rica que la idea 4: las dos bases y la altura libres. La base menor llega a 0 (pirámide) y a 3 con la
  // mayor en 3 (prisma): los dos casos límite. La lectura pone al lado el «promedio de bases por altura», que falla.
  const ET = 0.3, YT = -1.4, XA = 1.25;
  // Motor de la mesa: vt es el volumen exacto; promedio, el «promedio de bases por la altura» que falla.
  const volTronco = v => vt(v.a, v.b, v.h), promedio = v => (v.a * v.a + v.b * v.b) / 2 * v.h;
  const fallo = v => promedio(v) - volTronco(v);
  const troncoLibre = v => {
    const A = v.a * ET / 2, Bm = v.b * ET / 2, y1 = YT + v.h * ET;
    const base = [[-A, YT, A], [A, YT, A], [A, YT, -A], [-A, YT, -A]];
    const P = v.b > 0 ? [...base, [-Bm, y1, Bm], [Bm, y1, Bm], [Bm, y1, -Bm], [-Bm, y1, -Bm]] : [...base, [0, y1, 0]], S = solido(P, 'S');
    return {
      alt: `Tronco de bases cuadradas de lados ${f(v.a)} y ${f(v.b)} y altura ${f(v.h)}: volumen ${f(volTronco(v))}; el promedio de bases por la altura daría ${f(promedio(v))}`,
      tresD: TD, vista: { x: [-1.8, 1.8], y: [-1.95, 1.6] },
      puntos: [...S.puntos, pt('h0', [XA, YT, 0], { sinPunto: true }), pt('h1', [XA, y1, 0], { sinPunto: true }), pt('c1', [Bm, y1, Bm], { sinPunto: true })],
      solidos: [S.solido],
      segmentos: [{ de: 'S0', a: 'S1', color: 'd', grosor: 'variable', texto: f(v.a), lado: -1 }, { de: 'h0', a: 'h1', color: 'i', grosor: 'variable', texto: f(v.h), lado: -1 }],
      rotulos: v.b > 0 ? [rot([0, y1 + 0.25, 0], f(v.b), 'o')] : [],
    };
  };
  const mesaTronco = {
    id: 'tronco-libre', titulo: 'Tronco entre pirámide y prisma', pieza: 'geo-figura',
    consigna: 'Arrastra las dos esquinas y la altura. Lleva la base menor a 0 y a la mayor. ¿Cuándo acierta el promedio?',
    controles: [
      { id: 'a', etiqueta: 'lado mayor', min: 3, max: 6, paso: 0.5, inicio: 4, unidad: '', decimales: 1, color: 'c-d' },
      { id: 'b', etiqueta: 'lado menor', min: 0, max: 3, paso: 0.5, inicio: 2, unidad: '', decimales: 1, color: 'c-o' },
      { id: 'h', etiqueta: 'altura', min: 2, max: 8, paso: 1, inicio: 6, unidad: '', decimales: 0, color: 'c-i' },
    ],
    dibujo: v => ({ datos: troncoLibre(v), estado: {} }),
    arrastres: [
      { id: 'esquina-mayor', etiqueta: 'esquina de la base mayor', color: 'c-d',
        donde: v => enPantalla(troncoLibre(v), [v.a * ET / 2, YT, v.a * ET / 2]),
        mover: (p, v) => ({ a: sobre(troncoLibre(v), [0, YT, 0], [ET / 2, YT, ET / 2], p) }) },
      { id: 'esquina-menor', etiqueta: 'esquina de la base menor', color: 'c-o',
        donde: v => enPantalla(troncoLibre(v), [v.b * ET / 2, YT + v.h * ET, v.b * ET / 2]),
        mover: (p, v) => ({ b: sobre(troncoLibre(v), [0, YT + v.h * ET, 0], [ET / 2, YT + v.h * ET, ET / 2], p) }) },
      { id: 'altura', etiqueta: 'tope de la altura', color: 'c-i',
        donde: v => enPantalla(troncoLibre(v), [XA, YT + v.h * ET, 0]),
        mover: (p, v) => ({ h: sobre(troncoLibre(v), [XA, YT, 0], [XA, YT + ET, 0], p) }) },
    ],
    lectura: v => [nb(`V = ${f(volTronco(v))}`), SEP, nb(`promedio por h = ${f(promedio(v))}`)],
    invitaciones: [
      { texto: 'Haz que el promedio de bases por la altura acierte el volumen.',
        logrado: v => casi(fallo(v), 0),
        bien: 'Solo acierta con bases iguales: ya no es tronco, es prisma.' },
      { texto: 'Arma otro tronco de volumen 56, distinto al del papiro.',
        logrado: v => casi(volTronco(v), PAPIRO) && !(v.a === 4 && v.b === 2 && v.h === 6),
        bien: 'Lados 4 y 1, altura 8: también 56, con otras medidas.' },
      { texto: 'Busca el tronco donde el promedio se equivoca por más.',
        logrado: v => casi(fallo(v), FALLO_MAX),
        bien: 'Bases muy distintas y mucha altura: el promedio se pasa por 48.' },
      { texto: 'Convierte el tronco en pirámide y compara con base por altura.',
        logrado: v => casi(volTronco(v), v.a * v.a * v.h / 3),
        bien: 'Base menor 0: el tronco es una pirámide, un tercio de base por altura.' },
    ],
  };
  // El tronco del papiro (lados 4 y 2, altura 6) y el mayor fallo del promedio en la grilla de la mesa.
  const PAPIRO = vt(4, 2, 6);
  const FALLO_MAX = (() => {
    const [ca, cb, ch] = mesaTronco.controles, pasos = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
    return Math.max(...pasos(ca).flatMap(a => pasos(cb).flatMap(b => pasos(ch).map(h => fallo({ a, b, h })))));
  })();


  // ---------- El prisma que se corta (laboratorio 3D, 15 nov: exploración libre, sin predicciones) ----------
  // Mesa 3.0 (17 dic 2026, pedido de Karma: variedad, atmósfera y que se explique sola): ocho sólidos con medidas de examen
  // (cubo, ladrillo, prismas regulares de base triangular y hexagonal, el prisma oblicuo de 53°, pirámides de base cuadrada
  // y hexagonal, y el tronco del papiro de Moscú a la mitad) en un taller de maquetas. Su sección, sus áreas, su volumen y
  // su plantilla los calcula nucleo/prismas3d.js a través de la pieza geo-corte-3d: los retos miden lo mismo que se dibuja
  // (regla 1). El plano se orienta con su inclinación desde el piso y su giro, y se sube o se baja; «Desplegar» abre la
  // maqueta en su plantilla (sin corte). El oblicuo y el cubo tienen la misma sección a toda altura: Cavalieri.
  const CAJAS = { cubo: { a: 2, b: 2, c: 2 }, ladrillo: { a: 3, b: 1.6, c: 2 } };
  const CORTE = () => Kit.piezas['geo-corte-3d'];
  const PR = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/prismas3d.js') : self.Prismas3D);
  const SOLIDOS = ['cubo', 'ladrillo', 'prisma-3', 'prisma-6', 'oblicuo', 'piramide-4', 'piramide-6', 'tronco'];
  const datosCorte = v => {
    const t = v.inc * Math.PI / 180, g = v.giro * Math.PI / 180;
    return { solido: v.forma, normal: [Math.sin(t) * Math.sin(g), Math.cos(t), Math.sin(t) * Math.cos(g)], d: v.d, abrir: v.abrir / 100 };
  };
  const seccionDe = v => CORTE().corte(datosCorte(v));
  const medidasDe = v => PR().medidas(PR().solido(v.forma));
  const textoDe = v => PR().solido(v.forma).texto;
  // Un corte horizontal (paralelo a la base) con la maqueta armada.
  const horizontal = v => v.inc === 0 && v.abrir === 0 && seccionDe(v).lados >= 3;
  const mesaCorte = {
    id: 'prisma-corte', titulo: 'El prisma que se corta', pieza: 'geo-corte-3d',
    consigna: 'Elige un sólido y gíralo con el dedo. Inclina, gira y sube el plano para ver la sección plana; despliégalo para ver su plantilla.',
    controles: [
      { id: 'forma', etiqueta: 'Sólido', opciones: SOLIDOS.map(valor => ({ valor, texto: { cubo: 'Cubo', ladrillo: 'Ladrillo', 'prisma-3': 'Triangular', 'prisma-6': 'Hexagonal',
        oblicuo: 'Oblicuo', 'piramide-4': 'Pirámide', 'piramide-6': 'Pirámide hexagonal', tronco: 'Tronco' }[valor] })) },
      { id: 'inc', etiqueta: 'Inclinación', color: 'c-h', min: 0, max: 80, paso: 5, inicio: 0, unidad: '°', decimales: 0 },
      { id: 'giro', etiqueta: 'Giro', color: 'c-d', min: 0, max: 90, paso: 5, inicio: 0, unidad: '°', decimales: 0 },
      { id: 'd', etiqueta: 'Altura del plano', color: 'c-o', min: -2.2, max: 2.2, paso: 0.2, inicio: 0, decimales: 1 },
      { id: 'abrir', etiqueta: 'Desplegar', min: 0, max: 100, paso: 25, inicio: 0, unidad: '%', decimales: 0 },
    ],
    dibujo: v => ({ datos: datosCorte(v), estado: { plano: true } }),
    lectura: v => {
      const m = medidasDe(v), s = seccionDe(v);
      if (v.abrir > 0) return [`${textoDe(v)}: lateral ${f(m.AL)}`, SEP, `total ${f(m.AT)}`];
      if (s.lados < 3) return [`${textoDe(v)}: V = ${f(m.V)}`, SEP, 'el plano no lo toca'];
      return [`${textoDe(v)}: V = ${f(m.V)}`, SEP, { v: 'c-o', t: `sección ${f(s.area)}` }].concat(v.inc === 0 ? [SEP, `base ${f(m.B)}`] : []);
    },
    invitaciones: [
      { texto: 'Saca un hexágono del cubo.',
        logrado: v => v.forma === 'cubo' && seccionDe(v).lados === 6,
        testigo: [{ forma: 'cubo', inc: 55, giro: 45, d: 0, abrir: 0 }],
        bien: 'Seis caras cortadas, seis lados. Ningún prisma de cuatro caras laterales da más.',
        pista: 'Inclina unos 55°, gira 45° y deja la altura en 0.' },
      { texto: 'Consigue una sección triangular de área 0,5 o más.',
        logrado: v => seccionDe(v).lados === 3 && seccionDe(v).area >= 0.5,
        bien: 'El plano cortó solo tres caras: las de una esquina.',
        pista: 'Inclina el plano y súbelo hasta que pase cerca de una esquina.' },
      { texto: 'Corta en horizontal el cubo y el oblicuo a la misma altura. Guarda los dos.',
        logrado: (v, guardados) => guardados.some(a => a.forma === 'cubo' && horizontal(a)
          && guardados.some(b => b.forma === 'oblicuo' && horizontal(b) && Math.abs(b.d - a.d) < 1e-9 && Math.abs(seccionDe(a).area - seccionDe(b).area) < 1e-9)),
        testigo: [{ forma: 'cubo', inc: 0, giro: 0, d: 0.4, abrir: 0 }, { forma: 'oblicuo', inc: 0, giro: 0, d: 0.4, abrir: 0 }],
        bien: 'Misma sección a cada altura, misma altura: mismo volumen, 8. Es el principio de Cavalieri.',
        pista: 'Deja la inclinación en 0°, guarda el cubo; elige Oblicuo y guarda otra vez.' },
      { texto: 'En la pirámide, corta en horizontal justo a media altura.',
        logrado: v => v.forma === 'piramide-4' && horizontal(v) && Math.abs(v.d) < 1e-9,
        testigo: [{ forma: 'piramide-4', inc: 0, giro: 0, d: 0, abrir: 0 }],
        bien: 'A media altura, cada lado es la mitad: sección 2,25, un cuarto de la base 9.',
        pista: 'Inclinación 0° y altura del plano 0: la mitad entre la base y la punta.' },
      { texto: 'Despliega del todo el prisma oblicuo y lee su área lateral.',
        logrado: v => v.forma === 'oblicuo' && v.abrir === 100,
        bien: 'Sus caras laterales son paralelogramos: suman 18, más que los 16 del cubo.',
        pista: 'Elige Oblicuo y lleva «Desplegar» a 100 %.' },
      { texto: 'En el tronco, saca un trapecio.',
        logrado: v => v.forma === 'tronco' && seccionDe(v).nombre === 'trapecio',
        testigo: [{ forma: 'tronco', inc: 75, giro: 0, d: 0, abrir: 0 }],
        bien: 'Las dos bases del tronco son paralelas: el plano las corta en dos lados paralelos.',
        pista: 'Inclina el plano casi de pie, sin girarlo, y déjalo a media altura.' },
    ],
  };

  // ---------- Tres pirámides llenan la caja (laboratorio 3D, ronda 4: exploración libre, sin predicciones) ----------
  // Vértices y volúmenes los calcula nucleo/solidos3d.js (tresPiramides, volumen) a través de la pieza geo-piramides-3d:
  // los retos miden lo mismo que se dibuja (regla 1). Separar es un control, no una animación.
  const S3 = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/solidos3d.js') : self.Solidos3D);
  const tres = v => { const c = CAJAS[v.forma]; return S3().tresPiramides(c.a, c.b, c.c); };
  const mesaTres3d = {
    id: 'tres-piramides-3d', titulo: 'Tres pirámides llenan la caja', pieza: 'geo-piramides-3d',
    consigna: 'Gira la caja con el dedo y separa sus tres pirámides. Todas salen de la misma cúspide: compara sus volúmenes.',
    controles: [
      { id: 'forma', etiqueta: 'Caja', opciones: [{ valor: 'cubo', texto: 'Cubo' }, { valor: 'ladrillo', texto: 'Ladrillo' }] },
      { id: 'separar', etiqueta: 'separar', min: 0, max: 100, paso: 25, inicio: 0, unidad: '%', decimales: 0 },
      { id: 'ver', etiqueta: 'A la vista', opciones: [{ valor: 'todas', texto: 'las tres' }, { valor: '0', texto: 'naranja' }, { valor: '1', texto: 'turquesa' }, { valor: '2', texto: 'verde' }] },
    ],
    dibujo: v => ({ datos: { caja: CAJAS[v.forma], separar: v.separar / 100, ver: v.ver }, estado: {} }),
    lectura: v => { const r = tres(v); return [`caja ${f(r.caja)}`, SEP, 'cada pirámide ', { v: 'c-f', t: f(r.piezas[0].volumen) }]; },
    invitaciones: [
      { texto: 'Separa del todo las tres pirámides del cubo.',
        logrado: v => v.forma === 'cubo' && v.separar === 100 && v.ver === 'todas',
        bien: 'Tres iguales y no sobra nada: cada una es un tercio del cubo.' },
      { texto: 'En el ladrillo, deja a la vista una sola pirámide.',
        logrado: v => v.forma === 'ladrillo' && v.ver !== 'todas',
        bien: 'Ninguna es igual a otra, pero todas valen lo mismo: base por altura entre tres.' },
      { texto: 'Guarda las tres pirámides del ladrillo, cada una sola.',
        logrado: (v, guardados) => ['0', '1', '2'].every(k => guardados.some(g => g.forma === 'ladrillo' && g.ver === k)),
        // Pide tres casos guardados y el validador prueba pares: el testigo muestra que se puede.
        testigo: ['0', '1', '2'].map(ver => ({ forma: 'ladrillo', separar: 50, ver })),
        bien: 'Tres formas, un volumen. Lo vimos en esta caja; la fórmula dice por qué vale siempre.' },
      { texto: 'Guarda el cubo y el ladrillo con sus tres pirámides. Compara los tercios.',
        logrado: (v, guardados) => ['cubo', 'ladrillo'].every(fm => guardados.some(g => g.forma === fm && g.ver === 'todas'))
          && guardados.every(g => Math.abs(3 * tres(g).piezas[0].volumen - tres(g).caja) < 1e-9),
        bien: 'Cambia la caja y cambia el volumen, pero cada pirámide sigue siendo un tercio.' },
    ],
  };


  const IDEAS = [prismaIdea, oblIdea, pirIdea, volIdea, troncoIdea, tpIdea];
  // A qué idea pertenece cada mesa del laboratorio. Las ideas viejas «paralelepipedo» y «semejanza-de-solidos» salieron:
  // la mesa del corte va con el prisma oblicuo y la pirámide; las tres pirámides, con el volumen; la escala, con el tronco.
  const LAB_IDEAS = {
    'prisma-corte': ['prisma-oblicuo', 'piramide'],
    'tres-piramides-3d': ['volumen-piramide'],
    'piramide-en-prisma': ['volumen-piramide'],
    'tronco-libre': ['tronco-de-piramide'],
    escala: ['tronco-de-piramide'],
  };

  return {
    unidad: 'geometria.prisma-y-piramide',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/geo-figura.js', '/nucleo/solidos3d.js', '/nucleo/prismas3d.js', '/nucleo/kit/piezas/geo-corte-3d.js', '/nucleo/kit/piezas/geo-piramides-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-espacio.js', '/contenido/escenas/geometria/prisma-y-piramide.js'],
    historia: {
      texto: 'El problema 14 del papiro de Moscú, escrito en Egipto hace más de 3800 años, calcula el volumen de un tronco de pirámide de bases cuadradas: lados 4 y 2, altura 6. El procedimiento da 56, igual que la fórmula exacta de hoy. El papiro no explica cómo se obtuvo la regla.',
      pregunta: '¿Por qué el volumen no es el promedio de las bases por la altura?',
      fuente: { titulo: 'J. J. O’Connor y E. F. Robertson, «Egyptian papyri», MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Egyptian_papyri/' },
    },
    letras: {
      h: 'la altura: la distancia perpendicular entre las bases, o de la punta al plano de la base',
      h_1: 'una arista lateral de un tronco de prisma recto (h₂ y h₃, las otras dos)',
      e: 'la arista lateral',
      θ: 'el ángulo de la arista lateral con la base',
      B: 'el área de la base (B₁ y B₂, las dos bases de un tronco de pirámide)',
      p: 'el semiperímetro de la base (2p, su perímetro)',
      ℓ: 'el lado de la base regular',
      r: 'la apotema de la base: del centro de la base al punto medio de un lado',
      R: 'la distancia del centro de la base a un vértice de la base',
      a: 'el largo de una caja (o la arista de un cubo)',
      b: 'el ancho de una caja',
      c: 'el alto de una caja',
      D: 'la diagonal de una caja: de una esquina a la opuesta, por dentro',
      S: 'el área de la sección recta de un prisma oblicuo',
      k: 'la razón de semejanza: el cociente de dos largos que se corresponden',
      V: 'el volumen',
      A_L: 'el área lateral',
      A_T: 'el área total',
    },
    // Glosario por tema (docs/teoria.md §4d). «Prisma», «pirámide», «cara lateral» y «arista lateral» vienen de
    // Poliedros; «apotema», «volumen», «razón de semejanza», «baricentro» y «semiperímetro», de unidades anteriores.
    glosario: [
      { termino: 'prisma recto', formas: ['prisma recto', 'prismas rectos'], def: 'Prisma con las aristas laterales a 90° de las bases: sus caras laterales son rectángulos.',
        simple: 'Un prisma con los costados de pie, sin inclinarse.',
        ejemplos: ['Una caja de zapatos es un prisma recto.', 'Un lápiz sin punta es un prisma recto de base hexagonal.', 'En un prisma recto, las caras laterales son rectángulos.'], ver: ['prisma oblicuo'] },
      { termino: 'paralelepípedo', formas: ['paralelepípedo', 'paralelepípedos'], def: 'Prisma cuyas seis caras son paralelogramos; si todas son rectángulos, es una caja.',
        simple: 'Un prisma de seis caras, como una caja o un ladrillo.',
        ejemplos: ['Un ladrillo es un paralelepípedo rectangular.', 'Un cubo es un paralelepípedo con todas sus aristas iguales.', 'Una caja de fósforos es un paralelepípedo rectangular.'], ver: ['prisma recto'] },
      { termino: 'área lateral', formas: ['área lateral', 'áreas laterales'], def: 'La suma de las áreas de las caras laterales de un sólido, sin contar sus bases.',
        simple: 'Lo que miden juntos los costados, sin la tapa ni el fondo.',
        ejemplos: ['El área lateral de una caja es el forro de sus cuatro costados.', 'En una lata se forra el área lateral con la etiqueta.', 'El área lateral se mide en cm² o en m².'], ver: ['área total'] },
      { termino: 'área total', formas: ['área total', 'áreas totales'], def: 'El área lateral de un sólido más el área de sus bases.',
        simple: 'Todo lo que hay que forrar: costados, tapa y fondo.',
        ejemplos: ['El papel para envolver una caja cerrada cubre su área total.', 'Un cubo de arista 1 cm tiene 6 cm² de área total.', 'El área total de una pirámide suma una sola base.'], ver: ['área lateral'] },
      { termino: 'prisma oblicuo', formas: ['prisma oblicuo', 'prismas oblicuos'], def: 'Prisma de aristas laterales inclinadas: su altura, perpendicular a las bases, es más corta que ellas.',
        simple: 'Un prisma con los costados inclinados, como una caja empujada de lado.',
        ejemplos: ['Una pila de cartas empujada de costado forma un prisma oblicuo.', 'Las caras laterales de un prisma oblicuo son paralelogramos.', 'En un prisma oblicuo, la arista lateral no es la altura.'], ver: ['prisma recto', 'sección recta'] },
      { termino: 'sección recta', formas: ['sección recta', 'secciones rectas'], def: 'La figura que deja en un prisma un corte perpendicular a sus aristas laterales.',
        simple: 'El corte de un prisma hecho a escuadra con sus aristas.',
        ejemplos: ['En un prisma recto, la sección recta es igual a la base.', 'Si el prisma se inclina, la sección recta es más chica que la base.', 'El área de la sección recta se escribe S.'], ver: ['prisma oblicuo'] },
      { termino: 'principio de Cavalieri', def: 'Dos sólidos de igual altura cuyos cortes a la misma altura tienen siempre la misma área tienen el mismo volumen.',
        simple: 'Si todos los cortes miden igual, los volúmenes son iguales.',
        ejemplos: ['Una pila de monedas recta y otra torcida tienen el mismo volumen.', 'Un prisma recto y uno oblicuo de igual base y altura tienen el mismo volumen.', 'Por este principio, el volumen de un prisma no depende de su inclinación.'], ver: ['prisma oblicuo'] },
      { termino: 'pirámide regular', formas: ['pirámide regular', 'pirámides regulares'], def: 'Pirámide cuya base es un polígono regular y cuya punta está justo encima del centro de esa base.',
        simple: 'Una pirámide de base regular con la punta sobre el centro.',
        ejemplos: ['En una pirámide regular, las caras laterales son triángulos isósceles iguales.', 'La pirámide del Louvre es una pirámide regular de base cuadrada.', 'Una pirámide regular hexagonal tiene seis caras laterales iguales.'], ver: ['apotema de la pirámide'] },
      { termino: 'apotema de la pirámide', formas: ['apotema de la pirámide'], def: 'Altura de una cara lateral de una pirámide regular: de la punta al medio de un lado de la base.',
        simple: 'La altura de una cara lateral, de la punta al medio de un lado.',
        ejemplos: ['La apotema de la pirámide se escribe Ap.', 'La apotema de la pirámide es más larga que su altura.', 'La apotema de la pirámide no es la apotema de la base.'], ver: ['pirámide regular', 'apotema'] },
      { termino: 'tronco de pirámide', formas: ['tronco de pirámide', 'troncos de pirámide'], def: 'La parte de una pirámide que queda entre su base y un corte paralelo a la base.',
        simple: 'Una pirámide sin su punta, cortada paralela a la base.',
        ejemplos: ['Muchas macetas tienen forma de tronco de pirámide.', 'Un tronco de pirámide tiene dos bases semejantes.', 'Las caras laterales de un tronco de pirámide regular son trapecios.'], ver: ['sólidos semejantes'] },
      { termino: 'sólidos semejantes', formas: ['sólidos semejantes', 'sólido semejante'], def: 'Sólidos de la misma forma: todos los largos de uno son los del otro multiplicados por un mismo número k.',
        simple: 'El mismo sólido, agrandado o achicado por igual en todo.',
        ejemplos: ['Dos cubos cualesquiera son sólidos semejantes.', 'Una maqueta y el edificio real son sólidos semejantes.', 'Dos cajas de 1 × 2 × 3 y 2 × 4 × 6 son sólidos semejantes.'], ver: ['razón de semejanza'] },
      { termino: 'tronco de prisma', formas: ['tronco de prisma', 'troncos de prisma'], def: 'La parte de un prisma que queda entre una base y un corte no paralelo a ella.',
        simple: 'Un prisma cortado en bisel, con la tapa inclinada.',
        ejemplos: ['Una barra de tecnopor cortada en diagonal es un tronco de prisma.', 'Un tronco de prisma triangular tiene tres aristas laterales distintas.', 'La tapa de un tronco de prisma no es paralela a su base.'], ver: ['prisma recto'] },
      { termino: 'pirámide oblicua', formas: ['pirámide oblicua', 'pirámides oblicuas'], def: 'Pirámide cuya punta no está sobre el centro de la base; su altura puede caer fuera de la base.',
        simple: 'Una pirámide con la punta corrida, no sobre el centro.',
        ejemplos: ['Las tres pirámides que llenan una caja desde una esquina son oblicuas.', 'Una pirámide oblicua también tiene volumen B · h ÷ 3.', 'En una pirámide oblicua, las caras laterales no son iguales.'], ver: ['pirámide regular'] },
      { termino: 'trasvasar', formas: ['trasvasar', 'trasvasa', 'trasvase'], def: 'Pasar un líquido de un recipiente a otro.',
        simple: 'Pasar un líquido de un envase a otro.',
        ejemplos: ['Al trasvasar agua de una botella a un vaso, el volumen no cambia.', 'Si se trasvasa a un recipiente más ancho, el agua queda más baja.', 'Trasvasar sirve para comparar lo que caben dos recipientes.'] },
      { termino: 'bisel', formas: ['bisel', 'biseles'], def: 'Corte inclinado, no paralelo a la base, en el borde de una pieza.',
        simple: 'Un corte inclinado, en diagonal.',
        ejemplos: ['Una barra cortada en bisel tiene la tapa inclinada.', 'Los vidrios de un espejo suelen tener el borde en bisel.', 'Un prisma cortado en bisel es un tronco de prisma.'], ver: ['tronco de prisma'] },
    ],
    laboratorio: [mesaCorte, mesaTres3d, mesaEnPrisma, mesaTronco, Object.assign({ id: 'escala', titulo: 'Escala al cubo', pieza: 'geo-figura', invitaciones: [
      { texto: 'Haz que la punta tenga justo 1/8 del volumen de la pirámide.',
        logrado: v => casi(v.t ** 3, 1 / 8),
        bien: 'k = 1/2: la mitad de alto deja solo un octavo del volumen.' },
      { texto: 'Corta lo más cerca posible de la punta y lee los volúmenes.',
        logrado: v => v.t === escalaJuega.controles[0].min,
        bien: 'k = 1/4 deja 1/64 del volumen arriba: casi todo es tronco.' },
      { texto: 'Guarda dos cortes en que uno tenga el doble de k que el otro.',
        logrado: (v, guardados) => guardados.some(g => casi(v.t, 2 * g.t) || casi(g.t, 2 * v.t)) && guardados.some(g => g.t === v.t),
        bien: 'Doble de k, ocho veces el volumen: 2³ = 8.' },
    ] }, escalaJuega)],
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
  };
});
