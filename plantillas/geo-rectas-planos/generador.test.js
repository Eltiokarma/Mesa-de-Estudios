// Pruebas de «Rectas y planos en el espacio» (práctica de geometria.geometria-del-espacio, etapa 16): casos.json
// (calculados aparte, con un script de Python que no usa el generador), un recálculo independiente que lee el enunciado y
// trabaja con coordenadas (distancia de un punto a una recta, distancia y ángulo entre dos rectas) o por fuerza bruta
// (triedros), tipos por idea, una sola correcta, el recuadro «Datos» e igualdades escritas.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[  ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
const numeros = t => (sinDuros(t).match(/\d+(?:,\d+)?/g) || []).map(num);
const casi = (a, b) => Math.abs(a - b) < 1e-6;

const res = (a, b) => a.map((x, i) => x - b[i]), pto = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), lar = a => Math.sqrt(pto(a, a));
const cruz = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const puntoRecta = (P, A, B) => lar(cruz(res(P, A), res(B, A))) / lar(res(B, A));
const entreRectas = (A, B, C, D) => { const u = res(B, A), v = res(D, C), n = cruz(u, v); return { d: Math.abs(pto(res(C, A), n)) / lar(n), ang: Math.acos(Math.abs(pto(u, v)) / (lar(u) * lar(v))) * 180 / Math.PI }; };
const cubo = (a, b, h) => ({ A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], E: [0, 0, h], F: [a, 0, h], G: [a, b, h], H: [0, b, h] });
const triedro = (a, b, c) => { const m = Math.max(a, b, c); return a + b + c < 360 && m < a + b + c - m; };
const NOT = { 30: Math.PI / 6, 37: Math.atan2(3, 4), 53: Math.atan2(4, 3) };
const enteros = f => { const xs = []; for (let x = 1; x < 360; x++) if (f(x)) xs.push(x); return xs; };

// La respuesta, rehecha desde el texto que lee el alumno.
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), n = numeros(t), tipo = p._datos.tipo;
  switch (tipo) {
    case 'cable': return lar(res([0, 0, n[0]], [n[1], 0, 0]));
    case 'altura': case 'sombra': case 'pie': return Math.sqrt(n[0] ** 2 - n[1] ** 2);
    case 'iguales': { const [c, x, y] = n, M = [x / 2, y / 2, 0]; assert.ok(casi(lar(M), lar(res(M, [x, 0, 0]))) && casi(lar(M), lar(res(M, [0, y, 0])))); return Math.sqrt(c * c - pto(M, M)); }
    case 'alto': return n[0] * Math.sin(NOT[n[1]]);
    case 'tramo': return Math.sqrt(n[0] ** 2 - (n[2] - n[1]) ** 2);
    case 'borde': return puntoRecta([0, 0, n[0]], [n[1], -5, 0], [n[1], 5, 0]);
    case 'hip': return puntoRecta([0, 0, n[2]], [n[0], 0, 0], [0, n[1], 0]);
    case 'tapa': return n[1] * Math.sin(NOT[n[0]]);
    case 'arista': return Math.hypot(n[1], n[2]);
    case 'plano': { const g = Math.asin(n[1] / n[0]) * 180 / Math.PI; return [30, 37, 53].reduce((m, z) => (Math.abs(z - g) < Math.abs(m - g) ? z : m)); }
    case 'dist': return n[0] - n[1];
    case 'angulo': { const V = cubo(1, 1, 1), m = /cruzadas (\w\w) y (\w\w)/.exec(t); return Math.round(entreRectas(V[m[1][0]], V[m[1][1]], V[m[2][0]], V[m[2][1]]).ang); }
    case 'caja': { const V = cubo(n[0], n[1], n[2]); return entreRectas(V.A, V.E, V.B, V.D).d; }
    case 'mayor': return Math.max(...enteros(x => triedro(n[0], n[1], x)));
    case 'cuenta': return enteros(x => triedro(n[0], n[1], x)).length;
    case 'mult': { const q = [...t.matchAll(/(\d+)x/g)].map(m => +m[1]); return q[3] * Math.max(...enteros(x => triedro(q[0] * x, q[1] * x, q[2] * x))); }
    default: throw new Error(`tipo sin recálculo: ${tipo}`);
  }
}

test('tipos por idea: las seis ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/geometria-del-espacio.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id), 'las mismas ideas que la teoría');
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
  }
  const niveles = new Set(); for (let s = 0; s < 400; s++) niveles.add(gen.generar(s)._datos.nivel);
  assert.deepEqual([...niveles].sort(), [1, 2, 3]);
});

test('casos.json: cada caso da el enunciado, el valor y el texto esperados (calculados aparte)', () => {
  assert.equal(casos.casos.length, gen.TIPOS.length);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), c.enunciado);
    assert.ok(casi(p.respuesta.valor, c.esperado.valor), c.opciones.tipo);
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, sin repetidas y la respuesta rehecha desde el texto: 300 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p);
    assert.ok(casi(r, p.respuesta.valor), `${tipo} ${s}: sale ${r} y el generador dice ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.equal(p.alternativas.filter(a => casi(a.valor, r)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
      assert.ok(a.error && a.error.explicacion && /^GE-ESP\d+$/.test(a.error.id), `${tipo} ${s}: distractor sin error`);
    }
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
    for (const a of p.alternativas) assert.ok(Number.isFinite(a.valor) && a.valor > 0 && !/NaN|undefined|null/.test(a.texto), `${tipo} ${s}: «${a.texto}»`);
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta y sin consejos (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta, y toda raíz «√(a² ± b²) = c» también (400 semillas)', () => {
  const re = /(\d+(?:,\d+)?)\s*([+−·÷])\s*(\d+(?:,\d+)?)\s*(?:÷\s*(\d+(?:,\d+)?)\s*)?=\s*(\d+(?:,\d+)?)/g;
  const rz = /√\((\d+(?:,\d+)?)² ([+−]) (\d+(?:,\d+)?)²\) = (\d+(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' '));
    for (const m of t.matchAll(rz)) { const a = num(m[1]), b = num(m[3]); assert.ok(casi(Math.sqrt(m[2] === '+' ? a * a + b * b : a * a - b * b), num(m[4])), `semilla ${s}: «${m[0]}» es falsa`); }
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index);
      if (/[a-zA-Z(+−÷·²³x<]\s*$/.test(antes) || /[x°²]/.test(m[0].replace(/°/g, ''))) continue;
      const a = num(m[1]), b = num(m[3]); let r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]]; if (m[4]) r /= num(m[4]);
      assert.ok(Math.abs(r - num(m[5])) < 0.006, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});

test('texto sin restos: ni NaN, ni undefined, ni «_», ni «^», ni decimales con punto', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`x${s}`, { tipo }), t = sinDuros(plano(p.enunciado) + plano(p.pregunta) + p.solucion.map(plano).join(' | ') + ' | ' + p.alternativas.map(a => a.texto + ' | ' + (a.error ? a.error.explicacion : '')).join(' | '));
    assert.ok(!/NaN|undefined|null|Infinity|[_^]|\d\.\d/.test(t), `${tipo} ${s}: «${t}»`);
  }
});
