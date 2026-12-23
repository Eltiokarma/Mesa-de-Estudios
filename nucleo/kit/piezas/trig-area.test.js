// Pruebas de la pieza «trig-area»: función pura, dibujo de prueba marcado, sin ids ni colores fijos, cada objeto en su
// lugar (sobre las mismas coordenadas de trig-plano), la lista de objetos y las ayudas de choques y margen.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./trig-area.js');

const tri = [[0, 0], [10, 0], [3, 6]];
const OBJ = {
  laptop: { tipo: 'laptop', A: [0, 0], C: [10, 0], B: [-2, 7] },
  terreno: { tipo: 'terreno', vertices: tri },
  chacra: { tipo: 'chacra', vertices: tri },
  plaza: { tipo: 'plaza', vertices: tri, pileta: { cx: 3.5, cy: 2, r: 1.5 } },
  cometa: { tipo: 'cometa', vertices: [[-4, 0], [0, 3], [6, 0], [0, -3]], varillas: [[[-4, 0], [6, 0]], [[0, 3], [0, -3]]] },
};
const datos = o => ({ ventana: { x: [-6, 12], y: [-6, 9] }, objeto: o, segmentos: [{ de: tri[0], a: tri[1], color: 'i' }], rotulos: [{ x: 5, y: -1, texto: 'a = 10', color: 'i' }] });

test('pura: los mismos datos dan el mismo SVG; sin ids, sin NaN y sin colores fijos', () => {
  for (const [k, o] of Object.entries(OBJ)) {
    const a = P.dibujar(datos(o)), b = P.dibujar(datos(o));
    assert.equal(a, b, k);
    assert.ok(!/\bid="/.test(a), `${k}: trae id`);
    assert.ok(!/NaN|undefined/.test(a), `${k}: NaN o undefined`);
    assert.ok(!/(fill|stroke)="#[0-9a-f]{3,6}"/i.test(a), `${k}: color fijo`);
  }
});

test('el objeto va detrás, marcado como dibujo de prueba, y cada tipo dibuja algo', () => {
  for (const [k, o] of Object.entries(OBJ)) {
    const s = P.dibujar(datos(o)), i = s.indexOf('data-prueba="1"');
    assert.ok(i > 0, `${k}: sin data-prueba`);
    assert.ok(i < s.indexOf('<text'), `${k}: el objeto no va detrás de los rótulos`);
    assert.ok(/kit-objeto">(<[^g]|<g)/.test(s), k);
  }
  const sin = P.dibujar(datos(null));
  assert.ok(!/data-prueba/.test(sin));
  assert.ok(!/data-prueba/.test(P.dibujar(datos({ tipo: 'desconocido' }))));
});

test('las estacas caen en los vértices del problema (misma escala que trig-plano)', () => {
  const d = datos(OBJ.terreno), g = P.geometria(d), s = P.dibujar(d);
  // Cada estaca (cierre, 23 dic: más grande, con punta y cabeza) es un cuerpo de 7 px de ancho cuya punta baja 2 px del vértice.
  const postes = [...s.matchAll(/<path d="M([-\d.]+) ([-\d.]+)h7v11l-3.5 6/g)].map(m => [+m[1] + 3.5, +m[2] + 15]);
  assert.equal(postes.length, tri.length);
  for (const v of tri) assert.ok(postes.some(p => Math.hypot(p[0] - g.X(v[0]), p[1] - g.Y(v[1])) < 0.2), `sin estaca en (${v})`);
});

test('objeto como lista: dos plazas lado a lado dibujan las dos piletas', () => {
  const dos = [OBJ.plaza, { tipo: 'plaza', vertices: [[0, -5], [10, -5], [3, -1]], pileta: { cx: 4, cy: -3.5, r: 1 } }];
  const s1 = P.dibujar(datos(OBJ.plaza)), s2 = P.dibujar(datos(dos));
  const piletas = s => (s.match(/<circle/g) || []).length;
  assert.ok(piletas(s2) > piletas(s1));
});

test('ayudas: choques ve dos rótulos encimados y dentro ve uno fuera del lienzo', () => {
  const d = datos(OBJ.terreno);
  assert.deepEqual(P.choques(P.dibujar(d)), []);
  assert.deepEqual(P.dentro(P.dibujar(d)), []);
  const enc = Object.assign({}, d, { rotulos: [{ x: 5, y: -1, texto: 'a = 10', color: 'i' }, { x: 5.2, y: -1, texto: 'b = 10', color: 'i' }] });
  assert.equal(P.choques(P.dibujar(enc)).length, 1);
  const fuera = Object.assign({}, d, { rotulos: [{ x: -6.5, y: 0, texto: 'muy lejos a la izquierda', color: 'i', ancla: 'end' }] });
  assert.ok(P.dentro(P.dibujar(fuera)).length > 0);
});

test('alt: describe la figura (la de trig-plano)', () => {
  assert.equal(typeof P.alt(datos(OBJ.cometa)), 'string');
});
