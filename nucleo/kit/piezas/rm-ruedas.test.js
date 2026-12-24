// Pruebas de la pieza «rm-ruedas» (Ruedas, poleas y engranajes): limpia, pura, de alto fijo, con sus objetos marcados
// como dibujo de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con
// números y no a ojo (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la
// pieza (Lee, el juego en toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y
// «Ahora tú» en 60 semillas). Además: sin verde ni carmín, nada violeta (el color de lo que se busca) antes de
// responder, y los engranajes que se tocan encajan: el diente de uno entra en el hueco del otro.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-ruedas.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { objeto: 'manivela', ancho: 10, alto: 5, ruedas: [{ id: 'A', x: 3, y: 2.2, r: 1.2, dientes: 24, fase: 90, color: 'o', giro: 1, manivela: true, marca: 0, rotulo: 'A' },
    { id: 'B', x: 5.0, y: 2.2, r: 0.8, dientes: 16, fase: 281.25, color: 'i', giro: -1, marca: 0, rotulo: 'B' }] },
  { objeto: 'torno', ancho: 10, alto: 6, ruedas: [{ id: 'P', x: 5, y: 1.8, r: 1.2, marca: 0, giro: '?' }, { id: 'Q', x: 5, y: 1.8, r: 0.5, color: 'o' }],
    cuerdas: [{ rueda: 'Q', lado: 'izq', hasta: 3.4, bloque: 'X', color: 'o', flecha: 'sube', nota: '4 cm', notaLado: 'izq' }, { rueda: 'P', lado: 'der', hasta: 4.4, bloque: 'Y' }],
    fajas: [], textos: [{ x: 1.5, y: 0.6, t: 'polea doble' }] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.js');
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
// El alto del lienzo, también con ventana (viewBox de otro ancho).
const altoDe = s => +s.match(/viewBox="0 0 [\d.]+ ([\d.]+)"/)[1];

test('hay figuras de la teoría de las seis ideas (la prueba no corre en vacío)', () => {
  assert.ok(TEORIA.length > 400, `${TEORIA.length} figuras`);
  for (const id of ['engranajes', 'faja', 'mismo-eje', 'cadena', 'cuerdas', 'marcas']) assert.ok(TEORIA.some(f => f.donde.startsWith(id + ' ')), id);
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
    assert.ok(!/var\(--c-[dh]\)/.test(s), `${donde}: verde o carmín`);
  }
});

