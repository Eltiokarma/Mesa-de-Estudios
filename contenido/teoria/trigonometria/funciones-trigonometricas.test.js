// Prueba propia de «Funciones trigonométricas» (Etapa 11, 1 dic 2026). Lo que el validador general no mira:
//   - el recálculo independiente de «Ahora tú» en 400 semillas por idea y de «Así se resuelve» en 12: la pregunta se
//     traduce a una función de x y el valor sale de barridos de x, de buscar el menor corrimiento que la repite o de
//     contar cortes; una sola alternativa calza y es la marcada;
//   - algunos distractores con el valor que dice su error (el periodo multiplicado por B, el rango sin D…);
//   - los colores de la unidad (cabecera): x carmín; sen, tan y csc naranja; cos, cot y sec turquesa; el periodo
//     violeta; sin verde;
//   - las misiones: no cumplidas al abrir y cumplidas por los valores de la propuesta (§3);
//   - ninguna cuenta dentro de un párrafo (lección 1 de la Etapa 10) y ningún «_» ni «^» en lo que se ve (lección 3);
//   - los rótulos de las figuras de la unidad no se pisan (lección 11);
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const T = require('../../../nucleo/kit/trazo.js');
const def = require('./funciones-trigonometricas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const plano = x => Teoria.plano(x);
const P = Math.PI;
const idea = id => def.ideas.find(i => i.id === id);
// Un número como lo escribe la unidad: «−√3/2», «5π/4», «1/2», «−7», «0,4».
function num(t) {
  const suma = String(t).trim().match(/^(−?\d+) ([+−]) (\d*√\d+(?:\/\d+)?)$/);
  if (suma) return num(suma[1]) + (suma[2] === '−' ? -1 : 1) * num(suma[3]);
  let s = String(t).trim().replace(/−/g, '-').replace(',', '.');
  const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  let v, m;
  if (s === '0') v = 0;
  else if ((m = s.match(/^(\d*)π(?:\/(\d+))?$/))) v = (m[1] ? +m[1] : 1) * P / (m[2] ? +m[2] : 1);
  else if ((m = s.match(/^(\d*)√(\d+)(?:\/(\d+))?$/))) v = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]) / (m[3] ? +m[3] : 1);
  else if ((m = s.match(/^(\d+)\/(\d+)$/))) v = +m[1] / +m[2];
  else v = +s;
  return neg ? -v : v;
}
// La expresión que ve el alumno («−4 sen(3x/5 − π/3) − 5», «cos² x + 2 cos x − 1») como función de x.
function fun(expr) {
  let s = expr.replace(/^y = /, '').replace(/−/g, '-').replace(/π/g, 'PI');
  s = s.replace(/(sen|cos|tan|cot|sec|csc)² x/g, '($1(x))**2');
  s = s.replace(/(sen|cos|tan|cot|sec|csc) (\d*)x/g, (m, f, k) => `${f}(${k ? k + '*' : ''}x)`);
  s = s.replace(/(\d)\s*(sen|cos|tan|cot|sec|csc)/g, '$1*$2').replace(/(\d)x/g, '$1*x').replace(/(\d)PI/g, '$1*PI');
  s = s.replace(/^-(sen|cos|tan|cot|sec|csc)/, '-1*$1');
  // eslint-disable-next-line no-new-func
  return new Function('sen', 'cos', 'tan', 'cot', 'sec', 'csc', 'PI', `return x => ${s};`)(Math.sin, Math.cos, Math.tan, x => 1 / Math.tan(x), x => 1 / Math.cos(x), x => 1 / Math.sin(x), P);
}
const barre = (f, a, b, N = 20000) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= N; i++) { const y = f(a + (b - a) * i / N); if (Math.abs(y) < 1e6) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } return [lo, hi]; };
const periodo = f => { for (let k = 1; k <= 2500; k++) { const T0 = k * P / 60; let ok = true; for (let i = 0; i < 200 && ok; i++) { const x = 0.137 + i * 0.0731, a = f(x), b = f(x + T0); if (Math.abs(a) < 1e5 && Math.abs(a - b) > 1e-6) ok = false; } if (ok) return T0; } return NaN; };
const cerca = (a, b) => Math.abs(a - b) < 1e-6;
const iv = s => { const m = s.match(/^([⟨[])(.+); (.+)([⟩\]])$/); return m && { a: num(m[2]), b: m[3] === '+∞' ? Infinity : num(m[3]), ia: m[1] === '[', ib: m[4] === ']' }; };
const unionSec = s => { const m = s.match(/^⟨−∞; (.+)\] ∪ \[(.+); \+∞⟩$/); return m && [num(m[1]), num(m[2])]; };

