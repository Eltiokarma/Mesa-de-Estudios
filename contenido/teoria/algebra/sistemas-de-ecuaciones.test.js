// Prueba propia de «Sistemas de ecuaciones» (Etapa 13, 3 dic 2026). Lo que el validador no mira solo: el validador con
// calidad 2 simulada, las seis ideas y sus Predice rehechas aparte, un color fijo por incógnita, las misiones, que los
// juegos no enseñan la Predice y que nada antes de Predice la responde. Y lo más largo: «Ahora tú» y «Así se resuelve» en
// 400 semillas por idea, rehechos por otro camino (sin el código de la unidad): una sola opción cumple y es la correcta;
// cada distractor tiene el valor que su error produce, recalculado aquí desde el error, y su explicación da ese valor.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./sistemas-de-ecuaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.sup) return `${plano(t.sup[0])}${plano(t.sup[1]) === '2' ? '²' : '^' + plano(t.sup[1])}`;
  if (t.sub) return `${plano(t.sub[0])}${plano(t.sub[1])}`;
  if (t.frac) return t.frac.map(plano).join('/');
  for (const k of ['llave', 'negrita', 'linea', 'raiz', 'abs', 'par']) if (t[k]) return plano(t[k]);
  return t.t !== undefined ? String(t.t) : '';
}
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['dos-rectas', 'reduccion', 'cramer', 'rouche', 'gauss', 'no-lineal'];
const idea = id => def.ideas.find(i => i.id === id);
const E = 1e-9;
const cerca = (a, b, m = '') => assert.ok(Math.abs(a - b) < 1e-9, `${m} ${a} ≠ ${b}`);

