// Pruebas de «Ecuaciones de primer y segundo grado» (práctica): casos.json (calculados aparte, con sympy, sin el
// generador), un recálculo independiente en 600 problemas y otro por idea en 400 semillas (se lee lo que ve el alumno y
// se rehace aquí: la ecuación se evalúa con un evaluador propio en cada alternativa; Δ, la suma y el producto se sacan de
// los coeficientes escritos), fugas, los tipos por idea, los colores de la unidad, los códigos de error, el recuadro
// «Datos» en 400 semillas, el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino independiente: un evaluador de expresiones en x ----
// Números (con coma), x, k, ², +, −, ·, /, paréntesis y producto implícito.
function valor(texto, vars) {
  const t = [];
  const s = texto.replace(/−/g, '-');
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) { let j = i; while (j < s.length && /[0-9,]/.test(s[j])) j++; t.push(['n', +s.slice(i, j).replace(',', '.')]); i = j; continue; }
    if (c === '²') { t.push(['^', 2]); i++; continue; }
    if (vars && c in vars) { t.push(['v', vars[c]]); i++; continue; }
    if ('+-·/()'.includes(c)) { t.push([c]); i++; continue; }
    return NaN;
  }
  let k = 0;
  const ver = () => (k < t.length ? t[k][0] : null);
  function factor() {
    let v;
    if (ver() === 'n' || ver() === 'v') v = t[k++][1];
    else if (ver() === '(') { k++; v = expr(); if (ver() !== ')') throw new Error(')'); k++; } else throw new Error('factor');
    if (ver() === '^') v = v ** t[k++][1];
    return v;
  }
  const junto = () => { let v = factor(); while (['n', 'v', '('].includes(ver())) v *= factor(); return v; };
  function term() { let neg = false; if (ver() === '-') { k++; neg = true; } let v = junto(); for (;;) { if (ver() === '·') { k++; v *= junto(); } else if (ver() === '/') { k++; v /= junto(); } else break; } return neg ? -v : v; }
  function expr() { let v = term(); while (ver() === '+' || ver() === '-') { const op = t[k++][0], w = term(); v = op === '+' ? v + w : v - w; } return v; }
  try { const v = expr(); return k === t.length ? v : NaN; } catch (e) { return NaN; }
}
const numero = t => { const m = String(t).replace(/ (cm|años|m)$/, '').replace('−', '-').match(/^(-?\d+)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const conjunto = t => (t.match(/^\{(.*)\}$/) ? t.slice(1, -1).split('; ').map(numero) : null);
const ecuacionDe = en => { const m = en.match(/La ecuación es (.+) = (.+)\.$/); return m ? [m[1], m[2]] : null; };
const cumple = ([izq, der], x) => Math.abs(valor(izq, { x }) - valor(der, { x })) < 1e-9;
// Coeficientes [a, b, c] de una cuadrática escrita (por interpolación en 0, 1 y −1).
const coefs = t => { const p = x => valor(t, { x }), c = p(0), s = p(1), r = p(-1); return [(s + r) / 2 - c, (s - r) / 2, c]; };

function recalcular(p) {
  const en = plano(p.enunciado), pr = plano(p.pregunta), d = p._datos;
  let m;
  switch (d.tipo) {
    case 'despejar': case 'parentesis': case 'fracciones': {
      const e = ecuacionDe(en); for (let x = -50; x <= 200; x++) if (cumple(e, x)) return x; return NaN;
    }
    case 'parametro': m = en.match(/\(k − (\d+)\)x = k \+ (\d+)/); return `k = ${m[1]}`;
    case 'por-cada': m = en.match(/hay (\d+) .* por cada .*\. (\w) es el número .* y (\w) el de/); return `${m[2]} = ${m[1]}${m[3]}`;
    case 'consecutivos': m = en.match(/suman (\d+)/); return (+m[1] - 3) / 3;
    case 'edades': { m = en.match(/tiene (\d) veces .* Dentro de (\d+) años tendrá (\d) veces/); const k = +m[1], n = +m[2], q = +m[3]; for (let x = 1; x < 60; x++) if (k * x + n === q * (x + n)) return `${x} años`; return NaN; }
    case 'utilidad': { m = en.match(/a S\/ (\d+) cada una\. Hacer cada una le cuesta S\/ (\d+), y paga S\/ (\d+) fijos/); const g = +pr.match(/ganar S\/ (\d+)/)[1]; return (g + +m[3]) / (+m[1] - +m[2]); }
    case 'kx': case 'trinomio': case 'repetido': case 'producto-numero': case 'cuad-igual': case 'completar': case 'general': {
      const e = ecuacionDe(en), raices = [];
      for (let q = 1; q <= 5; q++) for (let n = -60 * q; n <= 60 * q; n++) { const x = n / q; if (cumple(e, x) && !raices.some(r => Math.abs(r - x) < 1e-9)) raices.push(x); }
      return raices.sort((a, b) => a - b).join(';');
    }
    case 'marco': { m = en.match(/de (\d+) cm por (\d+) cm .* ocupa (\d+) cm²/); for (let x = 1; x < 30; x++) if ((+m[1] + 2 * x) * (+m[2] + 2 * x) === +m[3]) return x; return NaN; }
    case 'cuantas': { const [a, b, c] = coefs(ecuacionDe(en)[0]), D = b * b - 4 * a * c; return D > 0 ? 'Dos raíces reales' : D === 0 ? 'Una raíz doble' : 'Ninguna raíz real'; }
    case 'k-doble': { m = en.match(/x² ([+−]) (\d+)x \+ k/); const b = +m[2]; return b * b / 4; }
    case 'signos': return 'Dos, para cualquier k';
    case 'k-mas-menos': { m = en.match(/es (\d*)x² \+ kx \+ (\d+)/); const k = Math.sqrt(4 * (m[1] ? +m[1] : 1) * +m[2]); return `k = −${k} o k = ${k}`; }
    case 'suma': case 'producto': { const [a, b, c] = coefs(ecuacionDe(en)[0]); return d.tipo === 'suma' ? -b / a : c / a; }
    case 'rectangulo': { m = en.match(/(\d+) m de perímetro y (\d+) m²/); const s2 = +m[1] / 2, A = +m[2]; return (s2 + Math.sqrt(s2 * s2 - 4 * A)) / 2; }
    case 'cuadrados': {
      // Las raíces de verdad, con la fórmula general, y la ecuación de sus cuadrados.
      const [a, b, c] = coefs(en.match(/raíces de (.+) = 0\./)[1]), D = Math.sqrt(b * b - 4 * a * c), r1 = (-b + D) / (2 * a), r2 = (-b - D) / (2 * a);
      const S = Math.round(r1 * r1 + r2 * r2), P = Math.round(r1 * r1 * r2 * r2);
      return `x² ${S < 0 ? '+' : '−'} ${Math.abs(S)}x + ${P} = 0`;
    }
    default: return p.respuesta.valor;
  }
}
function igual(esperado, valorG) {
  if (typeof esperado === 'number') return Math.abs(esperado - (typeof valorG === 'string' ? numero(valorG) : valorG)) < 1e-9;
  if (/;/.test(esperado) || /^-?[\d.]+$/.test(esperado)) { const c = conjunto(String(valorG)); return !!c && c.join(';') === esperado.split(';').map(Number).join(';'); }
  return esperado === String(valorG);
}
probarGenerador(gen, { semillas: 600, recalcular, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), esperado = recalcular(p);
    const ok = p.alternativas.filter(a => igual(esperado, typeof p.respuesta.valor === 'number' ? numero(a.texto) : a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')} (esperado ${esperado})`);
    assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.ok(n >= 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 1) && tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, muestra lo que da su error y no nombra una letra', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e), `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('un color por magnitud: la incógnita y las raíces violeta, los coeficientes naranja, el discriminante turquesa', () => {
  const COLOR = { x: 'f', c: 'o', d: 'i' };
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const [k, vv] of Object.entries(p.variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
  }
});

test('notación: superíndices de verdad, signo menos tipográfico, sin «*», «1x», «+ −», «− −», «− (−» ni menos de teclado', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|− \(−|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d/.test(todo), `semilla ${s}: ${todo}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), `semilla ${s}: consejo: ${l}`);
    }
    const c = p.alternativas.find(a => a.correcta).texto;
    if (/\d{2,}|x|\{/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/2x \+ 5 = 2x \+ 9|4 alumnos por cada computadora|x² = 3x\.|x² \+ 6x = 16\.|2x² − 4x \+ 3 = 0|2x² − 10x \+ 12 = 0/.test(t), `semilla ${s}: ${t}`);
  }
});

test('las raíces de «cuadrados» son reales y distintas (si no, x₁² y x₂² no serían números reales)', () => {
  for (let s = 0; s < 800; s++) {
    const p = gen.generar(s, { idea: 'suma-producto' });
    if (p._datos.tipo === 'cuadrados') assert.ok(p._datos.s ** 2 - 4 * p._datos.p > 0, `semilla ${s}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las seis ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  const ideas = new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 6);
});
