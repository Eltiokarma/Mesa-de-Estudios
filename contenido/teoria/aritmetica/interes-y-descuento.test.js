// Prueba propia de «Interés y descuento» (aritmetica.interes-y-descuento). Lo que el validador común no mira:
// - «Ahora tú» se resuelve leyendo el texto, con la cuenta hecha aquí sin el código de la unidad (400 semillas): una
//   sola opción da el valor que resulta y es la marcada correcta; ningún distractor queda a menos del 2 %.
// - Cada siFuera que cuenta su error («da N») dice el valor de su opción; «Así se resuelve» termina en su respuesta.
// - La forma no delata la correcta (ni la mayor, ni la menor, ni la más larga, ni la más corta pasan de la mitad).
// - Ejemplos: cinco por nivel; en el nivel 3 la letra correcta cambia y cada alternativa incorrecta tiene su valor
//   recalculado (_errores) y nombrado en el resuelto.
// - Nada roto en lo que ve el alumno; nada en verde ni carmín; cada misión se cumple de una sola manera; la regla y su
//   dibujo son del mismo caso; el glosario no regala la Predice; las tasas de los depósitos son creíbles.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./interes-y-descuento.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const P = require('../../../nucleo/kit/piezas/arit-interes.js');

const N = 400;
const IDEAS = ['interes-simple', 'simple-compuesto', 'tasas', 'descuento', 'descuento-racional', 'vencimiento-comun'];
const txt = x => (x == null ? '' : typeof x === 'string' ? x : E.texto(x)).replace(/ /g, ' ');
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const nums = s => [...String(s).replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/\d+(?:,\d+)?/g)].map(m => num(m[0]));
const soles = t => [...t.replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/S\/ (\d+(?:,\d+)?)/g)].map(m => num(m[1]));
const tasa = t => num(t.match(/([\d,]+) %/)[1]);
const MESES = { anual: 12, semestral: 6, cuatrimestral: 4, trimestral: 3, bimestral: 2, mensual: 1, año: 12, semestre: 6, cuatrimestre: 4, trimestre: 3, mes: 1 };
const periodo = t => MESES[t.match(/% (anual|semestral|cuatrimestral|trimestral|bimestral|mensual)/)[1]];
const cada = t => MESES[(t.match(/cada (año|semestre|cuatrimestre|trimestre|mes)/) || t.match(/capitalización (semestral|cuatrimestral|trimestral)/))[1]];
// «2 años y 6 meses», «3 años», «9 meses», «1 año»: en meses. Toma la última mención de tiempo que no sea «cada …».
const tiempos = t => [...t.matchAll(/(\d+) años?(?: y (\d+) mes(?:es)?)?|(\d+) mes(?:es)?/g)].map(m => (m[1] ? 12 * +m[1] + (+m[2] || 0) : +m[3]));
const idea = id => def.ideas.find(i => i.id === id);
const r2 = v => Math.round(v * 100 + 1e-7) / 100;

