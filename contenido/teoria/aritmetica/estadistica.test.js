// Pruebas de la unidad Estadística descriptiva: la práctica se recalcula desde el texto que ve el alumno (400 semillas por
// idea y momento), los ejemplos y las misiones tienen una sola respuesta, y la regla y su dibujo dicen lo mismo.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../../../nucleo/kit/kit.js');
const u = require('./estadistica.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? (x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√${plano(x.raiz)}` : plano(x.t ?? x.texto ?? x.negrita ?? (x.sub ? x.sub : ''))) : String(x ?? ''));
const idea = id => u.ideas.find(i => i.id === id);
const num = s => { const m = String(s).replace(/(\d)\s(?=\d{3})/g, '$1').match(/\d+(?:,\d+)?/); return m && +m[0].replace(',', '.'); };
const nums = s => (s.match(/\d+(?:,\d+)?/g) || []).map(x => +x.replace(',', '.'));
const casi = (a, b, e = 0.0051) => Math.abs(a - b) <= e;
const S = xs => xs.reduce((a, b) => a + b, 0), sor = xs => [...xs].sort((a, b) => a - b);
const med = xs => { const o = sor(xs); while (o.length > 2) { o.shift(); o.pop(); } return S(o) / o.length; };
// Cuartil: cuántos cuartos de paso hay hasta el lugar; se camina por la fila de a un cuarto.
const cuart = (xs, k) => { const o = sor(xs); let i = 0, q = k * (xs.length + 1) - 4; while (q >= 4) { i++; q -= 4; } return (o[i] * (4 - q) + (o[i + 1] ?? 0) * q) / 4; };
// Varianza por diferencias entre pares: no pasa por la media.
const vari = (xs, m) => { let Q = 0; for (const a of xs) for (const b of xs) Q += (a - b) ** 2; return Q / (2 * xs.length) / (xs.length - (m ? 1 : 0)); };
const cols = d => d.datos.filas.map(f => f.map(c => num(c.t)));

const RE = {
  'tabla-frecuencias': (t, d) => {
    let m; if (!d) return null;
    const T = cols(d), acum = d.datos.columnas[1].t === 'F', fs = T.map((r, i) => (acum && i ? r[1] - T[i - 1][1] : r[1])), pap = fs.flatMap((k, i) => Array(k).fill(T[i][0])), k = nums(t).at(-1), c = f => pap.filter(f).length;
    if (/porcentaje/.test(t)) return 100 * c(x => x === k) / pap.length;
    if ((m = t.match(/(a lo más|al menos|más de|menos de) \d/))) return c({ 'a lo más': x => x <= k, 'al menos': x => x >= k, 'más de': x => x > k, 'menos de': x => x < k }[m[1]]);
    return c(x => x === k);
  },
  graficos: (t, d) => {
    if (d) { const [a, b] = t.match(/(\d+) (?:kg|cm) o más, pero menos de (\d+)/).slice(1).map(Number), h = d.datos; let k = 0; h.f.forEach((v, i) => { if (h.limites[i] >= a && h.limites[i + 1] <= b) k += v; }); assert.ok(h.limites.includes(a) && h.limites.includes(b)); return 100 * k / S(h.f); }
    const g = [...t.matchAll(/([\d,]+)°/g)].map(m => num(m[1])), r = nums(t.replace(/[\d,]+°/g, ''));
    return g.length === 0 ? 360 / r[0] * r[1] : g.length === 1 ? g[0] / (360 / r[0]) : r[0] / g[0] * g[1];
  },
  centrales: t => {
    let m; if ((m = t.match(/^Seis .* son (\d+), (\d+), a, (\d+), (\d+) y b\. Su mediana es ([\d,]+) y su media es (\d+)/))) { const [p, q, d, e] = m.slice(1, 5).map(Number), M = num(m[5]), y = +m[6]; for (let a = q; a <= d; a++) for (let b = e; b < 60; b++) { const xs = [p, q, a, d, e, b]; if (med(xs) === M && S(xs) === 6 * y) return b; } }
    if (/falta\?/.test(t)) { const n = +(t.match(/De (\d) datos/) || t.match(/En (\d) días/))[1], M = +t.match(/media (?:es|fue) (\d+)/)[1], xs = nums(t.match(/(?:conocen \d: |se anotó )((?:\d+, )*\d+)\./)[1]); assert.equal(xs.length, n - 1); return n * M - S(xs); }
    const xs = nums(t.match(/: ([\d, ]+)\./)[1]); return /media\?/.test(t) ? S(xs) / xs.length : med(xs);
  },
  ponderada: (t, d) => {
    if (d) { const h = d.datos, xs = h.f.flatMap((k, i) => Array(k).fill((h.limites[i] + h.limites[i + 1]) / 2)); return S(xs) / xs.length; }
    let m; if ((m = t.match(/recorre (\d+) km a (\d+) km\/h y (?:regresa|vuelve) por .* a (\d+) km\/h/))) { const [k, a, b] = m.slice(1).map(Number); return 2 * k / (k / a + k / b); }
    if ((m = t.match(/mide (\d+) m por (\d+) m/))) { for (let g = 1; g < 100; g++) if (g * g === m[1] * m[2]) return g; }
    const r = nums(t.replace(/5\.º/g, '')), [a, x, b, y] = r; return S([...Array(a).fill(x), ...Array(b).fill(y)]) / (a + b);
  },
  cuartiles: t => {
    let m; if ((m = t.match(/percentil (\d+)/))) { const N = +t.match(/(?:rindieron|participaron) (\d+)/)[1], bajo = N * m[1] / 100; return /más puntaje|, más puntaje/.test(t) ? N - bajo : bajo; }
    const xs = nums(t.match(/: ([\d, ]+)\./)[1]); return /rango/.test(t) ? cuart(xs, 3) - cuart(xs, 1) : cuart(xs, /primer cuartil/.test(t) ? 1 : 3);
  },
  dispersion: t => {
    let m; if ((m = t.match(/media (\d+) \S+ y desviación estándar (\d+)/))) return m[2] / m[1] * 100;
    if ((m = t.match(/estándar de (\d+) .*multiplican? por (\d+)/))) return m[1] * m[2];
    assert.equal(/una muestra/.test(t), /muestral/.test(t), t); return vari(nums(t.match(/: ([\d, ]+)\./)[1]), /muestral/.test(t));
  },
};

test('«Ahora tú» y «Así se resuelve»: 400 semillas por idea recalculadas desde el texto', () => {
  for (const it of u.ideas) for (let s = 0; s < 400; s++) for (const mom of ['ahoraTu', 'resuelve']) {
    const g = it[mom].generar(s), t = plano(g.pregunta || g.enunciado).replace(/\s+/g, ' '), donde = `${it.id} ${mom} ${s}: ${t}`;
    const resp = plano(mom === 'ahoraTu' ? g.opciones.find(o => o.correcta).texto : g.respuesta);
    if (!/tipo de variable|Cuál es la muestra/.test(t)) { const v = RE[it.id](t, g.dibujo); assert.ok(casi(v, num(resp.replace(/^.*= /, ''))), `${donde}: ${v} ≠ ${resp}`); }
    assert.ok(!/undefined|NaN|\[object|(^|[^\d,])1 (alumnos|familias|vecinos|partidos|pacientes|datos|puntos|páginas)\b|·/.test(plano(Object.values(g)) + JSON.stringify(g.pasos || '').replace(/   ·   /g, '')), donde);
    if (mom === 'resuelve') { assert.deepEqual(g.pasos.map(p => p.tipo), ['pide', 'datos', 'regla', 'cuentas', 'sentido']); continue; }
    assert.equal(g.opciones.length, 4, donde); assert.equal(new Set(g.opciones.map(o => plano(o.texto))).size, 4, donde);
    const ok = g.opciones.find(o => o.correcta);
    for (const o of g.opciones) if (!o.correcta) { assert.ok(o.error && o.siFuera, donde); if (o._v !== undefined) { assert.ok(Math.abs(o._v - ok._v) >= 0.0199 * ok._v, `${donde}: ${o.texto}`); assert.ok(plano(o.siFuera).includes(plano(o.texto).replace(/[^\d,]*$/, '').replace(/^\D*/, '')), `${donde}: «${o.siFuera}» no dice ${o.texto}`); } }
  }
});

test('los cuatro tipos de cada idea aparecen, y los primeros de «Así se resuelve» no repiten a «Ahora tú»', () => {
  for (const it of u.ideas) { const a = new Set(), b = []; for (let s = 0; s < 12; s++) a.add(plano(it.ahoraTu.generar(s).pregunta)); for (let s = 0; s < 4; s++) b.push(plano(it.resuelve.generar(s).enunciado)); assert.ok(a.size >= 10, it.id); assert.ok(b.every(x => !a.has(x)), it.id); }
});

function* juegos(cs, i = 0, v = {}) { if (i === cs.length) { yield { ...v }; return; } const c = cs[i]; for (const x of c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: (c.max - c.min) / c.paso + 1 }, (_, k) => c.min + k * c.paso)) { v[c.id] = x; yield* juegos(cs, i + 1, v); } }
test('misiones: no se cumplen al abrir, tienen una sola solución y es la que pide el enunciado', () => {
  const PIDE = {
    'tabla-frecuencias': v => 5 * v.f2 === 2 * (3 + 6 + v.f2 + 4 + 2), graficos: v => v.c + v.p + 8 === 24 && v.c === 12,
    centrales: v => 3 + 5 + 5 + 7 + v.u === 40 && v.orden === 'si', ponderada: v => v.a + v.b === 6 && 12 * v.a + 18 * v.b === 96,
    cuartiles: v => v.n + 1 === 12, dispersion: v => casi(vari([10 - v.a, 10 - v.b, 10 + v.b, 10 + v.a]), 16, 1e-9),
  };
  for (const it of u.ideas) { const J = it.juega; assert.ok(!J.mision.logrado(Object.fromEntries(J.controles.map(c => [c.id, c.inicio]))), it.id); const ok = [...juegos(J.controles)].filter(v => { assert.equal(J.mision.logrado(v), PIDE[it.id](v), `${it.id} ${JSON.stringify(v)}`); return J.mision.logrado(v); }); assert.equal(ok.length, 1, it.id); }
});

