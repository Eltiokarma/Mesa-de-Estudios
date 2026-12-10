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
  const ERR = { 'interes-simple': [1200 * 0.08 * 6, 96, 1248], 'simple-compuesto': [2880 * 0.6, 2880 * 0.64, r2(2880 / 1.4)], tasas: [5000 * 1.4 ** 2, 5000 * 1.8, 5000 * 1.44], descuento: [3000 - 120, 3000 - 180, 60], 'descuento-racional': [0, 1200 / 1.5, r2(1200 / 2.25)], 'vencimiento-comun': [r2(14 / 3), 14, 8] };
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
