/*
 * Motor de la práctica «Conjuntos» (conjuntos-practica): conjuntos finitos de números, sus operaciones, sus cardinales y
 * los constructores de cada tipo de problema, con su correcta, lo que da cada error y los pasos resueltos. Lo usan el
 * generador (generador.js, que arma las alternativas) y la teoría de la unidad (contenido/teoria/aritmetica/conjuntos.js:
 * «Así se resuelve» y «Ahora tú»), así los dos hacen las mismas cuentas (regla 1). Sin DOM. Funciona en el navegador
 * (window.MotorConjuntosPractica) y en Node (require).
 *
 * construir(tipo, rng, banco) → { enunciado, pregunta, datos, correcta, clave, errores (de 3 a 4, sin repetir y sin que la
 *   correcta sea la alternativa «del medio»), pasos, respuesta, dibujo?, _datos }. banco 'ahoraTu' (la práctica y «Ahora
 *   tú») o 'resuelve' (otros contextos y otros rangos, para que «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   pertenencia   cardinal (1) · extension (2) · afirmaciones (3)
 *   potencia      subconjuntos (1) · propios (2) · inclusion (3)
 *   operaciones   opera (1) · complemento (2) · simplifica (3)
 *   conteo        union (1) · ninguno (2) · carroll (3)
 *   tres-grupos   regiones (1) · exactos (2) · union3 (3)
 *   cartesiano    pares (1) · igualdad (2) · producto (3)
 * Notación (docs/etapa18/propuesta-aritmetica.md): {3; 6; 9}, (a; b), ∈, ∉, ⊂ (admite la igualdad), ∪, ∩, A − B, A′,
 * A Δ B, ∅, n(A), P(A), «/» se lee «tal que». Colores: A naranja (o), B turquesa (i), C carmín (h), lo pedido violeta (f).
 * Errores: CJ-01 a CJ-16 de docs/investigacion/etapas-17-20/aritmetica.conjuntos.md (CJ-01, CJ-02 y CJ-03 van como
 * «parcial»: la investigación los da por documentados en Zazkis y Gunn, 1997, y el original no se leyó; los demás son
 * hipótesis) y CJX-* (hipótesis de esta unidad). Cada explicación empieza por lo que el alumno hizo bien y dice lo que da
 * su error.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MotorConjuntosPractica = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ID = 'conjuntos-practica', UNIDAD = 'aritmetica.conjuntos';
  const FUENTE = 'docs/investigacion/etapas-17-20/aritmetica.conjuntos.md';
  const VARS = { A: { nombre: 'el primer conjunto', color: 'o' }, B: { nombre: 'el segundo conjunto', color: 'i' },
    C: { nombre: 'el tercer conjunto', color: 'h' }, X: { nombre: 'lo que se pide', color: 'f' } };
  const PARCIAL = { 'CJ-01': 1, 'CJ-02': 1, 'CJ-03': 1 };

  // El azar con semilla de nucleo/azar.js, igual número a número (la teoría no carga nucleo/azar.js).
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }

  // ---- Conjuntos de números ----
  const orden = xs => [...new Set(xs)].sort((a, b) => a - b);
  const uni = (X, Y) => orden([...X, ...Y]);
  const inter = (X, Y) => orden(X.filter(v => Y.includes(v)));
  const dif = (X, Y) => orden(X.filter(v => !Y.includes(v)));
  const simd = (X, Y) => uni(dif(X, Y), dif(Y, X));
  const igual = (X, Y) => X.length === Y.length && X.every((v, i) => v === Y[i]);
  const num = x => (x < 0 ? `−${-x}` : String(x));
  const llaves = xs => (xs.length ? `{${xs.map(num).join('; ')}}` : '∅');
  const pl = (k, sing, plur) => `${num(k)} ${k === 1 ? sing : plur}`;
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pot = (b, e) => `${b}${String(e).split('').map(c => SUP[c]).join('')}`;
  const ROM = ['I', 'II', 'III', 'IV', 'V'];
  const NB = t => String(t).replace(/ /g, '\u00a0');   // una fórmula corta que no se parte en dos renglones

  // Letras con su color (claves de VARS); la teoría y la práctica las pintan.
  const LA = () => ({ v: 'A', t: 'A' }), LB = () => ({ v: 'B', t: 'B' }), LC = () => ({ v: 'C', t: 'C' });
  const R = t => ({ v: 'X', t: String(t) });
  // Pinta A, B y C dentro de un texto corto («A ∩ B», «n(A − B)»): las letras sueltas en mayúscula.
  const pinta = t => String(t).split(/(?<![A-Za-zÁÉÍÓÚáéíóúñ])([ABC])(?![A-Za-zÁÉÍÓÚáéíóúñ])/).filter(x => x !== '').map(x => (x === 'A' ? LA() : x === 'B' ? LB() : x === 'C' ? LC() : x));

  // ---- Armado: errores sin repetir y sin fuga por parecido (probarFugas de nucleo/probar-generador.js) ----
  const err = (id, texto, explicacion) => (texto !== null && texto !== undefined && texto !== '' && !/^[-−]\d/.test(String(texto)) && !/NaN|undefined/.test(String(texto)) ? { id, clave: String(texto), texto: String(texto), explicacion,
    respaldo: PARCIAL[id] ? 'parcial' : 'hipotesis', fuente: /^CJ-/.test(id) ? FUENTE : null } : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  const esNum = t => /^−?\d+$/.test(String(t));
  const valor = t => +String(t).replace('−', '-');
  // Primero busca alternativas en que la correcta no sea la mayor ni la menor; si no hay, acepta el extremo (probarFugas
  // tolera hasta 75 %). La correcta nunca es la «del medio» por parecido de texto.
  function elegirSinFuga(correcta, pool, rng) {
    const pasadas = rng && rng.sig() < 0.25 ? [false] : [true, false];
    for (const estricta of pasadas) for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (sc[0] === min && sc.filter(x => x === min).length === 1) continue;
      if (estricta && al.every(esNum)) { const vs = al.map(valor); if (valor(correcta) === Math.max(...vs) || valor(correcta) === Math.min(...vs)) continue; }
      return subc;
    }
    return null;
  }
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    for (const e of rng.barajar(o.errores.filter(Boolean))) {
      if (vistos.has(e.texto) || /NaN|undefined|null|Infinity/.test(e.texto + e.explicacion)) continue;
      if (esNum(e.texto) && valor(e.texto) < 0) continue;
      vistos.add(e.texto); pool.push(e);
    }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
  const del = (xs, banco) => xs.filter((_, i) => (i % 2 === 0) === (banco !== 'resuelve'));

  // ---- Datos que se repiten (herramientas, no el paso hecho; contrato, punto 13) ----
  const D = {
    n: 'n(A): el número de elementos distintos de A. Un elemento repetido en la lista se cuenta una vez.',
    nCorto: 'n(A): cuántos elementos tiene el conjunto A.',
    tal: '«/» se lee «tal que»: {x / …} reúne los x que cumplen lo que sigue.',
    N: 'ℕ: los números naturales 0, 1, 2, 3, …',
    Z: 'ℤ: los números enteros …, −2, −1, 0, 1, 2, …',
    pert: 'x ∈ A: x es uno de los elementos escritos en A, separados por punto y coma.',
    elemConj: 'Un conjunto puede ser elemento de otro: en {1; {2}}, los elementos son 1 y {2}.',
    sub: 'A ⊂ B: todo elemento de A también es elemento de B.',
    vacioSub: '∅ ⊂ A y A ⊂ A para cualquier conjunto A.',
    pot: 'Si A tiene n(A) elementos, tiene 2 elevado a n(A) subconjuntos.',
    propio: 'Subconjunto propio de A: un subconjunto de A distinto de A.',
    union: 'A ∪ B: los elementos que están en A, en B o en los dos.',
    inter: 'A ∩ B: los elementos que están en A y también en B.',
    dif: 'A − B: los elementos de A que no están en B.',
    comp: 'A′: los elementos del universo U que no están en A.',
    simd: 'A Δ B: los elementos que están en uno solo de los dos conjuntos.',
    nUnion: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
    nDif: 'n(A − B) = n(A) − n(A ∩ B)',
    ninguno: 'Los que no están en ningún grupo: n(U) − n(A ∪ B).',
    carroll: 'Diagrama de Carroll: cada casilla es una región; cada fila y cada columna tienen su suma al final.',
    nUnion3: 'Unión de tres: se suman los tres grupos, se restan las tres parejas y se suma el centro.',
    nUnion3F: 'n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)',
    incl: 'Cada dato de dos grupos, como n(A ∩ B), cuenta también a los que están en los tres.',
    exacto: 'Exactamente dos: en dos grupos y no en el tercero. Al menos dos: en dos o en tres.',
    par: '(a; b) = (c; d) cuando a = c y b = d.',
    prod: 'A × B: los pares (a; b) con a ∈ A y b ∈ B.',
    nProd: 'n(A × B) = n(A) · n(B)',
  };

  // =====================================================================================================================
  // ---- Idea 1: pertenencia (elementos, pertenencia y cardinal) ----
  // cardinal: un conjunto por comprensión con un tramo de naturales, o una lista con repetidos.
  const DESIG = { '<': (x, a) => a < x, '≤': (x, a) => a <= x };
  function cardinal(rng, banco) {
    if (banco === 'resuelve' ? rng.sig() < 0.7 : rng.sig() < 0.75) {
      const a = rng.entero(2, banco === 'resuelve' ? 9 : 14), b = a + rng.entero(4, banco === 'resuelve' ? 8 : 12);
      const izq = rng.elegir(['<', '≤']), der = rng.elegir(['<', '≤']);
      const lo = izq === '<' ? a + 1 : a, hi = der === '<' ? b - 1 : b, c = hi - lo + 1;
      const conj = `A = {x ∈ ℕ / ${a} ${izq} x ${der} ${b}}`;
      const ambos = b - a + 1, ninguno = b - a - 1, resta = b - a;
      const fueraIzq = izq === '<' ? `el ${a} no entra` : '', fueraDer = der === '<' ? `el ${b} no entra` : '';
      const dentroIzq = izq === '≤' ? `el ${a} sí entra` : '', dentroDer = der === '≤' ? `el ${b} sí entra` : '';
      const y = xs => xs.filter(Boolean).join(' y ');
      const errores = [
        ambos !== c ? err('CJX-EXTREMOS', String(ambos), `Bien contar los números del tramo. Pero ${y([fueraIzq, fueraDer])}: contando los dos extremos, así sale ${ambos}.`) : null,
        ninguno !== c ? err('CJX-EXTREMOS', String(ninguno), `Bien contar los que están entre ${a} y ${b}. Pero ${y([dentroIzq, dentroDer])}: sin los dos extremos, así sale ${ninguno}.`) : null,
        resta !== c ? err('CJX-RESTA', String(resta), `Bien usar los extremos ${a} y ${b}. Pero ${b} − ${a} = ${resta} mide la distancia entre ellos, no cuenta los números del tramo.`) : null,
        err('CJX-DESDE-UNO', String(hi), `Bien llegar hasta el ${hi}. Pero el tramo empieza en ${lo}, no en 1: contando desde 1, así sale ${hi}.`),
      ];
      return {
        enunciado: [`En la feria, el premio es para las bolillas del conjunto `, LA(), `: ${conj.slice(4)}.`], pregunta: ['¿Cuántos elementos tiene ', LA(), '?'],
        datos: [D.tal, D.N, D.n], correcta: String(c), clave: String(c), errores,
        pasos: [paso('pide', ['Piden n(', LA(), '): cuántos números cumplen la condición.']),
          paso('datos', [`x es natural, mayor ${izq === '<' ? 'que' : 'o igual que'} ${a} y menor ${der === '<' ? 'que' : 'o igual que'} ${b}.`]),
          paso('regla', ['Se escribe ', LA(), ' por extensión y se cuentan sus elementos distintos.']),
          paso('cuentas', [`El primero es ${lo} y el último, ${hi}: de ${lo} a ${hi} hay ${hi} − ${lo} + 1 = ${c} números.`], [LA(), ` = {${lo}; …; ${hi}}   ·   n(`, LA(), ') = ', R(c)]),
          paso('sentido', [`Se revisan los extremos: el ${a} ${izq === '<' ? 'no entra' : 'entra'} y el ${b} ${der === '<' ? 'no entra' : 'entra'}.`])],
        respuesta: ['n(', LA(), ') = ', R(c)], _datos: { forma: 'tramo', a, b, izq, der },
      };
    }
    // Una lista con repetidos.
    const k = rng.entero(4, 6), base = rng.barajar(Array.from({ length: banco === 'resuelve' ? 20 : 30 }, (_, i) => i + (banco === 'resuelve' ? 1 : 21))).slice(0, k);
    const rep = rng.barajar(base).slice(0, rng.entero(2, 3)), lista = rng.barajar([...base, ...rep]);
    const suma = base.reduce((t, x) => t + x, 0), unaVez = base.filter(x => !rep.includes(x)).length;
    return {
      enunciado: ['El encargado de la tómbola escribió el conjunto de los números que salieron así: ', LA(), ` = {${lista.map(num).join('; ')}}.`],
      // En «Ahora tú» el dato no dice que el repetido cuenta una vez: es lo que se pregunta.
      pregunta: ['¿Cuánto vale n(', LA(), ')?'], datos: [banco === 'resuelve' ? D.n : D.nCorto], correcta: String(k), clave: String(k),
      errores: [
        err('CJ-04', String(lista.length), `Bien contar lo que está escrito. Pero ${pl(rep.length, 'número aparece', 'números aparecen')} dos veces, y un elemento se cuenta una sola vez: contando cada escritura, así sale ${lista.length}.`),
        err('CJX-SUMA', String(suma), `Bien quedarte con los números distintos. Pero n(A) cuenta cuántos son, no cuánto suman: la suma da ${suma}.`),
        err('CJX-SOLO-UNA', String(unaVez), `Bien notar los repetidos. Pero un repetido sigue siendo un elemento: sin ellos quedan ${unaVez}, y faltan ${rep.length}.`),
      ],
      pasos: [paso('pide', ['Piden n(', LA(), '): cuántos elementos distintos tiene.']),
        paso('datos', [`La lista tiene ${lista.length} escrituras; ${pl(rep.length, 'número se repite', 'números se repiten')}.`]),
        paso('regla', ['Repetir un elemento no cambia el conjunto: cada uno se cuenta una vez.']),
        paso('cuentas', ['Sin repetir: ', LA(), ` = ${llaves(orden(base))}.`], ['n(', LA(), ') = ', R(k)]),
        paso('sentido', [`${k} es menos que las ${lista.length} escrituras: los repetidos no suman.`])],
      respuesta: ['n(', LA(), ') = ', R(k)], _datos: { forma: 'lista', lista },
    };
  }

  // extension: {x² + c / x ∈ ℤ, −a ≤ x ≤ b}: valores que se repiten.
  function extension(rng, banco) {
    const a = rng.entero(1, 4), b = rng.entero(1, 4), c = rng.elegir(banco === 'resuelve' ? [0, 2] : [1, 3, 5]);
    if (a === b && rng.moneda()) return null;
    const xs = Array.from({ length: a + b + 1 }, (_, i) => i - a), vals = orden(xs.map(x => x * x + c)), k = vals.length;
    const f = c ? `x² + ${c}` : 'x²';
    const pide = rng.moneda() ? 'n' : 'suma';
    const correcta = pide === 'n' ? k : vals.reduce((t, v) => t + v, 0);
    const todos = xs.map(x => x * x + c), sumaTodos = todos.reduce((t, v) => t + v, 0), sin0 = vals.filter(v => v !== c);
    const errores = pide === 'n' ? [
      err('CJ-04', String(xs.length), `Bien calcular ${f} para cada x. Pero ${pl(xs.length - k, 'valor se repite', 'valores se repiten')} (x y −x dan lo mismo) y se cuenta una vez: contando cada x, así sale ${xs.length}.`),
      err('CJX-OLVIDA-CERO', String(k - 1), `Bien quitar los repetidos. Pero x = 0 también es entero y da ${c}: sin ese elemento, así sale ${k - 1}.`),
      err('CJX-SOLO-POSITIVOS', String(b), `Bien ver que x y −x dan lo mismo. Pero hay que mirar también a x = 0${a > b ? ` y a los negativos que no tienen pareja` : ''}: con solo x de 1 a ${b}, así sale ${b}.`),
    ] : [
      err('CJ-04', String(sumaTodos), `Bien calcular ${f} para cada x. Pero los repetidos son un solo elemento: sumando cada x, así sale ${sumaTodos}.`),
      err('CJX-OLVIDA-CERO', String(correcta - c), `Bien quitar los repetidos. Pero x = 0 da ${c}, que también es elemento: sin él, así sale ${correcta - c}.`),
      err('CJX-SUMA-X', String(xs.reduce((t, x) => t + x, 0) + 0), `Bien tomar los x de −${a} a ${b}. Pero los elementos de A son los valores de ${f}, no los x: sumando los x, así sale ${num(xs.reduce((t, x) => t + x, 0))}.`),
    ];
    if (c === 0 && pide === 'suma') errores[1] = null;
    return {
      enunciado: ['Sea ', LA(), ` = {${f} / x ∈ ℤ, −${a} ≤ x ≤ ${b}}.`], pregunta: pide === 'n' ? ['¿Cuántos elementos tiene ', LA(), '?'] : ['¿Cuánto suman los elementos de ', LA(), '?'],
      datos: [D.tal, D.Z, D.n], correcta: num(correcta), clave: num(correcta), errores,
      pasos: [paso('pide', pide === 'n' ? ['Piden n(', LA(), ').'] : ['Piden la suma de los elementos de ', LA(), '.']),
        paso('datos', [`x va de −${a} a ${b}: ${xs.map(num).join(', ')}.`]),
        paso('regla', [`Se calcula ${f} con cada x y se escribe `, LA(), ' por extensión, sin repetir.']),
        paso('cuentas', [`Los valores son ${todos.map(num).join(', ')}. Sin repetir: `, LA(), ` = ${llaves(vals)}.`],
          pide === 'n' ? ['n(', LA(), ') = ', R(k)] : [vals.map(num).join(' + '), ' = ', R(correcta)]),
        paso('sentido', [`x y −x dan el mismo valor, por eso ${LA().t} tiene menos elementos que los ${xs.length} valores de x.`])],
      respuesta: pide === 'n' ? ['n(', LA(), ') = ', R(k)] : ['Suman ', R(correcta)], _datos: { a, b, c, pide },
    };
  }

  // afirmaciones: A con números y conjuntos como elementos; ¿cuáles son verdaderas?
  const textoVF = vs => { const v = vs.map((x, i) => (x ? ROM[i] : null)).filter(Boolean); return v.length === 0 ? 'Ninguna' : v.length === vs.length ? 'Todas' : v.length === 1 ? `Solo ${v[0]}` : `${v.slice(0, -1).join(', ')} y ${v[v.length - 1]}`; };
  function afirmaciones(rng, banco) {
    const pool = rng.barajar(Array.from({ length: 9 }, (_, i) => i + (banco === 'resuelve' ? 1 : 2)));
    const [s1, d1, d2, s2, x1] = pool;   // s1, s2 sueltos; {d1} unitario; {d1; d2}? no: {x1; d2} par interno
    const elems = rng.barajar([{ t: num(s1), nums: [s1], suelto: s1 }, { t: `{${num(d1)}}`, nums: [d1], conj: [d1] }, { t: `{${num(x1)}; ${num(d2)}}`, nums: [x1, d2], conj: [x1, d2] }, { t: num(s2), nums: [s2], suelto: s2 }]);
    const nA = elems.length, todosNums = orden(elems.flatMap(e => e.nums)).length;
    const cand = [
      { t: `${num(d1)} ∈ A`, v: false, plano: true },
      { t: `{${num(d1)}} ∈ A`, v: true },
      { t: `${num(s1)} ∈ A`, v: true },
      { t: `n(A) = ${nA}`, v: true, nn: true },
      { t: `n(A) = ${todosNums}`, v: false, nn: true, planoN: true },
      { t: `${num(x1)} ∉ A`, v: true, planoNo: true },
      { t: `{${num(s2)}} ∈ A`, v: false },
    ];
    const elegidas = rng.barajar(cand).slice(0, 3);
    if (elegidas.filter(e => e.nn).length > 1) return null;
    const vs = elegidas.map(e => e.v);
    // Lecturas erradas: aplanar (contar lo de adentro de las llaves como elemento: CJ-02).
    const plana = elegidas.map(e => (e.plano ? true : e.planoN ? true : e.planoNo ? false : e.nn ? false : e.v));
    const inv = vs.map(x => !x);
    const llavesSuelto = elegidas.map(e => (e.t.startsWith('{') ? !e.v : e.v));   // CJ-01: confundir 3 con {3}
    const c = textoVF(vs);
    const AT = `{${elems.map(e => e.t).join('; ')}}`;
    const porque = e => (e.plano ? `${e.t.split(' ')[0]} solo está dentro de un elemento` : e.planoN ? `A tiene ${nA} elementos: un conjunto de adentro cuenta como uno` : e.planoNo ? `${e.t.split(' ')[0]} solo está dentro de un elemento` : e.nn ? `A tiene ${nA} elementos` : e.v ? `${e.t.split(' ∈')[0]} es un elemento escrito en A` : `${e.t.split(' ∈')[0]} no es un elemento escrito en A`);
    return {
      enunciado: ['Sea ', LA(), ` = ${AT}. Se dan tres afirmaciones: ${elegidas.map((e, i) => `${ROM[i]}. ${e.t}`).join('   ')}`], pregunta: ['¿Cuáles son verdaderas?'],
      datos: [D.pert, D.elemConj, D.n], correcta: c, clave: c,
      errores: [
        err('CJ-02', textoVF(plana), `Bien leer cada afirmación. Pero tomaste los números de adentro de las llaves como elementos de A: así marcas ${textoVF(plana)}.`),
        err('CJ-01', textoVF(llavesSuelto), `Bien mirar los elementos de A. Pero confundiste un número con el conjunto que solo lo tiene a él: así marcas ${textoVF(llavesSuelto)}.`),
        err('CJX-INVIERTE', textoVF(inv), `Bien revisar cada afirmación. Pero marcaste las falsas en vez de las verdaderas: así marcas ${textoVF(inv)}.`),
      ],
      pasos: [paso('pide', ['Piden cuáles de las tres afirmaciones se cumplen.']),
        paso('datos', ['Los elementos de ', LA(), ` son ${nA}: ${elems.map(e => e.t).join(', ')}.`]),
        paso('regla', ['x ∈ ', LA(), ' solo si x está escrito como uno de sus elementos. Un conjunto de adentro es un solo elemento.']),
        paso('cuentas', [elegidas.map((e, i) => `${ROM[i]}: ${e.v ? 'V' : 'F'}, porque ${porque(e)}.`).join(' ')]),
        paso('sentido', ['Se revisó cada afirmación contra la lista de elementos, sin abrir las llaves de adentro.'])],
      respuesta: [R(c)], _datos: { AT, afirmaciones: elegidas.map(e => e.t), vs },
    };
  }

  // =====================================================================================================================
  // ---- Idea 2: potencia (inclusión y conjunto potencia) ----
  const COSAS = { ahoraTu: ['lápiz', 'regla', 'borrador', 'tijera', 'goma', 'compás', 'plumón'], resuelve: ['naranja', 'plátano', 'manzana', 'lúcuma', 'tuna', 'mandarina', 'pera'] };
  function subconjuntos(rng, banco) {
    const k = rng.entero(3, 6), base = rng.barajar(Array.from({ length: 15 }, (_, i) => i + (banco === 'resuelve' ? 1 : 2))).slice(0, k);
    const rep = rng.moneda() ? rng.barajar(base).slice(0, rng.entero(1, 2)) : [];
    const lista = rng.barajar([...base, ...rep]), c = 2 ** k;
    return {
      enunciado: ['Sea ', LA(), ` = {${lista.map(num).join('; ')}}.`], pregunta: ['¿Cuántos subconjuntos tiene ', LA(), '?'],
      datos: [D.n, D.pot, D.vacioSub], correcta: String(c), clave: String(c),
      errores: [
        rep.length ? err('CJ-04', String(2 ** lista.length), `Bien usar 2 elevado al número de elementos. Pero ${pl(rep.length, 'número está', 'números están')} repetido${rep.length === 1 ? '' : 's'}: con ${lista.length} elementos, así sale ${2 ** lista.length}.`) : null,
        err('CJX-DOBLE', String(2 * k), `Bien contar ${k} elementos. Pero cada elemento duplica los subconjuntos, no les suma 2: ${k} · 2 da ${2 * k}.`),
        err('CJX-CUADRADO', String(k * k), `Bien contar ${k} elementos. Pero es 2 multiplicado ${k} veces, no ${k} por ${k}, que da ${k * k}.`),
        err('CJ-06', String(c - 1), `Bien la potencia de 2. Pero el vacío también es subconjunto: sin él, así sale ${c - 1}.`),
      ],
      pasos: [paso('pide', ['Piden cuántos subconjuntos tiene ', LA(), ', contando ∅ y el mismo ', LA(), '.']),
        paso('datos', ['Sin repetir, ', LA(), ` = ${llaves(orden(base))}: n(`, LA(), `) = ${k}.`]),
        paso('regla', ['Cada elemento entra o no entra: n[P(', LA(), ')] = 2 elevado a n(', LA(), ').']),
        paso('cuentas', [`Con ${k} elementos:`], [`n[P(`, LA(), `)] = ${pot(2, k)} = `, R(c)]),
        paso('sentido', [`${c} incluye a ∅ y a `, LA(), ': los dos son subconjuntos.'])],
      respuesta: [R(c), ' subconjuntos'], _datos: { lista },
    };
  }
  function propios(rng, banco) {
    const k = rng.entero(3, 6), cosas = rng.barajar(COSAS[banco === 'resuelve' ? 'resuelve' : 'ahoraTu']).slice(0, k), x = cosas[0];
    const tipo = rng.elegir(['propios', 'propiosNoVacios', 'conX', 'sinX']);
    const T = 2 ** k, val = { propios: T - 1, propiosNoVacios: T - 2, conX: T / 2, sinX: T / 2 }[tipo];
    const que = { propios: 'subconjuntos propios', propiosNoVacios: 'subconjuntos propios y no vacíos', conX: `subconjuntos que llevan ${x}`, sinX: `subconjuntos que no llevan ${x}` }[tipo];
    const errores = [
      err('CJX-TODOS', String(T), `Bien contar los ${T} subconjuntos. Pero no todos sirven: ${tipo.startsWith('propios') ? 'el mismo conjunto no es propio' : `la mitad ${tipo === 'conX' ? 'no lleva' : 'lleva'} ${x}`}. Sin quitar nada, así sale ${T}.`),
      tipo === 'propios' ? err('CJX-QUITA-DOS', String(T - 2), `Bien quitar el conjunto completo. Pero el vacío sí es propio: quitando también ∅, así sale ${T - 2}.`)
        : tipo === 'propiosNoVacios' ? err('CJ-06', String(T - 1), `Bien quitar uno de los dos. Pero piden propios y no vacíos: hay que quitar el conjunto completo y ∅. Quitando solo uno, así sale ${T - 1}.`)
          : err('CJX-QUITA-UNO', String(T - 1), `Bien partir de los ${T}. Pero no se quita solo uno: cada subconjunto con ${x} tiene su pareja sin ${x}. Quitando uno, así sale ${T - 1}.`),
      err('CJX-DOBLE', String(2 * k), `Bien contar ${k} ${banco === 'resuelve' ? 'frutas' : 'útiles'}. Pero el número de subconjuntos es 2 elevado a ${k}, no ${k} por 2: así sale ${2 * k}.`),
      tipo.startsWith('propios') ? err('CJX-CUADRADO', String(k * k - (tipo === 'propios' ? 1 : 2)), `Bien quitar ${tipo === 'propios' ? 'el conjunto completo' : 'el completo y ∅'}. Pero tomaste ${k} por ${k} en vez de 2 elevado a ${k}: así sale ${k * k - (tipo === 'propios' ? 1 : 2)}.`)
        : err('CJX-SIN-X', String(2 ** (k - 2)), `Bien dejar fijo a ${x}. Pero los otros ${k - 1} elementos pueden entrar o no: son 2 elevado a ${k - 1}, no a ${k - 2}, que da ${2 ** (k - 2)}.`),
    ];
    const ec = { propios: [`${pot(2, k)} − 1 = `, R(val)], propiosNoVacios: [`${pot(2, k)} − 2 = `, R(val)], conX: [`${pot(2, k - 1)} = `, R(val)], sinX: [`${pot(2, k - 1)} = `, R(val)] }[tipo];
    const regla = tipo.startsWith('propios') ? 'Hay 2 elevado a n(A) subconjuntos; se quitan los que la pregunta no admite.' : `Si ${x} está fijo, los otros ${k - 1} elementos entran o no entran.`;
    return {
      enunciado: [banco === 'resuelve' ? 'El frutero es ' : 'El kit de útiles es ', LA(), ` = {${cosas.join('; ')}}.`], pregunta: [`¿Cuántos ${que} tiene `, LA(), '?'],
      datos: tipo.startsWith('propios') ? [D.pot, D.propio, D.vacioSub] : [D.pot, D.sub], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', [`Piden cuántos ${que} tiene `, LA(), '.']), paso('datos', ['n(', LA(), `) = ${k}: hay ${pot(2, k)} = ${T} subconjuntos en total.`]),
        paso('regla', [regla]), paso('cuentas', [tipo === 'propios' ? 'Se quita el mismo conjunto:' : tipo === 'propiosNoVacios' ? 'Se quitan el mismo conjunto y ∅:' : `Se cuentan los subconjuntos de los otros ${k - 1}:`], ec),
        paso('sentido', [tipo.startsWith('propios') ? '∅ es propio porque es distinto del conjunto completo.' : `La mitad de los ${T} ${tipo === 'conX' ? 'lleva' : 'no lleva'} ${x}.`])],
      respuesta: [R(val), ` ${que}`], _datos: { k, pide: tipo },
    };
  }
  // inclusion: A = {a; {a}; b}. ¿Cuántas de estas son verdaderas? (∈ y ⊂). X es un número o { s: [...] } (un conjunto).
  const eqX = (x, y) => (typeof x === 'number' || typeof y === 'number' ? x === y : x.s.length === y.s.length && x.s.every(u => y.s.some(w => eqX(u, w))));
  const txtX = x => (typeof x === 'number' ? num(x) : x.s.length ? `{${x.s.map(txtX).join('; ')}}` : '∅');
  function inclusion(rng, banco) {
    const [a, b, c] = rng.barajar(Array.from({ length: 8 }, (_, i) => i + (banco === 'resuelve' ? 1 : 2))).slice(0, 3);
    const A = [a, { s: [a] }, b], S = (...xs) => ({ s: xs });
    const en = x => A.some(y => eqX(x, y)), sub = x => x.s.every(en);
    const cand = [[S(a), '∈'], [S(a), '⊂'], [S(b), '∈'], [S(b), '⊂'], [S(S(a)), '⊂'], [S(), '∈'], [S(), '⊂'], [c, '∈'], [S(a, b), '⊂'],
      [S(a, c), '⊂'], [S(S(b)), '⊂'], [b, '∈'], [S(b, S(a)), '⊂']];
    const val = ([x, r]) => (r === '∈' ? en(x) : sub(x));
    // CJ-01: leer ∈ como ⊂ y al revés. CJ-03: ∅ siempre elemento y nunca subconjunto.
    const cambia = ([x, r]) => (typeof x === 'number' ? en(x) : r === '∈' ? sub(x) : en(x));
    const vacio = ([x, r]) => (typeof x !== 'number' && !x.s.length ? r === '∈' : val([x, r]));
    const el = rng.barajar(cand).slice(0, 4), cuenta = f => el.filter(f).length, v = cuenta(val);
    const mismo = cuenta(cambia), vacios = cuenta(vacio);
    const AT = `{${A.map(txtX).join('; ')}}`, tx = ([x, r]) => `${txtX(x)} ${r} A`;
    return {
      enunciado: ['Sea ', LA(), ` = ${AT}. Se dan cuatro afirmaciones: ${el.map((e, i) => `${ROM[i]}. ${tx(e)}`).join('   ')}`], pregunta: ['¿Cuántas son verdaderas?'],
      datos: [D.pert, D.sub, D.vacioSub], correcta: String(v), clave: String(v),
      errores: [
        mismo !== v ? err('CJ-01', String(mismo), `Bien revisar cada afirmación. Pero ∈ compara un elemento con A, y ⊂ compara dos conjuntos: leyendo uno por el otro, así sale ${mismo}.`) : null,
        vacios !== v ? err('CJ-03', String(vacios), `Bien ver los elementos escritos. Pero ∅ ⊂ A siempre, y ∅ ∈ A solo si ∅ está escrito entre los elementos: al revés, así sale ${vacios}.`) : null,
        err('CJX-INVIERTE', String(4 - v), `Bien revisar las cuatro. Pero contaste las falsas: así sale ${4 - v}.`),
        v < 4 ? err('CJX-UNA-MAS', String(v + 1), `Bien leer cada afirmación con su signo. Pero diste por verdadera una que no lo es: así sale ${v + 1}.`) : null,
        v > 0 ? err('CJX-UNA-MENOS', String(v - 1), `Bien leer cada afirmación con su signo. Pero diste por falsa una que sí lo es: así sale ${v - 1}.`) : null,
      ],
      pasos: [paso('pide', ['Piden cuántas afirmaciones se cumplen.']),
        paso('datos', ['Los elementos de ', LA(), ` son tres: ${A.map(txtX).join(', ')}.`]),
        paso('regla', ['x ∈ ', LA(), ': x está escrito entre los elementos. X ⊂ ', LA(), ': cada elemento de X es elemento de ', LA(), '. ∅ ⊂ ', LA(), ' siempre.']),
        paso('cuentas', [el.map((e, i) => `${ROM[i]}: ${val(e) ? 'V' : 'F'}.`).join(' '), ` Son ${v}.`]),
        paso('sentido', ['Para ⊂ se abren las llaves del conjunto de la izquierda y se busca cada uno en ', LA(), '.'])],
      respuesta: [R(v), ` ${v === 1 ? 'verdadera' : 'verdaderas'}`], _datos: { a, b, c, afirmaciones: el.map(tx), vs: el.map(val) },
    };
  }

  // =====================================================================================================================
  // ---- Idea 3: operaciones ----
  const OPS = {
    '∪': { f: uni, t: 'A ∪ B', d: 'union' }, '∩': { f: inter, t: 'A ∩ B', d: 'inter' }, 'A−B': { f: dif, t: 'A − B', d: 'dif' },
    'B−A': { f: (X, Y) => dif(Y, X), t: 'B − A', d: 'dif' }, 'Δ': { f: simd, t: 'A Δ B', d: 'simd' },
  };
  function conjAzar(rng, U, k) { return orden(rng.barajar(U).slice(0, k)); }
  function opera(rng, banco) {
    const U = Array.from({ length: banco === 'resuelve' ? 9 : 12 }, (_, i) => i + 1);
    const A = conjAzar(rng, U, rng.entero(3, 5)), B = conjAzar(rng, U, rng.entero(3, 5));
    const I = inter(A, B);
    if (I.length < 1 || I.length >= Math.min(A.length, B.length)) return null;
    const op = rng.elegir(['∪', '∩', 'A−B', 'B−A', 'Δ']), O = OPS[op], c = O.f(A, B);
    const alt = (id, k, por) => { const r = OPS[k].f(A, B); return igual(r, c) ? null : err(id, llaves(r), `${por} Así sale ${OPS[k].t} = ${llaves(r)}.`); };
    const errores = {
      '∪': [alt('CJX-UNION-INTER', '∩', 'Bien mirar los dos conjuntos. Pero la unión junta todo; los que están en los dos son la intersección.'),
        alt('CJ-07', 'Δ', 'Bien juntar los dos. Pero «o» también deja a los que están en los dos.'), alt('CJX-SOLO-UNO', 'A−B', 'Bien empezar por A. Pero la unión también lleva lo que solo está en B.')],
      '∩': [alt('CJ-16', '∪', 'Bien mirar los dos conjuntos. Pero la intersección pide estar en A y también en B; juntaste todo.'),
        alt('CJX-SOLO-UNO', 'A−B', 'Bien mirar A. Pero dejaste lo de A que no está en B, y se pedía lo común.'), alt('CJX-SOLO-UNO', 'Δ', 'Bien separar los conjuntos. Pero dejaste lo que no es común, y se pedía lo común.')],
      'A−B': [alt('CJX-DIF-ORDEN', 'B−A', 'Bien quitar lo común. Pero A − B empieza por A: quitaste al revés.'),
        alt('CJX-DIF-INTER', '∩', 'Bien mirar lo que comparten. Pero A − B quita lo común, no se queda con él.'), alt('CJX-DIF-SIMD', 'Δ', 'Bien quitar lo común. Pero A − B solo deja lo de A; lo de B no entra.')],
      'B−A': [alt('CJX-DIF-ORDEN', 'A−B', 'Bien quitar lo común. Pero B − A empieza por B: quitaste al revés.'),
        alt('CJX-DIF-INTER', '∩', 'Bien mirar lo que comparten. Pero B − A quita lo común, no se queda con él.'), alt('CJX-DIF-SIMD', 'Δ', 'Bien quitar lo común. Pero B − A solo deja lo de B; lo de A no entra.')],
      'Δ': [alt('CJ-07', '∪', 'Bien juntar los dos conjuntos. Pero A Δ B deja fuera a los que están en los dos.'),
        alt('CJX-SOLO-UNO', 'A−B', 'Bien quitar lo común. Pero A Δ B también lleva lo que solo está en B.'), alt('CJX-DIF-INTER', '∩', 'Bien mirar lo común. Pero A Δ B es justo lo que no es común.')],
    }[op];
    return {
      enunciado: ['Sean ', LA(), ` = ${llaves(A)} y `, LB(), ` = ${llaves(B)}.`], pregunta: ['¿Cuál es ', ...pinta(O.t), '?'],
      datos: [D[O.d]], correcta: llaves(c), clave: llaves(c), errores,
      pasos: [paso('pide', ['Piden ', ...pinta(O.t), ', escrito por extensión.']), paso('datos', ['Lo común es ', LA(), ' ∩ ', LB(), ` = ${llaves(I)}.`]),
        paso('regla', [D[O.d]]), paso('cuentas', ['Se revisa cada elemento con esa condición.'], [...pinta(O.t), ' = ', R(llaves(c))]),
        paso('sentido', [`Cada elemento de la respuesta cumple la condición, y ninguno se repite.`])],
      respuesta: [...pinta(O.t), ' = ', R(llaves(c))], _datos: { A, B, op },
    };
  }
  // complemento: con U = {1; …; 10}.
  const EXPR2 = {
    '(A ∪ B)′': { f: (A, B, U) => dif(U, uni(A, B)), d: ['comp', 'union'],
      mal: [['CJX-DE-MORGAN', '(A′ ∪ B′)', (A, B, U) => uni(dif(U, A), dif(U, B)), 'Bien tomar el complemento. Pero el complemento de una unión es la intersección de los complementos; uniste los complementos.'],
        ['CJX-COMP-INTER', '(A ∩ B)′', (A, B, U) => dif(U, inter(A, B)), 'Bien tomar el complemento. Pero lo complementaste a la intersección, no a la unión.'],
        ['CJ-08', 'U sin el universo', (A, B) => [], 'Bien quitar los de A y los de B. Pero lo que queda se busca en U: fuera de A ∪ B, en U, sí hay elementos.']] },
    'A′ ∩ B': { f: (A, B, U) => inter(dif(U, A), B), d: ['comp', 'inter'],
      mal: [['CJX-COMP-OLVIDA', 'A ∩ B', (A, B) => inter(A, B), 'Bien cruzar con B. Pero A′ son los que no están en A; tomaste A.'],
        ['CJX-COMP-UNION', 'A′ ∪ B', (A, B, U) => uni(dif(U, A), B), 'Bien tomar A′. Pero ∩ pide estar en los dos; juntaste todo.'],
        ['CJX-DIF-ORDEN', 'A − B', (A, B) => dif(A, B), 'Bien ver que se quita algo. Pero A′ ∩ B es B sin lo de A; hiciste A sin lo de B.']] },
    'A Δ B': { f: (A, B) => simd(A, B), d: ['simd'],
      mal: [['CJ-07', 'A ∪ B', (A, B) => uni(A, B), 'Bien juntar los dos. Pero A Δ B deja fuera lo común.'],
        ['CJX-DIF-INTER', 'A ∩ B', (A, B) => inter(A, B), 'Bien mirar lo común. Pero A Δ B es justo lo que no es común.'],
        ['CJX-SIMD-COMP', '(A Δ B)′', (A, B, U) => dif(U, simd(A, B)), 'Bien encontrar lo que está en uno solo. Pero se pedía eso mismo, no lo que queda fuera.']] },
    '(A ∩ B)′': { f: (A, B, U) => dif(U, inter(A, B)), d: ['comp', 'inter'],
      mal: [['CJX-DE-MORGAN', 'A′ ∩ B′', (A, B, U) => inter(dif(U, A), dif(U, B)), 'Bien tomar complementos. Pero el complemento de una intersección es la unión de los complementos; los cruzaste.'],
        ['CJX-COMP-INTER', '(A ∪ B)′', (A, B, U) => dif(U, uni(A, B)), 'Bien tomar el complemento. Pero lo complementaste a la unión, no a la intersección.'],
        ['CJX-COMP-OLVIDA', 'A ∩ B', (A, B) => inter(A, B), 'Bien encontrar lo común. Pero faltó el complemento: lo que no es común.']] },
    'B − A′': { f: (A, B) => inter(B, A), d: ['dif', 'comp'],
      mal: [['CJX-COMP-OLVIDA', 'B − A', (A, B) => dif(B, A), 'Bien empezar por B. Pero se quita A′, no A: quitaste los que están en A.'],
        ['CJX-DIF-ORDEN', 'A′ − B', (A, B, U) => dif(dif(U, A), B), 'Bien tomar A′. Pero la resta empieza por B: la hiciste al revés.'],
        ['CJX-COMP-UNION', 'B ∪ A', (A, B) => uni(A, B), 'Bien juntar los elementos de A y B. Pero B − A′ deja solo lo de B que también está en A.']] },
  };
  function complemento(rng, banco) {
    const U = Array.from({ length: banco === 'resuelve' ? 8 : 10 }, (_, i) => i + 1);
    const A = conjAzar(rng, U, rng.entero(3, 5)), B = conjAzar(rng, U, rng.entero(3, 5));
    if (inter(A, B).length < 1 || uni(A, B).length >= U.length - 1) return null;
    const k = rng.elegir(Object.keys(EXPR2)), E = EXPR2[k], c = E.f(A, B, U);
    const errores = E.mal.map(([id, nom, f, por]) => { const r = f(A, B, U); return igual(r, c) ? null : err(id, llaves(r), `${por} Así sale ${llaves(r)}.`); });
    return {
      enunciado: [`Con U = ${llaves(U)}, `, LA(), ` = ${llaves(A)} y `, LB(), ` = ${llaves(B)}.`], pregunta: ['¿Cuál es ', ...pinta(k), '?'],
      datos: E.d.map(x => D[x]), correcta: llaves(c), clave: llaves(c), errores,
      pasos: [paso('pide', ['Piden ', ...pinta(k), ' por extensión.']), paso('datos', [`U tiene ${U.length} elementos. `, LA(), '′ = ', `${llaves(dif(U, A))}; `, LB(), '′ = ', `${llaves(dif(U, B))}.`]),
        paso('regla', ['Se hace primero lo de adentro del paréntesis; el complemento se busca en U.']),
        paso('cuentas', ['Elemento por elemento:'], [...pinta(k), ' = ', R(llaves(c))]),
        paso('sentido', ['Todos los elementos de la respuesta son de U.'])],
      respuesta: [...pinta(k), ' = ', R(llaves(c))], _datos: { U, A, B, expr: k },
    };
  }
  // simplifica: con una condición (A ⊂ B o A ∩ B = ∅), la expresión es igual a una de las alternativas.
  const U4 = [1, 2, 3, 4];
  const todosSub = xs => Array.from({ length: 1 << xs.length }, (_, m) => xs.filter((_, i) => m & (1 << i)));
  const CANDS = { A: (A, B) => A, B: (A, B) => B, '∅': () => [], U: (A, B, U) => U, 'A′': (A, B, U) => dif(U, A), 'B′': (A, B, U) => dif(U, B), 'B − A': (A, B) => dif(B, A), 'A ∪ B': (A, B) => uni(A, B), 'A ∩ B': (A, B) => inter(A, B) };
  const SIMP = [
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: '(A ∪ B) ∩ A′', f: (A, B, U) => inter(uni(A, B), dif(U, A)) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: '(B − A) ∪ A', f: (A, B) => uni(dif(B, A), A) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: 'A′ ∪ B', f: (A, B, U) => uni(dif(U, A), B) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: '(A ∩ B) ∪ (A − B)', f: (A, B) => uni(inter(A, B), dif(A, B)) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: 'B′ ∩ A', f: (A, B, U) => inter(dif(U, B), A) },
    { cond: 'A ∩ B = ∅', ok: (A, B) => !inter(A, B).length, e: '(A ∪ B) − B', f: (A, B) => dif(uni(A, B), B) },
    { cond: 'A ∩ B = ∅', ok: (A, B) => !inter(A, B).length, e: '(A ∪ B) ∩ A′', f: (A, B, U) => inter(uni(A, B), dif(U, A)) },
    { cond: 'A ∩ B = ∅', ok: (A, B) => !inter(A, B).length, e: 'B − A′', f: (A, B) => inter(B, A) },
    { cond: 'A ∩ B = ∅', ok: (A, B) => !inter(A, B).length, e: '(A Δ B) ∩ A', f: (A, B) => inter(simd(A, B), A) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: '(A ∪ B)′ ∪ A', f: (A, B, U) => uni(dif(U, uni(A, B)), A) },
    { cond: 'A ⊂ B', ok: (A, B) => A.every(x => B.includes(x)), e: '(A − B) ∪ (B − A)', f: (A, B) => simd(A, B) },
    { cond: 'A ∩ B = ∅', ok: (A, B) => !inter(A, B).length, e: '(A − B) ∪ B', f: (A, B) => uni(dif(A, B), B) },
  ];
  function casosSimp(s) { const out = []; for (const A of todosSub(U4)) for (const B of todosSub(U4)) if (s.ok(A, B)) out.push([A, B]); return out; }
  function simplifica(rng, banco) {
    const s = rng.elegir(SIMP.filter((_, i) => (banco === 'resuelve' ? i % 3 === 1 : i % 3 !== 1)));
    const cs = casosSimp(s), iguales = Object.keys(CANDS).filter(k => cs.every(([A, B]) => igual(CANDS[k](A, B, U4), s.f(A, B, U4))));
    if (!iguales.length) return null;
    const c = iguales[0];   // la más simple (CANDS va de lo más simple a lo menos); las otras iguales no van de distractor
    const testigo = k => cs.find(([A, B]) => !igual(CANDS[k](A, B, U4), s.f(A, B, U4)));
    const errores = rng.barajar(Object.keys(CANDS).filter(k => !iguales.includes(k))).slice(0, 5).map(k => {
      const [A, B] = testigo(k);
      return err('CJX-SIMPLIFICA', k, `Bien usar ${s.cond}. Pero con U = ${llaves(U4)}, A = ${llaves(A)} y B = ${llaves(B)}, la expresión da ${llaves(s.f(A, B, U4))} y ${k} da ${llaves(CANDS[k](A, B, U4))}.`);
    });
    const [A0, B0] = cs.find(([A, B]) => A.length && B.length > A.length && uni(A, B).length < 4) || cs[cs.length - 1];
    return {
      enunciado: ['Los conjuntos ', LA(), ' y ', LB(), ' están en el universo U y cumplen ', ...pinta(s.cond), '.'], pregunta: ['¿A qué es igual ', ...pinta(s.e), '?'],
      datos: ['∪ junta, ∩ deja lo común, − quita y ′ deja lo que falta para llegar a U.', ...(s.e.includes('Δ') ? ['Δ deja lo que está en uno solo de los dos conjuntos.'] : []),
        s.cond === 'A ⊂ B' ? D.sub : 'A ∩ B = ∅: los dos conjuntos no tienen elementos comunes.'], correcta: c, clave: c, errores,
      pasos: [paso('pide', ['Piden una forma más simple de ', ...pinta(s.e), '.']),
        paso('datos', s.cond === 'A ⊂ B' ? ['Todo elemento de ', LA(), ' está en ', LB(), ': la zona «solo A» está vacía.'] : [LA(), ' y ', LB(), ' no comparten elementos: la zona del medio está vacía.']),
        paso('regla', ['Se sigue un elemento de cada zona que puede tener elementos y se ve si queda en la expresión.']),
        paso('cuentas', [`Por ejemplo, con U = ${llaves(U4)}, A = ${llaves(A0)} y B = ${llaves(B0)}, la expresión da ${llaves(s.f(A0, B0, U4))}, que es ${c}.`], [...pinta(s.e), ' = ', R(c)]),
        paso('sentido', ['Lo mismo pasa con cualquier par de conjuntos que cumpla la condición.'])],
      respuesta: [...pinta(s.e), ' = ', R(c)], _datos: { cond: s.cond, expr: s.e },
    };
  }

  // =====================================================================================================================
  // ---- Idea 4: conteo con dos conjuntos ----
  const PAR = {
    ahoraTu: [['practican natación', 'practican atletismo', 'alumnos'], ['leen historietas', 'leen novelas', 'estudiantes'], ['tienen celular', 'tienen tablet', 'jóvenes'], ['comen pan', 'toman avena', 'vecinos']],
    resuelve: [['juegan ajedrez', 'juegan damas', 'alumnos'], ['bailan huaino', 'bailan saya', 'danzantes'], ['hablan quechua', 'hablan aimara', 'vecinos']],
  };
  function union(rng, banco) {
    const [pa, pb, quien] = rng.elegir(PAR[banco === 'resuelve' ? 'resuelve' : 'ahoraTu']);
    const x = rng.entero(3, 12), a = x + rng.entero(4, 15), b = x + rng.entero(3, 14);
    const pide = rng.elegir(['union', 'soloA', 'unSolo']);
    const val = { union: a + b - x, soloA: a - x, unSolo: a + b - 2 * x }[pide];
    const que = { union: `${pa} o ${pb}`, soloA: `solo ${pa}`, unSolo: 'hacen solo una de las dos cosas' }[pide];
    const errores = {
      union: [err('CJ-09', String(a + b), `Bien sumar los dos grupos. Pero los ${x} que hacen las dos cosas quedaron contados dos veces: así sale ${a + b}.`),
        err('CJ-07', String(a + b - 2 * x), `Bien quitar a los de las dos cosas. Pero «o» también los incluye: restándolos dos veces, así sale ${a + b - 2 * x}.`),
        err('CJ-16', String(x), `Bien ubicar a los que hacen las dos cosas. Pero «o» pide al menos una: los de las dos solo son ${x}.`)],
      soloA: [err('CJX-SOLO-INCLUYE', String(a), `Bien partir del grupo. Pero «solo» deja fuera a los ${x} que también ${pb}: con ellos, así sale ${a}.`),
        err('CJX-SOLO-OTRO', String(b - x), `Bien restar a los de las dos cosas. Pero se los restaste al otro grupo: así sale ${b - x}.`),
        err('CJ-09', String(a + b - x), `Bien usar la fórmula de la unión. Pero esa da a todos los que hacen alguna: ${a + b - x}.`)],
      unSolo: [err('CJ-09', String(a + b - x), `Bien quitar a los repetidos una vez. Pero los ${x} de las dos cosas no hacen «solo una»: con ellos, así sale ${a + b - x}.`),
        err('CJX-SUMA', String(a + b), `Bien sumar los dos grupos. Pero los ${x} de las dos cosas se cuentan dos veces y no van: así sale ${a + b}.`),
        err('CJX-SOLO-UNO', String(a - x), `Bien quitar a los de las dos cosas de un grupo. Pero también hay que contar los que solo hacen la otra: solo de un grupo, así sale ${a - x}.`)],
    }[pide];
    return {
      enunciado: [`En una encuesta, ${a} ${quien} ${pa} y ${b} ${pb}; ${x} de ellos hacen las dos cosas.`], pregunta: [`¿Cuántos ${que}?`],
      datos: pide === 'union' ? [D.nUnion] : pide === 'soloA' ? [D.nDif] : [D.nDif, D.nUnion], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', [`Piden cuántos ${que}.`]), paso('datos', [LA(), `: los que ${pa}; `, LB(), `: los que ${pb}. n(`, LA(), `) = ${a}, n(`, LB(), `) = ${b} y n(`, LA(), ' ∩ ', LB(), `) = ${x}.`]),
        paso('regla', ['Los que hacen las dos cosas están dentro de los dos totales: se restan una vez para la unión, y del total de su grupo para «solo».']),
        paso('cuentas', { union: [`Unión: ${a} + ${b} − ${x}.`], soloA: [`Solo el primero: ${a} − ${x}.`], unSolo: [`Solo el primero, ${a} − ${x} = ${a - x}; solo el segundo, ${b} − ${x} = ${b - x}.`] }[pide],
          { union: [`${a} + ${b} − ${x} = `, R(val)], soloA: [`${a} − ${x} = `, R(val)], unSolo: [`${a - x} + ${b - x} = `, R(val)] }[pide]),
        paso('sentido', [`Las regiones suman la unión: ${a - x} + ${x} + ${b - x} = ${a + b - x}.`])],
      respuesta: [R(val), ` ${quien}`.replace(/s$/, val === 1 ? '' : 's')], _datos: { a, b, x, pide },
    };
  }
  function ninguno(rng, banco) {
    const [pa, pb, quien] = rng.elegir(PAR[banco === 'resuelve' ? 'resuelve' : 'ahoraTu']);
    const x = rng.entero(2, 10), sa = rng.entero(3, 14), sb = rng.entero(3, 14), ni = rng.entero(2, 9), U = sa + sb + x + ni;
    const a = sa + x, b = sb + x;
    const pide = rng.elegir(['ambos', 'soloA', 'uno']);
    const val = { ambos: x, soloA: sa, uno: sa + sb }[pide];
    const que = { ambos: 'hacen las dos cosas', soloA: `solo ${pa}`, uno: 'hacen solo una de las dos cosas' }[pide];
    const errores = {
      ambos: [err('CJX-OLVIDA-NINGUNO', String(a + b - U), `Bien comparar n(A) + n(B) con el total. Pero ${ni} no están en ningún grupo y no cuentan en la unión: sin quitarlos, así sale ${a + b - U}.`),
        err('CJX-UNION-POR-INTER', String(U - ni), `Bien quitar a los que no hacen nada. Pero ${U} − ${ni} = ${U - ni} es la unión, no los de las dos cosas.`),
        err('CJX-SOLO-OTRO', String(U - ni - a), `Bien hallar la unión, ${U - ni}. Pero al restarle ${a} quedan los que solo ${pb}: ${U - ni - a}.`)],
      soloA: [err('CJX-SOLO-OTRO', String(sb), `Bien hallar la unión y restar. Pero restaste el primer grupo: así quedan los que solo ${pb}, ${sb}.`),
        err('CJX-OLVIDA-NINGUNO', String(U - b), `Bien quitar el segundo grupo del total. Pero los ${ni} que no hacen nada también quedan fuera: así sale ${U - b}.`),
        err('CJX-SOLO-INCLUYE', String(a), `Bien leer el dato del primer grupo. Pero «solo» quita a los que también ${pb}: ${a} los incluye.`)],
      uno: [err('CJX-OLVIDA-NINGUNO', String(U - x), `Bien quitar a los de las dos cosas. Pero los ${ni} que no hacen nada tampoco hacen una: así sale ${U - x}.`),
        err('CJ-09', String(U - ni), `Bien quitar a los que no hacen nada. Pero esa es la unión: los ${x} de las dos cosas siguen ahí, y así sale ${U - ni}.`),
        err('CJX-SOLO-UNO', String(sa), `Bien hallar a los que solo ${pa}. Pero también hacen una sola cosa los que solo ${pb}: así sale ${sa}.`)],
    }[pide];
    const uniV = U - ni;
    return {
      enunciado: [`De ${U} ${quien}, ${a} ${pa}, ${b} ${pb} y ${ni} no hacen ninguna de las dos cosas.`], pregunta: [`¿Cuántos ${que}?`],
      datos: [D.nUnion, D.ninguno], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', [`Piden cuántos ${que}.`]), paso('datos', [LA(), `: los que ${pa}; `, LB(), `: los que ${pb}. n(U) = ${U}, n(`, LA(), `) = ${a}, n(`, LB(), `) = ${b}; fuera de los dos, ${ni}.`]),
        paso('regla', ['Primero la unión: n(', LA(), ' ∪ ', LB(), ') = n(U) − ninguno. Después la fórmula de la unión da la intersección.']),
        paso('cuentas', [`Unión: ${U} − ${ni} = ${uniV}. Los de las dos: ${a} + ${b} − ${uniV} = ${x}.`],
          { ambos: ['n(', LA(), ' ∩ ', LB(), ') = ', R(x)], soloA: [`${a} − ${x} = `, R(sa)], uno: [`${uniV} − ${x} = `, R(sa + sb)] }[pide]),
        paso('sentido', [`Las cuatro regiones suman el total: ${sa} + ${x} + ${sb} + ${ni} = ${U}.`])],
      respuesta: [R(val), ` ${quien}`.replace(/s$/, val === 1 ? '' : 's')], _datos: { U, a, b, ni, pide },
    };
  }
  // carroll: personas por sexo (fila) y una actividad (columna).
  const CARROLL = { ahoraTu: [['estudian', 'no estudian'], ['trabajan', 'no trabajan'], ['usan lentes', 'no usan lentes']], resuelve: [['tienen bicicleta', 'no tienen bicicleta'], ['hacen deporte', 'no hacen deporte']] };
  function carroll(rng, banco) {
    const [si, no] = rng.elegir(CARROLL[banco === 'resuelve' ? 'resuelve' : 'ahoraTu']);
    const hs = rng.entero(4, 20), hn = rng.entero(4, 20), ms = rng.entero(4, 20), mn = rng.entero(4, 20), T = hs + hn + ms + mn;
    const H = hs + hn, S = hs + ms;
    if (new Set([hs, hn, ms, mn]).size < 4) return null;
    return {
      enunciado: [`En un grupo de ${T} personas hay ${H} hombres. ${S} ${si}, y de ellos ${hs} son hombres.`], pregunta: [`¿Cuántas mujeres ${no}?`],
      datos: [D.carroll, 'Cada persona es hombre o mujer, y cada una está en una sola casilla.'], correcta: String(mn), clave: String(mn),
      errores: [
        err('CJX-CARROLL-DOBLE', String(T - H - S), `Bien quitar los hombres y los que ${si}. Pero los ${hs} hombres que ${si} quedaron restados dos veces: así sale ${T - H - S}.`),
        err('CJX-CARROLL-FILA', String(T - S), `Bien quitar a los que ${si}. Pero también quedan los hombres que ${no}: sin quitarlos, así sale ${T - S}.`),
        err('CJX-CARROLL-CASILLA', String(ms), `Bien encontrar una casilla de mujeres. Pero ${ms} son las mujeres que ${si}.`),
        err('CJX-CARROLL-CASILLA', String(hn), `Bien completar la fila de los hombres. Pero ${hn} son los hombres que ${no}.`),
      ],
      pasos: [paso('pide', [`Piden la casilla «mujeres que ${no}».`]), paso('datos', [`Total ${T}; hombres ${H}; ${si} ${S}; hombres que ${si}, ${hs}.`]),
        paso('regla', [D.carroll]),
        paso('cuentas', [`Mujeres: ${T} − ${H} = ${T - H}. Mujeres que ${si}: ${S} − ${hs} = ${ms}.`], [`${T - H} − ${ms} = `, R(mn)]),
        paso('sentido', [`Las cuatro casillas suman ${hs} + ${hn} + ${ms} + ${R(mn).t} = ${T}.`])],
      respuesta: [R(mn), mn === 1 ? ' mujer' : ' mujeres'], _datos: { hs, hn, ms, mn, si },
    };
  }

  // =====================================================================================================================
  // ---- Idea 5: tres conjuntos ----
  // Regiones: a, b, c (solo uno), ab, ac, bc (solo dos), abc (los tres), fuera.
  function regionesAzar(rng, max = 9) { const r = {}; for (const k of ['a', 'b', 'c', 'ab', 'ac', 'bc']) r[k] = rng.entero(1, max); r.abc = rng.entero(1, 6); r.fuera = rng.entero(0, 8); return r; }
  const cuentas3 = r => ({ nA: r.a + r.ab + r.ac + r.abc, nB: r.b + r.ab + r.bc + r.abc, nC: r.c + r.ac + r.bc + r.abc,
    nAB: r.ab + r.abc, nAC: r.ac + r.abc, nBC: r.bc + r.abc, uno: r.a + r.b + r.c, dos: r.ab + r.ac + r.bc, tres: r.abc,
    union: r.a + r.b + r.c + r.ab + r.ac + r.bc + r.abc, U: r.a + r.b + r.c + r.ab + r.ac + r.bc + r.abc + r.fuera });
  const venn3 = r => ({ escena: 'venn3', regiones: { A: String(r.a), B: String(r.b), C: String(r.c), AB: String(r.ab), AC: String(r.ac), BC: String(r.bc), ABC: String(r.abc), '': String(r.fuera) } });
  function regiones(rng, banco) {
    // «Solo en A» se lee directo del diagrama: queda como caso resuelto, no como pregunta de «Ahora tú».
    const r = regionesAzar(rng), k = cuentas3(r), pide = rng.elegir(banco === 'resuelve' ? ['nA', 'nAB', 'dos', 'alMenosDos', 'soloA'] : ['nA', 'nAB', 'dos', 'alMenosDos']);
    const val = { nA: k.nA, nAB: k.nAB, dos: k.dos, alMenosDos: k.dos + k.tres, soloA: r.a }[pide];
    const pideT = { nA: ['Piden n(', LA(), '): todo el aro de ', LA(), '.'], nAB: ['Piden n(', LA(), ' ∩ ', LB(), '): los que están en ', LA(), ' y en ', LB(), ', con o sin ', LC(), '.'], dos: ['Piden los que están en exactamente dos talleres.'], alMenosDos: ['Piden los que están en dos o en tres talleres.'], soloA: ['Piden los que están en ', LA(), ' y en ningún otro.'] }[pide];
    const q = { nA: ['¿Cuánto vale n(', LA(), ')?'], nAB: ['¿Cuánto vale n(', LA(), ' ∩ ', LB(), ')?'], dos: ['¿Cuántos están en exactamente dos talleres?'], alMenosDos: ['¿Cuántos están en al menos dos talleres?'], soloA: ['¿Cuántos están solo en ', LA(), '?'] }[pide];
    const errores = {
      nA: [err('CJX-SOLO-INCLUYE', String(r.a), `Bien empezar por la región de ${'A'}. Pero n(A) es todo el aro: ${r.a} es solo la parte de afuera.`),
        err('CJX-OLVIDA-CENTRO', String(k.nA - r.abc), `Bien sumar las regiones del aro A. Pero faltó el centro, ${r.abc}: así sale ${k.nA - r.abc}.`),
        err('CJ-09', String(k.nA + r.abc), `Bien sumar el aro A. Pero contaste el centro dos veces: así sale ${k.nA + r.abc}.`)],
      nAB: [err('CJ-10', String(r.ab), `Bien ubicar la zona de A y B. Pero n(A ∩ B) también cuenta el centro, ${r.abc}: sin el centro, ${r.ab}.`),
        err('CJX-OLVIDA-CENTRO', String(r.abc), `Bien ver el centro. Pero n(A ∩ B) también tiene a los que solo están en A y B: el centro solo es ${r.abc}.`),
        err('CJ-16', String(k.nA + k.nB - k.nAB), `Bien juntar A y B. Pero ∩ pide estar en los dos; la unión da ${k.nA + k.nB - k.nAB}.`)],
      dos: [err('CJ-11', String(k.dos + k.tres), `Bien sumar las zonas de dos. Pero «exactamente dos» deja fuera el centro: con él, así sale ${k.dos + k.tres}.`),
        err('CJX-PARES-INCLUSIVOS', String(k.nAB + k.nAC + k.nBC), `Bien mirar las tres parejas. Pero cada una incluye el centro: así sale ${k.nAB + k.nAC + k.nBC}.`),
        err('CJX-UNO-POR-DOS', String(k.uno), `Bien leer el diagrama. Pero ${k.uno} son los que están en uno solo.`)],
      alMenosDos: [err('CJ-11', String(k.dos), `Bien sumar las zonas de dos. Pero «al menos dos» también incluye ${r.abc === 1 ? 'al alumno' : `a los ${r.abc}`} de los tres: sin ${r.abc === 1 ? 'él' : 'ellos'}, ${k.dos}.`),
        err('CJX-PARES-INCLUSIVOS', String(k.nAB + k.nAC + k.nBC), `Bien mirar las tres parejas. Pero sumarlas cuenta el centro tres veces: así sale ${k.nAB + k.nAC + k.nBC}.`),
        err('CJX-UNO-POR-DOS', String(k.union - k.dos - k.tres), `Bien usar el diagrama. Pero ${k.union - k.dos - k.tres} son los que están en uno solo.`)],
      soloA: [err('CJX-SOLO-INCLUYE', String(k.nA), `Bien sumar el aro A. Pero «solo A» deja fuera todo lo que A comparte: entero, el aro da ${k.nA}.`),
        err('CJX-SOLO-OTRO', String(r.b), `Bien buscar una región de afuera. Pero ${r.b} es la de solo B.`),
        err('CJX-SOLO-PAREJA', String(r.a + r.ab), `Bien tomar la región de afuera. Pero sumaste también la de A y B: así sale ${r.a + r.ab}.`)],
    }[pide];
    const ec = { nA: [`${r.a} + ${r.ab} + ${r.ac} + ${r.abc} = `, R(val)], nAB: [`${r.ab} + ${r.abc} = `, R(val)], dos: [`${r.ab} + ${r.ac} + ${r.bc} = `, R(val)], alMenosDos: [`${r.ab} + ${r.ac} + ${r.bc} + ${r.abc} = `, R(val)], soloA: ['solo ', LA(), ' = ', R(val)] }[pide];
    return {
      enunciado: ['En los talleres ', LA(), ', ', LB(), ' y ', LC(), ` hay estos alumnos: solo en A, ${r.a}; solo en B, ${r.b}; solo en C, ${r.c}; solo en A y B, ${r.ab}; solo en A y C, ${r.ac}; solo en B y C, ${r.bc}; en los tres, ${r.abc}.`], pregunta: q,
      // Con el diagrama a la vista (teoría), el enunciado no repite las siete regiones.
      enunciadoCorto: ['El diagrama trae cuántos alumnos hay en cada región de los talleres ', LA(), ', ', LB(), ' y ', LC(), '.'],
      // El dato es el de lo que se pide, no el de otra pregunta (lector en frío 2).
      datos: [{ nA: 'n(A): todos los que están en el aro A, en cualquiera de sus regiones.', nAB: 'n(A ∩ B): los que están en A y en B, estén o no en C.', dos: D.exacto, alMenosDos: D.exacto, soloA: 'Solo en A: los de A que no están en B ni en C.' }[pide]], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', pideT), paso('datos', ['Cada número del diagrama es una región, sin repetir a nadie.']),
        paso('regla', ['Se suman las regiones que cumplen lo que se pide.']), paso('cuentas', ['Las regiones que cumplen:'], ec),
        paso('sentido', [`Todas las regiones de adentro suman ${k.union}; la respuesta es una parte.`])],
      respuesta: [R(val), val === 1 ? ' alumno' : ' alumnos'], _datos: { r, pide },
    };
  }
  const TALLERES = { ahoraTu: ['danza', 'ajedrez', 'teatro'], resuelve: ['dibujo', 'música', 'oratoria'] };
  function exactos(rng, banco) {
    const t = TALLERES[banco === 'resuelve' ? 'resuelve' : 'ahoraTu'];
    const x = rng.entero(2, 6), pab = x + rng.entero(1, 7), pac = x + rng.entero(1, 7), pbc = x + rng.entero(1, 7), S = pab + pac + pbc;
    if (pab === 8 && pac === 7 && pbc === 5 && x === 3) return null;   // el caso de la Predice de la idea
    const pide = rng.elegir(['dos', 'alMenosDos']), val = pide === 'dos' ? S - 3 * x : S - 2 * x;
    const errores = pide === 'dos' ? [
      err('CJX-PARES-INCLUSIVOS', String(S), `Bien sumar las tres parejas. Pero cada dato incluye a los ${x} de los tres talleres: así sale ${S}.`),
      err('CJX-RESTA-UNA', String(S - x), `Bien restar a los de los tres. Pero están en cada uno de los tres datos: restándolos una vez, así sale ${S - x}.`),
      err('CJ-11', String(S - 2 * x), `Bien quitar el centro de las tres parejas. Pero sumar ${x} al final da «al menos dos»: así sale ${S - 2 * x}.`),
      err('CJX-UNA-PAREJA', String(pab - x), `Bien quitar el centro de una pareja. Pero faltan las otras dos: solo con ${t[0]} y ${t[1]}, así sale ${pab - x}.`),
      err('CJX-UNA-PAREJA', String(pbc - x), `Bien quitar el centro de una pareja. Pero faltan las otras dos: solo con ${t[1]} y ${t[2]}, así sale ${pbc - x}.`),
    ] : [
      err('CJX-PARES-INCLUSIVOS', String(S), `Bien sumar las tres parejas. Pero los ${x} de los tres talleres quedaron contados tres veces: así sale ${S}.`),
      err('CJ-11', String(S - 3 * x), `Bien quitar el centro de cada pareja. Pero «al menos dos» incluye a los de los tres: sin ellos, ${S - 3 * x}.`),
      err('CJX-RESTA-UNA', String(S - x), `Bien restar el centro. Pero se cuenta tres veces y debe quedar una: restándolo una vez, así sale ${S - x}.`),
    ];
    return {
      enunciado: [`En la feria, ${pab} alumnos están en ${t[0]} y ${t[1]}, ${pac} en ${t[0]} y ${t[2]}, y ${pbc} en ${t[1]} y ${t[2]}. Cada dato incluye a los ${x} de los tres talleres.`],
      pregunta: [`¿Cuántos están en ${pide === 'dos' ? 'exactamente' : 'al menos'} dos talleres?`],
      datos: [D.incl, D.exacto], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', [`Piden los que están en ${pide === 'dos' ? 'exactamente' : 'al menos'} dos talleres.`]), paso('datos', [`Parejas: ${pab}, ${pac} y ${pbc}. Los tres: ${x}.`]),
        paso('regla', ['Se llena desde el centro: cada región «solo dos» es el dato de la pareja menos los de los tres.']),
        paso('cuentas', [`Solo dos: ${pab} − ${x} = ${pab - x}, ${pac} − ${x} = ${pac - x} y ${pbc} − ${x} = ${pbc - x}.`],
          pide === 'dos' ? [`${pab - x} + ${pac - x} + ${pbc - x} = `, R(val)] : [`${pab - x} + ${pac - x} + ${pbc - x} + ${x} = `, R(val)]),
        paso('sentido', [pide === 'dos' ? `Los ${x} del centro no entran: están en tres talleres, no en dos.` : `Los ${x} del centro entran una sola vez.`])],
      respuesta: [R(val), val === 1 ? ' alumno' : ' alumnos'], _datos: { pab, pac, pbc, x, pide },
    };
  }
  function union3(rng, banco) {
    const r = regionesAzar(rng, banco === 'resuelve' ? 7 : 9);
    r.fuera = rng.entero(4, 14); r.abc = rng.entero(1, Math.min(5, r.fuera - 1));
    const k = cuentas3(r), pide = rng.elegir(['fuera', 'soloA']);
    const sumas = k.nA + k.nB + k.nC, pares = k.nAB + k.nAC + k.nBC;
    const val = pide === 'fuera' ? r.fuera : r.a;
    const errores = pide === 'fuera' ? [
      err('CJX-OLVIDA-CENTRO', String(k.U - (sumas - pares)), `Bien sumar los talleres y restar las parejas. Pero así el centro queda sin contar: hay que volver a sumar ${r.abc}. Sin eso, así sale ${k.U - (sumas - pares)}.`),
      err('CJX-CENTRO-DOBLE', String(k.U - (sumas - pares + 2 * r.abc)), `Bien usar la fórmula de tres conjuntos. Pero el centro se suma una vez, no dos: así sale ${k.U - (sumas - pares + 2 * r.abc)}.`),
      err('CJX-UNION-POR-FUERA', String(k.union), `Bien hallar la unión, ${k.union}. Pero se pedían los que no están en ningún taller.`),
      err('CJX-SOLO-UNO', String(k.U - (r.a + r.b + r.c)), `Bien restar del total. Pero restaste solo a los que están en un taller; también están los de dos y tres. Así sale ${k.U - (r.a + r.b + r.c)}.`),
    ] : [
      err('CJX-OLVIDA-CENTRO', String(k.nA - k.nAB - k.nAC), `Bien restar las dos parejas de danza. Pero las dos traen el centro, y se restó dos veces: falta sumar ${r.abc}. Así sale ${k.nA - k.nAB - k.nAC}.`),
      err('CJ-12', String(k.nA - k.nAB - k.nAC + 2 * r.abc), `Bien quitar a los que comparten. Pero el centro se resta dos veces y se suma una: sumándolo dos, así sale ${k.nA - k.nAB - k.nAC + 2 * r.abc}.`),
      err('CJX-SOLO-INCLUYE', String(k.nA - r.abc), `Bien quitar a los de los tres talleres. Pero «solo danza» también deja fuera a los de danza y otro taller: así sale ${k.nA - r.abc}.`),
      err('CJX-SOLO-PAREJA', String(k.nA - k.nAB), `Bien restar a los de danza y ajedrez. Pero también hay que quitar a los de danza y teatro: así sale ${k.nA - k.nAB}.`),
    ];
    const enun = [`De ${k.U} alumnos: ${k.nA} en danza, ${k.nB} en ajedrez, ${k.nC} en teatro; ${k.nAB} en danza y ajedrez, ${k.nAC} en danza y teatro, ${k.nBC} en ajedrez y teatro; ${r.abc} en los tres.`];
    return {
      enunciado: pide === 'fuera' ? enun : [enun[0].replace(/^De \d+ alumnos: (\d+) en/, 'En la feria hay $1 alumnos en')], pregunta: [pide === 'fuera' ? '¿Cuántos no están en ningún taller?' : '¿Cuántos están solo en danza?'],
      datos: pide === 'fuera' ? [D.nUnion3, D.incl] : [D.incl, 'Solo danza: los de danza que no están en ajedrez ni en teatro.'], correcta: String(val), clave: String(val), errores,
      pasos: pide === 'fuera' ? [paso('pide', ['Piden los que no están en ningún taller.']),
        paso('datos', [LA(), ' danza, ', LB(), ' ajedrez, ', LC(), ` teatro. Talleres: ${k.nA}, ${k.nB} y ${k.nC}. Parejas: ${k.nAB}, ${k.nAC} y ${k.nBC}. Los tres: ${r.abc}.`]),
        paso('regla', [D.nUnion3F]),
        paso('cuentas', [`Unión: ${sumas} − ${pares} + ${r.abc} = ${k.union}.`], [`${k.U} − ${k.union} = `, R(val)]),
        paso('sentido', [`Los ${k.union} de la unión y los ${val} de afuera suman ${k.U}.`])]
        : [paso('pide', ['Piden los que están en danza y en ningún otro taller.']),
          paso('datos', [LA(), ` danza: ${k.nA}. Con ajedrez: ${k.nAB}. Con teatro: ${k.nAC}. En los tres: ${r.abc}.`]),
          paso('regla', ['Se llena desde el centro: solo dos = dato de la pareja − los tres.']),
          paso('cuentas', [`Solo danza y ajedrez: ${k.nAB} − ${r.abc} = ${r.ab}. Solo danza y teatro: ${k.nAC} − ${r.abc} = ${r.ac}.`], [`${k.nA} − ${r.ab} − ${r.ac} − ${r.abc} = `, R(val)]),
          paso('sentido', [`Las cuatro regiones de danza suman ${val} + ${r.ab} + ${r.ac} + ${r.abc} = ${k.nA}.`])],
      respuesta: [R(val), val === 1 ? ' alumno' : ' alumnos'], _datos: { r, pide },
    };
  }

  // =====================================================================================================================
  // ---- Idea 6: pares ordenados y producto cartesiano ----
  const PLATOS = ['arroz', 'sopa', 'ceviche', 'lentejas', 'tallarín', 'cau cau'], BEBIDAS = ['chicha', 'agua', 'emoliente', 'limonada', 'refresco', 'té'];
  const enLista3 = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} o ${xs[xs.length - 1]}` : xs[0]);
  function pares(rng, banco) {
    if (rng.moneda()) {
      const A = orden(rng.barajar(Array.from({ length: 9 }, (_, i) => i + (banco === 'resuelve' ? 1 : 2))).slice(0, rng.entero(2, 4)));
      const B = orden(rng.barajar(Array.from({ length: 9 }, (_, i) => i + (banco === 'resuelve' ? 3 : 1))).slice(0, rng.entero(2, 4)));
      const a = rng.elegir(A), b = rng.elegir(B.filter(y => !A.includes(y) || y !== a));
      if (b === undefined || A.includes(b) && B.includes(a)) return null;
      const c = `(${a}; ${b})`, otrosA = A.filter(z => z !== a), otrosB = B.filter(z => z !== b);
      // Cada par equivocado falla en un lugar: se ofrece solo si de verdad no está en A × B, y su explicación dice qué
      // lugar falla. Con solo tres (el volteado, dos de A, dos de B) la correcta era siempre la más parecida a todas y
      // el armado la descartaba: esta forma no salía nunca (auditoría, 23 dic). Por eso hay cinco candidatos.
      const falla = (x, y) => (!A.includes(x) ? `el primero debe ser de A, y ${x} no es de A` : `el segundo debe ser de B, y ${y} no es de B`);
      const cand = (id, x, y, bien) => (x === undefined || y === undefined || (A.includes(x) && B.includes(y)) ? null : err(id, `(${x}; ${y})`, `${bien} Pero ${falla(x, y)}.`));
      const errores = [
        cand('CJ-14', b, a, 'Bien usar un número de cada conjunto.'),
        cand('CJX-DOS-DE-A', a, otrosA[0], 'Bien empezar con un elemento de A.'),
        cand('CJX-DOS-DE-B', otrosB[0], b, 'Bien terminar con un elemento de B.'),
        cand('CJ-14', otrosB[0], otrosA[0], 'Bien usar un número de cada conjunto.'),
        cand('CJX-DOS-DE-A', otrosA[0], otrosA[1] !== undefined ? otrosA[1] : a, 'Bien empezar con un elemento de A.'),
      ];
      return {
        // En «Así se resuelve» no hay alternativas a la vista: la pregunta trae los tres pares entre los que se elige.
        enunciado: ['Sean ', LA(), ` = ${llaves(A)} y `, LB(), ` = ${llaves(B)}.`],
        pregunta: ['¿Cuál de estos pares pertenece a ', LA(), ' × ', LB(), ...(banco === 'resuelve' ? [`: ${enLista3([c, ...errores.filter(Boolean).slice(0, 2).map(e => e.texto)].sort())}?`] : ['?'])],
        datos: [D.prod], correcta: c, clave: c, errores,
        pasos: [paso('pide', ['Piden un par de ', LA(), ' × ', LB(), '.']), paso('datos', ['Primer lugar: un elemento de ', LA(), '. Segundo lugar: uno de ', LB(), '.']),
          paso('regla', [D.prod]), paso('cuentas', [`${a} ∈ `, LA(), ` y ${b} ∈ `, LB(), '.'], [R(c), ' ∈ ', LA(), ' × ', LB()]),
          paso('sentido', ['El orden importa: el primero de cada par sale de ', LA(), '.'])],
        respuesta: [R(c)], _datos: { A, B, forma: 'pertenece' },
      };
    }
    const np = rng.entero(2, 5), nb = rng.entero(2, 5), c = np * nb;
    return {
      enunciado: [`El comedor ofrece ${np} platos y ${nb} bebidas. Un pedido es un par (plato; bebida).`], pregunta: ['¿Cuántos pedidos distintos hay?'],
      datos: [D.prod, D.nProd], correcta: String(c), clave: String(c),
      errores: [err('CJ-13', String(np + nb), `Bien contar platos y bebidas. Pero cada plato va con cada bebida: sumando, así sale ${np + nb}.`),
        err('CJ-14', String(2 * c), `Bien multiplicar ${np} · ${nb}. Pero (plato; bebida) ya tiene su orden: contando también el par al revés, así sale ${2 * c}.`),
        // Con 2 platos y 2 bebidas, 2 elevado a 2 da lo mismo que 2 · 2: ese distractor no se ofrece (antes el valor y la
        // explicación usaban condiciones distintas).
        np ** nb === c ? null : err('CJX-POTENCIA', String(np ** nb), `Bien combinar platos y bebidas. Pero no es ${np} elevado a ${nb}: así sale ${np ** nb}.`)],
      pasos: [paso('pide', ['Piden n(', LA(), ' × ', LB(), '): cuántos pares (plato; bebida).']), paso('datos', ['n(', LA(), `) = ${np} platos y n(`, LB(), `) = ${nb} bebidas.`]),
        paso('regla', [D.nProd]), paso('cuentas', ['Cada plato abre una fila de bebidas:'], [`${np} · ${nb} = `, R(c)]), paso('sentido', [`Son ${np} filas de ${nb} pedidos.`])],
      respuesta: [R(c), ' pedidos'], _datos: { np, nb, forma: 'cuenta' },
    };
  }
  function igualdad(rng, banco) {
    const x = rng.entero(1, 9), y = rng.entero(1, 9), p = rng.entero(2, 3), q = rng.entero(1, 7), s = rng.entero(1, 6);
    const izq1 = `${p}x − ${q}`, v1 = p * x - q, izq2 = `y + ${s}`, v2 = y + s;
    if (v1 <= 0 || v1 === v2) return null;
    const pide = banco === 'resuelve' ? 'suma' : rng.elegir(['suma', 'producto']);
    const val = pide === 'suma' ? x + y : x * y;
    // Al revés: px − q = v2 y y + s = v1.
    const xr = (v2 + q) / p, yr = v1 - s;
    const errores = [
      Number.isInteger(xr) && yr > 0 ? err('CJ-14', String(pide === 'suma' ? xr + yr : xr * yr), `Bien igualar componentes. Pero las igualaste cruzadas, la primera con la segunda: así x = ${xr}, y = ${yr}, y sale ${pide === 'suma' ? xr + yr : xr * yr}.`) : null,
      (() => { const xs = (v1 - q) / p; if (!Number.isInteger(xs) || xs < 1 || xs === x) return null; const w = pide === 'suma' ? xs + y : xs * y;
        return err('CJX-SIGNO', String(w), `Bien igualar la primera componente. Pero al despejar restaste ${q} en vez de sumarlo: así x = ${xs}, y sale ${w}.`); })(),
      err('CJX-SOLO-X', String(pide === 'suma' ? x : y), `Bien hallar ${pide === 'suma' ? 'x' : 'y'}. Pero se pedía ${pide === 'suma' ? 'x + y' : 'x · y'}: ${pide === 'suma' ? `x solo es ${x}` : `y solo es ${y}`}.`),
      err('CJX-OPERA', String(pide === 'suma' ? x * y : x + y), `Bien hallar x = ${x} e y = ${y}. Pero se pedía ${pide === 'suma' ? 'la suma' : 'el producto'}: ${pide === 'suma' ? `${x} · ${y}` : `${x} + ${y}`} da ${pide === 'suma' ? x * y : x + y}.`),
    ].filter(e => e && Number.isInteger(+e.texto));
    return {
      enunciado: [`Los pares (${izq1}; ${izq2}) y (${v1}; ${v2}) son iguales.`], pregunta: [`¿Cuánto vale ${pide === 'suma' ? 'x + y' : 'x · y'}?`],
      datos: [D.par], correcta: String(val), clave: String(val), errores,
      pasos: [paso('pide', [`Piden ${pide === 'suma' ? 'x + y' : 'x · y'}.`]), paso('datos', ['Dos pares iguales tienen iguales la primera componente y la segunda.']),
        paso('regla', [D.par]), paso('cuentas', [`${izq1} = ${v1}, así que x = ${x}. ${izq2} = ${v2}, así que y = ${y}.`], [pide === 'suma' ? `${x} + ${y} = ` : `${x} · ${y} = `, R(val)]),
        paso('sentido', [`Con x = ${x} e y = ${y}, el primer par es (${v1}; ${v2}).`])],
      respuesta: [pide === 'suma' ? 'x + y = ' : 'x · y = ', R(val)], _datos: { p, q, s, x, y, pide },
    };
  }
  function producto(rng, banco) {
    const a = rng.entero(2, 6), b = rng.entero(2, 5);
    if (a === b) return null;
    const forma = rng.elegir(banco === 'resuelve' ? ['AxB', 'BxB'] : ['AxB', 'AxA', 'resta']);
    const val = forma === 'AxB' ? a * b : forma === 'AxA' ? a * a : forma === 'BxB' ? b * b : a * b - b * b;
    if (val <= 0) return null;
    const que = { AxB: 'n(A × B)', AxA: 'n(A × A)', BxB: 'n(B × B)', resta: 'n(A × B) − n(B × B)' }[forma];
    const ec = { AxB: `${a} · ${b} = `, AxA: `${a} · ${a} = `, BxB: `${b} · ${b} = `, resta: `${a} · ${b} − ${b} · ${b} = ` }[forma];
    // Con n[P(…)] en vez de n(…): 2^a y 2^b.
    const conP = { AxB: 2 ** a * 2 ** b, AxA: 2 ** a * 2 ** a, BxB: 2 ** b * 2 ** b, resta: 2 ** a * 2 ** b - 2 ** b * 2 ** b }[forma];
    const mitad = { AxB: 2 ** (a - 1) * 2 ** (b - 1), AxA: 2 ** (a - 1) * 2 ** (a - 1), BxB: 2 ** (b - 1) * 2 ** (b - 1), resta: 2 ** (a - 1) * 2 ** (b - 1) - 2 ** (b - 1) * 2 ** (b - 1) }[forma];
    const suma = { AxB: a + b, AxA: a + a, BxB: b + b, resta: a + b - 2 * b }[forma];
    return {
      enunciado: [`El conjunto potencia de `, LA(), ` tiene ${2 ** a} elementos y el de `, LB(), `, ${2 ** b}.`], pregunta: [`¿Cuánto vale ${que}?`],
      datos: [D.pot, D.nProd], correcta: String(val), clave: String(val),
      errores: [err('CJX-USA-POTENCIA', String(conP), `Bien multiplicar cardinales. Pero ${2 ** a} y ${2 ** b} son los subconjuntos, no los elementos: con ellos, así sale ${conP}.`),
        err('CJX-POTENCIA-MITAD', String(mitad), `Bien multiplicar cardinales. Pero n(A) no es la mitad de n[P(A)]: es el exponente. Con la mitad, así sale ${mitad}.`),
        err('CJ-13', String(suma), `Bien hallar ${forma === 'AxA' ? `n(A) = ${a}` : forma === 'BxB' ? `n(B) = ${b}` : `n(A) = ${a} y n(B) = ${b}`}. Pero el producto cartesiano multiplica los cardinales; sumando, así sale ${num(suma)}.`)],
      pasos: [paso('pide', [`Piden ${que}.`]), paso('datos', [`n[P(A)] = ${2 ** a} y n[P(B)] = ${2 ** b}.`]),
        paso('regla', ['n[P(A)] = 2 elevado a n(A); n(A × B) = n(A) · n(B).']),
        paso('cuentas', [`${2 ** a} = ${pot(2, a)}, así que n(A) = ${a}; ${2 ** b} = ${pot(2, b)}, así que n(B) = ${b}.`], [ec, R(val)]),
        paso('sentido', ['Se multiplican los elementos de cada conjunto, no sus subconjuntos.'])],
      respuesta: [`${que} = `, R(val)], _datos: { a, b, forma },
    };
  }

  // =====================================================================================================================
  const CONSTRUIR = { cardinal, extension, afirmaciones, subconjuntos, propios, inclusion, opera, complemento, simplifica,
    union, ninguno, carroll, regiones, exactos, union3, pares, igualdad, producto };
  const TIPOS_POR_IDEA = {
    pertenencia: ['cardinal', 'extension', 'afirmaciones'], potencia: ['subconjuntos', 'propios', 'inclusion'],
    operaciones: ['opera', 'complemento', 'simplifica'], conteo: ['union', 'ninguno', 'carroll'],
    'tres-grupos': ['regiones', 'exactos', 'union3'], cartesiano: ['pares', 'igualdad', 'producto'],
  };
  const NIVEL = {}, IDEA_DE = {};
  for (const [idea, ts] of Object.entries(TIPOS_POR_IDEA)) ts.forEach((t, i) => { NIVEL[t] = i + 1; IDEA_DE[t] = idea; });
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let i = 0; i < 400; i++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool, rng);
      if (!subc) continue;
      o.errores = subc; o._datos = Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos);
      return o;
    }
    throw new Error(`${ID}: no se pudo construir un problema de ${tipo}`);
  }

  return { ID, UNIDAD, VARS, D, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, llaves, orden, uni, inter, dif, simd, cuentas3, pot, NB };
});
