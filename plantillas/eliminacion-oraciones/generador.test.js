// Pruebas de «Eliminación de oraciones»: casos.json (calculados aparte), un recálculo por otro camino en 600 problemas,
// fugas de forma, los tipos por idea y el recuadro «Datos». El recálculo no usa las funciones del generador: la clave de
// abajo (el juez) se escribió leyendo cada texto del banco tal como se muestra (2 dic, scratchpad e11/rv).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// Juez aparte: el número de la oración que sobra en cada ítem, leído en su texto.
const CLAVE = {
  ichu: 4, mercado: 2, chompas: 3, ajedrez: 5, panquinua: 2, campana: 2, puerto: 4, virtual: 5,
  huerto: 3, comedor: 2, parque: 4, tren: 3, vacunas: 4, huancaina: 3, tablets: 5, luz: 2,
  zorro: 2, botiquin: 4, dibujo: 3, oca: 4,
};

// Auditoría (2 dic): por qué no sobra cada oración que se queda, leída en el texto (una nota por ítem).
const NOTAS = {
  ichu: '1 qué es; 2 techos y sogas; 3 alimento de alpacas y llamas',
  mercado: '1 abre a las cinco; 3 qué llega («A esa hora»); 4 los puestos de comida',
  chompas: '1 quiénes tejen; 2 los ovillos; 4 las piezas («esos ovillos»); 5 cómo se unen',
  ajedrez: '1 cuándo se reúne; 2 qué enseñan los mayores; 3 el torneo mensual; 4 qué gana el ganador («El ganador»)',
  panquinua: '1 qué pan; 3 más proteína y por qué (dice más que la 2); 4 el precio',
  campana: '1 tres veces al día (dice más que la 2); 3 en qué momentos; 4 quién la toca',
  puerto: '1 lanchas a las islas desde Puno (dice más que la 4); 2 la primera; 3 el viaje a Taquile; 5 el viento',
  virtual: '1 cuántos libros; 2 cómo se entra; 3 en celular o computadora, sin descargar (dice más que la 5); 4 sin internet, no',
  huerto: '1 cosecha abundante (lo afirmado); 2 el riego; 4 contraste de la helada',
  comedor: '1 lunes a viernes (lo afirmado); 3 el precio; 4 el año pasado, otro momento',
  parque: '1 se inauguró (lo afirmado); 2 qué tiene; 3 contraste del tamaño; 5 quién lo cuida',
  tren: '1 tres veces por semana (lo afirmado); 2 duración; 4 La Raya; 5 cambios en lluvias',
  vacunas: '1 martes y jueves, niños (dice más que la 4); 2 con fiebre esperan; 3 avisar («Por eso»)',
  huancaina: '1 sancochar papas; 2 la salsa; 4 cómo se sirve («Esa salsa»)',
  tablets: '1 presta tablets; 2 dos horas, dentro de la sala (lo afirmado); 3 menores con adulto; 4 qué se deja',
  luz: '1 poca luz cansa y da dolor de cabeza (dice más que la 2); 3 dónde leer («Por eso»); 4 el caso del escritorio; 5 de noche',
  zorro: '1 qué caza y cuándo; 3 dónde duerme; 4 su oído',
  botiquin: '1 dónde está y qué tiene (dice más que la 4); 2 quién da pastillas; 3 quién sabe de la llave',
  dibujo: '1 cierra el viernes 20 (lo afirmado, y la 2 lo confirma); 2 un dibujo por alumno («ese día»); 4 el tema; 5 el color',
  oca: '1 cuándo se cosecha; 2 el sol; 3 para qué («Así»); 5 otro modo de comerla',
};
const items = Object.values(gen.BANCO).flat();

test('los ids del banco no se repiten, y el juez conoce cada ítem', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const it of items) assert.ok(CLAVE[it.id], `el juez no conoce ${it.id}`);
  assert.equal(Object.keys(CLAVE).length, items.length);
});

