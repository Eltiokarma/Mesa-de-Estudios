// Pruebas de «Temperatura y calor» (fis-calor): casos.json (calculados aparte, con un script que no usa el generador),
// un recálculo independiente en 600 problemas (la mezcla con hielo por bisección del balance, la dilatación metro por
// metro, el calor de los tramos sumado grado por grado), cada distractor rehecho desde su error con el valor que dice su
// explicación, fugas, tipos por idea, colores de la unidad, códigos de error y su respaldo, el recuadro «Datos» en 400
// semillas y que la práctica no repite ninguna Predice ni misión.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';

// ---- Camino independiente ----
const biseccion = (fn, lo, hi) => { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
const porMetro = (a, L, dT) => { let s = 0; for (let k = 0; k < L; k++) s += a * 1e-6 * 1000 * dT; return s; };   // mm, metro por metro
const porGrado = (m, c, T1, T2) => { let q = 0; for (let T = T1; T < T2; T++) q += m * c; return q; };          // cal, grado por grado
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'lectura': return biseccion(F => (F - 32) * 5 / 9 - d.c, -100, 300);
    case 'cambio': return d.dc;
    case 'escalaX': return d.a + (d.tc / 100) * (100 * d.k);
    case 'alarga': return porMetro(d.a, d.L, d.dT);
    case 'junta': return biseccion(T => 12e-6 * d.L * 1000 * (T - d.T0) - 12 * d.L * d.dT / 1000, d.T0, d.T0 + 200);
    case 'derrame': return d.V * d.dT * d.g * 1e-6 - d.V * d.dT * 27e-6;
    case 'calorQ': return porGrado(d.m, d.c, d.T1, d.T2);
    case 'especificoJ': return (d.kJ * 1000) / (d.g / 1000) / d.dT;
    case 'hervidor': return porGrado(d.kg, 4180, d.T1, d.T2) / d.Pw;
    case 'latente': return d.kg * 1000 * (d.vap ? 540 : 80);
    case 'tramos': return porGrado(d.m, 0.5, d.Ti, 0) + 80 * d.m + porGrado(d.m, 1, 0, d.Tf);
    case 'fundeParte': return (d.Q - porGrado(d.m, 0.5, d.Ti, 0)) / 80;
    case 'mezclaAgua': return biseccion(T => d.m2 * (T - d.T2) - d.m1 * (d.T1 - T), d.T2, d.T1);
    case 'metalC': { const Te = biseccion(T => d.ma * (T - d.Ta) - d.mp * d.c * (d.Tp - T), d.Ta, d.Tp); return d.ma * (Te - d.Ta) / (d.mp * (d.Tp - Te)); }
    case 'hieloAgua': return biseccion(T => d.mh * 80 + d.mh * T - d.ma * (d.Ta - T), 0, d.Ta);
    case 'potenciaPared': return d.k * d.A * d.dT / (d.cm / 100);
    case 'energiaHoras': return biseccion(t => d.Pw * t * 3600 - d.Pw * d.h * 3.6 * 1000, 0, 100);
    case 'comparaParedes': return d.P0 * d.ka * d.kA / d.ke;
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) <= Math.max(1e-6, 1e-6 * Math.abs(b));

