// Pruebas de «Lógica proposicional» (logica-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a
// partir del texto del problema y de _datos, con un analizador de fórmulas escrito aquí (lee el texto «(p → q) ∧ ~q» y
// arma su tabla de verdad): no usa el motor. Cada problema tiene una sola alternativa correcta (por fuerza bruta: ninguna
// incorrecta equivale a la correcta). Cada explicación que dice «así sale X» da el texto de su alternativa. Los datos:
// lista de líneas de 22 palabras o menos, sin consejos ni la respuesta. casos.json se calculó aparte, en un script de
// Python que no usa el generador ni el motor (scratchpad aritmetica/verificar.py, que además revisó 3600 problemas).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
// ---- Analizador propio: texto → función de verdad ----
const OPS = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, 'Δ': (a, b) => a !== b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
function leer(t) {
  const tk = t.match(/[pqrs]|~|[∧∨Δ→↔]|[()[\]{}]/g); let i = 0;
  const atomo = () => { const x = tk[i++]; if (x === '~') { const a = atomo(); return v => !a(v); } if ('([{'.includes(x)) { const e = expr(); i++; return e; } return v => v[x]; };
  const expr = () => { const a = atomo(); if (i < tk.length && OPS[tk[i]]) { const op = OPS[tk[i++]], b = atomo(); return v => op(a(v), b(v)); } return a; };
  const e = expr(); assert.equal(i, tk.length, `fórmula mal leída: ${t}`); return e;
}
const letras = t => [...new Set(t.match(/[pqrs]/g))].sort();
const filas = ls => Array.from({ length: 2 ** ls.length }, (_, k) => Object.fromEntries(ls.map((l, j) => [l, !((k >> (ls.length - 1 - j)) & 1)])));
const VF = b => (b ? 'V' : 'F'), lista = bs => bs.map(VF).join(', ');
const col = (t, ls = letras(t)) => filas(ls).map(v => VF(leer(t)(v))).join('');
const PROP = { 'x es par': x => x % 2 === 0, 'x es impar': x => x % 2 === 1, 'x es múltiplo de 3': x => x % 3 === 0, 'x es primo': x => x > 1 && [2, 3, 5, 7, 11].every(d => d >= x || x % d),
  'x > 4': x => x > 4, 'x < 10': x => x < 10, 'x + 3 > 8': x => x + 3 > 8, 'x² < 50': x => x * x < 50, '2x > 9': x => 2 * x > 9, 'x − 2 < 6': x => x - 2 < 6 };
const esProp = t => !/^[¿¡]|^Ojalá|^(Cierra|Pega|Lleva|Anota|Guarda|Espera) |^(x |Él |Ella |Ese número )/.test(t);
// De cada tipo: la respuesta esperada, o null si se comprueba de otra manera (unica()).
function esperado(p) {
  const d = p._datos, PQ = ['p', 'q'];
  switch (d.tipo) {
    case 'negacion': return lista(d.vals.map((x, i) => (d.neg[i] ? !x : x)));
    case 'contar': return String(plano(p.enunciado).split(/ ?(?:I|II|III|IV|V)\. /).filter(Boolean).filter(esProp).length);
    case 'terna': case 'cumple': return lista(d.formulas.map(f => leer(f)({ p: d.vals[0], q: d.vals[1] })));
    case 'deducir': { const s = filas(PQ).filter(v => !!leer(d.formula)(v) === d.es); assert.equal(s.length, 1); return `p = ${VF(s[0].p)} y q = ${VF(s[0].q)}`; }
    case 'falso': { const s = filas(['p', 'q', 'r']).filter(v => !leer(d.formula)(v)); assert.equal(s.length, 1); return ['p', 'q', 'r'].map(l => `${l} = ${VF(s[0][l])}`).join(', '); }
    case 'filas': return `${2 ** letras(d.formula).length} filas`;
    case 'clasificar': { const k = col(d.formula, PQ).split('V').length - 1; return `V en ${k} de 4: ${k === 4 ? 'tautología' : k === 0 ? 'contradicción' : 'contingencia'}`; }
    case 'cuales': { const c = ['I', 'II', 'III'].filter((_, i) => col(d.formulas[i], PQ) === 'VVVV'); return c.length === 0 ? 'Ninguna' : c.length === 3 ? 'Las tres' : c.length === 1 ? `Solo ${c[0]}` : `${c[0]} y ${c[1]}`; }
    case 'valores': return lista(d.cuant.map((q, i) => (q === '∀' ? d.A.every(PROP[d.props[i]]) : d.A.some(PROP[d.props[i]]))));
    case 'contraejemplo': { const c = d.A.filter(x => !PROP[d.propiedad](x)); assert.equal(c.length, 1); return String(c[0]); }
    default: return null;
  }
}
// Los tipos de texto: la correcta es la única alternativa que cumple la condición del tipo.
function unica(p) {
  const d = p._datos, al = p.alternativas, PQ = ['p', 'q'];
  const una = f => { const ok = al.filter(f); assert.equal(ok.length, 1, `${d.tipo}: ${ok.length} alternativas cumplen (${al.map(a => a.texto).join(' | ')})`); return ok[0].texto; };
  switch (d.tipo) {
    case 'reconocer': return una(a => esProp(a.texto) !== d.neg);
    case 'simbolizar': case 'traducir': return una(a => col(a.texto, PQ) === col(d.formula, PQ));
    case 'equivalente': case 'simplificar': return una(a => col(a.texto, PQ) === col(d.formula, PQ));
    case 'negar': {
      // La negación: en los cuatro casos de las dos partes, la alternativa vale lo contrario que la frase.
      const con = d.formula === 'p ∧ q' ? ' y ' : ' o ', [a, b] = d.frase.replace(/^(El|La) \S+ |^\S+ /, '').split(con), suj = d.frase.slice(0, d.frase.indexOf(a));
      const val = (t, v) => { const r = t.slice(suj.length), i = r.indexOf(a), j = r.indexOf(b), x = /no $/.test(r.slice(0, i)) ? !v.p : v.p, y = /no $/.test(r.slice(i + a.length, j)) ? !v.q : v.q; return / o /.test(r.slice(i + a.length, j)) ? x || y : x && y; };
      return una(al0 => filas(PQ).every(v => val(al0.texto, v) !== leer(d.formula)(v)));
    }
    case 'negar-cuant': {
      if (d.verbal) return una(a => (/^Tod[oa]s /.test(d.frase) ? /^Alg[úu]na? \S+ no / : /^Ning[úu]na? /).test(a.texto));
      const op = d.frase.match(/ ([<>]) /)[1], o = d.frase[0] === '∀' ? '∃' : '∀';
      return o + d.frase.slice(1).replace(` ${op} `, op === '<' ? ' ≥ ' : ' ≤ ');
    }
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
const recalcular = p => { const e = esperado(p); return e === null ? unica(p) : e; };
const correcta = p => p.alternativas.find(a => a.correcta).texto;

probarGenerador(gen, { semillas: 400, recalcular: p => (recalcular(p) === correcta(p) ? p.respuesta.valor : `otro: ${recalcular(p)}`), igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1500 });

test('por idea: 400 semillas con la respuesta recalculada y sus tres tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      assert.equal(p._datos.idea, idea);
      vistos.add(p._datos.tipo);
      assert.equal(correcta(p), recalcular(p), `${idea} ${s} (${p._datos.tipo})`);
    }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort(), idea);
  }
});

test('una sola correcta: ninguna alternativa incorrecta con fórmula equivale a la correcta', () => {
  for (const tipo of ['simbolizar', 'traducir', 'equivalente', 'simplificar']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: gen.construir && Object.keys(gen.TIPOS_POR_IDEA).find(i => gen.TIPOS_POR_IDEA[i].includes(tipo)), tipo });
    const c = col(correcta(p), ['p', 'q']);
    for (const a of p.alternativas) if (!a.correcta) assert.notEqual(col(a.texto, ['p', 'q']), c, `${tipo} ${s}: ${a.texto} equivale a ${correcta(p)}`);
  }
});

