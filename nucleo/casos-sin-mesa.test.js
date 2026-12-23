// Un caso guardado cuya mesa ya no existe (23 dic 2026): sigue en «Tu colección», pero la app no ofrece abrirlo ni dice
// que «está como lo dejaste». La regla vive en nucleo/avance.js (labDeUnidad, casoConMesa).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = require('./avance.js');
const T = require('./teoria.js');

const raiz = path.join(__dirname, '..');
const idea = (id, ctl) => ({ id, juega: { controles: ctl.map(c => ({ id: c, inicio: 1 })) } });
const def = (laboratorio, extra) => Object.assign({ unidad: 'x.u', ideas: [idea('uno', ['a']), idea('dos', ['a', 'b'])], laboratorio }, extra);
const caso = (mesa, valores, unidad = 'x.u') => ({ id: mesa, unidad, mesa, valores });
const unidades = () => {
  const r = [], dir = path.join(raiz, 'contenido/teoria');
  for (const c of fs.readdirSync(dir).filter(x => !x.includes('.'))) for (const f of fs.readdirSync(path.join(dir, c))) {
    if (!f.endsWith('.js') || f.endsWith('.test.js')) continue;
    const d = require(path.join(dir, c, f));
    if (d && d.unidad && Array.isArray(d.ideas)) r.push(d);
  }
  return r;
};

test('labDeUnidad: las mesas de hoy según cómo arma su laboratorio la unidad, y los controles de cada juego', () => {
  assert.deepEqual(A.labDeUnidad(def()), { mesas: 'uno dos', juegos: { uno: 'a', dos: 'a b' } }, 'sin laboratorio: el juego de cada idea, con su id');
  assert.equal(A.labDeUnidad(def([{ id: 'nueva' }], { laboratorioIdeas: { nueva: ['uno'] } })).mesas, 'nueva juego-dos', 'una idea sin mesa aporta su juego');
  assert.equal(A.labDeUnidad(def([{ id: 'nueva' }], { laboratorioIdeas: { nueva: ['uno'] }, laboratorioJuegos: 'id-de-idea' })).mesas, 'nueva uno dos');
});

test('casoConMesa: la mesa existe, o el caso es de un juego (con cualquiera de sus dos ids y sus controles)', () => {
  const lab = A.labDeUnidad(def([{ id: 'nueva' }], { laboratorioIdeas: { nueva: ['uno'] } }));
  assert.equal(A.casoConMesa(caso('nueva', { x: 1 }), lab), true);
  assert.equal(A.casoConMesa(caso('juego-dos', { a: 1, b: 2 }), lab), true);
  assert.equal(A.casoConMesa(caso('dos', { a: 1, b: 2 }), lab), true, 'el juego sigue con otro id');
  assert.equal(A.casoConMesa(caso('uno', { a: 3 }), lab), true, 'el juego salió del laboratorio y vuelve para quien guardó casos');
  assert.equal(A.casoConMesa(caso('juego-uno', { a: 3 }), lab), true);
  assert.equal(A.casoConMesa(caso('uno', { z: 3 }), lab), false, 'con el id de la idea pero sin los controles del juego: era otra mesa');
  assert.equal(A.casoConMesa(caso('uno'), lab), false);
  assert.equal(A.casoConMesa(caso('vieja', { a: 3 }), lab), false, 'una mesa que ya no existe');
  const c = caso('vieja', { a: 3 }), antes = JSON.stringify(c);
  A.casoConMesa(c, lab);
  assert.equal(JSON.stringify(c), antes, 'no toca el caso');
});

test('casoConMesa: sin resumen del laboratorio (catálogo anterior) no afirma que la mesa cambió', () => {
  for (const lab of [undefined, null, {}, { mesas: ['a'] }]) assert.equal(A.casoConMesa(caso('vieja', {}), lab), true);
});

test('la nota de «Tu colección» es corta y no promete abrir nada', () => {
  assert.ok(A.CASO_SIN_MESA.split(/\s+/).length <= 12);
  assert.doesNotMatch(A.CASO_SIN_MESA, /abr|como lo dejaste/i);
});

