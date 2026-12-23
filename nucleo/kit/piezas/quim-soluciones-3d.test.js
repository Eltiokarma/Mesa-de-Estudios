// Pruebas de la pieza «quim-soluciones-3d» (mesa «El banco del laboratorio»): lo que dibuja sale de
// nucleo/disoluciones3d.js; el nivel del líquido sale del volumen (la marca del matraz cae justo en 250 mL); cada bolita cae
// dentro de su recipiente; el color se hace más hondo con la molaridad; los objetos no usan colores de variable; girar no
// cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-soluciones-3d.js');
const S3 = require('../../disoluciones3d.js');
const E = require('../../elementos.js');

const datos = (caso, m, t, extra) => Object.assign({ caso, m, t, escena: S3.escena({ caso, m, t }),
  rotulos: [{ donde: 'arriba0', texto: 'C = 0,50 M', color: 'c-o' }, { donde: 'nivel0', texto: 'V = 250 mL', color: 'c-i' }] }, extra || {});

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-soluciones-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('el nivel sale del volumen: sube con los mL y la marca del matraz es su capacidad', () => {
  const recs = [{ tipo: 'matraz', cap: 250 }, { tipo: 'vaso', cap: 600 }, { tipo: 'vaso', cap: 250 }, { tipo: 'vaso', cap: 100 }, { tipo: 'jarra', cap: 1000 }, { tipo: 'probeta', cap: 100 }];
  for (const r of recs) {
    let antes = -1;
    for (let k = 0; k <= 20; k++) { const y = P.nivel(r, r.cap * k / 20); assert.ok(y > antes, `${r.tipo} ${r.cap}`); antes = y; }
    assert.ok(Math.abs(P.nivel(r, r.cap) - P.marcaDe(r)) < 1e-3, `${r.tipo}: lleno, en su raya`);
  }
  // En el matraz, el cuello es angosto: los últimos 25 mL suben mucho más que 25 mL en el bulbo.
  const m = { tipo: 'matraz', cap: 250 };
  assert.ok(P.nivel(m, 250) - P.nivel(m, 225) > 2 * (P.nivel(m, 125) - P.nivel(m, 100)));
  assert.ok(Math.abs(P.nivel(m, 250) - P.MZ.marca) < 1e-3);
});

test('cada bolita cae dentro de su recipiente, también en los vasos que se vierten', () => {
  for (const c of S3.CASOS) for (const t of [0, 1.5, 2.6, 4.4, 6, 10]) {
    const e = S3.escena({ caso: c.id, m: 30, t });
    for (const p of e.particulas) {
      const rec = e.recipientes[p.rec], q = P.postura(rec, e.recipientes), pos = P.ubicar(p, rec, q);
      // De vuelta a coordenadas del recipiente: dentro del radio y bajo el nivel.
      const dx = pos[0] - q.x, dy = pos[1] - q.y, c0 = Math.cos(-q.ang), s0 = Math.sin(-q.ang);
      const x = dx * c0 - dy * s0, y = dx * s0 + dy * c0, z = pos[2] - q.z;
      assert.ok(Math.hypot(x, z) <= P.radioEn(rec, y) + 1e-9, `${c.id} ${t}: radio`);
      assert.ok(y <= Math.max(P.nivel(rec, rec.mL), 0.12) + 1e-9 && y >= 0, `${c.id} ${t}: altura`);
    }
  }
});

test('el sulfato de cobre: más molaridad, azul más hondo', () => {
  const lum = h => { const n = parseInt(h.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255); };
  let antes = Infinity;
  for (const C of [0.02, 0.05, 0.1, 0.25, 0.5, 1]) { const l = lum(P.colorLiquido(C)); assert.ok(l < antes, `C = ${C}`); antes = l; }
  // Al diluir cinco veces, el vaso queda más claro que el matraz del que salió.
  const e = S3.escena({ caso: 'diluir', m: 20, t: 10 });
  assert.ok(lum(P.colorLiquido(e.recipientes[1].tinte)) > lum(P.colorLiquido(e.recipientes[0].tinte)));
});

test('el respaldo plano: SVG sin huecos, con una bolita por partícula y los rótulos de color', () => {
  for (const c of S3.CASOS) for (const t of [0, 3, 10]) {
    const d = datos(c.id, 25, t), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/, `${c.id} ${t}`);
    assert.equal((s.match(/<circle [^>]*class="kit-/g) || []).length, d.escena.particulas.length, c.id);
    assert.match(s, /var\(--c-o/); assert.match(s, /var\(--c-i/);
  }
});

test('girar no cambia la figura; la forma depende del caso y la masa, no del tiempo', () => {
  assert.equal(P.dibujar(datos('mezclar', 20, 2)), P.dibujar(datos('mezclar', 20, 2, { vista: { giro: 120, inclinacion: -40 } })));
  assert.equal(P.forma(datos('matraz', 20, 1)), P.forma(datos('matraz', 20, 9)));
  assert.notEqual(P.forma(datos('matraz', 20, 1)), P.forma(datos('matraz', 30, 1)));
  assert.notEqual(P.forma(datos('matraz', 20, 1)), P.forma(datos('suero', 20, 1)));
});

test('los objetos y las bolitas llevan colores reales, lejos de los colores de las variables', () => {
  const VAR = ['#a95300', '#07746e', '#c02a5c', '#3d6b0c', '#6b3dbd'];
  const colores = Object.entries(P.OBJ).concat([0.05, 0.2, 0.5, 0.8, 1.2].map(C => [`líquido ${C} M`, P.colorLiquido(C)]));
  for (const [k, c] of colores) for (const v of VAR) assert.ok(E.deltaE00(c, v) > 12, `${k} ${c} se parece a ${v}`);
});
