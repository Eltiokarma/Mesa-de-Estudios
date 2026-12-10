// Pruebas propias de «Suma y diferencia de ángulos» (Etapa 15, 10 dic 2026). Lo que el validador común no mira:
//   - el validador con calidad 2 simulada, en 200 semillas (la marca la pone la sesión al integrar);
//   - cada respuesta de los 75 ejemplos, rehecha aparte con Math (ángulos que cumplen los datos del enunciado), y en los de
//     nivel 3, que una sola alternativa da ese valor;
//   - «Ahora tú» (400 semillas por idea) y «Así se resuelve» (12): un juez propio lee la pregunta tal como la ve el
//     alumno, la resuelve con Math (arcos, barridos) y exige que una sola opción cumpla y sea la marcada;
//   - las misiones, los colores de la rama (sin verde), la letra correcta repartida y el texto sin restos de código.
// El juez no usa ninguna función de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./arcos-compuestos.js');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const { num, juez } = require('../../../plantillas/trig-compuestos/juez.js');

const plano = x => Teoria.plano(x).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const idea = id => def.ideas.find(i => i.id === id);
const violeta = x => { const r = []; (function ver(y) { if (Array.isArray(y)) y.forEach(ver); else if (y && typeof y === 'object') { if (y.v === 'c-f') r.push(String(y.t)); else Object.values(y).forEach(ver); } })(x); return r; };
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const R = g => g * Math.PI / 180, G = r => r * 180 / Math.PI;
const sen = g => Math.sin(R(g)), cos = g => Math.cos(R(g)), tan = g => Math.tan(R(g));
const as = v => G(Math.asin(v)), ac = v => G(Math.acos(v)), at = v => G(Math.atan(v));
const barrido = (f, de = 0, a = 360) => { let mx = -Infinity, mn = Infinity, xm = 0; for (let g = de; g <= a + 1e-9; g += 0.005) { const v = f(g); if (v > mx) { mx = v; xm = g; } if (v < mn) mn = v; } return { mx, mn, xm }; };

