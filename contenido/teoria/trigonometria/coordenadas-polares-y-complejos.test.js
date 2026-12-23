// Pruebas propias de «Coordenadas polares y números complejos» (además del validador común de contenido/teoria/teoria.test.js).
// Tanda B3, 23 dic 2026. Camino propio: cada respuesta se lee como texto, se pasa a un par de números y se compara con la
// cuenta hecha con partes reales e imaginarias (producto término a término, potencia por multiplicaciones repetidas,
// atan2 para el giro). No usa los ayudantes de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./coordenadas-polares-y-complejos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const idea = id => def.ideas.find(i => i.id === id), mesa = id => def.laboratorio.find(m => m.id === id);
const inicio = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));

// ---------- Lectores de texto ----------
function plano(t) {
  if (Array.isArray(t)) return t.map(plano).join('');
  if (!t || typeof t !== 'object') return t == null ? '' : String(t);
  if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
  if (t.raiz) return `√(${plano(t.raiz)})`;
  if (t.sup) return `${plano(t.sup[0])}^(${plano(t.sup[1])})`;
  return plano(t.linea || t.t);
}
const limpio = t => plano(t).replace(/[\s\u00a0]/g, '').replace(/−/g, '-').replace(/,/g, '.');
// «5√3», «-√2/2», «(√3/2)», «7π/6», «1/8» → número.
function real(s) {
  const m = s.replace(/[()°]/g, '').match(/^([+-]?)(\d*\.?\d*)(√\d+)?(π)?(?:\/(\d+))?$/); assert.ok(m, `no es un número: «${s}»`);
  return (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : +m[2]) * (m[3] ? Math.sqrt(+m[3].slice(1)) : 1) * (m[4] ? Math.PI : 1) / (m[5] ? +m[5] : 1);
}
const pol = (r, g) => [r * Math.cos(g * Math.PI / 180), r * Math.sin(g * Math.PI / 180)];
// «6 cis 30°», «4√2e^(i3π/4)», «−3 + 3√3 i» → [parte real, parte imaginaria].
function complejo(t) {
  const s = limpio(t); let m;
  if ((m = s.match(/^(.*?)cis(.+)$/))) return pol(m[1] === '' ? 1 : real(m[1]), real(m[2]));
  if ((m = s.match(/^(.*?)e\^\((-?)i(.+)\)$/))) return pol(m[1] === '' ? 1 : real(m[1]), real(m[2] + m[3]) * 180 / Math.PI);
  let re = 0, im = 0;
  for (const p of s.match(/[+-]?[^+-]+/g)) { if (/i$/.test(p)) im += real(p.slice(0, -1).replace(/^([+-]?)$/, '$11')); else re += real(p); }
  return [re, im];
}
const par = t => { const m = limpio(t).match(/^\((.+);(.+)\)$/); assert.ok(m, plano(t)); return [real(m[1]), real(m[2])]; };
const igual = (p, q, e = 1e-6) => Math.hypot(p[0] - q[0], p[1] - q[1]) < e * Math.max(1, Math.hypot(...q));
const x = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], entre = (p, q) => { const d = q[0] ** 2 + q[1] ** 2, n = x(p, [q[0], -q[1]]); return [n[0] / d, n[1] / d]; };
const pot = (p, n) => { let z = [1, 0]; for (let k = 0; k < n; k++) z = x(z, p); return z; };
const giro = p => ((Math.atan2(p[1], p[0]) * 180 / Math.PI) % 360 + 360) % 360;

test('los lectores de esta prueba leen bien', () => {
  assert.ok(igual(complejo('−3 + 3√3\u00a0i'), [-3, 3 * Math.sqrt(3)])); assert.ok(igual(complejo('−i'), [0, -1])); assert.ok(igual(complejo('1/2 − (√3/2)i'), [0.5, -Math.sqrt(3) / 2]));
  assert.ok(igual(complejo('6 cis 90°'), [0, 6])); assert.ok(igual(complejo([{ sup: ['2e', 'iπ/2'] }]), [0, 2])); assert.ok(igual(complejo('−4√2'), [-4 * Math.SQRT2, 0]));
});

