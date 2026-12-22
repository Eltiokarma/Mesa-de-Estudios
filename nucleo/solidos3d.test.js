// Pruebas de nucleo/solidos3d.js. Los valores esperados salen de fórmulas de libro o de otro motor (plantillas/simetria),
// no de este módulo: así se verifican aparte.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./solidos3d.js');
const SIM = require('../plantillas/simetria/motor.js');
const { resta, largo, punto, cruz, unit, centro } = S.util;
const casi = (a, b, t = 1e-9) => Math.abs(a - b) < t;

test('conteo de caras, vértices y aristas (libro) y Euler C + V = A + 2', () => {
  const libro = { tetraedro: [4, 4, 6], cubo: [6, 8, 12], octaedro: [8, 6, 12], dodecaedro: [12, 20, 30], icosaedro: [20, 12, 30],
    'prisma-3': [5, 6, 9], 'prisma-5': [7, 10, 15], 'prisma-6': [8, 12, 18], 'piramide-4': [5, 5, 8], 'piramide-5': [6, 6, 10],
    'piramide-3': [4, 4, 6], 'piramide-6': [7, 7, 12], ortoedro: [6, 8, 12], 'prisma-4': [6, 8, 12] };
  for (const [id, [C, V, A]] of Object.entries(libro)) {
    const c = S.conteo(S.poliedro(id));
    assert.deepEqual([c.C, c.V, c.A], [C, V, A], id);
    assert.equal(c.C + c.V, c.A + 2, id);
  }
});

test('los poliedros regulares tienen todas sus aristas iguales y caras del mismo número de lados', () => {
  const lados = { tetraedro: 3, cubo: 4, octaedro: 3, dodecaedro: 5, icosaedro: 3 };
  for (const [id, p] of Object.entries(lados)) {
    const P = S.poliedro(id), L = S.aristas(P).map(([a, b]) => largo(resta(P.vertices[a], P.vertices[b])));
    assert.ok(L.every(x => casi(x, L[0], 1e-9)), id);
    assert.ok(P.caras.every(f => f.length === p), id);
  }
});

test('las caras miran hacia afuera y quedan centradas en el origen', () => {
  for (const id of S.CATALOGO) {
    const P = S.poliedro(id);
    assert.ok(largo(centro(P.vertices)) < 1e-9, id);
    for (const f of P.caras) {
      const n = cruz(resta(P.vertices[f[1]], P.vertices[f[0]]), resta(P.vertices[f[2]], P.vertices[f[0]]));
      assert.ok(punto(n, centro(f.map(q => P.vertices[q]))) > 0, `${id}: cara al revés`);
    }
  }
});

test('planos de simetría: libro y el motor de plantillas/simetria cuentan lo mismo', () => {
  const libro = { cubo: 9, tetraedro: 6, octaedro: 9, ortoedro: 3, 'prisma-4': 5, 'prisma-3': 4, 'prisma-6': 7, 'piramide-4': 4, 'piramide-3': 3, 'piramide-6': 6, 'prisma-5': 6, icosaedro: 15, dodecaedro: 15 };
  for (const [id, n] of Object.entries(libro)) assert.equal(S.planosSimetria(S.poliedro(id)).length, n, id);
  // El otro motor arma sus sólidos con otras medidas y otra posición: cuenta igual.
  assert.equal(SIM.planos(SIM.poliedro('cubo', 2)).numPlanos, 9);
  assert.equal(SIM.planos(SIM.poliedro('prismaRegular', 6, 1, 3)).numPlanos, 7);
  assert.equal(SIM.planos(SIM.poliedro('caja', 1, 2, 3)).numPlanos, 3);
  assert.equal(SIM.planos(SIM.poliedro('piramideCuadrada', 2, 3)).numPlanos, 4);
  assert.equal(SIM.planos(SIM.poliedro('tetraedro', 2)).numPlanos, 6);
});

