// Pruebas de nucleo/optica3d.js (Mesa 3.0, «La vela y sus imágenes»). Las cuentas se comprueban por otro camino: la
// ecuación con números de problema conocidos; los rayos, con las leyes de cada rayo principal (el paralelo pasa por el
// foco, el del centro no se desvía, la reflexión copia el ángulo, Snell en el agua) y midiendo que todos se cruzan (o
// parecen salir) en la punta de la imagen; las imágenes de los dos espejos, contra 360°/θ − 1.
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./optica3d.js');

const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} no está a ${tol} de ${b}`);
const resta = (a, b) => a.map((x, k) => x - b[k]);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const largo = a => Math.hypot(...a);
// Distancia de un punto a la recta que pasa por a y b.
const aRecta = (p, a, b) => largo(cruz(resta(b, a), resta(p, a))) / largo(resta(b, a));

test('la ecuación da las imágenes de problemas conocidos', () => {
  const casos = [
    ['concavo', 10, 30, 15, -0.5], ['concavo', 10, 20, 20, -1], ['concavo', 10, 5, -10, 2],
    ['convexo', 10, 10, -5, 0.5], ['convergente', 10, 15, 30, -2], ['convergente', 20, 10, -20, 2],
    ['divergente', 10, 10, -5, 0.5], ['divergente', 15, 30, -10, 1 / 3],
  ];
  for (const [elem, f, o, i, m] of casos) {
    const g = O.imagen(elem, O.fDe(elem, f), o);
    cerca(g.i, i, 1e-9, `${elem} f=${f} o=${o}`); cerca(g.m, m, 1e-9, `${elem} m`);
    assert.equal(g.real, i > 0); assert.equal(g.derecha, m > 0);
  }
  assert.equal(O.imagen('convergente', 10, 10).enFoco, true);
  assert.equal(O.imagen('plano', null, 12).i, -12);
  cerca(O.imagen('agua', null, 40).i, -40 * 3 / 4, 1e-9, 'pecera');
  assert.equal(O.texto(O.imagen('convergente', 10, 15)), 'real, invertida y más grande');
  assert.equal(O.texto(O.imagen('convexo', -10, 20)), 'virtual, derecha y más pequeña');
  assert.equal(O.texto(O.imagen('concavo', 10, 20)), 'real, invertida y del mismo tamaño');
});

test('lentes y espejos curvos: todos los rayos pasan (o parecen salir) por la punta de la imagen', () => {
  for (const elem of O.CURVOS) for (const f of [5, 10, 15, 20]) for (let o = 5; o <= 40; o++) {
    const e = O.escena({ caso: Object.keys(O.CASOS).find(k => O.CASOS[k].elem === elem), o, f });
    if (e.img.enFoco) {
      // En el foco: los rayos salen paralelos entre sí.
      const d = e.rayos.map(r => { const v = resta(r.luz[2], r.luz[1]); return v.map(x => x / largo(v)); });
      for (const v of d) cerca(largo(resta(v, d[0])), 0, 1e-4, `${elem} en el foco`);
      continue;
    }
    const tip = [e.imagenEn[0], e.altoImg, 0];
    assert.ok(e.rayos.length >= 6, `${elem} f=${f} o=${o}: pocos rayos`);
    assert.ok(e.rayos.some(r => r.tipo === 'cono' && Math.abs(r.luz[1][2]) > 1), 'hay rayos fuera del plano');
    for (const r of e.rayos) {
      cerca(aRecta(tip, r.luz[1], r.luz[2]), 0, 5e-3, `${elem} f=${f} o=${o} ${r.tipo}`);
      cerca(largo(resta(r.luz[0], e.punta)), 0, 1e-9, 'sale de la llama');
      if (e.img.real) assert.equal(r.virtual, null);
      else { assert.ok(r.virtual); cerca(largo(resta(r.virtual[1], tip)), 0, 1e-3, 'la prolongación llega a la imagen'); }
    }
  }
});

test('lente: el rayo paralelo pasa por el foco y el del centro no se desvía', () => {
  for (const [elem, f, o] of [['convergente', 10, 25], ['convergente', 10, 6], ['divergente', 10, 20]]) {
    const e = O.escena({ caso: elem === 'divergente' ? 'divergente' : 'proyector', o, f }), fv = O.fDe(elem, f);
    const par = e.rayos.find(r => r.tipo === 'paralelo'), cen = e.rayos.find(r => r.tipo === 'centro');
    // Paralelo: sale por (o parece salir de) el foco del otro lado, F = (f, 0, 0).
    cerca(aRecta([fv, 0, 0], par.luz[1], par.luz[2]), 0, 1e-3, `${elem} paralelo`);
    const a = resta(cen.luz[1], cen.luz[0]), b = resta(cen.luz[2], cen.luz[1]);
    cerca(largo(cruz(a, b)) / largo(a) / largo(b), 0, 1e-5, `${elem} centro`);
  }
});

test('espejo curvo: el rayo paralelo rebota por el foco y el del vértice copia el ángulo', () => {
  for (const [caso, f, o] of [['concavo', 10, 25], ['maquillaje', 10, 6], ['retrovisor', 10, 20]]) {
    const e = O.escena({ caso, o, f }), fv = e.f;
    const par = e.rayos.find(r => r.tipo === 'paralelo'), cen = e.rayos.find(r => r.tipo === 'centro');
    // Espejo delgado ideal: la recta del rebote en el plano del vértice hacia la imagen pasa justo por el foco.
    const tip = [e.imagenEn[0], e.altoImg, 0];
    cerca(aRecta([-fv, 0, 0], [0, O.H, 0], tip), 0, 1e-3, `${caso} paralelo ideal`);
    // El dibujo rebota en el casquete (unos mm antes del plano): su rayo pasa a menos de medio centímetro del foco.
    cerca(aRecta([-fv, 0, 0], par.luz[1], par.luz[2]), 0, 0.5, `${caso} paralelo dibujado`);
    const a = resta(cen.luz[1], cen.luz[0]), b = resta(cen.luz[2], cen.luz[1]);
    // En el vértice la normal es el eje: la componente x cambia de signo y la pendiente se conserva.
    cerca(a[1] / a[0], -b[1] / b[0], 1e-3, `${caso} vértice`);
  }
});

test('espejo plano: imagen detrás a la misma distancia y reflexión con el mismo ángulo', () => {
  for (let o = 5; o <= 40; o += 5) {
    const e = O.escena({ caso: 'plano', o });
    assert.deepEqual(e.imagenEn, [o, 0, 0]);
    for (const r of e.rayos) {
      const [P, Q, F] = r.luz, a = resta(Q, P), b = resta(F, Q);
      cerca(Q[0], 0, 1e-3, 'toca el espejo');
      cerca(a[1] / a[0], -b[1] / b[0], 1e-3, 'ángulo y'); cerca(a[2] / a[0], -b[2] / b[0], 1e-3, 'ángulo z');
      cerca(aRecta([o, O.H, 0], Q, F), 0, 1e-3, 'parece salir de la imagen');
    }
    assert.ok(e.rayos.filter(r => r.tipo === 'ojo').every(r => largo(resta(r.luz[2], e.ojo)) < 1), 'llegan al ojo');
  }
});

test('dos espejos: 360°/θ − 1 imágenes, a la misma distancia de la bisagra', () => {
  for (const th of [120, 90, 72, 60, 45, 40, 36, 30]) {
    const k = O.dosEspejos(th, 12);
    assert.equal(k.n, 360 / th - 1, `θ = ${th}`);
    for (const im of k.imagenes) cerca(Math.hypot(im.x, im.z), 12, 1e-9, 'radio');
    assert.equal(new Set(k.imagenes.map(x => Math.round(x.ang * 1000))).size, k.n);
    assert.equal(k.imagenes.filter(x => x.orden === 1).length, 2, 'dos imágenes de una reflexión');
    assert.equal(k.sectores.length, 360 / th);
  }
  const e = O.escena({ caso: 'dos', o: 12, th: 90 });
  assert.equal(e.n, 3); assert.equal(e.img.m, 1);
});

test('pecera: Snell al salir del agua y la moneda se ve más arriba, a 3/4 de su hondura (n = 4/3)', () => {
  for (const o of [10, 20, 32, 40]) {
    const e = O.escena({ caso: 'pecera', o });
    cerca(e.imagenEn[1], -o * 3 / 4, 1e-9, 'profundidad aparente');
    for (const r of e.rayos.filter(x => x.virtual)) {
      const [P, Q, F] = r.luz, a = resta(Q, P), b = resta(F, Q);
      const sa = Math.hypot(a[0], a[2]) / largo(a), sb = Math.hypot(b[0], b[2]) / largo(b);
      cerca(4 / 3 * sa, sb, 1e-4, 'Snell');
      // La prolongación corta la vertical cerca de la profundidad aparente (rayos de 14°: a menos del 3 %).
      cerca(r.virtual[1][1], -o * 3 / 4, 0.03 * o, 'corte');
      assert.ok(r.virtual[1][1] > -o, 'más arriba que la moneda');
    }
  }
});

test('avance: la luz sale de la llama y la imagen se forma antes del final', () => {
  for (const caso of O.ORDEN) {
    const c = O.CASOS[caso], e = O.escena({ caso, o: c.o, f: c.f || 10, th: c.th });
    assert.equal(O.avance(e, 0).formada, false, caso);
    assert.equal(O.avance(e, 100).formada, true, caso);
    assert.equal(O.avance(e, 70).formada, true, caso);
    let antes = -1;
    for (let t = 0; t <= 100; t += 5) { const s = O.avance(e, t).s; assert.ok(s >= antes); antes = s; }
    if (e.imagenes) {
      assert.ok(O.avance(e, 0).visibles.every(x => !x));
      assert.ok(O.avance(e, 100).visibles.every(x => x));
    }
  }
});

test('los nueve casos son distintos y cada uno empieza con una imagen que cabe', () => {
  assert.ok(O.ORDEN.length >= 8);
  const firmas = new Set();
  for (const caso of O.ORDEN) {
    const c = O.CASOS[caso], e = O.escena({ caso, o: c.o, f: c.f || 10, th: c.th });
    assert.equal(e.cabe, true, caso);
    firmas.add(`${e.elem}|${e.texto}`);
  }
  assert.equal(firmas.size, O.ORDEN.length);
});
