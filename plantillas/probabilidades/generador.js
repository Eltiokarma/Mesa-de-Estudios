/*
 * Generador «Probabilidades»: la práctica de las seis ideas de aritmetica.probabilidades
 * (contenido/teoria/aritmetica/probabilidades.js; propuesta: docs/etapa20/propuesta-aritmetica.probabilidades.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['probabilidades']) y en
 * Node. No usa ningún motor ni el código de la teoría: todo se cuenta aquí, con fracciones exactas.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   espacio      suma-dados { s } · bolsa { a, b, c } · tarjetas { N, k }
 *   union        o-grupos { N, a, b, c } · ninguno { N, a, b, c } · dado-o { ev }
 *   condicional  tabla { n1, n2, a, b } · suma-sabida { s } · taller { N, a, b, c }
 *   reposicion   sin-devolver { n, b } · devolviendo { n, b } · moneda-dado { k }
 *   bayes        total { pa, da, db } · origen { pa, da, db } · urnas { r1, a1, r2, a2 }
 *   esperanza    tabla-valores { x, p } · costo { c, g, k } · precio-justo { g, k }
 *
 * Reglas de la unidad: cuentas exactas, con fracciones; toda probabilidad entre 0 y 1 (se comprueba al armar); dos dados
 * son 36 pares igual de probables. La práctica no repite ninguna Predice de la unidad (3 y 2 contra 5 y 4 fichas; 40
 * alumnos con 18, 15 y 6; 30 con 12, 10 y 5; 4 naranjas y 2 blancas sin devolver; 75 % con 4 % y 25 % con 20 %; el dado
 * común en la esperanza).
 * Errores: códigos de la unidad (E-* y H-*), hipótesis de diseño; cada explicación dice el valor de su alternativa.
 * Colores, solo en la solución: lo pedido violeta (x: f), lo favorable naranja (a: o), el total turquesa (b: i).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'probabilidades';
  const UNIDAD = 'aritmetica.probabilidades';
  const v = P.v;
  const COLOR = { x: { nombre: 'la probabilidad o el promedio pedido', color: 'f' }, a: { nombre: 'los casos favorables', color: 'o' }, b: { nombre: 'el total de casos', color: 'i' } };
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  // Un número racional de denominador chico, escrito como fracción reducida: 0,375 → «3/8».
  function fr(x) {
    for (let d = 1; d <= 20000; d++) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-12) return P.textoFraccion([n, d]); }
    throw new Error(`fr: ${x} no es una fracción de denominador chico`);
  }
  const coma = x => P.formatear(x, 4).replace(/\s/g, '');
  const pct = x => `${coma(x * 100)} %`;
  // Un promedio: decimal si tiene a lo más dos cifras decimales; si no, fracción (20/3, no 6,67).
  const num = x => (Math.abs(x * 100 - Math.round(x * 100)) < 1e-9 ? coma(x) : fr(x));
  const soles = x => `${num(x)} ${Math.abs(x) === 1 ? 'sol' : 'soles'}`;
  const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
  // «6/10 = 3/5.», o solo «5/9.» si ya está reducida.
  const red = (k, n) => (mcd(k, n) === 1 ? `${k}/${n}.` : `${k}/${n} = ${fr(k / n)}.`);
  const e = (id, valor, explica) => ({ id, valor, explica });
  const DADOS = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) DADOS.push([i, j]);
  const contar = (xs, p) => xs.filter(p).length;

  const D = {
    lap: 'P(A) = casos de A ÷ todos los casos, si todos son igual de probables.',
    dados: 'Dos dados dan 6 × 6 = 36 pares, todos igual de probables.',
    dado: 'Un dado común tiene 6 caras, del 1 al 6, igual de probables.',
    o: 'P(A o B) = P(A) + P(B) − P(A y B).',
    no: 'P(no A) = 1 − P(A).',
    cond: 'P(A | B) = casos de A y B ÷ casos de B: se cuenta solo dentro de lo que se sabe.',
    prod: 'P(A y B) = P(A) × P(B | A): la segunda, con lo que quedó después de la primera.',
    ind: 'Si no influyen uno en otro: P(A y B) = P(A) × P(B).',
    total: 'P(F) = P(A) × P(F | A) + P(B) × P(F | B), con F: la pieza sale fallada.',
    bayes: 'P(B | F) = P(B) × P(F | B) ÷ P(F).',
    urnas: 'P(urna 1 | roja) = P(urna 1) × P(roja | urna 1) ÷ P(roja).',
    rojas: 'P(roja) = suma, por cada urna, de P(urna) × P(roja | urna).',
    esp: 'E[X] = suma de cada valor por su probabilidad.',
  };

  // Distancia entre dos textos, trozo por trozo (la misma medida de nucleo/probar-generador.js).
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const distancia = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function subconjuntos(l, k) {
    if (k === 0) return [[]];
    const r = [];
    for (let i = 0; i <= l.length - k; i++) for (const resto of subconjuntos(l.slice(i + 1), k - 1)) r.push([l[i], ...resto]);
    return r;
  }
  function elegir(correcta, pool, texto) {
    const central = sub => { const al = [correcta, ...sub.map(z => z.valor)].map(texto), sc = al.map(a => al.reduce((t, b) => t + distancia(a, b), 0)), m = Math.min(...sc); return sc[0] === m && sc.filter(x => x === m).length === 1; };
    const extremo = sub => { const vs = [correcta, ...sub.map(z => z.valor)]; return correcta === Math.max(...vs) || correcta === Math.min(...vs); };
    const subs = [4, 3].flatMap(k => (pool.length >= k ? subconjuntos(pool, k) : []));
    return subs.find(x => !central(x) && !extremo(x)) || subs.find(x => !central(x)) || null;
  }
  // Arma el problema. o.tipo de valor: 'prob' (fracción), 'pct' (porcentaje) o 'soles' / 'num' (promedios).
  function cerrar(rng, o) {
    const tipo = o.formato || 'prob', texto = tipo === 'pct' ? pct : tipo === 'soles' ? soles : tipo === 'num' ? num : fr;
    const esProb = tipo === 'prob' || tipo === 'pct';
    if (esProb && !(o.correcta >= 0 && o.correcta <= 1)) throw new Error(`${o.datos.tipo}: probabilidad fuera de [0, 1]`);
    const validos = o.errores.filter(z => Number.isFinite(z.valor) && Math.abs(z.valor - o.correcta) > 1e-12 && (!esProb || (z.valor >= 0 && z.valor <= 1)));
    // Sin repetir texto, y en orden barajado; después se eligen 4 (o 3) con los que la correcta no queda sola en el
    // centro por su escritura ni, si se puede, en un extremo por su valor (lo mide probarFugas).
    const vistos = new Set([texto(o.correcta)]), pool = [];
    for (const z of rng.barajar(validos)) { const t = texto(z.valor); if (!vistos.has(t)) { vistos.add(t); pool.push(z); } }
    const sub = elegir(o.correcta, pool, texto);
    if (!sub) return null;
    const errores = sub.map(z => ({ id: z.id, valor: z.valor, explicacion: z.explica(texto(z.valor)), respaldo: 'hipotesis', fuente: null }));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto, negativos: true, total: 5 });
    if (alternativas.length < 4) return null;
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: [o.enunciado], pregunta: [o.pregunta], datos: o.datos_.slice(), alternativas,
      solucion: o.solucion.map(l => (Array.isArray(l) ? l : [l])).concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: '' }, _datos: o.datos,
    };
  }
  const ent = (rng, a, b) => rng.entero(a, b);

  // ---------- Idea 1: casos igual de probables ----------
  function tSumaDados(rng) {
    const s = ent(rng, 3, 11), k = contar(DADOS, ([i, j]) => i + j === s), p = k / 36;
    return cerrar(rng, { datos: { tipo: 'suma-dados', s }, datos_: [D.dados], correcta: p,
      errores: [e('E-EQUI', 1 / 11, t => `${t} toma las 11 sumas como igual de probables. Pero la suma ${s} sale de ${k} pares, y no todas las sumas salen de igual número.`),
        e('H-ORD', Math.ceil(k / 2) / 36, t => `${t} cuenta (a; b) y (b; a) como un solo par. Con dos dados distintos son dos casos.`),
        e('H-ORD', Math.ceil(k / 2) / 21, t => `${t} cuenta los pares sin orden, 21 en total. Esos 21 no son igual de probables.`),
        e('H-COMP', 1 - p, t => `${t} es la de que no sumen ${s}.`),
        e('H-TOT', k <= 6 ? k / 6 : NaN, t => `${t} pone los ${k} pares sobre 6. Dos dados dan 36 pares.`)],
      enunciado: `Se lanzan dos dados, uno blanco y uno negro.`, pregunta: `¿Cuál es la probabilidad de que sumen ${s}?`,
      solucion: [['Hay ', v('b', '36'), ' pares igual de probables; suman ', String(s), ': ', v('a', String(k)), '.'], [red(k, 36)]] });
  }
  function tBolsa(rng) {
    const [ca, cb, cc] = rng.elegir([['rojas', 'azules', 'verdes'], ['amarillas', 'negras', 'blancas']]);
    const a = ent(rng, 2, 7), b = ent(rng, 2, 7), c = ent(rng, 2, 7), n = a + b + c, p = a / n;
    if ((a === 3 && b + c === 2) || (a === 5 && b + c === 4)) return null;
    return cerrar(rng, { datos: { tipo: 'bolsa', a, b, c }, datos_: [D.lap], correcta: p,
      errores: [e('E-EQUI', 1 / 3, t => `${t} toma los tres colores como igual de probables. Pero hay ${a}, ${b} y ${c} canicas: pesa cuántas hay de cada uno.`),
        e('H-RAZ', a < b + c ? a / (b + c) : NaN, t => `${t} compara las ${ca} con las demás. El total incluye también a las ${ca}: son ${n}.`),
        e('H-COMP', (b + c) / n, t => `${t} es la de que no salga ${ca.replace(/s$/, '')}.`),
        e('H-TOT', 1 / n, t => `${t} es la de una canica en particular. Hay ${a} ${ca}.`)],
      enunciado: `Una bolsa tiene ${a} canicas ${ca}, ${b} ${cb} y ${c} ${cc}, del mismo tamaño. Se saca una sin mirar.`,
      pregunta: `¿Cuál es la probabilidad de que salga ${ca.replace(/s$/, '')}?`,
      solucion: [['Hay ', v('b', String(n)), ' canicas igual de probables; ', ca, ': ', v('a', String(a)), '.'], [red(a, n)]] });
  }
  function tTarjetas(rng) {
    const N = rng.elegir([20, 24, 30, 40, 50]), k = rng.elegir([3, 4, 6, 7]), m = Math.floor(N / k), p = m / N;
    return cerrar(rng, { datos: { tipo: 'tarjetas', N, k }, datos_: [D.lap], correcta: p,
      errores: [e('E-EQUI', 1 / 2, t => `${t} piensa en «múltiplo o no» como mitad y mitad. Hay que contar los múltiplos de ${k}.`),
        e('H-TOT', 1 / k, t => `${t} supone que de cada ${k} tarjetas una es múltiplo, justo. Con ${N} tarjetas hay que contar: son ${m}.`),
        e('H-COMP', 1 - p, t => `${t} es la de que no sea múltiplo de ${k}.`),
        e('H-UNICA', 1 / N, t => `${t} es la de una tarjeta en particular. Los múltiplos de ${k} son ${m}.`)],
      enunciado: `Hay ${N} tarjetas numeradas del 1 al ${N}. Se saca una sin mirar.`, pregunta: `¿Cuál es la probabilidad de que sea múltiplo de ${k}?`,
      solucion: [['Múltiplos de ', String(k), ' hasta ', String(N), ': ', v('a', String(m)), ' de ', v('b', String(N)), '.'], [red(m, N)]] });
  }

  // ---------- Idea 2: o, y, no ----------
  const GRUPOS = [['un salón', 'alumnos', 'van a fútbol', 'van a vóley', 'van a los dos', 'no vaya a ninguno de los dos'], ['una academia', 'postulantes', 'llevan Física', 'llevan Química', 'llevan los dos cursos', 'no lleve ninguno de los dos cursos']];
  function grupoBase(rng) {
    const [lug, gente, ea, eb, ed, pideNo] = rng.elegir(GRUPOS), N = rng.elegir([30, 40, 50, 60]);
    const a = ent(rng, Math.round(N * 0.3), Math.round(N * 0.5)), b = ent(rng, Math.round(N * 0.2), Math.round(N * 0.4)), c = ent(rng, 2, Math.min(a, b) - 2);
    if (N === 40 && a === 18 && b === 15 && c === 6) return null;
    return { lug, gente, ea, eb, ed, pideNo, N, a, b, c, u: a + b - c, enun: `En ${lug} de ${N} ${gente}, ${a} ${ea}, ${b} ${eb} y ${c} ${ed}. Se elige uno al azar.` };
  }
  function tOGrupos(rng) {
    const g = grupoBase(rng); if (!g) return null;
    const { N, a, b, c, u, ea, eb, ed } = g;
    return cerrar(rng, { datos: { tipo: 'o-grupos', N, a, b, c }, datos_: [D.o], correcta: u / N,
      errores: [e('H-DUP', (a + b) / N, t => `${t} suma ${a} + ${b} y cuenta dos veces a los ${c} que ${ed}.`),
        e('H-Y', c / N, t => `${t} cuenta solo a los que ${ed}. «O» pide al menos uno.`),
        e('H-OEX', (u - c) / N, t => `${t} cuenta a los que hacen una sola cosa. «O» también incluye a los ${c} que ${ed}.`),
        e('H-COMP', (N - u) / N, t => `${t} es la parte que no hace ninguna de las dos.`),
        e('H-PARC', a / N, t => `${t} cuenta solo a los que ${ea}. Faltan los que solo ${eb}.`)],
      enunciado: g.enun, pregunta: `¿Cuál es la probabilidad de que ${ea.replace(/^van/, 'vaya').replace(/^llevan/, 'lleve')} o ${eb.replace(/^van a/, 'a').replace(/^llevan/, '')}?`.replace('  ', ' '),
      solucion: [['Al menos uno: ', v('a', `${a} + ${b} − ${c} = ${u}`), ' de ', v('b', String(N)), '.'], [red(u, N)]] });
  }
  function tNinguno(rng) {
    const g = grupoBase(rng); if (!g) return null;
    const { N, a, b, c, u, ea, ed } = g, p = (N - u) / N;
    return cerrar(rng, { datos: { tipo: 'ninguno', N, a, b, c }, datos_: [D.o, D.no], correcta: p,
      errores: [e('H-DUP', (N - a - b) / N, t => `${t} resta ${a} y ${b} del total y quita dos veces a los ${c} que ${ed}.`),
        e('H-COMP', u / N, t => `${t} es la de que haga al menos una cosa: lo contrario de lo pedido.`),
        e('H-Y', (N - c) / N, t => `${t} quita solo a los ${c} que ${ed}. También hay que quitar a los que hacen una sola cosa.`),
        e('H-PARC', (N - a) / N, t => `${t} quita solo a los que ${ea}.`),
        e('H-OEX', (N - (u - c)) / N, t => `${t} quita a los que hacen una sola cosa, pero no a los ${c} que ${ed}.`)],
      enunciado: g.enun, pregunta: `¿Cuál es la probabilidad de que ${g.pideNo}?`,
      solucion: [['Al menos uno: ', `${a} + ${b} − ${c} = ${u}`, '. Ninguno: ', v('a', `${N} − ${u} = ${N - u}`), ' de ', v('b', String(N)), '.'], [red(N - u, N)]] });
  }
  const EV_O = { 'par o mayor que 3': [k => k % 2 === 0, k => k > 3], 'impar o múltiplo de 3': [k => k % 2 === 1, k => k % 3 === 0], 'primo o par': [k => [2, 3, 5].includes(k), k => k % 2 === 0], 'menor que 3 o mayor que 4': [k => k < 3, k => k > 4] };
  function tDadoO(rng) {
    const ev = rng.elegir(Object.keys(EV_O)), [fa, fb] = EV_O[ev], C = [1, 2, 3, 4, 5, 6];
    const na = contar(C, fa), nb = contar(C, fb), nab = contar(C, k => fa(k) && fb(k)), nu = contar(C, k => fa(k) || fb(k));
    return cerrar(rng, { datos: { tipo: 'dado-o', ev }, datos_: [D.dado, D.o], correcta: nu / 6,
      errores: [e('H-DUP', (na + nb) / 6, t => `${t} suma ${na} + ${nb} casos y cuenta dos veces los que cumplen las dos cosas.`),
        e('H-Y', nab / 6, t => `${t} cuenta solo las caras que cumplen las dos cosas. «O» pide al menos una.`),
        e('H-COMP', (6 - nu) / 6, t => `${t} es la de que no cumpla ninguna de las dos.`),
        e('H-PARC', na / 6, t => `${t} cuenta solo la primera condición.`),
        e('H-OEX', (nu - nab) / 6, t => `${t} cuenta las caras que cumplen una sola cosa. «O» también incluye las que cumplen las dos.`)],
      enunciado: 'Se lanza un dado común.', pregunta: `¿Cuál es la probabilidad de que salga ${ev}?`,
      solucion: [['Caras que cumplen al menos una: ', v('a', String(nu)), ' de ', v('b', '6'), '.'], [red(nu, 6)]] });
  }

  // ---------- Idea 3: saber algo achica el total ----------
  function tTabla(rng) {
    const [lug, g1, g2, hace, hace1, pide] = rng.elegir([['un colegio', 'varones', 'mujeres', 'van en bicicleta', 'va en bicicleta', 'sea mujer'], ['una feria', 'niños', 'adultos', 'compraron libros', 'compró libros', 'sea adulto']]);
    const n1 = ent(rng, 10, 30), n2 = ent(rng, 10, 30), a = ent(rng, 2, n1 - 2), b = ent(rng, 2, n2 - 2), N = n1 + n2, s = a + b, p = b / s;
    return cerrar(rng, { datos: { tipo: 'tabla', n1, n2, a, b }, datos_: [D.cond], correcta: p,
      errores: [e('E-CON', b / N, t => `${t} pone a los ${b} sobre todo el grupo. Ya se sabe que el elegido ${hace1}: el total son ${s}.`),
        e('E-INV', b / n2, t => `${t} pone a los ${b} sobre los ${n2} ${g2}. Lo que se sabe es que ${hace1}.`),
        e('H-SINC', n2 / N, t => `${t} es la parte de ${g2} en todo el grupo, sin usar lo que se sabe.`),
        e('H-COMP', a / s, t => `${t} cuenta a los ${g1} que ${hace}.`),
        e('E-EQUI', 1 / 2, t => `${t} supone mitad y mitad. Entre los que ${hace} no hay tantos ${g1} como ${g2}.`)],
      enunciado: `En ${lug} hay ${n1} ${g1} y ${n2} ${g2}. De ellos, ${hace} ${a} ${g1} y ${b} ${g2}. Se elige a uno que ${hace1}.`, pregunta: `¿Cuál es la probabilidad de que ${pide}?`,
      solucion: [['Lo que se sabe: ', hace1, '. Son ', v('b', `${a} + ${b} = ${s}`), '; de ellos, ', v('a', String(b)), ` son ${g2}.`], [red(b, s)]] });
  }
  function tSumaSabida(rng) {
    const s = ent(rng, 4, 10), U = DADOS.filter(([i, j]) => i + j === s), k = contar(U, ([i]) => i % 2 === 0), p = k / U.length;
    if (k === 0) return null;
    return cerrar(rng, { datos: { tipo: 'suma-sabida', s }, datos_: [D.dados, D.cond], correcta: p,
      errores: [e('E-CON', k / 36, t => `${t} pone los ${k} pares sobre 36. Ya se sabe la suma: quedan ${U.length} pares.`),
        e('H-SINC', 1 / 2, t => `${t} es la de que el blanco salga par sin saber nada. La suma cambia el total.`),
        e('H-COMP', (U.length - k) / U.length, t => `${t} cuenta los pares con el blanco impar.`),
        e('H-TOT', U.length / 36, t => `${t} es la de que sumen ${s}: eso es lo que se sabe, no lo que se pide.`)],
      enunciado: `Se lanzan dos dados, uno blanco y uno negro, y te dicen que sumaron ${s}.`, pregunta: '¿Cuál es la probabilidad de que el blanco haya salido par?',
      solucion: [['Suman ', String(s), ': ', v('b', pl(U.length, 'par', 'pares')), '. Con el blanco par: ', v('a', String(k)), '.'], [red(k, U.length)]] });
  }
  function tTaller(rng) {
    const N = 30, a = ent(rng, 9, 14), b = ent(rng, 8, 12), c = ent(rng, 2, Math.min(a, b) - 2), p = c / a;
    if (a === 12 && b === 10 && c === 5) return null;
    return cerrar(rng, { datos: { tipo: 'taller', N, a, b, c }, datos_: [D.cond], correcta: p,
      errores: [e('E-CON', c / N, t => `${t} mira a todo el salón. Ya se sabe que va a teatro: el total son ${a}.`),
        e('E-INV', c / b, t => `${t} pone a los ${c} sobre los ${b} de música. Lo que se sabe es que va a teatro.`),
        e('H-SINC', b / N, t => `${t} es la parte de música en todo el salón, sin usar lo que se sabe.`),
        e('H-COMP', (a - c) / a, t => `${t} cuenta a los de teatro que no van a música.`),
        e('H-TOT', a / N, t => `${t} es la parte que va a teatro: eso es lo que se sabe.`)],
      enunciado: `En un salón de ${N} alumnos, ${a} van a teatro, ${b} a música y ${c} a los dos. Se elige a un alumno que va a teatro.`, pregunta: '¿Cuál es la probabilidad de que también vaya a música?',
      solucion: [['Lo que se sabe: va a teatro. Son ', v('b', String(a)), '; de ellos, ', v('a', String(c)), ' van a música.'], [red(c, a)]] });
  }

  // ---------- Idea 4: uno tras otro ----------
  const BOLSA = [['lapiceros', 'azules', 'negros', 'azul', false], ['fichas', 'rojas', 'blancas', 'roja', true]];
  function tSinDevolver(rng) {
    const [cosa, ca, cb, sa, fem] = rng.elegir(BOLSA), n = ent(rng, 3, 7), b = ent(rng, 2, 6), T = n + b, p = (n * (n - 1)) / (T * (T - 1));
    if (n === 4 && b === 2) return null;
    return cerrar(rng, { datos: { tipo: 'sin-devolver', n, b }, datos_: [D.prod], correcta: p,
      errores: [e('H-REPON', (n * n) / (T * T), t => `${t} usa ${n}/${T} dos veces, como si devolvieras. Sin devolver, la segunda vez quedan ${n - 1} de ${T - 1}.`),
        e('H-PRIM', n / T, t => `${t} es solo la primera extracción.`),
        e('H-SEG', (n - 1) / (T - 1), t => `${t} es solo la segunda, después de sacar ${fem ? 'una' : 'uno'} ${sa}.`),
        e('H-TOT', (n * (n - 1)) / (T * T), t => `${t} quita ${fem ? 'la primera' : 'el primero'} de arriba pero no del total, que también baja a ${T - 1}.`),
        e('H-CLASE', (b * (b - 1)) / (T * (T - 1)), t => `${t} es la de que los dos sean ${cb}.`)],
      enunciado: `Una caja tiene ${n} ${cosa} ${ca} y ${b} ${cb}. Se sacan dos, ${fem ? 'una tras otra' : 'uno tras otro'}, sin devolver.`, pregunta: `¿Cuál es la probabilidad de que ${fem ? 'las' : 'los'} dos sean ${ca}?`,
      solucion: [['Primera: ', v('a', `${n}/${T}`), '. Sin devolver quedan ', v('b', `${n - 1} de ${T - 1}`), '.'], [`${n}/${T} × ${n - 1}/${T - 1} = ${fr(p)}.`]] });
  }
  function tDevolviendo(rng) {
    const [cosa, ca, cb, sa, fem] = rng.elegir(BOLSA), n = ent(rng, 2, 6), b = ent(rng, 2, 6), T = n + b, p = (n * n) / (T * T);
    return cerrar(rng, { datos: { tipo: 'devolviendo', n, b }, datos_: [D.ind], correcta: p,
      errores: [e('H-SINREP', (n * (n - 1)) / (T * (T - 1)), t => `${t} resta ${fem ? 'una' : 'uno'} la segunda vez. Pero ${fem ? 'la primera se devuelve' : 'el primero se devuelve'}: la caja queda igual.`),
        e('H-PRIM', n / T, t => `${t} es solo la primera extracción.`),
        e('E-EXC', Math.min(2 * n / T, 2), t => `${t} suma las dos probabilidades. Se piden las dos cosas: se multiplica.`),
        e('H-CLASE', (b * b) / (T * T), t => `${t} es la de que las dos veces salga ${cb.replace(/s$/, '')}.`)],
      enunciado: `Una caja tiene ${n} ${cosa} ${ca} y ${b} ${cb}. Se saca ${fem ? 'una' : 'uno'}, se mira, se devuelve, y se saca otra vez.`, pregunta: `¿Cuál es la probabilidad de que las dos veces salga ${fem ? 'una' : 'uno'} ${sa}?`,
      solucion: [['Se devuelve: las dos veces es ', v('a', `${n}/${T}`), '.'], [`${n}/${T} × ${n}/${T} = ${fr(p)}.`]] });
  }
  const EV_D = { 'mayor que 4': 2, 'par': 3, 'menor que 3': 2, 'múltiplo de 3': 2, '1': 1 };
  function tMonedaDado(rng) {
    const ev = rng.elegir(Object.keys(EV_D)), k = EV_D[ev], p = (1 / 2) * (k / 6);
    return cerrar(rng, { datos: { tipo: 'moneda-dado', ev, k }, datos_: [D.ind], correcta: p,
      errores: [e('E-EXC', 1 / 2 + k / 6, t => `${t} suma 1/2 + ${k}/6. Se piden las dos cosas a la vez: se multiplica.`),
        e('H-OEX', 1 - (1 / 2) * (1 - k / 6), t => `${t} es la de que pase al menos una de las dos.`),
        e('H-SEG', k / 6, t => `${t} es solo la del dado. Falta multiplicar por la de la moneda.`),
        e('H-PRIM', 1 / 2, t => `${t} es solo la de la moneda.`),
        e('H-UNICA', k > 1 ? 1 / 12 : NaN, t => `${t} cuenta un solo caso a favor de los 12. Con cara, el dado tiene ${k} caras que sirven.`),
        e('H-TOT', k / 36, t => `${t} usa 36 casos, como con dos dados. Una moneda y un dado dan 2 × 6 = 12.`)],
      enunciado: 'Se lanzan una moneda y un dado común.', pregunta: `¿Cuál es la probabilidad de que salga cara y que el dado salga ${ev}?`,
      solucion: [['Moneda: ', v('a', '1/2'), '. Dado: ', v('a', `${k}/6`), '. No influyen uno en otro.'], [`1/2 × ${k}/6 = ${fr(p)}.`]] });
  }

  // ---------- Idea 5: de dónde viene un fallado ----------
  function maquinas(rng) {
    const pa = rng.elegir([40, 50, 60, 70, 80]), da = rng.elegir([2, 4, 5, 10]), db = rng.elegir([5, 10, 15, 20]);
    if (da === db || (pa === 75 && da === 4 && db === 20)) return null;
    return { pa, da, db, fa: pa * da, fb: (100 - pa) * db, enun: `La máquina A hace el ${pa} % de las piezas y falla en el ${da} % de las suyas. La B hace el resto y falla en el ${db} %.` };
  }
  function tTotal(rng) {
    const m = maquinas(rng); if (!m) return null;
    const { pa, da, db, fa, fb } = m, p = (fa + fb) / 10000;
    return cerrar(rng, { datos: { tipo: 'total', pa, da, db }, datos_: [D.total], correcta: p, formato: 'pct',
      errores: [e('H-PROM', (da + db) / 200, t => `${t} promedia ${da} % y ${db} % sin pesar cuánto hace cada máquina.`),
        e('H-DUP', (da + db) / 100, t => `${t} suma los dos porcentajes. Cada uno es de su parte, no del total.`),
        e('H-PARC', fa / 10000, t => `${t} es lo que aporta A. Falta sumar lo de B.`),
        e('H-PARC', fb / 10000, t => `${t} es lo que aporta B. Falta sumar lo de A.`),
        e('H-PARC', db / 100, t => `${t} usa la falla de B para todo. B hace solo el ${100 - pa} %.`)],
      enunciado: m.enun, pregunta: '¿Qué probabilidad hay de que una pieza salga fallada?',
      solucion: [['A aporta ', v('a', `${pa} % × ${da} %`), ' y B, ', v('a', `${100 - pa} % × ${db} %`), '.'], [`${coma(fa / 100)} % + ${coma(fb / 100)} % = ${pct(p)}.`]] });
  }
  function tOrigen(rng) {
    const m = maquinas(rng); if (!m) return null;
    const { pa, da, db, fa, fb } = m, p = fb / (fa + fb);
    return cerrar(rng, { datos: { tipo: 'origen', pa, da, db }, datos_: [D.total, D.bayes], correcta: p,
      errores: [e('E-BASE', (100 - pa) / 100, t => `${t} es la parte que hace B de todo. Ya se sabe que la pieza salió fallada.`),
        e('E-INV', db / 100, t => `${t} es la falla de B entre sus piezas. Se pregunta al revés: entre las falladas, la parte de B.`),
        e('E-EQUI', 1 / 2, t => `${t} supone mitad y mitad entre las dos máquinas. Hay que pesar cuántas falladas hace cada una.`),
        e('H-COMP', fa / (fa + fb), t => `${t} es la parte de A entre las falladas.`),
        e('H-TOT', (fa + fb) / 10000, t => `${t} es la de que una pieza salga fallada. Falta ver qué parte de eso viene de B.`)],
      enunciado: m.enun, pregunta: 'Una pieza salió fallada. ¿Qué probabilidad hay de que la haya hecho B?',
      solucion: [['De cada 10 000 piezas: A falla ', v('a', String(fa)), ' y B falla ', v('a', String(fb)), '.'], [`${fb} ÷ ${fa + fb} = ${fr(p)}.`]] });
  }
  function tUrnas(rng) {
    const r1 = ent(rng, 1, 5), a1 = ent(rng, 1, 5), r2 = ent(rng, 1, 5), a2 = ent(rng, 1, 5), T1 = r1 + a1, T2 = r2 + a2;
    if (r1 * T2 === r2 * T1) return null;
    const u1 = r1 / T1 / 2, u2 = r2 / T2 / 2, p = u1 / (u1 + u2);
    return cerrar(rng, { datos: { tipo: 'urnas', r1, a1, r2, a2 }, datos_: [D.rojas, D.urnas], correcta: p,
      errores: [e('E-BASE', 1 / 2, t => `${t} es la de elegir la urna 1 con la moneda. Ya se sabe que salió roja.`),
        e('E-INV', r1 / T1, t => `${t} es la de sacar roja de la urna 1. Se pregunta al revés.`),
        e('H-COMP', u2 / (u1 + u2), t => `${t} es la parte de la urna 2 entre las rojas.`),
        e('H-TOT', u1 + u2, t => `${t} es la de que salga roja. Falta ver qué parte viene de la urna 1.`)],
      enunciado: `La urna 1 tiene ${pl(r1, 'bolilla roja', 'bolillas rojas')} y ${pl(a1, 'azul', 'azules')}; la urna 2, ${pl(r2, 'roja', 'rojas')} y ${pl(a2, 'azul', 'azules')}. Se elige la urna con una moneda y se saca una bolilla: es roja.`,
      pregunta: '¿Cuál es la probabilidad de que venga de la urna 1?',
      solucion: [['Roja por la urna 1: ', v('a', `1/2 × ${r1}/${T1}`), '. Por la urna 2: ', v('a', `1/2 × ${r2}/${T2}`), '.'], [`${fr(u1)} ÷ (${fr(u1)} + ${fr(u2)}) = ${fr(p)}.`]] });
  }

  // ---------- Idea 6: el promedio a la larga ----------
  function tTablaValores(rng) {
    const x = [ent(rng, 0, 3), ent(rng, 4, 7), ent(rng, 8, 12)], pb = rng.elegir([[1, 2, 1, 4], [1, 1, 2, 4], [2, 1, 1, 4], [1, 3, 1, 5], [3, 1, 1, 5], [1, 1, 3, 5]]);
    const q = pb.slice(0, 3).map(k => k / pb[3]), E = x.reduce((u, w, i) => u + w * q[i], 0), moda = x[pb.indexOf(Math.max(...pb.slice(0, 3)))];
    return cerrar(rng, { datos: { tipo: 'tabla-valores', x, p: pb }, datos_: [D.esp], correcta: E, formato: 'num',
      errores: [e('H-PROM', (x[0] + x[1] + x[2]) / 3, t => `${t} promedia los tres valores sin pesarlos.`),
        e('H-SUMA', x[0] + x[1] + x[2], t => `${t} suma los valores sin multiplicarlos por su probabilidad.`),
        e('H-MODA', moda, t => `${t} es el valor más probable, no el promedio.`),
        e('H-DIV', E / 3, t => `${t} pesa bien y además divide entre 3. Las probabilidades ya hacen el promedio.`),
        e('H-PARC', x[0] * q[0] + x[1] * q[1], t => `${t} suma solo los dos primeros productos. Falta el de ${x[2]}.`)],
      enunciado: `X vale ${x[0]}, ${x[1]} o ${x[2]}, con probabilidades ${q.map(fr).join(', ').replace(/, ([^,]+)$/, ' y $1')}.`, pregunta: '¿Cuánto vale E[X]?',
      solucion: [['Cada valor por su probabilidad: ', x.map((w, i) => `${w} × ${fr(q[i])}`).join(' + '), '.'], [`E[X] = ${num(E)}.`]] });
  }
  const PREMIO = [['sale 6', 1], ['sale 5 o 6', 2], ['sale par', 3]];
  function tCosto(rng) {
    const [ev, k] = rng.elegir(PREMIO), g = (6 / k) * ent(rng, 2, 6), m = (g * k) / 6, c = ent(rng, 1, 2 * m);
    if (c === m) return null;
    const E = m - c;
    return cerrar(rng, { datos: { tipo: 'costo', c, g, k }, datos_: [D.dado, D.esp], correcta: E, formato: 'soles',
      errores: [e('H-SIN', m, t => `${t} es lo que vale el premio en promedio. Falta descontar lo que pagas.`),
        e('H-PREMIO', g - c, t => `${t} es lo que ganas solo cuando ${ev}, y eso pasa con ${k}/6.`),
        e('H-SIGNO', -E, t => `${t} resta al revés: al promedio del premio se le quita lo que pagas.`),
        e('E-EQUI', 0, t => `${t} supone que ganar y perder se compensan. No tienen por qué.`),
        e('H-UNICA', k > 1 ? g / 6 - c : NaN, t => `${t} reparte el premio entre 6 casos, pero ganas en ${k}.`)],
      enunciado: `Pagas ${soles(c)} por lanzar un dado. Si ${ev}, recibes ${soles(g)}; si no, nada.`, pregunta: '¿Cuánto ganas en promedio por juego?',
      solucion: [['El premio vale en promedio ', v('a', `${g} × ${k}/6 = ${num(m)}`), '.'], [`${num(m)} − ${c} = ${num(E)}.`]] });
  }
  function tPrecioJusto(rng) {
    const n = rng.elegir([8, 10]), k = ent(rng, 1, 3), g = (n / mcd(n, k)) * ent(rng, 2, 5), m = (g * k) / n;
    return cerrar(rng, { datos: { tipo: 'precio-justo', g, k, n }, datos_: [D.esp], correcta: m, formato: 'soles',
      errores: [e('H-PREMIO', g, t => `${t} es el premio entero, pero solo sale con ${k}/${n}.`),
        e('H-UNICA', k > 1 ? g / n : NaN, t => `${t} reparte el premio entre ${n} casos, pero ganas en ${k}.`),
        e('E-EQUI', g / 2, t => `${t} supone que ganar o no salen mitad y mitad. Ganar tiene ${k}/${n}.`),
        e('H-PESO', g * k, t => `${t} multiplica el premio por los ${k} casos a favor. Falta dividir entre los ${n}.`),
        e('H-COMP', (g * (n - k)) / n, t => `${t} usa la probabilidad de perder, ${n - k}/${n}.`)],
      enunciado: `Una ruleta tiene ${n} sectores iguales en total, y ${k === 1 ? 'uno de ellos es premiado' : `${k} de ellos son premiados`}. Si cae en ${k === 1 ? 'el premiado' : 'uno premiado'}, paga ${soles(g)}; si no, nada.`,
      pregunta: '¿Cuánto debería costar jugar para que, a la larga, nadie gane ni pierda?',
      solucion: [['El premio vale en promedio ', v('a', `${g} × ${k}/${n}`), '.'], [`Precio justo: ${soles(m)}.`]] });
  }

  const CONSTR = { 'suma-dados': tSumaDados, bolsa: tBolsa, tarjetas: tTarjetas, 'o-grupos': tOGrupos, ninguno: tNinguno, 'dado-o': tDadoO,
    tabla: tTabla, 'suma-sabida': tSumaSabida, taller: tTaller, 'sin-devolver': tSinDevolver, devolviendo: tDevolviendo, 'moneda-dado': tMonedaDado,
    total: tTotal, origen: tOrigen, urnas: tUrnas, 'tabla-valores': tTablaValores, costo: tCosto, 'precio-justo': tPrecioJusto };
  const TIPOS_POR_IDEA = {
    espacio: ['suma-dados', 'bolsa', 'tarjetas'], union: ['o-grupos', 'ninguno', 'dado-o'], condicional: ['tabla', 'suma-sabida', 'taller'],
    reposicion: ['sin-devolver', 'devolviendo', 'moneda-dado'], bayes: ['total', 'origen', 'urnas'], esperanza: ['tabla-valores', 'costo', 'precio-justo'],
  };
  const TIPOS = Object.keys(CONSTR);

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 5000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    const C = [1, 2, 3, 4, 5, 6];
    switch (d.tipo) {
      case 'suma-dados': return contar(DADOS, ([i, j]) => i + j === d.s) / 36;
      case 'bolsa': return d.a / (d.a + d.b + d.c);
      case 'tarjetas': return Math.floor(d.N / d.k) / d.N;
      case 'o-grupos': return (d.a + d.b - d.c) / d.N;
      case 'ninguno': return (d.N - d.a - d.b + d.c) / d.N;
      case 'dado-o': { const [fa, fb] = EV_O[d.ev]; return contar(C, k => fa(k) || fb(k)) / 6; }
      case 'tabla': return d.b / (d.a + d.b);
      case 'suma-sabida': { const U = DADOS.filter(([i, j]) => i + j === d.s); return contar(U, ([i]) => i % 2 === 0) / U.length; }
      case 'taller': return d.c / d.a;
      case 'sin-devolver': { const T = d.n + d.b; return (d.n / T) * ((d.n - 1) / (T - 1)); }
      case 'devolviendo': { const T = d.n + d.b; return (d.n / T) ** 2; }
      case 'moneda-dado': return d.k / 12;
      case 'total': return (d.pa * d.da + (100 - d.pa) * d.db) / 10000;
      case 'origen': return ((100 - d.pa) * d.db) / (d.pa * d.da + (100 - d.pa) * d.db);
      case 'urnas': { const u1 = d.r1 / (d.r1 + d.a1), u2 = d.r2 / (d.r2 + d.a2); return u1 / (u1 + u2); }
      case 'tabla-valores': return d.x.reduce((u, w, i) => u + (w * d.p[i]) / d.p[3], 0);
      case 'costo': return (d.g * d.k) / 6 - d.c;
      case 'precio-justo': return (d.g * d.k) / d.n;
    }
    return null;
  }

  const calc = { resolver };
  return { id: ID, titulo: 'Probabilidades: casos, o y no, condición, uno tras otro, origen y promedio', generar, calc, resolver, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
