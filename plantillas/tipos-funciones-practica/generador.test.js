// Pruebas de «Tipos de funciones e inversa» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea
// en 400 semillas (las fórmulas se leen de su texto y se evalúan punto por punto, los extremos se buscan en una malla
// fina, las inversas se prueban componiendo con f; cada alternativa se lee de su texto), fugas, los tipos por idea, los
// colores de la unidad, los códigos de error, el recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio: números, intervalos y fórmulas leídos de su texto ----
const sinUnidad = t => String(t).replace(/ (km|min|m²)$/, '');
const num = t => { const s = sinUnidad(t).replace(/−/g, '-').replace(/\s/g, '').replace(',', '.'); const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? (m[2] ? +m[1] / +m[2] : +m[1]) : NaN; };
const E = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
function formula(t) {
  const js = t.replace(/−/g, '-').replace(/x([²³⁴⁵])/g, (_, e) => `(x**${E[e]})`).replace(/\)([²³⁴⁵])/g, (_, e) => `)**${E[e]}`)
    .replace(/\|x\|/g, 'Math.abs(x)').replace(/·/g, '*').replace(/(\d)(x|\(|M)/g, '$1*$2').replace(/\)(x|\()/g, ')*$1');
  if (!/^[\dx\s+\-*/().Mathabs]+$/.test(js)) throw new Error(`no leo «${t}»`);
  return new Function('x', `return ${js};`);
}
const malla = (a, b, n = 4000) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
// Un intervalo escrito, como conjunto de prueba: ¿contiene a y?
function intervalo(t) {
  const m = t.match(/^(\[|⟨)(.+); (.+)(\]|⟩)$/); if (!m) return null;
  const a = num(m[2]), b = num(m[3]);
  return { a, b, ca: m[1] === '[', cb: m[4] === ']', tiene: y => (m[1] === '[' ? y >= a : y > a) && (m[4] === ']' ? y <= b : y < b) };
}
// El rango de una recta en un intervalo, comprobado con salidas de muestra adentro y en los bordes.
function esRango(t, m, b, p, q, ia, ib) {
  const I = intervalo(t); if (!I || !(I.a < I.b)) return false;
  const dom = intervalo(`${ia}${p}; ${q}${ib}`.replace(/-/g, '−'));
  const xs = malla(p - 1, q + 1, 400);
  return xs.every(x => dom.tiene(x) === I.tiene(m * x + b)) && [p, q].every(x => dom.tiene(x) === I.tiene(m * x + b));
}

function verdad(p) {
  const d = p._datos, txt = plano(p.enunciado);
  switch (d.tipo) {
    case 'simetria': return o => num(o) === (d.par ? d.b : -d.b);
    case 'tipo-formula': {
      const fn = formula(d.t), xs = [0.3, 0.8, 1.7];
      const es = xs.every(x => fn(-x) === fn(x)) ? 'Par' : xs.every(x => fn(-x) === -fn(x)) ? 'Impar' : 'Ni par ni impar';
      return o => o === es;
    }
    case 'parametros': {
      const ma = txt.match(/\((\d*)a ([+−]) (\d+)\)/), mb = txt.match(/\(b ([+−]) (\d+)\)/);
      const a = (ma[2] === '−' ? 1 : -1) * +ma[3] / (ma[1] ? +ma[1] : 1), b = (mb[1] === '−' ? 1 : -1) * +mb[2];
      return o => num(o) === a + b;
    }
    case 'extremo-recta': { const ys = malla(d.p, d.q).map(x => d.m * x + d.b); return o => Math.abs(num(o) - (d.pideMax ? Math.max(...ys) : Math.min(...ys))) < 1e-9; }
    case 'rango-recta': return o => esRango(o, d.m, d.b, d.p, d.q, d.ia, d.ib);
    case 'minimo-parabola': { const fn = x => x * x + d.B * x + d.C; return o => Math.abs(num(o) - Math.min(...malla(d.a, d.bb).map(fn))) < 1e-6; }
    case 'otra-entrada': { const fn = d.abs ? x => Math.abs(x) + d.k : x => x * x + d.k; return o => Number.isFinite(num(o)) && num(o) !== d.a && fn(num(o)) === fn(d.a); }
    case 'tipo-funcion': {
      const lo = d.domR ? -5 : 0, ys = malla(lo, 5, 500).map(x => x * x + d.k);
      const iny = ys.every((y, i) => ys.every((z, j) => i === j || Math.abs(y - z) > 1e-12)), sob = !d.codR;
      return o => o === (iny && sob ? 'Biyectiva' : iny ? 'Solo inyectiva' : sob ? 'Solo sobreyectiva' : 'Ni inyectiva ni sobreyectiva');
    }
    case 'menor-a': { const xs = malla(-20, 20, 4000), ys = xs.map(x => x * x + d.B * x + d.c); const xv = xs[ys.indexOf(Math.min(...ys))]; return o => Math.abs(num(o) - xv) < 1e-6; }
    case 'inversa-valor': return o => d.m * num(o) + d.b === d.q;
    case 'inversa-recta': case 'inversa-cociente': {
      const fn = d.tipo === 'inversa-recta' ? x => d.m * x + d.b : x => (d.a * x + d.b) / (x - d.c), base = d.tipo === 'inversa-recta' ? 0 : d.c;
      return o => { let g; try { g = formula(o); } catch (e) { return false; } return [base + 1.5, base + 2.5, base - 3.5, base + 7.25].every(x => Math.abs(g(fn(x)) - x) < 1e-7); };
    }
    case 'vaciado': return o => d.V0 - d.r * num(o) === 0;
    case 'tarifa': return o => Math.abs(d.b + d.p * num(o) - d.S) < 1e-9;
    case 'corral': return o => Math.abs(num(o) - Math.max(...malla(0, d.P / 2).map(x => x * (d.P / 2 - x)))) < 1e-6;
    default: throw new Error(d.tipo + txt);
  }
}

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.valor : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => e === valorG });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = verdad(p);
    const buenas = p.alternativas.filter(a => ok(a.texto));
    assert.equal(buenas.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(buenas[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 2000);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las cinco ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con un tipo de examen', () => {
  const teoria = require('../../contenido/teoria/algebra/tipos-de-funciones-e-inversa.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien; las de números muestran lo que da su error', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
      if (/^−?\d+(,\d+)?$/.test(sinUnidad(a.texto)) && !['simetria', 'otra-entrada', 'menor-a', 'minimo-parabola', 'corral', 'extremo-recta'].includes(p._datos.tipo)) assert.ok(e.includes(sinUnidad(a.texto)), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
    }
  }
});