// Cada lector: del texto de la pregunta a la respuesta, rehecha aquí. Uno por idea y tipo (semilla % 3).
const LEER = {
  'interes-simple': [
    t => soles(t)[0] * tasa(t) / 100 * tiempos(t)[0] / periodo(t),
    t => soles(t)[0] / (1 + tasa(t) / 100 * tiempos(t)[0] / 12),
    t => { const [m1, m2] = soles(t), [t1, t2] = tiempos(t); return m1 - t1 * (m2 - m1) / (t2 - t1); },
  ],
  'simple-compuesto': [
    t => { let s = soles(t)[0]; for (let k = 0; k < tiempos(t)[0] / 12; k++) s *= 1 + tasa(t) / 100; return s; },
    t => { let s = soles(t)[0]; for (let k = 0; k < tiempos(t)[0] / 12; k++) s /= 1 + tasa(t) / 100; return s; },
    t => soles(t)[0] / (tasa(t) / 100) ** 2,
  ],
  tasas: [
    t => { const P_ = cada(t), n = tiempos(t).pop() / P_; let s = soles(t)[0]; for (let k = 0; k < n; k++) s *= 1 + tasa(t) / 100 * P_ / 12; return s; },
    t => { const m = 12 / cada(t); return ((1 + tasa(t) / 100 / m) ** m - 1) * 100; },
    t => { const m = 12 / cada(t), [c, M] = soles(t); return ((M / c) ** (1 / m) - 1) * 100 * m; },
  ],
  descuento: [
    t => { const V = soles(t)[0]; return V - V * tasa(t) / 100 * tiempos(t)[0] / periodo(t); },
    t => { const s = soles(t), V = Math.max(...s), D = Math.min(...s) < V / 2 ? Math.min(...s) : V - Math.min(...s), pq = MESES[t.match(/tasa (trimestral|anual|bimestral|semestral)/)[1]]; return D / V * 100 / tiempos(t)[0] * pq; },
    t => { const S = soles(t)[0], m = t.match(/a(?: los)? (\d+) y (?:a los |a |en )?(\d+) meses|en (\d+) y en (\d+) meses/), t1 = +(m[1] || m[3]), t2 = +(m[2] || m[4]); return S / (2 - tasa(t) / 3 / 100 * (t1 + t2)); },
  ],
  'descuento-racional': [
    t => soles(t)[0] / (1 + tasa(t) / 100 * tiempos(t)[0] / periodo(t)),
    t => soles(t)[0] * (1 + tasa(t) / 100 * tiempos(t)[0] / periodo(t)),
    t => { const [dc, dr] = soles(t); return dc * dr / (dc - dr); },
  ],
  'vencimiento-comun': [
    t => { const ls = [...t.replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/S\/ (\d+) a (\d+) mes/g)].map(m => [+m[1], +m[2]]); assert.equal(ls.length, 2, t); return ls.reduce((a, l) => a + l[0] * l[1], 0) / ls.reduce((a, l) => a + l[0], 0); },
    t => { const ls = [...t.replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/S\/ (\d+) a (\d+) mes/g)].map(m => [+m[1], +m[2]]); assert.equal(ls.length, 3, t); return ls.reduce((a, l) => a + l[0] * l[1], 0) / ls.reduce((a, l) => a + l[0], 0); },
    t => { const V = soles(t)[0], ts = tiempos(t).sort((a, b) => a - b), rm = tasa(t); return V * (1 - rm * ts[0] / 100) / (1 - rm * ts[1] / 100); },
  ],
};

test('la unidad tiene las seis ideas, en orden', () => assert.deepEqual(def.ideas.map(i => i.id), IDEAS));

for (const id of IDEAS) {
  test(`${id}: «Ahora tú» se resuelve leyendo el texto; una sola correcta, cuatro opciones y ningún distractor a menos del 2 % (${N} semillas)`, () => {
    for (let s = 0; s < N; s++) {
      const a = idea(id).ahoraTu.generar(s), t = txt(a.pregunta), r = LEER[id][s % 3](t);
      assert.ok(Number.isFinite(r), `${id} ${s}: ${t}`);
      assert.equal(a.opciones.length, 4, `${id} ${s}`);
      const ok = a.opciones.filter(o => o.correcta);
      assert.equal(ok.length, 1, `${id} ${s}`);
      assert.ok(Math.abs(ok[0]._v - r) < 0.006, `${id} ${s}: ${t} → la cuenta da ${r}, la unidad dice ${ok[0]._v}`);
      assert.ok(Math.abs(nums(txt(ok[0].texto))[0] - r2(r)) < 0.006, `${id} ${s}: la opción correcta dice ${txt(ok[0].texto)} y la cuenta da ${r}`);
      assert.equal(new Set(a.opciones.map(o => txt(o.texto))).size, 4, `${id} ${s}: opciones repetidas`);
      for (const o of a.opciones.filter(x => !x.correcta)) {
        assert.ok(Math.abs(o._v - r) >= 0.02 * Math.abs(r), `${id} ${s}: «${txt(o.texto)}» a menos del 2 % de ${r}`);
        assert.ok(o.error && o.siFuera, `${id} ${s}`);
        const v = txt(o.texto).replace(/^≈ /, '');
        assert.ok(txt(o.siFuera).includes(v), `${id} ${s}: el siFuera de «${v}» no dice su valor: ${txt(o.siFuera)}`);
      }
      // La solución termina en la respuesta.
      assert.ok(txt(a.solucion.ecuacion).replace(/(\d) (?=\d{3}\b)/g, '$1').includes(txt(ok[0].texto).replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/^≈ /, '').replace(/ meses?$/, '')), `${id} ${s}: la solución no llega a ${txt(ok[0].texto)}: ${txt(a.solucion.ecuacion)}`);
    }
  });
  test(`${id}: «Así se resuelve» llega a la respuesta que da el texto (200 semillas)`, () => {
    for (let s = 0; s < 200; s++) {
      const c = idea(id).resuelve.generar(s), r = LEER[id][s % 3](txt(c.enunciado));
      const dice = nums(txt(c.respuesta))[0];
      assert.ok(Math.abs(dice - r2(r)) < 0.006, `${id} ${s}: ${txt(c.enunciado)} → la cuenta da ${r}, la respuesta dice ${txt(c.respuesta)}`);
    }
  });
}

