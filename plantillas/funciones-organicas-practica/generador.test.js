// Pruebas de «Funciones orgánicas» (funciones-organicas-practica). En 400 semillas por idea, cada respuesta se rehace
// aparte: un lector de fórmulas semidesarrolladas y otro de nombres escritos aquí (grafos de átomos con todos los H),
// sin usar el motor. Se comprueban valencias, familia por vecinos, clase de alcohol y amina, isomería y nombres.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const M = require('./motor.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const L = require('./lector-prueba.js');
const { leer, valencias, fm, canon, grupos, familia, deNombre, cuenta } = L;

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const FAM = { alcohol: 'Alcohol', fenol: 'Fenol', eter: 'Éter', aldehido: 'Aldehído', cetona: 'Cetona', acido: 'Ácido carboxílico', ester: 'Éster', amina: 'Amina', amida: 'Amida', nitrilo: 'Nitrilo' };
const CLASE = ['', 'primario', 'secundario', 'terciario'];
const lee = s => { const m = leer(s); valencias(m); return m; };
const mismo = (a, b) => canon(lee(a)) === canon(lee(b));
const relacion = (a, b) => {
  const A = lee(a), B = lee(b);
  if (fm(A) !== fm(B)) return 'No son isómeros';
  if (canon(A) === canon(B)) return 'Son el mismo compuesto';
  const fa = familia(A), fb = familia(B);
  if (fa !== fb) return 'Isómeros de función';
  return L.esqueleto(A) === L.esqueleto(B) ? 'Isómeros de posición' : 'Isómeros de cadena';
};
function esperado(p) {
  const d = p._datos, bien = p.alternativas.find(a => a.correcta).texto, malas = p.alternativas.filter(a => !a.correcta).map(a => a.texto);
  const unica = f => { assert.ok(malas.every(x => !f(x)), `otra alternativa también vale: ${plano(p.enunciado)} | ${malas.filter(f).join(' | ')}`); assert.ok(f(bien), `la marcada no vale: ${bien}`); return bien; };
  switch (d.tipo) {
    case 'familia-oxigeno': case 'cual-carbonilo': case 'acido-o-ester': case 'familia-nitrogeno': return FAM[familia(lee(d.s))];
    case 'clase-alcohol': return `Alcohol ${CLASE[L.clase(lee(d.s), 'O')]}`;
    case 'clase-amina': return `Amina ${CLASE[L.clase(lee(d.s), 'N')].replace(/o$/, 'a')}`;
    case 'cuenta-o': { const g = grupos(lee(d.s)); return `alcohol: ${g.alcohol} · fenol: ${g.fenol} · éter: ${g.eter}`; }
    case 'cuenta-n': { const g = grupos(lee(d.s)); return `amina: ${g.amina} · amida: ${g.amida} · nitrilo: ${g.nitrilo}`; }
    case 'formula-de-nombre': { const meta = canon(deNombre(d.nom)); return unica(t => canon(lee(t)) === meta); }
    case 'molecular-carbonilo': return fm(deNombre(plano(p.enunciado).match(/Se trata de (.+)\./)[1]));
    case 'nombre-ester': { const t = plano(p.enunciado).match(/El (ácido \S+) reacciona con (\S+) en medio/); const prod = L.esterificar(deNombre(t[1]), deNombre(t[2])); return unica(x => { try { return canon(deNombre(x)) === canon(prod); } catch (e) { return false; } }); }
    case 'partes-ester': { const meta = canon(lee(d.s)); return unica(x => { const [a, b] = x.split(' y '); return canon(L.esterificar(deNombre(a), deNombre(b))) === meta; }); }
    case 'par-isomeros': return unica(t => relacion(...t.split('  y  ')) === 'Isómeros de función');
    case 'tipo-isomeria': return relacion(d.a, d.b);
    case 'isomero-de': return unica(t => relacion(d.x, t) === 'Isómeros de función');
    case 'nombre-alcohol': case 'nombre-funcion': case 'nombre-ramificado': { const meta = canon(lee(d.s)); return unica(x => { try { const n = deNombre(x); return canon(n) === meta && L.localizadorBien(x); } catch (e) { return false; } }); }
  }
  throw new Error(d.tipo);
}
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1800 });