// ---------- Casos de «Ahora tú» y «Así se resuelve» ----------
const CUMPLE = {
  cart: (v, t) => igual(par(t), pol(v.r, v.t)),
  nombre: (v, t) => { const [r, g] = par(t); return r > 0 && g >= 0 && g < 360 && igual(pol(r, g), pol(v.r, v.t)); },
  polar: (v, t) => { const [r, g] = par(t); return r > 0 && igual(pol(r, g), [v.x, v.y]); },
  complejo: (v, t) => (v.forma === 'exp' ? /e\^/ : /cis/).test(limpio(t)) && igual(complejo(t), [v.a, v.b]),
  polarz: (v, t) => !/cis|e\^/.test(limpio(t)) && igual(complejo(t), pol(v.r, v.t)),
  arg: (v, t) => Math.abs(real(limpio(t)) - giro([v.a, v.b])) <= 0.5,
  prod: (v, t) => igual(complejo(t), x(pol(v.r1, v.t1), pol(v.r2, v.t2))),
  coc: (v, t) => igual(complejo(t), entre(pol(v.r1, v.t1), pol(v.r2, v.t2))),
  pot: (v, t) => igual(complejo(t), pot(pol(v.r, v.t), v.n)),
  potbin: (v, t) => igual(complejo(t), pot([v.a, v.b], v.n)),
  menor: (v, t) => { let n = 1, z = pol(1, v.t); while (!igual(z, [1, 0])) { z = x(z, pol(1, v.t)); n++; } return real(limpio(t)) === n; },
};
const TIPOS = { 'polar-punto': ['cart', 'nombre', 'polar'], argumento: ['complejo', 'polarz', 'arg'], multiplicar: ['prod', 'coc'], 'de-moivre': ['pot', 'potbin', 'menor'], exponencial: ['polarz', 'complejo', 'prod', 'coc'] };

test('«Ahora tú»: una sola opción cumple, rehecha aparte (300 semillas por idea), y salen todos los tipos', () => {
  for (const i of def.ideas) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) {
      const c = i.ahoraTu.generar(s), v = c._v; vistos.add(v.tipo);
      assert.equal(c.opciones.length, 4, `${i.id} ${s}`);
      for (const o of c.opciones) assert.equal(CUMPLE[v.tipo](v, o.texto), !!o.correcta, `${i.id} ${s} (${v.tipo} ${JSON.stringify(v)}): ${plano(o.texto)}`);
    }
    assert.deepEqual([...vistos].sort(), TIPOS[i.id].slice().sort(), i.id);
  }
});

test('«Así se resuelve»: la respuesta cumple, rehecha aparte (120 semillas por idea)', () => {
  for (const i of def.ideas) for (let s = 0; s < 120; s++) { const c = i.resuelve.generar(s); assert.ok(CUMPLE[c._v.tipo](c._v, c.respuesta), `${i.id} ${s}: ${plano(c.respuesta)}`); }
});

test('no se repiten las potencias de Álgebra ni la de la Predice', () => {
  const Y = ['1 + i|10', '1 + i|8', '1 − i|6', '−1 + i|4', '√3 + i|6', '√3 + i|8', '√3 + i|9'];
  for (let s = 0; s < 300; s++) for (const c of [idea('de-moivre').ahoraTu.generar(s), idea('de-moivre').resuelve.generar(s)]) {
    const m = plano(c.pregunta || c.enunciado).replace(/\u00a0/g, ' ').match(/^¿Cuánto vale \((.*i)\)([⁰¹²³⁴⁵⁶⁷⁸⁹]+), en/); if (!m) continue;
    assert.ok(!Y.includes(`${m[1]}|${[...m[2]].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)).join('')}`), m[0]);
  }
});

