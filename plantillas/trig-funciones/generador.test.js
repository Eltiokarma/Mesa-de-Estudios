// Pruebas de «Funciones trigonométricas» (práctica): casos.json (calculados aparte, con un script que no usa el
// generador), un recálculo independiente en 600 problemas (barridos de x, periodos buscados como el menor corrimiento
// que repite la función, cortes contados por cambio de signo), fugas, tipos por idea, el recuadro «Datos» en 400
// semillas y los colores de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
const P = Math.PI;
const F = { sen: Math.sin, cos: Math.cos, tan: Math.tan };
const T = [[0,'0'],[1/2,'1/2'],[Math.sqrt(2)/2,'√2/2'],[Math.sqrt(3)/2,'√3/2'],[1,'1'],[Math.sqrt(3),'√3']];
const g = (a, b) => b ? g(b, a % b) : Math.abs(a);
function fr(x) { for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-7) { const k = g(n, d); const s = n < 0 ? '−' : ''; return d / k === 1 ? s + Math.abs(n / k) : `${s}${Math.abs(n / k)}/${d / k}`; } }
  for (const [v, t] of T) if (Math.abs(Math.abs(x) - v) < 1e-7) return (x < 0 ? '−' : '') + t;
  for (const [r, s] of [[Math.sqrt(3), '√3'], [Math.SQRT2, '√2']]) for (const c of [1, 2, 3, 4]) for (let d = 1; d <= 4; d++) for (let e = -8; e <= 8; e++) {
    if (Math.abs(e + c * r / d - x) < 1e-7) return `${e ? (e < 0 ? '−' + -e : e) + ' + ' : ''}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`;
    if (Math.abs(e - c * r / d - x) < 1e-7) return `${e ? (e < 0 ? '−' + -e : e) + ' − ' : '−'}${c === 1 ? '' : c}${s}${d === 1 ? '' : '/' + d}`; }
  return 'X' + x; }