// ---- Lectura propia de lo que ve el alumno ----
const num = t => { const s = String(t).replace(/^S\/ /, '').replace(/ m²$/, '').trim().replace(/−/g, '-').replace(',', '.');
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const paresDe = t => [...String(t).matchAll(/\((−?[\d,/]+); (−?[\d,/]+)(?:; (−?[\d,/]+))?\)/g)].map(m => m.slice(1).filter(Boolean).map(num));
// Una expresión con x, y, z, k, m: «3x + 2y», «2(y + 3)», «x²», «xy».
function valorExpr(expr, vars) {
  let s = expr.replace(/−/g, '-').replace(/²/g, '**2').replace(/,/g, '.');
  s = s.replace(/(\d)([a-z(])/g, '$1*$2').replace(/([a-z)])([a-z(])/g, '$1*$2').replace(/([a-z)])(\d)/g, '$1*$2');
  return Function(...Object.keys(vars), `return (${s});`)(...Object.values(vars));
}
const cumpleEc = (ec, vars) => { const [i, d] = ec.split(' = '); return Math.abs(valorExpr(i, vars) - valorExpr(d, vars)) < E; };
// Solución exacta de un 2 × 2 por sustitución (otro camino que la regla de Cramer de la unidad).
function resolver2([a1, b1, c1], [a2, b2, c2]) {
  if (a1 !== 0) { const den = b2 - a2 * b1 / a1; if (Math.abs(den) < E) return null; const yy = (c2 - a2 * c1 / a1) / den; return [(c1 - b1 * yy) / a1, yy]; }
  if (b1 === 0) return null; const yy = c1 / b1; if (a2 === 0) return null; return [(c2 - b2 * yy) / a2, yy];
}
// Cuántas soluciones tiene un 2 × 2: por rangos contados a mano (otro camino que Δ).
function tipo2([a1, b1, c1], [a2, b2, c2]) {
  if (a1 * b2 - a2 * b1 !== 0) return 'una';
  return a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0 ? 'infinitas' : 'ninguna';
}

// Qué tiene que cumplir la opción correcta, por tipo, rehecho desde los números del caso (_v).
function verdad(c) {
  const v = c._v;
  switch (v.tipo) {
    case 'comprobar': case 'leerGrafica': return o => paresDe(o).length === 1 && v.E.every(([a, b, d]) => { const [p, q] = paresDe(o)[0]; return Math.abs(a * p + b * q - d) < E; });
    case 'plantear': return o => o.split(' ; ').length === 2 && o.split(' ; ').every(e => cumpleEc(e, { x: v.px, y: v.py }));
    case 'hallarCoef': { const a = (v.C - v.B * v.q) / v.p, b = (v.C2 - v.A2 * v.p) / v.q; return o => Math.abs(num(o) - (a + b)) < E; }
    case 'reducir': case 'multiplicar': case 'cramerX': case 'cramerY': { const s = resolver2(...v.E); const w = v.pide === 'y' ? s[1] : s[0]; return o => Math.abs(num(o) - w) < E; }
    case 'combinacion': { const s = resolver2(...v.E); return o => Math.abs(num(o) - (s[0] + s[1])) < E; }
    case 'delta': { const [[a1, b1], [a2, b2]] = v.E; return o => num(o) === a1 * b2 - a2 * b1; }
    case 'sustituir': { const s = resolver2([-v.m, 1, v.n], [v.a, v.b, v.c]); return o => Math.abs(num(o) - s[0]) < E; }
    case 'planteo2': { const s = resolver2([1, 1, v.N], [v.P1, v.P2, v.R]); return o => Math.abs(num(o) - (s[0] - s[1])) < E; }
    case 'clasificar': { const t = tipo2(...v.E); return o => o === { una: 'Una solución', ninguna: 'Ninguna solución', infinitas: 'Infinitas soluciones' }[t]; }
    case 'ultimaFila': { const [[, , c1], [, , c2]] = v.E, d = c2 - v.k * c1; return o => o === `0 = ${String(d).replace('-', '−')}: ${d === 0 ? 'infinitas soluciones' : 'ninguna solución'}`; }
    case 'kNinguna': return o => { const k = num(o); return tipo2([k, v.b1, v.c1], [v.a2, v.b2, v.c2]) === 'ninguna'; };
    case 'kInfinitas': { const k = v.t * v.a2, m = v.t * v.c2; return o => num(o) === k + m && tipo2([k, v.t * v.b2, m], [v.a2, v.b2, v.c2]) === 'infinitas'; }
    case 'terna': case 'escalonado': {
      const F = v.F, d = v.d;
      if (v.tipo === 'terna') return o => paresDe(o).length === 1 && F.every((cs, i) => Math.abs(cs.reduce((t, k, j) => t + k * paresDe(o)[0][j], 0) - d[i]) < E);
      const zz = d[2] / F[2][2], yy = (d[1] - F[1][2] * zz) / F[1][1], xx = d[0] - F[0][1] * yy - F[0][2] * zz;
      return o => Math.abs(num(o) - xx) < E;
    }
    case 'eliminarX': { const [a1, b1, c1, d1] = v.R1, [a2, b2, c2, d2] = v.R2, t = a2 / a1;
      return o => { const pts = [[1, 2], [3, -1], [-2, 5]]; const [i, d] = o.split(' = ');
        return pts.every(([yy, zz]) => Math.abs(valorExpr(i, { y: yy, z: zz }) - ((b2 - t * b1) * yy + (c2 - t * c1) * zz)) < E) && Math.abs(valorExpr(d, {}) - (d2 - t * d1)) < E; }; }
    case 'planteo3': return o => num(o) === (v.S - v.H) / 5;
    case 'sumaProducto': case 'rectaParabola': {
      const sol = [];
      for (let p = -30; p <= 30; p++) for (let q = -60; q <= 90; q++) {
        if (v.tipo === 'sumaProducto' ? p + q === v.s && p * q === v.p : q === p * p + v.c && q === v.m * p + v.n) sol.push(`${p};${q}`);
      }
      return o => { const l = paresDe(o).map(([p, q]) => `${p};${q}`); return l.length === sol.length && sol.every(s => l.includes(s)); };
    }
    case 'cuadrados': return o => num(o) === (v.s * v.s - v.R) / 2;
    case 'tangente': return o => { const k = num(o); return Math.abs(v.m * v.m - 4 * (k - v.n)) < E; };
    default: throw new Error(v.tipo);
  }
}
// El valor que da cada error, recalculado desde el error (lección de la Etapa 12): texto de la opción esperado.
const T = w => (Math.abs(w - Math.round(w)) < 1e-9 ? String(Math.round(w)).replace('-', '−') : null);
function valorDelError(c, o) {
  const v = c._v, e = o.error;
  const s2 = v.E ? resolver2(...v.E) : null;
  switch (`${v.tipo}|${e}`) {
    case 'hallarCoef|TAL-PAR-ORDEN': return T((v.C - v.B * v.p) / v.q + (v.C2 - v.A2 * v.q) / v.p);
    case 'hallarCoef|TAL-SIGNO': return T((v.C - v.B * Math.abs(v.q)) / v.p + (v.C2 - v.A2 * v.p) / Math.abs(v.q));
    case 'hallarCoef|TAL-PIDE-OTRA': return T((v.C - v.B * v.q) / v.p);
    case 'reducir|TAL-OTRA-LETRA': case 'multiplicar|TAL-OTRA-LETRA': return T(v.pide === 'x' ? s2[1] : s2[0]);
    case 'reducir|AL18': { const [[a1, b1, c1], [a2, b2]] = v.E; return T(c1 / (b2 === -b1 ? a1 + a2 : a1 - a2)); }
    case 'reducir|TAL-RESTA-SIEMPRE': { const [[a1, , c1], [a2, , c2]] = v.E; return T((c1 - c2) / (a1 - a2)); }
    case 'reducir|TAL-SUMA-SIEMPRE': { const [[a1, , c1], [a2, , c2]] = v.E; return T((c1 + c2) / (a1 + a2)); }
    case 'sustituir|TAL-PARENTESIS': return T((v.c - v.n) / (v.a + v.b * v.m));
    case 'sustituir|TAL-SUSTITUYE-PARTE': return T(v.c / (v.a + v.b * v.m));
    case 'sustituir|AL16': return T((v.c + v.b * v.n) / (v.a + v.b * v.m));
    case 'multiplicar|AL18': { const [[a1, b1, c1], [a2, b2, c2]] = v.E; return T((c1 - c2) / (a2 * b1 - a1 * b2)); }
    case 'multiplicar|TAL-SIGNO-RESTA': { const [[a1, b1, c1], [a2, b2, c2]] = v.E; return T((a2 * c1 + a1 * c2) / (a2 * b1 - a1 * b2)); }
    case 'cramerY|TAL-SUMA-ASPA': { const [[a1, b1, c1], [a2, b2, c2]] = v.E; const w = (a1 * c2 - a2 * c1) / (a1 * b2 + a2 * b1); return T(w) && `S/ ${T(w)}`; }
    case 'kNinguna|TAL-ASPA-FILAS': return T(v.a2 * v.b2 / v.b1);
    case 'kNinguna|TAL-PROPORCIONAL': return T(v.a2 * v.c1 / v.c2);
    case 'escalonado|TAL-OTRA-LETRA': return T(v.d[2] / v.F[2][2]);
    case 'escalonado|TAL-OLVIDA-TERMINO': case 'escalonado|AL16': {
      const F = v.F, d = v.d, zz = d[2] / F[2][2], yy = (d[1] - F[1][2] * zz) / F[1][1];
      return T(e === 'AL16' ? d[0] + F[0][1] * yy + F[0][2] * zz : d[0] - F[0][1] * yy);
    }
    case 'planteo2|TAL-PIDE-OTRA': { const [p, q] = resolver2([1, 1, v.N], [v.P1, v.P2, v.R]); return [T(p), T(q)].includes(plano(o.texto)) ? plano(o.texto) : 'no es x ni y'; }
    case 'planteo3|TAL-PIDE-OTRA': { const zz = (v.S - v.H) / 5, yy = v.H - (v.N - zz), xx = v.N - zz - yy; return [T(xx), T(yy)].includes(plano(o.texto)) ? plano(o.texto) : 'no es x ni y'; }
    case 'cramerX|TAL-ASPA-AL-REVES': return T(-s2[0]);
    case 'cramerX|TAL-COLUMNA': return T(s2[1]);
    case 'cramerX|TAL-NO-DIVIDE': { const [[a1, b1, c1], [a2, b2, c2]] = v.E; return T(c1 * b2 - c2 * b1); }
    case 'cramerY|TAL-COLUMNA': return `S/ ${T(s2[0])}`;
    case 'cramerY|TAL-NO-DIVIDE': { const [[a1, , c1], [a2, , c2]] = v.E; return `S/ ${T(a1 * c2 - a2 * c1)}`; }
    case 'combinacion|TAL-PIDE-OTRA': return T(Math.round(s2[0] - s2[1]));
    case 'combinacion|TAL-ASPA-AL-REVES': return T(Math.round(-(s2[0] + s2[1])));
    case 'combinacion|TAL-NO-DIVIDE': { const [[a1, b1, c1], [a2, b2, c2]] = v.E; return T(c1 * b2 - c2 * b1 + a1 * c2 - a2 * c1); }
    case 'delta|TAL-SUMA-ASPA': { const [[a1, b1], [a2, b2]] = v.E; return T(a1 * b2 + a2 * b1); }
    case 'delta|TAL-ASPA-AL-REVES': { const [[a1, b1], [a2, b2]] = v.E; return T(a2 * b1 - a1 * b2); }
    case 'delta|TAL-ASPA-FILAS': { const [[a1, b1], [a2, b2]] = v.E; return T(a1 * b1 - a2 * b2); }
    case 'planteo2|TAL-SUMA-DIFERENCIA': return T(v.N);
    case 'kInfinitas|AL18': return T(v.t * v.a2 + v.c2);
    case 'kInfinitas|TAL-PIDE-OTRA': return T(v.t * v.a2);
    case 'kInfinitas|TAL-SUMA-RAZON': return T(v.a2 + v.c2 + 2 * (v.t - 1) * v.b2);
    case 'kNinguna|TAL-SIGNO': return T(-(v.a2 * v.b1) / v.b2);
    case 'planteo3|TAL-MONEDAS-SOLES': return T(v.S - v.H);
    case 'cuadrados|TAL-OLVIDA-MITAD': return T(v.s * v.s - v.R);
    case 'cuadrados|TAL-SIGNO': return T((v.R - v.s * v.s) / 2);
    case 'cuadrados|TAL-SIGNO-SUMA': return T((v.s * v.s + v.R) / 2);
    case 'tangente|TAL-DOS-A': return T(v.n + v.m * v.m / 2);
    case 'tangente|TAL-OLVIDA-4': return T(v.n + v.m * v.m);
    case 'tangente|TAL-SIGNO': return T(v.n - v.m * v.m / 4);
    default: return undefined;   // los demás se revisan por lo que dicen (pares, sistemas, filas, palabras)
  }
}

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las seis ideas, en orden, con 15 ejemplos, ocho momentos y «En el mundo» con fuente', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu']);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('las seis Predice, rehechas aparte: la correcta cumple y los distractores no', () => {
  const c = id => plano(idea(id).predice.opciones.find(o => o.correcta).texto);
  // 1: los pares de 2x + y = 16 están en una recta: tres pares cualesquiera están alineados.
  assert.equal(c('dos-rectas'), 'Una recta');
  const P = [[0, 16], [3.5, 9], [8, 0]]; assert.ok(Math.abs((P[1][1] - P[0][1]) * (P[2][0] - P[0][0]) - (P[2][1] - P[0][1]) * (P[1][0] - P[0][0])) < E);
  // 2: 2x + 3y = 31 y 4x − 3y = 17: sumar quita la y (3 + (−3) = 0); restar no (3 − (−3) = 6).
  assert.equal(c('reduccion'), 'Sumarlas'); assert.equal(3 + -3, 0); assert.notEqual(3 - -3, 0);
  // 3: con los totales al doble, los precios se duplican.
  assert.equal(c('cramer'), 'Los dos precios se duplican');
  const s1 = resolver2([3, 2, 23], [1, 4, 21]), s2 = resolver2([3, 2, 46], [1, 4, 42]);
  cerca(s1[0], 5); cerca(s1[1], 4); cerca(s2[0], 10); cerca(s2[1], 8);
  // 4: x + 2y = 6 y 2x + 4y = 10: ninguna.
  assert.equal(c('rouche'), 'Ninguna solución'); assert.equal(tipo2([1, 2, 6], [2, 4, 10]), 'ninguna');
  // 5: la fila 2 es la fila 1 por 2: con y = 2 y x + z = 4 hay infinitas ternas (se prueban tres).
  assert.equal(c('gauss'), 'Infinitas ternas');
  for (const [a, b, d] of [[1, 2, 3], [4, 2, 0], [0.5, 2, 3.5]]) assert.ok(a + b + d === 6 && 2 * a + 2 * b + 2 * d === 12 && a - b + d === 2);
  // 6: x + y = 10 y xy = 21: dos pares enteros (y reales: el discriminante 100 − 84 > 0).
  assert.equal(c('no-lineal'), 'Dos pares');
  const pares = []; for (let p = -20; p <= 20; p++) if (p * (10 - p) === 21) pares.push(p); assert.deepEqual(pares, [3, 7]);
});

