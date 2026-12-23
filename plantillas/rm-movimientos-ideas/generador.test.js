// Pruebas del generador rm-movimientos-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del generador:
// lee el enunciado que ve el alumno y lo resuelve por otro camino (giros con seno y coseno, reflejos midiendo la
// distancia al espejo, fichas probando k uno por uno, la diagonal con Math.hypot).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const n = s => +String(s).replace('−', '-').replace(',', '.');
const pt = s => s.replace(/[()]/g, '').split('; ').map(n);
const k = p => `${Math.round(p[0] * 1e6) / 1e6 + 0};${Math.round(p[1] * 1e6) / 1e6 + 0}`;
const rot = (A, a, C = [0, 0]) => { const t = a * Math.PI / 180, x = A[0] - C[0], y = A[1] - C[1]; return [C[0] + x * Math.cos(t) - y * Math.sin(t), C[1] + x * Math.sin(t) + y * Math.cos(t)]; };
const N = '(−?[\\d,]+)', PT = '(\\(−?\\d+; −?\\d+\\))';

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
  let m;
  if ((m = t.match(new RegExp(`paso ${PT}\\. Su vértice A está en ${PT}`)))) { const d = pt(m[1]), A = pt(m[2]); return k([A[0] + d[0], A[1] + d[1]]); }
  if ((m = t.match(new RegExp(`A pasó de ${PT} a ${PT}\\. Su vértice B estaba en ${PT}`)))) { const [A, A2, B] = [m[1], m[2], m[3]].map(pt); return k([B[0] + A2[0] - A[0], B[1] + A2[1] - A[1]]); }
  if ((m = t.match(new RegExp(`A pasó de ${PT} a ${PT}\\. ¿Cuál fue el paso`)))) { const [A, A2] = [m[1], m[2]].map(pt); return k([A2[0] - A[0], A2[1] - A[1]]); }
  const sentido = s => (s === 'antihorario' ? 1 : -1);
  if ((m = t.match(new RegExp(`A${PT} gira (\\d+)° en sentido (\\w+) alrededor del origen`)))) return k(rot(pt(m[1]), sentido(m[3]) * +m[2]));
  if ((m = t.match(new RegExp(`gira (\\d+)° en sentido (\\w+) alrededor del chinche, en el origen O\\. Su punto A estaba en ${PT}`)))) return k(rot(pt(m[3]), sentido(m[2]) * +m[1]));
  if ((m = t.match(new RegExp(`A${PT} gira (\\d+)° en sentido (\\w+) alrededor del punto C${PT}`)))) return k(rot(pt(m[1]), sentido(m[3]) * +m[2], pt(m[4])));
  if ((m = t.match(new RegExp(`A${PT} se refleja en el eje (x|y)`)))) { const A = pt(m[1]); return k(m[2] === 'x' ? [A[0], -A[1]] : [-A[0], A[1]]); }
  if ((m = t.match(new RegExp(`A${PT} se refleja en la recta (x|y) = ${N}`)))) { const A = pt(m[1]), c = n(m[3]); if (m[2] === 'x') { const dist = A[0] - c; return k([c - dist, A[1]]); } const dist = A[1] - c; return k([A[0], c - dist]); }
  if ((m = t.match(new RegExp(`A${PT} respecto del punto C${PT}`)))) { const A = pt(m[1]), C = pt(m[2]); return k([C[0] - (A[0] - C[0]), C[1] - (A[1] - C[1])]); }
  if ((m = t.match(new RegExp(`foto de ${N} cm² se amplía con factor k = ${N}`)))) return String(Math.round(n(m[1]) * n(m[2]) ** 2 * 1e6) / 1e6);
  if ((m = t.match(new RegExp(`áreas de ${N} m² y ${N} m²\\. El perímetro del menor es ${N} m`)))) return String(n(m[3]) * Math.sqrt(n(m[2]) / n(m[1])));
  if ((m = t.match(/armada con (\d+) fichas .* Con (\d+) fichas/))) { let best = 0; for (let q = 1; +m[1] * q * q <= +m[2]; q++) best = +m[1] * q * q; return String(best); }
  if ((m = t.match(new RegExp(`moneda de ${N} cm de radio rueda sin resbalar por fuera de un (triángulo equilátero|cuadrado) de ${N} cm de lado`)))) { const r = n(m[1]), lados = m[2] === 'cuadrado' ? 4 : 3; return `${2 * r}|${lados * n(m[3])}`; }
  if ((m = t.match(new RegExp(`moneda de ${N} cm de radio rueda sin resbalar alrededor de un disco fijo de ${N} cm`)))) return String((n(m[2]) + n(m[1])) / n(m[1]));
  if ((m = t.match(new RegExp(`rueda de ${N} cm de radio rueda sin resbalar por un piso recto y da (\\d+) vueltas`)))) return `${2 * n(m[1]) * +m[2]}|0`;
  if ((m = t.match(new RegExp(`mide ${N} cm y gira (\\d+)°`)))) return `${2 * n(m[1]) * +m[2] / 360}|0`;
  if ((m = t.match(new RegExp(`caja de ${N} cm de alto y ${N} cm de ancho`)))) return `${Math.hypot(n(m[1]), n(m[2])) / 2}|0`;
  if ((m = t.match(new RegExp(`rectángulo de ${N} cm por ${N} cm gira 90°`)))) { const a = n(m[1]), b = n(m[2]); return `${Math.hypot(a, b) ** 2 / 4}|${a * b}`; }
  throw new Error(`no sé recalcular: ${t}`);
}
const igual = (a, b) => String(a) === String(b) || String(a).split('|').every((x, i) => Math.abs(+x - +String(b).split('|')[i]) < 1e-9) || String(a).split(';').every((x, i) => Math.abs(+x - +String(b).split(';')[i]) < 1e-9);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    assert.equal(p.respuesta.valor, c.esperado, c.semilla);
    assert.equal(gen.calc.resolver(c.entrada), c.esperado, c.semilla);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p._datos.idea, idea);
    assert.ok(igual(recalcular(p), p.respuesta.valor), `${idea} ${s}: ${recalcular(p)} y no ${p.respuesta.valor}`);
  }
});

test('las alternativas: textos distintos, una correcta, y cada incorrecta explica su error', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${s}: repetidas`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(a.error && a.error.id && a.error.explicacion, `${s}: sin explicación`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos; texto sin NaN, undefined ni decimales con punto', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length > 0);
    for (const d of p.datos) assert.ok(String(d).split(/\s+/).length <= 22, d);
    const txt = plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.solucion]);
    assert.ok(!/NaN|undefined|\d\.\d|(^|[^\d,])1π|\+ −|− −/.test(txt), txt);
  }
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });
