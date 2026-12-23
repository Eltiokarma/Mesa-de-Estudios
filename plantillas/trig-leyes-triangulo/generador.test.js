// Pruebas de «Leyes del triángulo oblicuángulo» (práctica): casos.json (elegidos aparte con el juez, que no usa el
// generador), un recálculo independiente en 600 problemas (juez.js: lee la pregunta como texto y la resuelve con Math.sin y
// Math.cos, el caso ambiguo por fuerza bruta y los rumbos desde el norte), fugas, tipos por idea, el recuadro «Datos», los
// colores de la unidad y la prueba del curso.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { juez, valor } = require('./juez.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

test('recálculo independiente en 600 problemas: el juez acepta una sola alternativa, la marcada', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), preg = plano(p.pregunta), j = juez(preg);
    assert.ok(j, `semilla ${s}: el juez no sabe leer «${preg}»`);
    const buenas = p.alternativas.filter(a => j(a.texto));
    assert.equal(buenas.length, 1, `semilla ${s} (${p._datos.tipo}): «${preg}»: ${p.alternativas.map(a => a.texto).join(' | ')}`);
    assert.ok(buenas[0].correcta, `semilla ${s}: la que calza no es la marcada`);
  }
});

test('recálculo por tipo: 150 problemas de cada uno de los 18 tipos', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 150; s++) {
    const p = gen.generar(s, { tipo }), j = juez(plano(p.pregunta));
    assert.ok(j, `${tipo} ${s}: el juez no sabe leer «${plano(p.pregunta)}»`);
    const buenas = p.alternativas.filter(a => j(a.texto));
    assert.ok(buenas.length === 1 && buenas[0].correcta, `${tipo} ${s}: «${plano(p.pregunta)}»: ${p.alternativas.map(a => a.texto).join(' | ')}`);
  }
});

test('casos.json: cada caso, elegido aparte, da la alternativa correcta que ve el alumno', () => {
  assert.ok(casos.casos.length >= 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(plano(p.pregunta), c.entrada.pregunta, `${c.semilla}: cambió la pregunta`);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `${c.semilla}: ${plano(p.pregunta)}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con los tres niveles', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 120; s++) { const p = gen.generar(s, { idea }); assert.ok(tipos.includes(p._datos.tipo), `${idea}: ${p._datos.tipo}`); vistos.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [1, 2, 3], idea);
  }
});

probarGenerador(gen, { semillas: 600 });
// Las respuestas con palabras (cuántos triángulos, qué ley, rumbos) no tienen «mayor» ni «menor».
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => valor(a.texto) });

test('cada explicación de un error es corta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(palabras(a.error.explicacion) <= 45, `semilla ${s}: explicación larga «${a.error.explicacion}»`);
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(ok.length <= 4 || !d.includes(`= ${ok}`), `semilla ${s}: los datos traen la respuesta «${ok}»: ${d}`);
    }
  }
});

test('colores de la unidad: ángulos carmín, a naranja, b turquesa; sin verde ni violeta', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, v] of Object.entries(p.variables)) assert.equal({ ang: 'h', a: 'o', b: 'i' }[k], v.color, `semilla ${s}: ${k} en ${v.color}`);
  }
});

test('prueba del curso: los datos de tri-09 y tri-10 no salen en la práctica', () => {
  const p = require('../../catalogo/pruebas/trigonometria.json');
  assert.equal((p.pares || []).filter(it => ['tri-09', 'tri-10'].includes(it.id || it.par)).length, 2);
  const fuera = [/A = 30°, b = 8 y a = 5\b/, /A = 30°, b = 6 y a = 5\b/, /b = 7, c = 15 y el ángulo A entre ellos mide 60°/, /b = 10, c = 16 y el ángulo A entre ellos mide 60°/];
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const q = gen.generar(s, { tipo })._datos.pregunta;
    for (const f of fuera) assert.ok(!f.test(q), `${tipo} ${s}: «${q}» es un ítem de la prueba`);
  }
});

test('textos: sin decimales con punto, sin «[object» y sin NaN', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = [plano(p.enunciado), plano(p.pregunta), p.datos.join(' '), plano(p.solucion), p.alternativas.map(a => a.texto + ' ' + (a.error ? a.error.explicacion : '')).join(' ')].join(' ');
    assert.ok(!/\d\.\d|\[object|NaN|undefined/.test(t), `semilla ${s}: ${t.slice(0, 160)}`);
  }
});

// Auditoría (etapa 18): con A = 53°, b = 15 y a = 20 el único triángulo es el 15-20-25, rectángulo en C, y la práctica
// lo daba por «Uno, no rectángulo». El juez solo mira el ángulo recto en B; aquí se mira también en C (a = b · tan A).
test('ca-cuantos: «Uno, no rectángulo» nunca es un triángulo rectángulo', () => {
  const SEN = { 30: 0.5, 37: 0.6, 53: 0.8 }, COS = { 30: Math.sqrt(3) / 2, 37: 0.8, 53: 0.6 };
  let vistos = 0;
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s, { tipo: 'ca-cuantos' }), m = /A = (\d+)°, b = (\d+) y a = ([\d,]+)\./.exec(plano(p.pregunta));
    assert.ok(m, `semilla ${s}: no leo «${plano(p.pregunta)}»`);
    if (p.alternativas.find(a => a.correcta).texto !== 'Uno, no rectángulo' || +m[1] > 90) continue;
    vistos++;
    const A = +m[1], b = +m[2], a = +m[3].replace(',', '.');
    assert.ok(Math.abs(a * COS[A] - b * SEN[A]) > 1e-9, `semilla ${s}: A = ${A}°, b = ${b}, a = ${a} es rectángulo en C`);
    assert.ok(Math.abs(a - b * SEN[A]) > 1e-9, `semilla ${s}: A = ${A}°, b = ${b}, a = ${a} es rectángulo en B`);
  }
  assert.ok(vistos > 100);
});