test('un color fijo por incógnita (x naranja, y turquesa, z violeta) y ni carmín ni verde', () => {
  const todo = [def.ideas, def.glosario, def.laboratorio.map(m => m.controles)];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  const fs = fichas(todo);
  assert.ok(fs.length > 100);
  for (const fi of fs) {
    assert.ok(!/c-[hd]$/.test(fi.v), `ficha en carmín o verde: ${JSON.stringify(fi)}`);
    if (fi.t === 'x') assert.equal(fi.v, 'c-o'); if (fi.t === 'y') assert.equal(fi.v, 'c-i'); if (fi.t === 'z') assert.equal(fi.v, 'c-f');
  }
  assert.deepEqual(def.colores, { 'primera incógnita': 'o', 'segunda incógnita': 'i', 'tercera incógnita': 'f' });
});

test('cada misión: no está cumplida al abrir y alguien la cumple', () => {
  for (const i of def.ideas) {
    const g = Teoria.grilla(i.juega.controles), inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!i.juega.mision.logrado(inicio), `${i.id}: cumplida al abrir`);
    assert.ok(g.some(v => i.juega.mision.logrado(v)), `${i.id}: nadie la cumple`);
  }
});

test('los juegos no enseñan la Predice (regla 3)', () => {
  const g = id => Teoria.grilla(idea(id).juega.controles);
  for (const v of g('dos-rectas')) assert.equal(idea('dos-rectas').juega.dibujo(v).datos.curvas.length, 0, 'idea 1: sin rectas');
  assert.ok(!/más|suma/i.test(plano(idea('reduccion').juega.controles.map(c => c.etiqueta))), 'idea 2: solo se resta');
  for (const v of g('reduccion')) assert.ok(v.m1 > 0 && v.m2 > 0);
  assert.deepEqual(idea('cramer').juega.controles.map(c => c.id), ['a2', 'b2'], 'idea 3: los totales no se mueven');
  for (const v of g('rouche')) assert.ok(!/10\b/.test(plano(idea('rouche').juega.lectura(v))), 'idea 4: el total 10 no sale');
  for (const v of g('no-lineal')) assert.ok(v.x >= 10 - v.x, 'idea 6: el largo nunca es menor que el ancho');
});

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const gl = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(gl.length >= 2 && gl.length <= 4, `${i.id}: ${gl.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...gl.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ').toLowerCase();
    const r = plano(i.predice.opciones.find(o => o.correcta).texto).toLowerCase();
    assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
  assert.ok(!/recta/.test(plano(idea('dos-rectas').lee.tarjetas.map(t => t.texto))), 'idea 1: Lee no habla de rectas');
  assert.ok(!/opuest|sum/.test(plano(idea('reduccion').lee.tarjetas.map(t => t.texto))), 'idea 2: Lee no habla de opuestos ni de sumar');
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, es la correcta, y cada distractor da el valor de su error`, () => {
  let n = 0, conValor = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 3);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1[xyzk]\b|\(\)|[_^]|\b1 (monedas|soluciones|pares)/.test(todo), `${i.id} ${s}: ${todo}`);
    const ok = verdad(c), buenas = c.opciones.filter(o => ok(plano(o.texto)));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${c._v.tipo}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la que cumple no es la correcta`);
    for (const o of c.opciones.filter(w => !w.correcta)) {
      assert.ok(/^Bien\b/.test(o.siFuera), `${i.id} ${s}: el siFuera empieza por lo que hizo bien`);
      const esperado = valorDelError(c, o);
      if (esperado) { assert.equal(plano(o.texto), esperado, `${i.id} ${s} ${o.error}`); conValor++; }
      if (/^(S\/ )?−?\d+(\/\d+)?$/.test(plano(o.texto))) assert.ok(o.siFuera.includes(plano(o.texto).replace(/^S\/ /, '')), `${i.id} ${s} ${o.error}: la explicación no da su valor: ${o.siFuera}`);
    }
    n++;
  }
  assert.equal(n, SEMILLAS * 6);
  assert.ok(conValor > 3000, `distractores recalculados desde su error: ${conValor}`);
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const c = i.resuelve.generar(s), todo = [c.enunciado, c.pasos.map(p => [p.texto, p.ecuacion]), c.respuesta].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1[xyzk]\b|\(\)/.test(todo), `${i.id} ${s}: ${todo}`);
    assert.ok(c.pasos.length >= 3 && c.pasos[0].tipo === 'pide');
    const ok = verdad(c), r = plano(c.respuesta).replace(/^[xyz]+ = /, '').replace(/ (monedas?|entradas) .*$/, '').replace(/ entradas de .*$/, '');
    if (!/^(Una|Ninguna|Infinitas|0 = |[0-9−]+x|.* ; )/.test(r) && c._v.tipo !== 'eliminarX' && c._v.tipo !== 'plantear') assert.ok(ok(r.replace(/^k = /, '').replace(/^Δ = /, '')), `${i.id} ${s} (${c._v.tipo}): ${r}`);
  }
});

test('ejemplos de nivel 3: cinco alternativas distintas, la respuesta da la letra de la que cumple y cada idea usa cada letra una vez', () => {
  for (const i of def.ideas) {
    const letras = [];
    for (const e of i.ejemplos.filter(x => x.nivel === 3)) {
      assert.equal(new Set(e.alternativas).size, 5, e.titulo);
      const r = plano(e.respuesta);
      assert.ok(/^[A-E]⁠?, /.test(r), `${e.titulo}: ${r}`);
      letras.push(r[0]);
      const todas = plano(e.solucion.map(p => p.texto));
      for (const L of 'ABCDE') if (L !== r[0]) assert.ok(todas.includes(`${L}⁠`), `${e.titulo}: no explica la ${L}`);
    }
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${i.id}: ${letras}`);
  }
});

