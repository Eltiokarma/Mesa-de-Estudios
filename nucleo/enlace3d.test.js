// Pruebas del motor de «Red o moléculas» (nucleo/enlace3d.js). Las cuentas se rehacen aquí por otro camino: distancias
// a mano desde las posiciones de libro de cada red, sin usar las funciones internas del motor.
const test = require('node:test');
const assert = require('node:assert');
const X = require('./enlace3d.js');
const ME = require('../plantillas/enlace/motor.js');

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('trae unos 10 casos y cubre las cuatro maneras de armarse', () => {
  assert.ok(X.CLAVES.length >= 8);
  const est = new Set(X.CLAVES.map(k => X.sustancia(k, 1).estructura));
  assert.deepStrictEqual([...est].sort(), ['moléculas', 'red covalente', 'red iónica', 'red metálica']);
});

test('el tipo de enlace es el del motor de plantillas/enlace, con la ΔEN de Pauling', () => {
  const esperado = { NaCl: ['iónico', 2.23], MgO: ['iónico', 2.13], CaF2: ['iónico', 2.98], C: ['covalente', 0], SiO2: ['covalente', 1.54],
    H2O: ['covalente', 1.24], CO2: ['covalente', 0.89], CH4: ['covalente', 0.35], Cl2: ['covalente', 0], Al: ['metálico', 0] };
  for (const [k, [tipo, d]] of Object.entries(esperado)) {
    const s = X.sustancia(k, 1);
    assert.strictEqual(s.enlace, tipo, k);
    assert.ok(Math.abs(s.dEN - d) < 1e-9, `${k}: ${s.dEN}`);
    // ΔEN rehecha a mano con la tabla del motor.
    assert.ok(Math.abs(Math.abs(ME.elemento(s.par[0]).en - ME.elemento(s.par[1]).en) - d) < 0.006, k);
  }
  assert.strictEqual(X.sustancia('SiO2', 1).guia, 'covalente polar');
  assert.strictEqual(X.sustancia('CH4', 1).guia, 'covalente apolar');
});

test('redes: una sola pieza, sin moléculas; moléculas: tantas piezas como moléculas', () => {
  for (const k of X.CLAVES) for (const n of [1, 2]) {
    const s = X.sustancia(k, n);
    if (s.sueltas) {
      assert.strictEqual(X.piezas(s), s.moleculas, `${k} ${n}`);
      assert.strictEqual(s.moleculas, (n + 1) ** 3);
    } else {
      assert.strictEqual(X.piezas(s), 1, `${k} ${n}`);
      assert.strictEqual(s.moleculas, 0);
    }
  }
});

test('vecinos de libro: sal 6, fluorita 8 y 4, diamante 4, SiO₂ 4 y 2, aluminio 12', () => {
  const v = (k, n, t) => { const s = X.sustancia(k, n); return Math.max(...s.atomos.map((a, i) => (a.t === t ? s.enlaces.filter(e => e[0] === i || e[1] === i).length : 0))); };
  assert.strictEqual(v('NaCl', 2, 'Na'), 6); assert.strictEqual(v('NaCl', 2, 'Cl'), 6);
  assert.strictEqual(v('MgO', 2, 'Mg'), 6);
  assert.strictEqual(v('CaF2', 2, 'Ca'), 8); assert.strictEqual(v('CaF2', 2, 'F'), 4);
  assert.strictEqual(v('C', 2, 'C'), 4);
  assert.strictEqual(v('SiO2', 2, 'Si'), 4); assert.strictEqual(v('SiO2', 2, 'O'), 2);
  assert.strictEqual(v('Al', 2, 'Al'), 12);
  // El señalado tiene sus vecinos completos, salvo el aluminio en una celda sola (el trozo es muy chico).
  for (const k of X.CLAVES) assert.strictEqual(X.sustancia(k, 2).completo, true, k);
  assert.strictEqual(X.sustancia('Al', 1).completo, false);
});

test('en las redes iónicas, cada ion toca solo iones del otro signo', () => {
  for (const k of ['NaCl', 'MgO', 'CaF2']) {
    const s = X.sustancia(k, 2);
    for (const [i, j] of s.enlaces) assert.notStrictEqual(s.atomos[i].t, s.atomos[j].t, k);
    // y el más cercano de un ion es siempre del otro signo (distancia a mano)
    const a = s.atomos[s.centro];
    const otros = s.atomos.filter(x => x !== a).sort((p, q) => dist(p.p, a.p) - dist(q.p, a.p));
    assert.notStrictEqual(otros[0].t, a.t, k);
  }
});

test('enlaces a la distancia de libro: sal a/2, fluorita y diamante a·√3/4, SiO₂ la mitad, aluminio a/√2', () => {
  const d = { NaCl: 0.5, CaF2: Math.sqrt(3) / 4, C: Math.sqrt(3) / 4, SiO2: Math.sqrt(3) / 8, Al: Math.SQRT1_2 };
  for (const [k, l] of Object.entries(d)) {
    const s = X.sustancia(k, 1);
    for (const [i, j] of s.enlaces) assert.ok(Math.abs(dist(s.atomos[i].p, s.atomos[j].p) - l) < 1e-5, k);
  }
});

