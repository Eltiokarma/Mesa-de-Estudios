// Pruebas de los módulos del aula: que lo horneado se abra, que cada unidad tenga su objeto y que entre en su sitio y en su peso.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const Modulo = require('./aula-modulo.js');
const D = path.join(__dirname, 'aula'), cat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datos', 'catalogo.json'), 'utf8')), plano = JSON.parse(fs.readFileSync(path.join(D, 'plano.json'), 'utf8'));
const ficha = id => JSON.parse(fs.readFileSync(path.join(D, id + '.json'), 'utf8')), malla = id => Modulo.abrir(new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(D, id + '.bin')))), ficha(id));

for (const c of cat.cursos) test(`módulo de ${c.nombre}`, () => {
  const f = ficha(c.id), m = malla(c.id), kb = e => fs.statSync(path.join(D, c.id + e)).size / 1024;
  // Cada unidad del catálogo es un objeto del módulo, en el mismo orden.
  assert.deepEqual(f.temas.map(t => t.id), c.unidades.map(u => u.id.split('.')[1]), 'temas distintos de las unidades: volver a hornear');
  c.unidades.forEach((u, i) => assert.ok(c.ramas[f.temas[i].rama].unidades.includes(u.id), u.id));
  assert.equal(f.camaras.ramas.length, c.ramas.length);
  // Se pueden tocar con el dedo sin confundirlos.
  for (const a of f.temas) { assert.ok(a.radio >= 0.14, a.id); for (const b of f.temas) if (a.i < b.i) assert.ok(Math.hypot(...a.centro.map((v, k) => v - b.centro[k])) > 0.28, `${a.id} y ${b.id} están muy juntos`); }
  // La malla está completa y dentro de la huella.
  let alto = 0; const [px, , pz] = [plano.proyector[0], 0, -plano.proyector[1]];
  for (const i of m.indice) assert.ok(i < f.vertices);
  for (let k = 0; k < f.vertices; k++) {
    const x = m.pos[3 * k], y = m.pos[3 * k + 1], z = m.pos[3 * k + 2]; assert.ok(Math.abs(x) < 2.25 && Math.abs(z) < 1.75 && y > -0.01, `vértice afuera: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`); alto = Math.max(alto, y);
    if (y > 0.93 && y < 2) assert.ok(Math.hypot(x - px, z - pz) > 0.42, `algo tapa el proyector: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`);
    assert.ok(m.marca[2 * k] <= c.unidades.length && m.marca[2 * k + 1] <= f.partes.length);
  }
  assert.ok(alto < 3.05, `mide ${alto.toFixed(2)} m`);
  // Peso: lo que baja un celular.
  assert.ok(f.indices / 3 <= 32000, `${f.indices / 3} triángulos`); assert.ok(kb('.bin') + kb('.webp') <= 350);
  // De lejos se dibuja otra malla, liviana: con los ocho cursos a la vista no se pasa del tope (docs/auditoria-sala.md).
  const l = f.lejos, ml = Modulo.abrir(new Uint8Array(zlib.gunzipSync(fs.readFileSync(path.join(D, c.id + '-lejos.bin')))), l);
  assert.ok(l.indices / 3 <= 8000, `de lejos, ${l.indices / 3} triángulos`); assert.ok(kb('-lejos.bin') + kb('-lejos.webp') <= 135); for (const i of ml.indice) assert.ok(i < l.vertices);
  assert.ok(new Set([...ml.marca].filter((v, k) => k % 2 === 1)).size >= Math.min(2, f.partes.length + 1), 'de lejos faltan las partes que se mueven');
});
for (const id of Object.keys(plano.modulos).filter(c => ficha(c).pendiente)) test(`sitio en preparación de ${plano.modulos[id].nombre}`, () => {
  const f = ficha(id), m = malla(id), peso = ['.bin', '.webp'].reduce((s, e) => s + fs.statSync(path.join(D, id + e)).size / 1024, 0); assert.ok(!f.lejos); assert.ok(f.indices / 3 <= 6000, `${f.indices / 3} triángulos`); assert.ok(peso <= 110, `${peso.toFixed(0)} KB`);
  for (const i of m.indice) assert.ok(i < f.vertices); for (let k = 0; k < f.vertices; k++) { const [x, y, z] = [m.pos[3 * k], m.pos[3 * k + 1], m.pos[3 * k + 2]]; assert.ok(Math.abs(x) < 2.25 && Math.abs(z) < 1.75 && y > -0.01 && y < 3.05, `vértice afuera: ${x.toFixed(2)} ${y.toFixed(2)} ${z.toFixed(2)}`); }
});
test('las diferencias en zigzag se deshacen igual que se hicieron', () => {
  const f = { vertices: 2, indices: 3, min: [0, 0, 0], esc: 1 }, b = [];
  const pone = (v, tres) => { let a = 0; const z = v.map(x => { const d = x - a; a = x; return d >= 0 ? 2 * d : -2 * d - 1; }); b.push(...z.map(q => q & 255), ...z.map(q => q >> 8 & 255)); if (tres) b.push(...z.map(q => q >> 16)); };
  for (const c of [[5, 300], [7, 2], [0, 8191], [4095, 0], [0, 4095], [0, 3], [1, 0]]) pone(c); pone([1, 0, 1], true);
  const m = Modulo.abrir(Uint8Array.from(b), f); assert.deepEqual([...m.pos], [5, 7, 0, 300, 2, 8191]); assert.deepEqual([...m.uv], [1, 0, 0, 1]); assert.deepEqual([...m.marca], [0, 1, 3, 0]); assert.deepEqual([...m.indice], [1, 0, 1]);
});