test('las cuentas de los ejemplos de nivel 3, rehechas aparte: la alternativa marcada es la que da la cuenta', () => {
  const marca = (id, t) => { const e = idea(id).ejemplos.find(x => x.titulo === t); return e.alternativas['ABCDE'.indexOf(plano(e.respuesta)[0])]; };
  cerca(num(marca('dos-rectas', 'Dos números desconocidos')), (10 + 2) / 3 + (6 - 9));
  cerca(num(marca('dos-rectas', 'Un k que deja x = 3')), (5 + (7 - 3)) / 3);
  assert.ok(['x = 2y − 5', 'x + y = 31'].every(q => marca('dos-rectas', 'Menos que el doble').includes(q)));
  assert.equal(marca('dos-rectas', 'El sistema de un par'), 'x + y = −1 ; 2x − y = 7');
  cerca(num(marca('reduccion', 'Combos de la feria')), (() => { const [p, q] = resolver2([1, 1, 120], [8, 5, 810]); return p - q; })());
  cerca(num(marca('reduccion', 'El paréntesis entero')), (() => { const [p, q] = resolver2([-3, 1, -4], [5, -2, 3]); return p + q; })());
  cerca(num(marca('reduccion', 'El producto de la solución')), (() => { const [p, q] = resolver2([3, 2, 12], [5, -2, 4]); return p * q; })());
  cerca(num(marca('reduccion', 'Polos y gorras')), resolver2([1, -1, 10], [2, 3, 95])[0]);
  cerca(num(marca('reduccion', 'Multiplicar las dos ecuaciones')), (() => { const [p, q] = resolver2([4, 3, 25], [3, 5, 27]); return p - q; })());
  cerca(num(marca('cramer', 'Cuánto vale x − y')), (() => { const [p, q] = resolver2([3, 5, 1], [2, 3, 0]); return p - q; })());
  cerca(num(marca('cramer', 'Cuando Cramer no sirve')), 6 / 4);
  cerca(num(marca('cramer', 'Palta y tomate')), (() => { const [p, q] = resolver2([2, 3, 26], [5, 2, 43]); return p + q; })());
  cerca(num(marca('cramer', 'Soluciones con fracción')), (() => { const [p, q] = resolver2([2, 3, 4], [4, -3, -1]); return p + q; })());
  cerca(num(marca('cramer', 'Un número que no hace falta')), (7 - 9) / 5);
  cerca(num(marca('rouche', 'Infinitas soluciones')), 3 * 2 + 3 * 4);
  assert.equal(tipo2([-2, 4, 2], [1, -2, 1]), 'ninguna'); assert.equal(tipo2([2, 4, 2], [1, 2, 1]), 'infinitas');
  cerca(num(marca('rouche', 'Sin solución, con k²')), -2);
  assert.equal(tipo2([2, -3, 1], [-4, 6, -2]), 'infinitas');
  cerca(num(marca('rouche', 'El total que no puede ser')), 14);
  assert.equal(tipo2([3, 2, 8], [6, 4, 15]), 'ninguna');
  cerca(num(marca('gauss', 'Monedas de tres valores')), 8); assert.equal(7 + 15 + 8, 30); assert.equal(7 + 2 * 15 + 5 * 8, 77);
  cerca(num(marca('gauss', 'Una suma de las tres')), 1 + 2 + 3);
  cerca(num(marca('gauss', 'El producto de la terna')), 3 * -2 * 1);
  cerca(num(marca('gauss', 'Cuadernos, lapiceros y borradores')), 3); assert.equal(2 * 4 + 3 + 3 * 2, 17); assert.equal(4 + 2 * 3 + 2, 12); assert.equal(3 * 4 + 2 * 2, 16);
  cerca(num(marca('no-lineal', 'La suma de los cuadrados')), 2 * 2 + 2 * 15);
  cerca(num(marca('no-lineal', 'Potencias pares')), [[3, 2], [2, 3], [-2, -3], [-3, -2]].filter(([p, q]) => p * p + q * q === 13 && p * q === 6).length);
  cerca(num(marca('no-lineal', 'La recta tangente').replace('k = ', '')), 16 / 4);
  assert.equal(marca('no-lineal', 'Raíces no reales'), 'k < −1');
  cerca(num(marca('no-lineal', 'Dos lados y una diagonal')), (14 * 14 - 100) / 2);
});

