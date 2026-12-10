// Prueba propia de «Campo y fuerza magnética» (fisica.magnetismo, etapa 17): las cuentas de los 90 ejemplos rehechas con
// fórmulas escritas aquí (no las del archivo ni las del motor); cada alternativa de nivel 3 rehecha desde su error y
// nombrada en el resuelto; cada opción de «Ahora tú» rehecha desde el enunciado y su código de error, con su valor
// exacto (o «unos» si se redondea) y dicho en su siFuera; un color por magnitud (B turquesa, v naranja, F carmín; las
// demás letras en tinta); las letras de nivel 3 repartidas; ninguna correcta adivinable por su largo; nada roto ni
// crudo; todas las figuras de fis-iman dentro de la tarjeta y sin rótulos encimados; el glosario define «tesla», al que
// manda Inducción electromagnética. El validador común (teoria.test.js) corre además las reglas de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-iman.js');
const def = require('./magnetismo.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.vec ? plano(x.vec) : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const sinMiles = t => plano(t).replace(/(\d)[   ](?=\d{3}\b)/g, '$1');
// Los números que se leen, con la notación científica (3,2 × 10⁻¹⁹, 10⁶) y π (0,6π, π × 10⁻⁵) ya hechos número.
const SUPS = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const SUP = '[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+';
const ex = s => +[...s].map(c => SUPS[c]).join('');
const num = s => +s.replace('−', '-').replace(',', '.');
const RE = new RegExp(`([−-]?\\d+(?:,\\d+)?)?(π)?\\s*×\\s*10(${SUP})|(?<![\\d,])10(${SUP})|([−-]?\\d+(?:,\\d+)?)?π|([−-]?\\d+(?:,(\\d+))?)`, 'g');
function valores(x) {
  const out = [];
  for (const m of sinMiles(x).matchAll(RE)) {
    if (m[3]) out.push({ x: (m[1] ? num(m[1]) : 1) * (m[2] ? Math.PI : 1) * 10 ** ex(m[3]), d: m[1] && m[1].includes(',') ? m[1].split(',')[1].length : 0, e: ex(m[3]) });
    else if (m[4]) out.push({ x: 10 ** ex(m[4]), d: 0, e: ex(m[4]) });
    else if (m[0].endsWith('π')) out.push({ x: (m[5] ? num(m[5]) : 1) * Math.PI, d: m[5] && m[5].includes(',') ? m[5].split(',')[1].length : 0, e: 0, pi: true });
    else out.push({ x: num(m[6]), d: m[7] ? m[7].length : 0, e: 0 });
  }
  return out;
}
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-300) + (b === 0 ? 1e-12 : 0);
const idea = id => def.ideas.find(i => i.id === id);
const MU = 4 * Math.PI * 1e-7, K = 2e-7, E = 1.6e-19;

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una (5 + 5 + 5)', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['iman-brujula', 'oersted', 'espira-solenoide', 'fuerza-carga', 'orbita', 'fuerza-cable']);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

// Respuestas, rehechas aparte. Un número: algún valor de la respuesta lo dice (redondeado a lo que muestra); un texto:
// la respuesta lo contiene.
const RESPUESTAS = {
  'iman-brujula': [5 / 1000, 'derecha', 3 + 2, 6 - 2.5, 25 / 1e6, 0.5 / 0.005, Math.hypot(3, 4), 0, 3 * 2, 5 - 2,
    24 * 3 / 4, 'solo ii', 'polo sur', Math.hypot(5 - 2, 4), 30 / 0.6],
  oersted: [K * 5 / 0.02, 60 * 3 / 6, 'arriba', 15 * 6 / 2, 'derecha', 4e-5 * 0.05 / K, K * 12 / 3e-5 * 100, (K * 9 / 0.06 - K * 3 / 0.06) * 1e6, 2 * K * 5 / 0.05 * 1e6, K * 5 / 2.5e-5 * 100,
    2 * 12 / (2 + 6), Math.hypot(K * 6 / 0.04, K * 6 / 0.03) * 1e6, (K * 10 / 0.04 - K * 10 / 0.08) * 1e6, 8e-6 * 0.1 / K, 24e-6 * 0.05 / K],
  'espira-solenoide': [300 / 0.15, MU * 1000 * 5, MU * 2 / (2 * 0.04), 3 * 3 / 1.5, 10 * 20, MU * (600 / 0.3) * 3, Math.PI * 1e-4 / (MU * 500), MU * 5 / (2 * 2 * Math.PI * 1e-5) * 100, 'sale', (400 / 0.1) / (400 / 0.4),
    2 * (2 * 0.1 * 2 * Math.PI * 1e-5 / MU), (MU * 3 / (2 * 0.05) - MU * 2 / (2 * 0.1)) * 1e6, 4 * Math.PI * 1e-3 / (MU * 1500 / 0.3), 'π veces', MU * (1000 - 250) * 2 * 1000],
  'fuerza-carga': [2e-6 * 3e4 * 0.5, 0, 0, 'arriba', 'abajo', 4e-6 * 5e4 * 0.2 * 0.5, 4e-13 / (E * 5e6), 3.2e-14 / (E * 0.1), 30, 'adentro',
    4e5 * 0.02, E * 8e6 * 0.25, 2e-6 * 5e3 * (K * 10 / 0.04), 2e-6 * 10 / (4e-6 * 0.5), 'solo iii'],
  orbita: [3.2e-26 * 2e5 / (E * 0.2), 12 / 2, 2 * Math.PI * 3.2e-26 / (E * 0.1), 1 / 2e-6, 3e5, E * 0.5 * 0.1 / 3.2e-26, 2 * Math.PI * 3.2e-26 / (E * Math.PI * 1e-6), 10 * 2, Math.PI * 3.2e-26 / (E * 0.2), ' horario',
    3.2e-26 * 5e5 * 0.8 / (E * 0.5) * 100, 3.2e-19 * 0.5 * (2 * Math.PI * 1e-6) / (2 * Math.PI), 3.2e-27 * Math.sqrt(2 * E * 400 / 3.2e-27) / (E * 0.02) * 100, '1/3', 'solo i'],
  'fuerza-cable': [4 * 0.5 * 0.3, 0, 'arriba', 'abajo', 'atracción', 10 * 0.2 * 0.5 * 0.8, 0.03 * 10 / (3 * 0.5), K * 20 * 20 / 0.04 * 1000, 0.9 / (0.6 * 0.5), 8 * 3 / 6,
    (12 / 4) * 0.5 * 0.2, 0.05 * 10 / (5 * 1), K * 100 / 0.1 + K * 100 / 0.2, 5 * 2 * 0.4 * 0.6, K * 5 * 20 / 0.02 * 1000],
};

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  // Las elecciones: 2/x = 6/(12 − x) da 3; el campo de la espira entre el del cable es π.
  assert.ok(cerca(2 / 3, 6 / (12 - 3)) && cerca((MU * 6 / (2 * 0.03)) / (K * 6 / 0.03), Math.PI));
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const esp = RESPUESTAS[i.id][k], r = plano(e.respuesta);
    if (typeof esp === 'string') return assert.ok(r.toLowerCase().includes(esp), `${i.id} ejemplo ${k + 1}: «${r}» no dice «${esp}»`);
    assert.ok(valores(r).some(v => cerca(v.x, esp)), `${i.id} ejemplo ${k + 1}: espero ${esp}, dice «${r}»`);
  });
});

