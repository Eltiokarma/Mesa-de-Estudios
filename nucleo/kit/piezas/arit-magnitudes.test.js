// Pruebas de la pieza «arit-magnitudes» (Magnitudes proporcionales y reparto): limpia, pura, de alto fijo, marcada como
// dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no
// a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora
// tú» en 60 semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta y que las
// escenas de varias partes no se pisan. Usa las cajas y las pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-magnitudes.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'balanza', kg: 6, pantalla: [{ t: '6 kg', papel: 'dato' }, { t: 'S/ 18', papel: 'factor' }], pie: 'S/ 3 el kilo' },
  { escenas: [{ escena: 'tanque', capacidad: '600 L', lleno: 0.4, caudal: { t: '30 L/min', papel: 'dato' }, tiempo: { t: '20 min', papel: 'factor' } },
    { escena: 'grafica', x: { max: 60, nombre: 'L/min', color: 'o' }, y: { max: 60, nombre: 'min', color: 'i' }, lineas: [{ puntos: [[10, 60], [20, 30], [30, 20], [60, 10]], papel: 'factor' }], puntos: [{ x: 30, y: 20, papel: 'factor', rotulo: '(30; 20)' }] }] },
  { escena: 'olla', sacos: 6, personas: 60, rotuloSacos: { t: 'Víveres: 6 sacos', papel: 'dato' }, rotuloPersonas: 'Personas: 60', rotuloDias: { t: 'Alcanzan para 30 días', papel: 'factor' } },
  { escena: 'cuadrilla', aulas: 6, pintadas: 0.5, pintores: 6, rotuloAulas: '6 aulas', rotuloPintores: { t: '6 pintores', papel: 'dato' }, rotuloHoras: { t: '8 h al día', papel: 'factor' }, rotuloDias: { t: 'Días: ?', papel: 'seguro' } },
  { escena: 'sobres', sobres: [{ titulo: 'Grupo A', icono: 'grupo', indice: { t: '6 h', papel: 'dato' }, monto: { t: 'S/ 600', papel: 'seguro' } }, { titulo: 'Grupo B', icono: 'grupo', indice: { t: '4 h', papel: 'dato' }, monto: '?' }, { titulo: 'Grupo C', icono: 'grupo', indice: { t: '2 h', papel: 'dato' }, monto: '?' }], total: { t: 'Premio: S/ 1200', papel: 'factor' } },
  { escena: 'sobres', sobres: [{ titulo: 'Ana', icono: 'nieto', alto: 2, indice: { t: '2 años', papel: 'dato' }, monto: 'S/ 60' }, { titulo: 'Beto', icono: 'nieto', alto: 6, indice: { t: '6 años', papel: 'dato' }, monto: '?' }] },
  { escena: 'quesos', quesos: [{ ancho: 15, alto: 6, rotulo: '1 kg' }, { ancho: 30, alto: 12, rotulo: '? kg' }], escala: 3 },
  { escena: 'tabla', icono: 'taxi', columnas: [{ t: 'km', papel: 'dato' }, { t: 'cobro (S/)', papel: 'factor' }], filas: [['2', '8'], ['4', '12'], ['8', '?']] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/magnitudes-proporcionales.js');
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

R.comunes(P, TODAS, { minTeoria: 20 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(x => x.antes);
  assert.ok(antes.length > 10, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('cada ícono se dibuja distinto', () => {
  const vs = ['papa', 'saco', 'persona', 'pintor', 'olla', 'taxi', 'gota', 'reloj'].map(x => P.icono(x, 20, 30, 'dato'));
  assert.equal(new Set(vs).size, vs.length);
});

test('las escenas apiladas no se pisan: cada objeto empieza donde termina el anterior', () => {
  for (const { donde, datos } of TODAS) {
    const s = P.dibujar(datos, {});
    const bs = R.cajas(s).filter(b => b.tag === 'text');
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) assert.ok(!R.pisa(bs[i], bs[j]), `${donde}: «${bs[i].txt}» pisa «${bs[j].txt}»`);
  }
});

test('quesos a escala: el ancho dibujado es proporcional al ancho dado', () => {
  const s = P.dibujar({ escena: 'quesos', quesos: [{ ancho: 15, alto: 6, rotulo: 'a' }, { ancho: 30, alto: 12, rotulo: 'b' }], escala: 3 }, {});
  const rx = [...s.matchAll(/<ellipse data-caja="si" cx="[\d.]+" cy="[\d.]+" rx="([\d.]+)"/g)].map(m => +m[1]);
  assert.deepEqual(rx, [22.5, 45]);
});
