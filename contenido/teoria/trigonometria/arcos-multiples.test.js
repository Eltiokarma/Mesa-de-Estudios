// Prueba propia de «Ángulo doble, mitad y triple» (Etapa 16, 10 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión que integra);
//   - las cuentas se rehacen leyendo el TEXTO que ve el alumno, con un evaluador propio (plantillas/trig-multiples/juez.js)
//     que no usa el código de la unidad: cada condición («Si cos x = −3/5 y x está en el cuadrante III») se resuelve por
//     barrido de 0,05° y bisección, y la respuesta tiene que salir igual en todos los ángulos que cumplen;
//   - «Ahora tú» en 400 semillas por idea: una sola opción responde la pregunta, y es la marcada;
//   - «Así se resuelve»: la respuesta sale del enunciado;
//   - los ejemplos: la respuesta sale del enunciado (o de la tabla EXPLICITOS, para los que no son una cuenta que el juez
//     lea), y las alternativas incorrectas numéricas de nivel 3 son el valor de su error (tabla DISTRACTORES);
//   - las identidades de las reglas, en 720 ángulos; las misiones; los colores de la rama (sin verde); la letra correcta
//     repartida; nada roto en lo que se ve; los ítems de la prueba del curso fuera de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./arcos-multiples.js');
const Teoria = require('../../../nucleo/teoria.js');
const { valor, cerca, esIdentidad, juez, nucleo } = require('../../../plantillas/trig-multiples/juez.js');

const plano = x => Teoria.plano(x);
const R = g => g * Math.PI / 180, sen = g => Math.sin(R(g)), cos = g => Math.cos(R(g)), G = r => r * 180 / Math.PI;
const barrido = f => { const vs = []; for (let g = 0; g < 360; g += 0.01) vs.push(f(g)); return vs; };

// ---------- Ejemplos que el juez no lee: se comprueban aquí, con Math. Devuelven el índice de la alternativa correcta
// (o null si el ejemplo no tiene alternativas). ----------
const EXPLICITOS = {
  'angulo-doble#14': () => { const x = G(Math.acos(4 / 5)); assert.ok(cerca(0.5 * 10 * 10 * sen(180 - 2 * x), 48)); return 3; },
  'angulo-doble#15': () => { assert.ok(Math.abs(Math.max(...barrido(g => 6 * sen(g) * cos(g))) - 3) < 1e-6); return 4; },
  'tangente-doble#4': e => { assert.ok(Math.abs(cos(2 * 45)) < 1e-12); assert.equal(plano(e.respuesta), 'No existe'); return null; },
  'tangente-doble#13': () => { assert.ok(Math.abs(100 * Math.tan(2 * Math.atan(0.25)) - 53.3) < 0.05); return 4; },
  'tangente-doble#15': () => { assert.ok(cerca(G(Math.atan(Math.SQRT2 - 1)), 22.5)); return 3; },
  'degradacion#12': () => { for (let g = 1; g < 360; g += 7) { assert.ok(cerca(sen(g + 180) ** 2, sen(g) ** 2)); } assert.ok(!cerca(sen(30 + 90) ** 2, sen(30) ** 2)); return 1; },
  'angulo-mitad#4': e => { assert.ok(260 / 2 > 90 && 260 / 2 < 180); assert.equal(plano(e.respuesta), 'Cuadrante II'); return null; },
  'angulo-triple#15': () => { assert.ok(Math.abs(Math.min(...barrido(g => 20 + 8 * cos(g) * cos(60 - g) * cos(60 + g))) - 18) < 1e-6); return 0; },
};
// ---------- Alternativas incorrectas de nivel 3, recalculadas desde su error ----------
const x11 = 360 - G(Math.acos(1 / 3));   // cos x = 1/3 en el cuadrante IV
const DISTRACTORES = {
  'angulo-doble#11': { '4√2': -9 * sen(2 * x11), '−2√2': 9 * sen(x11) * cos(x11), '−12√2': 9 * 2 * sen(x11) },
  'angulo-doble#13': { '15/16': 1 - 1 / 16, '1/2': 1 - 2 * (1 / 4), '−7/8': 2 * (1 / 16) - 1 },
  'angulo-doble#14': { '30 cm²': 50 * 0.6, '60 cm²': 50 * 2 * 0.6, '24 cm²': 50 * 0.6 * 0.8 },
  'tangente-doble#12': { '5/2': 1 / 0.4, '4/5': 2 * 0.4, '2/5': 0.4 },
  'tangente-doble#13': { '50 %': 100 * 2 * 0.25, '47,1 %': 100 * 0.5 / (1 + 0.0625), '6,25 %': 100 * 0.25 ** 2, '26,7 %': 100 * 0.25 / (1 - 0.0625) },
  'tangente-doble#14': { '3/8': 0.75 / 2, '−3': -3, '3': 3 },
  'degradacion#13': { '4/3': 1 + 1 / 3, '1/3': (1 - 1 / 3) / 2, '8/9': 8 * (1 / 3) ** 2 },
  'degradacion#14': { '3': 3, '1/9': 1 / 9, '−9': -9, '6': 2 * 3 },
  'degradacion#15': { '3': 5 * 3 / 5, '−4': -5 * Math.sqrt((1 + 7 / 25) / 2), '−9/5': -5 * (1 - 7 / 25) / 2 },
  'angulo-mitad#11': { '3/5': Math.sqrt((1 - 7 / 25) / 2), '4/5': Math.sqrt((1 + 7 / 25) / 2), '−4/5': -Math.sqrt((1 + 7 / 25) / 2) },
  'angulo-mitad#13': { '4/3': 2 * (2 / 3), '3/2': 1 / (2 / 3), '−12/5': (4 / 3) / (4 / 9 - 1) },
  'angulo-mitad#14': { '3/5': (1 - 1 / 4) / (1 + 1 / 4), '1': 2 * (1 / 2), '4/3': 1 / (1 - 1 / 4) },
  'angulo-mitad#15': { '−3': 2 - 5, '3': -2 + 5, '7': 2 + 5, '−2': -2 },
  'angulo-triple#12': { '3': 3, '1/3': 1 / 3, '−5/3': 4 * (1 / 3) - 3 },
  'angulo-triple#13': { '√3/2': sen(60), '2√3': 4 * sen(60), '1': 2 * 0.5 },
  'angulo-triple#15': { '12 °C': 20 - 8, '22 °C': 20 + 2, '19 °C': 20 - 8 / 8 },
};

