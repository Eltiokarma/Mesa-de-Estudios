// Pruebas de «Argumentos y debate» (práctica de Textos argumentativos, dialécticos y debate): casos.json (calculados
// aparte), un recálculo por otro camino en 600 problemas, fugas de forma en letras y en palabras (la más larga, la más
// corta, la que más y la que menos repite el texto, la que dice «no», la que trae una palabra absoluta, la que trae «:»
// o «,», la que no empieza por «Que»), los tipos por idea y el recuadro «Datos». El recálculo no usa las funciones del
// generador: la clave de abajo (el juez) se escribió leyendo cada texto del banco (etapa 18, 23 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  pelotas: 'mueble con llave', recreo: 'muy pocos para comer', quenuas: 'sembrar queñuas', noticiero: 'alumnos sabrían qué pasa',
  olimpiada: 'no quita tiempo y ayuda', mototaxis: 'es real y que bajaría', anuario: 'los propios alumnos', oratoria: 'aun así el concurso',
  salida: 'adónde debe ir', macetas: 'más alegres', tejido: 'un taller no en el horario', mural: 'primero se paga el mural',
  tareas: 'aula y recordarlas', platos: 'servir rápido', nivelacion: 'dos razones bien claras', musica: 'solo para el vals',
};
const items = Object.values(gen.BANCO).flat();
const limpio = t => t.toLowerCase().replace(/[.,;:«»¿?¡!]/g, '').replace(/\s+/g, ' ');
const def = require('../../contenido/teoria/razonamiento-verbal/textos-argumentativos-y-dialecticos.js');

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  assert.equal(items.length, 16);
  for (const it of items) assert.ok(CLAVE[it.id], `el juez no conoce ${it.id}`);
  assert.equal(Object.keys(CLAVE).length, items.length);
});

function recalcular(p) {
  const b = p.alternativas.filter(a => limpio(a.texto).includes(limpio(CLAVE[p._datos.item])));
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

test('casos.json: un caso por texto, con los dos niveles', () => {
  assert.deepEqual(new Set(casos.casos.map(c => c.entrada.item)), new Set(items.map(i => i.id)));
  assert.deepEqual(new Set(casos.casos.map(c => /examen/.test(c.entrada.tipo))), new Set([true, false]));
});

test('cada idea tiene sus tipos, salen los dos niveles, todos los ítems y códigos distintos en cada problema', () => {
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), def.ideas.map(i => i.id), 'las ideas del generador son las de la teoría');
  const ids = new Set(), niveles = new Set(), vistos = new Set();
  const codigos = require('../../contenido/razonamiento-verbal/codigos.json');
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.equal(p.alternativas.length, p._datos.nivel === 3 ? 5 : 4);
    assert.equal(new Set(p._datos.codigos).size, p._datos.codigos.length, `${idea} ${s}: códigos repetidos`);
    niveles.add(p._datos.nivel); vistos.add(p._datos.item);
    for (const a of p.alternativas) if (a.error) {
      ids.add(a.error.id);
      assert.ok(codigos[a.error.id], `${a.error.id} no está en codigos.json`);
      assert.equal(a.error.respaldo, codigos[a.error.id].respaldo, `${a.error.id}: el respaldo no es el de codigos.json`);
    }
  }
  assert.deepEqual([...niveles].sort(), [2, 3]);
  for (const it of items) assert.ok(vistos.has(it.id), `no sale ${it.id}`);
  assert.ok(ids.size >= 18, `pocos códigos (${ids.size})`);
  for (const k of ['RVB1', 'RVB2', 'RVB3', 'RVB4', 'RVB5', 'RVB6', 'RVB7', 'RVB8']) assert.ok(ids.has(k), `no sale ${k}`);
});

