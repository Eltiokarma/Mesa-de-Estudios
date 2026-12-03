// Pruebas de la pieza «arit-porcentaje» (Tanto por ciento y operaciones comerciales): limpia, pura, de alto fijo, marcada
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números
// y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el
// juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta, que el aula dibuja un
// alumno por figura y que las barras van a escala. Usa las cajas y las pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-porcentaje.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'aula', alumnos: 40, marcados: 14, titulo: 'Aula de 5.º', rotulo: { t: 'B = 40', papel: 'dato' }, pie: 'A = 14 marcados' },
  { escena: 'aula', alumnos: 0, marcados: 9, desconocido: true, titulo: 'Otra aula', rotulo: '9 son el 25 %', cajaTexto: 'el resto: ?' },
  { escenas: [{ escena: 'objeto', icono: 'mochila', lineas: ['Mochila', { t: 'Antes: S/ 80', papel: 'dato' }] },
    { escena: 'etiquetas', items: [{ titulo: 'Antes', monto: { t: 'S/ 80', papel: 'dato' } }, { titulo: 'Ahora', monto: 'S/ 92' }], flechas: [{ t: '+15 %', papel: 'factor' }] }] },
  { escena: 'etiquetas', items: [{ titulo: 'Precio', monto: { t: 'S/ 200', papel: 'dato' } }, { titulo: '1.er cupón', monto: 'S/ 180', pie: 'paga el 90 %' }, { titulo: '2.º cupón', monto: { t: 'S/ 162', papel: 'seguro' } }],
    flechas: [{ t: '−10 %', papel: 'factor' }, { t: '−10 %', papel: 'factor' }] },
  { escena: 'boleta', filas: [{ t: 'Valor de venta', monto: { t: 'S/ 300', papel: 'dato' } }, { t: 'IGV 18 %', monto: 'S/ 54' }, { t: 'Total', monto: 'S/ 354', negrita: true }] },
  { escena: 'barras', barras: [{ rotulo: 'Costo', valor: 120, papel: 'dato', texto: 'S/ 120' }, { rotulo: 'Precio de lista', valor: 192, texto: 'S/ 192', tramo: { desde: 144, hasta: 192 } }, { rotulo: 'Venta', valor: 144, papel: 'seguro', texto: 'S/ 144' }] },
  { escena: 'tabla', columnas: [{ t: 'Aula' }, { t: 'Alumnos', papel: 'dato' }, { t: 'Con lentes' }], filas: [['5.º A', '20', '4'], ['5.º B', '80', '32']] },
  { escenas: [{ escena: 'objeto', icono: 'casaca', lineas: ['Casaca'] }, { escena: 'objeto', icono: 'chompa', lineas: ['Chompa'] }, { escena: 'objeto', icono: 'polo', lineas: ['Polo'] }, { escena: 'objeto', icono: 'cuaderno', lineas: ['Cuaderno'] }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/porcentajes.js');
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
  const vs = ['alumno', 'mochila', 'casaca', 'chompa', 'polo', 'cuaderno'].map(x => P.icono(x, 40, 40));
  assert.equal(new Set(vs).size, vs.length);
});

test('el aula dibuja un alumno por figura y rellena solo los marcados', () => {
  for (const [n, k] of [[20, 0], [25, 6], [40, 14], [36, 9]]) {
    const s = P.dibujar({ escena: 'aula', alumnos: n, marcados: k }, {});
    assert.equal((s.match(/<circle /g) || []).length, n, `${n} alumnos`);
    assert.equal((s.match(/<circle [^>]*fill-opacity="0.85"/g) || []).length, k, `${k} marcados`);
  }
});

test('las barras van a la misma escala: el largo es proporcional al valor', () => {
  const s = P.dibujar({ escena: 'barras', barras: [{ rotulo: 'a', valor: 100 }, { rotulo: 'b', valor: 125 }, { rotulo: 'c', valor: 50 }] }, {});
  const ws = [...s.matchAll(/<rect data-caja="si" x="8" y="[\d.]+" width="([\d.]+)" height="18"/g)].map(m => +m[1]);
  assert.equal(ws.length, 3);
  assert.ok(Math.abs(ws[1] / ws[0] - 1.25) < 0.01 && Math.abs(ws[2] / ws[0] - 0.5) < 0.01, ws.join(', '));
});

test('restoDesde: el aula de Mira no deja contar la base antes de su paso, y el alto no cambia (lector, 3 dic)', () => {
  const d = { escena: 'aula', alumnos: 36, marcados: 9, restoDesde: 2, cajaTexto: 'el resto del aula: ?' };
  const antes = P.dibujar(d, { corte: 1 }), despues = P.dibujar(d, { corte: 2 });
  assert.equal((antes.match(/<circle /g) || []).length, 9, 'antes: solo los 9 marcados');
  assert.ok(/el resto del aula: \?/.test(antes), 'antes: la caja del resto');
  assert.equal((despues.match(/<circle /g) || []).length, 36, 'después: el aula entera');
  const alto = s => s.match(/viewBox="0 0 320 ([\d.]+)"/)[1];
  assert.equal(alto(antes), alto(despues));
});

test('barras: el tramo punteado no tapa el monto ni el rótulo (lector, 3 dic)', () => {
  const s = P.dibujar({ escena: 'barras', barras: [{ rotulo: 'Precio de lista (PL)', valor: 180, texto: 'S/ 180' }, { rotulo: 'Venta (Pv), con 10 % de rebaja', valor: 162, texto: 'S/ 162', tramo: { desde: 162, hasta: 180 } }] }, {});
  const r = [...s.matchAll(/<rect[^>]*stroke-dasharray="4 3"[^>]*>/g)][0][0];
  const x = +r.match(/ x="([\d.]+)"/)[1], w = +r.match(/ width="([\d.]+)"/)[1], y = +r.match(/ y="([\d.]+)"/)[1];
  const t = [...s.matchAll(/<text[^>]* x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</g)].find(m => /162/.test(m[3]));
  assert.ok(+t[1] >= x + w + 4, `el monto empieza en ${t[1]}, dentro del tramo (${x}–${x + w})`);
  const rotulo = [...s.matchAll(/<text[^>]* x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</g)].find(m => /rebaja/.test(m[3]));
  assert.ok(y >= +rotulo[2] + 4, `el tramo (y ${y}) toca el rótulo (base ${rotulo[2]})`);
});
