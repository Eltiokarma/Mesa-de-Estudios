// Prueba propia de «Movimiento armónico simple» (fisica.oscilaciones): las cuentas de los 90 ejemplos rehechas con
// fórmulas escritas aquí (no las del archivo), un color por magnitud, F y v nunca en la misma idea con figura, las letras
// de nivel 3 repartidas, «Ahora tú» de otro tipo que «Así se resuelve» con la misma semilla, nada roto en 400 semillas y
// los Datos de Predice sin fórmula. El validador común (teoria.test.js) corre además las reglas de calidad 2.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../../../nucleo/kit/piezas/fis-mas.js');
require('../../../nucleo/kit/piezas/ejes.js');
const def = require('./oscilaciones.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}`
  : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : '');
const fm = (n, d = 2) => (Math.round(Math.abs(n) * 10 ** d) / 10 ** d).toString().replace('.', ',');
const r = Math.sqrt, pi = Math.PI;

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  const E = {
    1: [80 * 0.05, 200 * 0.03, 6 / 2, 0, 'derecha', 50 * 0.04 / 0.25, 120 * 0.05 / 0.3, 60 * 0.1 / 1.5, 0.4 * 10 / 0.05, 2 * 3 / 100 * 100, 6 * 10 / 4, 0.5 * 20 / 0.1, 0.5 * 10 * 4 / 200 * 100, 'F = −b · x', 9 * 2 / 3],
    2: [2 * pi * r(0.4 / 40), 1 / 0.5, 8 / 20, r(200 / 2), 0.8, 2 * pi * r(0.25 / 100), 50 * 0.1 ** 2, 0.3 * 20 ** 2, 0.5 * 2, 60 / 300, 0.4 * 3, r(4 * 10 * 0.5 / 20), '40π', 50 * 0.5 / 2, 9 / 16],
    3: [0.5 * 10 / 100 * 100, 0.2 * 10 / 0.04, 2 * pi * 0.1, 0.9, 30 + 0.6 * 10 / 60 * 100, 2 * pi * r(0.025 / 10), 2 * pi * r(0.3 / 50), 11, 50 * (0.5 * 10 / 50 + 0.04), 0.4 * r(2), 4 * 10 * 0.06 / 0.25, r(4 * 10 * 0.04 / 10), 0.3 * 10 / 0.03, 10 * 0.4 ** 2 / 40 * 100, 2 * 0.5 * 10 / 50 * 100],
    4: [30, 2, 5 * 0.2, 100 * 0.05, 4, 0.2 * 0.87, 4 * pi * 0.1, 0.3, '0,04 · sen(10 · t + π/2)', 2 * pi * 5 * 0.02, 'x = 0,05 · sen(10t + 3π/2)', 25 * 10 * 0.03, '4π', '0,25π', 1.2 / 12],
    5: [2 * pi * 0.2, 1.6, 45 / 30, 80, 1.2, 1, 0.8 * 2, 2 * pi * 0.5, r(10), 4 * 10 * 0.9 / 1.9 ** 2, 2 * 2, 4 * 0.5 - 0.5, 3 * 2 / 4, 2 * 1.1, 100 * 0.4 / 10],
    6: [0.5 * 200 * 0.01, 3, r(2 * 4 / 0.5), 'misma', 3, 0.5 * 400 * 0.05 ** 2, r(50 / 2) * 0.4, 0.8 * 4, 10 * r(0.05 ** 2 - 0.03 ** 2), 0.5 * 200 * 0.1 ** 2, r(3) / 2 * 20, 12 / r(2), 'el 3, el 1 y el 2', 0.5 * 200 * (0.01 - 0.0064), 10 * r(0.13 ** 2 - 0.05 ** 2)],
  };
  def.ideas.forEach((idea, i) => {
    assert.equal(idea.ejemplos.length, 15);
    idea.ejemplos.forEach((ej, j) => {
      const esp = E[i + 1][j], resp = plano(ej.respuesta);
      const ok = typeof esp === 'string' ? resp.includes(esp) : [0, 1, 2, 3].some(d => resp.includes(fm(esp, d)));
      assert.ok(ok, `idea ${i + 1} ejemplo ${j + 1}: espero ${typeof esp === 'string' ? esp : fm(esp, 3)}, dice «${resp}»`);
    });
  });
});