test('la forma de las opciones no delata la correcta en «Ahora tú»', () => {
  for (const id of IDEAS) for (let tipo = 0; tipo < 3; tipo++) {
    const c = { mayor: 0, menor: 0, larga: 0, corta: 0 }; let n = 0;
    for (let s = tipo; s < 600; s += 3) {
      const ops = idea(id).ahoraTu.generar(s).opciones, ok = ops.find(o => o.correcta), vs = ops.map(o => o._v), ls = ops.map(o => txt(o.texto).length), l = txt(ok.texto).length;
      n++; if (ok._v === Math.max(...vs)) c.mayor++; if (ok._v === Math.min(...vs)) c.menor++;
      if (l === Math.max(...ls) && ls.filter(x => x === l).length === 1) c.larga++; if (l === Math.min(...ls) && ls.filter(x => x === l).length === 1) c.corta++;
    }
    for (const k of Object.keys(c)) assert.ok(c[k] / n <= 0.5, `${id} tipo ${tipo}: la correcta es la ${k} en ${(100 * c[k] / n).toFixed(0)} % de los casos`);
  }
});

test('ejemplos: cinco por nivel, y en el nivel 3 la letra correcta se reparte', () => {
  const letras = {};
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
    for (const e of i.ejemplos.filter(x => x.nivel === 3)) { assert.equal(e.alternativas.length, 5, e.titulo); const l = e.respuesta[0].negrita; letras[l] = (letras[l] || 0) + 1; }
  }
  assert.deepEqual(letras, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('ejemplos de nivel 3: cada alternativa incorrecta tiene su error recalculado y el resuelto la nombra', () => {
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3)) {
    const ok = e.respuesta[0].negrita, resuelto = e.solucion.map(l => txt(l.texto)).join(' ');
    assert.ok(e._errores, e.titulo);
    e.alternativas.forEach((a, k) => {
      const L = 'ABCDE'[k];
      if (L === ok) return;
      assert.ok(e._errores[L] !== undefined, `${e.titulo}: falta el error de ${L}`);
      const v = nums(a)[0], esp = e._errores[L], enMeses = /mes|año|día/.test(a) && !/^\d/.test(String(esp));
      if (!/ y /.test(a)) assert.ok(Math.abs(v - r2(esp)) < 0.006, `${e.titulo}: la alternativa ${L} dice ${a} y su error da ${esp}`);
      assert.ok(resuelto.includes(L), `${e.titulo}: el resuelto no nombra la ${L}`);
      assert.ok(!enMeses);
    });
  }
});

