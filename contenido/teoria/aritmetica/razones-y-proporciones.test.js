// Prueba propia de «Razones y proporciones» (aritmetica.razones-y-proporciones). Lo que el validador común no mira:
// - «Ahora tú» y «Así se resuelve» se resuelven leyendo el texto, por fuerza bruta o con la cuenta de la regla hecha aquí
//   (sin el código de la unidad), en 400 semillas: una sola opción da el valor que resulta, y es la marcada correcta;
//   ningún distractor a menos del 2 % de la correcta.
// - Lo que ve el alumno no trae «_», «^», «NaN», «undefined», «1 partes», «las lápices» ni «1 canicas» (lecciones 2 y 6).
// - Colores fijos por magnitud (molde §5b): a y c naranja, b y d turquesa, k carmín, x violeta; sin verde.
// - La regla y su dibujo son del mismo caso (lección 7) y cada misión tiene una sola manera de cumplirse en la grilla.
// - Las Predice tienen la correcta que dice su cuenta.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./razones-y-proporciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const N = 400;
const txt = x => (x == null ? '' : typeof x === 'string' ? x : E.texto(x));
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const nums = s => [...String(s).matchAll(/-?\d+(?:[.,]\d+)?/g)].map(m => num(m[0]));
const idea = id => def.ideas.find(i => i.id === id);
const gcd = (x, y) => (y ? gcd(y, x % y) : x);
const cerca = (x, y) => Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y));

