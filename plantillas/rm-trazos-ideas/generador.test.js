// Pruebas del generador rm-trazos-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las
// cuentas del generador: lee lo que ve el alumno (las líneas o los tramos escritos, la descripción de la figura o el
// enunciado) y lo resuelve con su propio camino (Dijkstra y emparejamiento por máscara, bordes de cuadritos, lados).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const leeNum = s => +String(s).replace('−', '-').replace(',', '.');

// ---------- Cuentas aparte ----------
function grados(ar) { const g = {}; for (const [a, b] of ar) { g[a] = (g[a] || 0) + 1; g[b] = (g[b] || 0) + 1; } return g; }
function unida(ar) {
  const ady = {}; for (const [a, b] of ar) { (ady[a] = ady[a] || []).push(b); (ady[b] = ady[b] || []).push(a); }
  const ini = Object.keys(ady)[0], vis = new Set([ini]), pila = [ini];
  while (pila.length) for (const w of ady[pila.pop()]) if (!vis.has(w)) { vis.add(w); pila.push(w); }
  return vis.size === Object.keys(ady).length;
}
function dijkstra(ar, s) {
  const d = { [s]: 0 }, hecho = new Set();
  for (;;) {
    let v = null; for (const k of Object.keys(d)) if (!hecho.has(k) && (v === null || d[k] < d[v])) v = k;
    if (v === null) return d; hecho.add(v);
    for (const [a, b, l] of ar) { const w = a === v ? b : b === v ? a : null; if (w !== null && d[v] + l < (d[w] ?? Infinity)) d[w] = d[v] + l; }
  }
}
function emparejar(S, D) {
  const memo = new Map(), n = S.length;
  const f = m => { if (m === (1 << n) - 1) return 0; if (memo.has(m)) return memo.get(m); let i = 0; while (m >> i & 1) i++; let b = Infinity; for (let j = i + 1; j < n; j++) if (!(m >> j & 1)) b = Math.min(b, D[S[i]][S[j]] + f(m | 1 << i | 1 << j)); memo.set(m, b); return b; };
  return f(0);
}
function recorrido(ar, modo, ini, fin) {
  const g = grados(ar), imp = Object.keys(g).filter(x => g[x] % 2), L = ar.reduce((s, e) => s + e[2], 0), D = Object.fromEntries(Object.keys(g).map(x => [x, dijkstra(ar, x)]));
  if (modo === 'cerrado') return L + emparejar(imp, D);
  if (modo === 'fijos') return L + emparejar(imp.filter(x => x !== ini && x !== fin).concat([ini, fin].filter(x => !imp.includes(x))), D);
  if (imp.length <= 2) return L;
  let b = Infinity; for (let i = 0; i < imp.length; i++) for (let j = i + 1; j < imp.length; j++) b = Math.min(b, emparejar(imp.filter((_, k) => k !== i && k !== j), D));
  return L + b;
}
function bordes(rects) {
  const m = new Map();
  for (const [x, y, a, b] of rects) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (const e of [`h${x + i},${y + j}`, `h${x + i},${y + j + 1}`, `v${x + i},${y + j}`, `v${x + i + 1},${y + j}`]) m.set(e, (m.get(e) || 0) + 1);
  return [...m.values()].filter(k => k === 1).length;
}
const lados = pts => Math.round(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); }, 0) * 1e6) / 1e6;

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), alt = p.figura ? p.figura.alt : '', tipo = p._datos.tipo;
  let m;
  if ((m = t.match(/estas líneas: ([A-F, ]+)\./))) {
    const ar = m[1].split(', ').map(s => [s[0], s[1]]), g = grados(ar), imp = Object.keys(g).filter(x => g[x] % 2), una = unida(ar);
    if (/¿Cuántos vértices impares/.test(t)) return imp.length;
    if (/¿Desde qué vértice/.test(t)) return 'imp';
    return !una || imp.length > 2 ? 'no' : imp.length ? 'abierto' : 'cerrado';
  }
  const tramos = (alt.match(/Tramos: (.+)\.$/) || t.match(/Sus tramos: (.+?)\./) || [])[1];
  if (tramos) {
    const ar = tramos.split(', ').map(s => { const q = s.match(/^(\w)(\w) = ([\d,]+) cm$/); return [q[1], q[2], leeNum(q[3])]; });
    if ((m = t.match(/empieza en (\w) y termina en (\w)/))) return recorrido(ar, 'fijos', m[1], m[2]);
    return recorrido(ar, /vuelve a su punto de partida/.test(t) ? 'cerrado' : 'libre');
  }
  if ((m = t.match(/(\d+) piezas rectangulares de (\d+) × (\d+) cm se pegan en fila por sus lados de (\d+) cm/))) {
    const [n, a, b, l] = m.slice(1).map(Number), otro = l === a ? b : a;
    return bordes(Array.from({ length: n }, (_, k) => [k * otro, 0, otro, l]));
  }
  if ((m = t.match(/piezas de (\d+) × (\d+) cm forman un bloque de (\d+) filas y (\d+) columnas/))) { const [a, b, f, c] = m.slice(1).map(Number); return 2 * (c * a + f * b); }
  if ((m = t.match(/(\d+) cuadrados de (\d+) cm forman una escalera: cada uno está corrido (\d+) cm/))) { const [n, l, s] = m.slice(1).map(Number); return bordes(Array.from({ length: n }, (_, k) => [k * s, k * l, l, l])); }
  if ((m = t.match(/escalera de \d+ gradas: mide (\d+) m de ancho abajo y (\d+) m de alto/))) return 2 * (+m[1] + +m[2]);
  if ((m = t.match(/rectangular de (\d+) × (\d+) m tiene una muesca rectangular de \d+ m de ancho y (\d+) m de fondo/))) return 2 * (+m[1] + +m[2]) + 2 * +m[3];
  if ((m = t.match(/letra U de (\d+) m de ancho y (\d+) m de alto tiene un hueco de \d+ m de ancho y (\d+) m de fondo/))) return 2 * (+m[1] + +m[2]) + 2 * +m[3];
  if ((m = alt.match(/Piezas rectangulares \(x, y, ancho, alto en cm\): (.+)\.$/))) return bordes(m[1].split('; ').map(s => s.replace(/[()]/g, '').split(', ').map(Number)));
  if ((m = alt.match(/vértices en orden \(en m\): (.+)\.$/))) return lados(m[1].split('), (').map(s => s.replace(/[()]/g, '').split('; ').map(leeNum)));
  if ((m = t.match(/segmento de (\d+) cm se dibuja una semicircunferencia grande arriba/))) return `${+m[1]}|0`;
  if ((m = t.match(/segmento de (\d+) cm se dibujan/))) return `${+m[1] / 2}|0`;
  if ((m = t.match(/medio círculo de (\d+) cm de diámetro/))) return `${+m[1] / 2}|${+m[1]}`;
  if ((m = t.match(/dos lados rectos de (\d+) cm y, en cada punta, una semicircunferencia de (\d+) cm/))) return `${+m[2]}|${2 * +m[1]}`;
  throw new Error(`no sé recalcular ${tipo}: ${t}`);
}
const igual = (a, b) => (typeof a === 'number' ? casi(a, b) : a === b);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    assert.ok(igual(c.esperado, p.respuesta.valor), `${c.semilla}: ${p.respuesta.valor} y no ${c.esperado}`);
    assert.ok(igual(c.esperado, gen.calc.resolver(c.entrada)), c.semilla);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p._datos.idea, idea);
    assert.ok(igual(recalcular(p), p.respuesta.valor), `${idea} ${s}: ${recalcular(p)} y no ${p.respuesta.valor}`);
  }
});

test('el papel: las líneas van escritas en el enunciado, sin figura, y el recálculo coincide', () => {
  for (const tipo of Object.values(gen.TIPOS_POR_IDEA).flat()) for (let s = 0; s < 20; s++) {
    const p = gen.generar(`papel-${s}`, { tipo });
    assert.ok(!p.figura || !p.figura.svg, `${tipo}: el papel no lleva figura`);
    assert.ok(igual(recalcular(p), p.respuesta.valor), `${tipo} papel ${s}`);
  }
});

test('las alternativas: textos distintos, una correcta, y cada incorrecta explica su error', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.equal(new Set(p.alternativas.map(a => a.texto)).size, p.alternativas.length, `${s}: repetidas`);
    for (const a of p.alternativas) if (!a.correcta) assert.ok(a.error && a.error.id && a.error.explicacion, `${s}: sin explicación`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos; texto sin NaN, undefined ni decimales con punto', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length > 0);
    for (const d of p.datos) assert.ok(String(d).split(/\s+/).length <= 22, d);
    const txt = plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.solucion]);
    assert.ok(!/NaN|undefined|\d\.\d/.test(txt), txt);
  }
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });
