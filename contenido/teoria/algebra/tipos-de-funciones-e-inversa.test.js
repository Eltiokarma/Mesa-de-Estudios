// Prueba propia de «Tipos de funciones e inversa» (Etapa 19, 23 dic 2026). Lo que el validador no mira solo: el
// validador con calidad 2 simulada, las cinco ideas en orden, los colores (la entrada x o t naranja, la salida y o V
// turquesa, lo pedido violeta; sin verde ni rojo fuera de la mesa 3D, que no se toca), las misiones, el texto crudo, y lo
// más largo: «Ahora tú» y «Así se resuelve» en 400 semillas por idea, rehechos por otro camino, sin el código de la
// unidad (las fórmulas se leen de su texto y se evalúan punto por punto; los extremos y los rangos se buscan en una malla
// fina; las inversas se prueban componiendo): una sola opción es la correcta y es la que sale de los números del caso.
// Además, las Predice y las respuestas de nivel 3 rehechas a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./tipos-de-funciones-e-inversa.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.sup) return `${plano(t.sup[0])}^${plano(t.sup[1])}`;
  if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
  if (t.frac) return t.frac.map(plano).join('/');
  return t.t !== undefined ? String(t.t) : '';
}
const liso = t => plano(t).replace(/[   ]/g, ' ');
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['paridad', 'monotona', 'inyectiva', 'inversa', 'modelacion'];
const idea = id => def.ideas.find(i => i.id === id);