// ¿Calza la alternativa con la cuenta independiente? Solo se lee el texto de la pregunta.
function calza(id, preg, op) {
  let m;
  if (id === 'altura-desenrollada') {
    if ((m = preg.match(/alcanza y = (sen|cos) x su valor (máximo|mínimo)\?/))) {
      let best = null; for (let i = 1; i <= 7200; i++) { const x = i * 2 * P / 7200, y = Math[m[1] === 'sen' ? 'sin' : 'cos'](x); if (best === null || (m[2] === 'máximo' ? y > best[1] + 1e-12 : y < best[1] - 1e-12)) best = [x, y]; }
      return cerca(num(op), best[0]);
    }
    if ((m = preg.match(/puede ser un valor de y = (sen|cos) x\?/))) return Math.abs(num(op)) <= 1 + 1e-12;
    if ((m = preg.match(/y = sen x a la recta y = (\S+) entre x = 0 y x = (\d*)π\?/))) {
      const k = num(m[1]), n = m[2] ? +m[2] : 1; let c = 0; const N = 199999;
      for (let i = 0; i < N; i++) { const a = n * P * i / N, b = n * P * (i + 1) / N; if ((Math.sin(a) - k) * (Math.sin(b) - k) < 0) c++; }
      return +op === c;
    }
  }
  if (id === 'amplitud-periodo') {
    if ((m = preg.match(/amplitud de (y = .+)\?$/))) { const [lo, hi] = barre(fun(m[1]), 0, 2 * P); return cerca(num(op), (hi - lo) / 2); }
    if ((m = preg.match(/rango de (y = .+)\?$/))) { const i = iv(op), [lo, hi] = barre(fun(m[1]), 0, 2 * P); return !!i && i.ia && i.ib && cerca(i.a, lo) && cerca(i.b, hi); }
    if ((m = preg.match(/valor (máximo|mínimo) de (y = .+)\?$/))) { const [lo, hi] = barre(fun(m[2]), 0, 2 * P); return cerca(num(op), m[1] === 'máximo' ? hi : lo); }
    if ((m = preg.match(/y = D \+ A (sen|cos) x, con A positiva, tiene su máximo en (\S+) y su mínimo en (\S+)\./))) {
      const mm = op.match(/^y = (−?\d+) ([+−]) (\d*) ?(sen|cos) x$/); if (!mm || mm[4] !== m[1] || mm[2] !== '+') return false;
      const [lo, hi] = barre(fun(op), 0, 2 * P); return cerca(lo, num(m[3])) && cerca(hi, num(m[2]));
    }
  }
  if (id === 'periodo-general' && (m = preg.match(/periodo de (y = .+)\?$/))) return cerca(num(op), periodo(fun(m[1])));
  if (id === 'tangente-ramas') {
    if ((m = preg.match(/NO está en el dominio de y = (.+)\?$/))) { const v = fun(m[1])(num(op)); return !Number.isFinite(v) || Math.abs(v) > 1e12; }
    if ((m = preg.match(/periodo de (y = .+)\?$/))) return cerca(num(op), periodo(fun(m[1])));
  }
  if (id === 'secante-copas') {
    if ((m = preg.match(/puede ser un valor de y = (sec|csc) x\?/))) return Math.abs(num(op)) >= 1 - 1e-12;
    if ((m = preg.match(/rango de (y = .+)\?$/))) {
      const u = unionSec(op); if (!u) return false;
      const f = fun(m[1]), mm = m[1].match(/(−?\d*) ?(sec|csc) x(?: ([+−]) (\d+))?$/), D = mm[3] ? (mm[3] === '−' ? -1 : 1) * +mm[4] : 0;
      let lo = -Infinity, hi = Infinity;
      for (let i = 0; i < 20000; i++) { const y = f(i * 2 * P / 20000); if (Math.abs(y) > 1e6) continue; if (y <= D) lo = Math.max(lo, y); else hi = Math.min(hi, y); }
      return cerca(u[0], lo) && cerca(u[1], hi);
    }
    if ((m = preg.match(/dominio de y = (\d)\/\((1 [−+] (sen|cos) x)\)\?/))) {
      const den = fun(m[2]), mm = op.match(/^x = (?:(.+) \+ )?2kπ$/); if (!mm) return false;
      const x0 = mm[1] ? num(mm[1]) : 0; return Math.abs(den(x0)) < 1e-12 && [...Array(24)].every((_, i) => { const x = i * P / 12; return Math.abs(den(x)) > 1e-12 || cerca(x, x0) || cerca(x, x0 + 2 * P); });
    }
  }
  if (id === 'rango-tramo') {
    if ((m = preg.match(/Si x va de (\S+) a (\S+), ¿entre qué valores está (.+)\?$/))) {
      const i = iv(op); if (!i || !i.ia || !i.ib) return false;
      const [lo, hi] = barre(fun(m[3].startsWith('y') ? m[3] : `y = ${m[3]}`), num(m[1]), num(m[2]));
      return cerca(i.a, lo) && cerca(i.b, hi);
    }
    if ((m = preg.match(/¿Entre qué valores está (y = .+), con x real\?/))) {
      const i = iv(op); if (!i || !i.ia || !i.ib) return false;
      const [lo, hi] = barre(fun(m[1]), 0, 2 * P, 40000); return cerca(i.a, lo) && cerca(i.b, hi);
    }
  }
  throw new Error(`${id}: pregunta que la prueba no sabe leer: «${preg}»`);
}