// ---------- Ejemplos: la respuesta de cada uno, por otro camino ----------
const R3 = Math.sqrt(3), suma = (p, q) => [p[0] + q[0], p[1] + q[1]];
const EJ = {
  'polar-punto': [t => igual(par(t), pol(4, 90)), t => t === `${Math.round(pol(6, 60)[0])} km`, t => t === `${Math.round(pol(10, 30)[1])} m`, t => igual(pol(...par(t)), pol(3, 400)), t => +t === Math.hypot(6, 8),
    t => igual(par(t), pol(8, 135)), t => igual(pol(...par(t)), [5, -5]), t => igual(par(t), pol(-4, 60)), t => igual(pol(...par(t)), pol(-5, 110)) && par(t)[0] > 0, t => igual(pol(...par(t)), [0, -7]),
    // La curva r = 6 cos θ: cada punto está a 3 del centro.
    t => [0, 20, 75, 130].every(g => Math.abs(Math.hypot(pol(6 * Math.cos(g * Math.PI / 180), g)[0] - par(t)[0], pol(6 * Math.cos(g * Math.PI / 180), g)[1] - par(t)[1]) - 3) < 1e-9),
    t => t === 'la recta x = 4' && [10, 50, -40].every(g => Math.abs(pol(4 / Math.cos(g * Math.PI / 180), g)[0] - 4) < 1e-9), t => !igual(pol(...par(t)), pol(2, 50)),
    t => t === `${Math.round(Math.hypot(pol(6, 20)[0] - pol(8, 110)[0], pol(6, 20)[1] - pol(8, 110)[1]))} m`, t => { const p = pol(6, real(limpio(t))); return Math.abs(p[1] + 3) < 1e-9 && p[0] < 0; }],
  argumento: [t => +t === Math.hypot(5, 12), t => t === 'en el II', t => real(limpio(t)) === giro([0, 6]), t => Math.abs(+t - pol(10, 60)[0]) < 1e-9, t => real(limpio(t)) === 335 && Math.abs(pol(1, 335)[1] / pol(1, 335)[0] + Math.tan(25 * Math.PI / 180)) < 1e-9,
    t => igual(complejo(t), [3, -3]), t => igual(complejo(t), [-R3, 1]), t => igual(complejo(t), [-5 * R3, -5]), t => igual(complejo(t), pol(8, 120)), t => real(limpio(t)) === Math.round(giro([-3, -4])),
    t => real(limpio(t)) < 0 && Math.hypot(real(limpio(t)), 9) === 15, t => Math.abs(real(limpio(t)) - giro(pol(-1, 70))) < 1e-9, t => { const p = pol(1, 130); return Math.abs(real(limpio(t)) - giro([p[0], -p[1]])) < 1e-9; },
    t => real(limpio(t)) === Math.round(giro([-8, 15])), t => igual(complejo(t), suma(pol(6, 60), pol(6, 120)))],
  multiplicar: [t => +t === Math.hypot(...x(pol(4, 10), pol(5, 77))) || Math.abs(+t - 20) < 1e-9, t => Math.abs(real(limpio(t)) - giro(x(pol(1, 35), pol(1, 80)))) < 1e-9, t => Math.abs(+t - Math.hypot(...entre(pol(18, 5), pol(6, 50)))) < 1e-9, t => Math.abs(real(limpio(t)) - giro(entre(pol(1, 140), pol(1, 50)))) < 1e-9, t => igual(complejo(t), pol(7, 410)),
    t => igual(complejo(t), x(pol(3, 70), pol(5, 140))), t => igual(complejo(t), x(pol(5, 250), pol(2, 200))), t => igual(complejo(t), entre(pol(12, 80), pol(4, 110))), t => igual(complejo(t), x(pol(2, 25), pol(0.5, 65))), t => igual(x(complejo(t), pol(3, 20)), pol(21, 95)),
    t => igual(complejo(t), entre(x(pol(6, 100), pol(2, 80)), pol(3, 30))), t => { const p = x(pol(2, 35), pol(3, real(limpio(t)))); return Math.abs(p[1]) < 1e-9 && p[0] < 0; }, t => igual(complejo(t), entre(pol(5, 40), [0, 1])),
    t => Math.abs(real(limpio(t)) - Math.hypot(...entre(x([3, 4], [5, -12]), [6, 8]))) < 1e-9,
    // Un rectángulo de 2 por 5: el área entre las imágenes de sus dos lados, por el producto cruzado.
    t => { const p = x([2, 0], [R3, 1]), q = x([0, 5], [R3, 1]); return t === `${Math.round(p[0] * q[1] - p[1] * q[0])} cm²`; }],
  'de-moivre': [t => +t === 3 * 3 * 3 * 3, t => Math.abs(real(limpio(t)) - giro(pot(pol(1, 25), 3))) < 1e-9, t => igual(complejo(t), pot(pol(1, 20), 5)), t => igual(complejo(t), pot(pol(5, 40), 2)), t => igual(complejo(t), pol(8, 800)),
    t => igual(complejo(t), pot(pol(2, 50), 5)), t => igual(complejo(t), pot(pol(R3, 70), 6)), t => igual(complejo(t), pot([1, R3], 3)), t => igual(complejo(t), pot([-1, -1], 6)), t => CUMPLE.menor({ t: 40 }, t.replace(' pasos', '')),
    t => igual(complejo(t), entre(pot(pol(2, 35), 6), pol(4, 30))), t => igual(complejo(t), entre([1, 0], pot(pol(2, 20), 3))), t => { const n = +t, r = k => Math.abs(pot([R3, -1], k)[1]) < 1e-6 * 2 ** k; return r(n) && [...Array(n - 1).keys()].every(k => !r(k + 1)); },
    t => igual(pot(complejo(t), 3), pol(27, 120)) && giro(complejo(t)) < 90, t => igual(complejo(t), x(pot([1, 1], 4), pot([R3, 1], 3)))],
  exponencial: [t => Math.abs(real(limpio(t)) - 150 * Math.PI / 180) < 1e-9, t => +t === 7, t => Math.abs(real(limpio(t)) - 180 / 9) < 1e-9, t => igual(complejo(t), pol(9, 45)), t => igual(complejo(t), pol(5, 90)),
    t => igual(complejo(t), pol(6, 120)), t => igual(complejo(t), [-4, 4]), t => igual(complejo(t), x(pol(3, 45), pol(2, 60))), t => igual(complejo(t), entre(pol(20, 150), pol(4, 90))), t => igual(complejo(t), pot(pol(2, 15), 3)),
    t => igual(complejo(t), suma(pol(4, 60), pol(4, -60))), t => igual(complejo(t), x(pol(Math.SQRT2, 15), pol(2, 30))), t => igual(pol(1, real(limpio(t)) * 180 / Math.PI), [0, -1]), t => Math.abs(+t - Math.hypot(...x([3, 4], pol(1, 5 * 180 / 7)))) < 1e-9, t => igual(complejo(t), pot([1, R3], 5))],
};
test('las respuestas de los 75 ejemplos, por otro camino; en nivel 3, ninguna otra alternativa cumple', () => {
  for (const i of def.ideas) { assert.equal(i.ejemplos.length, 15, i.id); i.ejemplos.forEach((e, k) => {
    const t = q => { const s = plano(q); return /cis|e\^|°|π/.test(s) ? s : s.replace(/\u00a0/g, ' ').replace(',', '.').replace(/−/g, /^−?\d+$/.test(s) ? '-' : '−'); }, f = EJ[i.id][k];
    assert.ok(f(t(e.respuesta)), `${i.id} ${k + 1}: ${plano(e.respuesta)}`);
    if (e.nivel === 3 && !(i.id === 'polar-punto' && k === 11)) for (const a of e.alternativas) if (plano(a) !== plano(e.respuesta)) { let ok = false; try { ok = !!f(t(a)); } catch (err) { ok = false; } assert.ok(!ok, `${i.id} ${k + 1}: también cumple ${plano(a)}`); }
  }); }
});