// ---- Lectura propia de números, intervalos y fórmulas escritas ----
const num = t => { const s = String(t).replace(/−/g, '-').replace(/\s/g, '').replace(/ ?(km|m²|min)$/, '').replace(',', '.'); const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); if (!m) return NaN; return m[2] ? +m[1] / +m[2] : +m[1]; };
const fmt = n => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2))).replace('-', '−').replace('.', ',');
const intervalo = (a, b, ca, cb) => `${ca ? '[' : '⟨'}${fmt(a)};\u00a0${fmt(b)}${cb ? ']' : '⟩'}`;
// Una fórmula en x escrita como la muestra la app (4x⁴ − 4x², |x| + 3, (2x + 1)/(x − 3)), pasada a JavaScript.
function formula(t) {
  const E = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
  const js = t.replace(/−/g, '-').replace(/x([²³⁴⁵])/g, (_, e) => `(x**${E[e]})`).replace(/\)([²³⁴⁵])/g, (_, e) => `)**${E[e]}`)
    .replace(/\|x\|/g, 'Math.abs(x)').replace(/(\d)(x|\(|M)/g, '$1*$2').replace(/\)(x|\()/g, ')*$1').replace(/x\(/g, 'x*(');
  if (!/^[\dx\s+\-*/().Mathabs]+$/.test(js)) throw new Error(`no leo «${t}»`);
  return new Function('x', `return ${js};`);
}
const malla = (a, b, n = 4000) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const minimo = (fn, a, b) => Math.min(...malla(a, b).map(fn)), maximo = (fn, a, b) => Math.max(...malla(a, b).map(fn));
const tipoParidad = (fn, dom) => {
  if (dom && dom[0] !== -dom[1]) return 'Ni par ni impar';
  const xs = [0.3, 0.7, 1.1, 1.9];
  if (xs.every(x => Math.abs(fn(-x) - fn(x)) < 1e-9)) return 'Par';
  if (xs.every(x => Math.abs(fn(-x) + fn(x)) < 1e-9)) return 'Impar';
  return 'Ni par ni impar';
};
const rango = (m, b0, p, q, ia, ib) => {
  const A = { v: m * p + b0, c: ia === '[' }, B = { v: m * q + b0, c: ib === ']' };
  const [lo, hi] = A.v < B.v ? [A, B] : [B, A];
  return intervalo(lo.v, hi.v, lo.c, hi.c);
};

// La opción que cumple, rehecha por otro camino a partir de los números del caso.
function verdad(c) {
  const v = c._v, P = liso(c.pregunta || c.enunciado);
  switch (v.tipo) {
    case 'clasifica': { const fn = formula(v.t); return t => t === tipoParidad(fn, v.dom); }
    case 'valor': {
      const fa = v.dadoNeg ? (v.P === 'par' ? v.b : -v.b) : v.b, fma = v.dadoNeg ? v.b : (v.P === 'par' ? v.b : -v.b);
      return t => num(t) === fma + v.k * fa;
    }
    case 'parametros': {
      const ma = P.match(/\((\d*)a ([+−]) (\d+)\)/), mb = P.match(/\(b ([+−]) (\d+)\)/);
      const a = (ma[2] === '−' ? 1 : -1) * +ma[3] / (ma[1] ? +ma[1] : 1), b = (mb[1] === '−' ? 1 : -1) * +mb[2];
      return t => num(t) === a + b;
    }
    case 'extremo': {
      const fn = x => x * x + v.B * x + v.C;
      return t => Math.abs(num(t) - (v.pideMin ? minimo(fn, v.a, v.bb) : maximo(fn, v.a, v.bb))) < 1e-6;
    }
    case 'rango': case 'domInv': return t => t === rango(v.m, v.b0, v.p, v.q, v.ia, v.ib);
    case 'monotonia': {
      const fn = x => v.sg * x * x + v.B * x + v.C;
      return t => { const m = t.match(/^(\[|⟨)(.+);\u00a0(.+)(\]|⟩)$/); const a = m[2] === '−∞' ? -50 : num(m[2]), b = m[3] === '+∞' ? 50 : num(m[3]);
        const xs = malla(a, b, 400), ys = xs.map(fn), sube = ys.every((y, i) => !i || y > ys[i - 1]), baja = ys.every((y, i) => !i || y < ys[i - 1]);
        // Además, el intervalo es el más grande: un paso más allá del borde finito ya no cumple.
        const borde = m[2] === '−∞' ? b : a, fuera = m[2] === '−∞' ? [b, b + 0.5] : [a - 0.5, a];
        const sigue = v.pide === 'creciente' ? fn(fuera[1]) > fn(fuera[0]) : fn(fuera[1]) < fn(fuera[0]);
        return (v.pide === 'creciente' ? sube : baja) && !sigue && Number.isFinite(borde); };
    }
    case 'clasifica3': {
      if (v.fam === 'recta') return t => t === 'Biyectiva';
      const fn = v.fam === 'cuad' ? x => x * x + v.k : x => Math.abs(x) + v.k, lo = v.domR ? -6 : 0;
      const ys = malla(lo, 6, 600).map(fn), iny = !ys.some((y, i) => ys.some((z, j) => j > i && Math.abs(y - z) < 1e-9));
      const sob = !v.codR;   // el rango empieza en el mínimo de la fórmula; con codominio ℝ quedan valores sin entrada
      return t => t === (iny && sob ? 'Biyectiva' : iny ? 'Solo inyectiva' : sob ? 'Solo sobreyectiva' : 'Ni inyectiva ni sobreyectiva');
    }
    case 'menorA': { const xs = malla(-20, 20, 4000), fn = x => x * x + v.B * x + v.c, ys = xs.map(fn); const xv = xs[ys.indexOf(Math.min(...ys))]; return t => Math.abs(num(t) - xv) < 1e-6; }
    case 'codominio': { const fn = x => x * x + v.B * x + v.c; return t => t === `[${fmt(minimo(fn, -20, 20))};\u00a0+∞⟩`; }
    case 'invValor': return t => v.m * num(t) + v.b0 === v.q;
    case 'invRegla': {
      const fn = x => (v.a * x + v.b0) / (x - v.c);
      return t => { let g; try { g = formula(t); } catch (e) { return false; }
        return [v.c + 1.5, v.c + 2.5, v.c - 3.5, v.c + 7.25].every(x => Math.abs(g(fn(x)) - x) < 1e-7); };
    }
    case 'invCuad': return t => { const x = num(t); return x >= v.h && (x - v.h) ** 2 + v.k === v.q; };
    case 'tanque': return t => t === `[0;\u00a0${fmt(v.llena ? (v.C - v.V0) / v.rr : v.V0 / v.rr)}]`;
    case 'tarifa': return t => Math.abs(num(t) - (v.S - v.b0) / v.p) < 1e-9;
    case 'corral': return v.pideMax ? (t => Math.abs(num(t) - maximo(x => x * (v.P / 2 - x), 0, v.P / 2)) < 1e-6) : (t => t === `⟨0;\u00a0${fmt(v.P / 2)}⟩`);
    default: throw new Error(`tipo sin rehacer: ${v.tipo}`);
  }
}
const TIPOS = ['clasifica', 'valor', 'parametros', 'extremo', 'rango', 'monotonia', 'clasifica3', 'menorA', 'codominio', 'invValor', 'invRegla', 'domInv', 'invCuad', 'tanque', 'tarifa', 'corral'];

test('el validador, con calidad 2 simulada, no encuentra problemas', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const probs = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(probs, []);
  assert.equal(def.calidad, undefined, 'la calidad la marca Gerson, no la sesión');
});