// Nivel 3: cada alternativa, rehecha desde el error que la produce (null: frases, se revisan aparte).
const ALTERNATIVAS = {
  'iman-brujula': [
    [24 * 4 / 3, Math.hypot(24, 18), 24 * 3 / 4, 24, 24 * 0.6],                                     // tan 53°, total, bien, 45°, seno
    null, null,
    [5 + 2 + 4, Math.hypot(5 - 2, 4), 3 + 4, 5 - 2, Math.abs(5 - 2 - 4)],
    [30 * 4 / 3, 30 + 40, 30 * 0.8, 30 / 0.6, 30 * 0.6],
  ],
  oersted: [
    [12 - 3, 3, 6, 12 / 3, 2 * 12 / (6 - 2) + 12],                                                  // al otro, bien, medio, tercio, opuestas
    [30 + 40, 40 - 30, 35, 50, K * 6 / 0.05 * 1e6],
    [50 - 25, 50 + 25, 50, 37.5, 0],
    [8e-6 * 10 / K, 8e-3 * 0.1 / K, 8e-6 * 0.1 ** 2 / K, 0.1 * 8e-6 / MU, 8e-6 * 0.1 / K],          // cm, μT leído como mT, d², sin 2π, bien
    [0.05 * 24e-6 / MU, 12, 6, 5 * 24e-6 / K, 24e-6 * 0.05 ** 2 / K],                              // sin 2π, doble, bien, cm, d²
  ],
  'espira-solenoide': [
    [10 / 2, 10, 2 * (2 * Math.PI * 0.1 * 2 * Math.PI * 1e-5 / MU), 2 * (2 * 0.2 * 2 * Math.PI * 1e-5 / MU), 20],
    [16 * Math.PI, 12 * Math.PI, 8 * Math.PI, 0, 4 * Math.PI],
    [4 * Math.PI * 1e-3 / (MU * 1500 * 0.3), 2, 4 * Math.PI * 1e-3 / (MU * 1500), 4 * Math.PI * 1e-3 / (MU * 50), MU * 5000 / (4 * Math.PI * 1e-3)],
    null,
    [0.6 * Math.PI, Math.PI, 0.8 * Math.PI, 0, 0.2 * Math.PI],
  ],
  'fuerza-carga': [
    [4e5 * 20, 4e5 / 0.02, 4e5, 4e5 * 0.02, 0.02 / 4e5],
    [E * 1e7 * 0.25, E * 8e6 * 0.25, E * 6e6 * 0.25, E * 14e6 * 0.25, 0],
    [0, K * 10 / 0.04, 2e-6 * 5e3 * K * 10 / 0.04, 2e-6 * 5e3 * K * 10 / 4, 2e-6 * 5e3 * K * 10 / 0.04 ** 2],
    [2e-6 * 10 / (4e-6 * 0.5), 2e-6 / (4e-6 * 0.5), 2e-6 * 10 / 4e-6, 4e-6 * 0.5 / (2e-6 * 10), 2e-6 * 10 * 0.5 / 4e-6],
    null,
  ],
  orbita: [
    [3.2e-26 * 4e5 / (E * 0.5) * 100, 3.2e-26 * 5e5 / (E * 0.5) * 100, 3.2e-26 * 3e5 / (E * 0.5) * 100, 3.2e-26 * 5e5 / 0.8 / (E * 0.5) * 100, 2 * 3.2e-26 * 4e5 / (E * 0.5) * 100],
    [3.2e-19 * 0.5 * 2 * Math.PI * 1e-3 / (2 * Math.PI), 3.2e-19 * 2 * Math.PI * 1e-6 / (2 * Math.PI), 3.2e-19 * 0.5 * 2 * Math.PI * 1e-6, 3.2e-19 * 0.5 * Math.PI * 1e-6 / (2 * Math.PI), 3.2e-19 * 0.5 * 2 * Math.PI * 1e-6 / (2 * Math.PI)],
    [3.2e-27 * Math.sqrt(E * 400 / 3.2e-27) / (E * 0.02) * 100, 2 * 20, 0.2, 20, 3.2e-27 * Math.sqrt(4 * E * 400 / 3.2e-27) / (E * 0.02) * 100],
    null,
    null,
  ],
  'fuerza-cable': [
    [12 * 0.5 * 0.2, 4 * 0.5 * 0.2, (12 / 4) * 0.5 * 0.2, 12 * 4 * 0.5 * 0.2, (4 / 12) * 0.5 * 0.2],
    [0.05 * 10 / 5, 0.05 / 5, 5 * 1 / (0.05 * 10), 50 * 10 / 5, 0.05 * 10 / 1],
    [K * 100 / 0.1 - K * 100 / 0.2, K * 100 / 0.1, 0, 2 * K * 100 / 0.1, K * 100 / 0.1 + K * 100 / 0.2],
    [5 * 2 * 0.4, 5 * 2 * 0.4 * 0.6, 5 * 2 * 0.4 * 0.8, 5 * 2 * 0.4 / 0.6, 0],
    null,
  ],
};

