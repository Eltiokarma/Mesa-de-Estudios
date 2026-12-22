// Prueba propia de «Termodinámica» (fisica.termodinamica): las cuentas de los 90 ejemplos rehechas con fórmulas escritas
// aquí (no las del archivo); cada alternativa de nivel 3 rehecha desde su error y nombrada en el resuelto; cada distractor
// de «Ahora tú» rehecho desde el enunciado y su código de error, con su valor dicho en el siFuera; un color por magnitud
// (P naranja, V y ΔV turquesa, T y ΔT carmín, Q violeta); las letras de nivel 3 repartidas; ninguna alternativa a menos
// del 2 % ni adivinable por su largo; nada roto ni crudo; todas las figuras de fis-termo dentro de la tarjeta y sin
// rótulos encimados; Juliaca a 0,62 atm como en Química; los ids de Predice de las ideas que no cambian; y el avance.
// El validador común (teoria.test.js) corre además las reglas de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-termo.js');
const def = require('./termodinamica.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}`
  : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
const sinMiles = t => plano(t).replace(/(\d)[   ](?=\d{3}\b)/g, '$1');
const numeros = t => [...sinMiles(t).matchAll(/[−-]?\d+(?:,\d+)?/g)].map(m => +m[0].replace('−', '-').replace(',', '.'));
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
// El primer número que se ve es el valor esperado redondeado a los decimales que muestra (en %, la fracción por 100).
const mostrado = (texto, esp) => {
  const t = sinMiles(texto), m = t.match(/[−-]?\d+(?:,(\d+))?/);
  if (!m) return false;
  const x = +m[0].replace('−', '-').replace(',', '.'), d = m[1] ? m[1].length : 0, e = /%/.test(t) && Math.abs(esp) <= 5 ? 100 * esp : esp;
  return Math.abs(x - e) <= 0.5 * 10 ** -d + 1e-9;
};
const idea = id => def.ideas.find(i => i.id === id);
const R = 8.31, K = t => t + 273, CAL = 4.18;

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['gas-ideal', 'trabajo-area', 'primera-ley', 'cuatro-procesos', 'ciclo', 'maquina-termica']);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

// Respuestas, rehechas aparte. Trabajo en J con kPa · L; U = 3/2 nRT para un gas monoatómico; cv = 3/2 R (helio) y 5/2 R
// (oxígeno, aire); cp = cv + R; η = W/Qcal; Carnot: η = 1 − Tfrío/Tcal; refrigeradora: Qcal = Qfrío + W.
const RESPUESTAS = {
  'gas-ideal': [1 * R * 300 / 10, K(27), 83.1 * 10 / (R * 200), 1.5 * 100 * 6, 1.5 * 2 * R * 100,
    200 * K(57) / K(27), 100 * 30 / 10, 4 * 450 / 300, 2 * R * 300 / 0.05, 3 / 0.62,
    300 * 2 * 3, 300 * 8.31 / (R * K(27)), 1.5 * 0.5 * R * 400, K(27) * 8 / 6 - 273, 300 * K(-3) / K(27)],
  'trabajo-area': [200 * 3, 150 * -4, 0, 200000 * 0.003, 300 * 3,
    (100 + 300) / 2 * 2, 200 * 2 + 100 * 1, 300 * 3 - 100 * 3, 3 + 500 / 250, 120000 * 0.01 * 0.2,
    400 * 2, (100 + 300) / 2 * -4, 900 / 0.003 / 1000, 0, 60 * 20 / 1000],
  'primera-ley': [500 - 200, 100 - 250, 300, -400, 120 + 80,
    100 * CAL - 218, 500 - 200, 600 - 450, 1000 - 200 * 2, 2500 + 500,
    -350, -300 + 500, 900 + 150 * 4, 50 * CAL - 109, 400 - 300],
  'cuatro-procesos': [2 * 1.5 * R * 50, 2 * 2.5 * R * 50, 300, 250, 20 + R,
    3 * R * 40, 2.5 * R * 100, 2 * 2.5 * R * 20, 249.3 / (1.5 * R), 500,
    4 * 2.5 * R * 25, -2 * 1.5 * R * 40, 600, 831 / (0.5 * 2.5 * R), 300 * 2.5 / 1.5],
  ciclo: [3 * 200, 500 / 2000 * 100, 1500 - 450, 0, 800 - 500,
    0.3 * 2000, 500 / 0.2, (300 - 100) * (3 - 1) / 2, -600, 200 * 30,
    (300 - 100) * 3 / 2400 * 100, 800 / 0.4 - 800, 1000 + 500 - 1200, 200000 * 0.004, null],
  'maquina-termica': [(1 - 300 / 500) * 100, (1 - K(27) / K(327)) * 100, 2000 * (1 - 300 / 400), 600 + 200, null,
    300 / (1 - 0.6), 900 * 400 / 600, 800 * (1 - 0.25), 1000 - 750, 1000 * (1 - 300 / 500) / 2,
    (1 - K(27) / K(227)) * 100, null, 600 - 150, 300 / (1 - 0.5), null],
};
// Las respuestas que son una elección: el motor A (30 % contra 20 %), «no es posible» (más que el 25 % ideal),
// 300 J (por debajo del tope 1200 · 1/3 = 400 J) y el foco frío (60 % contra unos 58,3 %).
const TEXTOS = { ciclo: { 15: 'motor A' }, 'maquina-termica': { 5: 'No es posible', 12: '300 J', 15: 'foco frío' } };

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  assert.ok(1200 * (1 - 400 / 600) > 300 && 1 - 300 / 400 < 0.4 && 1 - 200 / 500 > 1 - 250 / 600);
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const esp = RESPUESTAS[i.id][k], r = plano(e.respuesta);
    if (esp === null) return assert.ok(r.includes(TEXTOS[i.id][k + 1]), `${i.id} ejemplo ${k + 1}: «${r}»`);
    assert.ok(numeros(r).some(x => cerca(x, esp)), `${i.id} ejemplo ${k + 1}: espero ${esp}, dice «${r}»`);
  });
});