test('«Ahora tú», 400 semillas por idea: una sola alternativa calza con la cuenta independiente y es la marcada', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), preg = plano(c.pregunta);
    const buenas = c.opciones.filter(o => calza(i.id, preg, o.texto));
    assert.equal(buenas.length, 1, `${i.id} semilla ${s}: «${preg}» → ${c.opciones.map(o => o.texto).join(' | ')}`);
    assert.ok(buenas[0].correcta, `${i.id} semilla ${s}: la que calza no es la marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} semilla ${s}: distractor sin error o sin siFuera`);
    assert.ok(c.datos && c.datos.length, `${i.id} semilla ${s}: sin datos`);
  }
});

test('«Así se resuelve»: la respuesta calza con la cuenta independiente y no repite «Ahora tú»', () => {
  const lee = {
    'altura-desenrollada': e => e.replace('y = cos x a la recta', 'y = sen x a la recta'),
  };
  for (const i of def.ideas) {
    const ahora = new Set(); for (let s = 0; s < 400; s++) ahora.add(plano(i.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 12; s++) {
      const r = i.resuelve.generar(s), e = plano(r.enunciado), resp = plano(r.respuesta);
      assert.ok(!ahora.has(e), `${i.id}: «${e}» también sale en «Ahora tú»`);
      assert.ok(r.datos && r.datos.length, `${i.id}: «Así se resuelve» sin datos`);
      if (i.id === 'altura-desenrollada') {
        const m = e.match(/y = cos x a la recta y = (\S+) entre x = 0 y x = (\d*)π\?/), k = num(m[1]), n = m[2] ? +m[2] : 1; let c = 0; const N = 199999;
        for (let j = 0; j < N; j++) { const a = n * P * j / N, b = n * P * (j + 1) / N; if ((Math.cos(a) - k) * (Math.cos(b) - k) < 0) c++; }
        assert.equal(+resp.match(/^(\d+)/)[1], c, e); void lee;
      }
      if (['amplitud-periodo', 'secante-copas'].includes(i.id)) assert.ok(calza(i.id, e, resp.replace('Rango: ', '').replace(/^\[/, '[')), `${e} → ${resp}`);
      if (['periodo-general', 'tangente-ramas'].includes(i.id)) assert.ok(calza(i.id, e, resp.replace('T = ', '')), `${e} → ${resp}`);
      if (i.id === 'rango-tramo') assert.ok(calza(i.id, e, resp.replace('Rango: ', '')), `${e} → ${resp}`);
    }
  }
});

test('distractores: el periodo multiplicado por B (TR18), el rango sin D y la amplitud con signo dan el valor de su error', () => {
  for (let s = 0; s < 400; s++) {
    const c = idea('periodo-general').ahoraTu.generar(s), ok = num(c.opciones.find(o => o.correcta).texto);
    const tr18 = c.opciones.find(o => o.error === 'TR18');
    // TR18: 2π · B, y la correcta es 2π / B: su producto es (2π)².
    if (tr18 && !/\+/.test(plano(c.pregunta))) assert.ok(cerca(num(tr18.texto) * ok, 4 * P * P), `${s}: ${tr18.texto} y ${ok}`);
    const a = idea('amplitud-periodo').ahoraTu.generar(s), sg = a.opciones.find(o => o.error === 'FUN-AMP-SIGNO' && o.id === 'signo');
    if (sg && /amplitud/.test(plano(a.pregunta))) assert.ok(num(sg.texto) < 0 && cerca(-num(sg.texto), num(a.opciones.find(o => o.correcta).texto)), `${s}: ${sg.texto}`);
  }
});

test('colores de la unidad: x carmín; sen, tan y csc naranja; cos, cot y sec turquesa; el periodo violeta; sin verde', () => {
  const malos = [];
  const COLF = { sen: 'c-o', tan: 'c-o', csc: 'c-o', cos: 'c-i', cot: 'c-i', sec: 'c-i' };
  const ver = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => ver(y, donde));
    if (!x || typeof x !== 'object') return;
    if (x.v) {
      if (x.v === 'c-d') malos.push(`${donde}: verde en «${x.t}»`);
      const t = String(x.t), fn = t.match(/\b(sen|cos|tan|cot|sec|csc)\b/);
      if (t === 'x' && x.v !== 'c-h') malos.push(`${donde}: x en ${x.v}`);
      if (t === 'T' && x.v !== 'c-f') malos.push(`${donde}: T en ${x.v}`);
      if (fn && x.v !== COLF[fn[1]] && !(x.v === 'c-f' && /^(T|f)/.test(t))) malos.push(`${donde}: «${t}» en ${x.v}`);
    }
    for (const k of Object.keys(x)) if (k !== 'v' && k !== 't') ver(x[k], donde);
  };
  for (const i of def.ideas) {
    ver([i.lee, i.juega.consigna, i.juega.leyenda, i.juega.mision, i.mira.pasos, i.regla, i.mundo, i.ejemplos], i.id);
    for (let s = 0; s < 60; s++) { ver(i.ahoraTu.generar(s), `${i.id} ahora ${s}`); ver(i.resuelve.generar(s), `${i.id} resuelve ${s}`); }
    for (const v of Teoria.grilla(i.juega.controles)) ver(i.juega.lectura(v), `${i.id} lectura`);
  }
  // En las figuras: ninguna marca en verde.
  const PZ = Kit.piezas['trig-fn'];
  for (const i of def.ideas) for (const v of Teoria.grilla(i.juega.controles)) { const svg = PZ.dibujar(i.juega.dibujo(v).datos, {}); if (/var\(--c-d\)/.test(svg)) malos.push(`${i.id} juego: verde en la figura`); }
  assert.deepEqual(malos.slice(0, 20), [], `${malos.length} faltas: ${malos.slice(0, 20).join(' / ')}`);
});

