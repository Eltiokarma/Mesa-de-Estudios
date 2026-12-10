// Pruebas del generador interes-descuento: casos.json (verificados aparte, con fracciones exactas en Python:
// scratchpad de la etapa 15, aritmetica/casos.py), los tipos por idea, los Datos de cada tipo, un recálculo
// independiente en 300 problemas por idea (lee el texto que ve el alumno y resuelve periodo por periodo o por búsqueda,
// sin las cuentas del generador), que cada distractor salga de un error rehecho aquí y que su explicación diga su valor,
// que ninguna forma (la más larga, la mayor…) delate la correcta y que la correcta no quede siempre en medio, que las
// igualdades de la solución sean ciertas y que las tasas sean creíbles (ahorros hasta 10 % al año).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const N = s => +String(s).replace(/[\s ]/g, '').replace(',', '.');
const MESES = { anual: 12, semestral: 6, cuatrimestral: 4, trimestral: 3, bimestral: 2, mensual: 1 };
const soles = t => [...t.matchAll(/S\/ (\d{1,3}(?: \d{3})+(?:,\d+)?|\d+(?:,\d+)?)/g)].map(m => N(m[1]));
const tasa = t => { const m = t.match(/(\d+(?:,\d+)?) % (anual|semestral|cuatrimestral|trimestral|bimestral|mensual)/); return m && { r: N(m[1]), P: MESES[m[2]] }; };
const casi = (a, b) => Math.abs(a - b) < 1e-6;