test('nivel 3: cada alternativa sale de su error, y el resuelto la nombra', () => {
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const esp = ALTERNATIVAS[i.id][k], sol = plano(e.solucion.map(p => [p.texto, p.ecuacion]));
    assert.equal(e.alternativas.length, 5, `${i.id} ejemplo ${11 + k}`);
    const correcta = 'ABCDE'.indexOf(plano(e.respuesta)[0]);
    e.alternativas.forEach((a, j) => {
      const t = plano(a);
      if (esp) assert.ok(cerca(valores(t)[0].x, esp[j]) || (/^unos /.test(t) && muestra(t, esp[j])), `${i.id} ejemplo ${11 + k}, alternativa ${'ABCDE'[j]}: dice «${t}», el error da ${esp[j]}`);
      if (j === correcta) return;
      const sinUnos = t.replace(/^unos /i, '');
      assert.ok(sol.toLowerCase().includes(sinUnos.toLowerCase().slice(0, 12)) || new RegExp(`(^|[ .;])${'ABCDE'[j]}[ :]`).test(sol) || sol.includes(t.replace(/ cada uno$/, '')) || sol.includes(`«${t.replace(/ mN\/m/g, '')}»`),
        `${i.id} ejemplo ${11 + k}: el resuelto no nombra «${t}»`);
    });
  });
});

test('nivel 3: la letra de la correcta se reparte (seis veces cada una) y la respuesta dice su letra y su valor', () => {
  const cuenta = {};
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const r = plano(e.respuesta), letra = r[0];
    assert.match(letra, /[A-E]/, `${i.id} ejemplo ${11 + k}`);
    cuenta[letra] = (cuenta[letra] || 0) + 1;
    const alt = plano(e.alternativas['ABCDE'.indexOf(letra)]).replace(/^unos /, '');
    const v = valores(alt)[0];
    assert.ok((v && valores(r.slice(1)).some(w => cerca(w.x, v.x))) || r.toLowerCase().includes(alt.toLowerCase().slice(0, 8)), `${i.id} ejemplo ${11 + k}: «${r}» no es «${alt}»`);
  });
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('ninguna correcta se adivina por su largo: la más larga o la más corta, a lo más en 9 de 30 ejemplos de nivel 3', () => {
  let larga = 0, corta = 0;
  for (const i of def.ideas) i.ejemplos.slice(10).forEach(e => {
    const L = e.alternativas.map(a => plano(a).length), c = L['ABCDE'.indexOf(plano(e.respuesta)[0])];
    if (c === Math.max(...L) && L.filter(x => x === c).length === 1) larga++;
    if (c === Math.min(...L) && L.filter(x => x === c).length === 1) corta++;
  });
  assert.ok(larga <= 9 && corta <= 9, `la más larga ${larga}, la más corta ${corta}`);
});

