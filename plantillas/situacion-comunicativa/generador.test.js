// Pruebas de «Situación comunicativa» (práctica de Texto y contexto): casos.json (calculados aparte), un recálculo por
// otro camino en 600 problemas, fugas de forma en letras y en palabras (la más larga, la más corta, la que más y la que
// menos repite el mensaje, la que trae un número, la que dice «no», la que trae una palabra absoluta), los tipos por
// idea, el recuadro «Datos» y las fechas de la idea 2. El recálculo no usa las funciones del generador: la clave de
// abajo (el juez) se escribió leyendo cada mensaje del banco (etapa 18, 23 dic).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: por ítem, un trozo que solo trae la respuesta defendible (sin puntuación, sin mayúsculas).
const CLAVE = {
  posta: 'enfermera lidia', ajedrez: 'juegan en ese club', perro: 'vecino del tercer', radio: 'su hija silvia',
  bodega: 'no dice cuándo', limpieza: 'jueves 11 dos días', danza: 'de 4º b que firman', campeonato: 'jueves 1 de octubre',
  licencia: 'señor alcalde y atentamente', cuaderno: 'me prestas tu cuaderno', alquiler: 'de tú con su hermano', entrenador: 'jugadoras con mucha confianza',
  'papel-hig': 'más papel', sencillo: 'no con billete', comida: 'los llama', tarde: 'ironía',
  // Segunda auditoría (23 dic): cuatro mensajes más por idea (decisión de la tarjeta e18-tyc), leídos uno por uno.
  terminal: 'viajan a arequipa', dictado: 'abuela paulina', tarjeta: 'ahijada de olga', pizarra: 'director salas',
  repartidor: 'miércoles 5 de agosto', libro: 'no dice dónde', gripe: 'viernes 13', cuota: 'sábado 21',
  cita: 'podría darle una cita', tia: 'informal tiita', agua: 'encargado del servicio', autorizacion: 'lo que piden',
  lluvia: 'le pide que recoja', jarabe: 'pidió saber', paraguas: 'ofrece caminar', olla: 'advierte',
};
const items = Object.values(gen.BANCO).flat();
const limpio = t => t.toLowerCase().replace(/[.,;:«»¿?¡!]/g, '').replace(/\s+/g, ' ');
const def = require('../../contenido/teoria/razonamiento-verbal/texto-y-contexto.js');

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

// Las fechas de la idea 2, rehechas aquí con Date (no usa el generador): el día de la semana y la cuenta.
test('fechas: los días de la semana de 2026 y las cuentas de «mañana», «pasado mañana» y «ayer»', () => {
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const dia = (m, d) => DIAS[new Date(Date.UTC(2026, m - 1, d)).getUTCDay()];
  const mas = (m, d, n) => { const f = new Date(Date.UTC(2026, m - 1, d + n)); return [f.getUTCMonth() + 1, f.getUTCDate()]; };
  assert.equal(dia(7, 8), 'miércoles'); assert.equal(dia(7, 11), 'sábado'); assert.equal(dia(7, 10), 'viernes');
  assert.equal(dia(6, 9), 'martes'); assert.deepEqual(mas(6, 9, 2), [6, 11]); assert.equal(dia(6, 11), 'jueves');
  assert.equal(dia(6, 10), 'miércoles'); assert.equal(dia(6, 15), 'lunes');
  assert.equal(dia(10, 2), 'viernes'); assert.deepEqual(mas(10, 2, -1), [10, 1]); assert.equal(dia(10, 1), 'jueves');
  assert.deepEqual(mas(10, 2, -2), [9, 30]); assert.equal(dia(9, 30), 'miércoles');
  assert.deepEqual(mas(7, 8, 3), [7, 11]);
  // Los cuatro mensajes nuevos de la idea 2 (segunda auditoría).
  assert.equal(dia(8, 3), 'lunes'); assert.equal(dia(8, 4), 'martes'); assert.deepEqual(mas(8, 3, 2), [8, 5]); assert.equal(dia(8, 5), 'miércoles');
  assert.deepEqual(mas(8, 4, 2), [8, 6]); assert.equal(dia(8, 6), 'jueves');
  assert.equal(dia(3, 12), 'jueves'); assert.equal(dia(3, 13), 'viernes'); assert.equal(dia(3, 14), 'sábado'); assert.equal(dia(3, 15), 'domingo');
  assert.equal(dia(11, 20), 'viernes'); assert.deepEqual(mas(11, 20, 1), [11, 21]); assert.equal(dia(11, 21), 'sábado'); assert.equal(dia(11, 19), 'jueves');
  assert.equal(dia(11, 22), 'domingo'); assert.deepEqual(mas(11, 22, 1), [11, 23]); assert.equal(dia(11, 23), 'lunes');
  const txt = JSON.stringify(gen.BANCO.deicticos);
  for (const s of ['miércoles 8 de julio', 'sábado 11 de julio', 'martes 9 de junio', 'jueves 11, dos días', 'miércoles 10 de junio', 'lunes 15 de junio', 'viernes 2 de octubre', 'jueves 1 de octubre', 'miércoles 30 de setiembre',
    'lunes 3 de agosto', 'miércoles 5 de agosto', 'jueves 6 de agosto', 'martes 4 de agosto', 'sábado 14 de marzo', 'jueves 12 de marzo', 'jueves 12 y el viernes 13 de marzo',
    'sábado 14 y el domingo 15 de marzo', 'viernes 20 de noviembre', 'sábado 21 de noviembre', 'jueves 19', 'domingo 22', 'lunes 23 de noviembre']) assert.ok(txt.includes(s), s);
});

