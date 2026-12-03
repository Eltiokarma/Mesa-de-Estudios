/*
 * Motor de la práctica «Cinética química» (cinetica-practica): los constructores de cada tipo de problema, con su
 * correcta, el valor de cada error y los pasos resueltos. Lo usan el generador (generador.js, que arma las alternativas) y
 * la teoría de la unidad (contenido/teoria/quimica/cinetica-quimica.js: «Así se resuelve» y «Ahora tú»), así los dos hacen
 * las mismas cuentas (regla 1). Sin DOM: las cuentas de cinética salen del motor de la escena (plantillas/cinetica/motor.js:
 * velocidadMedia, factor, regla10, perfil, perfilDosEtapas, mecanismo, fraccionQueda). Funciona en el navegador
 * (window.MotorCineticaPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4, sin repetir ni fuga), enunciado, pregunta, datos,
 *   solucion, pasos, respuesta, _datos }. banco 'ahoraTu' (el de la práctica y de «Ahora tú») o 'resuelve' (otras listas,
 *   para que «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   rapidez-pendiente      velocidad-media (1) · coeficientes (2) · unidades-coef (3)
 *   perfil-energia         ea-directa (1) · ea-inversa (2) · perfil-completo (3)
 *   factores-velocidad     regla-10 (1) · tiempo-10 (2) · superficie (3)
 *   catalizador-mecanismo  ea-catalizada (1) · especie-mecanismo (2) · etapa-lenta (3)
 *   orden-reaccion         factor-orden (1) · orden-tabla (2) · ley-tabla (3)
 *   vida-media             vidas-medias (1) · tiempo-fraccion (2) · k-vida-media (3)
 * Colores (los de la unidad, docs/etapa14/propuesta-quimica.md §8): concentración naranja (o), tiempo turquesa (i),
 * energía turquesa (i; nunca en el mismo problema que el tiempo), velocidad violeta (f), temperatura carmín (h); k,
 * órdenes, factores y coeficientes en tinta. Letras: [A] concentración en mol/L, v velocidad, Eₐ, ΔH, t₁/₂, k, x e y
 * órdenes (sin «_» ni «^»: los subíndices y exponentes van en Unicode).
 * Errores: CI1 a CI13 (docs/investigacion/cinetica-ideas-erroneas.md) y C-E01 a C-E20
 * (docs/investigacion/etapa14/quimica.cinetica-quimica.md, por verificar: van como parciales); los QM- son hipótesis.
 * Cada explicación empieza por lo que el alumno pensó bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../cinetica/motor.js') : root.MotorCinetica);
  if (nodo) module.exports = api;
  else root.MotorCineticaPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MC) {
  'use strict';
  const ID = 'cinetica-practica', UNIDAD = 'quimica.cinetica-quimica';
  const VARS = { o: { nombre: 'concentración', color: 'o' }, i: { nombre: 'tiempo', color: 'i' }, f: { nombre: 'velocidad', color: 'f' }, h: { nombre: 'temperatura', color: 'h' },
    e: { nombre: 'energía', color: 'i' } };
  const v = (clave, texto) => ({ v: clave, t: String(texto) });
  // El azar con semilla de nucleo/azar.js, igual número a número.
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  // Números con coma decimal y espacio de miles; fmtS, con tres cifras significativas (la misma forma en toda alternativa).
  const miles = s => s.replace(/^(−?)(\d+)/, (m, sg, e) => sg + (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e));
  const fmt = (x, d = 2) => { const r = Math.round(x * 10 ** d + (x >= 0 ? 1e-9 : -1e-9)) / 10 ** d; return miles(String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',')); };
  const decS = x => (x === 0 ? 0 : Math.max(0, Math.min(6, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))));
  const fmtS = x => fmt(x, decS(x));
  const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  // «=» si el número escrito es el exacto; «≈» si está redondeado (igualdad-falsa).
  const ig = (exacto, texto) => (Math.abs(exacto - num(texto)) < 1e-9 * Math.max(1, Math.abs(exacto)) ? ' = ' : ' ≈ ');
  const red = x => Math.round(x * 1e9) / 1e9;

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { 'U6-min-como-s': 'documentado', CI1: 'parcial', CI2: 'parcial', CI5: 'parcial', CI7: 'parcial', CI9: 'parcial', CI11: 'parcial', CI12: 'parcial',
    'C-E01': 'parcial', 'C-E02': 'parcial', 'C-E07': 'parcial', 'C-E10': 'parcial', 'C-E13': 'parcial' };
  const fuenteDe = id => (/^C-E/.test(id) ? 'docs/investigacion/etapa14/quimica.cinetica-quimica.md' : /^U6/.test(id) ? 'docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md'
    : 'docs/investigacion/cinetica-ideas-erroneas.md');
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error numérico: el texto lleva su unidad; la explicación recibe el texto del valor para darlo exacto. Con `signo`,
  // acepta valores negativos o cero (energías como ΔH).
  const errN = (id, x, unidad, explicacion, signo) => (Number.isFinite(x) && (signo || x > 0) ? err(id, `${fmtS(x)}${unidad ? ` ${unidad}` : ''}`, explicacion(`${fmtS(x)}${unidad ? ` ${unidad}` : ''}`), num(fmtS(x))) : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const al = [correcta, ...subc.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }
  // La lista de errores de un caso, sin vacíos ni repetidos. Un distractor numérico va a más del 2 % de la correcta y de
  // 1/20 a 20 veces ella (en valor absoluto); olvidar pasar de minutos a segundos (U6) llega a 1000 veces.
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    const c = typeof o.clave === 'number' ? o.clave : NaN;
    const enEscala = e => {
      if (!(typeof e.clave === 'number') || !Number.isFinite(c) || c === 0) return true;
      if (e.clave === 0) return false;
      const r = Math.abs(e.clave) / Math.abs(c), t = /^U6/.test(e.id) ? 1000 * (1 + 1e-9) : 20;
      return r <= t && r >= 1 / t && Math.abs(e.clave - c) > 0.02 * Math.abs(c);
    };
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|Infinity|undefined/.test(e.texto) && !vistos.has(e.texto) && enEscala(e)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });
  const molL = x => `${fmtS(x)} mol/L`;
  const vmin = x => `${fmtS(x)} mol/(L·min)`, vseg = x => `${fmtS(x)} mol/(L·s)`;
  const kJ = x => `${fmt(x, 0)} kJ/mol`;
  const veces = x => (x === 1 ? 'no cambia' : `${fmtS(x)} veces`);

  // =====================================================================================================================
  // ---- Idea 1: velocidad media ----
  const D1 = {
    v: 'Velocidad media de un reactivo, lo que baja su concentración en cada unidad de tiempo: v = −Δ[A] / Δt',
    vp: 'Velocidad media de un producto, lo que sube su concentración: v = Δ[P] / Δt',
    coef: 'Las velocidades de las especies van en la misma proporción que sus coeficientes',
    vr: 'Velocidad de la reacción: la velocidad de cualquier especie dividida entre su coeficiente',
    min: '1 min = 60 s',
  };
  const SUST = { ahoraTu: ['N₂O₅', 'H₂O₂', 'el colorante violeta', 'NO₂', 'HI', 'el azúcar de caña'], resuelve: ['el cloruro de butilo', 'el ozono', 'el acetato de etilo'] };
  // [A] al inicio y al final del intervalo, y los dos instantes en minutos.
  const DESDE = { ahoraTu: [[0.8, 0.5, 5, 15], [0.6, 0.45, 2, 7], [1, 0.7, 10, 30], [0.9, 0.6, 5, 20], [0.5, 0.3, 4, 12], [1.2, 0.9, 3, 9], [0.4, 0.28, 6, 10], [0.75, 0.6, 2, 5]],
    resuelve: [[0.64, 0.4, 4, 16], [1.1, 0.8, 5, 30]] };
  function velocidadMedia(rng, banco = 'ahoraTu') {
    const s = rng.elegir(SUST[banco] || SUST.ahoraTu), [c1, c2, t1, t2] = rng.elegir(DESDE[banco] || DESDE.ahoraTu), dt = t2 - t1;
    const x = red(MC.velocidadMedia([[t1, c1], [t2, c2]], t1, t2).valor * -1), dc = red(c1 - c2);
    const nom = s[0] === 'e' ? s : `el ${s}`;
    return { correcta: vmin(x), clave: num(fmtS(x)), _datos: { c1, c2, t1, t2, dt },
      enunciado: [`Al descomponerse ${nom}, su concentración es `, v('o', molL(c1)), ' en el minuto ', v('i', `${t1}`), ' y ', v('o', molL(c2)), ' en el minuto ', v('i', `${t2}`), '.'],
      pregunta: ['¿Cuál es su velocidad media en ese intervalo?'], datos: [D1.v],
      errores: [errN('QM-INICIAL', c1 / dt, 'mol/(L·min)', t => `Bien que divides entre el tiempo. Pero divides la concentración inicial: ${t}; va lo que bajó, ${fmtS(dc)} mol/L`),
        errN('QM-FINAL', c2 / dt, 'mol/(L·min)', t => `Bien que divides entre ${dt} min. Pero divides lo que quedó: ${t}; la velocidad mide lo que se gastó`),
        errN('QM-MULT', dc * dt, 'mol/(L·min)', t => `Bien el cambio, ${fmtS(dc)} mol/L. Pero se divide entre el tiempo: multiplicar da ${t}`),
        errN('QM-T-FINAL', dc / t2, 'mol/(L·min)', t => `Bien lo que bajó, ${fmtS(dc)} mol/L. Pero el intervalo no dura ${t2} min: va del minuto ${t1} al ${t2}, y dividir entre ${t2} da ${t}`),
        errN('QM-SIN-T', dc, 'mol/(L·min)', t => `Bien el cambio de concentración. Pero falta dividirlo entre los ${dt} min: ${t} es lo que bajó en todo el intervalo`),
        errN('CI1', dt / dc, 'mol/(L·min)', t => `Bien los dos cambios. Pero dividir el tiempo entre la concentración da ${t}: eso es tiempo por unidad de concentración, no velocidad`)],
      solucion: [[`Lo que bajó la concentración, entre los minutos que pasaron.`], [`v = (${fmt(c1)} − ${fmt(c2)}) / (${t2} − ${t1}) = ${fmtS(dc)} / ${dt}`, ig(x, vmin(x)), v('f', vmin(x))]],
      pasos: [paso('pide', 'Piden cuánto baja la concentración, en promedio, en cada minuto.'),
        paso('datos', ['De ', v('o', molL(c1)), ' a ', v('o', molL(c2)), ', del minuto ', v('i', `${t1}`), ' al ', v('i', `${t2}`), '.']),
        paso('regla', 'La velocidad media es lo que baja la concentración entre el tiempo que tardó.', ['v = −Δ[A] / Δt']),
        paso('cuentas', 'Primero los dos cambios; después divido.', [`Δ[A] = ${fmt(c2)} − ${fmt(c1)} = −${fmtS(dc)} mol/L;   Δt = ${t2} − ${t1} = ${dt} min;   v = ${fmtS(dc)} / ${dt}`, ig(x, vmin(x)), v('f', vmin(x))]),
        paso('sentido', `Es un promedio: en ${dt} min se fueron ${fmtS(dc)} mol/L, y en cada minuto, en promedio, ${fmtS(x)} mol/L.`)],
      respuesta: ['v = ', v('f', vmin(x))] };
  }
  // Ecuaciones balanceadas con sus especies y coeficientes (r reactivo, p producto).
  const REAC = {
    ahoraTu: [{ ec: 'N₂ + 3 H₂ → 2 NH₃', e: [['N₂', 1, 'r'], ['H₂', 3, 'r'], ['NH₃', 2, 'p']] },
      { ec: '2 N₂O₅ → 4 NO₂ + O₂', e: [['N₂O₅', 2, 'r'], ['NO₂', 4, 'p'], ['O₂', 1, 'p']] },
      { ec: '2 SO₂ + O₂ → 2 SO₃', e: [['SO₂', 2, 'r'], ['O₂', 1, 'r'], ['SO₃', 2, 'p']] },
      { ec: '2 H₂O₂ → 2 H₂O + O₂', e: [['H₂O₂', 2, 'r'], ['H₂O', 2, 'p'], ['O₂', 1, 'p']] },
      { ec: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', e: [['CH₄', 1, 'r'], ['O₂', 2, 'r'], ['CO₂', 1, 'p'], ['H₂O', 2, 'p']] },
      { ec: '2 NO + O₂ → 2 NO₂', e: [['NO', 2, 'r'], ['O₂', 1, 'r'], ['NO₂', 2, 'p']] }],
    resuelve: [{ ec: '2 HI → H₂ + I₂', e: [['HI', 2, 'r'], ['H₂', 1, 'p'], ['I₂', 1, 'p']] },
      { ec: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', e: [['C₃H₈', 1, 'r'], ['O₂', 5, 'r'], ['CO₂', 3, 'p'], ['H₂O', 4, 'p']] },
      { ec: '2 NOCl → 2 NO + Cl₂', e: [['NOCl', 2, 'r'], ['NO', 2, 'p'], ['Cl₂', 1, 'p']] }],
  };
  const verbo = (lado, inf) => (lado === 'r' ? (inf ? 'se gasta' : 'se gasta') : (inf ? 'se forma' : 'se forma'));
  function coeficientes(rng, banco = 'ahoraTu') {
    const R = rng.elegir(REAC[banco] || REAC.ahoraTu);
    let X, Y;
    do { [X, Y] = [rng.elegir(R.e), rng.elegir(R.e)]; } while (X === Y || X[1] === Y[1]);
    const u = rng.elegir([0.02, 0.03, 0.05, 0.1, 0.15, 0.2]), rx = red(X[1] * u), x = red(Y[1] * u);
    return { correcta: vmin(x), clave: num(fmtS(x)), _datos: { ec: R.ec, X: X[0], cx: X[1], Y: Y[0], cy: Y[1], rx },
      enunciado: [`En ${R.ec}, el ${X[0]} ${verbo(X[2])} a `, v('f', vmin(rx)), '.'], pregunta: [`¿A qué velocidad ${verbo(Y[2])} el ${Y[0]}?`],
      datos: [D1.coef, `Coeficientes: ${X[0]}, ${X[1]}; ${Y[0]}, ${Y[1]}`],
      errores: [errN('C-E03', rx, 'mol/(L·min)', t => `Bien que las dos van a la par. Pero no al mismo ritmo: ${t} olvida que van ${X[1]} ${X[0]} por cada ${Y[1]} ${Y[0]}`),
        errN('QM-COEF-INV', rx * X[1] / Y[1], 'mol/(L·min)', t => `Bien que usas los coeficientes. Pero al revés: multiplicar por ${X[1]}/${Y[1]} da ${t}`),
        errN('QM-VREAC', u, 'mol/(L·min)', t => `Bien dividido entre ${X[1]}: esa es la velocidad de la reacción, ${t}. Falta multiplicar por ${Y[1]}, el coeficiente del ${Y[0]}`),
        errN('QM-SOLO-MULT', rx * Y[1], 'mol/(L·min)', t => `Bien que multiplicas por ${Y[1]}. Pero antes hay que dividir entre ${X[1]}: sin eso da ${t}`)],
      solucion: [[`Por cada ${X[1]} ${X[0]} van ${Y[1]} ${Y[0]}:`], [`${fmtS(rx)} · ${Y[1]}/${X[1]}`, ig(x, vmin(x)), v('f', vmin(x))]],
      pasos: [paso('pide', `Piden la velocidad del ${Y[0]}; dan la del ${X[0]}.`),
        paso('datos', [`${R.ec}; el ${X[0]} ${verbo(X[2])} a `, v('f', vmin(rx)), '.']),
        paso('regla', 'Las velocidades van en la proporción de los coeficientes: cada una dividida entre su coeficiente da lo mismo.', [`v(${Y[0]}) / ${Y[1]} = v(${X[0]}) / ${X[1]}`]),
        paso('cuentas', `Divido entre ${X[1]} y multiplico por ${Y[1]}.`, [`${fmtS(rx)} / ${X[1]} = ${fmtS(u)};   ${fmtS(u)} · ${Y[1]}`, ig(x, vmin(x)), v('f', vmin(x))]),
        paso('sentido', `El ${Y[0]} tiene ${Y[1] > X[1] ? 'mayor' : 'menor'} coeficiente que el ${X[0]}: va ${Y[1] > X[1] ? 'más rápido' : 'más lento'}.`)],
      respuesta: [`El ${Y[0]}: `, v('f', vmin(x))] };
  }
  function unidadesCoef(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 50; k++) {
      const R = rng.elegir(REAC[banco] || REAC.ahoraTu), P = rng.elegir(R.e.filter(e => e[1] > 1)), dt = rng.elegir([1, 2, 4, 5]), w = rng.elegir([0.0005, 0.001, 0.002, 0.0025, 0.004]);
      const dc = red(P[1] * dt * 60 * w);
      if (!(dc >= 0.06 && dc <= 1.5) || !P) continue;
      const x = w, sumaC = R.e.reduce((a, e) => a + e[1], 0);
      return { correcta: vseg(x), clave: num(fmtS(x)), _datos: { ec: R.ec, P: P[0], c: P[1], dt, dc, sumaC },
        enunciado: [`En ${R.ec}, la concentración del ${P[0]} ${P[2] === 'r' ? 'baja' : 'sube'} `, v('o', molL(dc)), ' en ', v('i', `${dt} min`), '.'],
        pregunta: ['¿Cuál es la velocidad media de la reacción, en mol/(L·s)?'], datos: [D1.vr, D1.min],
        errores: [errN('U6-min-como-s', w * 60, 'mol/(L·s)', t => `Bien el coeficiente. Pero ${dt} min no son ${dt} s: sin pasar a segundos da ${t}`),
          errN('C-E03', w * P[1], 'mol/(L·s)', t => `Bien en segundos: es la velocidad del ${P[0]}, ${t}. Falta dividir entre su coeficiente, ${P[1]}`),
          errN('QM-MIN-COEF', w * 60 * P[1], 'mol/(L·s)', t => `Bien que divides el cambio entre el tiempo. Pero sin segundos y sin coeficiente da ${t}`),
          errN('QM-COEF-INV', w * P[1] * P[1], 'mol/(L·s)', t => `Bien los segundos. Pero el coeficiente divide: multiplicar por ${P[1]} da ${t}`),
          errN('QM-SUMA-COEF', w * P[1] / sumaC, 'mol/(L·s)', t => `Bien los segundos. Pero se divide entre el coeficiente del ${P[0]}, ${P[1]}, no entre la suma de todos, ${sumaC}: ${t}`)],
        solucion: [[`${dt} min son ${dt * 60} s, y la velocidad del ${P[0]} se divide entre su coeficiente, ${P[1]}.`], [`v = ${fmtS(dc)} / (${P[1]} · ${dt * 60})`, ig(x, vseg(x)), v('f', vseg(x))]],
        pasos: [paso('pide', 'Piden una sola velocidad para toda la reacción, en segundos.'),
          paso('datos', [`${R.ec}; el ${P[0]} cambia `, v('o', molL(dc)), ' en ', v('i', `${dt} min`), '.']),
          paso('regla', 'La velocidad de la reacción es la de una especie dividida entre su coeficiente.', [`v = Δ[${P[0]}] / (${P[1]} · Δt)`]),
          paso('cuentas', 'Paso a segundos y divido entre el coeficiente.', [`Δt = ${dt} · 60 = ${dt * 60} s;   v = ${fmtS(dc)} / (${P[1]} · ${dt * 60})`, ig(x, vseg(x)), v('f', vseg(x))]),
          paso('sentido', `Es un número pequeño: en cada segundo cambia poco, y el ${P[0]} cambia ${P[1]} veces eso.`)],
        respuesta: ['v = ', v('f', vseg(x))] };
    }
    return null;
  }

  // =====================================================================================================================
  // ---- Idea 2: el perfil de energía ----
  const D2 = {
    ea: 'Energía de activación Eₐ: de la energía de los reactivos hasta la cima, el complejo activado',
    inv: 'Eₐ de la reacción inversa: de la energía de los productos hasta la misma cima',
    dH: 'Calor de reacción: ΔH = energía de los productos − energía de los reactivos',
  };
  const NIV = { ahoraTu: { R: [20, 30, 40, 50, 60, 80], Ea: [60, 70, 80, 90, 100, 120, 140], dH: [-90, -70, -50, -40, -30, -20, 20, 30, 40, 50] },
    resuelve: { R: [10, 70, 90], Ea: [75, 85, 110, 130], dH: [-65, -45, -25, 35, 45] } };
  const nivPerfil = (rng, banco) => {
    const N = NIV[banco] || NIV.ahoraTu, R = rng.elegir(N.R), Ea = rng.elegir(N.Ea), dH = rng.elegir(N.dH.filter(d => d < Ea - 10 && R + d >= 0));
    const p = MC.perfil({ Ea, dH });
    return { R, Ea, dH, C: R + Ea, P: R + dH, inv: p.EaVuelta, tipo: p.tipo };
  };
  const energia = n => ['Reactivos: ', v('e', kJ(n.R)), '; cima: ', v('e', kJ(n.C)), '; productos: ', v('e', kJ(n.P)), '.'];
  function eaDirecta(rng, banco = 'ahoraTu') {
    const n = nivPerfil(rng, banco), x = n.Ea;
    return { correcta: kJ(x), clave: x, _datos: { R: n.R, C: n.C, P: n.P },
      enunciado: ['En el perfil de energía de una reacción se lee esto. ', ...energia(n)], pregunta: ['¿Cuál es su energía de activación?'], datos: [D2.ea],
      errores: [errN('CI12', n.C, 'kJ/mol', t => `Bien que Eₐ llega hasta la cima. Pero se mide desde los reactivos, no desde cero: ${t} es la altura de la cima`),
        errN('QM-EA-INV', n.inv, 'kJ/mol', t => `Bien que llegas a la cima. Pero ${t} parte de los productos: esa es la barrera de la reacción inversa`),
        errN('CI5', n.dH, 'kJ/mol', t => `Bien la resta de productos y reactivos. Pero eso es ΔH, ${t}; la barrera va hasta la cima`, true)],
      solucion: [['De los reactivos a la cima:'], [`Eₐ = ${n.C} − ${n.R} = `, v('e', kJ(x))]],
      pasos: [paso('pide', 'Piden la barrera que deben vencer los reactivos.'), paso('datos', energia(n)),
        paso('regla', 'La energía de activación se mide desde los reactivos hasta la cima.', ['Eₐ = E(cima) − E(reactivos)']),
        paso('cuentas', 'Resto.', [`Eₐ = ${n.C} − ${n.R} = `, v('e', kJ(x))]),
        paso('sentido', 'Es positiva: la cima siempre está por encima de los reactivos.')],
      respuesta: ['Eₐ = ', v('e', kJ(x))] };
  }
  function eaInversa(rng, banco = 'ahoraTu') {
    const n = nivPerfil(rng, banco), x = n.inv;
    return { correcta: kJ(x), clave: x, _datos: { R: n.R, C: n.C, P: n.P },
      enunciado: ['En el perfil de energía de una reacción se lee esto. ', ...energia(n)], pregunta: ['¿Cuál es la energía de activación de la reacción inversa, de productos a reactivos?'], datos: [D2.ea, D2.inv],
      errores: [errN('CI5', n.Ea, 'kJ/mol', t => `Bien que la barrera llega a la cima. Pero ${t} parte de los reactivos: es la de ida`),
        errN('CI12', n.C, 'kJ/mol', t => `Bien que llegas a la cima. Pero se mide desde los productos, no desde cero: ${t} es la altura de la cima`),
        errN('QM-DH', Math.abs(n.dH), 'kJ/mol', t => `Bien que miras de productos a reactivos. Pero eso es el calor de reacción, ${t}; la barrera sube hasta la cima`)],
      solucion: [['La inversa parte de los productos:'], [`Eₐ inversa = ${n.C} − ${n.P} = `, v('e', kJ(x))]],
      pasos: [paso('pide', 'Piden la barrera del camino de vuelta, de productos a reactivos.'), paso('datos', energia(n)),
        paso('regla', 'Las dos barreras llegan a la misma cima; la de ida parte de los reactivos y la inversa, de los productos.', ['Eₐ inversa = E(cima) − E(productos)']),
        paso('cuentas', 'Resto.', [`Eₐ inversa = ${n.C} − ${n.P} = `, v('e', kJ(x))]),
        paso('sentido', n.dH < 0 ? 'Es exotérmica: los productos están más abajo, y su barrera de vuelta es mayor que la de ida.' : 'Es endotérmica: los productos están más arriba, y su barrera de vuelta es menor que la de ida.')],
      respuesta: [v('e', kJ(x))] };
  }
  function perfilCompleto(rng, banco = 'ahoraTu') {
    const n = nivPerfil(rng, banco), x = n.inv;
    return { correcta: kJ(x), clave: x, _datos: { Ea: n.Ea, dH: n.dH, R: n.R },
      enunciado: [`Una reacción ${n.tipo} tiene `, v('e', `Eₐ = ${kJ(n.Ea)}`), ' y ', v('e', `ΔH = ${kJ(n.dH)}`), '. Sus reactivos están a ', v('e', kJ(n.R)), '.'],
      pregunta: ['¿Cuál es la energía de activación de la reacción inversa?'], datos: [D2.ea, D2.inv, D2.dH],
      errores: [errN('QM-SIGNO', n.Ea + n.dH, 'kJ/mol', t => `Bien que juntas Eₐ y ΔH. Pero con el signo cambiado: ${n.Ea} + (${fmt(n.dH, 0)}) da ${t}, y los productos están ${n.dH < 0 ? 'más abajo' : 'más arriba'}`),
        errN('CI5', n.Ea, 'kJ/mol', t => `Bien que las dos llegan a la misma cima. Pero parten de alturas distintas: ${t} es la de ida`),
        errN('CI12', n.C, 'kJ/mol', t => `Bien la altura de la cima, ${t}. Pero eso se mide desde cero; la barrera inversa parte de los productos`),
        errN('QM-DH', Math.abs(n.dH), 'kJ/mol', t => `Bien que ΔH separa productos y reactivos. Pero ${t} no llega a la cima`)],
      solucion: [[`La cima está Eₐ sobre los reactivos, y los productos, ΔH respecto de ellos. La vuelta sube de los productos a la cima.`], [`cima: ${n.R} + ${n.Ea} = ${n.C};   productos: ${n.R} + (${fmt(n.dH, 0)}) = ${n.P};   Eₐ inversa = ${n.C} − ${n.P} = `, v('e', kJ(x))]],
      pasos: [paso('pide', 'Piden la barrera de vuelta: de los productos a la cima.'),
        paso('datos', [v('e', `Eₐ = ${kJ(n.Ea)}`), '; ', v('e', `ΔH = ${kJ(n.dH)}`), '; reactivos a ', v('e', kJ(n.R)), '.']),
        paso('regla', 'Con las alturas: la cima es reactivos más Eₐ, los productos son reactivos más ΔH, y la inversa va de productos a cima.', ['Eₐ inversa = Eₐ − ΔH']),
        paso('cuentas', 'Ubico la cima y los productos.', [`${n.R} + ${n.Ea} = ${n.C};   ${n.R} + (${fmt(n.dH, 0)}) = ${n.P}`]),
        paso('cuentas', 'Resto.', [`${n.C} − ${n.P} = `, v('e', kJ(x))]),
        paso('sentido', `Con la fórmula corta: ${n.Ea} − (${fmt(n.dH, 0)}) = ${x}. La altura de los reactivos no hacía falta.`)],
      respuesta: [v('e', kJ(x))] };
  }

  // =====================================================================================================================
  // ---- Idea 3: qué acelera una reacción ----
  const D3 = {
    reg: q => `En esta reacción, la velocidad se multiplica por ${q} cada vez que la temperatura sube 10 °C`,
    tiempo: 'Si la velocidad se multiplica por un número, el tiempo que tarda se divide entre ese número',
    cubo: 'Superficie de un cubo de arista L: 6 · L²',
    sup: 'Al inicio, la velocidad es proporcional a la superficie que toca el ácido',
  };
  const TEMPS = { ahoraTu: [[20, 40], [20, 50], [25, 45], [25, 55], [15, 35], [10, 40], [30, 60], [20, 60]], resuelve: [[35, 55], [5, 35], [18, 48]] };
  function regla10(rng, banco = 'ahoraTu') {
    const [T1, T2] = rng.elegir(TEMPS[banco] || TEMPS.ahoraTu), q = rng.elegir([2, 2, 3]), n = (T2 - T1) / 10;
    if (q === 3 && n > 3) return null;
    const r = MC.regla10(T2 - T1, q), x = red(r.valor);
    return { correcta: veces(x), clave: x, _datos: { T1, T2, q },
      enunciado: ['Una reacción pasa de ', v('h', `${T1} °C`), ' a ', v('h', `${T2} °C`), '.'], pregunta: ['¿Cuántas veces más rápida va?'], datos: [D3.reg(q)],
      errores: [errN('QM-LINEAL', r.lineal, 'veces', t => `Bien los ${n} saltos de 10 °C. Pero cada salto multiplica lo que ya había: ${q} · ${n} da ${t}`),
        errN('QM-UNA-VEZ', q, 'veces', t => `Bien que la velocidad sube. Pero ${t} multiplica una sola vez, y son ${n} saltos de 10 °C`),
        errN('QM-SALTOS', n, 'veces', t => `Bien contados los saltos de 10 °C. Pero ${t} es cuántos son, no cuánto multiplican`),
        errN('QM-SALTO-MAS', q ** (n + 1), 'veces', t => `Bien que multiplicas por ${q} en cada salto. Pero cuentas las ${n + 1} temperaturas, no los ${n} saltos: ${t}`),
        errN('QM-POT-INV', n ** q, 'veces', t => `Bien que hay una potencia. Pero al revés: ${n} elevado a ${q} da ${t}`)],
      solucion: [[`Son ${n} saltos de 10 °C:`], [`${Array(n).fill(q).join(' · ')} = ${fmtS(x)}`]],
      pasos: [paso('pide', 'Piden cuántas veces se multiplica la velocidad.'), paso('datos', ['De ', v('h', `${T1} °C`), ' a ', v('h', `${T2} °C`), `; cada 10 °C, por ${q}.`]),
        paso('regla', `Cada salto de 10 °C multiplica por ${q} la velocidad que ya había.`, [`factor = ${q} elevado al número de saltos`]),
        paso('cuentas', 'Cuento los saltos y multiplico.', [`(${T2} − ${T1}) / 10 = ${n};   ${Array(n).fill(q).join(' · ')} = ${fmtS(x)}`]),
        paso('sentido', 'Crece muy rápido: por eso calentar un poco acelera tanto una reacción.')],
      respuesta: [`${fmtS(x)} veces más rápida`] };
  }
  function tiempo10(rng, banco = 'ahoraTu') {
    const [Ta, Tb] = rng.elegir(TEMPS[banco] || TEMPS.ahoraTu), q = 2, n = (Tb - Ta) / 10;
    if (n > 3) return null;
    const enfria = rng.moneda(), T1 = enfria ? Tb : Ta, T2 = enfria ? Ta : Tb, F = q ** n;
    const t0 = enfria ? rng.elegir([5, 10, 15, 20]) : F * rng.elegir([5, 10, 15, 20, 30]);
    const x = enfria ? t0 * F : t0 / F, mn = y => `${fmtS(y)} min`;
    return { correcta: mn(x), clave: x, _datos: { T1, T2, q, t0 },
      enunciado: ['A ', v('h', `${T1} °C`), ', una reacción termina en ', v('i', mn(t0)), '.'], pregunta: ['¿Cuánto tarda a ', v('h', `${T2} °C`), '?'], datos: [D3.reg(q), D3.tiempo],
      errores: [errN('QM-T-REVES', enfria ? t0 / F : t0 * F, 'min', t => `Bien el factor, ${F}. Pero al ${enfria ? 'enfriar va más lento' : 'calentar va más rápido'}: ${t} ${enfria ? 'divide' : 'multiplica'} el tiempo`),
        errN('QM-LINEAL', enfria ? t0 * q * n : t0 / (q * n), 'min', t => `Bien que el tiempo cambia. Pero el factor es ${q} elevado a ${n}, no ${q} · ${n}: con ${q * n} da ${t}`),
        errN('QM-SALTO-MAS', enfria ? t0 * q ** (n + 1) : t0 / q ** (n + 1), 'min', t => `Bien que multiplicas por ${q} en cada salto. Pero cuentas las ${n + 1} temperaturas, no los ${n} saltos: ${t}`),
        errN('QM-UNA-VEZ', enfria ? t0 * q : t0 / q, 'min', t => `Bien la dirección. Pero son ${n} saltos de 10 °C, no uno: ${t}`),
        errN('CI1', t0, 'min', t => `Bien que es la misma reacción. Pero la temperatura cambia su velocidad: ${t} sería el mismo tiempo`)],
      solucion: [[`${n} saltos de 10 °C: la velocidad ${enfria ? 'se divide' : 'se multiplica'} por ${F}.`], [`${fmtS(t0)} ${enfria ? '·' : '/'} ${F} = `, v('i', mn(x))]],
      pasos: [paso('pide', ['Piden el tiempo a ', v('h', `${T2} °C`), '.']), paso('datos', ['A ', v('h', `${T1} °C`), ' tarda ', v('i', mn(t0)), `; cada 10 °C, la velocidad por ${q}.`]),
        paso('regla', 'Primero el factor de la velocidad; el tiempo cambia al revés.', [enfria ? 't = t₀ · factor' : 't = t₀ / factor']),
        paso('cuentas', 'Factor y tiempo.', [`${q} elevado a ${n} = ${F};   ${fmtS(t0)} ${enfria ? '·' : '/'} ${F} = `, v('i', mn(x))]),
        paso('sentido', enfria ? 'Más frío, más lento: tarda más.' : 'Más caliente, más rápido: tarda menos.')],
      respuesta: [v('i', mn(x))] };
  }
  const CUBOS = { ahoraTu: [[2, 1], [3, 1], [4, 1], [2, 0.5], [1, 0.5], [3, 1.5], [4, 2]], resuelve: [[6, 2], [1.5, 0.5]] };
  function superficie(rng, banco = 'ahoraTu') {
    const [L, l] = rng.elegir(CUBOS[banco] || CUBOS.ahoraTu), k = L / l, v0 = rng.elegir([2, 3, 4, 5, 6]), x = v0 * k, mlmin = y => `${fmtS(y)} mL/min`;
    return { correcta: mlmin(x), clave: x, _datos: { L, l, v0 },
      enunciado: [`En ácido de sobra, un cubo de mármol de ${fmt(L)} cm de arista suelta al inicio `, v('f', mlmin(v0)), ' de gas. Otro igual se corta en cubitos de ', `${fmt(l)} cm.`],
      pregunta: ['¿Cuánto gas suelta al inicio el cortado?'], datos: [D3.cubo, D3.sup],
      errores: [errN('QM-CUBITOS', v0 * k ** 3, 'mL/min', t => `Bien que cortar acelera. Pero no por el número de cubitos, ${fmtS(k ** 3)}: ${t} cuenta cubitos, no superficie`),
        errN('QM-CARA', v0 * k ** 2, 'mL/min', t => `Bien que cuenta la superficie. Pero ${t} multiplica por ${fmtS(k ** 2)}, lo que crece una cara, y no suma las caras de todos los cubitos`),
        errN('QM-MASA', v0, 'mL/min', t => `Bien que la masa de mármol es la misma. Pero la superficie no: ${t} deja la velocidad igual`),
        errN('QM-ARISTA', v0 / k, 'mL/min', t => `Bien que la arista se divide entre ${fmtS(k)}. Pero eso no frena: ${t} baja la velocidad, y la superficie sube`)],
      solucion: [[`Se comparan las superficies: el cubo entero y los ${fmtS(k ** 3)} cubitos, cada uno con 6 caras. Crece ${fmtS(k)} veces, y la velocidad también.`], [`6 · ${fmt(L)}² = ${fmtS(6 * L * L)} cm²;   ${fmtS(k ** 3)} · 6 · ${fmt(l)}² = ${fmtS(6 * L * L * k)} cm²;   ${fmtS(v0)} · ${fmtS(k)} = `, v('f', mlmin(x))]],
      pasos: [paso('pide', 'Piden la velocidad inicial con más superficie.'),
        paso('datos', [`Cubo de ${fmt(L)} cm que suelta `, v('f', mlmin(v0)), `; cubitos de ${fmt(l)} cm.`]),
        paso('regla', 'Cortar no cambia la masa: cambia la superficie que toca el ácido, y la velocidad inicial crece igual que ella.', ['superficie del cubo = 6 · L²']),
        paso('cuentas', 'Superficie antes y después.', [`6 · ${fmt(L)}² = ${fmtS(6 * L * L)};   ${fmtS(k ** 3)} · 6 · ${fmt(l)}² = ${fmtS(6 * L * L * k)}`]),
        paso('cuentas', 'La velocidad crece lo mismo que la superficie.', [`${fmtS(v0)} · ${fmtS(k)} = `, v('f', mlmin(x))]),
        paso('sentido', 'Al final las dos dan el mismo gas: hay el mismo mármol. El cortado lo suelta antes.')],
      respuesta: [v('f', mlmin(x))] };
  }

  // =====================================================================================================================
  // ---- Idea 4: catalizador y mecanismo ----
  const D4 = {
    cat: 'Un catalizador baja la cima del perfil; los reactivos y los productos quedan a la misma energía',
    mec: 'Catalizador: entra en una etapa y vuelve a salir en otra. Intermediario: sale en una etapa y se gasta en la siguiente',
    lenta: 'La etapa lenta es la de mayor barrera, medida desde donde empieza esa etapa',
  };
  function eaCatalizada(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 40; k++) {
      const n = nivPerfil(rng, banco), baja = rng.elegir([20, 30, 40, 50]), Cc = n.C - baja, x = n.Ea - baja;
      if (x <= 10 || Cc <= Math.max(n.R, n.P) + 10) continue;
      if ([n.R, n.P, n.C, Cc, baja].includes(x)) continue; // la respuesta no puede coincidir con un nivel que ya se ve
      MC.perfil({ Ea: n.Ea, dH: n.dH, EaCat: x });
      const ener = ['Reactivos: ', v('e', kJ(n.R)), '; productos: ', v('e', kJ(n.P)), '; cima sin catalizador: ', v('e', kJ(n.C)), '; con catalizador: ', v('e', kJ(Cc)), '.'];
      return { correcta: kJ(x), clave: x, _datos: { R: n.R, C: n.C, Cc, P: n.P },
        enunciado: ['Se mide el perfil de una reacción sin catalizador y con él. ', ...ener], pregunta: ['¿Cuál es la energía de activación con catalizador?'], datos: [D2.ea, D4.cat],
        errores: [errN('QM-BAJA', baja, 'kJ/mol', t => `Bien que el catalizador baja la cima. Pero ${t} es cuánto bajó; la barrera nueva se mide desde los reactivos`),
          errN('CI12', Cc, 'kJ/mol', t => `Bien la cima con catalizador. Pero ${t} es su altura desde cero; Eₐ empieza en los reactivos`),
          errN('CI7', n.Ea, 'kJ/mol', t => `Bien medido desde los reactivos. Pero ${t} es la barrera sin catalizador, la de la cima más alta`),
          errN('QM-EA-INV', Cc - n.P, 'kJ/mol', t => `Bien la cima con catalizador. Pero ${t} parte de los productos: es la inversa`)],
        solucion: [['De los reactivos a la cima con catalizador:'], [`Eₐ = ${Cc} − ${n.R} = `, v('e', kJ(x))]],
        pasos: [paso('pide', 'Piden la barrera del camino con catalizador.'), paso('datos', ener),
          paso('regla', 'Con catalizador cambia la cima; la barrera se mide igual, desde los reactivos.', ['Eₐ = E(cima nueva) − E(reactivos)']),
          paso('cuentas', 'Resto.', [`Eₐ = ${Cc} − ${n.R} = `, v('e', kJ(x))]),
          paso('sentido', `Bajó ${baja} kJ/mol respecto de ${n.Ea}; ΔH sigue siendo ${fmt(n.dH, 0)} kJ/mol.`)],
        respuesta: ['Eₐ = ', v('e', kJ(x))] };
    }
    return null;
  }
  // Mecanismos de dos etapas (especie → coeficiente). La teoría usa en «Juega» el del agua oxigenada con yoduro: aquí no va.
  const MECS = {
    ahoraTu: [
      { et: [{ r: { 'O₃': 1, 'Cl': 1 }, p: { 'ClO': 1, 'O₂': 1 } }, { r: { 'ClO': 1, 'O': 1 }, p: { 'Cl': 1, 'O₂': 1 } }], que: 'en la capa de ozono' },
      { et: [{ r: { 'NO₂': 2 }, p: { 'NO₃': 1, 'NO': 1 } }, { r: { 'NO₃': 1, 'CO': 1 }, p: { 'NO₂': 1, 'CO₂': 1 } }], que: 'del NO₂ con CO' },
      { et: [{ r: { 'NO': 2 }, p: { 'N₂O₂': 1 } }, { r: { 'N₂O₂': 1, 'O₂': 1 }, p: { 'NO₂': 2 } }], que: 'del NO con oxígeno' },
      { et: [{ r: { 'SO₂': 2, 'NO₂': 2 }, p: { 'SO₃': 2, 'NO': 2 } }, { r: { 'NO': 2, 'O₂': 1 }, p: { 'NO₂': 2 } }], que: 'del SO₂ con oxígeno' },
      { et: [{ r: { 'H₂': 1, 'ICl': 1 }, p: { 'HI': 1, 'HCl': 1 } }, { r: { 'HI': 1, 'ICl': 1 }, p: { 'I₂': 1, 'HCl': 1 } }], que: 'del hidrógeno con ICl' },
    ],
    resuelve: [
      { et: [{ r: { 'O₃': 1, 'NO': 1 }, p: { 'NO₂': 1, 'O₂': 1 } }, { r: { 'NO₂': 1, 'O': 1 }, p: { 'NO': 1, 'O₂': 1 } }], que: 'del ozono con NO' },
      { et: [{ r: { 'NO': 1, 'Br₂': 1 }, p: { 'NOBr₂': 1 } }, { r: { 'NOBr₂': 1, 'NO': 1 }, p: { 'NOBr': 2 } }], que: 'del NO con bromo' },
    ],
  };
  const lado = o => Object.entries(o).map(([s, c]) => `${c > 1 ? `${c} ` : ''}${s}`).join(' + ');
  const etapaTxt = e => `${lado(e.r)} → ${lado(e.p)}`;
  function especieMecanismo(rng, banco = 'ahoraTu') {
    const Mc = rng.elegir(MECS[banco] || MECS.ahoraTu), M = MC.mecanismo(Mc.et);
    const pide = M.catalizadores.length && rng.moneda() ? 'catalizador' : 'intermediario';
    const x = pide === 'catalizador' ? M.catalizadores[0] : M.intermediarios[0];
    const otro = pide === 'catalizador' ? M.intermediarios[0] : M.catalizadores[0];
    const e1 = etapaTxt(Mc.et[0]), e2 = etapaTxt(Mc.et[1]);
    return { correcta: x, clave: x, _datos: { e1, e2, pide },
      enunciado: [`Un mecanismo ${Mc.que} tiene dos etapas. Etapa 1: ${e1}. Etapa 2: ${e2}.`], pregunta: [`¿Cuál es el ${pide}?`], datos: [D4.mec],
      errores: [otro ? err('QM-CAT-INT', otro, `Bien que ${otro} no está en la ecuación global. Pero ${pide === 'catalizador' ? 'sale primero en una etapa y se gasta después: es intermediario' : 'entra primero y vuelve a salir: es catalizador'}`) : null,
        ...M.reactivos.map(s => err('C-E13', s, `Bien que ${s} entra en una etapa. Pero no vuelve a salir: se gasta, es un reactivo de la reacción global`)),
        ...M.productos.map(s => err('QM-PRODUCTO', s, `Bien que ${s} sale en una etapa. Pero nadie lo gasta después: es un producto de la reacción global`))],
      solucion: [[`${x} ${pide === 'catalizador' ? 'entra en la etapa 1 y sale en la 2' : 'sale en la etapa 1 y se gasta en la 2'}:`], [`${pide}: ${x}`]],
      pasos: [paso('pide', `Piden el ${pide}: una especie que no queda en la ecuación global.`), paso('datos', [`Etapa 1: ${e1}. Etapa 2: ${e2}.`]),
        paso('regla', 'Se suman las etapas y se tacha lo que aparece a los dos lados. Lo tachado que primero entra es catalizador; lo que primero sale, intermediario.'),
        paso('cuentas', `Sumo y tacho: queda ${lado(M.global.r)} → ${lado(M.global.p)}.`, [`${x}: ${pide === 'catalizador' ? 'entra en la etapa 1 y sale en la 2' : 'sale en la etapa 1 y entra en la 2'}`]),
        paso('sentido', `${x} no aparece en la ecuación global: se tachó al sumar.`)],
      respuesta: [`${pide[0].toUpperCase()}${pide.slice(1)}: ${x}`] };
  }
  function etapaLenta(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 60; k++) {
      const R = rng.elegir(banco === 'resuelve' ? [30, 50] : [20, 40, 60]), a1 = rng.elegir([40, 50, 60, 70, 80, 90]), i = rng.elegir([-20, -10, 10, 20, 30]),
        a2 = rng.elegir([30, 40, 50, 60, 70, 80]), d = rng.elegir([-40, -30, -20, -10]);
      const TS1 = R + a1, I = R + i, TS2 = I + a2, P = I + d;
      if (a1 === a2 || P < 0 || TS1 <= I) continue;
      const p = MC.perfilDosEtapas({ R, TS1, I, TS2, P }), x = p.EaLenta;
      const ener = ['Reactivos ', v('e', kJ(R)), '; primera cima ', v('e', kJ(TS1)), '; valle ', v('e', kJ(I)), '; segunda cima ', v('e', kJ(TS2)), '; productos ', v('e', kJ(P)), '.'];
      return { correcta: kJ(x), clave: x, _datos: { R, TS1, I, TS2, P },
        enunciado: ['Un perfil de dos etapas tiene estas energías. ', ...ener], pregunta: ['¿Cuál es la energía de activación de la etapa lenta?'], datos: [D2.ea, D4.lenta],
        errores: [errN('CI11', Math.min(p.Ea1, p.Ea2), 'kJ/mol', t => `Bien medida la barrera de una etapa. Pero ${t} es la menor: esa etapa es la rápida`),
          errN('C-E20', Math.max(TS1, TS2) - R, 'kJ/mol', t => `Bien que miras la cima más alta. Pero la segunda etapa empieza en el valle, no en los reactivos: ${t} mide desde los reactivos`),
          errN('CI12', Math.max(TS1, TS2), 'kJ/mol', t => `Bien que buscas la cima mayor. Pero ${t} es su altura desde cero; la barrera empieza donde empieza la etapa`),
          errN('QM-DH', Math.abs(P - R), 'kJ/mol', t => `Bien que comparas el inicio y el final. Pero ${t} es el calor de reacción, no una barrera`)],
        solucion: [[`Cada barrera, desde donde empieza su etapa. La mayor es la de la etapa ${p.lenta}, la lenta.`], [`etapa 1: ${TS1} − ${R} = ${p.Ea1};   etapa 2: ${TS2} − ${I} = ${p.Ea2};   la lenta: `, v('e', kJ(x))]],
        pasos: [paso('pide', 'Piden la barrera de la etapa que limita la velocidad.'), paso('datos', ener),
          paso('regla', 'Cada etapa tiene su barrera, desde donde empieza hasta su cima. La lenta es la de mayor barrera.', ['Eₐ = E(cima) − E(inicio de la etapa)']),
          paso('cuentas', 'Las dos barreras y comparo.', [`${TS1} − ${R} = ${p.Ea1};   ${TS2} − ${I} = ${p.Ea2};   la mayor: `, v('e', kJ(x))]),
          paso('sentido', `La etapa ${p.lenta} es la lenta: la reacción entera no puede ir más rápido que ella.`)],
        respuesta: [v('e', kJ(x))] };
    }
    return null;
  }

  // =====================================================================================================================
  // ---- Idea 5: ley de velocidad y orden ----
  const D5 = {
    // Con la letra de la especie del problema: un problema con [X] no lleva datos con [A] (lector en frío, 3 dic).
    ley: s => `Ley de velocidad: v = k · [${s}]ˣ, con x el orden respecto de ${s}`,
    ley2: (a, b) => `Ley de velocidad: v = k · [${a}]ˣ · [${b}]ʸ`,
    fac: s => `Si [${s}] se multiplica por f, la velocidad se multiplica por f elevado a x`,
    exp: 'Los órdenes se hallan con experimentos, no con los coeficientes',
  };
  // Una sustancia real va con su orden medido (NO₂ y HI al descomponerse, NO con O₂ y NOBr: segundo orden); un reactivo
  // con letra puede tener cualquiera (auditoría del 3 dic: «tercer orden respecto del N₂O₅» enseñaba algo falso).
  const ESP5 = { ahoraTu: [['del NO₂', 'NO₂', 2], ['del HI', 'HI', 2], ['del NO', 'NO', 2], ['del reactivo A', 'A', 0], ['del reactivo B', 'B', 0]], resuelve: [['del NOBr', 'NOBr', 2], ['del reactivo X', 'X', 0]] };
  const ORD = { 1: 'primer orden', 2: 'segundo orden', 3: 'tercer orden' };
  function factorOrden(rng, banco = 'ahoraTu') {
    const [nom, sim, real] = rng.elegir(ESP5[banco] || ESP5.ahoraTu), x0 = real || rng.elegir([2, 2, 3]), fr = rng.elegir(x0 === 3 ? [2, 3] : [2, 3, 4]);
    const r = MC.factor({ A: x0 }, { A: fr }), x = red(r.valor);
    const ley = `v = k · [${sim}]${x0 === 2 ? '²' : '³'}`;
    return { correcta: veces(x), clave: x, _datos: { x: x0, f: fr },
      enunciado: [`Una reacción es de ${ORD[x0]} respecto ${nom}. Su concentración se multiplica por ${fr}.`], pregunta: ['¿Cuántas veces cambia la velocidad?'], datos: [`Ley de velocidad: ${ley}`, D5.fac(sim)],
      errores: [errN('C-E10', fr, 'veces', t => `Bien que la velocidad sube con [${sim}]. Pero no en la misma proporción: ${t} sería primer orden`),
        errN('QM-LINEAL', fr * x0, 'veces', t => `Bien que el orden importa. Pero es exponente, no factor: ${fr} · ${x0} da ${t}`),
        errN('QM-POT-INV', x0 ** fr, 'veces', t => `Bien que hay una potencia. Pero al revés: ${x0} elevado a ${fr} da ${t}`),
        errN('QM-UNO-MAS', fr ** (x0 + 1), 'veces', t => `Bien que el factor se eleva. Pero al orden, ${x0}; elevar a ${x0 + 1} da ${t}`),
        errN('QM-SUMA', fr + x0, 'veces', t => `Bien que juntas el factor y el orden. Pero se elevan, no se suman: ${t}`)],
      solucion: [[`[${sim}] por ${fr}, elevado a ${x0}:`], [`${Array(x0).fill(fr).join(' · ')} = ${fmtS(x)}`]],
      pasos: [paso('pide', 'Piden cuántas veces se multiplica la velocidad.'), paso('datos', [`${ley}; [${sim}] se multiplica por ${fr}.`]),
        paso('regla', 'k no cambia; el factor de la concentración se eleva al orden.', ['factor de v = f elevado a x']),
        paso('cuentas', 'Elevo.', [`${Array(x0).fill(fr).join(' · ')} = ${fmtS(x)}`]),
        paso('sentido', `Con orden ${x0}, la velocidad crece más rápido que la concentración.`)],
      respuesta: [`${fmtS(x)} veces`] };
  }
  // Con una reacción real, el orden es el medido, distinto del coeficiente (N₂O₅ y ICl: 1; NO₂ con CO: 2; H₂ con NO: 1).
  // Con letras, cualquier orden distinto del coeficiente (auditoría del 3 dic: antes se inventaban órdenes de reacciones reales).
  const ECS5 = { ahoraTu: [['2 N₂O₅ → 4 NO₂ + O₂', 'N₂O₅', 2, 1], ['NO₂ + CO → NO + CO₂', 'NO₂', 1, 2], ['H₂ + 2 ICl → I₂ + 2 HCl', 'ICl', 2, 1], ['A + 3 B → C', 'B', 3, 0], ['2 A + B → C', 'A', 2, 0], ['A + B → C', 'B', 1, 0]],
    resuelve: [['2 H₂ + 2 NO → N₂ + 2 H₂O', 'H₂', 2, 1], ['2 X + Y → Z', 'X', 2, 0]] };
  const ORDT = x => (x === 0 ? 'Orden 0' : `Orden ${x}`);
  function ordenTabla(rng, banco = 'ahoraTu') {
    const [ec, s, coef, real] = rng.elegir(ECS5[banco] || ECS5.ahoraTu), x = real || rng.elegir([1, 2, 2, 3].filter(y => y !== coef)), fr = rng.elegir(x === 3 ? [2] : [2, 3]);
    const c1 = rng.elegir([0.01, 0.02, 0.05, 0.1]), v1 = rng.elegir([0.002, 0.004, 0.005, 0.008]), F = fr ** x, v2 = red(v1 * F), c2 = red(c1 * fr);
    const tabla = [`Experimento 1: [${s}] = ${fmtS(c1)} mol/L, v = ${fmtS(v1)} mol/(L·s)`, `Experimento 2: [${s}] = ${fmtS(c2)} mol/L, v = ${fmtS(v2)} mol/(L·s)`];
    return { correcta: ORDT(x), clave: x, _datos: { ec, s, coef, f: fr, F, x },
      enunciado: [`Para ${ec}, en dos experimentos solo cambia `, v('o', `[${s}]`), ': de ', v('o', molL(c1)), ' a ', v('o', molL(c2)), '; ', v('f', 'v'), ': de ', v('f', vseg(v1)), ' a ', v('f', vseg(v2)), '.'],
      pregunta: [`¿Cuál es el orden respecto de ${s}?`], datos: [D5.ley(s), D5.exp],
      errores: [err('CI9', ORDT(coef), `Bien que buscas un número entero. Pero ${coef} es el coeficiente de ${s} en la ecuación; el orden sale de los experimentos`),
        err('QM-FACTOR-V', ORDT(F), `Bien el factor de la velocidad, ${F}. Pero el orden es el exponente: ${fr} elevado a ${x} da ${F}`),
        x !== 1 ? err('C-E10', ORDT(1), `Bien que la velocidad sube con [${s}]. Pero sube ${F} veces, no ${fr}: no es primer orden`) : null,
        err('QM-UNO-MAS', ORDT(x + 1), `Bien el cociente de velocidades, ${F}. Pero ${fr} elevado a ${x + 1} da ${fr ** (x + 1)}, no ${F}`),
        x > 1 ? err('QM-UNO-MENOS', ORDT(x - 1), `Bien que comparas los dos cocientes. Pero ${fr} elevado a ${x - 1} da ${fr ** (x - 1)}, no ${F}`) : null,
        x === 1 ? err('QM-CERO', ORDT(0), `Bien que comparas los experimentos. Pero con orden 0 la velocidad no cambiaría, y aquí se multiplica por ${F}`) : null],
      solucion: [[`[${s}] por ${fr} y v por ${F}:`], [`${fr} elevado a x = ${F}, así que x = ${x}`]],
      pasos: [paso('pide', `Piden el exponente de [${s}] en la ley de velocidad.`), paso('datos', tabla),
        paso('regla', 'Se divide un experimento entre el otro: k se va, y queda el factor de la concentración elevado al orden.', [`v₂ / v₁ = ([${s}]₂ / [${s}]₁) elevado a x`]),
        paso('cuentas', 'Los dos cocientes.', [`${fmtS(v2)} / ${fmtS(v1)} = ${F};   ${fmtS(c2)} / ${fmtS(c1)} = ${fr};   ${fr} elevado a ${x} = ${F}`]),
        paso('sentido', `El coeficiente de ${s} en la ecuación es ${coef}, y el orden salió ${x}: no tienen por qué coincidir.`)],
      respuesta: [`${ORDT(x)} respecto de ${s}`] };
  }
  const LEYES = { ahoraTu: [['2 NO + O₂ → 2 NO₂', 'NO', 'O₂', 2, 1, 2, 1], ['A + B → C', 'A', 'B', 1, 2, 1, 1], ['2 A + B → C', 'A', 'B', 1, 1, 2, 1], ['A + 2 B → C', 'A', 'B', 2, 0, 1, 2],
    ['H₂ + 2 ICl → I₂ + 2 HCl', 'H₂', 'ICl', 1, 1, 1, 2]], resuelve: [['2 H₂ + 2 NO → N₂ + 2 H₂O', 'NO', 'H₂', 2, 1, 2, 2], ['A + B → 2 C', 'A', 'B', 0, 2, 1, 1]] };
  const veloz = x => `${fmtS(x)} mol/(L·s)`;
  function leyTabla(rng, banco = 'ahoraTu') {
    const [ec, A, B, x, y, ca, cb] = rng.elegir(LEYES[banco] || LEYES.ahoraTu), a0 = 0.1, b0 = 0.1, v0 = rng.elegir([0.002, 0.003, 0.004, 0.005]);
    const fa = rng.elegir([2, 3]), fb = rng.elegir([2, 3]);
    const v2 = red(v0 * 2 ** x), v3 = red(v0 * 2 ** y), r = MC.factor({ A: x, B: y }, { A: fa, B: fb }), val = red(v0 * r.valor);
    const lin = [`Experimento 1: [${A}] = 0,1; [${B}] = 0,1; v = ${fmtS(v0)}`, `Experimento 2: [${A}] = 0,2; [${B}] = 0,1; v = ${fmtS(v2)}`,
      `Experimento 3: [${A}] = 0,1; [${B}] = 0,2; v = ${fmtS(v3)}`, 'Concentraciones en mol/L; velocidades en mol/(L·s)'];
    const ley = `v = k · [${A}]${['⁰', '', '²', '³'][x]} · [${B}]${['⁰', '', '²', '³'][y]}`.replace(' · [' + B + ']⁰', '').replace('[' + A + ']⁰ · ', '');
    return { correcta: veloz(val), clave: num(fmtS(val)), _datos: { ec, x, y, ca, cb, v0, fa, fb },
      enunciado: [`Para ${ec} se midieron tres experimentos. Después se usa `, v('o', `[${A}] = ${fmtS(a0 * fa)} mol/L`), ' y ', v('o', `[${B}] = ${fmtS(b0 * fb)} mol/L`), '.'],
      pregunta: ['¿Cuál es la velocidad nueva?'], datos: [...lin, D5.ley2(A, B)],
      errores: [errN('CI9', v0 * fa ** ca * fb ** cb, 'mol/(L·s)', t => `Bien la ley con dos factores. Pero con los coeficientes como órdenes, ${ca} y ${cb}, da ${t}; los órdenes salen de la tabla`),
        errN('QM-CRUZADO', v0 * fa ** y * fb ** x, 'mol/(L·s)', t => `Bien los dos órdenes, ${x} y ${y}. Pero cruzados: ${t}`),
        errN('C-E10', v0 * r.sinExponentes, 'mol/(L·s)', t => `Bien que multiplicas por los dos factores. Pero sin elevarlos a sus órdenes da ${t}`),
        errN('QM-SUMA', v0 * (fa ** x + fb ** y), 'mol/(L·s)', t => `Bien cada factor elevado a su orden. Pero se multiplican, no se suman: ${t}`)],
      solucion: [[`Órdenes: ${x} en ${A} y ${y} en ${B}. Factores: ${fa} y ${fb}.`], [`v = ${fmtS(v0)} · ${fa}${['⁰', '', '²', '³'][x]} · ${fb}${['⁰', '', '²', '³'][y]}`, ig(val, veloz(val)), v('f', veloz(val))]],
      pasos: [paso('pide', 'Piden la velocidad con otras concentraciones: primero los órdenes, con la tabla.'), paso('datos', lin.slice(0, 3)),
        paso('regla', 'Se comparan dos experimentos en que cambia una sola concentración. Con los órdenes, el factor de la velocidad es el producto de cada factor elevado a su orden.', [ley.replace(/ · \[/g, ' · [')]),
        paso('cuentas', 'Órdenes y velocidad nueva.', [`${fmtS(v2)} / ${fmtS(v0)} = ${2 ** x}: x = ${x};   ${fmtS(v3)} / ${fmtS(v0)} = ${2 ** y}: y = ${y};   ${fmtS(v0)} · ${fmtS(r.valor)}`, ig(val, veloz(val)), v('f', veloz(val))]),
        paso('sentido', `Los coeficientes de la ecuación son ${ca} y ${cb}; los órdenes ${x} y ${y} salieron de la tabla.`)],
      respuesta: ['v = ', v('f', veloz(val))] };
  }

  // =====================================================================================================================
  // ---- Idea 6: la vida media ----
  const D6 = {
    th: 'Vida media t₁/₂: el tiempo en que la concentración baja a la mitad',
    pri: 'En una reacción de primer orden, cada t₁/₂ queda la mitad de lo que había',
    k: 'Primer orden: t₁/₂ = 0,693 / k',
  };
  const SUST6 = { ahoraTu: ['el N₂O₅', 'el H₂O₂', 'un colorante en el agua', 'el azúcar de caña', 'el ciclobutano'], resuelve: ['el ciclopropano', 'el cloruro de sulfurilo'] };
  // Concentraciones iniciales por banco: las de «Así se resuelve» no dan ninguna respuesta de «Ahora tú» (lector en frío, 3 dic).
  const C0S = { ahoraTu: [0.8, 1.6, 0.64, 2.4, 0.96, 1.2], resuelve: [0.72, 2, 1.44] };
  const c0De = (rng, banco) => rng.elegir(C0S[banco] || C0S.ahoraTu);
  function vidasMedias(rng, banco = 'ahoraTu') {
    const s = rng.elegir(SUST6[banco] || SUST6.ahoraTu), th = rng.elegir(banco === 'resuelve' ? [8, 12, 25] : [5, 10, 15, 20, 30]), n = rng.elegir([2, 3, 4]), c0 = c0De(rng, banco);
    const t = n * th, q = MC.fraccionQueda(n), x = red(c0 * q.valor);
    return { correcta: molL(x), clave: num(fmtS(x)), _datos: { th, n, c0 },
      enunciado: [`${s[0].toUpperCase()}${s.slice(1)} se descompone con primer orden y `, v('i', `t₁/₂ = ${th} min`), '. Empieza a ', v('o', molL(c0)), '.'], pregunta: ['¿Qué concentración queda a los ', v('i', `${t} min`), '?'], datos: [D6.th, D6.pri],
      errores: [errN('QM-CONSUMIDO', c0 - x, 'mol/L', t2 => `Bien las ${n} mitades. Pero ${t2} es lo que se gastó; piden lo que queda`),
        errN('QM-DIVIDE', c0 * q.dividiendo, 'mol/L', t2 => `Bien que son ${n} vidas medias. Pero no se divide entre ${2 * n}: cada una parte a la mitad lo que queda, y eso da ${fmtS(x)}, no ${t2}`),
        errN('QM-UNA-MENOS', c0 / 2 ** (n - 1), 'mol/L', t2 => `Bien que se parte a la mitad. Pero son ${n} veces, no ${n - 1}: ${t2}`),
        errN('QM-CUENTA-INICIO', c0 / 2 ** (n + 1), 'mol/L', t2 => `Bien que se parte a la mitad. Pero son ${n} veces: contar también el inicio da ${n + 1} mitades y ${t2}`),
        errN('C-E18', c0 / n, 'mol/L', t2 => `Bien el número de vidas medias, ${n}. Pero dividir entre ${n} da ${t2}; cada vida media parte a la mitad`)],
      solucion: [[`${t} min son ${n} vidas medias:`], [`${fmtS(c0)} / ${2 ** n}`, ig(x, molL(x)), v('o', molL(x))]],
      pasos: [paso('pide', 'Piden lo que queda, no lo que se gastó.'), paso('datos', [v('i', `t₁/₂ = ${th} min`), '; empieza a ', v('o', molL(c0)), '; pasan ', v('i', `${t} min`), '.']),
        paso('regla', 'En primer orden, cada vida media deja la mitad de lo que había.', ['queda = inicial / 2 elevado a n']),
        paso('cuentas', 'Cuento las vidas medias y parto a la mitad esas veces.', [`n = ${t} / ${th} = ${n};   ${fmtS(c0)} / ${2 ** n}`, ig(x, molL(x)), v('o', molL(x))]),
        paso('sentido', `Queda la ${['', '', 'cuarta', 'octava', 'dieciseisava'][n]} parte: cada mitad es más chica que la anterior.`)],
      respuesta: [v('o', molL(x))] };
  }
  const FRAC = { 2: ['la cuarta parte', '25 %', '75 %'], 3: ['la octava parte', '12,5 %', '87,5 %'], 4: ['la dieciseisava parte', '6,25 %', '93,75 %'] };
  function tiempoFraccion(rng, banco = 'ahoraTu') {
    const s = rng.elegir(SUST6[banco] || SUST6.ahoraTu), th = rng.elegir(banco === 'resuelve' ? [8, 12] : [5, 10, 15, 20, 25]), n = rng.elegir([2, 3, 4]), gasto = rng.moneda();
    const x = n * th, mn = y => `${fmtS(y)} min`, [parte, pq, pg] = FRAC[n];
    return { correcta: mn(x), clave: x, _datos: { th, n, gasto },
      enunciado: [`${s[0].toUpperCase()}${s.slice(1)} se descompone con primer orden y `, v('i', `t₁/₂ = ${th} min`), '.'],
      pregunta: [gasto ? `¿Cuánto tarda en gastarse el ${pg} de lo que había?` : `¿Cuánto tarda en quedar ${parte} (el ${pq})?`], datos: [D6.th, D6.pri],
      errores: [errN('C-E18', 2 ** n * th, 'min', t => `Bien que cada t₁/₂ cuenta. Pero ${parte} no son ${2 ** n} vidas medias: cada una parte a la mitad, y ${t} supone una caída en línea recta`),
        errN('QM-CUENTA-INICIO', (n + 1) * th, 'min', t => `Bien que se va partiendo a la mitad. Pero cuentas también el inicio: ${n + 1} pasos dan ${t}`),
        errN('QM-UNA-MENOS', (n - 1) * th, 'min', t => `Bien la idea de las mitades. Pero ${n - 1 === 1 ? 'una vida media deja' : `${n - 1} vidas medias dejan`} ${['', '', 'la mitad', 'la cuarta parte', 'la octava parte'][n]}: ${t}`),
        errN('QM-MITAD', 2 ** (n - 1) * th, 'min', t => `Bien que cada t₁/₂ parte a la mitad. Pero ${t} cuenta ${2 ** (n - 1)} vidas medias en vez de ${n}`)],
      solucion: [[`Queda 1/${2 ** n}: es partir a la mitad ${n} veces, así que son ${n} vidas medias.`], [`${n} · ${th} = `, v('i', mn(x))]],
      pasos: [paso('pide', gasto ? `Piden el tiempo hasta que se gastó el ${pg}: queda el ${pq}.` : `Piden el tiempo hasta que queda ${parte}.`),
        paso('datos', [v('i', `t₁/₂ = ${th} min`), `; queda ${parte}.`]),
        paso('regla', 'Cada vida media deja la mitad: se cuentan cuántas mitades hacen falta.', ['tiempo = n · t₁/₂']),
        paso('cuentas', 'Parto a la mitad hasta llegar y multiplico.', [`1 → 1/2 → 1/4${n > 2 ? ' → 1/8' : ''}${n > 3 ? ' → 1/16' : ''}: n = ${n};   ${n} · ${th} = `, v('i', mn(x))]),
        paso('sentido', `Cada t₁/₂ se va la mitad de lo que queda: ${n} vidas medias dejan 1/${2 ** n}.`)],
      respuesta: [v('i', mn(x))] };
  }
  const KS = { ahoraTu: [[0.0693, 10], [0.1386, 5], [0.03465, 20], [0.0231, 30], [0.01386, 50]], resuelve: [[0.0462, 15], [0.00693, 100]] };
  function kVidaMedia(rng, banco = 'ahoraTu') {
    const [k, th] = rng.elegir(KS[banco] || KS.ahoraTu), n = rng.elegir([2, 3, 4]), c0 = c0De(rng, banco), t = n * th;
    const thM = red(MC.vidaMedia(1, k, c0)), x = red(c0 * MC.fraccionQueda(t / th).valor);
    if (Math.abs(thM - th) > 0.001 * th) return null;
    return { correcta: molL(x), clave: num(fmtS(x)), _datos: { k, th, n, c0 },
      enunciado: ['Una reacción de primer orden tiene ', `k = ${fmt(k, 5)} min⁻¹`, '. El reactivo empieza a ', v('o', molL(c0)), '.'], pregunta: ['¿Qué concentración queda a los ', v('i', `${t} min`), '?'],
      datos: [D6.k, D6.pri],
      errores: [errN('QM-UNA-VIDA', c0 / 2, 'mol/L', t2 => `Bien que la vida media ayuda. Pero a los ${t} min no pasó una sola: ${t2} es la mitad`),
        errN('QM-CONSUMIDO', c0 - x, 'mol/L', t2 => `Bien las vidas medias. Pero ${t2} es lo que se gastó; piden lo que queda`),
        errN('QM-DIVIDE', c0 / (2 * n), 'mol/L', t2 => `Bien que son ${n} vidas medias. Pero no se divide entre ${2 * n}: ${t2}`),
        errN('QM-CUENTA-INICIO', c0 / 2 ** (n + 1), 'mol/L', t2 => `Bien la vida media, ${th} min. Pero ${t} min son ${n} vidas medias, no ${n + 1}: ${t2}`),
        errN('C-E18', c0 / n, 'mol/L', t2 => `Bien el número de vidas medias. Pero dividir entre ${n} da ${t2}; cada vida media parte a la mitad`)],
      solucion: [[`Primero la vida media con k; después, ${t} min son ${n} vidas medias.`], [`t₁/₂ = 0,693 / ${fmt(k, 5)} = ${th} min;   ${fmtS(c0)} / ${2 ** n}`, ig(x, molL(x)), v('o', molL(x))]],
      pasos: [paso('pide', 'Piden lo que queda; primero hace falta la vida media.'), paso('datos', [`k = ${fmt(k, 5)} min⁻¹; empieza a `, v('o', molL(c0)), '; pasan ', v('i', `${t} min`), '.']),
        paso('regla', 'En primer orden, la vida media sale de k; después, cada vida media deja la mitad.', ['t₁/₂ = 0,693 / k']),
        paso('cuentas', 'Vida media, cuántas son y lo que queda.', [`t₁/₂ = 0,693 / ${fmt(k, 5)} = ${th} min;   ${t} / ${th} = ${n};   ${fmtS(c0)} / ${2 ** n}`, ig(x, molL(x)), v('o', molL(x))]),
        paso('sentido', `Una k mayor da una vida media más corta: con k = ${fmt(k, 5)} min⁻¹, cada ${th} min se va la mitad.`)],
      respuesta: [v('o', molL(x))] };
  }

  // =====================================================================================================================
  const TIPOS_POR_IDEA = {
    'rapidez-pendiente': ['velocidad-media', 'coeficientes', 'unidades-coef'], 'perfil-energia': ['ea-directa', 'ea-inversa', 'perfil-completo'],
    'factores-velocidad': ['regla-10', 'tiempo-10', 'superficie'], 'catalizador-mecanismo': ['ea-catalizada', 'especie-mecanismo', 'etapa-lenta'],
    'orden-reaccion': ['factor-orden', 'orden-tabla', 'ley-tabla'], 'vida-media': ['vidas-medias', 'tiempo-fraccion', 'k-vida-media'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  const CONSTRUIR = { 'velocidad-media': velocidadMedia, coeficientes, 'unidades-coef': unidadesCoef, 'ea-directa': eaDirecta, 'ea-inversa': eaInversa, 'perfil-completo': perfilCompleto,
    'regla-10': regla10, 'tiempo-10': tiempo10, superficie, 'ea-catalizada': eaCatalizada, 'especie-mecanismo': especieMecanismo, 'etapa-lenta': etapaLenta,
    'factor-orden': factorOrden, 'orden-tabla': ordenTabla, 'ley-tabla': leyTabla, 'vidas-medias': vidasMedias, 'tiempo-fraccion': tiempoFraccion, 'k-vida-media': kVidaMedia };
  // Un caso con su correcta y sus errores listos (de 3 a 4, sin fuga), para la teoría y el generador.
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o);
      if (pool.length < 3) continue;
      const subc = elegirSinFuga(o.correcta, pool);
      if (subc) return Object.assign({}, o, { errores: subc, _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) });
    }
    throw new Error(`${ID}: no se pudo armar ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga, fmt, fmtS, num, ig, MECS, REAC, MC };
});
