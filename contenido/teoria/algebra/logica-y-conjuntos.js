/*
 * Teoría de «Lógica, conjuntos y juegos lógicos» (algebra.logica-y-conjuntos), la primera unidad de Álgebra («Expresar
 * relaciones»; entra en la UNI: semanas 1, 2 y 18 del sílabo CEPRE-UNI).
 *
 * Etapa 17 del método delegado (10 dic 2026; docs/etapa17/propuesta-algebra.md, con sus «Decisiones para Gerson»). Seis
 * ideas; las seis conservan su id con otra Predice (el avance: REHECHAS_E6 de nucleo/avance.js, marcas prediccionLGC y
 * estudiadaLGC).
 * 1 «Proposiciones y condicional» (`condicional`: el cartel de la biblioteca) · 2 «Equivalencias y tautologías»
 * (`equivalencias`: tres carteles que se comparan alumno por alumno) · 3 «Operaciones con conjuntos» (`operaciones`: el
 * panel de talleres) · 4 «Subconjuntos y conjunto potencia» (`potencia`: las cremas del carrito de salchipapas) ·
 * 5 «Cuantificadores y contraejemplo» (`cuantificadores`: los focos del aula) · 6 «Juegos lógicos y certezas»
 * (`certezas`: la cola del quiosco). Los objetos son de la pieza nueva alg-logica (de prueba).
 *
 * Notación (la de los exámenes y de Aritmética): ~p, p ∧ q, p ∨ q, p → q, p ↔ q, ≡; ∈, ∉, ⊂ (subconjunto, admite la
 * igualdad), ∪, ∩, A − B, A′ (complemento), ∅, n(A), P(A); ∀ y ∃. Un conjunto se escribe entre llaves: {1, 3, 5}.
 * Letras: la tabla `letras`.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta §6), en la tabla COLORES (def.colores):
 *   - naranja (c-o): p, la primera proposición, y A, el primer conjunto (el libro, el taller A);
 *   - turquesa (c-i): q, la segunda proposición, y B, el segundo conjunto (el carné, el taller B);
 *   - violeta (c-f): lo que se pide o se concluye (la respuesta, el caso que rompe, la lista pedida);
 *   - tinta: r, s, C, U, x, V y F, los nombres y los signos. Ni carmín ni verde: V y F se distinguen por la letra.
 *
 * Errores: LGC-PER, LGC-TRA, LGC-VAC y LGC-SUB (documentados: Zazkis y Gunn 1997), LGC-CONV y LGC-INAC (documentados:
 * Attridge e Inglis 2013), según docs/investigacion/etapas-17-20/algebra.logica-y-conjuntos.md (por verificar en el
 * original); los demás LGC-* y TAL-* son hipótesis de diseño. Práctica: plantillas/logica-conjuntos-practica/. Las escenas
 * viejas conjuntos y logica van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 0) => Kit.formatear(n, d);
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let z = a; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.mezclar = l => { const x = l.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
    return r;
  }
  // Texto plano de una lista de partes.
  function plano(t) {
    if (t === null || t === undefined) return '';
    if (Array.isArray(t)) return t.map(plano).join('');
    if (typeof t !== 'object') return String(t);
    if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
    if (t.sub) return `${plano(t.sub[0])}${plano(t.sub[1])}`;
    if (t.frac) return t.frac.map(plano).join('/');
    if (t.negrita) return plano(t.negrita);
    if (t.linea) return plano(t.linea);
    return t.t !== undefined ? String(t.t) : '';
  }
  // Opciones distintas por su texto (la correcta primero), hasta cuatro.
  function distintas(lista) {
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
    for (let i = 0; i < 600; i++) { const c = caso(r); if (c && c.opciones.length >= 4 && c.opciones[0].correcta) return c; }
    throw new Error(`${caso.name}: no salieron cuatro opciones distintas`);
  }
  // «3 pistas», «1 pista»: con 1 va en singular (regla texto-crudo).
  const cuenta = (n, sing, plur) => `${f(n)} ${n === 1 ? sing : plur}`;
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón
  const NB = ' ';
  const lista = xs => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs.join(''));
  const pot = (b, e) => ({ sup: [String(b), String(e)] });
  const SUPER = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const potTxt = (b, e) => `${b}${String(e).split('').map(c => SUPER[c]).join('')}`;   // 2⁵ en un texto

  // ---------- Colores de la unidad: un color fijo por variable (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = { 'primera proposición o primer conjunto': 'o', 'segunda proposición o segundo conjunto': 'i', 'lo que se pide': 'f' };
  const P = { v: 'c-o', t: 'p' }, Q = { v: 'c-i', t: 'q' };
  const A = { v: 'c-o', t: 'A' }, B = { v: 'c-i', t: 'B' };
  const MR = t => ({ v: 'c-f', t: String(t) });
  // Pinta p y q (o A y B) con su color dentro de un texto: «p → q», «A ∩ B».
  const pinta = txt => String(txt).split(/([pqAB])/).filter(Boolean).map(x => (x === 'p' ? P : x === 'q' ? Q : x === 'A' ? A : x === 'B' ? B : x));

  // ---------- Lógica: fórmulas como árboles (letra, no, y, o, si, sii) ----------
  const L = n => ({ k: 'l', n });
  const NO = a => ({ k: 'no', a });
  const Y = (a, b) => ({ k: 'y', a, b });
  const O = (a, b) => ({ k: 'o', a, b });
  const SI = (a, b) => ({ k: 'si', a, b });
  const SII = (a, b) => ({ k: 'sii', a, b });
  const SIGNO = { y: '∧', o: '∨', si: '→', sii: '↔' };
  const ev = (x, e) => (x.k === 'l' ? !!e[x.n] : x.k === 'no' ? !ev(x.a, e) : x.k === 'y' ? ev(x.a, e) && ev(x.b, e)
    : x.k === 'o' ? ev(x.a, e) || ev(x.b, e) : x.k === 'si' ? !ev(x.a, e) || ev(x.b, e) : ev(x.a, e) === ev(x.b, e));
  const simple = x => x.k === 'l' || (x.k === 'no' && x.a.k === 'l');
  // tx: la fórmula escrita; hoja dice cómo se escribe una letra (por defecto, su nombre; con valores, V o F).
  const tx = (x, hoja = n => n) => {
    if (x.k === 'l') return hoja(x.n);
    if (x.k === 'no') return simple(x.a) && x.a.k === 'l' ? `~${hoja(x.a.n)}` : `~(${tx(x.a, hoja)})`;
    const lado = y => (simple(y) ? tx(y, hoja) : `(${tx(y, hoja)})`);
    return `${lado(x.a)} ${SIGNO[x.k]} ${lado(x.b)}`;
  };
  const VF = b => (b ? 'V' : 'F');
  const conValores = (x, e) => tx(x, n => VF(e[n]));                     // «(V ∨ F) → F»
  const letrasDe = x => (x.k === 'l' ? [x.n] : x.k === 'no' ? letrasDe(x.a) : [...new Set([...letrasDe(x.a), ...letrasDe(x.b)])]);
  // Todas las filas de una tabla de verdad con esas letras, en el orden de los libros: VV, VF, FV, FF.
  const filasDe = ls => Array.from({ length: 1 << ls.length }, (_, i) => Object.fromEntries(ls.map((n, k) => [n, !((i >> (ls.length - 1 - k)) & 1)])));
  const columna = (x, ls = letrasDe(x).sort()) => filasDe(ls).map(e => ev(x, e));
  const equivalentes = (x, y, ls) => filasDe(ls).every(e => ev(x, e) === ev(y, e));
  const filaTxt = (e, ls) => ls.map(n => `${n} ${VF(e[n])}`).join(', ');   // «p V, q F»
  const FILAS2 = filasDe(['p', 'q']);

  // ---------- Conjuntos de números ----------
  const llaves = l => (l.length ? `{${l.join(', ')}}` : '∅');
  const uni = (X, Z) => [...new Set([...X, ...Z])].sort((a, b) => a - b);
  const inter = (X, Z) => X.filter(v => Z.includes(v));
  const dif = (X, Z) => X.filter(v => !Z.includes(v));

  // ---------- Figuras ----------
  const LOG = (datos, estado = {}) => ({ pieza: 'alg-logica', datos, estado });
  const TABLA = () => Kit.piezas['alg-tabla'], VENN = () => Kit.piezas['alg-venn'], RECTA = () => Kit.piezas.recta;
  const celdaVF = (v, o = {}) => Object.assign({ t: VF(v), fuerte: !v }, o);
  // Tabla de verdad de varias fórmulas de p y q; desde[k]: el corte en que aparece la columna k.
  const tablaVerdad = (formulas, o = {}) => ({
    columnas: ['p', 'q', ...formulas.map(x => tx(x))], colorCol: ['o', 'i'],
    filas: FILAS2.map((e, i) => [VF(e.p), VF(e.q), ...formulas.map((x, k) => celdaVF(ev(x, e), { desde: o.desde ? (Array.isArray(o.desde[k]) ? o.desde[k][i] : o.desde[k]) : 0 }))]),
    resaltes: o.resaltes || [],
    alt: `Tabla de verdad de ${formulas.map(x => tx(x)).join(', ')}`,
  });

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los datos del caso para la prueba propia, que rehace la respuesta por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    // Lector en frío (10 dic): con la misma semilla, «Así se resuelve» y «Ahora tú» salían del mismo tipo; va corrido dos.
    const c = conOpciones(TIPOS[(s + 2) % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    cond: 'p → q es falsa solo cuando p es verdadera y q es falsa',
    y: 'p ∧ q es verdadera solo cuando p y q son verdaderas',
    o: 'p ∨ q es falsa solo cuando p y q son falsas',
    no: '~p tiene el valor contrario al de p',
    sii: 'p ↔ q es verdadera cuando p y q tienen el mismo valor',
    suf: 'p es suficiente para q si p → q se cumple siempre',
    nec: 'p es necesaria para q si q → p se cumple siempre',
    equiv: 'Dos proposiciones son equivalentes (≡) si valen lo mismo en todas las filas de la tabla',
    tauto: 'Tautología: verdadera en todas las filas. Contradicción: falsa en todas',
    filas: 'Con dos letras la tabla tiene 4 filas; con tres letras, 8',
    morgan: '~(p ∧ q) ≡ ~p ∨ ~q ; ~(p ∨ q) ≡ ~p ∧ ~q',
    contra: 'p → q ≡ ~q → ~p ; p → q ≡ ~p ∨ q',
    negCond: '~(p → q) ≡ p ∧ ~q',
    union: 'A ∪ B: los elementos que están en A, en B o en los dos',
    inter: 'A ∩ B: los elementos que están en A y también en B',
    dif: 'A − B: los elementos que están en A y no están en B',
    comp: 'A′: los elementos del universo U que no están en A',
    nUnion: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',
    nA: 'n(A) es el número de elementos de A',
    sub: 'A ⊂ B si todo elemento de A está en B; ∅ ⊂ A y A ⊂ A valen siempre',
    pert: 'x ∈ A si x es uno de los elementos de A',
    pot: 'P(A) es el conjunto de todos los subconjuntos de A',
    nPot: 'Si A tiene n(A) elementos, P(A) tiene 2 elevado a n(A) elementos',
    propio: 'Subconjunto propio de A: cualquier subconjunto de A distinto de A',
    todo: '∀x ∈ A: p(x) es verdadera si todos los elementos de A cumplen p',
    existe: '∃x ∈ A: p(x) es verdadera si al menos un elemento de A cumple p',
    negTodo: 'Negar «todos cumplen» es «al menos uno no cumple»',
    negExiste: 'Negar «al menos uno cumple» es «ninguno cumple»',
    contraej: 'Contraejemplo de «si p, entonces q»: un caso que cumple p y no cumple q',
    seguro: 'Seguro: pasa en todos los órdenes que cumplen las pistas. Posible: pasa en alguno',
    peor: 'Peor caso: la suerte que más tarda en cumplir la meta',
    papeles: 'Una misma persona puede ser a la vez padre e hijo, o abuelo y padre',
  };

  // ---------- Idea 1: proposiciones y condicional (el cartel de la biblioteca) ----------
  // Objeto: el cartel «Si te llevas un libro, dejas tu carné» y los alumnos que salen (Lee). Cambia: quién dejó su carné.
  // · Permanece: los tres llevan libro (p verdadera). · Progresa: a quién marca el encargado. · Se reserva: el alumno sin
  // libro que igual dejó su carné (la predicción: F → V). · Debe verse: solo rompe la regla quien lleva libro y no deja carné.
  // Errores: LGC-CONV (lee el condicional también al revés; documentado, Attridge e Inglis 2013) · LGC-INAC (con el
  // antecedente falso lo da por falso o «sin valor»; documentado, ídem) · LGC-EXC («o» excluyente) · TAL-ALCANCE (niega
  // solo la primera letra del paréntesis) · TAL-LEE-AL-REVES (marca a quien cumple) · TAL-SUF-NEC (cambia suficiente por
  // necesaria) · TAL-SIN-PROBAR (no prueba ninguna dirección) · TAL-OLVIDA-NEG (no ve la negación de una letra) ·
  // TAL-COND-AL-REVES (toma F → V como el caso falso) · TAL-TODO-F (si la fórmula es falsa, todas las letras lo son). Hipótesis.
  const CARTEL = ['Si te llevas un libro,', 'dejas tu carné.'];
  const alumno = (t, libro, carne, o = {}) => Object.assign({ t, insignias: [{ forma: 'libro', si: libro, color: 'o' }, { forma: 'carne', si: carne, color: 'i' }] }, o);
  const veredicto = (libro, carne) => (libro && !carne ? '✗ rompe' : '✓ cumple');
  const biblioteca = (fichas, o = {}) => LOG(Object.assign({ escena: 'biblioteca', carteles: [{ t: CARTEL }], fichas }, o.nota ? { nota: o.nota } : {}, o.notas ? { notas: o.notas } : {}), o.estado || {});

  // «¿Quién rompe la regla?»: cuatro personas, una por cada caso (VV, VF, FV, FF).
  const REGLAS = [
    { regla: 'Si un alumno llega tarde, firma el cuaderno de control', p: ['llegó tarde', 'llegó a tiempo'], q: ['firmó el cuaderno', 'no firmó el cuaderno'] },
    { regla: 'Si alguien entra a la piscina, lleva gorro de baño', p: ['entró a la piscina', 'no entró a la piscina'], q: ['lleva gorro', 'no lleva gorro'] },
    { regla: 'Si un jugador entra a la cancha, lleva canilleras', p: ['entró a la cancha', 'se quedó en la banca'], q: ['lleva canilleras', 'no lleva canilleras'] },
    { regla: 'Si alguien maneja la moto, lleva casco', p: ['maneja la moto', 'va a pie'], q: ['lleva casco', 'no lleva casco'] },
    { regla: 'Si un alumno usa el laboratorio, se pone el mandil', p: ['usó el laboratorio', 'no usó el laboratorio'], q: ['se puso el mandil', 'no se puso el mandil'] },
    { regla: 'Si un socio saca un balón, apunta su nombre', p: ['sacó un balón', 'no sacó ningún balón'], q: ['apuntó su nombre', 'no apuntó su nombre'] },
  ];
  const NOMBRES = ['Rosa', 'Tito', 'Úrsula', 'Víctor', 'Wendy', 'Yuri', 'Zoe', 'Pablo', 'Olga', 'Nilo', 'Mayra', 'Kike'];
  function casoRompe(r) {
    const R = r.uno(REGLAS), ns = r.mezclar(NOMBRES).slice(0, 4);
    const casos = r.mezclar([[true, true], [true, false], [false, true], [false, false]]).map(([a, b], k) => ({ nombre: ns[k], p: a, q: b }));
    const de = (a, b) => casos.find(c => c.p === a && c.q === b);
    const frase = c => `${c.nombre}: ${R.p[c.p ? 0 : 1]} y ${R.q[c.q ? 0 : 1]}`;
    const vf = de(true, false), fv = de(false, true), ff = de(false, false), vv = de(true, true);
    return {
      pregunta: [`Regla: «${R.regla}». ¿Cuál de estas cuatro personas rompe la regla?`],
      datos: [DD.cond],
      opciones: distintas([
        { id: 'c', texto: frase(vf), correcta: true },
        { id: 'fv', texto: frase(fv), error: 'LGC-CONV', siFuera: `Bien fijarte en que ${fv.nombre} ${R.q[0]}. Pero la regla va en un solo sentido: no obliga a nada a quien ${R.p[1]}.` },
        { id: 'ff', texto: frase(ff), error: 'LGC-INAC', siFuera: `Bien: ${ff.nombre} ${R.q[1]}. Pero ${R.p[1]}, y la regla solo le pide algo a quien ${R.p[0]}.` },
        { id: 'vv', texto: frase(vv), error: 'TAL-LEE-AL-REVES', siFuera: `Bien: a ${vv.nombre} la regla sí le toca, porque ${R.p[0]}. Pero ${R.q[0]}: hizo lo que la regla pide.` },
      ]),
      solucion: { texto: `Rompe la regla quien ${R.p[0]} y ${R.q[1]}: ${vf.nombre}. Es el único caso V → F.` },
      pasos: [
        { tipo: 'pide', texto: `Piden a la persona que rompe la regla: «${R.regla}».` },
        { tipo: 'datos', texto: `La regla es un condicional p → q. Aquí p es «${R.p[0]}» y q es «${R.q[0]}». Hay cuatro personas, una por cada caso.` },
        { tipo: 'regla', texto: 'Un condicional solo es falso cuando p es verdadera y q es falsa. En los otros tres casos se cumple.' },
        { tipo: 'aplica', texto: `Se busca a quien ${R.p[0]} y ${R.q[1]}: ${vf.nombre}.` },
        { tipo: 'sentido', texto: `${fv.nombre} y ${ff.nombre} no entran en el «si» de la regla: a quien ${R.p[1]} no se le pide nada, y no puede romperla.` },
      ],
      respuesta: [MR(vf.nombre), ' rompe la regla'],
      _v: { tipo: 'rompe', casos, correcta: vf.nombre },
    };
  }
  // «¿Cuál es falsa?»: dos letras verdaderas y una falsa; cada distractor es verdadero y sale de un error con nombre.
  function casoValor(r) {
    const [t1, t2, f1] = r.mezclar(['p', 'q', 'r']);
    const e = { [t1]: true, [t2]: true, [f1]: false };
    const T1 = L(t1), T2 = L(t2), F1 = L(f1);
    const c = r.uno([SI(T1, F1), SI(O(T1, F1), F1), SI(T2, Y(T1, F1))]);
    const dInac = SI(NO(T1), F1), dConv = SI(F1, T2), dExc = O(T1, T2), dAlc = NO(Y(T1, F1));
    const malas = r.mezclar([
      { id: 'inac', texto: tx(dInac), error: 'LGC-INAC', siFuera: `Bien: ~${t1} es falsa. Pero un condicional con la primera parte falsa es verdadero: ${conValores(dInac, e)} da V.` },
      { id: 'conv', texto: tx(dConv), error: 'LGC-CONV', siFuera: `Bien notar que ${f1} es falsa y ${t2}, verdadera. Pero F → V da V; el caso falso es V → F, con las partes al revés.` },
      { id: 'exc', texto: tx(dExc), error: 'LGC-EXC', siFuera: `Bien: ${t1} y ${t2} son verdaderas las dos. Pero el «o» de la lógica incluye ese caso: V ∨ V da V.` },
      { id: 'alc', texto: tx(dAlc), error: 'TAL-ALCANCE', siFuera: 'Bien empezar por el paréntesis: V ∧ F da F. Pero la negación cambia el valor de todo el paréntesis: ~F da V.' },
    ]).slice(0, 3);
    const [va, vb] = [t1, t2].sort();
    const una = malas[0];
    const arbolDe = { inac: dInac, conv: dConv, exc: dExc, alc: dAlc };
    return {
      pregunta: [`Si ${va} y ${vb} son verdaderas y ${f1} es falsa, ¿cuál de estas proposiciones es falsa?`],
      datos: [DD.cond, DD.y, DD.o, DD.no],
      opciones: distintas([{ id: 'c', texto: tx(c), correcta: true }, ...malas]),
      solucion: { texto: 'Se cambia cada letra por su valor y se opera primero lo que está entre paréntesis.', ecuacion: [`${tx(c)}: ${conValores(c, e)} da F`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la única proposición falsa de las cuatro.' },
        { tipo: 'datos', texto: `${va} es V, ${vb} es V y ${f1} es F.` },
        { tipo: 'regla', texto: 'Se reemplaza cada letra por su valor. El condicional solo da F con V → F; el «y» pide las dos V; el «o» solo da F con las dos F.' },
        { tipo: 'cuentas', texto: `En ${tx(c)}, con los valores:`, ecuacion: [`${conValores(c, e)} da F`] },
        { tipo: 'sentido', texto: `Las otras dan V. Por ejemplo, ${tx(arbolDe[una.id])}:`, ecuacion: [`${conValores(arbolDe[una.id], e)} da V`] },
      ],
      respuesta: [MR(tx(c)), ' es la falsa'],
      _v: { tipo: 'valor', e, opciones: [tx(c), ...malas.map(m => m.texto)], correcta: tx(c) },
    };
  }
  // «¿Suficiente o necesaria?»: dos condiciones sobre un entero positivo n; todo se decide revisando n = 1 … 600.
  const TEXTOS_COND = { suf: 'Suficiente, pero no necesaria', nec: 'Necesaria, pero no suficiente', ambas: 'Necesaria y suficiente', ninguna: 'Ni necesaria ni suficiente' };
  const contraN = (U, W) => { for (let n = 1; n <= 600; n++) if (U.f(n) && !W.f(n)) return n; return null; };
  function casoCondicion(r) {
    const mult = k => ({ texto: `múltiplo de ${k}`, f: n => n % k === 0 });
    const tipo = r.ent(0, 3);
    let X, Yc;
    if (tipo === 0 || tipo === 1) { const k = r.uno([2, 3, 4, 5]), m = r.uno([2, 3, 5]); X = mult(k * m); Yc = mult(k); if (tipo === 1) [X, Yc] = [Yc, X]; }
    else if (tipo === 2) { const [k, m] = r.uno([[4, 6], [6, 9], [4, 10], [6, 10], [9, 12], [10, 15]]); X = mult(k); Yc = mult(m); }
    else { const [k, m] = r.uno([[2, 3], [3, 5], [2, 5], [3, 4], [4, 5]]); X = mult(k * m); Yc = { texto: `múltiplo de ${k} y de ${m}`, f: n => n % k === 0 && n % m === 0 }; if (r() < 0.5) [X, Yc] = [Yc, X]; }
    const nXY = contraN(X, Yc), nYX = contraN(Yc, X), suf = nXY === null, nec = nYX === null;
    const clave = suf && nec ? 'ambas' : suf ? 'suf' : nec ? 'nec' : 'ninguna';
    // Lo que afirma cada opción y dónde se aparta de lo que pasa.
    const AFIRMA = { suf: [true, false], nec: [false, true], ambas: [true, true], ninguna: [false, false] };
    const porque = k => {
      const [s, m] = AFIRMA[k];
      if (s !== suf) return suf ? `Bien buscar un número que falle. Pero no lo hay: todo ${X.texto} es ${Yc.texto}, así que sí es suficiente.`
        : `Bien pensar en «si es ${X.texto}, es ${Yc.texto}». Pero ${f(nXY)} es ${X.texto} y no es ${Yc.texto}: no es suficiente.`;
      return nec ? `Bien la primera dirección. Pero también vale la otra: todo ${Yc.texto} es ${X.texto}, así que además es necesaria.`
        : `Bien la primera dirección. Pero ${f(nYX)} es ${Yc.texto} y no es ${X.texto}: no es necesaria.`;
    };
    const ERR = { suf: 'TAL-SUF-NEC', nec: 'TAL-SUF-NEC', ambas: 'LGC-CONV', ninguna: 'TAL-SIN-PROBAR' };
    const otras = ['suf', 'nec', 'ambas', 'ninguna'].filter(k => k !== clave);
    const dir1 = suf ? `Todo ${X.texto} es ${Yc.texto}: sí es suficiente.` : `${f(nXY)} es ${X.texto} y no es ${Yc.texto}: no es suficiente.`;
    const dir2 = nec ? `Todo ${Yc.texto} es ${X.texto}: sí es necesaria.` : `${f(nYX)} es ${Yc.texto} y no es ${X.texto}: no es necesaria.`;
    return {
      pregunta: [`Para un entero positivo n, ¿qué clase de condición es «n es ${X.texto}» para «n es ${Yc.texto}»?`],
      datos: [DD.suf, DD.nec, 'Aquí p es la primera condición y q, la segunda'],
      opciones: distintas([
        { id: 'c', texto: TEXTOS_COND[clave], correcta: true },
        ...otras.map(k => ({ id: k, texto: TEXTOS_COND[k], error: ERR[k], siFuera: porque(k) })),
      ]),
      solucion: { texto: `${dir1} ${dir2}` },
      pasos: [
        { tipo: 'pide', texto: `Piden decir si «n es ${X.texto}» es suficiente, necesaria, las dos cosas o ninguna, para «n es ${Yc.texto}».` },
        { tipo: 'regla', texto: 'Es suficiente si, cada vez que se cumple la primera, se cumple la segunda. Es necesaria si, cada vez que se cumple la segunda, se cumple la primera.' },
        { tipo: 'aplica', texto: `¿Suficiente? Se busca un número que sea ${X.texto} y no sea ${Yc.texto}. ${dir1}` },
        { tipo: 'aplica', texto: `¿Necesaria? Ahora al revés: se busca un número que sea ${Yc.texto} y no sea ${X.texto}. ${dir2}` },
        { tipo: 'sentido', texto: 'Las dos preguntas se responden por separado: una dirección puede valer sin que valga la otra.' },
      ],
      respuesta: [MR(TEXTOS_COND[clave])],
      _v: { tipo: 'condicion', X: X.texto, Y: Yc.texto, clave },
    };
  }
  // «La proposición es falsa: ¿qué valen p, q y r?» (de examen): un solo caso la hace falsa.
  function casoValores(r) {
    const lit = n => (r() < 0.45 ? NO(L(n)) : L(n));
    const X = lit('p'), Yl = lit('q'), Z = lit('r');
    const forma = r.ent(0, 2);
    const F = forma === 0 ? SI(Y(X, Yl), Z) : forma === 1 ? SI(X, O(Yl, Z)) : O(SI(X, Yl), Z);
    const negadas = [X, Yl, Z].filter(x => x.k === 'no');
    if (negadas.length === 0 || negadas.length === 3) return null;
    const ls = ['p', 'q', 'r'], falsas = filasDe(ls).filter(e => !ev(F, e));
    if (falsas.length !== 1) return null;
    const e = falsas[0], cad = x => ls.map(n => VF(x[n])).join('');
    // Qué valor necesita cada literal para que la fórmula sea falsa.
    const quiere = forma === 0 ? [true, true, false] : forma === 1 ? [true, false, false] : [true, false, false];
    const olvida = Object.fromEntries(ls.map((n, k) => [n, quiere[k]]));                       // sin mirar las negaciones
    const reves = Object.fromEntries(ls.map(n => [n, !e[n]]));
    const todoF = { p: false, q: false, r: false };
    const neg = negadas[0].a.n, pide = quiere[ls.indexOf(neg)];
    const partes = forma === 0 ? [`${tx(Y(X, Yl))} es V`, `${tx(Z)} es F`] : forma === 1 ? [`${tx(X)} es V`, `${tx(O(Yl, Z))} es F`] : [`${tx(SI(X, Yl))} es F`, `${tx(Z)} es F`];
    const pasoRegla = forma === 2 ? 'Un «o» solo es falso si sus dos partes son falsas. Y un condicional solo es falso con V → F.'
      : forma === 0 ? 'Un condicional solo es falso con V → F. Y un «y» solo es verdadero si sus dos partes lo son.'
        : 'Un condicional solo es falso con V → F. Y un «o» solo es falso si sus dos partes lo son.';
    return {
      pregunta: [`La proposición ${tx(F)} es falsa. ¿Cuáles son los valores de p, q y r, en ese orden?`],
      datos: [DD.cond, DD.y, DD.o, DD.no],
      opciones: distintas([
        { id: 'c', texto: cad(e), correcta: true },
        { id: 'olvida', texto: cad(olvida), error: 'TAL-OLVIDA-NEG', siFuera: `Bien ubicar el único caso falso. Pero ${neg} lleva negación: para que ~${neg} sea ${VF(pide)}, ${neg} tiene que ser ${VF(!pide)}.` },
        { id: 'reves', texto: cad(reves), error: 'TAL-COND-AL-REVES', siFuera: `Bien buscar un solo caso. Pero con esos valores la proposición da ${VF(ev(F, reves))}: ${conValores(F, reves)}.` },
        { id: 'todoF', texto: cad(todoF), error: 'TAL-TODO-F', siFuera: `Bien: la proposición entera es falsa. Pero eso no hace falsa a cada letra: con las tres falsas da ${VF(ev(F, todoF))}.` },
        { id: 'todoV', texto: 'VVV', error: 'TAL-TODO-F', siFuera: `Bien probar un caso. Pero con las tres letras verdaderas la proposición da ${VF(ev(F, { p: true, q: true, r: true }))}: ${conValores(F, { p: true, q: true, r: true })}.` },
      ].filter(o => o.correcta || ev(F, { p: o.texto[0] === 'V', q: o.texto[1] === 'V', r: o.texto[2] === 'V' }))),
      solucion: { texto: `Para que sea falsa: ${partes[0]} y ${partes[1]}. De ahí sale cada letra.`, ecuacion: [`p: ${VF(e.p)}`, SEP, `q: ${VF(e.q)}`, SEP, `r: ${VF(e.r)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los valores de p, q y r que hacen falsa la proposición.' },
        { tipo: 'regla', texto: pasoRegla },
        { tipo: 'aplica', texto: `Entonces ${partes[0]} y ${partes[1]}.` },
        { tipo: 'aplica', texto: 'Se lee cada letra. Donde hay negación, la letra vale lo contrario de lo que se pide.', ecuacion: [`p: ${VF(e.p)}`, SEP, `q: ${VF(e.q)}`, SEP, `r: ${VF(e.r)}`] },
        { tipo: 'sentido', texto: 'Se comprueba reemplazando los tres valores:', ecuacion: [`${conValores(F, e)} da F`] },
      ],
      respuesta: ['p, q, r: ', MR(cad(e))],
      _v: { tipo: 'valores', formula: tx(F), correcta: cad(e) },
    };
  }
  const TIPOS1 = [casoRompe, casoValor, casoCondicion, casoValores];

  // Ejemplos de la idea 1. Valores rehechos aparte (scratchpad etapa 17, algebra/cuentas-ejemplos.js: cada fórmula se
  // evalúa con un evaluador propio). En esta unidad A, B y C son conjuntos: las alternativas se nombran por su valor, no
  // por su letra (decisión de la propuesta). Correctas de nivel 3 en las posiciones C, A, E, B, D.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: '¿Es una proposición?',
      enunciado: ['¿Cuál de estas tres frases es una proposición: «¿Qué hora es?», «Cierra la puerta» o «Puno está a orillas del Titicaca»?'],
      datos: ['Proposición: afirmación que es verdadera o es falsa'],
      solucion: [{ texto: 'Una pregunta y una orden no afirman nada: no son verdaderas ni falsas. La tercera frase afirma algo, y es verdadera.' }],
      respuesta: [MR('«Puno está a orillas del Titicaca»')] },
    { nivel: 1, titulo: 'Negar una proposición',
      enunciado: [P, ': «8 es un número par». ¿Cuál es el valor de verdad de ~', P, '?'], datos: [DD.no],
      solucion: [{ texto: '8 es par: p es verdadera. La negación tiene el valor contrario.', ecuacion: ['~', P, ': ~V da F'] }],
      respuesta: ['~', P, ' es ', MR('falsa')] },
    { nivel: 1, titulo: 'Un «y» con una falsa',
      enunciado: [P, ': «Lima es la capital del Perú». ', Q, ': «3 es mayor que 7». ¿Cuál es el valor de ', P, ' ∧ ', Q, '?'], datos: [DD.y],
      solucion: [{ texto: 'p es verdadera y q es falsa. El «y» pide que las dos sean verdaderas.', ecuacion: [P, ' ∧ ', Q, ': V ∧ F da F'] }],
      respuesta: [P, ' ∧ ', Q, ' es ', MR('falsa')] },
    { nivel: 1, titulo: 'Un «o» con una verdadera',
      enunciado: [P, ': «5 es par». ', Q, ': «5 es primo». ¿Cuál es el valor de ', P, ' ∨ ', Q, '?'], datos: [DD.o],
      solucion: [{ texto: 'p es falsa y q es verdadera. Al «o» le basta una verdadera.', ecuacion: [P, ' ∨ ', Q, ': F ∨ V da V'] }],
      respuesta: [P, ' ∨ ', Q, ' es ', MR('verdadera')] },
    { nivel: 1, titulo: 'El condicional que falla',
      enunciado: [P, ' es verdadera y ', Q, ' es falsa. ¿Cuál es el valor de ', P, ' → ', Q, '?'], datos: [DD.cond],
      solucion: [{ texto: 'Es justo el único caso en que el condicional falla: primera parte verdadera, segunda falsa.', ecuacion: [P, ' → ', Q, ': V → F da F'] }],
      respuesta: [P, ' → ', Q, ' es ', MR('falsa')] },
    { nivel: 2, titulo: 'La promesa del profesor',
      enunciado: ['El profesor dice: «Si apruebas el examen, te presto mi ajedrez». Lucía no aprobó y el profesor igual se lo prestó. ¿Faltó a su palabra?'],
      datos: [DD.cond],
      solucion: [{ texto: 'p: «Lucía aprueba» es falsa. q: «se lo presta» es verdadera.', ecuacion: [P, ' → ', Q, ': F → V da V'] },
        { texto: 'El profesor solo falta a su palabra si Lucía aprueba y él no presta el ajedrez.' }],
      respuesta: [MR('No faltó a su palabra')] },
    { nivel: 2, titulo: 'De adentro hacia afuera',
      enunciado: ['Si ', P, ' es V, ', Q, ' es F y r es V, ¿cuál es el valor de (', P, ' ∧ ', Q, ') → r?'], datos: [DD.cond, DD.y],
      solucion: [{ texto: 'Primero el paréntesis:', ecuacion: [P, ' ∧ ', Q, ': V ∧ F da F'] },
        { texto: 'Después el condicional, con la primera parte falsa:', ecuacion: ['F → V da V'] }],
      respuesta: [MR('Verdadera')] },
    { nivel: 2, titulo: 'Negación de un paréntesis',
      enunciado: ['Si ', P, ' es V y ', Q, ' es F, ¿cuál es el valor de', NB, '~(', P, `${NB}∨${NB}`, Q, `)${NB}→${NB}`, Q, '?'], datos: [DD.cond, DD.o, DD.no],
      solucion: [{ texto: 'El paréntesis y su negación:', ecuacion: ['V ∨ F da V', SEP, '~V da F'] },
        { texto: 'Queda un condicional con la primera parte falsa:', ecuacion: ['F → F da V'] }],
      respuesta: [MR('Verdadera')] },
    { nivel: 2, titulo: 'Suficiente, no necesaria',
      enunciado: ['¿Qué clase de condición es «vivir en Juliaca» para «vivir en la región Puno»?'], datos: [DD.suf, DD.nec, 'Juliaca es una ciudad de la región Puno'],
      solucion: [{ texto: 'Quien vive en Juliaca vive en la región Puno: es suficiente.' },
        { texto: 'Pero se puede vivir en la región Puno sin vivir en Juliaca, por ejemplo en Ayaviri: no es necesaria.' }],
      respuesta: [MR('Suficiente, pero no necesaria')] },
    { nivel: 2, titulo: 'Necesaria, no suficiente',
      enunciado: ['Para un entero positivo n, ¿qué clase de condición es «n es par» para «n es múltiplo de 6»?'], datos: [DD.suf, DD.nec],
      solucion: [{ texto: 'Todo múltiplo de 6 es par: sin ser par no se puede ser múltiplo de 6. Es necesaria.' },
        { texto: 'Pero 4 es par y no es múltiplo de 6: no es suficiente.' }],
      respuesta: [MR('Necesaria, pero no suficiente')] },
    { nivel: 3, titulo: 'Tres valores de una falsa',
      enunciado: ['La proposición (', P, ' ∧ ~', Q, ') → r es falsa. ¿Cuáles son los valores de ', P, ', ', Q, ' y r, en ese orden?'],
      alternativas: ['VVF', 'FVV', 'VFF', 'FFF', 'VFV'],
      datos: [DD.cond, DD.y, DD.no],
      solucion: [
        { texto: 'Un condicional solo es falso con V → F: el paréntesis es V y r es F.' },
        { texto: 'El «y» es V solo con sus dos partes V: p es V y ~q es V, o sea, q es F.' },
        { texto: 'VVF no ve la negación de q. FVV toma F → V como el caso falso. FFF supone todas falsas, y VFV deja r verdadera.' },
      ],
      respuesta: [MR('VFF')] },
    { nivel: 3, titulo: 'Cuatro tarjetas y una regla',
      enunciado: ['Regla: «Si una tarjeta es roja, tiene un número par». ¿Cuál de estas tarjetas rompe la regla?'],
      alternativas: ['Roja con el 7', 'Azul con el 4', 'Azul con el 7', 'Roja con el 4', 'Ninguna la rompe'],
      datos: [DD.cond],
      solucion: [
        { texto: 'p: «es roja». q: «tiene número par». Solo rompe la regla el caso V → F: roja con número impar.' },
        { texto: 'La azul con el 4 y la azul con el 7 no son rojas: la regla no les pide nada. La roja con el 4 la cumple.' },
        { texto: '«Ninguna la rompe» olvida que el 7 es impar.' },
      ],
      respuesta: [MR('Roja con el 7')] },
    { nivel: 3, titulo: 'Un «o» falso',
      enunciado: ['Si (', P, ' → ', Q, ') ∨ ~r es falsa, ¿cuál es el valor de (', Q, ' ∨ r) → ', P, '?'],
      alternativas: ['Falsa', 'No se puede saber', 'Depende de q', 'Depende de p', 'Verdadera'],
      datos: [DD.cond, DD.o, DD.no],
      solucion: [
        { texto: 'Un «o» falso tiene sus dos partes falsas: p → q es F, así que p es V y q es F; y ~r es F, así que r es V.' },
        { texto: 'Con esos valores:', ecuacion: ['(F ∨ V) → V', SEP, 'V → V da V'] },
        { texto: '«Falsa» toma V → V como el caso que falla. Las demás no ven que el dato fija las tres letras.' },
      ],
      respuesta: [MR('Verdadera')] },
    { nivel: 3, titulo: 'Múltiplos de 4 y de 12',
      enunciado: ['Para un entero positivo n, «n es múltiplo de 4» es, para «n es múltiplo de 12», una condición…'],
      alternativas: ['suficiente, pero no necesaria', 'necesaria, pero no suficiente', 'necesaria y suficiente', 'ni necesaria ni suficiente', 'que no se puede clasificar'],
      datos: [DD.suf, DD.nec],
      solucion: [
        { texto: 'Todo múltiplo de 12 es múltiplo de 4: es necesaria. Pero 8 es múltiplo de 4 y no de 12: no es suficiente.' },
        { texto: '«Suficiente, pero no necesaria» cambia las dos direcciones. «Necesaria y suficiente» no prueba el 8.' },
        { texto: 'Las otras dos no prueban ninguna dirección.' },
      ],
      respuesta: [MR('necesaria, pero no suficiente')] },
    { nivel: 3, titulo: 'Tres afirmaciones',
      enunciado: ['Con ', P, ' verdadera y ', Q, ' falsa, ¿qué valores tienen, en ese orden, ', P, ' → ', Q, ', ', Q, ' → ', P, ' y ~', P, ' ∨ ', Q, '?'],
      alternativas: ['FFF', 'VFV', 'FVV', 'FVF', 'VVF'],
      datos: [DD.cond, DD.o, DD.no],
      solucion: [
        { texto: 'Una por una:', ecuacion: ['V → F da F', SEP, 'F → V da V', SEP, '~V ∨ F: F ∨ F da F'] },
        { texto: 'FFF da por falso el condicional de primera parte falsa. FVV no niega p en la tercera.' },
        { texto: 'VFV y VVF dan por verdadero V → F, que es el único caso falso.' },
      ],
      respuesta: [MR('FVF')] },
  ];

  // «En el mundo» de la idea 1 (auditoría, 10 dic: Wason ya es el «En el mundo» del condicional de
  // aritmetica.logica-proposicional; se cambió). Filón de Megara (hacia el 300 a. C.): un condicional es falso cuando y
  // solo cuando su antecedente es verdadero y su consecuente falso; Diodoro Crono lo definía de otro modo. Fuentes:
  // Sexto Empírico, Contra los matemáticos VIII, 109–117, según S. Bobzien, «Ancient Logic», Stanford Encyclopedia of
  // Philosophy, §4 (leída el 10 dic 2026). «Hace unos 2300 años» con cautela: de Filón no se sabe la fecha exacta.
  const MUNDO_1 = {
    hecho: 'Un «si…, entonces…» de hace unos 2300 años',
    parrafos: [
      'Hace unos 2300 años, en Grecia, el filósofo Filón de Megara propuso cómo decidir si un «si…, entonces…» es verdadero. Para él, es falso en un solo caso: cuando empieza con algo verdadero y termina con algo falso.',
      'Diodoro Crono, otro filósofo de su tiempo, pensaba distinto, y la discusión siguió por siglos. La lógica que se enseña hoy usa la regla de Filón: es la tabla del condicional de esta idea.',
    ],
    pregunta: {
      texto: 'Con la regla de Filón, ¿cuál de estas frases, dicha a mediodía, es falsa?',
      opciones: [
        { id: 'c', texto: '«Si es de día, entonces es de noche»', correcta: true },
        { id: 'inac', texto: '«Si es de noche, entonces es de día»', error: 'LGC-INAC', siFuera: 'Bien ver que a mediodía «es de noche» es falsa. Pero esa es la primera parte: un condicional que empieza con algo falso es verdadero para Filón.' },
        { id: 'ff', texto: '«Si es de noche, entonces no es de día»', error: 'LGC-INAC', siFuera: 'Bien ver que a mediodía las dos partes son falsas. Pero Filón solo da por falso el caso que empieza verdadero y termina falso: con las dos falsas, es verdadero.' },
      ],
      porque: 'A mediodía «es de día» es verdadera y «es de noche» es falsa: la primera frase empieza con algo verdadero y termina con algo falso.',
    },
    fuente: 'Sexto Empírico, Contra los matemáticos VIII, 109–117; S. Bobzien, «Ancient Logic», Stanford Encyclopedia of Philosophy, §4.',
    voz: 'Esto pasa de verdad: la regla tiene siglos.',
  };

  // El juego: tres alumnos con libro; se decide quién dejó su carné.
  const JUEGO1 = ['Ana', 'Beto', 'Carla'];
  const siNo = [{ valor: 'si', texto: 'dejó su carné' }, { valor: 'no', texto: 'no lo dejó' }];
  const rompen1 = v => ['a', 'b', 'c'].filter(k => v[k] === 'no').length;
  const condicional = {
    id: 'condicional',
    titulo: 'Proposiciones y condicional',
    pregunta: '¿Cuándo se rompe una regla del tipo «si…, entonces…»?',
    temas: ['Proposiciones y conectores', 'Condición necesaria y suficiente'],
    pieza: 'alg-logica',
    aprendizaje: 'p → q solo es falsa cuando p es verdadera y q es falsa; p es suficiente para q, y q es necesaria para p.',
    actividad: 'Decidir quién dejó su carné en la biblioteca y ver a quién marca el encargado.',
    // Lee: el cartel, las proposiciones, los conectores y qué mirar; no muestra ningún alumno sin libro (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El cartel de la biblioteca', texto: 'En la biblioteca del colegio hay un cartel: «Si te llevas un libro, dejas tu carné». A la salida, el encargado mira dos cosas de cada alumno: si lleva un libro y si dejó su carné en la caja.',
          pieza: 'alg-logica', dibujo: biblioteca([alumno('Ana', true, true)]) },
        { titulo: 'Proposiciones', texto: ['Una proposición es una afirmación que es verdadera (V) o es falsa (F). Una pregunta o una orden no lo son. Aquí hay dos proposiciones, y cada una se nombra con una letra.'],
          ecuacion: [P, ': «el alumno se lleva un libro»', SEP, Q, ': «el alumno dejó su carné»'] },
        { titulo: 'No, y, o', texto: ['Los conectores arman proposiciones nuevas. «No» cambia el valor: de V a F y de F a V. «Y» pide las dos: es verdadera solo si ambas lo son. «O» pide al menos una: solo es falsa si las dos lo son. Cada conector tiene su signo.'],
          ecuacion: ['~', P, ': no p', SEP, P, ' ∧ ', Q, ': p y q', SEP, P, ' ∨ ', Q, ': p o q'] },
        { titulo: 'Qué mirar al jugar', texto: ['El cartel une las dos proposiciones con «si…, entonces…». Esa forma se llama condicional y se escribe con una flecha. En el juego salen tres alumnos, los tres con un libro. Tú decides quién dejó su carné: mira a quién marca el encargado.'],
          ecuacion: [P, ' → ', Q, ': si p, entonces q'] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: ['Ana, Beto y Carla salen con un libro: ', P, ' es verdadera en los tres. Decide quién dejó su carné: en quién es verdadera ', Q, '.'],
      mision: {
        texto: 'Haz que ningún alumno rompa la regla del cartel.',
        logrado: v => rompen1(v) === 0,
        bien: 'Listo: los tres llevan libro y los tres dejaron su carné. Nadie rompe la regla.',
      },
      voz: 'Toca a cada alumno y mira al encargado.',
      leyenda: [{ s: P, t: 'el alumno se lleva un libro' }, { s: Q, t: 'el alumno dejó su carné' }, { s: '✗', t: 'rompe la regla del cartel' }],
      controles: [
        { id: 'a', etiqueta: 'Ana', opciones: siNo, inicio: 'si' },
        { id: 'b', etiqueta: 'Beto', opciones: siNo, inicio: 'no' },
        { id: 'c', etiqueta: 'Carla', opciones: siNo, inicio: 'no' },
      ],
      dibujo: v => biblioteca(JUEGO1.map((t, k) => { const id = 'abc'[k], dejo = v[id] === 'si'; return alumno(t, true, dejo, { pie: veredicto(true, dejo), toque: id }); })),
      lectura: v => { const n = rompen1(v); return [n === 0 ? 'Los tres llevan libro y dejaron carné: nadie rompe la regla' : `Con libro y sin carné: ${n} de 3 ${n === 1 ? 'rompe' : 'rompen'} la regla`]; },
      minimo: 3,
    },
    predice: {
      // Auditoría (10 dic): la Predice de antes (Dana sin libro y con carné) era casi la de aritmetica.logica-proposicional
      // (la caja sin etiqueta y con sello). Esta pregunta va del otro lado: q falsa y la regla cumplida, ¿qué se sabe de p?
      pregunta: 'Al cerrar, el encargado anota: «Hoy nadie rompió la regla del cartel». En la caja no está el carné de Eva, que también salió de la biblioteca. ¿Qué se puede asegurar de Eva?',
      datos: ['q: «dejó su carné». En Eva, q es falsa', 'Hoy nadie rompió la regla del cartel'],
      voz: 'Piensa en los dos casos posibles de Eva: con libro y sin libro.',
      opciones: [
        { id: 'c', texto: 'Que no se llevó ningún libro', correcta: true },
        { id: 'nose', texto: 'Nada: el cartel solo habla de quien se lleva un libro', error: 'LGC-INAC', siFuera: 'Bien: el cartel solo le pide algo a quien se lleva un libro. Pero si Eva se hubiera llevado uno sin dejar su carné, habría roto la regla, y hoy nadie la rompió.' },
        { id: 'lleva', texto: 'Que se llevó un libro: por eso el carné no está', error: 'TAL-CARNE-SALE', siFuera: 'Bien fijarte en que falta su carné. Pero quien se lleva un libro deja su carné: si Eva se hubiera llevado uno, su carné estaría en la caja.' },
        { id: 'rompe', texto: 'Que rompió la regla, porque no dejó su carné', error: 'TAL-SIN-CARNE', siFuera: 'Bien recordar que en el juego romper la regla era salir sin carné. Pero esos alumnos salían con un libro. Sin libro, no dejar el carné no rompe nada, y hoy nadie rompió la regla.' },
      ],
      dibujo: biblioteca([alumno('Eva', null, false, { pie: '¿libro?' })]),
      revelar: biblioteca([alumno('Eva', false, false, { pie: { t: 'sin libro', color: 'f' }, marco: 'f' })]),
      coincide: 'Coincide: con un libro y sin carné, Eva habría roto la regla. Como nadie la rompió, no se llevó ninguno.',
      noCoincide: 'Revisemos: llevarse un libro sin dejar el carné rompe la regla. Eva no dejó su carné y nadie rompió la regla: no se llevó ningún libro.',
    },
    mira: {
      haz: ['Revisa a Ana y a Beto', 'Revisa a Dana y a Elio', 'Pásalo a V y F', 'Mira qué basta y qué falta'],
      pieza: 'alg-logica',
      datos: biblioteca([
        alumno('Ana', true, true, { pie: { t: '✓ cumple', desde: 1 } }),
        alumno('Beto', true, false, { pie: { t: '✗ rompe', color: 'f', desde: 1 }, marco: { color: 'f', desde: 1 } }),
        alumno('Dana', false, true, { pie: { t: '✓ cumple', desde: 2 } }),
        alumno('Elio', false, false, { pie: { t: '✓ cumple', desde: 2 } }),
      ]).datos,
      voz: 'Cuatro alumnos: los cuatro casos posibles.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cuatro alumnos, uno por cada caso posible: con libro o sin libro, con el carné en la caja o sin dejarlo.' },
        { estado: { corte: 1 }, texto: 'Ana lleva libro y dejó su carné: cumple. Beto lleva libro y no lo dejó: es el único que rompe la regla.' },
        { estado: { corte: 2 }, texto: 'Dana y Elio no llevan libro. El cartel no les pide nada, así que no pueden romperlo. Elio está como Eva: sin carné, cumple solo porque no lleva libro.' },
        { estado: { corte: 2 }, texto: ['Con V y F: ', P, ' → ', Q, ' es falsa en un solo caso, el de Beto. En los otros tres es verdadera.'], ecuacion: ['V → V da V', SEP, 'V → F da F', SEP, 'F → V da V', SEP, 'F → F da V'] },
        { estado: { corte: 2, final: true }, texto: ['Llevarse un libro basta para tener que dejar el carné: ', P, ' es condición suficiente para ', Q, '. Y sin carné en la caja no sale ningún libro: ', Q, ' es condición necesaria para ', P, '.'] },
      ],
    },
    regla: {
      // Texto plano: app/teoria.js lo pinta con esc() (con letras de color salía «[object Object]», lector en frío 10 dic).
      texto: 'El condicional p → q, «si p, entonces q», es falso en un solo caso: p verdadera y q falsa. Ahí p es condición suficiente para q, y q es condición necesaria para p. Además, ~p cambia el valor de p; p ∧ q pide las dos verdaderas, y p ∨ q, al menos una.',
      ecuacion: ['V → F da F', SEP, 'V → V, F → V y F → F dan V'],
      condicion: 'p y q son proposiciones: cada una es verdadera o es falsa. El «o» incluye el caso en que las dos son verdaderas.',
      voz: 'Solo falla con V → F.',
      dibujo: { pieza: 'alg-tabla', datos: tablaVerdad([SI(L('p'), L('q'))], { resaltes: [{ f: 1, c: 0, ancho: 3, color: 'f' }] }), estado: {} },
    },
    mundo: MUNDO_1,
    resuelve: { generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { voz: 'Busca el caso V → F.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: equivalencias y tautologías (tres carteles, alumno por alumno) ----------
  // Objeto: el cartel de la biblioteca y otros que quieren reemplazarlo. Cambia: el segundo cartel (la recíproca o la que
  // niega sin voltear) y el alumno que se mira. · Permanece: los cuatro alumnos, uno por caso. · Progresa: con quién dan
  // distinto los dos carteles. · Se reserva: la contrarrecíproca, que no da distinto con nadie (la predicción). · Debe
  // verse: equivalentes es coincidir en los cuatro casos, no en algunos.
  // Errores: LGC-CONV (la recíproca dice lo mismo) · TAL-INVERSA (negar las partes sin voltearlas) · TAL-NEG-OPUESTO (dos
  // negaciones «dicen lo contrario») · TAL-DOS-CASOS (da por distintos dos casos sin revisarlos) · AT-DEMORGAN (niega las
  // letras y deja el conector) · TAL-ALCANCE · TAL-QUITA-NEG (cambia el conector sin negar) · TAL-CAMBIA-DENTRO · TAL-NIEGA
  // (da la negación) · TAL-NIEGA-CONSEC (niega solo la segunda parte) · TAL-SIGNO (niega la letra equivocada) ·
  // TAL-DOBLE-NEG · TAL-CONECTOR · TAL-TAUTO-FILA (le basta una fila) · TAL-CUENTA-F (cuenta las F) · LGC-INAC y LGC-CONV al
  // contar filas. Hipótesis, salvo LGC-CONV y LGC-INAC.
  const CARTEL_REC = ['Si dejaste tu carné,', 'te llevas un libro.'], CARTEL_INV = ['Si no te llevas un libro,', 'no dejas tu carné.'];
  const CARTEL_CONTRA = ['Si no dejaste tu carné,', 'no te llevas un libro.'];
  const CUATRO = [['Ana', true, true], ['Beto', true, false], ['Dana', false, true], ['Elio', false, false]];
  const F_ORIG = SI(L('p'), L('q')), F_REC = SI(L('q'), L('p')), F_INV = SI(NO(L('p')), NO(L('q'))), F_CONTRA = SI(NO(L('q')), NO(L('p')));
  const CARTELES2 = { rec: { t: CARTEL_REC, f: F_REC }, inv: { t: CARTEL_INV, f: F_INV } };
  const dosCarteles = (c2, fichas, o = {}) => LOG(Object.assign({ escena: 'biblioteca', carteles: [{ t: CARTEL, rotulo: 'Cartel 1' }, { t: c2, rotulo: o.rotulo2 || 'Cartel 2' }], fichas }, o.nota ? { nota: o.nota } : {}, o.notas ? { notas: o.notas } : {}), o.estado || {});
  const cumple = (x, a, b) => ev(x, { p: a, q: b });

  // Letras de un árbol cambiadas (p, q → q, r…), para variar los casos.
  const renombra = (x, m) => (x.k === 'l' ? L(m[x.n] || x.n) : x.k === 'no' ? NO(renombra(x.a, m)) : { k: x.k, a: renombra(x.a, m), b: renombra(x.b, m) });
  const primeraFila = (ls, cond) => filasDe(ls).find(cond);
  const pp = L('p'), qq = L('q'), rr = L('r');
  // «¿Cuál es una tautología (o una contradicción)?»
  const TAUTOS = [O(pp, NO(pp)), SI(Y(pp, qq), pp), SI(pp, O(pp, qq)), NO(Y(pp, NO(pp))), SI(Y(pp, SI(pp, qq)), qq), SI(Y(SI(pp, qq), NO(qq)), NO(pp)), O(SI(pp, qq), SI(qq, pp))];
  const CONTRAS = [Y(pp, NO(pp)), NO(O(pp, NO(pp))), Y(Y(pp, qq), NO(pp)), Y(SI(pp, qq), Y(pp, NO(qq))), NO(SI(pp, pp))];
  const CONTINGENTES = [
    { x: SI(O(pp, qq), pp), error: 'TAL-TAUTO-FILA' }, { x: SI(SI(pp, qq), SI(qq, pp)), error: 'LGC-CONV' }, { x: SI(Y(SI(pp, qq), qq), pp), error: 'LGC-CONV' },
    { x: SI(Y(SI(pp, qq), NO(pp)), NO(qq)), error: 'TAL-INVERSA' }, { x: SI(qq, Y(pp, qq)), error: 'TAL-TAUTO-FILA' }, { x: SI(pp, qq), error: 'TAL-TAUTO-FILA' },
    { x: O(pp, qq), error: 'TAL-TAUTO-FILA' }, { x: SII(pp, qq), error: 'TAL-TAUTO-FILA' },
  ];
  function casoTauto(r) {
    const pideT = r() < 0.65, ls = ['p', 'q'];
    const c = r.uno(pideT ? TAUTOS : CONTRAS);
    const malas = r.mezclar(CONTINGENTES).slice(0, 3).map((m, k) => {
      const e = primeraFila(ls, w => ev(m.x, w) !== pideT);
      return { id: `m${k}`, texto: tx(m.x), error: m.error, siFuera: `Bien probar con algunas filas. Pero con ${filaTxt(e, ls)} da ${VF(!pideT)}: ${conValores(m.x, e)}. Tiene V y F: es una contingencia.` };
    });
    const lsC = letrasDe(c).sort(), fs = filasDe(lsC);
    const una = CONTINGENTES.find(m => tx(m.x) === malas[0].texto), eUna = primeraFila(ls, w => ev(una.x, w) !== pideT);
    return {
      pregunta: [`¿Cuál de estas proposiciones es una ${pideT ? 'tautología' : 'contradicción'}?`],
      // Auditoría (10 dic): ↔ sale en algunas opciones y no se presenta en otro lado: va su definición en Datos.
      datos: [DD.tauto, DD.cond, DD.y, DD.o, DD.no, ...(malas.some(m => m.texto.includes('↔')) ? [DD.sii] : [])],
      opciones: distintas([{ id: 'c', texto: tx(c), correcta: true }, ...malas]),
      solucion: { texto: `Solo ${tx(c)} da ${VF(pideT)} en todas sus filas.`, ecuacion: fs.map(e => `${filaTxt(e, lsC)}: ${conValores(c, e)} da ${VF(ev(c, e))}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
      pasos: [
        { tipo: 'pide', texto: `Piden la proposición que es ${pideT ? 'verdadera' : 'falsa'} en todas las filas de su tabla de verdad.` },
        { tipo: 'regla', texto: `Una ${pideT ? 'tautología da V' : 'contradicción da F'} en todas las filas. Si en una sola fila da ${VF(!pideT)}, ya no lo es.` },
        { tipo: 'cuentas', texto: `Se prueba ${tx(c)} en ${lsC.length === 1 ? 'sus dos filas' : 'sus cuatro filas'}:`, ecuacion: fs.map(e => `${filaTxt(e, lsC)}: ${conValores(c, e)} da ${VF(ev(c, e))}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
        { tipo: 'sentido', texto: `Las otras fallan en alguna fila. Por ejemplo, ${tx(una.x)} con ${filaTxt(eUna, ls)}:`, ecuacion: [`${conValores(una.x, eUna)} da ${VF(!pideT)}`] },
      ],
      respuesta: [MR(tx(c))],
      _v: { tipo: 'tauto', pide: pideT ? 'tautologia' : 'contradiccion', opciones: [tx(c), ...malas.map(m => m.texto)], correcta: tx(c) },
    };
  }
  // «¿Cuál es equivalente a…?»: cada distractor sale de un error con nombre y se aparta en una fila que se dice.
  const BIEN_EQ = {
    'LGC-CONV': 'Bien usar las mismas dos partes. Pero voltearlas sin negarlas da la recíproca',
    'TAL-INVERSA': 'Bien negar las dos partes. Pero falta voltearlas',
    'AT-DEMORGAN': 'Bien negar cada letra. Pero al negar un paréntesis el conector también cambia',
    'TAL-ALCANCE': 'Bien negar la primera letra. Pero la negación alcanza a todo el paréntesis',
    'TAL-QUITA-NEG': 'Bien cambiar el conector. Pero falta negar cada letra',
    'TAL-CAMBIA-DENTRO': 'Bien conservar la negación de afuera. Pero cambiar solo el conector de adentro da otra proposición',
    'TAL-NIEGA': 'Bien usar las mismas letras. Pero esa no dice lo mismo',
    'TAL-NIEGA-CONSEC': 'Bien negar la segunda parte. Pero negar un condicional no deja otro condicional',
    'TAL-SIGNO': 'Bien usar una negación. Pero está en la letra equivocada',
    'TAL-DOBLE-NEG': 'Bien pasar el condicional a un «o». Pero ahí la primera parte se niega, y negar una negación la quita',
    'TAL-CONECTOR': 'Bien conservar las dos partes. Pero un condicional no es un «y»',
  };
  const EQUIV = [
    { x: SI(pp, qq), ok: [[SI(NO(qq), NO(pp)), 'Se voltean las dos partes y se niegan: es la contrarrecíproca.'], [O(NO(pp), qq), 'Un condicional pasa a «o» negando su primera parte.']],
      mal: [[SI(qq, pp), 'LGC-CONV'], [SI(NO(pp), NO(qq)), 'TAL-INVERSA'], [Y(pp, NO(qq)), 'TAL-NIEGA'], [O(pp, NO(qq)), 'TAL-SIGNO']] },
    { x: NO(Y(pp, qq)), ok: [[O(NO(pp), NO(qq)), 'Por De Morgan: se niega cada letra y el «y» pasa a «o».']],
      mal: [[Y(NO(pp), NO(qq)), 'AT-DEMORGAN'], [O(NO(pp), qq), 'TAL-ALCANCE'], [O(pp, qq), 'TAL-QUITA-NEG'], [NO(O(pp, qq)), 'TAL-CAMBIA-DENTRO']] },
    { x: NO(O(pp, qq)), ok: [[Y(NO(pp), NO(qq)), 'Por De Morgan: se niega cada letra y el «o» pasa a «y».']],
      mal: [[O(NO(pp), NO(qq)), 'AT-DEMORGAN'], [Y(NO(pp), qq), 'TAL-ALCANCE'], [Y(pp, qq), 'TAL-QUITA-NEG'], [NO(Y(pp, qq)), 'TAL-CAMBIA-DENTRO']] },
    { x: NO(SI(pp, qq)), ok: [[Y(pp, NO(qq)), 'Un condicional solo falla con la primera parte verdadera y la segunda falsa: eso dice su negación.']],
      mal: [[SI(NO(pp), NO(qq)), 'TAL-INVERSA'], [SI(pp, NO(qq)), 'TAL-NIEGA-CONSEC'], [SI(qq, pp), 'LGC-CONV'], [Y(NO(pp), qq), 'TAL-SIGNO']] },
    { x: SI(NO(pp), qq), ok: [[O(pp, qq), 'Un condicional pasa a «o» negando su primera parte, y negar una negación la quita.'], [SI(NO(qq), pp), 'Se voltean las dos partes y se niegan: es la contrarrecíproca.']],
      mal: [[SI(qq, NO(pp)), 'LGC-CONV'], [O(NO(pp), qq), 'TAL-DOBLE-NEG'], [SI(pp, NO(qq)), 'TAL-INVERSA'], [Y(NO(pp), qq), 'TAL-CONECTOR']] },
    { x: SI(pp, NO(qq)), ok: [[SI(qq, NO(pp)), 'Se voltean las dos partes y se niegan: es la contrarrecíproca.'], [O(NO(pp), NO(qq)), 'Un condicional pasa a «o» negando su primera parte.']],
      mal: [[SI(NO(qq), pp), 'LGC-CONV'], [SI(NO(pp), qq), 'TAL-INVERSA'], [O(pp, NO(qq)), 'TAL-SIGNO'], [Y(pp, qq), 'TAL-CONECTOR']] },
  ];
  function casoEquivalente(r) {
    const E = r.uno(EQUIV), [a, b] = r.uno([['p', 'q'], ['q', 'r'], ['p', 'r'], ['r', 's']]), m = { p: a, q: b }, ls = [a, b];
    const X = renombra(E.x, m), [okArbol, como] = r.uno(E.ok), ok = renombra(okArbol, m);
    if (!equivalentes(X, ok, ls)) return null;
    const malas = r.mezclar(E.mal).slice(0, 3).map(([d, error], k) => {
      const D = renombra(d, m), e = primeraFila(ls, w => ev(D, w) !== ev(X, w));
      if (!e) return null;
      return { id: `m${k}`, texto: tx(D), error, siFuera: `${BIEN_EQ[error]}: con ${filaTxt(e, ls)}, ${tx(X)} da ${VF(ev(X, e))} y esta da ${VF(ev(D, e))}.` };
    });
    if (malas.some(x => !x)) return null;
    const eP = filasDe(ls)[r.ent(0, 3)];
    return {
      pregunta: [`¿Cuál de estas proposiciones es equivalente a ${tx(X)}?`],
      datos: [DD.equiv, DD.contra, DD.morgan, DD.negCond],
      opciones: distintas([{ id: 'c', texto: tx(ok), correcta: true }, ...malas]),
      solucion: { texto: como, ecuacion: [`${tx(X)} ≡ ${tx(ok)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden otra proposición con la misma columna que ${tx(X)}: que valga lo mismo en las cuatro filas.` },
        { tipo: 'regla', texto: como },
        { tipo: 'aplica', texto: 'Se aplica a las dos partes de la proposición:', ecuacion: [`${tx(X)} ≡ ${tx(ok)}`] },
        { tipo: 'sentido', texto: `Se comprueba en una fila, por ejemplo con ${filaTxt(eP, ls)}: las dos dan ${VF(ev(X, eP))}.`, ecuacion: [`${conValores(X, eP)} da ${VF(ev(X, eP))}`, SEP, `${conValores(ok, eP)} da ${VF(ev(ok, eP))}`] },
      ],
      respuesta: [MR(tx(ok))],
      _v: { tipo: 'equivalente', X: tx(X), letras: ls, opciones: [tx(ok), ...malas.map(x => x.texto)], correcta: tx(ok) },
    };
  }
  // «¿Cuál es la negación de la frase?» Con sujeto común (s), la segunda parte no lo repite: «Rosa estudia y trabaja».
  const FRASES = [
    { s: 'Rosa', a: ['estudia', 'no estudia'], b: ['trabaja', 'no trabaja'] },
    { a: ['hoy llueve', 'hoy no llueve'], b: ['la cancha está mojada', 'la cancha no está mojada'] },
    { s: 'Luis', a: ['aprobó Álgebra', 'no aprobó Álgebra'], b: ['aprobó Física', 'no aprobó Física'] },
    { s: 'Dani', a: ['lleva paraguas', 'no lleva paraguas'], b: ['lleva casaca', 'no lleva casaca'] },
    { s: 'Mara', a: ['toca la quena', 'no toca la quena'], b: ['canta', 'no canta'] },
    { a: ['la tienda está abierta', 'la tienda no está abierta'], b: ['hay pan', 'no hay pan'] },
  ];
  const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  function casoNiegaFrase(r) {
    const Fz = r.uno(FRASES), forma = r.uno(['y', 'o', 'si']);
    const [a, na] = Fz.a, [b, nb] = Fz.b, suj = Fz.s ? `${Fz.s} ` : '';
    const une = (x, con, y) => `${suj}${x} ${con} ${y}`;                 // «Rosa estudia y no trabaja»
    const cond = (x, y) => `Si ${suj}${x}, entonces ${y}`;
    const orig = forma === 'si' ? cond(a, b) : mayus(une(a, forma, b));
    let c, malas, ley, datos, simb, simbNeg;
    if (forma === 'y') {
      c = une(na, 'o', nb); simb = 'p ∧ q'; simbNeg = '~p ∨ ~q'; datos = [DD.morgan, DD.negCond]; ley = 'Por De Morgan, negar un «y» da un «o» con las dos partes negadas.';
      malas = [
        { id: 'dm', texto: mayus(une(na, 'y', nb)), error: 'AT-DEMORGAN', siFuera: `Bien negar las dos partes. Pero la frase ya es falsa si falla una sola: por ejemplo, si ${une(a, 'y', nb)}.` },
        { id: 'alc', texto: mayus(une(na, 'y', b)), error: 'TAL-ALCANCE', siFuera: `Bien negar la primera parte. Pero la frase también es falsa si ${une(a, 'y', nb)}, y esa opción no lo cubre.` },
        { id: 'quita', texto: mayus(une(a, 'o', b)), error: 'TAL-QUITA-NEG', siFuera: `Bien cambiar el «y» por «o». Pero falta negar cada parte: si ${une(a, 'y', b)}, la frase y esta opción son verdaderas a la vez.` },
      ];
    } else if (forma === 'o') {
      c = une(na, 'y', nb); simb = 'p ∨ q'; simbNeg = '~p ∧ ~q'; datos = [DD.morgan, DD.negCond]; ley = 'Por De Morgan, negar un «o» da un «y» con las dos partes negadas.';
      malas = [
        { id: 'dm', texto: mayus(une(na, 'o', nb)), error: 'AT-DEMORGAN', siFuera: `Bien negar las dos partes. Pero un «o» solo es falso si fallan las dos: si ${une(a, 'y', nb)}, la frase sigue siendo verdadera.` },
        { id: 'alc', texto: mayus(une(na, 'o', b)), error: 'TAL-ALCANCE', siFuera: `Bien negar la primera parte. Pero si ${une(na, 'y', b)}, la frase y esta opción son verdaderas a la vez.` },
        { id: 'quita', texto: mayus(une(a, 'y', b)), error: 'TAL-QUITA-NEG', siFuera: `Bien cambiar el «o» por «y». Pero falta negar cada parte: si ${une(a, 'y', b)}, la frase y esta opción son verdaderas a la vez.` },
      ];
    } else {
      c = une(a, 'y', nb); simb = 'p → q'; simbNeg = 'p ∧ ~q'; datos = [DD.morgan, DD.negCond]; ley = 'Un condicional solo falla con la primera parte verdadera y la segunda falsa: su negación dice justo eso.';
      malas = [
        { id: 'todo', texto: mayus(une(na, 'y', nb)), error: 'TAL-SIGNO', siFuera: `Bien negar la segunda parte. Pero la primera se conserva: el condicional falla cuando ${une(a, 'y', nb)}.` },
        { id: 'consec', texto: cond(a, nb), error: 'TAL-NIEGA-CONSEC', siFuera: `Bien negar la segunda parte. Pero negar un condicional no deja otro condicional: si ${suj}${na}, la frase y esta opción son verdaderas a la vez.` },
        { id: 'inv', texto: cond(na, nb), error: 'TAL-INVERSA', siFuera: `Bien negar las dos partes. Pero eso sigue siendo un condicional: si ${une(a, 'y', b)}, la frase y esta opción son verdaderas a la vez.` },
      ];
    }
    return {
      pregunta: [`¿Cuál es la negación de «${orig}»?`],
      datos,
      opciones: distintas([{ id: 'c', texto: mayus(c), correcta: true }, ...malas]),
      solucion: { texto: ley, ecuacion: [`~(${simb}) ≡ ${simbNeg}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la frase que es verdadera justo cuando la original es falsa.' },
        { tipo: 'datos', texto: `p: «${suj}${a}». q: «${suj}${b}». La frase es ${simb}.` },
        { tipo: 'regla', texto: ley, ecuacion: [`~(${simb}) ≡ ${simbNeg}`] },
        { tipo: 'aplica', texto: `Se vuelve a las palabras: «${mayus(c)}».` },
        { tipo: 'sentido', texto: forma === 'si' ? `Es el único caso en que la frase original falla: ${une(a, 'y', nb)}.` : forma === 'y' ? 'La frase original falla si falla una parte cualquiera; por eso la negación lleva «o».' : 'La frase original solo falla si fallan las dos partes; por eso la negación lleva «y».' },
      ],
      respuesta: [MR(`«${mayus(c)}»`)],
      _v: { tipo: 'niegaFrase', forma, orig, opciones: [mayus(c), ...malas.map(x => x.texto)], correcta: mayus(c) },
    };
  }
  // «¿Cuántas V tiene la columna?» (tres letras, 8 filas; de examen).
  const cambia = (x, de, a) => (x.k === 'l' ? x : x.k === 'no' ? NO(cambia(x.a, de, a)) : { k: x.k === de ? a : x.k, a: cambia(x.a, de, a), b: cambia(x.b, de, a) });
  const TRES = [Y(SI(pp, qq), SI(qq, rr)), SI(Y(pp, qq), rr), SI(pp, O(qq, rr)), O(SI(pp, qq), rr), SI(O(pp, qq), rr), Y(SI(pp, qq), rr), SI(SI(pp, qq), rr), SI(pp, SI(qq, rr)), SI(pp, Y(qq, rr)), O(Y(pp, qq), SI(qq, rr)), Y(O(pp, qq), SI(pp, rr))];
  function casoCuentaV(r) {
    let Fm = r.uno(TRES);
    const neg = r.uno([null, 'p', 'q', 'r']);
    const niega = x => (x.k === 'l' ? (x.n === neg ? NO(x) : x) : x.k === 'no' ? NO(niega(x.a)) : { k: x.k, a: niega(x.a), b: niega(x.b) });
    if (neg) Fm = niega(Fm);
    const ls = ['p', 'q', 'r'], fs = filasDe(ls), cuentaV = x => fs.filter(e => ev(x, e)).length;
    const c = cuentaV(Fm);
    if (c === 0 || c === 8) return null;
    const inac = cuentaV(cambia(Fm, 'si', 'y')), conv = cuentaV(cambia(Fm, 'si', 'sii'));
    const falsas = fs.filter(e => !ev(Fm, e)), verd = fs.filter(e => ev(Fm, e)), cuatro = fs.filter(e => e.r && ev(Fm, e)).length;
    const pocas = falsas.length <= verd.length ? falsas : verd, quePocas = falsas.length <= verd.length ? 'F' : 'V';
    return {
      pregunta: [`¿Cuántas V tiene la columna de ${tx(Fm)} en su tabla de verdad?`],
      datos: [DD.filas, DD.cond, DD.y, DD.o, DD.no],
      opciones: distintas([
        { id: 'c', texto: f(c), correcta: true },
        { id: 'inac', texto: f(inac), error: 'LGC-INAC', siFuera: `Bien armar las 8 filas. Pero un condicional con la primera parte falsa da V; si lo cuentas como F, salen ${f(inac)}.` },
        { id: 'conv', texto: f(conv), error: 'LGC-CONV', siFuera: `Bien armar las 8 filas. Pero el condicional F → V da V; si le pides el mismo valor a sus dos partes, salen ${f(conv)}.` },
        { id: 'efes', texto: f(8 - c), error: 'TAL-CUENTA-F', siFuera: `Bien llenar la columna. Pero ${f(8 - c)} es el número de filas con F: piden las que tienen V.` },
        { id: 'cuatro', texto: f(cuatro), error: 'TAL-CUATRO-FILAS', siFuera: `Bien evaluar fila por fila. Pero con tres letras hay 8 filas, no 4: contando solo las 4 filas con r verdadera salen ${f(cuatro)}.` },
      ]),
      solucion: { texto: `Con tres letras hay 8 filas. ${pocas.length === 1 ? `Solo esta da ${quePocas}` : `Dan ${quePocas} estas ${f(pocas.length)}`}; ${quePocas === 'F' ? 'las demás dan V' : 'las demás dan F'}.`,
        ecuacion: [...pocas.map(e => filaTxt(e, ls)).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []), ...(quePocas === 'F' ? [SEP, `8 − ${f(falsas.length)} = ${f(c)}`] : [])] },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántas filas de la tabla hacen verdadera a ${tx(Fm)}.` },
        { tipo: 'datos', texto: 'Hay tres letras, p, q y r: la tabla tiene 8 filas, de VVV a FFF.' },
        { tipo: 'regla', texto: `Conviene buscar primero las filas que dan ${quePocas}, que son menos. Un condicional solo da F con V → F.` },
        { tipo: 'cuentas', texto: pocas.length === 1 ? `Solo esta fila da ${quePocas}:` : `Dan ${quePocas} estas ${f(pocas.length)} filas:`, ecuacion: pocas.map(e => `${filaTxt(e, ls)}: ${conValores(Fm, e)}`).reduce((a, b) => (a.length ? [...a, SEP, b] : [b]), []) },
        { tipo: 'sentido', texto: quePocas === 'F' ? 'Las demás filas dan V:' : 'Esas son todas las V; las demás filas dan F.', ecuacion: quePocas === 'F' ? [`8 − ${f(falsas.length)} = ${f(c)}`] : [`${f(c)} + ${f(8 - c)} = 8`] },
      ],
      respuesta: [MR(cuenta(c, 'fila con V', 'filas con V'))],
      _v: { tipo: 'cuentaV', formula: tx(Fm), correcta: c },
    };
  }
  const TIPOS2 = [casoTauto, casoEquivalente, casoNiegaFrase, casoCuentaV];

  // Ejemplos de la idea 2. Columnas rehechas aparte (cuentas-ejemplos.js). Correctas de nivel 3 en D, B, A, E, C.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'Llenar una columna',
      enunciado: ['¿Cuál es la columna de ', P, ' ∨ ', Q, ' en la tabla de verdad, con las filas en el orden VV, VF, FV, FF?'], datos: [DD.o],
      solucion: [{ texto: 'El «o» solo da F cuando sus dos partes son falsas: eso pasa en la última fila.', ecuacion: ['V ∨ V da V', SEP, 'V ∨ F da V', SEP, 'F ∨ V da V', SEP, 'F ∨ F da F'] }],
      respuesta: [MR('V, V, V, F')] },
    { nivel: 1, titulo: 'Una tautología corta',
      enunciado: ['¿Es ', P, ' ∨ ~', P, ' una tautología?'], datos: [DD.tauto, DD.o, DD.no],
      solucion: [{ texto: 'Con una sola letra hay dos filas, y en las dos da V:', ecuacion: ['p V: V ∨ F da V', SEP, 'p F: F ∨ V da V'] }],
      respuesta: [MR('Sí: da V en todas sus filas')] },
    { nivel: 1, titulo: 'Una contradicción corta',
      enunciado: ['¿Qué clase de proposición es ', P, ' ∧ ~', P, ': tautología, contradicción o contingencia?'], datos: [DD.tauto, DD.y, DD.no, 'Contingencia: tiene V en unas filas y F en otras'],
      solucion: [{ texto: 'En las dos filas, una de las partes es falsa:', ecuacion: ['p V: V ∧ F da F', SEP, 'p F: F ∧ V da F'] }],
      respuesta: [MR('Contradicción')] },
    { nivel: 1, titulo: 'Escribir la contrarrecíproca',
      enunciado: ['¿Cuál es la contrarrecíproca de «Si un número termina en 0, entonces es par»?'], datos: [DD.contra],
      solucion: [{ texto: 'Se voltean las dos partes y se niega cada una: de p → q se pasa a ~q → ~p.' }],
      respuesta: [MR('«Si un número no es par, entonces no termina en 0»')] },
    { nivel: 1, titulo: 'Negar un «y»',
      enunciado: ['Escribe, sin paréntesis, una proposición equivalente a ~(', P, ' ∧ ', Q, ').'], datos: [DD.morgan],
      solucion: [{ texto: 'Por De Morgan, cada letra se niega y el «y» pasa a «o».', ecuacion: ['~(', P, ' ∧ ', Q, ') ≡ ~', P, ' ∨ ~', Q] }],
      respuesta: [MR('~p ∨ ~q')] },
    { nivel: 2, titulo: 'Dos columnas iguales',
      enunciado: ['¿Son equivalentes ', P, ' → ', Q, ' y ~', P, ' ∨ ', Q, '? Compara sus columnas en el orden VV, VF, FV, FF.'], datos: [DD.equiv, DD.cond, DD.o, DD.no],
      solucion: [{ texto: 'La columna del condicional es V, F, V, V.' },
        { texto: 'La de ~p ∨ q, fila por fila:', ecuacion: ['F ∨ V da V', SEP, 'F ∨ F da F', SEP, 'V ∨ V da V', SEP, 'V ∨ F da V'] }],
      respuesta: [MR('Sí: las dos columnas son V, F, V, V')] },
    { nivel: 2, titulo: 'La recíproca falla',
      enunciado: ['¿En qué filas ', P, ' → ', Q, ' y su recíproca, ', Q, ' → ', P, ', tienen valores distintos?'], datos: [DD.cond],
      solucion: [{ texto: 'Se prueban las cuatro filas. Difieren dos: la de p verdadera y q falsa, y la de p falsa y q verdadera.', ecuacion: ['V → F da F, y F → V da V', SEP, 'F → V da V, y V → F da F'] },
        { texto: 'Con una sola fila distinta ya bastaría: no son equivalentes.' }],
      respuesta: [MR('En dos filas'), ': ', P, ' V y ', Q, ' F; ', P, ' F y ', Q, ' V'] },
    { nivel: 2, titulo: 'Negar una frase con «o»',
      enunciado: ['¿Cuál es la negación de «Compro pan o compro queso»?'], datos: [DD.morgan, DD.negCond],
      solucion: [{ texto: 'p: «compro pan». q: «compro queso». La frase es p ∨ q.' },
        { texto: `Por De Morgan, su negación es ~p${NB}∧${NB}~q: las dos partes negadas, unidas con «y».` }],
      respuesta: [MR('«No compro pan y no compro queso»')] },
    { nivel: 2, titulo: 'Negar un condicional',
      enunciado: ['¿Cuál es la negación de «Si estudio, entonces apruebo»?'], datos: [DD.morgan, DD.negCond],
      solucion: [{ texto: 'El condicional solo falla cuando la primera parte es verdadera y la segunda, falsa.' },
        { texto: 'Su negación dice justo ese caso: p ∧ ~q.' }],
      respuesta: [MR('«Estudio y no apruebo»')] },
    { nivel: 2, titulo: 'Clasificar con cuatro filas',
      enunciado: ['¿Qué clase de proposición es (', P, ' ∧ ', Q, `)${NB}→${NB}`, P, '?'], datos: [DD.tauto, DD.cond, DD.y],
      solucion: [{ texto: 'Fila por fila, en el orden VV, VF, FV, FF:', ecuacion: ['V → V da V', SEP, 'F → V da V', SEP, 'F → F da V', SEP, 'F → F da V'] },
        { texto: 'Da V en las cuatro filas.' }],
      respuesta: [MR('Tautología')] },
    { nivel: 3, titulo: 'De Morgan con doble negación',
      enunciado: ['¿A cuál de estas proposiciones equivale ~(', P, ' ∨ ~', Q, ')?'],
      alternativas: ['~p ∨ q', 'p ∧ ~q', '~p ∨ ~q', '~p ∧ q', 'p ∨ q'],
      datos: [DD.morgan, DD.equiv],
      solucion: [
        { texto: 'Se niega cada parte y el «o» pasa a «y». Negar ~q deja q.', ecuacion: ['~(', P, ' ∨ ~', Q, ') ≡ ~', P, ' ∧ ', Q] },
        { texto: '~p ∨ q niega bien y no cambia el conector. ~p ∨ ~q tampoco lo cambia, ni quita la doble negación.' },
        { texto: 'p ∧ ~q cambia el conector y niega la letra equivocada. p ∨ q solo borra las negaciones.' },
      ],
      respuesta: [MR('~p ∧ q')] },
    { nivel: 3, titulo: 'Condicional de ida y vuelta',
      enunciado: ['¿Cuántas V tiene la columna de (', P, ' → ', Q, ') ∧ (', Q, ' → ', P, ') en su tabla de verdad?'],
      alternativas: ['1', '2', '3', '4', '0'],
      datos: [DD.cond, DD.y, DD.filas],
      solucion: [
        { texto: 'Cada condicional falla en una fila distinta: p → q con VF, y q → p con FV. El «y» pide que los dos sean V.' },
        { texto: 'Quedan las filas VV y FF: 2.' },
        { texto: '3 cuenta las V de un solo condicional. 1 toma el condicional como un «y». 4 y 0 no descartan ninguna fila o las descartan todas.' },
      ],
      respuesta: [MR('2')] },
    { nivel: 3, titulo: 'La que no es tautología',
      enunciado: ['¿Cuál de estas proposiciones no es una tautología?'],
      alternativas: ['(p ∨ q) → p', 'p → (p ∨ q)', '(p ∧ q) → q', 'p ∨ ~p', '~(p ∧ ~p)'],
      datos: [DD.tauto, DD.cond, DD.y, DD.o],
      solucion: [
        { texto: 'Se busca una fila que dé F. Con p falsa y q verdadera:', ecuacion: ['(F ∨ V) → F', SEP, 'V → F da F'] },
        { texto: 'Las demás no fallan nunca: p → (p ∨ q) y (p ∧ q) → q no pueden tener V → F.' },
        { texto: 'p ∨ ~p siempre tiene una parte verdadera, y ~(p ∧ ~p) niega algo siempre falso.' },
      ],
      respuesta: [MR('(p ∨ q) → p')] },
    { nivel: 3, titulo: 'Otra forma de decirlo',
      enunciado: ['«Si no llueve, voy al estadio» equivale a…'],
      alternativas: ['Si voy al estadio, no llueve', 'Si llueve, no voy al estadio', 'No llueve y voy al estadio', 'Llueve y no voy al estadio', 'Llueve o voy al estadio'],
      datos: [DD.contra, DD.equiv, 'Negar una negación la quita: ~(~p) ≡ p'],
      solucion: [
        { texto: 'p: «llueve». q: «voy al estadio». La frase es ~p → q. Al pasar a «o» se niega la primera parte, ~p, y negar una negación la quita: queda p ∨ q.' },
        { texto: '«Si voy al estadio, no llueve» es la recíproca. «Si llueve, no voy al estadio» niega sin voltear.' },
        { texto: '«No llueve y voy al estadio» y «Llueve y no voy al estadio» afirman hechos; el condicional no afirma que llueva ni que no llueva.' },
      ],
      respuesta: [MR('Llueve o voy al estadio')] },
    { nivel: 3, titulo: 'Las filas que fallan',
      enunciado: ['En la tabla de verdad de (', P, ' ∧ ', Q, ') → r, ¿cuántas filas dan F?'],
      alternativas: ['7', '2', '1', '4', '3'],
      datos: [DD.cond, DD.y, DD.filas],
      solucion: [
        { texto: 'El condicional solo da F con V → F: el paréntesis es V, o sea p y q son V, y r es F. Es una sola fila de las 8.' },
        { texto: '7 es el número de filas con V. 2, 3 y 4 cuentan como falsas filas donde el paréntesis ya es falso.' },
      ],
      respuesta: [MR('1')] },
  ];

  // «En el mundo» de la idea 2 (auditoría, 10 dic: Shannon ya es el «En el mundo» de los conectivos de
  // aritmetica.logica-proposicional; se cambió). C. G. Hempel, «Studies in the Logic of Confirmation (I.)», Mind 54
  // (1945), 1–26: «todos los cuervos son negros» equivale a su contrarrecíproca, y un objeto que no es negro ni cuervo
  // parece confirmarla (la paradoja de los cuervos). Datos del artículo comprobados con el buscador (10 dic 2026); el
  // original no se abrió. La manzana verde es un ejemplo de la unidad, no se le atribuye a Hempel. La pregunta usa
  // números (múltiplos de 4), no los cuervos, para no repetir lo que dicen los párrafos.
  const MUNDO_2 = {
    hecho: 'Los cuervos negros y una manzana verde',
    parrafos: [
      'En 1945, el filósofo alemán Carl Hempel publicó un problema que todavía se discute. Tomó la frase «si algo es un cuervo, entonces es negro» y su contrarrecíproca, «si algo no es negro, entonces no es un cuervo». Las dos son equivalentes: valen lo mismo en todos los casos.',
      'Pero una manzana verde no es negra y no es un cuervo: cumple la segunda frase. Si las dos dicen lo mismo, mirar esa manzana parecería apoyar también la primera, sin ver ningún cuervo. Hempel lo llamó una paradoja, y los filósofos aún discuten cómo resolverla.',
    ],
    pregunta: {
      texto: '¿Cuál de estas frases es equivalente a «Si un número es múltiplo de 4, entonces es par»?',
      opciones: [
        { id: 'c', texto: '«Si un número no es par, entonces no es múltiplo de 4»', correcta: true },
        { id: 'conv', texto: '«Si un número es par, entonces es múltiplo de 4»', error: 'LGC-CONV', siFuera: 'Bien voltear las dos partes. Pero sin negarlas sale la recíproca, que no equivale: el 6 es par y no es múltiplo de 4.' },
        { id: 'inv', texto: '«Si un número no es múltiplo de 4, entonces no es par»', error: 'TAL-NIEGA-SIN-VOLTEAR', siFuera: 'Bien negar las dos partes. Pero sin voltearlas no equivale: el 6 no es múltiplo de 4 y es par.' },
      ],
      porque: 'Es la contrarrecíproca: se voltean las partes y se niegan las dos. Vale lo mismo que la frase en todos los casos.',
    },
    fuente: 'C. G. Hempel (1945), «Studies in the Logic of Confirmation (I.)», Mind 54(213), 1–26.',
    voz: 'Esto pasa de verdad: la equivalencia sorprende.',
  };

  const quien2 = v => CUATRO.find(c => c[0] === v.alumno);
  const equivalenciasIdea = {
    id: 'equivalencias',
    titulo: 'Equivalencias y tautologías',
    pregunta: '¿Cuándo dos proposiciones distintas dicen exactamente lo mismo?',
    temas: ['Tautología y equivalencias'],
    pieza: 'alg-logica',
    aprendizaje: 'Dos proposiciones son equivalentes si valen lo mismo en todos los casos: p → q equivale a ~q → ~p, no a q → p.',
    actividad: 'Comparar el cartel de la biblioteca con otros dos carteles, alumno por alumno.',
    // Lee: el cartel que se quiere cambiar, los cuatro casos, la tabla y qué mirar; no muestra ~q → ~p (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Un cartel nuevo', texto: 'El encargado de la biblioteca quiere cambiar su cartel por otro. Antes tiene que estar seguro de que el nuevo dice lo mismo: que marque a los mismos alumnos, pase lo que pase.',
          pieza: 'alg-logica', dibujo: dosCarteles(['¿?'], []) },
        { titulo: 'Los cuatro casos', texto: 'Con dos proposiciones solo hay cuatro casos. Ana lleva libro y dejó su carné. Beto lleva libro y no lo dejó. Dana no lleva libro y dejó su carné. Elio no lleva libro ni dejó su carné. Revisar a los cuatro es revisarlo todo.',
          pieza: 'alg-logica', dibujo: LOG({ escena: 'biblioteca', fichas: CUATRO.map(([t, a, b]) => alumno(t, a, b)) }) },
        { titulo: 'La tabla de verdad', texto: ['Esos cuatro casos, escritos con V y F, forman una tabla de verdad: una fila por caso. La columna de una proposición dice su valor en cada fila. La columna de ', P, ' → ', Q, ' ya la conoces: tiene una sola F, en la fila de Beto.'],
          pieza: 'alg-tabla', dibujo: { datos: Object.assign(tablaVerdad([F_ORIG]), { rotulosFila: CUATRO.map(c => c[0]) }), estado: {} } },
        { titulo: 'Qué mirar al jugar', texto: ['Vas a probar dos carteles nuevos. Uno voltea las partes del original: «Si dejaste tu carné, te llevas un libro». El otro las niega: «Si no te llevas un libro, no dejas tu carné». Mira con qué alumnos cada uno da distinto que el original.'],
          ecuacion: [Q, ' → ', P, SEP, '~', P, ' → ~', Q] },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'El cartel 1 es el original. Elige el cartel 2 y un alumno, y compara: ¿lo cumple o lo rompe en cada cartel?',
      mision: {
        texto: 'Encuentra un alumno que cumpla el cartel 1 y rompa el cartel 2.',
        logrado: v => { const [, a, b] = quien2(v); return cumple(F_ORIG, a, b) && !cumple(CARTELES2[v.cartel].f, a, b); },
        bien: 'Listo: Dana cumple el cartel 1 y rompe el cartel 2. No dicen lo mismo.',
      },
      voz: 'Si un alumno da distinto, no son iguales.',
      leyenda: [{ s: P, t: 'el alumno se lleva un libro' }, { s: Q, t: 'el alumno dejó su carné' }, { s: '✗', t: 'rompe ese cartel' }],
      controles: [
        { id: 'cartel', etiqueta: 'Cartel 2', opciones: [{ valor: 'rec', texto: 'q → p' }, { valor: 'inv', texto: '~p → ~q' }] },
        { id: 'alumno', etiqueta: 'Alumno', opciones: CUATRO.map(c => ({ valor: c[0], texto: c[0] })) },
      ],
      dibujo: v => {
        const [t, a, b] = quien2(v), C2 = CARTELES2[v.cartel];
        return dosCarteles(C2.t, CUATRO.map(([n, x, y]) => alumno(n, x, y, n === t ? { marco: 'punteado' } : {})), { nota: [
          { t: `Cartel 1 con ${t}: ${cumple(F_ORIG, a, b) ? '✓ lo cumple' : '✗ lo rompe'}` }, { t: `Cartel 2 con ${t}: ${cumple(C2.f, a, b) ? '✓ lo cumple' : '✗ lo rompe'}` }] });
      },
      lectura: v => {
        const [t, a, b] = quien2(v), u = cumple(F_ORIG, a, b), w = cumple(CARTELES2[v.cartel].f, a, b);
        return [u === w ? `${t} ${u ? 'cumple' : 'rompe'} los dos carteles: aquí dan igual` : `${t} ${u ? 'cumple' : 'rompe'} el cartel 1 y ${w ? 'cumple' : 'rompe'} el cartel 2`];
      },
      minimo: 3,
    },
    predice: {
      pregunta: 'Un tercer cartel voltea las partes del original y además las niega: «Si no dejaste tu carné, no te llevas un libro». ¿Con cuántos de los cuatro alumnos da distinto que el cartel original?',
      datos: ['Ana: lleva libro y dejó su carné. Beto: lleva libro y no lo dejó', 'Dana: no lleva libro y dejó su carné. Elio: ni lleva libro ni dejó su carné'],
      voz: 'Revisa a los cuatro, uno por uno.',
      opciones: [
        { id: 'c', texto: 'Con ninguno: marca a los mismos alumnos que el original', correcta: true },
        { id: 'uno', texto: 'Con uno: con Dana, como los dos carteles del juego', error: 'LGC-CONV', siFuera: 'Bien revisar a Dana, que delató a los otros carteles. Pero Dana sí dejó su carné: este cartel no le pide nada, y lo cumple igual que el original.' },
        { id: 'dos', texto: 'Con dos: con Beto y con Dana', error: 'TAL-DOS-CASOS', siFuera: 'Bien revisar caso por caso. Pero Beto rompe los dos carteles y Dana cumple los dos: con ninguno de ellos dan distinto.' },
        { id: 'todos', texto: 'Con los cuatro: al negar, dice lo contrario', error: 'TAL-NEG-OPUESTO', siFuera: 'Bien notar las dos negaciones. Pero negar las partes y voltearlas no niega el cartel: lo dice desde el otro lado, y marca a los mismos.' },
      ],
      dibujo: dosCarteles(CARTEL_CONTRA, CUATRO.map(([t, a, b]) => alumno(t, a, b)), { rotulo2: 'Cartel 3' }),
      revelar: dosCarteles(CARTEL_CONTRA, CUATRO.map(([t, a, b]) => alumno(t, a, b, { pie: { t: cumple(F_CONTRA, a, b) ? '✓ los dos' : '✗ los dos', color: 'f' } })), { rotulo2: 'Cartel 3' }),
      coincide: 'Coincide: Beto rompe los dos carteles y los otros tres cumplen los dos. Con ninguno dan distinto.',
      noCoincide: 'Revisemos: sin carné en la caja solo están Beto y Elio. Beto lleva libro: rompe los dos carteles. Elio no: cumple los dos. Con nadie dan distinto.',
    },
    mira: {
      haz: ['Niega q y p', 'Revisa las otras tres filas', 'Compara las dos columnas', 'Voltea sin negar', 'Mira otras equivalencias', 'Busca una columna toda V'],
      pieza: 'alg-tabla',
      datos: Object.assign(tablaVerdad([F_ORIG, F_CONTRA, F_REC], { desde: [0, [2, 1, 2, 2], 3] }), { rotulosFila: CUATRO.map(c => c[0]) }),
      voz: 'Columna por columna, fila por fila.',
      pasos: [
        { estado: { corte: 0 }, texto: ['La tabla de verdad pone los cuatro casos en filas. La columna de ', P, ' → ', Q, ' tiene una sola F: la fila de Beto.'] },
        { estado: { corte: 1 }, texto: ['En el cartel 3 se niegan ', Q, ' y ', P, '. En la fila de Beto, ~', Q, ' es V y ~', P, ' es F: el condicional da F.'], ecuacion: ['V → F da F'] },
        { estado: { corte: 2 }, texto: ['En las otras tres filas, ~', Q, ' es F o ~', P, ' es V: el condicional da V. Las dos columnas son iguales, fila por fila.'] },
        { estado: { corte: 2 }, texto: 'Dos proposiciones con la misma columna son equivalentes, y se escribe con el signo ≡. Voltear las partes y negarlas da la contrarrecíproca.', ecuacion: [P, ' → ', Q, ' ≡ ~', Q, ' → ~', P] },
        { estado: { corte: 3 }, texto: ['Voltear sin negar da la recíproca, ', Q, ' → ', P, '. Su F está en otra fila, la de Dana: no es equivalente al original.'] },
        { estado: { corte: 3 }, texto: 'Hay más equivalencias. El condicional pasa a «o» negando su primera parte. Y negar un paréntesis niega cada letra y cambia «y» por «o», o al revés: son las leyes de De Morgan.',
          ecuacion: [P, ' → ', Q, ' ≡ ~', P, ' ∨ ', Q, SEP, '~(', P, ' ∧ ', Q, ') ≡ ~', P, ' ∨ ~', Q, SEP, '~(', P, ' ∨ ', Q, ') ≡ ~', P, ' ∧ ~', Q] },
        { estado: { corte: 3, final: true }, texto: ['Una columna con V en todas sus filas es una tautología, como ', P, ' ∨ ~', P, '. Una con F en todas es una contradicción, como ', P, ' ∧ ~', P, '. Si tiene V y F, es una contingencia.'] },
      ],
    },
    regla: {
      texto: 'Dos proposiciones son equivalentes (≡) si tienen el mismo valor en todas las filas de la tabla de verdad. Una tautología es verdadera en todas las filas; una contradicción, falsa en todas; una contingencia tiene V y F. La contrarrecíproca equivale al condicional; la recíproca, no. Las leyes de De Morgan niegan un «y» o un «o».',
      ecuacion: [P, ' → ', Q, ' ≡ ~', Q, ' → ~', P, SEP, P, ' → ', Q, ' ≡ ~', P, ' ∨ ', Q, SEP, '~(', P, ' ∧ ', Q, ') ≡ ~', P, ' ∨ ~', Q, SEP, '~(', P, ' ∨ ', Q, ') ≡ ~', P, ' ∧ ~', Q],
      condicion: 'las dos proposiciones tienen las mismas letras y se comparan en todas las filas: con dos letras, 4 filas; con tres letras, 8.',
      voz: 'Misma columna, misma proposición.',
      dibujo: { pieza: 'alg-tabla', datos: tablaVerdad([F_ORIG, F_CONTRA, O(NO(L('p')), L('q'))]), estado: {} },
    },
    mundo: MUNDO_2,
    resuelve: { generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { voz: 'Compara en todas las filas.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: operaciones con conjuntos (el panel de talleres) ----------
  // Objeto: el panel de inscripciones del colegio, una ficha por alumno con la insignia de cada taller. Cambia: la lista
  // que pide el profesor (en A, en B, en los dos, en A y no en B…). · Permanece: las ocho fichas con sus insignias.
  // · Progresa: a quiénes deja cada lista y cuántos son. · Se reserva: la lista «en al menos uno» y su cuenta (la
  // predicción). · Debe verse: quien está en los dos talleres es una sola persona.
  // Errores: LGC-DOB (suma sin descontar el cruce) · LGC-EXC («al menos uno» como «uno solo») · LGC-UNI (mezcla unión e
  // intersección) · LGC-DUP (cuenta dos veces un elemento repetido) · TAL-DIF-ORDEN (resta al revés) · TAL-UN-SOLO (usa un
  // solo conjunto) · TAL-SOLO-TODO (no quita el cruce) · TAL-PIDE-OTRA (da otra cantidad del caso) · TAL-COMPLEMENTO ·
  // TAL-TRIPLE (no vuelve a sumar a los de los tres) · TAL-TRIPLE-RESTA (los resta otra vez). Hipótesis.
  const PANEL = [['Ana', true, false], ['Beto', true, false], ['Carla', true, true], ['Dani', true, true], ['Elsa', false, true], ['Fabio', false, false], ['Gina', false, false], ['Hugo', false, false]];
  const inscrito = (t, a, b, o = {}) => Object.assign({ t, insignias: [{ forma: 'letra', t: 'A', si: a, color: 'o' }, { forma: 'letra', t: 'B', si: b, color: 'i' }] }, o);
  const LISTAS3 = {
    a: { t: 'En A', f: (a, b) => a }, b: { t: 'En B', f: (a, b) => b }, ab: { t: 'En A y en B', f: (a, b) => a && b },
    'a-b': { t: 'En A, no en B', f: (a, b) => a && !b }, 'b-a': { t: 'En B, no en A', f: (a, b) => b && !a }, ninguno: { t: 'Ni A ni B', f: (a, b) => !a && !b },
  };
  const deLista = v => PANEL.filter(([, a, b]) => LISTAS3[v.lista].f(a, b)).map(x => x[0]);
  const panel = (marcados = [], o = {}) => LOG(Object.assign({ escena: 'talleres', fichas: PANEL.map(([t, a, b]) => inscrito(t, a, b, marcados.includes(t) ? { marco: 'f' } : {})) }, o.nota ? { nota: o.nota } : {}));
  const venn2 = (regs, o = {}) => ({ conjuntos: [{ t: 'A', color: 'o' }, { t: 'B', color: 'i' }], universo: o.universo, regiones: regs, alt: o.alt });

  // «¿Cuál es A ∩ B?» (un paso): dos conjuntos de números.
  const DESC_OP = { 'A ∩ B': 'los que están en los dos', 'A ∪ B': 'los que están en al menos uno', 'A − B': 'los de A que no están en B', 'B − A': 'los de B que no están en A', uno: 'los que están en uno solo de los dos' };
  const DATO_OP = { 'A ∩ B': DD.inter, 'A ∪ B': DD.union, 'A − B': DD.dif, 'B − A': 'B − A: los elementos que están en B y no están en A' };
  function casoOpera(r) {
    const U = r.mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const nc = r.ent(1, 2), na = r.ent(2, 3), nb = r.ent(1, 3);
    const com = U.slice(0, nc), As = [...com, ...U.slice(nc, nc + na)].sort((x, y) => x - y), Bs = [...com, ...U.slice(nc + na, nc + na + nb)].sort((x, y) => x - y);
    const R = { 'A ∩ B': inter(As, Bs), 'A ∪ B': uni(As, Bs), 'A − B': dif(As, Bs), 'B − A': dif(Bs, As), uno: uni(dif(As, Bs), dif(Bs, As)) };
    const op = r.uno(['A ∩ B', 'A ∪ B', 'A − B', 'B − A']);
    const otra = (k, error) => ({ id: k, texto: llaves(R[k]), error, siFuera: `Bien trabajar con los elementos de A y de B. Pero ${llaves(R[k])} son ${DESC_OP[k]}; piden ${op}: ${DESC_OP[op]}.` });
    const repetida = [...As, ...Bs].sort((x, y) => x - y);
    const malas = op === 'A ∩ B' ? [otra('A ∪ B', 'LGC-UNI'), otra('A − B', 'TAL-UN-SOLO'), otra('uno', 'LGC-EXC')]
      : op === 'A ∪ B' ? [otra('A ∩ B', 'LGC-UNI'), { id: 'dup', texto: `{${repetida.join(', ')}}`, error: 'LGC-DUP', siFuera: `Bien juntar los dos conjuntos. Pero un elemento que está en los dos se escribe una sola vez: ${lista(com.slice().sort((x, y) => x - y).map(f))} no se ${com.length === 1 ? 'repite' : 'repiten'}.` }, otra('uno', 'LGC-EXC')]
        : op === 'A − B' ? [otra('B − A', 'TAL-DIF-ORDEN'), otra('A ∩ B', 'LGC-UNI'), otra('uno', 'LGC-EXC')]
          : [otra('A − B', 'TAL-DIF-ORDEN'), otra('A ∩ B', 'LGC-UNI'), otra('uno', 'LGC-EXC')];
    const recorre = op === 'A ∩ B' ? `De los elementos de A, están también en B: ${lista(R[op].map(f))}.`
      : op === 'A ∪ B' ? `Se escriben los de A y se agregan los de B que faltan: ${lista(dif(Bs, As).map(f))}.`
        : op === 'A − B' ? `De A se quitan los que también están en B: ${lista(com.slice().sort((x, y) => x - y).map(f))}.`
          : `De B se quitan los que también están en A: ${lista(com.slice().sort((x, y) => x - y).map(f))}.`;
    return {
      pregunta: ['Si ', A, ` = ${llaves(As)} y `, B, ` = ${llaves(Bs)}, ¿cuál es `, ...pinta(op), '?'],
      datos: [DATO_OP[op]],
      opciones: distintas([{ id: 'c', texto: llaves(R[op]), correcta: true }, ...malas]),
      solucion: { texto: recorre, ecuacion: [...pinta(op), ` = ${llaves(R[op])}`] },
      pasos: [
        { tipo: 'pide', texto: [`Piden `, ...pinta(op), `: ${DESC_OP[op]}.`] },
        { tipo: 'datos', texto: [A, ` = ${llaves(As)} y `, B, ` = ${llaves(Bs)}. Tienen en común: ${lista(com.slice().sort((x, y) => x - y).map(f))}.`] },
        { tipo: 'regla', texto: `${DATO_OP[op]}.` },
        { tipo: 'aplica', texto: recorre, ecuacion: [...pinta(op), ` = ${llaves(R[op])}`] },
        { tipo: 'sentido', texto: op === 'A ∪ B' ? 'Cada elemento aparece una sola vez, aunque esté en los dos conjuntos.' : op === 'A ∩ B' ? 'Todos los elementos de la respuesta están en A y también en B.' : 'Ningún elemento de la respuesta está en el conjunto que se quita.' },
      ],
      respuesta: [...pinta(op), ' = ', MR(llaves(R[op]))],
      _v: { tipo: 'opera', A: As, B: Bs, op, correcta: llaves(R[op]) },
    };
  }
  // «De 40 alumnos…» (dos pasos): dos grupos que se cruzan.
  const ENCUESTAS = [
    { grupo: 'alumnos de un salón', x: 'juegan fútbol', y: 'juegan vóley', ambos: 'juegan los dos deportes', ninguno: 'no juegan ninguno de los dos', soloX: 'juegan solo fútbol', alMenos: 'juegan al menos uno de los dos deportes', uno: 'juegan exactamente uno de los dos deportes' },
    { grupo: 'vecinos de una cuadra', x: 'tienen perro', y: 'tienen gato', ambos: 'tienen perro y gato', ninguno: 'no tienen perro ni gato', soloX: 'tienen solo perro', alMenos: 'tienen al menos una de las dos mascotas', uno: 'tienen exactamente una de las dos mascotas' },
    { grupo: 'alumnos de una academia', x: 'llevan Química', y: 'llevan Física', ambos: 'llevan los dos cursos', ninguno: 'no llevan ninguno de los dos', soloX: 'llevan solo Química', alMenos: 'llevan al menos uno de los dos cursos', uno: 'llevan exactamente uno de los dos cursos' },
    { grupo: 'socios de un club', x: 'nadan', y: 'corren', ambos: 'nadan y corren', ninguno: 'no nadan ni corren', soloX: 'solo nadan', alMenos: 'hacen al menos una de las dos cosas', uno: 'hacen exactamente una de las dos cosas' },
    { grupo: 'turistas de un bus', x: 'hablan inglés', y: 'hablan francés', ambos: 'hablan los dos idiomas', ninguno: 'no hablan ninguno de los dos', soloX: 'hablan solo inglés', alMenos: 'hablan al menos uno de los dos idiomas', uno: 'hablan exactamente uno de los dos idiomas' },
    { grupo: 'jóvenes de un barrio', x: 'tocan guitarra', y: 'tocan zampoña', ambos: 'tocan los dos instrumentos', ninguno: 'no tocan ninguno de los dos', soloX: 'tocan solo guitarra', alMenos: 'tocan al menos uno de los dos instrumentos', uno: 'tocan exactamente uno de los dos instrumentos' },
  ];
  function casoCuenta2(r) {
    const E = r.uno(ENCUESTAS), c = r.ent(3, 9), sx = r.ent(4, 12), sy = r.ent(3, 11), n0 = r.ent(2, 9);
    const nA = sx + c, nB = sy + c, N = sx + sy + c + n0, un = nA + nB - c;
    const pide = r.uno(['ninguno', 'soloX', 'alMenos', 'uno']);
    const conN = pide === 'ninguno';
    const base = `${conN ? `De ${f(N)} ${E.grupo}` : `Entre los ${E.grupo}`}, ${f(nA)} ${E.x}, ${f(nB)} ${E.y} y ${f(c)} ${E.ambos}.`;
    let corr, malas, cuentas, final;
    if (pide === 'ninguno') {
      corr = N - un;
      malas = [
        { id: 'dob', v: N - nA - nB, error: 'LGC-DOB', siFuera: `Bien restar del total a los dos grupos. Pero los ${f(c)} que ${E.ambos} se restaron dos veces: así sale ${f(N - nA - nB)}.` },
        { id: 'otra', v: un, error: 'TAL-PIDE-OTRA', siFuera: `Bien contar a los que ${E.alMenos}: son ${f(un)}. Pero piden a los demás: falta restarlos del total.` },
        { id: 'solo', v: N - nA, error: 'TAL-UN-SOLO', siFuera: `Bien restar del total. Pero solo quitaste a los que ${E.x}: entre los ${f(N - nA)} que quedan hay quienes ${E.y}.` },
        { id: 'mas', v: N - un + c, error: 'TAL-SOLO-TODO', siFuera: `Bien contar a los que ${E.alMenos}. Pero el cruce se descuenta una sola vez: restándolo dos veces sale ${f(N - un + c)}.` },
      ];
      cuentas = [`${f(nA)} + ${f(nB)} − ${f(c)} = ${f(un)}`, SEP, `${f(N)} − ${f(un)} = ${f(corr)}`];
      final = `Primero los que ${E.alMenos}; lo que falta para el total son los que ${E.ninguno}.`;
    } else if (pide === 'soloX') {
      corr = nA - c;
      malas = [
        { id: 'todo', v: nA, error: 'TAL-SOLO-TODO', siFuera: `Bien partir de los ${f(nA)} que ${E.x}. Pero entre ellos están los ${f(c)} que ${E.ambos}: «solo» los deja fuera.` },
        { id: 'cruce', v: c, error: 'LGC-UNI', siFuera: `Bien ubicar a los ${f(c)} que ${E.ambos}. Pero esos son justo los que hay que quitar: piden a los demás.` },
        { id: 'resta', v: Math.abs(nA - nB), error: 'TAL-UN-SOLO', siFuera: `Bien restar. Pero se quitan los que ${E.ambos}, no todos los que ${E.y}: con esa resta sale ${f(Math.abs(nA - nB))}.` },
        { id: 'suma', v: nA + c, error: 'TAL-PIDE-OTRA', siFuera: `Bien usar los dos datos. Pero los ${f(c)} que ${E.ambos} ya están dentro de los ${f(nA)}: se restan, no se suman.` },
      ];
      cuentas = [`${f(nA)} − ${f(c)} = ${f(corr)}`];
      final = `De los que ${E.x} se quitan los que ${E.ambos}.`;
    } else if (pide === 'alMenos') {
      corr = un;
      malas = [
        { id: 'dob', v: nA + nB, error: 'LGC-DOB', siFuera: `Bien sumar los dos grupos. Pero los ${f(c)} que ${E.ambos} quedaron contados dos veces: sumaste ${f(nA)} + ${f(nB)} = ${f(nA + nB)}.` },
        { id: 'exc', v: nA + nB - 2 * c, error: 'LGC-EXC', siFuera: `Bien descontar el cruce. Pero «al menos uno» incluye a los ${f(c)} que ${E.ambos}: restándolos dos veces sale ${f(nA + nB - 2 * c)}.` },
        { id: 'cruce', v: c, error: 'LGC-UNI', siFuera: `Bien ubicar a los ${f(c)} que ${E.ambos}. Pero «al menos uno» incluye también a quienes están en un solo grupo.` },
        { id: 'solo', v: nA, error: 'TAL-UN-SOLO', siFuera: `Bien contar a los ${f(nA)} que ${E.x}. Pero faltan los que ${E.y} y no están entre ellos.` },
      ];
      cuentas = [`${f(nA)} + ${f(nB)} − ${f(c)} = ${f(corr)}`];
      final = 'Se suman los dos grupos y el cruce, contado dos veces, se resta una vez.';
    } else {
      corr = nA + nB - 2 * c;
      malas = [
        { id: 'al', v: un, error: 'TAL-PIDE-OTRA', siFuera: `Bien descontar el cruce una vez: así salen los ${f(un)} que ${E.alMenos}. Pero «exactamente uno» deja fuera a los ${f(c)} que ${E.ambos}.` },
        { id: 'dob', v: nA + nB, error: 'LGC-DOB', siFuera: `Bien sumar los dos grupos. Pero ahí los ${f(c)} que ${E.ambos} están contados dos veces, y no deben contarse ninguna.` },
        { id: 'cruce', v: c, error: 'LGC-UNI', siFuera: `Bien ubicar a los ${f(c)} que ${E.ambos}. Pero esos son justo los que «exactamente uno» deja fuera.` },
        { id: 'solo', v: nA - c, error: 'TAL-UN-SOLO', siFuera: `Bien quitar el cruce a los que ${E.x}: son ${f(nA - c)}. Pero falta sumar a los ${f(nB - c)} que están solo en el otro grupo.` },
      ];
      cuentas = [`${f(nA)} − ${f(c)} = ${f(nA - c)}`, SEP, `${f(nB)} − ${f(c)} = ${f(nB - c)}`, SEP, `${f(nA - c)} + ${f(nB - c)} = ${f(corr)}`];
      final = 'A cada grupo se le quita el cruce y se suman los dos restos.';
    }
    const que = pide === 'ninguno' ? E.ninguno : pide === 'soloX' ? E.soloX : pide === 'alMenos' ? E.alMenos : E.uno;
    return {
      pregunta: [`${base} ¿Cuántos ${que}?`],
      datos: [DD.nUnion, `A: los que ${E.x}. B: los que ${E.y}`],
      opciones: distintas([{ id: 'c', texto: f(corr), correcta: true }, ...malas.filter(m => m.v > 0).map(m => ({ id: m.id, texto: f(m.v), error: m.error, siFuera: m.siFuera }))]),
      solucion: { texto: final, ecuacion: cuentas },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántos ${que}.` },
        { tipo: 'datos', texto: [`n(`, A, `) = ${f(nA)}, n(`, B, `) = ${f(nB)} y n(`, A, ' ∩ ', B, `) = ${f(c)}${conN ? `; el total es ${f(N)}` : ''}.`] },
        { tipo: 'regla', texto: ['Quien está en los dos grupos es una sola persona. Por eso, al juntar los grupos, el cruce se resta una vez.'], ecuacion: ['n(', A, ' ∪ ', B, ') = n(', A, ') + n(', B, ') − n(', A, ' ∩ ', B, ')'] },
        { tipo: 'cuentas', texto: final, ecuacion: cuentas },
        { tipo: 'sentido', texto: `Las zonas no se pisan: solo A, ${f(nA - c)}; el cruce, ${f(c)}; solo B, ${f(nB - c)}.`, ecuacion: [`${f(nA - c)} + ${f(c)} + ${f(nB - c)} = ${f(un)}`] },
      ],
      respuesta: [MR(f(corr))],
      _v: { tipo: 'cuenta2', N, nA, nB, c, pide, correcta: corr },
    };
  }
  // «¿Qué expresión reúne a…?»: de la frase al signo.
  const FRASES_OP = [
    { t: 'están en A y también en B', c: 'A ∩ B', mal: ['A ∪ B', 'A − B', '(A ∪ B)′'] },
    { t: 'están en A, en B o en los dos', c: 'A ∪ B', mal: ['A ∩ B', '(A ∩ B)′', 'A − B'] },
    { t: 'están en A y no están en B', c: 'A − B', mal: ['B − A', 'A ∩ B', 'A′'] },
    { t: 'están en B y no están en A', c: 'B − A', mal: ['A − B', 'A ∩ B', 'A′'] },
    { t: 'no están en A', c: 'A′', mal: ['A − B', '(A ∪ B)′', 'B − A'] },
    { t: 'no están en A ni en B', c: '(A ∪ B)′', mal: ['(A ∩ B)′', 'A′', 'A ∩ B'] },
    { t: 'no están en los dos a la vez', c: '(A ∩ B)′', mal: ['(A ∪ B)′', 'A ∩ B', 'A ∪ B'] },
  ];
  function casoTraduce(r) {
    const Fr = r.uno(FRASES_OP), quien = r.uno(['elementos', 'alumnos', 'números']);
    const de = c => FRASES_OP.find(x => x.c === c).t;
    const err = c => ((/∪/.test(c) && /∩/.test(Fr.c)) || (/∩/.test(c) && /∪/.test(Fr.c)) ? 'LGC-UNI' : /−/.test(c) && /−/.test(Fr.c) ? 'TAL-DIF-ORDEN' : 'TAL-COMPLEMENTO');
    return {
      pregunta: [`Dentro de un universo U, ¿qué expresión reúne a los ${quien} que ${Fr.t}?`],
      datos: [DD.union, DD.inter, DD.dif, DD.comp],
      opciones: distintas([{ id: 'c', texto: Fr.c, correcta: true }, ...Fr.mal.map((c, k) => ({ id: `m${k}`, texto: c, error: err(c), siFuera: `Bien usar los signos de los conjuntos. Pero ${c} reúne a los que ${de(c)}; aquí piden a los que ${Fr.t}.` }))]),
      solucion: { texto: `Los que ${Fr.t} forman ${Fr.c}.` },
      pasos: [
        { tipo: 'pide', texto: `Piden la expresión que reúne a los ${quien} que ${Fr.t}.` },
        { tipo: 'regla', texto: '«Y también» es intersección, ∩. «O», unión, ∪. «Y no» es diferencia, −. «No están» pide el complemento, con la comilla ′.' },
        { tipo: 'aplica', texto: `«${mayus(Fr.t)}» se escribe ${Fr.c}.` },
        { tipo: 'sentido', texto: `Las otras dicen otra cosa. Por ejemplo, ${Fr.mal[0]} reúne a los que ${de(Fr.mal[0])}.` },
      ],
      respuesta: [MR(Fr.c)],
      _v: { tipo: 'traduce', frase: Fr.t, correcta: Fr.c },
    };
  }
  // «De 60 alumnos…» con tres talleres (de examen): ajedrez (A), banda (B) y coro (C).
  function casoCuenta3(r) {
    const s = { a: r.ent(3, 9), b: r.ent(3, 9), c: r.ent(3, 9), ab: r.ent(1, 5), ac: r.ent(1, 5), bc: r.ent(1, 5), abc: r.ent(1, 4), o: r.ent(2, 8) };
    const nA = s.a + s.ab + s.ac + s.abc, nB = s.b + s.ab + s.bc + s.abc, nC = s.c + s.ac + s.bc + s.abc;
    const nAB = s.ab + s.abc, nAC = s.ac + s.abc, nBC = s.bc + s.abc, n3 = s.abc;
    const un = s.a + s.b + s.c + s.ab + s.ac + s.bc + s.abc, N = un + s.o;
    const pide = r.uno(['ninguno', 'soloA', 'dos']);
    const base = `De ${f(N)} alumnos, ${f(nA)} van a ajedrez, ${f(nB)} a banda y ${f(nC)} a coro; ${f(nAB)} a ajedrez y banda, ${f(nAC)} a ajedrez y coro, ${f(nBC)} a banda y coro, y ${f(n3)} a los tres.`;
    const sinTres = nA + nB + nC - nAB - nAC - nBC;
    let corr, malas, que, cuentas, comoSale;
    if (pide === 'ninguno') {
      corr = s.o; que = '¿Cuántos no van a ninguno?';
      malas = [
        { v: N - sinTres, error: 'TAL-TRIPLE', siFuera: `Bien sumar los tres talleres y restar los cruces. Pero a los ${f(n3)} de los tres se les restó tres veces: hay que sumarlos una. Sin eso sale ${f(N - sinTres)}.` },
        { v: N - (sinTres - n3), error: 'TAL-TRIPLE-RESTA', siFuera: `Bien restar los cruces de dos. Pero a los ${f(n3)} de los tres se les vuelve a sumar, no a restar: restándolos sale ${f(N - (sinTres - n3))}.` },
        { v: un, error: 'TAL-PIDE-OTRA', siFuera: `Bien: ${f(un)} van a algún taller. Pero piden a los que no van a ninguno: falta restarlos de los ${f(N)}.` },
        { v: N - (nA + nB + nC), error: 'LGC-DOB', siFuera: `Bien restar del total. Pero sumar ${f(nA)} + ${f(nB)} + ${f(nC)} cuenta varias veces a quien va a más de un taller.` },
      ];
      cuentas = [`${f(s.a)} + ${f(s.b)} + ${f(s.c)} + ${f(s.ab)} + ${f(s.ac)} + ${f(s.bc)} + ${f(n3)} = ${f(un)}`, SEP, `${f(N)} − ${f(un)} = ${f(corr)}`];
      comoSale = 'Se suman las siete zonas y se resta del total.';
    } else if (pide === 'soloA') {
      corr = s.a; que = '¿Cuántos van solo a ajedrez?';
      malas = [
        { v: nA - nAB - nAC, error: 'TAL-TRIPLE', siFuera: `Bien quitar a los que comparten ajedrez con otro taller. Pero los ${f(n3)} de los tres están en los dos cruces: se quitaron dos veces, y sale ${f(nA - nAB - nAC)}.` },
        { v: nA, error: 'TAL-SOLO-TODO', siFuera: `Bien partir de los ${f(nA)} de ajedrez. Pero «solo a ajedrez» deja fuera a quienes van además a banda o a coro.` },
        { v: nA - nAB - nAC - n3, error: 'TAL-TRIPLE-RESTA', siFuera: `Bien quitar los cruces. Pero los ${f(n3)} de los tres ya salieron con ellos, y dos veces: hay que devolverlos una vez, no restarlos otra.` },
        { v: nA - n3, error: 'TAL-UN-SOLO', siFuera: `Bien quitar a los ${f(n3)} que van a los tres. Pero también salen los que van a ajedrez y a un solo taller más.` },
      ];
      cuentas = [`${f(nA)} − ${f(s.ab)} − ${f(s.ac)} − ${f(n3)} = ${f(corr)}`];
      comoSale = 'A los de ajedrez se les quitan sus tres zonas compartidas.';
    } else {
      corr = s.ab + s.ac + s.bc; que = '¿Cuántos van a exactamente dos talleres?';
      malas = [
        { v: nAB + nAC + nBC, error: 'TAL-TRIPLE', siFuera: `Bien sumar los tres cruces. Pero en cada cruce están los ${f(n3)} que van a los tres: sumaste ${f(nAB)} + ${f(nAC)} + ${f(nBC)} = ${f(nAB + nAC + nBC)}.` },
        { v: nAB + nAC + nBC - n3, error: 'TAL-TRIPLE-RESTA', siFuera: `Bien descontar a los que van a los tres. Pero están en los tres cruces: se descuentan tres veces, no una. Así sale ${f(nAB + nAC + nBC - n3)}.` },
        { v: nAB + nAC + nBC - 2 * n3, error: 'TAL-TRIPLE-RESTA', siFuera: `Bien descontar a los que van a los tres. Pero están en los tres cruces: se descuentan tres veces, no dos. Así sale ${f(nAB + nAC + nBC - 2 * n3)}.` },
        { v: corr + n3, error: 'TAL-PIDE-OTRA', siFuera: `Bien hallar las zonas de dos talleres. Pero «exactamente dos» deja fuera a los ${f(n3)} que van a los tres.` },
      ];
      cuentas = [`${f(s.ab)} + ${f(s.ac)} + ${f(s.bc)} = ${f(corr)}`];
      comoSale = 'Se suman las tres zonas de dos talleres, ya sin los de los tres.';
    }
    return {
      pregunta: [`${base} ${que}`],
      datos: ['A: ajedrez; B: banda; C: coro', '«Ajedrez y banda» cuenta también a los que van a los tres talleres', DD.nUnion],
      opciones: distintas([{ id: 'c', texto: f(corr), correcta: true }, ...malas.filter(m => m.v > 0).map((m, k) => ({ id: `m${k}`, texto: f(m.v), error: m.error, siFuera: m.siFuera }))]),
      solucion: { texto: `Zonas de dos talleres, sin los de los tres: ${f(s.ab)}, ${f(s.ac)} y ${f(s.bc)}. ${comoSale}`, ecuacion: cuentas },
      pasos: [
        { tipo: 'pide', texto: `Piden: ${que.replace(/[¿?]/g, '').toLowerCase()}.` },
        { tipo: 'regla', texto: 'Con tres conjuntos se llenan las zonas desde el centro: primero los que están en los tres; después, cada cruce de dos sin ellos; al final, lo que queda de cada conjunto.' },
        { tipo: 'cuentas', texto: `En el centro van ${f(n3)}. Cada cruce de dos, sin ellos:`, ecuacion: [`${f(nAB)} − ${f(n3)} = ${f(s.ab)}`, SEP, `${f(nAC)} − ${f(n3)} = ${f(s.ac)}`, SEP, `${f(nBC)} − ${f(n3)} = ${f(s.bc)}`] },
        { tipo: 'cuentas', texto: 'Lo que queda de cada taller, solo en él:', ecuacion: [`${f(nA)} − ${f(s.ab)} − ${f(s.ac)} − ${f(n3)} = ${f(s.a)}`, SEP, `${f(nB)} − ${f(s.ab)} − ${f(s.bc)} − ${f(n3)} = ${f(s.b)}`, SEP, `${f(nC)} − ${f(s.ac)} − ${f(s.bc)} − ${f(n3)} = ${f(s.c)}`] },
        { tipo: 'cuentas', texto: comoSale, ecuacion: cuentas },
        { tipo: 'sentido', texto: `Las siete zonas y los de ningún taller suman el total, ${f(N)}.`, ecuacion: [`${f(un)} + ${f(s.o)} = ${f(N)}`] },
      ],
      respuesta: [MR(f(corr))],
      _v: { tipo: 'cuenta3', N, nA, nB, nC, nAB, nAC, nBC, n3, pide, correcta: corr },
    };
  }
  const TIPOS3 = [casoOpera, casoCuenta2, casoTraduce, casoCuenta3];

  // Ejemplos de la idea 3. Cuentas rehechas aparte (cuentas-ejemplos.js: conjuntos por fuerza bruta y regiones del
  // diagrama). Correctas de nivel 3 en A, C, D, B, E.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Unir dos conjuntos',
      enunciado: ['Si ', A, ' = {1, 2, 3} y ', B, ' = {3, 4}, ¿cuál es ', A, ' ∪ ', B, '?'], datos: [DD.union],
      solucion: [{ texto: 'Se escriben los elementos de A y se agrega el de B que falta, el 4. El 3 está en los dos y va una sola vez.' }],
      respuesta: [A, ' ∪ ', B, ' = ', MR('{1, 2, 3, 4}')] },
    { nivel: 1, titulo: 'Lo que tienen en común',
      enunciado: ['Si ', A, ' = {2, 4, 6, 8} y ', B, ' = {4, 8, 12}, ¿cuál es ', A, ' ∩ ', B, '?'], datos: [DD.inter],
      solucion: [{ texto: 'De los elementos de A, están también en B el 4 y el 8.' }],
      respuesta: [A, ' ∩ ', B, ' = ', MR('{4, 8}')] },
    { nivel: 1, titulo: 'Quitar lo que está en B',
      enunciado: ['Si ', A, ' = {1, 3, 5, 7} y ', B, ' = {3, 7, 9}, ¿cuál es ', A, ' − ', B, '?'], datos: [DD.dif],
      solucion: [{ texto: 'De A se quitan los elementos que también están en B: el 3 y el 7. El 9 no estaba en A: no cambia nada.' }],
      respuesta: [A, ' − ', B, ' = ', MR('{1, 5}')] },
    { nivel: 1, titulo: 'Pertenece o no pertenece',
      enunciado: ['Si ', A, ' = {2, 3, 5, 7}, ¿cuál de estas dos afirmaciones es verdadera: 5 ∈ ', A, ' o 9 ∈ ', A, '?'], datos: [DD.pert],
      solucion: [{ texto: 'El 5 es uno de los elementos de A. El 9 no está en la lista: 9 ∉ A.' }],
      respuesta: [MR('5 ∈ A')] },
    { nivel: 1, titulo: 'Los que quedan fuera',
      enunciado: ['En el universo U = {1, 2, 3, 4, 5, 6}, si ', A, ' = {2, 4, 6}, ¿cuál es ', A, '′?'], datos: [DD.comp],
      solucion: [{ texto: 'Son los elementos de U que no están en A: los impares.' }],
      respuesta: [A, '′ = ', MR('{1, 3, 5}')] },
    { nivel: 2, titulo: 'Contar la unión',
      enunciado: ['Si n(', A, ') = 15, n(', B, ') = 10 y n(', A, ' ∩ ', B, ') = 4, ¿cuánto vale n(', A, ' ∪ ', B, ')?'], datos: [DD.nUnion],
      solucion: [{ texto: 'Al sumar los dos conjuntos, los 4 elementos comunes se cuentan dos veces: se restan una vez.', ecuacion: ['15 + 10 − 4 = 21'] }],
      respuesta: ['n(', A, ' ∪ ', B, ') = ', MR('21')] },
    { nivel: 2, titulo: 'Ni fútbol ni vóley',
      enunciado: ['De 32 alumnos, 18 juegan fútbol, 12 juegan vóley y 5 juegan los dos deportes. ¿Cuántos no juegan ninguno de los dos?'],
      datos: [DD.nUnion, 'A: los que juegan fútbol. B: los que juegan vóley'],
      solucion: [{ texto: 'Juegan al menos uno:', ecuacion: ['18 + 12 − 5 = 25'] },
        { texto: 'Los demás no juegan ninguno:', ecuacion: ['32 − 25 = 7'] }],
      respuesta: [MR('7 alumnos')] },
    { nivel: 2, titulo: 'Una sola mascota',
      enunciado: ['En una cuadra, 20 vecinos tienen perro, 15 tienen gato y 6 tienen perro y gato. ¿Cuántos tienen exactamente una de las dos mascotas?'],
      datos: ['Los 6 que tienen perro y gato están contados entre los 20 y también entre los 15'],
      solucion: [{ texto: 'Solo perro y solo gato: a cada grupo se le quitan los 6 que tienen las dos.', ecuacion: ['20 − 6 = 14', SEP, '15 − 6 = 9'] },
        { texto: 'Se suman los dos restos:', ecuacion: ['14 + 9 = 23'] }],
      respuesta: [MR('23 vecinos')] },
    { nivel: 2, titulo: 'Hallar el cruce',
      enunciado: ['Si n(', A, ') = 12, n(', B, ') = 9 y n(', A, ' ∪ ', B, ') = 17, ¿cuánto vale n(', A, ' ∩ ', B, ')?'], datos: [DD.nUnion],
      solucion: [{ texto: 'La suma de los dos conjuntos pasa a la unión justo en lo que se contó dos veces:', ecuacion: ['12 + 9 = 21', SEP, '21 − 17 = 4'] }],
      respuesta: ['n(', A, ' ∩ ', B, ') = ', MR('4')] },
    { nivel: 2, titulo: 'Fuera de los dos',
      enunciado: ['En U = {1, 2, 3, 4, 5, 6, 7, 8}, si ', A, ' = {1, 2, 3} y ', B, ' = {3, 4, 5}, ¿cuál es (', A, ' ∪ ', B, ')′?'], datos: [DD.union, DD.comp],
      solucion: [{ texto: 'Primero la unión:', ecuacion: [A, ' ∪ ', B, ' = {1, 2, 3, 4, 5}'] },
        { texto: 'Su complemento son los elementos de U que quedaron fuera.' }],
      respuesta: [MR('{6, 7, 8}')] },
    { nivel: 3, titulo: 'Tres talleres',
      enunciado: ['De 50 alumnos, 22 van a ajedrez, 20 a banda y 18 a coro; 7 a ajedrez y banda, 9 a ajedrez y coro, 5 a banda y coro, y 3 a los tres. ¿Cuántos no van a ninguno?'],
      alternativas: ['8', '11', '14', '29', '42'],
      datos: ['A: ajedrez; B: banda; C: coro', '«Ajedrez y banda» cuenta también a los que van a los tres talleres'],
      figura: { pieza: 'alg-venn', datos: { conjuntos: [{ t: 'A', color: 'o' }, { t: 'B', color: 'i' }, { t: 'C' }], universo: 'U', regiones: { '111': { t: '3' }, '000': { t: '?' } }, alt: 'Diagrama de tres conjuntos: A, ajedrez; B, banda; C, coro. En el centro hay 3; fuera de los tres, un signo de pregunta.' }, estado: {} },
      solucion: [
        { texto: 'Desde el centro: sin los 3 de los tres talleres, quedan 4 solo en ajedrez y banda, 6 solo en ajedrez y coro, y 2 solo en banda y coro. Solo en un taller:', ecuacion: ['22 − 4 − 6 − 3 = 9', SEP, '20 − 4 − 2 − 3 = 11', SEP, '18 − 6 − 2 − 3 = 7'] },
        { texto: 'Las siete zonas, y lo que falta para 50:', ecuacion: ['9 + 11 + 7 + 4 + 6 + 2 + 3 = 42', SEP, '50 − 42 = 8'] },
        { texto: '11 no vuelve a sumar a los 3 del centro, y 14 los resta otra vez. 29 resta solo los cruces. 42 son los que van a algún taller.' },
      ],
      respuesta: [MR('8')] },
    { nivel: 3, titulo: 'Solo en el primero',
      enunciado: ['Si n(', A, ') = 20, n(', B, ') = 16 y n(', A, ' ∪ ', B, ') = 28, ¿cuántos elementos están en ', A, ' y no en ', B, '?'],
      alternativas: ['20', '8', '12', '4', '16'],
      datos: [DD.nUnion, DD.dif],
      solucion: [
        { texto: 'Primero el cruce: lo que la suma se pasa de la unión.', ecuacion: ['20 + 16 − 28 = 8'] },
        { texto: 'A los de A se les quita el cruce:', ecuacion: ['20 − 8 = 12'] },
        { texto: '20 no quita el cruce, y 8 es el cruce. 4 resta los dos conjuntos, 20 − 16. 16 es n(B).' },
      ],
      respuesta: ['n(', A, ' − ', B, ') = ', MR('12')] },
    { nivel: 3, titulo: 'Un complemento en los datos',
      enunciado: [A, ' y ', B, ' están en un universo de 40 elementos. Si n(', A, '′) = 25, n(', B, ') = 18 y n(', A, ' ∩ ', B, ') = 6, ¿cuánto vale n(', A, ' ∪ ', B, ')?'],
      alternativas: ['37', '33', '21', '27', '13'],
      datos: [DD.nUnion, DD.comp],
      solucion: [
        { texto: 'Fuera de A hay 25 elementos: dentro de A están los demás.', ecuacion: ['40 − 25 = 15'] },
        { texto: 'Ahora la unión:', ecuacion: ['15 + 18 − 6 = 27'] },
        { texto: '37 usa 25 como si fuera n(A). 33 no resta el cruce, y 21 lo resta dos veces. 13 es lo que queda fuera de la unión.' },
      ],
      respuesta: ['n(', A, ' ∪ ', B, ') = ', MR('27')] },
    { nivel: 3, titulo: 'Los que están en uno solo',
      enunciado: ['Si ', A, ' = {1, 2, 3, 4, 5} y ', B, ' = {4, 5, 6, 7}, ¿cuál es (', A, ' − ', B, ') ∪ (', B, ' − ', A, ')?'],
      alternativas: ['{4, 5}', '{1, 2, 3, 6, 7}', '{1, 2, 3}', '{1, 2, 3, 4, 5, 6, 7}', '{6, 7}'],
      datos: [DD.dif, DD.union],
      solucion: [
        { texto: 'Las dos diferencias:', ecuacion: [A, ' − ', B, ' = {1, 2, 3}', SEP, B, ' − ', A, ' = {6, 7}'] },
        { texto: 'Su unión reúne a los elementos que están en uno solo de los dos conjuntos.' },
        { texto: '{4, 5} es la intersección. {1, 2, 3} y {6, 7} son una sola diferencia. La de siete elementos es la unión de A y B.' },
      ],
      respuesta: [MR('{1, 2, 3, 6, 7}')] },
    { nivel: 3, titulo: 'Turistas y dos idiomas',
      enunciado: ['De 45 turistas, 20 hablan solo inglés, 12 hablan solo francés y 5 no hablan ninguno de los dos idiomas. ¿Cuántos hablan inglés?'],
      alternativas: ['20', '8', '32', '25', '28'],
      datos: ['Cada turista está en una sola zona: solo inglés, solo francés, los dos o ninguno'],
      solucion: [
        { texto: 'Las cuatro zonas suman 45: los que hablan los dos idiomas son lo que falta.', ecuacion: ['45 − 20 − 12 − 5 = 8'] },
        { texto: 'Hablan inglés los de «solo inglés» y los de los dos idiomas:', ecuacion: ['20 + 8 = 28'] },
        { texto: '20 deja fuera a los que hablan los dos, y 8 son solo esos. 32 suma los dos «solo». 25 es 45 − 20.' },
      ],
      respuesta: [MR('28 turistas')] },
  ];

  // «En el mundo» de la idea 3. Ayuda de Búsqueda de Google, «Definir mejor las búsquedas en Google» (Refine Google
  // searches, support.google.com/websearch/answer/2466433): un signo menos delante de una palabra la excluye de los
  // resultados. Comprobado con el buscador (10 dic 2026; la página no se pudo abrir desde la sesión). Lo de «dos palabras»
  // se dice con cautela («da preferencia»). Los números de la pregunta son supuestos y se dice.
  const MUNDO_3 = {
    hecho: 'El buscador opera con conjuntos de páginas',
    parrafos: [
      'Cada vez que buscas una palabra en Google, el buscador reúne el conjunto de páginas donde aparece. Si escribes dos palabras, da preferencia a las páginas que tienen las dos: trabaja casi como una intersección de dos conjuntos.',
      'La ayuda oficial de Google explica otro recurso: un signo menos pegado delante de una palabra quita las páginas que la contienen. Así, la búsqueda puma −zapatillas deja las páginas del animal y descarta las de la marca: es una diferencia de conjuntos.',
    ],
    pregunta: {
      texto: 'Supón que 80 páginas dicen «quena» y que 30 de ellas dicen también «curso». ¿Cuántas páginas deja la búsqueda quena −curso?',
      opciones: [
        { id: 'c', texto: '50', correcta: true },
        { id: 'suma', texto: '110', error: 'LGC-UNI', siFuera: 'Bien usar los dos números. Pero el signo menos quita páginas, no las junta: sumaste 80 + 30 = 110.' },
        { id: 'cruce', texto: '30', error: 'TAL-DIF-ORDEN', siFuera: 'Bien ubicar las 30 páginas que tienen las dos palabras. Pero esas son justo las que el signo menos quita: quedan las otras.' },
      ],
      porque: 'Es la diferencia A − B: de las 80 páginas de «quena» salen las 30 que también dicen «curso», y quedan 50.',
    },
    fuente: 'Ayuda de Búsqueda de Google, «Definir mejor las búsquedas en Google» (artículo 2466433 de la ayuda).',
    voz: 'Esto pasa de verdad: buscar es operar conjuntos.',
  };

  const operacionesIdea = {
    id: 'operaciones',
    titulo: 'Operaciones con conjuntos',
    pregunta: '¿Cómo se juntan, se cruzan y se restan dos listas sin contar a nadie dos veces?',
    temas: ['Conjuntos y operaciones'],
    pieza: 'alg-logica',
    aprendizaje: 'La unión junta, la intersección cruza y la diferencia quita; al contar la unión, el cruce se resta una vez.',
    actividad: 'Elegir una lista del panel de talleres y ver a quiénes deja marcados.',
    // Lee: el panel, conjunto y elemento, contar y qué mirar; no junta las dos listas (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El panel de talleres', texto: 'En el panel del colegio hay una ficha por alumno. La insignia A dice que está inscrito en el taller de ajedrez; la insignia B, que está en el de banda. Un alumno puede tener las dos insignias, una sola o ninguna.',
          pieza: 'alg-logica', dibujo: panel() },
        { titulo: 'Conjuntos y elementos', texto: ['Un conjunto es una colección bien definida: de cada alumno se sabe si está o no. ', A, ' es el conjunto de los inscritos en ajedrez y ', B, ', el de banda. Cada alumno es un elemento. Que Ana pertenece a ', A, ' se escribe con el signo ∈, y que Elsa no pertenece, con ∉.'],
          ecuacion: [A, ' = {Ana, Beto, Carla, Dani}', SEP, B, ' = {Carla, Dani, Elsa}', SEP, 'Ana ∈ ', A, SEP, 'Elsa ∉ ', A] },
        { titulo: 'Contar elementos', texto: ['El número de elementos de un conjunto, su cardinal, se escribe con una n delante. Cada elemento se cuenta una sola vez, aunque su nombre se repita en una lista. Todos los alumnos del panel forman el universo, U.'],
          ecuacion: ['n(', A, ') = 4', SEP, 'n(', B, ') = 3', SEP, 'n(U) = 8'] },
        { titulo: 'Qué mirar al jugar', texto: 'El profesor pide listas distintas: los que están en los dos talleres, los que están en ajedrez y no en banda, los que no están en ninguno. Elige cada lista y mira qué fichas quedan marcadas y cuántas son.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: ['El panel tiene 8 alumnos: ', A, ' es ajedrez y ', B, ', banda. Elige una lista y mira a quiénes deja marcados.'],
      mision: {
        texto: 'Encuentra la lista que deja marcada solo a Elsa.',
        logrado: v => v.lista === 'b-a',
        bien: 'Listo: Elsa es la única que está en banda y no en ajedrez.',
      },
      voz: 'Cada lista es una condición sobre las insignias.',
      leyenda: [{ s: A, t: 'los inscritos en ajedrez' }, { s: B, t: 'los inscritos en banda' }],
      controles: [{ id: 'lista', etiqueta: 'Lista', opciones: Object.keys(LISTAS3).map(k => ({ valor: k, texto: LISTAS3[k].t.replace(/^E/, 'e').replace(/^N/, 'n') })), inicio: 'a' }],
      dibujo: v => panel(deLista(v)),
      lectura: v => { const ns = deLista(v); return [`${LISTAS3[v.lista].t}: ${lista(ns)}; ${f(ns.length)} de 8`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En otro colegio, el taller A tiene 12 inscritos y el taller B, 9. De ellos, 5 están en los dos. Se imprime una credencial por cada alumno inscrito en al menos un taller. ¿Cuántas credenciales hacen falta?',
      datos: ['Inscritos en el taller A: 12', 'Inscritos en el taller B: 9', 'Inscritos en los dos talleres: 5'],
      voz: '¿Cuántas credenciales lleva quien está en los dos?',
      opciones: [
        { id: 'c', texto: '16', correcta: true },
        { id: 'dob', texto: '21', error: 'LGC-DOB', siFuera: 'Bien sumar los dos talleres. Pero los 5 que están en los dos quedaron contados dos veces, y cada alumno lleva una sola credencial: sumaste 12 + 9 = 21.' },
        { id: 'exc', texto: '11', error: 'LGC-EXC', siFuera: 'Bien descontar a los que están en los dos. Pero «al menos un taller» los incluye: se descuentan una vez, no dos. Restando 5 dos veces sale 11.' },
        { id: 'uni', texto: '5', error: 'LGC-UNI', siFuera: 'Bien fijarte en los que comparten taller. Pero «al menos un taller» incluye también a quien está en uno solo: 5 son solo los que están en los dos.' },
      ],
      dibujo: LOG({ escena: 'talleres', carteles: [{ t: ['Taller A: 12 inscritos', 'Taller B: 9 inscritos', 'En los dos talleres: 5'] }], nota: [{ t: '¿Cuántas credenciales?' }], notas: 3 }),
      revelar: LOG({ escena: 'talleres', carteles: [{ t: ['Taller A: 12 inscritos', 'Taller B: 9 inscritos', 'En los dos talleres: 5'] }], nota: [{ t: 'Solo en A: 7. En los dos: 5. Solo en B: 4.' }, { t: 'Credenciales: 7 + 5 + 4 = 16', color: 'f', fuerte: true }], notas: 3 }),
      coincide: 'Coincide: 7 solo en A, 5 en los dos y 4 solo en B. Cada alumno, una credencial: 16.',
      noCoincide: 'Revisemos: de los 12 de A, 5 también están en B. Solo en A quedan 7; en los dos, 5; solo en B, 4. Son 16 alumnos.',
    },
    mira: {
      haz: ['Pon a los 5 en el cruce', 'Reparte a los que faltan', 'Junta a todos', 'Suma y quita el cruce', 'Separa solo A', 'Llena con tres conjuntos'],
      pieza: 'alg-venn',
      datos: venn2({ '11': { t: '5', desde: 1 }, '10': { t: '7', desde: 2 }, '01': { t: '4', desde: 2 } }, { alt: 'Diagrama de dos conjuntos, A y B: 7 solo en A, 5 en el cruce y 4 solo en B' }),
      voz: 'Primero el cruce; después, lo que queda.',
      pasos: [
        { estado: { corte: 0 }, texto: ['Dos aros que se cruzan. El aro ', A, ' guarda a los inscritos en el taller A y el aro ', B, ', a los del taller B. Quien cae en el cruce está en los dos.'] },
        { estado: { corte: 1, sombra: ['11'] }, texto: ['Los 5 que están en los dos talleres van al cruce. Esa zona es la intersección, ', A, ' ∩ ', B, '.'] },
        { estado: { corte: 2 }, texto: ['De los 12 de A, 5 ya están en el cruce: quedan 7 solo en A. De los 9 de B quedan 4 solo en B.'], ecuacion: ['12 − 5 = 7', SEP, '9 − 5 = 4'] },
        { estado: { corte: 2, sombra: ['10', '11', '01'] }, texto: ['La unión, ', A, ' ∪ ', B, ', junta a todos los que están en A, en B o en los dos, sin repetir a nadie.'], ecuacion: ['7 + 5 + 4 = 16'] },
        { estado: { corte: 2, sombra: ['10', '11', '01'] }, texto: 'Sale lo mismo si se suman los dos talleres y se resta una vez el cruce, que se contó dos veces.', ecuacion: ['n(', A, ' ∪ ', B, ') = 12 + 9 − 5 = 16'] },
        { estado: { corte: 2, sombra: ['10'] }, texto: ['Los 7 de la izquierda forman la diferencia ', A, ' − ', B, ': están en A y no en B. Y los que no están en A, dentro del universo, forman su complemento, ', A, '′.'] },
        { estado: { corte: 2, final: true }, texto: 'Con tres conjuntos se llena igual, desde el centro: primero los que están en los tres; después, cada cruce de dos sin ellos; al final, lo que queda de cada aro.' },
      ],
    },
    regla: {
      // Texto plano: app/teoria.js lo pinta con esc() (con letras de color salía «[object Object]», lector en frío 10 dic).
      texto: 'La unión A ∪ B junta los elementos de A y los de B. La intersección A ∩ B, los que están en los dos. La diferencia A − B, los de A que no están en B. El complemento A′, los de U que no están en A. Al contar la unión, el cruce se resta una vez.',
      ecuacion: ['n(', A, `${NB}∪${NB}`, B, ') = n(', A, ') + n(', B, ') − n(', A, `${NB}∩${NB}`, B, ')', SEP, '12 + 9 − 5 = 16'],
      condicion: 'A y B son conjuntos de un mismo universo U, y cada elemento se cuenta una sola vez. Con tres conjuntos, las zonas se llenan desde el centro.',
      voz: 'El cruce se cuenta una sola vez.',
      dibujo: { pieza: 'alg-venn', datos: venn2({ '11': { t: '5' }, '10': { t: '7' }, '01': { t: '4' } }, { alt: 'Diagrama de dos conjuntos, A y B: 7 solo en A, 5 en el cruce y 4 solo en B; la unión tiene 16' }), estado: { sombra: ['10', '11', '01'] } },
    },
    mundo: MUNDO_3,
    resuelve: { generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { voz: 'Ubica cada elemento en su zona.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: subconjuntos y conjunto potencia (las cremas del carrito de salchipapas) ----------
  // Objeto: el carrito de salchipapas con sus cremas; cada pedido lleva cada crema o no la lleva. Cambia: cuántas cremas
  // hay en el carrito (1, 2 o 3). · Permanece: los pedidos que ya estaban. · Progresa: la lista de pedidos distintos (2, 4,
  // 8). · Se reserva: la cuarta crema (la predicción: 16). · Debe verse: cada crema duplica la lista; ∅ y el de todas cuentan.
  // Errores: LGC-PER (pertenencia e inclusión como lo mismo) · LGC-TRA (abre los conjuntos de adentro) · LGC-VAC (toma ∅ por
  // elemento) · LGC-SUB (deja fuera a ∅ o al mismo conjunto) —los cuatro documentados: Zazkis y Gunn 1997— · LGC-DUP (cuenta
  // un elemento repetido) · LGC-DOB (no descuenta el cruce) · TAL-SUMA-UNO, TAL-SUMA-N y TAL-POR-N (la lista crece sumando 1,
  // sumando n o multiplicando por n) · TAL-2N (2 · n) · TAL-CUADRADO (n²) · TAL-PROPIO (cuenta al mismo conjunto) ·
  // TAL-POT-SUMA y TAL-POT-FORMULA (opera con los cardinales de las potencias) · TAL-PIDE-OTRA. Hipótesis.
  const CREMAS = [['m', 'mayonesa'], ['k', 'kétchup'], ['t', 'tártara'], ['g', 'golf']];
  // Subconjuntos de las n primeras cremas, en el orden en que aparecen: los de antes y, después, cada uno con la nueva.
  const pedidos = n => { let l = [[]]; for (let k = 0; k < n; k++) l = [...l, ...l.map(s => [...s, CREMAS[k][0]])]; return l; };
  const ped = s => (s.length ? `{${s.join(', ')}}` : '∅');
  const botellas = (n, total) => CREMAS.slice(0, total).map(([l, nombre], k) => ({ tipo: 'botella', t: nombre, numero: l, on: k < n }));
  const carrito = (n, o = {}) => LOG(Object.assign({ escena: 'cremas', fichas: botellas(n, o.total || 3), columnas: o.total || 3,
    lista: { titulo: o.titulo || 'Pedidos distintos', columnas: 3, filas: o.filas || 3, items: o.items || pedidos(n).map(ped) } }, o.nota ? { nota: o.nota } : {}), o.estado || {});
  const DOS = (e) => 2 ** e;

  // «¿Cuántos subconjuntos tiene A?» (un paso; a veces con un elemento repetido).
  function casoCuantos(r) {
    const k = r.ent(3, 5), base = r.mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
    const rep = r() < 0.55 ? r.mezclar(base).slice(0, r.ent(1, 2)) : [];
    const escritos = r.mezclar([...base, ...rep]), largo = escritos.length;
    const c = DOS(k);
    return {
      pregunta: ['¿Cuántos subconjuntos tiene ', A, ` = {${escritos.join(', ')}}?`],
      datos: [DD.nPot, DD.nA, 'En un conjunto, un elemento escrito dos veces es un solo elemento'],
      opciones: distintas([
        { id: 'c', texto: f(c), correcta: true },
        ...(rep.length ? [{ id: 'dup', texto: f(DOS(largo)), error: 'LGC-DUP', siFuera: `Bien elevar 2 al número de elementos. Pero ${lista(rep.slice().sort((x, y) => x - y).map(f))} ${rep.length === 1 ? 'está escrito' : 'están escritos'} dos veces: A tiene ${f(k)} elementos, no ${f(largo)}. Con ${f(largo)} sale ${f(DOS(largo))}.` }] : []),
        { id: '2n', texto: f(2 * k), error: 'TAL-2N', siFuera: `Bien contar ${f(k)} elementos y dos decisiones por cada uno. Pero las decisiones se multiplican, no se suman: 2 · ${f(k)} = ${f(2 * k)} se queda corto.` },
        { id: 'n2', texto: f(k * k), error: 'TAL-CUADRADO', siFuera: `Bien usar una potencia. Pero la base es el 2 y el exponente, el número de elementos: calculaste ${f(k)}² = ${f(k * k)}.` },
        { id: 'sv', texto: f(c - 1), error: 'LGC-SUB', siFuera: `Bien elevar 2 a ${f(k)}. Pero el conjunto vacío también es un subconjunto: quitándolo sale ${f(c - 1)}.` },
        { id: 'sv2', texto: f(c - 2), error: 'LGC-SUB', siFuera: `Bien elevar 2 a ${f(k)}. Pero el vacío y el mismo A también son subconjuntos: quitándolos sale ${f(c - 2)}.` },
      ]),
      solucion: { texto: `A tiene ${f(k)} elementos distintos. Cada uno entra o no entra en un subconjunto.`, ecuacion: [pot(2, k), ` = ${f(c)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos subconjuntos tiene A, contando el vacío y el mismo A.' },
        { tipo: 'datos', texto: rep.length ? `En la lista hay ${f(largo)} números, pero ${lista(rep.slice().sort((x, y) => x - y).map(f))} ${rep.length === 1 ? 'se repite' : 'se repiten'}: A tiene ${f(k)} elementos distintos.` : `A tiene ${f(k)} elementos, todos distintos.` },
        { tipo: 'regla', texto: 'Un conjunto con n(A) elementos tiene 2 elevado a n(A) subconjuntos: por cada elemento hay dos decisiones, entra o no entra.' },
        { tipo: 'cuentas', texto: `El 2 se multiplica ${f(k)} veces:`, ecuacion: [pot(2, k), ` = ${f(c)}`] },
        { tipo: 'sentido', texto: `Entre esos ${f(c)} están el conjunto vacío, que no toma ninguno, y el mismo A, que los toma todos.` },
      ],
      respuesta: [MR(`${f(c)} subconjuntos`)],
      _v: { tipo: 'cuantos', escritos, correcta: c },
    };
  }
  // «¿Cuántos subconjuntos propios…?» (dos pasos): primero se cuenta n(A).
  const DESCRITOS = [
    { desc: 'los divisores positivos de 12', el: ['1', '2', '3', '4', '6', '12'], otro: 4, porque: 'Bien buscar los divisores de 12. Pero 1 y 12 también lo son: sin ellos quedan solo 4 elementos' },
    { desc: 'los divisores positivos de 10', el: ['1', '2', '5', '10'], otro: 2, porque: 'Bien buscar los divisores de 10. Pero 1 y 10 también lo son: sin ellos quedan solo 2 elementos' },
    { desc: 'los divisores positivos de 16', el: ['1', '2', '4', '8', '16'], otro: 3, porque: 'Bien buscar los divisores de 16. Pero 1 y 16 también lo son: sin ellos quedan solo 3 elementos' },
    { desc: 'las letras de la palabra «papaya»', el: ['p', 'a', 'y'], otro: 6, porque: 'Bien contar las letras. Pero las repetidas son un solo elemento: «papaya» tiene 6 letras y solo 3 distintas' },
    { desc: 'las letras de la palabra «cocona»', el: ['c', 'o', 'n', 'a'], otro: 6, porque: 'Bien contar las letras. Pero las repetidas son un solo elemento: «cocona» tiene 6 letras y solo 4 distintas' },
    { desc: 'las letras de la palabra «lúcuma»', el: ['l', 'ú', 'c', 'u', 'm', 'a'], otro: 5, porque: 'Bien contar las letras. Pero la u con tilde y la u sin tilde se escribieron distinto: aquí se cuentan 6' , sinDup: true },
    { desc: 'los números primos menores que 12', el: ['2', '3', '5', '7', '11'], otro: 6, porque: 'Bien buscar los primos. Pero el 1 no es primo: con él se cuentan 6 elementos' },
    { desc: 'los múltiplos de 3 mayores que 1 y menores que 16', el: ['3', '6', '9', '12', '15'], otro: 4, porque: 'Bien buscar los múltiplos de 3. Pero 15 es menor que 16 y también entra: sin él quedan 4' },
  ].filter(d => !d.sinDup);
  function casoPropios(r) {
    const D = r.uno(DESCRITOS), k = D.el.length, todo = DOS(k);
    const pide = r.uno(['propios', 'noVacios', 'ambos']);
    const que = pide === 'propios' ? 'subconjuntos propios' : pide === 'noVacios' ? 'subconjuntos con al menos un elemento' : 'subconjuntos propios con al menos un elemento';
    const quita = pide === 'ambos' ? 2 : 1, corr = todo - quita, otroTodo = DOS(D.otro);
    const fuera = pide === 'propios' ? 'el mismo A' : pide === 'noVacios' ? 'el conjunto vacío' : 'el conjunto vacío y el mismo A';
    return {
      pregunta: [A, ` es el conjunto de ${D.desc}. ¿Cuántos ${que} tiene `, A, '?'],
      datos: [DD.nPot, DD.propio, 'El conjunto vacío, ∅, no tiene elementos'],
      opciones: distintas([
        { id: 'c', texto: f(corr), correcta: true },
        { id: 'todo', texto: f(todo), error: 'TAL-PROPIO', siFuera: `Bien: ${potTxt(2, k)} = ${f(todo)} son todos los subconjuntos. Pero entre ellos está ${fuera}, que aquí no se ${quita === 1 ? 'cuenta' : 'cuentan'}.` },
        { id: 'otra', texto: f(todo - (quita === 1 ? 2 : 1)), error: 'LGC-SUB', siFuera: `Bien partir de los ${f(todo)} subconjuntos. Pero aquí ${quita === 1 ? 'se quita uno solo' : 'se quitan dos'}: ${fuera}. Quitando ${quita === 1 ? 'dos' : 'uno'} sale ${f(todo - (quita === 1 ? 2 : 1))}.` },
        { id: 'cont', texto: f(otroTodo - quita), error: 'LGC-DUP', siFuera: `${D.porque}. Con ${f(D.otro)} sale ${f(otroTodo - quita)}.` },
        { id: '2n', texto: f(2 * k - quita), error: 'TAL-2N', siFuera: `Bien contar ${f(k)} elementos. Pero los subconjuntos son 2 elevado a ${f(k)}, no 2 · ${f(k)}: con esa cuenta sale ${f(2 * k - quita)}.` },
      ]),
      solucion: { texto: `A = {${D.el.join(', ')}} tiene ${f(k)} elementos. De todos sus subconjuntos se quita ${fuera}.`, ecuacion: [pot(2, k), ` − ${quita} = ${f(todo)} − ${quita} = ${f(corr)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántos ${que} tiene A.` },
        { tipo: 'datos', texto: [`Se escribe el conjunto: `, A, ` = {${D.el.join(', ')}}. Tiene ${f(k)} elementos.`] },
        { tipo: 'regla', texto: 'Un conjunto con n(A) elementos tiene 2 elevado a n(A) subconjuntos. Son propios todos menos el mismo A; tienen al menos un elemento todos menos el vacío.' },
        { tipo: 'cuentas', texto: 'Todos los subconjuntos:', ecuacion: [pot(2, k), ` = ${f(todo)}`] },
        { tipo: 'cuentas', texto: `Se ${quita === 1 ? 'quita' : 'quitan'} ${fuera}:`, ecuacion: [`${f(todo)} − ${quita} = ${f(corr)}`] },
      ],
      respuesta: [MR(f(corr))],
      _v: { tipo: 'propios', el: D.el, pide, correcta: corr },
    };
  }
  // «n[P(A)] = 32, n[P(B)] = 8…» (de examen): de las potencias a los conjuntos, la unión y otra vez la potencia.
  function casoUnionPot(r) {
    const a = r.ent(3, 5), b = r.ent(2, 4), c = r.ent(0, Math.min(a, b) - 1), u = a + b - c;
    if (a === b) return null;
    const corr = DOS(u), comun = c === 0 ? ['A y B no tienen elementos comunes'] : null;
    const base = c === 0 ? ['Si n[P(', A, `)] = ${f(DOS(a))} y n[P(`, B, `)] = ${f(DOS(b))}, y `, A, ' y ', B, ' no tienen elementos comunes, ¿cuántos elementos tiene P(', A, ' ∪ ', B, ')?']
      : ['Si n[P(', A, `)] = ${f(DOS(a))}, n[P(`, B, `)] = ${f(DOS(b))} y n(`, A, ' ∩ ', B, `) = ${f(c)}, ¿cuántos elementos tiene P(`, A, ' ∪ ', B, ')?'];
    return {
      pregunta: base,
      datos: [DD.nPot, DD.nUnion],
      opciones: distintas([
        { id: 'c', texto: f(corr), correcta: true },
        { id: 'suma', texto: f(DOS(a) + DOS(b)), error: 'TAL-POT-SUMA', siFuera: `Bien juntar los dos conjuntos. Pero los subconjuntos no se suman: sumaste ${f(DOS(a))} + ${f(DOS(b))} = ${f(DOS(a) + DOS(b))}. Primero hay que hallar n(A ∪ B).` },
        ...(c > 0 ? [{ id: 'dob', texto: f(DOS(a + b)), error: 'LGC-DOB', siFuera: `Bien hallar n(A) = ${f(a)} y n(B) = ${f(b)}. Pero ${c === 1 ? 'el elemento común se cuenta' : `los ${f(c)} elementos comunes se cuentan`} una vez: con ${f(a + b)} elementos sale ${f(DOS(a + b))}.` },
          { id: 'formula', texto: f(DOS(a) + DOS(b) - DOS(c)), error: 'TAL-POT-FORMULA', siFuera: `Bien recordar que el cruce se resta. Pero esa cuenta vale para los elementos, no para los subconjuntos: así sale ${f(DOS(a) + DOS(b) - DOS(c))}.` }] : []),
        { id: 'n', texto: f(u), error: 'TAL-PIDE-OTRA', siFuera: `Bien: n(A ∪ B) = ${f(u)}. Pero piden cuántos elementos tiene su conjunto potencia: falta elevar 2 a ${f(u)}.` },
        { id: '2n', texto: f(2 * u), error: 'TAL-2N', siFuera: `Bien: n(A ∪ B) = ${f(u)}. Pero su potencia tiene 2 elevado a ${f(u)} elementos, no 2 · ${f(u)} = ${f(2 * u)}.` },
      ]),
      solucion: { texto: 'De cada potencia sale el número de elementos; después, la unión y su potencia.', ecuacion: [`${f(DOS(a))} = `, pot(2, a), SEP, `${f(DOS(b))} = `, pot(2, b), SEP, `${f(a)} + ${f(b)} − ${f(c)} = ${f(u)}`, SEP, pot(2, u), ` = ${f(corr)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos elementos tiene el conjunto potencia de A ∪ B, o sea, cuántos subconjuntos tiene A ∪ B.' },
        { tipo: 'regla', texto: 'El conjunto potencia de un conjunto con n elementos tiene 2 elevado a n elementos. Y al contar una unión, los elementos comunes se restan una vez.' },
        { tipo: 'cuentas', texto: 'Se escribe cada dato como potencia de 2 para leer cuántos elementos tiene cada conjunto:', ecuacion: [`${f(DOS(a))} = `, pot(2, a), `: n(A) = ${f(a)}`, SEP, `${f(DOS(b))} = `, pot(2, b), `: n(B) = ${f(b)}`] },
        { tipo: 'cuentas', texto: c === 0 ? 'Sin elementos comunes, la unión tiene todos los de A y todos los de B:' : 'La unión, sin contar dos veces los comunes:', ecuacion: [`${f(a)} + ${f(b)} − ${f(c)} = ${f(u)}`] },
        { tipo: 'cuentas', texto: 'Y su potencia:', ecuacion: [pot(2, u), ` = ${f(corr)}`] },
      ],
      respuesta: ['n[P(', A, ' ∪ ', B, ')] = ', MR(f(corr))],
      _v: { tipo: 'unionPot', a, b, c, correcta: corr },
    };
  }
  // «{2} ∈ A, {2} ⊂ A…» (de examen): un conjunto que tiene conjuntos como elementos.
  function casoAfirma(r) {
    const [a, b, z] = r.mezclar([1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
    const par = [b, z].sort((x, y) => x - y);
    const Atxt = `{${a}, ${b}, {${a}}, {${par.join(', ')}}}`;
    // Cada afirmación: texto, valor, y el error que la da vuelta (con lo que ese error piensa bien).
    const s1 = r.uno([
      { t: `{${par.join(', ')}} ⊂ A`, v: false, error: 'LGC-PER', mal: `Bien: {${par.join(', ')}} está escrito en A, es un elemento. Pero para ser subconjunto, ${f(z)} tendría que ser elemento de A, y no lo es`, porque: `${f(z)} no es elemento de A` },
      { t: `{${b}} ∈ A`, v: false, error: 'LGC-PER', mal: `Bien: ${f(b)} ∈ A, así que {${b}} ⊂ A. Pero {${b}} no figura como elemento: A tiene a {${a}}, no a {${b}}`, porque: `{${b}} no es uno de los cuatro elementos de A` },
    ]);
    const s2 = r.uno([
      { t: `${z} ∈ A`, v: false, error: 'LGC-TRA', mal: `Bien: ${f(z)} está dentro de {${par.join(', ')}}, que es elemento de A. Pero eso no lo hace elemento de A: los elementos de A son cuatro, y ${f(z)} no es ninguno`, porque: `${f(z)} solo está dentro de {${par.join(', ')}}` },
      { t: `{${z}} ⊂ A`, v: false, error: 'LGC-TRA', mal: `Bien: ${f(z)} aparece dentro de {${par.join(', ')}}. Pero {${z}} ⊂ A pide que ${f(z)} sea elemento de A, y no lo es`, porque: `${f(z)} no es elemento de A` },
    ]);
    const s3 = r.uno([
      { t: '∅ ⊂ A', v: true, error: 'LGC-SUB', mal: 'Bien notar que ∅ no está escrito en A. Pero ser subconjunto no pide estar escrito: el vacío es subconjunto de todo conjunto', porque: 'el vacío es subconjunto de todo conjunto' },
      { t: '∅ ∈ A', v: false, error: 'LGC-VAC', mal: 'Bien: ∅ ⊂ A vale siempre. Pero ∅ ∈ A pide que el vacío figure como elemento de A, y no figura', porque: '∅ no figura entre los elementos de A' },
    ]);
    const orden = r.mezclar([s1, s2, s3]);
    const cad = (vuelta) => orden.map(s => VF(s === vuelta ? !s.v : s.v)).join('');
    return {
      pregunta: ['Sea ', A, ` = ${Atxt}. ¿Qué valores de verdad tienen, en ese orden, ${orden[0].t.replace(/ A$/, ' ')}`, A, `, ${orden[1].t.replace(/ A$/, ' ')}`, A, ` y ${orden[2].t.replace(/ A$/, ' ')}`, A, '?'],
      datos: [DD.pert, DD.sub],
      opciones: distintas([
        { id: 'c', texto: cad(null), correcta: true },
        ...orden.map((s, k) => ({ id: `m${k}`, texto: cad(s), error: s.error, siFuera: `${s.mal}. Así, ${s.t} es ${VF(s.v)}.` })),
      ]),
      solucion: { texto: `A tiene cuatro elementos: ${f(a)}, ${f(b)}, {${a}} y {${par.join(', ')}}. ${mayus(orden[0].porque)}; ${orden[1].porque}; ${orden[2].porque}.`, ecuacion: orden.map(s => `${s.t}: ${VF(s.v)}`).reduce((x, y) => (x.length ? [...x, SEP, y] : [y]), []) },
      pasos: [
        { tipo: 'pide', texto: 'Piden decir si cada una de las tres afirmaciones es verdadera o falsa.' },
        { tipo: 'datos', texto: [A, ` tiene cuatro elementos: ${f(a)}, ${f(b)}, {${a}} y {${par.join(', ')}}. Dos de ellos son conjuntos.`] },
        { tipo: 'regla', texto: '∈ pregunta si algo es uno de esos cuatro elementos. ⊂ pregunta si todos los elementos de un conjunto están entre esos cuatro.' },
        { tipo: 'aplica', texto: `${orden[0].t} es ${VF(orden[0].v)}: ${orden[0].porque}.` },
        { tipo: 'aplica', texto: `${orden[1].t} es ${VF(orden[1].v)}: ${orden[1].porque}.` },
        { tipo: 'aplica', texto: `${orden[2].t} es ${VF(orden[2].v)}: ${orden[2].porque}.` },
      ],
      respuesta: [MR(cad(null))],
      _v: { tipo: 'afirma', a, b, z, afirmaciones: orden.map(s => s.t), correcta: cad(null) },
    };
  }
  const TIPOS4 = [casoCuantos, casoPropios, casoUnionPot, casoAfirma];

  // Ejemplos de la idea 4. Cuentas rehechas aparte (cuentas-ejemplos.js: los subconjuntos se listan uno por uno y se
  // cuentan). Correctas de nivel 3 en E, D, B, C, A.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'Listar los subconjuntos',
      enunciado: ['Escribe todos los subconjuntos de ', A, ' = {2, 5}. ¿Cuántos son?'], datos: [DD.sub],
      solucion: [{ texto: 'Sin elementos, con uno y con los dos:', ecuacion: ['∅', SEP, '{2}', SEP, '{5}', SEP, '{2, 5}'] }],
      respuesta: [MR('4 subconjuntos')] },
    { nivel: 1, titulo: 'Contar sin listar',
      enunciado: ['¿Cuántos subconjuntos tiene ', A, ' = {1, 3, 5}?'], datos: [DD.nPot],
      solucion: [{ texto: 'A tiene 3 elementos, y cada uno entra o no entra:', ecuacion: [pot(2, 3), ' = 8'] }],
      respuesta: [MR('8 subconjuntos')] },
    { nivel: 1, titulo: '¿Es subconjunto?',
      enunciado: ['¿Es {2, 7} un subconjunto de ', A, ' = {1, 2, 3, 5}?'], datos: [DD.sub],
      solucion: [{ texto: 'El 2 está en A, pero el 7 no. Con un solo elemento que falte, ya no es subconjunto.' }],
      respuesta: [MR('No: 7 ∉ A')] },
    { nivel: 1, titulo: 'Un elemento repetido',
      enunciado: ['¿Cuántos subconjuntos tiene ', A, ' = {3, 3, 7}?'], datos: [DD.nPot, 'En un conjunto, un elemento escrito dos veces es un solo elemento'],
      solucion: [{ texto: 'El 3 escrito dos veces es un solo elemento: A = {3, 7} tiene 2 elementos.', ecuacion: [pot(2, 2), ' = 4'] }],
      respuesta: [MR('4 subconjuntos')] },
    { nivel: 1, titulo: 'Subconjuntos de un elemento',
      enunciado: ['¿Cuáles son los subconjuntos de ', A, `${NB}=${NB}{9}?`], datos: [DD.sub],
      solucion: [{ texto: 'El 9 entra o no entra: salen el mismo A y el conjunto vacío.', ecuacion: [pot(2, 1), ' = 2'] }],
      respuesta: [MR('∅ y {9}')] },
    { nivel: 2, titulo: 'Subconjuntos propios',
      enunciado: ['¿Cuántos subconjuntos propios tiene ', A, ' = {1, 2, 3, 4}?'], datos: [DD.nPot, DD.propio],
      solucion: [{ texto: 'Todos los subconjuntos:', ecuacion: [pot(2, 4), ' = 16'] },
        { texto: 'Propios son todos menos el mismo A:', ecuacion: ['16 − 1 = 15'] }],
      respuesta: [MR('15')] },
    { nivel: 2, titulo: 'De la potencia al conjunto',
      enunciado: ['El conjunto potencia de ', A, ' tiene 32 elementos. ¿Cuántos elementos tiene ', A, '?'], datos: [DD.nPot],
      solucion: [{ texto: 'Se busca a qué exponente hay que elevar 2 para llegar a 32:', ecuacion: ['2 · 2 · 2 · 2 · 2 = 32'] },
        { texto: 'El 2 se multiplicó 5 veces.' }],
      respuesta: ['n(', A, ') = ', MR('5')] },
    { nivel: 2, titulo: 'Las letras de una palabra',
      enunciado: [A, ' es el conjunto de las letras de la palabra «papaya». ¿Cuántos subconjuntos tiene?'], datos: [DD.nPot],
      solucion: [{ texto: 'Las letras repetidas son un solo elemento: A = {p, a, y}.' },
        { texto: 'Con 3 elementos:', ecuacion: [pot(2, 3), ' = 8'] }],
      respuesta: [MR('8 subconjuntos')] },
    { nivel: 2, titulo: 'Con al menos una crema',
      enunciado: ['Otro carrito tiene 5 cremas. ¿Cuántos pedidos distintos llevan al menos una crema?'], datos: [DD.nPot, 'Un pedido es un subconjunto del conjunto de cremas'],
      solucion: [{ texto: 'Todos los pedidos posibles:', ecuacion: [pot(2, 5), ' = 32'] },
        { texto: 'Solo uno no lleva ninguna crema, el vacío:', ecuacion: ['32 − 1 = 31'] }],
      respuesta: [MR('31 pedidos')] },
    { nivel: 2, titulo: 'Subconjuntos de dos elementos',
      enunciado: ['¿Cuántos subconjuntos de ', A, ' = {1, 2, 3, 4} tienen exactamente dos elementos?'], datos: [DD.sub, 'El orden no cambia un conjunto: {1, 2} y {2, 1} son el mismo'],
      solucion: [{ texto: 'Se listan con orden, para no repetir: primero los que tienen al 1, después los que faltan con el 2, y así.', ecuacion: ['{1, 2}, {1, 3}, {1, 4}', SEP, '{2, 3}, {2, 4}', SEP, '{3, 4}'] }],
      respuesta: [MR('6')] },
    { nivel: 3, titulo: 'La potencia de una unión',
      enunciado: ['Si n[P(', A, ')] = 16, n[P(', B, ')] = 8 y n(', A, ' ∩ ', B, ') = 2, ¿cuántos elementos tiene P(', A, ' ∪ ', B, ')?'],
      alternativas: ['24', '128', '10', '5', '32'],
      datos: [DD.nPot, DD.nUnion],
      solucion: [
        { texto: 'De cada potencia sale el número de elementos: 16 es 2 elevado a 4 y 8 es 2 elevado a 3. La unión:', ecuacion: ['4 + 3 − 2 = 5'] },
        { texto: 'Y su potencia:', ecuacion: [pot(2, 5), ' = 32'] },
        { texto: '24 suma las potencias, 16 + 8. 128 no descuenta los 2 comunes. 5 es n(A ∪ B), y 10 es su doble.' },
      ],
      respuesta: [MR('32')] },
    { nivel: 3, titulo: 'Pertenece o está incluido',
      enunciado: ['Sea ', A, ' = {1, {2}, {1, 2}}. ¿Qué valores de verdad tienen, en ese orden, {2} ∈ ', A, ', {1} ⊂ ', A, ' y 2 ∈ ', A, '?'],
      alternativas: ['VVV', 'VFF', 'FVV', 'VVF', 'FFV'],
      datos: [DD.pert, DD.sub],
      solucion: [
        { texto: 'A tiene tres elementos: 1, {2} y {1, 2}. Entonces {2} ∈ A es V. Y {1} ⊂ A es V, porque 1 es elemento de A.' },
        { texto: '2 ∈ A es F: el 2 solo está dentro de {2} y de {1, 2}, no es uno de los tres elementos.' },
        { texto: 'VVV y FVV abren los conjuntos de adentro y dan al 2 por elemento. VFF y FFV confunden ∈ con ⊂.' },
      ],
      respuesta: [MR('VVF')] },
    { nivel: 3, titulo: 'Propios y con elementos',
      enunciado: [A, ' tiene 62 subconjuntos propios con al menos un elemento. ¿Cuántos elementos tiene ', A, '?'],
      alternativas: ['5', '6', '31', '7', '64'],
      datos: [DD.nPot, DD.propio],
      solucion: [
        { texto: 'A todos los subconjuntos se les quitó el vacío y el mismo A:', ecuacion: ['62 + 2 = 64'] },
        { texto: 'Y 64 es 2 multiplicado 6 veces: A tiene 6 elementos.' },
        { texto: '64 es el número de subconjuntos, no de elementos. 31 parte 62 en dos, y 5 sale de 31 + 1 = 32 = 2⁵. 7 sale de duplicar 64: 128 = 2⁷.' },
      ],
      respuesta: ['n(', A, ') = ', MR('6')] },
    { nivel: 3, titulo: 'Un elemento más',
      enunciado: ['Al agregarle un elemento nuevo al conjunto ', B, ', su número de subconjuntos aumenta en 16. ¿Cuántos elementos tenía ', B, '?'],
      alternativas: ['16', '5', '4', '8', '3'],
      datos: [DD.nPot],
      solucion: [
        { texto: 'Un elemento nuevo duplica los subconjuntos: el aumento es igual a los que había antes. B tenía 16 subconjuntos.' },
        { texto: '16 es 2 multiplicado 4 veces: B tenía 4 elementos.' },
        { texto: '16 son los subconjuntos, no los elementos. 5 son los elementos después de agregar. 8 parte 16 en dos, y 3 sale de tomar 8 subconjuntos.' },
      ],
      respuesta: [MR('4')] },
    { nivel: 3, titulo: 'El vacío como elemento',
      enunciado: ['¿Cuántos subconjuntos tiene ', A, ' = {∅, 1, {1}}?'],
      alternativas: ['8', '4', '2', '16', '7'],
      datos: [DD.nPot, DD.pert],
      solucion: [
        { texto: 'Aquí ∅ está escrito entre las llaves: es un elemento más. A tiene 3 elementos: ∅, 1 y {1}.', ecuacion: [pot(2, 3), ' = 8'] },
        { texto: '4 no cuenta a ∅ como elemento, y 2 tampoco cuenta a {1}. 16 cuenta un elemento de más. 7 olvida un subconjunto.' },
      ],
      respuesta: [MR('8')] },
  ];

  // «En el mundo» de la idea 4. Un visualizador de siete segmentos tiene 7 segmentos (a–g), cada uno encendido o apagado:
  // 2⁷ = 128 dibujos posibles; las diez cifras usan diez. Fuente: hoja de datos de Texas Instruments SN7447A,
  // «BCD-to-Seven-Segment Decoders/Drivers» (SDLS111, marzo de 1974, revisada en marzo de 1988), que trae la figura
  // «Segment identification and resultant displays» (comprobada su existencia y título con el buscador, 10 dic 2026).
  const MUNDO_4 = {
    hecho: 'Siete rayitas bastan para todos los números',
    parrafos: [
      'Los números del microondas, de la calculadora y del tablero de precios del grifo se forman con siete rayitas de luz, llamadas segmentos. Cada segmento está encendido o apagado, así que cada dibujo posible es un subconjunto de los siete segmentos.',
      ['El 8 enciende los siete segmentos, que forman el conjunto completo, y la pantalla apagada es el conjunto vacío. Los dibujos posibles son tantos como los subconjuntos de esos siete segmentos:', { linea: [pot(2, 7), ' = 128'] }, 'Las diez cifras usan solo diez de ellos; por eso sobran dibujos para algunas letras y signos.'],
    ],
    pregunta: {
      texto: 'Una pantalla más simple tiene solo cinco segmentos. ¿Cuántos dibujos distintos puede mostrar, contando la pantalla apagada?',
      opciones: [
        { id: 'c', texto: '32', correcta: true },
        { id: '2n', texto: '10', error: 'TAL-2N', siFuera: 'Bien contar dos estados por segmento. Pero los estados se multiplican, no se suman: calculaste 2 · 5 = 10.' },
        { id: 'sv', texto: '31', error: 'LGC-SUB', siFuera: 'Bien elevar 2 a 5. Pero la pantalla apagada también cuenta, como el conjunto vacío: quitándola sale 31.' },
      ],
      porque: 'Cada segmento se enciende o no: son los subconjuntos de un conjunto de 5 elementos, 2 elevado a 5, que da 32.',
    },
    fuente: 'Texas Instruments, hoja de datos SN7447A, «BCD-to-Seven-Segment Decoders/Drivers» (SDLS111, 1974, rev. 1988).',
    voz: 'Esto pasa de verdad: cada dibujo es un subconjunto.',
  };

  const N16 = pedidos(4);
  const potenciaIdea = {
    id: 'potencia',
    titulo: 'Subconjuntos y conjunto potencia',
    pregunta: '¿Cuántos grupos distintos se pueden armar con los elementos de un conjunto?',
    temas: ['Conjunto potencia y cardinalidad'],
    pieza: 'alg-logica',
    aprendizaje: 'Un subconjunto se arma decidiendo si cada elemento entra o no; por eso un conjunto de n elementos tiene 2 elevado a n subconjuntos.',
    actividad: 'Agregar cremas al carrito de salchipapas y contar los pedidos distintos.',
    // Lee: el carrito, pedido como subconjunto, el vacío y qué mirar; no dice cuántos pedidos hay (el juego y la Predice).
    lee: {
      tarjetas: [
        { titulo: 'El carrito de salchipapas', texto: 'A la salida del colegio, el carrito de salchipapas ofrece tres cremas: mayonesa, kétchup y tártara. Cada cliente pide su porción con las cremas que quiere: todas, algunas o ninguna.',
          pieza: 'alg-logica', dibujo: LOG({ escena: 'cremas', fichas: botellas(3, 3), columnas: 3 }) },
        { titulo: 'Un pedido es un subconjunto', texto: ['Las cremas forman el conjunto ', A, ', con una letra por crema: m, k y t. Un pedido toma algunas cremas de ', A, ': es un subconjunto de ', A, ', y eso se escribe con el signo ⊂. Todos los elementos del pedido están en ', A, '.'],
          ecuacion: [A, ' = {m, k, t}', SEP, '{m, t} ⊂ ', A] },
        { titulo: 'Sin cremas y con todas', texto: ['Pedir sin cremas también es un pedido: el conjunto que no tiene elementos, o conjunto vacío, que se escribe ∅. Y pedir con todas es el mismo conjunto ', A, '. Los dos cuentan como subconjuntos de ', A, '.'],
          ecuacion: ['∅ ⊂ ', A, SEP, A, ' ⊂ ', A] },
        { titulo: 'Qué mirar al jugar', texto: 'El orden no cambia un pedido: mayonesa y kétchup es lo mismo que kétchup y mayonesa. Empieza con una sola crema en el carrito y agrega las demás una por una. Mira cómo crece la lista de pedidos distintos.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'El carrito empieza con una sola crema, la mayonesa. Agrega las otras y mira la lista de pedidos distintos.',
      mision: {
        texto: 'Agrega cremas hasta tener 8 pedidos distintos.',
        logrado: v => v.n === 3,
        bien: 'Listo: con 3 cremas hay 8 pedidos, contando el vacío y el de las tres.',
      },
      voz: 'Cada pedido lleva cada crema o no la lleva.',
      leyenda: [{ s: '∅', t: 'el pedido sin cremas' }, { s: '{m, k}', t: 'el pedido con mayonesa y kétchup' }],
      controles: [{ id: 'n', etiqueta: 'cremas en el carrito', min: 1, max: 3, paso: 1, inicio: 1, decimales: 0 }],
      dibujo: v => carrito(v.n),
      lectura: v => { const ps = pedidos(v.n); return [`${cuenta(v.n, 'crema', 'cremas')}: ${f(ps.length)} pedidos distintos, ${v.n === 1 ? '∅ y {m}' : `de ∅ a ${ped(ps[ps.length - 1])}`}`]; },
      resumen: { n: 2 },
      minimo: 2,
    },
    predice: {
      pregunta: 'El carrito suma una cuarta crema: la salsa golf, g. Con 3 cremas había 8 pedidos distintos. ¿Cuántos pedidos distintos hay con las 4 cremas?',
      datos: ['Cremas: m, k, t y g', 'El pedido sin cremas, ∅, y el pedido con todas también se cuentan', 'Con 3 cremas: 8 pedidos distintos'],
      voz: '¿Qué pasa con los pedidos de antes?',
      opciones: [
        { id: 'c', texto: '16', correcta: true },
        { id: 'uno', texto: '9', error: 'TAL-SUMA-UNO', siFuera: 'Bien: aparecen pedidos nuevos. Pero no es uno solo: la salsa golf se le puede agregar a cada pedido de antes. Sumaste 8 + 1 = 9.' },
        { id: 'ene', texto: '12', error: 'TAL-SUMA-N', siFuera: 'Bien pensar en las 4 cremas. Pero cada pedido de antes da uno nuevo con golf, no solo cuatro de ellos: sumaste 8 + 4 = 12.' },
        { id: 'por', texto: '24', error: 'TAL-POR-N', siFuera: 'Bien notar que la lista crece multiplicando. Pero se multiplica por 2, con golf o sin golf, no por las 3 cremas de antes: calculaste 8 · 3 = 24.' },
      ],
      dibujo: carrito(4, { total: 4, titulo: 'Pedidos distintos: ¿cuántos?', items: [], filas: 6 }),
      revelar: carrito(4, { total: 4, titulo: 'Pedidos distintos: 16', items: N16.map((s, k) => (k < 8 ? ped(s) : { t: ped(s), color: 'f' })), filas: 6 }),
      coincide: 'Coincide: los 8 pedidos de antes siguen ahí, y cada uno tiene su copia con golf. Son 16.',
      noCoincide: 'Revisemos: los 8 pedidos de antes siguen valiendo, sin golf. A cada uno se le puede agregar golf: 8 más. Son 16.',
    },
    mira: {
      haz: ['Agrega golf a cada pedido', 'Cuenta cuántas veces duplica', 'Ponle nombre al conjunto', 'Pásalo a n(A)'],
      pieza: 'alg-logica',
      datos: carrito(4, { total: 4, items: N16.map((s, k) => (k < 8 ? ped(s) : { t: ped(s), color: 'f', desde: 1 })), filas: 6 }).datos,
      voz: 'Los de antes, y cada uno con la crema nueva.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Los 8 pedidos de antes siguen valiendo: son los que no llevan salsa golf.' },
        { estado: { corte: 1 }, texto: 'A cada uno se le puede agregar golf: salen 8 pedidos nuevos. Con golf o sin golf: la lista se duplica.', ecuacion: ['8 · 2 = 16'] },
        { estado: { corte: 1 }, texto: 'Cada crema duplica la lista, porque cada pedido la lleva o no la lleva. Con 4 cremas, el 2 se multiplica 4 veces.', ecuacion: ['2 · 2 · 2 · 2 = ', pot(2, 4), ' = 16'] },
        { estado: { corte: 1 }, texto: ['El conjunto de todos los subconjuntos de ', A, ' se llama conjunto potencia y se escribe P(', A, '). Sus elementos son conjuntos: el vacío y {m} son elementos de P(', A, ').'], ecuacion: ['∅ ∈ P(', A, ')', SEP, '{m} ∈ P(', A, ')'] },
        { estado: { corte: 1, final: true }, texto: ['Con n(', A, ') elementos, el 2 se multiplica n(', A, ') veces. Los subconjuntos propios son todos menos el mismo ', A, ': uno menos.'], ecuacion: ['n[P(', A, ')] = ', { sup: ['2', ['n(', A, ')']] }] },
      ],
    },
    regla: {
      // Texto plano: app/teoria.js lo pinta con esc() (con letras de color salía «[object Object]», lector en frío 10 dic).
      texto: 'A ⊂ B significa que todo elemento de A está en B. El vacío, ∅, y el mismo conjunto son subconjuntos de cualquier conjunto. El conjunto potencia P(A) reúne todos los subconjuntos de A: si A tiene n(A) elementos, P(A) tiene 2 elevado a n(A). El signo ∈ une un elemento con su conjunto; ⊂ une dos conjuntos.',
      ecuacion: ['n[P(', A, ')] = ', { sup: ['2', ['n(', A, ')']] }, SEP, 'con 3 cremas: ', pot(2, 3), ' = 8'],
      condicion: 'un elemento repetido se cuenta una sola vez y el orden no importa. Subconjuntos propios de A: todos menos el mismo A.',
      voz: 'Cada elemento entra o no entra.',
      dibujo: carrito(3),
    },
    mundo: MUNDO_4,
    resuelve: { generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { voz: 'Cuenta primero los elementos distintos.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: cuantificadores y contraejemplo (los focos del aula) ----------
  // Objeto: los cinco focos del aula y las dos frases que el conserje anota («todos…», «algún…»). Cambia: qué focos están
  // encendidos. · Permanece: las dos frases. · Progresa: cuándo cada frase pasa de verdadera a falsa. · Se reserva: la
  // frase que niega exactamente a un «todos» (la predicción, con alumnos y notas, no con focos). · Debe verse: un solo
  // caso tumba un «todos»; un «algún» solo cae cuando no queda ninguno.
  // Errores: LGC-CUAN (niega «todos» con «ninguno», o al revés) · TAL-NIEGA-CUANT (cambia el cuantificador y no niega lo
  // que se dice) · TAL-NIEGA-MAL (niega lo que se dice y no cambia el cuantificador) · TAL-UNO-SOLO («alguno» como
  // «exactamente uno») · TAL-CASI-TODOS (da por verdadero un «todos» con un solo contraejemplo) · TAL-EXISTE-SIN-CASO ·
  // TAL-TODOS-PARA-NEGAR (cree que negar un «todos» pide revisarlos todos) · LGC-CONV, LGC-INAC y TAL-LEE-AL-REVES al elegir
  // el contraejemplo de un condicional. Hipótesis, salvo LGC-CONV y LGC-INAC.
  const FOCOS = ['f1', 'f2', 'f3', 'f4', 'f5'];
  const encendidos = v => FOCOS.filter(k => v[k] === 'on').length;
  const focos = (on, o = {}) => LOG(Object.assign({ escena: 'focos', columnas: 5, fichas: on.map((x, k) => Object.assign({ tipo: 'foco', t: String(k + 1), on: x }, o.toques ? { toque: FOCOS[k] } : {}, o.marcos && o.marcos[k] ? { marco: o.marcos[k] } : {})) },
    o.nota ? { nota: o.nota, notas: o.notas || o.nota.length } : {}), o.estado || {});

  // Condiciones sobre un número x (con su texto) y conjuntos chicos para probarlas.
  function condicionX(r) {
    const k = r.ent(0, 6);
    if (k === 0) { const a = r.ent(1, 4), b = r.ent(4, 9); return { t: `x + ${a} < ${b}`, f: x => x + a < b }; }
    if (k === 1) { const c = r.uno([0, 1, 3, 4, 8]); return { t: `x² > ${c}`, f: x => x * x > c }; }
    if (k === 2) { const c = r.uno([2, 4, 6]); return { t: `2x > ${c}`, f: x => 2 * x > c }; }
    if (k === 3) return r.uno([{ t: 'x² > x', f: x => x * x > x }, { t: 'x² ≥ x', f: x => x * x >= x }]);
    if (k === 4) return r.uno([{ t: 'x es par', f: x => x % 2 === 0 }, { t: 'x es impar', f: x => Math.abs(x % 2) === 1 }]);
    if (k === 5) { const c = r.ent(0, 5); return r.uno([{ t: `x > ${c}`, f: x => x > c }, { t: `x < ${c}`, f: x => x < c }]); }
    const c = r.uno([1, 4, 9]); return { t: `x² = ${c}`, f: x => x * x === c };
  }
  const DOMINIOS = [[1, 2, 3, 4], [0, 1, 2, 3], [-1, 0, 1, 2], [2, 3, 5, 7], [1, 3, 5, 7], [-2, -1, 1, 2], [2, 4, 6, 8], [0, 2, 3, 5]];
  const conj = D => `{${D.map(x => f(x)).join(', ')}}`;
  // Busca una condición que cumpla lo pedido sobre D (cuántos elementos la cumplen).
  function busca(r, D, vale, usadas) {
    for (let i = 0; i < 200; i++) { const c = condicionX(r), n = D.filter(c.f).length; if (vale(n) && !usadas.includes(c.t)) { usadas.push(c.t); return Object.assign(c, { n, si: D.filter(c.f), no: D.filter(x => !c.f(x)) }); } }
    return null;
  }
  // «¿Cuál es verdadera?» (un paso): cuatro proposiciones con ∀ y ∃ sobre un conjunto chico.
  function casoValorCuant(r) {
    const D = r.uno(DOMINIOS), usadas = [], N = D.length;
    const conExiste = r() < 0.5;
    const c = conExiste ? busca(r, D, n => n >= 1 && n <= 2, usadas) : busca(r, D, n => n === N, usadas);
    const d1 = busca(r, D, n => n === N - 1, usadas), d2 = busca(r, D, n => n === 0, usadas), d3 = busca(r, D, n => n === N - 1 || n === N - 2, usadas);
    if (!c || !d1 || !d2 || !d3) return null;
    const cTxt = `${conExiste ? '∃' : '∀'}x ∈ A: ${c.t}`;
    return {
      pregunta: ['Sea ', A, ` = ${conj(D)}. ¿Cuál de estas proposiciones es verdadera?`],
      datos: [DD.todo, DD.existe],
      opciones: distintas([
        { id: 'c', texto: cTxt, correcta: true },
        { id: 'casi', texto: `∀x ∈ A: ${d1.t}`, error: 'TAL-CASI-TODOS', siFuera: `Bien: casi todos los elementos cumplen. Pero ${f(d1.no[0])} no cumple ${d1.t}, y con un solo contraejemplo el «para todo» es falso.` },
        { id: 'sin', texto: `∃x ∈ A: ${d2.t}`, error: 'TAL-EXISTE-SIN-CASO', siFuera: `Bien buscar un caso. Pero ningún elemento de A cumple ${d2.t}: sin un caso que mostrar, el «existe» es falso.` },
        { id: 'casi2', texto: `∀x ∈ A: ${d3.t}`, error: 'TAL-CASI-TODOS', siFuera: `Bien revisar los elementos. Pero ${f(d3.no[0])} no cumple ${d3.t}: el «para todo» pide que cumplan todos, sin dejar ninguno.` },
      ]),
      solucion: { texto: conExiste ? `Para un «existe» basta un caso: ${f(c.si[0])} cumple ${c.t}.` : `Los ${f(N)} elementos cumplen ${c.t}: el «para todo» es verdadero.` },
      pasos: [
        { tipo: 'pide', texto: 'Piden la única proposición verdadera de las cuatro.' },
        { tipo: 'regla', texto: 'Un «para todo» (∀) es verdadero si cumplen todos los elementos; con un contraejemplo, es falso. Un «existe» (∃) es verdadero si cumple al menos uno.' },
        { tipo: 'aplica', texto: conExiste ? `En ${cTxt} basta un caso, y lo hay: ${f(c.si[0])} cumple ${c.t}.` : `En ${cTxt} se revisan los ${f(N)} elementos, y todos cumplen ${c.t}.` },
        { tipo: 'sentido', texto: `Las otras fallan. Por ejemplo, en ∀x ∈ A: ${d1.t}, el elemento ${f(d1.no[0])} no cumple.` },
      ],
      respuesta: [MR(cTxt)],
      _v: { tipo: 'valorCuant', D, opciones: [cTxt, `∀x ∈ A: ${d1.t}`, `∃x ∈ A: ${d2.t}`, `∀x ∈ A: ${d3.t}`], correcta: cTxt },
    };
  }
  // «¿Cuál es la negación?» (dos pasos): cambia el cuantificador y se niega lo que se dice.
  const CUANT = [
    { todos: 'Todos los focos del pasillo encienden', alguno: 'Al menos un foco del pasillo enciende', ninguno: 'Ningún foco del pasillo enciende', algunoNo: 'Al menos un foco del pasillo no enciende', unoNo: 'Exactamente un foco del pasillo no enciende' },
    { todos: 'Todos los alumnos del salón trajeron su cuaderno', alguno: 'Al menos un alumno del salón trajo su cuaderno', ninguno: 'Ningún alumno del salón trajo su cuaderno', algunoNo: 'Al menos un alumno del salón no trajo su cuaderno', unoNo: 'Exactamente un alumno del salón no trajo su cuaderno' },
    { todos: 'Todas las combis de la ruta pasan por la plaza', alguno: 'Al menos una combi de la ruta pasa por la plaza', ninguno: 'Ninguna combi de la ruta pasa por la plaza', algunoNo: 'Al menos una combi de la ruta no pasa por la plaza', unoNo: 'Exactamente una combi de la ruta no pasa por la plaza' },
    { todos: 'Todos los números de la lista son pares', alguno: 'Al menos un número de la lista es par', ninguno: 'Ningún número de la lista es par', algunoNo: 'Al menos un número de la lista no es par', unoNo: 'Exactamente un número de la lista no es par' },
    { todos: 'Todas las tiendas de la cuadra abren el domingo', alguno: 'Al menos una tienda de la cuadra abre el domingo', ninguno: 'Ninguna tienda de la cuadra abre el domingo', algunoNo: 'Al menos una tienda de la cuadra no abre el domingo', unoNo: 'Exactamente una tienda de la cuadra no abre el domingo' },
    { todos: 'Todos los jugadores del equipo anotaron', alguno: 'Al menos un jugador del equipo anotó', ninguno: 'Ningún jugador del equipo anotó', algunoNo: 'Al menos un jugador del equipo no anotó', unoNo: 'Exactamente un jugador del equipo no anotó' },
  ];
  const NEG_CUANT = { todos: 'algunoNo', alguno: 'ninguno', ninguno: 'alguno', algunoNo: 'todos' };
  // Por qué cada forma no es la negación de la original: [código, explicación].
  const MAL_CUANT = {
    todos: {
      ninguno: ['LGC-CUAN', 'Bien: si ninguno cumple, la frase es falsa. Pero también es falsa si falla uno solo y los demás cumplen: la negación tiene que cubrir ese caso.'],
      alguno: ['TAL-NIEGA-CUANT', 'Bien cambiar «todos» por «al menos uno». Pero falta negar lo que se dice de ellos: si todos cumplen, la frase y esta opción son verdaderas a la vez.'],
      unoNo: ['TAL-UNO-SOLO', 'Bien: con uno que falle, la frase ya es falsa. Pero también lo es si fallan dos o más, y «exactamente uno» deja fuera esos casos.'],
    },
    alguno: {
      algunoNo: ['TAL-NIEGA-MAL', 'Bien negar lo que se dice. Pero el cuantificador también cambia: si unos cumplen y otros no, la frase y esta opción son verdaderas a la vez.'],
      todos: ['TAL-NIEGA-CUANT', 'Bien cambiar el cuantificador. Pero falta negar lo que se dice: si todos cumplen, la frase y esta opción son verdaderas a la vez.'],
      unoNo: ['TAL-UNO-SOLO', 'Bien negar lo que se dice. Pero «al menos uno» solo es falsa cuando no cumple ninguno, no cuando falla exactamente uno.'],
    },
    ninguno: {
      todos: ['LGC-CUAN', 'Bien pensar en lo opuesto. Pero la frase ya es falsa con uno solo que cumpla: no hace falta que cumplan todos.'],
      algunoNo: ['TAL-NIEGA-MAL', 'Bien cambiar el cuantificador. Pero si ninguno cumple, la frase y esta opción son verdaderas a la vez.'],
      unoNo: ['TAL-UNO-SOLO', 'Bien pensar en un caso suelto. Pero la frase es falsa justo cuando al menos uno cumple; que uno no cumpla no dice eso.'],
    },
    algunoNo: {
      ninguno: ['LGC-CUAN', 'Bien cambiar el cuantificador. Pero si ninguno cumple, la frase y esta opción son verdaderas a la vez.'],
      alguno: ['TAL-NIEGA-CUANT', 'Bien quitar el «no». Pero si unos cumplen y otros no, la frase y esta opción son verdaderas a la vez.'],
      unoNo: ['TAL-UNO-SOLO', 'Bien fijarte en los que no cumplen. Pero si exactamente uno no cumple, la frase y esta opción son verdaderas a la vez.'],
    },
  };
  function casoNiegaCuant(r) {
    const C = r.uno(CUANT), forma = r.uno(['todos', 'alguno', 'ninguno', 'algunoNo']), neg = NEG_CUANT[forma];
    const esTodo = forma === 'todos' || forma === 'ninguno';
    return {
      pregunta: [`¿Cuál es la negación de «${C[forma]}»?`],
      datos: [DD.negTodo, DD.negExiste],
      opciones: distintas([
        { id: 'c', texto: C[neg], correcta: true },
        ...Object.keys(MAL_CUANT[forma]).map(k => ({ id: k, texto: C[k], error: MAL_CUANT[forma][k][0], siFuera: MAL_CUANT[forma][k][1] })),
      ]),
      solucion: { texto: `${esTodo ? 'La frase habla de todos: se niega con «al menos uno»' : 'La frase habla de «al menos uno»: se niega con todos'}, y lo que se dice de ellos pasa a lo contrario.` },
      pasos: [
        { tipo: 'pide', texto: 'Piden la frase que es verdadera justo cuando la original es falsa.' },
        { tipo: 'datos', texto: forma === 'ninguno' ? 'La frase dice que ninguno cumple: es lo mismo que «todos no cumplen».' : forma === 'algunoNo' ? 'La frase dice que al menos uno no cumple.' : forma === 'todos' ? 'La frase dice que todos cumplen.' : 'La frase dice que al menos uno cumple.' },
        { tipo: 'regla', texto: 'Al negar, el cuantificador cambia: «todos» pasa a «al menos uno», y «al menos uno», a «todos». Y lo que se dice de ellos se niega.' },
        { tipo: 'aplica', texto: `Queda: «${C[neg]}».` },
        { tipo: 'sentido', texto: esTodo ? 'Un «todos» es falso apenas hay un caso que lo rompe: por eso su negación empieza con «al menos uno».' : 'Un «al menos uno» solo es falso cuando no queda ningún caso: por eso su negación habla de todos.' },
      ],
      respuesta: [MR(`«${C[neg]}»`)],
      _v: { tipo: 'niegaCuant', forma, original: C[forma], correcta: C[neg] },
    };
  }
  // «¿Qué elemento es un contraejemplo?» (dos pasos): cumple la primera parte y no la segunda.
  const HIP = [{ t: 'es múltiplo de 3', f: n => n % 3 === 0 }, { t: 'es par', f: n => n % 2 === 0 }, { t: 'es mayor que 10', f: n => n > 10 }, { t: 'termina en 5', f: n => n % 10 === 5 }, { t: 'es múltiplo de 4', f: n => n % 4 === 0 }];
  const CON = [{ t: 'es impar', f: n => n % 2 === 1 }, { t: 'es múltiplo de 4', f: n => n % 4 === 0 }, { t: 'es menor que 20', f: n => n < 20 }, { t: 'es múltiplo de 6', f: n => n % 6 === 0 }, { t: 'es par', f: n => n % 2 === 0 }, { t: 'es mayor que 6', f: n => n > 6 }, { t: 'es múltiplo de 5', f: n => n % 5 === 0 }];
  function casoContraejemplo(r) {
    const H = r.uno(HIP), Cq = r.uno(CON);
    if (H.t === Cq.t) return null;
    const nums = r.mezclar(Array.from({ length: 29 }, (_, k) => k + 2));
    const de = (h, c) => nums.find(n => H.f(n) === h && Cq.f(n) === c);
    const ce = de(true, false), vv = de(true, true), ff = de(false, false), fv = de(false, true);
    if ([ce, vv, ff, fv].some(x => x === undefined)) return null;
    const D = [ce, vv, ff, fv].sort((x, y) => x - y);
    return {
      pregunta: ['Sea ', A, ` = ${conj(D)}. Afirmación: «Para todo n de `, A, `: si n ${H.t}, entonces n ${Cq.t}». ¿Qué elemento de `, A, ' es un contraejemplo?'],
      datos: [DD.contraej, DD.todo],
      opciones: distintas([
        { id: 'c', texto: f(ce), correcta: true },
        { id: 'vv', texto: f(vv), error: 'TAL-LEE-AL-REVES', siFuera: `Bien: ${f(vv)} ${H.t}, así que la afirmación le toca. Pero también ${Cq.t}: la cumple, no la rompe.` },
        { id: 'ff', texto: f(ff), error: 'LGC-INAC', siFuera: `Bien: ${f(ff)} no ${Cq.t}. Pero tampoco ${H.t}: la afirmación no dice nada de él.` },
        { id: 'fv', texto: f(fv), error: 'LGC-CONV', siFuera: `Bien: ${f(fv)} ${Cq.t}. Pero no ${H.t}: la afirmación va en un solo sentido y a ese número no le pide nada.` },
      ]),
      solucion: { texto: `Un contraejemplo cumple la primera parte y no la segunda: ${f(ce)} ${H.t} y no ${Cq.t}.` },
      pasos: [
        { tipo: 'pide', texto: 'Piden el elemento de A que muestra que la afirmación es falsa.' },
        { tipo: 'regla', texto: 'La afirmación es un condicional para cada n. Un condicional solo falla con la primera parte verdadera y la segunda falsa: eso es un contraejemplo.' },
        { tipo: 'aplica', texto: `Primero, los que cumplen «${H.t}»: ${f(Math.min(ce, vv))} y ${f(Math.max(ce, vv))}. A los otros dos la afirmación no les pide nada.` },
        { tipo: 'aplica', texto: `De esos dos, ${f(vv)} ${Cq.t} y ${f(ce)} no. El contraejemplo es ${f(ce)}.` },
        { tipo: 'sentido', texto: 'Con ese solo caso, el «para todo» ya es falso, aunque los demás elementos cumplan.' },
      ],
      respuesta: [MR(f(ce)), ' es el contraejemplo'],
      _v: { tipo: 'contraejemplo', D, H: H.t, C: Cq.t, correcta: ce },
    };
  }
  // «I, II y III» (de examen): tres proposiciones con cuantificadores sobre el mismo conjunto.
  function casoCadena(r) {
    const D = r.uno(DOMINIOS), usadas = [], N = D.length;
    const c1 = busca(r, D, n => n === N - 1, usadas), c2 = busca(r, D, n => n >= 2 && n < N, usadas);
    const todoV = r() < 0.5, c3 = todoV ? busca(r, D, n => n === N, usadas) : busca(r, D, n => n === 0, usadas);
    if (!c1 || !c2 || !c3) return null;
    const S = r.mezclar([
      { t: `∀x: ${c1.t}`, v: false, k: 1, porque: `${f(c1.no[0])} no cumple ${c1.t}: hay un contraejemplo` },
      { t: `∃x: ${c2.t}`, v: true, k: 2, porque: `${f(c2.si[0])} cumple ${c2.t}: basta ese caso` },
      { t: todoV ? `∀x: ${c3.t}` : `∃x: ${c3.t}`, v: todoV, k: 3, porque: todoV ? `los ${f(N)} elementos cumplen ${c3.t}` : `ningún elemento cumple ${c3.t}` },
    ]);
    const ROM = ['I', 'II', 'III'], rom = k => ROM[S.findIndex(s => s.k === k)];
    const cad = vueltas => S.map(s => VF(vueltas.includes(s.k) ? !s.v : s.v)).join('');
    return {
      pregunta: ['En ', A, ` = ${conj(D)}: I. ${S[0].t}. II. ${S[1].t}. III. ${S[2].t}. ¿Qué valores de verdad tienen I, II y III, en ese orden?`],
      datos: [DD.todo, DD.existe, 'En las tres, x es un elemento de A'],
      opciones: distintas([
        { id: 'c', texto: cad([]), correcta: true },
        { id: 'casi', texto: cad([1]), error: 'TAL-CASI-TODOS', siFuera: `Bien: casi todos los elementos cumplen ${c1.t}. Pero ${f(c1.no[0])} no cumple, y con un contraejemplo basta: ${rom(1)} es F.` },
        { id: 'uno', texto: cad([2]), error: 'TAL-UNO-SOLO', siFuera: `Bien hallar más de un caso para ${rom(2)}. Pero «existe» pide al menos uno, no exactamente uno: con ${f(c2.n)} casos sigue siendo V.` },
        { id: 'dos', texto: cad([1, 2]), error: 'TAL-CASI-TODOS', siFuera: `Bien revisar elemento por elemento. Pero ${rom(1)} tiene un contraejemplo, ${f(c1.no[0])}, y ${rom(2)} tiene al menos un caso, ${f(c2.si[0])}.` },
      ]),
      solucion: { texto: `${mayus(S[0].porque)}. ${mayus(S[1].porque)}. ${mayus(S[2].porque)}.`, ecuacion: S.map((s, k) => `${ROM[k]}: ${VF(s.v)}`).reduce((x, y) => (x.length ? [...x, SEP, y] : [y]), []) },
      pasos: [
        { tipo: 'pide', texto: 'Piden decir si cada proposición es verdadera o falsa, probando con los elementos de A.' },
        { tipo: 'regla', texto: 'Un «para todo» (∀) cae con un solo contraejemplo. Un «existe» (∃) vale con un solo caso, y también si hay más.' },
        { tipo: 'aplica', texto: `I. ${S[0].t}. Es ${VF(S[0].v)}: ${S[0].porque}.` },
        { tipo: 'aplica', texto: `II. ${S[1].t}. Es ${VF(S[1].v)}: ${S[1].porque}.` },
        { tipo: 'aplica', texto: `III. ${S[2].t}. Es ${VF(S[2].v)}: ${S[2].porque}.` },
      ],
      respuesta: [MR(cad([]))],
      _v: { tipo: 'cadena', D, afirmaciones: S.map(s => s.t), correcta: cad([]) },
    };
  }
  const TIPOS5 = [casoValorCuant, casoNiegaCuant, casoContraejemplo, casoCadena];

  // Ejemplos de la idea 5. Cada «para todo» y cada «existe» se probó aparte, elemento por elemento
  // (cuentas-ejemplos.js). Correctas de nivel 3 en B, E, C, A, D.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Un «para todo» verdadero',
      enunciado: ['Si ', A, ' = {2, 4, 6}, ¿es verdadera la proposición ∀x ∈ ', A, ': x es par?'], datos: [DD.todo],
      solucion: [{ texto: 'Se revisan los tres elementos: 2, 4 y 6 son pares. Ninguno falla.' }],
      respuesta: [MR('Sí, es verdadera')] },
    { nivel: 1, titulo: 'Un «existe» verdadero',
      enunciado: ['Si ', A, ' = {1, 3, 8}, ¿es verdadera la proposición ∃x ∈ ', A, ': x > 5?'], datos: [DD.existe],
      solucion: [{ texto: 'Basta un caso, y lo hay: el 8 es mayor que 5.' }],
      respuesta: [MR('Sí, es verdadera')] },
    { nivel: 1, titulo: 'Un contraejemplo famoso',
      enunciado: ['Alguien dice: «Todos los números primos son impares». ¿Qué número muestra que la frase es falsa?'], datos: ['Número primo: tiene exactamente dos divisores, 1 y él mismo'],
      solucion: [{ texto: 'El 2 es primo, porque sus únicos divisores son 1 y 2, y es par. Con ese solo caso, la frase cae.' }],
      respuesta: [MR('El 2')] },
    { nivel: 1, titulo: 'Leer los símbolos',
      enunciado: ['Escribe en palabras la proposición ∃x ∈ ', A, ': x < 0.'], datos: ['∃ se lee «existe al menos un»; ∈ se lee «que pertenece a»'],
      solucion: [{ texto: 'Se lee de izquierda a derecha: el cuantificador, el elemento, su conjunto y lo que se dice de él.' }],
      respuesta: [MR('«Existe al menos un elemento de A menor que 0»')] },
    { nivel: 1, titulo: 'Un «existe» falso',
      enunciado: ['Si ', A, ' = {1, 3, 5}, ¿es verdadera la proposición ∃x ∈ ', A, ': x es par?'], datos: [DD.existe],
      solucion: [{ texto: 'Se busca un caso y no hay: 1, 3 y 5 son impares. Sin un caso que mostrar, el «existe» es falso.' }],
      respuesta: [MR('No, es falsa')] },
    { nivel: 2, titulo: 'Negar un «todos»',
      enunciado: ['¿Cuál es la negación de «Todos los alumnos llegaron temprano»?'], datos: [DD.negTodo],
      solucion: [{ texto: 'La frase es falsa apenas un alumno no llega temprano.' },
        { texto: 'Cambia el cuantificador, de «todos» a «al menos uno», y se niega lo que se dice.' }],
      respuesta: [MR('«Al menos un alumno no llegó temprano»')] },
    { nivel: 2, titulo: 'Negar un «algún»',
      enunciado: ['¿Cuál es la negación de «Algún día de esta semana llovió»?'], datos: [DD.negExiste],
      solucion: [{ texto: 'La frase solo es falsa si no llovió ningún día.' },
        { texto: 'Cambia el cuantificador, de «algún» a «todos», y se niega: todos los días no llovió.' }],
      respuesta: [MR('«Ningún día de esta semana llovió»')] },
    { nivel: 2, titulo: 'Negar con símbolos',
      enunciado: ['Escribe la negación de ∀x ∈ ', A, ': x > 3.'], datos: ['~[∀x ∈ A: p(x)] ≡ ∃x ∈ A: ~p(x)', 'Negar x > 3 da x ≤ 3'],
      solucion: [{ texto: 'El ∀ pasa a ∃ y la condición se niega.', ecuacion: ['~[∀x ∈ ', A, ': x > 3] ≡ ∃x ∈ ', A, ': x ≤ 3'] }],
      respuesta: [MR('∃x ∈ A: x ≤ 3')] },
    { nivel: 2, titulo: 'Buscar el contraejemplo',
      enunciado: ['Sea ', A, ' = {4, 9, 12, 15}. Afirmación: «Para todo n de ', A, ': si n es múltiplo de 3, entonces n es impar». ¿Cuál es el contraejemplo?'], datos: [DD.contraej],
      solucion: [{ texto: 'Son múltiplos de 3: 9, 12 y 15. Al 4 la afirmación no le pide nada.' },
        { texto: 'De los tres, 9 y 15 son impares. El 12 es múltiplo de 3 y no es impar.' }],
      respuesta: [MR('12')] },
    { nivel: 2, titulo: '«Ninguno» con un «para todo»',
      enunciado: ['Si ', A, ' = {1, 3, 5}, escribe con ∀ la frase «Ningún elemento de ', A, ' es par» y di si es verdadera.'], datos: [DD.todo],
      solucion: [{ texto: '«Ninguno es par» dice de todos lo contrario: todos son «no par».', ecuacion: ['∀x ∈ ', A, ': x no es par'] },
        { texto: '1, 3 y 5 son impares: los tres cumplen.' }],
      respuesta: [MR('∀x ∈ A: x no es par; es verdadera')] },
    { nivel: 3, titulo: 'Tres proposiciones',
      enunciado: ['En ', A, ' = {1, 2, 3, 4}: I. ∀x: x² > x. II. ∃x: x + 2 < 5. III. ∀x: 2x ≥ 2. ¿Qué valores de verdad tienen I, II y III, en ese orden?'],
      alternativas: ['VVV', 'FVV', 'FFV', 'VFV', 'FVF'],
      datos: [DD.todo, DD.existe, 'En las tres, x es un elemento de A'],
      solucion: [
        { texto: 'I es F: con x = 1, el cuadrado no supera al número.', ecuacion: ['1² = 1'] },
        { texto: 'II es V: basta x = 1.', ecuacion: ['1 + 2 = 3'] },
        { texto: 'III es V: el menor doble es 2 · 1 = 2. VVV y VFV pasan por alto el contraejemplo de I; FFV y VFV piden un solo caso en II; FVF niega III.' },
      ],
      respuesta: [MR('FVV')] },
    { nivel: 3, titulo: 'Negar un «algún» con «no»',
      enunciado: ['«No es cierto que algún alumno del salón faltó» equivale a…'],
      alternativas: ['Algún alumno del salón no faltó', 'Todos los alumnos del salón faltaron', 'Solo un alumno del salón faltó', 'No todos los alumnos del salón faltaron', 'Ningún alumno del salón faltó'],
      datos: [DD.negExiste],
      solucion: [
        { texto: 'Negar «al menos uno faltó» es decir que no faltó ninguno.' },
        { texto: '«Algún alumno del salón no faltó» no cambia el cuantificador. «Todos los alumnos del salón faltaron» lo cambia y no niega.' },
        { texto: '«Solo un alumno del salón faltó» y «No todos los alumnos del salón faltaron» admiten que alguien faltó.' },
      ],
      respuesta: [MR('Ningún alumno del salón faltó')] },
    { nivel: 3, titulo: 'Negar «todos los que…»',
      enunciado: ['¿Cuál es la negación de «Todos los que estudian aprueban»?'],
      alternativas: ['Ninguno de los que estudian aprueba', 'Todos los que no estudian desaprueban', 'Alguno estudia y no aprueba', 'Alguno aprueba sin estudiar', 'Todos los que aprueban estudian'],
      datos: [DD.negTodo, DD.negCond],
      solucion: [
        { texto: 'La frase dice, de cada persona: si estudia, aprueba. Su negación pide un contraejemplo: alguien que estudia y no aprueba.' },
        { texto: '«Ninguno aprueba» cambia «todos» por «ninguno». «Alguno aprueba sin estudiar» niega la recíproca.' },
        { texto: 'Las otras dos son otros condicionales con «todos»: no niegan nada.' },
      ],
      respuesta: [MR('Alguno estudia y no aprueba')] },
    { nivel: 3, titulo: 'El elemento que estorba',
      enunciado: ['¿Qué número hay que quitar de ', A, ' = {2, 3, 5, 9, 11} para que sea verdadera', NB, `∀x${NB}∈${NB}`, A, `:${NB}x es primo?`],
      alternativas: ['9', '2', '11', '3', 'Ninguno: ya es verdadera'],
      datos: [DD.todo, 'Número primo: tiene exactamente dos divisores, 1 y él mismo'],
      solucion: [
        { texto: 'Se busca el contraejemplo: el 9 no es primo, porque también se divide entre 3.' },
        { texto: '2, 3, 5 y 11 son primos: sin el 9, todos cumplen.' },
        { texto: 'Quitar el 2, el 3 o el 11 deja al 9 adentro. «Ninguno: ya es verdadera» no revisó el 9.' },
      ],
      respuesta: [MR('9')] },
    { nivel: 3, titulo: 'Contar los contraejemplos',
      enunciado: ['En ', A, ' = {−2, −1, 0, 1, 2}, ¿cuántos contraejemplos tiene la proposición ∀x ∈ ', A, ': x² > x?'],
      alternativas: ['0', '1', '3', '2', '5'],
      datos: [DD.todo, 'Contraejemplo de un «para todo»: un elemento de A que no cumple la condición'],
      solucion: [
        { texto: 'Se prueba cada elemento. Los negativos y el 2 cumplen: su cuadrado es 4, 1 y 4.' },
        { texto: 'Fallan el 0 y el 1, porque su cuadrado es igual al número:', ecuacion: ['0² = 0', SEP, '1² = 1'] },
        { texto: '0 no prueba los casos chicos. 1 olvida el 0 o el 1. 3 cuenta además al −1, que sí cumple: 1 > −1. 5 cuenta los cinco elementos.' },
      ],
      respuesta: [MR('2')] },
  ];

  // «En el mundo» de la idea 5 (auditoría, 10 dic: Fermat y el 641 ya son el «En el mundo» de los cuantificadores de
  // aritmetica.logica-proposicional; se cambió). Euler, carta a Johann III Bernoulli (Nouveaux Mémoires de l'Académie
  // royale des sciences de Berlin, 1772, pp. 35–36; Euler Archive, E461): n² + n + 41 da primos para n = 0 a 39; con
  // n = 40 da 1681 = 41 · 41. Comprobado con el buscador (10 dic 2026: Euler Archive y Mathematical Gazette 2024); no se
  // dice que Euler creyera que todos son primos. La pregunta usa n² + n + 11 (primos de n = 0 a 9; 121 = 11 · 11 en n = 10).
  const MUNDO_5 = {
    hecho: 'Cuarenta primos seguidos y un tropiezo',
    parrafos: [
      ['En una carta de 1772, el matemático Leonhard Euler anotó que la expresión n² + n + 41 da un número primo para n = 0, 1, 2 y así hasta 39: cuarenta primos seguidos, que empiezan así:',
        { linea: ['0² + 0 + 41 = 41'] }, { linea: ['1² + 1 + 41 = 43'] }, { linea: ['2² + 2 + 41 = 47'] }],
      ['Pero cuarenta casos a favor no prueban un «para todo», y con n = 40 la cuenta da un número que no es primo:',
        { linea: ['40² + 40 + 41 = 1681 = 41 · 41'] },
        'Ese solo valor es un contraejemplo: la frase «n² + n + 41 es primo para todo n» es falsa.'],
    ],
    pregunta: {
      texto: 'La expresión n² + n + 11 da números primos para n = 0, 1, 2 y así hasta 9. ¿Con qué valor de n deja de dar un primo por primera vez?',
      opciones: [
        { id: 'c', texto: 'Con n = 10', correcta: true },
        { id: 'once', texto: 'Con n = 11', error: 'TAL-COPIA-CONSTANTE', siFuera: 'Bien: con n = 11 sale 143, que es 11 · 13 y no es primo. Pero no es el primero: con n = 10 ya sale 121, que es 11 · 11.' },
        { id: 'nunca', texto: 'Con ninguno: diez primos seguidos bastan', error: 'LGC-EJEM', siFuera: 'Bien revisar varios casos. Pero varios casos a favor no prueban un «para todo»: con n = 10 sale 121, que es 11 · 11.' },
      ],
      porque: 'Del 0 al 9 todos dan primos. Con n = 10 sale 121, que es 11 · 11: es el primer contraejemplo.',
    },
    fuente: 'L. Euler (1772), carta a J. Bernoulli, Nouveaux Mémoires de l’Académie royale des sciences de Berlin (1772), 35–36 (E461).',
    voz: 'Esto pasa de verdad: un contraejemplo basta.',
  };

  const cuantificadoresIdea = {
    id: 'cuantificadores',
    titulo: 'Cuantificadores y contraejemplo',
    pregunta: '¿Cuántos casos hacen falta para que un «todos» sea falso?',
    temas: ['Cuantificadores'],
    pieza: 'alg-logica',
    aprendizaje: 'Un «para todo» cae con un solo contraejemplo; negar «todos cumplen» es «al menos uno no cumple», y negar «alguno cumple» es «ninguno cumple».',
    actividad: 'Prender y apagar los focos del aula y ver qué frases del conserje siguen siendo verdaderas.',
    // Lee: los focos, «todos» y «algún», los símbolos y qué mirar; no escribe la negación de ninguna frase (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'Los focos del aula', texto: 'El aula tiene cinco focos. Antes de irse, el conserje los revisa y anota dos frases en su cuaderno: «Todos los focos están encendidos» y «Algún foco está encendido». Cada frase es verdadera o es falsa.',
          pieza: 'alg-logica', dibujo: focos([true, true, false, true, false]) },
        { titulo: 'Todos y algún', texto: '«Todos» habla de cada foco, sin dejar ninguno. «Algún» pide al menos uno: pueden ser uno, varios o los cinco. Estas palabras se llaman cuantificadores, porque dicen a cuántos alcanza la frase.' },
        { titulo: 'Con símbolos', texto: ['El signo ∀ se lee «para todo» y el signo ∃, «existe al menos un». Si ', A, ' es el conjunto de los focos del aula, x es un foco cualquiera y ', P, '(x) dice «x está encendido», las dos frases del conserje se escriben así.'],
          ecuacion: ['∀x ∈ ', A, ': ', P, '(x)', SEP, '∃x ∈ ', A, ': ', P, '(x)'] },
        { titulo: 'Qué mirar al jugar', texto: 'Prende y apaga los focos tocándolos. Debajo verás si cada frase del conserje es verdadera o falsa. Fíjate en cuántos focos hay que cambiar para que una frase pase de verdadera a falsa.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'Los cinco focos del aula empiezan encendidos. Prende y apaga, y mira qué pasa con las dos frases del conserje.',
      mision: {
        texto: 'Deja falsa la frase «todos» y verdadera la frase «algún».',
        logrado: v => encendidos(v) < 5 && encendidos(v) > 0,
        bien: 'Listo: «todos» cae con un foco apagado; «algún» sigue con uno encendido.',
      },
      voz: 'Toca un foco para prenderlo o apagarlo.',
      leyenda: [{ s: 'V', t: 'la frase es verdadera' }, { s: 'F', t: 'la frase es falsa' }],
      controles: FOCOS.map((id, k) => ({ id, etiqueta: `foco ${k + 1}`, opciones: [{ valor: 'on', texto: 'encendido' }, { valor: 'off', texto: 'apagado' }] })),
      dibujo: v => { const n = encendidos(v); return focos(FOCOS.map(k => v[k] === 'on'), { toques: true, nota: [{ t: `«Todos los focos están encendidos»: ${VF(n === 5)}` }, { t: `«Algún foco está encendido»: ${VF(n > 0)}` }] }); },
      lectura: v => { const n = encendidos(v); return [`Encendidos: ${f(n)} de 5. «Todos» es ${VF(n === 5)}; «algún» es ${VF(n > 0)}`]; },
      minimo: 3,
    },
    predice: {
      // Auditoría (10 dic): la Predice de antes (la negación de «todos aprobaron») era casi la de
      // aritmetica.logica-proposicional (la negación de «todas las cajas tienen etiqueta»). Esta pregunta pide otra cosa:
      // el caso que tumba un «todos los que…» tiene que ser de los que habla la frase.
      pregunta: 'El auxiliar anota: «Todos los alumnos que llegaron en bus llegaron tarde». ¿Cuál de estos alumnos basta, él solo, para que esa frase sea falsa?',
      datos: ['Rosa: llegó en bus y temprano', 'Luis: llegó en bus y tarde', 'Pedro: llegó a pie y temprano'],
      voz: '¿De quiénes habla la frase?',
      opciones: [
        { id: 'c', texto: 'Rosa', correcta: true },
        { id: 'confirma', texto: 'Luis', error: 'TAL-CONFIRMA', siFuera: 'Bien buscar a alguien que llegó en bus. Pero Luis llegó tarde: cumple la frase. Un caso que la cumple no puede volverla falsa.' },
        { id: 'fuera', texto: 'Pedro', error: 'TAL-FUERA-DOMINIO', siFuera: 'Bien buscar a alguien que llegó temprano. Pero Pedro llegó a pie, y la frase solo habla de los que llegaron en bus: con él no se rompe.' },
        { id: 'varios', texto: 'Ninguno: un solo alumno no basta', error: 'TAL-TODOS-PARA-NEGAR', siFuera: 'Bien ser cuidadoso. Pero como con los focos, un «todos» cae con un solo caso que falle, si ese caso es de los que habla la frase.' },
      ],
      dibujo: LOG({ escena: 'focos', carteles: [{ t: ['«Todos los alumnos que llegaron', 'en bus llegaron tarde».'], rotulo: 'El auxiliar anota:' }], nota: [{ t: '¿Quién basta para que sea falsa?' }], notas: 2, alt: 'Un cartel con la frase del auxiliar: «Todos los alumnos que llegaron en bus llegaron tarde». Debajo: ¿quién basta para que sea falsa? Dibujo de prueba.' }),
      revelar: LOG({ escena: 'focos', carteles: [{ t: ['«Todos los alumnos que llegaron', 'en bus llegaron tarde».'], rotulo: 'El auxiliar anota:' }], nota: [{ t: 'La vuelve falsa:' }, { t: 'Rosa, que llegó en bus y temprano.', color: 'f', fuerte: true }], notas: 2, alt: 'Un cartel con la frase del auxiliar: «Todos los alumnos que llegaron en bus llegaron tarde». Debajo: la vuelve falsa Rosa, que llegó en bus y temprano. Dibujo de prueba.' }),
      coincide: 'Coincide: Rosa es de las que llegaron en bus y no llegó tarde. Con ella sola, la frase es falsa.',
      noCoincide: 'Revisemos: la frase habla solo de los que llegaron en bus. Rosa llegó en bus y temprano: con ella sola, la frase es falsa.',
    },
    mira: {
      haz: ['Busca el que rompe el «todos»', 'Niega la frase', 'Niega «algún foco»', 'Vuelve al bus y a Rosa'],
      pieza: 'alg-logica',
      datos: focos([true, true, true, false, true], { marcos: { 3: { color: 'f', desde: 1 } }, nota: [{ t: '«Todos están encendidos»: F', desde: 1 }, { t: 'Negación: «al menos uno está apagado»', desde: 2, color: 'f', fuerte: true }, { t: '«Algún foco está encendido»: V', desde: 3 }], notas: 3 }).datos,
      voz: 'Un solo foco apagado cambia la frase.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cuatro focos están encendidos y uno, el cuarto, está apagado.' },
        { estado: { corte: 1 }, texto: 'Ese solo foco hace falsa la frase «todos los focos están encendidos». Un caso que rompe un «todos» se llama contraejemplo, y con uno basta.' },
        { estado: { corte: 2 }, texto: 'Entonces, negar «todos están encendidos» es decir «al menos uno está apagado». No hace falta que los cinco estén apagados.', ecuacion: ['~[∀x ∈ ', A, ': ', P, '(x)] ≡ ∃x ∈ ', A, ': ~', P, '(x)'] },
        { estado: { corte: 3 }, texto: 'Al revés: «algún foco está encendido» solo es falsa si ninguno lo está. Negar «alguno cumple» es «ninguno cumple», o sea, «todos no cumplen».', ecuacion: ['~[∃x ∈ ', A, ': ', P, '(x)] ≡ ∀x ∈ ', A, ': ~', P, '(x)'] },
        { estado: { corte: 3, final: true }, texto: 'Un «para todo» se prueba revisando todos los casos y se niega con un contraejemplo de los que habla la frase, como Rosa. Un «existe» se prueba con un solo caso.' },
      ],
    },
    regla: {
      // Texto plano: app/teoria.js lo pinta con esc() (con letras de color salía «[object Object]», lector en frío 10 dic).
      texto: '∀x ∈ A: p(x) dice que todos los elementos de A cumplen la condición p; es falsa si hay un contraejemplo, un elemento que no la cumple. ∃x ∈ A: p(x) dice que al menos uno la cumple; es falsa solo si ninguno la cumple. Al negar, el cuantificador cambia y la condición se niega.',
      ecuacion: ['~[∀x ∈ ', A, ': ', P, '(x)] ≡ ∃x ∈ ', A, ': ~', P, '(x)', SEP, '~[∃x ∈ ', A, ': ', P, '(x)] ≡ ∀x ∈ ', A, ': ~', P, '(x)'],
      condicion: 'x recorre solo los elementos de A, y «algún» significa al menos uno, no exactamente uno.',
      voz: 'Todos cae con uno; algún vive con uno.',
      dibujo: focos([true, true, true, false, true], { marcos: { 3: 'f' }, nota: [{ t: '«Todos están encendidos»: F' }, { t: '«Algún foco está encendido»: V' }] }),
    },
    mundo: MUNDO_5,
    resuelve: { generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { voz: 'Busca el caso que falla.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Idea 6: juegos lógicos y certezas (la cola del quiosco) ----------
  // Objeto: la cola del quiosco con Lía, Mario y Nico, y las pistas en un cartel. Cambia: el orden de la cola. ·
  // Permanece: las pistas. · Progresa: qué órdenes cumplen todas las pistas. · Se reserva: lo que es seguro con una sola
  // pista, «Lía está antes que Nico» (la predicción). · Debe verse: lo seguro pasa en todos los órdenes que cumplen las
  // pistas; lo posible, en alguno; y «antes que» no pide «justo antes».
  // Errores: LGC-POS (toma lo posible por seguro: se queda con el primer orden que halla) · LGC-OMI (deja de lado una
  // pista) · TAL-JUSTO-ANTES (lee «antes que» como «justo antes») · LGC-EJEM (unos casos a favor bastan para «seguro») ·
  // LGC-PROB (toma lo muy probable por seguro) · TAL-MEJOR-CASO, TAL-SIN-MAS-UNO y TAL-OLVIDA-SABOR (certezas: cuenta
  // la mejor suerte, no suma el último o deja fuera un sabor del peor caso) · TAL-OMITE-ESLABON y TAL-CUENTA-GENERACION
  // (parentescos: se salta un paso de la cadena o cuenta una generación de más o de menos) · LGC-PAPELES (cuenta cada
  // papel como una persona). Hipótesis de diseño (docs/investigacion/etapas-17-20, C-POS, C-OMI, C-EJEM y C-PROB, también
  // hipótesis).
  const perms = l => (l.length <= 1 ? [l] : l.flatMap((y, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(z => [y, ...z])));
  const pos = (o, x) => o.indexOf(x);
  const ordTxt = o => o.join(', ');
  const COLA = ['Lía', 'Mario', 'Nico'];
  const ORD6 = perms(COLA);                                   // LMN, LNM, MLN, MNL, NLM, NML
  const PUESTO = ['1.º', '2.º', '3.º', '4.º'];
  const clave = o => o.join('-');
  const deClave = c => String(c).split('-');
  // Las dos pistas del juego: dejan dos órdenes (Mario, Nico, Lía y Nico, Mario, Lía).
  const PISTAS_J = [
    { t: 'Mario está antes que Lía', f: o => pos(o, 'Mario') < pos(o, 'Lía') },
    { t: 'Lía no es la segunda', f: o => pos(o, 'Lía') !== 1 },
  ];
  const cumpleJ = o => PISTAS_J.every(p => p.f(o));
  // La pista de la predicción (se reserva: no sale antes de Predice).
  const PISTA_P = o => pos(o, 'Lía') < pos(o, 'Nico');
  const QUEDAN_P = ORD6.filter(PISTA_P);                     // LMN, LNM, MLN
  const cola = (orden, o = {}) => LOG(Object.assign({
    escena: 'cola',
    fichas: orden.map((t, k) => Object.assign({ tipo: t ? 'persona' : 'hueco', t: t || '', numero: PUESTO[k] }, o.toques ? { toque: 'orden' } : {})),
  }, o.carteles ? { carteles: o.carteles } : {}, o.lista ? { lista: o.lista } : {}, o.nota ? { nota: o.nota, notas: o.notas || o.nota.length } : {},
  o.alt ? { alt: o.alt } : {}), o.estado || {});
  const ok = b => (b ? '✓' : '✗');

  // Cuatro personas para los ejercicios: la misma cola, con Olga.
  const GENTE = ['Lía', 'Mario', 'Nico', 'Olga'];
  const FEM = { Lía: true, Olga: true };
  const ORDINAL = ['primero', 'segundo', 'tercero', 'cuarto'];
  const art = x => (FEM[x] ? 'la' : 'el');
  const ordi = (x, k) => (FEM[x] ? ORDINAL[k].replace(/o$/, 'a') : ORDINAL[k]);
  const esEl = (x, k) => `${x} es ${art(x)} ${ordi(x, k)}`;
  const PISTA = {
    antes: (a, b) => ({ t: `${a} está antes que ${b}`, f: o => pos(o, a) < pos(o, b), tipo: 'antes' }),
    justo: (a, b) => ({ t: `${b} está justo detrás de ${a}`, f: o => pos(o, b) === pos(o, a) + 1, tipo: 'justo', a, b }),
    noEs: (a, k) => ({ t: `${a} no es ${art(a)} ${ordi(a, k)}`, f: o => pos(o, a) !== k, tipo: 'noEs' }),
    noJuntos: (a, b) => ({ t: `${a} y ${b} no están juntos`, f: o => Math.abs(pos(o, a) - pos(o, b)) !== 1, tipo: 'noJuntos' }),
  };
  function pistaAzar(r) {
    const [a, b] = r.mezclar(GENTE);
    const k = r.ent(0, 3);
    return r.uno([PISTA.antes(a, b), PISTA.justo(a, b), PISTA.noEs(a, k), PISTA.noJuntos(a, b)]);
  }
  const TODOS4 = perms(GENTE);
  const quedanCon = ps => TODOS4.filter(o => ps.every(p => p.f(o)));
  const DATO_COLA = 'Los puestos se cuentan desde la ventanilla: 1.º, 2.º, 3.º y 4.º';
  const DATO_ANTES = '«Antes que» admite otros en medio; «justo detrás» no';

  // «¿Quién es el k-ésimo?» (dos pasos): tres pistas que dejan un solo orden.
  function casoOrden(r) {
    const ps = [pistaAzar(r), pistaAzar(r), pistaAzar(r)];
    if (new Set(ps.map(p => p.t)).size < 3) return null;
    const quedan = quedanCon(ps);
    if (quedan.length !== 1) return null;
    // Las tres hacen falta: sin cualquiera de ellas queda más de un orden.
    if (ps.some((_, i) => quedanCon(ps.filter((__, j) => j !== i)).length < 2)) return null;
    const o = quedan[0], k = r.ent(0, 3), X = o[k];
    const malos = GENTE.filter(y => y !== X).map(y => {
      // El orden con y en el puesto k que rompe menos pistas: lo que vio quien eligió a y.
      const cand = TODOS4.filter(w => w[k] === y).map(w => ({ w, rotas: ps.filter(p => !p.f(w)) })).sort((u, v) => u.rotas.length - v.rotas.length)[0];
      const p = cand.rotas[0];
      const justo = p.tipo === 'justo' && pos(cand.w, p.a) < pos(cand.w, p.b);
      return { id: `m-${y}`, texto: y, error: justo ? 'TAL-JUSTO-ANTES' : 'LGC-OMI',
        siFuera: `Bien probar con ${y} en el ${PUESTO[k]} puesto, como en ${ordTxt(cand.w)}. Pero ese orden no cumple la pista «${p.t}».` };
    });
    const orden = [...ps].sort((u, v) => quedanCon([u]).length - quedanCon([v]).length);
    const n1 = quedanCon([orden[0]]).length, n2 = quedanCon(orden.slice(0, 2)).length;
    return {
      pregunta: [`En la cola del quiosco están Lía, Mario, Nico y Olga, uno en cada puesto. Pistas: ${ps.map(p => p.t).join('; ')}. ¿Quién ocupa el ${PUESTO[k]} puesto?`],
      datos: [DATO_COLA, DATO_ANTES],
      opciones: distintas([{ id: 'c', texto: X, correcta: true }, ...malos]),
      solucion: { texto: `Solo el orden ${ordTxt(o)} cumple las tres pistas.`, ecuacion: [`24 → ${f(n1)} → ${f(n2)} → 1`] },
      pasos: [
        { tipo: 'pide', texto: `Piden quién está en el ${PUESTO[k]} puesto, en un orden que cumpla las tres pistas a la vez.` },
        { tipo: 'datos', texto: 'Con cuatro personas hay 24 órdenes posibles. Cada pista descarta los que la rompen.' },
        { tipo: 'regla', texto: 'Un orden vale si cumple todas las pistas. Conviene empezar por la pista que más descarta.' },
        { tipo: 'aplica', texto: `«${orden[0].t}» deja ${cuenta(n1, 'orden', 'órdenes')}; con «${orden[1].t}» quedan ${f(n2)}; con «${orden[2].t}» queda uno.`, ecuacion: [`24 → ${f(n1)} → ${f(n2)} → 1`] },
        { tipo: 'sentido', texto: `Comprueba: ${ordTxt(o)} cumple las tres pistas, y en el ${PUESTO[k]} puesto está ${X}.` },
      ],
      respuesta: [MR(X), ` ocupa el ${PUESTO[k]} puesto`],
      _v: { tipo: 'orden', pistas: ps.map(p => p.t), k, correcta: X },
    };
  }

  // «¿Qué es seguro?» (dos pasos): tres pistas que dejan de 2 a 4 órdenes; una afirmación pasa en todos.
  function afirmaciones() {
    const out = [];
    for (const x of GENTE) for (let k = 0; k < 4; k++) {
      out.push({ t: esEl(x, k), f: o => pos(o, x) === k, no: false });
      out.push({ t: `${x} no es ${art(x)} ${ordi(x, k)}`, f: o => pos(o, x) !== k, no: true });
    }
    for (const x of GENTE) for (const y of GENTE) if (x !== y) out.push({ t: `${x} está antes que ${y}`, f: o => pos(o, x) < pos(o, y), no: false, antes: true });
    return out;
  }
  const AFIRMA = afirmaciones();
  function casoSeguro(r) {
    const ps = [pistaAzar(r), pistaAzar(r), pistaAzar(r)];
    if (new Set(ps.map(p => p.t)).size < 3) return null;
    const quedan = quedanCon(ps);
    if (quedan.length < 2 || quedan.length > 4) return null;
    const solaUna = a => ps.some(p => quedanCon([p]).every(a.f));   // la dice una sola pista: no vale como pregunta
    const seguras = AFIRMA.filter(a => quedan.every(a.f) && !solaUna(a));
    const posibles = AFIRMA.filter(a => quedan.some(a.f) && !quedan.every(a.f));
    const imposibles = AFIRMA.filter(a => !quedan.some(a.f) && !a.no);
    if (!seguras.length || posibles.length < 2 || !imposibles.length) return null;
    const c = r.uno(seguras);
    // Sin fuga de forma: si la correcta lleva «no», alguna incorrecta también; si no lo lleva, alguna incorrecta tampoco.
    const pos2 = r.mezclar(posibles).slice(0, 2), imp = r.uno(imposibles);
    if (c.no && !pos2.some(a => a.no)) return null;
    if (!c.no && !pos2.concat([imp]).some(a => !a.no)) return null;
    const malPos = a => {
      const si = quedan.find(a.f), no = quedan.find(o => !a.f(o));
      return { id: `p-${a.t}`, texto: a.t, error: 'LGC-POS', siFuera: `Bien: pasa en ${ordTxt(si)}, que cumple las pistas. Pero no pasa en ${ordTxt(no)}, que también las cumple. Es posible, no seguro.` };
    };
    return {
      pregunta: [`En la cola del quiosco están Lía, Mario, Nico y Olga, uno en cada puesto. Pistas: ${ps.map(p => p.t).join('; ')}. ¿Qué es seguro?`],
      datos: [DATO_COLA, DD.seguro],
      opciones: distintas([
        { id: 'c', texto: c.t, correcta: true },
        ...pos2.map(malPos),
        { id: 'imp', texto: imp.t, error: 'LGC-OMI', siFuera: `Bien buscar un orden donde pase. Pero de los ${cuenta(quedan.length, 'orden', 'órdenes')} que cumplen las tres pistas, ninguno lo tiene: es imposible.` },
      ]),
      solucion: { texto: `Quedan ${cuenta(quedan.length, 'orden', 'órdenes')}, y en todos se cumple: ${c.t}.` },
      pasos: [
        { tipo: 'pide', texto: 'Piden algo que pase en todos los órdenes que cumplen las tres pistas, no solo en uno.' },
        { tipo: 'datos', texto: 'Con cuatro personas hay 24 órdenes. Las pistas descartan los que no sirven.' },
        { tipo: 'regla', texto: 'Seguro: pasa en todos los órdenes válidos. Si uno válido no lo cumple, solo es posible.' },
        { tipo: 'aplica', texto: `Quedan ${cuenta(quedan.length, 'orden', 'órdenes')}: ${quedan.map(ordTxt).join('; ')}.` },
        { tipo: 'aplica', texto: `En todos se cumple «${c.t}». En cambio, «${pos2[0].t}» falla en ${ordTxt(quedan.find(o => !pos2[0].f(o)))}.` },
      ],
      respuesta: [MR(c.t)],
      _v: { tipo: 'seguro', pistas: ps.map(p => p.t), correcta: c.t, opciones: [c.t, ...pos2.map(a => a.t), imp.t] },
    };
  }

  // «¿Cuántos, como mínimo, con certeza?» (dos pasos): el peor caso más lo que pide la meta.
  const SABORES = ['fresa', 'limón', 'piña', 'menta', 'coco'];
  function casoCerteza(r) {
    const [s1, s2, s3] = r.mezclar(SABORES);
    const a = r.ent(3, 9), b = r.ent(2, 8), c = r.ent(3, 7), k = r.ent(1, 2);
    if (a === b) return null;
    const total = a + b + c, peor = a + b, bien = peor + k, solo = Math.max(a, b) + k, sinMas = k === 1 ? peor : peor + 1;
    const uno = k === 1;
    const pide = uno ? `uno de ${s3}` : `dos de ${s3}`;
    const vals = [bien, k, sinMas, solo, total];
    if (new Set(vals).size < 5) return null;
    return {
      pregunta: [`En una bolsa hay ${a} caramelos de ${s1}, ${b} de ${s2} y ${c} de ${s3}. Sin mirar, ¿cuántos hay que sacar, como mínimo, para tener con certeza ${pide}?`],
      datos: [DD.peor, 'Con certeza: pase lo que pase, sin contar con la suerte'],
      opciones: distintas([
        { id: 'c', texto: f(bien), correcta: true },
        { id: 'mejor', texto: f(k), error: 'TAL-MEJOR-CASO', siFuera: `Bien: si sale${uno ? '' : 'n'} ${uno ? 'uno' : 'dos'} de ${s3} enseguida, con ${f(k)} basta. Pero eso es suerte: con certeza se piensa en el peor caso.` },
        { id: 'sinmas', texto: f(sinMas), error: 'TAL-SIN-MAS-UNO', siFuera: uno ? `Bien contar el peor caso: ${f(a)} + ${f(b)} = ${f(peor)}. Pero con esos aún no hay ninguno de ${s3}: falta sacar uno más.` : `Bien contar el peor caso: ${f(peor)} de los otros sabores. Pero con uno más solo hay uno de ${s3}, y piden dos.` },
        { id: 'solo', texto: f(solo), error: 'TAL-OLVIDA-SABOR', siFuera: `Bien pensar en lo peor. Pero en el peor caso salen antes los ${f(a)} de ${s1} y también los ${f(b)} de ${s2}, no solo los de un sabor.` },
        { id: 'todo', texto: f(total), error: 'TAL-TODOS', siFuera: `Bien querer estar seguro. Pero sacar los ${f(total)} es más de lo necesario: la certeza llega antes, apenas sale${uno ? '' : 'n'} ${uno ? 'uno' : 'dos'} de ${s3} aun con la peor suerte.` },
      ]),
      solucion: { texto: `En el peor caso salen primero los ${f(peor)} de los otros sabores; después, ${uno ? 'el siguiente ya es' : 'los dos siguientes ya son'} de ${s3}.`, ecuacion: [`${f(a)} + ${f(b)} + ${f(k)} = ${f(bien)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden cuántos sacar para tener ${pide} pase lo que pase, sin contar con la suerte.` },
        { tipo: 'regla', texto: 'Con certeza quiere decir en todos los casos, también en el peor: el que más tarda en cumplir la meta.' },
        { tipo: 'cuentas', texto: `El peor caso: salen todos los de ${s1} y de ${s2} antes que ninguno de ${s3}.`, ecuacion: [`${f(a)} + ${f(b)} = ${f(peor)}`] },
        { tipo: 'cuentas', texto: `Después de esos, ${uno ? 'el siguiente' : 'los dos siguientes'} solo puede${uno ? '' : 'n'} ser de ${s3}.`, ecuacion: [`${f(peor)} + ${f(k)} = ${f(bien)}`] },
        { tipo: 'sentido', texto: uno ? `Con ${f(bien - 1)} podría no haber ninguno de ${s3}: podrían ser justo los ${f(peor)} de los otros sabores.` : `Con ${f(bien - 1)} podría haber uno solo de ${s3}: los ${f(peor)} de los otros sabores y uno de ${s3}.` },
      ],
      respuesta: [MR(f(bien)), ' caramelos'],
      _v: { tipo: 'certeza', a, b, c, k, correcta: bien },
    };
  }

  // «¿Qué es de ti…?» (parentescos): la cadena sube y baja generaciones desde ti. Padre sube una; hijo baja una;
  // hermano sube una y baja una. Solo cadenas sin ambigüedad: padres, luego a lo más un hermano, luego hijos (un «hijo de
  // tu padre» sin hermano en medio podrías ser tú, y no se usa).
  const NOMBRE_G = { '1,0': 'padre', '2,0': 'abuelo', '3,0': 'bisabuelo', '0,1': 'hijo', '0,2': 'nieto', '0,3': 'bisnieto', '1,1': 'hermano', '2,1': 'tío', '3,1': 'tío abuelo', '1,2': 'sobrino', '2,2': 'primo', '1,3': 'sobrino nieto' };
  const CADENAS = [];
  for (let m = 0; m <= 3; m++) for (let h = 0; h <= 1; h++) for (let j = 0; j <= 3; j++) {
    if (m + h + j < 2 || (h === 0 && m >= 1 && j >= 1)) continue;
    const nombre = NOMBRE_G[`${m + h},${h + j}`];
    if (nombre) CADENAS.push([...Array(m).fill('padre'), ...Array(h).fill('hermano'), ...Array(j).fill('hijo')]);
  }
  const subeBaja = cad => [cad.filter(x => x !== 'hijo').length, cad.filter(x => x !== 'padre').length];
  const nombreDe = cad => NOMBRE_G[subeBaja(cad).join(',')];
  const fraseDe = cad => [...cad].reverse().map((k, i) => (i === 0 ? `el ${k}` : `del ${k}`)).join(' ').replace(/del (\w+)$/, 'de tu $1');
  const gen = n => `${f(n)} generaci${n === 1 ? 'ón' : 'ones'}`;
  // «subiendo 2 generaciones y bajando 1 generación» (sin «0 generaciones»).
  const ger = (u, d) => [u ? `subiendo ${gen(u)}` : '', d ? `bajando ${gen(d)}` : ''].filter(Boolean).join(' y ');
  function casoParentesco(r) {
    const cad = r.uno(CADENAS), [u, d] = subeBaja(cad), bien = nombreDe(cad);
    const corta = cad.slice(0, -1), ult = cad[cad.length - 1], antes = nombreDe(corta);
    const vecinos = r.mezclar(Object.entries(NOMBRE_G).filter(([kk, nm]) => {
      const [uu, dd] = kk.split(',').map(Number);
      return nm !== bien && nm !== antes && Math.abs(uu - u) + Math.abs(dd - d) === 1;
    })).slice(0, 2);
    if (vecinos.length < 2) return null;
    return {
      pregunta: [`¿Qué es de ti ${fraseDe(cad)}?`],
      datos: ['Todas las personas de la cadena son hombres', 'Hermano: otro hijo de tus mismos padres'],
      opciones: distintas([
        { id: 'c', texto: `Tu ${bien}`, correcta: true },
        { id: 'omite', texto: `Tu ${antes}`, error: 'TAL-OMITE-ESLABON', siFuera: `Bien llegar hasta tu ${antes}. Pero falta un paso: el ${ult} de tu ${antes} es tu ${bien}.` },
        ...vecinos.map(([kk, nm], i) => { const [uu, dd] = kk.split(',').map(Number); return { id: `v${i}`, texto: `Tu ${nm}`, error: 'TAL-CUENTA-GENERACION', siFuera: `Bien contar generaciones. Pero a tu ${nm} se llega ${ger(uu, dd)}; con esta cadena, ${ger(u, d)}.` }; }),
      ]),
      solucion: { texto: `Desde ti, la cadena se recorre ${ger(u, d)}: es tu ${bien}.`, ecuacion: [cad.join(' → ')] },
      pasos: [
        { tipo: 'pide', texto: `Piden qué parentesco tiene contigo ${fraseDe(cad)}.` },
        { tipo: 'datos', texto: `La frase se lee de atrás hacia adelante: se parte de ti y se aplican ${f(cad.length)} relaciones en orden.`, ecuacion: [cad.join(' → ')] },
        { tipo: 'regla', texto: 'Se cuentan generaciones desde ti: padre sube una, hijo baja una, y hermano sube una y baja una.' },
        { tipo: 'aplica', texto: `La cadena se recorre ${ger(u, d)}. Eso es tu ${bien}.` },
        { tipo: 'sentido', texto: `Comprueba con el último paso: el ${ult} de tu ${antes} es tu ${bien}.` },
      ],
      respuesta: [MR(`Tu ${bien}`)],
      _v: { tipo: 'parentesco', cad, correcta: bien },
    };
  }
  const TIPOS6 = [casoOrden, casoSeguro, casoCerteza, casoParentesco];

  // Ejemplos de la idea 6. Cada orden se revisó aparte entre todos los órdenes posibles (cuentas-ejemplos.js).
  // Correctas de nivel 3 en B, D, E, A, C.
  const EJEMPLOS_6 = [
    { nivel: 1, titulo: 'Revisar una pista',
      enunciado: ['En una fila están Rosa, Sergio y Teo, en ese orden. ¿Se cumple la pista «Teo está antes que Sergio»?'], datos: ['El orden se cuenta desde el primero de la fila'],
      solucion: [{ texto: 'Sergio es el segundo y Teo, el tercero: Teo está después de Sergio, no antes.' }],
      respuesta: [MR('No se cumple')] },
    { nivel: 1, titulo: 'Antes, con alguien en medio',
      enunciado: ['En la fila Rosa, Sergio, Teo, ¿se cumple la pista «Rosa está antes que Teo»?'], datos: [DATO_ANTES],
      solucion: [{ texto: 'Rosa es la primera y Teo, el tercero. Que Sergio esté en medio no importa: la pista no pide «justo antes».' }],
      respuesta: [MR('Sí se cumple')] },
    { nivel: 1, titulo: 'Contar los órdenes',
      enunciado: ['¿De cuántas maneras distintas pueden hacer fila tres personas?'], datos: ['Cada persona ocupa un solo puesto de la fila'],
      solucion: [{ texto: 'Para el primer puesto hay 3 personas; para el segundo, las 2 que quedan; el tercero queda fijo.', ecuacion: ['3 · 2 · 1 = 6'] }],
      respuesta: [MR('6 maneras')] },
    { nivel: 1, titulo: 'Posible no es seguro',
      enunciado: ['En una bolsa hay 4 caramelos de fresa y 1 de limón. Si sacas uno sin mirar, ¿es seguro que sea de fresa?'], datos: ['Seguro: pasa en todos los casos posibles. Posible: pasa en alguno'],
      solucion: [{ texto: 'Lo más probable es que salga de fresa, pero puede salir el de limón. Pasa en algunos casos, no en todos.' }],
      respuesta: [MR('No: es posible, no seguro')] },
    { nivel: 1, titulo: 'Un parentesco corto',
      enunciado: ['¿Qué es de ti el padre de tu padre?'], datos: ['Padre: quien tuvo a un hijo'],
      solucion: [{ texto: 'Se lee de atrás hacia adelante: primero tu padre, después el padre de él. Subes dos generaciones.' }],
      respuesta: [MR('Tu abuelo')] },
    { nivel: 2, titulo: 'Dos pistas, un orden',
      enunciado: ['Rosa, Sergio y Teo hacen fila. Pistas: Sergio no es el primero; Teo está justo detrás de Rosa. ¿En qué orden están?'], datos: [DATO_ANTES],
      solucion: [{ texto: 'Teo va pegado detrás de Rosa: o están en los puestos 1 y 2, o en los 2 y 3.' },
        { texto: 'Si están en el 2 y el 3, Sergio queda primero, y la otra pista lo prohíbe. Quedan en el 1 y el 2.' }],
      respuesta: [MR('Rosa, Teo, Sergio')] },
    { nivel: 2, titulo: 'Algo imposible',
      enunciado: ['Pistas: Sergio está antes que Rosa, y Rosa está antes que Teo. ¿Puede Teo ser el primero de la fila?'], datos: [DATO_ANTES],
      solucion: [{ texto: 'Teo tiene a Rosa delante, y Rosa tiene a Sergio delante: Teo tiene al menos dos personas antes.' },
        { texto: 'No hay ningún orden que cumpla las pistas con Teo primero.' }],
      respuesta: [MR('No: es imposible')] },
    { nivel: 2, titulo: 'Certeza con dos sabores',
      enunciado: ['En una bolsa hay 5 caramelos de fresa y 3 de limón. Sin mirar, ¿cuántos hay que sacar, como mínimo, para tener con certeza uno de limón?'], datos: [DD.peor],
      solucion: [{ texto: 'El peor caso: salen primero los 5 de fresa.' },
        { texto: 'El siguiente ya solo puede ser de limón.', ecuacion: ['5 + 1 = 6'] }],
      respuesta: [MR('6 caramelos')] },
    { nivel: 2, titulo: 'El hijo del tío',
      enunciado: ['¿Qué es de ti el hijo del hermano de tu padre?'], datos: ['Hermano: otro hijo de tus mismos padres'],
      solucion: [{ texto: 'De atrás hacia adelante: el hermano de tu padre es tu tío.' },
        { texto: 'El hijo de tu tío es tu primo.' }],
      respuesta: [MR('Tu primo')] },
    { nivel: 2, titulo: 'Dos papeles a la vez',
      enunciado: ['Ana es la madre de Rita, y Rita es la madre de Sofía. ¿Cuántas madres y cuántas hijas hay?'], datos: [DD.papeles],
      solucion: [{ texto: 'Madres: Ana, de Rita, y Rita, de Sofía. Hijas: Rita, de Ana, y Sofía, de Rita.' },
        { texto: 'Rita tiene los dos papeles: con tres personas hay dos madres y dos hijas.' }],
      respuesta: [MR('2 madres y 2 hijas')] },
    { nivel: 3, titulo: 'Cuatro en la fila',
      enunciado: ['Rosa, Sergio, Teo y Vilma hacen fila. Pistas: Vilma está justo detrás de Sergio; Teo está antes que Rosa; Rosa no es la cuarta. ¿Quién es el segundo?'],
      alternativas: ['Teo', 'Rosa', 'Sergio', 'Vilma', 'No se puede saber'],
      datos: [DATO_ANTES],
      solucion: [
        { texto: 'Sergio y Vilma van pegados. Rosa no es la cuarta y tiene a Teo antes: Rosa es la segunda o la tercera.' },
        { texto: 'Con Rosa tercera, Teo y la pareja Sergio, Vilma no caben. Con Rosa segunda, Teo es el primero, y Sergio y Vilma, tercero y cuarto.' },
        { texto: 'Teo, Sergio y Vilma no caben segundos sin romper una pista. «No se puede saber» no vale: queda un solo orden.' },
      ],
      respuesta: [MR('Rosa')] },
    { nivel: 3, titulo: 'Lo que es seguro',
      enunciado: ['Rosa, Sergio, Teo y Vilma hacen fila. Pistas: Rosa está antes que Teo; Teo está antes que Vilma; Sergio no es el primero. ¿Qué es seguro?'],
      alternativas: ['Sergio es el segundo', 'Vilma es la cuarta', 'Teo es el tercero', 'Rosa es la primera', 'Teo es el primero'],
      datos: [DD.seguro, DATO_ANTES],
      solucion: [
        { texto: 'Rosa, Teo y Vilma van en ese orden, y Sergio se mete en algún lugar que no sea el primero. Quedan tres órdenes:', ecuacion: ['Rosa, Sergio, Teo, Vilma', SEP, 'Rosa, Teo, Sergio, Vilma', SEP, 'Rosa, Teo, Vilma, Sergio'] },
        { texto: 'En los tres, Rosa es la primera.' },
        { texto: '«Sergio es el segundo», «Vilma es la cuarta» y «Teo es el tercero» pasan solo en algunos: son posibles. «Teo es el primero» es imposible.' },
      ],
      respuesta: [MR('Rosa es la primera')] },
    { nivel: 3, titulo: 'Certeza con tres sabores',
      enunciado: ['En una bolsa hay 6 caramelos de fresa, 4 de limón y 3 de piña. Sin mirar, ¿cuántos hay que sacar, como mínimo, para tener con certeza dos de piña?'],
      alternativas: ['2', '8', '11', '13', '12'],
      datos: [DD.peor],
      solucion: [
        { texto: 'El peor caso: salen primero los 6 de fresa y los 4 de limón.', ecuacion: ['6 + 4 = 10'] },
        { texto: 'Los dos siguientes ya son de piña.', ecuacion: ['10 + 2 = 12'] },
        { texto: '2 cuenta con la suerte; 8 olvida los de limón; 11 da una sola de piña; 13 saca todos, más de lo necesario.' },
      ],
      respuesta: [MR('12')] },
    { nivel: 3, titulo: 'Tres pasos hacia arriba',
      enunciado: ['¿Qué es de ti el hermano del padre de tu padre?'],
      alternativas: ['Tu tío abuelo', 'Tu abuelo', 'Tu tío', 'Tu primo', 'Tu bisabuelo'],
      // Lector en frío (10 dic): los nombres de parentesco van en Datos; lo que se practica es leer la cadena.
      datos: ['Todas las personas de la cadena son hombres', 'Hermano: otro hijo de tus mismos padres',
        'Tío: hermano de tu padre. Tío abuelo: hermano de tu abuelo. Bisabuelo: padre de tu abuelo'],
      solucion: [
        { texto: 'De atrás hacia adelante: el padre de tu padre es tu abuelo.' },
        { texto: 'El hermano de tu abuelo es tu tío abuelo.' },
        { texto: 'Tu abuelo se queda un paso antes. Tu tío es el hermano de tu padre, no de tu abuelo. Tu primo es el hijo de tu tío, y tu bisabuelo es el padre de tu abuelo, no su hermano.' },
      ],
      respuesta: [MR('Tu tío abuelo')] },
    { nivel: 3, titulo: 'Personas, como mínimo',
      enunciado: ['En una reunión familiar hay 2 padres, 2 hijos, 1 abuelo y 1 nieto. ¿Cuántas personas hay, como mínimo?'],
      alternativas: ['6', '4', '3', '2', '5'],
      datos: [DD.papeles],
      solucion: [
        { texto: 'Con tres generaciones en línea: el abuelo, su hijo y el hijo de este. El del medio es padre e hijo a la vez.' },
        { texto: 'Padres: el abuelo y el del medio. Hijos: el del medio y el menor, que también es el nieto.' },
        { texto: '6 cuenta cada papel como una persona; 5 y 4 juntan solo algunos papeles; con 2 hay un padre y un hijo, no dos.' },
      ],
      respuesta: [MR('3')] },
  ];

  // «En el mundo» de la idea 6. J. Schaeffer, N. Burch, Y. Björnsson, A. Kishimoto, M. Müller, R. Lake, P. Lu y
  // S. Sutphen, «Checkers Is Solved», Science 317 (2007), 1518–1522: las damas inglesas (8 × 8) terminan en empate si
  // los dos juegan sin errores; el cálculo empezó en 1989 y el juego tiene unas 5 × 10²⁰ posiciones (resumen del
  // artículo). Comprobado con el buscador el 10 dic 2026 (resúmenes; la red no dejó abrir el original): por eso «cerca
  // de» y «casi». Auditoría (10 dic): son las damas inglesas, de 8 × 8 (no las de 10 × 10), y el programa no revisó las
  // 5 × 10²⁰ posiciones (IEEE Spectrum: unas 10¹⁴); el título y el texto ya no dicen «jugada por jugada».
  const MUNDO_6 = {
    hecho: 'Las damas: un empate demostrado',
    parrafos: [
      ['En 2007, un equipo de la Universidad de Alberta, en Canadá, dirigido por Jonathan Schaeffer, publicó que las damas inglesas, de 8 × 8 casillas, terminan en empate si los dos jugadores no se equivocan nunca. En su tablero caben cerca de 5 × 10²⁰ posiciones posibles.'],
      ['No bastaba con que su programa ganara o empatara muchas partidas. Para decirlo con certeza, sus computadoras trabajaron casi 18 años y probaron que, responda lo que responda el rival, ninguno de los dos puede forzar la victoria.'],
    ],
    pregunta: {
      texto: 'Un programa de ajedrez ganó sus últimas 100 partidas. ¿Es seguro que nunca perderá?',
      opciones: [
        { id: 'c', texto: 'No: habría que mostrar que no pierde ante cualquier jugada', correcta: true },
        { id: 'cien', texto: 'Sí: 100 partidas seguidas son muchas', error: 'LGC-EJEM', siFuera: 'Bien: ganar 100 seguidas dice que juega muy bien. Pero son algunas partidas, no todas: una partida distinta podría perderla.' },
        { id: 'fuertes', texto: 'Sí, si los rivales eran muy fuertes', error: 'LGC-PROB', siFuera: 'Bien fijarte en los rivales. Pero muy probable no es seguro: seguro es que pase en todos los casos, también en los que nadie jugó.' },
      ],
      porque: 'Seguro es en todos los casos. Unos cuantos casos a favor muestran que algo es posible, no que sea seguro.',
    },
    fuente: 'J. Schaeffer y otros (2007), «Checkers Is Solved», Science 317, 1518–1522.',
    voz: 'Esto pasa de verdad: seguro es en todos los casos.',
  };

  // Figuras de Predice, Mira y la regla: los seis órdenes en papelitos; los que rompen la pista, tachados.
  const CARTEL_P = { t: 'Lía está antes que Nico.', rotulo: 'Lo único que se sabe:' };
  const papeles = desde => ORD6.map(o => Object.assign({ t: ordTxt(o) }, PISTA_P(o) ? {} : { fuera: desde }));
  const certezasIdea = {
    id: 'certezas',
    titulo: 'Juegos lógicos y certezas',
    pregunta: '¿Cuándo es seguro algo que se deduce de unas pistas?',
    temas: ['Juegos lógicos: ordenamientos, parentescos y certezas'],
    pieza: 'alg-logica',
    aprendizaje: 'Algo es seguro si pasa en todos los casos que cumplen las pistas; si pasa solo en algunos, es posible.',
    actividad: 'Ordenar la cola del quiosco hasta cumplir las dos pistas del cartel.',
    // Lee: la cola, las pistas, posible y seguro, y otros juegos; no dice qué es seguro con «Lía antes que Nico» (la Predice).
    lee: {
      tarjetas: [
        { titulo: 'La cola del quiosco', texto: 'Lía, Mario y Nico hacen cola en el quiosco del colegio. Los puestos se cuentan desde la ventanilla: 1.º, 2.º y 3.º. No sabemos en qué orden llegaron; solo tenemos unas pistas.',
          pieza: 'alg-logica', dibujo: cola(['', '', '']) },
        { titulo: 'Las pistas', texto: 'Una pista es una condición. Un orden vale si cumple todas las pistas a la vez. «Mario está antes que Lía» deja que haya alguien en medio; «justo detrás» no lo deja.' },
        { titulo: 'Posible y seguro', texto: 'Puede haber varios órdenes que cumplan las pistas. Algo es posible si pasa en alguno de ellos, y seguro si pasa en todos, sin excepción. Las palabras «con certeza» quieren decir eso mismo: seguro.' },
        { titulo: 'Qué mirar al jugar', texto: 'Toca la cola para probar otro orden. Debajo verás si cumple cada pista. Busca un orden que cumpla las dos, y pregúntate si es el único.' },
      ],
    },
    ejemplos: EJEMPLOS_6,
    juega: {
      consigna: 'Ordena la cola: toca a cualquiera de los tres para pasar al orden siguiente, y mira qué pistas se cumplen.',
      mision: {
        texto: 'Arma un orden que cumpla las dos pistas del cartel.',
        logrado: v => cumpleJ(deClave(v.orden)),
        bien: 'Listo: ese orden cumple las dos pistas. ¿Hay otro que también las cumpla?',
      },
      voz: 'Toca la cola para cambiar el orden.',
      leyenda: [{ s: '✓', t: 'el orden cumple esa pista' }, { s: '✗', t: 'el orden no la cumple' }],
      controles: [{ id: 'orden', etiqueta: 'Orden de la cola', opciones: ORD6.map(o => ({ valor: clave(o), texto: ordTxt(o) })) }],
      dibujo: v => { const o = deClave(v.orden); return cola(o, { toques: true, carteles: [{ t: PISTAS_J.map((p, k) => `${k + 1}. ${p.t}.`), rotulo: 'Pistas' }], nota: PISTAS_J.map((p, k) => ({ t: `Pista ${k + 1}: ${ok(p.f(o))}` })) }); },
      lectura: v => { const o = deClave(v.orden); return [`${ordTxt(o)}. Pista 1: ${ok(PISTAS_J[0].f(o))}; pista 2: ${ok(PISTAS_J[1].f(o))}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Otro día, de la cola de Lía, Mario y Nico se sabe una sola cosa: Lía está antes que Nico. ¿Qué es seguro?',
      datos: ['Los puestos se cuentan desde la ventanilla: 1.º, 2.º y 3.º', 'Seguro: pasa en todos los órdenes que cumplen la pista'],
      voz: '¿Pasa en todos los órdenes, o solo en uno?',
      opciones: [
        { id: 'c', texto: 'Nico no es el primero', correcta: true },
        { id: 'lia', texto: 'Lía es la primera', error: 'LGC-POS', siFuera: 'Bien: en Lía, Mario, Nico pasa. Pero en Mario, Lía, Nico, que también cumple la pista, Lía es la segunda. Es posible, no seguro.' },
        { id: 'nico', texto: 'Nico es el tercero', error: 'LGC-POS', siFuera: 'Bien: en Lía, Mario, Nico pasa. Pero en Lía, Nico, Mario, que también cumple la pista, Nico es el segundo. Es posible, no seguro.' },
        { id: 'justo', texto: 'Lía está justo antes que Nico', error: 'TAL-JUSTO-ANTES', siFuera: 'Bien leer la pista. Pero «antes que» no pide «justo antes»: en Lía, Mario, Nico hay alguien en medio y la pista se cumple igual.' },
      ],
      dibujo: cola(['', '', ''], { carteles: [CARTEL_P], nota: [{ t: '¿Qué es seguro?' }], notas: 2,
        alt: 'La cola del quiosco con tres puestos vacíos y un cartel: lo único que se sabe es que Lía está antes que Nico. Debajo: ¿qué es seguro? Dibujo de prueba.' }),
      revelar: LOG({ escena: 'cola', carteles: [CARTEL_P], lista: { titulo: 'Los 6 órdenes', items: papeles(0) },
        nota: [{ t: 'Quedan 3 órdenes.' }, { t: 'En los tres, Nico no es el primero.', color: 'f', fuerte: true }], notas: 2,
        alt: 'Los seis órdenes de Lía, Mario y Nico; tachados los tres con Nico antes que Lía. Quedan tres, y en los tres Nico no es el primero. Dibujo de prueba.' }),
      coincide: 'Coincide: en los tres órdenes que cumplen la pista, Nico tiene a Lía delante. Nunca es el primero.',
      noCoincide: 'Revisemos: lo que elegiste pasa en algún orden, pero no en todos. Seguro es lo que pasa en los tres.',
    },
    mira: {
      haz: ['Usa la pista', 'Mira qué pasa en los tres', 'Revisa si Lía es la primera', 'Revisa si Nico es el primero', 'Piensa en el peor caso'],
      pieza: 'alg-logica',
      datos: LOG({ escena: 'cola', carteles: [CARTEL_P], lista: { titulo: 'Los 6 órdenes', items: papeles(1) },
        nota: [{ t: '«Nico no es el primero»: en los 3. Seguro.', desde: 2, color: 'f', fuerte: true }, { t: '«Lía es la primera»: en 2 de 3. Posible.', desde: 3 }, { t: '«Nico es el primero»: en ninguno. Imposible.', desde: 4 }], notas: 3,
        alt: 'Los seis órdenes de Lía, Mario y Nico. La pista tacha tres. En los tres que quedan, Nico no es el primero; Lía es la primera en dos; Nico no es el primero en ninguno. Dibujo de prueba.' }).datos,
      voz: 'Seguro es en todos; posible, en alguno.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con tres personas hay seis órdenes posibles. Aquí están todos, uno por papelito.', ecuacion: ['3 · 2 · 1 = 6'] },
        { estado: { corte: 1 }, texto: 'La pista descarta los tres órdenes en que Nico está antes que Lía. Quedan tres órdenes válidos.' },
        { estado: { corte: 2 }, texto: 'En los tres que quedan, Nico tiene a Lía delante: nunca es el primero. Eso es seguro, porque pasa en todos.' },
        { estado: { corte: 3 }, texto: '«Lía es la primera» pasa en dos de los tres. Es posible, pero no seguro: basta un orden válido sin ella para descartarla.' },
        { estado: { corte: 4 }, texto: '«Nico es el primero» no pasa en ninguno: es imposible. Con certeza quiere decir seguro, y para asegurar algo se piensa en el peor caso, el que más tarda en cumplirlo.' },
        { estado: { corte: 4, final: true }, texto: 'Por ejemplo, con 3 caramelos de fresa y 2 de limón, el peor caso para sacar uno de limón empieza con los 3 de fresa; el siguiente ya es de limón.', ecuacion: ['3 + 1 = 4'] },
      ],
    },
    regla: {
      texto: 'Algo es seguro si pasa en todos los casos que cumplen las pistas; posible, si pasa en alguno; imposible, si en ninguno. Al sacar sin mirar, la certeza sale del peor caso: la suerte que más tarda en dar lo pedido. En una familia, alguien puede ser hijo y padre a la vez.',
      condicion: 'se usan solo las pistas que se dan: «antes que» no pide «justo antes», y nada se supone sin que lo digan.',
      voz: 'Seguro es en todos los casos, no en uno.',
      dibujo: LOG({ escena: 'cola', carteles: [CARTEL_P], lista: { titulo: 'Los 6 órdenes', items: papeles(0) },
        nota: [{ t: 'En los 3 que quedan, Nico no es el primero.', color: 'f', fuerte: true }], notas: 1,
        alt: 'Los seis órdenes de Lía, Mario y Nico; la pista tacha tres, y en los tres que quedan Nico no es el primero. Dibujo de prueba.' }),
    },
    mundo: MUNDO_6,
    resuelve: { generar: s => resolverCaso(TIPOS6, s) },
    ahoraTu: { voz: 'Revisa todos los casos, no solo uno.', generar: s => ahoraCaso(TIPOS6, s) },
  };

  const IDEAS = [condicional, equivalenciasIdea, operacionesIdea, potenciaIdea, cuantificadoresIdea, certezasIdea];

  // ---------- Laboratorio (mesas sin misión, con retos; ids de mesas y controles de antes: est.coleccion) ----------
  // Mesa 1 (idea 2): dos fórmulas lado a lado, fila por fila, con la fila que se arrastra.
  const pL = L('p'), qL = L('q');
  const LAB_F = {
    'p → q': SI(pL, qL), 'q → p': SI(qL, pL), '~q → ~p': SI(NO(qL), NO(pL)), '~p → ~q': SI(NO(pL), NO(qL)), '~p ∨ q': O(NO(pL), qL),
    'p ↔ q': SII(pL, qL), 'p ∧ q': Y(pL, qL), 'p ∨ q': O(pL, qL), '~(p ∧ q)': NO(Y(pL, qL)), '~p ∨ ~q': O(NO(pL), NO(qL)), 'p ∧ ~q': Y(pL, NO(qL)),
  };
  const LISTA2 = Object.keys(LAB_F);
  const valorLab = (t, a, b) => ev(LAB_F[t], { p: a, q: b });
  const FILAS = FILAS2.map(e => [e.p, e.q]);
  const filaPQ = val => FILAS.findIndex(([a, b]) => VF(a) === val.p && VF(b) === val.q);
  const tablaDos = val => tablaVerdad([LAB_F[val.f1], LAB_F[val.f2]], { resaltes: [{ f: filaPQ(val), c: 0, ancho: 4, color: 'f' }] });
  const filaDe = (g, py, n) => Math.max(0, Math.min(n - 1, Math.round((py - g.cy(0)) / (g.cy(1) - g.cy(0)))));
  const manijaFila = (datosDe, etiqueta) => ({
    id: 'fila', etiqueta, color: 'c-f',
    donde: val => { const g = TABLA().geometria(datosDe(val)); return { x: g.xs[0], y: g.cy(filaPQ(val)) }; },
    mover: (pt, val) => { const [a, b] = FILAS[filaDe(TABLA().geometria(datosDe(val)), pt.y, 4)]; return { p: VF(a), q: VF(b) }; },
  });
  // Mesa 2 (idea 3): tres conjuntos en U = {1, …, 12} y la ficha de un número que se lleva de región en región.
  const U12 = Array.from({ length: 12 }, (_, k) => k + 1);
  const en3 = n => [n % 2 === 0, n % 3 === 0, n > 6];
  const OPS3 = {
    'A ∩ B ∩ C': (a, b, c) => a && b && c, 'A ∪ B ∪ C': (a, b, c) => a || b || c, '(A ∪ B) ∩ C': (a, b, c) => (a || b) && c,
    'A ∩ (B ∪ C)': (a, b, c) => a && (b || c), 'A − (B ∪ C)': (a, b, c) => a && !(b || c), '(A ∩ B)′ ∩ C': (a, b, c) => !(a && b) && c,
  };
  const COD3 = ['000', '100', '010', '001', '110', '101', '011', '111'];
  const codigoDe = l => l.map(b => (b ? '1' : '0')).join('');
  const venn3 = () => ({
    conjuntos: [{ t: 'A', color: 'o' }, { t: 'B', color: 'i' }, { t: 'C' }], universo: 'U',
    regiones: Object.fromEntries(COD3.map(c => [c, { t: U12.filter(n => codigoDe(en3(n)) === c).join(', ') }])),
    alt: 'U = {1, …, 12}: A los pares, B los múltiplos de 3 y C los mayores que 6',
  });
  const fichaVenn = (datos, U, pertenece) => ({
    id: 'ficha', etiqueta: 'ficha del número n', color: 'c-f',
    donde: val => VENN().ficha(datos, codigoDe(pertenece(val.n))),
    mover: (pt, val) => {
      const cod = VENN().codigo(datos, pt.x, pt.y);
      if (cod === codigoDe(pertenece(val.n))) return { n: val.n };
      const ahi = U.filter(m => codigoDe(pertenece(m)) === cod).sort((u, w) => Math.abs(u - val.n) - Math.abs(w - val.n));
      return { n: ahi.length ? ahi[0] : val.n };
    },
  });
  // Mesa 3 (idea 5): el testigo x sobre la recta; los que cumplen van llenos y los que no, huecos (sin verde ni rojo).
  const PRED = {
    'x > 0': x => x > 0, 'x es par': x => x % 2 === 0, 'x² ≥ x': x => x * x >= x, 'x + 1 > x': () => true,
    'x² > 0': x => x * x > 0, 'x < 4': x => x < 4, '2x > x': x => 2 * x > x, 'x² ≠ 4': x => x * x !== 4,
  };
  const DOMS3 = { '{−3, …, 6}': [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6], '{2, 4, 6}': [2, 4, 6], '{−2, …, 3}': [-2, -1, 0, 1, 2, 3], '{1, …, 5}': [1, 2, 3, 4, 5] };
  const estadoTestigo = (val, doms) => (!doms[val.dom].includes(val.t) ? 'fuera' : PRED[val.pr](val.t) ? 'cumple' : 'falla');
  const rectaTestigo = (val, doms, rango) => {
    const D = doms[val.dom], e = estadoTestigo(val, doms);
    return {
      min: rango.min, max: rango.max, paso: 1, decimales: 0, variable: 'x', filas: 1,
      elementos: [...D.map(v => ({ tipo: 'punto', x: v, abierto: !PRED[val.pr](v) })),
        { tipo: 'punto', x: val.t, fila: 1, color: 'f', abierto: e !== 'cumple', rotulo: e === 'fuera' ? 'fuera del dominio' : e }],
      alt: `Dominio ${D.join(', ')}: cumplen ${val.pr}: ${D.filter(PRED[val.pr]).join(', ') || 'ninguno'}; testigo x = ${val.t}`,
    };
  };
  const lecturaTestigo = (val, doms) => {
    const D = doms[val.dom], k = D.filter(PRED[val.pr]).length, e = estadoTestigo(val, doms);
    return [`Cumplen ${k} de ${D.length}: ∀${NB}${k === D.length ? 'V' : 'F'}; ∃${NB}${k ? 'V' : 'F'}; con x${NB}=${NB}${f(val.t)}:${NB}${e}`];
  };
  const manijaTestigo = (doms, rango) => ({
    id: 'testigo', etiqueta: 'testigo x', color: 'c-f',
    donde: val => { const g = RECTA().geometria(rectaTestigo(val, doms, rango)); return { x: g.x(val.t), y: g.filaY(1) }; },
    mover: (pt, val) => ({ t: RECTA().geometria(rectaTestigo(val, doms, rango)).v(pt.x) }),
  });
  const LABORATORIO = [
    {
      id: 'dos-formulas', titulo: 'Dos fórmulas, fila por fila', pieza: 'alg-tabla',
      consigna: 'Elige dos fórmulas y arrastra la fila marcada. Busca dos que coincidan en las cuatro filas y dos que solo coincidan en algunas.',
      controles: [
        { id: 'f1', etiqueta: 'Fórmula 1', opciones: LISTA2.map(t => ({ valor: t, texto: t })) },
        { id: 'f2', etiqueta: 'Fórmula 2', opciones: ['~q → ~p', ...LISTA2.filter(t => t !== '~q → ~p')].map(t => ({ valor: t, texto: t })) },
        { id: 'p', etiqueta: 'p', opciones: [{ valor: 'V', texto: 'V' }, { valor: 'F', texto: 'F' }] },
        { id: 'q', etiqueta: 'q', opciones: [{ valor: 'V', texto: 'V' }, { valor: 'F', texto: 'F' }] },
      ],
      dibujo: val => ({ datos: tablaDos(val), estado: {} }),
      lectura: val => {
        const a = val.p === 'V', b = val.q === 'V', igual = FILAS.filter(([u, w]) => valorLab(val.f1, u, w) === valorLab(val.f2, u, w)).length;
        return [`Fila ${val.p}, ${val.q}: ${VF(valorLab(val.f1, a, b))} y ${VF(valorLab(val.f2, a, b))}; coinciden en ${igual} de 4`];
      },
      arrastres: [manijaFila(tablaDos, 'fila marcada: valores de p y q')],
      // Retos comprobados (docs/teoria.md §4d): cuentan con ev(), la misma tabla que pinta la pieza.
      invitaciones: [
        { texto: 'Marca la única fila donde p → q es falsa.',
          logrado: val => [val.f1, val.f2].includes('p → q') && !valorLab('p → q', val.p === 'V', val.q === 'V'),
          bien: 'Solo falla si la primera parte es verdadera y la segunda, falsa.' },
        { texto: 'Junta p → q y q → p, y marca una fila donde dan distinto.',
          logrado: val => [val.f1, val.f2].sort().join() === ['p → q', 'q → p'].sort().join()
            && valorLab(val.f1, val.p === 'V', val.q === 'V') !== valorLab(val.f2, val.p === 'V', val.q === 'V'),
          bien: 'La recíproca no dice lo mismo. ¿Y la contrarrecíproca, falla alguna vez?' },
        { texto: 'Busca dos fórmulas que no coincidan en ninguna fila.',
          logrado: val => FILAS.every(([a, b]) => valorLab(val.f1, a, b) !== valorLab(val.f2, a, b)),
          bien: 'Una es la negación de la otra: donde una dice V, la otra dice F.' },
        { texto: 'Junta dos fórmulas distintas, iguales en las cuatro filas, sin ninguna flecha.',
          logrado: val => val.f1 !== val.f2 && !/→|↔/.test(val.f1 + val.f2)
            && FILAS.every(([a, b]) => valorLab(val.f1, a, b) === valorLab(val.f2, a, b)),
          bien: 'Negar un «y» da un «o» de negaciones: eso es De Morgan.' },
      ],
    },
    {
      id: 'tres-conjuntos', titulo: 'Tres conjuntos y una ficha', pieza: 'alg-venn',
      consigna: 'U = {1, …, 12}: A pares, B múltiplos de 3 y C mayores que 6. Elige una operación y lleva la ficha por las regiones.',
      controles: [
        { id: 'op', etiqueta: 'Operación', opciones: Object.keys(OPS3).map(t => ({ valor: t, texto: t })) },
        { id: 'n', etiqueta: 'Número de la ficha', min: 1, max: 12, paso: 1, inicio: 6, decimales: 0, color: 'c-f' },
      ],
      dibujo: val => ({ datos: venn3(), estado: { sombra: COD3.filter(c => OPS3[val.op](...c.split('').map(d => d === '1'))) } }),
      lectura: val => {
        const S = U12.filter(n => OPS3[val.op](...en3(n)));
        return [`${val.op}: ${cuenta(S.length, 'elemento', 'elementos')}; el ${val.n} ${S.includes(val.n) ? 'entra' : 'no entra'}`];
      },
      arrastres: [fichaVenn(venn3(), U12, en3)],
      invitaciones: [
        { texto: 'Pon la ficha en el único número que está en los tres conjuntos.',
          logrado: val => en3(val.n).every(Boolean),
          bien: 'El 12: par, múltiplo de 3 y mayor que 6 a la vez.' },
        { texto: 'Elige A − (B ∪ C) y deja la ficha dentro de la región sombreada.',
          logrado: val => val.op === 'A − (B ∪ C)' && OPS3[val.op](...en3(val.n)),
          bien: 'Pares que no son múltiplos de 3 ni pasan de 6. ¿Cuántos quedan?' },
        { texto: 'Busca la operación con más elementos y una ficha que quede fuera.',
          logrado: val => {
            const cuantos = op => U12.filter(n => OPS3[op](...en3(n))).length;
            return cuantos(val.op) === Math.max(...Object.keys(OPS3).map(cuantos)) && !OPS3[val.op](...en3(val.n));
          },
          bien: 'Ni par, ni múltiplo de 3, ni mayor que 6: queda fuera de todo.' },
        { texto: 'Guarda dos casos con la misma ficha: dentro con una operación, fuera con otra.',
          logrado: (val, guardados) => guardados.some(g => g.n === val.n && g.op !== val.op && OPS3[g.op](...en3(g.n)) !== OPS3[val.op](...en3(val.n)))
            && guardados.some(g => g.n === val.n && g.op === val.op),
          bien: 'El número no cambia de lugar; cambia qué región pinta la operación.' },
      ],
    },
    {
      id: 'contraejemplo', titulo: 'Busca el contraejemplo', pieza: 'recta',
      consigna: 'Elige una propiedad y un dominio, y arrastra el testigo x hasta encontrar un número que la rompa, si existe.',
      controles: [
        { id: 'pr', etiqueta: 'Propiedad', opciones: Object.keys(PRED).map(t => ({ valor: t, texto: t })) },
        { id: 'dom', etiqueta: 'Dominio', opciones: Object.keys(DOMS3).map(t => ({ valor: t, texto: t })) },
        { id: 't', etiqueta: 'Testigo x', color: 'c-f', min: -3, max: 6, paso: 1, inicio: 0, decimales: 0 },
      ],
      dibujo: val => ({ datos: rectaTestigo(val, DOMS3, { min: -4, max: 7 }), estado: {} }),
      lectura: val => lecturaTestigo(val, DOMS3),
      arrastres: [manijaTestigo(DOMS3, { min: -4, max: 7 })],
      invitaciones: [
        { texto: 'Rompe «2x > x» con un testigo del dominio.',
          logrado: val => val.pr === '2x > x' && estadoTestigo(val, DOMS3) === 'falla',
          bien: 'Con x ≤ 0 el doble no supera. Un caso basta para negar el «todo».' },
        { texto: 'Rompe «x² ≠ 4» con un testigo del dominio.',
          logrado: val => val.pr === 'x² ≠ 4' && estadoTestigo(val, DOMS3) === 'falla',
          bien: '¿Encontraste el 2 o el −2? El cuadrado esconde el signo.' },
        { texto: 'En {1, …, 5}, pon el menor testigo que rompe «x < 4».',
          logrado: val => val.pr === 'x < 4' && val.dom === '{1, …, 5}' && estadoTestigo(val, DOMS3) === 'falla'
            && val.t === Math.min(...DOMS3[val.dom].filter(v => !PRED[val.pr](v))),
          bien: 'Desde el 4 ya no se cumple. ¿Y en {−2, …, 3}?' },
        { texto: 'Halla una propiedad y un dominio donde ningún número falle, sin usar «x + 1 > x».',
          logrado: val => val.pr !== 'x + 1 > x' && DOMS3[val.dom].every(PRED[val.pr]),
          bien: 'Ahí el «para todo» es verdadero. Cambia el dominio y puede caer.' },
      ],
    },
  ];

  // ---------- Glosario (una definición por curso; `simple` en las 2 a 4 palabras que cada idea estrena) ----------
  const GLOSARIO = [
    // Idea 1
    { termino: 'proposición', formas: ['proposición', 'proposiciones'], def: 'Afirmación que es verdadera o es falsa, nunca las dos cosas a la vez.',
      simple: 'Una frase de la que se puede decir «cierto» o «falso».',
      ejemplos: ['«7 es primo» es verdadera.', '«Lima queda en Chile» es falsa.', '«¿Qué hora es?» no lo es: no afirma nada.'], ver: ['condicional', 'negación'] },
    { termino: 'condicional', simbolo: 'p → q', formas: ['condicional', 'condicionales'], def: 'La unión de dos afirmaciones con «si…, entonces…». Solo es falsa con la primera verdadera y la segunda falsa.',
      simple: 'Una regla del tipo «si pasa esto, entonces pasa aquello».',
      ejemplos: ['«Si llueve, la cancha se moja».', '«Si es múltiplo de 4, es par».', 'Con p verdadera y q verdadera, p → q es verdadera.'], ver: ['recíproca', 'contrarrecíproca'] },
    { termino: 'condición suficiente', formas: ['condición suficiente', 'suficiente'], def: 'Lo que, si ocurre, ya asegura otra cosa. En p → q, que ocurra p basta para q.',
      simple: 'Lo que alcanza para que pase otra cosa.',
      ejemplos: ['Ser múltiplo de 10 alcanza para ser par.', 'Nacer en Cusco alcanza para ser peruano.', 'Sacar 20 alcanza para aprobar.'], ver: ['condición necesaria'] },
    { termino: 'condición necesaria', formas: ['condición necesaria', 'necesaria'], def: 'Lo que tiene que ocurrir para que ocurra otra cosa. En p → q, sin q no hay p.',
      simple: 'Lo que no puede faltar para que pase otra cosa.',
      ejemplos: ['Ser par no puede faltar para ser múltiplo de 10.', 'Tener DNI no puede faltar para votar.', 'Inscribirse no puede faltar para dar el examen.'], ver: ['condición suficiente'] },
    { termino: 'negación', simbolo: '~p', formas: ['negación', 'negaciones'], def: 'Lo que cambia el valor de una afirmación: de verdadera a falsa y de falsa a verdadera.',
      ejemplos: ['De «8 es par» sale «8 no es par».', '~V da F.', 'Negar dos veces deja todo como estaba.'], ver: ['proposición'] },
    // Idea 2
    { termino: 'tabla de verdad', formas: ['tabla de verdad', 'tablas de verdad'], def: 'Lista de todos los casos de V y F de las letras, con el valor de la fórmula en cada uno.'.replace('Lista de todos', 'Todos'),
      simple: 'La lista de todos los casos posibles, uno por fila.',
      ejemplos: ['Con p y q hay 4 filas: VV, VF, FV y FF.', 'Con tres letras hay 8 filas.', 'La columna de p ∧ q tiene una sola V.'], ver: ['tautología', 'equivalencia'] },
    { termino: 'equivalencia', simbolo: '≡', formas: ['equivalencia', 'equivalencias', 'equivalente', 'equivalentes'], def: 'Relación entre dos fórmulas que tienen el mismo valor en cada fila de la tabla.',
      simple: 'Dos maneras distintas de decir exactamente lo mismo.',
      ejemplos: ['~(~p) ≡ p.', 'p ∧ q ≡ q ∧ p.', '«No es cierto que no llueve» y «llueve».'], ver: ['contrarrecíproca', 'tabla de verdad'] },
    { termino: 'tautología', formas: ['tautología', 'tautologías'], def: 'Fórmula que da verdadero en todas las filas de su tabla, valgan lo que valgan las letras.',
      simple: 'Una frase que nunca puede ser falsa.',
      ejemplos: ['p ∨ ~p: llueve o no llueve.', 'p → p.', '(p ∧ q) → p.'], ver: ['contradicción', 'tabla de verdad'] },
    { termino: 'contrarrecíproca', formas: ['contrarrecíproca', 'contrarrecíprocas'], def: 'El condicional con sus dos partes cambiadas de lugar y negadas: de p → q a ~q → ~p.',
      simple: 'La misma regla, dicha desde el otro lado.',
      ejemplos: ['De «si llueve, me mojo»: «si no me mojo, no llueve».', 'De «si es múltiplo de 4, es par»: «si no es par, no es múltiplo de 4».', 'De r → s: ~s → ~r.'], ver: ['recíproca', 'equivalencia'] },
    { termino: 'recíproca', formas: ['recíproca', 'recíprocas'], def: 'El condicional con sus dos partes cambiadas de lugar: de p → q a q → p.',
      ejemplos: ['De «si llueve, me mojo»: «si me mojo, llueve».', 'De «si es múltiplo de 4, es par»: «si es par, es múltiplo de 4».', 'De r → s: s → r.'], ver: ['contrarrecíproca'] },
    { termino: 'contradicción', formas: ['contradicción', 'contradicciones'], def: 'Fórmula que da falso en todas las filas de su tabla, valgan lo que valgan las letras.',
      ejemplos: ['p ∧ ~p: llueve y no llueve a la vez.', '~(p ∨ ~p).', '«Es par y es impar».'], ver: ['tautología'] },
    // Idea 3
    { termino: 'conjunto', formas: ['conjunto', 'conjuntos'], def: 'Colección bien definida de objetos: de cada objeto se sabe si está o no está en ella.',
      simple: 'Un grupo donde está claro quién entra y quién no.',
      ejemplos: ['Los inscritos en el taller de ajedrez.', 'Las vocales: {a, e, i, o, u}.', 'Los números pares menores que 10: {2, 4, 6, 8}.'], ver: ['subconjunto', 'cardinal'] },
    { termino: 'unión', simbolo: 'A ∪ B', formas: ['unión', 'uniones'], def: 'Los elementos que están en un grupo, en el otro o en ambos, contados una sola vez.',
      simple: 'Juntar dos listas sin repetir a nadie.',
      ejemplos: ['{1, 2} ∪ {2, 3} = {1, 2, 3}.', 'Los que juegan fútbol o vóley.', '{a} ∪ {b} = {a, b}.'], ver: ['intersección'] },
    { termino: 'intersección', simbolo: 'A ∩ B', formas: ['intersección', 'intersecciones'], def: 'Los elementos que están en los dos grupos a la vez.',
      simple: 'Lo que dos listas tienen en común.',
      ejemplos: ['{1, 2, 3} ∩ {2, 3, 4} = {2, 3}.', 'Los que juegan fútbol y también vóley.', '{1, 2} ∩ {3, 4} no tiene elementos.'], ver: ['unión'] },
    { termino: 'complemento', simbolo: 'A′', formas: ['complemento', 'complementos'], def: 'Lo que está en el universo y no está en el grupo dado.',
      simple: 'Los que quedaron fuera de la lista.',
      ejemplos: ['U = {1, …, 6} y A = {1, 2}: A′ = {3, 4, 5, 6}.', 'Los alumnos del salón que no juegan fútbol.', 'El complemento de los pares, entre los enteros: los impares.'], ver: ['conjunto'] },
    { termino: 'cardinal', simbolo: 'n(A)', formas: ['cardinal', 'cardinales'], def: 'El número de elementos distintos que tiene un grupo.',
      ejemplos: ['n({2, 3, 3, 5}) = 3: el 3 repetido se cuenta una vez.', 'n({a, e, i, o, u}) = 5.', 'Un taller con 9 inscritos tiene cardinal 9.'], ver: ['conjunto potencia'] },
    // Idea 4
    { termino: 'subconjunto', simbolo: 'A ⊂ B', formas: ['subconjunto', 'subconjuntos'], def: 'Grupo cuyos elementos están todos dentro de otro. El que no tiene elementos y el mismo grupo también cuentan.',
      simple: 'Una selección hecha con elementos de otro grupo.',
      ejemplos: ['{2, 5} ⊂ {2, 3, 5}.', 'Las vocales son parte de las letras.', '{7} no es parte de {2, 3, 5}: el 7 no está.'], ver: ['conjunto potencia'] },
    { termino: 'conjunto vacío', simbolo: '∅', formas: ['conjunto vacío', 'vacío'], def: 'El que no tiene ningún elemento. Se escribe ∅ o { }.',
      simple: 'Una lista sin nadie anotado.',
      ejemplos: ['Los meses de 35 días.', 'Los números pares que terminan en 7.', 'n(∅) = 0.'], ver: ['subconjunto'] },
    { termino: 'conjunto potencia', simbolo: 'P(A)', formas: ['conjunto potencia'], def: 'El que reúne todas las selecciones posibles de elementos de A, desde ninguna hasta todas.',
      simple: 'La lista de todas las selecciones que se pueden hacer.',
      ejemplos: ['A = {2, 5}: P(A) = {∅, {2}, {5}, {2, 5}}.', 'A = {7}: P(A) = {∅, {7}}.', 'Los elementos de P(A) son grupos, no números.'], ver: ['subconjunto', 'cardinal'] },
    // Idea 5
    { termino: 'cuantificador', simbolo: '∀, ∃', formas: ['cuantificador', 'cuantificadores'], def: 'Expresión que dice a cuántos elementos alcanza una afirmación: «para todo» (∀) o «existe al menos uno» (∃).',
      simple: 'La palabra que dice a cuántos les toca: todos o alguno.',
      ejemplos: ['«Todos los días tienen 24 horas».', '«Algún mes tiene 28 días».', '∃x ∈ {1, 2, 3}: x > 2.'], ver: ['contraejemplo', 'dominio'] },
    { termino: 'contraejemplo', formas: ['contraejemplo', 'contraejemplos'], def: 'Un caso que no cumple lo que se afirma de todos. Uno solo hace falsa la afirmación.',
      simple: 'El caso que muestra que una regla no vale siempre.',
      ejemplos: ['El 2 es primo y par: tumba «todo primo es impar».', 'El 0 tumba «todo número al cuadrado es mayor que 0».', 'Febrero tumba «todos los meses tienen 30 días o más».'], ver: ['cuantificador'] },
    { termino: 'dominio', def: 'El grupo de valores que puede tomar la variable.',
      ejemplos: ['Dominio {1, …, 5}: x solo vale 1, 2, 3, 4 o 5.', 'En «todo alumno del salón», el salón.', 'En ∀x ∈ A, es A.'] },
    // Idea 6
    { termino: 'certeza', formas: ['certeza', 'certezas'], def: 'Seguridad de que algo se cumple pase lo que pase, sin depender de la suerte.',
      simple: 'Estar seguro del todo, salga lo que salga.',
      ejemplos: ['Con 13 personas, dos cumplen años el mismo mes.', 'Con 3 medias de dos colores, hay un par del mismo color.', 'Con 8 días, dos caen el mismo día de la semana.'], ver: ['peor caso'] },
    { termino: 'peor caso', formas: ['peor caso', 'peores casos'], def: 'La suerte más desfavorable: todo lo que puede salir sin que se logre la meta.',
      simple: 'Cuando todo sale al revés de lo que quieres.',
      ejemplos: ['Querer una media blanca y sacar primero todas las negras.', 'Querer un as y voltear antes todas las demás cartas.', 'Probar la llave correcta al final.'], ver: ['certeza'] },
  ];

  // ---------- Unidad ----------
  const LETRAS = {
    p: 'la primera proposición', q: 'la segunda proposición', r: 'una tercera proposición', s: 'una cuarta proposición',
    V: 'verdadero', F: 'falso',
    A: 'el primer conjunto', B: 'el segundo conjunto', C: 'un tercer conjunto', U: 'el universo: el conjunto de todo lo que se considera',
    P: 'P(A): el conjunto potencia de A', n: 'n(A): el número de elementos de A; o un entero cualquiera, si se dice',
    x: 'un elemento cualquiera del conjunto',
    m: 'la mayonesa (idea 4)', k: 'el kétchup (idea 4)', t: 'la salsa tártara (idea 4)', g: 'la salsa golf (idea 4)',
    I: 'la primera afirmación de una lista (I, II, III)',
  };
  const HISTORIA = {
    texto: 'En 1854, George Boole publicó «Las leyes del pensamiento»: trató las afirmaciones con un álgebra, con reglas para combinarlas. Las letras, los signos y las tablas que usamos hoy son una presentación moderna. La idea de fondo sigue igual: revisar todos los casos posibles antes de aceptar una conclusión.',
    pregunta: '¿Cómo sabrías que una conclusión vale siempre?',
    fuente: { titulo: 'O’Connor y Robertson, George Boole — MacTutor, Universidad de St Andrews', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Boole/' },
  };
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
      if (!primeros) { primeros = new Set(); for (let q = 0; q < 12; q++) primeros.add(normal(idea.ahoraTu.generar(q).pregunta)); }
      for (let j = 0; j < 60; j++) { const c = baseR(s + 1260 * j); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  return {
    unidad: 'algebra.logica-y-conjuntos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/alg-logica.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-venn.js', '/nucleo/kit/piezas/recta.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/app/sala/holo-barrio.js', '/contenido/escenas/algebra/logica-y-conjuntos.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LABORATORIO,
    glosario: GLOSARIO,
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea).
    laboratorioIdeas: {
      'dos-formulas': ['equivalencias'],
      'tres-conjuntos': ['operaciones'],
      'contraejemplo': ['cuantificadores'],
    },
    ideas: IDEAS,
  };
});
