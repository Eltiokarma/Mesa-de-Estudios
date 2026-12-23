// Pruebas de la mesa 3D «La vela y sus imágenes» de fisica.optica-geometrica (Mesa 3.0, 17 dic 2026). El formato, los
// topes y los retos los revisa contenido/teoria/teoria.test.js; aquí, que la mesa va primera sin tocar las otras, que lee
// los números del motor (nucleo/optica3d.js) y que sus casos son variados.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./optica-geometrica.js');
const O = require('../../../nucleo/optica3d.js');

const mesa = D.laboratorio[0];
const base = { caso: 'proyector', o: 15, f: 10, th: '60', t: 100 };

test('la mesa 3D va primera y las mesas de antes conservan su id', () => {
  assert.equal(mesa.id, 'vela-imagenes');
  assert.equal(mesa.pieza, 'fis-optica-3d');
  assert.deepEqual(D.laboratorio.slice(1).map(m => m.id), ['frontera-libre', 'banco-libre', 'fabricante']);
  assert.ok(D.laboratorioIdeas['vela-imagenes'].length >= 1);
  assert.ok(D.requiere.includes('/nucleo/optica3d.js') && D.requiere.indexOf('/nucleo/optica3d.js') < D.requiere.indexOf('/nucleo/kit/piezas/fis-optica-3d.js'));
});

test('cada caso del control lleva sus valores al motor y la lectura dice su imagen', () => {
  const casos = mesa.controles.find(c => c.id === 'caso').opciones.map(x => x.valor);
  assert.ok(casos.length >= 8);
  const txt = l => l.map(x => (typeof x === 'string' ? x : x.t || (x.sub ? x.sub.map(y => (typeof y === 'string' ? y : y.t)).join('') : ''))).join('');
  for (const caso of casos) {
    const c = O.CASOS[caso], v = { caso, o: c.o, f: c.f || 10, th: String(c.th || 60), t: 100 }, e = O.escena({ caso, o: v.o, f: v.f, th: c.th || 60 });
    const d = mesa.dibujo(v).datos, l = txt(mesa.lectura(v));
    assert.equal(d.esc.img.i, e.img.i, caso);
    assert.equal(d.av.formada, true, `${caso}: con t = 100 la imagen ya se formó`);
    if (e.elem === 'dos') assert.ok(l.includes(`${e.n} imágenes`), l);
    else if (e.elem === 'agua') assert.match(l, /profundidad/);
    else assert.ok(l.includes(e.img.real ? 'real' : e.elem === 'plano' ? 'detrás' : 'virtual'), `${caso}: ${l}`);
  }
});

test('la vela en el foco: sin imagen, la lectura lo dice', () => {
  const v = Object.assign({}, base, { caso: 'concavo', o: 10 });
  assert.match(mesa.lectura(v).join(''), /foco/);
  assert.equal(mesa.dibujo(v).datos.esc.img.enFoco, true);
});

test('los retos se cumplen con sus testigos y no al abrir', () => {
  for (const inv of mesa.invitaciones) {
    assert.ok(inv.testigo, inv.texto);
    const t = inv.testigo;
    assert.equal(inv.logrado(t[t.length - 1], t), true, inv.texto);
    assert.equal(inv.logrado(base, [base]), false, inv.texto);
  }
});

// ---- Etapa 19 (23 dic): la teoría rehecha. Las cuentas se rehacen aquí con fórmulas escritas de nuevo; las imágenes,
// también con los motores de plantillas/optica-lente-delgada y plantillas/optica-espejo-esferico.
const Kit = require('../../../nucleo/kit/kit.js');
require('../../../nucleo/kit/piezas/fis-optica.js');
const Lente = require('../../../plantillas/optica-lente-delgada/motor.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object'
  ? (x.t !== undefined ? String(x.t) : x.sub ? x.sub.map(plano).join('') : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.negrita ? plano(x.negrita) : '') : String(x ?? ''));
const IDS = ['snell', 'reflexion-total', 'espejo-plano', 'espejo-concavo', 'lente-delgada', 'fabricante'];
const idea = id => D.ideas.find(i => i.id === id);
const fmt = x => String(Math.round(x * 100) / 100).replace('-', '−').replace('.', ',');
const img = (fv, d) => (fv * d) / (d - fv);

test('las seis ideas conservan sus ids y su orden, y las mesas siguen nombrándolas', () => {
  assert.deepEqual(D.ideas.map(i => i.id), IDS);
  for (const ids of Object.values(D.laboratorioIdeas)) for (const i of ids) assert.ok(IDS.includes(i), i);
  assert.equal(D.version, '0.2.0');
  assert.equal(D.calidad, undefined, 'la calidad 2 la pone Gerson');
  assert.ok(D.requiere.includes('/nucleo/kit/piezas/fis-optica.js'));
});