test('normalDe y reflejar: el plano horizontal cambia el signo de y; un plano oblicuo no es de simetría del cubo', () => {
  assert.deepEqual(S.normalDe(0, 0), [0, 1, 0]);
  assert.deepEqual(S.reflejar([1, 2, 3], [0, 1, 0]).map(x => +x.toFixed(12)), [1, -2, 3]);
  const cubo = S.poliedro('cubo');
  assert.equal(S.esPlanoSimetria(cubo, S.normalDe(45, 90)), true);     // por dos aristas opuestas
  assert.equal(S.esPlanoSimetria(cubo, S.normalDe(30, 0)), false);
  // Reflejar dos veces devuelve el punto; reflejar conserva distancias al centro.
  const p = [0.3, -1.2, 0.7], n = S.normalDe(35, 70), q = S.reflejar(p, n);
  assert.ok(largo(resta(S.reflejar(q, n), p)) < 1e-12);
  assert.ok(casi(largo(q), largo(p), 1e-12));
});

test('desarrollo: armado en t = 1, plano en t = 0, sin estirar aristas ni encimar caras', () => {
  for (const id of ['tetraedro', 'cubo', 'octaedro', 'dodecaedro', 'icosaedro', 'prisma-3', 'prisma-5', 'prisma-6', 'piramide-4', 'piramide-5']) {
    assert.deepEqual(S.conteo(S.apoyar(S.poliedro(id))), S.conteo(S.poliedro(id)));
    const P = S.apoyar(S.poliedro(id)), armado = S.desarrollo(P, 1), plano = S.desarrollo(P, 0);
    armado.caras.forEach((f, k) => f.forEach((p, i) => assert.ok(largo(resta(p, P.vertices[P.caras[k][i]])) < 1e-9, id)));
    const y0 = plano.caras[plano.raiz][0][1];
    for (const f of plano.caras) for (const p of f) assert.ok(Math.abs(p[1] - y0) < 1e-7, `${id}: el desarrollo no queda plano`);
    for (const t of [0, 0.5]) S.desarrollo(P, t).caras.forEach((f, k) => f.forEach((p, i) => {
      const q = f[(i + 1) % f.length], a = P.vertices[P.caras[k][i]], b = P.vertices[P.caras[k][(i + 1) % f.length]];
      assert.ok(casi(largo(resta(p, q)), largo(resta(a, b)), 1e-9), `${id}: arista estirada`);
    }));
    // Sin encimarse: el centro de cada cara plana no cae dentro de ninguna otra (prueba en el plano xz).
    const dentro = (c, f) => {
      let signo = 0;
      for (let i = 0; i < f.length; i++) {
        const a = f[i], b = f[(i + 1) % f.length], s = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
        if (Math.abs(s) < 1e-9) return false;
        if (signo && Math.sign(s) !== signo) return false;
        signo = Math.sign(s);
      }
      return true;
    };
    plano.caras.forEach((f, k) => plano.caras.forEach((g, h) => { if (h !== k) assert.ok(!dentro(centro(f), g), `${id}: caras ${k} y ${h} encimadas`); }));
  }
});

test('revolución: Pappus da los volúmenes de libro', () => {
  const pi = Math.PI;
  assert.ok(casi(S.revolucion('rectangulo', 0, 360).volumen, pi * 1 * 1 * 2));            // cilindro r = 1, h = 2
  assert.ok(casi(S.revolucion('triangulo', 0, 360).volumen, pi * 1 * 1 * 2 / 3));         // cono r = 1, h = 2
  assert.ok(casi(S.revolucion('semicirculo', 0, 360).volumen, 4 / 3 * pi));               // esfera r = 1
  assert.ok(casi(S.revolucion('rectangulo', 1, 360).volumen, pi * (4 - 1) * 2));          // cilindro hueco de radios 1 y 2
  assert.ok(casi(S.revolucion('circulo', 0.4, 360).volumen, 2 * pi * pi * 1 * 0.36));      // toro R = 1, r = 0,6
  assert.ok(casi(S.revolucion('rectangulo', 0, 90).volumen, pi * 2 / 4));                 // un cuarto de cilindro
  assert.equal(S.revolucion('semicirculo', 0, 360).solido, 'esfera');
  assert.equal(S.revolucion('circulo', 0.5, 360).solido, 'toro');
});

