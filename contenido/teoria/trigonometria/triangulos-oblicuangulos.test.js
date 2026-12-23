// Prueba propia de «Triángulos oblicuángulos» (Etapa 18, 22 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión que integra);
//   - cada ejemplo se rehace aquí con cuentas propias (Math.sin, Math.cos y la convención del examen para 16°, 37°, 53° y
//     74°), sin el código de la unidad: la respuesta escrita vale lo que dan esas cuentas y, en nivel 3, una sola alternativa
//     es correcta y es la de la letra;
//   - «Ahora tú» en 400 semillas por idea: lo que se puede leer del texto (ley de cosenos, cuántos triángulos, alturas,
//     proyecciones, tangentes, rumbos) se recalcula, y una sola opción vale eso; el caso ambiguo se cuenta por fuerza bruta;
//   - Predice: la correcta sale de las cuentas propias; colores de la rama (sin verde); el laboratorio conserva sus cuatro
//     mesas, con la 3D primero; y ningún ítem de la prueba del curso (tri-09, tri-10) aparece con sus números.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./triangulos-oblicuangulos.js');
const Teoria = require('../../../nucleo/teoria.js');
for (const r of def.requiere) require('../../..' + r);

const plano = x => Teoria.plano(x).replace(/\u00a0/g, ' ');
const RAD = Math.PI / 180;
// Seno y coseno como los da el examen: 16°, 37°, 53° y 74° con la convención; el resto, exactos.
const CONV = { 16: 7 / 25, 37: 3 / 5, 53: 4 / 5, 74: 24 / 25 };
const S = g => { const r = g > 90 ? 180 - g : g; return CONV[r] !== undefined ? CONV[r] : Math.sin(r * RAD); };
const C = g => { if (g === 90) return 0; const r = g > 90 ? 180 - g : g, s = g > 90 ? -1 : 1; return s * (CONV[90 - r] !== undefined ? CONV[90 - r] : Math.cos(r * RAD)); };
const cerca = (x, y, e = 1e-6) => Math.abs(x - y) < e * Math.max(1, Math.abs(y));
// Lee un número escrito como lo escribe la unidad: «5√3 − 5», «2√3/5», «12,8», «−1/2», «10 + 5√3 cm».
function num(t) {
  let s = String(t).replace(/≈.*$/, '').replace(/\b(cm|km|m)\b/g, '').replace(/°/g, '').replace(/−/g, '-').replace(/,/g, '.').trim();
  s = s.replace(/(\d)\s*√\s*(\d+)/g, '$1*Math.sqrt($2)').replace(/√\s*(\d+)/g, 'Math.sqrt($1)');
  if (!/^[\d\s.+\-*/()Mathsqrt]+$/.test(s) || !s) return NaN;
  try { return Function(`return (${s})`)(); } catch (e) { return NaN; }
}
// Los números que aparecen en un texto (para buscar la respuesta en lo que se escribe).
const numeros = t => plano(t).split(/=|≈| o | y |:|, (?=\D)|⇒/).map(x => num(x.replace(/^[^\d√−-]*/, '').replace(/[^\d√/+−\-, .]*$/, '').trim())).filter(Number.isFinite);
// Cuántos triángulos dan A (grados), b y a, por fuerza bruta: se recorre el lado c y se cuentan los cortes del compás
// (con la convención del examen para 37° y 53°, como en los enunciados).
function cuantos(A, b, a) {
  const Cx = b * C(A), Cy = b * S(A), f = c => Math.hypot(c - Cx, Cy) - a;
  const sols = [];
  let prev = f(1e-9);
  for (let i = 1; i <= 200000; i++) {
    const c = i * (4 * (a + b)) / 200000, v = f(c);
    if (Math.abs(v) < 1e-12 || prev * v < 0) sols.push(c);
    else if (Math.abs(v) < 1e-3 && Math.abs(Cy - a) < 1e-9) sols.push(c);
    prev = v;
  }
  const unicos = sols.filter((c, i) => i === 0 || Math.abs(c - sols[i - 1]) > 1e-3);
  return Math.abs(Cy - a) < 1e-9 ? 1 : unicos.length;
}
const ley = { senos: (a, A, B) => a * S(B) / S(A), cosenos: (b, c, A) => Math.sqrt(b * b + c * c - 2 * b * c * C(A)) };
// El ángulo estándar de un rumbo y el ángulo entre dos rumbos.
const std = (ns, t, eo) => (ns === 'N' ? (eo === 'E' ? 90 - t : 90 + t) : (eo === 'E' ? -90 + t : -90 - t));
const entre = (r1, r2) => { const d = Math.abs(std(...r1) - std(...r2)) % 360; return Math.min(d, 360 - d); };
const leeRumbo = t => { const m = t.match(/([NS]) (\d+)° ([EO])/); return m && [m[1], +m[2], m[3]]; };