// «Ahora tú»: cada opción rehecha desde los números del enunciado y su código de error.
const SEN = { 30: 0.5, 37: 0.6, 53: 0.8, 60: Math.sqrt(3) / 2 }, COS = { 30: Math.sqrt(3) / 2, 37: 0.8, 53: 0.6, 60: 0.5 };
const DIR = { 'hacia arriba': [0, 1, 0], 'hacia abajo': [0, -1, 0], 'hacia la derecha': [1, 0, 0], 'hacia la izquierda': [-1, 0, 0], 'sale de la pantalla': [0, 0, 1], 'entra en la pantalla': [0, 0, -1] };
const OPC = { 'Hacia arriba': [0, 1, 0], 'Hacia abajo': [0, -1, 0], 'Hacia la derecha': [1, 0, 0], 'Hacia la izquierda': [-1, 0, 0], 'Hacia ti, saliendo de la pantalla': [0, 0, 1], 'Hacia adentro de la pantalla': [0, 0, -1] };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function rehecho(id, a) {
  const q = plano(a.pregunta), n = valores(q).map(v => v.x);
  const de = (ids, vals) => Object.fromEntries(ids.map((k, j) => [k, vals[j]]));
  if (id === 'iman-brujula') {
    if (/Cuántos grados/.test(q)) { const [bt, bi] = n, g = x => (Math.abs(x - 0.75) < 1e-9 ? 37 : Math.abs(x - 4 / 3) < 1e-9 ? 53 : Math.atan(x) * 180 / Math.PI); return de(['c', 'invertida', 'mitad', 'iman'], [g(bi / bt), g(bt / bi), 45, 90]); }
    if (/norte y el de otro imán mide [\d,]+ mT hacia el este/.test(q)) { const [b1, b2] = n; return de(['c', 'suma', 'resta', 'mayor'], [Math.hypot(b1, b2), b1 + b2, Math.abs(b1 - b2), Math.max(b1, b2)]); }
    const [b1, b2] = n, mismo = !/oeste/.test(q);
    return de(['c', 'alreves', 'diagonal', 'mayor'], [mismo ? b1 + b2 : b1 - b2, mismo ? b1 - b2 : b1 + b2, Math.hypot(b1, b2), b1]);
  }
  if (id === 'oersted') {
    if (/separados/.test(q)) {
      const [D, I1, I2] = n, B1 = K * I1 / (D / 200) * 1e6, B2 = K * I2 / (D / 200) * 1e6, op = /opuestos/.test(q);
      return de(['c', 'alreves', 'distancia', 'uno'], [op ? B1 + B2 : Math.abs(B1 - B2), op ? Math.abs(B1 - B2) : B1 + B2, (op ? B1 + B2 : Math.abs(B1 - B2)) / 2, Math.max(B1, B2)]);
    }
    if (/Qué corriente/.test(q)) { const [d, B] = n, b = B * 1e-6; return de(['c', 'cm', 'cuadrado', 'sin2pi'], [b * (d / 100) / K, b * d / K, b * (d / 100) ** 2 / K, (d / 100) * b / MU]); }
    const [I, d] = n; return de(['c', 'cm', 'sin2pi', 'cuadrado'], [K * I / (d / 100) * 1e6, K * I / d * 1e6, MU * I / (d / 100) * 1e6, K * I / (d / 100) ** 2 * 1e6]);
  }
  if (id === 'espira-solenoide') {
    if (/Qué corriente/.test(q)) { const [N, l, B] = n, b = B * 1e-3; return de(['c', 'total', 'cm', 'invertida'], [b / (MU * N / (l / 100)), b / (MU * N), b / (MU * N / l), MU * N / (l / 100) / b]); }
    if (/solenoide/.test(q)) { const [l, N, I] = n; return de(['c', 'total', 'cm', 'producto'], [MU * N / (l / 100) * I * 1000, MU * N * I * 1000, MU * N / l * I * 1000, MU * N * (l / 100) * I * 1000]); }
    const [N, R, I] = /bobina/.test(q) ? n : [1, ...n];
    return de(['c', 'hilo', 'sin2', 'cm'], [MU * N * I / (2 * R / 100) * 1e6, K * N * I / (R / 100) * 1e6, MU * N * I / (R / 100) * 1e6, MU * N * I / (2 * R) * 1e6]);
  }
  if (id === 'fuerza-carga') {
    const m = q.match(/se mueve (hacia [a-z ]+?) en un campo magnético que (apunta )?(hacia [a-z ]+|sale de la pantalla|entra en la pantalla)\./);
    if (m) {
      const s = /electrón/.test(q) ? -1 : 1, F = cruz(DIR[m[1]], DIR[m[3]]).map(x => s * x + 0);
      return de(['c', 'opuesto', 'campo', 'velocidad'], [F, F.map(x => -x + 0), DIR[m[3]], DIR[m[1]]]);
    }
    if (/a lo largo del campo/.test(q)) { const [B, vp, vn] = n; return de(['c', 'total', 'paralela', 'suma'], [E * vn * B, E * Math.hypot(vp, vn) * B, E * vp * B, E * (vp + vn) * B]); }
    const [qc, v, th, B] = n, F = Math.abs(qc) * 1e-6 * v * B * 1000;
    return de(['c', 'sin-seno', 'coseno', 'signo'], [F * SEN[th], F, F * COS[th], -F * SEN[th]]);
  }
  if (id === 'orbita') {
    if (/Cuánto tarda/.test(q)) { const [m, qc, B] = n, T = 2 * Math.PI * m / (qc * B) * 1e6; return de(['c', 'sin2pi', 'media', 'doble'], [T, T / (2 * Math.PI), T / 2, 2 * T]); }
    if (/hélice/.test(q)) { const [m, qc, v, B, th] = n, r = m * v / (qc * B) * 100; return de(['c', 'total', 'coseno', 'divide'], [r * SEN[th], r, r * COS[th], r / SEN[th]]); }
    const [v1, r1, v2] = n; return de(['c', 'inversa', 'carril', 'cuadrado'], [r1 * v2 / v1, r1 * v1 / v2, r1, r1 * (v2 / v1) ** 2]);
  }
  if (/sostenga/.test(q)) { const [L, m, , B] = n; return de(['c', 'sin-g', 'gramos', 'cm'], [m / 1000 * 10 / (L / 100 * B), m / 1000 / (L / 100 * B), m * 10 / (L / 100 * B), m / 1000 * 10 / (L * B)]); }
  if (/paralelos/.test(q)) { const [Lc, d, I1, I2] = n, F = K * I1 * I2 * Lc / (d / 100) * 1000; return de(['c', 'alreves', 'r2', 'suma'], [F, F, K * I1 * I2 * Lc / (d / 100) ** 2 * 1000, K * (I1 + I2) * Lc / (d / 100) * 1000]); }
  const [L, I, th, B] = n, F = I * L / 100 * B;
  return de(['c', 'sin-seno', 'coseno', 'cm'], [F * SEN[th], F, F * COS[th], I * L * B * SEN[th]]);
}

// El valor que muestra una opción es el de su error: exacto, o con «unos» y redondeado a los decimales que escribe.
function muestra(texto, esp) {
  const v = valores(texto)[0], unos = /^unos /.test(plano(texto));
  if (!v) return false;
  const tol = unos ? 0.5 * 10 ** (v.e - v.d) * (v.pi ? Math.PI : 1) + 1e-9 * Math.abs(esp) : 1e-9 * Math.abs(esp);
  return Math.abs(v.x - esp) <= tol + 1e-300 && (!unos || Math.abs(v.x - esp) > 1e-9 * Math.abs(esp));
}