test('revolución: el área del perfil coincide con el área de la región (fórmula de la lazada)', () => {
  for (const id of S.REGIONES) for (const d of [0, 0.75, 2]) {
    const g = S.region(id, d), p = g.perfil;
    let A = 0, Mx = 0, My = 0;
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = a[0] * b[1] - b[0] * a[1]; A += c / 2; Mx += (a[0] + b[0]) * c / 6; My += (a[1] + b[1]) * c / 6; }
    const tol = id === 'semicirculo' || id === 'circulo' ? 0.02 : 1e-9;     // los arcos van con 24 a 32 tramos
    assert.ok(Math.abs(Math.abs(A) - g.area) < tol * g.area, `${id} área`);
    assert.ok(Math.abs(Mx / A - g.rc) < tol * g.rc + 1e-9, `${id} centroide`);
    assert.ok(Math.abs(My / A - g.yc) < 0.02, `${id} centroide en y`);
  }
});

test('cubo pintado: contado uno por uno da 8, 12(n − 2), 6(n − 2)² y (n − 2)³', () => {
  for (let n = 2; n <= 6; n++) {
    const c = S.porClase(n);
    assert.deepEqual([c[3], c[2], c[1], c[0]], [8, 12 * (n - 2), 6 * (n - 2) ** 2, (n - 2) ** 3]);
    assert.equal(S.cubitos(n).length, n ** 3);
  }
});

test('varilla: sombra L·cos a, altura L·sen a; el pie H está en el piso', () => {
  const v = S.varilla(37, 5, 40);
  assert.ok(casi(v.sombra, 5 * Math.cos(37 * Math.PI / 180)) && casi(v.altura, 5 * Math.sin(37 * Math.PI / 180)));
  assert.equal(v.H[1], 0);
  assert.ok(casi(largo(resta(v.B, v.A)), 5));
  assert.ok(casi(S.varilla(90, 2, 0).sombra, 0));
});

test('diedro: PH = p · sen φ; con φ obtuso el pie cae fuera de la cara del piso', () => {
  const d = S.diedro(60, 2);
  assert.ok(casi(d.PH, 2 * Math.sin(Math.PI / 3)) && d.dentro);
  assert.ok(casi(largo(d.P), 2));
  assert.equal(S.diedro(120, 2).dentro, false);
  assert.ok(casi(S.diedro(120, 2).PH, d.PH));
  // El ángulo plano: entre la perpendicular a la arista en el piso (z) y la de la otra cara (u).
  assert.ok(casi(Math.acos(punto(unit(d.u), [0, 0, 1])) * 180 / Math.PI, 60, 1e-9));
});

test('proyectar conserva el largo (girar no cambia la figura)', () => {
  const p = [0.4, -1.3, 2.2], q = S.proyectar(p, { giro: 33, inclinacion: -18 });
  assert.ok(casi(largo(q), largo(p), 1e-12));
});

test('tres pirámides llenan la caja: cada una abc/3, aunque tengan formas distintas', () => {
  for (const [a, b, c] of [[2, 2, 2], [3, 1.6, 2], [1, 2, 4]]) {
    const r = S.tresPiramides(a, b, c);
    assert.equal(r.piezas.length, 3);
    for (const p of r.piezas) { assert.ok(casi(p.volumen, a * b * c / 3, 1e-9)); assert.equal(p.caras.length, 5); }
    assert.ok(casi(r.piezas.reduce((s, p) => s + p.volumen, 0), r.caja, 1e-9));
  }
  // El volumen de un poliedro sale igual que el de libro: cubo de arista 2 y tetraedro regular.
  assert.ok(casi(S.volumen(S.poliedro('cubo')), 8, 1e-9));
  const t = S.poliedro('tetraedro'), a = largo(resta(t.vertices[0], t.vertices[1]));
  assert.ok(casi(S.volumen(t), a ** 3 / (6 * Math.SQRT2), 1e-9));
});