test('nada roto ni mal concordado en lo que ve el alumno', () => {
  const malo = /undefined|NaN|\[object|null|Infinity|_|\^|\b1 (meses|años|semestres|trimestres|bimestres|letras|soles)\b|\d\.\d/;
  const ver = (t, donde) => assert.ok(!malo.test(t), `${donde}: ${t}`);
  for (const i of def.ideas) {
    for (let s = 0; s < 200; s++) {
      const a = i.ahoraTu.generar(s), c = i.resuelve.generar(s);
      ver([txt(a.pregunta), ...a.datos.map(txt), ...a.opciones.map(o => txt(o.texto) + ' ' + txt(o.siFuera || '')), txt(a.solucion.texto), txt(a.solucion.ecuacion)].join(' | '), `${i.id} ahora tú ${s}`);
      ver([txt(c.enunciado), ...c.datos.map(txt), ...c.pasos.map(p => txt(p.texto) + ' ' + txt(p.ecuacion || '')), txt(c.respuesta)].join(' | '), `${i.id} resuelve ${s}`);
    }
    for (const v of Teoria.grilla(i.juega.controles)) ver(txt(i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v))), `${i.id} lectura`);
    for (const e of i.ejemplos) ver([e.titulo, txt(e.enunciado), ...e.datos.map(txt), ...e.solucion.map(l => txt(l.texto) + ' ' + txt(l.ecuacion || '')), txt(e.respuesta)].join(' | ').replace(/elevado a/g, ''), `${i.id} ejemplo ${e.titulo}`);
  }
});

test('nada en verde ni en carmín, y un solo color por magnitud en las ecuaciones', () => {
  const src = require('node:fs').readFileSync(path.join(__dirname, 'interes-y-descuento.js'), 'utf8');
  assert.ok(!/'c-d'|'c-h'/.test(src), 'verde o carmín en la unidad');
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
});

test('cada misión se cumple de una sola manera en la grilla del juego, y no al abrir', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), ok = Teoria.grilla(j.controles).filter(v => j.mision.logrado(Object.assign({}, base, v)));
    assert.equal(ok.length, 1, `${i.id}: ${ok.length} maneras`);
    assert.ok(!j.mision.logrado(base), `${i.id}: cumplida al abrir`);
  }
});

test('la misión dice un resultado que el juego muestra al cumplirla', () => {
  const META = { 'interes-simple': 'S/ 180', 'simple-compuesto': 'S/ 1210', tasas: 'S/ 1210', descuento: 'S/ 2280', 'descuento-racional': 'S/ 1000', 'vencimiento-comun': 'S/ 3000' };
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), v = Teoria.grilla(j.controles).find(x => j.mision.logrado(Object.assign({}, base, x))), d = j.dibujo(Object.assign({}, base, v));
    const visto = (P.dibujar(d.datos, d.estado) + txt(j.lectura(Object.assign({}, base, v)))).replace(/<[^>]+>/g, ' ').replace(/ /g, ' ');
    assert.ok(visto.includes(META[i.id]), `${i.id}: al cumplir la misión no se ve ${META[i.id]}`);
  }
});

test('la regla y su dibujo son del mismo caso: los números grandes de la ecuación están en el dibujo', () => {
  for (const i of def.ideas) {
    const fr = Teoria.figuraRegla(i), svg = P.dibujar(fr.datos, fr.estado).replace(/<[^>]+>/g, ' ').replace(/ /g, ' ');
    const ns = nums(txt(i.regla.ecuacion)).filter(x => x >= 120 && Number.isInteger(x));
    assert.ok(ns.length >= 1, i.id);
    for (const x of ns) assert.ok(nums(svg).includes(x), `${i.id}: ${x} está en la ecuación de la regla y no en su dibujo`);
  }
});

