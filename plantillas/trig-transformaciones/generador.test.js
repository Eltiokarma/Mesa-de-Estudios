// Pruebas de «Transformaciones y series trigonométricas» (práctica): casos.json (elegidos aparte con el juez, que no usa el
// generador), un recálculo independiente en 600 problemas (juez.js: lee la pregunta como texto y la evalúa con Math.sin y
// Math.cos), fugas, tipos por idea, el recuadro «Datos» en 400 semillas, los colores de la unidad y la prueba del curso.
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
// Con letras (x) no hay «mayor» ni «menor»: solo se mide el extremo de las alternativas numéricas.
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => { const v = /[xαβ]/.test(a.texto) ? NaN : valor(a.texto); return Number.isFinite(v) ? v : NaN; } });

test('cada explicación de un error es corta y, si dice cuánto da su cuenta, es el valor de su alternativa', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const ex = a.error.explicacion;
      assert.ok(palabras(ex) <= 45, `semilla ${s}: explicación larga «${ex}»`);
      const m = /(?:^|\. )(?:Sumaste|Restaste|Multiplicaste|Dividiste)[^.]*?: ([^.=]*?) = ([^.]*?)\./.exec(ex) || /: ([^.:]*?) da ([^.]*?)\./.exec(ex);
      if (m) assert.ok(a.texto.includes(m[2].replace(/^unos /, '')) || m[2].includes(a.texto), `semilla ${s}: «${ex}» no da «${a.texto}»`);
    }
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto, pide = p._datos.pregunta.replace(/^(?:¿Cuánto vale |¿Qué (?:producto|suma|resta) es igual a |Simplifica E = )|[?.]$/g, '');
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!d.includes(`${pide} = ${ok}`) && !d.includes(`= ${ok},`) && !d.includes(`= ${ok}.`) || ok.length <= 3, `semilla ${s}: los datos traen la respuesta «${ok}»: ${d}`);
    }
  }
});

test('colores de la unidad: ángulos carmín, lo que se pide violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, v] of Object.entries(p.variables)) assert.equal({ ang: 'h', alt: 'o', avance: 'i', pide: 'f' }[k], v.color, `semilla ${s}: ${k} en ${v.color}`);
  }
});

test('prueba del curso: tt-01, tt-02, trf-01 y trf-02 no salen en la práctica', () => {
  const p = require('../../catalogo/pruebas/trigonometria.json');
  const items = [...(p.pares || []), ...(p.reserva || [])].filter(it => ['tt-01', 'tt-02', 'trf-01', 'trf-02'].includes(it.par));
  assert.equal(items.length, 4);
  const exprs = items.flatMap(it => ['A', 'B'].map(v => /(?:vale|expresión) (.*?)[?,]/.exec(it[v].enunciado)[1].replace(/\)\/\(/, ') / (')));
  for (let s = 0; s < 1500; s++) { const q = gen.generar(s)._datos.pregunta; for (const e of exprs) assert.ok(!q.includes(e), `semilla ${s}: «${q}» es un ítem de la prueba`); }
});

test('textos: sin decimales con punto, sin «1x» y sin «[object»', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = [plano(p.enunciado), plano(p.pregunta), p.datos.join(' '), plano(p.solucion), p.alternativas.map(a => a.texto + ' ' + (a.error ? a.error.explicacion : '')).join(' ')].join(' ');
    assert.ok(!/\d\.\d|\[object|(^|[^\d,])1x\b/.test(t), `semilla ${s}: ${t.slice(0, 160)}`);
  }
});