// ---------- Cortar esquinas (Mesa 1.0). Conteos hechos a mano: cada corte que no toca a otro quita 1 vértice de grado g
// y pone g vértices, g aristas y 1 cara; con q = 1/2 los cortes vecinos se tocan en la mitad de la arista, que desaparece.
test('cortar esquinas: conteos verificados a mano', () => {
  const casos = [
    ['cubo', 1, 0.3, [7, 10, 15]],         // 6 + 1 caras; 8 − 1 + 3 vértices; 12 + 3 aristas
    ['cubo', 8, 0.3, [14, 24, 36]],        // cubo truncado: 6 octógonos y 8 triángulos
    ['cubo', 8, 0.5, [14, 12, 24]],        // cuboctaedro: un vértice en la mitad de cada arista del cubo
    ['cubo', 2, 0.5, [8, 11, 17]],         // dos esquinas vecinas que se tocan: la arista entre ellas desaparece
    ['tetraedro', 4, 0.3, [8, 12, 18]],    // tetraedro truncado
    ['tetraedro', 4, 0.5, [8, 6, 12]],     // del todo: queda un octaedro
    ['octaedro', 6, 0.3, [14, 24, 36]],    // octaedro truncado: 8 hexágonos y 6 cuadrados
    ['octaedro', 6, 0.5, [14, 12, 24]],    // del todo: también un cuboctaedro
    ['octaedro', 3, 0.3, [11, 15, 24]],    // cada corte de un vértice de grado 4: +1 cara, +3 vértices, +4 aristas
    ['piramide-4', 1, 0.3, [6, 8, 12]],    // sin la punta: tronco de pirámide
    ['prisma-3', 6, 0.3, [11, 18, 27]],
    ['cubo', 0, 0.3, [6, 8, 12]],
  ];
  for (const [id, k, q, [C, V, A]] of casos) {
    const r = S.recortar(id, k, q), c = r.conteo;
    assert.deepEqual([c.C, c.V, c.A], [C, V, A], `${id} k=${k} q=${q}`);
    assert.equal(c.C + c.V, c.A + 2, `${id}: Euler`);
    assert.equal(r.nuevas.filter(Boolean).length, Math.min(k, S.poliedro(id).vertices.length), `${id}: caras nuevas`);
  }
});

test('cortar una esquina del cubo: triángulo equilátero y el volumen que se va (a mano)', () => {
  // Cubo de arista 2; el corte a la fracción q deja un triángulo equilátero de lado 2q·√2 y quita una pirámide de
  // volumen (2q)³ / 6.
  for (const q of [0.1, 0.3, 0.5]) {
    const r = S.recortar('cubo', 1, q), k = r.nuevas.indexOf(true), f = r.caras[k];
    assert.equal(f.length, 3);
    for (let j = 0; j < 3; j++) assert.ok(casi(largo(resta(r.vertices[f[j]], r.vertices[f[(j + 1) % 3]])), 2 * q * Math.SQRT2, 1e-9));
    assert.ok(casi(S.volumen(r), 8 - (2 * q) ** 3 / 6, 1e-9), `q = ${q}`);
  }
});

test('el tetraedro truncado del todo es un octaedro regular de arista la mitad', () => {
  const T = S.poliedro('tetraedro'), a = largo(resta(T.vertices[0], T.vertices[1]));
  const r = S.recortar('tetraedro', 4, 0.5), L = S.aristas(r).map(([i, j]) => largo(resta(r.vertices[i], r.vertices[j])));
  assert.ok(L.every(x => casi(x, a / 2, 1e-9)));
  assert.ok(r.caras.every(f => f.length === 3));
});

// Sólidos de la segunda vuelta (Mesa 1.0, 16 dic). A mano: un vértice de grado g cortado sin tocar a otro da +1 cara,
// +(g − 1) vértices y +g aristas; con q = 1/2, todos cortados, queda un vértice en la mitad de cada arista (V = A del
// sólido), cada uno de grado 4 (A = 2V) y las caras son las de antes más una por vértice.
test('cortar esquinas de los sólidos nuevos: conteos a mano', () => {
  const casos = [
    ['dodecaedro', 20, 0.3, [32, 60, 90]],   // 12 decágonos y 20 triángulos
    ['dodecaedro', 20, 0.5, [32, 30, 60]],   // icosidodecaedro
    ['icosaedro', 12, 0.3, [32, 60, 90]],    // icosaedro truncado: 12 pentágonos y 20 hexágonos (el balón)
    ['icosaedro', 12, 0.5, [32, 30, 60]],    // también el icosidodecaedro
    ['icosaedro', 1, 0.3, [21, 16, 35]],     // grado 5: +1, +4, +5
    ['prisma-5', 10, 0.3, [17, 30, 45]],
    ['prisma-5', 10, 0.5, [17, 15, 30]],
    ['prisma-6', 12, 0.3, [20, 36, 54]],
    ['prisma-6', 12, 0.5, [20, 18, 36]],
    ['piramide-5', 6, 0.3, [12, 20, 30]],    // punta de grado 5 y 5 vértices de grado 3: V = 5 + 5 · 3
    ['piramide-5', 6, 0.5, [12, 10, 20]],
  ];
  for (const [id, k, q, [C, V, A]] of casos) {
    const r = S.recortar(id, k, q), c = r.conteo;
    assert.deepEqual([c.C, c.V, c.A], [C, V, A], `${id} k=${k} q=${q}`);
    assert.equal(r.nuevas.filter(Boolean).length, k, `${id}: caras nuevas`);
  }
});

