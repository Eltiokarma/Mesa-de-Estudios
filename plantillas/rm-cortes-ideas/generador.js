/*
 * Generador: cortes, pesadas y balanzas, una práctica por idea (unidad razonamiento-matematico.cortes-y-pesadas, etapa
 * 12; propuesta: docs/etapa12/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-cortes-ideas']) y en Node. Los tipos sueltos de examen (planchas con
 * tope de capas, alambres soldados, balanzas desequilibradas) siguen en plantillas/rm-cortes y rm-balanzas.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   cortes                  soga { L, d, m } · aro { L, d, m } · postes { L, d, cerrada }
 *   apilar                  tira { T } · cuadricula { f, c } · con-c-cortes { k }
 *   sustituir               cadena { a, b, m, q } · quitar-comun { x, y, u, v } · combinacion { r, m, p, q }
 *   pesas-en-dos-platillos  hasta { ps, dos } · al-frente { w } · potencias-de-10 { g }
 *   sacar-una-cantidad      mitades { N, T } · complemento { N, p, T } · con-pesas { N, p1, p2, T }
 *   minimo-de-pesadas       pesadas { N } · maximo { k } · primer-reparto { N }
 * Sin idea, el tipo sale de todos (las semillas de casos.json fijan el tipo y la idea).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/codigos-rm-procesos.md, «Cortes, pesadas y balanzas», todos hipótesis): RMP1 cortes,
 * puntos y tramos · RMP204 dar otra cantidad · RMP35 cortar sin apilar · RMP36 contar mal lo que permite el apilado ·
 * RMP117 cada corte suelta dos · RMP38 plantear mal las balanzas · RMP39 un solo platillo · RMP233 la pesa mayor ·
 * RMP234 la pesa que seguiría · RMP235 pesar de a pesa · RMP236 no contar lo que queda · RMP239 una pesada de más ·
 * RMP241 contar acomodos · RMP242 restar con pesas que solo suman · RMP243 confundir los platillos · RMP244 una pesa por
 * cifra · RMP237 una pesada de menos · RMP238 mitades · RMP240 una de más · RMP247 sumar en vez de multiplicar ·
 * RMP249 redondear el tercio hacia abajo · RMP246 cuántas veces cabe.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-cortes-ideas';
  const UNIDAD = 'razonamiento-matematico.cortes-y-pesadas';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: null });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const f = x => P.formatear(x, entero(x) ? 0 : entero(x * 10) ? 1 : 2);
  const v = P.v;
  const limpios = es => es.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && entero(e.valor * 100));
  const lg2 = x => { let c = 0; while (2 ** c < x) c++; return c; };
  const lg3 = x => { let c = 0; while (3 ** c < x) c++; return c; };

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    let1: 'L: largo; d: largo de cada trozo; n: trozos; c: cortes.',
    trozos: 'Trozos iguales: n = L ÷ d.',
    // Ronda 1 del lector en frío (3 dic), igual que en la teoría: los Datos no traen la regla de la idea ni la respuesta.
    postes: 'Tramo: el espacio entre dos postes vecinos. Tramos = largo ÷ distancia entre postes.',
    api: 'Apilando, un corte recto atraviesa todas las piezas de la pila.',
    pot2: '2¹ = 2, 2² = 4, 2³ = 8, 2⁴ = 16, 2⁵ = 32, 2⁶ = 64.',
    apilar: 'Apilando, c cortes separan a lo más 2 a la c piezas; sin apilar, c + 1.',
    cuad: 'En una cuadrícula, las filas y las columnas se separan con cortes distintos.',
    igual: 'Las frutas de una misma clase pesan igual.',
    sust: 'Una balanza en equilibrio sigue igual si se cambia algo por lo que pesa lo mismo.',
    quita: 'También sigue igual si se quita o se agrega lo mismo en los dos platillos.',
    lugar: 'Cada pesa va al frente del saco (suma), junto al saco (resta) o afuera.',
    equi: 'En equilibrio: saco + pesas junto al saco = pesas al frente.',
    uno: 'Con pesas solo al frente del saco, cada pesa suma o se queda afuera.',
    varias: 'Se pueden usar varias pesas de un mismo valor.',
    queso: 'Cada pesa va al frente del queso (suma), junto al queso (resta) o afuera.',
    rep: 'Repartir todo un montón M en los dos platillos, con las pesas p junto a la parte a: a = (M − p) ÷ 2.',
    sac: 'Sacar: se echa en un platillo hasta equilibrar las pesas del otro.',
    jun: 'Juntar montones no es una pesada; lo ya pesado puede servir de pesa, y las pesas van en cualquier platillo.',
    res: 'Una pesada tiene tres resultados: baja la izquierda, baja la derecha o queda pareja.',
    una: 'Se sabe que la canica distinta pesa más; las demás pesan igual.',
  };
  const DATOS = {
    soga: [D.let1, D.trozos], aro: [D.let1, D.trozos], postes: [D.postes],
    tira: [D.pot2, D.apilar], cuadricula: [D.pot2, D.apilar, D.cuad], 'con-c-cortes': [D.api],
    cadena: [D.igual, D.sust], 'quitar-comun': [D.igual, D.sust, D.quita], combinacion: [D.igual, D.sust],
    hasta: [D.lugar], 'hasta-uno': [D.uno], 'al-frente': [D.lugar, D.equi], 'potencias-de-10': [D.varias, D.queso],
    mitades: [D.rep, D.sac, D.jun], complemento: [D.rep, D.sac, D.jun], 'con-pesas': [D.rep, D.sac, D.jun],
    pesadas: [D.res, D.una], maximo: [D.res, D.una], 'primer-reparto': [D.res, D.una],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const fmt = x => f(x) + (o.unidad ? ' ' + (x === 1 && o.uno ? o.uno : o.unidad) : '');
    const alternativas = P.armar({ correcta: o.correcta, errores: limpios(o.errores), rng, texto: fmt });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo === 'hasta' && !o.datos.dos ? 'hasta-uno' : o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', fmt(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: (o.correcta === 1 && o.uno) || o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: cortes y trozos ----------
  function tSoga(rng, aro) {
    const d = rng.elegir(aro ? [5, 8, 10, 12, 15] : [2, 3, 4, 5, 6]), n = rng.entero(3, 15), L = n * d, m = rng.entero(2, 6), u = aro ? 'cm' : 'm';
    const c = aro ? n : n - 1;
    return cerrar(rng, { datos: { tipo: aro ? 'aro' : 'soga', L, d, m }, correcta: c * m, unidad: 'min',
      errores: aro ? [h('RMP1-resta', (n - 1) * m, 'El aro no tiene puntas: hay tantos cortes como trozos, no uno menos.'),
        h('RMP1-mas', (n + 1) * m, 'En un aro hay tantos cortes como trozos, no uno más.'), h('RMP204-cortes', c, 'Esos son los cortes; se pregunta el tiempo.'), h('RMP204-trozos', n, 'Esos son los trozos; se pregunta el tiempo.')]
        : [h('RMP1-uno-por-trozo', n * m, 'El último trozo queda suelto sin cortarlo: los cortes son uno menos que los trozos.'),
          h('RMP1-mas', (n + 1) * m, 'En una soga los cortes son uno menos que los trozos, no uno más.'), h('RMP204-cortes', c, 'Esos son los cortes; se pregunta el tiempo.'), h('RMP204-trozos', n, 'Esos son los trozos; se pregunta el tiempo.')],
      enunciado: [aro ? `Un aro de alambre de ${L} cm, cerrado, se corta en trozos de ${d} cm.` : `Una soga de ${L} m se corta en trozos de ${d} m.`, ` Cada corte toma ${m} minutos.`],
      pregunta: ['¿Cuántos minutos toman todos los cortes?'],
      solucion: [[`${L} ÷ ${d} = ${n} trozos; ${aro ? 'en el aro, tantos cortes como trozos' : 'en la soga, un corte menos'}: ${c} cortes.`], [`${c} × ${m} = ${c * m} min.`]] });
  }
  function tPostes(rng) {
    const cerrada = rng.sig() < 0.5, d = rng.elegir([10, 20, 25, 30, 40, 50]), n = rng.entero(3, 14), L = n * d, p = cerrada ? n : n + 1;
    return cerrar(rng, { datos: { tipo: 'postes', L, d, cerrada }, correcta: p, unidad: 'postes',
      errores: [h('RMP1-tramos', cerrada ? n + 1 : n, cerrada ? 'El contorno es cerrado: el último tramo vuelve al primer poste.' : 'La calle es abierta: hay un poste más, el de la otra punta.'),
        h('RMP1-menos', n - 1, 'Así faltan postes en las puntas.'), h('RMP1-dos', n + 2, 'Un tramo une dos postes: las puntas suman uno más, no dos.')],
      enunciado: [cerrada ? `Alrededor de una plaza, cuyo contorno mide ${L} m, se pone un poste de luz cada ${d} m.` : `Una calle recta de ${L} m lleva un poste de luz cada ${d} m, también en las dos puntas.`],
      pregunta: ['¿Cuántos postes hacen falta?'],
      solucion: [[`${L} ÷ ${d} = ${n} tramos.`], [cerrada ? 'Contorno cerrado: tantos postes como tramos.' : 'Línea abierta con postes en las puntas: uno más que los tramos.']] });
  }
  // ---------- Idea 2: apilar ----------
  function tTira(rng) {
    const T = rng.entero(5, 40), c = lg2(T);
    if ([8, 16, 32].includes(T)) return null;
    return cerrar(rng, { datos: { tipo: 'tira', T }, correcta: c, unidad: 'cortes',
      errores: [h('RMP35-pieza', T - 1, 'Así se corta pieza por pieza, sin apilar.'), h('RMP36-abajo', c - 1, `Con ${c - 1} cortes salen a lo más ${2 ** (c - 1)} piezas: no alcanza.`),
        h('RMP117-mitad', Math.ceil(T / 2), 'Así cada corte suelta solo dos piezas; apilando, parte toda la pila.'), h('RMP36-mas', c + 1, `Con ${c} cortes ya salen hasta ${2 ** c}.`)],
      enunciado: [`Una tira de ${T} tarjetas se corta con guillotina, y entre corte y corte se pueden apilar las piezas.`],
      pregunta: ['¿Cuántos cortes hacen falta, como mínimo, para separarlas todas?'],
      solucion: [[`Cada corte, apilando, a lo más duplica las piezas: ${2 ** (c - 1)} < ${T} ≤ ${2 ** c}.`], [`Hacen falta ${c} cortes.`]] });
  }
  function tCuad(rng) {
    const fl = rng.entero(2, 7), cl = rng.entero(fl + 1, 9), c = lg2(fl) + lg2(cl);
    return cerrar(rng, { datos: { tipo: 'cuadricula', f: fl, c: cl }, correcta: c, unidad: 'cortes',
      errores: [h('RMP35-lineas', fl - 1 + cl - 1, 'Así se corta cada línea sin apilar.'), h('RMP36-total', lg2(fl * cl), 'Las filas y las columnas se cortan aparte: no basta mirar el total.'),
        h('RMP35-pieza', fl * cl - 1, 'Así se corta pieza por pieza.'), h('RMP117-mitad', Math.ceil(fl * cl / 2), 'Así cada corte suelta solo dos piezas.')],
      enunciado: [`Una cartulina de ${fl} × ${cl} tarjetas se corta con guillotina, apilando las piezas entre corte y corte.`],
      pregunta: [`¿Cuántos cortes hacen falta, como mínimo, para separar las ${fl * cl}?`],
      solucion: [[`${fl} filas piden ${lg2(fl)} cortes y ${cl} columnas, ${lg2(cl)}.`], [`${lg2(fl)} + ${lg2(cl)} = ${c} cortes.`]] });
  }
  function tConC(rng) {
    const k = rng.entero(3, 7);
    return cerrar(rng, { datos: { tipo: 'con-c-cortes', k }, correcta: 2 ** k, unidad: 'piezas',
      errores: [h('RMP35-sin', k + 1, 'Así se cuenta sin apilar.'), h('RMP117-dos', 2 * k, 'Apilando, cada corte duplica; no suma 2.'), h('RMP36-primero', 2 ** (k - 1), 'El primer corte también duplica: de 1 a 2.')],
      enunciado: [`Con una guillotina se hacen ${k} cortes en una tira de tarjetas, y entre corte y corte se apilan las piezas.`],
      pregunta: ['¿Cuántas piezas sueltas pueden salir, como máximo?'],
      solucion: [['Cada corte duplica las piezas de la pila.'], [`2 a la ${k} = ${2 ** k}.`]] });
  }
  // ---------- Idea 3: sustituir ----------
  const fr = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  function tCadena(rng) {
    const a = rng.entero(1, 3), b = rng.entero(a + 1, 5), m = rng.entero(2, 4), q = a * rng.entero(2, 4), x = q / a * b * m;
    return cerrar(rng, { datos: { tipo: 'cadena', a, b, m, q }, correcta: x, unidad: 'mangos',
      errores: [h('RMP38-papayas', q / a * b, 'Esas son papayas; falta cambiarlas por mangos.'), h('RMP38-segunda', q * m, 'Una piña no es una papaya: primero se cambian por papayas.'),
        h('RMP38-reves', q * a / b * m, 'La primera razón quedó al revés.'), h('RMP38-suma', q + b + m, 'Sumar frutas no respeta los pesos.')],
      enunciado: [`${fr(a, 'piña', 'piñas')} ${a === 1 ? 'equilibra' : 'equilibran'} ${fr(b, 'papaya', 'papayas')}, y 1 papaya equilibra ${fr(m, 'mango', 'mangos')}.`],
      pregunta: [`¿Cuántos mangos equilibran ${fr(q, 'piña', 'piñas')}?`],
      solucion: [[`${q} piñas pesan como ${f(q / a * b)} papayas.`], [`${f(q / a * b)} × ${m} = ${f(x)} mangos.`]] });
  }
  function tQuitar(rng) {
    const g = rng.entero(2, 5), dp = rng.entero(2, 3), u = rng.entero(1, 3), x = u + dp, y = rng.entero(1, 4), w = y + dp * g;
    return cerrar(rng, { datos: { tipo: 'quitar-comun', x, y, u, v: w }, correcta: g, unidad: 'mangos',
      errores: [h('RMP38-sin-quitar', w / x, 'Antes de dividir se quita lo que se repite en los dos platillos.'), h('RMP38-sin-dividir', w - y, 'Falta repartir esos mangos entre las piñas que quedan.'),
        h('RMP38-junta', (w + y) / (x + u), 'No se juntan los platillos: se quita lo repetido.'), h('RMP38-dos', 2 * g, 'Eso pesan dos piñas, no una.')],
      enunciado: [`${fr(x, 'piña', 'piñas')} y ${fr(y, 'mango', 'mangos')} equilibran ${fr(u, 'piña', 'piñas')} y ${fr(w, 'mango', 'mangos')}.`],
      pregunta: ['¿Cuántos mangos pesan como una piña?'],
      solucion: [[`Se quitan ${u} piñas y ${y} mangos de cada lado: ${dp} piñas equilibran ${w - y} mangos.`], [`${w - y} ÷ ${dp} = ${g} mangos.`]] });
  }
  function tComb(rng) {
    const r = rng.entero(2, 3), m = rng.entero(2, 4), p = rng.entero(1, 3), q = rng.entero(1, 3), x = (p * r + q) * m;
    return cerrar(rng, { datos: { tipo: 'combinacion', r, m, p, q }, correcta: x, unidad: 'mangos',
      errores: [h('RMP38-iguales', (p + q) * m, 'Una piña pesa como varias papayas, no como una.'), h('RMP38-olvida', p * r * m, 'Faltan las papayas que también están.'),
        h('RMP38-papayas', p * r + q, 'Esas son papayas; falta pasar a mangos.'), h('RMP38-suma', p + q + r + m, 'Sumar frutas no respeta los pesos.')],
      enunciado: [`1 piña equilibra ${fr(r, 'papaya', 'papayas')}, y 1 papaya equilibra ${fr(m, 'mango', 'mangos')}.`],
      pregunta: [`¿Cuántos mangos equilibran ${fr(p, 'piña', 'piñas')} y ${fr(q, 'papaya', 'papayas')}?`],
      solucion: [[`Las piñas son ${p * r} papayas; con las otras, ${p * r + q} papayas.`], [`${p * r + q} × ${m} = ${x} mangos.`]] });
  }
  // ---------- Idea 4: pesas en los dos platillos ----------
  function tHasta(rng) {
    const dos = rng.sig() < 0.6, k = rng.entero(3, 5), ps = Array.from({ length: k }, (_, j) => (dos ? 3 : 2) ** j), s = ps.reduce((a, b) => a + b, 0);
    return cerrar(rng, { datos: { tipo: 'hasta', ps, dos }, correcta: s, unidad: 'kg',
      errores: [h('RMP233-mayor', ps[k - 1], 'Esa es solo la pesa mayor; con las otras se llega a la suma.'), h('RMP234-sig', (dos ? 3 : 2) ** k, 'Esa sería la pesa que seguiría, y no está.'),
        dos ? h('RMP241-acomodos', 3 ** k - 1, 'Eso cuenta acomodos; muchos dan el mismo peso.') : h('RMP242-resta', (3 ** k - 1) / 2, 'Aquí las pesas no pueden restar: solo van al frente.'), h('RMP36-menos', s - 1, 'Con todas al frente se llega justo a la suma.')],
      enunciado: [`Se tienen pesas de ${ps.join(', ')} kg, una de cada una, ${dos ? 'que pueden ir al frente del saco o junto a él' : 'que se ponen solo al frente del saco'}.`],
      pregunta: ['¿Hasta qué peso entero se puede medir cualquier saco?'],
      solucion: [['Con todas al frente se llega a su suma; los pesos menores se arman con algunas.'], [`${ps.join(' + ')} = ${s} kg.`]] });
  }
  function bt(w) { const ps = [1, 3, 9, 27, 81], d = []; let x = w; for (let i = 0; i < 5; i++) { let m = x % 3; x = Math.floor(x / 3); if (m === 2) { m = -1; x += 1; } d.push(m); } return x === 0 ? { fr: ps.filter((p, i) => d[i] > 0).reduce((a, b) => a + b, 0), ju: ps.filter((p, i) => d[i] < 0).reduce((a, b) => a + b, 0) } : null; }
  function tFrente(rng) {
    const w = rng.entero(14, 120), b = bt(w);
    if (!b || !b.ju) return null;
    return cerrar(rng, { datos: { tipo: 'al-frente', w }, correcta: b.fr, unidad: 'kg',
      errores: [h('RMP39-saco', w, 'Así sería si todas fueran al frente; aquí alguna va junto al saco.'), h('RMP243-junto', b.ju, 'Esas son las que van junto al saco.'), h('RMP243-resta', w - b.ju, 'Las pesas junto al saco lo acompañan: al frente va el saco más ellas.')],
      enunciado: [`Un saco de ${w} kg se equilibra con pesas de 1, 3, 9, 27 y 81 kg, una de cada una, en los dos platillos.`],
      pregunta: ['¿Cuánto pesan juntas las pesas que van al frente del saco?'],
      solucion: [[`Junto al saco van ${b.ju} kg de pesas.`], [`Al frente: ${w} + ${b.ju} = ${b.fr} kg.`]] });
  }
  function minPesas(g) {
    const dist = new Map([[0, 0]]), cola = [0];
    for (let i = 0; i < cola.length; i++) { const x = cola[i]; if (x === g) return dist.get(x); for (const c of [1, 10, 100, 1000]) for (const y of [x + c, x - c]) if (Math.abs(y) <= 2500 && !dist.has(y)) { dist.set(y, dist.get(x) + 1); cola.push(y); } }
    return null;
  }
  function tDiez(rng) {
    const g = rng.entero(21, 999), k = minPesas(g), sc = String(g).split('').reduce((a, b) => a + +b, 0);
    if (g % 10 === 0 || k === sc) return null;
    return cerrar(rng, { datos: { tipo: 'potencias-de-10', g }, correcta: k, unidad: 'pesas',
      errores: [h('RMP39-un-platillo', sc, 'Así se cuentan con todas al frente; junto al queso, algunas restan y alcanzan menos.'), h('RMP244-una-por-cifra', String(g).split('').filter(x => x !== '0').length, 'Una cifra como 7 pide varias pesas de su valor.'),
        h('RMP2-una-mas', k + 1, 'Se puede con una menos.'), h('RMP2-una-menos', k - 1, 'Con una menos no alcanza.')],
      enunciado: [`Hay que equilibrar ${g} g de queso en una sola vez, con pesas de 1 g, 10 g, 100 g y 1000 g en los dos platillos.`],
      pregunta: ['¿Cuántas pesas hacen falta, como mínimo?'],
      solucion: [[`Todo al frente pide ${sc} pesas; con algunas restando junto al queso, menos.`], [`Lo menos son ${k} pesas.`]] });
  }
  // ---------- Idea 5: sacar una cantidad (búsqueda en cuartos de kilo) ----------
  const MEMO = new Map();
  function pesadas(N, ps, T) {
    const clave = `${N}|${ps}|${T}`;
    if (MEMO.has(clave)) return MEMO.get(clave);
    const E = 4, t = T * E, pesas = ps.map(x => x * E);
    const sumas = xs => { let s = [0]; for (const x of xs) s = s.concat(s.map(y => y + x)); return s; };
    const signos = xs => { let s = [0]; for (const x of xs) s = s.flatMap(y => [y, y + x, y - x]); return [...new Set(s)]; };
    const dfs = (st, d) => {
      if (sumas(st).includes(t)) return true;
      if (d === 0) return false;
      for (let i = 0; i < st.length; i++) {
        const M = st[i], otros = st.filter((_, j) => j !== i), Ds = new Set();
        for (const a of signos(pesas)) for (const b of signos(otros)) Ds.add(a + b);
        for (const D2 of Ds) {
          if ((M + D2) % 2 === 0 && (M + D2) / 2 > 0 && (M + D2) / 2 < M && dfs(otros.concat([(M + D2) / 2, (M - D2) / 2]), d - 1)) return true;
          if (D2 > 0 && D2 < M && dfs(otros.concat([D2, M - D2]), d - 1)) return true;
        }
      }
      return false;
    };
    let k = null;
    for (let d = 0; d <= 3 && k === null; d++) if (dfs([N * E], d)) k = d;
    MEMO.set(clave, k);
    return k;
  }
  function tSacar(rng, tipo) {
    let N, ps, T;
    if (tipo === 'mitades') { N = rng.elegir([16, 20, 24, 32, 36, 40, 48, 64]); ps = []; T = N * rng.elegir([1, 3, 5, 7]) / 8; if (!entero(T)) return null; }
    else if (tipo === 'complemento') { N = rng.entero(4, 12) * 5; ps = [rng.elegir([2, 3, 4, 5, 6])]; T = N - ps[0] * rng.elegir([1, 2, 3]); }
    else { N = rng.entero(20, 50); const a = rng.entero(1, 5), b = rng.entero(a + 1, 7); ps = [a, b]; T = rng.entero(5, N - 5); }
    const k = pesadas(N, ps, T);
    if (!k || (tipo === 'con-pesas' && k < 2)) return null;
    const S = ps.reduce((a, b) => a + b, 0);
    const datos = tipo === 'mitades' ? { tipo, N, T } : tipo === 'complemento' ? { tipo, N, p: ps[0], T } : { tipo, N, p1: ps[0], p2: ps[1], T };
    const txtP = ps.length === 0 ? 'ninguna pesa' : ps.length === 1 ? `una sola pesa de ${ps[0]} kg` : `una pesa de ${ps[0]} kg y otra de ${ps[1]} kg`;
    return cerrar(rng, { datos, correcta: k, unidad: 'pesadas', uno: 'pesada',
      errores: [S ? h('RMP235-de-a-pesa', Math.ceil(T / S), 'Pesar con las pesas una y otra vez sirve, pero repartir y mirar lo que queda ahorra pesadas.') : null,
        entero(N / T) ? h('RMP246-cabe', N / T, 'No hay que sacar cada montón: cada pesada parte uno en dos.') : null,
        h('RMP239-una-mas', k + 1, 'Lo que queda después de la última pesada ya se conoce.'), k > 1 ? h('RMP245-una-menos', k - 1, 'Con una pesada menos todavía no aparece la cantidad.') : null, h('RMP239-dos-mas', k + 2, 'Sobran pesadas: lo que queda ya se conoce.')].filter(Boolean),
      enunciado: [`Hay un saco de ${N} kg de arroz, una balanza de dos platillos y ${txtP}.`],
      pregunta: [`¿Cuántas pesadas hacen falta, como mínimo, para obtener ${f(T)} kg?`],
      solucion: [['Cada pesada parte un montón en dos partes conocidas: repartiendo todo o sacando lo que equilibra las pesas.'], [`Con ${k - 1 === 0 ? 'ninguna' : k - 1} no aparece ${f(T)} kg; con ${k}, sí.`]] });
  }
  // ---------- Idea 6: mínimo de pesadas ----------
  function tPesadas(rng) {
    const N = rng.entero(4, 200), k = lg3(N);
    return cerrar(rng, { datos: { tipo: 'pesadas', N }, correcta: k, unidad: 'pesadas', uno: 'pesada',
      errores: [h('RMP237-menos', k - 1, `${k - 1} pesadas revisan a lo más ${3 ** (k - 1)} canicas.`), h('RMP238-mitades', lg2(N), 'Partir en mitades desperdicia el resultado «parejo».'), h('RMP240-mas', k + 1, 'Sobra una pesada.')],
      enunciado: [`Hay ${N} canicas iguales a la vista, y una pesa más que las otras.`],
      pregunta: ['Con una balanza de dos platillos, ¿cuántas pesadas aseguran encontrarla?'],
      solucion: [[`${3 ** (k - 1)} < ${N} ≤ ${3 ** k}.`], [`Hacen falta ${k}.`]] });
  }
  function tMax(rng) {
    const k = rng.entero(2, 5);
    return cerrar(rng, { datos: { tipo: 'maximo', k }, correcta: 3 ** k, unidad: 'canicas',
      errores: [h('RMP238-dos', 2 ** k, 'Así se cuenta con dos resultados; la balanza tiene tres.'), h('RMP247-suma', 3 * k, 'Se multiplica por 3 en cada pesada, no se suma.'), h('RMP240-sig', 3 ** (k + 1), 'Esas piden una pesada más.')],
      enunciado: [`Una canica pesa más que las demás, todas iguales a la vista. Se hacen ${k} pesadas en una balanza de dos platillos.`],
      pregunta: ['¿Entre cuántas canicas, como máximo, se asegura encontrarla?'],
      solucion: [['Cada pesada deja un tercio.'], [`3 a la ${k} = ${3 ** k}.`]] });
  }
  function tReparto(rng) {
    const N = rng.entero(10, 100);
    if (N % 3 === 0) return null;
    const g = Math.ceil(N / 3);
    return cerrar(rng, { datos: { tipo: 'primer-reparto', N }, correcta: g, unidad: 'sospechosas',
      errores: [h('RMP238-mitad', Math.floor(N / 2), 'Así se reparte en mitades, sin dejar canicas afuera.'), h('RMP249-abajo', Math.floor(N / 3), `${N} no se divide justo entre 3: algún grupo lleva una más.`), h('RMP249-afuera', N - 2 * Math.floor(N / 3), 'Con grupos lo más parejos posible, el mayor queda más chico.'), h('RMP240-dos', g + 1, 'Se puede repartir más parejo.')],
      enunciado: [`Entre ${N} canicas, una pesa más. En la primera pesada se reparten lo mejor posible.`],
      pregunta: ['¿Cuántas sospechosas pueden quedar, como mucho, después de esa pesada?'],
      solucion: [['Tres grupos lo más parejos posible; el mayor puede ser el que queda.'], [`${N} ÷ 3 ≈ ${f(Math.round(N / 3 * 100) / 100)}: el mayor tiene ${g}.`]] });
  }

  const CONSTR = {
    soga: r => tSoga(r, false), aro: r => tSoga(r, true), postes: tPostes,
    tira: tTira, cuadricula: tCuad, 'con-c-cortes': tConC,
    cadena: tCadena, 'quitar-comun': tQuitar, combinacion: tComb,
    hasta: tHasta, 'al-frente': tFrente, 'potencias-de-10': tDiez,
    mitades: r => tSacar(r, 'mitades'), complemento: r => tSacar(r, 'complemento'), 'con-pesas': r => tSacar(r, 'con-pesas'),
    pesadas: tPesadas, maximo: tMax, 'primer-reparto': tReparto,
  };
  const TIPOS_POR_IDEA = {
    cortes: ['soga', 'aro', 'postes'],
    apilar: ['tira', 'cuadricula', 'con-c-cortes'],
    sustituir: ['cadena', 'quitar-comun', 'combinacion'],
    'pesas-en-dos-platillos': ['hasta', 'al-frente', 'potencias-de-10'],
    'sacar-una-cantidad': ['mitades', 'complemento', 'con-pesas'],
    'minimo-de-pesadas': ['pesadas', 'maximo', 'primer-reparto'],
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
      case 'soga': return (d.L / d.d - 1) * d.m;
      case 'aro': return d.L / d.d * d.m;
      case 'postes': return d.cerrada ? d.L / d.d : d.L / d.d + 1;
      case 'tira': return lg2(d.T);
      case 'cuadricula': return lg2(d.f) + lg2(d.c);
      case 'con-c-cortes': return 2 ** d.k;
      case 'cadena': return d.q / d.a * d.b * d.m;
      case 'quitar-comun': return (d.v - d.y) / (d.x - d.u);
      case 'combinacion': return (d.p * d.r + d.q) * d.m;
      case 'hasta': return d.ps.reduce((a, b) => a + b, 0);
      case 'al-frente': return bt(d.w).fr;
      case 'potencias-de-10': return minPesas(d.g);
      case 'mitades': return pesadas(d.N, [], d.T);
      case 'complemento': return pesadas(d.N, [d.p], d.T);
      case 'con-pesas': return pesadas(d.N, [d.p1, d.p2], d.T);
      case 'pesadas': return lg3(d.N);
      case 'maximo': return 3 ** d.k;
      case 'primer-reparto': return Math.ceil(d.N / 3);
    }
    return null;
  }

  const calc = { resolver, pesadas };
  return { id: ID, titulo: 'Cortes, pesadas y balanzas: sogas, guillotina, frutas, pesas, arroz y canicas', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
