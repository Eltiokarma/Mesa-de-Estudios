'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('./mesa3d.js'), C = require('./mesa3d-controles.js'), L = require('./mesa3d-luz.js');

test('separar: los rótulos que se pisan se reparten y los que no, no se mueven', () => {
  const cs = [{ x: 50, y: 50, w: 60, h: 20 }, { x: 60, y: 55, w: 60, h: 20 }, { x: 200, y: 52, w: 60, h: 20 }];
  const d = M.separar(cs, 200), y = cs.map((c, i) => c.y + d[i]);
  assert.ok(y[1] - y[0] >= 22, `quedan a ${y[1] - y[0]} px`);
  assert.equal(d[2], 0);
});
test('separar: nadie se sale del alto', () => {
  const cs = Array.from({ length: 4 }, () => ({ x: 50, y: 5, w: 60, h: 20 })), d = M.separar(cs, 120);
  cs.forEach((c, i) => { const y = c.y + d[i]; assert.ok(y >= 11 && y <= 109, String(y)); });
});
test('reloj: una pasada dura 12 s, espera al final y vuelve a empezar', () => {
  const c = { id: 't', min: 0, max: 100, paso: 5, inicio: 0, auto: { velocidad: 25 } }, r = M.reloj([c]), v = { t: 0 };
  for (let k = 0; k < 120; k++) r.avanzar(v, 0.05);           // 6 s
  assert.ok(Math.abs(v.t - 50) < 0.5, String(v.t));
  for (let k = 0; k < 121; k++) r.avanzar(v, 0.05);
  assert.equal(v.t, 100);
  for (let k = 0; k < 30; k++) r.avanzar(v, 0.05);
  assert.ok(v.t < 20, String(v.t));
});
test('reloj: con rebota vuelve hacia atrás', () => {
  const r = M.reloj([{ id: 'x', min: 0, max: 1, paso: 0.1, auto: { velocidad: 1, modo: 'rebota' } }]), v = { x: 0 };
  let tope = 0; for (let k = 0; k < 400; k++) { r.avanzar(v, 0.05); tope = Math.max(tope, v.x); }
  assert.equal(tope, 1); assert.ok(v.x < 1);
});
test('lento: baja de escalón solo si la mayoría de los cuadros se atrasa', () => {
  assert.equal(M.lento(Array(60).fill(16)), false);
  assert.equal(M.lento(Array(60).fill(40)), true);
  assert.equal(M.lento(Array(20).fill(40)), false);
  assert.equal(M.lento(Array(50).fill(16).concat(Array(10).fill(90))), false);
});
test('perilla: el arrastre recorre todo el rango y cae en un paso', () => {
  const c = { min: 10, max: 20, paso: 2 };
  assert.equal(C.porArrastre(c, 10, C.RECORRIDO, 0), 20);
  assert.equal(C.porArrastre(c, 10, 0, -C.RECORRIDO), 20);
  assert.equal(C.porArrastre(c, 16, -40, 0), 14);
  assert.equal(C.porArrastre(c, 16, 9999, 0), 20);
  assert.equal(C.limpiar({ min: 0.1, max: 0.4, paso: 0.1 }, 0.29), 0.3);
  assert.equal(C.angulo(0), -135); assert.equal(C.angulo(1), 135); assert.equal(C.parte(c, 15), 0.5);
});
test('tambor: arrastrar una fila pasa una opción y no se sale de la lista', () => {
  const c = { opciones: [1, 2, 3].map(valor => ({ valor })) };
  assert.equal(C.porTambor(c, 0, -C.FILA), 1); assert.equal(C.porTambor(c, 0, C.FILA), 0); assert.equal(C.porTambor(c, 1, -900), 2);
});
test('luz: distingue vidrio, metal y mate; el plato solo crece y la mesa solo baja', () => {
  assert.equal(L.clase({ transparent: true, opacity: 0.2 }), 'vidrio'); assert.equal(L.clase({ shininess: 90 }), 'metal'); assert.equal(L.clase(), 'mate');
  const a = L.asiento(2, -1), b = L.asiento(1, 0, a);
  assert.equal(b.r, a.r); assert.equal(b.y, -1);
});
test('orden: tambores, lo que avanza solo y perillas', () => {
  assert.deepEqual(M.orden([{ id: 'a' }, { id: 't', auto: {} }, { id: 'c', opciones: [] }]).map(c => c.id), ['c', 't', 'a']);
});