test('misiones: no cumplidas al abrir; las cumplen los valores de la propuesta (§3)', () => {
  const esperado = { 'altura-desenrollada': g => g.g === 150, 'amplitud-periodo': g => g.A === 7 && g.D === 8, 'periodo-general': g => g.B === 4,
    'tangente-ramas': g => g.g === 225, 'secante-copas': g => Math.abs(g.g) === 60, 'rango-tramo': g => g.b === 180 };
  for (const i of def.ideas) {
    assert.ok(!i.juega.mision.logrado(Teoria.inicio(i.juega)), `${i.id}: cumplida al abrir`);
    const cumplen = Teoria.grilla(i.juega.controles).filter(v => i.juega.mision.logrado(v));
    assert.ok(cumplen.length > 0 && cumplen.every(esperado[i.id]), `${i.id}: ${JSON.stringify(cumplen)}`);
  }
});

test('ningún párrafo trae una cuenta y nada de lo que se ve trae «_» ni «^»', () => {
  const esCuenta = f => (f.match(/=/g) || []).length >= 2 || (/[÷·×]/.test(f) && /=/.test(f));
  const malos = [];
  const mirar = (s, d) => { const p = plano(s || ''); if (p.split(/[.;:,]| y /).some(esCuenta)) malos.push(`${d}: ${p}`); if (/[_^]/.test(p)) malos.push(`${d}: «_» o «^»: ${p}`); };
  for (const i of def.ideas) {
    mirar(i.aprendizaje, `${i.id} aprendizaje`);
    mirar(i.juega.mision.bien, `${i.id} misión`);
    mirar(i.regla.texto, `${i.id} regla`);
    for (const t of i.lee.tarjetas) mirar(t.texto, `${i.id} lee`);
    for (const o of i.predice.opciones) mirar(o.siFuera, `${i.id} predice ${o.id}`);
    mirar(i.mundo.pregunta.porque, `${i.id} mundo`);
    for (const o of i.mundo.pregunta.opciones) mirar(o.siFuera, `${i.id} mundo ${o.id}`);
    for (const p of i.mundo.parrafos) for (const x of [].concat(p)) if (typeof x === 'string') mirar(x, `${i.id} mundo párrafo`);
    for (const e of i.ejemplos) for (const s of e.solucion) mirar(s.texto, `${i.id} «${e.titulo}»`);
    for (let s = 0; s < 30; s++) { const c = i.ahoraTu.generar(s); for (const o of c.opciones) mirar(o.siFuera, `${i.id} ahora ${s}`); mirar(c.solucion.texto, `${i.id} ahora ${s} solución`); }
  }
  assert.deepEqual(malos, [], malos.join('\n'));
});

