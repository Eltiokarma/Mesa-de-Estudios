// Pruebas de «Plan de redacción»: casos.json (calculados aparte), un recálculo por otro camino en 600 problemas, fugas,
// los tipos por idea, el recuadro «Datos» y que el banco cuadre entero. El recálculo no usa las funciones del generador:
// la clave de abajo (el juez) se escribió leyendo cada texto del banco tal como se muestra (numerado en la hoja).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: el orden correcto de cada ítem, escrito leyendo sus oraciones numeradas (1 dic, scratchpad e10/rv/rev).
const CLAVE = {
  llama: '2 – 4 – 1 – 3', umayo: '3 – 2 – 4 – 1', kantuta: '2 – 4 – 5 – 1 – 3', rodante: '3 – 5 – 1 – 4 – 2',
  arroz: '3 – 2 – 4 – 1', clavo: '3 – 4 – 1 – 2', pan: '4 – 2 – 5 – 3 – 1', precio: '2 – 5 – 4 – 1 – 3',
  chacra: '2 – 4 – 1 – 3', tren: '4 – 2 – 3 – 1', riego: '3 – 5 – 1 – 4 – 2', yuca: '4 – 2 – 5 – 1 – 3',
  botellas: '2 – 4 – 3 – 1', perro: '4 – 3 – 1 – 2', azotea: '4 – 2 – 5 – 1 – 3', concurso: '3 – 5 – 1 – 4 – 2',
  dibujo: '3 – 1 – 4 – 2', pasto: '2 – 4 – 3 – 1', robotica: '2 – 4 – 5 – 1 – 3', mural: '4 – 2 – 5 – 3 – 1',
};
const items = Object.values(gen.BANCO).flat();

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) assert.ok(CLAVE[it.id], `el juez no conoce ${it.id}`);
});

function recalcular(p) {
  const b = p.alternativas.filter(a => a.texto === CLAVE[p._datos.item]);
  assert.equal(b.length, 1, `${p._datos.item}: ${b.length} alternativas con «${CLAVE[p._datos.item]}»`);
  // Cada incorrecta es otro orden de los mismos números, distinto de la clave.
  for (const a of p.alternativas.filter(x => !x.correcta)) assert.equal(a.texto.split(' – ').sort().join(), CLAVE[p._datos.item].split(' – ').sort().join());
  return `ok:${b[0].texto}`;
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
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['abre-y-retoma', 'tiempo-y-causa', 'analizar-comparar', 'cierre', 'descartar-ordenes']);
  const ids = new Set(), niveles = new Set(), vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.equal(p.alternativas.length, p._datos.nivel === 3 ? 5 : 4);
    assert.equal(new Set(p._datos.codigos).size, p._datos.codigos.length, `${idea} ${s}: códigos repetidos`);
    if (idea === 'descartar-ordenes') assert.ok(p._datos.codigos.includes('RVP3'), 'en descartar, un orden empieza bien y se rompe después');
    niveles.add(p._datos.nivel); vistos.add(p._datos.item);
    for (const a of p.alternativas) if (a.error) ids.add(a.error.id);
  }
  assert.deepEqual([...niveles].sort(), [2, 3]);
  for (const it of items) assert.ok(vistos.has(it.id), `no sale ${it.id}`);
  const codigos = require('../../contenido/razonamiento-verbal/codigos.json');
  for (const id of ids) assert.ok(codigos[id], `${id} no está en codigos.json`);
  assert.ok(ids.size >= 8, `pocos códigos (${ids.size})`);
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      assert.ok(!l.includes(p.respuesta.texto), `semilla ${s}: «${l}» trae la respuesta`);
    }
  }
});

test('la correcta no es la única que empieza distinto (400 semillas), y cada explicación empieza por lo que el alumno hizo bien', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta), ot = p.alternativas.filter(a => a !== c);
    const ini = new Set(ot.map(a => a.texto.split(' ')[0]));
    assert.ok(!(ini.size === 1 && !ini.has(c.texto.split(' ')[0])), `semilla ${s}: solo «${c.texto}» empieza distinto`);
    for (const a of ot) assert.ok(/^(Bien|Es cierto)/.test(a.error.explicacion), a.error.explicacion);
  }
});

// Auditoría (1 dic): casi todas las incorrectas conservaban la oración que abre, y la correcta se elegía contando cuál es
// el primer número que más se repite entre las alternativas (90 % de los problemas; adivinaba un 36 %, contra 22 % al azar).
test('la que abre no se adivina contando primeros números (400 semillas por idea)', () => {
  let n = 0, delata = 0, acierta = 0, azar = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ops = p.alternativas.map(a => a.texto), ok = p.respuesta.texto, pri = a => a.split(' – ')[0];
    const f = {};
    for (const a of ops) f[pri(a)] = (f[pri(a)] || 0) + 1;
    const c = f[pri(ok)], m = Math.max(...Object.values(f));
    n++; azar += 1 / ops.length;
    if (Object.values(f).filter(v => v >= c).length === 1) delata++;
    if (c === m) acierta += 1 / ops.filter(a => f[pri(a)] === m).length;
  }
  assert.ok(delata / n < 0.1, `la que abre es la más repetida en ${delata} de ${n}`);
  assert.ok(acierta / n <= azar / n + 0.02, `contar primeros números acierta ${(100 * acierta / n).toFixed(1)} %`);
});

// Auditoría (1 dic): cuatro textos admitían otro orden que un lector acepta (un «Allí», un «Así» o un «los dos» que también
// podían retomar otra oración). Se reescribió su última oración para que retome algo que solo dice la anterior.
test('los textos que admitían dos órdenes ya no están en el banco', () => {
  const todo = items.flatMap(it => it.o.map(o => o.t)).join(' ');
  for (const viejo of ['Allí los visitantes las miran desde lejos.', 'Así, cada mes leen más de cien niños.', 'Los dos pasan por el abra de La Raya.', 'Las dos se riegan con el mismo canal.'])
    assert.ok(!todo.includes(viejo), viejo);
});
