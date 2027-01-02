// La voz de cada lección de pizarra: dos pueden tener una frase «a0», y ninguna suena con la grabación de la otra.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), src = fs.readFileSync(`${__dirname}/lector.js`, 'utf8');
test('cada lección se queda con sus frases, aunque se llamen igual y se pidan a la vez', async () => {
  const trozo = src.slice(src.indexOf('  function fuente(id)'), src.indexOf('\n  }', src.indexOf('  function cargarVoz(')) + 4), ARCH = { 'agua.js': { a0: btoa('agua') }, 'conectores.js': { a0: btoa('conectores') } }, window = {}, hechos = [];
  const document = { createElement: () => ({}), head: { appendChild(s) { setTimeout(() => { const q = ARCH[s.src]; if (!q) return s.onerror(); window.VOZ3 = Object.assign(window.VOZ3 || {}, q); s.onload(); }, 2); } } }, URL = { createObjectURL: b => b.partes }, Blob = class { constructor([u]) { this.partes = Buffer.from(u).toString(); } };
  const m = new Function('window', 'document', 'URL', 'Blob', 'op', `const voces = {}, urls = new Map(); let L, U;\n${trozo}\nreturn { fuente, cargarVoz, pon(l) { L = { id: l }; U = { ini: ['a0'] }; } };`)(window, document, URL, Blob, { voz: l => `${l}.js` });
  const pide = l => { m.pon(l); return new Promise(ya => m.cargarVoz(ok => { hechos.push([l, ok]); ya(); })); };
  await Promise.all(['agua', 'conectores', 'onda'].map(pide)); assert.deepEqual(hechos, [['agua', true], ['conectores', true], ['onda', false]]);
  for (const l of ['agua', 'conectores', 'agua']) { m.pon(l); assert.equal(m.fuente('a0'), l); } m.pon('onda'); assert.equal(m.fuente('a0'), null); assert.equal(window.VOZ3, undefined);
});

// El orden, el cuadrado y la altura tienen su grabación medida solo para el mundo: en la pizarra sonaría a destiempo de lo que se escribe.
test('en la pizarra solo suena la lección que tiene ahí los tiempos de su voz', () => {
  assert.match(src, /conVoz = \(\) => !L\.sinVoz && /); const mudas = ['reflejo', 'cuadrado', 'onda'];
  for (const id of ['agua', 'angulos', 'letreros', 'conectores', ...mudas]) { const L = require(`./leccion-${id}.js`), M = require(`../../herramientas/teoria-mundos/leccion-${id}-mundo.js`); assert.equal(!!L.sinVoz, mudas.includes(id), id); if (!L.sinVoz) for (const f of L.guion) assert.equal(M.frases[f.id].dur, f.dur, `${id} ${f.id}`); }
});
