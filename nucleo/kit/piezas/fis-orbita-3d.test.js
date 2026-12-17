// Pruebas de la pieza «fis-orbita-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/orbitas3d.js; girar
// no cambia la órbita; la forma no cambia con el tiempo (la animación mueve, no rearma); presupuesto de mallas; los
// colores de los objetos no se confunden con los de las variables.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-orbita-3d.js');
const O = require('../../orbitas3d.js');
const E = require('../../elementos.js');

const CENTRAL = { iss: 'tierra', geo: 'tierra', luna: 'tierra', tierra: 'sol', halley: 'sol' };
const datos = (id, f) => {
  const s = O.escena(id, f), p = s.estado;
  return Object.assign(s, { central: CENTRAL[id], cuerpo: id, rotulos: { F: `F = ${p.F.toExponential(1)} N`, v: `v = ${Kit.formatear(p.v / 1000, 2)} km/s` },
    alt: `Caso ${id}: r = ${Kit.formatear(p.r / 1000, 0)} km.` });
};

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-orbita-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo plano: la órbita, los tramos, el radio turquesa y las flechas de F y v con sus valores', () => {
  for (const id of O.IDS) for (const f of [0, 0.31, 0.5, 0.9]) {
    const d = datos(id, f), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${id} ${f}`);
    assert.equal(s, P.dibujar(datos(id, f)), 'pura');
    assert.equal((s.match(/<polygon points="[^"]*" fill="currentColor"/g) || []).length, 8, 'ocho tramos');
    assert.match(s, /stroke="var\(--c-i/);
    assert.ok(s.includes(d.rotulos.F) && s.includes(d.rotulos.v));
    assert.equal(P.alt(d), d.alt);
  }
});

test('girar no cambia la órbita: la vista solo proyecta (las distancias en 3D se conservan)', () => {
  const p = [1.2, -0.7, 0.4];
  for (const [g, i] of [[0, 0], [35, 80], [-120, 20]]) {
    const q = P.girar(p, g, i);
    assert.ok(Math.abs(Math.hypot(...q) - Math.hypot(...p)) < 1e-12);
  }
  // Los datos no dependen de la vista: la misma f da los mismos puntos con cualquier vista.
  const a = datos('luna', 0.4), b = Object.assign(datos('luna', 0.4), { vista: { giro: 90, inclinacion: 60 } });
  assert.deepEqual(a.posicion, b.posicion);
});

test('la forma depende solo del caso (la animación mueve sin rearmar) y el presupuesto de mallas se cumple', () => {
  for (const id of O.IDS) {
    const f0 = P.forma(datos(id, 0));
    for (const f of [0.1, 0.5, 0.99]) assert.equal(P.forma(datos(id, f)), f0, id);
    assert.ok(P.mallas(datos(id, 0)) <= 60, id);
  }
  assert.notEqual(P.forma(datos('luna', 0)), P.forma(datos('iss', 0)));
});

test('los colores de los objetos se separan de los cinco colores de variable (ΔE00 ≥ 15)', () => {
  for (const [k, c] of Object.entries(P.OBJ)) for (const [n, v] of Object.entries(P.VAR)) assert.ok(E.deltaE00(c, v) >= 15, `${k} con ${n}`);
  // La Tierra tiene océano, tierra firme y hielo; la Luna, dos grises.
  const tonos = new Set();
  for (let la = -80; la <= 80; la += 10) for (let lo = -180; lo < 180; lo += 10) tonos.add(P.colorTierra(la * Math.PI / 180, lo * Math.PI / 180));
  assert.ok(tonos.has(P.OBJ.oceano) && tonos.has(P.OBJ.hielo) && [...tonos].length > 20);
});
