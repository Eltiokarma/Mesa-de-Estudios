// Pruebas de la pieza «rm-optimo» (Máximos y mínimos): limpia, pura, de alto fijo, marcada como dibujo de prueba, todo
// dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta, que cada escena se
// dibuja distinta y que lo que dice el dato se ve (los lugares vacíos, las casillas tapadas, el reflejo). Usa las cajas de
// rm-pruebas.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-optimo.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'viajes', meta: 'Bote de 12 asientos', vehiculo: 'bote', cosa: 'persona', lugares: 12, filas: [{ lleva: 12 }, { lleva: 5 }], espera: 30 },
  { escena: 'viajes', vehiculo: 'montacargas', cosa: 'bolsa', lugares: 2, filas: [{ lleva: 2, rotulo: '85 kg' }, { lleva: 1, rotulo: '42,5 kg', papel: 'seguro' }], nota: ['Cada bolsa: 42,5 kg'] },
  { escena: 'viajes', vehiculo: 'combi', cosa: 'caja', lugares: 8, filas: [{ lleva: 8 }], espera: 0, rotuloEspera: 'Esperan 50' },
  { escena: 'votos', meta: 'Votos válidos: 50', listas: [{ nombre: 'Lista A', votos: 14, papel: 'seguro' }, { nombre: 'Lista B', votos: 12 }, { nombre: 'Lista C', votos: '?' }] },
  { escena: 'votos', listas: [{ nombre: 'Lista A', votos: 120 }, { nombre: 'Lista B', votos: 100 }] },
  { escena: 'cerco', x: 12, y: 6, pared: true, divisiones: 2, cuadricula: true, rotX: { t: 'x = 12 m', papel: 'factor' }, rotY: 'y = 6 m', rotS: { t: 'S = 72 m²', papel: 'seguro' } },
  { escena: 'ventas', puesto: 'Pensión', precio: { t: 'S/ 8', papel: 'dato' }, p: 8, q: 80, pMax: 20, qMax: 100, rotP: 'S/ 8', rotQ: '80 menús', rotR: 'R = ?', fantasmas: [{ p: 10, q: 72 }] },
  { escena: 'tablero', filas: 8, columnas: 8, tapadas: [[0, 0], [7, 7, 'factor']], fichas: [[0, 1, 0, 2], [1, 0, 2, 0]], papelFichas: 'seguro' },
  { escena: 'rio', a: 30, b: 60, d: 120, x: 40, reflejo: 0, rotA: { t: 'a = 30 m', papel: 'dato' }, rotB: { t: 'b = 60 m', papel: 'factor' }, rotD: 'd = 120 m' },
  { escena: 'rio', a: 10, b: 30, d: 80, x: null, calle: 40, rotA: { t: '10 m', papel: 'dato' }, rotB: { t: '30 m', papel: 'factor' }, rotD: '80 m', nota: 'El dibujo no está a escala.' },
];

test('lo que dice el dato se ve: lugares vacíos, monedas, fichas, pared, reflejo y cada escena distinta', () => {
  const vacios = k => (P.dibujar({ escena: 'viajes', lugares: 6, filas: [{ lleva: 6 - k }] }, {}).match(/stroke-dasharray="2 2"/g) || []).length;
  assert.equal(vacios(4), 4);
  assert.equal(vacios(0), 0);
  const monedas = t => (P.dibujar({ escena: 'tablero', filas: 4, columnas: 4, tapadas: t }, {}).match(/<circle/g) || []).length;
  assert.equal(monedas([[0, 0], [1, 1]]) - monedas([[0, 0]]), 2);
  assert.ok(P.dibujar({ escena: 'cerco', x: 3, y: 2, pared: true }, {}).includes('pared del colegio'));
  const rio = c => P.dibujar({ escena: 'rio', a: 2, b: 3, d: 6, x: 2, reflejo: 1 }, { corte: c });
  assert.ok(!rio(0).includes('B′') && rio(1).includes('B′'));
  const escenas = ['viajes', 'votos', 'cerco', 'ventas', 'tablero', 'rio'].map(e => P.dibujar({ escena: e }, {}));
  assert.equal(new Set(escenas).size, escenas.length);
  for (const v of ['bote', 'montacargas', 'combi']) assert.match(P.dibujar({ escena: 'viajes', vehiculo: v, lugares: 3, filas: [{ lleva: 1 }] }, {}), /data-objeto="viajes"/);
});

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/maximos-y-minimos.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib, antes) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {}, antes: !!antes }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo, true);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo, true);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    const fr = Teoria.figuraRegla(idea);
    add(`${idea.id} regla`, fr.pieza || p, fr);
    if (idea.mundo && idea.mundo.figura) add(`${idea.id} mundo`, idea.mundo.figura.pieza || p, idea.mundo.figura);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s);
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, a.dibujo, true);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of r.pasos.entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);
const CORTES = [0, 1, 2, 3, 4];

test('hay figuras de la teoría (la prueba no corre en vacío)', () => assert.ok(TEORIA.length >= 200, `${TEORIA.length}`));

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo, sin verde ni carmín', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30, donde);
    assert.ok(!/var\(--c-[dh]\)/.test(s), `${donde}: verde o carmín`);
  }
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    if (datos.escena) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) assert.ok(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de 320 × ${alto}`);
  }
});

test('ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos que lo contienen)', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const bs = R.cajas(P.dibujar(datos, Object.assign({}, estado, { corte: c }))), txt = bs.filter(b => b.tag === 'text'), otros = bs.filter(b => b.tag !== 'text' && !b.caja);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(txt[i], txt[j]), `${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const x of otros) assert.ok(!R.pisa(txt[i], x), `${donde} (corte ${c}): «${txt[i].txt}» pisa un ${x.tag} [${x.x0.toFixed(1)}, ${x.y0.toFixed(1)}, ${x.x1.toFixed(1)}, ${x.y1.toFixed(1)}]`);
    }
  }
});

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 100, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});
