// Pruebas del generador rm-datos-ideas: casos.json (verificados aparte, scratchpad razonamiento-matematico/casos.py), los
// tipos por idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las
// fórmulas del generador: busca la respuesta por fuerza bruta desde los datos del problema (casillas, empates y partidos
// ganados probando valores; partidos contando parejas; goles probando todos los marcadores; suficiencia caso por caso).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const casi = (a, b) => Math.abs(a - b) < 1e-9;
const busca = (f, max = 3000) => { const s = []; for (let x = 0; x <= max; x++) if (f(x)) s.push(x); assert.equal(s.length, 1); return s[0]; };
function marcadores(t, filtro) {
  const s = new Set();
  for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) for (let c = 0; c <= 8; c++) for (let d = 0; d <= 8; d++) for (let e = 0; e <= 8; e++) for (let f = 0; f <= 8; f++)
    if (a + c === t[0][0] && b + d === t[0][1] && b + e === t[1][0] && a + f === t[1][1] && d + f === t[2][0] && c + e === t[2][1] && filtro(a, b)) s.add(`${e},${f}`);
  return [...s].map(x => x.split(',').map(Number));
}
function suficiencia(d) {
  const ok = (x, y, k) => ({ suma: x + y === k.n, lin: 2 * x + 4 * y === k.n, dif: x - y === k.n, val: y === k.n, dbl: 2 * (x + y) === k.n }[k.k]);
  const f = { x: (x, y) => x, y: (x, y) => y, suma: (x, y) => x + y, dif: (x, y) => x - y }[d.q];
  const resp = ds => { const r = new Set(); for (let x = 1; x <= 60; x++) for (let y = 1; y <= 60; y++) if (ds.every(k => ok(x, y, k))) r.add(f(x, y)); return r.size; };
  const a = resp([d.d1]) === 1, b = resp([d.d2]) === 1, j = resp([d.d1, d.d2]);
  assert.ok(j >= 1, 'los datos son compatibles');
  return a && b ? 4 : a ? 1 : b ? 2 : j === 1 ? 3 : 5;
}
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'fila': return busca(x => d.a + x === d.T);
    case 'general': return busca(x => d.R1 + d.c + x === d.G);
    case 'cruce': return busca(x => (d.M - x) + d.h === d.L && x <= d.M);
    case 'sector': return busca(x => x * 360 === d.T * d.g);
    case 'veces': return busca(x => x * d.b === d.a * 100, 100000) / 100;
    case 'secdif': { const gx = busca(x => d.gs[0] + d.gs[1] + d.gs[2] + x === 360); return busca(x => x * d.gs[2] === d.gs[2] * d.por * gx, 100000); }
    case 'parte': return busca(x => x * 100 === d.T * d.p);
    case 'juntar': { const ap = busca(x => x * 100 === d.n1 * d.p1 + d.n2 * d.p2); return busca(x => x * (d.n1 + d.n2) === ap * 1000, 100000) / 10; }
    case 'deellos': { const m = busca(x => x * 100 === d.N * d.p); return busca(x => x * 100 === m * d.q); }
    case 'partidos': { let k = 0; for (let i = 0; i < d.n; i++) for (let j = i + 1; j < d.n; j++) k++; return k * d.v; }
    case 'empates': { let G = 0; for (let i = 0; i < d.n; i++) for (let j = i + 1; j < d.n; j++) G++; return busca(E => E <= G && 3 * (G - E) + 2 * E === d.S); }
    case 'equipo': return busca(g => { const e = d.J - d.pp - g; return e >= 0 && 3 * g + e === d.S; });
    case 'casilla': return busca(x => d.gf[0] + d.gf[1] + d.gf[2] === d.gc[0] + d.gc[1] + x);
    case 'partido': { const s = new Set(marcadores(d.t, () => true).map(([e, f]) => e + f)); assert.equal(s.size, 1); return [...s][0]; }
    case 'marcador': { const s = marcadores(d.t, (a, b) => a === d.a && b === d.b); assert.equal(s.length, 1, 'un solo marcador posible'); return 10 * s[0][0] + s[0][1]; }
    default: return suficiencia(d);
  }
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
  assert.deepEqual(casos.casos.map(c => c.entrada.tipo).sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo por fuerza bruta coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 200; s++) {
      const p = gen.generar(`t-${s}`, { idea });
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
      assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s} (${p._datos.tipo}): ${p.respuesta.valor} ≠ ${recalcular(p)}`);
      assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
    }
    assert.equal(vistos.size, tipos.length, `${idea}: no salen todos sus tipos`);
  }
});

test('las alternativas incorrectas dan valores y textos distintos de la correcta (a más del 2 %), y explican su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea }), c = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(Math.abs(a.valor - p.respuesta.valor) >= 0.02 * Math.abs(p.respuesta.valor) && a.texto !== c.texto, `${idea} ${s}`);
      assert.ok(/^T\d\d$/.test(a.error.id), a.error.id);
      assert.ok(!/NaN|undefined/.test(a.texto), `${idea} ${s}: ${a.texto}`);
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin la respuesta y sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    assert.equal(p.unidadCatalogo, 'razonamiento-matematico.tablas-graficos-y-suficiencia');
  }
});

test('los textos concuerdan: nada de «1 partidos», «_» ni «^»', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = [plano(p.enunciado), plano(p.pregunta), plano(p.solucion), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.ok(!/[_^]|\b1 (partidos|goles|empates|sacos|alumnos|gallinas|cuyes|animales|patas)\b/.test(t.replace(/más de 1 /g, '')), `semilla ${s}: ${t.slice(0, 200)}`);
  }
});

probarGenerador(gen, { recalcular });

// Auditoría (10 dic): la correcta no se adivina por su valor. Antes era la menor de las cinco en 90 de cada 100 en
// «partido», 83 en «deellos», 62 en «casilla», 55 en «sector», 54 en «general» y 43 en «empates».
test('en cada tipo numérico, la correcta no es la menor ni la mayor de las alternativas más de 4 de cada 10 veces (400 semillas)', () => {
  const valor = t => { const m = String(t).replace(/(\d) (\d)/g, '$1$2').match(/\d+(,\d+)?/g); return m && m.length === 1 ? +m[0].replace(',', '.') : null; };
  for (const tipo of Object.values(gen.TIPOS_POR_IDEA).flat()) {
    let n = 0, menor = 0, mayor = 0;
    for (let s = 0; s < 400; s++) {
      const al = gen.generar('fuga' + s, { tipo }).alternativas, xs = al.map(a => valor(a.texto));
      if (xs.some(x => x === null)) continue;
      const c = xs[al.findIndex(a => a.correcta)]; n++;
      if (c === Math.min(...xs)) menor++; if (c === Math.max(...xs)) mayor++;
    }
    if (n >= 100) { assert.ok(menor / n <= 0.4, `${tipo}: la menor ${menor} de ${n}`); assert.ok(mayor / n <= 0.4, `${tipo}: la mayor ${mayor} de ${n}`); }
  }
});
