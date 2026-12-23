// Pruebas de «Inglés por idea» (práctica de Lectura en inglés): casos.json (calculados aparte), un recálculo por otro
// camino en 600 problemas, fugas de forma en letras y en palabras (la más larga, la más corta, la que más y la que menos
// repite el texto, la que trae un número, la que niega, la que trae una palabra absoluta), los tipos por idea y el
// recuadro «Datos». El recálculo no usa las funciones del generador: la clave de abajo (el juez) se escribió leyendo
// cada texto del banco (etapa 19, 23 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  sensible: 'sensibles al frío', assist: 'ayudar', room: '=sitio', soup: '=sopa',
  mercado: 'casi nadie fue', tejer: 'antes tejía', museo: 'no todas las salas', tren: 'mañana sale',
  banda: 'invites new members', agua: 'to ask people to save water', bicicletas: 'car-free sunday', cuyes: 'sell some',
  taller: 'children of 10', lluvia: 'meet again', piscina: 'open all night', papa: 'some turn into chuño',
  paraguas: '=it rained', llaves: 'used to be elsewhere', concurso: 'andrea won', biblioteca: 'nobody can use the library',
};
const items = Object.values(gen.BANCO).flat();
const limpio = t => t.toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ');

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) assert.ok(CLAVE[it.id], `el juez no conoce ${it.id}`);
  assert.equal(Object.keys(CLAVE).length, items.length);
});

function recalcular(p) {
  const f = CLAVE[p._datos.item], b = p.alternativas.filter(a => (f[0] === '=' ? limpio(a.texto) === limpio(f.slice(1)) : limpio(a.texto).includes(limpio(f))));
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

// Las dos cuentas de los textos, rehechas aquí (no usa el generador).
test('cuentas: la edad del taller y el horario de la piscina', () => {
  assert.ok(8 <= 10 && 10 <= 12, 'taller: 10 años está entre 8 y 12');
  assert.ok(24 > 20 && 5 < 6, 'piscina: medianoche es después de las 20:00; a las 5:00 todavía no abre');
});

test('cada idea tiene sus tipos, salen los dos niveles, todos los ítems y códigos distintos en cada problema', () => {
  const def = require('../../contenido/teoria/razonamiento-verbal/lectura-en-ingles.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), def.ideas.map(i => i.id), 'las ideas del generador son las de la teoría');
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
  assert.ok(ids.size >= 15, `pocos códigos (${ids.size})`);
});

test('ningún texto de la práctica repite uno de la teoría', () => {
  const fuente = require('node:fs').readFileSync(require.resolve('../../contenido/teoria/razonamiento-verbal/lectura-en-ingles.js'), 'utf8');
  for (const it of items) {
    assert.ok(!fuente.includes(`D('${it.nombre}'`), `«${it.nombre}» ya es un texto de la teoría`);
    for (const o of it.cuerpo) assert.ok(!fuente.includes(o), `«${o}» ya está en la teoría`);
  }
});

test('Datos: tres líneas de 22 palabras o menos, sin la respuesta ni consejos, y las mismas de la teoría', () => {
  const def = require('../../contenido/teoria/razonamiento-verbal/lectura-en-ingles.js');
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.equal(p.datos.length, 3);
    assert.deepEqual(p.datos, def.ideas.find(i => i.id === p._datos.idea).ejemplos[0].datos, 'los Datos son los de su idea en la teoría');
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      assert.ok(!l.includes(c), `semilla ${s}: los datos traen «${c}»`);
    }
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, lleva un solo «pero», y sin «_» ni «^» crudos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.ok(/^(Bien|Es cierto)/.test(a.error.explicacion), a.error.explicacion);
      assert.ok(!/(^|[^\p{L}])pero([^\p{L}].*[^\p{L}])pero([^\p{L}]|$)/u.test(a.error.explicacion), a.error.explicacion);
    }
    assert.ok(!/[_^]|\*\*/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas])));
    assert.ok(!/Ilave/.test(JSON.stringify(p.enunciado)), 'Ilave se leería «llave»');
  }
});