test('las Predice tienen la correcta que dice su cuenta', () => {
  const C = { 'interes-simple': 1200 * 8 / 100 * 6 / 12, 'simple-compuesto': 2880 / 1.2 / 1.2, tasas: 5000 * 1.2 ** 4, descuento: 3000 - 3000 * 0.01 * 2, 'descuento-racional': 1200 / (1 + 0.5 * 2), 'vencimiento-comun': (1000 * 2 + 1000 * 4 + 2000 * 8) / 4000 };
  const ERR = { 'interes-simple': [1200 * 0.08 * 6, 96, 1248], 'simple-compuesto': [2880 * 0.6, 2880 * 0.64, r2(2880 / 1.4)], tasas: [5000 * 1.4 ** 2, 5000 * 1.8, 5000 * 1.44], descuento: [3000 - 120, 3000 - 180, 60], 'descuento-racional': [0, 1200 / 1.25, r2(1200 / 1.25 ** 4)], 'vencimiento-comun': [r2(14 / 3), 14, 8] };
  for (const i of def.ideas) {
    const ops = i.predice.opciones, ok = ops.filter(o => o.correcta);
    assert.equal(ok.length, 1, i.id);
    assert.ok(Math.abs(nums(txt(ok[0].texto))[0] - C[i.id]) < 1e-6, `${i.id}: ${txt(ok[0].texto)} y la cuenta da ${C[i.id]}`);
    assert.deepEqual(ops.filter(o => !o.correcta).map(o => nums(txt(o.texto))[0]), ERR[i.id].map(r2), i.id);
  }
});

test('el glosario de cada idea no trae el valor de su Predice', () => {
  const G = require('../../../nucleo/glosario.js'), porIdea = G.porIdea(def);
  def.ideas.forEach((i, k) => {
    const v = txt(i.predice.opciones.find(o => o.correcta).texto).replace(/^A los /, '');
    assert.ok(porIdea[k].length >= 2 && porIdea[k].length <= 4, `${i.id}: ${porIdea[k].length} términos`);
    for (const e of porIdea[k]) assert.ok(![e.def, e.simple, ...(e.ejemplos || [])].join(' ').replace(/ /g, ' ').includes(v), `${i.id}: «${e.termino}» trae ${v}`);
  });
});

test('tasas creíbles: ningún depósito de la idea 1 paga más de 8 % anual (nota de la coordinadora, 10 dic)', () => {
  const j = idea('interes-simple').juega;
  assert.ok(j.controles.find(c => c.id === 'r').max <= 8);
  for (let s = 0; s < N; s += 3) {
    const t = txt(idea('interes-simple').ahoraTu.generar(s).pregunta);
    if (/cooperativa|caja de ahorro/.test(t) && / anual/.test(t)) assert.ok(tasa(t) <= 8, t);
  }
});

test('descuento comercial: la Predice cuenta solo el tiempo que falta, y la regla lo dice', () => {
  assert.match(idea('descuento').regla.texto, /tiempo que falta/);
  assert.match(txt(idea('descuento').regla.condicion), /falta/);
});

// Auditoría (10 dic): tasas creíbles en las ideas 2 y 3 también. Un depósito, un ahorro o una cuenta gana hasta 10 % al
// año (nominal); lo que pasa de eso es una deuda, un préstamo o un crédito, y el texto lo dice. Se miran «Ahora tú»,
// «Así se resuelve» y los ejemplos.
test('tasas creíbles en las ideas 2 y 3: los depósitos ganan hasta 10 % al año; las tasas altas son de deudas', () => {
  const revisar = (t, donde) => {
    const m = t.match(/(\d+(?:,\d+)?) % anual/);
    if (!m || num(m[1]) <= 10) return;
    assert.ok(/préstamo|prest|deuda|debe|crédito|cobra/.test(t) && !/deposit|ahorro|cuenta|plazo fijo/.test(t), `${donde}: «${t}»`);
  };
  for (const id of ['simple-compuesto', 'tasas']) {
    for (let s = 0; s < N; s++) {
      revisar(txt(idea(id).ahoraTu.generar(s).pregunta), `${id} ahora tú ${s}`);
      revisar(txt(idea(id).resuelve.generar(s).enunciado), `${id} resuelve ${s}`);
    }
    idea(id).ejemplos.forEach((e, k) => revisar(txt(e.enunciado), `${id} ejemplo ${k + 1}`));
  }
});