test('pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('ejemplos: cada respuesta sale del enunciado; las alternativas de nivel 3, de su error', () => {
  let n = 0, tablas = 0;
  for (const idea of def.ideas) idea.ejemplos.forEach((e, i) => {
    const clave = `${idea.id}#${i + 1}`, enun = plano(e.enunciado), resp = plano(e.respuesta);
    let k = null;
    if (EXPLICITOS[clave]) k = EXPLICITOS[clave](e);
    else {
      const j = juez(enun);
      assert.ok(j, `${clave}: el juez no sabe leer «${enun}»`);
      if (e.alternativas) {
        const buenas = e.alternativas.map((a, q) => (j(a) ? q : -1)).filter(q => q >= 0);
        assert.equal(buenas.length, 1, `${clave}: ${buenas.length} alternativas correctas`);
        k = buenas[0];
      } else assert.ok(j(nucleo(resp)), `${clave}: «${resp}» no responde «${enun}»`);
    }
    if (e.alternativas) {
      assert.ok(k !== null && resp.startsWith('ABCDE'[k] + ':'), `${clave}: la respuesta dice «${resp}» y la correcta es ${'ABCDE'[k]}`);
      assert.ok(resp.includes(e.alternativas[k]), `${clave}: la respuesta no trae el valor de su letra`);
      const tabla = DISTRACTORES[clave], sol = e.solucion.map(s => plano(s.texto)).join(' ');
      if (tabla) { tablas++; for (const [t, v] of Object.entries(tabla)) {
        assert.ok(e.alternativas.includes(t) && e.alternativas.indexOf(t) !== k, `${clave}: «${t}» no es una alternativa incorrecta`);
        assert.ok(Math.abs(valor(t) - v) < 0.06 * Math.max(1, Math.abs(v) / 10), `${clave}: «${t}» no es el valor de su error (${v})`);
        assert.ok(sol.includes(t), `${clave}: la solución no explica «${t}»`);
      } }
    } else assert.equal(e.nivel < 3, true, `${clave}: un nivel 3 sin alternativas`);
    n++;
  });
  assert.equal(n, 75); assert.equal(tablas, Object.keys(DISTRACTORES).length);
});

test('«Ahora tú»: en 400 semillas por idea, una sola opción es correcta y es la marcada', () => {
  for (const idea of def.ideas) {
    const tipos = new Set();
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), preg = plano(c.pregunta), j = juez(preg);
      assert.ok(j, `${idea.id} semilla ${s}: el juez no sabe leer «${preg}»`);
      const buenas = c.opciones.filter(o => j(plano(o.texto)));
      assert.equal(buenas.length, 1, `${idea.id} semilla ${s}: «${preg}» tiene ${buenas.length} correctas: ${c.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(buenas[0].correcta, `${idea.id} semilla ${s}: la marcada no es la correcta en «${preg}»`);
      assert.ok(c.opciones.length >= 4, `${idea.id} semilla ${s}: menos de cuatro opciones`);
      assert.ok(Array.isArray(c.datos) && c.datos.length, `${idea.id} semilla ${s}: sin datos`);
      for (const o of c.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${idea.id} semilla ${s}: «${o.texto}» sin error o sin explicación`);
      tipos.add(preg.replace(/[−\d/√°′,]+/g, '#').slice(0, 30));
    }
    assert.ok(tipos.size >= 3, `${idea.id}: pocos tipos de pregunta`);
  }
});

test('«Así se resuelve»: la respuesta sale del enunciado (12 semillas por idea)', () => {
  for (const idea of def.ideas) for (let s = 0; s < 12; s++) {
    const r = idea.resuelve.generar(s), enun = plano(r.enunciado), j = juez(enun);
    assert.ok(j, `${idea.id} resuelve ${s}: el juez no sabe leer «${enun}»`);
    assert.ok(j(nucleo(plano(r.respuesta))), `${idea.id} resuelve ${s}: «${plano(r.respuesta)}» no responde «${enun}»`);
  }
});

test('las identidades de la unidad valen en 720 ángulos; las igualdades falsas que se refutan, no', () => {
  for (const t of ['sen 2x = 2 sen x cos x', 'cos 2x = cos²x − sen²x', 'cos 2x = 1 − 2 sen²x', 'cos 2x = 2 cos²x − 1',
    'tan 2x = 2 tan x ÷ (1 − tan²x)', 'sen 2x = 2 tan x ÷ (1 + tan²x)', 'cos 2x = (1 − tan²x) ÷ (1 + tan²x)',
    'sen²x = (1 − cos 2x) ÷ 2', 'cos²x = (1 + cos 2x) ÷ 2', 'sen²(x/2) = (1 − cos x) ÷ 2', 'cos²(x/2) = (1 + cos x) ÷ 2', 'tan(x/2) = (1 − cos x) ÷ sen x',
    'sen 3x = 3 sen x − 4 sen³x', 'cos 3x = 4 cos³x − 3 cos x', 'sen 3x = 4 sen x · sen(60° − x) · sen(60° + x)', 'cos 3x = 4 cos x · cos(60° − x) · cos(60° + x)',
    'cot x − tan x = 2 cot 2x', 'tan x + cot x = 2 csc 2x', 'sen⁴x = (3 − 4 cos 2x + cos 4x) ÷ 8', '(sen x + cos x)² = 1 + sen 2x', 'csc x − cot x = tan(x/2)']) assert.ok(esIdentidad(t), t);
  for (const t of ['sen 2x = 2 sen x', 'cos 2x = 2 cos x', 'tan 2x = 2 tan x', 'sen 3x = 3 sen x', 'sen 3x = sen³x', 'sen²x = sen 2x']) assert.ok(!esIdentidad(t), t);
  // Los datos que escriben una identidad también valen.
  const lineas = new Set();
  for (const idea of def.ideas) for (const e of idea.ejemplos) for (const l of e.datos || []) lineas.add(plano(l));
  let n = 0;
  for (const l of lineas) { const m = /^((?:sen|cos|tan)[^=;]*) = ([^=;,]+?)(?:, si .*)?\.$/.exec(l); if (m && /x/.test(l) && !/ y /.test(l)) { assert.ok(esIdentidad(`${m[1]} = ${m[2]}`), l); n++; } }
  assert.ok(n >= 8, `solo ${n} líneas de datos comprobadas`);
});