test('cinco ideas, en el orden de antes y con los mismos ids', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.equal(def.estado, 'completa');
});

test('colores: la entrada naranja, la salida turquesa, lo pedido violeta; sin verde ni rojo fuera de la mesa 3D', () => {
  assert.deepEqual(def.colores, { 'la entrada x (o el tiempo t)': 'o', 'la salida y = f(x) (o el volumen V)': 'i', 'lo que se pide: la inversa o la respuesta': 'f' });
  for (const x of fichas(def.ideas)) {
    assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v), `color ${x.v}`);
    if (x.v === 'c-o') assert.ok(['x', 't'].includes(x.t), `naranja en «${x.t}»`);
    if (x.v === 'c-i') assert.ok(['y', 'V'].includes(x.t), `turquesa en «${x.t}»`);
  }
  for (const I of def.ideas) for (let s = 0; s < 40; s++) for (const x of fichas([I.ahoraTu.generar(s).pregunta, I.resuelve.generar(s).enunciado, I.resuelve.generar(s).respuesta])) assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v));
  // La mesa 3D (lamina-3d) queda tal cual (encargo de la etapa): fuera de su bloque no hay c-h, c-d ni colores sueltos.
  const fuente = fs.readFileSync(path.join(__dirname, 'tipos-de-funciones-e-inversa.js'), 'utf8');
  const a = fuente.indexOf('// Mesa 3D (Mesa 8, 22 dic 2026)'), b = fuente.indexOf('// ---------- Glosario');
  assert.ok(a > 0 && b > a);
  assert.ok(!/'c-h'|'c-d'|color: 'h'|color: 'd'|#[0-9a-f]{6}\b/i.test(fuente.slice(0, a) + fuente.slice(b)), 'sin c-h, c-d ni colores sueltos');
});

test('cada misión se puede lograr en la grilla y no está lograda al empezar', () => {
  for (const I of def.ideas) {
    const j = I.juega, ctr = j.controles || [];
    const inicio = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(inicio), `${I.id}: la misión ya está lograda al empezar`);
    assert.ok(Teoria.grilla(ctr).some(v => j.mision.logrado(Object.assign({}, inicio, v))), `${I.id}: misión imposible`);
  }
});