test('ejemplos: 5 por nivel; los de nivel 3 llevan cinco alternativas con las letras repartidas y cada incorrecta explicada con su valor', () => {
  const letras = {};
  for (const it of u.ideas) {
    assert.deepEqual([1, 2, 3].map(n => it.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5], it.id);
    for (const e of it.ejemplos.filter(x => x.nivel === 3)) {
      const L = plano(e.respuesta)[0], k = 'ABCDE'.indexOf(L), ex = plano(e.solucion.at(-1).texto); letras[L] = (letras[L] || 0) + 1;
      assert.equal(e.alternativas.length, 5); assert.ok(casi(num(e.alternativas[k]), num(plano(e.respuesta.slice(2)))), e.titulo);
      assert.equal(Object.keys(e._errores).length, 4, e.titulo);
      e.alternativas.forEach((a, i) => { if (i !== k) { assert.ok(new RegExp(`(^|[ ;])${'ABCDE'[i]} `).test(ex), `${e.titulo}: falta ${'ABCDE'[i]}`); assert.ok(casi(e._errores[a], num(a)), `${e.titulo}: ${a} ≠ ${e._errores[a]}`); } });
    }
  }
  assert.deepEqual(Object.values(letras).sort(), [6, 6, 6, 6, 6]);
});

test('predicciones y reglas: las cuentas, rehechas', () => {
  const ok = id => plano(idea(id).predice.opciones.find(o => o.correcta).texto);
  assert.equal(num(ok('tabla-frecuencias')), 3 + 7); assert.equal(num(ok('graficos')), 100 - 95);
  const sueldos = [...Array(9).fill(1200), 11200], m = S(sueldos) / 10; assert.equal(m, 2200); assert.equal(num(ok('centrales')), sueldos.filter(x => x > m).length); assert.equal(med(sueldos), 1200);
  assert.equal(num(ok('ponderada')), 240 / (120 / 60 + 120 / 40)); assert.equal(num(ok('cuartiles')), 0.8 * 500);
  const E = [4, 8, 10, 12, 16]; assert.equal(Math.sqrt(vari(E)), 4); assert.equal(Math.sqrt(vari(E.map(x => x + 5))), 4); assert.equal(num(ok('dispersion')), 4); assert.equal(vari(E, true), 20);
  assert.deepEqual(idea('dispersion').regla.dibujo.datos.series[0].xs, E);
  const f = idea('cuartiles').regla.dibujo.datos.personas.map(p => p.v); assert.equal(cuart(f, 1), 153); assert.ok(plano(idea('cuartiles').regla.ecuacion).includes('153'));
  const g = idea('tabla-frecuencias').regla.dibujo.datos.grupos.map(x => x.n); assert.equal(g[2] / S(g), 0.4); assert.equal(g[0] + g[1] + g[2], 19);
  assert.deepEqual(idea('centrales').regla.dibujo.datos.cosas.map(c => c.v), [3, 5, 5, 7, 20]); assert.deepEqual(idea('ponderada').regla.dibujo.datos.pesos.map(p => p.x * p.w), [24, 72]);
});

