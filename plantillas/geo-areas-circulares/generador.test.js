// Pruebas de «Longitud de la circunferencia y áreas circulares» (práctica de geometria.longitud-y-areas-circulares,
// etapa 13): casos.json (calculados aparte, con un script que no usa el generador), un recálculo independiente en 400
// problemas por tipo (lee el enunciado; la hoja se integra numéricamente), fugas, tipos por idea, el recuadro «Datos» en
// 400 semillas, igualdades escritas, una sola alternativa que vale y la escritura de π (nunca «1π», números exactos).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const PI = Math.PI;
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const sinDuros = t => String(t).replace(/[   ]/g, ' ');
const palabras = x => sinDuros(plano(x)).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const casi = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const num = s => +String(s).replace(/ /g, '').replace(',', '.');
// Simpson en [a, b] con n tramos (n par).
const simpson = (g, a, b, n = 2000) => { const h = (b - a) / n; let s = g(a) + g(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h); return s * h / 3; };

// ---- Camino independiente: desde el enunciado ----
function recalcular(p) {
  const t = sinDuros(plano(p.enunciado) + ' ' + plano(p.pregunta)), k = p._datos.tipo, N = (t.match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(num);
  switch (k) {
    case 'borde': return 2 * PI * N[0];
    case 'avance': { const [d, n, pi] = N; return pi * d * n / 100; }
    case 'radioL': return N[0] * PI / (2 * PI);
    case 'contorno': return 2 * N[0] + 2 * PI * N[0] / 4;
    case 'area': return PI * N[0] ** 2;
    case 'diam': return PI * (N[0] / 2) ** 2;
    case 'veces': return (PI * (N[1] / 2) ** 2) / (PI * (N[0] / 2) ** 2);
    case 'desdeL': { const r = N[0] * PI / (2 * PI); return PI * r * r; }
    case 'mantel': return PI * (N[0] / 2 + N[1]) ** 2;
    case 'arco': { const [r, th] = N; return 2 * PI * r * th / 360; }
    case 'sector': { const [r, th] = N; return PI * r * r * th / 360; }
    case 'perim': { const [r, th] = N; return 2 * r + 2 * PI * r * th / 360; }
    case 'angulo': { const r = N[0], k2 = N.length > 1 ? N[1] : 1; return k2 * PI / (2 * PI * r) * 360; }
    case 'resto': { const [r, th] = N; return PI * r * r - PI * r * r * th / 360; }
    case 'corona': return PI * (N[0] ** 2 - N[1] ** 2);
    case 'ancho': return PI * ((N[0] + N[1]) ** 2 - N[0] ** 2);
    case 'razon': { const [a, b, s] = N, R = s * a / (a + b), r = s * b / (a + b); return PI * (R * R - r * r); }
    case 'seg90': { const r = N[0]; return PI * r * r / 4 - r * r / 2; }
    case 'tangente': { const h = N[0] / 2, r = 7, R = Math.hypot(r, h); return PI * (R * R - r * r); }
    case 'trapecio': { const [th, R, r] = N; return th / 360 * PI * (R * R - r * r); }
    case 'cuadCirc': return N[0] ** 2 - PI * (N[0] / 2) ** 2;
    case 'esquina': return N[0] ** 2 - PI * N[0] ** 2 / 4;
    case 'hoja': { const a = N[0]; return simpson(x => Math.max(0, Math.sqrt(a * a - x * x) - (a - Math.sqrt(a * a - (a - x) ** 2))), 0, a, 20000); }
    case 'lunulas': { const [a, b] = N, c = Math.hypot(a, b); return PI * a * a / 8 + PI * b * b / 8 + a * b / 2 - PI * c * c / 8; }
    default: throw new Error(`tipo sin recálculo: ${k}`);
  }
}

probarGenerador(gen, { recalcular, igual: (a, b) => casi(a, b, 0.01 + 1e-4 * Math.abs(b)) });
probarFugas(gen);

test('tipos por idea: las cinco ideas de la teoría, todos los tipos generan y caen en su idea; niveles 1 a 3', () => {
  const teoria = require('../../contenido/teoria/geometria/longitud-y-areas-circulares.js');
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
    assert.ok(casi(p.respuesta.valor, c.esperado.valor, casos.tolerancia), `${c.opciones.tipo}: ${p.respuesta.valor}`);
    assert.equal(sinDuros(p.alternativas.find(a => a.correcta).texto), c.esperado.texto);
  }
});