test('el sólido cortado: caras hacia afuera, cada vértice en 3 caras o más, y el icosaedro truncado con sus hexágonos', () => {
  for (const id of ['cubo', 'tetraedro', 'octaedro', 'dodecaedro', 'icosaedro', 'prisma-3', 'prisma-5', 'prisma-6', 'piramide-4', 'piramide-5'])
    for (const q of [0.2, 0.5]) for (const k of [1, 3, 20]) {
      const r = S.recortar(id, k, q), g = centro(r.vertices);
      for (const f of r.caras) {
        const n = cruz(resta(r.vertices[f[1]], r.vertices[f[0]]), resta(r.vertices[f[2]], r.vertices[f[0]]));
        assert.ok(punto(n, resta(centro(f.map(i => r.vertices[i])), g)) > 0, `${id} ${k} ${q}: cara al revés`);
      }
      r.vertices.forEach((p, i) => assert.ok(r.caras.filter(f => f.includes(i)).length >= 3, `${id} ${k} ${q}: vértice suelto`));
    }
  const b = S.recortar('icosaedro', 12, 0.3), lados = b.caras.map(f => f.length).sort((x, y) => x - y);
  assert.deepEqual([lados.filter(n => n === 5).length, lados.filter(n => n === 6).length], [12, 20]);
});

test('el orden de las esquinas: primero la de adelante y arriba; recortar no corta más de las que hay', () => {
  const P = S.poliedro('cubo'), o = S.ordenEsquinas(P);
  assert.deepEqual(P.vertices[o[0]], [1, 1, 1]);
  assert.equal(new Set(o).size, 8);
  assert.deepEqual(S.recortar('tetraedro', 8, 0.3).conteo, S.recortar('tetraedro', 4, 0.3).conteo);
  assert.equal(S.recortar('piramide-4', 1, 0.3).caras.length, 6);   // la primera es la punta
});

test('familias con base de n lados: las cuentas de libro y Euler, de 3 a 12 lados', () => {
  const libro = { prisma: n => [n + 2, 2 * n, 3 * n], piramide: n => [n + 1, n + 1, 2 * n], bipiramide: n => [2 * n, n + 2, 3 * n] };
  for (const [tipo, f] of Object.entries(libro)) for (let n = 3; n <= 12; n++) {
    const P = S.familia(tipo, n), c = S.conteo(P);
    assert.deepEqual([c.C, c.V, c.A], f(n), `${tipo} ${n}`);
    assert.ok(largo(centro(P.vertices)) < 1e-9, `${tipo} ${n}: centrado`);
  }
  assert.match(S.familia('prisma', 5).nombre, /^prisma de base pentagonal$/);
  assert.match(S.familia('bipiramide', 11).nombre, /^bipirámide con base de 11 lados$/);
  assert.throws(() => S.familia('prisma', 2));
  // Desarrollo del prisma de la familia: plano en t = 0 y armado en t = 1.
  const P = S.apoyar(S.familia('prisma', 5)), d0 = S.desarrollo(P, 0), y0 = d0.caras[d0.raiz][0][1];
  for (const f of d0.caras) for (const p of f) assert.ok(Math.abs(p[1] - y0) < 1e-7);
});