// Del texto a los números del problema y a la respuesta, sin el generador.
function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' ');
  const S = soles(t), T = tasa(t);
  let m;
  if (/¿Cuánto interés (gana|paga|cobra)/.test(t)) {
    const meses = N(t.match(/(\d+) meses/)[1]); let I = 0; for (let k = 0; k < meses; k++) I += S[0] * T.r / 100 / T.P;   // mes por mes
    return { tipo: 'interes', C: S[0], ...T, meses, r_: I };
  }
  if (/interés simple/.test(t) && /¿Cuánto (se depositó|ahorró al inicio|le prestaron)\?/.test(t)) {
    const mm = t.match(/(\d+) años?(?: y (\d+) meses)?/), años = N(mm[1]) + (mm[2] ? N(mm[2]) / 12 : 0), M = S[0];
    let C = null; for (let c = 1; c <= M; c++) if (Math.abs(c * (100 + T.r * años) - 100 * M) < 1e-6) C = c;
    return { tipo: 'capital', M, r: T.r, años, r_: C };
  }
  if (/¿Cuántos meses/.test(t)) {
    const [C, M] = S; let x = null; for (let k = 1; k <= 240; k++) if (Math.abs(C * T.r * k - 1200 * (M - C)) < 1e-6) x = k;
    return { tipo: 'tiempo', C, M, r: T.r, r_: x };
  }
  if (/interés compuesto/.test(t) && /¿(Cuál es el monto al final|Cuánto debe al final)\?/.test(t) && !/capitalizable/.test(t)) {
    const n = N(t.match(/(\d+) años/)[1]); let s = S[0]; for (let k = 0; k < n; k++) s += s * T.r / 100;
    return { tipo: 'monto', C: S[0], r: T.r, n, r_: s };
  }
  if (/interés compuesto/.test(t) && /¿Cuánto (debe depositar hoy|se pidió prestado)/.test(t)) {
    const n = N(t.match(/(\d+) años/)[1]); let s = S[0]; for (let k = 0; k < n; k++) s /= 1 + T.r / 100;
    return { tipo: 'capital-c', M: S[0], r: T.r, n, r_: s };
  }
  if (/2 años al|a 2 años y al/.test(t)) {
    const r = N(t.match(/(\d+(?:,\d+)?) % anual/)[1]), Dd = S[0];
    let C = null; for (let c = 100; c <= 200000; c += 100) { const comp = c * (1 + r / 100) * (1 + r / 100), simp = c * (1 + 2 * r / 100); if (Math.abs(comp - simp - Dd) < 1e-6) C = c; }
    return { tipo: 'diferencia', D: Dd, r, r_: C };
  }
  if ((m = t.match(/al (\d+(?:,\d+)?) % anual capitalizable cada (semestre|trimestre|cuatrimestre)/)) && /(tendrá|debe) al final/.test(t)) {
    const j = N(m[1]), P = { semestre: 6, trimestre: 3, cuatrimestre: 4 }[m[2]], mm = t.match(/durante (?:(\d+) años?(?: y (\d+) meses)?|(\d+) meses)/);
    const meses = mm[3] ? N(mm[3]) : N(mm[1]) * 12 + (mm[2] ? N(mm[2]) : 0); let s = S[0];
    for (let k = 0; k < meses / P; k++) s += s * (j * P / 12) / 100;
    return { tipo: 'periodos', C: S[0], j, P, n: meses / P, r_: s };
  }
  if ((m = t.match(/(\d+(?:,\d+)?) % anual capitalizable cada (semestre|trimestre|cuatrimestre)/)) && /tasa efectiva anual/.test(t)) {
    const j = N(m[1]), P = { semestre: 6, trimestre: 3, cuatrimestre: 4 }[m[2]]; let s = 100;
    for (let k = 0; k < 12 / P; k++) s += s * (j * P / 12) / 100;
    return { tipo: 'tea', j, P, mm: 12 / P, i: j * P / 12, r_: Math.round((s - 100) * 100) / 100 };
  }
  if (/tasa nominal anual/.test(t)) {
    const [C, M] = S; let x = null; for (let k = 1; k <= 4000; k++) { const i = k / 100; if (Math.abs(C * (1 + i / 100) ** 2 - M) < 1e-6) x = 2 * i; }
    return { tipo: 'nominal', C, M, r_: x };
  }
  if (/descuento comercial (al|del) .*¿Cuánto recibe/.test(t)) {
    const meses = N(t.match(/(?:vence dentro de|le faltan) (\d+) meses/)[1]), k = N(t.match(/hace (\d+) mes/)[1]), V = S[0];
    return { tipo: 'actual', V, ...T, meses, k, Dc: V * T.r * meses / (100 * T.P), r_: V - V * T.r * meses / (100 * T.P) };
  }
  if ((m = t.match(/tasa (anual|semestral|trimestral|bimestral) de descuento/))) {
    const [V, A] = S, meses = N(t.match(/(\d+) meses/)[1]), Pq = MESES[m[1]];
    return { tipo: 'tasa', V, A, meses, Pq, r_: (V - A) / V * 100 / meses * Pq };
  }
  if (/dos letras (de igual valor nominal|iguales)/.test(t)) {
    const [Sd] = S, r3 = N(t.match(/(\d+(?:,\d+)?) % trimestral/)[1]), [, t1, t2] = t.match(/a (?:los )?(\d+) y a (?:los )?(\d+) meses/).map(Number);
    const a = 1 - r3 / 3 * t1 / 100, b = 1 - r3 / 3 * t2 / 100;
    return { tipo: 'letras', S: Sd, r3, t1, t2, a, b, r_: Sd / (a + b) };
  }
  if (/descuento racional/.test(t) && /¿(Cuánto paga por ella|Cuál es su valor actual)\?/.test(t)) {
    const meses = N(t.match(/(\d+) meses/)[1]), x = T.r * meses / T.P / 100, V = S[0];
    return { tipo: 'actual-r', V, ...T, meses, x, r_: V / (1 + x) };
  }
  if (/descuento racional/.test(t) && /descuento comercial[^?]*misma tasa\?|descontarían con descuento comercial/.test(t)) {
    const meses = N(t.match(/(\d+) meses/)[1]), x = T.r * meses / T.P / 100, Dr = S[0], A = Dr / x, V = A + Dr;
    return { tipo: 'comercial', Dr, x, A, V, r_: V * x };
  }
  if (/descuento comercial (o|y otro)/.test(t)) {
    const [Dc, Dr] = S, x = Dc / Dr - 1;
    return { tipo: 'nominal-r', Dc, Dr, x, A: Dr / x, V: Dc / x, r_: Dc / x };
  }
  if (/la cambia por otra|por una equivalente/.test(t)) {
    const V = S[0], rm = N(t.match(/(\d+(?:,\d+)?) % mensual/)[1]), [t1, t2] = [...t.matchAll(/(\d+) meses/g)].map(x => N(x[1]));
    const A = V * (1 - rm * t1 / 100);
    return { tipo: 'cambio', V, rm, t1, t2, A, r_: A / (1 - rm * t2 / 100) };
  }
  if (/letras?/.test(t) && /(vence la letra única|meses de hoy vence|vencimiento común)/.test(t)) {
    const ls = [...t.matchAll(/S\/ (\d+) a (\d+) mes(?:es)?/g)].map(x => ({ V: N(x[1]), t: N(x[2]) }));
    const tot = ls.reduce((a, l) => a + l.V, 0);
    // El vencimiento común, buscado: la fecha en que lo que se adelanta y lo que se atrasa se compensan.
    let x = null; for (let k = 0; k <= 2400; k++) { const y = k / 100; if (Math.abs(ls.reduce((a, l) => a + l.V * (l.t - y), 0)) < 1e-6) x = y; }
    return { tipo: ls.length === 2 ? 'dos' : 'tres', ls, tot, r_: x };
  }
  throw new Error(`no reconozco «${t}»`);
}
const recalcular = p => leer(p).r_;