test('ningún texto de la práctica repite uno de la teoría (ni su título ni una oración)', () => {
  const fuente = require('node:fs').readFileSync(require.resolve('../../contenido/teoria/razonamiento-verbal/textos-argumentativos-y-dialecticos.js'), 'utf8');
  for (const it of items) {
    assert.ok(!fuente.includes(`'${it.nombre}'`), `«${it.nombre}» ya es un texto de la teoría`);
    for (const h of it.doc.hojas) for (const o of h.o) assert.ok(!fuente.includes(`'${o}'`), `«${o}» ya está en la teoría`);
  }
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos, y los mismos de la teoría', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    assert.deepEqual(p.datos, def.ideas.find(i => i.id === p._datos.idea).ejemplos[0].datos, 'los Datos son los de su idea en la teoría');
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      assert.ok(!limpio(l).includes(limpio(c)), `semilla ${s}: los datos traen «${c}»`);
    }
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, lleva un solo «pero», y sin «_», «^», «undefined» ni «NaN»', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok(/^(Bien|Es cierto)/.test(a.error.explicacion), a.error.explicacion);
      assert.ok(!/(^|[^\p{L}])pero([^\p{L}].*[^\p{L}])pero([^\p{L}]|$)/u.test(a.error.explicacion), a.error.explicacion);
    }
    assert.ok(!/[_^]|\*\*|undefined|NaN|\[object/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas])));
  }
});

// Fugas por idea: cada regla que no lee acierta entre el azar − 10 y el azar + 10 puntos, en letras y en palabras.
// Al revés también es fuga: si «la más larga» nunca acierta, descartarla ayuda sin leer.
test('por idea, ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const MARCAS = {
    'que dice «no», «nada» o «ningún»': /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?)($|[^\p{L}])/iu,
    'que trae una palabra absoluta': /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?|[uú]nic[oa])($|[^\p{L}])/iu,
    'que trae «:» o «,»': /[:,]/,
  };
  const top = (v, m, k) => { const g = v.flatMap((x, i) => (x === m ? [i] : [])); return g.includes(k) ? 1 / g.length : 0; };
  const grupo = (ops, re, k) => { const g = ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === ops.length ? 1 / ops.length : g.includes(k) ? 1 / g.length : 0; };
  const N = 1500;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const r = { 'más larga': 0, 'más corta': 0, 'más larga en palabras': 0, 'más corta en palabras': 0, 'que más repite': 0, 'que menos repite': 0, primera: 0, última: 0 };
    for (const m of Object.keys(MARCAS)) r[m] = 0;
    let azar = 0, sinQue = 0;
    for (let s = 0; s < N; s++) {
      const p = gen.generar(s, { idea }), ops = p.alternativas.map(a => a.texto), k = p.alternativas.findIndex(a => a.correcta);
      const L = ops.map(o => o.length), W = ops.map(o => (o.match(/[\p{L}\p{N}]+/gu) || []).length), tx = new Set(norm(p.enunciado.join(' ')));
      const Rp = ops.map(o => { const w = norm(o); return w.filter(y => tx.has(y)).length / Math.max(1, w.length); });
      r['más larga'] += top(L, Math.max(...L), k); r['más corta'] += top(L, Math.min(...L), k);
      r['más larga en palabras'] += top(W, Math.max(...W), k); r['más corta en palabras'] += top(W, Math.min(...W), k);
      r['que más repite'] += top(Rp, Math.max(...Rp), k); r['que menos repite'] += top(Rp, Math.min(...Rp), k);
      r.primera += k === 0 ? 1 : 0; r['última'] += k === ops.length - 1 ? 1 : 0;
      for (const [m, re] of Object.entries(MARCAS)) r[m] += grupo(ops, re, k);
      sinQue += grupo(ops, /^(?!Que\b)/, k);
      azar += 1 / ops.length;
    }
    azar /= N;
    for (const [n, v] of Object.entries(r)) {
      const p = v / N;
      if (process.env.FUGAS) console.log(`FUGA ${idea} | ${n} | ${(100 * p).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
      if (process.env.FUGAS) continue;   // con FUGAS=1 solo se listan, para afinar el banco
      assert.ok(p <= azar + 0.1 && p >= azar - 0.1, `${idea}: «la ${n}» acierta ${(100 * p).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %)`);
    }
    // Como en la teoría (cierre): la que no empieza por «Que» no acierta más que el azar + 10.
    if (process.env.FUGAS) console.log(`FUGA ${idea} | sin «Que» | ${(100 * sinQue / N).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
    else assert.ok(sinQue / N <= azar + 0.1, `${idea}: «la que no empieza por Que» acierta ${(100 * sinQue / N).toFixed(0)} %`);
  }
});
