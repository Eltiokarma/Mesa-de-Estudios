// Un solo arrastre 3D (22 dic 2026, docs/3d.md §2): las piezas que se arrastran usan manijas y el evento kit3d:arrastra.
// Se comprueba leyendo el código, porque la base necesita WebGL y no se monta en Node.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs'), path = require('node:path');
const leer = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const piezas = fs.readdirSync(path.join(__dirname, 'piezas')).filter(f => /-3d\.js$/.test(f));

test('no queda el mecanismo viejo (kit3d:arrastre)', () => {
  for (const f of ['vivo3d.js', '../../app/teoria.js', ...piezas.map(p => `piezas/${p}`)]) assert.ok(!leer(f).includes('kit3d:arrastre'), f);
});
test('toda pieza con userData.arrastre entrega sus manijas a la base', () => {
  const con = piezas.filter(p => /userData\.arrastre\s*=/.test(leer(`piezas/${p}`)));
  for (const p of con) assert.match(leer(`piezas/${p}`), /\bmanijas\b/, `${p}: devuelve { manijas: […] } en construir`);
});
test('el lector de la app escucha el evento que avisa la base', () => {
  assert.ok(leer('vivo3d.js').includes("CustomEvent('kit3d:arrastra'"));
  assert.ok(leer('../../app/teoria.js').includes("addEventListener('kit3d:arrastra'"));
});