test('cada idea tiene sus tipos, salen los dos niveles, todos los ítems y códigos distintos en cada problema', () => {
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
  assert.ok(ids.size >= 10, `pocos códigos (${ids.size})`);
});

test('ningún mensaje de la práctica repite uno de la teoría, y ninguno muestra «De:» ni «Para:» ni dice «Ilave»', () => {
  const fuente = require('node:fs').readFileSync(require.resolve('../../contenido/teoria/razonamiento-verbal/texto-y-contexto.js'), 'utf8');
  for (const it of items) {
    assert.ok(!fuente.includes(`'${it.nombre}'`), `«${it.nombre}» ya es un mensaje de la teoría`);
    const t = it.cuerpo.join(' ');
    assert.ok(!/(^|[^\p{L}])(De|Para):/u.test(t), it.id);
    assert.ok(!/Ilave/.test(JSON.stringify(it)), it.id);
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


// Auditoría (23 dic): tres trampas del banco chocaban con la unidad o con la gramática.
// «¿Tienes tu cuaderno?» es un pedido indirecto (idea 4: «¿Tiene sal?»), no puede ser la trampa literal; «traigan» es de
// ustedes y sirve con confianza o con distancia, no prueba el tú; «emisora» también nombra a una radio.
test('el banco no contradice a la unidad: sin «¿tienes…?» de trampa, sin «traigan» como prueba del trato, sin «emisora»', () => {
  for (const it of items) {
    for (const m of it.malas) assert.ok(!/¿\s*tienes?\b/i.test(m.t), `${it.id}: «${m.t}» es un pedido indirecto`);
    assert.ok(!/traigan/.test([it.porque, ...it.malas.map(m => m.por)].join(' ')), `${it.id}: «traigan» no marca el trato`);
    assert.ok(!/emisora/.test(it.pregunta), `${it.id}: «emisora» se confunde con una radio`);
  }
});

// Segunda auditoría (23 dic): «El viernes 10, si lo pegó el martes» era una trampa verdadera (el condicional se cumple:
// martes 7 + 3 días = viernes 10) y se podía defender. Una trampa no se escribe con «si…»: afirma el dato que inventa.
test('ninguna trampa es un condicional que se cumple («…, si lo pegó el martes»)', () => {
  for (const it of items) for (const m of it.malas) assert.ok(!/,\s*si\s/i.test(m.t), `${it.id}: «${m.t}»`);
});

// El nombre del mensaje no repite el comienzo de su cuerpo («Chat de 3.º C. Chat de 3.º C. Mensaje de…»).
test('el nombre de un mensaje no se repite al empezar su cuerpo', () => {
  for (const it of items) assert.ok(!it.cuerpo[0].startsWith(it.nombre), `${it.id}: «${it.nombre}» sale dos veces seguidas`);
});

// Revisor a ciegas de los 16 mensajes nuevos (23 dic). Cada cosa falla con la versión anterior.
test('revisor: sin trampas que dependen de cuándo se lee, sin «tiíta», y la versión que «solo cuenta» no es trampa de registro', () => {
  const todo = JSON.stringify(items);
  assert.ok(!/después de leer el mensaje'?"/.test(JSON.stringify(gen.BANCO.deicticos.find(i => i.id === 'cuota'))), 'cuota: «el día después de leer» es verdadero si se lee el viernes 20');
  assert.ok(/Bruno lo lee el domingo 22/.test(todo) && /Hasta el lunes 23 de noviembre/.test(todo));
  assert.ok(!/ti[ií]íta|tiíta/i.test(todo), '«tiita» va sin tilde');
  const cita = gen.BANCO.registro.find(i => i.id === 'cita');
  for (const m of cita.malas) assert.ok(!/le cuento que/.test(m.t), '«le cuento que mi papá está mal» es un pedido indirecto (idea 4)');
  for (const it of items) for (const m of it.malas) if (/¿ya\?/.test(m.t) && /^(Doctor|Señor)/.test(m.t)) assert.equal(m.f, 'calza', `${it.id}: la mezcla de registros va en su familia`);
  for (let s = 0; s < 300; s++) for (const a of gen.generar(s, { idea: 'deicticos' }).alternativas) if (a.error && /jueves 19/.test(a.texto)) assert.ok(!/^Es cierto que podría ser/.test(a.error.explicacion));
});