test('el enchufe de la sala guarda retos y casos en el formato de app/teoria.js', () => {
  const P = require('./mesa3d-sala.js'), u = { id: 'fisica.x' }; let veces = 0;
  const est = { coleccion: [{ id: 'viejo', unidad: 'fisica.x', mesa: 'a', valores: { m: 1 }, nombre: 'Mi caso' }, { id: 'otro', unidad: 'fisica.x', mesa: 'b', valores: {} }], teoria: { 'fisica.x': { ideas: { i: { hecha: true } }, lab: { logradas: { a: [2] } } } } };
  const g = P.guardado(est, u, 3, () => veces++), x = g.leer('fisica.x/a');
  assert.deepEqual(x, { logrados: [2], casos: [{ id: 'viejo', v: { m: 1 } }] });
  x.logrados.push(0); x.casos.push({ v: { m: 5 } }); g.poner('fisica.x/a', x);
  assert.deepEqual(est.teoria['fisica.x'].lab.logradas.a, [2, 0]); assert.equal(est.teoria['fisica.x'].ideas.i.hecha, true);
  const mios = est.coleccion.filter(c => c.mesa === 'a'); assert.equal(mios.length, 2); assert.equal(mios[0].nombre, 'Mi caso'); assert.deepEqual(mios[1].valores, { m: 5 }); assert.equal(mios[1].version, 3);
  x.casos.shift(); g.poner('fisica.x/a', x); assert.deepEqual(est.coleccion.map(c => c.mesa), ['b', 'a']);
  g.poner('calidad', 1); assert.equal(veces, 2);
  assert.ok(P.sirve({ c: { id: 'quimica' }, u: { teoria: { archivo: 'x' } }, sub: 'teoria/laboratorio' })); assert.ok(!P.sirve({ c: { id: 'algebra' }, u: { teoria: { archivo: 'x' } }, sub: 'teoria/laboratorio' })); assert.ok(!P.sirve({ c: { id: 'fisica' }, u: { teoria: { archivo: 'x' } }, sub: 'teoria' }));
});

test('la figura llega a los valores de los controles sin saltos, y los conteos no pasan por medios', () => {
  const ctr = [{ id: 'lado', min: 10, max: 20, paso: 2, unidad: 'cm' }, { id: 'n', min: 3, max: 9, paso: 1 }, { id: 'op', opciones: [{ valor: 'a' }, { valor: 'b' }] }];
  const vals = { lado: 20, n: 6, op: 'b' }, vis = { lado: 10, n: 3, op: 'a' };
  let antes = 10, k = 0;
  while (M.acercarse(vis, vals, ctr, 1 / 60, 0.06)) { assert.ok(vis.lado > antes && vis.lado < 20); assert.ok(vis.lado - antes < 2.6); antes = vis.lado; assert.equal(vis.n, 6); assert.equal(vis.op, 'b'); assert.ok(++k < 60); }
  assert.deepEqual(vis, vals);
});
test('las 152 mesas 3D aceptan los valores intermedios de una medida continua', () => {
  const fs = require('node:fs'), path = require('node:path'), R = path.join(__dirname, '..', '..'), T = require('../../nucleo/teoria.js');
  const cat = JSON.parse(fs.readFileSync(path.join(R, 'app/datos/catalogo.json'), 'utf8')); let n = 0; const malas = [];
  for (const c of cat.cursos) for (const u of c.unidades) {
    if (!u.teoria) continue;
    const d = require(path.join(R, u.teoria.archivo));
    for (const m of d.laboratorio || []) {
      if (!/-3d$/.test(m.pieza || '')) continue; n++;
      for (const x of (m.controles || []).filter(M.fluye)) for (const f of [0.13, 0.37, 0.61, 0.89]) {
        const v = T.inicio(m); v[x.id] = x.min + (x.max - x.min) * f;
        try { const s = JSON.stringify(m.dibujo(v), (k, y) => { if (typeof y === 'number' && !Number.isFinite(y)) throw new Error('número no finito'); return y; }); if (/NaN|undefined/.test(s)) throw new Error('texto roto'); } catch (e) { malas.push(`${u.id}/${m.id} ${x.id}: ${e.message}`); }
      }
    }
  }
  assert.ok(n >= 150); assert.deepEqual([...new Set(malas)], []);
});
