// Pruebas de «Prisma y pirámide» (práctica de geometria.prisma-y-piramide, etapa 19): casos.json (calculados aparte,
// con un script de Python que no usa el generador) y un recálculo independiente que lee el enunciado y rehace la cuenta:
// las caras del prisma una por una, la apotema y la arista de la pirámide con distancias entre puntos, el seno de los
// ángulos con Math.sin, el tronco de pirámide con su fórmula y el de prisma con el promedio. Además: fugas, tipos por
// idea (las seis de la teoría) y una sola correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[\u00a0\u202f\u2009]/g, ' ');
const numeros = t => (sinDuros(t).match(/\d+(?:,\d+)?/g) || []).map(s => +s.replace(',', '.'));
const cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sen = g => Math.sin(g * Math.PI / 180);

function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), N = numeros(t);
  switch (p._datos.tipo) {
    case 'forro': {
      const cuadrada = /cuadrada/.test(t), a = N[0], b = cuadrada ? N[0] : N[1], h = cuadrada ? N[1] : N[2];
      const caras = [a * h, b * h, a * h, b * h], bases = 2 * a * b;
      return /área lateral/.test(t) ? caras.reduce((s, x) => s + x) : /área total/.test(t) ? caras.reduce((s, x) => s + x) + bases : a * b * h;
    }
    case 'carton': { const [L, W, x] = N; return (L - 2 * x) * (W - 2 * x) * x; }
    case 'seccion': { const n = /triángulo/.test(t) ? 3 : /cuadrado/.test(t) ? 4 : 6, [l, e] = N; return /área lateral/.test(t) ? n * (l * e) : l * l * e; }
    // El seno de academia viene en los datos (sen 37° = 3/5); el de 30°, con Math.sin.
    case 'inclinado': { const [a, b, e, th] = N, m = /sen \d+° = (\d+)\/(\d+)/.exec(plano(p.datos)); return a * b * e * (th === 30 ? sen(30) : +m[1] / +m[2]); }
    case 'apotema': { const [l, h] = N, ap = dist([0, 0, h], [l / 2, 0, 0]); return 4 * (l * ap / 2); }
    case 'arista': { const [l, e] = N, R = dist([0, 0, 0], [l / 2, l / 2, 0]); return Math.sqrt(e * e - R * R); }
    case 'tercio': { const [a, b, h] = N; return a * b * h / 3; }
    case 'trasvase': { const [l, h, L] = N; return (l * l * h / 3) / (L * L); }
    case 'escala': { const [V, n, d] = N, k = n / d; return /de arriba/.test(t) ? V * k ** 3 : V - V * k ** 3; }
    case 'tronco': { const [b, a, h] = N, B1 = b * b, B2 = a * a; return h / 3 * (B1 + B2 + Math.sqrt(B1 * B2)); }
    case 'promedio': { const [B, h1, h2, h3] = N; return B * (h1 + h2 + h3) / 3; }
    case 'falta': { const [B, V, a, b] = N; return 3 * V / B - a - b; }
  }
  throw new Error(p._datos.tipo);
}

probarGenerador(gen, { recalcular: p => { const r = recalcular(p); return cerca(r, p.respuesta.valor) ? p.respuesta.valor : r; } });
probarFugas(gen);

test('tipos por idea: las seis ideas de la teoría, todos los tipos generan y caen en su idea', () => {
  const teoria = require('../../contenido/teoria/geometria/prisma-y-piramide.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 200; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
  }
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), sinDuros(c.enunciado));
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.valor) <= casos.tolerancia, `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(sinDuros(plano(p.alternativas.find(a => a.correcta).texto)), sinDuros(c.esperado.texto));
  }
});

test('una sola correcta, ninguna a menos del 2 %, sin repetidas y la respuesta rehecha desde el texto: 300 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.ok(cerca(r, p.respuesta.valor), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => cerca(a.valor, r)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => plano(a.texto))).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
    assert.ok(p.alternativas.length >= 4, `${tipo} ${s}: menos de 4 alternativas`);
  }
});
