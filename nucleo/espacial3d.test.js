// Pruebas de nucleo/espacial3d.js: casos verificados a mano (desarrollos plegados en papel, el dado común, las fórmulas
// del cubo pintado y de los cubitos que se ven, y el camino de la hormiga por la caja desdoblada).
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./espacial3d.js');
const Dados = require('../plantillas/dados-domino/motor.js');

const pares = r => r.opuesta.map((j, i) => [i, j]).filter(([i, j]) => i < j).map(([i, j]) => E.LETRAS[i] + E.LETRAS[j]).sort();

test('los cinco desarrollos cierran el cubo; la trampa no', () => {
  E.DESARROLLOS.forEach((d, i) => {
    const r = E.plegar(d.cuadros);
    assert.equal(r.cierra, d.nombre !== 'trampa', d.nombre);
  });
});

test('caras opuestas de cada desarrollo (plegados a mano)', () => {
  const [cruz, te, dtu, esc, tyt] = E.DESARROLLOS.map(d => E.plegar(d.cuadros));
  assert.deepEqual(pares(cruz), ['AF', 'BD', 'CE']);
  assert.deepEqual(pares(te), ['AF', 'BD', 'CE']);
  assert.deepEqual(pares(dtu), ['AD', 'BF', 'CE']);
  assert.deepEqual(pares(esc), ['AD', 'BE', 'CF']);
  assert.deepEqual(pares(tyt), ['AC', 'BE', 'DF']);
});

test('en una fila de tres cuadros, los de las puntas quedan opuestos', () => {
  for (const d of E.DESARROLLOS.slice(0, 5)) {
    const r = E.plegar(d.cuadros), at = new Map(d.cuadros.map((q, i) => [q.join(), i]));
    d.cuadros.forEach(([c, f], i) => {
      for (const [dc, df] of [[1, 0], [0, 1]]) {
        const m = at.get([c + dc, f + df].join()), j = at.get([c + 2 * dc, f + 2 * df].join());
        if (m !== undefined && j !== undefined) assert.equal(r.opuesta[i], j, `${d.nombre}: ${E.LETRAS[i]} y ${E.LETRAS[j]}`);
      }
    });
  }
});

test('plegar no estira las caras y cerrado ocupa el cubo de la base', () => {
  const d = E.DESARROLLOS[2], r = E.plegar(d.cuadros);
  for (const f of [0, 0.3, 0.77, 1]) for (const q of r.pose(f)) for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4];
    assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 1) < 1e-9);
  }
  const [c, f] = d.cuadros[r.base];
  for (const q of r.pose(1)) for (const p of q) {
    assert.ok(p[0] >= c - 1e-9 && p[0] <= c + 1 + 1e-9 && p[1] >= f - 1e-9 && p[1] <= f + 1 + 1e-9 && p[2] >= -1e-9 && p[2] <= 1 + 1e-9);
  }
  assert.deepEqual(r.pose(0)[0], [[0, 2, 0], [1, 2, 0], [1, 3, 0], [0, 3, 0]]);   // plano: el desarrollo tal cual
});

test('el dado: un vuelco a la derecha sube la cara de la izquierda', () => {
  const r = E.rodar('D', 1);
  assert.equal(r.arriba, 4); assert.equal(r.abajo, 3);
  assert.deepEqual(r.casilla, [1, 0]); assert.deepEqual(r.centro, [1.5, 0.5, 0.5]);
  const a = E.rodar('A', 1);           // hacia atrás: sube la del frente
  assert.equal(a.arriba, 2);
  assert.equal(E.rodar('DDDD', 4).arriba, 1);   // cuatro vuelcos en línea: vuelve la misma cara
});

test('el dado coincide con el motor de plantillas/dados-domino en cada casilla de los tres caminos', () => {
  for (const c of E.CAMINOS) {
    const ref = Dados.rodarCamino({ inicio: { arriba: 1, frente: 2 }, camino: c.pasos });
    for (let s = 0; s <= c.pasos.length; s++) {
      const r = E.rodar(c.pasos, s);
      assert.equal(r.arriba, ref.arribas[s], `${c.nombre}, vuelco ${s}`);
      assert.equal(r.arriba + r.abajo, 7);
      assert.equal(r.caras.frente + r.caras.atras, 7);
    }
    assert.deepEqual(E.casillas(c.pasos), ref.casillas);
  }
});

test('a mitad de un vuelco el dado está apoyado en su arista', () => {
  const r = E.rodar('D', 0.5);
  assert.ok(Math.abs(r.centro[0] - 1) < 1e-9 && Math.abs(r.centro[2] - Math.SQRT1_2) < 1e-9);
  assert.equal(r.arriba, undefined);
});

test('cubo pintado: 8 esquinas, 12(n − 2) aristas, 6(n − 2)² caras y (n − 2)³ adentro', () => {
  for (let n = 2; n <= 6; n++) {
    const p = E.pintado(n).porClase;
    assert.deepEqual([p[3], p[2], p[1], p[0]], [8, 12 * (n - 2), 6 * (n - 2) ** 2, (n - 2) ** 3]);
  }
  assert.equal(E.pintado(1).porClase[6], 1);
  assert.equal(E.pintado(3).celdas.reduce((s, c) => s + c.k, 0), 6 * 9);   // las caras pintadas son la superficie
});

test('cubitos que se ven: n², 2n² − n y n³ − (n − 1)³', () => {
  for (let n = 1; n <= 6; n++) {
    assert.equal(E.esquina(n, 1).vistos, n * n);
    assert.equal(E.esquina(n, 2).vistos, 2 * n * n - n);
    assert.equal(E.esquina(n, 3).vistos, n ** 3 - (n - 1) ** 3);
    assert.equal(E.esquina(n, 3).ocultos, (n - 1) ** 3);
  }
  assert.equal(E.esquina(3, 3).vistos, 19);
});

test('la hormiga: desdoblada, el camino es recto y mide lo que dice la fórmula', () => {
  const h = E.hormiga([1, 1, 2], 2);
  assert.deepEqual(h.rutas, [10, 8, 10]); assert.deepEqual(h.mejor, [2]);
  assert.equal(h.aristas, 4);
  for (const dims of [[1, 1, 2], [3, 1, 2], [2, 2, 2], [6, 1, 2]]) for (const r of [1, 2, 3]) {
    const g = E.hormiga(dims, r), p = g.pose(1), A = g.A, C = p.cruce, B = p.B;
    const d = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
    assert.ok(Math.abs(d(A, C) + d(C, B) - g.largo) < 1e-9, `${dims} ruta ${r}`);          // recta: A, cruce y B en línea
    // Plegada, el camino es el mismo (los tramos no cambian de largo) y llega a B.
    assert.deepEqual(g.pose(0).B, g.B);
    assert.ok(Math.abs(d(A, g.cruce) + d(g.cruce, g.B) - g.largo) < 1e-9);
    // La segunda cara abierta queda en el plano de la primera.
    const q = g.caras[0], n = E.util.cruz(q[1].map((v, i) => v - q[0][i]), q[3].map((v, i) => v - q[0][i]));
    for (const x of p.cara2) assert.ok(Math.abs(E.util.punto(n, x.map((v, i) => v - q[0][i]))) < 1e-9);
  }
  assert.deepEqual(E.hormiga([2, 2, 2], 1).mejor, [1, 2, 3]);
  assert.deepEqual(E.hormiga([3, 1, 2], 1).mejor, [1]);
});