test('«En el mundo»: las cuentas de sus párrafos y preguntas', () => {
  const cr = resolver2([1, 1, 5], [3, 1, 9]); cerca(cr[0], 2); cerca(cr[1], 3);                     // Cramer: m = 2, n = 3
  for (const [a, b, c, d] of [[1, 4, 5, 4], [2, 3, 4, 5]]) assert.ok(a + b === 5 && c + d === 9 && a + c === 6 && b + d === 8);   // tomógrafo
  const n9 = [[3, 2, 1, 39], [2, 3, 1, 34], [1, 2, 3, 26]], t9 = [37 / 4, 17 / 4, 11 / 4];
  for (const F of n9) assert.ok(Math.abs(F[0] * t9[0] + F[1] * t9[1] + F[2] * t9[2] - F[3]) < E);           // Nueve capítulos
  assert.equal(3 * 34 - 2 * 39, 24);
  assert.equal(Math.sqrt(400 * 441), 420); assert.equal(Math.sqrt(250 * 360), 300);                         // doble pesada
  assert.equal(2 * 3 - 3 * 2, 0); assert.equal(2 * 2 - 3 * 1, 1);                                               // densitometría (2·baja − 3·alta)
});

test('notación: sistemas con «;», sin «_» ni «^» crudos, ni coeficientes 1 escritos', () => {
  const t = plano(def.ideas.map(i => [i.ejemplos.map(e => [e.enunciado, e.datos, e.solucion.map(p => [p.texto, p.ecuacion]), ' | ', (e.alternativas || []).join(' | ')]), i.regla, i.mira.pasos.map(p => [p.texto, p.ecuacion])]));
  assert.ok(!/[_^]|\b1[xyz]\b/.test(t));
  assert.ok(!/= \d+ y [−\d]*[xyz]/.test(t), 'dos ecuaciones seguidas se separan con «;», no con «y»');
});

