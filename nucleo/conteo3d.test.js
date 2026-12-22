// Pruebas de nucleo/conteo3d.js: los totales se escriben aquí a mano (tablas), sin llamar al motor; las listas no repiten
// resultados y lo que la mesa llama «el mismo» lo es de verdad (mismos vecinos en la ronda, mismas personas en el equipo).
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./conteo3d.js');
const e = (caso, n, r, t = 1) => C.escena({ caso, n, r, t });
const casi = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const NS = [3, 4, 5, 6], RS = [1, 2, 3];

test('los totales, calculados a mano', () => {
  const tabla = {
    ropero: { 3: [6, 12, 18], 4: [8, 16, 24], 5: [10, 20, 30], 6: [12, 24, 36] },
    candado: { 3: [3, 9, 27], 4: [4, 16, 64], 5: [5, 25, 125], 6: [6, 36, 216] },
    cola: { 3: [3, 6, 6], 4: [4, 12, 24], 5: [5, 20, 60], 6: [6, 30, 120] },
    ronda: { 3: [2, 2, 2], 4: [6, 6, 6], 5: [24, 24, 24], 6: [120, 120, 120] },
    equipo: { 3: [3, 3, 1], 4: [4, 6, 4], 5: [5, 10, 10], 6: [6, 15, 20] },
  };
  for (const c of C.CASOS) for (const n of NS) for (const r of RS) assert.equal(e(c, n, r).total, tabla[c][n][r - 1], `${c} ${n} ${r}`);
  assert.equal(e('ronda', 5, 3).filas, 120); assert.equal(e('ronda', 5, 3).iguales, 5);
  assert.equal(e('equipo', 5, 3).filas, 60); assert.equal(e('equipo', 5, 3).iguales, 6);
});

test('la lista tiene justo esos casos y no repite ninguno', () => {
  for (const caso of C.CASOS) for (const n of NS) for (const r of RS) {
    const l = C.lista({ caso, n, r });
    assert.equal(l.length, e(caso, n, r).filas);
    assert.equal(new Set(l.map(String)).size, l.length);
  }
});

test('en la ronda, girar conserva a los vecinos; cambiar de ronda, no', () => {
  const derecha = f => { const o = {}; f.forEach((p, i) => { o[p] = f[(i + 1) % f.length]; }); return JSON.stringify(o); };
  for (const n of NS) {
    const porGrupo = {};
    for (let t = 1; t <= e('ronda', n, 1).filas; t++) { const x = e('ronda', n, 1, t); (porGrupo[x.grupo] = porGrupo[x.grupo] || new Set()).add(derecha(x.fila)); }
    const v = Object.values(porGrupo);
    assert.ok(v.every(s => s.size === 1));
    assert.equal(new Set(v.map(s => [...s][0])).size, v.length);
  }
});

test('en el equipo, cada grupo son las mismas personas en otro orden', () => {
  const vistos = {};
  for (let t = 1; t <= 60; t++) { const x = e('equipo', 5, 3, t); (vistos[x.grupo] = vistos[x.grupo] || new Set()).add(x.fila.slice().sort().join()); }
  assert.equal(Object.keys(vistos).length, 10);
  assert.ok(Object.values(vistos).every(s => s.size === 1));
});

test('cada persona ocupa un solo lugar, y la ronda gira un asiento parejo', () => {
  for (const caso of ['cola', 'ronda', 'equipo']) for (const n of NS) for (const r of RS) for (let t = 1; t <= 12; t++) {
    const p = e(caso, n, r, t).datos.personas;
    assert.equal(p.length, n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(p[i].en[0] - p[j].en[0], p[i].en[2] - p[j].en[2]) > 0.6, `${caso} ${n} ${r} ${t}`);
  }
  // A mitad del giro, con 4 personas, todas están a 45° de donde salieron y a la misma distancia de la mesa.
  const a = e('ronda', 4, 1, 1).datos.personas, m = e('ronda', 4, 1, 1.5).datos.personas;
  a.forEach((p, i) => { casi(Math.hypot(m[i].en[0], m[i].en[2]), 1.3); casi((p.en[0] * m[i].en[0] + p.en[2] * m[i].en[2]) / 1.69, Math.SQRT1_2); });
});

test('el candado: al frente queda la clave, y el anillo de la izquierda avanza cuando el de su derecha da la vuelta', () => {
  const x = e('candado', 6, 3, 8);                                  // 1-1-1 es la 1.ª; la 8.ª es 1-2-2
  assert.deepEqual(x.datos.anillos.map(a => a.cara), [1, 2, 2]);
  assert.deepEqual(x.datos.anillos.map(a => a.vuelta), [0, 1, 7]);
  assert.equal(x.quien, '1-2-2');
});

test('el ropero: un lugar por conjunto, y el foco está en el que lleva el maniquí', () => {
  const x = e('ropero', 5, 3, 7).datos;                             // el 7.º: segundo polo con el segundo pantalón
  assert.equal(new Set(x.ropas.map(o => o.en.join())).size, 30);
  assert.deepEqual(x.puesto, { p: 1, q: 1, z: 0 });
  x.ropas.find(o => o.p === 1 && o.q === 1 && o.z === 0).en.forEach((c, i) => casi(c, x.foco[i]));
});

test('al pasar del último caso vuelve al primero', () => {
  assert.equal(e('cola', 3, 2, 7).k, 1);
  assert.equal(e('equipo', 3, 1, 4).k, 1);
});

test('dos que cambian de lugar no se atraviesan a mitad de camino', () => {
  const p = e('equipo', 5, 3, 1.5).datos.personas;                  // de A-B-C a A-C-B
  assert.ok(Math.hypot(p[1].en[0] - p[2].en[0], p[1].en[2] - p[2].en[2]) > 0.55);
});
