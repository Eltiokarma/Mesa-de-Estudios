/*
 * Generador: tablas, gráficos y suficiencia de datos, una práctica por idea (unidad
 * razonamiento-matematico.tablas-graficos-y-suficiencia, etapa 16; propuesta:
 * docs/etapa16/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md). Funciona en el
 * navegador (window.Generadores['rm-datos-ideas']) y en Node. Los problemas se entienden sin dibujo: la tabla o el
 * gráfico se describe con palabras.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   doble-entrada      fila { a, T } · general { a, b, c, G } · cruce { N, M, L, h }
 *   barras-y-sectores  sector { T, g } · veces { a, b, min } · secdif { gs, por }
 *   porcentaje-y-base  parte { T, p } · juntar { n1, p1, n2, p2 } · deellos { N, p, q }
 *   partidos-y-puntos  partidos { n, v } · empates { n, S } · equipo { J, pp, S }
 *   tabla-de-goles     casilla { gf, gc } · partido { t } · marcador { t, a, b }
 *   suficiencia        dos { q, d1, d2 } · combinada { q, d1, d2 } · redundante { q, d1, d2 }
 * Sin idea, una semilla que termina en número toma los tipos por turno (casos.json fija el tipo con opciones.tipo).
 *
 * Respuestas: números; «veces» con decimales; el marcador de un partido como 10 × goles del primero + goles del segundo
 * (texto «Empataron 1 a 1»); la suficiencia, de 1 a 5 (las cinco alternativas de examen, en su orden).
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/etapa16/razonamiento-matematico.tablas-graficos-y-suficiencia.md; todos hipótesis aquí):
 * T01 otro encabezado o dirección · T02 completar lo que falta por parecido · T03 leer un valor por otro (grados o
 * porcentaje como cantidad) · T05 proporción del sector mal tomada · T07 otra base · T08 porcentaje como cantidad ·
 * T09 promediar porcentajes · T11 alturas dibujadas con el eje cortado · T13 exigir lo que no se pregunta · T14 un caso
 * como si fuera el único · T16 juntar los datos sin probarlos solos · T17 contar datos, no respuestas. Nuevos de la
 * etapa: T20 paso intermedio · T21 sumar en vez de restar · T22 partidos contados dos veces · T23 un empate quita 2
 * puntos · T24 goles del torneo por los de un partido · T25 cruzar a favor y en contra · T27 sumar porcentajes de
 * bases distintas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-datos-ideas';
  const UNIDAD = 'razonamiento-matematico.tablas-graficos-y-suficiencia';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: null });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const ent = x => (entero(x) ? x : NaN);
  const v = P.v;
  const num = x => P.formatear(x, entero(x) ? 0 : entero(x * 10) ? 1 : 2);

  const D = {
    tot: 'Total de una fila o de una columna: la suma de sus casillas.',
    gen: 'Total general: la suma de los totales de fila; también, la de los totales de columna.',
    sec: 'Parte de un sector = total × ángulo del sector ÷ 360°.',
    cir: 'Los ángulos de todos los sectores suman 360°.',
    bar: 'El valor de una barra se lee en la escala del eje, a la altura de su techo.',
    par: 'Parte = porcentaje × base ÷ 100.',
    pct: 'Porcentaje = parte ÷ base × 100.',
    pts: 'Victoria: 3 puntos. Empate: 1 punto para cada equipo. Derrota: 0 puntos.',
    n: 'Todos contra todos, a una vuelta: partidos = n(n − 1) ÷ 2, con n el número de equipos.',
    eq: 'Puntos de un equipo = 3 × ganados + empatados; jugados = ganados + empatados + perdidos.',
    gf: 'GF: goles a favor, los que el equipo anotó. GC: goles en contra, los que recibió.',
    tri: 'Triangular: cada equipo juega una vez contra cada uno de los otros dos.',
    sum: 'En toda la tabla, la suma de GF es igual a la suma de GC.',
    suf: 'Un dato alcanza si todos los casos que lo cumplen dan la misma respuesta.',
    ente: 'Las cantidades son números enteros, de 1 en adelante.',
  };
  const DATOS = {
    fila: [D.tot], general: [D.tot, D.gen], cruce: [D.tot, D.gen],
    sector: [D.sec], veces: [D.bar], secdif: [D.cir, D.sec],
    parte: [D.par], juntar: [D.par, D.pct], deellos: [D.par],
    partidos: [D.n], empates: [D.pts, D.n], equipo: [D.pts, D.eq],
    casilla: [D.gf, D.sum], partido: [D.gf, D.tri], marcador: [D.gf, D.tri],
    dos: [D.suf, D.ente], combinada: [D.suf, D.ente], redundante: [D.suf, D.ente],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const texto = o.texto || num;
    const alternativas = P.armar({ correcta: o.correcta, errores: o.errores.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && Math.abs(e.valor - o.correcta) >= 0.02 * Math.abs(o.correcta)), rng, texto });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: fila, columna y total ----------
  function tFila(rng) {
    const a = rng.entero(12, 48), b = rng.entero(12, 48), T = a + b;
    return cerrar(rng, { datos: { tipo: 'fila', a, T }, correcta: b, unidad: 'jugos',
      errores: [h('T21', T + a, 'El total ya contiene a las dos casillas: se resta, no se suma.'), h('T02', a, 'Copiaste la casilla de la mañana: nada dice que los dos turnos vendan lo mismo.'), h('T20', T, 'Ese es el total de la fila, no la casilla de la tarde.'), h('T01', Math.abs(T - 2 * a), 'Restaste dos veces la casilla de la mañana.')],
      enunciado: [`En el cuaderno de un quiosco, la fila de jugos dice: ${a} en la mañana, una casilla borrada en la tarde y ${T} en el total.`],
      pregunta: ['¿Cuántos jugos se vendieron en la tarde?'],
      solucion: [[`La casilla que falta es el total de su fila menos la otra casilla: ${T} − ${a} = ${b}.`]] });
  }
  function tGeneral(rng) {
    const a = rng.entero(12, 40), b = rng.entero(12, 40), c = rng.entero(12, 40), d = rng.entero(12, 40), R1 = a + b, G = R1 + c + d;
    return cerrar(rng, { datos: { tipo: 'general', R1, c, G }, correcta: d, unidad: 'panes',
      errores: [h('T20', G - R1, `Bien: ${G} − ${R1} = ${G - R1} es el total de panes. Falta quitarle los ${c} de la mañana.`), h('T02', c, 'Copiaste la casilla de la mañana: nada dice que los dos turnos vendan lo mismo.'), h('T01', R1 - c, 'Restaste al total de jugos una casilla de panes: son filas distintas.'), h('T01', G - c, 'El total general también cuenta los jugos: primero se halla el total de panes.'), h('T21', G - R1 + c, 'Al total de panes se le resta su casilla de la mañana; no se le suma.')],
      enunciado: [`En el cuaderno de un quiosco, la fila de jugos suma ${R1}. En la fila de panes solo se lee la casilla de la mañana, ${c}, y el total general de la tabla es ${G}.`],
      pregunta: ['¿Cuántos panes se vendieron en la tarde?'],
      solucion: [[`Total de panes: ${G} − ${R1} = ${G - R1}.`], [`Sin los de la mañana: ${G - R1} − ${c} = ${d}.`]] });
  }
  function tCruce(rng) {
    const N = 10 * rng.entero(4, 12), M = rng.entero(Math.floor(N * 0.45), Math.floor(N * 0.65)), L = rng.entero(Math.floor(N * 0.35), Math.floor(N * 0.7)), hh = rng.entero(5, Math.max(6, Math.floor(L / 2))), m00 = L - hh, x = M - m00;
    if (m00 <= 0 || x <= 0 || N - M - hh <= 0) return null;
    return cerrar(rng, { datos: { tipo: 'cruce', N, M, L, h: hh }, correcta: x, unidad: 'mujeres',
      errores: [h('T01', M - L, `Los ${L} con lonchera no son todos mujeres: ${hh} son varones.`), h('T20', m00, `Esas son las mujeres con lonchera. Se pide las que compran en el quiosco.`), h('T01', N - M - hh, 'Esos son los varones que compran en el quiosco.'), h('T01', M - hh, `Los ${hh} son varones: a las mujeres se les quitan las mujeres con lonchera.`), h('T20', N - L, 'Ese es el total de quienes compran en el quiosco, mujeres y varones.')],
      enunciado: [`En un salón de ${N} alumnos, ${M} son mujeres. Traen lonchera ${L} alumnos, y ${hh} de ellos son varones; los demás compran en el quiosco.`],
      pregunta: ['¿Cuántas mujeres compran en el quiosco?'],
      solucion: [[`Mujeres con lonchera: ${L} − ${hh} = ${m00}.`], [`Mujeres que compran en el quiosco: ${M} − ${m00} = ${x}.`]] });
  }

  // ---------- Idea 2: escala y ángulo ----------
  function tSector(rng) {
    const T = rng.elegir([120, 180, 240, 360, 480, 600, 720]), g = rng.elegir([30, 45, 60, 72, 90, 120, 135, 150]), x = T * g / 360;
    if (!entero(x)) return null;
    return cerrar(rng, { datos: { tipo: 'sector', T, g }, correcta: x, unidad: 'alumnos',
      errores: [h('T05', T * g / 100, `${g}° no es ${g} de cada 100: el círculo entero mide 360°.`), h('T03', entero(g / 3.6 * 10) ? g / 3.6 : NaN, `${g} ÷ 360 × 100 = ${num(g / 3.6)} es el porcentaje del círculo que ocupa el sector, no la cantidad de alumnos: falta aplicarlo al total.`), h('T03', g, `${g} es el ángulo, en grados, no la cantidad de alumnos.`), h('T01', T - x, 'Ese es el resto del círculo: los que no eligieron fútbol.'), h('T05', T * g / 180, 'Comparaste con 180°, media vuelta: el total es el círculo entero.')],
      enunciado: [`Una encuesta preguntó a ${T} alumnos por su deporte favorito. En el gráfico de sectores, el sector de fútbol mide ${g}°.`],
      pregunta: ['¿Cuántos alumnos eligieron fútbol?'],
      solucion: [[`El sector es ${g}° de 360°: ${T} × ${g} ÷ 360 = ${x}.`]] });
  }
  const PARES = [[50, 40, 30], [100, 80, 60], [75, 60, 45], [250, 200, 150], [125, 100, 75], [80, 40, 20], [120, 60, 40], [100, 40, 20], [150, 60, 30], [160, 40, 20], [60, 30, 20], [60, 50, 40]];
  function tVeces(rng) {
    const [a, b, min] = rng.elegir(PARES), x = a / b;
    return cerrar(rng, { datos: { tipo: 'veces', a, b, min }, correcta: x, texto: y => `${num(y)} ${y === 1 ? 'vez' : 'veces'}`,
      errores: [h('T11', (a - min) / (b - min), `Esa es la razón de las alturas dibujadas, que nacen en ${min} y no en 0.`), h('T01', b / a, 'Dividiste el menor entre el mayor: la pregunta es al revés.'), h('T08', a - b, '«Cuántas veces» compara dividiendo, no restando.'), h('T11', a / (b - min), 'A una barra le quitaste el inicio del eje y a la otra no.')],
      enunciado: [`En un gráfico de barras cuyo eje vertical empieza en ${min}, el techo de la barra de quinua está en ${a} kg y el de la barra de cañihua, en ${b} kg.`],
      pregunta: ['¿Cuántas veces cabe la venta de cañihua en la de quinua?'],
      solucion: [[`Se dividen los valores que marca la escala, no las alturas dibujadas: ${a} ÷ ${b} = ${num(x)}.`]] });
  }
  function tSecDif(rng) {
    const gs = rng.elegir([[120, 90, 60], [144, 72, 90], [135, 90, 45], [72, 108, 120], [100, 120, 80], [150, 60, 90]]), por = rng.elegir([2, 3, 4, 5, 10]), gx = 360 - gs[0] - gs[1] - gs[2], gb = gs[2], amt = gb * por, x = por * gx;
    if (gx === gb) return null;
    return cerrar(rng, { datos: { tipo: 'secdif', gs, por }, correcta: x, texto: y => `S/ ${num(y)}`,
      errores: [h('T07', ent(amt * gx / 360), `S/ ${amt} no es el total del círculo: es solo el sector de útiles.`), h('T03', gx, `${gx} es el ángulo del ahorro, en grados, no los soles.`), h('T20', amt * 360 / gb, 'Ese es el total de todo el círculo; se pide solo el ahorro.'), h('T02', amt, 'Los ángulos de útiles y de ahorro no son iguales.'), h('T05', ent(amt * gb / gx), 'La proporción quedó al revés: a más ángulo, más dinero.')],
      enunciado: [`Un gráfico de sectores reparte los gastos del mes de una familia: comida, ${gs[0]}°; pasajes, ${gs[1]}°; útiles, ${gs[2]}°, y el resto del círculo es ahorro. En útiles se gastan S/ ${amt}.`],
      pregunta: ['¿Cuántos soles se ahorran?'],
      solucion: [[`Ángulo del ahorro: 360° − ${gs[0]}° − ${gs[1]}° − ${gs[2]}° = ${gx}°.`], [`Cada grado vale ${amt} ÷ ${gb} = ${por} soles: ${por} × ${gx} = ${x}.`]] });
  }

  // ---------- Idea 3: el porcentaje pide su base ----------
  function tParte(rng) {
    const T = rng.elegir([80, 120, 160, 200, 240, 300, 400, 500]), p = 5 * rng.entero(3, 9), x = T * p / 100;
    if (!entero(x)) return null;
    return cerrar(rng, { datos: { tipo: 'parte', T, p }, correcta: x, unidad: 'sacos',
      errores: [h('T08', T - p, `${p} % no es ${p} sacos: es ${p} de cada 100 del total.`), h('T03', p, `${p} es el porcentaje, no la cantidad.`), h('T01', T - x, `Ese es el resto: el ${100 - p} % que no es papa.`), h('T08', T / p * 10, 'El porcentaje multiplica a la base y se divide entre 100.')],
      enunciado: [`Una chacra de Ilave cosechó ${T} sacos. En el gráfico de sectores de la cosecha, el sector de papa dice ${p} %.`],
      pregunta: ['¿Cuántos sacos fueron de papa?'],
      solucion: [[`La base del porcentaje es el total: ${p} × ${T} ÷ 100 = ${x}.`]] });
  }
  function tJuntar(rng) {
    const n1 = 10 * rng.entero(2, 8), p1 = 5 * rng.entero(4, 18), n2 = 10 * rng.entero(2, 8), p2 = 5 * rng.entero(4, 18), a1 = n1 * p1 / 100, a2 = n2 * p2 / 100, x = 100 * (a1 + a2) / (n1 + n2);
    if (!entero(a1) || !entero(a2) || !entero(x * 10) || n1 === n2 || p1 === p2) return null;
    return cerrar(rng, { datos: { tipo: 'juntar', n1, p1, n2, p2 }, correcta: x, texto: y => `${num(y)} %`,
      errores: [h('T09', (p1 + p2) / 2, `Promediar los porcentajes vale si los grupos son iguales; aquí son de ${n1} y de ${n2}.`), h('T27', p1 + p2, 'Cada porcentaje tiene su propia base: primero se pasan a cantidades.'), h('T01', n1 > n2 ? p1 : p2, 'Es el porcentaje de una sola aula; la otra también cuenta.'), h('T03', a1 + a2, `${num(a1 + a2)} son los aprobados, una cantidad: falta compararla con los ${n1 + n2} alumnos.`)],
      enunciado: [`En el aula 1, de ${n1} alumnos, aprobó el ${p1} %. En el aula 2, de ${n2} alumnos, aprobó el ${p2} %.`],
      pregunta: ['¿Qué porcentaje de todos los alumnos aprobó?'],
      solucion: [[`Aprobados: ${p1} × ${n1} ÷ 100 = ${num(a1)} y ${p2} × ${n2} ÷ 100 = ${num(a2)}.`], [`${num(a1 + a2)} ÷ ${n1 + n2} × 100 = ${num(x)} %.`]] });
  }
  function tDeEllos(rng) {
    const N = rng.elegir([400, 500, 800, 1000, 1200, 2000]), p = 5 * rng.entero(6, 16), q = 5 * rng.entero(2, 12), m = N * p / 100, x = m * q / 100;
    if (!entero(m) || !entero(x) || p === q) return null;
    return cerrar(rng, { datos: { tipo: 'deellos', N, p, q }, correcta: x, unidad: 'visitantes',
      errores: [h('T01', p === 50 ? NaN : ent(N * (100 - p) / 100 * q / 100), `Tomaste el ${q} % de los que no son peruanos. «De ellos» se refiere a los ${num(m)} peruanos.`), h('T01', m - x, 'Esos son los peruanos que no venían de Lima.'), h('T07', ent(N * q / 100), `El ${q} % no es del total: su base son los ${num(m)} peruanos.`), h('T27', ent(N * (p + q) / 100), 'Los dos porcentajes tienen bases distintas: no se suman.'), h('T20', m, `Esos son los peruanos; falta tomar de ellos el ${q} %.`)],
      enunciado: [`Un mes llegaron ${num(N)} visitantes a la isla Taquile. El ${p} % eran peruanos y, de ellos, el ${q} % venía de Lima.`],
      pregunta: ['¿Cuántos visitantes venían de Lima?'],
      solucion: [[`Peruanos: ${p} × ${num(N)} ÷ 100 = ${num(m)}.`], [`De Lima: ${q} × ${num(m)} ÷ 100 = ${num(x)}.`]] });
  }

  // ---------- Idea 4: partidos y puntos ----------
  function tPartidos(rng) {
    const n = rng.entero(4, 12), vu = rng.elegir([1, 1, 2]), una = n * (n - 1) / 2, x = una * vu;
    return cerrar(rng, { datos: { tipo: 'partidos', n, v: vu }, correcta: x, unidad: 'partidos',
      errores: [h('T22', vu === 2 ? una : n * (n - 1), vu === 2 ? 'Esos son los partidos de una sola vuelta.' : 'Así cada partido se cuenta dos veces, una por cada equipo.'), h('T22', n * n, 'Un equipo no juega contra sí mismo.'), h('T20', (n - 1) * vu, 'Esos son los partidos de un solo equipo.'), h('T22', n * (n + 1) / 2 * vu, `Cada equipo tiene ${n - 1} rivales, no ${n}.`)],
      enunciado: [`En un campeonato de fulbito juegan ${n} equipos, todos contra todos${vu === 2 ? ', de ida y vuelta' : ', una sola vez'}.`],
      pregunta: ['¿Cuántos partidos se juegan?'],
      solucion: [[`${n} × ${n - 1} ÷ 2 = ${una} partidos por vuelta${vu === 2 ? `; de ida y vuelta, ${una} × 2 = ${x}` : ''}.`]] });
  }
  function tEmpates(rng) {
    // Con E par entra «la mitad» (T23), menor que la correcta; sin eso, la correcta era la menor en 43 de cada 100
    // (auditoría, 10 dic; lo mismo que la teoría).
    const n = rng.entero(4, 8), G = n * (n - 1) / 2, mx = Math.min(9, G - 1), E = rng.entero(0, 99) < 65 ? 2 * rng.entero(1, Math.floor(mx / 2)) : rng.entero(1, mx), S = 3 * G - E;
    return cerrar(rng, { datos: { tipo: 'empates', n, S }, correcta: E, unidad: 'empates',
      errores: [h('T01', G - E, 'Esos son los partidos que tuvieron ganador.'), h('T23', E % 2 === 0 ? E / 2 : NaN, 'Cada empate quita un solo punto: reparte 2 en vez de 3.'), h('T22', 6 * G - S, `Son ${G} partidos, no ${2 * G}: cada partido es de dos equipos.`), h('T20', G, 'Ese es el total de partidos; no todos se empataron.'), h('T01', ent(S / n), `${S} ÷ ${n} reparte los puntos entre los equipos: eso no cuenta empates.`)],
      enunciado: [`En un campeonato jugaron ${n} equipos, todos contra todos, una sola vez. Al final, los puntos de todos los equipos suman ${S}.`],
      pregunta: ['¿Cuántos partidos terminaron en empate?'],
      solucion: [[`Partidos: ${n} × ${n - 1} ÷ 2 = ${G}. Si todos tuvieran ganador, repartirían 3 × ${G} = ${3 * G} puntos.`], [`Cada empate quita un punto: ${3 * G} − ${S} = ${E}.`]] });
  }
  function tEquipo(rng) {
    const g = rng.entero(1, 7), e = rng.entero(1, 5), pp = rng.entero(0, 4), J = g + e + pp, S = 3 * g + e, nd = g + e;
    return cerrar(rng, { datos: { tipo: 'equipo', J, pp, S }, correcta: g, unidad: 'partidos',
      errores: [h('T01', e, 'Esos son los partidos que empató.'), h('T20', Math.floor(S / 3), `En ${S} puntos caben ${Math.floor(S / 3)} victorias${S % 3 ? ` y sobra${S % 3 === 1 ? ' 1 punto' : 'n 2 puntos'}` : ''}. Pero no todos los puntos vienen de victorias: los empates dan 1.`), h('T20', nd, 'Ahí están juntos los ganados y los empatados.'), h('T20', S - nd, 'Cada victoria aporta 2 de esos puntos de más: falta dividir entre 2.'), h('T01', (S - J) % 2 === 0 ? (S - J) / 2 : NaN, 'Los partidos perdidos no dieron puntos.')],
      enunciado: [`En un campeonato, un equipo jugó ${J} partidos, ${pp === 0 ? 'no perdió ninguno' : `perdió ${pp}`} y sumó ${S} puntos.`],
      pregunta: ['¿Cuántos partidos ganó?'],
      solucion: [[`Ganó o empató ${J} − ${pp} = ${nd} partidos; cada uno dio al menos 1 punto.`], [`Los puntos de más son 2 por victoria: (${S} − ${nd}) ÷ 2 = ${g}.`]] });
  }

  // ---------- Idea 5: la tabla de goles ----------
  // Partidos de un triangular: X–Y (a:b), X–Z (c:d), Y–Z (e:f). Tabla: [GF, GC] de X, Y y Z.
  const tabla = ([a, b, c, d, e, f]) => [[a + c, b + d], [b + e, a + f], [d + f, c + e]];
  const EQ = ['Pumas', 'Vicuñas', 'Cóndores'];
  const gl = k => `${k} ${k === 1 ? 'gol' : 'goles'}`;
  const tablaTxt = t => EQ.map((q, i) => `${q}, ${gl(t[i][0])} a favor y ${t[i][1]} en contra`).join('; ');
  const marc = (rng) => { const g = [0, 1, 2, 3, 4, 5].map(() => rng.entero(0, 4)); return g[4] + g[5] === 0 || g[0] + g[1] === 0 ? null : g; };
  function tCasilla(rng) {
    const g = marc(rng); if (!g) return null;
    const t = tabla(g), gf = t.map(r => r[0]), gc = [t[0][1], t[1][1]], x = t[2][1], S = gf[0] + gf[1] + gf[2];
    return cerrar(rng, { datos: { tipo: 'casilla', gf, gc }, correcta: x, unidad: 'goles',
      errores: [h('T25', gf[2], 'Un equipo no tiene por qué recibir los mismos goles que anota.'), h('T02', gc[0], 'Copiaste los goles en contra de Pumas: nada dice que dos equipos reciban lo mismo.'), h('T02', gc[1], 'Copiaste los goles en contra de Vicuñas: nada dice que dos equipos reciban lo mismo.'), h('T20', S, 'Esa es la suma de todos los goles a favor.'), h('T20', gc[0] + gc[1], 'Esa es la suma de las otras dos casillas de goles en contra.'), h('T21', S + gc[0] + gc[1], 'Las dos columnas deben sumar igual: se resta.')],
      enunciado: [`En la pizarra de un triangular se lee: Pumas, ${gl(gf[0])} a favor y ${gc[0]} en contra; Vicuñas, ${gf[1]} a favor y ${gc[1]} en contra; Cóndores, ${gf[2]} a favor y una casilla borrada.`],
      pregunta: ['¿Cuántos goles en contra tiene Cóndores?'],
      solucion: [[`Los goles a favor suman ${gf[0]} + ${gf[1]} + ${gf[2]} = ${S}; los goles en contra tienen que sumar lo mismo.`], [`${S} − ${gc[0]} − ${gc[1]} = ${x}.`]] });
  }
  function tPartido(rng) {
    const g = marc(rng); if (!g) return null;
    const t = tabla(g), S = t[0][0] + t[1][0] + t[2][0], deX = t[0][0] + t[0][1], x = S - deX;
    return cerrar(rng, { datos: { tipo: 'partido', t }, correcta: x, unidad: 'goles',
      errores: [h('T22', entero(x / 2) ? x / 2 : NaN, `${S} − ${deX} = ${x}; no se divide entre 2: en la columna de goles a favor cada gol está una sola vez.`), h('T09', entero(S / 3) ? S / 3 : NaN, `Repartiste los ${S} goles por igual entre los tres partidos: nada dice que cada partido tenga los mismos goles.`), h('T01', deX, 'Esos son los goles de los dos partidos de Pumas.'), h('T24', S - t[0][0], `También hay que quitar los ${t[0][1]} goles que recibió Pumas.`), h('T24', t[1][0] + t[2][0], 'Ahí están también los goles que le hicieron a Pumas.'), h('T20', S, 'Esos son los goles de los tres partidos.')],
      enunciado: [`La pizarra de un triangular dice: ${tablaTxt(t)}.`],
      pregunta: ['¿Cuántos goles se anotaron, entre los dos equipos, en el partido de Vicuñas contra Cóndores?'],
      solucion: [[`Goles del triangular: ${t[0][0]} + ${t[1][0]} + ${t[2][0]} = ${S}.`], [`Los dos partidos de Pumas tienen ${t[0][0]} + ${t[0][1]} = ${deX} goles: quedan ${S} − ${deX} = ${x}.`]] });
  }
  const resultado = x => { const e = Math.floor(x / 10), f = x % 10; return e === f ? `Empataron ${e} a ${f}` : e > f ? `Vicuñas ganó ${e} a ${f}` : `Cóndores ganó ${f} a ${e}`; };
  function tMarcador(rng) {
    const g = marc(rng); if (!g) return null;
    const [a, b, , d, e, f] = g, t = tabla(g), cod = (p, q) => (p >= 0 && q >= 0 && p <= 9 && q <= 9 ? 10 * p + q : NaN);
    return cerrar(rng, { datos: { tipo: 'marcador', t, a, b }, correcta: cod(e, f) || 0.5, texto: y => (y === 0.5 ? 'Empataron 0 a 0' : resultado(y)),
      errores: [h('T24', cod(t[1][0], t[2][0]), 'Esos son los goles a favor de cada uno en todo el torneo.'), h('T24', cod(e, t[2][0]), `A Cóndores también hay que quitarle lo que le anotó a Pumas${d === 0 ? '' : ''}.`), h('T25', cod(f, e), 'Los goles están cambiados de equipo.'), h('T25', cod(Math.abs(t[1][0] - a), Math.abs(t[1][1] - b)), 'A los goles a favor se les quitan los que anotó, no los que recibió.'), h('T01', cod(t[1][1], t[1][0]), 'La fila de Vicuñas no es un marcador: son goles de dos partidos.')],
      enunciado: [`La pizarra de un triangular dice: ${tablaTxt(t)}. Pumas y Vicuñas quedaron ${a} a ${b}, en ese orden.`],
      pregunta: ['¿Cómo terminó el partido de Vicuñas contra Cóndores?'],
      solucion: [[`Vicuñas anotó ${t[1][0]} − ${b} = ${e} y recibió ${t[1][1]} − ${a} = ${f} en ese partido.`]] });
  }

  // ---------- Idea 6: suficiencia ----------
  const CAT = ['El dato I alcanza solo; el II, no', 'El dato II alcanza solo; el I, no', 'Hacen falta los dos datos juntos', 'Cada dato alcanza por separado', 'Ni con los dos datos juntos alcanza'];
  const cumple = d => (x, y) => (d.k === 'suma' ? x + y === d.n : d.k === 'lin' ? 2 * x + 4 * y === d.n : d.k === 'dif' ? x - y === d.n : d.k === 'val' ? y === d.n : 2 * x + 2 * y === d.n);
  const datoTxt = d => (d.k === 'suma' ? `en total son ${d.n} animales` : d.k === 'lin' ? `entre todos suman ${d.n} patas` : d.k === 'dif' ? `hay ${d.n} gallinas más que cuyes` : d.k === 'val' ? `hay ${d.n} cuyes` : `si las dos cantidades se duplicaran, en total serían ${d.n} animales`);
  const PREG = { x: (x, y) => x, y: (x, y) => y, suma: (x, y) => x + y, dif: (x, y) => x - y };
  const pregTxt = q => (q === 'x' ? '¿Cuántas gallinas hay?' : q === 'y' ? '¿Cuántos cuyes hay?' : q === 'suma' ? '¿Cuántos animales hay en total?' : '¿Cuántas gallinas más que cuyes hay?');
  function respuestas(q, ds) {
    const r = new Set();
    for (let x = 1; x <= 60; x++) for (let y = 1; y <= 60; y++) if (ds.every(d => cumple(d)(x, y))) r.add(PREG[q](x, y));
    return r.size;
  }
  function categoria(q, d1, d2) {
    const a = respuestas(q, [d1]) === 1, b = respuestas(q, [d2]) === 1, j = respuestas(q, [d1, d2]);
    return j === 0 ? 0 : a && b ? 4 : a ? 1 : b ? 2 : j === 1 ? 3 : 5;
  }
  const ACEPTA_SUF = { dos: [1, 1, 0.25, 1, 1], combinada: [1, 1, 0.45, 1, 1], redundante: [0.12, 0.15, 0.07, 1, 0.8] };
  function tSuf(tipo) {
    return rng => {
      const y = rng.entero(2, 9), x = y + rng.entero(2, 8), todos = [{ k: 'suma', n: x + y }, { k: 'lin', n: 2 * x + 4 * y }, { k: 'dif', n: x - y }, { k: 'val', n: y }, { k: 'dbl', n: 2 * x + 2 * y }];
      const q = tipo === 'dos' ? rng.elegir(['x', 'y', 'y']) : rng.elegir(tipo === 'combinada' ? ['suma', 'dif'] : ['x', 'suma']);
      const d1 = rng.elegir(todos), d2 = rng.elegir(todos);
      if (d1.k === d2.k) return null;
      const red = [d1.k, d2.k].includes('dbl');
      if ((tipo === 'redundante') !== red) return null;
      const cat = categoria(q, d1, d2);
      if (!cat) return null;
      // Reparto de la correcta (10 dic): sin esto, «Hacen falta los dos datos juntos» era la respuesta en la mitad de los
      // casos. Se acepta cada categoría con una probabilidad que empareja las de cada tipo; las de «cada dato alcanza» y
      // «ni juntos» solo salen con un dato redundante, por eso ese tipo las favorece.
      if (rng.sig() >= ACEPTA_SUF[tipo][cat - 1]) return null;
      const porque = [respuestas(q, [d1]) === 1 ? 'I alcanza solo' : 'I solo deja varias respuestas', respuestas(q, [d2]) === 1 ? 'II alcanza solo' : 'II solo deja varias respuestas', respuestas(q, [d1, d2]) === 1 ? 'juntos dejan una sola respuesta' : 'ni juntos dejan una sola respuesta'];
      const exp = `Al probar con casos: ${porque[0]}; ${porque[1]}; ${porque[2]}.`;
      return cerrar(rng, { datos: { tipo, q, d1, d2 }, correcta: cat, texto: k => CAT[k - 1],
        errores: [1, 2, 3, 4, 5].filter(k => k !== cat).map(k => h(['T16', 'T16', 'T16', 'T14', 'T13'][k - 1], k, exp)),
        enunciado: [`En un corral hay gallinas y cuyes. Se pregunta: ${pregTxt(q)} Dato I: ${datoTxt(d1)}. Dato II: ${datoTxt(d2)}.`],
        pregunta: ['¿Qué datos alcanzan para responder?'],
        solucion: [[`Se prueba cada dato solo, con casos (gallinas y cuyes), y después los dos juntos: ${porque[0]}; ${porque[1]}; ${porque[2]}.`]] });
    };
  }

  const CONSTR = {
    fila: tFila, general: tGeneral, cruce: tCruce, sector: tSector, veces: tVeces, secdif: tSecDif,
    parte: tParte, juntar: tJuntar, deellos: tDeEllos, partidos: tPartidos, empates: tEmpates, equipo: tEquipo,
    casilla: tCasilla, partido: tPartido, marcador: tMarcador, dos: tSuf('dos'), combinada: tSuf('combinada'), redundante: tSuf('redundante'),
  };
  const TIPOS_POR_IDEA = {
    'doble-entrada': ['fila', 'general', 'cruce'],
    'barras-y-sectores': ['sector', 'veces', 'secdif'],
    'porcentaje-y-base': ['parte', 'juntar', 'deellos'],
    'partidos-y-puntos': ['partidos', 'empates', 'equipo'],
    'tabla-de-goles': ['casilla', 'partido', 'marcador'],
    suficiencia: ['dos', 'combinada', 'redundante'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  const ORDEN = [0, 1, 2].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
    for (let intento = 0; intento < 3000; intento++) {
      const p = CONSTR[tipo](rng);
      if (p && p.alternativas.length >= 4 && Number.isInteger(p.respuesta.valor * 100)) {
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
      case 'fila': return d.T - d.a;
      case 'general': return d.G - d.R1 - d.c;
      case 'cruce': return d.M - (d.L - d.h);
      case 'sector': return d.T * d.g / 360;
      case 'veces': return d.a / d.b;
      case 'secdif': return d.por * (360 - d.gs[0] - d.gs[1] - d.gs[2]);
      case 'parte': return d.T * d.p / 100;
      case 'juntar': return (d.n1 * d.p1 + d.n2 * d.p2) / (d.n1 + d.n2);
      case 'deellos': return d.N * d.p * d.q / 10000;
      case 'partidos': return d.n * (d.n - 1) / 2 * d.v;
      case 'empates': return 3 * d.n * (d.n - 1) / 2 - d.S;
      case 'equipo': return (d.S - (d.J - d.pp)) / 2;
      case 'casilla': return d.gf[0] + d.gf[1] + d.gf[2] - d.gc[0] - d.gc[1];
      case 'partido': return d.t[1][0] + d.t[2][0] - d.t[0][1];
      case 'marcador': return 10 * (d.t[1][0] - d.b) + (d.t[1][1] - d.a);
      case 'dos': case 'combinada': case 'redundante': return categoria(d.q, d.d1, d.d2);
    }
    return null;
  }

  const calc = { resolver, resultado, CAT };
  return { id: ID, titulo: 'Tablas, gráficos y suficiencia: casillas, sectores, porcentajes, torneos, goles y datos que alcanzan', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