// Nivel 3: cada alternativa, rehecha desde el error que la produce (null: una frase, se revisa aparte).
const ALTERNATIVAS = {
  'gas-ideal': [
    [300 * 3 / 2, 300 * 2, 300 * 2 * 3, 300 * 3, 300 * 2 / 3],                                    // suma, solo P, bien, solo V, P/V
    [1, 300 * 8.31 / (R * 27), 300000 * 8.31 / (R * 300), 300 * 0.00831 / (R * 300), 300 * 8.31 / (0.082 * 300)],
    [0.5 * R * 400 * 1, 2.5 * 0.5 * R * 400, 1.5 * 0.5 * R * 127, 2 * 0.5 * R * 400, 1.5 * 0.5 * R * 400],
    [27 * 8 / 6, K(27) * 8 / 6 - 273, K(27) * 8 / 6, K(27) * 6 / 8 - 273, 27 * 6 / 8],
    [300 * -3 / 27, 300 * K(27) / K(-3), 300 - 3, 300 * K(-3) / K(27), 300 - 270],
  ],
  'trabajo-area': [
    [100 * 2, 400 * 2, 250 * 2, 400 * 3, 100 * 2 + 400 * 1],
    [800, -300 * 4, -100 * 4, -200 * 4, -400 * 4],
    [900 / 3, 900 / 5, 900 / 7, 900 / 2, 900],
    [1600, 800, -800, 400, 0],
    [1200, 1.8, 60 * 20 / 1000, 60 * 10 / 1000, -1.2],
  ],
  'primera-ley': [
    [0, 350, -700, -350, 700],
    [200, -800, 800, -200, -300],
    [900, 300, 1500, 1800, 2100],
    [50 - 109, 50 * CAL + 109, -100, 50 * CAL, 100],
    [700, 100, 400, -300, -100],
  ],
  'cuatro-procesos': [
    [4 * 1.5 * R * 25, 4 * R * 25, 4 * 3.5 * R * 25, 4 * 4 * R * 25, 4 * 2.5 * R * 25],
    [0, 2 * 1.5 * R * 40, -2 * 1.5 * R * 40, -2 * 2.5 * R * 40, -2 * R * 40],
    null,
    [831 / (0.5 * 1.5 * R) / 10 * 10, 831 / (0.5 * 3.5 * R), 831 / (0.5 * R), 831 / (0.5 * 2.5 * R), 831 / (2.5 * R)],
    [300, 500, 300 * 0.6, 300 * 1.4, 800],
  ],
  ciclo: [
    [0.25, 0.375, 0.125, 0.75, 0.2],
    [2000, 800 * 0.4, 800 * 0.6, 2000 + 800, 1200],
    [2700, 300, 0, -300, 1500],
    [0.8, 800000, 1600, 800, 0],
    null,
  ],
  'maquina-termica': [
    [1 - 27 / 227, 0.4, 300 / 500, 27 / 227, 200 / 300],
    [600, 500, 450, 300, 1200],
    [750, 600, 150, -450, 450],
    [600, 800, 450, 500, 150],
    null,
  ],
};

