// Pruebas de la pieza «trig-ct» (la C.T. con un objeto de fondo, para «Circunferencia trigonométrica»): cada objeto se
// dibuja sin NaN ni colores fijos, es puro, marcado como dibujo de prueba y con su texto alternativo. Con números
// (docs/molde-unidad.md §6): en todas las figuras de la teoría (juego en su grilla, Predice, Mira, regla, ejemplos y
// «Ahora tú» y «Así se resuelve» en 60 semillas), los rótulos quedan dentro del lienzo con 4 de margen y ninguno pisa a otro.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Kit = require('../kit.js');
const T = require('../trazo.js');
const P = require('./trig-ct.js');

const MUESTRAS = [
  { objeto: { tipo: 'carrete' } }, { objeto: { tipo: 'pedal', pedal: 60 } }, { objeto: { tipo: 'pared', paredes: ['x', 'y'], lampara: 30 }, ventana: { x: [-1.5, 1.7], y: [-2.3, 2.3] } },
  { objeto: { tipo: 'pileta' }, ventana: { x: [-2.4, 2.4], y: [-2.4, 2.4] } }, { objeto: { tipo: 'molino', aspa: 45 } },
  { objeto: { tipo: 'ventana' }, poligonos: [{ puntos: [[0, 0], [1, 0], [0.5, 0.8]], color: 'f' }] },
].map(d => Object.assign({ ventana: { x: [-1.45, 1.45], y: [-1.45, 1.45] }, circulos: [{ r: 1 }] }, d));

function cajas(svg) {
  const out = [];
  for (const m of svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)) {
    const x = +m[1], y = +m[2], tam = +m[3], resto = m[4], texto = m[5];
    const peso = /font-weight="700"/.test(resto) ? 700 : 400, ancla = (resto.match(/text-anchor="(\w+)"/) || [])[1] || 'start';
    const w = T.ancho(texto, tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    out.push([x0, y - 0.72 * tam, x0 + w, y + 0.18 * tam, texto]);
  }
  return out;
}
function revisarRotulos(svg) {
  const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = +m[1], H = +m[2], cs = cajas(svg), malos = [];
  for (const c of cs) if (c[0] < 4 - 1e-6 || c[2] > W - 4 + 1e-6 || c[1] < 4 - 1e-6 || c[3] > H - 4 + 1e-6) malos.push(`«${c[4]}» se sale`);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const a = cs[i], b = cs[j], dx = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), dy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    if (dx > 1 && dy > 1) malos.push(`«${a[4]}» pisa «${b[4]}»`);
  }
  return malos;
}

test('cada objeto: SVG sano, puro, con data-prueba y texto alternativo; solo currentColor y var(--c-*)', () => {
  assert.equal(Kit.piezas['trig-ct'], P);
  assert.deepEqual([...P.OBJETOS].sort(), ['carrete', 'molino', 'pared', 'pedal', 'pileta', 'ventana']);
  for (const d of MUESTRAS) {
    const svg = P.dibujar(d, {});
    assert.ok(!/NaN|undefined|Infinity/.test(svg), d.objeto.tipo);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg), `${d.objeto.tipo}: color fijo`);
    assert.match(svg, new RegExp(`data-objeto="${d.objeto.tipo}" data-prueba="si"`));
    assert.match(svg, /role="img" aria-label="[^"]{20,}"/);
    assert.equal(svg, P.dibujar(d, {}), 'pura');
    assert.match(svg, /^<svg[^>]*><g class="kit-objeto"/, 'el objeto va detrás');
  }
  assert.ok(!/kit-objeto/.test(P.dibujar({ ventana: { x: [-2, 2], y: [-2, 2] } }, {})), 'sin objeto es trig-pos tal cual');
});

test('todas las figuras de la teoría: rótulos dentro del lienzo con 4 de margen y sin pisarse', () => {
  const RAIZ = path.join(__dirname, '..', '..', '..');
  const def = require(path.join(RAIZ, 'contenido/teoria/trigonometria/circunferencia-trigonometrica.js'));
  const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
  const figs = [], add = (d, fig, pz) => { if (fig && fig.datos && (fig.pieza || pz) === 'trig-ct') figs.push([d, fig.datos, fig.estado || {}]); };
  for (const idea of def.ideas) {
    const pz = idea.pieza;
    (idea.lee.tarjetas || []).forEach((t, k) => add(`${idea.id} lee ${k}`, t.dibujo, t.pieza || pz));
    for (const v of Teoria.grilla(idea.juega.controles)) add(`${idea.id} juego ${JSON.stringify(v)}`, idea.juega.dibujo(v), pz);
    add(`${idea.id} predice`, idea.predice.dibujo, pz); add(`${idea.id} revelar`, idea.predice.revelar, pz);
    idea.mira.pasos.forEach((p, k) => add(`${idea.id} mira ${k}`, { datos: idea.mira.datos, estado: p.estado }, pz));
    add(`${idea.id} regla`, idea.regla.dibujo, pz);
    (idea.ejemplos || []).forEach((e, k) => add(`${idea.id} ejemplo ${k + 1}`, e.figura, pz));
    for (let s = 0; s < 60; s++) {
      const r = idea.resuelve.generar(s), a = idea.ahoraTu.generar(s);
      add(`${idea.id} resuelve ${s}`, r.dibujo, pz); add(`${idea.id} ahora ${s}`, a.dibujo, pz); if (a.solucion) add(`${idea.id} ahora ${s} solución`, a.solucion.dibujo, pz);
    }
  }
  assert.ok(figs.length > 300, `${figs.length} figuras`);
  const malos = [], vistos = new Set();
  for (const [donde, datos, estado] of figs) {
    const svg = P.dibujar(datos, estado);
    if (vistos.has(svg)) continue;
    vistos.add(svg);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), donde);
    for (const m of revisarRotulos(svg)) malos.push(`${donde}: ${m}`);
  }
  assert.deepEqual(malos.slice(0, 30), [], `${malos.length} rótulos con problemas`);
});

// Lector en frío, ronda 1 (1 dic): la lámpara lleva sus dos conos de luz y la torre del molino su suelo, para que no se lea
// como un aspa más larga que el radio.
test('objetos reconocibles: la lámpara con dos conos de luz; el molino con la torre sobre el suelo y aspas de largo r', () => {
  const lamp = P.dibujar(MUESTRAS[2], {}).match(/<g class="kit-objeto" data-objeto="pared"[\s\S]*?<\/g>/)[0];
  assert.equal((lamp.match(/fill-opacity="0.09" stroke="none"/g) || []).length, 2, 'la lámpara sin sus dos haces');
  const mol = P.dibujar(MUESTRAS[4], {}).match(/<g class="kit-objeto" data-objeto="molino"[\s\S]*?<\/g>/)[0];
  assert.match(mol, /stroke-dasharray="4 3"/, 'la torre no se distingue de un aspa');
  assert.equal((mol.match(/<line /g) || []).length, 1, 'el molino sin la línea del suelo');
});
