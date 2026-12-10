// Pruebas de la pieza «rm-datos» (Tablas, gráficos y suficiencia de datos): limpia, pura, de alto fijo, con su soporte
// marcado como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo,
// con números y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad (Lee, el
// juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en
// 60 semillas). Además: papeles de color (sin verde), nada violeta antes de responder, barras a la altura de su valor,
// sectores con su ángulo y rótulos fuera del círculo. Usa las cajas de rm-pruebas.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-datos.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'tabla', soporte: 'cuaderno', titulo: 'Quiosco: ventas del lunes', columnas: ['Mañana', 'Tarde', 'Total'], filas: ['Jugos', 'Panes', 'Total'], total: true, totalCol: true,
    celdas: [['28', '20', { t: '48', papel: 'factor' }], ['37', { t: '?', resalto: true }, ''], ['65', '', { t: '120', papel: 'factor' }]], nota: 'Unidades vendidas' },
  { escena: 'tabla', soporte: 'pizarra', titulo: 'Campeonato interaulas', columnas: ['PJ', 'PG', 'PE', 'PP', 'Pts'], filas: ['Cóndores', 'Pumas', 'Vicuñas', 'Halcones'], celdas: [['3', '2', '1', '0', '7'], ['3', '1', '1', '1', '4'], ['3', '1', '0', '2', '3'], ['3', '0', '2', '1', { t: '?', resalto: true }]] },
  { escena: 'barras', soporte: 'afiche', titulo: 'Venta de la semana (kg)', min: 40, max: 70, paso: 10, guias: true, barras: [{ n: 'Quinua', v: 60, papel: 'dato' }, { n: 'Cañihua', v: 50, papel: 'factor' }], nota: 'El eje empieza en 40' },
  { escena: 'barras', soporte: 'afiche', titulo: 'Libros prestados por día', min: 0, max: 40, paso: 10, barras: [{ n: 'Lun', v: 25, rot: true }, { n: 'Mar', v: 30, rot: true }, { n: 'Mié', v: null, rot: '?' }, { n: 'Jue', v: 15, rot: true }] },
  { escena: 'sectores', soporte: 'afiche', titulo: 'Deporte favorito', total: 'Total: 120 alumnos', partes: [{ n: 'Fútbol', g: 150, rot: '150°', papel: 'angulo', arco: true }, { n: 'Vóley', g: 90, rot: '90°' }, { n: 'Básquet', g: 72, rot: '?' }, { n: 'Otros', g: 48 }] },
  { escena: 'tarjetas', soporte: 'cuaderno', pregunta: '¿Cuánto cuesta un cuaderno?', infos: [{ n: 'I', t: '3 cuadernos y 2 lapiceros cuestan S/ 16.', marca: 'si' }, { n: 'II', t: 'Un cuaderno cuesta S/ 2 más que un lapicero.', marca: 'no' }], casos: ['Caso: S/ 2 y S/ 5', { t: 'Caso: S/ 4 y S/ 2', papel: 'seguro' }], nota: 'Dos casos cumplen I' },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/tablas-graficos-y-suficiencia.js');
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
const CORTES = [0, 1, 2, 3];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 900, `${TEORIA.length} figuras`);
  for (const id of ['doble-entrada', 'barras-y-sectores', 'porcentaje-y-base', 'partidos-y-puntos', 'tabla-de-goles', 'suficiencia']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
});

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo y sin verde', () => {
  for (const { donde, datos, estado } of TODAS) {
    const s = P.dibujar(datos, estado);
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), donde);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), `${donde}: color fijo`);
    assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s), donde);
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `${donde}: texto de ${t}`);
    assert.equal(s, P.dibujar(datos, estado), `${donde}: no es pura`);
    assert.ok(P.alt(datos).length > 30 && !/NaN|undefined/.test(P.alt(datos)), donde);
    assert.ok(!/var\(--c-d\)/.test(s), `${donde}: verde`);
  }
});

