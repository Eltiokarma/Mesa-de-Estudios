// Pruebas de «Conjuntos» (conjuntos-practica). En 400 semillas por idea, cada respuesta se recalcula aparte, a partir del
// texto del problema (se leen los conjuntos escritos entre llaves y los números del enunciado) y de _datos, con cuentas
// escritas aquí: conjuntos de JavaScript (Set), conteo por fuerza bruta de subconjuntos y de pares, y las ocho regiones de
// tres conjuntos llenadas desde el centro. No usa el motor. Cada problema tiene una sola alternativa correcta; cada
// explicación que dice «así sale X» da el texto de su alternativa. Los datos: lista de líneas de 22 palabras o menos, sin
// consejos ni la respuesta. casos.json se calculó aparte, en un script de Python que no usa el generador ni el motor
// (scratchpad etapa18/conjuntos/verificar.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
// ---- Conjuntos propios ----
const leerConj = t => (t.trim() === '∅' ? [] : t.replace(/[{}]/g, '').split(';').map(x => +x.trim().replace('−', '-')));
const S = xs => [...new Set(xs)].sort((a, b) => a - b);
const esc = xs => (xs.length ? `{${xs.join('; ')}}` : '∅');
const conjDe = (texto, nombre) => leerConj(texto.match(new RegExp(`${nombre} = (\\{[^}]*\\}|∅)`))[1]);
const subconj = xs => Array.from({ length: 2 ** xs.length }, (_, m) => xs.filter((_, i) => m & (1 << i)));
const textoVF = vs => { const R = ['I', 'II', 'III']; const v = vs.map((x, i) => (x ? R[i] : null)).filter(Boolean); return v.length === 0 ? 'Ninguna' : v.length === vs.length ? 'Todas' : v.length === 1 ? `Solo ${v[0]}` : `${v.slice(0, -1).join(', ')} y ${v[v.length - 1]}`; };
const nums = t => (t.match(/\d+/g) || []).map(Number);

// Evalúa una expresión de dos conjuntos («(A ∪ B)′», «B − A′», «A Δ B») con U, A y B: analizador propio.
function evalExpr(e, U, A, B) {
  const tk = e.match(/[ABU∅]|[∪∩Δ−]|[()]|′/g); let i = 0;
  const inU = x => U.filter(v => !x.includes(v));
  const ops = { '∪': (x, y) => S([...x, ...y]), '∩': (x, y) => x.filter(v => y.includes(v)), '−': (x, y) => x.filter(v => !y.includes(v)),
    'Δ': (x, y) => S([...x.filter(v => !y.includes(v)), ...y.filter(v => !x.includes(v))]) };
  const atomo = () => { const t = tk[i++]; let r = t === '(' ? (() => { const x = expr(); i++; return x; })() : t === 'A' ? A : t === 'B' ? B : t === 'U' ? U : []; while (tk[i] === '′') { r = inU(r); i++; } return r; };
  const expr = () => { let a = atomo(); while (i < tk.length && ops[tk[i]]) { const op = ops[tk[i++]]; a = op(a, atomo()); } return a; };
  const r = expr(); assert.equal(i, tk.length, `mal leída: ${e}`); return S(r);
}