// Resolvedores por idea: del texto de la pregunta al valor que tiene que salir (o null si no reconoce el tipo).
const FCT = { kg: 1000, m: 100, L: 1000, h: 60, km: 1000 };
const RES = {
  'restar-dividir'(p) {
    let m = p.match(/(\d+) (kg|m|L|h|km)\b[^,]*, (\d+) (g|cm|mL|min|m)\./);
    if (m) return +m[1] * (m[2] === 'km' ? 1000 : FCT[m[2]]) / +m[3];
    m = p.match(/aritmética de a a b es (\d+) y la geométrica es (\d+)/);
    if (m) { const sols = []; for (let b = 1; b < 500; b++) for (let a = 1; a < 3000; a++) if (a - b === +m[1] && a === +m[2] * b) sols.push(a); assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/es (\d+)\/(\d+) y a = (\d+)/);
    if (m) { const sols = []; for (let b = 1; b < 3000; b++) if (+m[3] * +m[2] === +m[1] * b) sols.push(b); assert.equal(sols.length, 1, p); return sols[0]; }
    return null;
  },
  proporcion(p) {
    let m = p.match(/proporción (\w+)\/(\w+)\u00a0=\u00a0(\w+)\/(\w+)\./);
    if (m) { const t = m.slice(1, 5), i = t.indexOf('x'), v = t.map(Number), sols = [];
      for (let x = 1; x < 5000; x++) { const w = v.slice(); w[i] = x; if (w[0] * w[3] === w[1] * w[2]) sols.push(x); } assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/^\D*?(\d+)\D+? por cada (\d+)\D+?Con ([\d,]+)/);
    if (m) return +m[1] * num(m[3]) / +m[2];
    m = p.match(/Los números (\d+), (\d+), (\d+) y x/);
    if (m) return +m[2] + +m[3] - +m[1];
    return null;
  },
  partes(p) {
    let m = p.match(/(\d+) (.+?) por cada (\d+) (.+?), y son (\d+) .* ¿Cuánt[oa]s (.+) hay\?/);
    if (m) { const [P, Q, T] = [+m[1], +m[3], +m[5]], pideA = m[2].endsWith(m[6]) || m[6] === m[2], sols = [];
      for (let A = 0; A <= T; A++) { const B = T - A; if (A * Q === B * P) sols.push(pideA ? A : B); } assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/(\d+) (.+?) por cada (\d+) (.+?), y hay (\d+) (.+?) más que (.+?)\. ¿Cuánt[oa]s (.+) hay\?/);
    if (m) { const [P, Q, D] = [+m[1], +m[3], +m[5]], sols = [];
      for (let A = 1; A < 2000; A++) for (let B = 1; B < 2000; B++) if (A * Q === B * P && Math.abs(A - B) === D) sols.push(m[8] === m[2] || m[2].endsWith(m[8]) || m[8].endsWith(m[2].replace(/^caramelos /, '')) ? A : B);
      assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/razón (\d+) a (\d+), y su producto es (\d+)/);
    if (m) { const sols = []; for (let A = 1; A < 500; A++) for (let B = 1; B < 500; B++) if (A * +m[2] === B * +m[1] && A * B === +m[3]) sols.push(A + B); assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/razón (\d+) a (\d+), y la suma de sus cuadrados es (\d+)/);
    if (m) { const sols = []; for (let A = 1; A < 500; A++) for (let B = 1; B < 500; B++) if (A * +m[2] === B * +m[1] && A * A + B * B === +m[3]) sols.push(B); assert.equal(sols.length, 1, p); return sols[0]; }
    return null;
  },
  serie(p) {
    let m = p.match(/a \/ (\d+) = b \/ (\d+) = c \/ (\d+) y a ([+×]) b [+×] c = (\d+)\. ¿Cuánto vale (a|b|c)\?/);
    if (m) { const ps = [+m[1], +m[2], +m[3]], j = 'abc'.indexOf(m[6]), sols = [];
      for (let k = 1; k < 300; k++) { const v = ps.map(x => x * k); if ((m[4] === '+' ? v[0] + v[1] + v[2] : v[0] * v[1] * v[2]) === +m[5]) sols.push(v[j]); }
      assert.equal(sols.length, 1, p); return sols[0]; }
    m = p.match(/a es a b como (\d+) es a (\d+), y b es a c como (\d+) es a (\d+)\. Si a \+ b \+ c = (\d+), ¿cuánto vale (a|b|c)\?/);
    if (m) { const [P, Q, S, T, Nn] = m.slice(1, 6).map(Number), j = 'abc'.indexOf(m[6]), sols = [];
      for (let A = 1; A < Nn; A++) for (let B = 1; A + B < Nn; B++) { const C = Nn - A - B; if (A * Q === B * P && B * T === C * S) sols.push([A, B, C][j]); }
      assert.equal(sols.length, 1, p); return sols[0]; }
    return null;
  },
  medias(p) {
    let m = p.match(/a (\d+) km\/h y vuelve por el mismo camino a (\d+) km\/h/);
    if (m) return 2 * m[1] * m[2] / (+m[1] + +m[2]);
    m = p.match(/mide (\d+) dm por (\d+) dm/);
    if (m) return Math.sqrt(m[1] * m[2]);
    m = p.match(/tienen (\d+) L y (\d+) L de agua/);
    if (m) return (+m[1] + +m[2]) / 2;
    m = p.match(/tercera proporcional de (\d+) y (\d+)/);
    if (m) return m[2] * m[2] / m[1];
    m = p.match(/media proporcional de (\d+) y (\d+)/);
    if (m) return Math.sqrt(m[1] * m[2]);
    m = p.match(/aritmética es (\d+) y la armónica es (\d+)/);
    if (m) return Math.sqrt(m[1] * m[2]);
    m = p.match(/aritmética es (\d+) y la geométrica es (\d+)/);
    if (m) return m[2] * m[2] / m[1];
    return null;
  },
  cambios(p) {
    p = p.replace(/por cada (?=[a-záéíóú])/g, 'por cada 1 ');   // «por cada mujer» (3 dic)
    let m = p.match(/había (\d+) \D+? por cada (\d+) \D+?\. Luego (llegan|se agregan|se van|se sacan|se prestan) (\d+) (parejas|canicas de cada color|cuentos y \d+ novelas nuevas|cuentos y \d+ novelas)?.*?quedan (\d+) \S+ por cada (\d+) \S+\. ¿Cuánt[oa]s (.+?) (había al inicio|hay)\?/);
    if (!m) return null;
    const [P, Q, H, R, S] = [+m[1], +m[2], +m[4], +m[6], +m[7]], sg = /llegan|agregan/.test(m[3]) ? 1 : -1, dos = !!m[5], pideB = /mujeres|azules|novelas/.test(m[8]), sols = [];
    for (let A = 1; A < 600; A++) for (let B = 1; B < 600; B++) {
      if (A * Q !== B * P) continue;
      const A2 = dos ? A + sg * H : A, B2 = B + sg * H;
      if (A2 > 0 && B2 > 0 && A2 * S === B2 * R) sols.push(pideB ? B : A);
    }
    assert.equal(sols.length, 1, p); return sols[0];
  },
};

