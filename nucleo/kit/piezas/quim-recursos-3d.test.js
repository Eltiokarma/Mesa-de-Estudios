// Pruebas de la pieza quim-recursos-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-recursos-3d.js');
const R = require('../../recursos3d.js');
const TS = [0, 0.2, 0.45, 0.5, 0.6, 0.8, 1];

test('el respaldo es un SVG sano, con cada rótulo del motor', () => {
  for (const caso of R.CASOS) for (const w of [1, 8]) for (const r of [50, 100]) for (const t of TS) {
    const d = R.escena({ caso, T: 175, w, r, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${t}`);
    for (const x of d.rotulos) assert.ok(s.includes(x.texto), `${caso}: falta «${x.texto}»`);
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(R.escena({ caso: 'torre', T: 175 }).datos), /175 °C se recogen: gasolina y queroseno/);
  assert.match(P.alt(R.escena({ caso: 'flotacion', w: 2, r: 90 }).datos), /18 kg.*2 kg/);
  assert.match(P.alt(R.escena({ caso: 'refino', w: 2, r: 90, t: 0.5 }).datos), /9 de 18 kg/);
});
test('mientras corre t no se rearma la escena y se cumple el presupuesto', () => {
  for (const caso of R.CASOS) {
    const f0 = P.forma(R.escena({ caso, t: 0 }).datos);
    for (const t of TS) { const d = R.escena({ caso, T: 300, w: 7, r: 60, t }).datos; assert.equal(P.forma(d), f0, `${caso} ${t}`); assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)}`); }
  }
});
test('cada salida dibujada de la torre está a la altura que da el motor, y todo material tiene color', () => {
  const tubos = P.fijo({ caso: 'torre' }).filter(o => o.hacia);
  R.SALIDA.forEach((s, i) => { assert.ok(Math.abs(tubos[i].en[1] - s.y) < 1e-9); assert.ok(Math.abs(tubos[i].hacia[0] - s.dir[0]) < 1e-9); assert.ok(Math.abs(tubos[i].hacia[2] - s.dir[1]) < 1e-9); });
  for (const caso of R.CASOS) { const d = R.escena({ caso }).datos; for (const o of [...P.fijo(d), ...d.bolas, ...d.cajas]) assert.ok(P.OBJ[o.mat], o.mat); }
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1], D = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});
test('separar: tres rótulos en el mismo sitio dejan de pisarse', () => {
  const c = [0, 1, 2].map(() => ({ x: 100, y: 50, w: 60, h: 20 })), y = P.separar(c, 300).sort((a, b) => a - b);
  assert.ok(y[1] - y[0] >= 22 && y[2] - y[1] >= 22);
});