// ---------- Los 90 ejemplos, rehechos ----------
// Cada entrada: el valor que debe dar la respuesta (número, o texto que la respuesta contiene).
const T30 = Math.sqrt(3) / 3;
const ESPERADO = {
  'ley-de-senos#1': ley.senos(6, 45, 60), 'ley-de-senos#2': ley.senos(10, 30, 53), 'ley-de-senos#3': 'lado b',
  'ley-de-senos#4': Math.asin(6 * S(135) / (6 * Math.SQRT2)) / RAD, 'ley-de-senos#5': S(30) / S(45),
  'ley-de-senos#6': ley.senos(20, 180 - 37 - 16, 37), 'ley-de-senos#7': ley.senos(50, 180 - 53 - 74, 74),
  'ley-de-senos#8': 5 + 5 + ley.senos(5, 30, 120), 'ley-de-senos#9': 40 * Math.tan(30 * RAD) * Math.tan(60 * RAD) / (Math.tan(60 * RAD) - Math.tan(30 * RAD)),
  'ley-de-senos#10': ley.senos(6 * Math.sqrt(3), 120, 180 - 120 - Math.asin(6 * S(120) / (6 * Math.sqrt(3))) / RAD),
  'ley-de-senos#11': 6 / (2 * 4), // sen 2B / sen B = 6/4 ⇒ 2 cos B = 3/2
  'ley-de-senos#12': ley.senos(8, 30, 135), 'ley-de-senos#13': [5, ley.senos(5, 30, 60), ley.senos(5, 30, 90)].reduce((x, y) => x + y),
  'ley-de-senos#14': 36 * 4 / 9, 'ley-de-senos#15': 24 / 16,
  'caso-ambiguo#1': 'Ninguno', 'caso-ambiguo#2': 'rectángulo', 'caso-ambiguo#3': 'Dos', 'caso-ambiguo#4': 'Uno',
  'caso-ambiguo#5': 74, 'caso-ambiguo#6': 180 - 30 - 135, 'caso-ambiguo#7': 180 - 45 - 60, 'caso-ambiguo#8': 180 - 37 - 127,
  'caso-ambiguo#9': 'Ninguno', 'caso-ambiguo#10': 8, 'caso-ambiguo#11': '6 < a < 12', 'caso-ambiguo#12': 180 - 16 - 143,
  'caso-ambiguo#13': 53, 'caso-ambiguo#14': 5, 'caso-ambiguo#15': 2 * 8 * C(37),
  'ley-de-cosenos#1': ley.cosenos(5, 8, 60), 'ley-de-cosenos#2': ley.cosenos(6, 8, 90), 'ley-de-cosenos#3': ley.cosenos(5, 8, 37),
  'ley-de-cosenos#4': ley.cosenos(2 * Math.SQRT2, 3, 135), 'ley-de-cosenos#5': Math.acos((25 + 64 - 49) / 80) / RAD,
  'ley-de-cosenos#6': Math.acos((49 + 64 - 169) / 112) / RAD, 'ley-de-cosenos#7': ley.cosenos(6, 10, 120),
  'ley-de-cosenos#8': Math.acos((9 + 25 - 49) / 30) / RAD, 'ley-de-cosenos#9': 'Obtuso', 'ley-de-cosenos#10': ley.cosenos(5, 8, 120),
  'ley-de-cosenos#11': Math.acos(-1 / 2) / RAD, 'ley-de-cosenos#12': ley.cosenos(7, 8, 120), 'ley-de-cosenos#13': Math.acos(1 / 2) / RAD,
  'ley-de-cosenos#14': Math.floor(Math.sqrt(34 - 1e-9)), 'ley-de-cosenos#15': ley.cosenos(5, 3, 60),
  'que-ley#1': 'senos', 'que-ley#2': 'cosenos', 'que-ley#3': 'cosenos', 'que-ley#4': 'C = 65°',
  'que-ley#5': 10 / (1 / Math.tan(45 * RAD) + 1 / Math.tan(45 * RAD)), 'que-ley#6': 25 / (4 / 3 + 3 / 4),
  'que-ley#7': 8 / (1 / Math.tan(30 * RAD) + 1 / Math.tan(60 * RAD)), 'que-ley#8': 40 / (1 / Math.tan(30 * RAD) + 1 / Math.tan(60 * RAD)),
  'que-ley#9': (6 * Math.sqrt(3) - 6) / (1 / Math.tan(30 * RAD) - 1 / Math.tan(45 * RAD)), 'que-ley#10': ley.senos(6 * Math.SQRT2, 30, 105),
  'que-ley#11': 'El lado c, con la ley de cosenos', 'que-ley#12': ley.senos(8, 45, 30), 'que-ley#13': 42 / (4 / 3 + 1),
  'que-ley#14': ley.senos(6, 45, 60), 'que-ley#15': Math.acos((9 + 64 - 49) / 48) / RAD,
  'proyecciones-tangentes#1': 15 * C(16) + 7 * C(37), 'proyecciones-tangentes#2': 4 * C(120) + 4 * Math.sqrt(3) * C(30),
  'proyecciones-tangentes#3': 9, 'proyecciones-tangentes#4': 2 / 8, 'proyecciones-tangentes#5': 4 / 10 * Math.sqrt(3),
  'proyecciones-tangentes#6': 2 / 8 * T30, 'proyecciones-tangentes#7': 90, 'proyecciones-tangentes#8': 10 * 3 / 5 + 17 * 15 / 17,
  'proyecciones-tangentes#9': (5 - 8 / 2) / 7, 'proyecciones-tangentes#10': 4 / 14 * 4 / 3, 'proyecciones-tangentes#11': 9 / 6,
  'proyecciones-tangentes#12': 5 + 7 + 8, 'proyecciones-tangentes#13': 45 + 37, 'proyecciones-tangentes#14': 10 * C(30) + 5 * Math.SQRT2 * C(135),
  'proyecciones-tangentes#15': 'Isósceles, con b = c',
  'rumbos#1': 'N 35° E', 'rumbos#2': entre(['N', 20, 'E'], ['N', 60, 'E']), 'rumbos#3': entre(['N', 25, 'E'], ['N', 35, 'O']),
  'rumbos#4': entre(['N', 50, 'E'], ['S', 30, 'E']), 'rumbos#5': 'S 40° O', 'rumbos#6': ley.cosenos(3, 5, entre(['N', 25, 'E'], ['S', 35, 'E'])),
  'rumbos#7': ley.cosenos(8, 3, entre(['S', 40, 'O'], ['S', 20, 'E'])), 'rumbos#8': 'S 65° E', 'rumbos#9': 'S 70° O',
  'rumbos#10': ley.cosenos(6, 8, entre(['N', 30, 'E'], ['S', 60, 'E'])), 'rumbos#11': entre(['S', 15, 'O'], ['N', 45, 'O']),
  'rumbos#12': 10 / (1 / Math.tan(45 * RAD) + 1 / Math.tan(30 * RAD)), 'rumbos#13': 'S 60° E',
  'rumbos#14': ley.cosenos(5, 8, entre(['N', 20, 'E'], ['N', 40, 'O'])), 'rumbos#15': 'N 25° O',
};