test('antes de responder no hay nada violeta: el color de lo que se busca aparece recién al resolver', () => {
  for (const { donde, datos, estado, antes } of TEORIA) if (antes && /predice|ahora tú/.test(donde)) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

// Dos engranajes que se tocan encajan: el diente de la izquierda que mira al contacto cae en un hueco de la derecha.
test('los engranajes que se tocan encajan: diente con hueco en el punto de contacto, en todo el juego', () => {
  const malos = [];
  for (const { donde, datos } of TEORIA) {
    const ws = (datos.ruedas || []).filter(w => w.dientes);
    for (const a of ws) for (const b of ws) {
      if (b.x <= a.x || Math.abs(a.y - b.y) > 1e-9 || Math.abs(b.x - a.x - a.r - b.r) > 1e-6) continue;
      // Ángulo (desde arriba, horario) del primer diente: fase + lo que giró. El contacto: 90° en A, 270° en B.
      const pa = 360 / a.dientes, pb = 360 / b.dientes, da = ((((a.fase || 0) + (a.ang || 0) - 90) % pa) + pa) % pa;
      const db = ((((b.fase || 0) + (b.ang || 0) - 270) % pb) + pb) % pb;
      // Lo que avanzó el diente de A desde el contacto equivale, en B, a girar al revés lo mismo de borde.
      const enB = ((((da / pa) + (db / pb)) % 1) + 1) % 1;
      if (Math.abs(enB - 0.5) > 0.02) malos.push(`${donde}: ${a.id}-${b.id} desfase ${enB.toFixed(3)}`);
    }
  }
  assert.deepEqual(malos.slice(0, 10), []);
});

test('el alto no cambia con el corte; los objetos van marcados como dibujo de prueba', () => {
  for (const { donde, datos, estado } of TODAS) {
    const altos = new Set([estado.corte || 0, ...CORTES].map(c => altoDe(P.dibujar(datos, Object.assign({}, estado, { corte: c })))));
    assert.equal(altos.size, 1, donde);
    if (datos.objeto) assert.match(P.dibujar(datos, estado), /data-objeto="[a-z]+" data-prueba="si"/, donde);
  }
});

test('el juego de cada idea no cambia de alto al mover los controles', () => {
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(altoDe(P.dibujar(f.datos, f.estado)));
  assert.ok(Object.keys(porIdea).length >= 5);
  for (const [id, altos] of Object.entries(porIdea)) assert.equal(altos.size, 1, `${id}: ${[...altos]}`);
});

// Con recorte (la ventana fija de un juego), lo dibujado se mide sin la ventana, en el marco de 320, y tiene que caber
// dentro de ella: cajas.js no aplica el translate, así que se mide el mismo dibujo sin recorte.
test('todo cabe en el lienzo con 4 de margen, en todos los cortes (y dentro de la ventana, si el juego tiene una)', () => {
  for (const { donde, datos, estado } of TODAS) for (const c of CORTES) {
    const rc = datos.recorte, sin = rc ? Object.assign({}, datos, { recorte: undefined }) : datos;
    const s = P.dibujar(sin, Object.assign({}, estado, { corte: c })), alto = altoDe(s);
    const [X0, Y0, X1, Y1] = rc ? [rc[0], rc[1], rc[0] + rc[2], rc[1] + rc[3]] : [0, 0, 320, alto], m = rc ? 1 : 3.99;
    for (const b of R.cajas(s)) assert.ok(b.x0 >= X0 + m && b.x1 <= X1 - m && b.y0 >= Y0 + m && b.y1 <= Y1 - m, `${donde} (corte ${c}): ${b.tag} ${b.txt || ''} fuera [${b.x0.toFixed(1)}, ${b.y0.toFixed(1)}, ${b.x1.toFixed(1)}, ${b.y1.toFixed(1)}] de [${X0}, ${Y0}, ${X1}, ${Y1}]`);
  }
});

test('recorte: el juego se ve por una ventana fija, la misma en toda su grilla, y el dibujo no cambia por dentro', () => {
  const d = Object.assign({}, MUESTRAS[0], { recorte: [20, 10, 260, 150] }), s = P.dibujar(d, {});
  assert.match(s, /viewBox="0 0 260 150"/);
  assert.match(s, /<g transform="translate\(-20 -10\)">/);
  assert.equal(s.replace(/^<svg[^>]*><g transform="[^"]*">/, '').replace(/<\/g><\/svg>$/, ''), P.dibujar(MUESTRAS[0], {}).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''));
  assert.doesNotMatch(P.dibujar(Object.assign({}, MUESTRAS[0], { recorte: [0, 0, -5, 10] }), {}), /translate/, 'ventana inválida: sin recorte');
  const porIdea = {};
  for (const f of TEORIA.filter(f => / juega /.test(f.donde))) (porIdea[f.donde.split(' ')[0]] = porIdea[f.donde.split(' ')[0]] || new Set()).add(JSON.stringify(f.datos.recorte));
  assert.equal(Object.keys(porIdea).length, 6);
  for (const [id, v] of Object.entries(porIdea)) { assert.equal(v.size, 1, id); assert.ok([...v][0] !== undefined, `${id}: sin ventana`); }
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

test('lector en frío (23 dic): la faja va encima de las ruedas, y los rótulos de un mismo eje van en el orden de sus letras', () => {
  const datos = r => ({ ancho: 10, alto: 6, ruedas: [{ id: 'A', x: 2, y: 3, r: 1.5, color: 'o', rotulo: 'A' }, { id: 'B', x: 7, y: 3, r: 0.8, color: 'i', rotulo: 'B' }, { id: 'C', x: 7, y: 3, r, rotulo: 'C' }], fajas: [{ de: 'A', a: 'B' }] });
  for (const r of [0.4, 1.6]) {
    const svg = P.dibujar(datos(r));   // sin rayos ni manivela: la primera línea es la de la faja
    assert.ok(svg.indexOf('<line x1=') > svg.lastIndexOf('fill-opacity="0.1"'), 'las tres ruedas se dibujan antes que la faja');
    const iB = svg.lastIndexOf('>B<'), iC = svg.lastIndexOf('>C<');
    assert.ok(iB > 0 && iC > iB, `con C de ${r}: B antes que C`);
  }
});

test('la rueda que pregunta sus dientes: ni el texto alternativo los dice ni se pueden contar bajo la carcasa (24 dic)', () => {
  const d = { ancho: 10, alto: 6, ruedas: [{ id: 'A', x: 3, y: 3, r: 2, dientes: 40, color: 'o', rotulo: 'A: 40 dientes' }, { id: 'B', x: 5.75, y: 3, r: 0.75, dientes: 15, color: 'i', rotulo: 'B: ? dientes' }] };
  assert.match(P.alt(d), /engranaje de 40 dientes A/); assert.ok(!/15/.test(P.alt(d)), P.alt(d));
  const sin = P.dibujar(d); d.ruedas[1].tapa = true; const con = P.dibujar(d);
  assert.ok(!sin.includes('carcasa') && con.includes('data-objeto="carcasa"')); assert.match(P.alt(d), /carcasa/);
  assert.ok(con.indexOf('data-objeto="carcasa"') > con.lastIndexOf('fill-opacity="0.1"'), 'la carcasa va encima de las ruedas');
  const ej = require('../../../contenido/teoria/razonamiento-matematico/ruedas-poleas-engranajes.js').ideas.find(i => i.id === 'engranajes').ejemplos;
  for (const e of ej) if (e.figura) { const w = e.figura.datos.ruedas[1]; assert.equal(!!w.tapa, /\? dientes/.test(w.rotulo), e.titulo); }
});
