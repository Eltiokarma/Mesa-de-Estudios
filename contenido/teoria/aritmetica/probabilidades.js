/*
 * Teoría de «Probabilidades» (aritmetica.probabilidades). Molde: docs/teoria.md y docs/molde-unidad.md.
 * Etapa 20 (23 dic 2026), rehecha contra el contrato «se entiende sin profesor». Propuesta:
 * docs/etapa20/propuesta-aritmetica.probabilidades.md. Investigación: docs/investigacion/etapa21/aritmetica.probabilidades.md.
 * Seis ideas, con un hilo: antes de dividir, decir qué resultados son igual de probables y cuál es el total.
 *   1. espacio (dos dados y su tabla de 36) · 2. union (las tarjetas de un salón: «o», «y», «no») ·
 *   3. condicional (saber algo achica el total) · 4. reposicion (sacar uno tras otro, con o sin devolver) ·
 *   5. bayes (de qué máquina viene un fallado) · 6. esperanza (el promedio a la larga de una ruleta).
 * Avance: las cuatro Predice de espacio, union, condicional y bayes son otras y entra una idea (REHECHAS_E6 en
 * nucleo/avance.js, marca prediccionPRB). La de esperanza (el dado común, 3,5) se conserva con sus ids.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * CONVENIOS (se dicen en cada enunciado):
 *   Las fichas, bolillas y tarjetas son del mismo tamaño y se sacan sin mirar; los dados y las monedas están bien hechos.
 *   Con dos dados, un resultado es el par de caras (blanco, negro): hay 36, todos igual de probables.
 *   «A o B» es «al menos uno de los dos» (incluye a quien cumple los dos), salvo que se diga «solo uno».
 *   Las probabilidades se escriben como fracción reducida; los porcentajes, solo en Bayes y en «En el mundo».
 *
 * Colores (molde §5b; un color por papel, el mismo en todos los momentos):
 *   o naranja ... los casos favorables, el evento A y los valores x de una variable
 *   i turquesa .. el total de casos que valen: Ω, la condición B (lo que se sabe) y la probabilidad de cada valor
 *   f violeta ... la probabilidad pedida y la esperanza E[X]
 *   h carmín .... lo común (A ∩ B), lo que ya salió y no vuelve, los fallados F
 *   tinta ....... las cuentas. Sin verde.
 * Errores: E-*, S-RACHA y H-* de la investigación (sección 3); H-ABS, H-DIF, H-RAZ y H-COMP son hipótesis de esta unidad.
 *
 * Ficha de tarea (diseno-y-animacion):
 *   Promesa: decir qué resultados son igual de probables antes de dividir, y cuál es el total en cada pregunta.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: calcula probabilidades con dados, bolsas, tablas y árboles, y dice cuál es su denominador.
 *   Orden de atención: 1.º el objeto (dados, bolsa, tarjetas) · 2.º la lectura · 3.º la misión.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿entre qué divido?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  // El motor de plantillas/probabilidad-dados cuenta los casos de la mesa 3D de los tres dados (regla 1).
  // nucleo/azar3d.js lanza las monedas, los dados y la urna de la mesa de juego (Mesa 2.0).
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/probabilidad-dados/motor.js'), require('../../../nucleo/azar3d.js'))
    : fabrica(root.Kit, root.MotorDados, root.Azar3D);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, MDa, Az) {
  'use strict';
  const PZ = 'arit-azar';
  const f = (x, d = 2) => Kit.formatear(x, d);
  const SEP = '   ·   ';
  const O = t => ({ v: 'c-o', t: String(t) });   // favorables, A, valores x
  const I = t => ({ v: 'c-i', t: String(t) });   // el total que vale, B, probabilidad de cada valor
  const R = t => ({ v: 'c-f', t: String(t) });   // la probabilidad pedida, E[X]
  const H = t => ({ v: 'c-h', t: String(t) });   // lo común, lo que salió, los fallados
  const A = O('A'), B = I('B');
  const Pr = (...x) => ['P(', ...x, ')'];
  function azar(s) {
    let a = (s * 2654435761 + 12345) >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let z = a; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.de = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
  // Fracción reducida como texto: dos escrituras del mismo número no pueden ser dos opciones distintas.
  const fr = (a, b) => { if (a === 0) return '0'; const g = mcd(a, b); return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`; };
  const Fr = (a, b) => ({ frac: [String(a), String(b)] });
  // La fracción a/b y, si se reduce, su forma reducida: «8/36 = 2/9».
  const reduce = (a, b) => (fr(a, b) === `${a}/${b}` ? `${a}/${b}` : `${a}/${b} = ${fr(a, b)}`);
  // Valor de una opción escrita: «3/8», «0,25», «62,5 %».
  const val = t => { const z = String(t).replace(/\s|\u00a0/g, '').replace(',', '.'); if (z.endsWith('%')) return Number(z.slice(0, -1)) / 100; const [a, b] = z.split('/').map(Number); return b ? a / b : a; };
  const fact = k => (k <= 1 ? 1 : k * fact(k - 1));
  const C = (a, r) => (r < 0 || r > a ? 0 : fact(a) / (fact(r) * fact(a - r)));
  const PARES = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) PARES.push([i, j]);
  const cuenta = fn => PARES.filter(([i, j]) => fn(i, j)).length;
  // Pares sin orden ({i, j} con i ≤ j): el error de contar (2, 5) y (5, 2) como uno solo.
  const sinOrden = fn => PARES.filter(([i, j]) => i <= j && fn(i, j)).length;
  const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;

  // Un ejemplo: con alternativas (nivel 3), la última línea del resuelto nombra cada incorrecta por su valor (la unidad
  // usa los eventos A y B: las letras de las alternativas no se nombran).
  function ejemplo(o) {
    const z = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta };
    if (o.figura) z.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(w => w === o.correcta).length !== 1 || new Set(o.alternativas.map(val)).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas`);
      if (o.alternativas.some(w => !(val(w) >= 0 && val(w) <= 1)) && !o.noProb) throw new Error(`ejemplo «${o.titulo}»: una alternativa no es probabilidad`);
      z.alternativas = o.alternativas;
      z._errores = o.errores;
      const negritas = s => s.split(/\*\*(.+?)\*\*/).map((w, i) => (i % 2 ? { negrita: w } : w)).filter(w => w !== '');
      z.solucion = o.solucion.concat([{ texto: negritas(o.explica) }]);
    }
    return z;
  }
  // Las cuentas de los ejemplos, comprobadas al cargar: cada par [cuenta, resultado escrito].
  const comprobar = (que, pares) => { pares.forEach(([a, b], k) => { if (a !== b) throw new Error(`${que}: la cuenta ${k + 1} da ${a}, no ${b}`); }); };
  // Opciones de fracción: la correcta y los errores con un valor distinto, entre 0 y 1; _v guarda el valor para la prueba.
  // Lugar de la correcta entre las cuatro opciones, por valor: se reparte con la semilla para que la mayor, la menor o
  // una del medio no se adivine sin leer (ninguna pasa del 45 % por idea; lo mide probabilidades.test.js).
  const objetivo = (s, ciclo = ['mayor', 'menor', 'medio']) => ciclo[Math.floor(s / 3) % ciclo.length];
  // Elige tres distractores de la lista (en su orden de importancia) para dejar la correcta en el lugar pedido.
  // Devuelve las opciones y si se logró el lugar (ops.logro).
  function elegir(vc, lista, obj) {
    const arriba = lista.filter(z => z._v > vc), abajo = lista.filter(z => z._v < vc);
    const probar = o => (o === 'mayor' && abajo.length >= 3 ? abajo.slice(0, 3) : o === 'menor' && arriba.length >= 3 ? arriba.slice(0, 3)
      : o === 'medio' && arriba.length && abajo.length && lista.length >= 3 ? [arriba[0], abajo[0]].concat(lista.filter(z => z !== arriba[0] && z !== abajo[0]).slice(0, 1)) : null);
    // Si el lugar pedido no se puede, se prueba primero el otro extremo y después el medio: el medio ya sale solo.
    const orden = { mayor: ['mayor', 'menor', 'medio'], menor: ['menor', 'mayor', 'medio'], medio: ['medio', 'mayor', 'menor'] }[obj] || [];
    let tres = probar(orden[0]);
    const logro = !!tres;
    for (const o of orden.slice(1)) if (!tres) tres = probar(o);
    if (!tres) tres = lista.slice(0, 3);
    tres = lista.filter(z => tres.includes(z));
    return { tres, logro };
  }
  function opciones(correcta, distractores, obj) {
    const vc = val(correcta), vistos = new Set([vc.toFixed(9)]), lista = [];
    for (const z of distractores) {
      if (!z || !z.texto) continue;
      const v = val(z.texto);
      if (!(v >= 0 && v <= 1) || vistos.has(v.toFixed(9))) continue;
      vistos.add(v.toFixed(9)); lista.push({ id: z.id, texto: z.texto, error: z.error, siFuera: z.siFuera, _v: v });
    }
    const { tres, logro } = elegir(vc, lista, obj);
    const ops = [{ id: 'c', texto: correcta, correcta: true, _v: vc }].concat(tres.map(z => ({ id: z.id, texto: z.texto, error: z.error, siFuera: z.siFuera(z.texto), _v: z._v })));
    ops.logro = logro || !obj;
    return ops;
  }
  // Repite el sorteo hasta tener un caso con cuatro opciones; prefiere uno que deje la correcta en su lugar.
  function conOpciones(caso, ops) {
    let primero = null;
    for (let i = 0; i < 4000; i++) {
      const c = caso(); if (!c) continue; const o = ops(c);
      if (o.length < 4) continue;
      if (o.logro !== false) return { c, ops: o };
      if (!primero) primero = { c, ops: o };
      if (i > 300) return primero;
    }
    if (primero) return primero;
    throw new Error('sin caso con cuatro opciones');
  }
  const e1 = (texto, ecuacion) => (ecuacion ? { texto, ecuacion } : { texto });
  const pasos = (pide, datos, regla, cuentas, sentido) => [['pide', pide], ['datos', datos], ['regla', regla], ['cuentas', cuentas], ['sentido', sentido]].map(([tipo, p]) => Object.assign({ tipo }, typeof p === 'string' || Array.isArray(p) ? { texto: p } : p));
  const fig = (datos, estado) => ({ pieza: PZ, datos, estado: estado || {} });
  const nota = (t, c = 'f', o = {}) => Object.assign({ escena: 'nota', t, c }, o);
  const D_LAP = 'P(A) = n(A) / n(Ω): casos de A entre todos los casos, si son igual de probables.';
  const D_DADOS = 'Dos dados dan 6 · 6 = 36 pares de caras, todos igual de probables.';
  const D_DADO = 'Un dado común tiene 6 caras, del 1 al 6, igual de probables.';

  // ====================================================================================================================
  // ---------- Idea 1: casos igual de probables ----------
  // Objeto: dos dados (blanco y negro) y su tabla de 36 casillas. Cambia: la suma pedida. · Permanece: las 36 casillas,
  // una por par. · Progresa: las casillas que dan la suma. · Se reserva: comparar dos bolsas de distinto tamaño
  // (Predice). · Debe verse: se cuenta sobre el total de casos, no sobre cuántos hay a favor.
  const celdasDe = (fn, c = 'o') => PARES.filter(([i, j]) => fn(i, j)).map(([i, j]) => [i, j, typeof c === 'function' ? c(i, j) : c]);
  const dadosF = (fn, o = {}) => Object.assign({ escena: 'dados', texto: 'suma', celdas: fn ? celdasDe(fn, o.c || 'o') : [] }, o);
  const conSuma = s => cuenta((i, j) => i + j === s);
  const fichas = (k, c, ic) => Array.from({ length: k }, () => ({ c, ic }));
  const bolsaF = (rot, est, lun) => ({ rotulo: rot, fichas: [...fichas(est, 'o', 'estrella'), ...fichas(lun, null, 'luna')] });
  const D_FREC = 'Frecuencia relativa: veces que pasó A entre veces que se repitió la prueba.';

  comprobar('ejemplos de la idea 1', [[fr(2, 6), '1/3'], [fr(5, 12), '5/12'], [fr(conSuma(4), 36), '1/12'], [fr(3, 10), '3/10'], [fr(2, 4), '1/2'],
    [conSuma(7) / conSuma(12), 6], [fr(cuenta((i, j) => Math.abs(i - j) === 2), 36), '2/9'], [fr(74, 200), '37/100'], [fr(3, 8), '3/8'],
    [fr(cuenta((i, j) => (i * j) % 2 === 0), 36), '3/4'], [fr(sinOrden((i, j) => (i * j) % 2 === 0), 21), '5/7'], [fr(cuenta((i, j) => i % 2 === 0 && j % 2 === 0), 36), '1/4'],
    [fr(cuenta((i, j) => i + j >= 10), 36), '1/6'], [fr(sinOrden((i, j) => i + j >= 10), 36), '1/9'], [fr(sinOrden((i, j) => i + j >= 10), 21), '4/21'],
    [fr(9, 90), '1/10'], [fr(10, 90), '1/9'], [fr(9, 99), '1/11'], [fr(15, 60), '1/4']]);
  const EJ1 = [
    ejemplo({ nivel: 1, titulo: 'Más que 4', enunciado: 'Se lanza un dado común. ¿Cuál es la probabilidad de sacar un número mayor que 4?', datos: [D_DADO, D_LAP], figura: fig({ escena: 'caras', caras: [1, 2, 3, 4, 5, 6] }),
      solucion: [e1('Los 6 resultados son igual de probables. Cumplen el 5 y el 6: son 2 casos de 6.', [...Pr(A), ' = ', Fr(O(2).t, I(6).t), ' = ', R('1/3')])], respuesta: [R('1/3')] }),
    ejemplo({ nivel: 1, titulo: 'Bolillas verdes', enunciado: 'Una caja tiene 4 bolillas rojas, 5 verdes y 3 blancas, del mismo tamaño. Se saca una sin mirar. ¿Cuál es la probabilidad de que sea verde?', datos: [D_LAP],
      solucion: [e1('Cada bolilla tiene la misma opción de salir. Son 4 + 5 + 3 = 12 en total y 5 son verdes.', [...Pr('verde'), ' = ', Fr(5, 12)])], respuesta: [R('5/12')] }),
    ejemplo({ nivel: 1, titulo: 'Suma 4', enunciado: 'Se lanzan dos dados, uno blanco y uno negro. ¿Cuál es la probabilidad de que sumen 4?', datos: [D_DADOS, 'En la tabla, la fila es el dado blanco y la columna, el negro.'], figura: fig(dadosF(null)),
      solucion: [e1('Suman 4 los pares (1; 3), (2; 2) y (3; 1). El (1; 3) y el (3; 1) son casos distintos: cambia qué dado sacó el 1.', [O(3), ' de ', I(36), ': ', '3/36 = ', R('1/12')])], respuesta: [R('1/12')] }),
    ejemplo({ nivel: 1, titulo: 'Múltiplo de 3', enunciado: 'Diez tarjetas numeradas del 1 al 10 se mezclan y se saca una sin mirar. ¿Cuál es la probabilidad de que su número sea múltiplo de 3?', datos: [D_LAP],
      solucion: [e1('Los múltiplos de 3 hasta 10 son 3, 6 y 9: 3 tarjetas de 10.', [...Pr(A), ' = ', R('3/10')])], respuesta: [R('3/10')] }),
    ejemplo({ nivel: 1, titulo: 'Lo imposible y lo seguro', enunciado: 'Se lanza un dado común. ¿Cuál es la probabilidad de sacar 7? ¿Y la de sacar un número menor que 7?', datos: [D_DADO, D_LAP],
      solucion: [e1('Ninguna cara tiene 7: son 0 casos de 6. Las 6 caras son menores que 7: son 6 de 6.', ['0/6 = ', R(0), SEP, '6/6 = ', R(1)]), e1('Ninguna probabilidad baja de 0 ni pasa de 1.')], respuesta: [R('0'), ' y ', R('1')] }),
    ejemplo({ nivel: 2, titulo: 'Una cara y un sello', enunciado: 'Se lanzan dos monedas, una de un sol y otra de cincuenta céntimos. ¿Cuál es la probabilidad de obtener una cara y un sello?', datos: [D_LAP, 'Cada moneda cae cara o sello, igual de probables.'],
      solucion: [e1('Los resultados igual de probables son 2 · 2 = 4: CC, CS, SC y SS, con la moneda de un sol primero.'), e1('Cumplen CS y SC: son dos casos, porque cambia qué moneda salió cara.', ['2/4 = ', R('1/2')])], respuesta: [R('1/2')] }),
    ejemplo({ nivel: 2, titulo: 'Suma 7 contra suma 12', enunciado: 'Se lanzan dos dados. ¿Cuántas veces más probable es que sumen 7 que que sumen 12?', datos: [D_DADOS], figura: fig(dadosF(null)),
      solucion: [e1('Suman 7 seis pares: de (1; 6) a (6; 1). Suman 12 solo el (6; 6).', ['6/36', SEP, '1/36']), e1('Con el mismo total, se comparan los favorables.', ['6 ÷ 1 = ', R(6)])], respuesta: [R('6 veces')] }),
    ejemplo({ nivel: 2, titulo: 'Diferencia 2', enunciado: 'Se lanzan dos dados. ¿Cuál es la probabilidad de que el mayor menos el menor dé 2?', datos: [D_DADOS],
      solucion: [e1('Sirven (1; 3), (2; 4), (3; 5), (4; 6) y los mismos al revés: 8 pares.', ['8/36 = ', R('2/9')])], respuesta: [R('2/9')] }),
    ejemplo({ nivel: 2, titulo: 'Una tapita', enunciado: 'Ana lanzó una tapita 200 veces y cayó boca arriba 74 veces. ¿Qué probabilidad estimas para que caiga boca arriba?', datos: [D_FREC],
      solucion: [e1('Las dos caras de la tapita no son iguales, así que no se puede suponer 1/2. Se estima con lo que pasó.', ['74/200 = ', R('37/100')]), e1('Es una estimación: con más lanzamientos sería más confiable.')], respuesta: [R('37/100')] }),
    ejemplo({ nivel: 2, titulo: 'Dos caras de tres', enunciado: 'Se lanzan tres monedas distintas. ¿Cuál es la probabilidad de obtener exactamente dos caras?', datos: [D_LAP, 'Cada moneda cae cara o sello, igual de probables.'],
      solucion: [e1('Hay 2 · 2 · 2 = 8 resultados igual de probables.'), e1('Con dos caras: CCS, CSC y SCC, según qué moneda sale sello.', [R('3/8')])], respuesta: [R('3/8')] }),
    // Nivel 3. Letras de la correcta: D, C, A, E, B.
    ejemplo({ nivel: 3, titulo: 'Producto par', enunciado: 'Se lanzan dos dados. ¿Cuál es la probabilidad de que el producto de sus caras sea par?', datos: [D_DADOS],
      alternativas: ['1/2', '1/4', '5/7', '3/4', '1'], correcta: '3/4', errores: { '1/2': 'E-EQUI', '1/4': 'H-Y', '5/7': 'H-ORD', 1: 'H-DUP' },
      solucion: [e1('El producto es impar solo si las dos caras son impares: 3 · 3 = 9 pares.'), e1('Los demás dan producto par.', ['36 − 9 = 27', SEP, '27/36 = ', R('3/4')])],
      explica: '1/2 supone que par e impar salen igual; 1/4 cuenta solo los pares con las dos caras pares; 5/7 usa pares sin orden, 15 de 21, y 1 suma 18 + 18 sin quitar los 9 pares que se repiten.', respuesta: [R('3/4')] }),
    ejemplo({ nivel: 3, titulo: 'Suma de 10 o más', enunciado: 'Se lanzan dos dados. ¿Cuál es la probabilidad de que sumen 10 o más?', datos: [D_DADOS],
      alternativas: ['1/9', '3/11', '1/6', '5/6', '4/21'], correcta: '1/6', errores: { '1/9': 'H-ORD', '3/11': 'E-EQUI', '5/6': 'H-COMP', '4/21': 'H-ORD' },
      solucion: [e1('Suman 10: (4; 6), (5; 5), (6; 4). Suman 11: (5; 6), (6; 5). Suman 12: (6; 6).'), e1('Son 6 pares de 36.', ['6/36 = ', R('1/6')])],
      explica: '1/9 cuenta 4 pares sin orden sobre 36; 3/11 toma las 11 sumas como igual de probables; 5/6 es la de sumar menos de 10, y 4/21 cuenta sin orden arriba y abajo.', respuesta: [R('1/6')] }),
    ejemplo({ nivel: 3, titulo: 'Cifras iguales', enunciado: 'Se elige al azar un número de dos cifras. ¿Cuál es la probabilidad de que sus dos cifras sean iguales?', datos: [D_LAP, 'Los números de dos cifras van del 10 al 99.'],
      alternativas: ['1/10', '9/100', '1/11', '1/2', '1/9'], correcta: '1/10', errores: { '9/100': 'H-TOT', '1/11': 'H-TOT', '1/2': 'E-EQUI', '1/9': 'H-TOT' },
      solucion: [e1('Del 10 al 99 hay 99 − 10 + 1 = 90 números.'), e1('Tienen cifras iguales 11, 22, …, 99: son 9.', ['9/90 = ', R('1/10')])],
      explica: '9/100 cuenta 100 números; 1/11 cuenta del 1 al 99; 1/2 supone que iguales o distintas salen igual, y 1/9 suma el 00 a los favorables.', respuesta: [R('1/10')] }),
    ejemplo({ nivel: 3, titulo: 'Una sola cara', enunciado: 'Se lanzan tres monedas distintas. ¿Cuál es la probabilidad de obtener exactamente una cara?', datos: [D_LAP, 'Cada moneda cae cara o sello, igual de probables.'],
      alternativas: ['1/4', '1/2', '1/8', '7/8', '3/8'], correcta: '3/8', errores: { '1/4': 'E-EQUI', '1/2': 'E-EQUI', '1/8': 'H-UNICA', '7/8': 'H-OEX' },
      solucion: [e1('Hay 2 · 2 · 2 = 8 resultados igual de probables.'), e1('Con una sola cara: CSS, SCS y SSC.', [R('3/8')])],
      explica: '1/4 toma 0, 1, 2 o 3 caras como igual de probables; 1/2 piensa solo en cara o sello; 1/8 cuenta un solo orden, CSS, y 7/8 es la de al menos una cara.', respuesta: [R('3/8')] }),
    ejemplo({ nivel: 3, titulo: 'Después de muchos seis', enunciado: 'Un dado bien hecho se lanzó 60 veces y el 6 salió 15 veces. Se lanza una vez más. ¿Cuál es la probabilidad de que salga 6?', datos: [D_DADO, D_FREC],
      alternativas: ['1/4', '1/6', '1/60', '5/6', '3/4'], correcta: '1/6', errores: { '1/4': 'H-FREC', '1/60': 'H-TOT', '5/6': 'H-COMP', '3/4': 'H-FREC' },
      solucion: [e1('El dado está bien hecho: sus 6 caras son igual de probables en cada lanzamiento, salga lo que haya salido antes.', [R('1/6')]), e1('La frecuencia 15/60 = 1/4 solo estima; aquí ya se conoce el modelo.')],
      explica: '1/4 toma la frecuencia de 60 tiros como si fuera exacta; 1/60 divide entre los tiros; 5/6 es la de no sacar 6, y 3/4 es la frecuencia de no sacar 6.', respuesta: [R('1/6')] }),
  ];

  // Generadores: tipos 0 dados, 1 bolsa, 2 frecuencia. «Así se resuelve» usa otros eventos y otros objetos.
  const OBJ_FREC = { ahora: [['una tapita', 'boca arriba'], ['una chinche', 'con la punta hacia arriba'], ['un vaso de plástico', 'de costado']], resuelve: [['un cono de papel', 'de pie'], ['una piedra de canto plano', 'con la cara lisa arriba']] };
  const SUMA_EV = { ahora: [['sumen', (i, j, s) => i + j === s, 'sumen']], resuelve: [['sumen al menos', (i, j, s) => i + j >= s], ['sumen a lo más', (i, j, s) => i + j <= s]] };
  const COLORES = { ahora: [['rojas', 'azules', 'blancas'], ['negras', 'verdes', 'blancas']], resuelve: [['amarillas', 'moradas', 'blancas'], ['celestes', 'grises', 'blancas']] };
  // Los pares de dos dados que suman s, escritos «(1; 4), (2; 3), (3; 2) y (4; 1)».
  const paresSuma = s => PARES.filter(([a, b]) => a + b === s).map(([a, b]) => `(${a}; ${b})`);
  const enLista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  function caso1(r, t, lista) {
    if (t === 0) {
      const [ev, fn] = r.de(SUMA_EV[lista]), s = lista === 'ahora' ? r.ent(3, 11) : r.ent(4, 10), k = cuenta((i, j) => fn(i, j, s)), u = sinOrden((i, j) => fn(i, j, s));
      return { pregunta: `Se lanzan dos dados. ¿Cuál es la probabilidad de que ${ev} ${s}?`, datos: [D_DADOS], dibujo: fig(dadosF(null)), k, n: 36,
        cuenta: lista === 'ahora' ? `Suman ${s} estos ${k} pares: ${enLista(paresSuma(s))}. El (${Math.max(1, s - 6)}; ${s - Math.max(1, s - 6)}) y el (${s - Math.max(1, s - 6)}; ${Math.max(1, s - 6)}) son casos distintos.`
          : `En la tabla, los pares que cumplen son ${k}. Cada casilla es un caso: el (2; 5) y el (5; 2) son casillas distintas.`, errores: [
          lista === 'ahora' ? { id: 'sumas', error: 'E-EQUI', texto: '1/11', siFuera: () => 'Pensaste en las 11 sumas, del 2 al 12, como si salieran igual. No salen igual: unas se arman con más pares que otras.' } : null,
          { id: 'orden', error: 'H-ORD', texto: fr(u, 36), siFuera: v => `Contaste ${u} sin fijarte en el orden y lo pusiste sobre 36: eso da ${v}. Pero (1; 2) y (2; 1) son dos pares distintos.` },
          { id: 'orden21', error: 'H-ORD', texto: fr(u, 21), siFuera: v => `Contaste sin orden arriba y abajo: ${u}/21 = ${v}. Los 21 pares sin orden no son igual de probables: el (1; 1) sale menos que el {1; 2}.` },
          { id: 'comp', error: 'H-COMP', texto: fr(36 - k, 36), siFuera: v => `Contaste bien los pares, pero ${v} es la parte que no cumple. Lo pedido son los ${k} que sí.` },
          { id: 'seis', error: 'H-TOT', texto: k <= 6 ? fr(k, 6) : null, siFuera: v => `Contaste bien los ${k} pares, pero los pusiste sobre 6: eso da ${v}. Con dos dados hay 36 pares.` },
        ] };
    }
    if (t === 1) {
      const [ca, cb, cc] = r.de(COLORES[lista]), a = r.ent(2, 7), b = r.ent(2, 7), c = r.ent(1, 6), n = a + b + c;
      return { pregunta: `Una bolsa tiene ${a} fichas ${ca}, ${b} ${cb} y ${pl(c, cc.replace(/s$/, ''), cc)}, del mismo tamaño. Se saca una sin mirar. ¿Cuál es la probabilidad de que sea ${ca.replace(/s$/, '')}?`, datos: [D_LAP], k: a, n,
        cuenta: `Hay ${a} + ${b} + ${c} = ${n} fichas y ${a} son ${ca}.`, errores: [
          { id: 'colores', error: 'E-EQUI', texto: '1/3', siFuera: () => `Pensaste en los 3 colores como igual de probables. Pero hay más fichas de unos colores que de otros, y cada ficha es un caso.` },
          { id: 'razon', error: 'H-RAZ', texto: a <= b + c ? fr(a, b + c) : null, siFuera: v => `Comparaste las ${ca} con las demás: ${a}/${b + c} = ${v}. El total también lleva a las ${ca}: son ${n}.` },
          { id: 'comp', error: 'H-COMP', texto: fr(b + c, n), siFuera: v => `El total de ${n} está bien, pero ${v} cuenta las fichas que no son ${ca}.` },
          { id: 'uno', error: 'H-TOT', texto: fr(1, n), siFuera: v => `${v} es la probabilidad de sacar una ficha marcada. Aquí cualquiera de las ${a} ${ca} sirve.` },
        ] };
    }
    const [obj, cae] = r.de(OBJ_FREC[lista]), N = r.de([50, 80, 100, 200, 250]), k = (() => { let x; do x = r.ent(Math.round(N * 0.2), Math.round(N * 0.8)); while (2 * x === N); return x; })();
    return { pregunta: `Se lanzó ${obj} ${N} veces y cayó ${cae} ${k} veces. ¿Qué probabilidad estimas para que caiga ${cae}?`, datos: [D_FREC], k, n: N, frec: true,
      cuenta: `Cayó ${cae} ${k} de ${N} veces.`, errores: [
        { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => `Supusiste que las dos formas de caer son igual de probables. Con un objeto disparejo no se sabe: se estima con lo que pasó.` },
        { id: 'comp', error: 'H-COMP', texto: fr(N - k, N), siFuera: v => `Dividiste bien entre ${N}, pero ${v} cuenta las veces que no cayó ${cae}.` },
        { id: 'razon', error: 'H-RAZ', texto: k < N - k ? fr(k, N - k) : fr(N - k, k), siFuera: v => `Comparaste un resultado con el otro: ${v}. La frecuencia se divide entre todas las ${N} veces.` },
      ] };
  }
  const solucion1 = c => ({ texto: `${c.cuenta} Se dividen los casos a favor entre ${c.frec ? 'todas las veces' : 'todos los casos'}.`, ecuacion: [O(c.k), '/', I(c.n), ' = ', R(fr(c.k, c.n))] });

  const G1 = [
      { termino: 'espacio muestral', simbolo: 'Ω', def: 'Todos los resultados que pueden salir en un experimento, cada uno contado una vez.', simple: 'La lista completa de lo que puede salir.',
        ejemplos: ['Un dado: 1, 2, 3, 4, 5 y 6.', 'Dos monedas: CC, CS, SC y SS.', 'Dos dados: 36 pares de caras.'], ver: ['evento', 'probabilidad'] },
      { termino: 'evento', formas: ['evento', 'eventos'], def: 'Grupo de resultados que cumplen una condición; pasa si sale cualquiera de ellos.', simple: 'Lo que te interesa que salga.',
        ejemplos: ['«Sale par» con un dado: 2, 4 y 6.', '«Suman 11» con dos dados: (5; 6) y (6; 5).', '«Sale cara» con una moneda.'], ver: ['espacio muestral'] },
      { termino: 'probabilidad', simbolo: 'P', def: 'Número de 0 a 1 que mide qué tan posible es que algo pase: 0 es nunca y 1, seguro.', simple: 'Qué parte de los casos te sirve.',
        ejemplos: ['Sacar 6 con un dado: 1/6.', 'Sacar 7 con un dado: 0.', 'Una moneda cae cara: 1/2.'], ver: ['espacio muestral', 'equiprobable'] },
      { termino: 'equiprobable', formas: ['equiprobable', 'equiprobables', 'igual de probables', 'igual de probable'], def: 'Que tiene la misma probabilidad que los demás resultados: ninguno sale más seguido.', simple: 'Que ninguno tiene ventaja.',
        ejemplos: ['Las 6 caras de un dado bien hecho.', 'Las bolillas de igual tamaño en una caja.', 'Los 36 pares de dos dados.'], ver: ['probabilidad'] },
  ];
  const espacio = {
    id: 'espacio', titulo: 'Casos igual de probables', pregunta: '¿Por qué con dos dados la suma 7 sale más que la suma 12?',
    temas: ['Experimento aleatorio y espacio muestral', 'Probabilidad clásica y frecuencial'], pieza: PZ,
    aprendizaje: 'Si los resultados son igual de probables, la probabilidad es casos a favor entre casos posibles, y queda entre 0 y 1.',
    actividad: 'Buscar en la tabla de dos dados cuántas casillas da cada suma.',
    lee: { tarjetas: [
      { titulo: 'Un juego de mesa', texto: 'En un juego de mesa se lanzan dos dados y la ficha avanza lo que suman. Antes de lanzar nadie sabe qué saldrá: es un experimento aleatorio. Aun así, unas sumas salen más seguido que otras, y eso se puede medir con un número.' },
      { titulo: 'Qué es un resultado', texto: 'Para medirlo, cada resultado que se cuenta tiene que ser igual de probable que los demás. Con dos dados, ese resultado no es la suma: es el par de caras, como 2 en el blanco y 5 en el negro. Todos los pares juntos forman el espacio muestral.' },
      { titulo: 'Una casilla por par', texto: 'Al jugar vas a ver una tabla. La fila dice lo que salió en el dado blanco y la columna, lo que salió en el negro. Cada casilla es un par. Elige una suma y cuenta cuántas casillas la dan.', pieza: PZ, dibujo: fig(dadosF((i, j) => i === 2 && j === 5, { arriba: [2, 5], texto: 'par' })) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Cada casilla es un par de caras, y todas son igual de probables. Elige una suma y mira qué casillas la dan.',
      mision: { texto: 'Encuentra una suma mayor que 7 que salga en 4 casillas.', logrado: v => v.s === 9, bien: 'Listo: la suma 9 sale con (3; 6), (4; 5), (5; 4) y (6; 3).', pista: 'Las sumas altas salen en menos casillas. Prueba una que no sea la más alta.' },
      voz: 'Las sumas del medio ocupan más casillas.',
      leyenda: [{ s: O('marcadas'), t: 'las casillas a favor' }, { s: I('36'), t: 'todas las casillas, igual de probables' }, { s: R('P'), t: 'la probabilidad: a favor entre todos' }],
      controles: [{ id: 's', etiqueta: 'Suma', color: 'c-o', min: 2, max: 12, paso: 1, inicio: 4, decimales: 0 }],
      dibujo: v => ({ datos: dadosF((i, j) => i + j === v.s), estado: {} }),
      lectura: v => [O(pl(conSuma(v.s), 'casilla', 'casillas')), ' de ', I(36), ` dan ${v.s}: `, R(`P = ${fr(conSuma(v.s), 36)}`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'La bolsa 1 tiene 3 fichas con estrella y 2 con luna. La bolsa 2 tiene 5 con estrella y 4 con luna. Sacas una ficha sin mirar. ¿De qué bolsa conviene sacarla para que salga estrella?',
      datos: ['Bolsa 1: 3 estrellas y 2 lunas.', 'Bolsa 2: 5 estrellas y 4 lunas.', 'Las fichas son del mismo tamaño.'],
      voz: '¿Cuenta cuántas estrellas hay, o qué parte del total son?',
      opciones: [
        { id: 'c', texto: 'De la bolsa 1', correcta: true },
        { id: 'mas', texto: 'De la bolsa 2', error: 'H-ABS', siFuera: 'Es cierto que la bolsa 2 tiene más estrellas. Pero también tiene más fichas en total, y lo que cuenta es qué parte del total son estrellas.' },
        { id: 'igual', texto: 'Da lo mismo', error: 'H-DIF', siFuera: 'Viste bien que en las dos hay una estrella más que lunas. Pero una ficha de más pesa distinto en 5 fichas que en 9.' },
        { id: 'suerte', texto: 'No se puede saber', error: 'E-AIS', siFuera: 'Es verdad que no se sabe qué ficha saldrá. Pero sí se puede saber en qué bolsa la estrella tiene más casos a favor por cada ficha.' },
      ],
      dibujo: fig({ escena: 'bolsas', bolsas: [bolsaF('Bolsa 1', 3, 2), bolsaF('Bolsa 2', 5, 4)] }),
      revelar: fig({ escenas: [{ escena: 'bolsas', bolsas: [bolsaF('Bolsa 1', 3, 2), bolsaF('Bolsa 2', 5, 4)] }, nota('3 de 5 contra 5 de 9')] }),
      coincide: 'Coincide: en la bolsa 1, 3 de cada 5 fichas son estrella; en la 2, solo 5 de cada 9.',
      noCoincide: 'Revisemos: en cada bolsa, ¿qué parte de todas las fichas son estrellas?',
    },
    mira: {
      haz: ['Mira la bolsa 2', 'Compara las dos bolsas'],
      pieza: PZ, voz: 'Se divide entre el total de cada bolsa.',
      datos: { escenas: [{ escena: 'bolsas', bolsas: [bolsaF('Bolsa 1', 3, 2), bolsaF('Bolsa 2', 5, 4)] }, nota('bolsa 1: 3/5', 'o', { desde: 1, hasta: 1, zona: 1 }), nota('bolsa 2: 5/9', 'i', { desde: 2, hasta: 2, zona: 1 }), nota('27/45 contra 25/45', 'f', { desde: 3, zona: 1 })] },
      pasos: [
        { estado: { corte: 1 }, texto: 'En la bolsa 1, cada ficha tiene la misma opción de salir. Hay 5 casos y 3 son estrella.', ecuacion: [...Pr('estrella'), ' = ', Fr(3, 5)] },
        { estado: { corte: 2 }, texto: 'En la bolsa 2 hay más estrellas, pero el total también crece: 9 casos y 5 son estrella.', ecuacion: [...Pr('estrella'), ' = ', Fr(5, 9)] },
        { estado: { corte: 3 }, texto: 'Para comparar, las dos fracciones se llevan al mismo denominador, 45. La bolsa 1 gana: 27 contra 25.', ecuacion: [Fr(3, 5), ' = ', Fr(27, 45), SEP, Fr(5, 9), ' = ', Fr(25, 45)] },
      ],
    },
    regla: {
      texto: 'Si todos los resultados de un experimento son igual de probables, la probabilidad de un evento A es la cantidad de resultados que lo cumplen entre la cantidad de resultados posibles. Por eso queda siempre entre 0 y 1. Si el experimento se repite muchas veces, la frecuencia relativa de A se acerca a ese número.',
      ecuacion: [...Pr(A), ' = ', { frac: [[O('n(A)')], [I('n(Ω)')]] }, SEP, '0 ≤ ', ...Pr(A), ' ≤ 1'],
      condicion: 'los resultados que se cuentan son igual de probables. Con dos dados son los 36 pares de caras, no las 11 sumas.',
      voz: 'A favor entre todos, si todos valen lo mismo.', dibujo: fig(dadosF((i, j) => i + j === 4)),
    },
    // Segunda lectura (24 dic 2026, texto completo en archive.org, micro_IA40706428_0175): UNFPA, «Recent Change in the Sex
    // Ratio at Birth in Viet Nam» (2010): «the biological standard, which is known to be 105»; normal, entre 104 y 106.
    // Our World in Data, «Gender Ratio» (página abierta el 23 dic 2026): la OMS toma unos 105 varones por cada 100 mujeres
    // como proporción esperada al nacer, entre 103 y 107. https://ourworldindata.org/gender-ratio
    mundo: {
      hecho: 'Nacen unos 105 varones por cada 100 mujeres',
      parrafos: ['Varón o mujer parecen dos resultados igual de probables, pero los registros de nacimientos de casi todos los países dicen otra cosa. La Organización Mundial de la Salud toma como proporción esperada unos 105 varones por cada 100 mujeres.',
        ['Es una probabilidad frecuencial: sale de contar muchísimos nacimientos, no de suponer mitad y mitad. De cada 205 bebés, unos 105 son varones:', { linea: [...Pr('varón'), ' ≈ ', Fr(O(105).t, I(205).t), ' ≈ ', R('0,51')] }, 'La diferencia es chica, pero se repite año tras año.']],
      pregunta: { texto: 'En una ciudad nacen 410 bebés en un mes, con esa proporción. ¿Cuántos varones se esperan, más o menos?', opciones: [
        { id: 'c', texto: '210 varones', correcta: true },
        { id: 'mitad', texto: '205 varones', error: 'E-EQUI', siFuera: 'Repartiste mitad y mitad: 410 ÷ 2 = 205. Pero varón y mujer no son igual de probables: de cada 205 bebés, unos 105 son varones.' },
        { id: 'tal', texto: '105 varones', error: 'H-TOT', siFuera: 'Usaste bien el 105, pero es de cada 205 bebés. Aquí nacen 410, el doble.' }],
        porque: '410 es el doble de 205, así que se esperan unos 2 · 105 = 210 varones.' },
      fuente: 'Our World in Data, «Gender Ratio», con datos de la OMS y de la ONU',
    },
    ejemplos: EJ1,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 3, c = caso1(r, t, 'resuelve');
        const sol = solucion1(c);
        return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: pasos('Piden una probabilidad: una fracción entre 0 y 1.', c.cuenta, c.frec ? 'El objeto no es parejo: no se puede suponer mitad y mitad. Se estima con la frecuencia relativa.' : 'Los casos que se cuentan son igual de probables. La probabilidad es a favor entre todos.',
            e1('Se divide y se simplifica.', sol.ecuacion), `El resultado, ${fr(c.k, c.n)}, está entre 0 y 1${c.k * 2 < c.n ? ': pasa menos de la mitad de las veces' : ': pasa más de la mitad de las veces'}.`), respuesta: [R(fr(c.k, c.n))] };
      },
    },
    // Tipos (semilla % 3): 0 dos dados · 1 bolsa de tres colores · 2 frecuencia de un objeto disparejo.
    ahoraTu: {
      pieza: PZ, voz: '¿Qué casos son igual de probables aquí?',
      generar(s) {
        const r = azar(s), t = s % 3;
        const { c, ops } = conOpciones(() => caso1(r, t, 'ahora'), c => opciones(fr(c.k, c.n), c.errores, objetivo(s)));
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: ops, solucion: solucion1(c) };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 2: o, y, no ----------
  // Objeto: las tarjetas de un salón de 30, con un peón (ajedrez, A) y una nota musical (danza, B). Cambia: cuántos van a
  // los dos talleres y qué se pide. · Permanece: 30 tarjetas, 12 de ajedrez y 10 de danza. · Progresa: las tarjetas que
  // quedan encendidas. · Se reserva: «A o B» (Predice). · Debe verse: quien va a los dos está una sola vez.
  const tarj = (n, a, b, c, o = {}) => Object.assign({ escena: 'tarjetas', columnas: n > 30 ? 8 : 6, grupos: { AB: c, A: a - c, B: b - c, '': n - a - b + c } }, o);
  const PEDIDO = { ajedrez: ['AB', 'A'], danza: ['AB', 'B'], 'los dos': ['AB'], ninguno: [''] };
  const enPedido = (v, z) => ({ AB: v.x, A: 12 - v.x, B: 10 - v.x, '': 8 + v.x }[z]);
  const cuantosPedido = v => PEDIDO[v.pedido].reduce((t, z) => t + enPedido(v, z), 0);
  // Para las Predice: solo los totales que da el enunciado, sin una tarjeta por alumno (contar tarjetas encendidas daría
  // la respuesta sin pensar en quién está dos veces ni en cuál es el total).
  const resumenSalon = (n, a, b, c) => ({ escena: 'resumen', titulo: `Salón de ${n} alumnos`, filas: [
    { ic: 'A', t: `ajedrez: ${a} en total`, c: 'o' }, { ic: 'B', t: `danza: ${b} en total`, c: 'i' }, { ic: 'AB', t: `los dos talleres: ${c}`, c: 'h' }] });
  const D_UNION = 'P(A o B) = P(A) + P(B) − P(A y B).';
  const D_NO = 'P(no A) = 1 − P(A).';

  comprobar('ejemplos de la idea 2', [[fr(10 + 4 - 2, 20), '3/5'], [fr(5, 6), '5/6'], [fr(5 + 3, 12), '2/3'], [fr(3, 25), '3/25'], [fr(30 - 18, 30), '2/5'],
    [fr(cuenta((i, j) => (i + j) % 2 === 0 || i === j), 36), '1/2'], [Math.round((0.5 + 0.4 - 0.2) * 10) / 10, 0.7], [fr(36 - 25, 36), '11/36'], [fr(18 + 13, 50), '31/50'], [fr(3 + 1, 6), '2/3'],
    [fr(20 + 15 - 5, 60), '1/2'], [fr(35, 60), '7/12'], [fr(25, 60), '5/12'], [fr(120 - (70 + 45 - 20), 120), '5/24'], [fr(25, 95), '5/19'], [fr(16 - 1, 16), '15/16'],
    [fr(cuenta((i, j) => i + j === 7 || i === j), 36), '1/3'], [Math.round((0.5 + 0.45 - 0.7) * 100) / 100, 0.25]]);
  const EJ2 = [
    ejemplo({ nivel: 1, titulo: 'Par o múltiplo de 5', enunciado: 'Se elige al azar un número del 1 al 20. ¿Cuál es la probabilidad de que sea par o múltiplo de 5?', datos: [D_UNION],
      solucion: [e1('Pares hay 10 y múltiplos de 5 hay 4. El 10 y el 20 están en las dos listas: se cuentan una vez.', ['10 + 4 − 2 = 12', SEP, '12/20 = ', R('3/5')])], respuesta: [R('3/5')] }),
    ejemplo({ nivel: 1, titulo: 'Que no salga 6', enunciado: 'Se lanza un dado común. ¿Cuál es la probabilidad de que no salga 6?', datos: [D_DADO, D_NO],
      solucion: [e1('Salir 6 tiene 1 caso de 6. «No sale 6» es todo lo demás.', ['1 − 1/6 = ', R('5/6')])], respuesta: [R('5/6')] }),
    ejemplo({ nivel: 1, titulo: 'Roja o azul', enunciado: 'Una bolsa tiene 5 fichas rojas, 3 azules y 4 verdes. Se saca una sin mirar. ¿Cuál es la probabilidad de que sea roja o azul?', datos: [D_LAP],
      solucion: [e1('Una ficha no puede ser roja y azul a la vez: los eventos son excluyentes y se suman.', ['5/12 + 3/12 = 8/12 = ', R('2/3')])], respuesta: [R('2/3')] }),
    ejemplo({ nivel: 1, titulo: 'Los dos idiomas', enunciado: 'En un grupo de 25 personas, 10 hablan inglés, 8 hablan quechua y 3 hablan los dos. Se elige una al azar. ¿Cuál es la probabilidad de que hable los dos idiomas?', datos: [D_LAP],
      solucion: [e1('«Los dos» son solo los que están en la parte común: 3 de 25.', [...Pr(A, ' y ', B), ' = ', R('3/25')])], respuesta: [R('3/25')] }),
    ejemplo({ nivel: 1, titulo: 'Sin taller', enunciado: 'De 30 alumnos, 18 van a algún taller. Se elige uno al azar. ¿Cuál es la probabilidad de que no vaya a ninguno?', datos: [D_NO],
      solucion: [e1('No van a ninguno los que faltan: 30 − 18 = 12.', ['12/30 = ', R('2/5')])], respuesta: [R('2/5')] }),
    ejemplo({ nivel: 2, titulo: 'Suma par o doble', enunciado: 'Se lanzan dos dados. A: la suma es par. B: sale un doble, como (3; 3). ¿Cuál es la probabilidad de A o B?', datos: [D_DADOS, D_UNION],
      solucion: [e1('La suma es par en 18 pares. Los 6 dobles ya están entre ellos: un doble siempre suma par.', [...Pr(A, ' o ', B), ' = 18/36 + 6/36 − 6/36 = ', R('1/2')])], respuesta: [R('1/2')] }),
    ejemplo({ nivel: 2, titulo: 'Con la fórmula', enunciado: 'Para dos eventos se sabe que P(A) = 0,5; P(B) = 0,4 y P(A y B) = 0,2. ¿Cuánto vale P(A o B)?', datos: [D_UNION],
      solucion: [e1('Lo común se resta una vez.', ['0,5 + 0,4 − 0,2 = ', R('0,7')])], respuesta: [R('0,7')] }),
    ejemplo({ nivel: 2, titulo: 'Al menos un 6', enunciado: 'Se lanzan dos dados. ¿Cuál es la probabilidad de que salga al menos un 6?', datos: [D_DADOS, D_NO],
      solucion: [e1('Lo contrario de «al menos un 6» es «ningún 6»: cada dado tiene 5 caras sin 6.', ['5 · 5 = 25']), e1('Se quita del total.', ['1 − 25/36 = ', R('11/36')])], respuesta: [R('11/36')] }),
    ejemplo({ nivel: 2, titulo: 'Solo una de las dos', enunciado: 'De 50 postulantes, 30 estudian física, 25 química y 12 las dos. Se elige uno al azar. ¿Cuál es la probabilidad de que estudie solo uno de los dos cursos?', datos: [D_LAP],
      solucion: [e1('Solo física: 30 − 12 = 18. Solo química: 25 − 12 = 13.', ['18 + 13 = 31', SEP, '', R('31/50')])], respuesta: [R('31/50')] }),
    ejemplo({ nivel: 2, titulo: 'Par o uno', enunciado: 'Se lanza un dado. A: sale par. B: sale 1. ¿Son excluyentes? ¿Cuál es la probabilidad de A o B?', datos: [D_DADO, D_UNION],
      solucion: [e1('Ningún número es par y 1 a la vez: son excluyentes y no hay nada común que restar.', ['3/6 + 1/6 = 4/6 = ', R('2/3')])], respuesta: ['Sí; ', R('2/3')] }),
    // Nivel 3. Letras de la correcta: B, C, A, E, D.
    ejemplo({ nivel: 3, titulo: 'Múltiplo de 3 o de 4', enunciado: 'Se elige al azar un número del 1 al 60. ¿Cuál es la probabilidad de que sea múltiplo de 3 o de 4?', datos: [D_UNION],
      alternativas: ['7/12', '1/2', '1/12', '5/12', '1/3'], correcta: '1/2', errores: { '7/12': 'H-DUP', '1/12': 'H-Y', '5/12': 'H-OEX', '1/3': 'H-PARC' },
      solucion: [e1('Múltiplos de 3: 20. De 4: 15. De los dos, que son los de 12: 5.'), e1('Los comunes se restan una vez.', ['20 + 15 − 5 = 30', SEP, '30/60 = ', R('1/2')])],
      explica: '7/12 no resta los 5 comunes: 35 de 60; 1/12 cuenta solo los comunes; 5/12 deja fuera a los comunes, y 1/3 cuenta solo los múltiplos de 3.', respuesta: [R('1/2')] }),
    ejemplo({ nivel: 3, titulo: 'Ninguna cocina', enunciado: 'De 120 familias, 70 tienen cocina a gas, 45 tienen cocina eléctrica y 20 tienen las dos. Se elige una al azar. ¿Cuál es la probabilidad de que no tenga ninguna de las dos?', datos: [D_UNION, D_NO],
      alternativas: ['1/24', '5/19', '5/24', '19/24', '1/6'], correcta: '5/24', errores: { '1/24': 'H-DUP', '5/19': 'H-TOT', '19/24': 'H-COMP', '1/6': 'H-Y' },
      solucion: [e1('Tienen alguna: 70 + 45 − 20 = 95 familias.'), e1('No tienen ninguna las demás.', ['120 − 95 = 25', SEP, '25/120 = ', R('5/24')])],
      explica: '1/24 no resta las 20 comunes: le quedan 5; 5/19 divide entre las 95 que tienen alguna; 19/24 es la de tener alguna, y 1/6 cuenta las que tienen las dos.', respuesta: [R('5/24')] }),
    ejemplo({ nivel: 3, titulo: 'Al menos una cara', enunciado: 'Se lanzan cuatro monedas distintas. ¿Cuál es la probabilidad de obtener al menos una cara?', datos: [D_NO, 'Cada moneda cae cara o sello, igual de probables.'],
      alternativas: ['15/16', '1/16', '1/2', '1/4', '3/4'], correcta: '15/16', errores: { '1/16': 'H-COMP', '1/2': 'E-EQUI', '1/4': 'H-UNICA', '3/4': 'H-COMP' },
      solucion: [e1('Hay 2 · 2 · 2 · 2 = 16 resultados. Lo contrario de «al menos una cara» es «cuatro sellos»: 1 solo.'), e1('Se quita del total.', ['1 − 1/16 = ', R('15/16')])],
      explica: '1/16 es la de cuatro sellos; 1/2 piensa en cara o sello; 1/4 cuenta exactamente una cara, y 3/4 toma 1/4 como la de no tener caras.', respuesta: [R('15/16')] }),
    ejemplo({ nivel: 3, titulo: 'Suma 7 o doble', enunciado: 'Se lanzan dos dados. ¿Cuál es la probabilidad de que sumen 7 o salga un doble?', datos: [D_DADOS, D_UNION],
      alternativas: ['1/6', '11/36', '1/36', '2/3', '1/3'], correcta: '1/3', errores: { '1/6': 'H-PARC', '11/36': 'H-COMUN', '1/36': 'E-EXC', '2/3': 'H-COMP' },
      solucion: [e1('Suman 7 seis pares: (1; 6), (2; 5), …, (6; 1). Hay seis dobles: (1; 1), …, (6; 6).'), e1('Un doble suma par: nunca da 7. Son excluyentes y se suman.', ['6/36 + 6/36 = 12/36 = ', R('1/3')])],
      explica: '1/6 cuenta un solo evento; 11/36 resta un común que no existe; 1/36 multiplica 1/6 · 1/6 como si se pidieran los dos, y 2/3 es la de que no pase ninguno.', respuesta: [R('1/3')] }),
    ejemplo({ nivel: 3, titulo: 'Lo común con la fórmula', enunciado: 'Para dos eventos se sabe que P(A) = 0,5; P(B) = 0,45 y P(A o B) = 0,7. ¿Cuánto vale P(A y B)?', datos: [D_UNION],
      alternativas: ['0,2', '0,95', '0,3', '0,25', '0,225'], correcta: '0,25', errores: { '0,2': 'H-PARC', '0,95': 'H-DUP', '0,3': 'H-COMP', '0,225': 'E-EXC' },
      solucion: [e1('La fórmula de «o»: P(A o B) = P(A) + P(B) − P(A y B).', ['0,7 = 0,5 + 0,45 − P(A y B)']), e1('Se despeja lo común.', ['0,5 + 0,45 − 0,7 = ', R('0,25')])],
      explica: '0,2 resta 0,7 − 0,5 y olvida B; 0,95 es la suma de las dos; 0,3 es la de no A ni B, y 0,225 multiplica 0,5 · 0,45 como si fueran independientes.', respuesta: [R('0,25')] }),
  ];

  const ENCUESTA = {
    ahora: [['un salón', 'alumnos', 'van a ajedrez', 'van a danza', 'van a los dos talleres', 'vaya a ajedrez o a danza', 'no vaya a ningún taller'],
      ['un club', 'socios', 'nadan', 'juegan fútbol', 'hacen las dos cosas', 'nade o juegue fútbol', 'no haga ninguna de las dos'],
      ['una academia', 'postulantes', 'llevan Física', 'llevan Química', 'llevan los dos cursos', 'lleve Física o Química', 'no lleve ninguno de los dos']],
    resuelve: [['un barrio', 'familias', 'tienen perro', 'tienen gato', 'tienen los dos', 'tenga perro o gato', 'no tenga ninguno'],
      ['una oficina', 'personas', 'toman café', 'toman té', 'toman los dos', 'tome café o té', 'no tome ninguno']],
  };
  function caso2(r, t, lista) {
    if (t === 2) {
      const N = r.de(lista === 'ahora' ? [30, 40, 50, 60] : [36, 48, 72]), [p, q] = r.de([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 7]]);
      const a = Math.floor(N / p), b = Math.floor(N / q), m = p * q / mcd(p, q), c = Math.floor(N / m), k = a + b - c;
      return { pregunta: `Se elige al azar un número del 1 al ${N}. ¿Cuál es la probabilidad de que sea múltiplo de ${p} o de ${q}?`, datos: [D_UNION, `A: es múltiplo de ${p}. B: es múltiplo de ${q}.`], k, n: N,
        cuenta: [`Múltiplos de ${p}: `, O(a), `. De ${q}: `, I(b), `. De los dos (los de ${m}): `, H(c), '.'], suma: [`${a} + ${b} − ${c} = ${k}`],
        errores: [
          { id: 'dup', error: 'H-DUP', texto: fr(a + b, N), siFuera: v => `Sumaste ${a} + ${b} = ${a + b}, y eso da ${v}. Pero los ${c} múltiplos de ${m} quedaron contados dos veces.` },
          { id: 'y', error: 'H-Y', texto: fr(c, N), siFuera: v => `Los múltiplos de ${m} cumplen las dos cosas, y ${c}/${N} = ${v}. Pero «o» pide al menos una: valen también los de una sola.` },
          { id: 'oex', error: 'H-OEX', texto: fr(a + b - 2 * c, N), siFuera: v => `Contaste bien los que son múltiplo de uno solo. Pero «o» también incluye a los ${c} que son de los dos.` },
          { id: 'parc', error: 'H-PARC', texto: fr(a, N), siFuera: v => `Contaste bien los ${a} múltiplos de ${p}. Faltan los de ${q} que no son de ${p}.` },
          { id: 'comp', error: 'H-COMP', texto: fr(N - k, N), siFuera: v => `Contaste bien los ${k} que cumplen, pero ${v} es la parte que no es múltiplo de ninguno.` },
          { id: 'parcq', error: 'H-PARC', texto: fr(b, N), siFuera: v => `Contaste bien los ${b} múltiplos de ${q}. Faltan los de ${p} que no son de ${q}.` },
        ] };
    }
    const [lug, gente, ea, eb, ed, pideO, pideNo] = r.de(ENCUESTA[lista]), N = r.de([30, 40, 50, 60]), a = r.ent(Math.round(N * 0.3), Math.round(N * 0.5)), b = r.ent(Math.round(N * 0.2), Math.round(N * 0.4)), c = r.ent(2, Math.min(a, b) - 2), u = a + b - c;
    const base = `En ${lug} de ${N} ${gente}, ${a} ${ea}, ${b} ${eb} y ${c} ${ed}.`;
    const cuenta = [`Al menos uno: `, O(a), ' + ', I(b), ' − ', H(c), ` = ${u}.`];
    if (t === 0) return { pregunta: `${base} Se elige uno al azar. ¿Cuál es la probabilidad de que ${pideO}?`, datos: [D_UNION, `A: ${ea}. B: ${eb}.`], dibujo: lug === 'un salón' ? fig(resumenSalon(N, a, b, c)) : undefined, k: u, n: N, cuenta, suma: [`${a} + ${b} − ${c} = ${u}`],
      errores: [
        { id: 'dup', error: 'H-DUP', texto: a + b <= N ? fr(a + b, N) : null, siFuera: v => `Sumaste ${a} + ${b} = ${a + b}, y eso da ${v}. Pero los ${c} que ${ed} quedaron contados dos veces.` },
        { id: 'y', error: 'H-Y', texto: fr(c, N), siFuera: v => `Los ${c} que ${ed} sí cumplen. Pero «o» pide al menos uno: también valen los que hacen una sola cosa.` },
        { id: 'oex', error: 'H-OEX', texto: fr(u - c, N), siFuera: v => `Contaste bien a los que hacen una sola cosa. Pero «o» también incluye a los ${c} que ${ed}.` },
        { id: 'comp', error: 'H-COMP', texto: fr(N - u, N), siFuera: v => `Contaste bien a los que hacen al menos una cosa, pero ${v} es la parte que no hace ninguna.` },
        { id: 'noy', error: 'H-Y', texto: fr(N - c, N), siFuera: v => `Quitaste del total solo a los ${c} que ${ed}, y eso da ${v}. Pero los que no hacen ninguna de las dos tampoco cuentan.` },
        { id: 'parc', error: 'H-PARC', texto: fr(a, N), siFuera: v => `Contaste solo a los ${a} que ${ea}. Faltan los que solo ${eb}.` },
      ] };
    return { pregunta: `${base} Se elige uno al azar. ¿Cuál es la probabilidad de que ${pideNo}?`, datos: [D_UNION, D_NO, `A: ${ea}. B: ${eb}.`], dibujo: lug === 'un salón' ? fig(resumenSalon(N, a, b, c)) : undefined, k: N - u, n: N, cuenta, suma: [`${a} + ${b} − ${c} = ${u}`, SEP, `${N} − ${u} = ${N - u}`],
      errores: [
        { id: 'dup', error: 'H-DUP', texto: a + b <= N ? fr(N - a - b, N) : null, siFuera: v => `Restaste ${a} y ${b} del total, y eso da ${v}. Pero los ${c} que ${ed} se restaron dos veces.` },
        { id: 'comp', error: 'H-COMP', texto: fr(u, N), siFuera: v => `Contaste bien a los que hacen al menos una cosa, pero ${v} es justo lo contrario de lo pedido.` },
        { id: 'y', error: 'H-Y', texto: fr(N - c, N), siFuera: v => `Quitaste solo a los ${c} que ${ed}, y eso da ${v}. También hay que quitar a los que hacen una sola cosa.` },
        { id: 'parc', error: 'H-PARC', texto: fr(N - a, N), siFuera: v => `Quitaste a los ${a} que ${ea}, y eso da ${v}. Faltan los que solo ${eb}.` },
        { id: 'oex', error: 'H-OEX', texto: fr(N - (u - c), N), siFuera: v => `Quitaste solo a los que hacen una sola cosa, y eso da ${v}. También hay que quitar a los ${c} que ${ed}.` },
      ] };
  }
  const solucion2 = c => ({ texto: 'Se cuentan los casos sin repetir a los comunes y se dividen entre el total.', ecuacion: [...c.suma, SEP, O(c.k), '/', I(c.n), ' = ', R(fr(c.k, c.n))] });

  const G2 = [
    { termino: 'eventos excluyentes', formas: ['eventos excluyentes', 'excluyentes', 'excluyente'], def: 'Dos eventos que no pueden pasar a la vez: no comparten ningún resultado.', simple: 'Si pasa uno, el otro ya no.',
      ejemplos: ['Con un dado, «sale 1» y «sale par».', 'Una ficha roja y una ficha azul, si se saca una sola.', 'Aprobar y desaprobar el mismo examen.'], ver: ['evento'] },
    { termino: 'evento contrario', simbolo: 'A′', formas: ['evento contrario', 'contrario', 'no A'], def: 'El que pasa justo cuando A no pasa; sus probabilidades suman 1.', simple: 'Todo lo que no es A.',
      ejemplos: ['Lo contrario de «sale 6» es «sale de 1 a 5».', 'Lo contrario de «al menos una cara» es «todos sellos».', 'Si P(A) = 0,3, la del contrario es 0,7.'], ver: ['evento'] },
  ];
  const union = {
    id: 'union', titulo: 'O, y, no', pregunta: '¿Cuántos alumnos cuentan cuando se pide ajedrez o danza?',
    temas: ['Eventos y álgebra de eventos'], pieza: PZ,
    aprendizaje: 'Para «A o B» se juntan los casos de los dos sin repetir los comunes; para «no A», se quita A del total.',
    actividad: 'Elegir tarjetas de un salón según sus talleres y contarlas.',
    lee: { tarjetas: [
      { titulo: 'Los talleres del salón', texto: 'En un salón de 30 alumnos hay dos talleres: ajedrez y danza. Algunos van a los dos y otros a ninguno. La profesora escribe el nombre de cada alumno en una tarjeta, las mezcla y saca una sin mirar.' },
      { titulo: 'Y, o, no', texto: 'Con dos eventos se arman otros. «A y B» pasa si se cumplen los dos. «A o B» pasa si se cumple al menos uno, y eso incluye a quien cumple los dos. «No A» pasa si A no se cumple. Cada pedido enciende tarjetas distintas.' },
      { titulo: 'Las tarjetas', texto: 'Al jugar vas a ver las 30 tarjetas. El peón marca a los de ajedrez y la nota musical, a los de danza. Elige un pedido y mira cuántas tarjetas quedan encendidas.', pieza: PZ, dibujo: fig(tarj(30, 12, 10, 3)) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Una tarjeta por alumno: 12 van a ajedrez y 10 a danza. Cambia cuántos van a los dos y elige un pedido.',
      mision: { texto: 'Consigue que «ninguno» tenga probabilidad 1/2.', logrado: v => v.pedido === 'ninguno' && cuantosPedido(v) === 15, bien: 'Listo: con 7 alumnos en los dos talleres, 15 de 30 no van a ninguno.', pista: 'Cuantos más alumnos van a los dos talleres, menos alumnos distintos ocupan los talleres.' },
      voz: 'Quien va a los dos tiene una sola tarjeta.',
      leyenda: [{ s: O('peón'), t: 'va a ajedrez' }, { s: I('nota'), t: 'va a danza' }, { s: R('P'), t: 'tarjetas encendidas entre 30' }],
      controles: [
        { id: 'pedido', etiqueta: 'Pedido', opciones: Object.keys(PEDIDO).map(k => ({ valor: k, texto: k })) },
        { id: 'x', etiqueta: 'En los dos', color: 'c-h', min: 1, max: 8, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: tarj(30, 12, 10, v.x, { ver: PEDIDO[v.pedido] }), estado: {} }),
      lectura: v => [`«${v.pedido}»: `, O(pl(cuantosPedido(v), 'tarjeta', 'tarjetas')), ' de ', I(30), ', ', R(`P = ${fr(cuantosPedido(v), 30)}`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'En otro salón de 40 alumnos, 18 van a ajedrez, 15 van a danza y 6 van a los dos talleres. Se saca una tarjeta sin mirar. ¿Cuál es la probabilidad de que el alumno vaya a ajedrez o danza?',
      datos: ['40 alumnos: 18 en ajedrez, 15 en danza, 6 en los dos.'],
      voz: '¿Cuántos alumnos distintos van a algún taller?',
      opciones: [
        { id: 'c', texto: '27/40', correcta: true },
        { id: 'dup', texto: '33/40', error: 'H-DUP', siFuera: 'Sumaste 18 + 15 = 33, y eso da 33/40. Pero los 6 que van a los dos talleres quedaron contados dos veces.' },
        { id: 'oex', texto: '21/40', error: 'H-OEX', siFuera: 'Contaste bien a los de un solo taller: 21 de 40, o 21/40. Pero «o» también incluye a los 6 que van a los dos.' },
        { id: 'y', texto: '3/20', error: 'H-Y', siFuera: 'Los 6 de los dos talleres sí cumplen. Pero «o» pide al menos uno: también valen los de un solo taller.' },
      ],
      dibujo: fig(resumenSalon(40, 18, 15, 6)),
      revelar: fig({ escenas: [tarj(40, 18, 15, 6, { ver: ['AB', 'A', 'B'], marca: ['AB'] }), nota('18 + 15 − 6 de 40')] }),
      coincide: 'Coincide: 18 + 15 cuenta dos veces a los 6 de los dos talleres; quedan 27 alumnos distintos.',
      noCoincide: 'Revisemos: los 6 de los dos talleres, ¿cuántas tarjetas tienen?',
    },
    mira: {
      haz: ['Enciende los de danza', 'Quita los repetidos'],
      pieza: PZ, voz: 'Cada alumno se cuenta una sola vez.',
      datos: { escenas: [tarj(40, 18, 15, 6, { ver: ['AB', 'A'], hasta: 1 }), tarj(40, 18, 15, 6, { ver: ['AB', 'A', 'B'], desde: 2, hasta: 2, zona: 0 }), tarj(40, 18, 15, 6, { ver: ['AB', 'A', 'B'], marca: ['AB'], desde: 3, zona: 0 })] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Primero se encienden los de ajedrez: 18 tarjetas, con su peón.', ecuacion: [O(18), ' de ', I(40)] },
        { estado: { corte: 2 }, texto: 'Después, los de danza. Las 6 tarjetas con peón y nota ya estaban encendidas: no aparecen de nuevo.', ecuacion: [O(18), ' + ', I(15), ', pero ', H(6), ' ya estaban'] },
        { estado: { corte: 3 }, texto: 'Por eso los 6 comunes se restan una vez. Quedan 27 alumnos distintos de 40.', ecuacion: [Fr(O(18).t, 40), ' + ', Fr(I(15).t, 40), ' − ', Fr(H(6).t, 40), ' = ', R('27/40')] },
      ],
    },
    regla: {
      texto: 'Para «A o B» se juntan los casos de A y los de B, y los comunes se quitan una vez, porque se contaron dos veces. Si A y B no tienen nada en común, son excluyentes y basta sumar. Para «no A» se cuentan los que faltan: P(no A) = 1 − P(A).',
      // «A o B» con espacios duros: a 390 px la fórmula se parte después de un signo, nunca dentro del paréntesis.
      ecuacion: ['P(', A, '\u00a0o\u00a0', B, ') = P(', A, ') + P(', B, ') − P(', H('A\u00a0y\u00a0B'), ')'],
      condicion: '«A o B» incluye a quien cumple los dos. Si se pide solo uno de los dos, los comunes no van.',
      voz: 'O: se junta sin repetir. No: lo que falta.', dibujo: fig(tarj(30, 12, 10, 3, { ver: ['AB', 'A', 'B'], marca: ['AB'] })),
    },
    // INEI, «Perú: Perfil Sociodemográfico. Censos Nacionales 2017», capítulo de idioma: de la población de 5 años o más,
    // 82,6 % aprendió a hablar en castellano, 13,9 % en quechua y 1,7 % en aimara. Cotejado por el auditor el 23 dic 2026
    // con las notas de prensa del INEI en censo2017.inei.gob.pe, que dan las tres cifras con sus personas (22 209 686;
    // 3 735 682; 444 389). El 17,4 % restante junta las otras lenguas con «no sabe / no responde»: por eso la pregunta dice
    // «no declaró el castellano» y no «otra lengua» (segunda auditoría, 24 dic). https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1539/libro.pdf
    mundo: {
      hecho: 'En el Perú, el 13,9 % aprendió a hablar en quechua',
      parrafos: ['El censo de 2017 preguntó a cada persona de 5 años o más en qué idioma aprendió a hablar. Cada persona da una sola respuesta, así que dos lenguas maternas distintas son eventos excluyentes.',
        ['Por eso, para «quechua o aimara» basta sumar, sin restar nada común:', { linea: ['0,139 + 0,017 = ', R('0,156')] }, 'Si se elige al azar a una persona de 5 años o más, esa es la probabilidad de que su lengua materna sea una de las dos.']],
      pregunta: { texto: 'El 82,6 % aprendió a hablar en castellano. ¿Qué parte no declaró el castellano como su lengua materna?', opciones: [
        { id: 'c', texto: '17,4 %', correcta: true },
        { id: 'parc', texto: '15,6 %', error: 'H-PARC', siFuera: 'Sumaste 13,9 + 1,7 = 15,6. Pero también cuentan otras lenguas, como el asháninka, y quienes no declararon ninguna.' },
        { id: 'comp', texto: '82,6 %', error: 'H-COMP', siFuera: 'Ese es el castellano. Lo pedido es lo contrario: los que no lo declararon como su lengua materna.' }],
        porque: 'Cada persona da una sola respuesta: lo contrario de «castellano» es 100 % − 82,6 % = 17,4 %. Ahí entran las otras lenguas y quienes no declararon.' },
      fuente: 'INEI, «Perú: Perfil Sociodemográfico», Censos Nacionales 2017',
    },
    ejemplos: EJ2,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 3, c = caso2(r, t, 'resuelve');
        return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: pasos(t === 1 ? 'Piden la probabilidad de no estar en ningún grupo: lo contrario de «al menos uno».' : 'Piden la probabilidad de «o»: al menos una de las dos cosas.', c.cuenta, 'Los que están en los dos grupos se sumaron dos veces: se restan una vez. Después, a favor entre el total.',
            e1('Se cuenta y se divide.', solucion2(c).ecuacion), `${fr(c.k, c.n)} está entre 0 y 1, y ${t === 1 ? 'con la de «al menos uno» suma 1' : 'no pasa de la suma de las dos probabilidades'}.`), respuesta: [R(fr(c.k, c.n))] };
      },
    },
    // Tipos (semilla % 3): 0 «o» en un grupo de personas · 1 «ninguno» · 2 múltiplos de dos números.
    ahoraTu: {
      pieza: PZ, voz: '¿Quiénes cumplen, y quién está dos veces?',
      generar(s) {
        const r = azar(s), t = s % 3;
        const { c, ops } = conOpciones(() => caso2(r, t, 'ahora'), c => opciones(fr(c.k, c.n), c.errores, objetivo(s)));
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: ops, solucion: solucion2(c) };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 3: saber algo achica el total ----------
  // Objeto: las mismas tarjetas del salón. Cambia: cuántos van a los dos talleres y lo que te dicen del alumno. ·
  // Permanece: se pregunta por ajedrez. · Progresa: las tarjetas que siguen siendo posibles. · Se reserva: la pregunta
  // al revés, «es de ajedrez; ¿va a danza?» (Predice). · Debe verse: lo que se sabe se vuelve el total.
  const DICEN = { nada: ['AB', 'A', 'B', ''], 'va a danza': ['AB', 'B'], 'no va a danza': ['A', ''] };
  const condLab = v => { const z = DICEN[v.dicen], tot = z.reduce((t, w) => t + enPedido(v, w), 0), k = z.filter(w => w.includes('A')).reduce((t, w) => t + enPedido(v, w), 0); return { k, tot }; };
  const D_COND = 'P(A | B) = n(A y B) / n(B): se cuenta solo dentro de B.';

  comprobar('ejemplos de la idea 3', [[fr(2, 3), '2/3'], [fr(8, 14), '4/7'], [fr(1, 6), '1/6'], [fr(12 - 2, 20), '1/2'], [Math.round(0.12 / 0.4 * 10) / 10, 0.3],
    [fr(3, 6), '1/2'], [fr(12, 50), '6/25'], [fr(12, 20), '3/5'], [fr(cuenta((i, j) => (i === 3 || j === 3) && i + j === 7), cuenta((i, j) => i === 3 || j === 3)), '2/11'], [fr(1, 3), '1/3'], [fr(3, 10), '3/10'],
    [fr(2, 7), '2/7'], [fr(15, 60), '1/4'], [fr(cuenta((i, j) => Math.max(i, j) === 4 && i + j >= 7), cuenta((i, j) => Math.max(i, j) === 4)), '3/7'], [Math.round(0.24 / 0.6 * 100) / 100, 0.4], [fr(3, 5), '3/5']]);
  const EJ3 = [
    ejemplo({ nivel: 1, titulo: 'Par y mayor que 3', enunciado: 'Se lanza un dado y te dicen que salió par. ¿Cuál es la probabilidad de que sea mayor que 3?', datos: [D_DADO, D_COND],
      solucion: [e1('Ya se sabe que salió 2, 4 o 6: ese es el nuevo total. Entre ellos, son mayores que 3 el 4 y el 6.', [...Pr(O('mayor que 3'), ' | ', I('par')), ' = ', R('2/3')])], respuesta: [R('2/3')] }),
    ejemplo({ nivel: 1, titulo: 'Con lentes', enunciado: 'En un aula hay 22 mujeres y 18 varones. Usan lentes 8 mujeres y 6 varones. Se elige al azar a alguien que usa lentes. ¿Cuál es la probabilidad de que sea mujer?', datos: [D_COND],
      solucion: [e1('El total ahora son los que usan lentes: 8 + 6 = 14. De ellos, 8 son mujeres.', ['8/14 = ', R('4/7')])], respuesta: [R('4/7')] }),
    ejemplo({ nivel: 1, titulo: 'El blanco salió 3', enunciado: 'Se lanzan dos dados y se ve que el blanco salió 3. ¿Cuál es la probabilidad de que la suma sea 8?', datos: [D_DADOS, D_COND, 'En la tabla, la fila es el dado blanco y la columna, el negro.'], figura: fig(dadosF((i, j) => i === 3, { texto: 'nada', c: 'i' })),
      solucion: [e1('Solo queda la fila del 3: 6 pares. Suma 8 solo el (3; 5).', ['1/6'])], respuesta: [R('1/6')] }),
    ejemplo({ nivel: 1, titulo: 'No va a danza', enunciado: 'En un salón de 30 alumnos, 12 van a ajedrez, 10 a danza y 2 a los dos. Se elige a un alumno que no va a danza. ¿Cuál es la probabilidad de que vaya a ajedrez?', datos: [D_COND], figura: fig(resumenSalon(30, 12, 10, 2)),
      solucion: [e1('No van a danza 30 − 10 = 20 alumnos. Entre ellos, van a ajedrez 12 − 2 = 10.', ['10/20 = ', R('1/2')])], respuesta: [R('1/2')] }),
    ejemplo({ nivel: 1, titulo: 'Con la fórmula', enunciado: 'Se sabe que P(A y B) = 0,12 y P(B) = 0,4. ¿Cuánto vale P(A | B)?', datos: [D_COND, 'También: P(A | B) = P(A y B) / P(B).'],
      solucion: [e1('Se divide lo común entre la probabilidad de lo que se sabe.', ['0,12 ÷ 0,4 = ', R('0,3')])], respuesta: [R('0,3')] }),
    ejemplo({ nivel: 2, titulo: 'Salió un doble', enunciado: 'Se lanzan dos dados y te dicen que salió un doble. ¿Cuál es la probabilidad de que la suma sea 8 o más?', datos: [D_DADOS, D_COND],
      solucion: [e1('Los dobles son 6 pares: el nuevo total. Suman 8 o más (4; 4), (5; 5) y (6; 6).', ['3/6 = ', R('1/2')])], respuesta: [R('1/2')] }),
    ejemplo({ nivel: 2, titulo: 'Al revés no es igual', enunciado: 'En un grupo de 100 personas, 50 son mujeres, 20 usan lentes y 12 son mujeres con lentes. Calcula P(lentes | mujer) y P(mujer | lentes).', datos: [D_COND],
      solucion: [e1('Sabiendo que es mujer, el total son las 50 mujeres.', ['12/50 = ', R('6/25')]), e1('Sabiendo que usa lentes, el total son los 20 con lentes.', ['12/20 = ', R('3/5')]), e1('Lo común es el mismo, 12; cambia el total.')], respuesta: [R('6/25'), ' y ', R('3/5')] }),
    ejemplo({ nivel: 2, titulo: 'Salió algún 3', enunciado: 'Se lanzan dos dados y te dicen que al menos uno salió 3. ¿Cuál es la probabilidad de que sumen 7?', datos: [D_DADOS, D_COND], figura: fig(dadosF((i, j) => i === 3 || j === 3, { texto: 'nada', c: 'i' })),
      solucion: [e1('Con algún 3 hay 6 + 6 − 1 = 11 pares: el (3; 3) se cuenta una vez.'), e1('Suman 7 el (3; 4) y el (4; 3).', ['2/11'])], respuesta: [R('2/11')] }),
    ejemplo({ nivel: 2, titulo: 'Al menos una cara', enunciado: 'Se lanzan dos monedas y te dicen que salió al menos una cara. ¿Cuál es la probabilidad de que salgan dos caras?', datos: [D_COND, 'Cada moneda cae cara o sello, igual de probables.'],
      solucion: [e1('De CC, CS, SC y SS queda fuera SS. El nuevo total es 3, y solo CC tiene dos caras.', [R('1/3')])], respuesta: [R('1/3')] }),
    ejemplo({ nivel: 2, titulo: 'Par y múltiplo de 3', enunciado: 'Se saca una tarjeta de un grupo numerado del 1 al 20 y te dicen que es par. ¿Cuál es la probabilidad de que sea múltiplo de 3?', datos: [D_COND],
      solucion: [e1('Pares hay 10. Entre ellos, son múltiplos de 3 el 6, el 12 y el 18.', ['3/10'])], respuesta: [R('3/10')] }),
    // Nivel 3. Letras de la correcta: D, C, A, E, B.
    ejemplo({ nivel: 3, titulo: 'Múltiplo de 4', enunciado: 'Se elige un número del 1 al 30 y te dicen que es múltiplo de 4. ¿Cuál es la probabilidad de que también sea múltiplo de 6?', datos: [D_COND],
      alternativas: ['1/15', '2/5', '1/6', '2/7', '1/7'], correcta: '2/7', errores: { '1/15': 'E-CON', '2/5': 'E-INV', '1/6': 'H-SINC', '1/7': 'H-PARC' },
      solucion: [e1('Lo que se sabe: es múltiplo de 4. Hasta 30 son 4, 8, …, 28, que son 7: ese es el total.'), e1('Entre ellos son múltiplos de 6 el 12 y el 24.', [R('2/7')])],
      explica: '1/15 divide los 2 entre los 30 números; 2/5 los divide entre los 5 múltiplos de 6; 1/6 olvida lo que te dicen: 5 de 30, y 1/7 cuenta solo el 12.', respuesta: [R('2/7')] }),
    ejemplo({ nivel: 3, titulo: 'Quién escucha radio', enunciado: 'En una encuesta a 200 personas hay 120 adultos y 80 jóvenes. Escuchan radio 45 adultos y 15 jóvenes. Se elige a alguien que escucha radio. ¿Cuál es la probabilidad de que sea joven?', datos: [D_COND],
      alternativas: ['3/40', '3/16', '1/4', '2/5', '3/4'], correcta: '1/4', errores: { '3/40': 'E-CON', '3/16': 'E-INV', '2/5': 'H-SINC', '3/4': 'H-COMP' },
      solucion: [e1('Escuchan radio 45 + 15 = 60: ese es el total.'), e1('De ellos, 15 son jóvenes.', ['15/60 = ', R('1/4')])],
      explica: '3/40 divide entre las 200 personas; 3/16 divide entre los 80 jóvenes; 2/5 es la de ser joven sin saber nada, y 3/4 es la de ser adulto.', respuesta: [R('1/4')] }),
    ejemplo({ nivel: 3, titulo: 'El mayor es 4', enunciado: 'Se lanzan dos dados y te dicen que el mayor de los dos números es 4. ¿Cuál es la probabilidad de que sumen 7 o más?', datos: [D_DADOS, D_COND],
      alternativas: ['3/7', '1/12', '7/12', '1/2', '2/7'], correcta: '3/7', errores: { '1/12': 'E-CON', '7/12': 'H-SINC', '1/2': 'E-EQUI', '2/7': 'H-PARC' },
      solucion: [e1('Con mayor 4: (4; 1), (4; 2), (4; 3), (4; 4), (1; 4), (2; 4) y (3; 4). Son 7.'), e1('Suman 7 o más (4; 3), (3; 4) y (4; 4).', ['3/7'])],
      explica: '1/12 divide entre los 36 pares; 7/12 olvida lo que te dicen; 1/2 supone que cumplir o no cumplir salen igual, y 2/7 olvida el (4; 4).', respuesta: [R('3/7')] }),
    ejemplo({ nivel: 3, titulo: 'B sabiendo A', enunciado: 'Se sabe que P(A) = 0,6; P(B) = 0,5 y P(A y B) = 0,24. ¿Cuánto vale P(B | A)?', datos: [D_COND, 'También: P(B | A) = P(A y B) / P(A).'],
      alternativas: ['0,48', '0,24', '0,5', '0,6', '0,4'], correcta: '0,4', errores: { '0,48': 'E-INV', '0,24': 'E-CON', '0,5': 'H-SINC', '0,6': 'H-TOT' },
      solucion: [e1('Lo que se sabe es A: el total pasa a ser P(A) = 0,6.'), e1('Dentro de A, la parte que también es B:', ['0,24 ÷ 0,6 = ', R('0,4')])],
      explica: '0,48 divide entre P(B): es P(A | B); 0,24 es la de los dos a la vez; 0,5 es P(B) sin saber nada, y 0,6 es P(A), la de lo que se sabe, no la de B dentro de A.', respuesta: [R('0,4')] }),
    ejemplo({ nivel: 3, titulo: 'Impar y primo', enunciado: 'Una urna tiene bolillas numeradas del 1 al 9. Te dicen que salió un número impar. ¿Cuál es la probabilidad de que sea primo?', datos: [D_COND, 'Primos hasta 9: 2, 3, 5 y 7.'],
      alternativas: ['1/3', '3/5', '3/4', '4/9', '2/5'], correcta: '3/5', errores: { '1/3': 'E-CON', '3/4': 'E-INV', '4/9': 'H-SINC', '2/5': 'H-COMP' },
      solucion: [e1('Lo que se sabe: es impar. Impares hay 5: 1, 3, 5, 7 y 9.'), e1('Entre ellos son primos el 3, el 5 y el 7.', [R('3/5')])],
      explica: '1/3 divide entre las 9 bolillas; 3/4 divide entre los 4 primos; 4/9 olvida lo que te dicen, y 2/5 cuenta los impares que no son primos.', respuesta: [R('3/5')] }),
  ];

  const TABLA2 = {
    ahora: [['un colegio', 'estudiantes', 'varones', 'mujeres', 'van en bicicleta', 'va en bicicleta', 'sea mujer'], ['una feria', 'visitantes', 'niños', 'adultos', 'compraron libros', 'compró libros', 'sea adulto']],
    resuelve: [['una empresa', 'trabajadores', 'de planta', 'contratados', 'llegan en bus', 'llega en bus', 'sea contratado'], ['un hospital', 'pacientes', 'de Lima', 'de provincia', 'tienen seguro', 'tiene seguro', 'sea de provincia']],
  };
  function caso3(r, t, lista) {
    if (t === 0) {
      const [lug, gente, g1, g2, hace, hace1, pide] = r.de(TABLA2[lista]), n1 = r.ent(10, 30), n2 = r.ent(10, 30), a = r.ent(2, n1 - 2), b = r.ent(2, n2 - 2), N = n1 + n2, s = a + b;
      return { pregunta: `En ${lug} hay ${n1} ${g1} y ${n2} ${g2}. De ellos, ${hace} ${a} ${g1} y ${b} ${g2}. Se elige a uno que ${hace1}. ¿Cuál es la probabilidad de que ${pide}?`, datos: [D_COND, `B: el elegido ${hace1}. A: que ${pide}.`], k: b, n: s,
        cuenta: [`Lo que se sabe: ${hace1}. Son `, I(`${a} + ${b} = ${s}`), '; de ellos, ', O(b), ` son ${g2}.`], errores: [
          { id: 'con', error: 'E-CON', texto: fr(b, N), siFuera: v => `Los ${b} ${g2} que ${hace} sí son los que sirven. Pero ${b}/${N} = ${v} usa a todos, y ya sabes que el elegido ${hace1}.` },
          { id: 'inv', error: 'E-INV', texto: fr(b, n2), siFuera: v => `Usaste bien los ${b}, pero los pusiste sobre los ${n2} ${g2}: eso da ${v}. Lo que se sabe es que ${hace1}.` },
          { id: 'sinc', error: 'H-SINC', texto: fr(n2, N), siFuera: v => `${v} es la parte de ${g2} en todo el grupo. Pero ya sabes que el elegido ${hace1}: solo cuentan esos ${s}.` },
          { id: 'comp', error: 'H-COMP', texto: fr(a, s), siFuera: v => `El total de ${s} está bien, pero ${v} cuenta a los ${g1}.` },
          { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => `Pensaste en dos grupos, mitad y mitad. Pero entre los que ${hace} no hay tantos ${g1} como ${g2}: hay que contar.` },
          { id: 'tot', error: 'H-TOT', texto: fr(s, N), siFuera: v => `${v} es la parte de todos que ${hace}. Eso es lo que se sabe; falta ver cuántos de ellos son ${g2}.` },
        ] };
    }
    if (t === 1) {
      if (lista === 'ahora') {
        const s = r.ent(4, 10), fav = cuenta((i, j) => i + j === s && i > j), U = conSuma(s);
        return { pregunta: `Se lanzan dos dados y te dicen que sumaron ${s}. ¿Cuál es la probabilidad de que el blanco sea mayor que el negro?`, datos: [D_DADOS, D_COND, `B: sumaron ${s}. A: el blanco es mayor que el negro.`], dibujo: fig(dadosF((i, j) => i + j === s, { c: 'i' })), k: fav, n: U,
          cuenta: ['Suman ', s, ': ', I(pl(U, 'par', 'pares')), '. Con el blanco mayor: ', O(fav), '.'], errores: [
            { id: 'con', error: 'E-CON', texto: fr(fav, 36), siFuera: v => `Contaste bien ${pl(fav, 'par', 'pares')}, pero los pusiste sobre 36: eso da ${v}. Ya sabes la suma: solo quedan ${U} pares.` },
            { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => `Pensaste que mayor o no mayor salen igual. Pero un doble no es mayor ni menor: hay que contar.` },
            { id: 'sinc', error: 'H-SINC', texto: '5/12', siFuera: () => `Esa es la del blanco mayor sin saber nada: 15 de 36. Ya sabes la suma: el total cambia.` },
            { id: 'comp', error: 'H-COMP', texto: fr(U - fav, U), siFuera: v => `El total de ${U} está bien, pero ${v} cuenta los pares en que el blanco no es mayor.` },
            { id: 'tot', error: 'H-TOT', texto: fr(U, 36), siFuera: v => `${v} es la de que sumen ${s}. Eso es lo que se sabe; falta ver en cuántos de esos ${U} pares el blanco es mayor.` },
            { id: 'uno', error: 'H-UNICA', texto: fav > 1 ? fr(1, U) : null, siFuera: v => `Contaste un solo par con el blanco mayor, y eso da ${v}. Revisa: hay ${fav}.` },
          ] };
      }
      const m = r.ent(1, 6), s = r.ent(Math.max(m + 2, 5), m + 5), fav = 7 - (s - m) > 0 ? Math.min(6, 7 - (s - m)) : 0;
      return { pregunta: `Se lanzan dos dados y se ve que el blanco salió ${m}. ¿Cuál es la probabilidad de que sumen ${s} o más?`, datos: [D_DADOS, D_COND, `B: el blanco salió ${m}. A: suman ${s} o más.`], dibujo: fig(dadosF((i, j) => i === m, { c: 'i' })), k: fav, n: 6,
        cuenta: ['Solo queda la fila del ', m, ': ', I('6 pares'), `. El negro debe dar ${s - m} o más: `, O(fav), '.'], errores: [] };
    }
    const N = 30, a = r.ent(9, 14), b = r.ent(8, 12), c = r.ent(2, Math.min(a, b) - 2);
    return { pregunta: `En un salón de ${N} alumnos, ${a} van a ajedrez, ${b} a danza y ${c} a los dos. Se elige a un alumno que va a danza. ¿Cuál es la probabilidad de que vaya a ajedrez?`, datos: [D_COND, 'B: va a danza. A: va a ajedrez.'], dibujo: lista === 'ahora' ? fig(resumenSalon(N, a, b, c)) : fig(tarj(N, a, b, c, { ver: ['AB', 'B'] })), k: c, n: b,
      cuenta: ['Lo que se sabe: va a danza. Son ', I(b), '; de ellos, ', O(c), ' van también a ajedrez.'], errores: [
        { id: 'con', error: 'E-CON', texto: fr(c, N), siFuera: v => `Los ${c} de los dos talleres sí son los que sirven. Pero ${c}/${N} = ${v} mira a todo el salón, y ya sabes que va a danza.` },
        { id: 'inv', error: 'E-INV', texto: fr(c, a), siFuera: v => `Usaste bien los ${c}, pero los pusiste sobre los ${a} de ajedrez: eso da ${v}. Lo que se sabe es que va a danza.` },
        { id: 'sinc', error: 'H-SINC', texto: fr(a, N), siFuera: v => `${v} es la parte de ajedrez en todo el salón. Ya sabes que va a danza: solo cuentan esos ${b}.` },
        { id: 'comp', error: 'H-COMP', texto: fr(b - c, b), siFuera: v => `El total de ${b} está bien, pero ${v} cuenta a los de danza que no van a ajedrez.` },
        { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => 'Pensaste que, entre los de danza, mitad va a ajedrez y mitad no. Hay que contar cuántos van a los dos.' },
        { id: 'tot', error: 'H-TOT', texto: fr(b, N), siFuera: v => `${v} es la parte del salón que va a danza. Eso es lo que se sabe; falta ver cuántos de ellos van a ajedrez.` },
      ] };
  }
  const solucion3 = c => ({ texto: 'Lo que se sabe es el nuevo total. Se cuentan dentro de él los que cumplen lo pedido.', ecuacion: [O(c.k), '/', I(c.n), ' = ', R(fr(c.k, c.n))] });

  const G3 = [
    { termino: 'probabilidad condicional', simbolo: 'P(A | B)', formas: ['probabilidad condicional', 'probabilidades condicionales'], def: 'Probabilidad de un evento sabiendo que ya pasó otro: se cuenta solo dentro de lo que sigue siendo posible.', simple: 'La probabilidad con un dato más.',
      ejemplos: ['Salió par; ¿más de 3? Quedan 2, 4 y 6: 2/3.', 'El blanco salió 3; ¿suma 8? 1 de 6.', 'Con lentes; ¿mujer? Se cuenta entre los que usan lentes.'], ver: ['probabilidad'] },
    { termino: 'condición', local: true, formas: ['condición', 'condiciones'], def: 'Lo que ya se sabe que pasó; va detrás de la barra en P(A | B).', simple: 'El dato que achica el total.',
      ejemplos: ['«Salió par», al lanzar un dado.', '«Va a danza», al elegir una tarjeta.', '«El blanco salió 3», con dos dados.'], ver: ['probabilidad condicional'] },
  ];
  const condicional = {
    id: 'condicional', titulo: 'Saber algo achica el total', pregunta: '¿Cambia la probabilidad si ya sabes algo del alumno elegido?',
    temas: ['Probabilidad condicional'], pieza: PZ,
    aprendizaje: 'Si se sabe que pasó B, el total pasa a ser solo B, y dentro de B se cuentan los que cumplen A.',
    actividad: 'Decir algo del alumno elegido y ver qué tarjetas siguen en juego.',
    lee: { tarjetas: [
      { titulo: 'Una pista', texto: 'La profesora saca una tarjeta y, antes de mostrarla, da una pista: «este alumno va a danza». Ya no puede ser cualquiera de los 30. Las tarjetas que no cumplen la pista salen del juego.' },
      { titulo: 'El nuevo total', texto: 'Con la pista, el total ya no es el salón entero: son solo las tarjetas que cumplen lo que se sabe. Entre ellas se cuentan las que sirven. A eso se le llama probabilidad condicional, y se escribe con una barra: lo que se sabe va detrás.' },
      { titulo: 'Las tarjetas que quedan', texto: 'Al jugar vas a ver las tarjetas del salón. Elige qué te dicen del alumno: las que no cumplen se apagan. Mira cuántas de las que quedan tienen el peón del ajedrez.', pieza: PZ, dibujo: fig(tarj(30, 12, 10, 3, { ver: ['AB', 'B'] })) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Se pregunta si el alumno va a ajedrez. Elige lo que te dicen de él: las tarjetas que no cumplen se apagan.',
      mision: { texto: 'Con la pista «va a danza», logra que ajedrez siga en 2/5.', logrado: v => v.dicen === 'va a danza' && condLab(v).k * 5 === condLab(v).tot * 2, bien: 'Listo: con 4 en los dos, la pista no cambia nada: sigue siendo 2/5.', pista: 'Sin pista, ajedrez ya tiene 12 de 30. Busca que la pista deje esa parte.' },
      voz: 'Lo que te dicen apaga tarjetas.',
      leyenda: [{ s: O('peón'), t: 'va a ajedrez: lo que se pregunta' }, { s: I('tarjetas encendidas'), t: 'el nuevo total: lo que se sabe' }, { s: R('P'), t: 'peones entre las encendidas' }],
      controles: [
        { id: 'dicen', etiqueta: 'Te dicen', opciones: Object.keys(DICEN).map(k => ({ valor: k, texto: k })) },
        { id: 'x', etiqueta: 'En los dos', color: 'c-h', min: 1, max: 8, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => ({ datos: tarj(30, 12, 10, v.x, { ver: DICEN[v.dicen] }), estado: {} }),
      lectura: v => { const { k, tot } = condLab(v); return [O(pl(k, 'peón', 'peones')), ' entre ', I(pl(tot, 'tarjeta', 'tarjetas')), ': ', R(`P = ${fr(k, tot)}`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En un salón de 30 alumnos, 12 van a ajedrez, 10 a danza y 5 a los dos talleres. Se saca la tarjeta de un alumno que va a ajedrez. ¿Cuál es la probabilidad de que también vaya a danza?',
      datos: ['30 alumnos: 12 en ajedrez, 10 en danza, 5 en los dos.'],
      voz: '¿Cuál es el total, sabiendo que va a ajedrez?',
      opciones: [
        { id: 'c', texto: '5/12', correcta: true },
        { id: 'inv', texto: '1/2', error: 'E-INV', siFuera: 'Contaste bien a los 5 de los dos talleres, pero los pusiste sobre los 10 de danza. Ya sabes que va a ajedrez: el total son los 12 de ajedrez.' },
        { id: 'con', texto: '1/6', error: 'E-CON', siFuera: 'Los 5 de los dos talleres sí son los que sirven. Pero ponerlos sobre 30 mira a todo el salón, y ya sabes que el alumno va a ajedrez.' },
        { id: 'sinc', texto: '1/3', error: 'H-SINC', siFuera: 'Danza tiene 10 de 30 en todo el salón. Pero ya sabes que el alumno va a ajedrez: solo cuentan esos 12.' },
      ],
      dibujo: fig(resumenSalon(30, 12, 10, 5)),
      revelar: fig({ escenas: [tarj(30, 12, 10, 5, { ver: ['AB', 'A'], marca: ['AB'] }), nota('5 de los 12 de ajedrez')] }),
      coincide: 'Coincide: sabiendo que va a ajedrez, el total son 12 tarjetas, y 5 de ellas tienen también la nota.',
      noCoincide: 'Revisemos: si ya sabes que va a ajedrez, ¿cuántas tarjetas siguen en juego?',
    },
    mira: {
      haz: ['Busca los que van a los dos', 'Cambia la pista'],
      pieza: PZ, voz: 'Lo que se sabe va abajo.',
      datos: { escenas: [tarj(30, 12, 10, 5, { hasta: 0 }), tarj(30, 12, 10, 5, { ver: ['AB', 'A'], desde: 1, hasta: 1, zona: 0 }), tarj(30, 12, 10, 5, { ver: ['AB', 'A'], marca: ['AB'], desde: 2, hasta: 2, zona: 0 }), tarj(30, 12, 10, 5, { ver: ['AB', 'B'], marca: ['AB'], desde: 3, zona: 0 })] },
      pasos: [
        { estado: { corte: 1 }, texto: 'Se sabe que el alumno va a ajedrez. Se apagan las tarjetas sin peón: quedan 12. Ese es el nuevo total.', ecuacion: [I('12 tarjetas')] },
        { estado: { corte: 2 }, texto: 'Entre esas 12, van también a danza las que tienen la nota: 5.', ecuacion: [...Pr('danza | ajedrez'), ' = ', Fr(H(5).t, I(12).t)] },
        { estado: { corte: 3 }, texto: 'Si la pista fuera «va a danza», el total serían los 10 de danza. Lo común es el mismo, 5, pero el total cambia.', ecuacion: [...Pr('ajedrez | danza'), ' = ', Fr(5, 10)] },
      ],
    },
    regla: {
      texto: 'Si se sabe que pasó B, el total ya no son todos los casos: son solo los de B. Entre ellos se cuentan los que también cumplen A. Esa es la probabilidad de A sabiendo B; con probabilidades es P(A y B) ÷ P(B). Casi nunca es igual a la de B sabiendo A, porque cambia el total.',
      ecuacion: [...Pr(A, ' | ', B), ' = ', { frac: [[H('n(A y B)')], [I('n(B)')]] }],
      condicion: 'la condición B tiene algún caso. Lo que se sabe va detrás de la barra.',
      voz: 'Lo que sabes es tu nuevo total.', dibujo: fig(tarj(30, 12, 10, 5, { ver: ['AB', 'B'], marca: ['AB'], pie: 'B: va a danza (encendidas) · A: va a ajedrez' })),
    },
    // MedlinePlus (Biblioteca Nacional de Medicina de EE. UU.), «Autosomal recessive», página abierta con el buscador el 23
    // dic 2026: con dos padres portadores, cada hijo tiene 25 % de recibir el gen alterado de los dos, 50 % de ser portador
    // y 25 % de recibir dos genes normales. https://medlineplus.gov/ency/article/002052.htm
    mundo: {
      hecho: 'Hijo sano de dos portadores: lleva el gen, 2/3',
      parrafos: ['Algunas enfermedades aparecen solo si el hijo recibe el gen alterado de los dos padres. Si los dos padres son portadores, cada hijo tiene 1/4 de recibir dos genes normales, 1/2 de ser portador como ellos y 1/4 de tener la enfermedad.',
        ['Si se sabe que un hijo está sano, la enfermedad sale del total. Quedan 1/4 + 1/2 = 3/4, y dentro de eso se cuenta ser portador:', { linea: [...Pr(O('portador'), ' | ', I('sano')), ' = ', Fr(O('1/2').t, I('3/4').t), ' = ', R('2/3')] }, 'Por eso, a un hermano sano no se le dice que es portador con 1/2.']],
      pregunta: { texto: 'Un hijo de dos portadores está sano. ¿Qué probabilidad tiene de haber recibido dos genes normales?', opciones: [
        { id: 'c', texto: '1/3', correcta: true },
        { id: 'con', texto: '1/4', error: 'E-CON', siFuera: 'Esa es la de antes de saber nada del hijo. Saber que está sano saca la enfermedad del total, y el total baja a 3/4.' },
        { id: 'mitad', texto: '1/2', error: 'E-EQUI', siFuera: 'Pensaste en «normal o portador» como mitad y mitad. Pero ser portador tiene el doble de probabilidad que tener dos genes normales.' }],
        porque: 'Sano deja 3/4 del total; dos genes normales son 1/4 de eso: (1/4) ÷ (3/4) = 1/3.' },
      fuente: 'MedlinePlus (Biblioteca Nacional de Medicina de EE. UU.), «Autosomal recessive»',
    },
    ejemplos: EJ3,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 3, c = caso3(r, t, 'resuelve');
        return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: pasos('Piden una probabilidad con una pista: lo que ya se sabe.', c.cuenta, 'Lo que se sabe es el nuevo total. Dentro de él se cuentan los que cumplen lo pedido.',
            e1('Se divide entre el nuevo total.', solucion3(c).ecuacion), `El total, ${c.n}, es menor que el de antes: la pista dejó fuera casos imposibles.`), respuesta: [R(fr(c.k, c.n))] };
      },
    },
    // Tipos (semilla % 3): 0 tabla de doble entrada · 1 dos dados con la suma conocida · 2 tarjetas del salón.
    ahoraTu: {
      pieza: PZ, voz: '¿Qué ya sabes, y cuántos casos quedan?',
      generar(s) {
        const r = azar(s), t = s % 3;
        const { c, ops } = conOpciones(() => caso3(r, t, 'ahora'), c => opciones(fr(c.k, c.n), c.errores, objetivo(s)));
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: ops, solucion: solucion3(c) };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 4: uno tras otro ----------
  // Objeto: una bolsa de fichas naranjas y blancas, con una bandeja «afuera» para lo que salió. Cambia: cuántas fichas
  // de cada color y si la primera se devuelve. · Permanece: se piden dos naranjas seguidas. · Progresa: el árbol de dos
  // pasos. · Se reserva: 4 naranjas y 2 blancas sin devolver (Predice; el juego tiene 3 blancas o más). · Debe verse:
  // sin devolver, la segunda ficha se saca de una bolsa distinta.
  const bolsaSaca = (n, b, sin) => ({ escena: 'bolsas', bolsas: [{ fichas: [...fichas(sin ? n - 1 : n, 'o'), ...fichas(b, null)], fuera: sin ? [{ c: 'o' }] : [] }] });
  // nombres: cómo se llaman las dos clases en el enunciado; oculta: la segunda rama sin su probabilidad («Ahora tú»).
  const arbolNN = (n, b, sin, fin, nombres = ['naranja', 'blanca'], oculta = false) => { const T = n + b, q = oculta ? '?' : sin ? `${n - 1}/${T - 1}` : `${n}/${T}`, [na, nb] = nombres;
    return { escena: 'arbol', ramas: [{ t: na, p: `${n}/${T}`, c: 'o', hijos: [{ t: na, p: q, c: 'o', fin: fin || '', cf: 'f' }, { t: nb, p: oculta ? '?' : sin ? `${b}/${T - 1}` : `${b}/${T}` }] }, { t: nb, p: `${b}/${T}` }] }; };
  const dosN = (n, b, sin) => { const T = n + b; return sin ? [n * (n - 1), T * (T - 1)] : [n * n, T * T]; };
  const D_PROD = 'P(A y B) = P(A) · P(B | A): la segunda se calcula con lo que queda.';
  const D_IND = 'Independientes: P(A y B) = P(A) · P(B).';

  comprobar('ejemplos de la idea 4', [[fr(1, 4), '1/4'], [fr(1, 12), '1/12'], [fr(9, 16), '9/16'], [fr(5 * 4, 8 * 7), '5/14'], [fr(1, 5), '1/5'],
    [fr(1, 216), '1/216'], [fr(4 * 6, 10 * 9), '4/15'], [fr(2 * 4 * 6, 10 * 9), '8/15'], [fr(C(5, 2), C(8, 2)), '5/14'],
    [fr(4 * 3 * 2, 6 * 5 * 4), '1/5'], [fr(216 - 125, 216), '91/216'], [fr(3 * 25, 216), '25/72'], [Math.round(2 * 0.3 * 0.7 * 100) / 100, 0.42], [fr(2 * 1, 10 * 9), '1/45'], [Math.round((0.4 + 0.5 - 0.2) * 10) / 10, 0.7]]);
  const EJ4 = [
    ejemplo({ nivel: 1, titulo: 'Dos caras', enunciado: 'Se lanza una moneda dos veces. ¿Cuál es la probabilidad de que salga cara las dos veces?', datos: [D_IND],
      solucion: [e1('Lo que sale la primera vez no cambia la segunda: son independientes.', ['1/2 · 1/2 = ', R('1/4')])], respuesta: [R('1/4')] }),
    ejemplo({ nivel: 1, titulo: 'Dado y moneda', enunciado: 'Se lanzan un dado y una moneda. ¿Cuál es la probabilidad de sacar 6 y cara?', datos: [D_DADO, D_IND],
      solucion: [e1('El dado no influye en la moneda.', ['1/6 · 1/2 = ', R('1/12')])], respuesta: [R('1/12')] }),
    ejemplo({ nivel: 1, titulo: 'Devolviendo la ficha', enunciado: 'Una bolsa tiene 3 fichas naranjas y 1 blanca. Se saca una, se devuelve y se saca otra. ¿Cuál es la probabilidad de que las dos sean naranjas?', datos: [D_IND], figura: fig({ escena: 'bolsas', bolsas: [{ fichas: [...fichas(3, 'o'), ...fichas(1, null)] }] }),
      solucion: [e1('Al devolverla, la bolsa vuelve a ser la misma: las dos extracciones son independientes.', ['3/4 · 3/4 = ', R('9/16')])], respuesta: [R('9/16')] }),
    ejemplo({ nivel: 1, titulo: 'Sin devolver', enunciado: 'Una bolsa tiene 5 fichas naranjas y 3 blancas. Se sacan dos, una tras otra, sin devolver. ¿Cuál es la probabilidad de que las dos sean naranjas?', datos: [D_PROD], figura: fig({ escena: 'bolsas', bolsas: [{ fichas: [...fichas(5, 'o'), ...fichas(3, null)] }] }),
      solucion: [e1('La primera naranja: 5 de 8. Después quedan 4 naranjas de 7.', ['5/8 · 4/7 = 20/56 = ', R('5/14')])], respuesta: [R('5/14')] }),
    ejemplo({ nivel: 1, titulo: 'La segunda, sola', enunciado: 'De 6 boletos, 2 tienen premio. Sacaste uno con premio y no lo devolviste. ¿Cuál es la probabilidad de que el siguiente también tenga premio?', datos: [D_PROD],
      solucion: [e1('Quedan 5 boletos y solo 1 con premio.', [R('1/5')])], respuesta: [R('1/5')] }),
    ejemplo({ nivel: 2, titulo: 'Tres seis', enunciado: 'Se lanzan tres dados. ¿Cuál es la probabilidad de que los tres salgan 6?', datos: [D_DADO, D_IND],
      solucion: [e1('Los tres dados son independientes.', ['1/6 · 1/6 · 1/6 = ', R('1/216')])], respuesta: [R('1/216')] }),
    ejemplo({ nivel: 2, titulo: 'Roja y después azul', enunciado: 'Una bolsa tiene 4 fichas rojas y 6 azules. Se sacan dos sin devolver. ¿Cuál es la probabilidad de que la primera sea roja y la segunda azul?', datos: [D_PROD],
      solucion: [e1('Roja primero: 4 de 10. Quedan 9 fichas y las 6 azules siguen ahí.', ['4/10 · 6/9 = 24/90 = ', R('4/15')])], respuesta: [R('4/15')] }),
    ejemplo({ nivel: 2, titulo: 'Una de cada color', enunciado: 'Una bolsa tiene 4 fichas rojas y 6 azules. Se sacan dos sin devolver. ¿Cuál es la probabilidad de que salga una de cada color?', datos: [D_PROD],
      solucion: [e1('Hay dos órdenes. Roja y después azul:', ['4/10 · 6/9 = 24/90']), e1('Azul y después roja:', ['6/10 · 4/9 = 24/90']), e1('Los dos órdenes son excluyentes: se suman.', ['24/90 + 24/90 = 48/90 = ', R('8/15')])], respuesta: [R('8/15')] }),
    ejemplo({ nivel: 2, titulo: 'Excluyentes no es independientes', enunciado: 'Se lanza un dado. A: sale 1. B: sale 2. ¿Son A y B independientes?', datos: [D_DADO, D_IND],
      solucion: [e1('No pueden pasar juntos: P(A y B) = 0.'), e1('Si fueran independientes, P(A y B) sería 1/6 · 1/6 = 1/36. Como 0 no es 1/36, no lo son: si pasa A, B ya no puede pasar.')], respuesta: ['No: son excluyentes, y saber A cambia B a 0'] }),
    ejemplo({ nivel: 2, titulo: 'Dos a la vez', enunciado: 'De una bolsa con 5 fichas rojas y 3 azules se sacan dos fichas a la vez. ¿Cuál es la probabilidad de que las dos sean rojas?', datos: ['C(n, k): grupos de k elegidos entre n, sin orden. C(5, 2) = 10 y C(8, 2) = 28.'],
      solucion: [e1('Los grupos de 2 igual de probables son C(8, 2) = 28; de dos rojas, C(5, 2) = 10.', ['10/28 = ', R('5/14')]), e1('Da lo mismo que sacarlas una tras otra sin devolver.')], respuesta: [R('5/14')] }),
    // Nivel 3. Letras de la correcta: B, C, A, E, B.
    ejemplo({ nivel: 3, titulo: 'Tres focos buenos', enunciado: 'Una caja tiene 4 focos buenos y 2 quemados. Se prueban tres, uno tras otro, sin devolver. ¿Cuál es la probabilidad de que los tres sean buenos?', datos: [D_PROD],
      alternativas: ['8/27', '1/5', '1/2', '2/3', '4/5'], correcta: '1/5', errores: { '8/27': 'H-REPON', '1/2': 'H-SEG', '2/3': 'H-PRIM', '4/5': 'H-COMP' },
      solucion: [e1('Sin devolver, cada foco bueno que sale deja uno menos: 4 de 6, después 3 de 5, después 2 de 4.'), e1('Se multiplican los tres pasos.', ['4/6 · 3/5 · 2/4 = 24/120 = ', R('1/5')])],
      explica: '8/27 usa 4/6 las tres veces, como si devolviera los focos; 1/2 es solo la tercera extracción; 2/3 es solo la primera, y 4/5 es la de que alguno esté quemado.', respuesta: [R('1/5')] }),
    ejemplo({ nivel: 3, titulo: 'Algún seis en tres dados', enunciado: 'Se lanzan tres dados. ¿Cuál es la probabilidad de que salga al menos un 6?', datos: [D_DADO, D_IND, 'P(no A) = 1 − P(A).'],
      alternativas: ['1/2', '1/216', '91/216', '125/216', '25/72'], correcta: '91/216', errores: { '1/2': 'H-DUP', '1/216': 'H-Y', '125/216': 'H-COMP', '25/72': 'H-OEX' },
      solucion: [e1('Lo contrario es «ningún 6»: cada dado tiene 5 de 6.', ['5/6 · 5/6 · 5/6 = 125/216']), e1('Se quita de 1.', ['1 − 125/216 = ', R('91/216')])],
      explica: '1/2 suma 1/6 tres veces y cuenta de más los casos con dos o tres 6; 1/216 pide los tres 6; 125/216 es la de ningún 6, y 25/72 cuenta exactamente un 6.', respuesta: [R('91/216')] }),
    ejemplo({ nivel: 3, titulo: 'Dos penales', enunciado: 'Un arquero ataja cada penal con probabilidad 0,3, y un penal no influye en otro. Le patean dos. ¿Cuál es la probabilidad de que ataje exactamente uno?', datos: [D_IND], figura: fig({ escena: 'arbol', ramas: [{ t: 'ataja', p: '0,3', c: 'o', hijos: [{ t: 'ataja', p: '0,3', c: 'o' }, { t: 'no ataja', p: '0,7' }] }, { t: 'no ataja', p: '0,7', hijos: [{ t: 'ataja', p: '0,3', c: 'o' }, { t: 'no ataja', p: '0,7' }] }] }),
      alternativas: ['0,42', '0,21', '0,58', '0,51', '0,6'], correcta: '0,42', errores: { '0,21': 'H-UNICA', '0,58': 'H-COMP', '0,51': 'H-OEX', '0,6': 'H-DUP' },
      solucion: [e1('Ataja el primero y no el segundo, o al revés: dos caminos.', ['0,3 · 0,7 = 0,21']), e1('Los caminos son excluyentes: se suman.', ['0,21 + 0,21 = ', R('0,42')])],
      explica: '0,21 cuenta un solo orden; 0,58 es la de no atajar exactamente uno, 1 − 0,42; 0,51 es la de atajar al menos uno, y 0,6 suma 0,3 + 0,3.', respuesta: [R('0,42')] }),
    ejemplo({ nivel: 3, titulo: 'Los dos premios', enunciado: 'En una rifa de 10 boletos hay 2 premios. Compras 2 boletos. ¿Cuál es la probabilidad de ganar los dos premios?', datos: [D_PROD],
      alternativas: ['1/25', '1/5', '1/9', '2/45', '1/45'], correcta: '1/45', errores: { '1/25': 'H-REPON', '1/5': 'H-PRIM', '1/9': 'H-SEG', '2/45': 'H-ORD' },
      solucion: [e1('Tu primer boleto tiene premio con 2 de 10.'), e1('Después queda 1 premio entre 9 boletos; se multiplica.', ['2/10 · 1/9 = 2/90 = ', R('1/45')])],
      explica: '1/25 usa 2/10 dos veces, como si devolviera el boleto; 1/5 es solo el primer boleto; 1/9 es solo el segundo, y 2/45 cuenta dos veces el mismo par de boletos.', respuesta: [R('1/45')] }),
    ejemplo({ nivel: 3, titulo: 'Independientes, no excluyentes', enunciado: 'A y B son independientes, con P(A) = 0,4 y P(B) = 0,5. ¿Cuánto vale P(A o B)?', datos: [D_IND, 'P(A o B) = P(A) + P(B) − P(A y B).'],
      alternativas: ['0,9', '0,7', '0,2', '0,3', '0,8'], correcta: '0,7', errores: { '0,9': 'E-EXC', '0,2': 'H-Y', '0,3': 'H-COMP', '0,8': 'H-COMP' },
      solucion: [e1('Por ser independientes, lo común es el producto.', ['0,4 · 0,5 = 0,2']), e1('Se resta una vez.', ['0,4 + 0,5 − 0,2 = ', R('0,7')])],
      explica: '0,9 los trata como excluyentes y no resta nada; 0,2 es la de los dos a la vez; 0,3 es la de ninguno, y 0,8 es la de no pasar los dos juntos.', respuesta: [R('0,7')] }),
  ];

  const BOLSA4 = { ahora: [['canicas', 'rojas', 'verdes', 'roja', 'verde'], ['caramelos', 'de fresa', 'de limón', 'de fresa', 'de limón']], resuelve: [['lapiceros', 'azules', 'negros', 'azul', 'negro'], ['cuadernos', 'rayados', 'cuadriculados', 'rayado', 'cuadriculado']] };
  const fem = cosa => cosa === 'canicas';
  function caso4(r, t, lista) {
    if (t === 2) {
      const ev = lista === 'ahora' ? [['el blanco sale par', 3], ['el blanco sale 5 o más', 2], ['el blanco sale primo', 3]] : [['la moneda sale cara', 1, 2]];
      const [ta, a, da = 6] = r.de(ev), [tb, b] = r.de([['el negro sale mayor que 4', 2], ['el negro sale 1', 1], ['el negro sale menor que 4', 3], ['el negro sale múltiplo de 3', 2]]);
      const subj = t => t.replace(/ sale /, ' salga ');
      const texto = lista === 'ahora' ? `Se lanzan dos dados, uno blanco y uno negro. ¿Cuál es la probabilidad de que ${subj(ta)} y ${subj(tb)}?` : `Se lanzan una moneda y un dado negro. ¿Cuál es la probabilidad de que ${subj(ta)} y ${subj(tb)}?`;
      const k = a * b, n = da * 6;
      return { pregunta: texto, datos: [D_IND, `A: ${ta}. B: ${tb}.`], k, n,
        cuenta: [`${ta.replace(/^el blanco|^la moneda/, m => m === 'el blanco' ? 'El blanco' : 'La moneda')}: `, O(`${a}/${da}`), `. ${tb.replace(/^el negro/, 'El negro')}: `, I(`${b}/6`), '. Un dado no influye en el otro.'], prod: [O(`${a}/${da}`), ' · ', I(`${b}/6`)],
        errores: [
          { id: 'suma', error: 'E-EXC', texto: fr(a * 6 + b * da, n), siFuera: v => `Sumaste ${a}/${da} + ${b}/6, y eso da ${v}. Sumar sirve para «o» con eventos excluyentes; aquí se piden las dos cosas.` },
          { id: 'o', error: 'H-OEX', texto: fr(n - (da - a) * (6 - b), n), siFuera: v => `${v} es la de que pase al menos una de las dos. Se piden las dos a la vez.` },
          { id: 'uno', error: 'H-PRIM', texto: fr(a, da), siFuera: v => `${v} es solo la del primero. Falta multiplicar por la del segundo.` },
          { id: 'otro', error: 'H-SEG', texto: fr(b, 6), siFuera: v => `${v} es solo la del dado negro. Falta multiplicar por la del primero.` },
        ] };
    }
    const [cosa, ca, cb, sa, sb] = r.de(BOLSA4[lista]), n = r.ent(3, 7), b = r.ent(2, 6), T = n + b, art = fem(cosa) ? 'las' : 'los', dos = fem(cosa) ? 'dos' : 'dos';
    if (t === 0) {
      const [k, d] = dosN(n, b, true);
      return { pregunta: `Una bolsa tiene ${n} ${cosa} ${ca} y ${b} ${cb}. Se sacan dos, uno tras otro, sin devolver. ¿Cuál es la probabilidad de que ${art} ${dos} sean ${ca}?`.replace(/sacan dos, uno tras otro/, fem(cosa) ? 'sacan dos, una tras otra' : 'sacan dos, uno tras otro'), datos: [D_PROD, `A: ${fem(cosa) ? 'la primera' : 'el primero'} sale ${sa}. B: ${fem(cosa) ? 'la segunda' : 'el segundo'} sale ${sa}.`], dibujo: fig(arbolNN(n, b, true, '', [sa, sb], lista === 'ahora')), k, n: d,
        cuenta: ['Primera: ', O(`${n}/${T}`), '. Sin devolver quedan ', O(`${n - 1} de ${T - 1}`), '.'], prod: [O(`${n}/${T}`), ' · ', O(`${n - 1}/${T - 1}`), ` = ${k}/${d}`],
        errores: [
          { id: 'repon', error: 'H-REPON', texto: fr(n * n, T * T), siFuera: v => `Multiplicaste, pero con ${n}/${T} · ${n}/${T} = ${v}, como si devolvieras. Sin devolver, la segunda vez quedan ${n - 1} de ${T - 1}.` },
          { id: 'prim', error: 'H-PRIM', texto: fr(n, T), siFuera: v => `${v} es la de la primera extracción. Falta que la segunda también salga ${sa}.` },
          { id: 'seg', error: 'H-SEG', texto: fr(n - 1, T - 1), siFuera: v => `${v} es la de la segunda, después de sacar ${fem(cosa) ? 'una' : 'uno'} ${sa}. Falta multiplicar por la de la primera.` },
          { id: 'comp', error: 'H-COMP', texto: fr(T * (T - 1) - n * (n - 1), T * (T - 1)), siFuera: v => `${v} es la de que no salgan ${art} ${dos} ${ca}.` },
          { id: 'tot', error: 'H-TOT', texto: fr(n * (n - 1), T * T), siFuera: v => `Quitaste ${fem(cosa) ? 'la primera' : 'el primero'} de ${art} ${ca}, pero no del total: ${n}/${T} · ${n - 1}/${T} = ${v}. Sin devolver, el total también baja a ${T - 1}.` },
          { id: 'otra', error: 'H-CLASE', texto: fr(b * (b - 1), T * (T - 1)), siFuera: v => `La cuenta está bien hecha, pero con ${art} ${cb}: ${v} es la de que ${art} ${dos} sean ${cb}.` },
        ] };
    }
    const k = 2 * n * b, d = T * (T - 1);
    return { pregunta: `Una bolsa tiene ${n} ${cosa} ${ca} y ${b} ${cb}. Se sacan dos sin devolver. ¿Cuál es la probabilidad de que salga ${fem(cosa) ? 'una' : 'uno'} de cada clase?`, datos: [D_PROD], k, n: d,
      cuenta: ['Dos órdenes: ', O(`${n}/${T} · ${b}/${T - 1}`), ' y ', I(`${b}/${T} · ${n}/${T - 1}`), `, cada uno ${n * b}/${d}.`], prod: [`${n * b}/${d} + ${n * b}/${d} = ${k}/${d}`],
      errores: [
        { id: 'unica', error: 'H-UNICA', texto: fr(n * b, d), siFuera: v => `Calculaste bien un orden: ${v}. Pero también puede salir primero ${fem(cosa) ? 'una' : 'uno'} ${cb.replace(/s$/, '')} y después ${fem(cosa) ? 'una' : 'uno'} ${sa}.` },
        { id: 'repon', error: 'H-REPON', texto: fr(2 * n * b, T * T), siFuera: v => `Contaste los dos órdenes, pero como si devolvieras: eso da ${v}. Sin devolver, la segunda vez quedan ${T - 1}.` },
        { id: 'suma', error: 'E-EXC', texto: n + b <= T ? fr(n * (T - 1) + b * T, T * (T - 1)) : null, siFuera: v => `Sumaste las dos probabilidades, y eso da ${v}. Se piden las dos cosas, una y otra: se multiplica en cada orden.` },
        { id: 'igual', error: 'H-COMP', texto: fr(d - k, d), siFuera: v => `${v} es la de que salgan ${art} dos de la misma clase.` },
        { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => `Pensaste que «de cada clase» y «de la misma clase» salen mitad y mitad. Hay que contar los dos órdenes.` },
      ] };
  }
  const solucion4 = c => ({ texto: 'Se multiplican las probabilidades de cada paso, la segunda con lo que queda; los caminos distintos se suman.', ecuacion: [...c.prod, SEP, R(fr(c.k, c.n))] });

  const G4 = [
    { termino: 'eventos independientes', formas: ['eventos independientes'], def: 'Eventos en que saber que pasó uno no cambia la probabilidad del otro: P(A y B) = P(A) · P(B).', simple: 'Lo que sale en uno no cambia el otro.',
      ejemplos: ['Dos lanzamientos de una moneda.', 'Un dado y una moneda lanzados juntos.', 'Sacar una ficha, devolverla y sacar otra.'], ver: ['eventos excluyentes'] },
    { termino: 'con reposición', formas: ['con reposición', 'sin reposición', 'sin devolver', 'devolviendo'], def: 'Sacar algo y devolverlo antes de sacar otra vez. Si no se devuelve, lo que salió queda fuera.', simple: 'Devolver lo que salió, o dejarlo afuera.',
      ejemplos: ['3 rojas y 1 azul, devolviendo: 3/4 · 3/4.', '5 rojas y 3 azules, sin devolver: 5/8 · 4/7.', 'Una rifa: el boleto que salió ya no vuelve.'], ver: ['eventos independientes'] },
    { termino: 'diagrama de árbol', formas: ['diagrama de árbol', 'árbol'], def: 'Dibujo con una rama por cada resultado de cada paso; en cada rama va su probabilidad.', simple: 'Un camino por cada cosa que puede salir.',
      ejemplos: ['Una moneda dos veces: 4 caminos.', 'Primero naranja, después blanca: una rama tras otra.', 'Se multiplica a lo largo de un camino.'], ver: ['con reposición'] },
  ];
  const reposicion = {
    id: 'reposicion', titulo: 'Uno tras otro', pregunta: '¿Cambia la segunda ficha si la primera no se devuelve?',
    temas: ['Eventos excluyentes e independientes'], pieza: PZ,
    aprendizaje: 'Para que pasen dos cosas seguidas se multiplica, y la segunda probabilidad se calcula con lo que queda después de la primera.',
    actividad: 'Sacar dos fichas de una bolsa, devolviendo o sin devolver.',
    lee: { tarjetas: [
      { titulo: 'Dos fichas seguidas', texto: 'En una tómbola del colegio se sacan dos fichas de una bolsa, una tras otra. Ganas si las dos salen naranjas. Antes de jugar conviene saber si la primera ficha vuelve a la bolsa o se queda afuera.' },
      { titulo: 'Un paso, después otro', texto: 'Cuando algo pasa en dos pasos, se multiplica la probabilidad del primero por la del segundo. Pero la del segundo se calcula con la bolsa tal como quedó. Un diagrama de árbol ayuda: una rama por paso, y en cada rama su probabilidad.' },
      { titulo: 'La bolsa y el árbol', texto: 'Al jugar vas a ver la bolsa, la bandeja de lo que ya salió y el árbol de los dos pasos. Cambia cuántas fichas hay y si la primera se devuelve. Mira la segunda rama.', pieza: PZ, dibujo: fig({ escenas: [bolsaSaca(3, 3, true), arbolNN(3, 3, true)] }) },
    ] },
    juega: {
      pieza: PZ, consigna: 'Ganas si salen dos naranjas seguidas. Cambia las fichas y elige si la primera vuelve a la bolsa.',
      mision: { texto: 'Sin devolver, logra que dos naranjas tengan probabilidad 1/3.', logrado: v => v.modo === 'sin devolver' && dosN(v.n, v.b, true)[0] * 3 === dosN(v.n, v.b, true)[1], bien: 'Listo: con 6 naranjas y 4 blancas, 6/10 · 5/9 da 1/3.', pista: 'Prueba con muchas naranjas: la segunda rama baja un poco.' },
      voz: 'Sin devolver, la bolsa cambia.',
      leyenda: [{ s: O('naranja'), t: 'la ficha naranja, en las dos ramas' }, { s: 'afuera', t: 'la ficha que ya salió y no vuelve' }, { s: R('P'), t: 'las dos naranjas' }],
      controles: [
        { id: 'modo', etiqueta: 'La primera', opciones: [{ valor: 'sin devolver', texto: 'sin devolver' }, { valor: 'devolviendo', texto: 'devolviendo' }] },
        { id: 'n', etiqueta: 'Naranjas', color: 'c-o', min: 2, max: 6, paso: 1, inicio: 3, decimales: 0 },
        { id: 'b', etiqueta: 'Blancas', min: 3, max: 6, paso: 1, inicio: 3, decimales: 0 },
      ],
      dibujo: v => { const sin = v.modo === 'sin devolver'; return { datos: { escenas: [bolsaSaca(v.n, v.b, sin), arbolNN(v.n, v.b, sin)] }, estado: {} }; },
      lectura: v => { const sin = v.modo === 'sin devolver', T = v.n + v.b, [k, d] = dosN(v.n, v.b, sin); return [O(`${v.n}/${T}`), ' · ', O(sin ? `${v.n - 1}/${T - 1}` : `${v.n}/${T}`), ' = ', R(`P = ${fr(k, d)}`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Una bolsa tiene 4 fichas naranjas y 2 blancas. Sacas una ficha, no la devuelves, y sacas otra. ¿Cuál es la probabilidad de que las dos sean naranjas?',
      datos: ['4 naranjas y 2 blancas.', 'La primera ficha no se devuelve.'],
      voz: '¿Cómo queda la bolsa para la segunda ficha?',
      opciones: [
        { id: 'c', texto: '2/5', correcta: true },
        { id: 'repon', texto: '4/9', error: 'H-REPON', siFuera: 'Multiplicaste bien los dos pasos, pero con 4/6 · 4/6 = 4/9, como si devolvieras la ficha. Sin devolver, la bolsa ya no es la misma.' },
        { id: 'prim', texto: '2/3', error: 'H-PRIM', siFuera: '4/6 = 2/3 es la de la primera ficha, y está bien. Falta que la segunda también salga naranja.' },
        { id: 'seg', texto: '3/5', error: 'H-SEG', siFuera: 'Esa es la de la segunda ficha, después de sacar una naranja. Falta multiplicar por la de la primera.' },
      ],
      dibujo: fig({ escena: 'bolsas', bolsas: [{ fichas: [...fichas(4, 'o'), ...fichas(2, null)] }] }),
      revelar: fig({ escenas: [bolsaSaca(4, 2, true), arbolNN(4, 2, true, '12/30'), nota('4/6 · 3/5')] }),
      coincide: 'Coincide: la primera sale naranja con 4 de 6, y después quedan 3 naranjas de 5.',
      noCoincide: 'Revisemos: si la primera fue naranja y no vuelve, ¿cuántas naranjas quedan?',
    },
    mira: {
      haz: ['Saca la segunda ficha', 'Recorre la rama'],
      pieza: PZ, voz: 'Se multiplica a lo largo de la rama.',
      datos: { escenas: [bolsaSaca(4, 2, false), bolsaSaca(4, 2, true), arbolNN(4, 2, true, '12/30')].map((e, k) => Object.assign(e, k === 0 ? { hasta: 1 } : k === 1 ? { desde: 2, zona: 0 } : { desde: 2, zona: 1 })) },
      pasos: [
        { estado: { corte: 1 }, texto: 'La primera ficha sale naranja con 4 casos de 6.', ecuacion: [O('4/6')] },
        { estado: { corte: 2 }, texto: 'Esa ficha queda afuera. Para la segunda hay 5 fichas y 3 naranjas: la rama dice 3/5.', ecuacion: [O('4/6'), ' · ', O('3/5')] },
        { estado: { corte: 3 }, texto: 'Las dos cosas tienen que pasar, una tras otra: se multiplica a lo largo de la rama.', ecuacion: [O('4/6'), ' · ', O('3/5'), ' = 12/30 = ', R('2/5')] },
      ],
    },
    regla: {
      texto: 'Si dos cosas pasan una tras otra, la probabilidad de las dos es la de la primera por la de la segunda, calculada con lo que quedó después de la primera. Si lo que salió se devuelve, la segunda no cambia: son eventos independientes, y P(A y B) = P(A) · P(B).',
      ecuacion: [...Pr(A, ' y ', B), ' = ', ...Pr(A), ' · ', ...Pr(B, ' | ', A)],
      condicion: 'la segunda probabilidad se calcula con lo que queda después de la primera.',
      voz: 'Uno y luego otro: por, con lo que queda.', dibujo: fig(arbolNN(3, 3, true, '1/5')),
    },
    // Scientific American, «Bring Science Home: Probability and the birthday paradox», página abierta con el buscador el 23
    // dic 2026: con 23 personas hay más o menos 50 % de que dos cumplan el mismo día. La cuenta exacta, sin bisiestos, da
    // 1 − 0,493 ≈ 0,507. https://www.scientificamerican.com/article/bring-science-home-probability-birthday-paradox/
    mundo: {
      hecho: 'Con 23 personas, es probable que dos cumplan igual',
      parrafos: ['Parece que haría falta muchísima gente para que dos personas cumplan años el mismo día. Pero si las personas llegan una tras otra, cada nueva tiene que esquivar los cumpleaños de todas las anteriores, y eso se complica rápido.',
        ['Sin años bisiestos, que 23 personas cumplan en días distintos es un producto de 23 pasos, cada uno con los días que quedan libres:', { linea: ['365/365 · 364/365 · … · 343/365 ≈ ', I('0,493')] }, 'Lo contrario, que al menos dos coincidan, es 1 − 0,493 ≈ 0,507: un poco más de la mitad.']],
      pregunta: { texto: 'Se encuentran dos personas. Sin años bisiestos, ¿qué probabilidad hay de que cumplan años el mismo día?', opciones: [
        { id: 'c', texto: '1/365', correcta: true },
        { id: 'dup', texto: '2/365', error: 'H-DUP', siFuera: 'Contaste un día por cada persona. Pero la primera puede cumplir cualquier día: solo la segunda tiene que caer en ese día.' },
        { id: 'y', texto: '1/133225', error: 'H-Y', siFuera: 'Multiplicaste 1/365 · 1/365 = 1/133225, como si las dos tuvieran que cumplir en un día fijado antes, por ejemplo el 1 de enero.' }],
        porque: 'La primera cumple el día que sea; la segunda tiene que caer en ese mismo día: 1 de 365.' },
      fuente: 'Scientific American, «Bring Science Home: Probability and the birthday paradox»',
    },
    ejemplos: EJ4,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 3, c = caso4(r, t, 'resuelve');
        return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: pasos('Piden la probabilidad de que pasen dos cosas: una y otra.', c.cuenta, t === 2 ? 'Los dos objetos no se influyen: son independientes y se multiplican.' : 'Paso tras paso se multiplica; la segunda con lo que queda. Si hay dos órdenes, se suman.',
            e1('Se multiplica y se simplifica.', solucion4(c).ecuacion), `${fr(c.k, c.n)} es menor que la probabilidad de cada paso solo: pedir dos cosas a la vez es más difícil.`), respuesta: [R(fr(c.k, c.n))] };
      },
    },
    // Tipos (semilla % 3): 0 dos iguales sin devolver · 1 una de cada clase · 2 dos dados independientes.
    ahoraTu: {
      pieza: PZ, voz: '¿Cómo queda todo para el segundo paso?',
      generar(s) {
        const r = azar(s), t = s % 3;
        // Con dos eventos independientes, todo error natural da más que el producto: la correcta queda abajo en ese tipo,
        // y los otros dos tipos la llevan arriba o al medio.
        const { c, ops } = conOpciones(() => caso4(r, t, 'ahora'), c => opciones(fr(c.k, c.n), c.errores, objetivo(s, t === 2 ? ['menor'] : ['mayor', 'medio'])));
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: ops, solucion: solucion4(c) };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 5: de dónde viene un fallado ----------
  // Objeto: una caja de 100 cuadernos, de dos máquinas; los fallados llevan una equis. Cambia: cuánto hace A y qué parte
  // falla en cada máquina (los mismos controles de antes: pa, da, db). · Permanece: 100 cuadernos. · Progresa: los
  // fallados de cada máquina. · Se reserva: A hace 75 y falla 4 % (Predice; el juego va de 10 en 10). · Debe verse:
  // entre los fallados, la máquina chica puede ser la mayoría.
  const fabF = (pa, da, db, o = {}) => Object.assign({ escena: 'fabrica', a: pa, fa: pa * da / 100, fb: (100 - pa) * db / 100 }, o);
  const arbolF = (pa, da, db) => ({ escena: 'arbol', ramas: [
    { t: 'A', p: f(pa / 100), c: 'o', hijos: [{ t: 'fallado', p: f(da / 100), c: 'h', fin: f(pa * da / 10000, 4) }, { t: 'bueno', p: f(1 - da / 100) }] },
    { t: 'B', p: f(1 - pa / 100), c: 'i', hijos: [{ t: 'fallado', p: f(db / 100), c: 'h', fin: f((100 - pa) * db / 10000, 4) }, { t: 'bueno', p: f(1 - db / 100) }] }] });
  const NBS = '\u00a0';
  const pct = x => `${String(+x.toFixed(2)).replace('.', ',')}${NBS}%`;
  const D_TOT = 'P(F) = P(A) · P(F | A) + P(B) · P(F | B).';
  const D_BAYES = 'P(B | F) = P(B) · P(F | B) / P(F).';

  comprobar('ejemplos de la idea 5', [[fr(1 * 3 * 2 + 1 * 1 * 4, 2 * 4 * 2), '5/8'], [fr(6, 14), '3/7'], [Math.round((0.6 * 0.1 + 0.4 * 0.05) * 100) / 100, 0.08], [fr(20, 50), '2/5'], [Math.round((0.3 * 0.8 + 0.7 * 0.2) * 100) / 100, 0.38],
    [fr(24, 38), '12/19'], [fr(4, 2 + 4), '2/3'], [Math.round((0.5 * 0.02 + 0.3 * 0.04 + 0.2 * 0.05) * 1000) / 1000, 0.032], [fr(12, 32), '3/8'], [fr(9, 9 + 99), '1/12'],
    [fr(18, 14 + 18), '9/16'], [fr(12, 12 + 6), '2/3'], [Math.round((0.7 * 0.05 + 0.3 * 0.1) * 1000) / 1000, 0.065], [fr(90, 90 + 90), '1/2'], [fr(1 * 1, 1 * 1 + 2 * 3), '1/7']]);
  const EJ5 = [
    ejemplo({ nivel: 1, titulo: 'Dos cajas', enunciado: 'La caja 1 tiene 3 bolillas blancas y 1 negra; la caja 2, 1 blanca y 1 negra. Se lanza una moneda para elegir la caja y se saca una bolilla. ¿Cuál es la probabilidad de que sea blanca?', datos: [D_TOT.replace(/A/g, 'C1').replace(/B/g, 'C2').replace(/F/g, 'blanca'), 'C1, C2: la caja 1 y la caja 2.'],
      solucion: [e1('Por la caja 1: 1/2 · 3/4 = 3/8. Por la caja 2: 1/2 · 1/2 = 1/4.'), e1('Los dos caminos se suman.', ['3/8 + 2/8 = ', R('5/8')])], respuesta: [R('5/8')] }),
    ejemplo({ nivel: 1, titulo: 'Fallados contados', enunciado: 'La máquina A hizo 120 polos y 6 salieron fallados; la B hizo 80 y 8 salieron fallados. Se toma un polo fallado. ¿Cuál es la probabilidad de que sea de A?', datos: [D_COND],
      solucion: [e1('Lo que se sabe: está fallado. Hay 6 + 8 = 14 fallados y 6 son de A.', ['6/14 = ', R('3/7')])], respuesta: [R('3/7')] }),
    ejemplo({ nivel: 1, titulo: 'Buses tarde', enunciado: 'El 60 % de los buses de una ruta es de la empresa X, que llega tarde el 10 % de las veces; el resto es de Y, que llega tarde el 5 %. ¿Qué probabilidad hay de que un bus llegue tarde?', datos: [D_TOT.replace(/A/g, 'X').replace(/B/g, 'Y').replace(/F/g, 'T'), 'X, Y: las dos empresas. T: el bus llega tarde.'],
      solucion: [e1('X aporta 0,6 · 0,1 = 0,06 y Y aporta 0,4 · 0,05 = 0,02.'), e1('Cada empresa aporta su parte de buses tarde; se suman.', ['0,06 + 0,02 = ', R('0,08')])], respuesta: [R('0,08')] }),
    ejemplo({ nivel: 1, titulo: 'Entre los fallados', enunciado: 'Una caja tiene 50 cuadernos fallados: 20 de la máquina A y 30 de la B. Se saca uno. ¿Cuál es la probabilidad de que sea de A?', datos: [D_LAP],
      solucion: [e1('Aquí ya se cuenta solo entre los fallados.', ['20/50 = ', R('2/5')])], respuesta: [R('2/5')] }),
    ejemplo({ nivel: 1, titulo: 'Lluvia y tráfico', enunciado: 'Un día llueve con probabilidad 0,3. Si llueve, hay tráfico con probabilidad 0,8; si no llueve, 0,2. ¿Cuál es la probabilidad de que haya tráfico?', datos: [D_TOT.replace(/A/g, 'L').replace(/B/g, 'no L').replace(/F/g, 'T'), 'L: llueve. T: hay tráfico.'],
      solucion: [e1('Con lluvia: 0,3 · 0,8 = 0,24. Sin lluvia: 0,7 · 0,2 = 0,14.', ['0,24 + 0,14 = ', R('0,38')])], respuesta: [R('0,38')] }),
    ejemplo({ nivel: 2, titulo: 'Hubo tráfico', enunciado: 'Con los datos de lluvia y tráfico de antes: hoy hubo tráfico. ¿Cuál es la probabilidad de que haya llovido?', datos: ['Llueve: 0,3. Tráfico si llueve: 0,8; si no llueve: 0,2.', 'P(L | T) = P(L) · P(T | L) / P(T), con L lluvia y T tráfico.'],
      solucion: [e1('Hay tráfico con 0,38; de eso, 0,24 viene con lluvia.', ['0,24 ÷ 0,38 = 24/38 = ', R('12/19')])], respuesta: [R('12/19')] }),
    ejemplo({ nivel: 2, titulo: 'Salió roja', enunciado: 'La urna 1 tiene 2 bolillas rojas y 3 azules; la urna 2, 4 rojas y 1 azul. Se elige una urna con una moneda y sale roja. ¿Cuál es la probabilidad de que venga de la urna 2?', datos: [D_TOT.replace(/A/g, 'U1').replace(/B/g, 'U2').replace(/F/g, 'R'), D_BAYES.replace(/B/g, 'U2').replace(/F/g, 'R'), 'U1, U2: la urna 1 y la urna 2. R: sale roja.'],
      solucion: [e1('Roja por la urna 1: 1/2 · 2/5 = 2/10. Por la urna 2: 1/2 · 4/5 = 4/10.'), e1('De las rojas, la parte de la urna 2:', ['4/10 ÷ 6/10 = ', R('2/3')])], respuesta: [R('2/3')] }),
    ejemplo({ nivel: 2, titulo: 'Tres máquinas', enunciado: 'A hace el 50 % de las piezas y falla el 2 %; B hace el 30 % y falla el 4 %; C hace el 20 % y falla el 5 %. ¿Cuál es la probabilidad de que una pieza salga fallada?', datos: ['P(F) se suma por cada máquina: su parte por su falla.', 'F: la pieza sale fallada.'],
      solucion: [e1('Cada máquina aporta su parte.', ['0,5 · 0,02 + 0,3 · 0,04 + 0,2 · 0,05 = 0,01 + 0,012 + 0,01 = ', R('0,032')])], respuesta: [R('0,032')] }),
    ejemplo({ nivel: 2, titulo: 'Tres máquinas, al revés', enunciado: 'Con las tres máquinas de antes, una pieza salió fallada. ¿Cuál es la probabilidad de que la haya hecho B?', datos: ['Del ejemplo anterior: P(F) = 0,032.', D_BAYES, 'F: la pieza sale fallada.'],
      solucion: [e1('B aporta 0,3 · 0,04 = 0,012 de los fallados.'), e1('De todos los fallados, la parte de B:', ['0,012 ÷ 0,032 = 12/32 = ', R('3/8')])], respuesta: [R('3/8')] }),
    ejemplo({ nivel: 2, titulo: 'Una prueba médica', enunciado: 'De 1000 personas, 10 tienen una enfermedad. Una prueba da positivo en 9 de esos 10 y también en 99 de las 990 sanas. Alguien dio positivo. ¿Cuál es la probabilidad de que esté enfermo?', datos: [D_COND],
      solucion: [e1('Dieron positivo 9 + 99 = 108 personas: ese es el total.'), e1('De ellas, 9 están enfermas.', ['9/108 = ', R('1/12')]), e1('Los sanos son tantos que sus positivos equivocados pesan más.')], respuesta: [R('1/12')] }),
    // Nivel 3. Letras de la correcta: D, A, D, C, E.
    ejemplo({ nivel: 3, titulo: 'El turno de la tarde', enunciado: 'El turno mañana hace el 70 % de las piezas y falla el 2 %. El turno tarde hace el 30 % y falla el 6 %. Una pieza salió fallada. ¿Cuál es la probabilidad de que sea del turno tarde?', datos: [D_TOT.replace(/A/g, 'M').replace(/B/g, 'T'), D_BAYES.replace(/B/g, 'T'), 'M: turno mañana. T: turno tarde. F: la pieza sale fallada.'],
      alternativas: ['3/10', '3/50', '1/2', '9/16', '7/16'], correcta: '9/16', errores: { '3/10': 'E-BASE', '3/50': 'E-INV', '1/2': 'E-EQUI', '7/16': 'H-COMP' },
      solucion: [e1('Fallados por la mañana: 0,7 · 0,02 = 0,014. Por la tarde: 0,3 · 0,06 = 0,018.'), e1('De los fallados, la parte de la tarde:', ['0,018 ÷ 0,032 = 18/32 = ', R('9/16')])],
      explica: '3/10 es lo que hace la tarde, sin saber que falló; 3/50 es P(F | tarde); 1/2 supone que cada turno da la mitad de los fallados, y 7/16 es la parte de la mañana.', respuesta: [R('9/16')] }),
    ejemplo({ nivel: 3, titulo: 'De qué academia', enunciado: 'El 40 % de los postulantes viene de la academia A, y de ellos ingresa el 30 %. El 60 % viene de la B, y de ellos ingresa el 10 %. Un postulante ingresó. ¿Cuál es la probabilidad de que venga de A?', datos: [D_TOT.replace(/F/g, 'I'), D_BAYES.replace(/B/g, 'A').replace(/F/g, 'I'), 'A, B: las dos academias. I: el postulante ingresa.'],
      alternativas: ['2/3', '2/5', '3/10', '1/2', '1/3'], correcta: '2/3', errores: { '2/5': 'E-BASE', '3/10': 'E-INV', '1/2': 'E-EQUI', '1/3': 'H-COMP' },
      solucion: [e1('Ingresan de A: 0,4 · 0,3 = 0,12. De B: 0,6 · 0,1 = 0,06.'), e1('De los que ingresaron, la parte de A:', ['0,12 ÷ 0,18 = ', R('2/3')])],
      explica: '2/5 es la parte de A entre todos los postulantes; 3/10 es la de ingresar viniendo de A; 1/2 reparte mitad y mitad, y 1/3 es la parte de B.', respuesta: [R('2/3')] }),
    ejemplo({ nivel: 3, titulo: 'Todos los fallados', enunciado: 'A hace el 70 % de los cuadernos y falla el 5 %; B hace el 30 % y falla el 10 %. ¿Cuál es la probabilidad de que un cuaderno salga fallado?', datos: [D_TOT, 'A, B: las dos máquinas. F: el cuaderno sale fallado.'],
      alternativas: ['0,075', '0,15', '0,035', '0,065', '0,05'], correcta: '0,065', errores: { '0,075': 'H-PROM', '0,15': 'H-DUP', '0,035': 'H-PARC', '0,05': 'H-PARC' },
      solucion: [e1('A aporta 0,7 · 0,05 = 0,035 y B aporta 0,3 · 0,1 = 0,03.'), e1('Los aportes se suman.', ['0,035 + 0,03 = ', R('0,065')])],
      explica: '0,075 promedia 5 % y 10 % sin pesar cuánto hace cada máquina; 0,15 suma los dos porcentajes; 0,035 cuenta solo los de A, y 0,05 usa la falla de A para todo.', respuesta: [R('0,065')] }),
    ejemplo({ nivel: 3, titulo: 'Un positivo', enunciado: 'De 1000 personas, 100 tienen una infección. Una prueba da positivo en el 90 % de los infectados y en el 10 % de los sanos. Alguien dio positivo. ¿Cuál es la probabilidad de que esté infectado?', datos: [D_COND],
      alternativas: ['9/10', '1/10', '1/2', '9/100', '9/50'], correcta: '1/2', errores: { '9/10': 'E-INV', '1/10': 'E-BASE', '9/100': 'E-CON', '9/50': 'H-TOT' },
      solucion: [e1('Positivos infectados: 90 de 100. Positivos sanos: 10 % de 900 = 90.'), e1('De los 180 positivos, 90 están infectados.', ['90/180 = ', R('1/2')])],
      explica: '9/10 es la de dar positivo estando infectado; 1/10 es la de estar infectado sin saber nada; 9/100 divide 90 entre las 1000 personas, y 9/50 es la de dar positivo: 180 de 1000.', respuesta: [R('1/2')] }),
    ejemplo({ nivel: 3, titulo: 'Salió azul', enunciado: 'Se lanza un dado: con 1 o 2 se usa la urna 1 (3 rojas y 1 azul); si no, la urna 2 (1 roja y 3 azules). Salió azul. ¿Qué probabilidad hay de que venga de la urna 1?', datos: [D_TOT.replace(/A/g, 'U1').replace(/B/g, 'U2').replace(/F/g, 'Z'), D_BAYES.replace(/B/g, 'U1').replace(/F/g, 'Z'), 'U1, U2: la urna 1 y la urna 2. Z: sale azul.'],
      alternativas: ['1/3', '1/4', '1/2', '6/7', '1/7'], correcta: '1/7', errores: { '1/3': 'E-BASE', '1/4': 'E-INV', '1/2': 'E-EQUI', '6/7': 'H-COMP' },
      solucion: [e1('Azul por la urna 1: 1/3 · 1/4 = 1/12. Por la urna 2: 2/3 · 3/4 = 6/12.'), e1('De las azules, la parte de la urna 1:', ['1/12 ÷ 7/12 = ', R('1/7')])],
      explica: '1/3 es la de elegir la urna 1 sin saber el color; 1/4 es la de azul en la urna 1; 1/2 supone las dos urnas igual de probables, y 6/7 es la parte de la urna 2.', respuesta: [R('1/7')] }),
  ];

  const ORIGEN = { ahora: [['máquina', 'A', 'B', 'cuadernos', 'fallado'], ['proveedor', 'A', 'B', 'mangos', 'malogrado']], resuelve: [['turno', 'mañana', 'tarde', 'piezas', 'fallada'], ['planta', 'norte', 'sur', 'botellas', 'rajada']] };
  function caso5(r, t, lista) {
    if (t === 2) {
      const r1 = r.ent(1, 5), a1 = r.ent(1, 5), r2 = r.ent(1, 5), a2 = r.ent(1, 5), T1 = r1 + a1, T2 = r2 + a2;
      if (r1 * T2 === r2 * T1) return null;
      const p1 = { n: r1 * T2, d: T1 * T2 }, p2 = { n: r2 * T1, d: T1 * T2 }, k = p1.n, n = p1.n + p2.n;
      return { pregunta: `La urna 1 tiene ${r1} ${r1 === 1 ? 'bolilla roja' : 'bolillas rojas'} y ${pl(a1, 'azul', 'azules')}; la urna 2, ${pl(r2, 'roja', 'rojas')} y ${pl(a2, 'azul', 'azules')}. Se elige la urna con una moneda y sale roja. ¿Cuál es la probabilidad de que venga de la urna 1?`, datos: [D_BAYES.replace(/B/g, 'U').replace(/F/g, 'R'), 'U: urna 1. R: sale roja.'], k, n,
        cuenta: ['Roja por la urna 1: ', O(`1/2 · ${r1}/${T1}`), '. Por la urna 2: ', I(`1/2 · ${r2}/${T2}`), '.'], urnas: true,
        dice: `Roja por la urna 1: 1/2 · ${r1}/${T1}. Por la urna 2: 1/2 · ${r2}/${T2}. El 1/2 de la moneda está en los dos caminos y se cancela al dividir.`, suma: [`${r1}/${T1} ÷ (${r1}/${T1} + ${r2}/${T2})`],
        errores: [
          { id: 'base', error: 'E-BASE', texto: '1/2', siFuera: () => 'La moneda elige cada urna con 1/2, sí. Pero ya sabes que salió roja, y una urna tiene más rojas que la otra.' },
          { id: 'inv', error: 'E-INV', texto: fr(r1, T1), siFuera: v => `${v} es la de sacar roja de la urna 1. Se pregunta al revés: sabiendo que salió roja, de qué urna viene.` },
          { id: 'comp', error: 'H-COMP', texto: fr(p2.n, n), siFuera: v => `Calculaste bien el total de rojas, pero ${v} es la parte de la urna 2.` },
          { id: 'tot', error: 'H-TOT', texto: fr(p1.n + p2.n, 2 * T1 * T2), siFuera: v => `${v} es la de que salga roja. Falta mirar qué parte de esa probabilidad viene de la urna 1.` },
        ] };
    }
    const [que, a, b, cosas, mal] = r.de(ORIGEN[lista]), pa = r.de([40, 50, 60, 70, 80]), da = r.de([2, 4, 5, 10]), db = r.de([5, 10, 15, 20]), fa = pa * da, fb = (100 - pa) * db, art = cosas === 'mangos' ? 'los' : (cosas === 'cuadernos' ? 'los' : 'las');
    if (da === db) return null;
    const el = que === 'máquina' || que === 'planta' ? 'la' : 'el', El = el === 'la' ? 'La' : 'El', del = el === 'la' ? 'de la' : 'del';
    const enun = `${El} ${que} ${a} da el ${pa} % de ${art} ${cosas}, y el ${da} % de lo suyo sale ${mal}; ${el} ${b} da el resto, y el ${db} % sale ${mal}.`;
    if (t === 0) {
      return { pregunta: `${enun} ¿Qué probabilidad hay de que uno salga ${mal}?`.replace(/de que uno salga/, cosas === 'piezas' || cosas === 'botellas' ? 'de que una salga' : 'de que uno salga'), datos: [D_TOT, `A: ${el} ${que} ${a}. B: ${el} ${que} ${b}. F: sale ${mal}.`], pct: true, v: (fa + fb) / 100, texto: pct((fa + fb) / 100),
        cuenta: [`Aporta ${a}: `, O(`${pa} % · ${da} %`), `. Aporta ${b}: `, I(`${100 - pa} % · ${db} %`), '.'], suma: [`${f(pa / 100)} · ${f(da / 100)} + ${f(1 - pa / 100)} · ${f(db / 100)} = ${f((fa + fb) / 10000, 4)}`],
        errores: [
          { id: 'prom', error: 'H-PROM', texto: pct((da + db) / 2), siFuera: v => `Promediaste ${da} % y ${db} %, y eso da ${v}. Pero los dos no dan la misma cantidad: cada porcentaje pesa según lo que da cada uno.` },
          { id: 'suma', error: 'H-DUP', texto: pct(da + db), siFuera: v => `Sumaste ${da} % + ${db} % = ${v}. Cada porcentaje es de su parte, no del total.` },
          { id: 'parc', error: 'H-PARC', texto: pct(fa / 100), siFuera: v => `${v} es lo que aporta ${a}, y está bien. Falta sumar lo que aporta ${b}.` },
          { id: 'parcb', error: 'H-PARC', texto: pct(fb / 100), siFuera: v => `${v} es lo que aporta ${b}, y está bien. Falta sumar lo que aporta ${a}.` },
          { id: 'todob', error: 'H-PARC', texto: pct(db), siFuera: v => `Usaste el ${db} % de ${b} para todo. Pero ${b} da solo el ${100 - pa} %; lo de ${a} sale ${mal} con otro porcentaje.` },
          { id: 'todoa', error: 'H-PARC', texto: pct(da), siFuera: v => `Usaste el ${da} % de ${a} para todo. Pero ${a} da solo el ${pa} %; lo de ${b} sale ${mal} con otro porcentaje.` },
        ] };
    }
    return { pregunta: `${enun} Uno salió ${mal}. ¿Qué probabilidad hay de que venga ${del} ${que} ${b}?`.replace(/Uno salió/, cosas === 'piezas' || cosas === 'botellas' ? 'Una salió' : 'Uno salió'), datos: [D_TOT, D_BAYES, `A: ${el} ${que} ${a}. B: ${el} ${que} ${b}. F: sale ${mal}.`], dibujo: lista === 'ahora' && que === 'máquina' && fa % 100 === 0 && fb % 100 === 0 ? fig(fabF(pa, da, db, { marcas: false })) : undefined, k: fb, n: fa + fb,
      cuenta: [`De cada 10 000: ${a} aporta `, O(fa), ` ${mal}s y ${b}, `, I(fb), '.'],
      dice: `De cada 10 000 ${cosas}, ${a} aporta ${fa} ${mal}s y ${b}, ${fb}. En total, ${fa + fb}: se ve qué parte viene de ${b}.`, suma: [`${fb} ÷ (${fa} + ${fb})`],
      errores: [
        { id: 'base', error: 'E-BASE', texto: fr(100 - pa, 100), siFuera: v => `${v} es lo que da ${b} de todo. Pero ya sabes que salió ${mal}, y eso cambia el total.` },
        { id: 'inv', error: 'E-INV', texto: fr(db, 100), siFuera: v => `${v} es la parte de lo de ${b} que sale ${mal}. Se pregunta al revés: entre los ${mal}s, qué parte es de ${b}.` },
        { id: 'mitad', error: 'E-EQUI', texto: '1/2', siFuera: () => `Dos orígenes no dan mitad y mitad de los ${mal}s: hay que pesar cuánto aporta cada uno.` },
        { id: 'comp', error: 'H-COMP', texto: fr(fa, fa + fb), siFuera: v => `Calculaste bien el total, pero ${v} es la parte de ${a}.` },
      ] };
  }
  const solucion5 = c => ({ texto: c.pct ? 'Cada origen aporta su parte por su porcentaje; se suman.' : c.dice, ecuacion: c.pct ? [...c.suma, SEP, R(c.texto)] : [...c.suma, ' = ', R(fr(c.k, c.n))] });
  const texto5 = c => (c.pct ? c.texto : fr(c.k, c.n));

  const G5 = [
    { termino: 'probabilidad total', def: 'Suma de lo que aporta cada caso: la probabilidad del caso por la del evento dentro de él.', simple: 'Sumar lo que aporta cada camino.',
      ejemplos: ['Fallados: 0,6 · 0,1 + 0,4 · 0,05.', 'Dos cajas elegidas con moneda: 1/2 · 3/4 + 1/2 · 1/2.', 'Tráfico con lluvia y sin lluvia.'], ver: ['teorema de Bayes'] },
    { termino: 'teorema de Bayes', formas: ['teorema de Bayes', 'Bayes'], def: 'Regla para mirar al revés: sabiendo el resultado, qué parte de él vino de cada caso.', simple: 'Ver de dónde vino lo que salió.',
      ejemplos: ['De 14 polos fallados, 6 son de A: 3/7.', 'Hubo tráfico; ¿llovió? 0,24 ÷ 0,38.', 'Dio positivo; ¿está enfermo?'], ver: ['probabilidad total', 'probabilidad condicional'] },
  ];
  const bayes = {
    id: 'bayes', titulo: 'De dónde viene un fallado', pregunta: 'Si un cuaderno salió fallado, ¿de qué máquina es más probable que venga?',
    temas: ['Probabilidad total y Bayes'], pieza: PZ,
    aprendizaje: 'La probabilidad total suma lo que aporta cada origen; Bayes mira al revés: qué parte de lo que salió viene de cada origen.',
    actividad: 'Cambiar dos máquinas y contar de cuál vienen los cuadernos fallados.',
    lee: { tarjetas: [
      { titulo: 'Dos máquinas', texto: 'Una fábrica de cuadernos tiene dos máquinas. La máquina A es grande y hace la mayoría; la B es vieja y hace pocos. De cada máquina sale fallada una parte de lo que hace. Todo cae en la misma caja.' },
      { titulo: 'La pregunta al revés', texto: 'Un día, un cliente reclama por un cuaderno fallado. ¿De qué máquina viene? No basta con saber cuál hace más: hay que contar cuántos fallados aporta cada una. Primero se juntan todos los fallados; después se mira qué parte vino de cada máquina.' },
      { titulo: 'La caja de cien', texto: 'Al jugar vas a ver 100 cuadernos: los naranjas son de A y los turquesa, de B. Los fallados llevan una equis. Cambia cuánto hace A y qué parte falla en cada máquina.', pieza: PZ, dibujo: fig(fabF(60, 10, 20)) },
    ] },
    juega: {
      pieza: PZ, consigna: 'De 100 cuadernos, A hace unos y B el resto. La equis marca los fallados. Mira de qué máquina vienen.',
      mision: { texto: 'Logra que la mitad de los fallados venga de B, aunque B haga menos.', logrado: v => v.pa > 50 && v.pa * v.da === (100 - v.pa) * v.db, bien: 'Listo: A hace 60 y falla 12; B hace 40 y también falla 12.', pista: 'B hace menos cuadernos: para igualar, B tiene que fallar más que A.' },
      voz: 'Lo que importa es cuántos fallados hace cada una.',
      leyenda: [{ s: O('naranja'), t: 'cuadernos de la máquina A' }, { s: I('turquesa'), t: 'cuadernos de la máquina B' }, { s: H('equis'), t: 'los fallados: lo que se sabe' }, { s: R('P'), t: 'fallados de B entre todos los fallados' }],
      controles: [
        { id: 'pa', etiqueta: 'Hace A', color: 'c-o', min: 20, max: 80, paso: 10, inicio: 60, unidad: '', decimales: 0 },
        { id: 'da', etiqueta: 'Falla A', color: 'c-o', min: 10, max: 30, paso: 10, inicio: 10, unidad: '%', decimales: 0 },
        { id: 'db', etiqueta: 'Falla B', color: 'c-i', min: 10, max: 30, paso: 10, inicio: 20, unidad: '%', decimales: 0 },
      ],
      dibujo: v => ({ datos: fabF(v.pa, v.da, v.db), estado: {} }),
      lectura: v => { const fa = v.pa * v.da / 100, fb = (100 - v.pa) * v.db / 100; return [I(`${fb} de B`), ' entre ', H(`${fa + fb} fallados`), ': ', R(`P = ${fr(fb, fa + fb)}`)]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'La máquina A hace el 75 % de los cuadernos y falla el 4 %. La B hace el 25 % y falla el 20 %. Un cuaderno salió fallado. ¿Qué probabilidad hay de que sea de B?',
      datos: ['A: 75 % de los cuadernos; falla el 4 % de los suyos.', 'B: 25 % de los cuadernos; falla el 20 % de los suyos.'],
      voz: '¿Cuántos fallados hace cada máquina?',
      opciones: [
        { id: 'c', texto: `62,5${NBS}%`, correcta: true },
        { id: 'base', texto: `25${NBS}%`, error: 'E-BASE', siFuera: 'Es cierto que B hace el 25 % de todo. Pero ya sabes que este cuaderno salió fallado, y B falla mucho más que A.' },
        { id: 'inv', texto: `20${NBS}%`, error: 'E-INV', siFuera: '20 % es la parte de los cuadernos de B que sale fallada. Se pregunta al revés: entre los fallados, qué parte es de B.' },
        { id: 'mitad', texto: `50${NBS}%`, error: 'E-EQUI', siFuera: 'Dos máquinas no dan mitad y mitad de los fallados. Hay que contar cuántos fallados hace cada una.' },
      ],
      dibujo: fig(fabF(75, 4, 20, { marcas: false })),
      revelar: fig({ escenas: [fabF(75, 4, 20), nota('8 fallados: 3 de A y 5 de B')] }),
      coincide: 'Coincide: de cada 100 cuadernos, A falla 3 y B falla 5. De los 8 fallados, 5 son de B.',
      noCoincide: 'Revisemos: de 100 cuadernos, ¿cuántos fallados hace A y cuántos hace B?',
    },
    mira: {
      haz: ['Suma los fallados', 'Quédate con los fallados'],
      pieza: PZ, voz: 'Primero todos los fallados; después, la parte de B.',
      datos: { escenas: [fabF(75, 4, 20, { marcas: false, hasta: 0 }), fabF(75, 4, 20, { desde: 1, zona: 0 }), Object.assign(arbolF(75, 4, 20), { desde: 2, zona: 1 }), nota('5 de 8', 'f', { desde: 3, zona: 2 })] },
      pasos: [
        { estado: { corte: 1 }, texto: 'De 100 cuadernos, A hace 75 y falla el 4 %: 3 fallados. B hace 25 y falla el 20 %: 5 fallados.', ecuacion: [O('75 · 0,04 = 3'), SEP, I('25 · 0,2 = 5')] },
        { estado: { corte: 2 }, texto: 'La probabilidad total de un fallado suma lo que aporta cada máquina.', ecuacion: [...Pr(H('F')), ' = 0,75 · 0,04 + 0,25 · 0,2 = 0,08'] },
        { estado: { corte: 3 }, texto: 'Se sabe que salió fallado: el total son los 8 fallados, y 5 vienen de B.', ecuacion: [...Pr(B, ' | ', H('F')), ' = ', Fr(5, 8), ' = ', R(`62,5${NBS}%`)] },
      ],
    },
    regla: {
      texto: 'Si un resultado F puede venir de varios orígenes que no se mezclan, su probabilidad total suma lo que aporta cada uno: la probabilidad del origen por la de F dentro de él. Con dos máquinas, P(F) = P(A) · P(F | A) + P(B) · P(F | B). Bayes mira al revés: qué parte de F vino de B.',
      ecuacion: [...Pr(B, ' | ', H('F')), ' = ', { frac: [['P(', B, ') · P(', H('F'), ' | ', B, ')'], ['P(', H('F'), ')']] }],
      condicion: 'los orígenes no se mezclan y juntos son todo. P(F | B) y P(B | F) son preguntas distintas.',
      voz: 'Primero todo lo que salió; después, de dónde.', dibujo: fig({ escenas: [fabF(60, 10, 20), arbolF(60, 10, 20)] }),
    },
    // Segunda lectura (24 dic 2026, texto completo en archive.org, pubmed-PMC3595632): Shah y otros, Iranian J. Public
    // Health 42 (2013): cerca de 8 % entre europeos y entre varones de Bélgica y EE. UU.; mujeres de Dinamarca, 0,54 %.
    // MedlinePlus Genetics (Biblioteca Nacional de Medicina de EE. UU.), «Color vision deficiency», página abierta con el
    // buscador el 23 dic 2026: «Among populations with Northern European ancestry, it occurs in about 1 in 12 males and
    // 1 in 200 females.» https://medlineplus.gov/genetics/condition/color-vision-deficiency/
    mundo: {
      hecho: 'De cada 53 daltónicos, unos 50 son varones',
      parrafos: ['El daltonismo rojo-verde hace que una persona confunda esos dos colores. En las poblaciones de origen europeo del norte lo tiene más o menos 1 de cada 12 varones, pero solo 1 de cada 200 mujeres.',
        ['En un grupo de 1200 varones y 1200 mujeres se esperan 100 daltónicos varones y 6 mujeres. Mirando al revés, desde los daltónicos:', { linea: [...Pr(I('varón'), ' | ', H('daltónico')), ' = ', Fr(100, 106), ' ≈ ', R('0,94')] }, 'Casi todo daltónico es varón, aunque haya tantas mujeres como varones.']],
      pregunta: { texto: 'En ese grupo de 1200 varones y 1200 mujeres, ¿cuántos daltónicos se esperan en total?', opciones: [
        { id: 'c', texto: '106', correcta: true },
        { id: 'parc', texto: '100', error: 'H-PARC', siFuera: 'Contaste bien a los varones daltónicos, y eso da 100. Faltan las mujeres daltónicas: una de cada 200.' },
        { id: 'prom', texto: '53', error: 'H-PROM', siFuera: 'Esa cuenta sirve para 600 varones y 600 mujeres. Aquí hay 1200 de cada uno.' }],
        porque: 'Se suma lo que aporta cada grupo: 1200 · 1/12 + 1200 · 1/200 = 100 + 6 = 106.' },
      fuente: 'MedlinePlus Genetics (Biblioteca Nacional de Medicina de EE. UU.), «Color vision deficiency»',
    },
    ejemplos: EJ5,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = (s + 1) % 3; let c; do c = caso5(r, t, 'resuelve'); while (!c);
        return { enunciado: c.pregunta, datos: c.datos, dibujo: c.dibujo,
          pasos: pasos(t === 0 ? 'Piden la probabilidad total de que salga mal, venga de donde venga.' : 'Piden la pregunta al revés: ya salió el resultado, ¿de dónde viene?', c.cuenta, t === 0 ? 'Cada origen aporta su parte por su porcentaje, y los aportes se suman.' : 'Lo que se sabe es el total; dentro de él se ve qué parte aporta el origen pedido.',
            e1(c.urnas ? 'El 1/2 de la moneda está en los dos caminos y se cancela al dividir.' : 'Se hace la cuenta.', solucion5(c).ecuacion), t === 0 ? `${texto5(c)} queda entre los dos porcentajes, más cerca del de quien da más.`
              : c.urnas ? `${texto5(c)} no es 1/2: la moneda elige las urnas por igual, pero una tiene más rojas que la otra.` : `${texto5(c)} no es la parte que da ese origen de todo: pesa también cuánto sale mal en cada uno.`), respuesta: [R(texto5(c))] };
      },
    },
    // Tipos ((semilla + 1) % 3): 0 probabilidad total con porcentajes · 1 Bayes con dos orígenes · 2 dos urnas elegidas con
    // moneda. Dos de cada tres casos son Bayes al revés, y la semilla 0, lo primero que se ve, también (lector en frío).
    ahoraTu: {
      pieza: PZ, voz: '¿Cuánto aporta cada origen?',
      generar(s) {
        const r = azar(s), t = (s + 1) % 3;
        const { c, ops } = conOpciones(() => caso5(r, t, 'ahora'), c => opciones(texto5(c), c.errores, objetivo(s)));
        return { pregunta: c.pregunta, datos: c.datos, dibujo: c.dibujo, opciones: ops, solucion: solucion5(c) };
      },
    },
  };

  // ====================================================================================================================
  // ---------- Idea 6: el promedio a la larga ----------
  // Objeto: una ruleta que paga 0 soles la mitad de las veces, 2 soles un tercio y un premio un sexto. Cambia: el premio
  // (el mismo control g de antes). · Permanece: el tamaño de cada sector, que es su probabilidad. · Progresa: lo que
  // aporta cada sector. · Se reserva: el dado común, cuya esperanza no es una cara (Predice, la misma de antes). ·
  // Debe verse: un premio raro puede pesar mucho; la esperanza no tiene que ser un valor que salga.
  // Exacto: decimal si tiene a lo más dos cifras decimales; si no, fracción (20/3, no 6,67).
  const num = x => { const a = Math.abs(x), s = x < 0 ? '−' : ''; if (Math.abs(a * 100 - Math.round(a * 100)) < 1e-9) return s + f(a, 2); for (let d = 2; d <= 60; d++) if (Math.abs(a * d - Math.round(a * d)) < 1e-9) return s + `${Math.round(a * d)}/${d}`; return s + f(a, 2); };
  const soles = x => `${num(x)} ${Math.abs(x) === 1 ? 'sol' : 'soles'}`;
  const ruletaF = g => ({ escena: 'ruleta', sectores: [{ p: 1 / 2, t: 'S/ 0', q: '1/2', c: 'o' }, { p: 1 / 3, t: 'S/ 2', q: '1/3', c: 'o' }, { p: 1 / 6, t: `S/ ${g}`, q: '1/6', c: 'o' }] });
  const caras6 = (pie = true) => ({ escena: 'caras', caras: [1, 2, 3, 4, 5, 6], pie: pie ? Array(6).fill('1/6') : undefined });
  const D_ESP = 'E[X] = suma de cada valor x por su probabilidad.';
  // Opciones de valor (no son probabilidades): la correcta y los errores con un valor distinto.
  function opcionesV(correcta, distractores, fmt, obj) {
    const vistos = new Set([correcta.toFixed(9)]), lista = [];
    for (const z of distractores) {
      if (!Number.isFinite(z.valor) || vistos.has(z.valor.toFixed(9))) continue;
      vistos.add(z.valor.toFixed(9)); lista.push(Object.assign({}, z, { _v: z.valor }));
    }
    const { tres, logro } = elegir(correcta, lista, obj);
    const ops = [{ id: 'c', texto: fmt(correcta), correcta: true, _v: correcta }].concat(tres.map(z => ({ id: z.id, texto: fmt(z.valor), error: z.error, siFuera: z.siFuera(fmt(z.valor)), _v: z.valor })));
    ops.logro = logro;
    return ops;
  }

  comprobar('ejemplos de la idea 6', [[(1 + 2 + 3 + 4) / 4, 2.5], [200 / 100, 2], [4 / 2 - 2 / 2, 1], [Math.round((1 * 0.2 + 2 * 0.5 + 3 * 0.3) * 10) / 10, 2.1], [0 / 4 + 1 / 2 + 2 / 4, 1],
    [12 / 6 - 3, -1], [30 / 6, 5], [0 / 4 + 1 / 2 + 2 / 4, 1], [Math.round((10 * 0.3 + 20 * 0.2) * 10) / 10, 7], [4 / 5 - 4 / 5, 0],
    [2 / 2 + 3 / 3 + 12 / 6, 4], [15 * 2 / 6 - 4, 1], [3 / 2, 1.5], [2 / 2 + 5 / 4 + 7 / 4, 4], [50 - 2000 * 0.01, 30]]);
  const EJ6 = [
    ejemplo({ nivel: 1, titulo: 'Dado de cuatro caras', enunciado: 'Un dado de cuatro caras tiene los números 1, 2, 3 y 4, igual de probables. X es el número que sale. ¿Cuánto vale E[X]?', datos: [D_ESP],
      solucion: [e1('Cada cara tiene probabilidad 1/4, así que cada número se multiplica por 1/4.', ['(1 + 2 + 3 + 4) · 1/4 = 10/4 = ', R('2,5')])], respuesta: [R('2,5')] }),
    ejemplo({ nivel: 1, titulo: 'Una rifa', enunciado: 'Una rifa vende 100 boletos y tiene un solo premio de 200 soles. Compras un boleto. ¿Cuánto vale en promedio el premio que recibes?', datos: [D_ESP],
      solucion: [e1('Recibes 200 soles con 1/100 y 0 soles con 99/100.', ['200 · 1/100 + 0 = ', R(2)])], respuesta: [R('2 soles')] }),
    ejemplo({ nivel: 1, titulo: 'La moneda que paga', enunciado: 'Si una moneda sale cara ganas 4 soles; si sale sello pierdes 2 soles. ¿Cuánto ganas en promedio por jugada?', datos: [D_ESP, 'Cara y sello, igual de probables.'],
      solucion: [e1('Ganar 4 y perder 2 pesan 1/2 cada uno.', ['4 · 1/2 + (−2) · 1/2 = 2 − 1 = ', R(1)])], respuesta: [R('1 sol')] }),
    ejemplo({ nivel: 1, titulo: 'Con una tabla', enunciado: 'X vale 1, 2 o 3 con probabilidades 0,2; 0,5 y 0,3. ¿Cuánto vale E[X]?', datos: [D_ESP],
      solucion: [e1('Cada valor por su probabilidad, y se suma.', ['1 · 0,2 + 2 · 0,5 + 3 · 0,3 = 0,2 + 1 + 0,9 = ', R('2,1')])], respuesta: [R('2,1')] }),
    ejemplo({ nivel: 1, titulo: 'Tortas vendidas', enunciado: 'Una tienda vende cada día 0, 1 o 2 tortas, con probabilidades 1/4, 1/2 y 1/4. ¿Cuántas tortas vende en promedio por día?', datos: [D_ESP],
      solucion: [e1('Cada cantidad por su probabilidad.', ['0 · 1/4 + 1 · 1/2 + 2 · 1/4 = ', R(1)])], respuesta: [R('1 torta')] }),
    ejemplo({ nivel: 2, titulo: 'Pagas por jugar', enunciado: 'Pagas 3 soles por lanzar un dado. Si sale 6, recibes 12 soles; si no, nada. ¿Cuánto ganas en promedio por juego?', datos: [D_DADO, D_ESP],
      solucion: [e1('El premio aporta 12 · 1/6 = 2 soles por juego. Pero cada juego cuesta 3.', ['2 − 3 = ', R('−1')]), e1('A la larga, pierdes 1 sol por juego.')], respuesta: [R('−1 sol')] }),
    ejemplo({ nivel: 2, titulo: 'Un juego justo', enunciado: 'Un juego paga 30 soles si un dado sale 6, y nada si no. ¿Cuánto debería costar jugar para que, a la larga, nadie gane ni pierda?', datos: [D_DADO, D_ESP],
      solucion: [e1('El premio vale en promedio 30 · 1/6 por juego. El precio justo es ese promedio.', ['30 · 1/6 = ', R(5)])], respuesta: [R('5 soles')] }),
    ejemplo({ nivel: 2, titulo: 'Caras en dos monedas', enunciado: 'Se lanzan dos monedas y X es la cantidad de caras. ¿Cuánto vale E[X]?', datos: [D_ESP, 'Cada moneda cae cara o sello, igual de probables.'],
      solucion: [e1('X vale 0 con 1/4 (SS), 1 con 2/4 (CS y SC) y 2 con 1/4 (CC).', ['0 · 1/4 + 1 · 2/4 + 2 · 1/4 = ', R(1)])], respuesta: [R('1 cara')] }),
    ejemplo({ nivel: 2, titulo: 'Falta una probabilidad', enunciado: 'X vale 0, 10 o 20. P(X = 0) = 0,5 y P(X = 10) = 0,3. ¿Cuánto vale E[X]?', datos: [D_ESP, 'Las probabilidades de todos los valores suman 1.'],
      solucion: [e1('La que falta: 1 − 0,5 − 0,3 = 0,2.'), e1('Ahora cada valor por su probabilidad.', ['0 + 10 · 0,3 + 20 · 0,2 = 3 + 4 = ', R(7)])], respuesta: [R('7')] }),
    ejemplo({ nivel: 2, titulo: 'Marcar al azar', enunciado: 'Una pregunta tiene 5 alternativas. Si aciertas ganas 4 puntos y si fallas pierdes 1. Si marcas al azar, ¿cuántos puntos ganas en promedio?', datos: [D_ESP, 'Al azar, cada alternativa tiene 1/5.'],
      solucion: [e1('Aciertas con 1/5 y fallas con 4/5.', ['4 · 1/5 + (−1) · 4/5 = 4/5 − 4/5 = ', R(0)]), e1('Así puesto, adivinar no ayuda ni perjudica a la larga.')], respuesta: [R('0 puntos')] }),
    // Nivel 3. Letras de la correcta: A, B, C, D, E.
    ejemplo({ nivel: 3, titulo: 'La ruleta de colores', enunciado: 'Una ruleta paga 2 soles en rojo, que ocupa 1/2; 3 soles en azul, que ocupa 1/3, y 12 soles en verde, que ocupa 1/6. ¿Cuánto paga en promedio por jugada?', datos: [D_ESP], noProb: true, figura: fig({ escena: 'ruleta', sectores: [{ p: 1 / 2, t: 'S/ 2', q: 'rojo, 1/2', c: 'o' }, { p: 1 / 3, t: 'S/ 3', q: 'azul, 1/3', c: 'o' }, { p: 1 / 6, t: 'S/ 12', q: 'verde, 1/6', c: 'o' }] }),
      alternativas: ['4', '17/3', '17', '2', '12'], correcta: '4', errores: { '17/3': 'H-PROM', 17: 'H-SUMA', 2: 'H-MODA', 12: 'H-MAX' },
      solucion: [e1('Cada pago por su probabilidad: 2 · 1/2 = 1, 3 · 1/3 = 1 y 12 · 1/6 = 2.'), e1('Se suman los aportes.', ['1 + 1 + 2 = ', R(4)])],
      explica: '17/3 promedia 2, 3 y 12 sin pesar; 17 los suma; 2 es el pago más probable, y 12 es el pago más alto.', respuesta: [R('4 soles')] }),
    ejemplo({ nivel: 3, titulo: 'Cinco o seis', enunciado: 'Pagas 4 soles por lanzar un dado. Si sale 5 o 6 recibes 15 soles; si no, nada. ¿Cuánto ganas en promedio por juego?', datos: [D_DADO, D_ESP], noProb: true,
      alternativas: ['5', '1', '11', '−1', '11/3'], correcta: '1', errores: { 5: 'H-SIN', 11: 'H-PREMIO', '−1': 'H-SIGNO', '11/3': 'H-PARC' },
      solucion: [e1('Recibes 15 con probabilidad 2/6 = 1/3.', ['15 · 1/3 = 5']), e1('Se descuenta lo que pagas.', ['5 − 4 = ', R(1)])],
      explica: '5 olvida descontar los 4 soles; 11 es lo que ganas solo cuando sale 5 o 6; −1 resta al revés, y 11/3 descuenta los 4 soles solo cuando ganas: (15 − 4) · 1/3.', respuesta: [R('1 sol')] }),
    ejemplo({ nivel: 3, titulo: 'Caras en tres monedas', enunciado: 'Se lanzan tres monedas y X es la cantidad de caras. ¿Cuánto vale E[X]?', datos: [D_ESP, 'Cada moneda cae cara o sello, igual de probables.'], noProb: true,
      alternativas: ['1', '3/8', '3/2', '3', '1/2'], correcta: '3/2', errores: { 1: 'H-MODA', '3/8': 'H-TOT', 3: 'H-MAX', '1/2': 'H-TOT' },
      solucion: [e1('X vale 0, 1, 2 o 3 con 1/8, 3/8, 3/8 y 1/8.'), e1('Cada valor por su probabilidad.', ['0 + 3/8 + 6/8 + 3/8 = 12/8 = ', R('3/2')])],
      explica: '1 es uno de los dos valores más probables, pero no el promedio; 3/8 es la probabilidad de sacar una sola cara, no un valor de X; 3 es el valor más alto, y 1/2 es la probabilidad de cara de una sola moneda.', respuesta: [R('3/2')] }),
    ejemplo({ nivel: 3, titulo: 'El valor que falta', enunciado: 'X vale 2 con probabilidad 1/2, 5 con 1/4 y un número a con 1/4. Si E[X] = 4, ¿cuánto vale a?', datos: [D_ESP], noProb: true,
      alternativas: ['11', '1,75', '5', '7', '16'], correcta: '7', errores: { 11: 'H-PARC', '1,75': 'H-PESO', 5: 'H-PROM', 16: 'H-PARC' },
      solucion: [e1('Los dos primeros aportan 2 · 1/2 + 5 · 1/4 = 1 + 1,25 = 2,25.'), e1('Falta 4 − 2,25 = 1,75, que es a · 1/4.', ['1,75 · 4 = ', R(7)])],
      explica: '11 olvida lo que aporta el 2; 1,75 olvida dividir entre el peso 1/4; 5 promedia los tres valores sin pesar, y 16 hace a · 1/4 = 4 sin restar lo que aportan los otros.', respuesta: [R('7')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que gana la aseguradora', enunciado: 'Un seguro cuesta 50 soles al año. Si ocurre un accidente, que pasa con probabilidad 0,01, la aseguradora paga 2000 soles. ¿Cuánto gana en promedio la aseguradora por cliente al año?', datos: [D_ESP], noProb: true,
      alternativas: ['20', '50', '1950', '−20', '30'], correcta: '30', errores: { 20: 'H-PARC', 50: 'H-SIN', 1950: 'H-PREMIO', '−20': 'H-SIGNO' },
      solucion: [e1('En promedio paga 2000 · 0,01 = 20 soles por cliente.'), e1('Cobra 50.', ['50 − 20 = ', R(30)])],
      explica: '20 es lo que paga en promedio; 50 olvida lo que paga; 1950 es lo que pierde con un cliente que tuvo accidente, y −20 cambia el signo de lo que paga y olvida lo que cobra.', respuesta: [R('30 soles')] }),
  ];

  const JUEGO6 = { ahora: [['un dado', 6, [['sale 6', 1], ['sale 5 o 6', 2], ['sale par', 3]]]], resuelve: [['una ruleta de 8 sectores iguales', 8, [['cae en el sector rojo', 1], ['cae en uno de los 2 sectores azules', 2]]]] };
  function caso6(r, t, lista) {
    if (t === 0) {
      const xs = lista === 'ahora' ? [r.ent(0, 3), r.ent(4, 7), r.ent(8, 12)] : [r.ent(1, 4), r.ent(5, 9), r.ent(10, 20)];
      const pb = r.de([[1, 2, 1, 4], [1, 1, 2, 4], [2, 1, 1, 4], [1, 3, 1, 5], [3, 1, 1, 5], [1, 1, 3, 5]]), qs = pb.slice(0, 3).map(k => fr(k, pb[3]));
      const e = xs.reduce((u, x, k) => u + x * pb[k], 0) / pb[3], moda = xs[pb.indexOf(Math.max(...pb.slice(0, 3)))];
      return { pregunta: lista === 'ahora' ? `X vale ${xs[0]}, ${xs[1]} o ${xs[2]}, con probabilidades ${qs[0]}, ${qs[1]} y ${qs[2]}. ¿Cuánto vale E[X]?` : `Un puesto vende cada día ${xs[0]}, ${xs[1]} o ${xs[2]} sacos de papa, con probabilidades ${qs[0]}, ${qs[1]} y ${qs[2]}. ¿Cuántos sacos vende en promedio por día?`,
        datos: [D_ESP], v: e, fmt: num, cuenta: ['Valores: ', O(xs.join(', ')), '. Probabilidades: ', I(qs.join(', ')), '.'], prod: [xs.map((x, k) => `${x} · ${qs[k]}`).join(' + '), ` = ${num(e)}`], e: xs, errores: [
          { id: 'prom', error: 'H-PROM', valor: (xs[0] + xs[1] + xs[2]) / 3, siFuera: v => `Promediaste los tres valores sin pesarlos, y eso da ${v}. Pero no salen igual de seguido: cada uno pesa su probabilidad.` },
          { id: 'suma', error: 'H-SUMA', valor: xs[0] + xs[1] + xs[2], siFuera: v => `Sumaste los tres valores: ${v}. Falta multiplicar cada uno por su probabilidad.` },
          { id: 'moda', error: 'H-MODA', valor: moda, siFuera: v => `${v} es el valor más probable, pero no el promedio: los otros también pesan.` },
          { id: 'max', error: 'H-MAX', valor: xs[2], siFuera: v => `${v} es el valor más alto. El promedio queda entre el más bajo y el más alto.` },
          { id: 'div', error: 'H-DIV', valor: e / 3, siFuera: v => `Pesaste bien cada valor, pero después dividiste entre 3, y eso da ${v}. Las probabilidades ya hacen el promedio: no se divide.` },
          { id: 'falta', error: 'H-PARC', valor: (xs[0] * pb[0] + xs[1] * pb[1]) / pb[3], siFuera: v => `Los dos primeros productos están bien, y suman ${v}. Falta el de ${xs[2]}.` },
        ] };
    }
    const [obj, n, evs] = r.de(JUEGO6[lista]), [ev, k] = r.de(evs), g = n / k * r.ent(2, 6), m = g * k / n;
    if (t === 1) {
      const c = r.ent(1, 2 * m); if (c === m) return null;
      const e = m - c;
      return { pregunta: `Pagas ${soles(c)} por jugar con ${obj}. Si ${ev}, recibes ${soles(g)}; si no, nada. ¿Cuánto ganas en promedio por juego?`, datos: [D_ESP], v: e, fmt: soles,
        cuenta: ['Recibes ', O(soles(g)), ' con probabilidad ', I(fr(k, n)), `, y pagas ${soles(c)} siempre.`], prod: [`${g} · ${fr(k, n)} − ${c} = ${num(e)}`], errores: [
          { id: 'sin', error: 'H-SIN', valor: m, siFuera: v => `Calculaste bien lo que vale el premio en promedio: ${v}. Falta descontar lo que pagas por jugar.` },
          { id: 'premio', error: 'H-PREMIO', valor: g - c, siFuera: v => `${v} es lo que ganas solo cuando ${ev}. Eso pasa con ${fr(k, n)}: hay que pesarlo.` },
          { id: 'signo', error: 'H-SIGNO', valor: -e, siFuera: v => `Las cantidades están bien, pero restaste al revés. Al promedio del premio se le quita lo que pagas.` },
          { id: 'cero', error: 'E-EQUI', valor: 0, siFuera: () => 'Supusiste que ganar y perder se compensan. Hay que hacer la cuenta: no tienen por qué empatar.' },
          { id: 'uno', error: 'H-UNICA', valor: k > 1 ? g / n - c : NaN, siFuera: v => `Repartiste el premio entre ${n} y restaste lo que pagas: ${v}. Pero ganas en ${k} de los ${n} casos.` },
        ] };
    }
    return { pregunta: `Un juego con ${obj} paga ${soles(g)} si ${ev}, y nada si no. ¿Cuánto debería costar jugar para que, a la larga, nadie gane ni pierda?`, datos: [D_ESP], v: m, fmt: soles,
      cuenta: ['Premio: ', O(soles(g)), ', con probabilidad ', I(fr(k, n)), '.'], prod: [`${g} · ${fr(k, n)} = ${num(m)}`], errores: [
        { id: 'premio', error: 'H-PREMIO', valor: g, siFuera: v => `${v} es el premio entero, pero solo sale con ${fr(k, n)}. El precio justo es lo que vale en promedio.` },
        { id: 'uno', error: 'H-UNICA', valor: g / n, siFuera: v => `Repartiste el premio entre ${n}, y eso da ${v}. Pero ganas en ${k} de los ${n} casos.` },
        { id: 'mitad', error: 'E-EQUI', valor: g / 2, siFuera: v => `Pensaste que ganar o no salen mitad y mitad: ${v}. Ganar tiene ${fr(k, n)}.` },
        { id: 'doble', error: 'H-PESO', valor: g * k, siFuera: v => `Multiplicaste el premio por los ${k} casos a favor, y eso da ${v}. Falta dividir entre los ${n} casos.` },
      ] };
  }
  const solucion6 = c => ({ texto: 'Cada valor por su probabilidad; se suma y se descuenta lo que se paga, si se paga algo.', ecuacion: [...c.prod.slice(0, -1), c.prod[c.prod.length - 1].replace(/= .*$/, '= '), R(c.fmt(c.v))] });

  const G6 = [
    { termino: 'variable aleatoria', simbolo: 'X', formas: ['variable aleatoria', 'variables aleatorias'], def: 'Regla que da un número a cada resultado de un experimento, como lo que se gana en cada jugada.', simple: 'El número que trae cada resultado.',
      ejemplos: ['En una ruleta, lo que pagas: 0, 2 o 12 soles.', 'La cantidad de caras al lanzar dos monedas.', 'Los puntos de una pregunta: 4 o −1.'], ver: ['esperanza'] },
    { termino: 'esperanza', simbolo: 'E[X]', formas: ['esperanza', 'valor esperado'], def: 'Promedio a la larga de una variable: la suma de cada valor por su probabilidad.', simple: 'Lo que vale en promedio, jugando muchas veces.',
      ejemplos: ['Dado de 4 caras: 2,5.', 'Rifa de 100 boletos con premio de 200: 2 soles.', 'Ganar 4 o perder 2 con moneda: 1 sol.'], ver: ['variable aleatoria'] },
  ];
  const esperanza = {
    id: 'esperanza', titulo: 'El promedio a la larga', pregunta: '¿Cuánto paga en promedio una ruleta que casi nunca da el premio?',
    temas: ['Variable aleatoria discreta y esperanza'], pieza: PZ,
    aprendizaje: 'La esperanza suma cada valor por su probabilidad: es el promedio a la larga, aunque no sea un valor que pueda salir.',
    actividad: 'Cambiar el premio de una ruleta y ver cuánto paga en promedio.',
    lee: { tarjetas: [
      { titulo: 'La ruleta de la kermés', texto: 'En la kermés del colegio hay una ruleta. La mitad de las veces no paga nada, un tercio de las veces paga 2 soles y un sexto de las veces paga el premio. Quien la juega muchas veces quiere saber cuánto recibe, en promedio, por jugada.' },
      { titulo: 'Un número por resultado', texto: 'Lo que paga la ruleta es una variable aleatoria: un número que depende del resultado. No basta con promediar los pagos, porque no salen igual de seguido. Cada pago pesa según su probabilidad, que en la ruleta es el tamaño de su sector.' },
      { titulo: 'Los sectores', texto: 'Al jugar vas a ver la ruleta con sus tres sectores. El ancho de cada uno es su probabilidad y no cambia. Cambia el premio y mira cuánto paga la ruleta en promedio.', pieza: PZ, dibujo: fig(ruletaF(12)) },
    ] },
    juega: {
      pieza: PZ, consigna: 'La ruleta paga 0 soles en la mitad, 2 soles en un tercio y el premio en un sexto. Cambia el premio.',
      mision: { texto: 'Logra que una jugada pague en promedio más de 4 soles, con el premio más chico.', logrado: v => v.g === 24, bien: 'Listo: con 24 soles de premio, el promedio pasa de 4 soles.', pista: 'El premio pesa 1/6. Súbelo de a poco y mira el promedio.' },
      voz: 'Un premio raro también pesa.',
      leyenda: [{ s: O('S/'), t: 'lo que paga cada sector: los valores' }, { s: I('1/6'), t: 'el tamaño del sector: su probabilidad' }, { s: R('E[X]'), t: 'lo que paga en promedio por jugada' }],
      controles: [{ id: 'g', etiqueta: 'Premio', color: 'c-o', min: 6, max: 30, paso: 6, inicio: 12, unidad: 'soles', decimales: 0 }],
      dibujo: v => ({ datos: ruletaF(v.g), estado: {} }),
      lectura: v => ['Premio ', O(`S/ ${v.g}`), ' con ', I('1/6'), ': ', R(`E[X] ≈ ${f((4 + v.g) / 6)} soles`)],
      minimo: 3,
    },
    predice: {
      pregunta: 'Se lanza un dado común y X es el número que sale. ¿Cuál es el valor esperado de X?',
      datos: ['Un dado común: caras del 1 al 6, cada una con 1/6.'],
      voz: '¿Tiene que ser una cara?',
      opciones: [
        { id: 'c', texto: '3,5', correcta: true },
        { id: 'posible', texto: '3', error: 'H-POSIBLE', siFuera: 'Buscaste el centro de las caras, y vas bien. Pero la esperanza es un promedio a la larga: no tiene que ser una cara.' },
        { id: 'max', texto: '6', error: 'H-MAX', siFuera: 'El 6 es la cara más alta, y sale una de cada seis veces. Pero las otras caras también salen y bajan el promedio.' },
        { id: 'suma', texto: '21', error: 'H-SUMA', siFuera: 'Sumaste bien las caras: 1 + 2 + … + 6 = 21. Falta pesar cada una por su probabilidad, 1/6.' },
      ],
      dibujo: fig(caras6(false)),
      revelar: fig({ escenas: [caras6(true), nota('21 · 1/6 = 3,5')] }),
      coincide: 'Coincide: cada cara pesa 1/6, y 21 · 1/6 = 3,5, un número que nunca sale en un tiro.',
      noCoincide: 'Revisemos: si lanzas el dado muchísimas veces, ¿qué promedio de caras sale?',
    },
    mira: {
      haz: ['Pesa cada valor', 'Súmalo todo'],
      pieza: PZ, voz: 'Cada cara pesa un sexto.',
      datos: { escenas: [caras6(false), caras6(true)].map((e, k) => Object.assign(e, k ? { desde: 1, zona: 0 } : { hasta: 0 })).concat([nota('3,5: no es ninguna cara', 'f', { desde: 3, zona: 1 })]) },
      pasos: [
        { estado: { corte: 1 }, texto: 'X vale 1, 2, 3, 4, 5 o 6, y cada valor tiene probabilidad 1/6.', ecuacion: [O('1, 2, …, 6'), SEP, I('1/6 cada uno')] },
        { estado: { corte: 2 }, texto: 'Cada valor se multiplica por su probabilidad, y se suma.', ecuacion: ['(', O('1 + 2 + … + 6'), ') · ', I('1/6'), ' = 21/6'] },
        { estado: { corte: 3 }, texto: 'El promedio a la larga es 3,5. Ningún tiro da 3,5: es lo que vale en promedio un tiro, no un tiro posible.', ecuacion: ['E[X] = 21/6 = ', R('3,5')] },
      ],
    },
    regla: {
      texto: 'Una variable aleatoria X da un número a cada resultado, como lo que paga una jugada. Su esperanza suma cada valor por su probabilidad: es lo que vale en promedio una jugada si se juega muchísimas veces. No tiene que ser un valor que pueda salir.',
      ecuacion: ['E[X] = ', O('x₁'), ' · ', I('P(x₁)'), ' + ', O('x₂'), ' · ', I('P(x₂)'), ' + …'],
      condicion: 'las probabilidades de todos los valores suman 1.',
      voz: 'Cada valor, por lo que pesa.', dibujo: fig(ruletaF(12)),
    },
    // Segunda auditoría (24 dic 2026): la página de Wikipedia no se abrió (solo se vio en el buscador), así que al alumno no
    // se le atribuye nada a ella: la fuente dice las reglas y que la cuenta es propia.
    // Wikipedia, «Roulette» (cotejado con el buscador el 23 dic 2026 por el auditor): rueda de un cero, 37 casillas; un
    // número solo paga 35 a 1 y la esperanza es −1 · 36/37 + 35 · 1/37 = −0,0270. https://en.wikipedia.org/wiki/Roulette
    // (La fuente anterior, una página de juegos colgada en el dominio de la autoridad tributaria de Kenia, no es confiable.)
    mundo: {
      hecho: 'La ruleta se queda, en promedio, con 1 de 37',
      parrafos: ['La ruleta europea de los casinos tiene 37 casillas igual de probables: del 1 al 36 y el cero. Si apuestas 1 sol a un número y sale, te pagan 35 soles y te devuelven tu sol; si no sale, lo pierdes.',
        ['Lo que ganas en una jugada, X, vale 35 o −1. Su esperanza es negativa:', { linea: ['E[X] = ', O(35), ' · ', I('1/37'), ' + (', O('−1'), ') · ', I('36/37'), ' = ', R('−1/37')] }, 'Por cada 37 soles apostados, a la larga el casino se queda con 1, y ninguna racha de suerte cambia esa cuenta.']],
      pregunta: { texto: 'Alguien apuesta 1 sol a un número en 370 jugadas. ¿Cuánto pierde en total, en promedio?', opciones: [
        { id: 'c', texto: '10 soles', correcta: true },
        { id: 'cero', texto: '0 soles', error: 'E-EQUI', siFuera: 'Pensaste que ganar y perder se compensan. Pero el pago de 35 no alcanza: para empatar tendrían que pagar 36.' },
        { id: 'perdidas', texto: '360 soles', error: 'H-PARC', siFuera: 'Contaste bien las unas 360 jugadas perdidas. Pero en unas 10 jugadas se gana, y cada una paga 35 soles.' }],
        porque: 'Cada jugada pierde en promedio 1/37 de sol, y 370 · 1/37 = 10.' },
      fuente: 'Reglas de la ruleta de un solo cero: 37 casillas y pago de 35 a 1 por un número. La esperanza se calcula aquí.',
    },
    ejemplos: EJ6,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), t = s % 3; let c; do c = caso6(r, t, 'resuelve'); while (!c);
        return { enunciado: c.pregunta, datos: c.datos,
          pasos: pasos(t === 2 ? 'Piden el precio justo: el que iguala lo que se paga con lo que se recibe en promedio.' : 'Piden un promedio a la larga: la esperanza.', c.cuenta, 'Cada valor se multiplica por su probabilidad y se suma. Lo que se paga siempre se resta entero.',
            e1('Se hace la cuenta.', solucion6(c).ecuacion), t === 0 ? `${c.fmt(c.v)} queda entre el valor más bajo y el más alto.` : `${c.fmt(c.v)} es un promedio de muchas jugadas: en una sola no tiene por qué salir.`), respuesta: [R(c.fmt(c.v))] };
      },
    },
    // Tipos (semilla % 3): 0 tabla de valores · 1 juego con costo · 2 precio justo.
    ahoraTu: {
      pieza: PZ, voz: '¿Cuánto pesa cada valor?',
      generar(s) {
        const r = azar(s), t = s % 3;
        // El precio justo no tiene tres errores naturales menores que él: ese tipo va abajo o al medio, y los otros dos
        // compensan arriba.
        const ciclo = t === 2 ? ['menor', 'medio'] : t === 1 ? ['mayor', 'mayor', 'medio', 'menor'] : ['mayor', 'medio', 'mayor', 'menor'];
        const { c, ops } = conOpciones(() => caso6(r, t, 'ahora'), c => opcionesV(c.v, c.errores, c.fmt, objetivo(s, ciclo)));
        return { pregunta: c.pregunta, datos: c.datos, opciones: ops, solucion: solucion6(c) };
      },
    },
  };
  const IDEAS = [espacio, union, condicional, reposicion, bayes, esperanza, ];
  const GLOS = [...G1, ...G2, ...G3, ...G4, ...G5, ...G6, ];
  const LETRAS = { A: 'un evento', B: 'otro evento', Ω: 'el espacio muestral: todos los resultados', n: 'cantidad de resultados: n(A) los de A',
    P: 'probabilidad', X: 'variable aleatoria: lo que vale cada resultado', x: 'un valor de la variable X', E: 'esperanza: E[X]', F: 'el evento «sale fallado»',
    k: 'cantidad de veces o de casos a favor', N: 'cantidad de repeticiones', C: 'número combinatorio: C(n, k)' };
  // Palabras que el curso define para otra cosa y aquí van en su sentido corriente.
  const GLOS_SIN = ['total', 'caso', 'muestra', 'reponer', 'conjunto', 'media aritmética', 'pareja', 'conjunto potencia'];

  // ====================================================================================================================
  // ---------- Laboratorio (se conserva entero, con sus ids y en su orden) ----------
  // Las mesas de antes usan arit-tabla (dos dados con condición) y arit-tiras (la fábrica y la ruleta); su código viene
  // tal cual de la versión anterior de la unidad. El juego viejo de la ruleta queda congelado aquí (la idea 6 dibuja ahora
  // una ruleta de verdad con el mismo control).
  const P = x => ['P(', x, ')'];

  // Gesto directo (docs/teoria.md §4b): en la cuadrícula de los dados se arrastra un marcador de casilla en casilla; en
  // la fábrica se estira la parte roja de cada máquina. La geometría sale de las piezas (arit-tabla y arit-tiras).
  const TABLA = () => Kit.piezas['arit-tabla'], TIRAS = () => Kit.piezas['arit-tiras'];
  const NB = '\u00a0';   // espacio duro: «62,5 %» no se parte
  // El marcador va en la esquina de arriba a la izquierda de su casilla, para no tapar la suma.
  const ESQ = { x: -11, y: -8 };
  // Casilla (i, j) bajo el punto, con i el primer dado (fila) y j el segundo (columna), de 1 a 6.
  const casillaEn = (g, pt) => {
    const x = pt.x - ESQ.x, y = pt.y - ESQ.y;
    const i = Math.max(1, Math.min(6, 6 - Math.floor((y - g.filaY(0)) / g.altoFila)));
    let j = 1; for (let k = 1; k <= 6; k++) if (x >= g.xs[k]) j = k;
    return { i, j };
  };
  // La casilla que representa a la suma s: la del medio de su diagonal.
  const casillaDeSuma = s => { const i = Math.max(1, Math.min(6, Math.ceil(s / 2))); return { i, j: s - i }; };
  const marcadorSuma = datosDe => ({
    id: 'casilla', etiqueta: 'casilla elegida: su suma', color: 'c-o',
    donde: v => { const c = casillaDeSuma(v.s), p = TABLA().geometria(datosDe(v)).celda(6 - c.i, c.j); return { x: p.x + ESQ.x, y: p.y + ESQ.y }; },
    mover: (pt, v) => { const c = casillaEn(TABLA().geometria(datosDe(v)), pt); return { s: c.i + c.j }; },
  });
  // Cuadrícula de dos dados: fila = primer dado (de 6 arriba a 1 abajo, como un eje y), columna = segundo; en cada
  // casilla, la suma. Así las casillas de igual suma forman la diagonal que baja hacia la derecha.
  // Colores de las mesas (segunda auditoría, 24 dic): lo favorable va en naranja ('o'), como en la teoría; antes iba en verde.
  // color(i, j) → 'o' | 'i' | 'd' | 'h' para resaltar, null para dejarla normal; tenue(i, j) → fuera del universo.
  function dados(color = () => null, tenue = () => false) {
    return {
      columnas: ['',  ...[1, 2, 3, 4, 5, 6].map(String)], cabeza: true, filasMax: 6,
      filas: [6, 5, 4, 3, 2, 1].map(i => [String(i), ...[1, 2, 3, 4, 5, 6].map(j => {
        const c = color(i, j);
        return { t: String(i + j), color: c || undefined, resalta: !!c, tenue: tenue(i, j) };
      })]),
    };
  }

  // ---------- Idea 1: espacio muestral y casos igualmente probables ----------
  // Cambia: la suma pedida. Permanece: las 36 casillas, cada una un resultado igual de probable.
  // Progresa: las casillas que cumplen. Se reserva: (5, 6) y (6, 5) como dos resultados distintos.
  // Debe verse: el denominador es 36, no 11 sumas posibles.
  const fabrica = (pa, da, db, conJuntos = true) => {
    const fa = pa * da / 100, fb = (100 - pa) * db / 100;
    return {
      max: Math.max(pa, 100 - pa), filas: 3,   // la misma escala para las tres tiras; la máquina mayor llena el ancho
      tiras: [
        { rotulo: `Máquina A: ${f(pa)}`, color: 'o', tramos: [{ valor: fa, color: 'h', texto: f(fa), relleno: 0.45 }, { valor: pa - fa, color: 'o' }] },
        { rotulo: `Máquina B: ${f(100 - pa)}`, color: 'i', tramos: [{ valor: fb, color: 'h', texto: f(fb), relleno: 0.45 }, { valor: 100 - pa - fb, color: 'i' }] },
        { rotulo: `Fallados: ${f(fa + fb)}`, color: 'h', paso: conJuntos ? 0 : 9, tramos: [{ valor: fa, color: 'o', texto: f(fa), relleno: 0.45, paso: 2 }, { valor: fb, color: 'i', texto: f(fb), relleno: 0.45, paso: 3 }] },
      ],
    };
  };
  // Se estira la parte roja de cada máquina: su largo es cuántos fallados hace, así que fija su porcentaje de falla.
  // La escala depende solo de cuánto hace A, que no se arrastra: la tira no cambia de tamaño bajo el dedo.
  const manijasFallados = [
    { id: 'falla-a', etiqueta: 'fallados de la máquina A', color: 'c-o',
      donde: v => { const g = TIRAS().geometria(fabrica(v.pa, v.da, v.db)); return { x: g.x(v.pa * v.da / 100), y: g.centroY(0) }; },
      mover: (pt, v) => ({ da: TIRAS().geometria(fabrica(v.pa, v.da, v.db)).deX(pt.x) * 100 / v.pa }) },
    { id: 'falla-b', etiqueta: 'fallados de la máquina B', color: 'c-i',
      donde: v => { const g = TIRAS().geometria(fabrica(v.pa, v.da, v.db)); return { x: g.x((100 - v.pa) * v.db / 100), y: g.centroY(1) }; },
      mover: (pt, v) => ({ db: TIRAS().geometria(fabrica(v.pa, v.da, v.db)).deX(pt.x) * 100 / (100 - v.pa) }) },
  ];
  const reparto = (vals, extra = {}) => Object.assign({
    max: 1, filas: vals.length, regla: { paso: 0.25, cada: 2 },
    tiras: vals.map(([x, p, q]) => ({ rotulo: `X = ${f(x)}`, color: 'o', fin: `${f(x)} · ${q} = ${f(x * p, 2)}`, tramos: [{ valor: p, color: 'i', texto: q }] })),
  }, extra);
  const esperanzaRuleta = v => 2 / 3 + v.g / 6;
  const ruletaVieja = {
      consigna: 'Una ruleta paga 0 soles la mitad de las veces, 2 soles un tercio y un premio un sexto. Cada tira mide su probabilidad.',
      voz: 'Sube el premio y mira cuánto aporta su tira.',
      controles: [{ id: 'g', etiqueta: 'Premio', color: 'c-o', min: 6, max: 30, paso: 6, inicio: 12, unidad: 'soles', decimales: 0 }],
      dibujo: v => ({ datos: reparto([[0, 1 / 2, '1/2'], [2, 1 / 3, '1/3'], [v.g, 1 / 6, '1/6']]), estado: {} }),
      lectura: v => [`E[X] = 0 + ${f(2 / 3)} + ${f(v.g / 6)} = ${f(esperanzaRuleta(v))} soles`],
      minimo: 3,
  };

  // ---------- Laboratorio ----------
  // Dos dados con condición: el evento «la suma es igual, al menos o a lo más s» y lo que se sabe, «el primer dado
  // salió k o más» (k = 1 es no saber nada). Lo que ya no puede ser se apaga y cambia el denominador.
  const CMP = { igual: (x, s) => x === s, 'al menos': (x, s) => x >= s, 'a lo más': (x, s) => x <= s };
  // Favorables y universo de la mesa de dados; lo usan la lectura y los retos.
  const cuentaLab = v => ({ fav: cuenta((i, j) => i >= v.k && CMP[v.cmp](i + j, v.s)), uni: 6 * (7 - v.k) });
  const probLab = v => { const c = cuentaLab(v); return c.fav / c.uni; };
  // Fallados de cada máquina por cada 100 artículos; lo usan la lectura y los retos.
  const fallosLab = v => { const fa = v.pa * v.da / 100, fb = (100 - v.pa) * v.db / 100; return { fa, fb, pb: fa + fb > 0 ? fb / (fa + fb) : null }; };
  const dadosLab = v => dados((i, j) => (i >= v.k && CMP[v.cmp](i + j, v.s) ? 'o' : null), i => i < v.k);
  // La fábrica libre: rangos amplios, también máquinas que nunca fallan.
  const fabricaLab = v => fabrica(v.pa, v.da, v.db);

  // Mesa 3D (ronda 4, docs/3d.md, 3D de contexto): el espacio muestral de tres dados es una caja de 6 × 6 × 6; con dos,
  // una sola capa. Cambia: cuántos dados y el evento · Permanece: un cubito por resultado, en su lugar · Progresa: los
  // cubitos naranjas del evento · Se reserva: la comparación entre dos y tres dados · Debe verse: P = naranjas / todos.
  // Qué cubitos cumplen lo dice MDa.probabilidad (regla 1); la pieza solo los pinta.
  const EVENTOS = {
    igual: { texto: 'Suma igual a', ev: s => ({ tipo: 'suma', op: '=', valor: s }), nombre: s => `suma ${s}` },
    alMenos: { texto: 'Suma de al menos', ev: s => ({ tipo: 'suma', op: '>=', valor: s }), nombre: s => `suma ${s} o más` },
    seis: { texto: 'Al menos un 6', ev: () => ({ tipo: 'alMenosUno', op: '=', valor: 6 }), nombre: () => 'al menos un 6' },
    sinSeis: { texto: 'Ningún 6', ev: () => ({ tipo: 'ninguno', op: '=', valor: 6 }), nombre: () => 'ningún 6' },
  };
  const prob = v => MDa.probabilidad({ dados: v.dados }, EVENTOS[v.ev].ev(v.s));
  function datosDados(v) {
    const r = prob(v), verdes = new Set(r.casillas.map(c => c.join(','))), bloques = [];
    for (let k = 1; k <= (v.dados === 3 ? 6 : 1); k++) for (let j = 1; j <= 6; j++) for (let i = 1; i <= 6; i++) {
      const res = v.dados === 3 ? [i, j, k] : [i, j];
      bloques.push({ x: i - 1, y: j - 1, z: k - 1, g: verdes.has(res.join(',')) ? 0 : 1 });
    }
    const nombre = EVENTOS[v.ev].nombre(v.s);
    return {
      bloques,
      grupos: [
        { nombre: `resultados con ${nombre}`, color: 'c-o', dice: `${r.favorables} resultados con ${nombre}` },
        { nombre: 'resultados que no cumplen', dice: `${r.total - r.favorables} resultados no cumplen` },
      ],
      marcas: [
        { p: [3, -1.4, -0.6], texto: '1.er dado' },
        { p: [7, 3, -0.6], texto: '2.º dado' },
      ].concat(v.dados === 3 ? [{ p: [-1.4, -1.4, 3.5], texto: '3.er dado' }] : []),
      alt: `${v.dados === 3 ? 'Caja de 6 por 6 por 6' : 'Capa de 6 por 6'}: ${r.total} resultados, ${r.favorables} con ${nombre} en naranja; probabilidad ${r.p.texto}.`,
    };
  }
  // Mesa 2.0 (17 dic 2026, docs/3d.md): la mesa de juego. Seis casos; cada tanda lanza 1, 10 o 100 veces y la pizarra
  // de atrás dibuja la frecuencia relativa f, que se acerca a P. Cambia: el caso, las tandas y la serie · Permanece: P,
  // la línea punteada · Progresa: la curva de f · Se reserva: la urna con y sin reposición, y una moneda contra dos
  // · Debe verse: con pocos lanzamientos f salta; con miles, se pega a P. Todo lo cuenta Az (nucleo/azar3d.js).
  const N_MAX = 50;
  const frMesa = v => Az.frecuencia(v);
  const lejosDeP = v => { const x = frMesa(v); return x.N ? Math.abs(x.f - Az.probabilidad(v.caso).valor) : null; };
  const conMil = (gs, caso) => gs.some(g => g.caso === caso && frMesa(g).N >= 1000);
  const mesaJuego = {
    id: 'mesa-de-juego', titulo: 'La mesa de juego', pieza: 'ari-mesa-azar-3d',
    consigna: 'Elige qué se lanza y mira caer cada tiro: la curva f busca la línea P. De a 100 verás miles. Gira la mesa.',
    controles: [
      { id: 'caso', etiqueta: 'Se lanza', opciones: Az.ORDEN.map(k => ({ valor: k, texto: Az.CASOS[k].nombre })) },
      { id: 'de', etiqueta: 'Lanza de a', opciones: [1, 10, 100].map(k => ({ valor: k, texto: String(k) })) },
      { id: 'n', etiqueta: 'tandas', color: 'c-o', min: 0, max: N_MAX, paso: 1, inicio: 0, decimales: 0,
        auto: { velocidad: 0.9, modo: 'repite' } },
      { id: 'serie', etiqueta: 'Serie', min: 1, max: 9, paso: 1, inicio: 1, decimales: 0 },
    ],
    dibujo: v => ({ datos: Az.escena(Object.assign({ nMax: N_MAX }, v)), estado: {} }),
    lectura: v => {
      const x = frMesa(v), q = Az.probabilidad(v.caso), p = `${q.favorables}/${q.total}`;   // los casos de la cuadrícula
      if (!x.N) return ['Sin lanzar todavía: ', { v: 'c-f', t: `P = ${p}` }];
      return [{ v: 'c-o', t: String(x.N) }, x.N === 1 ? ' lanzamiento, ' : ' lanzamientos, ', { v: 'c-d', t: String(x.favor) }, ' a favor: ',
        { v: 'c-i', t: `f = ${f(x.f)}` }, '; ', { v: 'c-f', t: `P = ${p}` }];
    },
    invitaciones: [
      { texto: 'Con 1000 lanzamientos o más, deja f a menos de 0,02 de P.',
        logrado: v => frMesa(v).N >= 1000 && lejosDeP(v) < 0.02,
        bien: 'Con miles de tiros, la frecuencia se pega a la probabilidad.',
        pista: 'Elige «Lanza de a 100» y espera 10 tandas o más.' },
      { texto: 'Con 5 a 10 lanzamientos, consigue una f a 0,3 o más de P.',
        logrado: v => frMesa(v).N >= 5 && frMesa(v).N <= 10 && lejosDeP(v) >= 0.3,
        bien: 'Con pocos tiros, f salta mucho: diez tiros no bastan para ver P.',
        pista: 'Lanza de a 1, pausa pronto y prueba otra serie.',
        testigo: [{ caso: 'moneda', de: 1, n: 6, serie: 3 }] },
      { texto: 'Con dos monedas, lanza 500 o más. ¿«Una cara y un sello» sale 1/3?',
        logrado: v => v.caso === 'monedas' && frMesa(v).N >= 500,
        bien: 'Sale cerca de 1/2: cara-sello y sello-cara son dos casos de cuatro.',
        pista: 'Elige «Dos monedas» y «Lanza de a 10» o de a 100.' },
      { texto: 'Guarda la urna con reposición y sin ella, con 1000 lanzamientos o más.',
        logrado: (v, gs) => { const t = [v].concat(gs || []); return conMil(t, 'urnaCon') && conMil(t, 'urnaSin'); },
        bien: 'Con reposición, P = 9/25 = 0,36; sin ella, 3/10: la segunda depende de la primera.',
        pista: 'Lanza de a 100 cada urna y guarda los dos casos.',
        testigo: [{ caso: 'urnaCon', de: 100, n: 10, serie: 1 }, { caso: 'urnaSin', de: 100, n: 10, serie: 1 }] },
      { texto: 'Guarda «Un dado» y «Dos dados» con 1000 o más: ¿un 6 o suma 7?',
        logrado: (v, gs) => { const t = [v].concat(gs || []); return conMil(t, 'dado') && conMil(t, 'dados'); },
        bien: 'Empatan cerca de 1/6: 6 casos de 36 es lo mismo que 1 de 6.',
        pista: 'Lanza de a 100 cada caso y guarda los dos.',
        testigo: [{ caso: 'dado', de: 100, n: 10, serie: 1 }, { caso: 'dados', de: 100, n: 10, serie: 1 }] },
    ],
  };
  const mesaDados = {
    id: 'tres-dados', titulo: 'Tres dados en una caja', pieza: 'ari-cubitos-3d',
    consigna: 'Cada cubito es un resultado. Gira la caja con el dedo, cambia el evento y cuenta los cubitos que lo cumplen.',
    controles: [
      { id: 'dados', etiqueta: 'Dados', opciones: [{ valor: 2, texto: 'Dos' }, { valor: 3, texto: 'Tres' }] },
      { id: 'ev', etiqueta: 'Evento', opciones: Object.keys(EVENTOS).map(k => ({ valor: k, texto: EVENTOS[k].texto })) },
      { id: 's', etiqueta: 'suma', color: 'c-o', min: 2, max: 18, paso: 1, inicio: 7, decimales: 0 },
    ],
    dibujo: v => ({ datos: datosDados(v), estado: {} }),
    lectura: v => { const r = prob(v); return [`${r.favorables} de ${r.total}: P = ${r.p.texto}`]; },
    invitaciones: [
      { texto: 'Con tres dados, busca la suma más probable.',
        logrado: v => v.dados === 3 && v.ev === 'igual' && prob(v).favorables === Math.max(...[...Array(16).keys()].map(k => prob({ dados: 3, ev: 'igual', s: k + 3 }).favorables)),
        bien: '10 y 11 empatan con 27 de 216: el medio se arma de más maneras.',
        pista: 'Las sumas del medio salen de más maneras. Prueba cerca de 10.' },
      { texto: 'Encuentra una suma de tres dados que salga de una sola manera.',
        logrado: v => v.dados === 3 && v.ev === 'igual' && prob(v).favorables === 1,
        bien: 'Un solo cubito, en una esquina: 1 + 1 + 1 o 6 + 6 + 6.',
        pista: 'Mira las esquinas de la caja: la suma más chica o la más grande.' },
      { texto: 'Con tres dados, arma un evento de probabilidad exacta 1/2.',
        logrado: v => v.dados === 3 && prob(v).p.num === 1 && prob(v).p.den === 2,
        bien: 'Suma 11 o más: la mitad justa, porque la caja es simétrica.',
        pista: 'Usa «Suma de al menos» con un valor del medio.' },
      { texto: 'Guarda la suma 7 con dos dados y con tres. ¿Cuál es más probable?',
        logrado: (v, g) => g.some(x => x.dados === 2 && x.ev === 'igual' && x.s === 7) && g.some(x => x.dados === 3 && x.ev === 'igual' && x.s === 7),
        bien: 'Con dos, 7 es la más probable: 1/6. Con tres, apenas 15 de 216.',
        pista: 'Deja la suma en 7 y guarda una vez con cada cantidad de dados.' },
      { texto: 'Con tres dados, guarda «al menos un 6» y «ningún 6».',
        logrado: (v, g) => g.some(x => x.dados === 3 && x.ev === 'seis') && g.some(x => x.dados === 3 && x.ev === 'sinSeis'),
        bien: '91 + 125 = 216: un evento es el complemento del otro.',
        pista: 'Elige tres dados y guarda un caso con cada evento.' },
    ],
  };

  return {
    unidad: 'aritmetica.probabilidades',
    version: '1.0.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/arit-azar.js', '/nucleo/kit/piezas/arit-tabla.js', '/nucleo/kit/piezas/arit-tiras.js', '/plantillas/probabilidad-dados/motor.js', '/nucleo/kit/piezas/ari-cubitos-3d.js',
      '/nucleo/azar3d.js', '/nucleo/kit/piezas/ari-mesa-azar-3d.js', '/app/sala/holo-tienda.js', '/app/sala/holo-azar.js', '/contenido/escenas/aritmetica/probabilidades.js'],
    // Letras de la unidad (molde §0.4). Ojo: aquí P(A) es una probabilidad, no el conjunto potencia de Conjuntos.
    letras: LETRAS,
    // Glosario por tema (docs/teoria.md, 4d). Unión, intersección, complemento y universo vienen de conjuntos; frecuencia
    // relativa, de estadística; «independiente» y «combinación», de análisis combinatorio.
    glosarioSin: GLOS_SIN,
    glosario: GLOS,
    // Laboratorio: juego libre, sin preguntas. Los dados con condición juntan las ideas 1 y 3 (evento y universo a la
    // vez); la fábrica libre deja probar porcentajes de 0 a 50 y una máquina que no falla; la tercera es la ruleta.
    laboratorio: [
      mesaJuego,
      mesaDados,
      {
        id: 'dados-condicion', titulo: 'Dos dados y lo que sabes', pieza: 'arit-tabla',
        consigna: 'Elige el evento con la suma y lo que sabes del primer dado. Lleva el marcador a una casilla o la flecha a una fila.',
        controles: [
          { id: 'cmp', etiqueta: 'La suma es', opciones: Object.keys(CMP).map(t => ({ valor: t, texto: t })) },
          { id: 's', etiqueta: 's', color: 'c-o', min: 2, max: 12, paso: 1, inicio: 9, decimales: 0 },
          { id: 'k', etiqueta: 'Primer dado desde', color: 'c-i', min: 1, max: 6, paso: 1, inicio: 1, decimales: 0 },
        ],
        dibujo: v => ({ datos: dadosLab(v), estado: {} }),
        lectura: v => {
          const { fav, uni } = cuentaLab(v);
          return [`suma ${v.cmp} ${v.s}, primer dado ≥ ${v.k}: ${fav} de ${uni}`];
        },
        invitaciones: [
          { texto: 'Consigue una probabilidad de exactamente 1/2.',
            logrado: v => Math.abs(probLab(v) - 1 / 2) < 1e-9,
            bien: 'La mitad de lo que todavía puede ser. ¿Cambiaste el universo para lograrlo?' },
          { texto: 'Arma un evento seguro: que cumpla todo lo que todavía puede ser.',
            logrado: v => probLab(v) === 1,
            bien: 'Probabilidad 1: no queda ninguna casilla encendida fuera del evento.' },
          { texto: 'Sabiendo algo del primer dado, deja la suma 7 con la misma probabilidad que sin saber.',
            logrado: v => v.cmp === 'igual' && v.s === 7 && v.k > 1 && Math.abs(probLab(v) - probLab({ cmp: 'igual', s: 7, k: 1 })) < 1e-9,
            bien: 'Sigue en 1/6: la suma 7 es independiente de lo que sabes del primer dado.' },
          { texto: 'Guarda el mismo evento sin saber nada y sabiendo algo que lo haga más probable.',
            logrado: (v, gs) => gs.some(g => g.cmp === v.cmp && g.s === v.s && (g.k === 1 ? v.k > 1 && probLab(v) > probLab(g) : v.k === 1 && probLab(g) > probLab(v))),
            bien: 'Saber algo achicó el denominador: el evento pesa más dentro del nuevo universo.' },
        ],
        arrastres: [
          marcadorSuma(dadosLab),
          // En el borde izquierdo de la fila k: lo que está debajo de esa fila ya no puede ser.
          { id: 'sabes', etiqueta: 'primera fila que puede ser', color: 'c-i',
            donde: v => { const g = TABLA().geometria(dadosLab(v)); return { x: g.xs[1], y: g.celda(6 - v.k, 0).y }; },
            mover: (pt, v) => { const g = TABLA().geometria(dadosLab(v)); return { k: 6 - Math.floor((pt.y - g.filaY(0)) / g.altoFila) }; } },
        ],
      },
      {
        id: 'fabrica-libre', titulo: 'La fábrica sin topes', pieza: 'arit-tiras',
        consigna: 'Como en la idea 5, con más rango: prueba que una máquina no falle nunca, o que la chica falle mucho.',
        controles: [
          { id: 'pa', etiqueta: 'Hace A', color: 'c-o', min: 10, max: 90, paso: 10, inicio: 70, unidad: '', decimales: 0 },
          { id: 'da', etiqueta: 'Falla A', color: 'c-o', min: 0, max: 50, paso: 5, inicio: 10, unidad: '%', decimales: 0 },
          { id: 'db', etiqueta: 'Falla B', color: 'c-i', min: 0, max: 50, paso: 5, inicio: 30, unidad: '%', decimales: 0 },
        ],
        dibujo: v => ({ datos: fabricaLab(v), estado: { paso: 3 } }),
        lectura: v => {
          const x = fallosLab(v), pb = x.pb === null ? 'sin fallados' : `${f(100 * x.pb, 1)}${NB}%`;
          return [`A hace ${v.pa}, falla ${v.da}${NB}% · B falla ${v.db}${NB}%: `, P([B, ' | ', H('F')]), ` = ${pb}`];
        },
        arrastres: manijasFallados,
        invitaciones: [
          { texto: 'Haz que ningún fallado venga de B, aunque haya fallados.',
            logrado: v => fallosLab(v).pb === 0,
            bien: 'Si B no falla, todo fallado es de A: Bayes da 0 % para B.' },
          { texto: 'Consigue que justo la mitad de los fallados vengan de B.',
            logrado: v => fallosLab(v).pb !== null && Math.abs(fallosLab(v).pb - 0.5) < 1e-9,
            bien: 'Mitad y mitad: lo que cuenta son los fallados de cada una, no sus porcentajes.' },
          { texto: 'Con B haciendo 30 artículos o menos, que B cause más del 80 % de los fallados.',
            logrado: v => v.pa >= 70 && v.da > 0 && fallosLab(v).pb > 0.8,
            bien: 'Hace poco, pero falla mucho: P(F | B) alto pesa más que su tamaño.' },
          { texto: 'Guarda dos casos con el mismo total de fallados y distinto reparto entre A y B.',
            logrado: (v, gs) => gs.some(g => { const a = fallosLab(g), b = fallosLab(v); return a.pb !== null && b.pb !== null
              && Math.abs(a.fa + a.fb - b.fa - b.fb) < 1e-9 && Math.abs(a.pb - b.pb) > 1e-9; }),
            bien: 'El mismo total puede venir de lugares muy distintos: Bayes mira de dónde.' },
        ],
      },
      Object.assign({ id: 'ruleta', titulo: 'La ruleta y su promedio', pieza: 'arit-tiras',
        invitaciones: [
          { texto: 'Haz que la tira del premio aporte justo 3 soles por tiro.',
            logrado: v => Math.abs(esperanzaRuleta(v) - esperanzaRuleta({ g: 0 }) - 3) < 1e-9,
            bien: '18 · 1/6 = 3: aporta 3 soles por tiro, aunque casi nunca sale.' },
          { texto: 'Haz que cada tiro valga, en promedio, más de 5 soles.',
            logrado: v => esperanzaRuleta(v) > 5,
            bien: 'El premio sale solo un sexto de las veces, pero su tira manda.' },
          { texto: 'Guarda un premio y su doble. ¿Se dobló también la esperanza?',
            logrado: (v, gs) => gs.some(g => g.g === 2 * v.g || v.g === 2 * g.g),
            bien: 'No se dobla: los 2/3 de la tira de 2 soles no cambian.' },
        ] }, ruletaVieja),
    ],
    historia: {
      texto: 'En 1654, Pascal y Fermat se escribieron cartas sobre cómo repartir lo apostado en una partida interrumpida. El reparto no podía depender solo del marcador: había que pensar en todo lo que aún podía pasar. Hubo autores antes que ellos, pero la idea quedó: armar el espacio de resultados y justificar cada probabilidad. La notación de eventos vino después.',
      pregunta: '¿Cómo repartirías un premio si el juego se corta a la mitad?',
      fuente: { titulo: 'O’Connor y Robertson, Blaise Pascal — MacTutor', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Pascal/' },
    },
    // A qué idea pertenece cada mesa del laboratorio (Gerson, 16 nov: el laboratorio se agrupa por idea). Una lista vacía:
    // la mesa no practica ninguna idea de la unidad y va en «Más mesas del tema».
    laboratorioIdeas: {
      'mesa-de-juego': ['espacio', 'reposicion'],
      'tres-dados': ['espacio'],
      'dados-condicion': ['condicional'],
      'fabrica-libre': ['bayes'],
      'ruleta': ['esperanza'],
    },
    ideas: IDEAS,
  };
});