probarGenerador(gen, { semillas: 600, recalcular, igual: cerca });
probarFugas(gen);

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla);
    assert.deepEqual(p._datos, c.entrada, 'el generador cambió: recalcula casos.json');
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < 1e-6, `${p.respuesta.valor} contra ${c.esperado.respuesta}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto.replace(/[  ]/g, ' '), c.esperado.texto);
  });
}

// Cada distractor, rehecho desde los datos del caso y su código de error; su explicación dice ese mismo texto.
function errores(d) {
  switch (d.tipo) {
    case 'lectura': return { 'ESC-32': [1.8 * d.c], 'ESC-INV': [(d.c - 32) / 1.8], 'ESC-273': [d.c + 273], 'ESC-IGUAL': [d.c] };
    case 'cambio': return { 'ESC-32': [(1.8 * d.dc - 32) / 1.8], 'ESC-INV': [1.8 * 1.8 * d.dc], 'ESC-IGUAL': [1.8 * d.dc] };
    case 'escalaX': return { 'ESC-32': [d.k * d.tc], 'ESC-IGUAL': [d.tc + d.a], 'ESC-INV': [d.tc / d.k + d.a] };
    case 'alarga': { const b = d.a * d.L * d.dT / 1000; return { 'DIL-SIN-L0': [d.a * d.dT / 1000], 'DIL-MM': [b / 1000], 'DIL-TRIPLE': [3 * b] }; }
    case 'junta': return { 'CE-FINAL': [d.dT], 'DIL-TRIPLE': [d.T0 + d.dT / 3], 'DIL-DOS': [d.T0 + d.dT / 2], 'DIL-MITAD': [d.T0 + 2 * d.dT] };
    case 'derrame': return { 'DIL-FRASCO': [d.g * d.V * d.dT / 1e6, (d.g + 27) * d.V * d.dT / 1e6, 27 * d.V * d.dT / 1e6], 'DIL-TRIPLE': [(d.g - 9) * d.V * d.dT / 1e6] };
    case 'calorQ': return { 'CE-SIN-C': [d.m * (d.T2 - d.T1)], 'CE-FINAL': [d.m * d.c * d.T2], 'CE-INV': [d.m * (d.T2 - d.T1) / d.c], 'CE-SIN-M': [d.c * (d.T2 - d.T1)] };
    case 'especificoJ': return { 'CE-GRAMOS': [d.kJ * 1000 / (d.g * d.dT)], 'CE-INV': [d.g / 1000 * d.dT / (d.kJ * 1000)], 'CE-UNIDADES': [d.kJ / (d.g * d.dT)], 'CE-SIN-DT': [d.kJ * 1000 / (d.g / 1000)] };
    case 'hervidor': { const b = d.kg * 4180 * (d.T2 - d.T1) / d.Pw; return { 'CE-GRAMOS': [1000 * b], 'CE-FINAL': [d.kg * 4180 * d.T2 / d.Pw], 'CE-UNIDADES': [b / 4.18] }; }
    case 'latente': return { 'FA-OTRA-L': [d.kg * 1000 * (d.vap ? 80 : 540)], 'FA-SUMA': [d.kg * 1000 * 620], 'FA-SENSIBLE': [d.kg * 1000 * 100] };
    case 'tramos': { const q1 = d.m * 0.5 * -d.Ti; return { Q7: [q1 + d.m * d.Tf], 'CE-SIN-C': [d.m * (d.Tf - d.Ti) + 80 * d.m], 'FA-SOLO-L': [80 * d.m] }; }
    case 'fundeParte': return { 'FA-SIN-SENSIBLE': [d.Q / 80], 'FA-TODO': [d.m], 'CE-SIN-C': [(d.Q + d.m * d.Ti) / 80] };
    case 'mezclaAgua': return { 'MZ-PROMEDIO': [(d.T1 + d.T2) / 2], 'MZ-PESOS': [(d.m2 * d.T1 + d.m1 * d.T2) / (d.m1 + d.m2)], 'MZ-DIF': [d.T1 - d.T2] };
    case 'metalC': { const Te = (d.mp * d.c * d.Tp + d.ma * d.Ta) / (d.mp * d.c + d.ma); return { 'MZ-FINAL': [d.ma * (Te - d.Ta) / (d.mp * d.Tp), d.ma * (Te - d.Ta) / (d.mp * (d.Tp - d.Ta))], 'CE-INV': [d.mp * (d.Tp - Te) / (d.ma * (Te - d.Ta))] }; }
    case 'hieloAgua': return { Q7: [d.ma * d.Ta / (d.ma + d.mh)], 'MZ-PROMEDIO': [d.Ta / 2], 'MZ-DESHIELO': [(d.ma * d.Ta - 80 * d.mh) / d.ma] };
    case 'potenciaPared': return { 'TR-CM': [d.k * d.A * d.dT / d.cm, d.k * d.A * d.dT / (d.cm / 1000)], 'TR-INV': [d.k * d.A * d.dT * d.cm / 100], 'TR-SIN-A': [d.k * d.dT / (d.cm / 100)] };
    case 'energiaHoras': { const E = d.Pw * d.h * 3.6; return { 'TR-HORAS': [E * 1000 / d.Pw, E * 1000 / d.Pw / 60], 'TR-KJ': [E / d.Pw / 3600], 'TR-INV': [d.Pw * E / 1000] }; }
    case 'comparaParedes': return { 'TR-INV': [d.P0 * d.ka * d.kA * d.ke, d.P0 * d.ke / (d.ka * d.kA)], 'TR-SIN-A': [d.P0 * d.ka / d.ke] };
    default: throw new Error(d.tipo);
  }
}
test('cada distractor sale de su error, ninguno a menos del 2 %, y su explicación dice su valor (1500 semillas)', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), esp = errores(p._datos), k = p.respuesta.valor;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok((esp[a.error.id] || []).some(x => Math.abs(x - a.valor) < 1e-9), `semilla ${s} ${p._datos.tipo}: ${a.error.id} da ${a.valor}`);
      assert.ok(Math.abs(a.valor - k) >= 0.02 * Math.abs(k), `semilla ${s}: ${a.texto} junto a ${k}`);
      const t = a.texto.replace(/ °F$/, '');
      assert.ok(a.error.explicacion.includes(t), `semilla ${s}: la explicación de ${a.texto} no dice su valor`);
    }
  }
});

test('la letra correcta se reparte entre A y E', () => {
  const c = {};
  for (let s = 0; s < 1000; s++) { const l = gen.generar(s).alternativas.find(a => a.correcta).letra; c[l] = (c[l] || 0) + 1; }
  for (const l of 'ABCD') assert.ok(c[l] > 150 && c[l] < 400, JSON.stringify(c));
});

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel y todos salen', () => {
  const ideas = require('../../contenido/teoria/fisica/temperatura-y-calor.js').ideas.map(i => i.id);
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ideas);
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), `${idea}: llega al de examen`);
  }
});

test('cada error trae código, respaldo y fuente; la explicación empieza por lo bien hecho y no nombra letras', () => {
  const ids = new Set();
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => x.error)) {
      const e = a.error;
      ids.add(e.id);
      assert.ok(['hipotesis', 'documentado'].includes(e.respaldo), `semilla ${s}: ${e.id}`);
      if (e.respaldo === 'documentado') assert.ok(/^Q\d+$/.test(e.id) || e.id === 'CE-FINAL', e.id);
      assert.equal(e.fuente, FUENTE);
      assert.match(e.explicacion, /\bbien\b|cierto/i, `semilla ${s}: ${e.explicacion}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e.explicacion), `semilla ${s}: nombra una letra`);
    }
  }
  const informe = fs.readFileSync(path.join(__dirname, '..', '..', FUENTE), 'utf8');
  for (const id of ids) assert.ok(informe.includes(id), `${id} no está en ${FUENTE}`);
});

