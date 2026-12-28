/*
 * Teoría de «Máximos y mínimos» (razonamiento-matematico.maximos-y-minimos). Molde: docs/teoria.md y
 * docs/molde-unidad.md. Etapa 11 del plan de calidad (docs/plan-calidad.md §7), cuarta unidad de la rama «Números y
 * patrones». Propuesta: docs/etapa11/propuesta-razonamiento-matematico.md (Gerson delegó el criterio y revisa después).
 * Seis ideas, con un hilo: un extremo se demuestra con dos cosas, una cota (no se puede mejorar) y un caso que la alcanza.
 *   1. cota-y-caso «Una cota y un caso» (el bote a los Uros) · 2. reparto-extremo «Para ganar con pocos votos» (la
 *   pizarra de la elección del colegio) · 3. suma-fija «Suma fija, producto mayor» (el biohuerto y su malla) ·
 *   4. precio-que-mas-recauda «El precio que más recauda» (la boletería de los títeres) · 5. encaje «Dividir casillas no
 *   basta» (el tablero de damas con fichas de dominó) · 6. reflejo «Reflejar para enderezar el camino» (la casa, el río y
 *   la chacra).
 * precio-que-mas-recauda y reflejo conservan su id con otra Predice; minimo-personas (conjuntos) y regiones-con-rectas (un
 * patrón que crece) se fueron. Avance: REHECHAS_E6 en nucleo/avance.js (prediccionMX, estudiadaMX).
 * No repite Certezas (peor caso), Arreglos numéricos (la mayor suma que se arma), Planteo de ecuaciones (la compra
 * imaginada) ni Álgebra (completar el cuadrado): aquí no se resuelve ninguna cuadrática.
 * Público: 5.º de secundaria y preuniversitario.
 *
 * Colores (molde §5b, un color fijo por magnitud; la pieza rm-optimo fija sus papeles y maximos-y-minimos.test.js lo
 * comprueba):
 *   f violeta ... lo que se optimiza y su resultado: n (viajes), g (votos de la ganadora), S (área), R (recaudación),
 *                 las fichas que caben, L (largo del camino). En las figuras, solo al resolver.
 *   o naranja ... el primer dato: N, V, P, p, a
 *   i turquesa .. lo que se elige o el factor: c, k, x, b
 *   tinta ....... y, q, d y los números de todos los días. Sin verde ni carmín (no hay ángulos; el verde no va junto
 *                 al naranja).
 * Letras (letras): N, c, n, V, k, g, x, y, P, S, p, q, R, a, b, d, L. «×» y «÷» en el texto.
 * Errores: RMT-MAX-1 (parcial, BM13), RMP50, RMP51, RMP53, RMP54 y RMP218 a RMP232
 * (docs/investigacion/codigos-rm-procesos.md, hipótesis).
 * Historia: George Dantzig y la programación lineal (1947). Compañero: Faro (zorro).
 *
 * Ficha de tarea (diseno-y-animacion), idea 1:
 *   Promesa: saber probar que un mínimo es el mínimo: con uno menos no alcanza y con ese sí.
 *   Persona y condiciones: postulante de 5.º o preuniversitario, celular de gama baja, sin conexión en el aula.
 *   Resultado observable: halla el menor número de viajes cuando lo que se lleva no se parte.
 *   Orden de atención: 1.º el bote y sus asientos · 2.º los que esperan · acción: cambiar los viajes.
 *   Estados: juego sin tocar · misión cumplida · predicción respondida · paso de Mira · caso nuevo resuelto o «No sé».
 *   Duda que resuelve: «¿cómo sé que con uno menos no alcanza?».
 */
