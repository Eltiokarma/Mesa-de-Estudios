/*
 * Teoría de «Números reales e intervalos» (algebra.numeros-reales), rama «Lógica y números reales» de Álgebra: después de
 * «Lógica, conjuntos y juegos lógicos»; la piden «Inecuaciones», «Funciones» y las demás unidades que escriben intervalos.
 *
 * Etapa 18 del método delegado (22 dic 2026; docs/etapa18/propuesta-algebra.md, con sus «Decisiones tomadas»). Cinco
 * ideas: 1 «Desigualdades» (`orden`: dos termómetros del altiplano) · 2 «Intervalos» (`notacion`: la ficha de un taller) ·
 * 3 «Unión, intersección y diferencia» (`intervalos`: dos letreros) · 4 «Dónde cae una expresión» (`acotar`: la balanza
 * del mercado) · 5 «Cotas, supremo y máximo» (`acotados`: la cinta métrica). Se conservan los ids `orden` (con otra
 * Predice), `intervalos` y `acotados` (misma pregunta y mismos ids de opción, con la notación nueva); sale
 * `tabla-operacion` (la enseña Diagramas de flujo, de RM) y entran `notacion` y `acotar`. El avance: REHECHAS_E6 de
 * nucleo/avance.js (marcas prediccionNRE y estudiadaNRE). Los objetos son de la pieza nueva alg-reales (de prueba).
 *
 * Intervalos con la notación del curso (Inecuaciones, Funciones, inecuaciones-planteo y San Marcos): ⟨a; b⟩ abierto,
 * [a; b] cerrado, «;» entre los extremos, ∞ siempre con ⟨ o ⟩, ∪ para juntar, ∩ para lo común, A − B, A′ (como en
 * «Lógica, conjuntos y juegos lógicos»), ∅ vacío y ℝ todos los reales. Letras: la tabla entera va en `letras`.
 * REGLA DE COLORES DE LA UNIDAD (docs/molde-unidad.md §5b; propuesta, «Notación, letras y colores»), en COLORES:
 *   - naranja (c-o): a, el primer número que se compara o el extremo izquierdo; A; S; el intervalo dado de x (idea 4);
 *   - turquesa (c-i): b, el segundo número o el extremo derecho; B; las cotas superiores;
 *   - violeta (c-f): x, el número cualquiera; el resultado de una operación y lo que se pide;
 *   - tinta: k, m y c. Ni carmín ni verde (la prueba propia lo comprueba).
 *
 * Errores: NR-01 (entre dos decimales próximos no hay otro; documentado: Vamvakoussi y Vosniadou, 2004) y NR-05 a NR-13
 * (hipótesis) de docs/investigacion/etapas-17-20/algebra.numeros-reales.md. Los TRE-* son hipótesis de diseño (los de
 * cada idea en su comentario). Práctica: plantillas/reales-practica/ (tipos por idea). Las escenas viejas numeros-reales e
 * inecuaciones-planteo van a «Más mesas del tema».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const f = (n, d = 3) => Kit.formatear(n, d);
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r();
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.uno = l => l[Math.floor(r() * l.length)];
    r.noCero = (lo, hi) => { let v = 0; while (v === 0) v = lo + Math.floor(r() * (hi - lo + 1)); return v; };
    r.mezclar = l => { const z = l.slice(); for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; } return z; };
    return r;
  }
  const plano = t => Kit.plano(t);
  // Opciones distintas por su texto (la correcta primero), hasta cuatro, en tinta (el color queda en la solución).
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
  // Un caso con las opciones distintas que pide (4, o las que diga _minimo).
  function conOpciones(caso, r) {
    for (let i = 0; i < 300; i++) { const c = caso(r); if (c && c.opciones.length >= (c._minimo || 4)) return c; }
    throw new Error(`${caso.name}: no salieron opciones distintas`);
  }
  const mcd = (p, q) => (q ? mcd(q, p % q) : Math.abs(p));
  // Fracción reducida como texto: «3», «−3/2».
  function fr(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = mcd(Math.abs(n), d) || 1; n /= g; d /= g;
    return d === 1 ? f(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  }
  const q = v => f(v);
  const par = v => (v < 0 ? `(${f(v)})` : f(v));
  const SEP = '   ;   ';   // separa dos relaciones: la app pone cada una en su renglón (Gerson: una ecuación por línea)

  // ---------- Colores de la unidad: un color fijo por magnitud (cabecera; lo comprueba la prueba propia) ----------
  const COLORES = {
    'primer número': 'o', 'intervalo A': 'o', 'conjunto S': 'o', 'intervalo de x': 'o',
    'segundo número': 'i', 'intervalo B': 'i', 'cota superior': 'i',
    'número x': 'f', 'resultado': 'f',
  };
  const ficha = mg => t => ({ v: `c-${COLORES[mg]}`, t: String(t), m: mg });
  const NA = ficha('primer número'), NB = ficha('segundo número'), IA = ficha('intervalo A'), IB = ficha('intervalo B');
  const SS = ficha('conjunto S'), IX = ficha('intervalo de x'), CS = ficha('cota superior'), X = ficha('número x'), RES = ficha('resultado');
  const a = NA('a'), b = NB('b'), x = X('x');
  // La letra de una alternativa, en negrita y en tinta (Gerson, mesa del 17 nov); el U+2060 evita que se lea como variable.
  const letra = L => ({ negrita: `${L}\u2060` });

  // ---------- Intervalos y conjuntos ----------
  // Un trozo: { a, b, ca, cb } (a o b null: −∞ o +∞; ca y cb: el extremo entra). Un conjunto: lista de trozos ordenada.
  // ta y tb (opcionales): el extremo escrito como fracción («1/5»), en la idea 4.
  const ea = I => (I.ta !== undefined ? I.ta : q(I.a)), eb = I => (I.tb !== undefined ? I.tb : q(I.b));
  // Entre los extremos va un espacio que no se parte: un intervalo no se corta entre dos renglones.
  const trozo = I => (I.a !== null && I.b !== null && I.a === I.b ? `{${ea(I)}}`
    : `${I.a === null ? '⟨−∞' : (I.ca ? '[' : '⟨') + ea(I)};\u00a0${I.b === null ? '+∞⟩' : eb(I) + (I.cb ? ']' : '⟩')}`);
  const conjunto = l => (!l.length ? '∅' : l.length === 1 && l[0].a === null && l[0].b === null ? 'ℝ' : l.map(trozo).join(' ∪ '));
  const T = (a1, ca, b1, cb) => ({ a: a1, ca: !!ca, b: b1, cb: !!cb });
  const esta = (I, v) => (I.a === null || v > I.a || (v === I.a && I.ca)) && (I.b === null || v < I.b || (v === I.b && I.cb)) && !(I.a !== null && I.b !== null && I.a > I.b);
  const estaL = (L, v) => L.some(I => esta(I, v));
  // Rearma un conjunto a partir de quién pertenece: se miran los extremos de todos los trozos y un punto de cada tramo.
  function armar(pert, puntos) {
    const C = [...new Set(puntos.filter(p => p !== null && p !== undefined))].sort((p, r) => p - r);
    const medio = (p, r) => (p === null ? (r === null ? 0 : r - 1) : r === null ? p + 1 : (p + r) / 2);
    const items = [];
    for (let i = 0; i <= C.length; i++) {
      const lo = i ? C[i - 1] : null, hi = i < C.length ? C[i] : null;
      items.push({ seg: true, a: lo, b: hi, ok: pert(medio(lo, hi)) });
      if (hi !== null) items.push({ seg: false, c: hi, ok: pert(hi) });
    }
    const out = []; let cur = null;
    for (const it of items) {
      if (!it.ok) { if (cur) out.push(cur); cur = null; continue; }
      if (it.seg) { if (cur && cur.b === it.a && it.a !== null) { cur.b = it.b; cur.cb = false; } else { if (cur) out.push(cur); cur = { a: it.a, ca: false, b: it.b, cb: false }; } }
      else if (cur && cur.b === it.c) cur.cb = true; else { if (cur) out.push(cur); cur = { a: it.c, ca: true, b: it.c, cb: true }; }
    }
    if (cur) out.push(cur);
    return out;
  }
  const ext = (...Ls) => Ls.flat().flatMap(I => [I.a, I.b]);
  const inter = (L, M) => armar(v => estaL(L, v) && estaL(M, v), ext(L, M));
  const union = (L, M) => armar(v => estaL(L, v) || estaL(M, v), ext(L, M));
  const menos = (L, M) => armar(v => estaL(L, v) && !estaL(M, v), ext(L, M));
  const compl = L => armar(v => !estaL(L, v), ext(L));
  // Cuántos enteros tiene un trozo acotado.
  const enteros = I => { let n = 0; for (let k = Math.ceil(I.a) - 1; k <= Math.floor(I.b) + 1; k++) if (esta(I, k)) n++; return n; };

  // ---------- Figuras: la recta (pieza recta) y los objetos (pieza alg-reales) ----------
  const RECTA = () => Kit.piezas.recta;
  const enRecta = (datos, v, fila) => { const g = RECTA().geometria(datos); return { x: g.x(v), y: g.filaY(fila) }; };
  // Las manijas de arrastre son siempre un aro hueco, y en esta unidad hueco quiere decir «no entra» (segundo lector en
  // frío, 23 dic). Donde el punto arrastrado es el extremo de un tramo, la manija va sobre el eje (fila 0), al pie de la
  // guía, y el extremo se queda en su fila, lleno o hueco según su corchete.
  const EJE = 0;
  const deRecta = (datos, px) => RECTA().geometria(datos).v(px);
  const recta = (min, max, elementos, alt, o = {}) => Object.assign({ min, max, paso: o.paso || 1, cada: o.cada || (max - min > 12 ? 2 : 1), decimales: o.decimales || 0,
    variable: o.variable || 'x', variableAlFinal: true, color: o.color || 'f', filas: o.filas || 2, elementos, alt }, o.enunciado ? { enunciado: o.enunciado } : {});
  const RF = (min, max, elementos, alt, o) => ({ pieza: 'recta', datos: recta(min, max, elementos, alt, o), estado: {} });
  // Los trozos de un conjunto como elementos de la recta (un número suelto va como punto).
  const trozos = (L, color, fila, rot, desde) => L.map((I, k) => (I.a !== null && I.a === I.b
    ? { tipo: 'punto', x: I.a, color, fila, rotulo: k ? '' : rot, desde }
    : { tipo: 'intervalo', a: I.a, b: I.b, ca: !!I.ca, cb: !!I.cb, color, fila, rotulo: k ? '' : rot, desde }));
  const OBJ = (datos) => ({ pieza: 'alg-reales', datos, estado: {} });

  // Datos que se repiten (contrato, punto 13: herramientas, no el paso hecho).
  const DD = {
    recta: 'En la recta numérica, el menor de dos números queda a la izquierda',
    sumar: 'Sumar o restar el mismo número en los dos lados conserva el sentido de una desigualdad',
    positivo: 'Multiplicar o dividir los dos lados entre un positivo conserva el sentido',
    negativo: 'Multiplicar o dividir los dos lados entre un negativo invierte el sentido: < pasa a > y ≤ pasa a ≥',
    sumarDos: 'Dos desigualdades del mismo sentido se pueden sumar lado a lado',
    corchete: 'Con [ o ], el extremo entra en el intervalo; con ⟨ o ⟩, no entra',
    infinito: '∞ no es un número, así que el lado del infinito va siempre con ⟨ o con ⟩',
    entero: 'Los enteros son …, −2, −1, 0, 1, 2, …: números sin parte decimal',
    inter: 'A ∩ B: los números que están en A y en B a la vez',
    union: 'A ∪ B: los números que están en A, en B o en los dos',
    menos: 'A − B: los números de A que no están en B',
    compl: 'A′: los números reales que no están en A',
    extremos: 'Si x está en un intervalo, kx + m está entre los valores que toma en los dos extremos',
    inverso: 'Entre números positivos, el mayor tiene el inverso menor: 3 < 4, pero 1/3 > 1/4',
    cota: 'Una cota superior de S es un número que ningún elemento de S supera',
    supremo: 'El supremo de S es la menor de sus cotas superiores; si pertenece a S, es su máximo',
    medio: 'El punto medio de p y q es (p + q)/2, y está entre los dos',
  };

  // «Ahora tú» y «Así se resuelve» salen de los mismos tipos (cada caso trae opciones y pasos); la semilla de «Así se
  // resuelve» va + 900. _v guarda los números del caso para la prueba propia, que rehace la respuesta por otro camino.
  function ahoraCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 17));
    return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujoAhora, opciones: c.opciones, solucion: c.solucion, _v: c._v };
  }
  function resolverCaso(TIPOS, s) {
    const c = conOpciones(TIPOS[s % TIPOS.length], azar(s + 900));
    return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo, pasos: c.pasos, respuesta: c.respuesta, _v: c._v };
  }

  // ---------- Idea 1: desigualdades (dos termómetros del altiplano) ----------
  // Objeto: dos termómetros, −8 °C y −3 °C (Lee). Cambia: a, b y el factor k. · Permanece: que a y b se multiplican por el
  // mismo k. · Progresa: si k·a queda a la izquierda o a la derecha de k·b. · Se reserva: restar de un número (5 − a,
  // la predicción) y sumar desigualdades (Mira). · Debe verse: con k negativo, los dos puntos cambian de lugar.
  // Errores: NR-05 ordena negativos por sus cifras · NR-06 multiplica por un negativo y conserva el sentido (hipótesis) ·
  // TRE-DEPENDE cree que el sentido depende del signo de a y b · TRE-VOLTEA-POSITIVO invierte con un positivo ·
  // TRE-IGUALES cree que con el mismo k y m quedan iguales · TRE-AL-REVES ordena de mayor a menor · TRE-SIN-SIGNO ordena
  // sin mirar el signo · TRE-RESTA-DOS resta dos desigualdades · TRE-PRODUCTO-DOS las multiplica · TRE-CRUZA suma cruzado.
  const VUELTA = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  const mon = (k, L) => `${k === 1 ? '' : k === -1 ? '−' : f(k)}${L}`;
  const cadena = l => l.map(v => f(v)).join(' < ');

  function casoOrdenar(r) {
    const n1 = -r.ent(2, 9), n2 = -(r.ent(1, 8) + r.ent(1, 9) / 10), n3 = -r.ent(1, 9) / 10, n4 = r() < 0.5 ? r.ent(1, 9) / 10 : r.ent(1, 5);
    const todos = [n1, n2, n3, n4];
    if (new Set(todos.map(Math.abs)).size < 4) return null;
    const orden = todos.slice().sort((p, s) => p - s), neg = orden.filter(v => v < 0), pos = orden.filter(v => v > 0);
    const cifras = [...neg.slice().sort((p, s) => Math.abs(p) - Math.abs(s)), ...pos];
    const signo = todos.slice().sort((p, s) => Math.abs(p) - Math.abs(s));
    const lista = r.mezclar(todos);
    const puntos = (desde) => orden.map(v => ({ tipo: 'punto', x: v, color: 'f', fila: 1, rotulo: f(v), desde }));
    const lo = Math.floor(orden[0]) - 1, hi = Math.ceil(orden[3]) + 1;
    return {
      pregunta: [`Ordena de menor a mayor: ${lista.map(v => f(v)).join('; ')}.`],
      datos: [DD.recta, 'Un negativo está a la izquierda del 0, y un positivo, a la derecha'],
      opciones: distintas([
        { id: 'c', texto: cadena(orden), correcta: true },
        { id: 'cifras', texto: cadena(cifras), error: 'NR-05', siFuera: `Bien poner primero los negativos. Pero entre negativos, el menor es el más lejano del cero: ${f(neg[0])} está a la izquierda de ${f(neg[neg.length - 1])}.` },
        { id: 'reves', texto: cadena(orden.slice().reverse()), error: 'TRE-AL-REVES', siFuera: `Bien comparar cada par. Pero se pidió de menor a mayor: ${f(orden[0])} va primero, porque está más a la izquierda en la recta.` },
        { id: 'signo', texto: cadena(signo), error: 'TRE-SIN-SIGNO', siFuera: `Bien ordenar por tamaño. Pero el signo cuenta: ${f(neg[0])} es menor que ${f(pos[0])}, porque está a la izquierda del cero.` },
      ]),
      solucion: { texto: 'En la recta, el menor queda a la izquierda; entre negativos, es menor el que está más lejos del cero.', ecuacion: [cadena(orden)] },
      pasos: [
        { tipo: 'pide', texto: 'Piden los cuatro números de menor a mayor, como quedan en la recta de izquierda a derecha.' },
        { tipo: 'datos', texto: `Hay ${neg.length} negativos y ${pos.length === 1 ? 'un positivo' : `${pos.length} positivos`}.` },
        { tipo: 'regla', texto: 'Todo negativo es menor que todo positivo. Entre dos negativos, es menor el que está más lejos del cero.' },
        { tipo: 'cuentas', texto: 'Los negativos van primero, del más lejano del cero al más cercano.', ecuacion: [cadena(neg)] },
        { tipo: 'sentido', texto: `Después va ${pos.length === 1 ? 'el positivo, a la derecha' : 'los positivos, a la derecha'} del cero. En la recta se leen de izquierda a derecha.`, ecuacion: [cadena(orden)],
          dibujo: RF(lo, hi, puntos(0), `Recta con los cuatro números: ${cadena(orden)}`, { filas: 1, decimales: 1 }) },
      ],
      respuesta: [RES(cadena(orden))],
      _v: { tipo: 'ordenar', todos },
    };
  }
  // k·L + m con su forma: «−3a + 2» o «2 − 3a».
  const expr = (k, m, forma) => L => (forma === 'km' ? `${mon(k, L)} ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}` : `${f(m)} ${k > 0 ? '+' : '−'} ${mon(Math.abs(k), L)}`);
  function casoAfin(r) {
    const k = (r() < 0.6 ? -1 : 1) * r.ent(2, 6), m = r.noCero(-9, 9), forma = r.uno(['km', 'mk']), E = expr(k, m, forma);
    const rel = k > 0 ? '<' : '>', v0 = m, v1 = k + m;
    return {
      pregunta: ['Si ', a, ' < ', b, `, ¿qué relación hay entre ${E('a')} y ${E('b')}?`],
      datos: [DD.sumar, DD.positivo, DD.negativo],
      opciones: distintas([
        { id: 'c', texto: `${E('a')} ${rel} ${E('b')}`, correcta: true },
        { id: 'voltea', texto: `${E('a')} ${VUELTA[rel]} ${E('b')}`, error: k < 0 ? 'NR-06' : 'TRE-VOLTEA-POSITIVO',
          siFuera: k < 0 ? `Bien que sumar ${f(m)} no cambia el orden. Pero ${f(k)} es negativo: con a = 0 y b = 1 quedan ${f(v0)} y ${f(v1)}, y ${f(v0)} > ${f(v1)}.`
            : `Bien mirar el número que multiplica. Pero ${f(k)} es positivo y conserva el orden: con a = 0 y b = 1 quedan ${f(v0)} y ${f(v1)}, y ${f(v0)} < ${f(v1)}.` },
        { id: 'depende', texto: 'Depende de los signos de a y b', error: 'TRE-DEPENDE',
          siFuera: `Bien desconfiar de los negativos. Pero el orden solo depende del signo de ${f(k)}: con a = −2 y b = −1 quedan ${f(-2 * k + m)} y ${f(-k + m)}, y ${f(-2 * k + m)} ${rel} ${f(-k + m)}.` },
        { id: 'iguales', texto: `${E('a')} = ${E('b')}`, error: 'TRE-IGUALES',
          siFuera: `Bien que las dos usan el mismo ${f(k)} y el mismo ${f(m)}. Pero a y b son distintos: con a = 0 y b = 1 quedan ${f(v0)} y ${f(v1)}, que no son iguales.` },
      ]),
      solucion: { texto: `Se multiplica a < b por ${f(k)}${k < 0 ? ', negativo: el sentido se invierte' : ', positivo: el sentido se queda'}; sumar ${f(m)} no lo cambia.`,
        ecuacion: [`${mon(k, 'a')} ${rel} ${mon(k, 'b')}`, SEP, `${E('a')} ${rel} ${E('b')}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden comparar ${E('a')} con ${E('b')} sabiendo solo que a es menor que b.` },
        { tipo: 'datos', texto: `Las dos expresiones multiplican por ${f(k)}, que es ${k < 0 ? 'negativo' : 'positivo'}, y les suman ${f(m)}.` },
        { tipo: 'regla', texto: 'Multiplicar los dos lados por un negativo invierte el sentido, y por un positivo lo conserva. Sumar el mismo número no lo cambia.' },
        { tipo: 'cuentas', texto: `Multiplico a < b por ${f(k)}${k < 0 ? ' e invierto el sentido' : ''}; después sumo ${f(m)} a los dos lados.`,
          ecuacion: [`${mon(k, 'a')} ${rel} ${mon(k, 'b')}`, SEP, `${E('a')} ${rel} ${E('b')}`] },
        { tipo: 'sentido', texto: `Pruebo con a = 0 y b = 1: las expresiones dan ${f(v0)} y ${f(v1)}, y se cumple ${f(v0)} ${rel} ${f(v1)}.` },
      ],
      respuesta: [RES(`${E('a')} ${rel} ${E('b')}`)],
      _v: { tipo: 'afin', k, m, forma },
    };
  }
  // Nivel examen: dónde está a + c o a − c si se sabe entre qué números están a y c (se suman lado a lado; para restar,
  // primero se multiplica por −1 la de c).
  function casoSumarDos(r) {
    const p1 = r.ent(-4, 4), q1 = p1 + r.ent(2, 6), p2 = r.ent(-3, 5), q2 = p2 + r.ent(1, 5), resta = r() < 0.55;
    const op = resta ? '−' : '+', E = `a ${op} c`;
    const dob = (lo, hi) => `${f(Math.min(lo, hi))} < ${E} < ${f(Math.max(lo, hi))}`;
    const bien = resta ? [p1 - q2, q1 - p2] : [p1 + p2, q1 + q2];
    const malas = resta ? [
      { id: 'resta', v: [p1 - p2, q1 - q2], error: 'TRE-RESTA-DOS', siFuera: `Bien restar. Pero restar el menor con el menor no vale: a − c es lo más chico cuando a es chico y c es grande, ${f(p1)} − ${par(q2)} = ${f(p1 - q2)}.` },
      { id: 'suma', v: [p1 + p2, q1 + q2], error: 'TRE-SUMA', siFuera: `Bien operar lado a lado. Pero se pide a − c, no a + c: primero se multiplica ${f(p2)} < c < ${f(q2)} por −1 y se invierte.` },
      { id: 'un-lado', v: [p1 - q2, q1 - q2], error: 'TRE-UN-LADO', siFuera: `Bien el ${f(p1 - q2)}. Pero a − c es lo más grande cuando c es lo más chico: ${f(q1)} − ${par(p2)} = ${f(q1 - p2)}.` },
    ] : [
      { id: 'resta', v: [p1 - p2, q1 - q2], error: 'TRE-RESTA-DOS', siFuera: `Bien juntar el menor con el menor. Pero se pide a + c: se suma, ${f(p1)} + ${par(p2)} = ${f(p1 + p2)}.` },
      { id: 'producto', v: [p1 * p2, q1 * q2], error: 'TRE-PRODUCTO-DOS', siFuera: `Bien juntar las dos desigualdades. Pero se pide a + c, y se suman: ${f(p1)} + ${par(p2)} = ${f(p1 + p2)}.` },
      { id: 'cruza', v: [p1 + q2, q1 + p2], error: 'TRE-CRUZA', siFuera: `Bien sumar. Pero el menor va con el menor: ${f(p1)} + ${par(p2)} = ${f(p1 + p2)} y ${f(q1)} + ${par(q2)} = ${f(q1 + q2)}.` },
    ];
    if (malas.some(z => z.v[0] === z.v[1]) || !p2 || !q2) return null;   // sin sumandos 0 en las cuentas
    const enun = ['Si ', f(p1), ' < ', a, ' < ', f(q1), ` y ${f(p2)} < c < ${f(q2)}, ¿entre qué números está ${E}?`];
    return {
      pregunta: enun,
      datos: resta ? [DD.sumarDos, DD.negativo] : [DD.sumarDos],
      opciones: distintas([
        { id: 'c', texto: dob(...bien), correcta: true },
        ...malas.map(z => ({ id: z.id, texto: dob(...z.v), error: z.error, siFuera: z.siFuera })),
      ]),
      solucion: resta ? { texto: `Se multiplica ${f(p2)} < c < ${f(q2)} por −1, invirtiendo, y se suma con la de a.`, ecuacion: [`${f(-q2)} < −c < ${f(-p2)}`, SEP, dob(...bien)] }
        : { texto: 'Se suman lado a lado: los menores con los menores y los mayores con los mayores.', ecuacion: [dob(...bien)] },
      pasos: [
        { tipo: 'pide', texto: `Piden entre qué números está ${E}, sabiendo entre qué números están a y c.` },
        { tipo: 'datos', texto: `a está entre ${f(p1)} y ${f(q1)}; c está entre ${f(p2)} y ${f(q2)}.` },
        { tipo: 'regla', texto: resta ? 'Dos desigualdades del mismo sentido se suman lado a lado. Para restar c, primero se multiplica su desigualdad por −1, y el sentido se invierte.'
          : 'Dos desigualdades del mismo sentido se suman lado a lado: los menores con los menores y los mayores con los mayores.' },
        ...(resta ? [{ tipo: 'cuentas', texto: `Multiplico ${f(p2)} < c < ${f(q2)} por −1 e invierto el sentido.`, ecuacion: [`${f(-q2)} < −c < ${f(-p2)}`] }] : []),
        { tipo: 'cuentas', texto: resta ? 'Sumo lado a lado con la desigualdad de a.' : 'Sumo lado a lado las dos desigualdades.',
          ecuacion: [resta ? `${f(p1)} + ${par(-q2)} < a − c < ${f(q1)} + ${par(-p2)}` : `${f(p1)} + ${par(p2)} < a + c < ${f(q1)} + ${par(q2)}`, SEP, dob(...bien)] },
        { tipo: 'sentido', texto: `Pruebo con a = ${f((p1 + q1) / 2)} y c = ${f((p2 + q2) / 2)}: ${E} da ${f(resta ? (p1 + q1) / 2 - (p2 + q2) / 2 : (p1 + q1) / 2 + (p2 + q2) / 2)}, que está entre ${f(bien[0])} y ${f(bien[1])}.` },
      ],
      respuesta: [RES(dob(...bien))],
      _v: { tipo: 'sumarDos', p1, q1, p2, q2, resta },
    };
  }
  // El primero es el de la regla (multiplicar por un negativo invierte): el lector en frío del 23 dic sintió «otro tema»
  // cuando «Así se resuelve» y «Ahora tú» abrían ordenando decimales.
  const TIPOS1 = [casoAfin, casoSumarDos, casoOrdenar];

  // Ejemplos de la idea 1. Cuentas rehechas aparte (scratchpad etapa18/numeros-reales/cuentas-ejemplos.js). Letras de
  // nivel 3: C, E, B, A, D.
  const EJEMPLOS_1 = [
    { nivel: 1, titulo: 'La madrugada más fría',
      enunciado: ['En dos pueblos del altiplano, los termómetros marcan −6 °C y −2 °C. ¿Cuál de las dos temperaturas es menor?'],
      datos: [DD.recta], figura: OBJ({ objeto: 'termometros', t1: -6, t2: -2, n1: 'Pueblo 1', n2: 'Pueblo 2' }),
      solucion: [{ texto: 'El −6 está a la izquierda del −2 en la recta, más lejos del cero: hace más frío.', ecuacion: ['−6 < −2'] }],
      respuesta: [RES('−6 °C'), ' es la menor.'] },
    { nivel: 1, titulo: 'Ordenar con decimales',
      enunciado: ['Ordena de menor a mayor: 0,5; −1,5; −0,3; −2.'], datos: [DD.recta],
      solucion: [{ texto: 'Primero los negativos, del más lejano del cero al más cercano; al final, el positivo.', ecuacion: ['−2 < −1,5 < −0,3 < 0,5'] }],
      respuesta: [RES('−2 < −1,5 < −0,3 < 0,5')] },
    { nivel: 1, titulo: 'Sumar a los dos lados',
      enunciado: ['Si ', a, ' < ', b, ', ¿qué relación hay entre a + 7 y b + 7?'], datos: [DD.recta, 'Sumar 7 corre un número 7 lugares a la derecha en la recta'],
      solucion: [{ texto: 'Sumar 7 corre los dos números 7 lugares a la derecha, y el orden se queda.', ecuacion: ['a + 7 < b + 7'] }],
      respuesta: [RES('a + 7 < b + 7')] },
    { nivel: 1, titulo: 'Por un número negativo',
      enunciado: ['Se sabe que 3 < 8. ¿Qué relación hay entre −2 · 3 y −2 · 8?'], datos: [DD.recta],
      solucion: [{ texto: 'Se hacen las dos cuentas: −2 · 3 = −6 y −2 · 8 = −16. El −16 queda más a la izquierda.', ecuacion: ['−6 > −16'] }],
      respuesta: [RES('−2 · 3 > −2 · 8'), ': el orden se invirtió.'] },
    { nivel: 1, titulo: 'Con igual o sin igual',
      enunciado: ['¿Es verdadera la desigualdad −4 ≥ −4? ¿Y la desigualdad −4 > −4?'],
      datos: ['≥ se lee «mayor o igual que», y > se lee «mayor que»'],
      solucion: [{ texto: 'El signo ≥ acepta que los dos lados sean iguales, y −4 es igual a −4. El signo > pide que el izquierdo sea mayor, y no lo es.' }],
      respuesta: [RES('La primera sí; la segunda no'), '.'] },
    { nivel: 2, titulo: 'Del dato a la expresión',
      enunciado: ['Si ', x, ' < 3, ¿qué relación hay entre 2x − 1 y 5?'], datos: [DD.positivo, DD.sumar],
      solucion: [{ texto: 'Se multiplica por 2, que es positivo, y el sentido se queda.', ecuacion: ['2x < 6'] }, { texto: 'Se resta 1 a los dos lados.', ecuacion: ['2x − 1 < 5'] }],
      respuesta: [RES('2x − 1 < 5')] },
    { nivel: 2, titulo: 'Restar de un número',
      enunciado: ['Si ', a, ' < ', b, ', ¿qué relación hay entre 10 − 3a y 10 − 3b?'], datos: [DD.negativo, DD.sumar],
      solucion: [{ texto: 'Se multiplica por −3, que es negativo, y el sentido se invierte.', ecuacion: ['−3a > −3b'] }, { texto: 'Se suma 10 a los dos lados, y el sentido se queda.', ecuacion: ['10 − 3a > 10 − 3b'] }],
      respuesta: [RES('10 − 3a > 10 − 3b')] },
    { nivel: 2, titulo: 'Sumar dos desigualdades',
      enunciado: ['Si ', a, ' < 4 y c < 1, ¿qué se puede asegurar de a + c?'], datos: [DD.sumar],
      solucion: [{ texto: 'Se suma c a los dos lados de a < 4, y queda a + c < 4 + c. Como c es menor que 1, ese 4 + c es menor que 4 + 1.', ecuacion: ['a + c < 4 + c < 4 + 1 = 5'] }],
      respuesta: [RES('a + c < 5')] },
    { nivel: 2, titulo: 'Los precios suben igual',
      enunciado: ['En un mercado, el kilo de papa cuesta menos que el de olluco. Si a los dos les suben S/ 0,50, ¿cuál cuesta menos?'],
      datos: [DD.sumar, 'p: el precio de la papa; q: el del olluco, en soles'],
      solucion: [{ texto: 'Al principio p < q. Sumar 0,50 a los dos lados conserva el sentido.', ecuacion: ['p + 0,50 < q + 0,50'] }],
      respuesta: [RES('La papa'), ' sigue costando menos.'] },
    { nivel: 2, titulo: 'Dividir entre un negativo',
      enunciado: ['Si −6 < ', x, ', ¿qué relación hay entre x/(−3) y 2?'], datos: [DD.negativo],
      solucion: [{ texto: 'Se dividen los dos lados entre −3, y el sentido se invierte: −6/(−3) = 2.', ecuacion: ['2 > x/(−3)'] }, { texto: 'Leída de izquierda a derecha, con el menor primero:', ecuacion: ['x/(−3) < 2'] }],
      respuesta: [RES('x/(−3) < 2')] },
    { nivel: 3, titulo: 'Dos negativos',
      enunciado: ['Si ', a, ' < ', b, ' < 0, ¿cuál de estas desigualdades es siempre verdadera?'],
      alternativas: ['a² < b²', '−a < −b', 'a − 1 < b − 1', '2a > 2b', 'a + b > 0'],
      datos: [DD.sumar, DD.positivo, DD.negativo],
      solucion: [
        { texto: 'Restar 1 a los dos lados no cambia el sentido, así que a − 1 < b − 1 siempre.', ecuacion: ['a < b  ⇒  a − 1 < b − 1'] },
        { texto: ['Las demás fallan con a = −3 y b = −1. La ', letra('A'), ' da 9 < 1, falso. La ', letra('B'), ' da 3 < 1: multiplicar por −1 invierte el sentido.'] },
        { texto: ['La ', letra('D'), ' da −6 > −2: por 2 el sentido se queda. La ', letra('E'), ' da −4 > 0, pero dos negativos suman un negativo.'] },
      ],
      respuesta: [letra('C'), ', ', RES('a − 1 < b − 1')] },
    { nivel: 3, titulo: 'Sumar lado a lado',
      enunciado: ['Si 2 < ', x, ' < 5 y 1 < c < 3, ¿entre qué números está x + c?'],
      alternativas: ['1 < x + c < 2', '2 < x + c < 5', '−1 < x + c < 4', '3 < x + c < 15', '3 < x + c < 8'],
      datos: [DD.sumarDos],
      solucion: [
        { texto: 'Se suman lado a lado las dos desigualdades dobles: los menores con los menores y los mayores con los mayores.', ecuacion: ['2 + 1 < x + c < 5 + 3'] },
        { texto: ['La ', letra('A'), ' resta: 2 − 1 y 5 − 3. La ', letra('B'), ' copia los números de x. La ', letra('C'), ' calcula 2 − 3 y 5 − 1, que es lo de x − c.'] },
        { texto: ['La ', letra('D'), ' multiplica los mayores: 5 · 3 = 15.'] },
      ],
      respuesta: [letra('E'), ', ', RES('3 < x + c < 8')] },
    { nivel: 3, titulo: 'Cuál conserva el orden',
      enunciado: ['Si ', a, ' < ', b, ', ¿cuál de estas desigualdades es siempre verdadera?'],
      alternativas: ['3 − a < 3 − b', '−a/2 > −b/2', 'a/2 > b/2', '−2a < −2b', 'a − 3 > b − 3'],
      datos: [DD.sumar, DD.positivo, DD.negativo],
      solucion: [
        { texto: 'Dividir entre −2 invierte el sentido: de a < b sale −a/2 > −b/2.', ecuacion: ['a < b  ⇒  −a/2 > −b/2'] },
        { texto: ['La ', letra('A'), ' y la ', letra('D'), ' multiplican por un negativo y no invierten el sentido.'] },
        { texto: ['La ', letra('C'), ' invierte al dividir entre 2, que es positivo. La ', letra('E'), ' invierte al restar 3, y restar no cambia el sentido.'] },
      ],
      respuesta: [letra('B'), ', ', RES('−a/2 > −b/2')] },
    { nivel: 3, titulo: 'Restar dos desigualdades',
      enunciado: ['Si 1 < ', a, ' < 4 y 2 < c < 3, ¿entre qué números está a − c?'],
      alternativas: ['−2 < a − c < 2', '−1 < a − c < 1', '3 < a − c < 7', '−2 < a − c < 1', '−1 < a − c < 2'],
      datos: [DD.sumarDos, DD.negativo],
      solucion: [
        { texto: 'Se multiplica 2 < c < 3 por −1 y se invierte: −3 < −c < −2. Después se suma con 1 < a < 4.', ecuacion: ['1 − 3 < a − c < 4 − 2'] },
        { texto: ['La ', letra('B'), ' resta el menor con el menor: 1 − 2 y 4 − 3. La ', letra('C'), ' suma: 1 + 2 y 4 + 3.'] },
        { texto: ['La ', letra('D'), ' resta 3 a los dos: 1 − 3 y 4 − 3. La ', letra('E'), ' resta 2 a los dos: 1 − 2 y 4 − 2.'] },
      ],
      respuesta: [letra('A'), ', ', RES('−2 < a − c < 2')] },
    { nivel: 3, titulo: 'La noche en Juliaca',
      enunciado: ['En Juliaca, a las 6 p. m., la temperatura era de más de 4 °C y menos de 7 °C. Hasta la medianoche bajó 9 °C. ¿Cuál pudo ser la temperatura a medianoche?'],
      alternativas: ['−1 °C', '−7 °C', '−5 °C', '−3 °C', '13 °C'],
      datos: [DD.sumar, 't: la temperatura a las 6 p. m., en °C'],
      solucion: [
        { texto: 'Se resta 9 a los tres miembros de 4 < t < 7, y el sentido se queda.', ecuacion: ['4 − 9 < t − 9 < 7 − 9', SEP, '−5 < t − 9 < −2'] },
        { texto: ['Solo −3 °C está entre −5 y −2. La ', letra('A'), ' viene de 8 °C y la ', letra('B'), ', de 2 °C: las dos están fuera.'] },
        { texto: ['La ', letra('C'), ' viene de 4 °C, y la temperatura era de más de 4 °C. La ', letra('E'), ' suma 9 en vez de restar.'] },
      ],
      respuesta: [letra('D'), ', ', RES('−3 °C')] },
  ];

// El juego multiplica por k y suma m (pasada final del 23 dic): la Predice pregunta por 5 − a, que es −1·a + 5, y el
  // lector en frío no había tocado ninguna suma. m llega solo a 3, así que el caso de la Predice no se puede armar.
  // Cada resultado va en su fila, para que los dos rótulos no se encimen cuando caen cerca.
  const juego1 = v => recta(-12, 12, [
    { tipo: 'punto', x: v.a, color: 'o', fila: 1, rotulo: 'a' }, { tipo: 'punto', x: v.b, color: 'i', fila: 1, rotulo: 'b' },
    { tipo: 'punto', x: v.k * v.a + v.m, color: 'o', fila: 2, rotulo: 'k·a + m' }, { tipo: 'punto', x: v.k * v.b + v.m, color: 'i', fila: 3, rotulo: 'k·b + m' },
  ], `Recta de −12 a 12: a = ${f(v.a)} y b = ${f(v.b)} abajo; k·a + m = ${f(v.k * v.a + v.m)} y k·b + m = ${f(v.k * v.b + v.m)} arriba`, { filas: 3, cada: 4 });
  const relDe = (p, s) => (p < s ? '<' : p > s ? '>' : '=');
  const PUNTOS1 = (desde = [0, 1, 2]) => [
    { tipo: 'punto', x: -1, color: 'o', fila: 1, rotulo: 'a', desde: desde[0] }, { tipo: 'punto', x: 2, color: 'i', fila: 1, rotulo: 'b', desde: desde[0] },
    { tipo: 'punto', x: 1, color: 'o', fila: 2, rotulo: '−a', desde: desde[1] }, { tipo: 'punto', x: -2, color: 'i', fila: 2, rotulo: '−b', desde: desde[1] },
    { tipo: 'punto', x: 6, color: 'o', fila: 3, rotulo: '5 − a', desde: desde[2] }, { tipo: 'punto', x: 3, color: 'i', fila: 3, rotulo: '5 − b', desde: desde[2] },
  ];
  const orden = {
    id: 'orden',
    titulo: 'Desigualdades',
    pregunta: '¿Qué operaciones conservan el orden entre dos números y cuáles lo invierten?',
    temas: ['Axiomas de cuerpo y de orden', 'Desigualdades'],
    pieza: 'recta',
    aprendizaje: 'Sumar, restar o multiplicar por un positivo conserva el orden; un negativo lo invierte; dos desigualdades del mismo sentido se suman, pero no se restan.',
    actividad: 'Multiplicar dos números por un factor, sumarles un número y ver si cambian de lugar.',
    // Lee: el menor está a la izquierda, también entre negativos; no toca restar de un número (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Dos madrugadas en Puno', texto: 'Una madrugada de invierno, un termómetro del altiplano de Puno marca −8 °C, y otra madrugada marca −3 °C. Hizo más frío con −8 °C, así que −8 es menor que −3 aunque 8 sea mayor que 3.',
          pieza: 'alg-reales', dibujo: { datos: { objeto: 'termometros', t1: -8, t2: -3, n1: 'Madrugada 1', n2: 'Madrugada 2' }, estado: {} } },
        { titulo: 'La recta numérica', texto: 'Cada número real tiene su lugar en la recta numérica, y de dos números el menor queda siempre a la izquierda. Una desigualdad los compara con <, >, ≤ o ≥; con la raya de abajo, vale también la igualdad.',
          ecuacion: ['−8 < −3', SEP, '−3 ≤ −3'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego multiplicas a y b por un mismo factor k y les sumas un mismo número m. Mira si k·a + m se queda a la izquierda de k·b + m o si los dos cambian de lugar.',
          ecuacion: [a, ' < ', b] },
      ],
    },
    ejemplos: EJEMPLOS_1,
    juega: {
      consigna: 'Arrastra a y b, y elige el factor k y el sumando m. Arriba salen k·a + m y k·b + m.',
      mision: {
        texto: 'Con a < b, pon k·a + m a la derecha de k·b + m.',
        logrado: v => v.a < v.b && v.k * v.a + v.m > v.k * v.b + v.m,
        bien: 'Listo: con k negativo el orden se invirtió. Sumar m no lo cambia.',
      },
      // La pista no nombra un valor que no cumpla la misión (antes decía «prueba con k = 0», y con 0 quedan iguales).
      voz: 'Mueve m y después k. Mira cuál de los dos cambia el orden.',
      leyenda: [{ s: a, t: 'el primer número' }, { s: b, t: 'el segundo número' }, { s: 'k', t: 'el factor que multiplica a los dos' }, { s: 'm', t: 'el número que se suma a los dos' }],
      controles: [
        { id: 'a', etiqueta: 'a =', color: 'c-o', min: -4, max: 4, paso: 1, inicio: -2, decimales: 0 },
        { id: 'b', etiqueta: 'b =', color: 'c-i', min: -4, max: 4, paso: 1, inicio: 3, decimales: 0 },
        { id: 'k', etiqueta: 'Factor k =', min: -2, max: 2, paso: 1, inicio: 2, decimales: 0 },
        { id: 'm', etiqueta: 'Sumando m =', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego1(v), estado: {} }),
      lectura: v => [`k·a + m = ${f(v.k * v.a + v.m)} y k·b + m = ${f(v.k * v.b + v.m)}: ${f(v.k * v.a + v.m)} ${relDe(v.k * v.a, v.k * v.b)} ${f(v.k * v.b + v.m)}`],
      minimo: 3,
      arrastres: [
        { id: 'a', etiqueta: 'el número a', color: 'c-o', donde: v => enRecta(juego1(v), v.a, 1), mover: (pt, v) => ({ a: deRecta(juego1(v), pt.x) }) },
        { id: 'b', etiqueta: 'el número b', color: 'c-i', donde: v => enRecta(juego1(v), v.b, 1), mover: (pt, v) => ({ b: deRecta(juego1(v), pt.x) }) },
      ],
    },
    predice: {
      pregunta: ['Si ', a, ' < ', b, ', ¿qué relación hay entre 5 − ', a, ' y 5 − ', b, '?'],
      datos: ['a y b son dos números cualesquiera, con a a la izquierda de b', 'Pueden ser negativos, cero o positivos'],
      voz: 'Prueba con dos números antes de elegir.',
      opciones: [
        { id: 'c', texto: ['5 − ', a, ' > 5 − ', b], correcta: true },
        { id: 'conserva', texto: ['5 − ', a, ' < 5 − ', b], error: 'NR-06', siFuera: 'Bien que restar de 5 se parece a sumar. Pero con a = 1 y b = 3 quedan 4 y 2, y el mayor es 5 − a.' },
        { id: 'depende', texto: 'Depende de los signos de a y b', error: 'TRE-DEPENDE', siFuera: 'Bien probar con negativos. Pero con a = −3 y b = −1 quedan 8 y 6, y con a = 1 y b = 3 quedan 4 y 2: siempre gana 5 − a.' },
      ],
      dibujo: { datos: recta(-2, 8, [{ tipo: 'punto', x: 1, color: 'o', fila: 1, rotulo: 'a' }, { tipo: 'punto', x: 3, color: 'i', fila: 1, rotulo: 'b' }],
        'Recta de −2 a 8 con a = 1 y b = 3, a a la izquierda de b', { filas: 2 }), estado: {} },
      revelar: { datos: recta(-2, 8, [
        { tipo: 'punto', x: 1, color: 'o', fila: 1, rotulo: 'a' }, { tipo: 'punto', x: 3, color: 'i', fila: 1, rotulo: 'b' },
        { tipo: 'punto', x: 4, color: 'o', fila: 2, rotulo: '5 − a' }, { tipo: 'punto', x: 2, color: 'i', fila: 2, rotulo: '5 − b' },
      ], 'Con a = 1 y b = 3: 5 − a = 4 queda a la derecha de 5 − b = 2', { filas: 2 }), estado: {} },
      coincide: 'Coincide: con a = 1 y b = 3 quedan 4 y 2, y 4 > 2. Restar de 5 dio vuelta el orden.',
      noCoincide: 'Revisemos: con a = 1 y b = 3, 5 − a vale 4 y 5 − b vale 2. El orden se dio vuelta: 5 − a > 5 − b.',
    },
    mira: {
      haz: ['Refleja los puntos en el 0', 'Súmale 5 a cada punto', 'Suma dos desigualdades'],
      datos: recta(-4, 8, PUNTOS1([1, 2, 3]), 'a = −1 y b = 2; −a = 1 y −b = −2; 5 − a = 6 y 5 − b = 3', { filas: 3 }),
      voz: 'Partamos 5 − a en dos pasos: cambiar de signo y sumar 5.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tomamos a = −1 y b = 2: el −1 está a la izquierda del 2.', ecuacion: ['−1 < 2'] },
        { estado: { corte: 2 }, texto: 'Cambiar de signo es multiplicar por −1: refleja la recta en el 0, y −a queda a la derecha de −b.', ecuacion: ['−a = 1', SEP, '−b = −2', SEP, '1 > −2'] },
        { estado: { corte: 3 }, texto: 'Sumar 5 corre los dos puntos 5 lugares a la derecha y no cambia su orden.', ecuacion: ['5 − a = 6', SEP, '5 − b = 3', SEP, '6 > 3'] },
        { estado: { corte: 3, final: true }, texto: 'Dos desigualdades del mismo sentido se pueden sumar. Restarlas no siempre vale: de 1 < 2 y 0 < 5, la resta da 1 > −3.', ecuacion: ['1 + 0 < 2 + 5', SEP, '1 − 0 > 2 − 5'] },
      ],
    },
    regla: {
      texto: 'Sumar o restar el mismo número en los dos lados conserva el orden, y multiplicar por un positivo también. Multiplicar por un negativo lo invierte: si a < b, entonces −a > −b. Dos desigualdades del mismo sentido se suman; restarlas no siempre vale.',
      ecuacion: [a, ' < ', b, '  ⇒  ', { llave: ['5 − ', a, ' > 5 − ', b], nota: 'se invierte', color: 'c-f' }],
      condicion: 'se sabe si el número que multiplica es positivo o negativo; si es 0, los dos lados quedan iguales.',
      voz: 'Un negativo da vuelta el orden; sumar no lo toca.',
      dibujo: { pieza: 'recta', datos: recta(-4, 8, PUNTOS1([0, 0, 0]).filter((e, i) => i !== 2 && i !== 3).map(e => Object.assign({}, e, { fila: e.fila === 3 ? 2 : e.fila })),
        'a = −1 y b = 2 abajo; 5 − a = 6 y 5 − b = 3 arriba: el orden se invirtió', { filas: 2 }), estado: {} },
    },
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS1, s) },
    ahoraTu: { pieza: 'recta', voz: 'Piensa en la recta: el menor queda a la izquierda.', generar: s => ahoraCaso(TIPOS1, s) },
  };

  // ---------- Idea 2: intervalos (la ficha de un taller) ----------
  // Objeto: la ficha «cintas desde 12 cm hasta 16 cm» (Lee). Cambia: los dos extremos y si cada uno entra. · Permanece: la
  // recta de −6 a 6. · Progresa: cómo se escribe el tramo. · Se reserva: el tramo sin fin (∞, la predicción). · Debe
  // verse: el corchete [ con el círculo lleno, y ⟨ con el vacío.
  // Errores: NR-07 mete un extremo que no entra o deja fuera uno que entra (hipótesis) · NR-08 cierra el lado del infinito
  // (hipótesis) · TRE-LADO escribe el tramo hacia el lado contrario · TRE-ORDEN escribe primero el mayor · TRE-FUERA toma
  // un número de afuera · TRE-INFINITOS cuenta los reales en vez de los enteros.
  const ivRel = (rel, k) => trozo(rel === '<' ? T(null, 0, k, 0) : rel === '≤' ? T(null, 0, k, 1) : rel === '>' ? T(k, 0, null, 0) : T(k, 1, null, 0));
  const condDe = I => `${f(I.a)} ${I.ca ? '≤' : '<'} x ${I.cb ? '≤' : '<'} ${f(I.b)}`;
  const entra = (I, lado) => (lado === 'a' ? I.ca : I.cb);
  const signoDe = (I, lado) => (lado === 'a' ? (I.ca ? '[' : '⟨') : (I.cb ? ']' : '⟩'));

  function casoEscribir(r) {
    const a1 = r.ent(-6, 3), b1 = a1 + r.ent(2, 7), I = T(a1, r() < 0.5, b1, r() < 0.5);
    const voltea = T(a1, !I.ca, b1, !I.cb), dosC = T(a1, 1, b1, 1), dosA = T(a1, 0, b1, 0);
    const motivo = J => [['a', a1], ['b', b1]].filter(([l]) => entra(J, l) !== entra(I, l)).map(([l, v]) => `el ${f(v)} ${entra(I, l) ? 'entra' : 'no entra'}`).join(' y ');
    return {
      pregunta: ['Escribe como intervalo los ', x, ` que cumplen ${condDe(I)}.`],
      datos: [DD.corchete, '≤ deja entrar al número; < no lo deja entrar'],
      opciones: distintas([
        { id: 'c', texto: trozo(I), correcta: true },
        { id: 'voltea', texto: trozo(voltea), error: 'NR-07', siFuera: `Bien los números ${f(a1)} y ${f(b1)}. Pero los corchetes van al revés: ${motivo(voltea)}.` },
        { id: 'cerrado', texto: trozo(dosC), error: 'NR-07', siFuera: `Bien los números ${f(a1)} y ${f(b1)}. Pero no siempre entran: ${motivo(dosC)}.` },
        { id: 'abierto', texto: trozo(dosA), error: 'NR-07', siFuera: `Bien los números ${f(a1)} y ${f(b1)}. Pero no siempre quedan fuera: ${motivo(dosA)}.` },
        { id: 'orden', texto: `${I.ca ? '[' : '⟨'}${f(b1)}; ${f(a1)}${I.cb ? ']' : '⟩'}`, error: 'TRE-ORDEN', siFuera: `Bien los corchetes. Pero el intervalo se escribe de menor a mayor: primero ${f(a1)}, después ${f(b1)}.` },
      ]),
      solucion: { texto: `El ${f(a1)} ${I.ca ? 'entra (≤) y lleva [' : 'no entra (<) y lleva ⟨'}; el ${f(b1)} ${I.cb ? 'entra y lleva ]' : 'no entra y lleva ⟩'}.`, ecuacion: [`${condDe(I)}  ⇔  x ∈ ${trozo(I)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden escribir con corchetes el tramo de los números que cumplen las dos desigualdades.' },
        { tipo: 'datos', texto: `El tramo va de ${f(a1)} a ${f(b1)}. Cada extremo trae su signo: ${I.ca ? '≤' : '<'} a la izquierda y ${I.cb ? '≤' : '<'} a la derecha.` },
        { tipo: 'regla', texto: 'El intervalo se escribe de menor a mayor. Con ≤ el extremo entra y lleva corchete; con <, no entra y lleva ⟨ o ⟩.' },
        { tipo: 'cuentas', texto: `El ${f(a1)} ${I.ca ? 'entra: [' : 'no entra: ⟨'}. El ${f(b1)} ${I.cb ? 'entra: ]' : 'no entra: ⟩'}.`, ecuacion: [trozo(I)],
          dibujo: RF(a1 - 2, b1 + 2, [{ tipo: 'intervalo', a: a1, b: b1, ca: I.ca, cb: I.cb, color: 'f', fila: 1, rotulo: trozo(I) }], `Intervalo ${trozo(I)} en la recta`, { filas: 1 }) },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(a1 + 1)}, que está adentro: cumple ${condDe(I).replace('x', f(a1 + 1))}.` },
      ],
      respuesta: [RES(trozo(I))],
      dibujo: RF(a1 - 2, b1 + 2, [], `Recta de ${f(a1 - 2)} a ${f(b1 + 2)}, sin marcar`, { filas: 1 }),
      _v: { tipo: 'escribir', I },
    };
  }
  function casoRayo(r) {
    const k = r.ent(-6, 6), rel = r.uno(['<', '≤', '>', '≥']), der = rel === '>' || rel === '≥', igual = rel === '≤' || rel === '≥';
    const bien = ivRel(rel, k);
    const cerrado = der ? `${igual ? '[' : '⟨'}${f(k)}; +∞]` : `[−∞; ${f(k)}${igual ? ']' : '⟩'}`;
    const borde = ivRel({ '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[rel], k), lado = ivRel({ '<': '>', '≤': '≥', '>': '<', '≥': '≤' }[rel], k);
    return {
      pregunta: ['Escribe como intervalo los ', x, ` que cumplen x ${rel} ${f(k)}.`],
      datos: [DD.corchete, 'El símbolo ∞ se lee «infinito»: el tramo no termina por ese lado'],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'cerrado', texto: cerrado, error: 'NR-08', siFuera: `Bien el lado del ${f(k)}. Pero ∞ no es un número que se alcance: no hay un último x, así que ese lado lleva ${der ? '⟩' : '⟨'}.` },
        { id: 'borde', texto: borde, error: 'NR-07', siFuera: `Bien el lado del infinito. Pero ${igual ? `con ${rel} el ${f(k)} cumple y entra` : `con ${rel} el ${f(k)} no cumple y queda fuera`}.` },
        { id: 'lado', texto: lado, error: 'TRE-LADO', siFuera: `Bien el ${f(k)}. Pero x ${rel} ${f(k)} son los números ${der ? 'mayores' : 'menores'}: el tramo sigue hacia ${der ? '+∞' : '−∞'}.` },
      ]),
      solucion: { texto: `Son los números ${der ? 'mayores' : 'menores'} que ${f(k)}${igual ? ', con el ' + f(k) : ''}; del lado sin fin va ${der ? '+∞⟩' : '⟨−∞'}.`, ecuacion: [`x ${rel} ${f(k)}  ⇔  x ∈ ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden escribir como intervalo un tramo que no termina por uno de sus lados.' },
        { tipo: 'datos', texto: `Cumplen los números ${der ? 'mayores' : 'menores'} que ${f(k)}${igual ? ', y también el ' + f(k) : ''}.` },
        { tipo: 'regla', texto: 'El lado que no termina se escribe con ∞ y lleva siempre ⟨ o ⟩. El extremo de número entra solo si hay igual.' },
        { tipo: 'cuentas', texto: `El ${f(k)} ${igual ? 'entra' : 'no entra'}; el otro lado es ${der ? '+∞' : '−∞'}.`, ecuacion: [bien],
          dibujo: RF(k - 5, k + 5, [{ tipo: 'intervalo', a: der ? k : null, b: der ? null : k, ca: rel === '≥', cb: rel === '≤', color: 'f', fila: 1, rotulo: bien }], `Tramo ${bien} en la recta`, { filas: 1 }) },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(der ? k + 3 : k - 3)}, que está en el tramo: cumple x ${rel} ${f(k)}.` },
      ],
      respuesta: [RES(bien)],
      _v: { tipo: 'rayo', k, rel },
    };
  }
  function casoPertenece(r) {
    const a1 = r.ent(-6, 2), b1 = a1 + r.ent(2, 6), abre = r.uno(['a', 'b', 'ab']);
    const I = T(a1, abre === 'b', b1, abre === 'a');
    const dentro = a1 + r.ent(1, b1 - a1 - 1) + (r() < 0.5 ? 0.5 : 0), e = abre === 'b' ? b1 : a1;
    const fuera1 = a1 - 0.5, fuera2 = b1 + 0.5;
    if (!esta(I, dentro) || dentro >= b1) return null;
    return {
      pregunta: [`¿Cuál de estos números pertenece a ${trozo(I)}?`],
      datos: [DD.corchete],
      opciones: distintas([
        { id: 'c', texto: f(dentro), correcta: true },
        { id: 'abierto', texto: f(e), error: 'NR-07', siFuera: `Bien que el ${f(e)} está en el límite del intervalo. Pero lleva ${e === a1 ? '⟨' : '⟩'}: ese extremo no entra.` },
        { id: 'izq', texto: f(fuera1), error: 'TRE-FUERA', siFuera: `Bien mirar los extremos. Pero ${f(fuera1)} es menor que ${f(a1)}: queda a la izquierda, fuera del intervalo.` },
        { id: 'der', texto: f(fuera2), error: 'TRE-FUERA', siFuera: `Bien mirar los extremos. Pero ${f(fuera2)} es mayor que ${f(b1)}: queda a la derecha, fuera del intervalo.` },
      ]),
      solucion: { texto: `El ${f(dentro)} está entre ${f(a1)} y ${f(b1)}, y no es un extremo.`, ecuacion: [`${f(a1)} < ${f(dentro)} < ${f(b1)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el único número de la lista que está dentro del intervalo.' },
        { tipo: 'datos', texto: `El intervalo va de ${f(a1)} a ${f(b1)}; ${abre === 'ab' ? 'ninguno de sus extremos entra' : `el ${f(e)} no entra`}.` },
        { tipo: 'regla', texto: 'Un número pertenece si está entre los extremos. Un extremo pertenece solo si lleva corchete.' },
        { tipo: 'cuentas', texto: `${f(fuera1)} y ${f(fuera2)} quedan fuera, y el ${f(e)} lleva ${e === a1 ? '⟨' : '⟩'}. Queda el ${f(dentro)}.`, ecuacion: [`${f(a1)} < ${f(dentro)} < ${f(b1)}`],
          dibujo: RF(a1 - 2, b1 + 2, [{ tipo: 'intervalo', a: a1, b: b1, ca: I.ca, cb: I.cb, color: 'o', fila: 1, rotulo: trozo(I) }, { tipo: 'punto', x: dentro, color: 'f', fila: 2, rotulo: f(dentro) }],
            `Intervalo ${trozo(I)} con el ${f(dentro)} adentro`, { filas: 2, decimales: 1 }) },
        { tipo: 'sentido', texto: `En la recta, el ${f(dentro)} cae dentro del tramo, lejos de sus extremos.` },
      ],
      respuesta: [RES(f(dentro))],
      _v: { tipo: 'pertenece', I, dentro },
    };
  }
  // Nivel examen: cuántos enteros hay en un intervalo.
  function casoContar(r) {
    const a1 = r.ent(-7, 3), b1 = a1 + r.ent(3, 9), I = T(a1, r() < 0.5, b1, r() < 0.5), n = enteros(I);
    const primero = I.ca ? a1 : a1 + 1, ultimo = I.cb ? b1 : b1 - 1;
    if (!primero) return null;   // sin «− 0» en la cuenta
    const exp = `los enteros van del ${f(primero)} al ${f(ultimo)}, y son ${n}`;
    return {
      pregunta: [`¿Cuántos números enteros hay en ${trozo(I)}?`],
      datos: [DD.corchete, DD.entero],
      opciones: distintas([
        { id: 'c', texto: String(n), correcta: true },
        { id: 'cerrado', texto: String(b1 - a1 + 1), error: 'NR-07', siFuera: `Bien contar de uno en uno. Pero ${I.ca && I.cb ? 'no sobra ninguno' : 'un extremo con ⟨ o ⟩ no se cuenta'}: ${exp}.` },
        { id: 'abierto', texto: String(b1 - a1 - 1), error: 'NR-07', siFuera: `Bien contar de uno en uno. Pero un extremo con [ o ] sí se cuenta: ${exp}.` },
        { id: 'resta', texto: String(b1 - a1), error: 'TRE-RESTA', siFuera: `Bien empezar por la distancia entre los extremos. Pero contar enteros no es restar: ${exp}.` },
        { id: 'infinitos', texto: 'Infinitos', error: 'TRE-INFINITOS', siFuera: `Bien que el intervalo tiene infinitos números reales. Pero se piden los enteros: ${exp}.` },
      ]),
      solucion: { texto: `El ${f(a1)} ${I.ca ? 'entra' : 'no entra'} y el ${f(b1)} ${I.cb ? 'entra' : 'no entra'}: los enteros van del ${f(primero)} al ${f(ultimo)}.`, ecuacion: [`${f(ultimo)} − ${par(primero)} + 1 = ${n}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden cuántos números sin parte decimal hay dentro del intervalo.' },
        { tipo: 'datos', texto: `El intervalo va de ${f(a1)} a ${f(b1)}; el ${f(a1)} ${I.ca ? 'entra' : 'no entra'} y el ${f(b1)} ${I.cb ? 'entra' : 'no entra'}.` },
        { tipo: 'regla', texto: 'Del primer entero al último, contando los dos, hay último − primero + 1 enteros. Un extremo cuenta solo si lleva corchete.' },
        { tipo: 'cuentas', texto: `El primer entero es ${f(primero)} y el último, ${f(ultimo)}.`, ecuacion: [`${f(ultimo)} − ${par(primero)} + 1 = ${n}`],
          dibujo: RF(a1 - 1, b1 + 1, [{ tipo: 'intervalo', a: a1, b: b1, ca: I.ca, cb: I.cb, color: 'o', fila: 1, rotulo: trozo(I) }, { tipo: 'enteros', a: primero, b: ultimo, color: 'f', fila: 2, rotulo: `${n} enteros` }],
            `Intervalo ${trozo(I)} con sus ${n} enteros marcados`, { filas: 2 }) },
        { tipo: 'sentido', texto: `En la recta se ven ${n} puntos, uno en cada entero del tramo.` },
      ],
      respuesta: [RES(`${n} enteros`)],
      _v: { tipo: 'contar', I },
    };
  }
  const TIPOS2 = [casoEscribir, casoRayo, casoPertenece, casoContar];

  // Ejemplos de la idea 2. Letras de nivel 3: D, A, E, C, B.
  const EJEMPLOS_2 = [
    { nivel: 1, titulo: 'La ficha del taller',
      enunciado: ['La ficha de un taller pide cintas desde 12 cm hasta 16 cm, las dos medidas incluidas. Escribe ese tramo como intervalo.'],
      datos: [DD.corchete, 'x: el largo de la cinta, en cm'], figura: OBJ({ objeto: 'ficha', titulo: 'TALLER', lineas: ['Cintas: desde 12 cm', 'hasta 16 cm'], tramo: [12, 16] }),
      solucion: [{ texto: 'Los dos extremos entran, así que los dos llevan corchete.', ecuacion: ['12 ≤ x ≤ 16  ⇔  x ∈ [12; 16]'] }],
      respuesta: [RES('[12; 16]')] },
    { nivel: 1, titulo: 'De intervalo a desigualdad',
      enunciado: ['Escribe con desigualdades qué cumple un ', x, ' de ⟨−1; 5].'], datos: [DD.corchete],
      solucion: [{ texto: 'El ⟨ deja fuera al −1, así que va <. El ] deja entrar al 5, así que va ≤.', ecuacion: ['−1 < x ≤ 5'] }],
      respuesta: [RES('−1 < x ≤ 5')] },
    { nivel: 1, titulo: 'Un tramo sin fin',
      enunciado: ['Escribe como intervalo los ', x, ' que cumplen x < −2.'], datos: [DD.corchete, DD.infinito],
      solucion: [{ texto: 'Son los números menores que −2, sin fin hacia la izquierda; el −2 no entra.', ecuacion: ['x < −2  ⇔  x ∈ ⟨−∞; −2⟩'] }],
      respuesta: [RES('⟨−∞; −2⟩')] },
    { nivel: 1, titulo: '¿Está o no está?',
      enunciado: ['¿El número 3 pertenece al intervalo [−2; 3⟩?'], datos: [DD.corchete],
      solucion: [{ texto: 'El 3 es el extremo derecho, y lleva ⟩: no entra en el intervalo.' }],
      respuesta: [RES('No'), ': el ⟩ deja fuera al 3.'] },
    { nivel: 1, titulo: 'Del dibujo al intervalo',
      enunciado: ['Escribe como intervalo el tramo violeta del dibujo.'], datos: [DD.corchete, 'Un círculo lleno entra en el tramo; uno vacío, no'],
      figura: RF(-3, 6, [{ tipo: 'intervalo', a: -1, b: 4, ca: true, cb: false, color: 'f', fila: 1 }], 'Tramo de −1 a 4: círculo lleno en el −1 y vacío en el 4', { filas: 1 }),
      solucion: [{ texto: 'El círculo del −1 está lleno y entra; el del 4 está vacío y no entra.', ecuacion: ['−1 ≤ x < 4'] }],
      respuesta: [RES('[−1; 4⟩')] },
    { nivel: 2, titulo: 'Los números positivos',
      enunciado: ['Escribe como intervalo todos los números positivos.'], datos: [DD.corchete, DD.infinito, 'Un número es positivo si es mayor que 0'],
      solucion: [{ texto: 'Positivo es mayor que 0, así que el 0 no entra; hacia la derecha no hay fin.', ecuacion: ['x > 0  ⇔  x ∈ ⟨0; +∞⟩'] }],
      respuesta: [RES('⟨0; +∞⟩')] },
    { nivel: 2, titulo: 'Contar enteros',
      enunciado: ['¿Cuántos números enteros hay en ⟨−3; 2]?'], datos: [DD.corchete, DD.entero],
      solucion: [{ texto: 'El −3 no entra y el 2 sí. Los enteros son −2, −1, 0, 1 y 2.', ecuacion: ['2 − (−2) + 1 = 5'] }],
      respuesta: [RES('5 enteros')] },
    { nivel: 2, titulo: 'La maleta del viaje',
      enunciado: ['Una empresa de buses acepta maletas de más de 0 kg y de hasta 23 kg. Escribe como intervalo los pesos aceptados.'],
      datos: [DD.corchete, 'x: el peso de la maleta, en kg'],
      solucion: [{ texto: '«Más de 0» deja fuera al 0; «hasta 23» deja entrar al 23.', ecuacion: ['0 < x ≤ 23  ⇔  x ∈ ⟨0; 23]'] }],
      respuesta: [RES('⟨0; 23]')] },
    { nivel: 2, titulo: 'El juego del parque',
      enunciado: ['Un juego del parque admite niños de 4 años cumplidos en adelante, pero menores de 12. Escribe las edades como intervalo.'],
      datos: [DD.corchete, 'x: la edad, en años'],
      solucion: [{ texto: 'Con 4 años ya entra; con 12, ya no.', ecuacion: ['4 ≤ x < 12  ⇔  x ∈ [4; 12⟩'] }],
      respuesta: [RES('[4; 12⟩')] },
    { nivel: 2, titulo: 'Dos condiciones juntas',
      enunciado: ['Escribe como intervalo los ', x, ' que cumplen x ≥ −4 y x < 1 a la vez.'], datos: [DD.corchete],
      solucion: [{ texto: 'Las dos condiciones juntas dicen que x va de −4, que entra, a 1, que no entra.', ecuacion: ['−4 ≤ x < 1'] }],
      respuesta: [RES('[−4; 1⟩')] },
    { nivel: 3, titulo: 'Cuál está bien escrito',
      enunciado: ['¿Cuál es la forma correcta de escribir los ', x, ' que cumplen x ≤ 7?'],
      alternativas: ['⟨−∞; 7⟩', '[−∞; 7]', '⟨7; +∞⟩', '⟨−∞; 7]', '[7; −∞⟩'],
      datos: [DD.corchete, DD.infinito],
      solucion: [
        { texto: 'Son los números menores que 7 y el 7, que entra: ] en el 7 y ⟨ en el −∞.', ecuacion: ['x ≤ 7  ⇔  x ∈ ⟨−∞; 7]'] },
        { texto: ['La ', letra('A'), ' deja fuera al 7. La ', letra('B'), ' cierra el −∞, que no es un número.'] },
        { texto: ['La ', letra('C'), ' va hacia el lado de los mayores. La ', letra('E'), ' escribe primero el mayor y cierra el lado del infinito.'] },
      ],
      respuesta: [letra('D'), ', ', RES('⟨−∞; 7]')] },
    { nivel: 3, titulo: 'Los enteros del tramo',
      enunciado: ['¿Cuántos números enteros hay en [−4; 3⟩?'],
      alternativas: ['7', '8', '6', 'Infinitos', '−1'],
      datos: [DD.corchete, DD.entero],
      solucion: [
        { texto: 'El −4 entra y el 3 no. Los enteros van del −4 al 2.', ecuacion: ['2 − (−4) + 1 = 7'] },
        { texto: ['La ', letra('B'), ' cuenta también el 3. La ', letra('C'), ' deja fuera al −4, que lleva corchete.'] },
        { texto: ['La ', letra('D'), ' cuenta los números reales, no los enteros. La ', letra('E'), ' suma los extremos: 3 + (−4) = −1.'] },
      ],
      respuesta: [letra('A'), ', ', RES('7')] },
    { nivel: 3, titulo: 'La suma de los enteros',
      enunciado: ['¿Cuánto suman los números enteros que hay en ⟨−3; 5]?'],
      alternativas: ['9', '7', '15', '8', '12'],
      datos: [DD.corchete, DD.entero],
      solucion: [
        { texto: 'El −3 no entra y el 5 sí. Los enteros son −2, −1, 0, 1, 2, 3, 4 y 5; el −2 y el 2, y el −1 y el 1, se anulan.', ecuacion: ['0 + 3 + 4 + 5 = 12'] },
        { texto: ['La ', letra('A'), ' suma también el −3. La ', letra('B'), ' deja fuera al 5, que lleva corchete.'] },
        { texto: ['La ', letra('C'), ' suma solo los positivos. La ', letra('D'), ' cuenta cuántos enteros hay, pero no los suma.'] },
      ],
      respuesta: [letra('E'), ', ', RES('12')] },
    { nivel: 3, titulo: 'La pieza de la fábrica',
      enunciado: ['Una fábrica acepta piezas de más de 49,5 mm y de menos de 50,5 mm. ¿Qué intervalo forman los largos aceptados?'],
      alternativas: ['[49,5; 50,5]', '⟨49; 51⟩', '⟨49,5; 50,5⟩', '[49,5; 50,5⟩', '⟨50,5; 49,5⟩'],
      datos: [DD.corchete, 'x: el largo de la pieza, en mm'],
      solucion: [
        { texto: '«Más de» y «menos de» dejan fuera a los dos extremos.', ecuacion: ['49,5 < x < 50,5'] },
        { texto: ['La ', letra('A'), ' mete los dos extremos y la ', letra('D'), ', el 49,5. La ', letra('B'), ' redondea los extremos a enteros.'] },
        { texto: ['La ', letra('E'), ' escribe primero el mayor.'] },
      ],
      respuesta: [letra('C'), ', ', RES('⟨49,5; 50,5⟩')] },
    { nivel: 3, titulo: 'Una condición al revés',
      enunciado: ['Escribe como intervalo los ', x, ' que cumplen 5 ≥ x > −1.'],
      alternativas: ['[5; −1⟩', '⟨−1; 5]', '[−1; 5⟩', '⟨−1; 5⟩', '[−1; 5]'],
      datos: [DD.corchete],
      solucion: [
        { texto: 'Leída al revés, la condición dice −1 < x ≤ 5: el −1 no entra y el 5 sí.', ecuacion: ['−1 < x ≤ 5'] },
        { texto: ['La ', letra('A'), ' copia el orden del enunciado: un intervalo va de menor a mayor. La ', letra('C'), ' pone los corchetes al revés.'] },
        { texto: ['La ', letra('D'), ' deja fuera al 5, y la ', letra('E'), ' mete al −1.'] },
      ],
      respuesta: [letra('B'), ', ', RES('⟨−1; 5]')] },
  ];

  const tramo2 = v => (v.a < v.b ? [T(v.a, v.ca === 'si', v.b, v.cb === 'si')] : v.a === v.b && v.ca === 'si' && v.cb === 'si' ? [T(v.a, 1, v.b, 1)] : []);
  const juego2 = v => recta(-6, 6, [
    ...trozos(tramo2(v), 'f', 1, ''),
    Object.assign({ tipo: 'punto', x: v.a, color: 'o', fila: 2, rotulo: 'a' }, v.ca === 'si' ? {} : { abierto: true }),
    Object.assign({ tipo: 'punto', x: v.b, color: 'i', fila: 2, rotulo: 'b' }, v.cb === 'si' ? {} : { abierto: true }),
  ], `Recta de −6 a 6: a = ${f(v.a)} y b = ${f(v.b)}; el tramo ${conjunto(tramo2(v))}`, { filas: 2 });
  const SI_NO = [{ valor: 'si', texto: 'entra' }, { valor: 'no', texto: 'no entra' }];
  const PRED2 = [['x', 'f'], [' ≥ 4', null]];
  const notacion = {
    id: 'notacion',
    titulo: 'Intervalos',
    pregunta: '¿Cómo se escribe un tramo de la recta con todos sus números?',
    temas: ['Intervalos'],
    pieza: 'recta',
    aprendizaje: 'Un intervalo junta todos los reales entre dos extremos; [ mete el extremo, ⟨ lo deja fuera, y el infinito nunca entra.',
    actividad: 'Mover dos extremos y decidir si cada uno entra en el tramo.',
    // Lee: qué es un intervalo y qué dice cada corchete; no toca el tramo sin fin (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'La ficha del taller', texto: 'En un taller de costura, la ficha pide cintas desde 12 cm hasta 16 cm. Sirven 12 cm, 13,5 cm y 16 cm, y también 14,25 cm: un intervalo junta todos los números entre dos extremos, no solo los enteros.',
          pieza: 'alg-reales', dibujo: { datos: { objeto: 'ficha', titulo: 'TALLER', lineas: ['Cintas: desde 12 cm', 'hasta 16 cm'], tramo: [12, 16] }, estado: {} } },
        { titulo: 'Corchetes', texto: 'El corchete [ o ] dice que el extremo entra, y ⟨ o ⟩ dice que no entra. Así, [12; 16] tiene al 12 y al 16, y ⟨12; 16⟩ los deja fuera. En la recta, un círculo lleno entra y uno vacío no. El signo ∈ se lee «pertenece a», y ⇔, «es lo mismo que».',
          ecuacion: ['12 ≤ x ≤ 16  ⇔  x ∈ [12; 16]'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego mueves los dos extremos y decides si cada uno entra. Lee abajo cómo se escribe el tramo con sus corchetes.' },
      ],
    },
    ejemplos: EJEMPLOS_2,
    juega: {
      consigna: 'Arrastra los extremos a y b, y elige si cada uno entra. En violeta, el tramo; abajo, cómo se escribe.',
      mision: {
        texto: 'Arma el intervalo de los x que cumplen −2 < x ≤ 3.',
        logrado: v => v.a === -2 && v.b === 3 && v.ca === 'no' && v.cb === 'si',
        bien: 'Listo: el −2 no entra y lleva ⟨; el 3 entra y lleva ].',
      },
      voz: 'Mira qué signo sale cuando un extremo no entra.',
      leyenda: [{ s: a, t: 'el extremo izquierdo' }, { s: b, t: 'el extremo derecho' }, { s: '[ ]', t: 'el extremo entra' }, { s: '⟨ ⟩', t: 'el extremo no entra' }],
      controles: [
        { id: 'a', etiqueta: 'a =', color: 'c-o', min: -5, max: 5, paso: 1, inicio: 0, decimales: 0 },
        { id: 'b', etiqueta: 'b =', color: 'c-i', min: -5, max: 5, paso: 1, inicio: 4, decimales: 0 },
        { id: 'ca', etiqueta: 'El a', opciones: SI_NO },
        { id: 'cb', etiqueta: 'El b', opciones: SI_NO },
      ],
      dibujo: v => ({ datos: juego2(v), estado: {} }),
      lectura: v => {
        const L = tramo2(v);
        if (!L.length) return [v.a > v.b ? 'a quedó a la derecha de b: ' : 'Ningún número: ', RES('∅')];
        return [L[0].a === L[0].b ? `x = ${f(v.a)}: ` : `${condDe(L[0])}: `, RES(trozo(L[0]))];
      },
      minimo: 3,
      arrastres: [
        { id: 'a', etiqueta: 'el extremo a', color: 'c-o', donde: v => enRecta(juego2(v), v.a, 2), mover: (pt, v) => ({ a: deRecta(juego2(v), pt.x) }) },
        { id: 'b', etiqueta: 'el extremo b', color: 'c-i', donde: v => enRecta(juego2(v), v.b, 2), mover: (pt, v) => ({ b: deRecta(juego2(v), pt.x) }) },
      ],
    },
    predice: {
      pregunta: ['Los ', x, ' que cumplen ', x, ' ≥ 4, ¿cómo se escriben como intervalo?'],
      datos: ['El símbolo ∞ se lee «infinito»: indica que el tramo no termina', 'En la recta, +∞ queda a la derecha y −∞ a la izquierda'],
      voz: 'Mira si el 4 cumple. Después, si hay un último número que cumpla.',
      opciones: [
        { id: 'c', texto: '[4; +∞⟩', correcta: true },
        { id: 'cerrado', texto: '[4; +∞]', error: 'NR-08', siFuera: 'Bien el corchete del 4, que entra. Pero ∞ no es un número que se alcance: no hay un último x, así que ese lado lleva ⟩.' },
        { id: 'abierto', texto: '⟨4; +∞⟩', error: 'NR-07', siFuera: 'Bien el ⟩ del infinito. Pero x ≥ 4 acepta el 4: con x = 4 queda 4 ≥ 4, que es verdad, así que lleva [.' },
        { id: 'lado', texto: '⟨−∞; 4]', error: 'TRE-LADO', siFuera: 'Bien el corchete del 4. Pero x ≥ 4 son los mayores: el 5 cumple y el 3 no, así que el tramo va hacia +∞.' },
      ],
      dibujo: { datos: recta(-2, 10, [], 'La condición x ≥ 4 sobre la recta, de −2 a 10, sin marcar', { filas: 2, enunciado: PRED2 }), estado: {} },
      revelar: { datos: recta(-2, 10, [{ tipo: 'intervalo', a: 4, b: null, ca: true, color: 'f', fila: 1, rotulo: '[4; +∞⟩' }], 'Tramo [4; +∞⟩: desde el 4, que entra, sin fin hacia la derecha', { filas: 2, enunciado: PRED2 }), estado: {} },
      coincide: 'Coincide: el 4 entra con [, y el lado que no termina lleva ⟩.',
      noCoincide: 'Revisemos: el 4 cumple 4 ≥ 4 y entra con [. Del otro lado no hay un último número: +∞ va con ⟩.',
    },
    mira: {
      haz: ['Prueba el 5, el 10 y el 1000', 'Escribe el lado sin fin', 'Mira hacia la izquierda'],
      datos: recta(-2, 10, [
        { tipo: 'punto', x: 4, color: 'f', fila: 1, rotulo: '4 cumple', desde: 1 },
        { tipo: 'intervalo', a: 4, b: null, ca: true, color: 'f', fila: 1, rotulo: '', desde: 2 },
        { tipo: 'intervalo', a: null, b: 1, cb: false, color: 'f', fila: 2, rotulo: 'x < 1', desde: 4 },
      ], 'El tramo [4; +∞⟩ en violeta; arriba, el tramo ⟨−∞; 1⟩', { filas: 2, enunciado: PRED2 }),
      voz: 'Busquemos el primer número y el último.',
      pasos: [
        { estado: { corte: 1 }, texto: 'El 4 cumple, porque 4 ≥ 4: entra en el tramo y se dibuja con círculo lleno.', ecuacion: ['4 ≥ 4'] },
        { estado: { corte: 2 }, texto: 'Cumplen también el 5, el 10 y el 1000. Elijas el que elijas, hay otro mayor que también cumple.', ecuacion: ['1000 ≥ 4', SEP, '1001 ≥ 4'] },
        { estado: { corte: 3 }, texto: 'Ese lado se escribe +∞ y lleva siempre ⟩, porque no hay un último número que entre.', ecuacion: ['x ≥ 4  ⇔  x ∈ [4; +∞⟩'] },
        { estado: { corte: 4, final: true }, texto: 'Hacia la izquierda pasa lo mismo: x < 1 no tiene un primer número.', ecuacion: ['x < 1  ⇔  x ∈ ⟨−∞; 1⟩'] },
      ],
    },
    regla: {
      texto: 'Un intervalo junta todos los números reales entre sus extremos. El corchete [ o ] mete el extremo, y ⟨ o ⟩ lo deja fuera. El infinito no es un número: −∞ y +∞ van siempre con ⟨ y ⟩.',
      ecuacion: [{ llave: ['[4'], nota: 'entra', color: 'c-o' }, '; ', { llave: ['+∞⟩'], nota: 'sin fin', color: 'c-i' }],
      condicion: 'el extremo izquierdo es menor que el derecho; si son iguales, solo [a; a] tiene un número.',
      voz: 'El infinito nunca entra: no es un número.',
      dibujo: { pieza: 'recta', datos: recta(-2, 10, [{ tipo: 'intervalo', a: 4, b: null, ca: true, color: 'f', fila: 1, rotulo: '[4; +∞⟩' }], 'El tramo [4; +∞⟩: el 4 entra y no hay último número', { filas: 1 }), estado: {} },
    },
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS2, s) },
    ahoraTu: { pieza: 'recta', voz: 'Mira si cada extremo entra antes de elegir el corchete.', generar: s => ahoraCaso(TIPOS2, s) },
  };

  // ---------- Idea 3: unión, intersección y diferencia (dos letreros) ----------
  // Objeto: los letreros de dos talleres, de 12 a 16 años y de 14 a 18 (Lee). Cambia: el inicio m de B y la operación. ·
  // Permanece: A = ⟨−1; 3] y el final de B, 5. · Progresa: el resultado y sus extremos. · Se reserva: el extremo que está
  // en A y no en B (la predicción: B empieza con ⟨). · Debe verse: cada extremo del resultado se decide aparte.
  // Errores: NR-09 usa ∪ donde va ∩, o al revés (hipótesis) · NR-10 resta los extremos (hipótesis) · NR-08 cierra el
  // infinito · TRE-EXTREMO pone mal el corchete de un extremo · TRE-COPIA da A · TRE-PUNTO cree que el extremo que toca
  // está en los dos · TRE-SIN-HUECO rellena el hueco de una unión · TRE-ORDEN calcula B − A · TRE-COMP-CORCHETE copia
  // los corchetes al complementar · TRE-OPUESTO cambia los signos de los extremos.
  const OPS = { '∩': inter, '∪': union, '−': menos };
  const opTxt = op => (op === '−' ? 'A − B' : `A ${op} B`);
  const volteaL = L => L.map(I => Object.assign({}, I, { ca: I.a === null ? false : !I.ca, cb: I.b === null ? false : !I.cb }));
  // Un número de L que no está en M (para explicar por qué L no es la respuesta).
  const testigo = (L, M) => { const D = menos(L, M); if (!D.length) return null; const I = D[0]; return I.a === null ? I.b - 1 : I.b === null ? I.a + 1 : I.a === I.b ? I.a : (I.a + I.b) / 2; };
  const dosAzar = (r, junta = true) => {
    const a1 = r.ent(-5, 1), b1 = a1 + r.ent(2, 6);
    const a2 = junta ? r.ent(a1 + 1, b1) : b1 + r.ent(1, 3), b2 = a2 + r.ent(2, 6);
    return [T(a1, r() < 0.5, b1, r() < 0.5), T(a2, r() < 0.5, b2, r() < 0.5)];
  };
  const pregAB = (A, B, que) => ['Si ', IA('A'), ` = ${trozo(A)} y `, IB('B'), ` = ${trozo(B)}, ¿cuánto es ${que}?`];
  const rectaAB = (A, B, R, rot, o = {}) => recta(Math.min(A.a, B.a) - 2, Math.max(A.b, B.b) + 2, [
    { tipo: 'intervalo', a: A.a, b: A.b, ca: A.ca, cb: A.cb, color: 'o', fila: 3, rotulo: 'A' },
    { tipo: 'intervalo', a: B.a, b: B.b, ca: B.ca, cb: B.cb, color: 'i', fila: 2, rotulo: 'B' },
    ...(R ? trozos(R, 'f', 1, rot) : []),
  ], `A = ${trozo(A)} y B = ${trozo(B)}${R ? `; ${rot} = ${conjunto(R)}` : ''}`, { filas: 3 });
  const extremosDe = R => R.flatMap(I => [I.a, I.b]).filter(v => v !== null);
  const detalle = (R, A, B, op) => extremosDe(R).slice(0, 2).map(v => `el ${f(v)} ${estaL(R, v) ? 'entra' : 'no entra'} (${esta(A, v) ? 'está' : 'no está'} en A y ${esta(B, v) ? 'está' : 'no está'} en B)`).join('; ');

  function casoOperar(op, r) {
    const [A, B] = dosAzar(r, op !== '∪' || r() < 0.55);
    const R = OPS[op]([A], [B]);
    if (!R.length || (op === '−' && R.length > 1)) return null;
    const malas = [];
    if (op === '∩') {
      const t = testigo([A], [B]);
      malas.push({ id: 'union', texto: conjunto(union([A], [B])), error: 'NR-09', siFuera: 'Bien juntar los dos intervalos. Pero eso es A ∪ B: A ∩ B deja solo los números que están en A y en B a la vez.' });
      malas.push({ id: 'copia', texto: trozo(A), error: 'TRE-COPIA', siFuera: `Bien empezar por A. Pero A ∩ B deja fuera lo que no está en B: el ${f(t)} está en A y no en B.` });
    }
    if (op === '∪') {
      malas.push({ id: 'inter', texto: conjunto(inter([A], [B])), error: 'NR-09', siFuera: 'Bien mirar los dos intervalos. Pero eso es A ∩ B: A ∪ B junta todo lo que está en A o en B.' });
      if (R.length === 2) malas.push({ id: 'sin-hueco', texto: trozo(T(R[0].a, R[0].ca, R[1].b, R[1].cb)), error: 'TRE-SIN-HUECO', siFuera: R[0].b === R[1].a ? `Bien los extremos de afuera. Pero el ${f(R[0].b)} no está en A ni en B: la unión se parte ahí.`
        : `Bien los extremos de afuera. Pero entre ${f(R[0].b)} y ${f(R[1].a)} hay un hueco: esos números no están en A ni en B.` });
      malas.push({ id: 'copia', texto: trozo(B), error: 'TRE-COPIA', siFuera: `Bien que B es parte de la unión. Pero también entra lo de A: el ${f(testigo([A], [B]))} está en A y no en B.` });
    }
    if (op === '−') {
      malas.push({ id: 'al-reves', texto: conjunto(menos([B], [A])), error: 'TRE-ORDEN', siFuera: 'Bien quitar lo común. Pero eso es B − A: A − B deja lo de A que no está en B.' });
      malas.push({ id: 'inter', texto: conjunto(inter([A], [B])), error: 'NR-09', siFuera: 'Bien mirar lo común. Pero eso es A ∩ B, y es justo lo que A − B le quita a A.' });
      if (A.a - B.a < A.b - B.b) malas.push({ id: 'resta', texto: trozo(T(A.a - B.a, A.ca, A.b - B.b, A.cb)), error: 'NR-10', siFuera: 'Bien que se trata de quitar. Pero A − B no resta los números: quita de A los números que también están en B.' });
    }
    malas.push({ id: 'corchete', texto: conjunto(volteaL(R)), error: 'TRE-EXTREMO', siFuera: `Bien los números ${extremosDe(R).slice(0, 2).map(v => f(v)).join(' y ')}. Pero cada extremo se revisa aparte: ${detalle(R, A, B, op)}.` });
    const quien = { '∩': 'está en A y en B', '∪': 'está en A o en B', '−': 'está en A y no en B' }[op];
    const regla = { '∩': 'A ∩ B guarda los números que están en los dos intervalos.', '∪': 'A ∪ B junta los números que están en alguno de los dos.', '−': 'A − B deja los números de A que no están en B.' }[op];
    return {
      pregunta: pregAB(A, B, opTxt(op)),
      datos: [{ '∩': DD.inter, '∪': DD.union, '−': DD.menos }[op], DD.corchete],
      opciones: distintas([{ id: 'c', texto: conjunto(R), correcta: true }, ...r.mezclar(malas)]),
      solucion: { texto: `${regla} Cada extremo entra si ${quien}.`, ecuacion: [`${opTxt(op)} = ${conjunto(R)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${opTxt(op)}, escrito con corchetes.` },
        { tipo: 'datos', texto: `A va de ${f(A.a)} a ${f(A.b)} y B, de ${f(B.a)} a ${f(B.b)}; cada uno con sus corchetes.` },
        { tipo: 'regla', texto: `${regla} Un extremo entra solo si ${quien}.` },
        { tipo: 'cuentas', texto: `En la recta, el resultado va ${R.length === 2 ? 'en dos tramos' : `de ${f(R[0].a)} a ${f(R[0].b)}`}.`, ecuacion: [`${opTxt(op)} = ${conjunto(R)}`],
          dibujo: { datos: rectaAB(A, B, R, opTxt(op)), estado: {} } },
        { tipo: 'sentido', texto: `Reviso los extremos: ${detalle(R, A, B, op)}.` },
      ],
      respuesta: [RES(conjunto(R))],
      dibujo: { datos: rectaAB(A, B, null), estado: {} },
      _v: { tipo: op, A, B },
    };
  }
  const casoInter = r => casoOperar('∩', r);
  const casoUnion = r => casoOperar('∪', r);
  const casoDiferencia = r => casoOperar('−', r);
  // Nivel examen: el complemento de A, o el de A ∩ B.
  function casoComplemento(r) {
    const [A, B] = dosAzar(r, true), deDos = r() < 0.4;
    const base = deDos ? inter([A], [B]) : [A];
    if (base.length !== 1 || base[0].a === base[0].b) return null;
    const K = base[0], R = compl(base), que = deDos ? '(A ∩ B)′' : 'A′';
    const mismos = `⟨−∞; ${f(K.a)}${K.ca ? ']' : '⟩'} ∪ ${K.cb ? '[' : '⟨'}${f(K.b)}; +∞⟩`;
    const cerrado = `[−∞; ${f(K.a)}${K.ca ? '⟩' : ']'} ∪ ${K.cb ? '⟨' : '['}${f(K.b)}; +∞]`;
    return {
      pregunta: deDos ? pregAB(A, B, que) : ['Si ', IA('A'), ` = ${trozo(A)}, ¿cuánto es A′?`],
      datos: deDos ? [DD.inter, DD.compl, DD.infinito] : [DD.compl, DD.infinito],
      opciones: distintas([
        { id: 'c', texto: conjunto(R), correcta: true },
        { id: 'mismos', texto: mismos, error: 'TRE-COMP-CORCHETE', siFuera: `Bien los dos tramos de afuera. Pero el ${f(K.a)} ${K.ca ? 'está' : 'no está'} en ${deDos ? 'A ∩ B' : 'A'}, así que ${K.ca ? 'no entra' : 'entra'} en el complemento.` },
        { id: 'cerrado', texto: cerrado, error: 'NR-08', siFuera: 'Bien los corchetes de los números. Pero ∞ no es un número: −∞ y +∞ van siempre con ⟨ y ⟩.' },
        { id: 'opuesto', texto: trozo(T(-K.b, K.cb, -K.a, K.ca)), error: 'TRE-OPUESTO', siFuera: `Bien que algo se da vuelta. Pero el complemento no cambia los signos: son los números que quedan fuera de ${trozo(K)}.` },
        { id: 'copia', texto: trozo(K), error: 'TRE-COPIA', siFuera: `Bien encontrar ${trozo(K)}. Pero el complemento es todo lo demás: los números que no están ahí.` },
      ]),
      solucion: { texto: `${deDos ? `Primero A ∩ B = ${trozo(K)}. ` : ''}El complemento son los dos tramos de afuera; cada extremo cambia de corchete.`, ecuacion: [`${que} = ${conjunto(R)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden ${que}: todos los números reales que no están en ${deDos ? 'A ∩ B' : 'A'}.` },
        { tipo: 'datos', texto: deDos ? `A ∩ B es lo común de A y B: ${trozo(K)}.` : `A va de ${f(A.a)} a ${f(A.b)}.` },
        { tipo: 'regla', texto: 'El complemento de un tramo son los dos tramos de afuera, hasta −∞ y +∞. Un extremo que estaba dentro queda fuera, y al revés.' },
        { tipo: 'cuentas', texto: `El ${f(K.a)} ${K.ca ? 'estaba dentro: ahora lleva ⟩' : 'estaba fuera: ahora lleva ]'}. El ${f(K.b)} ${K.cb ? 'estaba dentro: ahora lleva ⟨' : 'estaba fuera: ahora lleva ['}.`,
          ecuacion: [`${que} = ${conjunto(R)}`], dibujo: RF(K.a - 4, K.b + 4, [...trozos([K], 'o', 2, deDos ? 'A ∩ B' : 'A'), ...trozos(R, 'f', 1, que)], `${trozo(K)} y su complemento ${conjunto(R)}`, { filas: 2 }) },
        { tipo: 'sentido', texto: `Juntos, ${trozo(K)} y su complemento cubren toda la recta, sin repetir ningún número.` },
      ],
      respuesta: [RES(conjunto(R))],
      _v: { tipo: 'complemento', A, B, deDos },
    };
  }
  const TIPOS3 = [casoInter, casoUnion, casoDiferencia, casoComplemento];

  // Los dos intervalos del enunciado en la recta, sin el resultado (el lector en frío del 23 dic pidió la recta en las
  // tarjetas de operaciones). Con nombre («A», «B») si el enunciado los nombra; si no, cada uno con su escritura.
  const FIG2 = (I, J, nombres) => ({ pieza: 'recta', estado: {}, datos: recta(Math.min(I.a, J.a) - 2, Math.max(I.b, J.b) + 2, [
    { tipo: 'intervalo', a: I.a, b: I.b, ca: I.ca, cb: I.cb, color: 'o', fila: 2, rotulo: nombres ? 'A' : trozo(I) },
    { tipo: 'intervalo', a: J.a, b: J.b, ca: J.ca, cb: J.cb, color: 'i', fila: 1, rotulo: nombres ? 'B' : trozo(J) },
  ], `${nombres ? 'A = ' : ''}${trozo(I)} arriba y ${nombres ? 'B = ' : ''}${trozo(J)} abajo, en la misma recta`, { filas: 2 }) });
  // Ejemplos de la idea 3. Letras de nivel 3: B, D, A, E, C.
  const EJEMPLOS_3 = [
    { nivel: 1, titulo: 'Los dos talleres',
      enunciado: ['El taller de dibujo admite de 12 a 16 años, y el de ajedrez, de 14 a 18, con las edades de los extremos incluidas. ¿Qué edades pueden ir a los dos?'],
      datos: [DD.inter, 'x: la edad, en años'], figura: OBJ({ objeto: 'letreros', carteles: [{ titulo: 'DIBUJO', lineas: ['De 12 a 16 años'] }, { titulo: 'AJEDREZ', lineas: ['De 14 a 18 años'] }] }),
      solucion: [{ texto: 'Ir a los dos es estar en los dos intervalos a la vez: lo común va del 14 al 16, con los dos.', ecuacion: ['[12; 16] ∩ [14; 18] = [14; 16]'] }],
      respuesta: [RES('[14; 16]'), ': de 14 a 16 años.'] },
    { nivel: 1, titulo: 'Una unión que se junta',
      enunciado: ['¿Cuánto es [−2; 1] ∪ [0; 4⟩?'], datos: [DD.union, DD.corchete], figura: FIG2(T(-2, 1, 1, 1), T(0, 1, 4, 0)),
      solucion: [{ texto: 'Los dos tramos se pisan entre 0 y 1, así que la unión es un solo tramo, del −2 al 4.', ecuacion: ['[−2; 1] ∪ [0; 4⟩ = [−2; 4⟩'] }],
      respuesta: [RES('[−2; 4⟩')] },
    { nivel: 1, titulo: 'Lo común de dos tramos',
      enunciado: ['¿Cuánto es ⟨1; 6] ∩ [3; 8⟩?'], datos: [DD.inter, DD.corchete], figura: FIG2(T(1, 0, 6, 1), T(3, 1, 8, 0)),
      solucion: [{ texto: 'Lo común empieza en el 3, que está en los dos, y termina en el 6, que también está en los dos.', ecuacion: ['⟨1; 6] ∩ [3; 8⟩ = [3; 6]'] }],
      respuesta: [RES('[3; 6]')] },
    { nivel: 1, titulo: 'Quitar un pedazo',
      enunciado: ['¿Cuánto es [0; 5] − [3; 7]?'], datos: [DD.menos, DD.corchete], figura: FIG2(T(0, 1, 5, 1), T(3, 1, 7, 1)),
      solucion: [{ texto: 'A [0; 5] se le quita todo lo que está en [3; 7]: el 3 se va, así que el resultado llega hasta el 3 sin tocarlo.', ecuacion: ['[0; 5] − [3; 7] = [0; 3⟩'] }],
      respuesta: [RES('[0; 3⟩')] },
    { nivel: 1, titulo: 'El complemento de un tramo',
      enunciado: ['Si ', IA('A'), ' = ⟨−∞; 2], ¿cuánto es A′?'], datos: [DD.compl, DD.infinito],
      solucion: [{ texto: 'Fuera de A quedan los mayores que 2. El 2 está en A, así que no entra en A′.', ecuacion: ['A′ = ⟨2; +∞⟩'] }],
      respuesta: [RES('⟨2; +∞⟩')] },
    { nivel: 2, titulo: 'Una unión con hueco',
      enunciado: ['¿Cuánto es ⟨−3; −1] ∪ [2; 4⟩?'], datos: [DD.union], figura: FIG2(T(-3, 0, -1, 1), T(2, 1, 4, 0)),
      solucion: [{ texto: 'Entre −1 y 2 hay números que no están en ninguno de los dos, así que la unión queda en dos tramos.', ecuacion: ['⟨−3; −1] ∪ [2; 4⟩'] }],
      respuesta: [RES('⟨−3; −1] ∪ [2; 4⟩'), ': no se puede juntar.'] },
    { nivel: 2, titulo: 'Dos tramos disjuntos',
      enunciado: ['¿Cuánto es [1; 3⟩ ∩ [3; 6]?'], datos: [DD.inter, DD.corchete], figura: FIG2(T(1, 1, 3, 0), T(3, 1, 6, 1)),
      solucion: [{ texto: 'El único candidato es el 3, que está en [3; 6] pero no en [1; 3⟩. No queda ningún número común: los tramos son disjuntos.', ecuacion: ['[1; 3⟩ ∩ [3; 6] = ∅'] }],
      respuesta: [RES('∅')] },
    { nivel: 2, titulo: 'Un agujero en el medio',
      enunciado: ['¿Cuánto es [−4; 4] − ⟨−1; 1⟩?'], datos: [DD.menos, DD.corchete], figura: FIG2(T(-4, 1, 4, 1), T(-1, 0, 1, 0)),
      solucion: [{ texto: 'Se quita el pedazo del medio, sin sus extremos: el −1 y el 1 no estaban en ⟨−1; 1⟩, así que se quedan.', ecuacion: ['[−4; −1] ∪ [1; 4]'] }],
      respuesta: [RES('[−4; −1] ∪ [1; 4]')] },
    { nivel: 2, titulo: 'Lo que queda afuera',
      enunciado: ['Si ', IA('A'), ' = [−2; 5⟩, ¿cuánto es A′?'], datos: [DD.compl, DD.infinito],
      solucion: [{ texto: 'Fuera de A quedan dos tramos. El −2 estaba en A y sale; el 5 no estaba y entra.', ecuacion: ['A′ = ⟨−∞; −2⟩ ∪ [5; +∞⟩'] }],
      respuesta: [RES('⟨−∞; −2⟩ ∪ [5; +∞⟩')] },
    { nivel: 2, titulo: 'El descuento del cine',
      enunciado: ['Un cine hace descuento a quien tiene menos de 12 años o más de 65. Escribe las edades con descuento como unión de intervalos.'],
      datos: [DD.union, 'x: la edad, en años, con x ≥ 0'],
      solucion: [{ texto: '«O» junta dos tramos: de 0 a 12, sin el 12, y desde 65, sin el 65.', ecuacion: ['[0; 12⟩ ∪ ⟨65; +∞⟩'] }],
      respuesta: [RES('[0; 12⟩ ∪ ⟨65; +∞⟩')] },
    { nivel: 3, titulo: 'Una diferencia',
      enunciado: ['Si ', IA('A'), ' = [−3; 4⟩ y ', IB('B'), ' = ⟨1; 6], ¿cuánto es A − B?'],
      alternativas: ['[−3; 1⟩', '[−3; 1]', '[4; 6]', '⟨1; 4⟩', '[−4; −2⟩'],
      datos: [DD.menos, DD.corchete], figura: FIG2(T(-3, 1, 4, 0), T(1, 0, 6, 1), true),
      solucion: [
        { texto: 'A − B deja lo de A que no está en B. El 1 está en A y no en B, porque B empieza con ⟨: el 1 se queda.', ecuacion: ['A − B = [−3; 1]'] },
        { texto: ['La ', letra('A'), ' deja fuera al 1. La ', letra('C'), ' calcula B − A, y la ', letra('D'), ' calcula A ∩ B.'] },
        { texto: ['La ', letra('E'), ' resta los números: −3 − 1 y 4 − 6.'] },
      ],
      respuesta: [letra('B'), ', ', RES('[−3; 1]')] },
    { nivel: 3, titulo: 'El complemento de una unión',
      enunciado: ['Si ', IA('A'), ' = ⟨−∞; −1] y ', IB('B'), ' = ⟨2; +∞⟩, ¿cuánto es (A ∪ B)′?'],
      alternativas: ['[−1; 2⟩', '[−1; 2]', '⟨−1; 2⟩', '⟨−1; 2]', '∅'],
      datos: [DD.union, DD.compl],
      solucion: [
        { texto: 'Fuera de A ∪ B queda el tramo del medio. El −1 está en A, así que sale; el 2 no está en B, así que entra.', ecuacion: ['(A ∪ B)′ = ⟨−1; 2]'] },
        { texto: ['La ', letra('A'), ' pone los corchetes al revés. La ', letra('B'), ' mete al −1, y la ', letra('C'), ' deja fuera al 2.'] },
        { texto: ['La ', letra('E'), ' cree que A y B cubren toda la recta, pero entre −1 y 2 hay números.'] },
      ],
      respuesta: [letra('D'), ', ', RES('⟨−1; 2]')] },
    { nivel: 3, titulo: 'Contar en la intersección',
      enunciado: ['Si ', IA('A'), ' = ⟨−5; 3] y ', IB('B'), ' = [−1; 7⟩, ¿cuántos números enteros tiene A ∩ B?'],
      alternativas: ['5', '4', '11', '8', '3'],
      datos: [DD.inter, DD.entero], figura: FIG2(T(-5, 0, 3, 1), T(-1, 1, 7, 0), true),
      solucion: [
        { texto: 'Lo común va del −1 al 3, y los dos extremos entran.', ecuacion: ['A ∩ B = [−1; 3]', SEP, '3 − (−1) + 1 = 5'] },
        { texto: ['La ', letra('B'), ' solo resta los extremos: 3 − (−1) = 4. La ', letra('C'), ' cuenta los de A ∪ B.'] },
        { texto: ['La ', letra('D'), ' cuenta los de A, o los de B. La ', letra('E'), ' deja fuera a los dos extremos.'] },
      ],
      respuesta: [letra('A'), ', ', RES('5')] },
    { nivel: 3, titulo: 'Dos sensores',
      enunciado: ['Un sensor mide temperaturas de −10 °C a 40 °C, y otro, de 0 °C a 60 °C, con los extremos incluidos. ¿En qué tramo miden los dos?'],
      alternativas: ['[−10; 60]', '[−10; 0⟩', '⟨40; 60]', '⟨0; 40⟩', '[0; 40]'],
      datos: [DD.inter, DD.corchete],
      solucion: [
        { texto: 'Medir los dos es estar en los dos intervalos: lo común va de 0 a 40, con los dos extremos.', ecuacion: ['[−10; 40] ∩ [0; 60] = [0; 40]'] },
        { texto: ['La ', letra('A'), ' es la unión. La ', letra('B'), ' es lo que mide solo el primero, y la ', letra('C'), ', lo que mide solo el segundo.'] },
        { texto: ['La ', letra('D'), ' deja fuera los extremos, que los dos sensores miden.'] },
      ],
      respuesta: [letra('E'), ', ', RES('[0; 40]')] },
    { nivel: 3, titulo: 'Con complemento adentro',
      enunciado: ['Si ', IA('A'), ' = [0; 6] y ', IB('B'), ' = [2; 4], ¿cuánto es A ∩ B′?'],
      alternativas: ['[2; 4]', '[0; 2] ∪ [4; 6]', '[0; 2⟩ ∪ ⟨4; 6]', '⟨−∞; 2⟩ ∪ ⟨4; +∞⟩', '[0; 6]'],
      datos: [DD.inter, DD.compl], figura: FIG2(T(0, 1, 6, 1), T(2, 1, 4, 1), true),
      solucion: [
        { texto: 'B′ = ⟨−∞; 2⟩ ∪ ⟨4; +∞⟩. Lo común con A son los dos pedazos de A que quedan fuera de B.', ecuacion: ['A ∩ B′ = [0; 2⟩ ∪ ⟨4; 6]'] },
        { texto: ['La ', letra('A'), ' es A ∩ B. La ', letra('B'), ' deja el 2 y el 4, que están en B. La ', letra('D'), ' es solo B′.'] },
        { texto: ['La ', letra('E'), ' es A entero, sin quitarle nada.'] },
      ],
      respuesta: [letra('C'), ', ', RES('[0; 2⟩ ∪ ⟨4; 6]')] },
  ];

  const A3 = T(-1, false, 3, true);
  const B3 = v => (v.m < 5 ? [T(v.m, true, 5, false)] : []);
  const R3 = v => OPS[v.op]([A3], B3(v));
  const juego3 = v => recta(-4, 7, [
    { tipo: 'intervalo', a: -1, b: 3, ca: false, cb: true, color: 'o', fila: 3, rotulo: 'A' },
    ...trozos(B3(v), 'i', 2, 'B'),
    ...trozos(R3(v), 'f', 1, opTxt(v.op)),
  ], `A = ⟨−1; 3], B = ${conjunto(B3(v))}; ${opTxt(v.op)} = ${conjunto(R3(v))}`, { filas: 3 });
  const PREDA = T(-1, false, 3, true), PREDB = T(3, false, 5, false);
  const pred3 = extra => recta(-3, 7, [
    { tipo: 'intervalo', a: -1, b: 3, ca: false, cb: true, color: 'o', fila: 3, rotulo: 'A' },
    { tipo: 'intervalo', a: 3, b: 5, ca: false, cb: false, color: 'i', fila: 2, rotulo: 'B' }, ...extra,
  ], `A = ${trozo(PREDA)} y B = ${trozo(PREDB)}${extra.length ? '; el 3 está en A y no en B: A ∩ B = ∅' : ''}`, { filas: 3 });
  const MIRA_B = T(2, true, 5, false);
  const intervalos = {
    id: 'intervalos',
    titulo: 'Unión, intersección y diferencia',
    pregunta: '¿Cómo se juntan, se cruzan o se restan dos intervalos?',
    temas: ['Intervalos y sus operaciones'],
    pieza: 'recta',
    aprendizaje: '∩ deja lo común, ∪ lo de alguno, A − B lo de A que no está en B y A′ lo de afuera; cada extremo va aparte.',
    actividad: 'Mover un intervalo B sobre otro fijo y mirar cómo cambia el resultado.',
    // Lee: qué hace cada operación con un ejemplo de extremos que entran en los dos; no toca el extremo que está en uno
    // solo (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Dos talleres', texto: 'Un colegio ofrece dos talleres: dibujo admite de 12 a 16 años, y ajedrez, de 14 a 18. Quien tiene 15 años puede ir a los dos; quien tiene 13, solo a dibujo, y quien tiene 17, solo a ajedrez.',
          pieza: 'alg-reales', dibujo: { datos: { objeto: 'letreros', carteles: [{ titulo: 'DIBUJO', lineas: ['De 12 a 16 años'] }, { titulo: 'AJEDREZ', lineas: ['De 14 a 18 años'] }] }, estado: {} } },
        { titulo: 'Cuatro operaciones', texto: 'A ∩ B deja lo que está en los dos, y A ∪ B junta lo que está en alguno. A − B, la diferencia de conjuntos, deja lo de A que no está en B; A′ es todo lo que no está en A.',
          ecuacion: ['[12; 16] ∩ [14; 18] = [14; 16]'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, A queda fija y tú mueves el inicio m de B. Mira cómo cambia el resultado y qué pasa con cada extremo.' },
      ],
    },
    ejemplos: EJEMPLOS_3,
    juega: {
      consigna: 'A = ⟨−1; 3] queda fija. Mueve el inicio m de B = [m; 5⟩ y elige la operación; el resultado sale en violeta.',
      mision: {
        texto: 'Mueve B hasta que A ∩ B sea un solo número.',
        logrado: v => v.op === '∩' && v.m === 3,
        bien: 'Listo: el 3 está en A y en B, y es el único número que comparten.',
      },
      voz: 'Antes de mirar el resultado, pregúntate si el 3 está en los dos.',
      leyenda: [{ s: IA('A'), t: 'el intervalo fijo ⟨−1; 3]' }, { s: IB('B'), t: 'el intervalo [m; 5⟩' }, { s: RES('A ∩ B'), t: 'el resultado de la operación' }],
      controles: [
        { id: 'm', etiqueta: 'Inicio de B, m =', color: 'c-i', min: -3, max: 4, paso: 1, inicio: 1, decimales: 0 },
        { id: 'op', etiqueta: 'Operación', opciones: [{ valor: '∩', texto: 'A ∩ B' }, { valor: '∪', texto: 'A ∪ B' }, { valor: '−', texto: 'A − B' }] },
      ],
      dibujo: v => ({ datos: juego3(v), estado: {} }),
      lectura: v => [`${opTxt(v.op)} = `, RES(conjunto(R3(v)))],
      minimo: 3,
      arrastres: [{ id: 'inicio-b', etiqueta: 'el inicio de B', color: 'c-i', donde: v => enRecta(juego3(v), v.m, EJE), mover: (pt, v) => ({ m: deRecta(juego3(v), pt.x) }) }],
    },
    predice: {
      pregunta: ['Si ', IA('A'), ' = ⟨−1; 3] y ', IB('B'), ' = ⟨3; 5⟩, ¿cuánto es ', IA('A'), ' ∩ ', IB('B'), '?'],
      datos: ['A ∩ B: los números que están en A y en B a la vez', 'A va de −1 a 3, y B, de 3 a 5', '∅ es el conjunto vacío, sin ningún número; {3} es el conjunto que solo tiene al 3'],
      voz: 'Mira con cuidado el número donde se tocan.',
      opciones: [
        { id: 'c', texto: '∅', correcta: true },
        { id: 'punto', texto: '{3}', error: 'TRE-PUNTO', siFuera: 'Bien mirar el 3, el único candidato. Pero el ⟨ de B deja fuera al 3: está en A y no en B, así que no queda ningún número común.' },
        { id: 'union', texto: '⟨−1; 5⟩', error: 'NR-09', siFuera: 'Bien juntar los dos tramos. Pero eso es A ∪ B, lo que está en alguno. A ∩ B pide estar en los dos a la vez.' },
        { id: 'a', texto: '⟨−1; 3]', error: 'TRE-COPIA', siFuera: 'Bien que A ∩ B sale de A. Pero el 0 está en A y no en B: ⟨−1; 3] tiene números que B no tiene.' },
      ],
      dibujo: { datos: pred3([]), estado: {} },
      revelar: { datos: pred3([{ tipo: 'punto', x: 3, color: 'f', fila: 1, abierto: true, rotulo: 'A ∩ B = ∅' }]), estado: {} },
      coincide: 'Coincide: el 3 está en A pero no en B, y no queda ningún número común.',
      noCoincide: 'Revisemos: A llega hasta el 3 incluido y B empieza justo después del 3. El único candidato era el 3, y B lo deja fuera.',
    },
    mira: {
      haz: ['Junta los dos tramos', 'Quítale B al tramo A', 'Mira lo que queda fuera de A'],
      datos: recta(-4, 7, [
        { tipo: 'intervalo', a: -1, b: 3, ca: false, cb: true, color: 'o', fila: 5, rotulo: 'A' },
        { tipo: 'intervalo', a: 2, b: 5, ca: true, cb: false, color: 'i', fila: 4, rotulo: 'B' },
        ...trozos(inter([A3], [MIRA_B]), 'f', 3, 'A ∩ B', 1),
        ...trozos(union([A3], [MIRA_B]), 'f', 2, 'A ∪ B', 2),
        ...trozos(menos([A3], [MIRA_B]), 'f', 1, 'A − B', 3),
      ], 'A = ⟨−1; 3] y B = [2; 5⟩; A ∩ B = [2; 3], A ∪ B = ⟨−1; 5⟩ y A − B = ⟨−1; 2⟩', { filas: 5 }),
      voz: 'Revisemos cada extremo con dos preguntas: ¿está en A? ¿Está en B?',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con B = [2; 5⟩, lo común va del 2 al 3. El 2 está en los dos, y el 3 también.', ecuacion: ['A ∩ B = [2; 3]'] },
        { estado: { corte: 2 }, texto: 'La unión junta los dos tramos sin huecos. El −1 no está en ninguno y el 5 tampoco.', ecuacion: ['A ∪ B = ⟨−1; 5⟩'] },
        { estado: { corte: 3 }, texto: 'A − B quita de A lo que está en B. El 2 está en B, así que sale.', ecuacion: ['A − B = ⟨−1; 2⟩'] },
        { estado: { corte: 3, final: true }, texto: 'El complemento A′ es lo que queda fuera de A: los dos tramos de los costados.', ecuacion: ['A′ = ⟨−∞; −1] ∪ ⟨3; +∞⟩'] },
      ],
    },
    regla: {
      texto: 'A ∩ B guarda los números que están en los dos, y A ∪ B los que están en alguno. A − B quita de A lo que está en B. A′ es lo que no está en A: si A = ⟨−1; 3], A′ = ⟨−∞; −1] ∪ ⟨3; +∞⟩. Cada extremo se decide aparte.',
      ecuacion: ['⟨−1; 3] ∩ [2; 5⟩ = ', { llave: ['[2; 3]'], nota: 'en los dos', color: 'c-f' }],
      condicion: 'A y B son conjuntos de números reales; si no queda ningún número, el resultado es ∅.',
      voz: 'Pregunta por cada extremo: ¿está en A? ¿Está en B?',
      dibujo: { pieza: 'recta', datos: recta(-4, 7, [
        { tipo: 'intervalo', a: -1, b: 3, ca: false, cb: true, color: 'o', fila: 3, rotulo: 'A' },
        { tipo: 'intervalo', a: 2, b: 5, ca: true, cb: false, color: 'i', fila: 2, rotulo: 'B' },
        { tipo: 'intervalo', a: 2, b: 3, ca: true, cb: true, color: 'f', fila: 1, rotulo: 'A ∩ B' },
      ], 'A = ⟨−1; 3], B = [2; 5⟩ y A ∩ B = [2; 3]', { filas: 3 }), estado: {} },
    },
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS3, s) },
    ahoraTu: { pieza: 'recta', voz: 'Pregunta por cada extremo si está en A y si está en B.', generar: s => ahoraCaso(TIPOS3, s) },
  };

  // ---------- Idea 4: dónde cae una expresión (la balanza del mercado) ----------
  // Objeto: una bolsa de papa de 2 kg a 3 kg, a S/ 3 el kilo (Lee). Cambia: k y m en kx + m. · Permanece: x ∈ [1; 3⟩. ·
  // Progresa: dónde queda kx + m y qué corchete lleva cada extremo. · Se reserva: 1/x (la predicción). · Debe verse: con k
  // negativo, el extremo que entraba pasa al otro lado.
  // Errores: TRE-SIN-VUELTA calcula bien los extremos y no los ordena · TRE-CORCHETE ordena los números y deja los
  // corchetes donde estaban · TRE-SIN-M olvida sumar m · TRE-UN-EXTREMO suma m a un solo extremo · TRE-SIGNO multiplica
  // sin el signo de k · TRE-OPUESTO confunde 1/x con −x · TRE-COPIA da el intervalo de x · TRE-A-MEDIAS se queda en x + m ·
  // TRE-SIN-C olvida el numerador.
  const linTxt = (k, m) => (k === 0 ? f(m) : `${mon(k, 'x')}${m ? ` ${m > 0 ? '+' : '−'} ${f(Math.abs(m))}` : ''}`);
  const abre = c => (c ? '[' : '⟨'), cierra = c => (c ? ']' : '⟩');
  const iv = (ta, ca, tb, cb) => `${abre(ca)}${ta};\u00a0${tb}${cierra(cb)}`;
  const intervaloX = r => { const p = r.ent(-4, 3), q = p + r.ent(2, 5); return T(p, r() < 0.5, q, r() < 0.5); };
  const pregX = (I, E) => ['Si ', x, ' ∈ ', IX(trozo(I)), `, ¿en qué intervalo está ${E}?`];

  function casoAfin4(signo, r) {
    const I = intervaloX(r), { a: p, b: q, ca: cp, cb: cq } = I;
    const k = signo * r.ent(2, 5), m = r.noCero(-9, 9), E = linTxt(k, m), vp = k * p + m, vq = k * q + m;
    const bien = k > 0 ? iv(f(vp), cp, f(vq), cq) : iv(f(vq), cq, f(vp), cp);
    const malas = k > 0 ? [
      { id: 'sin-m', texto: iv(f(k * p), cp, f(k * q), cq), error: 'TRE-SIN-M', siFuera: `Bien multiplicar los extremos por ${f(k)}. Pero falta sumar ${f(m)} a los dos: ${f(k * p)} + ${par(m)} = ${f(vp)}.` },
      // Suma m a un solo extremo: al de arriba si m es positivo y al de abajo si es negativo, para que el intervalo no quede al revés.
      m > 0 ? { id: 'un-extremo', texto: iv(f(k * p), cp, f(vq), cq), error: 'TRE-UN-EXTREMO', siFuera: `Bien el ${f(vq)}. Pero el ${f(m)} se suma también al otro extremo: ${f(k * p)} + ${par(m)} = ${f(vp)}.` }
        : { id: 'un-extremo', texto: iv(f(vp), cp, f(k * q), cq), error: 'TRE-UN-EXTREMO', siFuera: `Bien el ${f(vp)}. Pero el ${f(m)} se suma también al otro extremo: ${f(k * q)} + ${par(m)} = ${f(vq)}.` },
      { id: 'corchete', texto: iv(f(vp), !cp, f(vq), !cq), error: 'TRE-CORCHETE', siFuera: `Bien los números ${f(vp)} y ${f(vq)}. Pero con k positivo cada corchete se queda: el ${f(vp)} sale del ${f(p)}, que ${cp ? 'entra' : 'no entra'}.` },
    ] : [
      { id: 'sin-vuelta', texto: iv(f(vp), cp, f(vq), cq), error: 'TRE-SIN-VUELTA', siFuera: `Bien los números ${f(vp)} y ${f(vq)}. Pero ${f(vq)} es menor que ${f(vp)}, y un intervalo se escribe de menor a mayor.` },
      { id: 'corchete', texto: iv(f(vq), cp, f(vp), cq), error: 'TRE-CORCHETE', siFuera: `Bien el orden de los números. Pero cada corchete viaja con su número: el ${f(vq)} sale del ${f(q)}, que ${cq ? 'entra' : 'no entra'}.` },
      { id: 'signo', texto: iv(f(-k * p + m), cp, f(-k * q + m), cq), error: 'TRE-SIGNO', siFuera: `Bien sumar ${f(m)}. Pero se multiplica por ${f(k)}, con su signo: ${f(k)} · ${par(p)} + ${par(m)} = ${f(vp)}.` },
      { id: 'sin-m', texto: iv(f(k * q), cq, f(k * p), cp), error: 'TRE-SIN-M', siFuera: `Bien multiplicar por ${f(k)} y dar vuelta. Pero falta sumar ${f(m)} a los dos extremos.` },
    ];
    const lo = Math.min(vp, vq), hi = Math.max(vp, vq);
    return {
      pregunta: pregX(I, E),
      datos: [DD.extremos, DD.positivo, DD.negativo],
      opciones: distintas([{ id: 'c', texto: bien, correcta: true }, ...malas]),
      solucion: { texto: `Se calcula ${E} en cada extremo: el ${f(p)} da ${f(vp)} y el ${f(q)} da ${f(vq)}${k < 0 ? '; con k negativo, se dan vuelta con sus corchetes' : ''}.`, ecuacion: [`${E} ∈ ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden entre qué números está ${E} cuando x recorre ${trozo(I)}.` },
        { tipo: 'datos', texto: [`x va de ${f(p)} a ${f(q)}; el número que multiplica a x es ${f(k)}, `, k < 0 ? 'negativo.' : 'positivo.'] },
        { tipo: 'regla', texto: 'Con k positivo, el extremo menor da el valor menor y los corchetes se quedan. Con k negativo, los extremos cambian de lugar con sus corchetes.' },
        { tipo: 'cuentas', texto: `Calculo ${E} en los dos extremos.`, ecuacion: [`${f(k)} · ${par(p)} + ${par(m)} = ${f(vp)}`, SEP, `${f(k)} · ${par(q)} + ${par(m)} = ${f(vq)}`] },
        { tipo: 'cuentas', texto: `De menor a mayor, cada número con el corchete de su extremo de x.`, ecuacion: [`${E} ∈ ${bien}`],
          dibujo: RF(lo - 2, hi + 2, [{ tipo: 'intervalo', a: lo, b: hi, ca: k > 0 ? cp : cq, cb: k > 0 ? cq : cp, color: 'f', fila: 1, rotulo: E }], `${E} recorre ${bien}`, { filas: 1, cada: hi - lo > 14 ? 4 : 2 }) },
        { tipo: 'sentido', texto: `Pruebo con x = ${f((p + q) / 2)}, el medio: ${E} da ${f(k * (p + q) / 2 + m)}, que está entre ${f(lo)} y ${f(hi)}.` },
      ],
      respuesta: [RES(bien)],
      _v: { tipo: k > 0 ? 'afinPos' : 'afinNeg', I, k, m },
    };
  }
  const casoAfinPos = r => casoAfin4(1, r);
  const casoAfinNeg = r => casoAfin4(-1, r);
  function casoInverso(r) {
    const p = r.ent(1, 5), q = p + r.ent(1, 5), cp = r() < 0.5, cq = r() < 0.5, I = T(p, cp, q, cq);
    const u = n => fr(1, n), bien = iv(u(q), cq, u(p), cp);
    return {
      pregunta: pregX(I, '1/x'),
      datos: [DD.inverso, '1/x se lee «uno entre x»'],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'sin-vuelta', texto: iv(u(p), cp, u(q), cq), error: 'TRE-SIN-VUELTA', siFuera: `Bien calcular ${u(p)} y ${u(q)}. Pero ${u(q)} es menor que ${u(p)}: mientras x crece, 1/x baja.` },
        { id: 'corchete', texto: iv(u(q), cp, u(p), cq), error: 'TRE-CORCHETE', siFuera: `Bien el orden. Pero cada corchete viaja con su número: ${u(q)} sale del ${f(q)}, que ${cq ? 'entra' : 'no entra'}.` },
        { id: 'opuesto', texto: iv(f(-q), cq, f(-p), cp), error: 'TRE-OPUESTO', siFuera: `Bien que algo se da vuelta. Pero 1/x no es −x: con x = ${f(q)}, 1/x vale ${u(q)}, que es positivo.` },
        { id: 'copia', texto: trozo(I), error: 'TRE-COPIA', siFuera: `Bien empezar por los extremos de x. Pero hay que calcular 1/x en cada uno: el ${f(q)} da ${u(q)}.` },
      ]),
      solucion: { texto: `1/x baja mientras x crece: el ${f(q)} da el menor, ${u(q)}, y el ${f(p)} da el mayor, ${u(p)}.`, ecuacion: [`1/x ∈ ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden entre qué números está 1/x cuando x recorre ${trozo(I)}.` },
        { tipo: 'datos', texto: `x va de ${f(p)} a ${f(q)}, siempre positivo.` },
        { tipo: 'regla', texto: 'Con números positivos, el inverso da vuelta el orden: el mayor x da el menor 1/x. Cada corchete viaja con su extremo.' },
        { tipo: 'cuentas', texto: 'Calculo 1/x en los dos extremos.', ecuacion: [`1/${f(p)} = ${u(p)}`, SEP, `1/${f(q)} = ${u(q)}`] },
        { tipo: 'cuentas', texto: `El ${u(q)} va primero, con el corchete del ${f(q)}; el ${u(p)} va al final, con el del ${f(p)}.`, ecuacion: [`1/x ∈ ${bien}`],
          dibujo: RF(0, 1, [{ tipo: 'intervalo', a: 1 / q, b: 1 / p, ca: cq, cb: cp, color: 'f', fila: 1, rotulo: '1/x' }], `1/x recorre ${bien}`, { filas: 1, paso: 0.1, cada: 5, decimales: 1 }) },
        { tipo: 'sentido', texto: `Pruebo con x = ${f((p + q) / 2)}: 1/x vale ${fr(2, p + q)}, que está entre ${u(q)} y ${u(p)}.` },
      ],
      respuesta: [RES(bien)],
      _v: { tipo: 'inverso', I },
    };
  }
  // Nivel examen: c/(x + m) con x en un intervalo de positivos (San Marcos 2021 pidió uno así).
  function casoCompuesto(r) {
    const p = r.ent(1, 4), q = p + r.ent(1, 4), m = r.ent(1, 3), c = r.uno([6, 12, 24, 60]), cp = r() < 0.5, cq = r() < 0.5, I = T(p, cp, q, cq);
    const E = `${c}/(x + ${m})`, w = n => fr(c, n), bien = iv(w(q + m), cq, w(p + m), cp);
    return {
      pregunta: pregX(I, E),
      datos: [DD.inverso, DD.positivo],
      opciones: distintas([
        { id: 'c', texto: bien, correcta: true },
        { id: 'sin-vuelta', texto: iv(w(p + m), cp, w(q + m), cq), error: 'TRE-SIN-VUELTA', siFuera: `Bien los dos números. Pero ${w(q + m)} es menor que ${w(p + m)}: al dividir entre algo más grande sale menos.` },
        { id: 'sin-m', texto: iv(w(q), cq, w(p), cp), error: 'TRE-SIN-M', siFuera: `Bien dar vuelta los extremos. Pero el denominador es x + ${m}: primero se suma ${m}, y x + ${m} va de ${f(p + m)} a ${f(q + m)}.` },
        { id: 'a-medias', texto: iv(f(p + m), cp, f(q + m), cq), error: 'TRE-A-MEDIAS', siFuera: `Bien sumar ${m}. Pero eso es solo x + ${m}; falta dividir ${c} entre cada extremo.` },
        { id: 'sin-c', texto: iv(fr(1, q + m), cq, fr(1, p + m), cp), error: 'TRE-SIN-C', siFuera: `Bien el inverso de x + ${m}. Pero arriba va ${c}, no 1: falta multiplicar por ${c}.` },
      ]),
      solucion: { texto: `Se suma ${m}: x + ${m} va de ${f(p + m)} a ${f(q + m)}. Después se divide ${c} entre cada extremo, y el orden se da vuelta.`, ecuacion: [`${E} ∈ ${bien}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden entre qué números está ${E} cuando x recorre ${trozo(I)}.` },
        { tipo: 'datos', texto: `x va de ${f(p)} a ${f(q)}; el numerador es ${c}, positivo.` },
        { tipo: 'regla', texto: 'Se arma la expresión paso a paso: primero x + m, después su inverso, al final se multiplica. El inverso de positivos da vuelta el orden.' },
        { tipo: 'cuentas', texto: `Sumo ${m} en los tres miembros.`, ecuacion: [`${f(p + m)} ${cp ? '≤' : '<'} x + ${m} ${cq ? '≤' : '<'} ${f(q + m)}`] },
        { tipo: 'cuentas', texto: `Divido ${c} entre cada extremo y doy vuelta el orden, con sus corchetes.`, ecuacion: [`${c}/${f(q + m)} = ${w(q + m)}`, SEP, `${c}/${f(p + m)} = ${w(p + m)}`, SEP, `${E} ∈ ${bien}`] },
        { tipo: 'sentido', texto: `Pruebo con x = ${f(p)}: ${c}/${f(p + m)} = ${w(p + m)}, el mayor valor, ${cp ? 'que entra' : 'que no se alcanza'}.` },
      ],
      respuesta: [RES(bien)],
      _v: { tipo: 'compuesto', I, m, c },
    };
  }
  const TIPOS4 = [casoAfinPos, casoAfinNeg, casoInverso, casoCompuesto];

  // Ejemplos de la idea 4. Letras de nivel 3: E, C, A, D, B.
  const EJEMPLOS_4 = [
    { nivel: 1, titulo: 'La bolsa de papa',
      enunciado: ['Una bolsa de papa pesa de 2 kg a 3 kg, con los dos pesos posibles. Si el kilo cuesta S/ 3, ¿entre qué precios está la bolsa?'],
      datos: [DD.positivo, 'x: el peso de la bolsa, en kg; el precio es 3x soles'], figura: OBJ({ objeto: 'balanza', pantalla: '? kg', precio: 'Papa: S/ 3 el kilo' }),
      solucion: [{ texto: 'Se multiplica por 3, que es positivo, cada extremo de 2 ≤ x ≤ 3.', ecuacion: ['6 ≤ 3x ≤ 9'] }],
      respuesta: ['Entre ', RES('S/ 6 y S/ 9'), '.'] },
    { nivel: 1, titulo: 'Sumar a un intervalo',
      enunciado: ['Si ', x, ' ∈ ⟨−1; 4], ¿en qué intervalo está x + 3?'], datos: ['x ∈ ⟨−1; 4] es lo mismo que −1 < x ≤ 4', 'Sumar 3 corre un número 3 lugares a la derecha en la recta'],
      solucion: [{ texto: 'Se suma 3 a cada extremo; los corchetes se quedan.', ecuacion: ['−1 + 3 = 2', SEP, '4 + 3 = 7'] }],
      respuesta: [RES('⟨2; 7]')] },
    { nivel: 1, titulo: 'Multiplicar por 2',
      enunciado: ['Si ', x, ' ∈ [−2; 5⟩, ¿en qué intervalo está 2x?'], datos: ['x ∈ [−2; 5⟩ es lo mismo que −2 ≤ x < 5', '2x: el doble de x'],
      solucion: [{ texto: 'Se multiplica por 2, que es positivo, cada extremo; los corchetes se quedan.', ecuacion: ['2 · (−2) = −4', SEP, '2 · 5 = 10'] }],
      respuesta: [RES('[−4; 10⟩')] },
    { nivel: 1, titulo: 'Cambiar de signo',
      enunciado: ['Si ', x, ' ∈ [1; 4], ¿en qué intervalo está −x?'], datos: ['x ∈ [1; 4] es lo mismo que 1 ≤ x ≤ 4', '−x: el opuesto de x, a la misma distancia del 0 y al otro lado'],
      solucion: [{ texto: 'Multiplicar por −1 da vuelta el orden: el 4 da −4, que pasa a ser el menor.', ecuacion: ['1 ≤ x ≤ 4  ⇒  −4 ≤ −x ≤ −1'] }],
      respuesta: [RES('[−4; −1]')] },
    { nivel: 1, titulo: 'De metros a centímetros',
      enunciado: ['Una cinta mide de 1,2 m a 1,5 m, con las dos medidas posibles. ¿Entre cuántos centímetros mide?'],
      datos: [DD.positivo, '1 m = 100 cm'],
      solucion: [{ texto: 'Se multiplica por 100 cada extremo; los corchetes se quedan.', ecuacion: ['1,2 · 100 = 120', SEP, '1,5 · 100 = 150'] }],
      respuesta: [RES('[120; 150]'), ', en cm.'] },
    { nivel: 2, titulo: 'Con un número negativo',
      enunciado: ['Si ', x, ' ∈ [−1; 3⟩, ¿en qué intervalo está 5 − 2x?'], datos: [DD.extremos, DD.negativo],
      solucion: [{ texto: 'Se calcula en cada extremo: el −1 da 7 y el 3 da −1.', ecuacion: ['5 − 2 · (−1) = 7', SEP, '5 − 2 · 3 = −1'] },
        { texto: 'Con −2 delante, los extremos cambian de lugar con sus corchetes: el 7 entra y el −1 no.', ecuacion: ['5 − 2x ∈ ⟨−1; 7]'] }],
      respuesta: [RES('⟨−1; 7]')] },
    { nivel: 2, titulo: 'El inverso de un intervalo',
      enunciado: ['Si ', x, ' ∈ [4; 10], ¿en qué intervalo está 1/x?'], datos: [DD.inverso],
      solucion: [{ texto: 'Mientras x crece, 1/x baja: el 10 da el menor y el 4 da el mayor.', ecuacion: ['1/10 ≤ 1/x ≤ 1/4'] }],
      respuesta: [RES('[1/10; 1/4]')] },
    { nivel: 2, titulo: 'Un extremo que no entra',
      enunciado: ['Si ', x, ' ∈ ⟨1; 5], ¿en qué intervalo está 1/x?'], datos: [DD.inverso, DD.corchete],
      solucion: [{ texto: 'El 5 entra y da 1/5, que es el menor valor y también entra. El 1 no entra y da 1, que es el mayor valor y tampoco entra.', ecuacion: ['1/5 ≤ 1/x < 1'] }],
      respuesta: [RES('[1/5; 1⟩')] },
    { nivel: 2, titulo: 'Una noche en grados Fahrenheit',
      enunciado: ['Una noche de julio, en el altiplano, la temperatura C estuvo de −10 °C a 0 °C. Con F = 1,8C + 32 se pasa a grados Fahrenheit. ¿Entre qué valores estuvo F?'],
      datos: [DD.extremos, DD.positivo],
      solucion: [{ texto: 'Se calcula F en cada extremo; 1,8 es positivo, así que el orden se queda.', ecuacion: ['1,8 · (−10) + 32 = 14', SEP, '1,8 · 0 + 32 = 32'] }],
      respuesta: ['Entre ', RES('14 °F y 32 °F'), '.'] },
    { nivel: 2, titulo: 'Dos pasos seguidos',
      enunciado: ['Si ', x, ' ∈ ⟨2; 6⟩, ¿en qué intervalo está (x − 2)/4?'], datos: [DD.sumar, DD.positivo],
      solucion: [{ texto: 'Primero se resta 2 a cada extremo, y después se divide entre 4.', ecuacion: ['0 < x − 2 < 4', SEP, '0 < (x − 2)/4 < 1'] }],
      respuesta: [RES('⟨0; 1⟩')] },
    { nivel: 3, titulo: 'Una fracción con x abajo',
      enunciado: ['Si ', x, ' ∈ [1; 3], ¿en qué intervalo está 6/(x + 1)?'],
      alternativas: ['[3; 3/2]', '[2; 4]', '[1/4; 1/2]', '[2; 6]', '[3/2; 3]'],
      datos: [DD.inverso, DD.positivo],
      solucion: [
        { texto: 'Se suma 1: x + 1 va de 2 a 4. Después se divide 6 entre cada extremo, y el orden se da vuelta.', ecuacion: ['6/4 = 3/2', SEP, '6/2 = 3'] },
        { texto: ['La ', letra('A'), ' no ordena de menor a mayor. La ', letra('B'), ' se queda en x + 1, y la ', letra('C'), ' olvida multiplicar por 6.'] },
        { texto: ['La ', letra('D'), ' olvida sumar 1: calcula 6/3 y 6/1.'] },
      ],
      respuesta: [letra('E'), ', ', RES('[3/2; 3]')] },
    { nivel: 3, titulo: 'Los enteros de la expresión',
      enunciado: ['Si ', x, ' ∈ ⟨−2; 3], ¿cuántos valores enteros puede tomar 2x + 1?'],
      alternativas: ['5', '11', '10', '9', 'Infinitos'],
      datos: [DD.extremos, DD.entero],
      solucion: [
        { texto: 'El −2 da −3, que no entra, y el 3 da 7, que entra. Los enteros van del −2 al 7.', ecuacion: ['2x + 1 ∈ ⟨−3; 7]', SEP, '7 − (−2) + 1 = 10'] },
        { texto: ['La ', letra('A'), ' cuenta los enteros de x, no los de 2x + 1. La ', letra('B'), ' cuenta también el −3.'] },
        { texto: ['La ', letra('D'), ' deja fuera el 7, que entra. La ', letra('E'), ' cuenta los reales, no los enteros.'] },
      ],
      respuesta: [letra('C'), ', ', RES('10')] },
    { nivel: 3, titulo: 'El vuelto',
      enunciado: ['Pagas con S/ 50 una compra de x soles, con 18 < x < 23. ¿En qué intervalo está el vuelto?'],
      alternativas: ['⟨27; 32⟩', '⟨32; 27⟩', '⟨68; 73⟩', '⟨−23; −18⟩', '[27; 32]'],
      datos: [DD.extremos, DD.negativo, 'El vuelto es 50 − x'],
      solucion: [
        { texto: 'El 18 da 32 y el 23 da 27. Con −x, el orden se da vuelta, y ningún extremo entra.', ecuacion: ['50 − 23 < 50 − x < 50 − 18'] },
        { texto: ['La ', letra('B'), ' no ordena de menor a mayor. La ', letra('C'), ' suma 50 + x en vez de restar.'] },
        { texto: ['La ', letra('D'), ' cambia el signo y no suma 50. La ', letra('E'), ' mete los extremos, que no entran.'] },
      ],
      respuesta: [letra('A'), ', ', RES('⟨27; 32⟩')] },
    { nivel: 3, titulo: 'El mayor valor',
      enunciado: ['Si ', x, ' ∈ [−3; 2], ¿cuál es el mayor valor que puede tomar 4 − 3x?'],
      alternativas: ['−2', '10', '−5', '13', '7'],
      datos: [DD.extremos, DD.negativo],
      solucion: [
        { texto: 'Con −3 delante, el mayor valor sale del menor x, el −3.', ecuacion: ['4 − 3 · (−3) = 13'] },
        { texto: ['La ', letra('A'), ' usa x = 2, que da el menor. La ', letra('B'), ' calcula 4 + 3 · 2.'] },
        { texto: ['La ', letra('C'), ' calcula 4 − 3 · 3, sin el signo del −3. La ', letra('E'), ' suma 4 + 3 sin la x.'] },
      ],
      respuesta: [letra('D'), ', ', RES('13')] },
    { nivel: 3, titulo: 'Inverso y resta',
      enunciado: ['Si 2 < ', x, ' < 4, ¿en qué intervalo está 1/x − 1?'],
      alternativas: ['⟨−1/2; −3/4⟩', '⟨−3/4; −1/2⟩', '⟨1; 3⟩', '⟨5/4; 3/2⟩', '⟨1/4; 1/2⟩'],
      datos: [DD.inverso, DD.sumar],
      solucion: [
        { texto: 'El inverso da vuelta el orden: 1/x va de 1/4 a 1/2. Después se resta 1.', ecuacion: ['1/4 − 1 = −3/4', SEP, '1/2 − 1 = −1/2'] },
        { texto: ['La ', letra('A'), ' no ordena de menor a mayor. La ', letra('C'), ' calcula x − 1, sin el inverso.'] },
        { texto: ['La ', letra('D'), ' suma 1 en vez de restar. La ', letra('E'), ' olvida restar 1.'] },
      ],
      respuesta: [letra('B'), ', ', RES('⟨−3/4; −1/2⟩')] },
  ];

// Juego de la idea 4 (pasada final del 23 dic). x recorre [1; 2⟩ y el alumno elige la expresión: kx + m o k/x + m. Con
  // la segunda toca un inverso antes de la Predice (1/x en [2; 5], que aquí no se puede armar: el intervalo de x es otro).
  // La recta va de −7 a 7 (antes, de −14 a 14) y x va en la fila de arriba, separada del resultado.
  const X4 = T(1, true, 2, false);
  const expTxt = v => (v.e === 'div' ? (v.k === 0 ? f(v.m) : `${f(v.k)}/x${v.m ? ` ${v.m > 0 ? '+' : '−'} ${f(Math.abs(v.m))}` : ''}`) : linTxt(v.k, v.m));
  // Valor en x = 1 (entra) y en x = 2 (no entra); se ordenan de menor a mayor con su corchete.
  const R4 = v => { const p = v.k + v.m, q = (v.e === 'div' ? v.k / 2 : 2 * v.k) + v.m; return p === q ? [T(p, 1, p, 1)] : p < q ? [T(p, true, q, false)] : [T(q, false, p, true)]; };
  const juego4 = v => recta(-7, 7, [
    { tipo: 'intervalo', a: 1, b: 2, ca: true, cb: false, color: 'o', fila: 3, rotulo: '[1; 2⟩' },
    ...trozos(R4(v), 'f', 1, expTxt(v)),
  ], `x recorre [1; 2⟩; ${expTxt(v)} recorre ${conjunto(R4(v))}`, { filas: 3, cada: 1 });
  const PRED4 = (extra, alt) => recta(0, 6, [{ tipo: 'intervalo', a: 2, b: 5, ca: true, cb: true, color: 'o', fila: 2, rotulo: '[2; 5]' }, ...extra], alt, { filas: 2 });
  const acotar = {
    id: 'acotar',
    titulo: 'Dónde cae una expresión',
    pregunta: 'Si se sabe entre qué números está x, ¿entre cuáles está una expresión con x?',
    temas: ['Acotar expresiones'],
    pieza: 'recta',
    aprendizaje: 'Si x está en un intervalo, kx + m se calcula en cada extremo; con k negativo o con 1/x, los extremos se dan vuelta.',
    actividad: 'Elegir una expresión con k y m y ver dónde queda mientras x recorre un intervalo.',
    // Lee: acotar con un ejemplo de k positivo; no toca 1/x (la predicción) ni el k negativo (lo descubre el juego).
    lee: {
      tarjetas: [
        { titulo: 'La balanza del mercado', texto: 'Una casera vende bolsas de papa que pesan de 2 kg a 3 kg, a S/ 3 el kilo. Sin pesar cada bolsa ya sabes que cuesta de S/ 6 a S/ 9: acotar es decir entre qué números cae una cantidad que depende de otra.',
          pieza: 'alg-reales', dibujo: { datos: { objeto: 'balanza', pantalla: '2,4 kg', precio: 'Papa: S/ 3 el kilo' }, estado: {} } },
        { titulo: 'Extremo por extremo', texto: 'Si x está en un intervalo, la expresión se calcula en cada extremo. Con 3x, el extremo menor da el valor menor y cada corchete se queda en su lugar.',
          ecuacion: ['2 ≤ x ≤ 3  ⇒  6 ≤ 3x ≤ 9'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, x recorre [1; 2⟩ y tú eliges la expresión, k y m. Mira en qué intervalo queda y qué corchete lleva cada uno de sus extremos.' },
      ],
    },
    ejemplos: EJEMPLOS_4,
    juega: {
      consigna: 'x recorre [1; 2⟩, en naranja. Elige la expresión, k y m: en violeta, el intervalo donde queda.',
      mision: {
        texto: 'Elige la expresión, k y m para que recorra ⟨−1; 1].',
        logrado: v => { const R = R4(v)[0]; return R.a === -1 && R.b === 1 && !R.ca && !!R.cb; },
        bien: 'Listo: los extremos cambiaron de lugar, cada uno con su corchete.',
      },
      voz: 'Prueba un k negativo. Después cambia la expresión a k/x + m.',
      leyenda: [{ s: IX('[1; 2⟩'), t: 'el intervalo que recorre x' }, { s: RES('violeta'), t: 'el intervalo de la expresión' }, { s: 'k', t: 'el número que multiplica o se divide' }, { s: 'm', t: 'el número que se suma' }],
      controles: [
        { id: 'e', etiqueta: 'Expresión', opciones: [{ valor: 'lin', texto: 'kx + m' }, { valor: 'div', texto: 'k/x + m' }] },
        { id: 'k', etiqueta: 'k =', min: -2, max: 2, paso: 1, inicio: 2, decimales: 0 },
        { id: 'm', etiqueta: 'm =', min: -3, max: 3, paso: 1, inicio: 0, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego4(v), estado: {} }),
      lectura: v => [`${expTxt(v)} ∈ `, RES(conjunto(R4(v)))],
      minimo: 3,
    },
    predice: {
      pregunta: ['Si ', x, ' ∈ ', IX('[2; 5]'), ', ¿en qué intervalo está 1/', x, '?'],
      datos: ['1/x se lee «uno entre x»', 'x puede ser 2, 5 o cualquier número entre ellos'],
      voz: 'Calcula 1/x en los dos extremos y compáralos.',
      opciones: [
        { id: 'c', texto: '[1/5; 1/2]', correcta: true },
        { id: 'sin-vuelta', texto: '[1/2; 1/5]', error: 'TRE-SIN-VUELTA', siFuera: 'Bien calcular 1/2 y 1/5. Pero 1/5 = 0,2 es menor que 1/2 = 0,5: un intervalo va de menor a mayor, y al crecer x, 1/x baja.' },
        { id: 'opuesto', texto: '[−5; −2]', error: 'TRE-OPUESTO', siFuera: 'Bien que algo se da vuelta. Pero 1/x no es −x: con x = 2, 1/x vale 0,5, que es positivo.' },
        { id: 'copia', texto: '[2; 5]', error: 'TRE-COPIA', siFuera: 'Bien empezar por los extremos. Pero con x = 2, 1/x vale 0,5, que no está en [2; 5].' },
      ],
      dibujo: { datos: PRED4([], 'x recorre [2; 5] en la recta de 0 a 6'), estado: {} },
      revelar: { datos: PRED4([{ tipo: 'intervalo', a: 0.2, b: 0.5, ca: true, cb: true, color: 'f', fila: 1, rotulo: '1/x' }], 'x recorre [2; 5] y 1/x recorre [1/5; 1/2], entre 0 y 1'), estado: {} },
      coincide: 'Coincide: el 2 da 1/2 y el 5 da 1/5; como 1/5 < 1/2, el intervalo es [1/5; 1/2].',
      noCoincide: 'Revisemos: con x = 2, 1/x = 0,5, y con x = 5, 1/x = 0,2. Mientras x crece, 1/x baja: queda [1/5; 1/2].',
    },
    mira: {
      haz: ['Prueba con x = 4', 'Marca de 0,2 a 0,5', 'Prueba con un k negativo'],
      datos: recta(0, 1, [
        { tipo: 'punto', x: 0.5, color: 'f', fila: 3, rotulo: '1/2', desde: 1 }, { tipo: 'punto', x: 0.2, color: 'f', fila: 3, rotulo: '1/5', desde: 1 },
        { tipo: 'punto', x: 0.25, color: 'f', fila: 2, rotulo: '1/4', desde: 2 },
        { tipo: 'intervalo', a: 0.2, b: 0.5, ca: true, cb: true, color: 'f', fila: 1, rotulo: '1/x', desde: 3 },
      ], 'Valores de 1/x en la recta de 0 a 1: 0,5 con x = 2, 0,25 con x = 4 y 0,2 con x = 5; 1/x recorre [0,2; 0,5]', { filas: 3, paso: 0.1, cada: 1, decimales: 1, variable: '1/x' }),
      voz: 'Probemos x en los extremos y en el medio.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Con x = 2, 1/x vale 0,5; con x = 5, vale 0,2. El 5, que era el mayor, dio el menor.', ecuacion: ['1/2 = 0,5', SEP, '1/5 = 0,2'] },
        { estado: { corte: 2 }, texto: 'Con x = 4, 1/x vale 0,25: mientras x crece, 1/x baja.', ecuacion: ['1/4 = 0,25'] },
        { estado: { corte: 3 }, texto: 'Los valores de 1/x van de 0,2 a 0,5, con los dos extremos: el 5 da el menor.', ecuacion: ['2 ≤ x ≤ 5  ⇒  1/5 ≤ 1/x ≤ 1/2'] },
        { estado: { corte: 3, final: true }, texto: 'Con un k negativo pasa igual: −2x + 1 va de −9 a −3, porque el 5 da el menor.', ecuacion: ['2 ≤ x ≤ 5  ⇒  −9 ≤ −2x + 1 ≤ −3'] },
      ],
    },
    regla: {
      texto: 'La expresión se calcula en los dos extremos de x, y los dos valores se ordenan de menor a mayor. Si la expresión baja cuando x crece, como −2x o 1/x, los extremos cambian de lugar con sus corchetes.',
      ecuacion: ['2 ≤ x ≤ 5  ⇒  ', { llave: ['1/5 ≤ 1/x ≤ 1/2'], nota: 'se da vuelta', color: 'c-f' }],
      condicion: 'para 1/x, el intervalo de x no contiene el 0.',
      voz: 'Calcula en cada extremo y escribe de menor a mayor.',
      // La recta va de 0 a 1 (como en «Mira»): en la de 0 a 6, los dos extremos de 1/x quedaban pegados.
      dibujo: { pieza: 'recta', datos: recta(0, 1, [{ tipo: 'intervalo', a: 0.2, b: 0.5, ca: true, cb: true, color: 'f', fila: 1, rotulo: '1/x, con x en [2; 5]' }],
        'Con x en [2; 5], 1/x recorre [1/5; 1/2]: de 0,2 a 0,5 en la recta de 0 a 1', { filas: 1, paso: 0.1, cada: 1, decimales: 1, variable: '1/x' }), estado: {} },
    },
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS4, s) },
    ahoraTu: { pieza: 'recta', voz: 'Calcula la expresión en cada extremo antes de elegir.', generar: s => ahoraCaso(TIPOS4, s) },
  };

  // ---------- Idea 5: cotas, supremo y máximo (la cinta métrica) ----------
  // Objeto: telas de menos de 1 m sobre una cinta métrica (Lee). Cambia: el final b de [0; b] y un número suelto c. ·
  // Permanece: el comienzo en 0. · Progresa: las cotas superiores y la menor de ellas. · Se reserva: el conjunto sin
  // mayor elemento (la predicción: ⟨0; 1⟩). · Debe verse: las cotas superiores empiezan justo en el supremo.
  // Errores: NR-11 toma como mayor el último decimal visible · NR-13 cree que la cota debe estar en el conjunto, o que todo
  // conjunto acotado tiene máximo · NR-01 cree que entre dos decimales próximos no hay otro · TRE-NUEVES toma 0,999…
  // por un número menor que 1 · TRE-LADO da el extremo izquierdo · TRE-OLVIDA-PUNTO deja fuera el número suelto ·
  // TRE-SIN-DIVIDIR suma sin dividir entre 2 · TRE-INTERIOR usa los extremos de adentro · TRE-RESTA resta en vez de sumar.
  function casoMaximo(r) {
    const p = r.ent(-6, 2), q = p + r.ent(2, 7), cp = r() < 0.5, cq = r() < 0.5, S = T(p, cp, q, cq);
    const sin = 'No tiene máximo', bien = cq ? f(q) : sin;
    const ops = [{ id: 'c', texto: bien, correcta: true },
      { id: 'izq', texto: f(p), error: 'TRE-LADO', siFuera: `Bien mirar un extremo. Pero ${f(p)} es el de la izquierda, el menor; el máximo se busca a la derecha.` },
      { id: 'casi', texto: f(q - 0.1, 1), error: 'NR-11', siFuera: `Bien acercarse a ${f(q)}. Pero entre ${f(q - 0.1, 1)} y ${f(q)} está ${f(q - 0.05, 2)}, que también está en S y es mayor.` },
      { id: 'entero', texto: f(q - 1), error: 'NR-11', siFuera: `Bien buscar a la derecha. Pero S no tiene solo enteros: ${f(q - 0.5, 1)} está en S y es mayor que ${f(q - 1)}.` }];
    if (cq) ops.push({ id: 'no-tiene', texto: sin, error: 'NR-07', siFuera: `Bien pensar en el extremo derecho. Pero lleva ], así que el ${f(q)} está en S y es su mayor elemento.` });
    else ops.push({ id: 'borde', texto: f(q), error: 'NR-13', siFuera: `Bien que ${f(q)} es la menor cota superior. Pero lleva ⟩: no está en S, y el máximo tiene que estar en S.` });
    return {
      pregunta: ['¿Cuál es el máximo de ', SS('S'), ` = ${trozo(S)}?`],
      datos: [DD.corchete, 'El máximo de S es su mayor elemento, y tiene que estar en S'],
      opciones: distintas(ops),
      solucion: { texto: cq ? `El ${f(q)} lleva ]: está en S y ningún elemento lo supera.` : `El ${f(q)} lleva ⟩ y no está en S; cualquier número de S tiene otro mayor entre él y ${f(q)}.`, ecuacion: [cq ? `máx S = ${f(q)}` : `sup S = ${f(q)}, que no está en S`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden el mayor elemento de S, si existe.' },
        { tipo: 'datos', texto: `S va de ${f(p)} a ${f(q)}; el extremo derecho ${cq ? 'entra' : 'no entra'}.` },
        { tipo: 'regla', texto: 'El máximo tiene que estar en S. Si el extremo derecho no entra, entre cualquier elemento y ese extremo hay otro mayor.' },
        { tipo: 'cuentas', texto: cq ? `El ${f(q)} está en S y nada de S lo supera.` : `Para un x de S, el punto medio entre x y ${f(q)} también está en S y es mayor.`,
          ecuacion: [cq ? `máx S = ${f(q)}` : [{ frac: [[x, ` + ${par(q)}`], "2"] }, ` > `, x]],
          dibujo: RF(p - 2, q + 2, [{ tipo: 'intervalo', a: p, b: q, ca: cp, cb: cq, color: 'o', fila: 1, rotulo: 'S' }], `S = ${trozo(S)} en la recta`, { filas: 1 }) },
        { tipo: 'sentido', texto: cq ? `Cualquier número mayor que ${f(q)} ya está fuera de S.` : `${f(q - 0.1, 1)}, ${f(q - 0.01, 2)} y ${f(q - 0.001, 3)} están en S, y siempre cabe otro más cerca de ${f(q)}.` },
      ],
      respuesta: [RES(bien)],
      _v: { tipo: 'maximo', S },
    };
  }
  function casoSupremo(r) {
    const p = r.ent(-5, 1), q = p + r.ent(2, 5), cq = r() < 0.5, A = T(p, r() < 0.5, q, cq);
    const c = r() < 0.6 ? q + r.ent(1, 4) : p + r.ent(1, q - p - 1), sup = Math.max(q, c), S = `${trozo(A)} ∪ {${f(c)}}`;
    const ops = [{ id: 'c', texto: f(sup), correcta: true },
      { id: 'izq', texto: f(p), error: 'TRE-LADO', siFuera: `Bien mirar los extremos. Pero ${f(p)} limita a S por abajo; el supremo lo limita por arriba.` },
      { id: 'cota', texto: f(sup + 1), error: 'TRE-COTA', siFuera: `Bien que ${f(sup + 1)} es una cota superior. Pero no es la menor: ${f(sup)} también lo es, y es más chica.` }];
    if (c > q) ops.push({ id: 'sin-punto', texto: f(q), error: 'TRE-OLVIDA-PUNTO', siFuera: `Bien el final del intervalo. Pero S también tiene al ${f(c)}, que es mayor que ${f(q)}.` });
    else ops.push({ id: 'punto', texto: f(c), error: 'TRE-OLVIDA-PUNTO', siFuera: `Bien que el ${f(c)} está en S. Pero ya estaba dentro del intervalo, que llega hasta ${f(q)}.` });
    if (!cq && c < q) ops.push({ id: 'no-tiene', texto: 'No tiene supremo', error: 'NR-13', siFuera: `Bien que ${f(q)} no está en S. Pero el supremo no tiene que estar en S: es la menor cota superior, y es ${f(q)}.` });
    return {
      pregunta: ['¿Cuál es el supremo de ', SS('S'), ` = ${S}?`],
      datos: [DD.cota, DD.supremo],
      opciones: distintas(ops),
      solucion: { texto: `Ningún elemento de S supera a ${f(sup)}, y cualquier número menor sí queda por debajo ${sup === c ? `del ${f(c)}` : 'de algún elemento de S'}.`, ecuacion: [`sup S = ${f(sup)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la menor de las cotas superiores de S.' },
        { tipo: 'datos', texto: `S junta el intervalo ${trozo(A)} y el número ${f(c)}.` },
        { tipo: 'regla', texto: 'Una cota superior no es superada por ningún elemento de S. El supremo es la menor de ellas, y no tiene que estar en S.' },
        { tipo: 'cuentas', texto: `El elemento más a la derecha llega hasta ${f(sup)}; las cotas superiores empiezan ahí.`, ecuacion: [`cotas superiores: [${f(sup)}; +∞⟩`, SEP, `sup S = ${f(sup)}`],
          dibujo: RF(p - 2, Math.max(q, c) + 3, [...trozos([A, T(c, 1, c, 1)], 'o', 2, 'S'), { tipo: 'intervalo', a: sup, b: null, ca: true, color: 'i', fila: 1, rotulo: 'cotas' }], `S = ${S} y sus cotas superiores desde ${f(sup)}`, { filas: 2 }) },
        { tipo: 'sentido', texto: `Un número un poco menor que ${f(sup)} ya no es cota: ${sup === c ? `el ${f(c)} lo supera` : 'hay elementos de S que lo superan'}.` },
      ],
      respuesta: [RES(f(sup))],
      _v: { tipo: 'supremo', A, c },
    };
  }
  // Densidad: un número entre dos decimales próximos.
  function casoEntre(r) {
    const n = r.ent(1, 8), dec = r() < 0.5 ? 10 : 100, p = n / dec, q = (n + 1) / dec, m = (p + q) / 2, d = dec === 10 ? 1 : 2;
    return {
      pregunta: [`¿Cuál de estos números está entre ${f(p, d)} y ${f(q, d)}?`],
      datos: [DD.medio],
      opciones: distintas([
        { id: 'c', texto: f(m, d + 1), correcta: true },
        { id: 'ninguno', texto: 'Ninguno: son seguidos', error: 'NR-01', siFuera: `Bien que no hay otro con ${d === 1 ? 'una cifra decimal' : 'dos cifras decimales'}. Pero con una cifra más cabe ${f(m, d + 1)}.` },
        { id: 'suma', texto: f(p + q, d), error: 'TRE-SIN-DIVIDIR', siFuera: `Bien sumar ${f(p, d)} y ${f(q, d)}. Pero el punto medio divide esa suma entre 2: queda ${f(m, d + 1)}.` },
        { id: 'extremo', texto: f(q, d), error: 'NR-07', siFuera: `Bien mirar ${f(q, d)}. Pero es uno de los dos números dados: «entre» pide uno distinto de los dos.` },
        { id: 'fuera', texto: f(q + 1 / (2 * dec), d + 1), error: 'NR-11', siFuera: `Bien añadir una cifra. Pero ${f(q + 1 / (2 * dec), d + 1)} es mayor que ${f(q, d)}: queda a la derecha de los dos.` },
      ]),
      solucion: { texto: `El punto medio de ${f(p, d)} y ${f(q, d)} está entre los dos.`, ecuacion: [{ frac: [`${f(p, d)} + ${f(q, d)}`, '2'] }, ` = ${f(m, d + 1)}`] },
      pasos: [
        { tipo: 'pide', texto: `Piden un número mayor que ${f(p, d)} y menor que ${f(q, d)}.` },
        { tipo: 'datos', texto: `Los dos números se diferencian en ${f(1 / dec, d)}.` },
        { tipo: 'regla', texto: 'Entre dos números reales distintos siempre hay otro: el punto medio, que se obtiene sumándolos y dividiendo entre 2.' },
        { tipo: 'cuentas', texto: 'Calculo el punto medio.', ecuacion: [{ frac: [`${f(p, d)} + ${f(q, d)}`, '2'] }, ` = ${f(m, d + 1)}`] },
        { tipo: 'sentido', texto: `Comparo cifra por cifra: ${f(p, d + 1)} < ${f(m, d + 1)} < ${f(q, d + 1)}.` },
      ],
      respuesta: [RES(f(m, d + 1))],
      _v: { tipo: 'entre', p, q },
    };
  }
  // Nivel examen: sup S + ínf S con S en dos tramos separados.
  function casoCuatro(r) {
    const p = r.ent(-6, -1), q = p + r.ent(1, 4), s1 = q + r.ent(1, 3), s2 = s1 + r.ent(1, 4);
    const A = T(p, r() < 0.5, q, r() < 0.5), B = T(s1, r() < 0.5, s2, r() < 0.5), S = `${trozo(A)} ∪ ${trozo(B)}`, R = p + s2;
    const ops = [
      { id: 'c', texto: f(R), correcta: true },
      { id: 'interior', texto: f(q + s1), error: 'TRE-INTERIOR', siFuera: `Bien sumar dos extremos. Pero ${f(q)} y ${f(s1)} son los de adentro; S va de ${f(p)} a ${f(s2)}.` },
      { id: 'resta', texto: f(s2 - p), error: 'TRE-RESTA', siFuera: `Bien encontrar ${f(p)} y ${f(s2)}. Pero se pide la suma, no la resta: ${f(s2)} + ${par(p)} = ${f(R)}.` },
      { id: 'tramo', texto: f(p + q), error: 'TRE-OLVIDA-PUNTO', siFuera: `Bien el primer tramo. Pero S también tiene a ${trozo(B)}, que llega hasta ${f(s2)}.` },
    ];
    if (!A.ca || !B.cb) ops.push({ id: 'no-existe', texto: 'No existe', error: 'NR-13', siFuera: `Bien que ${!B.cb ? `${f(s2)} no está en S` : `${f(p)} no está en S`}. Pero el supremo y el ínfimo no tienen que estar en S: existen igual.` });
    return {
      pregunta: ['Si ', SS('S'), ` = ${S}, ¿cuánto es sup S + ínf S?`],
      datos: [DD.supremo, 'El ínfimo de S es la mayor de sus cotas inferiores'],
      opciones: distintas(ops),
      solucion: { texto: `S va de ${f(p)} a ${f(s2)}, con un hueco en el medio. El ínfimo es ${f(p)} y el supremo, ${f(s2)}, estén o no en S.`, ecuacion: [`${f(s2)} + ${par(p)} = ${f(R)}`] },
      pasos: [
        { tipo: 'pide', texto: 'Piden la suma de la menor cota superior y la mayor cota inferior de S.' },
        { tipo: 'datos', texto: `S tiene dos tramos: ${trozo(A)} y ${trozo(B)}.` },
        { tipo: 'regla', texto: 'El supremo es el extremo derecho de todo S, y el ínfimo, el izquierdo. Existen aunque no estén en S.' },
        { tipo: 'cuentas', texto: `El ínfimo es ${f(p)} y el supremo es ${f(s2)}.`, ecuacion: [`sup S + ínf S = ${f(s2)} + ${par(p)} = ${f(R)}`],
          dibujo: RF(p - 2, s2 + 2, trozos([A, B], 'o', 1, 'S'), `S = ${S}: va de ${f(p)} a ${f(s2)} con un hueco`, { filas: 1 }) },
        { tipo: 'sentido', texto: `Los extremos de adentro, ${f(q)} y ${f(s1)}, no limitan a S por fuera: no cuentan.` },
      ],
      respuesta: [RES(f(R))],
      _v: { tipo: 'cuatro', A, B },
    };
  }
  const TIPOS5 = [casoMaximo, casoSupremo, casoEntre, casoCuatro];

  // Ejemplos de la idea 5. Letras de nivel 3: A, D, B, E, C.
  const EJEMPLOS_5 = [
    { nivel: 1, titulo: 'Las tiras de cinta',
      enunciado: ['En una mercería, cada tira de cinta mide menos de 1 m. ¿Es 1 m una cota superior de los largos de las tiras? ¿Y 1,5 m?'],
      datos: [DD.cota, 'x: el largo de una tira, en m'], figura: OBJ({ objeto: 'cinta', rotulo: 'Tira: menos de 1 m' }),
      solucion: [{ texto: 'Ninguna tira supera 1\u00a0m, y tampoco 1,5\u00a0m: los dos son cotas superiores.', ecuacion: ['x < 1 < 1,5'] }],
      respuesta: [RES('Sí, los dos'), ': ninguna tira los supera.'] },
    { nivel: 1, titulo: 'El máximo de un tramo',
      enunciado: ['¿Cuál es el máximo de ', SS('S'), ' = [−2; 5]?'], datos: ['El máximo de S es su mayor elemento, y tiene que estar en S'],
      solucion: [{ texto: 'El 5 lleva ]: está en S y ningún elemento de S es mayor.', ecuacion: ['máx S = 5'] }],
      respuesta: [RES('5')] },
    { nivel: 1, titulo: 'Todas las cotas',
      enunciado: ['¿Cuáles son las cotas superiores de ', SS('S'), ' = [1; 3]?'], datos: [DD.cota],
      solucion: [{ texto: 'El 3 es cota superior, porque ningún elemento de S lo supera. Cualquier número mayor que 3 también lo es. El 2,9 no sirve: el 3 está en S y lo supera.', ecuacion: ['cotas superiores: [3; +∞⟩'] }],
      respuesta: [RES('[3; +∞⟩')] },
    { nivel: 1, titulo: 'Supremo sin máximo',
      enunciado: ['¿Cuál es el supremo de ', SS('S'), ' = ⟨−1; 4⟩? ¿Es también su máximo?'], datos: [DD.supremo],
      solucion: [{ texto: 'Las cotas superiores empiezan en 4, así que el supremo es 4. Pero el 4 no está en S, así que no es máximo.', ecuacion: ['sup S = 4'] }],
      respuesta: [RES('4'), ', y no es máximo.'] },
    { nivel: 1, titulo: 'Un número en medio',
      enunciado: ['Escribe un número que esté entre 0,5 y 0,6.'], datos: [DD.medio],
      solucion: [{ texto: 'El punto medio de los dos está entre ellos.', ecuacion: [{ frac: ['0,5 + 0,6', '2'] }, ' = 0,55'] }],
      respuesta: [RES('0,55'), ', por ejemplo.'] },
    { nivel: 2, titulo: 'Con un número suelto',
      enunciado: ['¿Cuál es el máximo de ', SS('S'), ' = [0; 2⟩ ∪ {3}?'], datos: ['El máximo de S es su mayor elemento, y tiene que estar en S'],
      solucion: [{ texto: 'El 3 está en S y es mayor que todos los números de [0; 2⟩.', ecuacion: ['máx S = 3'] }],
      respuesta: [RES('3')] },
    { nivel: 2, titulo: 'Dos tramos separados',
      enunciado: ['¿Cuál es el supremo de ', SS('S'), ' = ⟨0; 2⟩ ∪ ⟨3; 5⟩? ¿Tiene máximo?'], datos: [DD.supremo],
      solucion: [{ texto: 'S llega hasta el 5 sin tocarlo: las cotas superiores empiezan en 5, que no está en S.', ecuacion: ['sup S = 5'] }],
      respuesta: [RES('5'), ', y S no tiene máximo.'] },
    { nivel: 2, titulo: 'Un conjunto sin techo',
      enunciado: ['¿El conjunto ', SS('S'), ' = ⟨0; +∞⟩ tiene alguna cota superior?'], datos: [DD.cota, DD.infinito],
      solucion: [{ texto: 'Prueba con cualquier número. Si es positivo, ese número más 1 está en S y lo supera. Si es 0 o negativo, el 1 está en S y lo supera. Ningún número es cota superior.' }],
      respuesta: [RES('No'), ': S no está acotado superiormente.'] },
    { nivel: 2, titulo: 'Ínfimo y mínimo',
      enunciado: ['¿Cuál es el ínfimo de ', SS('S'), ' = ⟨2; 7]? ¿Tiene mínimo?'], datos: ['El ínfimo de S es la mayor de sus cotas inferiores', 'El mínimo es el menor elemento de S'],
      solucion: [{ texto: 'Las cotas inferiores llegan hasta el 2, así que el ínfimo es 2. Pero el 2 lleva ⟨ y no está en S: no hay mínimo.', ecuacion: ['ínf S = 2'] }],
      respuesta: [RES('2'), ', y S no tiene mínimo.'] },
    { nivel: 2, titulo: 'Entre dos fracciones',
      enunciado: ['Escribe un número que esté entre 1/3 y 1/2.'], datos: [DD.medio],
      solucion: [{ texto: 'Con denominador común, 1/3 = 4/12 y 1/2 = 6/12. El punto medio es 5/12.', ecuacion: [{ frac: ['4/12 + 6/12', '2'] }, ' = 5/12'] }],
      respuesta: [RES('5/12'), ', por ejemplo.'] },
    { nivel: 3, titulo: 'El supremo de una unión',
      enunciado: ['¿Cuál es el supremo de ', SS('S'), ' = ⟨−3; 2⟩ ∪ {4}?'],
      alternativas: ['4', '2', '5', 'No tiene supremo', '−3'],
      datos: [DD.cota, DD.supremo],
      solucion: [
        { texto: 'El 4 está en S y ningún elemento lo supera. Cualquier número menor que 4 queda por debajo del 4.', ecuacion: ['sup S = 4'] },
        { texto: ['La ', letra('B'), ' olvida el 4, que también está en S. La ', letra('C'), ' es una cota superior, pero no la menor.'] },
        { texto: ['La ', letra('D'), ' confunde el supremo con un extremo cerrado. La ', letra('E'), ' es el ínfimo.'] },
      ],
      respuesta: [letra('A'), ', ', RES('4')] },
    { nivel: 3, titulo: 'El máximo de un tramo abierto',
      enunciado: ['¿Cuál es el máximo de ', SS('S'), ' = ⟨1; 6⟩?'],
      alternativas: ['6', '5,99', '5', 'No tiene máximo', '1'],
      datos: [DD.corchete, 'El máximo de S es su mayor elemento, y tiene que estar en S'],
      solucion: [
        { texto: 'El 6 no está en S. Entre cualquier elemento de S y el 6 cabe otro mayor, que también está en S.', ecuacion: ['sup S = 6, que no está en S'] },
        { texto: ['La ', letra('A'), ' es el supremo, que no está en S. La ', letra('B'), ' tiene a 5,995 por encima, también en S.'] },
        { texto: ['La ', letra('C'), ' busca solo enteros. La ', letra('E'), ' es el extremo izquierdo, y tampoco está en S.'] },
      ],
      respuesta: [letra('D'), ', ', RES('No tiene máximo')] },
    { nivel: 3, titulo: 'Supremo más ínfimo',
      enunciado: ['Si ', SS('S'), ' = ⟨−2; 1] ∪ [3; 5⟩, ¿cuánto es sup S + ínf S?'],
      alternativas: ['4', '3', 'No existe', '7', '−1'],
      datos: [DD.supremo, 'El ínfimo de S es la mayor de sus cotas inferiores'],
      solucion: [
        { texto: 'S va de −2 a 5, con un hueco en el medio. El ínfimo es −2 y el supremo es 5, aunque ninguno esté en S.', ecuacion: ['5 + (−2) = 3'] },
        { texto: ['La ', letra('A'), ' suma los extremos de adentro, 1 y 3. La ', letra('C'), ' cree que el supremo y el ínfimo deben estar en S.'] },
        { texto: ['La ', letra('D'), ' resta: 5 − (−2). La ', letra('E'), ' usa solo el primer tramo: −2 + 1.'] },
      ],
      respuesta: [letra('B'), ', ', RES('3')] },
    { nivel: 3, titulo: 'Cuáles son cotas',
      enunciado: ['¿Cuántos de estos números son cotas superiores de ', SS('S'), ' = [−1; 3⟩: −1; 2,9; 3; 3,5 y 10?'],
      alternativas: ['2', '1', '5', '4', '3'],
      datos: [DD.cota],
      solucion: [
        { texto: 'Ningún elemento de S llega al 3, así que 3, 3,5 y 10 son cotas. El −1 y el 2,9 no: el 2,95 está en S y los supera.', ecuacion: ['cotas superiores: [3; +∞⟩'] },
        { texto: ['La ', letra('A'), ' deja fuera al 3 porque no está en S, pero una cota no tiene que estar en S. La ', letra('B'), ' cuenta solo el supremo.'] },
        { texto: ['La ', letra('C'), ' cuenta los cinco. La ', letra('D'), ' cuenta también el 2,9, que el 2,95 supera.'] },
      ],
      respuesta: [letra('E'), ', ', RES('3')] },
    { nivel: 3, titulo: 'Cuántos caben',
      enunciado: ['¿Cuántos números reales hay entre 0,1 y 0,2?'],
      alternativas: ['9', 'Ninguno', 'Infinitos', '99', '10'],
      datos: [DD.medio],
      solucion: [
        { texto: 'Entre dos números distintos siempre está su punto medio. Entre 0,1 y 0,15 hay otro, y así sin fin: es la densidad de los reales.', ecuacion: ['0,1 < 0,15 < 0,2'] },
        { texto: ['La ', letra('A'), ' cuenta solo 0,11 a 0,19, y la ', letra('D'), ' cuenta solo los de tres cifras decimales. La ', letra('B'), ' cree que 0,1 y 0,2 van seguidos.'] },
        { texto: ['La ', letra('E'), ' cuenta del 0,10 al 0,19, solo con dos cifras decimales.'] },
      ],
      respuesta: [letra('C'), ', ', RES('Infinitos')] },
  ];

  const sup5 = v => Math.max(v.b, v.c);
  // b y c llevan su letra sobre su punto (el lector en frío del 23 dic no sabía cuál círculo era cuál); S va escrito arriba.
  const juego5 = v => recta(-1, 7, [
    ...trozos(union([T(0, 1, v.b, 1)], [T(v.c, 1, v.c, 1)]), 'o', 2, ''),
    { tipo: 'punto', x: v.b, color: 'o', fila: 2, rotulo: 'b' }, { tipo: 'punto', x: v.c, color: 'o', fila: 2, rotulo: v.c === v.b ? '' : 'c' },
    { tipo: 'intervalo', a: sup5(v), b: null, ca: true, color: 'i', fila: 1, rotulo: 'cotas' },
  ], `S = ${conjunto(union([T(0, 1, v.b, 1)], [T(v.c, 1, v.c, 1)]))}; las cotas superiores empiezan en ${f(sup5(v))}`, { filas: 2, enunciado: [[`S = [0; ${f(v.b)}] ∪ {${f(v.c)}}`, 'o']] });
  const pred5 = extra => recta(0.8, 1.05, [{ tipo: 'intervalo', a: null, b: 1, cb: false, color: 'o', fila: 2, rotulo: '⟨0; 1⟩ visto de cerca' }, ...extra],
    extra.length ? 'Entre 0,99 y 1 hay otro número del intervalo: 0,995' : 'El final del intervalo ⟨0; 1⟩, visto de cerca', { filas: 2, paso: 0.05, cada: 1, decimales: 2 });
  const XS = [0.8, 0.9, 0.95, 0.975];
  const acotados = {
    id: 'acotados',
    titulo: 'Cotas, supremo y máximo',
    pregunta: '¿Todo conjunto con techo tiene un mayor elemento?',
    temas: ['Conjuntos acotados y densidad'],
    pieza: 'recta',
    aprendizaje: 'El supremo es la menor cota superior; si está en el conjunto, es el máximo. ⟨0; 1⟩ tiene supremo 1 y no tiene máximo.',
    actividad: 'Mover el final de un tramo y un número suelto, y mirar dónde empiezan las cotas.',
    // Lee: cota superior y supremo con conjuntos que sí tienen máximo; no toca ⟨0; 1⟩ ni la falta de máximo (la predicción).
    lee: {
      tarjetas: [
        { titulo: 'Las tiras de cinta', texto: 'En una mercería, cada tira de cinta mide menos de 1 m. Ninguna supera 1 m, ni 1,5 m, ni 2 m: cada uno de esos números es una cota superior de los largos, porque queda por encima de todos.',
          pieza: 'alg-reales', dibujo: { datos: { objeto: 'cinta', rotulo: 'Tira: menos de 1 m' }, estado: {} } },
        { titulo: 'Supremo y máximo', texto: 'Una cota superior de S es un número que ningún elemento de S supera. La menor de ellas es el supremo, que se escribe sup S. El máximo, máx S, es el mayor elemento de S, y tiene que estar en S.',
          ecuacion: ['S = [0; 3]  ⇒  sup S = máx S = 3'] },
        { titulo: 'Qué mirar al jugar', texto: 'En el juego, S junta el tramo [0; b] y un número suelto c. Mira dónde empiezan las cotas superiores, en turquesa, cuando mueves cada uno.' },
      ],
    },
    ejemplos: EJEMPLOS_5,
    juega: {
      consigna: 'S junta el tramo [0; b] y el número c, en naranja. En turquesa, sus cotas superiores. Mueve b y c.',
      mision: {
        texto: 'Haz que la menor cota superior sea 4, sin poner b en 4.',
        logrado: v => sup5(v) === 4 && v.b !== 4,
        bien: 'Listo: el número suelto c = 4 fija las cotas, aunque el tramo termine antes.',
      },
      voz: 'Mira qué elemento de S queda más a la derecha.',
      leyenda: [{ s: SS('S'), t: 'el conjunto [0; b] ∪ {c}' }, { s: CS('cotas'), t: 'las cotas superiores de S' }],
      controles: [
        { id: 'b', etiqueta: 'b =', color: 'c-o', min: 1, max: 5, paso: 1, inicio: 3, decimales: 0 },
        { id: 'c', etiqueta: 'c =', color: 'c-o', min: 0, max: 6, paso: 1, inicio: 5, decimales: 0 },
      ],
      dibujo: v => ({ datos: juego5(v), estado: {} }),
      lectura: v => ['Cotas superiores: ', CS(`[${f(sup5(v))}; +∞⟩`), ' · la menor es ', RES(f(sup5(v)))],
      minimo: 3,
      arrastres: [
        { id: 'b', etiqueta: 'el final del tramo', color: 'c-o', donde: v => enRecta(juego5(v), v.b, EJE), mover: (pt, v) => ({ b: deRecta(juego5(v), pt.x) }) },
        { id: 'c', etiqueta: 'el número suelto', color: 'c-o', donde: v => enRecta(juego5(v), v.c, EJE), mover: (pt, v) => ({ c: deRecta(juego5(v), pt.x) }) },
      ],
    },
    predice: {
      pregunta: ['¿Cuál es el mayor elemento del intervalo ', SS('⟨0; 1⟩'), '?'],
      datos: ['El mayor elemento tiene que estar en el intervalo', 'El 1 lleva ⟩: no está en el intervalo', 'El dibujo muestra solo el final del intervalo, de 0,8 a 1'],
      voz: 'Piensa si hay otro número del intervalo más cerca del 1.',
      opciones: [
        { id: 'c', texto: 'No tiene mayor elemento', correcta: true },
        { id: 'uno', texto: '1', error: 'NR-13', siFuera: 'Bien que el 1 queda por encima de todos. Pero el 1 sería el mayor si el intervalo fuera ⟨0; 1]; con ⟩ no está.' },
        { id: 'nueves', texto: '0,999… (nueves sin fin)', error: 'TRE-NUEVES', siFuera: 'Bien acercarse al 1 con nueves. Pero 0,999… con nueves sin fin es otra forma de escribir 1, que no está en ⟨0; 1⟩.' },
        { id: 'casi', texto: '0,99', error: 'NR-11', siFuera: 'Bien buscar cerca del 1. Pero entre 0,99 y 1 está 0,995, que también está en el intervalo y es mayor.' },
      ],
      dibujo: { datos: pred5([]), estado: {} },
      revelar: { datos: pred5([{ tipo: 'punto', x: 0.99, color: 'o', fila: 1, rotulo: '0,99' }, { tipo: 'punto', x: 0.995, color: 'f', fila: 1, rotulo: '' }]), estado: {} },
      coincide: 'Coincide: para cualquier número del intervalo hay otro mayor, más cerca del 1.',
      noCoincide: 'Revisemos: el 1 no está, y cualquier número menor que 1 tiene otro mayor entre él y el 1.',
    },
    mira: {
      haz: ['Busca el punto medio hasta 1', 'Hazlo otra vez desde 0,9', 'Marca las cotas superiores'],
      datos: recta(0.7, 1.05, [
        { tipo: 'intervalo', a: null, b: 1, cb: false, color: 'o', fila: 3, rotulo: 'S = ⟨0; 1⟩, visto de cerca' },
        ...XS.map((v, k) => ({ tipo: 'punto', x: v, color: 'f', fila: 2 - (k % 2), rotulo: f(v, 3), desde: k + 1 })),
        { tipo: 'intervalo', a: 1, b: null, ca: true, color: 'i', fila: 1, rotulo: 'cotas', desde: 4 },
      ], 'Los puntos 0,8; 0,9; 0,95 y 0,975 se acercan a 1 sin llegar; las cotas superiores empiezan en 1', { filas: 3, paso: 0.05, cada: 2, decimales: 2 }),
      voz: 'Probemos con un número y busquemos otro mayor.',
      pasos: [
        { estado: { corte: 1 }, texto: 'Tomamos x = 0,8, que está en S. ¿Habrá otro número de S mayor que él?', ecuacion: [x, ' = 0,8'] },
        { estado: { corte: 2 }, texto: 'El punto medio entre x y 1 también está en S, y es mayor que x.', ecuacion: [{ frac: ['0,8 + 1', '2'] }, ' = 0,9'] },
        { estado: { corte: 3 }, texto: 'Con 0,9 pasa lo mismo: sale 0,95, y después 0,975. Nunca se llega a un último número.', ecuacion: [{ frac: ['0,9 + 1', '2'] }, ' = 0,95'] },
        { estado: { corte: 4, final: true }, texto: 'Las cotas superiores empiezan en 1: el supremo es 1, pero no está en S, así que no es máximo.', ecuacion: ['sup S = 1', SEP, 'S no tiene máximo'] },
      ],
    },
    regla: {
      texto: 'Una cota superior de S es un número que ningún elemento de S supera; el supremo, que se escribe sup S, es la menor de ellas. Si el supremo está en S, es el máximo. Si no está, S no tiene máximo: entre cualquier elemento y el supremo hay otro.',
      ecuacion: ['S = ⟨0; 1⟩:  ', { llave: ['sup S = 1'], nota: 'no está en S', color: 'c-i' }],
      condicion: 'S tiene al menos una cota superior; si no tiene ninguna, tampoco tiene supremo.',
      voz: 'El supremo es un techo; el máximo, además, está dentro.',
      dibujo: { pieza: 'recta', datos: recta(-0.5, 2, [
        { tipo: 'intervalo', a: 0, b: 1, ca: false, cb: false, color: 'o', fila: 2, rotulo: 'S' },
        { tipo: 'intervalo', a: 1, b: null, ca: true, color: 'i', fila: 1, rotulo: 'cotas' },
      ], 'S = ⟨0; 1⟩ y sus cotas superiores desde el 1', { filas: 2, paso: 0.5, cada: 1, decimales: 1 }), estado: {} },
    },
    resuelve: { pieza: 'recta', generar: s => resolverCaso(TIPOS5, s) },
    ahoraTu: { pieza: 'recta', voz: 'Busca primero dónde empiezan las cotas superiores.', generar: s => ahoraCaso(TIPOS5, s) },
  };

  // ---------- Unidad ----------
  const LETRAS = {
    x: 'un número real cualquiera; en los juegos, el número que recorre un intervalo',
    a: 'el primer número que se compara; en un intervalo, el extremo izquierdo',
    b: 'el segundo número que se compara; en un intervalo, el extremo derecho',
    c: 'otro número, que se compara o se suma; en la idea 5, el número suelto del conjunto S',
    k: 'el factor que multiplica', m: 'el número que se suma',
    p: 'un número conocido, como un extremo; en el ejemplo del mercado, el precio de la papa',
    q: 'un número conocido, como un extremo; en el ejemplo del mercado, el precio del olluco',
    t: 'en un ejemplo de la idea 1, la temperatura en °C',
    A: 'un intervalo o un conjunto de números', B: 'otro intervalo o conjunto de números',
    S: 'el conjunto cuyas cotas se buscan',
    C: 'en un ejemplo de la idea 4, la temperatura en °C', F: 'en un ejemplo de la idea 4, la temperatura en grados Fahrenheit',
  };
  const HISTORIA = {
    texto: 'Los números irracionales se usaron mucho antes de saber construirlos con rigor. En el siglo XIX, varios matemáticos los fundaron con cortes de racionales o con sucesiones; Dedekind publicó su propuesta en 1872. No se trataba de agregar cifras misteriosas, sino de que el orden y los límites funcionaran sin huecos. Los intervalos de esta unidad usan ese lenguaje moderno.',
    pregunta: '¿Hay un número justo antes del 1?',
    fuente: { titulo: 'O’Connor y Robertson, The real numbers: Stevin to Hilbert — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Real_numbers_2/' },
  };
  const GLOSARIO = [
    // Idea 1: desigualdad, recta numérica y número real. Ninguno compara 5 − a con 5 − b (la predicción).
    { termino: 'desigualdad', formas: ['desigualdad', 'desigualdades'], def: 'Comparación entre dos cantidades con <, >, ≤ o ≥.',
      simple: 'Una comparación que dice cuál de dos números es menor.', ver: ['recta numérica'],
      ejemplos: ['−8 < −3 es una desigualdad verdadera.', '7 ≥ 7 también lo es: acepta la igualdad.', '2 > 9 es una desigualdad falsa.'] },
    { termino: 'recta numérica', formas: ['recta numérica', 'rectas numéricas'], def: 'Recta donde cada punto es un número real, con los mayores a la derecha.',
      simple: 'Una línea con los números en orden, de izquierda a derecha.', ver: ['número real'],
      ejemplos: ['El −8 queda a la izquierda del −3.', 'Entre el 0 y el 1 está el 0,5.', 'El 2,5 está a medio camino entre el 2 y el 3.'] },
    { termino: 'número real', formas: ['número real', 'números reales'], def: 'Cualquier número que tiene su lugar en la recta numérica: enteros, fracciones y los que no son fracción, como √2.',
      simple: 'Cualquier número que se puede ubicar en la recta.', ver: ['recta numérica', 'intervalo'],
      ejemplos: ['−8, 0 y 15 lo son.', '0,25 y 2/3 también lo son.', '√2 y π también: no son fracciones, pero tienen su punto.'] },
    // Idea 2: intervalo, extremo e infinito. Ninguno escribe los x ≥ 4 (la predicción) ni ⟨−2; 3] (la misión).
    { termino: 'intervalo', formas: ['intervalo', 'intervalos'], def: 'Todos los números reales que hay entre dos extremos, sin saltarse ninguno; puede no tener fin a un lado.',
      simple: 'Un tramo de la recta, con todos sus números.', ver: ['extremo', 'infinito'],
      ejemplos: ['[12; 16] va del 12 al 16, con los dos.', '⟨0; 1⟩ tiene al 0,5 y al 0,999, pero no al 0 ni al 1.', 'El 13,25 está en [12; 16], aunque no es entero.'] },
    { termino: 'extremo', formas: ['extremo', 'extremos'], def: 'Cada número que limita un intervalo: entra si lleva [ o ], y no entra si lleva ⟨ o ⟩.',
      simple: 'Cada número donde empieza o termina un intervalo.', ver: ['intervalo'],
      ejemplos: ['En [−1; 6⟩, los extremos son −1 y 6.', 'El −1 entra; el 6 no.', 'En ⟨2; 9], entra solo el 9.'] },
    { termino: 'infinito', formas: ['infinito'], simbolo: '∞', def: 'Símbolo que indica que un intervalo no termina por ese lado; no es un número, así que nunca entra.',
      simple: 'La señal de que el tramo sigue sin fin.', ver: ['intervalo'],
      ejemplos: ['⟨−∞; 0⟩ son todos los negativos.', '⟨5; +∞⟩ son los mayores que 5.', 'Junto a ∞ va siempre ⟨ o ⟩.'] },
    // Idea 3: diferencia de conjuntos y disjuntos. Ninguno cruza ⟨−1; 3] con ⟨3; 5⟩ (la predicción).
    { termino: 'diferencia de conjuntos', formas: ['diferencia de conjuntos', 'diferencias de conjuntos'], simbolo: 'A − B',
      def: 'A − B: los elementos de A que no están en B.', simple: 'Lo que queda de A al quitarle lo que comparte con B.', ver: ['disjuntos'],
      ejemplos: ['[0; 5] − [2; 7] = [0; 2⟩.', '[1; 4] − [6; 8] = [1; 4]: no hay nada que quitar.', '[0; 5] − [0; 5] = ∅.'] },
    { termino: 'disjuntos', formas: ['disjuntos', 'disjuntas'], def: 'Así se llaman dos conjuntos que no tienen ningún elemento en común: su intersección es ∅.',
      simple: 'Dos conjuntos que no comparten ningún número.', ver: ['diferencia de conjuntos'],
      ejemplos: ['[0; 1] y [2; 3] lo son.', '⟨−∞; 0⟩ y ⟨0; +∞⟩ también: el 0 no está en ninguno.', '[0; 2] y [2; 4] no lo son: comparten el 2.'] },
    // Idea 4: acotar e inverso. Ninguno dice dónde está 1/x con x en [2; 5] (la predicción).
    { termino: 'acotar', formas: ['acotar', 'acota', 'acotamos'], def: 'Hallar entre qué números está una cantidad, a partir de dónde están los números de los que depende.',
      simple: 'Decir entre qué números cae una cantidad.', ver: ['inverso'],
      ejemplos: ['Si 1 ≤ x ≤ 2, entonces 3 ≤ x + 2 ≤ 4.', 'Si 0 < x < 1, entonces 0 < 5x < 5.', 'Una bolsa de 2 kg a 3 kg, a S/ 3 el kilo, cuesta de S/ 6 a S/ 9.'] },
    { termino: 'inverso', formas: ['inverso', 'inversos'], def: 'Para un número x distinto de 0, es 1/x: multiplicado por x da 1.',
      simple: 'El número que, multiplicado por otro, da 1.', ver: ['acotar'],
      ejemplos: ['El inverso de 4 es 1/4.', 'El inverso de 1/3 es 3.', 'El 0 no tiene inverso.'] },
    // Idea 5: cota superior, supremo, máximo y densidad (con su simple); ínfimo, mínimo y acotado. Ninguno dice si ⟨0; 1⟩
    // tiene mayor elemento (la predicción).
    { termino: 'cota superior', formas: ['cota superior', 'cotas superiores'], def: 'Número que ningún elemento del conjunto supera.',
      simple: 'Un número que queda por encima de todo el conjunto.', ver: ['supremo'],
      ejemplos: ['Para [0; 3], el 3 y el 8 lo son.', 'Para {1, 4, 6}, lo son el 6 y todos los mayores.', 'El 2 no lo es para [0; 3]: el 2,5 lo supera.'] },
    { termino: 'supremo', formas: ['supremo', 'supremos'], simbolo: 'sup', def: 'La menor de las cotas superiores de un conjunto. Puede no estar dentro del conjunto.',
      simple: 'La cota superior más chica.', ver: ['cota superior', 'máximo', 'ínfimo'],
      ejemplos: ['sup [0; 3] = 3.', 'sup {1, 4, 6} = 6.', 'sup ([0; 2] ∪ {5}) = 5.'] },
    { termino: 'máximo', formas: ['máximo', 'máximos'], simbolo: 'máx', def: 'El mayor elemento de un conjunto. Tiene que pertenecer a él.',
      simple: 'El número más grande que está en el conjunto.', ver: ['supremo', 'mínimo'],
      ejemplos: ['El máximo de [−1; 4] es 4.', 'El máximo de {2, 7, 5} es 7.', 'El máximo de [0; 3] ∪ {5} es 5.'] },
    { termino: 'densidad', def: 'Propiedad de los números reales: entre dos números distintos siempre hay otro.',
      simple: 'Entre dos números siempre cabe otro.', ver: ['número real'],
      ejemplos: ['Entre 0,7 y 0,71 está 0,705.', 'Entre 1/3 y 1/2 está 5/12.', 'Entre 2 y 2,001 está 2,0005.'] },
    { termino: 'ínfimo', formas: ['ínfimo', 'ínfimos'], simbolo: 'ínf', def: 'La mayor de las cotas inferiores: el número que limita al conjunto por abajo.', ver: ['mínimo', 'supremo'],
      ejemplos: ['ínf [2; 6] = 2.', 'ínf {5, 9, 7} = 5.', 'ínf ([1; 3] ∪ {0}) = 0.'] },
    { termino: 'mínimo', formas: ['mínimo', 'mínimos'], simbolo: 'mín', def: 'El menor elemento de un conjunto. Tiene que pertenecer a él.', ver: ['ínfimo', 'máximo'],
      ejemplos: ['El mínimo de [2; 6] es 2.', 'El mínimo de {3, 1, 8} es 1.', 'El mínimo de [−1; 4] ∪ {−3} es −3.'] },
    { termino: 'acotado', formas: ['acotado', 'acotada', 'acotados', 'acotadas'], def: 'Así es un conjunto que tiene una cota superior y una cota inferior: no se va al infinito.', ver: ['cota superior'],
      ejemplos: ['[−2; 5] es acotado.', '⟨0; +∞⟩ no lo es: no tiene cotas superiores.', '{1, 1/2, 1/3, …} es acotado: está entre 0 y 1.'] },
  ];

  // ---------- Laboratorio (mesas sin misión) ----------
  // Mesa 1 (idea 3): los dos intervalos con sus cuatro extremos arrastrables, cuál entra y la operación. Si un extremo
  // pasa al otro, el intervalo se lee de menor a mayor (la manija sigue en su punto).
  const ordena = (p, s, cp, cs) => (p <= s ? T(p, cp, s, cs) : T(s, cs, p, cp));
  const EXTREMOS = { ca: ['[ ]', '⟨ ⟩'], ac: ['⟨ ⟩', '[ ]'], cc: ['[ ]', '[ ]'], aa: ['⟨ ⟩', '⟨ ⟩'] };
  const vacioT = I => I.a === I.b && !(I.ca && I.cb);
  const dosI = val => {
    const [ea, eb] = EXTREMOS[val.ext], cA = ea === '[ ]', cB = eb === '[ ]';
    const I = ordena(val.a1, val.b1, cA, cA), J = ordena(val.a2, val.b2, cB, cB);
    const LI = vacioT(I) ? [] : [I], LJ = vacioT(J) ? [] : [J];
    const R = val.op === '∩' ? inter(LI, LJ) : val.op === '∪' ? union(LI, LJ) : menos(LI, LJ);
    return { I, J, LI, LJ, R };
  };
  const rectaDosI = val => {
    const { LI, LJ, R } = dosI(val);
    return recta(-5, 7, [...trozos(LI, 'o', 3, `A = ${conjunto(LI)}`), ...trozos(LJ, 'i', 2, `B = ${conjunto(LJ)}`), ...trozos(R, 'f', 1, val.op === '−' ? 'A − B' : `A ${val.op} B`)],
      `A = ${conjunto(LI)}, B = ${conjunto(LJ)}; A ${val.op} B = ${conjunto(R)}`, { filas: 3 });
  };
  const extremoDe = (id, color, fila, etiqueta) => ({
    id: id.replace(/\d/, m => `-${m}`), etiqueta, color,
    donde: val => enRecta(rectaDosI(val), val[id], EJE),
    mover: (pt, val) => ({ [id]: deRecta(rectaDosI(val), pt.x) }),
  });
  // Mesa 2 (idea 5): S con sus dos extremos, cada uno dentro o fuera; se leen a la vez ínfimo, mínimo, supremo y máximo.
  const rectaSupInf = val => {
    const cp = val.cp === 'si', cq = val.cq === 'si';
    return recta(-5, 7, [
      { tipo: 'intervalo', a: val.p, b: val.q, ca: cp, cb: cq, color: 'o', rotulo: 'S', fila: 1 },
      { tipo: 'intervalo', a: null, b: val.p, cb: true, color: null, rotulo: 'cotas inferiores', fila: 2 },
      { tipo: 'intervalo', a: val.q, b: null, ca: true, color: 'i', rotulo: 'cotas superiores', fila: 2 },
    ], `S = ${trozo(T(val.p, cp, val.q, cq))}: ínfimo ${f(val.p)}, supremo ${f(val.q)}`, { filas: 2 });
  };
  // Mesa 3 (sin idea: «Más mesas del tema»): la tabla de una operación inventada. Su idea salió de la unidad (la enseña
  // Diagramas de flujo, de RM); la mesa se queda para jugar. Las reglas se definen en los reales y la tabla de 0 a 3 es
  // una muestra (auditoría del 1 dic, ficha A-ALG-008). Sin carmín ni verde: a ★ b en violeta y b ★ a en turquesa.
  const TABLA = () => Kit.piezas['alg-tabla'];
  const C4 = [0, 1, 2, 3];
  const REGLAS = { 'a − 2b': (p, s) => p - 2 * s, 'a + b − 1': (p, s) => p + s - 1, 'el mayor': (p, s) => Math.max(p, s) };
  const tablaOp = (regla, extra = {}) => Object.assign({
    columnas: ['', ...C4.map(String)], colorCol: [null, 'i', 'i', 'i', 'i'],
    filas: C4.map(p => [{ t: String(p), color: 'o', fuerte: true }, ...C4.map(s => String(f(REGLAS[regla](p, s))))]),
    alt: `Muestra de la tabla de a ★ b = ${regla}, con a y b reales, de 0 a 3: filas a, columnas b`,
  }, extra);
  const tablaCasilla = val => tablaOp(val.regla, { resaltes: [{ f: val.a, c: val.b + 1, color: 'f' }, { f: val.b, c: val.a + 1, color: 'i' }] });
  const neutroDe = regla => { const e = C4.find(e => C4.every(p => REGLAS[regla](p, e) === p && REGLAS[regla](e, p) === p)); return e === undefined ? null : e; };
  const TABLA_LIBRE = {
    id: 'tabla-libre', titulo: 'La tabla de una operación', pieza: 'alg-tabla',
    consigna: 'Elige una regla para a ★ b y una casilla: fila a, columna b. Compara a ★ b con b ★ a.',
    controles: [
      { id: 'regla', etiqueta: 'a ★ b =', opciones: Object.keys(REGLAS).map(t => ({ valor: t, texto: t === 'el mayor' ? 'el mayor de a y b' : t })) },
      { id: 'a', etiqueta: 'a', color: 'c-o', min: 0, max: 3, paso: 1, inicio: 3, decimales: 0 },
      { id: 'b', etiqueta: 'b', color: 'c-i', min: 0, max: 3, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: val => ({ datos: tablaCasilla(val), estado: {} }),
    lectura: val => [a, ' ★ ', b, ` = ${f(REGLAS[val.regla](val.a, val.b))} · `, b, ' ★ ', a, ` = ${f(REGLAS[val.regla](val.b, val.a))}`],
    // Arrastra la casilla violeta por la tabla: la fila es a y la columna es b. La turquesa, b ★ a, la sigue en espejo.
    arrastres: [{ id: 'casilla', etiqueta: 'casilla a ★ b: fila a, columna b', color: 'c-f',
      donde: val => { const g = TABLA().geometria(tablaCasilla(val)); return { x: g.xs[val.b + 2] - 1, y: g.cy(val.a) }; },
      mover: (pt, val) => {
        const g = TABLA().geometria(tablaCasilla(val)), alto = g.cy(1) - g.cy(0), borde = k => g.xs[k + 1] - 1;
        let col = 1; for (let k = 1; k <= 4; k++) if (Math.abs(pt.x - borde(k)) < Math.abs(pt.x - borde(col))) col = k;
        return { a: (pt.y - g.cy(0)) / alto, b: col - 1 };
      } }],
    invitaciones: [
      { texto: 'Elige una regla conmutativa y una casilla fuera de la diagonal.',
        logrado: val => val.a !== val.b && C4.every(p => C4.every(s => REGLAS[val.regla](p, s) === REGLAS[val.regla](s, p))),
        bien: 'La tabla es un espejo respecto de la diagonal: el orden no importa.' },
      { texto: 'Con a − 2b, busca la casilla que da el menor número de la tabla.',
        logrado: val => val.regla === 'a − 2b' && REGLAS[val.regla](val.a, val.b) === Math.min(...C4.flatMap(p => C4.map(s => REGLAS[val.regla](p, s)))),
        bien: 'a lo más chico y b lo más grande: restar 2b pesa el doble.' },
      { texto: 'Con a + b − 1, marca una casilla que dé el neutro.',
        logrado: val => val.regla === 'a + b − 1' && REGLAS[val.regla](val.a, val.b) === neutroDe(val.regla),
        bien: 'Esa fila y esa columna se anulan: juntas dan el neutro.' },
      { texto: 'Con el mayor de a y b, pon en la columna b el neutro.',
        logrado: val => val.regla === 'el mayor' && val.b === neutroDe(val.regla),
        bien: 'El 0 no le gana a nadie de la muestra: deja igual a cada uno.' },
    ],
  };
  const LAB = [
    {
      id: 'dos-intervalos', titulo: 'Dos intervalos, cuatro extremos', pieza: 'recta',
      consigna: 'Arrastra los cuatro extremos de A y de B, elige cuáles entran y la operación. En violeta, el resultado.',
      controles: [
        // Al abrir: A = [−4; 0] y B = ⟨−1; 6⟩, que se pisan (A ∩ B = ⟨−1; 0]). No abre con dos tramos que se tocan en un
        // extremo: eso es la Predice de la idea 3, y el laboratorio se puede abrir antes (auditoría del 23 dic).
        { id: 'a1', etiqueta: 'A desde', color: 'c-o', min: -5, max: 7, paso: 1, inicio: -4, decimales: 0 },
        { id: 'b1', etiqueta: 'A hasta', color: 'c-o', min: -5, max: 7, paso: 1, inicio: 0, decimales: 0 },
        { id: 'a2', etiqueta: 'B desde', color: 'c-i', min: -5, max: 7, paso: 1, inicio: -1, decimales: 0 },
        { id: 'b2', etiqueta: 'B hasta', color: 'c-i', min: -5, max: 7, paso: 1, inicio: 6, decimales: 0 },
        { id: 'ext', etiqueta: 'Extremos', opciones: Object.entries(EXTREMOS).map(([k, [ea, eb]]) => ({ valor: k, texto: `A ${ea}, B ${eb}` })) },
        { id: 'op', etiqueta: 'Operación', opciones: [{ valor: '∩', texto: 'A ∩ B' }, { valor: '∪', texto: 'A ∪ B' }, { valor: '−', texto: 'A − B' }] },
      ],
      dibujo: val => ({ datos: rectaDosI(val), estado: {} }),
      lectura: val => { const { LI, LJ, R } = dosI(val); return [`${conjunto(LI)} ${val.op} ${conjunto(LJ)} = `, RES(conjunto(R))]; },
      arrastres: [extremoDe('a1', 'c-o', 3, 'inicio de A'), extremoDe('b1', 'c-o', 3, 'final de A'), extremoDe('a2', 'c-i', 2, 'inicio de B'), extremoDe('b2', 'c-i', 2, 'final de B')],
      // Retos comprobados (docs/teoria.md §4d): miran el resultado que calcula dosI(), el mismo que pinta la recta.
      invitaciones: [
        { texto: 'Haz que A ∩ B sea un solo número.',
          logrado: val => { const { R, I, J } = dosI(val); return val.op === '∩' && R.length === 1 && R[0].a === R[0].b && I.a < I.b && J.a < J.b && (R[0].a === I.a || R[0].a === I.b); },
          bien: 'Se tocan en un extremo que entra en los dos: queda un solo número.' },
        { texto: 'Consigue que A ∪ B quede partida en dos trozos.',
          logrado: val => val.op === '∪' && dosI(val).R.length === 2,
          bien: 'Entre los trozos hay un hueco: la unión no siempre es un intervalo.' },
        { texto: 'Haz que A − B quede partida en dos trozos.',
          logrado: val => val.op === '−' && dosI(val).R.length === 2,
          bien: 'B quedó dentro de A y le abrió un hueco en el medio.' },
        { texto: 'Guarda dos casos con distinto A y la misma A ∩ B, sin que sea vacía.',
          logrado: (val, guardados) => {
            const r = dosI(val), mismo = g => ['a1', 'b1', 'a2', 'b2', 'ext', 'op'].every(k => g[k] === val[k]);
            return val.op === '∩' && r.R.length > 0 && guardados.some(mismo) && guardados.some(g => {
              const o = dosI(g);
              return g.op === '∩' && conjunto(o.LI) !== conjunto(r.LI) && conjunto(o.R) === conjunto(r.R);
            });
          },
          bien: 'Lo que A tiene fuera de B no cuenta en la intersección.' },
      ],
    },
    {
      id: 'supremo-infimo', titulo: 'Supremo, ínfimo, máximo y mínimo', pieza: 'recta',
      consigna: 'Arrastra los dos extremos de S y decide si cada uno entra. Lee abajo qué cambia y qué se queda igual.',
      controles: [
        { id: 'p', etiqueta: 'S desde', color: 'c-o', min: -4, max: 1, paso: 1, inicio: 0, decimales: 0 },
        { id: 'q', etiqueta: 'S hasta', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, decimales: 0 },
        { id: 'cp', etiqueta: 'Inicio en S', opciones: [{ valor: 'si', texto: 'entra' }, { valor: 'no', texto: 'no entra' }] },
        // Al abrir, los dos extremos entran: la mesa no muestra «sin máximo» hasta que el alumno saca un extremo (la Predice
        // de la idea 5 pregunta justo eso, y el laboratorio se puede abrir antes; auditoría del 23 dic).
        { id: 'cq', etiqueta: 'Final en S', opciones: [{ valor: 'si', texto: 'entra' }, { valor: 'no', texto: 'no entra' }] },
      ],
      dibujo: val => ({ datos: rectaSupInf(val), estado: {} }),
      lectura: val => [`ínf ${f(val.p)}${val.cp === 'si' ? ' = mín' : ', sin mínimo'} · sup ${f(val.q)}${val.cq === 'si' ? ' = máx' : ', sin máximo'}`],
      arrastres: [
        { id: 'desde', etiqueta: 'inicio de S', color: 'c-o', donde: val => enRecta(rectaSupInf(val), val.p, EJE), mover: (pt, val) => ({ p: deRecta(rectaSupInf(val), pt.x) }) },
        { id: 'hasta', etiqueta: 'final de S', color: 'c-o', donde: val => enRecta(rectaSupInf(val), val.q, EJE), mover: (pt, val) => ({ q: deRecta(rectaSupInf(val), pt.x) }) },
      ],
      invitaciones: [
        { texto: 'Haz que ninguno de los dos extremos esté en S.',
          logrado: val => val.cp === 'no' && val.cq === 'no',
          bien: 'Sin máximo ni mínimo, pero acotado: el supremo y el ínfimo siguen ahí.' },
        { texto: 'Consigue un ínfimo negativo que no esté en S.',
          logrado: val => val.p < 0 && val.cp === 'no',
          bien: 'El ínfimo existe, pero no pertenece a S: por eso S no tiene mínimo.' },
        { texto: 'Haz que el supremo esté en S, con S de largo 5.',
          logrado: val => val.cq === 'si' && val.q - val.p === 5,
          bien: 'El máximo es el supremo cuando ese extremo entra en S.' },
        { texto: 'Guarda dos casos con el mismo supremo: en uno entra en S; en el otro, no.',
          logrado: (val, guardados) => guardados.some(g => g.q === val.q && g.cq !== val.cq) && guardados.some(g => g.q === val.q && g.cq === val.cq),
          bien: 'El supremo no cambió; es máximo solo cuando pertenece a S.' },
      ],
    },
    TABLA_LIBRE,
  ];
  const IDEAS = [orden, notacion, intervalos, acotar, acotados];
  // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov). Una lista vacía: la mesa no practica ninguna idea de
  // la unidad y va en «Más mesas del tema» (la tabla de una operación: su idea vive en Diagramas de flujo).
  const LAB_IDEAS = { 'dos-intervalos': ['intervalos'], 'supremo-infimo': ['acotados'], 'tabla-libre': [] };
  // «Ahora tú» y «Así se resuelve» no repiten el enunciado de un ejemplo, de la predicción ni de la misión de su idea, y
  // los cuatro primeros casos de «Así se resuelve» no son ninguno de los doce primeros de «Ahora tú» (etapa-delegada,
  // reglas 8 y 15; regla resuelve-repite). Si sale uno de esos, se prueba otra semilla del mismo tipo (+ 1260 · k: el
  // resto entre 3, 4 y 5 no cambia). La prueba propia lo comprueba en 400 semillas.
  const normal = t => plano(t).replace(/\s+/g, ' ').trim();
  for (const idea of IDEAS) {
    const vetados = new Set([...idea.ejemplos.map(e => normal(e.enunciado)), normal(idea.predice.pregunta), normal(idea.juega.mision.texto)]);
    const baseA = idea.ahoraTu.generar.bind(idea.ahoraTu), baseR = idea.resuelve.generar.bind(idea.resuelve);
    idea.ahoraTu.generar = s => { for (let k = 0; k < 60; k++) { const c = baseA(s + 1260 * k); if (!vetados.has(normal(c.pregunta))) return c; } throw new Error(`${idea.id}: sin caso nuevo`); };
    let primeros = null;
    idea.resuelve.generar = s => {
      if (!primeros) { primeros = new Set(); for (let k = 0; k < 12; k++) primeros.add(normal(idea.ahoraTu.generar(k).pregunta)); }
      for (let k = 0; k < 60; k++) { const c = baseR(s + 1260 * k); const t = normal(c.enunciado); if (!vetados.has(t) && !primeros.has(t)) return c; }
      throw new Error(`${idea.id}: sin ejemplo resuelto nuevo`);
    };
  }
  return {
    unidad: 'algebra.numeros-reales',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/recta.js', '/nucleo/kit/piezas/alg-tabla.js', '/nucleo/kit/piezas/alg-reales.js', '/app/sala/holo-plano.js', '/app/sala/holo-pupitre.js', '/app/sala/holo-vereda.js', '/contenido/escenas/algebra/numeros-reales.js'],
    colores: COLORES,
    letras: LETRAS,
    historia: HISTORIA,
    laboratorio: LAB,
    glosario: GLOSARIO,
    laboratorioIdeas: LAB_IDEAS,
    ideas: IDEAS,
  };
});
