// Prueba propia de «Identidades trigonométricas fundamentales» (Etapa 14, 3 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión que integra);
//   - las cuentas se rehacen leyendo el TEXTO que ve el alumno, con un evaluador propio (plantillas/trig-fundamentales/juez.js) que no usa el código de la unidad:
//     cada condición («Si cos x = −3/5 y x está en el cuadrante III») se resuelve por barrido de 0,05° y bisección; la
//     respuesta tiene que salir igual en todos los ángulos que cumplen; cada igualdad se evalúa en sus dos lados en muchos
//     ángulos (las identidades valen en todo su dominio; las falsas tienen un ángulo donde fallan);
//   - «Ahora tú» en 400 semillas por idea: la correcta sale del texto de la pregunta, y ninguna otra opción es equivalente;
//   - «Así se resuelve»: la respuesta sale del enunciado;
//   - los ejemplos: la respuesta sale del enunciado (o de la tabla EXPLICITOS, para los que no son una cuenta), y cada
//     alternativa incorrecta de nivel 3 numérica es el valor de su error, recalculado aquí (tabla DISTRACTORES);
//   - las identidades de las reglas y de «Mira», en 720 ángulos;
//   - colores de la rama (sin verde), nada roto en lo que se ve, la letra correcta repartida y los ítems de la prueba del
//     curso fuera de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./identidades-fundamentales.js');
const Teoria = require('../../../nucleo/teoria.js');

const plano = x => Teoria.plano(x);

// El evaluador y el juez viven en plantillas/trig-fundamentales/juez.js (los usa también la práctica).
const { F, expresion, valor, cerca, def_, ANG, equivalentes, esIdentidad, fallas, cumplen, juez, nucleo } = require('../../../plantillas/trig-fundamentales/juez.js');

// ---------- Ejemplos que no son una cuenta: lo que se comprueba a mano ----------
const EXPLICITOS = {
  'pitagoricas#12': e => { // ¿sen x = 0,6 y cos x = 0,7 a la vez? No: sus cuadrados suman 0,85.
    assert.ok(cerca(0.6 ** 2 + 0.7 ** 2, 0.85)); assert.deepEqual(cumplen(['sen x = 0,6', 'cos x = 0,7']), []);
    assert.equal(e.alternativas[1], 'No: sus cuadrados suman 0,85'); return 1;
  },
  'reciprocas-division#4': () => { assert.ok(equivalentes('cot x · sen x', 'cos x')); assert.ok(!def_(F.cot(0) * F.sen(0))); return null; },
  'simplificar-demostrar#2': () => { assert.ok(!esIdentidad('tan x = sen x')); assert.ok(!cerca(F.tan(45), F.sen(45))); return null; },
  'simplificar-demostrar#3': () => { assert.deepEqual(fallas('cos x = 1 − sen x').filter(g => [0, 90, 180].includes(g)), [180]); return null; },
  'simplificar-demostrar#15': e => { // E = sen x cos x ÷ sen x: es cos x, pero no existe donde sen x = 0.
    assert.ok(equivalentes('sen x · cos x ÷ sen x', 'cos x'));
    const no = []; for (let g = 0; g < 360; g += 15) if (!def_(expresion('sen x · cos x ÷ sen x')(g) / (Math.abs(F.sen(g)) < 1e-9 ? NaN : 1))) no.push(g);
    assert.deepEqual(no, [0, 180]); assert.equal(e.alternativas[4], 'Decir que E no existe en 0° ni en 180°'); return 4;
  },
};

