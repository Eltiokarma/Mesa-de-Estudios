// Prueba propia de «Ondas mecánicas y sonido» (fisica.ondas-mecanicas, etapa 18): las cuentas de los 90 ejemplos rehechas
// con fórmulas escritas aquí (no las del archivo), un color por magnitud, las letras de nivel 3 repartidas, al menos cuatro
// alternativas, «Ahora tú» de otro tipo que «Así se resuelve» con la misma semilla, nada roto en 300 semillas, la misión
// de cada juego alcanzable con sus controles y el laboratorio conservado (la mesa 3D «Cinco ondas» primera).
// El validador común (teoria.test.js) corre además las reglas de calidad 2 cuando la unidad se marque.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../../nucleo/kit/piezas/fis-cuerda.js');
require('../../../nucleo/kit/piezas/ejes.js');
const def = require('./ondas-mecanicas.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : '');
const fm = (n, d = 2) => (Math.round(Math.abs(n) * 10 ** d) / 10 ** d).toString().replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const r = Math.sqrt, lg = Math.log10;

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  const E = {
    1: [(3.5 - 0.5) / 1.5, 4.5 / 3, 'Nada', 'transversal', 'longitudinal', (2.8 - 0.4) / 0.6, 4 * 3, 1500 / 5000, 4.5 / (3 / 2), 2.4 / 0.8,
      'VVF', '1,5 s', 'I y III', 1020 / 340 - 1020 / 5100, 'casi nada'],
    2: [2 * 1.5, 1 / 0.5, 5 / 2, 343 / 440, 'v no cambia', 12 / 4, 2 * 0.6 * 5, 8 / 4 * 1.5, 4 * 30 / 60, 1500 / 500,
      '5 m', '0,51 m', 343 / 220, 340 / (1 / 0.002), 'baja a la mitad'],
    3: [2 * Math.PI / (2 * Math.PI), 6 / 2, 6 / 2, 8 / 4, 0.03 * 100, '0,04 · sen(4π · x − 20π · t)', 2 / 0.4, 4 / 1 * 2.5, 0.02 * 100, 2 / 0.5,
      10 / 1, 0.8 / 0.2, '0,05 · sen(2π · x − 4π · t)', 1 / 2 * 6, 0.05 * 40],
    4: [r(64 / 0.01), 0.04 / 2, r(4 * 10 / 0.1), 10 / 50, 'no cambia', r(100 / (0.005 / 0.5)), 0.005 * 120 ** 2, 30 * r(4), 3 / r(36 / 0.01) + 3 / r(36 / 0.04), 40 / 20 / 20 * r(80 / 0.05) / 2,
      0.01 * (400 / 10) ** 2, 2 * 4, 'llegan juntos', r(25.6 / (0.008 / 2)), 0.02 * (5 / 0.25) ** 2],
    5: [200 / (2 * 0.5), 2 * 1.2 / 3, 4 + 1, 3 * 110, 400 - 300, 2 * 1.5 / 3 * 120, 0.004 * (2 * 0.5 * 100) ** 2, 3 - 1, 'Invertido', 200 * 0.65 / 0.52,
      2 * 2 / 4 * 200, 2 * 0.75 * (300 - 240), 500 / (250 / 2) + 1, 64 / (2 * 0.8 * 50) ** 2 * 0.8 * 1000, 'cada pulso sigue igual'],
    6: [10 * lg(1e-6 / 1e-12), '10⁻³', 10 * lg(10), 0.4 * Math.PI / (4 * Math.PI * 4), 0.08 * (3 / 6) ** 2, Math.round(70 + 10 * lg(2)), 75 + 10 * lg(10), '0,01π', r(1e6), 80 - 10 * lg(100),
      10 ** ((80 - 70) / 10), '10⁻⁸', Math.round(80 - 10 * lg(4)), '0,16π', Math.round(60 + 10 * lg(4))],
  };
  def.ideas.forEach((idea, i) => {
    assert.equal(idea.ejemplos.length, 15, idea.id);
    assert.deepEqual(idea.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], idea.id);
    idea.ejemplos.forEach((ej, j) => {
      const esp = E[i + 1][j], resp = plano(ej.respuesta);
      const sin = t => t.replace(/(\d) (?=\d{3})/g, '$1');
      const ok = typeof esp === 'string' ? resp.includes(esp) : [0, 1, 2, 3].some(d => resp.includes(fm(esp, d)) || resp.includes(sin(fm(esp, d))));
      assert.ok(ok, `${idea.id}, ejemplo ${j + 1}: «${resp}» no trae ${typeof esp === 'string' ? esp : fm(esp)}`);
    });
  });
});

