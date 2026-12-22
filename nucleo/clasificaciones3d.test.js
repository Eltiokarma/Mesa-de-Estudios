// Pruebas del cálculo de «De las tríadas a la tabla» (nucleo/clasificaciones3d.js): las masas y los Z son los de
// nucleo/kit/tabla/datos.js; las tríadas, la hélice, los huecos y la excepción Te–I se comprueban con cálculo aparte.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./clasificaciones3d.js');
const D = require('./kit/tabla/datos.js');
const Arr = require('./kit/tabla/arreglos.js');
const Kit = require('./kit/kit.js');

const datos = s => D.ELEMENTOS.find(e => e.simbolo === s);

test('masas, Z y nombres: los de la tabla viva (CIAAW 2024)', () => {
  assert.equal(C.ELEMENTOS.length, 16);
  for (const e of C.ELEMENTOS) {
    const x = datos(e.s);
    assert.equal(e.masa, x.peso, e.s);
    assert.equal(e.Z, x.Z, e.s);
    assert.equal(e.nombre, x.nombre, e.s);
    const u = Arr.ubicacion(e.Z);
    assert.equal(e.grupo, u.grupo, `${e.s} grupo`);
    assert.equal(e.periodo, u.periodo, `${e.s} periodo`);
  }
  // Las cuatro familias son columnas de la tabla de hoy.
  for (const f of C.ORDEN_FAMILIAS) assert.equal(new Set(C.FAMILIAS[f].s.map(s => C.elemento(s).grupo)).size, 1, f);
});

test('tríadas: el del medio queda cerca del promedio; la mejor es Li–Na–K', () => {
  const t = C.triada('alcalinos');
  assert.ok(Math.abs(t.promedio - (6.94 + 39.098) / 2) < 1e-9);
  assert.ok(Math.abs(t.error - Math.abs(22.99 - 23.019)) < 1e-9);
  for (const f of C.ORDEN_FAMILIAS) {
    const x = C.triada(f), [a, b, c] = C.FAMILIAS[f].s.map(s => datos(s).peso);
    assert.ok(Math.abs(x.promedio - (a + c) / 2) < 1e-9, f);
    assert.ok(x.error / x.promedio < 0.02, `${f}: el medio queda a menos del 2 % del promedio`);
    assert.ok(Math.abs(x.fraccion - 0.5) < 0.02, `${f}: en la regla, casi en el punto medio`);
  }
  assert.equal(C.mejorTriada(), 'alcalinos');
});

test('hélice: 16 por vuelta; los alcalinos casi en vertical, los halógenos se salen', () => {
  assert.equal(C.VUELTA, 16);
  assert.ok(Math.abs(C.vueltaHelice(39.098) - 7.098) < 1e-9);
  // Cálculo aparte del desvío del potasio respecto del litio: 32,158 unidades = 2 vueltas + 0,158.
  assert.ok(Math.abs(C.desvio('alcalinos').grados - 0.158 / 16 * 360) < 1e-6);
  assert.equal(C.desvio('alcalinos').peor, 'K');
  // Yodo respecto del cloro: 91,45 = 5 vueltas + 11,45 → 4,55 del otro lado de la vuelta.
  assert.equal(C.desvio('halogenos').peor, 'I');
  assert.ok(Math.abs(C.desvio('halogenos').grados - 4.55 / 16 * 360) < 1e-6);
  assert.equal(C.mejorVertical(), 'alcalinos');
  assert.equal(C.peorVertical(), 'halogenos');
  assert.ok(C.desvio('halogenos').grados > 90 && C.desvio('alcalinos').grados < 5);
});

test('épocas: Ga y Ge no estaban en 1829 ni en 1862; en Mendeléiev son huecos; hoy, cartas llenas', () => {
  for (const s of ['Ga', 'Ge']) {
    assert.equal(C.conocido(s, 'triadas'), false); assert.equal(C.conocido(s, 'helice'), false);
    assert.equal(C.conocido(s, 'mendeleiev'), false); assert.equal(C.conocido(s, 'actual'), true);
  }
  const m = C.escena({ modo: 'mendeleiev', foco: 'huecos' });
  assert.deepEqual(m.cartas.filter(c => c.fantasma).map(c => c.s), ['Ga', 'Ge']);
  for (const modo of ['triadas', 'helice']) assert.deepEqual(C.escena({ modo }).cartas.filter(c => !c.visible).map(c => c.s), ['Ga', 'Ge']);
  assert.ok(C.escena({ modo: 'actual' }).cartas.every(c => c.visible && !c.fantasma));
  // La predicción queda cerca del valor de hoy (menos de 3 %).
  for (const s of ['Ga', 'Ge']) assert.ok(Math.abs(C.PREDICCIONES[s].masa - datos(s).peso) / datos(s).peso < 0.03, s);
});

