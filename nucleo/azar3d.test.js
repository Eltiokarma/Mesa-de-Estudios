// Pruebas de nucleo/azar3d.js (la mesa de juego de probabilidades): probabilidades calculadas a mano, la serie con
// semilla, la frecuencia que se acerca a P y, sobre todo, que la animación termina con la cara que decidió el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./azar3d.js');
const Azar = require('./azar.js');

test('probabilidades de cada caso, contadas a mano', () => {
  // moneda: {cara, sello} → 1/2 · dado: 1 de 6 · dos monedas: cs y sc de {cc, cs, sc, ss} → 2/4 = 1/2
  // dos dados: (1,6) (2,5) (3,4) (4,3) (5,2) (6,1) de 36 → 1/6
  // urna 3 blancas y 2 negras, dos blancas: con reposición 3·3 de 5·5 = 9/25; sin reposición 3·2 de 5·4 = 6/20 = 3/10
  const esperado = { moneda: [1, 2, 1, 2], dado: [1, 6, 1, 6], monedas: [1, 2, 2, 4], dados: [1, 6, 6, 36], urnaCon: [9, 25, 9, 25], urnaSin: [3, 10, 6, 20] };
  for (const [id, [num, den, fav, tot]] of Object.entries(esperado)) {
    const p = M.probabilidad(id);
    assert.deepEqual([p.num, p.den, p.favorables, p.total], [num, den, fav, tot], id);
    assert.equal(M.espacio(id).length, tot);
  }
  assert.equal(M.probabilidad('urnaCon').texto, '9/25');
  assert.equal(M.ORDEN.length, 6);
});

test('el generador es el mismo de nucleo/azar.js', () => {
  for (const s of ['a', 'mesa-azar|dado|1', 42]) {
    const a = M.crear(s), b = Azar.crear(s);
    for (let k = 0; k < 50; k++) assert.equal(a.sig(), b.sig());
    assert.equal(M.hash('hola'), Azar.hash('hola'));
  }
});

test('la serie es reproducible y el acumulado cuenta los casos a favor', () => {
  const a = M.serie('dados', 3, 200), b = M.serie('dados', 3, 200);
  assert.deepEqual(a.resultados.slice(0, 200), b.resultados.slice(0, 200));
  let fav = 0;
  for (let k = 1; k <= 200; k++) { if (M.cumple('dados', a.resultados[k - 1])) fav++; assert.equal(a.acumulado[k], fav); }
  assert.notDeepEqual(M.serie('dados', 4, 50).resultados.slice(0, 50), a.resultados.slice(0, 50));
});

test('sin reposición nunca sale dos veces la misma bolilla; con reposición sí puede', () => {
  const sin = M.serie('urnaSin', 1, 5000).resultados, con = M.serie('urnaCon', 1, 5000).resultados;
  assert.ok(sin.every(([a, b]) => a !== b && a >= 0 && a < 5 && b >= 0 && b < 5));
  assert.ok(con.some(([a, b]) => a === b));
});

test('con 5000 lanzamientos la frecuencia queda cerca de P en todos los casos y series', () => {
  for (const id of M.ORDEN) for (let s = 1; s <= 9; s++) {
    const f = M.frecuencia({ caso: id, de: 100, n: 50, serie: s });
    assert.equal(f.N, 5000);
    assert.ok(Math.abs(f.f - M.probabilidad(id).valor) < 0.025, `${id} serie ${s}: f = ${f.f}`);
  }
});

test('el tiempo: con n entero el tiro está quieto; en el aire todavía no cuenta', () => {
  assert.deepEqual(M.momento(3), { tanda: 3, fase: 1, cayeron: 3 });
  const m = M.momento(3.3);
  assert.equal(m.tanda, 4); assert.equal(m.cayeron, 3);
  assert.equal(M.momento(3.7).cayeron, 4);
  assert.equal(M.frecuencia({ caso: 'moneda', de: 10, n: 2, serie: 1 }).N, 20);
  assert.equal(M.frecuencia({ caso: 'moneda', de: 1, n: 0, serie: 1 }).f, null);
});

test('al caer, la cara de arriba es la que decidió el motor (dados y monedas)', () => {
  const Q = M.cuaternion;
  for (const id of ['moneda', 'dado', 'monedas', 'dados']) for (const de of [1, 10]) for (let n = 1; n <= 12; n++) {
    const i = n * de, r = M.serie(id, 2, i).resultados[i - 1];
    for (const fase of [M.ATERRIZA + 0.01, 0.8, 1]) {
      const e = M.escena({ caso: id, de, n: fase === 1 ? n : n - 1 + fase, serie: 2 });
      assert.equal(e.tiro, i);
      e.objetos.forEach((o, j) => {
        assert.equal(M.caraArriba(o.tipo, o.quat), r[j], `${id} tiro ${i} fase ${fase}`);
        const normales = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(n => Math.abs(Q.rotar(o.quat, n)[1]));
        assert.ok(Math.max(...normales) > 0.999, 'queda plano sobre la mesa');
        assert.ok(Math.abs(o.pos[1] - (o.tipo === 'dado' ? M.MEDIDAS.dado / 2 : M.MEDIDAS.monedaE / 2)) < 1e-6, 'apoyado en la mesa');
      });
      assert.equal(e.resultado.visible, true);
    }
    // En el aire: el resultado todavía no se muestra y el objeto está sobre la mesa.
    const aire = M.escena({ caso: id, de, n: n - 1 + 0.3, serie: 2 });
    assert.equal(aire.resultado.visible, false);
    assert.ok(aire.objetos.every(o => o.pos[1] > 0.4 && o.enAire));
  }
});

