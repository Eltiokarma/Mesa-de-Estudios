// Pruebas de «Ecuaciones trigonométricas» (práctica, Etapa 13): casos.json (calculados aparte, con un script que no usa
// el generador), un recálculo independiente en 600 problemas (cada ecuación resuelta por barrido de 0,25° en 0,25°, cada
// familia comparada con ese barrido) en el que una sola alternativa cumple y es la marcada, fugas, tipos por idea, el
// recuadro «Datos» en 400 semillas, los colores de la unidad y los ítems de la prueba del curso fuera de la práctica.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
const PI = Math.PI;
const F = { sen: g => Math.sin(g * PI / 180), cos: g => Math.cos(g * PI / 180), tan: g => (Math.abs(Math.cos(g * PI / 180)) < 1e-9 ? NaN : Math.tan(g * PI / 180)) };
// Las soluciones de h(x) = 0 en [a; b] por barrido de 0,25°.
function barrido(h, a, b, abA = false, abB = false) {
  const out = [];
  for (let k = Math.round(a * 4); k <= Math.round(b * 4); k++) {
    const x = k / 4;
    if ((abA && x === a) || (abB && x === b)) continue;
    const y = h(x);
    if (Number.isFinite(y) && Math.abs(y) < 1e-9) out.push(x);
  }
  return out;
}
const num = t => { let s = String(t).replace(/−/g, '-').replace(/,(\d)/g, '.$1').replace(/°$/, ''); if (/π/.test(s)) s = s.replace(/(\d)π/, '$1*180').replace(/^(-?)π/, '$1180'); return Function(`return (${s});`)(); };
const angulos = t => (String(t).match(/−?\d+(?:,\d+)?°/g) || []).map(num);
const mismo = (a, b) => a.length === b.length && [...a].sort((p, q) => p - q).every((v, i) => Math.abs(v - [...b].sort((p, q) => p - q)[i]) < 1e-6);
const CU = { Ninguna: 0, Una: 1, Dos: 2 };
const cuenta = t => (t in CU ? CU[t] : /^\d+$/.test(t) ? +t : NaN);
function familia(t) {
  const s = String(t).replace(/−/g, '-').replace(/·/g, '*').replace(/,(\d)/g, '.$1');
  const ramas = /±/.test(s) ? [s.replace('±', '+'), s.replace('±', '-')] : [s];
  const vals = new Set();
  for (const r of ramas) {
    let e = r.replace(/\(-1\)ᵏ/g, '((-1)**k)').replace(/°k/g, '*k').replace(/°/g, '');
    e = e.replace(/(\d)kπ/g, '$1*k*π').replace(/kπ/g, 'k*π').replace(/(\d)π/g, '$1*π').replace(/π/g, '180').replace(/\)\s*(\d|\()/g, ')*$1');
    const f = Function('k', `return (${e});`);
    for (let k = -80; k <= 80; k++) vals.add(Math.round(f(k) * 1e6) / 1e6);
  }
  return [...vals].filter(v => v >= -720 - 1e-9 && v <= 720 + 1e-9);
}
// Para cada tipo, qué alternativa cumple: se arma desde _datos, sin el código del generador.
function cumple(d) {
  const ec = (fn, u, n = 1) => x => F[fn](n * x) - u;
  const vta = (h, a = 0, b = 360) => barrido(h, a, b, false, true);
  switch (d.tipo) {
    case 'par-sen': case 'par-cos': case 'par-tan': { const s = vta(ec(d.fn, d.u)); return t => !/^Solo/.test(t) && mismo(angulos(t), s); }
    case 'cuantas-sen': { const n = vta(x => d.a * F.sen(x) + d.b - d.c).length; return t => cuenta(t) === n; }
    case 'suma-sen': { const S = vta(ec('sen', d.u)).reduce((p, q) => p + q, 0); return t => Math.abs(num(t) - S) < 1e-6; }
    case 'dos-cond': { const s = vta(x => Math.abs(F.sen(x) - F.sen(d.g)) + Math.abs(F.cos(x) - F.cos(d.g))); return t => mismo(angulos(t), s); }
    case 'familia': case 'general-rad': { const s = barrido(ec(d.fn, d.u), -720, 720); return t => mismo(familia(t), s); }
    case 'es-sol': return t => Math.abs(F[d.fn](num(t)) - d.u) < 1e-9;
    case 'contar': { const n = barrido(ec(d.fn, d.u), d.lo, d.hi, d.abLo, d.abHi).length; return t => cuenta(t) === n; }
    case 'suma-tramo': { const S = barrido(ec(d.fn, d.u), d.lo, d.hi, false, true).reduce((p, q) => p + q, 0); return t => Math.abs(num(t) - S) < 1e-6; }
    case 'nesima': { const s = barrido(ec(d.fn, d.u), 0, 2160, true); return t => Math.abs(num(t) - s[d.n - 1]) < 1e-6; }
    case 'fam-arg': { const s = barrido(ec(d.fn, d.u, d.n), -720, 720); return t => mismo(familia(t), s); }
    case 'cuantas-arg': { const n = vta(ec(d.fn, d.u, d.n)).length; return t => cuenta(t) === n; }
    case 'suma-arg': { const S = vta(ec(d.fn, d.u, d.n)).reduce((p, q) => p + q, 0); return t => Math.abs(num(t) - S) < 1e-6; }
    case 'producto': { const n = vta(x => F[d.f1](x) * (F[d.f2](x) - d.w)).length; return t => cuenta(t) === n; }
    case 'cuadratica': { const fn = F[d.fn], n = vta(x => 2 * (fn(x) - d.r1) * (fn(x) - d.r2)).length; return t => cuenta(t) === n; }
    case 'identidad': { const fn = F[d.fn], S = vta(x => (fn(x) - d.r1) * (fn(x) - d.r2)).reduce((p, q) => p + q, 0); return t => Math.abs(num(t) - S) < 1e-6; }
  }
  throw new Error(d.tipo);
}