// ---- Auditoría y lector en frío (3 dic) ----
const Ejes = require('../../../nucleo/kit/piezas/ejes.js');
const Trazo = require('../../../nucleo/kit/trazo.js');

test('leer el cruce (lección 8): el cruce es entero, en una esquina de la cuadrícula, dentro de la ventana y con rectas a 25° o más', () => {
  let n = 0;
  const revisa = (E, V, m) => {
    const [[a1, b1, c1], [a2, b2, c2]] = E, s = resolver2([a1, b1, c1], [a2, b2, c2]);
    assert.ok(s && s.every(w => Number.isInteger(Math.round(w * 1e9) / 1e9) && Math.abs(w - Math.round(w)) < 1e-9), `${m}: cruce no entero ${s}`);
    assert.equal(V.x.paso, 1); assert.equal(V.y.paso, 1);
    assert.ok(s[0] > V.x.min && s[0] < V.x.max && s[1] > V.y.min && s[1] < V.y.max, `${m}: cruce en el borde o fuera`);
    let ang = Math.abs(Math.atan2(-a1, b1) - Math.atan2(-a2, b2)) * 180 / Math.PI % 180; ang = Math.min(ang, 180 - ang);
    assert.ok(ang >= 25, `${m}: rectas casi paralelas (${ang.toFixed(1)}°)`);
  };
  for (let s = 0; s < SEMILLAS; s++) for (const [c, quien] of [[idea('dos-rectas').ahoraTu.generar(s), 'ahora'], [idea('dos-rectas').resuelve.generar(s), 'resuelve']]) {
    if (c._v.tipo !== 'leerGrafica') continue;
    n++;
    revisa(c._v.E, c.dibujo.datos, `${quien} ${s}`);
    assert.equal((c.dibujo.datos.puntos || []).length, 0, `${quien} ${s}: el dibujo de la pregunta no marca el cruce`);
  }
  assert.ok(n > 100, `casos de leer el cruce: ${n}`);
  const e = idea('dos-rectas').ejemplos.find(x => x.titulo === 'Leer el cruce');
  revisa([[1, 1, 5], [1, -1, 1]], e.figura.datos, 'ejemplo');
  assert.equal((e.figura.datos.puntos || []).length, 0);
});