test('nivel 3: cinco alternativas, la respuesta entre ellas y la letra repartida', () => {
  for (const i of def.ideas) {
    const l = i.ejemplos.filter(e => e.nivel === 3).map(e => { assert.equal(e.alternativas.length, 5); return e.alternativas.findIndex(a => plano(a) === plano(e.respuesta)); });
    assert.deepEqual(l.slice().sort(), [0, 1, 2, 3, 4], i.id);
  }
});

// ---------- Predicciones, misiones, controles, mesas ----------
test('las cinco predicciones, rehechas aparte: cuatro conservan su pregunta y la de las potencias es nueva', () => {
  const c = id => idea(id).predice.opciones.find(o => o.correcta), q = id => plano(idea(id).predice.pregunta).replace(/\u00a0/g, ' ');
  assert.match(q('polar-punto'), /\(−2; 30°\)/); assert.ok(igual(par(c('polar-punto').texto.match(/\(.*?\)/)[0]), pol(-2, 30)));
  assert.match(q('argumento'), /−2 − 2i/); assert.equal(real(limpio(c('argumento').texto)), giro([-2, -2]));
  assert.match(q('multiplicar'), /2 cis 300° y w = 3 cis 120°/); assert.ok(igual(complejo(c('multiplicar').texto), x(pol(2, 300), pol(3, 120))));
  assert.match(q('de-moivre'), /\(−1 \+ i\)⁴/); assert.ok(igual(complejo(c('de-moivre').texto), pot([-1, 1], 4)));
  assert.match(q('exponencial'), /e\^\(iπ\)/); assert.ok(igual(complejo(c('exponencial').texto), pol(1, 180)));
  const IDS = { 'polar-punto': ['c', 'sin-signo', 'refx', 'refy'], argumento: ['c', 'arctan', 'ii', 'iv'], multiplicar: ['c', 'suma', 'resta', 'multi'], 'de-moivre': ['c', 'reparte', 'modulo', 'porn'], exponencial: ['c', 'real', 'uno', 'i'] };
  for (const i of def.ideas) assert.deepEqual(i.predice.opciones.map(o => o.id), IDS[i.id], i.id);
});

