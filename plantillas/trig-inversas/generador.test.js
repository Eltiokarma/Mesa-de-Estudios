// Pruebas de «Funciones trigonométricas inversas» (práctica, Etapa 12): casos.json (calculados aparte, con un script que
// no usa el generador), un recálculo independiente en 600 problemas (cada inversa con Math, los dominios despejados con
// un barrido de x, los rangos con un barrido de la función), fugas, tipos por idea, el recuadro «Datos» en 400 semillas
// y los colores de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
const P = Math.PI;
const g2 = (a, b) => (b ? g2(b, a % b) : Math.abs(a));
// Un ángulo en radianes escrito en π (k·π/12, k·π/10, …), con otra tabla que la del generador.
function enPi(x) { const k = x / P; for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24]) { const n = Math.round(k * d); if (Math.abs(k * d - n) < 1e-7) { const h = g2(n, d) || 1, nn = n / h, dd = d / h; return nn === 0 ? '0' : `${nn < 0 ? '−' : ''}${Math.abs(nn) === 1 ? '' : Math.abs(nn)}π${dd === 1 ? '' : '/' + dd}`; } } return 'X' + x; }
const RAIZ = [[1 / 2, '1/2'], [Math.sqrt(2) / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [0, '0']];
const exacto = x => { const e = RAIZ.find(([v]) => Math.abs(Math.abs(x) - v) < 1e-4); return e ? (x < -1e-4 ? '−' : '') + e[1] : 'X' + x; };
function frac(x) { for (let d = 1; d <= 700; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-7) { const h = g2(n, d) || 1; return d / h === 1 ? `${n < 0 ? '−' : ''}${Math.abs(n / h)}` : `${n < 0 ? '−' : ''}${Math.abs(n / h)}/${d / h}`; } } return 'X' + x; }
// Las seis inversas por otro camino: arccot con atan2, arcsec y arccsc buscando el ángulo con un barrido.
const INV = {
  sen: Math.asin, cos: Math.acos, tan: Math.atan, cot: u => Math.atan2(1, u),
  sec: u => { let best = null; for (let i = 0; i <= 36000; i++) { const t = P * i / 36000; if (Math.abs(Math.cos(t)) < 1e-9) continue; const e = Math.abs(1 / Math.cos(t) - u); if (best === null || e < best[1]) best = [t, e]; } return best[0]; },
  csc: u => { let best = null; for (let i = -18000; i <= 18000; i++) { const t = P / 2 * i / 18000; if (Math.abs(Math.sin(t)) < 1e-9) continue; const e = Math.abs(1 / Math.sin(t) - u); if (best === null || e < best[1]) best = [t, e]; } return best[0]; },
};
const redondeaPi = x => Math.round(x / P * 7200) / 7200 * P;
function barre(f, a, b, N = 4000) { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= N; i++) { const y = f(a + (b - a) * i / N); if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } return [lo, hi]; }
function resolver(d, p) {
  const F = { sen: Math.sin, cos: Math.cos, tan: Math.tan };
  switch (d.tipo) {
    case 'valor-sen': case 'valor-cos': case 'valor-tan': case 'valor-otras': return enPi(redondeaPi(INV[d.fn](d.u)));
    case 'puede-sen': { const ok = p.alternativas.filter(a => { const t = parse(a.texto); return t >= -P / 2 - 1e-9 && t <= P / 2 + 1e-9; }); assert.equal(ok.length, 1); return ok[0].texto; }
    case 'puede-tan': { const ok = p.alternativas.filter(a => { const t = parse(a.texto); return t > -P / 2 + 1e-9 && t < P / 2 - 1e-9; }); assert.equal(ok.length, 1); return ok[0].texto; }
    case 'suma-sen': return enPi(d.m * Math.asin(d.u1) + d.n * Math.asin(d.u2));
    case 'propiedad': return d.forma === 'comp' ? enPi(P / 2 - d.p * P / d.q) : enPi(Math.acos(-Math.cos(d.p * P / d.q)));
    case 'ecuacion': { // barrido de x en [−1; 1]: donde la ecuación se cumple
      const L = { A: x => d.k * Math.asin(x) - Math.acos(x), B: x => Math.asin(x) - d.k * Math.acos(x), C: x => Math.asin(x) - Math.acos(x) - d.k * P / 180,
        D: x => Math.asin(x) + 2 * Math.acos(x) - d.k * P / 180, E: x => Math.acos(x) - Math.asin(x) - d.k * P / 180 }[d.forma];
      let best = null; for (let i = 0; i <= 200000; i++) { const x = -1 + i / 100000, e = Math.abs(L(x)); if (best === null || e < best[1]) best = [x, e]; }
      return exacto(best[0]);
    }
    case 'tres': return enPi(Math.atan(d.u1) + d.s2 * Math.acos(d.u2) + d.s3 * Math.asin(d.u3));
    case 'entra': return d.valor;
    case 'par': return frac((d.s - d.q) / (d.p - d.r));
    case 'dominio': { const f = x => d.b * x + d.c; let lo = null, hi = null; for (let i = 0; i <= 160000; i++) { const x = -8 + i / 10000; if (Math.abs(f(x)) <= 1 + 1e-9) { if (lo === null) lo = x; hi = x; } } return `[${frac(Math.round(lo * 1200) / 1200)}; ${frac(Math.round(hi * 1200) / 1200)}]`; }
    case 'rango': { const fx = x => d.a * ({ sen: Math.asin, cos: Math.acos, tan: Math.atan })[d.fn](x) + d.d * P / 180;
      if (d.fn === 'tan') { const [lo, hi] = barre(fx, -1e7, 1e7, 200000); return `⟨${enPi(redondeaPi(lo))}; ${enPi(redondeaPi(hi))}⟩`; }
      const [lo, hi] = barre(fx, -1, 1); return `[${enPi(redondeaPi(lo))}; ${enPi(redondeaPi(hi))}]`; }
    case 'rango-pq': { const [lo, hi] = barre(x => d.p * Math.asin(x) + d.q * Math.acos(x), -1, 1); return `[${enPi(redondeaPi(lo))}; ${enPi(redondeaPi(hi))}]`; }
    case 'vuelta': { const t = d.g * P / 180, y = F[d.fn](t); return enPi(redondeaPi(INV[d.fn](y))); }
    case 'cruce': { const u = (d.i === 'tan' ? d.a / d.b : d.a / d.c) * (d.neg ? -1 : 1), t = INV[d.i](u); return frac(F[d.e](t)); }
    case 'suma-vuelta': return enPi(redondeaPi(Math.asin(Math.sin(d.a * P / 180)) + Math.acos(Math.cos(d.b * P / 180))));
  }
  throw new Error(d.tipo);
}
function parse(t) { const m = t.match(/^(−?)(\d*)π(?:\/(\d+))?$/); if (!m) return t === '0' ? 0 : NaN; return (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * P / (m[3] ? +m[3] : 1); }

test('recálculo independiente en 600 problemas: la alternativa marcada es la que da la cuenta aparte', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), ok = p.alternativas.filter(a => a.correcta);
    assert.equal(ok.length, 1);
    assert.equal(ok[0].texto, resolver(p._datos, p), `semilla ${s} (${p._datos.tipo}): ${plano(p.enunciado)} ${plano(p.pregunta)}`);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `semilla ${s}: alternativas repetidas`);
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

