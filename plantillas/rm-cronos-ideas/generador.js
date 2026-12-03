/*
 * Generador: relojes y calendarios, una práctica por idea (unidad razonamiento-matematico.cronometria-y-calendarios,
 * etapa 14; propuesta: docs/etapa14/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-cronos-ideas']) y en Node. Los tipos sueltos de examen (dos relojes,
 * atraso creciente, mentirosos, máximo de días de una clase) siguen en plantillas/rm-relojes.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   que-hora-es        veces { k } (P = k·F en el día) · jornada { a, b, k } (P = k·F en un turno) · exceso { d } (P = F + d)
 *   angulo-agujas      menor { h, m } · mayor { h, m } · despues { h, m, dh, dm } (el ángulo menor un rato después)
 *   hora-por-angulo    juntas { h } · opuestas { h } · angulo { h, th, vez } (θ por primera o segunda vez)
 *   adelantos          marca { h0, t, g, signo } · real { h0, t, g } · vuelve { g, porDia, signo }
 *   dia-de-la-semana   salto { ini, n, hace } · fecha { ini, d1, m1, d2, m2 } · mes31 { ini }
 *   bisiestos          un { y, m, d } · varios { y, m, d, n } · cuantos { a, b } (años bisiestos de a a b)
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 *
 * Respuestas: horas del día en minutos desde las 0:00 (texto «h:mm»); ángulos en grados; la hora por un ángulo en
 * minutos después de la hora en punto (texto «h h m k/11 min»); días de la semana con 1 = lunes … 7 = domingo; años y
 * días como número.
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (docs/investigacion/etapa14/razonamiento-matematico.cronometria-y-calendarios.md, todos hipótesis salvo los
 * que la investigación marca): R-E06 horario quieto · R-E08 la aguja lenta inmóvil · R-E10 la diferencia directa como
 * ángulo menor · R-E11 opuestas por superpuestas · R-E13 lo que marca el reloj por la hora real · R-E14 el sentido del
 * adelanto al revés · R-E16 datos que no intervienen (repartir 24 h en un turno, el mediodía) · R-E17 contar el día de
 * partida · R-E18 descartar los días que sobran · R-E19 avanzar en vez de retroceder (o al revés) · R-E20 todo año
 * divisible entre 4 es bisiesto · R-E21 meses de 30 días · RMP1 partes y cortes (k veces por k partes). Nuevos de esta
 * etapa (hipótesis, sin ficha en la investigación): R-E23 sumar las velocidades de las agujas en vez de restarlas · R-E24
 * contar un 29 de febrero que no cae entre las dos fechas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-cronos-ideas';
  const UNIDAD = 'razonamiento-matematico.cronometria-y-calendarios';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: null });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const v = P.v;
  const mod = (a, n) => ((a % n) + n) % n;

  // ---------- Textos ----------
  const hhmm = min => { const x = mod(Math.round(min), 1440); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
  const grados = x => `${P.formatear(x, entero(x) ? 0 : 1)}°`;
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const dia = k => DIAS[mod(k - 1, 7)];   // 1 = lunes
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const LARGO = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const pl = (n, uno, varios) => `${P.formatear(n, 0)} ${n === 1 ? uno : varios}`;
  const lasH = x => (x === 1 ? 'la 1' : `las ${x}`);
  // La hora por un ángulo: minutos con fracción de 11 (o de 13, en el error de sumar las velocidades; de 2 o 3, con el
  // horario quieto, que da los grados entre 6).
  const horaAng = (hh, x) => {
    const den = [11, 13, 2, 3].find(q => entero(x * q)) || 11, k = Math.round(x * den), e = Math.floor(k / den), r = k % den;
    return `${hh} h ${e}${r ? ` ${r}/${den}` : ''} min`;
  };
  const VECES = k => ({ 2: 'el doble de', 3: 'el triple de', 4: 'el cuádruple de', 5: 'el quíntuple de' }[k] || `${k} veces`);
  // Días de la semana con el calendario gregoriano (Date en UTC): 1 = lunes … 7 = domingo.
  const dow = (y, m, d) => mod(new Date(Date.UTC(y, m, d)).getUTCDay() - 1, 7) + 1;
  const bis = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const diasEntre = (y1, m1, d1, y2, m2, d2) => Math.round((Date.UTC(y2, m2, d2) - Date.UTC(y1, m1, d1)) / 864e5);

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    let1: 'P: horas que pasaron desde el inicio; F: horas que faltan hasta el final.',
    dia: 'Un día: de 0:00 a 24:00, 24 horas.',
    let2: 'H: la hora; M: los minutos; θ: el ángulo menor entre las agujas.',
    menor: 'Ángulo menor: el que no pasa de 180°; el mayor es 360° menos el menor.',
    gira: 'En un minuto, el minutero gira 6° y el horario, 0,5°.',
    hora: 'Entre dos números vecinos de la esfera hay 30°.',
    let4: 'g: minutos que adelanta (o atrasa) por cada hora real; t: horas reales.',
    vuelta: 'La esfera del reloj da una vuelta en 12 h, 720 min.',
    dia4: '1 día = 24 h; 1 h = 60 min.',
    sem: 'Una semana: 7 días.',
    meses: 'Enero, marzo, mayo, julio, agosto, octubre y diciembre tienen 31 días; abril, junio, setiembre y noviembre, 30.',
    regla: 'Bisiesto: divisible entre 4; los terminados en 00, solo si son divisibles entre 400.',
    a365: '365 = 7 × 52 + 1;  366 = 7 × 52 + 2.',
  };
  const DATOS = {
    veces: [D.let1, D.dia], jornada: [D.let1], exceso: [D.let1, D.dia],
    menor: [D.let2, D.hora, D.gira], mayor: [D.let2, D.hora, D.gira, D.menor], despues: [D.let2, D.hora, D.gira],
    juntas: [D.gira, D.hora], opuestas: [D.gira, D.hora], angulo: [D.gira, D.hora],
    marca: [D.let4], real: [D.let4], vuelve: [D.vuelta, D.dia4],
    salto: [D.sem], fecha: [D.sem, D.meses], mes31: [D.sem],
    un: [D.regla, D.a365], varios: [D.regla, D.a365], cuantos: [D.regla],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const alternativas = P.armar({ correcta: o.correcta, errores: o.errores.filter(e => e && Number.isFinite(e.valor) && e.valor > 0), rng, texto: o.texto });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', o.texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: lo que pasó y lo que falta ----------
  function tVeces(rng) {
    const k = rng.elegir([2, 3, 5, 7, 11]), F = 24 / (k + 1), Pq = 24 - F;
    return cerrar(rng, { datos: { tipo: 'veces', k }, correcta: Pq * 60, texto: hhmm,
      errores: [h('R-E19', F * 60, 'Ahí lo que falta es varias veces lo que pasó: se cambiaron los papeles.'),
        h('RMP1', entero(24 / k) ? (24 - 24 / k) * 60 : NaN, `Partiste el día en ${k} partes; si uno es ${k} veces el otro, son ${k + 1} partes.`),
        h('R-E16', 12 * 60, 'A las 12:00 lo que pasó y lo que falta son iguales.'),
        h('R-E16', (24 + k) / 2 * 60, `Ahí lo que pasó tiene ${k} horas más que lo que falta, no ${k} veces lo que falta.`)],
      enunciado: [`En este momento del día, las horas que pasaron son ${VECES(k)} las que faltan para terminar el día.`],
      pregunta: ['¿Qué hora es?'],
      solucion: [[`Lo que pasó y lo que falta suman 24 h: son ${k} + 1 = ${k + 1} partes iguales de ${F} h.`], [`Pasaron ${k} × ${F} = ${Pq} h.`]] });
  }
  const TURNOS = [['El turno de la panadería', 'para terminar'], ['La atención del mercado', 'para cerrar'], ['La jornada de la feria escolar', 'para terminar']];
  function tJornada(rng) {
    const k = rng.elegir([2, 3, 5]), F = rng.entero(1, 3), J = (k + 1) * F, a = rng.entero(6, 10), b = a + J;
    if (b > 22) return null;
    const [nom, fin] = rng.elegir(TURNOS), Pq = k * F;
    return cerrar(rng, { datos: { tipo: 'jornada', a, b, k }, correcta: (a + Pq) * 60, texto: hhmm,
      errores: [h('R-E17', Pq * 60, `Pasaron ${Pq} horas desde el inicio, pero la hora se cuenta desde las ${a}:00.`),
        h('R-E19', (a + F) * 60, 'Ahí faltan las horas que pasaron: se cambiaron los papeles.'),
        h('R-E16', entero(24 * k / (k + 1)) ? 24 * k / (k + 1) * 60 : NaN, `Repartiste las 24 horas del día, pero lo que pasó y lo que falta se reparten ${J} horas, de ${a}:00 a ${b}:00.`),
        h('R-E16', (a + (J + k) / 2) * 60, `Leíste «${VECES(k).replace(/ de$/, "")}» como «${k} horas más»: así lo que pasó excede en ${k} a lo que falta.`)],
      enunciado: [`${nom} va de las ${a}:00 a las ${b}:00. Desde que empezó, las horas que pasaron son ${VECES(k)} las que faltan ${fin}.`],
      pregunta: ['¿Qué hora es?'],
      solucion: [[`Dura ${b} − ${a} = ${J} h: son ${k + 1} partes de ${F} h, y pasaron ${k} × ${F} = ${Pq} h.`], [`${a}:00 + ${Pq} h.`]] });
  }
  function tExceso(rng) {
    const d = rng.elegir([2, 4, 6, 8, 10, 12, 14]), F = (24 - d) / 2, Pq = F + d;
    return cerrar(rng, { datos: { tipo: 'exceso', d }, correcta: Pq * 60, texto: hhmm,
      errores: [h('R-E19', F * 60, 'Ahí lo que falta excede a lo que pasó: al revés.'),
        h('R-E16', (24 - d) * 60, `Ahí faltan ${d} horas; ${d} es la diferencia, no lo que falta.`),
        h('R-E16', (12 + d) * 60, `Así lo que pasó excede en ${2 * d} a lo que falta, no en ${d}.`)],
      enunciado: [`En este momento del día, las horas que pasaron exceden en ${d} a las que faltan para terminar el día.`],
      pregunta: ['¿Qué hora es?'],
      solucion: [[`Sin las ${d} h de más, quedan dos partes iguales: F = (24 − ${d}) ÷ 2 = ${F} h.`], [`P = ${F} + ${d} = ${Pq} h.`]] });
  }

  // ---------- Idea 2: el ángulo entre las agujas ----------
  const angMenor = (hh, m) => { const d = Math.abs(30 * (hh % 12) - 5.5 * m); return Math.min(d, 360 - d); };
  function tMenor(rng, mayor) {
    const hh = rng.entero(1, 12), m = rng.entero(1, 11) * 5 - rng.entero(0, 1);
    const a = angMenor(hh, m), x = mayor ? 360 - a : a, quieto = Math.min(Math.abs(30 * (hh % 12) - 6 * m), 360 - Math.abs(30 * (hh % 12) - 6 * m));
    if (a < 5 || a > 175) return null;
    const directo = Math.abs(30 * (hh % 12) - 5.5 * m);
    return cerrar(rng, { datos: { tipo: mayor ? 'mayor' : 'menor', h: hh, m }, correcta: x, texto: grados,
      errores: [h('R-E06', mayor ? 360 - quieto : quieto, `El horario no se queda en el ${hh}: en ${m} minutos avanza ${P.formatear(m / 2, 1)}°.`),
        h('R-E10', mayor ? a : 360 - a, mayor ? 'Ese es el ángulo menor; piden el mayor.' : 'Ese es el ángulo mayor; piden el que no pasa de 180°.'),
        h('R-E10', directo !== a ? directo : NaN, 'Esa es la diferencia directa; el ángulo menor no pasa de 180°.'),
        h('R-E06', mayor ? 360 - Math.abs(a - 30) : Math.abs(a - 30) || NaN, 'Contaste un número de la esfera de más o de menos.')],
      enunciado: [`El reloj de la sala marca las ${hh}:${String(m).padStart(2, '0')}.`],
      pregunta: [`¿Qué ángulo ${mayor ? 'mayor' : 'menor'} forman sus agujas?`],
      solucion: [[`Minutero: 6 × ${m} = ${6 * m}°; horario: 30 × ${hh % 12} + 0,5 × ${m} = ${P.formatear(30 * (hh % 12) + m / 2, 1)}°.`],
        [`Diferencia: ${grados(Math.abs(30 * (hh % 12) + m / 2 - 6 * m))}${mayor ? `; el mayor es 360° − ${grados(a)}` : ''}.`]] });
  }
  function tDespues(rng) {
    const hh = rng.entero(1, 12), m0 = rng.entero(0, 11) * 5, dh = rng.entero(0, 3), dm = rng.entero(1, 11) * 5;
    const tot = mod(hh * 60 + m0 + dh * 60 + dm, 720), H2 = Math.floor(tot / 60) || 12, M2 = tot % 60, a = angMenor(H2, M2);
    if (a < 5 || a > 175) return null;
    const quieto = Math.min(Math.abs(30 * (hh % 12) - 6 * M2), 360 - Math.abs(30 * (hh % 12) - 6 * M2));
    return cerrar(rng, { datos: { tipo: 'despues', h: hh, m: m0, dh, dm }, correcta: a, texto: grados,
      errores: [h('R-E10', 360 - a, 'Ese es el ángulo mayor.'), h('R-E06', Math.min(Math.abs(30 * (H2 % 12) - 6 * M2), 360 - Math.abs(30 * (H2 % 12) - 6 * M2)), 'El horario no se queda sobre el número: avanza 0,5° por minuto.'),
        h('R-E13', angMenor(hh, m0), 'Ese es el ángulo de la hora de partida; se pide el de después.'), h('R-E08', quieto !== a ? quieto : NaN, 'El horario también se movió desde la hora de partida.')],
      enunciado: [`Un reloj de pared marca las ${hh}:${String(m0).padStart(2, '0')}.`],
      pregunta: [`¿Qué ángulo menor formarán sus agujas dentro de ${dh ? `${dh} h ` : ''}${dm} min?`],
      solucion: [[`La hora será ${H2}:${String(M2).padStart(2, '0')}.`], [`|30 × ${H2 % 12} − 5,5 × ${M2}| = ${grados(Math.abs(30 * (H2 % 12) - 5.5 * M2))}${Math.abs(30 * (H2 % 12) - 5.5 * M2) > 180 ? `; el menor: ${grados(a)}` : ''}.`]] });
  }

  // ---------- Idea 3: la hora que pide un ángulo ----------
  // Entre las H y las H + 1, θ = |30H − 5,5M|: M = 2(30H ± θ)/11, en minutos.
  const sols = (hh, th) => [2 * (30 * (hh % 12) - th) / 11, 2 * (30 * (hh % 12) + th) / 11].filter(x => x >= 0 && x < 60).filter((x, i, l) => l.findIndex(y => Math.abs(y - x) < 1e-9) === i).sort((a, b) => a - b);
  function tJuntas(rng, opuestas) {
    const hh = rng.entero(1, 11), th = opuestas ? 180 : 0, s = sols(hh, th);
    if (s.length !== 1 || (opuestas && hh === 6)) return null;
    const M = s[0], txt = x => horaAng(hh, x);
    return cerrar(rng, { datos: { tipo: opuestas ? 'opuestas' : 'juntas', h: hh }, correcta: M, texto: txt,
      errores: [h('R-E06', mod(5 * hh + (opuestas ? 30 : 0), 60) || NaN, 'Así el horario se queda quieto sobre su número; también avanza.'),
        h('R-E11', sols(hh, opuestas ? 0 : 180)[0], opuestas ? 'Esa es la hora en que se juntan; opuestas es a 180°.' : 'Esa es la hora en que quedan opuestas; juntas es a 0°.'),
        h('R-E08', (M * 11 / 2) / 6 < 60 ? (M * 11 / 2) / 6 : NaN, 'El minutero gana 5,5° por minuto, no 6°: el horario también camina.'),
        h('R-E23', (M * 11 / 2) / 6.5, 'Sumaste las velocidades, pero las dos agujas giran en el mismo sentido: el minutero gana 6 − 0,5 = 5,5° por minuto.')],
      enunciado: [`Entre ${lasH(hh)} y ${lasH(hh + 1)}, las agujas de un reloj ${opuestas ? 'quedan opuestas, en línea recta' : 'se juntan'}.`],
      pregunta: ['¿A qué hora ocurre?'],
      solucion: [[`El minutero gana 5,5° por minuto. A ${lasH(hh)} en punto, el horario le lleva ${30 * hh}°${opuestas ? '; para quedar opuestas, la separación debe ser 180°' : ''}.`],
        [`5,5M = ${opuestas ? `${30 * hh} ${30 * hh >= 180 ? '−' : '+'} 180 = ${P.formatear(M * 5.5, 0)}` : 30 * hh}, M = ${P.formatear(M * 5.5, 0)} ÷ 5,5 min.`]] });
  }
  function tAngulo(rng) {
    const hh = rng.entero(1, 11), th = rng.elegir([30, 40, 60, 90, 100, 120]), s = sols(hh, th);
    if (s.length !== 2) return null;
    const vez = rng.entero(1, 2), M = s[vez - 1], txt = x => horaAng(hh, x);
    return cerrar(rng, { datos: { tipo: 'angulo', h: hh, th, vez }, correcta: M, texto: txt,
      errores: [h('R-E10', s[2 - vez], vez === 1 ? 'Esa es la segunda vez; se pide la primera.' : 'Esa es la primera vez; se pide la segunda.'),
        h('R-E08', (30 * hh + (vez === 1 ? -th : th)) / 6 > 0 && (30 * hh + (vez === 1 ? -th : th)) / 6 < 60 ? (30 * hh + (vez === 1 ? -th : th)) / 6 : NaN, 'Así el horario se queda quieto: el minutero gana 5,5° por minuto, no 6°.'),
        h('R-E06', 2 * (30 * hh) / 11, 'Esa es la hora en que se juntan.')],
      enunciado: [`Entre ${lasH(hh)} y ${lasH(hh + 1)}, las agujas forman un ángulo de ${th}° dos veces.`],
      pregunta: [`¿A qué hora lo forman por ${vez === 1 ? 'primera' : 'segunda'} vez?`],
      solucion: [[`θ = |30H − 5,5M|: 5,5M = ${30 * hh} ${vez === 1 ? '−' : '+'} ${th}.`], [`M = 2(${30 * hh} ${vez === 1 ? '−' : '+'} ${th})/11 min.`]] });
  }

  // ---------- Idea 4: adelantos y atrasos ----------
  const verbo = s => (s > 0 ? 'adelanta' : 'atrasa');
  function tMarca(rng) {
    const h0 = rng.entero(5, 9), t = rng.entero(3, 12), g = rng.entero(1, 6), s = rng.moneda() ? 1 : -1, A = g * t, real = (h0 + t) * 60;
    if (h0 + t > 22) return null;
    return cerrar(rng, { datos: { tipo: 'marca', h0, t, g, signo: s }, correcta: real + s * A, texto: hhmm,
      errores: [h('R-E14', real - s * A, `El reloj ${verbo(s)}: marca ${s > 0 ? 'más' : 'menos'} que la hora real.`),
        h('R-E13', real, 'Esa es la hora real; el reloj ya se desfasó.'),
        h('R-E13', real + s * g, `Ese es el desfase de una sola hora; pasaron ${t}.`)],
      enunciado: [`Un reloj se puso en hora a las ${h0}:00 y ${verbo(s)} ${pl(g, 'minuto', 'minutos')} por cada hora real.`],
      pregunta: [`¿Qué hora marca cuando la hora real es ${h0 + t}:00?`],
      solucion: [[`Pasaron ${t} h reales: ${g} × ${t} = ${A} min de ${s > 0 ? 'adelanto' : 'atraso'}.`], [`${h0 + t}:00 ${s > 0 ? '+' : '−'} ${A} min.`]] });
  }
  function tReal(rng) {
    const [g, t] = rng.elegir([[6, 10], [5, 12], [2, 15], [6, 5], [4, 15], [3, 10], [4, 12], [3, 8], [10, 6]]), h0 = rng.entero(5, 8), A = g * t, real = (h0 + t) * 60, marca = real + A;
    if (marca >= 1440) return null;
    return cerrar(rng, { datos: { tipo: 'real', h0, t, g }, correcta: real, texto: hhmm,
      errores: [h('R-E13', marca, 'Esa es la hora que marca el reloj, no la real.'),
        h('R-E14', marca + A, 'Sumaste el adelanto: la hora real va detrás del reloj que adelanta.'),
        h('R-E13', marca - g * (marca / 60 - h0), 'Contaste el adelanto con las horas que marca el reloj; va por hora real.')],
      enunciado: [`Un reloj se puso en hora a las ${h0}:00 y adelanta ${pl(g, 'minuto', 'minutos')} por cada hora real. Ahora marca las ${hhmm(marca)}.`],
      pregunta: ['¿Qué hora real es?'],
      solucion: [[`Por hora real, el reloj avanza 60 + ${g} = ${60 + g} min; marcó ${t * 60 + A} min desde las ${h0}:00.`], [`${t * 60 + A} ÷ ${60 + g} = ${t} h reales: ${h0}:00 + ${t} h.`]] });
  }
  function tVuelve(rng) {
    const porDia = rng.moneda(), g = porDia ? rng.elegir([8, 9, 10, 12, 15, 16, 18, 20, 24, 30, 36, 40, 45]) : rng.elegir([1, 2, 3, 5, 6, 10, 15]), s = rng.moneda() ? 1 : -1;
    const gd = porDia ? g : 24 * g, n = 720 / gd;
    if (!entero(n)) return null;
    return cerrar(rng, { datos: { tipo: 'vuelve', g, porDia, signo: s }, correcta: n, texto: x => pl(x, 'día', 'días'), unidad: 'días',
      errores: [h('R-E13', 1440 / gd, 'Esperaste 24 h de desfase; la esfera da la vuelta en 12 h.'),
        h('R-E13', porDia ? NaN : 720 / g, 'Esas son horas, no días.'),
        h('R-E13', 60 / gd, 'Con una hora de desfase el reloj aún marca mal; hacen falta 12 h.'),
        h('R-E16', 360 / gd, 'Con 6 h de desfase el reloj aún marca mal; hacen falta 12 h.')].filter(e => entero(e.valor)),
      enunciado: [`Un reloj de agujas ${verbo(s)} ${pl(g, 'minuto', 'minutos')} por ${porDia ? 'día' : 'hora'}. Hoy se puso en hora.`],
      pregunta: ['¿Dentro de cuántos días volverá a marcar la hora correcta?'],
      solucion: [[`Por día se ${s > 0 ? 'adelanta' : 'atrasa'} ${gd} min. Marca bien otra vez cuando el desfase es 720 min.`], [`720 ÷ ${gd} = ${n}.`]] });
  }

  // ---------- Idea 5: el día de la semana ----------
  function tSalto(rng) {
    const ini = rng.entero(1, 7), n = rng.entero(15, 400), hace = rng.entero(0, 3) === 0, r = n % 7;
    if (r === 0) return null;
    const fin = hace ? ini - r : ini + r;
    return cerrar(rng, { datos: { tipo: 'salto', ini, n, hace }, correcta: mod(fin - 1, 7) + 1, texto: dia,
      errores: [h('R-E19', mod((hace ? ini + r : ini - r) - 1, 7) + 1, hace ? 'Se pregunta por el pasado: se retrocede.' : 'Se pregunta por el futuro: se avanza.'),
        h('R-E17', mod((hace ? fin + 1 : fin - 1) - 1, 7) + 1, 'Contaste hoy como el primer día que pasa; el primer día es mañana.'),
        h('R-E18', ini, 'Las semanas completas no cambian el día, pero los días que sobran sí.')],
      enunciado: [`Hoy es ${dia(ini)}.`],
      pregunta: [hace ? `¿Qué día de la semana fue hace ${n} días?` : `¿Qué día de la semana será dentro de ${n} días?`],
      solucion: [[`${n} = 7 × ${Math.floor(n / 7)} + ${r}: sobran ${pl(r, 'día', 'días')}.`], [`${dia(ini)} ${hace ? '−' : '+'} ${r}.`]] });
  }
  function tFecha(rng) {
    const m1 = rng.entero(2, 9), m2 = rng.entero(m1, Math.min(11, m1 + 3)), d1 = rng.entero(1, LARGO[m1]), d2 = rng.entero(1, LARGO[m2]), ini = rng.entero(1, 7);
    if (m2 === m1 && d2 <= d1 + 6) return null;
    const D = diasEntre(2025, m1, d1, 2025, m2, d2);
    if (D % 7 === 0) return null;
    const m30 = (m2 - m1) * 30 + d2 - d1;
    return cerrar(rng, { datos: { tipo: 'fecha', ini, d1, m1, d2, m2 }, correcta: mod(ini + D - 1, 7) + 1, texto: dia,
      errores: [h('R-E21', mod(ini + m30 - 1, 7) + 1, 'Contaste todos los meses de 30 días.'),
        h('R-E17', mod(ini + D, 7) + 1, 'Contaste el día de partida como uno que pasa.'),
        h('R-E19', mod(ini - D - 1, 7) + 1, 'La segunda fecha es posterior: se avanza.')],
      enunciado: [`En cierto año, el ${d1} de ${MESES[m1]} fue ${dia(ini)}.`],
      pregunta: [`¿Qué día de la semana fue el ${d2} de ${MESES[m2]} de ese mismo año?`],
      solucion: [[`Del ${d1} de ${MESES[m1]} al ${d2} de ${MESES[m2]} pasan ${D} días.`], [`${D} = 7 × ${Math.floor(D / 7)} + ${D % 7}: ${dia(ini)} + ${D % 7}.`]] });
  }
  function tMes31(rng) {
    const ini = rng.entero(1, 7);
    return cerrar(rng, { datos: { tipo: 'mes31', ini }, correcta: ini, texto: dia,
      errores: [h('R-E17', mod(ini, 7) + 1, 'Ese es el segundo de los días repetidos.'), h('R-E18', mod(ini + 1, 7) + 1, 'Ese es el último de los días repetidos; el 1 es el primero.'),
        h('R-E19', mod(ini - 2, 7) + 1, 'Ese día sale solo cuatro veces.')],
      enunciado: [`Un mes de 31 días tiene cinco ${DIAS[ini - 1].replace(/([oa])$/, '$1s')}, cinco ${DIAS[ini % 7].replace(/([oa])$/, '$1s')} y cinco ${DIAS[(ini + 1) % 7].replace(/([oa])$/, '$1s')}.`],
      pregunta: ['¿Qué día de la semana es el 1 de ese mes?'],
      solucion: [['31 = 7 × 4 + 3: los tres primeros días del mes salen cinco veces.'], [`Esos tres días van seguidos desde el 1: empieza ${dia(ini)}.`]] });
  }

  // ---------- Idea 6: años normales y bisiestos ----------
  const FECHAS = [[0, 10], [1, 14], [2, 21], [4, 1], [6, 28], [9, 31], [11, 8], [0, 25], [3, 23], [7, 30]];
  const cae = (y, m) => (y < 2026 || (y === 2026 && m < 11) ? 'cayó' : 'cae');
  function tUn(rng, varios) {
    const [m, d] = rng.elegir(FECHAS), n = varios ? rng.entero(3, 9) : 1;
    const y = varios ? rng.entero(2020, 2040) : rng.elegir([rng.entero(2022, 2060), rng.elegir([2099, 2199, 1899, 1999]) + (m <= 1 ? 1 : 0)]);
    const Dd = diasEntre(y, m, d, y + n, m, d), saltos = Dd - 364 * n, ini = dow(y, m, d), fin = dow(y + n, m, d);
    if (mod(ini + saltos - 1, 7) + 1 !== fin) throw new Error('tUn');
    const todos = Array.from({ length: n + 1 }, (_, k) => y + k).filter(y2 => y2 % 4 === 0).length;
    return cerrar(rng, { datos: { tipo: varios ? 'varios' : 'un', y, m, d, n }, correcta: fin, texto: dia,
      errores: [h('R-E20', mod(ini + n - 1, 7) + 1 === fin ? mod(ini + n, 7) + 1 : mod(ini + n - 1, 7) + 1, varios ? 'Cada tramo que pasa por un 29 de febrero avanza un día más.' : 'Revisa si entre las dos fechas hay un 29 de febrero.'),
        h('R-E24', mod(ini + n + todos - 1, 7) + 1, 'Solo cuenta un 29 de febrero que cae entre las dos fechas.'),
        h('R-E18', ini, 'Un año no es un número entero de semanas: sobran días.'),
        h('R-E19', mod(ini - saltos - 1, 7) + 1, 'Se va hacia adelante en el tiempo: se avanza.')],
      enunciado: [`El ${d} de ${MESES[m]} de ${y} ${cae(y, m)} ${dia(ini)}.`],
      pregunta: [`¿Qué día de la semana ${cae(y + n, m)} el ${d} de ${MESES[m]} de ${y + n}?`],
      solucion: [[`Pasan ${Dd} días: ${pl(n, 'año', 'años')} y ${saltos === n ? 'ningún 29 de febrero' : saltos - n === 1 ? 'un 29 de febrero' : `${saltos - n} veces el 29 de febrero`} en medio.`], [`${Dd} = 7 × ${Math.floor(Dd / 7)} + ${Dd % 7}: ${dia(ini)} + ${Dd % 7}.`]] });
  }
  function tCuantos(rng) {
    const a = rng.elegir([1890, 1895, 1990, 1995, 2001, 2010, 2081, 2090, 2190, 2290, 2385, 2390]), b = a + rng.entero(15, 30);
    const n = Array.from({ length: b - a + 1 }, (_, k) => a + k).filter(bis).length, todos = Array.from({ length: b - a + 1 }, (_, k) => a + k).filter(y => y % 4 === 0).length;
    return cerrar(rng, { datos: { tipo: 'cuantos', a, b }, correcta: n, texto: x => pl(x, 'año', 'años'),
      errores: [h('R-E20', todos !== n ? todos : NaN, 'Un año terminado en 00 solo es bisiesto si se divide entre 400.'),
        h('R-E20', todos === n && Array.from({ length: b - a + 1 }, (_, k) => a + k).some(y => y % 100 === 0) ? n - 1 : NaN, 'Un año terminado en 00 que se divide entre 400 sí es bisiesto.'),
        h('R-E17', Math.floor((b - a) / 4), 'Dividiste el tramo entre 4; hay que contar los múltiplos de 4 que caen dentro.'),
        h('R-E17', n + 1, 'Contaste un año de más fuera del tramo.'), h('R-E17', n - 1 || NaN, 'Dejaste fuera un extremo del tramo.'),
        h('R-E17', Math.ceil((b - a + 1) / 4) + 1, 'Dividiste los años del tramo entre 4 y redondeaste hacia arriba; hay que contar los múltiplos de 4.')],
      enunciado: [`Se cuentan los años de ${a} a ${b}, ambos incluidos.`],
      pregunta: ['¿Cuántos de esos años son bisiestos?'],
      solucion: [[`Los divisibles entre 4 del tramo son ${todos}.`], [todos === n ? 'Ninguno termina en 00 sin dividirse entre 400.' : `Se quita${todos - n === 1 ? '' : 'n'} ${todos - n} terminado${todos - n === 1 ? '' : 's'} en 00 que no se divide${todos - n === 1 ? '' : 'n'} entre 400.`]] });
  }

  const CONSTR = {
    veces: tVeces, jornada: tJornada, exceso: tExceso,
    menor: r => tMenor(r, false), mayor: r => tMenor(r, true), despues: tDespues,
    juntas: r => tJuntas(r, false), opuestas: r => tJuntas(r, true), angulo: tAngulo,
    marca: tMarca, real: tReal, vuelve: tVuelve,
    salto: tSalto, fecha: tFecha, mes31: tMes31,
    un: r => tUn(r, false), varios: r => tUn(r, true), cuantos: tCuantos,
  };
  const TIPOS_POR_IDEA = {
    'que-hora-es': ['veces', 'jornada', 'exceso'],
    'angulo-agujas': ['menor', 'mayor', 'despues'],
    'hora-por-angulo': ['juntas', 'opuestas', 'angulo'],
    adelantos: ['marca', 'real', 'vuelve'],
    'dia-de-la-semana': ['salto', 'fecha', 'mes31'],
    bisiestos: ['un', 'varios', 'cuantos'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  // Sin idea, una semilla que termina en número toma los tipos por turno, una idea tras otra: así ocho semillas seguidas
  // (las del papel, «papel-1» a «papel-8») pasan por las seis ideas.
  const ORDEN = [0, 1, 2].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const idea = o.idea && TIPOS_POR_IDEA[o.idea] ? o.idea : null;
    const n = /(\d+)$/.exec(String(semilla));
    const tipo = o.tipo && CONSTR[o.tipo] ? o.tipo : idea ? Azar.crear(ID + '+idea|' + idea + '|' + semilla).elegir(TIPOS_POR_IDEA[idea]) : n ? ORDEN[+n[1] % ORDEN.length] : rng.elegir(TIPOS);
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
      case 'veces': return 24 * d.k / (d.k + 1) * 60;
      case 'jornada': return (d.a + (d.b - d.a) * d.k / (d.k + 1)) * 60;
      case 'exceso': return (24 + d.d) / 2 * 60;
      case 'menor': return angMenor(d.h, d.m);
      case 'mayor': return 360 - angMenor(d.h, d.m);
      case 'despues': { const t = mod(d.h * 60 + d.m + d.dh * 60 + d.dm, 720); return angMenor(Math.floor(t / 60), t % 60); }
      case 'juntas': return sols(d.h, 0)[0];
      case 'opuestas': return sols(d.h, 180)[0];
      case 'angulo': return sols(d.h, d.th)[d.vez - 1];
      case 'marca': return (d.h0 + d.t) * 60 + d.signo * d.g * d.t;
      case 'real': return (d.h0 + d.t) * 60;
      case 'vuelve': return 720 / (d.porDia ? d.g : 24 * d.g);
      case 'salto': return mod(d.ini + (d.hace ? -1 : 1) * d.n - 1, 7) + 1;
      case 'fecha': return mod(d.ini + diasEntre(2025, d.m1, d.d1, 2025, d.m2, d.d2) - 1, 7) + 1;
      case 'mes31': return d.ini;
      case 'un': case 'varios': return dow(d.y + d.n, d.m, d.d);
      case 'cuantos': return Array.from({ length: d.b - d.a + 1 }, (_, k) => d.a + k).filter(bis).length;
    }
    return null;
  }

  const calc = { resolver, hhmm, dia, horaAng };
  return { id: ID, titulo: 'Relojes y calendarios: la hora, las agujas, los adelantos, la semana y los años', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
