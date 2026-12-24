// Pruebas de la pieza «rm-rutas» (Rutas y visualización espacial): limpia, pura, de alto fijo, con sus objetos marcados
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con
// números y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la
// pieza (Lee, el juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y
// «Ahora tú» en 60 semillas). Además: sin verde, nada violeta (el color de lo que se busca) antes de responder, y lo
// cerrado en carmín con su ✗.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-rutas.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { modo: 'cuadras', m: 3, n: 2, esquinas: { '1,1': { t: '2' }, '3,2': { t: '10', color: 'f' } }, cerradas: ['2,1'], obligado: '1,1', cortes: ['0,2|1,2'] },
  { modo: 'red', nodos: [{ id: 'A', x: 1, y: 2, t: 'A' }, { id: 'P', x: 5, y: 2, t: 'P' }, { id: 'B', x: 9, y: 2, t: 'B' }], grupos: [{ de: 'A', a: 'P', k: 2, color: 'o' }, { de: 'P', a: 'B', k: 3, color: 'i' }] },
  { modo: 'caja', a: 2, b: 1, c: 1, cerrados: ['1,0,1'], nums: { '2,1,1': { t: '12', color: 'f' } }, hormiga: true },
  { modo: 'letras', ancho: 10, alto: 6, nodos: [{ id: 'a', x: 5, y: 0, t: 'S', num: 1 }, { id: 'b', x: 4, y: 1.5, t: 'I', num: 1 }, { id: 'c', x: 6, y: 1.5, t: 'I', num: 1, color: 'o' }], enlaces: [['a', 'b'], ['a', 'c']] },
  { modo: 'pila', alturas: [[2, 3, 1], [1, 2, 1], [1, 1, 1]], iso: true, vistas: ['frente', 'lado'] },
  { modo: 'caras', plano: true, caras: [[0, 1], [1, 1], [1, 0]].map(([x, y], i) => ({ p: [[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]], t: 'ABC'[i], tono: i === 1 ? 'o' : undefined })) },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/rutas-y-visualizacion-espacial.js');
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
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);
const CORTES = [0, 1, 2, 3, 4, 5];
const IDEAS = ['rutas-en-el-plano', 'paso-obligado', 'rutas-en-el-espacio', 'lectura-de-palabras', 'vistas', 'desarrollos'];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 600, `${TEORIA.length} figuras`);
  for (const id of IDEAS) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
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
  for (const { donde, datos, estado, antes } of TEORIA) if (antes && /predice|ahora tú \d+$|ejemplo/.test(donde)) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('lo cerrado va en carmín: la esquina en obras y la calle cortada de la muestra', () => {
  const s = P.dibujar(MUESTRAS[0], {});
  assert.match(s, /var\(--c-h\)/);
  assert.match(s, /var\(--c-i\)/); // el anillo de P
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
  assert.equal(Object.keys(porIdea).length, 6);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

test('todo cabe en el lienzo con 4 de margen, en todos los cortes', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), alto = R.altoDe(s);
    for (const b of R.cajas(s)) assert.ok(b.x0 >= 3.99 && b.x1 <= 316.01 && b.y0 >= 3.99 && b.y1 <= alto - 3.99, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de ${alto}`);
  }
});

// (Las dos ayudas de abajo son las de rm-trazos.test.js, copiadas: requerir ese archivo correría sus pruebas.)
// Choques con la forma real, no con la caja: en esta pieza hay diagonales y arcos, y la caja de una diagonal cubre medio
// lienzo. Un trazo (line o path de M y L) es una serie de segmentos con su medio grosor; un círculo, un círculo; un
// rectángulo, su caja. Un rótulo choca si su caja (la de rm-pruebas.js) toca la forma con más de 0,5 de margen.
function formas(svg) {
  const out = [], num = (a, k) => { const m = a.match(new RegExp(`\\s${k}="(-?[\\d.]+)"`)); return m ? +m[1] : null; };
  for (const m of svg.matchAll(/<(line|rect|circle|path)\b([^>]*)>/g)) {
    const [, tag, a] = m, i = m.index;
    if (/data-caja="si"|data-toque|fill="transparent"/.test(a)) continue;
    const w = num(a, 'stroke-width') || 0;
    if (tag === 'line') out.push({ i, tag, segs: [[num(a, 'x1'), num(a, 'y1'), num(a, 'x2'), num(a, 'y2')]], w });
    else if (tag === 'circle') out.push({ i, tag, c: [num(a, 'cx'), num(a, 'cy'), num(a, 'r') + w / 2] });
    else if (tag === 'rect') out.push({ i, tag, caja: { x0: num(a, 'x') - w / 2, y0: num(a, 'y') - w / 2, x1: num(a, 'x') + num(a, 'width') + w / 2, y1: num(a, 'y') + num(a, 'height') + w / 2 } });
    else {
      const d = (a.match(/\sd="([^"]+)"/) || [])[1] || '', pts = [...d.matchAll(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].map(q => [+q[1], +q[2]]);
      if (/Z/.test(d) && pts.length) pts.push(pts[0]);
      // Una punta de flecha (relleno, de tres puntos) cuenta como su caja.
      if (pts.length <= 4 && /Z/.test(d)) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); out.push({ i, tag, caja: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } }); }
      else out.push({ i, tag, segs: pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]), w });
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

// Tapas: las bolas opacas de los números (círculo con el fondo de la tarjeta). Un trazo que pasa por debajo de una bola
// dibujada después no se ve: el rótulo que está entero dentro de esa bola no lo pisa.
function tapas(svg) {
  return [...svg.matchAll(/<circle\b([^>]*fill="var\(--card\)"[^>]*)>/g)].map(m => {
    const num = k => +(m[1].match(new RegExp(`\\s${k}="(-?[\\d.]+)"`)) || [])[1];
    return { i: m.index, cx: num('cx'), cy: num('cy'), r: num('r') };
  });
}
const dentro = (b, t) => [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].every(([x, y]) => Math.hypot(x - t.cx, y - t.cy) <= t.r);
const tapado = (b, f, ts) => ts.some(t => t.i > f.i && dentro(b, t));

test('ningún rótulo pisa a otro rótulo ni a un trazo (salvo los marcos que lo contienen o lo que tapa su bola)', () => {
  const malos = [];
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const s = P.dibujar(datos, Object.assign({}, estado, { corte: c })), txt = R.cajas(s).filter(b => b.tag === 'text'), fs = formas(s), ts = tapas(s);
    for (let i = 0; i < txt.length; i++) {
      for (let j = i + 1; j < txt.length; j++) if (R.pisa(txt[i], txt[j])) malos.push(`${donde} (corte ${c}): «${txt[i].txt}» pisa «${txt[j].txt}»`);
      for (const f of fs) if (toca(txt[i], f) && !tapado(txt[i], f, ts)) malos.push(`${donde} (corte ${c}): «${txt[i].txt}» pisa un ${f.tag}`);
    }
  }
  assert.deepEqual([...new Set(malos.map(m => m.replace(/ \(corte \d\)/, '')))].slice(0, 30), [], `${malos.length} choques`);
});
