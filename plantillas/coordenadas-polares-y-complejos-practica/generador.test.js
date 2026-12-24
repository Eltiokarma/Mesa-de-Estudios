// Pruebas de «Coordenadas polares y complejos» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en
// 400 semillas por idea (cada alternativa se lee como texto, se pasa a un par de números y se compara con la cuenta en
// partes reales e imaginarias, sin las fórmulas del generador), fugas, los tipos por idea, los colores, el recuadro
// «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const limpio = t => String(t).replace(/[\s\u00a0]/g, '').replace(/−/g, '-').replace(/,/g, '.');
function real(s) {
  const m = s.replace(/[()°]/g, '').match(/^([+-]?)(\d*\.?\d*)(√\d+)?(π)?(?:\/(\d+))?$/); if (!m) throw new Error(`no es un número: «${s}»`);
  return (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2]) * (m[3] ? Math.sqrt(+m[3].slice(1)) : 1) * (m[4] ? Math.PI : 1) / (m[5] ? +m[5] : 1);
}
const pol = (r, g) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)];
function complejo(t) {
  const s = limpio(t); let m;
  if ((m = s.match(/^(.*?)cis(.+)$/))) return pol(m[1] === '' ? 1 : real(m[1]), real(m[2]));
  if ((m = s.match(/^(.*?)e\^\((-?)i(.+)\)$/))) return pol(m[1] === '' ? 1 : real(m[1]), real(m[2] + m[3]) * 180 / Math.PI);
  let re = 0, im = 0;
  for (const p of s.match(/[+-]?[^+-]+/g)) { if (/i$/.test(p)) im += real(p.slice(0, -1).replace(/^([+-]?)$/, '$11')); else re += real(p); }
  return [re, im];
}
const par = t => { const m = limpio(t).match(/^\((.+);(.+)\)$/); return [real(m[1]), real(m[2])]; };
const junto = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6 * Math.max(1, Math.hypot(...q));
const x = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], entre = (p, q) => { const d = q[0] ** 2 + q[1] ** 2, n = x(p, [q[0], -q[1]]); return [n[0] / d, n[1] / d]; };
const pot = (p, n) => { let z = [1, 0]; for (let k = 0; k < n; k++) z = x(z, p); return z; };
const de = ([p, q, s]) => p / q * Math.sqrt(s);
const opcion = (p, cond) => { const l = p.alternativas.filter(a => cond(a.texto)); if (l.length !== 1) throw new Error(`${p._datos.tipo}: ${l.length} cumplen`); return l[0].texto; };
const positivo = t => { const [r, g] = par(t); return r > 0 && g >= 0 && g < 360; }, dePar = t => pol(...par(t));
function esperado(p) {
  const d = p._datos, z = (r, t) => pol(r, t), e = (r, k) => pol(r, k * 15), es = w => opcion(p, t => junto(complejo(t), w));
  switch (d.tipo) {
    case 'cartesianas': return opcion(p, t => junto(par(t), pol(d.r, d.t)));
    case 'otro-nombre': return opcion(p, t => positivo(t) && junto(dePar(t), pol(d.r, d.t)));
    case 'paseo': { const A = pol(real(limpio(d.r0)), d.t0), [i, j] = { este: [1, 0], oeste: [-1, 0], norte: [0, 1], sur: [0, -1] }[d.hacia]; return opcion(p, t => positivo(t) && junto(dePar(t), [A[0] + i * d.d, A[1] + j * d.d])); }
    case 'binomica': case 'exp-binomica': return es(z(d.r, d.t));
    case 'trigonometrica': return es([de(d.a), de(d.b)]);
    // El complejo con esa parte y la otra propuesta apunta en la dirección dada.
    case 'falta-parte': return opcion(p, t => { const o = real(limpio(t)), w = d.pideB ? [d.dato, o] : [o, d.dato]; return junto(w, pol(Math.hypot(...w), d.t)); });
    case 'producto': return es(x(z(d.r1, d.t1), z(d.r2, d.t2)));
    case 'cociente': return es(entre(z(d.r1, d.t1), z(d.r2, d.t2)));
    case 'mezcla': return es(entre(x(z(d.r1, d.t1), z(d.r2, d.t2)), z(d.r3, d.t3)));
    case 'potencia': return es(pot(z(d.r, d.t), d.n));
    case 'menor': { let n = 1, g = d.t; while (g % 360) { g += d.t; n++; } return n; }
    case 'potencia-binomica': return es(pot([de(d.a), de(d.b)], d.n));
    case 'exp-operar': return es((d.div ? entre : x)(e(d.r1, d.k1), e(d.r2, d.k2)));
    case 'exp-cierre': return es(x(e(d.r1, d.k1), e(d.r2, d.k2)));
    default: throw new Error(d.tipo);
  }
}
const num = t => +String(t).replace(/\s/g, '').replace(',', '.');
const igual = (e, g) => (typeof e === 'number' ? e === (typeof g === 'number' ? g : num(g)) : e === String(g));
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = esperado(p), ok = p.alternativas.filter(a => igual(V, a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)}`); assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`); n++;
  }
  assert.equal(n, 2000);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo); assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las cinco ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con niveles 1, 2 y 3', () => {
  const teoria = require('../../contenido/teoria/trigonometria/coordenadas-polares-y-complejos.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea); assert.deepEqual(tipos.map(t => gen.NIVEL[t]), [1, 2, 3], idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, muestra lo que da su error y no nombra una letra', () => {
  for (let s = 0; s < 1500; s++) for (const a of gen.generar(s).alternativas.filter(q => !q.correcta)) {
    const e = a.error.explicacion;
    assert.match(e, /^Bien/, `semilla ${s}: ${e}`); assert.ok(e.includes(a.texto), `semilla ${s}: no muestra «${a.texto}»: ${e}`);
    assert.ok(!/\b(alternativa|opción|letra) [A-E]\b/.test(e), `semilla ${s}: ${e}`); assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: larga: ${e}`);
  }
});

test('un color por magnitud: largos naranja, giros carmín, partes turquesa, lo pedido violeta', () => {
  const COLOR = { r: 'o', h: 'h', x: 'i', p: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: signo menos tipográfico, sin «1i», «1 cis», «+ −», «− −» ni ángulos de 360° o más en las alternativas', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|(^|[^\d])1i|(^|[^\d/])1[\s\u00a0]cis|(^|[^\d])1e\^|(^|[^\d])1√|\+ −|− −|− \+|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\d\.\d/.test(todo), `semilla ${s}: ${todo}`);
    for (const a of p.alternativas) for (const m of a.texto.matchAll(/(\d+)°/g)) assert.ok(+m[1] < 360, `semilla ${s}: ${a.texto}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s); assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) { assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`); assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), l); }
    const c = p.alternativas.find(a => a.correcta).texto; if (c.length > 3) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen ${c}`);
  }
});