test('convenios dichos al alumno: lugar k(n + 1)/4 y divisor de la varianza', () => {
  assert.match(idea('cuartiles').regla.condicion, /otras maneras de elegir el lugar/); assert.match(idea('cuartiles').regla.texto, /k por \(n \+ 1\), entre 4/);
  assert.match(idea('dispersion').regla.condicion, /se divide entre N\..*muestra.*n − 1/);
});

test('En el mundo: los números de las fuentes abiertas el 22 dic 2026', () => {
  const t = id => plano([idea(id).mundo.hecho, idea(id).mundo.parrafos, idea(id).mundo.pregunta.porque]);
  for (const x of ['36 594', '24 242', '12 352']) assert.ok(t('tabla-frecuencias').includes(x)); assert.equal(24242 + 12352, 36594);
  for (const x of ['87 460', '126 700']) assert.ok(t('centrales').includes(x));
  for (const x of ['158,3', '162,9', '167,4']) assert.ok(t('cuartiles').includes(x));
  // El CV se rehace con los números que el alumno lee (auditoría, 23 dic): 6,7 ÷ 162,9 y 7,6 ÷ 175,2.
  assert.equal((670 / 162.9).toFixed(1), '4.1'); assert.equal((760 / 175.2).toFixed(1), '4.3'); assert.match(t('dispersion'), /4,1 % .* 4,3 %/);
  assert.doesNotMatch(idea('dispersion').mundo.hecho, /casi igual/);
});

