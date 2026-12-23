/*
 * Generador: práctica de «Traslados y puntos cardinales» (razonamiento-matematico.traslados-y-puntos-cardinales), una
 * práctica por idea (tanda B3, 23 dic 2026; propuesta en docs/tanda-b3/). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['traslados-y-puntos-cardinales-practica']) y en Node. Las prácticas de antes
 * (traslados-sucesos, rm-trasvases, rm-movimientos y rm-rumbos) siguen en «Más mesas del tema».
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   camino-y-flecha     distancia { tr } · regreso { tr } · girado { tr, norte } · sobra { tr }   (tr: [['E', 3], …])
 *   torre-que-se-muda   minimo { n } · discos { n } · grande { n } · faltan { n, k }
 *   pasar-un-numero     igualar { a, b } · cartas { A, B } · meta { a, b, m } · intercambio { a, b, r }
 * En «girado», tr va con los rumbos de verdad; el enunciado los dice con la hoja (arriba, derecha…) y la flecha N.
 * Sin idea, el tipo sale por turno si la semilla termina en número. Sin figura: todo se entiende con el texto.
 *
 * calc: resolver(_datos), la respuesta desde los datos (para casos.json y las pruebas).
 *
 * Errores (los mismos de la teoría, hipótesis salvo RMP197, parcial: Schoon, 1989): RMT-TRS-1 da lo recorrido · 2 olvida un
 * tramo · 3 resta rumbos que se cruzan · 4 suma los netos sin la hipotenusa · 5 los movimientos como un cuadrado · 6 muda los
 * de encima una vez, o no cuenta el grande · 7 olvida el «menos 1» · 8 pasa toda la diferencia · 9 pasa otra carta · 10 no
 * invierte los rumbos · 11 confunde los movimientos de otra torre o los ya hechos · 12 iguala cuando piden otra diferencia,
 * u olvida lo que vuelve · RMP197 toma como norte la parte de arriba de la hoja.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'traslados-y-puntos-cardinales-practica';
  const UNIDAD = 'razonamiento-matematico.traslados-y-puntos-cardinales';
  const FUENTE = 'docs/investigacion/etapa20/razonamiento-matematico.traslados-y-puntos-cardinales.md';
  const resp = id => ({ respaldo: id === 'RMP197' ? 'parcial' : 'hipotesis', fuente: FUENTE });
  const h = (id, valor, explicacion) => Object.assign({ id, valor, explicacion }, resp(id));
  const ht = (id, texto, explicacion) => Object.assign({ id, clave: texto, texto, explicacion }, resp(id));
  const v = P.v;
  const num = x => (Number.isInteger(x) && x < 10000 ? String(x) : P.formatear(x, Number.isInteger(x) ? 0 : 2));   // la casa escribe 1023, no 1 023
  const lista = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const suma = xs => xs.reduce((a, b) => a + b, 0);
  const COLOR = { r: { nombre: 'lo que se busca', color: 'i' } };

  // Las incorrectas que casi valen lo mismo que la correcta (menos de 2 %) o que se salen de la escala no distinguen nada.
  const armar = o => P.armar(Object.assign({}, o, { errores: o.errores.filter(e => Math.abs(e.valor - o.correcta) / o.correcta >= 0.02 && P.enEscala(e.valor, o.correcta, e.id)) }));

  // ---------- Motor ----------
  const DIR = { N: [0, 1], S: [0, -1], E: [1, 0], O: [-1, 0] }, NOMBRE = { N: 'norte', S: 'sur', E: 'este', O: 'oeste' };
  const CONTRA = { N: 'S', S: 'N', E: 'O', O: 'E' };
  function neto(tr) { let x = 0, y = 0, L = 0; for (const [d, k] of tr) { x += DIR[d][0] * k; y += DIR[d][1] * k; L += k; } return { x, y, L, d2: x * x + y * y }; }
  const minMov = n => 2 ** n - 1;
  const u1 = (k, u) => `${num(k)} ${k === 1 ? u.replace(/s$/, '') : u}`;
  const donde = (x, y, u) => [y ? `${u1(Math.abs(y), u)} al ${y > 0 ? 'norte' : 'sur'}` : '', x ? `${u1(Math.abs(x), u)} al ${x > 0 ? 'este' : 'oeste'}` : ''].filter(Boolean).join(' y ') || 'En la salida';

  // ---------- Idea 1 ----------
  const VIAJES = [
    { quien: 'Un cartero', sale: 'de la oficina', punto: 'la oficina', u: 'cuadras', max: 13 },
    { quien: 'Un perro', sale: 'de su casa', punto: 'su casa', u: 'metros', max: 40 },
    { quien: 'Una lancha', sale: 'del muelle', punto: 'el muelle', u: 'kilómetros', max: 40 },
    { quien: 'Un robot', sale: 'de su base', punto: 'su base', u: 'pasos', max: 40 },
  ];
  const TRIOS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
  const dicho = (tr, u) => lista(tr.map(([d, k], i) => (i ? `${k} al ${NOMBRE[d]}` : `${u1(k, u)} al ${NOMBRE[d]}`)));
  // Tres tramos: el tercero deshace parte del primero. Con `trio`, los netos forman un triángulo de lados enteros.
  function tramos(rng, trio) {
    const a = rng.elegir(['N', 'S', 'E', 'O']), b = rng.elegir(a === 'N' || a === 'S' ? ['E', 'O'] : ['N', 'S']);
    const [q, r] = trio ? rng.elegir(TRIOS) : [rng.entero(1, 9), rng.entero(1, 9)], k = rng.entero(1, trio ? 8 : 6);
    return [[a, q + k], [b, r], [CONTRA[a], k]];
  }
  function tDistancia(rng) {
    const tr = tramos(rng, true), via = rng.elegir(VIAJES), t = neto(tr), d = Math.sqrt(t.d2), X = Math.abs(t.x), Y = Math.abs(t.y), k = tr[2][1];
    if (Math.max(...tr.map(q => q[1])) > via.max) return null;
    const dos = Math.sqrt(neto(tr.slice(0, 2)).d2);
    return { _datos: { tipo: 'distancia', tr }, enunciado: [`${via.quien} sale ${via.sale} y avanza ${dicho(tr, via.u)}.`], pregunta: [`¿A cuántos ${via.u} de ${via.punto} termina, en línea recta?`.replace('cuántos cuadras', 'cuántas cuadras')],
      datos: ['Línea recta = √(x² + y²), donde x e y son lo que queda en cada eje.'], respuesta: { valor: d },
      alternativas: armar({ correcta: d, rng, texto: x => u1(Math.round(x * 100) / 100, via.u), errores: rng.barajar([
        h('RMT-TRS-1', t.L, `Es todo lo recorrido. El tramo al ${NOMBRE[tr[2][0]]} deshace parte del primero, y la línea recta corta camino.`),
        h('RMT-TRS-4', X + Y, 'Suma lo que queda en los dos ejes. Eso es ir por un rumbo y después por el otro; la línea recta es la hipotenusa.'),
        h('RMT-TRS-3', Math.abs(X - Y), 'Resta lo que queda en dos ejes que se cruzan. Solo se restan rumbos contrarios.'),
        h('RMT-TRS-2', dos, `Usa solo los dos primeros tramos: falta el de ${k} al ${NOMBRE[tr[2][0]]}.`),
      ]) }),
      solucion: [[`El ${NOMBRE[tr[0][0]]} y el ${NOMBRE[tr[2][0]]} son contrarios: quedan ${tr[0][1]} − ${k} = ${tr[0][1] - k}.`], [`En el otro eje quedan ${tr[1][1]}.`], ['Línea recta = √(', `${tr[0][1] - k}² + ${tr[1][1]}²) = `, v('r', u1(d, via.u)), '.']] };
  }
  function tSobra(rng) {
    const [q, r, d] = rng.elegir(TRIOS), via = rng.elegir(VIAJES), a = rng.elegir(['N', 'S', 'E', 'O']), b = rng.elegir(a === 'N' || a === 'S' ? ['E', 'O'] : ['N', 'S']), tr = [[a, q], [b, r]];
    if (Math.max(q, r) > via.max) return null;
    return { _datos: { tipo: 'sobra', tr }, enunciado: [`${via.quien} sale ${via.sale} y avanza ${dicho(tr, via.u)}. Regresa en línea recta.`], pregunta: [`¿Cuántos ${via.u} menos mide el regreso que la ida?`.replace('Cuántos cuadras', 'Cuántas cuadras')],
      datos: ['Línea recta = √(x² + y²), donde x e y son lo que queda en cada eje.'], respuesta: { valor: q + r - d },
      alternativas: armar({ correcta: q + r - d, rng, texto: x => u1(x, via.u), errores: rng.barajar([
        h('RMT-TRS-4', d, 'Es lo que mide el regreso. Falta restarlo de la ida.'),
        h('RMT-TRS-3', Math.abs(q - r), 'Resta los dos tramos de la ida. Son rumbos que se cruzan: con ellos se halla la hipotenusa.'),
        h('RMT-TRS-1', q + r, 'Es lo que mide la ida. Falta restarle el regreso.'),
        h('RMT-TRS-2', d - Math.min(q, r), 'Compara el regreso con un solo tramo de la ida. La ida tiene dos.'),
      ]) }),
      solucion: [[`La ida mide ${q} + ${r} = ${q + r}.`], [`El regreso es la hipotenusa: √(${q}² + ${r}²) = ${d}.`], [`La diferencia es ${q + r} − ${d} = `, v('r', u1(q + r - d, via.u)), '.']] };
  }
  // Incorrectas de un lugar: cada una falla en los rumbos, en el tramo que se resta o en los dos. Se eligen cuatro de modo que la
  // correcta no sea la que más se parece a las demás (se adivinaría sin resolver).
  function lugaresErrados(rng, { bien, tr, de, fija, rumbos }) {
    const vert = tr[0][0] === 'N' || tr[0][0] === 'S', [bx, by] = bien, q = Math.abs(vert ? by : bx), k = tr[2][1], pool = [];
    const cantidad = { 0: '', [k]: `Olvida el tercer tramo, que quita ${k} al primero.`, [2 * k]: 'Suma dos rumbos contrarios: el tercer tramo se resta del primero.' };
    for (const m of [0, k, 2 * k]) for (const i of [0, 1, 2, 3]) {
      if (!m && !i) continue;
      const f = (q + m) / q, x = (i & 1 ? -1 : 1) * bx * (vert ? 1 : f), y = (i & 2 ? -1 : 1) * by * (vert ? f : 1);
      pool.push(ht(i ? 'RMT-TRS-10' : 'RMT-TRS-2', de(Math.round(x), Math.round(y)), [rumbos[i], cantidad[m]].filter(Boolean).join(' ')));
    }
    const trozos = t => t.split(' '), lejos = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
    const c = de(bx, by), libre = rng.entero(1, 4) === 1;
    for (let t = 0; t < 200; t++) {
      const es = (fija ? [fija] : []).concat(rng.barajar(pool)).slice(0, 4), ts = [c, ...es.map(e => e.texto)];
      if (new Set(ts).size < 5) continue;
      const sc = ts.map(a => ts.reduce((z, b) => z + lejos(a, b), 0)), min = Math.min(...sc);
      if (libre || sc[0] > min || sc.filter(z => z === min).length > 1) return es;
    }
    return [];
  }
  function deLugar(rng, tipo) {
    const tr = tramos(rng, false), via = rng.elegir(VIAJES), t = neto(tr), de = (x, y) => donde(x, y, via.u);
    if (Math.max(...tr.map(q => q[1])) > via.max) return null;
    const X = t.x, Y = t.y;
    const queda = `El ${NOMBRE[tr[0][0]]} y el ${NOMBRE[tr[2][0]]} se restan: ${tr[0][1]} − ${tr[2][1]} = ${tr[0][1] - tr[2][1]}.`;
    if (tipo === 'regreso') {
      const r = de(-X, -Y);
      return { _datos: { tipo, tr }, enunciado: [`${via.quien} sale ${via.sale} y avanza ${dicho(tr, via.u)}.`], pregunta: ['¿Qué tramos lo regresan a la salida con el menor recorrido, si solo avanza por los cuatro rumbos?'.replace('lo regresan', via.quien.startsWith('Una') ? 'la regresan' : 'lo regresan')],
        datos: ['Norte y sur son contrarios. Este y oeste también.'], respuesta: { valor: r },
        alternativas: P.armarTexto({ rng, correcta: { clave: r, texto: r }, errores: lugaresErrados(rng, { bien: [-X, -Y], tr, de, rumbos: ['', 'Falta invertir el rumbo de este a oeste.', 'Falta invertir el rumbo de norte a sur.', 'Es el lado donde está, visto desde la salida. Para regresar, los dos rumbos se invierten.'] }) }),
        solucion: [[queda], [`Termina ${de(X, Y).replace(/^En/, 'en')} de la salida.`], ['Para regresar se invierten los dos rumbos: ', v('r', r), '.']] };
    }
    const norte = rng.elegir(['derecha', 'abajo', 'izquierda']), giro = { derecha: 1, abajo: 2, izquierda: 3 }[norte], HOJA = ['hacia arriba', 'a la derecha', 'hacia abajo', 'a la izquierda'];
    const enHoja = d => ('NESO'.indexOf(d) + giro) % 4, hojaTr = tr.map(([d, k]) => ['NESO'[enHoja(d)], k]), th = neto(hojaTr), r = de(X, Y);
    return { _datos: { tipo: 'girado', tr, norte }, enunciado: [`En un plano, la flecha del norte apunta ${norte === 'abajo' ? 'hacia abajo' : `a la ${norte}`} de la hoja. ${via.quien} sale ${via.sale} y en el plano avanza ${lista(tr.map(([d, k], i) => `${i ? k : u1(k, via.u)} ${HOJA[enHoja(d)]}`))}.`],
      pregunta: ['¿Dónde termina, visto desde la salida?'], datos: ['De cara al norte, el este queda a la derecha y el oeste, a la izquierda.'], respuesta: { valor: r },
      alternativas: P.armarTexto({ rng, correcta: { clave: r, texto: r }, errores: lugaresErrados(rng, { bien: [X, Y], tr, de,
        fija: ht('RMP197', de(th.x, th.y), 'Toma como norte la parte de arriba de la hoja. El norte está hacia donde apunta la flecha.'),
        rumbos: ['', 'Cambia el este por el oeste.', 'Cambia el norte por el sur.', 'Los dos rumbos salieron al revés.'] }) }),
      solucion: [[`Con la flecha del norte, los tramos son ${dicho(tr, via.u)}.`], [queda], ['Termina ', v('r', r), ' de la salida.']] };
  }

  // ---------- Idea 2 ----------
  const JUEGO = 'Un disco por movimiento, tres palos y nunca uno grande sobre uno chico.';
  const POT = 'Mínimo con n discos: 2ⁿ − 1 movimientos.';
  const mv = k => u1(k, 'movimientos'), di = k => u1(k, 'discos');
  const QUIEN = ['Lucía', 'Mateo', 'Rosa', 'Iván'];
  function tTorre(rng, tipo) {
    const n = tipo === 'faltan' ? rng.entero(4, 8) : rng.entero(4, 10), M = minMov(n), A = minMov(n - 1), q = rng.elegir(QUIEN);
    if (tipo === 'minimo') return { _datos: { tipo, n }, enunciado: [`Una torre de Hanói de ${n - 1} discos se muda con ${num(A)} movimientos como mínimo.`], pregunta: ['¿Cuál es el mínimo si se le agrega un disco más grande debajo?'], datos: [JUEGO], respuesta: { valor: M },
      alternativas: armar({ correcta: M, rng, texto: mv, errores: [
        ...rng.barajar([h('RMT-TRS-6', A + 1, 'Suma solo el movimiento del disco nuevo. Los de encima se mudan antes y vuelven después.'), h('RMT-TRS-6', 2 * A, 'Cuenta las dos mudanzas de los de encima, pero falta el movimiento del disco nuevo.'), h('RMT-TRS-7', M + 1, `Es 2 multiplicado ${n} veces. Al mínimo le falta restar 1.`), h('RMT-TRS-6', 3 * A + 1, 'Muda los de encima tres veces. Bastan dos: a esperar y a volver.')]),
        h('RMT-TRS-5', n * n, `Multiplica ${n} · ${n}. Los movimientos no crecen como un cuadrado.`), h('RMT-TRS-11', minMov(n + 1), `Es el mínimo con ${n + 1} discos, uno más.`)] }),
      solucion: [[`Los ${n - 1} de encima se mudan dos veces y el disco nuevo, una.`], [`Mínimo = 2 · ${num(A)} + 1 = `, v('r', mv(M)), '.']] };
    if (tipo === 'discos') return { _datos: { tipo, n }, enunciado: [`${q} mudó una torre de Hanói con ${num(M)} movimientos, el mínimo posible.`], pregunta: ['¿Cuántos discos tenía la torre?'], datos: [JUEGO, POT], respuesta: { valor: n },
      alternativas: armar({ correcta: n, rng, texto: di, errores: rng.barajar([n - 2, n - 1, n + 1, n + 2]).map(m => h(m === n + 1 ? 'RMT-TRS-7' : 'RMT-TRS-11', m, `Con ${m} discos el mínimo es ${num(minMov(m))}, no ${num(M)}.`)) }),
      solucion: [[`${num(M)} + 1 = ${num(M + 1)}, que es 2 multiplicado ${n} veces.`], ['La torre tenía ', v('r', di(n)), '.']] };
    if (tipo === 'grande') return { _datos: { tipo, n }, enunciado: [`${q} muda una torre de Hanói de ${n} discos con el mínimo de movimientos.`], pregunta: ['¿Cuántos movimientos hace antes de mover el disco más grande?'], datos: [JUEGO, POT], respuesta: { valor: A },
      alternativas: armar({ correcta: A, rng, texto: mv, errores: rng.barajar([h('RMT-TRS-11', A + 1, 'Cuenta también el movimiento del disco grande. Piden los de antes.'), h('RMT-TRS-11', M, 'Son todos los movimientos de la mudanza.'), h('RMT-TRS-11', minMov(n - 2), `Es el mínimo con ${n - 2} discos. Encima del grande hay ${n - 1}.`), h('RMT-TRS-5', (n - 1) ** 2, `Multiplica ${n - 1} · ${n - 1}. Los movimientos no crecen como un cuadrado.`)]) }),
      solucion: [[`Antes hay que mudar los ${n - 1} discos de encima.`], [`Eso cuesta 2 multiplicado ${n - 1} veces, menos 1: ${num(A + 1)} − 1 = `, v('r', mv(A)), '.']] };
    const k = rng.entero(5, M - 4), R = M - k;
    if (k === R || k === A) return null;
    return { _datos: { tipo: 'faltan', n, k }, enunciado: [`${q} muda una torre de Hanói de ${n} discos con el mínimo de movimientos. Ya hizo ${k}.`], pregunta: ['¿Cuántos movimientos le faltan?'], datos: [JUEGO, POT], respuesta: { valor: R },
      alternativas: armar({ correcta: R, rng, texto: mv, errores: [...rng.barajar([h('RMT-TRS-7', R + 1, `Parte de ${M + 1}. El mínimo es uno menos: ${M}.`), h('RMT-TRS-11', k, 'Son los movimientos que ya hizo.'), h('RMT-TRS-11', A - k, `Parte de ${A}, el mínimo con ${n - 1} discos.`), h('RMT-TRS-5', n * n - k, `Parte de ${n} · ${n}. Los movimientos no crecen como un cuadrado.`)]), h('RMT-TRS-11', M, 'Son todos los movimientos de la mudanza.'), h('RMT-TRS-11', minMov(n + 1) - k, `Parte de ${minMov(n + 1)}, el mínimo con ${n + 1} discos.`)] }),
      solucion: [[`Toda la mudanza pide ${M + 1} − 1 = ${M} movimientos.`], [`Faltan ${M} − ${k} = `, v('r', mv(R)), '.']] };
  }

  // ---------- Idea 3 ----------
  const GRUPOS = [
    { a: 'Una caja', b: 'otra', de: 'de la primera caja a la segunda', u: 'naranjas' }, { a: 'Un salón', b: 'otro', de: 'del primer salón al segundo', u: 'alumnos' },
    { a: 'Un estante', b: 'otro', de: 'del primer estante al segundo', u: 'libros' }, { a: 'Un corral', b: 'otro', de: 'del primer corral al segundo', u: 'ovejas' },
  ];
  const PASA = 'Si pasan p de un grupo al otro, la diferencia cambia en 2 · p.';
  const fem = g => g.u === 'naranjas' || g.u === 'ovejas';
  function tGrupos(rng, tipo) {
    const g = rng.elegir(GRUPOS), cu = fem(g) ? 'Cuántas' : 'Cuántos', dela = g.a.startsWith('Una') ? 'la primera' : 'el primero', dseg = g.a.startsWith('Una') ? 'la segunda' : 'el segundo', T = x => u1(x, g.u);
    if (tipo === 'igualar') {
      const p = rng.entero(3, 20), b = rng.entero(8, 45), a = b + 2 * p, D = 2 * p;
      if (p === b) return null;
      return { _datos: { tipo, a, b }, enunciado: [`${g.a} tiene ${a} ${g.u} y ${g.b} tiene ${b}.`], pregunta: [`¿${cu} ${g.u} pasan ${g.de} para que queden iguales?`], datos: [PASA], respuesta: { valor: p },
        alternativas: armar({ correcta: p, rng, texto: T, errores: rng.barajar([h('RMT-TRS-8', D, 'Es toda la diferencia. Si pasa entera, el segundo grupo queda con más.'), h('RMT-TRS-8', p + 2, `Con ${p + 2}, el segundo grupo queda con 4 más.`), h('RMT-TRS-8', p - 2, `Con ${p - 2}, al primero todavía le sobran 4.`), h('RMT-TRS-12', p + b, 'Es lo que tiene cada grupo al final, no lo que pasa.')]) }),
        solucion: [[`La diferencia es ${a} − ${b} = ${D}.`], [`Pasa la mitad: ${D} ÷ 2 = `, v('r', T(p)), '.']] };
    }
    if (tipo === 'meta') {
      const p = rng.entero(5, 22), m = 2 * rng.entero(1, 6), D = 2 * p - m, b = rng.entero(10, 40), a = b + D;
      if (D < 4 || D === m) return null;
      return { _datos: { tipo, a, b, m }, enunciado: [`${g.a} tiene ${a} ${g.u} y ${g.b} tiene ${b}.`], pregunta: [`¿${cu} ${g.u} pasan ${g.de} para que ${dseg} tenga ${m} más que ${dela}?`], datos: [PASA], respuesta: { valor: p },
        alternativas: armar({ correcta: p, rng, texto: T, errores: rng.barajar([h('RMT-TRS-12', D / 2, `Con eso quedan iguales. Falta que ${dseg} tenga ${m} más.`), h('RMT-TRS-8', D + m, 'Es todo lo que debe cambiar la diferencia. Se pasa la mitad.'), h('RMT-TRS-12', D / 2 + m, `Iguala y después pasa ${m} más, pero esos ${m} abren una diferencia de ${2 * m}.`), h('RMT-TRS-12', Math.abs(D - m) / 2, `Resta ${D} y ${m} en vez de sumarlos. La diferencia tiene que cambiar ${D + m}, no ${Math.abs(D - m)}.`)]) }),
        solucion: [[`La diferencia es ${a} − ${b} = ${D}. Tiene que bajar a 0 y abrirse ${m} al otro lado: cambia ${D + m}.`], [`Pasa la mitad: ${D + m} ÷ 2 = `, v('r', T(p)), '.']] };
    }
    if (tipo === 'intercambio') {
      const k = rng.entero(3, 14), r = rng.entero(2, 9), p = k + r, b = rng.entero(r + 6, 40), D = 2 * k, a = b + D;
      if (k === r) return null;
      return { _datos: { tipo, a, b, r }, enunciado: [`${g.a} tiene ${a} ${g.u} y ${g.b} tiene ${b}. Primero pasan ${r} del grupo menor al mayor.`], pregunta: [`¿${cu} ${g.u} tienen que pasar después ${g.de} para que queden iguales?`], datos: [PASA], respuesta: { valor: p },
        alternativas: armar({ correcta: p, rng, texto: T, errores: rng.barajar([h('RMT-TRS-12', k, `Es la mitad de la diferencia del inicio. Olvida que el mayor recibió ${r} más.`), h('RMT-TRS-8', D + 2 * r, 'Es toda la diferencia después del primer pase. Pasa la mitad.'), h('RMT-TRS-12', Math.abs(k - r), `Resta los ${r} en vez de sumarlos. Al recibirlos, el mayor se alejó.`), h('RMT-TRS-8', D + r, `Suma los ${r} a toda la diferencia, y de la diferencia solo pasa la mitad.`)]) }),
        solucion: [[`Después del primer pase hay ${a + r} y ${b - r}: la diferencia es ${D + 2 * r}.`], [`Pasa la mitad: ${D + 2 * r} ÷ 2 = `, v('r', T(p)), '.']] };
    }
    const todos = rng.barajar(Array.from({ length: 15 }, (_, i) => i + 1)), nA = rng.entero(4, 5), A = todos.slice(0, nA), B = todos.slice(nA, nA + rng.entero(3, 4)), D = suma(A) - suma(B), p = D / 2;
    if (D <= 0 || !Number.isInteger(p) || !A.includes(p)) return null;
    const otras = A.filter(x => x !== p).map(x => h(x === D ? 'RMT-TRS-8' : 'RMT-TRS-9', x, x === D ? 'Es toda la diferencia. Hace falta pasar la mitad.' : `La ficha ${x} cambia la diferencia en ${2 * x}, y tiene que cambiar en ${D}.`));
    return { _datos: { tipo: 'cartas', A, B }, enunciado: [`El grupo 1 tiene las fichas ${lista(A)}. El grupo 2 tiene las fichas ${lista(B)}.`], pregunta: ['¿Qué ficha pasa del grupo 1 al grupo 2 para que las dos sumas queden iguales?'], datos: [PASA], respuesta: { valor: p },
      alternativas: armar({ correcta: p, rng, texto: x => `La ficha ${x}`, errores: rng.barajar(otras) }),
      solucion: [[`Las sumas son ${suma(A)} y ${suma(B)}: la diferencia es ${D}.`], [`Pasa la mitad: ${D} ÷ 2 = ${p}, `, v('r', `la ficha ${p}`), '.']] };
  }

  // ---------- Reparto ----------
  const CONSTR = { distancia: tDistancia, regreso: r => deLugar(r, 'regreso'), girado: r => deLugar(r, 'girado'), sobra: tSobra };
  for (const t of ['minimo', 'discos', 'grande', 'faltan']) CONSTR[t] = r => tTorre(r, t);
  for (const t of ['igualar', 'cartas', 'meta', 'intercambio']) CONSTR[t] = r => tGrupos(r, t);
  const TIPOS_POR_IDEA = {
    'camino-y-flecha': ['distancia', 'regreso', 'girado', 'sobra'],
    'torre-que-se-muda': ['minimo', 'discos', 'grande', 'faltan'],
    'pasar-un-numero': ['igualar', 'cartas', 'meta', 'intercambio'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1, 2, 3].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null, n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    for (let i = 0; i < 5000; i++) {
      const p = CONSTR[tipo](rng);
      if (!p || p.alternativas.length < 4) continue;
      Object.assign(p, { id: ID, unidadCatalogo: UNIDAD, variables: COLOR });
      p._datos = Object.assign({ idea: Object.keys(TIPOS_POR_IDEA).find(k => TIPOS_POR_IDEA[k].includes(tipo)) }, p._datos);
      return p;
    }
    throw new Error('No se pudo generar un problema con 4 alternativas distintas');
  }

  function resolver(d) {
    switch (d.tipo) {
      case 'distancia': return Math.sqrt(neto(d.tr).d2);
      case 'sobra': return neto(d.tr).L - Math.sqrt(neto(d.tr).d2);
      case 'minimo': return minMov(d.n);
      case 'discos': return d.n;
      case 'grande': return minMov(d.n - 1);
      case 'faltan': return minMov(d.n) - d.k;
      case 'igualar': return (d.a - d.b) / 2;
      case 'cartas': return (suma(d.A) - suma(d.B)) / 2;
      case 'meta': return (d.a - d.b + d.m) / 2;
      case 'intercambio': return (d.a - d.b) / 2 + d.r;
    }
    return null;   // regreso y girado: un lugar en palabras; lo da netos()
  }
  const calc = { resolver, netos: tr => { const t = neto(tr); return [t.x, t.y]; }, minMov };
  return { id: ID, titulo: 'Rumbos, torres y números que cambian de grupo', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
