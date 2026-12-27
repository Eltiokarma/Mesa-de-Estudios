/*
 * Teoría de «Funciones y sus gráficas» (algebra.funciones), rama «Funciones» de Álgebra; la sigue «Tipos de funciones y
 * función inversa», que trae par e impar, monotonía, inyectiva, sobreyectiva e inversa: aquí no se adelantan.
 *
 * Tanda B1 del método delegado (22 dic 2026; docs/tanda-b1/propuesta-algebra.md, con sus «Decisiones tomadas»). Seis ideas
 * con los mismos id de antes y las mismas seis Predice (pregunta, correcta e ids de opción), así que el avance guardado no
 * cambia. Se conservan las cuatro mesas del laboratorio con sus casos guardados (Mesa 7: «El recipiente que dibuja su
 * gráfica», nucleo/recipientes3d.js).
 *
 * Errores: AL22 (quitar las barras o el signo sin mirar) y AL28 (leer x − h como un paso a la izquierda), del informe
 * docs/investigacion/algebra-funciones-ideas-erroneas.md; los TAL-* son hipótesis de diseño.
 *
 * Colores (un color fijo por magnitud; lo comprueba la prueba propia): la entrada x y el dominio, naranja (c-o); la salida
 * y y el rango, turquesa (c-i); el punto clave (inicio, vértice, raíz), lo que lo mueve (h, k) y el valor intermedio de una
 * composición, violeta (c-f). Es el mismo par x–y de Sistemas y Programación lineal. Ni carmín ni verde.
 * Intervalos con la notación del curso: [a; b] cerrado, ⟨a; b⟩ abierto.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = fabrica(nodo ? require('../../../nucleo/kit/kit.js') : root.Kit, () => (nodo ? require('../../../nucleo/recipientes3d.js') : root.Recipientes3D));
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, recipientes3d) {
  'use strict';
  const f = (n, d = 2) => Kit.formatear(n, d);

  // ---------- Colores de la unidad: un color fijo por magnitud ----------
  const COLORES = { entrada: 'o', dominio: 'o', salida: 'i', rango: 'i', 'punto clave': 'f', corrimiento: 'f', 'valor intermedio': 'f' };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const EN = ficha('entrada'), DO = ficha('dominio'), SA = ficha('salida'), RA = ficha('rango'), PC = ficha('punto clave'), CO = ficha('corrimiento'), VI = ficha('valor intermedio');
  const x = EN('x'), y = SA('y'), h = CO('h'), k = CO('k');
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov); el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}⁠` });
  // C('y = √(x − 2)') → la misma línea con x en naranja, la y de una igualdad en turquesa, la raíz con su techo, {a|b} como
  // fracción y **A** como letra de alternativa.
  const PATRON = /√\(((?:[^()]|\([^()]*\))+)\)|\{([^{}|]+)\|([^{}|]+)\}|\*\*([A-E])\*\*|(?<![A-Za-zÀ-ÿ])x(?![A-Za-zÀ-ÿ])|(?<![A-Za-zÀ-ÿ])y(?= [=≥≤≈<>])/g;
  function C(t) {
    if (typeof t !== 'string') return t;
    const out = []; let i = 0;
    for (const m of t.matchAll(PATRON)) {
      if (m.index > i) out.push(t.slice(i, m.index));
      out.push(m[1] !== undefined ? { raiz: C(m[1]) } : m[2] !== undefined ? { frac: [C(m[2]), C(m[3])] } : m[4] ? letra(m[4]) : m[0] === 'x' ? x : y);
      i = m.index + m[0].length;
    }
    if (i < t.length) out.push(t.slice(i));
    return out;
  }
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (una ecuación por línea)
  const EC = (...l) => l.flatMap((e, i) => (i ? [SEP, ...[].concat(C(e))] : [].concat(C(e))));
  // El texto llano de una línea, también con fracciones y raíces (Kit.plano no las lee): para comparar enunciados.
  function plano(t) {
    if (Array.isArray(t)) return t.map(plano).join('');
    if (!t || typeof t !== 'object') return t == null ? '' : String(t);
    if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
    if (t.raiz) return `√(${plano(t.raiz)})`;
    return plano(t.negrita || t.linea || t.t);
  }

  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.noCero = (lo, hi) => { let v = 0; while (!v) v = r.ent(lo, hi); return v; };
    r.uno = l => l[Math.floor(r() * l.length)];
    return r;
  }
  // Muestras de una función para la pieza «ejes»: se corta (null) donde no está definida o sale de la ventana.
  function muestra(fn, x0, x1, y0, y1, n = 160) {
    const out = [];
    let dentro = false;
    for (let i = 0; i <= n; i++) {
      const xx = x0 + (x1 - x0) * i / n, yy = fn(xx);
      const ok = Number.isFinite(yy) && yy >= y0 - 1e-9 && yy <= y1 + 1e-9;
      if (ok) { out.push([Math.round(xx * 1000) / 1000, Math.round(yy * 1000) / 1000]); dentro = true; }
      else if (dentro) { out.push(null); dentro = false; }
    }
    return out;
  }
  const signo = v => (v < 0 ? `− ${f(-v)}` : `+ ${f(v)}`);
  const menos = v => (v < 0 ? `+ ${f(-v)}` : `− ${f(v)}`);           // «x − h» con h ya puesto
  const mas = v => (v ? ` ${signo(v)}` : '');
  const xm = v => (v ? `x ${menos(v)}` : 'x');                        // x − v
  const pz = v => (v < 0 ? `(${f(v)})` : f(v));                       // un negativo, entre paréntesis
  const par = (u, v) => `(${f(u)}; ${f(v)})`;
  // Un polinomio en x con coeficientes de mayor a menor grado: [2, −6, 0] → «2x² − 6x».
  const SUP = ['', '', '²', '³', '⁴', '⁵', '⁶'];
  function poli(cs) {
    const g = cs.length - 1, out = [];
    cs.forEach((c, i) => {
      if (!c) return;
      const e = g - i, m = Math.abs(c), lit = e ? `x${SUP[e]}` : '', cuerpo = `${m === 1 && lit ? '' : f(m)}${lit}`;
      out.push(out.length ? ` ${c < 0 ? '−' : '+'} ${cuerpo}` : `${c < 0 ? '−' : ''}${cuerpo}`);
    });
    return out.join('') || '0';
  }
  const PASOS_EJE = largo => (largo <= 12 ? 1 : largo <= 24 ? 2 : largo <= 60 ? 5 : 10);
  // El rótulo de un punto no debe quedar encima de la curva ni de otro rótulo. La pieza «ejes» lo pone siempre arriba a la derecha; si ahí
  // tapa una curva, se pasa al primer sitio libre (abajo o a la izquierda) como rótulo de una curva de un solo punto.
  const PLANO = { x0: 48, x1: 302, y0: 30, y1: 200, borde: 192 };
  function rotulosLibres(d) {
    const X = v => PLANO.x0 + (PLANO.x1 - PLANO.x0) * (v - d.x.min) / (d.x.max - d.x.min), Y = v => PLANO.y1 - (PLANO.y1 - PLANO.y0) * (v - d.y.min) / (d.y.max - d.y.min);
    const aX = p => d.x.min + (p - PLANO.x0) * (d.x.max - d.x.min) / (PLANO.x1 - PLANO.x0), aY = p => d.y.min + (PLANO.y1 - p) * (d.y.max - d.y.min) / (PLANO.y1 - PLANO.y0);
    const trazos = (d.curvas || []).flatMap(c => c.puntos.flatMap((p, i, l) => { const q = l[i + 1]; return !p ? [] : !q ? [[X(p[0]), Y(p[1])]] : [0, 0.25, 0.5, 0.75].map(u => [X(p[0] + u * (q[0] - p[0])), Y(p[1] + u * (q[1] - p[1]))]); }));
    if (!(d.puntos || []).some(p => p.rotulo)) return d;
    const curvas = (d.curvas || []).slice(), puestos = [], puntos = d.puntos.map(p => {
      if (!p.rotulo) return p;
      const px = X(p.x), py = Y(p.y), w = 7.5 * p.rotulo.length, der = px <= PLANO.borde;
      const tapa = (x0, base) => trazos.filter(([u, v]) => u > x0 - 3 && u < x0 + w + 3 && v > base - 15 && v < base + 5).length + (x0 < PLANO.x0 - 2 || x0 + w > PLANO.x1 + 12 || base > PLANO.y1 - 2 || base < PLANO.y0 ? 1000 : 0) + (puestos.some(z => z.p.desde === p.desde && z.p.hasta === p.hasta && Math.abs(z.base - base) < 16 && z.x0 < x0 + w && x0 < z.x0 + z.w) ? 500 : 0);
      const sitios = [[der ? px + 10 : px - 10 - w, py - 10], [px + 6, py + 22], [px - w - 6, py + 22], [px - w - 10, py - 10], [px + 10, py - 10], [px - w / 2, py + 26], [px - w / 2, py - 14]];
      let k = 0; sitios.forEach((z, i) => { if (tapa(...z) < tapa(...sitios[k])) k = i; });
      puestos.push({ p, w, x0: sitios[k][0], base: sitios[k][1] });
      if (!k) return p;
      const [x0, base] = sitios[k], ancla = x0 <= PLANO.borde ? x0 : x0 + w > PLANO.borde ? x0 + w : x0, q = [aX(ancla), aY(base + 10)];
      const r = Object.assign({ puntos: [[p.x, p.y], [p.x, p.y]], en: q, rotulo: p.rotulo, color: p.color }, p.desde === undefined ? {} : { desde: p.desde }, p.hasta === undefined ? {} : { hasta: p.hasta });
      curvas.push(r); return Object.assign({}, p, { rotulo: '' });
    });
    return Object.assign({}, d, { curvas, puntos });
  }
  const ejesBase = (xm0, xM, ym, yM, extra = {}) => rotulosLibres(Object.assign({
    x: { min: xm0, max: xM, paso: PASOS_EJE(xM - xm0), cada: 1, nombre: 'x', color: 'o', decimales: 0 },
    y: { min: ym, max: yM, paso: PASOS_EJE(yM - ym), cada: yM - ym > 8 && yM - ym <= 12 ? 2 : 1, nombre: 'y', color: 'i', decimales: 0 },
    ajustado: true,
  }, extra));
  // Una figura suelta en los ejes: curva turquesa y puntos violeta.
  const FIG = (fn, [a, b, c, d], puntos = [], extra = {}) => ({ pieza: 'ejes', datos: ejesBase(a, b, c, d, Object.assign({ curvas: fn ? [{ puntos: muestra(fn, a, b, c, d), color: 'i' }] : [],
    puntos: puntos.map(p => Object.assign({ color: 'f' }, p)) }, extra)), estado: {} });
  const OBJ = (objeto, o = {}) => ({ pieza: 'alg-funcion', datos: Object.assign({ objeto }, o), estado: {} });
  // Gesto directo (docs/teoria.md §4b): la manija vive en las coordenadas de la pieza «ejes».
  const inversa = (escala, p, q) => px => p + (px - escala(p)) * (q - p) / (escala(q) - escala(p));
  const EJES = () => Kit.piezas.ejes;
  const lienzo = (xm0, xM, ym, yM) => {
    const g = EJES().geometria(ejesBase(xm0, xM, ym, yM));
    return { X: g.X, Y: g.Y, aX: inversa(g.X, xm0, xM), aY: inversa(g.Y, ym, yM) };
  };
  const ajusta = (val, paso, lo, hi) => Math.min(hi, Math.max(lo, Math.round(val / paso) * paso));

  // ---------- Opciones y casos ----------
  // mal(id, texto, error, bien, pero): la explicación empieza por lo que el alumno hizo bien, dice por qué falla y termina
  // en el valor de esa opción.
  const mal = (id, texto, error, bien, pero) => ({ id, texto, error, siFuera: `Bien ${bien}. Pero ${pero}; así sale ${texto}.` });
  const otra = (id, texto, error, siFuera) => ({ id, texto, error, siFuera });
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
  const buenCaso = (tipo, r) => { for (let i = 0; i < 500; i++) { const c = tipo(r); if (c && c.ops.length === 4) return c; } throw new Error(`${tipo.name}: no salieron cuatro opciones distintas`); };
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
  // ej(nivel, título, enunciado, datos, pasos, respuesta, extra); pasos = [[texto, ecuación, …], …]; en nivel 3, extra.alt son
  // las cinco alternativas y extra.L, la letra correcta.
  const ej = (nivel, titulo, enunciado, datos, pasos, respuesta, extra = {}) => Object.assign({ nivel, titulo, enunciado: [].concat(C(enunciado)), datos },
    extra.alt ? { alternativas: extra.alt } : {}, extra.figura ? { figura: extra.figura } : {},
    { solucion: pasos.map(p => Object.assign({ texto: C(p[0]) }, p.length > 1 ? { ecuacion: EC(...p.slice(1)) } : {})), respuesta: extra.L ? [letra(extra.L), ', ', respuesta] : [respuesta] });

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    valor: 'f(3) es la salida de f cuando x = 3',
    cuadrado: 'El cuadrado de un negativo es positivo: (−2)² = 4',
    raiz: 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más',
    raizSale: 'Una raíz cuadrada nunca da un número negativo',
    cero: 'No se puede dividir entre 0',
    x2: 'x² es 0 o más, para cualquier x real',
    dominio: 'Dominio: las entradas permitidas. Rango: las salidas que aparecen',
    intervalo: 'Un borde con [ o ] entra; con ⟨ o ⟩ queda fuera; ∞ siempre va con ⟨ o ⟩',
    funcion: 'En una función, a cada entrada le toca una sola salida',
    recta: 'Función lineal: y = mx + n; m es lo que cambia y cuando x aumenta 1',
    vertice: 'Vértice de y = ax² + bx + c: está en x = −b/(2a)',
    abre: 'Con a > 0 la parábola abre hacia arriba; con a < 0, hacia abajo',
    simetria: 'La parábola es simétrica respecto de la vertical que pasa por su vértice',
    ingreso: 'Lo que se cobra es el precio de cada una por la cantidad que se vende',
    piso: '⌊x⌋ es el mayor entero que no pasa de\u00a0x',
    pisoN: '⌊x⌋ = n se cumple cuando n ≤ x < n + 1',
    abs: '|x| es la distancia de x al 0',
    sgn: 'sgn(x) da 1 si x > 0, 0 si x = 0 y −1 si x < 0',
    raizDef: '√x es el número que no es negativo y que, al cuadrado, da x',
    comp: '(f∘g)\u2060(x) = f\u2060(g(x)) y (g∘f)\u2060(x) = g\u2060(f(x))',
    oper: '(f + g)\u2060(x) = f(x) + g(x); (f − g)\u2060(x) = f(x) − g(x); (f · g)\u2060(x) = f(x) · g(x)',
    domComp: 'x tiene que estar en el dominio de g, y g(x), en el de f',
    mover: 'y = f(x − h) + k mueve la gráfica h en horizontal y k en vertical',
    voltear: '−f(x) cambia el signo de y; f(−x) cambia el signo de x',
    anclas: 'y = x² y y = |x| tienen su vértice en (0; 0); y = √x empieza en (0; 0)',
    factor: 'Un producto vale 0 si alguno de sus factores vale 0',
    corteY: 'La gráfica corta el eje y donde x = 0',
    multi: 'Exponente impar en un factor: la gráfica cruza. Exponente par: toca y rebota',
    principal: 'Lejos de las raíces manda el término de mayor exponente',
    potencia: 'Un negativo elevado a exponente par da positivo; a exponente impar, negativo',
  };

  // ---------- Idea 1: dominio y rango (la jarra) ----------
  // Cambia: h y k de y = √(x − h) + k, arrastrando el punto de inicio · Permanece: la forma de la curva · Progresa: el
  // punto de inicio (h; k) · Se reserva: el rango de x² + 3 (la predicción) · Debe verse: el rango empieza donde empieza
  // la curva.
  const raiz = (hh, kk) => xx => (xx >= hh ? Math.sqrt(xx - hh) + kk : NaN);
  function casoEvaluar(r) {
    const A = r.ent(1, 3), B = r.noCero(-5, 5), n = r.ent(2, 4), a = -n, V = A * n * n + B * a, e = poli([A, B, 0]);
    const t1 = `${A === 1 ? '' : `${f(A)} · `}(${f(a)})²`, t2 = `${f(Math.abs(B))} · (${f(a)})`;
    return { pregunta: `Si f(x) = ${e}, ¿cuánto vale f(${f(a)})?`, datos: [DD.valor, DD.cuadrado],
      ops: opciones(f(V),
        mal('cuadrado', f(-A * n * n + B * a), 'TAL-CUADRADO-SIGNO', `reemplazar x por ${f(a)}`, `(${f(a)})² es ${f(n * n)}, positivo, y se tomó negativo`),
        mal('signo', f(A * n * n - B * a), 'TAL-EVALUAR-SIGNO', `el cuadrado: da ${f(n * n)}`, `en el otro término también entra ${f(a)}, con su signo, y se usó ${f(n)}`),
        mal('doble', f(2 * A * a + B * a), 'TAL-CUADRADO-DOBLE', `reemplazar x por ${f(a)}`, `elevar al cuadrado no es multiplicar por 2`),
        mal('todo', f((A * n) ** 2 + B * a), 'TAL-CUADRADO-TODO', `reemplazar x por ${f(a)}`, `el cuadrado es solo de la x, no del ${f(A)}`)),
      sol: [`Se pone ${f(a)} en el lugar de cada x.`, `f(${f(a)}) = ${t1} ${B < 0 ? '−' : '+'} ${t2} = ${f(V)}`],
      pasos: [P('pide', `Piden la salida de la función cuando entra ${f(a)}.`), P('regla', `f(${f(a)}) no es una multiplicación: es la regla de f con ${f(a)} en el lugar de cada x. Como es negativo, va entre paréntesis.`, `f(${f(a)}) = ${t1} ${B < 0 ? '−' : '+'} ${t2}`),
        P('cuentas', 'Primero la potencia; después, los productos.', `${t1} = ${f(A * n * n)}`, `${t2} = ${f(Math.abs(B) * a)}`), P('cuentas', `Junto los dos resultados.`, `${f(A * n * n)} ${B < 0 ? '−' : '+'} (${f(Math.abs(B) * a)}) = ${f(V)}`),
        P('sentido', `Cuando entra ${f(a)}, sale ${f(V)}: el punto ${par(a, V)} está en la gráfica de f.`)],
      resp: SA(f(V)), _v: { tipo: 'evaluar', A, B, a } };
  }
  function casoDominio(r) {
    const cual = r.variante % 3, p = r.noCero(-6, 7), q = r.noCero(-4, 5);
    if (cual === 1) {
      const num = r.uno([2, 3, 4, 5]); if (num === Math.abs(p)) return null;
      return { pregunta: `¿Qué dominio tiene y = {${num}|${xm(p)}}?`, datos: [DD.dominio, DD.cero],
        ops: opciones(`ℝ − {${f(p)}}`,
          mal('signo', `ℝ − {${f(-p)}}`, 'TAL-DOM-SIGNO', 'excluir un solo número', `el divisor ${xm(p)} vale 0 en x = ${f(p)}, no en el número con el otro signo`),
          mal('todo', 'ℝ', 'TAL-DOM-DIV', 'ver que casi todos los números entran', `con x = ${f(p)} se dividiría entre 0`),
          mal('num', `ℝ − {${f(num)}}`, 'TAL-DOM-NUM', 'buscar un número prohibido', 'se tomó el de arriba, y el que no puede ser 0 es el divisor')),
        sol: ['Solo se excluye la x que vuelve 0 el divisor.', `${xm(p)} = 0`, `x = ${f(p)}`],
        pasos: [P('pide', 'Piden las entradas permitidas.'), P('regla', 'Hay una división, y no se puede dividir entre 0. Lo que está arriba no pone ninguna condición.'),
          P('cuentas', 'Busco la x que vuelve 0 el divisor: esa es la única que no puede entrar.', `${xm(p)} = 0`, `x = ${f(p)}`),
          P('sentido', `El dominio son todos los reales menos ${f(p)}. Con cualquier otro número, la división se puede hacer.`)],
        resp: DO(`ℝ − {${f(p)}}`), _v: { tipo: 'dominioDiv', p } };
    }
    const der = cual === 2, ad = der ? `${f(p)} − x` : xm(p), bien = der ? `⟨−∞; ${f(p)}]` : `[${f(p)}; +∞⟩`;
    return { pregunta: `¿Qué dominio tiene y = √(${ad})${mas(q)}?`, datos: [DD.dominio, DD.raiz, DD.intervalo],
      ops: opciones(bien,
        mal('signo', der ? `[${f(p)}; +∞⟩` : `[${f(-p)}; +∞⟩`, 'TAL-DOM-SIGNO', 'mirar lo de adentro de la raíz', der ? `al despejar, ${ad} ≥ 0 da x ≤ ${f(p)}, no al revés` : `${ad} vale 0 en x = ${f(p)}, y se cambió el signo`),
        mal('abierto', der ? `⟨−∞; ${f(p)}⟩` : `⟨${f(p)}; +∞⟩`, 'TAL-BORDE', `el borde ${f(p)}`, 'ahí la raíz es √0 = 0, que sí existe, y se dejó fuera'),
        mal('cruce', `[${f(q)}; +∞⟩`, 'TAL-DOM-RAN', 'buscar desde dónde empieza', `se miró el número de afuera, que mueve las salidas; las entradas dependen de lo de adentro`)),
      sol: ['Lo de adentro de la raíz tiene que ser 0 o más.', `${ad} ≥ 0`, der ? `x ≤ ${f(p)}` : `x ≥ ${f(p)}`],
      dib: FIG(xx => (der ? (p - xx >= 0 ? Math.sqrt(p - xx) + q : NaN) : raiz(p, q)(xx)), [-8, 10, -6, 10], [{ x: p, y: q, rotulo: par(p, q), guias: true }]),
      pasos: [P('pide', 'Piden las entradas permitidas.'), P('regla', 'Hay una raíz cuadrada, y ningún número real al cuadrado da un negativo. Por eso lo de adentro tiene que ser 0 o más.', `${ad} ≥ 0`),
        P('cuentas', der ? 'Paso x al otro lado para que quede positiva.' : 'Despejo x.', der ? `${f(p)} ≥ x` : `x ≥ ${f(p)}`),
        P('sentido', `El ${f(p)} también entra, porque √0 = 0 existe. El ${f(q)} de afuera no pone ninguna condición a x: solo ${q > 0 ? 'sube' : 'baja'} la curva.`)],
      resp: DO(bien), _v: { tipo: 'dominioRaiz', p, der } };
  }
  function casoRango(r) {
    const cual = r.variante % 3, m = r.noCero(-6, 7), sube = cual !== 1, conRaiz = cual === 2, p = r.noCero(-4, 5);
    if (!conRaiz && sube && m === 3) return null; if (conRaiz && p === m) return null;
    const e = conRaiz ? `√(${xm(p)}) ${signo(m)}` : `${sube ? '' : '−'}x² ${signo(m)}`, bien = sube ? `[${f(m)}; +∞⟩` : `⟨−∞; ${f(m)}]`;
    return { pregunta: `¿Cuál es el rango de y = ${e}?`, datos: [DD.dominio, conRaiz ? DD.raizSale : DD.x2, DD.intervalo],
      ops: opciones(bien,
        mal('base', sube ? '[0; +∞⟩' : '⟨−∞; 0]', 'TAL-RANGO-BASE', `ver que ${conRaiz ? 'la raíz' : sube ? 'x²' : '−x²'} no pasa del 0`, `falta el ${signo(m)}, que mueve todas las salidas`),
        mal('vuelta', sube ? `⟨−∞; ${f(m)}]` : `[${f(m)}; +∞⟩`, 'TAL-RANGO-SENTIDO', `el borde ${f(m)}`, `la curva va hacia ${sube ? 'arriba' : 'abajo'} desde ahí, y se tomó el otro lado`),
        conRaiz ? mal('cruce', `[${f(p)}; +∞⟩`, 'TAL-DOM-RAN', 'ver dónde empieza la curva', `eso son las entradas: ${f(p)} es la menor x, no la menor y`)
          : mal('signo', sube ? `[${f(-m)}; +∞⟩` : `⟨−∞; ${f(-m)}]`, 'TAL-RANGO-SIGNO', 'ver hacia dónde va la curva', `con x = 0 sale y = ${f(m)}, y se le cambió el signo`),
        mal('todo', 'ℝ', 'TAL-RANGO-R', 'ver que las salidas no se acaban', `solo no se acaban hacia ${sube ? 'arriba' : 'abajo'}: nunca ${sube ? 'bajan' : 'pasan'} de ${f(m)}`)),
      sol: [`${conRaiz ? 'La raíz da 0 o más' : sube ? 'x² da 0 o más' : 'Como x² es 0 o más, −x² es 0 o menos'}; después se ${m > 0 ? `suma ${f(m)}` : `resta ${f(-m)}`}.`, `y ${sube ? '≥' : '≤'} ${f(m)}`],
      dib: FIG(conRaiz ? raiz(p, m) : xx => (sube ? xx * xx : -xx * xx) + m, [-6, 8, -10, 14], [{ x: conRaiz ? p : 0, y: m, rotulo: par(conRaiz ? p : 0, m), guias: true }]),
      pasos: [P('pide', 'Piden las salidas que de verdad aparecen.'),
        P('regla', conRaiz ? 'La raíz cuadrada nunca da un negativo: su menor valor es 0.' : 'Un cuadrado nunca es negativo: su menor valor es 0.', conRaiz ? `√(${xm(p)}) ≥ 0` : 'x² ≥ 0'),
        ...(sube ? [] : [P('cuentas', 'El signo menos lo da vuelta: ahora 0 es lo más alto.', '−x² ≤ 0')]),
        P('cuentas', `${m > 0 ? `Sumar ${f(m)} sube` : `Restar ${f(-m)} baja`} todas las salidas lo mismo.`, `y ${sube ? '≥' : '≤'} ${f(m)}`),
        P('sentido', `El ${f(m)} sí se alcanza, con x = ${f(conRaiz ? p : 0)}; por eso el intervalo se cierra ahí.`)],
      resp: RA(bien), _v: { tipo: 'rango', m, sube, conRaiz, p } };
  }
  function casoMixto(r) {
    const der = r.variante % 2 === 1, p = r.ent(-5, 4), q = der ? p - r.ent(1, 6) : p + r.ent(1, 6);
    if (!p || !q) return null;
    const ad = der ? `${f(p)} − x` : xm(p), tr = der ? `⟨−∞; ${f(p)}]` : `[${f(p)}; +∞⟩`, ab = der ? `⟨−∞; ${f(p)}⟩` : `⟨${f(p)}; +∞⟩`;
    return { pregunta: `¿Qué dominio tiene y = {√(${ad})|${xm(q)}}?`, datos: [DD.raiz, DD.cero, DD.intervalo],
      ops: opciones(`${tr} − {${f(q)}}`,
        mal('raiz', tr, 'TAL-DOM-DIV', 'la condición de la raíz', `falta la del divisor, que vale 0 en x = ${f(q)}`),
        mal('div', `ℝ − {${f(q)}}`, 'TAL-DOM-RAIZ', 'la condición del divisor', `falta la de la raíz, que no acepta ${ad} negativo`),
        mal('abierto', `${ab} − {${f(q)}}`, 'TAL-BORDE', 'las dos condiciones', `en x = ${f(p)} la raíz vale 0 y está arriba, donde el 0 sí se puede, y se dejó fuera`)),
      sol: ['Las dos condiciones se cumplen a la vez: raíz con 0 o más, y divisor distinto de 0.', der ? `x ≤ ${f(p)}` : `x ≥ ${f(p)}`, `x ≠ ${f(q)}`],
      pasos: [P('pide', 'Piden las entradas con las que se pueden hacer todas las operaciones.'), P('datos', 'Hay dos operaciones con condición: una raíz cuadrada arriba y una división.'),
        P('regla', 'La raíz pide que lo de adentro sea 0 o más.', `${ad} ≥ 0`, der ? `x ≤ ${f(p)}` : `x ≥ ${f(p)}`),
        P('cuentas', 'La división pide que el divisor no sea 0.', `${xm(q)} ≠ 0`, `x ≠ ${f(q)}`),
        P('sentido', `x tiene que cumplir las dos cosas. El ${f(q)} cumple la primera, pero no la segunda: se quita del intervalo.`)],
      resp: DO(`${tr} − {${f(q)}}`), _v: { tipo: 'mixto', p, q, der } };
  }
  const TIPOS1 = [casoEvaluar, casoDominio, casoRango, casoMixto];
  const EJEMPLOS_1 = [
    ej(1, 'Poner un número en la regla', 'Si f(x) = 3x − 4, ¿cuánto vale f(5)?', [DD.valor], [['Se pone 5 en el lugar de x.', 'f(5) = 3 · 5 − 4 = 11']], SA('11')),
    ej(1, 'Dominio de una raíz', '¿Cuál es el dominio de y = √(x − 6)?', [DD.raiz, DD.intervalo], [['Lo de adentro tiene que ser 0 o más. El 6 entra, porque √0 = 0.', 'x − 6 ≥ 0', 'x ≥ 6']], DO('[6; +∞⟩')),
    ej(1, 'El divisor no puede ser 0', '¿Cuál es el dominio de y = {5|x + 2}?', [DD.cero], [['Se busca la x que vuelve 0 el divisor y se quita.', 'x + 2 = 0', 'x = −2']], DO('ℝ − {−2}')),
    ej(1, 'La jarra que se llena', 'En una jarra recta de 3 L, cada litro de agua sube el nivel 6 cm. ¿Entre qué valores puede estar la altura del agua?', ['La altura es y = 6x, con x litros de agua', 'En la jarra caben de 0 a 3 L'],
      [['Vacía, la altura es 0; llena, son 3 litros.', '6 · 0 = 0', '6 · 3 = 18']], RA('[0; 18] cm'), { figura: OBJ('jarra', { litros: 2, capacidad: 3, altura: '?' }) }),
    ej(1, '¿Es una función?', 'Una relación tiene los pares (1; 4), (2; 5) y (1; 7). ¿Es una función?', [DD.funcion, 'En un par, el primer número es la entrada y el segundo, la salida'], [['A la entrada 1 le tocan dos salidas distintas: 4 y 7. Una función no permite eso.']], SA('No es una función')),
    ej(2, 'Un negativo que entra', 'Si f(x) = x² − 2x, ¿cuánto vale f(−3)?', [DD.valor, DD.cuadrado], [['Cada x se reemplaza por −3, entre paréntesis.', 'f(−3) = (−3)² − 2 · (−3)'], ['El cuadrado es positivo, y restar −6 es sumar 6.', '9 + 6 = 15']], SA('15')),
    ej(2, 'Una raíz hacia la izquierda', '¿Cuál es el dominio de y = √(10 − 2x)?', [DD.raiz, 'Dividir entre un positivo conserva el sentido de una desigualdad'], [['Lo de adentro, 0 o más.', '10 − 2x ≥ 0'], ['Se pasa 2x al otro lado y se divide entre 2.', '10 ≥ 2x', '5 ≥ x']], DO('⟨−∞; 5]')),
    ej(2, 'Rango con un techo', '¿Cuál es el rango de y = −x² + 4?', [DD.x2, DD.intervalo], [['x² es 0 o más, así que con el signo menos es 0 o menos.', '−x² ≤ 0'], ['Al sumar 4, lo más alto es 4, y se alcanza con x = 0.', 'y ≤ 4']], RA('⟨−∞; 4]')),
    ej(2, 'Dónde empiezan las salidas', '¿Cuál es el rango de y = √(x + 1) − 3?', [DD.raizSale, DD.intervalo], [['La raíz da 0 o más.', '√(x + 1) ≥ 0'], ['Al restar 3, todas las salidas bajan 3. La menor sale con x = −1.', 'y ≥ −3']], RA('[−3; +∞⟩')),
    ej(2, 'Un dominio recortado', 'La función y = 2x + 1 solo recibe valores de x entre −1 y 3, con los bordes incluidos. ¿Cuál es su rango?', [DD.dominio], [['Es una recta que sube: la menor salida viene de la menor entrada.', '2 · (−1) + 1 = −1'], ['La mayor salida viene de la mayor entrada.', '2 · 3 + 1 = 7']], RA('[−1; 7]')),
    ej(3, 'Raíz arriba, resta abajo', '¿Cuál es el dominio de y = {√(x − 2)|x − 5}?', [DD.raiz, DD.cero], [['La raíz pide x − 2 ≥ 0 y el divisor pide x − 5 distinto de 0.', 'x ≥ 2', 'x ≠ 5'],
      ['La **A** olvida el divisor; la **B** olvida la raíz.'], ['La **D** quita el 2, donde la raíz vale 0 y sí existe. La **E** exige x ≥ 5, que no lo pide nadie.']], DO('[2; +∞⟩ − {5}'),
      { alt: ['[2; +∞⟩', 'ℝ − {5}', '[2; +∞⟩ − {5}', '⟨2; +∞⟩ − {5}', '[5; +∞⟩'], L: 'C' }),
    ej(3, 'Dos raíces a la vez', '¿Cuántos números enteros hay en el dominio de y = √(x + 3) + √(4 − x)?', [DD.raiz, 'Los enteros son …, −2, −1, 0, 1, 2, …'], [['Las dos raíces tienen que existir.', 'x ≥ −3', 'x ≤ 4'], ['De −3 a 4, con los bordes, se cuentan −3, −2, −1, 0, 1, 2, 3 y 4.', '4 − (−3) + 1 = 8'],
      ['La **B** resta 4 − (−3) y olvida contar un borde; la **C** deja fuera los dos bordes.'], ['La **D** cuenta solo los positivos, del 1 al 4; la **E**, del 0 al 4.']], PC('8'), { alt: ['8', '7', '6', '4', '5'], L: 'A' }),
    ej(3, 'El menor está adentro', 'Si x va de 0 a 4, con los bordes, ¿cuál es el rango de y = (x − 1)² + 2?', ['Un cuadrado vale 0 cuando lo que se eleva vale 0', DD.intervalo], [['La menor salida es la de x = 1, que está entre 0 y 4.', '(1 − 1)² + 2 = 2'], ['Se comparan los bordes: gana el más lejano de 1.', '(0 − 1)² + 2 = 3', '(4 − 1)² + 2 = 11'],
      ['La **A** solo prueba los bordes. La **B** olvida que x termina en 4. La **C** repite el dominio. La **D** se queda con x = 0 y olvida x = 4.']], RA('[2; 11]'), { alt: ['[3; 11]', '[2; +∞⟩', '[0; 4]', '[2; 3]', '[2; 11]'], L: 'E' }),
    ej(3, 'Falta un número en la regla', 'En f(x) = ax + 3 se sabe que f(2) = 11. ¿Cuánto vale f(5)?', [DD.valor], [['Con x = 2 se halla a.', '2a + 3 = 11', 'a = 4'], ['Con la regla completa se evalúa en 5.', 'f(5) = 4 · 5 + 3 = 23'],
      ['La **A** olvida sumar 3: 4 · 5. La **C** cree que las salidas son proporcionales: 11 ÷ 2 · 5.'], ['La **D** suma 11 + 3. La **E** suma 3 en vez de restarlo y halla a = 7.']], SA('23'), { alt: ['20', '23', '27,5', '14', '38'], L: 'B' }),
    ej(3, 'Una raíz dentro del divisor', '¿Cuál es el dominio de y = {1|√(x) − 2}?', [DD.raiz, DD.cero, DD.intervalo], [['La raíz pide x de 0 o más.', 'x ≥ 0'], ['El divisor no puede ser 0: la raíz no puede valer 2.', '√(x) ≠ 2', 'x ≠ 4'],
      ['La **A** olvida la raíz y la **B**, el divisor. La **C** quita el 0, donde el divisor vale −2 y sí se puede. La **E** quita el 2, que es el valor de la raíz, no el de x.']], DO('[0; +∞⟩ − {4}'),
      { alt: ['ℝ − {4}', '[0; +∞⟩', '⟨0; +∞⟩ − {4}', '[0; +∞⟩ − {4}', '[0; +∞⟩ − {2}'], L: 'D' }),
  ];
  // «En el mundo» 1: National Weather Service de EE. UU., weather.gov/safety/cold-faqs, abierto el 22 dic 2026: «Wind chill
  // Temperature is only defined for temperatures at or below 50°F and wind speeds above 3 mph» (50 °F = 10 °C; 3 mph ≈ 4,8 km/h).
  const MUNDO_1 = {
    hecho: 'La fórmula de la sensación de frío no acepta calor',
    parrafos: ['Cuando hay viento, el mismo aire frío se siente más frío todavía. El servicio del clima de Estados Unidos usa una función: entran la temperatura del aire y la rapidez del viento, y sale la temperatura que sienten las personas.',
      'Pero esa función también tiene su dominio, como cualquier otra. Solo está definida con aire a 10\u00a0°C o menos y viento de más de unos 5\u00a0km/h. Una madrugada de helada en Puno, con viento, está en ese dominio. Un mediodía en la playa no lo está: el número que diera la calculadora no significaría nada.'],
    pregunta: { texto: 'En Piura hay 30 °C y sopla un viento de 20 km/h. ¿Qué sensación de frío le toca con esa función?',
      opciones: [{ id: 'c', texto: 'Ninguna: 30 °C no está en su dominio', correcta: true },
        { id: 'cero', texto: '0\u00a0°C, porque no hace frío', error: 'TAL-MUNDO-CERO', siFuera: 'Bien ver que no hace frío. Pero 0\u00a0°C es una salida, y muy fría. Fuera del dominio no hay salida, ni siquiera el 0.' },
        { id: 'igual', texto: '30\u00a0°C, la misma del aire', error: 'TAL-MUNDO-IGUAL', siFuera: 'Bien ver que el viento no la vuelve fría. Pero la función no da 30\u00a0°C: a esa entrada no le asigna ninguna salida.' }],
      porque: 'La función solo acepta 10\u00a0°C o menos. Como 30\u00a0°C es más que 10\u00a0°C, está fuera del dominio y no le toca ninguna salida.' },
    fuente: 'National Weather Service (EE. UU.), preguntas frecuentes sobre el frío: weather.gov/safety/cold-faqs',
    voz: 'Esto pasa de verdad: una fórmula también tiene su dominio.',
  };
  const dominioRango = {
    id: 'dominio-rango',
    titulo: 'Dominio y rango',
    pregunta: '¿Qué valores puede recibir una función y cuáles puede dar?',
    temas: ['Dominio y rango'],
    pieza: 'ejes',
    aprendizaje: 'Una función da una sola salida a cada entrada; el dominio reúne las entradas permitidas y el rango, las salidas que de verdad aparecen.',
    actividad: 'Mover el inicio de una curva y leer qué entradas y qué salidas tiene.',
    lee: { tarjetas: [
      { titulo: 'La jarra de 3 litros', texto: 'Cada cantidad de agua que echas en la jarra llega a una altura, y solo a una. Una regla así, que a cada entrada le da una sola salida, se llama función. Aquí entran los litros y sale la altura.',
        pieza: 'alg-funcion', dibujo: { datos: { objeto: 'jarra', litros: 2, capacidad: 3, altura: '12 cm' }, estado: {} } },
      { titulo: 'Cómo se escribe', texto: 'f(x) se lee «f de x» y es la salida de la función f cuando entra x. No es una multiplicación: para hallarla, se pone el número en el lugar de x. A la salida también se le dice y.', ecuacion: EC('f(x) = 2x + 1', 'f(3) = 2 · 3 + 1 = 7') },
      { titulo: 'Lo que no puede entrar', texto: 'En la jarra no caben 5 litros: esa entrada no está permitida. Con números pasa igual. No se puede dividir entre 0. Y √(−4) no existe en los reales, porque ningún número al cuadrado da un negativo.' },
    ] },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Arrastra el punto donde empieza y = √(x − h) + k. Mira desde qué x existe la gráfica y desde qué altura sube.',
      mision: { texto: 'Haz que la curva exista solo desde x = −2 y que su menor altura sea 2.', logrado: v => v.h === -2 && v.k === 2,
        bien: 'Listo: las entradas van desde −2 y las salidas, desde 2.', pista: 'Una perilla mueve la curva a lo ancho y la otra, a lo alto.' },
      voz: 'Creo que el punto de inicio lo dice todo. Pruébalo.',
      leyenda: [{ s: h, t: 'mueve el inicio a lo ancho' }, { s: k, t: 'mueve el inicio a lo alto' }, { s: x, t: 'la entrada' }, { s: y, t: 'la salida, la altura de la curva' }],
      controles: [
        { id: 'h', etiqueta: 'h', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
        { id: 'k', etiqueta: 'k', color: 'c-f', min: -2, max: 3, paso: 1, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: ejesBase(-4, 7, -3, 6, { curvas: [{ puntos: muestra(raiz(v.h, v.k), -4, 7, -3, 6), color: 'i' }], puntos: [{ x: v.h, y: v.k, color: 'f', rotulo: par(v.h, v.k), guias: true }] }), estado: {} }),
      lectura: v => ['Dominio ', DO(`[${f(v.h)}; +∞⟩`), ' · Rango ', RA(`[${f(v.k)}; +∞⟩`)],
      minimo: 3,
      arrastres: [{ id: 'inicio', etiqueta: 'punto de inicio (h; k)', color: 'c-f',
        donde: v => { const g = lienzo(-4, 7, -3, 6); return { x: g.X(v.h), y: g.Y(v.k) }; },
        mover: pt => { const g = lienzo(-4, 7, -3, 6); return { h: g.aX(pt.x), k: g.aY(pt.y) }; } }],
    },
    predice: {
      pregunta: ['La función ', y, ' = ', x, '² + 3 admite cualquier ', x, ' real. ¿Cuál es su rango?'],
      datos: ['2² = 4 y (−2)² = 4', '0² = 0', DD.intervalo],
      voz: 'Prueba con tres o cuatro valores de x en tu cuaderno.',
      opciones: [
        { id: 'c', texto: '[3; +∞⟩', correcta: true },
        { id: 'todo', texto: 'ℝ, todos los reales', error: 'TAL-RANGO-R', siFuera: 'Bien ver que x puede ser cualquier real. Pero eso son las entradas. Las salidas no bajan de 3, porque x² nunca es negativo.' },
        { id: 'cero', texto: '[0; +∞⟩', error: 'TAL-RANGO-BASE', siFuera: 'Bien ver que x² da 0 o más. Pero falta el + 3, que sube todas las salidas 3 unidades.' },
        { id: 'abierto', texto: '⟨3; +∞⟩', error: 'TAL-BORDE', siFuera: 'Bien el 3 como borde. Pero sí se alcanza: con x = 0 sale 0² + 3 = 3. Por eso el intervalo se cierra en 3.' },
      ],
      dibujo: { datos: ejesBase(-3, 3, -1, 12), estado: {} },
      revelar: { datos: ejesBase(-3, 3, -1, 12, { curvas: [{ puntos: muestra(xx => xx * xx + 3, -3, 3, -1, 12), color: 'i' }], puntos: [{ x: 0, y: 3, color: 'f', rotulo: '(0; 3)', guias: true }] }), estado: {} },
      coincide: 'Coincide: con x = 0 la curva toca la altura 3, y de ahí solo sube.',
      noCoincide: 'Revisemos: x² nunca es negativo, así que x² + 3 nunca baja de 3. Con x = 0 sale justo 3.',
    },
    mira: {
      haz: ['Busca la menor salida', 'Prueba una altura mayor', 'Escribe el rango'],
      datos: ejesBase(-3, 3, -1, 12, { curvas: [{ puntos: muestra(xx => xx * xx + 3, -3, 3, -1, 12), color: 'i', desde: 1 }],
        puntos: [{ x: 0, y: 3, color: 'f', rotulo: '(0; 3)', guias: true, desde: 2 }, { x: 2, y: 7, color: 'i', rotulo: '(2; 7)', guias: true, desde: 3 }] }),
      voz: 'Primero las entradas; después, las salidas.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Cualquier número real se puede elevar al cuadrado. Nada está prohibido: el dominio son todos los reales.', ecuacion: ['Dominio = ', DO('ℝ')] },
        { estado: { corte: 2 }, texto: 'Un cuadrado nunca es negativo; lo menos que vale es 0, cuando x = 0. Al sumarle 3, la salida nunca baja de 3.', ecuacion: EC('x² ≥ 0', 'x² + 3 ≥ 3') },
        { estado: { corte: 3 }, texto: 'Las alturas mayores que 3 también aparecen. Por ejemplo, la altura 7 sale con x = 2.', ecuacion: ['2² + 3 = 7'] },
        { estado: { corte: 3 }, texto: 'El rango son las salidas que de verdad aparecen: desde 3, con el 3 incluido, hacia arriba.', ecuacion: ['Rango = ', RA('[3; +∞⟩')] },
      ],
    },
    regla: {
      texto: 'Una función da una sola salida a cada entrada. El dominio son las entradas permitidas: no se divide entre 0 ni se saca raíz cuadrada de un negativo. El rango son las salidas que de verdad aparecen. En y = √(x − h) + k, la menor entrada es h y la menor salida es k, porque la raíz empieza en 0.',
      ecuacion: EC('y = √(x − 1) + 2', ['Dominio = ', DO('[1; +∞⟩')], ['Rango = ', RA('[2; +∞⟩')]),
      condicion: 'a cada entrada le toca una sola salida. Si a una misma x le tocaran dos valores de y, esa relación no sería una función.',
      voz: 'Dominio: lo que entra. Rango: lo que sale.',
      dibujo: FIG(raiz(1, 2), [-2, 8, -1, 6], [{ x: 1, y: 2, rotulo: '(1; 2)', guias: true }]),
    },
    mundo: MUNDO_1,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'ejes', voz: '¿Te piden lo que entra o lo que sale?', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: lineal y cuadrática (la pelota) ----------
  // Cambia: a, b y c; el vértice se arrastra (mueve b y c) · Permanece: los ejes · Progresa: la parábola y su vértice · Se
  // reserva: hallar el vértice desde los cortes (la predicción) · Debe verse: el vértice queda a mitad de camino.
  const cuad = (A, B, D) => xx => A * xx * xx + B * xx + D;
  const LINEALES = [
    { ini: 'Un taxi cobra una tarifa fija más un monto por kilómetro.', u: 'S/ ', d: '', por: 'km', m: [2, 3], n: [3, 6], q: (p, v) => `por ${p} km cobra S/ ${v}`, fin: p => `¿Cuánto cobra por ${p} km?` },
    { ini: 'Una planta crece lo mismo cada semana.', u: '', d: ' cm', por: 'semanas', m: [2, 5], n: [4, 12], q: (p, v) => `a las ${p} semanas mide ${v} cm`, fin: p => `¿Cuánto mide a las ${p} semanas?` },
    { ini: 'Un caño llena un tanque que ya tenía agua.', u: '', d: ' L', por: 'minutos', m: [8, 15], n: [20, 60], q: (p, v) => `a los ${p} minutos hay ${v} L`, fin: p => `¿Cuántos litros hay a los ${p} minutos?` },
  ];
  function casoLineal(r) {
    const c = LINEALES[r.variante % 3], m = r.ent(...c.m), n = r.ent(...c.n), p1 = r.ent(2, 4), p2 = p1 + r.ent(2, 3), p3 = p2 + r.ent(2, 5), Y = p => m * p + n, u = v => `${c.u}${f(v)}${c.d}`;
    return { pregunta: `${c.ini} Se sabe que ${c.q(p1, f(Y(p1)))} y que ${c.q(p2, f(Y(p2)))}. ${c.fin(p3)}`, datos: [DD.recta],
      ops: opciones(u(Y(p3)),
        mal('sin-n', u(m * p3), 'TAL-SIN-INICIO', `hallar que cambia ${f(m)} cada vez`, `se olvidó lo que había al empezar, ${f(n)}`),
        mal('doble-n', u(Y(p2) + m * p3), 'TAL-SUMA-TODO', `hallar que cambia ${f(m)} cada vez`, `desde ${f(p2)} solo pasan ${f(p3 - p2)}, y se contaron ${f(p3)}`),
        mal('uno', u(Y(p2) + (p3 - p2)), 'TAL-PENDIENTE-UNO', `partir de ${f(Y(p2))}`, `cada paso suma ${f(m)}, no 1`),
        mal('salto', u(Y(p2) + (Y(p2) - Y(p1))), 'TAL-SALTO-IGUAL', `ver que de ${f(p1)} a ${f(p2)} aumenta ${f(Y(p2) - Y(p1))}`, `ese aumento es para ${f(p2 - p1)}, y aquí pasan ${f(p3 - p2)}`)),
      sol: [`En ${f(p2 - p1)} pasos aumenta ${f(Y(p2) - Y(p1))}: son ${f(m)} por cada uno. Desde ${f(p2)} faltan ${f(p3 - p2)}.`, `${f(Y(p2))} + ${f(m)} · ${f(p3 - p2)} = ${f(Y(p3))}`],
      pasos: [P('pide', `Piden la salida de una función lineal cuando x = ${f(p3)}.`), P('datos', `Conozco dos puntos de la recta: ${par(p1, Y(p1))} y ${par(p2, Y(p2))}.`),
        P('regla', 'En una recta, y cambia siempre lo mismo cuando x aumenta 1. Ese cambio es la pendiente m: lo que cambia y entre lo que cambia x.', `m = {${f(Y(p2))} − ${f(Y(p1))}|${f(p2)} − ${f(p1)}} = ${f(m)}`),
        P('cuentas', `Desde x = ${f(p2)} faltan ${f(p3 - p2)}, y cada uno suma ${f(m)}.`, `${f(Y(p2))} + ${f(m)} · ${f(p3 - p2)} = ${f(Y(p3))}`),
        P('sentido', `Lo que había al empezar también se puede hallar: ${f(Y(p1))} menos ${f(m * p1)} da ${f(n)}.`)],
      resp: SA(u(Y(p3))), _v: { tipo: 'lineal', p1, y1: Y(p1), p2, y2: Y(p2), p3 } };
  }
  const armaCuad = r => { const A = r.uno([1, 1, -1, 2, -2]), H = r.noCero(-4, 4), K = r.ent(-7, 9), B = -2 * A * H, D = A * H * H + K; return { A, H, K, B, D, e: poli([A, B, D]) }; };
  const ventana = (A, H, K) => [H - 6, H + 6, A > 0 ? Math.min(-2, K - 3) : Math.min(-2, K - 10), A > 0 ? Math.max(2, K + 10) : Math.max(2, K + 3)];
  const figVertice = q => FIG(cuad(q.A, q.B, q.D), ventana(q.A, q.H, q.K), [{ x: q.H, y: q.K, rotulo: par(q.H, q.K) }]);
  function casoVertice(r) {
    const q = armaCuad(r), { A, H, B, D, e } = q; if (!D || (A === 1 && B === -6 && D === 5)) return null;
    return { pregunta: `¿En qué valor de x está el vértice de y = ${e}?`, datos: [DD.vertice, DD.simetria],
      ops: opciones(`x = ${f(H)}`,
        mal('signo', `x = ${f(-H)}`, 'TAL-VERTICE-SIGNO', 'dividir b entre 2a', 'la fórmula lleva un signo menos delante, y se olvidó'),
        mal('mitad', `x = ${f(2 * H)}`, 'TAL-VERTICE-MITAD', 'cambiar el signo de b', 'se dividió entre a, y falta el 2: ese punto tiene la misma altura que x = 0'),
        mal('menos-b', `x = ${f(-B)}`, 'TAL-VERTICE-MITAD', 'cambiar el signo de b', 'falta dividir entre 2a'),
        mal('corte', `x = ${f(D)}`, 'TAL-CORTE-Y', `ver que ${f(D)} es importante en la gráfica`, 'es la altura en x = 0, no el lugar del vértice')),
      sol: [`a = ${f(A)} y b = ${f(B)}.`, `x = −{${f(B)}|2 · ${pz(A)}} = ${f(H)}`], dib: figVertice(q),
      pasos: [P('pide', 'Piden el lugar del vértice a lo ancho: su x, no su altura.'), P('datos', `Comparo con ax² + bx + c: a = ${f(A)}, b = ${f(B)} y c = ${f(D)}.`),
        P('regla', 'El vértice está en el eje de simetría. El valor de c no hace falta: solo sube o baja la curva.', 'x = −{b|2a}'), P('cuentas', 'Reemplazo con sus signos.', `x = −{${f(B)}|2 · ${pz(A)}} = ${f(H)}`),
        P('sentido', `Se comprueba con dos puntos a la misma distancia: en x = ${f(H - 1)} y en x = ${f(H + 1)} la altura es la misma, ${f(cuad(A, B, D)(H + 1))}.`)],
      resp: PC(`x = ${f(H)}`), _v: { tipo: 'vertice', A, B, D } };
  }
  function casoExtremo(r) {
    const q = armaCuad(r), { A, H, K, B, D, e } = q, max = A < 0; if (!D) return null;
    return { pregunta: `¿Cuál es el valor ${max ? 'máximo' : 'mínimo'} de y = ${e}?`, datos: [DD.vertice, DD.abre],
      ops: opciones(f(K),
        mal('corte', f(D), 'TAL-CORTE-Y', `mirar una altura de la curva`, `${f(D)} es la altura en x = 0, y el vértice está en x = ${f(H)}`),
        mal('xv', f(H), 'TAL-VERTICE-XY', 'hallar dónde está el vértice', 'eso es su x, y se pide su altura'),
        mal('otro-lado', f(cuad(A, B, D)(-H)), 'TAL-VERTICE-SIGNO', 'evaluar la función en un punto', `se usó x = ${f(-H)}, con el signo cambiado`),
        mal('neg', f(-K), 'TAL-RANGO-SIGNO', `evaluar en x = ${f(H)}`, 'al final se cambió el signo')),
      sol: [`El vértice está en x = ${f(H)}. Ahí se evalúa la función.`, `y = ${f(K)}`], dib: figVertice(q),
      pasos: [P('pide', `Piden la ${max ? 'mayor' : 'menor'} altura de la parábola.`), P('regla', `Como a = ${f(A)} es ${max ? 'negativo' : 'positivo'}, la parábola abre hacia ${max ? 'abajo' : 'arriba'}: su punto más ${max ? 'alto' : 'bajo'} es el vértice.`, `x = −{${f(B)}|2 · ${pz(A)}} = ${f(H)}`),
        P('cuentas', `Pongo ${f(H)} en el lugar de x.`, `${A === 1 ? '' : A === -1 ? '−' : `${f(A)} · `}${pz(H)}² ${B < 0 ? '−' : '+'} ${f(Math.abs(B))} · ${pz(H)}${mas(D)} = ${f(K)}`),
        P('sentido', `Cualquier otra x da una salida ${max ? 'menor' : 'mayor'} que ${f(K)}.`)],
      resp: SA(f(K)), _v: { tipo: 'extremo', A, B, D, max } };
  }
  const VENTAS = [['Una vendedora ofrece choclos con queso', 'choclos'], ['Un taller vende chullos', 'chullos'], ['Una bodega vende jugos', 'jugos'], ['Una feria vende entradas', 'entradas'], ['Un puesto vende menús', 'menús']];
  function casoIngreso(r) {
    const v = VENTAS[r.variante], X = r.ent(1, 3), p = r.ent(4, 9), kk = r.uno([2, 5, 10]), n = kk * (p + 2 * X), M = kk * (p + X) ** 2, u = q => `S/ ${f(q)}`;
    return { pregunta: `${v[0]} a S/ ${f(p)} y vende ${f(n)} al día. Por cada sol que sube el precio, vende ${f(kk)} menos. ¿Cuánto es lo máximo que puede cobrar en un día?`, datos: [DD.ingreso, DD.simetria, DD.factor],
      ops: opciones(u(M),
        mal('hoy', u(p * n), 'TAL-SIN-MAXIMO', 'multiplicar el precio por la cantidad', 'eso es lo que cobra hoy, y al subir un poco cobra más'),
        mal('sin-perder', u((p + X) * n), 'TAL-SIN-CONDICION', `subir ${f(X)} ${X === 1 ? 'sol' : 'soles'}`, 'se olvidó que al subir el precio vende menos'),
        mal('sin-subir', u(p * (n - kk * X)), 'TAL-SIN-CONDICION', `ver que vende ${f(kk * X)} menos`, 'se olvidó que cada uno se vende más caro'),
        mal('de-mas', u((p + X + 1) * (n - kk * (X + 1))), 'TAL-VERTICE-MITAD', 'subir el precio y bajar la cantidad', `se subió ${f(X + 1)} soles, uno más de lo que conviene`)),
      sol: [`Con x soles de aumento cobra (${f(p)} + x)(${f(n)} − ${f(kk)}x). Vale 0 en x = −${f(p)} y en x = ${f(p + 2 * X)}: el vértice está al medio, en x = ${f(X)}.`, `${f(p + X)} · ${f(n - kk * X)} = ${f(M)}`],
      pasos: [P('pide', 'Piden la mayor cantidad de soles que puede cobrar en un día.'), P('datos', `Si x son los soles que sube, el precio es ${f(p)} + x y la cantidad vendida es ${f(n)} − ${f(kk)}x.`, `y = (${f(p)} + x)(${f(n)} − ${f(kk)}x)`),
        P('regla', 'Es una parábola que abre hacia abajo: su máximo está en el vértice, a mitad de camino entre los dos puntos donde vale 0.', `x = −${f(p)}`, `x = ${f(p + 2 * X)}`),
        P('cuentas', 'Hallo el punto medio y lo reemplazo.', `{−${f(p)} + ${f(p + 2 * X)}|2} = ${f(X)}`, `${f(p + X)} · ${f(n - kk * X)} = ${f(M)}`),
        P('sentido', `Conviene vender a S/ ${f(p + X)}: vende menos ${v[1]}, pero cobra S/ ${f(M - p * n)} más que hoy.`)],
      resp: SA(u(M)), _v: { tipo: 'ingreso', p, n, k: kk } };
  }
  const TIPOS2 = [casoLineal, casoVertice, casoExtremo, casoIngreso];
  const EJEMPLOS_2 = [
    ej(1, 'Lo que cambia en cada paso', 'En y = 3x − 2, ¿cuánto aumenta y cuando x aumenta 1?', [DD.recta], [['El número que multiplica a x dice el cambio. Por ejemplo, de x = 1 a x = 2:', '3 · 1 − 2 = 1', '3 · 2 − 2 = 4']], SA('3')),
    ej(1, 'La carrera en taxi', 'Un taxi cobra S/ 4 al subir y S/ 2 por kilómetro. ¿Cuánto cuesta una carrera de 6 km?', ['La función es y = 2x + 4, con x en kilómetros y y en soles'], [['Se pone 6 en el lugar de x.', '2 · 6 + 4 = 16']], SA('S/ 16')),
    ej(1, 'Hacia dónde abre', '¿Hacia dónde abre la parábola y = −2x² + 5x?', [DD.abre], [['El número que va con x² es −2, negativo. Por eso la parábola abre hacia abajo y su vértice es el punto más alto.']], PC('Hacia abajo')),
    ej(1, 'El vértice con la fórmula', '¿En qué valor de x está el vértice de y = x² − 8x + 3?', [DD.vertice], [['a = 1 y b = −8. El 3 no hace falta.', 'x = −{−8|2 · 1} = 4']], PC('x = 4')),
    ej(1, 'Entre dos cortes', 'Una parábola corta el eje x en x = 2 y en x = 10. ¿En qué valor de x está su vértice?', [DD.simetria], [['Los dos cortes están a la misma altura: el vértice queda al medio.', '{2 + 10|2} = 6']], PC('x = 6'),
      { figura: FIG(xx => (xx - 2) * (xx - 10) / 3, [0, 12, -6, 6], [{ x: 2, y: 0, rotulo: '' }, { x: 10, y: 0, rotulo: '' }]) }),
    ej(2, 'El punto más bajo', '¿Cuál es el valor mínimo de y = x² − 6x + 11?', [DD.vertice], [['Primero, dónde está el vértice.', 'x = −{−6|2 · 1} = 3'], ['Después, su altura.', '3² − 6 · 3 + 11 = 2']], SA('2')),
    ej(2, 'El punto más alto', '¿Cuál es el valor máximo de y = −x² + 4x + 1?', [DD.vertice, DD.abre], [['Con a = −1, el vértice es el punto más alto.', 'x = −{4|2 · (−1)} = 2'], ['Se evalúa: primero el cuadrado y después el signo menos.', '−2² + 4 · 2 + 1 = 5']], SA('5')),
    ej(2, 'La recta por dos puntos', 'Una recta pasa por (1; 5) y (3; 11). ¿A qué altura corta el eje y?', [DD.recta, DD.corteY], [['Cuando x aumenta 2, y aumenta 6: son 3 por cada paso.', '{11 − 5|3 − 1} = 3'], ['Se retrocede un paso desde x = 1 hasta x = 0.', '5 − 3 = 2']], SA('2')),
    ej(2, 'Un vértice a la izquierda', '¿Cuál es el valor mínimo de y = 2x² + 12x + 7?', [DD.vertice], [['a = 2 y b = 12.', 'x = −{12|2 · 2} = −3'], ['Se evalúa en −3.', '2 · (−3)² + 12 · (−3) + 7 = −11']], SA('−11')),
    ej(2, 'Del vértice al rango', '¿Cuál es el rango de y = x² − 2x + 5?', [DD.vertice, DD.abre], [['El vértice está en x = 1, y su altura es 4.', '1² − 2 · 1 + 5 = 4'], ['Abre hacia arriba: las salidas van desde 4, con el 4 incluido.', 'y ≥ 4']], RA('[4; +∞⟩')),
    ej(3, 'La pelota en el aire', 'La altura de una pelota es y = −5x² + 20x + 1, con x en segundos y y en metros. ¿Qué altura máxima alcanza?', [DD.vertice, DD.abre], [['El vértice da el momento.', 'x = −{20|2 · (−5)} = 2'], ['Y su altura:', '−5 · 2² + 20 · 2 + 1 = 21'],
      ['La **A** olvida sumar 1. La **C** da la altura al segundo 1. La **D** responde el tiempo, no la altura.'], ['La **E** suma 5 · 2² en vez de restarlo.']], SA('21 m'), { alt: ['20 m', '21 m', '16 m', '2 m', '61 m'], L: 'B', figura: OBJ('pelota') }),
    ej(3, 'Cuánto subir el precio', 'Una señora vende 70 empanadas al día a S/ 5. Por cada sol que sube el precio, vende 10 menos. ¿Cuánto es lo máximo que puede cobrar en un día?', [DD.ingreso, DD.simetria], [['Con x soles de aumento, vale 0 en x = −5 y en x = 7. Al medio está el vértice.', 'y = (5 + x)(70 − 10x)', '{−5 + 7|2} = 1'], ['Con un sol más, vende 60 a S/ 6.', '6 · 60 = 360'],
      ['La **A** es lo que cobra hoy: 5 · 70. La **B** sube el precio sin perder ventas: 6 · 70.'], ['La **C** sube 3 soles: 8 · 40. La **E** pierde ventas sin subir el precio: 5 · 60.']], SA('S/ 360'), { alt: ['S/ 350', 'S/ 420', 'S/ 320', 'S/ 360', 'S/ 300'], L: 'D' }),
    ej(3, 'El número que falta', 'La parábola y = x² + bx + 7 tiene su vértice en x = −3. ¿Cuánto vale b?', [DD.vertice], [['Se escribe la condición y se despeja.', '−{b|2} = −3', 'b = 6'],
      ['La **B** pierde un signo. La **C** divide el 3 entre 1 y olvida el 2; la **D**, además, pierde el signo.'], ['La **E** multiplica por 2 dos veces: con b = 12 el vértice está en x = −6.']], PC('6'), { alt: ['6', '−6', '3', '−3', '12'], L: 'A' }),
    ej(3, 'La altura del vértice como dato', 'El valor mínimo de y = x² − 10x + c es 4. ¿Cuánto vale c?', [DD.vertice], [['El vértice está en x = 5.', '−{−10|2 · 1} = 5'], ['Ahí la altura es 4.', '5² − 10 · 5 + c = 4', 'c = 29'],
      ['La **A** cree que c es el mínimo. La **B** resta 4 − 25 y la **C**, 25 − 4: confunden el 25 que hay que sumar.'], ['La **D** suma 50 y olvida el 25 de 5²: 4 + 50.']], PC('29'), { alt: ['4', '−21', '21', '54', '29'], L: 'E' }),
    ej(3, 'El corral de mayor área', 'Con 40 m de malla se cerca un corral rectangular. ¿Cuál es la mayor área que puede tener?', ['El perímetro de un rectángulo es dos veces el largo más dos veces el ancho', DD.simetria], [['Largo y ancho suman 20. Si uno mide x, el otro mide 20 − x.', 'y = x(20 − x)'], ['Vale 0 en x = 0 y en x = 20; el vértice está en x = 10.', '10 · 10 = 100'],
      ['La **A** reparte los 40 m entre dos lados: 20 · 20. La **B** usa 5 y 15, que da menos. La **D** da la suma de los lados. La **E** olvida bajar el otro lado: 10 · 20.']], SA('100 m²'), { alt: ['400 m²', '75 m²', '100 m²', '20 m²', '200 m²'], L: 'C' }),
  ];
  // «En el mundo» 2: Golden Gate Bridge District, goldengate.org, «Design & Construction Statistics», abierto el 22 dic 2026:
  // «Length of main span … (distance between towers) is 4,200 ft (1,280 m)». Que el cable se trate como una parábola es el
  // modelo de los libros (carga repartida a lo ancho); la página no lo dice, y el texto lo cuenta como un cálculo.
  const MUNDO_2 = {
    hecho: 'El cable de un puente colgante baja hasta la mitad',
    parrafos: ['En el puente Golden Gate, en San Francisco, hay 1280 m entre las dos torres. De una a otra cuelgan los cables que sostienen la pista. Como la pista pesa casi lo mismo en cada metro, el cable toma una forma muy parecida a una parábola que abre hacia arriba.',
      'Las dos torres tienen la misma altura, así que son dos puntos simétricos. Por eso no hace falta medir el cable para saber dónde baja más: es en el eje de simetría.'],
    pregunta: { texto: 'En otro puente colgante, las torres iguales están en x = 100 m y en x = 700 m. ¿En qué valor de x está el punto más bajo del cable?',
      opciones: [{ id: 'c', texto: 'x = 400 m', correcta: true },
        { id: 'resta', texto: 'x = 300\u00a0m', error: 'TAL-MITAD-RESTA', siFuera: 'Bien hallar la mitad de la separación: 600 entre 2 es 300. Pero esos 300\u00a0m se cuentan desde la primera torre, que está en 100.' },
        { id: 'suma', texto: 'x = 800\u00a0m', error: 'TAL-MITAD-SUMA', siFuera: 'Bien sumar las dos posiciones. Pero falta dividir entre 2: el punto x = 800\u00a0m queda fuera del puente.' }],
      porque: 'Las torres están a la misma altura, así que el vértice queda a mitad de camino: (100 + 700) entre 2 es 400.' },
    fuente: 'Golden Gate Bridge (goldengate.org, «Design & Construction Stats»); la parábola: plus.maths.org/content/outer-space-bridging-gap',
    voz: 'Esto pasa de verdad: la simetría ahorra medir.',
  };
  const cuadratica = {
    id: 'cuadratica',
    titulo: 'Recta y vértice de la parábola',
    pregunta: '¿Dónde está el punto más alto o más bajo de una parábola?',
    temas: ['Funciones lineal y cuadrática'],
    pieza: 'ejes',
    aprendizaje: 'En una recta, y cambia siempre igual; en una parábola, el vértice está en x = −b/(2a), al medio de dos puntos iguales en altura.',
    actividad: 'Mover una parábola y seguir su vértice.',
    lee: { tarjetas: [
      { titulo: 'Un pase alto', texto: 'La pelota sube, llega a lo más alto y baja. Su camino, si el aire no la frena, es una parábola: una curva que se ve igual a los dos lados de una línea vertical. Esa línea es su eje de simetría.', pieza: 'alg-funcion', dibujo: { datos: { objeto: 'pelota' }, estado: {} } },
      { titulo: 'La función lineal', texto: 'En y = mx + n, la salida cambia siempre lo mismo cuando x aumenta 1. Ese cambio es m, la pendiente, y n es la salida cuando x = 0. Un taxi que cobra S/ 4 al subir y S/ 2 por kilómetro es una función lineal. Su gráfica es una recta.', ecuacion: EC('y = 2x + 4') },
      { titulo: 'La función cuadrática', texto: 'Si aparece x², la función es cuadrática y su gráfica es una parábola. Su punto más alto o más bajo se llama vértice. En el juego, busca qué hace que abra hacia arriba o hacia abajo.', ecuacion: EC('y = ax² + bx + c') },
    ] },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Arrastra el vértice y cambia a, b y c. Mira hacia dónde abre la curva. Prueba también a = 0.',
      mision: { texto: 'Haz una parábola que abra hacia abajo y tenga su vértice en x = −1.', logrado: v => v.a < 0 && v.b === 2 * v.a, bien: 'Listo: con a negativo, el vértice es el punto más alto.', pista: 'Primero cambia el signo de a. Después, mueve b.' },
      voz: 'Fíjate qué cambia con el signo de a.',
      leyenda: [{ s: PC('vértice'), t: 'el punto más alto o más bajo' }, { s: 'a', t: 'el número que va con x²' }, { s: 'b', t: 'el número que va con x' }, { s: 'c', t: 'la salida cuando x = 0' }],
      controles: [
        { id: 'a', etiqueta: 'a', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
        { id: 'b', etiqueta: 'b', min: -4, max: 4, paso: 2, inicio: -2, decimales: 0 },
        { id: 'c', etiqueta: 'c', min: -3, max: 3, paso: 1, inicio: -1, decimales: 0 },
      ],
      dibujo: v => {
        const pts = v.a !== 0 ? [{ x: -v.b / (2 * v.a), y: cuad(v.a, v.b, v.c)(-v.b / (2 * v.a)), color: 'f', rotulo: 'vértice', guias: true }] : [{ x: 0, y: v.c, color: 'f', rotulo: '' }];
        return { datos: ejesBase(-5, 5, -8, 8, { curvas: [{ puntos: muestra(cuad(v.a, v.b, v.c), -5, 5, -8, 8), color: 'i' }], puntos: pts.filter(p => Math.abs(p.y) <= 8 && Math.abs(p.x) <= 5) }), estado: {} };
      },
      lectura: v => (v.a === 0 ? [`a = 0: es una recta y no tiene vértice`] : [PC('Vértice'), ` en x = ${f(-v.b / (2 * v.a))}; abre hacia ${v.a > 0 ? 'arriba' : 'abajo'}`]),
      minimo: 4,
      // Arrastra el vértice: a lo ancho cambia b (x = −b/2a), a lo alto cambia c. Con a = 0 la manija queda en el corte con
      // el eje y, donde solo mueve c.
      arrastres: [{ id: 'vertice', etiqueta: 'vértice de la parábola', color: 'c-f',
        donde: v => {
          const g = lienzo(-5, 5, -8, 8);
          if (v.a === 0) return { x: g.X(0), y: g.Y(v.c) };
          const xv = -v.b / (2 * v.a);
          return { x: g.X(xv), y: g.Y(cuad(v.a, v.b, v.c)(xv)) };
        },
        mover: (pt, v) => {
          const g = lienzo(-5, 5, -8, 8);
          if (v.a === 0) return { c: g.aY(pt.y) };
          const B = ajusta(-2 * v.a * g.aX(pt.x), 2, -4, 4);
          return { b: B, c: g.aY(pt.y) + B * B / (4 * v.a) };
        } }],
    },
    predice: {
      pregunta: ['En ', y, ' = ', x, '² − 6', x, ' + 5, ¿en qué valor de ', x, ' está el vértice?'],
      datos: ['Con x = 1 sale y = 0, y con x = 5 también sale y = 0', 'Con x = 0 sale y = 5'],
      voz: 'La parábola es igual a los dos lados. Úsalo.',
      opciones: [
        { id: 'c', texto: 'x = 3', correcta: true },
        { id: 'signo', texto: 'x = −3', error: 'TAL-VERTICE-SIGNO', siFuera: 'Bien ver que el 6 y su mitad importan. Pero la curva pasa por la altura 0 en 1 y en 5, a la derecha del eje y: su vértice queda entre ellos, no en −3.' },
        { id: 'c5', texto: 'x = 5', error: 'TAL-CORTE-Y', siFuera: 'Bien ver que el 5 aparece en la curva. Pero en x = 5 la curva solo corta el eje; entre 1 y 5 baja todavía más.' },
        { id: 'b', texto: 'x = 6', error: 'TAL-VERTICE-MITAD', siFuera: 'Bien ver que el 6 manda. Pero en x = 6 sale y = 5, lo mismo que en x = 0: el vértice está a mitad de camino entre esos dos.' },
      ],
      dibujo: { datos: ejesBase(-1, 7, -7, 7, { puntos: [{ x: 1, y: 0, color: 'i' }, { x: 5, y: 0, color: 'i' }, { x: 0, y: 5, color: 'i' }] }), estado: {} },
      revelar: { datos: ejesBase(-1, 7, -7, 7, { curvas: [{ puntos: muestra(cuad(1, -6, 5), -1, 7, -7, 7), color: 'i' }], puntos: [{ x: 1, y: 0, color: 'i' }, { x: 5, y: 0, color: 'i' }, { x: 3, y: -4, color: 'f', rotulo: '(3; −4)', guias: true }] }), estado: {} },
      coincide: 'Coincide: el vértice queda al medio de 1 y 5, que están a la misma altura.',
      noCoincide: 'Revisemos: en x = 1 y en x = 5 la altura es la misma, 0. La curva es simétrica, así que el vértice queda al medio: en x = 3.',
    },
    mira: {
      haz: ['Busca el punto medio', 'Usa la fórmula', 'Halla la altura del vértice'],
      datos: ejesBase(-1, 7, -7, 7, { curvas: [{ puntos: muestra(cuad(1, -6, 5), -1, 7, -7, 7), color: 'i' }],
        puntos: [{ x: 1, y: 0, color: 'i', rotulo: '1', desde: 1 }, { x: 5, y: 0, color: 'i', rotulo: '5', desde: 1 }, { x: 3, y: -4, color: 'f', rotulo: '(3; −4)', guias: true, desde: 3 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'La curva corta el eje x en 1 y en 5. Se ve al factorizar.', ecuacion: EC('x² − 6x + 5 = (x − 1)(x − 5)') },
        { estado: { corte: 2 }, texto: 'Esos dos puntos están a la misma altura. Como la parábola es simétrica, su vértice queda a mitad de camino.', ecuacion: EC('{1 + 5|2} = 3') },
        { estado: { corte: 2 }, texto: 'Hay una fórmula que da lo mismo sin buscar los cortes: b es el número que va con x, y a, el que va con x².', ecuacion: EC('x = −{b|2a}', 'x = −{−6|2 · 1} = 3') },
        { estado: { corte: 3 }, texto: 'La altura del vértice se halla evaluando ahí. Como a es positivo, la parábola abre hacia arriba y −4 es la menor salida.', ecuacion: ['3² − 6 · 3 + 5 = −4'] },
      ],
    },
    regla: {
      texto: 'En y = mx + n, la pendiente m es lo que cambia y cuando x aumenta 1. En y = ax² + bx + c, el vértice está en el eje de simetría, a mitad de camino entre dos puntos de igual altura. Con a positivo, el vértice es el punto más bajo; con a negativo, el más alto.',
      ecuacion: EC('vértice en x = −{b|2a}', 'y = x² − 4x + 1', 'x = −{−4|2 · 1} = 2', 'y = 2² − 4 · 2 + 1 = −3'),
      condicion: 'a no es 0. Si a = 0 desaparece x² y queda una recta: ya no hay vértice, ni punto más alto ni más bajo.',
      voz: 'Primero, dónde está el vértice. Después, su altura.',
      dibujo: FIG(cuad(1, -4, 1), [-2, 6, -6, 6], [{ x: 2, y: -3, rotulo: '(2; −3)', guias: true }]),
    },
    mundo: MUNDO_2,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'ejes', voz: '¿Es una recta o una parábola? Después, mira qué te piden.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: valor absoluto, raíz, signo y piso (los años cumplidos) ----------
  // Cambia: la función y la entrada x · Permanece: los ejes y la escala · Progresa: el punto (x; f(x)) · Se reserva: ⌊x⌋
  // con x negativo (el juego solo lo muestra desde 0) · Debe verse: ⌊x⌋ es el entero de la izquierda, no «quitar decimales».
  // Dos representaciones a propósito: el juego usa el plano; predecir y «Mira», la recta, porque ⌊−1,2⌋ es una pregunta de
  // orden entre números.
  const FAM = {
    '|x|': xx => Math.abs(xx), '√x': xx => (xx >= 0 ? Math.sqrt(xx) : NaN),
    'sgn(x)': xx => Math.sign(xx), '⌊x⌋': xx => (xx >= 0 ? Math.floor(xx) : NaN),
  };
  function grafFamilia(nom) {
    if (nom === '⌊x⌋') {
      const curvas = [], puntos = [];
      for (let n = 0; n < 4; n++) {
        curvas.push({ puntos: [[n, n], [n + 1, n]], color: 'i' });
        puntos.push({ x: n, y: n, color: 'i' }, { x: n + 1, y: n, color: 'i', abierto: true });
      }
      return { curvas, puntos };
    }
    if (nom === 'sgn(x)') return { curvas: [{ puntos: [[-4, -1], [0, -1], null, [0, 1], [4, 1]], color: 'i' }], puntos: [{ x: 0, y: -1, color: 'i', abierto: true }, { x: 0, y: 1, color: 'i', abierto: true }, { x: 0, y: 0, color: 'i' }] };
    return { curvas: [{ puntos: muestra(FAM[nom], -4, 4, -4, 4), color: 'i' }], puntos: [] };
  }
  const decNeg = r => { let A; do { A = -r.ent(11, 79) / 10; } while (Number.isInteger(A) || A === -1.2); return A; };
  function casoPisoAbs(r) {
    const A = r.variante === 4 ? r.ent(11, 79) / 10 : decNeg(r), B = -r.ent(2, 9), pi = Math.floor(A), V = pi - B; if (Number.isInteger(A)) return null;
    return { pregunta: `¿Cuánto vale ⌊${f(A)}⌋ + |${f(B)}|?`, datos: [DD.piso, DD.abs],
      ops: opciones(f(V),
        mal('trunca', f(Math.trunc(A) - B), 'TAL-PISO-TRUNCA', `|${f(B)}| = ${f(-B)}`, `quitar los decimales a ${f(A)} da ${f(Math.trunc(A))}, que es mayor que ${f(A)}`),
        mal('techo', f(Math.ceil(A) - B), 'TAL-PISO-TECHO', `|${f(B)}| = ${f(-B)}`, `${f(Math.ceil(A))} es el entero de la derecha, y el piso es el de la izquierda`),
        mal('abs', f(pi + B), 'AL22', `⌊${f(A)}⌋ = ${f(pi)}`, `|${f(B)}| es una distancia y se dejó negativa`),
        mal('todo', f(Math.abs(pi) - B), 'AL22', `|${f(B)}| = ${f(-B)}`, `las barras son solo del ${f(B)}, y también se quitó el signo del piso`),
        mal('exacta', f(A - B), 'TAL-PISO-ENTERO', `|${f(B)}| = ${f(-B)}`, `falta el piso: se sumó ${f(A)} con sus decimales`),
        mal('resta', f(Math.abs(pi) + B), 'TAL-PISO-SIGNO', `hallar los números ${f(Math.abs(pi))} y ${f(-B)}`, 'los signos quedaron cambiados')),
      sol: [`⌊${f(A)}⌋ = ${f(pi)} y |${f(B)}| = ${f(-B)}.`, `${f(pi)} + ${f(-B)} = ${f(V)}`],
      pasos: [P('pide', 'Piden el valor de una suma: hallo cada parte por separado.'), P('regla', `El piso de ${f(A)} es el mayor entero que no pasa de ${f(A)}. Está entre ${f(pi)} y ${f(pi + 1)}: el de la izquierda es ${f(pi)}.`, `⌊${f(A)}⌋ = ${f(pi)}`),
        P('cuentas', `Las barras dan la distancia al 0, sin signo.`, `|${f(B)}| = ${f(-B)}`), P('cuentas', 'Sumo.', `${f(pi)} + ${f(-B)} = ${f(V)}`),
        P('sentido', `Compruebo el piso: ${f(pi)} es menor que ${f(A)}, y el siguiente entero, ${f(pi + 1)}, ya lo pasa.`)],
      resp: SA(f(V)), _v: { tipo: 'pisoAbs', A, B } };
  }
  function casoSigno(r) {
    const A = decNeg(r), G = r.variante === 3 ? 0 : r.noCero(-9, 9), pi = Math.floor(A), sg = Math.sign(G), V = sg * pi || 0; if (Math.abs(G) === 1) return null;
    return { pregunta: `¿Cuánto vale sgn(${f(G)}) · ⌊${f(A)}⌋?`, datos: [DD.sgn, DD.piso],
      ops: opciones(f(V),
        ...(G === 0 ? [mal('cero', f(pi), 'TAL-SGN-CERO', `⌊${f(A)}⌋ = ${f(pi)}`, 'sgn(0) no es 1, sino 0'), mal('cero-neg', f(-pi), 'TAL-SGN-CERO', `⌊${f(A)}⌋ = ${f(pi)}`, 'sgn(0) no es −1, sino 0'), mal('trunca0', f(Math.trunc(A)), 'TAL-PISO-TRUNCA', 'querer multiplicar los dos valores', `se usó sgn(0) = 1 y se quitaron los decimales de ${f(A)}`)] : []),
        mal('sgn', f(G * pi), 'TAL-SGN', `⌊${f(A)}⌋ = ${f(pi)}`, `sgn(${f(G)}) no es ${f(G)}: solo dice el signo, ${f(sg)}`),
        mal('trunca', f(sg * Math.trunc(A) || 0), 'TAL-PISO-TRUNCA', `sgn(${f(G)}) = ${f(sg)}`, `quitar los decimales a ${f(A)} no da su piso, porque es negativo`),
        mal('signo', f(-V), 'TAL-SGN-SIGNO', 'los dos valores, sin su signo', 'en la multiplicación se perdió un signo')),
      sol: [`sgn(${f(G)}) = ${f(sg)} y ⌊${f(A)}⌋ = ${f(pi)}.`, `${f(sg)} · (${f(pi)}) = ${f(V)}`],
      pasos: [P('pide', 'Piden un producto de dos valores.'), P('regla', `La función signo solo mira de qué lado del 0 está el número. ${G === 0 ? 'El 0 no está en ningún lado: su signo es 0.' : `${f(G)} es ${G > 0 ? 'positivo' : 'negativo'}.`}`, `sgn(${f(G)}) = ${f(sg)}`),
        P('cuentas', `El piso de ${f(A)} es el entero de su izquierda.`, `⌊${f(A)}⌋ = ${f(pi)}`), P('cuentas', 'Multiplico con sus signos.', `${f(sg)} · (${f(pi)}) = ${f(V)}`),
        P('sentido', G === 0 ? 'Multiplicar por sgn(0) da siempre 0.' : `Multiplicar por ${f(sg)} ${sg > 0 ? 'deja el piso como estaba' : 'cambia el signo del piso'}: el tamaño del ${f(Math.abs(G))} no importa.`)],
      resp: SA(f(V)), _v: { tipo: 'signo', A, G } };
  }
  function casoRaizCuadrado(r) {
    const n = r.ent(3, 9), G = r.uno([-1, 1]) * r.ent(2, 9), B = r.ent(2, 9), sg = Math.sign(G), V = n - B + sg; if (B === n) return null;
    return { pregunta: `¿Cuánto vale √((−${n})²) − |−${B}| + sgn(${f(G)})?`, datos: [DD.raizDef, DD.abs, DD.sgn],
      ops: opciones(f(V),
        mal('raiz', f(-n - B + sg), 'TAL-RAIZ-CUADRADO', `|−${B}| = ${B} y sgn(${f(G)}) = ${f(sg)}`, `la raíz nunca da negativo, y se usó −${n}`),
        mal('abs', f(n + B + sg), 'AL22', `la raíz: da ${n}`, `|−${B}| = ${B} y delante hay un menos: se resta, no se suma`),
        mal('sgn', f(n - B + G), 'TAL-SGN', 'la raíz y las barras', `sgn(${f(G)}) no es ${f(G)}, sino ${f(sg)}`),
        mal('sgn2', f(n - B - sg), 'TAL-SGN-SIGNO', 'la raíz y las barras', `sgn(${f(G)}) es ${f(sg)}, y se tomó con el otro signo`)),
      sol: [`√(${f(n * n)}) = ${n}, |−${B}| = ${B} y sgn(${f(G)}) = ${f(sg)}.`, `${n} − ${B} ${sg > 0 ? '+' : '−'} 1 = ${f(V)}`],
      pasos: [P('pide', 'Piden el valor de una expresión con tres funciones: hallo cada una por separado.'), P('regla', 'El cuadrado quita el signo, y la raíz cuadrada nunca da un negativo.', `√((−${n})²) = √(${f(n * n)}) = ${n}`),
        P('cuentas', 'Las barras dan la distancia al 0; el signo solo dice de qué lado está.', `|−${B}| = ${B}`, `sgn(${f(G)}) = ${f(sg)}`), P('cuentas', 'Junto los tres valores.', `${n} − ${B} ${sg > 0 ? '+' : '−'} 1 = ${f(V)}`),
        P('sentido', `La raíz de un cuadrado hace lo mismo que las barras: √((−${n})²) y |−${n}| valen ${n}.`)],
      resp: SA(f(V)), _v: { tipo: 'raizCuadrado', n, B, G } };
  }
  function casoPisoEcuacion(r) {
    const p = r.noCero(-5, 6), n = r.ent(-4, 5), ini = n + p, bien = `[${f(ini)}; ${f(ini + 1)}⟩`; if (!n) return null;
    return { pregunta: `¿Qué valores de x cumplen ⌊${xm(p)}⌋ = ${f(n)}?`, datos: [DD.pisoN, DD.intervalo],
      ops: opciones(bien,
        mal('uno', `{${f(ini)}}`, 'TAL-PISO-UNO', `ver que ${f(ini)} cumple`, `también cumplen los que están entre ${f(ini)} y ${f(ini + 1)}`),
        mal('signo', `[${f(n - p)}; ${f(n - p + 1)}⟩`, 'TAL-DESPEJE-SIGNO', 'ver que es un tramo de largo 1', `al pasar el ${f(Math.abs(p))} al otro lado se ${p > 0 ? 'restó, y toca sumar' : 'sumó, y toca restar'}`),
        mal('bordes', `⟨${f(ini)}; ${f(ini + 1)}]`, 'TAL-PISO-BORDES', 'el tramo', `los bordes están al revés: ${f(ini)} sí cumple, y ${f(ini + 1)} ya da ${f(n + 1)}`),
        mal('atras', `[${f(ini - 1)}; ${f(ini)}⟩`, 'TAL-PISO-TECHO', `usar el ${f(ini)} como borde`, `a la izquierda de ${f(ini)} el piso ya es ${f(n - 1)}`)),
      sol: [`El piso es ${f(n)} desde ${f(n)}, con ese número incluido, hasta antes de ${f(n + 1)}.`, `${f(n)} ≤ ${xm(p)} < ${f(n + 1)}`, `${f(ini)} ≤ x < ${f(ini + 1)}`],
      pasos: [P('pide', 'Piden todos los números que cumplen, no uno solo.'), P('regla', `Muchos números tienen el mismo piso: todos los que van desde ${f(n)} hasta antes de ${f(n + 1)}.`, `${f(n)} ≤ ${xm(p)} < ${f(n + 1)}`),
        P('cuentas', `${p > 0 ? `Sumo ${f(p)}` : `Resto ${f(-p)}`} en las tres partes para dejar sola la x.`, `${f(ini)} ≤ x < ${f(ini + 1)}`),
        P('sentido', `Con x = ${f(ini + 0.5)}, lo de adentro vale ${f(n + 0.5)} y su piso es ${f(n)}. Con x = ${f(ini + 1)} ya da ${f(n + 1)}: por eso ese borde queda fuera.`)],
      resp: DO(bien), _v: { tipo: 'pisoEc', p, n } };
  }
  const TIPOS3 = [casoPisoAbs, casoSigno, casoRaizCuadrado, casoPisoEcuacion];
  const EJEMPLOS_3 = [
    ej(1, 'Distancia al 0', '¿Cuánto vale |−7|?', [DD.abs], [['−7 está a 7 unidades del 0. Una distancia no es negativa.', '|−7| = 7']], SA('7')),
    ej(1, 'El piso de un positivo', '¿Cuánto vale ⌊4,8⌋?', [DD.piso], [['4,8 está entre 4 y 5. El 5 ya se pasa; el mayor que no se pasa es 4.', '⌊4,8⌋ = 4']], SA('4')),
    ej(1, 'Solo el signo', '¿Cuánto vale sgn(−12)?', [DD.sgn], [['−12 es negativo. No importa que el número sea grande o pequeño: el signo es −1.', 'sgn(−12) = −1']], SA('−1')),
    ej(1, 'La raíz da uno solo', '¿Cuánto vale √49?', [DD.raizDef], [['7² y (−7)² dan 49, pero la raíz es el que no es negativo.', '√49 = 7']], SA('7')),
    ej(1, 'Los años cumplidos', 'Rosa tiene 16 años y 11 meses. ¿Cuántos años cumplidos tiene?', [DD.piso, 'Un año tiene 12 meses'], [['Tiene más de 16 años y todavía no llega a 17. Se cuentan solo los años completos: el piso.']], SA('16 años'), { figura: OBJ('torta', { numero: '16' }) }),
    ej(2, 'El piso de un negativo', '¿Cuánto vale ⌊−2,3⌋?', [DD.piso], [['−2,3 está entre −3 y −2.', '−3 < −2,3 < −2'], ['−2 es mayor que −2,3: se pasa. El mayor que no se pasa es −3.', '⌊−2,3⌋ = −3']], SA('−3')),
    ej(2, 'Barras y raíz', '¿Cuánto vale |3 − 8| + √16?', [DD.abs, DD.raizDef], [['Primero lo de adentro de las barras.', '|3 − 8| = |−5| = 5'], ['La raíz de 16 es 4.', '5 + 4 = 9']], SA('9')),
    ej(2, 'Signo por piso', '¿Cuánto vale sgn(−4) · ⌊5,9⌋?', [DD.sgn, DD.piso], [['El signo de −4 es −1 y el piso de 5,9 es 5; no se redondea a 6.', 'sgn(−4) = −1', '⌊5,9⌋ = 5'], ['Se multiplica.', '−1 · 5 = −5']], SA('−5')),
    ej(2, 'La raíz de un cuadrado', '¿Cuánto vale √((−6)²)?', [DD.raizDef], [['Primero el cuadrado.', '(−6)² = 36'], ['La raíz no devuelve el −6, sino el que no es negativo.', '√36 = 6']], SA('6')),
    ej(2, 'Un entero y un decimal', '¿Cuánto vale ⌊−4⌋ + ⌊0,7⌋?', [DD.piso], [['−4 ya es entero: su piso es él mismo.', '⌊−4⌋ = −4'], ['0,7 está entre 0 y 1: su piso es 0.', '−4 + 0 = −4']], SA('−4')),
    ej(3, 'Tres partes con signo', '¿Cuánto vale ⌊−3,2⌋ − ⌊2,9⌋ + |−5|?', [DD.piso, DD.abs], [['Cada parte por separado.', '⌊−3,2⌋ = −4', '⌊2,9⌋ = 2', '|−5| = 5'], ['Se juntan.', '−4 − 2 + 5 = −1'],
      ['La **A** quita los decimales de −3,2 y usa −3. La **B** deja −5 sin quitarle el signo. La **C** redondea 2,9 a 3.'], ['La **D** quita todos los signos: 4 + 2 + 5.']], SA('−1'), { alt: ['0', '−11', '−2', '11', '−1'], L: 'E' }),
    ej(3, 'El mismo piso', '¿Qué valores de x cumplen ⌊x⌋ = −2?', [DD.piso, DD.intervalo], [['El −2 cumple. Al avanzar, el piso sigue siendo −2 hasta llegar a −1, que ya no cumple.', '−2 ≤ x < −1'],
      ['La **A** toma el tramo de la izquierda, donde el piso es −3. La **B** se queda con un solo número.'], ['La **D** incluye el −1, cuyo piso es −1. La **E** deja fuera el −2, que sí cumple.']], DO('[−2; −1⟩'), { alt: ['⟨−3; −2]', '{−2}', '[−2; −1⟩', '[−2; −1]', '⟨−2; −1⟩'], L: 'C' }),
    ej(3, 'La cochera', 'Una cochera cobra S/ 2 al entrar y S/ 3 por cada hora completa. ¿Cuánto paga un auto que se queda 2 horas y 50 minutos?', ['La función es y = 2 + 3⌊x⌋, con x en horas', DD.piso], [['Son más de 2 horas y menos de 3: hay 2 horas completas.', '2 + 3 · 2 = 8'],
      ['La **A** cobra 3 horas, como si se redondeara. La **C** olvida los S/ 2 de entrada.'], ['La **D** cobra también los minutos. La **E** cobra los S/ 2 en cada hora: 5 · 2.']], SA('S/ 8'), { alt: ['S/ 11', 'S/ 8', 'S/ 6', 'S/ 10,50', 'S/ 10'], L: 'B' }),
    ej(3, 'La suma de tres signos', 'Si f(x) = sgn(x² − 4), ¿cuánto vale f(1) + f(2) + f(3)?', [DD.sgn], [['Primero lo de adentro, después su signo.', '1² − 4 = −3', '2² − 4 = 0', '3² − 4 = 5'], ['Los signos son −1, 0 y 1.', '−1 + 0 + 1 = 0'],
      ['La **B** suma los números sin tomar su signo: −3 + 0 + 5. La **C** cree que sgn(0) es 1; la **D**, que es −1. La **E** cuenta 1 por cada uno.']], SA('0'), { alt: ['0', '2', '1', '−1', '3'], L: 'A' }),
    ej(3, 'Piso del doble', '¿Qué valores de x cumplen ⌊2x⌋ = 3?', [DD.pisoN, DD.intervalo], [['Lo de adentro va desde 3 hasta antes de 4.', '3 ≤ 2x < 4'], ['Se divide entre 2.', '1,5 ≤ x < 2'],
      ['La **A** olvida dividir entre 2; la **C** multiplica por 2. La **B** se queda con un solo número.'], ['La **E** incluye 1,2, y el doble de 1,2 es 2,4: su piso es 2.']], DO('[1,5; 2⟩'), { alt: ['[3; 4⟩', '{1,5}', '[6; 8⟩', '[1,5; 2⟩', '[1; 2⟩'], L: 'D' }),
  ];
  // «En el mundo» 3: docs.python.org/3/library/stdtypes.html, abierto el 22 dic 2026: con //, «The result is always rounded
  // towards minus infinity … (-1)//2 is -1»; int(x): «truncates, discarding the fractional part». Python es un lenguaje de programación.
  const MUNDO_3 = {
    hecho: 'Python tiene dos maneras de quitar los decimales',
    parrafos: ['Python es uno de los lenguajes con que se escriben programas. Para volver entero un número con decimales tiene dos órdenes distintas. Una se llama int y borra los decimales; la otra, la división //, da el piso del resultado.',
      ['Con números positivos las dos dan lo mismo, pero con negativos no. Su manual lo avisa con este caso:', { linea: ['−1 ÷ 2 = −0,5'] }, 'La orden int da 0, que está a la derecha de −0,5, y la división // da −1, el entero de la izquierda. Un programa que confunde las dos puede fallar por una unidad.']],
    pregunta: { texto: 'En Python se escribe −7 // 2, la división que da el piso. La división exacta es −3,5. ¿Qué responde?',
      opciones: [{ id: 'c', texto: '−4', correcta: true },
        { id: 'trunca', texto: '−3', error: 'TAL-PISO-TRUNCA', siFuera: 'Bien querer quitar los decimales: eso hace la orden int. Pero −3 es mayor que −3,5, y el piso no puede pasarse.' },
        { id: 'exacta', texto: '−3,5', error: 'TAL-PISO-ENTERO', siFuera: 'Bien dividir: −7 entre 2 es −3,5. Pero el piso es siempre un entero, y falta bajar al de la izquierda.' }],
      porque: '−3,5 está entre −4 y −3. El mayor entero que no pasa de −3,5 es −4.' },
    fuente: 'Manual de Python 3, «Built-in Types»: docs.python.org/3/library/stdtypes.html',
    voz: 'Esto pasa de verdad: una unidad de diferencia rompe un programa.',
  };
  const rectaPiso = (min, max, filas, elementos) => ({ min, max, paso: 1, decimales: 0, variable: 'x', variableAlFinal: true, color: 'o', filas, elementos });
  const especiales = {
    id: 'especiales',
    titulo: 'Cuatro funciones especiales',
    pregunta: '¿Qué hacen con cada número las barras, la raíz, el signo y el piso?',
    temas: ['Valor absoluto, raíz cuadrada, signo y máximo entero'],
    pieza: 'ejes',
    aprendizaje: '|x| es la distancia al 0; √x no acepta negativos; sgn(x) dice el signo; ⌊x⌋ es el mayor entero que no pasa de x.',
    actividad: 'Mover un número y ver qué le hace cada función.',
    lee: { tarjetas: [
      { titulo: 'Los años cumplidos', texto: 'Si tienes 17 años y 9 meses, dices que tienes 17: solo cuentas los años completos. Eso hace la función máximo entero, que se escribe ⌊x⌋ y también se llama piso. Da el mayor entero que no pasa de x.', pieza: 'alg-funcion', dibujo: { datos: { objeto: 'torta', numero: '17' }, estado: {} }, ecuacion: EC('⌊17,75⌋ = 17', '⌊17⌋ = 17') },
      { titulo: 'Las barras y la raíz', texto: '|x|, el valor absoluto, es la distancia de x al 0: nunca es negativa. √x es el número que no es negativo y que, al cuadrado, da x. Por eso √x no acepta entradas negativas.', ecuacion: EC('|−3| = 3', '√9 = 3') },
      { titulo: 'La función signo', texto: 'sgn(x) solo dice de qué lado del 0 está x. Da 1 si x es positivo, −1 si es negativo y 0 si x es 0. No le importa si el número es grande o pequeño.', ecuacion: EC('sgn(8) = 1', 'sgn(−8) = −1', 'sgn(0) = 0') },
    ] },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'Elige una función y arrastra el punto a lo largo de la curva. Prueba entradas negativas y con decimales.',
      mision: { texto: 'Consigue la salida 2,5 con una entrada negativa.', logrado: v => v.x < 0 && FAM[v.fam](v.x) === 2.5, bien: 'Listo: las barras quitan el signo, no los decimales.', pista: 'Busca la función que da positivo aunque entre un negativo.' },
      voz: 'Creo que √x se niega a algunas entradas. Compruébalo.',
      leyenda: [{ s: x, t: 'la entrada que mueves' }, { s: y, t: 'la salida: la altura del punto' }],
      controles: [
        { id: 'fam', etiqueta: 'Función', opciones: Object.keys(FAM).map(t => ({ valor: t, texto: t })) },
        { id: 'x', etiqueta: 'x', color: 'c-o', min: -3, max: 3, paso: 0.5, inicio: 2, decimales: 1 },
      ],
      dibujo: v => {
        const g = grafFamilia(v.fam), yy = FAM[v.fam](v.x);
        const pts = Number.isFinite(yy) ? [{ x: v.x, y: yy, color: 'o', rotulo: par(v.x, yy), guias: true }] : [];
        return { datos: ejesBase(-4, 4, -4, 4, { curvas: g.curvas, puntos: [...g.puntos, ...pts] }), estado: {} };
      },
      lectura: v => { const yy = FAM[v.fam](v.x); return Number.isFinite(yy) ? [v.fam === '√x' ? `√${f(v.x, 1)}` : v.fam.replace('x', f(v.x, 1)), Number.isInteger(yy * 100) ? ' = ' : ' ≈ ', SA(f(yy))] : v.fam === '√x' ? [`√x no existe si x = ${f(v.x)}`] : ['⌊x⌋ con x negativo: llega en «Predice»']; },
      minimo: 4,
      // Arrastra el punto a lo ancho: mueve la entrada x. Si no hay salida ahí, la manija queda en el eje.
      arrastres: [{ id: 'entrada', etiqueta: 'entrada x', color: 'c-o',
        donde: v => { const g = lienzo(-4, 4, -4, 4), yy = FAM[v.fam](v.x); return { x: g.X(v.x), y: g.Y(Number.isFinite(yy) ? yy : 0) }; },
        mover: pt => ({ x: lienzo(-4, 4, -4, 4).aX(pt.x) }) }],
    },
    predice: {
      pregunta: ['⌊', x, '⌋ es el mayor entero menor o igual que ', x, '. ¿Cuánto vale ⌊−1,2⌋?'],
      datos: ['⌊1,2⌋ = 1 y ⌊3,9⌋ = 3', '−3 < −2 < −1 < 0'],
      voz: 'Ubica el número en la recta antes de responder.',
      opciones: [
        { id: 'c', texto: '−2', correcta: true },
        { id: 'trunca', texto: '−1', error: 'TAL-PISO-TRUNCA', siFuera: 'Bien quitar los decimales si el número fuera 1,2. Pero −1 está a la derecha de −1,2: es mayor, y el piso no puede pasarse.' },
        { id: 'abs', texto: '1', error: 'AL22', siFuera: 'Bien si fuera 1,2: su piso es 1. Pero el número es negativo, y el piso no quita el signo.' },
        { id: 'redondeo', texto: '−1,2', error: 'TAL-PISO-ENTERO', siFuera: 'Bien ver que −1,2 no se pasa de sí mismo. Pero no es un entero, y el piso siempre lo es.' },
      ],
      dibujo: { datos: rectaPiso(-4, 2, 1, [{ tipo: 'punto', x: -1.2, color: 'o', rotulo: '−1,2' }]), estado: {} },
      pieza: 'recta',
      revelar: { datos: rectaPiso(-4, 2, 1, [{ tipo: 'punto', x: -1.2, color: 'o', rotulo: '−1,2' }, { tipo: 'salto', a: -1.2, b: -2, color: 'i', rotulo: '⌊−1,2⌋ = −2', fila: 1 }]), estado: {} },
      coincide: 'Coincide: el primer entero a la izquierda de −1,2 es −2.',
      noCoincide: 'Revisemos: −1,2 está entre −2 y −1. El −1 se pasa, porque es mayor. El mayor entero que no se pasa es −2.',
    },
    mira: {
      haz: ['Marca los que no se pasan', 'Elige el mayor', 'Compara con −1'],
      pieza: 'recta',
      datos: rectaPiso(-4, 2, 3, [
        { tipo: 'punto', x: -1.2, color: 'o', rotulo: '−1,2' },
        { tipo: 'enteros', a: -4, b: -2, color: 'i', rotulo: 'no se pasan', fila: 1, desde: 1 },
        { tipo: 'punto', x: -2, color: 'i', rotulo: 'el mayor: −2', fila: 2, desde: 2 },
        { tipo: 'punto', x: -1, color: null, abierto: true, rotulo: '−1 se pasa', fila: 3, desde: 3 },
      ]),
      pasos: [
        { estado: { corte: 0 }, texto: 'El número −1,2 está entre dos enteros: −2 a su izquierda y −1 a su derecha.', ecuacion: ['−2 < −1,2 < −1'] },
        { estado: { corte: 1 }, texto: 'Los enteros que no se pasan de −1,2 son los de la izquierda: −2, −3, −4 y los que siguen.' },
        { estado: { corte: 2 }, texto: 'El mayor de ellos es el más cercano: −2. Ese es el piso.', ecuacion: ['⌊−1,2⌋ = −2'] },
        { estado: { corte: 3 }, texto: 'Quitar los decimales da −1, que es mayor que −1,2. Con positivos funciona porque el entero de la izquierda también es el que queda al borrar los decimales; con negativos, no.', ecuacion: ['−1 > −1,2'] },
      ],
    },
    regla: {
      texto: '|x| es la distancia al 0. √x solo acepta x de 0 o más y nunca da un negativo. sgn(x) da −1 con negativos, 0 con el 0 y 1 con positivos. ⌊x⌋ es el mayor entero que no pasa de x: en la recta, el entero de su izquierda, o el mismo x si ya es entero.',
      ecuacion: EC('⌊x⌋ = n  si  n ≤ x < n + 1', '⌊−2,6⌋ = −3', '−3 ≤ −2,6 < −2'),
      condicion: 'n es un entero. Si x es positivo, el piso coincide con borrar los decimales; si x es negativo y tiene decimales, queda un entero más a la izquierda.',
      voz: 'El piso siempre baja: nunca redondea.',
      dibujo: { pieza: 'recta', datos: rectaPiso(-5, 1, 1, [{ tipo: 'punto', x: -2.6, color: 'o', rotulo: '−2,6' }, { tipo: 'salto', a: -2.6, b: -3, color: 'i', rotulo: '⌊−2,6⌋ = −3', fila: 1 }]), estado: {} },
    },
    mundo: MUNDO_3,
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'recta', voz: 'Con negativos, mira el entero de la izquierda.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: función compuesta (los dos pasos del mercado) ----------
  // Cambia: x y el orden · Permanece: f y g · Progresa: la tabla con los dos órdenes · Se reserva: la x que g acepta y f
  // rechaza (la predicción) · Debe verse: el mismo x da otra salida si se cambia el orden. Sin arrastre: elegir el orden es
  // una decisión, no un gesto sobre la figura.
  const COMP = { f: v => v + 2, g: v => v * v };
  const raizMenos4 = v => (v - 4 >= 0 ? Math.sqrt(v - 4) : NaN);
  const tablaRaiz = (corte0 = 0) => ({
    columnas: ['x', 'g(x) = x − 4', 'f(g(x)) = √(x − 4)'], colorCol: ['o', 'f', 'i'],
    filas: [2, 4, 8].map(v => [{ t: f(v), color: 'o' }, { t: f(v - 4), desde: corte0, color: 'f' }, Number.isFinite(raizMenos4(v)) ? { t: f(raizMenos4(v)), desde: corte0 + 1, color: 'i', fuerte: true } : { t: 'no existe', desde: corte0 + 1, fuerte: true }]),
    alt: 'Tabla de f(g(x)) = √(x − 4) para x = 2, 4 y 8',
  });
  const linTxt = (m, b) => poli([m, b]);
  function casoComponer(r) {
    const fg = r.variante % 2 === 0, m = r.uno([2, 3, -2]), p = r.noCero(-5, 6), q = r.noCero(-4, 5), A = r.noCero(-3, 3), F = v => m * v + p, G = v => v * v + q, V = fg ? F(G(A)) : G(F(A));
    const nom = fg ? '(f∘g)' : '(g∘f)', nom2 = fg ? '(g∘f)' : '(f∘g)', med = fg ? G(A) : F(A), [n1, n2] = fg ? ['g', 'f'] : ['f', 'g'];
    return { pregunta: `Con f(x) = ${linTxt(m, p)} y g(x) = x² ${signo(q)}, ¿cuánto vale ${nom}(${f(A)})?`, datos: [DD.comp],
      ops: opciones(f(V),
        mal('orden', f(fg ? G(F(A)) : F(G(A))), 'TAL-COMP-ORDEN', 'encadenar las dos funciones', `se empezó por ${n2}, y eso es ${nom2}`),
        mal('producto', f(F(A) * G(A)), 'TAL-COMP-PROD', `hallar f(${f(A)}) = ${f(F(A))} y g(${f(A)}) = ${f(G(A))}`, 'componer no es multiplicar las dos salidas'),
        mal('suma', f(F(A) + G(A)), 'TAL-COMP-SUMA', `hallar f(${f(A)}) = ${f(F(A))} y g(${f(A)}) = ${f(G(A))}`, 'componer no es sumar las dos salidas'),
        mal('medio', f(med), 'TAL-COMP-MEDIO', `empezar por ${n1}`, `falta pasar ese resultado por ${n2}`)),
      sol: [`Primero actúa ${n1}, la de adentro; su salida entra en ${n2}.`, `${n1}(${f(A)}) = ${f(med)}`, `${n2}(${f(med)}) = ${f(V)}`],
      pasos: [P('pide', `Piden la salida de la composición cuando entra ${f(A)}.`), P('regla', `Se empieza por la función que está pegada a la x, aunque se escriba después: aquí, ${n1}.`, `${nom}(${f(A)}) = ${n2}(${n1}(${f(A)}))`),
        P('cuentas', `Primer paso: ${f(A)} entra en ${n1}.`, `${n1}(${f(A)}) = ${f(med)}`), P('cuentas', `Segundo paso: ${f(med)} entra en ${n2}.`, `${n2}(${f(med)}) = ${f(V)}`),
        P('sentido', `En el otro orden saldría ${f(fg ? G(F(A)) : F(G(A)))}: el orden importa.`)],
      dib: { pieza: 'alg-funcion', datos: { objeto: 'cadena', entra: f(A), uno: n1, medio: f(med), dos: n2, sale: f(V) }, estado: {} },
      resp: SA(f(V)), _v: { tipo: 'componer', fg, m, p, q, A } };
  }
  function casoOperar(r) {
    const op = ['+', '−', '·'][r.variante % 3], m = r.ent(2, 4), p = r.noCero(-5, 6), q = r.noCero(-4, 5), A = r.noCero(-3, 4), a = m * A + p, b = A * A + q, V = op === '+' ? a + b : op === '−' ? a - b : a * b; if (!a || !b) return null;
    const O = { '+': a + b, '−': a - b, '·': a * b }, dice = { '+': 'sumaron', '−': 'restaron', '·': 'multiplicaron' }, manda = { '+': 'una suma', '−': 'una resta', '·': 'un producto' };
    return { pregunta: `Con f(x) = ${linTxt(m, p)} y g(x) = x² ${signo(q)}, ¿cuánto vale (f ${op} g)(${f(A)})?`, datos: [DD.oper],
      ops: opciones(f(V), ...['+', '−', '·'].filter(o => o !== op).map((o, i) => mal(`op${i}`, f(O[o]), 'TAL-OPERACION', `hallar las salidas ${f(a)} y ${f(b)}`, `se ${dice[o]}, y se pide ${manda[op]}`)),
        mal('comp', f(m * b + p), 'TAL-COMP-ORDEN', `hallar g(${f(A)}) = ${f(b)}`, `ese ${f(b)} no entra en f: las dos funciones reciben el mismo ${f(A)}`),
        op === '−' ? mal('reves', f(b - a), 'TAL-RESTA-ORDEN', `hallar las salidas ${f(a)} y ${f(b)}`, 'se restó al revés: va f menos g') : null),
      sol: ['Se evalúan las dos en la misma x y se operan las salidas.', `f(${f(A)}) = ${f(a)}`, `g(${f(A)}) = ${f(b)}`, `${f(a)} ${op} ${pz(b)} = ${f(V)}`],
      pasos: [P('pide', `Piden ${manda[op]} de dos salidas, las de f y g en ${f(A)}.`), P('regla', 'Aquí no hay cadena: las dos funciones reciben la misma entrada, y al final se operan las salidas.'),
        P('cuentas', `Evalúo f en ${f(A)}.`, `f(${f(A)}) = ${f(m)} · ${pz(A)} ${signo(p)} = ${f(a)}`), P('cuentas', `Evalúo g en ${f(A)}.`, `g(${f(A)}) = ${pz(A)}² ${signo(q)} = ${f(b)}`),
        P('cuentas', 'Opero las salidas, en el orden que piden.', `${f(a)} ${op} ${pz(b)} = ${f(V)}`)],
      resp: SA(f(V)), _v: { tipo: 'operar', op, m, p, q, A } };
  }
  function casoRegla(r) {
    const fg = r.variante % 2 === 0, m = r.uno([2, 3, 4, 5]), p = r.noCero(-6, 7), n = r.uno([2, 3, -2, -1]), q = r.noCero(-5, 5), [M, B, M2, B2] = fg ? [m, p, n, q] : [n, q, m, p];
    const nom = fg ? '(f∘g)' : '(g∘f)', nom2 = fg ? '(g∘f)' : '(f∘g)', [n1, n2] = fg ? ['g', 'f'] : ['f', 'g'];
    return { pregunta: `Con f(x) = ${linTxt(m, p)} y g(x) = ${linTxt(n, q)}, ¿cuál es la regla de ${nom}(x)?`, datos: [DD.comp],
      ops: opciones(linTxt(M * M2, M * B2 + B),
        mal('orden', linTxt(M * M2, M2 * B + B2), 'TAL-COMP-ORDEN', 'encadenar las dos reglas', `eso es ${nom2}, el otro orden`),
        mal('reparte', linTxt(M * M2, B2 + B), 'TAL-DISTRIBUTIVA', `poner ${linTxt(M2, B2)} en el lugar de x`, `el ${f(M)} multiplica a todo el paréntesis, y solo multiplicó a la x`),
        mal('suma', linTxt(M + M2, B + B2), 'TAL-COMP-SUMA', 'usar las dos reglas', 'se sumaron, y componer es meter una dentro de la otra'),
        mal('sin-b', linTxt(M * M2, M * B2), 'TAL-COMP-PIERDE', `multiplicar ${f(M)} por todo el paréntesis`, `falta el ${signo(B)} del final`)),
      sol: [`En ${n2} se pone ${linTxt(M2, B2)} en el lugar de x.`, `${f(M)}(${linTxt(M2, B2)}) ${signo(B)}`.replace(/^1\(/, '(').replace(/^−1\(/, '−('), linTxt(M * M2, M * B2 + B)],
      pasos: [P('pide', `Piden una regla con x, no un número.`), P('regla', `${n1} actúa primero. Su regla completa entra en ${n2}, en el lugar de la x y entre paréntesis.`, `${nom}(x) = ${n2}(${linTxt(M2, B2)})`),
        P('cuentas', `Escribo la regla de ${n2} con ese paréntesis.`, `${f(M)}(${linTxt(M2, B2)}) ${signo(B)}`.replace(/^1\(/, '(').replace(/^−1\(/, '−(')), P('cuentas', 'Quito el paréntesis y junto los números sueltos.', `${linTxt(M * M2, M * B2)} ${signo(B)} = ${linTxt(M * M2, M * B2 + B)}`),
        P('sentido', `Prueba con x = 1: ${n1}(1) = ${f(M2 + B2)} y ${n2}(${f(M2 + B2)}) = ${f(M * (M2 + B2) + B)}, lo mismo que da la regla.`)],
      resp: SA(linTxt(M * M2, M * B2 + B)), _v: { tipo: 'regla', M, B, M2, B2 } };
  }
  function casoDominioComp(r) {
    const der = r.variante % 2 === 1, s = r.ent(1, 5), c = r.noCero(-6, 7), G = der ? `${f(c)} − x` : xm(c), b = der ? c - s : c + s; if (c === s || !b) return null;
    const bien = der ? `⟨−∞; ${f(b)}]` : `[${f(b)}; +∞⟩`, malo = der ? c + s : c - s;
    return { pregunta: `Con f(x) = √(x − ${s}) y g(x) = ${G}, ¿cuál es el dominio de f∘g?`, datos: [DD.comp, DD.raiz, DD.intervalo],
      ops: opciones(bien,
        mal('solo-f', `[${f(s)}; +∞⟩`, 'TAL-COMP-DOM', 'mirar la raíz', 'ese es el dominio de f sola: lo que entra en la raíz no es x, sino g(x)'),
        mal('solo-g', 'ℝ', 'TAL-COMP-DOM', 'ver que g acepta cualquier número', 'la salida de g todavía tiene que entrar en f'),
        mal('signo', der ? `⟨−∞; ${f(malo)}]` : `[${f(malo)}; +∞⟩`, 'TAL-DESPEJE-SIGNO', `pedir g(x) − ${s} ≥ 0`, `al despejar, el ${s} pasó con el signo cambiado`),
        mal('vuelta', der ? `[${f(b)}; +∞⟩` : `⟨−∞; ${f(b)}]`, 'TAL-RANGO-SENTIDO', `el borde ${f(b)}`, 'se tomó el lado donde la raíz recibe un negativo')),
      sol: [`Lo que sale de g tiene que servirle a f: ${s} o más.`, `${G} ≥ ${s}`, der ? `x ≤ ${f(b)}` : `x ≥ ${f(b)}`],
      pasos: [P('pide', 'Piden las x con las que se puede hacer toda la cadena.'), P('datos', `g acepta cualquier número. f solo acepta números desde ${s}, porque lleva una raíz.`), P('regla', 'Lo que entra en f no es x, sino g(x). Esa salida tiene que estar en el dominio de f.', `${G} ≥ ${s}`),
        P('cuentas', 'Despejo x.', der ? `x ≤ ${f(b)}` : `x ≥ ${f(b)}`), P('sentido', `Con x = ${f(b)}, g da ${s} y f da √0 = 0: el borde entra.`)],
      resp: DO(bien), _v: { tipo: 'dominioComp', s, c, der } };
  }
  const TIPOS4 = [casoComponer, casoOperar, casoRegla, casoDominioComp];
  const EJEMPLOS_4 = [
    ej(1, 'Primero la de adentro', 'Con f(x) = x + 5 y g(x) = 3x, ¿cuánto vale (f∘g)(2)?', [DD.comp], [['Primero g, después f.', 'g(2) = 6', 'f(6) = 11']], SA('11')),
    ej(1, 'El otro orden', 'Con f(x) = x + 5 y g(x) = 3x, ¿cuánto vale (g∘f)(2)?', [DD.comp], [['Ahora f va primero. Con las mismas funciones, sale otro número.', 'f(2) = 7', 'g(7) = 21']], SA('21')),
    ej(1, 'Sumar dos funciones', 'Con f(x) = 2x y g(x) = x², ¿cuánto vale (f + g)(1)?', [DD.oper], [['Las dos reciben el 1, y se suman las salidas.', 'f(1) = 2', 'g(1) = 1', '2 + 1 = 3']], SA('3')),
    ej(1, 'Papas y mototaxi', 'La papa está a S/ 4 el kilo y el mototaxi de regreso cuesta S/ 2. ¿Cuánto se gasta en total al comprar 5 kg?', ['g(x) = 4x da el precio de x kilos', 'f(x) = x + 2 suma el mototaxi'], [['Los kilos entran en g; los soles que salen entran en f.', 'g(5) = 20', 'f(20) = 22']], SA('S/ 22'), { figura: OBJ('cadena', { entra: '5 kg', uno: 'g: · 4', medio: '', dos: 'f: + 2', sale: '?' }) }),
    ej(1, 'Multiplicar dos funciones', 'Con f(x) = x − 1 y g(x) = x + 2, ¿cuánto vale (f · g)(3)?', [DD.oper], [['Se evalúan las dos en 3 y se multiplican las salidas.', 'f(3) = 2', 'g(3) = 5', '2 · 5 = 10']], SA('10')),
    ej(2, 'Un negativo en medio', 'Con f(x) = x² y g(x) = x − 4, ¿cuánto vale (f∘g)(1)?', [DD.comp], [['g da un negativo, y así entra en f.', 'g(1) = 1 − 4 = −3'], ['El cuadrado es de todo el −3.', 'f(−3) = (−3)² = 9']], SA('9')),
    ej(2, 'La regla de la composición', 'Con f(x) = 2x + 1 y g(x) = x − 3, ¿cuál es la regla de (f∘g)(x)?', [DD.comp], [['La regla de g entra en f, en el lugar de la x.', 'f(x − 3) = 2(x − 3) + 1'], ['Se quita el paréntesis y se juntan los números.', '2x − 6 + 1 = 2x − 5']], SA('2x − 5')),
    ej(2, 'Dominio de una composición', 'Con f(x) = √(x) y g(x) = 2x − 6, ¿cuál es el dominio de f∘g?', [DD.comp, DD.raiz], [['La salida de g entra en la raíz: tiene que ser 0 o más.', '2x − 6 ≥ 0'], ['Se despeja.', '2x ≥ 6', 'x ≥ 3']], DO('[3; +∞⟩')),
    ej(2, 'Dividir dos funciones', 'Con f(x) = x y g(x) = x − 7, ¿cuál es el dominio de f entre g?', [DD.cero], [['Las dos aceptan cualquier real, pero la salida de g va abajo.', 'y = {x|x − 7}'], ['Se quita la x que vuelve 0 el divisor.', 'x − 7 = 0', 'x = 7']], DO('ℝ − {7}')),
    ej(2, 'Una función consigo misma', 'Con f(x) = 3x − 1, ¿cuánto vale f(f(2))?', [DD.valor], [['El 2 pasa por f.', 'f(2) = 3 · 2 − 1 = 5'], ['Lo que sale vuelve a entrar.', 'f(5) = 3 · 5 − 1 = 14']], SA('14')),
    ej(3, 'La diferencia entre los dos órdenes', 'Con f(x) = 2x + 3 y g(x) = x² − 1, ¿cuánto vale (f∘g)(2) − (g∘f)(2)?', [DD.comp], [['En el primero actúa g; en el segundo, f.', 'f(g(2)) = f(3) = 9', 'g(f(2)) = g(7) = 48'], ['Se resta.', '9 − 48 = −39'],
      ['La **A** resta al revés. La **B** cree que el orden no importa. La **C** suma: 9 + 48.'], ['La **E** usa f(2) · g(2) = 21 en lugar de la segunda composición: 9 − 21.']], SA('−39'), { alt: ['39', '0', '57', '−39', '−12'], L: 'D' }),
    ej(3, 'Hallar un número de la regla', 'Con f(x) = 3x + a y g(x) = x + 2, se sabe que (f∘g)(1) = 14. ¿Cuánto vale a?', [DD.comp], [['g(1) da 3, y ese 3 entra en f.', 'f(3) = 9 + a'], ['Se iguala a 14.', '9 + a = 14', 'a = 5'],
      ['La **A** olvida g: 3 · 1 + a = 14. La **C** es 3 · 3, lo que da f sin sumar a.'], ['La **D** resta al revés: 9 − 14. La **E** suma: 9 + 14.']], PC('5'), { alt: ['11', '5', '9', '−5', '23'], L: 'B' }),
    ej(3, 'El taller de polos', 'En x horas, un taller cose g(x) = 8x polos. Coser x polos cuesta f(x) = 5x + 20 soles. ¿Cuánto cuesta lo que se cose en 3 horas?', [DD.comp], [['Las horas dan polos y los polos dan soles.', 'g(3) = 24', 'f(24) = 5 · 24 + 20 = 140'],
      ['La **A** mete las horas en f, como si fueran polos. La **B** se queda en los polos.'], ['La **C** cambia el orden: g(f(3)) = 8 · 35. La **D** suma 24 + 20 y olvida multiplicar por 5.']], SA('S/ 140'), { alt: ['S/ 35', 'S/ 24', 'S/ 280', 'S/ 44', 'S/ 140'], L: 'E', figura: OBJ('cadena', { entra: '3 h', uno: 'g: · 8', medio: '', dos: 'f', sale: '?' }) }),
    ej(3, 'Un dominio con dos bordes', 'Con f(x) = √(x) y g(x) = 9 − x², ¿cuál es el dominio de f∘g?', [DD.comp, DD.raiz], [['La salida de g tiene que ser 0 o más.', '9 − x² ≥ 0', 'x² ≤ 9'], ['El cuadrado no pasa de 9 entre −3 y 3; en los bordes vale 9, y √0 existe.', '−3 ≤ x ≤ 3'],
      ['La **A** es el dominio de f sola; la **B**, el de g sola.'], ['La **D** olvida los negativos lejanos: con x = −4, g da −7. La **E** deja fuera los bordes, que sí entran.']], DO('[−3; 3]'), { alt: ['[0; +∞⟩', 'ℝ', '[−3; 3]', '⟨−∞; 3]', '⟨−3; 3⟩'], L: 'C' }),
    ej(3, 'La función que faltaba', 'Se sabe que f(x) = 2x + 5 y que (f∘g)(x) = 6x + 1. ¿Cuál es la regla de g(x)?', [DD.comp], [['g(x) entra en f, en el lugar de la x.', '2 · g(x) + 5 = 6x + 1'], ['Se resta 5 y se divide todo entre 2.', '2 · g(x) = 6x − 4', 'g(x) = 3x − 2'],
      ['La **B** suma 5 en vez de restarlo. La **C** resta las dos reglas.'], ['La **D** mete 6x + 1 en f. La **E** olvida dividir entre 2.']], SA('3x − 2'), { alt: ['3x − 2', '3x + 3', '4x − 4', '12x + 7', '6x − 4'], L: 'A' }),
  ];
  // «En el mundo» 4: NIST (EE. UU.), Special Publication 811, apéndice B.8, abierto el 22 dic 2026: t/°C = (t/°F − 32)/1,8;
  // T/K = t/°C + 273,15; T/K = (t/°F + 459,67)/1,8. 212 °F → 100 °C → 373,15 K; 50 °F → 10 °C → 283,15 K; al revés, (50 + 273,15 − 32)/1,8 = 161,75.
  const MUNDO_4 = {
    hecho: 'Del Fahrenheit al kelvin se llega en dos pasos',
    parrafos: ['Un horno importado puede marcar la temperatura en grados Fahrenheit (°F), pero en ciencia se usa el kelvin (K). El instituto de medidas de Estados Unidos da dos funciones que se encadenan: la primera pasa de °F a °C y la segunda, de °C a K.',
      ['Para 212 °F, primero se resta 32 y se divide entre 1,8:', { linea: ['(212 − 32) ÷ 1,8 = 100'] }, 'Son 100 °C. Ese resultado entra en la segunda función, que suma 273,15:', { linea: ['100 + 273,15 = 373,15'] }]],
    pregunta: { texto: 'Un termómetro marca 50 °F. ¿Cuántos kelvin son?',
      opciones: [{ id: 'c', texto: '283,15 K', correcta: true },
        { id: 'medio', texto: '10\u00a0K', error: 'TAL-COMP-MEDIO', siFuera: 'Bien el primer paso: (50 − 32) entre 1,8 es 10. Pero esos son grados Celsius; falta la segunda función, que suma 273,15.' },
        { id: 'orden', texto: '161,75\u00a0K', error: 'TAL-COMP-ORDEN', siFuera: 'Bien usar las dos funciones. Pero en el otro orden: sumar 273,15 a los 50\u00a0°F mezcla escalas. Primero se pasa a Celsius.' }],
      porque: 'Primero, (50 − 32) entre 1,8 da 10\u00a0°C. Después, 10 + 273,15 da 283,15\u00a0K. El orden no se puede cambiar.' },
    fuente: 'NIST (EE. UU.), Special Publication 811, apéndice B.8: nist.gov/pml/special-publication-811',
    voz: 'Esto pasa de verdad: la salida de una fórmula entra en otra.',
  };
  const composicion = {
    id: 'composicion',
    titulo: 'Función compuesta',
    pregunta: '¿Qué pasa cuando la salida de una función entra en otra?',
    temas: ['Operaciones y composición de funciones'],
    pieza: 'alg-tabla',
    aprendizaje: 'En (f∘g)(x) = f(g(x)) primero actúa g; el orden importa, y la salida de g tiene que servirle a f.',
    actividad: 'Pasar un número por dos funciones, en los dos órdenes.',
    lee: { tarjetas: [
      { titulo: 'Dos pasos en el mercado', texto: 'Compras 3 kg de papa a S/ 4 el kilo: el primer paso convierte los kilos en soles. El segundo suma S/ 2 del mototaxi. Lo que sale del primer paso entra en el segundo. Eso es componer dos funciones.', pieza: 'alg-funcion', dibujo: { datos: { objeto: 'cadena', entra: '3 kg', uno: 'g: · 4', medio: 'S/ 12', dos: 'f: + 2', sale: 'S/ 14' }, estado: {} } },
      { titulo: 'Cómo se escribe', texto: '(f∘g)(x) se lee «f compuesta con g, en x». Significa f(g(x)): la x entra primero en g, que está pegada a ella, y lo que sale entra en f.', ecuacion: EC('(f∘g)(x) = f(g(x))') },
      { titulo: 'Operar no es componer', texto: 'Dos funciones también se suman, se restan, se multiplican o se dividen. Ahí no hay cadena: las dos reciben la misma x, y al final se operan las dos salidas.', ecuacion: EC('(f + g)(x) = f(x) + g(x)') },
    ] },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'Con f(x) = x + 2 y g(x) = x², elige x y el orden. La tabla muestra qué sale en cada paso.',
      mision: { texto: 'Con el orden f∘g, consigue que salga 11.', logrado: v => v.orden === 'f∘g' && COMP.f(COMP.g(v.x)) === 11, bien: 'Listo: g dio 9 y f le sumó 2. Mira qué sale en el otro orden.', pista: '¿Qué número, después de sumarle 2, da 11?' },
      voz: 'Compara las dos salidas con la misma x.',
      leyenda: [{ s: x, t: 'el número que entra' }, { s: VI('primero'), t: 'lo que sale del primer paso' }, { s: SA('después'), t: 'lo que sale al final' }],
      controles: [
        { id: 'x', etiqueta: 'x', color: 'c-o', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
        { id: 'orden', etiqueta: 'Orden', opciones: [{ valor: 'f∘g', texto: 'f∘g' }, { valor: 'g∘f', texto: 'g∘f' }] },
      ],
      dibujo: v => {
        const g1 = COMP.g(v.x), f1 = COMP.f(v.x);
        return { datos: {
          columnas: ['orden', 'primero', 'después'], colorCol: [null, 'f', 'i'],
          filas: [['f∘g', { t: `g(${f(v.x)}) = ${f(g1)}`, color: 'f' }, { t: `f(${f(g1)}) = ${f(COMP.f(g1))}`, color: 'i', fuerte: true }], ['g∘f', { t: `f(${f(v.x)}) = ${f(f1)}`, color: 'f' }, { t: `g(${f(f1)}) = ${f(COMP.g(f1))}`, color: 'i', fuerte: true }]],
          resaltes: [{ f: v.orden === 'f∘g' ? 0 : 1, c: 0, ancho: 3, color: 'o' }],
          alt: `Con x = ${f(v.x)}: f(g(x)) = ${f(COMP.f(g1))} y g(f(x)) = ${f(COMP.g(f1))}`,
        }, estado: {} };
      },
      lectura: v => { const out = v.orden === 'f∘g' ? COMP.f(COMP.g(v.x)) : COMP.g(COMP.f(v.x)); return [`(${v.orden})(`, EN(f(v.x)), ') = ', SA(f(out))]; },
      minimo: 3,
    },
    predice: {
      pregunta: ['Ahora f(', x, ') = √', x, ' y g(', x, ') = ', x, ' − 4. ¿Cuál es el dominio de f∘g?'],
      datos: ['√0 = 0', '√(−2) no existe en los reales', DD.intervalo],
      voz: 'Sigue el camino de x = 2, paso por paso.',
      opciones: [
        { id: 'c', texto: '[4; +∞⟩', correcta: true },
        { id: 'domf', texto: '[0; +∞⟩', error: 'TAL-COMP-DOM', siFuera: 'Bien ver que √x pide 0 o más. Pero en la raíz no entra x, sino x − 4. Con x = 2, g da −2, y f no lo acepta.' },
        { id: 'domg', texto: 'ℝ', error: 'TAL-COMP-DOM', siFuera: 'Bien ver que g acepta cualquier número. Pero lo que sale de g tiene que entrar en f, y f no acepta negativos.' },
        { id: 'abierto', texto: '⟨4; +∞⟩', error: 'TAL-BORDE', siFuera: 'Bien el 4 como borde. Pero con x = 4, g da 0 y f da √0 = 0, que sí existe: el 4 entra.' },
      ],
      dibujo: { datos: tablaRaiz(1), estado: { corte: 0 } },
      revelar: { datos: tablaRaiz(0), estado: { corte: 2 } },
      coincide: 'Coincide: lo que sale de g tiene que ser 0 o más, y eso pasa desde x = 4.',
      noCoincide: 'Revisemos: en la raíz entra x − 4, que tiene que ser 0 o más. Eso pasa desde x = 4, con el 4 incluido.',
    },
    mira: {
      haz: ['Pasa la salida por f', 'Prueba con x = 2', 'Halla el dominio'],
      datos: Object.assign(tablaRaiz(1), { resaltes: [{ f: 0, c: 0, ancho: 3, color: null, desde: 3 }] }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Primero x entra en g, que le resta 4. Cualquier número sirve en este paso.', ecuacion: EC('g(x) = x − 4') },
        { estado: { corte: 2 }, texto: 'Lo que sale de g entra en f, que saca la raíz. Con x = 8 sale √4 = 2.', ecuacion: EC('f(g(x)) = √(x − 4)') },
        { estado: { corte: 3 }, texto: 'Con x = 2, g da −2. Ese número existe, pero f no lo acepta: la cadena se corta ahí.', ecuacion: ['g(2) = 2 − 4 = −2'] },
        { estado: { corte: 3 }, texto: 'Para que la cadena llegue al final, la salida de g tiene que ser 0 o más.', ecuacion: EC('x − 4 ≥ 0', 'x ≥ 4') },
      ],
    },
    regla: {
      texto: 'En f(g(x)) primero actúa g, y su salida entra en f. El orden importa: f∘g y g∘f casi siempre dan salidas distintas. Por eso, además de que x le sirva a g, la salida g(x) tiene que servirle a f. En f + g o f · g no hay cadena: las dos reciben la misma x.',
      ecuacion: EC('(f∘g)(x) = f(g(x))', 'con f(x) = √(x) y g(x) = x − 3', 'f(g(7)) = f(4) = 2'),
      condicion: 'x está en el dominio de g y g(x) está en el de f; si falla una de las dos, la composición no existe en esa x. Para dividir f entre g, además g(x) no puede ser 0.',
      voz: 'Empieza por la que está pegada a la x.',
      dibujo: { pieza: 'alg-funcion', datos: { objeto: 'cadena', entra: '7', uno: 'g: − 3', medio: '4', dos: 'f: raíz', sale: '2' }, estado: {} },
    },
    mundo: MUNDO_4,
    resuelve: { pieza: 'alg-funcion', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'alg-funcion', voz: '¿Hay cadena, o las dos reciben la misma x?', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: mover y voltear gráficas (el papel de calco) ----------
  // Cambia: k y el reflejo · Permanece: la curva base √x (discontinua, en tinta) · Progresa: el punto que empieza en (4; 2),
  // que se arrastra a lo alto · Se reserva: el corrimiento a lo ancho (la predicción; también está en el laboratorio) · Debe
  // verse: qué eje hace de espejo.
  const BASE = xx => (xx >= 0 ? Math.sqrt(xx) : NaN);
  const REFL = { 'f(x)': (g, xx) => g(xx), '−f(x)': (g, xx) => -g(xx), 'f(−x)': (g, xx) => g(-xx) };
  const BASE3 = { v: { e: (H) => (H ? `(${xm(H)})²` : 'x²'), fn: xx => xx * xx, pto: 'el vértice', de: 'la parábola y = x²' }, a: { e: H => `|${xm(H)}|`, fn: Math.abs, pto: 'el vértice', de: 'la gráfica de y = |x|' }, r: { e: H => `√(${xm(H)})`, fn: BASE, pto: 'el inicio', de: 'la curva y = √(x)' } };
  const lados = (H, K) => `${f(Math.abs(H))} a la ${H > 0 ? 'derecha' : 'izquierda'} y ${f(Math.abs(K))} hacia ${K > 0 ? 'arriba' : 'abajo'}`;
  function casoAncla(r) {
    const b = BASE3['var'[r.variante % 3]], H = r.noCero(-5, 5), K = r.noCero(-4, 5), neg = r.variante >= 3 ? -1 : 1; if (Math.abs(H) === Math.abs(K) || (b === BASE3.r && H === 2 && K === 1)) return null;
    const e = `${neg < 0 ? '−' : ''}${b.e(H)} ${signo(K)}`;
    return { pregunta: `¿En qué punto está ${b.pto} de la gráfica de y = ${e}?`, datos: [DD.mover, DD.anclas],
      ops: opciones(par(H, K),
        mal('izq', par(-H, K), 'AL28', `leer el ${signo(K)} de afuera`, `lo de adentro vale 0 en x = ${f(H)}, no en x = ${f(-H)}`),
        mal('abajo', par(H, -K), 'TAL-K-SIGNO', `lo de adentro: vale 0 en x = ${f(H)}`, `el ${signo(K)} de afuera ${K > 0 ? 'sube' : 'baja'} la curva, y se tomó al revés`),
        mal('cruce', par(K, H), 'TAL-HK-CRUCE', 'encontrar los dos números', 'están cambiados de lugar: el de adentro mueve a lo ancho y el de afuera, a lo alto'),
        mal('ambos', par(-H, -K), 'AL28', 'encontrar los dos números', 'los dos quedaron con el signo cambiado')),
      sol: [`Lo de adentro vale 0 en x = ${f(H)}; ahí la altura es ${f(K)}.${neg < 0 ? ' El signo de adelante voltea la curva, pero no mueve ese punto de lugar.' : ''}`, `${xm(H)} = 0`, `x = ${f(H)}`],
      dib: FIG(xx => neg * b.fn(xx - H) + K, [-8, 8, -8, 8], [{ x: H, y: K, rotulo: par(H, K), guias: true }]),
      pasos: [P('pide', `Piden dónde queda ${b.pto} después de mover ${b.de}.`), P('regla', 'Ese punto estaba en (0; 0), donde lo de adentro vale 0. Busco dónde vale 0 ahora.', `${xm(H)} = 0`, `x = ${f(H)}`),
        P('cuentas', `En esa x, la parte movida vale 0 y queda solo el número de afuera.`, `y = 0 ${signo(K)} = ${f(K)}`),
        P('sentido', `La gráfica se movió ${lados(H, K)}.${neg < 0 ? ' El menos de adelante la volteó hacia abajo sin mover ese punto.' : ''}`)],
      resp: PC(par(H, K)), _v: { tipo: 'ancla', b: 'var'[r.variante % 3], H, K, neg } };
  }
  function casoReflejo(r) {
    const p = r.noCero(-6, 6), q = r.noCero(-6, 7), cual = r.variante % 2 ? 'f(−x)' : '−f(x)', eje = cual === '−f(x)' ? 'x' : 'y', bien = cual === '−f(x)' ? [p, -q] : [-p, q], mal2 = cual === '−f(x)' ? [-p, q] : [p, -q]; if (Math.abs(p) === Math.abs(q)) return null;
    return { pregunta: `El punto ${par(p, q)} está en la gráfica de y = f(x). ¿A qué punto pasa en la gráfica de y = ${cual}?`, datos: [DD.voltear],
      ops: opciones(par(...bien),
        mal('otro', par(...mal2), eje === 'x' ? 'TAL-REFLEJO-Y' : 'TAL-REFLEJO-X', 'cambiar un solo signo', `el menos está ${eje === 'x' ? 'afuera: cambia la salida, y se cambió la entrada' : 'adentro: cambia la entrada, y se cambió la salida'}`),
        mal('ambos', par(-p, -q), 'TAL-REFLEJO-AMBOS', 'cambiar signos', 'hay un solo menos y se cambiaron los dos números'),
        mal('igual', par(p, q), 'TAL-REFLEJO-NADA', 'partir de ese punto', 'el signo menos sí lo mueve, y se dejó donde estaba'),
        mal('cruce', par(q, p), 'TAL-XY-CRUCE', 'usar los dos números', 'voltear no los cambia de lugar')),
      sol: [eje === 'x' ? 'El menos está afuera: cambia el signo de la salida.' : 'El menos está adentro: cambia el signo de la entrada.', `${par(p, q)}  →  ${par(...bien)}`],
      dib: FIG(null, [-8, 8, -8, 8], [{ x: p, y: q, abierto: true, rotulo: par(p, q) }, { x: bien[0], y: bien[1], rotulo: par(...bien) }]),
      pasos: [P('pide', 'Piden a dónde va un punto cuando se voltea la gráfica.'), P('datos', `Que ${par(p, q)} esté en la gráfica dice que f(${f(p)}) = ${f(q)}.`),
        P('regla', eje === 'x' ? 'En −f(x) la entrada es la misma y la salida cambia de signo. El eje x hace de espejo.' : `En f(−x), para que a f le llegue ${f(p)} hay que poner x = ${f(-p)}. La salida es la misma. El eje y hace de espejo.`),
        P('cuentas', 'Cambio solo ese signo.', `${par(p, q)}  →  ${par(...bien)}`), P('sentido', `Los dos puntos quedan a la misma distancia del eje ${eje === 'x' ? 'horizontal' : 'vertical'}, uno a cada lado.`)],
      resp: PC(par(...bien)), _v: { tipo: 'reflejo', p, q, cual } };
  }
  function casoEscribir(r) {
    const b = BASE3['var'[r.variante % 3]], H = r.noCero(-5, 5), K = r.noCero(-4, 5), e = (u, w) => `y = ${b.e(u)} ${signo(w)}`; if (Math.abs(H) === Math.abs(K)) return null;
    return { pregunta: `${b.de[0].toUpperCase()}${b.de.slice(1)} se mueve ${lados(H, K)}. ¿Cuál es su nueva ecuación?`, datos: [DD.mover],
      ops: opciones(e(H, K),
        mal('adentro', e(-H, K), 'AL28', `el ${signo(K)} de afuera`, `para ir a la ${H > 0 ? 'derecha se resta' : 'izquierda se suma'} adentro, y se hizo al revés`),
        mal('afuera', e(H, -K), 'TAL-K-SIGNO', `el cambio de adentro, ${xm(H)}`, `para ir hacia ${K > 0 ? 'arriba se suma' : 'abajo se resta'} afuera, y se hizo al revés`),
        mal('cruce', e(K, H), 'TAL-HK-CRUCE', 'usar los dos números', 'están cambiados: adentro va lo que se mueve a lo ancho'),
        mal('ambos', e(-H, -K), 'AL28', 'usar los dos números en su lugar', 'los dos llevan el signo contrario')),
      sol: [`A la ${H > 0 ? 'derecha' : 'izquierda'}: ${xm(H)} adentro. Hacia ${K > 0 ? 'arriba' : 'abajo'}: ${signo(K)} afuera.`, e(H, K)],
      dib: FIG(xx => b.fn(xx - H) + K, [-8, 8, -8, 8], [{ x: H, y: K, rotulo: par(H, K), guias: true }]),
      pasos: [P('pide', 'Piden la ecuación después de mover la gráfica.'), P('regla', 'Mover la gráfica no cambia su forma: solo aparecen un número adentro, junto a la x, y otro afuera.', 'y = f(x − h) + k'),
        P('datos', `Leo cuánto se mueve: h = ${f(H)}, porque va a la ${H > 0 ? 'derecha' : 'izquierda'}, y k = ${f(K)}, porque va hacia ${K > 0 ? 'arriba' : 'abajo'}.`), P('cuentas', 'Reemplazo h y k con sus signos.', e(H, K)),
        P('sentido', `Compruebo con ${b.pto}: en x = ${f(H)} lo de adentro vale 0, y la altura es ${f(K)}.`)],
      resp: SA(e(H, K)), _v: { tipo: 'escribir', b: 'var'[r.variante % 3], H, K } };
  }
  function casoTodo(r) {
    const p = r.ent(-4, 5), q = r.noCero(-5, 6), H = r.noCero(-4, 4), K = r.noCero(-4, 5), V = [p + H, K - q];
    return { pregunta: `El punto ${par(p, q)} está en la gráfica de y = f(x). ¿A qué punto pasa en la gráfica de y = −f(${xm(H)}) ${signo(K)}?`, datos: [DD.mover, DD.voltear],
      ops: opciones(par(...V),
        mal('izq', par(p - H, K - q), 'AL28', 'la altura', `para que a f le llegue ${f(p)}, x tiene que ser ${f(p + H)}, y se movió al otro lado`),
        mal('sin-voltear', par(p + H, q + K), 'TAL-REFLEJO-NADA', 'mover a lo ancho y a lo alto', 'falta el menos de adelante, que cambia el signo de la salida antes de mover'),
        mal('orden', par(p + H, -(q + K)), 'TAL-ORDEN-REFLEJO', 'mover a lo ancho', `el menos es solo de f, no del ${signo(K)}`),
        mal('ambos', par(-(p + H), K - q), 'TAL-REFLEJO-AMBOS', 'la altura', 'el menos está afuera de f: no cambia la entrada')),
      sol: [`Para que a f le llegue ${f(p)}, x = ${f(p + H)}. La salida cambia de signo y después se ${K > 0 ? 'suma' : 'resta'} ${f(Math.abs(K))}.`, `y = −${pz(q)} ${signo(K)} = ${f(K - q)}`],
      pasos: [P('pide', 'Piden a dónde va el punto con tres cambios a la vez.'), P('datos', `El punto dice que f(${f(p)}) = ${f(q)}.`), P('regla', `Adentro de f tiene que quedar ${f(p)}, para usar ese dato.`, `${xm(H)} = ${f(p)}`, `x = ${f(p + H)}`),
        P('cuentas', 'Afuera, primero el signo menos y después la suma, como en cualquier cuenta.', `−${pz(q)} ${signo(K)} = ${f(K - q)}`), P('sentido', `El punto se volteó sobre el eje horizontal y después se movió ${lados(H, K)}.`)],
      resp: PC(par(...V)), _v: { tipo: 'todo', p, q, H, K } };
  }
  const TIPOS5 = [casoAncla, casoReflejo, casoEscribir, casoTodo];
  const EJEMPLOS_5 = [
    ej(1, 'Sumar afuera', '¿En qué punto está el vértice de y = x² + 3?', [DD.mover, DD.anclas], [['El + 3 está afuera: sube toda la curva 3 unidades.', '(0; 0)  →  (0; 3)']], PC('(0; 3)')),
    ej(1, 'Restar adentro', '¿En qué punto está el vértice de y = |x − 5|?', [DD.mover, DD.anclas], [['Lo de adentro vale 0 en x = 5.', '(0; 0)  →  (5; 0)']], PC('(5; 0)')),
    ej(1, 'Sumar adentro', '¿Dónde empieza la curva y = √(x + 1)?', [DD.anclas], [['Empieza donde lo de adentro vale 0.', 'x + 1 = 0', 'x = −1']], PC('(−1; 0)')),
    ej(1, 'Espejo en el eje x', 'El punto (2; 7) está en y = f(x). ¿A qué punto pasa en y = −f(x)?', [DD.voltear], [['Cambia el signo de la salida; la entrada queda igual.', '(2; 7)  →  (2; −7)']], PC('(2; −7)')),
    ej(1, 'Espejo en el eje y', 'El punto (3; 4) está en y = f(x). ¿A qué punto pasa en y = f(−x)?', [DD.voltear], [['Cambia el signo de la entrada; la altura queda igual.', '(3; 4)  →  (−3; 4)']], PC('(−3; 4)')),
    ej(2, 'Dos movimientos', '¿En qué punto está el vértice de y = (x − 2)² − 5?', [DD.mover, DD.anclas], [['Adentro, x − 2: va 2 a la derecha.', 'x = 2'], ['Afuera, − 5: baja 5.', '(0; 0)  →  (2; −5)']], PC('(2; −5)')),
    ej(2, 'Volteada y subida', '¿En qué punto está el vértice de y = −|x| + 4, y es el más alto o el más bajo?', [DD.anclas, DD.voltear], [['El menos voltea la V: abre hacia abajo, con el vértice todavía en (0; 0).'], ['El + 4 la sube. Como abre hacia abajo, el vértice es el punto más alto.', '(0; 0)  →  (0; 4)']], PC('(0; 4), el más alto')),
    ej(2, 'Del movimiento a la ecuación', 'La curva y = √(x) se mueve 3 a la izquierda y 1 hacia abajo. ¿Cuál es su nueva ecuación?', [DD.mover], [['A la izquierda: h = −3. Adentro queda x + 3.', 'x − (−3) = x + 3'], ['Hacia abajo: se resta 1 afuera.', 'y = √(x + 3) − 1']], SA('y = √(x + 3) − 1')),
    ej(2, 'Mover no ensancha', '¿Cuál es el rango de y = (x + 6)² + 2?', [DD.x2, DD.anclas], [['Moverla a lo ancho no cambia las alturas: solo importa el + 2.', '(x + 6)² ≥ 0'], ['La menor altura es 2, en x = −6.', 'y ≥ 2']], RA('[2; +∞⟩')),
    ej(2, 'Un punto que viaja', 'El punto (1; 5) está en y = f(x). ¿A qué punto pasa en y = f(x − 4) + 2?', [DD.mover], [['Va 4 a la derecha.', '1 + 4 = 5'], ['Y sube 2.', '5 + 2 = 7']], PC('(5; 7)')),
    ej(3, 'Vértice y sentido', 'La gráfica de y = −(x + 2)² + 5 es una parábola. ¿Dónde está su vértice y hacia dónde abre?', [DD.mover, DD.anclas, DD.voltear], [['Lo de adentro vale 0 en x = −2, y afuera hay + 5.', 'x + 2 = 0', 'x = −2'], ['El menos de adelante la voltea: abre hacia abajo.'],
      ['La **B** lee x + 2 como un paso a la derecha. La **C** le pone al 5 el signo menos de adelante.'], ['La **D** olvida voltearla. La **E** cambia de lugar los dos números.']], PC('(−2; 5), hacia abajo'), { alt: ['(−2; 5), hacia abajo', '(2; 5), hacia abajo', '(−2; −5), hacia abajo', '(−2; 5), hacia arriba', '(5; −2), hacia abajo'], L: 'A' }),
    ej(3, 'Completar el cuadrado', '¿Cómo se mueve y = x² para llegar a y = x² − 6x + 10?', ['(x − 3)² = x² − 6x + 9', DD.mover], [['Se separa el cuadrado: 10 es 9 más 1.', 'y = (x − 3)² + 1'], ['Adentro, 3 a la derecha; afuera, 1 hacia arriba.'],
      ['La **A** lee x − 3 al revés. La **B** usa el 6 y el 10 sin completar el cuadrado; la **C** olvida que el 9 ya está en el cuadrado.'], ['La **D** cambia de lugar el 3 y el 1.']], PC('3 a la derecha y 1 arriba'), { alt: ['3 a la izquierda y 1 arriba', '6 a la derecha y 10 arriba', '3 a la derecha y 10 arriba', '1 a la derecha y 3 arriba', '3 a la derecha y 1 arriba'], L: 'E' }),
    ej(3, 'Tres cambios en un punto', 'El punto (4; −1) está en y = f(x). ¿A qué punto pasa en y = −f(x + 1) + 3?', [DD.mover, DD.voltear], [['A f le tiene que llegar 4.', 'x + 1 = 4', 'x = 3'], ['La salida −1 cambia de signo y después se suma 3.', '−(−1) + 3 = 4'],
      ['La **A** va a la derecha. La **B** olvida voltear: −1 + 3.'], ['La **D** hace las dos cosas mal. La **E** cambia también el signo de la entrada.']], PC('(3; 4)'), { alt: ['(5; 4)', '(3; 2)', '(3; 4)', '(5; 2)', '(−3; 4)'], L: 'C' }),
    ej(3, 'Los cortes de una V', 'La gráfica de y = |x − 3| − 2 corta el eje x en dos puntos. ¿Cuánto suman sus valores de x?', ['En el eje x, y = 0', DD.abs], [['Se busca lo que está a distancia 2 de 3.', '|x − 3| = 2', '3 − 2 = 1', '3 + 2 = 5'], ['Se suman; también es el doble del 3 del vértice.', '1 + 5 = 6'],
      ['La **A** lee el vértice en −3. La **B** y la **E** dan un solo corte, el 5 o el\u00a01.'], ['La **C** resta: 5 − 1.']], PC('6'), { alt: ['−6', '5', '4', '6', '1'], L: 'D' }),
    ej(3, 'Mover y después voltear', 'La curva y = √(x) se mueve 2 a la izquierda y después se voltea sobre el eje x. ¿Cuál es su ecuación?', [DD.mover, DD.voltear], [['Dos a la izquierda: x + 2 adentro.', 'y = √(x + 2)'], ['Espejo en el eje x: el menos va delante de toda la raíz.', 'y = −√(x + 2)'],
      ['La **A** voltea sobre el eje y. La **C** la mueve a la derecha. La **D** olvida voltear. La **E** sube 2 en vez de moverla a lo ancho.']], SA('y = −√(x + 2)'), { alt: ['y = √(−x + 2)', 'y = −√(x + 2)', 'y = −√(x − 2)', 'y = √(x + 2)', 'y = −√(x) + 2'], L: 'B' }),
  ];
  // «En el mundo» 5: NOAA (EE. UU.), «Tides and Water Levels», lección «The Lunar Day» (oceanservice.noaa.gov)
  // 2026: «a lunar day is 24 hours and 50 minutes»; «High tides occur 12 hours and 25 minutes apart». La gráfica de mañana se
  // cuenta como «casi la misma, 50 minutos después»: las alturas cambian un poco de un día a otro.
  const MUNDO_5 = {
    hecho: 'Cada día la marea llega 50 minutos más tarde',
    parrafos: ['La Luna es la que más mueve las mareas, y tarda 24 horas y 50 minutos en volver a quedar sobre el mismo lugar. Por eso, en una playa con mareas regulares, la marea alta de mañana llega unos 50 minutos después que la de hoy.',
      ['Si y = f(x) es la altura del mar hoy, x minutos después de la medianoche, la gráfica de mañana es casi la misma, corrida a la derecha:', { linea: C('y = f(x − 50)') }, 'Con las alturas no pasa nada: el corrimiento es de adentro, en el tiempo.']],
    pregunta: { texto: 'Hoy la marea estuvo más alta a las 3:00 p. m. Con esa regla, ¿a qué hora estará más alta mañana por la tarde?',
      opciones: [{ id: 'c', texto: '3:50 p. m.', correcta: true },
        { id: 'antes', texto: '2:10 p. m.', error: 'AL28', siFuera: 'Bien usar los 50 minutos. Pero x − 50 no adelanta la marea: x tiene que ser 50 más para dar la misma altura que hoy.' },
        { id: 'igual', texto: '3:00 p. m.', error: 'TAL-REFLEJO-NADA', siFuera: 'Bien ver que la altura se repite casi igual. Pero el ciclo dura 24 horas y 50 minutos, no 24 horas justas.' }],
      porque: 'Restar 50 adentro corre la gráfica 50 minutos a la derecha: lo que hoy pasó a las 3:00 p. m., mañana pasa a las 3:50 p. m.' },
    fuente: 'NOAA (EE. UU.), «Tides and Water Levels», lección «The Lunar Day» (oceanservice.noaa.gov)',
    voz: 'Esto pasa de verdad: la misma curva, un poco después.',
  };
  const traslaciones = {
    id: 'traslaciones',
    titulo: 'Mover y voltear gráficas',
    pregunta: '¿Cómo cambia la gráfica si se suma un número o se pone un menos?',
    temas: ['Traslaciones y reflexiones de gráficas'],
    pieza: 'ejes',
    aprendizaje: 'y = f(x − h) + k mueve la gráfica a lo ancho y a lo alto; un signo menos la voltea sobre un eje.',
    actividad: 'Subir, bajar y voltear una curva siguiendo uno de sus puntos.',
    lee: { tarjetas: [
      { titulo: 'El papel de calco', texto: 'Calcas un cerro y deslizas el papel. El cerro cambia de lugar, pero no de forma ni de tamaño. A una gráfica se le puede hacer lo mismo, y ese movimiento se llama traslación.', pieza: 'alg-funcion', dibujo: { datos: { objeto: 'calco' }, estado: {} } },
      { titulo: 'Sumar afuera', texto: 'Si a cada salida le sumas un mismo número k, todos los puntos suben eso. El punto (4; 2) está en y = √x, porque √4 = 2. Con k = 1 pasa a (4; 3).', ecuacion: EC('y = √(x) + 1') },
      { titulo: 'El signo menos', texto: 'Un menos voltea la gráfica como un espejo: la copia volteada se llama reflejo. El menos puede ir afuera, −f(x), o adentro, f(−x). En el juego, mira qué eje hace de espejo en cada caso.' },
    ] },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'La curva turquesa empieza encima de y = √x, que va en línea cortada. Súmale k y voltéala. Sigue el punto que empieza en (4; 2).',
      mision: { texto: 'Lleva el punto que empieza en (4; 2) hasta (−4; 1).', logrado: v => v.refl === 'f(−x)' && v.k === -1, bien: 'Listo: f(−x) lo pasó al otro lado del eje y, y k lo bajó 1.', pista: 'Primero busca qué menos lo pasa al otro lado.' },
      voz: 'Mira qué eje hace de espejo en cada reflejo.',
      leyenda: [{ s: k, t: 'lo que se suma afuera' }, { s: '−f(x)', t: 'el menos, afuera' }, { s: 'f(−x)', t: 'el menos, adentro' }],
      controles: [
        { id: 'k', etiqueta: 'k', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
        { id: 'refl', etiqueta: 'Reflejo', opciones: Object.keys(REFL).map(t => ({ valor: t, texto: t })) },
      ],
      dibujo: v => {
        const g = xx => REFL[v.refl](BASE, xx) + v.k;
        const px = v.refl === 'f(−x)' ? -4 : 4, py = (v.refl === '−f(x)' ? -2 : 2) + v.k;
        return { datos: ejesBase(-6, 6, -5, 5, {
          curvas: [{ puntos: muestra(BASE, -6, 6, -5, 5), color: null, discontinua: true }, { puntos: muestra(g, -6, 6, -5, 5), color: 'i' }],
          puntos: [{ x: 4, y: 2, color: null, abierto: true }, { x: px, y: py, color: 'f', rotulo: par(px, py), guias: true }],
        }), estado: {} };
      },
      lectura: v => [y, ' = ', v.refl === '−f(x)' ? '−' : '', { raiz: v.refl === 'f(−x)' ? ['−', x] : [x] }, v.k ? CO(` ${signo(v.k)}`) : '', `: el punto va a ${par(v.refl === 'f(−x)' ? -4 : 4, (v.refl === '−f(x)' ? -2 : 2) + v.k)}`],
      minimo: 4,
      // Arrastra el punto seguido: solo se mueve a lo alto (k). El corrimiento a lo ancho se guarda para predecir.
      arrastres: [{ id: 'seguido', etiqueta: 'punto que empieza en (4; 2)', color: 'c-f',
        donde: v => { const g = lienzo(-6, 6, -5, 5); return { x: g.X(v.refl === 'f(−x)' ? -4 : 4), y: g.Y((v.refl === '−f(x)' ? -2 : 2) + v.k) }; },
        mover: (pt, v) => ({ k: lienzo(-6, 6, -5, 5).aY(pt.y) - (v.refl === '−f(x)' ? -2 : 2) }) }],
    },
    predice: {
      pregunta: [y, ' = √', x, ' empieza en (0; 0). ¿Dónde empieza ', y, ' = √(', x, ' − 2) + 1?'],
      datos: ['√0 = 0 y √1 = 1', 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más'],
      voz: '¿Con qué x lo de adentro de la raíz vale 0?',
      opciones: [
        { id: 'c', texto: '(2; 1)', correcta: true },
        { id: 'izq', texto: '(−2; 1)', error: 'AL28', siFuera: 'Bien el + 1: sube la curva. Pero con x = −2, lo de adentro es −4 y la raíz no existe. Vale 0 cuando x = 2.' },
        { id: 'abajo', texto: '(2; −1)', error: 'TAL-K-SIGNO', siFuera: 'Bien ver que lo de adentro vale 0 en x = 2. Pero ahí queda 0 + 1: la altura es 1, no −1.' },
        { id: 'cruce', texto: '(1; 2)', error: 'TAL-HK-CRUCE', siFuera: 'Bien usar el 1 y el 2. Pero están cambiados de lugar: con x = 1, lo de adentro es −1 y la raíz no existe.' },
      ],
      dibujo: { datos: ejesBase(-4, 7, -2, 5, { curvas: [{ puntos: muestra(BASE, -4, 7, -2, 5), color: null, discontinua: true }], puntos: [{ x: 0, y: 0, color: null, rotulo: '(0; 0)' }] }), estado: {} },
      revelar: { datos: ejesBase(-4, 7, -2, 5, {
        curvas: [{ puntos: muestra(BASE, -4, 7, -2, 5), color: null, discontinua: true }, { puntos: muestra(xx => BASE(xx - 2) + 1, -4, 7, -2, 5), color: 'i' }],
        puntos: [{ x: 0, y: 0, color: null }, { x: 2, y: 1, color: 'f', rotulo: '(2; 1)', guias: true }],
      }), estado: {} },
      coincide: 'Coincide: lo de adentro vale 0 en x = 2, y el + 1 sube la curva.',
      noCoincide: 'Revisemos: la curva empieza donde lo de adentro vale 0, y eso pasa en x = 2. Ahí la altura es 0 + 1 = 1.',
    },
    mira: {
      haz: ['Corre la curva 2', 'Súbela 1', 'Junta los dos movimientos'],
      datos: ejesBase(-4, 7, -2, 5, {
        curvas: [
          { puntos: muestra(BASE, -4, 7, -2, 5), color: null, discontinua: true },
          { puntos: muestra(xx => BASE(xx - 2), -4, 7, -2, 5), color: 'i', discontinua: true, desde: 2, hasta: 2 },
          { puntos: muestra(xx => BASE(xx - 2) + 1, -4, 7, -2, 5), color: 'i', desde: 3 },
        ],
        puntos: [{ x: 0, y: 0, color: null, rotulo: '(0; 0)', hasta: 1 }, { x: 0, y: 0, color: null, desde: 2 }, { x: 2, y: 0, color: 'f', rotulo: '(2; 0)', desde: 2, hasta: 2 }, { x: 2, y: 1, color: 'f', rotulo: '(2; 1)', guias: true, desde: 3 }],
      }),
      pasos: [
        { estado: { corte: 1 }, texto: 'La curva y = √x empieza donde lo de adentro de la raíz vale 0: en x = 0.', ecuacion: ['√0 = 0'] },
        { estado: { corte: 2 }, texto: 'En √(x − 2), para que adentro quede 0, x tiene que ser 2. Todo pasa 2 unidades después: por eso va a la derecha.', ecuacion: EC('x − 2 = 0', 'x = 2') },
        { estado: { corte: 3 }, texto: 'El + 1 está afuera de la raíz: se suma a cada salida y sube la curva 1 unidad.', ecuacion: EC('y = √(x − 2) + 1') },
        { estado: { corte: 3 }, texto: 'En total, cada punto se movió 2 a la derecha y 1 hacia arriba. La forma no cambió.', ecuacion: ['(0; 0)  →  (2; 1)'] },
      ],
    },
    regla: {
      texto: 'y = f(x − h) + k mueve la gráfica h a lo ancho y k a lo alto. Restar adentro la lleva a la derecha, porque x tiene que ser mayor para dar la misma salida. −f(x) cambia el signo de la salida: espejo en el eje x. f(−x) cambia el de la entrada: espejo en el eje y.',
      ecuacion: EC(['y = f(', x, ' − ', h, ') + ', k], 'y = √(x − 3) − 1', '(0; 0)  →  (3; −1)'),
      condicion: 'h se lee en la forma x − h: en f(x + 3), h es −3 y la gráfica va a la izquierda. Si también hay un menos afuera, primero se voltea y después se suma k.',
      voz: 'Adentro, a lo ancho y al revés. Afuera, a lo alto.',
      dibujo: FIG(xx => BASE(xx - 3) - 1, [-2, 9, -3, 5], [{ x: 0, y: 0, color: null }, { x: 3, y: -1, rotulo: '(3; −1)' }], { curvas: [{ puntos: muestra(BASE, -2, 9, -3, 5), color: null, discontinua: true }, { puntos: muestra(xx => BASE(xx - 3) - 1, -2, 9, -3, 5), color: 'i' }] }),
    },
    mundo: MUNDO_5,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'ejes', voz: '¿El número está adentro o afuera?', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: raíces y extremos de un polinomio (el delfín) ----------
  // Cambia: las tres raíces, que se arrastran por el eje · Permanece: el signo principal positivo · Progresa: los cortes con
  // el eje · Se reserva: el signo principal negativo (la predicción) · Debe verse: una raíz repetida toca y rebota.
  const cubica = (rs, lider = 1, esc = 1) => xx => lider * rs.reduce((pp, rr) => pp * (xx - rr), 1) / esc;
  const factor = (rr, m) => `${rr ? `(${xm(rr)})` : 'x'}${m > 1 ? SUP[m] : ''}`;
  const delante = L => (L === 1 ? '' : L === -1 ? '−' : f(L));
  const termino = (L, g) => `${delante(L)}x${SUP[g]}`;
  // Una figura del polinomio con la altura ajustada para que quepa (sin números en el eje vertical no hace falta escala).
  function figPoli(L, rs, puntos) {
    const a = Math.min(...rs.map(z => z[0])) - 2, b = Math.max(...rs.map(z => z[0])) + 2, fn = xx => L * rs.reduce((q, [rr, m]) => q * (xx - rr) ** m, 1);
    let M = 1; for (let i = 0; i <= 80; i++) { const u = a + 1.4 + (b - a - 2.8) * i / 80; M = Math.max(M, Math.abs(fn(u))); }
    M = Math.max(4, Math.ceil(M / 2) * 2); const p = M <= 12 ? 1 : M <= 30 ? 5 : M <= 60 ? 10 : M <= 150 ? 25 : M <= 400 ? 50 : 100; M = Math.ceil(M / p) * p;
    const d = ejesBase(a, b, -M, M, { curvas: [{ puntos: muestra(fn, a, b, -M, M, 240), color: 'i' }], puntos: puntos.map(z => Object.assign({ color: 'f' }, z)) });
    d.y.paso = p; d.y.cada = 1; return { pieza: 'ejes', datos: d, estado: {} };
  }
  function casoCorteY(r) {
    const L = r.uno([2, -1, -2, 3]), r1 = r.ent(-3, -1), r2 = r.ent(1, 4), m = r.variante % 2 ? 2 : 1, V = L * (-r1) * (-r2) ** m, e = `${delante(L)}${factor(r1, 1)}${factor(r2, m)}`;
    return { pregunta: `¿A qué altura corta el eje y la gráfica de y = ${e}?`, datos: [DD.corteY],
      ops: opciones(f(V),
        mal('sin-l', f(V / L), 'TAL-SIN-LIDER', 'poner x = 0 en los factores', L === -1 ? 'falta el signo menos de adelante' : `falta multiplicar por el ${f(L)} de adelante`),
        mal('signo', f(-V), 'TAL-CORTE-SIGNO', 'multiplicar los números', 'se perdió un signo al reemplazar x por 0'),
        mal('suma', f(L * (-r1 - r2)), 'TAL-CORTE-SUMA', 'poner x = 0 en los factores', 'los factores se multiplican, no se suman'),
        m === 2 ? mal('sin-cuadrado', f(L * r1 * r2), 'TAL-SIN-EXPONENTE', 'poner x = 0 en los factores', `falta elevar al cuadrado el −${f(r2)}`) : mal('raices', f(r1 + r2), 'TAL-CORTE-RAIZ', 'mirar las raíces', 'su suma no dice nada del eje y')),
      sol: ['Se pone x = 0 en cada factor.', `y = ${L === -1 ? '−1' : f(L)} · ${f(-r1)} · (${f(-r2)})${m > 1 ? '²' : ''} = ${f(V)}`],
      dib: figPoli(L, [[r1, 1], [r2, m]], [{ x: 0, y: V, rotulo: par(0, V) }]),
      pasos: [P('pide', 'Piden la salida cuando x = 0: en el eje y, la entrada siempre es 0.'), P('regla', 'No hace falta multiplicar los paréntesis: basta poner 0 en el lugar de cada x.'),
        P('cuentas', 'Cada factor queda con su número suelto.', `0 ${menos(r1)} = ${f(-r1)}`, `0 ${menos(r2)} = ${f(-r2)}`), P('cuentas', `Multiplico, con el ${L === -1 ? 'signo' : 'número'} de adelante${m > 1 ? ' y el cuadrado' : ''}.`, `${L === -1 ? '−1' : f(L)} · ${f(-r1)} · (${f(-r2)})${m > 1 ? '²' : ''} = ${f(V)}`),
        P('sentido', `La gráfica pasa por ${par(0, V)}.`)],
      resp: SA(f(V)), _v: { tipo: 'corteY', L, rs: [[r1, 1], [r2, m]] } };
  }
  function casoRebota(r) {
    const L = r.uno([1, -1, 2]), zs = [r.ent(-5, -3), r.ent(-2, -1), r.ent(1, 4)], i = r.ent(0, 2), ms = [0, 1, 2].map(j => (j === i ? 2 : r.uno([1, 3]))), R0 = zs[i], e = delante(L) + zs.map((z, j) => factor(z, ms[j])).join('');
    if (zs.includes(-R0)) return null; const o = zs.filter(z => z !== R0);
    return { pregunta: `¿En qué valor de x la gráfica de y = ${e} toca el eje x y rebota?`, datos: [DD.multi, DD.factor],
      ops: opciones(`x = ${f(R0)}`,
        mal('impar1', `x = ${f(o[0])}`, 'TAL-MULT', 'buscar una raíz', `el factor de ${f(o[0])} tiene exponente ${f(ms[zs.indexOf(o[0])])}, impar: ahí cruza`),
        mal('impar2', `x = ${f(o[1])}`, 'TAL-MULT', 'buscar una raíz', `el factor de ${f(o[1])} tiene exponente ${f(ms[zs.indexOf(o[1])])}, impar: ahí cruza`),
        mal('signo', `x = ${f(-R0)}`, 'TAL-RAIZ-SIGNO', 'elegir el factor con exponente par', `${xm(R0)} vale 0 en x = ${f(R0)}, no con el otro signo`)),
      sol: ['Rebota en la raíz cuyo factor tiene exponente par.', `${xm(R0)} = 0`, `x = ${f(R0)}`],
      pasos: [P('pide', 'Piden la raíz donde la curva no pasa al otro lado del eje.'), P('regla', 'Un factor con exponente par nunca es negativo: antes y después de su raíz, la salida conserva el signo. Por eso la curva toca y vuelve.'),
        P('datos', `Los exponentes son ${ms.join(', ')}. El único par es el de ${xm(R0)}.`), P('cuentas', 'Hallo dónde vale 0 ese factor.', `${xm(R0)} = 0`, `x = ${f(R0)}`),
        P('sentido', `En ${f(o[0])} y en ${f(o[1])} el exponente es impar: ahí la salida cambia de signo y la curva cruza.`)],
      resp: PC(`x = ${f(R0)}`), _v: { tipo: 'rebota', L, rs: zs.map((z, j) => [z, ms[j]]) } };
  }
  function casoExtremo6(r) {
    const L = r.uno([1, -1, 2, -2, -3]), der = r.variante % 2 === 0, r1 = r.ent(-4, -1), r2 = r.ent(1, 4), m = r.uno([1, 2]), n = r.uno([1, 2, 3]), g = m + n, va = Math.sign(L) * (der ? 1 : g % 2 ? -1 : 1), e = `${delante(L)}${factor(r1, m)}${factor(r2, n)}`, S = 'Se va hacia arriba sin parar', B = 'Se va hacia abajo sin parar';
    return { pregunta: `En y = ${e}, ¿qué hace la gráfica cuando x se va muy lejos hacia la ${der ? 'derecha' : 'izquierda'}?`, datos: [DD.principal, DD.potencia],
      ops: opciones(va > 0 ? S : B,
        otra('otro', va > 0 ? B : S, 'TAL-SIGNO-PRINCIPAL', `Bien ver que se aleja del eje. Pero manda ${termino(L, g)}, que con x muy ${der ? 'grande' : 'negativo'} es ${va > 0 ? 'positivo' : 'negativo'}: la curva va hacia ${va > 0 ? 'arriba' : 'abajo'}.`),
        otra('plana', 'Se acerca a 0', 'TAL-EXTREMO-PLANO', 'Bien pensar que en algún momento todo se calma. Pero un polinomio no se aplana: el término de mayor exponente crece cada vez más.'),
        otra('corta', 'Vuelve a cortar el eje x', 'TAL-MAS-RAICES', `Bien recordar que corta el eje. Pero solo lo hace en sus raíces, ${f(r1)} y ${f(r2)}; más allá no hay otra.`)),
      sol: [`Los exponentes suman ${f(g)}: manda ${termino(L, g)}. Con x muy ${der ? 'grande' : 'negativo'}, es ${va > 0 ? 'positivo' : 'negativo'}.`, `y ≈ ${termino(L, g)}`],
      pasos: [P('pide', `Piden qué pasa lejos de las raíces, hacia la ${der ? 'derecha' : 'izquierda'}.`), P('regla', 'Lejos de las raíces manda el término de mayor exponente. Su exponente es la suma de los exponentes de los factores.', `${f(m)} + ${f(n)} = ${f(g)}`),
        P('datos', `Con el número de adelante, el término principal es ${termino(L, g)}.`, `y ≈ ${termino(L, g)}`), P('cuentas', der ? 'A la derecha x es positivo, y cualquier potencia suya también. Decide el signo de adelante.' : `A la izquierda x es negativo. Con exponente ${g % 2 ? 'impar, la potencia es negativa' : 'par, la potencia es positiva'}. Después, el signo de adelante.`),
        P('sentido', `La salida es ${va > 0 ? 'positiva y cada vez mayor: la curva sube' : 'negativa y cada vez más lejos del 0: la curva baja'}.`)],
      resp: SA(va > 0 ? S : B), _v: { tipo: 'extremos', L, rs: [[r1, m], [r2, n]], der } };
  }
  function casoCoeficiente(r) {
    const A = r.uno([2, 3, -2, -3, -1]), r1 = r.ent(-3, -1), r2 = r.ent(1, 3), m = 2, q = A * (-r1) * r2 * r2, D = -r1 * r2 * r2; if (r2 === 1) return null;
    const sin2 = q / (r1 * r2);
    return { pregunta: `La gráfica de y = a${factor(r1, 1)}${factor(r2, m)} pasa por el punto ${par(0, q)}. ¿Cuánto vale a?`, datos: [DD.corteY, 'Un punto está en la gráfica si, al reemplazar su x, sale su y'],
      ops: opciones(f(A),
        mal('signo', f(-A), 'TAL-CORTE-SIGNO', 'reemplazar x por 0', `el −${f(r2)} al cuadrado es positivo, y se tomó negativo`),
        mal('sin2', f(sin2), 'TAL-SIN-EXPONENTE', 'reemplazar x por 0', `falta elevar al cuadrado el −${f(r2)}`),
        mal('resta', f(q - D), 'TAL-DESPEJE-RESTA', `llegar a ${f(D)}a = ${f(q)}`, `el ${f(D)} multiplica a la a: se divide, no se resta`),
        mal('y', f(q), 'TAL-CORTE-ES-A', 'usar el punto que dan', `${f(q)} es la altura, no el número de adelante`)),
      sol: ['Se pone x = 0 y la salida que dan.', `a · ${f(-r1)} · (−${f(r2)})² = ${f(q)}`, `a = ${f(A)}`], dib: figPoli(A, [[r1, 1], [r2, 2]], [{ x: 0, y: q, rotulo: par(0, q) }]),
      pasos: [P('pide', 'Piden el número de adelante. Las raíces ya están en los factores; falta un punto más, y lo dan.'), P('regla', 'Si el punto está en la gráfica, al poner su x tiene que salir su y.', `a · ${f(-r1)} · (−${f(r2)})² = ${f(q)}`),
        P('cuentas', 'Primero el cuadrado; después, el producto.', `${f(-r1)} · ${f(r2 * r2)} = ${f(D)}`, `${f(D)}a = ${f(q)}`), P('cuentas', 'Divido para dejar sola la a.', `a = ${f(q)} ÷ ${f(D)} = ${f(A)}`),
        P('sentido', `Como a es ${A > 0 ? 'positivo' : 'negativo'} y los exponentes suman 3, la curva ${A > 0 ? 'sube' : 'baja'} al alejarse hacia la derecha.`)],
      resp: PC(f(A)), _v: { tipo: 'coef', q, r1, r2 } };
  }
  const TIPOS6 = [casoCorteY, casoRebota, casoExtremo6, casoCoeficiente];
  const EJEMPLOS_6 = [
    ej(1, 'Una raíz por factor', '¿Cuáles son las raíces de y = (x − 3)(x + 4)?', [DD.factor], [['Cada factor se iguala a 0.', 'x = 3', 'x = −4']], PC('3 y −4')),
    ej(1, 'El corte con el eje y', '¿A qué altura corta el eje y la gráfica de y = (x − 1)(x − 2)(x + 3)?', [DD.corteY], [['Con x = 0, cada factor queda con su número.', '(−1) · (−2) · 3 = 6']], SA('6')),
    ej(1, 'Cruza o rebota', '¿Qué hace la gráfica de y = (x − 5)²(x + 1) en x = 5?', [DD.multi], [['El factor de 5 tiene exponente 2, que es par.']], PC('Toca el eje x y rebota')),
    ej(1, 'Hacia la derecha', 'Cuando x crece mucho, ¿la gráfica de y = x³ − 2x sube o baja?', [DD.principal], [['Manda x³, que con x positivo es positivo y cada vez mayor. Por ejemplo, con x = 10:', '1000 − 20 = 980']], SA('Sube')),
    ej(1, 'El mayor exponente', '¿Cuál es el mayor exponente de x en y = (x − 1)²(x + 2)³, si se multiplica todo?', ['Al multiplicar potencias de la misma base se suman los exponentes'], [['De cada factor sale su x con su exponente.', '2 + 3 = 5']], PC('5')),
    ej(2, 'Con un número delante', '¿A qué altura corta el eje y la gráfica de y = −2(x − 1)(x + 3)?', [DD.corteY], [['Con x = 0, los factores valen −1 y 3.', '(−1) · 3 = −3'], ['Falta el −2 de adelante.', '−2 · (−3) = 6']], SA('6')),
    ej(2, 'La x también es un factor', '¿En qué valor de x la gráfica de y = x²(x − 4) cruza el eje x?', [DD.multi, DD.factor], [['Las raíces son 0, por x², y 4.', 'x = 0', 'x = 4'], ['En 0 el exponente es par: rebota. En 4 es 1, impar: cruza.']], PC('x = 4')),
    ej(2, 'Hacia la izquierda', 'Cuando x se va muy lejos hacia la izquierda, ¿la gráfica de y = −x³ + x se va hacia arriba o hacia abajo?', [DD.principal, DD.potencia], [['Manda −x³. Con x negativo, x³ es negativo.', '(−10)³ = −1000'], ['El menos de adelante lo vuelve positivo: allá lejos, la curva está cada vez más arriba.', '−(−1000) = 1000']], SA('Hacia arriba')),
    ej(2, 'Primero, factorizar', '¿Cuáles son las raíces de y = x³ − 9x?', [DD.factor, 'x² − 9 = (x − 3)(x + 3)'], [['Se saca x como factor.', 'x³ − 9x = x(x² − 9)'], ['Hay tres factores.', 'y = x(x − 3)(x + 3)']], PC('−3, 0 y 3')),
    ej(2, 'Una raíz triple', '¿La gráfica de y = (x − 2)³ cruza el eje x en x = 2 o rebota?', [DD.multi], [['El exponente es 3, impar: la salida cambia de signo.', '(1 − 2)³ = −1', '(3 − 2)³ = 1'], ['Antes de 2 está debajo del eje y después, encima: cruza.']], PC('Cruza')),
    ej(3, 'Falta el número de adelante', 'La gráfica de y = a(x − 1)(x + 2)² pasa por (0; −8). ¿Cuánto vale a?', [DD.corteY], [['Se reemplaza x por 0.', 'a · (−1) · 2² = −8'], ['Se despeja.', '−4a = −8', 'a = 2'],
      ['La **A** pierde un signo. La **B** olvida el cuadrado: −2a = −8.'], ['La **D** divide al revés: 4 ÷ 8. La **E** resta: −8 − (−4).']], PC('2'), { alt: ['−2', '4', '2', '1/2', '−4'], L: 'C' }),
    ej(3, 'Contar los cruces', '¿En cuántos puntos cruza el eje x la gráfica de y = (x − 1)(x − 2)²(x + 3)³(x − 5)⁴?', [DD.multi], [['Los exponentes son 1, 2, 3 y 4. Cruza donde el exponente es impar: en x = 1 y en x = −3.'],
      ['La **A** cuenta todas las raíces, también donde rebota. La **B** suma los exponentes.'], ['La **C** cuenta los factores que llevan exponente escrito. La **E** olvida que el exponente 3 también es impar.']], PC('2'), { alt: ['4', '10', '3', '2', '1'], L: 'D' }),
    ej(3, 'Sube por los dos lados', '¿La gráfica de cuál función sube tanto al alejarse a la izquierda como a la derecha?', [DD.principal, DD.potencia], [['Hace falta que el término principal sea positivo a los dos lados: exponente par y número de adelante positivo. Así es x⁴.'],
      ['La **A** tiene exponente par, pero con un menos: baja a los dos lados.'], ['La **C** y la **E** tienen exponente impar: bajan a la izquierda. La **D** baja a la derecha.']], SA('y = x⁴ − 5x²'), { alt: ['y = −x⁴ + 3x', 'y = x⁴ − 5x²', 'y = x³ + x', 'y = −x³ + 2', 'y = 2x + 1'], L: 'B' }),
    ej(3, 'La caja de cartulina', 'De una cartulina de 20 cm por 20 cm se corta un cuadrado de lado x en cada esquina y se arma una caja sin tapa. Su volumen es y = x(20 − 2x)². ¿Entre qué valores puede estar x?', ['Los lados de la caja miden más de 0', DD.factor], [['Las raíces son 0 y 10: ahí la caja no tiene volumen.', 'x = 0', '20 − 2x = 0', 'x = 10'], ['La altura x es positiva, y el lado 20 − 2x también.', '0 < x < 10'],
      ['La **A** olvida que se corta en las dos esquinas de cada lado. La **B** da lados negativos.'], ['La **C** divide 20 entre 4 y pierde cajas posibles, como la de x = 6. La **D** acepta alturas negativas.']], DO('⟨0; 10⟩'), { alt: ['⟨0; 20⟩', '⟨10; 20⟩', '⟨0; 5⟩', '⟨−10; 10⟩', '⟨0; 10⟩'], L: 'E' }),
    ej(3, 'De las raíces a un valor', 'Un polinomio de grado 3 tiene raíces 1, 2 y −4, y el número que va con x³ es 1. ¿Cuánto vale su salida en x = 3?', ['Con raíces r₁, r₂ y r₃: y = a(x − r₁)(x − r₂)(x − r₃)'], [['Cada raíz da un factor.', 'y = (x − 1)(x − 2)(x + 4)'], ['Se pone x = 3.', '2 · 1 · 7 = 14'],
      ['La **B** escribe los factores con los signos al revés: 4 · 5 · (−1). La **C** suma los factores: 2 + 1 + 7.'], ['La **D** pierde un signo. La **E** da la salida en x = 0: (−1) · (−2) · 4.']], SA('14'), { alt: ['14', '−20', '10', '−14', '8'], L: 'A' }),
  ];
  // «En el mundo» 6: Departamento de Energía de EE. UU., WINDExchange, «Small Wind Handbook» (energy.gov), abierto el 22 dic
  // 2026: en la fórmula de la potencia, «Notice that the wind speed (V) has an exponent of 3 applied to it … even a small
  // increase in wind speed results in a large increase in power». El «8 veces» es la cuenta propia 2³ = 8.
  const MUNDO_6 = {
    hecho: 'Un poco más de viento da mucha más energía',
    parrafos: ['La potencia que trae el viento que cruza una turbina depende de su rapidez elevada al cubo. El manual del Departamento de Energía de Estados Unidos pide fijarse en ese exponente 3: un pequeño aumento de rapidez da un gran aumento de potencia.',
      ['Es un polinomio de un solo término, con a positivo y fijo para cada turbina:', { linea: C('y = ax³') }, 'Si la rapidez pasa de 10 a 12 metros por segundo, que es 1,2 veces, la potencia se multiplica por el cubo de 1,2:', { linea: ['1,2³ = 1,728'] }, 'Por eso importa tanto elegir un lugar con buen viento.']],
    pregunta: { texto: 'Un lugar tiene el doble de rapidez de viento que otro. Con la misma turbina, ¿cuántas veces más potencia trae ese viento?',
      opciones: [{ id: 'c', texto: '8 veces', correcta: true },
        { id: 'doble', texto: '2 veces', error: 'TAL-LINEAL', siFuera: 'Bien si la función fuera lineal: el doble da el doble. Pero la rapidez va al cubo, y el 2 también se eleva al cubo.' },
        { id: 'seis', texto: '6 veces', error: 'TAL-CUBO-TRIPLE', siFuera: 'Bien usar el 3. Pero elevar al cubo no es multiplicar por 3: 2 · 3 = 6, y 2³ es 2 · 2 · 2.' }],
      porque: 'La rapidez va al cubo: si se duplica, la potencia se multiplica por 2³, que es 8.' },
    fuente: 'Departamento de Energía de EE. UU., WINDExchange, «Small Wind Guidebook» (energy.gov)',
    voz: 'Esto pasa de verdad: el mayor exponente manda.',
  };
  const PRED6 = cubica([1, -1, 2], -1);
  const polinomial = {
    id: 'polinomial',
    titulo: 'Raíces y término principal',
    pregunta: '¿Cómo se dibuja un polinomio sin calcular muchos puntos?',
    temas: ['Gráfica de una función polinomial'],
    pieza: 'ejes',
    aprendizaje: 'Cada raíz es un corte con el eje x: cruza con exponente impar y rebota con par; lejos, manda el término de mayor exponente.',
    actividad: 'Mover tres raíces y ver dónde cruza la curva y dónde rebota.',
    lee: { tarjetas: [
      { titulo: 'El salto del delfín', texto: 'Piensa en la altura de un delfín sobre el agua: es positiva cuando salta, negativa cuando bucea y 0 justo cuando toca la superficie. En una gráfica, la superficie es el eje x. Los valores de x donde la altura es 0 se llaman raíces.', pieza: 'alg-funcion', dibujo: { datos: { objeto: 'delfin' }, estado: {} } },
      { titulo: 'Un factor, una raíz', texto: 'Un producto vale 0 solo si alguno de sus factores vale 0. Por eso, si el polinomio está escrito como producto, cada paréntesis dice una raíz.', ecuacion: EC('(x − 2)(x + 3) = 0', 'x = 2', 'x = −3') },
      { titulo: 'El término que manda', texto: 'En un polinomio, el término de mayor exponente se llama término principal. Cuando x está muy lejos del 0, los otros casi no cuentan a su lado. Mira los dos términos de x³ − 5x con x = 100.', ecuacion: EC('100³ = 1 000 000', '5 · 100 = 500') },
    ] },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Arrastra las tres raíces de y = (x − r₁)(x − r₂)(x − r₃)/4 por el eje. Prueba a juntar dos.',
      mision: { texto: 'Haz que la curva rebote en x = 2 y cruce el eje en x = −1.', logrado: v => [v.r1, v.r2, v.r3].sort((p, q) => p - q).join() === '-1,2,2', bien: 'Listo: dos raíces juntas, rebota; una sola, cruza.', pista: 'Junta dos raíces en un mismo lugar y mira qué pasa ahí.' },
      voz: 'Creo que dos raíces iguales cambian algo. Compruébalo.',
      leyenda: [{ s: PC('r₁, r₂, r₃'), t: 'las raíces: donde la altura es 0' }, { s: y, t: 'la altura de la curva' }],
      controles: [
        { id: 'r1', etiqueta: 'r₁', color: 'c-f', min: -3, max: 3, paso: 1, inicio: -2, decimales: 0 },
        { id: 'r2', etiqueta: 'r₂', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
        { id: 'r3', etiqueta: 'r₃', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 2, decimales: 0 },
      ],
      dibujo: v => {
        const rs = [v.r1, v.r2, v.r3];
        return { datos: ejesBase(-4, 4, -6, 6, { curvas: [{ puntos: muestra(cubica(rs, 1, 4), -4, 4, -6, 6), color: 'i' }], puntos: [...new Set(rs)].map(rr => ({ x: rr, y: 0, color: 'f' })) }), estado: {} };
      },
      lectura: v => {
        const rs = [v.r1, v.r2, v.r3], d = [...new Set(rs)].sort((p, q) => p - q), dobles = d.filter(z => rs.filter(w => w === z).length === 2), cruza = d.filter(z => !dobles.includes(z));
        return [`Cruza en ${cruza.map(z => f(z)).join('; ')}`, dobles.length ? ` y rebota en ${f(dobles[0])}` : d.length === 1 ? ', una raíz triple' : ''];
      },
      minimo: 4,
      // Arrastra cada raíz por el eje x: la curva se rehace para pasar por las tres.
      arrastres: ['r1', 'r2', 'r3'].map((id, i) => ({ id, etiqueta: `raíz ${i + 1}`, color: 'c-f',
        donde: v => { const g = lienzo(-4, 4, -6, 6); return { x: g.X(v[id]), y: g.Y(0) }; },
        mover: pt => ({ [id]: lienzo(-4, 4, -6, 6).aX(pt.x) }) })),
    },
    predice: {
      pregunta: ['En ', y, ' = −(', x, ' − 1)(', x, ' + 1)(', x, ' − 2), cuando ', x, ' crece mucho, ¿qué hace la gráfica?'],
      datos: ['Las raíces son −1, 1 y 2', 'Un negativo por un positivo da un negativo'],
      voz: 'Prueba con un número grande, como x = 10.',
      opciones: [
        { id: 'c', texto: 'Baja sin parar', correcta: true },
        { id: 'sube', texto: 'Sube sin parar', error: 'TAL-SIGNO-PRINCIPAL', siFuera: 'Bien si no hubiera un menos adelante: con x grande, los tres factores son positivos. Pero ese menos da vuelta el resultado.' },
        { id: 'plana', texto: 'Se acerca a 0', error: 'TAL-EXTREMO-PLANO', siFuera: 'Bien pensar que algo se estabiliza. Pero con x grande los tres factores crecen, y su producto se aleja del 0 cada vez más.' },
        { id: 'corta', texto: 'Vuelve a cortar el eje', error: 'TAL-MAS-RAICES', siFuera: 'Bien recordar que corta el eje. Pero solo lo hace en −1, 1 y 2. Después de 2 ningún factor vuelve a valer 0.' },
      ],
      dibujo: { datos: ejesBase(-3, 4, -6, 6, { puntos: [-1, 1, 2].map(rr => ({ x: rr, y: 0, color: 'f' })) }), estado: {} },
      revelar: { datos: ejesBase(-3, 4, -6, 6, { curvas: [{ puntos: muestra(PRED6, -3, 4, -6, 6), color: 'i' }], puntos: [-1, 1, 2].map(rr => ({ x: rr, y: 0, color: 'f' })) }), estado: {} },
      coincide: 'Coincide: con x grande los tres factores son positivos, y el menos de adelante los da vuelta.',
      noCoincide: 'Revisemos con x = 10: los factores son 9, 11 y 8, todos positivos. Con el menos de adelante sale −792, y cada vez es más negativo.',
    },
    mira: {
      haz: ['Prueba un punto a cada lado', 'Mira los cambios de signo', 'Mira lo que pasa lejos'],
      datos: ejesBase(-3, 4, -6, 6, {
        curvas: [{ puntos: muestra(PRED6, -3, 4, -6, 6), color: 'i', desde: 3 }],
        puntos: [...[-1, 1, 2].map(rr => ({ x: rr, y: 0, color: 'f', desde: 1 })), { x: 2.5, y: PRED6(2.5), color: 'i', desde: 2 }, { x: -1.5, y: PRED6(-1.5), color: 'i', desde: 2 }],
      }),
      pasos: [
        { estado: { corte: 1 }, texto: 'Cada factor vale 0 en una raíz. Esos son los únicos cortes con el eje x.', ecuacion: EC('x = 1', 'x = −1', 'x = 2') },
        { estado: { corte: 2 }, texto: 'Basta un punto a cada lado para saber dónde está la curva: a la derecha de 2, debajo del eje; a la izquierda de −1, encima.', ecuacion: EC('−(1,5)(3,5)(0,5) = −2,625', '−(−2,5)(−0,5)(−3,5) = 4,375') },
        { estado: { corte: 3 }, texto: 'Cada factor aparece una sola vez: la salida cambia de signo en cada raíz, y la curva cruza el eje en las tres.' },
        { estado: { corte: 3 }, texto: 'Lejos manda el término principal. Al multiplicar las tres x y poner el menos, queda −x³: baja a la derecha y sube a la izquierda.', ecuacion: EC('y ≈ −x³') },
      ],
    },
    regla: {
      texto: 'Cada raíz es un corte con el eje x. Si su factor tiene exponente impar, la salida cambia de signo y la gráfica cruza. Si es par, no cambia: toca y rebota. Lejos de las raíces manda el término principal, el de mayor exponente: su signo dice si la curva sube o baja.',
      ecuacion: EC('y = (x + 1)(x − 2)²', 'en x = −1 cruza', 'en x = 2 rebota', 'y ≈ x³ lejos de las raíces'),
      condicion: 'el polinomio está factorizado por completo. Un factor como x² + 1 nunca vale 0 y no da ningún corte con el eje x.',
      voz: 'Raíces, exponentes y término principal: con eso se dibuja.',
      dibujo: FIG(cubica([-1, 2, 2]), [-3, 4, -6, 8], [{ x: -1, y: 0 }, { x: 2, y: 0 }]),
    },
    mundo: MUNDO_6,
    resuelve: { pieza: 'ejes', generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { pieza: 'ejes', voz: '¿Te piden un corte, un rebote o lo que pasa lejos?', generar: s => ahoraCaso(TIPOS6, s) },
  };

  // ---------- Laboratorio: juego libre, sin preguntas ----------
  // Mesa 3D (Mesa 7, 22 dic 2026): cinco recipientes que se llenan. Entra el volumen V y sale la altura h; el recipiente fija
  // el dominio (lo que cabe) y el rango (hasta dónde sube). Todo sale de nucleo/recipientes3d.js.
  const rec = v => recipientes3d().escena(v);
  const mesaRecipiente = {
    id: 'recipiente-3d', titulo: 'El recipiente que dibuja su gráfica', pieza: 'alg-recipiente-3d',
    consigna: 'El agua entra sola. Elige un recipiente, gíralo y mira cómo su forma cambia la curva de la altura h según el volumen V.',
    controles: [
      { id: 'caso', etiqueta: 'Recipiente', opciones: [['cilindro', 'Jarra'], ['cono', 'Cono'], ['florero', 'Florero'], ['botella', 'Botella'], ['piscina', 'Maqueta de piscina']].map(([valor, texto]) => ({ valor, texto })) },
      { id: 'V', etiqueta: 'V', color: 'c-o', min: 0, max: 4.5, paso: 0.1, inicio: 0.5, unidad: 'L', decimales: 1, auto: { velocidad: 0.5, modo: 'repite' } },
    ],
    dibujo: v => ({ datos: rec(v).datos, estado: {} }),
    lectura: v => {
      const r = rec(v), V = { v: 'c-o', t: `${f(r.v, 2)} L` };
      return r.h === null ? ['V = ', V, ` no cabe: está fuera del dominio`] : ['Entran ', V, ' → sale una sola altura: ', { v: 'c-i', t: `${f(r.h, 1)} cm` }];
    },
    invitaciones: [
      { texto: 'Llena el cono justo hasta la mitad de su altura: 12 cm.',
        logrado: v => v.caso === 'cono' && Math.abs((rec(v).h || 0) - 12) < 0.05,
        bien: 'Bastan 0,5 L de los 4 L: cerca de la punta cabe poca agua.', pista: 'Es mucho menos que la mitad del agua.' },
      { texto: 'Llena la botella hasta el borde, sin que rebalse.',
        logrado: v => v.caso === 'botella' && Math.abs(v.V - 3.3) < 0.01,
        bien: 'Ahí terminan el dominio, en 3,3 L, y el rango, en 24 cm.', pista: 'Mira hasta dónde llega la barra naranja.' },
      { texto: 'Echa en la jarra un volumen que no pertenezca al dominio.',
        logrado: v => v.caso === 'cilindro' && rec(v).h === null,
        bien: 'La jarra admite de 0 a 3 L. Para más agua, la función no da altura.', pista: 'Echa más agua de la que cabe.' },
      { texto: 'Guarda dos recipientes con el mismo volumen y alturas distintas.',
        logrado: (v, guardados) => rec(v).h !== null && guardados.some(g => g.caso === v.caso && Math.abs(g.V - v.V) < 0.01)
          && guardados.some(g => g.caso !== v.caso && Math.abs(g.V - v.V) < 0.01 && rec(g).h !== null && Math.abs(rec(g).h - rec(v).h) > 0.5),
        bien: 'Son dos funciones distintas. En cada una, ese volumen tiene una sola altura.', pista: 'Guarda un caso, cambia solo el recipiente y guarda otra vez.' },
    ],
  };
  // Mesa 1: la traslación completa, con h (que la idea 5 reserva) y tres curvas base; se arrastra el punto ancla.
  const BASES = { '√x': BASE, 'x²': xx => xx * xx, '|x|': xx => Math.abs(xx) };
  const ANCLA = { '√x': 'empieza', 'x²': 'vértice', '|x|': 'vértice' };
  const exprBase = (nom, H) => {
    const adentro = H ? `x ${menos(H)}` : 'x';
    return nom === '√x' ? (H ? `√(${adentro})` : '√x') : nom === 'x²' ? (H ? `(${adentro})²` : 'x²') : `|${adentro}|`;
  };
  const mesaTraslacion = {
    id: 'trasladar', titulo: 'La gráfica que se traslada', pieza: 'ejes',
    consigna: 'Elige la curva base y arrastra su punto ancla. La línea cortada es la base; la turquesa, y = ±f(x − h) + k.',
    controles: [
      { id: 'base', etiqueta: 'Base', opciones: Object.keys(BASES).map(t => ({ valor: t, texto: t })) },
      { id: 'h', etiqueta: 'h', color: 'c-f', min: -4, max: 4, paso: 1, inicio: 2, decimales: 0 },
      { id: 'k', etiqueta: 'k', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'signo', etiqueta: 'Delante', opciones: [{ valor: 1, texto: '+f' }, { valor: -1, texto: '−f' }] },
    ],
    dibujo: v => {
      const B = BASES[v.base], g = xx => v.signo * B(xx - v.h) + v.k;
      return { datos: ejesBase(-6, 6, -5, 5, {
        curvas: [{ puntos: muestra(B, -6, 6, -5, 5), color: null, discontinua: true }, { puntos: muestra(g, -6, 6, -5, 5), color: 'i' }],
        puntos: [{ x: 0, y: 0, color: null, abierto: true }, { x: v.h, y: v.k, color: 'f', rotulo: par(v.h, v.k), guias: true }],
      }), estado: {} };
    },
    lectura: v => [y, ` = ${v.signo < 0 ? '−' : ''}${exprBase(v.base, v.h)}${v.k ? ` ${signo(v.k)}` : ''} · ${ANCLA[v.base]} en ${par(v.h, v.k)}`],
    arrastres: [{ id: 'ancla', etiqueta: 'punto ancla (h; k)', color: 'c-f',
      donde: v => { const g = lienzo(-6, 6, -5, 5); return { x: g.X(v.h), y: g.Y(v.k) }; },
      mover: pt => { const g = lienzo(-6, 6, -5, 5); return { h: g.aX(pt.x), k: g.aY(pt.y) }; } }],
    // Retos comprobados (docs/teoria.md §4d): evalúan la misma y = ±f(x − h) + k que dibuja la curva turquesa.
    invitaciones: [
      { texto: 'Haz que la curva turquesa pase por el origen.',
        logrado: v => trasladada(v)(0) === 0,
        bien: '±f(0 − h) + k = 0: el origen quedó sobre la curva.' },
      { texto: 'Con |x| y −f, pon el vértice en (−3; 2).',
        logrado: v => v.base === '|x|' && v.signo === -1 && v.h === -3 && v.k === 2,
        bien: 'Volteada hacia abajo, el vértice pasó a ser el punto más alto.' },
      { texto: 'Con x², haz una parábola hacia abajo que no corte el eje x.',
        logrado: v => v.base === 'x²' && [-6, -3, 0, 3, 6, v.h].every(z => trasladada(v)(z) < 0),
        bien: 'Abre hacia abajo y su vértice quedó bajo el eje: k < 0.' },
      { texto: 'Guarda dos casos iguales salvo h: uno a la derecha y otro a la izquierda.',
        logrado: (v, guardados) => v.h !== 0 && guardados.some(g => g.base === v.base && g.k === v.k && g.signo === v.signo && g.h === -v.h)
          && guardados.some(g => ['base', 'h', 'k', 'signo'].every(c => g[c] === v[c])),
        bien: 'f(x − h) va a la derecha si h > 0: el signo de adentro engaña.' },
    ],
  };
  const trasladada = v => xx => v.signo * BASES[v.base](xx - v.h) + v.k;
  // Mesa 2: la parábola con b de uno en uno y la cuenta de raíces (el discriminante, que las ideas no muestran).
  const mesaParabola = {
    id: 'parabola', titulo: 'Parábola: vértice y raíces', pieza: 'ejes',
    consigna: 'Arrastra el vértice y cambia a. Mira cuántas veces corta el eje x la parábola y dónde.',
    controles: [
      { id: 'a', etiqueta: 'a', min: -2, max: 2, paso: 1, inicio: 1, decimales: 0 },
      { id: 'b', etiqueta: 'b', min: -4, max: 4, paso: 1, inicio: -2, decimales: 0 },
      { id: 'c', etiqueta: 'c', min: -4, max: 4, paso: 1, inicio: -3, decimales: 0 },
    ],
    dibujo: v => {
      const fn = cuad(v.a, v.b, v.c), D = v.b * v.b - 4 * v.a * v.c;
      const raices = v.a === 0 ? (v.b ? [-v.c / v.b] : []) : D < 0 ? [] : [...new Set([(-v.b - Math.sqrt(D)) / (2 * v.a), (-v.b + Math.sqrt(D)) / (2 * v.a)])];
      const pts = raices.filter(z => Math.abs(z) <= 5).map(z => ({ x: z, y: 0, color: 'f', rotulo: f(z) }));
      if (v.a !== 0) { const xv = -v.b / (2 * v.a); pts.push({ x: xv, y: fn(xv), color: 'f', guias: true }); }
      return { datos: ejesBase(-5, 5, -10, 10, { curvas: [{ puntos: muestra(fn, -5, 5, -10, 10), color: 'i' }], puntos: pts }), estado: {} };
    },
    lectura: v => {
      if (v.a === 0) return [`a = 0: recta, ${v.b ? 'un corte' : v.c ? 'sin cortes' : 'es el eje'}`];
      const xv = -v.b / (2 * v.a), D = v.b * v.b - 4 * v.a * v.c;
      return [`Vértice ${par(xv, cuad(v.a, v.b, v.c)(xv))} · ${D > 0 ? 'dos raíces' : D === 0 ? 'una raíz doble' : 'sin raíces reales'}`];
    },
    arrastres: [{ id: 'vertice', etiqueta: 'vértice de la parábola', color: 'c-f',
      donde: v => {
        const g = lienzo(-5, 5, -10, 10);
        if (v.a === 0) return { x: g.X(0), y: g.Y(v.c) };
        const xv = -v.b / (2 * v.a);
        return { x: g.X(xv), y: g.Y(cuad(v.a, v.b, v.c)(xv)) };
      },
      mover: (pt, v) => {
        const g = lienzo(-5, 5, -10, 10);
        if (v.a === 0) return { c: g.aY(pt.y) };
        const B = ajusta(-2 * v.a * g.aX(pt.x), 1, -4, 4);
        return { b: B, c: g.aY(pt.y) + B * B / (4 * v.a) };
      } }],
    invitaciones: [
      { texto: 'Pon el vértice justo sobre el eje x.',
        logrado: v => v.a !== 0 && cuad(v.a, v.b, v.c)(-v.b / (2 * v.a)) === 0,
        bien: 'Una raíz doble: el vértice toca el eje.' },
      { texto: 'Haz que el vértice sea un máximo, por encima del eje x.',
        logrado: v => v.a < 0 && cuad(v.a, v.b, v.c)(-v.b / (2 * v.a)) > 0,
        bien: 'Abre hacia abajo desde arriba del eje: tiene que cortarlo dos veces.' },
      { texto: 'Haz que el eje de simetría sea el eje y.',
        logrado: v => v.a !== 0 && -v.b / (2 * v.a) === 0,
        bien: 'x = −b/(2a) = 0 pide b = 0: f(−x) = f(x).' },
      { texto: 'Busca el vértice más bajo de la mesa.',
        logrado: v => v.a !== 0 && cuad(v.a, v.b, v.c)(-v.b / (2 * v.a)) === MIN_VERTICE,
        bien: 'a = 1, b = ±4 y c = −4: el vértice baja hasta −8.' },
    ],
  };
  // El vértice más bajo de la mesa de la parábola (a ≠ 0 de −2 a 2; b y c de −4 a 4): se calcula, no se escribe.
  const MIN_VERTICE = (() => { let m = Infinity; for (const a of [-2, -1, 1, 2]) for (let b = -4; b <= 4; b++) for (let c = -4; c <= 4; c++) m = Math.min(m, cuad(a, b, c)(-b / (2 * a))); return m; })();
  // Mesa 3: el polinomio con su signo principal, que la idea 6 reserva para predecir.
  const mesaPolinomio = {
    id: 'polinomio', titulo: 'Raíces y signo principal', pieza: 'ejes',
    consigna: 'Arrastra las tres raíces por el eje y cambia el signo de adelante. Junta dos raíces y mira si cruza o rebota.',
    controles: [
      { id: 'r1', etiqueta: 'r₁', color: 'c-f', min: -3, max: 3, paso: 1, inicio: -2, decimales: 0 },
      { id: 'r2', etiqueta: 'r₂', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'r3', etiqueta: 'r₃', color: 'c-f', min: -3, max: 3, paso: 1, inicio: 1, decimales: 0 },
      { id: 'lider', etiqueta: 'Delante', opciones: [{ valor: 1, texto: '+' }, { valor: -1, texto: '−' }] },
    ],
    dibujo: v => {
      const rs = [v.r1, v.r2, v.r3];
      return { datos: ejesBase(-4, 4, -6, 6, {
        curvas: [{ puntos: muestra(cubica(rs, v.lider, 4), -4, 4, -6, 6), color: 'i' }],
        puntos: [...new Set(rs)].map(rr => ({ x: rr, y: 0, color: 'f' })),
      }), estado: {} };
    },
    lectura: v => {
      const rs = [v.r1, v.r2, v.r3], d = [...new Set(rs)].sort((p, q) => p - q);
      const dobles = d.filter(z => rs.filter(w => w === z).length === 2).map(z => f(z));
      return [`Raíces ${[...rs].sort((p, q) => p - q).map(z => f(z)).join('; ')} · ${dobles.length ? `rebota en ${dobles.join('')}` : 'cruza en cada una'} · ${v.lider > 0 ? 'sube' : 'baja'} al final`];
    },
    arrastres: polinomial.juega.arrastres,
    invitaciones: [
      { texto: 'Haz que la curva cruce el eje en tres puntos distintos.',
        logrado: v => new Set([v.r1, v.r2, v.r3]).size === 3,
        bien: 'Tres raíces simples: cruza en cada una.' },
      { texto: 'Junta las tres raíces en una sola.',
        logrado: v => new Set([v.r1, v.r2, v.r3]).size === 1,
        bien: 'Raíz triple: cruza, pero se aplana como x³.' },
      { texto: 'Haz que la curva empiece arriba, a la izquierda.',
        logrado: v => cubica([v.r1, v.r2, v.r3], v.lider, 4)(-10) > 0,
        bien: 'Con − delante, el término de mayor grado manda: empieza arriba.' },
      { texto: 'Guarda dos casos: uno que rebota en 0 y otro que cruza en 0.',
        logrado: (v, guardados) => {
          const en0 = w => [w.r1, w.r2, w.r3].filter(z => z === 0).length, a = en0(v);
          return (a === 1 || a === 2) && guardados.some(g => en0(g) === 3 - a) && guardados.some(g => ['r1', 'r2', 'r3', 'lider'].every(c => g[c] === v[c]));
        },
        bien: 'Multiplicidad 2 rebota; multiplicidad 1 cruza.' },
    ],
  };

  // ---------- Letras, glosario e historia ----------
  const LETRAS = {
    x: 'la entrada: el número que recibe la función', y: 'la salida: la altura de la gráfica',
    f: 'el nombre de una función; f(x) se lee «f de x»', g: 'el nombre de otra función',
    h: 'cuánto se mueve una gráfica a lo ancho, en f(x − h); en la mesa del recipiente, la altura del agua', k: 'cuánto se mueve una gráfica a lo alto, en f(x) + k',
    a: 'el número que va con x² en una parábola, o el número de adelante de un polinomio', b: 'el número que va con x en ax² + bx + c', c: 'la salida de ax² + bx + c cuando x = 0',
    m: 'la pendiente de una recta', n: 'la salida de y = mx + n cuando x = 0; en ⌊x⌋ = n, un entero',
    r: 'una raíz (r₁, r₂, r₃)', V: 'el volumen de agua, en la mesa del recipiente', t: 'un número que se prueba',
  };
  const GLOSARIO = [
    // Idea 1. Ninguno da el rango de x² + 3 (la predicción).
    { termino: 'función', formas: ['función', 'funciones'], def: 'Regla que a cada entrada permitida le asigna una sola salida.', simple: 'Una máquina: metes un número y siempre sale uno solo.', ver: ['rango', 'gráfica'],
      ejemplos: ['f(x) = 2x: a 3 le toca 6, y solo 6.', 'El precio de una carrera según los kilómetros.', 'La fecha de nacimiento de cada alumno del salón.'] },
    { termino: 'rango', def: 'En una función, las salidas que de verdad se obtienen. En una matriz, cuántas filas independientes tiene.', simple: 'Todo lo que puede salir de la función.', ver: ['función'],
      ejemplos: ['El de y = x² es [0; +∞⟩.', 'El de sgn(x) es {−1; 0; 1}.', 'Si una jarra llena mide 18 cm, el de su altura es [0; 18].'] },
    { termino: 'gráfica', formas: ['gráfica', 'gráficas'], def: 'Todos los puntos (x; y) en los que y es la salida de x.', simple: 'El dibujo de la función: la altura dice cuánto sale.', ver: ['función'],
      ejemplos: ['La de y = 2x + 4 es una recta.', 'Si f(1) = 5, pasa por (1; 5).', 'Una vertical nunca la corta dos veces.'] },
    // Idea 2. Ninguno dice dónde está el vértice de x² − 6x + 5 ni que está al medio de dos cortes (la predicción).
    { termino: 'función lineal', formas: ['función lineal', 'funciones lineales'], def: 'Función de la forma y = mx + n: y cambia siempre lo mismo cuando x aumenta 1.', simple: 'La que sube o baja parejo, como una escalera de peldaños iguales.', ver: ['pendiente'],
      ejemplos: ['y = 3x − 2.', 'Un taxi que cobra S/ 4 más S/ 2 por kilómetro.', 'Si m = 0, la salida no cambia: y = 5.'] },
    { termino: 'pendiente', formas: ['pendiente', 'pendientes'], simbolo: 'm', def: 'En una recta, lo que cambia y cuando x aumenta 1.', simple: 'Cuánto sube la recta en cada paso.', ver: ['función lineal'],
      ejemplos: ['En y = 3x − 2 es 3.', 'En y = −x + 1 es −1: la recta baja.', 'De (1; 5) a (3; 11): 6 entre 2 es 3.'] },
    { termino: 'función cuadrática', formas: ['función cuadrática', 'funciones cuadráticas'], def: 'Función y = ax² + bx + c, con a distinto de 0. Su gráfica es una parábola.', simple: 'La que tiene x² como mayor potencia.', ver: ['eje de simetría'],
      ejemplos: ['y = x² + 4.', 'y = −5x² + 20x + 1.', 'y = 2x + 1 no lo es: le falta x².'] },
    { termino: 'eje de simetría', formas: ['eje de simetría'], def: 'Recta vertical que parte la parábola en dos mitades iguales; pasa por el vértice.', simple: 'La línea por donde se dobla la parábola para que coincida.', ver: ['función cuadrática'],
      ejemplos: ['El de y = x² es el eje y.', 'El de y = (x − 4)² es x = 4.', 'A 1 unidad de cada lado, la altura es la misma.'] },
    // Idea 3. Ninguno da el piso de un negativo con decimales (la predicción).
    { termino: 'máximo entero', formas: ['máximo entero', 'piso'], simbolo: '⌊x⌋', def: 'De los números sin decimales que no pasan de x, el mayor.', simple: 'Los años cumplidos: solo cuentan los completos.',
      ejemplos: ['⌊2,9⌋ = 2: no redondea.', '⌊5⌋ = 5.', '⌊0,4⌋ = 0.'] },
    { termino: 'función signo', formas: ['función signo'], simbolo: 'sgn(x)', def: 'Da 1 si x es positivo, −1 si es negativo y 0 si x = 0.', simple: 'Solo dice de qué lado del 0 está el número.',
      ejemplos: ['sgn(50) = 1.', 'sgn(−0,3) = −1.', 'sgn(0) = 0.'] },
    // Idea 4. Ninguno da el dominio de √(x − 4) (la predicción).
    { termino: 'composición', formas: ['composición', 'composiciones', 'componer', 'función compuesta', 'compuesta'], simbolo: 'f∘g', def: 'Meter la salida de una función en otra: (f∘g)(x) = f(g(x)).', simple: 'Dos máquinas en fila: lo que sale de una entra en la otra.', ver: ['función'],
      ejemplos: ['Con f(x) = x + 5 y g(x) = 3x: f(g(2)) = 11.', 'En el otro orden: g(f(2)) = 21.', 'Kilos a soles y soles a dólares.'] },
    { termino: 'cadena', formas: ['cadena'], def: 'Pasos seguidos en los que cada uno usa lo que dejó el anterior.', simple: 'Uno detrás de otro: si se corta uno, no se llega al final.', ver: ['composición'],
      ejemplos: ['2 → g → 6 → f → 11.', 'Lavar, secar y doblar la ropa.', 'En f + g no hay: las dos reciben la misma x.'] },
    // Idea 5. Ninguno dice hacia dónde lleva restar adentro (la predicción).
    { termino: 'traslación', formas: ['traslación', 'traslaciones', 'trasladar'], def: 'Mover una gráfica sin girarla ni deformarla: a lo ancho, a lo alto o las dos cosas.', simple: 'Deslizar el dibujo, sin cambiarlo.', ver: ['reflejo'],
      ejemplos: ['y = x² + 3 es y = x², 3 más arriba.', 'y = √x − 1 es y = √x, 1 más abajo.', 'Deslizar una moneda sobre la mesa.'] },
    { termino: 'reflejo', formas: ['reflejo', 'reflejos', 'refleja'], def: 'La gráfica dada vuelta como en un espejo puesto sobre un eje.', simple: 'La imagen del espejo: a la misma distancia, del otro lado.', ver: ['traslación'],
      ejemplos: ['y = −x² es y = x² vista en el eje x.', '(2; 7) y (2; −7) se reflejan en el eje x.', '(3; 4) y (−3; 4), en el eje y.'] },
    // Idea 6. Ninguno dice qué hace −(x − 1)(x + 1)(x − 2) a la derecha (la predicción).
    { termino: 'término principal', formas: ['término principal', 'términos principales'], def: 'El término de mayor exponente de un polinomio.', simple: 'El que manda cuando x está muy lejos del 0.',
      ejemplos: ['En x³ − 5x es x³.', 'En 7 + 2x⁴ es 2x⁴, aunque se escriba después.', 'En (x − 1)(x + 2) es x².'] },
    { termino: 'rebotar', formas: ['rebotar', 'rebota', 'rebote'], def: 'Tocar el eje x y volver al mismo lado, sin cruzarlo.', simple: 'Como una pelota en el piso: toca y regresa.', ver: ['término principal'],
      ejemplos: ['y = x² lo hace en x = 0.', 'y = (x − 3)² lo hace en x = 3.', 'y = x − 3 no lo hace: cruza.'] },
  ];
  const HISTORIA = {
    texto: 'La idea de función no nació completa. Pasó por problemas de curvas y de cálculo, y en el siglo XVIII Euler la escribió como una expresión analítica. Después se amplió: una función no tiene que ser una fórmula bonita ni una curva continua. Hoy lo decisivo es que cada entrada de su dominio tenga una única salida.',
    pregunta: '¿Toda tabla de valores describe una función?',
    fuente: { titulo: 'O’Connor y Robertson, The function concept — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Functions/' },
  };
  const IDEAS = [dominioRango, cuadratica, especiales, composicion, traslaciones, polinomial];
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo ni de la predicción de su idea, y los cuatro
  // primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (reglas 8 y 15; resuelve-repite).
  // Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · j: el resto entre 4 y la variante no cambian).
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

  return {
    unidad: 'algebra.funciones',
    version: '0.3.0',
    estado: 'completa',
    calidad: 2,
    requiere: ['/nucleo/kit/piezas/ejes.js', '/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-funcion.js', '/nucleo/recipientes3d.js', '/nucleo/kit/piezas/alg-recipiente-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/funciones.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    // Laboratorio: la mesa 3D de los recipientes (Mesa 7) y tres mesas en el plano; mismos ids, controles y valores de antes.
    laboratorio: [mesaRecipiente, mesaTraslacion, mesaParabola, mesaPolinomio],
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'recipiente-3d': ['dominio-rango'],
      'trasladar': ['traslaciones'],
      'parabola': ['cuadratica'],
      'polinomio': ['polinomial'],
    },
    ideas: IDEAS,
  };
});
