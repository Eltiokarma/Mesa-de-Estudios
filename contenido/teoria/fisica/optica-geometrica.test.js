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
  assert.equal(D.calidad, 2, 'calidad 2 tras la segunda auditoría (23 dic)');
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

// ---- Cierre delegado (auditoría y lector en frío, 23 dic). Cada prueba falla con la versión de antes. ----
const COLA = { 'reflexion-total': 'ahoraTu' };
const datosDe = fig => (fig && fig.datos) || fig;

test('ángulo crítico: el medio de afuera se nombra con su índice y la respuesta sale de ese índice', () => {
  const nDe = t => (t === '5/3' ? 5 / 3 : t === '4/3' ? 4 / 3 : t === '√2' ? Math.SQRT2 : +t.replace(',', '.'));
  let vistos = 0;
  for (let s = 0; s < 400; s++) {
    const c = idea('reflexion-total')[COLA['reflexion-total']].generar(s), p = plano(c.pregunta);
    const m = /índice (\S+) hacia (el aire|el agua \(n = 4\/3\)|un plástico de índice (\S+))\. ¿Cuál es su ángulo crítico/.exec(p);
    if (!m) continue;
    vistos++;
    const n1 = nDe(m[1]), n2 = m[2] === 'el aire' ? 1 : m[3] ? nDe(m[3]) : 4 / 3;
    const bien = Math.asin(n2 / n1) * 180 / Math.PI, t = plano(c.opciones.find(o => o.correcta).texto);
    assert.ok(Math.abs(bien - parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.'))) < 0.5, `${p} → ${t}, debía ser ${bien.toFixed(1)}°`);
  }
  assert.ok(vistos > 50);
});

test('Ahora tú: ninguna opción repite el número de otra, ni con «unos» ni con «≈»', () => {
  const num = t => { const m = t.replace(/\s/g, '').replace(/−/g, '-').match(/-?\d+(?:,\d+)?/g); return m ? +m[m.length - 1].replace(',', '.') : null; };
  for (const i of D.ideas) for (let s = 0; s < 400; s++) {
    const vs = i.ahoraTu.generar(s).opciones.map(o => num(plano(o.texto))).filter(v => v !== null);
    for (let a = 0; a < vs.length; a++) for (let b = a + 1; b < vs.length; b++)
      assert.ok(Math.abs(vs[a] - vs[b]) > 0.02 * Math.max(Math.abs(vs[a]), 1e-9), `${i.id}/${s}: ${vs}`);
  }
});

test('ejemplos con pregunta en la figura: no dibujan rayos que se crucen en la respuesta ni la imagen', () => {
  for (const id of ['espejo-concavo', 'lente-delgada', 'fabricante']) for (const e of idea(id).ejemplos) {
    const d = datosDe(e.figura);
    if (!d || !JSON.stringify(d).includes('?')) continue;
    assert.ok(!(d.velas || []).some(v => v.imagen), `${id}: «${e.titulo}» dibuja la imagen`);
    for (const l of d.lineas || []) assert.ok(l.puntos.every(p => Math.abs(p[1]) < 1e-9) || l.puntos.every(p => p[0] <= 0.01),
      `${id}: «${e.titulo}» tiene un rayo después del espejo o la lente`);
    assert.ok((d.flechas || []).length === 1 && !(d.textos || []).some(t => t.t.includes('?')), `${id}: «${e.titulo}»: la pregunta va en su flecha, no flotando`);
  }
});

test('imagen real con trazo continuo y virtual punteada, en toda la unidad', () => {
  const velas = [];
  for (const i of D.ideas.slice(2, 5)) {
    const ctl = i.juega.controles.find(c => c.id === 'd');
    for (let d = ctl.min; d <= ctl.max; d += ctl.paso || 1) velas.push(...(i.juega.dibujo({ d }).datos.velas || []).filter(v => v.imagen).map(v => [v, i.id, d]));
    for (const p of i.mira.datos.pasos) velas.push(...(p.velas || []).filter(v => v.imagen).map(v => [v, i.id, 'mira']));
  }
  for (const [v, id, d] of velas) {
    const real = id === 'espejo-concavo' ? v.x < 0 : id === 'lente-delgada' ? v.x > 0 : false;
    assert.equal(!!v.real, real, `${id} ${d}`);
    const svg = Kit.piezas['fis-optica'].dibujar({ vista: { x0: -50, x1: 50, y0: -30, y1: 30 }, velas: [v] }, {});
    assert.ok(svg.includes(`data-imagen="${real ? 'real' : 'virtual'}"`));
  }
  assert.ok(velas.some(x => x[0].real) && velas.some(x => !x[0].real));
});

test('espejo plano: los rayos no bajan del piso ni cruzan la vela, el espejo se apoya en el piso y el ojo está', () => {
  for (let d = 2; d <= 14; d++) {
    const g = idea('espejo-plano').juega.dibujo({ d }).datos, e = g.espejos[0];
    assert.ok(Math.abs(e.y - e.alto / 2) < 1e-9, `d = ${d}: el espejo sigue bajo el piso`);
    for (const l of g.lineas) for (const p of l.puntos) assert.ok(p[1] >= -1e-9, `d = ${d}: un rayo baja del piso`);
    // Ningún rayo pasa por la vela (x = −d, de 0 a su alto) salvo por la punta de la llama.
    const h = g.velas[0].alto;
    for (const l of g.lineas.filter(x => !x.punteada && !x.puntos.every(q => Math.abs(q[1]) < 1e-9))) for (let k = 1; k < l.puntos.length; k++) {
      const [a, b] = [l.puntos[k - 1], l.puntos[k]];
      if ((a[0] + d) * (b[0] + d) >= 0) continue;
      const y = a[1] + (b[1] - a[1]) * (-d - a[0]) / (b[0] - a[0]);
      assert.ok(y > h - 1e-6, `d = ${d}: un rayo cruza la vela a la altura ${y}`);
    }
    if (d <= 8) assert.equal(g.ojos.length, 1, `d = ${d}: «tu ojo» sin ojo`);
  }
});

test('la linterna y el láser quedan dentro de su medio a cualquier ángulo', () => {
  for (const id of ['snell', 'reflexion-total']) for (let a = 5; a <= 85; a += 5) {
    const g = idea(id).juega.dibujo({ a, m: idea(id).juega.controles.find(c => c.opciones)?.opciones[0].valor }).datos;
    const fuente = (g.linternas || g.lasers)[0], largo = g.linternas ? 2.9 : 3.2, ang = fuente.ang * Math.PI / 180;
    const cola = [fuente.x - largo * Math.cos(ang), fuente.y - largo * Math.sin(ang)], agua = g.medios[0];
    for (const [x, y] of [[fuente.x, fuente.y], cola]) {
      assert.ok(Math.sign(y) === Math.sign(fuente.y) || Math.abs(y) < 1e-9, `${id} a = ${a}: la fuente cruza la superficie`);
      if (y < 0) assert.ok(y > agua.y0, `${id} a = ${a}: la linterna atraviesa el fondo`);
    }
  }
});

// Guarda (no es corrección): la vista ya era la misma. Lo que ve el lector sale del tamaño con que la app muestra cada
// pantalla (app/estilos.css, cuenta B); queda anotado en rutinas/frio/fisica.optica-geometrica.md.
test('fabricante: Lee y Juega usan la misma vista, y un foco mayor se dibuja más largo', () => {
  const j = idea('fabricante').juega, cota = v => j.dibujo(v).datos.cotas[0];
  const lee = idea('fabricante').lee.tarjetas.map(b => b.dibujo).filter(Boolean).map(datosDe);
  for (const l of lee) assert.deepEqual(l.vista, j.dibujo({ R: 20, n: 1.5 }).datos.vista);
  const largo = c => Math.abs(c.a[0] - c.de[0]);
  assert.ok(largo(cota({ R: 30, n: 1.6 })) > largo(cota({ R: 20, n: 1.5 })), 'f = 25 cm se dibuja más corto que f = 20 cm');
  // Segunda auditoría (23 dic): la app achica la figura fija de «Juega» en celular, así que la escala se lee en una regla
  // con marcas cada 10 cm, de 0 a 50 cm, que va en «Lee», «Juega», «Mira» y la regla (no en los ejemplos con pregunta).
  const marcas = d => d.textos.map(t => t.t).filter(t => /^\d+( cm)?$/.test(t));
  for (const d of [...lee, j.dibujo({ R: 30, n: 1.6 }).datos, j.dibujo({ R: 40, n: 1.4 }).datos, datosDe(idea('fabricante').regla.dibujo)]) assert.deepEqual(marcas(d), ['0', '10', '20', '30', '40', '50 cm']);
  const foco = j.dibujo({ R: 30, n: 1.6 }).datos.puntos[0];
  assert.ok(Math.abs(foco.x - 25) < 1e-9, 'el foco cae sobre la marca de 25 cm de la regla (la lente está en 0)');
  for (const e of idea('fabricante').ejemplos.filter(x => x.figura || x.dibujo)) assert.deepEqual(marcas(datosDe(e.figura || e.dibujo)), []);
});

test('Datos: la idea 4 no habla de lentes y el espejo plano no da la respuesta', () => {
  const c = idea('espejo-concavo');
  const todos = [...c.ejemplos.map(e => e.datos), ...[0, 1, 2, 3, 4, 5].map(s => [c.resuelve.generar(s).datos, c.ahoraTu.generar(s).datos])];
  assert.ok(!/lente/i.test(plano(todos)), 'los Datos del espejo nombran lentes');
  const p = idea('espejo-plano');
  for (let s = 0; s < 30; s++) assert.ok(!/debe medir la mitad|mismo tamaño que el objeto/.test(plano(p.ahoraTu.generar(s).datos)), `plano ${s}`);
  for (const e of p.ejemplos) assert.ok(!/debe medir la mitad|mismo tamaño que el objeto/.test(plano(e.datos)), e.titulo);
});

test('Predice 4: antes de responder, el dibujo es el caso viejo, tenue y marcado, con la pregunta', () => {
  const d = idea('espejo-concavo').predice.dibujo.datos, t = plano((d.textos || []).map(x => x.t));
  assert.ok(/antes: f = 10 cm/.test(t) && /\?/.test(t), t);
  assert.ok(d.velas.filter(v => v.imagen).every(v => v.tenue));
});

// Segunda auditoría (23 dic): las mesas usan los colores de la teoría (regla 4): dₒ naranja, dᵢ violeta, f turquesa,
// θc carmín. El θ entre dos espejos es otra magnitud y va en verde, que la teoría no usa.
test('laboratorio: las mesas pintan cada magnitud con el color de la teoría', () => {
  const color = (m, id) => D.laboratorio.find(x => x.id === m).controles.find(c => c.id === id).color;
  assert.equal(color('vela-imagenes', 'o'), 'c-o');
  assert.equal(color('vela-imagenes', 'f'), 'c-i');
  assert.equal(color('vela-imagenes', 'th'), 'c-d');
  assert.equal(color('banco-libre', 'd'), 'c-o');
  assert.equal(color('banco-libre', 'f'), 'c-i');
  const vistos = new Map();
  const mirar = x => { if (Array.isArray(x)) x.forEach(mirar); else if (x && typeof x === 'object') {
    if (x.sub && x.sub[0] && x.sub[0].v) { vistos.set(`${x.sub[0].t}${x.sub[1]}`, x.sub[0].v); return; }
    if (x.v && typeof x.t === 'string') vistos.set(x.t, x.v);
    Object.values(x).forEach(mirar); } };
  const banco = D.laboratorio.find(x => x.id === 'banco-libre'), frontera = D.laboratorio.find(x => x.id === 'frontera-libre');
  mirar(banco.lectura({ e: 'lente+', f: 10, d: 25, h: 2 }));
  mirar(frontera.lectura({ a: 50, m1: 'vidrio', m2: 'aire' }));
  mirar(mesa.lectura({ caso: 'proyector', o: 15, f: 10, th: '60', t: 100 }));
  mirar(mesa.lectura({ caso: 'dos', o: 12, f: 10, th: '60', t: 100 }));
  assert.deepEqual(Object.fromEntries(vistos), { 'do': 'c-o', 'di': 'c-f', 'θ1': 'c-o', 'θc': 'c-h', 'θ': 'c-d' });
  require('../../../nucleo/kit/piezas/fis-banco-optico.js');
  assert.deepEqual(banco.dibujo({ e: 'lente+', f: 10, d: 25, h: 2 }).datos.colores, { o: 'o', i: 'f', f: 'i', r: 'tinta' });
});

// Segunda auditoría (23 dic), regla 3: la mesa de las ideas 1 y 2 no abre mostrando la reflexión total (la respuesta del
// Predice de la idea 2); el alumno la encuentra al cambiar los medios.
test('laboratorio: «Dos medios a elección» abre con un rayo que pasa, no en reflexión total', () => {
  const m = D.laboratorio.find(x => x.id === 'frontera-libre');
  const ini = Object.fromEntries(m.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
  assert.deepEqual(ini, { a: 50, m1: 'aire', m2: 'agua' });
  const l = JSON.stringify(m.lectura(ini));
  assert.ok(!/reflexión total/.test(l), l);
});

// Segunda auditoría (23 dic): en la mesa «Curvatura, índice y foco», la «F» quedaba encima de «f = 20 cm» y un rayo
// cruzaba la otra «F». La mesa usa ahora el dibujo de la teoría; esta prueba recorre todos los valores de sus controles.
test('laboratorio: en «Curvatura, índice y foco» ningún rótulo se encima con otro ni lo cruza un rayo', () => {
  const mesa = D.laboratorio.find(x => x.id === 'fabricante'), [cR, cN] = ['R', 'n'].map(id => mesa.controles.find(c => c.id === id));
  assert.equal(mesa.pieza, 'fis-optica');
  let casos = 0;
  for (let R = cR.min; R <= cR.max + 1e-9; R += cR.paso) for (let k = 0; cN.min + k * cN.paso <= cN.max + 1e-9; k++) {
    const n = +(cN.min + k * cN.paso).toFixed(1), fig = mesa.dibujo({ R, n }), d = fig.datos, v = d.vista, fv = R / (2 * (n - 1)), donde = `R = ${R}, n = ${n}`;
    casos++;
    assert.equal(fig.pieza || mesa.pieza, 'fis-optica', donde);
    const esc = Math.min(308 / (v.x1 - v.x0), 218 / (v.y1 - v.y0));   // px por cm, la de la pieza
    assert.ok(!d.textos.some(t => t.t === 'F'), `${donde}: el foco se nombra una sola vez, con la cota de f`);
    assert.equal(d.cotas.length, 1, donde);
    const cota = d.cotas[0];
    assert.match(cota.texto, /^f = [\d,]+ cm$/, donde);
    assert.ok(Math.abs(cota.a[0] - fv) < 1e-9 && cota.de[0] === 0, `${donde}: la cota va de la lente al foco`);
    // Cajas de los rótulos, en cm: los textos sueltos (n, R, marcas de la regla) y el de la cota, que va debajo de su línea.
    const caja = (x, y, t, ancla, tam = 13) => { const w = t.length * tam * 0.6 / esc, h = tam / esc, x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
      return { t, x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 }; };
    const cajas = d.textos.map(t => caja(t.x, t.y, t.t, t.ancla, t.tam));
    cajas.push(cota.ancla === 'start' ? caja(0, cota.de[1] - 14 / esc, cota.texto, 'start') : caja(fv / 2, cota.de[1] - 14 / esc, cota.texto, 'middle'));
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, `${donde}: «${a.t}» se encima con «${b.t}»`);
    }
    // Los rayos (trazos gruesos) no pasan por ninguna caja ni por la línea de la cota; se muestrean cada 0,25 cm.
    for (const l of d.lineas.filter(x => (x.grosor || 0) >= 1.5)) for (let s = 0; s + 1 < l.puntos.length; s++) {
      const [p, q] = [l.puntos[s], l.puntos[s + 1]], pasos = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25));
      for (let u = 0; u <= pasos; u++) {
        const x = p[0] + (q[0] - p[0]) * u / pasos, y = p[1] + (q[1] - p[1]) * u / pasos;
        for (const c of cajas) assert.ok(!(x > c.x0 && x < c.x1 && y > c.y0 && y < c.y1), `${donde}: un rayo cruza «${c.t}»`);
        assert.ok(y > cota.de[1] + 0.5, `${donde}: un rayo baja hasta la cota de f`);
      }
    }
    for (const c of cajas) assert.ok(c.x0 >= v.x0 && c.x1 <= v.x1 && c.y0 >= v.y0 && c.y1 <= v.y1, `${donde}: «${c.t}» se sale del marco`);
  }
  assert.equal(casos, 20);
});

