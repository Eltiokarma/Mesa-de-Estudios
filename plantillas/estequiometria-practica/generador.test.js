// Pruebas de «Estequiometría» (estequiometria-practica): el banco se rehace con los motores de las escenas (balance por
// álgebra de plantillas/balance-reacciones y masas molares de plantillas/mol-composicion); en 400 semillas por idea, cada
// respuesta se recalcula aparte con fracciones exactas a partir de _datos (no con el generador); casos.json (calculados
// aparte) y la ficha Q05: la pureza entra una sola vez.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const MB = require('../balance-reacciones/motor.js');
const MM = require('../mol-composicion/motor.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const B = gen.BANCO;
const ecMotor = e => `${e.r.map(x => x[1]).join(' + ')} -> ${e.p.map(x => x[1]).join(' + ')}`;
const coefs = e => [...e.r, ...e.p].map(x => x[0]);
const Mm = f => MM.masaMolar(f).valor;
const num = t => Number(String(t).replace(/[^\d,.-]/g, '').replace(',', '.'));
const cerca = (a, b) => Math.abs(a - b) <= 0.006 + 1e-9 * Math.abs(b);

test('el banco está balanceado (motor) y las masas molares son las del motor de Mol', () => {
  const ecs = [...B.RAZON.map(x => x[0]), ...B.GASES, ...B.MASA.map(x => x[0]), ...B.LIM, ...B.LIMM, ...B.PUR.map(x => x[0])];
  for (const e of ecs) assert.deepEqual(coefs(e), MB.balancear(ecMotor(e)).coefs, ecMotor(e));
  for (const e of ecs) for (const [, f] of [...e.r, ...e.p]) assert.equal(gen.masaM(f), Mm(f), f);
  for (const [f] of [...B.EQ, ...B.NEUT.flatMap(x => [[x[0]], [x[2]]])]) assert.equal(gen.masaM(f), Mm(f), f);
});

// Recálculo independiente con los motores y cuentas propias (fracciones no hacen falta: se compara con 0,006).
function esperado(p) {
  const d = p._datos, e = d.ec;
  const c = f => [...e.r, ...e.p].find(x => x[1] === f)[0];
  switch (d.tipo) {
    case 'mol-mol': case 'vol-vol': return d.n * c(d.B) / c(d.A);
    case 'moles-final': return e.p.reduce((a, [k]) => a + k * d.k, 0);
    case 'masa-mol': return d.m / Mm(d.A) * c(d.B) / c(d.A);
    case 'masa-masa': return d.m / Mm(d.A) * c(d.B) / c(d.A) * Mm(d.B);
    case 'reactivo-necesario': return d.mB / Mm(d.B) * c(d.A) / c(d.B) * Mm(d.A);
    case 'cual-limita': { const va = d.a / e.r[0][0], vb = d.b / e.r[1][0]; return va < vb ? e.r[0][1] : e.r[1][1]; }
    case 'moles-producto': return Math.min(d.a / e.r[0][0], d.b / e.r[1][0]) * e.p[0][0];
    case 'moles-sobran': { const va = d.a / e.r[0][0], vb = d.b / e.r[1][0], v = Math.min(va, vb); return va < vb ? d.b - e.r[1][0] * v : d.a - e.r[0][0] * v; }
    case 'masa-producto': case 'masa-sobra': case 'balanza': {
      const na = d.mA / Mm(e.r[0][1]), nb = d.mB / Mm(e.r[1][1]), va = na / e.r[0][0], vb = nb / e.r[1][0], v = Math.min(va, vb);
      if (d.tipo === 'masa-producto') return v * e.p[0][0] * Mm(e.p[0][1]);
      if (d.tipo === 'balanza') return d.mA + d.mB;
      return va < vb ? d.mB - e.r[1][0] * v * Mm(e.r[1][1]) : d.mA - e.r[0][0] * v * Mm(e.r[0][1]);
    }
    case 'masa-pura': return d.mm * d.pur / 100;
    // Q05: la parte pura da la masa teórica; la teórica se multiplica SOLO por el rendimiento.
    case 'masa-real': return d.mm * d.pur / 100 / Mm(d.A) * c(d.P) / c(d.A) * Mm(d.P) * d.ren / 100;
    case 'rendimiento-pct': return d.real / (d.mm * d.pur / 100 / Mm(d.A) * c(d.P) / c(d.A) * Mm(d.P)) * 100;
    case 'muestra': return d.quiere / (d.ren / 100) / Mm(d.P) * c(d.A) / c(d.P) * Mm(d.A) / (d.pur / 100);
    case 'masa-eq': return Mm(d.f) / d.th;
    case 'num-eq': return d.m / (Mm(d.f) / d.th);
    case 'ley-eq': return d.mA / (Mm(d.A) / d.tA) * (Mm(d.B) / d.tB);
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const recalcular = p => { const x = esperado(p); return typeof x === 'string' ? p.respuesta.valor === `El ${x.replace(/(\d+)/g, m => m.split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join(''))}` : cerca(num(p.respuesta.valor), x); };
probarGenerador(gen, { semillas: 400, recalcular: p => recalcular(p), igual: e => e === true });
probarFugas(gen);

test('cada respuesta se recalcula aparte (400 semillas por idea) y hay una sola correcta', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(recalcular(p), `${idea} ${s}: ${p._datos.tipo} ${p.respuesta.valor} (aparte: ${esperado(p)})`);
    // Ninguna alternativa incorrecta da el mismo número que la correcta.
    for (const a of p.alternativas.filter(x => !x.correcta)) if (!/^El |Ninguno/.test(a.texto)) assert.ok(!cerca(num(a.texto), num(p.respuesta.valor)), `${idea} ${s}: ${a.texto}`);
  }
});

test('Q05: la masa real nunca aplica la pureza dos veces, y ese error está entre los distractores con su valor', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: 'pureza-rendimiento' }), d = p._datos;
    if (d.tipo !== 'masa-real') continue;
    const doble = esperado(p) * d.pur / 100;
    assert.ok(!cerca(num(p.respuesta.valor), doble), `${s}`);
    const a = p.alternativas.find(x => x.error && x.error.id === 'QM-DOBLE-PUREZA');
    if (a) assert.ok(cerca(num(a.texto), doble), `${s}: ${a.texto}`);
  }
});