test('pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('seis ideas con los temas del catálogo; 15 ejemplos por idea, cinco por nivel', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['ley-de-senos', 'caso-ambiguo', 'ley-de-cosenos', 'que-ley', 'proyecciones-tangentes', 'rumbos']);
  const temas = new Set(def.ideas.flatMap(i => i.temas));
  for (const t of ['Ley de senos', 'Ley de cosenos', 'Leyes de proyecciones y de tangentes', 'Ángulos horizontales y rumbos']) assert.ok(temas.has(t), t);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  }
});

test('ejemplos: cada respuesta vale lo que dan las cuentas propias; en nivel 3, una sola alternativa y es la de la letra', () => {
  let n = 0;
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const clave = `${i.id}#${k + 1}`, esp = ESPERADO[clave], resp = plano(e.respuesta);
    assert.notEqual(esp, undefined, `${clave}: falta en ESPERADO`);
    n++;
    if (e.alternativas) {
      assert.equal(e.alternativas.length, 5, clave);
      const buenas = e.alternativas.map((t, j) => (typeof esp === 'number' ? cerca(num(t), esp, 1e-9) : t === esp) ? j : -1).filter(j => j >= 0);
      assert.equal(buenas.length, 1, `${clave}: ${buenas.length} alternativas valen ${esp}`);
      assert.ok(resp.startsWith('ABCDE'[buenas[0]] + ','), `${clave}: la respuesta «${resp}» no empieza por ${'ABCDE'[buenas[0]]}`);
      return;
    }
    if (typeof esp === 'number') assert.ok(numeros(e.respuesta).some(x => cerca(x, esp, 1e-9)), `${clave}: «${resp}» no da ${esp}`);
    else assert.ok(resp.includes(esp), `${clave}: «${resp}» no dice «${esp}»`);
  });
  assert.equal(n, 90);
});

test('nivel 3: la letra correcta repartida entre A y E (ninguna pasa del 40 %)', () => {
  const letras = def.ideas.flatMap(i => i.ejemplos.filter(e => e.alternativas).map(e => plano(e.respuesta)[0]));
  assert.equal(letras.length, 30);
  for (const L of 'ABCDE') { const c = letras.filter(x => x === L).length; assert.ok(c > 0 && c <= 12, `${L}: ${c}`); }
});

test('el caso ambiguo: cada ejemplo que cuenta triángulos coincide con la fuerza bruta', () => {
  const casos = [[30, 10, 4, 0], [30, 10, 5, 1], [30, 10, 7, 2], [30, 10, 12, 1], [120, 6, 5, 0], [53, 6, 5, 2], [37, 8, 6, 2], [30, 12, 10, 2], [30, 4 * Math.sqrt(3), 4, 2]];
  for (const [A, b, a, n] of casos) assert.equal(cuantos(A, b, a), n, `A=${A} b=${b} a=${a}`);
  // «6 < a < 12» con A = 30° y b = 12: se barre a
  for (let a = 1; a <= 20; a += 0.5) assert.equal(cuantos(30, 12, a) === 2, a > 6 && a < 12, `a=${a}`);
  // cuántos enteros a dan dos triángulos con A = 37° y b = 15 (ejemplo 14)
  assert.equal(Array.from({ length: 30 }, (_, k) => k + 1).filter(a => cuantos(37, 15, a) === 2).length, 5);
});

