// Pruebas del generador «Probabilidades»: casos.json (contados aparte), tipos por idea y un recálculo independiente que
// lee el texto que ve el alumno y cuenta caso por caso (dados, canicas, personas, piezas de 10 000), sin fórmulas del
// generador. Además: toda probabilidad entre 0 y 1, cada distractor dice su valor, el recuadro «Datos» corto y sin la
// respuesta, la forma no delata la correcta y la práctica no repite ninguna Predice de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

// Valor de un texto: «3/8», «6,5 %», «−1 sol», «20/3 soles».
function valor(t) {
  const s = String(t).replace(/−/g, '-').replace(/\u00a0/g, ' ');
  let m = s.match(/^(-?\d+)\/(\d+)/); if (m) return +m[1] / +m[2];
  m = s.match(/^(-?\d+(?:,\d+)?)\s*%/); if (m) return +m[1].replace(',', '.') / 100;
  m = s.match(/^-?\d+(?:,\d+)?/); return m ? +m[0].replace(',', '.') : NaN;
}
const N = t => (t.match(/\d+/g) || []).map(Number);
const DADOS = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) DADOS.push([i, j]);
const CARAS = [1, 2, 3, 4, 5, 6];
const cuenta = (xs, p) => xs.filter(p).length;
const prueba = { 'par': k => k % 2 === 0, 'impar': k => k % 2 === 1, 'primo': k => [2, 3, 5].includes(k), 'mayor que 3': k => k > 3, 'mayor que 4': k => k > 4,
  'múltiplo de 3': k => k % 3 === 0, 'menor que 3': k => k < 3, '1': k => k === 1, '6': k => k === 6, '5 o 6': k => k >= 5 };
// Una caja con sus objetos, uno por uno: [1, 1, 1, 0, 0] son tres de la clase pedida y dos de la otra.
const caja = (a, b) => [...Array(a).fill(1), ...Array(b).fill(0)];
function pares(xs, devolver) { const r = []; for (let i = 0; i < xs.length; i++) for (let j = 0; j < xs.length; j++) if (devolver || i !== j) r.push([xs[i], xs[j]]); return r; }

function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), n = N(t); let m;
  if (/sumen (\d+)\?/.test(t)) { const s = +t.match(/sumen (\d+)\?/)[1]; return { tipo: 'suma-dados', r: cuenta(DADOS, ([i, j]) => i + j === s) / 36 }; }
  if (/canicas/.test(t)) return { tipo: 'bolsa', r: n[0] / (n[0] + n[1] + n[2]) };
  if ((m = t.match(/(\d+) tarjetas numeradas del 1 al \d+\. .*múltiplo de (\d+)\?/))) { const tot = +m[1], k = +m[2]; let c = 0; for (let x = 1; x <= tot; x++) if (x % k === 0) c++; return { tipo: 'tarjetas', r: c / tot }; }
  if ((m = t.match(/de (\d+) \S+, (\d+) .+?, (\d+) .+? y (\d+) .+?\. Se elige uno al azar\./))) {
    const [tot, a, b, c] = m.slice(1).map(Number), gente = [...Array(c).fill('AB'), ...Array(a - c).fill('A'), ...Array(b - c).fill('B')];
    while (gente.length < tot) gente.push('');
    return /ningun[oa]/.test(t) ? { tipo: 'ninguno', r: cuenta(gente, g => g === '') / tot } : { tipo: 'o-grupos', r: cuenta(gente, g => g !== '') / tot };
  }
  if ((m = t.match(/Se lanza un dado común\. .*salga (.+) o (.+)\?/))) { const pa = prueba[m[1]], pb = prueba[m[2]]; return { tipo: 'dado-o', r: cuenta(CARAS, k => pa(k) || pb(k)) / 6 }; }
  if ((m = t.match(/hay (\d+) .+? y (\d+) .+?\. De ellos, \D+ (\d+) .+? y (\d+) /))) return { tipo: 'tabla', r: +m[4] / (+m[3] + +m[4]) };
  if ((m = t.match(/sumaron (\d+)\./))) { const U = DADOS.filter(([i, j]) => i + j === +m[1]); return { tipo: 'suma-sabida', r: cuenta(U, ([i]) => i % 2 === 0) / U.length }; }
  if ((m = t.match(/(\d+) van a teatro, (\d+) a música y (\d+) a los dos/))) return { tipo: 'taller', r: +m[3] / +m[1] };
  if ((m = t.match(/tiene (\d+) \S+ \S+ y (\d+) \S+\. Se sacan dos, .+, sin devolver/))) { const ps = pares(caja(+m[1], +m[2]), false); return { tipo: 'sin-devolver', r: cuenta(ps, ([x, y]) => x && y) / ps.length }; }
  if ((m = t.match(/tiene (\d+) \S+ \S+ y (\d+) \S+\. Se saca .+ se devuelve/))) { const ps = pares(caja(+m[1], +m[2]), true); return { tipo: 'devolviendo', r: cuenta(ps, ([x, y]) => x && y) / ps.length }; }
  if ((m = t.match(/moneda y un dado común\. .*el dado salga (.+)\?/))) { const casos2 = ['cara', 'sello'].flatMap(mo => CARAS.map(k => [mo, k])); return { tipo: 'moneda-dado', r: cuenta(casos2, ([mo, k]) => mo === 'cara' && prueba[m[1]](k)) / 12 }; }
  if ((m = t.match(/A hace el (\d+) % de las piezas y falla en el (\d+) % .* falla en el (\d+) %\./))) {
    // 10 000 piezas, una por una: A hace 100·pa y falla da de cada 100 de las suyas.
    const [pa, da, db] = m.slice(1).map(Number); let fa = 0, fb = 0;
    for (let k = 0; k < 100 * pa; k++) if (k % 100 < da) fa++;
    for (let k = 0; k < 100 * (100 - pa); k++) if (k % 100 < db) fb++;
    return /hecho B/.test(t) ? { tipo: 'origen', r: fb / (fa + fb) } : { tipo: 'total', r: (fa + fb) / 10000 };
  }
  if ((m = t.match(/urna 1 tiene (\d+) bolillas? rojas? y (\d+) azul(?:es)?; la urna 2, (\d+) rojas? y (\d+) azul/))) {
    // Se igualan las dos urnas a un mismo número de bolillas: la moneda las elige con 1/2 cada una.
    const [r1, a1, r2, a2] = m.slice(1).map(Number), T = (r1 + a1) * (r2 + a2), rojas1 = r1 * (r2 + a2), rojas2 = r2 * (r1 + a1);
    assert.ok(T > 0); return { tipo: 'urnas', r: rojas1 / (rojas1 + rojas2) };
  }
  if ((m = t.match(/X vale (\d+), (\d+) o (\d+), con probabilidades (\d+)\/(\d+), (\d+)\/(\d+) y (\d+)\/(\d+)\./))) {
    const x = [+m[1], +m[2], +m[3]], q = [+m[4] / +m[5], +m[6] / +m[7], +m[8] / +m[9]]; assert.ok(cerca(q[0] + q[1] + q[2], 1), t);
    return { tipo: 'tabla-valores', r: x[0] * q[0] + x[1] * q[1] + x[2] * q[2] };
  }
  if ((m = t.match(/Pagas (\d+) sol(?:es)? por lanzar un dado\. Si sale (.+), recibes (\d+) soles/))) { const c = +m[1], g = +m[3], fav = cuenta(CARAS, prueba[m[2]]); return { tipo: 'costo', r: CARAS.reduce((u, k) => u + ((prueba[m[2]](k) ? g : 0) - c) / 6, 0), fav }; }
  if ((m = t.match(/tiene (\d+) sectores iguales en total, y (uno|\d+) de ellos (?:es|son) premiados?\. .*paga (\d+) soles/))) { const nn = +m[1], k = m[2] === 'uno' ? 1 : +m[2], g = +m[3]; let s = 0; for (let i = 0; i < nn; i++) s += (i < k ? g : 0) / nn; return { tipo: 'precio-justo', r: s }; }
  throw new Error(`no reconozco «${t}»`);
}

