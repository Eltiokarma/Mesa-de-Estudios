// Pruebas de la pieza ari-escala-3d: respaldo plano sano, presupuesto, rótulos separados y colores que no chocan.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./ari-escala-3d.js');
const E = require('../../escalas3d.js');
const VALS = [[1, 1, 1], [6, 9, 8], [9, 12, 3], [12, 12, 12], [12, 1, 12]];
const todas = f => { for (const caso of E.CASOS) for (const [ancho, alto, fondo] of VALS) f(E.escena({ caso, ancho, alto, fondo }).datos, `${caso} ${ancho} ${alto} ${fondo}`); };

test('el respaldo es un SVG sano con todos sus rótulos', () => todas((d, n) => {
  const s = P.dibujar(d);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), n);
  for (const r of [...d.nombres, ...d.cotas]) assert.ok(s.includes(`>${r.texto}<`), `${n}: ${r.texto}`);
}));
test('presupuesto: 60 mallas y 20 000 triángulos', () => todas((d, n) => {
  // Triángulos por forma con 24 lados: caja 12, prisma 8, pirámide 8, cilindros 96, esfera 24·12·2 = 576;
  // el cilindro repetido lleva 8 lados, 32 triángulos.
  const T = { caja: 12, prisma: 8, piramide: 8, cil: 96, cilz: 96, esf: 576 };
  assert.ok(d.cuerpos.length + d.lineas.length + 6 <= 59, `${n}: ${d.cuerpos.length} cuerpos`);
  const tri = d.cuerpos.reduce((s, c) => s + (c.copias ? c.copias.length * (c.tipo === 'cilz' ? 32 : T[c.tipo]) : T[c.tipo]), 0);
  assert.ok(tri < 19000, `${n}: ${tri}`);
  for (const c of d.cuerpos) assert.ok(P.OBJ[c.mat], `${n}: ${c.id} sin color`);
}));
test('cada medida lleva el color de su objeto', () => todas((d, n) => {
  assert.deepEqual(d.nombres.map(r => r.color), ['c-o', 'c-i'], n);
  // En «barra», el cubo lleva una sola medida (su alto).
  assert.deepEqual(d.cotas.map(r => r.color), ['c-o', 'c-o', 'c-o', 'c-i', ...(d.caso === 'barra' ? [] : ['c-i', 'c-i'])], n);
}));
test('separar deja los rótulos sin pisarse y dentro del lienzo, desde cualquier giro', () => todas((d, n) => {
  for (let giro = 0; giro < 360; giro += 30) for (const inc of [0, 25, 70]) {
    const W = 340, H = 230, rot = [...d.nombres, ...d.cotas.map(c => ({ en: P.ubicar(c, giro).rot, texto: c.texto }))], cs = rot.map(r => { const q = P.girar(r.en.map((v, i) => (v - d.centro[i]) * d.escala), giro, inc); return { x: W / 2 + q[0] * 42, y: H / 2 - q[1] * 42, w: r.texto.length * 8 + 10, h: 20 }; });
    const p = P.separar(cs, W, H);
    p.forEach((a, i) => {
      assert.ok(a.x - a.w / 2 >= 1 && a.x + a.w / 2 <= W - 1 && a.y - a.h / 2 >= 1 && a.y + a.h / 2 <= H - 1, `${n} ${giro} sale`);
      for (let j = 0; j < i; j++) assert.ok(Math.abs(a.x - p[j].x) >= (a.w + p[j].w) / 2 || Math.abs(a.y - p[j].y) >= (a.h + p[j].h) / 2, `${n} giro ${giro} inc ${inc}: ${rot[i].texto} y ${rot[j].texto}`);
    });
  }
}));
test('cada línea mide lo que dice y queda del lado de la cámara', () => todas((d, n) => {
  for (const c of d.cotas) for (let giro = 5; giro < 360; giro += 30) {
    const u = P.ubicar(c, giro), largo = Math.hypot(...u.de.map((v, i) => u.a[i] - v)), z = q => P.girar(q, giro, 0);
    assert.ok(Math.abs(largo - parseFloat(c.texto)) < 1e-9, `${n}: ${c.texto} mide ${largo}`);
    const medio = z(u.de.map((v, i) => (v + u.a[i]) / 2)), centro = z(c.esq.map((v, i) => v + c.tam[i] / 2));
    if (c.eje === 1) assert.ok(medio[0] > centro[0], `${n} giro ${giro}: el alto no va a la derecha`);
    else assert.ok(medio[2] > centro[2] - 1e-9, `${n} giro ${giro}: ${c.texto} queda detrás`);
  }
}));
test('el alt dice las medidas', () => {
  assert.match(P.alt(E.escena({ caso: 'cajas', ancho: 6, alto: 8, fondo: 2 }).datos), /6 × 8 × 2 cm con 8 cajas chicas/);
  assert.match(P.alt(E.escena({ caso: 'iglesia', ancho: 6, alto: 9, fondo: 8 }).datos), /Copia de 6 × 9 × 8 cm junto a una maqueta de iglesia de 12 × 18 × 24 cm/);
  assert.match(P.alt(E.escena({ caso: 'barra', ancho: 8, alto: 4, fondo: 2 }).datos), /64 cm³, y cubo de 4 cm/);
});
