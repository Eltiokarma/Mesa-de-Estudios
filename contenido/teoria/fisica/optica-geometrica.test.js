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
