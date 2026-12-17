// Prueba propia de «Temperatura y calor» (fisica.temperatura-y-calor): las cuentas de los 90 ejemplos rehechas con
// fórmulas escritas aquí (no las del archivo); cada alternativa incorrecta de nivel 3 rehecha desde su error, con su
// valor nombrado en el resuelto; cada distractor de «Ahora tú» rehecho desde el enunciado y su código de error, con su
// valor dicho en el siFuera; un color por magnitud (T carmín, Q violeta, c, C y k turquesa, L naranja); las letras de
// nivel 3 repartidas; ninguna alternativa a menos del 2 % ni adivinable por su largo; nada roto ni crudo; todas las
// figuras dentro de la tarjeta y sin rótulos encimados; Juliaca a 0,62 atm y 87 °C como en Química; y el avance.
// El validador común (teoria.test.js) corre además las reglas de calidad 2.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-calor.js');
require('../../../nucleo/kit/piezas/ejes.js');
const def = require('./temperatura-y-calor.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}`
  : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : x.llave ? plano(x.llave) : '');
// Todos los números de un texto, con coma decimal, miles con espacio y el signo menos de verdad.
const numeros = t => [...plano(t).replace(/(\d)[   ](?=\d{3}\b)/g, '$1').matchAll(/[−-]?\d+(?:,\d+)?/g)].map(m => +m[0].replace('−', '-').replace(',', '.'));
const val = t => numeros(t)[0];
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
// El número que se ve es el valor del error redondeado a los decimales que muestra.
const mostrado = (texto, esp) => {
  const m = plano(texto).replace(/(\d)[   ](?=\d{3}\b)/g, '$1').match(/[−-]?\d+(?:,(\d+))?/);
  if (!m) return false;
  const x = +m[0].replace('−', '-').replace(',', '.'), d = m[1] ? m[1].length : 0;
  return Math.abs(x - esp) <= 0.5 * 10 ** -d + 1e-9;
};
const idea = id => def.ideas.find(i => i.id === id);

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['escalas', 'dilatacion', 'calor-especifico', 'cambio-de-fase', 'equilibrio-mezcla', 'transferencia']);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

// Respuestas de los ejemplos, rehechas aparte (fórmulas propias; c del agua 1 cal/(g·°C), hielo 0,5, Lf 80, Lv 540).
const F = c => 1.8 * c + 32, aC = x => (x - 32) / 1.8;
const RESPUESTAS = {
  escalas: [F(25), aC(104), -23 + 273, 77 - 273, 4, 1.8 * (16 + 4), 3.6 / 1.8, 400 - 300, aC(50) + 273, 327,
    -32 / 0.8, 459.4 / 0.8, 20 + 2 * 40, 2 * 15, aC(356 + 36)],
  dilatacion: [12e-6 * 12000 * 30, 17e-6 * 50000 * 20, 2000 + 24e-6 * 2000 * 50, 1.8 / (12e-6 * 5000), 12e-6 * 10000 * 20, 12e-6 * 40000 * 30,
    2 * 24e-6 * 0.5 * 100 * 1e4, 3 * 17e-6 * 1000 * 100, 12 * 2 / 24, 15 + 3 / (12e-6 * 10000), 12e-6 * 20 * 200, (180e-6 - 27e-6) * 500 * 50,
    24 * 60 / 12, 10 + 5.4 / (12e-6 * 12000), 12e-6 * 15000 * 40],
  'calor-especifico': [250 * 70, 100 * 0.09 * 50, 10000 / 500, 900 / (200 * 50), 1000 * 0.22, 0.5 * 4180 * 10, 300 * 50, 18000 / (2 * 20),
    600 / 15 * 40, 1 * 4180 * 60 / 2000, 3000 / 100 - 3000 / 200, 2 * 4180 * 60 / (0.8 * 1500), 10 * 418 / 4180, 400 / 0.2 / 1000, 150 * 10 / (500 * 30)],
  'cambio-de-fase': [50 * 80, 20 * 540, 1600 / 80, 200 * 0.5 * 15, 10 * 540, 100 * 0.5 * 10 + 100 * 80, 40 * 80 + 40 * 30, 50 * 60 + 50 * 540,
    400 * 5 / 25, 2 * 334, 10 * 0.5 * 20 + 10 * 80 + 10 * 100 + 10 * 540, (4400 - 100 * 0.5 * 20) / 80, 5 * 540 + 5 * 60,
    (200 * 50 / 5) * 8 / 200, 500 * 80 + 100 * 540],
  'equilibrio-mezcla': [(300 * 70 + 300 * 30) / 600, (100 * 90 + 400 * 15) / 500, (150 * 80 + 50 * 20) / 200, 200 * 20, 10,
    (100 * 0.09 * 200 + 300 * 20) / (9 + 300), 200 * 16 / (500 * 64), (200 * 90 + 200 * 20) / 400, 20 + 300 * 24 / 200 + 24, 500 * 30 / 30,
    (450 * 40 - 50 * 80) / 500, 0, (160 + 40) * 10 / (100 * 100), (10 * 540 + 10 * 100) / 320, (400 * 50 - 100 * 0.5 * 20 - 100 * 80) / 500],
  transferencia: [0.8 * 12 * 15 / 0.2, 0.15 * 2 * 10 / 0.04, null, null, 50 * 3600 / 1000, 0.6 * 8 * 20 / 0.4, 300 / 2, null, 120 * 36000 / 1000,
    90 * 0.02 / (0.5 * 30), 400 * 2 / 3, 3 * 0.6 * 10 * 15 / 0.5 * 43200 / 1000, null, null, (2160000 / 3600) * 0.005 / (1.5 * 2)],
};
const TEXTOS = { transferencia: { 3: 'Convección', 4: 'Radiación', 8: 'radiación', 13: 'radiación', 14: 'tercera parte de k' } };

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const esp = RESPUESTAS[i.id][k], r = plano(e.respuesta);
    if (esp === null) return assert.ok(r.includes(TEXTOS[i.id][k + 1]), `${i.id} ejemplo ${k + 1}: «${r}»`);
    assert.ok(numeros(r).some(x => cerca(x, esp)), `${i.id} ejemplo ${k + 1}: espero ${esp}, dice «${r}»`);
  });
});

