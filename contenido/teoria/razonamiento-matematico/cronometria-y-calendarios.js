/*
 * Teoría de «Relojes y calendarios» (razonamiento-matematico.cronometria-y-calendarios). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 14 del plan de calidad (docs/plan-calidad.md §7), rama «Tiempo y datos» de razonamiento
 * matemático. Propuesta: docs/etapa14/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: el tiempo se cuenta por tramos (lo que pasó, lo que gira cada aguja, lo que se adelanta, lo
 * que sobra de las semanas), y la cuenta se hace desde un punto de partida claro.
 *   1. que-hora-es «Lo pasado más lo que falta» (la barra del día) · 2. angulo-agujas «El horario también camina» (el
 *   reloj de pared del aula) · 3. hora-por-angulo «La hora que pide un ángulo» (el minutero que alcanza al horario) ·
 *   4. adelantos «El adelanto va por hora real» (el reloj del puesto junto al celular) · 5. dia-de-la-semana «Las
 *   semanas completas no cuentan» (la agenda y la hoja del mes) · 6. bisiestos «Un año corre el día uno o dos» (la lista
 *   de años).
 * angulo-agujas, adelantos, dia-de-la-semana y bisiestos conservan su id con otra Predice; que-hora-es y
 * hora-por-angulo son nuevas; campanadas sale (va con Frecuencia de sucesos, que cuenta intervalos con el primero
 * incluido). Avance: REHECHAS_E6 en nucleo/avance.js (prediccionCC, estudiadaCC).
 * No repite Trigonometría (las agujas que se juntan en un día), Frecuencia de sucesos (tomas, turnos y campanadas de un
 * día) ni MCD y MCM (el año de 1582).
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-cronos fija sus papeles y la prueba de la unidad lo
 * comprueba):
 *   f violeta ... lo pedido, ya hallado (la hora, el ángulo pedido como número, el día). En las figuras, solo al resolver.
 *   o naranja ... el primer dato: P (lo que pasó), M (minutos; el minutero), t (horas reales), D (días que pasan), el día
 *                 de partida.
 *   i turquesa .. el segundo dato o el factor: F (lo que falta), H (la hora; el horario), g (lo que gana por hora), r (el
 *                 residuo).
 *   h carmín .... θ, el ángulo entre las agujas.
 *   tinta ....... J, A, q y los números de todos los días. Sin verde: el verde no va junto al naranja.
 * Letras (letras): P, F, J, H, M, θ, g, t, A, D, q, r. «×» y «÷» en el texto.
 * Errores: R-E06 a R-E21 de la investigación (docs/investigacion/etapa14/…, todos hipótesis), RMP1 y R-E24 (nuevo,
 * hipótesis): contar un 29 de febrero que no cae entre las dos fechas.
 * Historia: el calendario gregoriano y la regla de los siglos. Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: hallar la hora con lo que pasó y lo que falta de un día o de una jornada.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla la hora cuando lo que pasó es k veces lo que falta, o lo excede en unas horas.
 *   Orden de atención: 1.º la barra del día · 2.º sus dos tramos · acción: mover la hora.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿la hora es lo que pasó o hay que sumarle el inicio?».
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const def = nodo ? fabrica(require('../../../nucleo/kit/kit.js'), require('../../../plantillas/relojes-calendarios/motor.js'))
    : fabrica(root.Kit, root.MotorRelojes);
  if (nodo) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit, Motor) {
  'use strict';
  const PZ = 'rm-cronos';
  const f0 = v => Kit.formatear(v, 0);
  const f1 = v => Kit.formatear(v, 1);
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const P = { v: 'c-o', t: 'P' }, FA = { v: 'c-i', t: 'F' }, J = 'J';
  const HH = { v: 'c-i', t: 'H' }, MM = { v: 'c-o', t: 'M' }, TH = { v: 'c-h', t: 'θ' };
  const G = { v: 'c-i', t: 'g' }, TT = { v: 'c-o', t: 't' }, A = 'A';
  const DD = { v: 'c-o', t: 'D' }, Q = 'q', R = { v: 'c-i', t: 'r' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer dato: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // el segundo dato o el factor: turquesa
  const CH = t => ({ v: 'c-h', t: String(t) });  // un ángulo entre las agujas: carmín
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const num = v => (entero(v) ? f0(v) : f1(v));
  const pl = (x, uno, varios) => `${num(x)} ${x === 1 ? uno : varios}`;
  // El verbo concuerda con la cantidad: «pasó 1 hora», «faltan 3 horas» (auditoría del 3 dic).
  const pasaron = x => `${x === 1 ? 'pasó' : 'pasaron'} ${pl(x, 'hora', 'horas')}`;
  const faltan = x => `${x === 1 ? 'falta' : 'faltan'} ${pl(x, 'hora', 'horas')}`;
  // Una hora del día (en horas, con decimales) como «14:24»; 24 se escribe 0:00 si se pide «del día siguiente».
  const hh = x => { const t = Math.round(((x % 24) + 24) % 24 * 60); return `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`; };
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), las últimas líneas del resuelto nombran cada incorrecta por su valor.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      if (o.letra && 'ABCDE'[o.alternativas.indexOf(o.correcta)] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta no está en ${o.letra}`);
      e.alternativas = o.alternativas;
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto })));
    }
    if (o.espera !== undefined && o.espera !== o.valor) throw new Error(`ejemplo «${o.titulo}»: la cuenta da ${o.valor}, no ${o.espera}`);
    return e;
  }
  // Opciones de texto: la correcta y los errores con un texto distinto (hasta cuatro).
  function opcionesTexto(correcta, distractores, max = 4) {
    const vistos = new Set([correcta]), ops = [{ id: 'c', texto: correcta, correcta: true }];
    for (const d of distractores) {
      if (!d || !d.texto || /NaN|undefined|Infinity/.test(d.texto) || vistos.has(d.texto) || ops.length >= max) continue;
      vistos.add(d.texto); ops.push({ id: d.id, texto: d.texto, error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  // Busca un caso cuyas opciones lleguen a cuatro (la correcta y tres errores distintos).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 200; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    if (!ops) throw new Error('conOpciones: sin caso');
    return { c, ops };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });
  // Los juegos (versión 1.0, 15 dic): la pieza viva rm-cronos-vivo, que el alumno arrastra o deja correr sola. Sus
  // números salen del motor de la plantilla (plantillas/relojes-calendarios/motor.js): los grados de las agujas, los
  // días, las semanas y los saltos de cada año. Las medidas del lienzo (para las manijas) las da la pieza.
  const PZV = 'rm-cronos-vivo';
  const figV = (datos, estado = {}) => ({ pieza: PZV, datos, estado });
  const geoV = () => Kit.piezas[PZV].geo;
  const ptoV = (cx, cy, r, g) => { const [x, y] = Kit.piezas[PZV].punto(cx, cy, r, g); return { x, y }; };

  // ====================================================================================================================
  // ---------- Idea 1: lo que pasó y lo que falta ----------
  // Objeto de la primera pantalla: la barra del día (rm-cronos, escena «dia»). Cambia: la hora. · Permanece: el día de
  // 24 h. · Progresa: los dos tramos, lo que pasó y lo que falta. · Se reserva: una jornada que no empieza a las 0:00
  // (Predice). · Debe verse: los dos tramos suman siempre el total.
  const SOL_J1 = Array.from({ length: 25 }, (_, t) => t).filter(t => t === 3 * (24 - t));
  if (SOL_J1.length !== 1 || SOL_J1[0] !== 18) throw new Error('juego de la idea 1: una sola hora');
  // El juego: la hora corre sola por el día y el alumno la toma con el dedo. Debajo de lo que pasó van copias de lo que
  // falta (o al revés, antes del mediodía): se ve cuántas veces cabe una parte en la otra.
  const copiasJ1 = t => {
    const Pv = t, Fv = 24 - t;
    if (!(Pv > 0 && Fv > 0)) return '';
    if (Math.abs(Pv - Fv) < 1e-9) return 'P = F';
    const k = Pv >= Fv ? Pv / Fv : Fv / Pv;
    return entero(k) ? (Pv >= Fv ? `P = ${f0(k)} × F` : `F = ${f0(k)} × P`) : '';
  };
  const dibujoJ1 = v => figV({ escena: 'dia', t: v.t, cielo: true, copias: v.t >= 12 ? 'F' : 'P', rotHora: hh(v.t), rotPaso: `P = ${num(v.t)} h`,
    rotFalta: `F = ${num(24 - v.t)} h`, rotCopias: copiasJ1(v.t), rotTotal: 'un día: 24 h' });
  const xJ1 = t => { const g = geoV(); return g.x0 + t / 24 * (g.x1 - g.x0); };
  // Datos que se repiten (herramientas, no el paso hecho).
  const D1_LET = 'P: horas que pasaron desde el inicio; F: horas que faltan hasta el final.';
  const D1_DIA = 'Un día: de 0:00 a 24:00, 24 horas.';
  const D1_MIN = '1 h = 60 min.';
  // El caso: un tramo de «a» a «b» horas (24 si es el día) y la relación entre lo que pasó (P) y lo que falta (F).
  //   rel 'veces': P = k·F · 'parte': F = k·P · 'exceso': P = F + d · 'fraccion': F = (n/m)·P.
  function resolverHora(c) {
    const Jt = c.b - c.a;
    let Pv;
    if (c.rel === 'veces') Pv = c.k * Jt / (c.k + 1);
    else if (c.rel === 'parte') Pv = Jt / (c.k + 1);
    else if (c.rel === 'exceso') Pv = (Jt + c.d) / 2;
    else Pv = Jt * c.m / (c.m + c.n);
    return { J: Jt, P: Pv, F: Jt - Pv, hora: c.a + Pv };
  }
  // La relación entre lo que pasó y lo que falta, dicha en palabras; fin: «para terminar» (o «… el día»).
  const VECES = k => ['', '', 'el doble de', 'el triple de', 'el cuádruple de', 'el quíntuple de'][k] || `${k} veces`;
  const PARTE = m => ['', '', 'la mitad', 'la tercera parte', 'la cuarta parte', 'la quinta parte', 'la sexta parte', 'la séptima parte'][m];
  const relTexto = (c, fin = ' para terminar') => (c.rel === 'veces' ? `las horas que pasaron son ${VECES(c.k)} las que faltan${fin}`
    : c.rel === 'parte' ? `las horas que faltan${fin} son ${VECES(c.k)} las que pasaron`
      : c.rel === 'exceso' ? `las horas que pasaron exceden en ${c.d} a las que faltan${fin}`
        : c.n === 1 ? `las horas que faltan${fin} son ${PARTE(c.m)} de las que pasaron`
          : `las horas que faltan${fin} son los ${c.n}/${c.m} de las que pasaron`);
  const CTX1 = {
    ahora: [
      { nombre: 'la atención del mercado', de: 'de la atención del mercado' }, { nombre: 'el turno de la panadería', de: 'del turno de la panadería' },
      { nombre: 'la feria del parque', de: 'de la feria del parque' },
    ],
    resuelve: [
      { nombre: 'el turno del vigilante', de: 'del turno del vigilante' }, { nombre: 'la jornada de la biblioteca', de: 'de la jornada de la biblioteca' },
      { nombre: 'la atención de la tienda', de: 'de la atención de la tienda' },
    ],
  };
  function casoHora(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      let c;
      if (tipo === 'dia' && cual === 'ahora') {
        c = { tipo, rel: r.elegir(['veces', 'parte']), k: r.elegir([2, 3, 5, 7, 11]), a: 0, b: 24 };
      } else if (tipo === 'dia') {
        const [n, m] = r.elegir([[1, 2], [1, 3], [1, 5], [5, 7], [1, 7], [3, 7], [5, 11]]);
        c = { tipo, rel: 'fraccion', n, m, a: 0, b: 24 };
      } else if (tipo === 'jornada') {
        const a = r.ent(6, 9), Jt = r.elegir([6, 8, 9, 10, 12]), k = r.elegir([2, 3, 4, 5]);
        if (!entero(k * Jt / (k + 1))) continue;
        c = { tipo, rel: 'veces', k, a, b: a + Jt, ctx: r.elegir(CTX1[cual]) };
      } else {
        const d = r.elegir(cual === 'ahora' ? [2, 4, 6, 8] : [10, 12, 14, 16]);
        c = { tipo, rel: 'exceso', d, a: 0, b: 24 };
      }
      const s = resolverHora(c);
      if (!entero(s.P * 60) || s.P <= 0 || s.F <= 0) continue;
      const clave = `${c.tipo}|${c.rel}|${c.a}|${c.b}|${c.rel === 'fraccion' ? `${c.n}/${c.m}` : c.k || c.d}`;
      if (usado('que-hora-es', clave)) continue;
      return Object.assign(c, s, { clave });
    }
    throw new Error('casoHora');
  }
  function enunHora(c) {
    if (c.tipo === 'jornada') return `${c.ctx.nombre[0].toUpperCase()}${c.ctx.nombre.slice(1)} va de las ${hh(c.a)} a las ${hh(c.b)}. Desde que empezó, ${relTexto(c)}. ¿Qué hora es?`;
    return `En este momento del día, ${relTexto(c, ' para terminar el día')}. ¿Qué hora es?`;
  }
  function datosHora(c) { return c.tipo === 'jornada' ? [D1_LET] : [D1_LET, D1_DIA]; }
  function figHora(c) {
    return fig(c.tipo === 'jornada'
      ? { escena: 'dia', desde: c.a, hasta: c.b, escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: `de ${hh(c.a)} a ${hh(c.b)}` }
      : { escena: 'dia', escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: 'un día: 24 h' });
  }
  function opcionesHora(c) {
    const ds = [];
    if (c.tipo === 'jornada') {
      const dia = c.k * 24 / (c.k + 1);
      ds.push({ id: 'sin-inicio', texto: hh(c.P), error: 'R-E17', siFuera: `Bien ${pl(c.P, 'hora', 'horas')} desde que empezó. Pero la hora se cuenta desde el inicio, las ${hh(c.a)}: hay que sumarlas.` });
      if (entero(dia)) ds.push({ id: 'dia', texto: hh(dia), error: 'R-E16', siFuera: `Repartiste las 24 horas del día, pero lo que pasó y lo que falta son ${c.ctx.de}, que dura ${pl(c.J, 'hora', 'horas')}.` });
      ds.push({ id: 'invertida', texto: hh(c.a + c.F), error: 'R-E19', siFuera: `Ahí ${faltan(c.P)} y ${pasaron(c.F)}: se cambió lo que pasó por lo que falta.` });
    } else if (c.rel === 'exceso') {
      ds.push({ id: 'invertida', texto: hh(c.F), error: 'R-E19', siFuera: `Ahí ${faltan(c.P)} y ${pasaron(c.F)}: lo que excede es lo que falta, al revés.` });
      ds.push({ id: 'resta', texto: hh(24 - c.d), error: 'R-E16', siFuera: `Ahí ${faltan(c.d)}, pero ${c.d} horas es la diferencia entre lo que pasó y lo que falta, no lo que falta.` });
      ds.push({ id: 'mitad', texto: hh(12 + c.d), error: 'R-E16', siFuera: `Sumaste las ${c.d} horas al mediodía: así lo que pasó excede en ${2 * c.d} a lo que falta, no en ${c.d}.` });
    } else {
      const otra = 24 - c.P, partes = 24 / c.k;
      ds.push({ id: 'invertida', texto: hh(otra), error: 'R-E19', siFuera: `Ahí ${pasaron(otra)} y ${faltan(c.P)}: se cambió lo que pasó por lo que falta.` });
      if (entero(partes)) ds.push({ id: 'k-partes', texto: hh(c.rel === 'veces' ? 24 - partes : partes), error: 'RMP1', siFuera: `Partiste el día en ${c.k} partes, pero si una cantidad es ${c.k} veces la otra, el día se parte en ${c.k} + 1 = ${c.k + 1} partes.` });
      ds.push({ id: 'mediodia', texto: '12:00', error: 'R-E16', siFuera: 'A las 12:00 lo que pasó y lo que falta son iguales: 12 horas cada uno. Aquí uno es varias veces el otro.' });
      ds.push({ id: 'horas-de-mas', texto: hh((24 + c.k) / 2), error: 'R-E16', siFuera: `Ahí lo que pasó tiene ${pl(c.k, 'hora', 'horas')} más que lo que falta. Pero el enunciado no habla de horas de más: uno es ${c.k} veces el otro.` });
    }
    return opcionesTexto(hh(c.hora), ds);
  }
  function solHora(c) {
    const pasos = c.rel === 'fraccion'
      ? { texto: `Si lo que pasó son ${c.m} partes, lo que falta ${c.n === 1 ? 'es 1' : `son ${c.n}`}: el día se parte en ${c.m + c.n} partes iguales de ${num(c.J / (c.m + c.n))} h.${entero(c.P) ? '' : ` Las ${f1(c.P - Math.floor(c.P))} h que sobran son ${Math.round((c.P - Math.floor(c.P)) * 60)} minutos.`}`, ecuacion: [P, ` = ${c.m} × ${num(c.J / (c.m + c.n))} = ${num(c.P)} h`] }
      : c.rel === 'exceso'
      ? { texto: `Lo que pasó y lo que falta suman ${c.J} h, y lo que pasó tiene ${c.d} h de más: sin ellas, quedan dos partes iguales.`, ecuacion: [FA, ` = (${c.J} − ${c.d}) ÷ 2 = ${num(c.F)},  `, P, ` = ${num(c.P)}`] }
      : { texto: `Lo que pasó y lo que falta suman ${c.J} h. Si uno es ${c.k} veces el otro, son ${c.k} + 1 = ${c.k + 1} partes iguales de ${num(c.J / (c.k + 1))} h.`, ecuacion: [P, ` = ${num(c.P)},  `, FA, ` = ${num(c.F)}`] };
    if (c.tipo === 'jornada') pasos.texto += ` La hora es el inicio más lo que pasó: ${hh(c.a)} + ${pl(c.P, 'hora', 'horas')}.`;
    pasos.ecuacion = pasos.ecuacion.concat(['  →  ', F(hh(c.hora))]);
    return pasos;
  }
  const queHora = {
    id: 'que-hora-es',
    titulo: 'Lo pasado más lo que falta',
    pregunta: '¿Qué hora es si se sabe cuánto pasó y cuánto falta?',
    temas: ['Qué hora es: lo que pasó y lo que falta'],
    pieza: PZ,
    aprendizaje: 'Lo que pasó y lo que falta suman todo el tramo; la hora es el inicio del tramo más lo que pasó.',
    actividad: 'Mover la hora en la barra del día y comparar lo pasado con lo que falta.',
    // Lee: la barra, las letras y qué mirar. No dice qué pasa en un tramo que no empieza a las 0:00 (Predice).
    lee: {
      tarjetas: [
        { titulo: 'La barra del día', texto: 'Un día va de las 0:00, la medianoche, a las 24:00, la medianoche siguiente. A cualquier hora, una parte del día ya pasó y otra parte todavía falta.',
          pieza: PZ, dibujo: fig({ escena: 'dia', escala: 'puntas', rotTotal: 'un día: 24 h' }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', P, ' son las horas que pasaron desde el inicio, ', FA, ' las horas que faltan hasta el final y J lo que dura todo el tramo: 24 h si es el día entero.'] },
        { titulo: 'Las horas de 0 a 24', texto: 'Las 18:00 son las 6 de la tarde: desde la medianoche pasaron 18 horas. En esta unidad, las horas del día se escriben de 0:00 a 24:00.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve la hora y compara los dos tramos de la barra: el naranja es lo que pasó y el turquesa, lo que falta.' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'La barra es un día entero y la hora corre sola. Tómala con el dedo y mira lo que pasó y lo que falta.',
      mision: {
        texto: 'Busca la hora en que lo que pasó es el triple de lo que falta.',
        logrado: v => v.t === SOL_J1[0],
        bien: ['Las 18:00: pasaron 18 h y faltan 6 h, tres tramos contra uno.'],
      },
      voz: 'Mira los dos tramos de la barra.',
      leyenda: [
        { s: P, t: 'las horas que pasaron (naranja)' },
        { s: FA, t: 'las horas que faltan (turquesa)' },
      ],
      controles: [{ id: 't', etiqueta: 'Hora', min: 0, max: 24, paso: 1, inicio: 6, decimales: 0, color: 'c-o', auto: { velocidad: 2, modo: 'repite' } }],
      arrastres: [{ id: 'hora', etiqueta: 'La marca de la hora', color: 'c-o',
        donde: v => ({ x: xJ1(v.t), y: geoV().dia.yB + geoV().dia.hB / 2 }),
        mover: p => { const g = geoV(); return { t: 24 * (p.x - g.x0) / (g.x1 - g.x0) }; } }],
      dibujo: v => dibujoJ1(v),
      lectura: v => [P, ` = ${num(v.t)} h y `, FA, ` = ${num(24 - v.t)} h: suman 24 h`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Una jornada escolar va de 7:00 a 13:00. Las horas que pasaron desde que empezó son el doble de las que faltan para terminar. ¿Qué hora es?',
      datos: ['Jornada: de 7:00 a 13:00.'],
      voz: 'Piensa desde dónde se cuentan las horas.',
      opciones: [
        { id: 'dia', texto: '16:00', error: 'R-E16', siFuera: 'Repartiste las 24 horas del día: 16 y 8. Pero lo que pasó y lo que falta son de la jornada, que dura 6 horas.' },
        { id: 'sin-inicio', texto: '4:00', error: 'R-E17', siFuera: 'Bien las 4 horas que pasaron. Pero se cuentan desde las 7:00, no desde la medianoche: hay que sumarlas al inicio.' },
        { id: 'c', texto: '11:00', correcta: true },
        { id: 'invertida', texto: '9:00', error: 'R-E19', siFuera: 'A las 9:00 pasaron 2 horas y faltan 4: lo que falta sería el doble de lo que pasó, al revés.' },
      ],
      dibujo: fig({ escena: 'dia', desde: 7, hasta: 13, escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: 'jornada: de 7:00 a 13:00' }),
      revelar: fig({ escena: 'dia', desde: 7, hasta: 13, t: 11, rotHora: { t: '11:00', papel: 'seguro' }, rotPaso: { t: 'P = 4 h', papel: 'dato' }, rotFalta: { t: 'F = 2 h', papel: 'factor' }, rotTotal: 'jornada: 6 h' }),
      coincide: 'Coincide: desde las 7:00 pasaron 4 horas y faltan 2. Cuatro es el doble de dos.',
      noCoincide: 'Revisemos cuánto dura la jornada y desde qué hora se cuenta.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'dia', desde: 7, hasta: 13, t: [null, 11, 11, 11], rotHora: [null, null, null, { t: '11:00', papel: 'seguro' }], rotTotal: 'J = 6 h',
        rotPaso: [null, 'P: 2 partes', { t: 'P = 4 h', papel: 'dato' }], rotFalta: [null, 'F: 1 parte', { t: 'F = 2 h', papel: 'factor' }] },
      voz: 'Primero, cuánto dura la jornada.',
      pasos: [
        { estado: { corte: 0 }, texto: 'La jornada va de 7:00 a 13:00: dura J = 6 horas. Lo que pasó y lo que falta se reparten esas 6 horas.', ecuacion: [P, ' + ', FA, ' = 6'] },
        { estado: { corte: 1 }, texto: 'Lo que pasó es el doble de lo que falta: dos partes para lo que pasó y una para lo que falta, tres partes iguales.', ecuacion: [FA, ' = 6 ÷ 3 = 2 h'] },
        { estado: { corte: 2 }, texto: 'Lo que pasó son las otras dos partes: 4 horas, el doble de 2.', ecuacion: [P, ' = 2 × 2 = 4 h'] },
        { estado: { corte: 3 }, texto: 'Esas 4 horas se cuentan desde las 7:00, cuando empezó la jornada.', ecuacion: ['7 + 4 = 11  →  ', F('11:00')] },
      ],
    },
    regla: {
      texto: 'Lo que pasó y lo que falta suman todo el tramo, J: 24 h si es el día entero, o lo que dura la jornada. Si lo que pasó es k veces lo que falta, el tramo se parte en k + 1 partes iguales y lo que falta es una. La hora es el inicio más lo que pasó.',
      ecuacion: [P, ' + ', FA, ' = ', J, '   ·   ', P, ' = k × ', FA, '   ·   ', FA, ' = ', J, ' ÷ (k + 1)'],
      dibujo: fig({ escena: 'dia', desde: 7, hasta: 13, t: 11, rotHora: { t: '11:00', papel: 'seguro' }, rotPaso: { t: 'P = 4 h', papel: 'dato' }, rotFalta: { t: 'F = 2 h', papel: 'factor' }, rotTotal: 'J = 6 h' }),
      condicion: 'lo que pasó y lo que falta se cuentan desde el mismo inicio y hasta el mismo final.',
      voz: 'Primero el total; después, las partes.',
    },
    // En el mundo (docs/teoria.md, 4k). Cuenta propia con el calendario: enero a junio suman 31 + 28 + 31 + 30 + 31 + 30
    // = 181 días en un año normal; la mitad de 365 días es 182,5, que se cumple el 2 de julio al mediodía. La pregunta
    // usa la regla con otra relación (lo que pasó es el triple de lo que falta) y otro tramo (el año).
    mundo: {
      hecho: 'El 2 de julio al mediodía, medio año ya pasó',
      parrafos: [
        'Un año de 365 días tiene 181 de enero a junio. Así, al empezar el 1 de julio, a las 0:00, pasaron 181 días y faltan 184.',
        'La mitad del año llega cuando lo que pasó y lo que falta son iguales: 182,5 días cada uno. Eso ocurre un día y medio después, el 2 de julio a las 12:00.',
      ],
      pregunta: {
        texto: 'Julio y agosto tienen 31 días, y setiembre, 30. En un año de 365 días, ¿cuándo pasó el triple de lo que falta para que el año termine?',
        opciones: [
          { id: 'c', texto: 'El 1 de octubre a las 18:00', correcta: true },
          { id: 'meses', texto: 'El 1 de octubre a las 0:00', error: 'R-E21', siFuera: 'Tres cuartos de 12 meses son 9 meses justos. Pero los meses no duran igual: de enero a setiembre hay 273 días, y tres cuartos de 365 son 273,75.' },
          { id: 'mitad', texto: 'El 2 de julio a las 12:00', error: 'R-E16', siFuera: 'Ese es el momento en que lo que pasó y lo que falta son iguales. Aquí lo que pasó es el triple: el año se parte en 4 partes.' },
        ],
        porque: 'Los 365 días se parten en 4 partes: lo que pasó son tres, 273,75 días. De enero a setiembre hay 273 días, y los 0,75 días que sobran son 18 horas del 1 de octubre.',
      },
      fuente: 'Cuenta propia con el calendario gregoriano: de enero a junio hay 181 días en un año de 365.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['dia', 'jornada', 'exceso'][s % 3], c = casoHora(r, tipo, 'resuelve');
        const total = c.tipo === 'jornada' ? `${c.ctx.nombre} dura ${c.J} h` : 'el día dura 24 h';
        const reglaTxt = c.rel === 'exceso' ? 'Lo que pasó y lo que falta suman el día; si a lo que pasó se le quita lo que tiene de más, quedan dos partes iguales.'
          : 'Lo que pasó y lo que falta suman todo el tramo; si uno es k veces el otro, el tramo se parte en k + 1 partes iguales.';
        const sol = solHora(c);
        return {
          enunciado: enunHora(c), datos: datosHora(c), dibujo: figHora(c),
          pasos: [
            { tipo: 'pide', texto: 'Piden la hora en este momento.' },
            { tipo: 'datos', texto: `${total[0].toUpperCase()}${total.slice(1)}; ${relTexto(c)}.` },
            { tipo: 'regla', texto: reglaTxt },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: `Comprobación: a las ${hh(c.hora)} ${pasaron(c.P)} y ${faltan(c.F)}; suman ${c.J} h y cumplen lo que dice el enunciado.` },
          ],
          respuesta: [F(hh(c.hora))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el día con «P es k veces F» · 1 una jornada que empieza a otra hora · 2 el
    // día con «P excede a F en d horas». Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Primero el total del tramo; después, las partes.',
      generar(s) {
        const r = azar(s), tipo = ['dia', 'jornada', 'exceso'][s % 3];
        const { c, ops } = conOpciones(() => casoHora(r, tipo, 'ahora'), opcionesHora);
        return { pregunta: enunHora(c), datos: datosHora(c), dibujo: figHora(c), opciones: ops, solucion: solHora(c) };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Lo pasado más lo que falta» ----------
  // Cada ejemplo trae su cuenta (valor) y lo que debe dar (espera): ejemplo() lo comprueba al cargar. Aparte, en el
  // scratchpad e14/rm/ejemplos.py. 1 → 16:00 · 2 → 20:00 · 3 → 6:00 · 4 → 14:00 · 5 → 12:00 · 6 → 13:00 · 7 → 14:24 ·
  // 8 → 17:00 · 9 → 4:00 · 10 → 10:00 · 11 → 14:00 (C) · 12 → 15:00 (A) · 13 → 15:00 (E) · 14 → 21:00 (D) · 15 → 10:30 (B).
  const diaF = (o = {}) => fig(Object.assign({ escena: 'dia', escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: 'un día: 24 h' }, o));
  const jorF = (a, b, rot) => fig({ escena: 'dia', desde: a, hasta: b, escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: rot || `de ${hh(a)} a ${hh(b)}` });
  const H1 = c => hh(c.a + resolverHora(c).P);
  const EJEMPLOS_HORA = [
    ejemplo({ nivel: 1, titulo: 'El doble de lo que falta', caso: 'dia|veces|0|24|2', valor: H1({ rel: 'veces', k: 2, a: 0, b: 24 }), espera: '16:00',
      enunciado: 'Las horas que pasaron del día son el doble de las que faltan para que termine. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA], figura: diaF(),
      solucion: [{ texto: 'Dos partes para lo que pasó y una para lo que falta: el día se parte en 3 partes de 8 h.', ecuacion: [FA, ' = 24 ÷ 3 = 8,   ', P, ' = 16'] },
        { texto: 'Desde las 0:00 pasaron 16 horas.', ecuacion: [F('16:00')] }],
      respuesta: [F('16:00')] }),
    ejemplo({ nivel: 1, titulo: 'Cinco veces lo que falta', caso: 'dia|veces|0|24|5', valor: H1({ rel: 'veces', k: 5, a: 0, b: 24 }), espera: '20:00',
      enunciado: 'Las horas que pasaron del día son el quíntuple de las que faltan. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA, 'Quíntuple: cinco veces.'], figura: diaF(),
      solucion: [{ texto: 'Cinco partes para lo que pasó y una para lo que falta: 6 partes de 4 h.', ecuacion: [FA, ' = 24 ÷ 6 = 4,   ', P, ' = 20'] },
        { texto: 'Pasaron 20 horas desde la medianoche.', ecuacion: [F('20:00')] }],
      respuesta: [F('20:00')] }),
    ejemplo({ nivel: 1, titulo: 'Falta el triple', caso: 'dia|parte|0|24|3', valor: H1({ rel: 'parte', k: 3, a: 0, b: 24 }), espera: '6:00',
      enunciado: 'Las horas que faltan para que termine el día son el triple de las que pasaron. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA], figura: diaF(),
      solucion: [{ texto: 'El triple es lo que falta: tres partes para lo que falta y una para lo que pasó, 4 partes de 6 h.', ecuacion: [P, ' = 24 ÷ 4 = 6,   ', FA, ' = 18'] },
        { texto: 'Pasaron 6 horas: son las 6 de la mañana.', ecuacion: [F('6:00')] }],
      respuesta: [F('6:00')] }),
    ejemplo({ nivel: 1, titulo: 'Cuatro horas de más', caso: 'dia|exceso|0|24|4', valor: H1({ rel: 'exceso', d: 4, a: 0, b: 24 }), espera: '14:00',
      enunciado: 'Las horas que pasaron del día exceden en 4 a las que faltan. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA, 'Exceder en 4: tener 4 más.'], figura: diaF(),
      solucion: [{ texto: 'Sin las 4 horas de más, quedan 20 horas para repartir en dos partes iguales.', ecuacion: [FA, ' = (24 − 4) ÷ 2 = 10,   ', P, ' = 14'] },
        { texto: 'Pasaron 14 horas: son las 2 de la tarde.', ecuacion: [F('14:00')] }],
      respuesta: [F('14:00')] }),
    ejemplo({ nivel: 1, titulo: 'Una jornada a la mitad', caso: 'jornada|veces|8|16|1', valor: H1({ rel: 'veces', k: 1, a: 8, b: 16 }), espera: '12:00',
      enunciado: 'Una jornada de trabajo va de 8:00 a 16:00. Las horas que pasaron desde que empezó son iguales a las que faltan. ¿Qué hora es?',
      datos: [D1_LET], figura: jorF(8, 16),
      solucion: [{ texto: 'La jornada dura 8 horas; si las dos partes son iguales, cada una es la mitad.', ecuacion: [P, ' = ', FA, ' = 8 ÷ 2 = 4'] },
        { texto: 'Cuatro horas después de las 8:00.', ecuacion: ['8 + 4 = 12  →  ', F('12:00')] }],
      respuesta: [F('12:00')] }),
    ejemplo({ nivel: 2, titulo: 'Un turno de ocho horas', caso: 'jornada|veces|7|15|3', valor: H1({ rel: 'veces', k: 3, a: 7, b: 15 }), espera: '13:00',
      enunciado: 'Un turno en el mercado va de 7:00 a 15:00. Las horas que pasaron desde que empezó son el triple de las que faltan. ¿Qué hora es?',
      datos: [D1_LET], figura: jorF(7, 15),
      solucion: [{ texto: 'El turno dura 8 horas: 4 partes de 2 h, tres para lo que pasó y una para lo que falta.', ecuacion: [FA, ' = 8 ÷ 4 = 2,   ', P, ' = 6'] },
        { texto: 'Seis horas después de las 7:00.', ecuacion: ['7 + 6 = 13  →  ', F('13:00')] }],
      respuesta: [F('13:00')] }),
    ejemplo({ nivel: 2, titulo: 'Dos tercios de lo que pasó', caso: 'dia|fraccion|0|24|2/3', valor: H1({ rel: 'fraccion', n: 2, m: 3, a: 0, b: 24 }), espera: '14:24',
      enunciado: 'Las horas que faltan para que termine el día son los 2/3 de las que pasaron. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA, D1_MIN], figura: diaF(),
      solucion: [{ texto: 'Si lo que pasó son 3 partes, lo que falta son 2: el día se parte en 5 partes de 4,8 h.', ecuacion: [P, ' = 3 × 4,8 = 14,4 h'] },
        { texto: '0,4 h son 0,4 × 60 = 24 minutos.', ecuacion: ['14 h 24 min  →  ', F('14:24')] }],
      respuesta: [F('14:24')] }),
    ejemplo({ nivel: 2, titulo: 'Diez horas de más', caso: 'dia|exceso|0|24|10', valor: H1({ rel: 'exceso', d: 10, a: 0, b: 24 }), espera: '17:00',
      enunciado: 'Las horas que pasaron del día exceden en 10 a las que faltan. ¿Qué hora es?',
      datos: [D1_LET, D1_DIA], figura: diaF(),
      solucion: [{ texto: 'Sin las 10 horas de más, quedan 14 horas en dos partes iguales.', ecuacion: [FA, ' = (24 − 10) ÷ 2 = 7,   ', P, ' = 17'] },
        { texto: 'Pasaron 17 horas: son las 5 de la tarde.', ecuacion: [F('17:00')] }],
      respuesta: [F('17:00')] }),
    ejemplo({ nivel: 2, titulo: 'Un turno que cruza la medianoche', caso: 'jornada|veces|20|32|2', valor: H1({ rel: 'veces', k: 2, a: 20, b: 32 }), espera: '4:00',
      enunciado: 'El turno de un vigilante va de 20:00 a 8:00 del día siguiente. Las horas que pasaron desde que empezó son el doble de las que faltan. ¿Qué hora es?',
      datos: [D1_LET], figura: fig({ escena: 'dia', desde: 20, hasta: 32, escala: 'puntas', rotHora: '¿qué hora es?', rotTotal: 'de 20:00 a 8:00' }),
      solucion: [{ texto: 'De 20:00 a 8:00 hay 4 horas hasta la medianoche y 8 después: 12 horas, en 3 partes de 4 h.', ecuacion: [FA, ' = 12 ÷ 3 = 4,   ', P, ' = 8'] },
        { texto: 'Ocho horas después de las 20:00 pasa la medianoche: 20 + 8 = 28, y 28 − 24 = 4.', ecuacion: [F('4:00'), ' del día siguiente'] }],
      respuesta: [F('4:00'), ' del día siguiente'] }),
    ejemplo({ nivel: 2, titulo: 'Lo que falta para el mediodía', caso: 'jornada|parte|6|12|2', valor: H1({ rel: 'fraccion', n: 1, m: 2, a: 6, b: 12 }), espera: '10:00',
      enunciado: 'Son más de las 6:00 y aún no es mediodía. Lo que falta para las 12:00 es la mitad de lo que pasó desde las 6:00. ¿Qué hora es?',
      datos: [D1_LET], figura: jorF(6, 12, 'de 6:00 a 12:00'),
      solucion: [{ texto: 'De 6:00 a 12:00 hay 6 horas. Lo que pasó son 2 partes y lo que falta, 1: 3 partes de 2 h.', ecuacion: [FA, ' = 6 ÷ 3 = 2,   ', P, ' = 4'] },
        { texto: 'Cuatro horas después de las 6:00.', ecuacion: ['6 + 4 = 10  →  ', F('10:00')] }],
      respuesta: [F('10:00')] }),
    ejemplo({ nivel: 3, titulo: 'Dos horas después', caso: 'dia|despues|2|2', letra: 'C', valor: hh(14), espera: '14:00',
      enunciado: 'Si hubieran pasado 2 horas más, lo que faltaría del día sería la mitad de lo que habría pasado. ¿Qué hora es?',
      alternativas: ['16:00', '12:00', '14:00', '18:00', '10:00'], correcta: '14:00',
      datos: [D1_LET, D1_DIA], figura: diaF(),
      solucion: [{ texto: 'Dos horas después, lo que pasó sería el doble de lo que falta: 16 y 8 horas.', ecuacion: ['24 ÷ 3 = 8,   2 × 8 = 16'] },
        { texto: 'Esa hora sería las 16:00; ahora son 2 horas menos.', ecuacion: ['16 − 2 = 14  →  ', F('14:00')] }],
      explica: ['16:00 es la hora de dentro de 2 horas, no la de ahora; 18:00 suma las 2 horas en vez de restarlas.', '12:00 y 10:00 restan 4 y 6 horas: toman de más las 2 horas.'],
      respuesta: [{ negrita: 'C' }, ', ', F('14:00')] }),
    ejemplo({ nivel: 3, titulo: 'La feria del parque', caso: 'jornada|veces|6|18|3', letra: 'A', valor: H1({ rel: 'veces', k: 3, a: 6, b: 18 }), espera: '15:00',
      enunciado: 'La feria del parque abre de 6:00 a 18:00. Las horas que pasaron desde que abrió son el triple de las que faltan para cerrar. ¿Qué hora es?',
      alternativas: ['15:00', '9:00', '18:00', '12:00', '14:00'], correcta: '15:00',
      datos: [D1_LET], figura: jorF(6, 18),
      solucion: [{ texto: 'La feria abre 12 horas: 4 partes de 3 h, tres para lo que pasó.', ecuacion: [FA, ' = 12 ÷ 4 = 3,   ', P, ' = 9'] },
        { texto: 'Nueve horas después de las 6:00.', ecuacion: ['6 + 9 = 15  →  ', F('15:00')] }],
      explica: ['9:00 da las horas que pasaron, sin sumar la apertura; 18:00 reparte el día de 24 horas.', '12:00 deja lo que pasó igual a lo que falta; 14:00 parte las 12 horas en 3 partes y no en 4: toma dos, como si fuera el doble.'],
      respuesta: [{ negrita: 'A' }, ', ', F('15:00')] }),
    ejemplo({ nivel: 3, titulo: 'Tres quintos', caso: 'dia|fraccion|0|24|3/5', letra: 'E', valor: H1({ rel: 'fraccion', n: 3, m: 5, a: 0, b: 24 }), espera: '15:00',
      enunciado: 'Las horas que faltan para que termine el día son los 3/5 de las que pasaron. ¿Qué hora es?',
      alternativas: ['9:00', '14:24', '8:00', '16:00', '15:00'], correcta: '15:00',
      datos: [D1_LET, D1_DIA], figura: diaF(),
      solucion: [{ texto: 'Si lo que pasó son 5 partes, lo que falta son 3: el día se parte en 8 partes de 3 h.', ecuacion: [P, ' = 5 × 3 = 15,   ', FA, ' = 9'] },
        { texto: 'Pasaron 15 horas.', ecuacion: [F('15:00')] }],
      explica: ['9:00 cambia lo que pasó por lo que falta; 14:24 usa 3 partes contra 2, como si fueran los 2/3.', '8:00 parte el día en 3 partes; 16:00 en 3 y toma dos.'],
      respuesta: [{ negrita: 'E' }, ', ', F('15:00')] }),
    ejemplo({ nivel: 3, titulo: 'Desde el mediodía', caso: 'jornada|veces|12|24|3', letra: 'D', valor: H1({ rel: 'veces', k: 3, a: 12, b: 24 }), espera: '21:00',
      enunciado: 'Ya pasó el mediodía. Las horas que pasaron desde las 12:00 son el triple de las que faltan para la medianoche. ¿Qué hora es?',
      alternativas: ['18:00', '9:00', '15:00', '21:00', '20:00'], correcta: '21:00',
      datos: ['P: horas que pasaron desde las 12:00; F: horas que faltan hasta la medianoche.'], figura: jorF(12, 24, 'de 12:00 a 24:00'),
      solucion: [{ texto: 'De 12:00 a 24:00 hay 12 horas: 4 partes de 3 h, tres para lo que pasó.', ecuacion: [FA, ' = 12 ÷ 4 = 3,   ', P, ' = 9'] },
        { texto: 'Nueve horas después del mediodía.', ecuacion: ['12 + 9 = 21  →  ', F('21:00')] }],
      explica: ['18:00 reparte el día entero (18 y 6); 9:00 da las horas que pasaron sin sumar el mediodía.', '15:00 cambia lo que pasó por lo que falta; 20:00 parte las 12 horas en 3 partes.'],
      respuesta: [{ negrita: 'D' }, ', ', F('21:00')] }),
    ejemplo({ nivel: 3, titulo: 'Un examen de tres horas', caso: 'jornada|veces|8.5|11.5|2', letra: 'B', valor: H1({ rel: 'veces', k: 2, a: 8.5, b: 11.5 }), espera: '10:30',
      enunciado: 'Un examen de admisión empezó a las 8:30 y dura 3 horas. Lo que falta para terminar es la mitad de lo que pasó. ¿Qué hora es?',
      alternativas: ['9:30', '10:30', '2:00', '11:00', '10:00'], correcta: '10:30',
      datos: [D1_LET, D1_MIN], figura: jorF(8.5, 11.5, 'de 8:30 a 11:30'),
      solucion: [{ texto: 'Tres horas en 3 partes de 1 h: dos para lo que pasó y una para lo que falta.', ecuacion: [P, ' = 2 h,   ', FA, ' = 1 h'] },
        { texto: 'Dos horas después de las 8:30.', ecuacion: ['8 h 30 min + 2 h  →  ', F('10:30')] }],
      explica: ['9:30 cambia lo que pasó por lo que falta; 2:00 son las horas que pasaron, no la hora.', '11:00 y 10:00 empiezan a contar a las 9:00 o a las 8:00, no a las 8:30.'],
      respuesta: [{ negrita: 'B' }, ', ', F('10:30')] }),
  ];
  queHora.ejemplos = EJEMPLOS_HORA;
  juntar('que-hora-es', EJEMPLOS_HORA, ['dia|veces|0|24|3', 'jornada|veces|7|13|2']);

  // ====================================================================================================================
  // ---------- Idea 2: el ángulo entre las agujas ----------
  // Objeto de la primera pantalla: el reloj de pared del aula (rm-cronos, escena «reloj»). Cambia: la hora y los minutos.
  // · Permanece: la esfera de 12 horas. · Progresa: el horario, que se corre con los minutos. · Se reserva: las 8:20
  // (Predice). · Debe verse: el horario no se queda sobre el número de la hora.
  // Lo que gira cada aguja desde las 12 (en grados) y el ángulo menor entre ellas: la misma cuenta que dibuja la pieza.
  const gM = m => 6 * m, gH = (h, m) => 30 * (h % 12) + m / 2;
  const angulo = (h, m) => { const d = Math.abs(gH(h, m) - gM(m)) % 360; return Math.min(d, 360 - d); };
  const gr = x => `${num(x)}°`;
  const hm = (h, m) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
  const SOL_J2 = [];
  for (let h = 1; h <= 6; h++) for (const m of [0, 15, 30, 45]) if (angulo(h, m) === 75) SOL_J2.push([h, m]);
  if (SOL_J2.length !== 1 || SOL_J2[0][0] !== 3 || SOL_J2[0][1] !== 30) throw new Error('juego de la idea 2: una sola hora');
  const relojF = (h, m, o = {}) => fig({ escena: 'reloj', relojes: [Object.assign({ h, m, rotulo: hm(h, m) }, o)] });
  // El reloj vivo: los grados de cada aguja y el ángulo menor, del motor. Los minutos pueden traer decimales mientras el
  // reloj corre solo; la hora escrita los corta.
  const hmV = (h, m) => `${((h + 11) % 12) + 1}:${String(Math.floor(m + 1e-9)).padStart(2, '0')}`;
  function relojV(h, m, o = {}) {
    const a = Motor.agujas(60 * (h % 12) + m);
    return figV(Object.assign({ escena: 'reloj', horario: a.horario, minutero: a.minutero, menor: a.menor, rotHora: hmV(h, m), rotAngulo: `θ = ${gr(a.menor)}` }, o));
  }
  // Arrastrar el minutero: el dedo da una dirección (gradosDe) y desenrollar la deja en la vuelta más cercana a la hora
  // que ya marcaba, así que pasar por las 12 cambia la hora. minutos(v): minutos desde las 12; valores(total): los
  // controles; [desde, hasta]: los minutos permitidos.
  const arrastreMinutero = (minutos, valores, desde, hasta) => ({
    id: 'minutero', etiqueta: 'La punta del minutero', color: 'c-o',
    donde: v => { const { cx, cy, R } = geoV().reloj; return ptoV(cx, cy, R * 0.84, Motor.agujas(minutos(v)).minutero); },
    mover: (p, v) => {
      const { cx, cy } = geoV().reloj;
      if (Math.hypot(p.x - cx, p.y - cy) < 8) return {};
      const total = Math.round(Motor.desenrollar(Motor.gradosDe(p.x - cx, p.y - cy) / 6, 60, minutos(v)));
      return valores(Math.max(desde, Math.min(hasta, total)));
    },
  });
  const D2_VUELTAS = ['Minutero: una vuelta, 360°, en 60 min.', 'Horario: una vuelta, 360°, en 12 h.'];
  const D2_LET = 'H: la hora; M: los minutos; θ: el ángulo menor entre las agujas.';
  const D2_MENOR = 'Ángulo menor: el que no pasa de 180°; el mayor es 360° menos el menor.';
  function casoAng(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const h = r.ent(1, 12), m = cual === 'ahora' ? r.ent(1, 11) * 5 - (r() < 0.5 ? 0 : 1) : r.ent(2, 58);
      if (m % 15 === 0 || m <= 0) continue;
      const c = { tipo, h, m };
      if (tipo === 'despues') {
        const dur = r.elegir([35, 50, 75, 95, 110, 130, 145]), tot = h * 60 + m + dur;
        c.dur = dur; c.h2 = Math.floor(tot / 60) % 12 || 12; c.m2 = tot % 60;
        if (c.m2 % 15 === 0) continue;
      }
      const hf = tipo === 'despues' ? c.h2 : h, mf = tipo === 'despues' ? c.m2 : m;
      c.hf = hf; c.mf = mf; c.menor = angulo(hf, mf);
      if (c.menor < 5 || c.menor > 175) continue;
      c.valor = tipo === 'mayor' ? 360 - c.menor : c.menor;
      c.clave = `${tipo}|${h}|${m}|${c.dur || 0}`;
      if (usado('angulo-agujas', c.clave) || usado('angulo-agujas', `menor|${hf}|${mf}|0`)) continue;
      return c;
    }
    throw new Error('casoAng');
  }
  const durTxt = x => (x >= 60 ? `${Math.floor(x / 60)} h${x % 60 ? ` ${x % 60} min` : ''}` : `${x} min`);
  function enunAng(c) {
    if (c.tipo === 'despues') return `Un reloj de pared marca las ${hm(c.h, c.m)}. ¿Qué ángulo menor formarán sus agujas dentro de ${durTxt(c.dur)}?`;
    return `¿Qué ángulo ${c.tipo === 'mayor' ? 'mayor' : 'menor'} forman las agujas de un reloj a las ${hm(c.h, c.m)}?`;
  }
  const datosAng = c => [D2_VUELTAS[0], D2_VUELTAS[1], D2_MENOR].concat(c.tipo === 'despues' ? [D1_MIN] : []);
  const figAng = c => relojF(c.h, c.m);
  function opcionesAng(c) {
    const fijo = (() => { const d = Math.abs(30 * (c.hf % 12) - gM(c.mf)) % 360; return Math.min(d, 360 - d); })();
    const uno = (() => { const d = Math.abs(30 * (c.hf % 12) + c.mf - gM(c.mf)) % 360; return Math.min(d, 360 - d); })();
    const ds = [];
    if (c.tipo === 'mayor') {
      ds.push({ id: 'menor', texto: gr(c.menor), error: 'R-E10', siFuera: `${gr(c.menor)} es el ángulo menor; se pide el mayor, que es lo que falta para la vuelta: 360° − ${gr(c.menor)}.` });
      ds.push({ id: 'fijo', texto: gr(360 - fijo), error: 'R-E06', siFuera: `Dejaste el horario quieto sobre el ${c.hf % 12 || 12}: así sale ${gr(360 - fijo)}. Pero en ${c.mf} minutos el horario avanzó ${gr(c.mf / 2)}.` });
      ds.push({ id: 'fijo-menor', texto: gr(fijo), error: 'R-E06', siFuera: `Ese es el ángulo menor con el horario quieto sobre el número. El horario avanza con los minutos, y se pide el mayor.` });
    } else {
      ds.push({ id: 'fijo', texto: gr(fijo), error: 'R-E06', siFuera: `Dejaste el horario quieto sobre el ${c.hf % 12 || 12}: así sale ${gr(fijo)}. Pero en ${c.mf} minutos el horario avanzó ${gr(c.mf / 2)}.` });
      ds.push({ id: 'mayor', texto: gr(360 - c.menor), error: 'R-E10', siFuera: `${gr(360 - c.menor)} es el ángulo mayor, el de la otra vuelta. Se pide el menor, el que no pasa de 180°.` });
      ds.push({ id: 'uno', texto: gr(uno), error: 'R-E08', siFuera: `Contaste que el horario avanza 1° por minuto, pero avanza 30° por hora: medio grado por minuto.` });
      if (c.tipo === 'despues') ds.unshift({ id: 'antes', texto: gr(angulo(c.h, c.m)), error: 'R-E13', siFuera: `${gr(angulo(c.h, c.m))} es el ángulo a las ${hm(c.h, c.m)}, la hora de ahora. Se pide dentro de ${durTxt(c.dur)}, a las ${hm(c.hf, c.mf)}.` });
    }
    return opcionesTexto(gr(c.valor), ds);
  }
  function solAng(c) {
    const pre = c.tipo === 'despues' ? `${hm(c.h, c.m)} más ${durTxt(c.dur)} son las ${hm(c.hf, c.mf)}. ` : '';
    const d = Math.abs(gH(c.hf, c.mf) - gM(c.mf));
    return { texto: `${pre}Minutero: 6 × ${c.mf} = ${gM(c.mf)}°. Horario: 30 × ${c.hf % 12} + ${c.mf} ÷ 2 = ${gr(gH(c.hf, c.mf))}.${d > 180 ? ` La diferencia, ${gr(d)}, pasa de 180°: el menor es 360° − ${gr(d)}.` : ''}`,
      ecuacion: c.tipo === 'mayor' ? [TH, ` = ${gr(c.menor)},  mayor = 360° − ${gr(c.menor)} = `, F(gr(c.valor))] : [TH, ' = ', F(gr(c.valor))] };
  }
  const anguloAgujas = {
    id: 'angulo-agujas',
    titulo: 'El horario también camina',
    pregunta: '¿Qué ángulo forman las agujas a una hora dada?',
    temas: ['Ángulo entre las agujas del reloj'],
    pieza: PZ,
    aprendizaje: 'El minutero gira 6° por minuto y el horario 0,5° por minuto: el horario se corre del número según los minutos.',
    actividad: 'Mover la hora y los minutos del reloj del aula y medir el ángulo.',
    lee: {
      tarjetas: [
        { titulo: 'El reloj del aula', texto: 'El reloj de pared del aula tiene dos agujas. El minutero, largo, da una vuelta entera en una hora. El horario, corto, da una vuelta en 12 horas.',
          pieza: PZ, dibujo: relojF(3, 0) },
        { titulo: 'Las letras', texto: ['En esta idea, ', HH, ' es la hora, ', MM, ' los minutos y ', TH, ' el ángulo menor entre las dos agujas.'] },
        { titulo: 'Los grados de la esfera', texto: 'La esfera es la cara del reloj, con los 12 números. Una vuelta tiene 360°. Los 12 números la reparten en partes iguales: de un número al siguiente hay 30°. Entre los dos ángulos que forman las agujas, se suele pedir el menor.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los minutos y mira el horario, la aguja corta. ¿Se queda quieto sobre el número de la hora?' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'Arrastra el minutero del reloj del aula, o cambia la hora y los minutos. El arco carmín marca el ángulo menor.',
      mision: {
        texto: 'Haz que las agujas formen un ángulo de 75°.',
        logrado: v => Motor.angulo({ H: v.h, M: v.m }).menor === 75,
        bien: ['Las 3:30: el horario va entre el 3 y el 4.'],
      },
      voz: 'Mira dónde queda el horario.',
      leyenda: [
        { s: MM, t: 'los minutos (el minutero, naranja)' },
        { s: HH, t: 'la hora (el horario, turquesa)' },
        { s: TH, t: 'el ángulo menor (carmín)' },
      ],
      controles: [
        { id: 'h', etiqueta: 'Hora H', min: 1, max: 6, paso: 1, inicio: 2, decimales: 0, color: 'c-i' },
        { id: 'm', etiqueta: 'Minutos M', min: 0, max: 59, paso: 1, inicio: 0, decimales: 0, color: 'c-o' },
      ],
      // Con el dedo, el minutero da vueltas y la hora cambia al pasar por las 12, entre la 1:00 y las 6:59.
      arrastres: [arrastreMinutero(v => 60 * v.h + v.m, t => ({ h: Math.floor(t / 60), m: t % 60 }), 60, 6 * 60 + 59)],
      dibujo: v => relojV(v.h, v.m),
      lectura: v => { const a = Motor.agujas(60 * v.h + v.m); return [`horario a ${gr(a.horario)}, minutero a ${gr(a.minutero)}: `, TH, ` = ${gr(a.menor)}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: '¿Qué ángulo menor forman las agujas del reloj a las 8:20?',
      datos: D2_VUELTAS,
      voz: 'Piensa dónde está el horario a las 8:20.',
      opciones: [
        { id: 'fijo', texto: '120°', error: 'R-E06', siFuera: 'Con el horario quieto sobre el 8 saldrían 120°. Pero en 20 minutos el horario avanza un tercio del camino hacia el 9.' },
        { id: 'c', texto: '130°', correcta: true },
        { id: 'uno', texto: '140°', error: 'R-E08', siFuera: 'Contaste que el horario avanza 1° por minuto: 240 + 20 = 260, y 260 − 120 = 140. Pero avanza 30° en una hora, medio grado por minuto.' },
        { id: 'mayor', texto: '230°', error: 'R-E10', siFuera: 'Ese es el ángulo de la otra vuelta, que pasa de 180°. Se pide el menor.' },
      ],
      dibujo: relojF(8, 20),
      // Lo que revela gira solo: las agujas salen de las 8:00 y el horario se corre los 10° de los 20 minutos.
      revelar: relojV(8, 20, { anima: { horario: Motor.agujas(8 * 60).horario, minutero: 0 }, fantasmaH: Motor.agujas(8 * 60).horario, rotAngulo: 'θ = 130°', anguloSeguro: true }),
      coincide: 'Coincide: el horario no está sobre el 8, sino 10° más allá, a un tercio del camino al 9.',
      noCoincide: 'Revisemos cuánto avanzó el horario en 20 minutos.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'reloj', relojes: [[{ h: 8, m: 20, rotulo: '8:20', fantasmaH: 8 }], [{ h: 8, m: 20, rotulo: '8:20', fantasmaH: 8 }], [{ h: 8, m: 20, rotulo: '8:20', arco: { t: '130°', papel: 'seguro' } }]] },
      voz: 'Primero el minutero; después, el horario.',
      pasos: [
        { estado: { corte: 0 }, texto: 'El minutero gira 6° por minuto: a los 20 minutos está sobre el 4, a 120° de las 12.', ecuacion: ['minutero: 6 × 20 = 120°'] },
        { estado: { corte: 1 }, texto: 'El horario gira 30° por hora, medio grado por minuto. A las 8 estaba en 240°, y en 20 minutos avanzó 10° más.', ecuacion: ['horario: 30 × 8 + 20 ÷ 2 = 250°'] },
        { estado: { corte: 2 }, texto: 'El ángulo entre las agujas es la diferencia. Como no pasa de 180°, ese es el menor.', ecuacion: [TH, ' = 250° − 120° = ', F('130°')] },
      ],
    },
    regla: {
      texto: 'Desde las 12, el minutero avanza 6° por minuto, y el horario, 30° por hora y medio grado por minuto. El ángulo es la diferencia entre las dos posiciones. Cada minuto, el minutero le descuenta 6° − 0,5° = 5,5° al horario. Si la diferencia pasa de 180°, el menor es 360° menos ella.',
      ecuacion: [TH, ' = ', { abs: ['30', HH, ' + ', MM, ' ÷ 2 − 6', MM] }, '   ·   ', TH, ' = ', { abs: ['30', HH, ' − 5,5', MM] }],
      dibujo: relojF(8, 20, { arco: { t: '130°', papel: 'angulo' } }),
      condicion: 'H va de 0 a 11 (las 12 cuentan como 0) y M de 0 a 59; si sale más de 180°, se toma 360° menos eso.',
      voz: 'El horario se corre medio grado por minuto.',
    },
    // En el mundo: Karim, Lützenkirchen, Khedr y Khalil (2017), «Why is 10 past 10 the default setting for clocks and
    // watches in advertisements? A psychological experiment», Frontiers in Psychology 8:1410. Las fotos a las 10:10
    // provocaron emociones más positivas. La pregunta usa la regla con otra hora (10:10: 305° − 60° = 245°, menor 115°).
    mundo: {
      hecho: 'Los relojes de los anuncios marcan las 10:10',
      parrafos: [
        'En casi todas las fotos de relojes de pulsera, las agujas marcan las 10:10. Así forman una V abierta, que deja ver la marca escrita bajo el 12.',
        'En 2017, un grupo de psicólogos mostró fotos de relojes a distintas horas, y las de las 10:10 despertaron emociones más positivas en quienes las miraban.',
      ],
      pregunta: {
        texto: '¿Qué ángulo menor forman las agujas a las 10:10?',
        opciones: [
          { id: 'fijo', texto: '120°', error: 'R-E06', siFuera: 'Con el horario quieto sobre el 10 saldrían 120°. Pero en 10 minutos el horario avanzó 5° hacia el 11.' },
          { id: 'c', texto: '115°', correcta: true },
          { id: 'suma', texto: '125°', error: 'R-E08', siFuera: 'El horario avanzó 5°, pero hacia el 11: se acerca al minutero, así que el ángulo se achica en vez de crecer.' },
          { id: 'mayor', texto: '245°', error: 'R-E10', siFuera: 'Ese es el ángulo de la otra vuelta, que pasa de 180°. Se pide el menor.' },
        ],
        porque: 'El minutero está a 60° de las 12 y el horario, a 30 × 10 + 10 ÷ 2 = 305°. La diferencia es 245°, y el ángulo menor es 360° − 245° = 115°.',
      },
      fuente: 'Karim y otros (2017), Frontiers in Psychology: por qué los relojes de los anuncios marcan las 10:10.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['menor', 'mayor', 'despues'][s % 3], c = casoAng(r, tipo, 'resuelve');
        const sol = solAng(c);
        return {
          enunciado: enunAng(c), datos: datosAng(c), dibujo: figAng(c),
          pasos: [
            { tipo: 'pide', texto: `Piden el ángulo ${c.tipo === 'mayor' ? 'mayor' : 'menor'} entre las agujas${c.tipo === 'despues' ? `, dentro de ${durTxt(c.dur)}` : ''}.` },
            { tipo: 'datos', texto: `${c.tipo === 'despues' ? `Ahora son las ${hm(c.h, c.m)}; a esa hora se suman ${durTxt(c.dur)}` : `Son las ${hm(c.h, c.m)}`}. El minutero gira 6° por minuto y el horario, 30° por hora.` },
            { tipo: 'regla', texto: 'El horario también avanza con los minutos: medio grado por minuto. El ángulo es la diferencia entre las dos agujas.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: `Comprobación: a las ${hm(c.hf, c.mf)} el horario está entre el ${c.hf % 12 || 12} y el ${(c.hf % 12) + 1}, corrido ${gr(c.mf / 2)} del número; el arco entre las agujas mide ${gr(c.menor)}.` },
          ],
          respuesta: [F(gr(c.valor))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 el ángulo menor · 1 el ángulo mayor · 2 el ángulo dentro de un tiempo.
    ahoraTu: {
      pieza: PZ,
      voz: 'Ubica cada aguja desde las 12.',
      generar(s) {
        const r = azar(s), tipo = ['menor', 'mayor', 'despues'][s % 3];
        const { c, ops } = conOpciones(() => casoAng(r, tipo, 'ahora'), opcionesAng);
        return { pregunta: enunAng(c), datos: datosAng(c), dibujo: figAng(c), opciones: ops, solucion: solAng(c) };
      },
    },
  };

  // ---------- Ejemplos de «El horario también camina» ----------
  // Cada uno con su cuenta (angulo) y lo que debe dar (espera), comprobado al cargar.
  const SOL2 = (h, m, texto) => [{ texto: texto || `El minutero está a 6 × ${m} = ${gM(m)}° y el horario, a 30 × ${h % 12} + ${m} ÷ 2 = ${gr(gH(h, m))}.`, ecuacion: [TH, ' = ', F(gr(angulo(h, m)))] }];
  const EJEMPLOS_ANG = [
    ejemplo({ nivel: 1, titulo: 'Las tres en punto', caso: 'menor|3|0|0', valor: angulo(3, 0), espera: 90,
      enunciado: '¿Qué ángulo menor forman las agujas a las 3:00?', datos: D2_VUELTAS, figura: relojF(3, 0),
      solucion: [{ texto: 'En punto, el minutero está en el 12 y el horario justo en el 3: tres espacios de 30°.', ecuacion: ['3 × 30° = ', F('90°')] }],
      respuesta: [TH, ' = ', F('90°')] }),
    ejemplo({ nivel: 1, titulo: 'Las nueve y media', caso: 'menor|9|30|0', valor: angulo(9, 30), espera: 105,
      enunciado: '¿Qué ángulo menor forman las agujas a las 9:30?', datos: D2_VUELTAS, figura: relojF(9, 30),
      solucion: [{ texto: 'El minutero está en el 6, a 180°. El horario va a mitad de camino del 9 al 10: 30 × 9 + 15 = 285°.', ecuacion: [TH, ' = 285° − 180° = ', F('105°')] }],
      respuesta: [TH, ' = ', F('105°')] }),
    ejemplo({ nivel: 1, titulo: 'Las cuatro y veinte', caso: 'menor|4|20|0', valor: angulo(4, 20), espera: 10,
      enunciado: '¿Qué ángulo menor forman las agujas a las 4:20?', datos: D2_VUELTAS, figura: relojF(4, 20),
      solucion: [{ texto: 'El minutero está en el 4, a 120°. El horario ya pasó el 4: 30 × 4 + 10 = 130°.', ecuacion: [TH, ' = 130° − 120° = ', F('10°')] }],
      respuesta: [TH, ' = ', F('10°')] }),
    ejemplo({ nivel: 1, titulo: 'Las dos y cuarenta', caso: 'menor|2|40|0', valor: angulo(2, 40), espera: 160,
      enunciado: '¿Qué ángulo menor forman las agujas a las 2:40?', datos: D2_VUELTAS, figura: relojF(2, 40),
      solucion: [{ texto: 'El minutero está en el 8, a 240°. El horario, a 30 × 2 + 20 = 80°.', ecuacion: [TH, ' = 240° − 80° = ', F('160°')] }],
      respuesta: [TH, ' = ', F('160°')] }),
    ejemplo({ nivel: 1, titulo: 'Las doce y media', caso: 'menor|12|30|0', valor: angulo(12, 30), espera: 165,
      enunciado: '¿Qué ángulo menor forman las agujas a las 12:30?', datos: D2_VUELTAS, figura: relojF(12, 30),
      solucion: [{ texto: 'El minutero está en el 6, a 180°. El horario se corrió 15° desde el 12.', ecuacion: [TH, ' = 180° − 15° = ', F('165°')] }],
      respuesta: [TH, ' = ', F('165°')] }),
    ejemplo({ nivel: 2, titulo: 'Las siete y veinticuatro', caso: 'menor|7|24|0', valor: angulo(7, 24), espera: 78,
      enunciado: '¿Qué ángulo menor forman las agujas a las 7:24?', datos: D2_VUELTAS, figura: relojF(7, 24),
      solucion: SOL2(7, 24, 'El minutero está a 6 × 24 = 144°. El horario, a 30 × 7 + 12 = 222°. La diferencia es 78°.'),
      respuesta: [TH, ' = ', F('78°')] }),
    ejemplo({ nivel: 2, titulo: 'Las once y cincuenta', caso: 'menor|11|50|0', valor: angulo(11, 50), espera: 55,
      enunciado: '¿Qué ángulo menor forman las agujas a las 11:50?', datos: D2_VUELTAS, figura: relojF(11, 50),
      solucion: SOL2(11, 50, 'El minutero está a 6 × 50 = 300°. El horario, a 30 × 11 + 25 = 355°. La diferencia es 55°.'),
      respuesta: [TH, ' = ', F('55°')] }),
    ejemplo({ nivel: 2, titulo: 'El ángulo mayor', caso: 'mayor|5|10|0', valor: 360 - angulo(5, 10), espera: 265,
      enunciado: '¿Qué ángulo mayor forman las agujas a las 5:10?', datos: D2_VUELTAS.concat([D2_MENOR]), figura: relojF(5, 10),
      solucion: [{ texto: 'El minutero está a 60° y el horario, a 30 × 5 + 5 = 155°: el menor mide 95°.', ecuacion: ['155° − 60° = 95°'] },
        { texto: 'El mayor es lo que falta para la vuelta.', ecuacion: ['360° − 95° = ', F('265°')] }],
      respuesta: [F('265°')] }),
    ejemplo({ nivel: 2, titulo: 'La una y treinta y seis', caso: 'menor|1|36|0', valor: angulo(1, 36), espera: 168,
      enunciado: '¿Qué ángulo menor forman las agujas a la 1:36?', datos: D2_VUELTAS, figura: relojF(1, 36),
      solucion: SOL2(1, 36, 'El minutero está a 6 × 36 = 216°. El horario, a 30 + 18 = 48°. La diferencia es 168°, que no pasa de 180°.'),
      respuesta: [TH, ' = ', F('168°')] }),
    ejemplo({ nivel: 2, titulo: 'Después del recreo', caso: 'despues|9|50|50', valor: angulo(10, 40), espera: 80,
      enunciado: 'El recreo empieza a las 9:50 y dura 50 minutos. ¿Qué ángulo menor forman las agujas cuando termina?', datos: D2_VUELTAS.concat([D1_MIN]), figura: relojF(9, 50),
      solucion: [{ texto: '9:50 más 50 minutos son las 10:40.', ecuacion: ['50 + 50 = 100 min = 1 h 40 min'] },
        { texto: 'A las 10:40, el minutero está a 240° y el horario, a 30 × 10 + 20 = 320°.', ecuacion: [TH, ' = 320° − 240° = ', F('80°')] }],
      respuesta: [TH, ' = ', F('80°')] }),
    ejemplo({ nivel: 3, titulo: 'Las diez y veinticinco', caso: 'menor|10|25|0', letra: 'A', valor: angulo(10, 25), espera: 162.5,
      enunciado: '¿Qué ángulo menor forman las agujas a las 10:25?', datos: D2_VUELTAS,
      alternativas: ['162,5°', '150°', '197,5°', '175°', '160°'], correcta: '162,5°', figura: relojF(10, 25),
      solucion: SOL2(10, 25, 'El minutero está a 6 × 25 = 150°. El horario, a 30 × 10 + 12,5 = 312,5°. La diferencia es 162,5°.'),
      explica: ['150° deja quieto el horario sobre el 10; 197,5° es el ángulo mayor.', '175° hace avanzar el horario 1° por minuto; 160° redondea el avance del horario a 10°.'],
      respuesta: [{ negrita: 'A' }, ', ', F('162,5°')] }),
    ejemplo({ nivel: 3, titulo: 'Al terminar la clase', caso: 'despues|2|15|110', letra: 'C', valor: angulo(4, 5), espera: 92.5,
      enunciado: 'Una clase empieza a las 2:15 y dura 1 h 50 min. ¿Qué ángulo menor forman las agujas al terminar?', datos: D2_VUELTAS.concat([D1_MIN]),
      alternativas: ['90°', '22,5°', '92,5°', '267,5°'], correcta: '92,5°', figura: relojF(2, 15),
      solucion: [{ texto: '2:15 más 1 h 50 min: 3:15 más 50 minutos, las 4:05.', ecuacion: ['15 + 50 = 65 min = 1 h 5 min'] },
        { texto: 'A las 4:05, el minutero está a 30° y el horario, a 120 + 2,5 = 122,5°.', ecuacion: [TH, ' = 122,5° − 30° = ', F('92,5°')] }],
      explica: ['90° deja el horario sobre el 4; 22,5° es el ángulo a las 2:15, al empezar; 267,5° es el mayor.'],
      respuesta: [{ negrita: 'C' }, ', ', F('92,5°')] }),
    ejemplo({ nivel: 3, titulo: 'Dos ángulos de la misma hora', caso: 'dif|6|20|40', letra: 'E', valor: angulo(6, 20) - angulo(6, 40), espera: 30,
      enunciado: '¿Cuántos grados más mide el ángulo menor entre las agujas a las 6:20 que a las 6:40?', datos: D2_VUELTAS,
      alternativas: ['0°', '60°', '40°', '70°', '30°'], correcta: '30°',
      solucion: [{ texto: 'A las 6:20: horario en 190°, minutero en 120°, ángulo de 70°.', ecuacion: ['190° − 120° = 70°'] },
        { texto: 'A las 6:40: horario en 200°, minutero en 240°, ángulo de 40°.', ecuacion: ['240° − 200° = 40°', '   70° − 40° = ', F('30°')] }],
      explica: ['0° cree que las dos horas son simétricas, pero el horario se corrió 10° entre una y otra; 60° hace avanzar el horario 1° por minuto: 80° y 20°.', '40° y 70° son cada uno de los dos ángulos, no su diferencia.'],
      respuesta: [{ negrita: 'E' }, ', ', F('30°')] }),
    ejemplo({ nivel: 3, titulo: 'El horario a mitad de camino', caso: 'menor|7|30|0', letra: 'D', valor: angulo(7, 30), espera: 45,
      enunciado: 'El horario está justo a mitad de camino entre el 7 y el 8. ¿Qué ángulo menor forman las agujas?', datos: D2_VUELTAS,
      alternativas: ['30°', '60°', '315°', '45°'], correcta: '45°',
      solucion: [{ texto: 'El horario a mitad de camino quiere decir que pasó media hora: son las 7:30, y el minutero está en el 6, a 180°.', ecuacion: ['horario: 210° + 15° = 225°'] },
        { texto: 'La diferencia entre las agujas.', ecuacion: [TH, ' = 225° − 180° = ', F('45°')] }],
      explica: ['30° pone el horario sobre el 7, y 60° sobre el 8; 315° es el ángulo mayor.'],
      respuesta: [{ negrita: 'D' }, ', ', F('45°')] }),
    ejemplo({ nivel: 3, titulo: 'El mayor de las 12:30', caso: 'mayor|12|30|0', letra: 'B', valor: 360 - angulo(12, 30), espera: 195,
      enunciado: '¿Qué ángulo mayor forman las agujas a las 12:30?', datos: D2_VUELTAS.concat([D2_MENOR]),
      alternativas: ['180°', '195°', '165°', '210°'], correcta: '195°', figura: relojF(12, 30),
      solucion: [{ texto: 'El minutero está en el 6 y el horario se corrió 15° desde el 12: el menor mide 165°.', ecuacion: ['180° − 15° = 165°'] },
        { texto: 'El mayor completa la vuelta.', ecuacion: ['360° − 165° = ', F('195°')] }],
      explica: ['180° deja el horario sobre el 12; 165° es el ángulo menor; 210° corre el horario 30°, una hora entera.'],
      respuesta: [{ negrita: 'B' }, ', ', F('195°')] }),
  ];
  anguloAgujas.ejemplos = EJEMPLOS_ANG;
  juntar('angulo-agujas', EJEMPLOS_ANG, ['menor|8|20|0', 'menor|3|30|0']);

  // ====================================================================================================================
  // ---------- Idea 3: la hora que pide un ángulo ----------
  // Objeto de la primera pantalla: el mismo reloj, desde las 3:00 (rm-cronos, «reloj»). Cambia: los minutos, de uno en
  // uno. · Permanece: la hora, las 3. · Progresa: el arco entre las agujas, que se achica. · Se reserva: la primera vez
  // que se juntan después de las 12:00 (Predice). · Debe verse: el minutero alcanza al horario un poco después del número.
  // Minutos después de las H en punto (en onceavos: n/11) para que las agujas formen θ: antes de que el minutero pase al
  // horario, 2(30H − θ)/11; después, 2(30H + θ)/11. Se guardan en onceavos para escribirlos sin redondear.
  const onceavos = (h, th, signo) => 2 * (30 * (h % 12) + signo * th);   // numerador sobre 11
  const mixto = (n, den = 11) => { const q = Math.floor(n / den), r = n - q * den; return r ? `${q} ${r}/${den}` : `${q}`; };
  const horaMix = (h, n, den = 11) => `${h} h ${mixto(n, den)} min`;
  const SOL_J3 = Array.from({ length: 31 }, (_, m) => m).filter(m => angulo(3, m) < 3);
  if (SOL_J3.length !== 1 || SOL_J3[0] !== 16) throw new Error('juego de la idea 3: un solo minuto');
  const D3_GANA = 'En un minuto, el minutero gira 6° y el horario, 0,5°.';
  // Los minutos (en onceavos) que piden un ángulo θ entre las H y las H + 1, en orden; vacío si no hay.
  function veces(h, th) {
    const xs = [];
    for (const sg of [-1, 1]) { const n = onceavos(h, th, sg); if (n >= 0 && n < 660 && !xs.includes(n)) xs.push(n); }
    return xs.sort((a, b) => a - b);
  }
  function casoHoraAng(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const h = 2 * r.ent(0, 5) + (cual === 'ahora' ? 1 : 2);
      if (h > 11) continue;
      let th, cual2 = 0;
      if (tipo === 'juntas') th = 0;
      else if (tipo === 'opuestas') th = 180;
      else { th = r.elegir(cual === 'ahora' ? [30, 60, 90, 120, 150] : [40, 70, 100, 110, 140]); cual2 = r() < 0.5 ? 0 : 1; }
      const vs = veces(h, th);
      if (vs.length === 0 || (tipo === 'angulo' && vs.length < 2) || vs[0] === 0) continue;
      const n = vs[Math.min(cual2, vs.length - 1)];
      if (n % 11 === 0) continue;
      const c = { tipo, h, th, n, cual: cual2, vs };
      c.clave = `${tipo}|${h}|${th}|${cual2}`;
      if (usado('hora-por-angulo', c.clave)) continue;
      return c;
    }
    throw new Error('casoHoraAng');
  }
  const lasH = h => (h % 12 === 1 ? 'la 1' : `las ${h}`);
  function enunHoraAng(c) {
    if (c.tipo === 'juntas') return `¿A qué hora, entre ${lasH(c.h)} y las ${c.h + 1}, se juntan las agujas del reloj?`;
    if (c.tipo === 'opuestas') return `¿A qué hora, entre ${lasH(c.h)} y las ${c.h + 1}, las agujas del reloj quedan opuestas, en línea recta?`;
    return `¿A qué hora, entre ${lasH(c.h)} y las ${c.h + 1}, las agujas forman un ángulo de ${c.th}° por ${c.cual ? 'segunda' : 'primera'} vez?`;
  }
  const datosHoraAng = c => [D3_GANA].concat(c.tipo === 'opuestas' ? ['Opuestas: separadas 180°.'] : []);
  const figHoraAng = c => relojF(c.h, 0);
  function opcionesHoraAng(c) {
    const ds = [], sg = c.n === onceavos(c.h, c.th, 1) ? 1 : -1, gan = 30 * (c.h % 12) + sg * c.th;
    // Horario quieto: el minutero solo tiene que llegar donde estaba el horario a las H en punto (6° por minuto).
    if (entero(gan / 6 * 3)) ds.push({ id: 'fijo', texto: horaMix(c.h, gan / 6 * 3, 3), error: 'R-E06', siFuera: `Dejaste el horario quieto: el minutero llega a esa marca en ${mixto(gan / 6 * 3, 3)} minutos, pero para entonces el horario ya avanzó.` });
    ds.push({ id: 'suma', texto: horaMix(c.h, gan * 2, 13), error: 'R-E08', siFuera: 'Sumaste lo que giran las dos agujas (6,5° por minuto), pero el minutero solo gana la diferencia: 6° − 0,5° = 5,5° por minuto.' });
    const otra = c.vs.find(x => x !== c.n);
    if (otra !== undefined) ds.push({ id: 'otra', texto: horaMix(c.h, otra), error: 'R-E11', siFuera: `A esa hora también hay ${c.th}° entre las agujas, pero es la ${otra > c.n ? 'segunda' : 'primera'} vez, no la que se pide.` });
    if (c.tipo === 'opuestas' && gan !== 180) ds.push({ id: 'solo180', texto: horaMix(c.h, 360), error: 'R-E06', siFuera: `Hiciste ganar al minutero solo los 180°, sin contar los ${30 * c.h}° que le llevaba el horario a ${lasH(c.h)} en punto.` });
    if (c.tipo === 'juntas') ds.push({ id: 'siguiente', texto: horaMix(c.h + 1, onceavos(c.h + 1, 0, 1)), error: 'R-E11', siFuera: `Esa es la vez siguiente, entre ${lasH(c.h + 1)} y las ${c.h + 2}; se pide la que cae entre ${lasH(c.h)} y las ${c.h + 1}.` });
    return opcionesTexto(horaMix(c.h, c.n), ds);
  }
  function solHoraAng(c) {
    const sg = c.n === onceavos(c.h, c.th, 1) ? 1 : -1, gan = 30 * (c.h % 12) + sg * c.th;
    const que = c.th === 0 ? `los ${30 * c.h}° que le lleva el horario` : sg < 0 ? `${30 * c.h}° − ${c.th}° = ${gan}°, para quedar ${c.th}° detrás del horario` : `${30 * c.h}° + ${c.th}° = ${gan}°, para quedar ${c.th}° delante del horario`;
    return { texto: `A ${lasH(c.h)} en punto el horario le lleva ${30 * c.h}° al minutero, que gana 5,5° por minuto. Tiene que ganar ${que}.`,
      ecuacion: [MM, ` = ${gan} ÷ 5,5 = `, { frac: [String(c.n), '11'] }, '\u00a0\u00a0→\u00a0\u00a0', F(horaMix(c.h, c.n).replace(/ /g, '\u00a0'))] };
  }
  const relojMix = (h, n, o = {}) => fig({ escena: 'reloj', relojes: [Object.assign({ h, m: n / 11, rotulo: `${h}:${String(Math.floor(n / 11)).padStart(2, '0')} y ${n % 11}/11` }, o)] });
  const horaAngulo = {
    id: 'hora-por-angulo',
    titulo: 'La hora que pide un ángulo',
    pregunta: '¿A qué hora forman las agujas un ángulo dado?',
    temas: ['Hora que marca un ángulo entre las agujas'],
    pieza: PZ,
    aprendizaje: 'El minutero le gana al horario 5,5° por minuto; los minutos salen de dividir entre 5,5 los grados que debe ganar.',
    actividad: 'Avanzar el minutero desde las 3:00 hasta alcanzar al horario.',
    lee: {
      tarjetas: [
        { titulo: 'Una carrera en el reloj', texto: 'A las 3:00, el minutero está en el 12 y el horario en el 3, 90° adelante. Desde ahí los dos giran en el mismo sentido, pero el minutero va mucho más rápido. Cuando lo alcanza, las agujas quedan superpuestas.',
          pieza: PZ, dibujo: relojF(3, 0) },
        { titulo: 'Qué se busca', texto: ['Ahora se conoce el ángulo ', TH, ' y se buscan los minutos ', MM, ' después de la hora en punto. Una hora puede tener dos momentos con el mismo ángulo: uno antes y otro después de que el minutero pase al horario.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Avanza los minutos de uno en uno y mira cómo se achica el arco carmín. Fíjate dónde está el horario cuando el minutero llega al 3.' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'A las 3:00 el minutero sale a alcanzar al horario. Mira la carrera, o arrastra tú el minutero.',
      mision: {
        texto: 'Deja las agujas a menos de 3° una de la otra.',
        logrado: v => Motor.angulo({ H: 3, M: v.m }).menor < 3,
        bien: ['Las 3:16: a 2°. El minutero pasó el 3, pero el horario sigue delante.'],
      },
      voz: 'El horario también se mueve.',
      leyenda: [
        { s: MM, t: 'el minutero y lo que giró (naranja)' },
        { s: 'horario', t: 'la aguja corta y lo que giró (turquesa)' },
        { s: TH, t: 'el ángulo entre las agujas (carmín)' },
      ],
      controles: [{ id: 'm', etiqueta: 'Minutos M', min: 0, max: 30, paso: 1, inicio: 0, decimales: 0, color: 'c-o', auto: { velocidad: 2.5, modo: 'repite' } }],
      arrastres: [arrastreMinutero(v => 180 + v.m, t => ({ m: t - 180 }), 180, 210)],
      // Las estelas: lo que giró cada aguja desde las 3:00. Lo que el minutero le ganó al horario es la diferencia.
      dibujo: v => { const a = Motor.agujas(180 + v.m); return relojV(3, v.m, { estelas: { minutero: [0, a.minutero], horario: [Motor.agujas(180).horario, a.horario] } }); },
      lectura: v => { const a = Motor.agujas(180 + v.m), a0 = Motor.agujas(180); return [`el minutero ganó ${gr(a.minutero - (a.horario - a0.horario))}: `, TH, ` = ${gr(a.menor)}`]; },
      minimo: 4,
    },
    predice: {
      pregunta: 'A las 12:00 las agujas están juntas. ¿Cuándo vuelven a juntarse por primera vez?',
      datos: D2_VUELTAS,
      voz: 'Piensa dónde está el horario cuando el minutero llega al 1.',
      opciones: [
        { id: 'una', texto: 'A la 1:00', error: 'R-E06', siFuera: 'A la 1:00 el horario está en el 1 y el minutero en el 12: hay 30° entre ellos.' },
        { id: 'fijo', texto: 'A la 1:05 exacta', error: 'R-E06', siFuera: 'A la 1:05 el minutero llega al 1, pero el horario ya no está ahí: en 5 minutos avanzó 2,5° más.' },
        { id: 'c', texto: 'Un poco después de la 1:05', correcta: true },
        { id: 'nunca', texto: 'Nunca: el horario siempre se escapa', error: 'R-E12', siFuera: 'El horario se escapa, pero más lento: el minutero le descuenta distancia cada minuto y termina alcanzándolo.' },
      ],
      dibujo: relojF(12, 0),
      // Lo que revela gira solo: desde las 12:00, el minutero da una vuelta entera y alcanza al horario pasado el 1.
      revelar: (() => { const a = Motor.agujas(60 + 60 / 11); return figV({ escena: 'reloj', horario: a.horario, minutero: 360 + a.minutero, menor: 0, fantasmaH: 30,
        anima: { horario: 0, minutero: 0 }, rotHora: '1:05 y 5/11' }); })(),
      coincide: 'Coincide: se juntan a la 1:05 y 5/11 de minuto, un poco después de la 1:05.',
      noCoincide: 'Revisemos cuánto le gana el minutero al horario cada minuto.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'reloj', relojes: [[{ h: 1, m: 0, rotulo: '1:00: el horario le lleva 30°', arco: { t: '', papel: 'angulo' } }], [{ h: 1, m: 5, rotulo: '1:05: le lleva 2,5°', arco: { t: '', papel: 'angulo' } }], [{ h: 1, m: 60 / 11, rotulo: '1:05 y 5/11' }]] },
      voz: 'Mira lo que le gana el minutero al horario.',
      pasos: [
        { estado: { corte: 0 }, texto: 'A la 1:00, el horario está en el 1 y el minutero en el 12: el horario le lleva 30°.', ecuacion: ['30 × 1 = 30°'] },
        { estado: { corte: 1 }, texto: 'Cada minuto, el minutero gira 6° y el horario 0,5°: el minutero le gana 5,5°. A la 1:05 llega al 1, pero el horario ya avanzó 2,5°.', ecuacion: ['6° − 0,5° = 5,5° por minuto'] },
        { estado: { corte: 2 }, texto: 'Para ganar los 30°, el minutero necesita 30 entre 5,5 minutos: 60/11, un poco más de 5 minutos.', ecuacion: [MM, ' = 30 ÷ 5,5 = ', { frac: ['60', '11'] }, '  →  ', F('1:05 y 5/11')] },
      ],
    },
    regla: {
      texto: 'El minutero gana 5,5° por minuto; a las H en punto, el horario le lleva 30° por hora. Para quedar θ detrás, gana esa ventaja menos θ; para pasarlo y quedar θ delante, la ventaja más θ. Los minutos son esos grados entre 5,5. Si la ventaja pasa de 180°, mira también el otro lado: θ puede llegar antes.',
      ecuacion: [MM, ' = (30', HH, ' ± ', TH, ') ÷ 5,5'],
      dibujo: relojMix(1, 60),
      condicion: 'se cuenta desde las H en punto y el resultado queda entre 0 y 60 minutos.',
      voz: 'Los grados que debe ganar, entre 5,5.',
    },
    // En el mundo: periodos orbitales de Júpiter (11,86 años) y Saturno (29,46 años), NASA Planetary Fact Sheet; la gran
    // conjunción del 21 de diciembre de 2020 (NASA, «Jupiter and Saturn Will Appear as Bright ‘Double Planet’», 2020).
    // Alcance: 1 ÷ (1/11,86 − 1/29,46) ≈ 19,9 años. La pregunta usa la idea de lo que se gana con el otro quieto.
    mundo: {
      hecho: 'Júpiter alcanza a Saturno cada 20 años',
      parrafos: [
        'Júpiter da una vuelta al Sol en unos 11,86 años y Saturno, en unos 29,46. Vistos desde el Sol, son como dos agujas: Júpiter es el minutero y Saturno, el horario.',
        'Como Saturno también avanza, Júpiter tarda casi 20 años en alcanzarlo. La última vez fue el 21 de diciembre de 2020, cuando se vieron casi juntos en el cielo al anochecer.',
      ],
      pregunta: {
        texto: 'Si Saturno estuviera quieto, ¿cada cuánto lo alcanzaría Júpiter?',
        opciones: [
          { id: 'c', texto: 'Cada 11,86 años', correcta: true },
          { id: 'veinte', texto: 'Cada 20 años', error: 'R-E06', siFuera: 'Los 20 años son con Saturno avanzando. Si Saturno estuviera quieto, Júpiter solo tendría que dar su vuelta.' },
          { id: 'saturno', texto: 'Cada 29,46 años', error: 'R-E08', siFuera: 'Ese es el tiempo de la vuelta de Saturno, el que estaría quieto. El que corre es Júpiter.' },
        ],
        porque: 'Con Saturno quieto, Júpiter lo alcanza cada vez que completa una vuelta: cada 11,86 años. Como Saturno también avanza, en la realidad tarda más.',
      },
      fuente: 'NASA (2020): la gran conjunción de Júpiter y Saturno del 21 de diciembre de 2020.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['juntas', 'opuestas', 'angulo'][s % 3], c = casoHoraAng(r, tipo, 'resuelve');
        const sol = solHoraAng(c), th = c.tipo === 'juntas' ? 0 : c.th;
        return {
          enunciado: enunHoraAng(c), datos: datosHoraAng(c), dibujo: figHoraAng(c),
          pasos: [
            { tipo: 'pide', texto: `Piden los minutos después de ${lasH(c.h)} en que las agujas ${c.tipo === 'juntas' ? 'se juntan' : `quedan a ${th}°`}.` },
            { tipo: 'datos', texto: `A las ${c.h}:00, el horario le lleva ${30 * c.h}° al minutero.${c.tipo === 'angulo' ? ` Se pide la ${c.cual ? 'segunda' : 'primera'} vez.` : ''}` },
            { tipo: 'regla', texto: 'El minutero gana 5,5° por minuto: los minutos son los grados que debe ganar entre 5,5.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: `Comprobación: ${mixto(c.n)} minutos está entre 0 y 60, así que la hora cae entre ${lasH(c.h)} y las ${c.h + 1}; en ese tiempo el minutero gira 6 veces lo que gira el horario.` },
          ],
          respuesta: [F(horaMix(c.h, c.n))],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 se juntan · 1 opuestas · 2 un ángulo por primera o segunda vez.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta cuántos grados debe ganar el minutero.',
      generar(s) {
        const r = azar(s), tipo = ['juntas', 'opuestas', 'angulo'][s % 3];
        const { c, ops } = conOpciones(() => casoHoraAng(r, tipo, 'ahora'), opcionesHoraAng);
        return { pregunta: enunHoraAng(c), datos: datosHoraAng(c), dibujo: figHoraAng(c), opciones: ops, solucion: solHoraAng(c) };
      },
    },
  };

  // ---------- Ejemplos de «La hora que pide un ángulo» ----------
  const SOL3 = (h, th, sg, texto) => { const gan = 30 * h + sg * th, n = 2 * gan; return [{ texto, ecuacion: [MM, ` = ${gan} ÷ 5,5 = `, { frac: [String(n), '11'] }, '\u00a0\u00a0→\u00a0\u00a0', F(horaMix(h || 12, n).replace(/ /g, '\u00a0'))] }]; };
  const EJEMPLOS_HA = [
    ejemplo({ nivel: 1, titulo: 'Juntas entre 2 y 3', caso: 'juntas|2|0|0', valor: onceavos(2, 0, 1), espera: 120,
      enunciado: '¿A qué hora, entre las 2 y las 3, se juntan las agujas del reloj?', datos: [D3_GANA], figura: relojF(2, 0),
      solucion: SOL3(2, 0, 1, 'A las 2:00 el horario le lleva 60° al minutero, que gana 5,5° por minuto.'),
      respuesta: [F('2 h 10 10/11 min')] }),
    ejemplo({ nivel: 1, titulo: 'Opuestas después de las 12', caso: 'opuestas|0|180|0', valor: onceavos(0, 180, 1), espera: 360,
      enunciado: '¿A qué hora, después de las 12:00, las agujas quedan opuestas por primera vez?', datos: [D3_GANA, 'Opuestas: separadas 180°.'], figura: relojF(12, 0),
      solucion: SOL3(0, 180, 1, 'A las 12:00 están juntas; el minutero tiene que ganar 180°.'),
      respuesta: [F('12 h 32 8/11 min')] }),
    ejemplo({ nivel: 1, titulo: 'El primer ángulo recto', caso: 'angulo|0|90|0', valor: onceavos(0, 90, 1), espera: 180,
      enunciado: '¿A qué hora, después de las 12:00, las agujas forman 90° por primera vez?', datos: [D3_GANA], figura: relojF(12, 0),
      solucion: SOL3(0, 90, 1, 'Desde las 12:00, juntas, el minutero tiene que ganar 90°.'),
      respuesta: [F('12 h 16 4/11 min')] }),
    ejemplo({ nivel: 1, titulo: 'Juntas entre 9 y 10', caso: 'juntas|9|0|0', valor: onceavos(9, 0, 1), espera: 540,
      enunciado: '¿A qué hora, entre las 9 y las 10, se juntan las agujas del reloj?', datos: [D3_GANA], figura: relojF(9, 0),
      solucion: SOL3(9, 0, 1, 'A las 9:00 el horario le lleva 270° al minutero.'),
      respuesta: [F('9 h 49 1/11 min')] }),
    ejemplo({ nivel: 1, titulo: 'Alcanzar al horario desde las 4', caso: 'juntas|4|0|0', valor: onceavos(4, 0, 1), espera: 240,
      enunciado: 'Son las 4:00. ¿Cuántos minutos tarda el minutero en alcanzar al horario?', datos: [D3_GANA], figura: relojF(4, 0),
      solucion: [{ texto: 'El horario le lleva 120° y el minutero gana 5,5° por minuto.', ecuacion: [MM, ' = 120 ÷ 5,5 = ', { frac: ['240', '11'] }, '\u00a0\u00a0→\u00a0\u00a0', F('21\u00a09/11\u00a0min')] }],
      respuesta: [F('21 9/11 minutos')] }),
    ejemplo({ nivel: 2, titulo: 'Noventa grados después de las 5', caso: 'angulo|5|90|0', valor: onceavos(5, 90, -1), espera: 120,
      enunciado: '¿A qué hora, entre las 5 y las 6, las agujas forman 90° por primera vez?', datos: [D3_GANA], figura: relojF(5, 0),
      solucion: SOL3(5, 90, -1, 'A las 5:00 el horario le lleva 150°. La primera vez, el minutero queda 90° detrás: gana 150° − 90° = 60°.'),
      respuesta: [F('5 h 10 10/11 min')] }),
    ejemplo({ nivel: 2, titulo: 'Opuestas entre 8 y 9', caso: 'opuestas|8|180|0', valor: onceavos(8, 180, -1), espera: 120,
      enunciado: '¿A qué hora, entre las 8 y las 9, las agujas quedan opuestas?', datos: [D3_GANA, 'Opuestas: separadas 180°.'], figura: relojF(8, 0),
      solucion: SOL3(8, 180, -1, 'A las 8:00 el horario le lleva 240°: le basta ganar 240° − 180° = 60° para quedar 180° detrás.'),
      respuesta: [F('8 h 10 10/11 min')] }),
    ejemplo({ nivel: 2, titulo: 'El segundo ángulo recto', caso: 'angulo|3|90|1', valor: onceavos(3, 90, 1), espera: 360,
      enunciado: 'A las 3:00 las agujas forman 90°. ¿A qué hora, antes de las 4, vuelven a formar 90°?', datos: [D3_GANA], figura: relojF(3, 0),
      solucion: SOL3(3, 90, 1, 'El minutero tiene que pasar al horario y quedar 90° delante: gana 90° + 90° = 180°.'),
      respuesta: [F('3 h 32 8/11 min')] }),
    ejemplo({ nivel: 2, titulo: 'Entre las 11 y las 12', caso: 'juntas|11|0|0', valor: onceavos(11, 0, 1), espera: 660,
      enunciado: '¿Se juntan las agujas en algún momento entre las 11:00 y las 12:00, sin contar las 12:00?', datos: [D3_GANA], figura: relojF(11, 0),
      solucion: [{ texto: 'El horario le lleva 330° al minutero. Para alcanzarlo necesita 330 entre 5,5 minutos.', ecuacion: [MM, ' = 330 ÷ 5,5 = 60'] },
        { texto: 'Sesenta minutos después de las 11:00 son justo las 12:00, que no cuentan.', ecuacion: [F('No se juntan')] }],
      respuesta: [F('No: la siguiente vez es a las 12:00')] }),
    ejemplo({ nivel: 2, titulo: 'De una vez a la siguiente', caso: 'entre|0|0|0', valor: 720, espera: 720,
      enunciado: 'Las agujas se juntan a las 12:00. ¿Cuántos minutos pasan hasta que vuelven a juntarse?', datos: [D3_GANA], figura: relojF(12, 0),
      solucion: [{ texto: 'Para volver a juntarse, el minutero tiene que sacarle una vuelta entera al horario: 360°.', ecuacion: [MM, ' = 360 ÷ 5,5 = ', { frac: ['720', '11'] }] },
        { texto: '720/11 minutos son una hora y 5 5/11 minutos.', ecuacion: [F('65 5/11 min')] }],
      respuesta: [F('65 5/11 minutos')] }),
    ejemplo({ nivel: 3, titulo: 'Juntas entre 7 y 8', caso: 'juntas|7|0|0', letra: 'B', valor: onceavos(7, 0, 1), espera: 420,
      enunciado: '¿A qué hora, entre las 7 y las 8, se juntan las agujas del reloj?', datos: [D3_GANA], figura: relojF(7, 0),
      alternativas: ['7 h 35 min', '7 h 38 2/11 min', '7 h 32 4/13 min', '8 h 43 7/11 min'], correcta: '7 h 38 2/11 min',
      solucion: SOL3(7, 0, 1, 'A las 7:00 el horario le lleva 210° al minutero.'),
      explica: ['7 h 35 min deja quieto el horario sobre el 7; 7 h 32 4/13 min suma las dos velocidades (6,5° por minuto).', '8 h 43 7/11 min es la vez siguiente, entre las 8 y las 9.'],
      respuesta: [{ negrita: 'B' }, ', ', F('7 h 38 2/11 min')] }),
    ejemplo({ nivel: 3, titulo: 'Ángulo recto después de las 4', caso: 'angulo|4|90|0', letra: 'C', valor: onceavos(4, 90, -1), espera: 60,
      enunciado: '¿A qué hora, entre las 4 y las 5, las agujas forman 90° por primera vez?', datos: [D3_GANA], figura: relojF(4, 0),
      alternativas: ['4 h 5 min', '4 h 38 2/11 min', '4 h 5 5/11 min', '4 h 4 8/13 min'], correcta: '4 h 5 5/11 min',
      solucion: SOL3(4, 90, -1, 'A las 4:00 el horario le lleva 120°. La primera vez, el minutero queda 90° detrás: gana 120° − 90° = 30°.'),
      explica: ['4 h 5 min deja quieto el horario; 4 h 4 8/13 min divide entre 6,5 en vez de 5,5.', '4 h 38 2/11 min es la segunda vez, con el minutero ya delante.'],
      respuesta: [{ negrita: 'C' }, ', ', F('4 h 5 5/11 min')] }),
    ejemplo({ nivel: 3, titulo: 'Opuestas entre 2 y 3', caso: 'opuestas|2|180|0', letra: 'D', valor: onceavos(2, 180, 1), espera: 480,
      enunciado: '¿A qué hora, entre las 2 y las 3, las agujas quedan opuestas?', datos: [D3_GANA, 'Opuestas: separadas 180°.'], figura: relojF(2, 0),
      alternativas: ['2 h 40 min', '2 h 36 12/13 min', '2 h 32 8/11 min', '2 h 43 7/11 min'], correcta: '2 h 43 7/11 min',
      solucion: SOL3(2, 180, 1, 'A las 2:00 el horario le lleva 60°. El minutero tiene que pasarlo y quedar 180° delante: gana 60° + 180° = 240°.'),
      explica: ['2 h 40 min deja quieto el horario; 2 h 36 12/13 min divide entre 6,5.', '2 h 32 8/11 min gana solo los 180°, sin los 60° que le llevaba el horario.'],
      respuesta: [{ negrita: 'D' }, ', ', F('2 h 43 7/11 min')] }),
    ejemplo({ nivel: 3, titulo: 'Ciento diez grados', caso: 'angulo|3|110|0', letra: 'E', valor: onceavos(3, 110, 1), espera: 400,
      enunciado: '¿A qué hora, entre las 3 y las 4, las agujas forman un ángulo de 110°?', datos: [D3_GANA], figura: relojF(3, 0),
      alternativas: ['3 h 33 1/3 min', '3 h 3 7/11 min', '3 h 30 10/13 min', 'Nunca entre las 3 y las 4', '3 h 36 4/11 min'], correcta: '3 h 36 4/11 min',
      solucion: SOL3(3, 110, 1, 'A las 3:00 el ángulo es 90°, menos de 110°: antes de pasar al horario nunca llega a 110°. Lo pasa y queda 110° delante: gana 90° + 110° = 200°.'),
      explica: ['3 h 33 1/3 min deja quieto el horario; 3 h 30 10/13 min divide entre 6,5.', '3 h 3 7/11 min gana solo 110° − 90° = 20°; Nunca entre las 3 y las 4 olvida que el minutero pasa al horario y el ángulo vuelve a crecer.'],
      respuesta: [{ negrita: 'E' }, ', ', F('3 h 36 4/11 min')] }),
    ejemplo({ nivel: 3, titulo: 'Diez grados delante', caso: 'angulo|5|10|1', letra: 'A', valor: onceavos(5, 10, 1), espera: 320,
      enunciado: 'Entre las 5 y las 6, el minutero ya pasó al horario y está 10° delante de él. ¿Qué hora es?', datos: [D3_GANA], figura: relojF(5, 0),
      alternativas: ['5 h 29 1/11 min', '5 h 25 5/11 min', '5 h 26 2/3 min', '5 h 24 8/13 min'], correcta: '5 h 29 1/11 min',
      solucion: SOL3(5, 10, 1, 'A las 5:00 el horario le lleva 150°. El minutero lo pasa y queda 10° delante: gana 150° + 10° = 160°.'),
      explica: ['5 h 25 5/11 min deja al minutero 10° detrás, antes de pasarlo; 5 h 26 2/3 min deja quieto el horario.', '5 h 24 8/13 min divide entre 6,5.'],
      respuesta: [{ negrita: 'A' }, ', ', F('5 h 29 1/11 min')] }),
  ];
  horaAngulo.ejemplos = EJEMPLOS_HA;
  juntar('hora-por-angulo', EJEMPLOS_HA, ['juntas|0|0|0', 'juntas|3|0|0']);

  // ====================================================================================================================
  // ---------- Idea 4: el adelanto va por hora real ----------
  // Objeto de la primera pantalla: el reloj de pared del puesto del mercado junto al celular (rm-cronos, «reloj» con
  // celular). Cambia: las horas reales que pasan. · Permanece: lo que adelanta por hora (2 min). · Progresa: el adelanto
  // acumulado. · Se reserva: cuándo vuelve a marcar la hora correcta (Predice). · Debe verse: el adelanto crece con las
  // horas reales y el reloj se separa del celular.
  // Las agujas del reloj del puesto van en tinta: el naranja y el turquesa son de t y g, no de las agujas.
  const G_J4 = 2;
  const SOL_J4 = Array.from({ length: 11 }, (_, t) => t).filter(t => G_J4 * t === 12);
  if (SOL_J4.length !== 1 || SOL_J4[0] !== 6) throw new Error('juego de la idea 4: una sola hora');
  // Minutos desde la medianoche → { h, m } para la pieza y «h:mm» para el texto (24 h).
  const deMin = x => { const y = ((Math.round(x) % 1440) + 1440) % 1440; return { h: Math.floor(y / 60), m: y % 60 }; };
  const hhm = x => { const { h, m } = deMin(x); return `${h}:${String(m).padStart(2, '0')}`; };
  // El juego vivo: el celular, el reloj del puesto con la hora real punteada y la cinta de las horas reales. Lo que
  // marca sale de horaMarcada del motor; las agujas, de agujas.
  function puestoV(t, tipo) {
    const r = Motor.horaMarcada({ inicio: 8 * 60, transcurrido: t, a: G_J4, cada: 1, tipo }), s = tipo === 'atrasa' ? -1 : 1;
    const mk = Motor.agujas(r.marcada), re = Motor.agujas(r.real);
    return figV({ escena: 'puesto', horario: mk.horario, minutero: mk.minutero, real: re.minutero, desfase: s * r.desfase, rotReal: hhm(r.real),
      rotMarca: `reloj del puesto: ${hhm(r.marcada)}`, t, tMax: 10, bloques: Math.floor(t + 1e-9), rotBloque: `${s > 0 ? '+' : '−'}${G_J4}`, rotT0: '8:00', rotT1: '18:00' });
  }
  const puestoF = (marca, real, o = {}) => { const a = deMin(marca); return fig({ escena: 'reloj', relojes: [Object.assign({ h: a.h, m: a.m, tinta: true, rotulo: 'reloj del puesto', celular: real === null ? undefined : { t: hhm(real) } }, o)] }); };
  const D4_LET = 'g: minutos que adelanta (o atrasa) por cada hora real; t: horas reales; A: adelanto (o atraso) acumulado.';
  const D4_VUELTA = 'La esfera del reloj da una vuelta en 12 h, 720 min.';
  const D4_DIA = '1 día = 24 h; 1 h = 60 min.';
  function casoAdel(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      let c;
      if (tipo === 'marca') {
        const h0 = r.ent(5, 9), t = r.ent(3, 12), g = r.ent(1, 6), signo = r() < 0.5 ? 1 : -1;
        c = { tipo, h0, t, g, signo, A: g * t };
        c.real = (h0 + t) * 60; c.marca = c.real + signo * c.A; c.resp = hhm(c.marca);
      } else if (tipo === 'real') {
        const [g, t] = r.elegir(cual === 'ahora' ? [[6, 10], [5, 12], [2, 15], [6, 5]] : [[4, 15], [3, 10], [4, 12], [3, 8]]);
        const h0 = r.ent(5, 8);
        c = { tipo, h0, t, g, A: g * t, signo: 1 };
        c.real = (h0 + t) * 60; c.marca = c.real + c.A; c.resp = hhm(c.real);
        // Todo pasa el mismo día: si el reloj marcara pasada la medianoche, la hora real tendría dos lecturas.
        if (c.marca >= 24 * 60) continue;
      } else {
        const porDia = cual === 'ahora' ? r() < 0.5 : r() < 0.5;
        const g = porDia ? r.elegir(cual === 'ahora' ? [8, 12, 16, 20, 30] : [9, 18, 24, 36, 40]) : r.elegir(cual === 'ahora' ? [1, 2, 6] : [5, 10, 15]);
        const signo = r() < 0.5 ? 1 : -1, gd = porDia ? g : 24 * g;
        c = { tipo, g, porDia, signo, gd, dias: 720 / gd };
        if (!entero(c.dias)) continue;
        c.resp = pl(c.dias, 'día', 'días');
      }
      c.clave = `${tipo}|${c.g}|${c.t || 0}|${c.signo}|${c.porDia ? 'd' : 'h'}`;
      if (usado('adelantos', c.clave)) continue;
      return c;
    }
    throw new Error('casoAdel');
  }
  const verbo = c => (c.signo > 0 ? 'adelanta' : 'atrasa');
  function enunAdel(c) {
    if (c.tipo === 'marca') return `Un reloj se puso en hora a las ${c.h0}:00 y ${verbo(c)} ${pl(c.g, 'minuto', 'minutos')} por cada hora real. ¿Qué hora marca cuando la hora real es ${hhm(c.real)}?`;
    if (c.tipo === 'real') return `Un reloj se puso en hora a las ${c.h0}:00 y adelanta ${pl(c.g, 'minuto', 'minutos')} por cada hora real. Ahora marca las ${hhm(c.marca)}. ¿Qué hora real es?`;
    return `Un reloj de agujas ${verbo(c)} ${pl(c.g, 'minuto', 'minutos')} por ${c.porDia ? 'día' : 'hora'}. Hoy se puso en hora. ¿Dentro de cuántos días volverá a marcar la hora correcta?`;
  }
  const datosAdel = c => (c.tipo === 'vuelve' ? [D4_VUELTA, D4_DIA] : [D4_LET, D4_DIA]);
  const figAdel = c => (c.tipo === 'vuelve' ? puestoF(8 * 60, 8 * 60, { rotulo: 'puesto en hora hoy' }) : puestoF(c.h0 * 60, c.h0 * 60, { rotulo: `puesto en hora: ${c.h0}:00` }));
  function opcionesAdel(c) {
    const ds = [];
    if (c.tipo === 'marca') {
      ds.push({ id: 'signo', texto: hhm(c.real - c.signo * c.A), error: 'R-E14', siFuera: `Bien los ${c.A} minutos, pero el reloj ${verbo(c)}: marca ${c.signo > 0 ? 'más' : 'menos'} que la hora real, no ${c.signo > 0 ? 'menos' : 'más'}.` });
      ds.push({ id: 'real', texto: hhm(c.real), error: 'R-E13', siFuera: `Esa es la hora real, la del celular. El reloj ya ${c.signo > 0 ? 'se adelantó' : 'se atrasó'} ${c.A} minutos.` });
      ds.push({ id: 'una', texto: hhm(c.real + c.signo * c.g), error: 'R-E13', siFuera: `Contaste el ${c.signo > 0 ? 'adelanto' : 'atraso'} de una sola hora. Pasaron ${c.t} horas reales: ${c.g} × ${c.t} = ${c.A} minutos.` });
    } else if (c.tipo === 'real') {
      const mal = c.marca - c.g * (c.t + c.A / 60);
      ds.push({ id: 'marcado', texto: hhm(mal), error: 'R-E14', siFuera: `Calculaste el adelanto con las ${num(c.t + c.A / 60)} horas que marca el reloj. Pero el adelanto va por hora real, y las horas marcadas incluyen el propio adelanto.` });
      ds.push({ id: 'suma', texto: hhm(c.marca + c.A), error: 'R-E14', siFuera: 'Sumaste el adelanto, pero si el reloj adelanta, la hora real va detrás de la que marca: se resta.' });
      ds.push({ id: 'marca', texto: hhm(c.marca), error: 'R-E13', siFuera: 'Esa es la hora que marca el reloj, no la real: el reloj adelanta.' });
    } else {
      ds.push({ id: 'dia', texto: pl(1440 / c.gd, 'día', 'días'), error: 'R-E16', siFuera: 'Esperaste 24 horas de diferencia, pero la esfera da la vuelta en 12 horas: con 720 minutos de diferencia ya marca la misma hora.' });
      ds.push({ id: 'hora', texto: pl(60 / c.gd, 'día', 'días'), error: 'R-E13', siFuera: 'Con 60 minutos de diferencia el reloj marca otra hora: le falta llegar a una vuelta entera de la esfera, 720 minutos.' });
      ds.push({ id: 'horas', texto: pl(720 / c.gd * 24, 'día', 'días'), error: 'R-E13', siFuera: `Ese número es de horas, no de días: ${num(720 / c.gd * 24)} horas son ${pl(c.dias, 'día', 'días')}.` });
    }
    return opcionesTexto(c.resp, ds);
  }
  function solAdel(c) {
    if (c.tipo === 'marca') return { texto: `Pasaron ${c.t} horas reales, y en cada una ${verbo(c)} ${pl(c.g, 'minuto', 'minutos')}. El reloj marca la hora real ${c.signo > 0 ? 'más' : 'menos'} ese ${c.signo > 0 ? 'adelanto' : 'atraso'}.`, ecuacion: [A, ` = ${c.g} × ${c.t} = ${c.A} min  →  `, F(c.resp)] };
    if (c.tipo === 'real') return { texto: `Cada hora real, el reloj avanza 60 + ${c.g} = ${60 + c.g} minutos. Desde las ${c.h0}:00 marcó ${c.t * 60 + c.A} minutos, que corresponden a ${c.t * 60 + c.A} ÷ ${60 + c.g} = ${c.t} horas reales.`, ecuacion: [TT, ` = ${c.t} h  →  `, F(c.resp)] };
    return { texto: `Por día, el reloj ${c.signo > 0 ? 'se adelanta' : 'se atrasa'} ${c.gd} minutos. Vuelve a marcar bien cuando la diferencia es una vuelta de la esfera: 720 minutos.`, ecuacion: [`720 ÷ ${c.gd} = `, F(c.resp)] };
  }
  const adelantos = {
    id: 'adelantos',
    titulo: 'El adelanto va por hora real',
    pregunta: '¿Qué hora marca un reloj que se adelanta?',
    temas: ['Adelantos y atrasos'],
    pieza: PZ,
    aprendizaje: 'Un reloj que gana g minutos por hora real acumula g × t; marca la real más eso y vuelve a acertar al juntar 12 h.',
    actividad: 'Dejar pasar horas reales y comparar el reloj del puesto con el celular.',
    lee: {
      tarjetas: [
        { titulo: 'El reloj del puesto', texto: 'En el puesto del mercado hay un reloj de pared que adelanta: cada hora avanza un poco más de lo que debe. Al lado, el celular marca la hora exacta.',
          pieza: PZ, dibujo: puestoF(8 * 60, 8 * 60) },
        { titulo: 'Las letras', texto: ['En esta idea, ', G, ' son los minutos que adelanta por cada hora real, ', TT, ' las horas reales que pasan y ', A, ' el adelanto acumulado.'] },
        { titulo: 'Hora real y hora marcada', texto: 'La hora real es la del celular. La hora marcada es la que muestra el reloj del puesto. Si el reloj atrasa, se queda detrás del celular en vez de ir delante.' },
        { titulo: 'Qué mirar al jugar', texto: 'Deja pasar horas y compara las agujas del reloj con la hora del celular. Mira cuánto se separan.' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'A las 8:00 el reloj del puesto y el celular coincidían. El reloj adelanta 2 minutos por hora real. Prueba también uno que atrasa.',
      mision: {
        texto: 'Deja pasar horas hasta que el reloj vaya 12 minutos adelantado.',
        logrado: v => v.tipo === 'adelanta' && Motor.horaMarcada({ inicio: 8 * 60, transcurrido: v.t, a: G_J4, cada: 1, tipo: 'adelanta' }).desfase === 12,
        bien: ['Seis horas reales: el celular marca las 14:00 y el reloj, las 14:12.'],
      },
      voz: 'Compara el reloj con el celular.',
      leyenda: [
        { s: G, t: 'lo que gana o pierde cada hora: un bloque' },
        { s: TT, t: 'las horas reales que pasaron (cinta naranja)' },
        { s: A, t: 'lo acumulado: la cuña entre los minuteros' },
      ],
      controles: [
        { id: 't', etiqueta: 'Horas reales t', min: 0, max: 10, paso: 1, inicio: 0, decimales: 0, color: 'c-o', auto: { velocidad: 0.8, modo: 'repite' } },
        { id: 'tipo', etiqueta: 'El reloj', opciones: [{ valor: 'adelanta', texto: 'Adelanta' }, { valor: 'atrasa', texto: 'Atrasa' }] },
      ],
      dibujo: v => puestoV(v.t, v.tipo),
      lectura: v => { const r = Motor.horaMarcada({ inicio: 8 * 60, transcurrido: v.t, a: G_J4, cada: 1, tipo: v.tipo }); return [A, ' = ', G, ' × ', TT, ` = 2 × ${num(v.t)} = ${num(r.desfase)} min de ${v.tipo === 'atrasa' ? 'atraso' : 'adelanto'}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El reloj de agujas de una oficina adelanta 2 minutos por cada hora real. Hoy se puso en hora. ¿Después de cuánto tiempo volverá a marcar la hora correcta?',
      datos: [D4_VUELTA, D4_DIA],
      voz: 'Piensa cuánto tiene que adelantarse para que coincida otra vez.',
      opciones: [
        { id: 'c', texto: '15 días', correcta: true },
        { id: 'dia', texto: '30 días', error: 'R-E16', siFuera: 'Esperaste un adelanto de 24 horas, 1440 minutos. Pero la esfera da la vuelta en 12 horas: con 720 minutos ya marca la misma hora.' },
        { id: 'hora', texto: '30 horas', error: 'R-E13', siFuera: 'En 30 horas el reloj adelanta 60 minutos, y marca otra hora: le falta llegar a una vuelta de la esfera.' },
        { id: 'nunca', texto: 'Nunca: cada vez va más adelantado', error: 'R-E12', siFuera: 'Va más adelantado, sí, pero la esfera es circular: cuando el adelanto llega a una vuelta entera, las agujas vuelven a la hora real.' },
      ],
      dibujo: puestoF(8 * 60, 8 * 60, { rotulo: 'puesto en hora hoy' }),
      revelar: puestoF(8 * 60, 8 * 60, { rotulo: '15 días después' }),
      coincide: 'Coincide: en 15 días adelanta 720 minutos, una vuelta entera de la esfera, y marca otra vez la hora del celular.',
      noCoincide: 'Revisemos cuánto se adelanta por día y cuánto necesita.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'reloj', relojes: [[{ h: 8, m: 0, tinta: true, rotulo: 'hoy', celular: { t: '8:00' } }], [{ h: 8, m: 48, tinta: true, rotulo: 'un día después', celular: { t: '8:00' } }], [{ h: 8, m: 0, tinta: true, rotulo: '15 días después', celular: { t: '8:00' } }]] },
      voz: 'Primero, el adelanto de un día.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Hoy a las 8:00 el reloj y el celular coinciden.' },
        { estado: { corte: 1 }, texto: 'En un día real pasan 24 horas, y en cada una el reloj adelanta 2 minutos.', ecuacion: [A, ' = 2 × 24 = 48 min por día'] },
        { estado: { corte: 2 }, texto: 'Vuelve a marcar la hora del celular cuando su adelanto es una vuelta entera de la esfera: 12 horas, 720 minutos.', ecuacion: ['720 ÷ 48 = ', F('15'), ' días'] },
      ],
    },
    regla: {
      texto: 'El adelanto crece g minutos por cada hora real. El reloj marca la hora real más el adelanto; si atrasa, menos. Uno de agujas vuelve a marcar bien cuando el adelanto llega a 12 horas, 720 minutos: una vuelta de la esfera, que no distingue las 8 de la mañana de las 8 de la noche.',
      ecuacion: [A, ' = ', G, ' × ', TT, '   ·   ', 'marcada = real + ', A],
      dibujo: puestoF(8 * 60 + 48, 8 * 60, { rotulo: 'un día después: marca 8:48' }),
      condicion: 'el reloj gana o pierde lo mismo cada hora real y se puso en hora al empezar.',
      voz: 'El adelanto va por hora real.',
    },
    // En el mundo: Ashby (2003), «Relativity in the Global Positioning System», Living Reviews in Relativity 6:1: los
    // relojes de los satélites ganan unos 38 µs por día respecto de la Tierra y se fabrican corridos para compensarlo.
    // La pregunta usa A = g × t con otra unidad (38 µs × 7 días = 266 µs).
    mundo: {
      hecho: 'Los relojes del GPS se adelantan 38 µs al día',
      parrafos: [
        'Los satélites del GPS llevan relojes atómicos, y allá arriba, por la relatividad, cada uno se adelanta unos 38 microsegundos por día frente a un reloj igual en la Tierra.',
        'Por eso se fabrican para que, en la Tierra, marchen un poco más lento, y en órbita queden a la par. Sin esa corrección, las posiciones del GPS fallarían por kilómetros en un solo día.',
      ],
      pregunta: {
        texto: 'Si no se corrigiera, ¿cuánto se adelantaría un reloj del GPS en una semana?',
        opciones: [
          { id: 'c', texto: '266 µs', correcta: true },
          { id: 'dia', texto: '38 µs', error: 'R-E13', siFuera: 'Ese es el adelanto de un solo día. En una semana se acumula el de 7 días.' },
          { id: 'divide', texto: '5,4 µs', error: 'R-E14', siFuera: 'Repartiste los 38 µs entre los 7 días, pero los 38 µs son de cada día: se suman, no se reparten.' },
          { id: 'horas', texto: '912 µs', error: 'R-E16', siFuera: 'Multiplicaste por las 24 horas de un día, pero los 38 µs ya son por día entero: van por 7 días.' },
        ],
        porque: 'El adelanto crece lo mismo cada día: 38 µs por día durante 7 días son 38 × 7 = 266 µs.',
      },
      fuente: 'Ashby (2003), Living Reviews in Relativity: los relojes del GPS ganan unos 38 µs por día.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['marca', 'real', 'vuelve'][s % 3], c = casoAdel(r, tipo, 'resuelve');
        const sol = solAdel(c);
        return {
          enunciado: enunAdel(c), datos: datosAdel(c), dibujo: figAdel(c),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'marca' ? 'Piden la hora que marca el reloj.' : c.tipo === 'real' ? 'Piden la hora real.' : 'Piden los días hasta que vuelva a marcar la hora correcta.' },
            { tipo: 'datos', texto: c.tipo === 'vuelve' ? `${verbo(c)[0].toUpperCase()}${verbo(c).slice(1)} ${pl(c.g, 'minuto', 'minutos')} por ${c.porDia ? 'día' : 'hora'}; la esfera da la vuelta en 720 minutos.` : `Puesto en hora a las ${c.h0}:00; ${verbo(c)} ${pl(c.g, 'minuto', 'minutos')} por hora real.` },
            { tipo: 'regla', texto: c.tipo === 'vuelve' ? 'Vuelve a marcar bien cuando la diferencia acumulada es una vuelta de la esfera, 12 horas.' : 'El adelanto va por hora real: A = g × t, y la hora marcada es la real más A.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: c.tipo === 'vuelve' ? `Comprobación: en ${pl(c.dias, 'día', 'días')} se acumulan ${c.dias} × ${c.gd} = 720 minutos.` : `Comprobación: entre la hora real ${hhm(c.real)} y la marcada ${hhm(c.marca)} hay ${c.A} minutos, que son ${c.g} × ${c.t}.` },
          ],
          respuesta: [F(c.resp)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 la hora que marca · 1 la hora real · 2 cuándo vuelve a marcar bien.
    ahoraTu: {
      pieza: PZ,
      voz: 'El adelanto va por hora real.',
      generar(s) {
        const r = azar(s), tipo = ['marca', 'real', 'vuelve'][s % 3];
        const { c, ops } = conOpciones(() => casoAdel(r, tipo, 'ahora'), opcionesAdel);
        return { pregunta: enunAdel(c), datos: datosAdel(c), dibujo: figAdel(c), opciones: ops, solucion: solAdel(c) };
      },
    },
  };

  // ---------- Ejemplos de «El adelanto va por hora real» ----------
  const EJEMPLOS_ADE = [
    ejemplo({ nivel: 1, titulo: 'Ocho horas de adelanto', caso: 'acum|3|8', valor: 3 * 8, espera: 24,
      enunciado: 'Un reloj adelanta 3 minutos por cada hora real. ¿Cuánto se adelanta en 8 horas reales?', datos: [D4_LET],
      solucion: [{ texto: 'Cada hora real suma 3 minutos de adelanto.', ecuacion: [A, ' = 3 × 8 = ', F('24'), ' min'] }],
      respuesta: [A, ' = ', F('24 minutos')] }),
    ejemplo({ nivel: 1, titulo: 'Lo que marca al mediodía', caso: 'marca|2|5|1|h', valor: hhm(12 * 60 + 2 * 5), espera: '12:10',
      enunciado: 'Un reloj se puso en hora a las 7:00 y adelanta 2 minutos por cada hora real. ¿Qué hora marca a las 12:00 reales?', datos: [D4_LET], figura: puestoF(7 * 60, 7 * 60, { rotulo: 'puesto en hora: 7:00' }),
      solucion: [{ texto: 'De 7:00 a 12:00 pasan 5 horas reales.', ecuacion: [A, ' = 2 × 5 = 10 min'] },
        { texto: 'Adelanta: marca la hora real más 10 minutos.', ecuacion: [F('12:10')] }],
      respuesta: [F('12:10')] }),
    ejemplo({ nivel: 1, titulo: 'Un reloj que atrasa', caso: 'marca|4|5|-1|h', valor: hhm(11 * 60 - 20), espera: '10:40',
      enunciado: 'Un reloj se puso en hora a las 6:00 y atrasa 4 minutos por cada hora real. ¿Qué hora marca a las 11:00 reales?', datos: [D4_LET], figura: puestoF(6 * 60, 6 * 60, { rotulo: 'puesto en hora: 6:00' }),
      solucion: [{ texto: 'Pasan 5 horas reales; el atraso acumulado es de 20 minutos.', ecuacion: [A, ' = 4 × 5 = 20 min'] },
        { texto: 'Atrasa: marca la hora real menos 20 minutos.', ecuacion: [F('10:40')] }],
      respuesta: [F('10:40')] }),
    ejemplo({ nivel: 1, titulo: 'Una hora de adelanto', caso: 'hora|5', valor: 60 / 5, espera: 12,
      enunciado: 'Un reloj adelanta 5 minutos por cada hora real. ¿En cuántas horas reales se adelanta una hora entera?', datos: [D4_LET, D4_DIA],
      solucion: [{ texto: 'Una hora son 60 minutos de adelanto, y cada hora real aporta 5.', ecuacion: [TT, ' = 60 ÷ 5 = ', F('12'), ' h'] }],
      respuesta: [TT, ' = ', F('12 horas')] }),
    ejemplo({ nivel: 1, titulo: 'El atraso de un día', caso: 'dia|3', valor: 3 * 24, espera: 72,
      enunciado: 'Un reloj atrasa 3 minutos por cada hora real. ¿Cuánto se atrasa en un día?', datos: [D4_LET, D4_DIA],
      solucion: [{ texto: 'Un día tiene 24 horas reales.', ecuacion: [A, ' = 3 × 24 = 72 min'] },
        { texto: '72 minutos son una hora y 12 minutos.', ecuacion: [F('1 h 12 min')] }],
      respuesta: [F('1 h 12 min')] }),
    ejemplo({ nivel: 2, titulo: 'La hora real', caso: 'real|6|5|1|h', valor: hhm((8 + 5) * 60), espera: '13:00',
      enunciado: 'Un reloj se puso en hora a las 8:00 y adelanta 6 minutos por cada hora real. Ahora marca las 13:30. ¿Qué hora real es?', datos: [D4_LET], figura: puestoF(8 * 60, 8 * 60, { rotulo: 'puesto en hora: 8:00' }),
      solucion: [{ texto: 'Cada hora real, el reloj avanza 60 + 6 = 66 minutos. De 8:00 a 13:30 marcó 330 minutos.', ecuacion: [TT, ' = 330 ÷ 66 = 5 h'] },
        { texto: 'Cinco horas reales después de las 8:00.', ecuacion: [F('13:00')] }],
      respuesta: [F('13:00')] }),
    ejemplo({ nivel: 2, titulo: 'De lunes a martes', caso: 'marca|2|24|-1|h', valor: hhm(6 * 60 - 48), espera: '5:12',
      enunciado: 'El lunes a las 6:00 se puso en hora un reloj que atrasa 2 minutos por cada hora real. ¿Qué hora marca el martes a las 6:00 reales?', datos: [D4_LET, D4_DIA], figura: puestoF(6 * 60, 6 * 60, { rotulo: 'lunes 6:00' }),
      solucion: [{ texto: 'Del lunes al martes a la misma hora pasan 24 horas reales.', ecuacion: [A, ' = 2 × 24 = 48 min'] },
        { texto: 'Atrasa: 48 minutos antes de las 6:00.', ecuacion: [F('5:12')] }],
      respuesta: [F('5:12')] }),
    ejemplo({ nivel: 2, titulo: 'Diez minutos por día', caso: 'vuelve|10|0|-1|d', valor: 720 / 10, espera: 72,
      enunciado: 'Un reloj de agujas atrasa 10 minutos por día. Hoy se puso en hora. ¿Dentro de cuántos días volverá a marcar la hora correcta?', datos: [D4_VUELTA],
      figura: puestoF(8 * 60, 8 * 60, { rotulo: 'puesto en hora hoy' }),
      solucion: [{ texto: 'Vuelve a marcar bien cuando el atraso es una vuelta de la esfera, 720 minutos.', ecuacion: ['720 ÷ 10 = ', F('72'), ' días'] }],
      respuesta: [F('72 días')] }),
    ejemplo({ nivel: 2, titulo: 'Dos relojes que se separan', caso: 'dos|2|3', valor: 60 / (2 + 3), espera: 12,
      enunciado: 'A las 9:00 se ponen en hora dos relojes: uno adelanta 2 minutos por hora y el otro atrasa 3. ¿En cuántas horas reales marcarán una hora de diferencia?', datos: [D4_LET],
      solucion: [{ texto: 'Cada hora real, uno se va 2 minutos adelante y el otro 3 atrás: se separan 2 + 3 = 5 minutos.', ecuacion: ['5 min por hora'] },
        { texto: 'Una hora de diferencia son 60 minutos.', ecuacion: [TT, ' = 60 ÷ 5 = ', F('12'), ' h'] }],
      respuesta: [TT, ' = ', F('12 horas')] }),
    ejemplo({ nivel: 2, titulo: 'Cuándo lo pusieron en hora', caso: 'inicio|4|11', valor: hhm(17 * 60 - 11 * 60), espera: '6:00',
      enunciado: 'Un reloj adelanta 4 minutos por cada hora real. A las 17:00 reales marca las 17:44. ¿A qué hora real lo pusieron en hora?', datos: [D4_LET],
      solucion: [{ texto: 'Lleva 44 minutos de adelanto, y cada hora real aporta 4.', ecuacion: [TT, ' = 44 ÷ 4 = 11 h'] },
        { texto: 'Once horas antes de las 17:00.', ecuacion: ['17 − 11 = 6  →  ', F('6:00')] }],
      respuesta: [F('6:00')] }),
    ejemplo({ nivel: 3, titulo: 'Tres minutos por hora', caso: 'vuelve|3|0|1|h', letra: 'A', valor: 720 / (3 * 24), espera: 10,
      enunciado: 'Un reloj de agujas adelanta 3 minutos por hora. Hoy se puso en hora. ¿Dentro de cuántos días volverá a marcar la hora correcta?', datos: [D4_VUELTA, D4_DIA],
      alternativas: ['10 días', '20 días', '5 días', '240 días'], correcta: '10 días',
      solucion: [{ texto: 'Por día adelanta 3 × 24 = 72 minutos, y necesita una vuelta de la esfera, 720 minutos.', ecuacion: ['720 ÷ 72 = ', F('10'), ' días'] }],
      explica: ['20 días espera 24 horas de adelanto; 5 días, solo 6 horas, media vuelta.', '240 días toma las 240 horas como si fueran días.'],
      respuesta: [{ negrita: 'A' }, ', ', F('10 días')] }),
    ejemplo({ nivel: 3, titulo: 'Lo que marca de noche', caso: 'real|2|15|1|h', letra: 'B', valor: hhm(21 * 60), espera: '21:00',
      enunciado: 'Un reloj se puso en hora a las 6:00 y adelanta 2 minutos por cada hora real. Ahora marca las 21:30. ¿Qué hora real es?', datos: [D4_LET], figura: puestoF(6 * 60, 6 * 60, { rotulo: 'puesto en hora: 6:00' }),
      alternativas: ['20:59', '21:00', '22:00', '21:30'], correcta: '21:00',
      solucion: [{ texto: 'Cada hora real, el reloj avanza 62 minutos. Desde las 6:00 marcó 930 minutos.', ecuacion: [TT, ' = 930 ÷ 62 = 15 h'] },
        { texto: 'Quince horas reales después de las 6:00.', ecuacion: [F('21:00')] }],
      explica: ['20:59 calcula el adelanto con las 15,5 horas que marca el reloj (31 min); 22:00 suma el adelanto en vez de restarlo.', '21:30 es la hora que marca el reloj, no la real.'],
      respuesta: [{ negrita: 'B' }, ', ', F('21:00')] }),
    ejemplo({ nivel: 3, titulo: 'Desde la medianoche del lunes', caso: 'vuelve|5|0|-1|h', letra: 'C', valor: 720 / (5 * 24), espera: 6,
      enunciado: 'El lunes a las 0:00 se puso en hora un reloj de agujas que atrasa 5 minutos por hora. ¿Dentro de cuántos días volverá a marcar la hora correcta?', datos: [D4_VUELTA, D4_DIA],
      alternativas: ['12 días', '3 días', '6 días', '144 días'], correcta: '6 días',
      solucion: [{ texto: 'Por día atrasa 5 × 24 = 120 minutos; necesita 720.', ecuacion: ['720 ÷ 120 = ', F('6'), ' días'] }],
      explica: ['12 días espera 24 horas de atraso; 3 días, solo media vuelta.', '144 días toma las 144 horas como días.'],
      respuesta: [{ negrita: 'C' }, ', ', F('6 días')] }),
    ejemplo({ nivel: 3, titulo: 'Dos relojes a las seis', caso: 'dos-marca|3|3', letra: 'D', valor: hhm(18 * 60 + 36), espera: '18:36',
      enunciado: 'A las 6:00 se ponen en hora dos relojes: uno adelanta 3 minutos por hora real y el otro atrasa 2. Cuando el segundo marca las 17:36, ¿qué hora marca el primero?', datos: [D4_LET],
      alternativas: ['18:00', '18:12', '17:00', '18:36'], correcta: '18:36',
      solucion: [{ texto: 'De las 6:00 a las 17:36, el segundo reloj avanzó 11 h 36 min, 696 minutos. En cada hora real avanza 60 − 2 = 58: si pasaron t horas reales, avanzó 58 por t.', ecuacion: ['11 × 60 + 36 = 696', '   ·   ', '58', TT, ' = 696  →  ', TT, ' = 12 h'] },
        { texto: 'Son las 18:00 reales, y el primero adelantó 3 × 12 = 36 minutos.', ecuacion: [F('18:36')] }],
      explica: ['18:00 es la hora real, no la del primer reloj; 18:12 suma 36 minutos a la hora del segundo reloj, no a la real.', '17:00 resta los 36 minutos a la hora del segundo reloj.'],
      respuesta: [{ negrita: 'D' }, ', ', F('18:36')] }),
    ejemplo({ nivel: 3, titulo: 'La fecha en que acierta', caso: 'fecha|15', letra: 'E', valor: 720 / 15, espera: 48,
      enunciado: 'Un reloj de agujas atrasa 15 minutos por día. Se puso en hora el 1 de marzo a mediodía. ¿En qué fecha, a mediodía, volverá a marcar la hora correcta?', datos: [D4_VUELTA, 'Marzo tiene 31 días.'],
      alternativas: ['17 de abril', '19 de abril', '5 de junio', '3 de marzo', '18 de abril'], correcta: '18 de abril',
      solucion: [{ texto: 'Necesita 720 minutos de atraso: 720 ÷ 15 = 48 días.', ecuacion: ['720 ÷ 15 = 48'] },
        { texto: 'Del 1 de marzo, 48 días después: 30 días más llevan al 31 de marzo, y 18 más, al 18 de abril.', ecuacion: ['1 + 48 = 49 = 31\u00a0+\u00a018\u00a0\u00a0→\u00a0\u00a0', F('18\u00a0de\u00a0abril')] }],
      explica: ['17 de abril cuenta el 1 de marzo como uno de los 48 días; 19 de abril trata marzo como un mes de 30 días.', '5 de junio espera 24 horas de atraso, 96 días; 3 de marzo toma 48 horas en vez de 48 días.'],
      respuesta: [{ negrita: 'E' }, ', ', F('18 de abril')] }),
  ];
  adelantos.ejemplos = EJEMPLOS_ADE;
  juntar('adelantos', EJEMPLOS_ADE, ['vuelve|2|0|1|h', 'marca|2|6|1|h']);

  // ====================================================================================================================
  // ---------- Idea 5: las semanas completas no cuentan ----------
  // Objeto de la primera pantalla: la hoja de setiembre de 2025 (rm-cronos, «mes»), que empieza en lunes. Cambia:
  // cuántos días pasan desde el 1. · Permanece: el 1 en lunes. · Progresa: el día marcado. · Se reserva: un salto de
  // 100 días, fuera del mes (Predice). · Debe verse: los días de la misma columna se separan en semanas completas.
  const DIAS7 = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const dia7 = k => DIAS7[((k % 7) + 7) % 7];
  const dias7 = k => dia7(k).replace(/([oa])$/, '$1s');   // plural: sábados, domingos; lunes a viernes no cambian
  const SOL_J5 = Array.from({ length: 30 }, (_, d) => d).filter(d => d % 7 === 6 && d + 7 > 29);
  if (SOL_J5.length !== 1 || SOL_J5[0] !== 27) throw new Error('juego de la idea 5: un solo día');
  const mesJ5 = (D, o = {}) => fig(Object.assign({ escena: 'mes', titulo: 'Setiembre 2025', inicio: 0, dias: 30, marcas: [{ d: 1, papel: 'dato' }].concat(D > 0 ? [{ d: 1 + D, papel: 'seguro' }] : []) }, o));
  // El juego vivo: la rueda de la semana (una vuelta por cada semana completa) junto a la hoja del mes. Las semanas, el
  // residuo y la fecha salen del motor.
  const INI_J5 = { a: 2025, m: 9, d: 1 };
  function ruedaJ5(D) {
    const k = Math.floor(D + 1e-9), s = Motor.semanas(k), f = Motor.sumarDias(INI_J5, k);
    return figV({ escena: 'rueda', inicio: Motor.diaSemana(INI_J5).indice, D, vueltas: s.semanas, resto: s.resto,
      rotVueltas: `${pl(s.semanas, 'semana', 'semanas')} y ${pl(s.resto, 'día', 'días')}`,
      mes: { titulo: 'Setiembre 2025', dias: Motor.diasDelMes(9, 2025), inicio: Motor.diaSemana(INI_J5).indice }, diaMes: f.m === 9 ? f.d : null });
  }
  const semF = (ini, o = {}) => fig(Object.assign({ escena: 'semana', inicio: ini, hoy: 'hoy' }, o));
  const D5_SEM = 'Una semana: 7 días.';
  const D5_LET = 'D: días que pasan; q: semanas completas; r: residuo de dividir D entre 7.';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const LARGO = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  // Días del d1 de m1 al d2 de m2 (mismo año, sin febrero de por medio): se cuentan los días que pasan, sin el de partida.
  const entreFechas = (d1, m1, d2, m2) => { let x = 0; for (let m = m1; m < m2; m++) x += LARGO[m]; return x + d2 - d1; };
  const largos = (m1, m2) => Array.from({ length: m2 - m1 }, (_, k) => `${MESES[m1 + k][0].toUpperCase()}${MESES[m1 + k].slice(1)} tiene ${LARGO[m1 + k]} días.`);
  function casoSemana(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const ini = r.ent(0, 6);
      let c;
      if (tipo === 'salto') {
        const D = r.ent(cual === 'ahora' ? 15 : 101, cual === 'ahora' ? 100 : 400), hace = r() < 0.4;
        if (D % 7 === 0 || D % 7 === 1) continue;
        c = { tipo, ini, D, hace, fin: ini + (hace ? -1 : 1) * (D % 7) };
      } else if (tipo === 'fecha') {
        const m1 = r.ent(2, 7), m2 = Math.min(11, m1 + r.ent(1, 3)), d1 = r.ent(1, 28), d2 = r.ent(1, 28);
        const D = entreFechas(d1, m1, d2, m2);
        if (D % 7 === 0 || D % 7 === 6) continue;
        c = { tipo, ini, D, hace: false, d1, m1, d2, m2, fin: ini + D % 7 };
        c.mes30 = ini + ((m2 - m1) * 30 + d2 - d1) % 7;
      } else {
        // Un mes de 31 días: los tres primeros días de la semana del mes aparecen 5 veces.
        if ((ini % 2 === 0) !== (cual === 'ahora')) continue;
        c = { tipo, ini, D: 30, hace: false, fin: ini };
      }
      c.q = Math.floor(c.D / 7); c.r = c.D % 7; c.resp = dia7(c.fin);
      c.clave = `${tipo}|${ini}|${c.D}|${c.hace ? 'h' : 'd'}`;
      if (usado('dia-de-la-semana', c.clave)) continue;
      return c;
    }
    throw new Error('casoSemana');
  }
  const fechaTxt = (d, m) => `${d} de ${MESES[m]}`;
  function enunSemana(c) {
    if (c.tipo === 'salto') return `Hoy es ${dia7(c.ini)}. ¿Qué día de la semana ${c.hace ? `fue hace ${c.D} días` : `será dentro de ${c.D} días`}?`;
    if (c.tipo === 'fecha') return `En cierto año, el ${fechaTxt(c.d1, c.m1)} fue ${dia7(c.ini)}. ¿Qué día de la semana fue el ${fechaTxt(c.d2, c.m2)} de ese mismo año?`;
    return `Un mes de 31 días tiene cinco ${dias7(c.ini)}, cinco ${dias7(c.ini + 1)} y cinco ${dias7(c.ini + 2)}. ¿Qué día de la semana es el 1 de ese mes?`;
  }
  const datosSemana = c => (c.tipo === 'fecha' ? [D5_SEM].concat(largos(c.m1, c.m2)) : c.tipo === 'salto' ? [D5_SEM, D5_LET] : [D5_SEM]);
  const figSemana = c => (c.tipo === 'salto' ? semF(c.ini, { finRotulo: '?' }) : c.tipo === 'fecha' ? semF(c.ini, { hoy: fechaTxt(c.d1, c.m1).replace(/ de .*/, ''), }) : fig({ escena: 'mes', titulo: 'Un mes de 31 días', inicio: c.ini, dias: 31, marcas: [{ d: 1, papel: 'dato', pregunta: true }] }));
  function opcionesSemana(c) {
    const ds = [], sg = c.hace ? -1 : 1;
    if (c.tipo === 'salto') {
      ds.push({ id: 'cuenta-hoy', texto: dia7(c.ini + sg * (c.r - 1)), error: 'R-E17', siFuera: `Contaste hoy como uno de los ${c.D} días. «${c.hace ? 'Hace' : 'Dentro de'} 1 día» ya es ${c.hace ? 'ayer' : 'mañana'}: hoy no se cuenta.` });
      ds.push({ id: 'mismo', texto: dia7(c.ini), error: 'R-E18', siFuera: `Las ${c.q} semanas completas no cambian el día, pero ${c.r === 1 ? 'sobra 1 día, y ese sí se cuenta' : `sobran ${c.r} días, y esos sí se cuentan`}.` });
      ds.push({ id: 'sentido', texto: dia7(c.ini - sg * c.r), error: 'R-E19', siFuera: `Bien ${c.r === 1 ? 'el día que sobra' : `los ${c.r} días que sobran`}, pero ${c.hace ? '«hace» va hacia atrás' : '«dentro de» va hacia adelante'}: se ${c.hace ? 'retroceden' : 'avanzan'}.` });
    } else if (c.tipo === 'fecha') {
      ds.push({ id: 'cuenta-ambos', texto: dia7(c.fin + 1), error: 'R-E17', siFuera: `Contaste los dos extremos, el ${c.d1} y el ${c.d2}: así salen ${c.D + 1} días. Del ${fechaTxt(c.d1, c.m1)} al ${fechaTxt(c.d2, c.m2)} pasan ${c.D}.` });
      ds.push({ id: 'mes30', texto: dia7(c.mes30), error: 'R-E21', siFuera: 'Tomaste todos los meses de 30 días. Cada mes tiene sus propios días, y los de 31 corren el día de la semana uno más.' });
      ds.push({ id: 'mismo', texto: dia7(c.ini), error: 'R-E18', siFuera: `Las semanas completas no cambian el día, pero ${c.r === 1 ? 'sobra 1 día que sí se cuenta' : `sobran ${c.r} días que sí se cuentan`}.` });
    } else {
      ds.push({ id: 'ultimo', texto: dia7(c.ini + 2), error: 'R-E17', siFuera: `El ${dia7(c.ini + 2)} es el día en que cae el 31, el último de los tres que se repiten. El 1 es el primero de ellos.` });
      ds.push({ id: 'medio', texto: dia7(c.ini + 1), error: 'R-E18', siFuera: 'El mes trae 4 semanas completas y 3 días más: esos 3 días empiezan el 1, y el del medio es el 2.' });
      ds.push({ id: 'antes', texto: dia7(c.ini - 1), error: 'R-E19', siFuera: `Si el 1 fuera ${dia7(c.ini - 1)}, ese día se repetiría 5 veces, y no el ${dia7(c.ini + 2)}.` });
    }
    return opcionesTexto(c.resp, ds);
  }
  function solSemana(c) {
    if (c.tipo === 'mes31') return { texto: '31 días son 4 semanas completas y 3 días más. Esos 3 días son el 1, el 2 y el 3 del mes: sus días de la semana aparecen 5 veces.', ecuacion: ['31 = 7 × 4 + 3  →  el 1 es ', F(c.resp)] };
    const pre = c.tipo === 'fecha' ? `Del ${fechaTxt(c.d1, c.m1)} al ${fechaTxt(c.d2, c.m2)} pasan ${c.D} días. ` : '';
    return { texto: `${pre}${c.D} = 7 × ${c.q} + ${c.r}: ${c.q === 1 ? 'la semana completa no cambia' : `las ${c.q} semanas completas no cambian`} el día, y ${c.r === 1 ? `sobra 1 día, que se ${c.hace ? 'retrocede' : 'avanza'}` : `sobran ${c.r} días, que se ${c.hace ? 'retroceden' : 'avanzan'}`}.`, ecuacion: [`${dia7(c.ini)} ${c.hace ? '−' : '+'} ${c.r}  →  `, F(c.resp)] };
  }
  const semana = {
    id: 'dia-de-la-semana',
    titulo: 'Las semanas completas no cuentan',
    pregunta: '¿Qué día de la semana será dentro de muchos días?',
    temas: ['Día de la semana de una fecha'],
    pieza: PZ,
    aprendizaje: 'Cada 7 días se repite el día de la semana: de D = 7q + r días, solo cuenta el residuo r.',
    actividad: 'Mover la marca por la hoja del mes y ver su día de la semana.',
    lee: {
      tarjetas: [
        { titulo: 'La hoja del mes', texto: 'En la hoja de setiembre de 2025, el 1 cayó lunes. Cada columna es un día de la semana y cada fila, una semana.',
          pieza: PZ, dibujo: mesJ5(0) },
        { titulo: 'Las letras', texto: ['En esta idea, ', DD, ' son los días que pasan desde el día de partida, ', Q, ' las semanas completas que caben en ellos y ', R, ' los días que sobran.'] },
        { titulo: 'Dividir entre 7', texto: 'Al dividir D entre 7 salen las semanas completas y sobra un residuo de 0 a 6. Por ejemplo, 17 días son 2 semanas completas, 14 días, y sobran 3.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve la marca por el mes y fíjate en la columna donde cae. ¿Qué tienen en común los días de una misma columna?' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'El 1 de setiembre de 2025 cayó lunes. Los días pasan solos por la rueda; arrastra la ficha o cambia los días.',
      mision: {
        texto: 'Lleva la marca al último domingo del mes.',
        logrado: v => v.D === SOL_J5[0],
        bien: ['El 28: pasaron 27 días, 3 semanas completas y 6 días más.'],
      },
      voz: 'Mira en qué columna cae la marca.',
      leyenda: [
        { s: DD, t: 'los días que pasan desde el 1' },
        { s: Q, t: 'las semanas completas: un aro por vuelta' },
        { s: R, t: 'los días que sobran: el arco turquesa' },
      ],
      controles: [{ id: 'D', etiqueta: 'Días que pasan D', min: 0, max: 29, paso: 1, inicio: 3, decimales: 0, color: 'c-o', auto: { velocidad: 2.4, modo: 'repite' } }],
      // La ficha se arrastra por el borde de la rueda; cada vuelta suma 7 días (desenrollar la deja en la vuelta más
      // cercana a la que ya iba).
      arrastres: [{ id: 'ficha', etiqueta: 'La ficha de la rueda', color: 'c-o',
        donde: v => { const g = geoV().rueda; return ptoV(g.cx, g.cy, g.R + 4.5, (Motor.diaSemana(INI_J5).indice + v.D) * geoV().sector); },
        mover: (p, v) => {
          const g = geoV().rueda;
          if (Math.hypot(p.x - g.cx, p.y - g.cy) < 8) return {};
          const pos = Motor.gradosDe(p.x - g.cx, p.y - g.cy) / geoV().sector - Motor.diaSemana(INI_J5).indice;
          return { D: Math.max(0, Math.min(29, Motor.desenrollar(pos, 7, v.D))) };
        } }],
      dibujo: v => ruedaJ5(v.D),
      lectura: v => { const k = Math.floor(v.D + 1e-9), s = Motor.semanas(k); return [DD, ` = 7 × ${s.semanas} + ${s.resto}: `, R, ` = ${s.resto} → ${Motor.diaSemana(Motor.sumarDias(INI_J5, k)).nombre}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Hoy es lunes. ¿Qué día de la semana será dentro de 100 días?',
      datos: [D5_SEM],
      voz: 'Piensa qué hacen las semanas completas.',
      opciones: [
        { id: 'cuenta-hoy', texto: 'Martes', error: 'R-E17', siFuera: 'Contaste hoy como uno de los 100 días. «Dentro de 1 día» ya es mañana: hoy no se cuenta.' },
        { id: 'c', texto: 'Miércoles', correcta: true },
        { id: 'mismo', texto: 'Lunes', error: 'R-E18', siFuera: 'Las semanas completas no cambian el día, pero 100 no es un número exacto de semanas: sobran días.' },
        { id: 'sentido', texto: 'Sábado', error: 'R-E19', siFuera: 'Retrocediste los días que sobran, pero «dentro de» va hacia adelante.' },
      ],
      dibujo: semF(0, { finRotulo: '?' }),
      // Lo que revela gira solo: la ficha da sus 14 vueltas desde el lunes y avanza 2 días más.
      revelar: (() => { const s = Motor.semanas(100); return figV({ escena: 'rueda', inicio: 0, D: 100, vueltas: s.semanas, resto: s.resto, anima: true,
        rotCentro: `${s.semanas} vueltas`, rotVueltas: `100 = 7 × ${s.semanas} + ${s.resto}: ${Motor.DIAS[(0 + 100) % 7]}` }); })(),
      coincide: 'Coincide: 14 semanas completas devuelven al lunes, y los 2 días que sobran llevan al miércoles.',
      noCoincide: 'Revisemos qué pasa con las semanas completas y con los días que sobran.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'semana', inicio: 0, hoy: 'hoy', fin: [null, null, 2], finRotulo: [null, null, 'en 100 días'], salto: [null, null, { t: '+2', papel: 'factor' }], cuenta: ['100 = 7 × 14 + 2', '14 semanas: otra vez lunes', { t: 'lunes + 2 = miércoles', papel: 'seguro' }] },
      voz: 'Primero, las semanas completas.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Cada 7 días vuelve a ser lunes. Se divide 100 entre 7 para separar las semanas completas.', ecuacion: ['100 = 7 × 14 + 2'] },
        { estado: { corte: 1 }, texto: 'Las 14 semanas completas, 98 días, llevan a otro lunes. Sobran 2 días.', ecuacion: [Q, ' = 14,   ', R, ' = 2'] },
        { estado: { corte: 2 }, texto: 'Desde ese lunes se avanzan los 2 días que sobran.', ecuacion: ['lunes + 2  →  ', F('miércoles')] },
      ],
    },
    regla: {
      texto: 'Cada 7 días se repite el día de la semana. Se divide D entre 7: salen q semanas completas y sobra el residuo r. Las q semanas completas no cambian el día; solo cuenta el residuo r. Dentro de D días, se avanzan r días; hace D días, se retroceden r.',
      ecuacion: [DD, ' = 7', Q, ' + ', R, '   →   se avanzan ', R, ' días'],
      dibujo: semF(0, { fin: 2, finRotulo: 'en 100 días', salto: { t: '+2', papel: 'factor' }, cuenta: '100 = 7 × 14 + 2' }),
      condicion: 'se cuentan los días que pasan, sin el de partida: «dentro de 1 día» es mañana.',
      voz: 'Las semanas completas no cuentan.',
    },
    // En el mundo: en el Perú, el Día de la Madre se celebra el segundo domingo de mayo y el Día del Padre, el tercer
    // domingo de junio (costumbre). El primer domingo de un mes cae entre el 1 y el 7; cada domingo siguiente, 7 días
    // después. La pregunta usa la regla con el tercer domingo.
    mundo: {
      hecho: 'El Día de la Madre cae del 8 al 14',
      parrafos: [
        'En el Perú, el Día de la Madre se celebra el segundo domingo de mayo. Su fecha cambia cada año, pero nunca sale de una misma semana del mes.',
        'El primer domingo de mayo cae entre el 1 y el 7. El segundo llega una semana completa después, 7 días más: entre el 8 y el 14 de mayo.',
      ],
      pregunta: {
        texto: 'El Día del Padre se celebra el tercer domingo de junio. ¿Entre qué fechas cae siempre?',
        opciones: [
          { id: 'c', texto: 'Entre el 15 y el 21 de junio', correcta: true },
          { id: 'tres', texto: 'Entre el 22 y el 28 de junio', error: 'R-E17', siFuera: 'Sumaste tres semanas al primer domingo, pero el tercero está solo dos semanas después del primero.' },
          { id: 'dos', texto: 'Entre el 8 y el 14 de junio', error: 'R-E18', siFuera: 'Esas son las fechas del segundo domingo. El tercero llega una semana después.' },
        ],
        porque: 'El primer domingo de junio cae entre el 1 y el 7. El tercero llega dos semanas completas después, 14 días más: entre el 15 y el 21.',
      },
      fuente: 'Costumbre en el Perú: Día de la Madre, segundo domingo de mayo; Día del Padre, tercer domingo de junio.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['salto', 'fecha', 'mes31'][s % 3], c = casoSemana(r, tipo, 'resuelve');
        const sol = solSemana(c);
        return {
          enunciado: enunSemana(c), datos: datosSemana(c), dibujo: figSemana(c),
          pasos: [
            { tipo: 'pide', texto: c.tipo === 'mes31' ? 'Piden el día de la semana del 1.' : 'Piden un día de la semana.' },
            { tipo: 'datos', texto: c.tipo === 'mes31' ? 'El mes tiene 31 días y tres días de la semana se repiten 5 veces.' : c.tipo === 'fecha' ? `El ${fechaTxt(c.d1, c.m1)} fue ${dia7(c.ini)}.` : `Hoy es ${dia7(c.ini)}; ${c.hace ? 'hace' : 'dentro de'} ${c.D} días.` },
            { tipo: 'regla', texto: 'Cada 7 días se repite el día de la semana: solo cuentan los días que sobran de las semanas completas.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: c.tipo === 'mes31' ? `Comprobación: si el 1 es ${c.resp}, el 29, el 30 y el 31 son ${dia7(c.ini)}, ${dia7(c.ini + 1)} y ${dia7(c.ini + 2)}.` : `Comprobación: ${c.q} semanas son ${7 * c.q} días, y ${7 * c.q} + ${c.r} = ${c.D}.` },
          ],
          respuesta: [F(c.resp)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 dentro de (o hace) D días · 1 otra fecha del año, con los días de cada mes ·
    // 2 el mes de 31 días con tres días que se repiten 5 veces.
    ahoraTu: {
      pieza: PZ,
      voz: 'Saca las semanas completas.',
      generar(s) {
        const r = azar(s), tipo = ['salto', 'fecha', 'mes31'][s % 3];
        const { c, ops } = conOpciones(() => casoSemana(r, tipo, 'ahora'), opcionesSemana);
        return { pregunta: enunSemana(c), datos: datosSemana(c), dibujo: figSemana(c), opciones: ops, solucion: solSemana(c) };
      },
    },
  };

  // ---------- Ejemplos de «Las semanas completas no cuentan» ----------
  // Las fechas reales (11 y 13) se comprueban con Date en la prueba de la unidad.
  const avanza = (ini, D) => dia7(ini + D);
  const EJEMPLOS_SEM = [
    ejemplo({ nivel: 1, titulo: 'Dentro de diez días', caso: 'salto|1|10|d', valor: avanza(1, 10), espera: 'viernes',
      enunciado: 'Hoy es martes. ¿Qué día de la semana será dentro de 10 días?', datos: [D5_SEM, D5_LET], figura: semF(1, { finRotulo: '?' }),
      solucion: [{ texto: 'Una semana completa y 3 días más.', ecuacion: ['10\u00a0=\u00a07\u00a0×\u00a01\u00a0+\u00a03,   martes\u00a0+\u00a03\u00a0\u00a0→\u00a0\u00a0', F('viernes')] }],
      respuesta: [F('viernes')] }),
    ejemplo({ nivel: 1, titulo: 'Hace quince días', caso: 'salto|3|15|h', valor: avanza(3, -15), espera: 'miércoles',
      enunciado: 'Hoy es jueves. ¿Qué día de la semana fue hace 15 días?', datos: [D5_SEM, D5_LET], figura: semF(3, { finRotulo: '?' }),
      solucion: [{ texto: 'Dos semanas completas y 1 día; «hace» va hacia atrás.', ecuacion: ['15\u00a0=\u00a07\u00a0×\u00a02\u00a0+\u00a01,   jueves\u00a0−\u00a01\u00a0\u00a0→\u00a0\u00a0', F('miércoles')] }],
      respuesta: [F('miércoles')] }),
    ejemplo({ nivel: 1, titulo: 'Mañana y ayer', caso: 'cadena|1', valor: avanza(5, -2), espera: 'jueves',
      enunciado: 'Si mañana es sábado, ¿qué día fue ayer?', datos: [D5_SEM],
      solucion: [{ texto: 'Mañana es sábado, así que hoy es viernes; ayer fue el día anterior.', ecuacion: ['sábado − 2  →  ', F('jueves')] }],
      respuesta: [F('jueves')] }),
    ejemplo({ nivel: 1, titulo: 'Dentro de treinta días', caso: 'salto|6|30|d', valor: avanza(6, 30), espera: 'martes',
      enunciado: 'Hoy es domingo. ¿Qué día de la semana será dentro de 30 días?', datos: [D5_SEM, D5_LET], figura: semF(6, { finRotulo: '?' }),
      solucion: [{ texto: 'Cuatro semanas completas y 2 días más.', ecuacion: ['30\u00a0=\u00a07\u00a0×\u00a04\u00a0+\u00a02,   domingo\u00a0+\u00a02\u00a0\u00a0→\u00a0\u00a0', F('martes')] }],
      respuesta: [F('martes')] }),
    ejemplo({ nivel: 1, titulo: 'Semanas en 45 días', caso: 'div|45', valor: `${Math.floor(45 / 7)}|${45 % 7}`, espera: '6|3',
      enunciado: '¿Cuántas semanas completas hay en 45 días, y cuántos días sobran?', datos: [D5_SEM, D5_LET],
      solucion: [{ texto: 'Se divide 45 entre 7.', ecuacion: ['45 = 7 × 6 + 3  →  ', Q, ' = ', F('6'), ',  ', R, ' = ', F('3')] }],
      respuesta: [F('6 semanas'), ' y ', F('3 días')] }),
    ejemplo({ nivel: 2, titulo: 'El pasado mañana de ayer', caso: 'cadena|2', valor: avanza(4, -1), espera: 'jueves',
      enunciado: 'Si el pasado mañana de ayer es viernes, ¿qué día es hoy?', datos: [D5_SEM, 'Pasado mañana: dentro de 2 días.'],
      solucion: [{ texto: 'Ayer es hoy − 1, y su pasado mañana es (hoy − 1) + 2 = hoy + 1: mañana.', ecuacion: ['hoy + 1 = viernes'] },
        { texto: 'Mañana es viernes.', ecuacion: ['hoy  →  ', F('jueves')] }],
      respuesta: [F('jueves')] }),
    ejemplo({ nivel: 2, titulo: 'Dentro del mismo mes', caso: 'fecha|0|22', valor: avanza(0, 22), espera: 'martes',
      enunciado: 'En cierto año, el 3 de abril fue lunes. ¿Qué día de la semana fue el 25 de abril?', datos: [D5_SEM], figura: fig({ escena: 'mes', titulo: 'Abril', inicio: 5, dias: 30, marcas: [{ d: 3, papel: 'dato' }, { d: 25, papel: 'factor', pregunta: true }] }),
      solucion: [{ texto: 'Del 3 al 25 pasan 22 días.', ecuacion: ['22\u00a0=\u00a07\u00a0×\u00a03\u00a0+\u00a01,   lunes\u00a0+\u00a01\u00a0\u00a0→\u00a0\u00a0', F('martes')] }],
      respuesta: [F('martes')] }),
    ejemplo({ nivel: 2, titulo: 'De marzo a mayo', caso: 'fecha|2|53', valor: avanza(2, entreFechas(10, 2, 2, 4)), espera: 'domingo',
      enunciado: 'En cierto año, el 10 de marzo fue miércoles. ¿Qué día de la semana fue el 2 de mayo?', datos: [D5_SEM].concat(largos(2, 4)),
      solucion: [{ texto: 'Del 10 al 31 de marzo pasan 21 días; abril suma 30, y mayo, 2.', ecuacion: ['21 + 30 + 2 = 53'] },
        { texto: '53 son 7 semanas y 4 días más.', ecuacion: ['53\u00a0=\u00a07\u00a0×\u00a07\u00a0+\u00a04,   miércoles\u00a0+\u00a04\u00a0\u00a0→\u00a0\u00a0', F('domingo')] }],
      respuesta: [F('domingo')] }),
    ejemplo({ nivel: 2, titulo: 'Tres días que se repiten', caso: 'mes31|4', valor: dia7(4), espera: 'viernes',
      enunciado: 'Un mes de 31 días tiene cinco viernes, cinco sábados y cinco domingos. ¿Qué día de la semana es el 1?', datos: [D5_SEM],
      solucion: [{ texto: '31 días son 4 semanas y 3 días más. Los días que se repiten 5 veces son los del 1, el 2 y el 3.', ecuacion: ['31 = 7 × 4 + 3'] },
        { texto: 'El primero de los tres es el del 1.', ecuacion: [F('viernes')] }],
      respuesta: [F('viernes')] }),
    ejemplo({ nivel: 2, titulo: 'Hace doscientos días', caso: 'salto|2|200|h', valor: avanza(2, -200), espera: 'sábado',
      enunciado: 'Hoy es miércoles. ¿Qué día de la semana fue hace 200 días?', datos: [D5_SEM, D5_LET],
      solucion: [{ texto: '200 entre 7: 28 semanas completas y 4 días.', ecuacion: ['200 = 7 × 28 + 4'] },
        { texto: '«Hace» va hacia atrás: se retroceden 4 días.', ecuacion: ['miércoles − 4  →  ', F('sábado')] }],
      respuesta: [F('sábado')] }),
    ejemplo({ nivel: 3, titulo: 'Fiestas Patrias de 2027', caso: 'fecha|4|208', letra: 'A', valor: avanza(4, entreFechas(1, 0, 28, 6) - 28), espera: 'miércoles',
      enunciado: 'El 1 de enero de 2027 cae viernes. ¿Qué día de la semana será el 28 de julio de 2027?', datos: [D5_SEM, 'En 2027, febrero tiene 28 días.', 'Enero, marzo, mayo y julio tienen 31 días; abril y junio, 30.'],
      alternativas: ['miércoles', 'jueves', 'viernes', 'martes', 'domingo'], correcta: 'miércoles',
      solucion: [{ texto: 'De enero a junio hay 31 + 28 + 31 + 30 + 31 + 30 = 181 días; del 1 de enero al 1 de julio pasan 181, y al 28 de julio, 27 más.', ecuacion: ['181 + 27 = 208'] },
        { texto: '208 son 29 semanas y 5 días.', ecuacion: ['208\u00a0=\u00a07\u00a0×\u00a029\u00a0+\u00a05,   viernes\u00a0+\u00a05\u00a0\u00a0→\u00a0\u00a0', F('miércoles')] }],
      explica: ['jueves cuenta también el 1 de enero (209 días); viernes cree que las semanas lo dejan igual.', 'martes toma todos los meses de 30 días; domingo retrocede los 5 días.'],
      respuesta: [{ negrita: 'A' }, ', ', F('miércoles')] }),
    ejemplo({ nivel: 3, titulo: 'Un mes de treinta días', caso: 'mes30|5', letra: 'B', valor: `${dia7(5)} y ${dia7(6)}`, espera: 'sábado y domingo',
      enunciado: 'Un mes de 30 días empieza en sábado. ¿Qué días de la semana aparecen 5 veces?', datos: [D5_SEM],
      alternativas: ['solo el sábado', 'sábado y domingo', 'viernes y sábado', 'sábado, domingo y lunes'], correcta: 'sábado y domingo',
      solucion: [{ texto: '30 días son 4 semanas completas y 2 días más: el 29 y el 30.', ecuacion: ['30 = 7 × 4 + 2'] },
        { texto: 'Esos 2 días repiten los del 1 y el 2.', ecuacion: [F('sábado y domingo')] }],
      explica: ['solo el sábado cuenta un día de sobra; sábado, domingo y lunes cuenta tres, como en un mes de 31.', 'viernes y sábado toma el día anterior al 1.'],
      respuesta: [{ negrita: 'B' }, ', ', F('sábado y domingo')] }),
    ejemplo({ nivel: 3, titulo: 'De mayo a julio', caso: 'fecha|6|88', letra: 'C', valor: avanza(6, entreFechas(1, 4, 28, 6)), espera: 'jueves',
      enunciado: 'En cierto año, el 1 de mayo cae domingo. ¿Qué día de la semana cae el 28 de julio?', datos: [D5_SEM].concat(largos(4, 6)),
      alternativas: ['viernes', 'miércoles', 'jueves', 'domingo'], correcta: 'jueves',
      solucion: [{ texto: 'Mayo suma 30 días hasta el 31; junio, 30, y julio, 28.', ecuacion: ['30 + 30 + 28 = 88'] },
        { texto: '88 son 12 semanas y 4 días.', ecuacion: ['88\u00a0=\u00a07\u00a0×\u00a012\u00a0+\u00a04,   domingo\u00a0+\u00a04\u00a0\u00a0→\u00a0\u00a0', F('jueves')] }],
      explica: ['viernes cuenta también el 1 de mayo; miércoles toma mayo de 30 días.', 'domingo cree que las semanas completas lo dejan igual y olvida los días que sobran.'],
      respuesta: [{ negrita: 'C' }, ', ', F('jueves')] }),
    ejemplo({ nivel: 3, titulo: 'Ayeres y mañanas', caso: 'cadena|3', letra: 'D', valor: avanza(0 + 3, 3), espera: 'domingo',
      enunciado: 'Si el ayer del anteayer fue lunes, ¿qué día será el mañana de pasado mañana?', datos: [D5_SEM, 'Anteayer: hace 2 días. Pasado mañana: dentro de 2 días.'],
      alternativas: ['jueves', 'sábado', 'lunes', 'domingo'], correcta: 'domingo',
      solucion: [{ texto: 'El ayer del anteayer es hoy − 3: hoy es lunes + 3, jueves.', ecuacion: ['hoy = jueves'] },
        { texto: 'El mañana de pasado mañana es hoy + 3.', ecuacion: ['jueves + 3  →  ', F('domingo')] }],
      explica: ['jueves es hoy; sábado avanza solo 2 desde hoy; lunes cree que ida y vuelta se cancelan sin pasar por hoy.'],
      respuesta: [{ negrita: 'D' }, ', ', F('domingo')] }),
    ejemplo({ nivel: 3, titulo: 'Los viernes de un mes', caso: 'cuantos|3', letra: 'E', valor: [3, 4, 5].includes(4) ? 5 : 4, espera: 5,
      enunciado: 'Un mes de 31 días empieza en jueves. ¿Cuántos viernes tiene?', datos: [D5_SEM],
      alternativas: ['4', '6', '3', '31', '5'], correcta: '5',
      solucion: [{ texto: '31 días son 4 semanas completas y 3 días más: jueves, viernes y sábado.', ecuacion: ['31 = 7 × 4 + 3'] },
        { texto: 'El viernes está entre esos 3 días: aparece una vez más.', ecuacion: ['4 + 1 = ', F('5')] }],
      explica: ['4 cuenta solo las semanas completas; 6 suma también el jueves.', '3 son los días que sobran; 31 son los días del mes.'],
      respuesta: [{ negrita: 'E' }, ', ', F('5 viernes')] }),
  ];
  semana.ejemplos = EJEMPLOS_SEM;
  juntar('dia-de-la-semana', EJEMPLOS_SEM, ['salto|0|100|d']);

  // ====================================================================================================================
  // ---------- Idea 6: un año corre el día uno o dos ----------
  // Objeto de la primera pantalla: la lista de años del 28 de julio, Fiestas Patrias (rm-cronos, «anios»). Cambia: los
  // años que pasan. · Permanece: la fecha y su día en 2025 (lunes). · Progresa: el día de la semana de cada año y su
  // salto. · Se reserva: una fecha de enero de un año bisiesto (Predice). · Debe verse: el salto es 2 solo cuando el
  // tramo pasa por un 29 de febrero.
  // Días de la semana con el calendario gregoriano (Date en UTC, 0 = lunes): la misma cuenta que comprueba la prueba.
  const dow = (y, m, d) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
  const diasEntre = (y1, m1, d1, y2, m2, d2) => Math.round((Date.UTC(y2, m2, d2) - Date.UTC(y1, m1, d1)) / 86400000);
  const bis = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  // ¿Hay un 29 de febrero entre el d/m del año y y el mismo d/m del año y + 1?
  const cruza = (y, m) => (m <= 1 ? bis(y) : bis(y + 1));
  const filaAnio = (y, m, d, y0, o = {}) => Object.assign({ anio: y, dia: dia7(dow(y, m, d)), salto: y > y0 ? `+${diasEntre(y - 1, m, d, y, m, d) - 364}` : '', cruza: y > y0 && diasEntre(y - 1, m, d, y, m, d) === 366 }, o);
  const anioJ6 = n => fig({ escena: 'anios', fecha: '28 de julio, Fiestas Patrias', filasMax: 9, filas: Array.from({ length: n + 1 }, (_, k) => filaAnio(2025 + k, 6, 28, 2025, k === 0 ? { papel: 'dato' } : k === n ? { papel: 'seguro' } : {})) });
  // El juego vivo: la línea de los años (del 28 de julio al siguiente, con sus 29 de febrero) y la rueda donde la fecha
  // salta 1 o 2 días por año. Todo del motor: desdeFecha da el salto y los 29 de febrero de cada tramo.
  const F6 = k => ({ a: 2025 + k, m: 7, d: 28 });
  const TRAMOS6 = Array.from({ length: 8 }, (_, k) => {
    const r = Motor.desdeFecha({ desde: F6(k), hasta: F6(k + 1) });
    return { anio: 2025 + k, salto: r.resto, feb29: r.febreros29 ? Motor.diasEntre(F6(k), { a: 2026 + k, m: 2, d: 29 }) / r.dias : null };
  });
  const sumaSaltos6 = k => TRAMOS6.slice(0, k).reduce((x, t) => x + t.salto, 0);
  function aniosJ6(n) {
    const k = Math.min(8, Math.floor(n + 1e-9)), hoy = Motor.diaSemana(F6(k));
    return figV({ escena: 'anios', anios: TRAMOS6, n, inicio: Motor.diaSemana(F6(0)).indice, dia: hoy.indice, siguiente: Motor.diaSemana(F6(Math.min(8, k + 1))).indice,
      rotAnio: String(2025 + k), rot29: '29 feb', rotIni: '2025', rotFin: '2033',
      rotInfo: [{ t: String(2025 + k), peso: 700 }, '28 de julio:', { t: hoy.nombre, peso: 700 }, { t: `saltos: ${sumaSaltos6(k)}`, color: 'i' }] });
  }
  const SOL_J6 = Array.from({ length: 9 }, (_, n) => n).filter(n => n > 0 && dow(2025 + n, 6, 28) === dow(2025, 6, 28));
  if (dow(2025, 6, 28) !== 0 || SOL_J6.length !== 1 || SOL_J6[0] !== 6) throw new Error('juego de la idea 6: un solo año');
  const D6_REGLA = 'Bisiesto: divisible entre 4; los terminados en 00, solo si son divisibles entre 400.';
  const D6_365 = '365 = 7 × 52 + 1;  366 = 7 × 52 + 2.';
  const FECHAS6 = [[0, 10], [1, 14], [2, 21], [4, 1], [6, 28], [9, 31], [11, 8], [0, 25], [3, 23], [7, 30]];
  function casoAnio(r, tipo, cual) {
    for (let i = 0; i < 400; i++) {
      const [m, d] = r.elegir(FECHAS6);
      let y, n;
      // En «siglo», el tramo pasa por febrero de un año terminado en 00: el de llegada (marzo a diciembre) o el de partida
      // (enero y febrero).
      if (tipo === 'siglo') { y = r.elegir(cual === 'ahora' ? [2099, 1899, 1999] : [2199, 2299, 2399]) + (m <= 1 ? 1 : 0); n = 1; }
      else if (tipo === 'un') { y = r.ent(cual === 'ahora' ? 2023 : 2040, cual === 'ahora' ? 2039 : 2060); n = 1; }
      else { y = r.ent(2022, 2040); n = r.ent(3, 9); }
      const D = diasEntre(y, m, d, y + n, m, d), r7 = D % 7;
      const c = { tipo, y, m, d, n, D, ini: dow(y, m, d), fin: dow(y + n, m, d), saltos: D - 364 * n };
      if (tipo === 'siglo') c.secular = m <= 1 ? y : y + 1;
      if (tipo === 'siglo' && c.secular % 100 !== 0) throw new Error('casoAnio: el tramo no pasa por un año terminado en 00');
      if ((c.ini + r7) % 7 !== c.fin) throw new Error('casoAnio: cuenta');
      c.resp = dia7(c.fin);
      c.clave = `${tipo}|${y}|${m}|${d}|${n}`;
      if (usado('bisiestos', c.clave)) continue;
      return c;
    }
    throw new Error('casoAnio');
  }
  const fechaA = (c, y) => `${c.d} de ${MESES[c.m]} de ${y}`;
  // El verbo va en pasado si la fecha ya pasó (antes de diciembre de 2026) y en presente si no.
  const cae = (y, m) => (y < 2026 || (y === 2026 && m < 11) ? 'cayó' : 'cae');
  function enunAnio(c) { return `El ${fechaA(c, c.y)} ${cae(c.y, c.m)} ${dia7(c.ini)}. ¿Qué día de la semana ${cae(c.y + c.n, c.m)} el ${fechaA(c, c.y + c.n)}?`; }
  const datosAnio = c => [D6_REGLA, D6_365];
  const figAnio = c => fig({ escena: 'anios', fecha: `${c.d} de ${MESES[c.m]}`, filas: [{ anio: c.y, dia: dia7(c.ini), papel: 'dato' }, { anio: c.y + c.n, pregunta: true }] });
  function opcionesAnio(c) {
    const ds = [];
    if (c.tipo === 'un' || c.tipo === 'siglo') {
      const otro = c.saltos === 2 ? 1 : 2;
      ds.push({ id: 'otro', texto: dia7(c.ini + otro), error: c.tipo === 'siglo' ? 'R-E20' : 'R-E24', siFuera: c.saltos === 2 ? `El tramo pasa por un 29 de febrero: son 366 días, y el día avanza 2, no 1.` : c.tipo === 'siglo' ? `El ${c.secular} termina en 00 y no se divide entre 400: no es bisiesto. Pasan 365 días y el día avanza 1.` : `Entre las dos fechas no hay ningún 29 de febrero: pasan 365 días y el día avanza 1.` });
      ds.push({ id: 'mismo', texto: dia7(c.ini), error: 'R-E18', siFuera: `52 semanas son 364 días, pero el año tiene ${c.D}: sobran días y el día de la semana cambia.` });
      ds.push({ id: 'atras', texto: dia7(c.ini - c.saltos), error: 'R-E19', siFuera: 'Retrocediste los días que sobran, pero se va de un año al siguiente: se avanza.' });
    } else {
      ds.push({ id: 'sin-bis', texto: dia7(c.ini + c.n), error: 'R-E20', siFuera: `Avanzaste ${pl(c.n, 'día', 'días')}, uno por año, pero ${c.saltos - c.n === 1 ? 'un tramo pasa' : `${c.saltos - c.n} tramos pasan`} por un 29 de febrero y avanzan uno más.` });
      ds.push({ id: 'todos', texto: dia7(c.ini + c.n + Array.from({ length: c.n + 1 }, (_, k) => c.y + k).filter(bis).length), error: 'R-E24', siFuera: 'Contaste todos los años bisiestos de la lista, pero solo cuenta un 29 de febrero que cae entre las dos fechas.' });
      ds.push({ id: 'mismo', texto: dia7(c.ini), error: 'R-E18', siFuera: 'Cada año corre el día de la semana: los días que sobran de las semanas se van sumando.' });
    }
    return opcionesTexto(c.resp, ds);
  }
  function solAnio(c) {
    if (c.n === 1) return { texto: `Del ${fechaA(c, c.y)} al ${fechaA(c, c.y + 1)} ${c.saltos === 2 ? 'hay un 29 de febrero: pasan 366 días' : `no hay 29 de febrero${c.tipo === 'siglo' ? ` (${c.secular} no es bisiesto)` : ''}: pasan 365 días`}.`, ecuacion: [`${c.D}\u00a0=\u00a07\u00a0×\u00a052\u00a0+\u00a0${c.saltos},   ${dia7(c.ini)}\u00a0+\u00a0${c.saltos}\u00a0\u00a0→\u00a0\u00a0`, F(c.resp)] };
    return { texto: `Son ${pl(c.n, 'año', 'años')}, y ${c.saltos - c.n === 1 ? 'uno de los tramos pasa' : `${c.saltos - c.n} de los tramos pasan`} por un 29 de febrero: el día avanza ${c.n} + ${c.saltos - c.n} = ${c.saltos}.`, ecuacion: [`${dia7(c.ini)} + ${c.saltos}  →  `, F(c.resp)] };
  }
  const bisiestos = {
    id: 'bisiestos',
    titulo: 'Uno o dos días por año',
    pregunta: '¿En qué día cae una fecha al año siguiente?',
    temas: ['Años normales y bisiestos'],
    pieza: PZ,
    aprendizaje: 'De un año al siguiente, una fecha avanza un día de la semana, o dos si en medio hay un 29 de febrero.',
    actividad: 'Avanzar los años del 28 de julio y ver cuánto se corre el día.',
    lee: {
      tarjetas: [
        { titulo: 'La lista de años', texto: 'El 28 de julio es Fiestas Patrias en el Perú. En 2025 cayó lunes. La lista muestra en qué día de la semana cae esa fecha, año tras año.',
          pieza: PZ, dibujo: anioJ6(0) },
        { titulo: 'Años de 365 o 366 días', texto: 'Un año normal tiene 365 días. Un año bisiesto tiene 366: su febrero trae un día más, el 29. Son bisiestos los años divisibles entre 4, salvo los que terminan en 00 y no se dividen entre 400: 1900 no lo fue y 2000 sí.' },
        { titulo: 'Qué mirar al jugar', texto: 'Avanza los años y mira cuánto se corre el día en cada fila. ¿Cuándo salta dos días en vez de uno?' },
      ],
    },
    juega: {
      pieza: PZV,
      consigna: 'El 28 de julio de 2025 cayó lunes. Los años pasan solos: mira en qué día cae la misma fecha, o arrastra el año tú.',
      mision: {
        texto: 'Llega al primer año en que el 28 de julio vuelva a caer lunes.',
        logrado: v => v.n === SOL_J6[0],
        bien: ['2031: los saltos suman 7, una semana entera. Uno de ellos fue de 2.'],
      },
      voz: 'Mira la columna del salto.',
      leyenda: [
        { s: 'Salto', t: 'los días que se corre la fecha cada año' },
        { s: '29 feb', t: 'el rombo: un 29 de febrero' },
      ],
      controles: [{ id: 'n', etiqueta: 'Años después', min: 0, max: 8, paso: 1, inicio: 0, decimales: 0, color: 'c-o', auto: { velocidad: 0.65, modo: 'repite' } }],
      arrastres: [{ id: 'anio', etiqueta: 'El año en la línea', color: 'c-o',
        donde: v => { const g = geoV(); return { x: g.x0 + v.n / 8 * (g.x1 - g.x0), y: g.anios.yEje }; },
        mover: p => { const g = geoV(); return { n: 8 * (p.x - g.x0) / (g.x1 - g.x0) }; } }],
      dibujo: v => aniosJ6(v.n),
      lectura: v => { const k = Math.floor(v.n + 1e-9), s = sumaSaltos6(k); return [`${pl(k, 'año', 'años')}, saltos que suman ${s}: `, `${Motor.diaSemana(F6(k)).nombre}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'El 10 de enero de 2027 cae domingo. ¿Qué día de la semana será el 10 de enero de 2028?',
      datos: ['2028 es bisiesto: tiene 29 de febrero.', D6_365],
      voz: 'Piensa dónde cae el 29 de febrero de 2028.',
      opciones: [
        { id: 'c', texto: 'Lunes', correcta: true },
        { id: 'dos', texto: 'Martes', error: 'R-E24', siFuera: 'Contaste el 29 de febrero de 2028, pero llega después del 10 de enero: entre las dos fechas pasan 365 días, no 366.' },
        { id: 'mismo', texto: 'Domingo', error: 'R-E18', siFuera: '52 semanas son 364 días, pero el año tiene 365: sobra un día.' },
        { id: 'atras', texto: 'Sábado', error: 'R-E19', siFuera: 'Retrocediste el día que sobra, pero se va al año siguiente: se avanza.' },
      ],
      dibujo: fig({ escena: 'anios', fecha: '10 de enero', filas: [{ anio: 2027, dia: 'domingo', papel: 'dato' }, { anio: 2028, pregunta: true }] }),
      revelar: fig({ escena: 'anios', fecha: '10 de enero', filas: [{ anio: 2027, dia: 'domingo', papel: 'dato' }, { anio: 2028, dia: 'lunes', salto: '+1', papel: 'seguro' }] }),
      coincide: 'Coincide: el 29 de febrero de 2028 cae después del 10 de enero, así que pasan 365 días y el día avanza uno.',
      noCoincide: 'Revisemos si el 29 de febrero cae entre las dos fechas.',
    },
    mira: {
      pieza: PZ,
      datos: { escena: 'anios', fecha: '10 de enero', filas: [[{ anio: 2027, dia: 'domingo', papel: 'dato' }, { anio: 2028, pregunta: true }], [{ anio: 2027, dia: 'domingo', papel: 'dato' }, { anio: 2028, pregunta: true, salto: '+1' }], [{ anio: 2027, dia: 'domingo', papel: 'dato' }, { anio: 2028, dia: 'lunes', salto: '+1', papel: 'seguro' }]] },
      voz: 'Primero, dónde cae el 29 de febrero.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Del 10 de enero de 2027 al 10 de enero de 2028 pasa un año. Hay que ver si en ese tramo hay un 29 de febrero.' },
        { estado: { corte: 1 }, texto: 'El 29 de febrero de 2028 llega después del 10 de enero de 2028: queda fuera. Pasan 365 días.', ecuacion: ['365 = 7 × 52 + 1'] },
        { estado: { corte: 2 }, texto: 'Las 52 semanas no cambian el día; sobra 1.', ecuacion: ['domingo + 1  →  ', F('lunes')] },
      ],
    },
    regla: {
      texto: 'De una fecha a la misma fecha del año siguiente pasan 365 días, 52 semanas y 1 día: el día de la semana avanza 1. Si en ese tramo hay un 29 de febrero, pasan 366 días y avanza 2. Son bisiestos los años divisibles entre 4, salvo los terminados en 00 que no se dividen entre 400.',
      ecuacion: ['365\u00a0=\u00a07\u00a0×\u00a052\u00a0+\u00a01', '   ·   ', '366\u00a0=\u00a07\u00a0×\u00a052\u00a0+\u00a02'],
      dibujo: anioJ6(4),
      condicion: 'se mira si el 29 de febrero cae entre las dos fechas, no solo si el año es bisiesto.',
      voz: '¿Hay un 29 de febrero en medio?',
    },
    // En el mundo: US Naval Observatory, «Leap Years»: los años seculares solo son bisiestos si se dividen entre 400 (2000
    // sí, 2100 no); el año trópico dura unos 365,24 días. La pregunta cuenta los 29 de febrero de 2001 a 2100: 2004 a
    // 2096, de 4 en 4, son 24.
    mundo: {
      hecho: 'El año 2100 no tendrá 29 de febrero',
      parrafos: [
        'Un año del calendario dura 365 días, pero la Tierra tarda unos 365,24 días en dar la vuelta al Sol. Para no desfasarse, se agrega un día cada cuatro años: el 29 de febrero.',
        'Un día cada cuatro años es un poco demasiado, así que los años que terminan en 00 solo son bisiestos si se dividen entre 400. Por eso 2000 tuvo 29 de febrero, y 2100 no lo tendrá.',
      ],
      pregunta: {
        texto: '¿Cuántos 29 de febrero hay desde el 1 de enero de 2001 hasta el 31 de diciembre de 2100?',
        opciones: [
          { id: 'c', texto: '24', correcta: true },
          { id: 'con2100', texto: '25', error: 'R-E20', siFuera: 'Contaste 2100 como bisiesto, pero termina en 00 y no se divide entre 400.' },
          { id: 'con2000', texto: '26', error: 'R-E17', siFuera: 'El 2000 sí tuvo 29 de febrero, pero queda fuera: el tramo empieza en 2001. Y 2100 no lo tendrá.' },
        ],
        porque: 'Los años divisibles entre 4 del tramo van de 2004 a 2100: son 25. Pero 2100 no es bisiesto, porque no se divide entre 400: quedan 24.',
      },
      fuente: 'US Naval Observatory, «Leap Years»: 2000 fue bisiesto y 2100 no lo será.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = ['un', 'varios', 'siglo'][s % 3], c = casoAnio(r, tipo, 'resuelve');
        const sol = solAnio(c);
        return {
          enunciado: enunAnio(c), datos: datosAnio(c), dibujo: figAnio(c),
          pasos: [
            { tipo: 'pide', texto: `Piden el día de la semana del ${fechaA(c, c.y + c.n)}.` },
            { tipo: 'datos', texto: `El ${fechaA(c, c.y)} ${cae(c.y, c.m)} ${dia7(c.ini)}; pasan ${pl(c.n, 'año', 'años')}.` },
            { tipo: 'regla', texto: 'Cada año el día avanza 1; avanza 2 si en ese tramo hay un 29 de febrero.' },
            { tipo: 'cuentas', texto: sol.texto, ecuacion: sol.ecuacion },
            { tipo: 'sentido', texto: `Comprobación: de una fecha a la otra pasan ${c.D} días, y ${c.D} = 7 × ${Math.floor(c.D / 7)} + ${c.D % 7}: el día avanza ${c.D % 7}.` },
          ],
          respuesta: [F(c.resp)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 un año · 1 varios años · 2 un tramo que pasa por un año terminado en 00.
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca los 29 de febrero que caen en medio.',
      generar(s) {
        const r = azar(s), tipo = ['un', 'varios', 'siglo'][s % 3];
        const { c, ops } = conOpciones(() => casoAnio(r, tipo, 'ahora'), opcionesAnio);
        return { pregunta: enunAnio(c), datos: datosAnio(c), dibujo: figAnio(c), opciones: ops, solucion: solAnio(c) };
      },
    },
  };

  // ---------- Ejemplos de «Un año corre el día uno o dos» ----------
  // Los días de la semana salen de Date (calendario gregoriano) y se comparan con lo esperado al cargar.
  const lista6 = (y0, y1, m, d) => fig({ escena: 'anios', fecha: `${d} de ${MESES[m]}`, filas: [{ anio: y0, dia: dia7(dow(y0, m, d)), papel: 'dato' }, { anio: y1, pregunta: true }] });
  const EJEMPLOS_BIS = [
    ejemplo({ nivel: 1, titulo: 'El año 2028', caso: 'es|2028', valor: bis(2028), espera: true,
      enunciado: '¿Cuántos días tiene el año 2028?', datos: [D6_REGLA],
      solucion: [{ texto: '2028 se divide entre 4 (2028 = 4 × 507) y no termina en 00: es bisiesto.', ecuacion: [F('366'), ' días'] }],
      respuesta: [F('366 días')] }),
    ejemplo({ nivel: 1, titulo: 'El año 1900', caso: 'es|1900', valor: bis(1900), espera: false,
      enunciado: '¿Cuántos días tuvo el año 1900?', datos: [D6_REGLA],
      solucion: [{ texto: '1900 se divide entre 4, pero termina en 00 y no se divide entre 400 (1900 ÷ 400 = 4,75): no fue bisiesto.', ecuacion: [F('365'), ' días'] }],
      respuesta: [F('365 días')] }),
    ejemplo({ nivel: 1, titulo: 'El año 2000', caso: 'es|2000', valor: bis(2000), espera: true,
      enunciado: '¿Tuvo 29 de febrero el año 2000?', datos: [D6_REGLA],
      solucion: [{ texto: '2000 termina en 00, pero se divide entre 400 (2000 = 400 × 5): sí fue bisiesto.', ecuacion: [F('Sí: 366 días')] }],
      respuesta: [F('Sí, tuvo 29 de febrero')] }),
    ejemplo({ nivel: 1, titulo: 'Un año sin 29 de febrero', caso: 'un|2026|4|5|1', valor: dia7(dow(2027, 4, 5)), espera: 'miércoles',
      enunciado: 'El 5 de mayo de 2026 cayó martes. ¿Qué día de la semana cae el 5 de mayo de 2027?', datos: [D6_REGLA, D6_365], figura: lista6(2026, 2027, 4, 5),
      solucion: [{ texto: 'Entre las dos fechas no hay 29 de febrero (2027 no es bisiesto): pasan 365 días.', ecuacion: ['martes + 1  →  ', F('miércoles')] }],
      respuesta: [F('miércoles')] }),
    ejemplo({ nivel: 1, titulo: 'Febrero de 2032', caso: 'feb|2032', valor: bis(2032) ? 29 : 28, espera: 29,
      enunciado: '¿Cuántos días tiene febrero de 2032?', datos: [D6_REGLA],
      solucion: [{ texto: '2032 = 4 × 508 y no termina en 00: es bisiesto, y su febrero trae el 29.', ecuacion: [F('29'), ' días'] }],
      respuesta: [F('29 días')] }),
    ejemplo({ nivel: 2, titulo: 'Un tramo con 29 de febrero', caso: 'un|2027|2|15|1', valor: dia7(dow(2028, 2, 15)), espera: dia7(dow(2027, 2, 15) + 2),
      enunciado: `El 15 de marzo de 2027 cae ${dia7(dow(2027, 2, 15))}. ¿Qué día de la semana cae el 15 de marzo de 2028?`, datos: [D6_REGLA, D6_365], figura: lista6(2027, 2028, 2, 15),
      solucion: [{ texto: 'El 29 de febrero de 2028 cae entre las dos fechas: pasan 366 días.', ecuacion: [`${dia7(dow(2027, 2, 15))} + 2  →  `, F(dia7(dow(2028, 2, 15)))] }],
      respuesta: [F(dia7(dow(2028, 2, 15)))] }),
    ejemplo({ nivel: 2, titulo: 'Año nuevo de 2025', caso: 'un|2024|0|1|1', valor: dia7(dow(2025, 0, 1)), espera: 'miércoles',
      enunciado: 'El 1 de enero de 2024 cayó lunes. ¿Qué día de la semana cayó el 1 de enero de 2025?', datos: [D6_REGLA, D6_365], figura: lista6(2024, 2025, 0, 1),
      solucion: [{ texto: '2024 fue bisiesto, y su 29 de febrero cae entre las dos fechas: pasan 366 días.', ecuacion: ['lunes + 2  →  ', F('miércoles')] }],
      respuesta: [F('miércoles')] }),
    ejemplo({ nivel: 2, titulo: 'Bisiestos de 2001 a 2030', caso: 'cuantos|2001|2030', valor: Array.from({ length: 30 }, (_, k) => 2001 + k).filter(bis).length, espera: 7,
      enunciado: '¿Cuántos años bisiestos hay de 2001 a 2030, ambos incluidos?', datos: [D6_REGLA],
      solucion: [{ texto: 'Los divisibles entre 4 del tramo van de 2004 a 2028, de 4 en 4; ninguno termina en 00.', ecuacion: ['(2028 − 2004) ÷ 4 + 1 = ', F('7')] }],
      respuesta: [F('7 años')] }),
    ejemplo({ nivel: 2, titulo: 'Fiestas Patrias de 2030', caso: 'varios|2025|6|28|5', valor: dia7(dow(2030, 6, 28)), espera: 'domingo',
      enunciado: 'El 28 de julio de 2025 cayó lunes. ¿Qué día de la semana caerá el 28 de julio de 2030?', datos: [D6_REGLA, D6_365], figura: lista6(2025, 2030, 6, 28),
      solucion: [{ texto: 'Son 5 años; solo el tramo de 2027 a 2028 pasa por un 29 de febrero.', ecuacion: ['5 + 1 = 6'] },
        { texto: 'El día avanza 6.', ecuacion: ['lunes + 6  →  ', F('domingo')] }],
      respuesta: [F('domingo')] }),
    ejemplo({ nivel: 2, titulo: 'De 2099 a 2100', caso: 'siglo|2099|2|1|1', valor: dia7(dow(2100, 2, 1)), espera: dia7(dow(2099, 2, 1) + 1),
      enunciado: `El 1 de marzo de 2099 cae ${dia7(dow(2099, 2, 1))}. ¿Qué día de la semana cae el 1 de marzo de 2100?`, datos: [D6_REGLA, D6_365], figura: lista6(2099, 2100, 2, 1),
      solucion: [{ texto: '2100 termina en 00 y no se divide entre 400: no es bisiesto, y no hay 29 de febrero en medio.', ecuacion: [`${dia7(dow(2099, 2, 1))} + 1  →  `, F(dia7(dow(2100, 2, 1)))] }],
      respuesta: [F(dia7(dow(2100, 2, 1)))] }),
    ejemplo({ nivel: 3, titulo: 'Bisiestos alrededor de 1900', caso: 'cuantos|1890|1910', letra: 'B', valor: Array.from({ length: 21 }, (_, k) => 1890 + k).filter(bis).length, espera: 4,
      enunciado: '¿Cuántos años bisiestos hubo de 1890 a 1910, ambos incluidos?', datos: [D6_REGLA],
      alternativas: ['5', '4', '6', '3'], correcta: '4',
      solucion: [{ texto: 'Los divisibles entre 4 son 1892, 1896, 1900, 1904 y 1908.', ecuacion: ['5 años'] },
        { texto: '1900 termina en 00 y no se divide entre 400: no fue bisiesto.', ecuacion: ['5 − 1 = ', F('4')] }],
      explica: ['5 cuenta 1900 como bisiesto; 6 cuenta además 1910, que no se divide entre 4.', '3 deja fuera también 1892 o 1908, que sí son bisiestos.'],
      respuesta: [{ negrita: 'B' }, ', ', F('4 años')] }),
    ejemplo({ nivel: 3, titulo: 'Fiestas Patrias de 2033', caso: 'varios|2025|6|28|8', letra: 'C', valor: dia7(dow(2033, 6, 28)), espera: 'jueves',
      enunciado: 'El 28 de julio de 2025 cayó lunes. ¿Qué día de la semana caerá el 28 de julio de 2033?', datos: [D6_REGLA, D6_365],
      alternativas: ['martes', 'viernes', 'jueves', 'lunes', 'miércoles'], correcta: 'jueves',
      solucion: [{ texto: 'Son 8 años, y dos tramos pasan por un 29 de febrero: el de 2028 y el de 2032.', ecuacion: ['8 + 2 = 10 = 7 + 3'] },
        { texto: 'El día avanza 3.', ecuacion: ['lunes + 3  →  ', F('jueves')] }],
      explica: ['martes avanza solo 8, uno por año, sin los 29 de febrero; viernes cuenta también el 2024, que queda fuera.', 'lunes cree que los años no cambian el día; miércoles cuenta solo los dos 29 de febrero y olvida el día que corre cada año.'],
      respuesta: [{ negrita: 'C' }, ', ', F('jueves')] }),
    ejemplo({ nivel: 3, titulo: 'Año nuevo de 2101', caso: 'siglo|2100|0|1|1', letra: 'D', valor: dia7(dow(2101, 0, 1)), espera: dia7(dow(2100, 0, 1) + 1),
      enunciado: `El 1 de enero de 2100 cae ${dia7(dow(2100, 0, 1))}. ¿Qué día de la semana cae el 1 de enero de 2101?`, datos: [D6_REGLA, D6_365],
      alternativas: [dia7(dow(2100, 0, 1) + 2), dia7(dow(2100, 0, 1)), dia7(dow(2100, 0, 1) - 1), dia7(dow(2100, 0, 1) + 1)], correcta: dia7(dow(2100, 0, 1) + 1),
      solucion: [{ texto: '2100 termina en 00 y no se divide entre 400: tiene 365 días.', ecuacion: [`${dia7(dow(2100, 0, 1))} + 1  →  `, F(dia7(dow(2101, 0, 1)))] }],
      explica: [`${dia7(dow(2100, 0, 1) + 2)} cree que 2100 es bisiesto; ${dia7(dow(2100, 0, 1))} olvida el día que sobra; ${dia7(dow(2100, 0, 1) - 1)} retrocede.`],
      respuesta: [{ negrita: 'D' }, ', ', F(dia7(dow(2101, 0, 1)))] }),
    ejemplo({ nivel: 3, titulo: 'El último día del año', caso: 'ultimo|3', letra: 'A', valor: dia7(3 + 364), espera: 'jueves',
      enunciado: 'En un año normal, el 1 de enero cae jueves. ¿Qué día de la semana cae el 31 de diciembre?', datos: [D6_365],
      alternativas: ['jueves', 'viernes', 'miércoles', 'sábado'], correcta: 'jueves',
      solucion: [{ texto: 'Del 1 de enero al 31 de diciembre pasan 364 días, no 365: el 1 de enero ya es el primer día.', ecuacion: ['364 = 7 × 52'] },
        { texto: 'Son semanas completas: el mismo día.', ecuacion: [F('jueves')] }],
      explica: ['viernes cuenta 365 días, como si el 31 de diciembre fuera el 1 de enero siguiente; miércoles retrocede un día.', 'sábado avanza 2, como en un año bisiesto.'],
      respuesta: [{ negrita: 'A' }, ', ', F('jueves')] }),
    ejemplo({ nivel: 3, titulo: 'Hacia atrás, hasta el 2000', caso: 'atras|2000', letra: 'E', valor: dia7(dow(2000, 0, 1)), espera: 'sábado',
      enunciado: 'El 1 de enero de 2001 fue lunes. ¿Qué día de la semana fue el 1 de enero de 2000?', datos: [D6_REGLA, D6_365],
      alternativas: ['domingo', 'miércoles', 'martes', 'lunes', 'sábado'], correcta: 'sábado',
      solucion: [{ texto: '2000 fue bisiesto, y su 29 de febrero cae entre las dos fechas: pasan 366 días.', ecuacion: ['366 = 7 × 52 + 2'] },
        { texto: 'Se va hacia atrás: se retroceden 2 días.', ecuacion: ['lunes − 2  →  ', F('sábado')] }],
      explica: ['domingo retrocede solo 1, como si 2000 no fuera bisiesto; miércoles y martes avanzan en vez de retroceder.', 'lunes cree que el año no cambia el día.'],
      respuesta: [{ negrita: 'E' }, ', ', F('sábado')] }),
  ];
  bisiestos.ejemplos = EJEMPLOS_BIS;
  juntar('bisiestos', EJEMPLOS_BIS, ['un|2027|0|10|1']);

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 4 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción.
  const GLOSARIO = [
    { termino: 'jornada', def: 'Tiempo que dura una actividad de un día: de la hora en que empieza a la hora en que termina.',
      formas: ['jornada', 'jornadas'], simple: 'Lo que dura una actividad del día.',
      ejemplos: ['Una jornada de 8:00 a 14:00 dura 6 horas.', 'La jornada de una tienda va de la apertura al cierre.', 'Un turno de noche es una jornada que cruza la medianoche.'] },
    { termino: 'medianoche', def: 'Las 0:00, cuando termina un día y empieza el siguiente; también se escribe 24:00 del día que acaba.',
      formas: ['medianoche'], simple: 'Las 0:00: un día acaba y otro empieza.',
      ejemplos: ['A medianoche cambia la fecha del calendario.', 'De 22:00 a medianoche pasan 2 horas.', 'Las 24:00 del lunes son las 0:00 del martes.'] },
  ];
  GLOSARIO.push(
    { termino: 'esfera', def: 'En un reloj de agujas, la cara redonda con los 12 números, sobre la que giran las agujas.',
      formas: ['esfera', 'esferas'], simple: 'La cara del reloj, con los números.',
      ejemplos: ['La esfera tiene los números del 1 al 12.', 'De un número al siguiente de la esfera hay 30°.', 'Un reloj digital no tiene esfera: muestra cifras.'] },
    { termino: 'minutero', def: 'Aguja larga del reloj: da una vuelta entera, 360°, en una hora.',
      formas: ['minutero', 'minuteros'], simple: 'La aguja larga del reloj.',
      ejemplos: ['A los 15 minutos, el minutero apunta al 3.', 'A las y media, el minutero apunta al 6.', 'En 10 minutos, el minutero gira 60°.'] },
    { termino: 'horario', def: 'Aguja corta del reloj: da una vuelta entera en 12 horas y avanza un poco cada minuto.',
      formas: ['horario', 'horarios'], simple: 'La aguja corta del reloj.',
      ejemplos: ['A las 3:00, el horario apunta justo al 3.', 'En una hora, el horario pasa de un número al siguiente.', 'A las 6:30, el horario está entre el 6 y el 7.'] },
    { termino: 'ángulo menor', def: 'De los dos ángulos que forman las agujas, el que no pasa de 180°.',
      formas: ['ángulo menor', 'ángulos menores'], simple: 'El más chico de los dos ángulos.',
      ejemplos: ['A las 3:00, el ángulo menor mide 90° y el mayor, 270°.', 'A las 6:00, los dos ángulos miden 180°.', 'Sumados, el ángulo menor y el mayor dan 360°.'] },
  );
  GLOSARIO.push(
    { termino: 'superponerse', def: 'Quedar una aguja exactamente encima de la otra: el ángulo entre ellas mide 0°.',
      formas: ['superponerse', 'superpuestas', 'se superponen'], simple: 'Quedar una encima de la otra.',
      ejemplos: ['A las 12:00, las dos agujas están superpuestas.', 'Dos agujas superpuestas apuntan al mismo lugar.', 'Si hay 0° entre las agujas, se superponen.'] },
    { termino: 'opuestas', def: 'Agujas en línea recta, una hacia cada lado del centro: el ángulo entre ellas mide 180°.',
      formas: ['opuestas'], simple: 'En línea recta, hacia lados contrarios.',
      ejemplos: ['A las 6:00, las agujas están opuestas.', 'Opuestas no es lo mismo que superpuestas.', 'Entre agujas opuestas hay media vuelta.'] },
  );
  GLOSARIO.push(
    { termino: 'adelanto', def: 'Lo que un reloj va por delante de la hora real; crece con cada hora que pasa.',
      formas: ['adelanto', 'adelantos', 'adelanta', 'adelantar', 'adelantado'], simple: 'Lo que el reloj va por delante.',
      ejemplos: ['Si el celular marca 10:00 y el reloj 10:05, el reloj lleva 5 minutos de adelanto.', 'Un reloj con adelanto marca más tarde de lo que es.', 'Poner el reloj en hora borra el adelanto.'] },
    { termino: 'atraso', def: 'Lo que un reloj va por detrás de la hora real.',
      formas: ['atraso', 'atrasos', 'atrasa', 'atrasar', 'atrasado'], simple: 'Lo que el reloj va por detrás.',
      ejemplos: ['Si el celular marca 10:00 y el reloj 9:57, el reloj lleva 3 minutos de atraso.', 'Un reloj con atraso marca más temprano de lo que es.', 'Una pila gastada puede hacer que un reloj atrase.'] },
    { termino: 'hora real', def: 'La hora exacta, la que marca un reloj bien puesto, como el del celular.',
      formas: ['hora real', 'horas reales'], simple: 'La hora exacta, la del celular.',
      ejemplos: ['El reloj del puesto dice 10:05, pero la hora real es 10:00.', 'Las horas reales se cuentan con un reloj que no falla.', 'Un día tiene 24 horas reales.'] },
  );
  GLOSARIO.push(
    { termino: 'residuo', def: 'Lo que sobra al dividir sin decimales; siempre es menor que el número entre el que se divide.',
      formas: ['residuo', 'residuos'], simple: 'Lo que sobra al dividir.',
      ejemplos: ['17 entre 7 da 2 y sobran 3: el residuo es 3.', '14 entre 7 da 2 justo: el residuo es 0.', 'Al dividir entre 7, el residuo va de 0 a 6.'] },
    { termino: 'semana completa', def: 'Siete días seguidos: al terminarlos, vuelve el mismo día de la semana.',
      formas: ['semana completa', 'semanas completas'], simple: 'Siete días seguidos.',
      ejemplos: ['De un jueves al jueves siguiente pasa una semana completa.', '21 días son 3 semanas completas.', '10 días son una semana completa y 3 días más.'] },
  );
  GLOSARIO.push(
    { termino: 'año bisiesto', def: 'Año de 366 días: su febrero tiene un día más, el 29.',
      formas: ['año bisiesto', 'años bisiestos', 'bisiesto', 'bisiestos'], simple: 'Un año con 29 de febrero.',
      ejemplos: ['2024 fue un año bisiesto.', 'Un año bisiesto tiene 52 semanas y 2 días.', 'Quien nace un 29 de febrero celebra en fecha exacta solo en años bisiestos.'] },
    { termino: 'año normal', def: 'Año de 365 días: su febrero termina el 28.',
      formas: ['año normal', 'años normales'], simple: 'Un año de 365 días.',
      ejemplos: ['2026 es un año normal.', 'Un año normal tiene 52 semanas y 1 día.', 'En un año normal, después del 28 de febrero viene el 1 de marzo.'] },
    { termino: 'divisible', def: 'Que al dividirlo entre ese número no sobra nada: el residuo es 0.',
      formas: ['divisible', 'divisibles'], simple: 'Que se divide justo, sin que sobre nada.',
      ejemplos: ['12 es divisible entre 4, porque 12 = 4 × 3.', '10 no es divisible entre 4: sobran 2.', 'Todo número que termina en 00 es divisible entre 100.'] },
  );
  const IDEAS = [queHora, anguloAgujas, horaAngulo, adelantos, semana, bisiestos];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.cronometria-y-calendarios',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-cronos.js', '/plantillas/relojes-calendarios/motor.js', '/nucleo/kit/piezas/rm-cronos-vivo.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      P: 'las horas que pasaron desde el inicio del tramo',
      H: 'la hora en punto que marca el reloj (en las cuentas, las 12 valen 0)',
      M: 'los minutos después de la hora en punto',
      'θ': 'el ángulo menor entre las agujas',
      g: 'los minutos que un reloj adelanta (o atrasa) por cada hora real',
      t: 'las horas reales que pasan',
      A: 'el adelanto (o atraso) acumulado, en minutos',
      D: 'los días que pasan desde el día de partida',
      q: 'las semanas completas que caben en D días',
      r: 'el residuo de dividir D entre 7: los días que sobran',
      F: 'las horas que faltan hasta el final del tramo',
      J: 'lo que dura todo el tramo: el día o la jornada',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'En 1582 se cambió la regla de los años de 366 días: desde entonces, los años que terminan en 00 solo lo son si se dividen entre 400. Así, 1900 tuvo 365 días y 2000 tuvo 366. Con esa regla, el calendario se mantiene casi pegado a las estaciones, y cada fecha cae en un día de la semana que se puede calcular.',
      pregunta: '¿Por qué un mismo día cambia de lugar en la semana cada año?',
      fuente: { titulo: 'Leap Years · US Naval Observatory', url: 'https://aa.usno.navy.mil/faq/leap_years' },
    },
    ideas: IDEAS,
  };
});
