// Pruebas del validador de retos del laboratorio (nucleo/teoria.js, revisarInvitacion; docs/teoria.md, 4d).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../nucleo/teoria.js');
// La mesa «pista-libre» y la idea sin dibujo propio en la regla viven desde el 18 nov en MRUV y caída libre.
const fisica = require('../contenido/teoria/fisica/mruv-y-caida-libre.js');
for (const r of fisica.requiere) require('..' + r);

// La mesa «pista-libre» de la unidad de referencia, con otros retos.
function conRetos(invitaciones, extra = {}) {
  const mesa = Object.assign({}, fisica.laboratorio.find(m => m.id === 'pista-libre'), extra, { invitaciones });
  const def = Object.assign({}, fisica, { laboratorio: [mesa] });
  return T.problemas(def).filter(p => /invitación/.test(p));
}

test('un reto de dos casos que depende del último control se encuentra en toda la grilla', () => {
  // 41 × 41 × 5 = 8405 casos; los primeros 160 dejan fijo el tercer control (k), así que antes no se encontraba.
  const controles = [
    { id: 'v0', etiqueta: 'v₀', min: 0, max: 6, paso: 0.15, inicio: 3 },
    { id: 'a', etiqueta: 'a', min: -2, max: 2, paso: 0.1, inicio: 1 },
    { id: 'k', etiqueta: 'k', min: 0, max: 4, paso: 1, inicio: 0 },
  ];
  const reto = { texto: 'Guarda dos casos con k distinto.', logrado: (v, g) => g.some(x => x.k !== v.k) && v.k === 4 };
  assert.deepEqual(conRetos([reto], { controles, arrastres: [] }), []);
});

test('testigo: sirve para coincidencias raras y se comprueba', () => {
  const raro = { texto: 'Guarda dos casos con la misma última marca.', logrado: (v, g) => g.length >= 2 && g.some(x => x.a !== v.a && x.v0 * 5 + x.a * 12.5 === v.v0 * 5 + v.a * 12.5) };
  assert.deepEqual(conRetos([Object.assign({ testigo: [{ v0: 5, a: 0, t: 0 }, { v0: 0, a: 2, t: 0 }] }, raro)]), []);
  assert.match(conRetos([Object.assign({ testigo: [{ v0: 5, a: 0, t: 0 }, { v0: 1, a: 2, t: 0 }] }, raro)]).join('\n'), /el testigo no la cumple/);
  assert.match(conRetos([Object.assign({ testigo: [{ v0: 5.5, a: 0, t: 0 }] }, raro)]).join('\n'), /no es un caso de la grilla/);
});

test('logrado recibe la mesa como tercer argumento', () => {
  const extremo = { texto: 'Lleva la salida al máximo.', logrado: (v, g, mesa) => v.v0 === mesa.controles.find(c => c.id === 'v0').max };
  assert.deepEqual(conRetos([extremo]), []);
});

// Un control con tope (Mesa 1.0, 16 dic): su máximo depende de otro control, como las esquinas que tiene cada sólido.
test('tope: acotar baja el valor, la grilla no trae los casos que lo pasan y un reto fuera del tope no se logra', () => {
  const controles = [
    { id: 's', etiqueta: 'sólido', opciones: [{ valor: 'chico', texto: 'chico' }, { valor: 'grande', texto: 'grande' }] },
    { id: 'k', etiqueta: 'k', min: 0, max: 8, paso: 1, inicio: 0, tope: v => (v.s === 'chico' ? 4 : 8) },
  ];
  assert.deepEqual(T.acotar(controles, { s: 'chico', k: 7 }), { s: 'chico', k: 4 });
  assert.deepEqual(T.acotar(controles, { s: 'grande', k: 7 }), { s: 'grande', k: 7 });
  const g = T.grilla(controles);
  assert.equal(g.length, 5 + 9);
  assert.ok(g.every(v => v.s === 'grande' || v.k <= 4));
  const mesa = { controles, arrastres: [], lectura: undefined };
  assert.match(conRetos([{ texto: 'Lleva k a 6 con el chico.', logrado: v => v.s === 'chico' && v.k === 6 }], mesa).join('\n'), /nadie la puede lograr/);
  assert.deepEqual(conRetos([{ texto: 'Lleva k a 4 con el chico.', logrado: v => v.s === 'chico' && v.k === 4 }], mesa), []);
  assert.match(conRetos([{ texto: 'Lleva k a 6 con el chico.', logrado: v => v.s === 'chico' && v.k === 6, testigo: [{ s: 'chico', k: 6 }] }], mesa).join('\n'), /no es un caso de la grilla/);
});