// Nivel 3: cada alternativa, rehecha desde el error que la produce; el resuelto la nombra con ese mismo valor.
const ALTERNATIVAS = {
  escalas: [
    [0, 32, -40, 40, -32],                                                   // x = 1,8x + 32
    [459.4 / 0.8, -40, 491.4 / 0.8, -215.4 / 0.8, 459.4],                  // sin el 32: 0,8x = 491,4; ÷ 1,8: 0,8x = −215,4
    [2 * 40, 40 + 20, 40 / 2 + 20, 2 * (40 + 20), 20 + 2 * 40],
    [2 * 15 + 20, 2 * 15, 15, 15 / 2, 15 + 20],
    [180 + 36, (356 - 32) / 1.8 + (36 - 32) / 1.8, 392 / 1.8, aC(392), 392 - 32],
  ],
  dilatacion: [
    [12e-6 * 20 * 200, null, 3 * 12e-6 * 20 * 200, 12e-6 * 20 * 200, 2 * 12e-6 * 20 * 200],
    [180e-6 * 500 * 50, (180e-6 - 27e-6) * 500 * 50, 27e-6 * 500 * 50, (180e-6 - 9e-6) * 500 * 50, (180e-6 + 27e-6) * 500 * 50],
    [24 * 60 / 12, 12 * 60 / 24, 60, 60 + 120, 60 * (24 / 12) ** 2],
    [5.4 / 0.144, 5.4 / 0.144 - 10, 10 + 5.4 / 0.12, 10 + 5.4 / 0.144 / 2, 10 + 5.4 / 0.144],
    [12e-6 * 15000 * 35, 12e-6 * 15000 * 5, 12e-6 * 15000 * 40, 12e-6 * 15000 * 30, 12e-6 * 15 * 40],
  ],
  'calor-especifico': [
    [null, 3000 / 100 - 3000 / 200, 3000 / 200 - 3000 * 0.5 / 200, 3000 / 100, 3000 / 200 + 3000 / 100],
    [501600 / 1500, 501600 / (1500 / 0.8), 2000 * 4180 * 60 / 1200, 501600 / (1500 * 0.8 * 0.8), 501600 / 1200],
    [418 / 4180, 10 * 418 / 4.18, 10 * 418 / 4180, 1 / 4.18, 100 * 418 / 4180],
    [400 / 0.2 / 1000, 400 * 0.2, 400, 400 / 0.2, 400 / 2],
    [150 / (500 * 30), 1500 / (500 * 50), 1500 / (500 * 20), 1500 / (500 * 30), 500 * 30 / 1500],
  ],
  'cambio-de-fase': [
    [7300 - 800, 7300 - 5400, 100 + 80 + 1000 + 540, 800 + 5400, 7300],
    [4400 / 80, 100, (4400 - 1000) / 80, 100 - (4400 - 1000) / 80, (4400 - 100 * 20) / 80],
    [5 * 540, 5 * 60, 5 * 540 + 5 * 100, 5 * 540 + 5 * 60, 5 * 540 + 5 * 40],
    [2000 * 13 / 200, 16000 / 200, 2000 * 5 / 200, 200 / 16000, 16000],
    [500 * 80 + 100 * 540, 500 * 93 + 100 * 540, 500 * 80 + 500 * 540, 100 * 540, 500 * 80],
  ],
  'equilibrio-mezcla': [
    [(450 * 40 - 4000) / 500, 450 * 40 / 500, 20, 0, (450 * 40 - 4000) / 450],
    [(100 * 40 - 200 * 80) / 300, 100 * 40 / 300, 20, 0, 200 * 40 / 300],
    [1600 / (100 * 100), 2000 / (100 * 100), 200 * 25 / (100 * 100), 100 * 100 / 2000],
    [5400 / 310, 50, (5400 + 1000) / 320, 1000 / 320],
    [(400 * 50 - 100 * 20) / 500, (400 * 50 - 8000) / 500, 15, 0, (400 * 50 - 9000) / 500],
  ],
  transferencia: [
    [400 * 2 * 3, 400 * 3 / 2, 400 * 2 / 3, 400, 400 / 3],
    [180 * 43200 / 1000, 540 * 720 / 1000, 540 * 12 / 1000, 3 * 0.6 * 10 * 15 / 0.05 * 43200 / 1000, 540 * 43200 / 1000],
    null,
    null,
    [(2160000 / 60) * 0.005 / 3, 600 * 0.005 / 3, 600 * 5 / 3, 600 * 0.005 / 2, 2160000 * 0.005 / 3],
  ],
};

