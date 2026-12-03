// Pruebas de la pieza «rm-cronos» (Relojes y calendarios): limpia, pura, de alto fijo, marcada como dibujo de prueba,
// todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color (sin verde; carmín solo en el ángulo), que nada de lo que se ve antes de
// responder trae violeta y que las agujas están donde dicen las cuentas. Usa las cajas de rm-pruebas.js; no usa sus
// pruebas comunes porque esas prohíben el carmín, que aquí es el color del ángulo entre las agujas.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-cronos.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'dia' },
  { escena: 'dia', t: 18, rotHora: { t: '18:00', papel: 'seguro' }, rotPaso: { t: 'P = 18 h', papel: 'dato' }, rotFalta: { t: 'F = 6 h', papel: 'factor' }, rotTotal: '24 h' },
  { escena: 'dia', desde: 7, hasta: 13, t: 11, escala: 'puntas', rotPaso: '4 h', rotFalta: '2 h', rotTotal: '6 h' },
  { escena: 'reloj', relojes: [{ h: 3, m: 30, arco: { t: '75°', papel: 'angulo' } }] },
  { escena: 'reloj', relojes: [{ h: 8, m: 20, arco: { t: '?', papel: 'angulo' }, fantasmaH: 8 }] },
  { escena: 'reloj', relojes: [{ h: 9, m: 12, tinta: true, rotulo: 'puesto' }], },
  { escena: 'semana', inicio: 0, hoy: 'hoy', fin: 2, finRotulo: 'en 100 días', salto: { t: '+2', papel: 'factor' }, cuenta: '100 = 7 × 14 + 2' },
  { escena: 'mes', titulo: 'Setiembre 2025', inicio: 0, dias: 30, marcas: [{ d: 1, papel: 'dato' }, { d: 28, papel: 'seguro' }] },
  { escena: 'mes', titulo: 'Febrero 2028', inicio: 1, dias: 29, marcas: [{ d: 29, pregunta: true }] },
  { escena: 'anios', fecha: '28 de julio', filas: [{ anio: 2025, dia: 'lunes', papel: 'dato' }, { anio: 2028, dia: 'viernes', salto: '+2', cruza: true }, { anio: 2031, pregunta: true }] },
  { escena: 'anios', modo: 'regla', filas: [{ anio: 1900, d4: true, d100: true, d400: false, dias: 365 }, { anio: 2000, d4: true, d100: true, d400: true, pregunta: true }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/cronometria-y-calendarios.js');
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
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);
const CORTES = [0, 1, 2, 3, 4];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 600, `${TEORIA.length} figuras`);
  for (const id of ['que-hora-es', 'angulo-agujas', 'hora-por-angulo', 'adelantos', 'dia-de-la-semana', 'bisiestos']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
});

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo y sin verde', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30, donde);
    assert.ok(!/NaN|undefined/.test(P.alt(datos)), donde);
    assert.ok(!/var\(--c-d\)/.test(s), `${donde}: verde junto al naranja`);
  }
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(R.altoDe(P.dibujar(f.datos, f.estado)));
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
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

test('papeles de color fijos: violeta solo en lo seguro y carmín solo en el ángulo', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', angulo: 'h', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
    if (datos.escena !== 'reloj') assert.ok(!/var\(--c-h\)/.test(s), `${donde}: carmín fuera del reloj`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 300, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('las agujas: minutero 6° por minuto; el horario 30° por hora y 0,5° por minuto', () => {
  assert.equal(P.angulos.minutero(20), 120);
  assert.equal(P.angulos.horario(8, 20), 250);
  assert.equal(P.angulos.horario(3, 30), 105);
  assert.equal(P.angulos.horario(15, 0), 90);
  // 8:20 → 130°; 3:30 → 75°; 10:10 → 115°.
  const menor = (h, m) => { const d = Math.abs(P.angulos.horario(h, m) - P.angulos.minutero(m)); return Math.min(d, 360 - d); };
  assert.equal(menor(8, 20), 130); assert.equal(menor(3, 30), 75); assert.equal(menor(10, 10), 115);
  // El dibujo cambia si el horario se corre con los minutos.
  assert.notEqual(P.dibujar({ escena: 'reloj', relojes: [{ h: 8, m: 0 }] }, {}), P.dibujar({ escena: 'reloj', relojes: [{ h: 8, m: 20 }] }, {}));
});

test('lo que dice el dato se ve: el «?» de lo pedido y la marca de «pasa» en el 29 de febrero', () => {
  assert.ok(P.dibujar({ escena: 'anios', fecha: 'x', filas: [{ anio: 2027, dia: 'domingo' }, { anio: 2028, pregunta: true }] }, {}).includes('>?<'));
  assert.ok(P.dibujar({ escena: 'anios', fecha: 'x', filas: [{ anio: 2028, dia: 'viernes', salto: '+2', cruza: true }] }, {}).includes('>pasa<'));
  assert.ok(P.dibujar({ escena: 'mes', titulo: 'x', inicio: 0, dias: 30, marcas: [{ d: 28, pregunta: true }] }, {}).includes('>?<'));
  const escenas = ['dia', 'reloj', 'semana', 'mes', 'anios'].map(e => P.dibujar({ escena: e }, {}));
  assert.equal(new Set(escenas).size, escenas.length);
});
