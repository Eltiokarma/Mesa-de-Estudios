// Pruebas del generador rm-flujo-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las
// cuentas del generador: lee lo que ve el alumno (la descripción en pasos de la figura, o del enunciado en el papel, la
// definición del operador y las filas de la tabla) y lo ejecuta con un intérprete propio, o busca la respuesta probando.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas, medirFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const leeNum = s => +String(s).replace('−', '-').replace(',', '.');

// ---------- Intérprete aparte de la descripción en pasos ----------
function pasos(t) {
  const m = t.match(/Paso 1: .*$/); assert.ok(m, `sin pasos: ${t}`);
  return m[0].split(/ ?Paso \d+: /).filter(Boolean).map(s => s.trim());
}
function ejecutar(lista, x0) {
  const env = {}, out = []; let k = 0, vueltas = 0;
  const term = s => { let m; if ((m = s.match(/^(\d+)$/))) return +m[1]; if ((m = s.match(/^(\d*)([a-zA-Z])$/))) return (m[1] ? +m[1] : 1) * env[m[2]]; throw new Error(`no leo «${s}»`); };
  const expr = e => { const p = e.split(' '); let v = term(p[0]); for (let i = 1; i < p.length; i += 2) { const b = term(p[i + 1]); v = p[i] === '+' ? v + b : p[i] === '−' ? v - b : p[i] === '÷' ? v / b : NaN; } return v; };
  for (let n = 0; n < 500; n++) {
    let s = lista[k], sig = k + 1;
    if (s === 'Fin.') return { env, out, vueltas };
    let m = s.match(/^(.*?)(?:; después va al paso (\d+))?\.$/); if (m[2]) sig = +m[2] - 1;
    const cuerpo = m[1];
    if ((m = cuerpo.match(/^¿x ([<>≤≥]) (\d+)\? Si sí, va al paso (\d+); si no, al paso (\d+)$/) || s.match(/^¿x ([<>≤≥]) (\d+)\? Si sí, va al paso (\d+); si no, al paso (\d+)\.$/))) {
      const a = env.x, b = +m[2], si = m[1] === '<' ? a < b : m[1] === '>' ? a > b : m[1] === '≤' ? a <= b : a >= b;
      sig = (si ? +m[3] : +m[4]) - 1;
    } else if ((m = cuerpo.match(/^Inicio: (.+)$/))) { for (const par of m[1].split(', ')) { const [v, x] = par.split(' = '); env[v] = x === '?' ? x0 : +x; } }
    else if (cuerpo === 'Inicio') { /* nada */ }
    else if ((m = cuerpo.match(/^mostrar (\w)$/))) out.push(env[m[1]]);
    else for (const parte of cuerpo.split(', ')) { const [v, e] = parte.split(' ← '); assert.ok(e, `no leo «${s}»`); env[v] = expr(e); }
    if (sig < k) vueltas++;
    k = sig;
  }
  return null;
}
// La operación ∗ desde su definición escrita (a y b, sin el generador).
function definicion(t) {
  const d = t.match(/a ∗ b = ([^.]+)\./)[1];
  return (a, b) => {
    const s = d.replace(/a²/g, `(${a})*(${a})`).replace(/(\d)a/g, '$1*a').replace(/(\d)b/g, '$1*b').replace(/ab/g, 'a*b')
      .replace(/a/g, `(${a})`).replace(/b/g, `(${b})`).replace(/−/g, '-');
    return Function(`return ${s}`)();
  };
}
function tabla(alt) {
  const filas = [...alt.matchAll(/Fila (\d+): ([\d, ]+)\./g)].map(m => m[2].split(', ').map(Number));
  return { n: filas.length, f: (a, b) => filas[a - 1][b - 1] };
}

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  const desc = p.figura ? p.figura.alt : t;
  if (/Paso 1:/.test(desc)) {
    const l = pasos(desc.replace(/ ¿(Qué|Cuánt|Con qué).*$/, '').replace(/ Al final, x vale .*$/, ''));
    if (/¿Con qué valor empezó x\?/.test(t)) {
      const R = leeNum(t.match(/Al final, x vale (\d+)/)[1]), s = [];
      for (let x = 1; x < 1000; x++) { const r = ejecutar(l, x); if (casi(r.env.x, R)) s.push(x); }
      assert.equal(s.length, 1, t); return s[0];
    }
    const r = ejecutar(l); assert.ok(r, `no termina: ${t}`);
    if (/¿Cuántas vueltas/.test(t)) return r.vueltas;
    if (/¿Cuántos valores se muestran/.test(t)) return r.out.length;
    if (/¿Cuánto suman/.test(t)) return r.out.reduce((s, x) => s + x, 0);
    if (/¿Qué valor se muestra/.test(t)) { assert.equal(r.out.length, 1); return r.out[0]; }
    let m; if ((m = t.match(/¿Cuánto vale ([SC]) al final/))) return r.env[m[1]];
    assert.ok(/¿Qué valor tiene x al final/.test(t), t); return r.env.x;
  }
  if (/a ∗ b = /.test(t)) {
    const f = definicion(t); let m;
    if ((m = t.match(/n ∗ (\d+) = (\d+)/))) { const s = []; for (let n = 1; n < 500; n++) if (f(n, +m[1]) === +m[2]) s.push(n); assert.equal(s.length, 1, t); return s[0]; }
    if ((m = t.match(/¿Cuánto vale \((\d+) ∗ (\d+)\) ∗ (\d+)\?/))) return f(f(+m[1], +m[2]), +m[3]);
    if ((m = t.match(/¿Cuánto vale (\d+) ∗ \((\d+) ∗ (\d+)\)\?/))) return f(+m[1], f(+m[2], +m[3]));
    m = t.match(/¿Cuánto vale (\d+) ∗ (\d+)\?/); return f(+m[1], +m[2]);
  }
  const T = tabla(p.figura.alt), E = Array.from({ length: T.n }, (_, i) => i + 1);
  const neutros = E.filter(e => E.every(a => T.f(e, a) === a && T.f(a, e) === a));
  let m;
  if ((m = t.match(/¿Cuánto vale \((\d+) ∗ (\d+)\) ∗ (\d+)\?/))) return T.f(T.f(+m[1], +m[2]), +m[3]);
  assert.equal(neutros.length, 1, `${tipo}: un solo neutro`);
  if (/neutro/.test(t)) return neutros[0];
  m = t.match(/inverso de (\d+)/); const s = E.filter(x => T.f(+m[1], x) === neutros[0] && T.f(x, +m[1]) === neutros[0]);
  assert.equal(s.length, 1, t); return s[0];
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
    assert.ok(casi(gen.calc.resolver(c.entrada), c.esperado.respuesta), `${c.semilla}: resolver`);
  }
  assert.deepEqual(casos.casos.map(c => c.entrada.tipo).sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 200; s++) {
      const p = gen.generar(`t-${s}`, { idea });
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
      assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
      assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
    }
    assert.equal(vistos.size, tipos.length, `${idea}: no salen todos sus tipos`);
  }
});