test('nivel 3: cada alternativa sale de su error, y el resuelto la nombra', () => {
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const esp = ALTERNATIVAS[i.id][k], sol = plano(e.solucion.map(p => [p.texto, p.ecuacion]));
    assert.equal(e.alternativas.length, 5, `${i.id} ejemplo ${11 + k}`);
    e.alternativas.forEach((a, j) => {
      if (esp) assert.ok(mostrado(a, esp[j]), `${i.id} ejemplo ${11 + k}, alternativa ${'ABCDE'[j]}: dice «${plano(a)}», el error da ${esp[j]}`);
      const t = plano(a), num = (t.match(/[−+-]?\d[\d  ]*(?:,\d+)?/) || [null])[0];
      assert.ok((num && sol.includes(num.trim())) || sol.toLowerCase().includes(t.toLowerCase().slice(0, 14)), `${i.id} ejemplo ${11 + k}: el resuelto no nombra «${t}»`);
    });
  });
});

test('nivel 3: la letra de la correcta se reparte (seis veces cada una) y la respuesta dice su letra y su valor', () => {
  const cuenta = {};
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const r = plano(e.respuesta), letra = r[0];
    cuenta[letra] = (cuenta[letra] || 0) + 1;
    const alt = plano(e.alternativas['ABCDE'.indexOf(letra)]).replace(/^unos /, '');
    const clave = /^[−+-]?\d/.test(alt) ? alt.match(/[−+-]?\d[\d  ]*(?:,\d+)?/)[0] : alt.split(':')[0].replace(/^El /, '');
    assert.ok(r.toLowerCase().includes(clave.toLowerCase()), `${i.id} ejemplo ${11 + k}: «${r}» no es «${alt}»`);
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

// «Ahora tú»: cada distractor rehecho desde los números del enunciado y su código de error.
function rehecho(id, a) {
  const q = plano(a.pregunta), n = numeros(q);
  const de = (ids, vals) => Object.fromEntries(ids.map((k, j) => [k, vals[j]]));
  if (id === 'gas-ideal') {
    if (/tanque rígido/.test(q)) { const [P1, t1, t2] = n; return de(['c', 'celsius', 'inversa', 'cambio'], [P1 * K(t2) / K(t1), P1 * t2 / t1, P1 * K(t1) / K(t2), P1 * K(t2) / K(t1) - P1]); }
    if (/helio/.test(q)) { const [m, t1, t2] = n, d = t2 - t1; return de(['c', 'sin-32', 'final', 'cp'], [1.5 * m * R * d, m * R * d, 1.5 * m * R * K(t2), 2.5 * m * R * d]); }
    const [V, m, t] = n; return de(['c', 'celsius', 'sin-n', 'atm'], [m * R * K(t) / V, m * R * t / V, R * K(t) / V, 0.082 * m * K(t) / V]);
  }
  if (id === 'trabajo-area') {
    if (/primero se expande/.test(q)) { const [V1, P1, V2, P2] = n, d = V2 - V1; return de(['c', 'orden', 'recta', 'dif'], [P1 * d, P2 * d, (P1 + P2) / 2 * d, (P2 - P1) * d]); }
    if (/primero sube/.test(q)) { const [V1, P1, V2, P2] = n, d = V2 - V1; return de(['c', 'orden', 'recta', 'dif'], [P2 * d, P1 * d, (P1 + P2) / 2 * d, (P2 - P1) * d]); }
    if (/recta/.test(q)) { const [V1, P1, V2, P2] = n, d = V2 - V1; return de(['c', 'alta', 'baja', 'triangulo'], [(P1 + P2) / 2 * d, Math.max(P1, P2) * d, Math.min(P1, P2) * d, Math.abs(P2 - P1) * d / 2]); }
    const [Pa, V1, V2] = n, d = V2 - V1; return de(['c', 'final', 'signo', 'suma'], [Pa * d, Pa * V2, -Pa * d, Pa * (V1 + V2)]);
  }
  if (id === 'primera-ley') {
    // Con signo: Q > 0 si recibe calor, W > 0 si el gas hace trabajo, ΔU > 0 si sube.
    const num = re => { const m = q.match(re); return m ? +m[1].replace(/\s/g, '') : null; };
    const cal = num(/(\d[\d ]*) cal/), Q = cal !== null ? cal * CAL * (/cede/.test(q) ? -1 : 1) : (num(/recibe (\d[\d ]*) J de calor/) ?? (num(/cede (\d[\d ]*) J de calor/) === null ? null : -num(/cede (\d[\d ]*) J de calor/)));
    const W = num(/hace (\d[\d ]*) J de trabajo/) ?? (num(/recibe (\d[\d ]*) J de trabajo/) === null ? null : -num(/recibe (\d[\d ]*) J de trabajo/));
    const U = num(/sube (\d[\d ]*) J/) ?? (num(/baja (\d[\d ]*) J/) === null ? null : -num(/baja (\d[\d ]*) J/));
    if (/¿Cuánto calor|¿Cuánto vale Q/.test(q)) return de(['c', 'resta', 'du', 'signo'], [U + W, U - W, U, -(U + W)]);
    if (/¿Cuánto trabajo/.test(q)) return de(['c', 'cal', 'suma', 'signo'], [Q - U, cal - U, Q + U, U - Q]);
    return de(['c', 'suma', 'todo', 'signo'], [Q - W, Q + W, Q, W - Q]);
  }
  if (id === 'cuatro-procesos') {
    if (/presión fija/.test(q)) { const [m, d] = n; return de(['c', 'cv', 'solo-w', 'diato'], [2.5 * m * R * d, 1.5 * m * R * d, m * R * d, 3.5 * m * R * d]); }
    if (/funda/.test(q)) { const [m, d] = n; return de(['c', 'signo', 'cero', 'cp'], [1.5 * m * R * d, -1.5 * m * R * d, 0, 2.5 * m * R * d]); }
    const [m, d] = n, cv = /oxígeno/.test(q) ? 2.5 : 1.5; return de(['c', 'cp', 'sin-cv', 'cero'], [cv * m * R * d, (cv + 1) * m * R * d, m * R * d, 0]);
  }
  if (id === 'ciclo') {
    if (/eficiencia\?/.test(q)) { const [Qc, Qf] = n, W = Qc - Qf; return de(['c', 'frio', 'w', 'suma'], [W / Qc, Qf / Qc, W / Qf, W / (Qc + Qf)]); }
    if (/echa al aire/.test(q)) { const [e, W] = n, x = e / 100; return de(['c', 'qcal', 'por', 'div'], [W / x - W, W / x, W * (1 - x), W / (1 - x)]); }
    const [V1, V2, P1, P2] = n, d = V2 - V1; return de(['c', 'arriba', 'suma', 'cero'], [(P2 - P1) * d, P2 * d, (P1 + P2) * d, 0]);
  }
  if (/refrigeradora/.test(q)) { const [Qf, W] = n; return de(['c', 'sin-w', 'resta', 'solo-w'], [Qf + W, Qf, Qf - W, W]); }
  if (/°C/.test(q)) { const [tc, tf] = n, Tc = K(tc), Tf = K(tf); return de(['c', 'celsius', 'fraccion', 'frio'], [1 - Tf / Tc, 1 - tf / tc, Tf / Tc, (Tc - Tf) / Tf]); }
  const [Tc, Tf, Q] = n; return de(['c', 'frio', 'todo', 'div'], [Q * (1 - Tf / Tc), Q * Tf / Tc, Q, Q * (Tc - Tf) / Tf]);
}

test('«Ahora tú»: cada alternativa sale de su error, y su siFuera dice ese mismo valor (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), esp = rehecho(i.id, a);
    for (const o of a.opciones) {
      assert.ok(o.id in esp, `${i.id} ${s}: opción ${o.id} sin rehacer («${plano(a.pregunta)}»)`);
      assert.ok(mostrado(o.texto, esp[o.id]), `${i.id} semilla ${s}, ${o.id}: dice «${o.texto}», el error da ${esp[o.id]} («${plano(a.pregunta)}»)`);
      if (!o.correcta) assert.ok(plano(o.siFuera).includes(o.texto), `${i.id} semilla ${s}: el siFuera de «${o.texto}» no dice su valor`);
    }
  }
});