test('laboratorio: las cuatro mesas y sus ideas se conservan', () => {
  assert.deepEqual(u.laboratorio.map(m => m.id), ['lugares-3d', 'cinco-datos', 'cuatro-barras', 'poblacion-muestra']);
  assert.deepEqual(u.laboratorioIdeas, { 'lugares-3d': ['centrales', 'dispersion'], 'cinco-datos': ['centrales'], 'cuatro-barras': ['graficos'], 'poblacion-muestra': ['dispersion'] });
  assert.deepEqual(u.laboratorio.map(m => m.controles.map(c => c.id).join()), ['caso,u,t', 'x1,x2,x3,x4,x5', 'f0,f1,f2,f3', 'x1,x2,x3,x4']);
});

// Auditoría final (23 dic 2026).
test('auditoría: ningún distractor es la respuesta de otro convenio sin avisarlo', () => {
  // Otras maneras usuales de hallar un cuartil: mediana de cada mitad, lugar 1 + k(n − 1)/4 y lugar kn/4.
  const otros = (o, k) => { const n = o.length, m = Math.floor(n / 2), h = k === 1 ? o.slice(0, m) : o.slice(n - m), l = k * n / 4, p = 1 + k * (n - 1) / 4, i = Math.floor(p);
    return [med(h), o[i - 1] + (p - i) * ((o[i] ?? o[i - 1]) - o[i - 1]), Number.isInteger(l) ? (o[l - 1] + o[l]) / 2 : o[Math.ceil(l) - 1]]; };
  let avisos = 0;
  for (let s = 1; s < 800; s += 4) {
    const g = idea('cuartiles').ahoraTu.generar(s), o = nums(plano(g.pregunta).split(':')[1].split('.')[0]), k = /primer/.test(plano(g.pregunta)) ? 1 : 3;
    for (const op of g.opciones.filter(x => !x.correcta)) if (otros(o, k).some(w => casi(w, num(plano(op.texto)), 1e-9))) { avisos++; assert.match(op.siFuera, /otra manera de elegir el lugar/, `semilla ${s}: ${plano(op.texto)}`); }
  }
  assert.ok(avisos > 50);
  const G = require('../../../plantillas/estadistica/generador.js'); let n = 0;
  for (let s = 1; s <= 600; s++) { const p = G.generar(s), d = p._datos; if (d.tipo !== 'entre-datos') continue;
    for (const a of p.alternativas.filter(x => !x.correcta)) if (otros(sor(d.xs), d.k).some(w => casi(w, a.valor, 1e-9))) { n++; assert.match(a.error.explicacion, /otra manera de elegir el lugar/, `práctica ${s}`); } }
  assert.ok(n > 10);
  // Ejemplos de nivel 3: ni la mediana de la mitad (a = 8) ni la varianza muestral (24 ÷ 9) entre las alternativas.
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  assert.ok(!ej('cuartiles', 'El dato escondido').alternativas.includes('8'));
  assert.ok(!ej('dispersion', 'Varianza desde una tabla').alternativas.some(a => casi(num(a), 24 / 9, 0.01)));
  // Ejemplos con cuartiles y alternativas: la tabla de 19 datos da lo mismo con la mediana de cada mitad.
  const t19 = [8, 8, 8, 11, 11, 11, 11, 11, 14, 14, 14, 14, 14, 14, 18, 18, 18, 18, 18]; assert.equal(otros(t19, 3)[0] - otros(t19, 1)[0], cuart(t19, 3) - cuart(t19, 1));
});

test('auditoría y lector en frío: textos corregidos', () => {
  assert.match(plano(idea('tabla-frecuencias').regla.ecuacion), /F de 2 = 3 \+ 6 \+ 10 = 19/);
  const r = idea('ponderada').regla.texto; assert.match(r, /60 y 40 km\/h da 48/); assert.match(r, /lados 4 y 9 da 6/); assert.equal(2 * 60 * 40 / (60 + 40), 48); assert.equal(Math.sqrt(4 * 9), 6);
  for (let s = 0; s < 40; s++) for (const it of u.ideas) for (const o of it.ahoraTu.generar(s).opciones) if (o.siFuera) { assert.doesNotMatch(o.siFuera, /pero Unos|los \d+ (familias|viviendas)/, o.siFuera); }
  assert.match(plano(idea('tabla-frecuencias').ahoraTu.generar(0).datos), /«Más de k»/);
});