// ---------- Alternativas incorrectas de nivel 3, recalculadas desde su error ----------
const r5 = Math.sqrt(5);
const DISTRACTORES = {
  'pitagoricas#11': { '0,2': 5 * -0.6 - 4 * -0.8, '−0,2': 5 * 0.6 - 4 * 0.8, '−6,2': 5 * -0.6 - 4 * 0.8 },
  'pitagoricas#13': { '5/3': r5 * (r5 / 3), '−√5/3': r5 * -(1 - 2 / 3), '−5√5/9': r5 * -(5 / 9) },
  'pitagoricas#15': { '24': 25 * 0.96, '−7': -0.28 * 25, '−18': 25 * -(1 - 0.28), '−23,04': 25 * -0.9216 },
  'reciprocas-division#11': { '1/2': (-3 / 5) / (4 / 5) + 5 / 4, '1/12': 4 / 3 - 5 / 4, '−11/12': 3 / 4 - 5 / 3 },
  'reciprocas-division#14': { '3': (-2 - 1) / (-2 + 1), '−1/3': (-0.5 + 1) / (-0.5 - 1), '−1': (-2 + 1) / 1 },
  'reciprocas-division#15': { '12': 5 * (12 / 5), '−13': 5 * (-13 / 5), '−25/12': 5 * (-5 / 12), '−60/13': 5 * (-12 / 13) },
  'otras-pitagoricas#11': { '3': 3, '−1/3': -1 / 3, '−2': 1 - 3, '8': 3 ** 2 - 1 },
  'otras-pitagoricas#12': { '1': 3 * (1 / 3), '−9': 3 * -3, '−1/3': -1 / 3 },
  'otras-pitagoricas#13': { '2': 1 + 1, '−2': -1 - 1, '1': 1 },
  'otras-pitagoricas#14': { '1/4': 1 / 4, '−4': -4, '3/4': 1 - 1 / 4 },
  'otras-pitagoricas#15': { '5': 1 + 4, '1': 1, '9/2': (1 + 2) + (1 + 1 / 2), '17/4': 4 + 1 / 4 },
  'auxiliares#11': { '7/9': 16 / 9 - 1, '8/9': (16 / 9) / 2, '−7/18': -((16 / 9 - 1) / 2) },
  'auxiliares#12': { '1/2': 1 - 2 * (1 / 4), '3/4': 1 - 1 / 4, '15/16': 1 - (1 / 4) ** 2 },
  'auxiliares#13': { '4': 4, '1/2': 2 * (1 / 4), '2': 4 / 2 },
  'auxiliares#14': { '−7/5': -7 / 5, '4/5': 1 - 1 / 5, '24/25': 1 - 1 / 25 },
};