test('«Ahora tú»: cuatro alternativas distintas, ninguna a menos del 2 %, de otro tipo que «Así se resuelve», sin nada roto ni crudo', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), b = i.resuelve.generar(s);
    assert.equal(a.opciones.length, 4, `${i.id} ${s}`);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    assert.equal(new Set(a.opciones.map(o => o.texto)).size, 4);
    const k = numeros(a.opciones.find(o => o.correcta).texto)[0];
    for (const o of a.opciones) if (!o.correcta) assert.ok(Math.abs(numeros(o.texto)[0] - k) >= 0.02 * Math.abs(k || 1), `${i.id} ${s}: «${o.texto}» junto a ${k}`);
    const forma = t => plano(t).replace(/[\d,  ]+/g, '').slice(0, 45);
    assert.notEqual(forma(a.pregunta), forma(b.enunciado), `${i.id} ${s}: mismo tipo`);
    const t = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, a.solucion.ecuacion, b.enunciado, b.datos, b.pasos.map(p => [p.texto, p.ecuacion]), b.respuesta]);
    assert.ok(!/NaN|undefined|Infinity|\[object|[_^]|− −|\+ −| 1 mol de [a-z]+ se calientan/.test(t), `${i.id} ${s}: «${(t.match(/.{0,25}(NaN|undefined|Infinity|\[object|[_^]|− −|\+ −| 1 mol).{0,25}/) || [''])[0]}»`);
  }
});

