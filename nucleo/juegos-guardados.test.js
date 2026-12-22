// Los casos guardados en el juego de una idea vuelven a verse aunque una mesa nueva ocupe la idea (22 dic 2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = require('./avance.js');
const T = require('./teoria.js');

const idea = (id, ctl) => ({ id, juega: { controles: ctl.map(c => ({ id: c, inicio: 1 })) } });
const def = (laboratorio, extra) => Object.assign({ unidad: 'x.u', ideas: [idea('uno', ['a']), idea('dos', ['a', 'b'])], laboratorio }, extra);
const caso = (mesa, valores, unidad = 'x.u') => ({ id: mesa, unidad, mesa, valores });

test('un juego sin mesa vuelve solo si hay un caso suyo, con cualquiera de sus dos ids, y nada guardado cambia', () => {
  const d = def([{ id: 'nueva' }]), mesas = [{ id: 'nueva' }];
  assert.deepEqual(A.juegosGuardados({}, d, mesas).vuelven, []);
  for (const m of ['uno', 'juego-uno']) {
    const est = { coleccion: [caso(m, { a: 2 })] }, antes = JSON.stringify(est);
    assert.deepEqual(A.juegosGuardados(est, d, mesas).vuelven, ['uno']);
    assert.equal(JSON.stringify(est), antes);
  }
  assert.deepEqual(A.juegosGuardados({ coleccion: [caso('uno', { a: 2 }, 'x.otra'), caso('dos', { a: 1 }), caso('dos')] }, d, mesas).vuelven, [],
    'otra unidad, un caso sin todos los controles o sin valores');
});

test('un juego que sigue con otro id no se repite; con laboratorioJuegos (id de la idea) también se reconoce juego-<idea>', () => {
  const est = { coleccion: [caso('uno', { a: 2 }), caso('juego-dos', { a: 1, b: 1 })] };
  for (const mesas of [[{ id: 'nueva' }, { id: 'juego-uno' }, { id: 'juego-dos' }], [{ id: 'nueva' }, { id: 'uno' }, { id: 'dos' }]]) {
    const r = A.juegosGuardados(est, def([{ id: 'nueva' }]), mesas);
    assert.deepEqual(r.vuelven, []);
    assert.deepEqual(r.tambien.uno, ['uno', 'juego-uno']);
  }
});

test('un id que es de una mesa propia no se toma como juego', () => {
  const r = A.juegosGuardados({ coleccion: [caso('uno', { a: 2 })] }, def([{ id: 'uno' }]), [{ id: 'uno' }]);
  assert.deepEqual(r.vuelven, []);
  assert.deepEqual(r.tambien.uno, ['juego-uno']);
});

test('en todas las unidades: si una mesa ocupara cada idea, lo guardado en su juego volvería; y ningún juego trae retos', () => {
  const raiz = path.join(__dirname, '../contenido/teoria');
  let n = 0;
  for (const c of fs.readdirSync(raiz).filter(x => !x.includes('.'))) for (const f of fs.readdirSync(path.join(raiz, c))) {
    if (!f.endsWith('.js') || f.endsWith('.test.js')) continue;
    const d = require(path.join(raiz, c, f));
    if (!d || !d.unidad || !Array.isArray(d.ideas)) continue;
    const propias = (d.laboratorio || []).map(m => ({ id: m.id }));
    for (const i of d.ideas) {
      // La regla no lleva retos de un juego: si algún juego los trajera, habría que decidir cómo se muestran.
      assert.ok(!(i.juega.invitaciones || []).length, `${d.unidad}/${i.id}: el juego trae retos`);
      const valores = T.inicio(i.juega);
      // Cuatro operaciones tiene una mesa propia llamada `juego-otras-bases`: ese id es de la mesa.
      const id = [`juego-${i.id}`, i.id].find(k => !propias.some(m => m.id === k));
      const r = A.juegosGuardados({ coleccion: [caso(id, valores, d.unidad)] }, d, propias);
      assert.deepEqual(r.vuelven, [i.id], `${d.unidad}/${i.id}`);
      n++;
    }
  }
  assert.ok(n > 800);
});
