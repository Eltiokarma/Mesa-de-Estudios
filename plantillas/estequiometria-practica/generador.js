/*
 * Generador «Estequiometría» (estequiometria-practica), formato "predicciones" (docs/arquitectura.md). Práctica por idea de
 * quimica.estequiometria (docs/etapa10/propuesta-quimica.md §9). Funciona en el navegador
 * (window.Generadores['estequiometria-practica']) y en Node (require). No usa la teoría ni los motores: trae su banco de
 * ecuaciones ya balanceadas y su tabla de masas atómicas de examen; la prueba (generador.test.js) rehace cada ecuación con
 * el motor de plantillas/balance-reacciones, cada masa molar con el de plantillas/mol-composicion, y cada respuesta con
 * fracciones exactas a partir de _datos.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   razon-molar         mol-mol (1) · vol-vol (2) · moles-final (3)
 *   via-de-los-moles    masa-mol (1) · masa-masa (2) · reactivo-necesario (3)
 *   reactivo-limitante  cual-limita (1) · moles-producto (2) · moles-sobran (3)
 *   exceso              masa-producto (2) · masa-sobra (2) · balanza (3)
 *   pureza-rendimiento  masa-pura (1) · masa-real (2) · rendimiento-pct (2) · muestra (3)
 *   masa-equivalente    masa-eq (1) · num-eq (2) · ley-eq (3)
 * Ficha Q05 (docs/investigacion/encargo-3/A-quimica.md): la masa teórica sale de la parte pura y se multiplica SOLO por el
 * rendimiento. Colores (los de la unidad): masa naranja, masa molar turquesa, moles y equivalentes violeta, porcentajes
 * carmín, volumen verde (nunca junto a una masa).
 * Errores: ES4, ES8, ES9, ES14, ES15, ES19, ES20, ES21, ES22, ES25 (docs/investigacion/estequiometria-ideas-erroneas.md) y SO15
 * (gases-soluciones); los QM- son hipótesis. Cada explicación empieza por lo que el alumno hizo bien y da el valor de su error.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'estequiometria-practica', UNIDAD = 'quimica.estequiometria';
  const VARS = { o: { nombre: 'masa', color: 'o' }, i: { nombre: 'masa molar', color: 'i' }, f: { nombre: 'moles', color: 'f' }, h: { nombre: 'porcentaje', color: 'h' }, d: { nombre: 'volumen', color: 'd' } };
  const v = P.v;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  // Masas atómicas redondeadas, como en el examen.
  const MA = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 63.5, Zn: 65, Ba: 137 };
  function masaM(f) {
    let s = f; for (let g = 0; g < 4; g++) s = s.replace(/\(([^()]+)\)(\d*)/, (x, a, n) => a.repeat(+n || 1));
    let t = 0; for (const [, e, n] of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) t += MA[e] * (+n || 1);
    return Math.round(t * 100) / 100;
  }
  const fmt = x => { const r = Math.round(x * 100) / 100; return String(r).replace('.', ','); };
  const g = x => `${fmt(x)} g`, mol = x => `${fmt(x)} mol`, L = x => `${fmt(x)} L`;
  // Ecuaciones balanceadas: [[coef, fórmula], …] de reactivos y de productos.
  const ec = (r, p) => ({ r, p });
  const txt = e => `${e.r.map(([c, f]) => `${c === 1 ? '' : `${c} `}${bonita(f)}`).join(' + ')} → ${e.p.map(([c, f]) => `${c === 1 ? '' : `${c} `}${bonita(f)}`).join(' + ')}`;
  const D = {
    bal: 'La ecuación está balanceada',
    nm: 'n = m / M (moles = masa entre masa molar)',
    raz: 'n_B = n_A · coef_B / coef_A (A: dato; B: lo buscado; coef: su coeficiente)',
    avo: 'A igual P y T, volúmenes iguales de gases tienen el mismo número de moléculas',
    veces: 'Veces que alcanza un reactivo para la ecuación = n / coeficiente',
    sobra: 'Lo que sobra = lo que había − lo que reaccionó',
    pur: 'masa pura = masa de la muestra × pureza / 100',
    ren: 'masa real = masa teórica × rendimiento / 100',
    renp: 'rendimiento = masa real / masa teórica × 100 %',
    meq: 'M_eq = M / θ (θ: H⁺, OH⁻, cargas o e⁻ que intercambia una unidad)',
    neq: '#eq = m / M_eq (número de equivalentes)',
    ley: 'En una reacción, #eq de un reactivo = #eq del otro',
    cerrado: 'En un sistema cerrado, la masa total se conserva',
  };
  const masas = (...fs) => `Masas molares (g/mol): ${fs.map(x => `${bonita(x)} ${fmt(masaM(x))}`).join('; ')}`;

  // ---- Bancos (la prueba rehace cada ecuación con el motor de balance y cada masa molar con el de Mol) ----
  // Razón molar y masa-masa: ecuación, sustancia dato (r o p, índice) y sustancia buscada.
  const RAZON = [
    [ec([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]), ['r', 1], ['p', 0]], [ec([[4, 'Fe'], [3, 'O2']], [[2, 'Fe2O3']]), ['r', 0], ['r', 1]],
    [ec([[2, 'C2H6'], [7, 'O2']], [[4, 'CO2'], [6, 'H2O']]), ['r', 0], ['p', 1]], [ec([[2, 'Al'], [6, 'HCl']], [[2, 'AlCl3'], [3, 'H2']]), ['r', 0], ['p', 1]],
    [ec([[1, 'P4'], [5, 'O2']], [[1, 'P4O10']]), ['r', 1], ['r', 0]], [ec([[2, 'Na'], [2, 'H2O']], [[2, 'NaOH'], [1, 'H2']]), ['r', 0], ['p', 1]],
    [ec([[2, 'KClO3']], [[2, 'KCl'], [3, 'O2']]), ['p', 1], ['r', 0]], [ec([[1, 'C3H8'], [5, 'O2']], [[3, 'CO2'], [4, 'H2O']]), ['r', 1], ['p', 0]],
  ];
  // Gases (todos gas a igual P y T).
  const GASES = [ec([[1, 'H2'], [1, 'Cl2']], [[2, 'HCl']]), ec([[2, 'CO'], [1, 'O2']], [[2, 'CO2']]), ec([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]),
    ec([[2, 'SO2'], [1, 'O2']], [[2, 'SO3']]), ec([[1, 'N2'], [1, 'O2']], [[2, 'NO']]), ec([[2, 'H2'], [1, 'O2']], [[2, 'H2O']])];
  // Masa-masa: ecuación, sustancia dato, sustancia buscada (como en RAZON).
  const MASA = [
    [ec([[2, 'Mg'], [1, 'O2']], [[2, 'MgO']]), ['r', 0], ['p', 0]], [ec([[1, 'CaCO3']], [[1, 'CaO'], [1, 'CO2']]), ['r', 0], ['p', 1]],
    [ec([[1, 'Fe2O3'], [3, 'CO']], [[2, 'Fe'], [3, 'CO2']]), ['r', 0], ['p', 0]], [ec([[2, 'H2O2']], [[2, 'H2O'], [1, 'O2']]), ['r', 0], ['p', 1]],
    [ec([[1, 'Zn'], [2, 'HCl']], [[1, 'ZnCl2'], [1, 'H2']]), ['r', 0], ['p', 1]], [ec([[1, 'CH4'], [2, 'O2']], [[1, 'CO2'], [2, 'H2O']]), ['r', 0], ['p', 1]],
    [ec([[4, 'Al'], [3, 'O2']], [[2, 'Al2O3']]), ['r', 0], ['p', 0]], [ec([[2, 'ZnS'], [3, 'O2']], [[2, 'ZnO'], [2, 'SO2']]), ['r', 0], ['p', 1]],
    [ec([[2, 'Na'], [1, 'Cl2']], [[2, 'NaCl']]), ['r', 1], ['p', 0]], [ec([[1, 'C'], [1, 'O2']], [[1, 'CO2']]), ['r', 0], ['p', 0]],
  ];
  // Limitante: ecuaciones de dos reactivos.
  const LIM = [ec([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]), ec([[2, 'CO'], [1, 'O2']], [[2, 'CO2']]), ec([[2, 'Al'], [3, 'Cl2']], [[2, 'AlCl3']]),
    ec([[1, 'CH4'], [2, 'O2']], [[1, 'CO2'], [2, 'H2O']]), ec([[2, 'Fe'], [3, 'Cl2']], [[2, 'FeCl3']]), ec([[2, 'Mg'], [1, 'O2']], [[2, 'MgO']]),
    ec([[4, 'Na'], [1, 'O2']], [[2, 'Na2O']]), ec([[1, 'C2H4'], [3, 'O2']], [[2, 'CO2'], [2, 'H2O']])];
  const LIMM = [ec([[1, 'Fe'], [1, 'S']], [[1, 'FeS']]), ec([[2, 'Mg'], [1, 'O2']], [[2, 'MgO']]), ec([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]),
    ec([[2, 'Ca'], [1, 'O2']], [[2, 'CaO']]), ec([[1, 'H2'], [1, 'Cl2']], [[2, 'HCl']]), ec([[1, 'Zn'], [1, 'S']], [[1, 'ZnS']]),
    ec([[4, 'Al'], [3, 'O2']], [[2, 'Al2O3']]), ec([[2, 'Na'], [1, 'Cl2']], [[2, 'NaCl']])];
  // Pureza y rendimiento: ecuación, reactivo impuro (índice en r) y producto (índice en p).
  const PUR = [[ec([[1, 'CaCO3']], [[1, 'CaO'], [1, 'CO2']]), 0, 0], [ec([[1, 'Fe2O3'], [3, 'CO']], [[2, 'Fe'], [3, 'CO2']]), 0, 0],
    [ec([[1, 'Zn'], [2, 'HCl']], [[1, 'ZnCl2'], [1, 'H2']]), 0, 0], [ec([[2, 'Mg'], [1, 'O2']], [[2, 'MgO']]), 0, 0],
    [ec([[1, 'CuO'], [1, 'H2']], [[1, 'Cu'], [1, 'H2O']]), 0, 0], [ec([[1, 'MgCO3']], [[1, 'MgO'], [1, 'CO2']]), 0, 0]];
  // Equivalentes: fórmula, θ y qué intercambia.
  const EQ = [['HCl', 1, 'que cede su H⁺'], ['HNO3', 1, 'que cede su H⁺'], ['H2SO4', 2, 'que cede sus dos H⁺'], ['H3PO4', 3, 'que cede sus tres H⁺'],
    ['H3PO4', 1, 'que cede un solo H⁺'], ['NaOH', 1, 'que entrega su OH⁻'], ['Ca(OH)2', 2, 'que entrega sus dos OH⁻'], ['Ba(OH)2', 2, 'que entrega sus dos OH⁻'],
    ['Al(OH)3', 3, 'que entrega sus tres OH⁻'], ['CaCl2', 2, 'una sal con un Ca²⁺'], ['Al2(SO4)3', 6, 'una sal con dos Al³⁺'], ['KMnO4', 5, 'cuyo Mn gana 5 electrones']];
  const NEUT = [['HCl', 1, 'NaOH', 1], ['H2SO4', 2, 'NaOH', 1], ['HCl', 1, 'Ca(OH)2', 2], ['H2SO4', 2, 'Ca(OH)2', 2], ['HNO3', 1, 'Ba(OH)2', 2], ['H3PO4', 3, 'KOH', 1], ['HCl', 1, 'Al(OH)3', 3]];

  // ---- Armado ----
  const TIPOS_POR_IDEA = {
    'razon-molar': ['mol-mol', 'vol-vol', 'moles-final'], 'via-de-los-moles': ['masa-mol', 'masa-masa', 'reactivo-necesario'],
    'reactivo-limitante': ['cual-limita', 'moles-producto', 'moles-sobran'], exceso: ['masa-producto', 'masa-sobra', 'balanza'],
    'pureza-rendimiento': ['masa-pura', 'masa-real', 'rendimiento-pct', 'muestra'], 'masa-equivalente': ['masa-eq', 'num-eq', 'ley-eq'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = { 'mol-mol': 1, 'vol-vol': 2, 'moles-final': 3, 'masa-mol': 1, 'masa-masa': 2, 'reactivo-necesario': 3, 'cual-limita': 1, 'moles-producto': 2, 'moles-sobran': 3,
    'masa-producto': 2, 'masa-sobra': 2, balanza: 3, 'masa-pura': 1, 'masa-real': 2, 'rendimiento-pct': 2, muestra: 3, 'masa-eq': 1, 'num-eq': 2, 'ley-eq': 3 };
  const DOC = { ES4: 'documentado', ES8: 'documentado', ES9: 'documentado', ES13: 'documentado', ES14: 'parcial', ES15: 'parcial', ES19: 'documentado', ES20: 'documentado',
    ES21: 'parcial', ES22: 'parcial', ES25: 'parcial', SO15: 'parcial' };
  const fuenteDe = id => (/^SO/.test(id) ? 'docs/investigacion/gases-soluciones-ideas-erroneas.md' : 'docs/investigacion/estequiometria-ideas-erroneas.md');
  const err = (id, texto, explicacion) => ({ id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) });
  const trozos = t => String(t).replace(/[()]/g, ' ').split(/[\s;,]+|(?=[+−\-·/])|(?<=[+−\-·/])/).filter(Boolean);
  const dist = (a, b) => { const A = trozos(a), B = trozos(b); let d = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) d++; return d; };
  function* combinaciones(l, k, i = 0, acc = []) { if (acc.length === k) { yield acc; return; } for (let j = i; j < l.length; j++) yield* combinaciones(l, k, j + 1, [...acc, l[j]]); }
  function elegirSinFuga(correcta, pool) {
    for (const k of [4, 3]) for (const sub of combinaciones(pool, Math.min(k, pool.length))) {
      if (sub.length < 3) continue;
      const al = [correcta, ...sub.map(e => e.texto)], sc = al.map(a => al.reduce((t, x) => t + dist(a, x), 0)), min = Math.min(...sc);
      if (!(sc[0] === min && sc.filter(x => x === min).length === 1)) return sub;
    }
    return null;
  }
  function cerrar(rng, semilla, tipo, o) {
    const vistos = new Set([o.correcta]), pool = [];
    for (const e of rng.barajar(o.errores)) if (e && e.texto && !/NaN|Infinity|undefined|^-|^0 |^0,00/.test(e.texto) && !vistos.has(e.texto)) { vistos.add(e.texto); pool.push(e); }
    if (pool.length < 3) return null;
    const sub = elegirSinFuga(o.correcta, pool);
    if (!sub) return null;
    const alternativas = P.armarTexto({ correcta: { clave: o.correcta, texto: o.correcta }, errores: sub, rng });
    const usadas = new Set();
    for (const linea of [o.enunciado, o.pregunta, ...o.solucion]) for (const x of linea) if (x && typeof x === 'object' && x.v) usadas.add(x.v);
    return { id: `${ID}#${semilla}`, unidadCatalogo: UNIDAD, variables: Object.fromEntries([...usadas].map(k => [k, Object.assign({}, VARS[k])])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion, respuesta: { valor: o.correcta, unidad: '' },
      _datos: Object.assign({ idea: IDEA_DE[tipo], tipo, nivel: NIVEL[tipo] }, o._datos) };
  }
  const esp = (e, [lado, k]) => { const [c, f] = e[lado][k]; return { c, f, b: bonita(f), M: masaM(f), reactivo: lado === 'r' }; };

  // ---- Idea 1: la ecuación cuenta moles ----
  function molMol(rng) {
    const [e, da, bu] = rng.elegir(RAZON), A = esp(e, da), B = esp(e, bu), n = rng.entero(2, 12), x = n * B.c / A.c;
    return { correcta: mol(x), _datos: { ec: e, A: A.f, B: B.f, n },
      enunciado: [`En ${txt(e)}:`], pregunta: [`¿cuántos moles de ${B.b} ${B.reactivo ? 'reaccionan' : 'se forman'} con `, v('f', `${n} mol`), ` de ${A.b}?`], datos: [D.bal, D.raz],
      errores: [err('ES8', mol(B.c), `El ${B.c} es el coeficiente de ${B.b}, bien leído, pero va con ${A.c} de ${A.b}: hay que escalar a ${n}.`),
        err('ES14', mol(n), `${A.b} y ${B.b} se relacionan, es cierto, pero no uno a uno: ${A.c} de uno por ${B.c} del otro.`),
        err('QM-RAZON-INV', mol(n * A.c / B.c), `Usaste los coeficientes ${A.c} y ${B.c}, pero al revés: el de lo que buscas va arriba.`),
        err('QM-RAZON-INV', mol(n * B.c), `Multiplicar por ${B.c} está bien; falta dividir entre ${A.c}, el coeficiente de ${A.b}.`)],
      solucion: [[`Por cada ${A.c} de ${A.b} van ${B.c} de ${B.b}:`], [`${n} · ${B.c}/${A.c} = `, v('f', mol(x))]] };
  }
  function volVol(rng) {
    const e = rng.elegir(GASES), todos = [...e.r.map((_, k) => ['r', k]), ...e.p.map((_, k) => ['p', k])];
    const da = rng.elegir(todos), bu = rng.elegir(todos.filter(t => t !== da)), A = esp(e, da), B = esp(e, bu), n = 5 * rng.entero(1, 8), x = n * B.c / A.c;
    return { correcta: L(x), _datos: { ec: e, A: A.f, B: B.f, n },
      enunciado: [`En ${txt(e)}, todos gases a igual P y T:`], pregunta: [`¿cuántos litros de ${B.b} ${B.reactivo ? 'reaccionan' : 'se forman'} con `, v('d', `${n} L`), ` de ${A.b}?`], datos: [D.bal, D.avo, D.raz],
      errores: [err('ES14', L(n), `Es cierto que los dos gases se relacionan, pero no litro a litro: ${A.c} de uno por ${B.c} del otro.`),
        err('QM-RAZON-INV', L(n * A.c / B.c), `La razón de coeficientes está bien elegida, pero al revés: ${B.c} va arriba.`),
        err('ES8', L(B.c), `El ${B.c} es el coeficiente, bien leído; pero aquí hay ${n} L de ${A.b}, no ${A.c}.`),
        err('QM-RAZON-INV', L(n * B.c), `Multiplicar por ${B.c} está bien; falta dividir entre ${A.c}, el coeficiente de ${A.b}.`)],
      solucion: [['A igual P y T, los litros van como los coeficientes:'], [`${n} L · ${B.c}/${A.c} = `, v('d', L(x))]] };
  }
  function molesFinal(rng) {
    const e = rng.elegir([...LIM, ...GASES]), k = rng.entero(2, 5), antes = e.r.reduce((a, [c]) => a + c * k, 0), despues = e.p.reduce((a, [c]) => a + c * k, 0);
    if (antes === despues) return null;
    return { correcta: mol(despues), _datos: { ec: e, k },
      enunciado: [`En ${txt(e)} reaccionan ${e.r.map(([c, f]) => `${c * k} mol de ${bonita(f)}`).join(' y ')}, sin que sobre nada.`], pregunta: ['¿Cuántos moles de productos hay al final?'], datos: [D.bal, D.raz],
      errores: [err('ES14', mol(antes), `Sumaste bien los moles de antes, ${antes}; pero los moles no se conservan: se cuentan los productos.`),
        err('ES8', mol(e.p.reduce((a, [c]) => a + c, 0)), 'Sumaste los coeficientes de los productos; la ecuación ocurre varias veces aquí.'),
        err('ES15', mol(antes + despues), 'Contaste bien los productos, pero los reactivos ya no están: se gastaron todos.'),
        err('QM-RAZON-INV', mol(despues / k), `Es la suma de los productos de una sola vez de la ecuación; aquí ocurre ${k} veces.`)],
      solucion: [['Al final solo hay productos:'], [`${e.p.map(([c]) => c * k).join(' + ')} = `, v('f', mol(despues))]] };
  }
  // ---- Idea 2: de gramos a gramos ----
  function masaMol(rng) {
    const [e, da, bu] = rng.elegir(MASA), A = esp(e, da), B = esp(e, bu), nA = A.c * rng.entero(1, 4) / 2, m = nA * A.M, x = nA * B.c / A.c;
    return { correcta: mol(x), _datos: { ec: e, A: A.f, B: B.f, m },
      enunciado: [`En ${txt(e)}:`], pregunta: [`¿cuántos moles de ${B.b} ${B.reactivo ? 'reaccionan' : 'se forman'} con `, v('o', g(m)), ` de ${A.b}?`], datos: [D.bal, D.nm, D.raz, masas(A.f)],
      errores: [err('ES19', mol(m * B.c / A.c), `La razón ${B.c}/${A.c} está bien elegida, pero se aplica a moles: primero los gramos pasan a moles.`),
        err('ES14', mol(nA), `Pasaste bien los gramos a ${fmt(nA)} mol de ${A.b}; falta la razón molar, que no es uno a uno.`),
        err('QM-RAZON-INV', mol(nA * A.c / B.c), `Los ${fmt(nA)} mol están bien; la razón va al revés: ${B.c} arriba.`),
        err('ES7', mol(A.M / m * B.c / A.c), 'La razón molar está bien, pero los moles son masa entre masa molar, no al revés.')],
      solucion: [[`${g(m)} de ${A.b} son ${mol(nA)}:`], [`${fmt(nA)} · ${B.c}/${A.c} = `, v('f', mol(x))]] };
  }
  function masaMasa(rng) {
    const [e, da, bu] = rng.elegir(MASA), A = esp(e, da), B = esp(e, bu), nA = A.c * rng.entero(1, 4) / 2, m = nA * A.M, nB = nA * B.c / A.c, x = nB * B.M;
    return { correcta: g(x), _datos: { ec: e, A: A.f, B: B.f, m },
      enunciado: [`En ${txt(e)}:`], pregunta: [`¿qué masa de ${B.b} ${B.reactivo ? 'reacciona' : 'se forma'} con `, v('o', g(m)), ` de ${A.b}?`], datos: [D.bal, D.nm, D.raz, masas(A.f, B.f)],
      errores: [err('ES19', g(m * B.c / A.c), `La razón ${B.c}/${A.c} está bien elegida, pero relaciona moles, no gramos.`),
        err('ES4', g(m), 'La masa total se conserva, pero no pasa entera de una sustancia a otra: cada una tiene su masa molar.'),
        err('ES8', g(nA * B.M), `Pasaste bien a moles y a gramos, pero sin la razón ${B.c}/${A.c} de la ecuación.`),
        err('QM-MASA-AJENA', g(nB * A.M), `Los ${fmt(nB)} mol de ${B.b} están bien; se pasan a gramos con la masa molar de ${B.b}, no la de ${A.b}.`)],
      solucion: [[`${g(m)} de ${A.b} son ${mol(nA)}; dan ${mol(nB)} de ${B.b}:`], [`${fmt(nB)} · ${fmt(B.M)} = `, v('o', g(x))]] };
  }
  function reactivoNecesario(rng) {
    const [e, da, bu] = rng.elegir(MASA), A = esp(e, da), B = esp(e, bu), nB = B.c * rng.entero(1, 4) / 2, mB = nB * B.M, nA = nB * A.c / B.c, x = nA * A.M;
    return { correcta: g(x), _datos: { ec: e, A: A.f, B: B.f, mB },
      enunciado: [`En ${txt(e)}:`], pregunta: [`¿qué masa de ${A.b} hace falta para tener `, v('o', g(mB)), ` de ${B.b}?`], datos: [D.bal, D.nm, D.raz, masas(A.f, B.f)],
      errores: [err('ES4', g(mB), 'La masa total se conserva, pero el reactivo y el producto no pesan lo mismo por mol.'),
        err('QM-RAZON-INV', g(nB * B.c / A.c * A.M), `Los moles de ${B.b} están bien; la razón va al revés: ahora ${A.c} arriba.`),
        err('ES19', g(mB * A.c / B.c), `La razón ${A.c}/${B.c} está bien, pero relaciona moles, no gramos.`),
        err('ES8', g(nB * A.M), `Pasaste bien a moles, pero sin la razón ${A.c}/${B.c}.`)],
      solucion: [[`${g(mB)} de ${B.b} son ${mol(nB)}; piden ${mol(nA)} de ${A.b}:`], [`${fmt(nA)} · ${fmt(A.M)} = `, v('o', g(x))]] };
  }
  // ---- Idea 3: el reactivo que se acaba primero ----
  function cantidades(rng, e) {
    const [ca, A] = e.r[0], [cb, B] = e.r[1];
    for (let k = 0; k < 40; k++) { const a = ca * rng.entero(1, 5) + (rng.entero(0, 1) ? ca : 0), b = cb * rng.entero(1, 5); if (a / ca !== b / cb) return { a, b, ca, cb, A, B }; }
    return null;
  }
  function limCalc(e, a, b) {
    const [[ca, A], [cb, B]] = e.r, va = a / ca, vb = b / cb, veces = Math.min(va, vb), limA = va < vb;
    return { va, vb, veces, lim: limA ? A : B, exc: limA ? B : A, cExc: limA ? cb : ca, tieneExc: limA ? b : a };
  }
  function cualLimita(rng) {
    const e = rng.elegir(LIM), q = cantidades(rng, e); if (!q) return null;
    const c = limCalc(e, q.a, q.b), menos = q.a < q.b ? q.A : q.B, menorC = q.ca < q.cb ? q.A : q.cb < q.ca ? q.B : null;
    const errores = [err('ES22', 'Ninguno: se acaban los dos', `Se acabarían los dos si alcanzaran para las mismas veces; aquí ${fmt(c.va)} y ${fmt(c.vb)} no son iguales.`)];
    if (menos !== c.lim) errores.push(err('ES20', `El ${bonita(menos)}, porque hay menos moles`, `Hay menos moles de ${bonita(menos)}, cierto; pero se comparan entre sus coeficientes.`));
    if (menorC && menorC !== c.lim && menorC !== menos) errores.push(err('ES21', `El ${bonita(menorC)}, por su coeficiente menor`, 'El coeficiente solo dice la proporción; hay que dividir lo que hay entre él.'));
    errores.push(err('ES20', `El ${bonita(c.exc)}, porque sobra`, `Del ${bonita(c.exc)} hay para más veces: es el que sobra, no el que se acaba.`));
    errores.push(err('QM-PRODUCTO', `El ${bonita(e.p[0][1])}`, 'Ese es un producto; el limitante es un reactivo.'));
    return { correcta: `El ${bonita(c.lim)}`, _datos: { ec: e, a: q.a, b: q.b },
      enunciado: [`En ${txt(e)} hay `, v('f', mol(q.a)), ` de ${bonita(q.A)} y `, v('f', mol(q.b)), ` de ${bonita(q.B)}.`], pregunta: ['¿Cuál reactivo limita?'], datos: [D.bal, D.veces], errores,
      solucion: [[`${bonita(q.A)}: ${q.a}/${q.ca} = ${fmt(c.va)} veces; ${bonita(q.B)}: ${q.b}/${q.cb} = ${fmt(c.vb)} veces.`], [`Limita el ${bonita(c.lim)}, el que alcanza para menos veces.`]] };
  }
  function molesProducto(rng) {
    const e = rng.elegir(LIM), q = cantidades(rng, e); if (!q) return null;
    const c = limCalc(e, q.a, q.b), [cp, Pf] = e.p[0], x = c.veces * cp;
    return { correcta: mol(x), _datos: { ec: e, a: q.a, b: q.b },
      enunciado: [`En ${txt(e)} hay `, v('f', mol(q.a)), ` de ${bonita(q.A)} y `, v('f', mol(q.b)), ` de ${bonita(q.B)}.`], pregunta: [`¿Cuántos moles de ${bonita(Pf)} se forman como máximo?`], datos: [D.bal, D.veces],
      errores: [err('ES20', mol(Math.max(c.va, c.vb) * cp), `Calculaste bien con un reactivo, pero con el ${bonita(c.exc)}, que sobra.`),
        err('ES21', mol(Math.min(q.a, q.b) * cp), 'Elegiste al de menos moles sin dividir entre los coeficientes.'),
        err('ES14', mol(q.a + q.b), 'Los moles no pasan de los reactivos a los productos: se conservan los átomos.'),
        err('ES8', mol(cp), `El ${cp} es el coeficiente del producto; la ecuación ocurre ${fmt(c.veces)} veces.`)],
      solucion: [[`Limita el ${bonita(c.lim)}: la ecuación ocurre ${fmt(c.veces)} veces.`], [`${fmt(c.veces)} · ${cp} = `, v('f', mol(x))]] };
  }
  function molesSobran(rng) {
    const e = rng.elegir(LIM), q = cantidades(rng, e); if (!q) return null;
    const c = limCalc(e, q.a, q.b), gasta = c.cExc * c.veces, x = c.tieneExc - gasta;
    return { correcta: mol(x), _datos: { ec: e, a: q.a, b: q.b },
      enunciado: [`En ${txt(e)} hay `, v('f', mol(q.a)), ` de ${bonita(q.A)} y `, v('f', mol(q.b)), ` de ${bonita(q.B)}.`], pregunta: ['¿Cuántos moles del reactivo en exceso sobran?'], datos: [D.bal, D.veces, D.sobra],
      errores: [err('QM-SOBRA-REACCIONA', mol(gasta), `Calculaste bien lo que reacciona del ${bonita(c.exc)}; lo que sobra es lo que había menos eso.`),
        err('ES25', mol(c.tieneExc - c.veces), `Restaste bien, pero gastaste un ${bonita(c.exc)} por vez; la ecuación gasta ${c.cExc}.`),
        err('ES22', mol(c.tieneExc), `Ese es todo el ${bonita(c.exc)}; una parte sí reacciona.`),
        err('ES21', mol(Math.abs(q.a - q.b)), 'Restar los moles de los dos reactivos no sirve: no reaccionan uno a uno.')],
      solucion: [[`Limita el ${bonita(c.lim)}; del ${bonita(c.exc)} se gastan ${fmt(gasta)} mol.`], [`${fmt(c.tieneExc)} − ${fmt(gasta)} = `, v('f', mol(x))]] };
  }
  // ---- Idea 4: lo que se forma y lo que sobra, en gramos ----
  function masasLim(rng, e) {
    const [ca, A] = e.r[0], [cb, B] = e.r[1];
    for (let k = 0; k < 40; k++) { const na = ca * rng.entero(2, 8) / 2, nb = cb * rng.entero(2, 8) / 2; if (Math.abs(na / ca - nb / cb) > 1e-9) return { mA: na * masaM(A), mB: nb * masaM(B), na, nb, ca, cb, A, B }; }
    return null;
  }
  function limMasa(e, q) {
    const va = q.na / q.ca, vb = q.nb / q.cb, veces = Math.min(va, vb), limA = va < vb, exc = limA ? q.B : q.A, cExc = limA ? q.cb : q.ca;
    const reac = cExc * veces * masaM(exc), tiene = limA ? q.mB : q.mA, prods = e.p.map(([c, f]) => ({ f, n: c * veces, m: c * veces * masaM(f) }));
    return { va, vb, veces, lim: limA ? q.A : q.B, exc, reac, tiene, sobra: tiene - reac, prods };
  }
  const enun4 = (e, q) => [`Reaccionan `, v('o', g(q.mA)), ` de ${bonita(q.A)} con `, v('o', g(q.mB)), ` de ${bonita(q.B)}: ${txt(e)}.`];
  function masaProducto(rng) {
    const e = rng.elegir(LIMM), q = masasLim(rng, e); if (!q) return null;
    const c = limMasa(e, q), p = c.prods[0], conExc = Math.max(c.va, c.vb) * e.p[0][0] * masaM(p.f);
    return { correcta: g(p.m), _datos: { ec: e, mA: q.mA, mB: q.mB },
      enunciado: enun4(e, q), pregunta: [`¿Qué masa de ${bonita(p.f)} se forma como máximo?`], datos: [D.bal, D.nm, D.veces, masas(q.A, q.B, p.f)],
      errores: [err('ES15', g(q.mA + q.mB), `La masa se conserva, pero esa suma incluye ${g(c.sobra)} de ${bonita(c.exc)} que no reaccionan.`),
        err('ES20', g(conExc), `Calculaste bien un producto, pero con el ${bonita(c.exc)}, que sobra.`),
        err('ES8', g(c.veces * masaM(p.f)), `Las veces están bien; falta el coeficiente del ${bonita(p.f)}.`),
        err('ES19', g(Math.min(q.mA, q.mB) * e.p[0][0]), 'Comparaste gramos en vez de moles y aplicaste el coeficiente a los gramos.')],
      solucion: [[`En moles, limita el ${bonita(c.lim)}; se forman ${mol(p.n)} de ${bonita(p.f)}:`], [`${fmt(p.n)} · ${fmt(masaM(p.f))} = `, v('o', g(p.m))]] };
  }
  function masaSobra(rng) {
    const e = rng.elegir(LIMM), q = masasLim(rng, e); if (!q) return null;
    const c = limMasa(e, q);
    return { correcta: g(c.sobra), _datos: { ec: e, mA: q.mA, mB: q.mB },
      enunciado: enun4(e, q), pregunta: ['¿Qué masa del reactivo en exceso sobra?'], datos: [D.bal, D.nm, D.veces, D.sobra, masas(q.A, q.B)],
      errores: [err('QM-SOBRA-REACCIONA', g(c.reac), `Calculaste bien lo que reacciona del ${bonita(c.exc)}; lo que sobra es lo que había menos eso.`),
        err('ES19', g(Math.abs(q.mA - q.mB)), 'Restar las masas no sirve: reaccionan mol a mol, según la ecuación.'),
        err('ES22', g(c.tiene), `Ese es todo el ${bonita(c.exc)}; una parte sí reacciona.`),
        err('ES20', g(c.tiene - c.veces * masaM(c.exc)), `Restaste bien, pero sin el coeficiente del ${bonita(c.exc)}.`)],
      solucion: [[`En moles, limita el ${bonita(c.lim)}; del ${bonita(c.exc)} reaccionan ${g(c.reac)}.`], [`${fmt(c.tiene)} − ${fmt(c.reac)} = `, v('o', g(c.sobra))]] };
  }
  function balanza(rng) {
    const e = rng.elegir(LIMM), q = masasLim(rng, e); if (!q) return null;
    const c = limMasa(e, q), p = c.prods[0], total = q.mA + q.mB;
    return { correcta: g(total), _datos: { ec: e, mA: q.mA, mB: q.mB },
      enunciado: enun4(e, q), pregunta: ['Al final se pesa todo el recipiente cerrado, sin el envase. ¿Cuánto marca la balanza?'], datos: [D.bal, D.nm, D.veces, D.cerrado, masas(q.A, q.B, p.f)],
      errores: [err('ES15', g(p.m), `Ese es el ${bonita(p.f)} formado; también queda el ${bonita(c.exc)} que sobra.`),
        err('ES13', g(total - c.sobra * 2), 'Lo que sobra no desaparece: sigue en el recipiente y pesa.'),
        err('ES20', g(Math.max(c.va, c.vb) * e.p[0][0] * masaM(p.f)), `Ese producto sale si se calcula con el ${bonita(c.exc)}; y la balanza pesa todo.`),
        err('QM-SOBRA-REACCIONA', g(c.sobra), 'Esa es la masa que sobra; la balanza pesa también el producto.')],
      solucion: [[`Quedan ${g(p.m)} de ${bonita(p.f)} y ${g(c.sobra)} de ${bonita(c.exc)}:`], [`${fmt(p.m)} + ${fmt(c.sobra)} = `, v('o', g(total))]] };
  }
  // ---- Idea 5: pureza y rendimiento (la pureza una sola vez, ficha Q05) ----
  // Con `muestraRedonda`, la muestra es un número redondo (50 a 400 g); si no, la parte pura es un número de moles cómodo.
  function casoPur(rng, muestraRedonda = true) {
    const [e, ia, ip] = rng.elegir(PUR), [ca, A] = e.r[ia], [cp, Pf] = e.p[ip], pur = 5 * rng.entero(12, 19), ren = 5 * rng.entero(12, 19);
    const mm = muestraRedonda ? 50 * rng.entero(1, 8) : ca * masaM(A) * rng.entero(1, 4) * 100 / pur, pura = mm * pur / 100, nA = pura / masaM(A), teo = nA * cp / ca * masaM(Pf), real = teo * ren / 100;
    return { e, A, Pf, pur, ren, pura, mm, teo, real, siPura: mm / masaM(A) * cp / ca * masaM(Pf) };
  }
  function masaPura(rng) {
    const c = casoPur(rng);
    return { correcta: g(c.pura), _datos: { mm: c.mm, pur: c.pur },
      enunciado: ['Una muestra de ', v('o', g(c.mm)), ' tiene ', v('h', `${c.pur} %`), ` de ${bonita(c.A)}.`], pregunta: [`¿Qué masa de ${bonita(c.A)} puro contiene?`], datos: [D.pur],
      errores: [err('QM-PCT-COMPLEMENTO', g(c.mm - c.pura), `Calculaste bien una parte, pero la de las impurezas, ${100 - c.pur} %.`),
        err('QM-REND-INV', g(c.mm / (c.pur / 100)), 'Usaste bien la pureza, pero dividiste: la parte pura es menor que la muestra.'),
        err('QM-IMPURO', g(c.mm), 'Esa es toda la muestra; una parte son impurezas.'),
        err('QM-PCT-DECIMAL', g(c.mm * c.pur / 10), `La pureza se divide entre 100: ${c.pur} % es ${fmt(c.pur / 100)}.`)],
      solucion: [['La pureza se aplica a la muestra:'], [`${fmt(c.mm)} · ${fmt(c.pur / 100)} = `, v('o', g(c.pura))]] };
  }
  function masaReal(rng) {
    const c = casoPur(rng);
    return { correcta: g(c.real), _datos: { ec: c.e, A: c.A, P: c.Pf, mm: c.mm, pur: c.pur, ren: c.ren },
      enunciado: ['Se tratan ', v('o', g(c.mm)), ' de una muestra con ', v('h', `${c.pur} %`), ` de ${bonita(c.A)}: ${txt(c.e)}. El rendimiento es `, v('h', `${c.ren} %`), '.'],
      pregunta: [`¿Qué masa de ${bonita(c.Pf)} se obtiene?`], datos: [D.bal, D.nm, D.raz, D.pur, D.ren, masas(c.A, c.Pf)],
      errores: [err('QM-TEORICO', g(c.teo), `La parte pura está bien usada: ${g(c.teo)} es la masa teórica. Falta el rendimiento.`),
        err('QM-IMPURO', g(c.siPura * c.ren / 100), 'Aplicaste bien el rendimiento, pero trataste la muestra como pura.'),
        err('QM-DOBLE-PUREZA', g(c.real * c.pur / 100), 'La pureza entró dos veces: la teórica ya sale de la parte pura.'),
        err('QM-SUMA-PCT', g(c.siPura * (c.pur + c.ren - 100) / 100), 'Restaste los dos porcentajes juntos del mismo total.')],
      solucion: [[`Parte pura: ${g(c.pura)}; masa teórica de ${bonita(c.Pf)}: ${g(c.teo)}.`], [`${fmt(c.teo)} · ${fmt(c.ren / 100)} = `, v('o', g(c.real))]] };
  }
  function rendimientoPct(rng) {
    const c = casoPur(rng), real = Math.round(c.real * 10) / 10, r = real / c.teo * 100;
    return { correcta: `${fmt(r)} %`, _datos: { ec: c.e, A: c.A, P: c.Pf, mm: c.mm, pur: c.pur, real },
      enunciado: ['Se tratan ', v('o', g(c.mm)), ' de una muestra con ', v('h', `${c.pur} %`), ` de ${bonita(c.A)}: ${txt(c.e)}. Se obtienen `, v('o', g(real)), ` de ${bonita(c.Pf)}.`],
      pregunta: ['¿Cuál fue el rendimiento?'], datos: [D.bal, D.nm, D.raz, D.pur, D.renp, masas(c.A, c.Pf)],
      errores: [err('QM-IMPURO', `${fmt(real / c.siPura * 100)} %`, 'Lo real entre lo teórico, bien; pero la teórica se calculó con toda la muestra.'),
        err('QM-DOBLE-PUREZA', `${fmt(real / (c.teo * c.pur / 100) * 100)} %`, 'La teórica ya sale de la parte pura; recortarla otra vez cuenta la pureza dos veces.'),
        err('QM-REND-INV', `${fmt(c.teo / real * 100)} %`, 'Las dos masas son las correctas, pero al revés: lo real va arriba.'),
        err('QM-PCT-MUESTRA', `${fmt(real / c.mm * 100)} %`, 'Dividiste entre la masa de la muestra; se divide entre la masa teórica del producto.')],
      solucion: [[`La parte pura, ${g(c.pura)}, da ${g(c.teo)} teóricos.`], [`${fmt(real)} / ${fmt(c.teo)} · 100 % ≈ `, v('h', `${fmt(r)} %`)]] };
  }
  function muestra(rng) {
    // Todo sale de la masa que se lee, redondeada a centésimos (auditoría, 1 dic: con Cu la muestra no cuadraba en la segunda cifra).
    const c0 = casoPur(rng, false), quiere = Math.round(c0.real * 100) / 100, k = quiere / c0.real;
    const c = Object.assign({}, c0, { mm: c0.mm * k, pura: c0.pura * k, teo: c0.teo * k, real: quiere });
    return { correcta: g(c.mm), _datos: { ec: c.e, A: c.A, P: c.Pf, quiere, pur: c.pur, ren: c.ren },
      enunciado: ['Se quieren obtener ', v('o', g(quiere)), ` de ${bonita(c.Pf)}: ${txt(c.e)}. La muestra tiene `, v('h', `${c.pur} %`), ` de ${bonita(c.A)} y el rendimiento es `, v('h', `${c.ren} %`), '.'],
      pregunta: ['¿Qué masa de muestra hace falta?'], datos: [D.bal, D.nm, D.raz, D.pur, D.ren, masas(c.A, c.Pf)],
      errores: [err('QM-TEORICO', g(c.mm * c.ren / 100), 'La pureza está bien usada, pero falta el rendimiento: hay que empezar con más.'),
        err('QM-IMPURO', g(c.pura), `Ese es el ${bonita(c.A)} puro; la muestra trae impurezas y pesa más.`),
        err('QM-REND-INV', g(c.pura * c.pur / 100 * c.ren / 100), 'Del producto a la muestra se divide entre cada porcentaje, no se multiplica.'),
        err('QM-IMPURO', g(c.pura * c.ren / 100), 'Ese reactivo sale bien por los moles, pero faltan los dos porcentajes: hay que dividir entre cada uno.')],
      solucion: [[`Teórica: ${g(c.teo)}; eso pide ${g(c.pura)} de ${bonita(c.A)} puro.`], [`${fmt(c.pura)} / ${fmt(c.pur / 100)} ≈ `, v('o', g(c.mm))]] };
  }
  // ---- Idea 6: equivalentes ----
  function masaEq(rng) {
    const [f, th, que] = rng.elegir(EQ), M = masaM(f), x = M / th;
    return { correcta: g(x), _datos: { f, th },
      enunciado: [`El ${bonita(f)}, ${que}.`], pregunta: ['¿Cuál es su masa equivalente?'], datos: [D.meq, masas(f)],
      errores: [err('QM-EQ-FIJO', g(M), `Esa es la masa molar: sería la equivalente si θ fuera 1; aquí θ = ${th}.`),
        err('SO15', g(M * th), `θ = ${th} está bien contado, pero se divide.`),
        err('QM-EQ-FIJO', g(M / (th + 1)), `Dividir está bien, pero entre ${th + 1}; aquí se intercambian ${th}.`),
        err('QM-EQ-FIJO', g(th > 1 ? M / (th - 1) : M / 2), `Dividir está bien, pero entre ${th > 1 ? th - 1 : 2}; aquí se intercambian ${th}.`)],
      solucion: [[`θ = ${th}:`], [`${fmt(M)} / ${th} = `, v('i', g(x))]] };
  }
  function numEq(rng) {
    const [f, th, que] = rng.elegir(EQ.filter(x => x[1] > 1)), x = masaM(f) / th, eqs = rng.entero(1, 6) / 2, m = eqs * x;
    return { correcta: `${fmt(eqs)} eq`, _datos: { f, th, m },
      enunciado: ['Se tienen ', v('o', g(m)), ` de ${bonita(f)}, ${que}.`], pregunta: ['¿Cuántos equivalentes son?'], datos: [D.meq, D.neq, masas(f)],
      errores: [err('QM-EQ-FIJO', `${fmt(m / masaM(f))} eq`, `Esos son los moles; un equivalente pesa ${g(x)}.`),
        err('SO15', `${fmt(m / (masaM(f) * th))} eq`, 'Usaste θ, pero la masa equivalente es la molar dividida entre θ.'),
        err('QM-REND-INV', `${fmt(x / m)} eq`, 'Las masas son las correctas, pero al revés: la de la muestra va arriba.'),
        err('QM-EQ-FIJO', `${fmt(eqs * th)} eq`, `Multiplicaste los equivalentes por θ otra vez; θ ya está en la masa equivalente.`)],
      solucion: [[`θ = ${th}: un equivalente pesa ${g(x)}.`], [`${fmt(m)} / ${fmt(x)} = `, v('f', `${fmt(eqs)} eq`)]] };
  }
  function leyEq(rng) {
    const [A, tA, B, tB] = rng.elegir(NEUT), eqs = rng.entero(1, 4) / 2, mA = eqs * masaM(A) / tA, mB = eqs * masaM(B) / tB;
    return { correcta: g(mB), _datos: { A, tA, B, tB, mA },
      enunciado: [`El ${bonita(A)} y el ${bonita(B)} intercambian todos sus H⁺ u OH⁻.`], pregunta: [`¿Qué masa de ${bonita(B)} neutraliza `, v('o', g(mA)), ` de ${bonita(A)}?`], datos: [D.meq, D.neq, D.ley, masas(A, B)],
      errores: [err('QM-EQ-FIJO', g(mA / masaM(A) * masaM(B)), 'Igualaste moles; lo que se iguala son equivalentes.'),
        err('ES4', g(mA), 'Se neutralizan juntos, pero no gramo a gramo.'),
        err('QM-EQ-FIJO', g(mA / masaM(A) * masaM(B) / tB), `La masa equivalente de la base está bien, pero el ácido cede ${tA}, no 1.`),
        err('SO15', g(eqs * masaM(B) * tB), 'Los equivalentes están bien, pero la masa equivalente de la base es M entre θ.')],
      solucion: [[`${g(mA)} de ${bonita(A)} son ${fmt(eqs)} eq; la base aporta los mismos:`], [`${fmt(eqs)} · ${fmt(masaM(B) / tB)} = `, v('o', g(mB))]] };
  }

  const CONSTRUIR = { 'mol-mol': molMol, 'vol-vol': volVol, 'moles-final': molesFinal, 'masa-mol': masaMol, 'masa-masa': masaMasa, 'reactivo-necesario': reactivoNecesario,
    'cual-limita': cualLimita, 'moles-producto': molesProducto, 'moles-sobran': molesSobran, 'masa-producto': masaProducto, 'masa-sobra': masaSobra, balanza,
    'masa-pura': masaPura, 'masa-real': masaReal, 'rendimiento-pct': rendimientoPct, muestra, 'masa-eq': masaEq, 'num-eq': numEq, 'ley-eq': leyEq };
  // Papel (regla 6): las seis ideas, 3 básicos, 3 intermedios y 2 avanzados.
  const PAPEL = { 'papel-1': 'mol-mol', 'papel-2': 'masa-pura', 'papel-3': 'masa-eq', 'papel-4': 'masa-masa', 'papel-5': 'moles-producto', 'papel-6': 'masa-sobra',
    'papel-7': 'balanza', 'papel-8': 'muestra' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS), tipo = fijo || rng.elegir(TIPOS_POR_IDEA[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng);
      if (!o) continue;
      o.errores = o.errores.filter(Boolean);
      const p = cerrar(rng, semilla, tipo, o);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }
  return { id: ID, titulo: 'Estequiometría', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR), BANCO: { RAZON, GASES, MASA, LIM, LIMM, PUR, EQ, NEUT }, masaM, txt };
});
