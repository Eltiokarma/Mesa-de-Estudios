// Pruebas de «Identidades trigonométricas fundamentales» (práctica, Etapa 14): casos.json (calculados aparte con el juez
// propio, juez.js, que no usa el generador), un recálculo independiente en 600 problemas en el que una sola alternativa
// cumple y es la marcada (las condiciones se resuelven por barrido y bisección; las expresiones se comparan en 720
// ángulos; las igualdades se prueban en todo su dominio), fugas, tipos por idea, el recuadro «Datos», los colores de la
// unidad y los ítems de la prueba del curso fuera de la práctica.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { juez } = require('./juez.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

test('recálculo independiente en 600 problemas: una sola alternativa cumple, y es la marcada', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), preg = plano(p.pregunta), j = juez(preg);
    assert.ok(j, `semilla ${s}: el juez no sabe leer «${preg}»`);
    assert.equal(preg, p._datos.pregunta, `semilla ${s}: la pregunta que se ve no es la que se juzga`);
    const ok = p.alternativas.filter(a => j(a.texto));
    assert.equal(ok.length, 1, `semilla ${s} (${p._datos.tipo}): ${preg} → ${p.alternativas.map(a => a.texto).join(' ; ')}`);
    assert.ok(ok[0].correcta, `semilla ${s}: la que cumple no es la marcada`);
  }
});

test('casos.json: cada caso da la alternativa correcta calculada aparte', () => {
  assert.ok(casos.casos.length >= 15);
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
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^−?\d+(\/\d+)?$/.test(a.texto) ? Function(`return ${a.texto.replace('−', '-')}`)() : NaN) });

test('cada explicación: 25 palabras o menos y sin «Incorrecto», «Elegiste» ni «La correcta»', () => {
  for (let s = 0; s < 400; s++) for (const a of gen.generar(s).alternativas.filter(x => !x.correcta)) {
    const ex = a.error.explicacion;
    assert.ok(ex && palabras(ex) <= 25, `semilla ${s}: explicación «${ex}»`);
    assert.ok(!/^(Incorrecto|Elegiste|La correcta)/.test(ex), `semilla ${s}: «${ex}»`);
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      if (ok.length > 3) assert.ok(!d.includes(`= ${ok}`), `semilla ${s}: el dato «${d}» trae la respuesta ${ok}`);
    }
  }
});

test('colores de la unidad: x carmín; lo vertical naranja; lo horizontal turquesa; lo pedido violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.equal({ x: 'h', fv: 'o', fh: 'i', r: 'f' }[k], w.color, `semilla ${s}: ${k} en ${w.color}`);
  }
});

test('prueba del curso: tri-28 y tri-29 no salen en la práctica', () => {
  const p = require('../../catalogo/pruebas/trigonometria.json');
  const items = [...(p.pares || []), ...(p.reserva || [])].filter(it => it.par === 'tri-28' || it.par === 'tri-29');
  assert.equal(items.length, 2);
  const vistos = new Set();
  for (let s = 0; s < 1500; s++) vistos.add(plano(gen.generar(s).pregunta));
  for (const it of items) for (const v of ['A', 'B']) {
    const en = it[v].enunciado.replace(/ \(.*\)$/, '');
    for (const w of vistos) assert.ok(!w.includes(en) && !en.includes(w), `${it.par} ${v}: «${en}» sale en la práctica`);
  }
  // Ningún tipo pide la tangente desde una razón y el cuadrante, ni usa 3/5 o 5/7 como condición.
  for (const w of vistos) {
    assert.ok(!/cuadrante .*¿cuánto vale tan x\?$/.test(w), `«${w}»`);
    assert.ok(!/^Si sen x [+−] cos x = (3\/5|5\/7),/.test(w), `«${w}»`);
  }
});

// Auditoría (3 dic): al simplificar, la solución anota la restricción que de verdad tiene la expresión (el dominio no crece).
test('auditoría: «Simplifica» anota dónde vale', () => {
  const G = require('./generador.js'), Teoria = require('../../nucleo/teoria.js'), { expresion, def_ } = require('./juez.js');
  const COND = { 'sen x ≠ 0': [0, 180], 'cos x ≠ 0': [90, 270], 'sen x ≠ 0 y cos x ≠ 0': [0, 90, 180, 270] };
  let n = 0;
  for (let s = 0; s < 200; s++) {
    const p = G.generar(s, { tipo: 'reduce' }), m = /^Simplifica E = (.+)\.$/.exec(Teoria.plano(p.pregunta));
    if (!m) continue;
    const huecos = [0, 90, 180, 270].filter(g => !def_(expresion(m[1])(g)));
    const sol = Teoria.plano(p.solucion[p.solucion.length - 1]), k = Object.keys(COND).find(t => sol.endsWith(`con ${t}`));
    assert.ok(k, `«${m[1]}» no dice dónde vale: «${sol}»`); assert.deepEqual(COND[k], huecos, m[1]); n++;
  }
  assert.ok(n > 100);
});
