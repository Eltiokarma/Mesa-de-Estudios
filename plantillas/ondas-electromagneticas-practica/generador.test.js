// Pruebas de «Ondas electromagnéticas» (ondas-electromagneticas-practica). En 400 semillas por idea, cada respuesta se
// rehace aparte, con fórmulas escritas aquí, y se compara como texto escrito en el examen.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const numero = t => {
  const m = /^(?:(−?[\d,]+)(?: × |(?![\d⁻⁰¹²³⁴⁵⁶⁷⁸⁹])))?(?:10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(t.replace(/\u00a0/g, ' ').replace(/(\d) (?=\d)/g, '$1'));
  const e = m[3] ? Number([...m[3]].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')) * (m[2] ? -1 : 1) : 0;
  return (m[1] ? Number(m[1].replace('−', '-').replace(',', '.')) : 1) * 10 ** e;
};
// Por otro camino: en km y s, en m/µs o contando crestas, sin las expresiones del generador.
const KMS = 300000;
const RECALCULO = {
  'campo-b': d => d.Em / 3 * 1e-8,
  'campo-e': d => 0.3 * d.Bn,
  'en-un-punto': d => d.Em / (3 * d.k) * 1e-8,
  viaje: d => d.d / 1000 / KMS,
  eco: d => 150 * (d.t * 1e6),
  'dos-ecos': d => 150 * (d.t1 - d.t2) / d.dt,
  'lambda-de-f': d => 300 / (d.f / 1e6),
  antena: d => 150 / d.M,
  'cuantas-ondas': d => d.f * (d.mm / 1000 / 299999999.99),
  'lambda-medio': d => d.L0 * (1 / d.n),
  'tiempo-medio': d => d.d / 1000 / (KMS / d.n),
  'entre-medios': d => (d.L1 * d.a) / d.b,
};

probarGenerador(gen, { igual: (a, b) => a === b });

test(`${gen.id}: cada respuesta coincide con el cálculo independiente (400 semillas por idea)`, () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      vistos.add(p._datos.tipo);
      const esperado = RECALCULO[p._datos.tipo](p._datos), dicho = numero(p.respuesta.valor);
      assert.ok(Math.abs(dicho - esperado) <= Math.abs(esperado) * 0.006, `${p._datos.tipo} ${s}: ${p.respuesta.valor} frente a ${esperado}`);
      assert.equal(p.alternativas.length, 5, `${p._datos.tipo} ${s}`);
      for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(Math.abs(numero(a.texto) - dicho) > Math.abs(dicho) * 0.02, `${p._datos.tipo} ${s}: distractor a menos de 2 %: ${a.texto} y ${p.respuesta.valor}`);
    }
    assert.equal(vistos.size, tipos.length, idea);
  }
});

test(`${gen.id}: casos escritos a mano`, () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) assert.equal(gen.generar(c.semilla, c.entrada).respuesta.valor.replace(/\u00a0/g, ' '), c.esperado.respuesta, c.id);
});

test(`${gen.id}: los datos no dan el resultado`, () => {
  for (let s = 0; s < 400; s++) { const p = gen.generar(s); assert.ok(!p.datos.some(d => d.includes(p.respuesta.valor)), `semilla ${s}`); }
});

probarFugas(gen, { valorNumerico: a => numero(a.texto) });