test('Predice: la opción correcta sale de las cuentas propias', () => {
  const p = id => def.ideas.find(i => i.id === id).predice, ok = pr => plano(pr.opciones.find(o => o.correcta).texto);
  assert.ok(cerca(num(ok(p('ley-de-senos'))), ley.senos(4, 30, 120)));
  assert.equal(cuantos(30, 12, 10), 2);
  assert.ok(cerca(180 - Math.asin(12 * S(30) / 10) / RAD, 143, 0.01), 'el otro B ≈ 143°');
  assert.match(ok(p('caso-ambiguo')), /143°/);
  assert.ok(cerca(num(ok(p('ley-de-cosenos'))), ley.cosenos(3, 5, 120)));
  assert.ok(cerca(num(ok(p('que-ley'))), 14 / (3 / 4 + 1)));
  assert.ok(cerca(num(ok(p('proyecciones-tangentes'))), 20 * C(37) + 15 * C(127)));
  assert.ok(cerca(num(ok(p('rumbos'))), entre(['N', 50, 'E'], ['S', 70, 'E'])));
  // y ninguna incorrecta vale lo mismo
  for (const i of def.ideas) { const t = i.predice.opciones.map(o => plano(o.texto)); assert.equal(new Set(t).size, t.length, i.id); }
});

