/*
 * Generador: elementos recreativos (dominó, dados y cerillas), una práctica por idea (unidad
 * razonamiento-matematico.juegos-recreativos, etapa 13; propuesta: docs/etapa13/propuesta-razonamiento-matematico.md).
 * Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador (window.Generadores['rm-recreativos-ideas']) y
 * en Node. Las escenas viejas (dados-caras, dados-domino, probabilidad-dados, rm-trasvases, rm-movimientos) siguen en
 * «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   domino          fichas { n } · con-numero { n, q } · suman { n, S }
 *   puntos          total { n } · veces { n, k } · escondida { n, vistos }
 *   dados           pila { k, a } · tres-caras { arr, fre, der } · arriba-de-la-pila { k, O }
 *   a-la-vista      fila { k } · pared { b, w } · pila-vista { k }
 *   dado-que-rueda  recto { d, m, r } · giro { d, a, b } · mesa { d, r }   (d = [arriba, abajo, frente, atrás, izq, der])
 *   cerillas        cerillas { f, c } · cuadrados { f, c } · quitar { f, c }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores: RME10 (opuestas), RME11 (contar como tapado lo que se ve) y RME12 (contar con orden), de
 * docs/investigacion/razonamiento-espacial-ideas-erroneas.md; RMP250 a RMP279 de docs/investigacion/codigos-rm-procesos.md
 * («Elementos recreativos», todos hipótesis).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-recreativos-ideas';
  const UNIDAD = 'razonamiento-matematico.juegos-recreativos';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: null });
  const f = x => P.formatear(x, 0);
  const v = P.v;
  const limpios = es => es.filter(e => e && Number.isInteger(e.valor) && e.valor > 0);
  const unoA = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  // ---------- Cuentas ----------
  const fichas = n => (n + 1) * (n + 2) / 2;
  const suma = n => n * (n + 1) / 2;
  const puntos = n => (n + 2) * suma(n);
  const sumanS = (n, S) => unoA(0, n).reduce((c, a) => c + unoA(a, n).filter(b => a + b === S).length, 0);
  // Dado: [arriba, abajo, frente, atrás, izquierda, derecha]; las 24 posiciones salen de girar el dado común.
  const G = [d => [d[0], d[1], d[5], d[4], d[2], d[3]], d => [d[4], d[5], d[2], d[3], d[1], d[0]], d => [d[2], d[3], d[1], d[0], d[4], d[5]]];
  const POS = (() => { const m = new Map(), q = [[1, 6, 2, 5, 3, 4]]; while (q.length) { const d = q.pop(); if (!m.has(d.join())) { m.set(d.join(), d); G.forEach(g => q.push(g(d))); } } return [...m.values()]; })();
  const rodDer = d => [d[4], d[5], d[2], d[3], d[1], d[0]];
  const rodFondo = d => [d[2], d[3], d[1], d[0], d[4], d[5]];
  const rodar = (d, m, r) => { let x = d; for (let i = 0; i < r; i++) x = m === 'der' ? rodDer(x) : rodFondo(x); return x; };
  const cerillas = (f1, c) => f1 * (c + 1) + c * (f1 + 1);
  const cuadrados = (f1, c) => unoA(1, Math.min(f1, c)).reduce((s, l) => s + (f1 - l + 1) * (c - l + 1), 0);
  // Lo mínimo que se quita para que no quede ningún cuadrado (búsqueda exhaustiva en generador.test.js).
  const QUITAR = { '1x3': 2, '1x4': 2, '1x5': 3, '1x6': 3, '1x7': 4, '2x2': 3, '2x3': 4, '2x4': 5, '2x5': 6, '3x3': 6 };
  const filaMax = k => 21 * k - 6 - 8 * (k - 2);

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    dom: 'Dominó doble n: una ficha por cada pareja de números del 0 al n, dobles incluidos.',
    giro: 'Una ficha girada es la misma: 2–5 y 5–2 son una sola ficha.',
    mitad: 'Cada ficha tiene dos mitades; sus puntos son la suma de las dos.',
    sum: 'Suma del 0 al n: 0 + 1 + 2 + … + n.',
    dado: 'Dado común: caras opuestas suman 7 (el 1 y el 6, el 2 y el 5, el 3 y el 4).',
    tapa: 'Cara tapada: la que toca la mesa, una pared u otro dado.',
    total: 'Un dado común tiene 1 + 2 + 3 + 4 + 5 + 6 = 21 puntos.',
    vec: 'Caras vecinas: comparten una arista; dos caras vecinas nunca son opuestas.',
    vuelco: 'Volcar: el dado pasa a la casilla vecina girando sobre una arista, sin resbalar.',
    grilla: 'Cada cerilla es un lado de un cuadradito; las de adentro son lado de dos.',
    tam: 'Cuadrados de todo tamaño: los cuadraditos y los que forman juntando varios.',
    rompe: 'Un cuadrado se rompe si le falta una cerilla de su contorno.',
  };
  const DATOS = {
    fichas: [D.dom, D.giro], 'con-numero': [D.dom, D.giro], suman: [D.dom, D.giro],
    total: [D.dom, D.mitad, D.sum], veces: [D.dom, D.mitad], escondida: [D.dom, D.mitad, D.sum],
    pila: [D.dado, D.tapa], 'tres-caras': [D.dado], 'arriba-de-la-pila': [D.dado, D.tapa],
    fila: [D.dado, D.total, D.tapa, D.vec], pared: [D.dado, D.total, D.tapa], 'pila-vista': [D.dado, D.total, D.tapa],
    recto: [D.dado, D.vuelco], giro: [D.dado, D.vuelco], mesa: [D.dado, D.vuelco],
    cerillas: [D.grilla], cuadrados: [D.grilla, D.tam], quitar: [D.grilla, D.rompe],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const fmt = x => f(x) + (o.unidad ? ' ' + (x === 1 && o.uno ? o.uno : o.unidad) : '');
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores), rng, texto: fmt });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', fmt(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: (o.correcta === 1 && o.uno) || o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: una ficha por cada pareja ----------
  function tFichas(rng) {
    const n = rng.entero(3, 15), r = fichas(n);
    return cerrar(rng, { datos: { tipo: 'fichas', n }, correcta: r, unidad: 'fichas', uno: 'ficha',
      errores: [h('RME12', (n + 1) ** 2, 'Así 2–5 y 5–2 salen como dos fichas: es la misma girada.'), h('RMP250', suma(n), 'Faltan los dobles, uno por cada número.'),
        h('RMP251', r + n + 1, 'Los dobles se contaron dos veces.'), h('RMP250-tope', fichas(n - 1), 'Falta la fila del número más alto.')],
      enunciado: [`Un dominó es doble ${n}: sus números van del 0 al ${n}.`], pregunta: ['¿Cuántas fichas tiene?'],
      solucion: [[`Por filas: ${n + 1} + ${n} + … + 1.`], [`${n + 1} × ${n + 2} ÷ 2 = ${r} fichas.`]] });
  }
  function tConNumero(rng) {
    const n = rng.entero(4, 12), q = rng.entero(0, n), r = n + 1;
    return cerrar(rng, { datos: { tipo: 'con-numero', n, q }, correcta: r, unidad: 'fichas', uno: 'ficha',
      errores: [h('RMP252', n, `Falta el doble ${q}–${q}.`), h('RMP253', n + 2, `El ${q}–${q} es una sola ficha.`), h('RME12', 2 * n + 1, 'La misma ficha girada se contó dos veces.'), h('RMP252-mas', 2 * n + 2, 'Se contaron las dos mitades de cada ficha como fichas.')],
      enunciado: [`Un dominó es doble ${n}.`], pregunta: [`¿Cuántas fichas llevan el ${q}, en una de sus mitades o en las dos?`],
      solucion: [[`El ${q} va una vez con cada número del 0 al ${n}; con él mismo, en su doble.`], [`${n} + 1 = ${r} fichas.`]] });
  }
  function tSuman(rng) {
    const n = rng.entero(5, 12), S = rng.entero(n + 1, 2 * n - 3), r = sumanS(n, S);
    if (r < 2) return null;
    const lista = unoA(S - n, Math.floor(S / 2)).map(a => `${a}–${S - a}`);
    return cerrar(rng, { datos: { tipo: 'suman', n, S }, correcta: r, unidad: 'fichas', uno: 'ficha',
      errores: [h('RME12', 2 * r - (S % 2 ? 0 : 1), 'Cada ficha de números distintos se contó en sus dos órdenes.'), h('RMP254', Math.floor(S / 2) + 1, `Ningún número pasa del ${n}: esas fichas no están.`),
        h('RMP252', S % 2 ? r + 1 : r - 1, S % 2 ? `${S} es impar: ningún doble suma ${S}.` : `Falta el doble ${S / 2}–${S / 2}.`), h('RMP253', r + 2, 'Se agregaron fichas que no suman eso.')],
      enunciado: [`Un dominó es doble ${n}.`], pregunta: [`¿Cuántas fichas suman ${S} puntos entre sus dos mitades?`],
      solucion: [[`Desde la mitad menor: ${lista.join(', ')}.`], [`Son ${r} fichas.`]] });
  }
  // ---------- Idea 2: los puntos de todo el juego ----------
  function tTotal(rng) {
    const n = rng.entero(3, 14), r = puntos(n);
    return cerrar(rng, { datos: { tipo: 'total', n }, correcta: r, unidad: 'puntos', uno: 'punto',
      errores: [h('RMP255', (n + 1) * suma(n), `Cada número sale ${n + 2} veces, no ${n + 1}.`), h('RME12', 2 * r, 'Cada ficha se contó dos veces.'), h('RMP256', suma(n), 'Así cada número sale una sola vez.'), h('RMP255-n', n * suma(n), 'Faltan los dobles.')],
      enunciado: [`Un dominó es doble ${n}: sus números van del 0 al ${n}.`], pregunta: ['¿Cuántos puntos hay entre todas sus fichas?'],
      solucion: [[`Cada número sale ${n} + 2 = ${n + 2} veces; del 0 al ${n} suman ${suma(n)}.`], [`${n + 2} × ${suma(n)} = ${r} puntos.`]] });
  }
  function tVeces(rng) {
    const n = rng.entero(3, 14), k = rng.entero(1, n), r = n + 2;
    return cerrar(rng, { datos: { tipo: 'veces', n, k }, correcta: r, unidad: 'veces', uno: 'vez',
      errores: [h('RMP255', n + 1, `En su doble el ${k} sale dos veces.`), h('RMP252', n, `Falta su doble, con dos ${k}.`), h('RME12', 2 * n + 2, 'La misma ficha girada se contó dos veces.'), h('RMP253', n + 3, 'Sobra una vez.')],
      enunciado: [`Un dominó es doble ${n}.`], pregunta: [`Contando mitad por mitad, ¿cuántas veces sale el ${k} en todo el juego?`],
      solucion: [[`Una vez en cada una de las ${n} fichas con otro número, y dos en el ${k}–${k}.`], [`${n} + 2 = ${r} veces.`]] });
  }
  function tEscondida(rng) {
    const n = rng.entero(4, 10), x = rng.entero(0, n), y = rng.entero(0, n);
    if (x === y || x + y < 3) return null;
    const T = puntos(n), vis = T - x - y, r = x + y;
    return cerrar(rng, { datos: { tipo: 'escondida', n, vistos: vis }, correcta: r, unidad: 'puntos', uno: 'punto',
      errores: [h('RMP257', r + 1, 'La resta ya da los puntos de la ficha.'), h('RMP259', Math.floor(r / 2), 'Esa es la mitad de la ficha.'), h('RMP255', (n + 1) * suma(n) - vis, `El total no se calcula con ${n + 1} veces por número.`), h('RMP258', T, 'Ese es todo el juego.')],
      enunciado: [`Un dominó doble ${n} está completo, menos una ficha. Las que quedan suman ${vis} puntos.`], pregunta: ['¿Cuántos puntos tiene la ficha que falta?'],
      solucion: [[`Todo el juego: ${n + 2} × ${suma(n)} = ${T} puntos.`], [`${T} − ${vis} = ${r} puntos.`]] });
  }
  // ---------- Idea 3: caras opuestas suman siete ----------
  function tPila(rng) {
    const k = rng.entero(2, 12), a = rng.entero(1, 6), r = 7 * k - a;
    return cerrar(rng, { datos: { tipo: 'pila', k, a }, correcta: r, unidad: '',
      errores: [h('RMP260', 7 * k, `El ${a} de arriba se ve.`), h('RMP261', 7 * (k - 1), 'Falta la cara de abajo del dado de arriba.'), h('RME11', 21 * k - a, 'Los costados también se ven.'), h('RMP262', 7 * (k - 1) + a, `La tapada del dado de arriba es la opuesta del ${a}.`)],
      enunciado: [`Se apilan ${k} dados comunes sobre la mesa. Arriba del todo se ve un ${a}.`], pregunta: ['¿Cuánto suman las caras tapadas?'],
      solucion: [[`Cada dado de abajo tapa un par de opuestas: 7; el de arriba tapa el ${7 - a}.`], [`7 × ${k} − ${a} = ${r}.`]] });
  }
  function tTres(rng) {
    const d = rng.elegir(POS), r = 21 - d[0] - d[2] - d[5], vis = d[0] + d[2] + d[5];
    return cerrar(rng, { datos: { tipo: 'tres-caras', arr: d[0], fre: d[2], der: d[5] }, correcta: r, unidad: '',
      errores: [h('RME10', vis, 'Esas son las que se ven.'), h('RMP263', 21, 'Hay que restar lo que se ve.'), h('RMP264', 42 - vis, 'Cada opuesta se cuenta una vez.'), h('RMP264-uno', r + 7, 'Se sumó un par de opuestas de más.')],
      enunciado: [`Un dado común está sobre la mesa. Se ven el ${d[0]} arriba, el ${d[2]} al frente y el ${d[5]} a la derecha.`], pregunta: ['¿Cuánto suman las otras tres caras?'],
      solucion: [['Las otras tres son las opuestas de las que se ven.'], [`${7 - d[0]} + ${7 - d[2]} + ${7 - d[5]} = ${r}.`]] });
  }
  function tArribaPila(rng) {
    const k = rng.entero(2, 12), a = rng.entero(1, 6), O = 7 * k - a;
    return cerrar(rng, { datos: { tipo: 'arriba-de-la-pila', k, O }, correcta: a, unidad: '',
      errores: [h('RMP262', 7 - a, 'Esa es la cara tapada del dado de arriba.'), h('RMP265', O % 7, 'Hay que restar lo tapado de 7 por dado.'), h('RMP261', a === 6 ? 5 : a + 1, 'La resta ya da la cara de arriba.'), h('RMP261-b', a === 1 ? 3 : a - 1, 'La resta ya da la cara de arriba.')].filter(e => e.valor >= 1 && e.valor <= 6),
      enunciado: [`Se apilan ${k} dados comunes sobre la mesa. Las caras tapadas suman ${O}.`], pregunta: ['¿Qué número se ve arriba del todo?'],
      solucion: [[`Lo tapado es 7 × ${k} menos la cara de arriba.`], [`${7 * k} − ${O} = ${a}.`]] });
  }
  // ---------- Idea 4: lo que queda a la vista ----------
  function tFila(rng) {
    const k = rng.entero(2, 12), r = filaMax(k);
    return cerrar(rng, { datos: { tipo: 'fila', k }, correcta: r, unidad: '',
      errores: [h('RMP266', 20 * k, 'Entre dado y dado también hay caras tapadas.'), h('RMP267', 18 * k, 'Los dados del medio tapan dos costados opuestos.'), h('RMP268', 14 * k, 'Las puntas tapan caras vecinas: pueden sumar 1 + 2.'), h('RMP269', 6 + 8 * (k - 2), 'Eso es lo tapado.')],
      enunciado: [`Se ponen ${k} dados comunes en fila sobre la mesa, pegados. Se pueden girar.`], pregunta: ['¿Cuál es la mayor suma de puntos a la vista?'],
      solucion: [[`Las puntas tapan al menos 1 + 2; los ${k - 2} del medio, al menos 1 + 7.`], [`21 × ${k} − ${6 + 8 * (k - 2)} = ${r}.`]] });
  }
  function tPared(rng) {
    const b = rng.entero(1, 6), w = rng.elegir(unoA(1, 6).filter(x => x !== b && x + b !== 7)), r = 21 - b - w;
    return cerrar(rng, { datos: { tipo: 'pared', b, w }, correcta: r, unidad: '',
      errores: [h('RMP269', b + w, 'Eso es lo tapado.'), h('RMP266', 21 - b, 'La pared también tapa una cara.'), h('RME10', 14 - b - w, 'A la vista hay más que las opuestas de las tapadas.'), h('RMP270', 7 - b, 'Los costados libres también se ven.')],
      enunciado: [`Un dado común está sobre la mesa, pegado a una pared. Toca la mesa con el ${b} y la pared con el ${w}.`], pregunta: ['¿Cuánto suman los puntos a la vista?'],
      solucion: [['A la vista: 21 menos lo tapado.'], [`21 − ${b} − ${w} = ${r}.`]] });
  }
  function tPilaVista(rng) {
    const k = rng.entero(2, 10), r = 21 * k - 7 * (k - 1) - 1;
    return cerrar(rng, { datos: { tipo: 'pila-vista', k }, correcta: r, unidad: '',
      errores: [h('RMP266', 20 * k, 'Los dados de abajo tapan también su cara de arriba.'), h('RMP268', 14 * k, 'El dado de arriba solo tapa una cara.'), h('RMP267', 21 * k - 7 * (k - 1) - 6, 'Arriba conviene tapar el 1, no el 6.'), h('RMP269', 7 * (k - 1) + 1, 'Eso es lo tapado.')],
      enunciado: [`Se apilan ${k} dados comunes sobre la mesa. Se pueden girar.`], pregunta: ['¿Cuál es la mayor suma de puntos a la vista?'],
      solucion: [[`Cada dado de abajo tapa un par de opuestas: 7. El de arriba tapa solo su cara de abajo: lo menos, 1.`], [`21 × ${k} − ${7 * (k - 1) + 1} = ${r}.`]] });
  }
  // ---------- Idea 5: el dado que rueda ----------
  const ini = d => `Un dado común empieza con el ${d[0]} arriba, el ${d[2]} al frente y el ${d[5]} a la derecha.`;
  function tRecto(rng) {
    const d = rng.elegir(POS), m = rng.elegir(['der', 'fondo']), r = rng.entero(5, 40), res = rodar(d, m, r)[0];
    const cic = m === 'der' ? [0, 4, 1, 5] : [0, 2, 1, 3];
    return cerrar(rng, { datos: { tipo: 'recto', d, m, r }, correcta: res, unidad: '',
      errores: [h('RMP271', d[cic[(4 - r % 4) % 4]], 'El ciclo va al revés.'), h('RMP272', d[cic[(r + 1) % 4]], 'Se contó un vuelco de más.'), h('RMP273', d[0], `${r} no es múltiplo de 4.`), h('RMP274', 7 - res, 'Esa queda abajo.')],
      enunciado: [ini(d), ` Vuelca ${r} veces ${m === 'der' ? 'hacia la derecha' : 'hacia el fondo'}, en línea recta.`], pregunta: ['¿Qué número queda arriba?'],
      solucion: [[`Arriba se repiten de 4 en 4: ${cic.map(i => d[i]).join(', ')}.`], [`${r} = 4 × ${Math.floor(r / 4)} + ${r % 4}: arriba el ${res}.`]] });
  }
  function tGiro(rng) {
    const d = rng.elegir(POS), a = rng.entero(1, 7), b = rng.entero(1, 7), t = rodar(d, 'der', a), res = rodar(t, 'fondo', b)[0];
    return cerrar(rng, { datos: { tipo: 'giro', d, a, b }, correcta: res, unidad: '',
      errores: [h('RMP275', rodar(d, 'fondo', b)[0], 'Los vuelcos al fondo se hacen después, desde otra posición.'), h('RMP276', t[0], 'Faltan los vuelcos hacia el fondo.'), h('RMP274', 7 - res, 'Esa queda abajo.'), h('RMP272', rodar(t, 'fondo', b + 1)[0], 'Se contó un vuelco de más.')],
      enunciado: [ini(d), ` Vuelca ${a} ${a === 1 ? 'vez' : 'veces'} hacia la derecha y después ${b} ${b === 1 ? 'vez' : 'veces'} hacia el fondo.`], pregunta: ['¿Qué número queda arriba?'],
      solucion: [[`Tras ${a} a la derecha: ${t[0]} arriba y ${t[2]} al frente.`], [`Al fondo se repiten ${t[0]}, ${t[2]}, ${t[1]}, ${t[3]}: arriba el ${res}.`]] });
  }
  function tMesa(rng) {
    const d = rng.elegir(POS), r = rng.entero(5, 40), t = rodar(d, 'der', r), res = t[1], cic = [0, 4, 1, 5];
    return cerrar(rng, { datos: { tipo: 'mesa', d, r }, correcta: res, unidad: '',
      errores: [h('RMP274', t[0], 'Esa es la de arriba.'), h('RMP271', 7 - d[cic[(4 - r % 4) % 4]], 'El ciclo va al revés.'), h('RMP272', 7 - d[cic[(r + 1) % 4]], 'Se contó un vuelco de más.'), h('RMP273', d[1], `${r} no es múltiplo de 4.`)],
      enunciado: [ini(d), ` Vuelca ${r} veces hacia la derecha, en línea recta.`], pregunta: ['¿Qué número toca la mesa al final?'],
      solucion: [[`Arriba se repiten: ${cic.map(i => d[i]).join(', ')}; ${r} = 4 × ${Math.floor(r / 4)} + ${r % 4}.`], [`Arriba el ${t[0]}; abajo 7 − ${t[0]} = ${res}.`]] });
  }
  // ---------- Idea 6: cerillas y cuadrados ----------
  const forma = (f1, c) => (f1 === 1 ? `una fila de ${c} cuadraditos` : `una cuadrícula de ${f1} × ${c} cuadraditos`);
  function tCerillas(rng) {
    const f1 = rng.entero(1, 6), c = rng.entero(Math.max(2, f1), 9), r = cerillas(f1, c);
    return cerrar(rng, { datos: { tipo: 'cerillas', f: f1, c }, correcta: r, unidad: 'cerillas', uno: 'cerilla',
      errores: [h('RMP277', 4 * f1 * c, 'Las de adentro las comparten dos cuadraditos.'), h('RMP278', 2 * (f1 + c), 'También hay cerillas por dentro.'), h('RMP278-esq', (f1 + 1) * (c + 1), 'Esas son las esquinas.'), h('RMP277-b', r + f1, 'Se repitió una columna.')],
      enunciado: [`Con cerillas se arma ${forma(f1, c)}, de una cerilla por lado.`], pregunta: ['¿Cuántas cerillas se usan?'],
      solucion: [[`Horizontales: ${f1 + 1} filas de ${c}. Verticales: ${c + 1} columnas de ${f1}.`], [`${(f1 + 1) * c} + ${(c + 1) * f1} = ${r} cerillas.`]] });
  }
  function tCuadrados(rng) {
    const f1 = rng.entero(2, 6), c = rng.entero(f1, 8), r = cuadrados(f1, c), por = unoA(1, f1).map(l => (f1 - l + 1) * (c - l + 1));
    return cerrar(rng, { datos: { tipo: 'cuadrados', f: f1, c }, correcta: r, unidad: 'cuadrados', uno: 'cuadrado',
      errores: [h('RMP278', f1 * c, 'También hay cuadrados más grandes.'), h('RMP278-uno', f1 * c + 1, 'Hay más de un cuadrado grande.'), h('RMP278-dos', f1 * c + (f1 - 1) * (c - 1), 'Faltan los tamaños mayores.'), h('RMP277', cerillas(f1, c), 'Esas son las cerillas.')],
      enunciado: [`Con cerillas se arma ${forma(f1, c)}.`], pregunta: ['¿Cuántos cuadrados de todo tamaño hay?'],
      solucion: [['Por tamaño, de los chicos a los grandes.'], [`${por.join(' + ')} = ${r} cuadrados.`]] });
  }
  function tQuitar(rng) {
    const [f1, c] = rng.elegir([[1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [2, 2], [2, 3], [2, 4], [2, 5], [3, 3]]), r = QUITAR[`${f1}x${c}`];
    return cerrar(rng, { datos: { tipo: 'quitar', f: f1, c }, correcta: r, unidad: 'cerillas', uno: 'cerilla',
      errores: [h('RMP277', f1 * c, 'Una de adentro rompe dos cuadraditos a la vez.'), h('RMP279', Math.ceil(f1 * c / 2) - (f1 === 1 ? 1 : 0), f1 === 1 ? 'Queda un cuadradito sin romper.' : 'Queda entero un cuadrado grande.'), h('RMP278', cuadrados(f1, c), 'Una cerilla puede romper varios cuadrados.'), h('RMP277-b', r + 1, 'Sobra una.')],
      enunciado: [`Con cerillas se arma ${forma(f1, c)}.`], pregunta: ['¿Cuántas cerillas, como mínimo, hay que quitar para que no quede ningún cuadrado?'],
      solucion: [[`Cada cerilla rompe a lo más dos de los ${f1 * c} cuadraditos.`], [f1 === 1 ? `Se quitan las de adentro de dos en dos: ${r}.` : `Con ${Math.ceil(f1 * c / 2)} siempre queda un cuadrado entero: hacen falta ${r}.`]] });
  }

  const CONSTR = {
    fichas: tFichas, 'con-numero': tConNumero, suman: tSuman, total: tTotal, veces: tVeces, escondida: tEscondida,
    pila: tPila, 'tres-caras': tTres, 'arriba-de-la-pila': tArribaPila, fila: tFila, pared: tPared, 'pila-vista': tPilaVista,
    recto: tRecto, giro: tGiro, mesa: tMesa, cerillas: tCerillas, cuadrados: tCuadrados, quitar: tQuitar,
  };
  const TIPOS_POR_IDEA = {
    domino: ['fichas', 'con-numero', 'suman'],
    puntos: ['total', 'veces', 'escondida'],
    dados: ['pila', 'tres-caras', 'arriba-de-la-pila'],
    'a-la-vista': ['fila', 'pared', 'pila-vista'],
    'dado-que-rueda': ['recto', 'giro', 'mesa'],
    cerillas: ['cerillas', 'cuadrados', 'quitar'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const tipo = idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : rng.elegir(TIPOS);
    for (let intento = 0; intento < 3000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4) {
        p.id = `${ID}#${semilla}`;
        p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
        return p;
      }
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  // resolver(_datos): la respuesta desde los datos del problema, para casos.json y las pruebas.
  function resolver(d) {
    switch (d.tipo) {
      case 'fichas': return fichas(d.n);
      case 'con-numero': return d.n + 1;
      case 'suman': return sumanS(d.n, d.S);
      case 'total': return puntos(d.n);
      case 'veces': return d.n + 2;
      case 'escondida': return puntos(d.n) - d.vistos;
      case 'pila': return 7 * d.k - d.a;
      case 'tres-caras': return 21 - d.arr - d.fre - d.der;
      case 'arriba-de-la-pila': return 7 * d.k - d.O;
      case 'fila': return filaMax(d.k);
      case 'pared': return 21 - d.b - d.w;
      case 'pila-vista': return 21 * d.k - 7 * (d.k - 1) - 1;
      case 'recto': return rodar(d.d, d.m, d.r)[0];
      case 'giro': return rodar(rodar(d.d, 'der', d.a), 'fondo', d.b)[0];
      case 'mesa': return rodar(d.d, 'der', d.r)[1];
      case 'cerillas': return cerillas(d.f, d.c);
      case 'cuadrados': return cuadrados(d.f, d.c);
      case 'quitar': return QUITAR[`${d.f}x${d.c}`];
    }
    return null;
  }

  const calc = { resolver, QUITAR };
  return { id: ID, titulo: 'Elementos recreativos: dominó, dados y cerillas', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
