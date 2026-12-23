// Prueba propia de «Geometría analítica» (docs/tanda-b2/propuesta-geometria.md). Lo que el validador no mira: las seis Predice
// que conservan pregunta, correcta e ids (el avance), un color fijo por magnitud, las misiones, que nada antes de Predice
// traiga su respuesta, las mesas con sus casos guardados, y las cuentas de «Ahora tú» y «Así se resuelve» rehechas por otro
// camino en 400 semillas: se lee cada opción de su texto y se prueba contra la definición (las ecuaciones, evaluándolas en
// puntos; las distancias a rectas y curvas, recorriéndolas con pasos chicos; el foco y la directriz, comparando distancias).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./geometria-analitica.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/geometria.json');
function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t).replace(/⁠/g, '').replace(/\u00a0/g, ' ');
  if (t.abs) return `|${plano(t.abs)}|`;
  if (t.raiz) { const s = plano(t.raiz); return /^\d+$/.test(s) ? `√${s}` : `√(${s})`; }
  if (t.sup) return `${plano(t.sup[0])}^${plano(t.sup[1])}`;
  if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
  for (const k of ['negrita', 'linea', 'llave']) if (t[k]) return plano(t[k]);
  return t.t !== undefined ? String(t.t).replace(/⁠/g, '').replace(/\u00a0/g, ' ') : '';
}
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400, IDS = ['distancia-y-division', 'pendiente-y-recta', 'distancia-punto-recta', 'circunferencia', 'parabola', 'elipse'];
const idea = id => def.ideas.find(i => i.id === id);
const cerca = (a, b, e = 1e-6) => Math.abs(a - b) < e, D = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// ---------- Lectores propios de lo escrito ----------
const num = t => {
  const s = String(t).trim().replace(/ (km|mm|cm|m)$/, '').replace(/−/g, '-').replace(/,/g, '.');
  const m = s.match(/^(-?)(\d*\.?\d*)(?:√(\d+))?(?:\/(\d+))?$/); if (!m || (!m[2] && !m[3])) return NaN;
  return (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * (m[3] ? Math.sqrt(+m[3]) : 1) / (m[4] ? +m[4] : 1);
};
const punto = t => { const m = String(t).match(/\((.+?); (.+?)\)/); return m ? [num(m[1]), num(m[2])] : [NaN, NaN]; };
// «3x − y − 8 = 0», «(x − 4)² + (y − 1)² = 36», «y = −5», «(x²)/(25) + …» → función que da izquierda menos derecha.
function ecuacion(t) {
  let s = String(t).replace(/−/g, '-').replace(/,/g, '.').replace(/²/g, '**2').replace(/(\d|\))(?=[xy(])/g, '$1*').replace(/\s/g, '');
  const [a, b] = s.split('='); if (b === undefined) return () => NaN;
  try { return new Function('x', 'y', `return (${a})-(${b})`); } catch (e) { return () => NaN; }
}
const ecDe = q => { const m = q.match(/(?:recta|circunferencia|parábola|elipse|ecuación) ((?:[(xy\d−-]).*? = [^¿?.]*?)(?=[?.,;]| tiene| está| la cumple| corta| a uno| y | al |$)/); return m && ecuacion(m[1]); };
// Distancia de P al conjunto de puntos {q(u)}: barrido fino y después más fino alrededor del mejor.
function barre(P, q, u0, u1, mayor) {
  let mejor = u0, paso = (u1 - u0) / 4000; const v = u => (mayor ? -1 : 1) * D(P, q(u));
  for (let k = 0; k < 5; k++) { const a = k ? mejor - 2 * paso * 50 : u0, b = k ? mejor + 2 * paso * 50 : u1; if (k) paso /= 20; for (let u = a; u <= b; u += paso) if (v(u) < v(mejor)) mejor = u; }
  return D(P, q(mejor));
}
const distRecta = (A, B, C, P) => { const n = A * A + B * B, o = [-A * C / n, -B * C / n], c = -B * P[0] + A * P[1]; return barre(P, u => [o[0] - B * u, o[1] + A * u], c / n - 7, c / n + 9); };
const elipse = (a, b) => u => [a * Math.cos(u), b * Math.sin(u)];

function cumple(v, q, txt) {
  const t = plano(txt), n = num(t), p = punto(t), f = ecuacion(t);
  switch (v.tipo) {
    // Idea 1
    case 'distancia': return n > 0 && cerca(n * n, (v.B[0] - v.A[0]) ** 2 + (v.B[1] - v.A[1]) ** 2);
    case 'divide': return cerca(D(v.A, p) + D(p, v.B), D(v.A, v.B)) && cerca(D(v.A, p) * v.w, D(p, v.B) * v.u);
    case 'extremo': return cerca(D(v.A, v.Q) + D(v.Q, p), D(v.A, p)) && cerca(D(v.A, p), v.k * D(v.A, v.Q));
    case 'razon': { const [a, b] = t.split(' : ').map(num); return cerca(D(v.A, v.Pp) * b, D(v.Pp, v.B) * a); }
    // Idea 2
    case 'pendiente': return cerca(v.A[1] + n * (v.B[0] - v.A[0]), v.B[1]);
    case 'ecuacion': if (v.A) return cerca(f(...v.A), 0) && cerca(f(...v.B), 0);
      { const pts = [0, 1, 2, 3, 4].map(u => [v.h + v.R * Math.cos(u), v.k + v.R * Math.sin(u)]); return pts.every(z => cerca(f(...z), 0)); }
    case 'corte': return cerca(p[v.enX ? 1 : 0], 0) && cerca(v.A * p[0] + v.B * p[1] + v.D, 0);
    case 'vertical': return cerca(f(v.a, v.y1), 0) && cerca(f(v.a, v.y2), 0) && !cerca(f(v.a + 1, v.y1), 0);
    case 'falta': return cerca((n - v.A[1]) * v.q, v.p * (v.X - v.A[0]));
    // Idea 3: la menor distancia, recorriendo la recta
    case 'directa': case 'tangente': return cerca(n, distRecta(v.A, v.B, v.D, v.p), 1e-4);
    case 'paralelas': { const P = v.B ? [0, -v.D1 / v.B] : [-v.D1 / v.A, 0]; return cerca(n, distRecta(v.A, v.B, v.D2, P), 1e-4); }
    case 'eje': return cerca(n, Math.abs(v.p[v.hor ? 1 : 0] - v.k));
    case 'despejada': { const P = v.p; return cerca(n, barre(P, u => [u, v.A / v.B * u + v.n], P[0] - 60, P[0] + 60), 1e-4); }
    // Idea 4
    case 'general': { const r = num(t.split('r = ')[1]), g = (x, y) => x * x + y * y + v.D * x + v.E * y + v.q; return r > 0 && [0, 1, 2, 3].every(u => cerca(g(p[0] + r * Math.cos(u), p[1] + r * Math.sin(u)), 0)); }
    case 'punto': return cerca(n, barre(v.Q, u => [v.h + v.R * Math.cos(u), v.k + v.R * Math.sin(u)], 0, 2 * Math.PI, v.lejos), 1e-4);
    case 'numero': { const c = [-v.D / 2, -v.E / 2], e = [c[0] + v.R, c[1]]; return cerca(e[0] ** 2 + e[1] ** 2 + v.D * e[0] + v.E * e[1] + n, 0); }
    // Idea 5: el foco y la directriz se prueban con la definición en puntos de la curva
    case 'foco': case 'trasladada': {
      const h = v.h || 0, k = v.k || 0, pts = [-3, -1, 2, 4].map(u => (v.giro ? [h + u * u / (4 * v.p), k + u] : [h + u, k + u * u / (4 * v.p)]));
      const e = ecDe(q); assert.ok(e && pts.every(z => cerca(e(...z), 0)), `el enunciado no es la curva: ${q}`);
      if (v.dir) { const F = v.giro ? [h + v.p, k] : [h, k + v.p], c = num(t.slice(4)); return pts.every(z => cerca(D(z, F), Math.abs(z[t[0] === 'x' ? 0 : 1] - c))); }
      return pts.every(z => cerca(D(z, p), Math.abs(v.giro ? z[0] - (h - v.p) : z[1] - (k - v.p)))); }
    case 'plato': return cerca(D([v.w, v.z], [0, n]), v.z + n);
    case 'arco': if (v.w) return cerca((v.H - n) / v.H, (v.X / v.w) ** 2); return n > 0 && cerca((v.X / v.a) ** 2 + (n / v.H) ** 2, 1);
    case 'definicion': { const x = Math.sqrt(4 * v.p * v.Y); return cerca(n, D([x, v.Y], [0, v.p])); }
    // Idea 6: dos puntos de la curva dan la misma suma de distancias a los focos, y la suma es el eje mayor
    case 'focos': { const m = t.match(/\((±?)(.+?); (±?)(.+?)\)/), F = [m[1] ? num(m[2]) : 0, m[3] ? num(m[4]) : 0], G = [-F[0], -F[1]], c = v.vert ? elipse(v.b, v.a) : elipse(v.a, v.b);
      return (!m[1]) !== (!m[3]) && [0.3, 1, 1.7, 2.9].every(u => cerca(D(c(u), F) + D(c(u), G), 2 * v.a)); }
    case 'exc': { const F = [n * v.a, 0], c = elipse(v.a, v.b); return n < 1 && [0.3, 1, 1.7].every(u => cerca(D(c(u), F) + D(c(u), [-F[0], 0]), 2 * v.a)); }
    case 'dist': { let c = 0; while (c * c + v.b * v.b < v.a * v.a - 1e-9) c++; const F = [c, 0], e = elipse(v.a, v.b); if (v.q === 2) return cerca(n, D(e(1), F) + D(e(1), [-c, 0]) + 2 * c); return cerca(n, barre(F, e, -0.5, 6, v.q === 0), 1e-4); }
  }
  throw new Error(`tipo sin comprobador: ${v.tipo}`);
}

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad), p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las seis ideas, en orden, con 15 ejemplos y «En el mundo» con fuente', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu']);
    assert.ok(i.mundo.fuente, i.id);
  }
});