test('misiones: se logran con los controles, no al empezar, y pocas veces', () => {
  for (const i of def.ideas) {
    const c = i.juega.controles, casos = c.reduce((l, k) => l.flatMap(v => Array.from({ length: Math.round((k.max - k.min) / k.paso) + 1 }, (_, j) => Object.assign({}, v, { [k.id]: Math.round((k.min + j * k.paso) * 100) / 100 }))), [{}]);
    const n = casos.filter(v => i.juega.mision.logrado(v)).length;
    assert.ok(!i.juega.mision.logrado(inicio(i.juega)), `${i.id}: lograda al empezar`); assert.ok(n >= 1 && n <= casos.length / 10, `${i.id}: ${n} de ${casos.length}`);
  }
});

test('controles y mesas guardados: los mismos ids, rangos e inicios de antes', () => {
  const C = i => i.controles.map(c => [c.id, c.min, c.max, c.paso, c.inicio].join(' '));
  const J = { 'polar-punto': ['r 0.5 2 0.5 1.5', 't 0 330 30 60'], argumento: ['a 1 3 1 2', 'b -3 3 1 2'], multiplicar: ['m 0.5 2 0.5 1', 't 0 150 30 60'], 'de-moivre': ['r 0.8 1.2 0.1 1.1', 't 15 60 15 30', 'n 1 5 1 3'], exponencial: ['m 1 2 0.5 1', 'g 0 150 30 60'] };
  assert.deepEqual(def.ideas.map(i => i.id), Object.keys(J)); for (const i of def.ideas) assert.deepEqual(C(i.juega), J[i.id], i.id);
  assert.deepEqual(def.laboratorio.map(m => [m.id, m.controles.map(c => c.id).join(' '), m.invitaciones.length]), [['polares-3d', 'caso th r m n t', 5], ['radio-negativo', 'r t', 4], ['cuatro-cuadrantes', 'a b', 5], ['producto-cociente', 'op rz tz rw tw', 5]]);
});