test('letras de nivel 3: seis veces cada una, A a E, y la correcta es la que dice su valor', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.alternativas)) {
    const resp = plano(e.respuesta), L = resp[0];
    cuenta[L] = (cuenta[L] || 0) + 1;
    const alt = e.alternativas['ABCDE'.indexOf(L)].replace(/^unos |^x = /, '').toLowerCase();
    assert.ok(resp.toLowerCase().includes(alt), `${e.titulo}: ${L} no es «${alt}»`);
  }
  assert.deepEqual(cuenta, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('un color por magnitud: x y A turquesa, v y F naranja, a carmín, T violeta, δ y L verde; F y v nunca en la misma idea', () => {
  const COLOR = { x: 'c-i', A: 'c-i', v: 'c-o', F: 'c-o', a: 'c-h', T: 'c-f', 'δ': 'c-d', L: 'c-d' };
  const visto = {};
  const ir = (x, idea) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(y => ir(y, idea));
    if (typeof x.v === 'string' && x.v.startsWith('c-') && /^[xAvFaTδL]$/.test(x.t)) { assert.equal(x.v, COLOR[x.t], `${idea}: ${x.t} en ${x.v}`); (visto[idea] = visto[idea] || new Set()).add(x.t); }
    for (const v of Object.values(x)) if (typeof v === 'object') ir(v, idea); };
  for (const i of def.ideas) { ir([i.lee, i.juega && i.juega.leyenda, i.predice, i.mira, i.regla, i.mundo, i.ejemplos], i.id); for (let s = 0; s < 12; s++) { ir(i.resuelve.generar(s), i.id); ir(i.ahoraTu.generar(s), i.id); } }
  assert.ok(!(visto['aceleracion-al-centro'].has('v')), 'idea 1: F naranja y v no se mezclan');
  // Figuras de la idea 1 sin flechas de v
  const figs = [...def.ideas[0].ejemplos.map(e => e.figura), def.ideas[0].predice.dibujo, def.ideas[0].predice.revelar, def.ideas[0].regla.dibujo, ...def.ideas[0].mira.datos.pasos.map(d => ({ datos: d }))];
  for (const fg of figs) for (const c of (fg.datos.carros || [])) assert.ok(!Number.isFinite(c.v), 'idea 1: un carrito con flecha de v');
});

test('«Ahora tú» no repite el tipo de «Así se resuelve» con la misma semilla, y nada sale roto en 400 semillas', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = JSON.stringify(i.ahoraTu.generar(s)), b = JSON.stringify(i.resuelve.generar(s));
    assert.ok(!/NaN|undefined|Infinity|\[object|null/.test(a + b), `${i.id} ${s}`);
    if (s < 60) assert.notEqual(plano(i.ahoraTu.generar(s).pregunta).slice(0, 25), plano(i.resuelve.generar(s).enunciado).slice(0, 25), `${i.id} ${s}`);
    for (const o of i.ahoraTu.generar(s).opciones) assert.ok(!/[_^]/.test(o.texto + (o.siFuera || '')), `${i.id} ${s}: crudo`);
  }
});

test('Predice: Datos con valores, sin fórmula, y la respuesta no está antes', () => {
  for (const i of def.ideas) {
    for (const l of i.predice.datos) assert.ok(!/√|2π|½|= −?k|· x/.test(plano(l)), `${i.id}: «${plano(l)}»`);
    const ok = i.predice.opciones.find(o => o.correcta).texto;
    const antes = plano([i.lee, i.juega.consigna, i.juega.mision, i.juega.leyenda]);
    assert.ok(!antes.includes(ok), `${i.id}: «${ok}» antes de predecir`);
  }
});

test('la física de los juegos: la misión se logra con el valor que dice su testigo', () => {
  const [c, p, v, g, pe, e] = def.ideas;
  assert.ok(c.juega.mision.logrado({ x: 0.06 }) && !c.juega.mision.logrado({ x: 0.02 }));
  assert.ok(p.juega.mision.logrado({ m: 2, k: 50 }) && p.juega.mision.logrado({ m: 1, k: 25 }) && !p.juega.mision.logrado({ m: 0.5, k: 50 }));
  assert.ok(v.juega.mision.logrado({ m: 0.4 }) && Math.abs(0.4 * 10 / 50 - 0.08) < 1e-12);
  assert.ok(g.juega.mision.logrado({ t: 1 }) && Math.abs(0.2 * Math.sin(Math.PI / 2 * 1) - 0.2) < 1e-12);
  assert.ok(pe.juega.mision.logrado({ L: 1 }) && Math.abs(2 * Math.PI * Math.sqrt(1 / 10) / (2 * Math.PI * Math.sqrt(0.25 / 10)) - 2) < 1e-12);
  assert.ok(e.juega.mision.logrado({ x: 0.2 }) && Math.abs(0.5 * 100 * 0.04 - 2) < 1e-12);
});

// Auditoría del cierre (1 dic 2026, rutinas/auditoria/fisica.oscilaciones.md). Cada prueba falla con la versión anterior.
const todasLasEcuaciones = () => {
  const out = [];
  const ir = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) return x.forEach(ir);
    for (const [k, v] of Object.entries(x)) { if ((k === 'ecuacion' || k === 'linea') && Array.isArray(v)) out.push(v); if (typeof v === 'object') ir(v); } };
  for (const i of def.ideas) { ir([i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos]); for (let s = 0; s < 60; s++) { ir(i.resuelve.generar(s)); ir(i.ahoraTu.generar(s)); } }
  return out;
};

test('cada ecuación en su línea: dos relaciones se separan con un «   ;   » o «   ·   » suelto, nunca dentro del texto', () => {
  for (const e of todasLasEcuaciones()) for (const p of e) if (typeof p === 'string')
    assert.ok(/^\s{2,}[·;]\s{2,}$/.test(p) || !/;\s{2,}|\s{2,}·\s{2,}/.test(p), `dos ecuaciones pegadas: «${plano(e)}»`);
});

