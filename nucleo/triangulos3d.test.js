// Pruebas del motor de la mesa 3D de Triángulos. Los valores de control se calcularon a mano (la cuenta va al lado).
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./triangulos3d.js');
const cerca = (a, b, e, m) => assert.ok(Math.abs(a - b) < (e || 1e-6), `${m || ''} ${a} ≠ ${b}`);
const XS = []; for (let x = M.XMIN; x <= M.XMAX; x += 0.5) XS.push(x);
const D3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

test('puntas, BH = 5: tan B = 10/5 y tan C = 10/10', () => {
  // m∠B = arctan 2 = 63,435°; m∠C = 45°; m∠A = 71,565°. Al grado: 63, 45 y 72.
  const r = M.escena({ caso: 'puntas', x: 5, t: 0 });
  [71.565, 63.435, 45].forEach((a, i) => cerca(r.reales[i], a, 1e-3)); assert.deepEqual(r.angulos, [72, 63, 45]);
});
test('puntas: al cerrar, A, B y C caen en H, y los tres pedazos llenan el borde sin montarse', () => {
  for (const x of XS) {
    const d = M.escena({ caso: 'puntas', x, t: 100 }).datos;
    for (const s of d.sectores) { const p = M.doblar(s.en, s.eje, s.ang); [x, 0, 0].forEach((v, i) => cerca(p[i], v, 1e-9, `x=${x}`)); }
    // Áreas: los tres pedazos suman lo mismo que el rectángulo que tapan, 15/2 × 10/2 = 37,5 cm².
    const area = q => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2;
    cerca(d.paneles.slice(1).reduce((s, p) => s + area(p.pts), 0), 37.5); cerca(area(d.paneles[0].pts), 37.5);
  }
});
test('los tres ángulos al grado suman lo que suman de verdad y ninguno se aleja un grado', () => {
  for (const caso of ['puntas', 'cajita']) for (const x of XS) {
    const r = M.escena({ caso, x, t: 0 }); cerca(r.reales.reduce((s, a) => s + a), 180); assert.equal(r.angulos.reduce((s, a) => s + a), 180);
    r.angulos.forEach((a, i) => assert.ok(Math.abs(a - r.reales[i]) < 0.8, `${caso} ${x}: ${a} y ${r.reales[i]}`));
  }
  // 67,4° + 53,1° + 59,5°: redondeados de uno en uno darían 67 + 53 + 60 o 59; el total no se pierde.
  assert.equal(M.alGrado([67.38, 53.13, 59.49]).reduce((s, a) => s + a), 180);
});
test('doblez: los pies en el triángulo de 13, 15 y 17 cm', () => {
  // Altura: (15² + 13² − 17²)/(2·15) = 105/30 = 3,5. Bisectriz: 15·13/(13 + 17) = 6,5. Mediana: 15/2 = 7,5.
  cerca(M.PIES.h, 3.5); cerca(M.PIES.b, 6.5); cerca(M.PIES.m, 7.5);
  const de = x => M.escena({ caso: 'doblez', x, t: 100 });
  assert.deepEqual([3.5, 6.5, 7.5, 5].map(x => de(x).clase), ['altura', 'bisectriz', 'mediana', null]);
  // Altura: C cae sobre la recta BC, a 11,5 cm a la izquierda de H: 3,5 − 11,5 = −8.
  const h = de(3.5), c = h.datos.paneles[1]; cerca(h.adc, 90); M.doblar([15, 0], c.eje, 180).forEach((v, i) => cerca(v, [-8, 0, 0][i], 1e-9));
  // Bisectriz: cos A = (13² + 17² − 15²)/(2·13·17) = 233/442, m∠A = 58,19°, mitad 29,09°; C cae en la recta AB, a 17 de A.
  const b = de(6.5), q = M.doblar([15, 0], b.datos.paneles[1].eje, 180), A = [3.5, Math.sqrt(156.75)];
  cerca(b.bad, 29.09, 0.01); cerca(b.dac, b.bad); cerca(q[0] * A[1] - q[1] * A[0], 0, 1e-9); cerca(D3(q, [...A, 0]), 17);
});
test('cajita: las tres puntas llegan al mismo punto solo si el triángulo es acutángulo', () => {
  // El ángulo A es recto si x(15 − x) = 44, es decir, x = 4 o x = 11; es obtuso entre los dos.
  for (const x of XS) {
    const r = M.escena({ caso: 'cajita', x, t: 100 }), t = r.datos.sectores.map(s => M.doblar(s.en, s.eje, s.ang));
    assert.equal(r.junta, x <= 4 || x >= 11, `x=${x}`); assert.equal(r.recto, x === 4 || x === 11);
    const abre = Math.max(D3(t[0], t[1]), D3(t[1], t[2]), D3(t[0], t[2]));
    if (r.junta) { cerca(abre, 0, 1e-6, `x=${x}`); cerca(t[0][2], r.alto, 1e-6); } else {
      assert.ok(abre > 0.5);
      // Los tres recorridos completos tampoco tienen un punto común.
      const [a, b, c] = r.datos.aros; assert.ok(Math.min(...a.map(p => Math.min(...b.map(q => D3(p, q))) + Math.min(...c.map(q => D3(p, q))))) > 0.3, `x=${x}`);
    }
  }
  // x = 3: ortocentro a 3·12/√44 = 5,427 de BC; la paralela media, a √44/2 = 3,317. Altura: √(3,317² − 2,110²) = √6,545 = 2,558.
  cerca(M.escena({ caso: 'cajita', x: 3, t: 0 }).alto, 2.558, 1e-3);
});
test('varillas de 7,7 y 4,5 cm: hay triángulo entre 3,2 y 12,2 cm', () => {
  for (const x of XS) for (const t of [0, 30, 100]) {
    const r = M.escena({ caso: 'varillas', x, t }); assert.equal(r.toca, x > 3.2 && x < 12.2, `x=${x}`);
    cerca(D3(r.puntaB, [0, 0, 0]), 7.7); cerca(D3(r.puntaC, [x, 0, 0]), 4.5);
    if (r.toca) cerca(D3(r.puntaB, r.puntaC), 0); else assert.ok(D3(r.puntaB, r.puntaC) > 0.2);
  }
  // BC = 8: pie a (64 + 59,29 − 20,25)/16 = 6,44 de B; alto √(59,29 − 41,474) = 4,221.
  cerca(M.escena({ caso: 'varillas', x: 8, t: 0 }).r, 4.221, 1e-3);
});
test('doblar conserva distancias, deja quieto el doblez y sube', () => {
  const e = [[1, 1], [4, 5]], P = [[6, 0], [7, 3], [3, 1]];
  for (const g of [0, 37, 90, 180]) {
    const q = P.map(p => M.doblar(p, e, g, 0, P[0])); cerca(D3(q[0], q[1]), Math.hypot(1, 3)); cerca(D3(q[1], q[2]), Math.hypot(4, 2)); assert.ok(q.every(p => p[2] >= -1e-9));
    M.doblar(e[1], e, g, 0, P[0]).forEach((v, i) => cerca(v, [4, 5, 0][i]));
  }
});
test('el avance arranca y llega despacio, y en la mitad va por la mitad', () => { assert.deepEqual([0, 50, 100].map(M.suave), [0, 0.5, 1]); cerca(M.suave(25), 0.15625); });
// Revisión de la Mesa 8 (22 dic): redondeos que no mienten y pedazos que no se atraviesan.
test('doblez: los dos pedazos del ángulo A, al grado, suman 58° en toda la grilla', () => {
  // m∠A = arccos(233/442) = 58,19°. Sueltos, 15,62° y 42,57° darían 16° + 43° = 59° justo en la altura (x = 3,5).
  for (const x of XS) { const r = M.escena({ caso: 'doblez', x, t: 0 }); assert.equal(r.par[0] + r.par[1], 58, `x=${x}`); r.par.forEach((a, i) => assert.ok(Math.abs(a - [r.bad, r.dac][i]) < 0.8)); }
  assert.deepEqual(M.escena({ caso: 'doblez', x: 3.5, t: 0 }).par, [16, 42]); assert.deepEqual(M.escena({ caso: 'doblez', x: 6.5, t: 0 }).par, [29, 29]);
});
test('un triángulo isósceles no se rotula con B y C distintos', () => {
  // Cajita, x = 7,5: tan B = √44/7,5, m∠B = m∠C = 41,49° y m∠A = 97,02°. Al grado serían 97, 42 y 41: van con un decimal.
  assert.deepEqual(M.escena({ caso: 'cajita', x: 7.5, t: 0 }).escritos, ['97', '41,5', '41,5']);
  // Puntas, x = 7,5: tan B = 10/7,5, 53,13° los dos y 73,74° en A: al grado ya quedan iguales.
  assert.deepEqual(M.escena({ caso: 'puntas', x: 7.5, t: 0 }).escritos, ['74', '53', '53']);
  for (const caso of ['puntas', 'cajita']) for (const x of XS) { const r = M.escena({ caso, x, t: 0 }); if (x !== 7.5) assert.deepEqual(r.escritos, r.angulos.map(String)); }
});
test('cajita: en ningún momento un pedazo atraviesa a otro', () => {
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Cuánto entra el segmento pq en el triángulo t: 0 si no lo cruza por dentro (se descartan los toques en los bordes).
  const entra = (p, q, t) => {
    const n = cruz(resta(t[1], t[0]), resta(t[2], t[0])), a = pto(resta(p, t[0]), n), b = pto(resta(q, t[0]), n); if (a * b >= 0) return 0;
    const k = a / (a - b); if (k < 0.03 || k > 0.97) return 0;
    const x = p.map((v, i) => v + k * (q[i] - v)); let m = Infinity;
    for (let i = 0; i < 3; i++) { const e = resta(t[(i + 1) % 3], t[i]); m = Math.min(m, pto(cruz(e, resta(x, t[i])), n) / Math.hypot(...n) / Math.hypot(...e)); }
    return m > 0.05 ? m : 0;
  };
  for (const x of XS) for (let t = 0; t <= 100; t += 5) {
    const T = M.escena({ caso: 'cajita', x, t }).datos.paneles.slice(1).map(p => p.pts.map(q => M.doblar(q, p.eje, p.ang, 0, p.pts[0])));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) for (let e = 0; e < 3; e++) assert.equal(entra(T[i][e], T[i][(e + 1) % 3], T[j]), 0, `x=${x} t=${t}`);
  }
});
test('varillas: los rótulos de longitud van junto a la punta libre, y B y C, bajo su clavo', () => {
  for (const x of XS) {
    const r = M.escena({ caso: 'varillas', x, t: 50 }), l = r.datos.rotulos, p = [r.puntaB, r.puntaC];
    // A 0,85 de la varilla: 0,15 × 7,7 = 1,155 cm y 0,15 × 4,5 = 0,675 cm antes de la punta (más el corrimiento de 1,6 y 1,4).
    [2, 3].forEach((i, j) => assert.ok(D3(l[i].en, p[j]) < 0.15 * [7.7, 4.5][j] + Math.hypot(1.6, 1.4) + 1e-9));
    assert.ok(l[0].en[1] < -1 && l[1].en[1] < -1 && l[0].en[2] === 0 && l[1].en[2] === 0);
  }
});