test('carga, tiene cinco ideas en orden y pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['seno-suma', 'coseno-diferencia', 'tangente-suma', 'tres-angulos', 'una-sola-onda']);
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

// Valor esperado de cada ejemplo, por otro camino (null: la respuesta no es un número; se revisa su texto).
const ESPERADO = {
  'seno-suma': [sen(as(3 / 5) + as(5 / 13)), sen(75), sen(30), null, sen(as(0.8) + as(0.28)), sen(as(4 / 5) + ac(12 / 13)), sen(105), sen(180 - as(3 / 5) + as(5 / 13)), sen(60),
    [10 * sen(as(0.6) + 30), 0.01], sen(180 - as(12 / 13) + 180 + ac(3 / 5)), 1, sen(at(3 / 4) + 45), 65 * sen(ac(5 / 13) + ac(3 / 5)), 8 + 6.5 * sen(as(3 / 5) + ac(5 / 13))],
  'coseno-diferencia': [cos(as(3 / 5) + as(5 / 13)), cos(as(4 / 5) - as(8 / 17)), sen(as(12 / 13) - as(3 / 5)), cos(15), cos(60), sen(15), cos(105), cos(ac(8 / 17) - as(3 / 5)), sen(45),
    [cos(as(0.8) - 30), 0.01], cos(180 - as(4 / 5) - (360 - ac(5 / 13))), cos(60) - sen(30), 85 * cos(as(15 / 17) + as(4 / 5)), sen(75) - sen(15), cos(ac(-5 / 13) - ac(3 / 5))],
  'tangente-suma': [tan(at(1 / 4) + at(3 / 5)), tan(at(2) - at(3 / 4)), tan(75), tan(45), null, tan(15), tan(at(3) - at(1 / 2)), tan(as(3 / 5) + at(1 / 7)), tan(60),
    [tan(at(0.5) + at(0.5)), 0.01], tan(at(18 / 12) - at(12 / 12)), tan(45 - at(1 / 2)), 2, at(3) - at(1 / 2), tan(at(10 / 5) - at(4 / 5))],
  'tres-angulos': [tan(180 - 45 - at(2)), 6, tan(90 - at(1 / 3) - at(1 / 4)), 3 * Math.sqrt(3), tan(45) + tan(60) + tan(75), 180 - at(5 / 2) - at(7 / 3), tan(180 - at(1 / 2) - at(1 / 3)), tan(90 - at(1 / 4) - at(2 / 5)),
    tan(180 - at(2) - at(5)), 2 + 4 + tan(180 - at(2) - at(4)), 1, 6, tan(90 - at(1 / 2) - at(1 / 5)), sen(180 - at(1 / 5) - at(2 / 3)), 4 + 1 + tan(180 - at(4) - at(1))],
  'una-sola-onda': [Math.hypot(3, 4), barrido(g => 5 * sen(g) + 12 * cos(g)).mx, barrido(g => 8 * sen(g) + 15 * cos(g)).mn, barrido(g => sen(g) + cos(g)).mx, barrido(g => 2.4 * sen(g) + cos(g), 0, 90).mx,
    barrido(g => 3 * sen(g) + 4 * cos(g) + 2).mx, null, null, sen(barrido(g => 3 * sen(g) + 4 * cos(g)).xm), (() => { const b = barrido(g => 9 * sen(g) + 12 * cos(g)); return b.mx - b.mn; })(),
    barrido(g => 2 * sen(g) + 2 * Math.sqrt(3) * cos(g) - 1).mx, barrido(g => 7 * sen(g) - 24 * cos(g) + 30).mn, 6, barrido(g => 2.4 * sen(g) + 0.7 * cos(g), 0, 90).mx, barrido(g => sen(g) + cos(g), 0, 90).mn],
};
const TEXTO = { 'seno-suma': { 3: /No son iguales/ }, 'tangente-suma': { 4: /No existe/ }, 'una-sola-onda': { 6: /−10.*10/, 7: /2 sen\(x \+ 60°\)/ } };

test('ejemplos: cada respuesta sale del enunciado por otro camino; en nivel 3, una sola alternativa da ese valor', () => {
  let n = 0;
  for (const [id, esperados] of Object.entries(ESPERADO)) {
    const ejs = idea(id).ejemplos;
    assert.equal(ejs.length, 15);
    esperados.forEach((esp, k) => {
      const e = ejs[k], donde = `${id} ejemplo ${k + 1}`;
      if (esp === null) { assert.match(plano(e.respuesta), TEXTO[id][k], donde); return; }
      const [val, tol] = Array.isArray(esp) ? esp : [esp, 1e-4];
      const v = violeta(e.respuesta);
      assert.ok(v.length, `${donde}: la respuesta no lleva violeta`);
      assert.ok(cerca(num(v[v.length - 1]), val, tol), `${donde}: «${v[v.length - 1]}» y se esperaba ${val}`);
      if (e.alternativas) {
        const dan = e.alternativas.filter(a => cerca(num(a), val, 1e-4));
        assert.equal(dan.length, 1, `${donde}: ${dan.length} alternativas dan ${val}`);
        const m = /^([A-E]):/.exec(plano(e.respuesta));
        if (m) assert.equal(e.alternativas['ABCDE'.indexOf(m[1])], dan[0], `${donde}: la letra no es la de su valor`);
        // Ningún distractor a menos del 2 % de la correcta.
        for (const a of e.alternativas) if (a !== dan[0] && Number.isFinite(num(a)) && val !== 0) assert.ok(Math.abs(num(a) - val) > 0.02 * Math.abs(val), `${donde}: «${a}» está a menos del 2 %`);
      }
      n++;
    });
  }
  assert.ok(n >= 70);
});
test('las cuentas de las tres tangentes: 1, 2 y 3 son los ángulos de un triángulo', () => assert.ok(cerca(at(1) + at(2) + at(3), 180)));

test('«Ahora tú»: en 400 semillas por idea, el juez halla una sola opción que cumple, y es la marcada', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), preg = plano(c.pregunta), j = juez(preg);
    assert.ok(j, `${i.id} semilla ${s}: el juez no sabe leer «${preg}»`);
    const ok = c.opciones.filter(o => j(o.texto));
    assert.equal(ok.length, 1, `${i.id} semilla ${s}: ${preg} → ${c.opciones.map(o => o.texto).join(' ; ')}`);
    assert.ok(ok[0].correcta, `${i.id} semilla ${s}: la que cumple no es la marcada (${preg})`);
    assert.ok(c.opciones.length >= 4 && c.datos.length >= 1, `${i.id} semilla ${s}`);
    // Dos opciones nunca valen lo mismo.
    const vals = c.opciones.map(o => num(o.texto)).filter(Number.isFinite);
    for (let a = 0; a < vals.length; a++) for (let b = a + 1; b < vals.length; b++) assert.ok(!cerca(vals[a], vals[b], 1e-9), `${i.id} semilla ${s}: dos opciones iguales`);
  }
});