function esperado(p) {
  const d = p._datos, t = plano(p.enunciado);
  switch (d.tipo) {
    case 'cardinal':
      if (d.forma === 'lista') return String(new Set(leerConj(t.match(/\{[^}]*\}/)[0])).size);
      { const [a, b] = t.match(/(\d+) [<≤] x [<≤] (\d+)/).slice(1).map(Number), [i, j] = t.match(/\d+ ([<≤]) x ([<≤]) \d+/).slice(1); let n = 0; for (let x = 0; x <= 100; x++) if ((i === '<' ? a < x : a <= x) && (j === '<' ? x < b : x <= b)) n++; return String(n); }
    case 'extension': {
      const [, c0, a, b] = t.match(/\{x²(?: \+ (\d+))? \/ x ∈ ℤ, −(\d+) ≤ x ≤ (\d+)\}/), c = +(c0 || 0);
      const vals = new Set(); for (let x = -a; x <= +b; x++) vals.add(x * x + c);
      return String(/suman/.test(plano(p.pregunta)) ? [...vals].reduce((s, v) => s + v, 0) : vals.size);
    }
    case 'afirmaciones': {
      // Los elementos de A, leídos del texto, sin abrir las llaves de adentro.
      const cuerpo = d.AT.slice(1, -1), els = []; let prof = 0, cur = '';
      for (const ch of cuerpo) { if (ch === '{') prof++; if (ch === '}') prof--; if (ch === ';' && prof === 0) { els.push(cur.trim()); cur = ''; } else cur += ch; }
      els.push(cur.trim());
      const vs = d.afirmaciones.map(a => { let m;
        if ((m = a.match(/^n\(A\) = (\d+)$/))) return els.length === +m[1];
        if ((m = a.match(/^(.+) ∉ A$/))) return !els.includes(m[1]);
        return els.includes(a.match(/^(.+) ∈ A$/)[1]); });
      return textoVF(vs);
    }
    case 'subconjuntos': return String(2 ** new Set(leerConj(t.match(/\{[^}]*\}/)[0])).size);
    case 'propios': {
      const cosas = t.match(/\{([^}]*)\}/)[1].split('; '), q = plano(p.pregunta), subs = subconj(cosas);
      if (/propios y no vacíos/.test(q)) return String(subs.filter(x => x.length && x.length < cosas.length).length);
      if (/propios/.test(q)) return String(subs.filter(x => x.length < cosas.length).length);
      const x = q.match(/que (no )?llevan (\S+) tiene/);
      return String(subs.filter(s => s.includes(x[2]) !== !!x[1]).length);
    }
    case 'inclusion': {
      // A = {a; {a}; b}: se representa cada elemento como texto; X ⊂ A abre las llaves de X una vez.
      const A = [String(d.a), `{${d.a}}`, String(d.b)];
      const partes = x => { const c = x.slice(1, -1), out = []; let prof = 0, cur = ''; for (const ch of c) { if (ch === '{') prof++; if (ch === '}') prof--; if (ch === ';' && prof === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; };
      const v = d.afirmaciones.filter(a => { const [x, r] = a.split(/ ([∈⊂]) A$/); if (r === '∈') return A.includes(x); if (x === '∅') return true; return partes(x).every(e => A.includes(e)); }).length;
      return String(v);
    }
    case 'opera': case 'complemento': {
      const A = conjDe(t, 'A'), B = conjDe(t, 'B'), U = d.tipo === 'complemento' ? conjDe(t, 'U') : S([...A, ...B]);
      return esc(evalExpr(plano(p.pregunta).replace(/^¿Cuál es | ?\?$/g, ''), U, A, B));
    }
    case 'simplifica': {
      // Fuerza bruta en U = {1; 2; 3; 4}: la correcta coincide con la expresión en todos los pares que cumplen la condición.
      const U = [1, 2, 3, 4], expr = plano(p.pregunta).replace(/^¿A qué es igual | ?\?$/g, ''), cond = d.cond;
      const cumple = (A, B) => (cond === 'A ⊂ B' ? A.every(x => B.includes(x)) : !A.some(x => B.includes(x)));
      const ok = alt => subconj(U).every(A => subconj(U).every(B => !cumple(A, B) || esc(evalExpr(alt, U, A, B)) === esc(evalExpr(expr, U, A, B))));
      const buenas = p.alternativas.filter(a => ok(a.texto));
      assert.equal(buenas.length, 1, `simplifica: ${buenas.map(a => a.texto)}`);
      return buenas[0].texto;
    }
    case 'union': {
      const [a, b, x] = nums(t), q = plano(p.pregunta);
      return String(/solo una/.test(q) ? a + b - 2 * x : /^¿Cuántos solo /.test(q) ? a - x : a + b - x);
    }
    case 'ninguno': {
      const [U, a, b, ni] = nums(t), x = a + b - (U - ni), q = plano(p.pregunta);
      return String(/las dos cosas\?$/.test(q) && !/solo una/.test(q) ? x : /solo una/.test(q) ? U - ni - x : a - x);
    }
    case 'carroll': {
      const [T, H, Si, hs] = nums(t);
      return String((T - H) - (Si - hs));
    }
    case 'regiones': {
      const [a, b, c, ab, ac, bc, abc] = nums(t), q = plano(p.pregunta);
      if (/exactamente dos/.test(q)) return String(ab + ac + bc);
      if (/al menos dos/.test(q)) return String(ab + ac + bc + abc);
      if (/solo en A/.test(q)) return String(a);
      if (/A ∩ B/.test(q)) return String(ab + abc);
      return String(a + ab + ac + abc);
    }
    case 'exactos': {
      const [pab, pac, pbc, x] = nums(t), solo = pab + pac + pbc - 3 * x;
      return String(/exactamente/.test(plano(p.pregunta)) ? solo : solo + x);
    }
    case 'union3': {
      const n = nums(t), q = plano(p.pregunta);
      // Se llenan las ocho regiones desde el centro.
      const [U, nA, nB, nC, nAB, nAC, nBC, abc] = /ningún/.test(q) ? n : [null, ...n];
      const ab = nAB - abc, ac = nAC - abc, bc = nBC - abc, a = nA - ab - ac - abc, b = nB - ab - bc - abc, c = nC - ac - bc - abc;
      for (const r of [ab, ac, bc, a, b, c]) assert.ok(r >= 0, `región negativa en ${t}`);
      return String(/ningún/.test(q) ? U - (a + b + c + ab + ac + bc + abc) : a);
    }
    case 'pares': {
      if (d.forma === 'cuenta') { const [np, nb] = nums(t); let k = 0; for (let i = 0; i < np; i++) for (let j = 0; j < nb; j++) k++; return String(k); }
      const A = conjDe(t, 'A'), B = conjDe(t, 'B');
      const buenas = p.alternativas.filter(al => { const [x, y] = al.texto.slice(1, -1).split('; ').map(Number); return A.includes(x) && B.includes(y); });
      assert.equal(buenas.length, 1, `pares: ${buenas.map(a => a.texto)}`);
      return buenas[0].texto;
    }
    case 'igualdad': {
      const [, p0, q0, s0, v1, v2] = t.match(/\((\d)x − (\d+); y \+ (\d+)\) y \((\d+); (\d+)\)/).map(Number);
      let x = null; for (let k = -50; k <= 50; k++) if (p0 * k - q0 === v1) x = k;
      const y = v2 - s0;
      return String(/x \+ y/.test(plano(p.pregunta)) ? x + y : x * y);
    }
    case 'producto': {
      const [PA, PB] = nums(t), a = Math.log2(PA), b = Math.log2(PB), q = plano(p.pregunta);
      if (/n\(A × B\) − n\(B × B\)/.test(q)) return String(a * b - b * b);
      if (/n\(A × A\)/.test(q)) return String(a * a);
      if (/n\(B × B\)/.test(q)) return String(b * b);
      return String(a * b);
    }
  }
  throw new Error(`tipo sin recálculo: ${d.tipo}`);
}
const correcta = p => p.alternativas.find(a => a.correcta).texto;