test('ejemplos: cada respuesta coincide con la cuenta rehecha aparte', () => {
  const esperado = {
    snell: null, 'reflexion-total': null,
    'espejo-plano': ['60 cm', '3 m', '1,6 m', 'No', 'izquierda', '0,85 m', '0,80 m', '2 m/s', '40 cm', '3 imágenes', 'B', 'E', 'C', 'A', 'D'],
    'espejo-concavo': [fmt(30 / 2), fmt(-40 / 2), fmt(img(10, 30)), '−0,5', fmt(img(12, 24)), fmt(img(20, 10)), fmt(img(-30, 60)), fmt(img(10, 15) / -15 * 3),
      fmt(1 / (1 / 12 - 1 / 36)), fmt(2 / (1 / 40 + 1 / 10)), 'E', 'C', 'D', 'B', 'A'],
    'lente-delgada': [fmt(img(10, 12)), '−5', fmt(img(10, 5)), fmt(img(-20, 20)), 'Divergente', fmt(img(5, 30)), fmt(1 / (1 / 30 + 1 / 60)), fmt(img(15, 30) + 30),
      fmt(-img(10, 14) / 14 * 4), fmt(12 * (1 - 1 / 3)), 'A', 'D', 'B', 'C', 'E'],
    fabricante: ['2 D', '4 D', '−0,5 m', '20 cm', '20 cm', '5 D', '−20 cm', '0,5 m', fmt(1 / (0.2 * 2 / 20)), '4 D', 'C', 'E', 'A', 'D', 'B'],
  };
  for (const [id, lista] of Object.entries(esperado)) {
    const ej = idea(id).ejemplos;
    assert.equal(ej.length, 15, id);
    if (!lista) continue;
    lista.forEach((e, k) => assert.ok(plano(ej[k].respuesta).includes(e), `${id} ejemplo ${k + 1}: «${plano(ej[k].respuesta)}» sin «${e}»`));
  }
  // Las letras del nivel 3 se reparten en cada idea.
  for (const i of D.ideas) {
    const letras = i.ejemplos.filter(e => e.nivel === 3).map(e => plano(e.respuesta)[0]);
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E'], i.id);
  }
});

test('Snell y el ángulo crítico: el juego y su lectura salen de n₁ · sen θ₁ = n₂ · sen θ₂', () => {
  const j = idea('snell').juega, medio = j.controles.find(c => c.opciones);
  for (const op of medio ? medio.opciones : [{ valor: undefined }]) for (let a = 10; a <= 80; a += 5) {
    const v = { a, [medio ? medio.id : 'm']: op.valor }, l = plano(j.lectura(v));
    const m = /sen ([\d,]+)° = ([\d/,]+) · sen ([\d,]+)°/.exec(l);
    assert.ok(m, l);
    const n = m[2].includes('/') ? m[2].split('/').reduce((p, q) => +p / +q) : +m[2].replace(',', '.');
    const b = Math.asin(Math.sin(a * Math.PI / 180) / n) * 180 / Math.PI;
    assert.ok(Math.abs(b - +m[3].replace(',', '.')) < 0.051, `${l}: ${b}`);
  }
  assert.equal(j.mision.logrado({ a: Math.round(Math.asin(4 / 3 * 0.5) * 180 / Math.PI), [medio.id]: medio.opciones[0].valor }), true);
});

test('el banco: la imagen dibujada está donde la pone 1/f = 1/dₒ + 1/dᵢ, con el motor de la lente', () => {
  const vela = (fig, k) => fig.datos.velas[k];
  for (let d = 13; d <= 35; d++) {
    const fig = idea('lente-delgada').juega.dibujo({ d }), im = Lente.imagen(d, 10, 1), v = vela(fig, 1);
    if (!v) continue;
    assert.ok(Math.abs(v.x - im.i) < 1e-9 && Math.abs(v.alto - im.m * 6) < 1e-9, `lente d = ${d}`);
    assert.equal(v.imagen, true);
  }
  for (let d = 14; d <= 40; d++) {
    const v = vela(idea('espejo-concavo').juega.dibujo({ d }), 1);
    if (!v) continue;
    assert.ok(Math.abs(-v.x - img(10, d)) < 1e-9, `espejo d = ${d}: la imagen real va delante`);
  }
  const p = vela(idea('espejo-plano').juega.dibujo({ d: 8 }), 1);
  assert.equal(p.x, 8); assert.equal(p.alto, 6);
  assert.equal(idea('espejo-plano').juega.mision.logrado({ d: 8 }), true);
  assert.equal(idea('espejo-concavo').juega.mision.logrado({ d: 20 }), true);
  assert.equal(idea('lente-delgada').juega.mision.logrado({ d: 15 }), true);
  assert.ok(Math.abs(img(10, 15) - 30) < 1e-9);
  assert.equal(idea('fabricante').juega.mision.logrado({ R: 20, n: 1.5 }), true);
  assert.ok(Math.abs(1 / (0.5 * 2 / 20) - 20) < 1e-9);
});