test('«Ahora tú»: cada opción incorrecta dice el valor exacto de su error, o «unos» si lo redondea (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    for (const o of i.ahoraTu.generar(s).opciones) {
      if (o.correcta || !Number.isFinite(o.valor)) continue;
      const t = sinMiles(o.texto), m = t.match(/[−-]?\d+(?:,(\d+))?/), v = /%$/.test(t) ? 100 * o.valor : o.valor;
      const x = +m[0].replace('−', '-').replace(',', '.'), d = m[1] ? m[1].length : 0;
      if (v !== 0) assert.notEqual(x, 0, `${i.id} ${s}: «${o.texto}» vale ${v}`);
      const tol = /^unos /.test(t) ? 0.5 * 10 ** -d + 1e-9 : 1e-9 * Math.max(1, Math.abs(v));
      assert.ok(Math.abs(x - v) <= tol, `${i.id} ${s}: «${o.texto}» no es ${v}`);
      if (/^unos /.test(t)) assert.ok(Math.abs(x - v) > 1e-9 * Math.max(1, Math.abs(v)), `${i.id} ${s}: «${o.texto}» es exacto y lleva «unos»`);
    }
  }
});

test('un color por magnitud: P naranja, V y ΔV turquesa, T y ΔT carmín, Q violeta; W, U y η en tinta', () => {
  const COLOR = { P: 'c-o', V: 'c-i', 'ΔV': 'c-i', T: 'c-h', 'ΔT': 'c-h', Q: 'c-f' };
  const malos = [];
  const recorre = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => recorre(y, donde));
    if (!x || typeof x !== 'object') return;
    if (typeof x.v === 'string' && x.t !== undefined && COLOR[x.t] && x.v !== COLOR[x.t]) malos.push(`${donde}: ${x.t} en ${x.v}`);
    if (typeof x.v === 'string' && /^(W|U|ΔU|η)$/.test(x.t)) malos.push(`${donde}: ${x.t} pintada`);
    for (const v of Object.values(x)) if (v && typeof v === 'object') recorre(v, donde);
  };
  for (const i of def.ideas) {
    recorre([i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos], i.id);
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    recorre([j.leyenda, j.lectura(v)], `${i.id} juega`);
    for (let s = 0; s < 30; s++) recorre([i.ahoraTu.generar(s), i.resuelve.generar(s)], `${i.id} ${s}`);
  }
  assert.deepEqual(malos, []);
});