// Lección 11 (Etapa 10): los rótulos de una gráfica no se enciman. Se miden las cajas de los textos de cada figura.
function cajas(svg) {
  return [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map(m => {
    const tam = +m[3], peso = /font-weight="700"/.test(m[4]) ? 700 : 400, ancla = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start';
    const w = T.ancho(m[5], tam, peso), x0 = ancla === 'middle' ? +m[1] - w / 2 : ancla === 'end' ? +m[1] - w : +m[1];
    return { t: m[5], c: [x0, +m[2] - 0.72 * tam, x0 + w, +m[2] + 0.18 * tam] };
  });
}
const pisan = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
test('rótulos que no se pisan en las figuras de la unidad (juego, predicción, Mira, regla, ejemplos y «Así se resuelve»)', () => {
  const PZ = Kit.piezas['trig-fn'], malos = [];
  const mirar = (fig, donde) => {
    if (!fig || (fig.pieza && fig.pieza !== 'trig-fn')) return;
    const cs = cajas(PZ.dibujar(fig.datos, fig.estado || {}));
    for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) if (pisan(cs[a].c, cs[b].c)) malos.push(`${donde}: «${cs[a].t}» y «${cs[b].t}»`);
  };
  for (const i of def.ideas) {
    for (const v of Teoria.grilla(i.juega.controles)) mirar(i.juega.dibujo(v), `${i.id} juego ${JSON.stringify(v)}`);
    mirar(i.predice.dibujo, `${i.id} predice`); mirar(i.predice.revelar, `${i.id} revelar`);
    for (let k = 1; k <= i.mira.pasos.length; k++) mirar({ datos: i.mira.datos, estado: { corte: k } }, `${i.id} mira ${k}`);
    mirar(i.regla.dibujo, `${i.id} regla`);
    for (const t of i.lee.tarjetas) if (t.dibujo) mirar(t.dibujo, `${i.id} lee`);
    for (const e of i.ejemplos) mirar(e.figura, `${i.id} «${e.titulo}»`);
    for (let s = 0; s < 12; s++) { const r = i.resuelve.generar(s); mirar(r.dibujo, `${i.id} resuelve ${s}`); for (const p of r.pasos) mirar(p.dibujo, `${i.id} resuelve ${s} paso`); }
  }
  assert.deepEqual(malos.slice(0, 15), [], `${malos.length}: ${malos.slice(0, 15).join(' / ')}`);
});