test('nivel 3: cada alternativa sale de su error, y el resuelto nombra ese valor', () => {
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const esp = ALTERNATIVAS[i.id][k];
    if (!esp) return;
    assert.equal(e.alternativas.length, esp.length, `${i.id} ejemplo ${11 + k}`);
    const sol = plano(e.solucion.map(p => [p.texto, p.ecuacion]));
    e.alternativas.forEach((a, j) => {
      if (esp[j] !== null) assert.ok(mostrado(a, esp[j]), `${i.id} ejemplo ${11 + k}, alternativa ${'ABCDE'[j]}: dice «${plano(a)}», el error da ${esp[j]}`);
      const num = (plano(a).match(/[−-]?\d[\d  ]*(?:,\d+)?/) || [null])[0];
      assert.ok((num && sol.includes(num.trim())) || sol.includes(`«${plano(a)}»`), `${i.id} ejemplo ${11 + k}: el resuelto no nombra «${plano(a)}»`);
    });
  });
});

test('nivel 3: la letra de la correcta se reparte (seis veces cada una) y la respuesta dice su letra y su valor', () => {
  const cuenta = {};
  for (const i of def.ideas) i.ejemplos.slice(10).forEach((e, k) => {
    const r = plano(e.respuesta), letra = r[0];
    cuenta[letra] = (cuenta[letra] || 0) + 1;
    const alt = plano(e.alternativas['ABCDE'.indexOf(letra)]);
    assert.ok(r.toLowerCase().includes(alt.replace(/^unos /, '').toLowerCase().split(' ')[0]) || r.toLowerCase().includes(alt.toLowerCase().slice(0, 12)), `${i.id} ejemplo ${11 + k}: «${r}» no es «${alt}»`);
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
  const q = plano(a.pregunta), n = numeros(q), o = Object.fromEntries(a.opciones.map(x => [x.id, x]));
  const de = (ids, vals) => Object.fromEntries(ids.map((k, j) => [k, vals[j]]));
  if (id === 'escalas') {
    if (/marca .* °C\. ¿Cuánto marcaría/.test(q)) { const c = n[0]; return de(['c', 'sin32', 'inv', 'k'], [F(c), 1.8 * c, (c - 32) / 1.8, c + 273]); }
    if (/sube .* °F/.test(q)) { const d = n[0]; return de(['c', 'resta32', 'por', 'igual'], [d / 1.8, (d - 32) / 1.8, 1.8 * d, d]); }
    const [a0, b, tc] = n, k = (b - a0) / 100; return de(['c', 'sin-a', 'corre', 'divide'], [a0 + k * tc, k * tc, tc + a0, tc / k + a0]);
  }
  if (id === 'dilatacion') {
    const alfa = /acero/.test(q) ? 12e-6 : /cobre/.test(q) ? 17e-6 : 24e-6;
    if (/varilla/.test(q)) { const [L, d] = n; const b = alfa * L * 1000 * d; return de(['c', 'sin-l', 'm', 'doble'], [b, alfa * 1000 * d, b / 1000, 2 * b]); }
    if (/rieles/.test(q)) { const [L, T0, j] = n; const dT = j / (12e-6 * L * 1000); return de(['c', 'cambio', 'tres', 'mitad'], [T0 + dT, dT, T0 + dT / 3, T0 + dT / 2]); }
    const [V, dT] = n, g = /mercurio/.test(q) ? 180e-6 : /glicerina/.test(q) ? 500e-6 : 1100e-6;
    return de(['c', 'sin-frasco', 'sin-3', 'suma'], [(g - 27e-6) * V * dT, g * V * dT, (g - 9e-6) * V * dT, (g + 27e-6) * V * dT]);
  }
  if (id === 'calor-especifico') {
    if (/llevarlo/.test(q)) { const [m, T1, T2] = n; const cc = /aceite/.test(q) ? 0.5 : /hierro/.test(q) ? 0.11 : 0.22; return de(['c', 'sin-c', 'final', 'div'], [m * cc * (T2 - T1), m * (T2 - T1), m * cc * T2, m * (T2 - T1) / cc]); }
    if (/kJ/.test(q)) { const [g, kJ, T1, T2] = n, dT = T2 - T1; return de(['c', 'gramos', 'sin-dt', 'final'], [kJ * 1000 / (g / 1000 * dT), kJ * 1000 / (g * dT), kJ * 1000 / (g / 1000), kJ * 1000 / (g / 1000 * T2)]); }
    const [Pw, kg, T1, T2] = n, b = kg * 4180 * (T2 - T1) / Pw; return de(['c', 'gramos', 'final', 'cal'], [b, 1000 * b, kg * 4180 * T2 / Pw, b / 4.18]);
  }
  if (id === 'cambio-de-fase') {
    if (/kg/.test(q)) { const kg = n[0], L = /evaporar/.test(q) ? 540 : 80; return de(['c', 'otra', 'kg', 'cero'], [kg * 1000 * L, kg * 1000 * (620 - L), kg * L, 0]); }
    if (/terminen/.test(q)) { const [m, Ti, Tf] = n; const q1 = m * 0.5 * -Ti; return de(['c', 'sin-l', 'un-c', 'solo-l'], [q1 + m * 80 + m * Tf, q1 + m * Tf, m * (Tf - Ti) + m * 80, m * 80]); }
    const [m, Ti, Q] = n; return de(['c', 'sin-calentar', 'todo', 'c1'], [(Q - m * 0.5 * -Ti) / 80, Q / 80, m, (Q + m * Ti) / 80]);
  }
  if (id === 'equilibrio-mezcla') {
    if (/hielo/.test(q)) { const [mh, , ma, Ta] = n; return de(['c', 'sin-l', 'prom', 'sin-calentar'], [(ma * Ta - 80 * mh) / (ma + mh), ma * Ta / (ma + mh), Ta / 2, (ma * Ta - 80 * mh) / ma]); }
    if (/pieza/.test(q)) { const [mp, Tp, ma, Ta, Te] = n; return de(['c', 'final', 'inv', 'iniciales'], [ma * (Te - Ta) / (mp * (Tp - Te)), ma * (Te - Ta) / (mp * Tp), mp * (Tp - Te) / (ma * (Te - Ta)), ma * (Te - Ta) / (mp * (Tp - Ta))]); }
    const [m1, T1, m2, T2] = n; return de(['c', 'prom', 'cruza', 'dif'], [(m1 * T1 + m2 * T2) / (m1 + m2), (T1 + T2) / 2, (m2 * T1 + m1 * T2) / (m1 + m2), T1 - T2]);
  }
  if (/pared/.test(q)) { const [A, cm, k, dT] = n; return de(['c', 'cm', 'por', 'sin-a'], [k * A * dT / (cm / 100), k * A * dT / cm, k * A * dT * cm / 100, k * dT / (cm / 100)]); }
  if (/ventana/.test(q)) { const [Pw, h] = n; return de(['c', 'horas', 'min', 'j'], [Pw * h * 3.6, Pw * h / 1000, Pw * h * 0.06, Pw * h * 3600]); }
  return null;
}

test('«Ahora tú»: cada alternativa sale de su error, y su siFuera dice ese mismo valor (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), esp = rehecho(i.id, a);
    if (!esp) { assert.ok(a.opciones.filter(o => o.correcta).length === 1); continue; }
    for (const o of a.opciones) {
      assert.ok(o.id in esp, `${i.id} ${s}: opción ${o.id} sin rehacer`);
      assert.ok(mostrado(o.texto, esp[o.id]), `${i.id} semilla ${s}, ${o.id}: dice «${o.texto}», el error da ${esp[o.id]}`);
      if (!o.correcta) assert.ok(plano(o.siFuera).includes(o.texto.replace(/ °F$/, '')), `${i.id} semilla ${s}: el siFuera de «${o.texto}» no dice su valor`);
    }
  }
});

test('«Ahora tú»: cuatro alternativas distintas, ninguna a menos del 2 %, de otro tipo que «Así se resuelve», sin nada roto ni crudo', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), b = i.resuelve.generar(s);
    assert.equal(a.opciones.length, a.opciones.some(o => /^(conducción|convección|radiación)$/.test(o.texto)) ? 3 : 4, `${i.id} ${s}`);
    assert.equal(new Set(a.opciones.map(o => o.texto)).size, a.opciones.length);
    const k = val(a.opciones.find(o => o.correcta).texto);
    if (Number.isFinite(k)) for (const o of a.opciones) if (!o.correcta) assert.ok(Math.abs(val(o.texto) - k) >= 0.02 * Math.abs(k || 1), `${i.id} ${s}: «${o.texto}» junto a ${k}`);
    assert.notEqual(plano(a.pregunta).slice(0, 25), plano(b.enunciado).slice(0, 25), `${i.id} ${s}: mismo tipo`);
    const t = plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion.texto, a.solucion.ecuacion, b.enunciado, b.datos, b.pasos.map(p => [p.texto, p.ecuacion]), b.respuesta]);
    assert.ok(!/NaN|undefined|Infinity|\[object|[_^]|1π|−1x|− −|\+ −/.test(t), `${i.id} ${s}: «${(t.match(/.{0,25}(NaN|undefined|Infinity|\[object|[_^]|1π|−1x|− −|\+ −).{0,25}/) || [''])[0]}»`);
  }
});