test('casos.json: cada caso da la respuesta calculada aparte', () => {
  assert.ok(casos.casos.length >= 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo, `${c.semilla}`);
    assert.equal(p.respuesta.valor, c.esperado.respuesta, `${c.semilla} ${c.entrada.tipo}`);
  }
});

test('por idea: cada idea da solo sus tipos; los Datos no traen la respuesta ni pasan de 22 palabras; sin verde junto a una masa', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(s, { idea }); vistos.add(p._datos.tipo);
      assert.ok(tipos.includes(p._datos.tipo)); assert.equal(p._datos.idea, idea);
      assert.ok(Array.isArray(p.datos) && p.datos.length && p.datos.every(l => l.split(/\s+/).length <= 22), `${idea} ${s}: datos`);
      assert.ok(!p.datos.some(l => l.includes(p.respuesta.valor)), `${idea} ${s}: los datos traen la respuesta`);
      assert.ok(!(p.variables.d && p.variables.o), `${idea} ${s}: verde junto a naranja`);
      for (const a of p.alternativas.filter(x => !x.correcta)) assert.ok(a.error.explicacion.split(/\s+/).length <= 22, `${idea} ${s}: ${a.error.explicacion}`);
    }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
  }
});

test('papel con las seis ideas y niveles 1, 1, 1, 2, 2, 2, 3, 3', () => {
  const ps = Array.from({ length: 8 }, (_, i) => gen.generar(`papel-${i + 1}`));
  assert.equal(new Set(ps.map(p => p._datos.idea)).size, 6);
  assert.deepEqual(ps.map(p => p._datos.nivel), [1, 1, 1, 2, 2, 2, 3, 3]);
});

// Cierre (1 dic, rutinas/auditoria/quimica.estequiometria.md): el coeficiente se escribe «coef» (la app no pone subíndice
// tras ν: se veía «ν_B»), y la muestra que hace falta sale de la masa que se lee, redondeada a centésimos.
test('cierre: sin ν en los textos; la muestra se rehace con la masa que se lee', () => {
  const Mx = { CaCO3: 100, CaO: 56, Fe2O3: 160, Fe: 56, Zn: 65, ZnCl2: 136, Mg: 24, MgO: 40, CuO: 79.5, Cu: 63.5, MgCO3: 84 };
  let vistos = 0;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea: 'pureza-rendimiento' });
    assert.ok(!/ν/.test(JSON.stringify([p.enunciado, p.pregunta, p.datos, p.solucion])), `${s}`);
    if (p._datos.tipo !== 'muestra') continue;
    vistos++;
    const d = p._datos, e = d.ec, ca = e.r[0][0], cp = e.p.find(x => x[1] === d.P)[0];
    assert.equal(Math.round(d.quiere * 100) / 100, d.quiere, `${s}: la masa pedida se escribe con dos decimales a lo más`);
    const esperado = d.quiere / (d.ren / 100) / Mx[d.P] * ca / cp * Mx[d.A] / (d.pur / 100);
    assert.ok(Math.abs(Number(p.respuesta.valor.replace(' g', '').replace(',', '.')) - esperado) < 0.0051, `${s}: ${p.respuesta.valor} contra ${esperado}`);
  }
  assert.ok(vistos > 50);
  for (let s = 0; s < 200; s++) for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) assert.ok(!/ν/.test(JSON.stringify(gen.generar(s, { idea }).datos)));
});
