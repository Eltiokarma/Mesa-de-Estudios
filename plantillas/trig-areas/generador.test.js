// Pruebas de «Áreas y líneas notables» (práctica): casos.json (elegidos aparte con el juez, que no usa el generador), un
// recálculo independiente en 600 problemas (juez.js: lee la pregunta como texto, arma la figura con coordenadas y la mide),
// fugas, tipos por idea, el recuadro «Datos» en 400 semillas, los colores de la unidad, la copia de los casos de la unidad
// y la prueba del curso.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { juez, valor } = require('./juez.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;

test('recálculo independiente en 600 problemas: el juez acepta una sola alternativa, la marcada', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), preg = plano(p.pregunta), j = juez(preg);
    assert.equal(preg, p._datos.pregunta);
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
// Los ángulos (con «°» o «Solo …») no son longitudes: el extremo se mide solo entre valores numéricos.
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => { const v = /°/.test(a.texto) ? NaN : valor(a.texto); return Number.isFinite(v) ? v : NaN; } });

test('cada explicación de un error es corta y no da la respuesta correcta', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const ex = a.error.explicacion;
      assert.ok(palabras(ex) <= 45, `semilla ${s}: explicación larga «${ex}»`);
      assert.ok(!ex.includes(`= ${ok}`), `semilla ${s}: «${ex}» da la respuesta ${ok}`);
    }
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!d.includes(`= ${ok}`) || ok.length <= 3, `semilla ${s}: los datos traen la respuesta «${ok}»: ${d}`);
    }
  }
});

test('colores de la unidad: ángulos carmín, lados turquesa, alturas y radios naranja, área violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, v] of Object.entries(p.variables)) assert.equal({ ang: 'h', lado: 'i', largo: 'o', area: 'f' }[k], v.color, `semilla ${s}: ${k} en ${v.color}`);
  }
});

test('los casos son los de «Ahora tú» de la unidad, copiados al día', () => {
  const u = fs.readFileSync(path.join(__dirname, '../../contenido/teoria/trigonometria/areas-y-lineas-notables.js'), 'utf8');
  const g = fs.readFileSync(path.join(__dirname, 'generador.js'), 'utf8');
  const tramo = (src, a, b) => src.slice(src.indexOf('\n', src.indexOf(a)) + 1, src.indexOf(b));
  const copia = tramo(g, '>>> COPIADO DE LA UNIDAD', '// <<< FIN DE LO COPIADO');
  assert.ok(copia.includes(tramo(u, '// <<CASOS', '// CASOS>>')), 'las ayudas de la unidad cambiaron');
  for (let k = 1; k <= 5; k++) assert.ok(copia.includes(tramo(u, `// <<CASO${k}`, `// CASO${k}>>`)), `los casos de la idea ${k} cambiaron`);
});

test('prueba del curso: arl-01 y arl-02 no salen en la práctica', () => {
  const pr = require('../../catalogo/pruebas/trigonometria.json');
  const items = [...(pr.pares || []), ...(pr.reserva || [])].filter(it => /^arl-/.test(it.par));
  assert.equal(items.length, 2);
  const firmas = items.flatMap(it => ['A', 'B'].map(f => (it[f].enunciado.match(/\d+/g) || []).join(',')));
  for (let s = 0; s < 1500; s++) {
    const q = gen.generar(s)._datos.pregunta, f = (q.match(/\d+/g) || []).join(',');
    assert.ok(!firmas.includes(f), `semilla ${s}: «${q}» usa los datos de un ítem de la prueba`);
  }
});

test('textos: sin decimales con punto, sin «1x» y sin «[object» o «undefined»', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = [plano(p.enunciado), plano(p.pregunta), p.datos.join(' '), plano(p.solucion), p.alternativas.map(a => a.texto + ' ' + (a.error ? a.error.explicacion : '')).join(' ')].join(' ');
    assert.ok(!/\d\.\d|\[object|undefined|NaN|(^|[^\d,])1x\b/.test(t), `semilla ${s}: ${t.slice(0, 160)}`);
  }
});