// Fugas por idea: cada regla que no lee acierta entre el azar − 10 y el azar + 10 puntos, en letras y en palabras.
// Al revés también es fuga: si «la más larga» nunca acierta, descartarla ayuda sin leer. Las marcas, en los dos idiomas.
test('por idea, ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero the an of to in on at and or is are for with it its'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const MARCAS = {
    'que trae un número': /\d/,
    'que niega': /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?|nunca|not|never|nobody|cannot|can't|don't|didn't)($|[^\p{L}])/iu,
    'que trae una palabra absoluta': /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?|all|every\w*|always|never|nobody|only|any)($|[^\p{L}])/iu,
    'que trae «:» o «,»': /[:,;]/,
  };
  const top = (v, m, k) => { const g = v.flatMap((x, i) => (x === m ? [i] : [])); return g.includes(k) ? 1 / g.length : 0; };
  const grupo = (ops, re, k) => { const g = ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === ops.length ? 1 / ops.length : g.includes(k) ? 1 / g.length : 0; };
  const N = 1500;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const r = { 'más larga': 0, 'más corta': 0, 'más larga en palabras': 0, 'más corta en palabras': 0, 'que más repite': 0, 'que menos repite': 0, primera: 0, última: 0 };
    for (const m of Object.keys(MARCAS)) r[m] = 0;
    let azar = 0;
    for (let s = 0; s < N; s++) {
      const p = gen.generar(s, { idea }), ops = p.alternativas.map(a => a.texto), k = p.alternativas.findIndex(a => a.correcta);
      const L = ops.map(o => o.length), W = ops.map(o => (o.match(/[\p{L}\p{N}]+/gu) || []).length), tx = new Set(norm(p.enunciado.join(' ')));
      const Rp = ops.map(o => { const w = norm(o); return w.filter(y => tx.has(y)).length / Math.max(1, w.length); });
      r['más larga'] += top(L, Math.max(...L), k); r['más corta'] += top(L, Math.min(...L), k);
      r['más larga en palabras'] += top(W, Math.max(...W), k); r['más corta en palabras'] += top(W, Math.min(...W), k);
      r['que más repite'] += top(Rp, Math.max(...Rp), k); r['que menos repite'] += top(Rp, Math.min(...Rp), k);
      r.primera += k === 0 ? 1 : 0; r['última'] += k === ops.length - 1 ? 1 : 0;
      for (const [m, re] of Object.entries(MARCAS)) r[m] += grupo(ops, re, k);
      azar += 1 / ops.length;
    }
    azar /= N;
    for (const [n, v] of Object.entries(r)) {
      const p = v / N;
      if (process.env.FUGAS) console.log(`FUGA ${idea} | ${n} | ${(100 * p).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
      if (process.env.FUGAS) continue;   // con FUGAS=1 solo se listan, para afinar el banco
      assert.ok(p <= azar + 0.1 && p >= azar - 0.1, `${idea}: «la ${n}» acierta ${(100 * p).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %)`);
    }
  }
});

// 23 dic (cierre de la etapa 19, auditoría): cada prueba falla con la versión anterior.
test('auditoría: «sensitive» es cognado de «sensible» (no se enseña como falso amigo)', () => {
  const it = items.find(i => i.id === 'sensible');
  assert.ok(!it.malas.some(m => m.f === 'fa'), 'una trampa de falso amigo para un cognado');
  assert.match(it.bien, /^Sensibles/);
});
test('auditoría: el comienzo de cada explicación calza con su opción (RV36 y RVA1)', () => {
  for (let s = 0; s < 400; s++) for (const a of gen.generar(s).alternativas.filter(x => !x.correcta)) {
    assert.ok(!/las dos cosas están en el texto/.test(a.error.explicacion), a.error.explicacion);
    assert.ok(!/^Bien que no encontraste esa idea/.test(a.error.explicacion), a.error.explicacion);
  }
  const taller = items.find(i => i.id === 'taller').malas.find(m => m.f === 'nd');
  assert.match(taller.por, /pintura/, 'el porqué habla de otra cosa que la opción');
});
test('auditoría: respuestas en inglés correcto y sin agregar quién (chuño, la llave) ni un choque dudoso (julio)', () => {
  const bien = items.map(i => i.bien).join(' | ');
  assert.ok(!/Part becomes|Students must ask/.test(bien), bien);
  assert.ok(!items.some(i => i.malas.some(m => /July has the most rain/.test(m.t))));
});
// 23 dic (segunda auditoría de la etapa 19). Fallan con la versión anterior.
test('auditoría 2: «soup» es sopa (la respuesta no agrega «de quinua»)', () => {
  assert.equal(items.find(i => i.id === 'soup').bien, 'Sopa', 'se pregunta por la palabra «soup», no por el plato del menú');
});
