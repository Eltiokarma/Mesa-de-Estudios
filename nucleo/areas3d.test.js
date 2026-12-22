// Pruebas del motor de áreas en 3D (nucleo/areas3d.js). Las áreas y longitudes esperadas se calcularon a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./areas3d.js');
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m || ''}: ${a} ≠ ${b}`);
const TODOS = []; for (const caso of A.CASOS) for (let b = 3; b <= 6; b++) for (let h = 3; h <= 6; h++) TODOS.push({ caso, b, h });

test('áreas calculadas a mano', () => {
  // [caso, b, h, área]: 4·5÷2; (8+4)·5÷2; 6·3÷2; 6·4÷2; 3·5
  for (const [caso, b, h, S] of [['carpa', 4, 5, 10], ['techo', 4, 5, 30], ['vela', 6, 3, 9], ['cometa', 6, 4, 12], ['mural', 3, 5, 15]]) cerca(A.escena({ caso, b, h }).S, S, caso);
});
test('la cometa es un rombo: varillas d₁ y d₂ a escuadra que se cruzan por el medio', () => {
  // d₁ = 6 y d₂ = 8: medias diagonales 3 y 4, así que los cuatro lados miden 5 (3-4-5); S = 6 · 8 ÷ 2 = 24.
  const e = A.escena({ caso: 'cometa', b: 3, h: 3, d1: 6, d2: 8 }), d = e.datos, C = d.contorno;
  cerca(e.S, 24); assert.equal(e.unidad, 'dm²'); cerca(d.cruce, 3);
  C.forEach((p, i) => { const q = C[(i + 1) % 4]; cerca(Math.hypot(p[0] - q[0], p[1] - q[1]), 5, `lado ${i}`); });
  // El cruce es el punto medio de las dos varillas: (0, 3) en el plano de la cara.
  assert.deepEqual(A.figura('cometa', 6, 8).base, [[0, 0], [0, 6]]); assert.deepEqual(A.figura('cometa', 6, 8).altura, [[-4, 3], [4, 3]]);
  assert.deepEqual(d.medidas.map(m => [m.id, m.color, m.rotulo]), [['d1', 'c-o', 'd₁ = 6 dm'], ['d2', 'c-i', 'd₂ = 8 dm']]);
  assert.match(d.alt, /rombo.*cruzadas por el medio.*d₁ = 6 dm y d₂ = 8 dm.*24 dm²/);
  // b y h no mueven la cometa, y d₁ y d₂ no mueven las otras caras: 6 · 3 ÷ 2 = 9 y 6 · 3 = 18.
  assert.deepEqual(A.escena({ caso: 'cometa', b: 5, h: 6, d1: 6, d2: 8 }).datos, d);
  cerca(A.escena({ caso: 'vela', b: 6, h: 3, d1: 4, d2: 5 }).S, 9); cerca(A.escena({ caso: 'mural', b: 6, h: 3, d1: 4, d2: 5 }).S, 18);
  assert.deepEqual(A.escena({ caso: 'vela', b: 6, h: 3, d1: 4, d2: 5 }).datos, A.escena({ caso: 'vela', b: 6, h: 3 }).datos);
  // Un caso guardado antes del cambio trae b y h: 5 · 4 ÷ 2 = 10.
  cerca(A.escena({ caso: 'cometa', b: 5, h: 4 }).S, 10);
});
test('las piezas suman la cara y, al final, caen en el rectángulo con la misma área', () => {
  for (const v of TODOS) {
    const F = A.figura(v.caso, v.b, v.h), S = A.areaDe(F.contorno);
    cerca(F.piezas.reduce((s, p) => s + A.areaDe(p.puntos), 0), S, `piezas ${v.caso}`);
    cerca(A.areaDe(F.final), S, `final ${v.caso}`);
    const xs = F.final.map(p => p[0]), ys = F.final.map(p => p[1]);
    const cen = [];
    for (const p of F.piezas) {
      const q = p.puntos.map(x => A.llevar(x, A.pose(p, 1)));
      cerca(A.areaDe(q), A.areaDe(p.puntos));
      for (const [x, y, z] of q) assert.ok(x > Math.min(...xs) - 1e-9 && x < Math.max(...xs) + 1e-9 && y > Math.min(...ys) - 1e-9 && y < Math.max(...ys) + 1e-9 && Math.abs(z - 0.03) < 1e-9, `${v.caso}: pieza fuera (${x}, ${y}, ${z})`);
      cen.push(q);
    }
    // No se enciman: cada punto de una malla del rectángulo queda en una sola pieza.
    const dentro = (P, x, y) => { let si = false; P.forEach((a, i) => { const c = P[(i + 1) % P.length]; if ((a[1] > y) !== (c[1] > y) && x < (c[0] - a[0]) * (y - a[1]) / (c[1] - a[1]) + a[0]) si = !si; }); return si; };
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
      const x = Math.min(...xs) + (i + 0.4137) / 9 * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + (j + 0.5719) / 9 * (Math.max(...ys) - Math.min(...ys));
      assert.equal(cen.filter(P => dentro(P, x, y)).length, 1, `${v.caso} b=${v.b} h=${v.h}`);
    }
  }
});
test('en el camino las piezas son rígidas: conservan sus lados', () => {
  for (const caso of A.CASOS) for (const p of A.figura(caso, 5, 4).piezas) for (const s of [0, 0.3, 0.7, 1]) {
    const q = p.puntos.map(x => A.llevar(x, A.pose(p, s)));
    q.forEach((a, i) => { const j = (i + 1) % q.length; cerca(Math.hypot(...a.map((x, k) => x - q[j][k])), Math.hypot(p.puntos[i][0] - p.puntos[j][0], p.puntos[i][1] - p.puntos[j][1])); });
  }
});
test('el marco es ortonormal, la vista de frente apunta a la cara y las medidas miden lo que dicen', () => {
  for (const v of TODOS) {
    const { datos } = A.escena({ ...v, mira: 'frente', corte: 0 }), M = datos.marco, dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
    for (const e of [M.u, M.v, M.n]) cerca(dot(e, e), 1);
    cerca(dot(M.u, M.v), 0);
    const g = datos.vista.giro * Math.PI / 180, i = datos.vista.inclinacion * Math.PI / 180, z = -M.n[0] * Math.sin(g) + M.n[2] * Math.cos(g);
    cerca(M.n[1] * Math.sin(i) + z * Math.cos(i), 1);
    const L = id => { const m = datos.medidas.find(x => x.id === id); return Math.hypot(...m.a.map((x, k) => x - m.de[k])); };
    cerca(L(v.caso === 'cometa' ? 'd1' : 'b'), v.b); cerca(L(v.caso === 'cometa' ? 'd2' : 'h'), v.h);
    assert.ok(!datos.medidas.some(m => m.id === 'otra'), 'de frente no va la altura vertical');
  }
  const otra = caso => { const m = A.escena({ caso, b: 4, h: 5 }).datos.medidas.find(x => x.id === 'otra'); return [m.a[1] - m.de[1], m.rotulo]; };
  assert.deepEqual(otra('carpa'), [4, 'mástil 4 m']);        // 3-4-5
  cerca(otra('techo')[0], 3); assert.equal(otra('techo')[1], 'sube 3 m');
});