test('Predice: la figura no trae la respuesta y lo revelado sale de la cuenta', () => {
  // Idea 4: el espejo más curvo (f = 5 cm) con la vela quieta a 20 cm: imagen real a 20/3 cm y de un tercio.
  const r4 = idea('espejo-concavo').predice.revelar.datos.velas[1];
  assert.ok(Math.abs(-r4.x - 20 / 3) < 1e-9 && Math.abs(r4.alto + 5 / 3) < 1e-9);
  // Idea 6: la lupa de f = 10 cm (R = 10 cm, n = 1,5) en agua de índice 4/3 junta la luz a 40 cm.
  const f6 = 1 / ((1.5 / (4 / 3) - 1) * (2 / 10));
  assert.ok(Math.abs(f6 - 40) < 1e-9);
  assert.ok(Math.abs(idea('fabricante').predice.revelar.datos.puntos[0].x - 40) < 1e-9);
  for (const i of D.ideas) {
    const buena = i.predice.opciones.filter(o => o.correcta);
    assert.equal(buena.length, 1, i.id);
    const svg = Kit.piezas['fis-optica'].dibujar(i.predice.dibujo.datos, {});
    assert.ok(!svg.includes(plano(buena[0].texto)), `${i.id}: la figura escribe la respuesta`);
    for (const o of i.predice.opciones.filter(x => !x.correcta)) assert.ok(o.siFuera && !/fácil|obvio|simplemente|solo tienes que/i.test(o.siFuera), `${i.id}: ${o.id}`);
  }
});

test('Ahora tú: 400 semillas con cuatro opciones distintas, una correcta, y la correcta no es siempre la más larga', () => {
  for (const i of D.ideas) {
    let larga = 0;
    for (let s = 0; s < 400; s++) {
      const c = i.ahoraTu.generar(s), ops = c.opciones;
      assert.equal(ops.length, 4, `${i.id}/${s}`);
      assert.equal(ops.filter(o => o.correcta).length, 1);
      assert.equal(new Set(ops.map(o => plano(o.texto))).size, 4);
      const t = plano([c.pregunta, c.datos, ops.map(o => [o.texto, o.siFuera]), c.solucion.texto, c.solucion.ecuacion]);
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(t), `${i.id}/${s}: ${t.slice(0, 80)}`);
      const lmax = Math.max(...ops.map(o => plano(o.texto).length));
      if (plano(ops.find(o => o.correcta).texto).length === lmax) larga++;
    }
    assert.ok(larga < 400, `${i.id}: la correcta es siempre la más larga`);
  }
});

test('colores: un color por función, sin verde en la teoría rehecha', () => {
  const vistos = new Map();
  const mirar = x => { if (Array.isArray(x)) x.forEach(mirar); else if (x && typeof x === 'object') {
    if (x.v && typeof x.t === 'string' && /^[θdfP]$/.test(x.t)) { if (!vistos.has(x.t)) vistos.set(x.t, new Set()); vistos.get(x.t).add(x.v); }
    Object.values(x).forEach(mirar); } };
  for (const i of D.ideas) mirar([i.lee, i.ejemplos, i.predice, i.mira.pasos, i.regla, i.juega.leyenda, [0, 1, 2].map(s => [i.resuelve.generar(s), i.ahoraTu.generar(s)])]);
  assert.deepEqual([...vistos.get('d')].sort(), ['c-f', 'c-o'], 'dₒ naranja y dᵢ violeta');
  assert.deepEqual([...vistos.get('f')], ['c-i']);
  assert.deepEqual([...vistos.get('P')], ['c-f']);
  assert.deepEqual([...vistos.get('θ')].sort(), ['c-h', 'c-i', 'c-o']);
  const todo = JSON.stringify(D.ideas.map(i => [i.lee, i.ejemplos, i.predice, i.mira, i.regla]));
  assert.ok(!/c-d"/.test(todo), 'sin verde');
});