test('el lector propio: valencias, familias y nombres de control', () => {
  for (const [s, f] of [['CH₃–CH₂–OH', 'alcohol'], ['CH₃–O–CH₃', 'eter'], ['C₆H₅–OH', 'fenol'], ['C₆H₅–CH₂–OH', 'alcohol'], ['C₆H₁₁–OH', 'alcohol'], ['H–CHO', 'aldehido'], ['CH₃–CO–CH₃', 'cetona'], ['H–COOH', 'acido'],
    ['H–COO–CH₃', 'ester'], ['CH₃–NH₂', 'amina'], ['H–CONH₂', 'amida'], ['CH₃–C≡N', 'nitrilo']]) assert.equal(familia(lee(s)), f, s);
  assert.equal(fm(lee('C₆H₅–CH₂–OH')), 'C₇H₈O');
  assert.equal(canon(lee('CH₃–CH(OH)–CH₃')), canon(deNombre('propan-2-ol')));
  assert.notEqual(canon(lee('CH₃–CH₂–CH₂–OH')), canon(deNombre('propan-2-ol')));
});
test('por idea: 400 semillas con la respuesta rehecha y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(esperado(p), p.respuesta.valor, `${idea} ${s}`); }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort());
  }
});
test('todas las fórmulas de las listas del motor cumplen las valencias y su familia', () => {
  for (const l of [M.OXI, M.CARB, M.AE, M.NIT]) for (const [s, f] of [...l.ahoraTu, ...l.resuelve]) assert.equal(familia(lee(s)), f, s);
  for (const [s, n] of [...M.CLASE.ahoraTu, ...M.CLASE.resuelve]) assert.equal(L.clase(lee(s), 'O'), n, s);
  for (const [s, n] of [...M.AMINAS.ahoraTu, ...M.AMINAS.resuelve]) assert.equal(L.clase(lee(s), 'N'), n, s);
  for (const [s, a, f, e] of [...M.VARIOS_O.ahoraTu, ...M.VARIOS_O.resuelve]) { const g = grupos(lee(s)); assert.deepEqual([g.alcohol, g.fenol, g.eter], [a, f, e], s); }
  for (const [s, a, d, c] of [...M.VARIOS_N.ahoraTu, ...M.VARIOS_N.resuelve]) { const g = grupos(lee(s)); assert.deepEqual([g.amina, g.amida, g.nitrilo], [a, d, c], s); }
  for (const [s, n] of [...M.RAMAS.ahoraTu, ...M.RAMAS.resuelve]) assert.equal(canon(lee(s)), canon(deNombre(n)), n);
  for (const [a, b] of [...M.FUNC.ahoraTu, ...M.FUNC.resuelve, ...M.DE.ahoraTu, ...M.DE.resuelve]) assert.equal(relacion(a, b), 'Isómeros de función', `${a} ${b}`);
});
test('el dibujo tiene los mismos C, H, O y N que la fórmula', () => {
  for (let s = 0; s < 1200; s++) {
    const d = gen.generar(s)._datos; if (!d.dibuja) continue;
    const c = M.atomos(d.dibuja), m = lee(d.dibuja);
    for (const el of 'CHON') assert.equal(c[el], cuenta(m, el), `${d.dibuja} ${el}`);
  }
});
test('las listas de «Así se resuelve» no repiten ningún caso de «Ahora tú»', () => {
  for (const tipos of Object.values(gen.TIPOS_POR_IDEA)) for (const tipo of tipos) {
    const enun = b => new Set(Array.from({ length: 300 }, (_, s) => { const o = M.construir(tipo, M.crear(`t${s}`), b); return `${o.enunciado.join('')}${o.pregunta.join('')}${tipo === 'par-isomeros' ? o.correcta : ''}`; }));
    const a = enun('ahoraTu'); for (const x of enun('resuelve')) assert.ok(!a.has(x), `${tipo}: ${x}`);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta; nada de texto crudo', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); if (c.length > 8) assert.ok(!l.includes(c), `${l} trae «${c}»`); }
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|null|\b1 (grupos|carbonos|enlaces)\b/, `${s}: ${todo}`);
  }
});
test('casos.json: respuestas escritas a mano', () => {
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(`${plano(p.enunciado)} ${plano(p.pregunta)}`, c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});
test('variedad: los tipos con listas cortas llegan a 8 casos distintos o más en «Ahora tú»', () => {
  for (const tipo of ['cuenta-o', 'cuenta-n', 'par-isomeros', 'isomero-de', 'nombre-ramificado']) {
    const v = new Set(Array.from({ length: 600 }, (_, s) => { const o = M.construir(tipo, M.crear(`v${s}`), 'ahoraTu'); return JSON.stringify([o._datos.s, o._datos.a, o._datos.b, o._datos.x]); }));
    assert.ok(v.size >= 8, `${tipo}: ${v.size}`);
  }
});
