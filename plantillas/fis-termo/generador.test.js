// Pruebas de «Termodinámica» (fis-termo): casos.json (calculados aparte, con un script que no usa el generador), un
// recálculo independiente en 600 problemas (la presión por bisección de P · V = n · R · T, el trabajo sumando franjas
// del diagrama P–V, el calor sumando grado por grado, Carnot desde Qfrío / Qcal = Tfrío / Tcal), cada distractor
// rehecho desde su error con el valor que dice su explicación, fugas, tipos por idea, colores de la unidad, códigos de
// error y su respaldo, el recuadro «Datos» en 400 semillas y que la práctica no repite ninguna Predice ni misión.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';
const R = 8.31;

// ---- Camino independiente ----
const biseccion = (fn, lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
// Trabajo como área: suma de 1000 franjas bajo P(V), de Va a Vb (negativo si Vb < Va).
const franjas = (Pde, Va, Vb) => { let w = 0; const n = 1000, h = (Vb - Va) / n; for (let k = 0; k < n; k++) w += Pde(Va + (k + 0.5) * h) * h; return w; };
const porGrado = (porK, dT) => { let q = 0; for (let k = 0; k < dT; k++) q += porK; return q; };
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'presionTanque': return biseccion(Pk => Pk * d.V - d.n * R * (d.t + 273), 0, 1e5);
    case 'globoSube': return biseccion(V => d.P2 * V / (d.t2 + 273) - d.P1 * d.V1 / (d.t1 + 273), 0, 100);
    case 'energiaHelio': return porGrado(1.5 * d.V, d.dP);
    case 'presionFija': return franjas(() => d.Pr, d.a, d.b);
    case 'piston': return d.Pk * 1000 * (d.A * d.d / 100);
    case 'rectaComprime': return franjas(V => d.P1 + (d.P2 - d.P1) * (V - d.V1) / (d.V2 - d.V1), d.V1, d.V2);
    case 'balance': return d.Q - d.W;
    case 'calorias': return d.C * 4.18 - d.W;
    case 'presionLey': return d.dU + franjas(() => d.Pr, d.V1, d.V1 + d.dV);
    case 'tanqueHelio': return porGrado(d.n * 1.5 * R, d.dT);
    case 'presionHelio': return porGrado(d.n * 1.5 * R, d.dT) + porGrado(d.n * R, d.dT);
    case 'aislado': return -(d.comp ? 1 : -1) * porGrado(d.n * 1.5 * R, d.dT);
    case 'eficiencia': { const W = d.Qc * d.pct / 100; return 100 * (d.Qc - (d.Qc - W)) / d.Qc; }
    case 'rectangulo': { const w = franjas(() => d.P1 + d.dP, d.V1, d.V1 + d.dV) + franjas(() => d.P1, d.V1 + d.dV, d.V1); return d.anti ? -w : w; }
    case 'potencia': return d.Qc * d.pct / 100 * d.vps;
    case 'carnotK': return 100 * (d.Tc - d.Tf) / d.Tc;
    case 'carnotC': return 100 * (d.tc - d.tf) / (d.tc + 273);
    case 'trabajoMax': return d.Qc - d.Qc * d.Tf / d.Tc;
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
  const T = (d.t ?? 0) + 273;
  switch (d.tipo) {
    case 'presionTanque': return { 'TD-CELSIUS': [d.n * R * d.t / d.V], 'TD-MOLES': [R * T / d.V], 'TD-R': [0.082 * d.n * T / d.V], 'TD-INVERSA': [d.V * R * T / d.n] };
    case 'globoSube': { const T1 = d.t1 + 273, T2 = d.t2 + 273; return { 'TD-CELSIUS': [d.V1 * d.P1 / d.P2 * d.t2 / d.t1], 'TD-INVERSA': [d.V1 * d.P2 / d.P1 * T2 / T1], 'TD-UNA-VAR': [d.V1 * d.P1 / d.P2] }; }
    case 'energiaHelio': return { 'TD-SIN-32': [d.V * d.dP], 'TD-FINAL': [1.5 * d.V * (d.P1 + d.dP)], 'TD-CP': [2.5 * d.V * d.dP] };
    case 'presionFija': return { 'TD-FINAL': [d.Pr * d.b], 'TD-SUMA': [d.Pr * (d.a + d.b)], T9: [-d.Pr * (d.b - d.a)] };
    case 'piston': return { 'TD-CM': [d.Pk * 1000 * d.A * d.d], 'TD-PRESION': [d.Pk * d.A * d.d / 100], 'TD-SIN-AREA': [d.Pk * 1000 * d.d / 100] };
    case 'rectaComprime': { const dV = d.V1 - d.V2; return { T9: [(d.P1 + d.P2) / 2 * dV], 'TD-UNA-P': [-d.P2 * dV], 'TD-TRIANGULO': [-(d.P2 - d.P1) / 2 * dV] }; }
    case 'balance': return { T9: [d.Q + d.W], T8: [d.Q], 'TD-SIGNO': [d.W - d.Q] };
    case 'calorias': return { 'TD-CAL': [d.C - d.W], T9: [d.C * 4.18 + d.W], 'TD-SIGNO': [d.W - d.C * 4.18] };
    case 'presionLey': return { T8: [d.dU], 'TD-SOLO-W': [d.Pr * d.dV], 'TD-RESTA': [d.dU - d.Pr * d.dV], 'TD-FINAL': [d.dU + d.Pr * (d.V1 + d.dV)] };
    case 'tanqueHelio': return { 'TD-CP': [2.5 * d.n * R * d.dT], 'TD-SIN-CV': [d.n * R * d.dT], 'TD-CERO': [0] };
    case 'presionHelio': return { 'TD-CV': [1.5 * d.n * R * d.dT], 'TD-SOLO-W': [d.n * R * d.dT], 'TD-DIATOMICO': [3.5 * d.n * R * d.dT] };
    case 'aislado': { const s = d.comp ? -1 : 1; return { T4: [0], T9: [-s * 1.5 * d.n * R * d.dT], 'TD-CP': [s * 2.5 * d.n * R * d.dT] }; }
    case 'eficiencia': { const W = d.Qc * d.pct / 100, Qf = d.Qc - W; return { 'TD-ETA-FRIO': [100 * Qf / d.Qc], 'TD-ETA-W': [100 * W / Qf], 'TD-ETA-SUMA': [100 * W / (d.Qc + Qf)] }; }
    case 'rectangulo': { const s = d.anti ? -1 : 1; return { 'TD-SOLO-IDA': [s * (d.P1 + d.dP) * d.dV], 'TD-SUMA-AREAS': [s * (2 * d.P1 + d.dP) * d.dV], T10: [0], T9: [d.dP * d.dV] }; }
    case 'potencia': return { 'TD-QCAL': [d.Qc * d.vps], 'TD-ETA-FRIO': [(100 - d.pct) / 100 * d.Qc * d.vps], 'TD-VUELTA': [d.pct / 100 * d.Qc] };
    case 'carnotK': return { 'TD-ETA-INV': [100 * d.Tf / d.Tc], 'TD-DIV-FRIO': [100 * (d.Tc - d.Tf) / d.Tf], 'TD-ETA-SUMA': [100 * (d.Tc - d.Tf) / (d.Tc + d.Tf)] };
    case 'carnotC': { const Tc = d.tc + 273, Tf = d.tf + 273; return { 'TD-CELSIUS': [100 * (1 - d.tf / d.tc)], 'TD-ETA-INV': [100 * Tf / Tc], 'TD-DIV-FRIO': [100 * (Tc - Tf) / Tf] }; }
    case 'trabajoMax': return { 'TD-ETA-INV': [d.Qc * d.Tf / d.Tc], 'TD-TOPE': [d.Qc], 'TD-DIV-FRIO': [d.Qc * (d.Tc - d.Tf) / d.Tf] };
    default: throw new Error(d.tipo);
  }
}
test('cada distractor sale de su error, ninguno a menos del 2 %, y su explicación dice su valor (1500 semillas)', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), esp = errores(p._datos), k = p.respuesta.valor;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok((esp[a.error.id] || []).some(x => Math.abs(x - a.valor) < 1e-9 * Math.max(1, Math.abs(x))), `semilla ${s} ${p._datos.tipo}: ${a.error.id} da ${a.valor}`);
      assert.ok(Math.abs(a.valor - k) >= 0.02 * Math.abs(k), `semilla ${s}: ${a.texto} junto a ${k}`);
      assert.ok(a.error.explicacion.includes(a.texto), `semilla ${s}: la explicación de ${a.texto} no dice su valor`);
    }
  }
});

