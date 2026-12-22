// Pruebas de nucleo/factores3d.js. Los volúmenes y los factores de los casos fijos se calcularon a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./factores3d.js');
const TODOS = M.CASOS.flatMap(caso => [4, 5, 6].flatMap(x => [1, 2, 3].map(b => ({ caso, x, b }))));

test('volumen, factores y escritura, calculados a mano', () => {
  const filas = [
    ['tablas', 5, 2, 175, [25, 7], 'x³ + 2x²', 'x²(x + 2)'],
    ['tablas', 4, 1, 80, [16, 5], 'x³ + x²', 'x²(x + 1)'],
    ['caja', 5, 2, 210, [5, 6, 7], 'x³ + 3x² + 2x', 'x(x + 1)(x + 2)'],
    ['caja', 4, 1, 100, [4, 5, 5], 'x³ + 2x² + x', 'x(x + 1)²'],
    ['esquina', 5, 2, 117, [3, 39], 'x³ − 8', '(x − 2)(x² + 2x + 4)'],
    ['esquina', 4, 3, 37, [1, 37], 'x³ − 27', '(x − 3)(x² + 3x + 9)'],
    ['banca', 5, 2, 133, [7, 19], 'x³ + 8', '(x + 2)(x² − 2x + 4)'],
    ['banca', 6, 1, 217, [7, 31], 'x³ + 1', '(x + 1)(x² − x + 1)'],
    ['muesca', 5, 2, 105, [5, 7, 3], 'x³ − 4x', 'x(x + 2)(x − 2)'],
    ['muesca', 5, 3, 80, [5, 8, 2], 'x³ − 9x', 'x(x + 3)(x − 3)'],
  ];
  for (const [caso, x, b, vol, prod, poli, fact] of filas) {
    const r = M.escena({ caso, x, b, t: 0 });
    assert.equal(r.volumen, vol, `${caso} ${x} ${b}`);
    assert.deepEqual(r.producto.map(p => p[0]), prod);
    assert.equal(r.poli, poli); assert.equal(r.factores, fact);
  }
});

test('las piezas suman el polinomio y el producto de los factores, en todos los casos', () => {
  for (const v of TODOS) {
    const r = M.escena({ ...v, t: 0 });
    const suma = r.partes.slice(1).reduce((s, p, i) => s + (r.signos[i] === '−' ? -p : p), r.partes[0]);
    assert.equal(suma, r.volumen, JSON.stringify(v));
    assert.equal(r.producto.reduce((s, p) => s * p[0], 1), r.volumen, JSON.stringify(v));
  }
});

// Cajas alineadas a los ejes que ocupa cada pieza en t = 0 o t = 100.
const cajas = (r, t) => r.piezas.map(p => { const e = M.esquinas(p, t); return [0, 1, 2].map(k => [Math.min(...e.map(q => q[k])), Math.max(...e.map(q => q[k]))]); });
const dentro = (c, q) => c.every(([a, b], k) => q[k] > a && q[k] < b);

test('sueltas o armadas, las piezas no se cruzan ni se hunden; armadas, llenan el bloque sin huecos', () => {
  for (const v of TODOS) for (const t of [0, 100]) {
    const r = M.escena({ ...v, t }), cs = cajas(r, t), donde = `${JSON.stringify(v)} t=${t}`;
    for (const c of cs) assert.ok(c[1][0] > -1e-9, `${donde}: bajo el apoyo`);
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      assert.ok([0, 1, 2].some(k => cs[i][k][1] <= cs[j][k][0] + 1e-9 || cs[j][k][1] <= cs[i][k][0] + 1e-9), `${donde}: ${r.piezas[i].id} y ${r.piezas[j].id}`);
    }
    if (t === 100 && r.medidas) {   // el bloque es una caja con las medidas de los factores
      const lados = [0, 1, 2].map(k => Math.max(...cs.map(c => c[k][1])) - Math.min(...cs.map(c => c[k][0])));
      const orden = l => l.map(q => Math.round(q * 1e6) / 1e6).sort((p, q) => p - q);
      assert.deepEqual(orden(lados), orden(r.medidas), donde);
    }
  }
});

test('la capa de x³ − b³ tiene espesor parejo y la banca de x³ + b³, el mismo costado en todo su largo', () => {
  for (const x of [4, 5, 6]) for (const b of [1, 2, 3]) {
    for (const c of cajas(M.escena({ caso: 'esquina', x, b, t: 100 }), 100)) { assert.ok(Math.abs(c[1][0]) < 1e-9); assert.ok(Math.abs(c[1][1] - (x - b)) < 1e-9); }
    const cs = cajas(M.escena({ caso: 'banca', x, b, t: 100 }), 100);
    const corte = lx => { let n = 0; for (let y = 0.5; y < x; y++) for (let z = 0.5; z < x; z++) if (cs.some(c => dentro(c, [lx, y, z]))) n++; return n; };
    for (let lx = 0.5; lx < x + b; lx++) assert.equal(corte(lx), x * x - b * x + b * b);
  }
});

test('las piezas son rígidas en todo el recorrido', () => {
  for (const v of TODOS) for (const p of M.escena({ ...v, t: 0 }).piezas) for (const t of [0, 20, 37, 50, 71, 100]) {
    const e = M.esquinas(p, t), d = (i, j) => Math.hypot(...[0, 1, 2].map(k => e[i][k] - e[j][k]));
    assert.ok(Math.abs(d(0, 1) - p.tam[0]) < 1e-9 && Math.abs(d(0, 2) - p.tam[1]) < 1e-9 && Math.abs(d(0, 4) - p.tam[2]) < 1e-9);
  }
});

test('mientras viajan, las piezas casi no se atraviesan ni se hunden', () => {
  const g = [-0.96, -0.6, -0.2, 0.2, 0.6, 0.96], puntos = g.flatMap(a => g.flatMap(b => g.map(c => [a, b, c])));
  for (const v of TODOS) {
    const r = M.escena({ ...v, t: 0 });
    for (let t = M.T0; t <= M.T1; t += 2) for (const p of r.piezas) {
      if (p.fija || t <= p.u0 || t >= p.u1) continue;
      const P = M.pose(p, t), mal = puntos.filter(q => {
        const w = M.rotar(q.map((c, i) => c * p.tam[i] / 2), P.eje, P.ang).map((c, i) => c + P.en[i]);
        return w[1] < -0.05 || r.piezas.some(o => { if (o === p) return false; const O = M.pose(o, t); return M.rotar(w.map((c, i) => c - O.en[i]), O.eje, -O.ang).every((c, i) => Math.abs(c) < o.tam[i] / 2 - 0.05); });
      }).length;
      assert.ok(mal / puntos.length <= 0.05, `${JSON.stringify(v)} ${p.id} en t = ${t}: ${mal} de ${puntos.length}`);
    }
  }
});