test('«Así se resuelve»: la respuesta sale del enunciado (12 semillas por idea) y no repite «Ahora tú»', () => {
  for (const i of def.ideas) {
    const deAhora = new Set(); for (let s = 0; s < 40; s++) deAhora.add(plano(i.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 12; s++) {
      const r = i.resuelve.generar(s), en = plano(r.enunciado), j = juez(en);
      assert.ok(j, `${i.id} resuelve ${s}: el juez no sabe leer «${en}»`);
      const v = violeta(r.respuesta);
      assert.ok(j(v.length > 1 ? v.join(' y ') : v[0]), `${i.id} resuelve ${s}: ${en} → ${v.join(' ')}`);
      assert.ok(!deAhora.has(en), `${i.id} resuelve ${s}: repite un caso de «Ahora tú»`);
    }
  }
});

test('las misiones se logran donde dicen, y no al abrir', () => {
  const m = id => idea(id).juega.mision.logrado;
  assert.ok(m('seno-suma')({ a: 50, b: 40 }) && !m('seno-suma')({ a: 20, b: 20 }));
  assert.ok(m('coseno-diferencia')({ a: 40, b: 40, s: 'regresa' }) && !m('coseno-diferencia')({ a: 40, b: 40, s: 'avanza' }));
  assert.ok(m('tangente-suma')({ a: 15, b: 30 }) && !m('tangente-suma')({ a: 10, b: 15 }));
  assert.ok(m('tres-angulos')({ A: 60, B: 60 }) && !m('tres-angulos')({ A: 50, B: 70 }));
  assert.ok(m('una-sola-onda')({ x: 30 }) && !m('una-sola-onda')({ x: 10 }));
  assert.ok(cerca(2 * sen(30), 1) && cerca(1.5 * cos(30), 1.3, 0.005) && cerca(sen(50) + sen(40), 1.41, 0.005));
});

test('las predicciones: la correcta sale por otro camino', () => {
  assert.ok(cerca(sen(120), sen(60)) && cerca(sen(60), 0.87, 0.005));
  assert.ok(cerca(cos(60) * cos(30) - sen(60) * sen(30), 0) && cerca(sen(60) * cos(30) - cos(60) * sen(30), 0.5));
  assert.ok(Math.abs(cos(60 + 30)) < 1e-12);
  assert.ok(cerca(tan(180 - at(2) - at(3)), 1));
  assert.ok(cerca(barrido(g => 2 * sen(g) + 1.5 * cos(g), 0, 90).mx, 2.5) && 2.5 > 2.4);
});

test('«En el mundo»: las cuentas de cada hecho', () => {
  assert.ok(cerca(0.6 * 0.96 + 0.8 * 0.28, 0.8));
  assert.ok(cerca(cos(45 - 15), 0.87, 0.005) && cerca(cos(39), 0.78, 0.005) && cerca(15.5 + 23.44, 39, 0.1));
  assert.ok(cerca(tan(at(4 / 2) - at(1 / 2)), 3 / 4));
  assert.ok(cerca(at(1 / 2) + at(1 / 5) + at(1 / 8), 45) && cerca(tan(at(1 / 2) + at(1 / 5)), 7 / 9));
  assert.ok(Math.abs(Math.hypot(236, 58) - 243) < 0.5 && Math.abs(Math.hypot(200, 60) - 209) < 0.5);
});

test('colores de la rama: sin verde; los ángulos, en carmín', () => {
  const src = require('node:fs').readFileSync(require.resolve('./arcos-compuestos.js'), 'utf8');
  assert.ok(!/'c-d'|color: 'd'|c: 'd'/.test(src));
  assert.match(src, /AL = dH\('α'\), BE = dH\('β'\)/);
});

test('la letra correcta de nivel 3 está repartida: cada letra, a lo sumo 40 %, y ninguna falta', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3)) { const m = /^([A-E]):/.exec(plano(e.respuesta)); if (m) cuenta[m[1]] = (cuenta[m[1]] || 0) + 1; }
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
  for (const L of 'ABCDE') assert.ok(cuenta[L] >= 1 && cuenta[L] / total <= 0.4, `${L}: ${cuenta[L]} de ${total}`);
});

