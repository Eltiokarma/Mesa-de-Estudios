// Pruebas de «Corriente eléctrica y circuitos» (fis-circuitos): casos.json (calculados aparte, con un script que no usa el
// generador), un recálculo independiente en 600 problemas (por otro camino: la corriente por bisección de la regla de
// mallas, la carga sumando segundo a segundo, el paralelo sumando corrientes de rama), fugas, tipos por idea, colores de
// la unidad, códigos de error con su respaldo y el recuadro «Datos» en 400 semillas.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const biseccion = (fn, lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
// La corriente de una malla: la que hace que las fem igualen a las caídas (regla de mallas), por bisección.
const malla = (fem, resistencias) => biseccion(I => resistencias.reduce((s, R) => s + I * R, 0) - fem, 0, 1e4);
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'cargaPasa': { let q = 0; for (let k = 0; k < d.t; k++) q += d.I; return q; }
    case 'bateriaDura': return biseccion(h => d.mA * h - d.mAh, 0, 1e3);
    case 'cargaGrafica': { let q = 0; const n = 2000, T = d.a + d.b; for (let k = 0; k < n; k++) { const t = (k + 0.5) * T / n; q += (t < d.a ? d.I : d.I * (T - t) / d.b) * T / n; } return q; }
    case 'corrienteOhm': return malla(d.V, [d.R]);
    case 'alambreMetro': return malla(d.V, Array.from({ length: Math.round(d.L * 2) }, () => d.k / 2));
    case 'caliente': { let R = d.R0; for (let k = 0; k < d.dT; k++) R += d.R0 * d.a; return R; }
    case 'tresSerie': return malla(d.V, [d.a, d.b, d.c]);
    case 'igualesParalelo': { let I = 0; for (let k = 0; k < d.n; k++) I += d.V / d.R; return I; }
    case 'voltajeGrupo': return biseccion(Vg => Vg / d.b + Vg / d.c - (d.V - Vg) / d.a, 0, d.V);
    case 'bornes': return d.eps - d.I * d.r;
    case 'corrienteReal': return malla(d.eps, [d.R, d.r]);
    case 'femOculta': return (d.V / d.R) * (d.R + d.r);
    case 'nudoTres': return biseccion(x => x + d.b - d.a, 0, 100);
    case 'pilasInternas': return malla(1.5 * d.n, [d.R, ...Array.from({ length: d.n }, () => d.r)]);
    case 'cargador': return malla(d.E - 12, [d.R]);
    case 'potenciaVI': return d.I * d.V;
    case 'costo': { let s = 0; for (let k = 0; k < d.dias; k++) s += d.W / 1000 * d.h * d.precio; return s; }
    case 'serieCalor': { const I = malla(d.V, [d.a, d.b]); return (I * d.b) * I; }
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) <= Math.max(1e-6, 1e-6 * Math.abs(b));

probarGenerador(gen, { semillas: 600, recalcular, igual: cerca });
probarFugas(gen);

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla);
    assert.deepEqual(p._datos, c.entrada, 'el generador cambió: recalcula casos.json');
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < 1e-6, `${p.respuesta.valor} contra ${c.esperado.respuesta}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto.replace(/[  ]/g, ' '), c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel y todos salen', () => {
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['no-se-gasta', 'ohm-resistividad', 'serie-paralelo', 'fem-y-medidores', 'kirchhoff', 'potencia-joule']);
  const vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 120; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.equal(p._datos.nivel, gen.TIPOS_POR_IDEA[idea].indexOf(p._datos.tipo) + 1);
    vistos.add(p._datos.tipo);
  }
  assert.equal(vistos.size, 18);
});

test('cuatro alternativas distintas, ninguna a menos del 2 %, la letra repartida, cada error con código, respaldo, fuente y su valor en la explicación (1500 semillas)', () => {
  const letras = {};
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), bien = p.alternativas.find(a => a.correcta);
    assert.equal(p.alternativas.length, 4);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, 4);
    letras[bien.letra] = (letras[bien.letra] || 0) + 1;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok(Math.abs(a.valor - bien.valor) >= 0.02 * Math.abs(bien.valor), `semilla ${s}`);
      assert.ok(a.error.id && ['documentado', 'hipotesis'].includes(a.error.respaldo) && a.error.fuente, `semilla ${s}`);
      assert.ok(a.error.explicacion.includes(a.texto), `semilla ${s}: la explicación no dice «${a.texto}»`);
      assert.ok(!/^(Incorrecto|Elegiste|La correcta)/.test(a.error.explicacion) && !/\b[A-E]\)/.test(a.error.explicacion));
    }
  }
  for (const L of 'ABCD') assert.ok(letras[L] > 300, JSON.stringify(letras));
});

test('un color por magnitud, el de la unidad: I carmín, V naranja, R turquesa, P violeta', () => {
  const COLOR = { I: 'h', V: 'o', R: 'i', P: 'f' };
  for (let s = 0; s < 300; s++) for (const [k, x] of Object.entries(gen.generar(s).variables)) assert.equal(x.color, COLOR[k], k);
});

test('datos en líneas cortas, sin la respuesta ni consejos ni «_»', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!l.includes(ok) && !/[_^]/.test(l) && !/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
  }
});