test('nivel 3: al menos cuatro alternativas, la correcta escrita en la lista y las letras A a E una vez por idea', () => {
  for (const idea of def.ideas) {
    const letras = idea.ejemplos.filter(e => e.nivel === 3).map(e => {
      assert.ok(e.alternativas.length >= 4, `${idea.id}: ${e.titulo}`);
      const resp = plano(e.respuesta), m = /^([A-E]),\s*(.*)$/.exec(resp.toLowerCase().replace(/^([a-e]),/, (_, l) => `${l.toUpperCase()},`));
      assert.ok(m, `${idea.id}: «${resp}» no empieza por su letra`);
      const alt = e.alternativas['ABCDE'.indexOf(m[1])].toLowerCase();
      assert.ok(m[2].includes(alt.replace(/ m\/s hacia −x$/, ' m/s')) || alt.includes(m[2].replace(/^y = /, '')) || m[2].includes(alt.split(' ')[0]), `${idea.id}: ${m[1]} es «${alt}», la respuesta dice «${m[2]}»`);
      return m[1];
    });
    assert.deepEqual(letras, ['A', 'B', 'C', 'D', 'E'], idea.id);
  }
});

test('un color por magnitud: v e I naranja, λ y β violeta, f carmín; y, A, L y r turquesa', () => {
  const COLOR = { v: 'o', λ: 'f', f: 'h', y: 'i', A: 'i', L: 'i', r: 'i', I: 'o', β: 'f' };
  const vistos = {};
  const juntar = x => {
    if (Array.isArray(x)) return x.forEach(juntar);
    if (!x || typeof x !== 'object') return;
    if (typeof x.v === 'string' && /^c-/.test(x.v) && typeof x.t === 'string' && COLOR[x.t[0]] !== undefined && x.t.length <= 3) (vistos[x.t[0]] = vistos[x.t[0]] || new Set()).add(x.v);
    for (const k of Object.keys(x)) if (k !== 'datos' && typeof x[k] === 'object') juntar(x[k]);
  };
  for (const idea of def.ideas) juntar([idea.lee, idea.juega && idea.juega.leyenda, idea.regla, idea.mira && idea.mira.pasos, idea.ejemplos]);
  for (const [s, cs] of Object.entries(vistos)) assert.deepEqual([...cs].map(c => c.replace(/^c-/, '')), [COLOR[s]], `${s} con ${[...cs].join(', ')}`);
  assert.ok(Object.keys(vistos).length >= 6, `pocas letras con color: ${Object.keys(vistos).join(' ')}`);
});

test('«Así se resuelve» y «Ahora tú» en 300 semillas: de otro tipo con la misma semilla, nada roto y cuatro opciones', () => {
  for (const idea of def.ideas) for (let s = 0; s < 300; s++) {
    const a = idea.resuelve.generar(s), b = idea.ahoraTu.generar(s);
    const ta = plano([a.enunciado, a.pasos.map(p => [p.texto, p.ecuacion]), a.respuesta]);
    const tb = plano([b.pregunta, b.opciones.map(o => [o.texto, o.siFuera]), b.solucion.texto, b.solucion.ecuacion]);
    for (const t of [ta, tb]) assert.ok(!/undefined|NaN|\[object|_|\^|(?<![\d,])1π|\+ −/.test(t), `${idea.id} semilla ${s}: «${t.slice(0, 200)}»`);
    assert.ok(b.opciones.length === 4 && b.opciones.filter(o => o.correcta).length === 1, `${idea.id} semilla ${s}: ${b.opciones.length} opciones`);
    assert.equal(new Set(b.opciones.map(o => o.texto)).size, 4, `${idea.id} semilla ${s}: opciones repetidas`);
    assert.notEqual(plano(a.enunciado), plano(b.pregunta), `${idea.id} semilla ${s}: el mismo caso`);
  }
});

test('cada misión se cumple con algún valor de sus controles, y no con el de inicio', () => {
  const valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, i) => Math.round((c.min + i * c.paso) * 1e6) / 1e6));
  for (const idea of def.ideas) {
    const cs = idea.juega.controles, ini = Object.fromEntries(cs.map(c => [c.id, c.inicio]));
    assert.ok(!idea.juega.mision.logrado(ini), `${idea.id}: la misión ya está cumplida al empezar`);
    let combos = [ini];
    for (const c of cs) combos = combos.flatMap(v => valores(c).map(x => Object.assign({}, v, { [c.id]: x })));
    assert.ok(combos.some(v => idea.juega.mision.logrado(v)), `${idea.id}: la misión no se puede cumplir`);
    for (const v of combos.slice(0, 400)) assert.ok(!/NaN|undefined/.test(plano(idea.juega.lectura(v))), `${idea.id}: lectura rota con ${JSON.stringify(v)}`);
  }
});

test('el laboratorio se conserva: la mesa 3D «Cinco ondas» primera y sus mesas con ideas que existen', () => {
  assert.equal(def.laboratorio[0].id, 'cinco-ondas');
  assert.deepEqual(def.laboratorio.map(m => m.id), ['cinco-ondas', 'guitarra', 'cuerda-fija', 'parlantes']);
  const ids = new Set(def.ideas.map(i => i.id));
  for (const [mesa, ideas] of Object.entries(def.laboratorioIdeas)) for (const i of ideas) assert.ok(ids.has(i), `${mesa}: ${i}`);
  assert.deepEqual(def.ideas.map(i => i.id), ['la-cresta-avanza', 'lambda-y-frecuencia', 'funcion-de-onda', 'rapidez-cuerda', 'ondas-estacionarias', 'intensidad-decibeles']);
});