test('nada roto en lo que se ve: sin undefined, NaN, «**», «_» ni «^» crudos', () => {
  const textos = [];
  for (const i of def.ideas) {
    textos.push(JSON.stringify([i.lee, i.predice, i.mira.pasos, i.regla.texto, i.regla.ecuacion, i.mundo, i.ejemplos.map(e => [e.enunciado, e.datos, e.solucion, e.respuesta, e.alternativas])]));
    for (let s = 0; s < 60; s++) textos.push(JSON.stringify(i.ahoraTu.generar(s)), JSON.stringify(i.resuelve.generar(s)));
  }
  for (const t of textos) assert.ok(!/undefined|NaN|Infinity|\[object|\*\*|\^|[a-zα-ω]_[a-z]/.test(t), t.match(/.{30}(undefined|NaN|Infinity|\[object|\*\*|\^|[a-zα-ω]_[a-z]).{30}/)?.[0]);
});

test('el dibujo y la ecuación de cada regla son del mismo caso', () => {
  assert.match(plano(idea('seno-suma').regla.ecuacion), /sen 75° = sen\(45° \+ 30°\)/);
  assert.match(idea('seno-suma').regla.dibujo.datos.alt, /75°/);
  assert.match(plano(idea('coseno-diferencia').regla.ecuacion), /cos 105°/);
  assert.match(idea('coseno-diferencia').regla.dibujo.datos.alt, /105°/);
  assert.match(idea('tangente-suma').regla.dibujo.datos.alt, /1\/2 y 1\/3/);
  assert.match(idea('tres-angulos').regla.dibujo.datos.alt, /tan A = 2, tan B = 3/);
});

test('prueba del curso: aco-01 y aco-02 están en la reserva y no aparecen en la unidad', () => {
  const p = require('../../../catalogo/pruebas/trigonometria.json');
  const items = (p.reserva || []).filter(it => it.par === 'aco-01' || it.par === 'aco-02');
  assert.equal(items.length, 2);
  const vistos = new Set();
  for (const i of def.ideas) { for (const e of i.ejemplos) vistos.add(plano(e.enunciado)); for (let s = 0; s < 400; s++) vistos.add(plano(i.ahoraTu.generar(s).pregunta)); for (let s = 0; s < 12; s++) vistos.add(plano(i.resuelve.generar(s).enunciado)); }
  for (const it of items) for (const v of ['A', 'B']) assert.ok(!vistos.has(it[v].enunciado), `${it.par} ${v} sale en la unidad`);
});