// ---------- Pruebas ----------
test('pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.equal(def.calidad, 2, 'la marca de calidad se pone al integrar');
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('ejemplos: cada respuesta sale del enunciado; las alternativas de nivel 3, de su error', () => {
  let n = 0;
  for (const idea of def.ideas) idea.ejemplos.forEach((e, i) => {
    const clave = `${idea.id}#${i + 1}`, enun = plano(e.enunciado), resp = plano(e.respuesta);
    if (EXPLICITOS[clave]) {
      const k = EXPLICITOS[clave](e);
      if (k !== null) assert.ok(resp.startsWith('ABCDE'[k] + ':'), `${clave}: la letra no es ${'ABCDE'[k]}`);
      n++; return;
    }
    const j = juez(enun);
    assert.ok(j, `${clave}: el juez no sabe leer «${enun}»`);
    if (e.alternativas) {
      const buenas = e.alternativas.map((a, k) => (j(a) ? k : -1)).filter(k => k >= 0);
      assert.equal(buenas.length, 1, `${clave}: ${buenas.length} alternativas correctas`);
      assert.ok(resp.startsWith('ABCDE'[buenas[0]] + ':'), `${clave}: la respuesta dice «${resp}» y la correcta es ${'ABCDE'[buenas[0]]}`);
      const tabla = DISTRACTORES[clave], sol = e.solucion.map(s => plano(s.texto)).join(' ');
      if (tabla) for (const [t, v] of Object.entries(tabla)) {
        assert.ok(e.alternativas.includes(t), `${clave}: la tabla nombra «${t}», que no es alternativa`);
        assert.ok(cerca(valor(t), v), `${clave}: «${t}» no es el valor de su error (${v})`);
        const k = e.alternativas.indexOf(t);
        assert.ok(sol.includes(t) || new RegExp(`(^|[ .])${'ABCDE'[k]} `).test(sol), `${clave}: la solución no explica «${t}»`);
      }
    } else {
      assert.ok(j(nucleo(resp)), `${clave}: «${resp}» no responde «${enun}»`);
    }
    n++;
  });
  assert.equal(n, 75);
});

test('«Ahora tú»: en 400 semillas por idea, una sola opción es correcta y ninguna otra es equivalente', () => {
  for (const idea of def.ideas) {
    const tipos = new Set();
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), preg = plano(c.pregunta), j = juez(preg);
      assert.ok(j, `${idea.id} semilla ${s}: el juez no sabe leer «${preg}»`);
      const buenas = c.opciones.filter(o => j(plano(o.texto)));
      assert.equal(buenas.length, 1, `${idea.id} semilla ${s}: «${preg}» tiene ${buenas.length} correctas: ${c.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(buenas[0].correcta, `${idea.id} semilla ${s}: la marcada no es la correcta en «${preg}»`);
      assert.ok(c.opciones.length >= 4, `${idea.id} semilla ${s}: menos de cuatro opciones`);
      for (const o of c.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${idea.id} semilla ${s}: «${o.texto}» sin error o sin explicación`);
      tipos.add(preg.slice(0, 18));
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

test('las identidades de las reglas y de «Mira» valen en 720 ángulos; las igualdades falsas que se citan, no', () => {
  const ciertas = [
    'sen²x + cos²x = 1', 'tan x = sen x / cos x', 'cot x = cos x / sen x', 'sec x = 1 / cos x', 'csc x = 1 / sen x',
    'tan x · cot x = 1', 'sen x · csc x = 1', 'cos x · sec x = 1', '1 + tan²x = sec²x', '1 + cot²x = csc²x',
    '(1 − cos²x) ÷ sen x = sen x', '(sen x + cos x)² = 1 + 2 sen x cos x', '(sen x − cos x)² = 1 − 2 sen x cos x',
    '(sen x + cos x)² + (sen x − cos x)² = 2', 'sen⁴x + cos⁴x = 1 − 2 sen²x cos²x', 'tan x + cot x = sec x · csc x',
    'tan x + cot x = 1 / (sen x cos x)', 'sen⁴x − cos⁴x = sen²x − cos²x', '(sec x − cos x) · cot x = sen x', '(csc x − sen x) · tan x = cos x',
    'sen²x / cos²x + cos²x / cos²x = 1 / cos²x',
  ];
  for (const t of ciertas) assert.ok(esIdentidad(t), `«${t}» no vale en todo su dominio`);
  for (const t of ['sen x + cos x = 1', 'tan x = sen x', '(sen x + cos x)² = 1', 'sen²x − cos²x = 1', '1 + tan x = sec x']) assert.ok(!esIdentidad(t), `«${t}» no debería ser identidad`);
  // El condicional: si sen x + cos x = m, sen x cos x = (m² − 1)/2, en toda la vuelta.
  for (const g of ANG) { const m = F.sen(g) + F.cos(g); assert.ok(cerca(F.sen(g) * F.cos(g), (m * m - 1) / 2, 1e-9)); }
  // Las cuentas a la vista: 240°, 180°, 30°, 60°, 45° y la de Lander y Parkin.
  assert.ok(cerca(F.sen(240) ** 2, 3 / 4) && cerca(F.cos(240), -1 / 2));
  assert.ok(cerca(F.tan(30), Math.sqrt(3) / 3) && cerca(F.cot(30), Math.sqrt(3)) && cerca(F.sec(30), 2 * Math.sqrt(3) / 3) && cerca(F.csc(30), 2));
  assert.ok(cerca(F.sec(60), 2) && cerca(F.tan(60) ** 2, 3));
  assert.ok(cerca(F.sen(45) + F.cos(45), Math.sqrt(2)));
  assert.equal(27n ** 5n + 84n ** 5n + 110n ** 5n + 133n ** 5n, 144n ** 5n);
  // «En el mundo»: 0,8; 6√3 ≈ 10,4; ≈ 10,03; ≈ 1,87.
  assert.ok(cerca(Math.sqrt(1 - 0.36), 0.8));
  assert.ok(Math.abs(6 * F.cot(30) - 10.4) < 0.05);
  assert.ok(Math.abs(600 * (Math.sqrt(1 + 0.08 ** 2) - 1) - 1.9) < 0.05 && Math.abs(600 * 0.08 ** 2 - 3.8) < 0.05 && cerca(600 * 0.08, 48));
  assert.ok(cerca((0.6 + 0.8) ** 2, 1.96) && cerca(1 + 0.6 * 0.8, 1.48));
});

test('las misiones se logran en el giro que dicen', () => {
  const [p, r, o, d, a] = def.ideas;
  assert.ok(p.juega.mision.logrado({ x: 60 }) && cerca(F.sen(60) ** 2, 0.75));
  assert.ok(r.juega.mision.logrado({ x: 45 }) && cerca(F.tan(45), F.cot(45)));
  assert.ok(o.juega.mision.logrado({ x: 60 }) && cerca(F.sec(60), 2));
  assert.ok(d.juega.mision.logrado({ x: 180 }) && !def_((1 - F.cos(180) ** 2) / (Math.abs(F.sen(180)) < 1e-9 ? NaN : F.sen(180))));
  assert.ok(a.juega.mision.logrado({ x: 45 }) && cerca(2 * F.sen(45) * F.cos(45), 1));
  // La misión vale en todo giro que la cumple, no solo en el del control (coordinador, 3 dic).
  for (const x of [60, 120, 240, 300]) assert.ok(p.juega.mision.logrado({ x }), `sen²x = 0,75 también en ${x}°`);
  for (const x of [45, 225]) assert.ok(r.juega.mision.logrado({ x }) && a.juega.mision.logrado({ x }), `${x}°`);
  for (const x of [135, 315]) assert.ok(r.juega.mision.logrado({ x }), `tan = cot también en ${x}°`);
  for (const x of [60, 120, 240, 300]) assert.ok(o.juega.mision.logrado({ x }), `el haz mide 2 también en ${x}°`);
  for (const x of [0, 30, 90, 150, 330]) assert.ok(!p.juega.mision.logrado({ x }), `${x}° no cumple`);
  for (const [i, x] of [[0, 20], [1, 30], [2, 20], [3, 30], [4, 20]]) assert.ok(!def.ideas[i].juega.mision.logrado({ x }), `idea ${i + 1}: la misión ya está lograda al empezar`);
});

test('colores de la rama: sin verde', () => {
  const src = require('node:fs').readFileSync(require.resolve('./identidades-fundamentales.js'), 'utf8');
  assert.ok(!/['"]c-d['"]|color: 'd'/.test(src), 'el verde no se usa');
});

test('la letra correcta de nivel 3 está repartida: cada letra, a lo sumo 40 %', () => {
  const letras = [];
  for (const idea of def.ideas) for (const e of idea.ejemplos) if (e.alternativas) letras.push(plano(e.respuesta)[0]);
  assert.equal(letras.length, 25);
  for (const L of 'ABCD') { const n = letras.filter(x => x === L).length; assert.ok(n >= 1 && n / letras.length <= 0.4, `${L}: ${n}`); }
});

test('nada roto en lo que se ve', () => {
  const textos = [];
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) textos.push(plano(e.enunciado), plano(e.respuesta), ...e.solucion.map(s => plano(s.texto)));
    for (let s = 0; s < 60; s++) { const c = idea.ahoraTu.generar(s); textos.push(plano(c.pregunta), ...c.opciones.map(o => plano(o.texto) + ' ' + (o.siFuera || ''))); }
  }
  for (const t of textos) assert.ok(!/_|\^|NaN|undefined|\[object|\+ −|− −|\b1 veces/.test(t), `texto roto: «${t}»`);
});

test('prueba del curso: tri-28 y tri-29 no aparecen en la unidad', () => {
  const p = require('../../../catalogo/pruebas/trigonometria.json');
  const items = [...(p.pares || []), ...(p.reserva || [])].filter(it => it.par === 'tri-28' || it.par === 'tri-29');
  assert.equal(items.length, 2);
  const visto = [];
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) visto.push(plano(e.enunciado));
    for (let s = 0; s < 400; s++) visto.push(plano(idea.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 12; s++) visto.push(plano(idea.resuelve.generar(s).enunciado));
  }
  for (const it of items) for (const v of ['A', 'B']) {
    const en = plano(it[v].enunciado);
    assert.ok(!visto.includes(en), `${it.par} ${v}: «${en}» está en la unidad`);
  }
});

// ---------- Auditoría (3 dic): lo que corrigió el auditor; cada prueba falla con la versión anterior ----------
const AUD = Teoria.plano;
test('auditoría: toda simplificación de «Ahora tú» anota su restricción, y es la que de verdad tiene la expresión', () => {
  const COND = { 'sen x ≠ 0': [0, 180], 'cos x ≠ 0': [90, 270], 'sen x ≠ 0 y cos x ≠ 0': [0, 90, 180, 270] };
  let n = 0;
  for (const idea of def.ideas) for (let s = 0; s < 300; s++) {
    const c = idea.ahoraTu.generar(s), p = AUD(c.pregunta), m = /^(?:Reduce|Simplifica) E = (.+)\.$/.exec(p);
    if (!m) continue;
    const huecos = [0, 90, 180, 270].filter(g => !def_(expresion(m[1])(g)));
    const sol = AUD(c.solucion.texto), k = Object.keys(COND).find(t => sol.endsWith(`con ${t}.`));
    if (huecos.length) { assert.ok(k, `${idea.id} ${s}: «${p}» no dice dónde vale: «${sol}»`); assert.deepEqual(COND[k], huecos, `${idea.id} ${s}: «${p}»`); }
    else assert.ok(!k, `${idea.id} ${s}: «${p}» no tiene restricción y la solución anota «${k}»`);
    n++;
  }
  assert.ok(n > 200);
});
test('auditoría: los ejemplos que simplifican dicen dónde valen', () => {
  for (const [id, i] of [['reciprocas-division', 9], ['otras-pitagoricas', 2], ['otras-pitagoricas', 4]]) {
    const e = def.ideas.find(d => d.id === id).ejemplos[i - 1];
    assert.match(AUD(e.respuesta), /, con (sen|cos) x ≠ 0/, `${id}#${i}`);
  }
  assert.match(AUD(def.ideas[2].ejemplos[12].solucion.map(s => s.texto)), /sen x ≠ 0 y cos x ≠ 0/);
});
test('auditoría: ningún distractor del ejemplo sale de una cuenta falsa (idea 1 n.º 14 y 15, idea 2 n.º 13, idea 4 n.º 12, idea 5 n.º 15)', () => {
  const [p, r, , d, a] = def.ideas;
  // (1 − sen x)(1 + sen x) − sen²x: restar en vez de sumar da 1 − 2 sen²x, no 0.
  assert.ok(p.ejemplos[13].alternativas.includes('1 − 2 sen²x') && !p.ejemplos[13].alternativas.includes('0'));
  assert.ok(equivalentes('(1 − sen x)(1 + sen x) − sen²x', '1 − 2 sen²x'));
  // Olvidar la secante: sen x ÷ tan x = cos x.
  assert.ok(r.ejemplos[12].alternativas.includes('cos x') && equivalentes('sen x ÷ tan x', 'cos x'));
  // Tomar tan x + cot x como 2 (su valor en 45°) da 2 sen x cos x, no 2 (lector en frío).
  assert.ok(d.ejemplos[11].alternativas.includes('2 sen x cos x') && !d.ejemplos[11].alternativas.includes('2'));
  // Multiplicar solo la tangente: tan x · sen x cos x = sen²x.
  assert.ok(d.ejemplos[11].alternativas.includes('sen²x') && equivalentes('tan x · sen x cos x', 'sen²x'));
  // Restar 2 cos²x: sen⁴x − cos⁴x − 2 cos²x = sen²x − 3 cos²x.
  assert.ok(a.ejemplos[14].alternativas.includes('sen²x − 3 cos²x') && equivalentes('sen⁴x − cos⁴x − 2 cos²x', 'sen²x − 3 cos²x'));
});
test('auditoría: el ejemplo del contraejemplo no señala el ángulo en sus datos', () => {
  const e = def.ideas[3].ejemplos[12];
  for (const g of ['0°', '90°', '180°']) assert.ok(e.datos.some(t => t.includes(`sen ${g}`)), `faltan los valores de ${g}`);
});
test('auditoría: la Predice de la idea 5 dice qué cantidad es y da el valor exacto antes del «unos»', () => {
  const pr = def.ideas[4].predice, ok = pr.opciones.find(o => o.correcta).texto;
  assert.match(pr.pregunta, /área del vitral/);
  assert.equal(ok, '1 − √3/2, unos 0,13');
  assert.ok(Math.abs(1 - Math.sqrt(3) / 2 - 0.13) < 0.005);
});
test('auditoría: en «En el mundo» ningún distractor numérico queda a menos del 2 % de la correcta', () => {
  for (const idea of def.ideas) {
    const ops = idea.mundo.pregunta.opciones, num = t => { const m = /(−?\d+(?:,\d+)?)/.exec(t); return m ? Number(m[1].replace('−', '-').replace(',', '.')) : NaN; };
    const c = num(ops.find(o => o.correcta).texto);
    if (!Number.isFinite(c)) continue;
    for (const o of ops) if (!o.correcta && Number.isFinite(num(o.texto))) assert.ok(Math.abs(num(o.texto) - c) >= 0.02 * Math.abs(c), `${idea.id}: «${o.texto}» frente a «${ops[0].texto}»`);
  }
});

// ---------- Lector en frío (3 dic): cada prueba falla con la versión anterior ----------
test('lector: ningún «**» de markdown a la vista (la app no lo convierte en negrita; texto-crudo no lo mira)', () => {
  const ver = [];
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) ver.push(...e.solucion.map(x => AUD(x.texto)), AUD(e.respuesta), AUD(e.enunciado));
    ver.push(...idea.mira.pasos.map(x => AUD(x.texto)), AUD(idea.regla.texto), ...idea.lee.tarjetas.map(t => AUD(t.texto)));
  }
  for (const t of ver) assert.ok(!/\*\*/.test(t), `markdown crudo: «${t}»`);
});
test('lector: la leyenda no junta dos palabras sin color («derechasen x»)', () => {
  for (const idea of def.ideas) for (const l of idea.juega.leyenda) if (typeof l.s === 'string') assert.ok(!/^(izquierda|derecha)$/.test(l.s), `${idea.id}: «${l.s}»`);
});
test('lector: la Predice de la idea 1 no da sen 240° ni cos 240°; pit-15 da la raíz; simp-03 da los tres giros; aux-14 da la suma de los dos cuadrados', () => {
  const [p, , , d, a] = def.ideas;
  assert.ok(!p.predice.datos.some(t => /240°/.test(t)));
  assert.ok(p.ejemplos[14].datos.some(t => t.includes('√0,9216 = 0,96')));
  for (const g of ['0°', '90°', '180°']) assert.ok(d.ejemplos[2].datos.some(t => t.includes(`sen ${g}`)), g);
  assert.ok(a.ejemplos[13].datos.some(t => t.includes('= 2')));
  assert.ok(!AUD(p.ejemplos[1].datos).includes('academia'));
});
// Lo visible de un dibujo en un corte.
const enCorte = (lista, c) => (lista || []).filter(e => (e.desde === undefined || e.desde <= c) && (e.hasta === undefined || e.hasta >= c));
test('lector: en la lámpara, una vertical y una horizontal con color por pantalla (nunca dos naranjas ni dos turquesas)', () => {
  const [, r, o] = def.ideas, figs = [];
  for (const idea of [r, o]) {
    figs.push([`${idea.id} lee`, idea.lee.tarjetas[0].dibujo.datos], [`${idea.id} regla`, idea.regla.dibujo.datos], [`${idea.id} predice`, idea.predice.dibujo.datos], [`${idea.id} revelar`, idea.predice.revelar.datos]);
    for (const x of [25, 30, 45, 60]) figs.push([`${idea.id} juega ${x}`, idea.juega.dibujo({ x }).datos]);
    for (let c = 1; c <= idea.mira.pasos.length; c++) figs.push([`${idea.id} mira ${c}`, { segmentos: enCorte(idea.mira.datos.segmentos, c) }]);
  }
  for (const [donde, d] of figs) for (const col of ['o', 'i']) {
    const n = (d.segmentos || []).filter(sg => sg.color === col).length;
    assert.ok(n <= 1, `${donde}: ${n} trazos de color ${col}`);
  }
});
test('lector: O y A rotulados en la lámpara; el haz hasta Q rotulado en la Predice de la idea 3; ningún rótulo de tramo en el «1»', () => {
  const [, r, o] = def.ideas;
  for (const d of [r.lee.tarjetas[0].dibujo.datos, o.lee.tarjetas[0].dibujo.datos, o.juega.dibujo({ x: 20 }).datos]) {
    const ts = d.rotulos.map(x => x.texto);
    assert.ok(ts.includes('O') && ts.includes('A'), ts.join(','));
    assert.ok(!d.segmentos.some(sg => sg.rotulo), 'los rótulos de los tramos van aparte');
  }
  assert.ok(o.predice.dibujo.datos.rotulos.some(x => x.texto === 'csc x'));
  // En el juego de la idea 3, «sec x» y «1» quedan lejos (al menos 0,25 en el plano) en todos los giros.
  for (let x = 0; x <= 65; x += 5) {
    const R = o.juega.dibujo({ x }).datos.rotulos, s = R.find(z => z.texto === 'sec x'), u = R.find(z => z.texto === '1');
    if (s && u) assert.ok(Math.hypot(s.x - u.x, s.y - u.y) >= 0.25, `${x}°`);
  }
});
test('lector: el «1» del radio no cae sobre el avance, y los rótulos del triángulo quedan fuera del arco', () => {
  const p = def.ideas[0];
  for (let x = 5; x <= 90; x += 5) {
    const d = p.juega.dibujo({ x }).datos, u = d.rotulos.find(z => z.texto === '1');
    if (x < 90) assert.ok(u.y > 0.12, `${x}°: el «1» en y = ${u.y}`);
  }
  for (const d of [p.regla.dibujo.datos, p.predice.revelar.datos]) {
    const rArco = d.arcos[0].r;
    for (const z of d.rotulos) assert.ok(Math.hypot(z.x, z.y) > rArco + 0.15, `«${z.texto}» sobre el arco`);
  }
});
test('lector: Auxiliares — el rectángulo violeta de abajo tiene rótulo en 30°; la Predice no rotula la suma como resta', () => {
  const a = def.ideas[4];
  assert.equal(a.lee.tarjetas[0].dibujo.datos.celdas[1][0].t, 'sen x cos x');
  assert.ok(!/−/.test(a.predice.dibujo.datos.total.t));
  assert.match(AUD(a.regla.texto), /vale m/);
  assert.ok(AUD(a.regla.ecuacion).includes('sen⁴x + cos⁴x') && AUD(a.regla.ecuacion).includes('tan x + cot x'));
});
test('lector: «En el mundo» con su propio dibujo (consola, poste, rampa, celular) y «Así se resuelve» con el cuadrante del problema', () => {
  for (const i of [0, 1, 2, 4]) { const F = def.ideas[i].mundo.figura; assert.ok(F && /<svg/.test(F.svg) && /data-prueba/.test(F.svg) && F.alt, def.ideas[i].id); }
  for (let s = 0; s < 8; s++) {
    const r = def.ideas[0].resuelve.generar(s), m = /cuadrante (IV|III|II|I)\b/.exec(AUD(r.enunciado))[1], q = { I: 1, II: 2, III: 3, IV: 4 }[m];
    const P = r.dibujo.datos.puntos[0]; const cq = P.x > 0 ? (P.y > 0 ? 1 : 4) : (P.y > 0 ? 2 : 3);
    assert.equal(cq, q, `idea 1 resuelve ${s}`);
    const r3 = def.ideas[2].resuelve.generar(s), T = r3.dibujo.datos.puntos.find(z => z.rotulo === 'T');
    assert.ok(T, `idea 3 resuelve ${s}: sin T`);
  }
});
