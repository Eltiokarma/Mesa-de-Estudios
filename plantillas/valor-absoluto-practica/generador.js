/*
 * Generador «Valor absoluto y radicales»: la práctica de las cinco ideas de algebra.valor-absoluto-y-radicales
 * (contenido/teoria/algebra/valor-absoluto-y-radicales.js). Formato "predicciones" (docs/arquitectura.md). Funciona en
 * el navegador (window.Generadores['valor-absoluto-practica']) y en Node (require). No usa ningún motor ni el código de
 * la teoría: los conjuntos y los números se calculan aquí.
 *
 * Propuesta: docs/etapa12/propuesta-algebra.md §7. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de
 * examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las cinco con el mismo peso.
 *   distancia            distancia (1) · evaluar (2; San Marcos 2025-II) · sin-barras (2) · dos-barras (3)
 *   casos-absoluto       lineal (1) · dos-modulos (2; San Marcos 2024-I) · con-x (2) · cuadratica-abs (3; San Marcos 2022)
 *   inecuacion-absoluto  adentro (1) · afuera (2) · k-especial (2) · enteros (3; San Marcos 2025-I)
 *   radical-ecuacion     raiz-constante (1) · extrana (2) · aislar (2) · dos-raices (3)
 *   radical-inecuacion   menor (1) · mayor (2) · negativo (2) · dos-raices-ineq (3)
 *
 * Notación del curso: intervalos ⟨a; b⟩ y [a; b], ∪, ∅, ℝ y conjuntos {−1; 5}. Colores, solo en la solución: la
 * incógnita y el conjunto solución violeta (x: f), la distancia o el límite turquesa (k: i). Ni carmín ni verde.
 * Datos (contrato, punto 13): la definición del valor absoluto, los casos, las reglas de los tramos, el dominio y
 * cuándo se puede elevar al cuadrado; nunca el paso hecho ni la respuesta.
 * Errores: AL22 y AL23 (parciales) y AL16 (hipótesis) con la fuente del catálogo de ideas erróneas; NR6 y NR4 de
 * plantillas/numeros-reales (hipótesis); los TAL-* son hipótesis de diseño de la teoría. Cada explicación empieza por lo
 * que el alumno hizo bien y dice lo que da su error. La práctica no repite ninguna Predice de la unidad (|x − a| con
 * a = 2 y x = −3; |x − 2| = −3; |x − 1| > 3; √(x + 6) = x; √(x − 1) ≥ −2).
 * Cuentas comprobadas con un recálculo propio en generador.test.js (una grilla fina de números) y casos.json.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'valor-absoluto-practica';
  const TEO = 'contenido/teoria/algebra/valor-absoluto-y-radicales.js';
  const CAT = 'docs/investigacion/algebra-funciones-ideas-erroneas.md';
  const v = P.v;
  const f = x => P.formatear(x, 2);

  // ---- Escritura ----
  function poli(cs) {
    const g = cs.length - 1, out = [];
    cs.forEach((c, i) => { if (c) { const e = g - i, m = Math.abs(c), lit = e === 0 ? '' : e === 1 ? 'x' : 'x²', cuerpo = `${m === 1 && lit ? '' : f(m)}${lit}`; out.push(out.length ? ` ${c < 0 ? '−' : '+'} ${cuerpo}` : `${c < 0 ? '−' : ''}${cuerpo}`); } });
    return out.join('') || '0';
  }
  const lin = (a, b) => poli([a, b]);
  const linTxt = (m, b) => (m < 0 && b > 0 ? `${f(b)} − ${m === -1 ? '' : f(-m)}x` : poli([m, b]));
  const mas = w => (w ? ` ${w > 0 ? '+' : '−'} ${f(Math.abs(w))}` : '');
  const par = w => (w < 0 ? `(${f(w)})` : f(w));
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  const Q = (p, q = 1) => { if (q < 0) { p = -p; q = -q; } const g = mcd(p, q) || 1; return { p: p / g, q: q / g }; };
  const val = z => z.p / z.q;
  const fr = z => (z.q === 1 ? f(z.p) : `${z.p < 0 ? '−' : ''}${Math.abs(z.p)}/${z.q}`);
  const mismo = (a, b) => a.p === b.p && a.q === b.q;
  const llaves = l => { const u = []; for (const z of l.slice().sort((s, t) => val(s) - val(t))) if (!u.some(w => mismo(w, z))) u.push(z); return u.length ? `{${u.map(fr).join('; ')}}` : '∅'; };
  const bd = w => (typeof w === 'object' && w !== null ? fr(w) : f(w));
  const bv = w => (typeof w === 'object' && w !== null ? val(w) : w);
  const trozo = I => (I.a !== null && I.b !== null && bv(I.a) === bv(I.b) ? `{${bd(I.a)}}` : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + bd(I.a)}; ${I.b === null ? '+∞⟩' : bd(I.b) + (I.cb ? ']' : '⟩')}`);
  const conj = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  const T = (a, ca, b, cb) => trozo({ a, ca, b, cb });
  const absX = c => `|x${mas(-c)}|`;
  const absL = (p, q) => `|${lin(p, q)}|`;
  const raizL = (p, q) => `√(${lin(p, q)})`;
  const CMP = { '<': (u, w) => u < w - 1e-12, '≤': (u, w) => u <= w + 1e-12, '>': (u, w) => u > w + 1e-12, '≥': (u, w) => u >= w - 1e-12 };

  const VARS = { x: { nombre: 'la incógnita o el conjunto solución', color: 'f' }, k: { nombre: 'la distancia o el límite', color: 'i' } };
  const Tx = t => v('x', t), Tk = t => v('k', t);

  // ---- Errores ----
  const DOC = { AL22: 'parcial', AL23: 'parcial', AL16: 'hipotesis' };
  const resp = id => ({ respaldo: DOC[id] || 'hipotesis', fuente: DOC[id] ? CAT : TEO });
  const et = (id, texto, explicar) => (texto === null || texto === undefined ? null : Object.assign({ id, clave: texto, texto, explicacion: explicar(texto) }, resp(id)));
  const en = (id, valor, explicar) => (Number.isFinite(valor) ? Object.assign({ id, valor, texto: f(valor), explicacion: explicar(f(valor)) }, resp(id)) : null);

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    absoluto: '|u| es la distancia de u al 0: |u| = u si u ≥ 0; |u| = −u si u < 0',
    distancia: 'La distancia entre x y a es |x − a|',
    restar: 'Restar un negativo es sumar su opuesto: 3 − (−2) = 3 + 2',
    sumar: 'Sumar o restar lo mismo en los dos lados no cambia las soluciones',
    dividir: 'Dividir los dos lados entre un positivo conserva el sentido; entre un negativo, lo invierte',
    casos: 'Si k > 0, |u| = k da u = k o u = −k',
    cero: '|u| = 0 solo si u = 0',
    nunca: 'Una distancia nunca es negativa',
    dosBarras: '|u| = |w| da u = w o u = −w',
    comprobar: 'Un número es solución si, al reemplazarlo, los dos lados dan lo mismo',
    adentro: 'Con k > 0, |u| < k da −k < u < k; con ≤, los bordes entran',
    afuera: 'Con k > 0, |u| > k da u < −k o u > k; con ≥, los bordes entran',
    intervalo: 'Un borde con ⟨ o ⟩ queda fuera del intervalo; con [ o ], entra; ∞ siempre va con ⟨ o ⟩',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …',
    raiz: '√u es el número que no es negativo y que, al cuadrado, da u',
    elevar: '√u = v pide u = v² y, además, v ≥ 0',
    binomio: '(m + n)² = m² + 2mn + n²',
    trinomio: '(x + m)(x + n) = x² + (m + n)x + mn',
    dominio: 'Lo de adentro de una raíz cuadrada tiene que ser 0 o más',
    cuadrar: 'Si los dos lados son 0 o más, elevarlos al cuadrado conserva el sentido',
    t: 'x² = |x|², y con t = |x| la ecuación queda en t',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    distancia: ['distancia', 'evaluar', 'sin-barras', 'dos-barras'],
    'casos-absoluto': ['lineal', 'dos-modulos', 'con-x', 'cuadratica-abs'],
    'inecuacion-absoluto': ['adentro', 'afuera', 'k-especial', 'enteros'],
    'radical-ecuacion': ['raiz-constante', 'extrana', 'aislar', 'dos-raices'],
    'radical-inecuacion': ['menor', 'mayor', 'negativo', 'dos-raices-ineq'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = {
    distancia: 1, evaluar: 2, 'sin-barras': 2, 'dos-barras': 3,
    lineal: 1, 'dos-modulos': 2, 'con-x': 2, 'cuadratica-abs': 3,
    adentro: 1, afuera: 2, 'k-especial': 2, enteros: 3,
    'raiz-constante': 1, extrana: 2, aislar: 2, 'dos-raices': 3,
    menor: 1, mayor: 2, negativo: 2, 'dos-raices-ineq': 3,
  };
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las cinco ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'distancia', 'papel-2': 'lineal', 'papel-3': 'adentro', 'papel-4': 'raiz-constante', 'papel-5': 'menor',
    'papel-6': 'con-x', 'papel-7': 'enteros', 'papel-8': 'extrana' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 4 (o 3) con los que la correcta no queda en el centro ni, si es un número, en un extremo.
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(rng, correcta, errores, numero) {
    const vistos = new Set([correcta.texto]), pool = [];
    for (const x of rng.barajar(errores)) if (!vistos.has(x.texto)) { vistos.add(x.texto); pool.push(x); }
    const bueno = sub => {
      const al = [correcta, ...sub], sc = al.map(a => al.reduce((t, b) => t + distancia(a.texto, b.texto), 0));
      const min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) return false;
      if (numero) { const vs = al.map(a => a.valor); if (correcta.valor === Math.max(...vs) || correcta.valor === Math.min(...vs)) return false; }
      return true;
    };
    for (const k of [4, 3]) for (const sub of subconjuntos(pool, Math.min(k, pool.length))) if (sub.length >= 3 && bueno(sub)) return sub;
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    let alternativas, respuesta;
    if (typeof o.correcta === 'string') {
      const errores = elegirErrores(rng, { texto: o.correcta }, o.errores.filter(Boolean), false);
      if (!errores) return null;
      alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores, rng });
      respuesta = { valor: o.correcta, texto: o.correcta, unidad: '' };
    } else {
      const validos = o.errores.filter(x => x && Number.isFinite(x.valor) && x.valor !== o.correcta);
      const errores = elegirErrores(rng, { texto: f(o.correcta), valor: o.correcta }, validos, true);
      if (!errores) return null;
      alternativas = P.armar({ correcta: o.correcta, errores, rng, negativos: true, texto: x => f(x) });
      respuesta = { valor: o.correcta, unidad: '' };
    }
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta,
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }
  const noCero = (rng, a, b) => { let x = 0; while (x === 0) x = rng.entero(a, b); return x; };
  const PREG_CONJ = ['¿Qué conjunto de números la cumple?'];
  const PREG_SOL = ['¿Cuál es su conjunto solución?'];

  // ======================= Idea 1: valor absoluto es distancia =======================
  function distanciaT(rng) {
    const p = noCero(rng, -9, 9), q = noCero(rng, -9, 9);
    if (p === q || (p === 2 && q === -3) || (p === -3 && q === 2)) return null;
    const d = Math.abs(p - q);
    return {
      enunciado: [`Los números ${f(p)} y ${f(q)} están en la recta numérica.`], pregunta: ['¿Qué distancia hay entre ellos?'],
      datos: [D.distancia, D.restar], correcta: d,
      errores: [
        en('TAL-DIST-NEGATIVA', -d, t => `Bien restar los dos números; en un orden da ${t}. Pero una distancia nunca es negativa.`),
        en('AL22', Math.abs(Math.abs(p) - Math.abs(q)), t => `Bien medir cada número hasta el 0. Pero restar esas distancias da ${t}, que solo sirve si están del mismo lado.`),
        en('TAL-SUMA-CEROS', Math.abs(p) + Math.abs(q), t => `Bien medir cada uno hasta el 0. Pero sumar esas distancias da ${t}, que solo sirve si están a lados distintos.`),
        en('TAL-DESDE-CERO', Math.abs(q), t => `Bien medir desde ${f(q)}. Pero hasta el 0 hay ${t}; la distancia se mide hasta ${f(p)}.`),
      ],
      solucion: [[`|${f(p)} − ${par(q)}| = |${f(p - q)}|.`], ['La distancia es ', Tk(f(d)), '.']],
      _datos: { p, q },
    };
  }
  function evaluar(rng) {
    const p = rng.entero(-9, 9), q = rng.entero(1, 9) * (rng.entero(0, 2) ? 1 : -1), w = -rng.entero(1, 9), e = p - q;
    if (e === 0) return null;
    const V = Math.abs(e) - Math.abs(w);
    return {
      enunciado: [`La expresión es |${f(p)} − ${par(q)}| − |${f(w)}|.`], pregunta: ['¿Cuánto vale?'],
      datos: [D.absoluto, D.restar], correcta: V,
      errores: [
        en('AL22', e - w, t => `Bien restar adentro: da ${f(e)}. Pero las barras quitan el signo; sin ellas sale ${t}.`),
        en('AL22', Math.abs(p) - Math.abs(q) - Math.abs(w), t => `Bien |${f(w)}| = ${f(Math.abs(w))}. Pero las barras no se reparten en una resta; repartidas sale ${t}.`),
        en('TAL-JUNTA', Math.abs(e - w), t => `Bien quitar signos con las barras. Pero son dos barras aparte; juntas en una salen ${t}.`),
        en('TAL-SUMA-BARRA', Math.abs(e) + Math.abs(w), t => `Bien las dos barras. Pero entre ellas hay una resta; sumarlas da ${t}.`),
      ],
      solucion: [[`|${f(e)}| − |${f(w)}| = ${f(Math.abs(e))} − ${f(Math.abs(w))}.`], ['Vale ', Tx(f(V)), '.']],
      _datos: { p, q, w },
    };
  }
  function sinBarras(rng) {
    const c = noCero(rng, -6, 6), mayor = rng.entero(0, 1) === 1, alReves = rng.entero(0, 1) === 1;
    const adentro = alReves ? `${f(c)} − x` : `x${mas(-c)}`;
    const [m, b] = mayor ? [1, -c] : [-1, c], escrito = alReves ? [-1, c] : [1, -c];
    return {
      enunciado: [`Se sabe que x ${mayor ? '>' : '<'} ${f(c)}.`], pregunta: [`¿A qué es igual |${adentro}|?`],
      datos: [D.absoluto], correcta: linTxt(m, b),
      errores: [
        et('AL22', linTxt(escrito[0], escrito[1]), t => `Bien mirar lo de adentro. Pero con x ${mayor ? '>' : '<'} ${f(c)} es negativo, y las barras le cambian el signo; ${t} no.`),
        et('TAL-SIGNO-TODO', linTxt(-1, -c), t => `Bien querer cambiar un signo. Pero ${t} le cambia el signo al ${f(c)} sin cambiar el de x.`),
        et('TAL-SUMA-NUMEROS', linTxt(1, c), t => `Bien quitar las barras. Pero el ${f(c)} no cambia de signo solo; ${t} no es lo de adentro.`),
        et('TAL-SIGNO-X', linTxt(-1, -c) === linTxt(m, b) ? linTxt(1, c) : linTxt(-m, b), t => `Bien mirar el signo. Pero se cambia el signo de todo lo de adentro, no solo el de x; ${t} no.`),
      ],
      solucion: [[`Con x ${mayor ? '>' : '<'} ${f(c)}, ${adentro} es ${m === escrito[0] ? 'positivo: queda igual' : 'negativo: se toma su opuesto'}.`], [`|${adentro}| = `, Tx(linTxt(m, b)), '.']],
      _datos: { c, mayor, alReves },
    };
  }
  function dosBarras(rng) {
    const p = rng.entero(-5, 4), q = p + rng.entero(2, 7), zona = rng.elegir(['medio', 'medio', 'izq', 'der']), op = rng.elegir([1, 1, -1]);
    const s1 = zona === 'izq' ? -1 : 1, s2 = zona === 'der' ? 1 : -1;
    const forma = (u, w) => [u + op * w, -u * p - op * w * q];
    const [m, b] = forma(s1, s2), cond = zona === 'medio' ? `${f(p)} < x < ${f(q)}` : zona === 'izq' ? `x < ${f(p)}` : `x > ${f(q)}`;
    const T2 = l => linTxt(l[0], l[1]);
    return {
      enunciado: [`Se sabe que ${cond}.`], pregunta: [`¿A qué es igual ${absX(p)} ${op > 0 ? '+' : '−'} ${absX(q)}?`],
      datos: [D.absoluto], correcta: T2([m, b]),
      errores: [
        et('AL22', T2(forma(1, 1)), t => `Bien quitar las barras. Pero con ${cond} una de ellas tiene adentro un negativo; sin cambiar su signo sale ${t}.`),
        et('TAL-SIGNO-TODO', T2(forma(-s1, -s2)), t => `Bien cambiar un signo. Pero solo cambia el de adentro negativo; cambiar los dos da ${t}.`),
        et('TAL-SIGNO-OTRO', T2(forma(-s1, s2)), t => `Bien ver que una barra cambia de signo. Pero es la otra; así sale ${t}.`),
        et('TAL-SIGNO-OTRO', T2(forma(s1, -s2)), t => `Bien ver que una barra cambia de signo. Pero es la otra; así sale ${t}.`),
      ],
      solucion: [[`Con ${cond}, cada barra se quita mirando el signo de lo de adentro.`], ['Queda ', Tx(T2([m, b])), '.']],
      _datos: { p, q, zona, op },
    };
  }

  // ======================= Idea 2: ecuación con valor absoluto =======================
  function lineal(rng) {
    const p = rng.elegir([1, 1, 2, 3]), q = rng.entero(-6, 6), tira = rng.entero(0, 9), k = tira < 2 ? -rng.entero(1, 5) : tira < 3 ? 0 : rng.entero(1, 8);
    if (p === 1 && q === -2 && k === -3) return null;
    const uno = Q(k - q, p), otro = Q(-k - q, p), sol = k > 0 ? [uno, otro] : k === 0 ? [uno] : [];
    return {
      enunciado: [`La ecuación es ${absL(p, q)} = ${f(k)}.`], pregunta: PREG_SOL,
      datos: [D.casos, D.cero, D.nunca], correcta: llaves(sol),
      errores: [
        et('AL22', llaves([uno]), t => `Bien despejar ${lin(p, q)} = ${f(k)}. Pero ${k > 0 ? 'falta el caso con el opuesto' : 'con esa x la barra no vale ' + f(k)}; ${t} no.`),
        et('TAL-NEGATIVO', k < 0 ? llaves([uno, otro]) : null, t => `Bien abrir los dos casos. Pero ${f(k)} es negativo y una barra nunca lo es; ${t} no cumple.`),
        et('AL16', llaves([Q(k + q, p), Q(-k + q, p)]), t => `Bien abrir dos casos. Pero el ${f(q)} cambia de signo al pasar; dejarlo igual da ${t}.`),
        et('TAL-SOLO-K', k > 0 ? llaves([Q(k), Q(-k)]) : null, t => `Bien ver que lo de adentro vale ${f(k)} o ${f(-k)}. Pero falta despejar x; ${t} no.`),
        et('TAL-CERO-NADA', '∅', t => `Bien mirar el signo. Pero ${sol.length ? `x = ${fr(uno)} sí cumple` : 'ese es justo el caso'}; ${t} ${sol.length ? 'lo pierde' : 'coincide'}.`),
        et('TAL-CERO-DOS', k === 0 ? llaves([uno, Q(q, p)]) : null, t => `Bien despejar lo de adentro igual a 0. Pero con 0 hay un solo caso; ${t} agrega otro.`),
      ],
      solucion: [[k > 0 ? `${lin(p, q)} = ${f(k)} o ${lin(p, q)} = ${f(-k)}.` : k === 0 ? `${lin(p, q)} = 0.` : `Una barra nunca da ${f(k)}.`], ['S = ', Tx(llaves(sol)), '.']],
      _datos: { p, q, k },
    };
  }
  function dosModulos(rng) {
    const p = rng.elegir([1, 2, 3]), r = rng.elegir([1, 2, 3]), q = rng.entero(-6, 6), s = rng.entero(-6, 6);
    if (p === r || (q === 0 && s === 0)) return null;
    const s1 = Q(s - q, p - r), s2 = Q(-(s + q), p + r);
    if (mismo(s1, s2) || s1.p === 0 || s2.p === 0) return null;
    const suma = (u, w) => Q(u.p * w.q + w.p * u.q, u.q * w.q);
    const S = suma(s1, s2), mal = suma(s1, Q(s - q, p + r)), prod = Q(s1.p * s2.p, s1.q * s2.q);
    return {
      enunciado: [`La ecuación es ${absL(p, q)} = ${absL(r, s)}.`], pregunta: ['¿Cuánto suman sus soluciones?'],
      datos: [D.dosBarras, D.sumar], correcta: fr(S),
      errores: [
        et('AL22', fr(s1), t => `Bien resolver ${lin(p, q)} = ${lin(r, s)}: da ${t}. Pero falta el caso con el opuesto.`),
        et('TAL-CASO-MAL', fr(mal), t => `Bien abrir los dos casos. Pero el opuesto cambia el signo de los dos términos; cambiar uno solo da ${t}.`),
        et('TAL-PRODUCTO', fr(prod), t => `Bien las dos soluciones. Pero piden la suma; ${t} es su producto.`),
        et('TAL-SIGNO-SUMA', fr(Q(-S.p, S.q)), t => `Bien las dos soluciones. Pero al sumarlas cambió el signo: sale ${t}.`),
      ],
      solucion: [[`${lin(p, q)} = ${lin(r, s)} da ${fr(s1)}; ${lin(p, q)} = −(${lin(r, s)}) da ${fr(s2)}.`], ['Suman ', Tx(fr(S)), '.']],
      _datos: { p, q, r, s },
    };
  }
  function conX(rng) {
    const quiere = rng.elegir([0, 0, 1, 2]), p = quiere === 0 ? 1 : rng.elegir([2, 3]), m = quiere === 0 ? 2 : 1, q = rng.entero(-5, 5), c = rng.entero(-6, 4);
    const z1 = Q(c - q, p - m), z2 = Q(-c - q, p + m);
    const ok = z => m * val(z) + c >= -1e-12 && Math.abs(Math.abs(p * val(z) + q) - (m * val(z) + c)) < 1e-9;
    const sol = [z1, z2].filter(ok);
    if ((quiere === 0 && sol.length !== 1) || (quiere === 1 && sol.length !== 2) || (quiere === 2 && sol.length !== 0) || mismo(z1, z2)) return null;
    return {
      enunciado: [`La ecuación es ${absL(p, q)} = ${lin(m, c)}.`], pregunta: PREG_SOL,
      datos: [D.casos, D.nunca, D.comprobar], correcta: llaves(sol),
      errores: [
        et('AL23', llaves([z1, z2]), t => `Bien los dos casos: dan ${fr(z1)} y ${fr(z2)}. Pero hay que comprobar que ${lin(m, c)} no sea negativo; ${t} no lo mira.`),
        et('TAL-UN-CASO', llaves([z1]), t => `Bien resolver ${lin(p, q)} = ${lin(m, c)}. Pero falta el caso con el opuesto; ${t} no.`),
        et('TAL-DESCARTA', '∅', t => `Bien comprobar. Pero ${sol.length ? `x = ${fr(sol[0])} cumple` : 'ese es el resultado'}; ${t} ${sol.length ? 'lo pierde' : 'coincide'}.`),
        et('AL23', llaves([z2]), t => `Bien el caso con el opuesto. Pero hay que comprobar el lado derecho en cada candidato; ${t} no.`),
      ],
      solucion: [[`Casos: ${fr(z1)} y ${fr(z2)}; queda el que deja ${lin(m, c)} en 0 o más.`], ['S = ', Tx(llaves(sol)), '.']],
      _datos: { p, q, m, c },
    };
  }
  // Auditoría (3 dic): antes casi solo salían 0 y 1 soluciones (los demás casos chocaban con los errores y se
  // descartaban). Ahora, como en San Marcos 2022, un valor de |x| negativo y otro positivo (2 soluciones) o 0 (1).
  function cuadAbs(rng) {
    const t1 = -rng.entero(1, 4), t2 = rng.entero(0, 4) < 4 ? rng.entero(1, 7) : 0;
    if (t1 + t2 === 0) return null;
    const s = t1 + t2, pp = t1 * t2, cuenta = l => l.reduce((n, t) => n + t, 0);
    const n = cuenta([t1, t2].map(t => (t > 0 ? 2 : t === 0 ? 1 : 0)));
    return {
      enunciado: [`La ecuación es x² ${s > 0 ? '−' : '+'} ${Math.abs(s) === 1 ? '' : f(Math.abs(s))}|x|${mas(pp)} = 0.`], pregunta: ['¿Cuántas soluciones reales tiene?'],
      datos: [D.t, D.trinomio, '|x| = t, con t > 0, da x = t o x = −t'], correcta: n,
      errores: [
        en('TAL-SOLO-T', 2, t => `Bien hallar los valores de |x|. Pero cada |x| positivo da dos x; contar ${t} es contar los de |x|.`),
        en('TAL-DOS-SIEMPRE', 4, t => `Bien que cada |x| positivo da dos x. Pero ${t1 < 0 ? 'un |x| negativo no da ninguno' : 'un |x| igual a 0 da uno solo'}; ${t} no.`),
        en('TAL-NO-DESCARTA', cuenta([t1, t2].map(t => (t === 0 ? 1 : 2))), t => `Bien contar dos x por cada |x|. Pero un |x| negativo no da ninguno; ${t} lo cuenta.`),
        en('TAL-CERO-DOS', cuenta([t1, t2].map(t => (t >= 0 ? 2 : 0))), t => `Bien descartar un |x| negativo. Pero |x| = 0 da un solo x; ${t} lo cuenta doble.`),
        en('TAL-UNO-MENOS', n - 1, t => `Bien los valores de |x|. Pero cada uno positivo da dos x, uno de cada signo; ${t} pierde uno.`),
        en('TAL-AGREGA-T', n + 1, t => `Bien los x de |x| = ${f(t2)}. Pero ${f(t1)} es un valor de |x|, no de x; agregarlo da ${t}.`),
        en('TAL-DESCARTA', 0, t => `Bien ver que |x| = ${f(t1)} no sirve. Pero |x| = ${f(t2)} sí da soluciones; ${t} no.`),
      ],
      solucion: [[`Con t = |x|: t = ${f(t1)} o t = ${f(t2)}.`], ['Hay ', Tx(f(n)), n === 1 ? ' solución.' : ' soluciones.']],
      _datos: { t1, t2 },
    };
  }

  // ======================= Idea 3: inecuación con valor absoluto =======================
  const adentroI = (lo, hi, ig) => [{ a: lo, b: hi, ca: ig, cb: ig }];
  const afueraI = (lo, hi, ig) => [{ a: null, b: lo, cb: ig }, { a: hi, ca: ig, b: null }];
  function adentro(rng) {
    const c = rng.entero(-5, 5), k = rng.entero(1, 6), rel = rng.elegir(['<', '≤']), ig = rel === '≤', lo = c - k, hi = c + k;
    if (c === 2 && k === 3) return null;
    return {
      enunciado: [`La inecuación es ${absX(c)} ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.distancia, D.adentro, D.intervalo], correcta: conj(adentroI(lo, hi, ig)),
      errores: [
        et('TAL-EXTERIOR', conj(afueraI(lo, hi, !ig)), t => `Bien los bordes ${f(lo)} y ${f(hi)}. Pero «${rel}» pide estar cerca del ${f(c)}; ${t} es lo de afuera.`),
        et('AL22', conj([{ a: null, b: hi, cb: ig }]), t => `Bien resolver sin barras. Pero eso mira un solo lado del ${f(c)}; ${t} no.`),
        et('NR6', conj(adentroI(-c - k, -c + k, ig)), t => `Bien tomar un tramo alrededor de un centro. Pero ${absX(c)} mide desde el ${f(c)}; ${t} mide desde el ${f(-c)}.`),
        et('TAL-BORDE', conj(adentroI(lo, hi, !ig)), t => `Bien el tramo. Pero ${ig ? 'con ≤ los bordes entran' : 'con < los bordes no entran'}; ${t} no.`),
      ],
      solucion: [[`${f(-k)} ${rel} x${mas(-c)} ${rel} ${f(k)}.`], ['S = ', Tx(conj(adentroI(lo, hi, ig))), '.']],
      _datos: { c, k, rel },
    };
  }
  function afuera(rng) {
    const p = rng.elegir([1, 2, 3]), q = rng.entero(-6, 6), k = rng.entero(1, 7), rel = rng.elegir(['>', '≥']), ig = rel === '≥';
    if (p === 1 && q === -1 && k === 3) return null;
    const lo = Q(-k - q, p), hi = Q(k - q, p);
    return {
      enunciado: [`La inecuación es ${absL(p, q)} ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.afuera, D.sumar, D.dividir, D.intervalo], correcta: conj(afueraI(lo, hi, ig)),
      errores: [
        et('TAL-EXTERIOR', conj(adentroI(lo, hi, !ig)), t => `Bien los bordes. Pero «${rel}» pide lejos del 0, los dos tramos de afuera; ${t} es lo de adentro.`),
        et('AL22', conj([{ a: hi, ca: ig, b: null }]), t => `Bien resolver ${lin(p, q)} ${rel} ${f(k)}. Pero falta el otro lado; ${t} no.`),
        et('TAL-FRONTERAS', llaves([lo, hi]), t => `Bien hallar los bordes. Pero piden un tramo, no solo ${t}.`),
        et('TAL-BORDE', conj(afueraI(lo, hi, !ig)), t => `Bien los dos tramos. Pero ${ig ? 'con ≥ los bordes entran' : 'con > los bordes no entran'}; ${t} no.`),
      ],
      solucion: [[`${lin(p, q)} ${ig ? '≤' : '<'} ${f(-k)} o ${lin(p, q)} ${rel} ${f(k)}.`], ['S = ', Tx(conj(afueraI(lo, hi, ig))), '.']],
      _datos: { p, q, k, rel },
    };
  }
  function kEspecial(rng) {
    const p = rng.elegir([1, 2, 3]), q = rng.entero(-6, 6), k = rng.entero(0, 1) ? 0 : -rng.entero(1, 4), rel = rng.elegir(['<', '≤', '>', '≥']);
    const z = Q(-q, p);
    let bien;
    if (k < 0) bien = rel === '<' || rel === '≤' ? '∅' : 'ℝ';
    else bien = rel === '<' ? '∅' : rel === '≤' ? llaves([z]) : rel === '≥' ? 'ℝ' : conj([{ a: null, b: z }, { a: z, b: null }]);
    const ciego = k < 0 ? (rel === '<' || rel === '≤' ? conj(adentroI(Q(k - q, p), Q(-k - q, p), rel === '≤')) : conj(afueraI(Q(k - q, p), Q(-k - q, p), rel === '≥'))) : null;
    return {
      enunciado: [`La inecuación es ${absL(p, q)} ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.nunca, D.cero, D.intervalo], correcta: bien,
      errores: [
        et('TAL-NEGATIVO', ciego, t => `Bien la forma de los tramos. Pero sirve con un número positivo; con ${f(k)} se compara directo, y ${t} no.`),
        et('TAL-EXTERIOR', bien === '∅' ? 'ℝ' : '∅', t => `Bien comparar la barra con ${f(k)}. Pero una barra vale 0 o más; ${t} no.`),
        et('TAL-BORDE', bien === llaves([z]) ? '∅' : llaves([z]), t => `Bien ver que la barra vale 0 en x = ${fr(z)}. Pero ${t} no es lo que pide «${rel} ${f(k)}».`),
        et('TAL-BORDE', conj([{ a: null, b: z }, { a: z, b: null }]), t => `Bien ver que la barra vale 0 solo en x = ${fr(z)}. Pero ese punto ${CMP[rel](0, k) ? 'también cumple' : 'tampoco cumple'}; ${t} no.`),
      ],
      solucion: [[`La barra vale 0 o más, y 0 solo en x = ${fr(z)}.`], ['S = ', Tx(bien), '.']],
      _datos: { p, q, k, rel },
    };
  }
  function enteros(rng) {
    const p = rng.elegir([2, 3]), q = rng.entero(-7, 9), k = rng.entero(2, 9), rel = rng.elegir(['<', '≤']);
    const cuenta = ig => { let n = 0; for (let t = -100; t <= 100; t++) if (CMP[ig ? '≤' : '<'](Math.abs(p * t - q), k)) n++; return n; };
    const n = cuenta(rel === '≤');
    return {
      enunciado: [`La inecuación es |${lin(p, -q)}| ${rel} ${f(k)}.`], pregunta: ['¿Cuántos números enteros la cumplen?'],
      datos: [D.adentro, D.sumar, D.dividir, D.entero], correcta: n,
      errores: [
        en('TAL-BORDE', cuenta(rel !== '≤'), t => `Bien el tramo. Pero ${rel === '≤' ? 'con ≤ los bordes entran' : 'con < los bordes no entran'}; contando al revés salen ${t}.`),
        en('TAL-SIN-DIVIDIR', rel === '≤' ? 2 * k + 1 : 2 * k - 1, t => `Bien el tramo para ${f(p)}x. Pero falta dividir entre ${f(p)}; sin dividir salen ${t}.`),
        en('TAL-UN-LADO', n + 1, t => `Bien el tramo. Pero ${t} cuenta un entero de más en un borde.`),
        en('TAL-UN-LADO', n - 1, t => `Bien el tramo. Pero ${t} deja fuera un entero que sí cumple.`),
      ],
      solucion: [[`${f(-k)} ${rel} ${lin(p, -q)} ${rel} ${f(k)} da ${fr(Q(q - k, p))} ${rel} x ${rel} ${fr(Q(q + k, p))}.`], ['Hay ', Tx(f(n)), ' enteros.']],
      _datos: { p, q, k, rel },
    };
  }

  // ======================= Idea 4: ecuación con radicales =======================
  function raizConstante(rng) {
    const p = rng.elegir([1, 1, 2, 3]), q = rng.entero(-6, 6), k = rng.entero(0, 4) ? rng.entero(1, 6) : -rng.entero(1, 3);
    const sol = k >= 0 ? [Q(k * k - q, p)] : [];
    return {
      enunciado: [`La ecuación es ${raizL(p, q)} = ${f(k)}.`], pregunta: PREG_SOL,
      datos: [D.elevar, D.sumar, D.raiz], correcta: llaves(sol),
      errores: [
        et('TAL-SIN-CUADRAR', llaves([Q(k - q, p)]), t => `Bien despejar x. Pero falta elevar al cuadrado; sin elevar sale ${t}.`),
        et('AL16', llaves([Q(k * k + q, p)]), t => `Bien elevar al cuadrado. Pero el ${f(q)} cambia de signo al pasar; ${t} no.`),
        et('TAL-EXTRANA', k < 0 ? llaves([Q(k * k - q, p)]) : null, t => `Bien elevar al cuadrado. Pero una raíz nunca es negativa: con ${t} la raíz vale ${f(-k)}.`),
        et('TAL-DOBLE', k >= 0 ? llaves([Q(2 * k - q, p)]) : null, t => `Bien querer elevar. Pero ${f(k)}² es ${f(k)} por ${f(k)}, no por 2; ${t} no.`),
        et('TAL-DESCARTA', k >= 0 ? '∅' : llaves([Q(-q, p)]), t => `Bien mirar el signo. Pero ${t} no cumple la ecuación.`),
      ],
      solucion: [[k >= 0 ? `Se eleva al cuadrado: ${lin(p, q)} = ${f(k * k)}.` : `Una raíz nunca es negativa.`], ['S = ', Tx(llaves(sol)), '.']],
      _datos: { p, q, k },
    };
  }
  const cumpleR = (K, m) => z => z + K >= 0 && z + m >= 0 && Math.abs(Math.sqrt(z + K) - (z + m)) < 1e-9;
  const setTxt = l => (l.length ? `{${l.map(f).join('; ')}}` : '∅');
  function extranaBase(rng, aislar) {
    const m = rng.entero(-3, 3), r1 = rng.entero(-5, 6), r2 = 1 - 2 * m - r1, K = m * m - r1 * r2;
    if (r1 === r2 || K < -6 || K > 12 || (K === 6 && m === 0) || (aislar && m === 0)) return null;
    const ok = cumpleR(K, m), cand = [r1, r2].sort((a, b) => a - b), sol = cand.filter(ok);
    const quiere = rng.elegir([0, 0, 1]);
    if ((quiere === 0 && sol.length !== 1) || (quiere === 1 && sol.length === 1)) return null;
    const enun = aislar ? `√(x${mas(K)})${mas(-m)} = x` : `√(x${mas(K)}) = x${mas(m)}`;
    return {
      enunciado: [`La ecuación es ${enun}.`], pregunta: PREG_SOL,
      datos: [D.elevar, D.binomio, D.trinomio, D.comprobar], correcta: setTxt(sol),
      errores: [
        et('TAL-EXTRANA', setTxt(cand), t => `Bien elevar y resolver: salen ${f(cand[0])} y ${f(cand[1])}. Pero hay que comprobar cada uno en la de partida; ${t} no.`),
        et('TAL-DESCARTA', sol.length ? '∅' : setTxt([cand[1]]), t => `Bien comprobar. Pero ${sol.length ? `${f(sol[0])} sí cumple` : `${f(cand[1])} deja el lado derecho negativo`}; ${t} no.`),
        et('TAL-EXTRANA', setTxt(cand.filter(z => !sol.includes(z))), t => `Bien elevar. Pero ${t} cumple la elevada y no la de partida.`),
        et('TAL-DESCARTA', sol.length === 2 ? setTxt([cand[0]]) : null, t => `Bien comprobar. Pero ${f(cand[1])} también cumple; ${t} lo pierde.`),
        et('TAL-UN-CANDIDATO', setTxt([cand[0]]), t => `Bien elevar al cuadrado. Pero ${t} se queda con un candidato sin probarlo.`),
      ],
      solucion: [[`${aislar ? 'Se deja sola la raíz y se eleva' : 'Se eleva'}: salen ${f(cand[0])} y ${f(cand[1])}.`], ['Se comprueba cada uno: S = ', Tx(setTxt(sol)), '.']],
      _datos: { K, m, aislar },
    };
  }
  const extrana = rng => extranaBase(rng, false), aislar = rng => extranaBase(rng, true);
  function dosRaices(rng) {
    const resta = rng.entero(0, 1) === 1, d = rng.elegir([1, 2, 3]), s = resta ? rng.entero(1, 4) : rng.entero(-2, d === 3 ? 1 : 0);
    const pp = resta ? 2 * d * s + d * d : d * d - 2 * d * s;
    if (pp <= 0) return null;
    const bien = s >= 0 ? `{${f(s * s)}}` : '∅';
    return {
      enunciado: [`La ecuación es √(x + ${f(pp)}) ${resta ? '−' : '+'} √x = ${f(d)}.`], pregunta: PREG_SOL,
      datos: [D.elevar, D.binomio, D.sumar, D.comprobar], correcta: bien,
      errores: [
        et('TAL-NO-ELEVA', `{${f(s)}}`, t => `Bien llegar a √x = ${f(s)}. Pero falta elevar otra vez; ${t} no.`),
        et('TAL-EXTRANA', s < 0 ? `{${f(s * s)}}` : null, t => `Bien elevar dos veces. Pero venía de √x = ${f(s)}, negativo; ${t} no cumple.`),
        et('TAL-DESCARTA', s >= 0 ? '∅' : null, t => `Bien comprobar. Pero x = ${f(s * s)} sí cumple; ${t} lo pierde.`),
        et('TAL-OLVIDA-PRODUCTO', `{${f(pp)}}`, t => `Bien querer elevar. Pero el doble producto no se pierde; ${t} no.`),
        et('TAL-SIGNO', `{${f((s + d) * (s + d))}}`, t => `Bien elevar. Pero el doble producto lleva su signo; ${t} no.`),
      ],
      solucion: [['Se aísla una raíz, se eleva, se aísla √x y se vuelve a elevar.'], [`√x = ${f(s)}: S = `, Tx(bien), '.']],
      _datos: { resta, d, pp },
    };
  }

  // ======================= Idea 5: inecuación con radicales =======================
  function menor(rng) {
    const pp = rng.entero(-3, 5), k = rng.entero(1, 4), rel = rng.elegir(['<', '≤']), ig = rel === '≤';
    const ini = -pp, fin = k * k - pp;
    return {
      enunciado: [`La inecuación es √(x${mas(pp)}) ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.dominio, D.cuadrar, D.sumar, D.intervalo], correcta: T(ini, true, fin, ig),
      errores: [
        et('TAL-DOMINIO', T(null, false, fin, ig), t => `Bien elevar. Pero con x menor que ${f(ini)} la raíz no existe; ${t} los incluye.`),
        et('TAL-SIN-CUADRAR', T(ini, true, k - pp, ig), t => `Bien empezar en ${f(ini)}. Pero falta elevar al cuadrado; ${t} no.`),
        et('NR4', T(ini, true, fin, !ig), t => `Bien el tramo. Pero en ${f(fin)} la raíz vale justo ${f(k)}: ${ig ? 'entra' : 'no entra'}; ${t} no.`),
        et('TAL-SOLO-DOMINIO', T(ini, true, null, false), t => `Bien el dominio. Pero además la raíz tiene que quedar bajo ${f(k)}; ${t} no.`),
      ],
      solucion: [[`Dominio: x ≥ ${f(ini)}. Elevando: x${mas(pp)} ${rel} ${f(k * k)}.`], ['S = ', Tx(T(ini, true, fin, ig)), '.']],
      _datos: { p: 1, q: pp, k, rel },
    };
  }
  function mayor(rng) {
    const p = rng.elegir([1, 2, 3]), q = rng.entero(-4, 6), k = rng.entero(1, 4), rel = rng.elegir(['>', '≥']), ig = rel === '≥';
    const ini = Q(-q, p), fin = Q(k * k - q, p);
    return {
      enunciado: [`La inecuación es ${raizL(p, q)} ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.dominio, D.cuadrar, D.sumar, D.dividir, D.intervalo], correcta: T(fin, ig, null, false),
      errores: [
        et('TAL-SOLO-DOMINIO', T(ini, true, null, false), t => `Bien el dominio. Pero ahí la raíz vale 0, que no es ${rel} ${f(k)}; ${t} no.`),
        et('TAL-SIN-CUADRAR', T(Q(k - q, p), ig, null, false), t => `Bien despejar. Pero falta elevar al cuadrado; ${t} no.`),
        et('NR4', T(fin, !ig, null, false), t => `Bien el borde. Pero ${ig ? 'con ≥ entra' : 'con > no entra'}; ${t} no.`),
        et('TAL-VOLTEA', T(ini, true, fin, !ig), t => `Bien el dominio y el borde. Pero ${t} es donde la raíz es menor que ${f(k)}.`),
      ],
      solucion: [[`Elevando: ${lin(p, q)} ${rel} ${f(k * k)}.`], ['S = ', Tx(T(fin, ig, null, false)), '.']],
      _datos: { p, q, k, rel },
    };
  }
  function negativo(rng) {
    const pp = rng.entero(-3, 4), k = -rng.entero(1, 3), rel = rng.elegir(['<', '≤', '>', '≥']), m = rel === '<' || rel === '≤';
    if (pp === -1 && k === -2 && rel === '≥') return null;
    const ini = -pp, bien = m ? '∅' : T(ini, true, null, false);
    return {
      enunciado: [`La inecuación es √(x${mas(pp)}) ${rel} ${f(k)}.`], pregunta: PREG_CONJ,
      datos: [D.dominio, D.raiz, D.cuadrar, D.intervalo], correcta: bien,
      errores: [
        et(m ? 'TAL-NEGATIVO' : 'TAL-DOMINIO', m ? T(ini, true, null, false) : 'ℝ', t => m ? `Bien el dominio. Pero una raíz nunca es ${rel} ${f(k)}; ${t} no.` : `Bien que la raíz supera a ${f(k)}. Pero antes de ${f(ini)} no existe; ${t} no.`),
        et('TAL-CUADRAR', m ? T(ini, true, k * k - pp, rel === '≤') : T(k * k - pp, rel === '≥', null, false), t => `Bien querer elevar. Pero ${f(k)} es negativo y elevar no conserva el sentido; ${t} no.`),
        et('TAL-NEGATIVO', m ? 'ℝ' : '∅', t => `Bien comparar con un negativo. Pero una raíz vale 0 o más; ${t} no.`),
      ],
      solucion: [[m ? `Una raíz nunca es ${rel} ${f(k)}.` : `La raíz vale 0 o más: todo el dominio, x ≥ ${f(ini)}.`], ['S = ', Tx(bien), '.']],
      _datos: { p: 1, q: pp, k, rel },
    };
  }
  function dosRaicesIneq(rng) {
    const pp = rng.entero(-3, 5), qq = rng.entero(-2, 8), rel = rng.elegir(['<', '≤', '>', '≥']), ig = rel === '≤' || rel === '≥', m = rel === '<' || rel === '≤';
    if (pp + qq < 2) return null;
    const ini = -pp, c = Q(qq - pp, 2), bien = m ? T(ini, true, c, ig) : T(c, ig, qq, true);
    return {
      enunciado: [`La inecuación es √(x${mas(pp)}) ${rel} √(${f(qq)} − x).`], pregunta: PREG_CONJ,
      datos: [D.dominio, D.cuadrar, D.sumar, D.dividir, D.intervalo], correcta: bien,
      errores: [
        et('TAL-DOMINIO', m ? T(null, false, c, ig) : T(c, ig, null, false), t => `Bien elevar: el borde es ${fr(c)}. Pero las dos raíces tienen que existir; ${t} no lo mira.`),
        et('TAL-SOLO-DOMINIO', T(ini, true, qq, true), t => `Bien los dos dominios. Pero además hay que comparar las raíces; ${t} no.`),
        et('TAL-VOLTEA', m ? T(c, !ig, qq, true) : T(ini, true, c, !ig), t => `Bien el borde y los dominios. Pero ${t} es el otro lado.`),
        et('TAL-BORDE', m ? T(ini, true, c, !ig) : T(c, !ig, qq, true), t => `Bien el tramo. Pero en ${fr(c)} las raíces son iguales: ${ig ? 'entra' : 'no entra'}; ${t} no.`),
      ],
      solucion: [[`Dominios: ${f(ini)} ≤ x ≤ ${f(qq)}. Elevando: x ${rel} ${fr(c)}.`], ['S = ', Tx(bien), '.']],
      _datos: { p: pp, q: qq, rel },
    };
  }

  const CONSTRUIR = {
    distancia: distanciaT, evaluar, 'sin-barras': sinBarras, 'dos-barras': dosBarras,
    lineal, 'dos-modulos': dosModulos, 'con-x': conX, 'cuadratica-abs': cuadAbs,
    adentro, afuera, 'k-especial': kEspecial, enteros,
    'raiz-constante': raizConstante, extrana, aislar, 'dos-raices': dosRaices,
    menor, mayor, negativo, 'dos-raices-ineq': dosRaicesIneq,
  };

  return { id: ID, titulo: 'Valor absoluto y radicales', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