// Ningún rótulo de recta o de punto pisa una recta o una curva (rouche, la regla: «2x + 4y = 10» tachado; no-lineal: la
// curva sobre «(7; 3)»). Se lee el SVG: la caja de cada rótulo, con 2 de aire, contra las líneas muestreadas cada 1 px.
function rotulosLibres(datos, estado, m) {
  const svg = Ejes.dibujar(datos, estado || {});
  const nombres = new Set([...(datos.curvas || []).map(c => c.rotulo), ...(datos.puntos || []).map(p => p.rotulo)].filter(Boolean));
  const textos = [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="(\d+)"[^>]*?(?:text-anchor="(\w+)")?[^>]*>([^<]*)<\/text>/g)]
    .filter(t => nombres.has(t[5].replace(/&#?\w+;/g, ''))).map(t => {
      const w = Trazo.ancho(t[5], +t[3], 700), x = +t[1], y = +t[2], an = t[4] || 'start';
      const x0 = an === 'end' ? x - w : an === 'middle' ? x - w / 2 : x;
      return { txt: t[5], x0: x0 - 2, x1: x0 + w + 2, y0: y - +t[3] * 0.8 - 2, y1: y + +t[3] * 0.25 + 2 };
    });
  const lineas = [...svg.matchAll(/<path class="kit-crece[^"]*" d="([^"]+)"/g)].map(p => [...p[1].matchAll(/([ML])\s*([-\d.]+)[ ,]([-\d.]+)/g)].map(q => [q[1], +q[2], +q[3]]));
  for (const b of textos) for (const L of lineas) for (let k = 1; k < L.length; k++) {
    if (L[k][0] !== 'L') continue;
    const [, xa, ya] = L[k - 1], [, xb, yb] = L[k], pasos = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya)));
    if (pasos <= 1 && xa === xb && ya === yb) continue;
    for (let j = 0; j <= pasos; j++) {
      const px = xa + (xb - xa) * j / pasos, py = ya + (yb - ya) * j / pasos;
      assert.ok(!(px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1), `${m}: una línea pisa el rótulo «${b.txt}» en (${px.toFixed(0)}; ${py.toFixed(0)})`);
    }
  }
  return textos.length;
}
test('los rótulos de las rectas y los puntos no los pisa ninguna línea (regla, Mira, revelar y ejemplos)', () => {
  let n = 0;
  for (const i of def.ideas) {
    const figs = [[i.regla.dibujo, 'regla'], [i.predice.revelar, 'revelar'], [i.predice.dibujo, 'predice'], ...i.ejemplos.map((e, k) => [e.figura, `ejemplo ${k + 1}`])];
    if (i.mira && i.mira.datos && i.mira.datos.curvas) figs.push([{ pieza: 'ejes', datos: i.mira.datos, estado: { corte: 9, final: true } }, 'mira']);
    for (const [fg, m] of figs) if (fg && fg.datos && fg.datos.curvas && (fg.pieza || i.pieza) === 'ejes') n += rotulosLibres(fg.datos, fg.estado, `${i.id} ${m}`);
  }
  assert.ok(n >= 6, `rótulos revisados: ${n}`);
});