test('todas las figuras de fis-termo caben con 4 de margen y ningún rótulo pisa a otro', () => {
  const figs = [];
  const agrega = (fg, donde) => {
    if (!fg || !fg.datos || fg.pieza !== 'fis-termo') return;
    if (Array.isArray(fg.datos.pasos)) fg.datos.pasos.forEach((_, k) => figs.push([fg.datos, { ...(fg.estado || {}), paso: k }, `${donde} paso ${k}`]));
    else figs.push([fg.datos, fg.estado || {}, donde]);
  };
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) agrega(t.dibujo, `${i.id} lee`);
    const combos = [{}];
    for (const c of i.juega.controles) {
      const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
      const nuevos = []; for (const b of combos) for (const v of vs) nuevos.push({ ...b, [c.id]: v }); combos.splice(0, combos.length, ...nuevos);
    }
    for (const v of combos) agrega(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    agrega(i.predice.dibujo, `${i.id} predice`); agrega(i.predice.revelar, `${i.id} revelar`);
    agrega(i.mira.dibujo || (i.mira.datos && { pieza: 'fis-termo', datos: i.mira.datos }), `${i.id} mira`); agrega(i.regla.dibujo, `${i.id} regla`);
    i.ejemplos.forEach((e, k) => agrega(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { agrega(i.resuelve.generar(s).dibujo, `${i.id} resuelve ${s}`); agrega(i.ahoraTu.generar(s).dibujo, `${i.id} ahora tú ${s}`); }
  }
  for (const m of def.laboratorio.filter(m => m.pieza === 'fis-termo')) {   // la mesa 3D tiene su propia prueba
    const v = Object.fromEntries(m.controles.map(c => [c.id, c.inicio])); agrega(m.dibujo(v), m.id);
    for (const c of m.controles) for (const x of (c.opciones ? c.opciones.map(o => o.valor) : [c.min, c.max])) agrega(m.dibujo({ ...v, [c.id]: x }), `${m.id} ${c.id}=${x}`);
  }
  assert.ok(figs.length > 150, `solo ${figs.length} figuras`);
  const { W, ALTO } = P.constantes;
  for (const [d, e, donde] of figs) {
    const s = P.dibujar(d, e);
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), `${donde}: SVG roto`);
    const { cajas, formas } = P.cajas(d, e);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5,
      `${donde}: «${c.t || 'objeto'}» se sale (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.x1.toFixed(1)}, ${c.y1.toFixed(1)})`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
  }
});

test('Juliaca a 0,62 atm (unos 63 kPa) y el agua hirviendo ahí a unos 87 °C, como en Temperatura y calor', () => {
  const t = JSON.stringify(def);
  assert.match(t, /0,62 atm/); assert.match(t, /63 kPa/); assert.match(t, /87 °C/);
  assert.ok(!/0,6 atm\b|88 °C/.test(t));
  assert.match(JSON.stringify(require('./temperatura-y-calor.js')), /0,62 atm/);
  assert.ok(cerca(0.62 * 101.3, 63, 0.01) && cerca(63 * 2.6, 164, 0.01));
});

test('Predice: datos sin fórmula; ids de las predicciones que se conservan; la misión no está cumplida al abrir', () => {
  const ids = Object.fromEntries(def.ideas.map(i => [i.id, i.predice.opciones.map(o => o.id).join(' ')]));
  assert.equal(ids['primera-ley'], 'c suma todo signo');
  assert.equal(ids['cuatro-procesos'], 'c cero menos nose');
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    for (const d of i.predice.datos) if (!/^1 [^=]+= 1/.test(plano(d))) assert.ok(!/=\s*[A-Za-zΔη]|[A-Za-z] =/.test(plano(d)), `${i.id}: «${plano(d)}» parece fórmula`); // «1 kPa · 1 L = 1 J» es una equivalencia
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    assert.ok(!j.mision.logrado(v), `${i.id}: misión cumplida al abrir`);
  }
});