// Auditoría (10 dic): en cada tipo de «Ahora tú» la correcta es a veces la mayor o la menor de las opciones (antes había
// tipos donde nunca lo era y bastaba descartar los extremos).
test('«Ahora tú»: la correcta no queda siempre en medio', () => {
  for (const id of IDEAS) for (let tipo = 0; tipo < 3; tipo++) {
    let n = 0, ext = 0;
    for (let s = tipo; s < 600; s += 3) {
      const ops = idea(id).ahoraTu.generar(s).opciones, v = ops.find(o => o.correcta)._v, vs = ops.map(o => o._v);
      n++; if (v === Math.max(...vs) || v === Math.min(...vs)) ext++;
    }
    assert.ok(ext / n >= 0.15, `${id} tipo ${tipo}: la correcta es un extremo solo el ${(100 * ext / n).toFixed(0)} %`);
  }
});

// Cada distractor de «Ahora tú» sale de su error, rehecho aquí desde el texto de la pregunta (sin el código de la unidad).
const ERR = {
  'interes-simple': [
    t => { const C = soles(t)[0], r = tasa(t), m = tiempos(t)[0], P = periodo(t), I = C * r * m / (100 * P); return { meses: C * r * m / 100, uno: C * r / 100, monto: C + I, mes: C * r / 100 / P, anual: C * r * m / 1200 }; },
    t => { const M = soles(t)[0], r = tasa(t), a = tiempos(t)[0] / 12, x = r * a / 100, C = M / (1 + x); return { resta: M * (1 - x), unanio: M / (1 + r / 100), interes: M - C, monto: M, meses: M / (1 + r / 100 * a * 12) }; },
    t => { const [M1, M2] = soles(t), [t1, t2] = tiempos(t), k = (M2 - M1) / (t2 - t1); return { una: M1 - (M2 - M1), mes: k, dif: M2 - M1, medio: (M1 + M2) / 2, primero: M1, suma: M1 + t1 * k }; },
  ],
  'simple-compuesto': [
    t => { const C = soles(t)[0], r = tasa(t) / 100, n = tiempos(t)[0] / 12, f = 1 + r, M = C * f ** n; return { simple: C * (1 + n * r), demas: C * f ** (n + 1), interes: M - C, uno: C * f, veces: C * f * n, dos: C + M }; },
    t => { const M = soles(t)[0], r = tasa(t) / 100, n = tiempos(t)[0] / 12, f = 1 + r, C = M / f ** n; return { baja: M * (1 - r) ** n, quita: M * (1 - n * r), simple: M / (1 + n * r), uno: M / f, interes: M - C, demas: M / f ** (n + 1) }; },
    t => { const D = soles(t)[0], r = tasa(t) / 100, C = D / (r * r); return { una: D / r, dos: 2 * C, doble: D / (2 * r), mitad: C / 2, monto: C * (1 + r) ** 2 }; },
  ],
  tasas: [
    t => { const C = soles(t)[0], j = tasa(t), P = cada(t), meses = tiempos(t).pop(), n = meses / P, m = 12 / P, i = j / m, f = 1 + i / 100, M = C * f ** n;
      return { simple: C * (1 + j / 100 * meses / 12), uno: C * f, nominal: C * (1 + j / 100) ** n, interes: M - C, veces: C * f ** (n * m), dos: C + M, ultimo: C * f ** (n - 1) * i / 100 }; },
    t => { const j = tasa(t), m = 12 / cada(t), i = j / m, f = 1 + i / 100;
      return { doble: j + i * i / 100 * m, nominal: j, periodo: i, veces: j * m, demas: r2((f ** (m + 1) - 1) * 100), menos: r2((f ** (m - 1) - 1) * 100), cada: r2(((1 + j / 100) ** m - 1) * 100) }; },
    t => { const [C, M] = soles(t), m = 12 / cada(t), fa = M / C, tp = (fa ** (1 / m) - 1) * 100, tea = r2((fa - 1) * 100);
      return { tea, periodo: tp, mitad: tea / m, divide: tp / m, factor: fa * 100, doble: tea * m }; },
  ],
  descuento: [
    t => { const V = soles(t)[0], r = tasa(t), m = tiempos(t)[0], P = periodo(t), D = V * r * m / (100 * P);
      return { desc: D, uno: V * (1 - r / 100), suma: V + D, meses: V * (1 - r * m / 100), racional: V / (1 + r * m / (100 * P)), nominal: V }; },
    t => { const s = soles(t), V = Math.max(...s), D = Math.min(...s) < V / 2 ? Math.min(...s) : V - Math.min(...s), m = tiempos(t)[0], pq = MESES[t.match(/tasa (trimestral|anual|bimestral|semestral)/)[1]], rm = D / V * 100 / m;
      return { mes: rm, total: D / V * 100, actual: D / (V - D) * 100 / m * pq, anual: rm * 12, divide: D / V * 100 / pq }; },
    t => { const S = soles(t)[0], mm = t.match(/a(?: los)? (\d+) y (?:a los |a |en )?(\d+) meses|en (\d+) y en (\d+) meses/), t1 = +(mm[1] || mm[3]), t2 = +(mm[2] || mm[4]), r3 = tasa(t), rm = r3 / 3;
      return { mitad: S / 2, sinconv: S / (2 - r3 * (t1 + t2) / 100), una: S / (2 - 2 * rm * t2 / 100), primera: S / (2 - 2 * rm * t1 / 100), plazos: S / (2 - 2 * rm * (t1 + t2) / 100), 'mitad-d': S / 2 * (1 - rm * (t1 + t2) / 200) }; },
  ],
  'descuento-racional': [
    t => { const V = soles(t)[0], r = tasa(t), m = tiempos(t)[0], P = periodo(t), x = r * m / (100 * P);
      return { comercial: V * (1 - x), suma: V * (1 + x), desc: V - V / (1 + x), uno: V / (1 + r / 100), meses: V / (1 + r * m / 100), anual: V / (1 + r * m / 1200) }; },
    t => { const Dr = soles(t)[0], x = tasa(t) * tiempos(t)[0] / (100 * periodo(t)), A = Dr / x;
      return { igual: Dr, actual: A, inverso: Dr / (1 + x), nominal: A + Dr, tasa: Dr * x }; },
    t => { const [Dc, Dr] = soles(t), x = Dc / Dr - 1, V = Dc / x;
      return { actual: Dr / x, demas: V * (1 + x), suma: Dc + Dr, prod: Dc * Dr / (Dc + Dr), sumax: (Dc + Dr) / x }; },
  ],
  'vencimiento-comun': [0, 1].map(() => t => {
    const ls = [...t.replace(/(\d) (?=\d{3}\b)/g, '$1').matchAll(/S\/ (\d+) a (\d+) mes/g)].map(m => [+m[1], +m[2]]), ts = ls.map(l => l[1]), n = ts.length;
    const mayor = ls.reduce((a, l) => (l[0] > a[0] ? l : a)), S = ls.reduce((a, l) => a + l[0], 0);
    return { simple: ts.reduce((a, b) => a + b, 0) / n, mayor: mayor[1], suma: ts.reduce((a, b) => a + b, 0), extremos: (ts[0] + ts[n - 1]) / 2, primera: Math.min(...ts), cruzado: n === 2 ? (ls[1][0] * ts[0] + ls[0][0] * ts[1]) / S : NaN };
  }).concat([t => { const V = soles(t)[0], [t1, t2] = tiempos(t).sort((a, b) => a - b), rm = tasa(t), f1 = 1 - rm * t1 / 100, f2 = 1 - rm * t2 / 100;
    return { igual: V, directo: V / f2, suma: V * (1 + rm * (t2 - t1) / 100), actual: V * f1, inverso: V * f2 / f1, todo: V * (1 + rm * t2 / 100) }; }]),
};
test('«Ahora tú»: cada distractor es el valor de su error, rehecho aquí desde el texto', () => {
  for (const id of IDEAS) for (let s = 0; s < N; s++) {
    const a = idea(id).ahoraTu.generar(s), t = txt(a.pregunta), e = ERR[id][s % 3](t);
    for (const o of a.opciones.filter(x => !x.correcta)) {
      assert.ok(o.id in e, `${id} ${s}: el error «${o.id}» no está rehecho aquí`);
      assert.ok(Math.abs(o._v - e[o.id]) <= 1e-6 + 0.006 * Math.abs(e[o.id]) * (id === 'tasas' && s % 3 === 2 ? 1 : 0.001), `${id} ${s}: «${o.id}» vale ${o._v} y el error da ${e[o.id]} («${t}»)`);
    }
  }
});

