// Pruebas de «Compatibilidad» (práctica): casos.json (calculados aparte), un recálculo por otro camino en 600
// problemas, fugas de forma (la más larga, la más corta, la que más repite el texto, la primera y la última), los tipos
// por idea y el recuadro «Datos». El recálculo no usa las funciones del generador: la clave de abajo (el juez) se
// escribió leyendo cada texto del banco (etapa 15, 10 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  botica: 'también los días domingo', gimnasio: 'necesita ir acompañado',
  canasta: 'se queda sin canasta', guardia: 'mario descansa',
  kioscos: 'al menos un kiosco', colectivos: 'a las 10 de la noche',
  pilas: 'tacho de siempre', dormir: 'dormir poco no hace daño',
  ludoteca: 'solo adentro', refuerzo: 'tiene que ir al refuerzo', lectores: 'ya ganó antes', vereda: 'está bien parquear',
};
const items = Object.values(gen.BANCO).flat();
const limpio = t => t.toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ');

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) assert.ok(CLAVE[it.id], `el juez no conoce ${it.id}`);
  assert.equal(Object.keys(CLAVE).length, items.length);
});

function recalcular(p) {
  const b = p.alternativas.filter(a => limpio(a.texto).includes(CLAVE[p._datos.item]));
  assert.equal(b.length, 1, `${p._datos.item}: ${b.length} alternativas con la clave`);
  return b[0].valor;
}
probarGenerador(gen, { semillas: 600, recalcular, igual: (a, b) => a === b });
probarFugas(gen, { grupo: p => p._datos.tipo });

for (const c of casos.casos) {
  test(`casos.json: ${c.semilla}`, () => {
    const p = gen.generar(c.semilla, { idea: c.idea });
    assert.deepEqual({ tipo: p._datos.tipo, item: p._datos.item }, c.entrada, 'el generador cambió: recalcula casos.json');
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('cada idea tiene sus tipos, salen los dos niveles, todos los ítems y códigos distintos en cada problema', () => {
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['cuatro-casillas', 'choque-implicito', 'alcance', 'idea-principal']);
  const ids = new Set(), niveles = new Set(), vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.equal(p.alternativas.length, p._datos.nivel === 3 ? 5 : 4);
    assert.equal(new Set(p._datos.codigos).size, p._datos.codigos.length, `${idea} ${s}: códigos repetidos`);
    niveles.add(p._datos.nivel); vistos.add(p._datos.item);
    for (const a of p.alternativas) if (a.error) ids.add(a.error.id);
  }
  assert.deepEqual([...niveles].sort(), [2, 3]);
  for (const it of items) assert.ok(vistos.has(it.id), `no sale ${it.id}`);
  const codigos = require('../../contenido/razonamiento-verbal/codigos.json');
  for (const id of ids) assert.ok(codigos[id], `${id} no está en codigos.json`);
  assert.ok(ids.size >= 8, `pocos códigos (${ids.size})`);
});

test('ningún texto del banco repite uno de la teoría', () => {
  const fs = require('node:fs'), path = require('node:path');
  const teoria = fs.readFileSync(path.join(__dirname, '..', '..', 'contenido', 'teoria', 'razonamiento-verbal', 'compatibilidad.js'), 'utf8');
  for (const it of items) for (const o of it.oraciones) assert.ok(!teoria.includes(o), `${it.id}: «${o}» está en la teoría`);
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      assert.ok(!l.includes(c), `semilla ${s}: los datos traen «${c}»`);
    }
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, y sin «_» ni «^» crudos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(/^(Bien|Es cierto)/.test(a.error.explicacion), a.error.explicacion);
    assert.ok(!/[_^]/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas])));
  }
});

// Fugas de forma, en total (2000 semillas): azar ± 10 puntos (etapa 15, tercer tramo: medidas 21/27/26 % con azar 22 %).
test('la correcta no se adivina sin leer: la más larga, la más corta, la que más repite el texto, la primera ni la última (azar ± 10 puntos)', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const r = { larga: 0, corta: 0, repite: 0, primera: 0, ultima: 0, azar: 0 }, N = 2000;
  const top = (v, m) => v.flatMap((x, i) => (x === m ? [i] : []));
  for (let s = 0; s < N; s++) {
    const p = gen.generar(s), L = p.alternativas.map(a => a.texto.length), k = p.alternativas.findIndex(a => a.correcta);
    const tx = new Set(norm(p.enunciado.join(' '))), Rp = p.alternativas.map(a => { const w = norm(a.texto); return w.filter(y => tx.has(y)).length / Math.max(1, w.length); });
    for (const [n, v, m] of [['larga', L, Math.max(...L)], ['corta', L, Math.min(...L)], ['repite', Rp, Math.max(...Rp)]]) { const t = top(v, m); r[n] += t.includes(k) ? 1 / t.length : 0; }
    r.primera += k === 0 ? 1 : 0; r.ultima += k === p.alternativas.length - 1 ? 1 : 0; r.azar += 1 / p.alternativas.length;
  }
  for (const k of Object.keys(r)) r[k] /= N;
  if (process.env.FUGAS) console.log('FUGAS', JSON.stringify(r));
  for (const k of ['larga', 'corta', 'repite', 'primera', 'ultima']) assert.ok(Math.abs(r[k] - r.azar) <= 0.10, `${k}: ${(100 * r[k]).toFixed(0)} % (azar ${(100 * r.azar).toFixed(0)} %)`);
});
