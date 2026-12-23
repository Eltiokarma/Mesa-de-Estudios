// Pruebas del generador estadistica: casos.json (resueltos aparte), tipos por idea, un recálculo independiente en 400
// problemas por idea que lee el texto que ve el alumno, distractores rehechos aquí con su valor en la explicación, y que
// la forma no delate la correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const N = s => +String(s).replace(',', '.');
const nums = s => (s.match(/\d+(?:,\d+)?/g) || []).map(N);
const S = xs => { let t = 0; for (const x of xs) t += x; return t; };
const sor = xs => [...xs].sort((a, b) => a - b);
// Mediana y cuartiles sin fórmula de lugar: se repite cada dato para partir la fila.
const med = xs => { const o = sor(xs); while (o.length > 2) { o.shift(); o.pop(); } return S(o) / o.length; };
// Lugar p (con decimales) recorriendo los tramos entre vecinos.
const lugar = (xs, l) => { let o = sor(xs), i = 1; while (l >= i + 1) i++; return o[i - 1] * (1 - (l - i)) + (l > i ? o[i] * (l - i) : 0); };

function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '); let m;
  if ((m = t.match(/son (\d+), (\d+), (\d+), (\d+) y (\d+) \S+, en ese orden\. (.*)$/))) {
    const fs = m.slice(1, 6).map(N), papeles = fs.flatMap((k, i) => Array(k).fill(i)), q = m[6], k = N(q.match(/(\d)\?$/)[1]), con = c => papeles.filter(c).length, n = papeles.length;
    if (/porcentaje/.test(q)) return { tipo: 'porcentaje', r: 100 * con(x => x === k) / n, malos: [con(x => x === k), 100 * con(x => x <= k) / n, 100 * con(x => x !== k) / n, 100 * con(x => x === k) / con(x => x !== k), 100 * con(x => x >= k) / n] };
    const menos = /a lo más/.test(q); return { tipo: 'acumulada', r: con(x => (menos ? x <= k : x >= k)), malos: [con(x => (menos ? x < k : x > k)), con(x => x === k), con(x => (menos ? x >= k : x <= k)), n] };
  }
  if ((m = t.match(/a (\d+) turistas.* El (\d+) % dijo Puno; el (\d+) %, Arequipa; el (\d+) %/))) { const [n, a, b, c] = m.slice(1, 5).map(N), q = 100 - a - b - c; return { tipo: 'faltante', r: n - n * (a + b + c) / 100, malos: [q, n * (a + b + c) / 100, n * a / 100, n * b / 100, n * c / 100] }; }
  if ((m = t.match(/los (\d+) votos del equipo azul ocupan (\d+)°/))) { const [k, a] = m.slice(1, 3).map(N); let n = 1; while (n * a !== 360 * k) n++; return { tipo: 'total', r: n, malos: [n - k, n / 2, n + k, k + 360 - a, 100 * k / a] }; }
  if ((m = t.match(/ (\d+) \S+\. A los .* tocan (\d+)°/))) { const [n, a] = m.slice(1, 3).map(N), r = a / (360 / n); return { tipo: 'cuantos', r, malos: [n * a / 100, n - r, a, r / 2, 2 * r] }; }
  if ((m = t.match(/ (\d+) \S+, y (\d+) .*¿Qué ángulo/))) { const [n, k] = m.slice(1, 3).map(N), r = k * (360 / n); return { tipo: 'angulo', r, malos: [100 * k / n, 360 - r, k, r / 2] }; }
  if ((m = t.match(/De (\d+) datos, la media es (\d+)\. Se conocen \d+: ([\d, ]+)\./))) { const n = N(m[1]), k = N(m[2]), xs = m[3].split(', ').map(N); let y = -999; while ((S(xs) + y) !== k * n) y++; return { tipo: 'falta', r: y, malos: [k, y - k, 2 * k - xs[xs.length - 1], 2 * k - xs[0], y + k] }; }
  if ((m = t.match(/: ([\d, ]+)\. ¿Cuál es la (media|mediana)\?/))) {
    const xs = m[1].split(', ').map(N), n = xs.length, o = sor(xs), dis = [...new Set(xs)], rango = (o[0] + o[n - 1]) / 2;
    if (m[2] === 'media') return { tipo: 'media', r: S(xs) / n, malos: [S(dis) / dis.length, med(xs), dis.find(x => xs.filter(y => y === x).length === 3), rango] };
    const k = Math.floor(n / 2), sin = n % 2 ? xs[k] : (xs[k - 1] + xs[k]) / 2; return { tipo: 'mediana', r: med(xs), malos: [sin, rango, S(xs) / n, o[k + 1], o[k], o[k - 1]] };
  }
  if ((m = t.match(/recorre (\d+) km a (\d+) km\/h y regresa por la misma carretera a (\d+) km\/h/))) { const [d, a, b] = m.slice(1, 4).map(N), T = d / a + d / b; return { tipo: 'viaje', r: 2 * d / T, malos: [(a + b) / 2, (a * d / b + b * d / a) / T, d / T, Math.min(a, b)] }; }
  if ((m = t.match(/medio de (\d+) alumnos es ([\d,]+)\. De ellos, (\d+) van en la mañana y su puntaje medio es (\d+)/))) { const [n, g, n1, m1] = m.slice(1, 5).map(N); let r = 0; while (Math.abs(n1 * m1 + (n - n1) * r - n * g) > 1e-6) r++; return { tipo: 'otro-grupo', r, malos: [2 * g - m1, g, (g + m1) / 2, m1] }; }
  if (/gallinas|galones|socios/.test(t)) { const [n1, a, n2, b] = nums(t), xs = [...Array(n1).fill(a), ...Array(n2).fill(b)]; return { tipo: 'grupos', r: S(xs) / xs.length, malos: [(a + b) / 2, (n2 * a + n1 * b) / (n1 + n2), a, b] }; }
  if ((m = t.match(/(?:son|fueron),? (ya en orden, )?([\d, ]+)\. ¿Cuál es el (primer|tercer) cuartil/))) {
    const xs = m[2].split(', ').map(N), k = m[3] === 'primer' ? 1 : 3, n = xs.length, l = k * (n + 1) / 4, o = sor(xs), otro = lugar(xs, (4 - k) * (n + 1) / 4), i = Math.floor(l);
    return m[1] ? { tipo: 'entre-datos', r: lugar(xs, l), malos: [o[i - 1], o[i], (o[i - 1] + o[i]) / 2, otro, med(xs)] } : { tipo: 'cuartil', r: lugar(xs, l), malos: [xs[l - 1], otro, med(xs), o[l], o[l - 2]] };
  }
  if ((m = t.match(/hubo (\d+) participantes\. .* percentil (\d+)\. .*tuvieron (más|menos)/))) { const [n, p] = [N(m[1]), N(m[2])], bajo = n / 100 * p, r = m[3] === 'menos' ? bajo : n - bajo; return { tipo: 'percentil', r, malos: [n - r, m[3] === 'menos' ? p : 100 - p, n - p, 4 * p] }; }
  if ((m = t.match(/: ([\d, ]+)\. ¿Cuál es la varianza( muestral)?\?/))) {
    // Por pares: la suma de los cuadrados de las diferencias entre pares, entre n, es la suma de cuadrados a la media.
    const xs = m[1].split(', ').map(N), n = xs.length; let Q = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) Q += (xs[i] - xs[j]) ** 2; Q /= n;
    assert.equal(/muestra/.test(plano(p.enunciado)), Boolean(m[2]), t);
    const k = m[2] ? n - 1 : n, mm = S(xs) / n; return { tipo: 'varianza', r: Q / k, malos: [Q / n, Q / (n - 1), Q, S(xs.map(x => Math.abs(x - mm))) / k, Math.sqrt(Q / k), mm] };
  }
  if ((m = t.match(/media (\d+) \S+ y desviación estándar (\d+)/))) { const [a, s] = [N(m[1]), N(m[2])], r = s / a * 100; return { tipo: 'cv', r, malos: [s, 100 - r, r / 10, a / s] }; }
  if ((m = t.match(/La desviación estándar de .*? es (\d+) \S+\. (.*)¿/))) {
    const s = N(m[1]), z = nums(m[2]), [a, b] = z.length === 2 ? z : [1, z[0]], xs = [0, 2 * s], ys = xs.map(x => a * x + b), r = Math.abs(ys[1] - ys[0]) / 2;
    return { tipo: 'transforma', r, malos: [r + b, s, a > 1 ? s + b : s * b, a * a * s, Math.abs(s - b)] };
  }
  throw new Error(`no reconozco «${t}»`);
}
const numDe = t => N(t.replace(/^S\/ /, '').replace(/(\d)\s(?=\d{3})/g, '$1').replace(/[°\s].*$/, ''));
const casi = (a, b) => Math.abs(a - b) < 1e-6;