test('polígonos en un vértice: lado 1, ángulo interior en el vértice, hueco 360° − m·α y cierre exacto', () => {
  const interior = n => 180 * (n - 2) / n;
  for (const n of [3, 4, 5, 6]) for (let m = 3; m <= 6; m++) for (const s of [0, 0.4, 1]) {
    const v = S.vertice(n, m, s), dos = (a, b) => largo(resta(a, b));
    assert.equal(v.piezas.length, m);
    assert.ok(casi(v.suma, m * interior(n), 1e-9));
    for (const [k, f] of v.piezas.entries()) {
      assert.equal(f.length, n);
      f.forEach((p, i) => assert.ok(casi(dos(p, f[(i + 1) % n]), 1, 1e-9), `${n},${m}: lado`));
      // Su ángulo en O es el interior, y sus dos lados en O van por los rayos k y k + 1.
      const a = unit(f[1]), b = unit(f[n - 1]);
      assert.ok(casi(Math.acos(punto(a, b)) * 180 / Math.PI, interior(n), 1e-7), `${n},${m}: ángulo en O`);
      assert.ok(dos(f[1], v.rayos[k]) < 1e-9 && dos(f[n - 1], v.rayos[k + 1]) < 1e-9, `${n},${m}: rayos`);
      // Cada pieza es plana.
      const nr = unit(cruz(f[1], f[n - 1]));
      for (const p of f) assert.ok(Math.abs(punto(nr, p)) < 1e-9, `${n},${m}: pieza plana`);
    }
    if (v.cierra) {
      if (s === 0) assert.ok(casi(v.hueco, 360 - m * interior(n), 1e-7), `${n},${m}: hueco plano`);
      if (s === 1) assert.ok(dos(v.rayos[0], v.rayos[m]) < 1e-9, `${n},${m}: el hueco no se cierra`);
      else assert.ok(dos(v.rayos[0], v.rayos[m]) > 1e-3, `${n},${m}: cerrado antes de tiempo`);
    } else {
      assert.ok(m * interior(n) >= 360 - 1e-9 && v.hueco === 0 && v.solido === null);
      for (const f of v.piezas) for (const p of f) assert.ok(Math.abs(p[1]) < 1e-9, `${n},${m}: con 360° o más queda plano`);
    }
  }
  // Solo cinco cierran: los cinco poliedros regulares.
  const cierran = [];
  for (const n of [3, 4, 5, 6]) for (let m = 3; m <= 6; m++) if (S.vertice(n, m, 1).cierra) cierran.push(`${n},${m}:${S.vertice(n, m, 1).solido}`);
  assert.deepEqual(cierran.sort(), ['3,3:tetraedro', '3,4:octaedro', '3,5:icosaedro', '4,3:cubo', '5,3:dodecaedro']);
});

test('el vértice cerrado es un vértice del poliedro regular: sus piezas son las caras que llegan al ápice', () => {
  for (const [n, m] of [[3, 3], [4, 3], [3, 4], [5, 3], [3, 5]]) {
    const v = S.vertice(n, m, 1), P = S.solidoDeVertice(n, m), W = P.vertices;
    assert.equal(P.id, v.solido);
    assert.ok(largo(W[P.apice]) < 1e-9);
    assert.ok(W.every((p, i) => i === P.apice || p[1] < 0), `${P.id}: el resto queda abajo`);
    S.aristas(P).forEach(([a, b]) => assert.ok(casi(largo(resta(W[a], W[b])), 1, 1e-9), `${P.id}: arista 1`));
    const delApice = P.caras.filter(f => f.includes(P.apice)).map(f => f.map(i => W[i]));
    assert.equal(delApice.length, m);
    for (const f of v.piezas) assert.ok(delApice.some(g => f.every(p => g.some(q => largo(resta(p, q)) < 1e-7))), `${P.id}: pieza sin cara`);
  }
  assert.equal(S.solidoDeVertice(6, 3), null);
});

// Rectas y planos en el aula (mesa «Rectas y planos en el aula», geometria-del-espacio). Lo esperado sale de las
// fórmulas de libro (Pitágoras y los triángulos notables) o de una búsqueda por fuerza bruta, no de posicionRectas.
const deg = x => x * 180 / Math.PI;
const minDist = (P, u, Q, v) => {                                   // fuerza bruta: la menor distancia entre dos rectas
  let m = Infinity;
  for (let s = -3; s <= 3; s += 0.01) for (let t = -3; t <= 3; t += 0.01) m = Math.min(m, largo(resta([P[0] + s * u[0], P[1] + s * u[1], P[2] + s * u[2]], [Q[0] + t * v[0], Q[1] + t * v[1], Q[2] + t * v[2]])));
  return m;
};

