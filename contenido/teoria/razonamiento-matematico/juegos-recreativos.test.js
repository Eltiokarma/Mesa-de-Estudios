// Pruebas propias de «Elementos recreativos» (etapa 13): los ejercicios generados, resueltos aparte desde el texto que ve
// el alumno (fichas de dominó listadas una por una, un dado modelado como cubo que se gira de verdad, cerillas probando
// todas las maneras de quitar); las predicciones y las misiones; el texto limpio; el color de cada letra; y el validador
// con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
const path = require('node:path');
const def = require('./juegos-recreativos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/\s/g, '');
const valor = o => num((plano(o.texto).match(/\d[\d\s]*/) || [])[0]);
const unoA = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const m1 = (t, r) => { const m = t.match(r); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(Number); };

// ---------- Resolvedores aparte ----------
const fichas = n => unoA(0, n).flatMap(a => unoA(a, n).map(b => [a, b]));
// El dado: cada cara es un vector normal; arriba (0,0,1), frente (0,-1,0), derecha (1,0,0). Dado común: 1 arriba,
// 2 al frente, 4 a la derecha, y opuestas que suman 7. Las 24 posiciones salen de rotarlo.
const N = { arriba: [0, 0, 1], abajo: [0, 0, -1], frente: [0, -1, 0], atras: [0, 1, 0], izq: [-1, 0, 0], der: [1, 0, 0] };
const lugar = v => Object.keys(N).find(k => N[k].every((x, i) => x === v[i]));
const girar = (d, r) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, r(v)]));
const POS = (() => {
  const vis = new Map(), q = [{ 1: N.arriba, 6: N.abajo, 2: N.frente, 5: N.atras, 3: N.izq, 4: N.der }];
  while (q.length) { const d = q.pop(), k = JSON.stringify(d); if (vis.has(k)) continue; vis.set(k, d); for (const r of [([x, y, z]) => [x, -z, y], ([x, y, z]) => [z, y, -x], ([x, y, z]) => [-y, x, z]]) q.push(girar(d, r)); }
  return [...vis.values()];
})();
const cara = (d, l) => +Object.keys(d).find(k => lugar(d[k]) === l);
const conCaras = q => POS.filter(d => Object.entries(q).every(([l, v]) => cara(d, l) === v));
const volcar = (d, m) => girar(d, m === 'der' ? ([x, y, z]) => [z, y, -x] : ([x, y, z]) => [x, z, -y]);
const minTap = lugares => Math.min(...POS.map(d => lugares.reduce((s, l) => s + cara(d, l), 0)));
// Cerillas.
function grilla(f, c) {
  const ids = [];
  for (let i = 0; i <= f; i++) for (let j = 0; j < c; j++) ids.push(`h${i}-${j}`);
  for (let i = 0; i < f; i++) for (let j = 0; j <= c; j++) ids.push(`v${i}-${j}`);
  const cu = [];
  for (let l = 1; l <= Math.min(f, c); l++) for (let i = 0; i + l <= f; i++) for (let j = 0; j + l <= c; j++) {
    const s = []; for (let t = 0; t < l; t++) s.push(`h${i}-${j + t}`, `h${i + l}-${j + t}`, `v${i + t}-${j}`, `v${i + t}-${j + l}`); cu.push(s);
  }
  return { ids, cu };
}
function minQuitar(f, c) {
  const { ids, cu } = grilla(f, c), idx = new Map(ids.map((x, i) => [x, i])), ms = cu.map(s => s.map(x => idx.get(x)));
  for (let k = 0; k <= ids.length; k++) {
    const q = new Uint8Array(ids.length);
    const rec = (s, r) => { if (!r) return ms.every(m => m.some(i => q[i])); for (let i = s; i <= ids.length - r; i++) { q[i] = 1; if (rec(i + 1, r - 1)) return true; q[i] = 0; } return false; };
    if (rec(0, k)) return k;
  }
}