test('un color por magnitud, el de la unidad: T carmín, Q violeta, c y k turquesa, ℓ turquesa', () => {
  const COLOR = { T: 'h', Q: 'f', c: 'i', k: 'i', l: 'i', L: 'o' };
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, COLOR[k], `semilla ${s}: ${k}`);
  }
});

test('datos en líneas cortas, sin la respuesta ni consejos; la práctica no repite las predicciones ni las misiones', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).filter(w => /\p{L}/u.test(w)).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/\b(recuerda|fíjate|ojo|conviene|debes)\b/i.test(l), `semilla ${s}: consejo «${l}»`);
      assert.ok(!l.includes(ok), `semilla ${s}: los datos traen ${ok}`);
    }
    const t = plano([p.enunciado, p.pregunta]);
    assert.ok(!/de 20 °C a 30 °C|122 °F|arena|Juliaca|fierro|baranda|adobe/.test(t), `semilla ${s}: repite una Predice o una misión: ${t}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(plano([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])])), `semilla ${s}: texto roto`);
  }
});

// Auditoría (3 dic): «0,0003 J/(kg·°C)», «0 h» y «0,001 mm» redondeaban el valor del error. Cada alternativa dice su
// valor exacto (lecciones e10-e11, 15), y ninguna se lee «0» si su valor no es cero.
test('cada alternativa muestra el valor exacto de su error, sin redondearlo a cero', () => {
  const num = t => +t.replace(/(\d)\s(?=\d{3}\b)/g, '$1').replace('−', '-').match(/-?\d+(?:,\d+)?/)[0].replace(',', '.');
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) {
      const x = num(a.texto);
      if (a.correcta) continue;
      if (a.valor !== 0) assert.notEqual(x, 0, `semilla ${s} (${p._datos.tipo}): «${a.texto}» vale ${a.valor}`);
      const dec = (a.texto.match(/\d,(\d+)/) || ['', ''])[1].length, tol = /^unos /.test(a.texto) ? 0.5 * 10 ** -dec + 1e-9 : 1e-9 * Math.max(1, Math.abs(a.valor));
      assert.ok(Math.abs(x - a.valor) <= tol, `semilla ${s} (${p._datos.tipo}): «${a.texto}» no es ${a.valor}`);
    }
  }
});

test('metalC: el calor específico no se repite de memoria (ninguno en más de un tercio de los casos)', () => {
  const cuenta = {};
  let n = 0;
  for (let s = 0; s < 3000; s++) { const p = gen.generar(s, { idea: 'equilibrio-mezcla' }); if (p._datos.tipo !== 'metalC') continue; n++; cuenta[p._datos.c] = (cuenta[p._datos.c] || 0) + 1; }
  for (const [c, k] of Object.entries(cuenta)) assert.ok(k <= n / 3, `c = ${c}: ${k} de ${n}`);
});
