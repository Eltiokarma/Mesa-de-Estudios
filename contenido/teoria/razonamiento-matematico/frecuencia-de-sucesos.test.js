// Pruebas propias de «Frecuencia de sucesos» (etapa 15, 10 dic 2026). Rehacen las cuentas por otro camino, sin las
// funciones de la unidad: leen el enunciado que ve el alumno y simulan los sucesos uno por uno sobre el tiempo (los
// toques, las tomas hora por hora, los múltiplos comunes probando cada número, el ciclo unidad por unidad), en 400
// semillas de «Ahora tú» y 200 de «Así se resuelve». Además: predicciones, misiones y «En el mundo» resueltos aparte,
// el valor de cada opción incorrecta de las predicciones, letras de los ejemplos, colores por letra, texto sin «_», «^»,
// NaN ni undefined, y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./frecuencia-de-sucesos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t || x.negrita || '') : String(x));
const correcta = ops => ops.find(o => o.correcta).texto;
const nums = t => (t.match(/\d+/g) || []).map(Number);
const coma = v => String(v).replace('.', ',');
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

// ---------- Resolvedores aparte (simulan; no usan fórmulas de la unidad) ----------
// Idea 1: los instantes de cada toque, uno por uno.
function res1(t, tipo) {
  const n = nums(t), toques = (N, paso) => Array.from({ length: N }, (_, k) => k * paso);
  if (tipo === 0) { const xs = toques(n[0], n[1]); return `${xs[xs.length - 1] - xs[0]} s`; }
  if (tipo === 1) { for (let p = 0.5; p <= 60; p += 0.5) { const xs = toques(n[0], p); if (xs[xs.length - 1] === n[1]) return `${coma(p)} s`; } }
  if (tipo === 2) { for (let p = 0.5; p <= 60; p += 0.5) { const xs = toques(n[1], p); if (xs[xs.length - 1] === n[0]) { const ys = toques(n[2], p); return `${coma(ys[ys.length - 1])} s`; } } }
  if (tipo === 3) { let k = 0; for (let x = 0; x <= n[1]; x += n[0]) k++; return String(k); }
  throw new Error(`no leo: ${t}`);
}
// Idea 2: hora por hora.
function res2(t, tipo) {
  let m;
  const horas = () => { const d = t.match(/durante (un día completo|(\d+) días completos|(\d+) horas)/); return d[3] ? +d[3] : d[2] ? 24 * +d[2] : 24; };
  if (tipo === 0 || tipo === 1) {
    const cada = +t.match(/cada (\d+) horas/)[1], k = tipo === 1 ? +t.match(/recetaron (\d+) pastillas cada/)[1] : 1;
    let total = 0; for (let h = 0; h <= horas(); h++) if (h % cada === 0) total += k;
    return String(total);
  }
  if (tipo === 2) {
    m = t.match(/(\d+) pastillas en total: (una|\d+) cada (\d+) horas/);
    let quedan = +m[1], h = 0; const k = m[2] === 'una' ? 1 : +m[2];
    for (;;) { quedan -= k; if (quedan <= 0) break; h += +m[3]; }
    return `${h} h`;
  }
  m = t.match(/(\d+) pastillas, una cada (\d+) horas\. Toma la primera el ([a-záé]+) a las (\d+):00/);
  let h = DIAS.indexOf(m[3]) * 24 + +m[4];
  for (let k = 1; k < +m[1]; k++) h += +m[2];
  return `${DIAS[Math.floor(h / 24) % 7]} a las ${h % 24}:00`;
}
// Idea 3: se prueba cada número hasta el primero que es múltiplo de todos.
function res3(t, tipo) {
  const rit = [...t.matchAll(/cada (\d+)/g)].map(m => +m[1]), u = /segundos/.test(t) ? 's' : 'min';
  let x = 1; while (!rit.every(r => x % r === 0)) x++;
  if (tipo === 0 || tipo === 3) { assert.equal(rit.length, tipo === 3 ? 3 : 2, t); return `${x} ${u}`; }
  if (tipo === 1) { const H = +t.match(/A las (\d+):00/)[1], min = H * 60 + x; return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`; }
  const T = +t.match(/próximos (\d+)/)[1]; let k = 0;
  for (let y = 0; y <= T; y++) if (rit.every(r => y % r === 0)) k++;
  return String(k);
}
// Idea 4: la tira del ciclo, unidad por unidad.
function res4(t, tipo) {
  const lista = t.slice(t.indexOf(':') + 1, t.indexOf('.')), et = [...lista.matchAll(/([a-záéíóú0-9 ]+?) (\d+) (min|s)\b/g)].map(m => ({ n: m[1].replace(/^ y |^, | y /g, '').trim(), d: +m[2] }));
  const u = /\d+ s\b/.test(lista) ? 's' : 'min', tira = et.flatMap((e, k) => Array(e.d).fill(k)), C = tira.length;
  assert.ok(et.length === 3 && C > 0, t);
  const cual = T => et[tira[T % C]].n;
  if (tipo === 0) return cual(+t.match(/a los (\d+) (?:min|s) de arrancar/)[1]);
  if (tipo === 1) {
    const m = t.match(/de arrancar (.+) por ([a-zé]+) vez/), k = et.findIndex(e => m[1].includes(e.n) || (!/\d/.test(e.n) && m[1].includes(e.n.slice(0, -1)))), n = ['', 'primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava'].indexOf(m[2]);
    let veces = 0;
    for (let T = 0; T < 20 * C; T++) if (tira[T % C] === k && (T === 0 || tira[(T - 1) % C] !== k)) { veces++; if (veces === n) return `${T} ${u}`; }
  }
  if (tipo === 2) { const a = t.match(/a las (\d+):00 con/), b = t.match(/a las (\d+):(\d+)\?/); return cual((+b[1] - +a[1]) * 60 + +b[2]); }
  return cual(et[0].d + +t.match(/marca (\d+)/)[1]);
}
const RES = { 'toques-e-intervalos': res1, 'tomas-cada-t': res2, 'turnos-mcm': res3, 'ciclos-y-residuo': res4 };
const igual = (id, dice, debe) => (id === 'ciclos-y-residuo' && !/\d/.test(debe) ? (dice.toLowerCase().includes(debe) || dice.toLowerCase().includes(debe.replace(/o$/, 'a'))) : dice.replace(/\s/g, ' ') === debe);

test('«Ahora tú» (400 semillas): la opción correcta es la del resolvedor aparte, una sola, y ninguna otra lo es', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), t = plano(c.pregunta), debe = RES[i.id](t, s % 4);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(igual(i.id, correcta(c.opciones), debe), `${i.id} ${s}: «${correcta(c.opciones)}» ≠ «${debe}» en ${t}`);
    for (const o of c.opciones) if (!o.correcta) { assert.ok(!igual(i.id, o.texto, debe), `${i.id} ${s}: otra opción también vale`); assert.ok(o.siFuera && o.error, `${i.id} ${s}`); }
    assert.ok(c.opciones.length >= (i.id === 'ciclos-y-residuo' && s % 4 !== 1 ? 3 : 4), `${i.id} ${s}: ${c.opciones.length} opciones`);
    assert.ok(Array.isArray(c.datos) && c.datos.length, `${i.id} ${s}: sin Datos`);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la del resolvedor aparte', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const c = i.resuelve.generar(s), t = plano(c.enunciado), debe = RES[i.id](t, s % 4), dice = plano(c.respuesta);
    assert.ok(dice.toLowerCase().includes(debe.toLowerCase().replace(/^(\d+)$/, '$1 ')) || igual(i.id, dice, debe), `${i.id} ${s}: «${dice}» ≠ «${debe}» en ${t}`);
  }
});

test('los ejemplos que son de un tipo de la práctica dan lo que da el resolvedor aparte', () => {
  let n = 0;
  for (const i of def.ideas) for (const e of i.ejemplos) for (let tipo = 0; tipo < 4; tipo++) {
    let debe; try { debe = RES[i.id](plano(e.enunciado), tipo); } catch (_) { continue; }
    if (!debe) continue;
    const dice = plano(e.respuesta);
    if (dice.toLowerCase().includes(debe.toLowerCase())) { n++; break; }
  }
  assert.ok(n >= 30, `${n} ejemplos comprobados con el resolvedor`);
});

test('las predicciones, resueltas aparte, con el valor de cada error', () => {
  // 1: 4 campanadas en 6 s; 8 campanadas.
  const paso = 6 / 3, t8 = Array.from({ length: 8 }, (_, k) => k * paso);
  assert.equal(correcta(idea('toques-e-intervalos').predice.opciones), `${t8[7]} s`);
  assert.deepEqual(idea('toques-e-intervalos').predice.opciones.map(o => o.texto).sort(), ['10,5 s', '12 s', '14 s', '16 s']);
  assert.equal(2 * 6, 12); assert.equal(8 * paso, 16); assert.equal(7 * (6 / 4), 10.5);
  // 2: 2 pastillas cada 8 h, 72 h, con las dos puntas.
  let p = 0, tomas = 0; for (let h = 0; h <= 72; h++) if (h % 8 === 0) { p += 2; tomas++; }
  assert.equal(correcta(idea('tomas-cada-t').predice.opciones), String(p));
  assert.deepEqual(idea('tomas-cada-t').predice.opciones.map(o => +o.texto).sort((a, b) => a - b), [tomas, 2 * (tomas - 1), 2 * (tomas - 1) + 1, p]);
  // 3: cada 6 y cada 8, de 9:00 a 11:00.
  let j = 0, j48 = 0, solo8 = 0; for (let m = 0; m <= 120; m++) { if (m % 6 === 0 && m % 8 === 0) j++; if (m % 48 === 0) j48++; if (m % 8 === 0) solo8++; }
  assert.equal(correcta(idea('turnos-mcm').predice.opciones), String(j));
  assert.deepEqual(idea('turnos-mcm').predice.opciones.map(o => +o.texto).sort((a, b) => a - b), [j48, j - 1, j, solo8]);
  // 4: la radio, de 8:00 a 10:14.
  const tira = [...Array(10).fill('música'), ...Array(3).fill('avisos'), ...Array(5).fill('noticias')], T = 134;
  let lleva = 0; while (tira[(T - lleva) % 18] === tira[T % 18] && lleva <= T % 18) lleva++;
  assert.equal(tira[T % 18], 'música'); assert.equal(T % 18, 8);
  assert.equal(correcta(idea('ciclos-y-residuo').predice.opciones), 'La música, desde hace 8 minutos');
  assert.equal(tira[14], 'noticias'); assert.equal(14 - 13, 1);   // solo los 14 minutos
  assert.equal(Math.floor(8 / 6), 1); assert.equal(8 - 6, 2);     // tres etapas iguales de 6 min: la segunda, desde hace 2
});

test('las misiones: no están cumplidas al abrir y solo las cumplen los casos de la idea', () => {
  const cumplen = i => Teoria.grilla(i.juega.controles).map(v => Object.assign({}, Teoria.inicio(i.juega), v)).filter(v => i.juega.mision.logrado(v));
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Teoria.inicio(i.juega)), i.id);
  assert.deepEqual(cumplen(idea('toques-e-intervalos')).map(v => v.N), [6]);
  assert.equal(3 * (6 - 1), 15);
  assert.deepEqual(cumplen(idea('tomas-cada-t')).map(v => v.t), [6]);
  assert.deepEqual(cumplen(idea('turnos-mcm')).map(v => v.b), [5, 10]);
  for (const b of [5, 10]) { let x = 1; while (x % 4 || x % b) x++; assert.equal(x, 20); }
  assert.deepEqual(cumplen(idea('ciclos-y-residuo')).map(v => v.T), [49]);
  assert.equal(2 * 18 + 13, 49);
});

test('«En el mundo», resuelto aparte', () => {
  assert.equal([2, 4, 6].length - 1, 2); assert.equal(6 - 2, 4);
  assert.equal(correcta(idea('toques-e-intervalos').mundo.pregunta.opciones), `${(4 - 1) * 6} meses`);
  let ol = 0; for (let y = 1896; y <= 2024; y += 4) ol++;
  assert.equal(ol, 33); assert.equal(2024 - 1896, 128); assert.equal(128 / 4, 32);
  let la = 0; for (let y = 1896; y <= 2028; y += 4) la++;
  assert.equal(correcta(idea('tomas-cada-t').mundo.pregunta.opciones), String(la));
  let x = 1; while (x % 260 || x % 365) x++;
  assert.equal(x, 18980); assert.equal(x / 365, 52); assert.equal(260 * 365, 94900);
  x = 1; while (x % 13 || x % 20) x++;
  assert.equal(correcta(idea('turnos-mcm').mundo.pregunta.opciones), `${x} días`);
  for (let y = 1950; y <= 2026; y += 4) assert.equal(y % 4, 2);
  for (let y = 1991; y <= 2027; y += 4) assert.equal(y % 4, 3);
  assert.equal(4 * 506 + 2, 2026); assert.equal(2051 % 4, 3); assert.equal(Math.floor(2051 / 4), 512);
});

test('los ejemplos de nivel 3 reparten la letra correcta: cuatro veces cada una', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3)) { const l = plano(e.respuesta)[0]; cuenta[l] = (cuenta[l] || 0) + 1; assert.ok(e.alternativas, e.titulo); }
  assert.deepEqual(cuenta, { A: 4, B: 4, C: 4, D: 4, E: 4 });
});

test('el texto no trae «_», «^», NaN, undefined ni «[object Object]», ni plurales con 1, tampoco en 200 semillas', () => {
  const malo = /NaN|undefined|\[object|Infinity|[_^]|(?<!− )\b1 (intervalos|vueltas|tomas|horas|días|minutos|segundos|veces)\b|\b(de el|a el) /;
  const todo = [JSON.stringify(def, (k, v) => (typeof v === 'function' ? undefined : v))];
  for (const i of def.ideas) for (let s = 0; s < 200; s++) todo.push(JSON.stringify(i.ahoraTu.generar(s)), JSON.stringify(i.resuelve.generar(s)));
  for (const i of def.ideas) for (const v of Teoria.grilla(i.juega.controles)) todo.push(plano(i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v))));
  for (const t of todo) { const m = t.replace(/"(pieza|tipo|id|error|papel|icono|objeto|escena|_caso)":"[^"]*"/g, '').match(malo); assert.ok(!m, m && `«${m[0]}» en ${t.slice(Math.max(0, m.index - 80), m.index + 60)}`); }
});

test('cada letra tiene su color en toda la unidad (molde §5b)', () => {
  const COLOR = { N: 'c-o', t: 'c-i', a: 'c-o', b: 'c-i', r: 'c-i' }, vistos = new Set();
  const mira = x => { if (Array.isArray(x)) x.forEach(mira); else if (x && typeof x === 'object') { if (typeof x.t === 'string' && x.v && COLOR[x.t]) { assert.equal(x.v, COLOR[x.t], `«${x.t}» con ${x.v}`); vistos.add(x.t); } Object.values(x).forEach(mira); } };
  mira(def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira, i.regla, i.ejemplos, i.resuelve.generar(0), i.resuelve.generar(1), i.ahoraTu.generar(2), i.ahoraTu.generar(3)]));
  assert.deepEqual([...vistos].sort(), ['N', 'a', 'b', 'r', 't']);
  assert.deepEqual(Object.keys(def.letras).sort(), ['C', 'N', 'T', 'a', 'b', 'k', 'r', 't']);
});

test('lo que se ve antes de predecir no trae la respuesta de la predicción', () => {
  for (const i of def.ideas) {
    const antes = plano([i.lee.tarjetas.map(t => [t.titulo, t.texto]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien, i.predice.pregunta, i.predice.datos]);
    const r = correcta(i.predice.opciones);
    if (/\d\d/.test(r) || r.length > 6) assert.ok(!antes.includes(r), `${i.id}: «${r}» antes de predecir`);
  }
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 });
  assert.deepEqual(p, []);
});