test('Gauss: la regla no afirma «una fila 0 = 0 deja infinitas» sin mirar 0 = c, y nada de Gauss usa Δ (es de 2 × 2)', () => {
  const g = idea('gauss'), cond = plano(g.regla.condicion);
  assert.ok(/0 = c[^.]*ninguna[\s\S]*0 = 0[^.]*infinitas/.test(cond), cond);
  const datos = [...g.ejemplos.flatMap(e => e.datos), ...Array.from({ length: 60 }, (_, s) => [...g.ahoraTu.generar(s).datos, ...g.resuelve.generar(s).datos]).flat()].map(plano);
  assert.ok(!datos.some(d => /Δ/.test(d)), datos.find(d => /Δ/.test(d)));
  // La tabla de la regla hace lo que dice el texto: F2 − F1 quita x; la última fila tiene una sola letra.
  const filas = g.regla.dibujo.datos.filas.map(f => f.slice(0, 3).map(c => +plano(c.t).replace('−', '-')));
  assert.equal(filas[1][0], 0); assert.deepEqual(filas[2].filter(w => w !== 0).length, 1);
  assert.match(plano(g.regla.texto), /una sin x/);
});

test('Gauss, el juego: las tres filas siempre a la vista, más la resta elegida', () => {
  for (const v of Teoria.grilla(idea('gauss').juega.controles)) {
    const d = idea('gauss').juega.dibujo(v).datos;
    assert.equal(d.filas.length, 4); assert.deepEqual(d.rotulosFila.slice(0, 3), ['F1', 'F2', 'F3']);
  }
  const bien = plano(idea('gauss').juega.mision.bien);
  for (const v of Teoria.grilla(idea('gauss').juega.controles).filter(w => idea('gauss').juega.mision.logrado(w))) {
    assert.ok([[2, 3], [3, 2]].some(([a, b]) => v.arriba === a && v.abajo === b) && /F2 y F3/.test(bien), 'el «bien» vale para las dos maneras de lograrla');
  }
});

test('Cramer, el juego: ningún precio sale negativo (lección 6) y la lectura muestra el aspa de Δ', () => {
  for (const v of Teoria.grilla(idea('cramer').juega.controles)) {
    const s = resolver2([3, 2, 23], [v.a2, v.b2, 21]);
    assert.ok(s[0] > 0 && s[1] > 0, `pedido B ${v.a2}, ${v.b2}: ${s}`);
    assert.match(plano(idea('cramer').juega.lectura(v)), new RegExp(`Δ = 3·${v.b2} − ${v.a2}·2 = `));
  }
  assert.match(plano(idea('cramer').regla.ecuacion), /Δx = 23·4 − 21·2 = 50/);
});

test('no lineal, Lee: dice que 20 m de malla es x + y = 10 antes de usarlo', () => {
  assert.match(plano(idea('no-lineal').lee.tarjetas.map(t => [t.texto, t.ecuacion])), /x \+ y = 10/);
});

test('«En el mundo»: fuentes verificadas en la auditoría (Jebb, no «Ebbs»; sin NIST en la doble pesada; Nobel compartido)', () => {
  const m = id => idea(id).mundo, t = id => plano([m(id).parrafos, m(id).fuente]);
  assert.match(m('reduccion').fuente, /Jebb/); assert.doesNotMatch(m('reduccion').fuente, /Ebbs/);
  assert.doesNotMatch(t('no-lineal'), /NIST|metrología/);
  assert.match(t('no-lineal'), /la r se va/);
  assert.match(t('rouche'), /Cormack/);
  assert.match(t('dos-rectas'), /tabla armada midiendo/);
});