(function (root, fabrica) {
  const def = fabrica(typeof module === 'object' && module.exports ? require('../../../nucleo/kit/kit.js') : root.Kit);
  if (typeof module === 'object' && module.exports) module.exports = def;
  else root.Teoria.unidad(def);
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const PZ = 'rm-optimo';
  const f0 = v => Kit.formatear(v, 0);
  const f1 = v => Kit.formatear(v, 1);
  const f2 = v => Kit.formatear(v, 2);
  // Las letras, cada una con el color de su magnitud (molde §5b).
  const N = { v: 'c-o', t: 'N' }, C = { v: 'c-i', t: 'c' }, NV = { v: 'c-f', t: 'n' };
  const V = { v: 'c-o', t: 'V' }, K = { v: 'c-i', t: 'k' }, G = { v: 'c-f', t: 'g' };
  const X = { v: 'c-i', t: 'x' }, P = { v: 'c-o', t: 'P' }, S = { v: 'c-f', t: 'S' };
  const PR = { v: 'c-o', t: 'p' }, R = { v: 'c-f', t: 'R' };
  const A = { v: 'c-o', t: 'a' }, B = { v: 'c-i', t: 'b' }, L = { v: 'c-f', t: 'L' };
  const F = t => ({ v: 'c-f', t: String(t) });   // lo que se busca, ya hallado: violeta
  const O = t => ({ v: 'c-o', t: String(t) });   // el primer dato: naranja
  const I = t => ({ v: 'c-i', t: String(t) });   // lo que se elige o el factor: turquesa
  const raiz = (u, v) => ({ raiz: [{ sup: [String(u), '2'] }, ' + ', { sup: [String(v), '2'] }] });
  function azar(s) {
    let q = (s * 2654435761 + 12345) >>> 0;
    const r = () => { q = (q + 0x6D2B79F5) >>> 0; let z = q; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
    r.ent = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.elegir = xs => xs[Math.floor(r() * xs.length)];
    return r;
  }
  const entero = v => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
  const num = v => (entero(v) ? f0(v) : Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? f1(v) : f2(v));
  const ESCALA = 'El dibujo no está a escala.';
  // Casos ya usados por idea (el juego, la predicción y los 15 ejemplos): «Ahora tú» y «Así se resuelve» no los repiten
  // (regla 15 de la Etapa 6). Cada ejemplo guarda su clave en _caso.
  const CLAVES = {};
  const usado = (idea, clave) => !!(CLAVES[idea] && CLAVES[idea].has(clave));
  const juntar = (idea, ejemplos, extra) => { CLAVES[idea] = new Set(extra.concat(ejemplos.map(e => e._caso).filter(Boolean))); };
  // Un ejemplo: con alternativas (nivel 3), la última línea del resuelto nombra cada incorrecta por su valor.
  function ejemplo(o) {
    const e = { nivel: o.nivel, titulo: o.titulo, enunciado: o.enunciado, datos: o.datos, solucion: o.solucion, respuesta: o.respuesta, _caso: o.caso || null };
    if (o.figura) e.figura = o.figura;
    if (o.fuente) e.fuente = o.fuente;
    if (o.alternativas) {
      if (o.alternativas.filter(a => a === o.correcta).length !== 1) throw new Error(`ejemplo «${o.titulo}»: la correcta debe estar una sola vez`);
      if (new Set(o.alternativas).size !== o.alternativas.length) throw new Error(`ejemplo «${o.titulo}»: alternativas repetidas`);
      if (o.letra && 'ABCDE'[o.alternativas.indexOf(o.correcta)] !== o.letra) throw new Error(`ejemplo «${o.titulo}»: la correcta no está en ${o.letra}`);
      e.alternativas = o.alternativas;
      e.solucion = o.solucion.concat((Array.isArray(o.explica) ? o.explica : [o.explica]).map(texto => ({ texto })));
    }
    return e;
  }
  // Opciones numéricas: la correcta y los errores que dan un valor distinto, positivo y con a lo más dos decimales.
  function opcionesNum(correcta, distractores, sufijo = '', max = 4, pre = '') {
    const fmt = v => pre + num(v) + sufijo;
    const vistos = new Set([fmt(correcta)]), ops = [{ id: 'c', texto: fmt(correcta), correcta: true }];
    for (const d of distractores) {
      if (!d || !Number.isFinite(d.valor) || d.valor <= 0 || !entero(d.valor * 100) || vistos.has(fmt(d.valor)) || ops.length >= max) continue;
      vistos.add(fmt(d.valor)); ops.push({ id: d.id, texto: fmt(d.valor), error: d.error, siFuera: d.siFuera });
    }
    return ops;
  }
  // Busca un caso cuyas opciones lleguen a cuatro (la correcta y tres errores distintos con su valor).
  function conOpciones(caso, opciones, min = 4) {
    let c, ops;
    for (let k = 0; k < 120; k++) { c = caso(); if (!c) continue; ops = opciones(c); if (ops.length >= min) return { c, ops }; }
    if (!ops) throw new Error('conOpciones: sin caso');
    return { c, ops };
  }
  const fig = (datos, estado = {}) => ({ pieza: PZ, datos, estado });

  // ====================================================================================================================
  // ---------- Idea 1: una cota y un caso ----------
  // Objeto de la primera pantalla: el bote del muelle de Puno a los Uros (rm-optimo, escena «viajes»). Cambia: cuántos
  // viajes hace el bote. · Permanece: 62 turistas y 12 asientos. · Progresa: los que quedan esperando. · Se reserva: lo
  // que no se parte deja espacio perdido (las bolsas de cemento de Predice). · Debe verse: con un viaje menos alguien se
  // queda; con ese número van todos.
  const J1 = { N: 62, c: 12 };
  const filasJ1 = n => Array.from({ length: n }, (_, i) => ({ lleva: Math.max(0, Math.min(J1.c, J1.N - J1.c * i)) }));
  const SOL_J1 = [1, 2, 3, 4, 5, 6, 7].filter(n => J1.c * n >= J1.N && J1.c * (n - 1) < J1.N);
  if (SOL_J1.length !== 1 || SOL_J1[0] !== 6) throw new Error('juego de la idea 1: un solo menor número de viajes');
  function dibujoJ1(v) {
    return fig({ escena: 'viajes', meta: `Bote de c = ${J1.c} asientos`, vehiculo: 'bote', cosa: 'persona', lugares: J1.c, filas: filasJ1(v.n), espera: Math.max(0, J1.N - J1.c * v.n) });
  }
  // Datos que se repiten en los ejercicios de la idea (herramientas, no el paso hecho).
  const D_N = 'N: lo que hay que llevar; c: lo que cabe entero en un viaje; n: los viajes.';
  const D_ARRIBA = 'Redondear hacia arriba: pasar al entero siguiente si sobra algo (3,2 → 4).';
  const D_ABAJO = 'Lo que cabe entero en un límite: el límite ÷ lo que pesa uno, sin la parte decimal.';
  // Cuántos viajes hacen falta: N cosas, c por viaje.
  const viajesDe = (Nn, c) => Math.ceil(Nn / c - 1e-12);
  // Contextos de la idea 1 (cosas que no se parten).
  const CTX1 = [
    { cosa: 'alumnos', veh: 'buses', uno: 'bus', cs: [40, 45, 50], N: [90, 260], vehiculo: 'bus', dib: 'persona' },
    { cosa: 'turistas', veh: 'botes', uno: 'bote', cs: [12, 15, 20], N: [40, 140], vehiculo: 'bote', dib: 'persona' },
    { cosa: 'invitados', veh: 'combis', uno: 'combi', cs: [12, 15], N: [40, 130], vehiculo: 'combi', dib: 'persona' },
    { cosa: 'cajas de fruta', veh: 'camionetas', uno: 'camioneta', cs: [25, 30, 40], N: [70, 260], vehiculo: 'combi', dib: 'caja' },
  ];
  function casoViajes(r) {
    for (let i = 0; i < 400; i++) {
      const ctx = r.elegir(CTX1), c = r.elegir(ctx.cs), Nn = r.ent(ctx.N[0], ctx.N[1]);
      if (Nn % c === 0 || Nn % c > c - 2 || Nn < 2 * c) continue;
      if (usado('cota-y-caso', `viajes|${Nn}|${c}`)) continue;
      return { tipo: 'viajes', ctx, c, N: Nn, n: viajesDe(Nn, c) };
    }
    throw new Error('casoViajes');
  }
  // Un ascensor de carga con dos límites: cajas y kilos. La caja pesa w; c = el menor de los dos límites.
  function casoDosLimites(r) {
    for (let i = 0; i < 600; i++) {
      const Pm = r.elegir([8, 10, 12, 15]), Ck = r.elegir([500, 600, 750, 800, 900, 1000]), w = r.elegir([45, 50, 60, 75, 80, 90]);
      const c = Math.min(Pm, Math.floor(Ck / w));
      if (Math.floor(Ck / w) >= Pm || c < 3) continue;
      const Nn = r.ent(3 * c, 9 * c), n = viajesDe(Nn, c);
      const porCajas = viajesDe(Nn, Pm), porPeso = viajesDe(Nn * w, Ck);
      if (new Set([n, porCajas, porPeso]).size < 3 || usado('cota-y-caso', `dos|${Pm}|${Ck}|${w}|${Nn}`)) continue;
      return { tipo: 'dos', Pm, Ck, w, c, N: Nn, n, porCajas, porPeso };
    }
    throw new Error('casoDosLimites');
  }
  // Un montacargas con un solo límite de kilos; lo que sube pesa w y no se parte.
  const BOLSAS = [{ cosa: 'bolsas de cemento', w: 42.5 }, { cosa: 'bolsas de yeso', w: 25 }, { cosa: 'sacos de arena', w: 40 }, { cosa: 'sacos de arroz', w: 50 }, { cosa: 'cajas de cerámicos', w: 32 }];
  function casoPeso(r) {
    for (let i = 0; i < 600; i++) {
      const b = r.elegir(BOLSAS), Ck = r.elegir([100, 120, 150, 180, 200, 250, 300]);
      const c = Math.floor(Ck / b.w + 1e-9), resto = Ck - c * b.w;
      if (c < 2 || resto < 0.15 * b.w) continue;
      const Nn = r.ent(2 * c + 1, 8 * c), n = viajesDe(Nn, c), porPeso = viajesDe(Nn * b.w, Ck);
      if (n === porPeso || Nn % c === 0 || usado('cota-y-caso', `peso|${b.w}|${Ck}|${Nn}`)) continue;
      return { tipo: 'peso', b, Ck, c, N: Nn, n, porPeso };
    }
    throw new Error('casoPeso');
  }
  function enunViajes(c) { return `${c.N} ${c.ctx.cosa} tienen que ir de un lugar a otro en ${c.ctx.veh} de ${c.c} lugares cada ${/as$/.test(c.ctx.veh) || c.ctx.veh === 'combis' ? 'una' : 'uno'}. ¿Cuántos viajes hacen falta, como mínimo?`; }
  function enunDos(c) { return `Un montacargas sube como máximo ${c.Pm} cajas o ${f0(c.Ck)} kg por viaje. Cada caja pesa ${f0(c.w)} kg y hay ${c.N} cajas. ¿Cuántos viajes hacen falta, como mínimo?`; }
  function enunPeso(c) { return `Un montacargas sube como máximo ${f0(c.Ck)} kg por viaje. Hay que subir ${c.N} ${c.b.cosa} de ${num(c.b.w)} kg cada una, enteras. ¿Cuántos viajes hacen falta, como mínimo?`; }
  function opcionesViajes(c) {
    return opcionesNum(c.n, [
      { id: 'abajo', valor: Math.floor(c.N / c.c), error: 'RMP50', siFuera: `Dividir ${c.N} entre ${c.c} está bien, pero con ${Math.floor(c.N / c.c)} viajes se quedan ${c.N - c.c * Math.floor(c.N / c.c)} sin ir. El último viaje, aunque vaya a medias, también se hace.` },
      { id: 'decimal', valor: Math.round(c.N / c.c * 100) / 100, error: 'RMP51', siFuera: `La división ${c.N} ÷ ${c.c} está bien hecha, pero no hay viajes con decimales: se redondea hacia arriba.` },
      { id: 'mas', valor: c.n + 1, error: 'RMP2', siFuera: `Con ${c.n + 1} viajes van todos, pero sobra uno: con ${c.n} ya caben ${c.n * c.c}, y eso alcanza para ${c.N}.` },
    ]);
  }
  function opcionesDos(c) {
    return opcionesNum(c.n, [
      { id: 'cajas', valor: c.porCajas, error: 'RMT-MAX-1', siFuera: `Contar por cajas es la mitad del trabajo: ${c.Pm} cajas de ${f0(c.w)} kg pesan ${f0(c.Pm * c.w)} kg, más de los ${f0(c.Ck)} kg que aguanta.` },
      { id: 'peso', valor: c.porPeso, error: 'RMP218', siFuera: `Dividir el peso total es buena cota, pero no se alcanza: las cajas no se parten y en cada viaje sobra peso que ninguna caja entera llena.` },
      { id: 'abajo', valor: Math.floor(c.N / c.c), error: 'RMP50', siFuera: `Suben ${c.c} cajas por viaje, bien. Pero ${c.N} ÷ ${c.c} se redondea hacia arriba: con ${Math.floor(c.N / c.c)} viajes quedan cajas abajo.` },
      { id: 'decimal', valor: Math.round(c.N / c.c * 100) / 100, error: 'RMP51', siFuera: `Suben ${c.c} cajas por viaje, bien, pero no hay viajes con decimales: ${c.N} ÷ ${c.c} se redondea hacia arriba.` },
    ]);
  }
  function opcionesPeso(c) {
    return opcionesNum(c.n, [
      { id: 'peso', valor: c.porPeso, error: 'RMP218', siFuera: `Dividir el peso total da una cota, pero no se alcanza: en cada viaje suben solo ${c.c}, porque ${c.c + 1} ya pasan de ${f0(c.Ck)} kg.` },
      { id: 'pesoAbajo', valor: Math.floor(c.N * c.b.w / c.Ck), error: 'RMP50', siFuera: `Dividir el peso total y redondear hacia abajo deja peso sin subir; además, lo que no se parte deja espacio perdido en cada viaje.` },
      { id: 'decimal', valor: Math.round(c.N / c.c * 100) / 100, error: 'RMP51', siFuera: `Suben ${c.c} por viaje, bien, pero ${c.N} ÷ ${c.c} se redondea hacia arriba: no hay viajes con decimales.` },
      { id: 'abajo', valor: Math.floor(c.N / c.c), error: 'RMP50', siFuera: `Suben ${c.c} por viaje, bien, pero con ${Math.floor(c.N / c.c)} viajes quedan algunas abajo.` },
    ]);
  }
  const figViajes = c => fig({ escena: 'viajes', meta: `${c.ctx.veh[0].toUpperCase()}${c.ctx.veh.slice(1)} de ${c.c} lugares`, vehiculo: c.ctx.vehiculo, cosa: c.ctx.dib, lugares: Math.min(12, c.c), filas: [{ lleva: 0, rotulo: 'Un viaje' }], espera: 0, rotuloEspera: `${c.ctx.dib === 'persona' ? 'Esperan' : 'Cajas'}: ${c.N}`, nota: '¿Cuántos viajes, como mínimo?' });
  const figCarga = (c, txt) => fig({ escena: 'viajes', meta: txt, vehiculo: 'montacargas', cosa: c.tipo === 'peso' ? 'bolsa' : 'caja', lugares: 1, filas: [{ lleva: 0, rotulo: 'Un viaje' }], espera: 0, rotuloEspera: `Carga: ${c.N}`, nota: [`Cada una pesa ${num(c.tipo === 'peso' ? c.b.w : c.w)} kg`, '¿Cuántos viajes, como mínimo?'] });
  const cotaYCaso = {
    id: 'cota-y-caso',
    titulo: 'Una cota y un caso',
    pregunta: '¿Cómo se sabe que no alcanza con menos?',
    temas: ['Cantidad mínima de viajes y recipientes'],
    pieza: PZ,
    aprendizaje: 'Un mínimo se prueba con una cota (con uno menos no alcanza) y un caso que la alcanza; lo que no se parte, se redondea.',
    actividad: 'Cambiar cuántos viajes hace el bote y ver quiénes se quedan.',
    // Lee: el bote, N, c y n, y qué mirar. No dice qué pasa cuando lo que se lleva no se parte (Predice).
    lee: {
      tarjetas: [
        { titulo: 'El bote a los Uros', texto: 'Del muelle de Puno salen botes hacia las islas de los Uros. Hoy esperan 62 turistas, y la capacidad del bote es de 12 asientos: en cada viaje no puede llevar a nadie de más.',
          pieza: PZ, dibujo: fig({ escena: 'viajes', vehiculo: 'bote', cosa: 'persona', lugares: 12, filas: [{ lleva: 12 }], espera: 50 }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', N, ' es lo que hay que llevar (los turistas), ', C, ' lo que cabe entero en un viaje (los asientos) y ', NV, ' el número de viajes.'] },
        { titulo: '¿Mínimo seguro?', texto: 'Optimizar es buscar lo mejor posible: aquí, el menor número de viajes. Encontrar un número que alcanza no basta para decir que es el menor; hay que ver también que con uno menos ya no alcanza.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia cuántos viajes hace el bote. Mira cuántos turistas se quedan esperando en el muelle con cada número.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Del muelle de Puno, 62 turistas van a los Uros en un bote de 12 asientos. Cada viaje lleva a los que caben.',
      mision: {
        texto: 'Lleva a los 62 turistas con el menor número de viajes.',
        logrado: v => v.n === SOL_J1[0],
        bien: ['Van todos. Con un viaje menos, 2 se quedaban en el muelle.'],
      },
      voz: 'Mira quiénes se quedan en el muelle.',
      leyenda: [
        { s: N, t: 'los turistas que hay que llevar' },
        { s: C, t: 'los asientos del bote' },
        { s: NV, t: 'los viajes que hace el bote' },
      ],
      controles: [{ id: 'n', etiqueta: 'Viajes n', min: 1, max: 7, paso: 1, inicio: 1, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ1(v),
      lectura: v => (J1.c * v.n < J1.N ? [NV, ` = ${v.n}: van ${J1.c * v.n} de `, N, ` = ${J1.N}, faltan ${J1.N - J1.c * v.n}`] : [NV, ` = ${v.n}: caben ${J1.c * v.n}, van los `, N, ` = ${J1.N}`]),
      minimo: 3,
    },
    predice: {
      pregunta: 'Un montacargas de una obra sube como máximo 100 kg por viaje. Hay que subir 9 bolsas de cemento de 42,5 kg cada una, sin abrirlas. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: ['En el Perú, una bolsa de cemento pesa 42,5 kg.'],
      voz: 'Piensa cuántas bolsas caben en un viaje.',
      opciones: [
        { id: 'peso', texto: '4 viajes', error: 'RMP218', siFuera: 'Dividir el peso total es buen comienzo: 382,5 ÷ 100 da 3,8, o sea 4 viajes. Pero 3 bolsas ya pesan 127,5 kg: en cada viaje suben solo 2.' },
        { id: 'c', texto: '5 viajes', correcta: true },
        { id: 'abajo', texto: '3 viajes', error: 'RMP50', siFuera: 'Con 3 viajes no alcanza ni el peso: suben a lo más 300 kg y las bolsas pesan 382,5 kg. Quedan bolsas abajo.' },
        { id: 'decimal', texto: '4,5 viajes', error: 'RMP51', siFuera: 'Contar 2 bolsas por viaje está bien, y 9 ÷ 2 es 4,5. Pero no hay medio viaje: la bolsa que sobra necesita un viaje entero.' },
      ],
      dibujo: fig({ escena: 'viajes', meta: 'Montacargas: hasta 100 kg por viaje', vehiculo: 'montacargas', cosa: 'bolsa', lugares: 1, filas: [], espera: 9, rotuloEspera: '9 bolsas', nota: ['Cada bolsa de cemento: 42,5 kg', '¿Cuántos viajes, como mínimo?'] }),
      revelar: fig({ escena: 'viajes', meta: 'Montacargas: hasta 100 kg por viaje', vehiculo: 'montacargas', cosa: 'bolsa', lugares: 2,
        filas: [{ lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 1, rotulo: '42,5 kg' }], nota: ['Cada bolsa de cemento: 42,5 kg', { t: '5 viajes: 2, 2, 2, 2 y 1 bolsa', papel: 'seguro' }] }),
      coincide: 'Coincide: en cada viaje suben 2 bolsas (85 kg); 4 viajes suben 8 y la novena necesita un quinto viaje.',
      noCoincide: 'Revisemos: primero, cuántas bolsas enteras caben en un viaje sin pasar de 100 kg.',
    },
    mira: {
      haz: ['Prueba con 4 viajes', 'Agrega un viaje más', 'Compara con dividir el peso'],
      pieza: PZ,
      datos: { escena: 'viajes', meta: 'Montacargas: hasta 100 kg por viaje', vehiculo: 'montacargas', cosa: 'bolsa', lugares: 2,
        filas: [{ lleva: 2, rotulo: '85 kg' }, { lleva: 2, desde: 1, rotulo: '85 kg' }, { lleva: 2, desde: 1, rotulo: '85 kg' }, { lleva: 2, desde: 1, rotulo: '85 kg' }, { lleva: 1, desde: 2, rotulo: '42,5 kg', papel: 'seguro' }],
        nota: ['Cada bolsa de cemento: 42,5 kg', { t: 'Con 4 viajes queda 1 bolsa abajo', desde: 1 }] },
      voz: 'Primero, cuántas caben en un viaje.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Dos bolsas pesan 2 × 42,5 = 85 kg y caben. Tres ya pesan 127,5 kg, más de 100: en cada viaje suben, como mucho, 2 bolsas.', ecuacion: ['2 × 42,5 = 85 ≤ 100'] },
        { estado: { corte: 1 }, texto: 'Con 4 viajes suben 8 bolsas y una queda abajo. Con 4 o menos no alcanza: esa es la cota.', ecuacion: ['4 × 2 = 8'] },
        { estado: { corte: 2 }, texto: 'Con 5 viajes sí suben las 9 bolsas: 2, 2, 2, 2 y 1. Ese es el caso que alcanza la cota.', ecuacion: ['9 ÷ 2 = 4,5  →  ', NV, ' = ', F('5')] },
        { estado: { corte: 2 }, texto: 'Dividir el peso total daba unos 4 viajes, pero esa cota no se alcanza: en cada viaje sobran 15 kg que ninguna bolsa entera llena.' },
      ],
    },
    regla: {
      texto: 'Un mínimo se prueba con una cota (con un viaje menos no alcanza) y un caso (con ese número sí se arma). Si en un viaje caben c cosas enteras, se divide N entre c y, si no sale exacto, se toma el entero que sigue. Aquí c = 2: dos bolsas pesan 85 kg y tres pasan de 100.',
      ecuacion: ['9 ÷ 2 = 4,5  →  el entero que sigue:  ', NV, ' = ', F('5')],
      dibujo: fig({ escena: 'viajes', meta: 'Montacargas: hasta 100 kg por viaje', vehiculo: 'montacargas', cosa: 'bolsa', lugares: 2,
        filas: [{ lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 2, rotulo: '85 kg' }, { lleva: 1, rotulo: '42,5 kg' }], nota: ['Cada bolsa de cemento: 42,5 kg', 'N = 9 bolsas, c = 2 por viaje'] }),
      condicion: 'las cosas viajan enteras y c es lo que cabe sin pasar ningún límite; si hay dos límites (lugares y kilos), c es el menor de los dos. Dividir el peso total da una cota que puede no alcanzarse.',
      voz: 'Una cota y un caso, siempre los dos.',
    },
    // En el mundo (docs/teoria.md, 4k). Microsoft Learn, «Default cluster size for NTFS, FAT, and exFAT»: en NTFS, hasta
    // 16 TB, el bloque (clúster) es de 4 KB. Un bloque no se comparte entre dos archivos. Los archivos muy chicos (menos
    // de unos 700 bytes) pueden guardarse dentro de la tabla de archivos: por eso el ejemplo usa 2 KB y 5 KB. Usa la regla
    // de la idea (lo que no se parte se redondea hacia arriba). Sin los números de la Predice (9, 42,5, 100, 5).
    mundo: {
      hecho: 'Un archivo pequeño ocupa en el disco un bloque entero',
      parrafos: [
        'El disco de una computadora con Windows suele guardar los archivos en bloques de 4 KB, y un bloque no se comparte entre dos archivos. Por eso, las propiedades de un archivo muestran dos números: su tamaño y su tamaño en disco.',
        ['Un texto de 2 KB ocupa un bloque entero, y uno de 5 KB necesita dos bloques:',
          { linea: ['5 ÷ 4 = 1,25  →  2 bloques de 4 KB'] },
          'Con miles de archivos pequeños, el disco se llena antes de lo que suman sus tamaños.'],
      ],
      pregunta: {
        texto: 'Un archivo mide 9 KB y el disco lo guarda en bloques de 4 KB. ¿Cuánto espacio ocupa en el disco?',
        opciones: [
          { id: 'c', texto: '12 KB', correcta: true },
          { id: 'igual', texto: '9 KB, lo que mide', error: 'RMP218', siFuera: 'Es cierto que el archivo mide 9 KB, pero el disco no guarda pedazos de bloque: ocupa bloques enteros de 4 KB.' },
          { id: 'abajo', texto: '8 KB', error: 'RMP50', siFuera: 'Dos bloques guardan 8 KB, bien contado, pero queda 1 KB del archivo sin guardar: hace falta un tercer bloque.' },
        ],
        porque: '9 ÷ 4 = 2,25 se redondea hacia arriba: dos bloques no alcanzan y tres sí. Tres bloques de 4 KB son 12 KB.',
      },
      fuente: 'Microsoft Learn, «Default cluster size for NTFS, FAT, and exFAT»: bloques de 4 KB en discos NTFS de hasta 16 TB.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoViajes(r);
          return {
            enunciado: enunViajes(c), datos: [D_N, D_ARRIBA], dibujo: figViajes(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden n, el menor número de viajes que lleva a todos.' },
              { tipo: 'datos', texto: `N = ${c.N} ${c.ctx.cosa} y c = ${c.c} por viaje.` },
              { tipo: 'regla', texto: 'Se divide N entre c y se redondea hacia arriba: el viaje que va a medias también se hace.' },
              { tipo: 'cuentas', texto: `Divido y redondeo hacia arriba.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] },
              { tipo: 'sentido', texto: `Con ${c.n - 1} viajes caben ${(c.n - 1) * c.c}, menos que ${c.N}: no alcanza. Con ${c.n} caben ${c.n * c.c}: sí. Cota y caso.` },
            ],
            respuesta: [NV, ' = ', F(`${c.n} viajes`)],
          };
        }
        if (tipo === 1) {
          const c = casoDosLimites(r);
          return {
            enunciado: enunDos(c), datos: [D_N, D_ABAJO, D_ARRIBA], dibujo: figCarga(c, `Hasta ${c.Pm} cajas o ${f0(c.Ck)} kg`),
            pasos: [
              { tipo: 'pide', texto: 'Piden n, el menor número de viajes.' },
              { tipo: 'datos', texto: `Dos límites por viaje: ${c.Pm} cajas o ${f0(c.Ck)} kg. Cada caja pesa ${f0(c.w)} kg y hay N = ${c.N}.` },
              { tipo: 'regla', texto: 'En un viaje cabe c, el menor de los dos límites. Después se divide N entre c y se toma el entero que sigue si no sale exacto.' },
              { tipo: 'cuentas', texto: `Por el peso caben ${Math.floor(c.Ck / c.w)} cajas, menos que ${c.Pm}: c = ${c.c}.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] },
              { tipo: 'sentido', texto: `Con ${c.n - 1} viajes suben ${(c.n - 1) * c.c} cajas: no alcanza. Con ${c.n}, sí.` },
            ],
            respuesta: [NV, ' = ', F(`${c.n} viajes`)],
          };
        }
        const c = casoPeso(r);
        return {
          enunciado: enunPeso(c), datos: [D_N, D_ABAJO, D_ARRIBA], dibujo: figCarga(c, `Montacargas: hasta ${f0(c.Ck)} kg`),
          pasos: [
            { tipo: 'pide', texto: 'Piden n, el menor número de viajes.' },
            { tipo: 'datos', texto: `Límite: ${f0(c.Ck)} kg por viaje. Cada una pesa ${num(c.b.w)} kg y hay N = ${c.N}.` },
            { tipo: 'regla', texto: 'Primero, cuántas enteras caben en un viaje (c). Después se divide N entre c y se toma el entero que sigue si no sale exacto.' },
            { tipo: 'cuentas', texto: `${c.c} pesan ${num(c.c * c.b.w)} kg y ${c.c + 1} pesan ${num((c.c + 1) * c.b.w)} kg: c = ${c.c}.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] },
            { tipo: 'sentido', texto: `Dividir el peso total daba ${c.porPeso} viajes, pero esa cota no se alcanza: en cada viaje sobra peso que ninguna entera llena.` },
          ],
          respuesta: [NV, ' = ', F(`${c.n} viajes`)],
        };
      },
    },
    // Ahora tú, por tipos (semilla % 3): 0 N y c directos · 1 dos límites (cajas y kilos) · 2 un límite de kilos con
    // cosas que no se parten. Cada distractor da el valor de su error.
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuántas caben enteras en un viaje, y después redondea.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoViajes(r), opcionesViajes);
          return { pregunta: enunViajes(c), datos: [D_N, D_ARRIBA], dibujo: figViajes(c), opciones: ops,
            solucion: { texto: `Con ${c.n - 1} viajes caben ${(c.n - 1) * c.c}, y no alcanza; con ${c.n} caben ${c.n * c.c}.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoDosLimites(r), opcionesDos);
          return { pregunta: enunDos(c), datos: [D_N, D_ABAJO, D_ARRIBA], dibujo: figCarga(c, `Hasta ${c.Pm} cajas o ${f0(c.Ck)} kg`), opciones: ops,
            solucion: { texto: `Por el peso caben ${c.c} cajas por viaje, menos que ${c.Pm}: manda el peso.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] } };
        }
        const { c, ops } = conOpciones(() => casoPeso(r), opcionesPeso);
        return { pregunta: enunPeso(c), datos: [D_N, D_ABAJO, D_ARRIBA], dibujo: figCarga(c, `Montacargas: hasta ${f0(c.Ck)} kg`), opciones: ops,
          solucion: { texto: `En un viaje caben ${c.c} enteras (${num(c.c * c.b.w)} kg); una más pasa de ${f0(c.Ck)} kg.`, ecuacion: [`${c.N} ÷ ${c.c} ≈ ${f2(c.N / c.c)}  →  `, NV, ' = ', F(c.n)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Una cota y un caso» ----------
  // Comprobados al cargar (abajo) y aparte en scratchpad e11/rm/ejemplos.py, sin el código de la unidad:
  // 1 → 5 · 2 → 4 · 3 → 7 · 4 → 4 · 5 → 5 · 6 → 3 · 7 → 5 · 8 → 5 · 9 → 16 min · 10 → 3 ·
  // 11 → 7 (C) · 12 → 4 (A) · 13 → 13,5 h (E) · 14 → 9 (B) · 15 → de 76 a 90 (D).
  if (viajesDe(70, 15) !== 5 || viajesDe(100, 30) !== 4 || Math.floor(50 / 7) !== 7 || viajesDe(30, 8) !== 4 || viajesDe(50, 12) !== 5
    || viajesDe(50, Math.floor(900 / 50)) !== 3 || viajesDe(23, Math.min(6, Math.floor(450 / 80))) !== 5 || viajesDe(75, 20) * 20 - 75 !== 5
    || viajesDe(10, Math.floor(150 / 42.5)) * 4 !== 16 || viajesDe(45, 8) * 8 - 45 !== 3 || viajesDe(50, Math.min(10, Math.floor(800 / 90))) !== 7
    || viajesDe(118, 39) !== 4 || (viajesDe(100, 24) - 1) * 3 + 1.5 !== 13.5 || viajesDe(82, Math.min(12, Math.floor(900 / 85))) !== 9
    || viajesDe(76, 15) !== 6 || viajesDe(90, 15) !== 6 || viajesDe(75, 15) !== 5 || viajesDe(91, 15) !== 7) throw new Error('ejemplos de la idea 1');
  const vj = (o, nota) => fig(Object.assign({ cosa: 'persona', filas: [], espera: 0 }, o, nota ? { nota } : {}));
  const EJEMPLOS_COT = [
    ejemplo({ nivel: 1, titulo: 'Combis a la excursión', caso: 'viajes|70|15',
      enunciado: 'Para una excursión van 70 alumnos en combis de 15 asientos. ¿Cuántas combis hacen falta, como mínimo?',
      datos: [D_N, D_ARRIBA], figura: vj({ meta: 'Combis de 15 asientos', vehiculo: 'combi', lugares: 12, rotuloEspera: 'Esperan 70' }, '¿Cuántas combis?'),
      solucion: [{ texto: 'Con 4 combis caben 60 y quedan 10 sin asiento; con 5 caben 75 y van todos.', ecuacion: ['70 ÷ 15 ≈ 4,67  →  ', NV, ' = ', F('5')] }],
      respuesta: [NV, ' = ', F('5 combis')] }),
    ejemplo({ nivel: 1, titulo: 'Bandejas de huevos', caso: 'viajes|100|30',
      enunciado: 'En una granja se recogieron 100 huevos y se guardan en bandejas de 30. ¿Cuántas bandejas hacen falta para guardarlos todos?',
      datos: ['c: los huevos que caben en una bandeja.', D_ARRIBA],
      solucion: [{ texto: 'Tres bandejas guardan 90 y quedan 10 sueltos; la cuarta los guarda aunque no se llene.', ecuacion: ['100 ÷ 30 ≈ 3,33  →  ', F('4')] }],
      respuesta: [F('4 bandejas')] }),
    ejemplo({ nivel: 1, titulo: 'Cajas en el estante', caso: 'max|50|7',
      enunciado: 'Un estante aguanta como máximo 50 kg. Cada caja de libros pesa 7 kg. ¿Cuántas cajas se pueden poner, como máximo?',
      datos: [D_ABAJO],
      solucion: [{ texto: 'Siete cajas pesan 49 kg y caben; ocho pesan 56 kg y pasan del límite.', ecuacion: ['50 ÷ 7 ≈ 7,14  →  ', F('7')] }],
      respuesta: [F('7 cajas')] }),
    ejemplo({ nivel: 1, titulo: 'El ascensor del edificio', caso: 'viajes|30|8',
      enunciado: 'Treinta personas esperan el ascensor, que lleva 8 personas por viaje. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: [D_N, D_ARRIBA],
      solucion: [{ texto: 'Tres viajes llevan 24 y quedan 6; el cuarto viaje los lleva.', ecuacion: ['30 ÷ 8 = 3,75  →  ', NV, ' = ', F('4')] }],
      respuesta: [NV, ' = ', F('4 viajes')] }),
    ejemplo({ nivel: 1, titulo: 'Botellas en jabas', caso: 'viajes|50|12',
      enunciado: 'Una tienda recibe 50 botellas y las guarda en jabas de 12. ¿Cuántas jabas necesita, como mínimo?',
      datos: ['c: las botellas que caben en una jaba.', D_ARRIBA], figura: vj({ meta: 'Jabas de 12 botellas', vehiculo: 'combi', cosa: 'caja', lugares: 12, rotuloEspera: 'Hay 50' }, '¿Cuántas jabas?'),
      solucion: [{ texto: 'Cuatro jabas guardan 48 y sobran 2 botellas, que van en una quinta jaba.', ecuacion: ['50 ÷ 12 ≈ 4,17  →  ', F('5')] }],
      respuesta: [F('5 jabas')] }),
    ejemplo({ nivel: 2, titulo: 'Sacos en la camioneta', caso: 'peso|50|900|50',
      enunciado: 'Una camioneta carga como máximo 900 kg por viaje. Hay que llevar 50 sacos de arroz de 50 kg cada uno. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: [D_N, D_ABAJO, D_ARRIBA], figura: vj({ meta: 'Camioneta: hasta 900 kg', vehiculo: 'combi', cosa: 'bolsa', lugares: 1, rotuloEspera: '50 sacos' }, ['Cada saco: 50 kg', '¿Cuántos viajes?']),
      solucion: [{ texto: 'En un viaje caben 900 ÷ 50 = 18 sacos.', ecuacion: ['c = 18'] },
        { texto: 'Dos viajes llevan 36 sacos y no alcanza; con tres se llevan los 50.', ecuacion: ['50 ÷ 18 ≈ 2,78  →  ', NV, ' = ', F('3')] }],
      respuesta: [NV, ' = ', F('3 viajes')] }),
    ejemplo({ nivel: 2, titulo: 'Dos límites del ascensor', caso: 'dos|6|450|80|23',
      enunciado: 'Un ascensor lleva como máximo 6 personas o 450 kg. Esperan 23 pasajeros que, con su equipaje, pesan unos 80 kg cada uno. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: [D_N, D_ABAJO, D_ARRIBA],
      solucion: [{ texto: 'Por el peso suben 450 ÷ 80 ≈ 5,6, o sea 5 pasajeros, menos que 6: manda el peso.', ecuacion: ['c = 5'] },
        { texto: 'Cuatro viajes llevan 20 y no alcanza; el quinto lleva a los 3 que faltan.', ecuacion: ['23 ÷ 5 = 4,6  →  ', NV, ' = ', F('5')] }],
      respuesta: [NV, ' = ', F('5 viajes')] }),
    ejemplo({ nivel: 2, titulo: 'Asientos que quedan vacíos', caso: 'vacios|75|20',
      enunciado: 'Un bote de 20 asientos lleva a 75 turistas a la isla de Taquile, con el menor número de viajes. ¿Cuántos asientos van vacíos en total?',
      datos: [D_N, D_ARRIBA],
      solucion: [{ texto: 'Hacen falta 75 ÷ 20 = 3,75, o sea 4 viajes, con 80 asientos en total.', ecuacion: ['4 × 20 = 80'] },
        { texto: 'Los asientos vacíos son los que sobran.', ecuacion: ['80 − 75 = ', F('5')] }],
      respuesta: [F('5 asientos')] }),
    ejemplo({ nivel: 2, titulo: 'Subir el cemento a tiempo', caso: 'peso|10|150|42,5',
      enunciado: 'Un montacargas sube como máximo 150 kg. Cada viaje, de subida y de vuelta abajo, toma 4 minutos, y al terminar debe quedar abajo. Hay 10 bolsas de cemento de 42,5 kg. ¿Cuántos minutos tarda, como mínimo, en subirlas?',
      datos: [D_ABAJO, D_ARRIBA],
      solucion: [{ texto: 'Tres bolsas pesan 127,5 kg y caben; cuatro pesan 170 kg. Suben 3 por viaje.', ecuacion: ['10 ÷ 3 ≈ 3,33  →  4 viajes'] },
        { texto: 'Cada viaje toma 4 minutos.', ecuacion: ['4 × 4 = ', F('16')] }],
      respuesta: [F('16 minutos')] }),
    ejemplo({ nivel: 2, titulo: 'Sillas libres en la fiesta', caso: 'vacios|45|8',
      enunciado: 'En una fiesta hay 45 invitados y mesas de 8 sillas. Se ponen las menos mesas posibles. ¿Cuántas sillas quedan libres?',
      datos: ['c: las sillas de una mesa.', D_ARRIBA],
      solucion: [{ texto: 'Hacen falta 45 ÷ 8 ≈ 5,6, o sea 6 mesas, con 48 sillas.', ecuacion: ['6 × 8 = 48'] },
        { texto: 'Quedan libres las que sobran.', ecuacion: ['48 − 45 = ', F('3')] }],
      respuesta: [F('3 sillas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, A, E, B, D.
    ejemplo({ nivel: 3, titulo: 'El ascensor del terminal', caso: 'dos|10|800|90|50', letra: 'C',
      enunciado: 'El ascensor de un terminal lleva como máximo 10 personas u 800 kg. Hay 50 pasajeros que, con su equipaje, pesan unos 90 kg cada uno. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: [D_N, D_ABAJO, D_ARRIBA],
      alternativas: ['5', '6', '7', '6,25', '8'], correcta: '7',
      solucion: [{ texto: 'Por el peso suben 800 ÷ 90 ≈ 8,9, o sea 8 pasajeros, menos que 10.', ecuacion: ['c = 8'] },
        { texto: 'Seis viajes llevan 48 y faltan 2; el séptimo los lleva.', ecuacion: ['50 ÷ 8 = 6,25  →  ', NV, ' = ', F('7')] }],
      explica: '5 cuenta solo las 10 personas y olvida el peso; 6 divide el peso total, 4500 ÷ 800, una cota que no se alcanza; 6,25 no redondea; 8 hace un viaje de más.',
      respuesta: [{ negrita: 'C' }, ', ', NV, ' = ', F('7 viajes')] }),
    ejemplo({ nivel: 3, titulo: 'Un profesor en cada bus', caso: 'viajes|118|39', letra: 'A',
      enunciado: 'Una excursión lleva a 118 alumnos en buses de 40 asientos, y en cada bus va también un profesor. ¿Cuántos buses hacen falta, como mínimo?',
      datos: ['c: los asientos libres para alumnos en cada bus.', D_ARRIBA],
      alternativas: ['4', '3', '5', '2,95', '6'], correcta: '4',
      solucion: [{ texto: 'El profesor ocupa un asiento: quedan 39 para alumnos.', ecuacion: ['c = 40 − 1 = 39'] },
        { texto: 'Tres buses llevan 117 alumnos y queda uno; hace falta un cuarto bus.', ecuacion: ['118 ÷ 39 ≈ 3,03  →  ', F('4')] }],
      explica: '3 olvida el asiento del profesor (118 ÷ 40); 2,95 no redondea; 5 y 6 llevan buses de más.',
      respuesta: [{ negrita: 'A' }, ', ', F('4 buses')] }),
    ejemplo({ nivel: 3, titulo: 'Lanchas a Taquile', caso: 'horas|100|24', letra: 'E',
      enunciado: 'Una lancha lleva 24 pasajeros. Ir a Taquile toma 1,5 horas y volver, otras 1,5. Si 100 turistas esperan en el muelle, ¿en cuántas horas, como mínimo, llega el último a la isla?',
      datos: [D_ARRIBA, 'La lancha vuelve vacía a buscar a los que esperan.'],
      alternativas: ['15 h', '12 h', '6 h', '7,5 h', '13,5 h'], correcta: '13,5 h',
      solucion: [{ texto: 'Hacen falta 100 ÷ 24 ≈ 4,17, o sea 5 viajes de ida.', ecuacion: ['5 viajes de ida'] },
        { texto: 'Los 4 primeros son de ida y vuelta (3 h cada uno); el último es solo de ida.', ecuacion: ['4 × 3 + 1,5 = ', F('13,5')] }],
      explica: '15 h cuenta también la vuelta del último viaje; 12 h deja fuera el quinto; 6 h y 7,5 h cuentan solo los viajes de ida.',
      respuesta: [{ negrita: 'E' }, ', ', F('13,5 horas')] }),
    ejemplo({ nivel: 3, titulo: 'Cajas en la camioneta', caso: 'dos|12|900|85|82', letra: 'B',
      enunciado: 'Una camioneta lleva como máximo 12 cajas o 900 kg por viaje. Hay 82 cajas de 85 kg cada una. ¿Cuántos viajes hacen falta, como mínimo?',
      datos: [D_N, D_ABAJO, D_ARRIBA],
      alternativas: ['8', '9', '7', '10', '8,2'], correcta: '9',
      solucion: [{ texto: 'Por el peso caben 900 ÷ 85 ≈ 10,6, o sea 10 cajas, menos que 12.', ecuacion: ['c = 10'] },
        { texto: 'Ocho viajes llevan 80 cajas y quedan 2; hace falta un noveno.', ecuacion: ['82 ÷ 10 = 8,2  →  ', NV, ' = ', F('9')] }],
      explica: '7 cuenta solo las 12 cajas; 8 divide el peso total, 6970 ÷ 900, y esa cota no se alcanza; 8,2 no redondea; 10 lleva un viaje de más.',
      respuesta: [{ negrita: 'B' }, ', ', NV, ' = ', F('9 viajes')] }),
    ejemplo({ nivel: 3, titulo: 'Cuántos turistas pudo haber', caso: 'rango|15|6', letra: 'D',
      enunciado: 'Un bote de 15 asientos llevó a todos los turistas en 6 viajes, y con 5 viajes no habría alcanzado. ¿Cuántos turistas pudo haber?',
      datos: [D_N, D_ARRIBA],
      alternativas: ['de 75 a 90', 'de 80 a 90', 'de 75 a 89', 'de 76 a 90', 'de 76 a 89'], correcta: 'de 76 a 90',
      solucion: [{ texto: 'Con 6 viajes caben 90: no había más de 90 turistas.', ecuacion: ['6 × 15 = 90'] },
        { texto: 'Con 5 viajes caben 75 y no alcanzó: había al menos 76.', ecuacion: ['5 × 15 = 75  ⇒  ', N, ' ≥ ', F('76')] }],
      explica: 'de 75 a 90 incluye 75, que sí cabía en 5 viajes; de 75 a 89 y de 76 a 89 dejan fuera 90, que llena justo 6 viajes; de 80 a 90 no tiene razón.',
      respuesta: [{ negrita: 'D' }, ', ', F('de 76 a 90 turistas')] }),
  ];
  cotaYCaso.ejemplos = EJEMPLOS_COT;
  juntar('cota-y-caso', EJEMPLOS_COT, ['viajes|62|12', 'peso|9|100|42,5']);

  // ====================================================================================================================
  // ---------- Idea 2: para ganar con pocos votos ----------
  // Objeto de la primera pantalla: la pizarra de la elección del municipio escolar (rm-optimo, escena «votos»). Cambia:
  // los votos de la lista A. · Permanece: 31 votos válidos y tres listas. · Progresa: cómo se reparten las otras el resto,
  // lo más parejo. · Se reserva: cuatro listas y el «más uno» que el reparto parejo olvida (Predice). · Debe verse: para
  // que A gane con pocos, las otras tienen que quedarse con casi tanto como ella.
  const J2 = { V: 31 };
  const resto2 = g => { const r = J2.V - g; return [Math.ceil(r / 2), Math.floor(r / 2)]; };
  const gana2 = g => resto2(g)[0] < g;
  const SOL_J2 = Array.from({ length: 10 }, (_, i) => 7 + i).filter(g => gana2(g) && !gana2(g - 1));
  if (SOL_J2.length !== 1 || SOL_J2[0] !== 11) throw new Error('juego de la idea 2: un solo menor número de votos');
  function dibujoJ2(v) {
    const [b, c] = resto2(v.g);
    return fig({ escena: 'votos', meta: 'V = 31 votos válidos, k = 3 listas', listas: [{ nombre: 'Lista A', votos: v.g }, { nombre: 'Lista B', votos: b }, { nombre: 'Lista C', votos: c }] });
  }
  const D_GANA = 'Ganar: tener más votos que cada una de las otras listas.';
  const D_LETRAS2 = 'V: votos válidos; k: listas; g: votos de la ganadora.';
  // Lo menos que puede tener la ganadora: g + (k − 1)(g − 1) ≥ V.
  const minGana = (Vv, k) => { for (let g = 1; ; g++) if (g + (k - 1) * (g - 1) >= Vv) return g; };
  function casoGanador(r) {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([3, 4, 5, 6]), Vv = r.ent(6 * k, 40 * k);
      const g = minGana(Vv, k), parejo = Math.ceil(Vv / k), mitad = Math.floor(Vv / 2) + 1, otras = Math.ceil(Vv / (k - 1));
      if (parejo === g || new Set([g, mitad, otras]).size < 3 || usado('reparto-extremo', `ganador|${Vv}|${k}`)) continue;
      return { tipo: 'ganador', k, V: Vv, g, parejo, mitad, otras };
    }
    throw new Error('casoGanador');
  }
  const COSAS2 = [{ que: 'caramelos', quien: 'niños' }, { que: 'figuritas', quien: 'hermanos' }, { que: 'panes', quien: 'familias' }, { que: 'cuadernos', quien: 'alumnos' }];
  // Todos distintos y cada uno al menos m: el que más recibe se lleva V − (m + (m + 1) + … + (m + k − 2)).
  function casoDistintos(r) {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([3, 4, 5]), m = r.elegir([1, 2, 3]), Vv = r.ent(4 * k + 4, 12 * k), ctx = r.elegir(COSAS2);
      const otros = Array.from({ length: k - 1 }, (_, j) => m + j).reduce((a, b) => a + b, 0), max = Vv - otros;
      const sinDistintos = Vv - (k - 1) * m, desdeUno = Vv - (k - 1) * k / 2;
      if (max <= m + k - 2 || new Set([max, sinDistintos, desdeUno]).size < (m === 1 ? 2 : 3) || usado('reparto-extremo', `distintos|${Vv}|${k}|${m}`)) continue;
      return { tipo: 'distintos', k, m, V: Vv, ctx, max, sinDistintos, desdeUno, otros };
    }
    throw new Error('casoDistintos');
  }
  // Cada uno al menos m (pueden repetir): el que más recibe se lleva V − (k − 1)m.
  function casoMinimo(r) {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([3, 4, 5, 6]), m = r.ent(2, 6), Vv = r.ent(k * m + 6, k * m + 60), ctx = r.elegir(COSAS2);
      const max = Vv - (k - 1) * m;
      if (usado('reparto-extremo', `minimo|${Vv}|${k}|${m}`) || Vv - k * m === max) continue;
      return { tipo: 'minimo', k, m, V: Vv, ctx, max };
    }
    throw new Error('casoMinimo');
  }
  const enunGanador = c => `En una elección del colegio, ${c.k} listas se reparten ${c.V} votos válidos. La ganadora tuvo más votos que cada una de las otras. ¿Cuántos votos tuvo, como mínimo?`;
  const enunDistintos = c => `Se reparten ${c.V} ${c.ctx.que} entre ${c.k} ${c.ctx.quien}: cada uno recibe al menos ${c.m} y no hay dos que reciban lo mismo. ¿Cuántos puede recibir, como máximo, el que más recibe?`;
  const enunMinimo = c => `Se reparten ${c.V} ${c.ctx.que} entre ${c.k} ${c.ctx.quien}, y cada uno recibe al menos ${c.m}. ¿Cuántos puede recibir, como máximo, uno de ellos?`;
  function opcionesGanador(c) {
    return opcionesNum(c.g, [
      { id: 'parejo', valor: c.parejo, error: 'RMP53', siFuera: `${c.V} ÷ ${c.k} es un buen punto de partida, pero con ${c.parejo} votos las otras ${c.k - 1} pueden sumar ${c.V - c.parejo} y alguna llega a ${c.parejo}: empata.` },
      { id: 'mitad', valor: c.mitad, error: 'RMP219', siFuera: `La mitad más uno asegura ganar, pero no hace falta: con ${c.k} listas se gana con menos, si las otras se reparten parejo.` },
      { id: 'otras', valor: c.otras, error: 'RMP220', siFuera: `Dividir entre las otras ${c.k - 1} olvida que la ganadora también se lleva votos de los ${c.V}.` },
      { id: 'menos', valor: c.g - 1, error: 'RMP53', siFuera: `Con ${c.g - 1} votos, las otras tendrían que tener ${c.g - 2} o menos cada una, y no suman los ${c.V}.` },
    ]);
  }
  function opcionesDistintos(c) {
    return opcionesNum(c.max, [
      { id: 'iguales', valor: c.sinDistintos, error: 'RMP51', siFuera: `Dar lo mínimo a los demás está bien, pero no pueden recibir lo mismo: ${c.m}, ${c.m + 1}, ${c.m + 2}…, no todos ${c.m}.` },
      { id: 'uno', valor: c.desdeUno, error: 'RMP51', siFuera: `Que todos reciban distinto está bien, pero cada uno recibe al menos ${c.m}: se empieza en ${c.m}, no en 1.` },
      { id: 'parejo', valor: Math.ceil(c.V / c.k), error: 'RMP53', siFuera: 'Repartir parejo da lo que recibe cada uno en promedio, pero aquí se busca lo más que puede recibir uno solo.' },
      { id: 'todos', valor: c.V - c.m, error: 'RMP54', siFuera: `Quitar lo mínimo es la idea, pero se quita para cada uno de los otros ${c.k - 1}, no una sola vez.` },
    ]);
  }
  function opcionesMinimo(c) {
    return opcionesNum(c.max, [
      { id: 'todos', valor: c.V - c.k * c.m, error: 'RMP54', siFuera: `Dar ${c.m} a cada uno de los otros está bien, pero el que más recibe también tiene sus ${c.m}: se quitan ${c.k - 1} veces, no ${c.k}.` },
      { id: 'parejo', valor: Math.ceil(c.V / c.k), error: 'RMP53', siFuera: 'Repartir parejo da el promedio, pero para que uno reciba lo más posible, los demás reciben lo menos.' },
      { id: 'uno', valor: c.V - c.m, error: 'RMP54', siFuera: `Quitar ${c.m} es la idea, pero hay que quitarlo a cada uno de los otros ${c.k - 1}.` },
    ]);
  }
  const figVotos = (k, V0, meta) => fig({ escena: 'votos', meta: meta || `Votos válidos: ${V0}`, listas: Array.from({ length: Math.min(k, 6) }, (_, i) => ({ nombre: `Lista ${'ABCDEF'[i]}`, votos: '?' })) });
  const reparto = {
    id: 'reparto-extremo',
    titulo: 'Para ganar con pocos votos',
    pregunta: '¿Con cuántos votos, como mínimo, se puede ganar?',
    temas: ['Mínimo para ganar y máximo de uno'],
    pieza: PZ,
    aprendizaje: 'Para el menor valor del que más tiene, los demás reciben lo más posible; para el mayor de uno, los demás toman lo mínimo.',
    actividad: 'Cambiar los votos de una lista y ver si gana con el reparto más parejo.',
    lee: {
      tarjetas: [
        { titulo: 'La elección del colegio', texto: 'En la elección del municipio escolar se cuentan los votos de cada lista en la pizarra, con palotes de cinco en cinco. Los votos en blanco y los nulos no cuentan: solo los válidos.',
          pieza: PZ, dibujo: fig({ escena: 'votos', listas: [{ nombre: 'Lista A', votos: 7 }, { nombre: 'Lista B', votos: 5 }, { nombre: 'Lista C', votos: 3 }] }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', V, ' son los votos válidos, ', K, ' cuántas listas hay y ', G, ' los votos de la lista que gana.'] },
        { titulo: '¿Qué es ganar?', texto: 'Aquí gana la lista que tiene más votos que cada una de las otras; si dos empatan arriba, ninguna gana. Esa es una restricción: una condición que el resultado tiene que cumplir.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia los votos de la lista A. Las otras dos se reparten el resto lo más parejo posible, que es lo que más le cuesta a A. Mira cuándo A sigue adelante.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'Tres listas se reparten 31 votos válidos. Las listas B y C se reparten lo que no saca A, lo más parejo posible.',
      mision: {
        texto: 'Busca los menos votos con los que la lista A puede ganar.',
        logrado: v => v.g === SOL_J2[0],
        bien: ['Gana con 11: B y C quedan en 10. Con 10, una llega a 11.'],
      },
      voz: 'Las otras se reparten lo que A no saca.',
      leyenda: [
        { s: V, t: 'los votos válidos' },
        { s: G, t: 'los votos de la lista A' },
        { s: K, t: 'cuántas listas hay: 3' },
      ],
      controles: [{ id: 'g', etiqueta: 'Votos de A', min: 7, max: 16, paso: 1, inicio: 7, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ2(v),
      lectura: v => { const [b, c] = resto2(v.g); return gana2(v.g) ? [G, ` = ${v.g}: B ${b} y C ${c}, A gana`] : [G, ` = ${v.g}: B llega a ${b}, A no gana`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Cuatro listas se reparten 50 votos válidos. La ganadora tuvo más votos que cada una de las otras. ¿Cuántos votos tuvo, como mínimo?',
      datos: [D_GANA],
      voz: '¿Cuánto pueden tener las otras tres?',
      opciones: [
        { id: 'parejo', texto: '13 votos', error: 'RMP53', siFuera: 'Partir de 50 ÷ 4 = 12,5 es buena idea, pero con 13 las otras se reparten 37 y alguna llega a 13: empata.' },
        { id: 'mitad', texto: '26 votos', error: 'RMP219', siFuera: 'La mitad más uno asegura ganar, pero no hace falta: con cuatro listas se gana con menos, si las otras se reparten parejo.' },
        { id: 'c', texto: '14 votos', correcta: true },
        { id: 'otras', texto: '17 votos', error: 'RMP220', siFuera: 'Dividir 50 entre las otras tres olvida que la ganadora también se lleva votos de los 50.' },
      ],
      dibujo: figVotos(4, 50, 'Votos válidos: 50'),
      revelar: fig({ escena: 'votos', meta: 'Votos válidos: 50', listas: [{ nombre: 'Lista A', votos: 14, papel: 'seguro' }, { nombre: 'Lista B', votos: 12 }, { nombre: 'Lista C', votos: 12 }, { nombre: 'Lista D', votos: 12 }] }),
      coincide: 'Coincide: con 14, las otras pueden quedar en 12, 12 y 12. Con 13, a ellas les tocan 37, y alguna llega a 13.',
      noCoincide: 'Revisemos: para que la ganadora tenga poco, las otras tienen que tener lo más que se pueda.',
    },
    mira: {
      haz: ['Prueba con 13 votos', 'Dale 14 a la ganadora', 'Dale lo más a una lista'],
      pieza: PZ,
      datos: { escena: 'votos', meta: 'Votos válidos: 50', listas: [
        { nombre: 'Lista A', votos: ['?', 13, 14, 14] }, { nombre: 'Lista B', votos: ['?', 13, 12, 12] }, { nombre: 'Lista C', votos: ['?', 12, 12, 12] }, { nombre: 'Lista D', votos: ['?', 12, 12, 12] }] },
      voz: 'Las otras, lo más que puedan.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Para que la ganadora tenga pocos votos, las otras tienen que tener lo más posible: un voto menos que ella cada una.', ecuacion: [G, ' + 3 × (', G, ' − 1) ≥ 50'] },
        { estado: { corte: 1 }, texto: 'Con 13, las otras tendrían 12 cada una como mucho, y 13 + 36 = 49 no llega a 50. Sobra un voto, y si lo saca otra lista, empata con 13.', ecuacion: ['13 + 3 × 12 = 49'] },
        { estado: { corte: 2 }, texto: 'Con 14, las otras pueden tener 12, 12 y 12: suman los 50 y la ganadora queda adelante.', ecuacion: ['14 + 3 × 12 = 50  ⇒  ', G, ' = ', F('14')] },
        { estado: { corte: 3 }, texto: 'Al revés, para que una tenga lo más, las otras sacan lo mínimo. Con al menos 5 cada una, la mayor llega a 35. Sin dos iguales, lo mínimo es 1, 2 y 3.', ecuacion: ['50 − 3 × 5 = 35'] },
      ],
    },
    regla: {
      texto: 'Para que la ganadora tenga lo mínimo, las otras tienen lo más posible: un voto menos que ella cada una. El menor g es el primero con el que todas juntas llegan a V. Al revés (último paso de Mira): para el mayor de uno, el resto recibe lo mínimo permitido (al menos 5; sin dos iguales, 1, 2, 3…).',
      ecuacion: [G, ' + 3 × (', G, ' − 1) ≥ 50  ⇒  ', G, ' = ', F('14')],
      dibujo: fig({ escena: 'votos', meta: 'V = 50, k = 4: la ganadora y otras 3', listas: [{ nombre: 'Lista A', votos: 14, papel: 'seguro' }, { nombre: 'Lista B', votos: 12 }, { nombre: 'Lista C', votos: 12 }, { nombre: 'Lista D', votos: 12 }] }),
      condicion: 'ganar es tener más que cada uno de los otros; si un empate arriba también vale, alcanza con que los otros tengan lo mismo que la ganadora, y la cuenta usa g y no g − 1.',
      voz: 'Lo menos de uno sale de lo más de los otros.',
    },
    // En el mundo (docs/teoria.md, 4k). Ley 26864, de Elecciones Municipales, art. 23: el Jurado Electoral Especial
    // proclama alcalde y regidores a la lista que obtiene la votación más alta, sin mínimo ni segunda vuelta (la segunda
    // vuelta subnacional es solo para gobernadores regionales). Constitución, art. 111: en la elección de presidente, si
    // nadie obtiene más de la mitad de los votos válidos, hay segunda vuelta. Antes iba la primera vuelta presidencial de
    // 2021; se cambió por una regla neutral (auditoría del 2 dic: política partidaria reciente; decidido por la sesión,
    // Gerson revisa después). Usa la regla de la idea (el reparto parejo da lo menos que necesita la primera). Sin los
    // números de la Predice (50, 4, 14).
    mundo: {
      hecho: 'Un alcalde puede ganar sin la mitad de los votos',
      parrafos: [
        'En el Perú, los alcaldes se eligen sin segunda vuelta: la ley proclama a la lista que obtiene la votación más alta, aunque no llegue a la mitad de los votos. En un distrito donde se presentan muchas listas, los votos quedan muy repartidos.',
        'Con tantas listas se puede ganar con muy poco: si las demás se reparten casi parejo, a la primera le basta un poco más que cada una. En cambio, en la elección de presidente, si nadie pasa de la mitad de los votos válidos, la Constitución pide una segunda vuelta.',
      ],
      pregunta: {
        texto: 'En un distrito se presentan 10 listas a la alcaldía. ¿Con qué parte de los votos válidos, como mínimo, una lista podría ganar?',
        opciones: [
          { id: 'c', texto: 'Con un poco más del 10 %', correcta: true },
          { id: 'mitad', texto: 'Con más del 50 %', error: 'RMP219', siFuera: 'Más de la mitad asegura ganar contra todas juntas, pero para ganar basta tener más que cada una de las otras.' },
          { id: 'otras', texto: 'Con un poco más del 11 %', error: 'RMP220', siFuera: 'Dividir entre las otras 9 da unos 11 %, pero la ganadora también está en el total: son 10 las que se reparten.' },
        ],
        porque: 'Si las otras 9 tienen casi lo mismo que la ganadora, las 10 se reparten parejo: cada una, cerca del 10 %, y la ganadora, apenas un poco más.',
      },
      fuente: 'Ley 26864, de Elecciones Municipales, art. 23 (gana la lista más votada); Constitución Política del Perú, art. 111.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoGanador(r);
          return {
            enunciado: enunGanador(c), datos: [D_GANA, D_LETRAS2], dibujo: figVotos(c.k, c.V),
            pasos: [
              { tipo: 'pide', texto: 'Piden g, lo menos que pudo sacar la ganadora.' },
              { tipo: 'datos', texto: `V = ${c.V} votos y k = ${c.k} listas.` },
              { tipo: 'regla', texto: `Para que la ganadora tenga poco, las otras ${c.k - 1} tienen lo más posible: g − 1 cada una. Se busca el menor g con g + ${c.k - 1}(g − 1) ≥ ${c.V}.` },
              { tipo: 'cuentas', texto: `Con ${c.g - 1}: ${c.g - 1} + ${c.k - 1} × ${c.g - 2} = ${c.g - 1 + (c.k - 1) * (c.g - 2)}, no llega. Con ${c.g}: ${c.g} + ${c.k - 1} × ${c.g - 1} = ${c.g + (c.k - 1) * (c.g - 1)}, sí.`, ecuacion: [G, ' = ', F(c.g)] },
              { tipo: 'sentido', texto: `Un reparto que lo cumple: la ganadora con ${c.g} y las otras con ${c.g - 1} o menos, sumando ${c.V}.` },
            ],
            respuesta: [G, ' = ', F(`${c.g} votos`)],
          };
        }
        if (tipo === 1) {
          const c = casoDistintos(r);
          return {
            enunciado: enunDistintos(c), datos: [`Distintos y al menos ${c.m}: lo menos que pueden recibir es ${c.m}, ${c.m + 1}, ${c.m + 2}…`],
            pasos: [
              { tipo: 'pide', texto: 'Piden lo más que puede recibir uno solo.' },
              { tipo: 'datos', texto: `${c.V} ${c.ctx.que}, ${c.k} ${c.ctx.quien}, todos distintos y al menos ${c.m} cada uno.` },
              { tipo: 'regla', texto: 'Para que uno reciba lo más posible, los demás reciben lo menos que permite el enunciado.' },
              { tipo: 'cuentas', texto: `Los otros ${c.k - 1} reciben ${Array.from({ length: c.k - 1 }, (_, j) => c.m + j).join(', ')}: suman ${c.otros}.`, ecuacion: [`${c.V} − ${c.otros} = `, F(c.max)] },
              { tipo: 'sentido', texto: `El que más recibe, ${c.max}, es mayor que todos los demás: el reparto cumple las condiciones.` },
            ],
            respuesta: [F(`${c.max} ${c.ctx.que}`)],
          };
        }
        const c = casoMinimo(r);
        return {
          enunciado: enunMinimo(c), datos: [`Cada uno recibe al menos ${c.m}.`],
          pasos: [
            { tipo: 'pide', texto: 'Piden lo más que puede recibir uno.' },
            { tipo: 'datos', texto: `${c.V} ${c.ctx.que} entre ${c.k}; cada uno, al menos ${c.m}.` },
            { tipo: 'regla', texto: 'Los demás reciben lo mínimo: ' + c.m + ' cada uno. El resto es para uno solo.' },
            { tipo: 'cuentas', texto: `Los otros ${c.k - 1} reciben ${c.m} cada uno.`, ecuacion: [`${c.V} − ${c.k - 1} × ${c.m} = `, F(c.max)] },
            { tipo: 'sentido', texto: `Se repartieron todos: ${c.max} + ${(c.k - 1) * c.m} = ${c.V}.` },
          ],
          respuesta: [F(`${c.max} ${c.ctx.que}`)],
        };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Los otros, lo más o lo menos que puedan.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoGanador(r), opcionesGanador);
          return { pregunta: enunGanador(c), datos: [D_GANA, D_LETRAS2], dibujo: figVotos(c.k, c.V), opciones: ops,
            solucion: { texto: `Las otras tienen ${c.g - 1} o menos cada una. Con ${c.g - 1} no se llega a ${c.V}; con ${c.g}, sí.`, ecuacion: [`${c.g} + ${c.k - 1} × ${c.g - 1} ≥ ${c.V}  ⇒  `, G, ' = ', F(c.g)] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoDistintos(r), opcionesDistintos);
          return { pregunta: enunDistintos(c), datos: [`Todos distintos y al menos ${c.m} cada uno.`], opciones: ops,
            solucion: { texto: `Los otros reciben lo menos: ${Array.from({ length: c.k - 1 }, (_, j) => c.m + j).join(', ')}.`, ecuacion: [`${c.V} − ${c.otros} = `, F(c.max)] } };
        }
        const { c, ops } = conOpciones(() => casoMinimo(r), opcionesMinimo);
        return { pregunta: enunMinimo(c), datos: [`Cada uno recibe al menos ${c.m}.`], opciones: ops,
          solucion: { texto: `Los otros ${c.k - 1} reciben lo mínimo, ${c.m} cada uno.`, ecuacion: [`${c.V} − ${c.k - 1} × ${c.m} = `, F(c.max)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Para ganar con pocos votos» ----------
  // Comprobados al cargar y aparte en scratchpad e11/rm/ejemplos.py: 1 → 14 · 2 → 12 · 3 → 23 · 4 → 12 · 5 → 6 ·
  // 6 → 15 · 7 → 9 · 8 → 15 · 9 → 5 · 10 → 8 · 11 → 16 (B) · 12 → 22 (D) · 13 → 12 (A) · 14 → 10 (E) · 15 → 4 (C).
  const masUno = (A0, B0, F0) => Math.floor((B0 + F0 - A0) / 2) + 1;
  if (minGana(40, 3) !== 14 || 20 - 4 * 2 !== 12 || minGana(45, 2) !== 23 || 15 - 3 !== 12 || minGana(21, 4) !== 6
    || 25 - (1 + 2 + 3 + 4) !== 15 || [...Array(40).keys()].find(g => g + (g - 1) + (g - 2) + (g - 3) >= 30) !== 9 || minGana(54, 4) !== 15
    || masUno(35, 30, 20) !== 8 || minGana(72, 5) !== 16 || 40 - (3 + 4 + 5 + 6) !== 22 || masUno(60, 52, 30) !== 12
    || [120, 100, 90, 82, 60].filter(v => v + 40 > 120 || v === 120).length !== 4) throw new Error('ejemplos de la idea 2');
  const vt = (listas, meta) => fig({ escena: 'votos', meta, listas });
  const EJEMPLOS_REP = [
    ejemplo({ nivel: 1, titulo: 'Tres listas y 40 votos', caso: 'ganador|40|3',
      enunciado: 'Tres listas se reparten 40 votos válidos. La ganadora tuvo más votos que cada una de las otras. ¿Cuántos tuvo, como mínimo?',
      datos: [D_GANA, D_LETRAS2], figura: vt([{ nombre: 'Lista A', votos: '?' }, { nombre: 'Lista B', votos: '?' }, { nombre: 'Lista C', votos: '?' }], 'Votos válidos: 40'),
      solucion: [{ texto: 'Las otras dos, con un voto menos que ella cada una. Con 13: 13 + 12 + 12 = 37, no llega; con 14: 14 + 13 + 13 = 40.', ecuacion: [G, ' = ', F('14')] }],
      respuesta: [G, ' = ', F('14 votos')] }),
    ejemplo({ nivel: 1, titulo: 'El que más caramelos recibe', caso: 'minimo|20|5|2',
      enunciado: 'Se reparten 20 caramelos entre 5 niños y cada uno recibe al menos 2. ¿Cuántos puede recibir, como máximo, uno de ellos?',
      datos: ['Cada niño recibe al menos 2.'],
      solucion: [{ texto: 'Los otros 4 niños reciben lo mínimo, 2 cada uno; el resto es para uno solo.', ecuacion: ['20 − 4 × 2 = ', F('12')] }],
      respuesta: [F('12 caramelos')] }),
    ejemplo({ nivel: 1, titulo: 'Solo dos listas', caso: 'ganador|45|2',
      enunciado: 'Dos listas se reparten 45 votos válidos. ¿Cuántos votos necesita, como mínimo, la que gana?',
      datos: [D_GANA, D_LETRAS2],
      solucion: [{ texto: 'La otra tiene un voto menos, como mucho. Con 22 y 21 suman 43; con 23 y 22 llegan a 45.', ecuacion: [G, ' + (', G, ' − 1) ≥ 45  ⇒  ', G, ' = ', F('23')] }],
      respuesta: [G, ' = ', F('23 votos')] }),
    ejemplo({ nivel: 1, titulo: 'Figuritas entre hermanos', caso: 'minimo|15|4|1',
      enunciado: 'Cuatro hermanos se reparten 15 figuritas y a cada uno le toca al menos una. ¿Cuántas puede recibir, como máximo, uno de ellos?',
      datos: ['Cada hermano recibe al menos 1.'],
      solucion: [{ texto: 'Los otros tres reciben una cada uno.', ecuacion: ['15 − 3 × 1 = ', F('12')] }],
      respuesta: [F('12 figuritas')] }),
    ejemplo({ nivel: 1, titulo: 'Cuatro listas, pocos votos', caso: 'ganador|21|4',
      enunciado: 'Cuatro listas se reparten 21 votos válidos. ¿Cuántos votos tuvo, como mínimo, la ganadora?',
      datos: [D_GANA, D_LETRAS2],
      solucion: [{ texto: 'Con 5, las otras tendrían 4 cada una y suman 5 + 12 = 17, no llega. Con 6, las otras pueden tener 5, 5 y 5.', ecuacion: ['6 + 3 × 5 = 21  ⇒  ', G, ' = ', F('6')] }],
      respuesta: [G, ' = ', F('6 votos')] }),
    ejemplo({ nivel: 2, titulo: 'Todos reciben distinto', caso: 'distintos|25|5|1',
      enunciado: 'Se reparten 25 caramelos entre 5 niños. Cada uno recibe al menos uno y no hay dos que reciban lo mismo. ¿Cuántos puede recibir, como máximo, el que más recibe?',
      datos: ['Todos distintos y al menos 1: lo menos es 1, 2, 3, 4…'],
      solucion: [{ texto: 'Los otros cuatro reciben lo menos posible, todos distinto: 1, 2, 3 y 4.', ecuacion: ['1 + 2 + 3 + 4 = 10'] },
        { texto: 'El resto es para el que más recibe.', ecuacion: ['25 − 10 = ', F('15')] }],
      respuesta: [F('15 caramelos')] }),
    ejemplo({ nivel: 2, titulo: 'El mayor, lo menos posible', caso: 'distmin|30|4',
      enunciado: 'Cuatro amigos juntan 30 soles y cada uno puso una cantidad entera distinta. ¿Cuánto puso, como mínimo, el que más puso?',
      datos: ['Soles enteros, todos distintos.'],
      solucion: [{ texto: 'Para que el mayor sea chico, los otros ponen lo más posible: uno, dos y tres soles menos que él.', ecuacion: ['g + (g − 1) + (g − 2) + (g − 3) ≥ 30'] },
        { texto: 'Con 8: 8 + 7 + 6 + 5 = 26, no llega. Con 9: 9 + 8 + 7 + 6 = 30.', ecuacion: [G, ' = ', F('9')] }],
      respuesta: [F('9 soles')] }),
    ejemplo({ nivel: 2, titulo: 'Con votos en blanco', caso: 'ganador|54|4',
      enunciado: 'En una elección de 4 listas votaron 60 alumnos, y 6 votos fueron en blanco. ¿Cuántos votos tuvo, como mínimo, la ganadora?',
      datos: [D_GANA, 'Los votos en blanco no son válidos.'],
      solucion: [{ texto: 'Los votos válidos son 60 − 6 = 54.', ecuacion: [V, ' = 54'] },
        { texto: 'Con 14, las otras suman a lo más 39 y no llegan a 54 − 14 = 40. Con 15, pueden tener 13 cada una.', ecuacion: ['15 + 3 × 13 = 54  ⇒  ', G, ' = ', F('15')] }],
      respuesta: [G, ' = ', F('15 votos')] }),
    ejemplo({ nivel: 2, titulo: 'Monedas en la alcancía', caso: 'monedas|10|1',
      enunciado: 'Una alcancía tiene S/ 10 en monedas de S/ 1, S/ 2 y S/ 5, con al menos una de cada clase. ¿Cuántas monedas hay, como máximo?',
      datos: ['Al menos una moneda de cada clase.'],
      solucion: [{ texto: 'Una de cada clase suma S/ 8 y quedan S/ 2.', ecuacion: ['1 + 2 + 5 = 8'] },
        { texto: 'Para tener muchas monedas, lo que queda va en las más chicas: dos de S/ 1.', ecuacion: ['3 + 2 = ', F('5')] }],
      respuesta: [F('5 monedas')] }),
    ejemplo({ nivel: 2, titulo: 'Los votos que faltan contar', caso: 'falta|35|30|20',
      enunciado: 'Tres listas se reparten 100 votos válidos. Ya se contaron 80: A tiene 35, B tiene 30 y C, 15. ¿Cuántos de los 20 que faltan necesita A, como mínimo, para ganar seguro?',
      datos: [D_GANA],
      solucion: [{ texto: 'Lo peor para A es que B se lleve todos los votos que A no saca. Si A saca x, B llega a 30 + 20 − x.', ecuacion: ['35 + x > 50 − x'] },
        { texto: 'Eso pide 2x > 15: con 7, A tiene 42 y B 43; con 8, A tiene 43 y B 42.', ecuacion: ['x = ', F('8')] }],
      respuesta: [F('8 votos')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: B, D, A, E, C.
    ejemplo({ nivel: 3, titulo: 'Cinco listas', caso: 'ganador|72|5', letra: 'B',
      enunciado: 'En una elección, 5 listas se reparten 72 votos válidos y ganó la que tuvo más votos que cada una de las otras. ¿Cuántos votos tuvo, como mínimo, la ganadora?',
      datos: [D_GANA, D_LETRAS2],
      alternativas: ['15', '16', '37', '18', '14'], correcta: '16',
      solucion: [{ texto: 'Las otras 4 tienen como mucho g − 1. Con 15: 15 + 4 × 14 = 71, no llega a 72.', ecuacion: [G, ' + 4 × (', G, ' − 1) ≥ 72'] },
        { texto: 'Con 16: 16 + 4 × 15 = 76, sí alcanza; por ejemplo 16, 14, 14, 14 y 14.', ecuacion: [G, ' = ', F('16')] }],
      explica: '15 redondea 72 ÷ 5 = 14,4 y no mira que las otras pueden alcanzarla; 37 es la mitad más uno; 18 divide entre las otras 4; 14 se queda corto.',
      respuesta: [{ negrita: 'B' }, ', ', G, ' = ', F('16')] }),
    ejemplo({ nivel: 3, titulo: 'Distintos y al menos tres', caso: 'distintos|40|5|3', letra: 'D',
      enunciado: 'Se reparten 40 cuadernos entre 5 alumnos. Cada uno recibe al menos 3 y no hay dos que reciban lo mismo. ¿Cuántos puede recibir, como máximo, uno de ellos?',
      datos: ['Todos distintos y al menos 3: lo menos es 3, 4, 5…'],
      alternativas: ['28', '30', '8', '22', '37'], correcta: '22',
      solucion: [{ texto: 'Los otros cuatro reciben lo menos, todos distinto: 3, 4, 5 y 6.', ecuacion: ['3 + 4 + 5 + 6 = 18'] },
        { texto: 'El resto es para uno solo.', ecuacion: ['40 − 18 = ', F('22')] }],
      explica: '28 da 3 a cada uno sin hacerlos distintos; 30 empieza en 1 y no en 3; 8 reparte parejo; 37 quita los 3 una sola vez.',
      respuesta: [{ negrita: 'D' }, ', ', F('22 cuadernos')] }),
    ejemplo({ nivel: 3, titulo: 'Ganar seguro con lo que falta', caso: 'falta|60|52|30', letra: 'A',
      enunciado: 'Cuatro listas se reparten 200 votos válidos. Contados 170, A tiene 60, B 52, C 40 y D 18. ¿Cuántos de los 30 que faltan necesita A, como mínimo, para ganar seguro?',
      datos: [D_GANA],
      alternativas: ['12', '23', '11', '30', '15'], correcta: '12',
      solucion: [{ texto: 'Lo peor para A: B, la segunda, se lleva todo lo que A no saca. Si A saca x, B llega a 52 + 30 − x.', ecuacion: ['60 + x > 82 − x'] },
        { texto: 'Eso pide 2x > 22: con 11 empatan en 71; con 12, A tiene 72 y B, 70.', ecuacion: ['x = ', F('12')] }],
      explica: '23 le da a B los 30 votos y no le quita los que saca A; 11 deja un empate; 30 son todos los que faltan; 15 reparte por mitades los 30 y pide más de lo necesario.',
      respuesta: [{ negrita: 'A' }, ', ', F('12 votos')] }),
    ejemplo({ nivel: 3, titulo: 'Alcancía con dos de cada', caso: 'monedas|20|2', letra: 'E',
      enunciado: 'Una alcancía tiene S/ 20 en monedas de S/ 1, S/ 2 y S/ 5, con al menos dos de cada clase. ¿Cuántas monedas hay, como máximo?',
      datos: ['Al menos dos monedas de cada clase.'],
      alternativas: ['20', '8', '6', '15', '10'], correcta: '10',
      solucion: [{ texto: 'Dos de cada clase suman S/ 16 en 6 monedas, y quedan S/ 4.', ecuacion: ['2 × (1 + 2 + 5) = 16'] },
        { texto: 'Lo que queda va en monedas de S/ 1: cuatro más.', ecuacion: ['6 + 4 = ', F('10')] }],
      explica: '20 lo pone todo en monedas de S/ 1 y olvida las dos de cada clase; 8 paga los S/ 4 con dos monedas de S/ 2; 6 olvida los S/ 4 que quedan; 15 pone una de cada clase y no dos.',
      respuesta: [{ negrita: 'E' }, ', ', F('10 monedas')] }),
    ejemplo({ nivel: 3, titulo: 'Quiénes pueden ganar todavía', caso: 'pueden|120|40', letra: 'C',
      enunciado: 'Cinco listas tienen A 120, B 100, C 90, D 82 y E 60 votos, y faltan contar 40. ¿Cuántas listas pueden ganar todavía, contando a A?',
      datos: [D_GANA],
      alternativas: ['3', '5', '4', '2', '1'], correcta: '4',
      solucion: [{ texto: 'Una lista puede ganar si, llevándose los 40 que faltan, pasa a A, que se queda en 120.', ecuacion: ['82 + 40 = 122 > 120'] },
        { texto: 'B, C y D pueden pasarla; E llega solo a 100. Con A, que ya va primera, son 4.', ecuacion: [F('4'), ' listas'] }],
      explica: '3 olvida contar a A, que también puede ganar; 5 incluye a E; 2 y 1 no prueban a D ni a C.',
      respuesta: [{ negrita: 'C' }, ', ', F('4 listas')] }),
  ];
  reparto.ejemplos = EJEMPLOS_REP;
  juntar('reparto-extremo', EJEMPLOS_REP, ['ganador|31|3', 'ganador|50|4']);

  // ====================================================================================================================
  // ---------- Idea 3: suma fija, producto mayor ----------
  // Objeto de la primera pantalla: el biohuerto del colegio con su malla (rm-optimo, escena «cerco»). Cambia: el ancho.
  // · Permanece: los 24 m de malla. · Progresa: el área, que sube y baja. · Se reserva: el cerco contra la pared, donde
  // el mejor no es el cuadrado (Predice). · Debe verse: con el ancho y el largo sumando lo mismo, el área es mayor cuando
  // se parecen.
  const J3 = { P: 24 };
  const SOL_J3 = Array.from({ length: 11 }, (_, i) => i + 1).filter(x => x * (12 - x) === Math.max(...Array.from({ length: 11 }, (_, i) => (i + 1) * (11 - i))));
  if (SOL_J3.length !== 1 || SOL_J3[0] !== 6) throw new Error('juego de la idea 3: un solo mejor ancho');
  function dibujoJ3(v) {
    const y = 12 - v.x;
    return fig({ escena: 'cerco', meta: 'Malla: P = 24 m', x: v.x, y, cuadricula: true, rotX: { t: `x = ${v.x} m`, papel: 'factor' }, rotY: `y = ${y} m`, rotS: `${v.x * y} m²` });
  }
  const D_AREA = 'Área de un rectángulo: S = x × y (ancho por largo).';
  const D_LETRAS3 = 'x: el ancho; y: el largo; P: la malla; S: el área.';
  const D_SUMA = 'Si dos partes suman un total fijo, su producto es mayor cuanto más se parecen.';
  function casoCuatro(r) {
    for (let i = 0; i < 400; i++) {
      const Pm = 2 * r.ent(10, 60), s = Pm / 2, x = Math.floor(s / 2), y = s - x;
      if (usado('suma-fija', `cuatro|${Pm}`)) continue;
      return { tipo: 'cuatro', P: Pm, s, x, y, S: x * y };
    }
    throw new Error('casoCuatro');
  }
  function casoPared(r) {
    for (let i = 0; i < 400; i++) {
      const Pm = 4 * r.ent(5, 25), x = Pm / 2, y = Pm / 4;
      if (usado('suma-fija', `pared|${Pm}`)) continue;
      return { tipo: 'pared', P: Pm, x, y, S: x * y };
    }
    throw new Error('casoPared');
  }
  function casoParcelas(r) {
    for (let i = 0; i < 400; i++) {
      const k = r.elegir([2, 3, 4]), base = { 2: 12, 3: 24, 4: 40 }[k], Pm = base * r.ent(1, 12);
      const x = Pm / 4, y = Pm / (2 * (k + 1));
      if (!entero(x) || !entero(y) || Pm < 24 || Pm > 160 || usado('suma-fija', `parcelas|${Pm}|${k}`)) continue;
      return { tipo: 'parcelas', k, P: Pm, x, y, S: x * y };
    }
    throw new Error('casoParcelas');
  }
  const enunCuatro = c => `Con ${c.P} m de malla se cerca un biohuerto rectangular, con lados de metros enteros. ¿Cuál es la mayor área que se puede encerrar?`;
  const enunPared = c => `Con ${c.P} m de malla se cerca un corral rectangular junto a una pared: la pared hace de un lado largo y no lleva malla. ¿Cuál es la mayor área que se puede encerrar?`;
  const enunParcelas = c => `Con ${c.P} m de malla se cerca un terreno rectangular y se lo parte en ${c.k} parcelas con ${c.k - 1 === 1 ? 'una malla paralela' : `${c.k - 1} mallas paralelas`} a dos de sus lados. ¿Cuál es la mayor área total que se puede encerrar?`;
  function opcionesCuatro(c) {
    return opcionesNum(c.S, [
      { id: 'decimal', valor: (c.s / 2) ** 2, error: 'RMP51', siFuera: `El cuadrado es la idea, pero sus lados medirían ${num(c.s / 2)} m, y deben ser enteros: van ${c.x} y ${c.y}.` },
      { id: 'largo', valor: 2 * (c.s - 2), error: 'RMP222', siFuera: 'Alargar mucho un lado deja el otro muy corto: el área baja. Conviene que los dos lados se parezcan.' },
      { id: 'entera', valor: Math.floor(c.P / 2) * Math.ceil(c.P / 2), error: 'RMP230', siFuera: `La malla rodea los cuatro lados: ancho y largo suman ${c.s} m, la mitad de ${c.P}, no ${c.P}.` },
    ], ' m²');
  }
  function opcionesPared(c) {
    return opcionesNum(c.S, [
      { id: 'cuadrado', valor: (c.P / 3) ** 2, error: 'RMP221', siFuera: `Un cuadrado de ${num(c.P / 3)} m usa toda la malla, pero no es el mayor: el frente y los dos costados juntos son las partes que deben ser iguales.` },
      { id: 'cuatro', valor: (c.P / 4) ** 2, error: 'RMP51', siFuera: `Ese cuadrado lleva malla en los cuatro lados. Aquí la pared ahorra un lado: la misma malla cerca más.` },
      { id: 'mitad', valor: (c.P / 2) ** 2, error: 'RMP230', siFuera: `Un frente de ${num(c.P / 2)} m está bien, pero los costados se llevan la otra mitad de la malla entre los dos: ${num(c.P / 4)} m cada uno.` },
    ], ' m²');
  }
  function opcionesParcelas(c) {
    const xs = c.P / (c.k + 3);
    return opcionesNum(c.S, [
      { id: 'sin', valor: (c.P / 4) ** 2, error: 'RMP51', siFuera: `Ese cuadrado olvida las mallas de adentro: también gastan malla y cambian lo que conviene.` },
      { id: 'unaMenos', valor: (c.P / 4) * (c.P / (2 * c.k)), error: 'RMP51', siFuera: `Repartir la malla en dos mitades está bien, pero de alto van ${c.k + 1} mallas: los dos costados y ${c.k - 1 === 1 ? 'la de adentro' : `las ${c.k - 1} de adentro`}.` },
      entero(xs) ? { id: 'cuadrado', valor: xs * xs, error: 'RMP221', siFuera: `Lados iguales no es lo mejor aquí: lo que debe ser igual es la malla que va en cada dirección, ${num(c.P / 2)} m y ${num(c.P / 2)} m.` } : null,
      { id: 'largo', valor: (c.P / 2) * c.y / 2, error: 'RMP222', siFuera: 'Hacer muy largo el terreno deja las parcelas angostas: la malla de cada dirección debe ser la mitad del total.' },
    ], ' m²');
  }
  const figCerco = (o, nota) => fig(Object.assign({ x: 3, y: 2, rotX: 'x = ?', rotY: 'y = ?', rotS: 'S = ?' }, o, { nota: nota || ESCALA }));
  const sumaFija = {
    id: 'suma-fija',
    titulo: 'Suma fija, producto mayor',
    pregunta: '¿Qué rectángulo encierra más con la misma malla?',
    temas: ['Área máxima con un perímetro fijo'],
    pieza: PZ,
    aprendizaje: 'Si dos partes suman un total fijo, su producto es mayor cuando son iguales; con pared, las partes son el frente y los costados.',
    actividad: 'Cambiar el ancho del biohuerto con la misma malla y mirar el área.',
    lee: {
      tarjetas: [
        { titulo: 'El biohuerto', texto: 'El colegio va a cercar un biohuerto rectangular con 24 m de malla. Toda la malla se usa: los cuatro lados juntos miden 24 m.',
          pieza: PZ, dibujo: fig({ escena: 'cerco', x: 7, y: 5 }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', X, ' es el ancho e y el largo, en metros. ', P, ' es el largo de la malla y ', S, ', el área que encierra, en m².'] },
        { titulo: 'Ancho más largo', texto: 'El borde del rectángulo tiene dos anchos y dos largos. Por eso, con 24 m de malla, un ancho y un largo suman 12 m, la mitad.' },
        { titulo: 'Qué mirar al jugar', texto: 'Cambia el ancho. El largo cambia solo, para que la malla alcance justo. Mira qué le pasa al área.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El biohuerto se cerca con 24 m de malla. Si cambias el ancho, el largo se ajusta para usar toda la malla.',
      mision: {
        texto: 'Encierra la mayor área posible con los 24 m de malla.',
        logrado: v => v.x === SOL_J3[0],
        bien: ['36 m², con 6 m por lado: los dos lados iguales.'],
      },
      voz: 'La malla no cambia; el área, sí.',
      leyenda: [
        { s: X, t: 'el ancho del biohuerto' },
        { s: 'y', t: 'el largo, que lo fija el ancho' },
        { s: S, t: 'el área encerrada' },
        { s: P, t: 'el largo de la malla' },
      ],
      controles: [{ id: 'x', etiqueta: 'Ancho x (m)', min: 1, max: 11, paso: 1, inicio: 1, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ3(v),
      lectura: v => [S, ` = ${v.x} × ${12 - v.x} = ${v.x * (12 - v.x)} m²`],
      minimo: 3,
    },
    predice: {
      pregunta: 'Con 24 m de malla se cerca un biohuerto rectangular junto a la pared del colegio: la pared hace de un lado largo y no lleva malla. ¿Cuál es la mayor área que se puede encerrar?',
      datos: ['La malla va en tres lados: el frente y los dos costados.'],
      voz: 'Ahora la pared ahorra un lado.',
      opciones: [
        { id: 'cuadrado', texto: '64 m²', error: 'RMP221', siFuera: 'Un cuadrado de 8 m usa justo los 24 m en tres lados, pero no es el mayor: con 10 m de frente y 7 m por costado ya se encierran 70 m².' },
        { id: 'c', texto: '72 m²', correcta: true },
        { id: 'cuatro', texto: '36 m²', error: 'RMP51', siFuera: 'Ese es el cuadrado de 6 m del juego, que lleva malla en los cuatro lados. Aquí la pared ahorra un lado.' },
      ],
      dibujo: figCerco({ escena: 'cerco', meta: 'Malla: 24 m en tres lados', pared: true, x: 3, y: 2, rotX: 'frente: ?', rotY: 'costado: ?' }),
      revelar: fig({ escena: 'cerco', meta: 'Malla: 24 m en tres lados', pared: true, x: 12, y: 6, cuadricula: true, rotX: 'x = 12 m', rotY: 'y = 6 m', rotS: { t: 'S = 72 m²', papel: 'seguro' } }),
      coincide: 'Coincide: 12 m de frente y 6 m por costado. El frente gasta 12 m y los dos costados, otros 12.',
      noCoincide: 'Revisemos: con la pared, lo que suma 24 es el frente más los dos costados.',
    },
    mira: {
      haz: ['Alarga el frente a 16 m', 'Reparte la malla en dos', 'Mide el huerto más grande'],
      pieza: PZ,
      datos: { escena: 'cerco', meta: 'Malla: 24 m en tres lados', pared: true, cuadricula: true, x: [8, 16, 12, 12], y: [8, 4, 6, 6],
        rotX: ['x = 8 m', 'x = 16 m', 'x = 12 m', 'x = 12 m'], rotY: ['y = 8 m', 'y = 4 m', 'y = 6 m', 'y = 6 m'],
        rotS: ['64 m²', '64 m²', '72 m²', { t: 'S = 72 m²', papel: 'seguro' }] },
      voz: '¿Qué partes suman 24?',
      pasos: [
        { estado: { corte: 0 }, texto: 'Con la pared, la malla cubre el frente x y los dos costados: x + 2y = 24. Para comparar: un cuadrado de 8 m usa toda la malla y encierra 64 m². ¿Será lo más?', ecuacion: [X, ' + 2y = 24'] },
        { estado: { corte: 1 }, texto: 'Con 16 m de frente quedan 4 m por costado, y el área es la misma del cuadrado: 64 m².', ecuacion: ['16 × 4 = 64'] },
        { estado: { corte: 2 }, texto: 'Las dos partes de la malla, el frente x y los costados 2y, suman 24. Su producto es el doble del área, y es mayor cuando las partes son iguales: 12 y 12.', ecuacion: [X, ' = 2y = 12'] },
        { estado: { corte: 3 }, texto: 'Entonces cada costado mide 6 m, y el área es mayor que la del cuadrado.', ecuacion: [S, ' = 12 × 6 = ', F('72'), ' m²'] },
      ],
    },
    regla: {
      texto: 'Si dos partes suman un total fijo, su producto es el mayor cuando las dos partes son iguales; con números enteros, cuando son lo más parecidas posible. En un cerco, las partes son la malla que va en cada dirección: sin pared, el ancho y el largo; con la pared, el frente x y los dos costados juntos, 2y.',
      ecuacion: [X, ' + 2y = 24  ⇒  ', X, ' = 2y = 12  ⇒  ', S, ' = ', F('72'), ' m²'],
      dibujo: fig({ escena: 'cerco', meta: 'Malla: P = 24 m en tres lados', pared: true, x: 12, y: 6, cuadricula: true, rotX: 'x = 12 m', rotY: 'y = 6 m', rotS: { t: 'S = 72 m²', papel: 'seguro' } }),
      condicion: 'toda la malla se usa y cada lado puede medir lo que haga falta; si un lado tiene un tope (el terreno es más angosto), se toma el valor permitido más cercano a la mitad.',
      voz: 'Partes iguales, producto mayor.',
    },
    // En el mundo (docs/teoria.md, 4k). Fichas técnicas de las encuestas que se publican en el Perú (p. ej. Ipsos Perú,
    // IEP, Datum): el margen de error se calcula «con p = q = 0,5», el caso de máxima varianza. Para un tamaño de muestra,
    // el margen depende de √(p · q / n), y p · q con p + q = 1 es mayor con p = q = 0,5. Usa la regla de la idea (suma fija,
    // producto mayor con partes iguales). Sin los números de la Predice (24, 72, 12, 6, 8).
    mundo: {
      hecho: 'Las encuestas calculan su margen con mitad y mitad',
      parrafos: [
        'Las fichas técnicas de las encuestas que se publican en el Perú dicen que su margen de error se calcula con p = q = 0,5. Ahí p es la parte que responde «sí» y q, la que no; siempre suman 1.',
        ['El error de una encuesta crece con el producto p · q, y con una suma fija ese producto es mayor cuando las partes son iguales:',
          { linea: ['0,5 × 0,5 = 0,25'] },
          'Como la encuestadora no sabe antes cuánto saldrá, calcula con el peor caso y su margen nunca queda corto.'],
      ],
      pregunta: {
        texto: 'Si en una encuesta respondieran «sí» el 40 % y «no» el 60 %, ¿cómo sería p · q frente a 0,25?',
        opciones: [
          { id: 'c', texto: 'Menor: 0,24', correcta: true },
          { id: 'igual', texto: 'Igual, porque p + q sigue siendo 1', error: 'RMP230', siFuera: 'Es cierto que la suma no cambia, pero el producto sí: con la misma suma, es mayor cuando las partes se parecen.' },
          { id: 'mayor', texto: 'Mayor, porque 0,6 es más que 0,5', error: 'RMP222', siFuera: 'Una parte crece, pero la otra se achica más de lo que conviene: 0,4 × 0,6 da menos que 0,5 × 0,5.' },
        ],
        porque: 'Con p + q = 1 fijo, el producto es mayor cuando p = q = 0,5. Con 0,4 y 0,6 da 0,4 × 0,6 = 0,24, un poco menos.',
      },
      fuente: 'Fichas técnicas de encuestas de opinión publicadas en el Perú (Ipsos Perú, IEP), que calculan el margen con p = q = 0,5.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoCuatro(r);
          return {
            enunciado: enunCuatro(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m` }),
            pasos: [
              { tipo: 'pide', texto: 'Piden S, la mayor área.' },
              { tipo: 'datos', texto: `La malla rodea los cuatro lados: 2x + 2y = ${c.P}, así que x + y = ${c.s}.` },
              { tipo: 'regla', texto: `x e y suman ${c.s} fijo: su producto es mayor cuando son iguales o, con enteros, lo más parecidos posible.` },
              { tipo: 'cuentas', texto: c.s % 2 ? `${c.s} es impar: los enteros más parecidos son ${c.x} y ${c.y}.` : `Los dos lados miden ${c.s} ÷ 2 = ${c.x} m.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] },
              { tipo: 'sentido', texto: `Compruebo con un vecino: ${c.x - 1} × ${c.y + 1} = ${(c.x - 1) * (c.y + 1)}, menos que ${c.S}.` },
            ],
            respuesta: [S, ' = ', F(`${c.S} m²`)],
          };
        }
        if (tipo === 1) {
          const c = casoPared(r);
          return {
            enunciado: enunPared(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m en tres lados`, pared: true }),
            pasos: [
              { tipo: 'pide', texto: 'Piden S, la mayor área.' },
              { tipo: 'datos', texto: `La malla va en el frente x y en los dos costados: x + 2y = ${c.P}.` },
              { tipo: 'regla', texto: `Las partes que suman ${c.P} son x y 2y; su producto, el doble del área, es mayor si son iguales.` },
              { tipo: 'cuentas', texto: `Cada parte es ${c.P} ÷ 2 = ${c.x}: x = ${c.x} m y cada costado, ${c.y} m.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] },
              { tipo: 'sentido', texto: `El cuadrado de ${num(c.P / 3)} m daría ${num((c.P / 3) ** 2)} m², menos: con pared, el mejor no es el cuadrado.` },
            ],
            respuesta: [S, ' = ', F(`${c.S} m²`)],
          };
        }
        const c = casoParcelas(r);
        return {
          enunciado: enunParcelas(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m`, divisiones: c.k - 1 }),
          pasos: [
            { tipo: 'pide', texto: 'Piden S, la mayor área total.' },
            { tipo: 'datos', texto: `Hay 2 lados de largo x y ${c.k + 1} mallas de alto y: 2x + ${c.k + 1}y = ${c.P}.` },
            { tipo: 'regla', texto: `Las partes son 2x y ${c.k + 1}y, y suman ${c.P}: el producto es mayor si cada una vale ${c.P / 2}.` },
            { tipo: 'cuentas', texto: `x = ${c.P / 2} ÷ 2 = ${c.x} m e y = ${c.P / 2} ÷ ${c.k + 1} = ${c.y} m.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] },
            { tipo: 'sentido', texto: `Compruebo la malla: 2 × ${c.x} + ${c.k + 1} × ${c.y} = ${c.P} m.` },
          ],
          respuesta: [S, ' = ', F(`${c.S} m²`)],
        };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca las dos partes que suman lo fijo.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoCuatro(r), opcionesCuatro);
          return { pregunta: enunCuatro(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m` }), opciones: ops,
            solucion: { texto: `x + y = ${c.s}: los lados enteros más parecidos son ${c.x} y ${c.y}.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoPared(r), opcionesPared);
          return { pregunta: enunPared(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m en tres lados`, pared: true }), opciones: ops,
            solucion: { texto: `x + 2y = ${c.P}: las partes x y 2y valen ${c.x} cada una.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] } };
        }
        const { c, ops } = conOpciones(() => casoParcelas(r), opcionesParcelas);
        return { pregunta: enunParcelas(c), datos: [D_LETRAS3, D_AREA, D_SUMA], dibujo: figCerco({ escena: 'cerco', meta: `Malla: ${c.P} m`, divisiones: c.k - 1 }), opciones: ops,
          solucion: { texto: `2x + ${c.k + 1}y = ${c.P}: cada parte vale ${c.P / 2}.`, ecuacion: [S, ` = ${c.x} × ${c.y} = `, F(c.S), ' m²'] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Suma fija, producto mayor» ----------
  // Comprobados al cargar y aparte en scratchpad e11/rm/ejemplos.py: 1 → 100 · 2 → 81 · 3 → 56 · 4 → 162 · 5 → 15 ·
  // 6 → 150 · 7 → 96 · 8 → 156 · 9 → 100 · 10 → 72 · 11 → 108 (E) · 12 → 450 (C) · 13 → 156 (B) · 14 → 144 (D) · 15 → 480 (A).
  const mejorProd = (total, f) => { let m = -1; for (let x = 0; x <= total; x++) m = Math.max(m, f(x)); return m; };
  if (mejorProd(20, x => x * (20 - x)) !== 100 || mejorProd(18, x => x * (18 - x)) !== 81 || mejorProd(15, x => x * (15 - x)) !== 56
    || mejorProd(36, x => (36 - x) % 2 ? -1 : x * (36 - x) / 2) !== 162 || mejorProd(30, x => (60 - 2 * x) % 3 ? -1 : x * (60 - 2 * x) / 3) !== 150
    || mejorProd(8, x => x * (20 - x)) !== 96 || mejorProd(25, x => x * (25 - x)) !== 156 || mejorProd(20, x => x * (20 - x)) !== 100
    || mejorProd(24, x => (48 - 2 * x) % 4 ? -1 : x * (48 - 2 * x) / 4) !== 72 || mejorProd(36, x => (36 - x) % 3 ? -1 : x * (36 - x) / 3) !== 108
    || mejorProd(30, x => (1200 - 40 * x) % 20 ? -1 : x * (1200 - 40 * x) / 20) !== 450 || mejorProd(48, x => (48 - x) % 4 ? -1 : x * (48 - x) / 4) !== 144
    || mejorProd(31, x => 2 * x * (31 - x)) !== 480) throw new Error('ejemplos de la idea 3');
  const EJEMPLOS_SUM = [
    ejemplo({ nivel: 1, titulo: 'Un corral de 40 m', caso: 'cuatro|40',
      enunciado: 'Con 40 m de malla se cerca un corral rectangular. ¿Cuál es la mayor área que puede encerrar?',
      datos: [D_LETRAS3, D_AREA, D_SUMA], figura: figCerco({ escena: 'cerco', meta: 'Malla: 40 m' }),
      solucion: [{ texto: 'Ancho y largo suman 20 m, la mitad de la malla; el producto es mayor con 10 y 10.', ecuacion: [S, ' = 10 × 10 = ', F('100'), ' m²'] }],
      respuesta: [S, ' = ', F('100 m²')] }),
    ejemplo({ nivel: 1, titulo: 'Dos números que suman 18', caso: 'suma|18',
      enunciado: 'Dos números positivos suman 18. ¿Cuál es el mayor valor que puede tener su producto?',
      datos: [D_SUMA],
      solucion: [{ texto: 'Las dos partes suman 18 fijo: el producto es mayor con las partes iguales, 9 y 9.', ecuacion: ['9 × 9 = ', F('81')] }],
      respuesta: [F('81')] }),
    ejemplo({ nivel: 1, titulo: 'Lados enteros con 30 m', caso: 'cuatro|30',
      enunciado: 'Con 30 m de malla se cerca un rectángulo con lados de metros enteros. ¿Cuál es la mayor área?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      solucion: [{ texto: 'Ancho y largo suman 15, que es impar: los enteros más parecidos son 7 y 8.', ecuacion: [S, ' = 7 × 8 = ', F('56'), ' m²'] }],
      respuesta: [S, ' = ', F('56 m²')] }),
    ejemplo({ nivel: 1, titulo: 'Junto al muro', caso: 'pared|36',
      enunciado: 'Con 36 m de malla se cerca un corral junto a un muro, que hace de un lado largo y no lleva malla. ¿Cuál es la mayor área?',
      datos: [D_LETRAS3, D_AREA, D_SUMA], figura: figCerco({ escena: 'cerco', meta: 'Malla: 36 m en tres lados', pared: true }),
      solucion: [{ texto: 'El frente x y los dos costados, 2y, suman 36: cada parte vale 18. El frente mide 18 m y cada costado, 9 m.', ecuacion: [S, ' = 18 × 9 = ', F('162'), ' m²'] }],
      respuesta: [S, ' = ', F('162 m²')] }),
    ejemplo({ nivel: 1, titulo: 'El lado del mejor corral', caso: 'lado|60',
      enunciado: 'Con 60 m de malla se arma el corral rectangular de mayor área. ¿Cuánto mide cada lado?',
      datos: [D_LETRAS3, D_SUMA],
      solucion: [{ texto: 'Ancho y largo suman 30 y deben ser iguales.', ecuacion: ['30 ÷ 2 = ', F('15')] }],
      respuesta: [F('15 m por lado')] }),
    ejemplo({ nivel: 2, titulo: 'Dos parcelas iguales', caso: 'parcelas|60|2',
      enunciado: 'Con 60 m de malla se cerca un terreno rectangular y se lo parte en dos con una malla paralela a dos lados. ¿Cuál es la mayor área total?',
      datos: [D_LETRAS3, D_AREA, D_SUMA], figura: figCerco({ escena: 'cerco', meta: 'Malla: 60 m', divisiones: 1 }),
      solucion: [{ texto: 'Van 2 lados de largo x y 3 mallas de alto y: 2x + 3y = 60. Las partes 2x y 3y valen 30 cada una.', ecuacion: [X, ' = 15,  y = 10'] },
        { texto: 'El área total es la del rectángulo grande.', ecuacion: [S, ' = 15 × 10 = ', F('150'), ' m²'] }],
      respuesta: [S, ' = ', F('150 m²')] }),
    ejemplo({ nivel: 2, titulo: 'Un lado con tope', caso: 'tope|40|8',
      enunciado: 'Con 40 m de malla se cerca un rectángulo, pero el terreno solo deja un ancho de 8 m como máximo. ¿Cuál es la mayor área?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      solucion: [{ texto: 'Ancho y largo suman 20. Lo mejor sería 10 y 10, pero el ancho no pasa de 8: se toma el permitido más cercano a 10.', ecuacion: [X, ' = 8,  y = 12'] },
        { texto: 'Con 7 de ancho saldría 7 × 13 = 91, menos.', ecuacion: [S, ' = 8 × 12 = ', F('96'), ' m²'] }],
      respuesta: [S, ' = ', F('96 m²')] }),
    ejemplo({ nivel: 2, titulo: 'Uno, múltiplo de 5', caso: 'suma5|25',
      enunciado: 'Dos números enteros positivos suman 25, y uno de ellos tiene que ser múltiplo de 5. ¿Cuál es el mayor producto que pueden dar?',
      datos: [D_SUMA, 'Múltiplos de 5: 5, 10, 15, 20…'],
      solucion: [{ texto: 'Lo mejor serían dos mitades de 12,5. El múltiplo de 5 más cercano a 12,5 es 10 o 15, y el otro número completa 25.', ecuacion: ['10 × 15 = ', F('150')] },
        { texto: 'Con 5 y 20 da 100, menos. Y 12 por 13 no vale: ninguno de los dos es múltiplo de 5.' }],
      respuesta: [F('150')] }),
    ejemplo({ nivel: 2, titulo: 'En una esquina', caso: 'esquina|20',
      enunciado: 'Un corral rectangular va en la esquina de dos muros, que hacen de dos lados. Los otros dos llevan 20 m de malla. ¿Cuál es la mayor área?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      solucion: [{ texto: 'La malla va en un ancho y un largo: x + y = 20.', ecuacion: [X, ' + y = 20'] },
        { texto: 'Las partes iguales dan 10 y 10.', ecuacion: [S, ' = 10 × 10 = ', F('100'), ' m²'] }],
      respuesta: [S, ' = ', F('100 m²')] }),
    ejemplo({ nivel: 2, titulo: 'Tres corrales en fila', caso: 'parcelas|48|3',
      enunciado: 'Con 48 m de malla se cercan tres corrales iguales, uno al lado del otro, que comparten sus mallas. ¿Cuál es la mayor área total?',
      datos: [D_LETRAS3, D_AREA, D_SUMA], figura: figCerco({ escena: 'cerco', meta: 'Malla: 48 m', divisiones: 2 }),
      solucion: [{ texto: 'Van 2 lados largos x y 4 mallas de alto y: 2x + 4y = 48. Cada parte vale 24.', ecuacion: [X, ' = 12,  y = 6'] },
        { texto: 'El área total es la del rectángulo grande.', ecuacion: [S, ' = 12 × 6 = ', F('72'), ' m²'] }],
      respuesta: [S, ' = ', F('72 m²')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: E, C, B, D, A.
    ejemplo({ nivel: 3, titulo: 'Pared y una división', caso: 'paredDiv|36', letra: 'E',
      enunciado: 'Con 36 m de malla se cerca un terreno junto a una pared (un lado largo, sin malla) y se lo parte en dos con una malla paralela a los costados. ¿Cuál es la mayor área total?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      alternativas: ['81 m²', '162 m²', '96 m²', '216 m²', '108 m²'], correcta: '108 m²',
      solucion: [{ texto: 'Van el frente x y tres mallas de alto y: x + 3y = 36. Las partes x y 3y valen 18 cada una.', ecuacion: [X, ' = 18,  y = 6'] },
        { texto: 'El área total es la del rectángulo grande.', ecuacion: [S, ' = 18 × 6 = ', F('108'), ' m²'] }],
      explica: '81 m² usa el cuadrado de 9 m; 162 m² olvida la malla de la división; 96 m² (12 por 8) no reparte la malla en dos partes iguales; 216 m² pone 12 m de alto, y la malla no alcanza.',
      respuesta: [{ negrita: 'E' }, ', ', S, ' = ', F('108 m²')] }),
    ejemplo({ nivel: 3, titulo: 'Adobe y malla', caso: 'costos|1200', letra: 'C',
      enunciado: 'Un terreno rectangular lleva muro de adobe en el frente y el fondo, a S/ 20 el metro, y malla en los dos costados, a S/ 10 el metro. Con S/ 1200, ¿cuál es la mayor área?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      alternativas: ['400 m²', '900 m²', '450 m²', '300 m²', '600 m²'], correcta: '450 m²',
      solucion: [{ texto: 'Con frente x y costado y, se gasta 40x en adobe y 20y en malla: 40x + 20y = 1200. Las partes valen 600 cada una.', ecuacion: [X, ' = 15,  y = 30'] },
        { texto: 'El área es el ancho por el largo.', ecuacion: [S, ' = 15 × 30 = ', F('450'), ' m²'] }],
      explica: '400 m² usa el cuadrado de 20 m; 900 m² olvida que se paga el frente y el fondo; 300 m² no usa todo el dinero y 600 m² necesita más de S/ 1200.',
      respuesta: [{ negrita: 'C' }, ', ', S, ' = ', F('450 m²')] }),
    ejemplo({ nivel: 3, titulo: 'Lados enteros con 50 m', caso: 'cuatro|50', letra: 'B',
      enunciado: 'Con 50 m de malla se cerca un biohuerto rectangular de lados enteros. ¿Cuál es la mayor área que se puede encerrar?',
      datos: [D_LETRAS3, D_AREA, D_SUMA],
      alternativas: ['156,25 m²', '156 m²', '625 m²', '144 m²', '150 m²'], correcta: '156 m²',
      solucion: [{ texto: 'Ancho y largo suman 25; el cuadrado tendría 12,5 m de lado, que no es entero.', ecuacion: [X, ' + y = 25'] },
        { texto: 'Los enteros más parecidos son 12 y 13.', ecuacion: [S, ' = 12 × 13 = ', F('156'), ' m²'] }],
      explica: '156,25 m² usa lados de 12,5 m, que no son enteros; 625 m² toma 25 m por lado; 144 m² (12 por 12) no usa toda la malla; 150 m² (10 por 15) no es el más parejo.',
      respuesta: [{ negrita: 'B' }, ', ', S, ' = ', F('156 m²')] }),
    ejemplo({ nivel: 3, titulo: 'Tres parcelas junto a la pared', caso: 'paredDiv3|48', letra: 'D',
      enunciado: 'Con 48 m de malla se cerca un terreno junto a una pared (un lado largo, sin malla) y se lo parte en tres parcelas con mallas paralelas a los costados. ¿Cuál es la mayor área total?',
      datos: [D_LETRAS3, D_AREA, D_SUMA], figura: figCerco({ escena: 'cerco', meta: 'Malla: 48 m', pared: true, divisiones: 2 }),
      alternativas: ['128 m²', '108 m²', '192 m²', '144 m²', '288 m²'], correcta: '144 m²',
      solucion: [{ texto: 'Van el frente x y cuatro mallas de alto y: x + 4y = 48. Cada parte vale 24.', ecuacion: [X, ' = 24,  y = 6'] },
        { texto: 'El área total es la del rectángulo grande.', ecuacion: [S, ' = 24 × 6 = ', F('144'), ' m²'] }],
      explica: '128 m² (16 por 8) y 108 m² (12 por 9) no reparten la malla en dos partes iguales; 192 m² pone una sola malla adentro; 288 m² olvida las dos mallas de adentro.',
      respuesta: [{ negrita: 'D' }, ', ', S, ' = ', F('144 m²')] }),
    ejemplo({ nivel: 3, titulo: 'Uno por el doble del otro', caso: 'dobleProd|31', letra: 'A',
      enunciado: 'Dos números enteros positivos suman 31. ¿Cuál es el mayor valor que puede tomar el producto de uno de ellos por el doble del otro?',
      datos: [D_SUMA],
      alternativas: ['480', '480,5', '465', '240', '512'], correcta: '480',
      solucion: [{ texto: 'El producto que se pide es el doble del producto de los dos números, que suman 31.', ecuacion: ['2 × 15 × 16 = ', F('480')] },
        { texto: 'Los enteros más parecidos son 15 y 16.' }],
      explica: '480,5 usa 15,5 y 15,5, que no son enteros; 465 multiplica 15 por 31; 240 olvida el doble; 512 no sale de dos enteros que sumen 31.',
      respuesta: [{ negrita: 'A' }, ', ', F('480')] }),
  ];
  sumaFija.ejemplos = EJEMPLOS_SUM;
  juntar('suma-fija', EJEMPLOS_SUM, ['cuatro|24', 'pared|24']);

  // ====================================================================================================================
  // ---------- Idea 4: el precio que más recauda ----------
  // Objeto de la primera pantalla: la boletería de la función de títeres (rm-optimo, escena «ventas»): el precio por las
  // personas es un rectángulo y su área, lo recaudado. Cambia: la rebaja. · Permanece: S/ 10 y 120 personas al inicio, 20
  // más por sol. · Progresa: el rectángulo, más ancho y más bajo. · Se reserva: el precio que sube y los dos ceros con su
  // punto medio (Predice y Mira). · Debe verse: lo recaudado sube, llega arriba y baja; dos rebajas a igual distancia del
  // mejor recaudan lo mismo.
  const J4 = { p: 10, q: 120, k: 20 };
  const recJ4 = x => (J4.p - x) * (J4.q + J4.k * x);
  const SOL_J4 = Array.from({ length: 10 }, (_, x) => x).filter(x => recJ4(x) === Math.max(...Array.from({ length: 10 }, (_, z) => recJ4(z))));
  if (SOL_J4.length !== 1 || SOL_J4[0] !== 2) throw new Error('juego de la idea 4: un solo mejor precio');
  function dibujoJ4(v) {
    const p = J4.p - v.x, q = J4.q + J4.k * v.x;
    return fig({ escena: 'ventas', meta: 'Cada S/ 1 menos: 20 personas más', precio: { t: `S/ ${p}`, papel: 'dato' }, p, q, pMax: 10, qMax: 300,
      rotP: `p = S/ ${p}`, rotQ: `q = ${q} personas`, rotR: `R = ${p * q}`, fantasmas: v.x ? [{ p: J4.p, q: J4.q }] : [] });
  }
  const D_REC = 'Recaudación: R = p × q (precio de uno por cuántos se venden).';
  const D_LETRAS4 = 'p: el precio; q: cuántos se venden; x: los soles que cambia el precio.';
  const D_MEDIO = 'Punto medio entre dos números: su suma ÷ 2.';
  const CTX4 = [{ que: 'entradas a una función', uno: 'entrada', unos: 'entradas', p: [10, 30] }, { que: 'polos de la promoción', uno: 'polo', unos: 'polos', p: [20, 45] },
    { que: 'menús de una pensión', uno: 'menú', unos: 'menús', p: [8, 15] }, { que: 'pasajes de un bus de turismo', uno: 'pasaje', unos: 'pasajes', p: [20, 60] }];
  // Rebaja: R = (p0 − x)(q0 + k·x), con ceros en x = p0 y x = −q0/k; el mejor x es el punto medio, m.
  function casoRebaja(r, pide) {
    for (let i = 0; i < 600; i++) {
      const ctx = r.elegir(CTX4), p0 = r.ent(ctx.p[0], ctx.p[1]), k = r.elegir([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), m = r.ent(1, Math.floor(p0 / 3));
      const q0 = k * (p0 - 2 * m);
      if (q0 < 30 || q0 > 500 || usado('precio-que-mas-recauda', `rebaja|${p0}|${q0}|${k}`)) continue;
      const p = p0 - m, q = q0 + k * m;
      if (p < ctx.p[0] * 0.6) continue;
      return { tipo: 'rebaja', pide, ctx, p0, q0, k, m, p, q, R: p * q, cero2: -q0 / k };
    }
    throw new Error('casoRebaja');
  }
  // Subida: R = (p0 + x)(q0 − k·x), con ceros en x = −p0 y x = q0/k.
  function casoSubida(r) {
    for (let i = 0; i < 600; i++) {
      const ctx = r.elegir(CTX4), p0 = r.ent(ctx.p[0], Math.round((ctx.p[0] + ctx.p[1]) / 2)), k = r.elegir([2, 3, 4, 5, 6, 8, 10]), m = r.ent(1, Math.max(1, Math.floor(p0 / 2)));
      const q0 = k * (2 * m + p0);
      if (q0 < 30 || q0 > 500 || p0 + m > ctx.p[1] || usado('precio-que-mas-recauda', `subida|${p0}|${q0}|${k}`)) continue;
      return { tipo: 'subida', ctx, p0, q0, k, m, p: p0 + m, q: q0 - k * m, R: (p0 + m) * (q0 - k * m), cero2: q0 / k };
    }
    throw new Error('casoSubida');
  }
  const enunRebaja = c => `A S/ ${c.p0} cada ${c.ctx.uno} se venden ${c.q0} ${c.ctx.unos}, y por cada S/ 1 que baja el precio se venden ${c.k} más. ¿${c.pide === 'R' ? 'Cuál es la mayor recaudación posible' : `Qué precio da la mayor recaudación`}?`;
  const enunSubida = c => `A S/ ${c.p0} cada ${c.ctx.uno} se venden ${c.q0} ${c.ctx.unos}, y por cada S/ 1 que sube el precio se venden ${c.k} menos. ¿Qué precio da la mayor recaudación?`;
  function opcionesRebaja(c) {
    if (c.pide === 'R') return opcionesNum(c.R, [
      { id: 'ahora', valor: c.p0 * c.q0, error: 'RMP2', siFuera: `S/ ${c.p0 * c.q0} es lo que se junta sin bajar el precio. Bajarlo un poco trae más compradores y junta más.` },
      { id: 'xprecio', valor: c.m * c.q, error: 'RMP223', siFuera: `La rebaja de S/ ${c.m} es la buena, pero el precio es S/ ${c.p}, no S/ ${c.m}: se multiplica el precio por los ${c.q} que compran.` },
      { id: 'sinMas', valor: c.p * c.q0, error: 'RMP51', siFuera: `El precio de S/ ${c.p} está bien, pero con la rebaja compran ${c.q}, no ${c.q0}.` },
    ], '', 4, 'S/ ');
    return opcionesNum(c.p, [
      { id: 'rebaja', valor: c.m, error: 'RMP223', siFuera: `Bajar S/ ${c.m} es lo que más recauda, pero piden el precio: S/ ${c.p0} menos ${c.m}.` },
      { id: 'mitad', valor: c.p0 / 2, error: 'RMP225', siFuera: `S/ ${num(c.p0 / 2)} queda en medio de S/ 0 y el precio de ahora, pero el otro cero está más arriba: a S/ ${num(c.p0 - c.cero2)} ya nadie compraría.` },
      { id: 'ahora', valor: c.p0, error: 'RMP2', siFuera: `Al precio de ahora se junta S/ ${c.p0 * c.q0}; con S/ ${c.p} se junta S/ ${c.R}, más.` },
    ], '', 4, 'S/ ');
  }
  function opcionesSubida(c) {
    return opcionesNum(c.p, [
      { id: 'subida', valor: c.m, error: 'RMP223', siFuera: `Subir S/ ${c.m} es lo que más recauda, pero piden el precio: S/ ${c.p0} más ${c.m}.` },
      { id: 'vende', valor: c.p0, error: 'RMP224', siFuera: `A S/ ${c.p0} se venden más ${c.ctx.unos} que a cualquier precio mayor, pero se cobra menos por cada uno: subir un poco junta más.` },
      { id: 'cero', valor: c.p0 + c.cero2, error: 'RMP225', siFuera: `A S/ ${num(c.p0 + c.cero2)} ya no se vende ningún ${c.ctx.uno}: se recauda S/ 0.` },
    ], '', 4, 'S/ ');
  }
  const figVentas = (c, pide) => fig({ escena: 'ventas', meta: `Cada S/ 1 ${c.tipo === 'subida' ? 'más' : 'menos'}: ${c.k} ${c.ctx.unos} ${c.tipo === 'subida' ? 'menos' : 'más'}`, puesto: c.ctx.uno === 'menú' ? 'Pensión' : 'Boletería',
    precio: { t: `S/ ${c.p0}`, papel: 'dato' }, p: c.p0, q: c.q0, pMax: c.p0 * 1.3, qMax: c.q0 * 2, rotP: `S/ ${c.p0}`, rotQ: `${c.q0} ${c.ctx.unos}`, rotR: pide ? 'R = ?' : `R = ${c.p0 * c.q0}`, nota: '¿Qué precio recauda más?' });
  const precio = {
    id: 'precio-que-mas-recauda',
    titulo: 'El precio que más recauda',
    pregunta: '¿Por qué el precio más alto no recauda más?',
    temas: ['Precios máximos y mínimos'],
    pieza: PZ,
    aprendizaje: 'La recaudación es precio por cantidad y vale cero en dos cambios de precio; el mayor está en el punto medio de esos dos.',
    actividad: 'Bajar el precio de las entradas de sol en sol y mirar lo recaudado.',
    lee: {
      tarjetas: [
        { titulo: 'La función de títeres', texto: 'El colegio vende entradas para una función de títeres. A S/ 10 la entrada vienen 120 personas, y por cada sol que baja el precio llegan 20 personas más.',
          pieza: PZ, dibujo: fig({ escena: 'ventas', precio: { t: 'S/ 10', papel: 'dato' }, p: 10, q: 120, pMax: 10, qMax: 300, rotP: 'S/ 10', rotQ: '120 personas' }) },
        { titulo: 'Lo que se junta', texto: 'Lo recaudado es el precio de una entrada por las personas que pagan. En el dibujo es el área del rectángulo: el alto es el precio y el ancho, las personas.' },
        { titulo: 'Las letras', texto: ['En esta idea, ', PR, ' es el precio, q las personas que compran, ', R, ' lo que se recauda y ', X, ' los soles que cambia el precio.'] },
        { titulo: 'Qué mirar al jugar', texto: 'Baja el precio de sol en sol. El rectángulo se hace más ancho y más bajo: mira si su área crece o se achica.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'A S/ 10 vienen 120 personas, y cada sol de rebaja trae 20 más. Baja el precio y mira cuánto se junta.',
      mision: {
        texto: 'Pon el precio que más recauda.',
        logrado: v => v.x === SOL_J4[0],
        bien: ['S/ 8 junta S/ 1280. A S/ 9 y a S/ 7 se junta lo mismo.'],
      },
      voz: 'Más barato trae gente, pero cobra menos.',
      leyenda: [
        { s: PR, t: 'el precio de una entrada' },
        { s: 'q', t: 'las personas que compran' },
        { s: R, t: 'lo recaudado: el área del rectángulo' },
        { s: X, t: 'los soles de rebaja' },
      ],
      controles: [{ id: 'x', etiqueta: 'Rebaja x (S/)', min: 0, max: 9, paso: 1, inicio: 0, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ4(v),
      lectura: v => { const p = J4.p - v.x, q = J4.q + J4.k * v.x; return [R, ` = ${p} × ${q} = S/ ${p * q}`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'En una pensión, a S/ 8 el menú se venden 80 menús al día, y por cada S/ 1 que sube el precio se venden 4 menos. ¿Qué precio da la mayor recaudación?',
      datos: ['A S/ 9 se venden 76 menús y a S/ 10, 72.'],
      voz: 'Subir el precio cobra más y vende menos.',
      opciones: [
        { id: 'subida', texto: 'S/ 6', error: 'RMP223', siFuera: 'Subir 6 soles es lo que más recauda, pero piden el precio del menú: S/ 8 más esos 6.' },
        { id: 'vende', texto: 'S/ 8', error: 'RMP224', siFuera: 'A S/ 8 se venden más menús que a cualquier precio mayor, pero se cobra menos por cada uno: a S/ 10 ya se junta S/ 720, más que S/ 640.' },
        { id: 'c', texto: 'S/ 14', correcta: true },
        { id: 'cero', texto: 'S/ 28', error: 'RMP225', siFuera: 'El precio puede subir, pero no tanto: a S/ 28 se venden 80 − 4 × 20 = 0 menús y no se junta nada.' },
      ],
      dibujo: fig({ escena: 'ventas', meta: 'Cada S/ 1 más: 4 menús menos', puesto: 'Pensión', precio: { t: 'S/ 8', papel: 'dato' }, p: 8, q: 80, pMax: 20, qMax: 100, rotP: 'S/ 8', rotQ: '80 menús', rotR: 'R = ?' }),
      revelar: fig({ escena: 'ventas', meta: 'Cada S/ 1 más: 4 menús menos', puesto: 'Pensión', precio: { t: 'S/ 14', papel: 'seguro' }, p: 14, q: 56, pMax: 20, qMax: 100, rotP: 'S/ 14', rotQ: '56 menús', rotR: { t: 'R = 784', papel: 'seguro' }, papelR: 'seguro', fantasmas: [{ p: 8, q: 80 }] }),
      coincide: 'Coincide: a S/ 14 se venden 56 menús y se juntan S/ 784. A S/ 13 y a S/ 15 se junta menos, S/ 780.',
      noCoincide: 'Revisemos: subir el precio cobra más por menú, pero vende menos menús.',
    },
    mira: {
      haz: ['Busca dónde no queda nada', 'Ve al medio', 'Pon el precio'],
      pieza: PZ,
      datos: { escena: 'ventas', meta: 'Cada S/ 1 más: 4 menús menos', puesto: 'Pensión', pMax: 20, qMax: 100, p: [8, 8, 13, 14], q: [80, 80, 60, 56],
        precio: [{ t: 'S/ 8', papel: 'dato' }, { t: 'S/ 8', papel: 'dato' }, { t: 'S/ 13', papel: 'dato' }, { t: 'S/ 14', papel: 'seguro' }],
        rotP: ['S/ 8', 'S/ 8', 'S/ 13', 'S/ 14'], rotQ: ['80 menús', '80 menús', '60 menús', '56 menús'],
        rotR: ['R = 640', 'R = 640', 'R = 780', { t: 'R = 784', papel: 'seguro' }], papelR: [null, null, null, 'seguro'],
        fantasmas: [[], [], [{ p: 15, q: 52 }], [{ p: 13, q: 60 }, { p: 15, q: 52 }]] },
      voz: 'Busca los dos valores de x con los que R vale 0.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Si el precio sube x soles, el menú cuesta 8 + x y se venden 80 − 4x menús.', ecuacion: [R, ' = (8 + ', X, ')(80 − 4', X, ')'] },
        { estado: { corte: 1 }, texto: 'R vale 0 en dos casos: si el precio llegara a 0 (x = −8) o si ya nadie compra (x = 20, a S/ 28).', ecuacion: ['80 − 4 × 20 = 0'] },
        { estado: { corte: 2 }, texto: 'Entre esos dos, R es simétrica: sube y baja de la misma forma, y subir 5 o subir 7 juntan lo mismo, S/ 780. El mayor está en el punto medio.', ecuacion: [X, ' = (−8 + 20) ÷ 2 = 6'] },
        { estado: { corte: 3 }, texto: 'Piden el precio, no la subida: 8 + 6 = 14 soles, y se venden 56 menús.', ecuacion: [PR, ' = 8 + 6 = ', F('S/ 14')] },
      ],
    },
    regla: {
      texto: 'La recaudación es precio por cantidad. Si cada sol de cambio mueve la cantidad siempre lo mismo, R vale 0 en dos valores de x: cuando el precio llega a 0 y cuando nadie compra. Entre ellos R es simétrica, y el mayor está en su punto medio. Se responde lo que piden: el precio o R, no x.',
      ecuacion: [X, ' = 6  ⇒  ', PR, ' = 8 + 6 = ', F('S/\u00a014')],
      dibujo: fig({ escena: 'ventas', meta: 'R = (8 + x)(80 − 4x)', puesto: 'Pensión', precio: { t: 'S/ 14', papel: 'seguro' }, p: 14, q: 56, pMax: 20, qMax: 100, rotP: 'S/ 14', rotQ: '56 menús', rotR: { t: 'R = 784', papel: 'seguro' }, papelR: 'seguro', fantasmas: [{ p: 8, q: 80 }] }),
      condicion: 'cada sol de cambio suma o resta siempre los mismos compradores; si el precio solo puede cambiar de sol en sol y el punto medio no es entero, se comparan los dos enteros vecinos.',
      voz: 'Dos ceros y su punto medio.',
    },
    // En el mundo (docs/teoria.md, 4k). Greenshields, B. D. (1935), «A study of traffic capacity», Proceedings of the
    // Highway Research Board 14: la rapidez baja en línea recta con la densidad (autos por km) y el flujo es densidad por
    // rapidez; el mayor flujo está a la mitad de la densidad de atasco. Es un modelo, no una medición de una pista: el texto
    // lo dice. Usa la regla de la idea (dos ceros y su punto medio). Sin los números de la Predice (8, 80, 4, 14).
    mundo: {
      hecho: 'Una pista lleva más autos a medio llenar',
      parrafos: [
        'En 1935, el ingeniero Bruce Greenshields fotografió el tránsito de una carretera y propuso un modelo sencillo. Mientras más autos hay en cada kilómetro, más despacio van, y la rapidez baja en línea recta hasta cero cuando la pista se atasca.',
        ['Los autos que pasan por hora son los autos por kilómetro multiplicados por su rapidez:',
          { linea: ['autos por hora = (autos por km) × (rapidez)'] },
          'Con la pista vacía no pasa nadie y atascada tampoco. Por eso el tránsito empieza a trabarse antes de que la pista esté llena.'],
      ],
      pregunta: {
        texto: 'En ese modelo, un carril se atasca con 120 autos por kilómetro. ¿Con cuántos autos por kilómetro pasa el mayor número de autos por hora?',
        opciones: [
          { id: 'c', texto: '60 autos por km', correcta: true },
          { id: 'lleno', texto: '120 autos por km', error: 'RMP225', siFuera: 'Más autos en la pista parece más paso, pero con 120 la rapidez es 0: no pasa ninguno.' },
          { id: 'vacio', texto: 'Muy pocos, para que vayan rápido', error: 'RMP224', siFuera: 'Con pocos autos cada uno va rápido, pero son pocos los que pasan: la rapidez sola no basta.' },
        ],
        porque: 'Los autos por hora valen 0 con 0 autos y con 120 por km. El mayor está en el punto medio: 60 autos por km, que van a la mitad de la rapidez libre.',
      },
      fuente: 'Greenshields, B. D. (1935), «A study of traffic capacity», Proceedings of the Highway Research Board 14.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        const c = tipo === 1 ? casoSubida(r) : casoRebaja(r, tipo === 2 ? 'R' : 'p');
        const sube = c.tipo === 'subida', z1 = sube ? -c.p0 : c.p0, z2 = c.cero2;
        return {
          enunciado: sube ? enunSubida(c) : enunRebaja(c), datos: [D_REC, D_LETRAS4, D_MEDIO], dibujo: figVentas(c, true),
          pasos: [
            { tipo: 'pide', texto: c.pide === 'R' ? 'Piden R, la mayor recaudación.' : 'Piden el precio p que da la mayor recaudación.' },
            { tipo: 'datos', texto: sube ? `Si sube x soles: precio ${c.p0} + x y se venden ${c.q0} − ${c.k}x.` : `Si baja x soles: precio ${c.p0} − x y se venden ${c.q0} + ${c.k}x.` },
            { tipo: 'regla', texto: `R vale 0 cuando el precio llega a 0 y cuando nadie compra: x = ${num(z1)} y x = ${num(z2)}. El mayor está en el punto medio.` },
            { tipo: 'cuentas', texto: 'Saco el punto medio y armo el precio.', ecuacion: [X, ` = (${num(Math.min(z1, z2))} + ${num(Math.max(z1, z2))}) ÷ 2 = ${c.m}  ⇒  `, PR, ` = ${c.p}`] },
            { tipo: 'sentido', texto: c.pide === 'R' ? `A S/ ${c.p} se venden ${c.q}: R = ${c.p} × ${c.q} = ${c.R} soles.` : `Compruebo con los vecinos: a S/ ${c.p - 1} y a S/ ${c.p + 1} se junta menos que S/ ${c.R}.` },
          ],
          respuesta: c.pide === 'R' ? [R, ' = ', F(`S/ ${c.R}`)] : [PR, ' = ', F(`S/ ${c.p}`)],
        };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Busca los dos ceros y su punto medio.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoSubida(r), opcionesSubida);
          return { pregunta: enunSubida(c), datos: [D_REC, D_LETRAS4, D_MEDIO], dibujo: figVentas(c, true), opciones: ops,
            solucion: { texto: `R vale 0 en x = −${c.p0} y en x = ${num(c.cero2)}; el punto medio es ${c.m}.`, ecuacion: [PR, ` = ${c.p0} + ${c.m} = `, F(`S/ ${c.p}`)] } };
        }
        const { c, ops } = conOpciones(() => casoRebaja(r, tipo === 2 ? 'R' : 'p'), opcionesRebaja);
        return { pregunta: enunRebaja(c), datos: [D_REC, D_LETRAS4, D_MEDIO], dibujo: figVentas(c, true), opciones: ops,
          solucion: { texto: `R vale 0 en x = ${c.p0} y en x = ${num(c.cero2)}; el punto medio es ${c.m}: S/ ${c.p} y ${c.q} ${c.ctx.unos}.`,
            ecuacion: c.pide === 'R' ? [R, ` = ${c.p} × ${c.q} = `, F(`S/ ${c.R}`)] : [PR, ` = ${c.p0} − ${c.m} = `, F(`S/ ${c.p}`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «El precio que más recauda» ----------
  // Comprobados al cargar y aparte en scratchpad e11/rm/ejemplos.py: 1 → 600 · 2 → S/ 21 · 3 → 10 · 4 → 6 · 5 → S/ 12 ·
  // 6 → S/ 15 · 7 → 640 · 8 → S/ 16 · 9 → 560 · 10 → 105 · 11 → S/ 35 (A) · 12 → 1320 (E) · 13 → 10 (D) · 14 → 100 (C) ·
  // 15 → 1350 (B).
  const mejorX = (f, a, b) => { let bx = a; for (let x = a; x <= b; x++) if (f(x) > f(bx)) bx = x; return bx; };
  if (50 * 12 !== 600 || 6 + 90 / 6 !== 21 || (-10 + 30) / 2 !== 10 || (3 + 9) / 2 !== 6 || 12 * 55 <= 15 * 40
    || 20 - mejorX(x => (20 - x) * (100 + 10 * x), 0, 20) !== 15 || Math.max(...[...Array(13).keys()].map(x => (4 + x) * (120 - 10 * x))) !== 640
    || 12 + mejorX(x => (12 + x) * (60 - 3 * x), 0, 20) !== 16 || Math.max(...[...Array(11).keys()].map(x => (10 - x) * (50 + 10 * x))) !== 560
    || 60 + 5 * mejorX(x => (30 - x) * (60 + 5 * x), 0, 30) !== 105 || 50 - mejorX(x => (50 - x) * (40 + 2 * x), 0, 50) !== 35
    || Math.max(...[...Array(16).keys()].map(x => (8 + x) * (150 - 10 * x))) !== 1320 || -mejorX(x => -((x - 4) * (x - 16) + 100), 0, 30) * -1 !== 10
    || 80 + 10 * mejorX(x => (12 - x) * (80 + 10 * x), 0, 12) !== 100 || Math.max(...[...Array(21).keys()].map(x => (40 - 2 * x) * (30 + 3 * x))) !== 1350) throw new Error('ejemplos de la idea 4');
  const vn = (o, nota) => fig(Object.assign({ escena: 'ventas', rotR: 'R = ?' }, o, nota ? { nota } : {}));
  const EJEMPLOS_PRE = [
    ejemplo({ nivel: 1, titulo: 'Lo que se junta', caso: 'una|12|50',
      enunciado: 'Una función de títeres vendió 50 entradas a S/ 12 cada una. ¿Cuánto se recaudó?',
      datos: [D_REC], figura: vn({ precio: { t: 'S/ 12', papel: 'dato' }, p: 12, q: 50, pMax: 15, qMax: 80, rotP: 'S/ 12', rotQ: '50 entradas' }),
      solucion: [{ texto: 'Lo recaudado es el precio por las entradas vendidas: el área del rectángulo.', ecuacion: [R, ' = 12 × 50 = ', F('600')] }],
      respuesta: [R, ' = ', F('S/ 600')] }),
    ejemplo({ nivel: 1, titulo: 'Cuando nadie compra', caso: 'cero|6|90|6',
      enunciado: 'A S/ 6 el jugo se venden 90 al día, y por cada S/ 1 que sube el precio se venden 6 menos. ¿A qué precio ya no se vende ninguno?',
      datos: [D_LETRAS4],
      solucion: [{ texto: 'Se dejan de vender los 90 cuando el precio sube 90 ÷ 6 = 15 soles.', ecuacion: [PR, ' = 6 + 15 = ', F('S/ 21')] }],
      respuesta: [PR, ' = ', F('S/ 21')] }),
    ejemplo({ nivel: 1, titulo: 'Entre los dos ceros', caso: 'medio|-10|30',
      enunciado: 'En una feria, x son los soles que sube el precio de la entrada. La recaudación vale 0 cuando x = −10 y cuando x = 30, y crece y baja igual a cada lado. ¿Con qué valor de x es mayor?',
      datos: [D_MEDIO],
      solucion: [{ texto: 'El mayor está en el punto medio de los dos ceros.', ecuacion: [X, ' = (−10 + 30) ÷ 2 = ', F('10')] }],
      respuesta: [X, ' = ', F('10')] }),
    ejemplo({ nivel: 1, titulo: 'Dos subidas que juntan igual', caso: 'simetria|3|9',
      enunciado: 'En una tienda, subir el precio 3 soles y subirlo 9 soles juntan la misma recaudación. ¿Cuántos soles conviene subirlo para juntar lo más posible?',
      datos: [D_MEDIO],
      solucion: [{ texto: 'La recaudación sube y baja igual por los dos lados: el mayor está a la misma distancia de 3 y de 9.', ecuacion: ['(3 + 9) ÷ 2 = ', F('6')] }],
      respuesta: [F('6 soles')] }),
    ejemplo({ nivel: 1, titulo: 'Comparar dos precios', caso: 'comparar|15|12',
      enunciado: 'A S/ 15 se venden 40 cuadernos y a S/ 12 se venden 55. ¿Con cuál de los dos precios se recauda más?',
      datos: [D_REC],
      solucion: [{ texto: 'Se calcula lo recaudado con cada precio.', ecuacion: ['15 × 40 = 600'] },
        { texto: 'Con el precio menor se junta más, porque se venden muchos más.', ecuacion: ['12 × 55 = ', F('660')] }],
      respuesta: [F('S/ 12')] }),
    ejemplo({ nivel: 2, titulo: 'Rebajas para el concierto', caso: 'rebaja|20|100|10',
      enunciado: 'A S/ 20 se venden 100 entradas para un concierto, y por cada S/ 1 de rebaja se venden 10 más. ¿Qué precio da la mayor recaudación?',
      datos: [D_REC, D_LETRAS4, D_MEDIO], figura: vn({ precio: { t: 'S/ 20', papel: 'dato' }, p: 20, q: 100, pMax: 26, qMax: 200, rotP: 'S/ 20', rotQ: '100 entradas' }),
      solucion: [{ texto: 'Con x de rebaja: R = (20 − x)(100 + 10x). Vale 0 en x = 20 y en x = −10.', ecuacion: [X, ' = (−10 + 20) ÷ 2 = 5'] },
        { texto: 'Piden el precio.', ecuacion: [PR, ' = 20 − 5 = ', F('S/ 15')] }],
      respuesta: [PR, ' = ', F('S/ 15')] }),
    ejemplo({ nivel: 2, titulo: 'La mayor recaudación de jugos', caso: 'subidaR|4|120|10',
      enunciado: 'A S/ 4 se venden 120 jugos al día, y por cada S/ 1 que sube el precio se venden 10 menos. ¿Cuál es la mayor recaudación posible?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      solucion: [{ texto: 'Con x de subida: R = (4 + x)(120 − 10x). Vale 0 en x = −4 y en x = 12; el punto medio es 4.', ecuacion: [X, ' = (−4 + 12) ÷ 2 = 4'] },
        { texto: 'Precio S/ 8 y se venden 80.', ecuacion: [R, ' = 8 × 80 = ', F('640')] }],
      respuesta: [R, ' = ', F('S/ 640')] }),
    ejemplo({ nivel: 2, titulo: 'No responder la subida', caso: 'subida|12|60|3',
      enunciado: 'A S/ 12 se venden 60 polos, y por cada S/ 1 que sube el precio se venden 3 menos. ¿Qué precio da la mayor recaudación?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      solucion: [{ texto: 'R = (12 + x)(60 − 3x) vale 0 en x = −12 y en x = 20; el punto medio es 4.', ecuacion: [X, ' = (−12 + 20) ÷ 2 = 4'] },
        { texto: 'La subida es 4; el precio es otro número.', ecuacion: [PR, ' = 12 + 4 = ', F('S/ 16')] }],
      respuesta: [PR, ' = ', F('S/ 16')] }),
    ejemplo({ nivel: 2, titulo: 'De sol en sol', caso: 'entero|10|50|10',
      enunciado: 'A S/ 10 se venden 50 entradas, y por cada S/ 1 de rebaja se venden 10 más. El precio cambia de sol en sol. ¿Cuál es la mayor recaudación posible?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      solucion: [{ texto: 'R = (10 − x)(50 + 10x) vale 0 en x = 10 y en x = −5; el punto medio es 2,5, que no es entero.', ecuacion: [X, ' = (−5 + 10) ÷ 2 = 2,5'] },
        { texto: 'Se comparan los enteros vecinos, 2 y 3: los dos dan lo mismo.', ecuacion: ['8 × 70 = 7 × 80 = ', F('560')] }],
      respuesta: [R, ' = ', F('S/ 560')] }),
    ejemplo({ nivel: 2, titulo: 'Cuántos compran', caso: 'cuantos|30|60|5',
      enunciado: 'Un paseo en bote cobra S/ 30 y lo toman 60 personas por semana, y por cada S/ 1 de rebaja lo toman 5 más. Con el precio que más recauda, ¿cuántas personas lo toman por semana?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      solucion: [{ texto: 'R = (30 − x)(60 + 5x) vale 0 en x = 30 y en x = −12; el punto medio es 9.', ecuacion: [X, ' = (−12 + 30) ÷ 2 = 9'] },
        { texto: 'Con 9 soles de rebaja lo toman 5 × 9 personas más.', ecuacion: ['60 + 5 × 9 = ', F('105')] }],
      respuesta: [F('105 personas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: A, E, D, C, B.
    ejemplo({ nivel: 3, titulo: 'La excursión con rebaja', caso: 'rebaja|50|40|2', letra: 'A',
      enunciado: 'Una excursión cuesta S/ 50 y van 40 personas. Por cada S/ 1 de rebaja se suman 2 personas. ¿Qué precio da la mayor recaudación?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      alternativas: ['S/ 35', 'S/ 15', 'S/ 50', 'S/ 25', 'S/ 30'], correcta: 'S/ 35',
      solucion: [{ texto: 'R = (50 − x)(40 + 2x) vale 0 en x = 50 y en x = −20; el punto medio es 15.', ecuacion: [X, ' = (−20 + 50) ÷ 2 = 15'] },
        { texto: 'La rebaja es de 15 soles.', ecuacion: [PR, ' = 50 − 15 = ', F('S/ 35')] }],
      explica: 'S/ 15 es la rebaja y no el precio; S/ 50 no rebaja nada; S/ 25 usa solo el cero x = 50; con S/ 30 se junta 30 × 80 = 2400, menos que 35 × 70 = 2450.',
      respuesta: [{ negrita: 'A' }, ', ', PR, ' = ', F('S/ 35')] }),
    ejemplo({ nivel: 3, titulo: 'Subidas de sol en sol', caso: 'enteroR|8|150|10', letra: 'E',
      enunciado: 'A S/ 8 se venden 150 panes especiales al día, y por cada S/ 1 que sube el precio se venden 10 menos. El precio sube de sol en sol. ¿Cuál es la mayor recaudación?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      alternativas: ['S/ 1200', 'S/ 1322,50', 'S/ 1500', 'S/ 1250', 'S/ 1320'], correcta: 'S/ 1320',
      solucion: [{ texto: 'R = (8 + x)(150 − 10x) vale 0 en x = −8 y en x = 15; el punto medio es 3,5, que no es entero.', ecuacion: [X, ' = (−8 + 15) ÷ 2 = 3,5'] },
        { texto: 'Los vecinos 3 y 4 juntan lo mismo.', ecuacion: ['11 × 120 = 12 × 110 = ', F('1320')] }],
      explica: 'S/ 1200 es lo que se junta sin subir; S/ 1322,50 usa una subida de 3,50, que no es de sol en sol; S/ 1500 y S/ 1250 no salen de ningún precio posible.',
      respuesta: [{ negrita: 'E' }, ', ', R, ' = ', F('S/ 1320')] }),
    ejemplo({ nivel: 3, titulo: 'El menor gasto por mesa', caso: 'minimo|4|16', letra: 'D',
      enunciado: 'Un taller que hace x mesas por semana gasta en cada una (x − 4)(x − 16) + 100 soles. ¿Cuántas mesas por semana conviene hacer para que ese gasto sea el menor?',
      datos: [D_MEDIO],
      alternativas: ['4', '16', '20', '10', '64'], correcta: '10',
      solucion: [{ texto: 'El producto (x − 4)(x − 16) vale 0 en x = 4 y en x = 16, y entre ellos es negativo: baja y sube igual por los dos lados.', ecuacion: ['(4 + 16) ÷ 2 = ', F('10')] },
        { texto: 'Con 10 mesas el gasto por mesa es 100 − 36 = 64 soles, el menor.' }],
      explica: '4 y 16 son los ceros, donde el gasto vale 100; 20 suma los ceros sin dividir; 64 es el gasto y no las mesas.',
      respuesta: [{ negrita: 'D' }, ', ', F('10 mesas')] }),
    ejemplo({ nivel: 3, titulo: 'Las entradas del cine', caso: 'cuantos|12|80|10', letra: 'C',
      enunciado: 'El cine del colegio cobra S/ 12 y van 80 alumnos. Por cada S/ 1 de rebaja van 10 más. Con el precio que más recauda, ¿cuántos alumnos van?',
      datos: [D_REC, D_LETRAS4, D_MEDIO],
      alternativas: ['80', '120', '100', '2', '10'], correcta: '100',
      solucion: [{ texto: 'R = (12 − x)(80 + 10x) vale 0 en x = 12 y en x = −8; el punto medio es 2.', ecuacion: [X, ' = (−8 + 12) ÷ 2 = 2'] },
        { texto: 'Con S/ 2 de rebaja van 20 alumnos más.', ecuacion: ['80 + 10 × 2 = ', F('100')] }],
      explica: '80 son los de ahora; 120 usa una rebaja de 4; 2 es la rebaja; 10 es el precio.',
      respuesta: [{ negrita: 'C' }, ', ', F('100 alumnos')] }),
    ejemplo({ nivel: 3, titulo: 'De dos en dos soles', caso: 'rebajaR|40|30|3', letra: 'B',
      enunciado: 'Un taller cobra S/ 40 y se inscriben 30 alumnos. Por cada S/ 2 de rebaja se inscriben 3 más. ¿Cuál es la mayor recaudación posible?',
      datos: [D_REC, 'x: cuántas rebajas de S/ 2 se hacen.', D_MEDIO],
      alternativas: ['S/ 1200', 'S/ 1350', 'S/ 1500', 'S/ 1875', 'S/ 1440'], correcta: 'S/ 1350',
      solucion: [{ texto: 'Con x rebajas: R = (40 − 2x)(30 + 3x). Vale 0 en x = 20 y en x = −10; el punto medio es 5.', ecuacion: [X, ' = (−10 + 20) ÷ 2 = 5'] },
        { texto: 'Precio S/ 30 y 45 alumnos.', ecuacion: [R, ' = 30 × 45 = ', F('1350')] }],
      explica: 'S/ 1200 no rebaja nada; S/ 1500 y S/ 1440 no salen de ningún número de rebajas; S/ 1875 baja S/ 1 por rebaja en vez de S/ 2.',
      respuesta: [{ negrita: 'B' }, ', ', R, ' = ', F('S/ 1350')] }),
  ];
  precio.ejemplos = EJEMPLOS_PRE;
  juntar('precio-que-mas-recauda', EJEMPLOS_PRE, ['rebaja|10|120|20', 'subida|8|80|4']);

  // ====================================================================================================================
  // ---------- Idea 5: dividir casillas no basta ----------
  // Objeto de la primera pantalla: el tablero de damas con monedas y fichas de dominó (rm-optimo, escena «tablero»).
  // Cambia: dónde va la segunda moneda. · Permanece: el 6 × 6 y la moneda de la esquina. · Progresa: cuántas casillas
  // libres hay de cada color y cuántas fichas caben. · Se reserva: el 8 × 8 sin dos esquinas opuestas (Predice). · Debe
  // verse: cada ficha tapa una oscura y una clara; manda el color que menos hay.
  const oscura = (i, j) => (i + j) % 2 === 0;
  // El mayor número de fichas que caben (un emparejamiento máximo de casillas vecinas libres) y una forma de ponerlas.
  function maxFichas(f, c, tapadas) {
    const tap = new Set(tapadas.map(([i, j]) => `${i},${j}`)), libre = (i, j) => i >= 0 && j >= 0 && i < f && j < c && !tap.has(`${i},${j}`);
    const par = {};
    const aumentar = (i, j, vistos) => {
      for (const [a, b] of [[i, j + 1], [i + 1, j], [i, j - 1], [i - 1, j]]) {
        const k = `${a},${b}`;
        if (!libre(a, b) || vistos.has(k)) continue;
        vistos.add(k);
        if (!par[k] || aumentar(par[k][0], par[k][1], vistos)) { par[k] = [i, j]; return true; }
      }
      return false;
    };
    let n = 0, osc = 0, cla = 0;
    for (let i = 0; i < f; i++) for (let j = 0; j < c; j++) {
      if (!libre(i, j)) continue;
      if (oscura(i, j)) { osc++; if (aumentar(i, j, new Set())) n++; } else cla++;
    }
    const fichas = Object.entries(par).map(([k, [i, j]]) => { const [a, b] = k.split(',').map(Number); return [i, j, a, b]; });
    return { n, osc, cla, libres: osc + cla, fichas };
  }
  const T8 = maxFichas(8, 8, [[0, 0], [7, 7]]);
  if (T8.n !== 30 || T8.osc !== 30 || T8.cla !== 32) throw new Error('predicción de la idea 5');
  const tapadasJ5 = v => [[0, 0], [v.f - 1, v.c - 1]];
  const repetida5 = v => v.f === 1 && v.c === 1;
  const estadoJ5 = v => maxFichas(6, 6, repetida5(v) ? [[0, 0]] : tapadasJ5(v));
  function dibujoJ5(v) {
    const e = estadoJ5(v);
    return fig({ escena: 'tablero', meta: 'Tablero de 6 × 6', filas: 6, columnas: 6, tapadas: repetida5(v) ? [[0, 0]] : [[0, 0], [v.f - 1, v.c - 1, 'factor']], fichas: e.fichas });
  }
  const D_FICHA = 'Cada ficha de dominó tapa dos casillas que comparten un lado.';
  const D_VECINAS = 'Dos casillas que comparten un lado son de distinto color.';
  const TABLEROS = [[6, 6], [6, 8], [8, 8], [5, 6], [7, 8], [6, 7], [8, 9]];
  function casoTapas(r, nT) {
    for (let i = 0; i < 600; i++) {
      const [f, c] = r.elegir(TABLEROS), tap = [];
      while (tap.length < nT) { const t = [r.ent(0, f - 1), r.ent(0, c - 1)]; if (!tap.some(([a, b]) => a === t[0] && b === t[1])) tap.push(t); }
      const e = maxFichas(f, c, tap), clave = `tapas|${f}|${c}|${tap.map(t => t.join('.')).sort().join('|')}`;
      if (e.n !== Math.min(e.osc, e.cla) || e.osc === e.cla || usado('encaje', clave)) continue;
      return { tipo: 'tapas', f, c, tap, ...e, cota: Math.floor(e.libres / 2) };
    }
    throw new Error('casoTapas');
  }
  function casoImpar(r, grande) {
    for (let i = 0; i < 200; i++) {
      const f = r.elegir(grande ? [7, 9] : [3, 5]), c = r.elegir(grande ? [7, 9, 11] : [3, 5, 7]);
      if (f * c < 15 || usado('encaje', `impar|${f}|${c}`)) continue;
      return { tipo: 'impar', f, c, tap: [], n: (f * c - 1) / 2, libres: f * c };
    }
    throw new Error('casoImpar');
  }
  const enunTapas = c => `En un tablero de ${c.f} × ${c.c} casillas se tapan ${c.tap.length} con monedas, como en el dibujo. ¿Cuántas fichas de dominó caben, como máximo, sin encimarse ni tocar las monedas?`;
  const enunImpar = c => `¿Cuántas fichas de dominó caben, como máximo, en un tablero de ${c.f} × ${c.c} casillas, sin encimarse ni salirse?`;
  function opcionesTapas(c) {
    return opcionesNum(c.n, [
      { id: 'cota', valor: c.cota, error: 'RMP218', siFuera: `${c.libres} casillas libres entre 2 da una cota de ${c.cota}, pero no se alcanza: quedan ${c.osc} oscuras y ${c.cla} claras, y cada ficha usa una de cada color.` },
      { id: 'sin', valor: c.f * c.c / 2, error: 'RMP51', siFuera: `Esas fichas cubrirían el tablero entero, pero hay ${c.tap.length} casillas tapadas que ninguna ficha puede usar.` },
      { id: 'casillas', valor: Math.max(c.osc, c.cla), error: 'RMP218', siFuera: `Contar los colores es la idea, pero manda el que menos hay: cada ficha necesita una casilla de cada color.` },
      { id: 'libres', valor: c.libres, error: 'RMP226', siFuera: `${c.libres} son las casillas libres; cada ficha tapa dos, así que se cuentan fichas, no casillas.` },
    ]);
  }
  function opcionesImpar(c) {
    return opcionesNum(c.n, [
      { id: 'decimal', valor: c.f * c.c / 2, error: 'RMP51', siFuera: `${c.f * c.c} ÷ 2 está bien dividido, pero no hay media ficha: una casilla queda sin tapar.` },
      { id: 'arriba', valor: (c.f * c.c + 1) / 2, error: 'RMP50', siFuera: `Con ${(c.f * c.c + 1) / 2} fichas se necesitarían ${c.f * c.c + 1} casillas, y el tablero tiene ${c.f * c.c}: se redondea hacia abajo.` },
      { id: 'casillas', valor: c.f * c.c, error: 'RMP226', siFuera: `${c.f * c.c} son las casillas; cada ficha tapa dos.` },
    ]);
  }
  const figTablero = (c, nota) => fig({ escena: 'tablero', filas: c.f, columnas: c.c, tapadas: c.tap, fichas: [], nota: nota || '¿Cuántas fichas caben, como máximo?' });
  const encaje = {
    id: 'encaje',
    titulo: 'Dividir casillas no basta',
    pregunta: '¿Por qué no siempre caben la mitad de las casillas en fichas?',
    temas: ['Máximo de piezas que caben'],
    pieza: PZ,
    aprendizaje: 'Dividir las casillas libres da una cota que puede no alcanzarse: cada ficha tapa una oscura y una clara; manda el color escaso.',
    actividad: 'Tapar una casilla del tablero y ver cuántas fichas de dominó caben.',
    lee: {
      tarjetas: [
        { titulo: 'El tablero de damas', texto: 'Un tablero de damas tiene casillas oscuras y claras, una al lado de la otra. Una ficha de dominó tapa justo dos casillas que comparten un lado.',
          pieza: PZ, dibujo: fig({ escena: 'tablero', filas: 6, columnas: 6, tapadas: [], fichas: [[0, 0, 0, 1], [1, 0, 2, 0], [3, 3, 3, 4]] }) },
        { titulo: 'Casillas tapadas', texto: 'Si una casilla tiene una moneda encima, ninguna ficha la puede usar. Se busca cuántas fichas caben, como máximo, sin encimarse, sin salirse y sin tocar las monedas.' },
        { titulo: 'Qué mirar al jugar', texto: 'Una moneda ya tapa la esquina. Elige dónde va la segunda y mira cuántas casillas libres quedan de cada color y cuántas fichas caben.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'El tablero de 6 × 6 tiene una moneda en la esquina. Elige la fila y la columna de la segunda moneda.',
      mision: {
        texto: 'Pon la segunda moneda para que entren 17 fichas de dominó.',
        logrado: v => !repetida5(v) && estadoJ5(v).n === 17,
        bien: ['Entran 17. Prueba otra casilla del mismo color y una del otro.'],
      },
      voz: 'Cuenta las casillas libres de cada color.',
      leyenda: [
        { s: 'oscura, clara', t: 'los dos colores de casilla' },
        { s: 'moneda', t: 'una casilla tapada' },
        { s: 'ficha', t: 'tapa dos casillas vecinas' },
      ],
      controles: [
        { id: 'f', etiqueta: 'Fila de la moneda', min: 1, max: 6, paso: 1, inicio: 6, decimales: 0, color: 'c-i' },
        { id: 'c', etiqueta: 'Columna de la moneda', min: 1, max: 6, paso: 1, inicio: 6, decimales: 0, color: 'c-i' },
      ],
      dibujo: v => dibujoJ5(v),
      lectura: v => { if (repetida5(v)) return ['Esa casilla ya tiene moneda: elige otra']; const e = estadoJ5(v); return [`Libres: ${e.osc} oscuras y ${e.cla} claras; caben ${e.n} fichas`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'A un tablero de ajedrez de 8 × 8 se le tapan dos esquinas opuestas, como en el dibujo. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: ['El tablero tiene 64 casillas: 32 oscuras y 32 claras.', D_FICHA],
      voz: 'Mira de qué color son las esquinas.',
      opciones: [
        { id: 'cota', texto: '31 fichas', error: 'RMP218', siFuera: 'Dividir 62 casillas libres entre 2 da una cota de 31, pero no se alcanza: las dos esquinas tapadas son oscuras y quedan 30 oscuras y 32 claras.' },
        { id: 'sin', texto: '32 fichas', error: 'RMP51', siFuera: '32 fichas cubren el tablero entero, pero dos casillas están tapadas y ninguna ficha puede usarlas.' },
        { id: 'c', texto: '30 fichas', correcta: true },
        { id: 'casillas', texto: '62 fichas', error: 'RMP226', siFuera: '62 son las casillas libres; cada ficha tapa dos, así que se cuentan fichas, no casillas.' },
      ],
      dibujo: fig({ escena: 'tablero', filas: 8, columnas: 8, tapadas: [[0, 0], [7, 7]], fichas: [] }),
      revelar: fig({ escena: 'tablero', filas: 8, columnas: 8, tapadas: [[0, 0], [7, 7]], fichas: T8.fichas, papelFichas: 'seguro', nota: [{ t: '30 fichas; quedan 2 claras sueltas', papel: 'seguro' }] }),
      coincide: 'Coincide: las dos esquinas son oscuras, así que quedan 30 oscuras y 32 claras. Cada ficha usa una oscura: caben 30.',
      noCoincide: 'Revisemos: cada ficha tapa una casilla oscura y una clara.',
    },
    mira: {
      haz: ['Tapa las dos esquinas', 'Cuenta las oscuras', 'Acomoda las fichas'],
      pieza: PZ,
      datos: { escena: 'tablero', filas: 8, columnas: 8, tapadas: [[0, 0], [7, 7]], fichas: T8.fichas, papelFichas: 'seguro', desdeFichas: 3 },
      voz: 'Cada ficha, una oscura y una clara.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Dos casillas que comparten un lado son siempre de distinto color. Por eso cada ficha tapa una oscura y una clara, la pongas donde la pongas.' },
        { estado: { corte: 1 }, texto: 'Las dos esquinas opuestas son del mismo color, oscuras. Quedan libres 30 casillas oscuras y 32 claras.', ecuacion: ['32 − 2 = 30'] },
        { estado: { corte: 2 }, texto: 'Cada ficha necesita una oscura, y solo hay 30: caben como mucho 30 fichas. Esa cota es menor que la de dividir las casillas, 62 ÷ 2 = 31.', ecuacion: ['62 ÷ 2 = 31'] },
        { estado: { corte: 3 }, texto: 'Y 30 fichas sí se acomodan, como en el dibujo: la cota se alcanza. Quedan dos casillas claras sueltas, que no son vecinas.', ecuacion: [F('30'), ' fichas'] },
      ],
    },
    regla: {
      texto: 'Para el máximo de fichas también hacen falta una cota y un caso. Dividir las casillas libres entre 2 da una cota que puede no alcanzarse. Como cada ficha tapa una oscura y una clara, caben como mucho tantas fichas como casillas libres del color que menos hay. Si con ese número se arman, ese es el máximo.',
      ecuacion: ['30 oscuras y 32 claras  ⇒  ', F('30'), ' fichas'],
      dibujo: fig({ escena: 'tablero', filas: 8, columnas: 8, tapadas: [[0, 0], [7, 7]], fichas: T8.fichas, papelFichas: 'seguro', nota: 'Libres: 30 oscuras y 32 claras' }),
      condicion: 'cada pieza tapa dos casillas que comparten un lado; si la pieza tapa más casillas o el caso no se arma, hay que buscar otra cota o probar a mano.',
      voz: 'Manda el color que menos hay.',
    },
    // En el mundo (docs/teoria.md, 4k). Chargaff, E. (1950), Experientia 6: en el ADN de varios seres vivos la cantidad
    // de adenina iguala a la de timina y la de guanina a la de citosina; la doble hélice (1953) lo explicó con los pares
    // A–T y G–C. Usa la regla de la idea: cada peldaño, como cada ficha, usa una pieza de cada clase, así que manda la
    // clase que menos hay. Lector en frío (2 dic): la pregunta vieja (30 % de A, ¿cuánta T?) no pedía un máximo; ahora
    // pide cuántos peldaños se arman con piezas de un modelo escolar. Sin los números de la Predice (8, 30, 31, 32, 62).
    mundo: {
      hecho: 'En el ADN hay tanta adenina como timina',
      parrafos: [
        'El ADN de nuestras células es como una escalera larguísima. Cada peldaño une dos piezas llamadas bases: una adenina (A) siempre con una timina (T), y una guanina (G) siempre con una citosina (C).',
        'Es como el tablero: cada ficha usa una casilla oscura y una clara, y cada peldaño usa una A y una T. Por eso no hay más peldaños A–T que bases de la clase que menos hay. En el ADN hay tantas A como T: Erwin Chargaff lo midió en 1950.',
      ],
      pregunta: {
        texto: 'Para la feria de ciencias, un grupo arma un modelo del ADN con piezas: tiene 18 piezas A y 27 piezas T. ¿Cuántos peldaños A–T puede armar, como máximo?',
        opciones: [
          { id: 'c', texto: '18 peldaños', correcta: true },
          { id: 'mitad', texto: '22 peldaños', error: 'RMP218', siFuera: 'Dividir las 45 piezas entre 2 da 22,5, pero esa cota no se alcanza: cada peldaño necesita una A, y solo hay 18.' },
          { id: 'mayor', texto: '27 peldaños', error: 'RMP51', siFuera: 'Hay 27 piezas T, pero cada peldaño necesita también una A: con 18 A no se arman más de 18.' },
        ],
        porque: 'Cada peldaño usa una A y una T, como cada ficha una casilla de cada color. Manda la clase que menos hay: 18 A, 18 peldaños, y sobran 9 T.',
      },
      fuente: 'Chargaff, E. (1950), «Chemical specificity of nucleic acids and mechanism of their enzymatic degradation», Experientia 6.',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 1) {
          const c = casoImpar(r);
          return {
            enunciado: enunImpar(c), datos: [D_FICHA], dibujo: figTablero(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden el mayor número de fichas.' },
              { tipo: 'datos', texto: `El tablero tiene ${c.f} × ${c.c} = ${c.f * c.c} casillas, un número impar.` },
              { tipo: 'regla', texto: 'Cada ficha tapa dos casillas: la cota es la mitad de las casillas, redondeada hacia abajo.' },
              { tipo: 'cuentas', texto: `${c.f * c.c} ÷ 2 = ${num(c.f * c.c / 2)}, y no hay media ficha.`, ecuacion: [F(c.n), ' fichas'] },
              { tipo: 'sentido', texto: 'El caso se arma: fila por fila, con una casilla suelta al final. Cota y caso coinciden.' },
            ],
            respuesta: [F(`${c.n} fichas`)],
          };
        }
        const c = casoTapas(r, tipo === 0 ? 2 : 4);
        return {
          enunciado: enunTapas(c), datos: [D_FICHA, D_VECINAS], dibujo: figTablero(c),
          pasos: [
            { tipo: 'pide', texto: 'Piden el mayor número de fichas.' },
            { tipo: 'datos', texto: `Hay ${c.f * c.c} casillas y ${c.tap.length} tapadas: quedan ${c.osc} oscuras y ${c.cla} claras libres.` },
            { tipo: 'regla', texto: 'Cada ficha tapa una oscura y una clara: caben como mucho tantas como casillas del color que menos hay.' },
            { tipo: 'cuentas', texto: `El color que menos hay tiene ${Math.min(c.osc, c.cla)} casillas libres; dividir todas daría ${c.cota}, que no se alcanza.`, ecuacion: [F(c.n), ' fichas'] },
            { tipo: 'sentido', texto: `Con ${c.n} fichas el tablero se arma: la cota se alcanza.`, dibujo: fig({ escena: 'tablero', filas: c.f, columnas: c.c, tapadas: c.tap, fichas: c.fichas, papelFichas: 'seguro' }) },
          ],
          respuesta: [F(`${c.n} fichas`)],
        };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Cuenta las libres de cada color.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoImpar(r, true), opcionesImpar);
          return { pregunta: enunImpar(c), datos: [D_FICHA], dibujo: figTablero(c), opciones: ops,
            solucion: { texto: `Hay ${c.f * c.c} casillas, un número impar: una queda suelta.`, ecuacion: [`${c.f * c.c} ÷ 2 = ${num(c.f * c.c / 2)}  →  `, F(c.n)] } };
        }
        const { c, ops } = conOpciones(() => casoTapas(r, tipo === 0 ? 2 : 4), opcionesTapas);
        return { pregunta: enunTapas(c), datos: [D_FICHA, D_VECINAS], dibujo: figTablero(c), opciones: ops,
          solucion: { texto: `Quedan ${c.osc} oscuras y ${c.cla} claras; cada ficha usa una de cada color, y con ${c.n} se arma.`, ecuacion: [F(c.n), ' fichas'] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Dividir casillas no basta» ----------
  // Comprobados al cargar con maxFichas y aparte en scratchpad e11/rm/ejemplos.py (emparejamiento por fuerza bruta):
  // 1 → 10 · 2 → 12 · 3 → 16 oscuras · 4 → 7 · 5 → 13 · 6 → 16 · 7 → 7 · 8 → 30 · 9 → 12 · 10 → 4 ·
  // 11 → 31 (D) · 12 → 22 (B) · 13 → 24 (C) · 14 → 28 (A) · 15 → 23 (E).
  const EJ5 = [[4, 5, []], [5, 5, [[0, 0]]], [3, 4, [[0, 0], [2, 2]]], [3, 5, []], [7, 4, [[0, 0]]], [6, 6, [[0, 0], [5, 5]]], [4, 4, [[0, 0], [0, 1]]],
    [8, 8, [[0, 1], [7, 6]]], [5, 5, [[2, 2]]], [3, 3, [[1, 1]]], [8, 8, [[0, 0], [0, 7]]], [6, 8, [[0, 0], [5, 7]]], [7, 7, [[3, 3]]],
    [8, 8, [[0, 0], [0, 2], [7, 7], [7, 5]]], [7, 7, [[0, 0], [6, 6]]]].map(([f, c, t]) => Object.assign(maxFichas(f, c, t), { f, c, t }));
  const ESPERA5 = [10, 12, 4, 7, 13, 16, 7, 30, 12, 4, 31, 22, 24, 28, 23];
  EJ5.forEach((e, i) => { if (e.n !== ESPERA5[i] || e.n !== Math.min(e.osc, e.cla)) throw new Error(`ejemplo ${i + 1} de la idea 5`); });
  const tb = (i, nota) => fig({ escena: 'tablero', filas: EJ5[i].f, columnas: EJ5[i].c, tapadas: EJ5[i].t, fichas: [], nota: nota || '¿Cuántas fichas caben?' });
  const EJEMPLOS_ENC = [
    ejemplo({ nivel: 1, titulo: 'Un tablero de 4 × 5', caso: 'impar|4|5',
      enunciado: '¿Cuántas fichas de dominó caben, como máximo, en un tablero de 4 × 5 casillas?',
      datos: [D_FICHA], figura: tb(0),
      solucion: [{ texto: 'Hay 20 casillas y cada ficha tapa dos; se arman 5 filas de 2 fichas.', ecuacion: ['20 ÷ 2 = ', F('10')] }],
      respuesta: [F('10 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'Una esquina del 5 × 5', caso: 'tapas|5|5|0.0',
      enunciado: 'A un tablero de 5 × 5 casillas se le tapa una esquina. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(1),
      solucion: [{ texto: 'Quedan 24 casillas: 12 oscuras y 12 claras, porque la esquina tapada es oscura.', ecuacion: ['24 ÷ 2 = ', F('12')] }],
      respuesta: [F('12 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'Dos oscuras tapadas', caso: 'tapadas|3|4',
      enunciado: 'A un tablero de 3 × 4 casillas se le tapan dos casillas oscuras, como en el dibujo. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(2),
      solucion: [{ texto: 'El tablero tiene 6 oscuras y 6 claras; sin las dos tapadas quedan 4 oscuras.', ecuacion: ['6 − 2 = 4'] },
        { texto: 'Cada ficha usa una oscura: caben como mucho 4, y se arman.', ecuacion: [F('4'), ' fichas'] }],
      respuesta: [F('4 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'Un tablero de 3 × 5', caso: 'impar|3|5',
      enunciado: '¿Cuántas fichas de dominó caben, como máximo, en un tablero de 3 × 5 casillas?',
      datos: [D_FICHA], figura: tb(3),
      solucion: [{ texto: 'Hay 15 casillas, un número impar: una queda suelta.', ecuacion: ['15 ÷ 2 = 7,5  →  ', F('7')] }],
      respuesta: [F('7 fichas')] }),
    ejemplo({ nivel: 1, titulo: 'Una casilla tapada', caso: 'tapas|7|4|0.0',
      enunciado: 'A un tablero de 7 × 4 casillas se le tapa una esquina. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA], figura: tb(4),
      solucion: [{ texto: 'Quedan 27 casillas; la cota es 13 fichas, y se arman.', ecuacion: ['27 ÷ 2 = 13,5  →  ', F('13')] }],
      respuesta: [F('13 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Dos esquinas del 6 × 6', caso: 'tapas|6|6|0.0|5.5',
      enunciado: 'A un tablero de 6 × 6 casillas se le tapan dos esquinas opuestas. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(5),
      solucion: [{ texto: 'Las dos esquinas son oscuras: quedan 16 oscuras y 18 claras.', ecuacion: ['18 − 2 = 16'] },
        { texto: 'Cada ficha usa una oscura: caben como mucho 16, y se arman.', ecuacion: [F('16'), ' fichas'] }],
      respuesta: [F('16 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Dos vecinas tapadas', caso: 'tapas|4|4|0.0|0.1',
      enunciado: 'A un tablero de 4 × 4 casillas se le tapan dos casillas vecinas de una esquina. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(6),
      solucion: [{ texto: 'Las dos tapadas son de distinto color: quedan 7 oscuras y 7 claras.', ecuacion: ['14 ÷ 2 = 7'] },
        { texto: 'La cota es 7, y se arma.', ecuacion: [F('7'), ' fichas'] }],
      respuesta: [F('7 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Dos claras tapadas', caso: 'tapas|8|8|0.1|7.6',
      enunciado: 'En un tablero de 8 × 8 se tapan dos casillas claras, como en el dibujo. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(7),
      solucion: [{ texto: 'Quedan 32 oscuras y 30 claras libres.', ecuacion: ['32 − 2 = 30'] },
        { texto: 'Cada ficha usa una clara: caben como mucho 30, y se arman.', ecuacion: [F('30'), ' fichas'] }],
      respuesta: [F('30 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'La casilla del centro', caso: 'tapas|5|5|2.2',
      enunciado: 'A un tablero de 5 × 5 se le tapa la casilla del centro, que es oscura como las esquinas. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(8),
      solucion: [{ texto: 'El 5 × 5 tiene 13 oscuras y 12 claras; sin el centro quedan 12 y 12.', ecuacion: ['13 − 1 = 12'] },
        { texto: 'La cota es 12, y se arman alrededor del centro.', ecuacion: [F('12'), ' fichas'] }],
      respuesta: [F('12 fichas')] }),
    ejemplo({ nivel: 2, titulo: 'Un anillo de 3 × 3', caso: 'tapas|3|3|1.1',
      enunciado: 'A un tablero de 3 × 3 se le tapa la casilla del centro. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(9),
      solucion: [{ texto: 'Quedan 8 casillas en anillo: 4 oscuras y 4 claras.', ecuacion: ['8 ÷ 2 = 4'] },
        { texto: 'Se arman 4 fichas dando la vuelta.', ecuacion: [F('4'), ' fichas'] }],
      respuesta: [F('4 fichas')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: D, B, C, A, E.
    ejemplo({ nivel: 3, titulo: 'Dos esquinas de un lado', caso: 'tapas|8|8|0.0|0.7', letra: 'D',
      enunciado: 'A un tablero de 8 × 8 se le tapan las dos esquinas de un mismo lado. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(10),
      alternativas: ['30', '32', '62', '31', '64'], correcta: '31',
      solucion: [{ texto: 'Las esquinas de un mismo lado son de distinto color: quedan 31 oscuras y 31 claras.', ecuacion: ['62 ÷ 2 = 31'] },
        { texto: 'La cota es 31, y el tablero se arma.', ecuacion: [F('31'), ' fichas'] }],
      explica: '30 cree que las dos esquinas son del mismo color; 32 olvida las tapas; 62 cuenta las casillas libres; 64, las del tablero entero.',
      respuesta: [{ negrita: 'D' }, ', ', F('31 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Un tablero de 6 × 8', caso: 'tapas|6|8|0.0|5.7', letra: 'B',
      enunciado: 'A un tablero de 6 × 8 casillas se le tapan dos esquinas opuestas, que son oscuras. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(11),
      alternativas: ['23', '22', '24', '46', '48'], correcta: '22',
      solucion: [{ texto: 'El tablero tiene 24 oscuras y 24 claras; sin las dos esquinas quedan 22 oscuras.', ecuacion: ['24 − 2 = 22'] },
        { texto: 'Caben como mucho 22, y se arman.', ecuacion: [F('22'), ' fichas'] }],
      explica: '23 divide las 46 casillas libres entre 2; 24 olvida las tapas; 46 cuenta las casillas libres; 48, las del tablero entero.',
      respuesta: [{ negrita: 'B' }, ', ', F('22 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'El centro del 7 × 7', caso: 'tapas|7|7|3.3', letra: 'C',
      enunciado: 'A un tablero de 7 × 7 casillas se le tapa la casilla del centro, del mismo color que las esquinas. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(12),
      alternativas: ['25', '48', '24', '23', '24,5'], correcta: '24',
      solucion: [{ texto: 'El 7 × 7 tiene 25 casillas del color de las esquinas y 24 del otro; sin el centro quedan 24 y 24.', ecuacion: ['48 ÷ 2 = 24'] },
        { texto: 'La cota es 24, y se arman.', ecuacion: [F('24'), ' fichas'] }],
      explica: '25 cuenta las casillas del color de las esquinas sin quitar el centro; 48 cuenta casillas; 23 quita una de más; 24,5 parte una ficha.',
      respuesta: [{ negrita: 'C' }, ', ', F('24 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Cuatro monedas oscuras', caso: 'tapas|8|8|4', letra: 'A',
      enunciado: 'En un tablero de 8 × 8 se ponen cuatro monedas, todas sobre casillas oscuras, como en el dibujo. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(13),
      alternativas: ['28', '30', '32', '60', '64'], correcta: '28',
      solucion: [{ texto: 'Quedan 28 oscuras y 32 claras libres.', ecuacion: ['32 − 4 = 28'] },
        { texto: 'Cada ficha usa una oscura: caben como mucho 28, y se arman.', ecuacion: [F('28'), ' fichas'] }],
      explica: '30 divide las 60 casillas libres entre 2, una cota que no se alcanza; 32 olvida las monedas; 60 cuenta las casillas libres; 64, las del tablero entero.',
      respuesta: [{ negrita: 'A' }, ', ', F('28 fichas')] }),
    ejemplo({ nivel: 3, titulo: 'Dos esquinas del 7 × 7', caso: 'tapas|7|7|0.0|6.6', letra: 'E',
      enunciado: 'A un tablero de 7 × 7 casillas se le tapan dos esquinas opuestas. ¿Cuántas fichas de dominó caben, como máximo?',
      datos: [D_FICHA, D_VECINAS], figura: tb(14),
      alternativas: ['24', '23,5', '47', '25', '23'], correcta: '23',
      solucion: [{ texto: 'El 7 × 7 tiene 25 casillas del color de las esquinas y 24 del otro. Sin las dos esquinas quedan 23 y 24.', ecuacion: ['25 − 2 = 23'] },
        { texto: 'Caben como mucho 23, y se arman.', ecuacion: [F('23'), ' fichas'] }],
      explica: '24 toma el color que más hay; 23,5 parte una ficha; 47 cuenta casillas; 25 olvida las tapas.',
      respuesta: [{ negrita: 'E' }, ', ', F('23 fichas')] }),
  ];
  encaje.ejemplos = EJEMPLOS_ENC;
  juntar('encaje', EJEMPLOS_ENC, ['tapas|8|8|0.0|7.7']);

  // ====================================================================================================================
  // ---------- Idea 6: reflejar para enderezar el camino ----------
  // Objeto de la primera pantalla: la casa A, el río y la chacra B (rm-optimo, escena «rio»). Cambia: dónde se toca el
  // río. · Permanece: A a 30 m, B a 60 m, 120 m entre sus pies. · Progresa: el largo del camino. · Se reserva: el reflejo
  // de B que endereza el camino (Mira). · Debe verse: el camino más corto toca el río más cerca del pie del que está más
  // cerca del río.
  const J6 = { a: 30, b: 60, d: 120 };
  const tramos6 = x => [Math.hypot(x, J6.a), Math.hypot(J6.d - x, J6.b)];
  const largo6 = x => tramos6(x)[0] + tramos6(x)[1];
  const PUNTOS6 = Array.from({ length: 13 }, (_, i) => 10 * i);
  const SOL_J6 = PUNTOS6.filter(x => PUNTOS6.every(z => largo6(x) <= largo6(z) + 1e-9));
  if (SOL_J6.length !== 1 || SOL_J6[0] !== 40 || largo6(40) !== 150) throw new Error('juego de la idea 6: un solo mejor punto');
  function dibujoJ6(v) {
    return fig({ escena: 'rio', a: J6.a, b: J6.b, d: J6.d, x: v.x, rotA: { t: 'a = 30 m', papel: 'dato' }, rotB: { t: 'b = 60 m', papel: 'factor' }, rotD: 'd = 120 m' });
  }
  const D_PIT = 'Pitágoras: hipotenusa = √(cateto² + cateto²).';
  const D_LETRAS6 = 'a y b: lo que distan A y B del río; d: la distancia entre sus pies.';
  const D_PIE = 'Pie de un punto: el punto de la orilla justo frente a él, el más cercano.';
  const D_REFLEJO = 'El reflejo de un punto queda al otro lado de la recta, a la misma distancia.';
  const TRIPLES = [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [8, 15], [15, 8], [9, 12], [12, 9], [7, 24], [24, 7], [12, 16], [16, 12]];
  const CTX6 = [{ A: 'la casa A', B: 'la chacra B', u: 'm', k: [5, 10] }, { A: 'el pueblo A', B: 'el pueblo B', u: 'km', k: [1, 2] }];
  function casoLargo(r) {
    for (let i = 0; i < 600; i++) {
      const ctx = r.elegir(CTX6), [d0, h0] = r.elegir(TRIPLES), k = r.elegir(ctx.k), d = d0 * k, h = h0 * k;
      const a = r.ent(1, h - 1), b = h - a;
      if (a === b || usado('reflejo', `largo|${d}|${a}|${b}`)) continue;
      const L = Math.hypot(d, h), xm = d / 2;
      return { tipo: 'largo', ctx, a, b, d, L, recta: Math.hypot(d, b - a), medio: Math.hypot(xm, a) + Math.hypot(d - xm, b), frente: a + Math.hypot(d, b) };
    }
    throw new Error('casoLargo');
  }
  function casoPunto(r) {
    for (let i = 0; i < 600; i++) {
      const ctx = r.elegir(CTX6), a = r.ent(1, 9) * (ctx.u === 'm' ? 10 : 1), b = r.ent(1, 9) * (ctx.u === 'm' ? 10 : 1), d = (a + b) * r.ent(1, 4) * (ctx.u === 'm' ? 1 : 2) / (ctx.u === 'm' ? 1 : 1);
      if (a === b || d < 2 * Math.max(a, b) / 3 || !entero(d * a / (a + b)) || usado('reflejo', `punto|${d}|${a}|${b}`)) continue;
      return { tipo: 'punto', ctx, a, b, d, x: d * a / (a + b) };
    }
    throw new Error('casoPunto');
  }
  function casoOrillas(r) {
    for (let i = 0; i < 800; i++) {
      const [d0, h0] = r.elegir(TRIPLES), k = r.elegir([5, 10]), d = d0 * k, h = h0 * k, w = 10 * r.ent(2, 6);
      const a = 10 * r.ent(1, w / 10 - 1), b = a + 2 * w - h;
      if (b <= 0 || b >= w || a === b || usado('reflejo', `dos|${d}|${a}|${b}|${w}`)) continue;
      return { tipo: 'dos', a, b, d, w, L: Math.hypot(d, h), unaVez: Math.hypot(d, a + b), recta: Math.hypot(d, Math.abs(a - b)), soloB: Math.hypot(d, 2 * w - a - b) };
    }
    throw new Error('casoOrillas');
  }
  const enunLargo = c => `${c.ctx.A[0].toUpperCase()}${c.ctx.A.slice(1)} está a ${c.a} ${c.ctx.u} de un río recto, y ${c.ctx.B}, a ${c.b} ${c.ctx.u} del mismo lado; sus pies distan ${c.d} ${c.ctx.u}. ¿Cuánto mide lo más corto de A al río y a B?`;
  const enunPunto = c => `${c.ctx.A[0].toUpperCase()}${c.ctx.A.slice(1)} está a ${c.a} ${c.ctx.u} de un río recto, y ${c.ctx.B}, a ${c.b} ${c.ctx.u} del mismo lado; sus pies distan ${c.d} ${c.ctx.u}. ¿A qué distancia del pie de A conviene tocar el río?`;
  const enunOrillas = (c, resuelto) => (resuelto ? 'Rosa va de su casa A al río, luego al camino y luego a su chacra B, como en el dibujo. ¿Cuánto camina, como mínimo?' : 'Se va de la casa A al río, del río al camino y del camino a la chacra B, como en el dibujo. ¿Cuánto mide el recorrido más corto?');
  const datosOrillas = c => [`El río y el camino son paralelos, a ${c.w} m uno del otro.`, `a = ${c.a} m: de A al río; b = ${c.b} m: de B al río.`, `d = ${c.d} m: la distancia entre A y B a lo largo.`, D_PIT];
  function opcionesLargo(c) {
    const u = ` ${c.ctx.u}`, lejos = d => (d && Math.abs(d.valor - c.L) > 0.02 * c.L ? d : null);
    return opcionesNum(Math.round(c.L * 100) / 100, [
      lejos({ id: 'recta', valor: Math.round(c.recta * 100) / 100, error: 'RMP231', siFuera: 'Esa es la recta de A a B, pero no toca el río. Hay que reflejar B y medir de A a B′.' }),
      lejos({ id: 'medio', valor: Math.round(c.medio * 100) / 100, error: 'RMP227', siFuera: 'Ese camino toca el río en el punto medio, que no es el mejor: A y B no están igual de lejos del río.' }),
      lejos({ id: 'frente', valor: Math.round(c.frente * 100) / 100, error: 'RMP228', siFuera: `Ir derecho al río desde A acorta el primer tramo, pero el segundo se alarga mucho.` }),
    ], u);
  }
  function opcionesPunto(c) {
    const u = ` ${c.ctx.u}`;
    return opcionesNum(c.x, [
      { id: 'medio', valor: c.d / 2, error: 'RMP227', siFuera: 'El punto medio sirve solo si A y B están igual de lejos del río.' },
      { id: 'reves', valor: c.d * c.b / (c.a + c.b), error: 'RMP229', siFuera: `Repartir ${c.d} ${c.ctx.u} en partes como ${c.a} y ${c.b} es la idea, pero al revés: el punto queda más cerca del pie del que está más cerca del río.` },
      { id: 'frenteB', valor: c.d, error: 'RMP228', siFuera: 'Ir hasta el pie de B alarga mucho el tramo desde A.' },
    ], u);
  }
  function opcionesOrillas(c) {
    return opcionesNum(Math.round(c.L * 100) / 100, [
      { id: 'una', valor: Math.round(c.unaVez * 100) / 100, error: 'RMP232', siFuera: 'Reflejar en el río está bien, pero también hay que tocar el camino: se refleja una vez por cada recta.' },
      { id: 'recta', valor: Math.round(c.recta * 100) / 100, error: 'RMP231', siFuera: 'Esa es la recta de A a B, que no toca el río ni el camino.' },
      { id: 'soloB', valor: Math.round(c.soloB * 100) / 100, error: 'RMP232', siFuera: 'Reflejar B en el camino está bien, pero falta reflejar A en el río.' },
    ], ' m');
  }
  const figRio = (c, o = {}) => fig(Object.assign({ escena: 'rio', a: c.a, b: c.b, d: c.d, x: null, rotA: { t: `${c.a} ${c.ctx ? c.ctx.u : 'm'}`, papel: 'dato' }, rotB: { t: `${c.b} ${c.ctx ? c.ctx.u : 'm'}`, papel: 'factor' }, rotD: `${c.d} ${c.ctx ? c.ctx.u : 'm'}`, nota: ESCALA }, o));
  const reflejo = {
    id: 'reflejo',
    titulo: 'Reflejar para enderezar el camino',
    pregunta: '¿Dónde conviene tocar el río?',
    temas: ['Recorridos mínimos con reflejos y simetrías'],
    pieza: PZ,
    aprendizaje: 'Para ir de A a B tocando una recta, se refleja B: el camino más corto es la recta de A a ese reflejo.',
    actividad: 'Mover el punto del río donde se llena el balde y medir el camino.',
    lee: {
      tarjetas: [
        { titulo: 'El balde de agua', texto: 'Rosa sale de su casa, la casa A, llena un balde en el río y lo lleva a su chacra, la chacra B. Camina en línea recta de un punto a otro y quiere caminar lo menos posible.',
          pieza: PZ, dibujo: fig({ escena: 'rio', a: 30, b: 60, d: 120, x: null }) },
        { titulo: 'Las letras', texto: ['En esta idea, ', A, ' y ', B, ' son lo que distan del río la casa y la chacra, d la distancia entre sus pies (el pie es el punto de la orilla justo frente a cada una) y ', L, ' el largo del camino.'] },
        { titulo: 'Cada tramo', texto: 'Cada tramo del camino es la hipotenusa de un triángulo rectángulo: un cateto va a lo largo del río y el otro, hacia el río. Se mide con Pitágoras.' },
        { titulo: 'Qué mirar al jugar', texto: 'Mueve el punto donde Rosa toca el río. Mira cuánto mide cada tramo y cuánto mide el camino entero.' },
      ],
    },
    juega: {
      pieza: PZ,
      consigna: 'La casa A está a 30 m del río y la chacra B, a 60 m. Elige dónde Rosa llena el balde.',
      mision: {
        texto: 'Busca el punto del río que hace más corto el camino.',
        logrado: v => v.x === SOL_J6[0],
        bien: ['El camino mide 150 m, el menor. Los dos tramos salen igual de inclinados.'],
      },
      voz: 'Un tramo se acorta y el otro se alarga.',
      leyenda: [
        { s: A, t: 'lo que dista la casa A del río' },
        { s: B, t: 'lo que dista la chacra B del río' },
        { s: 'd', t: 'el tramo de orilla entre A y B' },
        { s: L, t: 'el largo del camino' },
      ],
      controles: [{ id: 'x', etiqueta: 'Toca el río a (m del pie de A)', min: 0, max: 120, paso: 10, inicio: 0, decimales: 0, color: 'c-i' }],
      dibujo: v => dibujoJ6(v),
      lectura: v => { const [t1, t2] = tramos6(v.x); return entero(t1) && entero(t2) ? [L, ` = ${f0(t1)} + ${f0(t2)} = ${f0(t1 + t2)} m`] : [L, ` ≈ ${f1(t1)} + ${f1(t2)} ≈ ${f1(t1 + t2)} m`]; },
      minimo: 3,
    },
    predice: {
      pregunta: 'Ahora la casa A está a 20 m del río y la chacra B, a 60 m, del mismo lado; sus pies en la orilla distan 80 m. ¿A cuántos metros del pie de A conviene tocar el río?',
      datos: ['a = 20 m, b = 60 m, d = 80 m.'],
      voz: '¿Más cerca de la casa o de la chacra?',
      opciones: [
        { id: 'medio', texto: 'A 40 m, en el medio', error: 'RMP227', siFuera: 'El punto medio sirve cuando A y B están igual de lejos del río. Aquí la chacra está tres veces más lejos que la casa.' },
        { id: 'frente', texto: 'A 0 m, frente a la casa', error: 'RMP228', siFuera: 'Ir derecho al río acorta el primer tramo, pero alarga mucho el segundo: el total crece.' },
        { id: 'c', texto: 'A 20 m', correcta: true },
        { id: 'reves', texto: 'A 60 m', error: 'RMP229', siFuera: 'Partir los 80 m en partes como 20 y 60 es buena idea, pero al revés: el punto queda más cerca de la casa, que está más cerca del río.' },
      ],
      dibujo: fig({ escena: 'rio', a: 20, b: 60, d: 80, x: null, rotA: { t: '20 m', papel: 'dato' }, rotB: { t: '60 m', papel: 'factor' }, rotD: '80 m', nota: ESCALA }),
      revelar: fig({ escena: 'rio', a: 20, b: 60, d: 80, x: 20, reflejo: 0, papelL: 'seguro', rotA: { t: '20 m', papel: 'dato' }, rotB: { t: '60 m', papel: 'factor' }, rotD: '80 m', nota: [{ t: 'Se toca a 20 m del pie de A', papel: 'seguro' }] }),
      coincide: 'Coincide: la recta de A al reflejo de B cruza el río a 20 m del pie de A. Los 80 m se parten como 20 y 60.',
      noCoincide: 'Revisemos con el reflejo de B: el camino más corto es una recta.',
    },
    mira: {
      haz: ['Refleja B en el río', 'Traza la recta', 'Mide el camino', 'Mira con dos rectas'],
      pieza: PZ,
      datos: { escena: 'rio', a: 20, b: 60, d: 80, x: 20, reflejo: 1, rotA: { t: 'a = 20 m', papel: 'dato' }, rotB: { t: 'b = 60 m', papel: 'factor' }, rotD: 'd = 80 m' },
      voz: 'El reflejo vuelve recto el camino.',
      pasos: [
        { estado: { corte: 0 }, texto: 'Un camino de A al río y del río a B tiene dos tramos. Quebrado así, no se ve cuál es el más corto.' },
        { estado: { corte: 1 }, texto: 'Se refleja B en el río: B′ queda 60 m al otro lado de la orilla. Desde cualquier punto del río, ir a B o a B′ mide lo mismo.' },
        { estado: { corte: 1 }, texto: 'De A a B′, el camino más corto es la recta. Cruza el río donde conviene tocarlo: los 80 m se parten como 20 y 60.', ecuacion: ['80 × 20 ÷ (20 + 60) = 20'] },
        { estado: { corte: 1 }, texto: 'El camino mide lo mismo que la recta de A a B′, que tiene 80 m a lo largo y 20 + 60 = 80 m hacia abajo.', ecuacion: [L, ' = ', raiz(80, 80), ' ≈ ', F('113,1'), ' m'] },
        { estado: { corte: 1 }, texto: 'Si el camino tiene que tocar dos rectas, como el río y un camino, se refleja una vez por cada recta y se traza la recta entre los reflejos.' },
      ],
    },
    regla: {
      texto: 'Para ir de A a B tocando una recta, se refleja B al otro lado: cada camino hasta B mide lo mismo que hasta B′. El más corto es la recta de A a B′. Su largo sale con Pitágoras: d a lo largo y a más b hacia abajo. Con dos rectas, se refleja en cada una.',
      ecuacion: [L, ' = ', raiz(80, 80), ' ≈ ', F('113,1'), ' m'],
      dibujo: fig({ escena: 'rio', a: 20, b: 60, d: 80, x: 20, reflejo: 0, rotA: { t: 'a = 20 m', papel: 'dato' }, rotB: { t: 'b = 60 m', papel: 'factor' }, rotD: 'd = 80 m' }),
      condicion: 'A y B están del mismo lado de la recta y se puede tocar cualquier punto de ella; si están en lados opuestos, no hace falta reflejar: la recta de A a B ya la cruza.',
      voz: 'Refleja, traza la recta y mide.',
    },
    // En el mundo (docs/teoria.md, 4k). Herón de Alejandría, Catóptrica (siglo I): la luz que se refleja en un espejo
    // sigue el camino más corto entre el objeto y el ojo; de ahí sale que entra y sale igual de inclinada (Britannica,
    // «Heron of Alexandria»; MacTutor). Usa la regla de la idea (reflejar y trazar la recta). Sin los números de la
    // Predice (20, 60, 80).
    mundo: {
      hecho: 'La luz del espejo va por el camino más corto',
      parrafos: [
        'Hace unos dos mil años, Herón de Alejandría estudió en su libro Catóptrica cómo rebota la luz en un espejo. Mostró que el camino que rebota en el espejo y une una lámpara con el ojo es, de todos los posibles, el más corto.',
        'Por eso la luz sale del espejo con la misma inclinación con que llegó, igual que los dos tramos del camino al río. Y por eso el ojo ve la lámpara como si estuviera detrás del espejo, justo en su reflejo.',
      ],
      pregunta: {
        texto: 'Una lámpara está a 3 m del piso y el ojo de alguien, a 1,5 m; del punto bajo la lámpara a esa persona hay 6 m. ¿A cuánto de ese punto rebota la luz en un espejo del piso?',
        opciones: [
          { id: 'c', texto: 'A 4 m', correcta: true },
          { id: 'medio', texto: 'A 3 m, en el medio', error: 'RMP227', siFuera: 'El medio sirve si la lámpara y el ojo están a la misma altura; aquí la lámpara está más alta.' },
          { id: 'reves', texto: 'A 2 m', error: 'RMP229', siFuera: 'Repartir los 6 m según las alturas es la idea, pero al revés: el rebote queda más lejos de la lámpara, que está más alta.' },
        ],
        porque: 'El reflejo de la lámpara queda 3 m bajo el piso; la recta al ojo parte los 6 m como 3 y 1,5: a 6 × 3 ÷ 4,5 = 4 m del punto bajo la lámpara.',
      },
      fuente: 'Herón de Alejandría, Catóptrica (siglo I); Encyclopaedia Britannica, «Heron of Alexandria».',
    },
    ejemplos: null,
    resuelve: {
      pieza: PZ,
      generar(s) {
        const r = azar(s + 900), tipo = s % 3;
        if (tipo === 0) {
          const c = casoLargo(r);
          return {
            enunciado: enunLargo(c), datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], dibujo: figRio(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden L, el camino más corto de A al río y a B.' },
              { tipo: 'datos', texto: `a = ${c.a}, b = ${c.b} y d = ${c.d}, en ${c.ctx.u}.` },
              { tipo: 'regla', texto: `Se refleja B: B′ queda ${c.b} ${c.ctx.u} al otro lado. El camino más corto mide lo mismo que la recta de A a B′.` },
              { tipo: 'cuentas', texto: `La recta tiene ${c.d} a lo largo y ${c.a} + ${c.b} = ${c.a + c.b} hacia abajo.`, ecuacion: [L, ' = ', raiz(c.d, c.a + c.b), ' = ', F(`${num(c.L)} ${c.ctx.u}`)],
                dibujo: figRio(c, { x: c.d * c.a / (c.a + c.b), reflejo: 0, papelL: 'seguro' }) },
              { tipo: 'sentido', texto: `Es más que la recta de A a B (${num(Math.round(c.recta * 10) / 10)} ${c.ctx.u}), que no toca el río: tiene sentido.` },
            ],
            respuesta: [L, ' = ', F(`${num(c.L)} ${c.ctx.u}`)],
          };
        }
        if (tipo === 1) {
          const c = casoPunto(r);
          return {
            enunciado: enunPunto(c), datos: [D_LETRAS6, D_PIE, D_REFLEJO], dibujo: figRio(c),
            pasos: [
              { tipo: 'pide', texto: 'Piden dónde se toca el río, medido desde el pie de A.' },
              { tipo: 'datos', texto: `a = ${c.a}, b = ${c.b} y d = ${c.d}, en ${c.ctx.u}.` },
              { tipo: 'regla', texto: 'La recta de A al reflejo de B cruza el río y forma dos triángulos parecidos: parte d en dos tramos como a y b.' },
              { tipo: 'cuentas', texto: `El tramo del lado de A es la parte ${c.a} de ${c.a + c.b}.`, ecuacion: [`${c.d} × ${c.a} ÷ ${c.a + c.b} = `, F(`${num(c.x)} ${c.ctx.u}`)],
                dibujo: figRio(c, { x: c.x, reflejo: 0, papelL: 'seguro' }) },
              { tipo: 'sentido', texto: `Queda más cerca del pie de A, porque A está ${c.a < c.b ? 'más cerca' : 'más lejos'} del río${c.a < c.b ? '' : ': ahora el punto se corre hacia B'}.` },
            ],
            respuesta: [F(`a ${num(c.x)} ${c.ctx.u} del pie de A`)],
          };
        }
        const c = casoOrillas(r);
        return {
          enunciado: enunOrillas(c, true), datos: datosOrillas(c), dibujo: figRio(c, { calle: c.w, x: null, nota: ESCALA }),
          pasos: [
            { tipo: 'pide', texto: 'Piden el recorrido más corto que toca el río y el camino.' },
            { tipo: 'datos', texto: `a = ${c.a} m, b = ${c.b} m, d = ${c.d} m, y ${c.w} m entre el río y el camino.` },
            { tipo: 'regla', texto: 'Hay que tocar dos rectas: se refleja A en el río y B en el camino, y se mide la recta entre los dos reflejos.' },
            { tipo: 'cuentas', texto: `El reflejo de A queda ${c.a} m bajo el río; el de B, ${c.w - c.b} m sobre el camino. Hacia arriba son ${c.a} + ${c.w} + ${c.w - c.b} = ${c.a + 2 * c.w - c.b} m.`,
              ecuacion: [L, ' = ', raiz(c.d, c.a + 2 * c.w - c.b), ' = ', F(`${num(c.L)} m`)] },
            { tipo: 'sentido', texto: `Es más que con un solo reflejo (${num(Math.round(c.unaVez * 10) / 10)} m), porque ahora también hay que llegar al camino.` },
          ],
          respuesta: [L, ' = ', F(`${num(c.L)} m`)],
        };
      },
    },
    ahoraTu: {
      pieza: PZ,
      voz: 'Refleja y traza la recta.',
      generar(s) {
        const r = azar(s), tipo = s % 3;
        if (tipo === 0) {
          const { c, ops } = conOpciones(() => casoLargo(r), opcionesLargo);
          return { pregunta: enunLargo(c), datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], dibujo: figRio(c), opciones: ops,
            solucion: { texto: `Se refleja B; la recta de A a B′ tiene ${c.d} a lo largo y ${c.a + c.b} hacia abajo.`, ecuacion: [L, ' = ', raiz(c.d, c.a + c.b), ' = ', F(`${num(c.L)} ${c.ctx.u}`)] } };
        }
        if (tipo === 1) {
          const { c, ops } = conOpciones(() => casoPunto(r), opcionesPunto);
          return { pregunta: enunPunto(c), datos: [D_LETRAS6, D_PIE, D_REFLEJO], dibujo: figRio(c), opciones: ops,
            solucion: { texto: `La recta de A a B′ parte ${c.d} ${c.ctx.u} como ${c.a} y ${c.b}.`, ecuacion: [`${c.d} × ${c.a} ÷ ${c.a + c.b} = `, F(`${num(c.x)} ${c.ctx.u}`)] } };
        }
        const { c, ops } = conOpciones(() => casoOrillas(r), opcionesOrillas);
        return { pregunta: enunOrillas(c), datos: datosOrillas(c), dibujo: figRio(c, { calle: c.w, x: null, nota: ESCALA }), opciones: ops,
          solucion: { texto: `Se refleja A en el río y B en el camino: hacia arriba quedan ${c.a + 2 * c.w - c.b} m.`, ecuacion: [L, ' = ', raiz(c.d, c.a + 2 * c.w - c.b), ' = ', F(`${num(c.L)} m`)] } };
      },
    },
  };

  // ---------- Ejemplos resueltos de «Reflejar para enderezar el camino» ----------
  // La figura tiene los puntos A y B: los resueltos nombran las alternativas por su valor (docs/etapa3/decisiones.md).
  // Comprobados al cargar y aparte en scratchpad e11/rm/ejemplos.py: 1 → 100 · 2 → 45 · 3 → 30 · 4 → 50 · 5 → 30 ·
  // 6 → 5 · 7 → 25 · 8 → 6,5 · 9 → 100 · 10 → 91 · 11 → 20 (C) · 12 → 100 (E) · 13 → 24 (A) · 14 → 40 (B) · 15 → 15 (D).
  if (Math.hypot(60, 80) !== 100 || Math.hypot(4, 3) !== 5 || 100 * 15 / 60 !== 25 || 90 * 20 / 60 !== 30 || Math.hypot(40, 30) !== 50
    || Math.abs(24 + Math.hypot(48, 40) - Math.hypot(48, 64) - 6.48) > 0.01 || Math.hypot(60, 80) !== 100 || Math.hypot(84, 35) !== 91
    || Math.hypot(12, 16) !== 20 || Math.hypot(80, 60) !== 100 || 96 * 12 / 48 !== 24 || Math.hypot(32, 24) !== 40 || Math.hypot(9, 12) !== 15) throw new Error('ejemplos de la idea 6');
  const rio = (a, b, d, u, o = {}) => fig(Object.assign({ escena: 'rio', a, b, d, x: null, rotA: { t: `${a} ${u}`, papel: 'dato' }, rotB: { t: `${b} ${u}`, papel: 'factor' }, rotD: `${d} ${u}`, nota: ESCALA }, o));
  const EJEMPLOS_REF = [
    ejemplo({ nivel: 1, titulo: 'El camino más corto', caso: 'largo|60|30|50',
      enunciado: 'La casa A está a 30 m de un río recto y la chacra B, a 50 m, del mismo lado; sus pies distan 60 m. ¿Cuánto mide el camino más corto de A al río y a B?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(30, 50, 60, 'm'),
      solucion: [{ texto: 'Se refleja B; la recta de A a B′ tiene 60 m a lo largo y 30 + 50 = 80 m hacia abajo.', ecuacion: [L, ' = ', raiz(60, 80), ' = ', F('100'), ' m'] }],
      respuesta: [L, ' = ', F('100 m')] }),
    ejemplo({ nivel: 1, titulo: 'Dónde queda el reflejo', caso: 'reflejo|45',
      enunciado: 'La chacra B está a 45 m de la orilla de un río recto. ¿A qué distancia de la orilla, y de qué lado, queda su reflejo B′?',
      datos: [D_REFLEJO],
      solucion: [{ texto: 'El reflejo queda al otro lado del río, a la misma distancia de la orilla.', ecuacion: ['B′: ', F('45 m'), ' al otro lado'] }],
      respuesta: [F('45 m al otro lado del río')] }),
    ejemplo({ nivel: 1, titulo: 'Igual de lejos', caso: 'punto|60|40|40',
      enunciado: 'Una casa y una chacra están a 40 m de un río recto, del mismo lado, y sus pies distan 60 m. ¿A qué distancia del pie de la casa conviene tocar el río?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO], figura: rio(40, 40, 60, 'm'),
      solucion: [{ texto: 'Como las dos están igual de lejos del río, la recta al reflejo cruza justo en el medio.', ecuacion: ['60 ÷ 2 = ', F('30')] }],
      respuesta: [F('a 30 m del pie de la casa')] }),
    ejemplo({ nivel: 1, titulo: 'La recta de A a B′', caso: 'recta|40|30',
      enunciado: 'Del punto A al reflejo B′ hay 40 m a lo largo del río y 30 m hacia el otro lado. ¿Cuánto mide la recta de A a B′?',
      datos: [D_PIT],
      solucion: [{ texto: 'La recta es la hipotenusa de un triángulo de catetos 40 y 30.', ecuacion: [L, ' = ', raiz(40, 30), ' = ', F('50'), ' m'] }],
      respuesta: [L, ' = ', F('50 m')] }),
    ejemplo({ nivel: 1, titulo: 'Más cerca de la casa', caso: 'punto|90|20|40',
      enunciado: 'La casa A está a 20 m de un río recto y la chacra B, a 40 m, del mismo lado; sus pies distan 90 m. ¿A qué distancia del pie de A conviene tocar el río?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO], figura: rio(20, 40, 90, 'm'),
      solucion: [{ texto: 'La recta de A a B′ parte los 90 m como 20 y 40: un tercio para el lado de A.', ecuacion: ['90 × 20 ÷ 60 = ', F('30')] }],
      respuesta: [F('a 30 m del pie de A')] }),
    ejemplo({ nivel: 2, titulo: 'Dos pueblos y el río', caso: 'largo|4|1|2',
      enunciado: 'El pueblo A está a 1 km de un río recto y el pueblo B, a 2 km, del mismo lado; sus pies distan 4 km. ¿Cuánto mide el camino más corto de A al río y a B?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(1, 2, 4, 'km'),
      solucion: [{ texto: 'Se refleja B: la recta de A a B′ tiene 4 km a lo largo y 1 + 2 = 3 km hacia abajo.', ecuacion: [L, ' = ', raiz(4, 3), ' = ', F('5'), ' km'] }],
      respuesta: [L, ' = ', F('5 km')] }),
    ejemplo({ nivel: 2, titulo: 'El punto con otros números', caso: 'punto|100|15|45',
      enunciado: 'La casa A está a 15 m de un río recto y el corral B, a 45 m, del mismo lado; sus pies distan 100 m. ¿A qué distancia del pie de A conviene tocar el río?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO], figura: rio(15, 45, 100, 'm'),
      solucion: [{ texto: 'Los triángulos a cada lado del punto son parecidos: los 100 m se parten como 15 y 45.', ecuacion: ['15 + 45 = 60'] },
        { texto: 'Al lado de A le toca la parte 15 de 60.', ecuacion: ['100 × 15 ÷ 60 = ', F('25')] }],
      respuesta: [F('a 25 m del pie de A')] }),
    ejemplo({ nivel: 2, titulo: 'Cuánto se ahorra', caso: 'ahorro|48|24|40',
      enunciado: 'La casa A está a 24 m del río y la chacra B, a 40 m; sus pies distan 48 m. ¿Cuánto más se camina yendo derecho al río desde A que por el camino más corto?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(24, 40, 48, 'm', { x: 0 }),
      solucion: [{ texto: 'Derecho al río: 24 m y luego √(48² + 40²) ≈ 62,48 m, en total unos 86,48 m.', ecuacion: ['24 + ', raiz(48, 40), ' ≈ 86,48'] },
        { texto: 'El más corto mide √(48² + 64²) = 80 m.', ecuacion: ['86,48 − 80 ≈ ', F('6,5')] }],
      respuesta: [F('unos 6,5 m más')] }),
    ejemplo({ nivel: 2, titulo: 'De lados opuestos', caso: 'opuestos|60|30|50',
      enunciado: 'La casa A está a 30 m de un río recto y la chacra B, a 50 m, pero en la otra orilla; sus pies distan 60 m. Sin contar el ancho del río, ¿cuánto mide el camino más corto?',
      datos: [D_PIE, D_PIT],
      solucion: [{ texto: 'Están en lados opuestos: la recta de A a B ya cruza el río, y no hace falta reflejar.', ecuacion: [L, ' = ', raiz(60, 80), ' = ', F('100'), ' m'] }],
      respuesta: [L, ' = ', F('100 m')] }),
    ejemplo({ nivel: 2, titulo: 'Río y camino', caso: 'dos|84|5|10|20',
      enunciado: 'Entre un río y un camino paralelos, a 20 m, están la casa A, a 5 m del río, y la chacra B, a 10 m. ¿Cuánto mide lo más corto de A al río, al camino y a B?',
      datos: ['d = 84 m: la distancia entre A y B a lo largo.', D_REFLEJO, D_PIT],
      solucion: [{ texto: 'Se refleja A en el río (5 m abajo) y B en el camino (10 m arriba). Entre los reflejos hay 5 + 20 + 10 = 35 m hacia arriba.', ecuacion: ['5 + 20 + 10 = 35'] },
        { texto: 'La recta entre los reflejos es el recorrido.', ecuacion: [L, ' = ', raiz(84, 35), ' = ', F('91'), ' m'] }],
      respuesta: [L, ' = ', F('91 m')] }),
    // Nivel 3 (tipo examen). Letras de la correcta: C, E, A, B, D. Las alternativas se nombran por su valor.
    ejemplo({ nivel: 3, titulo: 'La tubería al río', caso: 'largo|12|6|10', letra: 'C',
      enunciado: 'Una tubería va de la bomba A, a 6 km de un río recto, hasta el río y de allí al tanque B, a 10 km, del mismo lado; sus pies distan 12 km. ¿Cuánto mide, como mínimo, la tubería?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(6, 10, 12, 'km'),
      alternativas: ['12,6 km', '28 km', '20 km', '20,1 km', '16 km'], correcta: '20 km',
      solucion: [{ texto: 'Se refleja B: la recta de A a B′ tiene 12 km a lo largo y 6 + 10 = 16 km hacia abajo.', ecuacion: [L, ' = ', raiz(12, 16), ' = ', F('20'), ' km'] }],
      explica: '12,6 km es la recta de A a B, que no toca el río; 28 km suma 6, 10 y 12; 20,1 km toca el río en el medio; 16 km es solo la parte hacia abajo.',
      respuesta: [L, ' = ', F('20 km')] }),
    ejemplo({ nivel: 3, titulo: 'Tocar el río y el camino', caso: 'dos|80|10|30|40', letra: 'E',
      enunciado: 'Entre un río y un camino paralelos, a 40 m, están la casa A y la chacra B. ¿Cuánto mide lo más corto de A al río, al camino y a B?',
      datos: ['A está a 10 m del río y B, a 30 m.', 'd = 80 m: la distancia entre A y B a lo largo.', D_REFLEJO, D_PIT],
      alternativas: ['89,4 m', '82,5 m', '80 m', '120 m', '100 m'], correcta: '100 m',
      solucion: [{ texto: 'Se refleja A en el río (10 m abajo) y B en el camino (10 m arriba del camino). Entre los reflejos hay 10 + 40 + 10 = 60 m.', ecuacion: ['10 + 40 + 10 = 60'] },
        { texto: 'La recta entre los reflejos es el recorrido.', ecuacion: [L, ' = ', raiz(80, 60), ' = ', F('100'), ' m'] }],
      explica: '89,4 m refleja una sola vez, en el río; 82,5 m es la recta de A a B; 80 m mide solo a lo largo; 120 m suma 80 y 40.',
      respuesta: [L, ' = ', F('100 m')] }),
    ejemplo({ nivel: 3, titulo: 'Dónde poner la bomba', caso: 'punto|96|12|36', letra: 'A',
      enunciado: 'Una bomba en la orilla de un río llevará agua del pozo A, a 12 m del río, al tanque B, a 36 m, con la menor tubería; sus pies distan 96 m. ¿Dónde va la bomba?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO], figura: rio(12, 36, 96, 'm'),
      alternativas: ['24 m', '48 m', '72 m', '32 m', '12 m'], correcta: '24 m',
      solucion: [{ texto: 'La recta de A al reflejo de B parte los 96 m como 12 y 36: un cuarto para el lado de A.', ecuacion: ['96 × 12 ÷ 48 = ', F('24')] }],
      explica: '48 m es el punto medio; 72 m reparte al revés; 32 m usa 96 ÷ 3; 12 m copia la distancia de A al río.',
      respuesta: [F('a 24 m del pie de A')] }),
    ejemplo({ nivel: 3, titulo: 'El paseo por la orilla', caso: 'largo|32|9|15', letra: 'B',
      enunciado: 'Ana va de su casa A, a 9 m de un río recto, a la orilla y luego al kiosco B, a 15 m, del mismo lado; sus pies distan 32 m. ¿Cuánto camina, como mínimo?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(9, 15, 32, 'm'),
      alternativas: ['32,6 m', '40 m', '56 m', '40,3 m', '24 m'], correcta: '40 m',
      solucion: [{ texto: 'Se refleja B: la recta de A a B′ tiene 32 m a lo largo y 9 + 15 = 24 m hacia abajo.', ecuacion: [L, ' = ', raiz(32, 24), ' = ', F('40'), ' m'] }],
      explica: '32,6 m es la recta de A a B, sin tocar la orilla; 56 m suma 9, 15 y 32; 40,3 m toca la orilla en el medio; 24 m es solo la parte hacia abajo.',
      respuesta: [L, ' = ', F('40 m')] }),
    ejemplo({ nivel: 3, titulo: 'De la casa al corral', caso: 'largo|9|3|9', letra: 'D',
      enunciado: 'Un pastor va de su casa A, a 3 km de un río recto, al río y luego al corral B, a 9 km, del mismo lado; sus pies distan 9 km. ¿Cuánto camina, como mínimo?',
      datos: [D_LETRAS6, D_PIE, D_REFLEJO, D_PIT], figura: rio(3, 9, 9, 'km'),
      alternativas: ['10,8 km', '21 km', '15,5 km', '15 km', '12 km'], correcta: '15 km',
      solucion: [{ texto: 'Se refleja B: la recta de A a B′ tiene 9 km a lo largo y 3 + 9 = 12 km hacia abajo.', ecuacion: [L, ' = ', raiz(9, 12), ' = ', F('15'), ' km'] }],
      explica: '10,8 km es la recta de A a B; 21 km suma 3, 9 y 9; 15,5 km toca el río en el medio; 12 km es solo la parte hacia abajo.',
      respuesta: [L, ' = ', F('15 km')] }),
  ];
  reflejo.ejemplos = EJEMPLOS_REF;
  juntar('reflejo', EJEMPLOS_REF, ['largo|120|30|60', 'punto|80|20|60']);

  // ---------- Laboratorio (juego libre) ----------
  // Mesa «El camino que se despliega» (Mesa 7, 22 dic 2026): tres situaciones en el espacio donde se elige x y se busca el
  // menor camino o la mayor caja. Todo sale de nucleo/caminos3d.js: figura, lectura y retos usan el mismo número.
  const caminos = () => (typeof module === 'object' && module.exports ? require('../../../nucleo/caminos3d.js') : self.Caminos3d);
  const c3 = val => caminos().escena(val);
  const mejor3 = (val, caso) => val.caso === caso && c3(val).esOptimo;
  const laboratorio = [{
    id: 'despliegue-3d', titulo: 'El camino que se despliega', pieza: 'rm-despliegue-3d',
    consigna: 'Elige un caso: se despliega y se arma solo. Cambia x, por dónde cruza el camino o cuánto se corta, y busca lo mejor.',
    controles: [
      { id: 'caso', etiqueta: 'Caso', opciones: [{ valor: 'cuarto', texto: 'Araña y mosca' }, { valor: 'lata', texto: 'Hormiga en la lata' }, { valor: 'caja', texto: 'Caja sin tapa' }], inicio: 'cuarto' },
      { id: 'x', etiqueta: 'x', color: 'c-i', min: 0.5, max: 8, paso: 0.5, inicio: 6, decimales: 1 },
      { id: 'u', etiqueta: 'Desplegado', min: 0, max: 1, paso: 0.05, inicio: 0, decimales: 2, auto: { velocidad: 0.2, modo: 'rebota' } },
    ],
    dibujo: val => ({ datos: c3(val).datos, estado: {} }),
    lectura: val => { const r = c3(val), l = 18 - 2 * r.x;
      return r.caso === 'caja' ? ['Volumen: ', `${f0(l)} × ${f0(l)} × `, I(f1(r.x)), ' = ', F(`${f1(r.valor)} cm³`)] : ['Camino: ', L, Math.abs(r.valor - Math.round(r.valor * 100) / 100) < 1e-9 ? ' = ' : ' ≈ ', F(`${f2(r.valor)} ${r.caso === 'lata' ? 'cm' : 'm'}`)]; },
    invitaciones: [
      { texto: 'Encuentra el camino más corto de la araña a la mosca.', logrado: val => mejor3(val, 'cuarto'),
        bien: 'Mide 10 m. Con la pared tendida junto al piso, el camino es una sola recta.', pista: 'Pausa con el cuarto desplegado y mueve x hasta que el camino no se quiebre.' },
      { texto: 'Lleva a la hormiga hasta la miel por el camino más corto.', logrado: val => mejor3(val, 'lata'),
        bien: 'Mide 15 cm. En la lata se ve curvo, pero en la etiqueta abierta es recto.', pista: 'Abre la etiqueta y busca que el camino quede recto.' },
      { texto: 'Guarda dos caminos distintos de la hormiga que midan lo mismo.',
        logrado: (val, gs) => val.caso === 'lata' && gs.some(q => q.caso === 'lata' && q.x === val.x) && gs.some(q => q.caso === 'lata' && q.x !== val.x && Math.abs(c3(q).valor - c3(val).valor) < 1e-9),
        bien: 'Las dos alturas suman 9 cm: una queda tan lejos del punto medio como la otra.', pista: 'Guarda un camino que cruce bajo y busca otro que cruce alto.' },
      { texto: 'Corta el cartón para armar la caja de mayor volumen.', logrado: val => mejor3(val, 'caja'),
        bien: 'Son 432 cm³. Con menos corte queda muy baja; con más corte, muy angosta.', pista: 'Prueba cortes pequeños y mira cuándo el volumen deja de crecer.' },
      { texto: 'Arma una caja de más de 400 cm³ que no sea la mayor.', logrado: val => val.caso === 'caja' && c3(val).valor > 400 && !c3(val).esOptimo,
        bien: 'Cerca del máximo, el volumen cambia poco aunque cambie el corte.', pista: 'Prueba cortes un poco menores o un poco mayores que el mejor.' },
    ],
  }];

  // ---------- Glosario ----------
  // Las palabras que esta unidad estrena en el curso, de 2 a 3 por idea, con «simple» y tres ejemplos que no traen la
  // respuesta de ninguna predicción. «Cota», «producto», «perímetro» y «dominó» ya los define el curso.
  const GLOSARIO = [
    { termino: 'optimizar', def: 'Buscar el mejor valor posible de algo: el mayor o el menor, según lo que se pida.',
      formas: ['optimizar', 'optimiza', 'optimizan'], simple: 'Buscar lo mejor que se puede lograr.',
      ejemplos: ['Gastar lo menos posible en el pasaje es optimizar el gasto.', 'Elegir el camino más corto a la escuela es optimizar.', 'Acomodar la mochila para que entre todo también es optimizar.'] },
    { termino: 'capacidad', def: 'Lo más que cabe o aguanta algo: asientos de un vehículo, kilos de un ascensor, litros de un balde.',
      formas: ['capacidad', 'capacidades'], simple: 'Lo más que cabe en algo.',
      ejemplos: ['Una combi de 15 asientos tiene capacidad para 15 pasajeros.', 'Un balde de 10 litros no aguanta 12.', 'Un ascensor dice su capacidad en personas y en kilos.'] },
    { termino: 'redondear hacia arriba', def: 'Pasar al entero siguiente cuando una división no sale exacta, porque lo que sobra también necesita su lugar.',
      formas: ['redondear hacia arriba', 'redondea hacia arriba', 'redondeado hacia arriba'], simple: 'Pasar al número entero siguiente si sobra algo.',
      ejemplos: ['3,2 bandejas se redondea hacia arriba a 4 bandejas.', '25 alumnos en mesas de 6: 4,17, o sea 5 mesas.', 'Si sale exacto, como 4,0, no se redondea.'] },
    { termino: 'voto válido', def: 'Voto marcado por una sola opción; los votos en blanco y los nulos no son válidos y no se reparten.',
      formas: ['voto válido', 'votos válidos'], simple: 'El voto que cuenta para alguna lista.',
      ejemplos: ['Una cédula marcada solo por la lista B es un voto válido.', 'Una cédula sin marcar es voto en blanco, no válido.', 'Una cédula con dos listas marcadas es nula.'] },
    { termino: 'restricción', def: 'Condición que limita lo que se puede elegir, como «al menos uno de cada clase» o «todos distintos».',
      formas: ['restricción', 'restricciones'], simple: 'Una condición que el reparto tiene que cumplir.',
      ejemplos: ['«Cada niño recibe al menos dos» es una restricción.', '«No hay dos iguales» también lo es.', '«Lados en metros enteros» limita los rectángulos posibles.'] },
    { termino: 'área', simbolo: 'S', medida: 'm²', def: 'Lo que mide una superficie: cuántos cuadrados de 1 m de lado caben en ella.',
      formas: ['área', 'áreas'], simple: 'Cuánto espacio hay adentro de una figura plana.',
      ejemplos: ['Un rectángulo de 3 m por 4 m tiene 12 m² de área.', 'Un cuadrado de 5 m de lado tiene 25 m².', 'Dos terrenos con el mismo borde pueden tener áreas distintas.'] },
    { termino: 'suma fija', def: 'Un total que no cambia aunque cambien sus partes: si una parte crece, la otra se achica lo mismo.',
      formas: ['suma fija', 'total fijo'], simple: 'Un total que no cambia, aunque cambien las partes.',
      ejemplos: ['Con 10 soles para dos cosas: si una cuesta 4, la otra 6.', 'Dos números que suman 20: 5 y 15, o 9 y 11.', 'Las horas del día suman 24, se repartan como se repartan.'] },
    { termino: 'recaudación', simbolo: 'R', medida: 'S/', def: 'Dinero total que se junta al vender: el precio de cada cosa por las cosas vendidas.',
      formas: ['recaudación', 'recaudaciones', 'recauda', 'recaudar', 'recaudado'], simple: 'Todo el dinero que se junta vendiendo.',
      ejemplos: ['30 helados a S/ 2 recaudan S/ 60.', 'En una rifa, 50 boletos a S/ 5 recaudan S/ 250.', 'Si se venden menos, la recaudación puede bajar aunque el precio suba.'] },
    { termino: 'punto medio', def: 'El número o el punto que queda justo a la mitad entre otros dos, a la misma distancia de ambos.',
      formas: ['punto medio'], simple: 'Lo que queda justo en la mitad entre dos.',
      ejemplos: ['Entre 4 y 10, el punto medio es 7.', 'Entre −2 y 6, el punto medio es 2.', 'El punto medio de una cuadra de 100 m está a 50 m.'] },
    { termino: 'simétrica', def: 'Que se ve igual a los dos lados de una línea, como doblada sobre ella.',
      formas: ['simétrica', 'simétricas', 'simétrico', 'simétricos'], simple: 'Igual a los dos lados, como en un espejo.',
      ejemplos: ['Una mariposa es simétrica: sus dos alas se ven iguales.', 'La letra A es simétrica respecto de una línea vertical.', 'Si 3 y 9 dan lo mismo, la cuenta es simétrica alrededor de 6.'] },
    { termino: 'casilla tapada', def: 'Casilla de un tablero que tiene algo encima y que ninguna pieza puede usar.',
      formas: ['casilla tapada', 'casillas tapadas'], simple: 'Una casilla que ya no se puede usar.',
      ejemplos: ['Una moneda sobre una casilla la deja tapada.', 'Un tablero de 3 × 3 con el centro tapado deja 8 libres.', 'Una ficha no puede ir encima de una casilla tapada.'] },
    { termino: 'casillas vecinas', def: 'Dos casillas que comparten un lado entero (no solo una esquina).',
      formas: ['casillas vecinas', 'vecinas'], simple: 'Dos casillas pegadas por un lado.',
      ejemplos: ['En una fila, cada casilla es vecina de la de al lado.', 'Dos casillas que solo se tocan en una esquina no son vecinas.', 'Una casilla del centro tiene cuatro vecinas.'] },
    { termino: 'reflejo', def: 'Copia de espejo de un punto: queda al otro lado de una recta, a la misma distancia de ella.',
      formas: ['reflejo', 'reflejos', 'reflejar', 'refleja', 'reflejando'], simple: 'La copia de espejo al otro lado de una línea.',
      ejemplos: ['Un punto a 3 m de una pared tiene su reflejo 3 m detrás de ella.', 'Tu reflejo en el espejo parece estar detrás del vidrio.', 'El reflejo de un árbol en un lago queda de cabeza.'] },
    { termino: 'pie', def: 'En una recta, el punto más cercano a otro punto que está fuera de ella: el que queda justo enfrente.',
      formas: ['pie', 'pies'], simple: 'El punto de la orilla justo frente a algo.',
      ejemplos: ['El pie de la casa es el punto de la orilla al que se llega bajando derecho desde la casa.', 'Entre los pies de dos postes se mide la distancia por el suelo.', 'Si una casa está a 30 m del río, de la casa a su pie hay 30 m.'] },
    { termino: 'orilla', def: 'El borde de un río o de un lago, donde termina la tierra y empieza el agua.',
      formas: ['orilla', 'orillas'], simple: 'El borde donde empieza el agua.',
      ejemplos: ['Los botes de totora se amarran en la orilla del lago.', 'Un río tiene dos orillas, una a cada lado.', 'En la orilla se llena el balde de agua.'] },
    { termino: 'desplegar', def: 'Abrir una superficie doblada o enrollada hasta dejarla plana, sin estirarla: las distancias sobre ella no cambian.',
      formas: ['desplegar', 'desplegado', 'desplegada', 'despliega'], simple: 'Abrir algo doblado hasta dejarlo plano.',
      ejemplos: ['Una caja de zapatos desarmada queda como un cartón plano.', 'La etiqueta de una lata, al despegarla, es un rectángulo.', 'Un mapa doblado se despliega sobre la mesa.'] },
  ];
  const IDEAS = [cotaYCaso, reparto, sumaFija, precio, encaje, reflejo];

  // ====================================================================================================================
  return {
    unidad: 'razonamiento-matematico.maximos-y-minimos',
    version: '0.3.0',
    calidad: 2,
    estado: 'completa',
    requiere: ['/nucleo/kit/piezas/rm-optimo.js', '/nucleo/caminos3d.js', '/nucleo/kit/piezas/rm-despliegue-3d.js', '/app/sala/holo-plano.js', '/app/sala/holo-patio.js', '/contenido/escenas/razonamiento-matematico/maximos-y-minimos.js'],
    // Tabla de letras (molde §0.4): cada letra con un solo significado en la unidad.
    letras: {
      N: 'lo que hay que llevar',
      c: 'lo que cabe entero en un viaje',
      n: 'el número de viajes',
      V: 'los votos válidos o el total que se reparte',
      k: 'cuántos se reparten el total',
      g: 'lo que recibe el que más recibe',
      x: 'la cantidad que se elige; cada ejercicio dice cuál',
      y: 'el otro lado del rectángulo',
      P: 'el largo de la malla',
      S: 'el área encerrada',
      p: 'el precio de una unidad',
      q: 'cuántas unidades se venden',
      R: 'la recaudación',
      a: 'lo que dista A del río',
      b: 'lo que dista B del río',
      d: 'la distancia entre los pies de A y B en la orilla',
      L: 'el largo del camino',
    },
    glosario: GLOSARIO,
    historia: {
      texto: 'Desde 1947, George Dantzig trabajó en organizar decisiones con restricciones, y así nació la programación lineal. No todos los problemas de máximos y mínimos del examen son de ese tipo, pero comparten algo: decir qué se busca, qué está permitido y por qué no hay una opción mejor.',
      pregunta: '¿Cómo se demuestra que no hay nada mejor?',
      fuente: { titulo: 'George Dantzig · entrevista de historia oral, INFORMS', url: 'https://www.informs.org/Explore/History-of-O.R.-Excellence/Oral-Histories/George-Dantzig' },
    },
    ideas: IDEAS,
    laboratorio,
    laboratorioIdeas: { 'despliegue-3d': ['reflejo', 'suma-fija'] },
  };
});