test('posicionRectas: secantes, paralelas, cruzadas y la misma recta', () => {
  assert.equal(S.posicionRectas([0, 0, 0], [1, 0, 0], [0, 0, 0], [0, 1, 0]).tipo, 'secantes');
  const p = S.posicionRectas([0, 0, 0], [1, 0, 0], [0, 3, 4], [2, 0, 0]);
  assert.equal(p.tipo, 'paralelas'); assert.ok(casi(p.distancia, 5));
  assert.equal(S.posicionRectas([0, 0, 0], [1, 0, 0], [5, 0, 0], [-2, 0, 0]).tipo, 'coinciden');
  const u = [1, 0, -1], v = [1, 0, 0], c = S.posicionRectas([0, 0, 0], u, [0, 2, 0], v);
  assert.equal(c.tipo, 'cruzadas'); assert.ok(casi(c.angulo, 45)); assert.ok(casi(c.distancia, 2));
  // Una cruzada sin ejes a la vista, contra la fuerza bruta.
  const r = S.posicionRectas([1, 2, 0], [1, 1, 2], [0, -1, 3], [2, -1, 1]);
  assert.ok(Math.abs(r.distancia - minDist([1, 2, 0], [1, 1, 2], [0, -1, 3], [2, -1, 1])) < 0.02);
  assert.ok(casi(punto(resta(r.enS, r.enR), [1, 1, 2]), 0) && casi(punto(resta(r.enS, r.enR), [2, -1, 1]), 0));
});

test('aula: las siete situaciones con Pitágoras y los notables', () => {
  for (const [a, b, c] of [[6, 4, 3], [4, 3, 5], [3, 3, 3], [8, 6, 2]]) {
    const s = S.aula('secantes', a, b, c);
    assert.equal(s.tipo, 'secantes');
    assert.deepEqual(s.enR.map(x => +x.toFixed(9)), [a / 2, c / 2, -b / 2]);           // el centro del aula
    // Ángulo entre las diagonales AG y CE con la ley del coseno en el triángulo A-centro-E.
    const D = Math.hypot(a, b, c) / 2, ang = deg(Math.acos((2 * D * D - c * c) / (2 * D * D)));
    assert.ok(casi(s.angulo, Math.min(ang, 180 - ang), 1e-7));
    const p = S.aula('paralelas', a, b, c);
    assert.equal(p.tipo, 'paralelas'); assert.ok(casi(p.distancia, Math.hypot(b, c)));
    const x = S.aula('cruzadas', a, b, c);
    assert.equal(x.tipo, 'cruzadas'); assert.ok(casi(x.distancia, c)); assert.ok(casi(x.angulo, deg(Math.atan(b / a))));
    assert.deepEqual(x.enR, [0, 0, 0]); assert.deepEqual(x.enS, [0, c, 0]);              // la perpendicular común es AE
    const q = S.aula('perpendicular', a, b, c);
    assert.deepEqual(q.angulos, [90, 90, 90]); assert.equal(q.anguloPlano, 90); assert.equal(q.distancia, c);
    const y = S.aula('proyeccion', a, b, c);
    assert.ok(casi(y.sombra, Math.hypot(a, b)) && casi(y.altura, c) && casi(y.largo, Math.hypot(a, b, c)));
    assert.ok(casi(y.angulo, deg(Math.atan(c / Math.hypot(a, b)))));
    const t = S.aula('tres', a, b, c);
    assert.deepEqual(t.pieRecta, [a, 0, 0]); assert.deepEqual(t.rectos, [90, 90, 90]); assert.ok(casi(t.distancia, Math.hypot(a, c)));
    assert.ok(casi(S.aula('diedro', a, b, c).angulo, deg(Math.atan(c / b))));
  }
  // Los casos de examen: 3-4-5 da 45° en la proyección y 90° entre las diagonales; ancho igual a alto, diedro de 45°.
  assert.ok(casi(S.aula('proyeccion', 3, 4, 5).angulo, 45)); assert.ok(casi(S.aula('secantes', 3, 4, 5).angulo, 90));
  assert.ok(casi(S.aula('diedro', 6, 3, 3).angulo, 45)); assert.ok(casi(S.aula('cruzadas', 4, 4, 3).angulo, 45));
  assert.ok(casi(S.aula('diedro', 6, 4, 3).angulo, 36.86989764584402, 1e-9));           // el de 37°
  assert.throws(() => S.aula('otra', 1, 1, 1));
});
