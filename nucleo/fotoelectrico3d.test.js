// Pruebas de nucleo/fotoelectrico3d.js con números calculados a mano: hf (eV) = 6,63e-34 · f · 1e14 / 1,6e-19 =
// 0,414375 · f (f en 10¹⁴ Hz); Kmáx = hf − φ; umbrales f₀ = φ / 0,414375 (sodio 5,55; zinc 10,38; platino 13,51; cesio 5,07).
// Son las constantes de las otras mesas de la unidad: hf sale igual en todas.
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('./fotoelectrico3d.js');
const casi = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const TS = Array.from({ length: 41 }, (_, i) => i * 0.1), FS = Array.from({ length: 23 }, (_, i) => 4 + i / 2);
const vistos = (v, que = 'electrones') => TS.reduce((s, t) => s + F.escena({ ...v, t }).datos[que].filter(e => e.ver).length, 0);

test('tres metales: arrancan sodio desde 6, zinc desde 10,5 y platino desde 14 (× 10¹⁴ Hz), con cualquier brillo', () => {
  for (const f of FS) for (const b of [1, 4]) {
    const r = F.escena({ caso: 'tres', f, b, t: 1 }), espero = [];
    if (f >= 6) espero.push('sodio'); if (f >= 10.5) espero.push('zinc'); if (f >= 14) espero.push('platino');
    assert.deepEqual(r.salen, espero, String(f));
    casi(r.E, f * 0.414375);
  }
  casi(F.escena({ caso: 'tres', f: 15, b: 1, t: 0 }).datos.columnas[2].k, 0.615625);      // 6,215625 − 5,6
});

// Reflector verde, 6 × 10¹⁴ Hz: hf = 6 · 0,414375 = 2,48625 eV; con sodio, Kmáx = 2,48625 − 2,3 = 0,18625 eV (λ = 3e8 ÷ 6e14 = 500 nm).
test('el reflector verde (2,48625 eV) arranca electrones del sodio a todo brillo, con Kmáx = 0,18625 eV; la lamparita, desde 6', () => {
  for (const b of [1, 2, 3, 4]) for (const f of [5.5, 6, 9]) for (const t of TS) {
    const r = F.escena({ caso: 'reflector', f, b, t });
    casi(r.Ereflector, 2.48625); casi(r.kReflector, 0.18625);
    assert.equal(r.salen.length > 0, f >= 6);
    casi(r.k, f >= 6 ? f * 0.414375 - 2.3 : 0);
    if (f < 6) assert.ok(r.datos.electrones.slice(6 * b).every(e => !e.ver));     // bajo el umbral, la lamparita no saca ninguno
  }
  casi(F.luz(F.F_REFLECTOR).lambda, 500);
  // Con la lamparita bajo el umbral, todos los electrones que se ven son del reflector: más brillo, más electrones; Kmáx, la misma.
  assert.ok(vistos({ caso: 'reflector', f: 5, b: 1 }) > 0);
  assert.ok(vistos({ caso: 'reflector', f: 5, b: 4 }) > 3 * vistos({ caso: 'reflector', f: 5, b: 1 }));
  // A la misma frecuencia que el reflector (6), la lamparita da la misma Kmáx; el rótulo redondea 0,18625 a 0,19.
  const r6 = F.escena({ caso: 'reflector', f: 6, b: 4, t: 0 });
  casi(r6.k, r6.kReflector);
  assert.ok(r6.datos.etiquetas.some(e => e.texto === 'verde: hf = 2,49 eV'));
  assert.equal(r6.datos.etiquetas.filter(e => e.texto === 'Kmáx 0,19').length, 2);
  assert.match(F.escena({ caso: 'reflector', f: 8, b: 2, t: 0 }).datos.alt, /2,49 eV.*3,32 eV.*0,19 eV.*1,02 eV/);
});

test('electroscopio: bajo el umbral no se mueve; sobre él, pierde un electrón por fotón y con brillo 4 se cierra', () => {
  casi(F.escena({ caso: 'zinc', f: 10, b: 4, t: 4 }).angulo, 38);
  casi(F.escena({ caso: 'zinc', f: 10.5, b: 4, t: 0 }).angulo, 38);
  casi(F.escena({ caso: 'zinc', f: 10.5, b: 4, t: 4 }).angulo, 0);
  casi(F.escena({ caso: 'zinc', f: 12, b: 2, t: 4 }).angulo, 19);
});

test('la pila de 1,5 V: llega alguno solo si Kmáx > 1,5 eV (hf > 3,8 eV, f > 9,17)', () => {
  for (const f of FS) for (const b of [1, 4]) assert.equal(F.escena({ caso: 'freno', f, b, t: 0 }).llega, f >= 9.5, String(f));
  const r = F.escena({ caso: 'freno', f: 12, b: 2, t: 0 });
  casi(r.V0, 2.6725); casi(r.fraccion, 1.1725 / 2.6725);      // hf = 4,9725 eV
  // Kmáx = 1 eV: el más rápido llega a K/V = 2/3 del camino y vuelve.
  const f1 = 3.3 / 0.414375; let lejos = -9;
  for (let t = 0; t < 4; t += 0.01) for (const e of F.escena({ caso: 'freno', f: f1, b: 1, t }).datos.electrones) if (e.ver) lejos = Math.max(lejos, e.en[0]);
  casi(lejos, -1.26 + 2.6 * 2 / 3, 0.01);
});

test('el sensor: la caja corta la corriente en el medio de la vuelta; bajo 5,07 nunca hay corriente', () => {
  assert.equal(F.escena({ caso: 'sensor', f: 8, b: 2, t: 0.5 }).corriente, true);
  assert.equal(F.escena({ caso: 'sensor', f: 8, b: 2, t: 2 }).corriente, false);
  for (const t of TS) assert.equal(F.escena({ caso: 'sensor', f: 5, b: 4, t }).corriente, false);
  assert.equal(F.escena({ caso: 'sensor', f: 5.5, b: 1, t: 0 }).sirve, true);
  // Ningún fotón se dibuja al otro lado de la caja cuando salió tapado.
  for (const e of F.escena({ caso: 'sensor', f: 8, b: 4, t: 2 }).datos.fotones) if (e.ver) assert.ok(e.en[0] < 0.01);
});

test('más brillo da más fotones y no cambia Kmáx; la vuelta cierra (t = 0 y t = T iguales) salvo el electroscopio', () => {
  for (const caso of F.CASOS) {
    const a = F.escena({ caso, f: 12, b: 1, t: 1 }), b = F.escena({ caso, f: 12, b: 4, t: 1 });
    assert.ok(b.datos.fotones.length > a.datos.fotones.length);
    assert.deepEqual(a.datos.columnas, b.datos.columnas);
    if (caso !== 'zinc') assert.deepEqual(F.escena({ caso, f: 12, b: 2, t: 0 }).datos.fotones.map(x => x.ver), F.escena({ caso, f: 12, b: 2, t: 4 }).datos.fotones.map(x => x.ver));
  }
});