test('un color por magnitud: T carmín, Q violeta, c y k turquesa, L naranja, C en tinta, en toda la unidad', () => {
  const COLOR = { T: 'c-h', 'ΔT': 'c-h', Q: 'c-f', c: 'c-i', k: 'c-i', L: 'c-o', 'ℓ': 'c-i', 'Δℓ': 'c-i' };
  const malos = [];
  const recorre = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => recorre(y, donde));
    if (!x || typeof x !== 'object') return;
    if (typeof x.v === 'string' && COLOR[x.t] && x.v !== COLOR[x.t]) malos.push(`${donde}: ${x.t} en ${x.v}`);
    if (typeof x.v === 'string' && x.t === 'C') malos.push(`${donde}: C pintada`);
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

test('todas las figuras de fis-calor caben con 4 de margen y ningún rótulo pisa a otro', () => {
  const figs = [];
  const agrega = (fg, donde) => { if (fg && fg.datos && (fg.pieza || 'fis-calor') === 'fis-calor') { if (Array.isArray(fg.datos.pasos)) fg.datos.pasos.forEach((d, k) => figs.push([d, `${donde} paso ${k}`])); else figs.push([fg.datos, donde]); } };
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) agrega(t.dibujo, `${i.id} lee`);
    const combos = [{}];
    for (const c of i.juega.controles) { const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6)); const nuevos = []; for (const b of combos) for (const v of vs) nuevos.push({ ...b, [c.id]: v }); combos.splice(0, combos.length, ...nuevos); }
    for (const v of combos) agrega(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    agrega(i.predice.dibujo, `${i.id} predice`); agrega(i.predice.revelar, `${i.id} revelar`);
    agrega({ pieza: 'fis-calor', datos: i.mira.datos }, `${i.id} mira`); agrega(i.regla.dibujo, `${i.id} regla`);
    i.ejemplos.forEach((e, k) => agrega(e.figura, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 60; s++) { const b = i.resuelve.generar(s); agrega(b.dibujo, `${i.id} resuelve ${s}`); }
  }
  for (const m of def.laboratorio) { const v = Object.fromEntries(m.controles.map(c => [c.id, c.inicio])); agrega(m.dibujo(v), m.id);
    for (const c of m.controles) for (const x of (c.opciones ? c.opciones.map(o => o.valor) : [c.min, c.max])) agrega(m.dibujo({ ...v, [c.id]: x }), `${m.id} ${c.id}=${x}`); }
  assert.ok(figs.length > 100);
  const { W, ALTO } = P.constantes;
  for (const [d, donde] of figs) {
    const s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), `${donde}: SVG roto`);
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5,
      `${donde}: «${c.t || 'objeto'}» se sale (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.x1.toFixed(1)}, ${c.y1.toFixed(1)})`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
  }
});