test('la animación es continua: empieza donde quedó el tiro anterior', () => {
  for (const id of ['dado', 'monedas']) for (const de of [1, 100]) {
    const antes = M.escena({ caso: id, de, n: 4, serie: 1 }), empieza = M.escena({ caso: id, de, n: 4.0001, serie: 1 });
    antes.objetos.forEach((o, j) => {
      const p = empieza.objetos[j];
      assert.ok(Math.hypot(o.pos[0] - p.pos[0], o.pos[1] - p.pos[1], o.pos[2] - p.pos[2]) < 0.01);
      assert.ok(o.quat.every((x, k) => Math.abs(x - p.quat[k]) < 1e-6));
    });
  }
});

test('urna: al terminar, las dos bolillas sacadas están en la bandeja con su color', () => {
  for (const id of ['urnaCon', 'urnaSin']) for (let n = 1; n <= 20; n++) {
    const e = M.escena({ caso: id, de: 1, n, serie: 5 }), [a, b] = e.resultado.valores;
    const bandeja = (k, p) => Math.hypot(p[0] - M.MEDIDAS.bandeja[k][0], p[2] - M.MEDIDAS.bandeja[k][1]) < 1e-9;
    assert.ok(bandeja(1, e.bolillas[b].pos), `${id} ${n}: la segunda en su lugar`);
    if (id === 'urnaSin') assert.ok(bandeja(0, e.bolillas[a].pos), 'sin reposición, la primera queda fuera');
    else {
      assert.equal(e.fichas.length, 1, 'con reposición, la primera queda anotada con una ficha');
      assert.equal(e.fichas[0].blanca, a < M.BLANCAS);
      if (a !== b) assert.ok(!bandeja(0, e.bolillas[a].pos), 'con reposición, la primera volvió a la urna');
    }
    assert.equal(e.resultado.cumple, a < 3 && b < 3);
    // Las que no salieron están dentro de la urna.
    for (let k = 0; k < 5; k++) if (k !== a && k !== b) assert.ok(Math.hypot(e.bolillas[k].pos[0] - M.MEDIDAS.urna.x, e.bolillas[k].pos[2] - M.MEDIDAS.urna.z) < M.MEDIDAS.urna.r);
  }
});

test('la curva de f tiene un punto por tanda caída y termina en la f de la lectura', () => {
  const e = M.escena({ caso: 'dados', de: 10, n: 7, serie: 3, nMax: 50 });
  assert.equal(e.curva.length, 7);
  assert.ok(Math.abs(e.curva[6][1] - e.f) < 1e-12);
  assert.ok(Math.abs(e.curva[6][0] - 70 / 500) < 1e-12);
  assert.equal(M.escena({ caso: 'dados', de: 10, n: 0, serie: 3 }).curva.length, 0);
});

test('textos del resultado', () => {
  assert.equal(M.textoResultado('dados', [3, 4]), '3 + 4 = 7');
  assert.equal(M.textoResultado('monedas', ['cara', 'sello']), 'cara y sello');
  assert.equal(M.textoResultado('urnaSin', [0, 4]), 'blanca y negra');
  assert.equal(M.textoResultado('dado', [6]), 'salió 6');
});

test('la cuadrícula del espacio muestral: una casilla por resultado, sin repetir, y las del evento son las favorables', () => {
  for (const id of M.ORDEN) {
    const q = M.cuadricula(id), p = M.probabilidad(id), vistos = new Set();
    assert.equal(q.celdas.length, p.total);
    assert.equal(q.celdas.filter(x => x.cumple).length, p.favorables);
    for (const x of q.celdas) {
      assert.ok(x.f >= 0 && x.f < q.filas && x.c >= 0 && x.c < q.columnas);
      assert.ok(!vistos.has(`${x.f},${x.c}`)); vistos.add(`${x.f},${x.c}`);
    }
  }
  // Sin reposición falta la diagonal; con reposición está completa.
  assert.ok(!M.cuadricula('urnaSin').celdas.some(x => x.f === x.c));
  assert.equal(M.cuadricula('urnaCon').celdas.length, 25);
  // La casilla que se marca es la de lo que salió.
  const e = M.escena({ caso: 'dados', de: 1, n: 5, serie: 1 }), r = e.resultado.valores;
  assert.deepEqual(e.casilla, [r[0] - 1, r[1] - 1]);
  assert.equal(M.escena({ caso: 'dados', de: 1, n: 4.3, serie: 1 }).casilla, null);
});

test('en ningún cuadro el dado o la moneda atraviesan la mesa', () => {
  for (const id of ['moneda', 'dados']) for (let k = 0; k <= 400; k++) {
    const e = M.escena({ caso: id, de: 1, n: 3 + k / 100, serie: 4 });
    for (const o of e.objetos) assert.ok(o.pos[1] >= M.apoyo(o.tipo, o.quat) - 1e-9, `${id} n = ${3 + k / 100}`);
  }
});