function recalcular(p) {
  const b = p.alternativas.filter(a => a.texto === `Oración ${CLAVE[p._datos.item]}`);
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
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ['impertinencia', 'redundancia', 'incompatibilidad', 'tapar-y-releer', 'sin-criterio']);
  const ids = new Set(), niveles = new Set(), vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    assert.equal(p._datos.idea, idea);
    assert.ok(gen.TIPOS_POR_IDEA[idea].includes(p._datos.tipo));
    assert.equal(p.alternativas.length, p._datos.nivel === 3 ? 5 : 4);
    assert.equal(new Set(p._datos.codigos).size, p._datos.codigos.length, `${idea} ${s}: códigos repetidos`);
    assert.deepEqual(p.alternativas.map(a => a.texto), p.alternativas.map((_, k) => `Oración ${k + 1}`), 'en el orden de las oraciones');
    niveles.add(p._datos.nivel); vistos.add(p._datos.item);
    for (const a of p.alternativas) if (a.error) ids.add(a.error.id);
  }
  assert.deepEqual([...niveles].sort(), [2, 3]);
  for (const it of items) assert.ok(vistos.has(it.id), `no sale ${it.id}`);
  const codigos = require('../../contenido/razonamiento-verbal/codigos.json');
  for (const id of ids) assert.ok(codigos[id], `${id} no está en codigos.json`);
  assert.ok(ids.size >= 9, `pocos códigos (${ids.size})`);
});

test('Datos: de 1 a 6 líneas de 22 palabras o menos, sin la respuesta ni consejos; la pregunta dice el criterio salvo sin criterio', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|No olvides)/.test(l), l);
      assert.ok(!/Oración \d/.test(l), `semilla ${s}: «${l}» trae una oración`);
    }
    assert.equal(/se debe eliminar\?$/.test(p.pregunta.join(' ')), p._datos.idea === 'sin-criterio');
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, y sin «_» ni «^» crudos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(/^(Bien|Es cierto)/.test(a.error.explicacion), a.error.explicacion);
    assert.ok(!/[_^]/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas])));
  }
});

// Fugas de forma (auditoría de Plan de redacción, 1 dic): la que sobra no se adivina por ser la más corta o la más
// larga, por repetir o no las palabras del título, por parecerse a otra, ni por su lugar.
test('la que sobra no se adivina sin leer: largo, palabras del título, parecido con otra ni lugar (banco entero)', () => {
  const fuga = require('./fugas.js');
  const r = fuga(items.map(it => ({ t: it.titulo, o: it.o.map(x => x.t), s: CLAVE[it.id] })));
  for (const [k, v] of Object.entries(r)) if (k !== 'azar') assert.ok(v <= r.azar + 0.15, `${k}: ${(100 * v).toFixed(0)} % contra ${(100 * r.azar).toFixed(0)} % al azar`);
});

test('juez aparte: cada ítem trae su nota, que nombra cada oración que se queda y no la que sobra', () => {
  const nums = n => [...n.matchAll(/(?:^|; )(\d) /g)].map(m => +m[1]);
  for (const it of items) assert.deepEqual(nums(NOTAS[it.id] || ''), it.o.map(x => x.n).filter(n => n !== CLAVE[it.id]), it.id);
});

// Auditoría (2 dic): ítems que admitían una segunda respuesta o un enlace sin sentido.
test('relecturas del auditor: el banco queda con una sola oración defendible por ítem', () => {
  const de = id => items.find(i => i.id === id);
  assert.equal(de('oca').titulo, 'La oca', 'con «La cosecha de la oca», la 5 (la mazamorra) también se salía del título');
  assert.match(de('panquinua').o[2].t, /porque la quinua es rica en ella/, 'la 3 dice más que la 2');
  assert.match(de('dibujo').o[1].t, /^Hasta ese día/, 'otra oración confirma el viernes 20');
  assert.ok(!/^Por ejemplo/.test(de('ajedrez').o[1].t), '«Por ejemplo» sin idea general que ejemplificar');
});
