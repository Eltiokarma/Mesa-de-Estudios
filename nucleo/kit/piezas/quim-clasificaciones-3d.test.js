// Pruebas de la pieza «quim-clasificaciones-3d» (22 dic 2026): el respaldo plano y el alt muestran lo que calcula
// nucleo/clasificaciones3d.js (una carta por elemento visible, los huecos translúcidos, las reglas de las tríadas, la
// vertical de la hélice, los encabezados); girar no cambia la figura; los colores de la vitrina se separan de los de la
// unidad; y la mesa está en el laboratorio de la unidad, después de «La tabla en columnas».
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-clasificaciones-3d.js');
const C = require('../../clasificaciones3d.js');
const E = require('../../elementos.js');
const U = require('../../../contenido/teoria/quimica/tabla-periodica.js');

const mesa = U.laboratorio.find(m => m.id === 'de-las-triadas-a-la-tabla');
const datos = (modo, foco, giro = 0) => mesa.dibujo({ modo, foco, giro }).datos;

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-clasificaciones-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.ok(P.SPEC.ambiente);
});

test('la mesa: segunda del laboratorio, cuatro clasificaciones, seis focos y de 3 a 6 retos', () => {
  assert.deepEqual(U.laboratorio.map(m => m.id), ['tabla-en-columnas', 'de-las-triadas-a-la-tabla']);
  assert.deepEqual(mesa.controles[0].opciones.map(o => o.valor), C.ORDEN_MODOS);
  assert.deepEqual(mesa.controles[1].opciones.map(o => o.valor), C.ORDEN_FOCOS);
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
  assert.ok(mesa.invitaciones.some(i => i.logrado.length >= 2), 'un reto compara dos casos guardados');
  assert.ok(U.requiere.indexOf('/nucleo/clasificaciones3d.js') < U.requiere.indexOf('/nucleo/kit/piezas/quim-clasificaciones-3d.js'));
  assert.deepEqual(U.laboratorioIdeas['de-las-triadas-a-la-tabla'], ['periodos-grupos-bloques']);
});

test('los retos se logran solo con el caso que dice el motor', () => {
  const [tri, sale, vertical, huecos, teI] = mesa.invitaciones;
  assert.ok(tri.logrado({ modo: 'triadas', foco: 'alcalinos' }) && !tri.logrado({ modo: 'triadas', foco: 'halogenos' }));
  assert.ok(sale.logrado({ modo: 'helice', foco: 'halogenos' }) && !sale.logrado({ modo: 'helice', foco: 'alcalinos' }));
  assert.ok(vertical.logrado({ modo: 'helice', foco: 'alcalinos' }) && !vertical.logrado({ modo: 'triadas', foco: 'alcalinos' }));
  assert.ok(huecos.logrado({ modo: 'mendeleiev', foco: 'huecos' }) && !huecos.logrado({ modo: 'actual', foco: 'huecos' }));
  const g = [{ modo: 'mendeleiev', foco: 'te-i' }, { modo: 'actual', foco: 'te-i' }];
  assert.ok(teI.logrado(g[1], g) && !teI.logrado(g[1], [g[1]]));
});

test('el respaldo: una carta por elemento visible, los huecos, las reglas, la vertical y los encabezados', () => {
  for (const modo of C.ORDEN_MODOS) for (const foco of C.ORDEN_FOCOS) {
    const d = datos(modo, foco), s = P.dibujar(d);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    assert.equal((s.match(/class="kit-carta[" ]/g) || []).length, d.cartas.filter(c => c.visible).length, `${modo} ${foco}`);
    assert.equal((s.match(/kit-fantasma/g) || []).length, modo === 'mendeleiev' ? 2 : 0);
    assert.equal((s.match(/class="kit-promedio"/g) || []).length, modo === 'triadas' ? 4 : 0);
    assert.equal((s.match(/class="kit-vertical"/g) || []).length, modo === 'helice' && C.FAMILIAS[foco] ? 1 : 0);
    for (const c of d.cartas.filter(x => x.visible)) assert.ok(s.includes(`>${c.abajo}</text>`), `${modo}: ${c.s} ${c.abajo}`);
    for (const r of d.rotulos) assert.ok(s.includes(`>${r.texto}<`), r.texto);
    assert.ok(s.includes(`>${d.placa}<`));
  }
  // La de hoy: los grupos 1, 2, 13 a 17 y los periodos 2 a 6; Mendeléiev: los grupos I a VII.
  assert.equal((P.dibujar(datos('actual', 'alcalinos')).match(/class="kit-grupo"/g) || []).length, 7);
  assert.equal((P.dibujar(datos('actual', 'alcalinos')).match(/class="kit-periodo"/g) || []).length, 5);
  assert.match(P.dibujar(datos('mendeleiev', 'alcalinos')), />VII</);
  // Los números de las cartas: masa en las tres viejas, Z en la de hoy.
  assert.match(P.dibujar(datos('triadas', 'alcalinos')), />23,0<\/text>/);
  assert.match(P.dibujar(datos('actual', 'alcalinos')), />11<\/text>/);
});

test('alt: dice el criterio y los números del motor', () => {
  assert.equal(P.alt(datos('helice', 'halogenos')), C.escena({ modo: 'helice', foco: 'halogenos' }).alt);
  assert.match(P.alt(datos('mendeleiev', 'te-i')), /Te \(127,6\) va antes que I \(126,9\)/);
});

test('girar no cambia la figura: la forma es fija y el respaldo es el mismo', () => {
  assert.equal(P.forma(datos('triadas', 'alcalinos', 0)), P.forma(datos('actual', 'te-i', 15)));
  for (const modo of C.ORDEN_MODOS) assert.equal(P.dibujar(datos(modo, 'halogenos', 0)), P.dibujar(datos(modo, 'halogenos', 15)));
});

test('lectura de la mesa: 12 palabras o menos; Z en naranja y grupo en carmín, como en la unidad', () => {
  const txt = v => mesa.lectura(v).map(x => (typeof x === 'string' ? x : x.t)).join('');
  for (const modo of C.ORDEN_MODOS) for (const foco of C.ORDEN_FOCOS) assert.ok(Kit.palabras(txt({ modo, foco })) <= 12, `${modo} ${foco}`);
  const l = mesa.lectura({ modo: 'actual', foco: 'alcalinos' });
  assert.ok(l.some(x => x.v === 'c-o' && /Z = 3, 11 y 19/.test(x.t)) && l.some(x => x.v === 'c-h' && x.t === 'grupo 1'));
});

test('colores: la vitrina (nogal, terciopelo, cartulina, tambor, papel, latón, arce) a ΔE00 ≥ 20 de los de la unidad', () => {
  const lejos = (par, v) => Math.min(E.deltaE00(par[0], v[0]), E.deltaE00(par[1], v[1]));
  for (const [n, par] of Object.entries(P.OBJETO)) for (const [c, v] of Object.entries(P.COLOR)) assert.ok(lejos(par, v) >= 20, `${n} con ${c}: ${lejos(par, v)}`);
});