test('«Ahora tú» en 400 semillas: una sola correcta, rehecha por otro camino', () => {
  const vistos = {};
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), v = c._v;
    vistos[v.tipo] = (vistos[v.tipo] || 0) + 1;
    const textos = c.opciones.map(o => liso(o.texto));
    assert.equal(textos.length, 4, `${I.id} ${s}: cuatro opciones`);
    assert.equal(new Set(textos).size, textos.length, `${I.id} ${s}: opciones repetidas ${textos}`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1, `${I.id} ${s}: una sola marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && /^Bien /.test(o.siFuera), `${I.id} ${s}: distractor sin error o sin «Bien …»`);
    const ok = verdad(c), buenas = c.opciones.filter(o => ok(liso(o.texto)));
    assert.equal(buenas.length, 1, `${I.id} ${s}: ${buenas.length} opciones cumplen (${textos.join(' / ')}) ${JSON.stringify(v)}`);
    assert.ok(buenas[0].correcta, `${I.id} ${s}: la que cumple no está marcada (${textos.join(' / ')})`);
  }
  for (const t of TIPOS) assert.ok(vistos[t] > 20, `${t}: ${vistos[t] || 0} casos`);
});

test('«Así se resuelve» en 400 semillas: la respuesta es la que se rehace; de 3 a 6 pasos', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.resuelve.generar(s);
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 6, `${I.id} ${s}: ${c.pasos.length} pasos`);
    assert.equal(c.pasos[0].tipo, 'pide');
    const ok = verdad(c), r = liso(c.respuesta);
    const partes = [r, r.split(': ').pop(), r.split('= ').pop()];
    assert.ok(partes.some(x => { try { return ok(x); } catch (e) { return false; } }), `${I.id} ${s}: respuesta «${r}» ${JSON.stringify(c._v)}`);
  }
});

test('texto crudo: nada de «_», «^», «+ −», «1x», «[object», «undefined» ni plural con 1', () => {
  const malo = /[_^]|\+ −|− \+|(^|[^\d,])1x|\[object|undefined|NaN|(^|[^\d,])1 (veces|entradas|minutos|kilómetros|litros)\b/;
  const textos = [];
  const junta = x => { if (x === null || x === undefined) return; if (typeof x === 'string') textos.push(x); else if (Array.isArray(x)) x.forEach(junta); else if (typeof x === 'object') Object.entries(x).forEach(([k, y]) => { if (typeof y !== 'function' && k !== 'sup' && k !== 'sub' && k !== '_v') junta(y); }); };
  for (const I of def.ideas) {
    junta([I.titulo, I.pregunta, I.aprendizaje, I.actividad, I.lee, I.ejemplos, I.predice, I.mira, I.regla, I.mundo, I.juega.consigna, I.juega.mision.texto, I.juega.leyenda]);
    for (let s = 0; s < 80; s++) { const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s); junta([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion, r.enunciado, r.datos, r.pasos, r.respuesta]); }
    for (const v of Teoria.grilla(I.juega.controles)) junta(I.juega.lectura(Object.assign({}, Teoria.inicio(I.juega), v)));
  }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos) assert.ok(!malo.test(t), `texto crudo: «${t}»`);
});

test('las Predice: la correcta es la que da el caso, contada aparte', () => {
  const pred = id => liso(idea(id).predice.opciones.find(o => o.correcta).texto);
  // Idea 1: x² en [−1; 3]; el 2 está y el −2 no, aunque la fórmula sea par.
  assert.equal(tipoParidad(formula('x²'), [-1, 3]), 'Ni par ni impar');
  assert.equal(tipoParidad(formula('x²'), null), 'Par');
  assert.match(pred('paridad'), /^No: 2 está/);
  // Idea 2: el mínimo de x² − 6x + 10 en [1; 5] cae adentro y vale 1; los bordes valen 5.
  const f2 = formula('x² − 6x + 10');
  assert.equal(minimo(f2, 1, 5), 1); assert.equal(f2(1), 5); assert.equal(f2(5), 5);
  assert.equal(pred('monotona'), '1');
  // Idea 3: x² de [0; +∞⟩ en [0; +∞⟩ no repite salidas y llega a cada y ≥ 0 (la entrada √y).
  const ys = malla(0, 9, 900).map(x => x * x);
  assert.ok(ys.every((y, i) => !i || y > ys[i - 1]));
  assert.ok([0, 0.5, 2, 7, 100].every(y => Math.sqrt(y) >= 0 && Math.abs(Math.sqrt(y) ** 2 - y) < 1e-9));
  assert.equal(pred('inyectiva'), 'Biyectiva');
  // Idea 4: 2x + 6 = 10 da x = 2; f(10) = 26 es la trampa.
  assert.equal((10 - 6) / 2, 2); assert.equal(2 * 10 + 6, 26);
  assert.equal(pred('inversa'), '2');
  // Idea 5: faltan 1100 − 200 = 900 L, a 50 L por minuto.
  assert.equal((1100 - 200) / 50, 18);
  assert.equal(pred('modelacion'), '[0;\u00a018]');
});

test('ejemplos de nivel 3: la correcta va en A, C, D, B, E y es la que se rehace', () => {
  const POS = [0, 2, 3, 1, 4];
  const rehecho = {
    paridad: [fmt(-4 + -2), fmt(2 + -1), fmt(-3 * 5), 'Impar', fmt(-3 + 5)],
    monotona: [fmt(minimo(formula('x² − 8x + 20'), 1, 6)), '⟨−1;\u00a07]', fmt(maximo(formula('−x² + 6x − 5'), 0, 4)), '[2;\u00a0+∞⟩', `[${fmt(minimo(formula('(x − 1)²'), -2, 2))};\u00a0${fmt(maximo(formula('(x − 1)²'), -2, 2))}]`],
    inyectiva: ['Biyectiva', fmt(3), `[${fmt(minimo(formula('x² + 4x + 7'), -20, 20))};\u00a0+∞⟩`, '[4;\u00a08]', 'VFV'],
    inversa: ['(3x + 1)/(x − 2)', '5', '⟨1;\u00a010]', '5', '(2; 2)'],
    modelacion: ['⟨0;\u00a020⟩', fmt(maximo(x => x * (20 - x), 0, 20)), fmt(300 / 30), '[0;\u00a012]', fmt((1200 - 400) / 50)],
  };
  // Idea 2, ejemplo 12: −2x + 5 en [−1; 3⟩ (el 3 no entra).
  assert.equal(rango(-2, 5, -1, 3, '[', '⟩'), '⟨−1;\u00a07]');
  // Idea 4: la inversa de (2x + 1)/(x − 3) compone a la identidad; (x + 4)/(x − 2) vale 3 en x = 5; 3x − 2 en ⟨1; 4].
  const g = formula('(3x + 1)/(x − 2)'), f4 = formula('(2x + 1)/(x − 3)');
  assert.ok([4, 5.5, -1, 10].every(x => Math.abs(g(f4(x)) - x) < 1e-9));
  assert.equal(formula('(x + 4)/(x − 2)')(5), 3);
  assert.equal(rango(3, -2, 1, 4, '⟨', ']'), '⟨1;\u00a010]');
  assert.equal((5 - 2) ** 2 + 3, 12);
  assert.equal(3 * 2 - 4, 2);
  // Idea 5: 600 − 40t = 300 − 10t en t = 10, con los dos tanques todavía con agua; 6 + 2d ≤ 30 hasta d = 12.
  assert.equal(600 - 40 * 10, 300 - 10 * 10); assert.ok(600 - 40 * 10 > 0);
  assert.equal((30 - 6) / 2, 12);
  for (const I of def.ideas) {
    const n3 = I.ejemplos.filter(e => e.nivel === 3);
    n3.forEach((e, k) => {
      const alt = e.alternativas[POS[k]], r = liso(e.respuesta).replace(/ (m²|min|km)$/, '');
      assert.ok(r.endsWith(alt), `${I.id} ejemplo ${k + 11}: la respuesta «${r}» no es la alternativa ${'ABCDE'[POS[k]]} («${alt}»)`);
      assert.ok(r.endsWith(rehecho[I.id][k]) || alt === rehecho[I.id][k], `${I.id} ejemplo ${k + 11}: «${alt}» no es lo rehecho («${rehecho[I.id][k]}»)`);
    });
  }
});

test('laboratorio: las cuatro mesas de antes, con sus ids y en su orden, y cada una en su idea', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['lamina-3d', 'espejo', 'recta-horizontal', 'dos-tanques']);
  assert.deepEqual(def.laboratorioIdeas, { 'lamina-3d': ['paridad', 'inversa'], espejo: ['inversa', 'inyectiva'], 'recta-horizontal': ['inyectiva'], 'dos-tanques': ['modelacion'] });
});

// app/teoria.js pinta con esc() (texto plano) la regla y su condición, los títulos, la fuente de «En el mundo», las
// etiquetas y opciones de los controles y el glosario: ahí solo van textos, nunca listas con letras de color.
test('los textos que la app pinta como texto plano son textos (sin «[object Object]»)', () => {
  const planos = [];
  for (const i of def.ideas) {
    planos.push([`${i.id} título`, i.titulo], [`${i.id} regla`, i.regla.texto], [`${i.id} condición`, i.regla.condicion]);
    if (i.mundo) planos.push([`${i.id} fuente del mundo`, i.mundo.fuente]);
    for (const t of (i.lee && i.lee.tarjetas) || []) if (t.titulo !== undefined) planos.push([`${i.id} Lee`, t.titulo]);
    for (const c of i.juega.controles || []) {
      planos.push([`${i.id} control`, c.etiqueta]);
      for (const o of c.opciones || []) planos.push([`${i.id} opción de control`, o.texto]);
    }
    for (const e of i.ejemplos) planos.push([`${i.id} ejemplo`, e.titulo]);
  }
  for (const g of def.glosario) for (const k of ['termino', 'simple', 'def', 'simbolo']) if (g[k] !== undefined) planos.push([`glosario ${g.termino} ${k}`, g[k]]);
  for (const [donde, t] of planos) {
    assert.equal(typeof t, 'string', `${donde}: la app lo pinta como texto plano y aquí no es un texto`);
    assert.doesNotMatch(String(t), /\[object Object\]/, donde);
  }
});

test('«Así se resuelve» y «Ahora tú» de la misma semilla son de tipos distintos', () => {
  for (const i of def.ideas) for (let s = 0; s < 40; s++) {
    assert.notEqual(i.resuelve.generar(s)._v.tipo, i.ahoraTu.generar(s)._v.tipo, `${i.id}, semilla ${s}`);
  }
});

// ---- Auditoría y lector en frío (23 dic 2026, rutinas/auditoria/ y rutinas/frio/algebra.tipos-de-funciones-e-inversa.md).
// Cada prueba falla con la versión de la unidad anterior a las correcciones.
const laIdea = id => def.ideas.find(i => i.id === id);
const textoCaso = g => liso(JSON.stringify(Object.assign({}, g, { _v: null }), (k, v) => (v && typeof v === 'object' && !Array.isArray(v) && v.t !== undefined && Object.keys(v).length <= 2 ? plano(v) : v)));

test('auditoría: los Datos de la Predice no traen el valor de un distractor ni la igualdad que empuja a «es par»', () => {
  // La idea 2 queda fuera a propósito: f(1) = f(5) = 5 son los bordes, el planteamiento que la figura ya muestra; la
  // pregunta es justamente si el mínimo está en ellos (el lector en frío la leyó como trampa justa).
  for (const i of def.ideas.filter(i => i.id !== 'monotona')) {
    const malas = i.predice.opciones.filter(o => !o.correcta).map(o => liso(o.texto));
    for (const d of i.predice.datos.map(liso)) {
      for (const t of malas) assert.ok(!d.endsWith(`= ${t}`), `${i.id}: el dato «${d}» da el distractor ${t}`);
      assert.ok(!/\(−\d\)² = \d²/.test(d), `${i.id}: «${d}» empuja a comparar f(−x) con f(x)`);
    }
  }
});

test('lector: en la inversa y en la mesa espejo, la misma escala en los dos ejes (y = x a 45°)', () => {
  const g = d => assert.ok(Math.abs(((d.x.max - d.x.min) / (d.y.max - d.y.min)) / (254 / 170) - 1) < 0.02, `ejes ${d.x.min}..${d.x.max} × ${d.y.min}..${d.y.max}`);
  const inv = laIdea('inversa');
  g(inv.juega.dibujo({ m: 2, b: 1 }).datos); g(inv.predice.dibujo.datos); g(inv.predice.revelar.datos); g(inv.mira.datos); g(inv.regla.dibujo.datos);
  g(def.laboratorio.find(m => m.id === 'espejo').dibujo({ fn: 'x²', dom: 'ℝ', a: 1.5 }).datos);
  assert.equal(inv.juega.controles.find(c => c.id === 'b').color, 'c-i', 'b es de f (turquesa), no del violeta de f⁻¹');
});

test('lector: los puntos de los bordes de la idea 2 tienen el mismo color en Predice, Mira y la regla', () => {
  const m = laIdea('monotona'), col = d => d.puntos.filter(p => p.y === 5).map(p => p.color);
  for (const d of [m.predice.dibujo.datos, m.mira.datos, m.regla.dibujo.datos]) assert.deepEqual([...new Set(col(d))], ['i']);
});

test('lector: en la idea 3, la rama izquierda no sale punteada mientras el texto dice que está', () => {
  const c = laIdea('inyectiva').mira.datos.curvas.filter(c => c.hasta === 2);
  assert.ok(c.length && c.every(c => !c.discontinua));
});

test('lector: en la idea 5, el eje V no rotula números de cuatro cifras y los rótulos no se tapan', () => {
  const E = require('../../../nucleo/kit/piezas/ejes.js'), m = laIdea('modelacion');
  for (const [d, e] of [[m.predice.dibujo.datos, {}], [m.mira.datos, { corte: 5 }], [m.regla.dibujo.datos, {}]]) {
    const svg = E.dibujar(d, e);
    assert.ok(!/>\s*1[\s\u00a0\u202f]?[02]00\s*</.test(svg), 'sin «1 000» ni «1 200» en el eje');
    for (const c of d.curvas.filter(c => c.rotulo === 'capacidad')) assert.ok(c.en && c.en[0] < 5, '«capacidad» a la izquierda, lejos de (18; 1100)');
    const sube = d.curvas.some(c => c.puntos[0] && c.puntos[0][0] === 0 && c.puntos[0][1] === 200 && c.puntos[1] && c.puntos[1][1] > 200);
    assert.ok(!(sube && d.puntos.some(p => p.x === 0 && p.rotulo)), '«(0; 200)» no va sobre la recta que sube');
  }
});

test('auditoría: sin «+ 0», «(x + 0)», «/−», «poner 1 junto a x» ni líneas repetidas en «Ahora tú» y «Así se resuelve»', () => {
  for (const i of def.ideas) for (let s = 0; s < 600; s++) for (const g of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) {
    const t = textoCaso(g);
    for (const re of [/[+−] 0(?![,\d])/, /\/−/, /poner 1 junto/, /\(y \+ 0\)/]) assert.ok(!re.test(t), `${i.id} s${s}: ${re} en «${(t.match(new RegExp('.{0,40}' + re.source + '.{0,10}')) || [''])[0]}»`);
    for (const p of g.pasos || []) if (p.ecuacion) {
      const l = p.ecuacion.map(liso).filter(x => x.trim() !== ';' && x.trim());
      assert.equal(new Set(l).size, l.length, `${i.id} s${s}: ecuación repetida ${l}`);
    }
  }
});

test('auditoría: la comprobación de paridad no usa un x donde f vale 0 (0 y 0 son iguales y opuestos)', () => {
  for (let s = 0; s < 600; s++) {
    const g = laIdea('paridad').resuelve.generar(s), p = (g.pasos || []).find(p => p.tipo === 'sentido');
    const m = p && liso(p.texto).match(/f\(−\d\) = (\S+) y f\(\d\) = ([^,]+), (iguales|opuestas)/);
    if (m) assert.ok(!(m[1] === '0' && m[2] === '0'), `semilla ${s}: ${liso(p.texto)}`);
  }
});

test('auditoría: en la idea 3, la opción que falla en las dos propiedades se corrige en las dos', () => {
  const TX = { 'Biyectiva': '11', 'Solo inyectiva': '10', 'Solo sobreyectiva': '01', 'Ni inyectiva ni sobreyectiva': '00' };
  let vistos = 0;
  for (let s = 0; s < 400; s++) {
    const g = laIdea('inyectiva').ahoraTu.generar(s);
    if (g._v.tipo !== 'clasifica3' || g._v.fam === 'recta') continue;
    const c = TX[g.opciones.find(o => o.correcta).texto];
    for (const o of g.opciones.filter(o => !o.correcta)) {
      const k = TX[o.texto];
      if (k[0] !== c[0] && k[1] !== c[1]) { vistos++; assert.match(o.siFuera, /Además/, `s${s}: ${o.texto}: ${o.siFuera}`); }
    }
  }
  assert.ok(vistos > 10);
});

test('auditoría: los Datos dan la fórmula general, no el paso hecho (punto 13)', () => {
  const todos = [];
  for (const i of def.ideas) {
    for (const e of i.ejemplos) todos.push(...(e.datos || []).map(liso));
    for (let s = 0; s < 200; s++) for (const g of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) todos.push(...(g.datos || []).map(liso));
  }
  for (const d of todos) assert.ok(!/P\/2 − x|Se iguala la fórmula|está en el borde izquierdo|^A = x\(/.test(d), `atajo en Datos: «${d}»`);
});

test('regla de Karma: «En el mundo» sin cifras ni fechas, y con la fuente cotejada (Suetonio, «El divino Julio», 56)', () => {
  for (const i of def.ideas.filter(i => i.mundo)) {
    assert.doesNotMatch(i.mundo.fuente, /cotejar/i, 'nada queda «por cotejar» (segunda auditoría, 23 dic)');
    assert.match(i.mundo.fuente, /Suetonio.*«El divino Julio», cap\. 56/);
    assert.ok(!/\d/.test(i.mundo.parrafos.join(' ') + i.mundo.hecho), 'sin dígitos en el relato');
  }
});

// Segunda auditoría (23 dic 2026). Cada prueba falla con la versión anterior.
test('auditoría 2: las lecturas no redondean con «=» (1,5³ − 3·1,5 = −1,125; 400/60 no es 6,67)', () => {
  const J = id => def.ideas.find(i => i.id === id).juega;
  assert.match(J('paridad').lectura({ fn: 'x³ − 3x', a: 1.5 })[0], /f\(−1,5\)\u00a0=\u00a01,125 y f\(1,5\)\u00a0=\u00a0−1,125/);
  const m = J('modelacion');
  assert.match(m.lectura({ v0: 400, r: 60 })[0], /t\u00a0≈\u00a06,67\u00a0min: dominio \[0;\u00a020\/3\]/);
  assert.match(m.lectura({ v0: 400, r: 40 })[0], /t\u00a0=\u00a010\u00a0min: dominio \[0;\u00a010\]/);
  for (const v0 of [200, 300, 400, 500, 600]) for (const r of [20, 40, 60, 80]) {
    const t = m.lectura({ v0, r })[0], exacto = Number.isInteger(v0 * 100 / r);
    assert.equal(/≈/.test(t), !exacto, t);
  }
  const lab = def.laboratorio.find(x => x.id === 'dos-tanques');
  assert.match(lab.lectura({ v0: 600, r: 70, v0b: 300, rb: 20 })[0], /A se vacía en unos 8,57 min · B en 15 min/);
});

test('auditoría 2: el rótulo del mínimo no queda tachado por la curva (va dentro de la parábola, encima del vértice)', () => {
  const I = def.ideas.find(i => i.id === 'monotona');
  for (const [donde, datos] of [['revelar', I.predice.revelar.datos], ['mira', I.mira.datos], ['regla', I.regla.dibujo.datos]]) {
    assert.ok(!datos.puntos.some(p => p.rotulo && /m[ií]n/.test(p.rotulo)), `${donde}: el punto del mínimo no lleva el rótulo`);
    const r = datos.curvas.find(c => c.rotulo && /m[ií]n/.test(c.rotulo));
    assert.ok(r && r.en, `${donde}: rótulo con su lugar`);
    // El rótulo ocupa de en[0] a en[0] + ancho (unos 0,22 de x por letra) y queda a más de 0,25 de cada rama a su altura.
    const ancho = r.rotulo.length * 0.22, y = r.en[1] + 0.6, rama = Math.sqrt(y - 1);
    assert.ok(r.en[0] > 3 - rama + 0.25 && r.en[0] + ancho < 3 + rama - 0.25, `${donde}: «${r.rotulo}» cabe entre las dos ramas`);
  }
});

test('auditoría 2: la consigna de cada mesa nombra el color que de verdad tiene lo que se arrastra', () => {
  const NOMBRE = { 'c-o': 'naranja', 'c-i': 'turquesa', 'c-f': 'violeta' };
  for (const m of def.laboratorio) {
    const dice = /Arrastra (?:el|la) (?:punto|recta) (naranja|turquesa|violeta)/.exec(m.consigna);
    if (dice) assert.ok((m.arrastres || []).some(a => NOMBRE[a.color] === dice[1]), `${m.id}: dice «${dice[1]}» y ningún arrastre lo es`);
  }
});

test('auditoría 2: en los Mira de paridad e inyectiva los rótulos no se pisan (cada uno, al lado de afuera de su punto)', () => {
  const par = def.ideas.find(i => i.id === 'paridad').mira.datos;
  // Los puntos (−1; 1) y (1; 1) están a 2 unidades: con el rótulo de la pieza (hacia adentro) se encimaban sobre el eje y.
  assert.ok(!par.puntos.some(p => /\(−?1; 1\)/.test(p.rotulo || '')), 'los puntos de ±1 no llevan el rótulo de la pieza');
  const izq = par.curvas.find(c => c.rotulo === '(−1; 1)'), der = par.curvas.find(c => c.rotulo === '(1; 1)');
  assert.ok(izq.en[0] + 1.65 < -1.2 && der.en[0] - 1.45 > 1.2, 'cada rótulo queda del lado de afuera de su punto');
  assert.ok(!par.puntos.some(p => p.guias && p.x === 2), 'sin la guía vertical de x = 2, que cruzaría el rótulo de (1; 1)');
  const iny = def.ideas.find(i => i.id === 'inyectiva').mira.datos;
  assert.ok(!iny.puntos.some(p => p.rotulo === 'desde 0'));
  assert.ok(iny.curvas.find(c => c.rotulo === 'desde 0').en[0] < -1.9, '«desde 0» a la izquierda del origen, lejos de la curva');
});

test('auditoría 2: en las figuras que revelan la Predice (paridad y modelación) los rótulos no se enciman', () => {
  const par = def.ideas.find(i => i.id === 'paridad').predice.revelar.datos;
  assert.ok(!par.puntos.some(p => /no está/.test(p.rotulo || '')), 'el punto abierto no lleva el rótulo de la pieza, que chocaba con «(2; 4)»');
  const r = par.curvas.find(c => /no está/.test(c.rotulo || ''));
  assert.ok(r.en[0] + 3.1 < 0 && r.en[1] > 4, '«x = −2 no está» queda a la izquierda del eje y, encima de su punto');
  const mod = def.ideas.find(i => i.id === 'modelacion').predice.revelar.datos;
  assert.equal(mod.puntos.find(p => p.x === 18).rotulo, '(18; 1100)', 'un rótulo corto, que cabe al lado de «capacidad»');
});

test('auditoría 2: la regla de la inversa dice los dos cambios: Dom f⁻¹ = Ran f y Ran f⁻¹ = Dom f', () => {
  const t = def.ideas.find(i => i.id === 'inversa').regla.texto;
  assert.match(t, /dominio de f⁻¹ es el rango de f, y su rango, el dominio de f/);
});