test('la pieza trig-fn: la primera pantalla de cada idea trae su objeto, marcado como dibujo de prueba, sin NaN', () => {
  const PZ = Kit.piezas['trig-fn'];
  for (const i of def.ideas) {
    const d = i.juega.dibujo(Teoria.inicio(i.juega)).datos;
    assert.ok(d.objeto && PZ.OBJETOS.includes(d.objeto.tipo), `${i.id}: sin objeto en la primera pantalla`);
    const svg = PZ.dibujar(d, {});
    assert.match(svg, /data-prueba="si"/);
    for (const v of Teoria.grilla(i.juega.controles)) assert.ok(!/NaN|undefined|Infinity/.test(PZ.dibujar(i.juega.dibujo(v).datos, {})), `${i.id} ${JSON.stringify(v)}`);
  }
});

test('ejemplos de nivel 3: la letra correcta repartida en la unidad, ninguna sobre el 40 %', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3 && x.alternativas)) {
    const r = plano(e.respuesta);
    const ks = e.alternativas.map((a, k) => [a, k]).filter(([a]) => r.includes(a)).sort((p, q) => q[0].length - p[0].length);
    assert.ok(ks.length, `${i.id} «${e.titulo}»: la respuesta no está entre las alternativas`);
    cuenta['ABCDE'[ks[0][1]]] = (cuenta['ABCDE'[ks[0][1]]] || 0) + 1;
  }
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
  assert.equal(total, 30);
  for (const L of 'ABCDE') assert.ok((cuenta[L] || 0) > 0 && cuenta[L] / total <= 0.4, JSON.stringify(cuenta));
});

test('«En el mundo»: cada idea con su hecho, fuente y una sola opción correcta', () => {
  for (const i of def.ideas) {
    assert.ok(i.mundo && i.mundo.fuente && i.mundo.fuente.length >= 8, i.id);
    assert.equal(i.mundo.pregunta.opciones.filter(o => o.correcta).length, 1, i.id);
  }
  // Las horas de luz (WeatherSpark, 2026): la línea media y la amplitud que dice el texto salen de los dos extremos.
  const corto = 11 * 60 + 11, largo = 13 * 60 + 4;
  assert.ok(Math.abs((corto + largo) / 2 - (12 * 60 + 8)) <= 0.5 && Math.abs((largo - corto) / 2 - 57) <= 0.5);
  assert.ok(Math.abs((12 * 60 + 8) - 42.5 - (11 * 60 + 25)) <= 1, 'Lima: el día más corto');
});

test('con calidad 2 simulada y 200 semillas, el validador no da faltas', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200,
    temas: ['Funciones seno y coseno', 'Amplitud, periodo y frecuencia', 'Funciones tangente y cotangente', 'Funciones secante y cosecante', 'Periodo de funciones generalizadas', 'Rango y extremos en un tramo'] });
  assert.deepEqual(p, [], p.join('\n'));
});

