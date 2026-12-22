// Teoria.actuan: qué controles actúan en el caso elegido de una mesa (docs/laboratorio.md, punto 3 del 22 dic 2026).
const test = require('node:test');
const assert = require('node:assert');
const T = require('./teoria.js');

// Una mesa con dos casos: en «resorte» la masa estira el resorte y el ángulo no pinta nada; en «plano» actúan los dos.
const mesa = {
  controles: [
    { id: 'caso', etiqueta: 'Caso', opciones: [{ valor: 'resorte', texto: 'Resorte' }, { valor: 'plano', texto: 'Plano' }] },
    { id: 'm', etiqueta: 'Masa', min: 1, max: 5, paso: 1, inicio: 2 },
    { id: 'ang', etiqueta: 'Ángulo', min: 0, max: 60, paso: 15, inicio: 30 },
    { id: 'f', etiqueta: 'Fuerza', min: 0, max: 10, paso: 5, inicio: 0 },
  ],
  dibujo: v => ({ datos: v.caso === 'resorte' ? { x: v.m * 2 } : { m: v.m, ang: v.ang, empuje: v.f * v.ang } }),
  lectura: v => [`x = ${v.caso === 'resorte' ? v.m * 2 : v.m}`],
};

test('un control que no cambia nada en el caso elegido no actúa', () => {
  assert.deepStrictEqual(T.actuan(mesa, { caso: 'resorte' }), { caso: true, m: true, ang: false, f: false });
  assert.deepStrictEqual(T.actuan(mesa, { caso: 'plano' }), { caso: true, m: true, ang: true, f: true });
});

test('depende del caso (las opciones), no de dónde estén los deslizadores', () => {
  // Con f = 0 el ángulo no cambia el empuje, pero sí cambia el dibujo; y con ang = 0 la fuerza se prueba en otros valores.
  assert.strictEqual(T.actuan(mesa, { caso: 'plano', ang: 0, f: 0 }).f, true);
  assert.deepStrictEqual(T.actuan(mesa, { caso: 'plano', m: 5 }), T.actuan(mesa, { caso: 'plano', m: 1 }));
});

test('sin valores usa el inicio de la mesa', () => {
  assert.deepStrictEqual(T.actuan(mesa), T.actuan(mesa, { caso: 'resorte' }));
});

test('el control puede decirlo él mismo con `actua`, y manda sobre la prueba', () => {
  const m2 = Object.assign({}, mesa, { controles: mesa.controles.map(c => (c.id === 'm' ? Object.assign({}, c, { actua: v => v.caso !== 'resorte' }) : c)) });
  assert.strictEqual(T.actuan(m2, { caso: 'resorte' }).m, false);
  assert.strictEqual(T.actuan(m2, { caso: 'plano' }).m, true);
});

test('si el dibujo falla al probar, el control cuenta como activo', () => {
  const rota = { controles: [{ id: 'a', etiqueta: 'A', min: 0, max: 2, paso: 1, inicio: 1 }], dibujo: () => { throw new Error('x'); } };
  assert.deepStrictEqual(T.actuan(rota), { a: true });
});

test('una mesa sin controles devuelve un objeto vacío', () => {
  assert.deepStrictEqual(T.actuan({ dibujo: () => ({ datos: {} }) }), {});
});

// Con contenido real: en «Cinco cosas en equilibrio» (Estática) y «Cuatro instalaciones por dentro» (Recursos naturales)
// hay controles que no actúan en algunos casos; y el validador rechaza un `actua` que no sea función.
const path = require('node:path');
require('./kit/kit.js');
const cargar = archivo => { const def = require(path.join('..', 'contenido', 'teoria', archivo)); for (const r of def.requiere || []) require(path.join(__dirname, '..', r)); return def; };

test('mesas reales: los controles que no actúan cambian con el caso', () => {
  const plantas = cargar('quimica/recursos-naturales.js').laboratorio.find(m => m.id === 'plantas-3d');
  const casos = plantas.controles.find(c => c.id === 'caso').opciones.map(o => o.valor);
  const porCaso = casos.map(caso => T.actuan(plantas, { caso }));
  assert.ok(porCaso.every(a => a.caso === true), 'el selector de caso siempre actúa');
  assert.ok(porCaso.some(a => a.T === true) && porCaso.some(a => a.T === false), 'T actúa en unos casos y en otros no');
  assert.ok(porCaso.some(a => a.w === false) && porCaso.some(a => a.w === true), 'w actúa en unos casos y en otros no');
});

test('el validador rechaza un `actua` que no es función', () => {
  const def = cargar('quimica/recursos-naturales.js');
  const copia = Object.assign({}, def, { laboratorio: def.laboratorio.map((m, k) => (k ? m : Object.assign({}, m, { controles: m.controles.map((c, i) => (i ? c : Object.assign({}, c, { actua: 'siempre' }))) }))) });
  assert.ok(T.problemas(copia, { sinReglas: true }).some(p => /actua es una función/.test(p)));
});

test('un control que solo importa en un valor exacto de otro también actúa', () => {
  // «≤» o «<» cambia la lectura únicamente cuando |x − 2| = 3 (x = 5 o x = −1), que no es el inicio, el mínimo ni el máximo.
  const borde = {
    controles: [{ id: 'x', etiqueta: 'x', min: -3, max: 7, paso: 1, inicio: 6 }, { id: 'rel', etiqueta: 'Signo', opciones: [{ valor: '≤', texto: '≤' }, { valor: '<', texto: '<' }] }],
    dibujo: v => ({ datos: { x: v.x } }),
    lectura: v => [Math.abs(v.x - 2) === 3 ? (v.rel === '≤' ? 'cumple' : 'no cumple') : String(Math.abs(v.x - 2) < 3)],
  };
  assert.deepStrictEqual(T.actuan(borde), { x: true, rel: true });
});

test('un control que solo decide la misión o un reto también actúa', () => {
  const m = {
    controles: [{ id: 'a', etiqueta: 'A', min: 0, max: 4, paso: 1, inicio: 0 }, { id: 'b', etiqueta: 'B', min: 0, max: 4, paso: 1, inicio: 0 }],
    dibujo: v => ({ datos: { a: v.a } }), lectura: v => [`a = ${v.a}`],
  };
  assert.deepStrictEqual(T.actuan(m), { a: true, b: false });
  assert.deepStrictEqual(T.actuan(Object.assign({}, m, { mision: { texto: 'Pon b en 3', logrado: v => v.b === 3 } })), { a: true, b: true });
  assert.deepStrictEqual(T.actuan(Object.assign({}, m, { invitaciones: [{ texto: 'Pon b en 4', logrado: v => v.b === 4 }] })), { a: true, b: true });
});