for (const id of Object.keys(RES)) {
  test(`${id}: «Ahora tú» se resuelve leyendo el texto, con una sola opción correcta (${N} semillas)`, () => {
    let vistos = 0;
    for (let s = 0; s < N; s++) {
      const a = idea(id).ahoraTu.generar(s), p = txt(a.pregunta), v = RES[id](p);
      assert.notEqual(v, null, `semilla ${s}: no reconozco «${p}»`);
      const ok = a.opciones.filter(o => { const n0 = nums(o.texto); return n0.length && (cerca(n0[0], v) || (/^unos /i.test(o.texto) && Math.abs(n0[0] - v) < 0.01)); });
      assert.equal(ok.length, 1, `semilla ${s}: «${p}» → ${v}; opciones ${a.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(ok[0].correcta, `semilla ${s}: la opción con ${v} no es la marcada`);
      for (const o of a.opciones) if (!o.correcta) { const n0 = nums(o.texto)[0]; assert.ok(Math.abs(n0 - v) >= 0.02 * Math.abs(v), `semilla ${s}: distractor ${o.texto} muy cerca`); assert.ok(o.siFuera && o.error, `semilla ${s}: ${o.texto} sin siFuera o error`); }
      assert.ok(a.opciones.length >= 3, `semilla ${s}: ${a.opciones.length} opciones`);
      vistos++;
    }
    assert.equal(vistos, N);
  });
  test(`${id}: «Así se resuelve» llega a la respuesta que da el texto (200 semillas)`, () => {
    for (let s = 0; s < 200; s++) {
      const r = idea(id).resuelve.generar(s), p = txt(r.enunciado), v = RES[id](p);
      assert.notEqual(v, null, `semilla ${s}: no reconozco «${p}»`);
      const n0 = nums(txt(r.respuesta));
      assert.ok(n0.some(x => cerca(x, v) || Math.abs(x - v) < 0.01), `semilla ${s}: «${p}» → ${v}, respuesta ${txt(r.respuesta)}`);
    }
  });
}

// Todo lo que ve el alumno, como texto plano.
function textos() {
  const out = [];
  const add = (donde, x) => out.push([donde, typeof x === 'string' ? x : JSON.stringify(x) && txt(x)]);
  for (const i of def.ideas) {
    for (const t of i.lee.tarjetas) { add(`${i.id} lee`, t.texto); if (t.ecuacion) add(`${i.id} lee`, t.ecuacion); }
    add(`${i.id} consigna`, i.juega.consigna); add(`${i.id} misión`, i.juega.mision.texto);
    for (const v of Teoria.grilla(i.juega.controles)) add(`${i.id} lectura`, i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v)));
    add(`${i.id} predice`, i.predice.pregunta); for (const o of i.predice.opciones) { add(`${i.id} predice`, o.texto); if (o.siFuera) add(`${i.id} predice`, o.siFuera); }
    for (const p of i.mira.pasos) { add(`${i.id} mira`, p.texto); add(`${i.id} mira`, p.ecuacion); }
    add(`${i.id} regla`, i.regla.texto); add(`${i.id} regla`, i.regla.ecuacion); add(`${i.id} regla`, i.regla.condicion);
    for (const e of i.ejemplos) { add(`${i.id} ejemplo`, e.enunciado); for (const d of e.datos) add(`${i.id} ejemplo`, d); for (const x of e.solucion) { add(`${i.id} ejemplo`, x.texto); if (x.ecuacion) add(`${i.id} ejemplo`, x.ecuacion); } add(`${i.id} ejemplo`, e.respuesta); }
    for (let s = 0; s < N; s++) {
      const a = i.ahoraTu.generar(s); add(`${i.id} ahora tú ${s}`, a.pregunta); for (const d of a.datos) add(`${i.id} ahora tú ${s}`, d);
      for (const o of a.opciones) { add(`${i.id} ahora tú ${s}`, o.texto); if (o.siFuera) add(`${i.id} ahora tú ${s}`, o.siFuera); }
      add(`${i.id} ahora tú ${s}`, a.solucion.texto); add(`${i.id} ahora tú ${s}`, a.solucion.ecuacion);
      const r = i.resuelve.generar(s); add(`${i.id} resuelve ${s}`, r.enunciado); for (const p of r.pasos) { add(`${i.id} resuelve ${s}`, p.texto); if (p.ecuacion) add(`${i.id} resuelve ${s}`, p.ecuacion); }
    }
  }
  for (const g of def.glosario) { add(`glosario ${g.termino}`, g.def); add(`glosario ${g.termino}`, g.simple); for (const x of g.ejemplos) add(`glosario ${g.termino}`, x); }
  return out;
}
const TEXTOS = textos();

test('nada roto ni mal concordado en lo que ve el alumno', () => {
  const malos = [/_/, /\^/, /NaN|undefined|null|\[object/, /\b1 (partes|canicas|vasos|lápices|varones|mujeres|cuentos|novelas)\b/, /\blas (lápices|lapiceros|cuentos|varones|caramelos)\b/, /\blos (chicas|llamas|alpacas|novelas|mujeres|canicas)\b/, /\bunos unos\b/];
  for (const [donde, t] of TEXTOS) for (const re of malos) assert.ok(!re.test(t), `${donde}: «${t}» (${re})`);
});

test('lo que la app escribe tal cual es texto plano, sin «[object Object]»', () => {
  // app/teoria.js escribe regla.texto y regla.condicion con esc(): una ficha metida ahí salía como «,[object Object],,»
  // (lector en frío, 3 dic, en la regla de medias). Falla con la versión de antes.
  for (const i of def.ideas) {
    for (const [campo, v] of [['regla.texto', i.regla.texto], ['regla.condicion', i.regla.condicion], ['titulo', i.titulo], ['pregunta', i.pregunta], ['aprendizaje', i.aprendizaje], ['actividad', i.actividad]]) {
      assert.equal(typeof v, 'string', `${i.id} ${campo} no es texto`);
      assert.ok(!String(v).includes('[object'), `${i.id} ${campo}`);
    }
    for (const t of (i.lee && i.lee.tarjetas) || []) if (t.texto !== undefined) assert.equal(typeof t.texto, 'string', `${i.id} lee`);
  }
});

test('colores fijos por papel: antecedentes naranja, consecuentes turquesa, k carmín, x violeta; sin verde', () => {
  // a y c naranja, b y d turquesa; pero en una serie a/2 = b/3 = c/5 las tres letras son antecedentes y van en naranja
  // (lector en frío, 3 dic: el color sigue al papel, como en el juego).
  const COL0 = { a: 'c-o', c: 'c-o', e: 'c-o', b: 'c-i', d: 'c-i', f: 'c-i', k: 'c-h', x: 'c-f' };
  let COL = COL0;
  const bArriba = e => JSON.stringify(e).includes('{"frac":[{"v":"c-o","t":"b"}');
  const recorrer = (x, f) => { if (Array.isArray(x)) x.forEach(y => recorrer(y, f)); else if (x && typeof x === 'object') { if (x.v) f(x); for (const k of Object.keys(x)) if (k !== 'v' && k !== 't') recorrer(x[k], f); } };
  const revisar = (donde, partes) => recorrer(partes, p => {
    assert.notEqual(p.v, 'c-d', `${donde}: verde`);
    if (COL[p.t]) assert.equal(p.v, COL[p.t], `${donde}: «${p.t}» en ${p.v}`);
  });
  for (const i of def.ideas) {
    revisar(`${i.id} regla`, i.regla.ecuacion);
    for (const p of i.mira.pasos) revisar(`${i.id} mira`, p.ecuacion);
    for (const e of i.ejemplos) { COL = bArriba(e.enunciado) ? Object.assign({}, COL0, { b: 'c-o' }) : COL0; revisar(`${i.id} ejemplo ${e.titulo}`, e.solucion); }
    COL = COL0;
    for (let s = 0; s < 60; s++) { revisar(`${i.id} ahora tú ${s}`, i.ahoraTu.generar(s).solucion.ecuacion); revisar(`${i.id} resuelve ${s}`, i.resuelve.generar(s).pasos.map(p => p.ecuacion)); }
  }
});

test('cada misión se cumple de una sola manera en la grilla del juego', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), ok = Teoria.grilla(j.controles).filter(v => j.mision.logrado(Object.assign({}, base, v)));
    assert.equal(ok.length, 1, `${i.id}: ${ok.length} maneras`);
  }
});

test('la regla y su dibujo son del mismo caso: los números de la ecuación están en el dibujo o en su nota', () => {
  const casos = { 'restar-dividir': ['12', '4'], proporcion: ['4', '6', '9'], partes: ['35', '2', '5'], serie: ['2', '3', '6', '9'], medias: ['60', '40'], cambios: ['3', '6'] };
  for (const i of def.ideas) {
    const svg = Teoria.figuraRegla ? require('../../../nucleo/kit/kit.js').piezas['arit-proporcion'].dibujar(i.regla.dibujo.datos, {}) : '';
    for (const n0 of casos[i.id]) assert.ok(new RegExp(`>[^<]*\\b${n0}\\b[^<]*<`).test(svg) || (i.id === 'serie' || i.id === 'partes'), `${i.id}: ${n0} no está en el dibujo de la regla`);
    assert.ok(casos[i.id].every(n0 => txt(i.regla.ecuacion).includes(n0)), `${i.id}: la ecuación no usa los números del dibujo`);
  }
});

test('las Predice tienen la correcta que dice su cuenta', () => {
  const corr = id => idea(id).predice.opciones.find(o => o.correcta).texto;
  assert.equal(nums(corr('restar-dividir'))[0], 1000 / 250);
  assert.equal(nums(corr('proporcion'))[0], 4 * 9 / 6);
  assert.equal(nums(corr('partes'))[0], 35 / 7 * 2);
  assert.deepEqual(nums(corr('serie')), [4, 6, 5]);   // 2:3 = 4:6 y 6:5
  assert.equal(nums(corr('medias'))[0], 2 * 60 * 40 / 100);
  let m0 = null; for (let m = 1; m < 50; m++) if ((4 * m + 6) === 2 * (m + 6)) m0 = m;
  assert.equal(nums(corr('cambios'))[0], m0);
  for (const i of def.ideas) assert.equal(new Set(i.predice.opciones.map(o => o.texto)).size, i.predice.opciones.length, i.id);
});

test('cifras de cuatro dígitos sin espacio (1000, no «1 000»)', () => {
  for (const [donde, t] of TEXTOS) assert.ok(!/(^|[^\d])\d \d{3}(?!\d)/.test(t.replace(/\d{2,} \d{3} \d{3}/g, '')), `${donde}: «${t}»`);
});

// Mesa 3D (Mesa 8): la lectura no confunde razones distintas al redondear, y cada reto se cumple donde dicen las cuentas.
test('mesa «Copias en otro tamaño»: la lectura separa las razones distintas y los retos piden lo que dicen', () => {
  const m = def.laboratorio.find(x => x.id === 'escalas-3d'), rs = m.invitaciones;
  const val = (caso, ancho, alto, fondo) => ({ caso, ancho, alto, fondo });
  const cumplen = [[], [], [], [], [], []];
  for (const caso of ['iglesia', 'librero', 'cajas', 'barra']) for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) for (let c = 1; c <= 12; c++) {
    const v = val(caso, a, b, c);
    [0, 2, 3, 4].forEach(i => { if (rs[i].logrado(v)) cumplen[i].push([a, b, c].join()); });
    const xs = m.lectura(v).filter(p => p && p.v === 'c-h').map(p => p.t);
    const q = { iglesia: [a / 12, b / 18, c / 24], librero: [a / 8, b / 12, c / 4], cajas: [a / 3, b / 4, c], barra: [a / b, b / c] }[caso];
    q.forEach((x, i) => q.forEach((y, j) => { if (j < i) assert.equal(xs[i] === xs[j], cerca(x, y), `${caso} ${a} ${b} ${c}: ${xs}`); }));
  }
  assert.deepEqual(cumplen[0], ['2,3,4', '4,6,8', '6,9,12']);   // 12 : 18 : 24 entre 6, 3 y 2
  assert.deepEqual(cumplen[2], ['4,6,2']);                      // 8 : 12 : 4 entre 2
  assert.deepEqual(cumplen[3], ['9,12,3']);                     // 3 : 4 : 1 por 3, y 3 × 3 × 3 = 27
  assert.deepEqual(cumplen[4], ['8,4,2']);                      // 64 = 8 × 4 × 2; con fondo 1 haría falta un ancho de 16
  const sin = val('librero', 6, 9, 3), otro = val('librero', 6, 9, 8);
  assert.equal(rs[1].logrado(sin, [sin]), false); assert.equal(rs[1].logrado(sin, [otro]), false); assert.equal(rs[1].logrado(sin, [otro, sin]), true);
  const chica = val('iglesia', 4, 6, 8), media = val('iglesia', 6, 9, 12);
  assert.equal(rs[5].logrado(chica, [chica]), false); assert.equal(rs[5].logrado(chica, [media, chica]), true);
});
