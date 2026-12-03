/*
 * Generador «Estado gaseoso» (gases-practica), formato "predicciones" (docs/arquitectura.md). Práctica por idea de
 * quimica.gases (docs/etapa11/propuesta-quimica.md §9). Funciona en el navegador (window.Generadores['gases-practica'])
 * y en Node (require).
 *
 * Regla 1 y molde de alternativas (docs/papel-opciones.md): la respuesta y el valor de cada distractor salen del motor de
 * la escena de gases (plantillas/gases/motor.js: estado, cambio, densidad, dalton, graham, encuentro, absoluta,
 * manometrica), llamándolo con el dato que cambia la equivocación típica (°C en vez de K, la manométrica, 22,4 L fuera de
 * las condiciones normales, la masa de un átomo…). La prueba (generador.test.js) rehace cada respuesta aparte, con
 * fracciones exactas a partir de _datos y sin el motor.
 *
 * Tipos por idea (TIPOS_POR_IDEA; nivel 1 un paso, 2 dos pasos, 3 de examen). generar(semilla, { idea }) da solo los de
 * esa idea; sin idea, las seis con el mismo peso.
 *   presion-temperatura  kelvin (1) · absoluta (2) · otra-ciudad (3)
 *   una-condicion        boyle (1) · charles (2) · gay-lussac (2) · general (3)
 *   ecuacion-estado      volumen (1) · masa-tanque (2) · densidad (2) · masa-molar (3) · normales-m3 (3)
 *   presiones-parciales  parcial-moles (1) · parcial-masas (2) · total-estado (2) · recipientes (3)
 *   graham               razon (1) · tiempo (2) · masa-graham (3) · tubo (3)
 *   gas-de-reaccion      volumen-normales (1) · volumen-condiciones (2) · masa-reactivo (2) · aire (3)
 * Colores (los de la unidad): presión naranja, volumen turquesa, temperatura carmín, moles violeta, rapidez verde.
 * Errores: GQ8, GQ10, GQ11, GQ13, GQ20 (docs/investigacion/gases-soluciones-ideas-erroneas.md), ES5, ES14
 * (estequiometria-ideas-erroneas.md), QU2, QU3 y QU4 (unidades-ideas-erroneas.md); los QM- son hipótesis. Cada explicación
 * empieza por lo que el alumno hizo bien y dice qué cambia.
 * Seguridad: los cambios de temperatura son enfriar o dejar al sol; nada invita a calentar recipientes cerrados.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones,
    nodo ? require('../gases/motor.js') : (root.MotorGas || cargarMotor(root)));
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
  // En la app, la práctica carga solo este archivo: si el motor de la escena no está (el alumno no pasó antes por la
  // teoría), se baja aquí mismo, como en fis-dinamica (3 dic).
  function cargarMotor(r) {
    const doc = r.document, actual = doc && doc.currentScript;
    const url = new URL('../gases/motor.js', actual && actual.src ? actual.src : r.location.href).href;
    const x = new XMLHttpRequest();
    x.open('GET', url, false);
    x.send(null);
    if (x.status !== 200 && x.status !== 0) throw new Error('gases-practica: no se pudo cargar el motor de gases');
    const s = doc.createElement('script');
    s.text = `${x.responseText}\n//# sourceURL=${url}`;
    doc.head.appendChild(s);
    if (!r.MotorGas) throw new Error('gases-practica: el motor de gases no se registró');
    return r.MotorGas;
  }
})(typeof self !== 'undefined' ? self : this, function (Azar, P, MG) {
  'use strict';
  const ID = 'gases-practica', UNIDAD = 'quimica.gases';
  const VARS = { o: { nombre: 'presión', color: 'o' }, i: { nombre: 'volumen', color: 'i' }, h: { nombre: 'temperatura', color: 'h' }, f: { nombre: 'moles', color: 'f' }, d: { nombre: 'rapidez', color: 'd' } };
  const v = P.v;
  const R = MG.R, K0 = MG.K0, K = c => c + K0;
  const fmt = (x, d = 2) => { const r = Math.round(x * 10 ** d) / 10 ** d; return String(r).replace('-', '−').replace('.', ','); };
  const atm = x => `${fmt(x)} atm`, L = x => `${fmt(x)} L`, g = x => `${fmt(x)} g`, mol = x => `${fmt(x)} mol`, gL = x => `${fmt(x)} g/L`, gmol = x => `${fmt(x)} g/mol`;
  const veces = x => `${fmt(x)} veces`, seg = x => `${fmt(x)} s`, cm = x => `${fmt(x)} cm`, kel = x => `${fmt(x, 0)} K`;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const bonita = t => String(t).replace(/([A-Za-z)])(\d+)/g, (x, a, d) => a + d.split('').map(c => SUBS[+c]).join(''));
  const MASAS = { H2: 2, He: 4, CH4: 16, NH3: 17, N2: 28, O2: 32, Ar: 40, CO2: 44, SO2: 64, Cl2: 71 };
  const ATOMO = { H2: 1, N2: 14, O2: 16, Cl2: 35.5 };
  const D = {
    k: 'T (en K) = temperatura en °C + 273',
    abs: 'P = P_man + P_atm (presión absoluta = manómetro + presión de afuera)',
    gen: 'P_1 · V_1 / T_1 = P_2 · V_2 / T_2 (la misma cantidad de gas)',
    pv: 'P · V = n · R · T, con R = 0,082 atm·L/(mol·K)',
    nm: 'n = m / M (moles = masa entre masa molar)',
    rho: 'ρ = m / V (densidad: masa entre volumen)',
    cn: 'Condiciones normales: 273 K y 1 atm; ahí 1 mol de gas ideal ocupa 22,4 L',
    m3: '1 m³ = 1000 L',
    x: 'X_A = n_A / n_total (fracción molar)',
    px: 'P_A = X_A · P_total (presión parcial)',
    dal: 'P_total = P_A + P_B + … (ley de Dalton)',
    gra: 'v_1 / v_2 = √(M_2 / M_1), a igual P y T (ley de Graham)',
    tgra: 'Para el mismo volumen de gas, el tiempo de salida es inverso a la rapidez',
    tubo: 'En el mismo tiempo, cada gas avanza en proporción a su rapidez',
    bal: 'La ecuación está balanceada',
    raz: 'n_B = n_A · coef_B / coef_A (A: dato; B: lo buscado; coef: su coeficiente)',
    avo: 'A igual P y T, los volúmenes de los gases siguen la razón de sus moles',
    aire: 'El aire tiene 21 % de O₂ en volumen',
  };
  const masas = (...fs) => `Masas molares (g/mol): ${fs.map(x => `${bonita(x)} ${fmt(MASAS[x] || x)}`).join('; ')}`;

  // ---- Armado (como estequiometria-practica): la correcta, de 3 a 4 errores sin repetir y sin fuga por parecido ----
  const DOC = { GQ8: 'parcial', GQ10: 'parcial', GQ11: 'documentado', GQ13: 'parcial', GQ20: 'documentado', GQ7: 'documentado', GQ9: 'documentado', ES5: 'documentado', ES14: 'parcial', QU2: 'hipotesis', QU3: 'hipotesis', QU4: 'hipotesis' };
  const fuenteDe = id => (/^ES/.test(id) ? 'docs/investigacion/estequiometria-ideas-erroneas.md' : /^QU/.test(id) ? 'docs/investigacion/unidades-ideas-erroneas.md' : 'docs/investigacion/gases-soluciones-ideas-erroneas.md');
  const err = (id, texto, explicacion) => (texto ? { id, clave: texto, texto, explicacion, respaldo: DOC[id] || 'hipotesis', fuente: fuenteDe(id) } : null);
  // Un error solo entra si su valor es un número positivo y finito.
  const errN = (id, x, f, explicacion) => (Number.isFinite(x) && x > 0 ? err(id, f(x), explicacion) : null);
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
    // Escala (docs/papel-opciones.md): un distractor va de 1/20 a 20 veces la correcta; las trampas de unidades (QU), hasta 1000.
    const num = t => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
    const enEscala = e => { const c = num(o.correcta), x = num(e.texto), tope = /^QU/.test(e.id) ? 1000 : 20; return !(c > 0 && x > 0) || (x / c <= tope && c / x <= tope); };
    for (const e of rng.barajar(o.errores)) if (e && e.texto && !/NaN|Infinity|undefined|^−|^0 |^0,00/.test(e.texto) && !vistos.has(e.texto) && enEscala(e)) { vistos.add(e.texto); pool.push(e); }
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

  // ---- Bancos ----
  const CIUDADES = [['Lima', 1], ['Arequipa', 0.75], ['Cajamarca', 0.71], ['Huancayo', 0.67], ['Cusco', 0.66], ['Juliaca', 0.62], ['La Rinconada', 0.53]];
  // Objetos que aguantan de 0,3 a 3 atm de manómetro (punto 10: una pelota de fútbol lleva menos de 1 atm; auditoría, 1 dic).
  const OBJETOS = ['una llanta de auto', 'una llanta de bicicleta', 'un tanque de aire', 'una llanta de moto'];
  const PARES_K = [[27, 327], [27, 127], [7, 287], [77, 427], [47, 367], [27, 54], [17, 307], [-23, 227], [127, 327], [-73, 127], [-3, 267], [57, 387]];
  const GASES_E = ['O2', 'N2', 'CO2', 'CH4', 'SO2', 'NH3', 'H2', 'Cl2'];
  const PT = [[1, 300], [2, 400], [0.5, 250], [3, 300], [1.5, 350], [4, 500], [0.82, 410], [1.64, 328], [2, 273], [0.62, 283]];
  const PARES_G = [['He', 'CH4'], ['H2', 'CH4'], ['CH4', 'SO2'], ['He', 'SO2'], ['H2', 'N2'], ['N2', 'Cl2'], ['He', 'N2'], ['H2', 'O2'], ['He', 'O2'], ['NH3', 'CO2']];
  const RX = [['Zn + 2 HCl → ZnCl₂ + H₂', 'Zn', 65, 'H₂', 1, 1], ['Mg + 2 HCl → MgCl₂ + H₂', 'Mg', 24, 'H₂', 1, 1], ['CaCO₃ → CaO + CO₂', 'CaCO₃', 100, 'CO₂', 1, 1],
    ['2 Al + 6 HCl → 2 AlCl₃ + 3 H₂', 'Al', 27, 'H₂', 2, 3], ['2 H₂O₂ → 2 H₂O + O₂', 'H₂O₂', 34, 'O₂', 2, 1], ['2 KClO₃ → 2 KCl + 3 O₂', 'KClO₃', 122.5, 'O₂', 2, 3],
    ['CaC₂ + 2 H₂O → C₂H₂ + Ca(OH)₂', 'CaC₂', 64, 'C₂H₂', 1, 1], ['MgCO₃ → MgO + CO₂', 'MgCO₃', 84, 'CO₂', 1, 1]];
  const CMB = [['CH₄ + 2 O₂ → CO₂ + 2 H₂O', 'CH₄', 1, 2], ['2 CO + O₂ → 2 CO₂', 'CO', 2, 1], ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 'C₃H₈', 1, 5], ['2 H₂ + O₂ → 2 H₂O', 'H₂', 2, 1], ['2 C₂H₆ + 7 O₂ → 4 CO₂ + 6 H₂O', 'C₂H₆', 2, 7]];
  const COND = [['27 °C y 1 atm', 300, 1], ['Juliaca, a 10 °C y 0,62 atm', 283, 0.62], ['127 °C y 2 atm', 400, 2], ['Arequipa, a 17 °C y 0,75 atm', 290, 0.75]];

  // ---- Idea 1: la presión son choques ----
  function kelvin(rng) {
    const [a, b] = rng.elegir(PARES_K), x = K(b) / K(a);
    return { correcta: veces(x), _datos: { a, b },
      enunciado: ['Un gas pasa de ', v('h', `${fmt(a, 0)} °C`), ' a ', v('h', `${fmt(b, 0)} °C`), '.'], pregunta: ['¿Por cuánto se multiplica su temperatura absoluta?'], datos: [D.k],
      errores: [errN('QU3', b / a, veces, 'Dividir las temperaturas está bien, pero en kelvin, no en °C.'),
        errN('QM-INVERSA', K(a) / K(b), veces, 'Pasaste bien a kelvin, pero la temperatura final va arriba.'),
        errN('QU3', b - a, veces, 'Esa es la diferencia en grados; se pide cuántas veces: se dividen los kelvin.'),
        errN('QU3', (b - 273) > 0 && a - 273 !== 0 ? (b - 273) / (a - 273) : -1, veces, 'Bien que hay que usar 273, pero se suma, no se resta.')],
      solucion: [[`En kelvin: ${K(a)} K y ${K(b)} K.`], [`${K(b)} / ${K(a)} ≈ `, v('h', veces(x))]] };
  }
  function absoluta(rng) {
    const [ciu, pa] = rng.elegir(CIUDADES), ob = rng.elegir(OBJETOS), man = rng.entero(3, 30) / 10, Pa = MG.absoluta(man, pa);
    return { correcta: atm(Pa), _datos: { man, pa },
      enunciado: [`En ${ciu}, con ${pa === 1 ? '' : 'unos '}${fmt(pa)} atm afuera, el manómetro de ${ob} marca `, v('o', atm(man)), '.'], pregunta: ['¿Cuál es la presión absoluta del aire de adentro?'], datos: [D.abs],
      errores: [errN('GQ8', man, atm, 'Leíste bien el manómetro, pero marca solo lo que pasa a la presión de afuera: falta sumarla.'),
        errN('GQ8', man - pa, atm, 'Bien que usas la presión de afuera, pero se suma, no se resta.'),
        errN('GQ8', pa !== 1 ? man + 1 : -1, atm, `Sumar la de afuera está bien, pero en ${ciu} es ${fmt(pa)} atm, no 1 atm.`),
        errN('GQ8', man * pa, atm, 'Usaste los dos números correctos, pero la presión absoluta es una suma, no un producto.')],
      solucion: [['Absoluta = manómetro + presión de afuera:'], [`${fmt(man)} + ${fmt(pa)} = `, v('o', atm(Pa))]] };
  }
  function otraCiudad(rng) {
    const ob = rng.elegir(OBJETOS), [c1, p1] = CIUDADES[0], [c2, p2] = rng.elegir(CIUDADES.slice(1)), man1 = rng.entero(5, 25) / 10, Pa = MG.absoluta(man1, p1), man2 = MG.manometrica(Pa, p2);
    return { correcta: atm(man2), _datos: { man1, p1, p2 },
      enunciado: [`En ${c1}, con 1 atm afuera, el manómetro de ${ob} marca `, v('o', atm(man1)), `. Sin perder aire ni cambiar su tamaño ni su temperatura, se lleva a ${c2}, con unos ${fmt(p2)} atm afuera.`],
      pregunta: [`¿Qué marca el manómetro en ${c2}?`], datos: [D.abs],
      errores: [errN('GQ8', man1, atm, 'Es cierto que el aire de adentro no cambió. Pero el manómetro mide contra la presión de afuera, que en la sierra es menor.'),
        errN('GQ8', Pa, atm, `La absoluta, ${atm(Pa)}, está bien; falta restarle la presión de afuera de ${c2}.`),
        errN('GQ8', man1 * p2, atm, 'Bien que la presión de afuera cambia, pero no se multiplica: se pasa por la absoluta.'),
        errN('GQ8', man1 - (p1 - p2), atm, 'Bien que algo cambia con la ciudad, pero al revés: con menos presión afuera, el manómetro marca más.')],
      solucion: [[`Adentro hay ${fmt(man1)} + 1 = ${atm(Pa)} absolutas, en las dos ciudades.`], [`En ${c2}: ${fmt(Pa)} − ${fmt(p2)} = `, v('o', atm(man2))]] };
  }
  // ---- Idea 2: una condición a la vez ----
  function boyle(rng) {
    const p1 = rng.elegir([0.5, 0.8, 1, 1.2, 1.5, 2, 3]), v1 = rng.entero(2, 12), v2 = rng.elegir([1, 2, 3, 4, 5, 6, 8].filter(x => x !== v1)), mmHg = rng.entero(0, 2) === 0;
    const p2 = MG.cambio({ P: p1, V: v1, T: 1 }, { V: v2 }, 'P').P, f = mmHg ? x => `${fmt(x * 760, 1)} mmHg` : atm;
    return { correcta: f(p2), _datos: { p1, v1, v2 },
      enunciado: ['Un gas a temperatura fija pasa de ', v('i', L(v1)), ' a ', v('i', L(v2)), '. Estaba a ', v('o', f(p1)), '.'], pregunta: ['¿Qué presión tiene ahora?'], datos: mmHg ? [D.gen, '1 atm = 760 mmHg'] : [D.gen],
      errores: [errN('QM-BOYLE-DIRECTA', p1 * v2 / v1, f, 'La razón de volúmenes está bien, pero al revés: si el volumen baja, la presión sube.'),
        errN('QM-P-FIJA', p1, f, 'Es cierto que la temperatura no cambia, pero con otro volumen la presión sí cambia.'),
        errN('QM-RESTA', mmHg ? -1 : p1 + v1 - v2, f, 'Bien que la presión cambia con el volumen, pero no se suman ni restan litros: se conserva P·V.'),
        errN('QM-BOYLE-DIRECTA', p1 * v1 / (v1 + v2), f, 'Bien que se usa P·V, pero se divide entre el volumen nuevo, no entre la suma de los dos.')],
      solucion: [['Boyle: con T fija, P·V no cambia.'], [`${fmt(mmHg ? p1 * 760 : p1, 0)} · ${v1} / ${v2} = `, v('o', f(p2))]] };
  }
  function charlesGay(rng, gay) {
    // El tanque rígido solo se enfría o se deja al sol: de −23 °C a 47 °C (auditoría, 1 dic: «al sol llega a 227 °C» no es creíble
    // y presentaba calentar un recipiente cerrado). El globo de Charles conserva su rango.
    const x1 = rng.entero(2, 8), c1 = rng.elegir(gay ? [-3, 7, 17, 27, 37, 47] : [-23, -13, -3, 7, 17, 27, 47, 77, 127]),
      c2 = rng.elegir((gay ? [-23, -13, -3, 7, 17, 27, 37, 47] : [-23, 7, 37, 87, 127, 177, 227]).filter(c => c !== c1 && c !== 0)), x2 = x1 * K(c2) / K(c1);
    const f = gay ? atm : L, col = gay ? 'o' : 'i';
    return { correcta: f(x2), _datos: { x1, c1, c2 },
      enunciado: gay ? ['Un tanque rígido tiene gas a ', v('o', atm(x1)), ' y ', v('h', `${fmt(c1, 0)} °C`), `. ${c2 > c1 ? 'Al sol' : 'Al enfriarse'} llega a `, v('h', `${fmt(c2, 0)} °C`), '.'] : ['Un globo, con la presión fija, tiene ', v('i', L(x1)), ' a ', v('h', `${fmt(c1, 0)} °C`), ' y pasa a ', v('h', `${fmt(c2, 0)} °C`), '.'],
      pregunta: [gay ? '¿Qué presión absoluta tiene ahora?' : '¿Qué volumen tiene ahora?'], datos: [D.gen, D.k],
      errores: [errN('QU3', c1 !== 0 ? x1 * c2 / c1 : -1, f, 'La razón de temperaturas está bien, pero va en kelvin, no en °C.'),
        errN('QM-INVERSA', x1 * K(c1) / K(c2), f, 'Pasaste bien a kelvin, pero la razón va al revés.'),
        errN(gay ? 'GQ7' : 'GQ20', x1, f, gay ? 'Así sería con un émbolo libre; el tanque es rígido y lo que cambia es su presión.' : 'Así sería en un recipiente rígido; el globo se estira y lo que cambia es su volumen.'),
        errN('QU3', x1 + (c2 - c1) / 100, f, 'Bien que sube o baja con la temperatura, pero en proporción a los kelvin, no sumando grados.')],
      solucion: [[`${gay ? 'Gay-Lussac' : 'Charles'}, en kelvin: ${K(c1)} K y ${K(c2)} K.`], [`${x1} · ${K(c2)} / ${K(c1)} ≈ `, v(col, f(x2))]] };
  }
  function general(rng) {
    const v1 = rng.entero(2, 12), p1 = rng.elegir([1, 1.5, 2, 3]), c1 = rng.elegir([-23, 7, 27, 127]), p2 = rng.elegir([0.5, 1, 2, 4].filter(x => x !== p1)), c2 = rng.elegir([-73, 27, 87, 177, 227].filter(c => c !== c1));
    const v2 = MG.cambio({ P: p1, V: v1, T: K(c1) }, { P: p2, T: K(c2) }, 'V').V;
    return { correcta: L(v2), _datos: { v1, p1, c1, p2, c2 },
      enunciado: ['Un gas ocupa ', v('i', L(v1)), ' a ', v('o', atm(p1)), ' y ', v('h', `${fmt(c1, 0)} °C`), '.'], pregunta: ['¿Qué volumen ocupa la misma cantidad de gas a ', v('o', atm(p2)), ' y ', v('h', `${fmt(c2, 0)} °C`), '?'], datos: [D.gen, D.k],
      errores: [errN('QU3', c1 !== 0 ? v1 * p1 / p2 * c2 / c1 : -1, L, 'La ley general está bien elegida, pero las temperaturas van en kelvin.'),
        errN('QM-INVERSA', v1 * p2 / p1 * K(c2) / K(c1), L, 'La temperatura está bien usada, pero la razón de presiones va al revés.'),
        errN('QM-UNA-SOLA', v1 * K(c2) / K(c1), L, 'Corregiste bien la temperatura, pero también cambió la presión.'),
        errN('QM-UNA-SOLA', v1 * p1 / p2, L, 'Corregiste bien la presión, pero también cambió la temperatura.')],
      solucion: [[`En kelvin: ${K(c1)} K y ${K(c2)} K. V₂ = V₁ · (P₁/P₂) · (T₂/T₁):`], [`${v1} · ${fmt(p1)}/${fmt(p2)} · ${K(c2)}/${K(c1)} ≈ `, v('i', L(v2))]] };
  }
  // ---- Idea 3: cuánto ocupa un mol ----
  function gasPT(rng) { const gs = rng.elegir(GASES_E), [Pp, T] = rng.elegir(PT); return { gs, M: MASAS[gs], Pp, T }; }
  function volumen(rng) {
    const { gs, M, Pp, T } = gasPT(rng), m = M * rng.entero(1, 6) / 2, n = m / M, V = MG.estado({ n, T, P: Pp }).V;
    return { correcta: L(V), _datos: { m, M, P: Pp, T },
      enunciado: ['Se tienen ', `${fmt(m)} g de ${bonita(gs)} a `, v('o', atm(Pp)), ' y ', v('h', `${fmt(T - K0, 0)} °C`), '.'], pregunta: ['¿Qué volumen ocupan?'], datos: [D.pv, D.k, D.nm, masas(gs)],
      errores: [errN('ES5', n * 22.4, L, 'Los moles están bien, pero 22,4 L por mol vale solo a 273 K y 1 atm.'),
        errN('QU3', T - K0 > 0 ? MG.estado({ n, T: T - K0, P: Pp }).V : -1, L, 'Moles y ecuación bien; la temperatura va en kelvin.'),
        errN('GQ10', MG.estado({ n: m, T, P: Pp }).V, L, 'La ecuación está bien despejada, pero en ella van moles, no gramos.'),
        errN('QM-PV-DESPEJE', Pp !== 1 ? n * R * T * Pp : -1, L, 'Moles y kelvin bien; al despejar V, la presión divide.'),
        errN('GQ13', ATOMO[gs] ? MG.estado({ n: m / ATOMO[gs], T, P: Pp }).V : -1, L, `La ecuación está bien, pero el ${bonita(gs)} tiene dos átomos: ${M} g/mol, no ${ATOMO[gs]}.`)],
      solucion: [[`${fmt(m)} g son ${fmt(n)} mol; en kelvin, ${T} K.`], [`V = ${fmt(n)} · 0,082 · ${T} / ${fmt(Pp)} ≈ `, v('i', L(V))]] };
  }
  function masaTanque(rng) {
    const { gs, M, Pp, T } = gasPT(rng), V = rng.entero(2, 12) * 4.1 / 2, n = MG.estado({ P: Pp, V, T }).n, m = n * M, man = rng.entero(0, 1) === 1 && Pp > 1;
    return { correcta: g(m), _datos: { V, M, P: Pp, T },
      enunciado: [`Un tanque de `, v('i', L(V)), ` tiene ${bonita(gs)} a `, v('h', `${fmt(T - K0, 0)} °C`), man ? '. En Lima, su manómetro marca ' : ' y ', v('o', atm(man ? Pp - 1 : Pp)), man ? '.' : ' de presión absoluta.'],
      pregunta: ['¿Qué masa de gas contiene?'], datos: man ? [D.pv, D.k, D.abs, D.nm, masas(gs)] : [D.pv, D.k, D.nm, masas(gs)],
      errores: [errN('ES5', V / 22.4 * M, g, 'Pasar a moles y a gramos está bien, pero 22,4 L por mol vale solo a 273 K y 1 atm.'),
        errN('QU3', T - K0 > 0 ? MG.estado({ P: Pp, V, T: T - K0 }).n * M : -1, g, 'El camino está bien; la temperatura va en kelvin.'),
        errN('QM-SIN-M', n, x => `${fmt(x)} g`, 'Esos son los moles, bien calculados; falta multiplicar por la masa molar.'),
        errN('GQ13', ATOMO[gs] ? n * ATOMO[gs] : -1, g, `Los moles están bien, pero el ${bonita(gs)} pesa ${M} g/mol, no ${ATOMO[gs]}.`),
        errN('GQ8', man ? MG.estado({ P: Pp - 1, V, T }).n * M : -1, g, 'El camino está bien, pero en la ecuación va la presión absoluta: manómetro más 1 atm.')],
      solucion: [[man ? `Presión absoluta: ${fmt(Pp - 1)} + 1 = ${atm(Pp)}; en kelvin, ${T} K.` : `En kelvin, ${T} K.`], [`n = ${fmt(Pp)} · ${fmt(V)} / (0,082 · ${T}) ≈ ${mol(n)}; m ≈ `, g(m)]] };
  }
  function densidad(rng) {
    const { gs, M, Pp, T } = gasPT(rng), d = MG.densidad({ P: Pp, M, T });
    return { correcta: gL(d), _datos: { M, P: Pp, T },
      enunciado: [`Se tiene ${bonita(gs)} a `, v('o', atm(Pp)), ' y ', v('h', `${fmt(T - K0, 0)} °C`), '.'], pregunta: ['¿Cuál es su densidad?'], datos: [D.pv, D.k, D.nm, D.rho, masas(gs)],
      errores: [errN('ES5', M / 22.4, gL, 'Masa molar entre volumen de un mol está bien pensado, pero 22,4 L vale solo a 273 K y 1 atm.'),
        errN('GQ13', ATOMO[gs] ? MG.densidad({ P: Pp, M: ATOMO[gs], T }) : -1, gL, `La fórmula está bien, pero el ${bonita(gs)} pesa ${M} g/mol, no ${ATOMO[gs]}.`),
        errN('QM-PV-DESPEJE', R * T / (Pp * M), gL, 'Los números son los correctos, pero la fórmula va al revés: ρ = PM/RT.'),
        errN('QU3', T - K0 > 0 ? MG.densidad({ P: Pp, M, T: T - K0 }) : -1, gL, 'La fórmula está bien; la temperatura va en kelvin.'),
        errN('QM-SIN-P', Pp !== 1 ? M / (R * T) : -1, gL, 'Masa molar y kelvin bien, pero falta la presión, que multiplica.')],
      solucion: [['ρ = P·M / (R·T):'], [`${fmt(Pp)} · ${M} / (0,082 · ${T}) ≈ `, gL(d)]] };
  }
  function masaMolar(rng) {
    const { M, Pp, T } = gasPT(rng), dv = Math.round(MG.densidad({ P: Pp, M, T }) * 1000) / 1000, Mx = MG.masaMolarDesdeDensidad(dv, Pp, T);
    return { correcta: gmol(Mx), _datos: { d: dv, P: Pp, T },
      enunciado: [`Un gas tiene una densidad de ${fmt(dv, 3)} g/L a `, v('o', atm(Pp)), ' y ', v('h', `${fmt(T - K0, 0)} °C`), '.'], pregunta: ['¿Cuál es su masa molar?'], datos: [D.pv, D.k, D.nm, D.rho],
      errores: [errN('ES5', dv * 22.4, gmol, 'Multiplicar la densidad por el volumen de un mol está bien pensado, pero 22,4 L es solo a 273 K y 1 atm.'),
        errN('QM-PV-DESPEJE', Pp / (dv * R * T), gmol, 'Los datos son los correctos, pero el despeje va al revés: M = ρRT/P.'),
        errN('QM-SIN-P', Pp !== 1 ? dv * R * T : -1, gmol, 'Bien el producto ρRT; falta dividir entre la presión.'),
        errN('QU3', T - K0 > 0 ? dv * R * (T - K0) / Pp : -1, gmol, 'El despeje está bien; la temperatura va en kelvin.')],
      solucion: [['M = ρ·R·T / P:'], [`${fmt(dv, 3)} · 0,082 · ${T} / ${fmt(Pp)} ≈ `, gmol(Mx)]] };
  }
  function normalesM3(rng) {
    const gs = rng.elegir(GASES_E), M = MASAS[gs], nm = rng.entero(1, 9) * 5, V3 = nm * 22.4 / 1000, m = nm * M;
    return { correcta: g(m), _datos: { V3, M },
      enunciado: ['Se tienen ', v('i', `${fmt(V3, 3)} m³`), ` de ${bonita(gs)} en condiciones normales.`], pregunta: ['¿Qué masa de gas es?'], datos: [D.cn, D.m3, D.nm, masas(gs)],
      errores: [errN('QU2', V3 / 22.4 * M, g, 'El camino por los moles está bien, pero 1 m³ son 1000 L.'),
        errN('QM-SIN-M', nm, x => `${fmt(x)} g`, 'Esos son los moles, bien calculados; falta multiplicar por la masa molar.'),
        errN('QM-INVERSA', 22.4 / (V3 * 1000) * M, g, 'Pasaste bien a litros, pero los moles son los litros entre 22,4.'),
        errN('GQ13', ATOMO[gs] ? nm * ATOMO[gs] : -1, g, `Los moles están bien, pero el ${bonita(gs)} pesa ${M} g/mol, no ${ATOMO[gs]}.`),
        errN('QU2', m / 10, g, 'El camino por los moles está bien, pero 1 m³ son 1000 L, no 100 L.'),
        errN('QM-T-AMBIENTE', V3 * 1000 / (R * 300) * M, g, 'Pasar a litros y a moles está bien, pero en condiciones normales cada mol ocupa 22,4 L, a 273 K.')],
      solucion: [[`${fmt(V3, 3)} m³ = ${fmt(V3 * 1000, 1)} L = ${nm} mol.`], [`${nm} · ${M} = `, g(m)]] };
  }
  // ---- Idea 4: Dalton y Amagat ----
  function dosGases(rng) { const [a, b] = rng.elegir([['N2', 'O2'], ['CH4', 'CO2'], ['He', 'Ar'], ['H2', 'N2'], ['O2', 'He'], ['SO2', 'N2'], ['CO2', 'H2']]); return rng.entero(0, 1) ? [a, b] : [b, a]; }
  function parcialMoles(rng) {
    const [a, b] = dosGases(rng), na = rng.entero(1, 6), nb = rng.entero(1, 6), Pt = rng.elegir([1, 1.5, 2, 3, 4, 5]), d = MG.dalton([{ gas: a, n: na }, { gas: b, n: nb }], Pt), x = d.gases[a].P;
    return { correcta: atm(x), _datos: { na, nb, Pt },
      enunciado: ['Una mezcla tiene ', v('f', mol(na)), ` de ${bonita(a)} y `, v('f', mol(nb)), ` de ${bonita(b)}, a `, v('o', atm(Pt)), '.'], pregunta: [`¿Cuál es la presión parcial del ${bonita(a)}?`], datos: [D.x, D.px],
      errores: [errN('QM-DALTON-FRACCION', d.gases[b].P, atm, `La fórmula está bien, pero esa es la parcial del ${bonita(b)}.`),
        errN('QM-DALTON-MITAD', na !== nb ? Pt / 2 : -1, atm, 'Partes iguales solo si hubiera los mismos moles de cada gas.'),
        errN('QM-DALTON-FRACCION', na / nb * Pt, atm, 'Los moles del gas van arriba, bien; abajo va el total de moles.'),
        errN('QM-DALTON-TOTAL', na * Pt, atm, 'Bien que se multiplica por la total, pero con la fracción molar, no con los moles.')],
      solucion: [[`El ${bonita(a)} es ${na} de ${na + nb} moles.`], [`${na}/${na + nb} · ${fmt(Pt)} ≈ `, v('o', atm(x))]] };
  }
  function parcialMasas(rng) {
    const [a, b] = dosGases(rng), ma = MASAS[a] * rng.entero(1, 4) / 2, mb = MASAS[b] * rng.entero(1, 4) / 2, Pt = rng.elegir([2, 3, 4, 6]), d = MG.dalton([{ gas: a, masa: ma }, { gas: b, masa: mb }], Pt), x = d.gases[a].P;
    return { correcta: atm(x), _datos: { ma, mb, Ma: MASAS[a], Mb: MASAS[b], Pt },
      enunciado: [`Una mezcla tiene ${fmt(ma)} g de ${bonita(a)} y ${fmt(mb)} g de ${bonita(b)}, a `, v('o', atm(Pt)), '.'], pregunta: [`¿Cuál es la presión parcial del ${bonita(a)}?`], datos: [D.nm, D.x, D.px, masas(a, b)],
      errores: [errN('GQ10', ma / (ma + mb) * Pt, atm, 'La parcial es una fracción de la total, bien; pero la fracción va con moles, no con gramos.'),
        errN('QM-DALTON-FRACCION', d.gases[b].P, atm, `El camino por los moles está bien, pero esa es la parcial del ${bonita(b)}.`),
        errN('QM-DALTON-MITAD', Pt / 2, atm, 'Partes iguales solo si los dos gases tuvieran los mismos moles.'),
        errN('GQ13', ATOMO[a] ? MG.dalton([{ gas: ATOMO[a], masa: ma }, { gas: b, masa: mb }], Pt).gases[String(ATOMO[a])].P : -1, atm, `El camino está bien, pero el ${bonita(a)} pesa ${MASAS[a]} g/mol, no ${ATOMO[a]}.`)],
      solucion: [[`Moles: ${fmt(d.gases[a].n)} de ${bonita(a)} y ${fmt(d.gases[b].n)} de ${bonita(b)}.`], [`${fmt(d.gases[a].n)}/${fmt(d.nTotal)} · ${Pt} ≈ `, v('o', atm(x))]] };
  }
  function totalEstado(rng) {
    const [a, b] = dosGases(rng), na = rng.entero(1, 5) / 10, nb = rng.entero(1, 5) / 10, V = rng.elegir([2.05, 4.1, 8.2]), T = rng.elegir([250, 300, 400, 500]), Pt = MG.estado({ n: na + nb, V, T }).P;
    return { correcta: atm(Pt), _datos: { na, nb, V, T },
      enunciado: ['Un frasco de ', v('i', L(V)), ' tiene ', v('f', mol(na)), ` de ${bonita(a)} y `, v('f', mol(nb)), ` de ${bonita(b)} a `, v('h', kel(T)), '.'], pregunta: ['¿Cuál es la presión total?'], datos: [D.pv, D.dal],
      errores: [errN('QM-DALTON-TOTAL', MG.estado({ n: na, V, T }).P, atm, `La ecuación está bien, pero solo con el ${bonita(a)}: para la total cuentan los dos gases.`),
        errN('QM-DALTON-MITAD', Pt / 2, atm, 'Los moles se suman bien, pero no se divide entre dos.'),
        errN('QM-PV-DESPEJE', (na + nb) * R * T * V, atm, 'Sumaste bien los moles; al despejar P, el volumen divide.'),
        errN('QM-DALTON-TOTAL', na * nb * R * T / V, atm, 'La ecuación está bien, pero los moles de una mezcla se suman, no se multiplican.')],
      solucion: [[`Para la total cuentan ${fmt(na + nb)} mol.`], [`P = ${fmt(na + nb)} · 0,082 · ${T} / ${fmt(V)} ≈ `, v('o', atm(Pt))]] };
  }
  function recipientes(rng) {
    const va = rng.entero(1, 6), pa = rng.entero(1, 6), vb = rng.entero(1, 6), pb = rng.entero(1, 6), Vt = va + vb, Pt = MG.cambio({ P: pa, V: va, T: 1 }, { V: Vt }, 'P').P + MG.cambio({ P: pb, V: vb, T: 1 }, { V: Vt }, 'P').P;
    return { correcta: atm(Pt), _datos: { va, pa, vb, pb },
      enunciado: ['Un recipiente de ', v('i', L(va)), ' con O₂ a ', v('o', atm(pa)), ' se conecta con otro de ', v('i', L(vb)), ' con N₂ a ', v('o', atm(pb)), ', a la misma temperatura.'], pregunta: ['¿Qué presión total queda?'], datos: [D.gen, D.dal],
      errores: [errN('QM-SUMA-P', pa + pb, atm, 'Sumar presiones está bien, pero después de que cada gas se reparte en el volumen total.'),
        errN('QM-DALTON-MITAD', pa !== pb ? (pa + pb) / 2 : -1, atm, 'Un promedio no mira los volúmenes: cada gas se reparte según el suyo.'),
        errN('QM-DALTON-TOTAL', pa * va / Vt, atm, 'Repartir el O₂ en todo el volumen está bien; falta sumar lo del N₂.'),
        errN('QM-SUMA-P', pa * va + pb * vb, atm, 'Bien la suma de P·V, pero falta dividir entre el volumen total.')],
      solucion: [[`Cada gas se reparte en ${Vt} L (Boyle) y se suman las parciales.`], [`${pa}·${va}/${Vt} + ${pb}·${vb}/${Vt} ≈ `, v('o', atm(Pt))]] };
  }
  // ---- Idea 5: Graham ----
  function par(rng) { const [a, b] = rng.elegir(PARES_G); return { a, b, Ma: MASAS[a], Mb: MASAS[b] }; }
  function razon(rng) {
    const { a, b, Ma, Mb } = par(rng), r = MG.graham(Ma, Mb);
    return { correcta: veces(r), _datos: { Ma, Mb },
      enunciado: [`A igual P y T, el ${bonita(a)} (${Ma} g/mol) y el ${bonita(b)} (${Mb} g/mol) escapan por el mismo agujero.`], pregunta: [`¿Cuántas veces más rápido escapa el ${bonita(a)}?`], datos: [D.gra],
      errores: [errN('QM-GRAHAM-SIN-RAIZ', Mb / Ma, veces, 'Dividir las masas está bien; falta la raíz.'),
        errN('GQ11', 1 / r, veces, `La raíz está bien, pero al revés: el ${bonita(a)}, más liviano, es el más rápido.`),
        errN('QM-GRAHAM-SIN-RAIZ', Mb / Ma / 2, veces, 'Dividir entre 2 no es sacar la raíz.'),
        errN('QM-GRAHAM-SIN-RAIZ', Math.sqrt(Mb - Ma), veces, 'Bien la raíz, pero de la razón de las masas, no de su diferencia.')],
      solucion: [['La masa del más lento va arriba, dentro de la raíz:'], [`√(${Mb}/${Ma}) ≈ `, v('d', veces(r))]] };
  }
  function tiempo(rng) {
    const { a, b, Ma, Mb } = par(rng), r = MG.graham(Ma, Mb), tb = rng.entero(3, 12) * 10, ta = tb / r;
    return { correcta: seg(ta), _datos: { Ma, Mb, tb },
      enunciado: [`Un volumen de ${bonita(b)} (${Mb} g/mol) tarda ${tb} s en salir por un agujero.`], pregunta: [`¿Cuánto tarda el mismo volumen de ${bonita(a)} (${Ma} g/mol), a igual P y T?`], datos: [D.gra, D.tgra],
      errores: [errN('QM-TIEMPO-INV', tb * r, seg, `La razón está bien, pero el ${bonita(a)} va más rápido: tarda menos.`),
        errN('QM-GRAHAM-SIN-RAIZ', tb * Ma / Mb, seg, 'Bien que el tiempo baja, pero con la raíz de la razón de masas.'),
        errN('GQ9', tb, seg, 'Es cierto que están a la misma temperatura, pero el más liviano sale antes.'),
        errN('QM-GRAHAM-SIN-RAIZ', tb / 2, seg, 'Bien que baja, pero dividir entre 2 no es dividir entre la raíz.')],
      solucion: [[`El ${bonita(a)} va √(${Mb}/${Ma}) ≈ ${fmt(r)} veces más rápido:`], [`${tb} / ${fmt(r)} ≈ `, seg(ta)]] };
  }
  function masaGraham(rng) {
    const [ref, q] = rng.elegir([['He', 2], ['He', 3], ['He', 4], ['H2', 2], ['H2', 3], ['H2', 4], ['CH4', 2], ['O2', 2], ['N2', 2]]), Mr = MASAS[ref], Mx = Mr * q * q;
    return { correcta: gmol(Mx), _datos: { Mr, q },
      enunciado: [`Un gas X escapa ${q} veces más lento que el ${bonita(ref)} (${Mr} g/mol), a igual P y T.`], pregunta: ['¿Cuál es la masa molar de X?'], datos: [D.gra],
      errores: [errN('QM-GRAHAM-SIN-RAIZ', Mr * q, gmol, `Bien que X es más pesado; la razón de masas es ${q}², no ${q}.`),
        errN('GQ11', Mr / (q * q), gmol, 'Elevaste bien al cuadrado; si X es más lento, es más pesado: se multiplica.'),
        errN('QM-GRAHAM-SIN-RAIZ', Mr * q * q * q, gmol, 'Bien que se multiplica, pero se eleva al cuadrado, no al cubo.'),
        errN('QM-GRAHAM-SIN-RAIZ', Mr * Math.sqrt(q), gmol, 'Bien que X es más pesado, pero se eleva al cuadrado, no se saca raíz.')],
      solucion: [[`La razón de masas es la de rapideces al cuadrado: ${q}² = ${q * q}.`], [`${Mr} · ${q * q} = `, gmol(Mx)]] };
  }
  function tubo(rng) {
    const { a, b, Ma, Mb } = par(rng), Lt = rng.elegir([60, 90, 100, 120, 150]), e = MG.encuentro(Lt, Ma, Mb);
    return { correcta: cm(e.desde1), _datos: { Ma, Mb, L: Lt },
      enunciado: [`En un tubo de ${Lt} cm entran ${bonita(a)} (${Ma} g/mol) por un extremo y ${bonita(b)} (${Mb} g/mol) por el otro, a la vez.`], pregunta: [`¿A qué distancia del extremo del ${bonita(a)} se encuentran?`], datos: [D.gra, D.tubo],
      errores: [errN('GQ11', e.invertido, cm, `El reparto está bien, pero al revés: el ${bonita(a)}, más liviano, avanza más.`),
        errN('QM-GRAHAM-SIN-RAIZ', e.sinRaiz, cm, 'Bien que el más liviano avanza más, pero en proporción a la raíz de la razón de masas.'),
        errN('GQ9', Lt / 2, cm, 'Es cierto que salen a la vez, pero no avanzan igual.'),
        errN('QM-TUBO-RAZON', Lt * (e.razon - 1) / e.razon, cm, 'Bien la razón de rapideces, pero el tubo se reparte en razón + 1 partes.')],
      solucion: [[`El ${bonita(a)} va ${fmt(e.razon)} veces más rápido: avanza ${fmt(e.razon)} partes de ${fmt(e.razon + 1)}.`], [`${Lt} · ${fmt(e.razon)}/${fmt(e.razon + 1)} ≈ `, cm(e.desde1)]] };
  }
  // ---- Idea 6: el gas de una reacción ----
  const masaDe = A => `Masas molares (g/mol): ${A[1]} ${fmt(A[2])}`;
  function volNormales(rng, cond) {
    const [ec, A, MA, G, cA, cG] = rng.elegir(RX), nA = rng.entero(1, 6) / (cA === 2 ? 2 : 4) * cA, m = nA * MA, nG = nA * cG / cA;
    const [ct, T, Pc] = cond ? rng.elegir(COND) : ['condiciones normales', 273, 1], Vm = cond ? R * T / Pc : 22.4, V = nG * Vm;
    if (!cond && nG === 1) return null;   // 22,4 L sería la línea de Datos: otro caso
    return { correcta: L(V), _datos: { cA, cG, MA, m, T: cond ? T : null, P: cond ? Pc : null },
      enunciado: [`En ${ec}, reaccionan ${fmt(m)} g de ${A}.`], pregunta: [`¿Qué volumen de ${G} se forma, medido en ${ct}?`], datos: cond ? [D.bal, D.nm, D.raz, D.pv, D.k, masaDe([ec, A, MA])] : [D.bal, D.nm, D.raz, D.cn, masaDe([ec, A, MA])],
      errores: [errN('ES5', cond ? nG * 22.4 : -1, L, 'Los moles de gas están bien, pero 22,4 L por mol vale solo a 273 K y 1 atm.'),
        errN('QM-T-AMBIENTE', cond ? -1 : nG * R * 300, L, 'Los moles están bien, pero las condiciones normales son 273 K, no 300 K.'),
        errN('ES14', cG !== cA ? nA * Vm : -1, L, `El paso a volumen está bien, pero con los moles de ${A}: la ecuación pone ${cG} ${G} por cada ${cA}.`),
        errN('QM-RAZON-INV', cG !== cA ? nA * cA / cG * Vm : -1, L, 'Usaste los coeficientes, pero al revés: el gas que buscas va arriba.'),
        errN('QU3', cond && T - K0 > 0 ? nG * R * (T - K0) / Pc : -1, L, 'Moles y ecuación bien; la temperatura va en kelvin.'),
        errN('QM-PV-DESPEJE', cond && Pc !== 1 ? nG * R * T * Pc : -1, L, 'Moles y kelvin bien; al despejar V, la presión divide.'),
        errN('GQ10', cond ? -1 : m * 22.4, L, 'El 22,4 multiplica moles, no gramos.')],
      solucion: [[`${fmt(m)} g son ${fmt(nA)} mol de ${A}, que dan ${fmt(nG)} mol de ${G}.`], [cond ? `V = ${fmt(nG)} · 0,082 · ${T} / ${fmt(Pc)} ≈ ` : `V = ${fmt(nG)} · 22,4 ≈ `, v('i', L(V))]] };
  }
  function masaReactivo(rng) {
    const [ec, A, MA, G, cA, cG] = rng.elegir(RX), nG = rng.entero(1, 8) / 4 * cG, V = nG * 22.4, nA = nG * cA / cG, m = nA * MA;
    return { correcta: g(m), _datos: { cA, cG, MA, V },
      enunciado: [`En ${ec}, se recogieron `, v('i', L(V)), ` de ${G} en condiciones normales.`], pregunta: [`¿Qué masa de ${A} reaccionó?`], datos: [D.bal, D.nm, D.raz, D.cn, masaDe([ec, A, MA])],
      errores: [errN('QM-SIN-M', nA, x => `${fmt(x)} g`, `Esos son los moles de ${A}; falta multiplicar por ${MA} g/mol.`),
        errN('ES14', cG !== cA ? nG * MA : -1, g, `Bien el paso a moles, pero la ecuación pone ${cA} ${A} por cada ${cG} ${G}.`),
        errN('QM-RAZON-INV', cG !== cA ? nG * cG / cA * MA : -1, g, 'Usaste los coeficientes, pero al revés.'),
        errN('GQ10', V * MA, g, 'Bien la masa molar, pero los litros no son moles: primero entre 22,4.'),
        errN('QM-T-AMBIENTE', V / (R * 300) * cA / cG * MA, g, 'El camino está bien, pero las condiciones normales son 273 K, no 300 K.')],
      solucion: [[`${fmt(V)} L son ${fmt(nG)} mol de ${G}; dan ${fmt(nA)} mol de ${A}.`], [`${fmt(nA)} · ${fmt(MA)} ≈ `, g(m)]] };
  }
  function aire(rng) {
    const [ec, C, cC, cO] = rng.elegir(CMB), VC = rng.entero(2, 8) * 5, VO = VC * cO / cC, Va = VO / 0.21;
    return { correcta: L(Va), _datos: { cC, cO, VC },
      enunciado: [`En ${ec}, todo a la misma P y T, se queman `, v('i', L(VC)), ` de ${C} con aire.`], pregunta: ['¿Cuántos litros de aire hacen falta?'], datos: [D.bal, D.avo, D.aire],
      errores: [errN('QM-AIRE', VO, L, 'Los litros de O₂ están bien; se pide aire, que trae solo 21 % de O₂.'),
        errN('QM-AIRE', VO * 0.21, L, 'Bien los litros de O₂, pero se divide entre 0,21, no se multiplica.'),
        errN('ES14', cO !== cC ? VC / 0.21 : -1, L, `Dividir entre 0,21 está bien, pero la ecuación pone ${cO} O₂ por cada ${cC} ${C}.`),
        errN('QM-RAZON-INV', cO !== cC ? VC * cC / cO / 0.21 : -1, L, 'Bien dividir entre 0,21, pero la razón de coeficientes va al revés.')],
      solucion: [[`Se gastan ${fmt(VO)} L de O₂; cada litro de aire trae 0,21 L.`], [`${fmt(VO)} / 0,21 ≈ `, v('i', L(Va))]] };
  }

  const TIPOS_POR_IDEA = {
    'presion-temperatura': ['kelvin', 'absoluta', 'otra-ciudad'], 'una-condicion': ['boyle', 'charles', 'gay-lussac', 'general'],
    'ecuacion-estado': ['volumen', 'masa-tanque', 'densidad', 'masa-molar', 'normales-m3'], 'presiones-parciales': ['parcial-moles', 'parcial-masas', 'total-estado', 'recipientes'],
    graham: ['razon', 'tiempo', 'masa-graham', 'tubo'], 'gas-de-reaccion': ['volumen-normales', 'volumen-condiciones', 'masa-reactivo', 'aire'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA);
  const IDEA_DE = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = { kelvin: 1, absoluta: 2, 'otra-ciudad': 3, boyle: 1, charles: 2, 'gay-lussac': 2, general: 3, volumen: 1, 'masa-tanque': 2, densidad: 2, 'masa-molar': 3, 'normales-m3': 3,
    'parcial-moles': 1, 'parcial-masas': 2, 'total-estado': 2, recipientes: 3, razon: 1, tiempo: 2, 'masa-graham': 3, tubo: 3, 'volumen-normales': 1, 'volumen-condiciones': 2, 'masa-reactivo': 2, aire: 3 };
  const CONSTRUIR = { kelvin, absoluta, 'otra-ciudad': otraCiudad, boyle, charles: r => charlesGay(r, false), 'gay-lussac': r => charlesGay(r, true), general,
    volumen, 'masa-tanque': masaTanque, densidad, 'masa-molar': masaMolar, 'normales-m3': normalesM3, 'parcial-moles': parcialMoles, 'parcial-masas': parcialMasas,
    'total-estado': totalEstado, recipientes, razon, tiempo, 'masa-graham': masaGraham, tubo, 'volumen-normales': r => volNormales(r, false), 'volumen-condiciones': r => volNormales(r, true),
    'masa-reactivo': masaReactivo, aire };
  // Papel (regla 6): las seis ideas, de básico a examen.
  const PAPEL = { 'papel-1': 'kelvin', 'papel-2': 'boyle', 'papel-3': 'razon', 'papel-4': 'parcial-masas', 'papel-5': 'masa-tanque', 'papel-6': 'volumen-condiciones',
    'papel-7': 'general', 'papel-8': 'aire' };
  function generar(semilla, opciones = {}) {
    const rng = Azar.crear(`${ID}|${semilla}`);
    const fijo = PAPEL[semilla] && !opciones.idea ? PAPEL[semilla] : null;
    const idea = fijo ? IDEA_DE[fijo] : TIPOS_POR_IDEA[opciones.idea] ? opciones.idea : rng.elegir(IDEAS), tipo = fijo || opciones.tipo || rng.elegir(TIPOS_POR_IDEA[idea]);
    for (let intento = 0; intento < 200; intento++) {
      const o = CONSTRUIR[tipo](rng);
      if (!o) continue;
      o.errores = o.errores.filter(Boolean);
      const p = cerrar(rng, semilla, tipo, o);
      if (p) return p;
    }
    throw new Error(`${ID}: no se pudo generar un problema de ${tipo}`);
  }
  return { id: ID, titulo: 'Estado gaseoso', generar, TIPOS_POR_IDEA, NIVEL, TIPOS: Object.keys(CONSTRUIR), MASAS };
});