test('las misiones se logran en el giro que dice la propuesta, y no al abrir', () => {
  const giros = { 'angulo-doble': 45, 'tangente-doble': 30, degradacion: 30, 'angulo-mitad': 120, 'angulo-triple': 30 };
  for (const idea of def.ideas) {
    const ctl = idea.juega.controles[0], m = idea.juega.mision;
    assert.equal(m.logrado({ x: giros[idea.id] }), true, idea.id);
    assert.equal(m.logrado({ x: ctl.inicio }), false, `${idea.id}: lograda al abrir`);
    assert.ok(giros[idea.id] >= ctl.min && giros[idea.id] <= ctl.max && (giros[idea.id] - ctl.min) % ctl.paso === 0, `${idea.id}: el control no llega`);
  }
});

test('el juego no muestra el caso de su Predice (el control no llega a ese giro)', () => {
  const pred = { 'angulo-doble': 60, 'tangente-doble': 60, 'angulo-mitad': 360, 'angulo-triple': 60 };   // mitad: con 360° P volvería a su sitio y M quedaría opuesta, que es la Predice
  for (const idea of def.ideas) if (pred[idea.id]) assert.ok(idea.juega.controles[0].max < pred[idea.id], idea.id);
});

test('colores de la rama: sin verde', () => {
  const todo = JSON.stringify(def, (k, v) => (typeof v === 'function' ? undefined : v));
  assert.ok(!todo.includes('c-d'), 'hay un c-d');
  const ver = datos => assert.ok(!/"color":"d"/.test(JSON.stringify(datos)), 'una figura usa el verde');
  for (const idea of def.ideas) {
    for (let x = idea.juega.controles[0].min; x <= idea.juega.controles[0].max; x += idea.juega.controles[0].paso) ver(idea.juega.dibujo({ x }).datos);
    ver(idea.predice.dibujo.datos); ver(idea.predice.revelar.datos); ver(idea.mira.datos); ver(idea.regla.dibujo.datos);
    assert.ok(!/"y":/.test(JSON.stringify((idea.mira.datos.rectas || []))) , `${idea.id}: una recta de la pieza (sale verde)`);
    assert.ok(!idea.predice.revelar.datos.rectas && !idea.predice.dibujo.datos.rectas, `${idea.id}: una recta de la pieza (sale verde)`);
    if (idea.mundo.figura) assert.ok(!/--c-d/.test(idea.mundo.figura.svg || ''), `${idea.id}: verde en «En el mundo»`);
  }
});

test('la letra correcta de nivel 3 está repartida: cada letra, 5 veces', () => {
  const n = {};
  for (const idea of def.ideas) for (const e of idea.ejemplos) if (e.alternativas) { const L = plano(e.respuesta)[0]; n[L] = (n[L] || 0) + 1; }
  assert.deepEqual(n, { A: 5, B: 5, C: 5, D: 5, E: 5 });
});

test('nada roto en lo que se ve', () => {
  const malo = /undefined|NaN|\[object|Infinity|\*\*|[_^]/;
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) for (const t of [e.titulo, e.enunciado, e.respuesta, ...(e.datos || []), ...(e.alternativas || []), ...e.solucion.flatMap(s => [s.texto, s.ecuacion || ''])]) assert.ok(!malo.test(plano(t)), `${idea.id}: «${plano(t)}»`);
    for (let s = 0; s < 200; s++) {
      const c = idea.ahoraTu.generar(s);
      for (const t of [c.pregunta, ...c.datos, c.solucion.texto, c.solucion.ecuacion, ...c.opciones.flatMap(o => [o.texto, o.siFuera || ''])]) assert.ok(!malo.test(plano(t)), `${idea.id} semilla ${s}: «${plano(t)}»`);
      assert.ok(!/\b1 veces\b/.test(plano(c.opciones.map(o => o.siFuera || '').join(' '))), `${idea.id} semilla ${s}: «1 veces»`);
    }
    for (let x = idea.juega.controles[0].min; x <= idea.juega.controles[0].max; x += idea.juega.controles[0].paso) assert.ok(!malo.test(plano(idea.juega.lectura({ x }))), `${idea.id} lectura ${x}`);
  }
});