test('una sola respuesta: en «puede» y «entra», solo una alternativa cumple', () => {
  for (let s = 0; s < 300; s++) for (const tipo of ['entra']) {
    const p = gen.generar(s, { tipo });
    const v = t => (t === '0,9' ? 0.9 : t === '0' ? 0 : Function(`return ${t.replace('−', '-').replace(/√(\d)/g, 'Math.sqrt($1)').replace(/(\d)Math/, '$1*Math')}`)());
    assert.equal(p.alternativas.filter(a => Math.abs(v(a.texto)) < 1).length, 1, `semilla ${s}`);
  }
});

probarGenerador(gen, { semillas: 600 });
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^−?\d+$/.test(a.texto) ? +a.texto.replace('−', '-') : NaN) });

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
      if (ok.length > 2 && (d.match(/;/g) || []).length < 2 && !['puede-sen', 'puede-tan', 'entra'].includes(p._datos.tipo)) assert.ok(!d.includes(`= ${ok}.`) && !d.includes(`= ${ok};`), `semilla ${s}: los datos traen la respuesta «${d}»`);
    }
  }
});

test('colores de la unidad: ángulo carmín; sen, tan y csc naranja; cos, cot y sec turquesa; rango violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.equal({ th: 'h', fs: 'o', fc: 'i', rg: 'f' }[k], w.color, `semilla ${s}: ${k} en ${w.color}`);
  }
});