test('el dibujo de la regla es del mismo caso que Mira y la Predice (lecciones, 7)', () => {
  assert.match(plano(idea('escalas').regla.dibujo.datos.termos.map(t => t.leeF)), /68 °F86 °F/);
  assert.equal(idea('dilatacion').regla.dibujo.datos.junta, 3);
  assert.match(JSON.stringify(idea('calor-especifico').regla.dibujo), /70 °C/);
  assert.match(JSON.stringify(idea('equilibrio-mezcla').regla.dibujo), /26 °C/);
  assert.match(JSON.stringify(idea('transferencia').regla.dibujo), /200 W/);
});

test('Juliaca a 0,62 atm y el agua hirviendo ahí a unos 87 °C, como en Gases y en Líquidos y sólidos', () => {
  const t = JSON.stringify(def);
  assert.match(t, /0,62 atm/); assert.match(t, /87 °C/);
  assert.ok(!/0,6 atm\b|88 °C|86 °C de ebullición/.test(t));
  assert.match(JSON.stringify(require('../quimica/gases.js')), /0,62 atm/);
});

test('Predice: datos sin fórmula; la misión no está cumplida al abrir y alguien la logra', () => {
  for (const i of def.ideas) {
    for (const d of i.predice.datos) assert.ok(!/=\s*[A-Za-zΔρℓ]|[A-Za-z] =/.test(plano(d)), `${i.id}: «${plano(d)}» parece fórmula`);
    const j = i.juega, v = Object.fromEntries(j.controles.map(c => [c.id, c.inicio]));
    assert.ok(!j.mision.logrado(v), `${i.id}: misión cumplida al abrir`);
  }
  assert.ok(idea('escalas').juega.mision.logrado({ tc: 50 }));
  assert.ok(idea('dilatacion').juega.mision.logrado({ a: 12, dT: 25 }));
  assert.ok(idea('calor-especifico').juega.mision.logrado({ m: 200, q: 5 }) && idea('calor-especifico').juega.mision.logrado({ m: 400, q: 10 }));
  assert.ok(idea('cambio-de-fase').juega.mision.logrado({ q: 5 }));
  assert.ok(idea('equilibrio-mezcla').juega.mision.logrado({ m: 400 }));
  assert.ok(idea('transferencia').juega.mision.logrado({ e: 0.15 * 3, dT: 15 }) && idea('transferencia').juega.mision.logrado({ e: 0.15 * 2, dT: 10 }));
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

test('el avance (nucleo/avance.js, REHECHAS_E6): las seis predicciones viejas se vuelven a preguntar, una vez', () => {
  const A = require('../../../nucleo/avance.js');
  const U = 'fisica.temperatura-y-calor', ids = def.ideas.map(i => i.id);
  const est = { avanceV: 1, teoria: { [U]: { ideas: Object.fromEntries(ids.map(i => [i, { hecha: true, prediccion: 'c' }])) } } };
  A.migrar(est);
  assert.equal(est.prediccionTC, 1);
  for (const id of ids) assert.equal(est.teoria[U].ideas[id].prediccion, undefined, `${id}: otra Predice, se vuelve a preguntar`);
  assert.equal(A.migrar(est), false, 'una sola vez');
});

// Auditoría (3 dic): «0 J/(kg·°C)», «0,001 mm» por 0,00096 y «19,7 °C» por 19,666… El texto de cada opción incorrecta
// de «Ahora tú» es el valor exacto de su error, o lleva «unos» si se redondea; nunca se lee 0 si no vale 0.
test('«Ahora tú»: cada opción incorrecta dice el valor exacto de su error, o «unos» si lo redondea (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    for (const o of i.ahoraTu.generar(s).opciones) {
      if (o.correcta || !Number.isFinite(o.valor)) continue;
      const t = plano(o.texto).replace(/(\d)[   ](?=\d{3}\b)/g, '$1'), m = t.match(/[−-]?\d+(?:,(\d+))?/);
      const x = +m[0].replace('−', '-').replace(',', '.'), d = m[1] ? m[1].length : 0;
      if (o.valor !== 0) assert.notEqual(x, 0, `${i.id} ${s}: «${o.texto}» vale ${o.valor}`);
      const tol = /^unos /.test(t) ? 0.5 * 10 ** -d + 1e-9 : 1e-9 * Math.max(1, Math.abs(o.valor));
      assert.ok(Math.abs(x - o.valor) <= tol, `${i.id} ${s}: «${o.texto}» no es ${o.valor}`);
    }
  }
});

