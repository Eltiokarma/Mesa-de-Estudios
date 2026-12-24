// Tope de inclinación de la cámara de las mesas 3D (23 dic 2026, docs/3d.md): al girar, la cámara no baja del plano
// del tablero (antes llegaba a −85° y la pantalla quedaba tapada por la mesa vista desde abajo).
// Se comprueba sobre el código, porque la base necesita WebGL y no se monta en Node: la cuenta del tope se saca de
// vivo3d.js y se ejecuta tal cual.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const leer = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const src = leer('vivo3d.js');
const linea = src.match(/\n\s*const incMin = i => [^\n]*;\n/);
const topeDe = (spec, vista) => new Function('spec', 'vista', `${linea[0]}; return incMin;`)(spec, vista);

const SUELTAS = ['alg-cubo', 'alg-planos', 'ari-cubitos', 'ari-numeracion', 'fis-vectores', 'fis-orbita', 'fis-ondas-em', 'geo-poliedro', 'geo-esquinas',
  'geo-piramides', 'geo-cubitos', 'geo-simetria', 'geo-revolucion', 'quim-atomo', 'quim-orbital', 'quim-molecula', 'quim-red', 'quim-cristal', 'rm-cubitos',
  'rm-arreglo', 'trig-cono'];

test('la base tiene la cuenta del tope', () => { assert.ok(linea, 'no se encontró incMin en nucleo/kit/vivo3d.js'); });
test('por defecto la cámara no baja de 0°', () => {
  const t = topeDe({}, { giro: 30, inclinacion: 20 });
  assert.equal(t(20), 0); assert.equal(t(0), 0); assert.equal(t(85), 0);
});
test('inclinacionMin baja el tope, y nunca más allá de −85', () => {
  assert.equal(topeDe({ inclinacionMin: -85 }, { giro: 0, inclinacion: 20 })(20), -85);
  assert.equal(topeDe({ inclinacionMin: -30 }, { giro: 0, inclinacion: 20 })(20), -30);
  assert.equal(topeDe({ inclinacionMin: -120 }, { giro: 0, inclinacion: 20 })(20), -85);
});
test('una vista de partida desde abajo no se corta, ni la que dejó una animación', () => {
  assert.equal(topeDe({}, { giro: 48, inclinacion: -32 })(-32), -32);     // el ventilador de techo (nucleo/simetria3d.js)
  assert.equal(topeDe({}, { giro: 48, inclinacion: -32 })(10), -32);      // tras subir, puede volver a su vista de partida
  assert.equal(topeDe({}, { giro: 0, inclinacion: 20 })(-12), -12);       // una animación la dejó en −12: no salta a 0
});
test('el teclado, el arrastre y la inercia usan el tope (ya no −85 fijo)', () => {
  assert.match(src, /k === 'ArrowUp'\) inc = Math\.max\(incMin\(inc\), inc - 15\)/);
  assert.match(src, /inc = Math\.max\(incMin\(abajo\.i\), Math\.min\(85, abajo\.i \+ dy \* 0\.6\)\)/);
  assert.match(src, /if \(v\.inc !== undefined\) inc = Math\.max\(incMin\(inc\), v\.inc\);/);
  assert.doesNotMatch(src, /Math\.max\(-85, inc - 15\)|Math\.max\(-85, Math\.min\(85, abajo\.i/);
});
test('las 21 piezas sueltas, sin mesa, declaran inclinacionMin: -85', () => {
  for (const p of SUELTAS) assert.match(leer(`piezas/${p}-3d.js`), /\n  const SPEC = \{\n    inclinacionMin: -85,/, `${p}-3d.js`);
  const con = fs.readdirSync(path.join(__dirname, 'piezas')).filter(f => /-3d\.js$/.test(f) && /inclinacionMin/.test(leer(`piezas/${f}`))).map(f => f.replace('-3d.js', ''));
  assert.deepEqual(con.sort(), SUELTAS.slice().sort(), 'la lista de piezas con la opción cambió: actualiza SUELTAS');
});