test('«Ahora tú»: cada opción sale de su error, exacta o con «unos», y su siFuera dice ese mismo valor (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), esp = rehecho(i.id, a);
    for (const o of a.opciones) {
      assert.ok(o.id in esp, `${i.id} ${s}: opción ${o.id} sin rehacer («${plano(a.pregunta)}»)`);
      const t = plano(o.texto);
      if (Array.isArray(esp[o.id])) assert.deepEqual(OPC[t], esp[o.id], `${i.id} semilla ${s}, ${o.id}: «${t}»`);
      else assert.ok(muestra(t.split(';')[0], esp[o.id]), `${i.id} semilla ${s}, ${o.id}: dice «${t}», el error da ${esp[o.id]} («${plano(a.pregunta)}»)`);
      if (i.id === 'fuerza-cable' && /paralelos/.test(plano(a.pregunta))) {
        const mismo = !/opuestos/.test(plano(a.pregunta)), atrae = /se atraen/.test(t);
        assert.equal(atrae, o.id === 'alreves' ? !mismo : mismo, `${i.id} ${s}: «${t}»`);
      }
      if (!o.correcta && !Array.isArray(esp[o.id]) && Number.isFinite(valores(t)[0] && valores(t)[0].x) && !/^(iman|mitad)$/.test(o.id) && !(i.id === 'fuerza-cable' && o.id === 'alreves')) {
        assert.ok(plano(o.siFuera).includes(t.split(';')[0]), `${i.id} semilla ${s}: el siFuera de «${t}» no dice su valor: «${plano(o.siFuera)}»`);
      }
    }
  }
});

test('«Ahora tú»: cuatro alternativas distintas, una correcta, ninguna a menos del 2 %, de otro tipo que «Así se resuelve», sin nada roto ni crudo', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), b = i.resuelve.generar(s);
    assert.equal(a.opciones.length, 4, `${i.id} ${s}`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => plano(o.texto))).size, 4);
    const v0 = valores(a.opciones.find(o => o.correcta).texto)[0];
    // «alreves» de los cables paralelos tiene el mismo número y otro verbo: ahí lo que cambia es el sentido.
    if (v0) for (const o of a.opciones) if (!o.correcta && !(i.id === 'fuerza-cable' && o.id === 'alreves')) {
      const v = valores(o.texto)[0]; if (v) assert.ok(Math.abs(v.x - v0.x) > 0.02 * Math.abs(v0.x || 1), `${i.id} ${s}: «${plano(o.texto)}» junto a «${plano(a.opciones[0].texto)}»`);
    }
    const t = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, a.solucion.ecuacion, b.enunciado, b.datos, b.pasos.map(p => [p.texto, p.ecuacion]), b.respuesta]);
    assert.ok(!/NaN|undefined|Infinity|\[object|[_^]|− −|\+ −|(?<![\d,])1π|\b1 vueltas|\b1 amperios/.test(t), `${i.id} ${s}: «${(t.match(/.{0,25}(NaN|undefined|Infinity|\[object|[_^]|− −|\+ −|1π|1 vueltas).{0,25}/) || [''])[0]}»`);
  }
});

test('un color por magnitud: B turquesa, v naranja, F carmín; I, q, m, d, R, r, L, N, n, T, θ y E en tinta', () => {
  const COLOR = { B: 'c-i', v: 'c-o', F: 'c-h' };
  const malos = [];
  const recorre = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => recorre(y, donde));
    if (!x || typeof x !== 'object') return;
    if (typeof x.v === 'string' && x.t !== undefined && COLOR[x.t] && x.v !== COLOR[x.t]) malos.push(`${donde}: ${x.t} en ${x.v}`);
    if (typeof x.v === 'string' && /^(I|q|\|q\||m|d|R|r|L|N|n|T|θ|E|ℓ)$/.test(x.t)) malos.push(`${donde}: ${x.t} pintada`);
    if (typeof x.v === 'string' && x.v === 'c-d') malos.push(`${donde}: verde en «${x.t}»`);
    for (const v of Object.values(x)) if (v && typeof v === 'object') recorre(v, donde);
  };
  for (const i of def.ideas) {
    recorre([i.lee, i.predice.pregunta, i.predice.datos, i.predice.opciones, i.mira.pasos, i.regla.texto, i.regla.ecuacion, i.mundo.parrafos, i.ejemplos], i.id);
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    recorre([j.leyenda, j.lectura(v)], `${i.id} juega`);
    for (let s = 0; s < 30; s++) { const a = i.ahoraTu.generar(s), b = i.resuelve.generar(s); recorre([a.pregunta, a.datos, a.opciones, a.solucion, b.enunciado, b.datos, b.pasos, b.respuesta], `${i.id} ${s}`); }
  }
  // En las figuras: el campo turquesa, la velocidad naranja y la fuerza carmín.
  for (const fg of figuras()) for (const fl of fg[0].flechas || []) {
    const t = String(fl.texto || '');
    if (/^F⃗|F⃗ /.test(t) && fl.color !== 'h') malos.push(`${fg[2]}: flecha «${t}» en ${fl.color}`);
    if (/^v⃗|: v⃗/.test(t) && fl.color !== 'o') malos.push(`${fg[2]}: flecha «${t}» en ${fl.color}`);
    if (/^B⃗/.test(t) && fl.color !== 'i') malos.push(`${fg[2]}: flecha «${t}» en ${fl.color}`);
  }
  assert.deepEqual(malos, []);
});

