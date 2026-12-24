// Pruebas de «Cónicas» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en 400 semillas por idea
// (se recorren las curvas punto por punto, se miden distancias y se prueban puntos en las ecuaciones propuestas, sin las
// fórmulas del generador), fugas, los tipos por idea, los colores, el recuadro «Datos», el papel, que toda cónica
// generada existe y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const num = t => +String(t).replace(/ .*$/, '').replace(/−/g, '-').replace(',', '.');
const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), cero = z => Math.abs(z) < 1e-6;
const opcion = (p, cond) => { const l = p.alternativas.filter(a => cond(a.texto)); if (l.length !== 1) throw new Error(`${p._datos.tipo}: ${l.length} cumplen`); return l[0].texto; };
const par = t => { const m = t.match(/^\((−?[\d,]+); (−?[\d,]+)\)$/); return m && [num(m[1]), num(m[2])]; };
const val = t => { const s = /^−/.test(t) ? -1 : 1, [a, b] = t.replace(/^−/, '').split('/'); return s * num(a) / (b ? +b : 1); };
const r4 = x => Math.round(x * 1e4) / 1e4;
// Recorre la curva en n pasos y se queda con el menor (o el mayor) valor.
const vueltas = (fn, n = 200000) => ({ min: () => { let m = Infinity; for (let i = 0; i < n; i++) m = Math.min(m, fn((2 * Math.PI * i) / n)); return m; }, max: () => { let m = -Infinity; for (let i = 0; i < n; i++) m = Math.max(m, fn((2 * Math.PI * i) / n)); return m; } });
// «(x − 3)² + (y + 2)² = 25» → F(x, y)
function ecuacion(t) {
  const [l, r] = t.replace(/−/g, '-').replace(/²/g, '^2').replace(/\s/g, '').split('=');
  const js = e => e.replace(/(\d)([xy(])/g, '$1*$2').replace(/([xy)])([xy(])/g, '$1*$2').replace(/\^/g, '**').replace(/-/g, '+-1*');
  return new Function('x', 'y', `return (${js(l)}) - (${js(r)});`);
}
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'radio': { const F = (x, y) => x * x + y * y + d.Dd * x + d.E * y + d.G;
      // Se busca el radio que deja cuatro puntos del borde a la misma distancia del punto que equidista de todos.
      for (let r = 1; r < 60; r++) { const c = [-d.Dd / 2, -d.E / 2]; if ([[r, 0], [0, r], [-r, 0], [0, -r]].every(([u, w]) => cero(F(c[0] + u, c[1] + w)))) return r; } throw new Error('radio'); }
    case 'diametro': return opcion(p, t => { const F = ecuacion(t), M = [(d.A[0] + d.B[0]) / 2, (d.A[1] + d.B[1]) / 2], h = [(d.B[0] - d.A[0]) / 2, (d.B[1] - d.A[1]) / 2];
      return cero(F(...d.A)) && cero(F(...d.B)) && cero(F(M[0] - h[1], M[1] + h[0])) && F(...M) < 0; });
    case 'cercano': return Math.round(vueltas(t => L(d.Q, [d.h + d.r * Math.cos(t), d.k + d.r * Math.sin(t)])).min() * 1e3) / 1e3;
    case 'foco': return opcion(p, t => { const F = par(t); if (!F) return false; const pts = [-3, 1, 4].map(s => (d.eje === 'y' ? [s, s * s / (4 * d.p)] : [s * s / (4 * d.p), s]));
      return pts.every(P => cero(L(P, F) - (d.eje === 'y' ? Math.abs(P[1] + F[1]) : Math.abs(P[0] + F[0])))) && (F[0] === 0 || F[1] === 0); });
    case 'ancho': { for (let w = 1; w < 400; w++) if (cero((w / 2) ** 2 - 4 * d.p * d.y)) return w; throw new Error('ancho'); }
    // Parábola por tres puntos (Lagrange): los pies (−w; 0) y (w; 0) y la cima (0; H).
    case 'arco': { const x = -d.w + d.s, X = [-d.w, 0, d.w], Y = [0, d.H, 0]; return r4(X.reduce((t, xi, i) => t + Y[i] * X.reduce((q, xj, j) => (j === i ? q : q * (x - xj) / (xi - xj)), 1), 0)); }
    // Los focos son los dos puntos del eje mayor desde los que la suma de distancias no cambia.
    case 'focal': { const pts = [0.3, 1.1, 2.4, 4].map(t => [d.a * Math.cos(t), d.b * Math.sin(t)]); for (let c = 0.5; c < 40; c += 0.5) { const s = pts.map(P => L(P, [c, 0]) + L(P, [-c, 0])); if (s.every(x => cero(x - s[0]))) return 2 * c; } throw new Error('focal'); }
    case 'cuerda': return r4(2 * L([0, d.b], [d.c, 0]));
    case 'orbita': { const a = d.a, b = a * Math.sqrt(1 - d.e * d.e); return Math.round(vueltas(t => L([a * Math.cos(t), b * Math.sin(t)], [a * d.e, 0])).min() * 1e3) / 1e3; }
    case 'centro-foco': { const a = Math.sqrt(d.A), b = Math.sqrt(d.B), pts = [0.2, 0.9, 1.7].map(u => [a * Math.cosh(u), b * Math.sinh(u)]);
      for (let c = 1; c < 60; c++) { const s = pts.map(P => L(P, [-c, 0]) - L(P, [c, 0])); if (s.every(x => cero(x - s[0]))) return c; } throw new Error('centro-foco'); }
    case 'estaciones': { const l = []; for (let x = -d.c; x <= d.c; x++) { const d1 = L([x, 0], [-d.c, 0]), d2 = L([x, 0], [d.c, 0]); if ((d.lado > 0 ? d1 - d2 : d2 - d1) === d.D) l.push(x); } assert.equal(l.length, 1); return l[0]; }
    // Lejos del centro, y/x de la rama tiende a la pendiente de la asíntota.
    case 'asintota': { const b = Math.sqrt(d.c * d.c - d.a * d.a), X = 1e7, Yy = b * Math.sqrt(X * X / (d.a * d.a) - 1); return opcion(p, t => Math.abs(val(t) - Yy / X) < 1e-5); }
    // Se recorre la recta y se cuentan los cruces con el borde (cambios de signo de x² + y² − r²) y los toques exactos.
    case 'cortes': { const g = x => x * x + d.k * d.k - d.r * d.r; let n = 0; for (let i = -40000; i < 40000; i++) { const a = g(i / 1000), b = g((i + 1) / 1000); if (a === 0) n++; else if (a * b < 0) n++; } return ['ninguno', 'uno', 'dos'][n]; }
    // La regla tangente queda a un radio del centro: se busca n con la menor distancia del centro a la recta.
    case 'tangente': { for (let n = 0.5; n < 100; n += 0.5) { let m = Infinity; for (let i = 0; i <= 4000; i++) { const x = -50 + i / 40; m = Math.min(m, Math.hypot(x, x + n)); } if (Math.abs(m - Math.sqrt(d.r2)) < 1e-3) return n; } throw new Error('tangente'); }
    case 'contacto': return opcion(p, t => { const P = par(t); return P && cero(P[1] * P[1] - 4 * d.p * P[0]) && cero(P[1] - d.m * P[0] - d.n) && cero(2 * d.p / P[1] - d.m); });
    case 'indicador': return d.B * d.B - 4 * d.A * d.C;
    // Clase por los valores propios de la parte cuadrática: mismo signo, elipse; uno nulo, parábola; signos opuestos, hipérbola.
    case 'clase': { const tr = d.A + d.C, det = d.A * d.C - d.B * d.B / 4, l1 = tr / 2 + Math.sqrt(tr * tr / 4 - det), l2 = tr / 2 - Math.sqrt(tr * tr / 4 - det);
      return Math.abs(l1 * l2) < 1e-9 ? 'una parábola' : l1 * l2 > 0 ? 'una elipse' : 'una hipérbola'; }
    case 'semieje': return Math.round(vueltas(t => Math.sqrt(d.K / (d.A + d.B * Math.cos(t) * Math.sin(t)))).max() * 1e3) / 1e3;
    default: throw new Error(d.tipo);
  }
}
const igual = (e, valorG) => (typeof e === 'number' ? Math.abs(e - (typeof valorG === 'number' ? valorG : num(valorG))) < 1e-3 : e === String(valorG));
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

