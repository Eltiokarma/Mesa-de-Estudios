// Pruebas del generador rm-sucesos-ideas: casos.json (verificados aparte con Python, simulando), los tipos por idea, los
// Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del
// generador: simula los sucesos uno por uno (toques, tomas hora por hora, múltiplos probando cada número, el ciclo
// unidad por unidad) desde los datos del problema, y comprueba que esos datos son los del texto que ve el alumno.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const casi = (a, b) => Math.abs(a - b) < 1e-9;

function recalcular(p) {
  const d = p._datos, t = `${plano(p.enunciado)} ${plano(p.pregunta)}`, n = (t.match(/\d+/g) || []).map(Number);
  const estan = (...xs) => { for (const x of xs) assert.ok(n.includes(x), `${x} no está en «${t}»`); };
  switch (d.tipo) {
    case 'total': { estan(d.N, d.t); let x = 0; for (let k = 1; k < d.N; k++) x += d.t; return x; }
    case 'otra': { estan(d.N, d.T, d.N2); for (let paso = 0.5; paso < 100; paso += 0.5) { let x = 0; for (let k = 1; k < d.N; k++) x += paso; if (casi(x, d.T)) return paso * (d.N2 - 1); } throw new Error(t); }
    case 'pastillas': { estan(d.k, d.t); const dias = /un día completo/.test(t) ? 1 : +t.match(/(\d+) días completos/)[1]; assert.equal(d.T, 24 * dias); let s = 0; for (let h = 0; h <= d.T; h++) if (h % d.t === 0) s += d.k; return s; }
    case 'duracion': { estan(d.P, d.t); let q = d.P, h = 0; for (;;) { q -= d.k; if (q <= 0) return h; h += d.t; } }
    case 'proxima': { estan(d.a, d.b); let x = 1; while (x % d.a || x % d.b) x++; return x; }
    case 'cuantas': { estan(d.a, d.b, d.T); let k = 0; for (let y = 0; y <= d.T; y++) if (y % d.a === 0 && y % d.b === 0) k++; return k; }
    case 'empieza': case 'residuo': {
      estan(...d.d); const tira = d.d.flatMap((x, k) => Array(x).fill(k)), C = tira.length;
      if (d.tipo === 'residuo') { estan(d.T); let r = 0; while ((d.T - r) % C) r++; return r; }
      let veces = 0;
      for (let T = 0; T < 40 * C; T++) if (tira[T % C] === d.k && tira[(T - 1 + C) % C] !== d.k) { veces++; if (veces === d.n) return T; }
      throw new Error(t);
    }
    default: throw new Error(d.tipo);
  }
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 8);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(Object.assign({}, p._datos), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
  assert.deepEqual(casos.casos.map(c => c.entrada.tipo).sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo aparte coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 200; s++) {
      const p = gen.generar(`t-${s}`, { idea });
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
      assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
      assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
    }
    assert.equal(vistos.size, tipos.length, `${idea}: no salen todos sus tipos`);
  }
});

test('las alternativas incorrectas dan valores distintos de la correcta (a más del 2 %), y explican su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea }), c = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(Math.abs(a.valor - p.respuesta.valor) > 0.02 * p.respuesta.valor && a.texto !== c.texto, `${idea} ${s}`);
      assert.ok(/^(FS-E\d\d|RMP\d+)$/.test(a.error.id), a.error.id);
      assert.ok(a.error.explicacion && !/NaN|undefined/.test(a.texto + a.error.explicacion), `${idea} ${s}: ${a.texto}`);
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; texto sin «_» ni «^»', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
      // La regla de la idea no va en Datos: ni «N − 1» ni el MCM.
      assert.ok(!/N − 1|MCM|uno más|una más|residuo/.test(l), l);
    }
    const todo = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + plano(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|[_^]/.test(todo), `${idea} ${s}`);
    assert.ok(!/(?<!− )\b1 (días|horas|minutos|segundos|vueltas|intervalos|tomas)\b/.test(todo), `${idea} ${s}: concordancia en «${todo}»`);
  }
});

probarGenerador(gen, { semillas: 400, recalcular, igual: casi });