// ---------- Mesa 3D «El calor en marcha» (Mesa 4, 17 dic 2026) ----------
test('la mesa 3D va primera, las dos de antes conservan su id y todo lo que dibuja sale del motor de calorimetría', () => {
  const MC = require('../../../plantillas/calorimetria/motor.js'), P3 = require('../../../nucleo/kit/piezas/fis-calor-3d.js');
  assert.deepEqual(def.laboratorio.map(m => m.id), ['calor-en-marcha', 'riel-libre', 'mezcla-libre']);
  assert.ok(def.requiere.includes('/plantillas/calorimetria/motor.js') && def.requiere.indexOf('/plantillas/calorimetria/motor.js') < def.requiere.indexOf('/nucleo/kit/piezas/fis-calor-3d.js'));
  const m = def.laboratorio[0], casos = m.controles.find(c => c.id === 'caso').opciones.map(o => o.valor);
  assert.equal(casos.length, 5);
  assert.ok(m.controles.find(c => c.id === 't').auto, 't corre solo');
  for (const caso of casos) for (const masa of [100, 300, 500]) for (const t of [0, 2.5, 10]) {
    const v = { caso, m: masa, t }, d = m.dibujo(v).datos, r = MC.escenario({ caso, m: masa, t: t * 60 });
    assert.deepEqual(d.cuerpos.map(c => c.T), r.cuerpos.map(c => c.T));
    assert.equal(d.rotulos.T.length, d.cuerpos.length);
    assert.match(d.rotulos.Q, /^Q = [\d\s]+ cal$/);
    assert.ok(!/NaN|undefined/.test(JSON.stringify(m.lectura(v)) + d.alt), `${caso} ${masa} ${t}`);
    assert.ok(!/NaN|undefined/.test(P3.dibujar(d)));
  }
  // Cada reto se cumple con su testigo (el último es el caso actual; todos cuentan como guardados).
  for (const inv of m.invitaciones) { const ts = inv.testigo, act = ts[ts.length - 1]; assert.ok(inv.logrado(act, ts), inv.texto); }
});
