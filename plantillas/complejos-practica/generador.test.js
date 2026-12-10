// Pruebas de «Números complejos» (práctica): casos.json y un recálculo propio en 400 semillas por idea. El camino propio
// no usa el generador: lee cada alternativa de su texto (a + bi con raíces, r cis θ, «Centro … y radio …») y la compara
// con lo que sale de los números del problema por otra vía (complejos como pares de decimales, potencias por
// multiplicación repetida, raíces comprobadas elevando). Además: tipos por idea, explicaciones, colores, notación,
// datos, la Predice y el papel.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const RAD = Math.PI / 180;
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const pot = (p, n) => { let x = [1, 0]; for (let k = 0; k < n; k++) x = mul(x, p); return x; };
const polar = (r, g) => [r * Math.cos(g * RAD), r * Math.sin(g * RAD)];
const cerca = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6 * (1 + Math.hypot(q[0], q[1]));
// Lee «−2 + 2√3 i», «5√2», «−i», «3 cis 120°»: devuelve el complejo [a, b].
function leer(t) {
  const s = String(t).replace(/[\s ]/g, '').replace(/−/g, '-');
  const m = s.match(/^(-?[\d√/]+)cis(-?\d+)°$/);
  const real = u => { const q = u.match(/^([+-]?)(\d+)?(?:√(\d+))?(?:\/(\d+))?$/); if (!q || (q[2] === undefined && q[3] === undefined)) return NaN; return (q[1] === '-' ? -1 : 1) * (q[2] === undefined ? 1 : +q[2]) * Math.sqrt(q[3] === undefined ? 1 : +q[3]) / (q[4] === undefined ? 1 : +q[4]); };
  if (m) return polar(real(m[1]), +m[2]);
  let a = 0, b = 0;
  for (const term of s.match(/[+-]?[^+-]+/g) || []) {
    if (/i$/.test(term)) { const c = term.slice(0, -1); b += c === '' || c === '+' ? 1 : c === '-' ? -1 : real(c); } else a += real(term);
  }
  return [a, b];
}
const centro = t => { const m = String(t).match(/^Centro (.+) y radio (\d+)$/); return m ? { c: leer(m[1]), R: +m[2] } : null; };
// Lo que debe dar cada tipo, con los números del problema.
const ESPERA = {
  suma: d => a => cerca(leer(a), [d.k * d.z[0] + d.s * d.w[0], d.k * d.z[1] + d.s * d.w[1]]),
  igualdad: d => { let sol = null; for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) if (x + d.p * y === d.A && d.q * x - y === d.B) sol = x * y; return a => cerca(leer(a), [sol, 0]); },
  'potencia-i': d => a => cerca(leer(a), polar(1, 90 * d.n)),
  producto: d => a => cerca(leer(a), mul(d.z, d.w)),
  binomio: d => a => cerca(leer(a), polar(Math.SQRT2 ** d.n, (d.s > 0 ? 45 : -45) * d.n)),
  modulo: d => a => cerca(leer(a), [Math.hypot(d.z[0], d.z[1]), 0]),
  division: d => a => cerca(mul(leer(a), d.w), d.z),
  condicion: d => { const b = Math.sqrt(d.h * d.h - d.A * d.A); return a => cerca(leer(a), [0, 2 * b]); },
  'operar-polar': d => { const z = polar(d.r1, d.t1), w = polar(d.r2, d.t2); return a => { const u = leer(a), g = +String(a).match(/(-?\d+)°$/)[1]; return g >= 0 && g < 360 && (d.div ? cerca(mul(u, w), z) : cerca(u, mul(z, w))); }; },
  'a-binomica': d => a => cerca(leer(a), polar(2 * d.h, d.g)),
  'potencia-polar': d => a => cerca(leer(a), pot(polar(d.m, d.t), d.n)),
  raiz: d => a => cerca(pot(leer(a), d.n), polar(d.M, d.T)),
  'centro-radio': d => a => { const c = centro(a); return !!c && cerca(c.c, d.z0) && c.R === d.R; },
  distancia: d => a => cerca(leer(a), [Math.hypot(d.z[0] - d.w[0], d.z[1] - d.w[1]), 0]),
  extremo: d => { let best = d.mayor ? -Infinity : Infinity; for (let g = 0; g < 360; g += 0.01) { const p = polar(d.R, g), m = Math.hypot(d.z0[0] + p[0], d.z0[1] + p[1]); best = d.mayor ? Math.max(best, m) : Math.min(best, m); } return a => Math.abs(leer(a)[0] - best) < 1e-3 && Math.abs(leer(a)[1]) < 1e-9; },
};
const cumplen = p => p.alternativas.filter(a => ESPERA[p._datos.tipo](p._datos)(a.texto));