// El valor que da cada error, rehecho aquí desde lo leído (no desde el generador).
const ERRORES = {
  interes: q => [q.C + q.r_, q.C * q.r / 100 * q.meses, q.C * q.r / 100, q.C * q.r / 100 / q.P, q.C * q.r / 100 * q.meses / 12, q.C * q.r * 12 / 100 * q.meses],
  capital: q => [q.M * (1 - q.r * q.años / 100), q.M - q.r_, q.M / (1 + q.r / 100), q.M * (1 - q.r / 100), q.M, q.M / (1 + q.r / 100 * q.años * 12), q.M / (1 + q.r / 100 * Math.floor(q.años))],
  tiempo: q => [q.r_ / 12, q.M / (q.C * q.r / 100) * 12, (q.M - q.C) / (q.M * q.r / 100) * 12, q.r_ * 30, 12 * q.C * q.r / 100 / (q.M - q.C)],
  monto: q => { const fa = 1 + q.r / 100; return [q.C * (1 + q.n * q.r / 100), q.r_ - q.C, q.C * fa, q.r_ * fa, q.C * fa * q.n, q.C + q.r_]; },
  'capital-c': q => { const fa = 1 + q.r / 100; return [q.M * (1 - q.r / 100) ** q.n, q.M * (1 - q.n * q.r / 100), q.M / (1 + q.n * q.r / 100), q.M / fa, q.M - q.r_, q.r_ / fa]; },
  diferencia: q => { const x = q.r / 100; return [q.D / x, 2 * q.r_, q.D / (2 * x), q.r_ / 2, q.r_ * (1 + x) ** 2]; },
  periodos: q => { const i = q.j * q.P / 12 / 100; return [q.C * (1 + q.j / 100 * q.n * q.P / 12), q.C * (1 + i), q.C * (1 + q.j / 100) ** q.n, q.r_ - q.C, q.C * (1 + i) ** (q.n * 12 / q.P), q.C + q.r_]; },
  tea: q => [q.j, q.i, q.j * q.mm, q.j + q.i * q.i / 100 * q.mm, ((1 + q.i / 100) ** (q.mm + 1) - 1) * 100, ((1 + q.i / 100) ** (q.mm - 1) - 1) * 100, ((1 + q.j / 100) ** q.mm - 1) * 100],
  nominal: q => { const tea = (q.M / q.C - 1) * 100; return [tea, q.r_ / 2, tea / 2, 2 * tea, q.r_ / 4]; },
  actual: q => [q.Dc, q.V * (1 - q.r / 100), q.V + q.Dc, q.V * (1 - q.r / 100 * q.meses), q.V * (1 - q.r / 100 * (q.k + q.meses) / q.P), q.V * (1 - q.r / 100 * q.k / q.P)],
  tasa: q => { const D = q.V - q.A; return [D / q.V * 100 / q.meses, D / q.V * 100, D / q.A * 100 / q.meses * q.Pq, D / q.V * 100 / q.meses * 12, D / q.V * 100 / q.Pq]; },
  letras: q => [q.S / 2, q.S / (2 - q.r3 * (q.t1 + q.t2) / 100), q.S / (2 * q.b), q.S / (2 * q.a), q.S / (2 - 2 * q.r3 / 3 * (q.t1 + q.t2) / 100), q.S / 2 * (1 - q.r3 / 3 * (q.t1 + q.t2) / 200)],
  'actual-r': q => [q.V * (1 - q.x), q.V * (1 + q.x), q.V - q.r_, q.V / (1 + q.r / 100), q.V / (1 + q.r / 100 * q.meses), q.V / (1 + q.r / 100 * q.meses / 12)],
  comercial: q => [q.Dr, q.A, q.Dr / (1 + q.x), q.V, q.Dr * q.x],
  'nominal-r': q => [q.A, q.V * (1 + q.x), q.Dc + q.Dr, q.Dc * q.Dr / (q.Dc + q.Dr), (q.Dc - q.Dr) / q.x, (q.Dc + q.Dr) / q.x],
  dos: q => vc(q), tres: q => vc(q),
  cambio: q => [q.V, q.V / (1 - q.rm * q.t2 / 100), q.V * (1 + q.rm * (q.t2 - q.t1) / 100), q.A, q.V * (1 - q.rm * q.t2 / 100) / (1 - q.rm * q.t1 / 100), q.V * (1 + q.rm * q.t2 / 100)],
};
function vc(q) {
  const ts = q.ls.map(l => l.t), n = ts.length, mayor = q.ls.reduce((a, l) => (l.V > a.V ? l : a));
  const out = [ts.reduce((a, b) => a + b, 0) / n, mayor.t, ts.reduce((a, b) => a + b, 0), Math.min(...ts)];
  if (n === 2) out.push((q.ls[1].V * ts[0] + q.ls[0].V * ts[1]) / q.tot); else out.push((ts[0] + ts[n - 1]) / 2);
  return out;
}
// El número que muestra una alternativa («S/ 1102,50», «8,24 %», «≈ 6,33 meses», «1 mes»).
const numDe = t => N(t.replace(/^≈ /, '').replace(/^S\/ /, '').replace(/ (%|mes|meses)$/, ''));

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, String(c.semilla));
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < 1e-6, `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) {
      const p = gen.generar(`t-${s}`, { idea }), q = leer(p);
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(q.tipo, p._datos.tipo, `${idea} ${s}: el texto se lee como ${q.tipo}`);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(q.r_ !== null && Math.abs(p.respuesta.valor - q.r_) < 0.006, `${idea} ${s}: ${p.respuesta.valor} ≠ ${q.r_}`);
      assert.ok(Math.abs(p.respuesta.valor - gen.calc.resolver(p._datos)) < 0.006, `${idea} ${s}: resolver`);
      assert.ok(Math.abs(numDe(p.alternativas.find(a => a.correcta).texto) - p.respuesta.valor) < 0.006, `${idea} ${s}: la correcta se ve mal`);
    }
    assert.equal(vistos.size, 3, `${idea}: salen ${[...vistos].join(', ')}`);
  }
});

test('cada distractor sale de un error rehecho aquí y su explicación dice su valor exacto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`e-${s}`, { idea }), q = leer(p), vals = ERRORES[q.tipo](q);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(vals.some(x => Math.abs(x - a.valor) < 1e-6), `${idea} ${s}: ${a.texto} no sale de ningún error rehecho (${vals.join(', ')})`);
      assert.ok(a.error.explicacion.includes(a.texto), `${idea} ${s}: la explicación de ${a.texto} no dice su valor: «${a.error.explicacion}»`);
      assert.ok(Math.abs(numDe(a.texto) - a.valor) < 0.0051, `${idea} ${s}: ${a.texto} no es ${a.valor}`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) >= 0.02 * Math.abs(p.respuesta.valor), `${idea} ${s}: a menos del 2 %`);
    }
  }
});

test('la forma no delata la correcta: ni la más larga, ni la más corta, ni la mayor, ni la menor pasan del azar + 10 puntos', () => {
  const reglas = { larga: 0, corta: 0, mayor: 0, menor: 0 };
  let n = 0, azar = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const alt = gen.generar(`f-${s}`, { idea }).alternativas, c = alt.find(a => a.correcta), L = a => a.texto.length;
    n++; azar += 1 / alt.length;
    if (L(c) === Math.max(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.larga++;
    if (L(c) === Math.min(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.corta++;
    if (c.valor === Math.max(...alt.map(a => a.valor))) reglas.mayor++;
    if (c.valor === Math.min(...alt.map(a => a.valor))) reglas.menor++;
  }
  for (const [r, k] of Object.entries(reglas)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
});

// Auditoría del 10 dic: en la teoría había tipos donde la correcta nunca era la mayor ni la menor (quien descarta los
// extremos acierta). Aquí, en cada tipo, la correcta es un extremo al menos el 15 % de las veces, y la más larga o la
// mayor o la menor, nunca más del 60 %.
test('dentro de cada tipo, la correcta no es casi siempre la mayor, la menor ni la más larga, ni queda siempre en medio', () => {
  const por = {};
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 600; s++) {
    const p = gen.generar(`g-${s}`, { idea }), V = p.alternativas.map(a => a.valor), c = p.respuesta.valor, L = p.alternativas.map(a => a.texto.length), Lc = p.alternativas.find(a => a.correcta).texto.length;
    const x = por[p._datos.tipo] = por[p._datos.tipo] || { n: 0, mayor: 0, menor: 0, larga: 0 };
    x.n++; if (c === Math.max(...V)) x.mayor++; if (c === Math.min(...V)) x.menor++; if (Lc === Math.max(...L) && L.filter(l => l === Lc).length === 1) x.larga++;
  }
  for (const [tipo, x] of Object.entries(por)) {
    for (const r of ['mayor', 'menor', 'larga']) assert.ok(x[r] / x.n <= 0.6, `${tipo}, ${r}: ${(100 * x[r] / x.n).toFixed(1)} %`);
    assert.ok((x.mayor + x.menor) / x.n >= 0.15, `${tipo}: la correcta es un extremo solo el ${(100 * (x.mayor + x.menor) / x.n).toFixed(1)} %`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; nada roto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    const correcta = p.alternativas.find(a => a.correcta).texto.replace(/^(S\/ |≈ )/, '').replace(/ (%|meses|mes)$/, '');
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
      // El valor de la respuesta no está en los Datos (salvo dentro de un número más largo).
      if (correcta.length >= 3) assert.ok(!new RegExp(`(^|[^\\d,/])${correcta.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d,])`).test(l) || p._datos.tipo === 'nominal', `${idea} ${s}: «${l}» trae ${correcta}`);
    }
    const visto = plano(p.enunciado) + ' ' + plano(p.pregunta) + ' ' + p.datos.join(' ') + ' | ' + p.alternativas.map(a => a.texto).join(' | ') + ' | ' + p.solucion.map(plano).join(' ') + ' ' + p.alternativas.filter(a => a.error).map(a => a.error.explicacion).join(' ');
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|\[object|(^|[^\d,])1 (meses|años)\b|(^|\D)\d \d{3}(?!\d)|S\/ \d+,\d(?!\d)|[_^]/.test(visto.replace(/D_c|D_r|V_n|V_a/g, '')), `${idea} ${s}: ${visto}`);
  }
});

// Toda igualdad «a op b = c» de la solución se cumple (con c redondeado a dos decimales).
test('las cuentas escritas en la solución son ciertas', () => {
  const num = '(\\d{1,3}(?: \\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?)';
  const re = new RegExp(`${num} ([×÷−+]) ${num} = ${num}(?![\\d/])`, 'g');
  let vistas = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`q-${s}`, { idea });
    for (const linea of p.solucion.map(plano)) for (const m of linea.matchAll(re)) {
      const [a, op, b, c] = [N(m[1]), m[2], N(m[3]), N(m[4])], r = { '×': a * b, '÷': a / b, '−': a - b, '+': a + b }[op];
      // «a × b» puede ser el primer tramo de una cadena («C × 1,05² = …»): solo se miran las que cierran en «=».
      if (/[×÷/+−]\s*$/.test(linea.slice(0, m.index))) continue;
      vistas++;
      assert.ok(Math.abs(r - c) <= 0.005 + 1e-9, `${idea} ${s}: «${m[0]}» (da ${r}) en «${linea}»`);
    }
  }
  assert.ok(vistas > 500, `solo ${vistas} igualdades`);
});

probarGenerador(gen, { semillas: 300, recalcular, igual: (a, b) => Math.abs(a - b) < 0.006 });

test('respaldo: ID-LIN e ID-INV documentados, AR16 parcial, con su fuente; los demás, hipótesis', () => {
  const R = { 'ID-LIN': 'documentado', 'ID-INV': 'documentado', AR16: 'parcial' };
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    for (const a of gen.generar(s, { idea }).alternativas) if (a.error) {
      assert.match(a.error.id, /^(ID-[A-Z]+|AR16)$/);
      assert.equal(a.error.respaldo, R[a.error.id] || 'hipotesis', a.error.id);
      if (R[a.error.id]) assert.ok(a.error.fuente);
    }
  }
});

// Nota de la sesión (10 dic): tasas creíbles del Perú. Un ahorro o depósito gana hasta 8 % al año (10 % nominal con
// capitalización); lo que pasa de eso es un préstamo, un crédito, una deuda o el descuento de una letra.
test('tasas creíbles: los ahorros y depósitos no pasan de 10 % al año; las tasas altas son de préstamos o letras', () => {
  for (const idea of ['interes-simple', 'simple-compuesto', 'tasas']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`c-${s}`, { idea }), t = `${plano(p.enunciado)} ${plano(p.pregunta)}`, T = tasa(t);
    if (!T) continue;
    const anual = T.r * 12 / T.P;
    if (/deposit|ahorr|cuenta|guarda|plazo fijo|club de madres|cooperativa anuncia/.test(t)) assert.ok(anual <= 10, `«${t}»: ${anual} % al año`);
    else assert.ok(/préstamo|presta|crédito|deuda|debe|pidió|letra/.test(t), `«${t}»: ¿de quién es esta tasa?`);
  }
});
