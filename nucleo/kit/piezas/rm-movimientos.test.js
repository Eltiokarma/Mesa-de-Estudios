// Pruebas de la pieza «rm-movimientos» (Movimiento y comparación de figuras): limpia, pura, de alto fijo, con sus objetos
// marcados como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo,
// con números y no a ojo (docs/molde-unidad.md §6), en todas las figuras de la unidad que usan la pieza (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: sin verde, nada violeta antes de responder, y cada vértice dibujado donde dicen sus coordenadas
// (una sola escala para los dos ejes).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-movimientos.js');
const R = require('./rm-pruebas.js');

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/transformaciones-de-figuras.js');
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
      if (a.solucion) add(`${idea.id} ahora tú ${s} solución`, idea.ahoraTu.pieza || p, a.solucion.dibujo);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of (r.pasos || []).entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const CORTES = [0, 1, 2, 3];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 600, `${TEORIA.length} figuras`);
  for (const id of ['mover-sin-deformar', 'girar-alrededor', 'reflejar-en-eje', 'semejanza', 'rodamiento', 'area-barrida']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
});

test('limpia: sin NaN, sin colores fijos, sin ids ni scripts, texto de 14 o más, pura, con texto alternativo y sin verde', () => {
  for (const { donde, datos, estado } of TEORIA) {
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
  for (const { donde, datos, estado, antes } of TEORIA) if (antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('escala: cada vértice de cada figura está donde dicen sus coordenadas, con la misma escala en x y en y', () => {
  for (const { donde, datos } of TEORIA) {
    const g = P.geometria(datos), [x0, x1, y0, y1] = g.v, k = (316 - 4 - 2 * 18) / (x1 - x0);
    void k;
    for (const f of datos.figuras || []) {
      const s = P.dibujar(Object.assign({}, datos, { figuras: [Object.assign({}, f, { nombres: null, foto: false, marca: undefined, estrella: undefined, desde: 0, hasta: undefined })], puntos: [], lineas: [], arcos: [], sectores: [], ruedas: [], cotas: [], textos: [], chinche: undefined, espejo: undefined, objeto: null, cuadricula: 0, ejes: false, piso: undefined }), {});
      const d = [...s.matchAll(/<path d="M([^"]+?)Z?"/g)].map(m => m[1]).pop();
      const pts = d.split('L').map(q => q.trim().split(' ').map(Number));
      assert.equal(pts.length, f.puntos.length, donde);
      f.puntos.forEach((q, i) => {
        // Con y hacia arriba: el lienzo baja cuando y sube; un paso de 1 en x mide lo mismo que un paso de 1 en y.
        assert.ok(Math.abs(pts[i][0] - g.X(q[0])) < 0.02 && Math.abs(pts[i][1] - g.Y(q[1])) < 0.02, `${donde}: vértice ${i}`);
      });
    }
    assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9, `${donde}: misma escala`);
    assert.ok(y1 > y0 && x1 > x0, donde);
  }
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TEORIA) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => R.altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    if (datos.objeto) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z-]+" data-prueba="si"/, donde);
  }
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(R.altoDe(P.dibujar(f.datos, f.estado)));
  assert.equal(Object.keys(porIdea).length, 6);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

test('todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  const malos = [];
  for (const { donde, datos, estado } of TEORIA) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) if (!(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99)) malos.push(`${donde}: ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de ${alto}`);
  }
  assert.deepEqual([...new Set(malos)].slice(0, 20), [], `${malos.length} fuera`);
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
      // Una punta de flecha (rellena, de tres puntos y chica) cuenta como su caja; un triángulo de la figura, por sus lados.
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); if (pts.length <= 4 && /Z/.test(d) && Math.max(...xs) - Math.min(...xs) < 20 && Math.max(...ys) - Math.min(...ys) < 20) { out.push({ tag, caja: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } }); }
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
  for (const { donde, datos, estado } of TEORIA) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), txt = R.cajas(s).filter(b => b.tag === 'text'), fs = formas(s);
    // Los números de los ejes llevan halo: pueden cruzar un lado de la figura o el espejo y se leen igual, pero no otro rótulo.
    const halo = [...s.matchAll(/<text\b([^>]*)>/g)].map(m => /data-halo="si"/.test(m[1]));
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) if (R.pisa(txt[i], txt[j])) malos.push(`${donde}: «${txt[i].txt}» pisa «${txt[j].txt}»`);
      if (!halo[i]) for (const f of fs) if (toca(txt[i], f)) malos.push(`${donde}: «${txt[i].txt}» pisa un ${f.tag}`);
    }
  }
  const unicos = [...new Set(malos)];
  assert.deepEqual(unicos.slice(0, 30), [], `${unicos.length} choques`);
});

// Lector en frío (23 dic): faltaban números de los ejes (el −1, el 1, el 2…) porque la pieza se saltaba el que chocaba, y
// los rótulos se montaban sobre ellos. Ahora cada entero de la ventana tiene su número y ningún rótulo lo pisa.
test('los ejes llevan todos sus números, y ningún rótulo se monta sobre ellos', () => {
  const malos = [];
  for (const { donde, datos, estado } of TEORIA) {
    if (!datos.ejes || !datos.numeros) continue;
    const s = P.dibujar(datos, estado), [x0, x1, y0, y1] = P.geometria(datos).v;
    const nums = [...s.matchAll(/<text data-halo="si"[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
    const pide = [];
    if (y0 <= 0 && 0 <= y1) for (let x = Math.floor(x0) + 1; x <= Math.ceil(x1) - 1; x++) if (x !== 0) pide.push(x);
    if (x0 <= 0 && 0 <= x1) for (let y = Math.floor(y0) + 1; y <= Math.ceil(y1) - 1; y++) if (y !== 0) pide.push(y);
    for (const v of pide) if (!nums.includes(String(v).replace('-', '−'))) malos.push(`${donde}: falta el ${v}`);
  }
  assert.deepEqual([...new Set(malos)].slice(0, 20), [], `${malos.length} números faltan`);
});

test('el espejo dice dónde está («x = c», «y = c» o el eje) cuando hay ejes', () => {
  for (const { donde, datos } of TEORIA) if (datos.espejo && datos.ejes) assert.match(P.dibujar(datos, {}), /<text[^>]*>(x = |y = |eje )[^<]*<\/text>/, donde);
});

test('arribaX sube solo el número pedido del eje x', () => {
  const d = { cuadricula: 1, ejes: true, numeros: true, ventana: [-2, 7, -2, 4], figuras: [], puntos: [{ x: 5, y: -1, t: 'A', color: 'i' }] };
  const y = (s, v) => +s.match(new RegExp(`<text[^>]* y="([\\d.]+)"[^>]*>${v}</text>`))[1], a = P.dibujar(d, {}), b = P.dibujar({ ...d, arribaX: [5] }, {});
  assert.ok(y(b, 5) < y(a, 5) - 10); assert.equal(y(b, 4), y(a, 4));
});

module.exports = { formas, toca };