test('la explicación de un error que dice «así sale X» da el texto de su alternativa, y nunca el de la correcta', () => {
  let vistas = 0;
  for (let s = 0; s < 800; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) {
      if (a.correcta || p._datos.tipo === 'negar-cuant') continue;   // en negar-cuant lo que «sale» es una frase entre comillas, la de su alternativa
      const m = a.error.explicacion.match(/así salen? (?:V en )?(.+?)(?: filas?)?(?:[.:]|, los valores)/);
      if (!m) continue;
      vistas++;
      const x = m[1].trim(), suyo = a.texto.replace(/ filas$/, '').replace(/^V en (\d) de 4.*$/, '$1');
      assert.equal(x, suyo, `${p._datos.tipo} ${s}: dice «${x}» y la alternativa es «${a.texto}»`);
      assert.notEqual(x, correcta(p).replace(/ filas$/, ''), `${p._datos.tipo} ${s}: da el valor de la correcta`);
    }
  }
  assert.ok(vistas > 500, `${vistas}`);
});

test('datos: lista de líneas de 22 palabras o menos, sin consejos ni la respuesta; nada crudo en lo que se lee', () => {
  const palabras = t => (plano(t).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), c = correcta(p);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(palabras(l) <= 22, `${s}: «${l}» tiene ${palabras(l)} palabras`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), `${s}: consejo en datos`);
      // En simplificar y equivalente los datos son leyes con fórmulas; que una ley termine en la fórmula pedida no es la respuesta.
      if (c.length > 3 && !['simplificar', 'equivalente'].includes(p._datos.tipo)) assert.ok(!l.includes(c), `${s} (${p._datos.tipo}): los datos traen la respuesta «${c}»`);
    }
    const visto = [p.enunciado, p.pregunta, p.solucion, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])].map(plano).join(' ');
    assert.ok(!/[_^]|\*\*|\b1 (filas|proposiciones|elementos)\b|  +\./.test(visto), `${s}: texto crudo en «${visto.match(/.{0,30}([_^]|\*\*|\b1 (filas|proposiciones|elementos)\b).{0,30}/)}»`);
  }
});

test('la letra de la correcta se reparte', () => {
  const n = {};
  for (let s = 0; s < 1000; s++) { const l = gen.generar(s).alternativas.find(a => a.correcta).letra; n[l] = (n[l] || 0) + 1; }
  for (const l of ['A', 'B', 'C', 'D']) assert.ok(n[l] > 150 && n[l] < 320, JSON.stringify(n));
});

test('casos.json: las respuestas calculadas aparte coinciden con el generador', () => {
  assert.ok(casos.casos.length >= 30);
  for (const c of casos.casos) assert.equal(correcta(gen.generar(c.semilla, c.entrada)), c.esperado.respuesta, JSON.stringify(c));
});

test('el generador carga en el navegador y baja su motor si falta', () => {
  const leerArch = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const raiz = path.join(__dirname, '..', '..');
  const ctx = { Azar: require('../../nucleo/azar.js'), Predicciones: require('../../nucleo/predicciones.js') };
  ctx.self = ctx; ctx.location = { href: 'http://x/plantillas/logica-practica/generador.js' };
  ctx.URL = URL;
  ctx.XMLHttpRequest = function () { this.open = (m, u) => { this.u = u; }; this.send = () => { this.status = 200; this.responseText = fs.readFileSync(path.join(raiz, new URL(this.u).pathname), 'utf8'); }; };
  ctx.document = { currentScript: { src: 'http://x/plantillas/logica-practica/generador.js' }, createElement: () => ({}), head: { appendChild: s => vm.runInContext(s.text, ctx) } };
  vm.createContext(ctx);
  vm.runInContext(leerArch('generador.js'), ctx);
  const g = ctx.Generadores['logica-practica'];
  assert.ok(ctx.MotorLogicaPractica, 'el motor quedó cargado');
  assert.deepEqual(JSON.parse(JSON.stringify(g.generar(5))), JSON.parse(JSON.stringify(gen.generar(5))));
});
