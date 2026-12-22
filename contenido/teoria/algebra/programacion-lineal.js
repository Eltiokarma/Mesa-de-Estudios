/*
 * Teoría de «Inecuaciones con dos variables y programación lineal» (algebra.programacion-lineal), rama «Ecuaciones e
 * inecuaciones» de Álgebra: después de «Sistemas de ecuaciones» e «Inecuaciones», que la unidad pide en el catálogo.
 *
 * Etapa 15 del método delegado (10 dic 2026; docs/etapa15/propuesta-algebra.md, con sus «Decisiones tomadas»). Cinco
 * ideas; las cuatro de antes conservan su id con otra Predice, y entra `funcion-objetivo` (el avance: REHECHAS_E6 de
 * nucleo/avance.js, marcas prediccionPLN y estudiadaPLN).
 * 1 «Una inecuación, medio plano» (`semiplano`) · 2 «Lo que cumple todo junto» (`region-factible`) · 3 «Posible no es
 * lo mejor» (`funcion-objetivo`) · 4 «El óptimo está en un vértice» (`recta-de-nivel`) · 5 «Empate, sin tope o vacía»
 * (`casos-especiales`). Un solo hilo: el carrito de desayunos de doña Rosa, en Juliaca, con dos termos; x son los litros
 * de emoliente e y los de quinua con manzana. El objeto y el plano son de la pieza nueva alg-region (de prueba).
 *
 * Notación: los puntos se escriben (x; y), como en «Sistemas de ecuaciones», y no llevan nombre de letra. Una restricción
 * es ax + by ≤ c; la función objetivo, Z = px + qy; una recta de nivel, px + qy = k. Letras: la tabla `letras`.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - naranja (c-o): x y lo que va con ella (su eje, su termo, su término);
 *   - turquesa (c-i): y (su eje, su termo, su término);
 *   - violeta (c-f): Z, lo que se pide casi siempre (la recta de nivel, el valor óptimo, la respuesta);
 *   - tinta: la región, los bordes, los vértices, a, b, c, p, q, k y los signos. Ni carmín ni verde.
 *
 * Errores. De la investigación previa (docs/investigacion/etapa15/algebra.programacion-lineal.md, de ChatGPT y por
 * verificar): IGU (busca un solo par o cambia la desigualdad por la igualdad; Reaño 2015), SOM (sombrea por «arriba» o
 * «abajo» sin probar un punto), UNA (acepta lo que cumple una sola condición) y VIS (decide a ojo, sin reemplazar;
 * Nasrullah y otros 2026): parciales. BOR (el borde con ≤ y con <), OBJ (compara cantidades y no valores de Z), FAC
 * (todo plan posible ya es el mejor), VER (todo cruce es vértice, o el óptimo siempre es único), ACO (sin tope no hay
 * óptimo) y RED (redondear el óptimo): hipótesis. PL7 (evaluar solo los vértices de los ejes, anotado en San Marcos
 * 2020-I), PL16 y PL23, de plantillas/programacion-lineal/motor.js: hipótesis. Los TAL-* son hipótesis de diseño (los de
 * cada idea en su comentario). Práctica: plantillas/programacion-lineal-practica/. Las plantillas viejas
 * programacion-lineal (escena) e inecuaciones-planteo van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);
  const X = { v: 'c-o', t: 'x' }, Y = { v: 'c-i', t: 'y' }, Z = { v: 'c-f', t: 'Z' };
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.mezclar = l => { const x = l.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  }
  function distintas(ops) {
    const vistos = new Set(), out = [];
    for (const o of ops) { const t = Kit.plano(o.texto); if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue; vistos.add(t); out.push(o); }
    return out;
  }
  const lim = v => { const r = Math.round(v * 1e6) / 1e6; return Object.is(r, -0) ? 0 : r; };
  // Auditoría conceptual (1 dic, docs/investigacion/encargo-4/A-algebra.md, ficha A-ALG-025): un vértice como (11/3; 0) se escribe exacto. Con 3,67 el punto se sale de 3x + y ≤ 11;
  // los decimales de hasta dos cifras se dejan como están (3,5), y los periódicos pasan a fracción.
  const num = v => {
    const x = lim(v);
    if (Math.abs(x * 100 - Math.round(x * 100)) < 1e-6) return f(x);
    for (let d = 3; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-4) return `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }
    return f(x);
  };
  const pt = ([x, y]) => `(${num(x)}; ${num(y)})`;

  // ---------- Geometría: semiplanos ax + by ≤ c recortando un polígono (Sutherland–Hodgman) ----------
  const caja = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  function recortar(poli, [a, b, c]) {
    const out = [], dentro = p => a * p[0] + b * p[1] <= c + 1e-9;
    for (let i = 0; i < poli.length; i++) {
      const P = poli[i], Q = poli[(i + 1) % poli.length], dp = dentro(P), dq = dentro(Q);
      if (dp) out.push(P);
      if (dp !== dq) {
        const fp = a * P[0] + b * P[1] - c, fq = a * Q[0] + b * Q[1] - c, t = fp / (fp - fq);
        out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
      }
    }
    // Sin vértices repetidos.
    return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9; }).map(p => p.map(lim));
  }
  const region = (restr, ventana) => restr.reduce((p, r) => (p.length ? recortar(p, r) : p), ventana);
  // Tramo de la recta ax + by = c dentro de la ventana.
  function tramo([a, b, c], [x0, y0, x1, y1]) {
    const ps = [];
    if (Math.abs(b) > 1e-9) for (const x of [x0, x1]) { const y = (c - a * x) / b; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) ps.push([x, y]); }
    if (Math.abs(a) > 1e-9) for (const y of [y0, y1]) { const x = (c - b * y) / a; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) ps.push([x, y]); }
    const u = ps.filter((p, i) => ps.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9) === i);
    return u.length >= 2 ? [u[0], u[1]].map(p => p.map(lim)) : null;
  }
  // Texto de ax + by ≤ c con x e y en su color.
  function desig([a, b, c], signo = '≤') {
    const t = [];
    const termino = (k, v, primero) => {
      if (!k) return;
      const s = k < 0 ? (primero ? '−' : ' − ') : primero ? '' : ' + ';
      t.push(`${s}${Math.abs(k) === 1 ? '' : f(Math.abs(k))}`, v);
    };
    termino(a, X, true); termino(b, Y, !a);
    t.push(` ${signo} ${f(c)}`);
    return t;
  }
  const textoDesig = (r, signo) => Kit.plano(desig(r, signo));
  // Una restricción guardada como ax + by ≤ c, escrita como se lee (−x − y ≤ −3 se escribe x + y ≥ 3).
  const txtR = ([a, b, c]) => (a <= 0 && b <= 0 && (a || b) ? textoDesig([-a, -b, -c], '≥') : textoDesig([a, b, c], '≤'));
  // Ejes con la misma escala en x y en y (254 px de ancho y 170 de alto en la pieza): 1,5 unidades de x por cada de y.
  const EJ = (x0, x1, y0, y1) => ({ x: { min: x0, max: x1, paso: 1, nombre: 'x', decimales: 0, color: 'o' }, y: { min: y0, max: y1, paso: 1, nombre: 'y', decimales: 0, color: 'i' } });
  const Q1 = [0, 0, 9, 6];                                 // primer cuadrante: x de 0 a 9, y de 0 a 6
  const ejQ1 = () => EJ(0, 9, 0, 6);
  const vertices = poli => poli.map(p => p.map(lim));
  // Gesto directo (docs/teoria.md §4b): inversa lineal de la escala de la pieza; el lector ajusta al paso y al rango.
  const inversa = (escala, a, b) => px => a + (px - escala(a)) * (b - a) / (escala(b) - escala(a));
  const EJES = () => Kit.piezas.ejes;
  // Manija de una recta px + qy = k: su punto más cercano al origen (pie de la perpendicular). Moverla en cualquier
  // dirección da el k de la recta paralela que pasa por el dedo: la recta se desliza sin girar.
  function manijaNivel(ejes, id, etiqueta, color, coef, kId) {
    const g = () => EJES().geometria(ejes);
    return { id, etiqueta, color,
      donde: v => { const [p, q] = coef(v), n2 = p * p + q * q; return n2 ? { x: g().X(p * v[kId] / n2), y: g().Y(q * v[kId] / n2) } : { x: g().X(0), y: g().Y(0) }; },
      mover: (pt, v) => {
        const [p, q] = coef(v);
        if (!p && !q) return {};
        return { [kId]: p * inversa(g().X, ejes.x.min, ejes.x.max)(pt.x) + q * inversa(g().Y, ejes.y.min, ejes.y.max)(pt.y) };
      } };
  }

  // ---------- Lo que queda de la unidad anterior: las ayudas de geometría y las cuatro mesas del laboratorio ----------
  // Cambia: a, b, c y el signo · Permanece: la ventana y el punto de prueba (0; 0) · Progresa: el lado sombreado ·
  // Se reserva: el caso con b negativo, donde «≥» no es «arriba» · Debe verse: el punto de prueba decide el lado.
  const V1 = [-6, -4, 6, 4];
  const CMP = { '≤': (u, c) => u <= c, '<': (u, c) => u < c, '≥': (u, c) => u >= c, '>': (u, c) => u > c };
  const semi = (r, signo, o = {}) => {
    const [a, b, c] = r, mayor = signo === '≥' || signo === '>';
    const R = mayor ? [-a, -b, -c] : r;
    const poli = region([R], caja(...V1)), borde = tramo(r, V1);
    const cumple0 = CMP[signo](0, c);   // en el origen ax + by vale 0; con < o >, el borde no cumple
    return Object.assign(EJ(-6, 6, -4, 4), {
      areas: poli.length > 2 ? [{ puntos: poli, color: undefined, cerrada: true, desde: o.desdeArea }] : [],
      curvas: borde ? [{ puntos: borde, color: undefined, discontinua: signo === '<' || signo === '>', desde: o.desdeBorde }] : [],
      puntos: [{ x: 0, y: 0, color: undefined, abierto: !cumple0, rotulo: o.sinRotulo ? undefined : cumple0 ? 'cumple' : 'no cumple', desde: o.desdePunto }],
      alt: `Semiplano ${textoDesig(r, signo)}; el origen ${cumple0 ? 'cumple' : 'no cumple'}`,
    });
  };
  const semiplano = {
    juega: {
      consigna: 'Arma ax + by con su signo y su número c. La zona sombreada cumple la desigualdad. El punto (0; 0) dice si cumple o no.',
      voz: 'Prueba b negativo con el signo ≥.',
      controles: [
        { id: 'a', etiqueta: 'a', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0, color: 'c-o' },
        { id: 'b', etiqueta: 'b', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0, color: 'c-i' },
        { id: 'c', etiqueta: 'c', color: undefined, min: -3, max: 3, paso: 1, inicio: 2, decimales: 0 },
        { id: 's', etiqueta: 'Signo', opciones: ['≤', '<', '≥', '>'].map(t => ({ valor: t, texto: t })) },
      ],
      dibujo: val => ({ datos: (val.a || val.b) ? semi([val.a, val.b, val.c], val.s) : Object.assign(EJ(-6, 6, -4, 4), { alt: 'Sin recta: a y b valen 0' }), estado: {} }),
      lectura: val => {
        if (!val.a && !val.b) return ['Con a = b = 0 no hay recta'];
        const mayor = val.s === '≥' || val.s === '>', estricto = val.s === '<' || val.s === '>';
        const ok = (mayor ? (estricto ? 0 > val.c : 0 >= val.c) : (estricto ? 0 < val.c : 0 <= val.c));
        return [`(0; 0): 0 ${val.s} ${f(val.c)} es ${ok ? 'verdadero' : 'falso'}`];
      },
      minimo: 4,
      // El borde se desliza: la manija es su punto más cercano al origen y mueve c (a y b no giran la recta aquí).
      arrastres: [manijaNivel(EJ(-6, 6, -4, 4), 'borde', 'borde: desliza la recta (c)', undefined, v => [v.a, v.b], 'c')],
    },
  };

  // ---------- Idea 2: la región factible es lo que cumple todo ----------
  // Cambia: qué restricciones están activas · Permanece: x ≥ 0 e y ≥ 0 · Progresa: el polígono que se recorta ·
  // Se reserva: la restricción que vacía la región · Debe verse: cada vértice es el cruce de dos bordes.
  const RESTR = { r1: [1, 1, 6], r2: [1, 0, 4], r3: [-1, 2, 6] };          // x + y ≤ 6 · x ≤ 4 · −x + 2y ≤ 6
  const NOMBRE = { r1: 'x + y ≤ 6', r2: 'x ≤ 4', r3: '−x + 2y ≤ 6' };
  const BASE = [[-1, 0, 0], [0, -1, 0]];                                      // x ≥ 0 · y ≥ 0
  const dibRegion = (lista, o = {}) => {
    const poli = region([...BASE, ...lista], caja(...Q1));
    return Object.assign(ejQ1(), {
      areas: poli.length > 2 ? [{ puntos: poli, color: undefined, cerrada: true, desde: o.desdeArea }] : [],
      curvas: lista.map((r, k) => ({ puntos: tramo(r, Q1), color: undefined, discontinua: true, desde: o.desdes ? o.desdes[k] : 0 })).filter(c => c.puntos),
      // Los cortes con el borde del dibujo no son vértices: la región sigue más allá.
      puntos: o.conVertices && poli.length > 2 ? poli.filter(p => p[0] < Q1[2] - 1e-9 && p[1] < Q1[3] - 1e-9).map(p => ({ x: p[0], y: p[1], color: undefined, rotulo: o.rotulos ? pt(p) : undefined, desde: o.desdeVertices })) : [],
      // Auditoría conceptual (1 dic, docs/investigacion/encargo-4/A-algebra.md, ficha A-ALG-006): los cortes con el borde del dibujo no son vértices. Si la región toca el borde
      // derecho o el de arriba, el texto la llama no acotada y nombra solo sus vértices verdaderos.
      alt: poli.length < 3 ? 'Sin región factible'
        : poli.some(p => p[0] >= Q1[2] - 1e-9 || p[1] >= Q1[3] - 1e-9)
          ? `Región factible no acotada, con vértices ${poli.filter(p => p[0] < Q1[2] - 1e-9 && p[1] < Q1[3] - 1e-9).map(pt).join(', ')}; continúa fuera del dibujo`
          : `Región factible con vértices ${poli.map(pt).join(', ')}`,
    });
  };
  const Zf = (p, q) => ([x, y]) => lim(p * x + q * y);
  // ---------- Laboratorio ----------
  // Mesa 1, más rica que las ideas 3 y 4: Z = px + qy gira (su flecha (p; q) se arrastra) y la recta de nivel se
  // desliza. Con p = q la recta queda paralela a x + y ≤ 6 y empata un lado entero.
  const LISTA_L = [RESTR.r1, RESTR.r2, RESTR.r3];
  const PL_L = region([...BASE, ...LISTA_L], caja(...Q1));
  const nivelLibre = {
    id: 'nivel-libre', titulo: 'Z que gira y se desliza', pieza: 'ejes',
    consigna: 'Arrastra el punto violeta hueco (p; q) para cambiar Z = px + qy, y desliza la recta violeta. ¿Cuál es el último punto que toca?',
    controles: [
      { id: 'p', etiqueta: 'p', color: 'c-o', min: 0, max: 4, paso: 1, inicio: 3, decimales: 0 },
      { id: 'q', etiqueta: 'q', color: 'c-i', min: 0, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 'k', etiqueta: 'k', color: 'c-f', min: 0, max: 30, paso: 1, inicio: 10, decimales: 0 },
    ],
    dibujo: v => {
      const zs = PL_L.map(Zf(v.p, v.q)), max = Math.max(...zs), top = PL_L.filter((_, i) => zs[i] === max);
      const t = (v.p || v.q) ? tramo([v.p, v.q, v.k], Q1) : null;
      return { datos: Object.assign(ejQ1(), {
        areas: [{ puntos: PL_L, color: undefined, cerrada: true }],
        curvas: [
          ...(t ? [{ puntos: t, color: 'f' }] : []),
          ...(v.p || v.q ? [{ puntos: [[0, 0], [v.p, v.q]], color: 'f', discontinua: true }] : []),
        ],
        puntos: [...PL_L.map(w => ({ x: w[0], y: w[1], color: top.includes(w) && v.k >= max ? 'f' : undefined })), { x: v.p, y: v.q, color: 'f', abierto: true }],
        alt: `Región de vértices ${PL_L.map(pt).join(', ')}; recta ${v.p}x + ${v.q}y = ${v.k}; máximo ${f(max)}`,
      }), estado: {} };
    },
    lectura: v => {
      if (!v.p && !v.q) return [Z, ' = 0 en toda la región'];
      const zs = PL_L.map(Zf(v.p, v.q)), max = Math.max(...zs), top = PL_L.filter((_, i) => zs[i] === max);
      return [Z, ` = ${v.k}: ${v.k <= max ? 'toca' : 'no toca'} · máx ${f(max)} ${top.length > 1 ? 'en un lado' : `en ${pt(top[0])}`}`];
    },
    arrastres: [
      { id: 'flecha', etiqueta: 'punto violeta hueco (p; q): gira Z', color: 'c-f',
        donde: v => { const g = EJES().geometria(ejQ1()); return { x: g.X(v.p), y: g.Y(v.q) }; },
        mover: pt => { const g = EJES().geometria(ejQ1()); return { p: inversa(g.X, 0, 9)(pt.x), q: inversa(g.Y, 0, 6)(pt.y) }; } },
      manijaNivel(ejQ1(), 'nivel', 'recta de nivel: deslízala', 'c-f', v => [v.p, v.q], 'k'),
    ],
    // Retos comprobados (docs/teoria.md §4d): evalúan Z con Zf() en los vértices PL_L, los mismos que se dibujan.
    invitaciones: [
      { texto: 'Desliza la recta violeta hasta el último nivel que toca la región.',
        logrado: v => (v.p || v.q) > 0 && v.k === maxL(v),
        bien: 'El máximo está en un vértice: un poco más y la recta ya no toca.' },
      { texto: 'Gira Z hasta que dos vértices empaten en el máximo.',
        logrado: v => (v.p || v.q) > 0 && topL(v).length > 1,
        bien: 'La recta de nivel quedó paralela a un lado: todo ese lado es óptimo.' },
      { texto: 'Con q = 0, desliza la recta hasta el máximo.',
        logrado: v => v.q === 0 && v.p > 0 && v.k === maxL(v),
        bien: 'Con Z = px solo importa ir lo más a la derecha posible.' },
      { texto: 'Guarda dos Z distintas con el máximo en el mismo vértice.',
        logrado: (v, guardados) => {
          const uno = w => ((w.p || w.q) > 0 && topL(w).length === 1 ? pt(topL(w)[0]) : null), a = uno(v);
          return a !== null && guardados.some(g => (g.p !== v.p || g.q !== v.q) && uno(g) === a) && guardados.some(g => g.p === v.p && g.q === v.q && g.k === v.k);
        },
        bien: 'Muchas direcciones llevan al mismo vértice: el óptimo cambia por saltos.' },
    ],
  };
  const maxL = v => Math.max(...PL_L.map(Zf(v.p, v.q)));
  const topL = v => PL_L.filter(w => Zf(v.p, v.q)(w) === maxL(v));
  // Mesa 2: los bordes se arrastran. Con y ≥ t por encima de x + y ≤ m, la región se vacía: el caso raro que la idea
  // 2 no deja probar. La lectura da los vértices y el máximo de 2x + y para comparar casos guardados.
  const regionMovil = {
    id: 'region-movil', titulo: 'Bordes que se arrastran', pieza: 'ejes',
    consigna: 'Arrastra los tres bordes: x + y ≤ m, x ≤ n e y ≥ t. Busca una región de tres vértices y una vacía.',
    controles: [
      { id: 'm', etiqueta: 'm', color: undefined, min: 1, max: 6, paso: 1, inicio: 5, decimales: 0 },   // m ≤ 6: la región cabe entera en la ventana (y ≤ m), así que no se cuentan esquinas del dibujo como vértices
      { id: 'n', etiqueta: 'n', color: undefined, min: 1, max: 8, paso: 1, inicio: 4, decimales: 0 },
      { id: 't', etiqueta: 't', color: undefined, min: 0, max: 5, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: v => {
      const lista = [[1, 1, v.m], [1, 0, v.n], [0, -1, -v.t]];
      return { datos: Object.assign(dibRegion(lista, { conVertices: true }), { alt: `x + y ≤ ${v.m}, x ≤ ${v.n}, y ≥ ${v.t}: ${region([...BASE, ...lista], caja(...Q1)).length > 2 ? 'región con vértices' : 'región vacía'}` }), estado: {} };
    },
    lectura: v => {
      const poli = region([...BASE, [1, 1, v.m], [1, 0, v.n], [0, -1, -v.t]], caja(...Q1));
      if (poli.length < 3) return ['Vacía: ningún punto cumple todo'];
      return [`${poli.length} vértices · máx de 2`, X, ' + ', Y, `: ${f(Math.max(...poli.map(Zf(2, 1))))}`];
    },
    arrastres: [
      { id: 'borde-m', etiqueta: 'borde x + y = m', color: undefined,
        donde: v => { const g = EJES().geometria(ejQ1()); return { x: g.X(v.m / 2), y: g.Y(v.m / 2) }; },
        mover: pt => { const g = EJES().geometria(ejQ1()); return { m: inversa(g.X, 0, 9)(pt.x) + inversa(g.Y, 0, 6)(pt.y) }; } },
      { id: 'borde-n', etiqueta: 'borde x = n', color: undefined,
        donde: v => { const g = EJES().geometria(ejQ1()); return { x: g.X(v.n), y: g.Y(5.5) }; },
        mover: pt => ({ n: inversa(EJES().geometria(ejQ1()).X, 0, 9)(pt.x) }) },
      { id: 'borde-t', etiqueta: 'borde y = t', color: undefined,
        donde: v => { const g = EJES().geometria(ejQ1()); return { x: g.X(8.5), y: g.Y(v.t) }; },
        mover: pt => ({ t: inversa(EJES().geometria(ejQ1()).Y, 0, 6)(pt.y) }) },
    ],
    invitaciones: [
      { texto: 'Haz que la región tenga cuatro vértices.',
        logrado: v => poliMovil(v).length === 4,
        bien: 'Cada vértice es el cruce de dos bordes que de verdad limitan.' },
      { texto: 'Haz que la región quede vacía.',
        logrado: v => poliMovil(v).length < 3,
        bien: 'Las restricciones se contradicen: no hay solución que optimizar.' },
      { texto: 'Consigue que el máximo de 2x + y valga 8.',
        logrado: v => { const P = poliMovil(v); return P.length > 2 && Math.max(...P.map(Zf(2, 1))) === 8; },
        bien: 'El máximo cayó en un vértice, como siempre en una región acotada.' },
      { texto: 'Guarda dos regiones con distinto n y el mismo máximo de 2x + y.',
        logrado: (v, guardados) => {
          const mx = w => { const P = poliMovil(w); return P.length > 2 ? Math.max(...P.map(Zf(2, 1))) : null; };
          return mx(v) !== null && guardados.some(g => g.n !== v.n && g.m === v.m && g.t === v.t && mx(g) === mx(v)) && guardados.some(g => g.m === v.m && g.n === v.n && g.t === v.t);
        },
        bien: 'Si el borde x = n no pasa por el vértice óptimo, moverlo no cambia el máximo.' },
    ],
  };
  const poliMovil = v => region([...BASE, [1, 1, v.m], [1, 0, v.n], [0, -1, -v.t]], caja(...Q1));

  // ---------- El techo de Z (laboratorio 3D, 15 nov: exploración libre, sin predicciones) ----------
  // La región de la mesa 1 en el piso y Z = px + qy como altura: un techo plano. Vértices, alturas y óptimo los
  // calcula plantillas/programacion-lineal/motor.js (optimizar) a través de la pieza alg-techo-3d (regla 1).
  const TECHO = () => Kit.piezas['alg-techo-3d'];
  const R_TECHO = [[1, 1, '<=', 6], [1, 0, '<=', 4], [-1, 2, '<=', 6]];   // las de la mesa 1: x + y ≤ 6 · x ≤ 4 · −x + 2y ≤ 6
  const ESCALA_Z = 2.6 / 24;                                              // fija: los techos de la mesa se comparan a la vista
  const datosTecho = v => ({ restricciones: R_TECHO, objetivo: [v.p, v.q], k: v.k, escalaZ: ESCALA_Z });
  const optTecho = v => TECHO().optimo(datosTecho(v));
  let Z_TOPE = null;
  const zTope = mesa => {        // el techo más alto de toda la grilla, medido con el motor
    if (Z_TOPE !== null) return Z_TOPE;
    const [cp, cq] = mesa.controles, pasos = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
    return (Z_TOPE = Math.max(...pasos(cp).flatMap(p => pasos(cq).map(q => optTecho({ p, q, k: 0 }).valor))));
  };
  const mesaTecho = {
    id: 'techo-z', titulo: 'El techo de Z', pieza: 'alg-techo-3d',
    consigna: 'Gira la escena con el dedo. Sobre cada punto, Z = px + qy es una altura. Inclina el techo y sube el plano k.',
    controles: [
      { id: 'p', etiqueta: 'p', color: 'c-o', min: -2, max: 4, paso: 1, inicio: 3, decimales: 0 },
      { id: 'q', etiqueta: 'q', color: 'c-i', min: 0, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 'k', etiqueta: 'k', color: 'c-f', min: -8, max: 24, paso: 1, inicio: 10, decimales: 0 },
    ],
    dibujo: v => ({ datos: datosTecho(v), estado: {} }),
    lectura: v => {
      if (!v.p && !v.q) return [{ v: 'c-f', t: 'Z' }, ' = 0 en toda la región'];
      const o = optTecho(v);
      return [{ v: 'c-f', t: `Z máx = ${f(o.valor)}` }, ` ${o.tipo === 'unico' ? `en ${o.optimoTexto}` : 'en un lado entero'} · k ${v.k > o.valor ? 'pasa por encima' : 'corta el techo'}`];
    },
    invitaciones: [
      { texto: 'Sube el plano k hasta que toque el techo en un solo punto.',
        logrado: v => optTecho(v).tipo === 'unico' && v.k === optTecho(v).valor,
        bien: 'Lo último que toca es la esquina más alta: ese vértice es el óptimo.',
        pista: 'Creo que basta mirar el poste más alto. Lleva k hasta su punta.' },
      { texto: 'Inclina el techo para que todo un borde quede arriba.',
        logrado: v => (v.p || v.q) && optTecho(v).tipo !== 'unico',
        bien: 'Techo paralelo a un borde: cada punto de ese lado es óptimo.',
        pista: 'Prueba p = q: el techo sube igual que x + y.' },
      { texto: 'Haz que la esquina más alta sea (0; 3).',
        logrado: v => optTecho(v).tipo === 'unico' && optTecho(v).optimoTexto === '(0; 3)',
        bien: 'Con p negativo, ir hacia la derecha baja el techo.',
        pista: '¿Y si moverse en x restara? Prueba un p negativo.' },
      { texto: 'Logra el techo más alto que permite esta mesa.',
        logrado: (v, g, mesa) => optTecho(v).valor === zTope(mesa || mesaTecho),
        bien: 'Con p y q al tope, Z llega a 24 en una esquina de arriba.',
        pista: 'Sube p y q todo lo que puedas.' },
      { texto: 'Guarda dos techos con el máximo en esquinas distintas.',
        logrado: (v, guardados) => guardados.some(x => guardados.some(y => optTecho(x).tipo === 'unico' && optTecho(y).tipo === 'unico'
          && optTecho(x).optimoTexto !== optTecho(y).optimoTexto)),
        bien: 'La región no cambió; la inclinación de Z decidió la esquina.' },
    ],
  };

  // ---------- Cinco negocios bajo un techo (Mesa 7, 22 dic 2026; docs/3d.md): exploración libre ----------
  // Cada negocio decide cuánto hacer (o comprar) de dos cosas. La región, el techo de Z, la recta de nivel y el óptimo
  // salen de nucleo/planes3d.js con el motor de plantillas/programacion-lineal (pieza alg-planes-3d): la figura, la
  // lectura y los retos usan el mismo número. El plano k sube solo, a 60 soles por segundo.
  const planes3d = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/planes3d.js') : self.Planes3D);
  const plan3 = v => planes3d().escena(v);
  const mesaPlanes = {
    id: 'cinco-negocios', titulo: 'Cinco negocios bajo un techo', pieza: 'alg-planes-3d',
    consigna: 'Gira la escena y arma un plan. El techo mide lo que ganas; en el gallinero, lo que gastas. El plano k sube solo.',
    controles: [
      { id: 'caso', etiqueta: 'Negocio', inicio: 'pan', opciones: [{ valor: 'pan', texto: 'Panadería' }, { valor: 'carpinteria', texto: 'Carpintería' },
        { valor: 'chacra', texto: 'Chacra' }, { valor: 'gallinas', texto: 'Gallinero' }, { valor: 'feria', texto: 'Feria' }] },
      { id: 'x', etiqueta: 'x', color: 'c-o', min: 0, max: 10, paso: 1, inicio: 3, decimales: 0 },
      { id: 'y', etiqueta: 'y', color: 'c-i', min: 0, max: 10, paso: 1, inicio: 2, decimales: 0 },
      { id: 'k', etiqueta: 'k', color: 'c-f', min: 0, max: 480, paso: 10, inicio: 0, unidad: 'soles', decimales: 0, auto: { velocidad: 60, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: plan3(v).datos, estado: {} }),
    lectura: v => {
      const r = plan3(v);
      if (!r.factible) return [`Este plan no se puede: ${r.falta}.`];
      const [p, q] = planes3d().CASOS[v.caso].objetivo;
      return [`Con Z = ${p}`, { v: 'c-o', t: 'x' }, ` + ${q}`, { v: 'c-i', t: 'y' }, r.sentido === 'max' ? ', este plan deja ' : ', este plan cuesta ', { v: 'c-f', t: `S/ ${f(r.z)}` },
        r.esMejor ? (r.sentido === 'max' ? ': ninguno deja más.' : ': ninguno cuesta menos.') : '.'];
    },
    invitaciones: [
      { texto: 'En la panadería, lleva tu plan a la punta más alta del techo.',
        logrado: v => v.caso === 'pan' && plan3(v).esMejor,
        bien: 'La punta es un vértice: ahí se acaban a la vez el horno y la harina.',
        pista: 'Gira hasta ver qué esquina del techo queda más arriba.' },
      { texto: 'En la carpintería, encuentra el plan que deja más.',
        logrado: v => v.caso === 'carpinteria' && plan3(v).esMejor,
        bien: 'El mejor plan no lleva sillas: el óptimo también puede estar sobre un eje.',
        pista: 'Compara las esquinas del techo. No siempre conviene hacer de las dos cosas.' },
      { texto: 'En la chacra, pausa el plano k justo cuando toca el techo en un solo punto.',
        logrado: v => v.caso === 'chacra' && v.k === plan3(v).mejor,
        bien: 'La recta de nivel se encogió hasta quedar en un vértice: ese es el máximo.',
        pista: 'Pausa y ajusta k con − y + hasta que la recta desaparezca en la esquina más alta.' },
      { texto: 'En el gallinero, encuentra el plan más barato que alimenta bien a las gallinas.',
        logrado: v => v.caso === 'gallinas' && plan3(v).esMejor,
        bien: 'Al minimizar se busca la esquina más baja: la primera que toca el plano al subir.',
        pista: 'Aquí el techo es un costo. Busca su esquina más baja.' },
      { texto: 'En la feria, guarda dos planes distintos que dejen lo máximo.',
        logrado: (v, gs) => v.caso === 'feria' && plan3(v).esMejor && gs.some(g => g.caso === 'feria' && plan3(g).esMejor && g.x !== v.x),
        testigo: [{ caso: 'feria', x: 7, y: 3, k: 300 }, { caso: 'feria', x: 5, y: 5, k: 300 }],
        bien: 'Todo un lado del techo está a la misma altura: cada plan de ese lado empata.',
        pista: 'Mira el techo de costado: tiene un borde horizontal arriba.' },
      { texto: 'En la chacra, guarda dos planes distintos que dejen lo mismo, sin ser los mejores.',
        logrado: (v, gs) => { const r = plan3(v); return v.caso === 'chacra' && r.factible && !r.esMejor && gs.some(g => { const s = plan3(g); return g.caso === 'chacra' && s.factible && s.z === r.z && g.x !== v.x; }); },
        testigo: [{ caso: 'chacra', x: 4, y: 3, k: 200 }, { caso: 'chacra', x: 2, y: 4, k: 200 }],
        bien: 'Los dos planes están en la misma recta de nivel: ahí Z vale lo mismo.',
        pista: 'Dos parcelas más de papa dejan lo mismo que una más de quinua.' },
    ],
  };

  // ====================== Etapa 15 (10 dic 2026): la unidad rehecha ======================
  // Texto plano de una lista de partes.
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.llave) return plano(t.llave);
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia).
  const COLORES = { x: 'o', y: 'i', Z: 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const FX = ficha('x'), FY = ficha('y'), FZ = ficha('Z');
  const Xn = FX('x'), Yn = FY('y'), Zn = FZ('Z'), MR = FZ;
  const letra = L => ({ negrita: L });
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón
  const pn = v => (v < 0 ? `(${f(v)})` : f(v));
  const mcd = (u, w) => (w ? mcd(w, u % w) : Math.abs(u));
  // «3x + 4y», «x − 2y», «−x + y»: el coeficiente 1 no se escribe.
  function linP(a, b) {
    const t = [];
    const term = (k, v, primero) => { if (!k) return; t.push(`${k < 0 ? (primero ? '−' : ' − ') : (primero ? '' : ' + ')}${Math.abs(k) === 1 ? '' : f(Math.abs(k))}`, v); };
    term(a, Xn, true); term(b, Yn, !a);
    return t;
  }
  const lin = (a, b) => plano(linP(a, b));
  const inP = ([a, b, c], s = '≤') => [...linP(a, b), ` ${s} ${f(c)}`];
  const inT = (r, s) => plano(inP(r, s));
  // La cuenta al reemplazar: «3·6 + 4·4», «6 + 2·4», «2·3 − 4».
  function sust(a, b, x, y) {
    const t = (k, v) => (Math.abs(k) === 1 ? pn(v) : `${f(Math.abs(k))}·${pn(v)}`);
    let s = '';
    if (a) s += `${a < 0 ? '−' : ''}${t(a, x)}`;
    if (b) s += `${a ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')}${t(b, y)}`;
    return s || '0';
  }
  const cuentaN = (n, sing, plur) => `${f(n)} ${n === 1 ? sing : plur}`;
  const CMPN = { '≤': (u, c) => u <= c + 1e-9, '<': (u, c) => u < c - 1e-9, '≥': (u, c) => u >= c - 1e-9, '>': (u, c) => u > c + 1e-9 };

  // ---------- Figuras (pieza alg-region) ----------
  const VEN = [0, 0, 12, 10];
  const EJN = (v = VEN, paso = 2) => ({ xmin: v[0], ymin: v[1], xmax: v[2], ymax: v[3], paso });
  const poli = (restr, v = VEN) => region(restr, caja(...v));           // restricciones [a, b, c]: ax + by ≤ c
  const NONEG = [[-1, 0, 0], [0, -1, 0]];                               // x ≥ 0 · y ≥ 0
  const recta = (r, o = {}, v = VEN) => { const t = tramo(r, v); return t ? Object.assign({ p1: t[0], p2: t[1] }, o) : null; };
  const FIG = (datos, estado = {}) => ({ pieza: 'alg-region', datos, estado });
  const PLN = (o, v = VEN, paso = 2) => FIG(Object.assign({ ejes: EJN(v, paso) }, o, { rectas: (o.rectas || []).filter(Boolean) }));
  const CARRITO = (o = {}) => FIG(Object.assign({ objeto: 'carrito' }, o));
  const Zde = (p, q) => ([x, y]) => lim(p * x + q * y);

  // ---------- «Ahora tú» y «Así se resuelve» ----------
  // Salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se resuelve» va + 900. _v guarda los
  // números del caso para la prueba propia, que rehace la respuesta por otro camino.
  function opcionesDe(lista) {
    const vistos = new Set(), out = [];
    for (const o of lista) {
      if (!o || o.texto === null || o.texto === undefined || o.texto === '') continue;
      const t = plano(o.texto);
      if (vistos.has(t) || /NaN|undefined|Infinity/.test(t)) continue;
      vistos.add(t); out.push(Object.assign({}, o, { texto: t }));
    }
    return out.slice(0, 4);
  }
  function conOpciones(caso, r) {
    for (let i = 0; i < 800; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && c.opciones[0].correcta) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  function azarN(s) { const r = azar(s); r(); return r; }
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azarN(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azarN(s + 900));
    return { enunciado: c.enunciado || c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    cumple: 'Un par (x; y) cumple una inecuación si, al reemplazar x e y, la comparación queda verdadera',
    frases: '«A lo más» o «como máximo»: ≤ ; «por lo menos» o «como mínimo»: ≥',
    borde: 'Con ≤ o ≥ la recta del borde entra en la solución; con < o > no entra',
    prueba: 'Un punto de prueba que no esté sobre la recta dice qué lado cumple',
    negativo: 'Al multiplicar una inecuación por un número negativo, su sentido se invierte',
    enteros0: 'x e y son números enteros mayores o iguales que 0',
    todas: 'Un punto está en la región factible si cumple todas las restricciones a la vez',
    vertice: 'Un vértice es el cruce de dos bordes que además cumple las demás restricciones',
    cruce: 'El cruce de dos rectas es el par (x; y) que cumple las dos ecuaciones',
    areas: 'Área de un rectángulo: base · altura ; área de un triángulo: base · altura / 2',
    valor: 'El valor de Z en un plan (x; y) se halla reemplazando x e y',
    nivel: 'Una recta de nivel junta los puntos donde Z vale un mismo número k',
    metodo: 'En una región cerrada y acotada, el máximo y el mínimo de Z están en vértices',
    empate: 'Si dos vértices vecinos dan el mismo valor óptimo de Z, todo el lado entre ellos es óptimo',
    sinTope: 'Una región no acotada sigue sin fin hacia algún lado: Z puede no tener máximo o no tener mínimo',
    vacia: 'Una región vacía no tiene ningún punto: el problema no tiene solución',
    enteros: 'Si x e y deben ser enteros, solo valen los puntos de coordenadas enteras de la región',
    noNeg: 'x ≥ 0 e y ≥ 0: las cantidades no son negativas',
  };

  // ---------- Idea 1: una inecuación, medio plano (el carrito y su límite de litros) ----------
  // Objeto: el carrito con dos termos (Lee). Cambia: los litros de cada termo, es decir, el punto (x; y). · Permanece:
  // la condición x + y ≤ 10 y su recta. · Progresa: de qué lado caen los planes que cumplen. · Se reserva: una condición
  // con y restando, x − y ≥ 2, donde «≥» no es «arriba» (la predicción). · Debe verse: reemplazar un punto decide el lado.
  // Errores: VIS (elige a ojo, sin reemplazar) · SOM («≥ es arriba») · IGU (solo la recta, o la igualdad) · BOR (el borde:
  // ≤ contra <, o «a lo más» contra «por lo menos») · TAL-CRUZA (cada coeficiente con la otra variable) · TAL-SIN-CEROS
  // (no cuenta los pares con un cero) · TAL-SIN-COEFICIENTE (compara sin multiplicar). Hipótesis, salvo VIS, SOM e IGU.
  const R_CARGA = [1, 1, 10];
  const CONTEXTOS = [
    { x: 'litros de emoliente', y: 'litros de quinua', ux: 'litro de emoliente', uy: 'litro de quinua', rec: 'minutos de hornilla', quien: 'Un carrito', k: 10 },
    { x: 'chompas', y: 'chalinas', ux: 'chompa', uy: 'chalina', rec: 'ovillos de lana', quien: 'Un taller de tejido', k: 1 },
    { x: 'tortas', y: 'queques', ux: 'torta', uy: 'queque', rec: 'tazas de harina', quien: 'Una panadería', k: 1 },
    { x: 'mesas', y: 'sillas', ux: 'mesa', uy: 'silla', rec: 'horas de trabajo', quien: 'Una carpintería', k: 1 },
  ];
  function casoCumple(r) {
    const a = r.ent(1, 3), b = r.uno([-2, -1, 1, 2, 3]), signo = r.uno(['≤', '≥']), c = r.ent(2, 9), R = [a, b, c];
    const val = ([x, y]) => a * x + b * y, ok = p => CMPN[signo](val(p), c);
    const cand = [];
    for (let k = 0; k < 40 && cand.length < 14; k++) { const q = [r.ent(0, 6), r.ent(0, 6)]; if (!cand.some(w => w[0] === q[0] && w[1] === q[1])) cand.push(q); }
    const si = cand.filter(ok), no = cand.filter(p => !ok(p));
    if (!si.length || no.length < 3) return null;
    const buena = si[0], malas = no.slice(0, 3), expr = lin(a, b), lista = r.mezclar([buena, ...malas]);
    const cuenta = p => `${sust(a, b, p[0], p[1])} = ${f(val(p))}`;
    return {
      pregunta: ['¿Cuál de estos puntos cumple ', ...inP(R, signo), '?'],
      enunciado: ['¿Cuál de estos puntos cumple ', ...inP(R, signo), `? Son ${lista.slice(0, 3).map(pt).join(', ')} y ${pt(lista[3])}.`],
      datos: [DD.cumple],
      opciones: opcionesDe([{ id: 'c', texto: pt(buena), correcta: true },
        ...malas.map((p, k) => ({ id: `m${k}`, texto: pt(p), error: 'VIS', siFuera: `Bien mirar las dos coordenadas. Pero en ${pt(p)} queda ${cuenta(p)}, y ${f(val(p))} ${signo} ${f(c)} es falso.` }))]),
      solucion: { texto: `Se reemplaza cada punto en ${expr}. Solo ${pt(buena)} deja una comparación verdadera.`, ecuacion: [cuenta(buena), SEP, `${f(val(buena))} ${signo} ${f(c)}: verdadero`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el único punto que hace verdadera la inecuación.' },
        { tipo: 'datos', texto: ['Cuatro puntos. En cada uno, el primer número es ', Xn, ' y el segundo es ', Yn, '.'] },
        { tipo: 'regla', texto: 'Un punto cumple si, al reemplazar sus coordenadas, la comparación queda verdadera.' },
        { tipo: 'cuentas', texto: `Se reemplaza cada punto en ${expr}:`, ecuacion: lista.map(p => `${pt(p)}: ${cuenta(p)}`).reduce((t, x) => (t.length ? [...t, SEP, x] : [x]), []) },
        { tipo: 'sentido', texto: `Solo ${f(val(buena))} ${signo} ${f(c)} es verdadero. Los otros tres puntos quedan del otro lado del borde.` },
      ],
      respuesta: ['El punto ', MR(pt(buena))],
      _v: { tipo: 'cumple', R, signo },
    };
  }
  function casoTraducir(r) {
    const C = r.uno(CONTEXTOS), p = r.ent(2, 6), q = r.uno([2, 3, 4, 5, 6].filter(w => w !== p)), T = r.ent(4, 12) * 5;
    const max = r.uno([true, false]), frase = max ? r.uno(['a lo más', 'como máximo']) : r.uno(['por lo menos', 'como mínimo']), s = max ? '≤' : '≥', otro = max ? '≥' : '≤';
    const pk = p * C.k, qk = q * C.k, Tk = T * C.k, R = [pk, qk, Tk];
    return {
      pregunta: [`${C.quien} usa ${f(pk)} ${C.rec} por ${C.ux} y ${f(qk)} por ${C.uy}, y en total ${frase} ${f(Tk)}. Con `, Xn, ` ${C.x} e `, Yn, ` ${C.y}, ¿qué inecuación lo expresa?`],
      datos: [DD.frases],
      opciones: opcionesDe([
        { id: 'c', texto: inT(R, s), correcta: true },
        { id: 'cruza', texto: inT([qk, pk, Tk], s), error: 'TAL-CRUZA', siFuera: `Bien el signo ${s}. Pero cada número va con su cantidad: ${f(pk)} es por cada ${C.ux}, que es x, y ${f(qk)} por cada ${C.uy}.` },
        { id: 'sentido', texto: inT(R, otro), error: 'BOR', siFuera: `Bien los coeficientes. Pero «${frase} ${f(Tk)}» quiere decir ${f(Tk)} o ${max ? 'menos' : 'más'}: va con ${s}, no con ${otro}.` },
        { id: 'igual', texto: `${lin(pk, qk)} = ${f(Tk)}`, error: 'IGU', siFuera: `Bien los coeficientes. Pero «${frase}» no obliga a usar justo ${f(Tk)}: también vale usar ${max ? 'menos' : 'más'}, y eso se escribe con ${s}.` },
      ]),
      solucion: { texto: `Lo que usan x ${C.x} es ${f(pk)}x; lo que usan y ${C.y}, ${f(qk)}y. «${frase[0].toUpperCase()}${frase.slice(1)}» se escribe ${s}.`, ecuacion: inP(R, s) },
      pasos: [
        { tipo: 'pide', texto: `Piden la inecuación que une las dos cantidades con el total de ${C.rec}.` },
        { tipo: 'datos', texto: [`Cada ${C.ux} usa ${f(pk)} y cada ${C.uy}, ${f(qk)}. El total permitido: ${frase} ${f(Tk)}.`] },
        { tipo: 'regla', texto: `«A lo más» y «como máximo» se escriben con ≤. «Por lo menos» y «como mínimo», con ≥.` },
        { tipo: 'cuentas', texto: [`Con `, Xn, ` ${C.x} se usan ${f(pk)}x; con `, Yn, ` ${C.y}, ${f(qk)}y. La suma se compara con ${f(Tk)}:`], ecuacion: inP(R, s) },
        { tipo: 'sentido', texto: `Usar justo ${f(Tk)} también cumple: por eso el signo lleva la rayita del igual.` },
      ],
      respuesta: [MR(inT(R, s))],
      _v: { tipo: 'traducir', p: pk, q: qk, T: Tk, max },
    };
  }
  function casoLado(r) {
    const a = r.ent(1, 3), b = r.uno([-3, -2, -1, 1, 2, 3]), c = r.uno([-8, -6, -4, -3, 3, 4, 6, 8]), signo = r.uno(['≤', '≥', '<', '>']), R = [a, b, c];
    const origen = CMPN[signo](0, c), entra = signo === '≤' || signo === '≥';
    const op = (o, e) => `El lado ${o ? 'del origen' : 'contrario al origen'}, ${e ? 'con' : 'sin'} la recta`;
    const lado = `Bien fijarte en el borde. Pero al probar (0; 0) queda 0 ${signo} ${f(c)}, que es ${origen ? 'verdadero' : 'falso'}: el origen ${origen ? 'sí' : 'no'} cumple.`;
    const bor = `Bien el lado. Pero con ${signo} los puntos de la recta ${entra ? 'sí cumplen: ahí vale la igualdad' : 'no cumplen: ahí vale la igualdad, y el signo no la acepta'}.`;
    return {
      pregunta: ['La recta ', ...linP(a, b), ` = ${f(c)} parte el plano en dos lados. ¿Cuál es la solución de `, ...inP(R, signo), '?'],
      datos: [DD.prueba, DD.borde],
      opciones: opcionesDe([
        { id: 'c', texto: op(origen, entra), correcta: true },
        { id: 'lado', texto: op(!origen, entra), error: 'SOM', siFuera: lado },
        { id: 'borde', texto: op(origen, !entra), error: 'BOR', siFuera: bor },
        { id: 'dos', texto: op(!origen, !entra), error: 'SOM', siFuera: `${lado} Y con ${signo} la recta ${entra ? 'entra' : 'no entra'}.` },
      ]),
      solucion: { texto: `Se prueba el origen, que no está sobre la recta. Con ${signo}, la recta ${entra ? 'entra' : 'no entra'}.`, ecuacion: [`${sust(a, b, 0, 0)} = 0`, SEP, `0 ${signo} ${f(c)}: ${origen ? 'verdadero' : 'falso'}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden qué lado de la recta es la solución, y si la recta entra o no.' },
        { tipo: 'regla', texto: 'Un punto de prueba que no esté sobre la recta decide el lado. Con ≤ o ≥ la recta entra; con < o >, no.' },
        { tipo: 'cuentas', texto: 'El origen no está sobre la recta. Se reemplaza:', ecuacion: [`${sust(a, b, 0, 0)} = 0`, SEP, `0 ${signo} ${f(c)}: ${origen ? 'verdadero' : 'falso'}`] },
        { tipo: 'sentido', texto: `El origen ${origen ? 'cumple: la solución es su lado' : 'no cumple: la solución es el otro lado'}. Y con ${signo} la recta ${entra ? 'entra, así que va continua' : 'no entra, así que va discontinua'}.` },
      ],
      dibujo: PLN({ rectas: [recta(R, { discontinua: !entra }, [-6, -5, 6, 5])], puntos: [{ x: 0, y: 0, hueco: true, rotulo: '(0; 0)', pos: b * c > 0 ? 'sw' : 'nw' }], alt: `La recta ${lin(a, b)} = ${f(c)} y el origen, sin sombrear` }, [-6, -5, 6, 5]),
      respuesta: [MR(op(origen, entra))],
      _v: { tipo: 'lado', R, signo },
    };
  }
  function casoContar(r) {
    const [a, b] = r.uno([[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1]]), c = r.ent(4, 9), R = [a, b, c];
    const filas = [];
    for (let y = 0; b * y <= c; y++) filas.push(Math.floor((c - b * y) / a) + 1);
    const N = filas.reduce((t, x) => t + x, 0);
    let estr = 0, borde = 0, pos = 0;
    for (let x = 0; a * x <= c; x++) for (let y = 0; a * x + b * y <= c; y++) { if (a * x + b * y < c) estr++; else borde++; if (x > 0 && y > 0) pos++; }
    const porFilas = [...filas.flatMap((n, y) => [`con y = ${y}: ${cuentaN(n, 'par', 'pares')}`, SEP]), `${filas.join(' + ')} = ${f(N)}`];
    if (filas.length < 2 || N > 30 || borde < 1 || new Set([N, estr, borde, pos]).size < 4 || pos < 1) return null;
    return {
      pregunta: ['Si ', Xn, ' e ', Yn, ' son números enteros mayores o iguales que 0, ¿cuántos pares (x; y) cumplen ', ...inP(R, '≤'), '?'],
      datos: [DD.cumple, DD.borde],
      opciones: opcionesDe([
        { id: 'c', texto: f(N), correcta: true },
        { id: 'estr', texto: f(estr), error: 'BOR', siFuera: `Bien contar por filas. Pero con ≤ también valen los pares del borde, donde ${lin(a, b)} es justo ${f(c)}: son ${f(borde)} más.` },
        { id: 'pos', texto: f(pos), error: 'TAL-SIN-CEROS', siFuera: `Bien revisar cada par. Pero x e y pueden valer 0: faltan los pares con un cero, como (0; 0).` },
        { id: 'borde', texto: f(borde), error: 'IGU', siFuera: `Bien hallar los pares del borde. Pero la inecuación también acepta los que dan menos de ${f(c)}, como (0; 0).` },
      ]),
      solucion: { texto: 'Para cada valor de y, desde 0, se cuentan los valores de x que caben. Después se suman las filas.', ecuacion: porFilas },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos pares de enteros, desde 0, cumplen la inecuación.' },
        { tipo: 'regla', texto: 'Un par cumple si al reemplazarlo la comparación queda verdadera. Con ≤, los pares del borde también cuentan.' },
        { tipo: 'cuentas', texto: 'Se fija y, desde 0, y se cuentan los valores de x que caben en cada fila, también desde 0:', ecuacion: porFilas },
        { tipo: 'sentido', texto: `Con y = ${filas.length} ya no cabe ninguno: ${f(b * filas.length)} pasa de ${f(c)}. Son ${f(N)} pares, con el (0; 0).` },
      ],
      respuesta: [MR(`${f(N)} pares`)],
      _v: { tipo: 'contar', R },
    };
  }
  const TIPOS1 = [casoCumple, casoTraducir, casoLado, casoContar];

  // Ejemplos de la idea 1. Cuentas rehechas aparte: cada igualdad y comparación escrita en los 75 ejemplos la rehace la
  // prueba «las cuentas escritas en los 75 ejemplos» (programacion-lineal.test.js); las 25 de nivel 3, también a mano en
  // la auditoría (rutinas/auditoria/algebra.programacion-lineal.md). Correctas de nivel 3 en
  // las posiciones B, D, A, E, C.
  const ej = (nivel, titulo, enunciado, datos, solucion, respuesta, o = {}) => Object.assign({ nivel, titulo, enunciado: Array.isArray(enunciado) ? enunciado : [enunciado], datos, solucion, respuesta }, o);
  const FIG_E6 = PLN({ rectas: [recta([2, 1, 8], { rotulo: '2x + y = 8', en: [1, 6], pos: 'ne' })], puntos: [{ x: 0, y: 0, hueco: true, rotulo: '(0; 0)', pos: 'ne' }], alt: 'La recta 2x + y = 8 y el origen, sin sombrear' }, [0, 0, 8, 8]);
  const EJEMPLOS_1 = [
    ej(1, 'Probar un plan', ['¿El plan (4; 5) cumple ', ...inP([1, 1, 10]), '?'], [DD.cumple],
      [{ texto: 'Se reemplazan x = 4 e y = 5:', ecuacion: ['4 + 5 = 9', SEP, '9 ≤ 10: verdadero'] }], [MR('Sí cumple')]),
    ej(1, 'Un plan que se pasa', ['¿El par (7; 2) cumple ', ...inP([2, 1, 15]), '?'], [DD.cumple],
      [{ texto: 'Se reemplazan x = 7 e y = 2:', ecuacion: ['2·7 + 2 = 16', SEP, '16 ≤ 15: falso'] }], [MR('No cumple')]),
    ej(1, 'Del texto al signo', ['Una mochila soporta a lo más 6 kg. Lleva ', Xn, ' kg de libros e ', Yn, ' kg de cuadernos. ¿Qué inecuación lo dice?'], [DD.frases],
      [{ texto: 'El peso total es la suma de los dos. «A lo más 6» quiere decir 6 o menos:', ecuacion: inP([1, 1, 6]) }], [MR('x + y ≤ 6')]),
    ej(1, 'Justo en el borde', ['¿El punto (3; 4) cumple ', ...inP([1, 2, 11], '≥'), '?'], [DD.cumple, DD.borde],
      [{ texto: 'Se reemplaza:', ecuacion: ['3 + 2·4 = 11', SEP, '11 ≥ 11: verdadero'] }, { texto: 'El punto está sobre la recta del borde, y con ≥ el borde entra.' }], [MR('Sí cumple')]),
    ej(1, 'El borde con <', ['¿El punto (2; 3) cumple ', ...inP([3, 1, 9], '<'), '?'], [DD.cumple, DD.borde],
      [{ texto: 'Se reemplaza:', ecuacion: ['3·2 + 3 = 9', SEP, '9 < 9: falso'] }, { texto: 'El punto está sobre el borde, y con < el borde no entra.' }], [MR('No cumple')]),
    ej(2, 'Elegir el lado', ['La recta de la figura parte el plano. ¿De qué lado están las soluciones de ', ...inP([2, 1, 8]), ': del lado del origen o del otro?'], [DD.prueba, DD.borde],
      [{ texto: 'Se prueba el origen, que no está sobre la recta:', ecuacion: ['2·0 + 0 = 0', SEP, '0 ≤ 8: verdadero'] }, { texto: 'El origen cumple: la solución es su lado. Con ≤, la recta también entra.' }],
      [MR('El lado del origen, con la recta')], { figura: FIG_E6 }),
    ej(2, 'Cuando y va restando', ['¿Qué lado de la recta x − 2y = 4 cumple ', ...inP([1, -2, 4], '≥'), ': el del punto (0; 0) o el del punto (8; 0)?'], [DD.prueba],
      [{ texto: 'Se prueba cada punto:', ecuacion: ['(0; 0): 0 − 2·0 = 0', SEP, '0 ≥ 4: falso', SEP, '(8; 0): 8 − 2·0 = 8', SEP, '8 ≥ 4: verdadero'] }, { texto: 'El punto (8; 0) está debajo de la recta: aquí el signo ≥ no deja el lado de arriba.' }],
      [MR('El lado de (8; 0)')]),
    ej(2, 'El origen sobre la recta', ['¿De qué lado de la recta y = 2x están las soluciones de ', Yn, ' ≤ 2', Xn, ': del lado de (3; 0) o del lado de (0; 3)?'], [DD.prueba],
      [{ texto: 'El origen está sobre la recta, porque 0 = 2·0: no sirve de prueba. Se prueba (3; 0), con x = 3 e y = 0. A la izquierda queda y, que vale 0:', ecuacion: ['0 ≤ 2·3', SEP, '0 ≤ 6: verdadero'] }],
      [MR('El lado de (3; 0)')]),
    ej(2, 'Un pedido con precios', ['Un cuaderno cuesta S/ 4 y un lapicero, S/ 2. Con S/ 20 como máximo, ¿se pueden comprar 3 cuadernos y 5 lapiceros?'], [DD.frases, 'x: número de cuadernos; y: número de lapiceros'],
      [{ texto: 'La condición del gasto:', ecuacion: inP([4, 2, 20]) }, { texto: 'Con el pedido (3; 5):', ecuacion: ['4·3 + 2·5 = 22', SEP, '22 ≤ 20: falso'] }],
      [MR('No: el pedido cuesta S/ 22')]),
    ej(2, 'Porciones para la kermés', ['Cada torta rinde 8 porciones y cada queque, 6. Se necesitan por lo menos 60 porciones. ¿Alcanza con 4 tortas y 5 queques?'], [DD.frases, 'x: número de tortas; y: número de queques'],
      [{ texto: '«Por lo menos 60» es 60 o más:', ecuacion: inP([8, 6, 60], '≥') }, { texto: 'Con (4; 5):', ecuacion: ['8·4 + 6·5 = 62', SEP, '62 ≥ 60: verdadero'] }],
      [MR('Sí: salen 62 porciones')]),
    ej(3, 'Contar planes enteros', ['Si ', Xn, ' e ', Yn, ' son enteros mayores o iguales que 0, ¿cuántos pares (x; y) cumplen ', ...inP([2, 3, 6]), '?'], [DD.cumple, DD.borde],
      [{ texto: 'Por filas. Con y = 0, 2x ≤ 6 deja x = 0, 1, 2 y 3. Con y = 1, 2x ≤ 3 deja x = 0 y 1. Con y = 2, solo x = 0.', ecuacion: ['4 + 2 + 1 = 7'] },
        { texto: [letra('A'), ' deja fuera los dos pares del borde, (3; 0) y (0; 2). ', letra('C'), ' cuenta solo la fila y = 0. ', letra('D'), ' cuenta solo los del borde. ', letra('E'), ' olvida el par (0; 0).'] }],
      [letra('B'), ', ', MR('7 pares')], { alternativas: ['5', '7', '4', '2', '6'] }),
    ej(3, 'La frase tramposa', ['Un taller usa 3 ovillos por chompa y 2 por chalina. Debe gastar no menos de 30 ovillos. Con ', Xn, ' chompas e ', Yn, ' chalinas, ¿qué inecuación lo expresa?'], [DD.frases],
      [{ texto: '«No menos de 30» quiere decir 30 o más: es lo mismo que «por lo menos 30». Cada chompa aporta 3 ovillos y cada chalina, 2.', ecuacion: inP([3, 2, 30], '≥') },
        { texto: [letra('A'), ' y ', letra('C'), ' leen «menos» y ponen ≤ o <. ', letra('B'), ' cruza los coeficientes. ', letra('E'), ' solo acepta gastar justo 30.'] }],
      [letra('D'), ', ', MR('3x + 2y ≥ 30')], { alternativas: ['3x + 2y ≤ 30', '2x + 3y ≥ 30', '3x + 2y < 30', '3x + 2y ≥ 30', '3x + 2y = 30'] }),
    ej(3, 'El punto que no cumple', ['¿Cuál de estos puntos no cumple ', ...inP([3, -2, 6]), '?'], [DD.cumple, DD.borde],
      [{ texto: 'Se reemplaza cada punto. El primero falla:', ecuacion: ['(4; 2): 3·4 − 2·2 = 8', SEP, '8 ≤ 6: falso'] },
        { texto: [letra('B'), ' da 6 y ', letra('D'), ' da 6: están en el borde, y con ≤ cumplen. ', letra('C'), ' da −10 y ', letra('E'), ' da 1: cumplen.'] }],
      [letra('A'), ', ', MR('(4; 2)')], { alternativas: ['(4; 2)', '(2; 0)', '(0; 5)', '(4; 3)', '(1; 1)'] }),
    ej(3, 'Despejar con signo negativo', ['Al despejar y en ', ...inP([2, -1, 4]), ' queda una inecuación con la recta y = 2x − 4 de borde. ¿Qué lado de esa recta es la solución?'], [DD.prueba, DD.borde, DD.negativo],
      [{ texto: 'Se pasa 2x al otro lado y se multiplica por −1: el sentido se invierte.', ecuacion: ['−y ≤ 4 − 2x', SEP, 'y ≥ 2x − 4'] },
        { texto: 'Se comprueba con el origen, que queda arriba de la recta:', ecuacion: ['2·0 − 0 = 0', SEP, '0 ≤ 4: verdadero'] },
        { texto: [letra('A'), ' y ', letra('B'), ' se guían por el ≤ del principio sin invertirlo. ', letra('C'), ' olvida que el borde entra. ', letra('D'), ' se queda solo con la igualdad.'] }],
      [letra('E'), ', ', MR('el de arriba, con la recta')], { alternativas: ['El de abajo, con la recta', 'El de abajo, sin la recta', 'El de arriba, sin la recta', 'Solo la recta', 'El de arriba, con la recta'] }),
    ej(3, 'Cuántos queques', ['Con S/ 30, Dina compra tortas de S/ 6 y queques de S/ 4. Si lleva 3 tortas, ¿cuántos queques puede comprar como máximo?'], [DD.frases, 'x: número de tortas; y: número de queques'],
      [{ texto: 'La condición del gasto, con x = 3:', ecuacion: ['6x + 4y ≤ 30', SEP, '6·3 = 18', SEP, '18 + 4y ≤ 30', SEP, '4y ≤ 12', SEP, 'y ≤ 3'] },
        { texto: [letra('A'), ' gasta 18 + 16 = 34 soles: se pasa. ', letra('B'), ' cumple, pero no es el máximo. ', letra('D'), ' divide 30 entre 4 sin descontar las tortas. ', letra('E'), ' descuenta una sola torta.'] }],
      [letra('C'), ', ', MR('3 queques')], { alternativas: ['4', '2', '3', '7', '6'] }),
  ];

  // «En el mundo» de la idea 1. EsSalud recomienda cada inicio de año escolar que la mochila no pase del 10 % del peso
  // del escolar (verificado el 10 dic en las notas de prensa de essalud.gob.pe, «Mochila escolar no debe superar el 10 % del
  // peso del alumno»; alguna nota da 10 % a 15 %: el texto usa el 10 %, la cifra más citada). La cuenta: 0,1 · 50 = 5.
  const MUNDO_1 = {
    hecho: 'Tu mochila tiene un límite que depende de ti',
    parrafos: [
      'Cada marzo, cuando empiezan las clases, EsSalud repite una recomendación para cuidar la espalda de los escolares: la mochila cargada no debería pesar más de la décima parte de lo que pesa quien la lleva. No hay un solo peso permitido para todos: depende de cada alumno.',
      ['Si x es el peso del alumno e y el de su mochila, los dos en kilos, la recomendación es una inecuación con dos variables:',
        { linea: [Yn, ' ≤ 0,1', Xn] },
        'Su borde pasa por el punto (0; 0), así que ese punto no sirve de prueba. Se prueba con otro cualquiera, como el de un alumno de 60 kilos con una mochila de 4.'],
    ],
    pregunta: {
      texto: 'Un alumno pesa 50 kg y su mochila cargada pesa 6 kg. ¿Cumple la recomendación?',
      opciones: [
        { id: 'c', texto: 'No: 6 es más que la décima parte de 50', correcta: true },
        { id: 'si', texto: 'Sí: 6 es mucho menos que 50', error: 'TAL-SIN-COEFICIENTE', siFuera: 'Es cierto que la mochila pesa menos que el alumno. Pero se compara con la décima parte de su peso: 0,1 · 50 = 5, y 6 ≤ 5 es falso.' },
        { id: 'cerca', texto: 'Sí: el punto (50; 6) cae casi sobre la recta', error: 'VIS', siFuera: 'Es cierto que el punto queda cerca del borde. Pero cerca no es dentro: al reemplazar, 6 ≤ 5 es falso por un kilo.' },
      ],
      porque: 'Se reemplaza el punto (50; 6): la décima parte de 50 es 5, y 6 ≤ 5 es falso. El punto queda del lado que no cumple.',
    },
    fuente: 'EsSalud, notas de prensa de inicio del año escolar: «Mochila escolar no debe superar el 10 % del peso del alumno».',
    voz: 'Una inecuación con dos variables, en tu espalda.',
  };

  // El juego: los termos y el plan como punto. Con x + y ≤ 10 el punto va relleno; si se pasa, hueco.
  const dibujo1 = v => ({ datos: {
    termos: { x: v.x, y: v.y, tope: 12 }, ejes: EJN(),
    rectas: [recta(R_CARGA)],
    puntos: [{ x: v.x, y: v.y, hueco: v.x + v.y > 10, grande: true, guias: true }],
    alt: `El plan (${f(v.x)}; ${f(v.y)}) y la recta de los planes que suman 10 litros: el plan ${v.x + v.y <= 10 ? 'cumple' : 'no cumple'}`,
  }, estado: {} });
  const R_PRED1 = [1, -1, 2];                         // x − y ≥ 2
  const predice1 = (o = {}) => PLN({
    regiones: o.region ? [{ puntos: [[2, 0], [12, 0], [12, 10]], desde: o.desdeRegion }] : [],
    rectas: [recta(R_PRED1, { rotulo: 'x − y = 2', en: [9, 7], pos: 'nw', desde: o.desdeRecta })],
    puntos: [
      { x: 6, y: 1, hueco: !o.region && !o.mira, rotulo: o.region && !o.mira ? '(6; 1) cumple' : '(6; 1)', pos: 'ne', desde: o.desdeA },
      { x: 1, y: 6, hueco: true, rotulo: o.region && !o.mira ? '(1; 6) no cumple' : '(1; 6)', pos: 'ne', desde: o.desdeB },
      ...(o.mira ? [{ x: 4, y: 2, rotulo: '(4; 2)', pos: 'nw', desde: 4 }] : []),
    ],
    alt: o.region ? 'La recta x − y = 2 con el lado del punto (6; 1) sombreado: ese lado cumple, con la recta' : 'La recta x − y = 2 y los puntos (6; 1) y (1; 6), uno a cada lado, sin sombrear',
  });
  const idea1 = {
    id: 'semiplano',
    titulo: 'Una inecuación, medio plano',
    pregunta: '¿Cuántos planes cumplen una condición que une dos cantidades?',
    temas: ['Inecuaciones con dos variables'],
    pieza: 'alg-region',
    aprendizaje: 'Los puntos que cumplen ax + by ≤ c llenan un lado de la recta ax + by = c; un punto de prueba dice cuál lado.',
    actividad: 'Llenar los dos termos del carrito y ver dónde cae cada plan en el plano.',
    // Lee: el carrito, la condición y el plan como punto. No dice de qué lado quedan los que cumplen ni habla de «arriba».
    lee: {
      tarjetas: [
        { titulo: 'El carrito de doña Rosa', texto: ['Doña Rosa vende desayunos en una esquina de Juliaca. Cada mañana llena dos termos: uno con emoliente y otro con quinua con manzana. Decide dos cantidades: ', Xn, ', los litros de emoliente, e ', Yn, ', los litros de quinua.'],
          pieza: 'alg-region', dibujo: CARRITO({ cartel: { titulo: 'Carga', lineas: ['a lo más', '10 litros', 'en total'] } }) },
        { titulo: 'Una condición, muchos planes', texto: 'El carrito carga a lo más 10 litros entre los dos termos. «A lo más 10» quiere decir 10 o menos, y se escribe con el signo ≤. Un plan son dos cantidades, como 3 litros de emoliente y 2 de quinua. Ese plan cumple la condición, y no es el único.',
          ecuacion: inP(R_CARGA) },
        { titulo: 'Cada plan es un punto', texto: 'El plan de 3 litros de emoliente y 2 de quinua se escribe (3; 2): primero x, después y. En el plano es un punto: x se cuenta hacia la derecha e y, hacia arriba. La recta dibujada junta los planes que suman justo 10 litros.',
          pieza: 'alg-region', dibujo: PLN({ rectas: [recta(R_CARGA)], puntos: [{ x: 3, y: 2, rotulo: '(3; 2)', guias: true }], alt: 'El plan (3; 2) como punto del plano y la recta de los planes que suman 10 litros' }) },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los litros de cada termo y mira dónde cae el punto. Fíjate de qué lado de la recta quedan los planes que cumplen la condición y de qué lado quedan los que se pasan.' },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'El carrito carga a lo más 10 litros entre los dos termos. Cambia los litros de emoliente y de quinua: cada plan es un punto.',
      mision: {
        texto: 'Llena los termos justo hasta el límite de 10 litros, con las dos bebidas.',
        logrado: v => v.x + v.y === 10 && v.x > 0 && v.y > 0,
        bien: 'Listo: suman justo 10 litros y el punto cayó sobre la recta.',
      },
      voz: 'Prueba planes que cumplan y planes que se pasen.',
      leyenda: [{ s: Xn, t: 'litros de emoliente' }, { s: Yn, t: 'litros de quinua' }, { s: 'recta', t: 'los planes que suman justo 10 litros' }, { s: 'punto relleno', t: 'el plan cumple; hueco, se pasa' }],
      controles: [
        { id: 'x', etiqueta: 'x: emoliente', min: 0, max: 12, paso: 1, inicio: 3, unidad: 'L', decimales: 0, color: 'c-o' },
        { id: 'y', etiqueta: 'y: quinua', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'L', decimales: 0, color: 'c-i' },
      ],
      dibujo: dibujo1,
      lectura: v => [`${f(v.x)} + ${f(v.y)} = ${f(v.x + v.y)}`, v.x + v.y <= 10 ? ' ≤ 10: el plan cumple' : ' > 10: el plan se pasa'],
      minimo: 4,
    },
    predice: {
      pregunta: ['Otra condición: el emoliente debe superar a la quinua en 2 litros o más, ', ...inP(R_PRED1, '≥'), '. En el plano está solo la recta x − y = 2. ¿Dónde quedan los planes que cumplen?'],
      datos: ['x: litros de emoliente; y: litros de quinua', 'Los puntos (6; 1) y (1; 6) están a distinto lado de la recta'],
      voz: '¿Qué pasa si reemplazas cada punto?',
      opciones: [
        { id: 'c', texto: 'Del lado del punto (6; 1), con la recta incluida', correcta: true },
        { id: 'arriba', texto: 'Del lado del punto (1; 6), con la recta incluida', error: 'SOM', siFuera: 'Es cierto que en muchas inecuaciones el signo ≥ deja el lado de arriba. Pero aquí y va restando: en (1; 6) queda 1 − 6 = −5, y −5 ≥ 2 es falso.' },
        { id: 'recta', texto: 'Solo sobre la recta', error: 'IGU', siFuera: 'Es cierto que sobre la recta la diferencia es justo 2, y esos planes cumplen. Pero «2 o más» también acepta diferencias mayores, como la del plan (6; 1), que es 5.' },
        { id: 'sinborde', texto: 'Del lado del punto (6; 1), sin la recta', error: 'BOR', siFuera: 'Es cierto que ese es el lado. Pero el signo ≥ acepta también el caso igual: un plan sobre la recta tiene diferencia 2, y 2 ≥ 2 es verdadero.' },
      ],
      dibujo: predice1(),
      revelar: predice1({ region: true }),
      coincide: 'Coincide: en (6; 1) queda 5 ≥ 2, que es verdadero. Cumple todo ese lado, con la recta.',
      noCoincide: 'Revisemos: en (6; 1) queda 6 − 1 = 5, y 5 ≥ 2 es verdadero. En (1; 6) queda −5, y −5 ≥ 2 es falso.',
    },
    mira: {
      pieza: 'alg-region',
      datos: predice1({ region: true, mira: true, desdeRecta: 1, desdeA: 2, desdeB: 3, desdeRegion: 4 }).datos,
      voz: 'Un punto de cada lado, y se decide.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La recta x − y = 2 junta los planes donde el emoliente lleva justo 2 litros más que la quinua, como (2; 0) y (6; 4).', ecuacion: [...linP(1, -1), ' = 2'] },
        { estado: { corte: 2 }, texto: 'Se prueba un plan de un lado, (6; 1): se reemplazan x e y.', ecuacion: ['6 − 1 = 5', SEP, '5 ≥ 2: verdadero'] },
        { estado: { corte: 3 }, texto: 'Y uno del otro lado, (1; 6). Aquí la quinua es más que el emoliente.', ecuacion: ['1 − 6 = −5', SEP, '−5 ≥ 2: falso'] },
        { estado: { corte: 4 }, texto: 'Cumple todo el lado de (6; 1), aunque quede abajo: el signo ≥ no significa «arriba». Sobre la recta, como en (4; 2), la diferencia es 2 y también cumple.', ecuacion: ['4 − 2 = 2', SEP, '2 ≥ 2: verdadero'] },
      ],
    },
    regla: {
      texto: 'Una inecuación ax + by ≤ c tiene muchas soluciones: todos los puntos de un lado de la recta ax + by = c. Ese lado es un semiplano y la recta es su borde. Un punto de prueba que no esté en la recta dice cuál lado es: si cumple, es el suyo. «A lo más» se escribe ≤; «por lo menos», ≥.',
      // Con la condición de la predicción, los mismos números del dibujo (lección 7).
      ecuacion: [...inP(R_PRED1, '≥'), SEP, '(6; 1): 6 − 1 = 5', SEP, '5 ≥ 2: su lado cumple'],
      condicion: 'a y b no son los dos cero, y el punto de prueba no está sobre la recta. Con ≤ o ≥ la recta entra en la solución y se dibuja continua; con < o > no entra y se dibuja discontinua.',
      voz: 'Una recta de borde y un punto de prueba.',
      dibujo: predice1({ region: true }),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'alg-region', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'alg-region', voz: 'Reemplaza antes de decidir.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: lo que cumple todo junto (los litros y la hornilla) ----------
  // Objeto: el carrito con dos condiciones en su cartel. Cambia: el plan (x; y). · Permanece: las dos condiciones y sus
  // rectas. · Progresa: qué condición cumple cada plan. · Se reserva: una tercera condición, x ≤ 8, y un cruce de rectas
  // que no es esquina (la predicción). · Debe verse: un plan sirve solo si cumple todas.
  // Errores: UNA (acepta lo que cumple una sola condición) · VIS (decide a ojo) · VER (todo cruce de rectas es vértice) ·
  // PL23 (ignora una restricción) · TAL-ORDEN (escribe el par al revés) · TAL-CORTE-EJE (da el corte de una recta con un
  // eje) · TAL-SIN-ORIGEN (olvida el vértice (0; 0)) · TAL-AREA-PARTE (olvida una parte del área). Hipótesis, salvo UNA y VIS.
  const R_GAS = [1, 2, 14], R_TERMO = [1, 0, 8];
  const CARRO2 = [...NONEG, R_CARGA, R_GAS], CARRO3 = [...CARRO2, R_TERMO];
  const V_CARRO = [[0, 0], [8, 0], [8, 2], [6, 4], [0, 7]];                 // vértices con las tres condiciones
  const cumpleTodas = (L, p) => L.every(([a, b, c]) => a * p[0] + b * p[1] <= c + 1e-9);
  function casoPertenece(r) {
    const s = r.ent(7, 10), b = r.uno([2, 3]), t = s + r.ent(2, 6), m = r.ent(1, 2);
    const L = [{ R: [1, 1, s], sg: '≤' }, { R: [1, b, t], sg: '≤' }, { R: [1, 0, m], sg: '≥' }];
    const ok = (k, p) => CMPN[L[k].sg](L[k].R[0] * p[0] + L[k].R[1] * p[1], L[k].R[2]);
    const todos = []; for (let x = 0; x <= 10; x++) for (let y = 0; y <= 8; y++) todos.push([x, y]);
    const mez = r.mezclar(todos), buena = mez.find(p => [0, 1, 2].every(k => ok(k, p)) && p[1] > 0);
    const malas = [0, 1, 2].map(k => mez.find(p => !ok(k, p) && [0, 1, 2].filter(j => j !== k).every(j => ok(j, p))));
    if (!buena || malas.some(p => !p)) return null;
    const txt = k => inT(L[k].R, L[k].sg), val = (k, p) => L[k].R[0] * p[0] + L[k].R[1] * p[1];
    const lista = r.mezclar([buena, ...malas]);
    return {
      pregunta: [`¿Cuál de estos puntos está en la región de ${txt(0)}, ${txt(1)} y ${txt(2)}?`],
      enunciado: [`¿Cuál de estos puntos está en la región de ${txt(0)}, ${txt(1)} y ${txt(2)}? Son ${lista.slice(0, 3).map(pt).join(', ')} y ${pt(lista[3])}.`],
      datos: [DD.todas],
      opciones: opcionesDe([{ id: 'c', texto: pt(buena), correcta: true },
        ...malas.map((p, k) => ({ id: `m${k}`, texto: pt(p), error: 'UNA', siFuera: `Bien: ${pt(p)} cumple las otras dos. Pero en ${txt(k)} queda ${sust(L[k].R[0], L[k].R[1], p[0], p[1])} = ${f(val(k, p))}, y ${f(val(k, p))} ${L[k].sg} ${f(L[k].R[2])} es falso.` }))]),
      solucion: { texto: `Solo ${pt(buena)} cumple las tres a la vez.`, ecuacion: [0, 1, 2].map(k => `${f(val(k, buena))} ${L[k].sg} ${f(L[k].R[2])}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []) },
      pasos: [
        { tipo: 'pide', texto: 'Piden el punto que está en la región: el que cumple las tres restricciones a la vez.' },
        { tipo: 'regla', texto: 'Un punto está en la región factible solo si cumple todas las restricciones. Basta que falle una para quedar fuera.' },
        { tipo: 'cuentas', texto: `Se reemplaza ${pt(buena)} en las tres:`, ecuacion: [0, 1, 2].map(k => `${sust(L[k].R[0], L[k].R[1], buena[0], buena[1])} = ${f(val(k, buena))}, y ${f(val(k, buena))} ${L[k].sg} ${f(L[k].R[2])}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []) },
        { tipo: 'sentido', texto: `Cada uno de los otros puntos falla una: ${malas.map((p, k) => `${pt(p)} no cumple ${txt(k)}`).join('; ')}.` },
      ],
      respuesta: ['El punto ', MR(pt(buena))],
      _v: { tipo: 'pertenece', L: L.map(q => [q.R, q.sg]) },
    };
  }
  function casoCruce(r) {
    const b = r.uno([2, 3]), x0 = r.ent(2, 7), y0 = r.uno([1, 2, 3, 4, 5].filter(w => w !== x0)), s = x0 + y0, t = x0 + b * y0;
    return {
      pregunta: ['Los bordes de ', ...inP([1, 1, s]), ' y de ', ...inP([1, b, t]), ' se cruzan en un punto. ¿Cuál es?'],
      datos: [DD.cruce],
      opciones: opcionesDe([
        { id: 'c', texto: pt([x0, y0]), correcta: true },
        { id: 'orden', texto: pt([y0, x0]), error: 'TAL-ORDEN', siFuera: `Bien resolver el sistema. Pero el par se escribe (x; y), con x primero: x = ${f(x0)} e y = ${f(y0)}.` },
        { id: 'eje1', texto: pt([s, 0]), error: 'TAL-CORTE-EJE', siFuera: `Bien: ${pt([s, 0])} está en la recta x + y = ${f(s)}. Pero en la otra queda ${sust(1, b, s, 0)} = ${f(s)}, que no es ${f(t)}.` },
        { id: 'eje2', texto: pt([t, 0]), error: 'TAL-CORTE-EJE', siFuera: `Bien: ${pt([t, 0])} está en la recta ${lin(1, b)} = ${f(t)}. Pero en la otra queda ${f(t)} + 0 = ${f(t)}, que no es ${f(s)}.` },
      ]),
      solucion: { texto: 'Los bordes son dos rectas. Se restan las ecuaciones para eliminar x.', ecuacion: [`${b === 2 ? '' : f(b - 1)}y = ${f(t)} − ${f(s)} = ${f(t - s)}`, SEP, `y = ${f(y0)}`, SEP, `x = ${f(s)} − ${f(y0)} = ${f(x0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el punto donde se cruzan los dos bordes.' },
        { tipo: 'datos', texto: 'El borde de cada inecuación es su recta, con el signo igual.', ecuacion: [`x + y = ${f(s)}`, SEP, `${lin(1, b)} = ${f(t)}`] },
        { tipo: 'regla', texto: 'El cruce es el par (x; y) que cumple las dos ecuaciones: se resuelve el sistema.' },
        { tipo: 'cuentas', texto: 'Se resta la primera de la segunda, y se reemplaza y en la primera.', ecuacion: [`${b === 2 ? '' : f(b - 1)}y = ${f(t - s)}`, SEP, `y = ${f(y0)}`, SEP, `x = ${f(s)} − ${f(y0)} = ${f(x0)}`] },
        { tipo: 'sentido', texto: 'Se comprueba en la segunda recta.', ecuacion: [`${sust(1, b, x0, y0)} = ${f(t)}`] },
      ],
      respuesta: ['El punto ', MR(pt([x0, y0]))],
      _v: { tipo: 'cruce', s, b, t },
    };
  }
  function casoCuantos(r) {
    const s = r.ent(7, 10), m = r.ent(3, s - 2), red = r.uno([true, false]);
    const n = red ? r.ent(2, s - m - 1 > 1 ? s - m - 1 : 2) : r.ent(s - m + 1, s - 1);
    if (m + n === s || n < 2) return null;
    const cinco = m + n > s, N = cinco ? 5 : 4;
    const L = `x ≥ 0, y ≥ 0, x + y ≤ ${f(s)}, x ≤ ${f(m)} e y ≤ ${f(n)}`;
    const V = cinco ? [[0, 0], [m, 0], [m, s - m], [s - n, n], [0, n]] : [[0, 0], [m, 0], [m, n], [0, n]];
    const fuera = cinco ? `${pt([m, n])} no cumple x + y ≤ ${f(s)}, porque ${f(m)} + ${f(n)} = ${f(m + n)}` : `${pt([m, s - m])} no cumple y ≤ ${f(n)}`;
    return {
      pregunta: [`¿Cuántos vértices tiene la región de ${L}?`],
      datos: [DD.vertice],
      opciones: opcionesDe([
        { id: 'c', texto: f(N), correcta: true },
        { id: 'mas', texto: f(N + 1), error: 'VER', siFuera: `Bien buscar cruces de bordes. Pero un cruce solo es vértice si cumple todo: ${fuera}.` },
        { id: 'mas2', texto: f(N + 2), error: 'VER', siFuera: `Bien buscar cruces de bordes. Pero varios cruces caen fuera de la región: ${fuera}, y hay otro igual.` },
        { id: 'menos', texto: f(N - 1), error: 'TAL-SIN-ORIGEN', siFuera: 'Bien descartar los cruces de fuera. Pero el origen también es vértice: ahí se cruzan los bordes x = 0 e y = 0.' },
      ]),
      solucion: { texto: `Se hallan los cruces de bordes y se quedan los que cumplen todas las restricciones: ${V.map(pt).join(', ')}.`, ecuacion: [`${f(N)} vértices`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántas esquinas tiene la región.' },
        { tipo: 'regla', texto: 'Un vértice es el cruce de dos bordes que además cumple las demás restricciones.' },
        { tipo: 'cuentas', texto: `Los cruces que cumplen todo: ${V.map(pt).join(', ')}.`, ecuacion: [`${f(N)} vértices`] },
        { tipo: 'sentido', texto: `Un cruce que queda fuera: ${fuera}. ${cinco ? 'Por eso no se cuenta.' : `La restricción x + y ≤ ${f(s)} no recorta nada: la región es un rectángulo.`}` },
      ],
      dibujo: PLN({ rectas: [recta([1, 1, s]), recta([1, 0, m]), recta([0, 1, n])], alt: `Las rectas x + y = ${f(s)}, x = ${f(m)} e y = ${f(n)}, sin sombrear` }),
      respuesta: [MR(`${f(N)} vértices`)],
      _v: { tipo: 'cuantos', s, m, n },
    };
  }
  function casoArea(r) {
    const s = r.ent(6, 10), m = r.uno([2, 4, 6].filter(w => w < s)), A = m * s - m * m / 2;
    return {
      pregunta: [`¿Cuál es el área de la región de x ≥ 0, y ≥ 0, x + y ≤ ${f(s)} y x ≤ ${f(m)}?`],
      datos: [DD.vertice, DD.areas],
      opciones: opcionesDe([
        { id: 'c', texto: `${f(A)} u²`, correcta: true },
        { id: 'tri', texto: `${f(s * s / 2)} u²`, error: 'PL23', siFuera: `Bien el triángulo de x + y ≤ ${f(s)}: ${f(s)}·${f(s)}/2 = ${f(s * s / 2)}. Pero x ≤ ${f(m)} le corta la punta de la derecha.` },
        { id: 'rect', texto: `${f(m * s)} u²`, error: 'PL23', siFuera: `Bien la base ${f(m)} y la altura ${f(s)}. Pero la región no es el rectángulo entero: x + y ≤ ${f(s)} le corta una esquina.` },
        { id: 'parte', texto: `${f(m * (s - m))} u²`, error: 'TAL-AREA-PARTE', siFuera: `Bien el rectángulo de abajo, ${f(m)}·${f(s - m)} = ${f(m * (s - m))}. Pero encima queda un triángulo de base ${f(m)} y altura ${f(m)}.` },
      ]),
      solucion: { texto: `Los vértices son (0; 0), ${pt([m, 0])}, ${pt([m, s - m])} y ${pt([0, s])}: un rectángulo y un triángulo encima.`, ecuacion: [`${f(m)}·${f(s - m)} = ${f(m * (s - m))}`, SEP, `${f(m)}·${f(m)}/2 = ${f(m * m / 2)}`, SEP, `${f(m * (s - m))} + ${f(m * m / 2)} = ${f(A)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el área de la región factible, en unidades cuadradas.' },
        { tipo: 'datos', texto: `Los vértices: (0; 0), ${pt([m, 0])}, ${pt([m, s - m])} y ${pt([0, s])}. El cruce de x = ${f(m)} con x + y = ${f(s)} da y = ${f(s - m)}.` },
        { tipo: 'regla', texto: 'La región se parte en un rectángulo y un triángulo, y se suman sus áreas.' },
        { tipo: 'cuentas', texto: `El rectángulo mide ${f(m)} por ${f(s - m)}. El triángulo de encima tiene base ${f(m)} y altura ${f(m)}.`, ecuacion: [`${f(m)}·${f(s - m)} = ${f(m * (s - m))}`, SEP, `${f(m)}·${f(m)}/2 = ${f(m * m / 2)}`, SEP, `${f(m * (s - m))} + ${f(m * m / 2)} = ${f(A)}`] },
        { tipo: 'sentido', texto: `Es menos que el rectángulo entero de ${f(m)} por ${f(s)}, que mide ${f(m * s)}.` },
      ],
      dibujo: PLN({ regiones: [{ puntos: [[0, 0], [m, 0], [m, s - m], [0, s]] }], rectas: [recta([1, 1, s]), recta([1, 0, m])], alt: `La región bajo x + y = ${f(s)} y a la izquierda de x = ${f(m)}` }),
      respuesta: [MR(`${f(A)} u²`)],
      _v: { tipo: 'area', s, m },
    };
  }
  const TIPOS2 = [casoPertenece, casoCruce, casoCuantos, casoArea];

  // Ejemplos de la idea 2. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones C, A, E, B, D.
  const SIS = 'x ≥ 0, y ≥ 0';
  const EJEMPLOS_2 = [
    ej(1, 'Dos condiciones a la vez', '¿El plan (5; 4) cumple x + y ≤ 10 y x + 2y ≤ 14?', [DD.todas],
      [{ texto: 'Se reemplaza en las dos:', ecuacion: ['5 + 4 = 9', SEP, '9 ≤ 10: verdadero', SEP, '5 + 2·4 = 13', SEP, '13 ≤ 14: verdadero'] }], [MR('Sí: cumple las dos')]),
    ej(1, 'Falla una sola', '¿El punto (2; 7) está en la región de x + y ≤ 10 y x + 2y ≤ 14?', [DD.todas],
      [{ texto: 'Cumple la primera y falla la segunda:', ecuacion: ['2 + 7 = 9', SEP, '9 ≤ 10: verdadero', SEP, '2 + 2·7 = 16', SEP, '16 ≤ 14: falso'] }, { texto: 'Basta una que falle para quedar fuera.' }], [MR('No está en la región')]),
    ej(1, 'El cruce de dos bordes', '¿En qué punto se cruzan las rectas x + y = 7 y x = 3?', [DD.cruce],
      [{ texto: 'Se reemplaza x = 3 en la primera:', ecuacion: ['3 + y = 7', SEP, 'y = 4'] }], [MR('(3; 4)')]),
    ej(1, 'Cantidades que no bajan de cero', `¿El punto (−1; 5) está en la región de ${SIS} y x + y ≤ 6?`, [DD.todas, DD.noNeg],
      [{ texto: 'La suma cumple, porque −1 + 5 = 4. Pero x ≥ 0 no se cumple: −1 ≥ 0 es falso.' }], [MR('No: falla x ≥ 0')]),
    ej(1, 'Un vértice sobre el eje', `La región es ${SIS} y 2x + y ≤ 8. ¿Cuál es su vértice sobre el eje x, además del origen?`, [DD.vertice],
      [{ texto: 'Sobre el eje x, y vale 0. El borde 2x + y = 8 lo cruza donde:', ecuacion: ['2x + 0 = 8', SEP, 'x = 4'] }], [MR('(4; 0)')]),
    ej(2, 'El cruce por reducción', '¿En qué punto se cruzan los bordes de x + y ≤ 9 y x + 3y ≤ 15?', [DD.cruce],
      [{ texto: 'Se restan las ecuaciones de los bordes:', ecuacion: ['2y = 15 − 9 = 6', SEP, 'y = 3', SEP, 'x = 9 − 3 = 6'] }], [MR('(6; 3)')]),
    ej(2, 'Un cruce que no es vértice', `La región es ${SIS}, x + y ≤ 6 y x + 2y ≤ 8. ¿El punto (8; 0) es uno de sus vértices?`, [DD.vertice],
      [{ texto: 'Es el cruce del eje x con el borde x + 2y = 8. Falta comprobar la otra restricción:', ecuacion: ['8 + 0 = 8', SEP, '8 ≤ 6: falso'] }, { texto: 'El cruce queda fuera de la región: no es vértice.' }], [MR('No es vértice')]),
    ej(2, 'Los vértices de la región', `¿Cuáles son los vértices de la región de ${SIS}, x + y ≤ 6 y x ≤ 4?`, [DD.vertice],
      [{ texto: 'Cruces de bordes que cumplen todo: el origen; x = 4 con el eje x; x = 4 con x + y = 6; x + y = 6 con el eje y.', ecuacion: ['4 + y = 6', SEP, 'y = 2'] }, { texto: 'El cruce (6; 0) queda fuera, porque 6 ≤ 4 es falso.' }],
      [MR('(0; 0), (4; 0), (4; 2) y (0; 6)')], { figura: PLN({ rectas: [recta([1, 1, 6], {}, [0, 0, 8, 8]), recta([1, 0, 4], {}, [0, 0, 8, 8])], alt: 'Las rectas x + y = 6 y x = 4, sin sombrear' }, [0, 0, 8, 8]) }),
    ej(2, 'Las condiciones del taller', ['Un taller teje ', Xn, ' chompas e ', Yn, ' chalinas. Una chompa usa 3 ovillos y una chalina, 1; hay a lo más 24 ovillos. Además teje a lo más 10 prendas. ¿Qué sistema lo expresa?'], [DD.frases, DD.noNeg],
      [{ texto: 'Los ovillos: 3 por chompa y 1 por chalina, a lo más 24. Las prendas: a lo más 10. Y ninguna cantidad es negativa.', ecuacion: ['3x + y ≤ 24', SEP, 'x + y ≤ 10', SEP, 'x ≥ 0', SEP, 'y ≥ 0'] }], [MR('3x + y ≤ 24, x + y ≤ 10, x ≥ 0, y ≥ 0')]),
    ej(2, 'Área de un triángulo', `¿Cuál es el área de la región de ${SIS} y x + 2y ≤ 8?`, [DD.vertice, DD.areas],
      [{ texto: 'Los vértices son (0; 0), (8; 0) y (0; 4): un triángulo de base 8 y altura 4.', ecuacion: ['8·4/2 = 16'] }], [MR('16 u²')]),
    ej(3, 'Contar los vértices', `¿Cuántos vértices tiene la región de ${SIS}, x + y ≤ 8, x ≤ 6 e y ≤ 5?`, [DD.vertice],
      [{ texto: 'Los cruces que cumplen todo: (0; 0), (6; 0), (6; 2), (3; 5) y (0; 5).', ecuacion: ['6 + y = 8, y = 2', SEP, 'x + 5 = 8, x = 3'] },
        { texto: [letra('A'), ' cuenta también (6; 5), que no cumple x + y ≤ 8. ', letra('B'), ' olvida el origen. ', letra('D'), ' cuenta solo los cruces con x + y = 8, y ', letra('E'), ', todos los cruces de rectas.'] }],
      [letra('C'), ', ', MR('5 vértices')], { alternativas: ['6', '4', '5', '2', '8'] }),
    ej(3, 'Área con una esquina cortada', `¿Cuál es el área de la región de ${SIS}, x + y ≤ 10 y x ≤ 4?`, [DD.vertice, DD.areas],
      [{ texto: 'Vértices: (0; 0), (4; 0), (4; 6) y (0; 10). Un rectángulo de 4 por 6 y encima un triángulo de base 4 y altura 4.', ecuacion: ['4·6 = 24', SEP, '4·4/2 = 8', SEP, '24 + 8 = 32'] },
        { texto: [letra('B'), ' toma todo el triángulo de x + y ≤ 10. ', letra('C'), ' toma el rectángulo de 4 por 10. ', letra('D'), ' olvida el triángulo de encima, y ', letra('E'), ' cuenta solo ese triángulo.'] }],
      [letra('A'), ', ', MR('32 u²')], { alternativas: ['32 u²', '50 u²', '40 u²', '24 u²', '8 u²'] }),
    ej(3, 'El vértice de arriba', `En la región de ${SIS}, x + y ≤ 10, x + 3y ≤ 18 y x ≤ 8, ¿cuál es el vértice con mayor y fuera del eje y?`, [DD.vertice, DD.cruce],
      [{ texto: 'Es el cruce de x + y = 10 con x + 3y = 18:', ecuacion: ['2y = 18 − 10 = 8', SEP, 'y = 4', SEP, 'x = 10 − 4 = 6'] }, { texto: 'Cumple x ≤ 8, así que es vértice.' },
        { texto: [letra('A'), ' y ', letra('C'), ' están sobre el eje y, y ', letra('A'), ' ni cumple x + 3y ≤ 18. ', letra('B'), ' es el cruce de abajo, con y = 2. ', letra('D'), ' escribe el par al revés.'] }],
      [letra('E'), ', ', MR('(6; 4)')], { alternativas: ['(0; 10)', '(8; 2)', '(0; 6)', '(4; 6)', '(6; 4)'] }),
    ej(3, 'Soluciones enteras del sistema', ['Si ', Xn, ' e ', Yn, ' son enteros, ¿cuántos pares cumplen x ≥ 1, y ≥ 1 y x + y ≤ 4?'], [DD.todas],
      [{ texto: 'Con y = 1: x = 1, 2 y 3. Con y = 2: x = 1 y 2. Con y = 3: x = 1.', ecuacion: ['3 + 2 + 1 = 6'] },
        { texto: [letra('A'), ' deja fuera los tres pares del borde x + y = 4. ', letra('C'), ' cuenta también los pares con un cero, que no cumplen x ≥ 1 o y ≥ 1. ', letra('D'), ' hace las dos cosas, y ', letra('E'), ' olvida un par, como (1; 1).'] }],
      [letra('B'), ', ', MR('6 pares')], { alternativas: ['3', '6', '15', '10', '5'] }),
    ej(3, 'La restricción que sobra', `En la región de ${SIS}, x ≤ 3, y ≤ 4 y x + y ≤ 9, ¿cuántos vértices hay?`, [DD.vertice],
      [{ texto: 'El punto más lejano del rectángulo es (3; 4), y cumple la última restricción:', ecuacion: ['3 + 4 = 7', SEP, '7 ≤ 9: verdadero'] }, { texto: 'La recta x + y = 9 no toca el rectángulo: sus vértices son (0; 0), (3; 0), (3; 4) y (0; 4).' },
        { texto: [letra('A'), ' y ', letra('B'), ' cuentan cruces de x + y = 9 que quedan fuera, como (3; 6). ', letra('C'), ' olvida el origen. ', letra('E'), ' cuenta las restricciones.'] }],
      [letra('D'), ', ', MR('4 vértices')], { alternativas: ['6', '8', '3', '4', '5'] }),
  ];

  // «En el mundo» de la idea 2. Manual de Advertencias Publicitarias (D. S. 012-2018-SA) de la Ley 30021: parámetros de
  // la segunda etapa, vigentes desde el 17 de setiembre de 2021, para alimentos sólidos, por 100 g: azúcar total ≥ 10 g,
  // sodio ≥ 400 mg, grasas saturadas ≥ 4 g llevan octógono. Verificado el 10 dic: nota de Indecopi sobre la segunda columna
  // del artículo 4 del Manual (adhesivos permitidos hasta el 17 de marzo de 2022) y tabla de la notificación a la OMC.
  const MUNDO_2 = {
    hecho: 'Un alimento sin octógonos cumple varias condiciones a la vez',
    parrafos: [
      'En el Perú, los alimentos procesados llevan octógonos negros cuando pasan ciertos límites. Para un alimento sólido, por cada 100 gramos, hay octógono si el azúcar llega a 10 gramos, si el sodio llega a 400 miligramos o si las grasas saturadas llegan a 4 gramos.',
      ['Un paquete sale sin octógonos solo si queda debajo de todos los límites a la vez. Con x gramos de azúcar e y miligramos de sodio, dos de esas condiciones son:',
        { linea: [Xn, ' < 10', SEP, Yn, ' < 400'] },
        'Los alimentos que cumplen las dos forman una región del plano, y basta fallar una sola condición para quedar fuera de ella.'],
    ],
    pregunta: {
      texto: 'Unas galletas tienen, por cada 100 g, 9 g de azúcar y 420 mg de sodio. Mirando solo esas dos condiciones, ¿llevan octógono?',
      opciones: [
        { id: 'c', texto: 'Sí, uno: fallan la condición del sodio', correcta: true },
        { id: 'no', texto: 'No: cumplen la condición del azúcar', error: 'UNA', siFuera: 'Es cierto que 9 < 10 se cumple. Pero estar en la región exige cumplir todas: 420 < 400 es falso, y eso basta para el octógono de sodio.' },
        { id: 'dos', texto: 'Sí, dos: están cerca de los dos límites', error: 'VIS', siFuera: 'Es cierto que 9 queda cerca de 10. Pero cerca no es pasarse: 9 < 10 se cumple. Solo falla el sodio, porque 420 < 400 es falso.' },
      ],
      porque: 'El punto (9; 420) cumple x < 10 y no cumple y < 400. Queda fuera de la región, y el octógono es el de la condición que falló.',
    },
    fuente: 'Ley 30021 y su Manual de Advertencias Publicitarias (D. S. 012-2018-SA), parámetros vigentes desde setiembre de 2021.',
    voz: 'Para salir sin octógonos hay que cumplir todo.',
  };

  // El juego: el plan con las dos condiciones (los litros y la hornilla). El punto va relleno si cumple las dos.
  const dibujo2 = v => {
    const p = [v.x, v.y], ok = cumpleTodas([R_CARGA, R_GAS], p);
    return { datos: { termos: { x: v.x, y: v.y, tope: 12 }, ejes: EJN(),
      rectas: [recta(R_CARGA, { rotulo: 'litros', en: [1, 9], pos: 'ne' }), recta(R_GAS, { rotulo: 'hornilla', en: [10.2, 2.1], pos: 'ne' })],
      puntos: [{ x: v.x, y: v.y, hueco: !ok, grande: true, guias: true }],
      alt: `El plan (${f(v.x)}; ${f(v.y)}) con las rectas de los litros y de la hornilla: ${ok ? 'cumple las dos' : 'falla alguna'}` }, estado: {} };
  };
  const region2 = (o = {}) => PLN({
    regiones: o.region ? [{ puntos: o.tres ? V_CARRO : poli(CARRO2), desde: o.desdeRegion }] : [],
    rectas: [recta(R_CARGA, { desde: o.d1 }), recta(R_GAS, { desde: o.d2 }), o.tres ? recta(R_TERMO, { desde: o.d3 }) : null],
    puntos: (o.puntos || []),
    alt: o.alt,
  });
  const idea2 = {
    id: 'region-factible',
    titulo: 'Lo que cumple todo junto',
    pregunta: '¿Qué planes quedan cuando hay varias condiciones a la vez?',
    temas: ['Sistemas de inecuaciones', 'Región factible'],
    pieza: 'alg-region',
    aprendizaje: 'La región factible reúne los puntos que cumplen todas las restricciones; sus vértices son cruces de bordes que cumplen las demás.',
    actividad: 'Buscar planes del carrito que cumplan el límite de litros y el de la hornilla.',
    // Lee: las dos condiciones y el vocabulario. No habla de la tercera condición ni de cruces que quedan fuera.
    lee: {
      tarjetas: [
        { titulo: 'Ahora hay dos condiciones', texto: 'El carrito sigue cargando a lo más 10 litros. Además, doña Rosa tiene 140 minutos de hornilla: hervir un litro de emoliente le toma 10 minutos y uno de quinua, 20. Cada condición que limita un plan se llama restricción.',
          pieza: 'alg-region', dibujo: CARRITO({ cartel: { titulo: 'Límites', lineas: ['10 litros', '140 min', 'de hornilla'] } }) },
        { titulo: 'La hornilla, en símbolos', texto: 'Los minutos que gasta un plan son 10 por cada litro de emoliente más 20 por cada litro de quinua, y no pueden pasar de 140. Al dividir todo entre 10, queda una inecuación más corta que dice lo mismo.',
          ecuacion: ['10', Xn, ' + 20', Yn, ' ≤ 140', SEP, ...inP(R_GAS)] },
        { titulo: 'Todas a la vez', texto: 'Un plan sirve solo si cumple todas las restricciones juntas. También cuentan dos que casi no se dicen: los litros no pueden ser negativos. Los puntos que cumplen todo forman la región factible, y sus esquinas se llaman vértices.',
          ecuacion: [Xn, ' ≥ 0', SEP, Yn, ' ≥ 0'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el plano hay dos rectas: el borde de los litros y el borde de la hornilla. Mueve el plan y lee qué restricción cumple y cuál no. Busca dónde un plan deja las dos justo en su límite.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Dos restricciones: a lo más 10 litros y a lo más 140 minutos de hornilla. Mueve el plan y mira cuáles cumple.',
      mision: {
        texto: 'Encuentra el plan que deja las dos restricciones justo en su límite.',
        logrado: v => v.x === 6 && v.y === 4,
        bien: 'Listo: ese plan está sobre las dos rectas a la vez, en su cruce.',
      },
      voz: 'Un plan sirve solo si cumple las dos.',
      leyenda: [{ s: Xn, t: 'litros de emoliente' }, { s: Yn, t: 'litros de quinua' }, { s: 'litros', t: 'el borde de la carga' }, { s: 'hornilla', t: 'el borde de los minutos' }],
      controles: [
        { id: 'x', etiqueta: 'x: emoliente', min: 0, max: 12, paso: 1, inicio: 2, unidad: 'L', decimales: 0, color: 'c-o' },
        { id: 'y', etiqueta: 'y: quinua', min: 0, max: 10, paso: 1, inicio: 3, unidad: 'L', decimales: 0, color: 'c-i' },
      ],
      dibujo: dibujo2,
      lectura: v => { const a = v.x + v.y, b = v.x + 2 * v.y; return [`Litros: ${f(a)} ${a <= 10 ? '≤' : '>'} 10. Hornilla: ${f(10 * b)} min ${b <= 14 ? '≤' : '>'} 140 min`]; },
      minimo: 4,
    },
    predice: {
      pregunta: ['Doña Rosa cambia el termo de emoliente por uno de 8 litros: ', Xn, ' ≤ 8. La recta x = 8 cruza a las otras dos en (8; 2) y (8; 3). ¿Cuál de esos cruces es esquina de la región factible?'],
      datos: ['Las restricciones: x ≥ 0, y ≥ 0, x + y ≤ 10, x + 2y ≤ 14 y x ≤ 8', 'x: litros de emoliente; y: litros de quinua'],
      voz: 'Un cruce de rectas, ¿siempre es esquina?',
      opciones: [
        { id: 'c', texto: 'Solo (8; 2)', correcta: true },
        { id: 'alto', texto: 'Solo (8; 3)', error: 'VIS', siFuera: 'Es cierto que (8; 3) cumple la hornilla justo: 8 + 2·3 = 14. Pero suma 11 litros, y 11 ≤ 10 es falso: queda fuera de la región.' },
        { id: 'dos', texto: 'Los dos: todo cruce de bordes es esquina', error: 'VER', siFuera: 'Es cierto que una esquina siempre es un cruce de dos bordes. Pero el cruce además debe cumplir las otras restricciones, y (8; 3) suma 11 litros.' },
        { id: 'ninguno', texto: 'Ninguno: la región no cambia', error: 'PL23', siFuera: 'Sería cierto si la restricción nueva no recortara nada. Pero antes valían planes como (10; 0), que ahora no cumplen x ≤ 8.' },
      ],
      dibujo: region2({ tres: true, puntos: [{ x: 8, y: 2, hueco: true, rotulo: '(8; 2)', pos: 'sw' }, { x: 8, y: 3, hueco: true, rotulo: '(8; 3)', pos: 'ne' }], alt: 'Las rectas x + y = 10, x + 2y = 14 y x = 8, con los cruces (8; 2) y (8; 3), sin sombrear' }),
      revelar: region2({ tres: true, region: true, puntos: [{ x: 8, y: 2, rotulo: '(8; 2)', pos: 'sw' }, { x: 8, y: 3, hueco: true, rotulo: '(8; 3) fuera', pos: 'ne' }], alt: 'La región factible sombreada: (8; 2) es una de sus esquinas y (8; 3) queda fuera' }),
      coincide: 'Coincide: (8; 2) cumple todo y (8; 3) suma 11 litros, más de 10.',
      noCoincide: 'Revisemos: (8; 2) suma 10 litros y gasta 120 minutos de hornilla: cumple. (8; 3) suma 11 litros: no cumple.',
    },
    mira: {
      pieza: 'alg-region',
      datos: region2({ tres: true, region: true, d1: 1, d2: 2, d3: 3, desdeRegion: 4, alt: 'La región factible del carrito con sus cinco vértices',
        puntos: [{ x: 8, y: 3, hueco: true, rotulo: '(8; 3)', pos: 'ne', desde: 3 }, { x: 8, y: 2, rotulo: '(8; 2)', pos: 'o', desde: 3 }, { x: 6, y: 4, rotulo: '(6; 4)', pos: 'sw', desde: 5 }, { x: 0, y: 7, rotulo: '(0; 7)', pos: 'e', desde: 5 }, { x: 8, y: 0, rotulo: '(8; 0)', pos: 'nw', desde: 5 }, { x: 0, y: 0, desde: 5 }] }).datos,
      voz: 'Cada restricción recorta un poco más.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La carga: valen los planes del lado del origen de la recta x + y = 10.', ecuacion: inP(R_CARGA) },
        { estado: { corte: 2 }, texto: 'La hornilla: valen los del lado del origen de la recta x + 2y = 14.', ecuacion: inP(R_GAS) },
        { estado: { corte: 3 }, texto: 'El termo nuevo: valen los planes a la izquierda de x = 8. Su recta cruza a las otras en (8; 2) y en (8; 3).', ecuacion: [Xn, ' ≤ 8'] },
        { estado: { corte: 4 }, texto: 'La región factible es lo que cumple todo, también x ≥ 0 e y ≥ 0. El cruce (8; 3) queda fuera: suma 11 litros.', ecuacion: ['8 + 3 = 11', SEP, '11 ≤ 10: falso'] },
        { estado: { corte: 5 }, texto: 'Las esquinas son los cruces que cumplen todo. La de arriba sale del sistema de las dos primeras rectas: se restan y queda y = 4.', ecuacion: ['y = 14 − 10 = 4', SEP, 'x = 10 − 4 = 6'] },
      ],
    },
    regla: {
      texto: 'Un sistema de inecuaciones pide cumplir todas sus restricciones a la vez. Los puntos que lo logran forman la región factible. Un vértice es el cruce de dos bordes que además cumple las demás restricciones: se halla resolviendo el sistema de las dos rectas y comprobando el punto en las otras.',
      ecuacion: [Xn, ' ≥ 0, ', Yn, ' ≥ 0', SEP, ...inP(R_CARGA), SEP, ...inP(R_GAS), SEP, Xn, ' ≤ 8', SEP, 'vértices: (0; 0), (8; 0), (8; 2), (6; 4), (0; 7)'],
      condicion: 'se cuentan todas las restricciones, también las que el enunciado da por obvias, como x ≥ 0 e y ≥ 0 cuando las cantidades no pueden ser negativas.',
      voz: 'Cruce de bordes que cumple lo demás: vértice.',
      dibujo: region2({ tres: true, region: true, alt: 'La región factible del carrito con sus cinco vértices marcados',
        puntos: [{ x: 8, y: 2, rotulo: '(8; 2)', pos: 'o' }, { x: 6, y: 4, rotulo: '(6; 4)', pos: 'sw' }, { x: 0, y: 7, rotulo: '(0; 7)', pos: 'e' }, { x: 8, y: 0, rotulo: '(8; 0)', pos: 'nw' }, { x: 0, y: 0 }] }),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'alg-region', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'alg-region', voz: 'Cada punto o cruce, contra todas las restricciones.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: posible no es lo mejor (la ganancia de cada plan) ----------
  // Objeto: el carrito con su pizarra de ganancias. Cambia: el plan (x; y). · Permanece: la región factible y
  // Z = 3x + 4y. · Progresa: el valor de Z de cada plan. · Se reserva: dónde están todos los planes con otro valor de Z
  // (la predicción). · Debe verse: planes distintos pueden valer lo mismo, y esos planes están en fila.
  // Errores: OBJ (compara litros y no soles) · FAC (todo plan posible vale igual) · TAL-CRUZA (cada coeficiente con la
  // otra variable) · TAL-UN-TERMINO (multiplica solo el primero) · TAL-GIRA (la recta de nivel gira en vez de
  // correrse) · TAL-SENTIDO (se corre al revés) · TAL-PASO (se mueve sin cruzar los coeficientes) · TAL-K (da el valor
  // de Z y no el corte). Hipótesis.
  const ZP = 3, ZQ = 4, Zc = Zde(ZP, ZQ);
  const zP = (p, q) => [Zn, ' = ', ...linP(p, q)];
  const zT = (p, q) => `Z = ${lin(p, q)}`;
  const NEGOCIOS = [
    { quien: 'Doña Rosa', gana: 'gana', x: 'litro de emoliente', y: 'litro de quinua', xs: 'litros de emoliente', ys: 'litros de quinua' },
    { quien: 'Un taller', gana: 'gana', x: 'chompa', y: 'chalina', xs: 'chompas', ys: 'chalinas' },
    { quien: 'Una panadería', gana: 'gana', x: 'torta', y: 'queque', xs: 'tortas', ys: 'queques' },
  ];
  function casoEvaluar(r) {
    const N = r.uno(NEGOCIOS), p = r.ent(2, 9), q = r.uno([2, 3, 4, 5, 6, 7, 8, 9].filter(w => w !== p)), x0 = r.ent(2, 9), y0 = r.uno([2, 3, 4, 5, 6, 7, 8].filter(w => w !== x0));
    const Z0 = p * x0 + q * y0, cruza = q * x0 + p * y0, uno = p * x0 + y0, suma = x0 + y0;
    if (new Set([Z0, cruza, uno, suma]).size < 4) return null;
    return {
      pregunta: [`${N.quien} ${N.gana} S/ ${f(p)} por ${N.x} y S/ ${f(q)} por ${N.y}: `, ...zP(p, q), `. ¿Cuánto vale Z con ${f(x0)} ${N.xs} y ${f(y0)} ${N.ys}?`],
      datos: [DD.valor],
      opciones: opcionesDe([
        { id: 'c', texto: `S/ ${f(Z0)}`, correcta: true },
        { id: 'cruza', texto: `S/ ${f(cruza)}`, error: 'TAL-CRUZA', siFuera: `Bien multiplicar y sumar. Pero ${f(p)} va con x, que vale ${f(x0)}, y ${f(q)} con y. Cruzados, eso da ${sust(q, p, x0, y0)} = ${f(cruza)}.` },
        { id: 'uno', texto: `S/ ${f(uno)}`, error: 'TAL-UN-TERMINO', siFuera: `Bien el primer término, ${f(p)}·${f(x0)} = ${f(p * x0)}. Pero y también se multiplica por su ganancia: ${f(q)}·${f(y0)} = ${f(q * y0)}.` },
        { id: 'suma', texto: `S/ ${f(suma)}`, error: 'OBJ', siFuera: `Bien juntar las dos cantidades. Pero ${f(x0)} + ${f(y0)} = ${f(suma)} cuenta unidades, no soles: falta multiplicar cada una por su ganancia.` },
      ]),
      solucion: { texto: 'Se reemplazan x e y en Z.', ecuacion: [`Z = ${sust(p, q, x0, y0)}`, SEP, `Z = ${f(p * x0)} + ${f(q * y0)} = ${f(Z0)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el valor de Z, la ganancia en soles, para un plan.' },
        { tipo: 'datos', texto: `El plan es ${pt([x0, y0])}: x = ${f(x0)} e y = ${f(y0)}.`, ecuacion: zP(p, q) },
        { tipo: 'regla', texto: 'El valor de Z en un plan se halla reemplazando x e y en su expresión.' },
        { tipo: 'cuentas', texto: 'Cada cantidad por su ganancia, y se suman:', ecuacion: [`Z = ${sust(p, q, x0, y0)}`, SEP, `Z = ${f(p * x0)} + ${f(q * y0)} = ${f(Z0)}`] },
        { tipo: 'sentido', texto: `El resultado está en soles: ${f(p * x0)} por lo primero y ${f(q * y0)} por lo segundo.` },
      ],
      respuesta: ['Z = ', MR(`S/ ${f(Z0)}`)],
      _v: { tipo: 'evaluar', p, q, x0, y0 },
    };
  }
  function casoMismoNivel(r) {
    const p = r.ent(1, 4), q = r.uno([1, 2, 3, 4, 5].filter(w => w !== p && mcd(w, p) === 1)), x0 = r.ent(1, 5), y0 = r.ent(p + 1, 9);
    if (x0 === y0) return null;
    const Z = Zde(p, q), k = Z([x0, y0]), buena = [x0 + q, y0 - p], swap = [y0, x0], suma = [x0 + 1, y0 - 1], paso = [x0 + p, y0 - q];
    if (paso[1] < 0 || [swap, suma, paso].some(w => Z(w) === k)) return null;
    const lista = r.mezclar([buena, swap, suma, paso]);
    const mal = (w, bien) => `${bien} Pero en ${pt(w)} queda ${sust(p, q, w[0], w[1])} = ${f(Z(w))}, que no es ${f(k)}.`;
    return {
      pregunta: ['Con ', ...zP(p, q), `, ¿cuál de estos puntos está en la misma recta de nivel que ${pt([x0, y0])}?`],
      enunciado: ['Con ', ...zP(p, q), `, ¿cuál de estos puntos está en la misma recta de nivel que ${pt([x0, y0])}? Son ${lista.slice(0, 3).map(pt).join(', ')} y ${pt(lista[3])}.`],
      datos: [DD.nivel, DD.valor],
      opciones: opcionesDe([
        { id: 'c', texto: pt(buena), correcta: true },
        { id: 'swap', texto: pt(swap), error: 'TAL-ORDEN', siFuera: mal(swap, 'Bien usar los mismos dos números.') },
        { id: 'suma', texto: pt(suma), error: 'OBJ', siFuera: mal(suma, 'Bien: ese punto tiene la misma suma x + y.') },
        { id: 'paso', texto: pt(paso), error: 'TAL-PASO', siFuera: mal(paso, 'Bien subir una coordenada y bajar la otra.') },
      ]),
      solucion: { texto: `En ${pt([x0, y0])}, Z vale ${f(k)}. Se busca el punto que da lo mismo.`, ecuacion: [`${sust(p, q, x0, y0)} = ${f(k)}`, SEP, `${pt(buena)}: ${sust(p, q, buena[0], buena[1])} = ${f(k)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden otro punto con el mismo valor de Z que ${pt([x0, y0])}.` },
        { tipo: 'regla', texto: 'Una recta de nivel junta los puntos donde Z vale un mismo número k.' },
        { tipo: 'cuentas', texto: `Primero, el valor de Z en ${pt([x0, y0])}:`, ecuacion: [`${sust(p, q, x0, y0)} = ${f(k)}`] },
        { tipo: 'cuentas', texto: 'Después, Z en cada punto de la lista:', ecuacion: lista.map(w => `${pt(w)}: ${sust(p, q, w[0], w[1])} = ${f(Z(w))}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []) },
        { tipo: 'sentido', texto: `Solo ${pt(buena)} da ${f(k)}: al subir x en ${f(q)} y bajar y en ${f(p)}, lo que se gana por un lado se pierde por el otro.` },
      ],
      respuesta: ['El punto ', MR(pt(buena))],
      _v: { tipo: 'mismoNivel', p, q, x0, y0 },
    };
  }
  function casoMejor(r) {
    const p = r.ent(2, 6), q = r.uno([2, 3, 4, 5, 6, 7].filter(w => w !== p)), Z = Zde(p, q);
    const ps = []; for (let k = 0; k < 30 && ps.length < 4; k++) { const w = [r.ent(0, 8), r.ent(0, 8)]; if (!ps.some(u => Z(u) === Z(w) || (u[0] === w[0] && u[1] === w[1]))) ps.push(w); }
    if (ps.length < 4) return null;
    const ord = ps.slice().sort((u, w) => Z(w) - Z(u)), buena = ord[0], masU = ps.slice().sort((u, w) => (w[0] + w[1]) - (u[0] + u[1]))[0];
    if (masU === buena || ps.filter(w => w[0] + w[1] === masU[0] + masU[1]).length > 1) return null;
    const lista = r.mezclar(ps);
    return {
      pregunta: ['Los planes ', lista.slice(0, 3).map(pt).join(', '), ` y ${pt(lista[3])} son posibles. ¿Cuál da el mayor valor de `, ...zP(p, q), '?'],
      datos: [DD.valor],
      opciones: opcionesDe([{ id: 'c', texto: pt(buena), correcta: true },
        ...ord.slice(1).map((w, k) => ({ id: `m${k}`, texto: pt(w), error: w === masU ? 'OBJ' : 'FAC', siFuera: `${w === masU ? `Bien: ${pt(w)} es el plan con más unidades, ${f(w[0] + w[1])}.` : 'Bien elegir un plan posible.'} Pero ahí Z es ${sust(p, q, w[0], w[1])} = ${f(Z(w))}, y en ${pt(buena)} es ${f(Z(buena))}.` }))]),
      solucion: { texto: 'Se evalúa Z en cada plan y se comparan los valores.', ecuacion: lista.map(w => `${pt(w)}: ${sust(p, q, w[0], w[1])} = ${f(Z(w))}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []) },
      pasos: [
        { tipo: 'pide', texto: 'Piden el plan con el mayor valor de Z entre cuatro planes posibles.' },
        { tipo: 'regla', texto: 'Que un plan sea posible no lo hace el mejor. Se evalúa Z en cada uno y se compara.' },
        { tipo: 'cuentas', texto: 'El valor de Z en cada plan:', ecuacion: lista.map(w => `${pt(w)}: ${sust(p, q, w[0], w[1])} = ${f(Z(w))}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []) },
        { tipo: 'sentido', texto: `El mayor es ${f(Z(buena))}, en ${pt(buena)}. El plan con más unidades, ${pt(masU)}, da solo ${f(Z(masU))}.` },
      ],
      respuesta: ['El plan ', MR(pt(buena))],
      _v: { tipo: 'mejor', p, q, puntos: ps },
    };
  }
  function casoCorteNivel(r) {
    const p = r.ent(2, 5), q = r.uno([2, 3, 4, 5, 6].filter(w => w !== p)), x1 = q * r.ent(1, 2), y1 = p * r.ent(1, 3), k = p * x1 + q * y1, m = k / q, cx = k / p;
    if (new Set([m, k, cx, y1]).size < 4) return null;
    return {
      pregunta: ['La recta de nivel de ', ...zP(p, q), ` que pasa por ${pt([x1, y1])} corta al eje y en el punto (0; m). ¿Cuánto vale m?`],
      datos: [DD.nivel, DD.valor, 'm: la altura del punto donde la recta corta al eje y'],
      opciones: opcionesDe([
        { id: 'c', texto: f(m), correcta: true },
        { id: 'k', texto: f(k), error: 'TAL-K', siFuera: `Bien hallar el valor de Z en el punto: ${sust(p, q, x1, y1)} = ${f(k)}. Pero ese es k; en el eje y, x vale 0 y queda ${f(q)}m = ${f(k)}.` },
        { id: 'cx', texto: f(cx), error: 'TAL-CORTE-EJE', siFuera: `Bien usar k = ${f(k)}. Pero ${f(k)} entre ${f(p)} es el corte con el eje x. En el eje y se divide entre ${f(q)}.` },
        { id: 'y1', texto: f(y1), error: 'VIS', siFuera: `Bien mirar la altura del punto. Pero la recta no es horizontal: al ir hasta x = 0, y cambia. Hay que usar k = ${f(k)}.` },
      ]),
      solucion: { texto: 'Primero k, el valor de Z en el punto. En el eje y, x vale 0.', ecuacion: [`k = ${sust(p, q, x1, y1)} = ${f(k)}`, SEP, `${f(q)}m = ${f(k)}`, SEP, `m = ${f(m)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden dónde corta al eje y la recta de nivel que pasa por un punto.' },
        { tipo: 'regla', texto: 'En toda la recta de nivel, Z vale el mismo número k: el que vale en el punto dado.' },
        { tipo: 'cuentas', texto: 'El valor de Z en el punto:', ecuacion: [`k = ${sust(p, q, x1, y1)} = ${f(k)}`] },
        { tipo: 'cuentas', texto: 'En el eje y, x vale 0. Se reemplaza (0; m) en la recta de nivel:', ecuacion: [`${f(q)}m = ${f(k)}`, SEP, `m = ${f(m)}`] },
        { tipo: 'sentido', texto: `Se comprueba: en (0; ${f(m)}), Z vale ${f(q)}·${f(m)} = ${f(k)}, lo mismo que en ${pt([x1, y1])}.` },
      ],
      respuesta: ['m = ', MR(f(m))],
      _v: { tipo: 'corte', p, q, x1, y1 },
    };
  }
  const TIPOS3 = [casoEvaluar, casoMismoNivel, casoMejor, casoCorteNivel];

  // Ejemplos de la idea 3. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones D, B, E, A, C.
  const EJEMPLOS_3 = [
    ej(1, 'El valor de un plan', ['Con ', ...zP(3, 4), ', ¿cuánto vale Z en el plan (2; 5)?'], [DD.valor],
      [{ texto: 'Se reemplazan x = 2 e y = 5:', ecuacion: ['Z = 3·2 + 4·5', SEP, 'Z = 6 + 20 = 26'] }], ['Z = ', MR('26')]),
    ej(1, 'Escribir la función objetivo', ['Un taller gana S/ 30 por chompa y S/ 20 por chalina. Con ', Xn, ' chompas e ', Yn, ' chalinas, ¿cuál es su ganancia Z?'], ['Z: la ganancia total, en soles'],
      [{ texto: 'Cada chompa aporta 30 y cada chalina, 20. Se suman los dos aportes.' }], [MR('Z = 30x + 20y')]),
    ej(1, 'Solo de una bebida', ['Con ', ...zP(3, 4), ', ¿cuánto vale Z en el plan (8; 0)?'], [DD.valor],
      [{ texto: 'Con y = 0, el segundo término no aporta:', ecuacion: ['Z = 3·8 + 4·0 = 24'] }], ['Z = ', MR('24')]),
    ej(1, 'Comparar dos planes', ['Con ', ...zP(5, 2), ', ¿qué plan vale más: (4; 1) o (1; 4)?'], [DD.valor],
      [{ texto: 'Se evalúa Z en los dos:', ecuacion: ['(4; 1): 5·4 + 2·1 = 22', SEP, '(1; 4): 5·1 + 2·4 = 13'] }, { texto: 'Los dos planes tienen 5 unidades, pero no valen lo mismo.' }], [MR('(4; 1), con Z = 22')]),
    ej(1, 'Un punto de la recta', ['¿El punto (4; 3) está en la recta de nivel Z = 24 de ', ...zP(3, 4), '?'], [DD.nivel, DD.valor],
      [{ texto: 'Se evalúa Z en el punto:', ecuacion: ['3·4 + 4·3 = 24'] }, { texto: 'Da justo 24: el punto está en esa recta de nivel.' }], [MR('Sí está')]),
    ej(2, 'Mismo valor, otro plan', ['Con ', ...zP(2, 3), ', el plan (6; 2) vale 18. ¿Cuánto debe valer y para que el plan (3; y) valga lo mismo?'], [DD.nivel, DD.valor],
      [{ texto: 'Se iguala Z a 18 con x = 3:', ecuacion: ['2·3 + 3y = 18', SEP, '3y = 12', SEP, 'y = 4'] }], ['y = ', MR('4')]),
    ej(2, 'Cortes de una recta de nivel', ['¿En qué puntos corta a los ejes la recta de nivel Z = 30 de ', ...zP(5, 6), '?'], [DD.nivel],
      [{ texto: 'En el eje x, y vale 0. En el eje y, x vale 0.', ecuacion: ['5x = 30, x = 6', SEP, '6y = 30, y = 5'] }], [MR('(6; 0) y (0; 5)')]),
    ej(2, 'Dos rectas de nivel', ['Para ', ...zP(2, 1), ', ¿cuál de las rectas de nivel Z = 6 y Z = 10 queda más lejos del origen?'], [DD.nivel],
      [{ texto: 'Se comparan sus cortes con el eje x:', ecuacion: ['2x = 6, x = 3', SEP, '2x = 10, x = 5'] }, { texto: 'Las dos tienen la misma inclinación. La de Z = 10 corta más lejos: está más lejos del origen.' }], [MR('La de Z = 10')],
      { figura: PLN({ rectas: [recta([2, 1, 6], { color: 'f', rotulo: '?', en: [2, 2], pos: 'ne' }, [0, 0, 8, 8]), recta([2, 1, 10], { color: 'f', rotulo: '?', en: [3, 4], pos: 'ne' }, [0, 0, 8, 8])], alt: 'Dos rectas de nivel paralelas, sin decir cuál es cuál' }, [0, 0, 8, 8]) }),
    ej(2, 'Costo en vez de ganancia', ['Una granja compra ', Xn, ' sacos de maíz a S/ 80 e ', Yn, ' sacos de afrecho a S/ 50. ¿Cuánto gasta con el plan (3; 4)?'], [DD.valor, 'Z: el costo total, en soles'],
      [{ texto: 'La función objetivo es el costo:', ecuacion: zP(80, 50) }, { texto: 'En el plan (3; 4):', ecuacion: ['Z = 80·3 + 50·4', SEP, 'Z = 240 + 200 = 440'] }], ['Z = ', MR('S/ 440')]),
    ej(2, 'Cambiar una por otra', ['Con ', ...zP(3, 4), ', un plan baja 4 unidades de x. ¿Cuántas unidades de y debe subir para valer lo mismo?'], [DD.nivel],
      [{ texto: 'Bajar 4 de x quita 3·4 = 12 de Z. Para recuperarlo con y:', ecuacion: ['4y = 12', SEP, 'y = 3'] }], [MR('3 unidades')]),
    ej(3, 'Hallar una ganancia', ['En ', Zn, ' = p', Xn, ' + 4', Yn, ', los planes (6; 1) y (2; 6) valen lo mismo. ¿Cuánto vale p?'], [DD.nivel, DD.valor, 'p: lo que aporta a Z cada unidad de x'],
      [{ texto: 'Se igualan los dos valores de Z:', ecuacion: ['6p + 4·1 = 2p + 4·6', SEP, '6p + 4 = 2p + 24', SEP, '4p = 20', SEP, 'p = 5'] },
        { texto: [letra('A'), ' pasa el 4 sin cambiarle el signo: 4p = 28. ', letra('B'), ' olvida multiplicar por 4 la y: 6p + 1 = 2p + 6. ', letra('C'), ' divide 20 entre 2, y ', letra('E'), ' entre 1.'] }],
      [letra('D'), ', ', MR('p = 5')], { alternativas: ['7', '1,25', '10', '5', '20'] }),
    ej(3, 'El plan más rendidor', ['Una panadería gana S/ 12 por torta y S/ 5 por queque. ¿Cuál de estos planes posibles le da más ganancia?'], [DD.valor, 'x: número de tortas; y: número de queques'],
      [{ texto: 'Con Z = 12x + 5y, se evalúa cada plan:', ecuacion: ['(2; 9): 24 + 45 = 69', SEP, '(5; 3): 60 + 15 = 75', SEP, '(0; 14): 0 + 70 = 70', SEP, '(4; 5): 48 + 25 = 73', SEP, '(3; 7): 36 + 35 = 71'] },
        { texto: [letra('A'), ' da 69 y ', letra('E'), ', 71. ', letra('C'), ' es el de más unidades, 14, pero da 70. ', letra('D'), ' da 73.'] }],
      [letra('B'), ', ', MR('(5; 3)')], { alternativas: ['(2; 9)', '(5; 3)', '(0; 14)', '(4; 5)', '(3; 7)'] }),
    ej(3, 'La recta por un punto', ['La recta de nivel de ', ...zP(4, 6), ' que pasa por (3; 2) corta al eje x en (n; 0). ¿Cuánto vale n?'], [DD.nivel, DD.valor, 'n: el punto donde la recta corta al eje x'],
      [{ texto: 'El valor de Z en el punto, y después el corte con y = 0:', ecuacion: ['k = 4·3 + 6·2 = 24', SEP, '4n = 24', SEP, 'n = 6'] },
        { texto: [letra('A'), ' divide entre 6: es el corte con el eje y. ', letra('B'), ' da k. ', letra('C'), ' da la x del punto, y ', letra('D'), ' suma las coordenadas.'] }],
      [letra('E'), ', ', MR('n = 6')], { alternativas: ['4', '24', '3', '5', '6'] }),
    ej(3, 'Sube un precio', ['Los planes (5; 2) y (2; 5) se evalúan con ', ...zP(3, 3), '. Si la ganancia por unidad de x sube a 5, ¿en cuánto supera el primer plan al segundo?'], [DD.valor],
      [{ texto: 'Antes valían lo mismo, 21. Con Z = 5x + 3y:', ecuacion: ['(5; 2): 25 + 6 = 31', SEP, '(2; 5): 10 + 15 = 25', SEP, '31 − 25 = 6'] },
        { texto: [letra('B'), ' cree que siguen empatados. ', letra('C'), ' da lo que sube el primer plan. ', letra('D'), ' da el nuevo valor del primero, y ', letra('E'), ', lo que sube el segundo.'] }],
      [letra('A'), ', ', MR('en 6')], { alternativas: ['6', '0', '10', '31', '4'] }),
    ej(3, 'Ganancia en cientos', ['Un taller gana, en cientos de soles, ', ...zP(2, 3), ' con ', Xn, ' mesas e ', Yn, ' sillones. ¿Cuántos soles gana con 4 mesas y 2 sillones?'], [DD.valor, '1 ciento de soles: S/ 100'],
      [{ texto: 'Se evalúa Z y se pasa de cientos a soles:', ecuacion: ['Z = 2·4 + 3·2 = 14', SEP, '14·100 = 1400'] },
        { texto: [letra('A'), ' deja la respuesta en cientos. ', letra('B'), ' cruza los coeficientes: 3·4 + 2·2 = 16. ', letra('D'), ' multiplica por 1000, y ', letra('E'), ' suma las unidades.'] }],
      [letra('C'), ', ', MR('S/ 1400')], { alternativas: ['S/ 14', 'S/ 1600', 'S/ 1400', 'S/ 14 000', 'S/ 600'] }),
  ];

  // «En el mundo» de la idea 3. El Mundial de 1994 fue el primero con 3 puntos por victoria; la FIFA lo hizo regla para
  // todas las competiciones en 1995. Antes la victoria valía 2. Verificado el 10 dic en el Museo de la FIFA (1994); el año
  // 1995 sale de resúmenes, por eso la fuente dice «adoptó el sistema» y no «en todas sus competiciones». Cuentas: 2·1 + 0 = 2 = 2·0 + 2; 3·1 + 0 = 3.
  const MUNDO_3 = {
    hecho: 'El fútbol cambió su función objetivo en 1994',
    parrafos: [
      'En una tabla de posiciones, cada equipo tiene x victorias e y empates, y sus puntos son una función de esas dos cantidades. Hasta los años noventa, casi todos los torneos daban 2 puntos por victoria y 1 por empate. Desde el Mundial de 1994, la victoria vale 3 puntos.',
      ['El cambio buscaba premiar a quien sale a ganar, y se ve al comparar dos campañas: una victoria y una derrota contra dos empates.',
        { linea: ['antes: 2·1 + 0 = 2 y 2·0 + 2 = 2'] }, { linea: ['ahora: 3·1 + 0 = 3 y 3·0 + 2 = 2'] },
        'Con la regla vieja, las dos campañas estaban en la misma recta de nivel; con la nueva, ganar una vez vale más que empatar dos.'],
    ],
    pregunta: {
      texto: 'Con la regla vieja, Z = 2x + y, ¿qué campaña sumaba lo mismo que 2 victorias y 0 empates?',
      opciones: [
        { id: 'c', texto: '1 victoria y 2 empates', correcta: true },
        { id: 'nueva', texto: '1 victoria y 3 empates', error: 'TAL-OTRA-Z', siFuera: 'Es cierto con la regla de hoy: 3 + 3 = 6, igual que dos victorias. Pero con la vieja, eso da 2·1 + 3 = 5, y dos victorias daban 4.' },
        { id: 'partidos', texto: '0 victorias y 2 empates', error: 'OBJ', siFuera: 'Es cierto que son también dos partidos sin perder. Pero Z cuenta puntos, no partidos: dos empates daban 2 y dos victorias, 4.' },
      ],
      porque: 'Dos victorias daban 2·2 + 0 = 4. Una victoria y dos empates, 2·1 + 2 = 4: las dos campañas estaban en la recta de nivel Z = 4.',
    },
    fuente: 'Museo de la FIFA, «USA 94: A World Cup of firsts»: el primer Mundial con tres puntos por victoria. La FIFA adoptó el sistema en 1995.',
    voz: 'Cambia Z y cambian los empates de puntaje.',
  };

  // El juego: la región factible del carrito y el plan con su Z. Fuera de la región, el punto va hueco.
  const dibujo3 = v => {
    const p = [v.x, v.y], ok = cumpleTodas(CARRO3, p);
    return { datos: { termos: { x: v.x, y: v.y, tope: 12 }, ejes: EJN(), regiones: [{ puntos: V_CARRO }],
      puntos: [{ x: v.x, y: v.y, hueco: !ok, grande: true, guias: true, color: ok ? 'f' : undefined }],
      alt: `La región de planes posibles y el plan (${f(v.x)}; ${f(v.y)}), ${ok ? `con Z = ${f(Zc(p))}` : 'que queda fuera'}` }, estado: {} };
  };
  // La recta de 36 llega a (12; 0), en la punta de la flecha del eje x: se corta un poco antes (y ≥ 0,4) para no taparla.
  const nivel3 = (k, o = {}, v) => recta([ZP, ZQ, k], Object.assign({ color: 'f', rotulo: `Z = ${f(k)}` }, o), v);
  const fig3 = (o = {}) => PLN({
    regiones: [{ puntos: V_CARRO, suave: true }],
    rectas: [o.doce ? nivel3(12, { en: [2, 1.5], pos: 'ne', desde: 1 }) : null, nivel3(24, { en: [2, 4.5], pos: 'ne', desde: o.d24 }), o.tres ? nivel3(36, { en: [2, 7.5], pos: 'ne', discontinua: !o.mira, desde: o.d36 }, [0, 0.4, 12, 10]) : null],
    puntos: [{ x: 4, y: 3, rotulo: '(4; 3)', pos: 'ne', desde: o.d24 }, { x: 0, y: 6, rotulo: '(0; 6)', pos: 'ne', desde: o.d24 }, { x: 8, y: 0, desde: o.d24 }],
    alt: o.tres ? 'Las rectas de nivel Z = 24 y Z = 36: paralelas, la segunda más lejos del origen' : 'La recta de nivel Z = 24, que pasa por (8; 0), (4; 3) y (0; 6)',
  });
  const idea3 = {
    id: 'funcion-objetivo',
    titulo: 'Posible no es lo mejor',
    pregunta: '¿Cómo se comparan dos planes que cumplen todas las condiciones?',
    temas: ['Función objetivo'],
    pieza: 'alg-region',
    aprendizaje: 'Z = px + qy da un valor a cada plan; los planes con el mismo Z forman una recta, y esas rectas son paralelas.',
    actividad: 'Probar planes posibles del carrito y leer cuántos soles deja cada uno.',
    // Lee: la ganancia y el nombre «función objetivo». No dice que los planes de igual valor forman una recta.
    lee: {
      tarjetas: [
        { titulo: 'La pizarra de ganancias', texto: 'Doña Rosa ya sabe qué planes son posibles: los de su región factible. Ahora quiere el que más le deje. Por cada litro de emoliente gana unos 3 soles, y por cada litro de quinua, unos 4.',
          pieza: 'alg-region', dibujo: CARRITO({ cartel: { titulo: 'Gano', lineas: ['S/ 3 por litro', 'de emoliente', 'S/ 4 por litro', 'de quinua'] } }) },
        { titulo: 'La función objetivo', texto: ['La ganancia depende del plan: 3 soles por cada litro de emoliente más 4 por cada litro de quinua. La expresión que se quiere hacer máxima o mínima se llama función objetivo, y se escribe con la letra ', Zn, '.'],
          ecuacion: zP(ZP, ZQ) },
        { titulo: 'Cada plan tiene su valor', texto: 'Para saber cuánto deja un plan, se reemplazan sus dos cantidades en Z. El plan (2; 2), por ejemplo, deja 14 soles. Un plan fuera de la región no cuenta, aunque su cuenta dé más.',
          ecuacion: ['Z = 3·2 + 4·2 = 14'] },
        { titulo: 'Qué mirar al jugar', texto: 'La zona sombreada es la región factible. Mueve el plan dentro de ella y lee su valor de Z. Fíjate si dos planes distintos pueden dejar la misma ganancia.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Cada plan posible deja una ganancia Z = 3x + 4y, en soles. Mueve el plan dentro de la región y compara.',
      mision: {
        texto: 'Encuentra un plan posible, con las dos bebidas, que deje Z = 24.',
        logrado: v => v.x > 0 && v.y > 0 && cumpleTodas(CARRO3, [v.x, v.y]) && Zc([v.x, v.y]) === 24,
        bien: 'Listo: ese plan deja 24 soles, igual que 8 litros de puro emoliente.',
      },
      voz: 'Dos planes distintos pueden dejar lo mismo.',
      leyenda: [{ s: Xn, t: 'litros de emoliente' }, { s: Yn, t: 'litros de quinua' }, { s: Zn, t: 'la ganancia del plan, en soles' }, { s: 'zona sombreada', t: 'los planes posibles' }],
      controles: [
        { id: 'x', etiqueta: 'x: emoliente', min: 0, max: 12, paso: 1, inicio: 2, unidad: 'L', decimales: 0, color: 'c-o' },
        { id: 'y', etiqueta: 'y: quinua', min: 0, max: 10, paso: 1, inicio: 2, unidad: 'L', decimales: 0, color: 'c-i' },
      ],
      dibujo: dibujo3,
      lectura: v => (cumpleTodas(CARRO3, [v.x, v.y]) ? [Zn, ` = ${sust(ZP, ZQ, v.x, v.y)} = ${f(Zc([v.x, v.y]))} soles`] : ['El plan queda fuera de la región: no es posible']),
      minimo: 4,
    },
    predice: {
      pregunta: ['Los planes (8; 0), (4; 3) y (0; 6) dejan ', Zn, ' = 24 y están sobre una misma recta. Si marcas todos los planes que dejan ', Zn, ' = 36, ¿dónde quedan?'],
      datos: ['Z: la ganancia del plan, con 3 soles por litro de emoliente y 4 por litro de quinua', 'Un plan (x; y) es x litros de emoliente e y litros de quinua'],
      voz: 'Piensa en otro plan que deje 36.',
      opciones: [
        { id: 'c', texto: 'En otra recta, paralela y más lejos del origen', correcta: true },
        { id: 'gira', texto: 'En una recta más inclinada que pasa por el origen', error: 'TAL-GIRA', siFuera: 'Es cierto que la recta cambia de lugar. Pero no pasa por el origen: ahí Z vale 0, no 36. Pasa por (12; 0) y por (0; 9).' },
        { id: 'misma', texto: 'En la misma recta de Z = 24', error: 'FAC', siFuera: 'Sería cierto si todos los planes dejaran lo mismo. Pero en esa recta Z vale 24 en cada punto: ningún plan de ella deja 36.' },
        { id: 'cerca', texto: 'En otra recta, paralela y más cerca del origen', error: 'TAL-SENTIDO', siFuera: 'Es cierto que es paralela. Pero más cerca del origen hay menos litros y Z baja: el plan (4; 0) deja solo 12 soles.' },
      ],
      dibujo: fig3(),
      revelar: fig3({ tres: true }),
      coincide: 'Coincide: Z = 36 pasa por (12; 0) y (0; 9), paralela a la de 24 y más lejos.',
      noCoincide: 'Revisemos: (12; 0) y (0; 9) dejan 36. Esos puntos están en una recta paralela a la de 24, más lejos del origen.',
    },
    mira: {
      pieza: 'alg-region',
      datos: fig3({ tres: true, doce: true, mira: true, d24: 2, d36: 3 }).datos,
      voz: 'Cada valor de Z tiene su propia recta.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Los planes que dejan 12 soles cumplen 3x + 4y = 12: están en una recta, por (4; 0) y (0; 3).', ecuacion: ['3', Xn, ' + 4', Yn, ' = 12'] },
        { estado: { corte: 2 }, texto: 'Los que dejan 24 están en otra recta, por (8; 0), (4; 3) y (0; 6). Tiene la misma inclinación.', ecuacion: ['3', Xn, ' + 4', Yn, ' = 24'] },
        { estado: { corte: 3 }, texto: 'Los que dejan 36, en otra, por (12; 0) y (0; 9). Al crecer Z, la recta se corre sin girar: se aleja del origen.', ecuacion: ['3', Xn, ' + 4', Yn, ' = 36'] },
        { estado: { corte: 3, final: true }, texto: 'Cada una es una recta de nivel. Bajar 4 litros de emoliente quita 12 soles, y subir 3 de quinua los devuelve: por eso todas tienen la misma inclinación.', ecuacion: ['3·4 = 12', SEP, '4·3 = 12'] },
      ],
    },
    regla: {
      texto: 'La función objetivo Z = px + qy le da un valor a cada plan: se reemplazan x e y. Un plan factible no es el mejor solo por ser posible: el óptimo es el factible con el mejor Z. Los puntos donde Z vale un mismo número k forman una recta de nivel, px + qy = k. Todas son paralelas.',
      ecuacion: [...zP(ZP, ZQ), SEP, '(4; 3): 3·4 + 4·3 = 24', SEP, 'recta de nivel: 3', Xn, ' + 4', Yn, ' = 24'],
      condicion: 'p y q son números fijos, lo que aporta cada unidad de x y de y. Si los dos son positivos, la recta de nivel se aleja del origen cuando k crece.',
      voz: 'Mismo valor de Z, misma recta de nivel.',
      dibujo: fig3({ tres: true, mira: true }),
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'alg-region', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'alg-region', voz: 'Cada cantidad por lo que aporta.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: el óptimo está en un vértice (la recta de nivel se desliza) ----------
  // Objeto: el carrito con su región y sus ganancias. Cambia: k, el valor de la recta de nivel. · Permanece: la región y
  // Z = 3x + 4y. · Progresa: la recta se aleja hasta que deja de tocar la región. · Se reserva: qué pasa con otra función
  // objetivo, Z = 5x + 2y (la predicción). · Debe verse: lo último que toca la recta es una esquina.
  // Errores: PL7 (evalúa solo los vértices de los ejes, o elige el de mayor x o mayor y sin evaluar) · TAL-MISMO-VERTICE
  // (el óptimo no cambia al cambiar Z) · TAL-MEZCLA (junta el mayor x con el mayor y: un punto que no está en la región) ·
  // TAL-SENTIDO (da el máximo cuando piden el mínimo) · TAL-ORIGEN (el mínimo siempre es 0, en el origen) · VER (toma un
  // cruce sin evaluar los demás). Hipótesis.
  const mejor = (V, Z, max = true) => V.slice().sort((u, w) => (max ? Z(w) - Z(u) : Z(u) - Z(w)));
  const tabla = (V, p, q) => V.map(w => `${pt(w)}: ${sust(p, q, w[0], w[1])} = ${f(Zde(p, q)(w))}`).reduce((u, x) => (u.length ? [...u, SEP, x] : [x]), []);
  // La familia de regiones de los ejercicios: x ≥ 0, y ≥ 0, x + y ≤ s, x ≤ m, y ≤ n, con m + n > s.
  function familia(r) {
    const s = r.ent(7, 11), m = r.ent(3, s - 2), n = r.ent(s - m + 1, s - 1);
    return { s, m, n, V: [[0, 0], [m, 0], [m, s - m], [s - n, n], [0, n]], txt: `x ≥ 0, y ≥ 0, x + y ≤ ${f(s)}, x ≤ ${f(m)} e y ≤ ${f(n)}` };
  }
  function casoMaxVertices(r) {
    const F = familia(r), p = r.ent(1, 6), q = r.uno([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), ord = mejor(F.V, Z);
    const max = Z(ord[0]), seg = Z(ord[1]), mez = p * F.m + q * F.n, ejes = Math.max(p * F.m, q * F.n);
    if (new Set([max, seg, mez, ejes]).size < 4) return null;
    const ejeV = p * F.m >= q * F.n ? [F.m, 0] : [0, F.n];
    return {
      pregunta: [`Una región factible tiene vértices ${F.V.slice(0, 4).map(pt).join(', ')} y ${pt(F.V[4])}. ¿Cuál es el valor máximo de `, ...zP(p, q), ' en ella?'],
      datos: [DD.metodo, DD.valor],
      opciones: opcionesDe([
        { id: 'c', texto: f(max), correcta: true },
        { id: 'mez', texto: f(mez), error: 'TAL-MEZCLA', siFuera: `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} no es un vértice de la lista: junta el mayor x con el mayor y, y ese punto queda fuera de la región.` },
        { id: 'ejes', texto: f(ejes), error: 'PL7', siFuera: `Bien evaluar ${pt(ejeV)}. Pero falta evaluar los vértices que no están en los ejes: en ${pt(ord[0])} Z vale ${f(max)}.` },
        { id: 'seg', texto: f(seg), error: 'VER', siFuera: `Bien evaluar ${pt(ord[1])}. Pero hay que comparar todos los vértices: en ${pt(ord[0])} Z vale ${f(max)}, que es más.` },
      ]),
      solucion: { texto: `Se evalúa Z en los cinco vértices. El mayor valor está en ${pt(ord[0])}.`, ecuacion: tabla(F.V, p, q) },
      pasos: [
        { tipo: 'pide', texto: 'Piden el mayor valor de Z en la región.' },
        { tipo: 'regla', texto: 'En una región cerrada y acotada, el máximo de Z está en un vértice: se evalúa Z en todos y se compara.' },
        { tipo: 'cuentas', texto: 'El valor de Z en cada vértice:', ecuacion: tabla(F.V, p, q) },
        { tipo: 'sentido', texto: `El mayor es ${f(max)}, en ${pt(ord[0])}. El punto ${pt([F.m, F.n])} daría más, pero no es de la región.` },
      ],
      dibujo: PLN({ regiones: [{ puntos: F.V }], puntos: F.V.map(w => ({ x: w[0], y: w[1] })), alt: `La región de vértices ${F.V.map(pt).join(', ')}` }),
      respuesta: ['Z máximo = ', MR(f(max))],
      _v: { tipo: 'maxVertices', V: F.V, p, q },
    };
  }
  function casoMaxRestr(r) {
    const F = familia(r), p = r.ent(1, 6), q = r.uno([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), ord = mejor(F.V, Z);
    if (Z(ord[0]) === Z(ord[1])) return null;
    const ejeV = p * F.m >= q * F.n ? [F.m, 0] : [0, F.n], otro = ord.slice(1).find(w => w[0] > 0 && w[1] > 0);
    if (!otro || ord[0][0] === 0 || ord[0][1] === 0) return null;
    return {
      pregunta: [`En la región de ${F.txt}, ¿en qué punto alcanza `, ...zP(p, q), ' su valor máximo?'],
      datos: [DD.metodo, DD.vertice],
      opciones: opcionesDe([
        { id: 'c', texto: pt(ord[0]), correcta: true },
        { id: 'mez', texto: pt([F.m, F.n]), error: 'TAL-MEZCLA', siFuera: `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} no cumple x + y ≤ ${f(F.s)}: suma ${f(F.m + F.n)} y queda fuera de la región.` },
        { id: 'eje', texto: pt(ejeV), error: 'PL7', siFuera: `Bien: ${pt(ejeV)} es un vértice. Pero ahí Z vale ${f(Z(ejeV))}, y en ${pt(ord[0])} vale ${f(Z(ord[0]))}.` },
        { id: 'otro', texto: pt(otro), error: 'VER', siFuera: `Bien: ${pt(otro)} es un vértice. Pero ahí Z vale ${f(Z(otro))}, y en ${pt(ord[0])} vale ${f(Z(ord[0]))}.` },
      ]),
      solucion: { texto: `Los vértices son ${F.V.map(pt).join(', ')}. Se evalúa Z en cada uno.`, ecuacion: tabla(F.V, p, q) },
      pasos: [
        { tipo: 'pide', texto: 'Piden el punto de la región donde Z es máximo.' },
        { tipo: 'datos', texto: `Los vértices salen de cruzar los bordes: x = ${f(F.m)} con x + y = ${f(F.s)} da ${pt(F.V[2])}, e y = ${f(F.n)} con x + y = ${f(F.s)} da ${pt(F.V[3])}.` },
        { tipo: 'regla', texto: 'En una región cerrada y acotada, el máximo de Z está en un vértice. El cruce de x = m con y = n no cuenta si queda fuera.' },
        { tipo: 'cuentas', texto: 'Z en cada vértice:', ecuacion: tabla(F.V, p, q) },
        { tipo: 'sentido', texto: `El mayor valor es ${f(Z(ord[0]))}: el máximo está en ${pt(ord[0])}.` },
      ],
      dibujo: PLN({ rectas: [recta([1, 1, F.s]), recta([1, 0, F.m]), recta([0, 1, F.n])], alt: `Las rectas x + y = ${f(F.s)}, x = ${f(F.m)} e y = ${f(F.n)}, sin sombrear` }),
      respuesta: ['En ', MR(pt(ord[0]))],
      _v: { tipo: 'maxRestr', s: F.s, m: F.m, n: F.n, p, q },
    };
  }
  function casoMinimo(r) {
    const s = r.ent(6, 10), m = r.ent(3, s - 1), n = r.ent(s - m + 1, s - 1), p = r.ent(2, 9), q = r.uno([2, 3, 4, 5, 6, 7, 8, 9].filter(w => w !== p)), Z = Zde(p, q);
    const V = [[s - n, n], [m, s - m], [m, n]], ord = mejor(V, Z, false), min = Z(ord[0]), otro = Z(ord[1]), max = Z([m, n]);
    if (new Set([min, otro, max, 0]).size < 4) return null;
    return {
      pregunta: [`Una granja compra x sacos de maíz e y de afrecho, con x + y ≥ ${f(s)}, x ≤ ${f(m)} e y ≤ ${f(n)}. Su costo, en decenas de soles, es `, ...zP(p, q), '. ¿Cuál es el costo mínimo?'],
      datos: [DD.metodo, DD.vertice, '1 decena de soles: S/ 10'],
      opciones: opcionesDe([
        { id: 'c', texto: `S/ ${f(min * 10)}`, correcta: true },
        { id: 'max', texto: `S/ ${f(max * 10)}`, error: 'TAL-SENTIDO', siFuera: `Bien evaluar un vértice. Pero ${pt([m, n])} es donde Z es mayor, ${f(max)} decenas: piden el costo mínimo.` },
        { id: 'cero', texto: 'S/ 0', error: 'TAL-ORIGEN', siFuera: `Bien pensar en gastar poco. Pero el plan (0; 0) no cumple x + y ≥ ${f(s)}: no es de la región.` },
        { id: 'otro', texto: `S/ ${f(otro * 10)}`, error: 'VER', siFuera: `Bien: ${pt(ord[1])} es un vértice. Pero ahí Z vale ${f(otro)} decenas, y en ${pt(ord[0])} vale ${f(min)}, que es menos.` },
      ]),
      solucion: { texto: `La región es un triángulo de vértices ${V.map(pt).join(', ')}. El menor Z está en ${pt(ord[0])}: ${f(min)} decenas.`, ecuacion: [...tabla(V, p, q), SEP, `${f(min)}·10 = ${f(min * 10)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el menor costo posible, en soles.' },
        { tipo: 'datos', texto: `Los vértices: x + y = ${f(s)} con y = ${f(n)} da ${pt(V[0])}; con x = ${f(m)} da ${pt(V[1])}; y el cruce ${pt(V[2])}, que sí cumple x + y ≥ ${f(s)}.` },
        { tipo: 'regla', texto: 'En una región cerrada y acotada, el mínimo de Z también está en un vértice.' },
        { tipo: 'cuentas', texto: 'Z en cada vértice, en decenas de soles:', ecuacion: tabla(V, p, q) },
        { tipo: 'sentido', texto: `El menor es ${f(min)} decenas, en ${pt(ord[0])}. En soles:`, ecuacion: [`${f(min)}·10 = ${f(min * 10)}`] },
      ],
      respuesta: ['Costo mínimo: ', MR(`S/ ${f(min * 10)}`)],
      _v: { tipo: 'minimo', s, m, n, p, q },
    };
  }
  const TALLERES = [
    { quien: 'Un taller', x: 'chompa', y: 'chalina', r1: 'h de tejido', r2: 'h de acabado', que: 'de la semana' },
    { quien: 'Una panadería', x: 'torta', y: 'queque', r1: 'tazas de harina', r2: 'h de horno', que: 'del día' },
    { quien: 'Una carpintería', x: 'mesa', y: 'silla', r1: 'h de corte', r2: 'h de barnizado', que: 'de la semana' },
  ];
  function casoTaller(r) {
    const C = r.uno(TALLERES), a = r.uno([2, 3]), [p, q] = a === 2 ? [3, 2] : r.uno([[2, 1], [5, 3], [3, 2]]), xv = r.ent(2, 6), yv = r.ent(2, 6), s = xv + yv, t = a * xv + yv, g = 10;
    if (t % a) return null;
    const Z = Zde(p, q), V = [[0, 0], [t / a, 0], [xv, yv], [0, s]], max = Z([xv, yv]), ex = Z([t / a, 0]), ey = Z([0, s]), mez = p * (t / a) + q * s;
    if (max <= ex || max <= ey || new Set([max, ex, ey, mez]).size < 4) return null;
    return {
      pregunta: [`${C.quien} gana S/ ${f(p * g)} por ${C.x} y S/ ${f(q * g)} por ${C.y}, con los recursos del recuadro. ¿Cuál es su ganancia máxima ${C.que}?`],
      datos: [`Cada ${C.x} usa ${f(a)} ${C.r1} y 1 ${C.r2}; cada ${C.y}, 1 y 1`, `Hay ${f(t)} ${C.r1} y ${f(s)} ${C.r2}`, `x: número de ${C.x}s; y: número de ${C.y}s`, DD.metodo],
      opciones: opcionesDe([
        { id: 'c', texto: `S/ ${f(max * g)}`, correcta: true },
        { id: 'ex', texto: `S/ ${f(ex * g)}`, error: 'PL7', siFuera: `Bien evaluar el vértice ${pt([t / a, 0])}. Pero falta el cruce de las dos restricciones, ${pt([xv, yv])}, donde la ganancia es S/ ${f(max * g)}.` },
        { id: 'ey', texto: `S/ ${f(ey * g)}`, error: 'PL7', siFuera: `Bien evaluar el vértice ${pt([0, s])}. Pero falta el cruce de las dos restricciones, ${pt([xv, yv])}, donde la ganancia es S/ ${f(max * g)}.` },
        { id: 'mez', texto: `S/ ${f(mez * g)}`, error: 'TAL-MEZCLA', siFuera: `Bien hallar los topes ${f(t / a)} y ${f(s)}. Pero no se alcanzan a la vez: el plan ${pt([t / a, s])} usa más recursos de los que hay.` },
      ]),
      solucion: { texto: `Restricciones: ${inT([a, 1, t])} y ${inT([1, 1, s])}. Se cruzan en ${pt([xv, yv])}. Se evalúa Z = ${f(p * g)}x + ${f(q * g)}y en los vértices.`, ecuacion: tabla(V, p * g, q * g) },
      pasos: [
        { tipo: 'pide', texto: 'Piden la mayor ganancia que permiten los recursos.' },
        { tipo: 'datos', texto: 'Cada recurso da una restricción, y las cantidades no son negativas.', ecuacion: [...inP([a, 1, t]), SEP, ...inP([1, 1, s]), SEP, ...zP(p * g, q * g)] },
        { tipo: 'regla', texto: 'El máximo está en un vértice de la región. El vértice que no está en los ejes es el cruce de los dos bordes.' },
        { tipo: 'cuentas', texto: 'Se restan las ecuaciones de los bordes para hallar el cruce:', ecuacion: [`${a === 2 ? '' : f(a - 1)}x = ${f(t)} − ${f(s)} = ${f(t - s)}`, SEP, `x = ${f(xv)}`, SEP, `y = ${f(s)} − ${f(xv)} = ${f(yv)}`] },
        { tipo: 'cuentas', texto: 'Z en cada vértice, en soles:', ecuacion: tabla(V, p * g, q * g) },
        { tipo: 'sentido', texto: `La mayor ganancia es S/ ${f(max * g)}, con ${cuentaN(xv, C.x, `${C.x}s`)} y ${cuentaN(yv, C.y, `${C.y}s`)}: usa justo todos los recursos.` },
      ],
      respuesta: ['Ganancia máxima: ', MR(`S/ ${f(max * g)}`)],
      _v: { tipo: 'taller', a, s, t, p: p * g, q: q * g },
    };
  }
  const TIPOS4 = [casoMaxVertices, casoMaxRestr, casoMinimo, casoTaller];

  // Ejemplos de la idea 4. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones A, C, E, D, B.
  const EJEMPLOS_4 = [
    ej(1, 'Evaluar tres vértices', ['Una región tiene vértices (0; 0), (6; 0) y (0; 4). ¿Cuál es el máximo de ', ...zP(2, 5), '?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(0; 0): 0', SEP, '(6; 0): 2·6 = 12', SEP, '(0; 4): 5·4 = 20'] }], ['Z máximo = ', MR('20')]),
    ej(1, 'El mínimo también', ['Una región tiene vértices (2; 1), (6; 1) y (2; 5). ¿Cuál es el mínimo de ', ...zP(3, 2), '?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(2; 1): 6 + 2 = 8', SEP, '(6; 1): 18 + 2 = 20', SEP, '(2; 5): 6 + 10 = 16'] }], ['Z mínimo = ', MR('8')]),
    ej(1, 'El carrito de doña Rosa', ['La región del carrito tiene vértices (0; 0), (8; 0), (8; 2), (6; 4) y (0; 7). ¿Dónde es máxima ', ...zP(3, 4), '?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(0; 0): 0', SEP, '(8; 0): 24', SEP, '(8; 2): 24 + 8 = 32', SEP, '(6; 4): 18 + 16 = 34', SEP, '(0; 7): 28'] }], ['En ', MR('(6; 4), con Z = 34')]),
    ej(1, 'Máximo en un cuadrado', ['Una región es el cuadrado de vértices (0; 0), (5; 0), (5; 5) y (0; 5). ¿Cuál es el máximo de ', ...zP(1, 3), '?'], [DD.metodo, DD.valor],
      [{ texto: 'Con las dos ganancias positivas, gana el vértice con más de todo:', ecuacion: ['(5; 5): 5 + 3·5 = 20', SEP, '(0; 5): 15', SEP, '(5; 0): 5'] }], ['Z máximo = ', MR('20')]),
    ej(1, 'Cuando x resta', ['Una región tiene vértices (0; 0), (4; 0), (4; 3) y (0; 3). ¿Dónde es máxima ', Zn, ' = ', Yn, ' − ', Xn, '?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(0; 0): 0', SEP, '(4; 0): 0 − 4 = −4', SEP, '(4; 3): 3 − 4 = −1', SEP, '(0; 3): 3 − 0 = 3'] }], ['En ', MR('(0; 3), con Z = 3')]),
    ej(2, 'Primero los vértices', ['¿Cuál es el máximo de ', ...zP(4, 3), ' con x ≥ 0, y ≥ 0, x + y ≤ 6 y x ≤ 4?'], [DD.metodo, DD.vertice],
      [{ texto: 'Vértices: (0; 0), (4; 0), (4; 2) y (0; 6). El tercero sale de x = 4 en x + y = 6.' }, { texto: 'Z en cada uno:', ecuacion: ['(4; 0): 16', SEP, '(4; 2): 16 + 6 = 22', SEP, '(0; 6): 18'] }], ['Z máximo = ', MR('22')]),
    ej(2, 'Dos bordes inclinados', ['¿Dónde es máxima ', ...zP(3, 4), ' con x ≥ 0, y ≥ 0, x + y ≤ 8 y x + 3y ≤ 18?'], [DD.metodo, DD.vertice, DD.cruce],
      [{ texto: 'El cruce de los dos bordes:', ecuacion: ['2y = 18 − 8 = 10', SEP, 'y = 5', SEP, 'x = 8 − 5 = 3'] }, { texto: 'Z en los vértices:', ecuacion: ['(8; 0): 24', SEP, '(3; 5): 9 + 20 = 29', SEP, '(0; 6): 24'] }], ['En ', MR('(3; 5), con Z = 29')],
      { figura: PLN({ rectas: [recta([1, 1, 8]), recta([1, 3, 18])], alt: 'Las rectas x + y = 8 y x + 3y = 18, sin sombrear' }) }),
    ej(2, 'Costo mínimo', ['¿Cuál es el mínimo de ', ...zP(5, 3), ' con x + y ≥ 6, x ≤ 5 e y ≤ 4?'], [DD.metodo, DD.vertice],
      [{ texto: 'La región es un triángulo: x + y = 6 con y = 4 da (2; 4); con x = 5 da (5; 1); y la esquina (5; 4).' }, { texto: 'Z en cada vértice:', ecuacion: ['(2; 4): 10 + 12 = 22', SEP, '(5; 1): 25 + 3 = 28', SEP, '(5; 4): 25 + 12 = 37'] }], ['Z mínimo = ', MR('22')],
      { figura: PLN({ regiones: [{ puntos: poli([[-1, -1, -6], [1, 0, 5], [0, 1, 4]], [0, 0, 8, 8]) }], rectas: [recta([1, 1, 6], {}, [0, 0, 8, 8]), recta([1, 0, 5], {}, [0, 0, 8, 8]), recta([0, 1, 4], {}, [0, 0, 8, 8])], alt: 'La región: el triángulo entre las rectas x + y = 6, x = 5 e y = 4' }, [0, 0, 8, 8]) }),
    ej(2, 'Máximo y mínimo a la vez', ['Una región tiene vértices (1; 1), (7; 1), (5; 4) y (1; 6). ¿Cuánto vale el máximo de ', ...zP(2, 3), ' menos su mínimo?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(1; 1): 5', SEP, '(7; 1): 17', SEP, '(5; 4): 22', SEP, '(1; 6): 20'] }, { texto: 'La diferencia:', ecuacion: ['22 − 5 = 17'] }], [MR('17')]),
    ej(2, 'El emoliente rinde más', ['En la región del carrito, de vértices (0; 0), (8; 0), (8; 2), (6; 4) y (0; 7), ¿cuál es el máximo de ', ...zP(4, 1), '?'], [DD.metodo, DD.valor],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(8; 0): 32', SEP, '(8; 2): 32 + 2 = 34', SEP, '(6; 4): 24 + 4 = 28', SEP, '(0; 7): 7'] }, { texto: 'Con otra función objetivo, el máximo cambió de esquina: ahora está en (8; 2).' }], ['Z máximo = ', MR('34')]),
    ej(3, 'El taller de tejido', ['Un taller gana S/ 30 por chompa y S/ 20 por chalina. Una chompa usa 2 h de tejido y 1 h de acabado; una chalina, 1 h y 1 h. ¿Cuál es la ganancia máxima?'], ['Hay 16 h de tejido y 10 h de acabado', 'x: número de chompas; y: número de chalinas', DD.metodo],
      [{ texto: 'Restricciones y cruce:', ecuacion: ['2x + y ≤ 16', SEP, 'x + y ≤ 10', SEP, 'x = 16 − 10 = 6', SEP, 'y = 10 − 6 = 4'] },
        { texto: 'Z = 30x + 20y en los vértices:', ecuacion: ['(8; 0): 240', SEP, '(6; 4): 180 + 80 = 260', SEP, '(0; 10): 200'] },
        { texto: [letra('B'), ' y ', letra('D'), ' evalúan solo los vértices de los ejes. ', letra('C'), ' junta 8 chompas con 10 chalinas, que no alcanzan a la vez. ', letra('E'), ' usa el punto (10; 0), que no cumple el tejido.'] }],
      [letra('A'), ', ', MR('S/ 260')], { alternativas: ['S/ 260', 'S/ 240', 'S/ 440', 'S/ 200', 'S/ 300'] }),
    ej(3, 'Los buses de la excursión', ['Un colegio lleva a 160 alumnos en buses de 40 asientos (x) y de 20 asientos (y). Un bus grande cuesta S/ 300 y uno chico, S/ 200. ¿Cuál es el costo mínimo?'], ['Hay a lo más 3 buses grandes y a lo más 6 chicos', 'Los asientos deben alcanzar: 40x + 20y ≥ 160', DD.metodo],
      [{ texto: 'Vértices: con x = 3, 20y = 40 da (3; 2); con y = 6, 40x = 40 da (1; 6); y la esquina (3; 6).' },
        { texto: 'Z = 300x + 200y:', ecuacion: ['(3; 2): 900 + 400 = 1300', SEP, '(1; 6): 300 + 1200 = 1500', SEP, '(3; 6): 900 + 1200 = 2100'] },
        { texto: [letra('A'), ' usa solo los 3 buses grandes, que llevan 120 alumnos. ', letra('B'), ' usa solo los 6 chicos, que llevan 120. ', letra('D'), ' toma el vértice (1; 6), y ', letra('E'), ', el de mayor costo.'] }],
      [letra('C'), ', ', MR('S/ 1300')], { alternativas: ['S/ 900', 'S/ 1200', 'S/ 1300', 'S/ 1500', 'S/ 2100'] }),
    ej(3, 'Máximo menos mínimo', ['En la región de x ≥ 0, y ≥ 0, x + y ≤ 7, x ≤ 5 e y ≤ 4, ¿cuánto vale el máximo de ', ...zP(2, 3), ' menos su mínimo?'], [DD.metodo, DD.vertice],
      [{ texto: 'Vértices: (0; 0), (5; 0), (5; 2), (3; 4) y (0; 4).', ecuacion: ['(0; 0): 0', SEP, '(5; 0): 10', SEP, '(5; 2): 10 + 6 = 16', SEP, '(3; 4): 6 + 12 = 18', SEP, '(0; 4): 12'] },
        { texto: [letra('A'), ' usa el punto (5; 4), que no cumple x + y ≤ 7. ', letra('B'), ' toma el vértice (5; 2). ', letra('C'), ' toma (0; 4), y ', letra('D'), ', (5; 0).'] }],
      [letra('E'), ', ', MR('18')], { alternativas: ['22', '16', '12', '10', '18'] }),
    ej(3, 'La cantidad óptima', ['Una panadería gana S/ 50 por torta y S/ 30 por queque. Una torta usa 3 tazas de harina y 1 h de horno; un queque, 1 taza y 1 h. ¿Cuántas tortas hace el plan de ganancia máxima?'], ['Hay 18 tazas de harina y 8 h de horno', 'x: número de tortas; y: número de queques', DD.metodo],
      [{ texto: 'Las restricciones. Para el cruce de sus bordes, 3x + y = 18 y x + y = 8, se resta la segunda de la primera y se va y:', ecuacion: ['3x + y ≤ 18', SEP, 'x + y ≤ 8', SEP, '2x = 18 − 8 = 10', SEP, 'x = 5', SEP, 'y = 3'] },
        { texto: 'Z = 50x + 30y:', ecuacion: ['(6; 0): 300', SEP, '(5; 3): 250 + 90 = 340', SEP, '(0; 8): 240'] },
        { texto: [letra('A'), ' da los queques del plan. ', letra('B'), ' da el tope de tortas con toda la harina. ', letra('C'), ' da el tope de queques, y ', letra('E'), ', cero tortas, del vértice (0; 8).'] }],
      [letra('D'), ', ', MR('5 tortas')], { alternativas: ['3', '6', '8', '5', '0'] }),
    ej(3, 'Ganancia en miles', ['Una fábrica gana, en miles de soles, ', ...zP(2, 3), ' en la región de vértices (0; 0), (9; 0), (6; 4) y (0; 6). ¿Cuál es su ganancia máxima, en soles?'], [DD.metodo, DD.valor, '1 millar de soles: S/ 1000'],
      [{ texto: 'Z en cada vértice, en miles:', ecuacion: ['(9; 0): 18', SEP, '(6; 4): 12 + 12 = 24', SEP, '(0; 6): 18'] }, { texto: 'En soles:', ecuacion: ['24·1000 = 24 000'] },
        { texto: [letra('A'), ' deja la respuesta en miles. ', letra('C'), ' evalúa solo los vértices de los ejes. ', letra('D'), ' usa el punto (9; 6), que no es de la región, y ', letra('E'), ' cruza los coeficientes en (6; 4): 3·6 + 2·4 = 26.'] }],
      [letra('B'), ', ', MR('S/ 24 000')], { alternativas: ['S/ 24', 'S/ 24 000', 'S/ 18 000', 'S/ 36 000', 'S/ 26 000'] }),
  ];

  // «En el mundo» de la idea 4. G. B. Dantzig, «The Diet Problem», Interfaces 20(4), 1990: Stigler (1945) buscó la dieta
  // más barata con 77 alimentos y 9 nutrientes y llegó, tanteando, a 39,93 dólares al año; en 1947, Jack Laderman la
  // resolvió con el método símplex: nueve personas con calculadoras de escritorio, unos 120 días-persona, 39,69 dólares.
  const MUNDO_4 = {
    hecho: 'La dieta más barata se buscó de esquina en esquina',
    parrafos: [
      'En 1945, el economista George Stigler quiso saber cuál era la dieta más barata que cubría nueve nutrientes, eligiendo entre 77 alimentos. Tanteando con ingenio, llegó a una que costaba 39,93 dólares al año. No pudo demostrar que fuera la más barata de todas.',
      'En 1947 se probó con ese problema el método símplex, recién inventado por George Dantzig. El método no revisa los infinitos planes posibles: salta de un vértice de la región al vértice vecino que mejora el costo, hasta que ninguno mejora. Nueve personas con calculadoras de escritorio trabajaron unos 120 días entre todas, y hallaron la respuesta exacta: 39,69 dólares.',
    ],
    pregunta: {
      texto: 'Una región factible acotada tiene 6 vértices e infinitos puntos. Para hallar el mínimo de una función objetivo lineal, ¿cuántos puntos basta evaluar, como mucho?',
      opciones: [
        { id: 'c', texto: '6: sus vértices', correcta: true },
        { id: 'inf', texto: 'Infinitos: todos los de la región', error: 'FAC', siFuera: 'Es cierto que cualquier punto de la región es un plan posible. Pero en una región cerrada y acotada el mínimo siempre cae en un vértice: bastan los 6.' },
        { id: 'uno', texto: '1: el cruce de las dos restricciones principales', error: 'VER', siFuera: 'Es cierto que muchas veces el óptimo está en un cruce así. Pero no siempre: hay que comparar Z en los 6 vértices.' },
      ],
      porque: 'En una región cerrada y acotada, el mínimo de Z está en un vértice. Con 6 vértices, bastan 6 evaluaciones para compararlos todos.',
    },
    fuente: 'G. B. Dantzig, «The Diet Problem», Interfaces, vol. 20, n.º 4 (1990), pp. 43–47.',
    voz: 'Infinitos planes, y basta mirar las esquinas.',
  };

  // El juego: la recta de nivel Z = k sobre la región del carrito. Toca la región mientras k no pase del mayor valor de Z.
  const Z_MAX4 = Math.max(...V_CARRO.map(Zc));
  const dibujo4 = v => ({ datos: { ejes: EJN(), regiones: [{ puntos: V_CARRO }],
    rectas: [recta([ZP, ZQ, v.k], { color: 'f' })].filter(Boolean),
    puntos: V_CARRO.map(w => ({ x: w[0], y: w[1] })),
    alt: `La región del carrito y la recta de nivel Z = ${f(v.k)}, que ${v.k <= Z_MAX4 ? 'toca' : 'ya no toca'} la región` }, estado: {} });
  const ZB = Zde(5, 2);
  const fig4 = (o = {}) => PLN({
    regiones: [{ puntos: V_CARRO }],
    rectas: [o.recta ? recta([5, 2, 44], { color: 'f', rotulo: o.valores ? undefined : 'Z = 44', en: [6.4, 6], pos: 'ne', desde: o.dRecta }) : null],
    puntos: [{ x: 0, y: 0, rotulo: o.valores ? 'Z = 0' : undefined, pos: 'ne', desde: o.d4 }, { x: 8, y: 0, rotulo: o.valores ? 'Z = 40' : '(8; 0)', pos: o.valores ? 'nw' : 'ne', desde: o.d1 }, { x: 8, y: 2, rotulo: o.valores ? 'Z = 44' : '(8; 2)', pos: 'e', desde: o.d2, color: o.valores ? 'f' : undefined },
      { x: 6, y: 4, rotulo: o.valores ? 'Z = 38' : '(6; 4)', pos: o.recta ? 'sw' : 'ne', desde: o.d3 }, { x: 0, y: 7, rotulo: o.valores ? 'Z = 14' : '(0; 7)', pos: 'ne', desde: o.d4 }],
    alt: o.valores ? 'La región del carrito con el valor de Z = 5x + 2y en cada vértice: el mayor, 44, en (8; 2)' : 'La región del carrito con sus vértices (0; 0), (8; 0), (8; 2), (6; 4) y (0; 7)',
  });
  const idea4 = {
    id: 'recta-de-nivel',
    titulo: 'El óptimo está en un vértice',
    pregunta: '¿Dónde está el mejor plan de toda la región factible?',
    temas: ['Método gráfico de optimización'],
    pieza: 'alg-region',
    aprendizaje: 'En una región cerrada y acotada, el máximo y el mínimo de Z están en vértices: se evalúa Z en todos y se compara.',
    actividad: 'Deslizar la recta de nivel sobre la región del carrito hasta que deje de tocarla.',
    // Lee: la recta de nivel se desliza al cambiar k. No dice en qué punto deja de tocar la región.
    lee: {
      tarjetas: [
        { titulo: 'Buscar el mejor plan', texto: 'La región factible del carrito tiene infinitos planes: también valen medios litros. Doña Rosa no puede probarlos uno por uno. Quiere saber, sin tantear, cuál le deja la mayor ganancia.',
          pieza: 'alg-region', dibujo: CARRITO({ cartel: { titulo: 'Busco', lineas: ['el plan', 'que más', 'me deje'] } }) },
        { titulo: 'Una regla que se desliza', texto: ['Cada valor de ', Zn, ' tiene su recta de nivel. Al subir ese valor, que aquí se llama k, la recta se corre sin girar, como una regla que se desliza sobre el papel. Mientras toque la región, hay algún plan posible que deja esa ganancia.'],
          ecuacion: ['3', Xn, ' + 4', Yn, ' = k'] },
        { titulo: 'Qué mirar al jugar', texto: 'Sube k poco a poco. La recta violeta avanza sobre la región sombreada. Fíjate en qué parte de la región queda la recta justo antes de salir de ella.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'La recta violeta junta los planes que dejan Z = k soles, con Z = 3x + 4y. Sube k y mira hasta dónde toca la región.',
      mision: {
        texto: 'Lleva la recta al mayor valor de k que todavía toca la región.',
        logrado: v => v.k === Z_MAX4,
        bien: 'Listo: un poco más y la recta ya no toca ningún plan posible.',
      },
      voz: 'La recta se corre sin girar.',
      leyenda: [{ s: FZ('k'), t: 'la ganancia de los planes de la recta' }, { s: 'zona sombreada', t: 'los planes posibles' }, { s: 'puntos', t: 'los vértices de la región' }],
      controles: [{ id: 'k', etiqueta: 'k: valor de Z', min: 0, max: 44, paso: 2, inicio: 12, decimales: 0, color: 'c-f' }],
      dibujo: dibujo4,
      lectura: v => [Zn, ` = ${f(v.k)}: la recta ${v.k <= Z_MAX4 ? 'toca la región' : 'ya no toca la región'}`],
      minimo: 4,
    },
    predice: {
      pregunta: ['Otro día cambian las ganancias: ', ...zP(5, 2), '. La región es la misma. ¿En qué vértice está ahora el máximo de ', Zn, '?'],
      datos: ['Los vértices de la región: (0; 0), (8; 0), (8; 2), (6; 4) y (0; 7)', 'x: litros de emoliente; y: litros de quinua'],
      voz: '¿La mejor esquina depende de Z?',
      opciones: [
        { id: 'c', texto: 'En (8; 2), en el borde de la derecha', correcta: true },
        { id: 'antes', texto: 'En (6; 4), el cruce de los dos bordes inclinados', error: 'TAL-MISMO-VERTICE', siFuera: 'Es cierto que ese cruce suele ser el mejor plan. Pero el óptimo depende de Z: ahí 5·6 + 2·4 = 38, y en (8; 2) Z vale 44.' },
        { id: 'x', texto: 'En (8; 0), porque el emoliente deja más', error: 'PL7', siFuera: 'Es cierto que conviene mucho emoliente. Pero en (8; 2) hay los mismos 8 litros y además 2 de quinua: 40 + 4 = 44 es más que 40.' },
        { id: 'y', texto: 'En (0; 7), el vértice más alto', error: 'PL7', siFuera: 'Es cierto que es el vértice con más quinua. Pero la quinua ahora deja poco: ahí Z vale 2·7 = 14, y en (8; 2) vale 44.' },
      ],
      dibujo: fig4(),
      revelar: fig4({ valores: true, recta: true }),
      coincide: 'Coincide: en (8; 2), Z vale 5·8 + 2·2 = 44, el mayor de los vértices.',
      noCoincide: 'Revisemos: Z vale 40 en (8; 0), 44 en (8; 2), 38 en (6; 4) y 14 en (0; 7). El mayor es 44.',
    },
    mira: {
      pieza: 'alg-region',
      datos: fig4({ valores: true, recta: true, d1: 1, d2: 2, d3: 3, d4: 3, dRecta: 4 }).datos,
      voz: 'Se evalúa cada esquina y se compara.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con Z = 5x + 2y se evalúa cada vértice. En (8; 0), solo emoliente:', ecuacion: ['5·8 + 2·0 = 40'] },
        { estado: { corte: 2 }, texto: 'En (8; 2), los mismos 8 litros de emoliente y 2 de quinua:', ecuacion: ['5·8 + 2·2 = 44'] },
        { estado: { corte: 3 }, texto: 'En (6; 4) y en (0; 7) hay más quinua, que ahora deja poco. En (0; 0) no hay nada:', ecuacion: ['5·6 + 2·4 = 38', SEP, '5·0 + 2·7 = 14', SEP, '5·0 + 2·0 = 0'] },
        { estado: { corte: 4 }, texto: 'El mayor es 44. La recta de nivel Z = 44 toca la región solo en la esquina (8; 2): un poco más lejos, ya no toca nada.', ecuacion: [Zn, ' máximo = ', MR('44'), ' en (8; 2)'] },
        { estado: { corte: 4, final: true }, texto: 'Por eso basta mirar los vértices: una recta que se desliza sale de un polígono por una esquina. El mínimo, 0, también está en un vértice: el origen.' },
      ],
    },
    regla: {
      texto: 'Método de los vértices. Primero se hallan los vértices de la región factible. Después se evalúa Z en cada uno. El mayor valor es el máximo de Z y el menor, el mínimo. La solución óptima es el vértice; el valor óptimo, su Z. No basta mirar los vértices de los ejes ni el de mayor x.',
      ecuacion: [...zP(5, 2), SEP, '(0; 0): 0', SEP, '(8; 0): 40', SEP, '(8; 2): 44', SEP, '(6; 4): 38', SEP, '(0; 7): 14'],
      condicion: 'la región es cerrada, es decir, sus bordes entran; es acotada, es decir, es un polígono que no sigue sin fin hacia ningún lado; y no es vacía.',
      voz: 'Todos los vértices, y se compara.',
      dibujo: fig4({ valores: true, recta: true }),
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'alg-region', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'alg-region', voz: 'Evalúa todos los vértices.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: empate, sin tope o vacía (revisar la región antes de evaluar) ----------
  // Objeto: el carrito un día en que cambia la ganancia del emoliente. Cambia: p, en Z = px + 4y. · Permanece: la región
  // del carrito. · Progresa: qué esquina gana, y cuándo dos empatan. · Se reserva: una región sin límites de arriba (la
  // predicción). · Debe verse: con un empate, la recta de nivel se apoya en todo un lado.
  // Errores: VER (el óptimo siempre es un solo vértice) · ACO (sin tope no hay ni máximo ni mínimo) · PL16 (evalúa los
  // vértices sin mirar si la región tiene tope) · TAL-SENTIDO (cambia máximo por mínimo) · UNA (ignora una restricción) ·
  // RED (redondea el vértice) · TAL-PISO (baja las dos coordenadas al entero y no compara) · VIS (deja el vértice con
  // fracciones) · TAL-MEZCLA · TAL-EMPATE-FALSO · TAL-VACIA-FALSA. Hipótesis.
  const lado = (A, B) => `En todo el lado de ${pt(A)} a ${pt(B)}`, solo = A => `Solo en ${pt(A)}`;
  function casoEmpate(r) {
    const F = familia(r), A = F.V[2], B = F.V[3], hay = r.uno([true, false]);
    const t = r.ent(2, 5), [p, q] = hay ? [t, t] : r.uno([[t + 1, t], [t, t + 1]]), Z = Zde(p, q), ord = mejor(F.V, Z);
    if (!hay && Z(ord[0]) === Z(ord[1])) return null;
    const gana = ord[0], otro = gana === A ? B : A;
    if (!hay && gana !== A && gana !== B) return null;
    const vals = `En ${pt(A)} vale ${f(Z(A))} y en ${pt(B)}, ${f(Z(B))}`;
    const ops = hay ? [
      { id: 'c', texto: lado(A, B), correcta: true },
      { id: 'a', texto: solo(A), error: 'VER', siFuera: `Bien: ${pt(A)} da el mayor valor, ${f(Z(A))}. Pero ${pt(B)} da lo mismo, y entre dos vértices vecinos que empatan todo el lado vale igual.` },
      { id: 'b', texto: solo(B), error: 'VER', siFuera: `Bien: ${pt(B)} da el mayor valor, ${f(Z(B))}. Pero ${pt(A)} da lo mismo, y entre dos vértices vecinos que empatan todo el lado vale igual.` },
      { id: 'mez', texto: solo([F.m, F.n]), error: 'TAL-MEZCLA', siFuera: `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} suma ${f(F.m + F.n)}: no es de la región.` },
    ] : [
      { id: 'c', texto: solo(gana), correcta: true },
      { id: 'lado', texto: lado(A, B), error: 'TAL-EMPATE-FALSO', siFuera: `Bien comparar los dos vértices del lado. Pero no empatan: ${vals.toLowerCase()}.` },
      { id: 'otro', texto: solo(otro), error: 'VER', siFuera: `Bien: ${pt(otro)} es un vértice. Pero ahí Z vale ${f(Z(otro))}, y en ${pt(gana)} vale ${f(Z(gana))}.` },
      { id: 'mez', texto: solo([F.m, F.n]), error: 'TAL-MEZCLA', siFuera: `Bien buscar x e y grandes. Pero ${pt([F.m, F.n])} suma ${f(F.m + F.n)}: no es de la región.` },
    ];
    return {
      pregunta: [`En la región de vértices ${F.V.slice(0, 4).map(pt).join(', ')} y ${pt(F.V[4])}, ¿dónde alcanza `, ...zP(p, q), ' su máximo?'],
      datos: [DD.metodo, DD.empate],
      opciones: opcionesDe(ops),
      solucion: { texto: hay ? `Los vértices vecinos ${pt(A)} y ${pt(B)} empatan en el mayor valor: todo el lado entre ellos es óptimo.` : `El mayor valor está en un solo vértice, ${pt(gana)}: no hay empate.`, ecuacion: tabla(F.V.slice(1), p, q) },
      pasos: [
        { tipo: 'pide', texto: 'Piden en qué puntos de la región Z toma su mayor valor.' },
        { tipo: 'regla', texto: 'El máximo está en un vértice. Si dos vértices vecinos empatan en el mayor valor, todo el lado entre ellos es óptimo.' },
        { tipo: 'cuentas', texto: 'Z en cada vértice (en el origen vale 0):', ecuacion: tabla(F.V.slice(1), p, q) },
        { tipo: 'sentido', texto: hay ? `${vals}: empatan. La recta de nivel de ese valor es paralela al borde x + y = ${f(F.s)} y se apoya en todo el lado.` : `${vals}: no empatan. El máximo está solo en ${pt(gana)}.` },
      ],
      dibujo: PLN({ regiones: [{ puntos: F.V }], puntos: F.V.map(w => ({ x: w[0], y: w[1] })), alt: `La región de vértices ${F.V.map(pt).join(', ')}` }),
      respuesta: [MR(hay ? lado(A, B) : solo(gana))],
      _v: { tipo: 'empate', V: F.V, p, q },
    };
  }
  function casoSinTope(r) {
    const s = r.ent(5, 9), n0 = r.ent(1, 3), p = r.ent(1, 6), q = r.uno([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q), A = [s - n0, n0], B = [0, s];
    const ord = mejor([A, B], Z, false), min = Z(ord[0]), otro = Z(ord[1]);
    return {
      pregunta: [`La región de x ≥ 0, y ≥ ${f(n0)} y x + y ≥ ${f(s)} sigue sin fin hacia arriba y hacia la derecha. ¿Qué valores extremos tiene `, ...zP(p, q), ' en ella?'],
      datos: [DD.sinTope, DD.vertice],
      opciones: opcionesDe([
        { id: 'c', texto: `Mínimo ${f(min)}, sin máximo`, correcta: true },
        { id: 'sentido', texto: `Máximo ${f(min)}, sin mínimo`, error: 'TAL-SENTIDO', siFuera: `Bien hallar el valor ${f(min)} en ${pt(ord[0])}. Pero es el menor: la región sigue hacia donde Z crece, así que lo que falta es el máximo.` },
        { id: 'otro', texto: `Mínimo ${f(otro)}, sin máximo`, error: 'VER', siFuera: `Bien: no hay máximo, y ${pt(ord[1])} es un vértice. Pero ahí Z vale ${f(otro)}, y en ${pt(ord[0])} vale ${f(min)}, que es menos.` },
        { id: 'nada', texto: 'Ni máximo ni mínimo', error: 'ACO', siFuera: `Es cierto que no hay máximo. Pero hacia abajo y a la izquierda la región sí termina: en el vértice ${pt(ord[0])}, Z toma su menor valor, ${f(min)}.` },
      ]),
      solucion: { texto: `Hacia arriba y a la derecha Z crece sin tope: no hay máximo. El mínimo está en un vértice: ${pt(A)} o ${pt(B)}.`, ecuacion: tabla([A, B], p, q) },
      pasos: [
        { tipo: 'pide', texto: 'Piden si Z tiene máximo y mínimo en la región, y cuánto valen.' },
        { tipo: 'datos', texto: `La región tiene dos vértices: ${pt(A)}, donde y = ${f(n0)} cruza a x + y = ${f(s)}, y ${pt(B)}, sobre el eje y.` },
        { tipo: 'regla', texto: 'En una región no acotada se mira hacia dónde crece Z. Si la región sigue sin fin hacia ese lado, no hay máximo; el mínimo, si existe, está en un vértice.' },
        { tipo: 'cuentas', texto: 'Con las dos ganancias positivas, Z crece hacia arriba y a la derecha. En los vértices:', ecuacion: tabla([A, B], p, q) },
        { tipo: 'sentido', texto: `El menor es ${f(min)}, en ${pt(ord[0])}. Y siempre hay un plan mayor: ${pt([s + 10, n0])} ya da ${f(Z([s + 10, n0]))}.` },
      ],
      dibujo: PLN({ regiones: [{ puntos: poli([[-1, -1, -s], [0, -1, -n0], [-1, 0, 0]]) }], rectas: [recta([1, 1, s]), recta([0, 1, n0])], alt: `La región sobre las rectas x + y = ${f(s)} e y = ${f(n0)}, que sigue sin fin hacia arriba y a la derecha` }),
      respuesta: [MR(`Mínimo ${f(min)}, sin máximo`)],
      _v: { tipo: 'sinTope', s, n0, p, q },
    };
  }
  function casoVacia(r) {
    const a = r.ent(4, 8), hay = r.uno([true, false]), b = hay ? r.ent(1, a - 2) : a + r.ent(1, 3), p = r.ent(2, 5), q = r.uno([1, 2, 3, 4, 5, 6].filter(w => w !== p)), Z = Zde(p, q);
    const NADA = 'No existe: la región es vacía';
    const sis = `x ≥ 0, x + y ≤ ${f(a)} e y ≥ ${f(b)}`;
    let ops, sol, pasos, resp;
    if (hay) {
      const V = [[0, b], [a - b, b], [0, a]], ord = mejor(V, Z), max = Z(ord[0]);
      if (max === Z(ord[1]) || p * a === max) return null;
      ops = [
        { id: 'c', texto: f(max), correcta: true },
        { id: 'nada', texto: NADA, error: 'TAL-VACIA-FALSA', siFuera: `Sería cierto si ningún punto cumpliera todo. Pero ${pt([0, b])} cumple las tres: la región existe, y su máximo es ${f(max)}.` },
        { id: 'fuera', texto: f(p * a), error: 'UNA', siFuera: `Bien evaluar un cruce: ${pt([a, 0])} da ${f(p)}·${f(a)} = ${f(p * a)}. Pero ese punto no cumple y ≥ ${f(b)}: no es de la región.` },
        { id: 'otro', texto: f(Z(ord[1])), error: 'VER', siFuera: `Bien: ${pt(ord[1])} es un vértice. Pero ahí Z vale ${f(Z(ord[1]))}, y en ${pt(ord[0])} vale ${f(max)}.` },
      ];
      sol = { texto: `La región es un triángulo de vértices ${V.map(pt).join(', ')}. El mayor Z está en ${pt(ord[0])}.`, ecuacion: tabla(V, p, q) };
      pasos = [
        { tipo: 'pide', texto: 'Piden el máximo de Z, si la región existe.' },
        { tipo: 'regla', texto: 'Primero se revisa que la región no sea vacía. Si existe y es acotada, el máximo está en un vértice.' },
        { tipo: 'cuentas', texto: `Como ${f(b)} es menor que ${f(a)}, hay puntos que cumplen todo. Los vértices y su Z:`, ecuacion: tabla(V, p, q) },
        { tipo: 'sentido', texto: `El mayor es ${f(max)}, en ${pt(ord[0])}. El punto ${pt([a, 0])} no cuenta: no cumple y ≥ ${f(b)}.` },
      ];
      resp = ['Z máximo = ', MR(f(max))];
    } else {
      ops = [
        { id: 'c', texto: NADA, correcta: true },
        { id: 'b', texto: f(q * b), error: 'UNA', siFuera: `Bien: ${pt([0, b])} cumple y ≥ ${f(b)}. Pero no cumple x + y ≤ ${f(a)}, porque 0 + ${f(b)} = ${f(b)} pasa de ${f(a)}.` },
        { id: 'a', texto: f(q * a), error: 'UNA', siFuera: `Bien: ${pt([0, a])} cumple x + y ≤ ${f(a)}. Pero no cumple y ≥ ${f(b)}, porque ${f(a)} es menos que ${f(b)}.` },
        { id: 'x', texto: f(p * a), error: 'UNA', siFuera: `Bien: ${pt([a, 0])} cumple x + y ≤ ${f(a)}. Pero no cumple y ≥ ${f(b)}, porque ahí y vale 0.` },
      ];
      sol = { texto: `Si y es por lo menos ${f(b)} y x no es negativo, la suma x + y es por lo menos ${f(b)}: nunca baja a ${f(a)}. Ningún punto cumple todo.`, ecuacion: [`x + y ≥ ${f(b)}`, SEP, `x + y ≤ ${f(a)}: imposible a la vez`] };
      pasos = [
        { tipo: 'pide', texto: 'Piden el máximo de Z, si la región existe.' },
        { tipo: 'regla', texto: 'Primero se revisa que la región no sea vacía: si ningún punto cumple todas las restricciones, no hay nada que optimizar.' },
        { tipo: 'aplica', texto: `Con x ≥ 0 e y ≥ ${f(b)}, la suma x + y vale ${f(b)} o más. Pero la otra restricción la quiere en ${f(a)} o menos.`, ecuacion: [`x + y ≥ ${f(b)}`, SEP, `x + y ≤ ${f(a)}: imposible a la vez`] },
        { tipo: 'sentido', texto: `Las dos restricciones se contradicen: la región es vacía y Z no tiene máximo ni mínimo.` },
      ];
      resp = [MR(NADA)];
    }
    return {
      pregunta: [`¿Cuál es el máximo de `, ...zP(p, q), ` con ${sis}?`],
      datos: [DD.vacia, DD.metodo],
      opciones: opcionesDe(ops), solucion: sol, pasos, respuesta: resp,
      _v: { tipo: 'vacia', a, b, p, q },
    };
  }
  function casoEnteros(r) {
    const c1 = r.ent(5, 14), c2 = r.ent(5, 14), [p, q] = r.uno([[1, 1], [3, 2], [2, 3], [4, 3], [3, 4]]), Z = Zde(p, q);
    const vx = (2 * c1 - c2) / 3, vy = (2 * c2 - c1) / 3;
    if (vx <= 0 || vy <= 0 || Number.isInteger(vx)) return null;
    const ok = w => 2 * w[0] + w[1] <= c1 && w[0] + 2 * w[1] <= c2;
    let best = null;
    for (let x = 0; x <= c1; x++) for (let y = 0; y <= c2; y++) if (ok([x, y]) && (!best || Z([x, y]) > Z(best))) best = [x, y];
    const rd = [Math.round(vx), Math.round(vy)], piso = [Math.floor(vx), Math.floor(vy)], zv = Z([vx, vy]);
    if (ok(rd) || Z(piso) >= Z(best)) return null;
    const falla = 2 * rd[0] + rd[1] > c1 ? `${sust(2, 1, rd[0], rd[1])} = ${f(2 * rd[0] + rd[1])} pasa de ${f(c1)}` : `${sust(1, 2, rd[0], rd[1])} = ${f(rd[0] + 2 * rd[1])} pasa de ${f(c2)}`;
    return {
      pregunta: ['Si ', Xn, ' e ', Yn, ` son enteros mayores o iguales que 0, con ${inT([2, 1, c1])} y ${inT([1, 2, c2])}, ¿cuál es el máximo de `, ...zP(p, q), '?'],
      datos: [DD.enteros, DD.cruce],
      opciones: opcionesDe([
        { id: 'c', texto: f(Z(best)), correcta: true },
        { id: 'rd', texto: f(Z(rd)), error: 'RED', siFuera: `Bien hallar el cruce, ${pt([vx, vy])}. Pero al redondearlo a ${pt(rd)} se sale de la región: ${falla}.` },
        { id: 'piso', texto: f(Z(piso)), error: 'TAL-PISO', siFuera: `Bien: ${pt(piso)} es entero y cumple todo. Pero no es el mejor: ${pt(best)} también cumple y da ${f(Z(best))}.` },
        { id: 'frac', texto: num(zv), error: 'VIS', siFuera: `Bien hallar el cruce de los bordes. Pero sus coordenadas no son enteras: ${pt([vx, vy])} no es un plan permitido.` },
      ]),
      solucion: { texto: `El cruce de los bordes es ${pt([vx, vy])}, que no es entero. Entre los puntos enteros de la región cercanos a él, el mejor es ${pt(best)}.`, ecuacion: [`${sust(2, 1, best[0], best[1])} = ${f(2 * best[0] + best[1])} ≤ ${f(c1)}`, SEP, `${sust(1, 2, best[0], best[1])} = ${f(best[0] + 2 * best[1])} ≤ ${f(c2)}`, SEP, `Z = ${sust(p, q, best[0], best[1])} = ${f(Z(best))}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el mayor valor de Z entre los puntos de coordenadas enteras de la región.' },
        { tipo: 'datos', texto: `Los bordes 2x + y = ${f(c1)} y x + 2y = ${f(c2)} se cruzan en ${pt([vx, vy])}: no es un punto entero.` },
        { tipo: 'regla', texto: 'Con x e y enteros solo valen los puntos enteros de la región. Redondear el vértice puede salirse: se prueban los enteros cercanos que cumplen todo.' },
        { tipo: 'cuentas', texto: `El redondeo ${pt(rd)} no cumple: ${falla}. Se comparan los enteros vecinos que sí cumplen; el mejor es ${pt(best)}:`, ecuacion: [`${sust(2, 1, best[0], best[1])} = ${f(2 * best[0] + best[1])} ≤ ${f(c1)}`, SEP, `${sust(1, 2, best[0], best[1])} = ${f(best[0] + 2 * best[1])} ≤ ${f(c2)}`, SEP, `Z = ${sust(p, q, best[0], best[1])} = ${f(Z(best))}`] },
        { tipo: 'sentido', texto: `Es un poco menos que el valor en el cruce, ${num(zv)}: con enteros nunca se puede superar ese tope.` },
      ],
      respuesta: ['Z máximo = ', MR(f(Z(best)))],
      _v: { tipo: 'enteros', c1, c2, p, q },
    };
  }
  const TIPOS5 = [casoEmpate, casoSinTope, casoVacia, casoEnteros];

  // Ejemplos de la idea 5. Cuentas rehechas aparte. Correctas de nivel 3 en las posiciones E, C, B, A, D.
  const EJEMPLOS_5 = [
    ej(1, 'Dos vértices empatan', ['Una región tiene vértices (0; 0), (6; 0), (4; 2) y (0; 4). ¿Dónde es máxima ', ...zP(1, 1), '?'], [DD.metodo, DD.empate],
      [{ texto: 'Z en cada vértice:', ecuacion: ['(6; 0): 6', SEP, '(4; 2): 4 + 2 = 6', SEP, '(0; 4): 4'] }, { texto: 'Los vértices vecinos (6; 0) y (4; 2) empatan: todo el lado entre ellos es óptimo.' }], [MR('En todo el lado de (6; 0) a (4; 2)')]),
    ej(1, 'Una región vacía', '¿Existe algún punto que cumpla x + y ≤ 4 y x + y ≥ 7?', [DD.vacia],
      [{ texto: 'La suma x + y no puede ser a la vez 4 o menos y 7 o más. Ningún punto cumple las dos.' }], [MR('No: la región es vacía')]),
    ej(1, '¿Tiene tope?', '¿La región de x ≥ 0, y ≥ 0 y x + y ≥ 3 es acotada?', [DD.sinTope],
      [{ texto: 'Los puntos (10; 0), (100; 0) y (1000; 0) cumplen todo: la región sigue sin fin hacia la derecha.' }], [MR('No: es no acotada')]),
    ej(1, 'Sin máximo', ['En la región de x ≥ 0, y ≥ 0 y x + y ≥ 3, ¿tiene máximo ', ...zP(2, 1), '?'], [DD.sinTope],
      [{ texto: 'Sobre el eje x la región sigue sin fin, y ahí Z crece sin parar:', ecuacion: ['(10; 0): 20', SEP, '(100; 0): 200'] }], [MR('No tiene máximo')]),
    ej(1, 'Pero sí mínimo', ['En la región de x ≥ 0, y ≥ 0 y x + y ≥ 3, ¿cuál es el mínimo de ', ...zP(2, 1), '?'], [DD.sinTope, DD.vertice],
      [{ texto: 'Los vértices son (3; 0) y (0; 3). Z crece al alejarse de ellos:', ecuacion: ['(3; 0): 6', SEP, '(0; 3): 3'] }], ['Z mínimo = ', MR('3, en (0; 3)')]),
    ej(2, 'Reconocer el empate', ['En una región, el borde x + 2y = 10 une los vértices (6; 2) y (2; 4), los de mayor valor. ¿Dónde es máxima ', ...zP(2, 4), '?'], [DD.empate, DD.valor],
      [{ texto: 'Z en los dos vértices:', ecuacion: ['(6; 2): 12 + 8 = 20', SEP, '(2; 4): 4 + 16 = 20'] }, { texto: 'Empatan: Z = 2x + 4y es el doble de x + 2y, así que su recta de nivel es paralela a ese borde.' }], [MR('En todo el lado de (6; 2) a (2; 4)')]),
    ej(2, 'Un punto del lado óptimo', ['Con ', ...zP(1, 1), ', los vértices (6; 0) y (4; 2) empatan en el máximo, 6. ¿El punto (5; 1) también es óptimo?'], [DD.empate, DD.valor],
      [{ texto: 'El punto está en el lado que une los dos vértices, y su valor es el mismo:', ecuacion: ['5 + 1 = 6'] }], [MR('Sí: Z también vale 6')]),
    ej(2, 'Mínimo en una región sin tope', ['¿Cuál es el mínimo de ', ...zP(3, 2), ' con x ≥ 0, y ≥ 1 y x + y ≥ 5?'], [DD.sinTope, DD.vertice],
      [{ texto: 'Vértices: y = 1 con x + y = 5 da (4; 1); y sobre el eje y, (0; 5).', ecuacion: ['(4; 1): 12 + 2 = 14', SEP, '(0; 5): 10'] }, { texto: 'Hacia arriba y a la derecha Z crece: el mínimo es el menor de los dos.' }], ['Z mínimo = ', MR('10')],
      { figura: PLN({ regiones: [{ puntos: poli([[-1, -1, -5], [0, -1, -1], [-1, 0, 0]]) }], rectas: [recta([1, 1, 5]), recta([0, 1, 1])], alt: 'La región sobre las rectas x + y = 5 e y = 1, que sigue sin fin' }) }),
    ej(2, '¿Cuándo se vacía?', 'La región de x ≥ 0, y ≥ 0, x + y ≤ 6 e y ≥ k, ¿para qué valores de k queda vacía?', [DD.vacia, 'k: el mínimo que se le exige a y'],
      [{ texto: 'Con x ≥ 0, lo más que puede valer y es 6, en el punto (0; 6). Si se le exige más de 6, ningún punto cumple.' }], [MR('Para k mayor que 6')]),
    ej(2, 'Solo puntos enteros', ['Con ', Xn, ' e ', Yn, ' enteros mayores o iguales que 0 y 2x + 2y ≤ 7, ¿cuál es el máximo de ', ...zP(1, 1), '?'], [DD.enteros],
      [{ texto: 'La inecuación dice x + y ≤ 3,5. Con enteros, la suma llega a lo más a 3, por ejemplo en (2; 1).' }], ['Z máximo = ', MR('3')]),
    ej(3, 'Elegir la función que empata', ['Una región tiene vértices (0; 0), (5; 0), (3; 4) y (0; 5). ¿Con cuál de estas funciones el máximo se alcanza en todo un lado?'], [DD.empate, DD.valor],
      [{ texto: 'Con Z = 2x + y, los vértices vecinos (5; 0) y (3; 4) empatan en el mayor valor:', ecuacion: ['(5; 0): 10', SEP, '(3; 4): 6 + 4 = 10', SEP, '(0; 5): 5'] },
        { texto: [letra('A'), ' tiene su máximo solo en (3; 4), con 7. ', letra('B'), ', solo en (3; 4), con 11. ', letra('C'), ', solo en (5; 0), con 15, y ', letra('D'), ', solo en (0; 5), con 10.'] }],
      [letra('E'), ', ', MR('Z = 2x + y')], { alternativas: ['Z = x + y', 'Z = x + 2y', 'Z = 3x + y', 'Z = 2y', 'Z = 2x + y'] }),
    ej(3, 'La dieta más barata', ['Una ración mezcla ', Xn, ' kg de harina de pescado e ', Yn, ' kg de maíz. Debe cumplir x + y ≥ 8 y x ≥ 2. El costo es ', ...zP(6, 2), ' soles. ¿Cuál es el costo mínimo?'], [DD.sinTope, DD.vertice, DD.noNeg],
      [{ texto: 'Vértices: x = 2 con x + y = 8 da (2; 6); y sobre el eje x, (8; 0).', ecuacion: ['(2; 6): 12 + 12 = 24', SEP, '(8; 0): 48'] },
        { texto: [letra('A'), ' usa (0; 8), que no cumple x ≥ 2. ', letra('B'), ' usa (2; 0), que no cumple x + y ≥ 8. ', letra('D'), ' toma el otro vértice. ', letra('E'), ' cree que sin tope no hay mínimo.'] }],
      [letra('C'), ', ', MR('S/ 24')], { alternativas: ['S/ 16', 'S/ 12', 'S/ 24', 'S/ 48', 'No tiene mínimo'] }),
    ej(3, 'Cajas enteras', ['Con ', Xn, ' e ', Yn, ' enteros mayores o iguales que 0, 2x + y ≤ 8 y x + 2y ≤ 8, ¿cuál es el máximo de ', ...zP(1, 1), '?'], [DD.enteros, DD.cruce],
      [{ texto: 'Los bordes se cruzan en (8/3; 8/3), que no es entero. Su redondeo, (3; 3), no cumple: 2·3 + 3 = 9.' }, { texto: 'Entre los enteros que cumplen, (3; 2) y (2; 3) dan la mayor suma:', ecuacion: ['2·3 + 2 = 8', SEP, '3 + 2·2 = 7', SEP, 'Z = 3 + 2 = 5'] },
        { texto: [letra('A'), ' redondea el cruce a (3; 3). ', letra('C'), ' baja el cruce a (2; 2) y no compara. ', letra('D'), ' deja el valor del cruce, 16/3, y ', letra('E'), ' usa (4; 4), que no cumple.'] }],
      [letra('B'), ', ', MR('5')], { alternativas: ['6', '5', '4', '16/3', '8'] }),
    ej(3, 'Máximo y mínimo sin tope', ['En la región de x ≥ 0, y ≥ 0, x + y ≥ 4 y x + 3y ≥ 6, ¿qué valores extremos tiene ', ...zP(2, 3), '?'], [DD.sinTope, DD.vertice, DD.cruce],
      [{ texto: 'Vértices: (0; 4), el cruce de los dos bordes y (6; 0). Para el cruce, a x + 3y = 6 se le resta x + y = 4 y se va x:', ecuacion: ['2y = 6 − 4 = 2', SEP, 'y = 1', SEP, 'x = 4 − 1 = 3'] }, { texto: 'Z en cada uno:', ecuacion: ['(0; 4): 12', SEP, '(3; 1): 6 + 3 = 9', SEP, '(6; 0): 12'] },
        { texto: [letra('B'), ' toma un vértice de los ejes. ', letra('C'), ' cambia mínimo por máximo. ', letra('D'), ' cree que sin tope no hay mínimo, y ', letra('E'), ' usa el origen, que no es de la región.'] }],
      [letra('A'), ', ', MR('mínimo 9, sin máximo')], { alternativas: ['Mínimo 9, sin máximo', 'Mínimo 12, sin máximo', 'Máximo 9, sin mínimo', 'Ni máximo ni mínimo', 'Mínimo 0, sin máximo'] }),
    ej(3, 'El valor de k', ['En una región, los vértices vecinos (6; 2) y (3; 5) son los de mayor valor. ¿Para qué valor de k la función ', Zn, ' = k', Xn, ' + 3', Yn, ' es máxima en todo ese lado?'], [DD.empate, DD.valor, 'k: lo que aporta a Z cada unidad de x'],
      [{ texto: 'Los dos vértices deben empatar:', ecuacion: ['6k + 3·2 = 3k + 3·5', SEP, '6k + 6 = 3k + 15', SEP, '3k = 9', SEP, 'k = 3'] },
        { texto: [letra('A'), ' pasa el 6 sin cambiarle el signo: 3k = 21. ', letra('B'), ' iguala solo los términos con k. ', letra('C'), ' olvida multiplicar por 3 la y: 6k + 2 = 3k + 5. ', letra('E'), ' divide 9 entre 1.'] }],
      [letra('D'), ', ', MR('k = 3')], { alternativas: ['7', '0', '1', '3', '9'] }),
  ];

  // «En el mundo» de la idea 5. La formulación de raciones de costo mínimo con programación lineal es el método
  // corriente de la industria de alimento balanceado (FAO, manuales de formulación de alimentos para peces). Cuenta de la
  // pregunta: x + y ≥ 10, Z = 5x + 2y: en (10; 0) vale 50, en (0; 10) vale 20; sin tope hacia arriba.
  const MUNDO_5 = {
    hecho: 'El alimento de las truchas se formula al costo mínimo',
    parrafos: [
      'Las fábricas de alimento balanceado, como las que abastecen a los criaderos de trucha del lago Titicaca, mezclan harinas, granos y aceites. Cada mezcla debe llegar, por lo menos, a ciertos mínimos de proteína, grasa y energía. La receta suele calcularse con programación lineal para que salga lo más barata posible.',
      'Como las restricciones son mínimos, la región factible no tiene techo: siempre se puede echar más de todo y seguir cumpliendo, y por eso el costo no tiene máximo. Pero hacia abajo la región sí termina en vértices, y en uno de ellos está la mezcla más barata.',
    ],
    pregunta: {
      texto: 'Una mezcla debe cumplir x + y ≥ 10, con x ≥ 0 e y ≥ 0, y su costo es Z = 5x + 2y. ¿Qué pasa con el costo?',
      opciones: [
        { id: 'c', texto: 'Tiene mínimo, 20, y no tiene máximo', correcta: true },
        { id: 'nada', texto: 'No tiene mínimo ni máximo: la región no tiene tope', error: 'ACO', siFuera: 'Es cierto que la región sigue sin fin y por eso no hay máximo. Pero hacia abajo termina en dos vértices, y en (0; 10) el costo es el menor: 2·10 = 20.' },
        { id: 'x', texto: 'Tiene mínimo, 50, y no tiene máximo', error: 'VER', siFuera: 'Es cierto que (10; 0) es un vértice, y ahí el costo es 5·10 = 50. Pero falta el otro vértice: en (0; 10) cuesta 20, que es menos.' },
      ],
      porque: 'La región sigue sin fin hacia donde el costo crece: no hay máximo. Sus vértices son (10; 0), con 50, y (0; 10), con 20: el mínimo es 20.',
    },
    fuente: 'FAO, manuales de formulación de alimentos para peces: raciones de costo mínimo con programación lineal.',
    voz: 'Sin techo no hay máximo, pero sí mínimo.',
  };

  // El juego: Z = px + 4y sobre la región del carrito. Cada vértice muestra su Z; la recta de nivel va por el mayor.
  const POS5 = ['nw', 'sw', 'sw', 'ne'];
  const dibujo5 = v => {
    const Z = Zde(v.p, 4), W = V_CARRO.slice(1), max = Math.max(...W.map(Z));
    return { datos: { ejes: EJN(), regiones: [{ puntos: V_CARRO }],
      rectas: [recta([v.p, 4, max], { color: 'f' })],
      puntos: [{ x: 0, y: 0 }, ...W.map((w, k) => ({ x: w[0], y: w[1], rotulo: f(Z(w)), pos: POS5[k], color: Z(w) === max ? 'f' : undefined }))],
      alt: `La región del carrito con el valor de Z = ${lin(v.p, 4)} en cada vértice: ${W.map(w => `${pt(w)}, ${f(Z(w))}`).join('; ')}` }, estado: {} };
  };
  const tope5 = p => { const Z = Zde(p, 4), W = V_CARRO.slice(1), max = Math.max(...W.map(Z)); return { max, cuales: W.filter(w => Z(w) === max) }; };
  const REG5 = poli([[-1, -1, -6], ...NONEG]);
  const fig5 = (o = {}) => PLN({
    regiones: [{ puntos: REG5, desde: o.dReg }],
    rectas: [recta([1, 1, 6], { desde: o.dReg }),
      o.niveles ? recta([3, 4, 18], { color: 'f', rotulo: 'Z = 18', en: [4, 1.5], pos: 'sw', desde: o.d18 }) : null,
      o.niveles ? recta([3, 4, 36], { color: 'f', discontinua: true, rotulo: 'Z = 36', en: [8, 3], pos: 'ne', desde: o.d36 }, [0, 0.4, 12, 10]) : null,
      o.niveles ? recta([3, 4, 60], { color: 'f', discontinua: true, rotulo: 'Z = 60', en: [9.6, 7.8], pos: 'ne', desde: o.d36 }) : null],
    puntos: [{ x: 6, y: 0, rotulo: '(6; 0)', pos: 'ne', desde: o.dReg }, { x: 0, y: 6, rotulo: '(0; 6)', pos: 'ne', desde: o.dReg }],
    alt: o.niveles ? 'La región sobre la recta x + y = 6, sin tope: la recta de nivel Z = 18 la toca solo en (6; 0), y las de 36 y 60 la siguen cruzando' : 'La región sobre la recta x + y = 6, que sigue sin fin hacia arriba y a la derecha',
  });
  const idea5 = {
    id: 'casos-especiales',
    titulo: 'Empate, sin tope o vacía',
    pregunta: '¿Qué pasa si dos esquinas empatan, o si la región no tiene tope?',
    temas: ['Método gráfico de optimización'],
    pieza: 'alg-region',
    aprendizaje: 'Si dos vértices vecinos empatan, todo el lado es óptimo; una región sin tope puede no tener máximo o mínimo; una vacía no tiene solución.',
    actividad: 'Cambiar la ganancia del emoliente y ver qué esquina del carrito gana cada vez.',
    // Lee: la ganancia que cambia y las palabras acotada y no acotada. No dice qué pasa con Z en una región sin tope.
    lee: {
      tarjetas: [
        { titulo: 'La ganancia cambia', texto: 'El precio de las hierbas del emoliente sube y baja, y con él cambia lo que doña Rosa gana por litro. La región de planes posibles es la misma, pero la función objetivo ya no.',
          pieza: 'alg-region', dibujo: CARRITO({ cartel: { titulo: 'Gano', lineas: ['S/ p por litro', 'de emoliente', 'S/ 4 por litro', 'de quinua'] } }) },
        { titulo: 'Una ganancia con letra', texto: ['La ganancia por litro de emoliente se llama ahora p, y la de quinua sigue en 4 soles. Para cada valor de p hay que volver a evaluar los vértices: la mejor esquina puede cambiar.'],
          ecuacion: [Zn, ' = p', Xn, ' + 4', Yn] },
        { titulo: 'Con tope o sin tope', texto: 'La región del carrito es acotada: es un polígono que se puede encerrar en un círculo. Una región es no acotada si sigue sin fin hacia algún lado, como un terreno al que le falta una pared.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cada vértice lleva escrito su valor de Z, y la recta violeta pasa por el mayor. Cambia p y fíjate qué esquina gana. Busca qué pasa con la recta cuando dos esquinas valen lo mismo.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'La ganancia del emoliente es p soles por litro: Z = px + 4y. Cambia p y mira qué vértice da el mayor valor.',
      mision: {
        texto: 'Cambia p hasta que dos vértices empaten en el mayor valor de Z.',
        logrado: v => tope5(v.p).cuales.length > 1,
        bien: 'Listo: con ese empate, la recta de nivel se apoya en todo el lado.',
      },
      voz: 'La región no cambia; la mejor esquina, sí.',
      leyenda: [{ s: 'p', t: 'la ganancia por litro de emoliente' }, { s: FZ('números'), t: 'el valor de Z en cada vértice' }, { s: FZ('recta'), t: 'la recta de nivel del mayor valor' }],
      controles: [{ id: 'p', etiqueta: 'p: soles por litro de emoliente', min: 1, max: 6, paso: 1, inicio: 3, unidad: '', decimales: 0 }],
      dibujo: dibujo5,
      lectura: v => { const t = tope5(v.p); return [Zn, ` máximo = ${f(t.max)}, ${t.cuales.length > 1 ? `empate entre ${pt(t.cuales[0])} y ${pt(t.cuales[1])}` : `solo en ${pt(t.cuales[0])}`}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Un día de feria no hay límites de carga ni de hornilla. Solo se exige preparar 6 litros o más: ', ...inP([1, 1, 6], '≥'), '. La región sigue sin fin hacia arriba y a la derecha. ¿Qué pasa con ', ...zP(ZP, ZQ), '?'],
      datos: ['Los vértices de la región: (6; 0) y (0; 6)', 'x ≥ 0 e y ≥ 0: los litros no son negativos'],
      voz: '¿Hacia dónde crece Z?',
      opciones: [
        { id: 'c', texto: 'Tiene mínimo y no tiene máximo', correcta: true },
        { id: 'nada', texto: 'No tiene máximo ni mínimo: la región no está cerrada', error: 'ACO', siFuera: 'Es cierto que sin tope no hay máximo. Pero hacia abajo la región sí termina, en la recta x + y = 6: ningún plan posible deja menos que el vértice (6; 0).' },
        { id: 'dos', texto: 'Tiene máximo y mínimo, los dos en vértices', error: 'PL16', siFuera: 'Sería cierto en una región acotada. Aquí siempre hay un plan posible con más litros y más ganancia: evaluar (6; 0) y (0; 6) no da el máximo.' },
        { id: 'max', texto: 'Tiene máximo y no tiene mínimo', error: 'TAL-SENTIDO', siFuera: 'Es cierto que falta uno de los dos. Pero Z crece con los litros, y la región sigue hacia más litros: lo que no existe es el máximo.' },
      ],
      dibujo: fig5(),
      revelar: fig5({ niveles: true }),
      coincide: 'Coincide: el menor valor, 18, está en (6; 0); hacia arriba Z crece sin tope.',
      noCoincide: 'Revisemos: en (6; 0) Z vale 18 y en (0; 6), 24. Hacia arriba y a la derecha, Z sigue creciendo.',
    },
    mira: {
      pieza: 'alg-region',
      datos: fig5({ niveles: true, dReg: 1, d18: 2, d36: 3 }).datos,
      voz: 'Primero se mira la región; después, los vértices.',
      pasos: [
        { estado: { corte: 1 }, texto: 'La región está del lado de la recta x + y = 6 que no tiene al origen. No tiene tope: sigue sin fin hacia arriba y a la derecha. Es no acotada.', ecuacion: inP([1, 1, 6], '≥') },
        { estado: { corte: 2 }, texto: 'Hacia abajo sí termina. En sus vértices, Z vale 18 y 24. La recta de nivel Z = 18 toca la región solo en (6; 0): ese es el mínimo.', ecuacion: ['(6; 0): 3·6 = 18', SEP, '(0; 6): 4·6 = 24'] },
        { estado: { corte: 3 }, texto: 'Hacia arriba, las rectas de Z = 36 y Z = 60 siguen cruzando la región, y así cualquier otra: no hay máximo.', ecuacion: ['(12; 0): 36', SEP, '(20; 0): 60'] },
        { estado: { corte: 3, final: true }, texto: 'Otro caso: si se exige a la vez x + y ≤ 10 y x + y ≥ 12, ningún plan cumple las dos. La región es vacía y no hay nada que optimizar.', ecuacion: ['x + y ≤ 10', SEP, 'x + y ≥ 12', SEP, 'región vacía'] },
      ],
    },
    regla: {
      texto: 'Antes de evaluar vértices se revisa la región. Si es vacía, el problema no tiene solución. Si es no acotada, Z puede no tener máximo o no tener mínimo: depende de hacia dónde crece. Y si dos vértices vecinos empatan en el valor óptimo, todo el lado entre ellos es óptimo: hay infinitas soluciones.',
      ecuacion: [...inP([1, 1, 6], '≥'), SEP, ...zP(ZP, ZQ), SEP, 'mínimo: 18, en (6; 0)', SEP, 'máximo: no tiene'],
      condicion: 'x e y pueden tomar cualquier valor. Si deben ser enteros, solo valen los puntos de coordenadas enteras de la región, y redondear un vértice puede salirse de ella: se comparan los enteros cercanos que cumplen todo.',
      voz: 'Vacía, sin tope o con empate: se revisa antes.',
      dibujo: fig5({ niveles: true }),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'alg-region', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'alg-region', voz: 'Mira la región antes de evaluar.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Glosario: las palabras que cada idea estrena (simple, definición y tres ejemplos) ----------
  // Ningún ejemplo da la respuesta de una Predice: ni el lado de x − y ≥ 2, ni el cruce (8; 2), ni las rectas de Z = 36,
  // ni el vértice de Z = 5x + 2y, ni el mínimo sin máximo de x + y ≥ 6.
  const GLOSARIO = [
    // Idea 1
    { termino: 'semiplano', formas: ['semiplano', 'semiplanos'], def: 'Cada una de las dos mitades en que una recta parte el plano; una inecuación lineal llena una.',
      simple: 'Medio plano: todo lo que queda a un lado de una recta.', ver: ['borde', 'punto de prueba'],
      ejemplos: ['Los puntos con x + y ≤ 10 llenan uno.', 'La recta x = 3 deja uno a su izquierda y otro a su derecha.', 'Un semiplano tiene infinitos puntos.'] },
    { termino: 'borde', formas: ['borde', 'bordes'], def: 'La recta donde termina un semiplano. Sale de cambiar el signo de la inecuación por el signo igual.',
      simple: 'La raya donde termina una zona.', ver: ['semiplano'],
      ejemplos: ['El de x + y ≤ 10 es la recta x + y = 10.', 'Con ≤ o ≥ entra en la solución y se dibuja continuo.', 'Con < o > no entra y se dibuja discontinuo.'] },
    { termino: 'punto de prueba', formas: ['punto de prueba', 'puntos de prueba'], def: 'Punto que no está sobre el borde y que se reemplaza en la inecuación para saber qué lado la cumple.',
      simple: 'Un punto que se reemplaza para ver si su lado sirve.', ver: ['semiplano'],
      ejemplos: ['Con (0; 0) en x + y ≤ 4 queda 0 ≤ 4: su lado cumple.', 'Con (0; 0) en x + y ≥ 4 queda 0 ≥ 4: cumple el otro lado.', 'Si el borde pasa por (0; 0), se usa otro punto.'] },
    // Idea 2
    { termino: 'restricción', formas: ['restricción', 'restricciones'], def: 'Cada condición que deben cumplir las cantidades de un problema, escrita como inecuación o como ecuación.',
      simple: 'Un límite que el plan tiene que respetar.', ver: ['región factible'],
      ejemplos: ['«A lo más 10 litros»: x + y ≤ 10.', 'Los litros no son negativos: x ≥ 0 e y ≥ 0.', '«Por lo menos 5 chompas»: x ≥ 5.'] },
    { termino: 'región factible', formas: ['región factible', 'regiones factibles', 'factible', 'factibles'], def: 'El conjunto de puntos que cumplen todas las restricciones a la vez.',
      simple: 'La zona de los planes que sí se pueden hacer.', ver: ['restricción', 'vértice'],
      ejemplos: ['Con x ≥ 0, y ≥ 0 y x + y ≤ 4 es un triángulo.', 'Un punto que falla una sola restricción queda fuera.', 'Puede no tener ningún punto.'] },
    { termino: 'vértice', local: true, formas: ['vértice', 'vértices'], def: 'Cada esquina de la región factible: un cruce de dos bordes que además cumple las demás restricciones.',
      simple: 'Una esquina de la zona.', ver: ['región factible', 'borde'],
      ejemplos: ['El triángulo de x ≥ 0, y ≥ 0 y x + y ≤ 4 tiene tres.', 'Se halla resolviendo el sistema de dos bordes.', 'Un cruce que queda fuera de la región no lo es.'] },
    // Idea 3
    { termino: 'función objetivo', formas: ['función objetivo', 'funciones objetivo'], simbolo: 'Z', def: 'La expresión Z = px + qy que se quiere hacer máxima o mínima: una ganancia o un costo.',
      simple: 'La cuenta que dice cuánto vale cada plan.', ver: ['recta de nivel', 'óptimo'],
      ejemplos: ['Con S/ 3 y S/ 4 de ganancia por litro, Z = 3x + 4y.', 'En el plan (2; 2), Z = 3x + 4y vale 14.', 'Si es un costo, se busca su mínimo.'] },
    { termino: 'recta de nivel', formas: ['recta de nivel', 'rectas de nivel'], def: 'La recta que junta los puntos donde la función objetivo vale un mismo número k: px + qy = k.',
      simple: 'La fila de los planes que valen lo mismo.', ver: ['función objetivo'],
      ejemplos: ['Para Z = x + y, la de nivel 5 pasa por (5; 0) y (0; 5).', 'Para Z = x + y, (2; 3) y (4; 1) están en la misma.', 'Al cambiar k, se corre sin girar.'] },
    // Idea 4
    { termino: 'óptimo', formas: ['óptimo', 'óptimos', 'óptima', 'óptimas'], def: 'El mejor plan factible: el de mayor Z al maximizar, o el de menor Z al minimizar.',
      simple: 'El mejor de todos los planes posibles.', ver: ['función objetivo', 'método de los vértices'],
      ejemplos: ['Para una ganancia, es el plan factible que más deja.', 'Para un costo, es el plan factible más barato.', 'La solución óptima es el punto; el valor óptimo, su Z.'] },
    { termino: 'método de los vértices', formas: ['método de los vértices'], def: 'Hallar el óptimo evaluando la función objetivo en todos los vértices de la región y comparando los valores.',
      simple: 'Probar solo las esquinas y quedarse con la mejor.', ver: ['vértice', 'óptimo'],
      ejemplos: ['En un triángulo se comparan solo tres valores de Z.', 'Sirve en regiones cerradas y acotadas.', 'Hay que evaluar todos, no solo los de los ejes.'] },
    { termino: 'programación lineal', formas: ['programación lineal'], def: 'Buscar el mayor o el menor valor de una función objetivo lineal cuando las variables cumplen restricciones lineales.',
      simple: 'Elegir el mejor plan cuando hay límites.', ver: ['función objetivo', 'restricción'],
      ejemplos: ['Qué producir para ganar lo más posible con las horas que hay.', 'Qué mezcla de alimentos cuesta menos y cubre los nutrientes.', '«Programar» aquí es hacer planes, no escribir programas.'] },
    // Idea 5
    { termino: 'región acotada', formas: ['región acotada', 'regiones acotadas', 'acotada', 'acotadas'], def: 'Región que no sigue sin fin hacia ningún lado: se puede encerrar dentro de un círculo.',
      simple: 'Una zona cerrada por todos lados, como un corral.', ver: ['región no acotada'],
      ejemplos: ['El triángulo de x ≥ 0, y ≥ 0 y x + y ≤ 4.', 'Un polígono cualquiera.', 'En ella, Z siempre tiene máximo y mínimo.'] },
    { termino: 'región no acotada', formas: ['región no acotada', 'regiones no acotadas', 'no acotada', 'no acotadas'], def: 'Región que sigue sin fin hacia algún lado: ningún círculo la encierra.',
      simple: 'Una zona a la que le falta una pared.', ver: ['región acotada'],
      ejemplos: ['Los puntos con x ≥ 0 e y ≥ 0: todo un cuadrante.', 'Un semiplano entero.', 'En ella no basta evaluar los vértices.'] },
    { termino: 'región vacía', formas: ['región vacía', 'regiones vacías', 'vacía'], def: 'Región factible sin ningún punto: las restricciones se contradicen y el problema no tiene solución.',
      simple: 'Cuando ningún plan cumple todo.', ver: ['región factible'],
      ejemplos: ['x ≤ 2 y x ≥ 5 a la vez.', 'x + y ≤ 3 con y ≥ 4 y x ≥ 0.', 'Sin región no hay máximo ni mínimo.'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'la primera cantidad que se decide (en el carrito, los litros de emoliente)',
    y: 'la segunda cantidad que se decide (en el carrito, los litros de quinua)',
    a: 'el número que multiplica a x en una restricción ax + by ≤ c', b: 'el número que multiplica a y en una restricción ax + by ≤ c',
    c: 'el límite de una restricción ax + by ≤ c',
    Z: 'la función objetivo: lo que se quiere hacer máximo o mínimo',
    p: 'lo que aporta a Z cada unidad de x', q: 'lo que aporta a Z cada unidad de y',
    k: 'un valor fijo de Z: la recta de nivel es px + qy = k (o un número que se busca)',
    m: 'un número que se busca en un ejercicio', n: 'un número que se busca en un ejercicio',
  };
  const HISTORIA = {
    texto: 'La programación lineal nació de planificar con recursos limitados. En 1947, George Dantzig formuló el método símplex; «programar» quería decir hacer planes y horarios, no escribir software. El problema junta muchas restricciones con una cantidad que se quiere mejorar. Con dos variables, esa estructura se puede dibujar: primero se ve qué planes son posibles y después cuál es el mejor.',
    pregunta: '¿Cómo elegirías el mejor plan si hay muchos posibles?',
    fuente: { titulo: 'O’Connor y Robertson, George Dantzig — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Dantzig_George/' },
  };
  const IDEAS = [idea1, idea2, idea3, idea4, idea5];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (regla
  // resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 no cambia).
  const normal = t => plano(t).replace(/\s+/g, ' ').replace(/[.?]$/, '').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar, baseR = idea.resuelve.generar;
    idea.ahoraTu.generar = s => { for (let j = 0; j < 60; j++) { const c = baseA(s + 1260 * j); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let w = 0; w < 12; w++) primeros.add(normal(idea.ahoraTu.generar(w).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.pregunta || c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  return {
    unidad: 'algebra.programacion-lineal',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/alg-region.js', '/nucleo/kit/piezas/ejes.js', '/plantillas/programacion-lineal/motor.js', '/nucleo/kit/piezas/alg-techo-3d.js',
      '/nucleo/planes3d.js', '/nucleo/kit/piezas/alg-planes-3d.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: [mesaPlanes, mesaTecho, nivelLibre, regionMovil, Object.assign({ id: 'semiplano-libre', titulo: 'Un semiplano', pieza: 'ejes', invitaciones: [
      { texto: 'Haz que el origen no cumpla la desigualdad.',
        logrado: v => (v.a || v.b) !== 0 && !CMP[v.s](0, v.c),
        bien: 'El punto de prueba (0; 0) cayó del otro lado del borde.' },
      { texto: 'Consigue un borde vertical.',
        logrado: v => v.b === 0 && v.a !== 0,
        bien: 'Sin y: el borde es x = c/a y el semiplano queda a un lado.' },
      { texto: 'Pon el punto (1; 1) justo en el borde, sin que cumpla.',
        logrado: v => (v.a || v.b) !== 0 && v.a + v.b === v.c && !CMP[v.s](v.a + v.b, v.c),
        bien: 'Con < o >, el borde no entra: se dibuja punteado.' },
      { texto: 'Busca un semiplano con (2; −1) dentro y (−2; 1) fuera.',
        logrado: v => (v.a || v.b) !== 0 && CMP[v.s](2 * v.a - v.b, v.c) && !CMP[v.s](-2 * v.a + v.b, v.c),
        bien: 'Un punto de prueba de cada lado decide qué lado se pinta.' },
    ] }, semiplano.juega, { minimo: undefined })],
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'cinco-negocios': ['recta-de-nivel'],
      'techo-z': ['recta-de-nivel'],
      'nivel-libre': ['recta-de-nivel'],
      'region-movil': ['region-factible'],
      'semiplano-libre': ['semiplano'],
    },
    ideas: IDEAS,
  };
});
