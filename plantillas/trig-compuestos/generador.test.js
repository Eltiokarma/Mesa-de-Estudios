// Pruebas de «Suma y diferencia de ángulos» (práctica, Etapa 15): casos.json (calculados aparte con el juez propio,
// juez.js, que no usa el generador), un recálculo independiente en 600 problemas en el que una sola alternativa cumple y
// es la marcada (el juez lee la pregunta, halla los ángulos con arcos y los máximos por barrido), fugas, tipos por idea,
// el recuadro «Datos», los colores de la unidad y los ítems de la prueba del curso fuera de la práctica.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { juez, num } = require('./juez.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

test('recálculo independiente en 600 problemas: una sola alternativa cumple, y es la marcada', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), preg = plano(p.pregunta), j = juez(preg);
    assert.ok(j, `semilla ${s}: el juez no sabe leer «${preg}»`);
    assert.equal(preg, p._datos.pregunta, `semilla ${s}: la pregunta que se ve no es la que se juzga`);
    const ok = p.alternativas.filter(a => j(a.texto));
    assert.equal(ok.length, 1, `semilla ${s} (${p._datos.tipo}): ${preg} → ${p.alternativas.map(a => a.texto).join(' ; ')}`);
    assert.ok(ok[0].correcta, `semilla ${s}: la que cumple no es la marcada`);
  }
});

test('casos.json: cada caso da la alternativa correcta calculada aparte', () => {
  assert.ok(casos.casos.length >= 15);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(plano(p.pregunta), c.entrada.pregunta, `${c.semilla}: cambió la pregunta`);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `${c.semilla}: ${plano(p.pregunta)}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con los tres niveles', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 120; s++) { const p = gen.generar(s, { idea }); assert.ok(tipos.includes(p._datos.tipo), `${idea}: ${p._datos.tipo}`); vistos.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [1, 2, 3], idea);
  }
});

probarGenerador(gen, { semillas: 600 });
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => num(a.texto) });

test('cada explicación: 25 palabras o menos y sin «Incorrecto», «Elegiste» ni «La correcta»', () => {
  for (let s = 0; s < 400; s++) for (const a of gen.generar(s).alternativas.filter(x => !x.correcta)) {
    const ex = a.error.explicacion;
    assert.ok(ex && palabras(ex) <= 25, `semilla ${s}: explicación «${ex}»`);
    assert.ok(!/^(Incorrecto|Elegiste|La correcta)/.test(ex), `semilla ${s}: «${ex}»`);
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      if (ok.length > 3 && !/^(ropero|reves)/.test(p._datos.tipo)) assert.ok(!d.includes(`= ${ok}`), `semilla ${s}: el dato «${d}» trae la respuesta ${ok}`);
    }
  }
});

test('colores de la unidad: los ángulos en carmín y lo pedido en violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.equal({ ang: 'h', r: 'f' }[k], w.color, `semilla ${s}: ${k} en ${w.color}`);
  }
});

test('ningún distractor numérico queda a menos del 2 % de la correcta (600 semillas)', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), ok = num(p.alternativas.find(a => a.correcta).texto);
    for (const a of p.alternativas.filter(x => !x.correcta)) { const n = num(a.texto); if (Number.isFinite(n) && ok !== 0) assert.ok(Math.abs(n - ok) > 0.02 * Math.abs(ok), `semilla ${s}: ${a.texto} junto a ${ok}`); }
  }
});

test('prueba del curso: aco-01 y aco-02 no salen en la práctica', () => {
  const p = require('../../catalogo/pruebas/trigonometria.json');
  const items = (p.reserva || []).filter(it => it.par === 'aco-01' || it.par === 'aco-02');
  assert.equal(items.length, 2);
  const vistos = new Set();
  for (let s = 0; s < 1500; s++) vistos.add(plano(gen.generar(s).pregunta));
  for (const it of items) for (const v of ['A', 'B']) assert.ok(!vistos.has(it[v].enunciado), `${it.par} ${v} sale en la práctica`);
  for (const w of vistos) assert.ok(!/son agudos|tiene encima/.test(w), `«${w}»`);
});