test('«En el mundo»: fuente, una correcta, y ningún distractor numérico a menos del 2 % de la correcta', () => {
  for (const idea of def.ideas) {
    const m = idea.mundo, ok = m.pregunta.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, idea.id); assert.ok(m.fuente.length >= 8, idea.id);
    const num = t => { try { const v = valor(String(t).replace('°', '')); return Number.isFinite(v) ? v : null; } catch (e) { return null; } };
    const vc = num(ok[0].texto);
    for (const o of m.pregunta.opciones) if (!o.correcta && vc !== null && num(o.texto) !== null) assert.ok(Math.abs(num(o.texto) - vc) > 0.02 * Math.abs(vc), `${idea.id}: «${o.texto}»`);
  }
  // Las cuentas de los hechos, rehechas aquí.
  const t2 = t => 2 * t / (1 - t * t);
  assert.ok(cerca(t2(1 / 5), 5 / 12)); assert.ok(cerca(t2(t2(1 / 5)), 120 / 119));
  assert.ok(cerca(sen(40), sen(140))); assert.ok(cerca(sen(30), sen(150)));
  assert.ok(cerca((1 - 0.98) / 2, 0.01)); assert.ok(cerca(4 * cos(20) ** 3 - 3 * cos(20), 0.5));
  assert.ok(cerca(4 * cos(50) ** 3 - 3 * cos(50), -Math.sqrt(3) / 2));
});

test('prueba del curso: am-01 y am-02 no aparecen en la unidad', () => {
  const pr = require('../../../catalogo/pruebas/trigonometria.json');
  const enun = new Set(pr.reserva.filter(r => /^am-0/.test(r.par)).flatMap(r => [r.A.enunciado, r.B.enunciado]));
  assert.equal(enun.size, 4);
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) assert.ok(!enun.has(plano(e.enunciado)), plano(e.enunciado));
    for (let s = 0; s < 400; s++) assert.ok(!enun.has(plano(idea.ahoraTu.generar(s).pregunta)), `${idea.id} ${s}`);
    for (let s = 0; s < 12; s++) assert.ok(!enun.has(plano(idea.resuelve.generar(s).enunciado)), `${idea.id} resuelve ${s}`);
  }
});

test('avance: las marcas de la Etapa 16 están en nucleo/avance.js', () => {
  const A = require('../../../nucleo/avance.js'), est = {};
  A.migrar(est);
  assert.equal(est.prediccionAM, 1); assert.equal(est.estudiadaAM, 1);
});

// ---------- Auditoría (10 dic): cada prueba falla con la versión anterior ----------
test('auditoría: los Datos no traen las soluciones de una ecuación ni el paso del seno de 18°', () => {
  for (const idea of def.ideas) for (const e of idea.ejemplos) for (const d of e.datos || []) {
    assert.ok(!/Las soluciones de/.test(plano(d)), `${idea.id} «${plano(e.titulo)}»: ${plano(d)}`);
    assert.ok(!/sen 2x = cos 3x/.test(plano(d)), `${idea.id} «${plano(e.titulo)}»: ${plano(d)}`);
  }
});

test('auditoría: «a» es un número (tabla de letras), nunca un ángulo', () => {
  const G = require('../../../plantillas/trig-multiples/generador.js');
  const textos = def.ideas.flatMap(i => i.ejemplos.flatMap(e => e.datos || []).concat(Array.from({ length: 60 }, (_, s) => i.ahoraTu.generar(s).datos).flat()));
  for (let s = 0; s < 200; s++) textos.push(...G.generar(s).datos);
  for (const t of textos) assert.ok(!/ángulo a\b|(sen|cos|tan)²?\s?2?a\b/.test(plano(t)), plano(t));
});

test('auditoría: «En el mundo» no escribe en el párrafo la igualdad que su pregunta pide', () => {
  for (const idea of def.ideas) {
    const lineas = idea.mundo.parrafos.flat().filter(x => x && x.linea).map(x => plano(x.linea));
    const q = plano(idea.mundo.pregunta.texto);
    for (const l of lineas) { const izq = l.split('=')[0].trim(); assert.ok(!(izq.length > 3 && q.includes(izq)), `${idea.id}: «${l}» responde «${q}»`); }
  }
});

test('auditoría: ningún distractor a menos del 3 % de la correcta («Ahora tú» y práctica)', () => {
  const G = require('../../../plantillas/trig-multiples/generador.js');
  const num = t => { try { const v = valor(plano(t)); return Number.isFinite(v) ? v : null; } catch (e) { return null; } };
  const mira = (ops, donde) => { const c = ops.find(o => o.correcta), vc = num(c.texto); if (vc === null || vc === 0) return;
    for (const o of ops) if (!o.correcta && num(o.texto) !== null) assert.ok(Math.abs(num(o.texto) - vc) > 0.03 * Math.abs(vc), `${donde}: ${plano(o.texto)} contra ${plano(c.texto)}`); };
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) mira(idea.ahoraTu.generar(s).opciones, `${idea.id} ${s}`);
  for (const t of G.TIPOS) for (let s = 0; s < 200; s++) mira(G.generar(s, { tipo: t }).alternativas, `${t} ${s}`);
});

test('auditoría: concordancia de «positiva» y «negativa» con tangente, cotangente y razón', () => {
  const G = require('../../../plantillas/trig-multiples/generador.js');
  const mal = /(tangente|razón) es (positivo|negativo)\b|cotangente son (positivos|negativos)/;
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) for (const o of idea.ahoraTu.generar(s).opciones) assert.ok(!mal.test(plano(o.siFuera || '')), plano(o.siFuera));
  for (const t of G.TIPOS) for (let s = 0; s < 200; s++) for (const a of G.generar(s, { tipo: t }).alternativas) assert.ok(!mal.test((a.error || {}).explicacion || ''), (a.error || {}).explicacion);
});

test('auditoría: los ejemplos de nivel 2 y 3 con cuadrante traen figura, sin la canastilla en su sitio', () => {
  for (const idea of def.ideas) for (const e of idea.ejemplos) {
    if (e.nivel < 2 || !/cuadrante|° < x </.test(plano(e.enunciado))) continue;
    assert.ok(e.figura, `${idea.id} «${plano(e.titulo)}» sin figura`);
  }
  const conFig = def.ideas.flatMap(i => i.ejemplos).filter(e => e.figura).length;
  assert.ok(conFig >= 12, `${conFig} ejemplos con figura`);
});

test('auditoría: lo que la regla de la tangente del doble dice del seno y el coseno se ve antes en «Mira»', () => {
  const t = plano(def.ideas[1].mira.pasos.map(p => p.ecuacion || ''));
  assert.ok(/1 \+ tan²x/.test(t), t);
});

// ---------- Lector en frío, ronda 1 (10 dic): cada prueba falla con la versión anterior ----------
test('lector: el seno y el coseno de x/2 se piden con el intervalo de x, no solo con su cuadrante', () => {
  const G = require('../../../plantillas/trig-multiples/generador.js');
  const pide = q => /(sen|cos)\(x\/2\)/.test(q) && !/tan\(x\/2\)/.test(q) && /^Si /.test(q);
  const qs = def.ideas[3].ejemplos.map(e => plano(e.enunciado));
  for (let s = 0; s < 200; s++) qs.push(plano(def.ideas[3].ahoraTu.generar(s).pregunta), plano(def.ideas[3].resuelve.generar(s).enunciado));
  for (const t of ['mitad-signo', 'mitad-vuelta']) for (let s = 0; s < 100; s++) qs.push(plano(G.generar(s, { tipo: t }).pregunta));
  for (const q of qs) if (pide(q) && /cuadrante|< x </.test(q)) assert.ok(/° < x < /.test(q), q);
});

test('lector: la misión de la degradación se lee en la pantalla; las voces de Predice no dicen dónde quedó la canastilla', () => {
  const J = def.ideas[2].juega;
  assert.ok(!/0,25/.test(plano(J.mision.texto)), plano(J.mision.texto));
  for (const idea of def.ideas) assert.ok(!/ya pasó/.test(plano(idea.predice.voz)), `${idea.id}: ${plano(idea.predice.voz)}`);
});

test('lector: ningún Dato de un ejemplo es solo «… = la respuesta» (una tabla de valores sí va)', () => {
  for (const idea of def.ideas) for (const e of idea.ejemplos) {
    const r = plano(e.respuesta).split(/[=:]/).pop().trim();
    for (const d of e.datos || []) { const t = plano(d); if (!/,| y /.test(t)) assert.ok(!t.endsWith(`= ${r}.`), `${idea.id} «${plano(e.titulo)}»: ${t}`); }
  }
});