test('casos.json: la alternativa esperada es la marcada', () => {
  assert.ok(casos.casos.length >= 15);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo, `semilla ${c.semilla}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `semilla ${c.semilla}`);
  }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), [...gen.TIPOS].sort(), 'un caso por tipo');
});

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  const vistos = new Set();
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = cumplen(p);
    vistos.add(p._datos.tipo);
    assert.equal(ok.length, 1, `${idea} ${p._datos.tipo} semilla ${s}: cumplen ${ok.map(a => a.texto).join(' | ')} de ${p.alternativas.map(a => a.texto).join(' | ')}`);
    assert.ok(ok[0].correcta, `${idea} semilla ${s}: la que cumple no es la marcada`);
    assert.equal(p.alternativas.length, 4);
  }
  assert.equal(vistos.size, gen.TIPOS.length, 'salen todos los tipos');
});

test('tipos por idea: las seis ideas de la teoría, cada una con un tipo de examen', () => {
  const def = require('../../contenido/teoria/algebra/numeros-complejos.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA).sort(), def.ideas.map(i => i.id).sort());
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), `${idea}: sin tipo de examen`);
    for (let s = 0; s < 60; s++) assert.ok(tipos.includes(gen.generar(s, { idea })._datos.tipo));
  }
});

test('explicaciones, colores, notación y datos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.solucion.map(plano), ...p.alternativas.flatMap(a => [a.texto, a.error ? a.error.explicacion : ''])].join(' ¦ ');
    assert.ok(!/NaN|undefined|null|Infinity|\d\.\d|\+ −|− −|[_^]/.test(todo), `semilla ${s}: ${todo}`);
    assert.ok(!/(^|[^\d,])1i\b|\b1z\b/.test(todo), `semilla ${s}: coeficiente 1 escrito`);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.match(a.error.explicacion, /^Bien /, `semilla ${s}`);
      assert.ok(a.error.explicacion.includes(a.texto), `semilla ${s}: la explicación no dice lo que da el error (${a.texto})`);
      assert.ok(['hipotesis', 'documentado', 'parcial'].includes(a.error.respaldo));
    }
    for (const k of Object.values(p.variables)) assert.ok(['o', 'i', 'f'].includes(k.color), 'ni carmín ni verde en la práctica');
    assert.ok(p.datos.length >= 1);
    const correcta = p.alternativas.find(a => a.correcta).texto;
    for (const d of p.datos) { assert.ok(d.split(/\s+/).length <= 24, d); assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Fíjate)/.test(d)); assert.ok(correcta.length < 3 || !d.includes(correcta), `semilla ${s}: el dato trae la respuesta`); }
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 1500; s++) { const p = gen.generar(s), t = plano([p.enunciado, p.pregunta]); for (const x of ['7 − 2i', '4 + i', 'u⁴ = 1', '(2 + i)| = 3']) assert.ok(!t.includes(x), `semilla ${s}: ${t}`); }
});

test('papel: 8 problemas de las seis ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const pr of papel.problemas) assert.match(pr.enunciado, /Datos: /);
  const ideas = new Set(Array.from({ length: 8 }, (_, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 6);
});

// Auditoría (10 dic 2026, rutinas/auditoria/algebra.numeros-complejos.md): fallan con la versión del constructor.
test('el enunciado no da el método: ni «se repiten cada cuatro» ni «el cuadrado es un imaginario puro»', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const t = plano(gen.generar(s, { idea }).enunciado);
    assert.ok(!/se repiten cada cuatro|imaginario puro/.test(t), `${idea} semilla ${s}: ${t}`);
  }
});
test('ningún distractor queda a menos del 2 % de la correcta (400 semillas por idea)', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = p.alternativas.find(a => a.correcta);
    if (/cis|Centro/.test(ok.texto)) continue;
    const v = leer(ok.texto); if (!v.every(Number.isFinite)) continue;
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const w = leer(a.texto); if (!w.every(Number.isFinite)) continue;
      assert.ok(Math.hypot(w[0] - v[0], w[1] - v[1]) >= 0.02 * Math.hypot(v[0], v[1]), `${idea} semilla ${s}: ${a.texto} junto a ${ok.texto}`);
    }
  }
});
