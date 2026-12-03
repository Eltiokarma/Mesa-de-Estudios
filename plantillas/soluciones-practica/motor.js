/*
 * Motor de la práctica «Soluciones y coloides» (soluciones-practica): los constructores de cada tipo de problema, con su
 * correcta, el valor de cada error y los pasos resueltos. Lo usan el generador (generador.js, que arma las alternativas) y
 * la teoría de la unidad (contenido/teoria/quimica/soluciones.js: «Así se resuelve» y «Ahora tú»), así los dos hacen las
 * mismas cuentas (regla 1). Sin DOM: solo el motor de la escena (plantillas/soluciones/motor.js: masaMolar y la tabla de
 * solubilidad). Funciona en el navegador (window.MotorSolucionesPractica) y en Node (require).
 *
 * crear(semilla) es el mismo azar con semilla de nucleo/azar.js (FNV-1a y mulberry32): la teoría no carga nucleo/azar.js.
 * construir(tipo, rng, banco) → { correcta, clave, errores (de 3 a 4, sin repetir ni fuga), enunciado, pregunta, datos,
 *   solucion, pasos, _datos }. banco 'ahoraTu' (el de la práctica y de «Ahora tú») o 'resuelve' (otras listas, para que
 *   «Así se resuelve» no repita un caso de «Ahora tú»).
 *
 * Tipos por idea (nivel 1 un paso, 2 dos pasos, 3 de examen):
 *   sistemas-dispersos       clasificar (1) · masa-solucion (2) · propiedades (3)
 *   curva-solubilidad        sobra (1) · otra-agua (2) · enfriar (3)
 *   porcentajes              pct-masa (1) · pct-mv (2) · ppm (3)
 *   concentracion            molaridad (1) · molalidad (2) · pct-densidad (3)
 *   diluir-y-retirar         diluir (1) · mezclar (2) · agua-para (3)
 *   estequiometria-solucion  normalidad (1) · neutralizar (2) · masa-solido (3)
 * Colores (los de la unidad): concentración naranja (o), moles violeta (f), volumen turquesa (i), temperatura carmín (h);
 * masas, masas molares, solubilidad y densidad en tinta. Letras: C molaridad, M masa molar (como en todo el curso), b molalidad, N normalidad,
 * m_sto, m_ste, m_sol, V_sol (subíndices con «_», que la app muestra abajo).
 * Errores: SO1 a SO16 (docs/investigacion/gases-soluciones-ideas-erroneas.md), NUEV (Landau, Ricchi y Torres 2014, en
 * docs/investigacion/etapa13/quimica.soluciones.md), QU1 y QU2 (docs/investigacion/unidades-ideas-erroneas.md: mg, g, kg;
 * mL, L, m³); los QM- son hipótesis. Cada explicación empieza por lo que el alumno pensó bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../soluciones/motor.js') : root.MotorSolucion);
  if (nodo) module.exports = api;
  else root.MotorSolucionesPractica = api;
})(typeof self !== 'undefined' ? self : this, function (MS) {
  'use strict';
  const ID = 'soluciones-practica', UNIDAD = 'quimica.soluciones';
  const VARS = { o: { nombre: 'concentración', color: 'o' }, f: { nombre: 'moles', color: 'f' }, i: { nombre: 'volumen', color: 'i' }, h: { nombre: 'temperatura', color: 'h' } };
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
  const decS = x => (x === 0 ? 0 : Math.max(0, Math.min(5, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12))));
  const fmtS = x => fmt(x, decS(x));
  const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  const leido = t => num(t);
  // «=» si el número escrito es el exacto; «≈» si está redondeado (igualdad-falsa).
  const ig = (exacto, texto) => (Math.abs(exacto - leido(texto)) < 1e-9 * Math.max(1, Math.abs(exacto)) ? ' = ' : ' ≈ ');
  const formula = f => String(f).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[+d]);
  const Mbar = f => MS.masaMolar(f);
  const cap = t => t[0].toUpperCase() + t.slice(1);
  // El soluto con su artículo («la sal», «el azúcar»), para que la concordancia salga bien en cada caso.
  const ART = { sal: 'la sal', 'azúcar': 'el azúcar', urea: 'la urea', glucosa: 'la glucosa', bicarbonato: 'el bicarbonato' };
  const el = x => ART[x] || `el ${x}`;

  // ---- Armado: la correcta y de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { SO1: 'documentado', SO3: 'parcial', SO7: 'documentado', SO8: 'parcial', SO9: 'documentado', SO10: 'documentado', SO11: 'documentado',
    SO13: 'documentado', SO14: 'documentado', SO15: 'documentado', SO16: 'documentado', NUEV: 'documentado' };
  const fuenteDe = id => (/^QU/.test(id) ? 'docs/investigacion/unidades-ideas-erroneas.md' : id === 'NUEV' ? 'docs/investigacion/etapa13/quimica.soluciones.md' : 'docs/investigacion/gases-soluciones-ideas-erroneas.md');
  const err = (id, texto, explicacion, clave) => (texto ? { id, clave: clave === undefined ? texto : clave, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error numérico: el texto lleva su unidad; la explicación recibe el texto del valor para darlo exacto.
  const errN = (id, x, unidad, explicacion) => (Number.isFinite(x) && x > 0 ? err(id, `${fmtS(x)} ${unidad}`, explicacion(`${fmtS(x)} ${unidad}`), num(fmtS(x))) : null);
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
  // 1/20 a 20 veces ella; las trampas de unidades (QU1, QU2) llegan a 1000 veces (decisión de Gerson, 12 nov).
  function pozo(rng, o) {
    const vistos = new Set([o.correcta]), pool = [];
    const c = typeof o.clave === 'number' ? o.clave : NaN;
    const enEscala = e => {
      if (!(typeof e.clave === 'number') || !Number.isFinite(c) || e.clave === 0) return true;
      const r = e.clave / c, t = /^QU/.test(e.id) ? 1000 * (1 + 1e-9) : 20;
      return r <= t && r >= 1 / t && Math.abs(e.clave - c) > 0.02 * c;
    };
    for (const e of rng.barajar(o.errores.filter(Boolean))) if (e.texto && !/NaN|Infinity|undefined/.test(e.texto) && !vistos.has(e.texto) && enEscala(e)) { vistos.add(e.texto); pool.push(e); }
    return pool;
  }
  const paso = (tipo, texto, ecuacion) => (ecuacion ? { tipo, texto, ecuacion } : { tipo, texto });

  // =====================================================================================================================
  // ---- Idea 1: solución, coloide o suspensión ----
  const D1 = {
    tam: 'Solución: lo disperso mide menos de 1 nm. Coloide: de 1 a 1000 nm. Suspensión: más de 1000 nm',
    um: '1 µm (micrómetro) = 1000 nm',
    prop: 'Solución: transparente, pasa el filtro y no se separa. Coloide: desvía un haz de luz, pasa el filtro y no se separa',
    prop2: 'Suspensión: en reposo se separa, y el papel de filtro la retiene',
    masa: 'Masa de la solución, soluto más solvente: m_sol = m_sto + m_ste',
  };
  const NOMS = { solucion: 'Solución', coloide: 'Coloide', suspension: 'Suspensión' };
  const CLASIF = {
    ahoraTu: [['el agua de mar', 0.3, 'solucion'], ['un vaso de té con azúcar', 0.8, 'solucion'], ['la leche', 200, 'coloide'], ['una gelatina tibia', 20, 'coloide'],
      ['el agua de un río después de la lluvia', 8000, 'suspension'], ['un jarabe para la tos que dice «agítese antes de usar»', 5000, 'suspension'],
      ['la niebla de una mañana en Lima', 500, 'coloide'], ['el agua con sal de una olla', 0.5, 'solucion'], ['una pintura de pared', 400, 'coloide'],
      ['el agua de un pozo con arena fina recién agitada', 20000, 'suspension']],
    resuelve: [['un frasco de vinagre', 0.4, 'solucion'], ['la mayonesa', 600, 'coloide'], ['el agua con maicena recién batida', 15000, 'suspension'],
      ['el agua con gas de una botella', 0.3, 'solucion'], ['la tinta china', 50, 'coloide']],
  };
  const sistemaDe = nm => (nm < 1 ? 'solucion' : nm <= 1000 ? 'coloide' : 'suspension');
  const tamTxt = nm => (nm > 1000 ? `${fmt(nm / 1000, 1)} µm` : `${fmt(nm, 1)} nm`);
  function clasificar(rng, banco = 'ahoraTu') {
    const [que, nm, k] = rng.elegir(CLASIF[banco] || CLASIF.ahoraTu), t = tamTxt(nm), enNm = nm > 1000 ? [`${t} son ${fmt(nm, 0)} nm`] : [];
    const porQue = x => `${nm > 1000 ? `${t} son ${fmt(nm, 0)} nm` : `${t}`}: ${k === 'solucion' ? 'menos de 1 nm' : k === 'coloide' ? 'entre 1 y 1000 nm' : 'más de 1000 nm'}.`;
    const explic = {
      solucion: `Sería solución si midiera menos de 1 nm. Bien que miras el tamaño, pero ${porQue()}`,
      coloide: `Sería coloide si midiera de 1 a 1000 nm. Bien que miras el tamaño, pero ${porQue()}`,
      suspension: `Sería suspensión si midiera más de 1000 nm. Bien que miras el tamaño, pero ${porQue()}`,
    };
    return { correcta: NOMS[k], clave: NOMS[k], _datos: { que, nm, sistema: k },
      enunciado: [`Lo disperso en ${que} mide unos ${t}.`], pregunta: ['¿Qué sistema disperso es?'], datos: nm > 1000 ? [D1.tam, D1.um] : [D1.tam],
      errores: [...Object.keys(NOMS).filter(x => x !== k).map(x => err('QM-DISPERSO', NOMS[x], explic[x])),
        err('NUEV', 'Una sustancia pura', 'Bien que se ve pareja. Pero hay dos componentes, el agua y lo que está repartido en ella: es una mezcla, no una sustancia pura.')],
      solucion: [[...enNm.map(x => `${x}; `), `${k === 'solucion' ? 'menos de 1 nm' : k === 'coloide' ? 'entre 1 y 1000 nm' : 'más de 1000 nm'}:`], [NOMS[k]]],
      pasos: [paso('pide', 'Piden el nombre del sistema disperso: solución, coloide o suspensión.'),
        paso('datos', `Lo disperso mide unos ${t}.${nm > 1000 ? ` En nanómetros, ${fmt(nm, 0)} nm.` : ''}`),
        paso('regla', 'El nombre lo decide el tamaño de lo repartido, con dos límites: 1 nm y 1000 nm.'),
        paso('aplica', `Comparo: ${fmt(nm, nm < 1 ? 1 : 0)} nm es ${k === 'solucion' ? 'menos de 1 nm' : k === 'coloide' ? 'más de 1 nm y menos de 1000 nm' : 'más de 1000 nm'}.`),
        paso('sentido', { solucion: 'Moléculas o iones sueltos: se ve transparente y no se separa en reposo.', coloide: 'Grupitos de muchas moléculas: no se separan en reposo, pero desvían un haz de luz.', suspension: 'Grumos grandes: en reposo se separan y el filtro los retiene.' }[k])],
      respuesta: NOMS[k] };
  }
  // Masa de una solución en la balanza: frasco tapado F, agua A, soluto S.
  const BAL = { ahoraTu: { F: [120, 150, 180, 200], A: [150, 200, 250, 300, 350], S: [15, 20, 25, 30, 40, 45], soluto: ['azúcar', 'sal'] },
    resuelve: { F: [110, 140, 160], A: [220, 260, 320], S: [12, 18, 35], soluto: ['urea', 'glucosa'] } };
  function masaSolucion(rng, banco = 'ahoraTu') {
    const B = BAL[banco] || BAL.ahoraTu, F = rng.elegir(B.F), A = rng.elegir(B.A), S = rng.elegir(B.S), sol = rng.elegir(B.soluto), tot = F + A + S;
    const g = x => `${fmt(x, 0)} g`;
    return { correcta: g(tot), clave: tot, _datos: { F, A, S, soluto: sol },
      enunciado: [`Un frasco tapado con ${A} g de agua marca ${F + A} g; el frasco vacío pesa ${F} g. Le echas ${S} g de ${sol} y agitas, tapado, hasta que no se ve ningún grano.`],
      pregunta: ['¿Cuánto marca ahora la balanza?'], datos: [D1.masa, 'La balanza pesa el frasco con todo lo que tiene dentro'],
      errores: [errN('SO3', F + A, 'g', t => `Bien que ${el(sol)} ya no se ve. Pero sigue dentro y pesa: la balanza no se queda en ${t}, sube ${S} g.`),
        errN('QM-SIN-FRASCO', A + S, 'g', t => `Bien la suma del agua y ${el(sol).replace(/^la /, "de la ").replace(/^el /, "del ")}: ${t}. Pero la balanza pesa también el frasco, ${F} g.`),
        errN('QM-HUECOS', F + A - S, 'g', t => `Bien que ${el(sol)} se reparte entre las moléculas de agua. Pero no le quita masa al agua: ${t} sería perder ${S} g.`),
        errN('QM-FRASCO-DOBLE', 2 * F + A + S, 'g', t => `Bien que ${el(sol)} suma ${S} g. Pero los ${F + A} g ya traían el frasco: ${t} lo cuenta dos veces.`),
        errN('SO1', F + A + S / 2, 'g', t => `Bien que ${el(sol)} suma. Pero no se derrite ni se pierde la mitad: con ${t} faltarían ${fmt(S / 2, 1)} g.`)],
      solucion: [[`Lo disuelto sigue en el frasco:`], [`${F + A} + ${S} = ${g(tot)}`]],
      pasos: [paso('pide', 'Piden lo que marca la balanza con el soluto ya disuelto.'),
        paso('datos', `Frasco con agua: ${F + A} g. Soluto echado: ${S} g de ${sol}. Nada sale del frasco tapado.`),
        paso('regla', 'Lo disuelto no se ve, pero sigue ahí: la masa de la solución es la del soluto más la del solvente.', ['m_sol = m_sto + m_ste']),
        paso('cuentas', 'Sumo el soluto a lo que ya marcaba la balanza.', [`${F + A} + ${S} = ${g(tot)}`]),
        paso('sentido', `Sube justo ${S} g, lo que se echó. Que no se vea ${el(sol)} no quiere decir que no esté.`)],
      respuesta: `La balanza marca ${g(tot)}` };
  }
  // Propiedades observadas → sistema.
  const OBS = {
    ahoraTu: [
      ['Un líquido turbio no se separa en un día, pasa por el papel de filtro y un haz de linterna se ve al cruzarlo.', 'coloide'],
      ['Un líquido celeste y transparente no se separa en reposo, pasa el filtro y un haz de linterna no se ve al cruzarlo.', 'solucion'],
      ['Un líquido turbio se aclara en una hora de reposo, con un sedimento en el fondo, y el papel de filtro retiene sus grumos.', 'suspension'],
      ['Un líquido blanco no se separa en una semana y un haz de luz dibuja una franja al cruzarlo.', 'coloide'],
      ['Un líquido amarillo y transparente pasa el filtro sin dejar nada y un haz de luz no se ve al cruzarlo.', 'solucion'],
      ['Un líquido café deja en el papel de filtro un barro fino, y el líquido que pasa sale claro.', 'suspension'],
    ],
    resuelve: [
      ['Un líquido rosado y transparente pasa el filtro y un haz de luz no se ve al cruzarlo.', 'solucion'],
      ['Un líquido lechoso pasa el filtro, no se separa en días y un haz de luz se ve al cruzarlo.', 'coloide'],
      ['Un líquido marrón se separa en reposo y deja tierra en el fondo.', 'suspension'],
    ],
  };
  const NO_ES = {
    solucion: { coloide: 'Bien que pasa el filtro y no se separa. Pero en un coloide el haz de luz se vería; aquí', suspension: 'Bien que se ve el color. Pero una suspensión se separa en reposo y el filtro la retiene; aquí' },
    coloide: { solucion: 'Bien que pasa el filtro y no se separa. Pero en una solución el haz de luz no se ve; aquí', suspension: 'Bien que se ve turbio. Pero una suspensión se separa en reposo y el filtro la retiene; aquí' },
    suspension: { solucion: 'Bien que el líquido que pasa sale claro. Pero lo que se separa y queda en el filtro son grumos; aquí', coloide: 'Bien que se ve turbio. Pero un coloide no se separa en reposo y pasa el filtro; aquí' },
  };
  const PISTA = { solucion: 'nada se separa ni desvía la luz', coloide: 'pasa el filtro, no se separa y desvía la luz', suspension: 'se separa y el filtro lo retiene' };
  function propiedades(rng, banco = 'ahoraTu') {
    const [obs, k] = rng.elegir(OBS[banco] || OBS.ahoraTu);
    return { correcta: NOMS[k], clave: NOMS[k], _datos: { obs, sistema: k },
      enunciado: [obs], pregunta: ['¿Qué sistema disperso es?'], datos: [D1.prop, D1.prop2],
      errores: [...Object.keys(NOMS).filter(x => x !== k).map(x => err(x === 'coloide' || k === 'coloide' ? 'QM-TYNDALL' : 'QM-TURBIO', NOMS[x], `${NO_ES[k][x]} ${PISTA[k]}.`)),
        err('NUEV', 'Una sustancia pura', `Bien que se ve pareja a simple vista. Pero tiene algo repartido en el agua: es una mezcla. Aquí ${PISTA[k]}: ${NOMS[k].toLowerCase()}.`)],
      solucion: [[`${cap(PISTA[k])}:`], [NOMS[k]]],
      pasos: [paso('pide', 'Piden qué sistema disperso es, por lo que se observa.'), paso('datos', obs),
        paso('regla', 'Tres pruebas: si se separa en reposo, si el filtro lo retiene y si un haz de luz se ve al cruzarlo.'),
        paso('aplica', `Aquí ${PISTA[k]}: ${NOMS[k].toLowerCase()}.`),
        paso('sentido', 'El color no decide: una solución puede tener color y ser transparente.')],
      respuesta: NOMS[k] };
  }

  // =====================================================================================================================
  // ---- Idea 2: la curva de solubilidad (tabla del motor de la escena, solo sus filas) ----
  const SAL = { KNO3: 'KNO₃', NaCl: 'NaCl' };
  const S = (sal, T) => MS.solubilidad(sal, T);
  const dS = (sal, Ts) => `Solubilidad del ${SAL[sal]}, g en 100 g de agua: ${Ts.map(T => `${T} °C, ${fmt(S(sal, T), 1)}`).join('; ')}`;
  const D2 = { def: 'Solubilidad: la masa máxima que se disuelve en 100 g de agua a esa temperatura' };
  const gS = x => `${fmtS(x)} g`;
  const SOB = { ahoraTu: [10, 20, 30, 40, 50], resuelve: [60, 70] };
  function sobra(rng, banco = 'ahoraTu') {
    const T = rng.elegir(SOB[banco] || SOB.ahoraTu), s = S('KNO3', T), m = 10 * Math.ceil((s + rng.entero(8, 40)) / 10), x = m - s;
    return { correcta: gS(x), clave: num(fmtS(x)), _datos: { T, m, s },
      enunciado: [`Echas ${m} g de KNO₃ en 100 g de agua a `, v('h', `${T} °C`), ' y agitas hasta que nada cambia.'], pregunta: ['¿Cuánto KNO₃ queda sin disolver?'],
      datos: [D2.def, dS('KNO3', [T])],
      errores: [err('QM-AGITAR', '0 g', `Bien que agitar ayuda a disolver más rápido. Pero no sube el máximo: a ${T} °C caben ${fmt(s, 1)} g y echaste ${m} g.`, '0 g'),
        errN('QM-SOLUB', s, 'g', t => `Bien leída la tabla: ${t} es lo que sí se disuelve. Pero se pregunta por lo que sobra: ${m} − ${fmt(s, 1)}.`),
        errN('QM-NADA', m, 'g', t => `Bien que no se disuelve todo. Pero algo sí: ${t} sería que no se disolviera nada, y caben ${fmt(s, 1)} g.`)],
      solucion: [[`A ${T} °C caben ${fmt(s, 1)} g; sobra el resto:`], [`${m} − ${fmt(s, 1)}`, ig(x, gS(x)), gS(x)]],
      pasos: [paso('pide', 'Piden la masa de KNO₃ que se queda sólida en el fondo.'),
        paso('datos', [`${m} g de KNO₃ en 100 g de agua, a `, v('h', `${T} °C`), `. La tabla da ${fmt(s, 1)} g a esa temperatura.`]),
        paso('regla', 'Lo que pasa de la solubilidad queda sin disolver, por más que se agite.', ['sobra = lo echado − lo que cabe']),
        paso('cuentas', 'Resto lo que cabe de lo que eché.', [`${m} − ${fmt(s, 1)}`, ig(x, gS(x)), gS(x)]),
        paso('sentido', 'Lo disuelto más lo sólido devuelve lo echado.', [`${fmt(s, 1)} + ${fmtS(x)}${ig(m, fmt(s + num(fmtS(x)), 1))}${m} g`])],
      respuesta: `Quedan ${gS(x)} sin disolver` };
  }
  const OTRA = { ahoraTu: { sal: ['KNO3', 'KNO3', 'NaCl'], T: [20, 30, 40, 50, 60], agua: [50, 200, 250, 300, 400] }, resuelve: { sal: ['KNO3'], T: [10, 70], agua: [150, 500] } };
  function otraAgua(rng, banco = 'ahoraTu') {
    const B = OTRA[banco] || OTRA.ahoraTu, sal = rng.elegir(B.sal), T = rng.elegir(B.T), a = rng.elegir(B.agua), s = S(sal, T), x = s * a / 100;
    return { correcta: gS(x), clave: num(fmtS(x)), _datos: { sal, T, a, s },
      enunciado: [`Tienes ${a} g de agua a `, v('h', `${T} °C`), '.'], pregunta: [`¿Cuántos gramos de ${SAL[sal]} se disuelven en ella como máximo?`],
      datos: [D2.def, dS(sal, [T])],
      errores: [errN('QM-POR-CIEN', s, 'g', t => `Bien leída la tabla: ${t} caben en 100 g de agua. Pero aquí hay ${a} g, y lo que cabe crece en la misma proporción.`),
        errN('QM-INV', s * 100 / a, 'g', t => `Bien que escalas la tabla. Pero al revés: con más agua cabe más, y ${t} es ${fmt(s, 1)} · 100 / ${a}.`),
        errN('QM-SOLUCION', s * a / (100 + s), 'g', t => `Bien que escalas la tabla. Pero ${t} toma los ${a} g como solución; la tabla habla de 100 g de agua, y aquí son ${a} g de agua.`)],
      solucion: [[`En 100 g de agua caben ${fmt(s, 1)} g; en ${a} g:`], [`${fmt(s, 1)} · ${a} / 100`, ig(x, gS(x)), gS(x)]],
      pasos: [paso('pide', `Piden la masa máxima de ${SAL[sal]} que se disuelve en ${a} g de agua.`),
        paso('datos', [`${a} g de agua a `, v('h', `${T} °C`), `; la tabla da ${fmt(s, 1)} g por cada 100 g de agua.`]),
        paso('regla', 'La solubilidad es por cada 100 g de agua: con otra masa de agua, cabe en proporción.', ['máximo = S · m_agua / 100']),
        paso('cuentas', 'Escalo la tabla a la masa de agua que tengo.', [`${fmt(s, 1)} · ${a} / 100`, ig(x, gS(x)), gS(x)]),
        paso('sentido', `${a > 100 ? 'Más' : 'Menos'} agua que 100 g, ${a > 100 ? 'más' : 'menos'} soluto que ${fmt(s, 1)} g. Cuadra.`)],
      respuesta: `Caben ${gS(x)} de ${SAL[sal]}` };
  }
  const ENF = { ahoraTu: [[60, 20], [50, 10], [40, 20], [60, 30], [70, 40], [50, 20]], resuelve: [[80, 30], [70, 10]] };
  function enfriar(rng, banco = 'ahoraTu') {
    const [T1, T2] = rng.elegir(ENF[banco] || ENF.ahoraTu), a = rng.elegir([50, 150, 200, 250]), s1 = S('KNO3', T1), s2 = S('KNO3', T2), x = (s1 - s2) * a / 100;
    return { correcta: gS(x), clave: num(fmtS(x)), _datos: { T1, T2, a, s1, s2 },
      enunciado: [`Una solución de KNO₃ con ${a} g de agua está saturada a `, v('h', `${T1} °C`), '. Se enfría hasta ', v('h', `${T2} °C`), ' sin que se evapore agua.'],
      pregunta: ['¿Cuántos gramos de KNO₃ se separan como sólido?'], datos: [D2.def, 'Saturada: tiene disuelto lo máximo a esa temperatura', dS('KNO3', [T2, T1])],
      errores: [errN('QM-SOLUB', s2 * a / 100, 'g', t => `Bien escalado a ${a} g de agua. Pero ${t} es lo que sigue disuelto a ${T2} °C; lo sólido es la diferencia.`),
        errN('QM-POR-CIEN', s1 - s2, 'g', t => `Bien la resta de la tabla: ${t}. Pero eso es para 100 g de agua, y aquí hay ${a} g.`),
        errN('QM-ENFRIAR', s1 * a / 100, 'g', t => `Bien que al enfriar se separa sólido. Pero no todo: ${t} es lo que había, y a ${T2} °C todavía caben ${fmtS(s2 * a / 100)} g.`),
        errN('QM-SUMA', (s1 + s2) * a / 100, 'g', t => `Bien escalado a ${a} g de agua. Pero las dos lecturas se restan, no se suman: ${t} es más de lo que había disuelto.`)],
      solucion: [[`Se separa lo que ya no cabe a ${T2} °C, escalado a ${a} g de agua:`], [`(${fmt(s1, 1)} − ${fmt(s2, 1)}) · ${a} / 100`, ig(x, gS(x)), gS(x)]],
      pasos: [paso('pide', 'Piden la masa de KNO₃ que se separa como sólido al enfriar.'),
        paso('datos', ['Saturada a ', v('h', `${T1} °C`), ` con ${a} g de agua; después, `, v('h', `${T2} °C`), `. La tabla: ${fmt(s1, 1)} g y ${fmt(s2, 1)} g por 100 g de agua.`]),
        paso('regla', 'Al enfriar, el máximo baja con la curva; lo que ya no cabe se separa. La tabla es por 100 g de agua.', ['sólido = (S₁ − S₂) · m_agua / 100']),
        paso('cuentas', 'Resto las dos lecturas y escalo a la masa de agua.', [`(${fmt(s1, 1)} − ${fmt(s2, 1)}) · ${a} / 100`, ig(x, gS(x)), gS(x)]),
        paso('sentido', `No sale todo: a ${T2} °C siguen disueltos ${fmtS(s2 * a / 100)} g.`)],
      respuesta: `Se separan ${gS(x)} de KNO₃` };
  }

  // =====================================================================================================================
  // ---- Idea 3: porcentajes y partes por millón ----
  const D3 = {
    mm: '%m/m = m_sto / m_sol · 100',
    sol: 'm_sol = m_sto + m_ste',
    mv: '%m/v = gramos de soluto por cada 100 mL de solución',
    rho: 'Densidad de la solución, en g/mL: ρ = m_sol / V_sol',
    ppm: '1 ppm = 1 mg de soluto por kg de solución; en agua, 1 ppm = 1 mg/L',
    m3: '1 m³ = 1000 L; 1 g = 1000 mg; 1 kg = 1000 g',
  };
  const pc = x => `${fmtS(x)} %`;
  const PM = { ahoraTu: { s: [5, 10, 15, 20, 25, 30, 40, 45], a: [40, 50, 60, 75, 80, 120, 160], sol: ['azúcar', 'sal', 'urea'] }, resuelve: { s: [12, 18, 35], a: [68, 102, 140], sol: ['glucosa', 'urea'] } };
  // Lo que cabe en 1 g de agua a unos 20 °C (CRC): la sal no pasa de 0,36 g ni la urea de 1,08 g; si no cabe, va azúcar.
  const CABE = { sal: 0.36, urea: 1.08 };
  function pctMasa(rng, banco = 'ahoraTu') {
    const B = PM[banco] || PM.ahoraTu, s = rng.elegir(B.s), a = rng.elegir(B.a), sol0 = rng.elegir(B.sol), sol = s > (CABE[sol0] || 9) * a ? 'azúcar' : sol0, p = 100 * s / (s + a);
    return { correcta: pc(p), clave: num(fmtS(p)), _datos: { s, a, soluto: sol },
      enunciado: [`Disuelves ${s} g de ${sol} en ${a} g de agua.`], pregunta: [`¿Cuál es el porcentaje en masa de ${sol} en la solución?`], datos: [D3.mm, D3.sol],
      errores: [errN('SO16', 100 * s / a, '%', t => `Bien que ${el(sol)} va arriba. Pero abajo va toda la solución, ${s + a} g, no solo el agua: ${t} divide entre ${a}.`),
        errN('QM-INV', 100 * a / (s + a), '%', t => `Bien que divides entre la solución. Pero ${t} es el porcentaje de agua; se pide el de ${sol}.`),
        errN('QM-SIN-CIEN', s / (s + a), '%', t => `Bien la división, ${s} / ${s + a}. Pero falta multiplicar por 100: ${t} sería menos de uno por ciento.`),
        errN('QM-SOLVENTE-CIEN', s, '%', t => `Bien que ${el(sol)} va arriba. Pero ${t} supone 100 g de solución, y aquí son ${s + a} g.`)],
      solucion: [[`La solución pesa ${s} + ${a} = ${s + a} g:`], [`${s} / ${s + a} · 100`, ig(p, pc(p)), v('o', pc(p))]],
      pasos: [paso('pide', `Piden el porcentaje en masa: cuántos gramos de ${sol} hay en cada 100 g de solución.`),
        paso('datos', `${s} g de ${sol} (soluto) y ${a} g de agua (solvente).`),
        paso('regla', 'Se divide la masa del soluto entre la de toda la solución, que es soluto más solvente, y se multiplica por 100.', ['%m/m = m_sto / m_sol · 100']),
        paso('cuentas', 'Sumo para tener la solución; después divido.', [`${s} + ${a} = ${s + a} g;   ${s} / ${s + a} · 100`, ig(p, pc(p)), v('o', pc(p))]),
        paso('sentido', `Queda por debajo de ${fmtS(100 * s / a)} %, lo que daría dividir solo entre el agua.`)],
      respuesta: [v('o', pc(p)), ` de ${sol}`] };
  }
  const MV = { ahoraTu: [['suero de hospital', 'NaCl', 0.9, [250, 500, 1000]], ['solución de glucosa', 'glucosa', 5, [100, 250, 500]], ['agua oxigenada', 'H₂O₂', 3, [60, 120, 250]], ['vinagre', 'ácido acético', 5, [150, 500, 750]]],
    resuelve: [['enjuague bucal', 'fluoruro de sodio', 0.05, [200, 400]], ['solución de bicarbonato', 'NaHCO₃', 8, [150, 300]]] };
  // Densidades de tabla (CRC) para el porcentaje en masa que resulta: 16,9 % de NaOH, 9,3 % de NaCl, 25 % de KNO₃, 21,7 % de
  // H₂SO₄, 11,1 % de KCl, 13,4 % de CaCl₂ y 34,8 % de sacarosa (auditoría, 3 dic: antes, la de H₂SO₄ y la de sacarosa no eran creíbles).
  const DENS = { ahoraTu: [[20, 1.18, 'NaOH'], [10, 1.07, 'NaCl'], [30, 1.2, 'KNO₃'], [25, 1.15, 'H₂SO₄'], [12, 1.08, 'KCl']], resuelve: [[15, 1.12, 'CaCl₂'], [40, 1.15, 'sacarosa']] };
  function pctMv(rng, banco = 'ahoraTu') {
    if (rng.moneda()) {
      const [que, sol, p, Vs] = rng.elegir(MV[banco] || MV.ahoraTu), V = rng.elegir(Vs), x = p * V / 100;
      return { correcta: gS(x), clave: num(fmtS(x)), _datos: { sub: 'masa', p, V, soluto: sol },
        enunciado: [`Un frasco de ${que} dice «${fmt(p, 2)} % m/v de ${sol}».`], pregunta: ['¿Cuántos gramos de ', sol, ' hay en ', v('i', `${V} mL`), ' de esa solución?'], datos: [D3.mv],
        errores: [errN('QM-SIN-CIEN', p * V, 'g', t => `Bien que multiplicas por el volumen. Pero ${fmt(p, 2)} % m/v son ${fmt(p, 2)} g en cada 100 mL: falta dividir entre 100, y ${t} es cien veces más.`),
          errN('QU1', p * V / 1000, 'g', t => `Bien la idea de escalar. Pero ${fmt(p, 2)} % m/v es por cada 100 mL, no por litro: ${t} divide entre 1000.`),
          errN('QM-INV', 100 * V / p, 'g', t => `Bien que relacionas el porcentaje con el volumen. Pero al revés: ${t} divide entre ${fmt(p, 2)} en vez de multiplicar.`),
          errN('QM-POR-CIEN', p, 'g', t => `Bien leída la etiqueta: ${t} hay en 100 mL. Pero aquí son ${V} mL.`)],
        solucion: [[`${fmt(p, 2)} g en cada 100 mL; en ${V} mL:`], [`${fmt(p, 2)} · ${V} / 100`, ig(x, gS(x)), gS(x)]],
        pasos: [paso('pide', `Piden la masa de ${sol} en ${V} mL de la solución.`), paso('datos', [`${fmt(p, 2)} % m/v y `, v('i', `${V} mL`), '.']),
          paso('regla', `«${fmt(p, 2)} % m/v» quiere decir ${fmt(p, 2)} g de soluto en cada 100 mL de solución.`, [D3.mv]),
          paso('cuentas', 'Escalo de 100 mL al volumen que tengo.', [`${fmt(p, 2)} · ${V} / 100`, ig(x, gS(x)), gS(x)]),
          paso('sentido', `${V} mL son ${fmt(V / 100, 2)} veces 100 mL: la masa también.`)],
        respuesta: `${gS(x)} de ${sol}` };
    }
    const [p, rho, sol] = rng.elegir(DENS[banco] || DENS.ahoraTu), x = p / rho;
    return { correcta: pc(x), clave: num(fmtS(x)), _datos: { sub: 'densidad', p, rho, soluto: sol },
      enunciado: [`Una solución de ${sol} tiene ${p} % m/v y una densidad de ${fmt(rho, 2)} g/mL.`], pregunta: ['¿Cuál es su porcentaje en masa?'], datos: [D3.mv, D3.rho, D3.mm],
      errores: [errN('SO14', p, '%', t => `Bien que hay ${p} g de soluto en 100 mL. Pero esos 100 mL pesan ${fmt(100 * rho, 0)} g, no 100 g: el porcentaje en masa no es ${t}.`),
        errN('QM-RHO-INV', p * rho, '%', t => `Bien que usas la densidad. Pero se divide entre la masa de los 100 mL, ${fmt(100 * rho, 0)} g: ${t} multiplica.`),
        errN('SO16', 100 * p / (100 * rho - p), '%', t => `Bien que pasas los 100 mL a ${fmt(100 * rho, 0)} g. Pero ${t} divide entre el agua sola; va la solución entera.`),
        errN('QM-SUMA-STO', 100 * p / (100 * rho + p), '%', t => `Bien que pasas los 100 mL a ${fmt(100 * rho, 0)} g. Pero esa masa ya incluye los ${p} g de soluto: ${t} los suma otra vez.`)],
      solucion: [[`100 mL pesan ${fmt(rho, 2)} · 100 = ${fmt(100 * rho, 0)} g y llevan ${p} g de ${sol}:`], [`${p} / ${fmt(100 * rho, 0)} · 100`, ig(x, pc(x)), v('o', pc(x))]],
      pasos: [paso('pide', 'Piden el porcentaje en masa: gramos de soluto en 100 g de solución.'), paso('datos', `${p} g de ${sol} en cada 100 mL; cada mL de solución pesa ${fmt(rho, 2)} g.`),
        paso('regla', 'La densidad pasa el volumen de la solución a masa; después, soluto entre solución por 100.', ['m_sol = ρ · V_sol;   %m/m = m_sto / m_sol · 100']),
        paso('cuentas', 'Tomo 100 mL: los paso a gramos y divido.', [`${fmt(rho, 2)} · 100 = ${fmt(100 * rho, 0)} g;   ${p} / ${fmt(100 * rho, 0)} · 100`, ig(x, pc(x)), v('o', pc(x))]),
        paso('sentido', `Sale menos de ${p} %, porque 100 mL de esta solución pesan más de 100 g.`)],
      respuesta: [v('o', pc(x)), ' en masa'] };
  }
  const PPM = { ahoraTu: [['plomo', 'un reservorio', 0.05, [400, 800, 1200]], ['flúor', 'el tanque de agua de un colegio', 0.8, [20, 50, 75]], ['arsénico', 'un pozo', 0.04, [150, 300]], ['nitratos', 'un estanque de riego', 45, [10, 30, 60]], ['cobre', 'una cocha', 1.5, [200, 500]]],
    resuelve: [['hierro', 'una cisterna', 0.3, [40, 90]], ['boro', 'una laguna', 2, [600, 1500]]] };
  function ppm(rng, banco = 'ahoraTu') {
    const [que, donde, X, Vs] = rng.elegir(PPM[banco] || PPM.ahoraTu), V = rng.elegir(Vs), x = X * V;          // X mg/L · V·1000 L = X·V·1000 mg = X·V g
    return { correcta: gS(x), clave: num(fmtS(x)), _datos: { que, X, V },
      enunciado: [`El agua de ${donde}, ${V} m³, tiene `, v('o', `${fmt(X, 2)} ppm`), ` de ${que}.`], pregunta: [`¿Cuántos gramos de ${que} hay en toda esa agua?`], datos: [D3.ppm, D3.m3],
      errores: [errN('QU2', X * V / 1000, 'g', t => `Bien que ${fmt(X, 2)} ppm es ${fmt(X, 2)} mg por litro. Pero ${V} m³ son ${fmt(V * 1000, 0)} L, no ${V} L: ${t} se queda corto mil veces.`),
        errN('QU1', X * V * 1000, 'g', t => `Bien los litros: ${fmt(V * 1000, 0)} L. Pero el producto da miligramos; ${t} no pasa los mg a gramos.`),
        errN('QM-PPM-CIEN', X * V * 10, 'g', t => `Bien los litros. Pero ppm es por millón, no por ciento: ${t} trata ${fmt(X, 2)} ppm como si fuera más concentrado.`)],
      solucion: [[`${V} m³ son ${fmt(V * 1000, 0)} L; a ${fmt(X, 2)} mg por litro:`], [`${fmt(X, 2)} · ${fmt(V * 1000, 0)}`, ig(X * V * 1000, `${fmt(X * V * 1000, 2)} mg`), `${fmt(X * V * 1000, 2)} mg = ${gS(x)}`]],
      pasos: [paso('pide', `Piden la masa de ${que}, en gramos.`), paso('datos', [`${V} m³ de agua con `, v('o', `${fmt(X, 2)} ppm`), '.']),
        paso('regla', 'En agua, 1 ppm es 1 mg de soluto por litro. Paso el volumen a litros y el resultado de mg a g.', [D3.ppm]),
        paso('cuentas', 'Litros, miligramos y gramos, en ese orden.', [`${V} · 1000 = ${fmt(V * 1000, 0)} L;   ${fmt(X, 2)} · ${fmt(V * 1000, 0)} = ${fmt(X * V * 1000, 2)} mg = ${gS(x)}`]),
        paso('sentido', `Es poco soluto en muchísima agua: por eso se mide en ppm y no en porcentaje.`)],
      respuesta: `${gS(x)} de ${que}` };
  }

  // =====================================================================================================================
  // ---- Idea 4: molaridad y molalidad ----
  const D4 = {
    M: 'Molaridad, moles de soluto entre litros de solución: C = n_sto / V_sol',
    n: 'Moles, masa entre masa molar: n = m / M',
    L: '1 L = 1000 mL',
    b: 'Molalidad, moles de soluto entre kilogramos de solvente: b = n_sto / m_ste',
    kg: '1 kg = 1000 g',
    pct: 'En 1 L de solución: m_sol = 1000 · ρ (en g) y m_sto = m_sol · %m/m / 100',
  };
  const mM = x => `${fmtS(x)} mol/L`;
  const dMbar = f => `Masa molar del ${formula(f)}: M = ${fmt(Mbar(f), 1)} g/mol`;
  const MOL = { ahoraTu: [['NaOH', [4, 8, 10, 20]], ['NaCl', [5.85, 11.7, 29.25]], ['KOH', [5.6, 11.2, 28]], ['C6H12O6', [9, 18, 36, 45]], ['CaCl2', [11.1, 22.2]]],
    resuelve: [['KCl', [7.45, 14.9]], ['Na2SO4', [14.2, 28.4]]] };
  const nombre = { C6H12O6: 'glucosa', NaOH: 'NaOH', NaCl: 'NaCl', KOH: 'KOH', CaCl2: 'CaCl₂', KCl: 'KCl', Na2SO4: 'Na₂SO₄', KNO3: 'KNO₃', H2SO4: 'H₂SO₄', HCl: 'HCl', HNO3: 'HNO₃' };
  function molaridad(rng, banco = 'ahoraTu') {
    const [f, ms] = rng.elegir(MOL[banco] || MOL.ahoraTu), m = rng.elegir(ms), V = rng.elegir([100, 200, 250, 400, 500]), Mb = Mbar(f), n = m / Mb, x = n / (V / 1000);
    return { correcta: mM(x), clave: num(fmtS(x)), _datos: { f, m, V },
      enunciado: [`Disuelves ${fmt(m, 2)} g de ${nombre[f]} en agua y completas hasta `, v('i', `${V} mL`), ' de solución.'], pregunta: ['¿Cuál es su molaridad?'], datos: [D4.M, D4.n, dMbar(f), D4.L],
      errores: [errN('QU2', n / V, 'mol/L', t => `Bien los moles, ${fmtS(n)} mol. Pero la molaridad va por litro: ${t} divide entre ${V} mL sin pasarlos a ${fmt(V / 1000, 2)} L.`),
        errN('SO14', m / (V / 1000), 'mol/L', t => `Bien el volumen en litros. Pero arriba van moles, no gramos: ${t} divide ${fmt(m, 2)} g.`),
        errN('QM-INV', (V / 1000) / n, 'mol/L', t => `Bien los moles y los litros. Pero al revés: ${t} pone el volumen arriba.`),
        errN('QM-MBAR-INV', Mb / m / (V / 1000), 'mol/L', t => `Bien los litros. Pero los moles son masa entre masa molar, ${fmt(m, 2)} / ${fmt(Mb, 1)}; ${t} divide al revés, ${fmt(Mb, 1)} / ${fmt(m, 2)}.`)],
      solucion: [[`n = ${fmt(m, 2)} / ${fmt(Mb, 1)}`, ig(n, `${fmtS(n)}`), `${fmtS(n)} mol en ${fmt(V / 1000, 2)} L:`], ['C = ', v('o', mM(x))]],
      pasos: [paso('pide', ['Piden la molaridad: cuántos moles de soluto hay en cada litro de solución.']),
        paso('datos', [`${fmt(m, 2)} g de ${nombre[f]} (M = ${fmt(Mb, 1)} g/mol) y `, v('i', `${V} mL`), ' de solución.']),
        paso('regla', 'Arriba van los moles de soluto y abajo los litros de solución. Antes, la masa se pasa a moles.', ['n = m / M   ·   C = n_sto / V_sol']),
        paso('cuentas', 'Paso gramos a moles y mililitros a litros; después divido.', [`n = ${fmt(m, 2)} / ${fmt(Mb, 1)}`, ig(n, fmtS(n)), v('f', `${fmtS(n)} mol`), `;   C = ${fmtS(n)} / ${fmt(V / 1000, 2)}`, ig(x, mM(x)), v('o', mM(x))]),
        paso('sentido', 'Mol entre litro da mol/L. De vuelta, la molaridad por los litros da los moles del inicio.', [`${fmtS(x)} · ${fmt(V / 1000, 2)}${ig(num(fmtS(x)) * V / 1000, fmtS(n))}${fmtS(n)} mol`])],
      respuesta: ['C = ', v('o', mM(x))] };
  }
  const MOLAL = { ahoraTu: [['C6H12O6', [36, 45, 54, 90]], ['CO(NH2)2', [12, 15, 30, 60]], ['NaCl', [11.7, 23.4, 29.25]]], resuelve: [['KCl', [14.9, 22.35]], ['C12H22O11', [68.4, 102.6]]] };
  nombre['CO(NH2)2'] = 'urea'; nombre.C12H22O11 = 'sacarosa';
  const MASAS_EXTRA = { 'CO(NH2)2': 60, C12H22O11: 342 };
  const Mb2 = f => MASAS_EXTRA[f] || Mbar(f);
  const bK = x => `${fmtS(x)} mol/kg`;
  function molalidad(rng, banco = 'ahoraTu') {
    const [f, ms] = rng.elegir(MOLAL[banco] || MOLAL.ahoraTu), m = rng.elegir(ms), a = rng.elegir([100, 150, 200, 250]), Mb = Mb2(f), n = m / Mb, x = n / (a / 1000);
    return { correcta: bK(x), clave: num(fmtS(x)), _datos: { f, m, a },
      enunciado: [`Disuelves ${fmt(m, 2)} g de ${nombre[f]} en ${a} g de agua.`], pregunta: ['¿Cuál es la molalidad de la solución?'], datos: [D4.b, D4.n, `Masa molar ${/^[a-z]/.test(nombre[f]) ? 'de la' : 'del'} ${nombre[f]}: M = ${fmt(Mb, 1)} g/mol`, D4.kg],
      errores: [errN('QM-MOLAL-SOL', n / ((a + m) / 1000), 'mol/kg', t => `Bien los moles, ${fmtS(n)} mol. Pero la molalidad divide entre el solvente, ${a} g, no entre la solución, ${fmt(a + m, 2)} g: da ${t}.`),
        errN('QU1', n / a, 'mol/kg', t => `Bien los moles. Pero ${a} g son ${fmt(a / 1000, 2)} kg: ${t} divide entre gramos.`),
        errN('SO7', n, 'mol/kg', t => `Bien los moles, ${fmtS(n)} mol. Pero ${t} toma esa cantidad como molalidad, que es por kilogramo de agua, y aquí hay ${fmt(a / 1000, 2)} kg.`),
        errN('QM-MOLAL-STO', n / (m / 1000), 'mol/kg', t => `Bien los moles. Pero abajo va el solvente, ${a} g de agua, no el soluto, ${fmt(m, 2)} g: ${t} divide entre el soluto.`),
        errN('SO14', m / (a / 1000), 'mol/kg', t => `Bien los kilogramos. Pero arriba van moles, no gramos: ${t} divide ${fmt(m, 2)} g.`)],
      solucion: [[`n = ${fmt(m, 2)} / ${fmt(Mb, 1)}`, ig(n, fmtS(n)), `${fmtS(n)} mol en ${fmt(a / 1000, 2)} kg de agua:`], ['b = ', v('o', bK(x))]],
      pasos: [paso('pide', 'Piden la molalidad b: moles de soluto por cada kilogramo de solvente.'), paso('datos', `${fmt(m, 2)} g de ${nombre[f]} (M = ${fmt(Mb, 1)} g/mol) en ${a} g de agua.`),
        paso('regla', 'La molalidad no mira el volumen: divide los moles de soluto entre los kilogramos de solvente.', ['b = n_sto / m_ste']),
        paso('cuentas', 'Moles, kilogramos y la división.', [`n = ${fmt(m, 2)} / ${fmt(Mb, 1)}`, ig(n, fmtS(n)), v('f', `${fmtS(n)} mol`), `;   b = ${fmtS(n)} / ${fmt(a / 1000, 2)}`, ig(x, bK(x)), v('o', bK(x))]),
        paso('sentido', 'Mol entre kilogramo da mol/kg. Con más agua, la molalidad bajaría.')],
      respuesta: ['b = ', v('o', bK(x))] };
  }
  const PD = { ahoraTu: [['HCl', 36, 1.18], ['H2SO4', 98, 1.84], ['HNO3', 63, 1.4], ['NaOH', 50, 1.52], ['H2SO4', 20, 1.14], ['HCl', 20, 1.1]], resuelve: [['NaCl', 26, 1.2], ['KOH', 30, 1.29]] };
  function pctDensidad(rng, banco = 'ahoraTu') {
    const [f, p, rho] = rng.elegir(PD[banco] || PD.ahoraTu), Mb = Mbar(f), msol = 1000 * rho, msto = msol * p / 100, x = msto / Mb;
    return { correcta: mM(x), clave: num(fmtS(x)), _datos: { f, p, rho },
      enunciado: [`La etiqueta de una solución de ${nombre[f]} dice «${p} % en masa», y su densidad es ${fmt(rho, 2)} g/mL.`], pregunta: ['¿Cuál es su molaridad?'],
      datos: [D4.M, D4.n, dMbar(f), D3.rho, D3.mm, D4.L],
      errores: [errN('QM-SIN-RHO', 10 * p / Mb, 'mol/L', t => `Bien la idea de tomar 1 L. Pero ese litro pesa ${fmt(msol, 0)} g, no 1000 g: ${t} olvida la densidad.`),
        errN('QM-POR-CIEN', p * rho / Mb, 'mol/L', t => `Bien la densidad y la masa molar. Pero ${t} toma 100 mL como si fueran 1 L: falta multiplicar por 10.`),
        errN('QM-RHO-INV', 10 * p / (rho * Mb), 'mol/L', t => `Bien que usas la densidad. Pero la masa del litro es ${fmt(rho, 2)} · 1000 g: ${t} divide entre ella.`),
        errN('QM-SIN-PCT', 1000 * rho / Mb, 'mol/L', t => `Bien la masa del litro, ${fmt(msol, 0)} g. Pero no todo es ${nombre[f]}: solo el ${p} %; ${t} toma el litro entero como soluto.`),
        errN('QM-PCT-MOLES', p / Mb, 'mol/L', t => `Bien que pasas gramos a moles. Pero ${p} g son de 100 g de solución, no de un litro: ${t}.`)],
      solucion: [[`1 L pesa ${fmt(msol, 0)} g y trae ${fmt(msto, 1)} g de ${nombre[f]}:`], [`${fmt(msto, 1)} / ${fmt(Mb, 1)}`, ig(x, mM(x)), v('o', mM(x))]],
      pasos: [paso('pide', 'Piden la molaridad del ácido o la base concentrada.'), paso('datos', `${p} % en masa, densidad ${fmt(rho, 2)} g/mL y M = ${fmt(Mb, 1)} g/mol.`),
        paso('regla', 'Tomo 1 L de solución: la densidad da su masa, el porcentaje da la masa de soluto, y la masa molar, sus moles.', [D4.pct]),
        paso('cuentas', `Un litro pesa ${fmt(msol, 0)} g, y el ${p} % de esa masa, ${fmt(msto, 1)} g, es soluto. En moles:`, [`${fmt(msto, 1)} / ${fmt(Mb, 1)}`, ig(x, mM(x)), v('o', mM(x))]),
        paso('sentido', `Son moles en 1 L: eso ya es la molaridad. Un ácido de frasco es muy concentrado, por eso sale alta.`)],
      respuesta: ['C = ', v('o', mM(x))] };
  }

  // =====================================================================================================================
  // ---- Idea 5: diluir, retirar y mezclar ----
  const D5 = { dil: 'Al diluir, los moles de soluto no cambian: C₁ · V₁ = C₂ · V₂', mez: 'Mezcla del mismo soluto: n = C₁ · V₁ + C₂ · V₂', aditivos: 'Los volúmenes se suman', n: 'n = C · V (V en litros)' };
  const DIL = { ahoraTu: { M: [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 2], V1: [25, 50, 100, 150], f: [2, 3, 4, 5, 8, 10] }, resuelve: { M: [0.9, 1.5, 3], V1: [20, 40, 75], f: [6, 10] } };
  function diluir(rng, banco = 'ahoraTu') {
    const B = DIL[banco] || DIL.ahoraTu, M1 = rng.elegir(B.M), V1 = rng.elegir(B.V1), V2 = V1 * rng.elegir(B.f), x = M1 * V1 / V2;
    return { correcta: mM(x), clave: num(fmtS(x)), _datos: { M1, V1, V2 },
      enunciado: ['Tomas ', v('i', `${V1} mL`), ' de una solución de ', v('o', `${fmt(M1, 2)} mol/L`), ' y le agregas agua hasta tener ', v('i', `${fmt(V2, 0)} mL`), '.'],
      pregunta: ['¿Cuál es la molaridad de la nueva solución?'], datos: [D5.dil],
      errores: [errN('SO11', M1, 'mol/L', t => `Bien que el soluto es el mismo. Pero ahora está repartido en ${fmt(V2, 0)} mL: la molaridad no se queda en ${t}, baja.`),
        errN('QM-INV', M1 * V2 / V1, 'mol/L', t => `Bien la fórmula de la dilución. Pero despejada al revés: ${t} hace subir la molaridad al agregar agua.`),
        errN('QM-AGUA', M1 * V1 / (V2 - V1), 'mol/L', t => `Bien que los moles se conservan. Pero el volumen final es ${fmt(V2, 0)} mL; ${t} divide entre el agua añadida, ${fmt(V2 - V1, 0)} mL.`),
        errN('SO7', M1 * V1 / 1000, 'mol/L', t => `Bien los moles de soluto, ${fmtS(M1 * V1 / 1000)} mol. Pero ${t} los toma como molaridad, que es por litro: falta dividir entre los ${fmt(V2 / 1000, 2)} L de la solución nueva.`),
        errN('QU2', M1 * V1 / (V2 / 1000), 'mol/L', t => `Bien que despejas C₂. Pero ${t} usa ${V1} mL arriba y ${fmt(V2 / 1000, 2)} L abajo: los dos volúmenes van en la misma unidad.`)],
      solucion: [['Los moles no cambian:'], [`${fmt(M1, 2)} · ${V1} / ${fmt(V2, 0)}`, ig(x, mM(x)), v('o', mM(x))]],
      pasos: [paso('pide', 'Piden la molaridad después de agregar agua.'), paso('datos', ['Antes: ', v('i', `${V1} mL`), ' a ', v('o', `${fmt(M1, 2)} mol/L`), '. Después: ', v('i', `${fmt(V2, 0)} mL`), ' de solución.']),
        paso('regla', 'Al agregar solo agua, los moles de soluto no cambian; se reparten en más volumen.', ['C₁ · V₁ = C₂ · V₂']),
        paso('cuentas', 'Despejo C₂. Los mililitros se cancelan entre sí: no hace falta pasar a litros.', [`C₂ = ${fmt(M1, 2)} · ${V1} / ${fmt(V2, 0)}`, ig(x, mM(x)), v('o', mM(x))]),
        paso('sentido', `El volumen creció ${fmt(V2 / V1, 1)} veces y la molaridad bajó lo mismo.`)],
      respuesta: ['C₂ = ', v('o', mM(x))] };
  }
  const MEZ = { ahoraTu: { M: [[0.1, 0.5], [0.2, 0.6], [0.3, 0.9], [0.4, 1], [0.5, 2], [0.2, 0.8], [1, 3]], V: [100, 150, 200, 300], sol: ['NaCl', 'azúcar', 'KCl'] },
    resuelve: { M: [[0.25, 0.75], [0.6, 1.8]], V: [120, 360], sol: ['glucosa'] } };
  function mezclar(rng, banco = 'ahoraTu') {
    const B = MEZ[banco] || MEZ.ahoraTu, [Ma, Mb] = rng.elegir(B.M), Va = rng.elegir(B.V), Vb = rng.elegir(B.V.filter(x => x !== Va)), sol = rng.elegir(B.sol);
    const nt = (Ma * Va + Mb * Vb) / 1000, x = nt / ((Va + Vb) / 1000);
    return { correcta: mM(x), clave: num(fmtS(x)), _datos: { Ma, Mb, Va, Vb },
      enunciado: ['Mezclas ', v('i', `${Va} mL`), ` de ${sol} `, v('o', `${fmt(Ma, 2)} mol/L`), ' con ', v('i', `${Vb} mL`), ` de ${sol} `, v('o', `${fmt(Mb, 2)} mol/L`), '.'],
      pregunta: ['¿Cuál es la molaridad de la mezcla?'], datos: [D5.mez, D5.aditivos, D5.n, D4.L],
      errores: [errN('SO8', (Ma + Mb) / 2, 'mol/L', t => `Bien que la mezcla queda entre las dos. Pero el promedio simple, ${t}, solo vale con volúmenes iguales; aquí son ${Va} y ${Vb} mL.`),
        errN('QM-SUMA-C', Ma + Mb, 'mol/L', t => `Bien que juntas las dos soluciones. Pero las molaridades no se suman: ${t} es más que las dos.`),
        errN('SO7', nt, 'mol/L', t => `Bien los moles totales, ${fmtS(nt)} mol. Pero ${t} los toma como molaridad, que es por litro: falta dividir entre ${fmt((Va + Vb) / 1000, 2)} L.`)],
      solucion: [[`Moles: ${fmtS(nt)} mol en ${fmt((Va + Vb) / 1000, 2)} L:`], [`${fmtS(nt)} / ${fmt((Va + Vb) / 1000, 2)}`, ig(x, mM(x)), v('o', mM(x))]],
      pasos: [paso('pide', 'Piden la molaridad de la mezcla, cuando ya está pareja.'),
        paso('datos', ['Una: ', v('i', `${Va} mL`), ' a ', v('o', `${fmt(Ma, 2)} mol/L`), '. Otra: ', v('i', `${Vb} mL`), ' a ', v('o', `${fmt(Mb, 2)} mol/L`), '. Es el mismo soluto.']),
        paso('regla', 'Las molaridades no se suman: se suman los moles y se dividen entre el volumen total.', ['C = (C₁ · V₁ + C₂ · V₂) / (V₁ + V₂)']),
        paso('cuentas', 'Moles de cada una, en litros, y la división.', [`${fmt(Ma, 2)} · ${fmt(Va / 1000, 2)} + ${fmt(Mb, 2)} · ${fmt(Vb / 1000, 2)}`, ig(nt, fmtS(nt)), v('f', `${fmtS(nt)} mol`), `;   ${fmtS(nt)} / ${fmt((Va + Vb) / 1000, 2)}`, ig(x, mM(x)), v('o', mM(x))]),
        paso('sentido', `Sale entre ${fmt(Ma, 2)} y ${fmt(Mb, 2)} mol/L, más cerca de la que puso más volumen.`)],
      respuesta: ['C = ', v('o', mM(x))] };
  }
  const AP = { ahoraTu: [[2, 0.5], [3, 1], [1.5, 0.5], [0.8, 0.2], [6, 1.5], [1.2, 0.3], [5, 2], [0.6, 0.4]], resuelve: [[4, 0.8], [2.4, 0.6]] };
  const mL = x => `${fmtS(x)} mL`;
  function aguaPara(rng, banco = 'ahoraTu') {
    const [M1, M2] = rng.elegir(AP[banco] || AP.ahoraTu), V1 = rng.elegir([50, 100, 150, 200, 250]), V2 = M1 * V1 / M2, x = V2 - V1;
    return { correcta: mL(x), clave: num(fmtS(x)), _datos: { M1, M2, V1 },
      enunciado: ['Tienes ', v('i', `${V1} mL`), ' de una solución de ', v('o', `${fmt(M1, 2)} mol/L`), ' y necesitas bajarla a ', v('o', `${fmt(M2, 2)} mol/L`), '.'],
      pregunta: ['¿Cuántos mililitros de agua tienes que agregar?'], datos: [D5.dil, 'El volumen final es la solución: lo que había más el agua'],
      errores: [errN('QM-AGUA', V2, 'mL', t => `Bien despejado el volumen final: ${t}. Pero ahí ya están los ${V1} mL de solución; el agua es la diferencia.`),
        errN('QM-INV', M2 * V1 / M1, 'mL', t => `Bien la fórmula de la dilución. Pero despejada al revés: ${t} sería menos volumen que el de antes.`),
        errN('QM-SUMA-V', V2 + V1, 'mL', t => `Bien el volumen final, ${fmtS(V2)} mL. Pero el agua es lo que le falta a los ${V1} mL para llegar ahí: ${t} suma en vez de restar.`)],
      solucion: [[`Volumen final: ${fmt(M1, 2)} · ${V1} / ${fmt(M2, 2)}`, ig(V2, mL(V2)), `${mL(V2)}. Agua:`], [`${mL(V2)} − ${V1} mL = `, v('i', mL(x))]],
      pasos: [paso('pide', 'Piden el agua que se agrega, no el volumen final.'), paso('datos', [v('i', `${V1} mL`), ' a ', v('o', `${fmt(M1, 2)} mol/L`), ' que deben quedar en ', v('o', `${fmt(M2, 2)} mol/L`), '.']),
        paso('regla', 'Los moles se conservan al diluir; el agua agregada es el volumen final menos el inicial.', ['C₁ · V₁ = C₂ · V₂;   agua = V₂ − V₁']),
        paso('cuentas', 'Primero el volumen final; después resto.', [`V₂ = ${fmt(M1, 2)} · ${V1} / ${fmt(M2, 2)}`, ig(V2, mL(V2)), v('i', mL(V2)), `;   ${fmtS(V2)} − ${V1} = `, v('i', mL(x))]),
        paso('sentido', `La molaridad bajó ${fmt(M1 / M2, 2)} veces, y el volumen subió lo mismo.`)],
      respuesta: [v('i', mL(x)), ' de agua'] };
  }

  // =====================================================================================================================
  // ---- Idea 6: reaccionar en solución ----
  const D6 = { n: 'Con V en mL, los moles salen en mmol: n = C · V', coef: 'Los coeficientes dicen en qué proporción reaccionan los moles', N: 'θ, los H⁺ u OH⁻ que intercambia una unidad: N = θ · C', eq: 'Equivalentes iguales: N_A · V_A = N_B · V_B' };
  const NORM = { ahoraTu: [['H₂SO₄', 2, [0.05, 0.1, 0.15, 0.25, 0.4]], ['H₃PO₄', 3, [0.1, 0.2, 0.3]], ['Ba(OH)₂', 2, [0.05, 0.1, 0.15]], ['Ca(OH)₂', 2, [0.005, 0.01, 0.015]]],
    resuelve: [['Sr(OH)₂', 2, [0.04, 0.08]], ['H₂C₂O₄', 2, [0.12, 0.24]]] };
  const eqL = x => `${fmtS(x)} eq/L`;
  const QUE = { 'H₂SO₄': ['H⁺', 'ácido'], 'H₃PO₄': ['H⁺', 'ácido'], 'Ba(OH)₂': ['OH⁻', 'base'], 'Ca(OH)₂': ['OH⁻', 'base'], 'Sr(OH)₂': ['OH⁻', 'base'], 'H₂C₂O₄': ['H⁺', 'ácido'] };
  function normalidad(rng, banco = 'ahoraTu') {
    const [f, th, Ms] = rng.elegir(NORM[banco] || NORM.ahoraTu), M = rng.elegir(Ms), x = th * M, [ion, tipo] = QUE[f];
    return { correcta: eqL(x), clave: num(fmtS(x)), _datos: { f, th, M },
      enunciado: [`Una solución de ${f} tiene `, v('o', `${fmt(M, 3)} mol/L`), `. En una neutralización completa, cada ${f} ${tipo === 'ácido' ? 'entrega' : 'aporta'} ${th} ${ion}.`],
      pregunta: ['¿Cuál es su normalidad?'], datos: [D6.N],
      errores: [errN('SO15', M, 'eq/L', t => `Bien la molaridad. Pero cada unidad intercambia ${th} ${ion}: la normalidad no se queda en ${t}, se multiplica por ${th}.`),
        errN('QM-THETA-DIVIDE', M / th, 'eq/L', t => `Bien que θ = ${th}. Pero la normalidad multiplica por θ: ${t} divide.`),
        errN('QM-THETA-DOBLE', M * th * th, 'eq/L', t => `Bien que multiplicas por θ = ${th}. Pero una sola vez: ${t} lo hace dos veces.`)],
      solucion: [[`θ = ${th}:`], [`N = ${th} · ${fmt(M, 3)}`, ig(x, eqL(x)), v('o', eqL(x))]],
      pasos: [paso('pide', 'Piden la normalidad: equivalentes por litro.'), paso('datos', [v('o', `${fmt(M, 3)} mol/L`), ` de ${f}; cada unidad intercambia ${th} ${ion}, así que θ = ${th}.`]),
        paso('regla', 'La normalidad cuenta lo que intercambia cada unidad en la reacción: multiplica la molaridad por θ.', ['N = θ · C']),
        paso('cuentas', 'Multiplico.', [`N = ${th} · ${fmt(M, 3)}`, ig(x, eqL(x)), v('o', eqL(x))]),
        paso('sentido', `Cada litro tiene ${fmt(M, 3)} mol de ${f} y ${th} veces esa cantidad de ${ion} para intercambiar.`)],
      respuesta: ['N = ', v('o', eqL(x))] };
  }
  // Ácido y base con sus coeficientes (Ca(OH)₂ siempre diluido: se disuelve poco, unos 0,02 mol/L a 25 °C; auditoría Q14).
  const PARES = {
    ahoraTu: [{ a: 'H₂SO₄', b: 'NaOH', ca: 1, cb: 2, ec: 'H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O' },
      { a: 'HCl', b: 'Ca(OH)₂', ca: 2, cb: 1, ec: '2 HCl + Ca(OH)₂ → CaCl₂ + 2 H₂O', diluida: true }, { a: 'H₂SO₄', b: 'KOH', ca: 1, cb: 2, ec: 'H₂SO₄ + 2 KOH → K₂SO₄ + 2 H₂O' },
      { a: 'HNO₃', b: 'Ba(OH)₂', ca: 2, cb: 1, ec: '2 HNO₃ + Ba(OH)₂ → Ba(NO₃)₂ + 2 H₂O' }],
    resuelve: [{ a: 'H₃PO₄', b: 'NaOH', ca: 1, cb: 3, ec: 'H₃PO₄ + 3 NaOH → Na₃PO₄ + 3 H₂O' }, { a: 'H₂C₂O₄', b: 'NaOH', ca: 1, cb: 2, ec: 'H₂C₂O₄ + 2 NaOH → Na₂C₂O₄ + 2 H₂O' }],
  };
  function neutralizar(rng, banco = 'ahoraTu') {
    const P = rng.elegir(PARES[banco] || PARES.ahoraTu), Ma = P.diluida ? rng.elegir([0.01, 0.02, 0.04]) : rng.elegir([0.1, 0.2, 0.3, 0.5]);
    const Mb = P.diluida ? rng.elegir([0.01, 0.02]) : rng.elegir([0.1, 0.2, 0.25, 0.4]), Va = rng.elegir([10, 20, 25, 40, 50]);
    const na = Ma * Va, nb = na * P.cb / P.ca, x = nb / Mb;
    return { correcta: mL(x), clave: num(fmtS(x)), _datos: { par: P.ec, Ma, Mb, Va, ca: P.ca, cb: P.cb },
      enunciado: ['Se neutralizan ', v('i', `${Va} mL`), ' de ', P.a, ' ', v('o', `${fmt(Ma, 2)} mol/L`), ' con ', P.b, ' ', v('o', `${fmt(Mb, 2)} mol/L`), '.'], pregunta: ['¿Qué volumen de ', P.b, ' se gasta?'],
      datos: [D6.n, D6.coef, `Ecuación: ${P.ec}`],
      errores: [errN('QM-COEF', na / Mb, 'mL', t => `Bien los ${fmtS(na)} mmol de ${P.a}. Pero ${t} supone 1 a 1; la ecuación pide ${P.cb} ${P.b} por cada ${P.ca} ${P.a}.`),
        errN('QM-COEF-INV', na * P.ca / P.cb / Mb, 'mL', t => `Bien que usas los coeficientes. Pero al revés: ${t} multiplica por ${P.ca}/${P.cb} en vez de ${P.cb}/${P.ca}.`),
        errN('QM-C1V1', Mb * Va / Ma, 'mL', t => `Bien que relacionas volúmenes y molaridades. Pero esto no es una dilución: ${t} usa C₁V₁ = C₂V₂ al revés; aquí se igualan moles con los coeficientes.`)],
      solucion: [[`${fmtS(na)} mmol de ${P.a} piden ${fmtS(nb)} mmol de ${P.b}:`], [`V = ${fmtS(nb)} / ${fmt(Mb, 2)}`, ig(x, mL(x)), v('i', mL(x))]],
      pasos: [paso('pide', ['Piden el volumen de ', P.b, ' que gasta todo el ácido sin que sobre base.']),
        paso('datos', [v('i', `${Va} mL`), ` de ${P.a} a `, v('o', `${fmt(Ma, 2)} mol/L`), `; la base, a `, v('o', `${fmt(Mb, 2)} mol/L`), `. Ecuación: ${P.ec}.`]),
        paso('regla', 'Paso el volumen dado a moles con n = C · V; los coeficientes dicen cuántos moles de base van por cada mol de ácido.', ['n = C · V;   n_base = n_ácido · coef_base / coef_ácido']),
        paso('cuentas', 'Moles de ácido, moles de base y volumen de base.', [v('f', `${fmt(Ma, 2)} · ${Va} = ${fmtS(na)} mmol`), `;   ${fmtS(na)} · ${P.cb}/${P.ca} = `, v('f', `${fmtS(nb)} mmol`), `;   ${fmtS(nb)} / ${fmt(Mb, 2)}`, ig(x, mL(x)), v('i', mL(x))]),
        paso('sentido', 'Milimoles entre mol/L da mililitros. De vuelta, la molaridad por el volumen da los milimoles de base.', [`${fmt(Mb, 2)} · ${fmtS(x)}${ig(Mb * num(fmtS(x)), fmtS(nb))}${fmtS(nb)} mmol`])],
      respuesta: [v('i', mL(x)), ` de ${P.b}`] };
  }
  const SOL = { ahoraTu: [['CaCO₃', 100, 1, 2, 'CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O'], ['Mg(OH)₂', 58, 1, 2, 'Mg(OH)₂ + 2 HCl → MgCl₂ + 2 H₂O'], ['Fe(OH)₃', 107, 1, 3, 'Fe(OH)₃ + 3 HCl → FeCl₃ + 3 H₂O'], ['Al(OH)₃', 78, 1, 3, 'Al(OH)₃ + 3 HCl → AlCl₃ + 3 H₂O']],
    resuelve: [['Na₂CO₃', 106, 1, 2, 'Na₂CO₃ + 2 HCl → 2 NaCl + CO₂ + H₂O'], ['MgCO₃', 84, 1, 2, 'MgCO₃ + 2 HCl → MgCl₂ + CO₂ + H₂O']] };
  function masaSolido(rng, banco = 'ahoraTu') {
    let [s, Ms, cs, ch, ec] = rng.elegir(SOL[banco] || SOL.ahoraTu);
    const M = rng.elegir([0.1, 0.2, 0.5, 1]), V = rng.elegir([20, 40, 50, 60, 100, 150]), nh = M * V, ns = nh * cs / ch, x = ns * Ms / 1000;
    return { correcta: gS(x), clave: num(fmtS(x)), _datos: { s, Ms, ch, M, V },
      enunciado: [`Un trozo de ${s} reacciona por completo con `, v('i', `${V} mL`), ' de HCl ', v('o', `${fmt(M, 2)} mol/L`), '.'], pregunta: [`¿Qué masa de ${s} reaccionó?`],
      datos: [D6.n, D6.coef, D4.n, `Masa molar del ${s}: M = ${Ms} g/mol; HCl = 36,5 g/mol`, '1 mmol = 0,001 mol'],
      errores: [errN('QM-COEF', nh * Ms / 1000, 'g', t => `Bien los ${fmtS(nh)} mmol de HCl. Pero ${t} supone 1 a 1; la ecuación pide ${ch} HCl por cada ${s}.`),
        errN('QM-COEF-INV', nh * ch * Ms / 1000, 'g', t => `Bien que usas los coeficientes. Pero al revés: ${t} multiplica por ${ch} en vez de dividir.`),
        errN('QM-MASA-OTRA', ns * 36.5 / 1000, 'g', t => `Bien los ${fmtS(ns)} mmol de ${s}. Pero ${t} los pesa con la masa molar del HCl; va la del ${s}, ${Ms} g/mol.`),
        errN('QU1', ns * Ms, 'g', t => `Bien los ${fmtS(ns)} mmol de ${s} y su masa molar. Pero son milimoles: ${t} da miligramos, no gramos.`)],
      solucion: [[`${fmtS(nh)} mmol de HCl reaccionan con ${fmtS(ns)} mmol de ${s}:`], [`${fmtS(ns / 1000)} · ${Ms}`, ig(x, gS(x)), gS(x)]],
      pasos: [paso('pide', `Piden la masa de ${s} que se gasta con el ácido.`), paso('datos', [v('i', `${V} mL`), ' de HCl a ', v('o', `${fmt(M, 2)} mol/L`), `; ${ec}; M = ${Ms} g/mol.`]),
        paso('regla', 'Del volumen a moles con n = C · V; de un reactivo al otro con los coeficientes; de moles a gramos con la masa molar.', ['n = C · V;   m = n · M']),
        paso('cuentas', 'Moles de HCl, moles del sólido y su masa.', [v('f', `${fmt(M, 2)} · ${V} = ${fmtS(nh)} mmol`), `;   ${fmtS(nh)} / ${ch}${ig(ns, fmtS(ns))}`, v('f', `${fmtS(ns)} mmol`), `;   ${fmtS(ns / 1000)} · ${Ms}`, ig(x, gS(x)), gS(x)]),
        paso('sentido', `Es poco sólido porque son pocos milimoles de ácido: ${fmtS(nh)} mmol.`)],
      respuesta: `${gS(x)} de ${s}` };
  }

  // =====================================================================================================================
  const TIPOS_POR_IDEA = {
    'sistemas-dispersos': ['clasificar', 'masa-solucion', 'propiedades'], 'curva-solubilidad': ['sobra', 'otra-agua', 'enfriar'],
    porcentajes: ['pct-masa', 'pct-mv', 'ppm'], concentracion: ['molaridad', 'molalidad', 'pct-densidad'],
    'diluir-y-retirar': ['diluir', 'mezclar', 'agua-para'], 'estequiometria-solucion': ['normalidad', 'neutralizar', 'masa-solido'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, k) => [t, k + 1])));
  const CONSTRUIR = { clasificar, 'masa-solucion': masaSolucion, propiedades, sobra, 'otra-agua': otraAgua, enfriar, 'pct-masa': pctMasa, 'pct-mv': pctMv, ppm,
    molaridad, molalidad, 'pct-densidad': pctDensidad, diluir, mezclar, 'agua-para': aguaPara, normalidad, neutralizar, 'masa-solido': masaSolido };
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
  return { ID, UNIDAD, VARS, crear, construir, CONSTRUIR, TIPOS_POR_IDEA, NIVEL, IDEA_DE, pozo, elegirSinFuga, fmt, fmtS, num, ig, Mbar, Mb2, MS };
});