test('el papel: los diagramas van escritos en pasos, sin figura, y el recálculo coincide', () => {
  for (let s = 1; s < 80; s++) {
    const p = gen.generar(`papel-${s}`);
    if (p._datos.idea === 'tabla-de-operacion') { assert.ok(p.figura); continue; }
    assert.ok(!p.figura, `papel-${s}`);
    assert.ok(casi(p.respuesta.valor, recalcular(p)), `papel-${s}`);
  }
});

test('las alternativas incorrectas: valores distintos, enteros positivos, y cada una explica su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea }), c = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas) {
      assert.ok(Number.isInteger(a.valor) && a.valor > 0, `${idea} ${s}: ${a.texto}`);
      if (a.correcta) continue;
      assert.ok(!casi(a.valor, p.respuesta.valor) && a.texto !== c.texto, `${idea} ${s}`);
      assert.ok(/^DF-\d\d$/.test(a.error.id), a.error.id);
      assert.ok(!/NaN|undefined/.test(a.texto + a.error.explicacion), `${idea} ${s}: ${a.texto}`);
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos; texto sin «_», «^» ni decimales con punto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const todo = [plano(p.enunciado), plano(p.pregunta), p.datos.join(' '), p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`).join(' '), p.solucion.map(plano).join(' ')].join(' ');
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|[_^]|\d\.\d/.test(todo), `${idea} ${s}: ${todo}`);
    assert.ok(!/\b1 (vueltas|valores)\b/.test(todo), `${idea} ${s}: concordancia`);
  }
});

// Fuga de forma (auditoría, 10 dic): la correcta no puede ser casi siempre la mayor o la menor (techo de la casa,
// probarFugas) ni casi nunca (piso propio: en «cero» era la mayor o la menor en 3 de cada 100).
probarFugas(gen, { semillas: 1800 });
test('fuga de forma: en cada tipo, la correcta es la mayor o la menor en al menos 1 de cada 5 problemas', () => {
  const bajos = Object.entries(medirFugas(gen, { semillas: 1800 })).filter(([, o]) => o.numericos >= 50 && o.extremo / o.numericos < 0.2)
    .map(([k, o]) => `${k}: ${Math.round(100 * o.extremo / o.numericos)} %`);
  assert.deepEqual(bajos, []);
});

const igual = (a, b) => casi(a, b);
probarGenerador(gen, { semillas: 400, recalcular, igual });