function resolver(id, t) {
  t = t.replace(/\s+/g, ' ');
  if (id === 'domino' || id === 'puntos') {
    const [n] = m1(t, /doble (\d+)/), fs = fichas(n);
    if (/llevan el (\d+)/.test(t)) { const [q] = m1(t, /llevan el (\d+)/); return fs.filter(([a, b]) => a === q || b === q).length; }
    if (/suman (\d+) puntos entre/.test(t)) { const [S] = m1(t, /suman (\d+) puntos entre/); return fs.filter(([a, b]) => a + b === S).length; }
    if (/sale el (\d+)/.test(t)) { const [k] = m1(t, /sale el (\d+)/); return fs.reduce((s, [a, b]) => s + (a === k) + (b === k), 0); }
    if (/Falta una ficha/.test(t)) {
      const [v] = m1(t, /quedan suman (\d+)/), T = fs.reduce((s, [a, b]) => s + a + b, 0), r = new Set(fs.filter(([a, b]) => T - a - b === v).map(([a, b]) => a + b));
      assert.equal(r.size, 1, t); return [...r][0];
    }
    if (/puntos hay/.test(t)) return fs.reduce((s, [a, b]) => s + a + b, 0);
    return fs.length;
  }
  if (id === 'dados') {
    if (/Se ven el/.test(t)) { const [a, f, d] = m1(t, /Se ven el (\d) arriba, el (\d) al frente y el (\d) a la derecha/), ds = conCaras({ arriba: a, frente: f, der: d }); assert.equal(ds.length, 1); return cara(ds[0], 'abajo') + cara(ds[0], 'atras') + cara(ds[0], 'izq'); }
    const [k] = m1(t, /apila (\d+) dados/);
    // Pila: el de arriba tapa su cara de abajo; cada uno de los otros, arriba y abajo.
    const tapadas = a => { const d = conCaras({ arriba: a })[0]; return cara(d, 'abajo') + (k - 1) * (cara(d, 'arriba') + cara(d, 'abajo')); };
    if (/se ve un (\d)/.test(t)) return tapadas(m1(t, /se ve un (\d)/)[0]);
    const [O] = m1(t, /tapadas suman (\d+)/), r = unoA(1, 6).filter(a => tapadas(a) === O); assert.equal(r.length, 1, t); return r[0];
  }
  if (id === 'a-la-vista') {
    if (/en fila/.test(t)) { const [k] = m1(t, /pone (\d+) dados/); let tap = 0; for (let i = 0; i < k; i++) tap += minTap(['abajo'].concat(i > 0 ? ['izq'] : [], i < k - 1 ? ['der'] : [])); return 21 * k - tap; }
    if (/las dos paredes/.test(t)) { const [b, x, y] = m1(t, /mesa con el (\d) y las dos paredes con el (\d) y el (\d)/); assert.ok(conCaras({ abajo: b, atras: x, izq: y }).length + conCaras({ abajo: b, atras: x, der: y }).length >= 1, t); return 21 - b - x - y; }
    const [b, w] = m1(t, /mesa con el (\d) y la pared con el (\d)/); assert.ok(conCaras({ abajo: b, atras: w }).length === 1, t); return 21 - b - w;
  }
  if (id === 'dado-que-rueda') {
    const [a, f, d] = m1(t, /empieza con el (\d) arriba, el (\d) al frente y el (\d) a la derecha/), ds = conCaras({ arriba: a, frente: f, der: d });
    assert.equal(ds.length, 1, t); let x = ds[0];
    if (/después/.test(t)) { const [n1] = m1(t, /Vuelca (\d+) ve/), [n2] = m1(t, /después (\d+) ve/); for (let i = 0; i < n1; i++) x = volcar(x, 'der'); for (let i = 0; i < n2; i++) x = volcar(x, 'fondo'); return cara(x, 'arriba'); }
    const [n] = m1(t, /Vuelca (\d+) veces/), m = /hacia el fondo/.test(t) ? 'fondo' : 'der';
    for (let i = 0; i < n; i++) x = volcar(x, m);
    return cara(x, /toca la mesa/.test(t) ? 'abajo' : 'arriba');
  }
  const fila = t.match(/fila de (\d+) cuadraditos/), [f, c] = fila ? [1, +fila[1]] : m1(t, /cuadrícula de (\d+) × (\d+) cuadraditos/), g = grilla(f, c);
  return /cerillas usa/.test(t) ? g.ids.length : /cuadrados de todo tamaño hay/.test(t) ? g.cu.length : minQuitar(f, c);
}

test('«Ahora tú»: la opción correcta es la del resolvedor aparte, es una sola y los distractores dan otro valor (300 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const a = i.ahoraTu.generar(s), bien = resolver(i.id, a.pregunta);
    const ok = a.opciones.filter(o => valor(o) === bien);
    assert.equal(ok.length, 1, `${i.id} ${s}: ${a.pregunta} → ${bien}; ${a.opciones.map(o => o.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${i.id} ${s}: la correcta es la del resolvedor`);
    assert.ok(a.opciones.length >= 3, `${i.id} ${s}: al menos tres opciones`);
    for (const o of a.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} ${s}: distractor con su error`);
  }
});

test('«Así se resuelve»: la respuesta es la del resolvedor aparte (200 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const r = i.resuelve.generar(s), bien = resolver(i.id, r.enunciado);
    assert.equal(num(plano(r.respuesta).match(/\d[\d\s]*/)[0]), bien, `${i.id} ${s}: ${r.enunciado} → ${bien}, dice ${plano(r.respuesta)}`);
  }
});

test('las predicciones, resueltas aparte', () => {
  const c = id => valor(idea(id).predice.opciones.find(o => o.correcta));
  assert.equal(c('domino'), fichas(6).length);
  assert.equal(c('puntos'), fichas(6).reduce((s, [a, b]) => s + a + b, 0));
  assert.equal(c('dados'), resolver('dados', 'Leo apila 3 dados comunes sobre la mesa. Arriba del todo se ve un 2.'));
  assert.equal(c('a-la-vista'), resolver('a-la-vista', 'Leo pone 3 dados comunes en fila sobre la mesa'));
  assert.equal(c('dado-que-rueda'), resolver('dado-que-rueda', 'empieza con el 1 arriba, el 2 al frente y el 4 a la derecha. Vuelca 9 veces hacia la derecha, en línea recta. ¿Qué número queda arriba?'));
  assert.equal(c('cerillas'), minQuitar(2, 2));
  // Cada predicción tiene una sola correcta y cada distractor da otro número.
  for (const i of def.ideas) { const os = i.predice.opciones; assert.equal(os.filter(o => o.correcta).length, 1); assert.equal(new Set(os.map(valor)).size, os.length, i.id); }
});

test('la tabla de cerillas de la idea 6 y los ejemplos de quitar, por búsqueda exhaustiva', () => {
  const esperado = { '1x2': 1, '1x3': 2, '1x4': 2, '1x5': 3, '1x6': 3, '1x7': 4, '2x2': 3, '2x3': 4, '2x4': 5, '2x5': 6, '3x3': 6 };
  for (const [k, v] of Object.entries(esperado)) { const [f, c] = k.split('x').map(Number); assert.equal(minQuitar(f, c), v, k); }
  for (const e of idea('cerillas').ejemplos.filter(x => /^qui\|/.test(x._caso || ''))) {
    const [, f, c] = e._caso.split('|').map(Number);
    assert.equal(num(plano(e.respuesta).match(/\d+/g).pop()), minQuitar(f, c), e.titulo);
  }
});

test('las misiones: no están cumplidas al abrir y solo las cumple el caso de la idea', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), sols = Teoria.grilla(j.controles).map(v => Object.assign({}, base, v)).filter(v => j.mision.logrado(v));
    assert.ok(!j.mision.logrado(base), `${i.id}: cumplida al abrir`);
    assert.ok(sols.length >= 1, `${i.id}: nadie la cumple`);
    if (i.id === 'domino') assert.deepEqual([...new Set(sols.map(v => v.n))], [3]);
    if (i.id === 'puntos') assert.deepEqual([...new Set(sols.map(v => v.n))], [4]);
    if (i.id === 'dados') assert.deepEqual(sols.map(v => v.a), [4]);
    if (i.id === 'a-la-vista') for (const v of sols) { const d = j.dibujo(v).datos; assert.equal(21 - d.abajo.valor - +d.nota[0].t.match(/\d/)[0], 18); }
    if (i.id === 'dado-que-rueda') assert.deepEqual(sols.map(v => v.r), [2]);
    if (i.id === 'cerillas') assert.deepEqual(sols.map(v => v.m), [4]);
  }
});

// Todo el texto que ve el alumno (sin funciones ni claves internas).
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!/^(_caso|id|error|pieza|escena|tipo|papel|papeles|v|estado|disp|quitadas|valor)$/.test(k)) textos(v, out);
  return out;
}
test('el texto no trae «_», «^», NaN, undefined, «[object Object]» ni «1 dados», tampoco en 60 semillas de los ejercicios', () => {
  const todo = textos(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.consigna, i.juega.mision, i.juega.leyenda]).concat([def.glosario]));
  for (const i of def.ideas) for (let s = 0; s < 60; s++) { textos(i.ahoraTu.generar(s), todo); textos(i.resuelve.generar(s), todo); }
  for (const t of todo) assert.ok(!/[_^]|NaN|undefined|\[object Object\]|(?<![+−] )\b1 (dados|fichas|puntos|vuelcos|veces|cerillas)\b/.test(t), t);
});

test('cada letra tiene su color en toda la unidad (molde §5b)', () => {
  const COLOR = { n: 'c-o', F: 'c-f', P: 'c-f', x: 'c-i', a: 'c-o', k: 'c-i', T: 'c-f', V: 'c-f', r: 'c-i', m: 'c-o', c: 'c-i', Q: 'c-f' };
  const fs = [];
  const junta = x => { if (Array.isArray(x)) x.forEach(junta); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') fs.push(x); else Object.values(x).forEach(junta); } };
  junta(def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira, i.regla, i.ejemplos]));
  for (const i of def.ideas) for (let s = 0; s < 30; s++) junta([i.ahoraTu.generar(s), i.resuelve.generar(s)]);
  for (const f of fs) if (COLOR[f.t]) assert.equal(f.v, COLOR[f.t], `${f.t} en ${f.v}`);
  assert.ok(fs.length > 100);
  // T y V nunca en una misma igualdad (lo tapado y lo que se ve son la misma cuenta mirada al revés).
  const ecs = []; const ec = x => { if (Array.isArray(x)) x.forEach(ec); else if (x && typeof x === 'object') { if (Array.isArray(x.ecuacion)) ecs.push(x.ecuacion); Object.values(x).forEach(ec); } };
  ec(def.ideas.map(i => [i.mira, i.regla, i.ejemplos]));
  for (const e of ecs) { const l = e.filter(x => x && x.t).map(x => x.t); assert.ok(!(l.includes('T') && l.includes('V')), JSON.stringify(e)); }
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const c = require('../../../catalogo/cursos/razonamiento-matematico.json').unidades.find(u => u.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: c.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});

// ---------- Cierre (auditoría y lector en frío, 3 dic) ----------
// Cada prueba falla con la versión anterior de la unidad.
const Kit = require('../../../nucleo/kit/kit.js');
const dib = f => Kit.piezas[f.pieza].dibujar(f.datos, f.estado || {});

test('cierre: letras que no se confunden (T y no O, c minúscula) y el número marcado x dicho en palabras', () => {
  assert.ok(!('O' in def.letras) && !('C' in def.letras), 'O se confunde con el cero y C con la alternativa C');
  assert.ok(def.letras.T && def.letras.c && def.letras.x);
  const j = idea('puntos').juega;
  assert.ok(j.leyenda.some(l => l.s.t === 'x') && j.controles.some(c => /x$/.test(c.etiqueta) && c.color === 'c-i'));
  assert.match(plano(idea('dados').regla.texto), /k dados/);
  assert.match(plano(idea('a-la-vista').regla.texto), /k dados/);
});

test('cierre: el valor de una letra va en el color de la letra (respuestas y cuentas de los ejemplos)', () => {
  const malos = [];
  const mira = (arr, donde) => { if (!Array.isArray(arr)) return; for (let k = 0; k + 2 < arr.length; k++) {
    const a = arr[k], b = arr[k + 1], c = arr[k + 2];
    if (a && a.t && def.letras[a.t] && /^ = $/.test(b) && c && c.v && /^\d/.test(c.t) && c.v !== a.v) malos.push(`${donde}: ${a.t} en ${a.v} y ${c.t} en ${c.v}`);
    if (a && a.t && def.letras[a.t] && typeof b === 'string' && / = $/.test(b) && /^ = [\d ÷−]+= $/.test(b) && c && c.v && c.v !== a.v) malos.push(`${donde}: ${a.t} en ${a.v} y ${c.t} en ${c.v}`);
  } };
  for (const i of def.ideas) for (const e of i.ejemplos) { mira(e.respuesta, `${i.id} «${e.titulo}»`); for (const p of e.solucion) mira(p.ecuacion, `${i.id} «${e.titulo}»`); }
  assert.deepEqual(malos, []);
});

test('cierre: puntos trae «n + 2 veces» en los Datos cuando se piden los puntos de todo el juego, y no cuando se piden las veces', () => {
  for (let s = 0; s < 60; s++) for (const g of ['ahoraTu', 'resuelve']) {
    const c = idea('puntos')[g].generar(s), q = plano(c.pregunta || c.enunciado), tiene = c.datos.some(d => /n \+ 2 veces/.test(d));
    if (/¿Cuántos puntos hay entre todas/.test(q)) assert.ok(tiene, q);
    if (/cuántas veces sale/.test(q)) assert.ok(!tiene, q);
  }
  for (const t of ['Los puntos del doble nueve', '¿Qué juego es?']) assert.ok(idea('puntos').ejemplos.find(e => e.titulo === t).datos.some(d => /n \+ 2 veces/.test(d)), t);
  assert.ok(!/el 6 sale 6 \+ 2/.test(plano(idea('puntos').mira.pasos.map(p => p.ecuacion))), 'el 6 de n y el 6 marcado se confunden');
});

test('cierre: el dado que rueda enseña «hacia el fondo», lo define en los Datos y todo ejercicio generado trae su tablero', () => {
  const r = idea('dado-que-rueda');
  assert.ok(r.lee.tarjetas.some(t => /fondo/.test(plano(t.texto))));
  for (let s = 0; s < 60; s++) for (const g of ['ahoraTu', 'resuelve']) {
    const c = r[g].generar(s), q = plano(c.pregunta || c.enunciado);
    assert.ok(c.dibujo, `${g} ${s} sin dibujo`);
    if (/fondo/.test(q)) assert.ok(c.datos.some(d => /^Hacia el fondo/.test(d)), q);
    // El tablero va hacia donde vuelca: a la derecha cambia X; al fondo, Y.
    const cs = c.dibujo.datos.casillas;
    if (/hacia el fondo, en línea recta/.test(q)) assert.ok(cs.every(p => p[0] === 0) && cs[1][1] === 1, q);
    if (/hacia la derecha, en línea recta/.test(q)) assert.ok(cs.every(p => p[1] === 0) && cs[1][0] === 1, q);
  }
});

test('cierre: cerillas enseña a contar las cerillas por líneas y lo da en los Datos de esas preguntas', () => {
  const c6 = idea('cerillas');
  assert.match(plano(c6.regla.texto), /por líneas/);
  assert.ok(c6.lee.tarjetas.some(t => /por líneas/.test(plano(t.texto))));
  assert.equal(plano(c6.juega.lectura({ m: 1 })), 'c = 2 × 1 + 2 × 1 = 4;  Q = 1');
  assert.equal(plano(c6.juega.lectura({ m: 2 })), 'c = 3 × 2 + 3 × 2 = 12;  Q = 4 + 1 = 5');
  for (let s = 0; s < 60; s++) for (const g of ['ahoraTu', 'resuelve']) {
    const c = c6[g].generar(s), q = plano(c.pregunta || c.enunciado);
    if (/¿Cuántas cerillas usa/.test(q)) assert.ok(c.datos.some(d => /filas de c horizontales/.test(d)) && !c.datos.some(d => /todo tamaño/.test(d)), q);
  }
  // La regla se ve con el último paso de Mira: ya sin el cuadrado grande sombreado ni el rótulo de los 5 cuadrados.
  const fin = c6.mira.pasos.length - 1, svg = Kit.piezas['rm-juegos'].dibujar(c6.mira.datos, { corte: fin });
  assert.ok(!/fill-opacity="0.18"/.test(svg) && !/>5 cuadrados/.test(svg), 'la figura de la regla sigue diciendo que hay cuadrados');
  assert.match(plano(c6.regla.ecuacion), /quitar 2 \+ 1 = 3/);
  const e = c6.ejemplos.find(x => x.titulo === 'Romper el 3 × 3');
  assert.ok(!/Probando todas las maneras/.test(plano(e.solucion.map(p => p.texto))), 'el alumno no puede comprobar «probando todas las maneras»');
});

test('cierre: palabras del glosario fuera de su sentido y el «fondo» de la caja', () => {
  const todo = JSON.stringify(def.ideas.map(i => [i.lee, i.mundo, i.ejemplos]));
  assert.ok(!/el resto\.|algunas de esas|toma la mitad/.test(todo));
  assert.ok(!/toca el fondo/.test(plano(idea('a-la-vista').lee.tarjetas.map(t => t.texto))), '«fondo» es la dirección del dado que rueda');
});

test('cierre: en los dominós dibujados, del 7 al 12 van con puntos, no con cifras (solo pasado el doble doce se escribe el número)', () => {
  for (const i of [idea('domino'), idea('puntos')]) for (let s = 0; s < 60; s++) for (const g of ['ahoraTu', 'resuelve']) {
    const c = i[g].generar(s);
    if (c.dibujo) assert.ok(!/>(1[0-2]|[7-9])</.test(dib(c.dibujo).replace(/Doble \d+[^<]*/g, '')), 'una mitad con cifras');
  }
});

test('cierre: el juego de la idea 1 no deja el alto reservado vacío (huecos punteados del doble cuatro)', () => {
  const svg = dib(idea('domino').juega.dibujo({ n: 1 }));
  assert.equal((svg.match(/stroke-dasharray="3 3"/g) || []).length, 15 - 3);
});