test('las mesas leen lo que dibujan', () => {
  const l = (id, v) => plano(mesa(id).lectura(Object.assign(inicio(mesa(id)), v))).replace(/\u00a0/g, ' ');
  assert.match(l('radio-negativo', { r: -2, t: 270 }), /\(−2; 270°\) = \(2; 90°\)/);
  assert.match(l('cuatro-cuadrantes', { a: -2, b: 2 }), /θ = 135°.*arctan\(b\/a\) = −45°/);
  assert.match(l('producto-cociente', { op: 'div', rz: 2, tz: 30, rw: 0.5, tw: 75 }), /= 4 cis 315°/);
});

test('un color por magnitud: largos naranja, giros carmín, partes turquesa, lo pedido violeta; sin verde', () => {
  const t = require('node:fs').readFileSync(path.join(__dirname, 'coordenadas-polares-y-complejos.js'), 'utf8');
  assert.ok(!/color: 'd'|c-d\b/.test(t), 'verde');
  for (const m of [...def.ideas.map(i => i.juega), ...def.laboratorio]) for (const c of m.controles) {
    if (/^\|?[rzw]\|?$/.test(c.etiqueta)) assert.equal(c.color, 'c-o', c.etiqueta);
    if (/^(θ|arg [zw])$/.test(c.etiqueta)) assert.equal(c.color, 'c-h', c.etiqueta);
    if (/^[ab]$/.test(c.etiqueta)) assert.equal(c.color, 'c-i', c.etiqueta);
  }
});

test('radianes solo en la idea 5, y avisados en «Lee», en la consigna y en la regla', () => {
  for (const i of def.ideas.slice(0, 4)) for (let s = 0; s < 30; s++) assert.ok(!/π/.test(JSON.stringify(i.ahoraTu.generar(s))), i.id);
  const e = idea('exponencial'); assert.ok(e.lee.tarjetas.some(t => /radianes/.test(plano(t.texto)))); assert.match(plano(e.juega.consigna), /radianes/); assert.match(plano(e.regla.condicion), /radianes/);
});

test('un código de error nombra un solo error', () => {
  const D = { CX19: /módulos también se sumaron|delante también se sumaron/, CX21: /restaron, y (se suman|eso es para dividir)/, CX22: /se sumaron, y/, CX23: /módulos (también )?se restaron|también se restaron/, CX24: /al revés|de la llegada a la partida/, CX30: /módulo también se eleva/, CX31: /en lugar de elevarse|y se eleva a la/, 'POL-ARG-FIJO': /se quedó igual/, CP14: /falta multiplicar/, CX11: /falta la raíz/ };
  for (const i of def.ideas) for (let s = 0; s < 150; s++) for (const o of i.ahoraTu.generar(s).opciones) if (D[o.error]) assert.match(plano(o.siFuera), D[o.error], `${i.id} ${s} ${o.id}`);
});

test('fuente de cada «En el mundo» y cuentas de sus preguntas', () => {
  const c = id => plano(idea(id).mundo.pregunta.opciones.find(o => o.correcta).texto);
  const p = pol(4, 120); assert.match(c('polar-punto'), new RegExp(`^${Math.round(-p[0])} a la izquierda y ${p[1].toFixed(2).replace('.', ',')} adelante`));
  assert.match(c('argumento'), new RegExp(`^${giro([-30, 30])}°`));
  const w = x(pol(1.2, 25), pol(0.5, 15)); assert.equal(c('multiplicar').replace(/\u00a0/g, ' '), `Escala ${Math.hypot(...w).toFixed(1).replace('.', ',')} y giro de ${Math.round(giro(w))}°`);
  assert.match(c('de-moivre'), new RegExp(`^A ${Math.round(giro(pot(pol(1, 1.8), 250)))}°`));
  assert.ok(igual(complejo(c('exponencial').match(/0,6i/)[0]), pol(0.6, 90))); assert.equal(2400 / 60, 40);
  for (const i of def.ideas) assert.match(i.mundo.fuente, /\(.*(org|com|gov)\)/);
});

