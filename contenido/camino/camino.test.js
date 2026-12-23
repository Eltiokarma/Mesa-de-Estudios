// Valida todos los archivos de «Ver el camino» (contenido/camino/<curso>/<unidad>.js) con nucleo/camino.js: formato,
// topes de texto, verdad de cada figura (escala y ángulos) y de cada igualdad, en 60 casos por familia.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Camino = require('../../nucleo/camino.js');

for (const curso of fs.readdirSync(__dirname).filter(d => fs.statSync(path.join(__dirname, d)).isDirectory())) {
  for (const f of fs.readdirSync(path.join(__dirname, curso)).filter(x => x.endsWith('.js'))) {
    test(`camino ${curso}/${f}`, () => {
      const def = require(path.join(__dirname, curso, f));
      assert.equal(def.unidad, `${curso}.${f.replace(/\.js$/, '')}`);
      assert.ok(def.familias.length >= 3 && def.familias.length <= 9, `lleva de 3 a 9 familias y tiene ${def.familias.length}`);
      assert.deepEqual(Camino.revisar(def, 60), []);
    });
  }
}
