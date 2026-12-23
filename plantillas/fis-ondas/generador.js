/*
 * Generador «Ondas mecánicas y sonido»: la práctica de las seis ideas de fisica.ondas-mecanicas
 * (contenido/teoria/fisica/ondas-mecanicas.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['fis-ondas']) y en Node (require). 22 dic 2026, etapa 18 (docs/etapa18/propuesta-fisica.ondas-mecanicas.md §6).
 * No usa ningún motor: las cuentas son cortas y viven aquí (regla 1: las hace el código, nunca un modelo).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   la-cresta-avanza      llegada (1) t = d/v · dosFotos (2) v desde dos fotos, en cm y s · lazo (3) lo que recorre un
 *                         punto de la soga en n vaivenes (4A por vaivén; no viaja con la onda)
 *   lambda-y-frecuencia   vlf (1) v = λ · f, con λ en cm · periodo (2) λ = v · T, con T en ms · cambioMedio (3) la misma
 *                         f en otro medio
 *   funcion-de-onda       rapidezFn (1) v = ω/k desde la función · lambdaPelicula (2) λ desde la gráfica y–t ·
 *                         puntoMax (3) la rapidez máxima de un punto, A · ω, no la de la onda
 *   rapidez-cuerda        vCuerda (1) v = √(F/μ) · masaLargo (2) μ = m/L en gramos y metros · tensionFn (3) F desde
 *                         la función de onda (UNI)
 *   ondas-estacionarias   fundamental (1) f₁ = v/(2L) · modo (2) fₙ con n vientres · tensionModo (3) F desde L, μ, n y f
 *   intensidad-decibeles  nivel (1) β desde I · distancia (2) β a otra distancia · fuentes (3) N fuentes iguales
 *
 * Colores (los de la unidad): v e I naranja, λ y β violeta, f carmín, y, A y r turquesa; L, T, F y μ sin color (L en tinta, como en la unidad).
 * Ninguna explicación nombra una letra de alternativa. Datos (contrato, punto 13): la fórmula de cada idea y las
 * equivalencias; nunca la respuesta. Errores: códigos ON*, OND-* y SO-* de la unidad, hipótesis de diseño descritas en
 * docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md («Ondas mecánicas, etapa 18»).
 * La práctica no repite ninguna Predice ni misión de la unidad (película de 0,5 s a 4 m/s; 40 m/s y 4μ; 100 Hz y 4F;
 * dos de 60 dB; 36 N en 0,01 kg/m; 0,6 m a 120 m/s; 80 dB a 1 m).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-ondas';
  const FUENTE = 'docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md';
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = (un, d = 2) => x => `${f(x, d)} ${un}`;
  const cpi = n => (n === 1 ? 'π' : `${f(n)}π`);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const diez = e => `10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  const log10A = x => {                                     // logaritmo del examen: log 2 = 0,3 y log 3 = 0,48
    for (let a = -6; a <= 6; a++) for (let b = -3; b <= 3; b++) {
      const c = Math.round(Math.log10(x) - a * Math.log10(2) - b * Math.log10(3));
      if (Math.abs(2 ** a * 3 ** b * 10 ** c - x) <= 1e-9 * x) return 0.3 * a + 0.48 * b + c;
    }
    return Math.log10(x);
  };

  const VARS = { v: { nombre: 'la rapidez de la onda', color: 'o' }, lam: { nombre: 'la longitud de onda', color: 'f' }, f: { nombre: 'la frecuencia', color: 'h' },
    y: { nombre: 'la altura de cada punto', color: 'i' }, A: { nombre: 'la amplitud', color: 'i' },
    r: { nombre: 'la distancia a la fuente', color: 'i' }, I: { nombre: 'la intensidad', color: 'o' }, b: { nombre: 'el nivel de intensidad', color: 'f' } };
  const e = (id, valor, explicar, texto) => ({ id, valor, explicar, texto });

  const D = {
    rapidez: 'A rapidez constante: distancia = rapidez · tiempo',
    cm: '1 m = 100 cm',
    ms: '1 s = 1000 ms',
    gramo: '1 kg = 1000 g',
    vlf: 'Rapidez de una onda: v = λ · f; período: T = 1/f',
    medio: 'La frecuencia la pone la fuente; la rapidez, el medio',
    vaiven: 'En un vaivén completo, un punto sube y baja: recorre 4 veces la amplitud',
    funcion: 'y = A · sen(k · x − ω · t): k = 2π/λ, ω = 2π · f, v = ω/k',
    pelicula: 'La gráfica y–t de un punto muestra el período de cresta a cresta',
    umax: 'Rapidez máxima de un punto del medio: A · ω',
    cuerda: 'Rapidez en una cuerda tensa: v = √(F/μ)',
    mu: 'Masa por metro: μ = m/L',
    estac: 'Cuerda fija: L = n · λ/2 y fₙ = n · v/(2L), con n vientres',
    beta: 'Nivel de intensidad: β = 10 · log(I/I₀), con I₀ = 10⁻¹² W/m²',
    esfera: 'Fuente pequeña que suena igual hacia todos lados: I = P/(4π · r²)',
    suma: 'Fuentes con sonidos distintos: sus intensidades se suman',
    log: 'log 2 ≈ 0,3   ·   log 10 = 1',
  };

  const TIPOS_POR_IDEA = {
    'la-cresta-avanza': ['llegada', 'dosFotos', 'lazo'],
    'lambda-y-frecuencia': ['vlf', 'periodo', 'cambioMedio'],
    'funcion-de-onda': ['rapidezFn', 'lambdaPelicula', 'puntoMax'],
    'rapidez-cuerda': ['vCuerda', 'masaLargo', 'tensionFn'],
    'ondas-estacionarias': ['fundamental', 'modo', 'tensionModo'],
    'intensidad-decibeles': ['nivel', 'distancia', 'fuentes'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'llegada', 'papel-2': 'vlf', 'papel-3': 'rapidezFn', 'papel-4': 'vCuerda', 'papel-5': 'fundamental', 'papel-6': 'nivel',
    'papel-7': 'lazo', 'papel-8': 'tensionFn', 'papel-9': 'tensionModo', 'papel-10': 'fuentes' };

  function generar(semilla, opciones) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    const rng = Azar.crear(ID + '|' + semilla);
    const forzado = !o.idea && PAPEL[String(semilla)];
    const tipo = forzado || rng.elegir(TIPOS_POR_IDEA[TIPOS_POR_IDEA[o.idea] ? o.idea : rng.elegir(IDEAS)]);
    for (let intento = 0; intento < 800; intento++) {
      const pr = CONSTRUIR[tipo](rng);
      const p = pr && cerrar(rng, semilla, tipo, pr);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo} con 4 alternativas distintas`);
  }

  function cerrar(rng, semilla, tipo, o) {
    if (!Number.isFinite(o.correcta) || !(o.correcta > 0)) return null;
    const ok = o.fmt(o.correcta);
    if (o.datos.some(l => l.includes(ok))) return null;   // los datos no traen la respuesta escrita
    const vistos = new Set([ok]), errores = [];
    for (const x of o.errores) {
      if (!Number.isFinite(x.valor) || !(x.valor > 0)) continue;
      const t = x.texto !== undefined ? x.texto : o.fmt(x.valor);
      if (t === ok) return null;                            // un error que da la correcta descarta el caso
      if (/^0 /.test(t)) continue;                          // redondeado a cero no se distingue de nada
      if (vistos.has(t)) continue;
      vistos.add(t);
      errores.push({ id: x.id, valor: x.valor, texto: t, explicacion: x.explicar(t), respaldo: 'hipotesis', fuente: FUENTE });
    }
    if (errores.length < 3) return null;
    const elegidas = [{ valor: o.correcta, texto: ok, correcta: true, error: null },
      ...errores.slice(0, 4).map(x => ({ valor: x.valor, texto: x.texto, correcta: false, error: { id: x.id, explicacion: x.explicacion, respaldo: x.respaldo, fuente: x.fuente } }))];
    const alternativas = rng.barajar(elegidas).map((a, i) => Object.assign({ letra: 'ABCDE'[i] }, a));
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    return {
      id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: o.correcta, unidad: o.unidad || '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= 1: qué viaja en una onda =======================
  function llegada(rng) {
    const d = rng.elegir([6, 8, 9, 12, 15, 18, 20, 24, 30]), vv = rng.elegir([2, 3, 4, 5, 6, 8, 10, 12]), t = d / vv;
    if (!exacto(t)) return null;
    return {
      enunciado: ['Ana da un tirón a una soga tensa de ', `${d} m`, ', y el pulso corre por ella a ', v('v', `${vv} m/s`), '.'],
      pregunta: ['¿Cuánto tarda el pulso en llegar al otro extremo?'], datos: [D.rapidez], correcta: t, fmt: u('s'), unidad: 's',
      errores: [
        e('OND-MULTIPLICA', d * vv, x => `Usar la distancia y la rapidez está bien, pero el tiempo es distancia entre rapidez. Multiplicando sale ${x}.`),
        e('OND-INVIERTE', vv / d, x => `Dividir está bien, pero va la distancia arriba. Al revés sale ${x}.`),
        e('OND-IDA-VUELTA', 2 * d / vv, x => `${x} es el tiempo de ida y vuelta; el pulso solo tiene que llegar al otro extremo.`),
      ],
      solucion: [['El pulso avanza a rapidez constante; el tiempo es la distancia entre la rapidez.'], [`t = ${d} / ${vv} = ${f(t)} s.`]],
      _datos: { d, v: vv },
    };
  }
  function dosFotos(rng) {
    const dx = rng.elegir([20, 30, 40, 50, 60, 80, 90, 120]), dt = rng.elegir([0.1, 0.2, 0.25, 0.4, 0.5]), vv = dx / 100 / dt;
    if (!exacto(vv) || (dx === 100 && dt === 0.5)) return null;
    return {
      enunciado: [`Dos fotos de una soga, tomadas con ${f(dt)} s de diferencia, muestran que una cresta se corrió ${dx} cm.`],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' avanza la onda, en m/s?'], datos: [D.rapidez, D.cm], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-CM', dx / dt, x => `Dividir la distancia entre el tiempo está bien, pero la distancia va en metros. Con ${dx} cm sin pasar sale ${x}.`),
        e('OND-INVIERTE', dt / (dx / 100), x => `Pasar a metros está bien, pero va la distancia arriba. Al revés sale ${x}.`),
        e('OND-MULTIPLICA', dx / 100 * dt, x => `Pasar a metros está bien, pero la rapidez es distancia entre tiempo. Multiplicando sale ${x}.`),
      ],
      solucion: [[`La cresta se corrió ${dx} cm = ${f(dx / 100)} m en ${f(dt)} s.`], [v('v', `v = ${f(dx / 100)} / ${f(dt)} = ${f(vv)} m/s`), '.']],
      _datos: { dx, dt },
    };
  }
  function lazo(rng) {
    const A = rng.elegir([2, 3, 4, 5]), fr = rng.elegir([2, 4, 5, 10]), t = rng.elegir([1, 2, 3, 5]), vv = rng.elegir([3, 6, 8, 12]);
    const n = fr * t, rec = 4 * A * n;
    return {
      enunciado: ['Por una soga avanza una onda a ', v('v', `${vv} m/s`), ' y con ', v('f', `${fr} Hz`), '. Un lazo amarrado a la soga sube y baja con amplitud ', v('A', `${A} cm`), '.'],
      pregunta: [`¿Qué distancia recorre el lazo en ${t} s?`], datos: [D.vaiven, D.vlf], correcta: rec, fmt: u('cm', 0), unidad: 'cm',
      errores: [
        e('ON5', vv * t * 100, x => `${x} es lo que avanza la onda en ${t} s. El lazo no viaja con ella: solo sube y baja en su lugar.`),
        e('OND-SUBE-SOLO', 2 * A * n, x => `Contar los vaivenes está bien, pero en cada uno el lazo sube y baja: 4 amplitudes, no 2. Con 2 sale ${x}.`),
        e('OND-UN-VAIVEN', 4 * A, x => `4 amplitudes por vaivén está bien, pero en ${t} s el lazo hace ${n} vaivenes, no uno. Con uno sale ${x}.`),
      ],
      solucion: [[`Con ${fr} Hz, en ${t} s el lazo hace ${n} vaivenes; en cada uno recorre 4 · ${A} = ${4 * A} cm.`], [`${n} · ${4 * A} = ${rec} cm, y sigue en el mismo lugar de la soga.`]],
      _datos: { A, fr, t, v: vv },
    };
  }

  // ======================= 2: longitud de onda y frecuencia =======================
  function vlf(rng) {
    const lc = rng.elegir([20, 25, 40, 50, 60, 75, 80, 150]), fr = rng.elegir([2, 4, 5, 8, 10, 20]), vv = lc / 100 * fr;
    if (!exacto(vv) || (lc === 50 && fr === 4) || (lc === 50 && fr === 2)) return null;
    return {
      enunciado: ['En una soga, las crestas quedan a ', v('lam', `${lc} cm`), ' una de otra, y la mano se mueve con ', v('f', `${fr} Hz`), '.'],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' avanza la onda, en m/s?'], datos: [D.vlf, D.cm], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-CM', lc * fr, x => `Multiplicar λ por f está bien, pero λ va en metros. Con ${lc} cm sin pasar sale ${x}.`),
        e('OND-DESPEJE', lc / 100 / fr, x => `Pasar a metros está bien, pero v es λ por f, no λ entre f. Dividiendo sale ${x}.`),
        e('OND-INVIERTE', fr / (lc / 100), x => `Pasar a metros está bien, pero v es λ por f. Dividiendo f entre λ sale ${x}.`),
      ],
      solucion: [[`En metros, λ = ${f(lc / 100)} m. En cada segundo pasan ${fr} longitudes de onda.`], [v('v', `v = ${f(lc / 100)} · ${fr} = ${f(vv)} m/s`), '.']],
      _datos: { lc, fr },
    };
  }
  function periodo(rng) {
    const vv = rng.elegir([2, 4, 5, 8, 10, 20, 340]), Tms = rng.elegir([2, 5, 10, 20, 50, 100, 200, 250]), lam = vv * Tms / 1000;
    if (!exacto(lam, 3) || lam < 0.01) return null;
    return {
      enunciado: ['Una onda avanza a ', v('v', `${vv} m/s`), `, y cada punto del medio tarda ${Tms} ms en hacer un vaivén completo.`],
      pregunta: ['¿Cuánto mide su ', v('lam', 'longitud de onda'), ', en metros?'], datos: [D.vlf, D.ms], correcta: lam, fmt: u('m', 3), unidad: 'm',
      errores: [
        e('OND-MS', vv * Tms, x => `Multiplicar la rapidez por el período está bien, pero el período va en segundos. Con ${Tms} ms sin pasar sale ${x}.`),
        e('OND-DESPEJE', vv / (Tms / 1000), x => `Pasar a segundos está bien, pero λ es v por T. Dividiendo v entre T sale ${x}.`),
        e('OND-INVIERTE', Tms / 1000 / vv, x => `Pasar a segundos está bien, pero λ es v por T. Dividiendo T entre v sale ${x}.`),
      ],
      solucion: [[`El período es T = ${Tms} ms = ${f(Tms / 1000, 3)} s, y en un período la onda avanza una longitud de onda.`], [v('lam', `λ = ${vv} · ${f(Tms / 1000, 3)} = ${f(lam, 3)} m`), '.']],
      _datos: { v: vv, Tms },
    };
  }
  const MEDIOS = [['el aire', 340], ['el agua', 1500], ['el acero', 5000], ['el aire caliente', 350], ['el vidrio', 4500]];
  // «a el» y «de el» se contraen: «pasa al acero», «la del acero».
  const a_ = m => (m.startsWith('el ') ? `al ${m.slice(3)}` : `a ${m}`), de_ = m => (m.startsWith('el ') ? `del ${m.slice(3)}` : `de ${m}`);
  function cambioMedio(rng) {
    const [m1, v1] = rng.elegir(MEDIOS), [m2, v2] = rng.elegir(MEDIOS), fr = rng.elegir([100, 200, 250, 500, 1000]);
    if (m1 === m2) return null;
    const l1 = v1 / fr, l2 = v2 / fr;
    if (!exacto(l1) || !exacto(l2)) return null;
    return {
      enunciado: ['Un diapasón hace sonar ', v('f', `${fr} Hz`), ` en ${m1}, donde el sonido va a ${v1} m/s y su `, v('lam', 'longitud de onda'), ` es ${f(l1)} m. El sonido pasa ${a_(m2)}, donde va a ${v2} m/s.`],
      pregunta: ['¿Qué ', v('lam', 'longitud de onda'), ` tiene en ${m2}?`], datos: [D.vlf, D.medio], correcta: l2, fmt: u('m'), unidad: 'm',
      errores: [
        e('OND-IGUAL', l1, x => `Que la frecuencia siga igual está bien, pero la rapidez cambió, y con ella λ. ${x} es la ${de_(m1)}.`),
        e('OND-RAZON-INV', l1 * v1 / v2, x => `Usar la razón de rapideces está bien, pero al revés: más rápido, crestas más separadas. Así sale ${x}.`),
        e('OND-INVIERTE', fr / v2, x => `Usar la rapidez nueva está bien, pero λ es v entre f, no f entre v. Al revés sale ${x}.`),
      ],
      solucion: [[`La frecuencia la pone el diapasón: sigue en ${fr} Hz. Cambia la rapidez, y λ = v/f cambia con ella.`], [v('lam', `λ = ${v2} / ${fr} = ${f(l2)} m`), '.']],
      _datos: { m1, v1, m2, v2, fr },
    };
  }

  // ======================= 3: función de onda =======================
  const sg = s => (s === '+' ? '+' : '−');
  const hacia = s => (s === '+' ? '−x' : '+x');
  function rapidezFn(rng) {
    const a = rng.elegir([1, 2, 3, 4, 5]), b = rng.elegir([4, 6, 8, 10, 12, 20, 30, 40]), A = rng.elegir([0.02, 0.05, 0.1]), s = rng.elegir(['−', '+']), vv = b / a;
    if (!exacto(vv) || (a === 1 && b === 4 && s === '+') || (a === 2 && b === 8 && s === '+')) return null;
    return {
      enunciado: ['Una onda es ', v('y', `y = ${f(A)} · sen(${cpi(a)} · x ${sg(s)} ${cpi(b)} · t)`), ', en metros y segundos.'],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' avanza?'], datos: [D.funcion], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-K-OMEGA', a / b, x => `Dividir los dos números está bien, pero va ω arriba y k abajo. Al revés sale ${x}.`),
        e('OND-FRECUENCIA', b / 2, x => `${x} es la frecuencia en hertz, ω entre 2π: cuántas veces sube y baja un punto por segundo.`, `${f(b / 2)} m/s`),
        e('OND-LAMBDA', 2 / a, x => `${x} es la longitud de onda en metros, 2π entre k. La rapidez necesita también ω.`, `${f(2 / a)} m/s`),
      ],
      solucion: [[`El número de x es k = ${cpi(a)} rad/m; el de t, ω = ${cpi(b)} rad/s.`], [v('v', `v = ω/k = ${f(vv)} m/s`), `, hacia ${hacia(s)}.`]],
      _datos: { a, b, A, s },
    };
  }
  function lambdaPelicula(rng) {
    const T = rng.elegir([0.1, 0.2, 0.25, 0.4, 0.8, 2]), vv = rng.elegir([2, 3, 5, 6, 10, 15]), lam = vv * T;
    if (!exacto(lam) || (T === 0.5 && vv === 4)) return null;
    return {
      enunciado: ['La gráfica y–t de un punto de una cuerda muestra crestas cada ', `${f(T)} s`, '. La onda avanza a ', v('v', `${vv} m/s`), '.'],
      pregunta: ['¿Cuánto mide la ', v('lam', 'longitud de onda'), '?'], datos: [D.pelicula, D.vlf], correcta: lam, fmt: u('m'), unidad: 'm',
      errores: [
        e('OND-FOTO-PELICULA', T, x => `${f(T)} s es el tiempo de cresta a cresta en la película: el período. Leerlo como distancia da ${x}.`),
        e('OND-DESPEJE', vv / T, x => `Leer el período está bien, pero λ es v por T. Dividiendo v entre T sale ${x}.`),
        e('OND-INVIERTE', T / vv, x => `Leer el período está bien, pero λ es v por T. Dividiendo T entre v sale ${x}.`),
      ],
      solucion: [[`La gráfica y–t es una película: de cresta a cresta pasa un período, T = ${f(T)} s.`], [v('lam', `λ = v · T = ${vv} · ${f(T)} = ${f(lam)} m`), '.']],
      _datos: { T, v: vv },
    };
  }
  function puntoMax(rng) {
    const A = rng.elegir([0.01, 0.02, 0.04, 0.05]), k = rng.elegir([2, 4, 5, 10]), w = rng.elegir([20, 40, 50, 100, 200]), um = A * w;
    if (!exacto(um) || w / k === um) return null;
    return {
      enunciado: ['La onda de una cuerda es ', v('y', `y = ${f(A)} · sen(${k} · x − ${w} · t)`), ', en metros y segundos.'],
      pregunta: ['¿Cuál es la mayor rapidez de un punto de la cuerda al subir y bajar?'], datos: [D.funcion, D.umax], correcta: um, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-PUNTO-ONDA', w / k, x => `${x} es la rapidez de la onda, ω/k. El punto no viaja con la onda: sube y baja con rapidez máxima A · ω.`),
        e('OND-K-OMEGA', A * k, x => `Multiplicar por la amplitud está bien, pero va ω, el número de t, no k. Con k sale ${x}.`),
        e('OND-SIN-AMPLITUD', w, x => `${w} es ω, en rad/s; la rapidez del punto es ω por la amplitud. Sin ella sale ${x}.`),
      ],
      solucion: [[`Cada punto hace un MAS con amplitud ${f(A)} m y ω = ${w} rad/s.`], [`A · ω = ${f(A)} · ${w} = ${f(um)} m/s; la onda, en cambio, va a ${f(w / k)} m/s.`]],
      _datos: { A, k, w },
    };
  }

  // ======================= 4: rapidez en una cuerda =======================
  function vCuerda(rng) {
    const mu = rng.elegir([0.001, 0.002, 0.004, 0.005, 0.01, 0.02, 0.04, 0.05]), F = rng.elegir([4, 8, 9, 10, 16, 18, 20, 25, 32, 45, 50, 64, 72, 80, 90, 100]), vv = Math.sqrt(F / mu);
    if (!exacto(vv) || vv < 10 || vv > 400 || (F === 36 && mu === 0.01)) return null;
    return {
      enunciado: [`Una cuerda de ${f(mu, 3)} kg/m está tensa con ${F} N.`],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' corre una onda por ella?'], datos: [D.cuerda], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-SIN-RAIZ', F / mu, x => `El cociente F/μ está bien, pero falta la raíz. Sin ella sale ${x}.`),
        e('OND-MULTIPLICA', Math.sqrt(F * mu), x => `La raíz está bien, pero va F entre μ, no F por μ. Multiplicando sale ${x}.`),
        e('OND-INVIERTE', Math.sqrt(mu / F), x => `La raíz está bien, pero la tensión va arriba. Al revés sale ${x}.`, `${f(Math.sqrt(mu / F), 3)} m/s`),
      ],
      solucion: [[`F/μ = ${F} / ${f(mu, 3)} = ${f(F / mu, 0)}.`], [v('v', `v = √${f(F / mu, 0)} = ${f(vv)} m/s`), '.']],
      _datos: { F, mu },
    };
  }
  function masaLargo(rng) {
    const L = rng.elegir([0.5, 0.8, 1, 1.25, 2, 2.5, 4]), mg = rng.elegir([2, 4, 5, 8, 10, 16, 20, 25]), F = rng.elegir([10, 16, 20, 25, 40, 50, 64, 80, 100]);
    const mu = mg / 1000 / L, vv = Math.sqrt(F / mu);
    if (!exacto(mu, 4) || !exacto(vv) || vv < 10 || vv > 400) return null;
    return {
      enunciado: ['Una cuerda de ', `${f(L)} m`, ` y ${mg} g se tensa con ${F} N.`],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' corre una onda por ella?'], datos: [D.cuerda, D.mu, D.gramo], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OND-GRAMOS', Math.sqrt(F / (mg / L)), x => `Dividir la masa entre el largo está bien, pero la masa va en kilogramos. Con ${mg} g sin pasar sale ${x}.`),
        e('OND-SIN-LARGO', Math.sqrt(F / (mg / 1000)), x => `Pasar a kilogramos está bien, pero μ es la masa de cada metro: hay que dividir entre el largo. Sin dividir sale ${x}.`),
        e('OND-SIN-RAIZ', F / mu, x => `Calcular μ está bien, pero falta la raíz de F/μ. Sin ella sale ${x}.`),
      ],
      solucion: [[`μ = ${f(mg / 1000, 3)} kg / ${f(L)} m = ${f(mu, 4)} kg/m.`], [v('v', `v = √(${F} / ${f(mu, 4)}) = ${f(vv)} m/s`), '.']],
      _datos: { L, mg, F },
    };
  }
  function tensionFn(rng) {
    const a = rng.elegir([2, 4, 5, 10, 20]), b = rng.elegir([40, 100, 200, 300, 400, 600]), mu = rng.elegir([0.001, 0.002, 0.005, 0.01, 0.02]), A = rng.elegir([0.01, 0.02, 0.05]);
    const vv = b / a, F = mu * vv * vv;
    if (!exacto(vv) || !exacto(F, 3) || F < 1 || F > 2000 || (a === 10 && b === 400 && mu === 0.01)) return null;
    return {
      enunciado: ['La onda de una cuerda de ', `${f(mu, 3)} kg/m`, ' es ', v('y', `y = ${f(A)} · sen(${cpi(a)} · x − ${cpi(b)} · t)`), ', en metros y segundos.'],
      pregunta: ['¿Con qué tensión está tensa la cuerda?'], datos: [D.funcion, D.cuerda], correcta: F, fmt: u('N', 3), unidad: 'N',
      errores: [
        e('OND-SIN-CUADRADO', mu * vv, x => `Hallar la rapidez y multiplicar por μ está bien, pero la rapidez va al cuadrado. Sin elevarla sale ${x}.`),
        e('OND-SIN-MU', vv * vv, x => `Elevar la rapidez al cuadrado está bien, pero falta multiplicar por μ. Sin ella sale ${x}.`),
        e('OND-INVIERTE', vv * vv / mu, x => `v² está bien, pero se multiplica por μ, no se divide. Dividiendo sale ${x}.`),
      ],
      solucion: [[v('v', `v = ω/k = ${cpi(b)} / ${cpi(a)} = ${f(vv)} m/s`), '.'], [`De v = √(F/μ): F = μ · v² = ${f(mu, 3)} · ${f(vv * vv, 0)} = ${f(F, 3)} N.`]],
      _datos: { a, b, mu, A },
    };
  }

  // ======================= 5: ondas estacionarias =======================
  function fundamental(rng) {
    const L = rng.elegir([0.25, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2]), vv = rng.elegir([80, 100, 160, 200, 240, 300, 400]), f1 = vv / (2 * L);
    if (!exacto(f1) || (L === 0.6 && vv === 120)) return null;
    return {
      enunciado: ['Una cuerda de ', `${f(L)} m`, ', fija en sus dos extremos, lleva ondas a ', v('v', `${vv} m/s`), '.'],
      pregunta: ['¿Cuál es su ', v('f', 'frecuencia fundamental'), ', con un solo vientre?'], datos: [D.estac], correcta: f1, fmt: u('Hz'), unidad: 'Hz',
      errores: [
        e('OND-SIN-DOS', vv / L, x => `Dividir la rapidez entre el largo está bien, pero un vientre es media onda: λ = 2L. Sin el 2 sale ${x}.`),
        e('OND-CUATRO-L', vv / (4 * L), x => `${x} sale con 4L, que es de un tubo cerrado en un extremo. La cuerda fija en los dos va con 2L.`),
        e('OND-INVIERTE', 2 * L * vv, x => `Usar 2L está bien, pero f = v/(2L): se divide. Multiplicando sale ${x}.`),
      ],
      solucion: [[`Con un vientre cabe media onda: λ = 2 · ${f(L)} = ${f(2 * L)} m.`], [v('f', `f₁ = ${vv} / ${f(2 * L)} = ${f(f1)} Hz`), '.']],
      _datos: { L, v: vv },
    };
  }
  function modo(rng) {
    const L = rng.elegir([0.4, 0.5, 0.75, 1, 1.5, 2]), vv = rng.elegir([60, 100, 150, 200, 300]), n = rng.elegir([2, 3, 4, 5]), fn = n * vv / (2 * L);
    if (!exacto(fn) || (L === 0.6 && vv === 120)) return null;
    return {
      enunciado: ['Una cuerda de ', `${f(L)} m`, ', fija en sus dos extremos, lleva ondas a ', v('v', `${vv} m/s`), `. Vibra con ${n} vientres.`],
      pregunta: ['¿Con qué ', v('f', 'frecuencia'), ' vibra?'], datos: [D.estac], correcta: fn, fmt: u('Hz'), unidad: 'Hz',
      errores: [
        e('OND-SIN-DOS', n * vv / L, x => `Multiplicar por n está bien, pero cada vientre es media onda: falta el 2 de 2L. Sin él sale ${x}.`),
        e('OND-NODOS', (n + 1) * vv / (2 * L), x => `La fórmula está bien, pero n cuenta vientres, no nodos. Con n + 1 sale ${x}.`),
        e('OND-FUNDAMENTAL', vv / (2 * L), x => `${x} es la frecuencia fundamental, la de un vientre. Con ${n} vientres es ${n} veces más.`),
      ],
      solucion: [[`La fundamental es ${vv} / (2 · ${f(L)}) = ${f(vv / (2 * L))} Hz.`], [v('f', `f${'₂₃₄₅'[n - 2]} = ${n} · ${f(vv / (2 * L))} = ${f(fn)} Hz`), '.']],
      _datos: { L, v: vv, n },
    };
  }
  function tensionModo(rng) {
    const L = rng.elegir([0.5, 0.6, 0.8, 1, 1.2, 2]), mu = rng.elegir([0.001, 0.002, 0.004, 0.005, 0.01]), n = rng.elegir([1, 2, 3, 4]), fr = rng.elegir([50, 60, 100, 120, 150, 200, 300]);
    const vv = 2 * L * fr / n, F = mu * vv * vv;
    if (!exacto(vv) || !exacto(F, 3) || F < 1 || F > 2000 || (L === 0.6 && vv === 120)) return null;
    return {
      enunciado: ['Una cuerda de ', `${f(L)} m`, ` y ${f(mu, 3)} kg/m, fija en sus dos extremos, vibra con ${n === 1 ? 'un vientre' : `${n} vientres`} a `, v('f', `${fr} Hz`), '.'],
      pregunta: ['¿Con qué tensión está tensa?'], datos: [D.estac, D.cuerda], correcta: F, fmt: u('N', 3), unidad: 'N',
      errores: [
        n > 1 ? e('OND-FUNDAMENTAL', mu * (2 * L * fr) ** 2, x => `F = μ · v² está bien, pero con ${n} vientres λ = 2L/${n}, no 2L. Sin dividir entre ${n} sale ${x}.`)
          : e('OND-CUATRO-L', mu * (4 * L * fr) ** 2, x => `F = μ · v² está bien, pero en la cuerda fija λ = 2L, no 4L. Con 4L sale ${x}.`),
        e('OND-SIN-DOS', mu * (L * fr / n) ** 2, x => `F = μ · v² está bien, pero λ = 2L/n: falta el 2. Sin él sale ${x}.`),
        e('OND-SIN-CUADRADO', mu * vv, x => `Hallar v está bien, pero en F = μ · v² la rapidez va al cuadrado. Sin elevarla sale ${x}.`),
      ],
      solucion: [[`λ = 2 · ${f(L)} / ${n} = ${f(2 * L / n)} m, y `, v('v', `v = λ · f = ${f(vv)} m/s`), '.'], [`F = μ · v² = ${f(mu, 3)} · ${f(vv * vv, 0)} = ${f(F, 3)} N.`]],
      _datos: { L, mu, n, fr },
    };
  }

  // ======================= 6: intensidad y decibeles =======================
  function nivel(rng) {
    const ex = rng.elegir([-11, -10, -9, -8, -7, -6, -5, -4, -3, -2]), b = 10 * (ex + 12);
    return {
      enunciado: ['A una persona le llega un sonido con ', v('I', `I = ${diez(ex)} W/m²`), '.'],
      pregunta: ['¿Cuál es su ', v('b', 'nivel de intensidad'), '?'], datos: [D.beta], correcta: b, fmt: u('dB', 0), unidad: 'dB',
      errores: [
        e('SO-SIN-DIEZ', ex + 12, x => `El logaritmo está bien, pero falta multiplicar por 10. Sin el 10 sale ${x}.`),
        e('SO-SIN-UMBRAL', -10 * ex, x => `El 10 · log está bien, pero antes se divide entre el umbral, ${diez(-12)} W/m². Sin él, y sin el signo del exponente, sale ${x}.`),
        e('SO-VEINTE', 20 * (ex + 12), x => `Dividir entre el umbral está bien, pero el nivel va con 10 · log, no con 20 · log. Con 20 sale ${x}.`),
      ],
      solucion: [[`I/I₀ = ${diez(ex)} / ${diez(-12)} = ${diez(ex + 12)}.`], [v('b', `β = 10 · log ${diez(ex + 12)} = 10 · ${ex + 12} = ${b} dB`), '.']],
      _datos: { ex },
    };
  }
  function distancia(rng) {
    const b1 = rng.elegir([60, 70, 80, 90, 100]), r1 = rng.elegir([1, 2, 3, 4, 5]), k = rng.elegir([2, 10, 100]), r2 = r1 * k;
    const baja = 20 * log10A(k), b2 = b1 - baja;
    if (b2 <= 0 || (b1 === 80 && r1 === 1 && k === 10)) return null;
    return {
      enunciado: ['A ', v('r', `${r1} m`), ` de una fuente pequeña, que suena igual hacia todos lados, el nivel es ${b1} dB.`],
      pregunta: ['¿Qué ', v('b', 'nivel'), ' llega a ', v('r', `${r2} m`), '?'], datos: k === 2 ? [D.beta, D.esfera, D.log] : [D.beta, D.esfera], correcta: b2, fmt: u('dB', 0), unidad: 'dB',
      errores: [
        e('SO-UNO-SOBRE-R', b1 - baja / 2, x => `Que el nivel baje está bien, pero la intensidad va con 1/r², no con 1/r. Con 1/r sale ${x}.`),
        e('SO-PROPORCION', b1 / k, x => `Que el nivel baje está bien, pero los decibeles no se dividen entre ${k}: es la intensidad la que baja ${k * k} veces. Dividiendo los dB sale ${x}.`, `${f(b1 / k, 1)} dB`),
        e('SO-IGUAL', b1, x => `${x} supone que el nivel no cambia; lejos llega menos energía por metro cuadrado, y el nivel baja.`),
      ],
      solucion: [[`A ${k} veces la distancia, la intensidad es ${k * k} veces menor.`], [`El nivel baja 10 · log ${k * k} ${k === 2 ? '≈' : '='} ${f(baja, 0)} dB: `, v('b', `β ${k === 2 ? '≈' : '='} ${b1} − ${f(baja, 0)} = ${f(b2, 0)} dB`), '.']],
      _datos: { b1, r1, k },
    };
  }
  function fuentes(rng) {
    const b = rng.elegir([50, 55, 65, 70, 75, 80, 85]), N = rng.elegir([2, 4, 10, 100, 1000]), sube = 10 * log10A(N), bT = b + sube;
    if (b === 60 && N === 2) return null;
    return {
      enunciado: [`Una máquina se oye con ${b} dB. Se encienden ${N} máquinas iguales, cada una con su propio ruido.`],
      pregunta: ['¿Qué ', v('b', 'nivel'), ' se oye con todas?'], datos: N === 2 || N === 4 ? [D.beta, D.suma, D.log] : [D.beta, D.suma], correcta: bT, fmt: u('dB', 0), unidad: 'dB',
      errores: [
        e('SO-SUMA', N * b, x => `Juntar las ${N} máquinas está bien, pero se suman las intensidades, no los decibeles. Sumando los dB sale ${x}.`),
        e('SO-IGUAL', b, x => `${x} supone que el nivel no cambia; con más máquinas llega más energía cada segundo, y el nivel sube.`),
        e('SO-VEINTE', b + 2 * sube, x => `Sumar intensidades está bien, pero el nivel sube 10 · log N, no 20 · log N. Con 20 sale ${x}.`),
      ],
      solucion: [[`Las intensidades se suman: con ${N} máquinas, la intensidad es ${N} veces la de una.`], ['El nivel sube 10 · log ', `${N} ${N === 2 || N === 4 ? '≈' : '='} ${f(sube, 0)} dB: `, v('b', `β ${N === 2 || N === 4 ? '≈' : '='} ${b} + ${f(sube, 0)} = ${f(bT, 0)} dB`), '.']],
      _datos: { b, N },
    };
  }

  const CONSTRUIR = { llegada, dosFotos, lazo, vlf, periodo, cambioMedio, rapidezFn, lambdaPelicula, puntoMax, vCuerda, masaLargo, tensionFn, fundamental, modo, tensionModo, nivel, distancia, fuentes };
  return { id: ID, titulo: 'Ondas mecánicas y sonido', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
