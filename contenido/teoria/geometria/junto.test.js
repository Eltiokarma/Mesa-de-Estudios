// `junto` de las unidades de geometría (auditoría del 1 dic): una relación corta («a · c = b · h») no se parte en dos
// renglones porque sus espacios pasan a espacios duros (U+00A0). Antes, en siete unidades, cambiaba un espacio por otro
// espacio igual (no hacía nada) y las ecuaciones se partían después de «=». Los separadores entre dos relaciones (Y, FL,
// RL, SEP, sep, COMA: tres espacios a un lado o a los dos) siguen con espacios normales: por ahí sí se parte la línea.
// La función vive dentro de cada unidad; la prueba la saca del archivo, con sus separadores, y la evalúa.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const UNIDADES = ['areas-poligonales', 'circunferencia', 'congruencia', 'longitud-y-areas-circulares', 'poligonos-y-cuadrilateros', 'proporcionalidad-y-semejanza',
  'poligonos-regulares', 'puntos-notables', 'razonamiento-con-figuras', 'relaciones-metricas', 'segmentos-y-angulos', 'triangulos'];

function sacar(unidad) {
  const src = fs.readFileSync(path.join(__dirname, `${unidad}.js`), 'utf8');
  const def = src.split('\n').find(l => /^\s*const junto = /.test(l));
  assert.ok(def, `${unidad}: no se encontró const junto`);
  // Los separadores: constantes de texto hechas solo de espacios y un signo («   y   », «,   »...).
  const seps = {};
  for (const m of src.matchAll(/(?:const|,)\s+([A-Za-z]+) = '( *[^ '\n]{1,2} *)'/g)) if (/ {3}/.test(m[2])) seps[m[1]] = m[2];
  const nombres = Object.keys(seps);
  const junto = new Function(...nombres, `${def}\nreturn junto;`)(...nombres.map(n => seps[n]));
  return { junto, seps };
}

for (const unidad of UNIDADES) {
  test(`geometría ${unidad}: junto pone espacios duros y deja partir en los separadores`, () => {
    const { junto, seps } = sacar(unidad);
    const r = junto('a · c = b · h');
    assert.ok(r.includes(' '), `${unidad}: junto no puso espacios duros`);
    assert.ok(!r.includes(' '), `${unidad}: junto dejó un espacio normal en «${r}»`);
    assert.deepEqual(junto(['x = ', { v: 'c-o', t: '3 m' }]).map(p => (typeof p === 'string' ? p : p.t)).join('').includes(' '), false);
    assert.ok(Object.keys(seps).length >= 1, `${unidad}: sin separadores a la vista`);
    for (const [n, s] of Object.entries(seps)) {
      assert.equal(junto(s), s, `${unidad}: el separador ${n} perdió sus espacios normales`);
      const dos = junto(`a = 1${s}b = 2`);
      assert.ok(dos.includes(s), `${unidad}: el separador ${n} dentro de una cadena perdió sus espacios normales`);
      assert.ok(dos.startsWith('a = 1'), `${unidad}: la relación junto al separador ${n} no quedó junta`);
    }
  });
}
