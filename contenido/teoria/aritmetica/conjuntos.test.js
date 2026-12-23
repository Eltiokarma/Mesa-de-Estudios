// Pruebas propias de la unidad Conjuntos (etapa 18): que cada letra lleve siempre su color (A naranja, B turquesa,
// C carmín, lo pedido violeta) y que ninguna figura use verde; que los diagramas y las tablas quepan en el lienzo sin
// rótulos encimados; que los ejemplos tipo examen tengan su correcta una sola vez y la letra bien dicha; que la mesa
// 3D de la Mesa 8 siga primera, con su id y sus ideas; y que la mesa de conteo reparta el universo sin perder a nadie.
// Las cuentas de los ejemplos se revisan al cargar (comprobar); los ejercicios generados los revisa
// plantillas/conjuntos-practica/generador.test.js con cálculo independiente.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const R = require('../../../nucleo/kit/piezas/rm-pruebas.js');
const def = require('./conjuntos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const COLOR = { A: 'c-o', B: 'c-i', C: 'c-h' };
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : x.negrita !== undefined ? x.negrita : '') : String(x === undefined || x === null ? '' : x));

// Todas las figuras de la unidad: { donde, pieza, datos, estado }.
function figuras(semillas = 60) {
  const out = [], add = (donde, pieza, dib) => { if (dib && dib.datos) out.push({ donde, pieza: dib.pieza || pieza, datos: dib.datos, estado: dib.estado || {} }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, p, idea.predice.dibujo);
    add(`${idea.id} revelar`, p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    add(`${idea.id} regla`, p, idea.regla.dibujo);
    for (const [i, e] of idea.ejemplos.entries()) add(`${idea.id} ejemplo ${i + 1}`, p, e.figura);
    for (let s = 0; s < semillas; s++) {
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, idea.ahoraTu.generar(s).dibujo);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, idea.resuelve.generar(s).dibujo);
    }
  }
  for (const m of def.laboratorio) {
    if (m.id === 'espacio-3d') continue;
    const base = Teoria.inicio(m), casos = Teoria.grilla(m.controles || []);
    for (let i = 0; i < casos.length; i += Math.max(1, Math.floor(casos.length / 200))) add(`mesa ${m.id} ${JSON.stringify(casos[i])}`, m.pieza, m.dibujo(Object.assign({}, base, casos[i])));
  }
  return out;
}
const FIGS = figuras();
const svg = f => Kit.piezas[f.pieza].dibujar(f.datos, f.estado);

test('Conjuntos: seis ideas en el orden de la propuesta, 15 ejemplos cada una (5 por nivel)', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ['pertenencia', 'potencia', 'operaciones', 'conteo', 'tres-grupos', 'cartesiano']);
  for (const i of def.ideas) for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
});

test('Conjuntos: la mesa 3D de la Mesa 8 sigue primera, con su id, su pieza y sus ideas', () => {
  assert.equal(def.laboratorio[0].id, 'espacio-3d');
  assert.equal(def.laboratorio[0].pieza, 'ari-conjuntos-3d');
  assert.deepEqual(def.laboratorioIdeas['espacio-3d'], ['pertenencia', 'conteo', 'potencia', 'cartesiano']);
  for (const r of ['/nucleo/conjuntos3d.js', '/nucleo/kit/piezas/ari-conjuntos-3d.js']) assert.ok(def.requiere.includes(r), r);
});