test('radianes solo en la idea exponencial, y sus datos dicen cuánto es π y qué es e^(iθ)', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) { const p = gen.generar(s, { idea }), t = plano(p.enunciado); assert.equal(/π/.test(t), idea === 'exponencial', t); if (idea === 'exponencial') assert.match(p.datos.join(' '), /e\^\(iθ\) es e elevado a iθ/); }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) { const t = plano(gen.generar(s).enunciado).replace(/\u00a0/g, ' '); assert.ok(!/\(−2; 30°\)|z = −2 − 2i|z = 2 cis 300° y w = 3 cis 120°|z = −1 \+ i\.|e\^\(iπ\)\.$/.test(t), `semilla ${s}: ${t}`); }
});

test('códigos: cada uno sale en alguna alternativa y dice siempre lo mismo', () => {
  const D = { CX19: /también se sumaron/, CX20: /también se multiplicaron/, CX21: /se restaron/, CX22: /se sumaron|se sumó/, CX23: /también se restaron/, CX24: /al revés/, CX30: /módulo también se eleva/, CX31: /se multiplicó por/, 'POL-CONJUGADO': /conjugado|signo contrario/, TR11: /se puso el/, CP14: /falta multiplicar/, CX11: /falta la raíz|sin elevar/, 'POL-CUADRANTE': /cuadrante|lado contrario del eje/, 'POL-INVERTIDO': /eso es w ÷ z/ }, vistos = new Set();
  for (let s = 0; s < 4000; s++) for (const a of gen.generar(s).alternativas) if (!a.correcta) { vistos.add(a.error.id); if (D[a.error.id]) assert.match(a.error.explicacion, D[a.error.id], `${s}`); }
  for (const c of require('node:fs').readFileSync(require('node:path').join(__dirname, 'generador.js'), 'utf8').matchAll(/(?:et|en|otro)\('([A-Z][A-Z0-9-]+)'/g)) assert.ok(vistos.has(c[1]), `${c[1]} no sale nunca`);
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las cinco ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8); for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  assert.equal(new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea)).size, 5);
});