test('las seis Predice conservan pregunta, correcta e ids (el avance no las borra), y se comprueban', () => {
  // Copiadas de la versión 0.2 (antes de la calidad 2).
  const P = {
    'distancia-y-division': ['A(1; 2) y B(7; 8). El punto P de AB cumple AP : PB = 1 : 2. ¿Cuáles son las coordenadas de P?',['c','al-reves','medio','sin-div'],'(3; 4)'],
    'pendiente-y-recta': ['¿Cuál es la pendiente de la recta que pasa por (2; 1) y (2; 5)?',['c','cero','cuatro','inf'],'No está definida: es vertical'],
    'distancia-punto-recta': ['¿Cuál es la distancia del punto P(0; −2) a la recta 3x + 4y − 12 = 0?',['c','neg','sin-div','vert'],'4'],
    'circunferencia': ['¿Cuál es el centro y el radio de la circunferencia x² + y² − 4x + 6y − 3 = 0?',['c','signos','r3','r2'],'C(2; −3), r = 4'],
    'parabola': ['¿Dónde está el foco de la parábola x² = 8y?',['c','ocho','eje','dir'],'(0; 2)'],
    'elipse': ['En la elipse x²/25 + y²/9 = 1, ¿a qué distancia del centro están los focos?',['c','suma','a','b'],'4'],
  };
  for (const [id, [preg, ids, ok]] of Object.entries(P)) {
    const p = idea(id).predice;
    assert.equal(plano(p.pregunta).replace(/\((x²|y²)\)\/\((\d+)\)/g, '$1/$2'), preg); assert.deepEqual(p.opciones.map(o => o.id), ids); assert.equal(plano(p.opciones.find(o => o.correcta).texto), ok);
  }
  const buenas = (id, v, q) => idea(id).predice.opciones.filter(o => cumple(v, q, o.texto)).map(o => o.id);
  assert.deepEqual(buenas('circunferencia', { tipo: 'general', D: -4, E: 6, q: -3 }), ['c']);
  assert.deepEqual(buenas('parabola', { tipo: 'foco', p: 2 }, '¿Dónde está el foco de la parábola x² = 8y?'), ['c']);
  assert.deepEqual(buenas('elipse', { tipo: 'exc', a: 5, b: 3 }), []);
  assert.ok(cerca(D([0, 3], [4, 0]), 5));
});

