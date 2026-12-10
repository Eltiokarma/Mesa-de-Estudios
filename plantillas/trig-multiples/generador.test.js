// Pruebas de «Ángulo doble, mitad y triple» (práctica, Etapa 16): casos.json (calculados aparte con el juez propio,
// juez.js, que no usa el generador), un recálculo independiente en 600 problemas en el que una sola alternativa cumple
// y es la marcada (las condiciones se resuelven por barrido y bisección), fugas, tipos por idea, el recuadro «Datos»,
// los colores de la unidad y los ítems de la prueba del curso fuera de la práctica.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { juez } = require('./juez.js');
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
    assert.ok(juez(c.entrada.pregunta)(c.esperado.texto), `${c.semilla}: el juez no acepta lo esperado`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con los tres niveles', () => {
  assert.equal(Object.keys(gen.TIPOS_POR_IDEA).length, 5);
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 120; s++) { const p = gen.generar(s, { idea }); assert.ok(tipos.includes(p._datos.tipo), `${idea}: ${p._datos.tipo}`); vistos.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [1, 2, 3], idea);
  }
});

test('Datos en 400 semillas: lista no vacía, líneas de 22 palabras o menos, con fórmula y sin la respuesta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const l of p.datos) { assert.ok(palabras(l) <= 22, `semilla ${s}: «${l}»`); assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Primero)/.test(l), l); }
    assert.ok(p.datos.some(l => l.includes('=')), `semilla ${s}: sin fórmula`);
    if (/\d\/\d|\d\d/.test(ok)) assert.ok(!p.datos.some(l => l.includes(`= ${ok}`)), `semilla ${s}: los datos traen la respuesta`);
  }
});

test('alternativas: de 4 a 5, distintas, cada incorrecta con su código, su respaldo y su explicación; ninguna a menos del 2 % de la correcta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ts = p.alternativas.map(a => a.texto);
    assert.ok(ts.length >= 4 && ts.length <= 5 && new Set(ts).size === ts.length, `semilla ${s}`);
    const num = t => { const m = /^(−?)(\d+)(?:\/(\d+))?$/.exec(t); return m ? (m[1] ? -1 : 1) * m[2] / (m[3] || 1) : null; };
    const vc = num(p.alternativas.find(a => a.correcta).texto);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(a.error && a.error.id && a.error.explicacion && a.error.respaldo, `semilla ${s}: «${a.texto}» sin error, explicación o respaldo`);
      const v = num(a.texto);
      if (vc !== null && v !== null) assert.ok(Math.abs(v - vc) > 0.02 * Math.abs(vc), `semilla ${s}: «${a.texto}» está a menos del 2 % de la correcta`);
    }
  }
});

probarGenerador(gen, { semillas: 600 });
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^−?\d+(\/\d+)?$/.test(a.texto) ? Function(`return ${a.texto.replace('−', '-')}`)() : NaN) });

test('colores de la unidad: el ángulo en carmín, lo pedido en violeta, sin verde', () => {
  for (let s = 0; s < 100; s++) for (const v of Object.values(gen.generar(s).variables)) assert.ok(['h', 'f', 'o', 'i'].includes(v.color), `semilla ${s}: color ${v.color}`);
});

test('prueba del curso: am-01 y am-02 no salen en la práctica', () => {
  const pr = require('../../catalogo/pruebas/trigonometria.json');
  const enun = pr.reserva.filter(r => /^am-0/.test(r.par)).flatMap(r => [r.A.enunciado, r.B.enunciado]);
  assert.equal(enun.length, 4);
  for (let s = 0; s < 2000; s++) assert.ok(!enun.includes(plano(gen.generar(s).pregunta)), `semilla ${s}`);
});
