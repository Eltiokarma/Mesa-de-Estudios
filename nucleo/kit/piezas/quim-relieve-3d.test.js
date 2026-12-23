// Pruebas de la pieza «quim-relieve-3d» (Mesa 6, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula
// nucleo/tendencias3d.js (una columna por elemento con valor, un aro por cada «sin valor», los rótulos de la lectura);
// girar no cambia la figura; los colores de la maqueta se separan de los de las variables.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-relieve-3d.js');
const TD = require('../../tendencias3d.js');
const E = require('../../elementos.js');
const U = require('../../../contenido/teoria/quimica/propiedades-periodicas.js');

const mesa = U.laboratorio.find(m => m.id === 'maqueta-tendencias');
const datos = (p, caso, giro = 0) => mesa.dibujo({ p, caso, giro }).datos;

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-relieve-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('la mesa va primera, con cinco propiedades, siete casos y de 3 a 6 retos', () => {
  assert.equal(U.laboratorio[0].id, 'maqueta-tendencias');
  assert.ok(U.laboratorio.length <= 5);
  assert.deepEqual(mesa.controles[0].opciones.map(o => o.valor), TD.IDS);
  assert.deepEqual(mesa.controles[1].opciones.map(o => o.valor), TD.ORDEN_CASOS);
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
  assert.ok(mesa.controles.find(c => c.id === 'giro').auto, 'la maqueta se mece sola');
  assert.ok(U.requiere.indexOf('/nucleo/tendencias3d.js') < U.requiere.indexOf('/nucleo/kit/piezas/quim-relieve-3d.js'));
});

test('el respaldo: una columna por valor, un aro por cada «sin valor», y los rótulos del motor', () => {
  for (const p of TD.IDS) for (const k of TD.ORDEN_CASOS) {
    const d = datos(p, k), s = P.dibujar(d);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    const con = d.columnas.filter(c => c.h !== null).length;
    assert.equal((s.match(/class="kit-columna[" ]/g) || []).length, con, `${p} ${k}`);
    assert.equal((s.match(/class="kit-sin-valor"/g) || []).length, 34 - con, `${p} ${k}`);
    assert.equal((s.match(/class="kit-columna kit-foco"/g) || []).length, d.columnas.filter(c => c.h !== null && c.foco).length);
    for (const r of d.rotulos) assert.ok(s.includes(`>${r.texto}<`), r.texto);
    assert.ok(s.includes(`>${d.placa}<`));
    // El símbolo de cada elemento, impreso en su casilla.
    assert.equal((s.match(/class="kit-simbolo"/g) || []).length, 34);
    for (const c of d.columnas) assert.ok(s.includes(`class="kit-simbolo">${c.s}<`), c.s);
  }
  // La EN de los gases nobles no existe: cinco aros. La AE: también el Be, el N y el Mg.
  assert.equal((P.dibujar(datos('en', 'toda')).match(/kit-sin-valor/g) || []).length, 5);
  assert.equal((P.dibujar(datos('ae', 'toda')).match(/kit-sin-valor/g) || []).length, 8);
});

test('alt: dice la propiedad, hacia dónde crece y sus extremos, con los números del motor', () => {
  assert.match(P.alt(datos('radio', 'toda')), /Crece hacia la izquierda y hacia abajo: la más alta es rubidio \(265 pm\) y la más baja, helio \(31 pm\)/);
  assert.match(P.alt(datos('ei', 'excepciones')), /N 1402 kJ\/mol, O 1314 kJ\/mol/);
});

test('girar no cambia la figura: la forma es fija y el respaldo conserva sus columnas', () => {
  assert.equal(P.forma(datos('radio', 'toda', 0)), P.forma(datos('ei', 'f-i', 30)));
  const a = P.plano(datos('radio', 'toda', 0)), b = P.plano(datos('radio', 'toda', 30));
  assert.equal(a.cols.length, b.cols.length);
  const alto = pl => pl.cols.filter(c => c.tope).map(c => Math.round((c.base[1] - c.tope[1]) * 1e6)).sort((x, y) => x - y);
  assert.deepEqual(alto(a), alto(b));
});

test('lectura: 12 palabras o menos, con los números de los rótulos', () => {
  const txt = v => mesa.lectura(v).map(x => (typeof x === 'string' ? x : x.t)).join('');
  assert.equal(txt({ p: 'radio', caso: 'na-cl' }), 'Radio: Na 190 pm > Cl 79 pm');
  assert.equal(txt({ p: 'ei', caso: 'excepciones' }), 'Contra la tendencia: N supera a O   ·   Be supera a B');
  assert.equal(txt({ p: 'en', caso: 'f-i' }), 'EN: F 3,98 > I 2,66');
  assert.equal(txt({ p: 'ae', caso: 'na-cl' }), 'AE: Na −53 · Cl −349 kJ/mol   ·   más alta: Cl');
  for (const p of TD.IDS) for (const caso of TD.ORDEN_CASOS) assert.ok(Kit.palabras(txt({ p, caso })) <= 12, `${p} ${caso}`);
});

test('colores: la maqueta (nogal, arce, marfil, bronce) a ΔE00 ≥ 20 del turquesa, el carmín y el violeta', () => {
  const lejos = (par, v) => Math.min(E.deltaE00(par[0], v[0]), E.deltaE00(par[1], v[1]));
  for (const [n, par] of Object.entries(P.OBJETO)) for (const [c, v] of Object.entries(P.COLOR)) assert.ok(lejos(par, v) >= 20, `${n} con ${c}: ${lejos(par, v)}`);
});