// Auditoría (10 dic): en los ejemplos de nivel 3, ninguna alternativa incorrecta queda a menos del 2 % de la correcta
// (antes 4.13 tenía S/ 2997,30 junto a S/ 3000, y 3.13, S/ 1102,50 junto a S/ 1105,17).
test('ejemplos de nivel 3: ninguna alternativa incorrecta a menos del 2 % de la correcta', () => {
  const v = t => nums(t)[0];
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    if (!e.alternativas) return;
    const c = e.alternativas['ABCDE'.indexOf(e.respuesta[0].negrita)];
    if (/años y|meses y/.test(c)) return;   // «12 años y 6 meses»: el primer número no es el valor
    for (const a of e.alternativas) if (a !== c) assert.ok(Math.abs(v(a) - v(c)) >= 0.02 * v(c), `${i.id} ejemplo ${k + 1}: ${a} junto a ${c}`);
  });
});

// ---------- Mesa 3D «La deuda en cubitos»: los retos, en orden ----------
// Cada reto se puede lograr, y no queda logrado ni al abrir la mesa ni al tocar un caso con la tasa y los periodos que
// dejó otro reto (el caso se elige con un botón: la tasa y los periodos se arrastran). Como guardados se pasan todos los
// casos de la grilla: es lo peor que puede tener guardado un alumno.
test('mesa deuda-3d: ningún reto se cumple solo al abrir ni al elegir su caso', () => {
  const mesa = def.laboratorio.find(m => m.id === 'deuda-3d'), inv = mesa.invitaciones;
  const CASOS = ['prestamo', 'contraste', 'seguido', 'caja'], TASAS = [6, 12, 18, 24, 30], PERIODOS = [1, 2, 3];
  const todos = CASOS.flatMap(caso => TASAS.flatMap(r => PERIODOS.map(n => ({ caso, r, n, t: 0 }))));
  const ok = (x, v) => x.logrado(v, todos, mesa) === true;
  // Quién cumple cada reto, con la cuenta a mano:
  // 1) 10 × 3 × 3 = 90 · 2) 10 × 12 × 3 = 10 × 18 × 2 = 360 · 3) 1000 × 1,12² = 1254,40 (24 % en dos veces)
  // 4) 10 × 1,8 × 1,8 = 32,40, con tres barras · 5) 1000 × 1,3³ = 2197; con 24 %, 1000 × 1,24³ = 1906,62 no llega
  const cumplen = inv.map(x => todos.filter(v => ok(x, v)).map(v => `${v.caso} ${v.r} ${v.n}`));
  assert.deepEqual(cumplen, [['contraste 30 2'], ['caja 12 3', 'caja 18 2'], ['seguido 24 2'], ['prestamo 18 3'], ['prestamo 30 3']]);
  // Al abrir (12 %, 2 periodos) y al pasar por los cuatro casos sin mover nada más, ninguno está logrado.
  for (const caso of CASOS) inv.forEach((x, k) => assert.ok(!ok(x, { caso, r: 12, n: 2, t: 0 }), `el reto ${k + 1} se cumple al abrir «${caso}»`));
  // Con lo que deja cualquier otro reto, tocar un caso no cumple ninguno más.
  inv.forEach((a, j) => todos.filter(v => ok(a, v)).forEach(v => CASOS.forEach(caso => inv.forEach((b, k) => {
    if (k !== j) assert.ok(!ok(b, Object.assign({}, v, { caso })), `el reto ${k + 1} se cumple solo al tocar «${caso}» después del reto ${j + 1} (${v.r} %, ${v.n})`);
  }))));
});