test('toda cónica generada existe (400 semillas por idea)', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const d = gen.generar(s, { idea })._datos;
    if (d.tipo === 'radio') assert.ok(d.Dd * d.Dd / 4 + d.E * d.E / 4 - d.G > 0);
    if (d.tipo === 'cercano') assert.ok(L(d.Q, [d.h, d.k]) > d.r && d.r > 0);
    if (['foco', 'ancho', 'contacto'].includes(d.tipo)) assert.ok(d.p !== 0);
    if (d.tipo === 'focal') assert.ok(d.a > d.b && d.b > 0);
    if (d.tipo === 'cuerda') assert.ok(Math.hypot(d.b, d.c) === d.a && d.a > d.c);
    if (d.tipo === 'orbita') assert.ok(d.e > 0 && d.e < 1);
    if (d.tipo === 'asintota') assert.ok(d.c > d.a);
    if (d.tipo === 'estaciones') assert.ok(d.D < 2 * d.c);
    if (d.tipo === 'semieje') assert.ok(d.A > Math.abs(d.B) / 2 && d.K > 0);
    if (d.tipo === 'clase') { const I = d.B * d.B - 4 * d.A * d.C; if (I < 0) assert.ok(d.A > 0 && d.G < 0); if (I > 0) assert.ok(d.G !== 0); if (I === 0) assert.ok(d.E !== 0); }
  }
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/trigonometria/conicas.js');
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

test('un color: lo pedido va en violeta', () => {
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, { p: 'f' }[k], `semilla ${s}: ${k}`);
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
    if (/\d{2,}|[⟨[{]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const p = gen.generar(s), t = plano(p.enunciado), c = p.alternativas.find(a => a.correcta).texto;
    assert.ok(!/x² = −8y|x² \+ 4xy \+ y² = 1|x²\/9 \+ y²\/25 = 1|y = 2\b.*y² = 4x/.test(t), `semilla ${s}: ${t}`);
    assert.notEqual(c, '(x − 3)² + (y + 2)² = 25', `semilla ${s}`);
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

// Segunda auditoría (24 dic 2026): «Una curva cumple…» era falso en uno de cada cuatro indicadores (una forma negativa
// con el número suelto negativo no tiene puntos, y con I = 0 quedan dos rectas o nada).
test('indicador: la curva del enunciado existe y no es degenerada', () => {
  let vistos = 0;
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s, { idea: 'rotacion-ecuacion-general' }); if (p._datos.tipo !== 'indicador') continue;
    const { A, B, C } = p._datos, G = -num((plano(p.enunciado).match(/([\d,]+) = 0/) || [])[1]);
    assert.ok(G < 0, `semilla ${s}: número suelto`);
    // Barrido propio por direcciones: sobre el rayo de ángulo t, la expresión vale q(t)·r² + G; hay un punto de la curva
    // en ese rayo si q(t) y G tienen signos opuestos. Y no es un par de rectas (I ≠ 0 con G ≠ 0).
    let hay = false;
    for (let k = 0; k < 3600 && !hay; k++) { const t = Math.PI * k / 3600, x = Math.cos(t), y = Math.sin(t); if ((A * x * x + B * x * y + C * y * y) * G < 0) hay = true; }
    assert.ok(hay, `semilla ${s}: ${plano(p.enunciado)} no tiene puntos`);
    assert.notEqual(B * B - 4 * A * C, 0, `semilla ${s}: degenerada`);
    vistos++;
  }
  assert.ok(vistos > 300);
});

test('cortes: la solución dice cuántas soluciones hay, con buena concordancia', () => {
  const frases = new Set();
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s, { idea: 'recta-tangente' }); if (p._datos.tipo !== 'cortes') continue;
    const t = p.solucion.map(plano).join(' '); frases.add(t.replace(/^.*\. Esa/, 'Esa'));
    assert.doesNotMatch(t, /uno punto|ninguno puntos/);
    assert.match(plano(p.enunciado), /^El borde de una rueda cumple /);
  }
  assert.deepEqual([...frases].sort(), ['Esa ecuación no tiene solución: la respuesta es ninguno.', 'Esa ecuación tiene dos soluciones: la respuesta es dos.', 'Esa ecuación tiene una sola solución: la respuesta es uno.']);
});