test('la letra correcta se reparte entre A y E', () => {
  const c = {};
  for (let s = 0; s < 1000; s++) { const l = gen.generar(s).alternativas.find(a => a.correcta).letra; c[l] = (c[l] || 0) + 1; }
  for (const l of 'ABCD') assert.ok(c[l] > 150 && c[l] < 400, JSON.stringify(c));
});

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel y todos salen', () => {
  const ideas = require('../../contenido/teoria/fisica/termodinamica.js').ideas.map(i => i.id);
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
      if (e.respaldo === 'documentado') assert.match(e.id, /^T\d+$/);
      else assert.match(e.id, /^TD-/);
      assert.equal(e.fuente, FUENTE);
      assert.match(e.explicacion, /\bbien\b|cierto/i, `semilla ${s}: ${e.explicacion}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e.explicacion), `semilla ${s}: nombra una letra`);
    }
  }
  const informe = fs.readFileSync(path.join(__dirname, '..', '..', FUENTE), 'utf8');
  for (const id of ids) assert.ok(informe.includes(id), `${id} no está en ${FUENTE}`);
});

test('un color por magnitud, el de la unidad: P naranja, V turquesa, T carmín, Q violeta', () => {
  const COLOR = { P: 'o', V: 'i', T: 'h', Q: 'f' };
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, COLOR[k], `semilla ${s}: ${k}`);
  }
});

test('datos en líneas cortas, sin la respuesta ni consejos ni «_»; la práctica no repite las predicciones ni las misiones', () => {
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
    assert.ok(!/de 2 L y 100 kPa a 6 L y 300 kPa|recibe 200 J de calor y, al expandirse, hace 500 J|entre 327 °C y 27 °C|entre 227 °C y 27 °C|caldera a 600 K y un foco frío a 300 K/.test(t), `semilla ${s}: repite una Predice o un ejemplo: ${t}`);
    const todo = plano([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])]);
    assert.ok(!/NaN|undefined|null|\[object|_| 1 mol de helio se calientan/.test(todo), `semilla ${s}: texto roto o crudo`);
  }
});

test('cada alternativa muestra el valor exacto de su error, o «unos» si lo redondea, y ninguna se lee 0 si no vale 0', () => {
  const num = t => +t.replace(/(\d)\s(?=\d{3}\b)/g, '$1').replace('−', '-').match(/-?\d+(?:,\d+)?/)[0].replace(',', '.');
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) {
      if (a.correcta) continue;
      const x = num(a.texto);
      if (a.valor !== 0) assert.notEqual(x, 0, `semilla ${s} (${p._datos.tipo}): «${a.texto}» vale ${a.valor}`);
      const dec = (a.texto.match(/\d,(\d+)/) || ['', ''])[1].length, tol = /^unos /.test(a.texto) ? 0.5 * 10 ** -dec + 1e-9 : 1e-9 * Math.max(1, Math.abs(a.valor));
      assert.ok(Math.abs(x - a.valor) <= tol, `semilla ${s} (${p._datos.tipo}): «${a.texto}» no es ${a.valor}`);
    }
  }
});

// Auditoría del 3 dic: el paréntesis va solo con un cambio de volumen negativo («500 · (1)» no; «500 · (−2)» sí).
test('presionFija: paréntesis solo para un cambio de volumen negativo', () => {
  const G = require('./generador.js');
  let pos = 0, neg = 0;
  for (let s = 0; s < 400; s++) {
    const p = G.generar(s, { idea: 'trabajo-area' });
    if (p._datos.tipo !== 'presionFija') continue;
    const t = p.solucion.map(l => l.map(x => (typeof x === 'string' ? x : x.t || '')).join('')).join(' ');
    if (/· \(\d/.test(t)) assert.fail(`semilla ${s}: «${t}»`);
    if (/· \(−/.test(t)) neg++; else pos++;
  }
  assert.ok(pos > 0 && neg > 0, `positivos ${pos}, negativos ${neg}`);
});