test('ningún «_» ni «^» crudo en lo que se lee: Lee, Juega, Predice, Mira, regla, mundo, ejemplos y glosario', () => {
  const malos = [];
  const mira = (x, donde) => { const t = plano(x); if (/[_^]/.test(t)) malos.push(`${donde}: «${t.match(/.{0,20}[_^].{0,20}/)[0]}»`); };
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

// Auditoría del 3 dic (lecciones e10-e11, 1): ninguna ecuación dentro del párrafo de «Lee» ni de la regla; van en su
// campo `ecuacion`, una por renglón. La regla 4 traía «W = 0 y Q = ΔU…» en la prosa, y «Lee» 4, «c_v = 1,5 · R».
test('ni «Lee» ni la regla traen una igualdad o una fórmula en la prosa', () => {
  for (const idea of def.ideas) {
    const textos = [['regla', idea.regla.texto], ...idea.lee.tarjetas.map(t => [`Lee «${t.titulo}»`, t.texto])];
    for (const [donde, t] of textos) {
      const s = plano(t);
      assert.ok(!/[=≤≥]/.test(s.replace(/\d+ kPa · 1 L = 1 J/g, '')), `${idea.id}, ${donde}: igualdad en la prosa: «${s}»`);
      assert.ok(!/\b[nR] · [nRT]\b|\(3\/2\)/.test(s), `${idea.id}, ${donde}: fórmula en la prosa: «${s}»`);
    }
  }
});

// Lector en frío (3 dic): en las barras, «hacia arriba» era «entra» para Q y «sale» para W sin decirlo. Cada barra de Q o
// W con valor dice ahora si entra o sale, de acuerdo con su signo.
test('las barras de Q y W dicen si la energía entra o sale, según su signo', () => {
  const ley = def.ideas.find(i => i.id === 'primera-ley');
  let vistas = 0;
  for (const Q of [300, 450, 600]) for (const W of [0, 150, 300]) {
    const fig = ley.juega.dibujo({ Q, W });
    for (const b of fig.datos.panel.barras.filter(b => b.rotulo === 'Q' || b.rotulo === 'W')) {
      if (!b.valor) continue;
      const esperado = (b.rotulo === 'Q') === (b.valor > 0) ? 'entra' : 'sale';
      assert.equal(b.sub, esperado, `Q = ${Q}, W = ${W}: barra ${b.rotulo} de ${b.valor}`);
      vistas++;
    }
    assert.match(P.dibujar(fig.datos), />(entra|sale)</);
  }
  assert.ok(vistas > 10);
});

// ---------- Mesa 3D «La misma energía, cuatro destinos» (Mesa 7, 22 dic 2026; sin el baño de agua desde la auditoría) ----------
test('mesa 3D: la lectura reparte la energía como la cuenta a mano, y cada reto se logra con el caso que dice', () => {
  const mesa = def.laboratorio[0];
  assert.equal(mesa.id, 'energia-3d');
  for (const E of [20, 30, 40, 50, 60]) for (const [gas, cv] of [['diatomico', 2.5], ['monoatomico', 1.5]]) for (const t of [0.25, 0.5, 1]) {
    // [entra, primera parte, segunda parte], con W = Q/(cv + 1) a presión fija y η = 1 − 300/600.
    const q = E * t, esp = { libre: [q, q * cv / (cv + 1), q / (cv + 1)], trabado: [q, q, 0], inflador: [0, q], motor: [q, q / 2, q / 2] };
    for (const caso of Object.keys(esp)) {
      const ns = numeros(mesa.lectura({ caso, gas, E, t }));
      esp[caso].forEach((x, i) => assert.ok(Math.abs(ns[i] - x) <= 0.0501, `${caso} ${gas} ${E} ${t}: ${ns} ≠ ${esp[caso]}`));
    }
  }
  const r = mesa.invitaciones, v = (caso, gas, E, t = 1) => ({ caso, gas, E, t }), air = 'diatomico', he = 'monoatomico';
  assert.ok(r[0].logrado(v('trabado', air, 50)) && r[0].logrado(v('trabado', he, 20, 0.3)) && !r[0].logrado(v('libre', air, 50)) && !r[0].logrado(v('inflador', air, 50)));
  assert.ok(r[1].logrado(v('trabado', air, 50), [v('libre', air, 50), v('trabado', air, 50)]) && !r[1].logrado(v('trabado', air, 50), [v('libre', he, 50), v('trabado', air, 50)]));
  assert.ok(r[2].logrado(v('libre', he, 50)) && !r[2].logrado(v('libre', air, 50)));
  assert.ok(r[3].logrado(v('trabado', air, 50)) && r[3].logrado(v('trabado', he, 30)) && !r[3].logrado(v('trabado', he, 50)));
  assert.ok(r[4].logrado(v('inflador', air, 60, 0.9)) && !r[4].logrado(v('inflador', air, 60, 0.3)));
  assert.ok(r[5].logrado(v('motor', he, 50), [v('motor', air, 50), v('motor', he, 50)]) && !r[5].logrado(v('motor', he, 50), [v('motor', he, 50)]));
});

// Regla 3 (auditoría del laboratorio, 22 dic): la Predice de «Cuatro procesos del gas» pregunta el calor de una expansión a
// temperatura fija (Q = W, con ΔU = 0). La mesa 3D no ofrece el baño de agua ni escribe esa regla en ningún texto.
test('mesa 3D: no muestra el isotérmico que pregunta la Predice de la idea 4, y lo que se lee cuadra con el reloj a medio paso', () => {
  const mesa = def.laboratorio[0], D3 = require('../../../nucleo/termo3d.js');
  assert.match(plano(def.ideas.find(i => i.id === 'cuatro-procesos').predice.pregunta), /temperatura fija.*¿Cuánto calor recibe\?/);
  const casos = mesa.controles.find(c => c.id === 'caso').opciones.map(o => o.valor);
  assert.deepEqual(casos, ['libre', 'trabado', 'inflador', 'motor']);
  assert.equal(mesa.controles.find(c => c.id === 'caso').inicio, 'libre');
  assert.match(mesa.titulo, /cuatro destinos/);
  const textos = [mesa.titulo, mesa.consigna].concat(mesa.invitaciones.flatMap(i => [i.texto, i.bien, i.pista || ''])).map(plano).join(' | ');
  assert.ok(!/Q = W|ΔU = 0|baño|isot[eé]rmic|temperatura no cambia|todo el calor que entra termin[ae] como trabajo/i.test(textos), textos);
  for (const caso of casos) for (const gas of ['diatomico', 'monoatomico']) for (const t of [0.3, 1]) {
    const l = plano(mesa.lectura({ caso, gas, E: 50, t })), d = JSON.stringify(mesa.dibujo({ caso, gas, E: 50, t }).datos.columnas);
    assert.ok(!/ΔU = 0 J|= 0 J \+/.test(l) || caso === 'trabado', `${caso}: ${l}`);
    if (caso !== 'trabado' && caso !== 'motor' && caso !== 'inflador') assert.ok(!/"ΔU = 0 J"/.test(d), `${caso}: ${d}`);
  }
  // Un estado viejo guardado con el baño de agua no reparte la energía en la lectura.
  assert.ok(!/ΔU|W/.test(plano(mesa.lectura({ caso: 'bano', gas: 'diatomico', E: 50, t: 0.6 }))));
  // El reloj corre con decimales de sobra (t = 0,1388…): lo que se lee sale de t = 0,14 y cuadra con un decimal.
  // Pistón libre, aire, 50 J: Q = 7 J, ΔU = 5/7 · 7 = 5 J, W = 2 J. Motor: Qcal = 7 J, W = Qfrío = 3,5 J.
  assert.equal(plano(mesa.lectura({ caso: 'libre', gas: 'diatomico', E: 50, t: 0.1388 })), 'Q = ΔU + W: 7 J = 5 J + 2 J');
  assert.equal(plano(mesa.lectura({ caso: 'motor', gas: 'diatomico', E: 50, t: 0.1388 })).replace(/_/g, '').replace(/\u00a0/g, ' '), 'Qcal = 7 J: W = 3,5 J y Qfrío = 3,5 J');
  // Motor a 0,73 de la vuelta: Qcal = 36,5 J y las mitades, 18,25 J (con un decimal daban 18,3 + 18,3 ≠ 36,5).
  assert.equal(plano(mesa.lectura({ caso: 'motor', gas: 'diatomico', E: 50, t: 0.7312 })).replace(/_/g, '').replace(/\u00a0/g, ' '), 'Qcal = 36,5 J: W = 18,25 J y Qfrío = 18,25 J');
  const m = D3.escena({ caso: 'motor', gas: 'diatomico', E: 50, t: 0.7312 }).datos.columnas;
  assert.deepEqual([m.entra.rotulo].concat(m.sale.map(x => x.rotulo)), ['Qcal = 36,5 J', 'Qfrío = 18,25 J', 'W = 18,25 J']);
  // En cada centésimo y con cada energía, los números que se leen suman lo que entra.
  const nums = x => (plano(x).replace(/_/g, '').replace(/\u00a0/g, ' ').match(/−?\d+(?:,\d+)?(?= J)/g) || []).map(q => Number(q.replace('−', '-').replace(',', '.')));
  for (const E of [20, 30, 40, 50, 60]) for (const gas of ['diatomico', 'monoatomico']) for (let k = 0; k <= 100; k++) {
    const a = nums(mesa.lectura({ caso: 'libre', gas, E, t: k / 100 + 0.004 })), b = nums(mesa.lectura({ caso: 'motor', gas, E, t: k / 100 + 0.004 }));
    assert.ok(Math.abs(a[0] - a[1] - a[2]) < 1e-9, `libre ${gas} ${E} ${k}: ${a}`);
    assert.ok(Math.abs(b[0] - b[1] - b[2]) < 1e-9, `motor ${E} ${k}: ${b}`);
  }
});