test('un color fijo por magnitud; ni carmín ni verde (fichas y figuras)', () => {
  const todo = [def.ideas, def.glosario, def.laboratorio.map(m => m.controles)];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  for (const m of def.laboratorio) if (m.lectura) for (const v of Teoria.grilla(m.controles).slice(0, 60)) todo.push(m.lectura(v));
  for (const fi of fichas(todo)) {
    assert.ok(!/c-[hd]$/.test(fi.v), `ficha en carmín o verde: ${JSON.stringify(fi)}`);
    if (fi.m) assert.equal(fi.v, `c-${def.colores[fi.m]}`, `la magnitud «${fi.m}» va en ${def.colores[fi.m]}: ${fi.t}`);
  }
  const figuras = [];
  for (const i of def.ideas) {
    i.lee.tarjetas.forEach(t => figuras.push(t.dibujo));
    for (const v of Teoria.grilla(i.juega.controles)) figuras.push(i.juega.dibujo(v));
    figuras.push(i.predice.dibujo, i.predice.revelar, { datos: i.mira.datos }, i.regla.dibujo);
    i.ejemplos.forEach(e => figuras.push(e.figura));
    for (let s = 0; s < 40; s++) figuras.push(i.resuelve.generar(s).dibujo, i.ahoraTu.generar(s).solucion.dibujo);
  }
  for (const m of def.laboratorio.filter(m => m.id !== 'lugares-3d')) for (const v of Teoria.grilla(m.controles).slice(0, 200)) figuras.push(m.dibujo(v));
  const malos = JSON.stringify(figuras).match(/"color":"[hd]"|"c-[hd]"/g);
  assert.equal(malos, null, String(malos));
});

