// Pruebas de «Cilindro, cono y esfera» (práctica de geometria.solidos-de-revolucion, etapa 19): casos.json (calculados
// aparte, con un script de Python que no usa el generador) y un recálculo independiente que lee el enunciado y rehace la
// cuenta por otro camino: el cilindro y el cono por integración numérica de sus cortes, la generatriz y el corte de la
// esfera con distancias entre puntos, el sector con el largo de su arco, la zona con la fórmula del área de revolución
// (integral de 2π·y·ds) y Pappus restando cilindros o integrando la rosquilla. Además: fugas, tipos por idea (las seis
// de la teoría) y una sola correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[\u00a0\u202f\u2009]/g, ' ');
const numeros = t => (sinDuros(t).replace(/(\d) (\d{3})/g, '$1$2').match(/\d+(?:,\d+)?/g) || []).map(s => +s.replace(',', '.'));
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const PI = Math.PI;
// Integral de Simpson de f entre a y b (n par).
function simpson(fn, a, b, n = 2000) { const h = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += fn(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
// Volumen de un sólido cuyo corte a la altura y es un círculo de radio ρ(y) (o un anillo entre ρ₀ y ρ₁).
const volCortes = (rho, a, b, hueco = () => 0) => simpson(y => PI * (rho(y) ** 2 - hueco(y) ** 2), a, b);

function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), N = numeros(t);
  switch (p._datos.tipo) {
    case 'lata': {
      const [r, h] = N, lado = 2 * PI * r * h, tapas = 2 * PI * r * r;
      return /área lateral/.test(t) ? lado : /área total/.test(t) ? lado + tapas : volCortes(() => r, 0, h);
    }
    // El tronco de cilindro: el corte a la distancia x del eje del bisel tiene altura lineal entre g₁ y g₂.
    case 'bisel': { const [r, g1, g2] = N; return simpson(x => 2 * Math.sqrt(Math.max(0, r * r - x * x)) * ((g1 + g2) / 2 + (g2 - g1) / 2 * x / r), -r, r, 20000); }
    case 'cucurucho': { const [r, h] = N; return volCortes(y => r * y / h, 0, h); }
    case 'lateral': { const [r, h] = N, g = Math.hypot(r, h); return PI * r * g; }
    case 'angulo': { const [r, g] = N; return (2 * PI * r) / (2 * PI * g) * 360; }
    case 'gorro': { const [g, th] = N, arco = 2 * PI * g * th / 360; return arco / (2 * PI); }
    // Zona y casquete: área de revolución de la circunferencia x = √(R² − y²) entre dos alturas.
    case 'zona': {
      const casq = /casquete/.test(t), R = casq ? N[0] : N[1], h = casq ? N[1] : N[0], y0 = casq ? R - h : -h / 2;
      return simpson(y => 2 * PI * R, y0, y0 + h);
    }
    case 'casquete': {
      const [R, rc] = N, d = Math.sqrt(R * R - rc * rc), [a, b] = /pequeño/.test(t) ? [d, R] : [-R, d];
      return simpson(y => 2 * PI * R, a, b);
    }
    case 'pelota': { const R = /diámetro/.test(t) ? N[0] / 2 : N[0]; return volCortes(y => Math.sqrt(Math.max(0, R * R - y * y)), -R, R, () => 0); }
    case 'sube': { const [Rc, Rb] = N, bola = volCortes(y => Math.sqrt(Math.max(0, Rb * Rb - y * y)), -Rb, Rb); return bola / (PI * Rc * Rc); }
    case 'tubo': { const [w, h, c] = N; return PI * ((c + w) ** 2 - c ** 2) * h; }
    // La rosquilla: cada corte horizontal a la altura y es un anillo entre d − s y d + s, con s = √(r² − y²).
    case 'rosquilla': { const [r, d] = N; return simpson(y => { const s = Math.sqrt(Math.max(0, r * r - y * y)); return PI * ((d + s) ** 2 - (d - s) ** 2); }, -r, r, 20000); }
  }
  throw new Error(p._datos.tipo);
}
const tolDe = p => (['bisel', 'rosquilla', 'pelota', 'sube'].includes(p._datos.tipo) ? 1e-6 : 1e-9);

probarGenerador(gen, { recalcular: p => { const r = recalcular(p); return cerca(r, p.respuesta.valor, tolDe(p)) ? p.respuesta.valor : r; } });
probarFugas(gen);

test('tipos por idea: las seis ideas de la teoría, todos los tipos generan y caen en su idea', () => {
  const teoria = require('../../contenido/teoria/geometria/solidos-de-revolucion.js');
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
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.valor) <= casos.tolerancia * Math.max(1, c.esperado.valor), `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(sinDuros(plano(p.alternativas.find(a => a.correcta).texto)), sinDuros(c.esperado.texto));
  }
});

test('una sola correcta, ninguna a menos del 2 %, sin repetidas, sin NaN y la respuesta rehecha desde el texto: 400 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p), tol = tolDe(p);
    assert.ok(cerca(r, p.respuesta.valor, tol), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => cerca(a.valor, r, tol)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => plano(a.texto))).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
    assert.ok(p.alternativas.length >= 4, `${tipo} ${s}: menos de 4 alternativas`);
    const todo = JSON.stringify([p.enunciado, p.pregunta, p.datos, p.alternativas, p.solucion]);
    assert.ok(!/NaN|undefined|\[object Object\]|Infinity/.test(todo), `${tipo} ${s}: texto roto`);
  }
});

// Segunda auditoría (23 dic): en 4 de cada 10 casos la bola tenía el mismo radio que el balde.
test('«sube»: la bola es más angosta que el balde', () => {
  for (let s = 0; s < 200; s++) {
    const p = gen.generar(`bola-${s}`, { tipo: 'sube' }), [Rc, Rb] = numeros(plano(p.enunciado));
    assert.ok(Rb < Rc, `semilla ${s}: bola de ${Rb} cm en balde de ${Rc} cm`);
  }
});
