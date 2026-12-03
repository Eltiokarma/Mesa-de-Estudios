// Pruebas de «El texto y sus tipos» (práctica): casos.json (calculados aparte), un recálculo por otro camino en 600
// problemas, fugas de forma, los tipos por idea y el recuadro «Datos». El recálculo no usa las funciones del generador:
// la clave de abajo (el juez) se escribió leyendo cada texto del banco tal como se muestra (3 dic, scratchpad e12/rv).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: la respuesta de cada ítem, leída en su texto. Idea 1: funciona, sueltas o sin situación. Ideas 2 y 4: el
// tipo. Idea 3: la oración donde el autor toma partido (0, ninguna). Idea 5: el número (desde 0) de la pregunta que
// responde la hoja: la única del nivel que se pide.
const CLAVE = {
  venta: 'ok', partido: 'ok', padres: 'suelto', fiesta: 'suelto', bus: 'sinsit', julio: 'sinsit',
  perro: 'narr', plaza: 'desc', quinua: 'expo', tachos: 'arg', cosecha: 'narr', poncho: 'desc', nevados: 'expo', deporte: 'arg',
  techo: 2, truchas: 0, recreo: 1, cometas: 3, bebedero: 3, pututo: 0, buses: 1, feria: 4,
  bancas: 'arg', lancha: 'narr', trucha: 'expo', adobe: 'desc', cancha: 'arg', apagon: 'narr', ichu: 'expo', tienda: 'desc',
  lentes: 3, ceramica: 2, comedor: 2, carrera: 0,
};
// Por qué no es de otro tipo cada texto de las ideas 2 a 4 (nota del juez, al leerlo).
const NOTAS = {
  perro: 'tres sucesos en orden: se escapa, lo busca, lo encuentra', plaza: 'tres rasgos de una plaza concreta, nada pasa',
  quinua: 'qué es la quinua, dónde crece y cómo se prepara, en general', tachos: '«debería» propone; la 2 y la 3 lo apoyan',
  cosecha: 'siembra, riega, cosecha: sucesos', poncho: 'rasgos de un poncho concreto', nevados: 'qué es un nevado y qué da, en general',
  deporte: '«tendrían que» propone; lo demás lo apoya', bancas: 'la historia de la abuela apoya el pedido de la 3',
  lancha: 'el relato empieza y termina; la 2 lo detiene', trucha: 'explica; lo de Juan es un ejemplo', adobe: 'muestra la casa; la 3 explica un rasgo',
  cancha: 'el partido suspendido y el barro apoyan el pedido de la 4', apagon: 'el relato de la noche; la 2 describe la calle',
  ichu: 'explica qué es el ichu; lo de Mazocruz es un ejemplo', tienda: 'muestra la tienda; la 4 es un dato suelto',
};
const OP1 = { ok: 'Sí: en su lugar se entiende completo', suelto: 'No: sus oraciones no tratan de lo mismo', sinsit: 'No: falta saber quién, para quién o cuándo' };
const TIPO = { narr: 'Narrativo', desc: 'Descriptivo', expo: 'Expositivo', arg: 'Argumentativo' };
const items = Object.values(gen.BANCO).flat();

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) assert.ok(CLAVE[it.id] !== undefined, `el juez no conoce ${it.id}`);
  assert.equal(Object.keys(CLAVE).length, items.length);
});

// La respuesta esperada de un problema, con la clave del juez y el texto que se muestra (no las funciones del generador).
function esperada(p) {
  const [id, j] = String(p._datos.item).split('#'), k = CLAVE[id], it = items.find(x => x.id === id);
  if (p._datos.idea === 'normas-textualidad') return OP1[k];
  if (p._datos.idea === 'explicar-o-defender') return k ? `En la ${k}` : 'Ninguna';
  if (p._datos.idea === 'niveles') return it.q[k].t;
  return p._datos.nivel === 3 ? it.alts[k] : TIPO[k];
}
function recalcular(p) {
  const b = p.alternativas.filter(a => a.texto === esperada(p));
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
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['normas-textualidad', 'proposito', 'explicar-o-defender', 'tipo-dominante', 'niveles']);
  const ids = new Set(), niveles = new Set(), vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.equal(new Set(p._datos.codigos).size, p._datos.codigos.length, `${idea} ${s}: códigos repetidos`);
    niveles.add(p._datos.nivel); vistos.add(String(p._datos.item).split('#')[0]);
    for (const a of p.alternativas) if (a.error) ids.add(a.error.id);
  }
  assert.deepEqual([...niveles].sort(), [2, 3]);
  for (const it of items) assert.ok(vistos.has(it.id), `no sale ${it.id}`);
  const codigos = require('../../contenido/razonamiento-verbal/codigos.json');
  for (const id of ids) assert.ok(codigos[id], `${id} no está en codigos.json`);
  assert.ok(ids.size >= 15, `pocos códigos (${ids.size})`);
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      if (c.length > 12 && !l.startsWith(`${c}:`)) assert.ok(!l.includes(c), `semilla ${s}: los datos traen «${c}»`);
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