test('recálculo independiente en 600 problemas: una sola alternativa cumple, y es la marcada', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), c = cumple(p._datos);
    const ok = p.alternativas.filter(a => c(a.texto));
    assert.equal(ok.length, 1, `semilla ${s} (${p._datos.tipo}): ${plano(p.enunciado)} ${plano(p.pregunta)} → ${p.alternativas.map(a => a.texto).join(' ; ')}`);
    assert.ok(ok[0].correcta, `semilla ${s}: la que cumple no es la marcada`);
  }
});

test('casos.json: cada caso da la alternativa correcta calculada aparte', () => {
  assert.ok(casos.casos.length >= 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `${c.semilla}: ${plano(p.pregunta)}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con los tres niveles', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 120; s++) { const p = gen.generar(s, { idea }); assert.ok(tipos.includes(p._datos.tipo), `${idea}: ${p._datos.tipo}`); vistos.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [1, 2, 3], idea);
  }
});

probarGenerador(gen, { semillas: 600 });
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^\d+$/.test(a.texto) ? +a.texto : NaN) });

test('cada explicación: 25 palabras o menos y sin «Incorrecto», «Elegiste» ni «La correcta»', () => {
  for (let s = 0; s < 400; s++) for (const a of gen.generar(s).alternativas.filter(x => !x.correcta)) {
    const ex = a.error.explicacion;
    assert.ok(palabras(ex) <= 25, `semilla ${s}: explicación larga «${ex}»`);
    assert.ok(!/^(Incorrecto|Elegiste|La correcta)/.test(ex), `semilla ${s}: «${ex}»`);
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      if (ok.length > 3) assert.ok(!d.includes(`= ${ok}`), `semilla ${s}: el dato «${d}» trae la respuesta ${ok}`);
    }
  }
});

test('colores de la unidad: x carmín; sen y tan naranja; cos turquesa; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.equal({ x: 'h', fv: 'o', fh: 'i' }[k], w.color, `semilla ${s}: ${k} en ${w.color}`);
  }
});

test('prueba del curso: tri-26 y tri-27 no salen en la práctica', () => {
  const vistos = new Set();
  for (let s = 0; s < 1500; s++) { const p = gen.generar(s); vistos.add(`${plano(p.enunciado)} ${plano(p.pregunta)}`); }
  for (const eq of ['sen x · (2 cos x + √3) = 0', 'cos x · (2 sen x − √2) = 0', 'tan x = √3/3 en', 'tan x = −√3/3 en', 'tan x = √3 en']) for (const v of vistos) assert.ok(!v.includes(eq), `«${eq}» en «${v}»`);
});

// Auditoría (3 dic): con u negativo, Datos trae la regla del signo; con u = 0 o ±1, el valor en el eje; ninguna línea
// dice el método («se resuelve para nx…»). Falla con la versión anterior (par-cos, dos-cond, familia, suma-tramo, *-arg).
test('Datos alcanzan: regla del signo con u negativo, valor en el eje con 0 o ±1, y sin el método', () => {
  const SIGNO = { sen: /sen\(−x\) = −sen x|sen\(π \+ x\) = −sen x/, cos: /cos\((180°|π) − x\) = −cos x|arccos\(−u\)/, tan: /tan\(−x\) = −tan x/ };
  const malos = [];
  for (const t of gen.TIPOS) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { tipo: t }), D = p.datos.join(' '), txt = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    if (/se resuelve|se despeja/.test(D)) malos.push(`${t} ${s}: método en Datos`);
    for (const m of txt.matchAll(/(sen|cos|tan) \d?x = −(\d*√?\d*(?:\/\d+)?)(?![\d√/])/g)) {
      const u = num(m[2].replace(/(\d)√(\d)/, '$1*Math.sqrt($2)').replace(/√(\d)/, 'Math.sqrt($1)'));
      if (m[1] !== 'tan' && Math.abs(u - 1) < 1e-9) { if (!new RegExp(`${m[1]} ?(270°|180°|π|\\(3π/2\\)) = −1`).test(D)) malos.push(`${t} ${s}: ${txt}`); }
      else if (!SIGNO[m[1]].test(D)) malos.push(`${t} ${s}: ${txt}`);
    }
  }
  assert.deepEqual([...new Set(malos)].slice(0, 6), []);
});