test('cada misión: no está cumplida al abrir y alguien la cumple', () => {
  for (const i of def.ideas) {
    const g = Teoria.grilla(i.juega.controles), inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]));
    assert.ok(!i.juega.mision.logrado(inicio), `${i.id}: cumplida al abrir`);
    assert.ok(g.some(v => i.juega.mision.logrado(v)), `${i.id}: nadie la cumple`);
  }
});

test('nada antes de Predice trae su respuesta, y los juegos no pasan por su caso', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 4, `${i.id}: ${g.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...i.juega.leyenda.flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...e.ejemplos]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length > 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
  assert.ok(!Teoria.grilla(idea('parabola').juega.controles).some(v => v.p === 2), 'la parábola x² = 8y se guarda');
  assert.ok(!Teoria.grilla(idea('elipse').juega.controles).some(v => v.c === 4), 'la elipse 25 y 9 se guarda');
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|(?<!\d)1[xy]\b|[xy)²] [+−] 0(?![,\d])|\(\)|_|¦|[{}]/.test(todo), `${i.id} ${s}: ${todo}`);
    const buenas = c.opciones.filter(o => cumple(c._v, plano(c.pregunta), o.texto));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${JSON.stringify(c._v)}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta && c.opciones.filter(o => o.correcta).length === 1, `${i.id} ${s}: la que cumple no es la correcta`);
    for (const o of c.opciones.filter(o => !o.correcta)) assert.match(o.siFuera, /^Bien/, `${i.id} ${s}: ${o.siFuera}`);
  }
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const r = i.resuelve.generar(s);
    assert.ok(r.pasos.length >= 3 && r.pasos[0].tipo === 'pide');
    assert.ok(cumple(r._v, plano(r.enunciado), r.respuesta), `${i.id} ${s} (${r._v.tipo}): ${plano(r.enunciado)} → ${plano(r.respuesta)}`);
    const todo = [r.enunciado, ...r.datos, ...r.pasos.flatMap(p => [p.texto, p.ecuacion]), r.respuesta].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|(?<!\d)1[xy]\b|\(\)|¦|[{}]/.test(todo), `${i.id} ${s}: ${todo}`);
  }
});

test('ejemplos de nivel 3: cinco alternativas distintas, la respuesta es una y cada idea usa cada letra una vez', () => {
  for (const i of def.ideas) {
    const letras = i.ejemplos.filter(e => e.nivel === 3).map(e => {
      const alt = e.alternativas.map(plano), k = alt.indexOf(plano(e.respuesta));
      assert.equal(new Set(alt).size, 5, e.titulo); assert.ok(k >= 0, `${e.titulo}: la respuesta no está entre las alternativas`);
      return 'ABCDE'[k];
    });
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${i.id}: ${letras}`);
  }
});