// Todas las figuras fis-iman de la unidad: Lee, el juego en toda su grilla, Predice y su revelación, Mira, la regla,
// «En el mundo», los ejemplos, 60 semillas de «Así se resuelve» y de «Ahora tú», y la mesa de los dos cables.
function figuras() {
  const figs = [];
  const agrega = (fg, donde) => {
    if (!fg || !fg.datos || fg.pieza !== 'fis-iman') return;
    if (Array.isArray(fg.datos.pasos)) fg.datos.pasos.forEach((d, k) => figs.push([d, { ...(fg.estado || {}), paso: k }, `${donde} paso ${k}`, fg.datos]));
    else figs.push([fg.datos, fg.estado || {}, donde, fg.datos]);
  };
  const grilla = ctrls => {
    let combos = [{}];
    for (const c of ctrls) {
      const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
      combos = combos.flatMap(b => vs.map(v => ({ ...b, [c.id]: v })));
    }
    return combos;
  };
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) agrega(t.dibujo, `${i.id} lee`);
    for (const v of grilla(i.juega.controles)) agrega(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    agrega(i.predice.dibujo, `${i.id} predice`); agrega(i.predice.revelar, `${i.id} revelar`);
    agrega({ pieza: i.mira.pieza, datos: i.mira.datos }, `${i.id} mira`); agrega(i.regla.dibujo, `${i.id} regla`); agrega(i.mundo.figura, `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => agrega(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { agrega(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`); agrega(i.ahoraTu.generar(s).dibujo, `${i.id} ahora tú ${s}`); }
  }
  for (const m of def.laboratorio) if (m.pieza === 'fis-iman') for (const v of grilla(m.controles)) agrega(m.dibujo(v), `${m.id} ${JSON.stringify(v)}`);
  return figs;
}

test('todas las figuras de fis-iman caben en la tarjeta y ningún rótulo pisa a otro', () => {
  const figs = figuras();
  assert.ok(figs.length > 300, `solo ${figs.length} figuras`);
  const { W, ALTO } = P.constantes;
  for (const [, e, donde, d] of figs) {
    const s = P.dibujar(d, e);
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), `${donde}: SVG roto`);
    const { cajas, formas } = P.cajas(d, e);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 1 && c.x1 <= W - 1 && c.y0 >= 1 && c.y1 <= ALTO - 1,
      `${donde}: «${c.t || 'objeto'}» se sale (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.x1.toFixed(1)}, ${c.y1.toFixed(1)})`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
  }
});

test('ninguna figura de Predice ni de un ejemplo escribe lo que se pregunta', () => {
  // Predice 2: la brújula de la Predice apunta como antes (no se ve el campo invertido); Predice 3: el segundo carrete dice
  // «B = ?»; Predice 4: el haz no pasa de la zona; Predice 6: los cables no llevan fuerzas.
  const p = id => plano(JSON.stringify(idea(id).predice.dibujo.datos));
  assert.match(p('espira-solenoide'), /B = \?/);
  assert.ok(!/F⃗/.test(p('fuerza-cable')) && !/F⃗/.test(p('fuerza-carga')));
  const ej = idea('oersted').ejemplos[0].figura.datos;
  assert.ok(ej.textos.some(t => t.t === 'B = ?'));
});

test('Predice: una sola correcta; la misión no está cumplida al abrir y se puede lograr en la grilla del juego', () => {
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    assert.ok(!j.mision.logrado(v), `${i.id}: misión cumplida al abrir`);
    let combos = [{}];
    for (const c of j.controles) {
      const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
      combos = combos.flatMap(b => vs.map(x => ({ ...b, [c.id]: x })));
    }
    assert.ok(combos.some(x => j.mision.logrado(x)), `${i.id}: nadie logra la misión`);
  }
});

test('ningún «_» ni «^» crudo en lo que se lee: Lee, Juega, Predice, Mira, regla, mundo, ejemplos y glosario', () => {
  const malos = [];
  const mira = (x, donde) => { const t = plano(x); if (/[_^]|\bNaN\b|undefined|\[object/.test(t)) malos.push(`${donde}: «${t.match(/.{0,20}([_^]|NaN|undefined|\[object).{0,20}/)[0]}»`); };
  for (const i of def.ideas) {
    i.lee.tarjetas.forEach((t, k) => mira([t.titulo, t.texto, t.ecuacion], `${i.id} lee ${k + 1}`));
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    mira([j.consigna, j.mision.texto, j.mision.bien, j.mision.pista, j.voz, j.leyenda.map(l => [l.s, l.t]), j.lectura(v), j.controles.map(c => c.etiqueta)], `${i.id} juega`);
    mira([i.predice.pregunta, i.predice.datos, i.predice.opciones.map(o => [o.texto, o.siFuera]), i.predice.coincide], `${i.id} predice`);
    i.mira.pasos.forEach((p, k) => mira([p.texto, p.ecuacion], `${i.id} mira ${k + 1}`));
    mira([i.regla.texto, i.regla.ecuacion, i.regla.condicion, i.regla.voz], `${i.id} regla`);
    const m = i.mundo;
    mira([m.hecho, m.parrafos, m.pregunta.texto, m.pregunta.opciones.map(o => [o.texto, o.siFuera]), m.pregunta.porque, m.fuente], `${i.id} mundo`);
    i.ejemplos.forEach((e, k) => mira([e.titulo, e.enunciado, e.datos, e.alternativas, e.solucion.map(p => [p.texto, p.ecuacion]), e.respuesta], `${i.id} ejemplo ${k + 1}`));
  }
  for (const g of def.glosario) mira([g.termino, g.def, g.simple, g.ejemplos], `glosario ${g.termino}`);
  assert.deepEqual(malos, []);
});

// Lecciones e10-e11, 1: ninguna igualdad dentro del párrafo de «Lee» ni de la regla; van en su campo `ecuacion`.
test('ni «Lee» ni la regla traen una igualdad en la prosa', () => {
  for (const i of def.ideas) {
    const textos = [['regla', i.regla.texto], ...i.lee.tarjetas.map(t => [`Lee «${t.titulo}»`, t.texto])];
    for (const [donde, t] of textos) assert.ok(!/[=≤≥]/.test(plano(t)), `${i.id}, ${donde}: igualdad en la prosa: «${plano(t)}»`);
  }
});

test('«En el mundo»: sin datos sin fuente (la corriente del resonador sale de la cuenta, no de un «más de cien amperios»)', () => {
  const t = plano(JSON.stringify(def.ideas.map(i => i.mundo)));
  assert.ok(!/cien amperios/.test(t));
  for (const i of def.ideas) assert.ok(i.mundo.fuente && i.mundo.fuente.length > 20, `${i.id}: «En el mundo» sin fuente`);
  // La corriente del resonador, rehecha: 1,5 T entre μ₀ y 10 000 vueltas por metro.
  assert.ok(cerca(1.5 / (MU * 10000), 119.4, 0.002));
});

test('el glosario define «tesla» (Inducción electromagnética manda a verlo desde «weber») y ningún término se repite', () => {
  const t = def.glosario.map(g => g.termino);
  assert.ok(t.includes('tesla'));
  assert.equal(new Set(t).size, t.length);
  const ind = require('./induccion-electromagnetica.js');
  assert.ok(ind.glosario.some(g => (g.ver || []).includes('tesla')));
});

// Auditoría (10 dic, punto 9 del contrato): la idea del cable no nombra la espira, que se presenta en la idea siguiente
// (ni en Datos ni en las alternativas de sus ejemplos y de «Ahora tú»).
test('la idea del cable recto no usa la espira antes de presentarla', () => {
  const i = def.ideas.find(x => x.id === 'oersted');
  const textos = [...i.ejemplos.map(e => plano([e.enunciado, e.datos, e.alternativas, e.solucion.map(x => [x.texto, x.ecuacion]), e.respuesta])),
    ...Array.from({ length: 60 }, (_, s) => { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
      return plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.datos, r.pasos.map(x => [x.texto, x.ecuacion])]); })];
  for (const t of textos) assert.ok(!/espira/i.test(t), `nombra la espira: ${t.slice(0, 120)}`);
});

