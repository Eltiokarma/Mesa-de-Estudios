// Pruebas de la pieza arit-conteo: función pura, sin colores fijos, textos dentro del lienzo y sin pisarse, y el lugar de
// una escena que todavía no se ve queda reservado.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./arit-conteo.js');
const T = require('../trazo.js');
const L = 'ABCDEFGH'.split('');
const perm = xs => (xs.length ? xs.flatMap((x, i) => perm(xs.filter((_, j) => j !== i)).map(p => [x, ...p])) : [[]]);
const CASOS = {
  menus: [1, 2, 3, 4].flatMap(e => [1, 4].map(s => ({ escena: 'menus', entradas: ['sopa', 'ceviche', 'papa', 'tamal'].slice(0, e), segundos: ['lomo', 'ají', 'trucha', 'cuy'].slice(0, s), filas: 4 }))),
  platos: [{ escena: 'platos', grupos: [{ n: 4, t: 'sopas', c: 'o', tipo: 'hondo' }, { n: 6, t: 'segundos', c: 'i', tipo: 'plano' }] }],
  cuadro: [{ escena: 'cuadro', m: 4, k: 6, filas: 1, t: '24' }],
  caminos: [2, 7].flatMap(m => [2, 4].map(d => ({ escena: 'caminos', lugares: ['A', 'B', 'C'], tramos: [m, 5], directos: d }))),
  casillas: [2, 3, 5, 8].map(k => ({ escena: 'casillas', arriba: 'sin repetir', cs: L.slice(0, k).map((_, i) => ({ t: '10', sub: `${i + 1}.º` })) })),
  podio: [4, 5, 6, 7].flatMap(n => [1, 2, 3, 4].map(r => ({ escena: 'podio', n, r }))),
  ronda: [1, 2, 5].flatMap(q => [3, 4, 5, 8].map(n => ({ escena: 'ronda', mesas: Array(q).fill({ orden: L.slice(0, n), marca: ['A'], rotulo: q < 3 ? 'tu mesa' : '' }) }))),
  letras: [2, 6, 8].map(k => ({ escena: 'letras', fichas: L.slice(0, k).map(t => ({ t, sub: '₂', c: 'h' })) })),
  palabras: [{ escena: 'palabras', columnas: 4, ps: perm(['A₁', 'A₂', 'L₁', 'L₂']).map(p => p.join('')) }, { escena: 'palabras', columnas: 3, ps: ['BA₁NA₂NA₃', 'BA₂NA₁NA₃', 'BA₃NA₁NA₂'] }],
  equipos: [{ escena: 'equipos', columnas: 4, grupos: Array(20).fill(['A', 'B', 'C', 'D']) }],
  fila: [4, 5, 9].map(n => ({ escena: 'fila', personas: Array.from({ length: n }, (_, i) => ({ t: L[i] || '', c: 'o' })), bloque: { a: 1, b: 2, t: 'juntos' } })),
  cuadricula: [{ escena: 'cuadricula', a: 4, b: 3, de: 'A', hasta: 'B', por: [2, 1], pnombre: 'P' }, { escena: 'cuadricula', a: 5, b: 4, de: 'C', hasta: 'M' }],
  circulo: [{ escena: 'circulo', n: 7 }], nota: [{ escena: 'nota', t: 'cada palabra se repite 6 · 2 = 12 veces', c: 'h' }],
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

test('los textos caben en el lienzo y no se pisan', () => {
  for (const d of Object.values(CASOS).flat()) {
    const g = P.geometria(d), c = cajas(P.dibujar(d));
    c.forEach((x, i) => {
      assert.ok(x.a >= -0.5 && x.b <= 320.5 && x.y0 >= -5 && x.y1 + 4 <= g.alto, `${JSON.stringify(d).slice(0, 90)}: «${x.t}» se sale`);
      for (const y of c.slice(i + 1)) assert.ok(x.b <= y.a + 0.6 || y.b <= x.a + 0.6 || x.y1 <= y.y0 || y.y1 <= x.y0, `${JSON.stringify(d).slice(0, 90)}: «${x.t}» pisa «${y.t}»`);
    });
  }
});

test('la escena que falta reserva su lugar: el alto no cambia con el corte', () => {
  const d = { escenas: [{ escena: 'nota', t: 'uno' }, { escena: 'circulo', n: 5, desde: 2 }] }, alto = s => s.match(/viewBox="0 0 320 (\d+)/)[1];
  assert.equal(alto(P.dibujar(d, { corte: 1 })), alto(P.dibujar(d, { corte: 2 })));
  assert.ok(P.dibujar(d, { corte: 1 }).length < P.dibujar(d, { corte: 2 }).length);
});
