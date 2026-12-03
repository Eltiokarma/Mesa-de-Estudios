// Pruebas del generador magnitudes-proporcionales: casos.json (verificados aparte, scratchpad e13/aritmetica/casos.py),
// los tipos por idea, los Datos de cada tipo, un recálculo independiente en 300 problemas por idea (lee el texto que ve el
// alumno y no usa las cuentas del generador), que cada explicación de un distractor diga el valor que tiene su
// alternativa y que lo recalcule desde su error, y que ninguna forma (la más larga, la única entera…) delate la correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const uno = (xs, t) => { const u = [...new Set(xs.map(x => Math.round(x * 1e6) / 1e6))]; assert.equal(u.length, 1, `${u.length} respuestas para «${t}»`); return u[0]; };
const N = s => +s;

// Del texto a los números del problema y a la respuesta, sin el generador.
function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' ');
  let m;
  if ((m = t.match(/^(\d+) [^\d]+ cuestan S\/ (\d+)\. Al mismo precio, ¿cuánto cuestan (\d+) /))) { const [x1, y1, x2] = m.slice(1, 4).map(N); return { tipo: 'dp-falta', x1, y1, x2, r: y1 * x2 / x1 }; }
  if ((m = t.match(/^y es DP a x\. Cuando x = (\d+), y = (\d+); cuando x = (\d+), y = m; cuando x = n, y = (\d+)\./))) {
    const [x1, y1, x2, y3] = m.slice(1, 5).map(N), ms = [], ns = [];
    for (let a = 1; a < 3000; a++) { if (a * x1 === y1 * x2) ms.push(a); if (y3 * x1 === y1 * a) ns.push(a); }
    return { tipo: 'dp-tabla', x1, y1, x2, y3, r: uno(ms, t) + uno(ns, t) };
  }
  if ((m = t.match(/Cobró S\/ (\d+) por (\d+) km y S\/ (\d+) por (\d+) km\. .*por (\d+) km\?/))) {
    const [y1, x1, y2, x2, x3] = m.slice(1, 6).map(N), xs = [];
    for (let F = 0; F < 300; F++) for (let p = 0; p < 60; p++) if (F + p * x1 === y1 && F + p * x2 === y2) xs.push(F + p * x3);
    return { tipo: 'afin', y1, x1, y2, x2, x3, r: uno(xs, t) };
  }
  if ((m = t.match(/^(\d+) caños iguales llenan una cisterna en (\d+) horas\. ¿En cuántas horas la llenan (\d+) /))) { const [x1, y1, x2] = m.slice(1, 4).map(N), xs = []; for (let y = 1; y < 5000; y++) if (y * x2 === x1 * y1) xs.push(y); return { tipo: 'ip-falta', x1, y1, x2, r: uno(xs, t) }; }
  if ((m = t.match(/^y es IP a x\. Cuando x = (\d+), y = (\d+); cuando x = (\d+), y = m; cuando x = n, y = (\d+)\./))) {
    const [x1, y1, x2, y3] = m.slice(1, 5).map(N), ms = [], ns = [];
    for (let a = 1; a < 3000; a++) { if (a * x2 === x1 * y1) ms.push(a); if (a * y3 === x1 * y1) ns.push(a); }
    return { tipo: 'ip-tabla', x1, y1, x2, y3, r: uno(ms, t) + uno(ns, t) };
  }
  if ((m = t.match(/va a (\d+) km\/h y tarda (\d+) h (\d+) min .* a (\d+) km\/h\?/))) { const [v1, h, mi, v2] = m.slice(1, 5).map(N), T1 = 60 * h + mi, xs = []; for (let T = 1; T < 5000; T++) if (T * v2 === v1 * T1) xs.push(T); return { tipo: 'rapidez', v1, h, mi, v2, T1, r: uno(xs, t) }; }
  if ((m = t.match(/^(\d+) caños iguales llenan una cisterna de (\d+) L en (\d+) horas\. ¿Cuántas horas tardan (\d+) caños iguales en llenar una de (\d+) L\?/))) {
    const [z1, x1, y1, z2, x2] = m.slice(1, 6).map(N);
    return { tipo: 'dos-cambios', z1, x1, y1, z2, x2, r: y1 * z1 / x1 * x2 / z2 };
  }
  if ((m = t.match(/^y es (DP|IP) al (cuadrado|cubo) de x\. Cuando x = (\d+), y = (\d+)\. ¿Cuánto vale y cuando x = (\d+)\?/))) {
    const p = m[2] === 'cuadrado' ? 2 : 3, inv = m[1] === 'IP', [x1, y1, x2] = m.slice(3, 6).map(N), xs = [];
    for (let y = 1; y < 6000; y++) if (inv ? y * x2 ** p === y1 * x1 ** p : y * x1 ** p === y1 * x2 ** p) xs.push(y);
    return { tipo: 'potencia', p, inv, x1, y1, x2, r: uno(xs, t) };
  }
  if ((m = t.match(/Cuando N = (\d+) y P = (\d+), M = (\d+)\. ¿Cuánto vale M cuando N = (\d+) y P = (\d+)\?/))) {
    const [B1, C1, A1, B2, C2] = m.slice(1, 6).map(N), xs = [];
    for (let M = 1; M < 6000; M++) if (M * C2 * C2 * B1 === A1 * C1 * C1 * B2) xs.push(M);
    return { tipo: 'abc', B1, C1, A1, B2, C2, r: uno(xs, t) };
  }
  if ((m = t.match(/^(\d+) obreros, trabajando (\d+) horas al día, hacen una zanja de (\d+) m en (\d+) días\. ¿En cuántos días harán una zanja de (\d+) m (\d+) obreros que trabajen (\d+) horas/))) {
    const [n1, h1, L1, d1, L2, n2, h2] = m.slice(1, 8).map(N), xs = [];
    for (let d = 1; d < 500; d++) if (n2 * h2 * d * L1 === n1 * h1 * d1 * L2) xs.push(d);
    return { tipo: 'obra', n1, h1, L1, d1, L2, n2, h2, r: uno(xs, t) };
  }
  if ((m = t.match(/^(\d+) obreros harían una obra en (\d+) días\. Al terminar el día (\d+), (llegan|se van) (\d+) obreros/))) {
    const [n, D, td, , mm] = [N(m[1]), N(m[2]), N(m[3]), m[4], N(m[5])], n2 = m[4] === 'llegan' ? n + mm : n - mm;
    // Día a día: cada día los que trabajan hacen n2 días-obrero; se cuenta hasta llegar a n × D (el último día, la fracción).
    const falta = n * (D - td);
    return { tipo: 'mitad', n, D, t: td, n2, r: td + falta / n2 };
  }
  if ((m = t.match(/^(\d+) obreros hacen una obra en (\d+) días\. ¿En cuántos días harán (la misma obra|una obra del doble de tamaño|una obra del triple de tamaño) (\d+) obreros que rinden, cada uno, (el doble|el triple|la mitad más|un tercio más)/))) {
    const [n1, d1] = [N(m[1]), N(m[2])], W = { 'la misma obra': 1, 'una obra del doble de tamaño': 2, 'una obra del triple de tamaño': 3 }[m[3]], n2 = N(m[4]);
    const e = { 'el doble': 2, 'el triple': 3, 'la mitad más': 1.5, 'un tercio más': 4 / 3 }[m[5]];
    return { tipo: 'eficiencia', n1, d1, W, n2, e, r: n1 * d1 * W / (n2 * e) };
  }
  if ((m = t.match(/reparten S\/ (\d+) entre (\S+), (\S+) y (\S+), en forma (directamente|inversamente) proporcional a (\d+), (\d+) y (\d+)\. ¿Cuánto recibe (\S+)\?/))) {
    const T = N(m[1]), nom = m.slice(2, 5), inv = m[5] === 'inversamente', ind = m.slice(6, 9).map(N), j = nom.indexOf(m[9]);
    const w = ind.map(x => (inv ? 1 / x : x)), s = w[0] + w[1] + w[2];
    return { tipo: inv ? 'inverso' : 'parte', T, ind, j, r: T * w[j] / s };
  }
  if ((m = t.match(/proporcional a (\d+), (\d+) y (\d+)\. La parte mayor excede a la menor en S\/ (\d+)\./))) {
    const ind = m.slice(1, 4).map(N), Dv = N(m[4]), s = ind.slice().sort((a, b) => a - b), xs = [];
    for (let k = 1; k < 2000; k++) if (k * (s[2] - s[0]) === Dv) xs.push(k * (s[0] + s[1] + s[2]));
    return { tipo: 'diferencia', ind, D: Dv, r: uno(xs, t) };
  }
  if ((m = t.match(/reparten S\/ (\d+) en forma directamente proporcional a sus edades: (\d+), (\d+) y (\d+) años/))) {
    const T = N(m[1]), ind = m.slice(2, 5).map(N), s = ind[0] + ind[1] + ind[2];
    return { tipo: 'iguales', T, ind, r: T * Math.max(...ind) / s - T / 3 };
  }
  if ((m = t.match(/reparten S\/ (\d+) entre (\S+) y (\S+), en forma DP a sus aciertos e IP a sus errores\. \S+: (\d+) aciertos y (\d+) errore?s?; \S+: (\d+) aciertos y (\d+) errore?s?\./))) {
    const G = N(m[1]), [a1, e1, a2, e2] = m.slice(4, 8).map(N), w1 = a1 / e1, w2 = a2 / e2;
    return { tipo: 'aciertos', G, a1, e1, a2, e2, r: G * w1 / (w1 + w2) };
  }
  if ((m = t.match(/puso S\/ (\d+) en un negocio durante (\d+) meses y \S+, S\/ (\d+) durante (\d+) meses\. Ganaron S\/ (\d+)\./))) {
    const [c1, m1, c2, m2, G] = m.slice(1, 6).map(N);
    return { tipo: 'compania', c1, m1, c2, m2, G, r: G * c1 * m1 / (c1 * m1 + c2 * m2) };
  }
  throw new Error(`no reconozco «${t}»`);
}
const recalcular = p => leer(p).r;