test('casos.json: cada caso da la respuesta esperada (resuelta aparte), uno por tipo', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.opciones); assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada); assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}`); }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('400 problemas por idea: solo sus tipos, recálculo desde el texto y distractores rehechos', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = {};
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(`t-${s}`, { idea }), q = leer(p), donde = `${idea} ${s}: ${plano(p.enunciado)}`; vistos[q.tipo] = 1;
      assert.equal(q.tipo, p._datos.tipo, donde); assert.ok(tipos.includes(q.tipo), donde);
      assert.ok(casi(q.r, p.respuesta.valor) && casi(q.r, gen.calc.resolver(p._datos)), `${donde}: ${p.respuesta.valor} ≠ ${q.r}`);
      assert.ok(Math.abs(numDe(p.alternativas.find(a => a.correcta).texto) - q.r) < 0.006, donde);
      for (const a of p.alternativas) if (!a.correcta) {
        assert.ok(q.malos.some(x => casi(x, a.valor)), `${donde}: ${a.texto} no sale de un error rehecho`);
        assert.ok(a.error.explicacion.includes(a.texto), `${donde}: «${a.error.explicacion}» no dice ${a.texto}`);
        assert.ok(Math.abs(numDe(a.texto) - a.valor) < 0.006 && Math.abs(a.valor - q.r) >= 0.02 * q.r - 1e-9, `${donde}: ${a.texto}`);
        assert.equal(a.error.respaldo, { AR14: 'parcial', AR15: 'documentado' }[a.error.id] || 'hipotesis');
      }
      const visto = [p.enunciado, p.pregunta, p.datos, p.solucion].map(plano).join(' ') + p.alternativas.map(a => a.texto + (a.error ? a.error.explicacion : '')).join(' ');
      assert.ok(!/null|NaN|undefined|(^|[^\d,])1 (niños|departamentos|buses|lectores|cuadras|puntos|personas|sacos)\b|(^|\D)\d \d{3}(?!\d)|·/.test(visto), `${donde}: ${visto}`);
      for (const l of p.datos) assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
    }
    assert.equal(Object.keys(vistos).length, 3, idea);
  }
});

test('la forma no delata la correcta', () => {
  let n = 0, azar = 0; const x = { larga: 0, mayor: 0, menor: 0 }, por = {};
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 600; s++) {
    const p = gen.generar(`f-${s}`, { idea }), alt = p.alternativas, c = alt.find(a => a.correcta), L = a => a.texto.length, V = alt.map(a => a.valor), t = por[p._datos.tipo] = por[p._datos.tipo] || { n: 0, mayor: 0, menor: 0 };
    n++; t.n++; azar += 1 / alt.length;
    if (alt.filter(a => L(a) >= L(c)).length === 1) x.larga++;
    if (c.valor === Math.max(...V)) { x.mayor++; t.mayor++; } if (c.valor === Math.min(...V)) { x.menor++; t.menor++; }
  }
  for (const [r, k] of Object.entries(x)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} %`);
  for (const [t, y] of Object.entries(por)) for (const r of ['mayor', 'menor']) assert.ok(y[r] / y.n <= 0.6, `${t}, ${r}: ${(100 * y[r] / y.n).toFixed(1)} %`);
});

probarGenerador(gen, { semillas: 300, recalcular: p => leer(p).r, igual: casi });
