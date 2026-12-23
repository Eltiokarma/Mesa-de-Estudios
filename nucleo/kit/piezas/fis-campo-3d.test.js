// Pruebas de la pieza «fis-campo-3d» (Mesa 3.0): el respaldo plano dibuja lo que calcula nucleo/campo3d.js con el motor
// de magnetismo; el alt lo dice con sus números; girar no cambia la figura; los tonos del lugar (madera, cartón, metal,
// vidrio) se separan de los colores de las variables B, v y F.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-campo-3d.js');
const C = require('../../campo3d.js');
const E = require('../../elementos.js');

const todos = () => C.CASOS.flatMap(c => [1, -1].map(s => C.escena({ caso: c.valor, I: 6, s, th: 60, t: 100 })));

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-campo-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja cada línea de campo en turquesa, cada cable, cada brújula y cada flecha con su color', () => {
  for (const r of todos()) {
    const d = r.datos, s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.equal((s.match(/class="kit-linea-campo"/g) || []).length, d.lineas.length, d.caso);
    assert.equal((s.match(/class="kit-cable"/g) || []).length, d.cables.length, d.caso);
    assert.equal((s.match(/class="kit-brujula"/g) || []).length, d.brujulas.length, d.caso);
    assert.equal((s.match(/class="kit-flecha"/g) || []).length, d.flechas.length, d.caso);
    for (const l of s.match(/class="kit-linea-campo"[^>]*/g) || []) assert.match(l, /var\(--c-i/);
  }
  const e = C.escena({ caso: 'carga', I: 6, s: 1, th: 90, t: 50 }).datos, s = P.dibujar(e);
  assert.match(s, /fill="var\(--c-o, #a95300\)"[^>]*>v</);
  assert.match(s, /fill="var\(--c-h, #c02a5c\)"[^>]*>F</);
  assert.match(P.dibujar(C.escena({ caso: 'carga', I: 6, s: 1, th: 0, t: 50 }).datos), /^(?![\s\S]*>F<)/);
});

test('con la corriente apagada no se dibuja campo; a medio encender, cada línea va por la mitad', () => {
  const off = C.escena({ caso: 'espira', I: 6, s: 1, t: 0 }).datos;
  assert.equal((P.dibujar(off).match(/kit-linea-campo/g) || []).length, 0);
  const l = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [4, 0, 0]];
  assert.deepEqual(P.tramo(l, 0.5).slice(-1)[0], [2, 0, 0]);
  assert.deepEqual(P.tramo(l, 0.75).slice(-1)[0], [3, 0, 0]);
  assert.equal(P.tramo(l, 1).length, 4);
});

test('el alt cuenta lo que calcula el motor', () => {
  assert.match(P.alt(C.escena({ caso: 'cable', I: 6, s: 1 }).datos), /60 μT/);
  assert.match(P.alt(C.escena({ caso: 'espira', I: 6, s: 1 }).datos), /126 μT/);
  assert.match(P.alt(C.escena({ caso: 'solenoide', I: 6, s: 1 }).datos), /1,9 mT/);
  assert.match(P.alt(C.escena({ caso: 'carga', I: 6, s: 1, th: 90 }).datos), /círculo de 1,26 cm/);
  assert.match(P.alt(C.escena({ caso: 'opuestos', I: 6, s: 1 }).datos), /se repelen.*0,18 mN/);
  assert.match(P.dibujar(C.escena({ caso: 'iman', s: 1 }).datos), /aria-label="[^"]*salen del norte/);
});

test('girar no cambia la figura: las distancias entre puntos se conservan', () => {
  const d = C.escena({ caso: 'solenoide', I: 6, s: 1 }).datos, pts = d.lineas[0].puntos.slice(0, 20).map(p => P.aTres(p));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[0, 0], [40, 20], [-75, 60], [180, -30]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let k = 1; k < pts.length; k++) assert.ok(Math.abs(dist(q[k], q[k - 1]) - dist(pts[k], pts[k - 1])) < 1e-9);
  }
  // Cambiar la vista cambia el dibujo, no los datos ni el alt.
  const otra = Object.assign({}, d, { vista: { giro: 90, inclinacion: 10 } });
  assert.notEqual(P.dibujar(otra), P.dibujar(d));
  assert.equal(P.alt(otra), P.alt(d));
});

test('los tonos del lugar no se confunden con B, v ni F (ΔE00 ≥ 15 en el tema claro y en el oscuro)', () => {
  const fs = require('fs'), src = fs.readFileSync(require.resolve('./fis-campo-3d.js'), 'utf8');
  const bloque = t => { const m = new RegExp(`${t}: \\{([^}]*)\\}`).exec(src.slice(src.indexOf('const LUGAR'))); return [...m[1].matchAll(/#[0-9a-f]{6}/g)].map(x => x[0]); };
  const VARS = { claro: ['#07746e', '#a95300', '#c02a5c'], oscuro: ['#3dcdc3', '#f0a04a', '#f17384'] };
  for (const t of ['claro', 'oscuro']) for (const c of bloque(t)) for (const v of VARS[t]) assert.ok(E.deltaE00(c, v) >= 15, `${t}: ${c} se parece a ${v} (${E.deltaE00(c, v)})`);
});

test('la forma no cambia con el avance (la animación solo mueve lo armado)', () => {
  for (const caso of ['espira', 'carga', 'iman', 'solenoide']) {
    const a = C.escena({ caso, I: 6, s: 1, th: 60, t: 50 }).datos, b = C.escena({ caso, I: 6, s: 1, th: 60, t: 90 }).datos;
    assert.equal(P.forma(a), P.forma(b), caso);
  }
});
