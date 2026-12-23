// Pruebas de «Física moderna» (fisica-moderna-practica). En 400 semillas, cada respuesta se rehace aparte, con
// constantes y fórmulas escritas aquí (sin usar el generador), y se compara como texto escrito en el examen.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const numero = t => {
  const m = /^(−?[\d,]+)?(?: × )?(?:10(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(t.replace(/(\d) (?=\d)/g, '$1'));
  const base = m[1] ? Number(m[1].replace('−', '-').replace(',', '.')) : 1;
  const e = m[3] ? Number([...m[3]].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')) * (m[2] ? -1 : 1) : 0;
  return base * 10 ** e;
};
const gam = b => (1 - b * b) ** -0.5;
const HC = 1240, HB = 1.055e-34;
const RECALCULO = {
  kmax: d => HC / d.lam - d.phi,
  'lambda-umbral': d => HC / d.phi,
  frenado: d => HC / d.lam - d.phi,
  'energia-foton': d => (HC / d.lam) * 1.6e-19,
  'por-segundo': d => (d.Pm / 1000) / ((HC / d.lam) * 1.6e-19),
  'razon-fotones': d => d.a / d.b,
  pico: d => 2.9e-3 / d.T * 1e9,
  temperatura: d => 2.9e-3 / (d.l * 1e-9),
  'paquete-pico': d => HC / (2.9e-3 / d.T * 1e9),
  borde: d => HC / (d.kv * 1000) * 1000,
  'salto-laser': d => HC / d.dE,
  voltaje: d => HC / (d.lp / 1000) / 1000,
  dilata: d => gam(d.b) * d.t0,
  contrae: d => d.L0 / gam(d.b),
  rapidez: d => Math.sqrt(1 - (d.gd / d.gn) ** 2),
  'delta-p': d => HB / (2 * d.x * 1e-9),
  'delta-v': d => HB / (2 * d.x * 1e-9) / d.m,
  'delta-x': d => HB / (2 * d.m * d.dv),
};

probarGenerador(gen, { igual: (a, b) => a === b });

test(`${gen.id}: cada respuesta coincide con el cálculo independiente (400 semillas por idea)`, () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      vistos.add(p._datos.tipo);
      const esperado = RECALCULO[p._datos.tipo](p._datos), dicho = numero(p.respuesta.valor);
      assert.ok(Math.abs(dicho - esperado) <= Math.max(Math.abs(esperado) * 0.006, 0.006 * (Math.abs(esperado) > 0.1 ? 1 : 0)), `${p._datos.tipo} ${s}: ${p.respuesta.valor} frente a ${esperado}`);
      const otros = p.alternativas.filter(a => !a.correcta).map(a => numero(a.texto));
      for (const o of otros) assert.ok(Math.abs(o - dicho) > Math.abs(dicho) * 0.02, `${p._datos.tipo} ${s}: distractor a menos de 2 %: ${o} y ${dicho}`);
    }
    assert.equal(vistos.size, tipos.length, idea);
  }
});

test(`${gen.id}: casos escritos a mano`, () => {
  for (const c of casos.casos) assert.equal(gen.generar(c.semilla, c.entrada).respuesta.valor, c.esperado.respuesta, c.id);
});

test(`${gen.id}: los datos no dan el resultado`, () => {
  for (let s = 0; s < 400; s++) { const p = gen.generar(s); assert.ok(!p.datos.some(d => d.includes(p.respuesta.valor)), `semilla ${s}`); }
});

probarFugas(gen, { valorNumerico: a => numero(a.texto) });
