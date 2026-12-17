// Pruebas de la pieza «rm-taller-3d»: el respaldo plano (sin WebGL 2, en las miniaturas y en Node) y el alt muestran lo
// que calcula nucleo/espacial3d.js en los cinco casos de la mesa «El taller de los cubos»; girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./rm-taller-3d.js');
const ES = require('../../espacial3d.js');
const U = require('../../../contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.js');

const mesa = U.laboratorio.find(m => m.id === 'taller-de-cubos');
const datos = v => mesa.dibujo(Object.assign({ caso: 'plegar', n: 3, k: 1, t: 0 }, v)).datos;

test('se registra en el kit con su parte viva y es la primera mesa del laboratorio', () => {
  assert.equal(Kit.piezas['rm-taller-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(U.laboratorio[0], mesa);
  assert.ok(U.laboratorio.length <= 5);
});

test('plegar: seis caras con sus letras; cerrado, la elegida (naranja) y su opuesta (turquesa) son las del motor', () => {
  for (let n = 1; n <= 5; n++) for (let k = 1; k <= 3; k++) {
    const d = datos({ n, k, t: 1 }), r = ES.plegar(ES.DESARROLLOS[n - 1].cuadros);
    assert.equal(d.caras.length, 6);
    assert.equal(d.caras[k - 1].tono, 'o');
    assert.equal(d.caras[r.opuesta[k - 1]].tono, 'i');
    assert.deepEqual(d.caras.map(c => c.p), r.pose(1));
    assert.equal(d.marcas.find(m => m.color === 'c-i').texto, ES.LETRAS[r.opuesta[k - 1]]);
  }
  const trampa = datos({ n: 6, t: 1 });
  assert.equal(trampa.caras.filter(c => c.tono === 'h').length, 2);
  assert.match(P.alt(trampa), /No arma un cubo/);
  assert.equal((P.dibujar(datos({ t: 0 })).match(/class="kit-cara"/g) || []).length, 6);   // plano, se ven las seis
});

test('dado: el respaldo muestra los puntos de las caras que miran a la cámara, los del motor', () => {
  for (const k of [1, 2, 3]) {
    const d = datos({ caso: 'dado', n: 4, k, t: 1 }), r = ES.rodar(ES.CAMINOS[k - 1].pasos.slice(0, 4), 4);
    const pl = P.plano(d), caras = pl.pols.filter(g => g.tipo === 'dado');
    assert.equal(caras.length, 3);                                        // arriba y dos costados
    const arriba = P.carasDado(d.dado).find(c => c.normal[2] > 0.5);
    assert.equal(arriba.valor, r.arriba);
    assert.equal(arriba.puntos.length, r.arriba);
    // La huella: una baldosa y un número por casilla, el número de arriba al pasar por ella.
    assert.deepEqual(d.marcas.map(m => Number(m.texto)), [0, 1, 2, 3, 4].map(s => ES.rodar(ES.CAMINOS[k - 1].pasos.slice(0, 4), s).arriba));
  }
  const mitad = datos({ caso: 'dado', n: 4, k: 1, t: 0.45 });
  assert.equal(mitad.baldosas.filter(b => b.ver).length, 3);              // dos vuelcos hechos: tres casillas pisadas
});

test('pintado: caras naranjas = caras pintadas que cuenta el motor; resalta la clase elegida', () => {
  for (const n of [2, 3, 4]) for (const k of [1, 2, 3]) {
    const d = datos({ caso: 'pintado', n, k, t: 1 }), M = ES.pintado(n);
    assert.equal(d.cubitos.length, n ** 3);
    assert.equal(d.cubitos.reduce((s, c) => s + c.caras.filter(x => x === 'o').length, 0), 6 * n * n);
    assert.equal(d.cubitos.filter(c => !c.tenue && c.caras.includes('o')).length, M.porClase[k]);
    assert.equal(d.marcas[0].texto, `${k} ${k === 1 ? 'cara' : 'caras'}: ${M.porClase[k]}`);
  }
});

test('esquina: los cubitos naranjas son los que se ven y los turquesas los ocultos', () => {
  for (const n of [1, 3, 5]) for (const k of [1, 2, 3]) {
    const d = datos({ caso: 'esquina', n, k, t: 0.5 }), E = ES.esquina(n, k);
    assert.equal(d.cubitos.filter(c => c.tono === 'o').length, E.vistos);
    assert.equal(d.cubitos.filter(c => c.tono === 'i').length, E.ocultos);
    assert.match(P.alt(d), new RegExp(`se ven ${E.vistos}`));
  }
});

test('hormiga: los dos tramos del camino miden lo del motor y, abierta la tapa, quedan en línea', () => {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const n of [1, 2, 4]) for (const k of [1, 2, 3]) for (const t of [0, 1]) {
    const d = datos({ caso: 'hormiga', n, k, t }), H = ES.hormiga([n, 1, 2], k), [t1, t2] = d.tramos;
    assert.ok(Math.abs(dist(t1.de, t1.a) + dist(t2.de, t2.a) - H.largo) < 1e-9);
    if (t === 1) assert.ok(Math.abs(dist(t1.de, t2.a) - H.largo) < 1e-9);
    assert.equal(d.marcas[2].texto, `√${H.largo2}`);
  }
  assert.match(P.dibujar(datos({ caso: 'hormiga', n: 2, k: 1, t: 0.5 })), /data-prueba="1"/);   // la hormiga es de prueba
});

test('girar no cambia la figura y el respaldo no tiene NaN', () => {
  for (const caso of ['plegar', 'dado', 'pintado', 'esquina', 'hormiga']) {
    const d = datos({ caso, n: 3, k: 2, t: 0.6 }), a = P.plano(d), b = P.plano(Object.assign({}, d, { vista: { giro: 70, inclinacion: -20 } }));
    assert.equal(a.pols.length > 0, true);
    // Los puntos girados guardan sus distancias: comparo el largo de la primera arista de cada polígono en 3D (poligonos no cambia).
    assert.deepEqual(P.poligonos(d), P.poligonos(Object.assign({}, d, { vista: { giro: 70, inclinacion: -20 } })));
    assert.ok(b.pols.length > 0);
    assert.doesNotMatch(P.dibujar(d), /NaN|undefined/);
    assert.ok(P.alt(d).length > 20);
    assert.equal(P.forma(d), P.forma(datos({ caso, n: 3, k: 2, t: 0.2 })));   // la animación solo mueve: misma forma
  }
});
