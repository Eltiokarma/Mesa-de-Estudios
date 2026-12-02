// Pruebas de la pieza «arit-razona» (Problemas de razonamiento numérico): limpia, pura, de alto fijo, marcada como dibujo
// de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color y que nada de lo que se ve antes de responder trae violeta. Usa las cajas y las
// pruebas comunes de rm-pruebas.js (sin verde ni carmín, como esta pieza).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-razona.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'corral', meta: '12 cabezas en el corral', animales: { n: 12, k: 5 }, nota: [{ t: 'Patas: 14 + 20 = 34' }] },
  { escena: 'corral', meta: '20 cabezas y 56 patas', muestras: [{ icono: 'gallina', t: 'gallina: 2 patas', papel: 'dato' }, { icono: 'cuy', t: 'cuy: 4 patas', papel: 'factor' }], nota: '¿Cuántos cuyes hay?' },
  { escena: 'corral', animales: { n: 15, k: 6, iconos: ['moneda', 'moneda'], valores: ['2', '5'] } },
  { escena: 'corral', muestras: [{ icono: 'moto', t: 'moto: 2 ruedas', papel: 'dato' }, { icono: 'mototaxi', t: 'mototaxi: 3', papel: 'factor' }, { icono: 'boleto', t: 'boleto: S/ 5', papel: 'dato' }, { icono: 'moneda', valor: '5', t: 'S/ 5', papel: 'factor' }] },
  { escena: 'cartilla', meta: 'Simulacro de 20 preguntas', marcas: 'ccccxcccxccccbcxcccc', nota: [{ t: '✓ correcta: +4 puntos', papel: 'dato' }, { t: '✗ incorrecta: −1 punto', papel: 'factor' }] },
  { escena: 'cartilla', marcas: '?'.repeat(60) },
  { escena: 'cadena', meta: 'El monedero de Rosa', valores: [{ t: 'S/ 11', papel: 'seguro' }, 'S/ 22', 'S/ 15', 'S/ 30', { t: 'S/ 20', papel: 'dato' }], ops: ['× 2', '− 7', '× 2', '− 10'], vuelta: ['÷ 2', '+ 7', '÷ 2', '+ 10'] },
  { escena: 'rondas', meta: 'Partidas de canicas', jugadores: [{ nombre: 'Ana', papel: 'dato' }, { nombre: 'Beto', papel: 'factor' }, { nombre: 'Caro' }], filas: [{ rotulo: 'Al inicio', valores: ['26', '14', '8'], total: '48' }, { rotulo: 'Pierde Ana', valores: ['4', '28', '16'], total: '48' }, { rotulo: 'Pierde Beto', valores: ['8', '8', '32'], total: '48' }, { rotulo: 'Pierde Caro', valores: ['16', '16', '16'], total: '48' }] },
  { escena: 'pizarra', renglones: ['AB', '+BA'], resultado: '132', colores: { A: 'dato', B: 'factor' }, llevadas: '1 ' },
  { escena: 'pizarra', renglones: ['A', 'AA', '+AAA'], resultado: '1443', colores: { A: 'dato' } },
  { escena: 'alcancia', cartel: 'S/ 23', filas: [{ valor: '2', n: '?', papel: 'dato', rotulo: 'de S/ 2' }, { valor: '5', n: 3, papel: 'factor', rotulo: '3 de S/ 5' }], nota: '¿Cuántas de S/ 5?' },
  { escena: 'alcancia', cartel: 'S/ 31', filas: [{ valor: '2', n: 13, papel: 'dato', rotulo: '13 de S/ 2' }, { valor: '5', n: 1, papel: 'factor', rotulo: '1 de S/ 5' }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/razonamiento-numerico.js');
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
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s);
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, a.dibujo, true);
      if (a.solucion) add(`${idea.id} ahora tú ${s} solución`, idea.ahoraTu.pieza || p, a.solucion.dibujo);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of r.pasos.entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

R.comunes(P, TODAS, { minTeoria: 300 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 200, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('cada ícono se dibuja distinto, y el cuy es un pan alargado con mancha y una oreja de pétalo', () => {
  const ic = n => P.dibujar({ escena: 'corral', animales: { n: 1, k: 0, iconos: [n, n] } }, {});
  const vs = ['gallina', 'cuy', 'moneda', 'boleto', 'moto', 'mototaxi'].map(ic);
  assert.equal(new Set(vs).size, vs.length);
  const cuy = ic('cuy'), elipses = [...cuy.matchAll(/<ellipse[^>]*rx="([\d.]+)" ry="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.ok(elipses.length >= 3, 'cuerpo, mancha y oreja');
  assert.ok(elipses[0][0] > 1.5 * elipses[0][1], 'el cuerpo es más largo que alto');
  assert.ok((cuy.match(/<circle/g) || []).length <= 2, 'sin las dos orejas redondas de ratón');
});

// Lector en frío (1 dic): la llevada aparece cuando se explica; el monedero oculto se ve como caja con «?» (las flechas
// no flotan); en la hoja, lo que no se sabe es un «?», no una bolita gris sin leyenda.
test('pizarra: llevadasDesde esconde la llevada hasta su corte', () => {
  const d = { escena: 'pizarra', renglones: ['AB', '+BA'], resultado: '132', llevadas: '1 ', llevadasDesde: 1 };
  const n1 = s => (s.match(/>1</g) || []).length;
  assert.equal(n1(P.dibujar(d, { corte: 1 })) - n1(P.dibujar(d, { corte: 0 })), 1);
});
test('cadena: un valor que no se ve todavía deja su caja punteada con «?»', () => {
  const d = { escena: 'cadena', valores: [{ t: 'S/ 13', desde: 2 }, { t: 'S/ 20' }], ops: ['× 2'] };
  const s = P.dibujar(d, { corte: 0 });
  assert.match(s, /stroke-dasharray="4 3"/);
  assert.match(s, />\?</);
});
test('cartilla: las respuestas que no se conocen se marcan con «?»', () => {
  assert.equal((P.dibujar({ escena: 'cartilla', marcas: '???', columnas: 10 }, {}).match(/>\?</g) || []).length, 3);
});
