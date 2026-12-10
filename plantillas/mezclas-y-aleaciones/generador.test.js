// Pruebas del generador mezclas-y-aleaciones: casos.json (verificados aparte, scratchpad aritmetica/casos.py), los tipos
// por idea con su recálculo, que cada distractor quede a más del 2 % de la correcta y su explicación diga su valor, los
// Datos de cada tipo y que nada salga roto.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const IDEAS = Object.keys(gen.TIPOS_POR_IDEA);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 12);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, `semilla ${c.semilla}`);
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < casos.tolerancia, `semilla ${c.semilla}`);
  }
});

test('tipos por idea: cada idea da solo sus dos tipos, en 300 semillas, y el recálculo coincide', () => {
  for (const idea of IDEAS) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) {
      const p = gen.generar(s, { idea });
      assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo), `${idea} ${s}: ${p._datos.tipo}`);
      vistos.add(p._datos.tipo);
      assert.ok(Math.abs(gen.calc.resolver(p._datos) - p.respuesta.valor) < 1e-9, `${idea} ${s}`);
      assert.equal(p.unidadCatalogo, 'aritmetica.mezclas-y-aleaciones');
    }
    assert.equal(vistos.size, 2, idea);
  }
});

test('cuatro o cinco alternativas, una correcta; cada distractor a más del 2 % y su explicación dice su valor', () => {
  for (const idea of IDEAS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea }), c = p.alternativas.filter(a => a.correcta);
    assert.ok(p.alternativas.length === 4 || p.alternativas.length === 5, `${idea} ${s}`);
    assert.equal(c.length, 1);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${idea} ${s}: textos repetidos`);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok(Math.abs(a.valor - c[0].valor) >= 0.02 * Math.abs(c[0].valor), `${idea} ${s}: ${a.texto} pegado a ${c[0].texto}`);
      assert.ok(a.error && plano(a.error.explicacion).includes(a.texto), `${idea} ${s}: la explicación de ${a.texto} no dice su valor: ${a.error && plano(a.error.explicacion)}`);
      assert.ok(a.error.respaldo === 'hipotesis' || (a.error.id === 'AR15' && a.error.respaldo === 'parcial'), `${idea} ${s}: respaldo de ${a.error.id}`);
    }
  }
});

test('la correcta no es casi siempre la mayor ni la menor de sus alternativas', () => {
  for (const idea of IDEAS) {
    let mayor = 0, menor = 0; const n = 400;
    for (let s = 0; s < n; s++) {
      const p = gen.generar(s, { idea }), vs = p.alternativas.map(a => a.valor), c = p.respuesta.valor;
      if (c >= Math.max(...vs)) mayor++; if (c <= Math.min(...vs)) menor++;
    }
    assert.ok(mayor / n < 0.6 && menor / n < 0.6, `${idea}: mayor ${mayor}, menor ${menor} de ${n}`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; nada roto', () => {
  for (const idea of IDEAS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), c = p.alternativas.find(a => a.correcta);
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0, `${idea} ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
      assert.ok(!l.includes(c.texto), `${idea} ${s}: los Datos traen la respuesta`);
    }
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.alternativas.map(a => a.texto + ' ' + plano(a.error ? a.error.explicacion : '')), ...p.solucion.map(plano)].join(' ');
    assert.ok(!/NaN|undefined|null|Infinity|\[object/.test(todo), `${idea} ${s}: ${todo}`);
    assert.ok(!/\d\.\d/.test(todo), `${idea} ${s}: decimal con punto: ${todo}`);
    assert.ok(!/alcohol|licor|vino|cerveza|pisco/i.test(todo), `${idea} ${s}: bebidas`);
  }
});
