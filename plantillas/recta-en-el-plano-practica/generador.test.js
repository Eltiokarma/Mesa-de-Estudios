// Pruebas de «La recta en el plano» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en 400
// semillas por idea (se tantea con números, se mide con el cordel del topógrafo o la ley del coseno y se prueban puntos en
// las ecuaciones propuestas, sin las fórmulas del generador), fugas, los tipos por idea, los colores, el recuadro «Datos»,
// el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const num = t => +String(t).replace(/ .*$/, '').replace(/°$/, '').replace(/−/g, '-').replace(',', '.');
const busca = (cond, lo = -400, hi = 400, div = 1) => { const l = []; for (let i = lo * div; i <= hi * div; i++) if (cond(i / div)) l.push(i / div); if (l.length !== 1) throw new Error(`${l.length} soluciones`); return l[0]; };
const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), cero = z => Math.abs(z) < 1e-6;
const opcion = (p, cond) => { const l = p.alternativas.filter(a => cond(a.texto)); if (l.length !== 1) throw new Error(`${p._datos.tipo}: ${l.length} cumplen`); return l[0].texto; };
const par = t => { const m = t.match(/^\((−?[\d,]+); (−?[\d,]+)\)$/); return [num(m[1]), num(m[2])]; };
// «−3/4», «√3/3», «−√3», «2» → número
const val = t => { const s = /^−/.test(t) ? -1 : 1, [a, b] = t.replace(/^−/, '').split('/'); return s * (/^√/.test(a) ? Math.sqrt(+a.slice(1)) : num(a)) / (b ? +b : 1); };
// y = mx + b → { m, b }
const lin = t => { const m = t.replace(/[()]/g, '').match(/^y = (−?[\d/]*)x(?: ([+−]) (\d+))?$/); return { m: m[1] === '' ? 1 : m[1] === '−' ? -1 : val(m[1]), b: m[3] ? (m[2] === '−' ? -1 : 1) * +m[3] : 0 }; };
// Área por el cordel del topógrafo (suma de x · y siguiente menos y · x siguiente), sin elegir vértice.
const cordel = V => Math.abs(V.reduce((s, a, i) => { const b = V[(i + 1) % V.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
// Ángulo entre dos direcciones por el producto escalar.
const entre = (u, w) => Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / Math.PI;
// La menor distancia de un punto a una recta, sin la fórmula: búsqueda ternaria sobre la recta.
function aLaRecta(A, B, C, P) {
  const o = [0, -C / B], d = u => L(P, [o[0] + B * u, o[1] - A * u]);
  let a = -1000, b = 1000; for (let i = 0; i < 300; i++) { const m = a + (b - a) / 3, n = b - (b - a) / 3; if (d(m) < d(n)) b = n; else a = m; }
  return Math.round(d((a + b) / 2) * 1e4) / 1e4;
}
const cerca = (a, b) => Math.abs(a - b) < 0.3;   // 37° y 53° son aproximados
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'tramo': return busca(z => z > 0 && z * z === (d.A[0] - d.B[0]) ** 2 + (d.A[1] - d.B[1]) ** 2);
    case 'perimetro': return Math.round((L(d.A, d.B) + L(d.B, d.C) + L(d.C, d.A)) * 1e6) / 1e6;
    case 'equidista': return busca(t => cero(L([t, 0], [d.a, d.b]) - L([t, 0], [d.c, d.d])));
    case 'extremo': return opcion(p, t => { const B = par(t); return cero(L(d.A, d.M) - L(d.M, B)) && cero(L(d.A, B) - 2 * L(d.A, d.M)); });
    case 'reparto': return opcion(p, t => { const X = par(t); return cero(L(d.A, X) + L(X, d.B) - L(d.A, d.B)) && cero(L(d.A, X) * d.q - L(X, d.B) * d.p); });
    case 'prolonga': return opcion(p, t => { const B = par(t); return cero(L(d.A, d.X) + L(d.X, B) - L(d.A, B)) && cero(L(d.A, d.X) * d.q - L(d.X, B) * d.p); });
    // El baricentro deja tres triángulos de la misma área.
    case 'baricentro': return opcion(p, t => { const G = par(t), S = cordel(d.V); return [0, 1, 2].every(i => cero(cordel([G, d.V[i], d.V[(i + 1) % 3]]) - S / 3)); });
    case 'area': case 'cuadrilatero': return cordel(d.V);
    case 'a-angulo': return opcion(p, t => num(t) > 0 && num(t) < 180 && num(t) !== 90 && cero(Math.tan(num(t) * Math.PI / 180) - val(d.m)));
    case 'entre-puntos': { const s = d.B[1] > d.A[1] ? 1 : -1, u = [s * (d.B[0] - d.A[0]), s * (d.B[1] - d.A[1])]; return opcion(p, t => cerca(num(t), entre([1, 0], u))); }
    case 'falta': return num(opcion(p, t => { const s = d.y > d.A[1] ? 1 : -1; return cerca(entre([1, 0], [s * (num(t) - d.A[0]), s * (d.y - d.A[1])]), d.t); }));
    // Dos puntos de la recta (con x = 0 y con x = 1), y su pendiente.
    case 'leer': { const y = x => (-d.C - d.A * x) / d.B; return opcion(p, t => cero(val(t) - (y(1) - y(0)))); }
    case 'por-punto': return opcion(p, t => { const r = lin(t); return r.m === d.m && r.m * d.x + r.b === d.y; });
    case 'corte-x': return opcion(p, t => { const X = par(t); return X[1] === 0 && cero(cordel([d.A, d.B, X])); });
    case 'perpendicular': return opcion(p, t => cero(entre([1, val(t)], [d.B[0] - d.A[0], d.B[1] - d.A[1]]) - 90));
    case 'angulo': { const a = entre([1, val(d.m1)], [1, val(d.m2)]); return Math.round(Math.min(a, 180 - a) * 1e4) / 1e4; }
    case 'paso': return opcion(p, t => { const r = lin(t), a = entre([1, r.m], [1, d.m]); return cero(r.m * d.x + r.b - d.y) && (d.para ? Math.abs(a) < 1e-4 : cero(a - 90)); });
    case 'distancia': return aLaRecta(d.A, d.B, d.C, [d.x, d.y]);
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
  const teoria = require('../../contenido/teoria/trigonometria/recta-en-el-plano.js');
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

test('un color por magnitud: lo horizontal turquesa, lo vertical naranja, los ángulos carmín, lo pedido violeta; ni verde', () => {
  const COLOR = { x: 'i', y: 'o', h: 'h', p: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0»', () => {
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
    // En los tipos de ángulos, el dato es la tabla de tangentes conocidas: trae todos los ángulos, no solo el pedido.
    if (/\d{2,}|[⟨[{]/.test(c) && !['a-angulo', 'entre-puntos', 'angulo'].includes(p._datos.tipo)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const p = gen.generar(s), t = plano(p.enunciado);
    assert.ok(!/(?:recta de|está en|recto de) \(−2; 3\).*\(4; −5\)|pendiente −√3\.|pendiente 3 y pasa por el punto \(2; 1\)|\(1; 1\), \(2; 6\) y \(5; 2\)|pendiente 2\/3/.test(t), `semilla ${s}: ${t}`);
    if (p._datos.tipo === 'perpendicular') assert.notEqual(p.alternativas.find(a => a.correcta).texto, '−3/2', `semilla ${s}`);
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

// Auditoría del 23 dic: un código nombra un solo error (antes DIST-SIGNO era también «falta el otro avance» y AREA-CAJA,
// «falta el otro triángulo»).
test('códigos de error: el que da el avance sin sumarlo es SOLO-AVANCE, y ningún código junta errores de dos ideas', () => {
  const ideas = {};
  for (let s = 0; s < 2000; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.equal(/falta sumarlo a/.test(e), a.error.id === 'SOLO-AVANCE', `semilla ${s} (${a.error.id}): ${e}`);
      if (/falta el otro|falta el lado/.test(e)) assert.match(a.error.id, /^(DIST-UN-CATETO|DIST-UN-TRAMO|AREA-UN-TRIANGULO)$/, `semilla ${s}: ${e}`);
      (ideas[a.error.id] = ideas[a.error.id] || new Set()).add(p._datos.idea);
    }
  }
  // Los códigos de una familia se quedan en su idea, salvo los que nombran un error que no depende del tema.
  const comunes = /^(SOLO-AVANCE|DIV-MEDIO|PEND-SIGNO|PEND-INVERSA|ECU-B-PUNTO|ECU-SIGNO|PAR-PERP|PERP-SIGNO)$/;
  for (const [c, l] of Object.entries(ideas)) assert.ok(l.size === 1 || comunes.test(c), `${c} sale en ${[...l].join(', ')}`);
});
