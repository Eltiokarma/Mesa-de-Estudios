// Pruebas de «Tablas y gráficos» (práctica de Textos discontinuos): casos.json (calculados aparte), un recálculo por
// otro camino en 600 problemas, fugas de forma en letras y en palabras (la más larga, la más corta, la que más y la que
// menos repite el documento, la que trae un número, la que dice «no», la que trae una palabra absoluta), los tipos por
// idea, el recuadro «Datos» y las cuentas de los gráficos. El recálculo no usa las funciones del generador: la clave de
// abajo (el juez) se escribió leyendo cada documento del banco (etapa 17, 10 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  mercado: 'no da el peso', riego: 'solo 3 horas', gimnasio: 'cualquiera', posta: '9:00 los martes y los jueves',
  reunion: 'falta el tamaño', leche: '40 litros más', cuyes: 'subieron todos los meses', basura: 'cuadra 2 20',
  feria: 'no dice cuántos kilos', atraso: 's/ 5', club: 'todos los meses fue', panes: 'en la cocina',
  bibliotecas: 'falta el total de socios', panaderia: 'julio se vendió más', faltas: 'ningún alumno de 2º b', bicicleta: 'menos de la mitad',
};
const items = Object.values(gen.BANCO).flat();
const limpio = t => t.toLowerCase().replace(/[.,;:«»]/g, '').replace(/\s+/g, ' ');

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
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

// Las cuentas de los documentos, rehechas aquí con sus números (no usa el generador).
test('cuentas: el largo con el eje cortado, los porcentajes pasados a cantidades y las partes', () => {
  assert.equal((560 - 500) / (520 - 500), 3, 'leche: desde 500, la barra del martes mide el triple');
  assert.equal(560 - 520, 40);
  assert.equal(0.25 * 80, 20); assert.equal(0.50 * 20, 10);
  assert.equal(45 / 30, 1.5); assert.ok(30 < 45 && 45 < 90 && 9 < 12 && 12 < 16);
  assert.equal(5 * 1, 5); assert.equal(2 + 5, 7); assert.ok(10 / 25 < 0.5); assert.ok(520 > 400);
});

test('cada idea tiene sus tipos, salen los dos niveles, todos los ítems y códigos distintos en cada problema', () => {
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['tabla', 'escala', 'texto-y-grafico', 'conclusion']);
  const def = require('../../contenido/teoria/razonamiento-verbal/textos-discontinuos.js');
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
  assert.ok(ids.size >= 8, `pocos códigos (${ids.size})`);
});

test('ningún documento de la práctica repite uno de la teoría', () => {
  const fuente = require('node:fs').readFileSync(require.resolve('../../contenido/teoria/razonamiento-verbal/textos-discontinuos.js'), 'utf8');
  for (const it of items) assert.ok(!fuente.includes(`D('${it.nombre}'`), `«${it.nombre}» ya es un documento de la teoría`);
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos, y los mismos de la teoría', () => {
  const def = require('../../contenido/teoria/razonamiento-verbal/textos-discontinuos.js');
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    assert.deepEqual(p.datos, def.ideas.find(i => i.id === p._datos.idea).ejemplos[0].datos, 'los Datos son los de su idea en la teoría');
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
    assert.ok(!/[_^]|\*\*/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas])));
  }
});

// Fugas por idea: cada regla que no lee acierta entre el azar − 10 y el azar + 10 puntos, en letras y en palabras.
// Al revés también es fuga: si «la más larga» nunca acierta, descartarla ayuda sin leer.
test('por idea, ninguna regla de forma acierta más que el azar + 10 ni menos que el azar − 10', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const MARCAS = {
    'que trae un número': /\d/,
    'que dice «no», «nada» o «ningún»': /(^|[^\p{L}])(no|nada|ning[uú]n[oa]?)($|[^\p{L}])/iu,
    'que trae una palabra absoluta': /(^|[^\p{L}])(tod[oa]s?|siempre|nunca|nadie|ning[uú]n[oa]?|cualquiera?)($|[^\p{L}])/iu,
    'que trae «:» o «,»': /[:,]/,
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

// Auditoría del 10 dic: el comienzo de cada explicación tiene que ser verdad para su opción y no repetirse
// («así se ve el gráfico, pero así se ven las barras, pero…», «las dos cosas aparecen juntas» delante de una causa que
// el documento no nombra, «podría ser» delante de una suma de la tabla).
test('cada explicación lleva un solo «pero» y su comienzo calza con la opción', () => {
  const palabras5 = s => (s.toLowerCase().match(/[\p{L}]{5,}/gu) || []);
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), it = items.find(x => x.id === p._datos.item), doc = [it.nombre, ...it.cuerpo].join(' ').toLowerCase();
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const t = a.error.explicacion, op = a.texto;
      assert.ok(!/(^|[^\p{L}])pero([^\p{L}].*[^\p{L}])pero([^\p{L}]|$)/u.test(t), t);
      assert.ok(!/así se ve.*así se ven/.test(t), t);
      if (t.startsWith('Es cierto que podría ser')) assert.ok(!/^(S\/ )?\d/.test(op), `«${op}»: ${t}`);
      if (t.startsWith('Es cierto que las dos cosas aparecen juntas')) {
        const c = op.match(/porque (.*)$/i);
        if (c) { const ws = palabras5(c[1]); assert.ok(ws.filter(w => doc.includes(w)).length * 2 > ws.length, `«${op}»: ${t}`); }
      }
    }
  }
});
