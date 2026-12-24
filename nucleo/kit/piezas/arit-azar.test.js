// Pruebas de la pieza arit-azar: función pura, sin colores fijos, textos dentro del lienzo y sin pisarse, el lugar de una
// escena que todavía no se ve queda reservado, y lo dibujado cuenta lo que dicen los datos (36 casillas, una ficha por
// ficha, una tarjeta por persona, 100 cuadernos).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./arit-azar.js');
const T = require('../trazo.js');
const F = (k, c, ic) => Array.from({ length: k }, () => ({ c, ic }));
const CASOS = {
  dados: [{ escena: 'dados', arriba: [3, 5], texto: 'par', celdas: [[5, 6, 'o'], [6, 5, 'o'], [6, 6, 'h']] }, { escena: 'dados', texto: 'suma', tenue: 'resto', celdas: [[1, 1, 'f']] }, { escena: 'dados', arriba: true, texto: 'nada' }],
  bolsas: [{ escena: 'bolsas', bolsas: [{ rotulo: 'Bolsa 1', fichas: [...F(3, 'o', 'estrella'), ...F(2, null, 'luna')] }, { rotulo: 'Bolsa 2', fichas: [...F(5, 'o', 'estrella'), ...F(4, null, 'luna')] }] },
    { escena: 'bolsas', bolsas: [{ fichas: [...F(6, 'o'), ...F(8, null)], fuera: F(2, 'o') }] }, { escena: 'bolsas', bolsas: [{ fichas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => ({ t: String(t) })) }] }],
  tarjetas: [{ escena: 'tarjetas', grupos: { AB: 4, A: 8, B: 5, '': 13 }, ver: ['AB', 'B'], marca: ['AB'], pie: '9 tarjetas quedan' }, { escena: 'tarjetas', columnas: 8, grupos: { AB: 6, A: 12, B: 9, '': 13 } }],
  arbol: [{ escena: 'arbol', ramas: [{ t: 'naranja', p: '4/6', c: 'o', hijos: [{ t: 'naranja', p: '3/5', c: 'i', fin: '12/30' }, { t: 'blanca', p: '2/5', fin: '8/30' }] }, { t: 'blanca', p: '2/6', hijos: [{ t: 'naranja', p: '4/5', c: 'i', fin: '8/30' }, { t: 'blanca', p: '1/5', fin: '2/30' }] }] },
    { escena: 'arbol', ramas: [{ t: 'A', p: '0,75', c: 'o', hijos: [{ t: 'fallado', p: '0,04', c: 'h', fin: '0,03' }, { t: 'bueno', p: '0,96' }] }, { t: 'B', p: '0,25', c: 'i', hijos: [{ t: 'fallado', p: '0,2', c: 'h', fin: '0,05' }, { t: 'bueno', p: '0,8' }] }, { t: 'C', p: '0', fin: 'nada' }] }],
  fabrica: [{ escena: 'fabrica', a: 75, fa: 3, fb: 5 }, { escena: 'fabrica', a: 60, fa: 6, fb: 8, marcas: false }],
  ruleta: [{ escena: 'ruleta', sectores: [{ p: 1 / 2, t: 'S/ 0', q: '1/2', c: 'o' }, { p: 1 / 3, t: 'S/ 2', q: '1/3', c: 'o' }, { p: 1 / 6, t: 'S/ 12', q: '1/6', c: 'o' }] }],
  caras: [{ escena: 'caras', caras: [1, 2, 3, 4, 5, 6], pie: Array(6).fill('1/6') }],
  nota: [{ escena: 'nota', t: 'dos bolsas, dos totales', c: 'f' }],
  resumen: [{ escena: 'resumen', titulo: 'Salón de 40 alumnos', filas: [{ ic: 'A', t: 'ajedrez: 18 en total', c: 'o' }, { ic: 'B', t: 'danza: 15 en total', c: 'i' }, { ic: 'AB', t: 'los dos talleres: 6', c: 'h' }] }],
};
const cajas = s => [...s.matchAll(/<text[^>]*x="([-\d.]+)" y="([-\d.]+)"[^>]*font-size="(\d+)"([^>]*)>([^<]*)</g)].map(m => {
  const w = T.ancho(m[5], +m[3], /font-weight="[67]/.test(m[4]) ? 700 : 400), x = +m[1] - (/middle/.test(m[4]) ? w / 2 : /"end"/.test(m[4]) ? w : 0);
  return { t: m[5], a: x, b: x + w, y0: +m[2] - 0.72 * m[3], y1: +m[2] };
});

test('hay un caso por escena, y todas son puras, con su texto alternativo y marcadas como dibujo de prueba', () => {
  assert.deepEqual(Object.keys(CASOS).sort(), [...P.ESCENAS].sort());
  for (const d of Object.values(CASOS).flat()) {
    const s = P.dibujar(d); assert.equal(s, P.dibujar(d));
    assert.ok(!/NaN|undefined|#[0-9a-f]{3,6}\b/i.test(s), d.escena); assert.match(s, /aria-label="[^"]{5,}/); assert.match(s, /data-prueba/);
  }
});

test('los textos caben en el lienzo y no se pisan (las cifras dentro de las fichas no cuentan)', () => {
  for (const d of Object.values(CASOS).flat()) {
    const g = P.geometria(d), c = cajas(P.dibujar(d)).filter(x => !/^\d+$/.test(x.t) || d.escena !== 'bolsas');
    c.forEach((x, i) => {
      assert.ok(x.a >= -0.5 && x.b <= 320.5 && x.y0 >= -5 && x.y1 + 2 <= g.alto, `${JSON.stringify(d).slice(0, 90)}: «${x.t}» se sale`);
      for (const y of c.slice(i + 1)) assert.ok(x.b <= y.a + 0.6 || y.b <= x.a + 0.6 || x.y1 <= y.y0 || y.y1 <= x.y0, `${JSON.stringify(d).slice(0, 90)}: «${x.t}» pisa «${y.t}»`);
    });
  }
});

test('lo dibujado se cuenta como dicen los datos', () => {
  const s = P.dibujar(CASOS.dados[0]);
  assert.equal([...s.matchAll(/>\d;\d</g)].length, 36, 'dos dados: 36 casillas');
  const b = P.dibujar({ escena: 'bolsas', bolsas: [{ fichas: [...F(6, 'o'), ...F(8, null)], fuera: F(2, 'o') }] });
  assert.equal([...b.matchAll(/<circle [^>]*r="10"/g)].length, 16, 'una ficha por ficha, también las de afuera');
  const t = P.dibujar(CASOS.tarjetas[0]);
  assert.equal([...t.matchAll(/rx="5"/g)].length, 30, 'una tarjeta por persona');
  const f = P.dibujar(CASOS.fabrica[0]);
  assert.equal([...f.matchAll(/width="13" height="13"/g)].length, 100, 'cien cuadernos');
  assert.equal([...f.matchAll(/stroke-width="2.2"/g)].length, 8, 'fallados: 3 + 5');
  assert.ok(!/stroke-width="2.2"/.test(P.dibujar(CASOS.fabrica[1])), 'sin marcas, no se ve ningún fallado');
  // La ruleta: cada ángulo es su probabilidad (un sector de 1/2 llega al punto opuesto, abajo del centro).
  assert.match(P.dibujar(CASOS.ruleta[0]), /A80 80 0 0 1 92 168/);
});

test('las fichas de dos bolsas no se salen de su bolsa ni de la otra', () => {
  for (const d of CASOS.bolsas) {
    const s = P.dibujar(d), xs = [...s.matchAll(/<circle cx="([-\d.]+)" cy="[-\d.]+" r="10"/g)].map(m => +m[1]);
    for (const x of xs) assert.ok(x - 10 >= 4 && x + 10 <= 316);
  }
});

test('la escena que falta reserva su lugar: el alto no cambia con el corte', () => {
  const d = { escenas: [{ escena: 'nota', t: 'uno' }, { escena: 'caras', caras: [1, 2], desde: 2 }] }, alto = s => s.match(/viewBox="0 0 320 (\d+)/)[1];
  assert.equal(alto(P.dibujar(d, { corte: 1 })), alto(P.dibujar(d, { corte: 2 })));
  assert.ok(P.dibujar(d, { corte: 1 }).length < P.dibujar(d, { corte: 2 }).length);
});

test('la luna se ve: sus dos arcos tienen radios distintos (con radios iguales la ficha queda vacía)', () => {
  const s = P.dibujar({ escena: 'bolsas', bolsas: [{ fichas: [{ ic: 'luna' }] }] }), m = s.match(/A([\d.]+) [\d.]+ 0 1 0 [^A]*A([\d.]+) /);
  assert.ok(m && Math.abs(+m[1] - +m[2]) > 1, 'luna sin hueco');
});