function piq(x) { const k = x / P; for (let d = 1; d <= 12; d++) { const n = Math.round(k * d); if (Math.abs(k * d - n) < 1e-7) { const h = g(n, d); const nn = n / h, dd = d / h; return `${nn < 0 ? '−' : ''}${Math.abs(nn) === 1 ? '' : Math.abs(nn)}π${dd === 1 ? '' : '/' + dd}`; } } return 'X'; }
const barre = (f, a, b, N = 20000) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= N; i++) { const y = f(a + (b - a) * i / N); if (y < lo) lo = y; if (y > hi) hi = y; } return [lo, hi]; };
const per = (f, cand) => cand.find(T0 => { for (let i = 0; i < 300; i++) { const x = 0.137 + i * 0.0731; if (Math.abs(f(x + T0) - f(x)) > 1e-6) return false; } return true; });
const ent = n => (n < 0 ? `−${-n}` : `${n}`);
function resolver(d) {
  switch (d.tipo) {
    case 'extremo': { const [lo, hi] = [0, 0]; let best = null; for (let i = 1; i <= 7200; i++) { const x = i * 2 * P / 7200, y = F[d.fn](x); if (best === null || (d.que === 'máximo' ? y > best[1] + 1e-12 : y < best[1] - 1e-12)) best = [x, y]; } return piq(best[0]); }
    case 'posible': return d.valor;
    case 'cortes': { let c = 0, N = 199999; for (let i = 0; i < N; i++) { const a = d.n * P * i / N, b = d.n * P * (i + 1) / N; if ((F[d.fn](a) - d.k) * (F[d.fn](b) - d.k) < 0) c++; } return String(c); }
    case 'amplitud': { const [lo, hi] = barre(x => d.A * F[d.fn](x) + d.D, 0, 2 * P); return fr((hi - lo) / 2); }
    case 'extremo-ad': { const [lo, hi] = barre(x => d.A * F[d.fn](x) + d.D, 0, 2 * P); return fr(d.que === 'máximo' ? hi : lo); }
    case 'modelo': { const D = (d.M + d.m) / 2, A = (d.M - d.m) / 2; return `y = ${ent(D)} + ${A} ${d.fn} x`; }
    case 'periodo': case 'periodo-fraccion': return piq(per(x => F[d.fn](d.p / d.q * x), Array.from({ length: 600 }, (_, i) => (i + 1) * P / 60)));
    case 'suma': return piq(per(x => Math.sin(d.m * x) + Math.cos(d.n * x), Array.from({ length: 400 }, (_, i) => (i + 1) * P / 30)));
    case 'dominio-tan': return null;
    case 'periodo-tan': return piq(per(x => Math.tan(d.p / d.q * x), Array.from({ length: 600 }, (_, i) => (i + 1) * P / 60)));
    case 'asintota-b': return piq(d.impar * P / 2 / (d.p / d.q));
    case 'valor-sec': return d.valor;
    case 'rango-sec': { const f = d.fn === 'sec' ? x => 1 / Math.cos(x) : x => 1 / Math.sin(x); const vals = []; for (let i = 0; i < 20000; i++) { const y = d.A * f(i * 2 * P / 20000) + d.D; if (Math.abs(y) < 1e6) vals.push(y); } const fuera = vals; let lo = -Infinity, hi = Infinity; for (const y of fuera) { if (y <= d.D) lo = Math.max(lo, y); else hi = Math.min(hi, y); } return `⟨−∞; ${fr(lo)}] ∪ [${fr(hi)}; +∞⟩`; }
    case 'dominio-frac': { const den = { '1 − sen x': x => 1 - Math.sin(x), '1 + sen x': x => 1 + Math.sin(x), '1 − cos x': x => 1 - Math.cos(x), '1 + cos x': x => 1 + Math.cos(x) }[d.den]; const ceros = []; for (let i = 0; i < 24; i++) { const x = i * P / 12; if (Math.abs(den(x)) < 1e-12) ceros.push(x); } const x0 = ceros[0]; return `x = ${x0 === 0 ? '' : piq(x0) + ' + '}2kπ`; }
    case 'tramo': { const [lo, hi] = barre(F[d.fn], d.a * P / 180, d.b * P / 180); return `[${fr(lo)}; ${fr(hi)}]`; }
    case 'tramo-ad': { const [lo, hi] = barre(x => d.k * F[d.fn](x) + d.D, d.a * P / 180, d.b * P / 180); return `[${fr(lo)}; ${fr(hi)}]`; }
    case 'cuadratica': { const [lo, hi] = barre(x => { const u = F[d.fn](x); return u * u + d.p * u + d.q; }, 0, 2 * P, 40000); return `[${fr(lo)}; ${fr(hi)}]`; }
  }
}
function independiente(p) {
  const d = p._datos;
  if (d.tipo === 'dominio-tan') {
    const den = d.fn === 'tan' ? Math.cos : Math.sin;
    const malos = p.alternativas.filter(a => { const m = a.texto.match(/^(−?)(\d*)π(?:\/(\d+))?$/); const x = a.texto === '0' ? 0 : (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * P / (m[3] ? +m[3] : 1); return Math.abs(den(x)) < 1e-9; });
    assert.equal(malos.length, 1, 'una sola alternativa fuera del dominio');
    return malos[0].texto;
  }
  if (d.tipo === 'suma') {
    const m = plano(p.enunciado).match(/y = (sen|cos) (\d+)x \+ (sen|cos) (\d+)x/);
    return piq(per(x => F[m[1]](+m[2] * x) + F[m[3]](+m[4] * x), Array.from({ length: 600 }, (_, i) => (i + 1) * P / 60)));
  }
  return resolver(d);
}

test('recálculo independiente en 600 problemas: la alternativa marcada es la que da la cuenta aparte', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), ok = p.alternativas.filter(a => a.correcta);
    assert.equal(ok.length, 1);
    assert.equal(ok[0].texto, independiente(p), `semilla ${s} (${p._datos.tipo}): ${plano(p.enunciado)} ${plano(p.pregunta)}`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `semilla ${s}: alternativas repetidas`);
  }
});

test('casos.json: cada caso, recalculado aparte, da la alternativa correcta que ve el alumno', () => {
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
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^−?\d+$/.test(a.texto) ? +a.texto.replace('−', '-') : NaN) });

test('cada explicación: 25 palabras o menos y empieza por lo que el alumno hizo bien o por en qué caso sería cierto', () => {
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
      if (!['posible', 'valor-sec'].includes(p._datos.tipo) && ok.length > 2) assert.ok(!d.includes(`= ${ok}`) && !d.includes(` es ${ok}.`), `semilla ${s}: los datos traen la respuesta «${d}»`);
    }
  }
});

test('colores de la unidad: x carmín; sen, tan y csc naranja; cos, cot y sec turquesa; el periodo violeta; sin verde', () => {
  const COL = { sen: 'o', tan: 'o', csc: 'o', cos: 'i', cot: 'i', sec: 'i' };
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.ok({ x: 'h', fs: 'o', fc: 'i', per: 'f' }[k] === w.color, `semilla ${s}: ${k} en ${w.color}`);
    const ver = x => { if (Array.isArray(x)) return x.forEach(ver); if (x && typeof x === 'object' && x.v) { const fn = String(x.t).match(/(sen|cos|tan|cot|sec|csc)/); if (fn && x.v !== 'per') assert.equal(p.variables[x.v].color, COL[fn[1]], `semilla ${s}: «${x.t}»`); } };
    ver([p.enunciado, p.pregunta, p.solucion]);
  }
});