test('moléculas: forma del motor de enlace y fórmula que cuadra', () => {
  const r = { H2O: { O: 1, H: 2 }, CO2: { C: 1, O: 2 }, CH4: { C: 1, H: 4 }, Cl2: { Cl: 1 } };
  for (const [k, raz] of Object.entries(r)) {
    const s = X.sustancia(k, 1);
    assert.deepStrictEqual(s.razon, raz);
    const cuenta = {};
    for (const a of s.atomos.filter(x => x.mol === 0)) cuenta[a.t] = (cuenta[a.t] || 0) + 1;
    const g = Math.min(...Object.values(cuenta));
    for (const t in raz) assert.strictEqual(cuenta[t] / g, raz[t], k);
  }
  // El agua sale angular (104,5° no: el modelo de la unidad, 109,5° de las regiones; basta que no sea lineal) y el CO₂ lineal.
  const ang = (k) => { const s = X.sustancia(k, 1), m = s.atomos.filter(x => x.mol === 0), c = m[0].p, u = m[1].p.map((x, i) => x - c[i]), v = m[2].p.map((x, i) => x - c[i]);
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v)))) * 180 / Math.PI; };
  assert.ok(ang('H2O') < 120);
  assert.ok(Math.abs(ang('CO2') - 180) < 0.01);
  // Entre moléculas no hay enlace: el átomo más cercano de otra molécula queda lejos (más de un largo de enlace).
  for (const k of Object.keys(r)) {
    const s = X.sustancia(k, 2), L = dist(s.atomos[s.enlaces[0][0]].p, s.atomos[s.enlaces[0][1]].p);
    let min = Infinity;
    for (const a of s.atomos) for (const b of s.atomos) if (a.mol !== b.mol) min = Math.min(min, dist(a.p, b.p));
    assert.ok(min > 1.2 * L, `${k}: ${min} contra ${L}`);
  }
});

test('el mar de electrones: uno por hueco, cerca de su hueco y que se mueve con la fase', () => {
  const a = X.electrones(1, 0), b = X.electrones(1, 0.25);
  assert.strictEqual(a.length, 13);
  assert.strictEqual(X.electrones(2, 0).length, 62);
  assert.ok(a.some((p, i) => dist(p, b[i]) > 0.05));
  assert.deepStrictEqual(X.electrones(1, 1).map(p => p.map(x => x.toFixed(4))), a.map(p => p.map(x => x.toFixed(4))));
  // Todos quedan dentro del trozo (con margen de su vuelta).
  for (const p of X.electrones(2, 0.4)) for (const c of p) assert.ok(c > -0.2 && c < 2.2);
});

test('todo dentro del trozo, sin átomos encimados', () => {
  for (const k of X.CLAVES) for (const n of [1, 2]) {
    const s = X.sustancia(k, n);
    for (const a of s.atomos) for (const c of a.p) assert.ok(c > -0.3 && c < n + 0.3, `${k} ${n}`);
    for (let i = 0; i < s.atomos.length; i++) for (let j = i + 1; j < s.atomos.length; j++) {
      assert.ok(dist(s.atomos[i].p, s.atomos[j].p) > s.atomos[i].r + s.atomos[j].r - 1e-9 || s.enlaces.length === 0, `${k} ${n}: ${i} y ${j} encimados`);
    }
  }
});

test('desconocida: avisa', () => {
  assert.throws(() => X.sustancia('Xx', 1), /desconocida/);
});

test('la luz recorre toda la red y no sale de su molécula', () => {
  for (const k of X.CLAVES) for (const n of [1, 2]) {
    const s = X.sustancia(k, n), fin = X.luz(s, 100), cero = X.luz(s, 0);
    assert.strictEqual(cero.alcanzados, 1, `${k}: al empezar, solo el señalado`);
    if (s.sueltas) {
      const deSuMolecula = s.atomos.filter(a => a.mol === s.atomos[s.centro].mol).length;
      assert.strictEqual(fin.alcanzados, deSuMolecula, k);
      assert.strictEqual(fin.todo, false);
    } else assert.strictEqual(fin.todo, true, `${k} ${n}`);
    // nunca retrocede
    let antes = 0;
    for (let t = 0; t <= 100; t += 5) { const a = X.luz(s, t).alcanzados; assert.ok(a >= antes); antes = a; }
    // al 30 % ya llegó a todo lo que puede, y el frente ya pasó
    assert.strictEqual(X.luz(s, 30).alcanzados, fin.alcanzados);
    assert.ok(X.luz(s, 30).atomos.every(a => a.frente === 0));
  }
});
