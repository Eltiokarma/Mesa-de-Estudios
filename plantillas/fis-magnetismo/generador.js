/* Práctica propia de «Campo y fuerza magnética» (fisica.magnetismo), etapa 17: tres tipos por idea (TIPOS_POR_IDEA),
 * del nivel 1 al 3, con las letras, los colores y los datos de la teoría (docs/etapa17/propuesta-fisica.md §5).
 * Física local y determinista: la práctica no carga el motor de plantillas/magnetismo (la app solo baja este archivo);
 * las mismas fórmulas, rehechas aparte, dan los casos de casos.json (generador.test.js los compara).
 * Colores: el campo B turquesa (i), la rapidez v naranja (o), la fuerza F carmín (h); lo demás en tinta.
 * Errores: los de unidades, U2 (un prefijo sin pasar: cm, mT, mg) y U4 (gramos por kilogramos), de
 * docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md; MG2 (la fuerza a lo largo del campo) de
 * docs/investigacion/electromagnetismo-moderna-ideas-erroneas.md; los MG-* son hipótesis de diseño de la propuesta.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../../nucleo/azar.js') : root.Azar, nodo ? require('../../nucleo/predicciones.js') : root.Predicciones);
  if (nodo) module.exports = api;
  else (root.Generadores = root.Generadores || {})[api.id] = api;
})(typeof self !== 'undefined' ? self : this, function (Azar, P) {
  'use strict';
  const ID = 'fis-magnetismo', UNIDAD = 'fisica.magnetismo';
  const PROPUESTA = 'docs/etapa17/propuesta-fisica.md', UNIDADES = 'docs/investigacion/fisica-calculo-transversal-ideas-erroneas.md';
  const TIPOS_POR_IDEA = {
    'iman-brujula': ['campos-recta', 'campos-recto', 'brujula-giro'],
    oersted: ['cable-campo', 'cable-corriente', 'dos-cables'],
    'espira-solenoide': ['espira', 'solenoide', 'solenoide-corriente'],
    'fuerza-carga': ['fuerza-angulo', 'componentes', 'gota'],
    orbita: ['radio', 'periodo', 'helice'],
    'fuerza-cable': ['cable-fuerza', 'sostener', 'paralelos'],
  };
  const IDEAS = Object.keys(TIPOS_POR_IDEA), TIPOS = IDEAS.flatMap(i => TIPOS_POR_IDEA[i]);
  const IDEA = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map(t => [t, i])));
  const NIVEL = Object.fromEntries(IDEAS.flatMap(i => TIPOS_POR_IDEA[i].map((t, j) => [t, j + 1])));
  // Semillas del papel: una por idea y dos más de nivel 2 y 3.
  const PAPEL = { 'papel-1': 'campos-recto', 'papel-2': 'cable-campo', 'papel-3': 'solenoide', 'papel-4': 'fuerza-angulo',
    'papel-5': 'radio', 'papel-6': 'sostener', 'papel-7': 'dos-cables', 'papel-8': 'periodo' };
  const VARIABLES = { B: { nombre: 'campo magnético', color: 'i' }, v: { nombre: 'rapidez', color: 'o' }, F: { nombre: 'fuerza magnética', color: 'h' } };
  const MU = 4 * Math.PI * 1e-7, K = 2e-7, E = 1.6e-19, G = 10;
  const SEN = { 30: 0.5, 37: 0.6, 53: 0.8 }, COS = { 30: Math.sqrt(3) / 2, 37: 0.8, 53: 0.6 };
  const SENOS = { 30: 'sen 30° = 1/2; cos 30° ≈ 0,87', 37: 'sen 37° = 3/5; cos 37° = 4/5', 53: 'sen 53° = 4/5; cos 53° = 3/5' };

  const sp = x => String(x).split('').map(c => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])).join('');
  const f = (x, d) => P.formatear(Math.abs(x) < 1e-15 ? 0 : x, d === undefined ? decs(x) : d);
  // Decimales según el tamaño: tres cifras con sentido (942,5; 31,42; 0,064), como se escribe en el examen.
  const decs = x => { const a = Math.abs(x); return a >= 100 ? 1 : a >= 10 ? 2 : a >= 1 || !a ? 3 : Math.min(6, 3 - Math.ceil(Math.log10(a))); };
  // Notación científica que se lee (3,2 × 10⁻¹⁹; 10⁶) para lo muy grande o muy chico; si no, coma decimal.
  function numero(x, d) {
    if (x && (Math.abs(x) >= 1e5 || Math.abs(x) < 0.001)) {
      d = d === undefined ? 3 : d;
      let e = Math.floor(Math.log10(Math.abs(x))), m = Math.round(x / 10 ** e * 10 ** d) / 10 ** d;
      if (Math.abs(m) >= 10) { m /= 10; e += 1; }
      return Math.abs(m) === 1 ? `${m < 0 ? '−' : ''}10${sp(e)}` : `${f(m, d)} × 10${sp(e)}`;
    }
    return f(x, d === undefined ? decs(x) : d);
  }
  // Exacto si lo que se escribe (3 cifras de mantisa, o los decimales de su tamaño) es el número mismo.
  function exacto(x) {
    if (!x) return true;
    const sci = Math.abs(x) >= 1e5 || Math.abs(x) < 0.001, e = sci ? Math.floor(Math.log10(Math.abs(x))) : 0, d = sci ? 3 : decs(x);
    return Math.abs(Math.round(x / 10 ** e * 10 ** d) / 10 ** d * 10 ** e - x) <= 1e-9 * Math.abs(x);
  }
  const conU = (x, u) => `${numero(x)}${u ? ` ${u}` : ''}`;
  const B = (x, u) => P.v('B', conU(x, u)), V = (x, u) => P.v('v', conU(x, u)), Fv = (x, u) => P.v('F', conU(x, u));
  const D = {
    suma: 'En un punto, los campos de dos imanes se suman como vectores.',
    recta: 'En la misma recta: se suman si van al mismo lado y se restan si van a lados contrarios.',
    vector: 'B_total = B_1 + B_2, sumados como vectores.',
    recto: 'Campos en ángulo recto: B_total² = B_1² + B_2².',
    aguja: 'La punta marcada de la brújula apunta como el campo total del lugar.',
    tan: 'tan 37° = 3/4; tan 53° = 4/3.',
    sencos: 'sen 37° = cos 53° = 3/5; sen 53° = cos 37° = 4/5.',
    cable: 'Cable recto y largo: B = μ₀·I/(2π·d), con la distancia d en metros.',
    mu: 'μ₀ ≈ 4π × 10⁻⁷ T·m/A.',
    uT: '1 m = 100 cm; 1 T = 1 000 000 μT.',
    medio: 'P está en el punto medio, entre los dos cables.',
    rodear: 'Mano derecha: pulgar con la corriente; los dedos, al cerrarse, giran como el campo.',
    espira: 'Centro de N vueltas juntas de radio R: B = μ₀·N·I/(2R), con R en metros.',
    pi: 'π ≈ 3,14.',
    solenoide: 'Dentro de un solenoide largo: B = μ₀·n·I.',
    n: 'Vueltas por metro: n = N/ℓ, con el largo ℓ en metros.',
    mT: '1 m = 100 cm; 1 T = 1000 mT.',
    fuerza: 'Fuerza magnética: F = |q|·v·B·sen θ; θ: ángulo entre la velocidad y el campo.',
    uC: '1 μC = 10⁻⁶ C; 1 N = 1000 mN.',
    e: 'Carga del electrón y del protón, sin signo: 1,6 × 10⁻¹⁹ C.',
    perp: 'Solo la parte de la velocidad perpendicular al campo recibe fuerza.',
    peso: 'Peso = m·g, con g = 10 m/s² y la masa en kilogramos.',
    mg: '1 kg = 1 000 000 mg; 1 μC = 10⁻⁶ C.',
    radio: 'Radio del giro: r = m·v/(|q|·B).',
    periodo: 'Período del giro: T = 2π·m/(|q|·B).',
    us: '1 s = 1 000 000 μs.',
    helice: 'Si entra inclinada, gira con la parte de v perpendicular al campo: v·sen θ.',
    cm: '1 m = 100 cm.',
    fuerzaL: 'Fuerza sobre un tramo de cable: F = I·L·B·sen θ; θ: ángulo entre el cable y el campo.',
    g: '1 kg = 1000 g; 1 m = 100 cm.',
    paralelos: 'Cables paralelos separados d: F/L = μ₀·I_1·I_2/(2π·d), con d en metros.',
    mN: '1 m = 100 cm; 1 N = 1000 mN.',
  };

  function entradas(rng, tipo) {
    const el = a => rng.elegir(a);
    if (tipo === 'campos-recta') { const b1 = el([3, 4, 5, 6, 8, 9]), b2 = el([1.5, 2, 2.5, 3, 4]); return { b1, b2, mismo: el([1, 0]) }; }
    if (tipo === 'campos-recto') { const t = el([[3, 4], [6, 8], [5, 12], [1.5, 2], [9, 12], [8, 15], [1.2, 1.6], [2.4, 3.2]]); const g = el([0, 1]); return { b1: t[g], b2: t[1 - g] }; }
    if (tipo === 'brujula-giro') return { bt: el([24, 36, 48]), th: el([37, 53]) };
    if (tipo === 'cable-campo') return { I: el([2, 3, 4, 5, 6, 8, 10, 12, 15]), d: el([2, 3, 4, 5, 6, 8, 10]) };
    if (tipo === 'cable-corriente') return { I: el([3, 4, 5, 6, 8, 10, 12, 15]), d: el([2, 4, 5, 8, 10]) };
    if (tipo === 'dos-cables') return { D: el([4, 6, 8, 10, 12, 16, 20]), I1: el([12, 15, 16, 20, 24]), I2: el([3, 4, 5, 6, 8]), mismo: el([1, 0]) };
    if (tipo === 'espira') return { N: el([1, 10, 20, 50]), R: el([2, 4, 5, 8, 10]), I: el([1, 2, 3, 4, 5]) };
    if (tipo === 'solenoide') { const l = el([10, 20, 25, 40, 50, 120, 150, 200]); return { N: el([200, 300, 400, 500, 600, 800, 1000]) * (l > 100 ? 2 : 1), l, I: el([0.5, 1, 2, 3, 4, 5]) }; }
    if (tipo === 'solenoide-corriente') { const l = el([10, 20, 25, 40]); return { l, N: l / 100 * el([1000, 2000, 2500, 4000, 5000]), k: el([0.4, 0.8, 1, 1.2, 2, 4]) }; }
    if (tipo === 'fuerza-angulo') return { q: el([2, 3, 4, 5, 6, 8]) * el([1, -1]), v: el([2, 4, 5]) * 1e4, B: el([0.1, 0.2, 0.4, 0.5]), th: el([30, 37, 53]) };
    if (tipo === 'componentes') { const t = el([[3, 4], [4, 3], [6, 8], [8, 6]]); return { par: t[0], per: t[1], esc: el([1e6, 1e7]), B: el([0.1, 0.2, 0.25, 0.5]), electron: el([1, 0]) }; }
    if (tipo === 'gota') return { m: el([1, 2, 4, 5]), q: el([2, 4, 5, 8]), B: el([0.2, 0.25, 0.4, 0.5]) };
    if (tipo === 'radio') return { m: el([1.6, 3.2, 4.8, 6.4]) * 1e-26, z: el([1, 2]), v: el([1, 2, 2.5, 4, 5]) * 1e5, B: el([0.1, 0.2, 0.25, 0.5]) };
    if (tipo === 'periodo') return { m: el([1.6, 3.2, 6.4]) * 1e-26, z: el([1, 2]), v: el([1, 2, 4]) * 1e5, B: el([0.1, 0.2, 0.4, 0.5]) };
    if (tipo === 'helice') return { m: el([1.6, 3.2, 6.4]) * 1e-26, v: el([2, 4, 5]) * 1e5, B: el([0.1, 0.2, 0.5]), th: el([30, 37, 53]) };
    if (tipo === 'cable-fuerza') return { I: el([2, 3, 4, 5, 8, 10]), L: el([10, 20, 25, 40, 50]), B: el([0.1, 0.2, 0.4, 0.5]), th: el([30, 37, 53]) };
    if (tipo === 'sostener') return { m: el([10, 20, 30, 40, 60, 80]), L: el([10, 20, 25, 40, 50]), B: el([0.1, 0.2, 0.4, 0.5]) };
    return { I1: el([5, 10, 15, 20, 25]), I2: el([5, 10, 20, 30]), d: el([2, 4, 5, 10, 20]), mismo: el([1, 0]) };
  }

  // Cada tipo: el enunciado, la pregunta, sus Datos, la solución (un renglón por paso) y los errores con su valor.
  function construir(tipo, c) {
    let correcta, unidad, enunciado, pregunta;
    const datos = [], solucion = [], errores = [];
    const paso = (...partes) => solucion.push(partes.flat());
    const igual = x => (exacto(x) ? ' = ' : ' ≈ ');
    const error = (id, valor, texto, fuente = PROPUESTA) => errores.push({ id, valor, texto, respaldo: id.startsWith('MG2') ? 'documentado' : id.startsWith('U') ? 'documentado' : 'hipotesis', fuente: id.startsWith('U') ? UNIDADES : fuente });
    if (tipo === 'campos-recta') {
      // Dos variantes: el total de dos campos contrarios, o el campo que falta cuando los dos van al mismo lado.
      unidad = 'mT'; datos.push(D.suma, D.vector, D.recta);
      if (!c.mismo) {
        enunciado = ['En un punto, un imán da un campo de ', B(c.b1, 'mT'), ' hacia el este y otro imán, uno de ', B(c.b2, 'mT'), ' hacia el oeste.'];
        pregunta = ['¿Cuánto mide el campo total en ese punto?'];
        correcta = c.b1 - c.b2;
        paso(P.v('B', 'B_total'), ` = ${f(c.b1)} − ${f(c.b2)}${igual(correcta)}`, B(correcta, 'mT'));
        error('MG-SENTIDO', c.b1 + c.b2, 'Bien juntados los dos campos, pero van a lados contrarios: se restan.');
        error('MG-MAYOR', c.b1, 'Bien leído el campo mayor, pero el otro imán también actúa en el punto.');
        error('MG-DIAGONAL', Math.hypot(c.b1, c.b2), 'Bien juntados los dos campos, pero la diagonal solo vale si forman un ángulo recto.');
        error('MG-SIGNO', c.b2 - c.b1, 'Bien restados los campos, pero el total apunta como el mayor: el tamaño no es negativo.');
      } else {
        const T = c.b1 + c.b2;
        enunciado = ['En un punto actúan dos imanes. El campo total mide ', B(T, 'mT'), ' hacia el este, y el del primer imán, ', B(c.b1, 'mT'), ' también hacia el este.'];
        pregunta = ['¿Cuánto mide el campo del segundo imán?'];
        correcta = c.b2;
        paso(P.v('B', 'B_2'), ` = ${f(T)} − ${f(c.b1)}${igual(correcta)}`, B(correcta, 'mT'));
        error('MG-SENTIDO', T + c.b1, 'Bien juntados los campos, pero el total es mayor que el del primero: el segundo va al mismo lado y suma.');
        error('MG-TOTAL', T, 'Bien leído el campo total, pero se pide solo el del segundo imán.');
        error('MG-SIGNO', c.b1 - T, 'Bien restados los campos, pero el total menos el del primero da el segundo, no al revés.');
      }
      if (correcta <= 0) correcta = NaN;
    } else if (tipo === 'campos-recto') {
      enunciado = ['En un punto, un imán da un campo de ', B(c.b1, 'mT'), ' hacia el norte y otro imán, uno de ', B(c.b2, 'mT'), ' hacia el este.'];
      pregunta = ['¿Cuánto mide el campo total en ese punto?']; unidad = 'mT'; datos.push(D.suma, D.recto);
      correcta = Math.hypot(c.b1, c.b2);
      paso(P.v('B', 'B_total'), ` = √(${f(c.b1)}² + ${f(c.b2)}²)${igual(correcta)}`, B(correcta, 'mT'));
      error('MG-SUMA', c.b1 + c.b2, 'Bien juntados los dos campos, pero no van al mismo lado: forman un ángulo recto.');
      error('MG-RESTA', Math.abs(c.b1 - c.b2), 'Bien juntados los dos campos, pero no van a lados contrarios: forman un ángulo recto.');
      error('MG-MAYOR', Math.max(c.b1, c.b2), 'Bien tomado el campo mayor, pero el otro imán también actúa en el punto.');
      error('MG-SIN-RAIZ', c.b1 ** 2 + c.b2 ** 2, 'Bien sumados los cuadrados, pero falta sacar la raíz.');
    } else if (tipo === 'brujula-giro') {
      const tan = c.th === 37 ? 3 / 4 : 4 / 3, otra = 1 / tan;
      enunciado = ['El campo de la Tierra es horizontal y mide ', B(c.bt, 'μT'), ` hacia el norte. Al acercar un imán, cuyo campo allí apunta al este, la brújula gira ${c.th}° hacia el este.`];
      pregunta = ['¿Cuánto mide el campo del imán en la brújula?']; unidad = 'μT'; datos.push(D.aguja, D.tan, D.sencos);
      correcta = c.bt * tan;
      paso(P.v('B', 'B_imán'), ` = ${f(c.bt)} · tan ${c.th}° = ${f(c.bt)} · ${c.th === 37 ? '3/4' : '4/3'}${igual(correcta)}`, B(correcta, 'μT'));
      error('MG-INVERTIDA', c.bt * otra, `Bien usada la tangente, pero el campo del imán es el lado opuesto a los ${c.th}°, no el vecino.`);
      error('MG-SENO', c.bt * (c.th === 37 ? 0.6 : 0.8), 'Bien armado el triángulo de campos, pero el lado opuesto entre el vecino es la tangente, no el seno.');
      error('MG-TOTAL', c.bt / (c.th === 37 ? 0.8 : 0.6), 'Bien armado el triángulo de campos, pero esa es la diagonal: el campo total, no el del imán.');
      error('MG-45', c.bt, 'Bien pensado que el imán tira hacia el este, pero solo iguala a la Tierra si la aguja gira 45°.');
    } else if (tipo === 'cable-campo') {
      enunciado = [`Un cable recto y largo lleva ${f(c.I)} A.`]; pregunta = [`¿Cuánto mide su campo magnético a ${f(c.d)} cm del cable?`];
      unidad = 'μT'; datos.push(D.cable, D.mu, D.uT);
      correcta = K * c.I / (c.d / 100) * 1e6;
      paso(P.v('B', 'B'), ` = 4π × 10⁻⁷ · ${f(c.I)} / (2π · ${f(c.d / 100)})${igual(correcta * 1e-6)}${numero(correcta * 1e-6)} T${igual(correcta)}`, B(correcta, 'μT'));
      error('U2-CM', K * c.I / c.d * 1e6, `Bien usada la fórmula del cable, pero la distancia va en metros: ${f(c.d)} cm son ${f(c.d / 100)} m.`);
      error('MG-2PI', MU * c.I / (c.d / 100) * 1e6, 'Bien multiplicados μ₀ y la corriente, pero falta dividir entre el 2π de abajo.');
      error('MG-ESPIRA', MU * c.I / (2 * c.d / 100) * 1e6, 'Bien pasada la distancia a metros, pero esa es la fórmula de la espira, no la del cable recto.');
    } else if (tipo === 'cable-corriente') {
      const b = K * c.I / (c.d / 100) * 1e6;
      enunciado = [`A ${f(c.d)} cm de un cable recto y largo, su campo mide `, B(b, 'μT'), '.']; pregunta = ['¿Qué corriente lleva el cable?'];
      unidad = 'A'; datos.push(D.cable, D.mu, D.uT);
      correcta = c.I;
      paso('I = 2π · d · ', P.v('B', 'B'), ` / μ₀ = 2π · ${f(c.d / 100)} · ${numero(b * 1e-6)} / (4π × 10⁻⁷)${igual(correcta)}${f(correcta)} A`);
      error('U2-CM', c.I * 100, `Bien despejada la corriente, pero la distancia va en metros: ${f(c.d)} cm son ${f(c.d / 100)} m.`);
      error('MG-2PI', c.I / (2 * Math.PI), 'Bien pasado todo al SI, pero al despejar, el 2π de abajo pasa multiplicando.');
      error('MG-ESPIRA', c.I / Math.PI, 'Bien despejada la corriente, pero de la fórmula del cable recto, no de la espira.');
    } else if (tipo === 'dos-cables') {
      const B1 = K * c.I1 / (c.D / 200) * 1e6, B2 = K * c.I2 / (c.D / 200) * 1e6;
      enunciado = [`Dos cables rectos, largos y paralelos están separados ${f(c.D)} cm. Llevan ${f(c.I1)} A y ${f(c.I2)} A ${c.mismo ? 'en el mismo sentido' : 'en sentidos opuestos'}.`];
      pregunta = ['¿Cuánto mide el campo total en el punto medio P?']; unidad = 'μT'; datos.push(D.cable, D.mu, D.medio, D.rodear, D.uT);
      correcta = c.mismo ? B1 - B2 : B1 + B2;
      paso(`Cada cable está a ${f(c.D / 2)} cm de P: `, B(B1, 'μT'), ' y ', B(B2, 'μT'), '.');
      paso(c.mismo ? 'Con corrientes del mismo sentido, en el medio los campos van a lados contrarios: ' : 'Con corrientes opuestas, en el medio los campos van al mismo lado: ',
        P.v('B', 'B'), ` = ${f(B1)} ${c.mismo ? '−' : '+'} ${f(B2)}${igual(correcta)}`, B(correcta, 'μT'));
      error('MG-SENTIDO', c.mismo ? B1 + B2 : B1 - B2, c.mismo ? 'Bien hallado el campo de cada cable, pero con corrientes del mismo sentido, en el medio se restan.' : 'Bien hallado el campo de cada cable, pero con corrientes opuestas, en el medio se suman.');
      error('MG-SEPARACION', correcta / 2, `Bien juntados los dos campos, pero P está a ${f(c.D / 2)} cm de cada cable, no a ${f(c.D)} cm.`);
      error('MG-UNO', B1, `Bien hallado el campo del cable de ${f(c.I1)} A, pero el otro cable también crea campo en P.`);
    } else if (tipo === 'espira') {
      const una = c.N === 1;
      enunciado = [una ? `Una espira circular de ${f(c.R)} cm de radio lleva ${f(c.I)} A.` : `Una bobina de ${f(c.N)} vueltas juntas, de ${f(c.R)} cm de radio, lleva ${f(c.I)} A.`];
      pregunta = ['¿Cuánto mide el campo magnético en su centro?']; unidad = 'μT'; datos.push(D.espira, D.mu, D.pi, D.uT);
      correcta = MU * c.N * c.I / (2 * c.R / 100) * 1e6;
      paso(P.v('B', 'B'), ` = 4π × 10⁻⁷ · ${una ? '' : `${f(c.N)} · `}${f(c.I)} / (2 · ${f(c.R / 100)})${igual(correcta * 1e-6)}${numero(correcta * 1e-6)} T${igual(correcta)}`, B(correcta, 'μT'));
      error('MG-HILO', K * c.N * c.I / (c.R / 100) * 1e6, 'Bien pasado el radio a metros, pero esa es la fórmula del cable recto, no la del centro de la espira.');
      error('MG-SIN-2', MU * c.N * c.I / (c.R / 100) * 1e6, 'Bien multiplicados μ₀ y la corriente, pero falta el 2 de abajo.');
      error('U2-CM', MU * c.N * c.I / (2 * c.R) * 1e6, `Bien usada la fórmula de la espira, pero el radio va en metros: ${f(c.R)} cm son ${f(c.R / 100)} m.`);
      if (!una) error('MG-SIN-N', MU * c.I / (2 * c.R / 100) * 1e6, 'Bien usada la fórmula de una espira, pero son varias vueltas juntas: cada una suma su campo.');
    } else if (tipo === 'solenoide') {
      const n = c.N / (c.l / 100);
      enunciado = [`Un solenoide largo de ${f(c.l)} cm tiene ${f(c.N)} vueltas y lleva ${f(c.I)} A.`]; pregunta = ['¿Cuánto mide el campo en su interior?'];
      unidad = 'mT'; datos.push(D.solenoide, D.n, D.mu, D.pi, D.mT);
      correcta = MU * n * c.I * 1000;
      paso(`n = ${f(c.N)} / ${f(c.l / 100)}${igual(n)}${f(n)} vueltas por metro.`);
      paso(P.v('B', 'B'), ` = 4π × 10⁻⁷ · ${f(n)} · ${f(c.I)}${igual(correcta * 1e-3)}${numero(correcta * 1e-3)} T${igual(correcta)}`, B(correcta, 'mT'));
      error('MG-TOTAL', MU * c.N * c.I * 1000, 'Bien multiplicados μ₀ y la corriente, pero n son las vueltas por metro, no todas las vueltas.');
      error('U2-CM', MU * (c.N / c.l) * c.I * 1000, `Bien dividido el número de vueltas entre el largo, pero el largo va en metros: ${f(c.l)} cm son ${f(c.l / 100)} m.`);
      error('MG-PRODUCTO', MU * c.N * (c.l / 100) * c.I * 1000, 'Bien pasado el largo a metros, pero las vueltas por metro se dividen entre el largo, no se multiplican.');
    } else if (tipo === 'solenoide-corriente') {
      const n = c.N / (c.l / 100);
      enunciado = [`Un solenoide largo de ${f(c.N)} vueltas y ${f(c.l)} cm de largo debe dar `, P.v('B', `${c.k === 1 ? '' : f(c.k)}π mT`), ' en su interior.'];
      pregunta = ['¿Qué corriente necesita?']; unidad = 'A'; datos.push(D.solenoide, D.n, D.mu, '1 T = 1000 mT.');
      correcta = c.k * 1e-3 / (4e-7 * n);
      paso(`n = ${f(c.N)} / ${f(c.l / 100)}${igual(n)}${f(n)} vueltas por metro.`);
      paso('I = ', P.v('B', 'B'), ` / (μ₀ · n) = ${c.k === 1 ? '' : f(c.k)}π × 10⁻³ / (4π × 10⁻⁷ · ${f(n)})${igual(correcta)}${f(correcta)} A`);
      error('MG-TOTAL', c.k * 1e-3 / (4e-7 * c.N), 'Bien despejada la corriente, pero n son las vueltas por metro, no todas las vueltas.');
      error('U2-CM', c.k * 1e-3 / (4e-7 * c.N / c.l), `Bien despejada la corriente, pero el largo va en metros: ${f(c.l)} cm son ${f(c.l / 100)} m.`);
      error('MG-INVERTIDA', 4e-7 * n / (c.k * 1e-3), 'Bien usados μ₀ y las vueltas por metro, pero arriba va el campo y abajo, μ₀ por n.');
    } else if (tipo === 'fuerza-angulo') {
      const F = Math.abs(c.q) * 1e-6 * c.v * c.B * 1000;
      enunciado = [`Una partícula con carga de ${c.q < 0 ? '−' : ''}${f(Math.abs(c.q))} μC se mueve a `, V(c.v, 'm/s'), ` y forma ${c.th}° con un campo de `, B(c.B, 'T'), '.'];
      pregunta = ['¿Cuánto mide la fuerza magnética sobre ella?']; unidad = 'mN'; datos.push(D.fuerza, SENOS[c.th] + '.', D.uC);
      correcta = F * SEN[c.th];
      paso(P.v('F', 'F'), ` = ${numero(Math.abs(c.q) * 1e-6)} · ${numero(c.v)} · ${f(c.B)} · sen ${c.th}°${igual(correcta / 1000)}${numero(correcta / 1000)} N${igual(correcta)}`, Fv(correcta, 'mN'));
      error('MG-SIN-SENO', F, `Bien multiplicados la carga, la rapidez y el campo, pero solo cuenta la parte que cruza el campo: falta el seno de ${c.th}°.`);
      error('MG-COSENO', F * COS[c.th], `Bien multiplicados la carga, la rapidez y el campo, pero el ángulo con el campo pide el seno de ${c.th}°, no el coseno.`);
      error('MG-DIVIDE', F / SEN[c.th], `Bien multiplicados la carga, la rapidez y el campo, pero el seno de ${c.th}° multiplica, no divide.`);
      if (c.q < 0) error('MG-SIGNO', -correcta, 'Bien hallado el tamaño, pero un módulo de fuerza nunca es negativo: el signo solo cambia el sentido.');
    } else if (tipo === 'componentes') {
      const vp = c.par * c.esc, vn = c.per * c.esc, q = c.electron ? 'Un electrón' : 'Un protón';
      enunciado = [`${q} se mueve en un campo de `, B(c.B, 'T'), '. Su velocidad tiene una parte de ', V(vp, 'm/s'), ' a lo largo del campo y otra de ', V(vn, 'm/s'), ' perpendicular a él.'];
      pregunta = ['¿Cuánto mide la fuerza magnética sobre él?']; unidad = 'N'; datos.push(D.perp, D.fuerza, D.e);
      correcta = E * vn * c.B;
      paso(P.v('F', 'F'), ` = 1,6 × 10⁻¹⁹ · ${numero(vn)} · ${f(c.B)}${igual(correcta)}`, Fv(correcta, 'N'));
      error('MG2-TOTAL', E * Math.hypot(vp, vn) * c.B, 'Bien usados la carga y el campo, pero la parte a lo largo del campo no recibe fuerza: no va la rapidez total.');
      error('MG2-PARALELA', E * vp * c.B, 'Bien usados la carga y el campo, pero la parte que recibe fuerza es la perpendicular, no la que va a lo largo.');
      error('MG2-SUMA', E * (vp + vn) * c.B, 'Bien usados la carga y el campo, pero las dos partes no se suman: solo cuenta la perpendicular.');
    } else if (tipo === 'gota') {
      enunciado = [`Una gotita de ${f(c.m)} mg, con carga de ${f(c.q)} μC, se mueve horizontal y a 90° de un campo horizontal de `, B(c.B, 'T'), '. La fuerza magnética apunta hacia arriba y sostiene justo su peso.'];
      pregunta = ['¿Con qué rapidez se mueve?']; unidad = 'm/s'; datos.push(D.fuerza, D.peso, D.mg);
      correcta = c.m * 1e-6 * G / (c.q * 1e-6 * c.B);
      paso('|q| · ', P.v('v', 'v'), ' · ', P.v('B', 'B'), ' = m · g');
      paso(P.v('v', 'v'), ` = ${numero(c.m * 1e-6)} · 10 / (${numero(c.q * 1e-6)} · ${f(c.B)})${igual(correcta)}`, V(correcta, 'm/s'));
      error('MG-SIN-G', correcta / G, 'Bien igualadas la fuerza y el peso, pero el peso es la masa por g = 10 m/s².');
      error('MG-POR-B', c.m * 1e-6 * G * c.B / (c.q * 1e-6), 'Bien igualadas la fuerza y el peso, pero al despejar, el campo pasa dividiendo.');
      error('MG-SIN-B', c.m * 1e-6 * G / (c.q * 1e-6), 'Bien igualadas la fuerza y el peso, pero falta dividir también entre el campo.');
      error('MG-DOS-B', c.m * 1e-6 * G / (c.q * 1e-6 * c.B * c.B), 'Bien igualadas la fuerza y el peso, pero el campo divide una sola vez.');
    } else if (tipo === 'radio') {
      const q = c.z * E;
      enunciado = [`Un ion de ${numero(c.m)} kg y carga ${numero(q)} C entra a `, V(c.v, 'm/s'), ', perpendicular a un campo uniforme de ', B(c.B, 'T'), '.'];
      pregunta = ['¿Con qué radio gira, en centímetros?']; unidad = 'cm'; datos.push(D.radio, D.cm);
      correcta = c.m * c.v / (q * c.B) * 100;
      paso(`r = ${numero(c.m)} · ${numero(c.v)} / (${numero(q)} · ${f(c.B)})${igual(correcta / 100)}${numero(correcta / 100)} m${igual(correcta)}${f(correcta)} cm`);
      error('MG-DIAMETRO', 2 * correcta, 'Bien reemplazados los datos, pero la fórmula da el radio, no el diámetro de la vuelta.');
      error('MG-PERIMETRO', 2 * Math.PI * correcta, 'Bien hallado el radio, pero se pide el radio, no lo que mide la vuelta entera.');
      error('U2-M', correcta / 100, 'Bien reemplazados los datos, pero la fórmula da metros: falta pasar a centímetros.');
    } else if (tipo === 'periodo') {
      const q = c.z * E, T = 2 * Math.PI * c.m / (q * c.B) * 1e6;
      enunciado = [`Un ion de ${numero(c.m)} kg y carga ${numero(q)} C entra a `, V(c.v, 'm/s'), ', perpendicular a un campo uniforme de ', B(c.B, 'T'), '.'];
      pregunta = ['¿Cuánto tarda en dar una vuelta completa, en microsegundos?']; unidad = 'μs'; datos.push(D.periodo, D.radio, D.pi, D.us);
      correcta = T;
      paso(`T = 2π · ${numero(c.m)} / (${numero(q)} · ${f(c.B)})${igual(correcta * 1e-6)}${numero(correcta * 1e-6)} s${igual(correcta)}${f(correcta)} μs: no depende de la rapidez.`);
      error('MG-SIN-2PI', T / (2 * Math.PI), 'Bien dividida la masa entre la carga y el campo, pero falta multiplicar por 2π.');
      error('MG-MEDIA', T / 2, 'Bien usada la fórmula del período, pero con π se tiene media vuelta: una vuelta completa lleva 2π.');
      error('MG-DIAMETRO', 2 * T, 'Bien pensado que una vuelta es su largo entre la rapidez, pero ese largo es 2π por el radio, no por el diámetro.');
    } else if (tipo === 'helice') {
      enunciado = [`Un ion de ${numero(c.m)} kg y carga 1,6 × 10⁻¹⁹ C entra a `, V(c.v, 'm/s'), ` en un campo uniforme de `, B(c.B, 'T'), `, formando ${c.th}° con él.`];
      pregunta = ['¿Qué radio tiene la hélice que describe, en centímetros?']; unidad = 'cm'; datos.push(D.helice, D.radio, SENOS[c.th] + '.', D.cm);
      const r = c.m * c.v / (E * c.B) * 100;
      correcta = r * SEN[c.th];
      paso(`r = ${numero(c.m)} · ${numero(c.v)} · sen ${c.th}° / (1,6 × 10⁻¹⁹ · ${f(c.B)})${igual(correcta / 100)}${numero(correcta / 100)} m${igual(correcta)}${f(correcta)} cm`);
      error('MG-TOTAL', r, 'Bien reemplazados la masa, la carga y el campo, pero gira solo con la parte de la velocidad perpendicular al campo.');
      error('MG-COSENO', r * COS[c.th], `Bien tomada una parte de la velocidad, pero la perpendicular al campo lleva el seno de ${c.th}°, no el coseno.`);
      error('MG-DIVIDE', r / SEN[c.th], `Bien usado el seno de ${c.th}°, pero multiplica a la rapidez, no la divide.`);
      error('MG-DIAMETRO', 2 * correcta, 'Bien hallada la parte perpendicular, pero la fórmula da el radio, no el diámetro.');
    } else if (tipo === 'cable-fuerza') {
      enunciado = [`Un tramo de cable de ${f(c.L)} cm lleva ${f(c.I)} A y forma ${c.th}° con un campo de `, B(c.B, 'T'), '.'];
      pregunta = ['¿Cuánto mide la fuerza magnética sobre el tramo?']; unidad = 'N'; datos.push(D.fuerzaL, SENOS[c.th] + '.', D.cm);
      const F = c.I * c.L / 100 * c.B;
      correcta = F * SEN[c.th];
      paso(P.v('F', 'F'), ` = ${f(c.I)} · ${f(c.L / 100)} · ${f(c.B)} · sen ${c.th}°${igual(correcta)}`, Fv(correcta, 'N'));
      error('MG-SIN-SENO', F, `Bien multiplicados la corriente, el largo y el campo, pero el cable no cruza a 90°: falta el seno de ${c.th}°.`);
      error('MG-COSENO', F * COS[c.th], `Bien multiplicados la corriente, el largo y el campo, pero el ángulo con el campo pide el seno de ${c.th}°, no el coseno.`);
      error('U2-CM', c.I * c.L * c.B * SEN[c.th], `Bien multiplicados todos los datos, pero el largo va en metros: ${f(c.L)} cm son ${f(c.L / 100)} m.`);
    } else if (tipo === 'sostener') {
      enunciado = [`Un alambre horizontal de ${f(c.L)} cm y ${f(c.m)} g cruza a 90° un campo horizontal de `, B(c.B, 'T'), '.'];
      pregunta = ['¿Qué corriente debe llevar para que la fuerza magnética sostenga justo su peso?']; unidad = 'A'; datos.push(D.fuerzaL, D.peso, D.g);
      correcta = c.m / 1000 * G / (c.L / 100 * c.B);
      paso('I · L · ', P.v('B', 'B'), ' = m · g');
      paso(`I = ${f(c.m / 1000)} · 10 / (${f(c.L / 100)} · ${f(c.B)})${igual(correcta)}${f(correcta)} A`);
      error('MG-SIN-G', correcta / G, 'Bien igualadas la fuerza magnética y el peso, pero el peso es la masa por g = 10 m/s².');
      error('U4-G', c.m * G / (c.L / 100 * c.B), `Bien igualadas la fuerza magnética y el peso, pero la masa va en kilogramos: ${f(c.m)} g son ${f(c.m / 1000)} kg.`);
      error('U2-CM', c.m / 1000 * G / (c.L * c.B), `Bien igualadas la fuerza magnética y el peso, pero el largo va en metros: ${f(c.L)} cm son ${f(c.L / 100)} m.`);
    } else {
      const verbo = c.mismo ? 'se atraen' : 'se repelen';
      enunciado = [`Dos cables rectos, largos y paralelos están separados ${f(c.d)} cm. Llevan ${f(c.I1)} A y ${f(c.I2)} A ${c.mismo ? 'en el mismo sentido' : 'en sentidos opuestos'}, y ${verbo}.`];
      pregunta = ['¿Qué fuerza recibe cada metro de cable, en mN por metro?']; unidad = 'mN/m'; datos.push(D.paralelos, D.mu, D.mN);
      correcta = K * c.I1 * c.I2 / (c.d / 100) * 1000;
      paso(P.v('F', 'F'), ` / L = 4π × 10⁻⁷ · ${f(c.I1)} · ${f(c.I2)} / (2π · ${f(c.d / 100)})${igual(correcta / 1000)}${numero(correcta / 1000)} N/m${igual(correcta)}${f(correcta)} mN/m`);
      error('MG-R2', K * c.I1 * c.I2 / (c.d / 100) ** 2 * 1000, 'Bien multiplicadas las corrientes, pero la fuerza se divide entre la separación, no entre su cuadrado.');
      error('MG-SUMA-I', K * (c.I1 + c.I2) / (c.d / 100) * 1000, 'Bien pasada la separación a metros, pero las dos corrientes se multiplican, no se suman.');
      error('U2-CM', K * c.I1 * c.I2 / c.d * 1000, `Bien multiplicadas las corrientes, pero la separación va en metros: ${f(c.d)} cm son ${f(c.d / 100)} m.`);
    }
    return { correcta, unidad, enunciado, pregunta, datos, solucion, errores };
  }

  function cerrar(rng, semilla, tipo, c) {
    const o = construir(tipo, c);
    if (!Number.isFinite(o.correcta) || Math.abs(o.correcta) < 1e-15) return null;
    // Objetos creíbles: un alambre colgado no lleva más de 10 A.
    if (tipo === 'sostener' && o.correcta > 10) return null;
    // Y un ion que gira en una ampolla de laboratorio: entre 2 y 60 cm de radio.
    if ((tipo === 'radio' || tipo === 'helice') && (o.correcta < 2 || o.correcta > 60)) return null;
    const texto = x => `${exacto(x) ? '' : '≈ '}${numero(x)} ${o.unidad}`;
    const vistos = new Set([texto(o.correcta)]), errores = [];
    for (const e of o.errores) {
      if (!P.enEscala(e.valor, o.correcta, e.id) || Math.abs(e.valor - o.correcta) <= 0.02 * Math.abs(o.correcta)) continue;
      const t = texto(e.valor); if (vistos.has(t)) continue; vistos.add(t);
      errores.push({ id: e.id, valor: e.valor, explicacion: `${e.texto} Así sale ${t}.`, respaldo: e.respaldo, fuente: e.fuente });
    }
    if (errores.length < 3) return null;
    const alternativas = P.armar({ correcta: o.correcta, errores: rng.barajar(errores).slice(0, 4), rng, negativos: true, total: 5, texto });
    if (alternativas.length < 4) return null;
    const usadas = new Set();
    const recorrer = x => { if (Array.isArray(x)) x.forEach(recorrer); else if (x && typeof x === 'object' && x.v) usadas.add(x.v); };
    recorrer([o.enunciado, o.pregunta, o.solucion]);
    return { id: `${ID}#${semilla}`, variables: Object.fromEntries([...usadas].map(k => [k, { ...VARIABLES[k] }])),
      enunciado: o.enunciado, pregunta: o.pregunta, datos: o.datos, alternativas, solucion: o.solucion,
      respuesta: { valor: o.correcta, unidad: o.unidad }, _datos: { idea: IDEA[tipo], tipo, nivel: NIVEL[tipo], ...c } };
  }

  function generar(semilla, opciones = {}) {
    const o = typeof opciones === 'string' ? { unidad: opciones } : opciones || {};
    if (o.unidad && o.unidad !== UNIDAD) throw new Error(`${ID}: unidad incompatible: ${o.unidad}`);
    if (o.idea && !TIPOS_POR_IDEA[o.idea]) throw new Error(`${ID}: idea desconocida: ${o.idea}`);
    if (o.tipo && !TIPOS.includes(o.tipo)) throw new Error(`${ID}: tipo desconocido: ${o.tipo}`);
    if (o.idea && o.tipo && IDEA[o.tipo] !== o.idea) throw new Error(`${ID}: tipo e idea incompatibles.`);
    const rng = Azar.crear(`${ID}|${semilla}`), papel = !o.tipo && !o.idea && PAPEL[String(semilla)] ? String(semilla) : null;
    const tipo = o.tipo || (papel ? PAPEL[papel] : rng.elegir(TIPOS_POR_IDEA[o.idea || rng.elegir(IDEAS)]));
    for (let intento = 0; intento < 300; intento++) { const c = entradas(rng, tipo), p = cerrar(rng, semilla, tipo, c); if (p) return p; }
    throw new Error(`${ID}: no se pudo construir ${tipo} con cuatro alternativas distintas.`);
  }
  return { id: ID, titulo: 'Campo y fuerza magnética', generar, TIPOS_POR_IDEA, TIPOS, NIVEL, PAPEL };
});