// El valor que da cada error, rehecho aquí desde lo leído (no desde el generador).
const ERRORES = {
  'dp-falta': q => [q.y1 + (q.x2 - q.x1), q.y1 * q.x1 / q.x2, q.y1 / q.x1],
  'dp-tabla': q => { const k = q.y1 / q.x1, m = k * q.x2, n = q.y3 / k; return [q.x1 * q.y1 / q.x2 + q.x1 * q.y1 / q.y3, (q.y1 + q.x2 - q.x1) + (q.x1 + q.y3 - q.y1), m, m + q.y3 * k]; },
  afin: q => { const p = (q.y2 - q.y1) / (q.x2 - q.x1); return [q.y1 / q.x1 * q.x3, q.y2 / q.x2 * q.x3, p * q.x3, q.y1 + p * q.x3]; },
  'ip-falta': q => [q.y1 * q.x2 / q.x1, q.x2 > q.x1 ? q.y1 - (q.x2 - q.x1) : q.y1 + (q.x1 - q.x2), q.x1 * q.y1],
  'ip-tabla': q => { const k = q.x1 * q.y1; return [q.y1 * q.x2 / q.x1 + q.x1 * q.y3 / q.y1, k, k / q.x2, k / q.y3]; },
  rapidez: q => [q.T1 * q.v2 / q.v1, q.v1 * (q.h + q.mi / 100) * 60 / q.v2, q.r / 60, q.T1],
  'dos-cambios': q => [q.y1 * q.x2 / q.x1, q.y1 * q.z1 / q.z2, q.y1 * q.x2 / q.x1 * q.z2 / q.z1, q.y1 * q.x1 / q.x2 * q.z1 / q.z2],
  potencia: q => { const fa = (q.x2 / q.x1) ** q.p, fo = (q.x2 / q.x1) ** (5 - q.p); return [q.inv ? q.y1 * q.x1 / q.x2 : q.y1 * q.x2 / q.x1, q.inv ? q.y1 / fo : q.y1 * fo, q.inv ? q.y1 * fa : q.y1 / fa]; },
  abc: q => [q.A1 * q.B2 / q.B1 * q.C1 / q.C2, q.A1 * q.B2 / q.B1, q.A1 * (q.C1 / q.C2) ** 2, q.A1 * q.B2 / q.B1 * (q.C2 / q.C1) ** 2],
  obra: q => [q.d1 * q.n1 / q.n2 * q.h2 / q.h1 * q.L2 / q.L1, q.d1 * q.n1 / q.n2 * q.L2 / q.L1, q.d1 * q.n1 * q.h1 / (q.n2 * q.h2), q.d1 * q.n2 / q.n1 * q.h2 / q.h1 * q.L2 / q.L1],
  mitad: q => [q.r - q.t, q.n * q.D / q.n2, q.D, q.t + q.n2 * (q.D - q.t) / q.n],
  eficiencia: q => [q.d1 * q.n1 / q.n2 * q.W, q.d1 * q.n1 / q.n2 * q.e * q.W, q.d1 * q.n1 / (q.n2 * q.e), q.d1 * q.n2 / (q.n1 * q.e) * q.W],
  parte: q => { const s = q.ind[0] + q.ind[1] + q.ind[2], iv = q.ind.map(x => 1 / x), si = iv[0] + iv[1] + iv[2]; return [q.T / 3, q.T * iv[q.j] / si, q.T / s, q.T * q.ind[(q.j + 1) % 3] / s]; },
  diferencia: q => { const s = q.ind.slice().sort((a, b) => a - b), k = q.D / (s[2] - s[0]); return [q.D * (s[0] + s[1] + s[2]), k, s[2] * k, q.D * 3]; },
  iguales: q => { const s = q.ind[0] + q.ind[1] + q.ind[2], M = Math.max(...q.ind), m = Math.min(...q.ind); return [q.T * M / s, q.T / 3, q.T / s, q.T * (M - m) / s, q.T / M]; },
  inverso: q => { const g = (x, y) => (y ? g(y, x % y) : x), mm = q.ind.reduce((a, b) => a / g(a, b) * b, 1), w = q.ind.map(x => mm / x), S = w[0] + w[1] + w[2]; return [q.T * q.ind[q.j] / (q.ind[0] + q.ind[1] + q.ind[2]), q.T / 3, q.T / S, q.T * w[(q.j + 1) % 3] / S]; },
  aciertos: q => [q.G * q.a1 / (q.a1 + q.a2), q.G * (1 / q.e1) / (1 / q.e1 + 1 / q.e2), q.G * q.a1 * q.e1 / (q.a1 * q.e1 + q.a2 * q.e2), q.G / 2],
  compania: q => [q.G * q.c1 / (q.c1 + q.c2), q.G * q.m1 / (q.m1 + q.m2), q.G / 2, q.G - q.r],
};
const numDe = s => +String(s).replace(/^unos /, '').replace(/(\d)\s(?=\d{3})/g, '$1').replace(/\s.*$/, '').replace(',', '.');

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, String(c.semilla));
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
  }
});

