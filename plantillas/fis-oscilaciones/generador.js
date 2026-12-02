/*
 * Generador «Movimiento armónico simple»: la práctica de las seis ideas de fisica.oscilaciones
 * (contenido/teoria/fisica/oscilaciones.js). Formato "predicciones" (docs/arquitectura.md). Funciona en el navegador
 * (window.Generadores['fis-oscilaciones']) y en Node (require). 1 dic 2026, etapa 11 (docs/etapa11/propuesta-fisica.md §6).
 * No usa ningún motor: las cuentas del MAS son cortas y viven aquí (regla 1: las hace el código, nunca un modelo).
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   aceleracion-al-centro  posicion (1) a = −k·x/m en un punto · maxima (2) a_máx en el extremo, en cm y g ·
 *                          proporcion (3) la aceleración en otro punto, del otro lado
 *   periodo-resorte        periodo (1) T con π² = 10 · vaivenes (2) ω desde los vaivenes por minuto (San Marcos 2022) ·
 *                          factores (3) masa y resorte cambiados (San Marcos 2024-I)
 *   resorte-vertical       estiramiento (1) δ = m·g/k · periodoDelta (2) T desde δ · gLugar (3) g desde δ y T (2023-I)
 *   graficas-mas           leerT (1) T desde la ecuación · maximos (2) v_máx o a_máx desde A y f (San Marcos 2025-I) ·
 *                          hastaMitad (3) el tiempo hasta x = A/2
 *   pendulo                periodoL (1) T con π² = 10 · otroAstro (2) T en otro astro (2019-I) · alargar (3) cuánto
 *                          alargar para cambiar la frecuencia (2023-II)
 *   energia-mas            energia (1) la amplitud desde ½·k·A² · rapidezMax (2) v_máx desde k, m y A · rapidezX (3) v en un punto
 *
 * Colores (los de la unidad): x y A turquesa, v naranja, a carmín, T violeta, δ y L verde; F naranja (nunca junto a v).
 * Ninguna explicación nombra una letra de alternativa. Datos (contrato, punto 13): la fórmula de cada idea y las
 * equivalencias; nunca la respuesta. Errores: códigos OS-* de la unidad, hipótesis de diseño descritas en
 * docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md («Oscilaciones, etapa 11»); OS-CM y los de cálculo
 * del examen salen de la columna «trampa» de docs/datos/admision-unmsm.csv. O1 y O3 no se usan aquí (son de la teoría).
 * La práctica no repite ninguna Predice ni misión de la unidad (0,63 s desde 10 y 20 cm; 0,4 kg y 8 cm; 50 g y 200 g
 * en 1 m; 2 J y 20 cm; el carrito que llega al centro en 1 s).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-oscilaciones';
  const FUENTE = 'docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md';
  const G = 10;
  const v = P.v;
  const f = (x, d = 2) => P.formatear(x, d).replace(/ /g, ' ');
  const igual = (a, b) => Math.abs(a - b) < 1e-9;
  const exacto = (x, d = 2) => Number.isFinite(x) && Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
  const u = un => x => `${f(x)} ${un}`;
  const cpi = (x, d = 2) => (igual(x, 1) ? 'π' : `${f(x, d)}π`);
  const pis = un => x => `${cpi(x)} ${un}`;

  const VARS = { x: { nombre: 'la elongación', color: 'i' }, A: { nombre: 'la amplitud', color: 'i' }, v: { nombre: 'la velocidad', color: 'o' },
    a: { nombre: 'la aceleración', color: 'h' }, T: { nombre: 'el período', color: 'f' }, d: { nombre: 'el estiramiento', color: 'd' },
    L: { nombre: 'el largo del péndulo', color: 'd' }, F: { nombre: 'la fuerza del resorte', color: 'o' } };
  const e = (id, valor, explicar, texto) => ({ id, valor, explicar, texto });

  const D = {
    hooke: 'Fuerza del resorte: F = −k · x, con x medida desde el equilibrio',
    newton: 'Segunda ley: a = F / m',
    cm: '1 m = 100 cm',
    g: 'g = 10 m/s²',
    gramo: '1 kg = 1000 g',
    periodo: 'Período de un resorte: T = 2π · √(m/k)',
    pi2: 'Convención del examen: π² = 10',
    frec: 'f = 1/T (vaivenes por segundo); ω = 2π/T = 2π · f',
    min: '1 min = 60 s',
    colgado: 'Colgado y quieto: k · δ = m · g',
    periodoD: 'Resorte colgado: T = 2π · √(δ/g)',
    ecuacion: 'x = A · sen(ω · t + φ), con el ángulo en radianes',
    vmax: 'Rapidez máxima: ω · A; aceleración máxima: ω² · A',
    sen30: 'sen 30° = 0,5; π rad = 180°',
    pendulo: 'Péndulo simple: T = 2π · √(L/g), con ángulos pequeños',
    epe: 'Energía del resorte: ½ · k · x²; energía cinética: ½ · m · v²',
    em: 'Sin rozamiento, la energía cinética más la del resorte no cambia',
    vx: 'Rapidez en x: v = ω · √(A² − x²); en un resorte, ω = √(k/m)',
  };

  const TIPOS_POR_IDEA = {
    'aceleracion-al-centro': ['posicion', 'maxima', 'proporcion'],
    'periodo-resorte': ['periodo', 'vaivenes', 'factores'],
    'resorte-vertical': ['estiramiento', 'periodoDelta', 'gLugar'],
    'graficas-mas': ['leerT', 'maximos', 'hastaMitad'],
    'pendulo': ['periodoL', 'otroAstro', 'alargar'],
    'energia-mas': ['energia', 'rapidezMax', 'rapidezX'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  // Papel (regla 6; herramientas/papel-generador.js usa «papel-1» a «papel-10»): de menos a más.
  const PAPEL = { 'papel-1': 'posicion', 'papel-2': 'periodo', 'papel-3': 'estiramiento', 'papel-4': 'leerT', 'papel-5': 'periodoL', 'papel-6': 'energia',
    'papel-7': 'factores', 'papel-8': 'gLugar', 'papel-9': 'alargar', 'papel-10': 'rapidezX' };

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
      const t = x.texto !== undefined ? x.texto : Number.isFinite(x.valor) && x.valor > 0 ? o.fmt(x.valor) : null;
      if (!Number.isFinite(x.valor)) continue;
      if (t === null) continue;
      if (t === ok) return null;                            // un error que da la correcta descarta el caso
      if (vistos.has(t)) continue;
      vistos.add(t);
      errores.push({ id: x.id, valor: x.valor, texto: t, explicacion: x.explicar(t), respaldo: 'hipotesis', fuente: FUENTE });
    }
    if (errores.length < 3) return null;
    // Las alternativas se arman aquí (P.armar escribe cada error con el formato de la correcta, y aquí algunos errores
    // tienen su propio texto: el sentido contrario, la frecuencia escrita como ω).
    const elegidas = [{ valor: o.correcta, texto: ok, correcta: true, error: null },
      ...errores.slice(0, 4).map(x => ({ valor: x.valor, texto: x.texto, correcta: false, error: { id: x.id, explicacion: x.explicacion, respaldo: x.respaldo, fuente: x.fuente } }))];
    const alternativas = rng.barajar(elegidas).map((a, i) => Object.assign({ letra: 'ABCDE'[i] }, a));
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object') usadas.add(x.v);
    return {
      id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: o.correcta, unidad: o.unidad || '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos),
    };
  }

  // ======================= 1: fuerza recuperadora =======================
  const lado = a => (a > 0 ? 'hacia la derecha' : 'hacia la izquierda');
  function posicion(rng) {
    const k = rng.elegir([20, 40, 60, 80, 120, 200]), m = rng.elegir([0.2, 0.4, 0.5, 2, 4]), cm = rng.elegir([-8, -5, -4, -3, 3, 4, 5, 8]);
    if (k === 50 && m === 0.5) return null;                 // el juego de la idea 1
    const a = -k * cm / 100 / m;
    if (!exacto(a)) return null;
    const fmt = x => `${f(Math.abs(x))} m/s²`;
    return {
      enunciado: [`Un carrito de ${f(m)} kg oscila unido a un resorte de ${k} N/m, sin rozamiento. Ahora está en `, v('x', `x = ${cm > 0 ? '+' : '−'}${Math.abs(cm)} cm`), '.'],
      pregunta: ['¿Cuánto vale su ', v('a', 'aceleración'), ' en ese punto?'], datos: [D.hooke, D.newton, D.cm], correcta: Math.abs(a), fmt, unidad: 'm/s²',
      errores: [
        e('OS-SIN-MASA', Math.abs(k * cm / 100), x => `La fuerza del resorte está bien calculada, pero ${x.replace(' m/s²', ' N')} es la fuerza; falta dividirla entre la masa.`),
        e('OS-CM', Math.abs(a) * 100, x => `El planteo está bien, pero la elongación quedó en centímetros: con x en metros la aceleración es cien veces menor que ${x}.`),
        e('OS-POR-MASA', Math.abs(k * cm / 100 * m), x => `La fuerza del resorte está bien, pero la aceleración es la fuerza entre la masa, no por la masa. Multiplicando sale ${x}.`),
      ],
      solucion: [[`El resorte empuja con F = −${k} · ${cm < 0 ? `(${f(cm / 100)})` : f(cm / 100)} = ${f(-k * cm / 100)} N, con x en metros.`], [v('a', `a = ${f(-k * cm / 100)} / ${f(m)} = ${f(a)} m/s²`), `: ${f(Math.abs(a))} m/s² ${lado(a)}, hacia el centro.`]],
      _datos: { k, m, cm },
    };
  }
  function maxima(rng) {
    const k = rng.elegir([30, 50, 80, 100, 150, 200]), g = rng.elegir([200, 250, 400, 500, 800]), cm = rng.elegir([4, 5, 6, 8, 10, 12]);
    const m = g / 1000, am = k * cm / 100 / m;
    if (!exacto(am)) return null;
    return {
      enunciado: [`Una pesa de ${g} g unida a un resorte de ${k} N/m va y viene sobre una mesa lisa entre −${cm} cm y +${cm} cm.`],
      pregunta: ['¿Cuál es la mayor ', v('a', 'aceleración'), ' que alcanza?'], datos: [D.hooke, D.newton, D.cm, D.gramo], correcta: am, fmt: u('m/s²'), unidad: 'm/s²',
      errores: [
        e('OS-GRAMOS', am / 1000, x => `Usar el extremo está bien, pero la masa va en kilogramos: ${g} g son ${f(m)} kg. Con gramos sale ${x}.`),
        e('OS-CM', am * 100, x => `Usar el extremo está bien, pero la elongación va en metros: ${cm} cm son ${f(cm / 100)} m. Así sale ${x}.`),
        e('OS-PICO-A-PICO', 2 * am, x => `Usar k/m está bien, pero el extremo está a ${cm} cm del centro, no a ${2 * cm} cm, que es de un extremo al otro. Así sale ${x}.`),
      ],
      solucion: [[`La aceleración es máxima en los extremos, a ${f(cm / 100)} m del centro, con m = ${f(m)} kg.`], [v('a', `a = ${k} · ${f(cm / 100)} / ${f(m)} = ${f(am)} m/s²`), '.']],
      _datos: { k, g, cm },
    };
  }
  function proporcion(rng) {
    const c1 = rng.elegir([2, 3, 4, 5, 6]), a1 = rng.elegir([2, 3, 4, 6, 8, 10]), c2 = rng.elegir([4, 6, 8, 9, 10, 12, 15]);
    if (c1 === c2) return null;
    const a2 = a1 * c2 / c1;
    if (!exacto(a2)) return null;
    return {
      enunciado: ['Un bloque oscila unido a un resorte. En ', v('x', `x = +${c1} cm`), ` su aceleración es ${f(a1)} m/s² hacia la izquierda.`],
      pregunta: ['¿Qué ', v('a', 'aceleración'), ' tiene en ', v('x', `x = −${c2} cm`), '?'], datos: [D.hooke, D.newton], correcta: a2, fmt: u('m/s² hacia la derecha'), unidad: 'm/s²',
      errores: [
        e('OS-CONSTANTE', a1, x => `Es cierto que apunta al centro, pero no siempre vale lo mismo: crece con la distancia. ${x} sería con una fuerza constante.`),
        e('OS-CUADRADO', a1 * (c2 / c1) ** 2, x => `Comparar las distancias está bien, pero la aceleración es proporcional a x, no a x². Elevando la razón sale ${x}.`),
        e('OS-INVERSA', a1 * c1 / c2, x => `Usar la razón de distancias está bien, pero al revés: más lejos del centro el resorte empuja más. Así sale ${x}.`),
      ],
      solucion: [[`Como a = −(k/m) · x, la aceleración crece en proporción a la distancia al centro: ${c2}/${c1} veces.`], [v('a', `a = ${f(a1)} · ${c2}/${c1} = ${f(a2)} m/s²`), ', hacia la derecha, hacia el centro.']],
      _datos: { c1, a1, c2 },
    };
  }

  // ======================= 2: período del resorte =======================
  function periodo(rng) {
    const m = rng.elegir([0.1, 0.25, 0.4, 0.5, 1, 1.6, 2.5]), k = rng.elegir([10, 25, 40, 100, 160, 250]), T = Math.sqrt(40 * m / k);
    if (!exacto(T) || T > 5 || (m === 0.5 && k === 50)) return null;
    return {
      enunciado: [`Una pesa de ${f(m)} kg oscila unida a un resorte de ${k} N/m sobre una mesa lisa.`],
      pregunta: ['¿Cuál es su ', v('T', 'período'), '?'], datos: [D.periodo, D.pi2], correcta: T, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-INVIERTE', Math.sqrt(40 * k / m), x => `La fórmula es la correcta, pero dentro de la raíz va m/k, no k/m. Al revés sale ${x}.`),
        e('OS-SIN-RAIZ', 40 * m / k, x => `Elevar al cuadrado está bien, pero ${x} es T², no T. Falta sacar la raíz.`),
        e('OS-MEDIO-T', T / 2, x => `La raíz está bien, pero ${x} es medio vaivén, de un extremo al otro. El período es el vaivén completo.`),
      ],
      solucion: [[`Al cuadrado y con π² = 10: T² = 4 · 10 · ${f(m)}/${k} = ${f(T * T, 4)}.`], [v('T', `T = ${f(T)} s`), '.']],
      _datos: { m, k },
    };
  }
  function vaivenes(rng) {
    const n = rng.elegir([60, 90, 120, 150, 180, 240, 300, 600]), fr = n / 60, w = 2 * fr;
    if (!exacto(fr)) return null;
    return {
      enunciado: [`La bandeja de una zaranda vibra en MAS y da ${n} vaivenes completos por minuto.`],
      pregunta: ['¿Cuál es su frecuencia angular?'], datos: [D.frec, D.min], correcta: w, fmt: pis('rad/s'), unidad: 'rad/s',
      errores: [
        e('OS-F-COMO-OMEGA', fr, () => `La frecuencia está bien, ${f(fr)} Hz, pero ω es 2π veces la frecuencia: se usó f como si fuera ω.`, `${f(fr)} rad/s`),
        e('OS-SIN-MINUTOS', 2 * n, x => `Multiplicar por 2π está bien, pero los vaivenes son por minuto: hay que dividir entre 60 s. Así sale ${x}.`),
        e('OS-SOLO-PI', fr, x => `Multiplicar la frecuencia está bien, pero por 2π, porque un vaivén son 2π radianes. Con π sola sale ${x}.`),
        e('OS-PERIODO', 2 / fr, x => `Usar 2π está bien, pero va por la frecuencia, no por el período. Con el período sale ${x}.`),
      ],
      solucion: [[`Vaivenes por segundo: f = ${n}/60 = ${f(fr)} Hz.`], [`ω = 2π · ${f(fr)} = ${cpi(w)} rad/s.`]],
      _datos: { n },
    };
  }
  function factores(rng) {
    const [pm, pk] = rng.elegir([[4, 1], [3, 1 / 3], [1, 9], [8, 2], [2, 8], [9, 1], [1, 4], [2, 0.5]]), T0 = rng.elegir([0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 2]);
    const fac = Math.sqrt(pm / pk), Tn = T0 * fac;
    if (!exacto(Tn)) return null;
    const veces = q => (q === 1 ? 'no cambia' : q < 1 ? `queda en ${q === 0.5 ? 'la mitad' : q === 1 / 3 ? 'la tercera parte' : q === 0.25 ? 'la cuarta parte' : f(q)}` : `se multiplica por ${f(q)}`);
    return {
      enunciado: [`Un oscilador de masa y resorte tiene un período de ${f(T0)} s. La masa ${veces(pm)} y la constante del resorte ${veces(pk)}.`],
      pregunta: ['¿Cuál es el nuevo ', v('T', 'período'), '?'], datos: [D.periodo], correcta: Tn, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-SIN-RAIZ', T0 * pm / pk, x => `Ver cuánto cambia m/k está bien, pero el período va con su raíz. Sin ella sale ${x}.`),
        e('OS-INVIERTE', T0 / fac, x => `Sacar la raíz está bien, pero del cociente m/k, no de k/m. Al revés sale ${x}.`),
        e('OS-COMPENSA', T0, x => `Es cierto que importan la masa y el resorte, pero estos cambios no se compensan: m/k cambió. ${x} es el de antes.`),
        e('OS-SOLO-MASA', T0 * Math.sqrt(pm), x => `La raíz está bien, pero también cuenta el resorte. Mirando solo la masa sale ${x}.`),
      ],
      solucion: [[`El cociente m/k se multiplica por ${f(pm / pk)}, y su raíz es ${f(fac)}.`], [v('T', `T = ${f(T0)} · ${f(fac)} = ${f(Tn)} s`), '.']],
      _datos: { pm, pk, T0 },
    };
  }

  // ======================= 3: resorte vertical =======================
  function estiramiento(rng) {
    const g_ = rng.elegir([100, 150, 200, 250, 300, 500, 600]), k = rng.elegir([20, 25, 40, 50, 75, 100, 150]), d = g_ / 1000 * G / k * 100;
    if (!exacto(d, 2) || d > 30 || (g_ === 400 && k === 50)) return null;
    return {
      enunciado: [`Cuelgas una pesa de ${g_} g de un resorte de ${k} N/m y la dejas quieta.`],
      pregunta: ['¿Cuánto se estiró el resorte?'], datos: [D.colgado, D.g, D.gramo], correcta: d, fmt: u('cm'), unidad: 'cm',
      errores: [
        e('OS-SIN-G', d / G, x => `Despejar δ está bien, pero el resorte sostiene el peso, m · g, no la masa sola. Sin la g sale ${x}.`),
        e('OS-INVIERTE', k / (g_ / 1000 * G), x => `Usar k y el peso está bien, pero δ es el peso entre k, no k entre el peso. Al revés sale ${x}.`),
        e('OS-DOBLE-SOLTAR', 2 * d, x => `${x} es lo más que se estiraría si la soltaras desde el largo natural. Quieta, se estira la mitad.`),
      ],
      solucion: [[`Quieta, el resorte sostiene el peso: ${f(g_ / 1000)} · 10 = ${f(g_ / 100)} N.`], [v('d', `δ = ${f(g_ / 100)} / ${k} = ${f(d / 100, 4)} m = ${f(d)} cm`), '.']],
      _datos: { g: g_, k },
    };
  }
  function periodoDelta(rng) {
    const d = rng.elegir([0.01, 0.04, 0.09, 0.16, 0.25, 0.36, 0.0225, 0.0625]), T = 2 * Math.sqrt(d);
    if (d === 0.08) return null;
    return {
      enunciado: ['Al colgarle una pesa, un resorte se estira ', v('d', `${f(d * 100)} cm`), ' y la pesa queda quieta. Luego la haces oscilar.'],
      pregunta: ['¿Cuál es su ', v('T', 'período'), '?'], datos: [D.periodoD, D.g, D.cm, D.pi2], correcta: T, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-CM', 2 * Math.sqrt(d * 100), x => `La fórmula está bien, pero δ va en metros: ${f(d * 100)} cm son ${f(d, 4)} m. Con centímetros sale ${x}.`),
        e('OS-SIN-RAIZ', T * T, x => `Elevar al cuadrado está bien, pero ${x} es T². Falta sacar la raíz.`),
        e('OS-MEDIO-T', T / 2, x => `La raíz está bien, pero ${x} es medio vaivén. El período es el vaivén completo.`),
      ],
      solucion: [[`Con π² = 10, T² = 4 · 10 · ${f(d, 4)}/10 = ${f(T * T, 4)}.`], [v('T', `T = ${f(T)} s`), '.']],
      _datos: { d },
    };
  }
  function gLugar(rng) {
    const [T, d] = rng.elegir([[0.8, 0.16], [1, 0.24], [0.5, 0.0625], [0.6, 0.0882], [0.4, 0.0392], [1, 0.245], [0.5, 0.06], [1.2, 0.36]]), gg = 40 * d / (T * T);
    return {
      enunciado: ['En un laboratorio, una pesa colgada estira un resorte ', v('d', `${f(d * 100)} cm`), ' y oscila con un período de ', v('T', `${f(T)} s`), '.'],
      pregunta: ['¿Qué valor de g da esta medición?'], datos: [D.periodoD, D.pi2, D.cm], correcta: gg, fmt: u('m/s²'), unidad: 'm/s²',
      errores: [
        e('OS-SIN-CUADRADO', 40 * d / T, x => `Despejar g está bien, pero el período va al cuadrado. Sin elevarlo sale ${x}.`),
        e('OS-SIN-T', 40 * d, x => `4π² · δ está bien, pero falta dividir entre T². Sin dividir sale ${x}.`),
        e('OS-CM', gg * 100, x => `El despeje está bien, pero δ va en metros. Con centímetros sale ${x}.`),
      ],
      solucion: [['Al cuadrado: T² = 4π² · δ/g, así que g = 4π² · δ/T².'], [`g = 4 · 10 · ${f(d, 4)} / ${f(T * T, 4)} = ${f(gg)} m/s².`]],
      _datos: { T, d },
    };
  }

  // ======================= 4: ecuación del MAS =======================
  const FASES = ['0', 'π/2', 'π', '3π/2'];
  function leerT(rng) {
    const w = rng.elegir([0.5, 1, 2, 4, 5, 8, 10]), A0 = rng.elegir([0.02, 0.05, 0.1, 0.3]), ph = rng.elegir(FASES), T = 2 / w;
    return {
      enunciado: ['Una pesa oscila según ', v('x', `x = ${f(A0)} · sen(${w === 1 ? '' : f(w)}π · t${ph === '0' ? '' : ` + ${ph}`})`), ', en metros y segundos.'],
      pregunta: ['¿Cuál es su ', v('T', 'período'), '?'], datos: [D.ecuacion, D.frec], correcta: T, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-OMEGA-COMO-T', w, () => `Encontrar ω en la ecuación está bien, pero ω no es el período: el período es 2π entre ω.`, `${cpi(w)} s`),
        e('O-PER', w / 2, x => `Dividir 2π y ω está bien, pero al revés: ${x.replace(' s', '')} es la frecuencia, vaivenes por segundo.`),
        e('OS-SOLO-PI', 1 / w, x => `Dividir entre ω está bien, pero una vuelta son 2π radianes, no π. Con π sale ${x}, medio vaivén.`),
      ],
      solucion: [[`Lo que multiplica a t es ω = ${cpi(w)} rad/s.`], [v('T', `T = 2π / ${cpi(w)} = ${f(T)} s`), '.']],
      _datos: { w, A0, ph },
    };
  }
  function maximos(rng) {
    const cm = rng.elegir([1, 2, 4, 5, 10, 20]), fr = rng.elegir([0.5, 1, 2, 2.5, 5, 10]), pide = rng.elegir(['v', 'a']);
    const A0 = cm / 100, w = 2 * fr, q = pide === 'v' ? w * A0 : w * w * A0;
    if (!exacto(q, 3)) return null;
    const fmt = pide === 'v' ? x => `${cpi(x, 3)} m/s` : x => `${cpi(x, 3)}² m/s²`;
    return {
      enunciado: [`El émbolo de una bomba oscila en MAS con una amplitud de `, v('A', `${cm} cm`), ` y una frecuencia de ${f(fr)} Hz.`],
      pregunta: ['¿Cuál es su ', pide === 'v' ? v('v', 'rapidez máxima') : v('a', 'aceleración máxima'), '?'], datos: [D.frec, D.vmax, D.cm], correcta: q, fmt, unidad: pide === 'v' ? 'm/s' : 'm/s²',
      errores: [
        e('OS-F-COMO-OMEGA', pide === 'v' ? fr * A0 : fr * fr * A0, () => `La fórmula está bien, pero se usó la frecuencia en hertz como si fuera ω; ω es 2π veces la frecuencia.`, pide === 'v' ? `${f(fr * A0, 3)} m/s` : `${f(fr * fr * A0, 3)} m/s²`),
        e('OS-CM', q * 100, x => `ω está bien, pero la amplitud va en metros: ${cm} cm son ${f(A0)} m. Con centímetros sale ${x}.`),
        pide === 'v' ? e('OS-CUADRADO', w * w * A0, () => `ω está bien, pero la rapidez máxima va con ω, no con ω²: eso es la aceleración máxima.`, `${cpi(w * w * A0, 3)}² m/s`)
          : e('OS-LINEAL-W', w * A0, () => `ω está bien, pero la aceleración máxima va con ω², no con ω: eso es la rapidez máxima.`, `${cpi(w * A0, 3)} m/s²`),
      ],
      solucion: [[`ω = 2π · ${f(fr)} = ${cpi(w)} rad/s y A = ${f(A0)} m.`], [pide === 'v' ? v('v', `v = ${cpi(w)} · ${f(A0)} = ${fmt(q)}`) : v('a', `a = (${cpi(w)})² · ${f(A0)} = ${fmt(q)}`), '.']],
      _datos: { cm, fr, pide },
    };
  }
  function hastaMitad(rng) {
    const T = rng.elegir([0.6, 1.2, 1.8, 2.4, 3, 3.6, 6]), desde = rng.elegir(['centro', 'extremo']);
    const t = desde === 'centro' ? T / 12 : T / 6;
    if (!exacto(t)) return null;
    return {
      enunciado: [`Un bloque oscila con un período de `, v('T', `${f(T)} s`), `. En t = 0 ${desde === 'centro' ? 'pasa por el centro, x = 0, yendo hacia +x' : 'está quieto en el extremo, x = +A'}.`],
      pregunta: ['¿Cuánto tarda en llegar por primera vez a ', v('x', 'x = A/2'), '?'], datos: [D.ecuacion, D.frec, D.sen30], correcta: t, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-LINEAL', T / 8, x => `Partir del cuarto de vaivén está bien, pero el bloque no avanza parejo: suponer que la mitad del camino toma la mitad del tiempo da ${x}.`),
        e('OS-HASTA-A', T / 4, x => `Usar el período está bien, pero ${x} es lo que tarda en ir del centro a un extremo, no hasta la mitad.`),
        e('OS-OTRO-TRAMO', desde === 'centro' ? T / 6 : T / 12, x => `El ángulo de 30° está bien, pero se contó desde el otro punto de partida. Así sale ${x}.`),
      ],
      solucion: [[desde === 'centro' ? 'Desde el centro, x = A · sen(ω · t): hace falta sen(ω · t) = 0,5, es decir ω · t = π/6, un doceavo de vuelta.' : 'Desde el extremo, la clavija tiene que girar de 90° a 150°, donde el seno vuelve a valer 0,5: π/3, un sexto de vuelta.'],
        [`t = ${f(T)} / ${desde === 'centro' ? 12 : 6} = ${f(t)} s.`]],
      _datos: { T, desde },
    };
  }

  // ======================= 5: péndulo simple =======================
  function periodoL(rng) {
    const L = rng.elegir([0.09, 0.16, 0.25, 0.36, 0.49, 0.64, 0.81, 1.21, 1.44, 2.25]), T = 2 * Math.sqrt(L);
    if (L === 1) return null;
    return {
      enunciado: ['Un péndulo mide ', v('L', `${f(L)} m`), ' desde donde cuelga hasta el centro de la bolita, y se abre poco.'],
      pregunta: ['¿Cuál es su ', v('T', 'período'), '?'], datos: [D.pendulo, D.g, D.pi2], correcta: T, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-T-PROP-L', 4 * L, x => `Elevar al cuadrado está bien, pero ${x} es T², no T: el período va con la raíz del largo.`),
        e('OS-INVIERTE', 20 / Math.sqrt(L), x => `La fórmula es la correcta, pero dentro de la raíz va L/g, no g/L. Al revés sale ${x}.`),
        e('OS-MEDIO-T', T / 2, x => `La raíz está bien, pero ${x} es medio vaivén, de un extremo al otro.`),
      ],
      solucion: [[`Al cuadrado y con π² = 10: T² = 4 · 10 · ${f(L)}/10 = ${f(T * T)}.`], [v('T', `T = ${f(T)} s`), '.']],
      _datos: { L },
    };
  }
  function otroAstro(rng) {
    const T0 = rng.elegir([0.5, 1, 1.2, 1.5, 2, 3]), q = rng.elegir([4, 9, 16, 0.25]);
    const gtxt = q < 1 ? 'cuatro veces la de la Tierra' : `${q} veces menor que en la Tierra`;
    const Tv = q < 1 ? T0 / 2 : T0 * Math.sqrt(q);
    return {
      enunciado: [`Un péndulo tarda ${f(T0)} s por vaivén en la Tierra. Se lleva a un astro donde la gravedad es ${gtxt}.`],
      pregunta: ['¿Cuánto tarda allá cada vaivén?'], datos: [D.pendulo], correcta: Tv, fmt: u('s'), unidad: 's',
      errores: [
        e('OS-SIN-RAIZ', q < 1 ? T0 / 4 : T0 * q, x => `Ver cuánto cambia g está bien, pero el período va con la raíz de L/g. Sin la raíz sale ${x}.`),
        e('OS-INVIERTE', q < 1 ? T0 * 2 : T0 / Math.sqrt(q), x => `La raíz está bien, pero al revés: con menos gravedad el péndulo es más lento, no más rápido. Así sale ${x}.`),
        e('OS-COMPENSA', T0, x => `Es cierto que la bolita no importa, pero la gravedad sí: ${x} es el de la Tierra.`),
      ],
      solucion: [[`L/g se multiplica por ${f(q < 1 ? 0.25 : q)}; el período, por su raíz, ${f(q < 1 ? 0.5 : Math.sqrt(q))}.`], [v('T', `T = ${f(Tv)} s`), '.']],
      _datos: { T0, q },
    };
  }
  function alargar(rng) {
    const L0 = rng.elegir([0.2, 0.25, 0.4, 0.5, 0.6, 0.8, 1]), r = rng.elegir([2, 3]), Ln = L0 * r * r, dL = Ln - L0;
    if (!exacto(dL)) return null;
    return {
      enunciado: ['Un péndulo mide ', v('L', `${f(L0)} m`), `. Se quiere que su frecuencia baje a la ${r === 2 ? 'mitad' : 'tercera parte'}.`],
      pregunta: ['¿Cuánto hay que alargarlo?'], datos: [D.pendulo, 'f = 1/T'], correcta: dL, fmt: u('m'), unidad: 'm',
      errores: [
        e('OS-LINEAL-L', L0 * (r - 1), x => `Alargarlo está bien, pero el período va con la raíz del largo: hacerlo ${r} veces más largo no basta. Así sale ${x}.`),
        e('OS-LARGO-FINAL', Ln, x => `El largo nuevo está bien calculado, pero ${x} es el largo final; se pide cuánto hay que agregarle.`),
        e('OS-INVIERTE', L0 - L0 / (r * r), x => `Cambiar el largo en la razón al cuadrado está bien, pero acortarlo lo haría más rápido. Así sale ${x}.`),
      ],
      solucion: [[`Frecuencia ${r} veces menor es período ${r} veces mayor, y eso pide ${r * r} veces el largo: ${f(Ln)} m.`], [v('L', `Se agrega ${f(Ln)} − ${f(L0)} = ${f(dL)} m`), '.']],
      _datos: { L0, r },
    };
  }

  // ======================= 6: energía en el MAS =======================
  function energia(rng) {
    const k = rng.elegir([50, 80, 100, 200, 400, 500, 800]), cm = rng.elegir([2, 4, 5, 10, 15, 25]), E = k * (cm / 100) ** 2 / 2;
    if (!exacto(E, 3) || (k === 100 && cm === 20)) return null;
    return {
      enunciado: [`Un bloque unido a un resorte horizontal de ${k} N/m oscila sin rozamiento con una energía mecánica de ${f(E, 3)} J.`],
      pregunta: ['¿Cuál es su ', v('A', 'amplitud'), '?'], datos: [D.epe, D.em, D.cm], correcta: cm, fmt: u('cm'), unidad: 'cm',
      errores: [
        e('OS-SIN-RAIZ', 2 * E / k * 100, x => `Despejar A² está bien, pero falta la raíz: ${x} sale de A², no de A.`),
        e('OS-SIN-MEDIO', Math.sqrt(E / k) * 100, x => `La raíz está bien, pero el ½ de la fórmula pasa al otro lado como un 2. Sin él sale ${x}.`),
        e('OS-PICO-A-PICO', 2 * cm, x => `El despeje está bien, pero la amplitud va del centro a un extremo; ${x} es de extremo a extremo.`),
      ],
      solucion: [['En un extremo toda la energía es del resorte: ½ · k · A² = E, así que A = √(2E/k).'], [v('A', `A = √(2 · ${f(E, 3)} / ${k}) = ${f(cm / 100)} m = ${cm} cm`), '.']],
      _datos: { k, cm },
    };
  }
  function rapidezMax(rng) {
    const [m, k] = rng.elegir([[1, 100], [0.5, 50], [2, 50], [0.25, 25], [4, 64], [1, 36], [0.5, 2]]), cm = rng.elegir([5, 10, 20, 25, 30]);
    const w = Math.sqrt(k / m), vm = w * cm / 100;
    if (!exacto(vm)) return null;
    return {
      enunciado: [`Un carrito de ${f(m)} kg unido a un resorte de ${k} N/m se suelta quieto a `, v('A', `${cm} cm`), ' del centro, sin rozamiento.'],
      pregunta: ['¿Con qué ', v('v', 'rapidez'), ' pasa por el centro?'], datos: [D.epe, D.em, D.cm], correcta: vm, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OS-SIN-RAIZ', k / m * cm / 100, x => `Igualar las energías está bien, pero falta la raíz: ω es la raíz de k/m. Sin ella sale ${x}.`),
        e('OS-CM', vm * 100, x => `El planteo está bien, pero la amplitud va en metros. Con ${cm} cm sin pasar sale ${x}.`),
        e('OS-UN-MEDIO', vm / Math.SQRT2, x => `La raíz está bien, pero hay un ½ a cada lado y se cancelan. Dejando uno solo sale ${x}.`),
      ],
      solucion: [['En el centro, toda la energía del resorte es cinética: ½ · m · v² = ½ · k · A².'], [v('v', `v = ${f(cm / 100)} · √(${k}/${f(m)}) = ${f(vm)} m/s`), '.']],
      _datos: { m, k, cm },
    };
  }
  const TRIOS = [[5, 3, 4], [10, 6, 8], [13, 5, 12], [10, 8, 6], [25, 7, 24], [20, 12, 16], [15, 9, 12], [17, 8, 15], [25, 15, 20], [26, 10, 24]];
  function rapidezX(rng) {
    const [Ac, xc, rc] = rng.elegir(TRIOS), w = rng.elegir([2, 4, 5, 10, 20]), vv = w * rc / 100;
    return {
      enunciado: [`Un bloque oscila con ω = ${w} rad/s y una amplitud de `, v('A', `${Ac} cm`), '.'],
      pregunta: ['¿Qué ', v('v', 'rapidez'), ' tiene cuando está a ', v('x', `${xc} cm`), ' del centro?'], datos: [D.vx, D.cm], correcta: vv, fmt: u('m/s'), unidad: 'm/s',
      errores: [
        e('OS-MITAD', w * (Ac - xc) / 100, x => `Usar A y x está bien, pero van al cuadrado dentro de la raíz; no se restan las distancias. Restándolas sale ${x}.`),
        e('OS-VMAX', w * Ac / 100, x => `${x} es ω · A, la rapidez máxima del centro. A ${xc} cm del centro va más lento.`),
        e('OS-OMEGA-X', w * xc / 100, x => `Multiplicar por ω está bien, pero no por x: va la raíz de A² − x². Con x sale ${x}.`),
      ],
      solucion: [[`En metros: A² − x² = ${f((Ac / 100) ** 2, 4)} − ${f((xc / 100) ** 2, 4)} = ${f((rc / 100) ** 2, 4)}, cuya raíz es ${f(rc / 100)}.`], [v('v', `v = ${w} · ${f(rc / 100)} = ${f(vv)} m/s`), '.']],
      _datos: { Ac, xc, w },
    };
  }

  const CONSTRUIR = { posicion, maxima, proporcion, periodo, vaivenes, factores, estiramiento, periodoDelta, gLugar, leerT, maximos, hastaMitad, periodoL, otroAstro, alargar, energia, rapidezMax, rapidezX };
  return { id: ID, titulo: 'Movimiento armónico simple', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR) };
});