probarGenerador(gen, { semillas: 400, recalcular: p => (esperado(p) === correcta(p) ? p.respuesta.valor : `otro: ${esperado(p)}`), igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1500, valorNumerico: a => (/^\d+$/.test(a.texto) ? +a.texto : NaN) });

test('por idea: 400 semillas con la respuesta recalculada y sus tres tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea });
      assert.equal(p._datos.idea, idea);
      vistos.add(p._datos.tipo);
      assert.equal(correcta(p), esperado(p), `${idea} ${s} (${p._datos.tipo})`);
    }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort(), idea);
  }
});

test('una sola correcta: en opera y complemento ninguna incorrecta da el mismo conjunto', () => {
  for (const tipo of ['opera', 'complemento']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: 'operaciones', tipo }), c = correcta(p);
    for (const a of p.alternativas) if (!a.correcta) assert.notEqual(esc(S(leerConj(a.texto))), esc(S(leerConj(c))), `${tipo} ${s}`);
  }
});

test('la explicación de un error que dice «así sale X» o «da X» da el texto de su alternativa, y nunca el de la correcta', () => {
  let vistas = 0;
  for (let s = 0; s < 800; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) {
      if (a.correcta) continue;
      const m = a.error.explicacion.match(/así (?:sale|marcas) (?:[AB′ ∪∩Δ−()]+ = )?(.+?)\.$/) || a.error.explicacion.match(/así sale (\d+)[.,:]/);
      if (!m) continue;
      vistas++;
      assert.equal(m[1].trim(), a.texto, `${p._datos.tipo} ${s}: dice «${m[1]}» y la alternativa es «${a.texto}»`);
      assert.notEqual(m[1].trim(), correcta(p), `${p._datos.tipo} ${s}: da el valor de la correcta`);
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
      // Una fórmula sola (la de tres conjuntos) no es prosa: sus letras no cuentan como palabras.
      if (!/^n\(A ∪ B ∪ C\) = /.test(l)) assert.ok(palabras(l) <= 22, `${s}: «${l}» tiene ${palabras(l)} palabras`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), `${s}: consejo en datos`);
      if (c.length > 3) assert.ok(!l.includes(c), `${s} (${p._datos.tipo}): los datos traen la respuesta «${c}»`);
    }
    const visto = [p.enunciado, p.pregunta, p.solucion, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])].map(plano).join(' ');
    assert.ok(!/[_^]|\*\*|\b1 (alumnos|elementos|números)\b|  +\.|\{\}|, }|-\d/.test(visto), `${s}: texto crudo en «${visto.match(/.{0,30}([_^]|\*\*|\b1 (alumnos|elementos|números)\b|\{\}|-\d).{0,30}/)}»`);
  }
});