test('nunca «1π» ni «1π²»: se escribe π', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const t = plano([i.resuelve.generar(s).pasos.map(x => [x.texto, x.ecuacion || '']), i.resuelve.generar(s).respuesta]) + JSON.stringify(i.ahoraTu.generar(s));
    assert.ok(!/(^|[^\d,])1π/.test(t), `${i.id} ${s}: «1π»`);
  }
});

test('½ · k · x² solo con el resorte horizontal; el péndulo del Taipei 101 usa ½ · m · ω² · A²', () => {
  const e = def.ideas[5];
  const epe = plano(e.ejemplos.flatMap(x => x.datos || []).find(d => /E_?PE|EPE|½ · k/.test(plano(d))) || '');
  assert.match(epe, /horizontal/, 'el dato de la energía del resorte dice que es horizontal');
  const linea = plano(e.mundo.parrafos.flat().filter(x => x && x.linea).map(x => x.linea));
  assert.ok(!/½ · k/.test(linea) && /½ · m · ω²/.test(linea), `Taipei 101: «${linea}»`);
  for (const ej of e.ejemplos) if (/resorte no está estirado/.test(plano((ej.solucion || []).map(x => x.texto)))) assert.match(plano(ej.enunciado), /horizontal|carrito|mesa/, ej.titulo);
});

test('«En el mundo» de la idea 1 no fecha la norma en 2018 (el aislamiento de hospitales ya estaba en la E.030 de 2016)', () => {
  assert.ok(!/Desde 2018/.test(plano(def.ideas[0].mundo.parrafos)));
});

test('el estiramiento de «Ahora tú» pasa por metros antes de los centímetros (sin «0,1 · 10 / 20 = 5 cm»)', () => {
  for (let s = 0; s < 200; s++) {
    const p = def.ideas[2].ahoraTu.generar(s);
    if (/cuelga quieta/.test(plano(p.pregunta))) assert.match(plano(p.solucion.ecuacion), / m = /, `${s}: ${plano(p.solucion.ecuacion)}`);
  }
});

// Lector en frío, ronda 1 (1 dic 2026, rutinas/frio/fisica.oscilaciones.md).
test('«Ahora tú» trae siempre cuatro alternativas, y nada imprime «1 ·» como factor', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const p = i.ahoraTu.generar(s);
    assert.equal(p.opciones.length, 4, `${i.id} ${s}: ${p.opciones.map(o => o.texto).join(' | ')}`);
    const t = plano([p.solucion.texto, ' ', p.solucion.ecuacion || '', ' ', p.opciones.map(o => o.texto)]);
    assert.ok(!/(^|[^\d,])1 ?·/.test(t), `${i.id} ${s}: «${t}»`);
  }
});

test('los dibujos dicen lo mismo que el texto', () => {
  const [c, , v, g, pe, e] = def.ideas;
  // Bolitas «del mismo tamaño»: mismo radio (la pesada se distingue por el relleno).
  for (const fig of [pe.predice.dibujo, pe.predice.revelar, pe.ejemplos[1].figura]) { const [a, b] = fig.datos.pendulos; assert.equal(a.tam, b.tam); assert.ok(b.relleno > a.relleno); }
  // «Así se resuelve» y «Ahora tú» de la energía: el carrito y la regla en la misma escala (A = amplitud del enunciado).
  for (let s = 0; s < 60; s++) { const d = e.resuelve.generar(s).dibujo.datos, R = d.regla[2].x; assert.ok(Math.abs(d.A - R) < 1e-12 && Math.abs(d.carros[0].x) <= R + 1e-12, `energía ${s}`); }
  // Idea 4: la gráfica x–t aparece en «Mira», antes de la regla que habla de crestas.
  assert.ok(g.mira.datos.pasos.some(p => p.escena === 'grafica'));
  assert.ok(!/el carrito hace el mismo vaivén/i.test(plano(g.mira.pasos.map(p => p.texto))));
  assert.match(plano(g.lee.tarjetas[1].texto), /frecuencia angular ω[\s\S]*fase inicial φ/);
  // Idea 3, Lee: el resorte sin pesa no dibuja pesa; los recuadros punteados de Predice llevan nombre.
  assert.ok(v.lee.tarjetas[0].dibujo.datos.sinPesa);
  assert.equal(v.predice.dibujo.datos.textoNat, 'sin pesa');
  for (const fo of [c.predice.dibujo, g.predice.dibujo, g.predice.revelar, e.predice.dibujo, e.predice.revelar].flatMap(fg => fg.datos.carros[0].fantasmas)) assert.ok(fo && fo.t, 'fantasma sin rótulo');
  // Palabras del pistón en el glosario; el Lee de la energía nombra la unidad entre comillas.
  for (const t of ['biela', 'cigüeñal']) assert.ok(def.glosario.some(x => x.termino === t), t);
  assert.match(plano(e.lee.tarjetas[0].texto), /«Trabajo y energía»/);
});
