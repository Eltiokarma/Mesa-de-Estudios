// Pruebas de «Funciones y sus gráficas» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en 400
// semillas por idea (se tantea con números en vez de despejar: la entrada se busca probando enteros, el dominio y el rango
// se miden recorriendo una grilla, el vértice se busca comparando alturas), fugas, los tipos por idea, los colores, el
// recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const num = t => +String(t).replace(/^S\/ | m$/g, '').replace(/−/g, '-').replace(',', '.');
const busca = (cond, lo = -300, hi = 300) => { const l = []; for (let i = lo; i <= hi; i++) if (cond(i)) l.push(i); if (l.length !== 1) throw new Error(`${l.length} soluciones`); return l[0]; };
const n2 = z => String(Math.round(z * 100) / 100).replace('-', '−').replace('.', ',');
const G = []; for (let i = -400; i <= 400; i++) G.push(i / 20);       // de −20 a 20, de 0,05 en 0,05
const extremos = vs => `[${n2(Math.min(...vs))}; ${n2(Math.max(...vs))}]`;
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'entrada': return busca(x => d.m * x + d.b === d.y);
    case 'dominio-raiz': { const ok = G.filter(x => !Number.isNaN(Math.sqrt(+(d.m * x + d.b).toFixed(6)))); return ok.includes(20) ? `[${n2(ok[0])}; +∞⟩` : `⟨−∞; ${n2(ok[ok.length - 1])}]`; }
    case 'rango-tramo': return extremos(G.filter(x => x >= d.a - 1e-9 && x <= d.b + 1e-9).map(x => (x - d.h) ** 2 + d.k));
    case 'pendiente': return busca(m => d.y1 + m * (d.x2 - d.x1) === d.y2);
    case 'eje': return busca(h => Math.abs(d.a - h) === Math.abs(d.b - h));
    case 'altura-max': { let M = -Infinity; for (let i = 0; i <= 1000; i++) { const x = i / 100; M = Math.max(M, -5 * x * x + d.B * x + d.c); } return Math.round(M * 1000) / 1000; }
    case 'piso-suma': return busca(n => n <= d.A && n + 1 > d.A) + d.N;
    case 'abs-raiz': return Math.max(d.p - d.q, d.q - d.p) - busca(r => r >= 0 && r * r === num(plano(p.enunciado).match(/√(\d+)/)[1]));
    case 'horas-completas': { let y = d.A, m = d.H * 60 + d.mi; while (m >= 60) { y += d.B; m -= 60; } return y; }
    case 'dos-pasos': { const g = x => x + d.q, F = x => d.m * x + d.p; return F(g(d.a)); }
    case 'operar': { const F = d.m * d.a + d.p, H = d.a ** 2 + d.q; return d.prod ? F * H : F - H; }
    case 'hallar-a': return busca(a => d.m * (d.t + d.q) + a === d.V);
    case 'punto': { const x = busca(z => z - d.h === d.p); return `(${n2(x)}; ${n2(d.q + d.k)})`; }
    // Se lee cada ecuación y se evalúa: en x = H da K y en x = H ± 1, K ∓ 1 (abajo) o K ± 1 (arriba).
    case 'desde-vertice': return p.alternativas.find(a => {
      const m = a.texto.match(/^y = (−?)\(x ([+−]) (\d+)\)² ([+−]) (\d+)$/), F = x => (m[1] ? -1 : 1) * (x + (m[2] === '+' ? 1 : -1) * +m[3]) ** 2 + (m[4] === '+' ? 1 : -1) * +m[5], u = d.ab ? -1 : 1;
      return F(d.H) === d.K && F(d.H + 1) === d.K + u && F(d.H - 1) === d.K + u;
    }).texto;
    case 'rango-volteado': return extremos(G.filter(y => y >= d.r - 1e-9 && y <= d.s + 1e-9).map(y => -y + d.k));
    case 'corte-y': return d.L * (0 - d.rs[0]) * (0 - d.rs[1]) * (0 - d.rs[2]);
    case 'cruces': { const F = x => d.rs.reduce((q, r, i) => q * Math.sign(x - r) ** d.ms[i], 1); return d.rs.filter(r => F(r - 0.5) !== F(r + 0.5)).length; }
    case 'coeficiente': return busca(a => a * (d.p - d.r1) * (d.p - d.r2) ** 2 === d.q);
    default: throw new Error(d.tipo);
  }
}
const igual = (e, valorG) => (typeof e === 'number' ? Math.abs(e - (typeof valorG === 'number' ? valorG : num(valorG))) < 1e-9 : e === String(valorG));
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = esperado(p);
    const ok = p.alternativas.filter(a => igual(V, a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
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
  const teoria = require('../../contenido/teoria/algebra/funciones.js');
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

test('un color por magnitud: entrada naranja, salida turquesa, punto clave violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', p: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: intervalos ⟨a; b⟩, signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0»', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|\+ 0\b|− 0\b|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d|\(−?\d+, /.test(todo), `semilla ${s}: ${todo}`);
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
    if (/\d{2,}|[⟨[{]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/y = x² [+] 3\b|x² − 6x [+] 5\b|⌊−1,2⌋|√x y g|√\(x − 2\) [+] 1|= −\(x − 1\)\(x [+] 1\)\(x − 2\)/.test(t), `semilla ${s}: ${t}`);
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