test('Conjuntos: el caso de «Tres conjuntos» queda sin mesa; el de una mesa de hoy y el mudado de «pares-orden» se abren', () => {
  const U = 'aritmetica.conjuntos', d = require('../contenido/teoria/aritmetica/conjuntos.js'), lab = A.labDeUnidad(d);
  const est = { coleccion: [
    { id: 'a', unidad: U, mesa: 'tres-conjuntos', valores: { o: 'A ∩ B ∩ C', z: 'ABC' }, nombre: 'Mi caso de tres', fecha: '2026-12-01' },
    { id: 'b', unidad: U, mesa: 'pares-orden', valores: { a: 3, b: 2, o: 'A × B' }, nombre: 'Mis pares', fecha: '2026-12-02' },
    { id: 'c', unidad: U, mesa: d.laboratorio[0].id, valores: T.inicio(d.laboratorio[0]), nombre: 'De hoy', fecha: '2026-12-03' }] };
  const antes = JSON.stringify(est.coleccion[0]);
  A.migrar(est);
  assert.deepEqual(est.coleccion.map(c => A.casoConMesa(c, lab)), [false, true, true]);
  assert.equal(est.coleccion[1].mesa, 'juego-cartesiano');
  assert.equal(JSON.stringify(est.coleccion[0]), antes, 'el caso sin mesa queda guardado tal cual');
  assert.equal(est.coleccion.length, 3);
});

test('en todas las unidades: lo que se guarda hoy en cualquier mesa o juego se puede abrir; una mesa inventada, no', () => {
  let n = 0;
  for (const d of unidades()) {
    const lab = A.labDeUnidad(d), propias = (d.laboratorio || []).map(m => m.id);
    for (const id of lab.mesas.split(' ')) { assert.equal(A.casoConMesa(caso(id, {}, d.unidad), lab), true, `${d.unidad}/${id}`); n++; }
    for (const i of d.ideas) for (const id of [i.id, `juego-${i.id}`]) {
      assert.equal(A.casoConMesa(caso(id, T.inicio(i.juega), d.unidad), lab), true, `${d.unidad}/${id}`);
      // Lo mismo que decide el laboratorio: la mesa está, o el juego vuelve (juegosGuardados).
      if (!propias.includes(id) && !lab.mesas.split(' ').includes(id) && !lab.mesas.split(' ').includes(id === i.id ? `juego-${i.id}` : i.id))
        assert.deepEqual(A.juegosGuardados({ coleccion: [caso(id, T.inicio(i.juega), d.unidad)] }, d, lab.mesas.split(' ').map(m => ({ id: m }))).vuelven, [i.id]);
    }
    assert.equal(A.casoConMesa(caso('mesa-que-no-existe', { a: 1 }, d.unidad), lab), false, d.unidad);
  }
  assert.ok(n > 800);
});

test('labDeUnidad arma las mismas mesas que el laboratorio (mesasDe, en app/teoria.js)', () => {
  // Si falla porque mesasDe cambió: lleva el mismo cambio a labDeUnidad (nucleo/avance.js) y corre npm run catalogo.
  const src = fs.readFileSync(path.join(raiz, 'app/teoria.js'), 'utf8');
  const m = src.match(/\n  const juegoComoMesa = [\s\S]*?\n  const mesasDe = def => \{[\s\S]*?\n  \};\n/);
  assert.ok(m, 'no se encontró mesasDe en app/teoria.js');
  const mesasDe = new Function(`${m[0]}; return mesasDe;`)();
  for (const d of unidades()) assert.equal(A.labDeUnidad(d).mesas, mesasDe(d).map(x => x.id).join(' '), d.unidad);
});

test('el catálogo lleva el resumen y la app lo usa: «Tu colección» sin «Abrir» y la mascota sin «como lo dejaste»', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(raiz, 'app/datos/catalogo.json'), 'utf8'));
  const u = cat.cursos.flatMap(c => c.unidades).find(x => x.id === 'aritmetica.conjuntos');
  assert.deepEqual(u.teoria.lab, A.labDeUnidad(require('../contenido/teoria/aritmetica/conjuntos.js')));
  assert.equal(A.casoConMesa({ mesa: 'tres-conjuntos', valores: { o: 'A ∩ B ∩ C', z: 'ABC' } }, u.teoria.lab), false);
  const app = fs.readFileSync(path.join(raiz, 'app/app.js'), 'utf8');
  const col = app.slice(app.indexOf('function coleccionHTML()'), app.indexOf('function vPerfil()'));
  assert.match(col, /!Avance\.casoConMesa\(cs, un\.teoria && un\.teoria\.lab\)\) return `<div class="item"[^\n]*Avance\.CASO_SIN_MESA/);
  assert.doesNotMatch(col.match(/!Avance\.casoConMesa[^\n]*/)[0], /href=|data-caso|Abrir/);
  const teo = fs.readFileSync(path.join(raiz, 'app/teoria.js'), 'utf8');
  assert.match(teo, /if \(casoPedido && !mesaPedida\) diceL\.textContent = /);
});