test('una sola correcta, ninguna a menos del 2 %, y la respuesta rehecha desde el texto: 400 semillas por tipo', () => {
  for (const tipo of gen.TIPOS) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`t${s}`, { tipo }), r = recalcular(p), tol = Math.max(0.01, 1e-4 * r);
    assert.ok(casi(r, p.respuesta.valor, tol), `${tipo} ${s}: ${r} contra ${p.respuesta.valor}`);
    assert.equal(p.alternativas.filter(a => casi(a.valor, r, tol)).length, 1, `${tipo} ${s}: más de una alternativa vale ${r}`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - r) >= 0.019 * r, `${tipo} ${s}: ${a.texto} a menos del 2 %`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${tipo} ${s}: alternativas repetidas`);
  }
});

test('escritura de π: cada alternativa dice su valor, sin «1π» ni coeficientes de tres decimales; ≈ solo si es aproximada', () => {
  // Lee «q ± kπ» (en cualquier orden) o un número solo, y lo compara con el valor de la alternativa.
  const leer = txt => {
    const t = sinDuros(txt).replace(/ (cm|m|dm)²?$| veces$|°$/, '').replace(/^≈ /, '');
    let total = 0;
    for (const m of t.replace(/ − /g, ' + −').split(' + ')) {
      const neg = m.startsWith('−'), s = neg ? m.slice(1) : m;
      const v = s === 'π' ? PI : s.endsWith('π') ? num(s.slice(0, -1)) * PI : num(s);
      assert.ok(Number.isFinite(v), `no se lee «${txt}»`);
      total += neg ? -v : v;
    }
    return total;
  };
  for (const tipo of gen.TIPOS) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`pi${s}`, { tipo });
    for (const a of p.alternativas) {
      assert.ok(!/(^|[^\d,])1π/.test(a.texto) && !/\d,\d{3}/.test(a.texto), `${tipo} ${s}: «${a.texto}»`);
      const exacta = /π/.test(a.texto) || Math.abs(Math.round(a.valor * 100) / 100 - a.valor) < 1e-9;
      if (!exacta) assert.ok(a.texto.startsWith('≈'), `${tipo} ${s}: «${a.texto}» es aproximado y no lleva ≈`);
      assert.ok(Math.abs(leer(a.texto) - a.valor) < 0.006, `${tipo} ${s}: «${a.texto}» no vale ${a.valor}`);
    }
  }
});

test('el recuadro «Datos»: lista de líneas cortas, sin la respuesta, sin consejos; π ≈ 3,14 solo si el enunciado lo pide (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), enun = plano(p.enunciado);
    assert.ok(Array.isArray(p.datos) && p.datos.length, `semilla ${s}: sin datos`);
    assert.equal(p.datos.includes('π ≈ 3,14'), /π ≈ 3,14/.test(enun), `semilla ${s}: π ≈ 3,14 en los datos y no en el enunciado, o al revés`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      assert.ok(!/[\^]/.test(d), `semilla ${s}: «^» en «${d}»`);
      const c = p.alternativas.find(a => a.correcta).texto;
      assert.ok(!sinDuros(d).includes(`= ${c}`), `semilla ${s}: el dato trae la respuesta «${c}»`);
    }
  }
});

test('igualdades escritas: toda cuenta «a op b = c» de la solución es cierta (400 semillas)', () => {
  const re = /(\d+(?: \d{3})*(?:,\d+)?)\s*([+−·÷])\s*(\d+(?: \d{3})*(?:,\d+)?)\s*=\s*(\d+(?: \d{3})*(?:,\d+)?)/g;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), t = sinDuros(p.solucion.map(plano).join(' '));
    for (const m of t.matchAll(re)) {
      const antes = t.slice(Math.max(0, m.index - 3), m.index), despues = t.slice(m.index + m[0].length, m.index + m[0].length + 2);
      if (/[a-zA-Zπ(+−÷·²√]\s*$/.test(antes) || /^\s*[·+−÷(a-zA-Zπ²√]/.test(despues)) continue;
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), r = { '+': a + b, '−': a - b, '·': a * b, '÷': a / b }[m[2]];
      assert.ok(Math.abs(r - c) < 0.006, `semilla ${s}: «${m[0]}» es falsa`);
    }
  }
});

// Auditoría del 3 dic: las lúnulas dicen qué región se pide, y la correcta (sin π) no es la única opción sin π.
test('geo-areas-circulares: las lúnulas traen su definición y otra opción sin π', () => {
  const G2 = require('./generador.js');
  for (let s = 0; s < 200; s++) {
    const g = G2.generar(s, { tipo: 'lunulas' });
    assert.ok(g.datos.some(d => /lúnulas son las partes de los semicírculos de los catetos/.test(d)), `${s}: sin la definición`);
    assert.ok(g.alternativas.filter(a => !/π/.test(a.texto)).length >= 2, `${s}: la correcta es la única sin π`);
  }
});
