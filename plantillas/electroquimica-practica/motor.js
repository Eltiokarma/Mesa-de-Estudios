/*
 * Motor de la práctica «Electroquímica» (electroquimica-practica): los constructores de cada tipo de problema, con su
 * correcta, el valor de cada error y los pasos resueltos. Lo usan el generador (generador.js, que arma las alternativas) y
 * la teoría de la unidad (contenido/teoria/quimica/electroquimica.js: «Así se resuelve» y «Ahora tú»), así los dos hacen
 * las mismas cuentas (regla 1). Sin DOM: las cuentas de electroquímica salen del motor de la escena
 * (plantillas/celda-galvanica/motor.js: par, celda, pila, faraday, tiempoFaraday, serie, electrolizar). Funciona en el
 * navegador (window.MotorElectroPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 5, sin repetir), enunciado, pregunta, datos, solucion,
 *   pasos, respuesta, figura?, _datos }. banco 'ahoraTu' (el de la práctica y de «Ahora tú») o 'resuelve' (otras listas,
 *   para que «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   pila-galvanica        partes-pila (1) · notacion-celda (2) · afirmaciones-pila (3)
 *   potencial-fem         fem-pila (1) · potencial-faltante (2) · fem-notacion (3)
 *   espontaneidad         ocurre-sola (1) · recipiente (2) · mejor-agente (3)
 *   celda-electrolitica   producto-fundido (1) · producto-acuosa (2) · afirmaciones-electrolisis (3)
 *   electrolisis-faraday  masa-faraday (1) · tiempo-faraday (2) · celdas-serie (3) · gases-agua (3)
 *   pourbaix              zona-estable (1) · linea-tipo (2) · ph-desde-h (3)
 * Valores: potenciales, masas molares y F = 96 500 C/mol de la tabla de MotorCelda (CRC, redondeados como en las
 * academias). Aquí se agregan tres pares que esa tabla no trae (K⁺/K −2,93 V, Ca²⁺/Ca −2,87 V, Na⁺/Na −2,71 V; CRC), la
 * reducción del agua (2 H₂O + 2 e⁻ → H₂ + 2 OH⁻, −0,83 V; CRC) y el diagrama de Pourbaix del zinc con iones a 1 mol/L y
 * 25 °C: Zn²⁺/Zn a −0,76 V; la frontera Zn²⁺/Zn(OH)₂ sale del Kps del Zn(OH)₂ (3 × 10⁻¹⁷, CRC), a pH 5,74; y la línea
 * Zn(OH)₂/Zn baja 0,0592 V por unidad de pH desde ese punto.
 * Colores (los de la unidad, docs/etapa17/propuesta-quimica.md §8): potencial violeta (f), masa naranja (o), carga
 * carmín (h), electrones turquesa (i), moles violeta (f; nunca con un potencial). I, t, M, z, F y pH en tinta.
 * Errores: EC1 a EC8 (docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md), EQ-01 a EQ-14
 * (docs/investigacion/etapas-17-20/quimica.electroquimica.md, por verificar: van como parciales), U6 (segundos por
 * minutos); los QM- y F- son hipótesis, salvo los que son la trampa de una pregunta de San Marcos (parciales).
 * Cada explicación empieza por lo que el alumno pensó bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../celda-galvanica/motor.js') : root.MotorCelda);
  if (nodo) module.exports = api;
  else root.MotorElectroPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MC) {
  'use strict';
  const ID = 'electroquimica-practica', UNIDAD = 'quimica.electroquimica';
  const VARS = { f: { nombre: 'potencial', color: 'f' }, o: { nombre: 'masa', color: 'o' }, h: { nombre: 'carga', color: 'h' }, i: { nombre: 'electrones', color: 'i' },
    n: { nombre: 'moles', color: 'f' } };
  const v = (clave, texto) => ({ v: clave, t: String(texto) });
  // El azar con semilla de nucleo/azar.js, igual número a número.
  function hash(texto) { let h = 0x811c9dc5; for (const ch of String(texto)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function crear(semilla) {
    let a = typeof semilla === 'number' ? semilla >>> 0 : hash(semilla);
    const sig = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { sig, entero: (min, max) => min + Math.floor(sig() * (max - min + 1)), elegir: lista => lista[Math.floor(sig() * lista.length)],
      barajar: lista => { const l = lista.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, moneda: () => sig() < 0.5 };
  }
  // Números con coma decimal y espacio de miles.
  const miles = s => s.replace(/^(−?)(\d+)/, (m, sg, e) => sg + (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e));
  const fmt = (x, d = 3) => { const r = Math.round(x * 10 ** d + (x >= 0 ? 1e-9 : -1e-9)) / 10 ** d; return miles(String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',')); };
  const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  const r2 = x => Math.round(x * 100) / 100 + 0;
  const red = x => Math.round(x * 1e9) / 1e9;
  // Potenciales: siempre con dos decimales. fV, de tabla o de una reacción, con su signo; fFem, una fem (sin el «+»);
  // sv, el número suelto para una cuenta, entre paréntesis si es negativo.
  const f2 = x => (Math.round(Math.abs(x) * 100 + 1e-9) / 100).toFixed(2).replace('.', ',');
  const fV = x => `${x > 1e-9 ? '+' : x < -1e-9 ? '−' : ''}${f2(x)} V`;
  const fFem = x => `${x < -1e-9 ? '−' : ''}${f2(x)} V`;
  const sv = x => (x < -1e-9 ? `(−${f2(x)})` : f2(x));
  const esExacto = (x, d = 3) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;

  // ---- Los pares (tabla de MotorCelda, más tres metales muy activos) ----
  const EXTRA = { K: { id: 'K', nombre: 'potasio', ox: 'K⁺', red: 'K', n: 1, E: -2.93, M: 39 }, Ca: { id: 'Ca', nombre: 'calcio', ox: 'Ca²⁺', red: 'Ca', n: 2, E: -2.87, M: 40 },
    Na: { id: 'Na', nombre: 'sodio', ox: 'Na⁺', red: 'Na', n: 1, E: -2.71, M: 23 }, Li: { id: 'Li', nombre: 'litio', ox: 'Li⁺', red: 'Li', n: 1, E: -3.04, M: 7 } };
  const E_AGUA = -0.83;
  const par = id => EXTRA[id] || MC.par(id);
  const nom = id => par(id).nombre;
  const art = id => (id === 'Ag' ? 'la plata' : `el ${nom(id)}`);
  const del = id => (id === 'Ag' ? 'de la plata' : `del ${nom(id)}`);
  const al = id => (id === 'Ag' ? 'a la plata' : `al ${nom(id)}`);
  const Art = id => art(id).replace(/^./, c => c.toUpperCase());
  const ion = id => par(id).ox;
  const parT = id => `${par(id).ox}/${par(id).red}`;
  const datoE = id => `E°(${parT(id)}) = ${fV(par(id).E)}`;
  const semiRed = id => { const p = par(id); return `${p.ox} + ${p.n === 1 ? '' : `${p.n} `}e⁻ → ${p.red}`; };

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { EC1: 'documentado', EC2: 'documentado', EC3: 'documentado', EC4: 'documentado', EC5: 'documentado', EC7: 'documentado', EC8: 'documentado',
    'U6-s-como-min': 'documentado', 'EQ-09': 'parcial', 'EQ-12': 'parcial', 'fem-suma': 'parcial', 'QM-NOT-INV': 'parcial', 'QM-E-REVES': 'parcial', 'F-SIN-Z': 'parcial',
    'F-GASES-IGUALES': 'parcial', 'QM-ELECTRODOS': 'parcial', 'QM-PH-POH': 'parcial' };
  const fuenteDe = id => (/^EQ-/.test(id) ? 'docs/investigacion/etapas-17-20/quimica.electroquimica.md' : /^U6/.test(id) ? 'docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md'
    : /^EC/.test(id) ? 'docs/investigacion/equilibrio-acidos-electroquimica-ideas-erroneas.md' : DOC[id] ? 'docs/datos/admision-unmsm.csv' : null);
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error numérico: el texto lleva su unidad; la explicación recibe el texto del valor para darlo exacto.
  const errN = (id, x, fmtx, explicacion) => (Number.isFinite(x) ? err(id, fmtx(x), explicacion(fmtx(x)), num(fmtx(x))) : null);
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const subc of combinaciones(pool, Math.min(k, pool.length))) {
      if (subc.length < 3) continue;
      const lista = [correcta, ...subc.map(e => e.texto)], sc = lista.map(a => lista.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return subc;
    }
    return null;
  }
  // La lista de errores de un caso, sin vacíos ni repetidos. Un distractor numérico va a más del 2 % de la correcta y de
  // 1/20 a 20 veces ella (en valor absoluto); dar los segundos como minutos (U6) llega a 1000 veces.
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

  // Las pilas de cada banco: [metal, metal] en cualquier orden; el motor decide cuál se oxida.
  const PILAS = {
    ahoraTu: [['Mg', 'Cu'], ['Fe', 'Cu'], ['Cu', 'Ag'], ['Al', 'Cu'], ['Mg', 'Ag'], ['Ni', 'Ag'], ['Zn', 'Pb'], ['Fe', 'Ni'], ['Al', 'Zn'], ['Sn', 'Cu'], ['Fe', 'Ag'], ['Mg', 'Zn'], ['Zn', 'Ni'], ['Pb', 'Cu'], ['Al', 'Fe'], ['Mg', 'Ni']],
    resuelve: [['Al', 'Ag'], ['Mg', 'Fe'], ['Ni', 'Cu'], ['Zn', 'Sn'], ['Pb', 'Ag'], ['Al', 'Ni']],
  };
  const unaPila = (rng, banco, fuera = []) => {
    const lista = (PILAS[banco] || PILAS.ahoraTu).filter(([a, b]) => !fuera.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
    const [a, b] = rng.elegir(lista);
    return rng.moneda() ? [a, b] : [b, a];
  };

  // ---- Afirmaciones de verdadero o falso ----
  // Tres afirmaciones de tres clases distintas. Cada error cambia el valor de las de una clase (lo que un alumno con esa
  // idea respondería); el último las cambia todas. Así salen cuatro secuencias distintas de la correcta.
  const ROM = ['I', 'II', 'III'];
  function secuencia(rng, afirm, modelos) {
    const tres = rng.barajar(afirm).slice(0, 3), sq = fl => tres.map(a => ((fl(a) ? !a.v : a.v) ? 'V' : 'F')).join('');
    const correcta = sq(() => false);
    const errores = tres.map(a => { const m = modelos[a.clase], s = sq(x => x.clase === a.clase); return err(m.id, s, m.por(s)); });
    errores.push(err(modelos.todo.id, sq(() => true), modelos.todo.por(sq(() => true))));
    return { tres, correcta, errores };
  }
  const lineasVF = tres => tres.map((a, k) => [`${ROM[k]}, ${a.v ? 'verdadera' : 'falsa'}: ${a.porque}.`]);

  // =====================================================================================================================
  // ---- Idea 1: la pila ----
  const D1 = {
    an: 'Ánodo: el electrodo donde ocurre la oxidación',
    ca: 'Cátodo: el electrodo donde ocurre la reducción',
    ox: 'Oxidarse es perder electrones; reducirse es ganarlos',
    ion: 'Anión: ion negativo. Catión: ion positivo',
    nota: 'Notación de una pila: ánodo │ ion del ánodo ║ ion del cátodo │ cátodo',
    barras: '│ separa un metal de su disolución; ║ es el puente salino',
  };
  function partesPila(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Cu']]), c = MC.pila(x, y), an = c.anodo, ca = c.catodo;
    const sub = rng.elegir(['anodo', 'catodo', 'electrones', 'aniones', 'masa']);
    const semis = rng.moneda() ? [c.oxidacion.texto, c.reduccion.texto] : [c.reduccion.texto, c.oxidacion.texto];
    const enunciado = [`En una pila de ${nom(x)} y ${nom(y)} ocurren estas semirreacciones: ${semis[0]} y ${semis[1]}.`];
    const base = `En ${c.oxidacion.texto}, ${art(an)} pierde electrones: se oxida, y su electrodo es el ánodo.`;
    let pregunta, correcta, errores, datos = [D1.an, D1.ca, D1.ox], ultima, aplica;
    if (sub === 'anodo' || sub === 'catodo') {
      const q = sub === 'anodo' ? an : ca, o = sub === 'anodo' ? ca : an, polo = sub === 'anodo' ? 'negativo' : 'positivo', otro = sub === 'anodo' ? 'positivo' : 'negativo';
      pregunta = [`¿Cuál es el ${sub === 'anodo' ? 'ánodo' : 'cátodo'} y qué polo de la pila es?`];
      correcta = `El de ${nom(q)}, polo ${polo}`;
      errores = [
        err('EC3', `El de ${nom(q)}, polo ${otro}`, `Bien el electrodo: en el de ${nom(q)} ocurre la ${sub === 'anodo' ? 'oxidación' : 'reducción'}. Pero en una pila los electrones salen del ánodo: el ánodo es el polo negativo y el cátodo, el positivo.`),
        err('QM-PAPEL-REVES', `El de ${nom(o)}, polo ${polo}`, `Bien el polo: en una pila, el ${sub === 'anodo' ? 'ánodo' : 'cátodo'} es el ${polo}. Pero el ${sub === 'anodo' ? 'ánodo es donde ocurre la oxidación' : 'cátodo es donde ocurre la reducción'}, y eso pasa en el electrodo de ${nom(q)}.`),
        err('EC4', `El de ${nom(o)}, polo ${otro}`, `Bien que el electrodo de ${nom(o)} es el polo ${otro}. Pero ese es el ${sub === 'anodo' ? 'cátodo' : 'ánodo'}: ahí ocurre la ${sub === 'anodo' ? 'reducción' : 'oxidación'}.`),
      ];
      aplica = sub === 'anodo' ? 'Del ánodo salen los electrones hacia el alambre: por eso es el polo negativo de la pila.' : `El ion ${ion(ca)} gana electrones en el otro electrodo: es el cátodo. A él llegan los electrones: es el polo positivo.`;
      ultima = [`Ánodo: ${an} (−)   ·   Cátodo: ${ca} (+)`];
    } else if (sub === 'electrones') {
      pregunta = ['¿Por dónde y hacia dónde viajan los electrones?'];
      correcta = `Por el alambre, ${del(an)} ${al(ca)}`;
      errores = [
        err('QM-E-REVES', `Por el alambre, ${del(ca)} ${al(an)}`, `Bien el camino: los electrones solo van por el alambre. Pero salen de donde ocurre la oxidación, el electrodo de ${nom(an)}, y llegan al de ${nom(ca)}.`),
        err('EC1', `Por el puente salino, ${del(an)} ${al(ca)}`, `Bien el sentido: del ánodo al cátodo. Pero los electrones no entran al líquido: van por el alambre, y en el puente salino se mueven iones.`),
        err('EC2', `Por el puente salino, ${del(ca)} ${al(an)}`, 'Bien que el circuito se cierra por el puente. Pero por él se mueven iones, no electrones: los electrones van por el alambre, del ánodo al cátodo.'),
      ];
      aplica = 'Los electrones que pierde el ánodo salen por el alambre y llegan al cátodo, donde el otro ion los gana.';
      ultima = [`e⁻: ${an} → ${ca}, por el alambre`];
    } else if (sub === 'aniones') {
      datos = [D1.an, D1.ca, D1.ion];
      pregunta = ['¿Hacia qué vaso van los aniones del puente salino?'];
      correcta = `Hacia el vaso ${del(an)}, el ánodo`;
      errores = [
        err('EC5', `Hacia el vaso ${del(ca)}, el cátodo`, `Bien que los aniones se mueven. Pero van al vaso del ánodo, donde aparecen iones ${ion(an)} nuevos y hace falta carga negativa; al del cátodo van los cationes.`),
        err('QM-PUENTE-IGUAL', 'Hacia los dos vasos por igual', `Bien que el puente toca los dos vasos. Pero cada ion va a un solo lado: los aniones, al vaso del ánodo, donde aparecen iones ${ion(an)}.`),
        err('EC1', 'A ninguno: por el puente pasan electrones', 'Bien que el puente cierra el circuito. Pero los electrones no viajan por un líquido: por el puente se mueven iones, y los aniones van al vaso del ánodo.'),
      ];
      aplica = `En el vaso del ánodo aparecen iones ${ion(an)}, positivos. Los aniones del puente van hacia allá y compensan esa carga.`;
      ultima = [`Aniones → vaso del ${an} (ánodo)   ·   Cationes → vaso del ${ca} (cátodo)`];
    } else {
      pregunta = ['¿Qué electrodo pierde masa mientras la pila funciona?'];
      correcta = `El de ${nom(an)}: sus átomos pasan a la disolución`;
      errores = [
        err('QM-MASA-REVES', `El de ${nom(ca)}: sus átomos pasan a la disolución`, `Bien que un electrodo se gasta. Pero es el ánodo, el de ${nom(an)}, que se oxida; sobre el de ${nom(ca)} se deposita metal y su masa sube.`),
        err('QM-MASA-DOS', 'Los dos: ambos metales reaccionan', `Bien que en los dos electrodos pasa algo. Pero solo el ánodo, el de ${nom(an)}, pierde átomos; en el cátodo se deposita metal.`),
        err('QM-MASA-NADA', 'Ninguno: solo se mueven electrones', `Bien que los electrones se mueven. Pero salen de átomos de ${nom(an)} que pasan a la disolución como ${ion(an)}: ese electrodo pierde masa.`),
      ];
      aplica = `Cada átomo de ${nom(an)} que se oxida deja el electrodo y pasa a la disolución como ${ion(an)}.`;
      ultima = [`${c.oxidacion.texto}: el electrodo de ${an} se gasta`];
    }
    return { correcta, clave: correcta, errores, enunciado, pregunta, datos, _datos: { sub, x, y, anodo: an, catodo: ca },
      solucion: [[base], [aplica], ultima],
      pasos: [paso('pide', 'Piden ubicar un papel en la pila: primero hay que saber en qué electrodo ocurre la oxidación.'),
        paso('datos', 'Las dos semirreacciones de la pila.', [`${c.oxidacion.texto}   ·   ${c.reduccion.texto}`]),
        paso('regla', 'El ánodo es el electrodo donde ocurre la oxidación y el cátodo, donde ocurre la reducción. En una pila, el ánodo es el polo negativo.'),
        paso('aplica', `${base} ${aplica}`, ultima),
        paso('sentido', 'Los nombres salen de lo que pasa en cada electrodo, no del lado en que se dibuja.')],
      respuesta: [correcta] };
  }
  function notacionCelda(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Cu']]), c = MC.pila(x, y), a = par(c.anodo), k = par(c.catodo);
    const B = ' │ ', BB = ' ║ ';
    const correcta = c.notacion;
    return { correcta, clave: correcta, _datos: { x, y, anodo: a.id, catodo: k.id },
      enunciado: [`En una pila ocurre esta reacción: ${c.reaccion.texto}.`], pregunta: ['¿Cuál es la notación de la pila?'], datos: [D1.an, D1.nota, D1.barras],
      errores: [
        err('QM-NOT-INV', `${k.red}${B}${k.ox}${BB}${a.ox}${B}${a.red}`, `Bien el orden dentro de cada mitad. Pero a la izquierda va el ánodo, el que se oxida: aquí, ${art(a.id)}.`),
        err('QM-NOT-IONES', `${a.ox}${B}${a.red}${BB}${k.red}${B}${k.ox}`, 'Bien el ánodo a la izquierda. Pero los metales van en los extremos y los iones junto al puente, que es la doble barra.'),
        err('QM-NOT-REACCION', `${a.red}${B}${k.ox}${BB}${a.ox}${B}${k.red}`, 'Bien que empieza por el metal que se oxida. Pero la notación no copia la ecuación: cada lado de la doble barra lleva un solo par, el metal con su propio ion.'),
        err('QM-NOT-TODO', `${k.ox}${B}${k.red}${BB}${a.red}${B}${a.ox}`, `Bien que cada par va junto. Pero el ánodo, ${art(a.id)}, va a la izquierda, y los iones, junto a la doble barra.`),
      ],
      solucion: [[`${Art(a.id)} pasa de ${a.red} a ${a.ox}: se oxida y es el ánodo, que va a la izquierda.`], [`El ion ${k.ox} se reduce: su par es el cátodo, a la derecha. Los iones van junto al puente.`], [correcta]],
      pasos: [paso('pide', 'Piden la notación de la pila: una sola línea que dice qué hay en cada vaso.'),
        paso('datos', 'La reacción de la pila.', [c.reaccion.texto]),
        paso('regla', 'A la izquierda va el ánodo y a la derecha el cátodo. Los metales van en los extremos y los iones, junto al puente salino.', ['ánodo │ ion del ánodo ║ ion del cátodo │ cátodo']),
        paso('aplica', `${Art(a.id)} pasa a ${a.ox}: pierde electrones, se oxida y es el ánodo. El ion ${k.ox} gana electrones: su metal es el cátodo.`, [correcta]),
        paso('sentido', 'De izquierda a derecha se lee lo que pasa: el ánodo se vuelve ion; al otro lado, el ion se vuelve metal.')],
      respuesta: [correcta] };
  }
  // Las afirmaciones de una pila, por clase. Cada una sale verdadera o falsa al azar.
  function afirmPila(rng, c) {
    const an = c.anodo, ca = c.catodo, t = () => rng.moneda();
    const A = [];
    { const vv = t(), q = rng.moneda() ? an : ca; const es = (q === an) === vv ? 'ánodo' : 'cátodo';
      A.push({ clase: 'papel', v: vv, t: `${Art(q)} es el ${es}.`, porque: q === an ? `${art(an)} se oxida: es el ánodo` : `el ion ${ion(ca)} se reduce: ${art(ca)} es el cátodo` }); }
    { const vv = t(), hacia = vv ? ca : an;
      A.push({ clase: 'flujo', v: vv, t: `Los electrones van hacia ${art(hacia)}.`, porque: `los electrones van del ánodo, ${art(an)}, al cátodo` }); }
    { const vv = t(), q = rng.moneda() ? an : ca, polo = (q === an) === vv ? 'negativo' : 'positivo';
      A.push({ clase: 'polo', v: vv, t: `${Art(q)} es el polo ${polo}.`, porque: `en una pila, el ${q === an ? 'ánodo es el polo negativo' : 'cátodo es el polo positivo'}` }); }
    { const vv = t(), q = vv ? an : ca;
      A.push({ clase: 'masa', v: vv, t: `El electrodo de ${nom(q)} pierde masa.`, porque: `se gasta el ánodo, el de ${nom(an)}` }); }
    { const vv = t(), q = vv ? an : ca;
      A.push({ clase: 'puente', v: vv, t: `Los aniones van al vaso ${del(q)}.`, porque: `los aniones van al vaso del ánodo, el ${del(an)}` }); }
    return A;
  }
  const MOD_PILA = {
    papel: { id: 'EC4', por: s => `Bien el recorrido de la carga. Pero el ánodo es donde ocurre la oxidación, el metal que está a la izquierda en la notación: con los papeles cambiados sale ${s}.` },
    flujo: { id: 'QM-E-REVES', por: s => `Bien los papeles de cada electrodo. Pero los electrones salen del ánodo y van al cátodo: con ese sentido al revés sale ${s}.` },
    polo: { id: 'EC3', por: s => `Bien los papeles. Pero en una pila el ánodo es el polo negativo, porque de él salen los electrones: con los polos cambiados sale ${s}.` },
    masa: { id: 'QM-MASA-REVES', por: s => `Bien los papeles. Pero el electrodo que se gasta es el ánodo, que pasa a la disolución; el cátodo gana metal: al revés sale ${s}.` },
    puente: { id: 'EC5', por: s => `Bien los papeles. Pero los aniones van al vaso del ánodo, donde aparecen iones positivos nuevos: al revés sale ${s}.` },
    todo: { id: 'QM-NOT-INV', por: s => `Bien que cada afirmación depende de quién es el ánodo. Pero en la notación el ánodo va a la izquierda: leerla al revés las cambia todas y sale ${s}.` },
  };
  function afirmacionesPila(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Cu']]), c = MC.pila(x, y);
    const q = secuencia(rng, afirmPila(rng, c), MOD_PILA);
    return { correcta: q.correcta, clave: q.correcta, errores: q.errores, _datos: { x, y, anodo: c.anodo, catodo: c.catodo, clases: q.tres.map(a => a.clase), textos: q.tres.map(a => a.t) },
      enunciado: [`Pila: ${c.notacion}. ${q.tres.map((a, k) => `${ROM[k]}. ${a.t}`).join(' ')}`], pregunta: ['¿Qué secuencia de V y F es correcta?'], datos: [D1.nota, D1.an, D1.ion],
      solucion: [...lineasVF(q.tres), [`Secuencia: ${q.correcta}`]],
      pasos: [paso('pide', 'Piden decir si cada afirmación es verdadera o falsa, en orden.'),
        paso('datos', 'La notación de la pila: a la izquierda va el ánodo.', [c.notacion]),
        paso('regla', 'El ánodo se oxida, es el polo negativo y pierde masa. Los electrones van del ánodo al cátodo por el alambre, y los aniones del puente, al vaso del ánodo.'),
        paso('aplica', lineasVF(q.tres).map(l => l[0]).join(' '), [`Secuencia: ${q.correcta}`]),
        paso('sentido', `Todo sale de un solo dato: el ánodo es ${art(c.anodo)}.`)],
      respuesta: [q.correcta] };
  }

  // =====================================================================================================================
  // ---- Idea 2: la fem ----
  const D2 = {
    fem: 'Fem de una pila: E°celda = E°cátodo − E°ánodo, con los dos potenciales de reducción',
    red: 'En una pila se reduce el par de mayor potencial de reducción',
  };
  const erroresFem = (c, fm = fFem) => [
    errN('fem-suma', c.errores.sumaSinCambiarSigno, fm, t => `Bien que tomas los dos potenciales de la tabla. Pero la fem es una resta, cátodo menos ánodo: sumarlos da ${t}.`),
    errN('EC8', c.errores.restaAlReves, fm, t => `Bien la resta de los dos valores. Pero el cátodo es el par de mayor potencial y va primero: al revés da ${t}, y la fem de una pila es positiva.`),
    c.factores.anodo !== c.factores.catodo ? errN('EQ-09', c.errores.multiplicaCoeficientes, fm, t => `Bien que igualas los electrones de las dos semirreacciones. Pero el potencial no se multiplica por el coeficiente: hacerlo da ${t}.`) : null,
    errN('QM-FEM-UNO', c.Ecatodo, fm, t => `Bien que el cátodo es el par de mayor potencial. Pero falta restarle el del ánodo: ${t} es solo el potencial del cátodo.`),
    errN('QM-E-DOBLE', c.errores.duplicada, fm, t => `Bien la resta, ${fFem(c.E)}. Pero no se multiplica por los electrones que se transfieren: duplicarla da ${t}.`),
  ];
  function femPila(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Ag'], ['Fe', 'Cu']]), c = MC.pila(x, y), an = c.anodo, ca = c.catodo;
    const correcta = fFem(c.E);
    return { correcta, clave: num(correcta), _datos: { x, y, anodo: an, catodo: ca, Ea: c.Eanodo, Ec: c.Ecatodo },
      enunciado: [`Se arma una pila con un electrodo de ${nom(x)} en ${ion(x)} y otro de ${nom(y)} en ${ion(y)}, a 1 mol/L y 25 °C.`], pregunta: ['¿Cuál es su fem estándar?'],
      datos: [datoE(x), datoE(y), D2.fem], errores: erroresFem(c),
      solucion: [[`El par de mayor potencial se reduce: el cátodo es ${art(ca)} y el ánodo, ${art(an)}.`], [`E°celda = ${sv(c.Ecatodo)} − ${sv(c.Eanodo)} = `, v('f', correcta)]],
      pasos: [paso('pide', 'Piden la fem estándar: lo que marcaría un voltímetro entre los dos electrodos.'),
        paso('datos', 'Los potenciales de reducción de los dos pares.', [`${datoE(x)}   ·   ${datoE(y)}`]),
        paso('regla', 'Se reduce el par de mayor potencial: ese es el cátodo. La fem es el potencial del cátodo menos el del ánodo.', ['E°celda = E°cátodo − E°ánodo']),
        paso('cuentas', `${fV(c.Ecatodo)} es mayor que ${fV(c.Eanodo)}: el cátodo es ${art(ca)} y el ánodo, ${art(an)}.`, [`E°celda = ${sv(c.Ecatodo)} − ${sv(c.Eanodo)} = `, v('f', correcta)]),
        paso('sentido', 'Salió positiva, como en toda pila. Si sale negativa, el ánodo y el cátodo están cambiados.')],
      respuesta: ['E°celda = ', v('f', correcta)] };
  }
  function potencialFaltante(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Ag']]), c = MC.pila(x, y), an = c.anodo, ca = c.catodo, falta = rng.elegir(['catodo', 'anodo']);
    const E = c.E, Ea = c.Eanodo, Ec = c.Ecatodo, femT = fFem(E);
    if (falta === 'catodo') {
      const correcta = fV(Ec);
      return { correcta, clave: num(correcta), _datos: { falta, conocido: an, E, Ea, Ec },
        enunciado: [`Una pila tiene un ánodo de ${nom(an)} y un cátodo de otro metal, M. Su fem estándar es ${femT}.`], pregunta: ['¿Cuál es el potencial de reducción del par de M?'], datos: [datoE(an), D2.fem],
        errores: [errN('QM-DESPEJE-SIGNO', r2(E - Ea), fV, t => `Bien que despejas el potencial del cátodo. Pero al pasar el del ánodo al otro lado se suma con su signo: quitarle el signo da ${t}.`),
          errN('EC8', r2(Ea - E), fV, t => `Bien los dos números. Pero la fem es cátodo menos ánodo: armar la resta al revés da ${t}.`),
          errN('QM-FEM-COMO-E', E, fV, t => `Bien que la fem depende del cátodo. Pero ${t} es la fem entera: al potencial del cátodo hay que sumarle el del ánodo, ${fV(Ea)}.`),
          errN('QM-SIGNO', -Ec, fV, t => `Bien la cuenta: ${f2(E)} más ${sv(Ea)}. Pero el signo del resultado se conserva: cambiarlo da ${t}.`)],
        solucion: [[`De la fórmula de la fem se despeja el potencial del cátodo: la fem más el potencial del ánodo.`], [`E°cátodo = ${f2(E)} + ${sv(Ea)} = `, v('f', correcta)]],
        pasos: [paso('pide', 'Piden el potencial de reducción del par del cátodo, el metal M.'),
          paso('datos', 'La fem de la pila y el potencial del ánodo.', [`E°celda = ${femT}   ·   ${datoE(an)}`]),
          paso('regla', 'La fem es el potencial del cátodo menos el del ánodo. Se despeja el del cátodo.', ['E°cátodo = E°celda + E°ánodo']),
          paso('cuentas', 'El potencial del ánodo entra con su signo.', [`E°cátodo = ${f2(E)} + ${sv(Ea)} = `, v('f', correcta)]),
          paso('sentido', `Es mayor que el del ánodo, ${fV(Ea)}, como tiene que ser: el cátodo es el par de mayor potencial.`)],
        respuesta: ['E°(M) = ', v('f', correcta)] };
    }
    const correcta = fV(Ea);
    return { correcta, clave: num(correcta), _datos: { falta, conocido: ca, E, Ea, Ec },
      enunciado: [`Una pila tiene un cátodo de ${nom(ca)} y un ánodo de otro metal, M. Su fem estándar es ${femT}.`], pregunta: ['¿Cuál es el potencial de reducción del par de M?'], datos: [datoE(ca), D2.fem],
      errores: [errN('fem-suma', r2(Ec + E), fV, t => `Bien que usas la fem y el potencial del cátodo. Pero el del ánodo es el del cátodo menos la fem: sumarlos da ${t}.`),
        errN('EC8', r2(E - Ec), fV, t => `Bien los dos números. Pero el potencial del ánodo es el del cátodo menos la fem: al revés da ${t}.`),
        errN('QM-FEM-COMO-E', -E, fV, t => `Bien que el ánodo tiene el menor potencial. Pero ${t} es solo la fem con signo menos: falta partir del potencial del cátodo, ${fV(Ec)}.`),
        errN('QM-SIGNO', -Ea, fV, t => `Bien la resta: ${sv(Ec)} menos ${f2(E)}. Pero el signo del resultado se conserva: cambiarlo da ${t}.`)],
      solucion: [[`De la fórmula de la fem se despeja el potencial del ánodo: el del cátodo menos la fem.`], [`E°ánodo = ${sv(Ec)} − ${f2(E)} = `, v('f', correcta)]],
      pasos: [paso('pide', 'Piden el potencial de reducción del par del ánodo, el metal M.'),
        paso('datos', 'La fem de la pila y el potencial del cátodo.', [`E°celda = ${femT}   ·   ${datoE(ca)}`]),
        paso('regla', 'La fem es el potencial del cátodo menos el del ánodo. Se despeja el del ánodo.', ['E°ánodo = E°cátodo − E°celda']),
        paso('cuentas', 'Al potencial del cátodo se le resta la fem.', [`E°ánodo = ${sv(Ec)} − ${f2(E)} = `, v('f', correcta)]),
        paso('sentido', `Es menor que el del cátodo, ${fV(Ec)}, como tiene que ser: el ánodo es el par de menor potencial.`)],
      respuesta: ['E°(M) = ', v('f', correcta)] };
  }
  function femNotacion(rng, banco = 'ahoraTu') {
    const [x, y] = unaPila(rng, banco, [['Zn', 'Ag'], ['Fe', 'Cu']]), c = MC.pila(x, y), a = par(c.anodo), k = par(c.catodo);
    const inv = `${k.red} │ ${k.ox} ║ ${a.ox} │ ${a.red}`, txt = (n, e) => `${n}; ${fFem(e)}`;
    const correcta = txt(c.notacion, c.E), distintos = c.factores.anodo !== c.factores.catodo;
    return { correcta, clave: correcta, _datos: { x, y, anodo: a.id, catodo: k.id, Ea: a.E, Ec: k.E },
      enunciado: [`Se arma una pila con electrodos de ${nom(x)} y de ${nom(y)}, cada uno en una disolución 1 mol/L de su ion.`], pregunta: ['¿Cuál es su notación y cuál es su fem estándar?'],
      datos: [datoE(x), datoE(y), D2.fem, D1.nota],
      errores: [
        err('QM-NOT-INV', txt(inv, c.E), `Bien la fem, ${fFem(c.E)}. Pero en la notación va a la izquierda el ánodo, que es el par de menor potencial: ${art(a.id)}.`),
        err('fem-suma', txt(c.notacion, c.errores.sumaSinCambiarSigno), `Bien la notación, con el ánodo a la izquierda. Pero la fem es cátodo menos ánodo: sumar los dos potenciales da ${fFem(c.errores.sumaSinCambiarSigno)}.`),
        err('EC8', txt(inv, c.errores.restaAlReves), `Bien que restas los dos potenciales. Pero se reduce el par de mayor potencial, ${art(k.id)}: con los papeles cambiados sale ${fFem(c.errores.restaAlReves)} y la notación queda al revés.`),
        distintos ? err('EQ-09', txt(c.notacion, c.errores.multiplicaCoeficientes), `Bien la notación y los electrones igualados. Pero el potencial no se multiplica por el coeficiente: hacerlo da ${fFem(c.errores.multiplicaCoeficientes)}.`)
          : err('QM-FEM-UNO', txt(c.notacion, c.Ecatodo), `Bien la notación. Pero ${fFem(c.Ecatodo)} es solo el potencial del cátodo: falta restarle el del ánodo.`),
      ],
      solucion: [[`${fV(k.E)} es mayor que ${fV(a.E)}: se reduce el ${k.ox} (cátodo) y se oxida ${art(a.id)} (ánodo, a la izquierda).`], [`E°celda = ${sv(k.E)} − ${sv(a.E)} = `, v('f', fFem(c.E)), `   ·   ${c.notacion}`]],
      pasos: [paso('pide', 'Piden dos cosas: la notación de la pila y su fem estándar.'),
        paso('datos', 'Los potenciales de reducción de los dos pares.', [`${datoE(x)}   ·   ${datoE(y)}`]),
        paso('regla', 'Se reduce el par de mayor potencial: es el cátodo y va a la derecha. La fem es cátodo menos ánodo, sin multiplicar por los coeficientes.', ['E°celda = E°cátodo − E°ánodo']),
        paso('cuentas', `El cátodo es ${art(k.id)} y el ánodo, ${art(a.id)}.`, [`E°celda = ${sv(k.E)} − ${sv(a.E)} = `, v('f', fFem(c.E))]),
        paso('sentido', distintos ? 'Los coeficientes de la reacción igualan electrones, pero no cambian el potencial.' : 'La fem salió positiva y el ánodo quedó a la izquierda: las dos partes de la respuesta dicen lo mismo.', distintos ? [c.reaccion.texto] : [c.notacion])],
      respuesta: [c.notacion, '; ', v('f', fFem(c.E))] };
  }

  // =====================================================================================================================
  // ---- Idea 3: espontaneidad ----
  const D3 = {
    e: 'E° de una reacción: E°(de quien se reduce) − E°(de quien se oxida)',
    ag: 'Agente reductor: la especie que se oxida. Agente oxidante: la que se reduce',
  };
  const SAL = { Cu: 'CuSO₄', Ni: 'NiSO₄', Fe: 'FeSO₄', Pb: 'Pb(NO₃)₂', Sn: 'SnCl₂', Zn: 'ZnSO₄', Ag: 'AgNO₃', Al: 'AlCl₃', Mg: 'MgCl₂' };
  // [metal, par del ion de la disolución]
  const METAL_ION = {
    ahoraTu: [['Fe', 'Cu'], ['Cu', 'Fe'], ['Zn', 'Ag'], ['Ag', 'Zn'], ['Mg', 'Fe'], ['Fe', 'Mg'], ['Ni', 'Cu'], ['Cu', 'Ni'], ['Al', 'Ni'], ['Pb', 'Zn'], ['Zn', 'Pb'], ['Cu', 'Ag'], ['Ag', 'Cu'], ['Sn', 'Fe'], ['Fe', 'Sn'], ['Ni', 'Al'], ['Mg', 'Pb'], ['Ag', 'Ni']],
    resuelve: [['Al', 'Cu'], ['Cu', 'Al'], ['Pb', 'Ag'], ['Ag', 'Pb'], ['Ni', 'Zn'], ['Zn', 'Ni']],
  };
  function ocurreSola(rng, banco = 'ahoraTu') {
    const [m, y] = rng.elegir(METAL_ION[banco] || METAL_ION.ahoraTu), Em = par(m).E, Ey = par(y).E, E = r2(Ey - Em), si = E > 0, S = r2(Ey + Em);
    const txt = (s, e) => `${s ? 'Sí' : 'No'}: E° = ${fV(e)}`, correcta = txt(si, E);
    return { correcta, clave: correcta, _datos: { metal: m, ion: y, Em, Ey },
      enunciado: [`Se sumerge una lámina de ${nom(m)} en una disolución 1 mol/L de ${ion(y)}.`], pregunta: ['¿Ocurre sola una reacción? ¿Cuánto vale su E°?'], datos: [datoE(m), datoE(y), D3.e],
      errores: [
        err('EC8', txt(!si, -E), `Bien los dos potenciales. Pero aquí se reduciría el ion ${ion(y)}, y su potencial va primero: restar al revés da ${fV(-E)}.`),
        err('QM-CRITERIO-REVES', txt(!si, E), `Bien la resta: E° = ${fV(E)}. Pero el criterio va al revés: una reacción ocurre sola cuando su E° es positivo.`),
        err('fem-suma', txt(S > 0, S), `Bien que comparas los dos pares. Pero E° es una resta, el del que se reduce menos el del que se oxida: sumarlos da ${fV(S)}.`),
        err('QM-SIEMPRE', si ? 'No: dos metales distintos no reaccionan' : 'Sí: un metal siempre desplaza al ion de otro', si ? `Bien que hay dos metales distintos. Pero sí pueden reaccionar: E° = ${fV(E)}, positivo, y ${art(m)} le cede electrones al ${ion(y)}.` : `Bien que un metal puede desplazar a un ion. Pero solo al de un par con mayor potencial que el suyo: aquí E° = ${fV(E)}, negativo.`),
      ],
      solucion: [[`Si reaccionan, el ${ion(y)} se reduce y ${art(m)} se oxida. ${si ? 'E° sale positivo: ocurre sola.' : 'E° sale negativo: no ocurre.'}`], [`E° = ${sv(Ey)} − ${sv(Em)} = `, v('f', fV(E))]],
      pasos: [paso('pide', `Piden saber si ${art(m)} le cede electrones al ion ${ion(y)} sin ayuda, y el E° de esa reacción.`),
        paso('datos', 'Los potenciales de reducción de los dos pares.', [`${datoE(m)}   ·   ${datoE(y)}`]),
        paso('regla', 'El E° de una reacción es el potencial de quien se reduce menos el de quien se oxida. Si sale positivo, ocurre sola.', ['E° = E°(se reduce) − E°(se oxida)']),
        paso('cuentas', `Aquí se reduciría el ${ion(y)} y se oxidaría ${art(m)}.`, [`E° = ${sv(Ey)} − ${sv(Em)} = `, v('f', fV(E))]),
        paso('sentido', si ? `Positivo: ${art(m)} se disuelve como ${ion(m)} y sobre la lámina se deposita ${nom(y)}.` : `Negativo: no pasa nada. La que ocurre sola es la inversa: ${nom(y)} metálico en una disolución de ${ion(m)}.`)],
      respuesta: [`${si ? 'Sí' : 'No'}: E° = `, v('f', fV(E))] };
  }
  // guarda: [ion que se guarda, metales que sirven, metales que se gastan]; desplaza: [ion, metales que lo desplazan, metales que no]
  const GUARDA = { ahoraTu: [['Cu', ['Ag'], ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb']], ['Ni', ['Sn', 'Pb', 'Cu', 'Ag'], ['Mg', 'Al', 'Zn', 'Fe']], ['Fe', ['Ni', 'Sn', 'Pb', 'Cu', 'Ag'], ['Mg', 'Al', 'Zn']], ['Pb', ['Cu', 'Ag'], ['Mg', 'Al', 'Zn', 'Fe', 'Ni']]],
    resuelve: [['Sn', ['Cu', 'Ag'], ['Mg', 'Al', 'Zn', 'Fe', 'Ni']]] };
  const DESPLAZA = { ahoraTu: [['Zn', ['Mg', 'Al'], ['Fe', 'Ni', 'Sn', 'Pb', 'Cu', 'Ag']], ['Fe', ['Mg', 'Al', 'Zn'], ['Ni', 'Sn', 'Pb', 'Cu', 'Ag']], ['Ni', ['Mg', 'Al', 'Zn', 'Fe'], ['Sn', 'Pb', 'Cu', 'Ag']]],
    resuelve: [['Al', ['Mg'], ['Zn', 'Fe', 'Ni', 'Cu', 'Ag']]] };
  function recipiente(rng, banco = 'ahoraTu') {
    const sub = rng.elegir(['guarda', 'desplaza']), [y, bien, mal] = rng.elegir((sub === 'guarda' ? GUARDA : DESPLAZA)[banco] || (sub === 'guarda' ? GUARDA : DESPLAZA).ahoraTu);
    const c = rng.elegir(bien), malas = rng.barajar(mal).slice(0, 3), Ey = par(y).E, e = m => r2(Ey - par(m).E);
    const txt = m => (sub === 'guarda' ? `De ${nom(m)}` : Art(m));
    const orden = malas.slice().sort((a, b) => Math.abs(e(a)) - Math.abs(e(b)));
    const ids = sub === 'guarda' ? ['QM-CERCANO', 'QM-CUALQUIER-METAL', 'QM-ESCALA-REVES'] : ['QM-CERCANO', 'QM-CUALQUIER-METAL', 'QM-ESCALA-REVES'];
    const correcta = txt(c);
    const todos = rng.barajar([c, ...malas]);
    return { correcta, clave: correcta, _datos: { sub, ion: y, correcta: c, malas },
      enunciado: [sub === 'guarda' ? `Se quiere guardar una disolución de ${SAL[y]}, que tiene iones ${ion(y)}, sin que el recipiente se gaste.` : `Se quiere sacar el ${nom(y)} de una disolución de ${SAL[y]}, que tiene iones ${ion(y)}, metiendo en ella otro metal.`],
      pregunta: [sub === 'guarda' ? '¿De cuál de estos metales puede ser el recipiente?' : '¿Cuál de estos metales desplaza al ion de la disolución?'],
      datos: [datoE(y), ...todos.map(datoE), D3.e],
      errores: orden.map((m, i) => err(ids[i], txt(m), sub === 'guarda'
        ? `Bien que comparas el metal con el par ${parT(y)}. Pero ${art(m)} tiene menor potencial que ese par: se oxida con E° = ${fV(e(m))}, y el recipiente se gasta.`
        : `Bien que comparas el metal con el par ${parT(y)}. Pero ${art(m)} tiene mayor potencial que ese par: la reacción tendría E° = ${fV(e(m))}, negativo, y no ocurre.`)),
      solucion: [[sub === 'guarda' ? `El recipiente no debe oxidarse: su par necesita mayor potencial que el ${parT(y)}. Solo ${art(c)} lo cumple.` : `Para desplazar al ${ion(y)}, el metal tiene que oxidarse: su par necesita menor potencial que el ${parT(y)}. Solo ${art(c)} lo cumple.`],
        [`${Art(c)} con ${ion(y)}: E° = ${sv(Ey)} − ${sv(par(c).E)} = `, v('f', fV(e(c)))]],
      pasos: [paso('pide', sub === 'guarda' ? `Piden un metal que no reaccione con el ion ${ion(y)}.` : `Piden un metal que le ceda electrones al ion ${ion(y)}.`),
        paso('datos', 'El potencial del par de la disolución y el de cada metal.', [datoE(y)]),
        paso('regla', 'Un metal reduce al ion de otro par solo si su propio par tiene menor potencial: así E° sale positivo.', ['E° = E°(se reduce) − E°(se oxida)']),
        paso('cuentas', sub === 'guarda' ? `Sirve el metal cuyo par tiene mayor potencial que ${fV(Ey)}: ${art(c)}.` : `Sirve el metal cuyo par tiene menor potencial que ${fV(Ey)}: ${art(c)}.`, [`E° = ${sv(Ey)} − ${sv(par(c).E)} = `, v('f', fV(e(c)))]),
        paso('sentido', sub === 'guarda' ? 'E° negativo: no hay reacción y el recipiente dura. Con cualquiera de los otros tres sale positivo.' : 'E° positivo: la reacción ocurre sola. Con cualquiera de los otros tres sale negativo.')],
      respuesta: [correcta] };
  }
  const TRIOS = { ahoraTu: [['Mg', 'Fe', 'Ag'], ['Zn', 'Pb', 'Cu'], ['Al', 'Ni', 'Ag'], ['Mg', 'Zn', 'Cu'], ['Fe', 'Sn', 'Ag'], ['Al', 'Fe', 'Cu'], ['Zn', 'Ni', 'Ag'], ['Mg', 'Sn', 'Cu']], resuelve: [['Al', 'Pb', 'Ag'], ['Mg', 'Ni', 'Cu']] };
  function mejorAgente(rng, banco = 'ahoraTu') {
    const trio = rng.elegir(TRIOS[banco] || TRIOS.ahoraTu), orden = trio.slice().sort((a, b) => par(a).E - par(b).E), lo = orden[0], hi = orden[2];
    const sub = rng.elegir(['reductor', 'oxidante']), E = r2(par(hi).E - par(lo).E), S = r2(par(hi).E + par(lo).E);
    const txt = (s, e) => `${s}; ${fV(e)}`, mostrados = rng.barajar(trio);
    const cs = sub === 'reductor' ? par(lo).red : par(hi).ox, correcta = txt(cs, E);
    const errores = sub === 'reductor' ? [
      err('QM-AGENTE-REVES', txt(par(hi).red, E), `Bien el E°, ${fV(E)}. Pero el reductor más fuerte es el que más fácil se oxida: el metal del par de menor potencial, no ${art(hi)}.`),
      err('QM-AGENTE-FORMA', txt(par(lo).ox, E), `Bien el par, el de menor potencial. Pero el ion ${par(lo).ox} ya perdió sus electrones y no puede ceder más: el reductor es el metal, ${par(lo).red}.`),
      err('fem-suma', txt(par(lo).red, S), `Bien el reductor, ${par(lo).red}. Pero E° es una resta: sumar los dos potenciales da ${fV(S)}.`),
      err('EC8', txt(par(hi).ox, -E), `Bien que eliges los dos pares de los extremos. Pero ${par(hi).ox} es el oxidante, y la resta al revés da ${fV(-E)}.`),
    ] : [
      err('QM-AGENTE-REVES', txt(par(lo).ox, E), `Bien el E°, ${fV(E)}. Pero el oxidante más fuerte es el que más fácil se reduce: el ion del par de mayor potencial, no el ${par(lo).ox}.`),
      err('QM-AGENTE-FORMA', txt(par(hi).red, E), `Bien el par, el de mayor potencial. Pero ${art(hi)} en forma de metal no puede ganar electrones: el oxidante es su ion, ${par(hi).ox}.`),
      err('fem-suma', txt(par(hi).ox, S), `Bien el oxidante, ${par(hi).ox}. Pero E° es una resta: sumar los dos potenciales da ${fV(S)}.`),
      err('EC8', txt(par(lo).red, -E), `Bien que eliges los dos pares de los extremos. Pero ${par(lo).red} es el reductor, y la resta al revés da ${fV(-E)}.`),
    ];
    return { correcta, clave: correcta, errores, _datos: { sub, trio, lo, hi },
      enunciado: [`Se comparan tres pares: ${mostrados.map(parT).join(', ').replace(/, ([^,]+)$/, ' y $1')}.`],
      pregunta: [sub === 'reductor' ? '¿Cuál es el agente reductor más fuerte, y qué E° da al reaccionar con el oxidante más fuerte?' : '¿Cuál es el agente oxidante más fuerte, y qué E° da al reaccionar con el reductor más fuerte?'],
      datos: [...mostrados.map(datoE), D3.ag, D3.e],
      solucion: [[`El oxidante más fuerte es el ion del par de mayor potencial, ${par(hi).ox}; el reductor más fuerte, el metal del par de menor potencial, ${par(lo).red}.`], [`E° = ${sv(par(hi).E)} − ${sv(par(lo).E)} = `, v('f', fV(E))]],
      pasos: [paso('pide', `Piden el agente ${sub} más fuerte de los tres pares y el E° de la reacción entre los dos agentes más fuertes.`),
        paso('datos', 'Los tres potenciales de reducción.', [mostrados.map(datoE).join('   ·   ')]),
        paso('regla', 'El par de mayor potencial se reduce con más facilidad: su ion es el mejor oxidante. El de menor potencial se oxida con más facilidad: su metal es el mejor reductor.'),
        paso('cuentas', `Oxidante más fuerte: ${par(hi).ox}. Reductor más fuerte: ${par(lo).red}.`, [`E° = ${sv(par(hi).E)} − ${sv(par(lo).E)} = `, v('f', fV(E))]),
        paso('sentido', 'Es el mayor E° que se puede armar con estos pares: los dos están en los extremos de la escala.')],
      respuesta: [`${cs}; `, v('f', fV(E))] };
  }

  // =====================================================================================================================
  // ---- Idea 4: la celda electrolítica ----
  const D4 = {
    ac: 'Cátodo: el electrodo donde ocurre la reducción. Ánodo: donde ocurre la oxidación',
    agua: 'Agua en el cátodo: se reduce a H₂ y OH⁻, con −0,83 V',
    aguaAn: 'Ánodo: 2 H₂O → O₂ + 4 H⁺ + 4 e⁻',
    cat: 'En el cátodo se reduce la especie de mayor potencial de reducción',
  };
  // Sales fundidas: catión que se reduce a metal y anión que se oxida a halógeno.
  const FUNDIDOS = {
    ahoraTu: [{ sal: 'KBr', cat: 'K', hal: 'Br₂', an: 'Br⁻' }, { sal: 'MgCl₂', cat: 'Mg', hal: 'Cl₂', an: 'Cl⁻' }, { sal: 'CaCl₂', cat: 'Ca', hal: 'Cl₂', an: 'Cl⁻' }, { sal: 'KCl', cat: 'K', hal: 'Cl₂', an: 'Cl⁻' },
      { sal: 'NaBr', cat: 'Na', hal: 'Br₂', an: 'Br⁻' }, { sal: 'CaBr₂', cat: 'Ca', hal: 'Br₂', an: 'Br⁻' }],
    resuelve: [{ sal: 'LiCl', cat: 'Li', hal: 'Cl₂', an: 'Cl⁻' }, { sal: 'PbBr₂', cat: 'Pb', hal: 'Br₂', an: 'Br⁻' }],
  };
  function productoFundido(rng, banco = 'ahoraTu') {
    const S = rng.elegir(FUNDIDOS[banco] || FUNDIDOS.ahoraTu), sub = rng.elegir(['catodo', 'anodo']), K = par(S.cat);
    const txt = (que, polo) => `${que}, en el polo ${polo}`;
    const cat = sub === 'catodo', propio = cat ? K.red : S.hal, otro = cat ? S.hal : K.red, polo = cat ? 'negativo' : 'positivo', polo2 = cat ? 'positivo' : 'negativo';
    const correcta = txt(propio, polo), nombreE = cat ? 'cátodo' : 'ánodo';
    return { correcta, clave: correcta, _datos: { sub, sal: S.sal, cat: K.red, hal: S.hal },
      enunciado: [`Se electroliza ${S.sal} fundido con electrodos de grafito.`], pregunta: [`¿Qué se obtiene en el ${nombreE} y a qué polo de la fuente está unido?`],
      datos: [`${S.sal} fundido: sin agua, solo tiene los iones ${K.ox} y ${S.an}`, D4.ac],
      errores: [
        err('EC3', txt(propio, polo2), `Bien el producto: en el ${nombreE} sale ${propio}. Pero en la electrólisis el cátodo va unido al polo negativo de la fuente y el ánodo al positivo, al revés que en una pila.`),
        err('QM-ELECTRODOS', txt(otro, polo), `Bien el polo del ${nombreE}. Pero en el cátodo se reduce el catión, ${K.ox}, y en el ánodo se oxida el anión, ${S.an}: en el ${nombreE} sale ${propio}.`),
        err('QM-CAT-AN', txt(otro, polo2), `Bien que el ${otro} sale en el polo ${polo2}. Pero ese es el ${cat ? 'ánodo' : 'cátodo'}: en el ${nombreE} ocurre la ${cat ? 'reducción' : 'oxidación'} y sale ${propio}.`),
        err('QM-AGUA-FUNDIDO', txt(cat ? 'H₂' : 'O₂', polo), `Bien el polo del ${nombreE}. Pero en una sal fundida no hay agua: no puede salir ${cat ? 'hidrógeno' : 'oxígeno'}. Solo están los iones ${K.ox} y ${S.an}.`),
      ],
      solucion: [[cat ? `En el cátodo ocurre la reducción: el catión ${K.ox} gana electrones y sale ${K.red}. La fuente le da electrones: es el polo negativo.` : `En el ánodo ocurre la oxidación: el anión ${S.an} pierde electrones y sale ${S.hal}. La fuente le quita electrones: es el polo positivo.`],
        [cat ? `Cátodo (−): ${semiRed(S.cat)}` : `Ánodo (+): 2 ${S.an} → ${S.hal} + 2 e⁻`]],
      pasos: [paso('pide', `Piden el producto del ${nombreE} y el polo de la fuente al que va unido.`),
        paso('datos', `La sal fundida no tiene agua: solo los iones ${K.ox} y ${S.an}.`),
        paso('regla', 'En toda celda, en el cátodo ocurre la reducción y en el ánodo la oxidación. En la electrólisis, el cátodo va al polo negativo de la fuente y el ánodo al positivo.'),
        paso('aplica', cat ? `Al cátodo van los cationes, ${K.ox}, y ahí ganan electrones.` : `Al ánodo van los aniones, ${S.an}, y ahí pierden electrones.`, [cat ? `Cátodo (−): ${semiRed(S.cat)}` : `Ánodo (+): 2 ${S.an} → ${S.hal} + 2 e⁻`]),
        paso('sentido', 'Los signos son los contrarios a los de una pila, pero los nombres no cambian: cátodo, reducción; ánodo, oxidación.')],
      respuesta: [correcta] };
  }
  // Disoluciones acuosas: el catión (con su par) y el anión. activo: su potencial es menor que el del agua (sale H₂).
  // oxida: el anión se oxida antes que el agua (halogenuro concentrado); si no, sale O₂. falso: el gas que un alumno
  // inventa si cree que el anión se descompone.
  const ACUOSAS = {
    ahoraTu: [{ sal: 'Na₂SO₄', cat: 'Na', an: 'SO₄²⁻', falso: 'SO₂' }, { sal: 'KNO₃', cat: 'K', an: 'NO₃⁻', falso: 'NO₂' }, { sal: 'CuSO₄', cat: 'Cu', an: 'SO₄²⁻', falso: 'SO₂' }, { sal: 'AgNO₃', cat: 'Ag', an: 'NO₃⁻', falso: 'NO₂' },
      { sal: 'CuCl₂', cat: 'Cu', an: 'Cl⁻', oxida: 'Cl₂', conc: true }, { sal: 'KBr', cat: 'K', an: 'Br⁻', oxida: 'Br₂', conc: true }, { sal: 'MgSO₄', cat: 'Mg', an: 'SO₄²⁻', falso: 'SO₂' }],
    resuelve: [{ sal: 'Ca(NO₃)₂', cat: 'Ca', an: 'NO₃⁻', falso: 'NO₂' }, { sal: 'Cu(NO₃)₂', cat: 'Cu', an: 'NO₃⁻', falso: 'NO₂' }, { sal: 'KCl', cat: 'K', an: 'Cl⁻', oxida: 'Cl₂', conc: true }],
  };
  const productosAcuosa = S => { const K = par(S.cat); return { cat: K.E < E_AGUA ? 'H₂' : K.red, an: S.oxida || 'O₂', activo: K.E < E_AGUA }; };
  function productoAcuosa(rng, banco = 'ahoraTu') {
    const S = rng.elegir(ACUOSAS[banco] || ACUOSAS.ahoraTu), K = par(S.cat), P = productosAcuosa(S);
    const txt = (c, a) => `${c} en el cátodo y ${a} en el ánodo`, correcta = txt(P.cat, P.an);
    const datos = [`La disolución tiene iones ${K.ox} y ${S.an}, además de agua`, datoE(S.cat), D4.agua, D4.cat,
      ...(S.oxida ? [`En una disolución concentrada, el ion ${S.an} se oxida antes que el agua y da ${S.oxida}`] : [`El ion ${S.an} no se oxida en agua`, D4.aguaAn])];
    return { correcta, clave: correcta, _datos: { sal: S.sal, cat: S.cat, an: S.an, oxida: S.oxida || null },
      enunciado: [`Se electroliza una disolución acuosa ${S.conc ? 'concentrada ' : ''}de ${S.sal} con electrodos de grafito.`], pregunta: ['¿Qué se obtiene en cada electrodo?'], datos,
      errores: [
        P.activo ? err('EC7', txt(K.red, P.an), `Bien el ánodo. Pero el ion ${K.ox} tiene ${fV(K.E)}, menos que el agua (−0,83 V): en el cátodo se reduce el agua y sale H₂, no ${nom(S.cat)}.`)
          : err('QM-AGUA-SIEMPRE', txt('H₂', P.an), `Bien el ánodo. Pero el ion ${K.ox} tiene ${fV(K.E)}, más que el agua (−0,83 V): se reduce él y se deposita ${nom(S.cat)}, no sale H₂.`),
        err('QM-ELECTRODOS', txt(P.an, P.cat), `Bien los dos productos. Pero están cambiados de electrodo: en el cátodo ocurre la reducción y ahí sale ${P.cat}; el ${P.an} sale en el ánodo.`),
        S.oxida ? err('QM-SOLO-AGUA', txt(P.cat, 'O₂'), `Bien el cátodo. Pero en una disolución concentrada el ion ${S.an} se oxida antes que el agua: en el ánodo sale ${S.oxida}, no O₂.`)
          : err('QM-ANION-OXIDA', txt(P.cat, S.falso), `Bien el cátodo. Pero el ion ${S.an} no se oxida en agua: en el ánodo se oxida el agua y sale O₂, no ${S.falso}.`),
        err(P.activo ? 'QM-COMO-FUNDIDO' : 'QM-AGUA-TODO', txt(P.activo ? K.red : 'H₂', S.oxida ? 'O₂' : S.falso), P.activo
          ? `Bien que los cationes van al cátodo y los aniones al ánodo. Pero con agua, en el cátodo se reduce el agua (−0,83 V contra ${fV(K.E)}) y sale H₂; en el ánodo sale ${P.an}.`
          : `Bien que el agua puede reaccionar. Pero en el cátodo gana el ${K.ox} (${fV(K.E)} contra −0,83 V) y se deposita ${nom(S.cat)}; en el ánodo sale ${P.an}.`),
      ],
      solucion: [[P.activo ? `Cátodo: ${fV(K.E)} es menor que −0,83 V, así que se reduce el agua y sale H₂.` : `Cátodo: ${fV(K.E)} es mayor que −0,83 V, así que se reduce el ${K.ox} y se deposita ${K.red}.`],
        [S.oxida ? `Ánodo: se oxida el ${S.an} y sale ${S.oxida}.` : `Ánodo: el ${S.an} no se oxida; lo hace el agua y sale O₂.`], [`Cátodo (−): ${P.cat}   ·   Ánodo (+): ${P.an}`]],
      pasos: [paso('pide', 'Piden el producto del cátodo y el del ánodo.'),
        paso('datos', `En la disolución hay iones ${K.ox} y ${S.an}, y además agua, que también puede reaccionar.`, [`${datoE(S.cat)}   ·   agua: −0,83 V`]),
        paso('regla', 'En el cátodo se reduce la especie de mayor potencial de reducción: el catión o el agua. En el ánodo se oxida el anión o el agua.'),
        paso('aplica', `${P.activo ? `${fV(K.E)} es menor que −0,83 V: en el cátodo se reduce el agua.` : `${fV(K.E)} es mayor que −0,83 V: en el cátodo se reduce el ${K.ox}.`} ${S.oxida ? `En el ánodo se oxida el ${S.an}.` : `El ${S.an} no se oxida: en el ánodo lo hace el agua.`}`, [`Cátodo (−): ${P.cat}   ·   Ánodo (+): ${P.an}`]),
        paso('sentido', P.activo ? `Por eso el ${nom(S.cat)} metálico no se obtiene de una disolución en agua: hace falta la sal fundida.` : `Por eso el ${nom(S.cat)} sí se puede depositar desde una disolución en agua.`)],
      respuesta: [correcta] };
  }
  function afirmElectro(rng, S) {
    const K = par(S.cat), t = () => rng.moneda(), A = [];
    { const vv = t(), q = rng.moneda() ? 'cátodo' : 'ánodo', polo = (q === 'cátodo') === vv ? 'negativo' : 'positivo';
      A.push({ clase: 'polo', v: vv, t: `El ${q} es el polo ${polo}.`, porque: `en la electrólisis, el ${q} va al polo ${q === 'cátodo' ? 'negativo' : 'positivo'}` }); }
    { const vv = t(), q = rng.moneda(), i = q ? K.ox : S.an, hacia = q === vv ? 'cátodo' : 'ánodo';
      A.push({ clase: 'migra', v: vv, t: `Los iones ${i} van hacia el ${hacia}.`, porque: `los iones ${i}, ${q ? 'cationes, van al cátodo' : 'aniones, van al ánodo'}` }); }
    { const vv = t(), q = rng.moneda(), prod = q ? nom(S.cat) : S.hal, donde = q === vv ? 'cátodo' : 'ánodo';
      A.push({ clase: 'producto', v: vv, t: `En el ${donde} se obtiene ${prod}.`, porque: `el ${prod} sale en el ${q ? 'cátodo' : 'ánodo'}` }); }
    { const vv = t(), q = rng.moneda() ? 'cátodo' : 'ánodo', proc = (q === 'cátodo') === vv ? 'reducción' : 'oxidación';
      A.push({ clase: 'proceso', v: vv, t: `En el ${q} ocurre la ${proc}.`, porque: `en el ${q} ocurre siempre la ${q === 'cátodo' ? 'reducción' : 'oxidación'}` }); }
    return A;
  }
  const MOD_ELECTRO = {
    polo: { id: 'EC3', por: s => `Bien lo que pasa en cada electrodo. Pero en la electrólisis el cátodo va al polo negativo de la fuente, al revés que en una pila: con los polos de la pila sale ${s}.` },
    migra: { id: 'QM-MIGRA-REVES', por: s => `Bien los polos. Pero los cationes, positivos, van al cátodo, y los aniones, al ánodo: con los iones al revés sale ${s}.` },
    producto: { id: 'QM-ELECTRODOS', por: s => `Bien los polos. Pero el metal sale en el cátodo, donde el catión gana electrones, y el halógeno, en el ánodo: al revés sale ${s}.` },
    proceso: { id: 'QM-CAT-AN', por: s => `Bien los productos. Pero en toda celda el cátodo es donde ocurre la reducción y el ánodo, la oxidación: al revés sale ${s}.` },
    todo: { id: 'QM-TODO-REVES', por: s => `Bien que cada afirmación depende de cuál es el cátodo. Pero el cátodo es donde ocurre la reducción: con los dos electrodos confundidos sale ${s}.` },
  };
  function afirmacionesElectrolisis(rng, banco = 'ahoraTu') {
    const S = rng.elegir(FUNDIDOS[banco] || FUNDIDOS.ahoraTu), K = par(S.cat);
    const q = secuencia(rng, afirmElectro(rng, S), MOD_ELECTRO);
    return { correcta: q.correcta, clave: q.correcta, errores: q.errores, _datos: { sal: S.sal, cat: S.cat, hal: S.hal, an: S.an, clases: q.tres.map(a => a.clase), textos: q.tres.map(a => a.t) },
      enunciado: [`Se electroliza ${S.sal} fundido. ${q.tres.map((a, k) => `${ROM[k]}. ${a.t}`).join(' ')}`], pregunta: ['¿Qué secuencia de V y F es correcta?'],
      datos: [`${S.sal} fundido: solo tiene los iones ${K.ox} y ${S.an}`, D4.ac, D1.ion],
      solucion: [...lineasVF(q.tres), [`Secuencia: ${q.correcta}`]],
      pasos: [paso('pide', 'Piden decir si cada afirmación es verdadera o falsa, en orden.'),
        paso('datos', `La sal fundida solo tiene los iones ${K.ox} y ${S.an}.`),
        paso('regla', 'En la electrólisis, el cátodo va al polo negativo: a él van los cationes y se reducen. El ánodo va al positivo: a él van los aniones y se oxidan.'),
        paso('aplica', lineasVF(q.tres).map(l => l[0]).join(' '), [`Secuencia: ${q.correcta}`]),
        paso('sentido', `En el cátodo sale ${nom(S.cat)} y en el ánodo, ${S.hal}: con eso se revisa cada afirmación.`)],
      respuesta: [q.correcta] };
  }

  // =====================================================================================================================
  // ---- Idea 5: Faraday ----
  const F = MC.F, VM = MC.VM, fF = fmt(F, 0);
  const g = x => `${fmt(x, 3)} g`, lit = x => `${fmt(x, 3)} L`, mol = x => `${fmt(x, 4)} mol`, cou = x => `${fmt(x, 0)} C`, seg = x => `${fmt(x, 0)} s`;
  const D5 = {
    q: 'Carga: Q = I · t, con t en segundos',
    f: `F = ${fF} C/mol: la carga de 1 mol de electrones`,
    ne: 'Moles de electrones: nₑ = Q / F',
    m: 'm = M · Q / (z · F), con z los moles de electrones por mol de producto',
    n: 'Moles: n = m / M',
    min: '1 min = 60 s',
    serie: 'En celdas en serie pasa la misma carga por todas',
    vm: `A 0 °C y 1 atm, 1 mol de cualquier gas ocupa ${fmt(VM, 1)} L`,
  };
  // Qué sal lleva cada metal que se deposita (acuosa, salvo el magnesio y el aluminio).
  const BANO = { Cu: 'una disolución de CuSO₄', Ag: 'una disolución de AgNO₃', Ni: 'una disolución de NiSO₄', Zn: 'una disolución de ZnSO₄', Mg: 'MgCl₂ fundido', Al: 'Al₂O₃ fundida' };
  // [I en A, moles de electrones]: el tiempo sale entero en segundos.
  const CARGAS = { ahoraTu: [[5, 0.1], [9.65, 0.1], [2, 0.04], [10, 0.2], [1.93, 0.02], [3.86, 0.04], [9.65, 0.2], [5, 0.2], [10, 0.4], [19.3, 0.4], [1.93, 0.04], [3.86, 0.2]],
    resuelve: [[9.65, 0.3], [5, 0.3], [19.3, 0.6], [2, 0.06]] };
  const METALES5 = { ahoraTu: ['Cu', 'Ag', 'Ni', 'Zn', 'Mg', 'Al'], resuelve: ['Cu', 'Ag', 'Zn', 'Al'] };
  function masaFaraday(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 60; k++) {
      const x = rng.elegir(METALES5[banco] || METALES5.ahoraTu), [I, ne] = rng.elegir(CARGAS[banco] || CARGAS.ahoraTu), s = red(ne * F / I);
      if (!esExacto(s, 0)) continue;
      const r = MC.faraday({ especie: x, I, s }), m = red(r.g), z = r.z, P = par(x);
      if (!esExacto(m) || (banco === 'ahoraTu' && x === 'Cu' && (Math.abs(m - 6.35) < 1e-9 || Math.abs(m - 3.175) < 1e-9))) continue;
      const correcta = g(m), e1 = z === 1 ? 'un electrón' : `${z} electrones`;
      return { correcta, clave: num(correcta), _datos: { metal: x, I, s, z, M: P.M },
        enunciado: ['Por ', BANO[x], ' pasa una corriente de ', `${fmt(I)} A`, ' durante ', `${seg(s)}.`], pregunta: [`¿Qué masa de ${nom(x)} se deposita en el cátodo?`],
        datos: [`Cátodo: ${semiRed(x)}`, `Masa molar del ${P.red}: ${fmt(P.M, 1)} g/mol`, D5.q, D5.f, D5.m],
        errores: [
          z > 1 ? errN('F-SIN-Z', red(r.errores.sinCarga), g, t => `Bien la carga, ${cou(r.Q)}, y los moles de electrones. Pero cada mol de ${nom(x)} pide ${z} mol de electrones: sin dividir entre ${z} salen ${t}.`)
            : errN('F-Z-DE-MAS', red(m / 2), g, t => `Bien la carga, ${cou(r.Q)}. Pero el ion ${P.ox} pide un solo electrón: dividir entre 2, como con el cobre, da ${t}.`),
          z > 1 ? errN('F-Z-MULT', red(r.errores.multiplicaCarga), g, t => `Bien la carga y la masa molar. Pero los moles de electrones se dividen entre ${z}: multiplicarlos por ${z} da ${t}.`)
            : errN('F-DOBLE', red(m * 2), g, t => `Bien la carga, ${cou(r.Q)}. Pero cada electrón deposita un solo átomo de plata: contar dos por electrón da ${t}.`),
          errN('F-MOLES', red(r.mol), g, t => `Bien hasta los moles de ${nom(x)}. Pero falta multiplicarlos por la masa molar, ${fmt(P.M, 1)} g/mol: ${t} es el número de moles con otra unidad.`),
          errN('F-MOL-E', red(r.molE), g, t => `Bien la carga entre F: ${fmt(r.molE, 4)} mol de electrones. Pero eso no es la masa: ${t} son los moles de electrones con otra unidad.`),
        ],
        solucion: [[`La carga es corriente por tiempo. Entre F da los moles de electrones, y cada mol de ${nom(x)} pide ${z === 1 ? '1 mol' : `${z} mol`} de electrones.`],
          [`Q = ${fmt(I)} · ${fmt(s, 0)} = `, v('h', cou(r.Q)), `   ·   m = ${fmt(P.M, 1)} · ${fmt(r.Q, 0)} / (${z} · ${fF}) = `, v('o', correcta)]],
        pasos: [paso('pide', `Piden la masa de ${nom(x)} que se deposita en el cátodo.`),
          paso('datos', `La corriente y el tiempo en segundos; M = ${fmt(P.M, 1)} g/mol, y cada ion ${P.ox} gana ${e1}: z = ${z}.`, [`I = ${fmt(I)} A   ·   t = ${seg(s)}`]),
          paso('regla', `La carga es corriente por tiempo. Cada ${fF} C es un mol de electrones, y cada mol de metal pide z moles de electrones.`, ['m = M · Q / (z · F)']),
          paso('cuentas', 'Primero la carga, después los moles de electrones y al final la masa.', [`Q = ${fmt(I)} · ${fmt(s, 0)} = `, v('h', cou(r.Q)), `;   nₑ = ${fmt(r.Q, 0)} / ${fF} = `, v('i', mol(r.molE)), `;   m = ${fmt(r.molE, 4)} / ${z} · ${fmt(P.M, 1)} = `, v('o', correcta)]),
          paso('sentido', 'Unos pocos amperios durante minutos depositan gramos, no kilos.')],
        respuesta: ['m = ', v('o', correcta)] };
    }
    return null;
  }
  // [I en A, moles de electrones, minutos]
  const TIEMPOS = { ahoraTu: [[9.65, 0.3, 50], [9.65, 0.6, 100], [9.65, 0.12, 20], [9.65, 0.06, 10], [1.93, 0.06, 50], [19.3, 0.6, 50], [19.3, 0.24, 20], [3.86, 0.12, 50], [9.65, 0.18, 30], [19.3, 0.36, 30]],
    resuelve: [[1.93, 0.024, 20], [3.86, 0.048, 20], [19.3, 1.2, 100]] };
  function tiempoFaraday(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 60; k++) {
      const x = rng.elegir(METALES5[banco] || METALES5.ahoraTu), [I, ne, tmin] = rng.elegir(TIEMPOS[banco] || TIEMPOS.ahoraTu), P = par(x), z = P.n, m = red(ne / z * P.M);
      if (!esExacto(m)) continue;
      const r = MC.tiempoFaraday({ especie: x, g: m, I }), t = red(r.min);
      if (Math.abs(t - tmin) > 1e-6) continue;
      const fmin = y => `${fmt(y, 2)} min`, correcta = fmin(t);
      return { correcta, clave: num(correcta), _datos: { metal: x, I, m, z, M: P.M },
        enunciado: ['Se quiere depositar ', v('o', g(m)), ` de ${nom(x)} a partir de `, BANO[x], ', con una corriente de ', `${fmt(I)} A.`], pregunta: ['¿Cuántos minutos debe pasar la corriente?'],
        datos: [`Cátodo: ${semiRed(x)}`, `Masa molar del ${P.red}: ${fmt(P.M, 1)} g/mol`, D5.n, D5.f, D5.q, D5.min],
        errores: [
          z > 1 ? errN('F-SIN-Z', red(t / z), fmin, tt => `Bien los moles de ${nom(x)}, ${fmt(r.mol, 4)} mol. Pero cada mol pide ${z} mol de electrones: sin multiplicar por ${z} salen ${tt}.`)
            : errN('F-Z-DE-MAS', red(t / 2), fmin, tt => `Bien los moles de plata, ${fmt(r.mol, 4)} mol. Pero cada ion Ag⁺ pide un solo electrón: dividir la carga entre 2 da ${tt}.`),
          z > 1 ? errN('F-Z-DOS-VECES', red(t * z), fmin, tt => `Bien que cada mol de ${nom(x)} pide ${z} mol de electrones. Pero se multiplica una sola vez: hacerlo dos veces da ${tt}.`)
            : errN('F-DOBLE', red(t * 2), fmin, tt => `Bien los moles de plata. Pero cada mol pide un solo mol de electrones, no dos: con el doble de carga salen ${tt}.`),
          errN('U6-s-como-min', red(r.s), fmin, tt => `Bien toda la cuenta: la carga entre la corriente da ${fmt(r.s, 0)}. Pero esos son segundos: escritos como minutos salen ${tt}.`),
        ],
        solucion: [[`Los moles de ${nom(x)}, por ${z === 1 ? '1' : z}, dan los moles de electrones; por F, la carga. La carga entre la corriente da el tiempo en segundos.`],
          [`Q = ${fmt(r.molE, 4)} · ${fF} = `, v('h', cou(r.Q)), `   ·   t = ${fmt(r.Q, 0)} / ${fmt(I)} = ${fmt(r.s, 0)} s = ${correcta}`]],
        pasos: [paso('pide', 'Piden el tiempo, en minutos, para depositar esa masa.'),
          paso('datos', `La masa y la corriente; M = ${fmt(P.M, 1)} g/mol, y cada mol de ${nom(x)} pide ${z === 1 ? '1 mol' : `${z} mol`} de electrones: z = ${z}.`, ['m = ', v('o', g(m)), `   ·   I = ${fmt(I)} A`]),
          paso('regla', `Se va de la masa a los moles, de los moles a los electrones y de ahí a la carga: cada mol de electrones lleva ${fF} C. El tiempo es la carga entre la corriente.`, ['t = Q / I']),
          paso('cuentas', 'Moles de metal, moles de electrones, carga y tiempo.', [`n = ${fmt(m, 3)} / ${fmt(P.M, 1)} = ${mol(r.mol)};   nₑ = ${fmt(r.mol, 4)} · ${z} = `, v('i', mol(r.molE)), `;   Q = ${fmt(r.molE, 4)} · ${fF} = `, v('h', cou(r.Q)), `;   t = ${fmt(r.Q, 0)} / ${fmt(I)} = ${fmt(r.s, 0)} s`]),
          paso('sentido', `${fmt(r.s, 0)} s entre 60 son ${correcta}: un baño de taller dura de minutos a horas.`)],
        respuesta: [`t = ${correcta}`] };
    }
    return null;
  }
  // [metal conocido, metal pedido, moles de electrones]
  const SERIES = { ahoraTu: [['Ag', 'Zn', 0.1], ['Ag', 'Zn', 0.2], ['Ag', 'Ni', 0.2], ['Ni', 'Ag', 0.1], ['Ag', 'Cu', 0.2], ['Ag', 'Cu', 0.04], ['Cu', 'Ag', 0.4], ['Cu', 'Ni', 0.2], ['Zn', 'Cu', 0.4], ['Ag', 'Ni', 0.4]],
    resuelve: [['Zn', 'Ag', 0.3], ['Zn', 'Ag', 0.06], ['Ag', 'Cu', 0.6]] };
  function celdasSerie(rng, banco = 'ahoraTu') {
    const [a, b, ne] = rng.elegir(SERIES[banco] || SERIES.ahoraTu), A = par(a), B = par(b), r = MC.serie(ne * F, [a, b]);
    const m1 = red(r[0].g), m2 = red(r[1].g), n1 = red(r[0].mol), correcta = g(m2), zd = A.n !== B.n;
    return { correcta, clave: num(correcta), _datos: { a, b, m1, za: A.n, zb: B.n, Ma: A.M, Mb: B.M },
      enunciado: [`Dos celdas electrolíticas están conectadas en serie: una con ${BANO[a].replace('una disolución de ', '')} y otra con ${BANO[b].replace('una disolución de ', '')}. En la primera se depositan `, v('o', g(m1)), ` de ${nom(a)}.`],
      pregunta: [`¿Qué masa de ${nom(b)} se deposita en la segunda?`],
      datos: [`Cátodos: ${semiRed(a)}; ${semiRed(b)}`, `Masas molares: ${A.red}, ${fmt(A.M, 1)} g/mol; ${B.red}, ${fmt(B.M, 1)} g/mol`, D5.serie, D5.n],
      errores: [
        errN('EQ-12', m1, g, t => `Bien que por las dos celdas pasa la misma carga. Pero igual carga no es igual masa: cada metal tiene su masa molar y sus electrones por átomo. Repetir la masa da ${t}.`),
        zd ? errN('F-SERIE-SIN-Z', red(n1 * B.M), g, t => `Bien los moles de ${nom(a)}, ${fmt(n1, 4)} mol. Pero no se depositan los mismos moles de ${nom(b)}: cada uno pide otro número de electrones. Con los mismos moles salen ${t}.`) : null,
        zd ? errN('F-SERIE-Z-REVES', red(n1 * B.n / A.n * B.M), g, t => `Bien que cuentas los electrones de cada ion. Pero los moles de electrones se dividen entre los ${B.n} que pide el ${B.ox}: con la proporción al revés salen ${t}.`) : null,
        errN('F-SERIE-M-REVES', red(m1 * A.M / B.M * A.n / B.n), g, t => `Bien que los electrones son los mismos en las dos celdas. Pero la masa es moles por masa molar: usar las masas molares al revés da ${t}.`),
        zd ? errN('F-SERIE-Z-DOBLE', red(m2 * A.n / B.n), g, t => `Bien que cuentas los electrones que pide cada ion. Pero esa proporción se usa una sola vez: aplicarla dos veces da ${t}.`) : null,
        zd ? errN('F-SERIE-SIN-M', red(m1 * A.n / B.n), g, t => `Bien la proporción de electrones entre los dos iones. Pero falta cambiar de masa molar: sin hacerlo salen ${t}.`) : errN('F-SERIE-MITAD', red(m2 / 2), g, t => `Bien las masas molares. Pero los dos iones piden ${A.n} electrones: no hay que dividir otra vez; hacerlo da ${t}.`),
      ],
      solucion: [[`Con la ${nom(a) === 'plata' ? 'plata' : `masa de ${nom(a)}`} se hallan los moles de electrones, que son los mismos en la otra celda. Ahí, cada mol de ${nom(b)} pide ${B.n === 1 ? '1 mol' : `${B.n} mol`}.`],
        [`nₑ = ${fmt(m1, 3)} / ${fmt(A.M, 1)} · ${A.n} = `, v('i', mol(ne)), `   ·   m = ${fmt(ne, 4)} / ${B.n} · ${fmt(B.M, 1)} = `, v('o', correcta)]],
      pasos: [paso('pide', `Piden la masa de ${nom(b)} que se deposita en la segunda celda.`),
        paso('datos', 'La masa depositada en la primera celda, las dos semirreacciones y las dos masas molares.', [`${semiRed(a)}   ·   ${semiRed(b)}`]),
        paso('regla', 'En serie pasa la misma carga por las dos celdas: los moles de electrones son los mismos. Cada metal los reparte según los electrones que pide su ion.'),
        paso('cuentas', `Moles de electrones en la primera celda, y con ellos, la masa de ${nom(b)}.`, [`nₑ = ${fmt(m1, 3)} / ${fmt(A.M, 1)} · ${A.n} = `, v('i', mol(ne)), `;   m = ${fmt(ne, 4)} / ${B.n} · ${fmt(B.M, 1)} = `, v('o', correcta)]),
        paso('sentido', 'Las masas no salen iguales: cada metal tiene otra masa molar, y no todos piden los mismos electrones por átomo.')],
      respuesta: ['m = ', v('o', correcta)] };
  }
  // [I en A, segundos]
  const AGUAS = { ahoraTu: [[9.65, 1000], [9.65, 2000], [19.3, 2000], [5, 1930], [10, 1930], [10, 4825], [9.65, 5000], [19.3, 1000], [2, 4825]], resuelve: [[19.3, 5000], [5, 3860], [9.65, 4000]] };
  function gasesAgua(rng, banco = 'ahoraTu') {
    const [I, s] = rng.elegir(AGUAS[banco] || AGUAS.ahoraTu), sub = rng.elegir(['O₂', 'H₂', 'total']), r = MC.electrolizar('agua-acida', { I, s });
    const ne = red(r.molE), LH = red(r.catodo.L), LO = red(r.anodo.L), tot = red(LH + LO);
    const base = { _datos: { sub, I, s }, enunciado: ['Se electroliza agua acidulada con una corriente de ', `${fmt(I)} A`, ' durante ', `${seg(s)}.`],
      datos: ['Cátodo: 2 H⁺ + 2 e⁻ → H₂', 'Ánodo: 2 H₂O → O₂ + 4 H⁺ + 4 e⁻', D5.q, D5.f, D5.vm] };
    const pasosCom = [paso('datos', 'La corriente, el tiempo y las dos semirreacciones: el H₂ pide 2 electrones por molécula y el O₂, 4.', [`I = ${fmt(I)} A   ·   t = ${seg(s)}`]),
      paso('regla', `La carga, entre ${fF} C/mol, da los moles de electrones. Se dividen entre los electrones que pide cada molécula, y cada mol de gas ocupa ${fmt(VM, 1)} L.`)];
    if (sub === 'O₂') {
      const correcta = lit(LO);
      return Object.assign(base, { correcta, clave: num(correcta), pregunta: ['¿Qué volumen de O₂, a 0 °C y 1 atm, se recoge en el ánodo?'],
        errores: [errN('F-GASES-IGUALES', LH, lit, t => `Bien los moles de electrones, ${fmt(ne, 4)} mol. Pero cada O₂ pide 4 electrones, no 2 como el H₂: dividir entre 2 da ${t}.`),
          errN('F-SIN-Z', red(ne * VM), lit, t => `Bien la carga y los moles de electrones. Pero cada mol de O₂ pide 4 mol de electrones: sin dividir entre 4 salen ${t}.`),
          errN('F-DIATOMICO', red(LO / 2), lit, t => `Bien los 4 electrones por molécula de O₂. Pero ese 4 ya cuenta sus dos átomos: dividir otra vez entre 2 da ${t}.`),
          errN('F-VM-MASA', red(r.anodo.g), lit, t => `Bien los moles de O₂, ${fmt(r.anodo.mol, 4)} mol. Pero multiplicarlos por 32 da la masa en gramos: ${t} sería esa masa escrita como litros.`)],
        solucion: [[`La carga da los moles de electrones. En el ánodo, cada mol de O₂ pide 4 mol de electrones.`], [`nₑ = ${fmt(I)} · ${fmt(s, 0)} / ${fF} = `, v('i', mol(ne)), `   ·   V = ${fmt(ne, 4)} / 4 · ${fmt(VM, 1)} = ${correcta}`]],
        pasos: [paso('pide', 'Piden el volumen de oxígeno que sale en el ánodo.'), ...pasosCom,
          paso('cuentas', 'Moles de electrones, moles de O₂ y volumen.', [`nₑ = ${fmt(I)} · ${fmt(s, 0)} / ${fF} = `, v('i', mol(ne)), `;   n = ${fmt(ne, 4)} / 4 = `, v('n', mol(r.anodo.mol)), `;   V = ${fmt(r.anodo.mol, 4)} · ${fmt(VM, 1)} = ${correcta}`]),
          paso('sentido', `En el cátodo sale el doble de volumen de H₂, ${lit(LH)}: el agua tiene dos hidrógenos por cada oxígeno.`)],
        respuesta: [`V = ${correcta} de O₂`] });
    }
    if (sub === 'H₂') {
      const correcta = lit(LH);
      return Object.assign(base, { correcta, clave: num(correcta), pregunta: ['¿Qué volumen de H₂, a 0 °C y 1 atm, se recoge en el cátodo?'],
        errores: [errN('F-GASES-CRUZADOS', LO, lit, t => `Bien los moles de electrones, ${fmt(ne, 4)} mol. Pero cada H₂ pide 2 electrones; el que pide 4 es el O₂: dividir entre 4 da ${t}.`),
          errN('F-SIN-Z', red(ne * VM), lit, t => `Bien la carga y los moles de electrones. Pero cada mol de H₂ pide 2 mol de electrones: sin dividir entre 2 salen ${t}.`),
          errN('F-VM-MASA', red(r.catodo.g), lit, t => `Bien los moles de H₂, ${fmt(r.catodo.mol, 4)} mol. Pero multiplicarlos por 2 da la masa en gramos: ${t} sería esa masa escrita como litros.`),
          errN('F-GASES-SUMA', tot, lit, t => `Bien el H₂ del cátodo. Pero piden solo ese gas: ${t} es el volumen de H₂ y de O₂ juntos.`)],
        solucion: [[`La carga da los moles de electrones. En el cátodo, cada mol de H₂ pide 2 mol de electrones.`], [`nₑ = ${fmt(I)} · ${fmt(s, 0)} / ${fF} = `, v('i', mol(ne)), `   ·   V = ${fmt(ne, 4)} / 2 · ${fmt(VM, 1)} = ${correcta}`]],
        pasos: [paso('pide', 'Piden el volumen de hidrógeno que sale en el cátodo.'), ...pasosCom,
          paso('cuentas', 'Moles de electrones, moles de H₂ y volumen.', [`nₑ = ${fmt(I)} · ${fmt(s, 0)} / ${fF} = `, v('i', mol(ne)), `;   n = ${fmt(ne, 4)} / 2 = `, v('n', mol(r.catodo.mol)), `;   V = ${fmt(r.catodo.mol, 4)} · ${fmt(VM, 1)} = ${correcta}`]),
          paso('sentido', `En el ánodo sale la mitad de volumen de O₂, ${lit(LO)}: el agua tiene dos hidrógenos por cada oxígeno.`)],
        respuesta: [`V = ${correcta} de H₂`] });
    }
    const correcta = lit(tot);
    return Object.assign(base, { correcta, clave: num(correcta), pregunta: ['¿Qué volumen total de gases, a 0 °C y 1 atm, se recoge entre los dos electrodos?'],
      errores: [errN('F-GASES-IGUALES', red(2 * LH), lit, t => `Bien que sumas los dos gases. Pero el O₂ pide 4 electrones por molécula y sale la mitad que el H₂: contar los dos iguales da ${t}.`),
        errN('F-SOLO-UN-GAS', LH, lit, t => `Bien el hidrógeno del cátodo. Pero piden el total: ${t} es solo el H₂; falta el O₂ del ánodo.`),
        errN('F-SOLO-O2', LO, lit, t => `Bien el oxígeno del ánodo. Pero piden el total: ${t} es solo el O₂; falta el H₂ del cátodo.`),
        errN('F-SIN-Z', red(2 * ne * VM), lit, t => `Bien la carga y los dos gases. Pero cada mol de H₂ pide 2 mol de electrones y cada mol de O₂, 4: sin dividir salen ${t}.`)],
      solucion: [[`La misma carga pasa por los dos electrodos: el H₂ pide 2 electrones por molécula y el O₂, 4. Se suman los dos volúmenes.`],
        [`nₑ = `, v('i', mol(ne)), `   ·   V = (${fmt(ne, 4)} / 2 + ${fmt(ne, 4)} / 4) · ${fmt(VM, 1)} = ${correcta}`]],
      pasos: [paso('pide', 'Piden el volumen de los dos gases juntos: el H₂ del cátodo y el O₂ del ánodo.'), ...pasosCom,
        paso('cuentas', 'Moles de electrones, moles de cada gas y volumen total.', [`nₑ = ${fmt(I)} · ${fmt(s, 0)} / ${fF} = `, v('i', mol(ne)), `;   H₂: ${fmt(ne, 4)} / 2 = ${mol(r.catodo.mol)};   O₂: ${fmt(ne, 4)} / 4 = ${mol(r.anodo.mol)};   V = ${fmt(red(r.catodo.mol + r.anodo.mol), 4)} · ${fmt(VM, 1)} = ${correcta}`]),
        paso('sentido', `Dos partes son de H₂, ${lit(LH)}, y una de O₂, ${lit(LO)}: la proporción del agua.`)],
      respuesta: [`V = ${correcta}`] });
  }

  // =====================================================================================================================
  // ---- Idea 6: el diagrama de Pourbaix del zinc (iones a 1 mol/L, 25 °C) ----
  const KPS_ZN = 3e-17, PEND = 0.0592;
  const PB = { E0: MC.par('Zn').E, pH0: red(14 + Math.log10(KPS_ZN) / 2), pend: PEND, x: { min: 0, max: 14 }, y: { min: -1.4, max: 0.4 } };
  PB.linea = pH => (pH <= PB.pH0 ? PB.E0 : PB.E0 - PEND * (pH - PB.pH0));
  const ZONAS = { ion: { t: 'Zn²⁺', que: 'se disuelve como Zn²⁺', nombre: 'el ion Zn²⁺, disuelto' }, hidroxido: { t: 'Zn(OH)₂', que: 'se cubre de Zn(OH)₂ sólido', nombre: 'el Zn(OH)₂, sólido' }, metal: { t: 'Zn', que: 'queda como zinc metálico', nombre: 'el zinc metálico' } };
  const zona = (pH, E) => (E < PB.linea(pH) ? 'metal' : pH < PB.pH0 ? 'ion' : 'hidroxido');
  // Lejos de las fronteras: a 0,7 de pH de la vertical y a 0,12 V de las otras dos líneas.
  const claro = (pH, E) => Math.abs(pH - PB.pH0) > 0.7 && Math.abs(E - PB.linea(pH)) > 0.12 && E > PB.y.min + 0.08 && E < PB.y.max - 0.08;
  const PUNTOS = (() => { const l = []; for (let pH = 1; pH <= 13; pH++) for (let k = -13; k <= 3; k++) { const E = k / 10; if (claro(pH, E)) l.push([pH, E]); } return l; })();
  const fE = x => `${x < -1e-9 ? '−' : x > 1e-9 ? '+' : ''}${f2(x)} V`, fpH = x => fmt(x, 1);
  // El mapa como SVG (práctica): 320 × 218, con las tres zonas rotuladas. punto: [pH, E] o nada.
  function mapaSVG(punto) {
    const X0 = 50, X1 = 306, Y0 = 16, Y1 = 176, X = p => X0 + (X1 - X0) * p / 14, Y = e => Y0 + (Y1 - Y0) * (PB.y.max - e) / (PB.y.max - PB.y.min), q = n => Math.round(n * 10) / 10;
    let s = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    for (let p = 0; p <= 14; p += 2) s += `<path d="M${q(X(p))} ${Y1}v5" stroke="currentColor" stroke-width="1.2"/><text x="${q(X(p))}" y="${Y1 + 20}" text-anchor="middle" font-size="13" fill="currentColor">${p}</text>`;
    for (const e of [0.4, 0, -0.4, -0.8, -1.2]) s += `<path d="M${X0} ${q(Y(e))}h-5" stroke="currentColor" stroke-width="1.2"/><text x="${X0 - 8}" y="${q(Y(e) + 4.5)}" text-anchor="end" font-size="13" fill="currentColor">${fmt(e, 1)}</text>`;
    s += `<path d="M${X0} ${q(Y(PB.E0))}H${q(X(PB.pH0))}V${Y0}M${q(X(PB.pH0))} ${q(Y(PB.E0))}L${X1} ${q(Y(PB.linea(14)))}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<text x="${q(X(2.6))}" y="${q(Y(-0.15))}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">Zn²⁺</text><text x="${q(X(10.2))}" y="${q(Y(-0.15))}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">Zn(OH)₂</text>`;
    s += `<text x="${q(X(4.2))}" y="${q(Y(-1.15))}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">Zn</text>`;
    s += `<text x="${X1}" y="${Y1 + 38}" text-anchor="end" font-size="13" fill="currentColor">pH</text><text x="6" y="11" font-size="13" fill="currentColor">E (V)</text>`;
    if (punto) s += `<circle cx="${q(X(punto[0]))}" cy="${q(Y(punto[1]))}" r="5.5" fill="var(--c-f)" stroke="var(--card)" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 320 218" role="img" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  }
  const altMapa = punto => `Diagrama de Pourbaix del zinc, con el pH de 0 a 14 en el eje horizontal y el potencial de −1,4 a 0,4 V en el vertical. Arriba a la izquierda, Zn²⁺; arriba a la derecha, Zn(OH)₂; abajo, Zn. Una línea horizontal a −0,76 V llega hasta pH 5,7; de ahí sube una vertical y baja una inclinada hasta −1,25 V a pH 14.${punto ? ` Hay un punto marcado en pH ${fpH(punto[0])} y ${fE(punto[1])}.` : ''}`;
  const D6 = {
    mapa: 'Diagrama del zinc en agua a 25 °C, con sus iones a 1 mol/L',
    zona: 'Cada zona lleva el nombre de la especie estable a ese pH y a ese potencial',
    ph: n => `pH: el exponente de [H⁺] con el signo cambiado; si [H⁺] = 10⁻${sup(n)} mol/L, el pH es ${n}`,
    lineas: 'Línea vertical: cambio sin electrones. Horizontal: con electrones y sin H⁺ ni OH⁻. Inclinada: con los dos',
  };
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const descZona = z => (z === 'ion' ? 'queda arriba de la línea de −0,76 V y a la izquierda de la vertical: es zona del Zn²⁺' : z === 'hidroxido' ? 'queda a la derecha de la vertical y arriba de la inclinada: es zona del Zn(OH)₂' : 'queda debajo de las líneas: es zona del zinc metálico');
  function zonaEstable(rng, banco = 'ahoraTu') {
    const pide = rng.elegir(['metal', 'ion', 'hidroxido']);
    // «Así se resuelve» usa pH impares y «Ahora tú», pares: no comparten puntos.
    const pool = rng.barajar(PUNTOS.filter(([p]) => (banco === 'resuelve' ? p % 2 === 1 : p % 2 === 0)));
    const bien = pool.find(([p, e]) => zona(p, e) === pide), otras = ['metal', 'ion', 'hidroxido'].filter(z => z !== pide);
    const m1 = pool.find(([p, e]) => zona(p, e) === otras[0]), m2 = pool.find(([p, e]) => zona(p, e) === otras[1]), m3 = pool.find(pt => zona(pt[0], pt[1]) !== pide && pt !== m1 && pt !== m2 && pt[0] !== m1[0] && pt[0] !== m2[0] && pt[0] !== bien[0]);
    const txt = ([p, e]) => `pH ${fpH(p)} y ${fE(e)}`, correcta = txt(bien);
    // «Así se resuelve» no muestra alternativas: los cuatro puntos van en la pregunta, de menor a mayor pH (sin usar el azar).
    const listaPuntos = pts => { const t = pts.filter(Boolean).slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(txt); return `${t.slice(0, -1).join('; ')} o ${t[t.length - 1]}`; };
    const ids = { metal: 'QM-PB-METAL', ion: 'QM-PB-ION', hidroxido: 'QM-PB-HIDROXIDO' };
    return { correcta, clave: correcta, _datos: { pide, punto: bien, malos: [m1, m2, m3] }, figura: { svg: mapaSVG(), alt: altMapa() },
      enunciado: [banco === 'resuelve' ? 'Diagrama de Pourbaix del zinc.' : 'El diagrama de Pourbaix del zinc tiene tres zonas: Zn²⁺, Zn(OH)₂ y Zn.'], pregunta: [banco === 'resuelve' ? `¿Dónde es estable ${ZONAS[pide].nombre}: ${listaPuntos([bien, m1, m2, m3])}?` : `¿En cuál de estos puntos es estable ${ZONAS[pide].nombre}?`], datos: [D6.mapa, D6.zona],
      errores: [m1, m2, m3].filter(Boolean).map((m, i) => err(i === 2 ? 'QM-PB-ZONA' : ids[zona(m[0], m[1])], txt(m), `Bien que ubicas el punto con sus dos datos. Pero a pH ${fpH(m[0])} y ${fE(m[1])} el punto ${descZona(zona(m[0], m[1]))}.`)),
      solucion: [[`El punto de pH ${fpH(bien[0])} y ${fE(bien[1])} ${descZona(pide)}.`], [`pH ${fpH(bien[0])}; E = `, v('f', fE(bien[1])), ` → ${ZONAS[pide].t}`]],
      pasos: [paso('pide', `Piden el punto que cae en la zona donde es estable ${ZONAS[pide].nombre}.`),
        paso('datos', 'El diagrama, con sus tres zonas y sus tres líneas, y cuatro puntos para probar.'),
        paso('regla', 'Cada punto del mapa es un pH y un potencial. La zona donde cae dice qué especie del zinc es estable ahí.'),
        paso('aplica', `El punto de pH ${fpH(bien[0])} y ${fE(bien[1])} ${descZona(pide)}.`, [`pH ${fpH(bien[0])}; E = `, v('f', fE(bien[1])), ` → ${ZONAS[pide].t}`]),
        paso('sentido', pide === 'metal' ? 'El metal solo es estable abajo, a potenciales muy negativos: en el agua de todos los días, el zinc tiende a cambiar.' : pide === 'ion' ? 'En agua ácida el zinc se disuelve: por eso la lluvia ácida gasta la calamina.' : 'En agua neutra o básica el zinc se cubre de una capa sólida, que lo protege.')],
      respuesta: [correcta] };
  }
  // Fronteras de otros metales, con su semirreacción: h, horizontal; v, vertical; i, inclinada.
  const FRONTERAS = {
    ahoraTu: [['Fe³⁺ + e⁻ → Fe²⁺', 'Fe³⁺', 'Fe²⁺', 'h'], ['Fe³⁺ + 3 OH⁻ → Fe(OH)₃', 'Fe³⁺', 'Fe(OH)₃', 'v'], ['Fe(OH)₃ + 3 H⁺ + e⁻ → Fe²⁺ + 3 H₂O', 'Fe(OH)₃', 'Fe²⁺', 'i'], ['Cu²⁺ + 2 e⁻ → Cu', 'Cu²⁺', 'Cu', 'h'],
      ['Cu²⁺ + 2 OH⁻ → Cu(OH)₂', 'Cu²⁺', 'Cu(OH)₂', 'v'], ['Al³⁺ + 3 e⁻ → Al', 'Al³⁺', 'Al', 'h'], ['Al³⁺ + 3 OH⁻ → Al(OH)₃', 'Al³⁺', 'Al(OH)₃', 'v'], ['Ni(OH)₂ + 2 H⁺ + 2 e⁻ → Ni + 2 H₂O', 'Ni(OH)₂', 'Ni', 'i'],
      ['Mg²⁺ + 2 OH⁻ → Mg(OH)₂', 'Mg²⁺', 'Mg(OH)₂', 'v'], ['Fe(OH)₂ + 2 H⁺ + 2 e⁻ → Fe + 2 H₂O', 'Fe(OH)₂', 'Fe', 'i'], ['Ni²⁺ + 2 e⁻ → Ni', 'Ni²⁺', 'Ni', 'h']],
    resuelve: [['Pb²⁺ + 2 e⁻ → Pb', 'Pb²⁺', 'Pb', 'h'], ['Fe²⁺ + 2 OH⁻ → Fe(OH)₂', 'Fe²⁺', 'Fe(OH)₂', 'v'], ['Cu(OH)₂ + 2 H⁺ + 2 e⁻ → Cu + 2 H₂O', 'Cu(OH)₂', 'Cu', 'i']],
  };
  const FORMA = { h: 'Horizontal', v: 'Vertical', i: 'Inclinada' }, DEP = { h: 'depende solo del potencial', v: 'depende solo del pH', i: 'depende del pH y del potencial' };
  function lineaTipo(rng, banco = 'ahoraTu') {
    const [ec, A, B, k] = rng.elegir(FRONTERAS[banco] || FRONTERAS.ahoraTu), txt = (f, d) => `${FORMA[f]}: ${DEP[d]}`, correcta = txt(k, k);
    const hay = { h: 'hay electrones y no hay H⁺ ni OH⁻: el cambio depende solo del potencial y la línea es horizontal', v: 'no hay electrones y sí OH⁻: el cambio depende solo del pH y la línea es vertical', i: 'hay electrones y también H⁺: el cambio depende de los dos y la línea es inclinada' }[k];
    const otras = ['h', 'v', 'i'].filter(x => x !== k), cruz = k === 'h' ? 'v' : k === 'v' ? 'h' : null;
    return { correcta, clave: correcta, _datos: { ec, forma: k },
      enunciado: [`Una línea de un diagrama de Pourbaix separa el ${A} del ${B}. El cambio es ${ec}.`], pregunta: ['¿Cómo es la línea y de qué depende el cambio?'],
      datos: ['Eje horizontal: el pH. Eje vertical: el potencial E', 'Un cambio con electrones depende del potencial; uno con H⁺ o con OH⁻ depende del pH'],
      errores: [
        cruz ? err('QM-PB-EJES', txt(cruz, k), `Bien de qué depende: ${DEP[k].replace('depende ', '')}. Pero ${k === 'h' ? 'el potencial va en el eje vertical: un potencial fijo es una línea horizontal' : 'el pH va en el eje horizontal: un pH fijo es una línea vertical'}.`) : err('QM-PB-EJES', txt('i', 'h'), 'Bien la forma: inclinada. Pero no depende solo del potencial: en la semirreacción también hay H⁺, y por eso cambia con el pH.'),
        err(otras[0] === 'h' ? 'QM-PB-SOLO-E' : 'QM-PB-SOLO-PH', txt(otras[0], otras[0]), `Bien que miras qué hay en la semirreacción. Pero en esta ${hay}.`),
        err(otras[1] === 'i' ? 'QM-PB-LOS-DOS' : 'QM-PB-SOLO-PH', txt(otras[1], otras[1]), `Bien que relacionas la forma de la línea con lo que cambia. Pero en esta semirreacción ${hay}.`),
        cruz ? err('QM-PB-EJES-2', txt(k, cruz), `Bien la forma de la línea. Pero una línea ${FORMA[k].toLowerCase()} quiere decir que el cambio ${DEP[k]}, no ${DEP[cruz].replace('depende ', '')}.`) : err('QM-PB-EJES-2', txt('i', 'v'), 'Bien la forma: inclinada. Pero no depende solo del pH: en la semirreacción también hay electrones, y por eso cambia con el potencial.'),
      ],
      solucion: [[`En la semirreacción ${hay}.`], [`${ec}   ·   línea ${FORMA[k].toLowerCase()}`]],
      pasos: [paso('pide', 'Piden la forma de la línea que separa las dos zonas y de qué depende ese cambio.'),
        paso('datos', 'La semirreacción que lleva de una especie a la otra.', [ec]),
        paso('regla', 'Si el cambio tiene electrones, depende del potencial. Si tiene H⁺ u OH⁻, depende del pH. Solo pH: vertical. Solo potencial: horizontal. Los dos: inclinada.'),
        paso('aplica', `En esta semirreacción ${hay}. La línea es ${FORMA[k].toLowerCase()}.`, [ec]),
        paso('sentido', k === 'v' ? 'El metal tiene el mismo estado de oxidación a los dos lados: no es una redox.' : k === 'h' ? 'Es una redox que no gasta ni produce H⁺: da igual que el agua sea ácida o básica.' : 'Al subir el pH hay menos H⁺, y el potencial al que ocurre el cambio baja: por eso la línea se inclina.')],
      respuesta: [correcta] };
  }
  function phDesdeH(rng, banco = 'ahoraTu') {
    for (let k = 0; k < 80; k++) {
      const n = rng.elegir(banco === 'resuelve' ? [3, 9, 11] : [1, 2, 4, 8, 10, 12, 13]), E = rng.elegir([-1.2, -1.1, -1, -0.5, -0.3, -0.1, 0.1, 0.2]), n2 = 14 - n;
      if (!claro(n, E) || !claro(n2, E)) continue;
      const z = zona(n, E), z2 = zona(n2, E), txt = (p, zz) => `pH ${p}; ${ZONAS[zz].que}`, correcta = txt(n, z);
      const otras = ['ion', 'hidroxido', 'metal'].filter(x => x !== z), arriba = z === 'metal' ? (n < PB.pH0 ? 'ion' : 'hidroxido') : 'metal', lado = otras.find(x => x !== arriba);
      const ej = n === 5 ? 6 : 5;
      return { correcta, clave: correcta, _datos: { n, E, zona: z }, figura: { svg: mapaSVG(), alt: altMapa() },
        enunciado: [`Una lámina de zinc está en agua con [H⁺] = 10⁻${sup(n)} mol/L, a `, v('f', fE(E)), '.'], pregunta: ['Según el diagrama del zinc, ¿cuál es el pH y qué le pasa a la lámina?'],
        datos: [D6.mapa, D6.ph(ej), 'Zn²⁺ es un ion disuelto; Zn(OH)₂ es un sólido que queda sobre el metal'],
        errores: [
          err('QM-PH-POH', txt(n2, z2), `Bien que el pH sale del exponente. Pero es ese exponente con el signo cambiado, ${n}; ${n2} sale de restarlo de 14, y es otra cosa.`),
          err('QM-PB-ARRIBA', txt(n, arriba), `Bien el pH, ${n}. Pero a ${fE(E)} el punto ${descZona(z)}.`),
          err('QM-PB-LADO', txt(n, lado), `Bien el pH, ${n}. Pero a ese pH y a ${fE(E)} el punto ${descZona(z)}.`),
          z2 !== z ? null : err('QM-PH-POH-2', txt(n2, arriba), `Bien que usas el exponente. Pero el pH es ${n}, no ${n2}, y a ${fE(E)} el punto ${descZona(z)}.`),
        ],
        solucion: [[`El pH es el exponente con el signo cambiado: ${n}. El punto ${descZona(z)}.`], [`[H⁺] = 10⁻${sup(n)} mol/L → pH ${n};   E = `, v('f', fE(E)), ` → ${ZONAS[z].t}`]],
        pasos: [paso('pide', 'Piden el pH de esa agua y lo que le pasa al zinc, leyendo el diagrama.'),
          paso('datos', 'La concentración de H⁺, el potencial y el diagrama del zinc.', [`[H⁺] = 10⁻${sup(n)} mol/L   ·   E = `, v('f', fE(E))]),
          paso('regla', 'El pH es el exponente de [H⁺] con el signo cambiado. Con el pH y el potencial se ubica el punto, y su zona dice qué especie es estable.'),
          paso('aplica', `El pH es ${n}. El punto de pH ${n} y ${fE(E)} ${descZona(z)}.`, [`pH ${n};   E = `, v('f', fE(E)), ` → ${ZONAS[z].t}`]),
          paso('sentido', z === 'ion' ? 'El zinc pasa al agua como ion: la lámina se gasta.' : z === 'hidroxido' ? 'El sólido queda pegado a la lámina y frena el ataque.' : 'A un potencial tan bajo, el zinc no pierde electrones: la lámina queda intacta.')],
        respuesta: [correcta] };
    }
    return null;
  }

  // =====================================================================================================================
  const CONSTRUIR = {
    'partes-pila': partesPila, 'notacion-celda': notacionCelda, 'afirmaciones-pila': afirmacionesPila,
    'fem-pila': femPila, 'potencial-faltante': potencialFaltante, 'fem-notacion': femNotacion,
    'ocurre-sola': ocurreSola, recipiente, 'mejor-agente': mejorAgente,
    'producto-fundido': productoFundido, 'producto-acuosa': productoAcuosa, 'afirmaciones-electrolisis': afirmacionesElectrolisis,
    'masa-faraday': masaFaraday, 'tiempo-faraday': tiempoFaraday, 'celdas-serie': celdasSerie, 'gases-agua': gasesAgua,
    'zona-estable': zonaEstable, 'linea-tipo': lineaTipo, 'ph-desde-h': phDesdeH,
  };
  const TIPOS_POR_IDEA = {
    'pila-galvanica': ['partes-pila', 'notacion-celda', 'afirmaciones-pila'],
    'potencial-fem': ['fem-pila', 'potencial-faltante', 'fem-notacion'],
    espontaneidad: ['ocurre-sola', 'recipiente', 'mejor-agente'],
    'celda-electrolitica': ['producto-fundido', 'producto-acuosa', 'afirmaciones-electrolisis'],
    'electrolisis-faraday': ['masa-faraday', 'tiempo-faraday', 'celdas-serie', 'gases-agua'],
    pourbaix: ['zona-estable', 'linea-tipo', 'ph-desde-h'],
  };
  const NIVEL = { 'partes-pila': 1, 'notacion-celda': 2, 'afirmaciones-pila': 3, 'fem-pila': 1, 'potencial-faltante': 2, 'fem-notacion': 3, 'ocurre-sola': 1, recipiente: 2, 'mejor-agente': 3,
    'producto-fundido': 1, 'producto-acuosa': 2, 'afirmaciones-electrolisis': 3, 'masa-faraday': 1, 'tiempo-faraday': 2, 'celdas-serie': 3, 'gases-agua': 3, 'zona-estable': 1, 'linea-tipo': 2, 'ph-desde-h': 3 };
  const IDEA_DE = {};
  for (const [idea, tipos] of Object.entries(TIPOS_POR_IDEA)) for (const t of tipos) IDEA_DE[t] = idea;
  // Un caso completo de un tipo: con al menos tres errores que pasan el filtro (si no, se vuelve a tirar).
  function construir(tipo, rng, banco = 'ahoraTu') {
    for (let k = 0; k < 200; k++) {
      const o = CONSTRUIR[tipo](rng, banco);
      if (!o) continue;
      const pool = pozo(rng, o), sub = pool.length >= 3 ? elegirSinFuga(o.correcta, pool) : null;
      if (sub) { o.errores = sub; return o; }
    }
    throw new Error(`${ID}: no se pudo construir ${tipo}`);
  }
  return { ID, UNIDAD, VARS, crear, fmt, num, fV, fFem, sv, f2, r2, red, par, nom, art, del, ion, parT, datoE, semiRed, E_AGUA, EXTRA, pozo, elegirSinFuga, CONSTRUIR, construir, TIPOS_POR_IDEA, NIVEL, IDEA_DE,
    PILAS, FUNDIDOS, ACUOSAS, productosAcuosa, PB, ZONAS, zona, PUNTOS, mapaSVG, altMapa, D1, D2, D3, D4, D5, D6, F, VM, KPS_ZN };
});