// «Ahora tú»: lo que se puede leer del texto se recalcula.
const LECTORES = [
  [/b = (\d+), c = (\d+) y el ángulo A entre ellos mide (\d+)°. ¿Cuánto mide el lado a\?/, m => ley.cosenos(+m[1], +m[2], +m[3])],
  [/miden a = (\d+), b = (\d+) y c = (\d+). ¿Cuánto mide el ángulo A/, m => Math.round(Math.acos((m[2] ** 2 + m[3] ** 2 - m[1] ** 2) / (2 * m[2] * m[3])) / RAD)],
  [/B = (\d+)°, C = (\d+)° y BC = (\d+). ¿Cuánto mide la altura/, m => +m[3] / (C(+m[1]) / S(+m[1]) + C(+m[2]) / S(+m[2]))],
  [/a = ([\d√]+), b = ([\d√]+), A = (\d+)° y B = (\d+)°. ¿Cuánto mide el lado c\?/, m => num(m[1]) * C(+m[4]) + num(m[2]) * C(+m[3])],
  [/a = (\d+), b = (\d+) y C = (\d+)°. ¿Cuánto vale tan/, m => (m[1] - m[2]) / (+m[1] + +m[2]) * Math.tan((90 - m[3] / 2) * RAD) * ({ 74: (4 / 3) / Math.tan(53 * RAD), 106: (3 / 4) / Math.tan(37 * RAD) }[m[3]] || 1)],
  [/A = (\d+)°, b = (\d+) y a = ([\d,]+). ¿Cuántos triángulos/, m => ['Ninguno', null, 'Dos'][cuantos(+m[1], +m[2], num(m[3]))] || (Math.abs(m[2] * S(+m[1]) - num(m[3])) < 1e-9 ? 'Uno, rectángulo en B' : 'Uno, no rectángulo')],
  [/una con rumbo ([NS] \d+° [EO]) y otra con rumbo ([NS] \d+° [EO]). ¿Qué ángulo/, m => entre(leeRumbo(m[1]), leeRumbo(m[2]))],
  [/recorre (\d+) km con rumbo ([NS] \d+° [EO]) y otra, (\d+) km con rumbo ([NS] \d+° [EO])/, m => ley.cosenos(+m[1], +m[3], entre(leeRumbo(m[2]), leeRumbo(m[4])))],
  [/un barco B se ve con rumbo ([NS]) (\d+)° ([EO])/, m => `${m[1] === 'N' ? 'S' : 'N'} ${m[2]}° ${m[3] === 'E' ? 'O' : 'E'}`],
];
test('«Ahora tú» (400 semillas por idea): una sola correcta, opciones distintas, y lo legible se recalcula', () => {
  let leidos = 0;
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const p = i.ahoraTu.generar(s), preg = plano(p.pregunta), textos = p.opciones.map(o => plano(o.texto));
    assert.ok(p.opciones.length >= 4, `${i.id} ${s}`);
    assert.equal(p.opciones.filter(o => o.correcta).length, 1, `${i.id} ${s}`);
    assert.equal(new Set(textos).size, textos.length, `${i.id} ${s}: opciones repetidas`);
    for (const o of p.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${i.id} ${s}: ${o.texto} sin error o explicación`);
    for (const [re, f] of LECTORES) {
      const m = preg.match(re);
      if (!m) continue;
      const v = f(m), ok = plano(p.opciones.find(o => o.correcta).texto);
      leidos++;
      if (typeof v === 'string') { assert.equal(ok, v, `${i.id} ${s}: «${preg}»`); break; }
      const vale = textos.filter(t => cerca(num(t.replace(/°$/, '')), v, 1e-6));
      assert.deepEqual(vale, [ok], `${i.id} ${s}: «${preg}» da ${v}; valen ${vale}`);
      break;
    }
  }
  assert.ok(leidos > 900, `solo se leyeron ${leidos}`);
});

test('los datos fijan un solo triángulo cuando se pide un valor (caso ambiguo en «Ahora tú»)', () => {
  const ca = def.ideas.find(i => i.id === 'caso-ambiguo');
  for (let s = 0; s < 400; s++) {
    const preg = plano(ca.ahoraTu.generar(s).pregunta), m = preg.match(/A = (\d+)°, b = ([\d√]+), a = ([\d√]+) y el ángulo ([BC]) es obtuso/);
    if (!m) continue;
    const A = +m[1], b = num(m[2]), a = num(m[3]), sB = b * S(A) / a, Bs = [Math.asin(sB) / RAD, 180 - Math.asin(sB) / RAD].filter(B => A + B < 180);
    const sirven = Bs.filter(B => (m[4] === 'B' ? B > 90 : 180 - A - B > 90));
    assert.equal(sirven.length, 1, preg);
  }
});

test('colores de la rama: ángulos en carmín, a naranja, b turquesa; nada en verde ni violeta', () => {
  const txt = JSON.stringify(def, (k, v) => (typeof v === 'function' ? String(v) : v));
  assert.ok(!/color: ?'(c-)?(d|v|g)'/.test(txt.replace(/\\'/g, "'")), 'hay un color verde o violeta');
  const vistos = new Set();
  for (const i of def.ideas) for (const e of i.ejemplos) JSON.stringify(e.respuesta).replace(/"v":"(c-\w)"/g, (m, c) => vistos.add(c));
  for (const c of vistos) assert.ok(['c-h', 'c-o', 'c-i'].includes(c), c);
});

test('laboratorio: las cuatro mesas de siempre, con la 3D primero y su pieza', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['torre-rumbos', 'cosenos-libre', 'compas-libre', 'viaje-libre']);
  assert.equal(def.laboratorio[0].pieza, 'trig-campo-3d');
  for (const m of def.laboratorio) assert.ok(def.laboratorioIdeas[m.id], m.id);
});

test('ningún ítem de la prueba del curso aparece con sus números', () => {
  const pr = require('../../../catalogo/pruebas/trigonometria.json');
  const mios = pr.pares.concat(pr.reserva || []).filter(x => x.unidad === def.unidad);
  assert.ok(mios.length >= 2);
  const firma = d => Object.keys(d).sort().map(k => `${k}=${d[k]}`).join('|');
  const prohibidas = new Set(mios.flatMap(x => [x.A.datos, x.B.datos]).map(firma));
  const vistas = [];
  for (const i of def.ideas) {
    const textos = [i.predice.pregunta, ...i.ejemplos.map(e => e.enunciado)];
    for (let s = 0; s < 200; s++) textos.push(i.ahoraTu.generar(s).pregunta, i.resuelve.generar(s).enunciado);
    for (const t of textos.map(plano)) {
      const d = {};
      for (const [, k, v] of t.matchAll(/\b([ABCabc]) = (\d+(?:,\d+)?)/g)) d[k] = +v.replace(',', '.');
      vistas.push(d);
    }
  }
  for (const d of vistas) for (const p of prohibidas) {
    const pd = Object.fromEntries(p.split('|').map(x => x.split('=')).map(([k, v]) => [k, +v]));
    assert.ok(!Object.keys(pd).every(k => d[k] === pd[k]), `aparece el ítem ${p}`);
  }
});

// ---------- Auditoría de la etapa 18 (23 dic 2026): lo que el auditor encontró, con su prueba ----------
const idea = id => def.ideas.find(i => i.id === id);

test('auditoría: la figura de la Predice del caso ambiguo no muestra los dos cortes', () => {
  const d = idea('caso-ambiguo').predice.dibujo.datos, rot = d.puntos.map(p => p.rotulo);
  assert.ok(!rot.some(r => /[₁₂]/.test(r)), `la figura rotula ${rot.join(', ')}: ya dice que hay dos triángulos`);
  assert.equal(d.arcos.length, 1, 'solo el arco del ángulo A: sin el arco del compás');
  assert.ok(!/dos triángulos/.test(d.alt));
  // Lo que se revela sí trae los dos.
  assert.ok(idea('caso-ambiguo').predice.revelar.datos.puntos.some(p => p.rotulo === 'B₁'));
});

test('auditoría: en las figuras de rumbos ninguna letra nombra dos puntos, y el texto usa las de la figura', () => {
  const letras = d => d.rotulos.map(r => r.texto).concat(d.puntos.map(p => p.rotulo)).filter(Boolean).map(t => t.replace(/ \(.*\)$/, ''));
  const figs = [['Mira', idea('rumbos').mira.datos, idea('rumbos').mira.pasos.map(p => plano(p.texto) + ' ' + plano(p.ecuacion)).join(' ')]];
  for (let s = 0; s < 16; s++) { const r = idea('rumbos').resuelve.generar(s); figs.push([`resuelve ${s}`, r.dibujo.datos, plano(r.enunciado) + ' ' + r.pasos.map(p => plano(p.texto) + ' ' + plano(p.ecuacion || '')).join(' ')]); }
  for (const [donde, d, texto] of figs) {
    const ls = letras(d);
    assert.equal(new Set(ls).size, ls.length, `${donde}: letras repetidas en la figura: ${ls.join(' ')}`);
    assert.ok(!/POQ|puerto O\b|\bOP\b|\bOQ\b/.test(texto), `${donde}: el texto nombra un punto O que la figura no tiene`);
    assert.match(texto, /APB/, donde);
  }
});

test('auditoría: ni el glosario ni la mesa de cosenos adelantan una Predice', () => {
  const g = def.glosario.find(x => /suplementarios/.test(x.termino));
  assert.ok(g && !g.ejemplos.some(e => /143/.test(e)), 'el glosario no da el suplemento de 37° (Predice de la idea 2)');
  // Predice de la idea 3: b = 3, c = 5, A = 120° da a = 7. La mesa «cosenos-libre» no debe poder armarlo.
  const m = def.laboratorio.find(x => x.id === 'cosenos-libre'), c = Object.fromEntries(m.controles.map(k => [k.id, k]));
  const cabe = (k, v) => v >= k.min && v <= k.max;
  assert.ok(!((cabe(c.b, 3) && cabe(c.c, 5)) || (cabe(c.b, 5) && cabe(c.c, 3))), 'la mesa deja poner 3 y 5 con 120°');
});

test('auditoría: una raíz entera se escribe con «=», y los ejemplos no usan «ceviana» (es de Áreas)', () => {
  for (let s = 0; s < 32; s++) {
    const t = idea('ley-de-cosenos').resuelve.generar(s).pasos.map(p => plano(p.texto)).join(' ');
    for (const [, n] of t.matchAll(/√(\d+) ≈/g)) assert.ok(!Number.isInteger(Math.sqrt(+n)), `semilla ${s}: √${n} es entera y va con «≈»`);
  }
  for (const i of def.ideas) for (const e of i.ejemplos) assert.ok(!/ceviana/i.test(e.titulo + ' ' + plano(e.enunciado)), `${i.id}: «${e.titulo}»`);
});

test('auditoría: «Ahora tú» del caso ambiguo no llama «no rectángulo» a un triángulo rectángulo en C', () => {
  for (let s = 0; s < 1500; s++) {
    const p = idea('caso-ambiguo').ahoraTu.generar(s), m = /A = (\d+)°, b = (\d+) y a = ([\d,]+)\. ¿Cuántos/.exec(plano(p.pregunta));
    if (!m || +m[1] > 90 || plano(p.opciones.find(o => o.correcta).texto) !== 'Uno, no rectángulo') continue;
    assert.ok(Math.abs(+m[3].replace(',', '.') * C(+m[1]) - +m[2] * S(+m[1])) > 1e-9, `semilla ${s}: ${m[0]} es rectángulo en C`);
  }
});

test('lector en frío: «Así se resuelve» de cosenos rotula cada ruta con el largo que dice el enunciado', () => {
  for (let s = 0; s < 32; s++) {
    const r = idea('ley-de-cosenos').resuelve.generar(s), e = plano(r.enunciado), m = /Una recorre (\d+) km hasta Q y la otra, (\d+) km hasta P/.exec(e);
    assert.ok(m, e);
    const d = r.dibujo.datos, P = n => d.puntos.find(p => p.id === n), largo = (u, v) => Math.hypot(P(u).x - P(v).x, P(u).y - P(v).y);
    const lado = (u, v) => d.lados.find(l => (l.de === u && l.a === v) || (l.de === v && l.a === u));
    assert.equal(plano(lado('M', 'Q').texto), `${m[1]} km`, `semilla ${s}: MQ`);
    assert.equal(plano(lado('M', 'P').texto), `${m[2]} km`, `semilla ${s}: MP`);
    assert.ok(cerca(largo('M', 'Q') / largo('M', 'P'), m[1] / m[2], 1e-3), `semilla ${s}: el dibujo no guarda la proporción`);
  }
});

test('lector en frío: la regla de rumbos cubre los cuatro casos de «Ahora tú» (también norte y sur hacia lados opuestos)', () => {
  const r = plano(idea('rumbos').regla.texto);
  assert.match(r, /180° − θ del norte/); assert.match(r, /mismo lado, se restan/); assert.match(r, /lados opuestos, se suman/);
  assert.ok(!/…/.test(plano(idea('rumbos').regla.ecuacion)), 'la ecuación de la regla no deja la cuenta en puntos suspensivos');
  // Cuenta propia: el ángulo entre dos rumbos, por la regla escrita, coincide con el de sus direcciones.
  const dirG = (l, t, h) => (l === 'N' ? (h === 'E' ? t : -t) : (h === 'E' ? 180 - t : 180 + t));
  // La regla escrita: las dos desde el norte (S θ es 180° − θ); mismo lado, resta; lados opuestos, suma (y 360° − suma si pasa de 180°).
  const regla = (a, b) => { const n = r => (r[0] === 'N' ? r[1] : 180 - r[1]), x = a[2] === b[2] ? Math.abs(n(a) - n(b)) : n(a) + n(b); return x > 180 ? 360 - x : x; };
  for (const a of [['N', 20, 'E'], ['S', 50, 'O'], ['N', 70, 'O'], ['S', 10, 'E']]) for (const b of [['N', 50, 'E'], ['S', 70, 'E'], ['S', 30, 'O'], ['N', 40, 'O']]) {
    let d = Math.abs(dirG(...a) - dirG(...b)) % 360; if (d > 180) d = 360 - d;
    assert.equal(regla(a, b), d, `${a.join(' ')} y ${b.join(' ')}`);
  }
});

test('lector en frío: cada «Vale si» empieza por una condición, no por un consejo', () => {
  for (const i of def.ideas) assert.ok(!/^(Para |Lo mismo|Con dos ángulos)/.test(i.regla.condicion), `${i.id}: «${i.regla.condicion}»`);
});

test('lector en frío: con la altura dentro de la base, la medida de la base va en una cota (la H no la tapa)', () => {
  const q = idea('que-ley');
  for (const [donde, d] of [['Predice', q.predice.dibujo.datos], ['Mira', q.mira.datos], ['resuelve', q.resuelve.generar(0).dibujo.datos]]) {
    const base = d.lados[0];
    assert.ok(!base.texto, `${donde}: la base lleva «${base.texto}» pegado, bajo la H`);
    assert.ok(d.cotas.some(c => c.de === base.de && c.a === base.a && c.texto && c.lado === 1), `${donde}: falta la cota de la base`);
  }
  // Las cotas de Mira (que-ley y proyecciones) van por debajo: arriba tapaban los ángulos.
  for (const id of ['que-ley', 'proyecciones-tangentes']) assert.ok(idea(id).mira.datos.cotas.every(c => c.lado === 1), id);
});

test('segunda pasada del lector: resueltos que no saltan pasos, Datos que no regalan y el arco del compás corto', () => {
  const ej = (id, n) => idea(id).ejemplos[n - 1], sol = e => e.solucion.map(s => plano(s.texto) + ' ' + plano(s.ecuacion || '')).join(' ');
  // 08: el despeje de cos A se muestra, con la letra del triángulo (sin θ).
  assert.ok(!/θ/.test(sol(ej('ley-de-cosenos', 8))) && /49 = 9 \+ 25 − 2 · 3 · 5 · cos A/.test(sol(ej('ley-de-cosenos', 8))));
  // 11: los pasos entre 4h√3/3 = 40 y h = 30/√3.
  assert.match(sol(ej('que-ley', 8)), /h√3 = 30/);
  // 13: Datos no trae hecha la semisuma.
  assert.ok(!ej('proyecciones-tangentes', 5).datos.some(d => /= 60°/.test(plano(d))) && !ej('proyecciones-tangentes', 6).datos.some(d => /= 30°/.test(plano(d))));
  // Niveles de proyecciones: la tangente de la semidiferencia ya no es el tercer ejemplo (era más difícil que el octavo).
  assert.ok(!/tan/.test(plano(ej('proyecciones-tangentes', 3).enunciado)));
  // Ejemplo 15 de proyecciones: se resuelve con la ley que listan sus Datos.
  const e15 = ej('proyecciones-tangentes', 15);
  assert.ok(!e15.datos.some(d => /Ley de senos/.test(plano(d))) && /sombras/.test(sol(e15)));
  // Niveles: el nivel 3 del caso ambiguo cuenta enteros en un intervalo; el nivel 2 de rumbos cruza el norte y el este.
  assert.match(plano(ej('caso-ambiguo', 14).enunciado), /¿Cuántos valores enteros/);
  assert.match(plano(ej('rumbos', 8).respuesta), /S 65° E/);
  // El arco del compás pasa 14° de cada corte y no más (cruzaba «a = 3,6» y «b = 6»).
  for (const d of [idea('caso-ambiguo').lee.tarjetas[1].dibujo.datos, idea('caso-ambiguo').juega.dibujo({ a: 4.5 }).datos]) {
    const arcos = d.arcos.filter(a => a.color === 'o');
    assert.ok(arcos.length && arcos.every(a => a.de >= -155 && a.a <= -25), JSON.stringify(arcos.map(a => [a.de, a.a])));
  }
  // Papel p4 (lo arma herramientas/papel-generador.js: 37°, 45° y 28) y el ejemplo 13 de que-ley (ahora 42) no se repiten.
  const p4 = require('../../../plantillas/trig-leyes-triangulo/papel.json').problemas.find(p => p.id === 'p4');
  const bc = t => (/BC = (\d+)/.exec(t) || [])[1];
  assert.ok(bc(p4.enunciado) && bc(plano(ej('que-ley', 13).enunciado)) && bc(p4.enunciado) !== bc(plano(ej('que-ley', 13).enunciado)));
  assert.ok(cerca(42 / (4 / 3 + 1), 18));
  // tob-02: cada forma da las tangentes que usa.
  const tob = require('../../../catalogo/pruebas/trigonometria.json'), par = tob.pares.concat(tob.reserva || []).find(x => (x.par || x.id) === 'tob-02');
  assert.match(par.A.enunciado, /tan 45° = 1/); assert.match(par.B.enunciado, /tan 53° = 4\/3/);
});

test('tercera pasada: rótulos de ángulo junto a su vértice, y figuras que no regalan «¿cuántos?»', () => {
  // Triángulo muy obtuso (127°, 37°, 16°): el rótulo del ángulo agudo de la base va fuera, no apilado junto a A.
  for (const d of [idea('proyecciones-tangentes').predice.revelar.datos, idea('proyecciones-tangentes').mira.datos]) {
    const B = d.angulos.find(a => a.en === 'B' && a.texto === '37°'), A = d.angulos.find(a => a.en === 'A' && a.texto === '127°');
    assert.ok(B && B.fuera && A && !A.fuera);
  }
  // Un triángulo corriente no cambia.
  assert.ok(idea('ley-de-senos').regla.dibujo.datos.angulos.every(a => !a.fuera));
  // La pieza: con «fuera», el rótulo queda del otro lado del vértice (más lejos del vértice vecino que el propio vértice).
  const Kit = require('../../../nucleo/kit/kit.js'), pz = Kit.piezas.triangulo, d = idea('proyecciones-tangentes').mira.datos;
  const svg = pz.dibujar(d, { final: true }), xs = [...svg.matchAll(/<text[^>]*x="([\d.]+)"[^>]*>(?:<[^>]+>)*37°/g)].map(m => +m[1]);
  const xB = +(/<text[^>]*x="([\d.]+)"[^>]*>(?:<[^>]+>)*B</.exec(svg) || [])[1], xA = +(/<text[^>]*x="([\d.]+)"[^>]*>(?:<[^>]+>)*A</.exec(svg) || [])[1];
  if (xs.length && xB && xA) assert.ok(Math.abs(xs[0] - xA) > Math.abs(xB - xA), `37° en x=${xs[0]}, A en ${xA}, B en ${xB}`);
  // Caso ambiguo: con un corte cerca de A, el «30°» va a la izquierda de A; los ejemplos de «¿cuántos?» no dibujan cortes.
  const pr = idea('caso-ambiguo').predice.revelar.datos;
  assert.ok(pr.rotulos.some(r => r.texto === '30°' && r.x < 0) && pr.rotulos.some(r => r.texto === '143°' && r.y < 0));
  for (const e of idea('caso-ambiguo').ejemplos) if (/¿Cuántos triángulos/.test(plano(e.enunciado)) && e.figura) {
    assert.ok(!e.figura.datos.puntos.some(p => /^B/.test(p.rotulo || '')), `«${e.titulo}»: la figura dibuja los cortes`);
    assert.equal(e.figura.datos.arcos.length, 1, e.titulo);
  }
  // Rumbos: el nombre de cada bote va más allá de la punta y el rótulo del tramo AB, del lado de afuera.
  const r = idea('rumbos').resuelve.generar(0).dibujo.datos, dist = q => Math.hypot(q.x, q.y);
  for (const n of r.rotulos.filter(q => /^[AB] \(/.test(q.texto))) assert.ok(r.puntos.some(p => dist(n) > dist(p) && Math.abs(Math.atan2(n.y, n.x) - Math.atan2(p.y, p.x)) < 0.2), n.texto);
  // Textos: senos dice los dos modos de jugar y B no empieza en el tope; que-ley dice cuáles son los notables.
  const j = idea('ley-de-senos').juega, cB = j.controles.find(c => c.id === 'B');
  assert.match(plano(j.consigna), /mueve los ángulos A y B/); assert.ok(cB.inicio < cB.max);
  assert.match(plano(idea('que-ley').juega.mision.texto), /30°, 45° o 60°/);
  for (const i of def.ideas) for (const e of i.ejemplos) { const t = e.solucion.map(s => plano(s.texto) + plano(s.ecuacion || '')).join(' '); assert.ok(!/θ/.test(t) || /Sea θ|θ =|N θ|θ hacia/.test(t), `${i.id} «${e.titulo}»: θ sin definir`); }
});

test('rumbos: un solo camino (el de la regla) en Predice, Mira, «Ahora tú» y «Así se resuelve»; la regla no inventa «N 110° E»', () => {
  const r = idea('rumbos'), ec = plano(r.regla.ecuacion);
  assert.ok(!/N \(180/.test(ec) && /S θ E: a 180° − θ del norte/.test(ec), ec);
  const mira = r.mira.pasos.map(p => plano(p.texto) + ' ' + plano(p.ecuacion)).join(' ');
  assert.match(mira, /110° − 50° = 60°/); assert.ok(!/180° − 50° − 70°/.test(mira + plano(r.predice.coincide)));
  // «Ahora tú» y «Así se resuelve»: la explicación mide desde el norte y su cuenta final da el ángulo entre las direcciones.
  const dirG = (l, t, h) => (l === 'N' ? (h === 'E' ? t : -t) : (h === 'E' ? 180 - t : 180 + t));
  let vistos = 0;
  for (let s = 0; s < 300; s++) {
    const p = r.ahoraTu.generar(s), q = plano(p.pregunta), m = /rumbo ([NS]) (\d+)° ([EO]) y otra con rumbo ([NS]) (\d+)° ([EO])\. ¿Qué ángulo/.exec(q);
    if (!m) continue;
    vistos++;
    let d = Math.abs(dirG(m[1], +m[2], m[3]) - dirG(m[4], +m[5], m[6])) % 360; if (d > 180) d = 360 - d;
    const t = plano(p.solucion.texto);
    assert.match(t, /Desde el (norte|sur)/, `semilla ${s}`);
    assert.ok(new RegExp(`= ${d}°\\.$`).test(t), `semilla ${s}: «${t}» no termina en ${d}°`);
    assert.ok(!/lo que falta para 180°|180° menos la resta/.test(t));
  }
  assert.ok(vistos > 50);
  for (let s = 0; s < 16; s++) assert.match(r.resuelve.generar(s).pasos.map(p => plano(p.texto)).join(' '), /Desde el (norte|sur)/);
});

test('rumbos: ningún ejemplo explica el ángulo con «180° − a − b» (otro camino que el de la regla)', () => {
  for (const e of idea('rumbos').ejemplos) {
    const t = e.solucion.map(s => plano(s.texto) + ' ' + plano(s.ecuacion || '')).join(' ');
    assert.ok(!/180° − \d+° − \d+°/.test(t), `«${e.titulo}»: ${t.slice(0, 120)}`);
  }
});