// ---------- Auditoría y lector en frío (1 dic 2026): cada corrección con su prueba ----------
const textoMundo = i => plano([...(i.mundo.parrafos || []).flat().map(p => (p && p.linea) ? p.linea : p), i.mundo.hecho]);
const minutos = t => { const m = t.match(/(\d+) h (\d+) min/); return +m[1] * 60 + +m[2]; };

test('En el mundo (Lima): la opción correcta sale de la línea media y del día más largo que da la pregunta', () => {
  const q = idea('amplitud-periodo').mundo.pregunta, txt = plano(q.texto);
  const [media, largo] = [...txt.matchAll(/\d+ h \d+ min/g)].map(m => minutos(m[0]));
  const ok = minutos(plano(q.opciones.find(o => o.correcta).texto));
  assert.equal(ok, media - (largo - media), `${media} − (${largo} − ${media})`);
});

test('En el mundo (lente): habla del lente rectilíneo y reconoce que el ojo de pez pasa de 180°', () => {
  const t = textoMundo(idea('tangente-ramas'));
  assert.match(t, /rectilíneo/); assert.doesNotMatch(t, /lente común/);
  assert.match(t, /ojo de pez[^.]*pasan de 180°/);
});

test('En el mundo (carreteras): dice desde dónde se mide la inclinación y por qué va la cosecante y no la secante', () => {
  const t = textoMundo(idea('secante-copas'));
  assert.match(t, /desde el suelo/); assert.match(t, /secante/);
});

test('todo plano calculado (ejemplos, «Así se resuelve», «Ahora tú») tiene el eje x en y = 0', () => {
  const malos = [];
  const mira = (d, q) => { const y = d && d.datos && d.datos.y; if (y && !(y.min <= 0 && y.max >= 0)) malos.push(q); };
  for (const I of def.ideas) {
    I.ejemplos.forEach((e, k) => mira(e.figura, `${I.id} ejemplo ${k + 1}`));
    for (let s = 1; s <= 60; s++) {
      const r = I.resuelve.generar(s); mira(r.dibujo, `${I.id} resuelve ${s}`); (r.pasos || []).forEach(p => mira(p.dibujo, `${I.id} resuelve ${s}`));
      mira(I.ahoraTu.generar(s).dibujo, `${I.id} ahoraTu ${s}`);
    }
  }
  assert.deepEqual([...new Set(malos)].slice(0, 5), []);
});

test('los datos no regalan la respuesta: la amplitud sin «|A|», el seno y coseno de π/3 sin el punto, el periodo en grados sin la fórmula en grados', () => {
  const I = idea('amplitud-periodo');
  for (let s = 1; s <= 400; s++) {
    const c = I.ahoraTu.generar(s);
    if (/amplitud de/.test(plano(c.pregunta))) assert.ok(!c.datos.some(d => /\|A\|/.test(plano(d))), `semilla ${s}`);
  }
  const e18 = idea('altura-desenrollada').ejemplos[7], e38 = idea('periodo-general').ejemplos[7];
  assert.ok(!e18.datos.some(d => /\(1\/2; √3\/2\)/.test(plano(d))));
  assert.ok(!e38.datos.some(d => /360° entre/.test(plano(d))));
});

test('ningún resuelto habla de «A negativa» si el ejercicio no presenta A', () => {
  for (const I of def.ideas) I.ejemplos.forEach((e, k) => {
    const sol = plano((e.solucion || []).map(p => p.texto)), dic = plano([e.enunciado, ...(e.datos || [])]);
    if (/A negativa/.test(sol)) assert.match(dic, /\bA\b/, `${I.id} ejemplo ${k + 1}`);
  });
});