test('las mesas siguen con su id, su idea y sus controles (casos guardados)', () => {
  assert.deepEqual(def.laboratorio.map(m => [m.id, m.controles.map(c => c.id).join()]), [['lugares-3d','caso,mira,x,y,t'], ['reparto-libre','ax,ay,bx,by,m,k'], ['recta-y-punto','ax,ay,bx,by,px,py'], ['elipse-libre','a,b,t']]);
  assert.deepEqual(def.laboratorioIdeas, { 'lugares-3d': ['distancia-y-division', 'pendiente-y-recta', 'circunferencia', 'parabola'], 'reparto-libre': ['distancia-y-division'], 'recta-y-punto': ['distancia-punto-recta'], 'elipse-libre': ['elipse'] });
});

test('«En el mundo»: las cuentas de sus preguntas', () => {
  assert.ok(D([0, 0], [6, 8]) > 9.15 && 16.5 - 11 < 9.15);                    // IFAB: media luna
  assert.equal(4 ** 2 / 4, 4);                                                 // plato de 8 m de ancho y 1 m de hondo
  assert.ok(Math.abs(Math.sqrt(138 ** 2 - 77.5 ** 2) - 114) < 0.5 && 2 * 114 === 228);   // reflector HM-3
  assert.equal(25 / 2, 12.5);                                                  // faja de 220 kV
});

test('«Ahora tú»: variedad de enunciados y los cuatro tipos por idea; y ninguno repite la Predice ni un ejemplo', () => {
  for (const i of def.ideas) {
    const qs = new Set(), tipos = new Set(), vet = new Set([...i.ejemplos.map(e => plano(e.enunciado)), plano(i.predice.pregunta)]);
    for (let s = 0; s < 200; s++) { const c = i.ahoraTu.generar(s), q = plano(c.pregunta); qs.add(q); tipos.add(c._v.tipo); assert.ok(!vet.has(q), `${i.id} ${s}: ${q}`); }
    assert.ok(qs.size >= 100, `${i.id}: ${qs.size} enunciados`); assert.ok(tipos.size >= 4, `${i.id}: ${[...tipos]}`);
  }
});