test('casos.json: cada caso da la respuesta esperada (contada aparte), uno por tipo', () => {
  assert.ok(casos.casos.length >= 15 && casos.casos.length <= 20);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, `semilla ${c.semilla}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `semilla ${c.semilla}`);
    assert.ok(cerca(gen.calc.resolver(p._datos), valor(c.esperado.texto)), `semilla ${c.semilla}`);
  }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

const PROB = new Set(['espacio', 'union', 'condicional', 'reposicion', 'bayes']);
test('400 problemas por idea: solo sus tipos, recuento desde el texto, probabilidades en [0, 1] y distractores con su valor', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = {};
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(`t-${s}`, { idea }), q = leer(p), donde = `${idea} ${s}: ${plano(p.enunciado)} ${plano(p.pregunta)}`; vistos[q.tipo] = 1;
      assert.equal(q.tipo, p._datos.tipo, donde); assert.ok(tipos.includes(q.tipo), donde);
      assert.ok(cerca(p.respuesta.valor, q.r), `${donde}: ${p.respuesta.valor} ≠ ${q.r}`);
      assert.ok(cerca(gen.calc.resolver(p._datos), q.r), donde);
      assert.ok(cerca(valor(p.alternativas.find(a => a.correcta).texto), q.r), donde);
      for (const a of p.alternativas) {
        assert.ok(cerca(valor(a.texto), a.valor), `${donde}: «${a.texto}» no es ${a.valor}`);
        if (PROB.has(idea)) assert.ok(a.valor >= 0 && a.valor <= 1, `${donde}: ${a.texto} fuera de [0, 1]`);
        if (!a.correcta) assert.ok(a.error.explicacion.includes(a.texto), `${donde}: «${a.error.explicacion}» no dice ${a.texto}`);
      }
      const visto = [p.enunciado, p.pregunta, p.datos, p.solucion].map(plano).join(' ') + p.alternativas.map(a => a.texto + (a.error ? a.error.explicacion : '')).join(' ');
      assert.ok(!/null|NaN|undefined|·/.test(visto), `${donde}: ${visto}`);
      const c = p.alternativas.find(a => a.correcta).texto;
      for (const l of p.datos) {
        assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
        assert.ok(!l.includes(c) || /^\d$/.test(c), `${donde}: los datos dicen la respuesta (${l})`);
      }
    }
    assert.equal(Object.keys(vistos).length, 3, idea);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const p = gen.generar(`r-${s}`), t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    assert.doesNotMatch(t, /de 40 \S+, 18 .+, 15 .+ y 6 /, t);
    assert.doesNotMatch(t, /30 alumnos, 12 van a teatro, 10 a música y 5/, t);
    assert.doesNotMatch(t, /tiene 4 \S+ \S+ y 2 \S+\. Se sacan dos, .+ sin devolver/, t);
    assert.doesNotMatch(t, /A hace el 75 % .* falla en el 4 % .* falla en el 20 %/, t);
  }
});

probarGenerador(gen, { semillas: 400, recalcular: p => leer(p).r, igual: cerca });
probarFugas(gen);