// Segunda auditoría (23 dic): el motor 3D usaba n = 1,33 y la mesa leía 24,1 cm para una moneda a 32 cm, mientras la
// teoría y el reto dicen «3/4 de su hondura». El agua vale 4/3 en toda la unidad, también en «Dos medios a elección».
test('laboratorio: el agua vale 4/3 en las mesas, y la pecera lee 3/4 de la hondura como dice su reto', () => {
  const pecera = { caso: 'pecera', o: 32, f: 10, th: '60', t: 100 };
  assert.match(plano(mesa.lectura(pecera)), /Se ve a 24 cm de profundidad, no a 32 cm/);
  for (const o of [5, 12, 20, 36, 40]) assert.ok(Math.abs(mesa.dibujo({ ...pecera, o }).datos.esc.img.i + 0.75 * o) < 1e-9, `o = ${o}`);
  const reto = mesa.invitaciones.find(i => /pecera/.test(i.texto));
  assert.match(reto.bien, /3\/4 de su hondura/);
  assert.equal(reto.logrado(pecera, [pecera]), false, 'el reto no se cumple con la moneda donde abre la pecera');
  assert.equal(reto.logrado({ ...pecera, o: 36 }, []), true, '36 − 27 = 9 cm');
  const frontera = D.laboratorio.find(x => x.id === 'frontera-libre');
  assert.match(plano(frontera.lectura({ a: 50, m1: 'agua', m2: 'aire' })), /48,6°/, 'el ángulo crítico del agua, el de la teoría');
  assert.ok(Math.abs(frontera.dibujo({ a: 53, m1: 'aire', m2: 'agua' }).datos.t2 - Math.asin(0.75 * Math.sin(53 * Math.PI / 180)) * 180 / Math.PI) < 1e-9, 'aire → agua: sen θ₂ = 3/4 · sen θ₁');
});
