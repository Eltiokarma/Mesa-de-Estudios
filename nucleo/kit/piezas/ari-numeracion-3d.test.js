// Pruebas de la pieza ari-numeracion-3d: el respaldo plano muestra todas las unidades que da nucleo/numeracion3d.js,
// agrupar no rearma la escena, el presupuesto se cumple y ningún objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-numeracion-3d.js');
const M = require('../../numeracion3d.js');
const S = [0, 0.15, 0.3, 0.5, 0.65, 0.8, 1], NS = [1, 12, 60, 157, 239, 240];
const cada = f => { for (const caso of M.CASOS) for (const N of NS) for (const s of S) f(M.escena({ caso, N, s }).datos, `${caso} ${N} ${s}`); };

test('el respaldo es un SVG sano, puro, con las N unidades y todos los rótulos', () => cada((d, t) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), t);
  assert.equal(s, P.dibujar(d));
  assert.equal(s.split('class="kit-unidad"').length - 1, d.N, t);
  for (const r of d.rotulos) assert.ok(s.includes(`>${r.texto}<`), `${t}: ${r.texto}`);
}));

test('el alt dice la cuenta', () => {
  const alt = (caso, N, s) => P.alt(M.escena({ caso, N, s }).datos);
  assert.match(alt('huevos', 157, 1), /1 × 144 \+ 1 × 12 \+ 1; se escribe 111 en base 12/);
  assert.match(alt('reloj', 157, 1), /2 min y 37 s/);
  assert.match(alt('almacen', 157, 0), /157 cajas.*sin agrupar/);
});

test('agrupar y cambiar la cantidad no rearman; caben los contornos, las mallas y los triángulos', () => {
  const formas = {};
  cada((d, t) => {
    formas[d.caso] = formas[d.caso] || P.forma(d); assert.equal(P.forma(d), formas[d.caso], t);
    const seg = P.segmentos(d).length; assert.ok(seg <= P.MAX_SEG, `${t}: ${seg}`);
    assert.ok(P.cartones(d).length <= 20, t);
    assert.ok(P.mallas(d) <= 60, t);
    // Unidades (caja 12, huevo 56 triángulos), contornos y cartones (12), y hasta 2500 del lugar.
    assert.ok(d.N * (d.caso === 'huevos' ? 56 : 12) + (seg + P.cartones(d).length) * 12 + 2500 <= 20000, `${t}: ${seg}`);
  });
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ).concat(Object.entries(P.NOCHE))) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});

test('al girar, los rótulos se separan: ninguno pisa a otro y los que no se pisan no se mueven', () => {
  assert.deepEqual(P.acomodar([{ x: 50, y: 50, w: 60, h: 24 }, { x: 200, y: 50, w: 60, h: 24 }]), [0, 0]);
  assert.deepEqual(P.acomodar([{ x: 50, y: 50, w: 60, h: 24 }, { x: 60, y: 55, w: 60, h: 24 }]), [0, 21]);
  for (const caso of ['almacen', 'huevos', 'bombones', 'reloj']) for (const N of [1, 13, 125, 143, 157, 239]) for (let giro = -180; giro < 180; giro += 15) for (const inc of [0, 28, 60, 85]) {
    const c = M.escena({ caso, N, s: 1 }).datos.rotulos.map(r => { const q = P.girar(r.en, giro, inc); return { x: q[0] * 11.6, y: -q[1] * 11.6, w: r.texto.length * 8 + 14, h: 24 }; });
    const y = P.acomodar(c).map((b, i) => c[i].y + b);
    for (let i = 0; i < c.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(c[i].x - c[j].x) >= (c[i].w + c[j].w) / 2 || Math.abs(y[i] - y[j]) >= 24, `${caso} ${N} giro ${giro} inc ${inc}`);
  }
});
