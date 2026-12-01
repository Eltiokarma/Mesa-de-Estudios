// Pruebas de la pieza «rm-enunciado» (Planteo de ecuaciones): limpia, pura, de alto fijo, marcada como dibujo de prueba,
// todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora
// tú» en 60 semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta y que los
// rótulos del tanque quedan a la derecha del tanque. Usa las cajas de rm-pruebas.js; no usa sus comunes, porque esta
// unidad pinta el tiempo en carmín (los comunes son de la paleta de deducción, sin carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-enunciado.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'tanque', meta: 'Tanque de 720 L', capas: [{ f: 1 / 3, t: 'Quedan 240 L', papel: 'dato' }, { f: 1 / 6, usada: true, t: 'Martes: 1/3 de 360' }, { f: 1 / 2, usada: true, t: 'Lunes: 1/2 de 720' }], nota: [{ t: 'Quedan 240 L', papel: 'seguro' }] },
  { escena: 'tanque', llaves: ['A', 'B'], capas: [{ f: 1 / 6, papel: 'dato' }, { f: 1 / 3, papel: 'factor', t: 'Hora 1: 1/2' }, { f: 1 / 6, papel: 'dato' }, { f: 1 / 3, papel: 'factor', t: 'Hora 2: lleno' }] },
  { escena: 'bancas', filas: [{ rotulo: '3 por banca: 4 de pie', bancas: 12, por: 3, sentados: 36 }, { rotulo: { t: '4 por banca: 2 vacías', papel: 'factor' }, bancas: 12, por: 4, sentados: 40, papel: 'factor' }, { rotulo: '? bancas', bancas: '?', por: 5 }] },
  { escena: 'edades', columnas: ['Hace 3 años', 'Hoy', { t: 'En 6 años', papel: 'tiempo' }], personas: [{ nombre: 'Rosa', celdas: ['12', '15', '21'] }, { nombre: 'Lucía', alto: 0.8, celdas: ['6', '9', '?'] }] },
  { escena: 'ruta', origen: 'Puno', destino: 'Juliaca', D: { t: '120 km' }, viajes: [{ rotulo: 'A 40 km/h: 3 h', horas: 3, papel: 'dato' }, { rotulo: 'A 60 km/h: 2 h', horas: 2, papel: 'factor' }, { rotulo: 'Desde Juliaca', largo: 0.4, desde: 'der', horas: 2 }] },
  { escena: 'estante', meta: 'Con S/ 120', repisas: [{ rotulo: 'A S/ 8: 15 cuadernos', n: 15, papel: 'factor' }, { rotulo: 'A S/ 6: 20 cuadernos', n: 20 }, { rotulo: '? cuadernos', n: '?' }] },
  // Lector en frío (1 dic): una sola llave, el desagüe abajo, los de pie, las bancas vacías y a medias, cada vehículo y el río.
  { escena: 'tanque', meta: 'Llave y desagüe', llaves: ['A'], desague: 'B', capas: [{ f: 1 / 2, papel: 'dato', t: 'Hora 1' }] },
  { escena: 'bancas', filas: [{ rotulo: '5 por mesa: 10 de pie', bancas: '?', por: 5, pie: 10 }, { rotulo: { t: '6 por mesa: 3 vacías', papel: 'factor' }, bancas: '?', por: 6, vacias: 3, media: 2, papel: 'factor' }, { rotulo: '8 de 9 llenas', bancas: 9, por: 6, sentados: 48, pie: 4 }] },
  { escena: 'ruta', origen: 'A', destino: 'B', viajes: ['combi', 'auto', 'bus'].map((v, k) => ({ rotulo: v, vehiculo: v, largo: 0.3 + 0.3 * k })) },
  { escena: 'ruta', origen: 'A', destino: 'B', viajes: ['camion', 'moto', 'bici'].map((v, k) => ({ rotulo: v, vehiculo: v, largo: 0.9 - 0.3 * k, desde: k === 1 ? 'der' : 'izq' })) },
  { escena: 'ruta', rio: true, origen: 'Muelle', destino: 'Isla', viajes: [{ rotulo: 'Ida: 20 km/h', vehiculo: 'bote', papel: 'dato' }, { rotulo: 'Vuelta: 12 km/h', vehiculo: 'bote', desde: 'der', papel: 'factor' }] },
];

test('cada vehículo se dibuja distinto, el río no es la carretera, y salen el desagüe y los de pie', () => {
  const ruta = v => P.dibujar({ escena: 'ruta', viajes: [{ rotulo: 'x', vehiculo: v }] }, {});
  const vs = ['combi', 'auto', 'bus', 'camion', 'moto', 'bici', 'bote'].map(ruta);
  assert.equal(new Set(vs).size, vs.length);
  assert.notEqual(P.dibujar({ escena: 'ruta', rio: true }, {}), P.dibujar({ escena: 'ruta' }, {}));
  assert.ok(P.dibujar({ escena: 'tanque', desague: 'B' }, {}).length > P.dibujar({ escena: 'tanque' }, {}).length);
  const cuenta = f => (P.dibujar({ escena: 'bancas', filas: [f] }, {}).match(/stroke-dasharray="3 3"/g) || []).length;
  assert.equal(cuenta({ rotulo: 'x', bancas: '?', por: 4, vacias: 3 }), 3);
  assert.equal(cuenta({ rotulo: 'x', bancas: '?', por: 4 }), 0);
  // Un viaje de vuelta (desde: 'der') se ve desde el corte 0.
  assert.match(P.dibujar({ escena: 'ruta', viajes: [{ rotulo: 'Vuelta', desde: 'der', vehiculo: 'bote' }] }, { corte: 0 }), /<rect /);
  const pie = k => (P.dibujar({ escena: 'bancas', filas: [{ rotulo: 'x', bancas: '?', por: 4, pie: k }] }, {}).match(/<line /g) || []).length;
  assert.equal(pie(7) - pie(0), 7);
});

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/planteo-de-ecuaciones.js');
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

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo y sin verde', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30, donde);
    assert.ok(!/var\(--c-d\)/.test(s), `${donde}: verde (no va junto al naranja)`);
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

test('el tanque: sus rótulos quedan a la derecha del tanque, sin entrar en él; en el cuadro de edades, dentro de su celda', () => {
  const borde = P.constantes.TX + P.constantes.TW;
  for (const { donde, datos } of TODAS.filter(f => f.datos.escena === 'tanque')) {
    for (const b of R.cajas(P.dibujar(datos, { corte: 9 })).filter(b => b.tag === 'text' && b.y0 > 40 && !/^[AB]$/.test(b.txt) && !(datos.nota && [].concat(datos.nota).some(x => (x.t || x) === b.txt)) && b.txt !== datos.meta)) {
      assert.ok(b.x0 >= borde + 4, `${donde}: «${b.txt}» entra en el tanque (${b.x0.toFixed(1)} < ${borde + 4})`);
    }
  }
});

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', tiempo: 'h', seguro: 'f', tenue: 'tenue' });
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