test('Conjuntos: cada letra pintada lleva su color (o violeta si es la respuesta), y ninguna figura usa verde', () => {
  const revisa = (donde, x) => {
    if (Array.isArray(x)) return x.forEach(y => revisa(donde, y));
    // Una respuesta que es un conjunto (A ∪ B = B) va en violeta, el color de lo que se pide.
    if (x && typeof x === 'object' && x.v && COLOR[x.t] && x.v !== 'c-f') assert.equal(x.v, COLOR[x.t], `${donde}: ${x.t} en ${x.v}`);
  };
  for (const idea of def.ideas) {
    for (const l of idea.juega.leyenda) revisa(`${idea.id} leyenda`, l.s);
    for (const p of idea.mira.pasos) revisa(`${idea.id} mira`, p.ecuacion);
    revisa(`${idea.id} regla`, idea.regla.ecuacion);
    for (let s = 0; s < 400; s++) {
      const a = idea.ahoraTu.generar(s), r = idea.resuelve.generar(s);
      revisa(`${idea.id} ahora tú ${s}`, [a.pregunta, a.solucion.texto, a.solucion.ecuacion || []]);
      revisa(`${idea.id} resuelve ${s}`, [r.enunciado, r.respuesta, ...r.pasos.map(p => [p.texto, p.ecuacion || []])]);
    }
  }
  for (const f of FIGS) assert.ok(!/var\(--c-d\)/.test(svg(f)), `${f.donde}: verde`);
});

// El rectángulo del universo de arit-venn va a 3 del borde (su grosor llega justo ahí): el margen aquí es 3.
test('Conjuntos: los diagramas, las tablas y la feria caben en el lienzo, sin rótulos encimados', () => {
  assert.ok(FIGS.length > 150, `${FIGS.length} figuras`);
  for (const f of FIGS) {
    const s = svg(f), alto = R.altoDe(s);
    assert.ok(!/NaN|undefined|Infinity/.test(s), f.donde);
    const bs = R.cajas(s), txt = bs.filter(b => b.tag === 'text');
    for (const b of bs) assert.ok(b.x0 >= 2.99 && b.x1 <= 317.01 && b.y0 >= 2.99 && b.y1 <= alto - 2.99, `${f.donde}: ${b.tag} ${b.txt || ''} fuera`);
    // Las listas, con holgura de 4 a cada lado (las iniciales de una lonchera, «N P», van juntas a propósito): el ancho medido se queda corto con las cifras tabulares (la lista de una zona del
    // diagrama se veía pegada a la de al lado con 4 de separación medida).
    const ancho = b => Object.assign({}, b, { x0: b.x0 - 4, x1: b.x1 + 4 });
    for (let i = 0; i < txt.length; i++) for (let j = i + 1; j < txt.length; j++) assert.ok(!R.pisa(...(txt[i].txt.length > 2 && txt[j].txt.length > 2 ? [ancho(txt[i]), ancho(txt[j])] : [txt[i], txt[j]])), `${f.donde}: «${txt[i].txt}» pisa «${txt[j].txt}»`);
  }
});

test('Conjuntos: los ejemplos tipo examen tienen su correcta una vez, la letra bien dicha y cada otra letra explicada', () => {
  const cuenta = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const idea of def.ideas) for (const e of idea.ejemplos.filter(x => x.nivel === 3)) {
    const letra = e.respuesta[0].negrita, k = 'ABCDE'.indexOf(letra);
    assert.ok(k >= 0, e.titulo);
    assert.equal(plano(e.respuesta.slice(2)), e.alternativas[k], e.titulo);
    assert.equal(new Set(e.alternativas).size, 5, e.titulo);
    const explicadas = e.solucion.flatMap(l => (Array.isArray(l.texto) ? l.texto : [])).filter(x => x && x.negrita).map(x => x.negrita);
    assert.deepEqual(explicadas.sort(), 'ABCDE'.split('').filter(x => x !== letra), e.titulo);
    cuenta[letra]++;
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('Conjuntos: la mesa de conteo reparte U en cuatro regiones que suman n(U), o dice por qué no se puede', () => {
  const m = def.laboratorio.find(x => x.id === 'conteo-universo'), base = Teoria.inicio(m);
  for (const v of Teoria.grilla(m.controles)) {
    const w = Object.assign({}, base, v), d = m.dibujo(w).datos.regiones, lec = plano(m.lectura(w));
    const x = Math.min(w.x, w.a, w.b);
    if (w.a + w.b - x > w.u) { assert.match(lec, /más que/); continue; }
    assert.equal(+d.A + +d.AB + +d.B + +d[''], w.u, JSON.stringify(w));
    assert.equal(+d.A + +d.AB, w.a); assert.equal(+d.B + +d.AB, w.b);
  }
});
