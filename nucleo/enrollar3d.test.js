// Pruebas de nucleo/enrollar3d.js (Mesa 6, 17 dic 2026): el papel que se enrolla en un cono. Se comprueba con cuentas
// hechas aparte (cálculo independiente): la boca del cono cerrado se mide en los puntos del borde, no con la fórmula; el
// lado, la altura y el área se rehacen con Pitágoras y con la fórmula del cono (π · radio de la boca · lado).
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./enrollar3d.js');

const PI = Math.PI;
const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const GRADOS = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330], RADIOS = [12, 18, 24, 30, 36];

test('cinco objetos reales, cada uno con su tramo de ángulos', () => {
  assert.deepEqual(E.ORDEN, ['helado', 'gorro', 'canchita', 'embudo', 'lampara']);
  const de = GRADOS.map(E.objetoDe);
  assert.deepEqual(de, ['helado', 'helado', 'helado', 'gorro', 'gorro', 'canchita', 'canchita', 'embudo', 'embudo', 'lampara', 'lampara']);
  assert.equal(new Set(E.ORDEN.map(k => E.OBJETOS[k].punta)).size, 2);
});

test('números a mano: 120° y 30 cm dan una boca de 10 cm, un arco de 20π y un área de 300π', () => {
  const c = E.cono({ g: 120, r: 30 });
  cerca(c.s, 20 * PI); cerca(c.rho, 10); cerca(c.h, Math.sqrt(800)); cerca(c.A, 300 * PI); cerca(c.sPi, 20); cerca(c.APi, 300);
  // Semicírculo: la boca mide medio papel y el lado forma 30° con el eje.
  const m = E.cono({ g: 180, r: 24 });
  cerca(m.rho, 12); cerca(m.alfa, 30); cerca(m.h, 12 * Math.sqrt(3));
});

test('en toda la grilla de la mesa, la boca, el arco y el área salen exactos (sin redondear)', () => {
  for (const g of GRADOS) for (const r of RADIOS) {
    const c = E.cono({ g, r });
    assert.ok(Math.abs(c.rho * 2 - Math.round(c.rho * 2)) < 1e-9, `${g}°, ${r} cm: boca ${c.rho}`);
    assert.ok(Math.abs(c.sPi - Math.round(c.sPi)) < 1e-9 && Math.abs(c.APi - Math.round(c.APi)) < 1e-9, `${g}°, ${r} cm`);
    cerca(c.A, PI * c.rho * c.r);                                     // área del cono por fuera: π · radio · lado
    cerca(c.h ** 2 + c.rho ** 2, r * r);                              // Pitágoras en el corte del cono
  }
});

test('enrollar no estira el papel: largos desde la punta y a lo largo del arco se conservan en cada momento', () => {
  for (const g of [30, 150, 240, 330]) for (const p of [0, 0.2, 0.5, 0.8, 1]) {
    const c = E.cono({ g, r: 18 });
    for (const [u, w] of [[1, 0], [1, 0.5], [0.4, -0.3], [0.7, 0.2]]) cerca(Math.hypot(...E.punto(c, p, u, w)), u * 18, 1e-12);
    let L = 0; const n = 400;
    for (let i = 0; i < n; i++) L += dist(E.punto(c, p, 1, i / n - 0.5), E.punto(c, p, 1, (i + 1) / n - 0.5));
    cerca(L, c.s, 1e-4);                                              // el arco mide θ · r, enrollado o no
  }
});

test('el papel plano queda en la mesa; al cerrar, los dos bordes se juntan y el arco es la boca', () => {
  const c = E.cono({ g: 240, r: 18 });
  for (const w of [-0.5, 0, 0.3]) cerca(E.punto(c, 0, 1, w)[1], 0);
  const a = E.punto(c, 1, 0.8, -0.5), b = E.punto(c, 1, 0.8, 0.5);
  assert.ok(dist(a, b) < 1e-9, 'la costura cierra');
  // La boca, medida en sus puntos: todos a la misma distancia del eje y a la misma altura bajo la punta.
  for (let i = 0; i <= 12; i++) {
    const q = E.punto(c, 1, 1, i / 12 - 0.5);
    cerca(Math.hypot(q[0], q[2]), 12); cerca(-q[1], Math.sqrt(18 * 18 - 144));
  }
  // A medias, todavía no cierra.
  assert.ok(dist(E.punto(c, 0.5, 1, -0.5), E.punto(c, 0.5, 1, 0.5)) > 1);
});

test('la línea de tiempo: plano al empezar, cerrado antes de que llegue lo demás, quieto al final', () => {
  assert.equal(E.avance(0), 0); assert.equal(E.avance(5), 0); assert.equal(E.avance(65), 1); assert.equal(E.avance(100), 1);
  cerca(E.avance(35), 0.5);
  assert.equal(E.llegada(65), 0); assert.equal(E.llegada(68), 0); assert.equal(E.llegada(88), 1); assert.equal(E.llegada(100), 1);
  for (let t = 0; t < 100; t += 5) assert.ok(E.avance(t + 5) >= E.avance(t) && E.llegada(t + 5) >= E.llegada(t));
  for (let t = 0; t <= 100; t += 5) if (E.llegada(t) > 0) assert.equal(E.avance(t), 1, `en t = ${t} llega algo con el cono abierto`);
});

test('al cerrar, la costura queda adelante a la izquierda y el rótulo de s, de frente', () => {
  for (const g of [60, 180, 300]) {
    const d = E.escena({ g, r: 24, t: 100 }).datos, x = d.lado[8], s = d.medio.s;
    assert.ok(x[0] < 0 && x[2] > 0, `${g}°: la costura en ${x}`);
    assert.ok(s[2] > Math.abs(s[0]), `${g}°: el rótulo de s en ${s}`);
  }
});

test('la escena: objeto de punta arriba apoyado en la boca; de punta abajo, la punta en su soporte', () => {
  const gorro = E.escena({ g: 120, r: 30, t: 100 }).datos, k = E.ESCALA;
  cerca(gorro.boca.y, 0, 1e-9); cerca(gorro.puntaEn[1], Math.sqrt(800) * k); cerca(gorro.regla.y1 - gorro.regla.y0, Math.sqrt(800) * k);
  const emb = E.escena({ g: 240, r: 18, t: 100 }).datos, c = E.cono({ g: 240, r: 18 });
  cerca(emb.puntaEn[1], 1.1 * c.h * k); cerca(emb.boca.y, 2.1 * c.h * k);
  assert.equal(emb.pos.length, (E.NU + 1) * (E.NW + 1) * 3);
  assert.equal(emb.rot.s, 's = 24π cm'); assert.equal(emb.rot.boca, 'radio de la boca = 12 cm');
  assert.equal(gorro.rot.alto, 'altura ≈ 28,3 cm'); assert.equal(gorro.rot.A, 'A = 300π cm²');
  for (const g of GRADOS) for (const t of [0, 40, 100]) assert.doesNotMatch(JSON.stringify(E.escena({ g, r: 24, t }).datos), /NaN|null|Infinity/);
});