// Fugas de forma (auditorías de Plan de redacción y Eliminación): la correcta no se adivina por ser la más larga, la
// más corta, la primera ni la última de su lista.
test('la correcta no se adivina sin leer: la más larga, la más corta, la primera ni la última (azar + 15 puntos)', () => {
  const r = { larga: 0, corta: 0, primera: 0, ultima: 0, azar: 0 }, N = 2000;
  const esp = (v, m) => { const arg = v.map((x, i) => (x === m ? i : -1)).filter(i => i >= 0); return arg; };
  for (let s = 0; s < N; s++) {
    const p = gen.generar(s), L = p.alternativas.map(a => a.texto.length), k = p.alternativas.findIndex(a => a.correcta);
    const lg = esp(L, Math.max(...L)), ct = esp(L, Math.min(...L));
    r.larga += lg.includes(k) ? 1 / lg.length : 0; r.corta += ct.includes(k) ? 1 / ct.length : 0;
    r.primera += k === 0 ? 1 : 0; r.ultima += k === p.alternativas.length - 1 ? 1 : 0; r.azar += 1 / p.alternativas.length;
  }
  for (const k of Object.keys(r)) r[k] /= N;
  for (const [k, v] of Object.entries(r)) if (k !== 'azar') assert.ok(v <= r.azar + 0.15, `${k}: ${(100 * v).toFixed(0)} % contra ${(100 * r.azar).toFixed(0)} % al azar`);
});

test('juez aparte: los textos de las ideas 2 y 4 traen su nota, y cada nota existe para un ítem', () => {
  for (const it of [...gen.BANCO.proposito, ...gen.BANCO['tipo-dominante']]) assert.ok(NOTAS[it.id], `sin nota: ${it.id}`);
  for (const id of Object.keys(NOTAS)) assert.ok(items.some(i => i.id === id), id);
});

// Auditoría del 3 dic. (1) En las hojas «El texto es, fundamentalmente,», la frase que más palabras comparte con el texto
// acertaba el 62 % (azar 20 %); ahora, no más que el azar + 10 puntos. (2) En «¿En qué oración toma partido el autor?»
// las alternativas van en orden fijo con «Ninguna» al final: la última no acierta más que el azar + 10 puntos (antes,
// 2 de 4 textos de tres oraciones respondían «Ninguna»). (3) «Las cometas» decía «Ese mes es bueno», que se lee como
// una valoración: ahora la única que toma partido es la 3.
test('fugas: la frase que más repite el texto y la última alternativa de «toma partido» no pasan del azar + 10', () => {
  const VACIAS = new Set('el la los las de del en y a que un una se es no si por con su sus al lo para o como mas'.split(' '));
  const pal = s => (s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-zñ0-9]+/g) || []).filter(w => !VACIAS.has(w));
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : String(x));
  let rep = 0, nRep = 0, azRep = 0, ult = 0, nUlt = 0, azUlt = 0;
  for (const idea of ['proposito', 'tipo-dominante', 'explicar-o-defender']) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea }), ops = p.alternativas.map(a => plano(a.texto)), ci = p.alternativas.findIndex(a => !a.error);
      if (idea === 'explicar-o-defender') { if (vistos.has(p._datos.item)) continue; vistos.add(p._datos.item); nUlt++; ult += ci === ops.length - 1 ? 1 : 0; azUlt += 1 / ops.length; continue; }
      if (ops.length !== 5 || vistos.has(p._datos.item)) continue;
      vistos.add(p._datos.item);
      const tw = new Set(pal(plano(p.enunciado) + ' ' + plano(p.pregunta))), n = ops.map(o => pal(o).filter(w => tw.has(w)).length), m = Math.max(...n);
      const top = ops.flatMap((_, j) => (n[j] === m ? [j] : []));
      nRep++; rep += top.includes(ci) ? 1 / top.length : 0; azRep += 0.2;
    }
  }
  assert.equal(nRep, 8); assert.equal(nUlt, 8);
  assert.ok(rep / nRep <= azRep / nRep + 0.1, `la que más repite acierta ${(100 * rep / nRep).toFixed(0)} %`);
  assert.ok(ult / nUlt <= azUlt / nUlt + 0.1, `la última acierta ${(100 * ult / nUlt).toFixed(0)} %`);
});