test('la letra de la correcta se reparte', () => {
  const n = {};
  for (let s = 0; s < 1000; s++) { const l = gen.generar(s).alternativas.find(a => a.correcta).letra; n[l] = (n[l] || 0) + 1; }
  for (const l of ['A', 'B', 'C', 'D']) assert.ok(n[l] > 150 && n[l] < 320, JSON.stringify(n));
});

test('casos.json: las respuestas calculadas aparte coinciden con el generador', () => {
  assert.ok(casos.casos.length >= 36);
  for (const c of casos.casos) assert.equal(correcta(gen.generar(c.semilla, c.entrada)), c.esperado.respuesta, JSON.stringify(c));
});

test('el generador carga en el navegador y baja su motor si falta', () => {
  const leerArch = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const raiz = path.join(__dirname, '..', '..');
  const ctx = { Azar: require('../../nucleo/azar.js'), Predicciones: require('../../nucleo/predicciones.js') };
  ctx.self = ctx; ctx.location = { href: 'http://x/plantillas/conjuntos-practica/generador.js' };
  ctx.URL = URL;
  ctx.XMLHttpRequest = function () { this.open = (m, u) => { this.u = u; }; this.send = () => { this.status = 200; this.responseText = fs.readFileSync(path.join(raiz, new URL(this.u).pathname), 'utf8'); }; };
  ctx.document = { currentScript: { src: 'http://x/plantillas/conjuntos-practica/generador.js' }, createElement: () => ({}), head: { appendChild: s => vm.runInContext(s.text, ctx) } };
  vm.createContext(ctx);
  vm.runInContext(leerArch('generador.js'), ctx);
  const g = ctx.Generadores['conjuntos-practica'];
  assert.ok(ctx.MotorConjuntosPractica, 'el motor quedó cargado');
  assert.deepEqual(JSON.parse(JSON.stringify(g.generar(5))), JSON.parse(JSON.stringify(gen.generar(5))));
});