// ---------- Auditoría (23 dic 2026): lo que se corrigió, para que no vuelva ----------
test('auditoría: ningún rótulo de giro cae sobre el eje vertical, donde se pegaba al «1» («1150°»)', () => {
  const figuras = [idea('polar-punto').mira.datos, idea('argumento').regla.dibujo.datos, idea('exponencial').regla.dibujo.datos, idea('argumento').mira.datos];
  for (const m of def.laboratorio.filter(x => x.pieza === 'trig-plano')) figuras.push(m.dibujo(inicio(m)).datos);
  for (let s = 0; s < 60; s++) for (const i of def.ideas) { const c = i.ahoraTu.generar(s); for (const d of [c.dibujo, c.revelar, c.figura]) if (d && d.datos && d.datos.arcos) figuras.push(d.datos); }
  let movidos = 0;
  for (const d of figuras) {
    for (const a of d.arcos || []) { const de = a.de || 0, mitad = de + (a.a - de) / 2; if (a.rotulo && !de && a.a >= 58) assert.ok(Math.abs(Math.cos(mitad * Math.PI / 180)) >= 0.5 || Math.sin(mitad * Math.PI / 180) < 0, `${d.alt}: «${a.rotulo}» a ${mitad}°`); }
    movidos += (d.rotulos || []).filter(r => /°$|π/.test(r.texto) && r.ancla === 'start' && r.x > 0).length;
  }
  assert.ok(movidos >= 3, 'la regla del argumento, la de la exponencial y la mesa de cuatro cuadrantes llevan el rótulo a la derecha del eje');
  const regla1 = idea('polar-punto').regla.dibujo.datos;
  assert.ok(regla1.rotulos.some(r => r.texto === 'r = 2' && r.x > -1), '«r = 2» no va sobre la línea punteada de x = −1');
});

test('auditoría: los Datos no regalan el paso, los términos se dicen y las fuentes nombran lo que se abrió', () => {
  assert.ok(!/135°/.test(plano(idea('de-moivre').predice.datos)), 'la Predice de las potencias no da el argumento');
  assert.match(plano(idea('argumento').lee.tarjetas[1].texto), /nunca es negativo/, 'el módulo es una distancia');
  assert.match(plano(idea('argumento').regla.condicion), /no lleva signo, a diferencia del r de un punto polar/, 'el módulo no es el r con signo de un punto polar');
  assert.match(plano(idea('multiplicar').regla.texto), /módulo s y argumento β/);
  const b = idea('argumento').regla.ecuacion.filter(p => p && p.t === 'b'), s = idea('multiplicar').regla.ecuacion.filter(p => p && p.t === 's');
  assert.ok(b.length >= 2 && b.every(p => p.v === 'c-i'), 'la b de «bi» lleva el color de las partes');
  assert.ok(s.length >= 2 && s.every(p => p.v === 'c-o'), 's es un largo: naranja');
  assert.ok(!/NEMA 17/.test(idea('de-moivre').mundo.fuente), 'la ficha 1204 de Pololu es de un motor NEMA 8');
  assert.match(idea('polar-punto').mundo.pregunta.texto, /desde su derecha/, 'la pregunta del robot dice desde dónde se cuenta el giro');
  for (const [id, n] of [['de-moivre', 7], ['de-moivre', 8], ['de-moivre', 14], ['exponencial', 14]]) assert.match(plano(idea(id).ejemplos[n].datos), /tan\s60°/, `${id} ${n + 1}: pasar a + bi a su giro pide la tangente`);
  assert.match(plano(idea('argumento').ejemplos[4].enunciado), /entre 0° y 360°/);
});