test('el valor de cada distractor numérico, recalculado desde su error', () => {
  const R = {
    'simetria|TFI-PAR-IMPAR': d => (d.par ? -d.b : d.b), 'simetria|TFI-PAR-ENTRADA': d => [-d.a, d.a],
    'parametros|TFI-PIDE-OTRA': d => (d.q / d.pa) * d.B, 'parametros|TFI-SIN-DIVIDIR': d => d.q + d.B,
    'menor-a|TFI-SIGNO': d => d.B / 2, 'menor-a|TFI-SIN-DIVIDIR': d => -d.B, 'menor-a|TFI-MIN-C': d => d.c, 'menor-a|TFI-VERT-ALTURA': d => d.c - d.B * d.B / 4,
    'inversa-valor|TFI-INV-DIRECTA': d => d.m * d.q + d.b, 'inversa-valor|TFI-INV-MULTIPLICA': d => (d.q - d.b) * d.m, 'inversa-valor|TFI-SIGNO': d => (d.q + d.b) / d.m,
    'vaciado|TFI-INV-MULTIPLICA': d => d.V0 * d.r, 'vaciado|TFI-MOD-RANGO': d => d.V0, 'vaciado|TFI-INV-DIRECTA': d => d.V0 - d.r,
    'tarifa|TFI-MOD-OLVIDA-FIJO': d => d.S / d.p, 'tarifa|TFI-SIGNO': d => (d.S + d.b) / d.p, 'tarifa|TFI-SIN-DIVIDIR': d => d.S - d.b, 'tarifa|TFI-INV-DIRECTA': d => d.b + d.p * d.S,
    'corral|TFI-MOD-SEMIPERIMETRO': d => (d.P / 2) ** 2, 'corral|TFI-PIDE-OTRA': d => d.P / 4, 'corral|TFI-MOD-PERIMETRO': d => d.P, 'corral|TFI-SIN-DIVIDIR': d => d.P * d.P / 8,
  };
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const fn = R[`${p._datos.tipo}|${a.error.id}`];
      if (fn) { const e = [].concat(fn(p._datos)); assert.ok(e.some(x => Math.abs(x - num(a.texto)) < 1e-9), `${p._datos.tipo} ${s} ${a.error.id}: ${a.texto} (esperado ${e})`); n++; }
    }
  }
  assert.ok(n > 600, `recalculados: ${n}`);
});

test('colores: la entrada naranja, la salida turquesa, lo pedido violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', X: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('texto: signo menos tipográfico, sin «+ −», «− −», «1x», null, NaN, «_» ni «^»', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\+ −|− −|\d-\d|(^|[^\d,])1x|null|NaN|undefined|\(\)|_|\^|\+ 0\b|− 0\b/.test(todo), `semilla ${s}: ${todo}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), `semilla ${s}: consejo: ${l}`);
    }
    const c = p.alternativas.find(a => a.correcta).texto;
    if (c.length > 3) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano([gen.generar(s).enunciado, gen.generar(s).pregunta]);
    assert.ok(!/dominio \[−1; 3\]|x² − 6x \+ 10|\[0; \+∞⟩ → \[0; \+∞⟩|= 2x \+ 6\.|1100 L/.test(t), `semilla ${s}: ${t}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: ocho problemas de las cinco ideas, con las de examen al final', () => {
  assert.equal(papel.problemas.length, 8);
  const ideas = new Set(papel.problemas.map((_, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 5);
});

// Auditoría (23 dic 2026): los Datos dan la fórmula general (no «el otro mide P/2 − x») y los textos no traen «+ 0» ni
// «poner 1 junto a x». Fallan con el generador anterior.
test('auditoría: Datos sin atajo y textos sin «+ 0» ni «poner 1 junto a x»', () => {
  const liso = x => (Array.isArray(x) ? x.map(liso).join(' ') : x && typeof x === 'object' ? Object.values(x).map(liso).join(' ') : String(x));
  for (const idea of ['inyectiva', 'inversa', 'modelacion']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), t = liso(Object.assign({}, p, { _datos: null }));
    for (const d of p.datos || []) assert.ok(!/P\/2 − x/.test(liso(d)), `${idea} s${s}: ${liso(d)}`);
    assert.ok(!/[+−] 0(?![,\d])|poner 1 junto/.test(t), `${idea} s${s}: ${(t.match(/.{0,30}([+−] 0(?![,\d])|poner 1 junto).{0,10}/) || [''])[0]}`);
  }
});