// Auditoría (10 dic): la Predice de oersted pregunta qué pasa con el campo al invertir la corriente. El glosario, que se
// puede abrir antes de predecir, no trae un par de ejemplos con la corriente invertida y el giro al revés.
test('el glosario de «mano derecha» no adelanta la Predice de oersted (corriente invertida, campo al revés)', () => {
  const g = def.glosario.find(x => x.termino === 'mano derecha');
  const t = [g.def, g.simple, ...g.ejemplos].map(plano).join(' ');
  assert.ok(!(/horario/.test(t.replace(/antihorario/g, '')) && /antihorario/.test(t)), `trae los dos giros: ${t}`);
  assert.ok(!/se aleja de ti|entra en la pantalla|al revés|se invierte/.test(t), t);
});

// Auditoría (10 dic): «En el mundo» dice solo lo que su fuente respalda. El artículo de Huancayo es de J. K. Ishitsuka
// (Sun and Geosphere, 2015); la OMS da unos 20 μT como valor alto bajo las líneas, no como el de siempre; las notas del
// Minsa sobre el resonador de un hospital puntual se contradicen (instalado o no), así que no se nombra el hospital.
test('«En el mundo»: fuentes bien citadas y hechos con su alcance', () => {
  const m = id => def.ideas.find(i => i.id === id).mundo, txt = x => x.parrafos.map(plano).join(' ');
  assert.match(m('iman-brujula').fuente, /Ishitsuka/);
  assert.match(txt(m('oersted')), /puede llegar a unos 20 μT/);
  assert.ok(!/Cayetano|María Auxiliadora/.test(txt(m('espira-solenoide'))));
});

// Auditoría (10 dic): concordancia «unas … millonésimas», no «unos».
test('concordancia de «unas» con las fracciones femeninas', () => {
  const t = def.ideas.flatMap(i => i.ejemplos.map(e => plano([e.enunciado, e.solucion.map(x => [x.texto, x.ecuacion]), e.respuesta]))).join(' ');
  assert.ok(!/\bunos [\d,]+ (millonésimas|milésimas|milmillonésimas)/.test(t));
});

// Auditoría (10 dic, lección 1): ninguna cuenta con «=» dentro de la prosa de un resuelto: va en su ecuación.
test('las cuentas de los resueltos van en la ecuación, no en el texto', () => {
  const cuenta = /\d\s*[·×+−]\s*\d[^.;:]*=\s*\d/;
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => e.solucion.forEach(s => assert.ok(!cuenta.test(plano(s.texto)), `${i.id} ejemplo ${k + 1}: ${plano(s.texto)}`)));
    for (let s = 0; s < 60; s++) for (const p of i.resuelve.generar(s).pasos) assert.ok(!cuenta.test(plano(p.texto)), `${i.id} resuelve ${s}: ${plano(p.texto)}`);
  }
});

// Lector en frío (10 dic): la corriente sale por el «+» de la pila. En el cartón de Oersted la corriente sube por el
// cable y vuelve a la pila por la izquierda: el «+» queda a la derecha. En el alambre colgado (pila arriba, hilos a
// los dos lados), la corriente hacia la derecha sale del «+» de la izquierda, y hacia la izquierda, del de la derecha.
test('la pila de cada dibujo tiene el «+» del lado por donde sale la corriente', () => {
  const lee = def.ideas.find(i => i.id === 'oersted').lee.tarjetas[0].dibujo;
  assert.equal(lee.datos.pilas[0].mas, 'der', 'cartón: la corriente sube por el cable');
  const al = def.ideas.find(i => i.id === 'fuerza-cable');
  for (const s of [1, -1]) {
    const d = al.juega.dibujo({ I: 0.8, s }).datos;
    assert.equal(d.pilas[0].mas === 'der', s < 0, `juego, corriente hacia la ${s > 0 ? 'derecha' : 'izquierda'}`);
  }
  for (const e of al.ejemplos.filter(e => e.figura && e.figura.datos && e.figura.datos.pilas)) {
    const fl = e.figura.datos.flechas.find(x => x.ang === 0 || x.ang === 180 && !x.color);
    assert.equal(e.figura.datos.pilas[0].mas === 'der', fl.ang === 180, `ejemplo «${e.titulo}»`);
  }
});

