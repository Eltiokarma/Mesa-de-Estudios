// Pruebas de la pieza «rm-trazos» (Trazos de figuras y perímetros): limpia, pura, de alto fijo, con sus objetos marcados
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con
// números y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la
// pieza (Lee, el juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y
// «Ahora tú» en 60 semillas, y las mesas del laboratorio). Además: sin verde, y nada violeta (el color de lo que se busca)
// antes de responder; el vértice impar va en naranja y la copia de un tramo repetido, en turquesa.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-trazos.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { objeto: 'reja', ancho: 10, alto: 6, nodos: [{ id: 'A', x: 2, y: 1, num: 2 }, { id: 'B', x: 8, y: 1, num: 3, papel: 'impar' }, { id: 'C', x: 8, y: 5, num: 3, papel: 'impar' }, { id: 'D', x: 2, y: 5, num: 2 }],
    aristas: [{ de: 'A', a: 'B', largo: '6 cm', lado: -1 }, { de: 'B', a: 'C', largo: '4 cm', rep: true }, { de: 'C', a: 'D', largo: '6 cm' }, { de: 'D', a: 'A', largo: '4 cm' }] },
  { objeto: 'hoja', ancho: 10, alto: 5, nodos: [{ id: 'A', x: 2, y: 1, etq: 'A', lado: 'arriba' }, { id: 'B', x: 8, y: 1, etq: 'B', lado: 'arriba' }, { id: 'O', x: 5, y: 4, etq: 'O', lado: 'abajo' }], aristas: [{ de: 'A', a: 'O' }, { de: 'O', a: 'B', papel: 'tenue' }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/trazos-y-perimetros.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib, antes) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {}, antes: !!antes }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo, true);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo, true);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: Object.assign({}, idea.mira.base || {}, paso.estado) });
    const fr = Teoria.figuraRegla(idea);
    add(`${idea.id} regla`, fr.pieza || p, fr);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s);
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, a.dibujo, true);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of (r.pasos || []).entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  for (const m of def.laboratorio || []) {
    if (m.pieza !== P.id || typeof m.dibujo !== 'function') continue;
    const base = Teoria.inicio(m), casos = Teoria.grilla(m.controles || []);
    for (let i = 0; i < casos.length; i += Math.max(1, Math.floor(casos.length / 300))) add(`mesa ${m.id} ${JSON.stringify(casos[i])}`, m.pieza, m.dibujo(Object.assign({}, base, casos[i])));
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);
const CORTES = [0, 1, 2, 3, 4, 5];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 600, `${TEORIA.length} figuras`);
  for (const id of ['un-solo-trazo', 'recorrido-minimo', 'extremos-fijos', 'piezas-juntas', 'deslizar-lados', 'arcos-que-suman']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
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

test('antes de responder no hay nada violeta: el color de lo que se busca aparece recién al resolver', () => {
  for (const { donde, datos, estado, antes } of TEORIA) if (antes && /predice|ahora tú/.test(donde)) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('el vértice impar va en naranja y la copia de un tramo repetido en turquesa', () => {
  const s = P.dibujar(MUESTRAS[0], {});
  assert.match(s, /var\(--c-o\)/);
  assert.match(s, /var\(--c-i\)/);
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    if (datos.objeto) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(R.altoDe(P.dibujar(f.datos, f.estado)));
  assert.ok(Object.keys(porIdea).length >= 5);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

test('todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) assert.ok(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de ${alto}`);
  }
});

// Choques con la forma real, no con la caja: en esta pieza hay diagonales y arcos, y la caja de una diagonal cubre medio
// lienzo. Un trazo (line o path de M y L) es una serie de segmentos con su medio grosor; un círculo, un círculo; un
// rectángulo, su caja. Un rótulo choca si su caja (la de rm-pruebas.js) toca la forma con más de 0,5 de margen.
function formas(svg) {
  const out = [], num = (a, k) => { const m = a.match(new RegExp(`\\s${k}="(-?[\\d.]+)"`)); return m ? +m[1] : null; };
  for (const m of svg.matchAll(/<(line|rect|circle|path)\b([^>]*)>/g)) {
    const [, tag, a] = m;
    if (/data-caja="si"|data-toque|fill="transparent"/.test(a)) continue;
    const w = num(a, 'stroke-width') || 0;
    if (tag === 'line') out.push({ tag, segs: [[num(a, 'x1'), num(a, 'y1'), num(a, 'x2'), num(a, 'y2')]], w });
    else if (tag === 'circle') out.push({ tag, c: [num(a, 'cx'), num(a, 'cy'), num(a, 'r') + w / 2] });
    else if (tag === 'rect') out.push({ tag, caja: { x0: num(a, 'x') - w / 2, y0: num(a, 'y') - w / 2, x1: num(a, 'x') + num(a, 'width') + w / 2, y1: num(a, 'y') + num(a, 'height') + w / 2 } });
    else {
      const d = (a.match(/\sd="([^"]+)"/) || [])[1] || '', pts = [...d.matchAll(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].map(q => [+q[1], +q[2]]);
      if (/Z/.test(d) && pts.length) pts.push(pts[0]);
      // Una punta de flecha (relleno, de tres puntos) cuenta como su caja.
      if (pts.length <= 4 && /Z/.test(d)) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); out.push({ tag, caja: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } }); }
      else out.push({ tag, segs: pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]), w });
    }
  }
  return out;
}
function segToca(b, [x1, y1, x2, y2], e) {
  const X0 = b.x0 - e, X1 = b.x1 + e, Y0 = b.y0 - e, Y1 = b.y1 + e, dx = x2 - x1, dy = y2 - y1;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x1 - X0], [dx, X1 - x1], [-dy, y1 - Y0], [dy, Y1 - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return true;
}
function toca(b, f) {
  const h = 0.5;
  if (f.segs) return f.segs.some(sg => segToca(b, sg, f.w / 2 - h));
  if (f.c) { const [cx, cy, r] = f.c, px = Math.max(b.x0, Math.min(cx, b.x1)), py = Math.max(b.y0, Math.min(cy, b.y1)); return Math.hypot(px - cx, py - cy) < r - h; }
  return R.pisa(b, f.caja);
}

test('ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos que lo contienen)', () => {
  const malos = [];
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), txt = R.cajas(s).filter(b => b.tag === 'text'), fs = formas(s);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) if (R.pisa(txt[i], txt[j])) malos.push(`${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const f of fs) if (toca(txt[i], f)) malos.push(`${donde} (corte ${c}): «${txt[i].txt}» pisa un ${f.tag}`);
    }
  }
  assert.deepEqual([...new Set(malos.map(m => m.replace(/ \(corte \d\)/, "")))].slice(0, 30), [], `${malos.length} choques`);
});

module.exports = { formas, toca };
