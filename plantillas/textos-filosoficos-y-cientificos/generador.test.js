// Pruebas de «Textos filosóficos y científicos» (práctica): casos.json (calculados aparte), un recálculo por otro camino en 600 problemas,
// fugas de forma (la más larga, la más corta, en letras y en palabras, la que más y la que menos repite el texto, la que
// trae conector y las marcas propias de la unidad: la que duda, «no se sabe» o «nada», la que niega, la puntuación,
// «igual»), los tipos por idea y el recuadro «Datos». El recálculo no usa las funciones del generador: la clave de abajo
// (el juez) se escribió leyendo cada texto del banco: lo que solo dice la respuesta defendible (etapa 19, 23 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  heladas: 'noches de helada que antes', colibries: 'más visitas', puquio: 'si fue por la tala', fibra: 'por alpaca', maiz: 'mejor momento', sapos: 'turbia aleja',
  tutoria: 'los que fueron', compost: 'hizo pesar', desayuno: 'una sola cosa', lentes: 'ayudaron', cancha: 'menos robos allí', frijoles: 'misma luz',
  pobre: 'es pobre aunque', vecino: 'comparte con otros', fiesta: 'que es una fiesta', campeon: 'se supera', regalo: 'le hizo un regalo', justo: 'llamar injusto',
  papa: 'aguada', tarde: 'desmiente a la tutora', perro: 'perro viejo que ladra', horno: 'fuera de la regla', cerro: 'sin lluvia', ajedrez: 'usar en contra',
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
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['texto-cientifico', 'metodo', 'texto-filosofico', 'contraejemplo']);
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

// Fugas de forma, en total (2000 semillas): la primera y la última, además de las de letras y repetición.
test('la correcta no se adivina sin leer: la más larga, la más corta, la que más repite el texto, la primera ni la última (azar + 10 puntos)', () => {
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
  for (const [k, v] of Object.entries(r)) if (k !== 'azar') assert.ok(v <= r.azar + 0.1, `${k}: ${(100 * v).toFixed(0)} % contra ${(100 * r.azar).toFixed(0)} % al azar`);
});

// Fugas por idea (auditoría del 3 dic): cada regla de forma acierta entre el azar − 10 y el azar + 10 puntos. Al
// revés también es fuga: si «la que más repite» nunca acierta, descartarla ayuda sin leer. Las marcas propias de la
// unidad son las mismas que mide la prueba de la teoría.
test('por idea, ninguna regla de forma acierta más que el azar + 10 puntos ni menos que el azar − 10', () => {
  const VACIAS = new Set('el la los las un una unos unas de del a al en y o que se su sus con por para es no lo le como pero'.split(' '));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w && !VACIAS.has(w));
  const CON = /(^|[^\p{L}])(aunque|porque|como|pero|pese|sin embargo|aun así|por eso|salvo|si|luego|después|primero|tras|mientras|cuando)($|[^\p{L}])/iu;
  const MARCAS = {
    conector: CON,
    'que duda': /podr|probab|quiz|tal vez|no se sabe|no se puede|depende|puede ser|pudo|pudieron/i,
    '«no se sabe» o «nada»': /no se sabe|no se puede|(^|[^\p{L}])nada($|[^\p{L}])/iu,
    'que niega': /(^|[^\p{L}])(no|ni|sin|tampoco)($|[^\p{L}])/iu,
    'que trae coma o dos puntos': /[:,;]/,
    '«igual»': /igual/i,
  };
  const top = (v, m, k) => { const g = v.flatMap((x, i) => (x === m ? [i] : [])); return g.includes(k) ? 1 / g.length : 0; };
  const grupo = (ops, re, k) => { const g = ops.flatMap((o, j) => (re.test(o) ? [j] : [])); return !g.length || g.length === ops.length ? 1 / ops.length : g.includes(k) ? 1 / g.length : 0; };
  const N = 1500;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const r = { larga: 0, corta: 0, 'larga en palabras': 0, 'corta en palabras': 0, 'más repite': 0, 'menos repite': 0 };
    for (const m of Object.keys(MARCAS)) r[m] = 0;
    let azar = 0;
    for (let s = 0; s < N; s++) {
      const p = gen.generar(s, { idea }), ops = p.alternativas.map(a => a.texto), k = p.alternativas.findIndex(a => a.correcta);
      const L = ops.map(o => o.length), W = ops.map(o => (o.match(/[\p{L}\p{N}]+/gu) || []).length), tx = new Set(norm(p.enunciado.join(' ')));
      const Rp = ops.map(o => { const w = norm(o); return w.filter(y => tx.has(y)).length / Math.max(1, w.length); });
      r.larga += top(L, Math.max(...L), k); r.corta += top(L, Math.min(...L), k);
      // En palabras también (auditoría del 3 dic: en letras quedaba bien y en palabras la más larga acertaba el 2 %).
      r['larga en palabras'] += top(W, Math.max(...W), k); r['corta en palabras'] += top(W, Math.min(...W), k);
      r['más repite'] += top(Rp, Math.max(...Rp), k); r['menos repite'] += top(Rp, Math.min(...Rp), k);
      for (const [m, re] of Object.entries(MARCAS)) r[m] += grupo(ops, re, k);
      azar += 1 / ops.length;
    }
    azar /= N;
    for (const [n, v] of Object.entries(r)) {
      const p = v / N;
      if (process.env.FUGAS) console.log(`FUGA ${idea} | ${n} | ${(100 * p).toFixed(0)} | azar ${(100 * azar).toFixed(0)}`);
      // Con seis textos por idea (10 dic, cierre del constructor) se exige la vara de siempre: azar ± 10 puntos.
      assert.ok(p <= azar + 0.1, `${idea}: «la ${n}» acierta ${(100 * p).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %)`);
      assert.ok(p >= azar - 0.1, `${idea}: «la ${n}» acierta solo ${(100 * p).toFixed(0)} % (azar ${(100 * azar).toFixed(0)} %): descartarla ayuda sin leer`);
    }
  }
});

// Auditoría y lector en frío (cierre delegado, 3 dic).
test('auditoría: ninguna explicación de una trampa lleva dos «pero», y «Ilave» no sale (con la letra de la app se lee «llave»)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(!/Ilave/.test(JSON.stringify(p)), `${s}: Ilave`);
    for (const a of p.alternativas) if (a.error) assert.ok(!/(^|[^\p{L}])pero($|[^\p{L}])[^.]*(^|[^\p{L}])pero($|[^\p{L}])/u.test(a.error.explicacion), a.error.explicacion);
  }
});

// Auditoría del 23 dic: el comienzo de cada explicación calza con su alternativa y el porqué no lo repite.
test('auditoría: las explicaciones no repiten su comienzo y el de «confirma» no es falso', () => {
  for (let s = 0; s < 600; s++) {
    for (const a of gen.generar(`aud-${s}`).alternativas.filter(x => x.error)) {
      const t = a.error.explicacion;
      assert.ok(!/puede pasar en la vida, pero eso puede/.test(t), t);
      assert.ok(!/podría ser un caso, pero eso sería un caso/.test(t), t);
      assert.ok(!/^Es cierto que ese caso encaja/.test(t), t);
    }
  }
  const tutora = gen.BANCO.contraejemplo.find(i => i.id === 'tarde').malas.find(m => m.f === 'conf');
  assert.equal(tutora.abre, 'Bien que miraste el caso de Ana', 'Ana sí va en contra: el comienzo de la familia sería falso');
});
