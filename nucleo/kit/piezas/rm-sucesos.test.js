// Pruebas de la pieza «rm-sucesos» (Frecuencia de sucesos): limpia, pura, de alto fijo, marcada como dibujo de prueba,
// todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color (sin verde ni carmín), que nada de lo que se ve antes de responder trae violeta
// y que una tira cortada no va a escala. Usa las pruebas comunes de rm-pruebas.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-sucesos.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { cabecera: { objeto: 'campana', t: 'La campana del colegio' }, max: 18, filas: [{ icono: 'campana', n: 6, cada: 3, arcos: true, numeros: true, rotArco: 't = 3 s', total: 'T = 15 s' }] },
  { filas: [{ icono: 'pastilla', n: 10, cada: 8, corta: true, bajo: [{ x: 0, t: '0 h' }, { x: 8, t: '8 h' }, { x: 72, t: '72 h' }], total: '¿cuántas tomas?' }] },
  { max: 22, filas: [{ icono: 'altavoz', rotulo: 'Ofertas: cada 6 min', tiempos: [0, 6, 12, 18], sigue: true }, { icono: 'combi', rotulo: 'Sorteo: cada 8 min', tiempos: [0, 8, 16], sigue: true, papel: 'factor', resalta: [0] }] },
  { filas: [{ icono: 'gota', n: 4, cada: 2 }, { icono: 'foco', n: 3, cada: 3, papel: null }, { icono: 'punto', n: 2, cada: 5, papel: 'factor' }], nota: 'Tres tiras' },
  { escena: 'ciclo', cabecera: { objeto: 'radio', t: 'La radio del colegio' }, etapas: [{ t: 'música', dur: 10, papel: 'dato' }, { t: 'avisos', dur: 3, papel: 'factor' }, { t: 'noticias', dur: 5 }], vueltas: 3, T: 49, rotT: { t: '49 min', papel: 'seguro' }, rotCiclo: 'C = 18 min' },
  { escena: 'ciclo', etapas: [{ t: 'verde', dur: 28, papel: 'dato' }, { t: 'ámbar', dur: 4, papel: 'factor' }, { t: 'rojo', dur: 18 }], vueltas: 2, unidad: 's', sigue: true, inicio: { x: 28, t: 'llega el peatón' } },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/frecuencia-de-sucesos.js');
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
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, idea.ahoraTu.generar(s).dibujo, true);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, idea.resuelve.generar(s).dibujo, true);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

test('hay figuras de la teoría de las cuatro ideas', () => {
  assert.ok(TEORIA.length > 500, `${TEORIA.length} figuras`);
  for (const id of ['toques-e-intervalos', 'tomas-cada-t', 'turnos-mcm', 'ciclos-y-residuo']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
});

R.comunes(P, TODAS, { cortes: [0, 1, 2, 3, 4], minTeoria: 500 });

test('todas las figuras llevan un objeto marcado como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(R.altoDe(P.dibujar(f.datos, f.estado)));
  assert.equal(Object.keys(porIdea).length, 4);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

test('papeles de color fijos; nada de lo que se ve antes de responder trae violeta', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos, estado, antes } of TEORIA) if (antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('una tira cortada no va a escala: el primer intervalo mide lo mismo con 5 sucesos que con 50', () => {
  const x2 = n => [...P.dibujar({ filas: [{ icono: 'punto', n, cada: 3, corta: true }] }).matchAll(/<circle cx="([\d.]+)"/g)].map(m => +m[1]);
  assert.deepEqual(x2(5), x2(50));
  assert.equal(x2(5).length, 3, 'solo los dos primeros y el último');
});