// Lector en frío (10 dic): el juego da todo lo que hace falta para comprobar su lectura y su misión (la rapidez del
// haz, el campo del imán), y el «Lee» del alambre no muestra la corriente de la misión (1,2 A).
test('los juegos dicen sus datos y el Lee del alambre no adelanta la misión', () => {
  const idea = id => def.ideas.find(i => i.id === id), lee = id => idea(id).lee.tarjetas.map(t => plano(t.texto)).join(' ');
  assert.match(lee('fuerza-carga'), /2 × 10⁷ m\/s/);
  assert.match(lee('orbita'), /8,8 × 10⁶ m\/s/);
  const al = idea('fuerza-cable');
  assert.match(JSON.stringify(al.juega.dibujo({ I: 0.4, s: -1 }).datos.textos), /0,5 T/);
  assert.ok(!/1,2 A/.test(JSON.stringify(al.lee.tarjetas.map(t => t.dibujo && t.dibujo.datos))), 'el Lee muestra la corriente de la misión');
});

// Lector en frío (10 dic): un ejemplo de nivel 1 no regala su respuesta en Datos con el único seno que se usa.
test('«En contra del campo» da los senos entre los que se elige, no solo el de 180°', () => {
  const e = def.ideas.find(i => i.id === 'fuerza-carga').ejemplos.find(x => x.titulo === 'En contra del campo');
  const d = plano(e.datos);
  assert.match(d, /sen 0°/); assert.match(d, /sen 90°/);
});

// Lector en frío (10 dic): con «vista desde arriba», «hacia arriba» tiene dos sentidos (el techo o el borde de la
// pantalla). Convención: lo vertical de la mesa es «hacia el techo»; en una vista desde arriba, «el borde de arriba de
// la pantalla». El «Lee» de oersted lo dice.
test('vista desde arriba: «arriba» con un solo sentido', () => {
  const o = def.ideas.find(i => i.id === 'oersted');
  assert.match(plano(o.lee.tarjetas[1].texto), /borde de arriba de (la|tu) pantalla/);
  assert.match(plano(o.lee.tarjetas[0].texto), /techo/);
  const textos = [...o.ejemplos.map(e => plano([e.enunciado, e.solucion.map(x => x.texto), e.respuesta])),
    ...def.ideas.find(i => i.id === 'fuerza-cable').mira.pasos.map(p => plano(p.texto || ''))];
  for (const t of textos) assert.ok(!/arriba de la pantalla|pasan hacia arriba|dedos hacia arriba/.test(t.replace(/borde de arriba de la pantalla/g, '')), t);
});

// Lector en frío (10 dic): una respuesta con π («0,96π mT») trae en la solución de «Ahora tú» su valor decimal.
test('«Ahora tú»: la solución da el valor decimal de una respuesta con π', () => {
  for (const id of ['espira-solenoide', 'orbita']) for (let s = 0; s < 60; s++) {
    const a = def.ideas.find(i => i.id === id).ahoraTu.generar(s), c = a.opciones.find(o => o.correcta).texto;
    if (!/π/.test(c)) continue;
    const t = plano(a.solucion.ecuacion), m = / ≈ ([\d ,]+) (mT|μT|μs)$/.exec(t);
    assert.ok(m, `${id}/${s}: «${t}»`);
    const k = c.startsWith('π') ? 1 : +c.split('π')[0].replace(/\s/g, '').replace(',', '.');
    assert.ok(Math.abs(+m[1].replace(/\s/g, '').replace(',', '.') - k * Math.PI) <= 0.006 * k * Math.PI + 0.005, `${id}/${s}: ${t}`);
  }
});

// Lector en frío (10 dic): en «Ahora tú» de la fuerza sobre una carga, la «v» de una velocidad vertical quedaba montada
// sobre el borde punteado de la zona del campo. El rótulo queda dentro de la zona, lejos de su borde.
test('el rótulo de v⃗ y de F⃗ no se monta sobre el borde de la zona del campo', () => {
  const idea = def.ideas.find(i => i.id === 'fuerza-carga');
  for (let s = 0; s < 120; s++) {
    const a = idea.ahoraTu.generar(s); if (!a.dibujo || !a.dibujo.datos.zonas) continue;
    const d = a.dibujo.datos, g = P.geometria(d), z = d.zonas[0], svg = P.dibujar(d);
    const zy = [g.Y(z.y1), g.Y(z.y0)], zx = [g.X(z.x0), g.X(z.x1)];
    for (const m of svg.matchAll(/<text[^>]*x="([\d.]+)" y="([\d.]+)"[^>]*fill="var\(--(?:c-o|c-h)[^"]*"[^>]*>([vF])</g)) {
      const x = +m[1], y = +m[2];
      for (const b of zy) assert.ok(y + 3 < b - 3 || y - 10 > b + 3, `semilla ${s}: «${m[3]}» sobre el borde (y ${y}, borde ${b})`);
      for (const b of zx) assert.ok(Math.abs(x - b) > 8, `semilla ${s}: «${m[3]}» sobre el borde (x ${x}, borde ${b})`);
    }
  }
});