test('cada distractor sale de un error rehecho aquí y su explicación dice su valor exacto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`e-${s}`, { idea }), q = leer(p), vals = ERRORES[q.tipo](q);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(vals.some(x => Math.abs(x - a.valor) < 1e-6), `${idea} ${s}: ${a.texto} no sale de ningún error rehecho (${vals.join(', ')})`);
      const valor = a.texto.replace(/^unos /, '');
      assert.ok(a.error.explicacion.includes(valor), `${idea} ${s}: la explicación de ${a.texto} no dice su valor: «${a.error.explicacion}»`);
      assert.ok(Math.abs(numDe(a.texto) - a.valor) < 0.006, `${idea} ${s}: ${a.texto} no es ${a.valor}`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) >= 0.02 * Math.abs(p.respuesta.valor), `${idea} ${s}: a menos del 2 %`);
    }
  }
});

test('la forma no delata la correcta: ni la más larga, ni la más corta, ni la única entera, ni la del medio pasan del azar + 10 puntos', () => {
  const reglas = { larga: 0, corta: 0, entera: 0, mayor: 0, menor: 0 };
  let n = 0, azar = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const alt = gen.generar(`f-${s}`, { idea }).alternativas, c = alt.find(a => a.correcta), L = a => a.texto.length;
    n++; azar += 1 / alt.length;
    if (L(c) === Math.max(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.larga++;
    if (L(c) === Math.min(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.corta++;
    if (!/^unos /.test(c.texto) && alt.filter(a => !/^unos /.test(a.texto)).length === 1) reglas.entera++;
    if (c.valor === Math.max(...alt.map(a => a.valor))) reglas.mayor++;
    if (c.valor === Math.min(...alt.map(a => a.valor))) reglas.menor++;
  }
  for (const [r, k] of Object.entries(reglas)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; nada roto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const visto = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' | ') + JSON.stringify(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|(^|[^\d,])1 (horas|días|minutos|errores|soles)\b|(^|\D)\d \d{3}(?!\d)/.test(visto), `${idea} ${s}: ${visto}`);
  }
});

probarGenerador(gen, { semillas: 300, recalcular, igual: casi });

test('AR6 y AR7 documentados, con su fuente; los demás, hipótesis', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    for (const a of gen.generar(s, { idea }).alternativas) if (a.error) {
      if (['AR6', 'AR7'].includes(a.error.id)) { assert.equal(a.error.respaldo, 'documentado'); assert.ok(a.error.fuente); }
      else assert.equal(a.error.respaldo, 'hipotesis', a.error.id);
    }
  }
});

test('«frente a partes iguales»: la menor alternativa no es casi siempre la correcta (cierre del auditor, 3 dic)', () => {
  let n = 0, menor = 0;
  for (let s = 0; s < 3000; s++) {
    const p = gen.generar(s, { idea: "reparto" }); if (p._datos.tipo !== "iguales") continue;
    const V = p.alternativas.map(a => a.valor), c = p.alternativas.find(a => a.correcta).valor;
    n++; if (c === Math.min(...V)) menor++;
  }
  assert.ok(n > 100 && menor / n <= 0.45, `la menor acierta el ${(100 * menor / n).toFixed(1)} % de ${n}`);
});