// ---------- Auditoría del 23 dic 2026 (rutinas/auditoria/geometria.geometria-analitica.md) ----------
// Recorre lo que ve el alumno y avisa de cada «y» coloreada como variable justo después de un número y un espacio:
// en «12 y −13» o «− 8 y − 4» esa «y» une dos números; la variable va pegada a su número («4y») o después de un signo.
function yQueUne(x, donde, mal) {
  if (Array.isArray(x)) {
    x.forEach((e, i) => {
      if (e && typeof e === 'object' && e.t === 'y' && e.v === 'c-i' && typeof x[i - 1] === 'string' && /\d $/.test(x[i - 1])) mal.push(`${donde}: ${plano(x)}`);
      yQueUne(e, donde, mal);
    });
  } else if (x && typeof x === 'object') for (const k of Object.keys(x)) if (typeof x[k] !== 'function') yQueUne(x[k], donde, mal);
}
test('auditoría: la «y» que une dos números no se colorea como la variable y (ideas y 200 semillas)', () => {
  const mal = [];
  for (const i of def.ideas) {
    yQueUne(Object.assign({}, i, { ahoraTu: null, resuelve: null }), i.id, mal);
    for (let s = 0; s < 200; s++) { yQueUne(i.ahoraTu.generar(s), `${i.id} ahoraTu ${s}`, mal); yQueUne(i.resuelve.generar(s), `${i.id} resuelve ${s}`, mal); }
  }
  assert.deepEqual(mal.slice(0, 5), []);
});

test('auditoría: la pista de la misión de la elipse lleva a la punta del eje menor, no al eje mayor', () => {
  const m = idea('elipse').juega.mision;
  assert.ok(!/misma altura/.test(m.pista), 'un punto a la altura de los focos está en el eje mayor: ahí los tramos no son iguales');
  assert.match(m.pista, /encima del centro/);
  assert.ok(m.logrado({ c: 3, t: 90 }) && !m.logrado({ c: 3, t: 0 }) && !m.logrado({ c: 3, t: 180 }));
});

test('auditoría: al completar cuadrados, «Así se resuelve» eleva la mitad del número que va con x, con su signo', () => {
  let vistos = 0;
  for (let s = 0; s < 200; s++) {
    const c = idea('circunferencia').resuelve.generar(s); if (c._v.tipo !== 'general') continue;
    const paso = c.pasos.find(p => /La mitad del número que va con x/.test(plano(p.texto))), m = plano(paso.ecuacion).match(/^\(?(−?\d+)\)?² = (\d+)/);
    assert.ok(m, plano(paso.ecuacion));
    assert.equal(num(m[1]), c._v.D / 2, `semilla ${s}: ${plano(c.enunciado)} → ${plano(paso.ecuacion)}`); vistos++;
  }
  assert.ok(vistos >= 20);
});

test('auditoría: ningún arco con forma de parábola es más alto que ancho, y su comprobación no habla de «la mitad del ancho»', () => {
  let vistos = 0;
  for (let s = 0; s < 400; s++) for (const g of ['ahoraTu', 'resuelve']) {
    const c = idea('parabola')[g].generar(s); if (c._v.tipo !== 'arco') continue;
    assert.ok(c._v.H <= 2 * c._v.w, `semilla ${s}: ${2 * c._v.w} m de ancho y ${c._v.H} m de alto`); vistos++;
    if (c.pasos) assert.ok(!/A la mitad del ancho/.test(plano(c.pasos.map(p => p.texto))), `semilla ${s}`);
  }
  assert.ok(vistos >= 20);
});

test('auditoría: «En el mundo» no afirma más de lo que dicen sus fuentes (abiertas el 23 dic 2026)', () => {
  const t = id => { const m = idea(id).mundo; return [m.hecho].concat(m.parrafos).map(plano).join(' '); };
  // Código Nacional de Electricidad, 219.B.6: hay excepciones para construcciones dentro de la faja.
  assert.ok(!/no se puede construir/.test(t('distancia-punto-recta')) && /Salvo excepciones/.test(t('distancia-punto-recta')));
  // Ishitsuka y otros (2017): estación de comunicaciones por satélite; el radiotelescopio estaba «casi listo».
  assert.ok(!/teléfonos|pasó a mirar/.test(t('parabola')));
});
