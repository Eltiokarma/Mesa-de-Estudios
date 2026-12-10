/*
 * Generador: frecuencia de sucesos, una práctica por idea (unidad razonamiento-matematico.frecuencia-de-sucesos, etapa
 * 15; propuesta: docs/etapa15/propuesta-razonamiento-matematico.md). Formato "predicciones" (docs/arquitectura.md).
 * Funciona en el navegador (window.Generadores['rm-sucesos-ideas']) y en Node.
 *
 * Tipos por idea (TIPOS_POR_IDEA; los id de las ideas de la teoría) y sus _datos:
 *   toques-e-intervalos  total { N, t } (tiempo de N toques) · otra { N, T, N2 } (de una tanda a otra)
 *   tomas-cada-t         pastillas { k, t, T } (total con toma al empezar y al terminar) · duracion { P, k, t } (horas
 *                        de la primera toma a la última)
 *   turnos-mcm           proxima { a, b } (dentro de cuánto coinciden) · cuantas { a, b, T } (veces en un tramo, con las
 *                        dos puntas)
 *   ciclos-y-residuo     empieza { d, k, n } (cuándo empieza la etapa k por enésima vez) · residuo { d, T } (cuánto lleva
 *                        la vuelta que corre)
 * Sin idea, el tipo sale de todos, por turno si la semilla termina en número (casos.json fija el tipo con opciones.tipo).
 *
 * calc: resolver(_datos), la respuesta desde los datos del problema (para casos.json y las pruebas).
 *
 * Errores (todos hipótesis; la investigación de la etapa los describe sin medirlos): RMP1 un intervalo por suceso ·
 * FS-E01 regla de tres con los sucesos · FS-E02 un intervalo de más por cada punta · FS-E03 el número de intervalos por
 * el tiempo · FS-E07 restar uno en vez de sumarlo · FS-E08 olvidar el primer suceso · FS-E09 tomas por pastillas ·
 * FS-E10 el producto por el MCM · FS-E11 la suma por el MCM · FS-E12 el MCD por el MCM · FS-E14 las veces de uno solo ·
 * FS-E17 el residuo mal ubicado · FS-E19 olvidar lo que va antes en la vuelta · FS-E20 repetir solo la etapa.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar,
                      nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'rm-sucesos-ideas';
  const UNIDAD = 'razonamiento-matematico.frecuencia-de-sucesos';
  const h = (id, valor, explicacion) => ({ id, valor, explicacion, respaldo: 'hipotesis', fuente: null });
  const entero = x => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  const v = P.v;
  const mcd = (a, b) => (b ? mcd(b, a % b) : a), mcm = (a, b) => a * b / mcd(a, b);
  const num = x => P.formatear(x, entero(x) ? 0 : entero(x * 10) ? 1 : 2);
  const ORD = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava'];

  // ---------- Datos (herramientas, no el paso hecho) ----------
  const D = {
    int: 'Intervalo: el tiempo que pasa entre un suceso y el siguiente.',
    cron: 'El tiempo se cuenta desde el primer suceso hasta el último.',
    toma: 'Toma: cada vez que se toma el medicamento.',
    dia: '1 día = 24 horas.',
    mult: 'Múltiplos de un número: lo que da al multiplicarlo por 1, 2, 3 y así.',
    juntos: 'Los sucesos empiezan a la vez y cada uno mantiene su ritmo.',
    ciclo: 'Ciclo: las etapas van siempre en el mismo orden, una detrás de otra, y al terminar la última vuelve la primera.',
  };
  const DATOS = {
    total: [D.int, D.cron], otra: [D.int, D.cron], pastillas: [D.toma, D.dia], duracion: [D.toma, D.int],
    proxima: [D.mult, D.juntos], cuantas: [D.mult, D.juntos], empieza: [D.ciclo], residuo: [D.ciclo],
  };
  const COLOR = { x: { nombre: 'lo que se busca', color: 'f' } };
  function cerrar(rng, o) {
    const vistos = new Set([o.correcta]);
    const errores = o.errores.filter(e => e && Number.isFinite(e.valor) && e.valor > 0 && entero(e.valor * 100) && Math.abs(e.valor - o.correcta) > 0.02 * o.correcta && !vistos.has(e.valor) && vistos.add(e.valor));
    const alternativas = P.armar({ correcta: o.correcta, errores, rng, texto: o.texto });
    return {
      id: ID, unidadCatalogo: UNIDAD, variables: COLOR,
      enunciado: o.enunciado, pregunta: o.pregunta, datos: DATOS[o.datos.tipo].slice(),
      alternativas, solucion: o.solucion.concat([['Respuesta: ', v('x', o.texto(o.correcta)), '.']]),
      respuesta: { valor: o.correcta, unidad: o.unidad || '' }, _datos: o.datos,
    };
  }

  // ---------- Idea 1: toques e intervalos ----------
  const TOQUES = [['El reloj de la municipalidad da', 'campanadas', 'dar'], ['Un herrero da', 'golpes', 'dar'], ['La sirena de una fábrica da', 'pitidos', 'dar'], ['Un caño que gotea suelta', 'gotas', 'soltar']];
  function tTotal(rng) {
    const [q, w] = rng.elegir(TOQUES), N = rng.entero(4, 15), t = rng.entero(2, 9), T = (N - 1) * t, s = x => `${num(x)} s`;
    return cerrar(rng, { datos: { tipo: 'total', N, t }, correcta: T, texto: s, unidad: 's',
      errores: [h('RMP1', N * t, `Contaste ${N} intervalos, uno por cada suceso; entre ${N} ${w} hay ${N - 1}.`),
        h('FS-E02', (N + 1) * t, `Contaste ${N + 1} intervalos, con uno antes y otro después; el tiempo corre solo entre ${w}.`),
        h('FS-E03', N - 1, `Ese es el número de intervalos; falta multiplicarlo por los ${t} s de cada uno.`),
        h('FS-E07', (N - 2) * t, `Quitaste dos intervalos; entre ${N} ${w} hay ${N - 1}.`)],
      enunciado: [`${q} ${N} ${w} seguidas, con ${t} segundos entre una y la siguiente.`.replace('seguidas', w === 'golpes' || w === 'pitidos' ? 'seguidos' : 'seguidas').replace('entre una y la siguiente', w === 'golpes' || w === 'pitidos' ? 'entre uno y el siguiente' : 'entre una y la siguiente')],
      pregunta: [`¿Cuánto tiempo pasa desde ${w === 'golpes' || w === 'pitidos' ? 'el primero hasta el último' : 'la primera hasta la última'}?`],
      solucion: [[`Entre ${N} ${w} hay ${N - 1} intervalos de ${t} s.`], [`${N - 1} × ${t} = ${T} s.`]] });
  }
  function tOtra(rng) {
    const [q, w, inf] = rng.elegir(TOQUES), N = rng.entero(3, 7), t = rng.entero(2, 6), T = (N - 1) * t, N2 = rng.elegir([2 * N, N + 3, N + 5, 2 * N - 1]), T2 = (N2 - 1) * t, s = x => `${num(x)} s`;
    const suj = q.replace(/ (da|suelta)$/, '');
    return cerrar(rng, { datos: { tipo: 'otra', N, T, N2 }, correcta: T2, texto: s, unidad: 's',
      errores: [h('FS-E01', T * N2 / N, `Armaste la proporción con los sucesos: ${T} × ${N2} ÷ ${N}; lo que crece con el tiempo son los intervalos, ${N - 1} y ${N2 - 1}.`),
        h('RMP1', N2 * t, `El intervalo de ${t} s está bien, pero contaste ${N2} intervalos; entre ${N2} ${w} hay ${N2 - 1}.`),
        h('RMP1', T / N * (N2 - 1), `Dividiste los ${T} s entre ${N} ${w}, no entre sus ${N - 1} intervalos.`),
        h('FS-E02', (N2 + 1) * t, `Contaste ${N2 + 1} intervalos; entre ${N2} ${w} hay ${N2 - 1}.`)],
      enunciado: [`${suj} tarda ${T} segundos en ${inf} ${N} ${w}, a intervalos iguales.`],
      pregunta: [`¿Cuánto tarda en ${inf} ${N2} ${w}?`],
      solucion: [[`Entre ${N} ${w} hay ${N - 1} intervalos: cada uno dura ${T} ÷ ${N - 1} = ${t} s.`], [`Entre ${N2} ${w} hay ${N2 - 1} intervalos: ${N2 - 1} × ${t} = ${T2} s.`]] });
  }

  // ---------- Idea 2: la primera toma también cuenta ----------
  const NOMBRES = ['Marta', 'Diego', 'Lucía', 'Pedro', 'Nora'];
  function tPastillas(rng) {
    const k = rng.elegir([2, 3]), t = rng.elegir([4, 6, 8, 12]), dias = rng.entero(1, 5), T = 24 * dias, q = T / t, N = q + 1;
    return cerrar(rng, { datos: { tipo: 'pastillas', k, t, T }, correcta: k * N, texto: num,
      errores: [h('FS-E08', k * q, `Contaste ${q} tomas, una por intervalo; falta la primera, la de la hora 0.`),
        h('FS-E09', N, `Ese es el número de tomas; en cada una van ${k} pastillas.`),
        h('FS-E08', k * q + 1, `Por la primera toma agregaste 1 pastilla; esa toma también trae ${k}.`),
        h('FS-E02', k * (q + 2), `Contaste ${q + 2} tomas; son una más que los ${q} intervalos.`)],
      enunciado: [`A ${rng.elegir(NOMBRES)} le recetaron ${k} pastillas cada ${t} horas durante ${dias === 1 ? 'un día completo' : `${dias} días completos`}. Hace la primera toma al empezar y la última justo al terminar.`],
      pregunta: ['¿Cuántas pastillas toma en total?'],
      solucion: [[`Son ${T} horas: ${T} ÷ ${t} = ${q} intervalos y ${N} tomas, con la de la hora 0.`], [`${k} × ${N} = ${k * N} pastillas.`]] });
  }
  function tDuracion(rng) {
    const k = rng.elegir([1, 2, 3]), N = rng.entero(5, 14), Pt = k * N, t = rng.elegir([4, 6, 8, 12]), T = (N - 1) * t, s = x => `${num(x)} h`;
    return cerrar(rng, { datos: { tipo: 'duracion', P: Pt, k, t }, correcta: T, texto: s, unidad: 'h',
      errores: [h('RMP1', N * t, `Contaste un intervalo por toma; entre ${N} tomas hay ${N - 1}.`),
        k > 1 ? h('FS-E09', (Pt - 1) * t, `Usaste las ${Pt} pastillas como si fueran tomas; son ${N} tomas de ${k} pastillas.`) : null,
        h('FS-E02', (N + 1) * t, `Contaste ${N + 1} intervalos; entre ${N} tomas hay ${N - 1}.`),
        h('FS-E03', N - 1, `Ese es el número de intervalos; falta multiplicarlo por las ${t} h de cada uno.`),
        h('FS-E07', (N - 2) * t, `Quitaste dos intervalos; entre ${N} tomas hay ${N - 1}.`)],
      enunciado: [`A ${rng.elegir(NOMBRES)} le recetaron ${Pt} pastillas en total: ${k === 1 ? 'una' : k} cada ${t} horas.`],
      pregunta: ['¿Cuántas horas pasan desde la primera toma hasta la última?'],
      solucion: [[k === 1 ? `Son ${N} tomas.` : `Son ${Pt} ÷ ${k} = ${N} tomas.`], [`Entre ${N} tomas hay ${N - 1} intervalos: ${N - 1} × ${t} = ${T} h.`]] });
  }

  // ---------- Idea 3: volver a coincidir ----------
  const PARES = [[6, 9], [6, 10], [8, 10], [8, 12], [9, 12], [10, 12], [10, 15], [12, 15], [12, 18], [15, 20], [12, 16], [9, 15], [6, 15], [10, 25], [15, 25], [14, 21], [20, 30], [6, 8], [4, 6], [4, 10], [18, 24], [16, 24]];
  const DOS = [['En un cruce, un letrero se enciende', 'otro', 'segundos', 's', 'se encienden a la vez'], ['De un terminal sale un bus a Ayaviri', 'uno a Lampa', 'minutos', 'min', 'salen a la vez'], ['En una granja, un comedero se abre', 'otro', 'minutos', 'min', 'se abren a la vez']];
  const multiplos = (a, m) => Array.from({ length: m / a }, (_, k) => a * (k + 1)).join(', ');
  function tProxima(rng) {
    const [a, b] = rng.elegir(PARES), [x, y, us, u, junt] = rng.elegir(DOS), m = mcm(a, b), g = mcd(a, b), s = z => `${num(z)} ${u}`;
    return cerrar(rng, { datos: { tipo: 'proxima', a, b }, correcta: m, texto: s, unidad: u,
      errores: [h('FS-E10', a * b, `${a} × ${b} es múltiplo de los dos, pero no el primero: ya coinciden a los ${m}.`),
        h('FS-E11', a + b, `Sumaste los ritmos; ${a + b} no es múltiplo de ${a} ni de ${b}.`),
        h('FS-E12', g, `${g} es el mayor divisor común, no un múltiplo: ahí no le toca a ninguno.`),
        h('FS-E08', 2 * m, `A los ${2 * m} también coinciden, pero es la segunda vez.`)],
      enunciado: [`${x} cada ${a} ${us} y ${y}, cada ${b}. Ahora ${junt}.`],
      pregunta: [`¿Dentro de cuántos ${us} vuelven a coincidir?`],
      solucion: [[`Múltiplos de ${a}: ${multiplos(a, m)}. Múltiplos de ${b}: ${multiplos(b, m)}.`], [`El primero que está en las dos listas es ${m}.`]] });
  }
  function tCuantas(rng) {
    const [a, b] = rng.elegir(PARES), [x, y, us, u, junt] = rng.elegir(DOS), m = mcm(a, b), q = rng.entero(3, 9), T = m * q;
    return cerrar(rng, { datos: { tipo: 'cuantas', a, b, T }, correcta: q + 1, texto: num,
      errores: [h('FS-E08', q, `Esos son los intervalos de ${m} ${u}; las veces son una más, la de ahora.`),
        h('FS-E10', Math.floor(T / (a * b)) + 1, `Contaste una coincidencia cada ${a * b} ${u}, el producto; coinciden antes, cada ${m}.`),
        h('FS-E14', T / a + 1, `Esas son todas las veces del primero; solo algunas son a la vez con el otro.`),
        h('FS-E07', q - 1, 'Quitaste 1 en vez de agregarlo: las veces son una más que los intervalos.'),
        h('FS-E02', q + 2, 'Agregaste 2, uno por cada punta; a los intervalos se les suma solo 1.')],
      enunciado: [`${x} cada ${a} ${us} y ${y}, cada ${b}. Ahora ${junt}.`],
      pregunta: [`¿Cuántas veces ${junt} en los próximos ${T} ${us}, contando esta y la del final?`],
      solucion: [[`Coinciden cada ${m} ${u}, el menor múltiplo de ${a} y de ${b} a la vez.`], [`${T} ÷ ${m} = ${q} intervalos, y una vez más: ${q + 1}.`]] });
  }

  // ---------- Idea 4: vueltas completas y lo que sobra ----------
  const CICLOS = [
    { intro: 'Un letrero luminoso repite este ciclo', u: 's', us: 'segundos', e: ['el nombre', 'la oferta', 'el horario'], n: ['nombre', 'oferta', 'horario'], emp: 'aparece', durs: [[9, 4, 6], [12, 5, 9], [8, 3, 6], [14, 6, 7]] },
    { intro: 'Una fuente de la plaza repite este ciclo', u: 'min', us: 'minutos', e: ['el chorro alto', 'el chorro bajo', 'la pausa'], n: ['chorro alto', 'chorro bajo', 'pausa'], emp: 'empieza', durs: [[7, 4, 3], [9, 5, 3], [11, 6, 4], [6, 5, 2]] },
    { intro: 'Un horno de panadería repite este ciclo', u: 'min', us: 'minutos', e: ['el horneado', 'el reposo', 'la carga'], n: ['horneado', 'reposo', 'carga'], emp: 'empieza', durs: [[18, 6, 5], [20, 7, 6], [16, 5, 4], [22, 8, 5]] },
  ];
  const lista = (c, d) => c.n.map((n, k) => `${n} ${d[k]} ${c.u}`).join(', ').replace(/, ([^,]*)$/, ' y $1');
  function tEmpieza(rng) {
    const ci = rng.entero(0, CICLOS.length - 1), c = CICLOS[ci], d = rng.elegir(c.durs), C = d[0] + d[1] + d[2], k = rng.entero(1, 2), n = rng.entero(3, 8), off = k === 1 ? d[0] : d[0] + d[1], s = x => `${num(x)} ${c.u}`;
    return cerrar(rng, { datos: { tipo: 'empieza', ciclo: ci, d, k, n }, correcta: (n - 1) * C + off, texto: s, unidad: c.u,
      errores: [h('RMP1', n * C + off, `Contaste ${n} vueltas completas; antes de la ${ORD[n]} vez solo hay ${n - 1}.`),
        h('FS-E19', (n - 1) * C, `Ahí arranca la vuelta, con ${c.e[0]}; falta lo que pasa antes de ${c.e[k]}: ${off} ${c.u}.`),
        h('FS-E20', n * off, `Multiplicaste ${off} por ${n}; entre una vez y la siguiente pasa una vuelta entera, ${C} ${c.u}.`),
        h('FS-E19', n * C, `Ese es el final de la vuelta número ${n}.`)],
      enunciado: [`${c.intro}: ${lista(c, d)}. Arranca con ${c.e[0]}.`],
      pregunta: [`¿A los cuántos ${c.us} de arrancar ${c.emp} ${c.e[k]} por ${ORD[n]} vez?`],
      solucion: [[`Una vuelta dura ${d.join(' + ')} = ${C} ${c.u}, y en cada vuelta ${c.e[k]} llega a los ${off} ${c.u}.`], [`Antes hay ${n - 1} ${n === 2 ? 'vuelta completa' : 'vueltas completas'}: ${n - 1} × ${C} + ${off} = ${(n - 1) * C + off} ${c.u}.`]] });
  }
  function tResiduo(rng) {
    const ci = rng.entero(0, CICLOS.length - 1), c = CICLOS[ci], d = rng.elegir(c.durs), C = d[0] + d[1] + d[2], q = rng.entero(3, 12), r = rng.entero(2, C - 2), T = C * q + r, s = x => `${num(x)} ${c.u}`;
    if (r === q || C - r === r) return null;
    return cerrar(rng, { datos: { tipo: 'residuo', ciclo: ci, d, T }, correcta: r, texto: s, unidad: c.u,
      errores: [h('FS-E17', q, `${q} es el número de vueltas completas, no lo que lleva la vuelta que corre.`),
        h('FS-E17', C - r, `Eso es lo que falta para terminar la vuelta; lo que lleva es lo que sobra de la división.`),
        h('FS-E17', T - C, 'Quitaste una sola vuelta; hay que quitar todas las vueltas completas.'),
        h('FS-E17', r + C, 'Quitaste una vuelta de menos: todavía cabe una vuelta completa.')],
      enunciado: [`${c.intro}: ${lista(c, d)}. Arranca con ${c.e[0]}.`],
      pregunta: [`A los ${T} ${c.us} de arrancar, ¿cuánto lleva la vuelta que corre?`],
      solucion: [[`Una vuelta dura ${d.join(' + ')} = ${C} ${c.u}.`], [`${T} = ${C} × ${q} + ${r}: ${q} vueltas completas, y la que corre lleva ${r} ${c.u}.`]] });
  }

  const CONSTR = { total: tTotal, otra: tOtra, pastillas: tPastillas, duracion: tDuracion, proxima: tProxima, cuantas: tCuantas, empieza: tEmpieza, residuo: tResiduo };
  const TIPOS_POR_IDEA = {
    'toques-e-intervalos': ['total', 'otra'],
    'tomas-cada-t': ['pastillas', 'duracion'],
    'turnos-mcm': ['proxima', 'cuantas'],
    'ciclos-y-residuo': ['empieza', 'residuo'],
  };
  const TIPOS = Object.values(TIPOS_POR_IDEA).flat();
  // Sin idea, una semilla que termina en número toma los tipos por turno, una idea tras otra: así ocho semillas seguidas
  // (las del papel) pasan por las cuatro ideas y por los ocho tipos.
  const ORDEN = [0, 1].flatMap(j => Object.values(TIPOS_POR_IDEA).map(l => l[j]));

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
    const C = d.d ? d.d.reduce((a, b) => a + b, 0) : 0;
    switch (d.tipo) {
      case 'total': return (d.N - 1) * d.t;
      case 'otra': return (d.N2 - 1) * d.T / (d.N - 1);
      case 'pastillas': return d.k * (d.T / d.t + 1);
      case 'duracion': return (d.P / d.k - 1) * d.t;
      case 'proxima': return mcm(d.a, d.b);
      case 'cuantas': return d.T / mcm(d.a, d.b) + 1;
      case 'empieza': return (d.n - 1) * C + d.d.slice(0, d.k).reduce((a, b) => a + b, 0);
      case 'residuo': return d.T % C;
    }
    return null;
  }

  const calc = { resolver, mcm };
  return { id: ID, titulo: 'Frecuencia de sucesos: intervalos, tomas, coincidencias y ciclos', generar, calc, TIPOS_POR_IDEA, tiposPorUnidad: { [UNIDAD]: TIPOS } };
});