test('el alto no cambia con el corte ni con los controles del juego; el soporte va marcado como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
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

test('ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos y rellenos que lo contienen)', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const bs = R.cajas(P.dibujar(datos, Object.assign({}, estado, { corte: c }))), txt = bs.filter(b => b.tag === 'text'), otros = bs.filter(b => b.tag !== 'text' && !b.caja);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(txt[i], txt[j]), `${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const x of otros) assert.ok(!R.pisa(txt[i], x), `${donde} (corte ${c}): «${txt[i].txt}» pisa un ${x.tag} [${x.x0.toFixed(1)}, ${x.y0.toFixed(1)}, ${x.x1.toFixed(1)}, ${x.y1.toFixed(1)}]`);
    }
  }
});

test('sectores: cada rótulo queda fuera del círculo, y los ángulos son los de los datos', () => {
  const { CX, CY, R: radio } = P.constantes;
  for (const { donde, datos } of TODAS.filter(f => f.datos.escena === 'sectores')) {
    const g = P.geometria.sectores(datos);
    assert.ok(Math.abs(g[g.length - 1].a - 360) < 1e-6, `${donde}: los sectores suman ${g[g.length - 1].a}°`);
    const titulos = new Set([datos.titulo, datos.total, typeof datos.nota === 'string' ? datos.nota : null]);
    for (const b of R.cajas(P.dibujar(datos, { corte: 9 })).filter(b => b.tag === 'text' && !titulos.has(b.txt) && b.y0 > 62 && b.y1 < CY + radio + 34)) {
      const dx = Math.max(b.x0 - CX, 0, CX - b.x1), dy = Math.max(b.y0 - CY, 0, CY - b.y1);
      assert.ok(Math.hypot(dx, dy) >= radio + 2, `${donde}: «${b.txt}» toca el círculo`);
    }
  }
});

test('barras: el techo de cada barra está a la altura de su valor en la escala, y a media escala a mitad de camino', () => {
  const d = { escena: 'barras', titulo: 'x', min: 40, max: 70, paso: 10, barras: [{ n: 'A', v: 60 }, { n: 'B', v: 45 }] };
  const { YT, YB } = P.constantes;
  assert.equal(P.geometria.Y(d, 40), YB); assert.equal(P.geometria.Y(d, 70), YT);
  assert.ok(Math.abs(P.geometria.Y(d, 55) - (YT + YB) / 2) < 1e-9);
  const s = P.dibujar(d, {});
  assert.ok(s.includes(`y="${P.geometria.Y(d, 60)}"`) && s.includes(`y="${P.geometria.Y(d, 45)}"`));
  assert.notEqual(P.dibujar(Object.assign({}, d, { min: 0 }), {}), s, 'el eje cortado se dibuja distinto');
});

test('papeles de color fijos, y nada violeta antes de responder', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', angulo: 'h' });
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 700, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
  for (const { donde, datos } of TODAS) { const s = P.dibujar(datos, { corte: 9 }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, ''); assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo hallado`); }
});

test('lo pedido va con «?» y las escenas se distinguen', () => {
  assert.ok(P.dibujar(MUESTRAS[0], {}).includes('>?<'));
  assert.ok(P.dibujar(MUESTRAS[3], {}).includes('>?<'));
  const escenas = MUESTRAS.map(m => P.dibujar(m, {}));
  assert.equal(new Set(escenas).size, escenas.length);
});

// Lector en frío (10 dic): en el ejemplo del aumento, «1 200» y «1 000» del eje tocaban el borde del afiche (x = 8) y se
// comían el 1. Cada rótulo del eje empieza al menos 6 unidades dentro del borde.
test('los números del eje de barras no tocan el borde del soporte, también con miles', () => {
  const Tz = require('../trazo.js');
  for (const max of [60, 500, 1500, 2500]) {
    const s = P.dibujar({ escena: 'barras', soporte: 'afiche', titulo: 'Eje', min: 0, max, paso: max / 5, barras: [{ n: 'A', v: max / 2, rot: true }, { n: 'B', v: max / 5, rot: true }] }, {});
    for (const [, x, t] of s.matchAll(/<text[^>]*x="([\d.]+)"[^>]*text-anchor="end"[^>]*>([^<]+)<\/text>/g)) assert.ok(+x - Tz.ancho(t, 14) >= 8 + 6, `${t}: empieza en ${(+x - Tz.ancho(t, 14)).toFixed(1)}`);
  }
});
