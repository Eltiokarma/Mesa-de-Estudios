/*
 * Generador «Sucesiones y series»: la práctica de las seis ideas de algebra.sucesiones-y-series
 * (contenido/teoria/algebra/sucesiones-y-series.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['sucesiones-practica']) y en Node (require). No usa ningún motor ni el código de la
 * teoría: las cuentas se hacen aquí, con fracciones exactas, y generador.test.js las rehace por otro camino.
 *
 * Propuesta: docs/etapa19/propuesta-algebra-sucesiones.md. Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos,
 * 3 de examen). generar(semilla, { idea }) da solo los de esa idea; sin idea, las seis con el mismo peso.
 *   progresiones      pa-termino (1) · pg-termino (2) · dos-terminos (3)
 *   suma-parcial      sn-termino (1) · suma-pa (2) · tramo (3)
 *   telescopica       tel-uno (1) · tel-salto (2) · tel-dos (3)
 *   limite            lim-cociente (1) · lim-grados (2) · lim-potencias (3)
 *   recurrencia       rec-terminos (1) · rec-fijo (2) · rec-fibo (3)
 *   serie-geometrica  serie-suma (1) · serie-cola (2) · serie-razon (3)
 *
 * Colores, como en la teoría: el término aₙ naranja (o), la diferencia d y la razón r turquesa (i), lo que se pide
 * violeta (f); n y los números en tinta.
 * Datos (contrato, punto 13): las definiciones y fórmulas que hacen falta; nunca el paso hecho ni la respuesta.
 * Errores: SYS-* son hipótesis de diseño (los mismos de la teoría); cada explicación empieza por lo que el alumno hizo
 * bien y dice lo que da su error. La práctica no repite ninguna Predice de la unidad.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'sucesiones-practica';
  const TEO = 'contenido/teoria/algebra/sucesiones-y-series.js';
  const v = P.v;

  // ---- Fracciones exactas: [numerador, denominador], con el denominador positivo ----
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(n, d); return [n / g, d / g]; };
  const fs = (a, b) => Fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const fm = (a, b) => Fr(a[0] * b[0], a[1] * b[1]);
  const fd = (a, b) => Fr(a[0] * b[1], a[1] * b[0]);
  const neg = n => (n < 0 ? `−${-n}` : String(n));
  const tx = q => (q[1] === 1 ? neg(q[0]) : `${neg(q[0])}/${q[1]}`);
  const val = q => q[0] / q[1];
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', n: 'ₙ', m: 'ₘ', k: 'ₖ', '+': '₊', '−': '₋' };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ', '+': '⁺', '−': '⁻' };
  const sub = k => String(k).split('').map(c => SUB[c] || c).join('');
  const sup = k => String(k).split('').map(c => SUP[c] || c).join('');
  const lista = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''));
  const masMenos = (txt, c) => (c < 0 ? `${txt} − ${-c}` : `${txt} + ${c}`);

  const VARS = { a: { nombre: 'término', color: 'o' }, d: { nombre: 'paso o factor', color: 'i' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const TA = k => v('a', `a${sub(k)}`), TD = t => v('d', t), TX = t => v('X', t);

  // ---- Errores ----
  const resp = () => ({ respaldo: 'hipotesis', fuente: TEO });
  const er = (id, q, explicar) => {
    if (q === null || q === undefined) return null;
    const t = typeof q === 'string' ? q : tx(q);
    return Object.assign({ id, clave: t, texto: t, valor: typeof q === 'string' ? NaN : val(q), explicacion: explicar(t) }, resp());
  };

  // ---- Datos que se repiten (herramientas, no el paso hecho) ----
  const D = {
    pa: 'En una progresión aritmética: aₙ = a₁ + (n − 1)d',
    pg: 'En una progresión geométrica: aₙ = a₁ · rⁿ⁻¹',
    dPa: 'La diferencia d es lo que se suma de un término al siguiente',
    sn: 'Sₙ es la suma de los n primeros términos: a₁ + a₂ + … + aₙ',
    an: 'Desde n = 2: aₙ = Sₙ − Sₙ₋₁; además a₁ = S₁',
    gauss: 'Suma de n términos de una aritmética: n(a₁ + aₙ)/2',
    tramo: 'Del lugar m al lugar n: Sₙ − Sₘ₋₁',
    desc1: '1/(k(k + 1)) = 1/k − 1/(k + 1)',
    descD: '1/(k(k + p)) = (1/p)(1/k − 1/(k + p)), con p lo que se separan los dos factores',
    cancela: 'En una suma telescópica se anulan los términos de en medio',
    grado: 'Al crecer n, en un polinomio manda el término de mayor grado',
    cero: 'Un número fijo entre algo que crece sin tope se acerca a 0',
    potencia: 'Si 0 < q < 1, qⁿ se acerca a 0 al crecer n',
    rec: 'Cada término sale del anterior con la regla dada',
    fijo: 'Si la sucesión converge a L, L cumple la misma regla: L = αL + β',
    fibo: 'Cada término desde el tercero es la suma de los dos anteriores',
    serie: 'Serie geométrica con |r| < 1: S = (primer término)/(1 − r)',
    razon: 'La razón r es el cociente de un término entre el anterior',
  };

  // ---- Tipos por idea ----
  const TIPOS_POR_IDEA = {
    progresiones: ['pa-termino', 'pg-termino', 'dos-terminos'],
    'suma-parcial': ['sn-termino', 'suma-pa', 'tramo'],
    telescopica: ['tel-uno', 'tel-salto', 'tel-dos'],
    limite: ['lim-cociente', 'lim-grados', 'lim-potencias'],
    recurrencia: ['rec-terminos', 'rec-fijo', 'rec-fibo'],
    'serie-geometrica': ['serie-suma', 'serie-cola', 'serie-razon'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-8»): las seis ideas, con las de examen al final.
  const PAPEL = { 'papel-1': 'pa-termino', 'papel-2': 'sn-termino', 'papel-3': 'tel-uno', 'papel-4': 'lim-cociente', 'papel-5': 'rec-fijo',
    'papel-6': 'serie-cola', 'papel-7': 'dos-terminos', 'papel-8': 'tramo' };

  // Las Predice de la unidad, que la práctica no repite (sus números).
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  const PREDICE = [/\b4, \?, 16\b/, /n² \+ 6n/, /1\/\(9 · 11\)/, /\(5n \+ 1\)\/\(n \+ 2\)/, /aₙ\/3 \+ 6/, /1 \+ 1\/2 \+ 1\/3/];
  const repitePredice = pr => PREDICE.some(re => re.test(plano([pr.enunciado, pr.pregunta])));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    let tipo = !o.idea && PAPEL[String(semilla)];
    if (!tipo) { const idea = TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS); tipo = rng.elegir(TIPOS_POR_IDEA[idea]); }
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && !repitePredice(pr) && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  // Qué errores van: 3 o 4, con los que la correcta no queda en el centro ni, si todas son números, en un extremo.
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegirErrores(rng, correcta, errores) {
    const vistos = new Set([correcta.texto]), pool = [];
    for (const x of rng.barajar(errores)) if (!vistos.has(x.texto)) { vistos.add(x.texto); pool.push(x); }
    const bueno = s => {
      const al = [correcta, ...s], sc = al.map(a => al.reduce((t, b) => t + distancia(a.texto, b.texto), 0));
      const min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) return false;
      const vs = al.map(a => a.valor);
      if (vs.every(Number.isFinite) && (correcta.valor === Math.max(...vs) || correcta.valor === Math.min(...vs))) return false;
      return true;
    };
    for (const k of [4, 3]) for (const s of rng.barajar(subconjuntos(pool, Math.min(k, pool.length)))) if (s.length >= 3 && bueno(s)) return s;
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    const ct = typeof o.correcta === 'string' ? o.correcta : tx(o.correcta);
    const cv = typeof o.correcta === 'string' ? NaN : val(o.correcta);
    const errores = elegirErrores(rng, { texto: ct, valor: cv }, o.errores.filter(Boolean));
    if (!errores) return null;
    const alternativas = P.armarTexto({ correcta: { clave: ct, texto: ct }, errores, rng });
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    const variables = Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])]));
    return {
      id: `${ID}#${semilla}`, variables, enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos,
      alternativas, solucion: o.solucion, respuesta: { valor: ct, texto: ct, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= Idea 1: tres términos y progresiones =======================
  function paTermino(rng) {
    const a1 = rng.entero(-9, 15), d = rng.elegir([-4, -3, -2, 2, 3, 4, 5, 6, 7]), n = rng.entero(8, 30);
    const an = a1 + (n - 1) * d;
    const ts = [0, 1, 2, 3].map(k => neg(a1 + k * d));
    return {
      enunciado: [`Una progresión aritmética empieza así: ${ts.join(', ')}…`],
      pregunta: ['¿Cuánto vale el término de lugar ', `${n}`, ', ', TA(n), '?'],
      datos: [D.pa, D.dPa], correcta: Fr(an),
      errores: [
        er('SYS-N-SIN-RESTA', Fr(a1 + n * d), t => `Bien la diferencia, ${neg(d)}. Pero del 1.º al ${n}.º hay ${n - 1} saltos, no ${n}; con ${n} da ${t}.`),
        er('SYS-OLVIDA-A1', Fr((n - 1) * d), t => `Bien los ${n - 1} saltos. Pero se parte de ${neg(a1)}, no de 0; sin él da ${t}.`),
        er('SYS-N-POR-D', Fr(n * d), t => `Bien la diferencia. Pero ${n} por ${neg(d)} olvida el primer término y cuenta un salto de más: da ${t}.`),
        er('SYS-SALTO-MENOS', Fr(a1 + (n - 2) * d), t => `Bien partir del primer término. Pero del 1.º al ${n}.º hay ${n - 1} saltos; con ${n - 2} da ${t}.`),
      ],
      solucion: [[TA(n), ` = ${neg(a1)} + ${n - 1} · ${d < 0 ? `(${neg(d)})` : d}`], [TA(n), ' = ', TX(neg(an)), '.']],
      _datos: { a1, d, n },
    };
  }
  function pgTermino(rng) {
    const a1 = rng.elegir([1, 2, 3, 5, -2, -3]), r = rng.elegir([2, 3, -2]), k = rng.entero(5, r === 3 ? 7 : 9);
    const ak = a1 * r ** (k - 1);
    const ts = [0, 1, 2].map(j => neg(a1 * r ** j));
    return {
      enunciado: [`Los tres primeros términos de una progresión geométrica son ${lista(ts)}.`],
      pregunta: ['¿Cuánto vale ', TA(k), '?'],
      datos: [D.pg, D.razon], correcta: Fr(ak),
      errores: [
        er('SYS-POT-N', Fr(a1 * r ** k), t => `Bien la razón, ${neg(r)}. Pero del 1.º al ${k}.º se multiplica ${k - 1} veces, no ${k}: da ${t}.`),
        er('SYS-SUMA-RAZON', Fr(a1 + (k - 1) * r), t => `Bien la razón. Pero en una geométrica se multiplica por ella, no se suma: sumando da ${t}.`),
        er('SYS-POT-MENOS', Fr(a1 * r ** (k - 2)), t => `Bien partir del primero. Pero del 1.º al ${k}.º hay ${k - 1} pasos; con ${k - 2} da ${t}.`),
        er('SYS-OLVIDA-A1', a1 === 1 ? null : Fr(r ** (k - 1)), t => `Bien la potencia de la razón. Pero falta multiplicar por el primer término, ${neg(a1)}: sin él da ${t}.`),
      ],
      solucion: [[`Razón: ${ts[1]} ÷ ${a1 < 0 ? `(${ts[0]})` : ts[0]} = `, TD(neg(r)), '.'], [TA(k), ` = ${neg(a1)} · ${r < 0 ? `(${neg(r)})` : r}${sup(k - 1)} = `, TX(neg(ak)), '.']],
      _datos: { a1, r, k },
    };
  }
  function dosTerminos(rng) {
    const m = rng.entero(2, 5), n = m + rng.entero(3, 6), d = rng.elegir([-5, -3, -2, 2, 3, 4, 6]), a1 = rng.entero(-6, 12);
    const k = n + rng.entero(4, 12);
    const A = a1 + (m - 1) * d, B = a1 + (n - 1) * d, ak = a1 + (k - 1) * d;
    const dMal = Fr(B - A, n - m + 1);
    const saltos = fs(Fr(B), fm(dMal, Fr(k - n)));
    return {
      enunciado: ['En una progresión aritmética, ', TA(m), ` = ${neg(A)} y `, TA(n), ` = ${neg(B)}.`],
      pregunta: ['¿Cuánto vale ', TA(k), '?'],
      datos: [D.pa, 'Entre los lugares m y n hay n − m saltos de d'], correcta: Fr(ak),
      errores: [
        er('SYS-SALTOS', saltos[1] === 1 ? saltos : null, t => `Bien partir de ${neg(B)}. Pero de ${m} a ${n} hay ${n - m} saltos, no ${n - m + 1}; así la diferencia sale mal y da ${t}.`),
        er('SYS-DIFERENCIA', Fr(d), t => `Bien: ${t} es la diferencia d. Pero se pide el término de lugar ${k}.`),
        er('SYS-N-SIN-RESTA', Fr(B + (k - n + 1) * d), t => `Bien la diferencia, ${neg(d)}. Pero de ${n} a ${k} hay ${k - n} saltos; con ${k - n + 1} da ${t}.`),
        er('SYS-DESDE-1', Fr(A + (k - 1) * d), t => `Bien la diferencia. Pero se sumaron ${k - 1} saltos desde el lugar ${m}, como si fuera el 1.º: da ${t}.`),
      ],
      solucion: [[`De ${m} a ${n} hay ${n - m} saltos: d = (${neg(B)} − ${A < 0 ? `(${neg(A)})` : A}) ÷ ${n - m} = `, TD(neg(d)), '.'],
        [TA(k), ` = ${neg(B)} + ${k - n} · ${d < 0 ? `(${neg(d)})` : d} = `, TX(neg(ak)), '.']],
      _datos: { m, n, k, A, B },
    };
  }

  // ======================= Idea 2: la suma hasta el lugar n =======================
  const polTxt = (p, q) => `${p === 1 ? '' : p}n²${q ? (q < 0 ? ` − ${q === -1 ? '' : -q}n` : ` + ${q === 1 ? '' : q}n`) : ''}`;
  function snTermino(rng) {
    const p = rng.entero(1, 5), q = rng.entero(-3, 7), m = rng.entero(4, 12);
    if (p === 1 && q === 6) return null;
    const S = k => p * k * k + q * k;
    if (S(1) <= 0) return null;
    return {
      enunciado: ['La suma de los n primeros términos de una sucesión es Sₙ = ', polTxt(p, q), '.'],
      pregunta: ['¿Cuánto vale ', TA(m), '?'],
      datos: [D.sn, D.an], correcta: Fr(S(m) - S(m - 1)),
      errores: [
        er('SYS-SN-ES-AN', Fr(S(m)), t => `Bien reemplazar n = ${m}. Pero S${sub(m)} = ${t} es la suma de los ${m} primeros, no el término ${m}.`),
        er('SYS-RESTA-SIGUIENTE', Fr(S(m + 1) - S(m)), t => `Bien restar dos sumas seguidas. Pero S${sub(m + 1)} − S${sub(m)} es el término ${m + 1}: da ${t}.`),
        er('SYS-PROMEDIO', S(m) % m === 0 ? Fr(S(m) / m) : null, t => `Bien calcular S${sub(m)}. Pero dividirla entre ${m} da el promedio de los términos, ${t}, no el término ${m}.`),
        er('SYS-RESTA-DOS', Fr(S(m) - S(m - 2)), t => `Bien restar sumas. Pero S${sub(m)} − S${sub(m - 2)} junta dos términos, el ${m - 1} y el ${m}: da ${t}.`),
      ],
      solucion: [[`S${sub(m)} = ${S(m)} y S${sub(m - 1)} = ${S(m - 1)}.`], [TA(m), ` = ${S(m)} − ${S(m - 1)} = `, TX(neg(S(m) - S(m - 1))), '.']],
      _datos: { p, q, m },
    };
  }
  function sumaPa(rng) {
    const a1 = rng.entero(1, 15), d = rng.entero(2, 7), n = rng.entero(10, 30);
    const an = a1 + (n - 1) * d, S = n * (a1 + an) / 2;
    if (!Number.isInteger(S)) return null;
    const ts = [0, 1, 2].map(k => a1 + k * d);
    return {
      enunciado: [`Se suman los ${n} primeros términos de la progresión aritmética ${ts.join(', ')}…`],
      pregunta: ['¿Cuánto vale esa suma, S', sub(n), '?'],
      datos: [D.pa, D.gauss], correcta: Fr(S),
      errores: [
        er('SYS-SIN-MITAD', Fr(n * (a1 + an)), t => `Bien el primero y el último, ${a1} y ${an}. Pero falta dividir entre 2: sin eso da ${t}.`),
        er('SYS-ULTIMO', Fr(an), t => `Bien: ${t} es el término ${n}. Pero se pide la suma de los ${n} primeros.`),
        er('SYS-N-POR-ULTIMO', Fr(n * an), t => `Bien el último término, ${an}. Pero ${n} por el último supone que todos valen ${an}: da ${t}.`),
        er('SYS-N-SIN-RESTA', (n * (2 * a1 + n * d)) % 2 === 0 ? Fr(n * (2 * a1 + n * d) / 2) : null, t => `Bien la fórmula de la suma. Pero el último es a₁ + ${n - 1}d, no a₁ + ${n}d: da ${t}.`),
      ],
      solucion: [[`El último: a${sub(n)} = ${a1} + ${n - 1} · ${d} = ${an}.`], [`S${sub(n)} = ${n} · (${a1} + ${an}) ÷ 2 = `, TX(String(S)), '.']],
      _datos: { a1, d, n },
    };
  }
  function tramo(rng) {
    const p = rng.entero(1, 4), q = rng.entero(-2, 6), m = rng.entero(3, 8), n = m + rng.entero(3, 9);
    const S = k => p * k * k + q * k;
    if (S(1) <= 0) return null;
    return {
      enunciado: ['En una sucesión, Sₙ = ', polTxt(p, q), ' es la suma de sus n primeros términos.'],
      pregunta: [`¿Cuánto suman los términos desde el lugar ${m} hasta el ${n}, los dos incluidos?`],
      datos: [D.sn, D.tramo], correcta: Fr(S(n) - S(m - 1)),
      errores: [
        er('SYS-TRAMO-SIN-M', Fr(S(n) - S(m)), t => `Bien restar dos sumas. Pero S${sub(n)} − S${sub(m)} deja fuera el término ${m}: da ${t}.`),
        er('SYS-SN-TOTAL', Fr(S(n)), t => `Bien: ${t} es S${sub(n)}. Pero esa suma empieza en el lugar 1, no en el ${m}.`),
        er('SYS-TERMINOS', Fr((S(n) - S(n - 1)) - (S(m) - S(m - 1))), t => `Bien los términos ${m} y ${n}. Pero restarlos no suma los de en medio: da ${t}.`),
        er('SYS-TRAMO-MAS', Fr(S(n + 1) - S(m - 1)), t => `Bien quitar los ${m - 1} primeros. Pero S${sub(n + 1)} suma uno de más: da ${t}.`),
      ],
      solucion: [[`S${sub(n)} = ${S(n)} y S${sub(m - 1)} = ${S(m - 1)}.`], [`${S(n)} − ${S(m - 1)} = `, TX(String(S(n) - S(m - 1))), '.']],
      _datos: { p, q, m, n },
    };
  }

  // ======================= Idea 3: lo de en medio se cancela =======================
  function telUno(rng) {
    const n = rng.entero(5, 40);
    return {
      enunciado: [`S = 1/(1 · 2) + 1/(2 · 3) + 1/(3 · 4) + … + 1/(${n} · ${n + 1})`],
      pregunta: ['¿Cuánto vale S?'],
      datos: [D.desc1, D.cancela], correcta: Fr(n, n + 1),
      errores: [
        er('SYS-QUEDA-ULTIMO', Fr(1, n + 1), t => `Bien descomponer cada término. Pero queda 1 − 1/${n + 1}, no solo el último: ${t}.`),
        er('SYS-UNO-DE-MAS', Fr(n + 1, n + 2), t => `Bien que queden el primero y el último. Pero el último es 1/${n + 1}, no 1/${n + 2}: da ${t}.`),
        er('SYS-UNO-DE-MENOS', Fr(n - 1, n), t => `Bien que se anulen los de en medio. Pero el que queda al final es 1/${n + 1}, no 1/${n}: da ${t}.`),
        er('SYS-SUMA-TODO', Fr(1), t => `Bien que se anulen los de en medio. Pero queda restar 1/${n + 1}: la suma no llega a ${t}.`),
      ],
      solucion: [[`Cada término es 1/k − 1/(k + 1); se anula todo salvo 1 y −1/${n + 1}.`], [`S = 1 − 1/${n + 1} = `, TX(tx(Fr(n, n + 1))), '.']],
      _datos: { n },
    };
  }
  function telSalto(rng) {
    const d = rng.elegir([2, 3, 4]), m = rng.entero(4, 12), ult = 1 + (m - 1) * d;
    if (d === 2 && m === 5) return null;
    const S = Fr(m, 1 + m * d);
    return {
      enunciado: [`S = 1/(1 · ${1 + d}) + 1/(${1 + d} · ${1 + 2 * d}) + … + 1/(${ult} · ${ult + d})`],
      pregunta: ['¿Cuánto vale S?'],
      datos: [D.descD, D.cancela], correcta: S,
      errores: [
        er('SYS-SIN-FACTOR', Fr(m * d, 1 + m * d), t => `Bien que queden 1 y 1/${ult + d}. Pero los factores van de ${d} en ${d}: falta el 1/${d}, y sin él da ${t}.`),
        er('SYS-FACTOR-ULTIMO', fm(Fr(1, d), Fr((m - 1) * d, 1 + (m - 1) * d)), t => `Bien el 1/${d}. Pero el último que queda es 1/${ult + d}, no 1/${ult}: da ${t}.`),
        er('SYS-POR-D', fm(Fr(d), Fr(m * d, 1 + m * d)), t => `Bien que se anulen los de en medio. Pero el factor es 1/${d}, no ${d}: da ${t}.`),
        er('SYS-QUEDA-ULTIMO', Fr(1, d * (ult + d)), t => `Bien el factor 1/${d}. Pero queda 1 − 1/${ult + d}, no solo 1/${ult + d}: da ${t}.`),
      ],
      solucion: [[`Cada término es (1/${d})(1/k − 1/(k + ${d})); quedan 1 y −1/${ult + d}.`], [`S = (1/${d})(1 − 1/${ult + d}) = `, TX(tx(S)), '.']],
      _datos: { d, m },
    };
  }
  function telDos(rng) {
    const n = rng.entero(5, 20);
    const S = fs(Fr(3, 2), fs(Fr(-1, n + 1), Fr(-1, n + 2)));
    return {
      enunciado: [`S = (1 − 1/3) + (1/2 − 1/4) + (1/3 − 1/5) + … + (1/${n} − 1/${n + 2})`],
      pregunta: ['¿Cuánto vale S?'],
      datos: [D.cancela, 'Cada fracción positiva se anula con la misma fracción restada dos lugares después'], correcta: S,
      errores: [
        er('SYS-UNO-Y-UNO', Fr(n + 1, n + 2), t => `Bien que se anulen los de en medio. Pero quedan dos al inicio, 1 y 1/2, y dos al final: con uno de cada lado da ${t}.`),
        er('SYS-SOLO-INICIO', Fr(3, 2), t => `Bien que queden 1 y 1/2. Pero también quedan restando 1/${n + 1} y 1/${n + 2}: sin ellos da ${t}.`),
        er('SYS-ULTIMO-SOLO', fs(Fr(3, 2), Fr(-1, n + 2)), t => `Bien 1 + 1/2. Pero al final quedan dos restas, 1/${n + 1} y 1/${n + 2}; con una sola da ${t}.`),
        er('SYS-INICIO-UNO', fs(Fr(1), fs(Fr(-1, n + 1), Fr(-1, n + 2))), t => `Bien las dos restas del final. Pero al inicio quedan 1 y 1/2; sin 1/2 da ${t}.`),
      ],
      solucion: [[`Quedan 1 y 1/2 al inicio, y −1/${n + 1} y −1/${n + 2} al final.`], [`S = 3/2 − 1/${n + 1} − 1/${n + 2} = `, TX(tx(S)), '.']],
      _datos: { n },
    };
  }

  // ======================= Idea 4: el límite =======================
  function limCociente(rng) {
    const a = rng.entero(2, 9), b = rng.entero(-7, 9), c = rng.entero(2, 7), dd = rng.entero(1, 9);
    if (a === 5 && b === 1 && c === 1 && dd === 2) return null;
    if (a % c === 0 || b === 0 || a * dd === b * c) return null;
    const L = Fr(a, c);
    return {
      enunciado: [`aₙ = (${masMenos(`${a}n`, b)})/(${masMenos(`${c}n`, dd)})`],
      pregunta: ['¿A qué número se acerca aₙ cuando n crece sin tope?'],
      datos: [D.grado, D.cero], correcta: L,
      errores: [
        er('SYS-LIM-INDEP', Fr(b, dd), t => `Bien que el cociente se acerca a un número. Pero al crecer n mandan los términos con n, no los números sueltos: ${t} no es.`),
        er('SYS-LIM-N1', Fr(a + b, c + dd), t => `Bien reemplazar n. Pero con n = 1 da ${t}, el primer término, no el límite.`),
        er('SYS-LIM-SUMA', Fr(a + b, c), t => `Bien dividir entre n. Pero ${neg(b)}/n se va a 0; contarlo da ${t}.`),
        er('SYS-LIM-INFINITO', 'no tiene límite', t => `Bien ver que arriba y abajo crecen. Pero crecen al mismo ritmo: el cociente sí se acerca a un número.`),
      ],
      solucion: [[`Entre n: (${b < 0 ? `${a} − ${-b}/n` : `${a} + ${b}/n`})/(${c} + ${dd}/n); las fracciones con n van a 0.`], ['Se acerca a ', TX(tx(L)), '.']],
      _datos: { a, b, c, d: dd },
    };
  }
  function limGrados(rng) {
    const caso = rng.elegir(['igual', 'menor', 'mayor']);
    const a = rng.entero(2, 9), c = rng.entero(2, 9), b = rng.entero(1, 9), e = rng.entero(1, 9);
    if (a === c) return null;
    const gn = caso === 'mayor' ? 3 : 2, gd = caso === 'menor' ? 3 : 2;
    const num = `${a}n${sup(gn)} + ${b === 1 ? '' : b}n`, den = `${c}n${sup(gd)} + ${e}`;
    const correcta = caso === 'igual' ? Fr(a, c) : caso === 'menor' ? Fr(0) : 'no tiene límite';
    return {
      enunciado: [`aₙ = (${num})/(${den})`],
      pregunta: ['¿Cuánto vale el límite de aₙ cuando n crece sin tope?'],
      datos: [D.grado, 'Si arriba el grado es mayor, el cociente crece sin tope'], correcta,
      errores: [
        er('SYS-LIM-COEF', caso === 'igual' ? null : Fr(a, c), t => `Bien mirar los coeficientes. Pero los grados no son iguales (${gn} y ${gd}): el cociente no se acerca a ${t}.`),
        er('SYS-LIM-CERO', caso === 'menor' ? null : Fr(0), t => `Bien que hay fracciones que van a ${t}. Pero el término mayor de arriba no se va a 0.`),
        er('SYS-LIM-INFINITO', caso === 'mayor' ? null : 'no tiene límite', t => `Bien ver que arriba crece. Pero abajo crece igual o más rápido: el cociente sí se acerca a un número.`),
        er('SYS-LIM-INV', Fr(c, a), t => `Bien mirar los coeficientes. Pero ${t} está al revés: va el de arriba entre el de abajo.`),
        er('SYS-LIM-SUMA', Fr(a + b, c + e), t => `Bien quedarse con números. Pero sumar todos los coeficientes da ${t}, que no es el límite.`),
      ],
      solucion: [[`Grado de arriba ${gn}, de abajo ${gd}.`], [caso === 'igual' ? 'Mismo grado: el cociente de los coeficientes, ' : caso === 'menor' ? 'Abajo crece más rápido: ' : 'Arriba crece más rápido: ', TX(typeof correcta === 'string' ? correcta : tx(correcta)), '.']],
      _datos: { a, b, c, e, gn, gd },
    };
  }
  function limPotencias(rng) {
    const b = rng.entero(3, 9), c = rng.entero(2, b - 1), p = rng.entero(1, 6);
    if (p === b || p % b === 0) return null;
    const L = Fr(p, b);
    return {
      enunciado: [`aₙ = (${p === 1 ? '' : `${p} · `}${b}ⁿ + ${c}ⁿ)/(${b}ⁿ⁺¹ − ${c}ⁿ)`],
      pregunta: ['¿Cuánto vale el límite de aₙ cuando n crece sin tope?'],
      datos: [D.potencia, `${b}ⁿ⁺¹ = ${b} · ${b}ⁿ`], correcta: L,
      errores: [
        er('SYS-POT-SIN-B', Fr(p), t => `Bien dividir entre ${b}ⁿ. Pero abajo queda ${b} · ${b}ⁿ: falta dividir entre ${b}, y sin eso da ${t}.`),
        er('SYS-POT-OTRA', Fr(p, c), t => `Bien quedarse con lo que manda. Pero manda la base mayor, ${b}, no ${c}: con ${c} da ${t}.`),
        er('SYS-POT-UNO', Fr(1, b), t => `Bien el ${b} de abajo. Pero arriba ${b}ⁿ va multiplicado por ${p}: sin él da ${t}.`),
        er('SYS-POT-CERO', Fr(0), t => `Bien que (${c}/${b})ⁿ se va a 0. Pero lo que queda arriba no es 0: el límite no es ${t}.`),
      ],
      solucion: [[`Entre ${b}ⁿ: (${p} + (${c}/${b})ⁿ)/(${b} − (${c}/${b})ⁿ), y (${c}/${b})ⁿ va a 0.`], ['Límite: ', TX(tx(L)), '.']],
      _datos: { p, b, c },
    };
  }

  // ======================= Idea 5: recurrencias =======================
  function recTerminos(rng) {
    const p = rng.elegir([2, 3, -2]), q = rng.entero(-5, 6), a1 = rng.entero(-3, 5), k = rng.elegir([4, 5]);
    if (q === 0) return null;
    const a = [a1]; while (a.length < k + 1) a.push(p * a[a.length - 1] + q);
    if (new Set(a).size < a.length) return null;
    return {
      enunciado: ['Una sucesión cumple aₙ₊₁ = ', p < 0 ? `(${neg(p)})` : `${p}`, 'aₙ', q < 0 ? ` − ${-q}` : ` + ${q}`, ', con ', TA(1), ` = ${neg(a1)}.`],
      pregunta: ['¿Cuánto vale ', TA(k), '?'],
      datos: [D.rec, 'aₙ₊₁ es el término que sigue a aₙ'], correcta: Fr(a[k - 1]),
      errores: [
        er('SYS-REC-UNO-MENOS', Fr(a[k - 2]), t => `Bien aplicar la regla. Pero ${t} es el término ${k - 1}: falta un paso.`),
        er('SYS-REC-UNO-MAS', Fr(a[k]), t => `Bien aplicar la regla. Pero ${t} es el término ${k + 1}: se dio un paso de más.`),
        er('SYS-REC-SOLO-POR', Fr(a1 * p ** (k - 1)), t => `Bien multiplicar por ${neg(p)} en cada paso. Pero también se suma ${neg(q)} cada vez: sin eso da ${t}.`),
        er('SYS-REC-SUMA-UNA', Fr(a1 * p ** (k - 1) + q), t => `Bien multiplicar por ${neg(p)}. Pero ${neg(q)} se suma en cada paso, no una sola vez: da ${t}.`),
      ],
      solucion: [[`${a.slice(0, k - 1).map((x, i) => `a${sub(i + 1)} = ${neg(x)}`).join('; ')}.`], [TA(k), ' = ', TX(neg(a[k - 1])), '.']],
      _datos: { p, q, a1, k },
    };
  }
  function recFijo(rng) {
    const k = rng.elegir([2, 3, 4, 5]), j = rng.entero(1, 3), b = rng.entero(2, 12) * (k - 1) / (mcd(k - 1, 1));
    if (k === 3 && b === 6) return null;
    const alfa = Fr(j, k);
    if (j >= k) return null;
    const L = fd(Fr(b), fs(Fr(1), Fr(-j, k)));
    const a1 = rng.entero(0, 20);
    if (Fr(a1)[0] === L[0] && L[1] === 1) return null;
    return {
      enunciado: ['Una sucesión cumple aₙ₊₁ = ', `${tx(alfa)}`, ' · aₙ + ', `${b}`, ', con ', TA(1), ` = ${a1}. Converge.`],
      pregunta: ['¿A qué número se acerca?'],
      datos: [D.fijo, 'Aquí α es el número que multiplica a aₙ y β el que se suma'], correcta: L,
      errores: [
        er('SYS-FIJO-BETA', Fr(b), t => `Bien que se acerca a un número. Pero ${t} es lo que se suma en cada paso, no el límite.`),
        er('SYS-FIJO-A1', Fr(a1), t => `Bien que hay un límite. Pero ${t} es el primer término, el punto de partida.`),
        er('SYS-FIJO-MAS', fd(Fr(b), fs(Fr(1), alfa)), t => `Bien plantear L = αL + β. Pero al pasar αL al otro lado queda (1 − α)L, no (1 + α)L: da ${t}.`),
        er('SYS-FIJO-POR', fm(Fr(b), fs(Fr(1), Fr(-j, k))), t => `Bien que se usa 1 − α. Pero se divide β entre 1 − α, no se multiplica: da ${t}.`),
      ],
      solucion: [[`L = ${tx(alfa)} · L + ${b}, así que (1 − ${tx(alfa)})L = ${b}.`], ['L = ', TX(tx(L)), '.']],
      _datos: { j, k, b, a1 },
    };
  }
  function recFibo(rng) {
    const a1 = rng.entero(1, 9), a2 = rng.entero(1, 9), k = rng.entero(6, 9);
    if (a1 === 1 && a2 === 1) return null;
    const a = [a1, a2]; while (a.length < k + 1) a.push(a[a.length - 1] + a[a.length - 2]);
    return {
      enunciado: ['En una sucesión, ', TA(1), ` = ${a1}, `, TA(2), ` = ${a2} y cada término desde el tercero es la suma de los dos anteriores.`],
      pregunta: ['¿Cuánto vale ', TA(k), '?'],
      datos: [D.fibo, 'aₙ₊₂ es el término que va dos lugares después de aₙ'], correcta: Fr(a[k - 1]),
      errores: [
        er('SYS-REC-UNO-MENOS', Fr(a[k - 2]), t => `Bien sumar los dos anteriores. Pero ${t} es el término ${k - 1}: falta un paso.`),
        er('SYS-REC-UNO-MAS', Fr(a[k]), t => `Bien sumar los dos anteriores. Pero ${t} es el término ${k + 1}: se dio un paso de más.`),
        er('SYS-FIBO-SUMA', Fr(a.slice(0, k).reduce((x, y) => x + y, 0)), t => `Bien llegar hasta el término ${k}. Pero se suman todos los términos: eso da ${t}, no el término.`),
        er('SYS-FIBO-ARIT', Fr(a1 + (k - 1) * (a2 - a1)), t => `Bien partir de ${a1} y ${a2}. Pero no se suma siempre lo mismo: como aritmética da ${t}.`),
      ],
      solucion: [[`Términos: ${a.slice(0, k - 1).join(', ')}…`], [TA(k), ` = ${a[k - 3]} + ${a[k - 2]} = `, TX(String(a[k - 1])), '.']],
      _datos: { a1, a2, k },
    };
  }

  // ======================= Idea 6: la serie geométrica =======================
  function serieSuma(rng) {
    const a = rng.entero(1, 9) * rng.elegir([1, 2, 3]), q = rng.elegir([2, 3, 4, 5]), p = rng.entero(1, q - 1), s = rng.elegir([1, -1]);
    if (mcd(p, q) !== 1) return null;
    const r = Fr(s * p, q), S = fd(Fr(a), fs(Fr(1), Fr(-s * p, q)));
    const t2 = fm(Fr(a), r), t3 = fm(t2, r);
    const sig = x => (x[0] < 0 ? ` − ${tx(Fr(-x[0], x[1]))}` : ` + ${tx(x)}`);
    return {
      enunciado: [`S = ${a}${sig(t2)}${sig(t3)} + …`, ' (serie geométrica)'],
      pregunta: ['¿Cuánto vale S?'],
      datos: [D.serie, D.razon], correcta: S,
      errores: [
        er('SYS-SERIE-SIGNO', fd(Fr(a), fs(Fr(1), r)), t => `Bien la razón, ${tx(r)}. Pero se divide entre 1 − r, no entre 1 + r: da ${t}.`),
        er('SYS-SERIE-R', fd(Fr(a), Fr(s * p, q)), t => `Bien la razón. Pero se divide entre 1 − r, no entre r: da ${t}.`),
        er('SYS-SERIE-TRES', fs(Fr(a), fs(t2, t3)), t => `Bien sumar los términos. Pero ${t} son solo los tres primeros: la serie sigue.`),
        er('SYS-SERIE-POR', fm(Fr(a), fs(Fr(1), Fr(-s * p, q))), t => `Bien usar 1 − r. Pero se divide entre él, no se multiplica: da ${t}.`),
      ],
      solucion: [['r = ', TD(tx(r)), `, y |r| < 1.`], [`S = ${a} ÷ (1 − ${s < 0 ? `(${tx(r)})` : tx(r)}) = `, TX(tx(S)), '.']],
      _datos: { a, p: s * p, q },
    };
  }
  function serieCola(rng) {
    const q = rng.elegir([2, 3, 4, 5]), j = rng.entero(2, 4);
    if (q ** j > 625) return null;
    const r = Fr(1, q), S = fd(Fr(1, q ** j), Fr(q - 1, q));
    return {
      enunciado: ['S = ', `1/${q}${sup(j)} + 1/${q}${sup(j + 1)} + 1/${q}${sup(j + 2)} + …`],
      pregunta: ['¿Cuánto vale S?'],
      datos: [D.serie, D.razon], correcta: S,
      errores: [
        er('SYS-COLA-DESDE-1', fd(r, Fr(q - 1, q)), t => `Bien la razón, 1/${q}. Pero la serie empieza en 1/${q}${sup(j)}, no en 1/${q}: desde ahí da ${t}.`),
        er('SYS-COLA-DESDE-0', fd(Fr(1), Fr(q - 1, q)), t => `Bien la razón. Pero el primer término es 1/${q}${sup(j)}, no 1: desde 1 da ${t}.`),
        er('SYS-COLA-PRIMERO', Fr(1, q ** j), t => `Bien: ${t} es el primer término. Pero la serie suma infinitos términos.`),
        er('SYS-COLA-SIGUIENTE', fd(Fr(1, q ** (j + 1)), Fr(q - 1, q)), t => `Bien la fórmula. Pero se empezó en el segundo término, 1/${q}${sup(j + 1)}: da ${t}.`),
      ],
      solucion: [['Primer término 1/', `${q ** j}`, ', r = ', TD(`1/${q}`), '.'], [`S = (1/${q ** j}) ÷ (1 − 1/${q}) = `, TX(tx(S)), '.']],
      _datos: { q, j },
    };
  }
  function serieRazon(rng) {
    const q = rng.elegir([3, 4, 5, 6]), p = rng.entero(1, q - 1), a = rng.entero(1, 6) * q;
    if (mcd(p, q) !== 1) return null;
    const r = Fr(p, q), S = fd(Fr(a), fs(Fr(1), Fr(-p, q)));
    if (S[1] !== 1) return null;
    return {
      enunciado: [`Una serie geométrica tiene primer término ${a} y su suma es ${tx(S)}.`],
      pregunta: ['¿Cuál es su razón ', TD('r'), '?'],
      datos: [D.serie, 'La razón cumple |r| < 1 para que la suma sea un número'], correcta: r,
      errores: [
        er('SYS-RAZON-COCIENTE', fd(Fr(a), S), t => `Bien la fórmula. Pero ${a} ÷ ${tx(S)} = ${t} es 1 − r, no r.`),
        er('SYS-RAZON-INV', fd(fs(S, Fr(-a)), Fr(a)), t => `Bien la diferencia ${tx(S)} − ${a}. Pero se divide entre la suma, no entre el primer término: da ${t}.`),
        er('SYS-RAZON-RESTA', fs(Fr(1), fd(S, Fr(-a))), t => `Bien despejar 1 − r. Pero queda 1 − r = ${a}/${tx(S)}, no ${tx(S)}/${a}: da ${t}.`),
        er('SYS-RAZON-SUMA', fs(Fr(1), fd(Fr(a), S)), t => `Bien ${a}/${tx(S)}. Pero eso es 1 − r: r = 1 − ${tx(fd(Fr(a), S))}, no 1 + ${tx(fd(Fr(a), S))}, que da ${t}.`),
      ],
      solucion: [[`${a} ÷ (1 − r) = ${tx(S)}, así que 1 − r = ${tx(fd(Fr(a), S))}.`], ['r = ', TX(tx(r)), '.']],
      _datos: { a, S: val(S) },
    };
  }

  const CONSTRUIR = {
    'pa-termino': paTermino, 'pg-termino': pgTermino, 'dos-terminos': dosTerminos,
    'sn-termino': snTermino, 'suma-pa': sumaPa, tramo,
    'tel-uno': telUno, 'tel-salto': telSalto, 'tel-dos': telDos,
    'lim-cociente': limCociente, 'lim-grados': limGrados, 'lim-potencias': limPotencias,
    'rec-terminos': recTerminos, 'rec-fijo': recFijo, 'rec-fibo': recFibo,
    'serie-suma': serieSuma, 'serie-cola': serieCola, 'serie-razon': serieRazon,
  };

  return { id: ID, titulo: 'Sucesiones y series', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