// Auditoría del 23 dic: en el banco de «Así se resuelve» los elementos de «propios» son frutas, y el texto decía «kit de
// útiles» y «Bien contar k útiles». Y con 2 platos y 2 bebidas, 2 elevado a 2 no puede ser un distractor de 2 · 2.
test('propios habla de frutas o de útiles según el banco, y «pares» no ofrece un distractor igual a la respuesta', () => {
  const M = require('./motor.js'), texto = x => JSON.stringify(x);
  for (let s = 0; s < 200; s++) {
    const r = M.construir('propios', M.crear(`potencia|resuelve|${s}`), 'resuelve'), a = M.construir('propios', M.crear(`potencia|ahora|${s}`), 'ahoraTu');
    assert.doesNotMatch(texto([r.enunciado, r.errores, r.pasos]), /útiles/, `semilla ${s}`);
    assert.match(texto(r.enunciado), /El frutero es /);
    assert.doesNotMatch(texto([a.enunciado, a.errores, a.pasos]), /frut/, `semilla ${s}`);
    for (const b of ['resuelve', 'ahoraTu']) {
      const p = M.construir('pares', M.crear(`cartesiano|${b}|${s}`), b);
      for (const e of p.errores.filter(Boolean)) assert.notEqual(plano(e.texto), plano(p.correcta), `pares ${b} ${s}`);
    }
  }
});

// Auditoría del 23 dic: la forma «¿cuál de estos pares pertenece a A × B?» no salía nunca (con tres distractores, la
// correcta era siempre la más parecida a todas y el armado la descartaba). Ahora salen las dos formas, la correcta es
// el único par con el primero en A y el segundo en B, y cada explicación nombra el lugar que de verdad falla.
test('pares: salen las dos formas, y en «pertenece» solo la correcta está en A × B', () => {
  const M = require('./motor.js'), cuenta = { cuenta: 0, pertenece: 0 };
  for (let s = 0; s < 300; s++) for (const b of ['resuelve', 'ahoraTu']) {
    const p = M.construir('pares', M.crear(`cartesiano|${b}|${s}`), b), d = p._datos;
    cuenta[d.forma]++;
    if (d.forma !== 'pertenece') continue;
    // En el banco resuelto la pregunta trae los pares entre los que se elige: uno solo de ellos está en A × B.
    if (b === 'resuelve') {
      const lista = [...plano(p.pregunta).matchAll(/\((\d+); (\d+)\)/g)].map(m => [+m[1], +m[2]]);
      assert.equal(lista.length, 3, plano(p.pregunta));
      assert.equal(lista.filter(([x, y]) => d.A.includes(x) && d.B.includes(y)).length, 1, plano(p.pregunta));
    } else assert.match(plano(p.pregunta), /A × B\?$/);
    const par = t => plano(t).match(/^\((\d+); (\d+)\)$/).slice(1).map(Number), en = ([x, y]) => d.A.includes(x) && d.B.includes(y);
    assert.equal(en(par(p.correcta)), true, `${b} ${s}`);
    assert.ok(p.errores.length >= 3);
    for (const e of p.errores) {
      const [x, y] = par(e.texto);
      assert.equal(en([x, y]), false, `${b} ${s}: ${plano(e.texto)} sí está en A × B`);
      const ex = plano(e.explicacion);
      if (/no es de A/.test(ex)) { assert.match(ex, new RegExp(`y ${x} no es de A`)); assert.ok(!d.A.includes(x)); }
      else { assert.match(ex, new RegExp(`y ${y} no es de B`)); assert.ok(!d.B.includes(y)); }
    }
  }
  assert.ok(cuenta.pertenece > 150 && cuenta.cuenta > 150, JSON.stringify(cuenta));
});
