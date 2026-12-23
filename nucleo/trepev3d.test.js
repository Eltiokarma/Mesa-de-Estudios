// Pruebas de nucleo/trepev3d.js (Mesa 1.0, «Arma la molécula»). Los ángulos se comprueban por otro camino: los ideales,
// con su fórmula (acos(−1/3) del tetraedro, 360°/3 del triángulo…); los de AX₃E y AX₂E₂, buscando a mano el mínimo de
// la misma energía con la simetría de la molécula (un barrido de uno o dos ángulos), sin la bajada del motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./trepev3d.js');
const ME = require('../plantillas/enlace/motor.js');

const VALIDOS = [];
for (let n = 2; n <= 6; n++) for (let m = 0; m <= 3; m++) if (T.valido(n, m)) VALIDOS.push([n, m]);
const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} no está a ${tol} de ${b}`);
const deg = Math.PI / 180;

test('las 13 combinaciones con forma: de AX₂ a AX₆, sin AX₃E₃ ni más de 6 regiones', () => {
  assert.equal(VALIDOS.length, 13);
  assert.equal(T.valido(3, 3), false);
  assert.equal(T.valido(4, 3), false);
  assert.equal(T.valido(1, 0), false);
  assert.deepEqual(T.ajustar(6, 3), { n: 6, m: 0, recorte: true });
  assert.deepEqual(T.ajustar(3, 3), { n: 3, m: 2, recorte: true });
  assert.deepEqual(T.ajustar(5, 2), { n: 5, m: 1, recorte: true });
  assert.deepEqual(T.ajustar(2, 3), { n: 2, m: 3, recorte: false });
  // Cada una con el nombre del motor de enlace.
  for (const [n, m] of VALIDOS) assert.equal(T.equilibrio(n, m).forma, ME.vsepr({ n, m }).geometria);
});

test('sin pares libres, la forma final es la ideal (por simetría, cualquier peso da lo mismo)', () => {
  const ang = n => T.equilibrio(n, 0).angulos.map(x => Math.round(x * 100) / 100);
  assert.deepEqual(ang(2), [180]);
  assert.deepEqual(ang(3), [120]);                                       // 360° / 3
  assert.deepEqual(ang(4), [Math.round(Math.acos(-1 / 3) / deg * 100) / 100]);   // 109,47°
  assert.deepEqual(ang(5), [90, 120, 180]);
  assert.deepEqual(ang(6), [90, 180]);
});

// Energía del modelo escrita de nuevo, aparte: w / d⁶ con w = 1, 1,4 y 3.
function energiaAparte(pares, enlaces) {
  const todos = [...pares.map(u => ['p', u]), ...enlaces.map(u => ['e', u])];
  let e = 0;
  for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
    const [ti, a] = todos[i], [tj, b] = todos[j], w = ti === 'p' && tj === 'p' ? 3 : ti === 'p' || tj === 'p' ? 1.4 : 1;
    e += w / Math.pow(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 6);
  }
  return e;
}
const esf = (pol, az) => [Math.sin(pol) * Math.cos(az), Math.cos(pol), Math.sin(pol) * Math.sin(az)];

test('AX₃E: el par libre cierra el ángulo a unos 107° (barrido aparte del mínimo con simetría de pirámide)', () => {
  // El par arriba (+y); los tres enlaces a un ángulo φ de él, repartidos cada 120° alrededor.
  let mejor = null;
  for (let f = 100; f <= 125; f += 0.001) {
    const p = f * deg, e = energiaAparte([[0, 1, 0]], [0, 120, 240].map(a => esf(p, a * deg)));
    if (!mejor || e < mejor.e) mejor = { e, p };
  }
  const a = esf(mejor.p, 0), b = esf(mejor.p, 120 * deg), ang = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / deg;
  const eq = T.equilibrio(3, 1);
  cerca(eq.menor, ang, 0.01, 'ángulo de AX₃E');
  cerca(eq.menor, 107.1, 0.05, 'AX₃E del modelo');
  assert.ok(eq.menor < eq.ideal);                              // menos que 109,47°
});

test('AX₂E₂: los dos pares cierran más, a unos 105° (barrido aparte en dos ángulos, forma de V)', () => {
  // Enlaces en el plano xy, abiertos 2α alrededor de −y; pares en el plano yz, abiertos 2β alrededor de +y.
  const E = (al, be) => energiaAparte([[0, Math.cos(be), Math.sin(be)], [0, Math.cos(be), -Math.sin(be)]],
    [[Math.sin(al), -Math.cos(al), 0], [-Math.sin(al), -Math.cos(al), 0]]);
  let a = 52 * deg, b = 60 * deg;
  for (let paso = 1 * deg; paso > 1e-7; paso /= 2) {            // descenso por coordenadas con paso que se achica
    for (let r = 0; r < 200; r++) {
      const c = [[a + paso, b], [a - paso, b], [a, b + paso], [a, b - paso]].find(([x, y]) => E(x, y) < E(a, b));
      if (!c) break;
      [a, b] = c;
    }
  }
  const eq = T.equilibrio(2, 2);
  cerca(eq.menor, 2 * a / deg, 0.01, 'ángulo de AX₂E₂');
  cerca(eq.menor, 105.0, 0.1, 'AX₂E₂ del modelo');
  assert.ok(eq.menor < T.equilibrio(3, 1).menor);              // dos pares empujan más que uno
  cerca(T.energia([...T.equilibrio(2, 2).dirs], 2), E(a, b), 1e-9, 'misma energía');
});

test('las reglas de TRePEV salen del modelo: dónde van los pares libres con 5 y 6 regiones', () => {
  const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / deg;
  // AX₄E₂: los dos pares opuestos (cuadrada plana).
  const q = T.equilibrio(4, 2).dirs;
  cerca(ang(q[0], q[1]), 180, 0.01, 'pares de AX₄E₂');
  // AX₂E₃: los tres pares en el ecuador (120° entre sí) y los dos enlaces en línea.
  const l = T.equilibrio(2, 3).dirs;
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) cerca(ang(l[i], l[j]), 120, 0.01, 'pares de AX₂E₃');
  cerca(ang(l[3], l[4]), 180, 0.01, 'enlaces de AX₂E₃');
  // AX₃E₂ (forma de T): dos enlaces casi en línea y uno a unos 88° de cada uno.
  assert.deepEqual(T.equilibrio(3, 2).angulos.map(Math.round), [88, 176]);
  // AX₄E (balancín): el par al ecuador; los enlaces del eje se doblan un poco (menos de 180°).
  assert.deepEqual(T.equilibrio(4, 1).angulos.map(Math.round), [88, 126, 171]);
  // AX₅E: los cuatro de la base se inclinan lejos del par (menos de 90° con el del eje).
  assert.ok(T.equilibrio(5, 1).menor < 90);
});

test('la forma final es la de menor energía: 40 arranques al azar (fijos) no encuentran otra más baja', () => {
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  for (const [n, m] of VALIDOS) {
    const eq = T.equilibrio(n, m);
    for (let k = 0; k < 40; k++) {
      const c = T.relajar(Array.from({ length: n + m }, () => [r(), r(), r()]), m).cuadros;
      assert.ok(T.energia(c[c.length - 1], m) >= eq.energia - 1e-9, `AX${n}E${m}: un arranque al azar bajó más`);
    }
  }
});

test('el camino: 101 cuadros, la energía no sube y termina en la forma final, desde cualquier arranque', () => {
  const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / deg;
  for (const [n, m] of VALIDOS) {
    const eq = T.equilibrio(n, m);
    for (const [desde, cual] of [['papel', 0], ['juntas', 0], ['par', 0], ['par', 2], ['atomo', 0], ['atomo', 1], ['atomo', 5]]) {
      const c = T.camino(n, m, desde, cual), d = `AX${n}E${m} ${desde} ${cual}`;
      assert.equal(c.cuadros.length, 101, d);
      const E = c.cuadros.map(x => T.energia(x, m));
      for (let i = 1; i < E.length; i++) assert.ok(E[i] <= E[i - 1] * (1 + 1e-6) + 1e-12, `${d}: la energía subió en el cuadro ${i}`);
      cerca(E[100], eq.energia, 1e-7, `${d}: energía final`);
      assert.deepEqual(T.angulosEnlace(c.cuadros[100], m).map(x => Math.round(x * 10)), eq.angulos.map(x => Math.round(x * 10)), `${d}: ángulos finales`);
      // Cada región termina en un lugar de la forma final de su tipo (pueden quedar dos intercambiadas).
      if (desde !== 'papel') c.cuadros[100].forEach((u, q) => assert.ok(Math.min(...eq.dirs.filter((_, w) => (w < m) === (q < m)).map(e => ang(u, e))) < 0.05, `${d}: región ${q}`));
      assert.ok(T.estado({ n, m, desde, cual, t: 100 }).quieto, d);
      // Al empezar no está quieta (salvo AX₂ en el papel: la línea ya es su forma).
      if (!(desde === 'papel' && n === 2 && m === 0)) assert.equal(T.estado({ n, m, desde, cual, t: 0 }).quieto, false, `${d}: al empezar no está quieta`);
    }
  }
});

test('los arranques: «juntas» cabe en un casquete; «corrida» acerca una región a su vecina (al 40 % del ángulo)', () => {
  const ang = (u, v) => Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) / deg;
  const j = T.camino(6, 0, 'juntas', 0).cuadros[0];
  for (const u of j) for (const v of j) assert.ok(ang(u, v) < 50);
  // AX₄: la región corrida queda a 0,4 · 109,47° de su vecina más cercana.
  const c = T.camino(4, 0, 'atomo', 1), k = c.empujada, x = c.cuadros[0];
  assert.equal(k, 1);
  cerca(Math.min(...x.filter((_, i) => i !== k).map(u => ang(x[k], u))), 0.4 * Math.acos(-1 / 3) / deg, 0.3, 'corrida en AX₄');
  // Con pares libres, «par» corre un par (los pares van primero) y sin pares corre un enlace.
  assert.equal(T.camino(3, 1, 'par', 0).empujada, 0);
  assert.equal(T.camino(4, 0, 'par', 0).desde, 'atomo');
  // Lineal: la vecina está enfrente, así que se corre 60° hacia un costado.
  const l = T.camino(2, 0, 'atomo', 0).cuadros[0];
  cerca(ang(l[0], l[1]), 120, 1e-6, 'corrida en AX₂');
});

test('«papel»: empieza con los ángulos del dibujo de Lewis (la cruz de 90° del AX₄) y sale al espacio', () => {
  const c = T.camino(4, 0, 'papel', 0).cuadros, z0 = Math.max(...c[0].map(u => Math.abs(u[2])));
  assert.ok(z0 < 0.07);                                                   // casi en la hoja
  assert.ok(Math.abs(T.estado({ n: 4, m: 0, desde: 'papel', t: 0 }).menor.grados - 90) < 1);
  cerca(T.estado({ n: 4, m: 0, desde: 'papel', t: 100 }).menor.grados, Math.acos(-1 / 3) / deg, 1e-4, 'tetraedro al final');
});

test('estado: interpola entre cuadros, lee el menor ángulo entre enlaces y respeta el recorte', () => {
  const a = T.estado({ n: 3, m: 1, desde: 'juntas', t: 40 }), b = T.estado({ n: 3, m: 1, desde: 'juntas', t: 41 });
  const c = T.estado({ n: 3, m: 1, desde: 'juntas', t: 40.5 });
  assert.equal(c.enlaces.length, 3);
  assert.equal(c.pares.length, 1);
  assert.ok(Math.min(a.menor.grados, b.menor.grados) - 0.5 <= c.menor.grados && c.menor.grados <= Math.max(a.menor.grados, b.menor.grados) + 0.5);
  const fin = T.estado({ n: 3, m: 1, t: 100 });
  cerca(fin.menor.grados, fin.final, 1e-4, 'al final, el ángulo de la forma final');
  assert.equal(fin.regiones, 'tetraédrica');
  assert.equal(fin.menor.empates.length, 3);                               // las tres parejas H–N–H miden lo mismo
  assert.equal(T.estado({ n: 6, m: 0, t: 100 }).menor.empates.length, 12);  // las doce de 90° del octaedro
  assert.equal(fin.forma, 'piramidal trigonal');
  // Al empezar juntas, el ángulo es mucho menor que el final: se ve abrirse.
  assert.ok(T.estado({ n: 4, m: 0, t: 0 }).menor.grados < 40);
  // Del 75 % en adelante ya están quietas: la forma final se alcanza a ver antes de que la animación vuelva a empezar.
  assert.deepEqual(T.camino(2, 2, 'juntas', 0).cuadros[75], T.camino(2, 2, 'juntas', 0).cuadros[100]);
  assert.ok(T.estado({ n: 2, m: 2, t: 75 }).quieto);
  assert.equal(T.estado({ n: 2, m: 2, t: 40 }).quieto, false);
  const r = T.estado({ n: 6, m: 2, t: 100 });
  assert.equal(r.m, 0);
  assert.equal(r.recorte, true);
  assert.equal(r.forma, 'octaédrica');
});