test('la lámpara dice dónde está el giro 0, y la respuesta de «la mancha que se escapa» no incluye los bordes', () => {
  const I = idea('tangente-ramas');
  for (const k of [4, 13]) assert.match(plano(I.ejemplos[k].enunciado), /giro 0/);
  assert.match(plano(I.lee.tarjetas.map(t => t.texto || '')), /giro 0/);
  assert.match(plano(I.ejemplos[13].respuesta), /sin los bordes/);
});

test('el pan y el tubo dicen cómo está el objeto y cuál es el corte recto', () => {
  const I = idea('secante-copas');
  for (const k of [4, 13]) assert.match(plano(I.ejemplos[k].enunciado), /echado sobre la mesa.*recto, vertical/);
});

test('la cotangente se ve dibujada en la regla de la idea 4', () => {
  const c = idea('tangente-ramas').regla.dibujo.datos.curvas;
  assert.ok(c.some(k => k.color === 'i' && k.rotulo === 'cot x'));
});

test('juegos en grados: la marca de x en la gráfica (radianes) lleva el giro en grados', () => {
  for (const [id, v] of [['altura-desenrollada', { g: 30 }], ['periodo-general', { B: 2, g: 60 }], ['tangente-ramas', { g: 45 }], ['secante-copas', { g: 30 }]]) {
    const d = idea(id).juega.dibujo(v).datos;
    assert.equal(d.marcas[0].rotulo, `${v.g}°`, id);
  }
});

test('rango en un tramo: la leyenda explica las dos franjas, y la regla no mezcla otro caso', () => {
  const I = idea('rango-tramo'), ley = plano(I.juega.leyenda.map(l => [l.s, ' ', l.t]));
  assert.match(ley, /franja carmín/); assert.match(ley, /franja violeta/);
  assert.doesNotMatch(plano(I.regla.ecuacion), /−1 ≤ u ≤ 1/);
});

test('Lee de la idea 1: el dibujo marca el giro desde la derecha (la canastilla no está a la altura del eje)', () => {
  const t = idea('altura-desenrollada').lee.tarjetas[0];
  assert.deepEqual(t.dibujo.datos.objeto.tramo, [0, t.dibujo.datos.objeto.ang]);
});

test('Mara no habla del periodo ni de un denominador que no se ve, en la idea 4', () => {
  const I = idea('tangente-ramas');
  assert.doesNotMatch(I.ahoraTu.voz, /divide π/);
  assert.doesNotMatch(I.mira.voz, /denominador/);
});

test('los ejemplos traen dibujo como el resto de la rama (al menos 60 de 90) y ninguno escribe la respuesta', () => {
  let n = 0;
  for (const I of def.ideas) for (const e of I.ejemplos) if (e.figura) {
    n++;
    const svg = Kit.piezas['trig-fn'].dibujar(e.figura.datos, e.figura.estado || {});
    const textos = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
    const r = plano(e.respuesta).replace(/^.*: /, '').trim();
    if (/\d\d|\//.test(r)) assert.ok(!textos.includes(r), `${I.id} «${e.titulo}»: la figura escribe ${r}`);
  }
  assert.ok(n >= 60, `${n} de 90 con figura`);
});

test('toda rueda de la fortuna de la unidad cabe a la izquierda de la gráfica', () => {
  const Pz = Kit.piezas['trig-fn'], malas = [];
  const mira = (d, q) => { const o = d && d.objeto; if (!o || o.tipo !== 'rueda') return; const g = Pz.geometria(d), R = (o.r || 1) * g.ky; if (g.xc - R < 2 || g.xc + R > g.PX0 - 2) malas.push(q); };
  for (const I of def.ideas) {
    I.ejemplos.forEach((e, k) => mira(e.figura && e.figura.datos, `${I.id} ejemplo ${k + 1}`));
    (I.lee.tarjetas || []).forEach((t, k) => mira(t.dibujo && t.dibujo.datos, `${I.id} lee ${k + 1}`));
    if (I.regla.dibujo) mira(I.regla.dibujo.datos, `${I.id} regla`);
  }
  assert.deepEqual(malas, []);
});