test('Te e I: por masa el I va antes; Mendeléiev puso el Te antes (excepción); con Z, en orden', () => {
  assert.ok(datos('Te').peso > datos('I').peso && datos('Te').Z < datos('I').Z);
  // La tabla viva marca la misma inversión en su orden por masa.
  assert.ok(Arr.inversiones().some(([a, b]) => (a === 53 && b === 52) || (a === 52 && b === 53)));
  assert.equal(C.excepcionTeI('mendeleiev'), true);
  assert.equal(C.excepcionTeI('actual'), false);
  assert.equal(C.criterio('actual'), 'Z');
  const m = C.escena({ modo: 'mendeleiev' }), te = m.cartas.find(c => c.s === 'Te'), yo = m.cartas.find(c => c.s === 'I');
  assert.ok(te.x < yo.x && te.z === yo.z, 'en la tabla de Mendeléiev, Te a la izquierda del I, en la misma fila');
  const h = C.escena({ modo: 'helice' }).cartas;
  assert.ok(h.find(c => c.s === 'I').y < h.find(c => c.s === 'Te').y, 'en la hélice, por masa, el I va más abajo');
});

test('posiciones: dentro de la mesa, sin dos cartas en el mismo sitio, y la de hoy por grupo y periodo', () => {
  for (const modo of C.ORDEN_MODOS) {
    const d = C.escena({ modo }), vis = d.cartas.filter(c => c.visible);
    for (const c of vis) {
      if (!c.dePie) { assert.ok(Math.abs(c.x) + 0.45 <= d.mesa.ancho / 2, `${modo} ${c.s} x`); assert.ok(Math.abs(c.z) + 0.5 <= d.mesa.fondo / 2, `${modo} ${c.s} z`); }
      for (const o of vis) if (o !== c) assert.ok(Math.hypot(c.x - o.x, c.y - o.y, c.z - o.z) > 0.6, `${modo}: ${c.s} y ${o.s} se pisan`);
    }
  }
  const a = C.escena({ modo: 'actual' }).cartas;
  const xs = new Map(), zs = new Map();
  for (const c of a) { const e = C.elemento(c.s); xs.set(e.grupo, (xs.get(e.grupo) || new Set()).add(c.x)); zs.set(e.periodo, (zs.get(e.periodo) || new Set()).add(c.z)); }
  for (const [g, s] of xs) assert.equal(s.size, 1, `grupo ${g}: una sola columna`);
  for (const [p, s] of zs) assert.equal(s.size, 1, `periodo ${p}: una sola fila`);
  // El orden de llegada sigue el criterio: en la de hoy, por Z; en la hélice, por masa.
  const por = (modo, k) => C.escena({ modo }).cartas.slice().sort((x, y) => x.orden - y.orden).map(c => c[k]);
  assert.deepEqual(por('actual', 'Z'), C.ELEMENTOS.map(e => e.Z).sort((x, y) => x - y));
  assert.deepEqual(por('helice', 'masa'), C.ELEMENTOS.map(e => e.masa).sort((x, y) => x - y));
});

test('lectura: 12 palabras o menos, con los números del motor', () => {
  for (const modo of C.ORDEN_MODOS) for (const foco of C.ORDEN_FOCOS) {
    const t = C.lecturaTexto(modo, foco);
    assert.ok(Kit.palabras(t) <= 12, `${modo} ${foco}: ${t}`);
    assert.doesNotMatch(t, /NaN|undefined/);
  }
  assert.equal(C.lecturaTexto('triadas', 'alcalinos'), 'Li, Na, K: promedio 23,0; Na pesa 23,0');
  assert.equal(C.lecturaTexto('helice', 'halogenos'), 'Halógenos: I se corre 102° de la vertical');
  assert.equal(C.lecturaTexto('mendeleiev', 'huecos'), 'Predijo 68 y 72; hoy: Ga 69,7 y Ge 72,6');
  assert.equal(C.lecturaTexto('actual', 'te-i'), 'Te (Z = 52) antes que I (Z = 53): sin excepción');
});

test('cada clasificación dice su criterio y su límite; el alt trae sus números', () => {
  for (const modo of C.ORDEN_MODOS) {
    const d = C.escena({ modo, foco: 'halogenos' });
    assert.ok(d.placa && d.limite && d.alt.startsWith(d.placa));
  }
  assert.match(C.escena({ modo: 'triadas' }).alt, /Li, Na y K \(promedio 23,0, real 23,0\)/);
  assert.match(C.escena({ modo: 'helice' }).alt, /halógenos 102°/);
  assert.match(C.escena({ modo: 'mendeleiev' }).alt, /eka-aluminio \(predijo 68\)/);
  assert.throws(() => C.escena({ modo: 'newlands' }));
});
