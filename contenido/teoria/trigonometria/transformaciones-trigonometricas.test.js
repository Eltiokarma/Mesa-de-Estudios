// Prueba propia de «Transformaciones y series trigonométricas» (Etapa 17, 10 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión que integra);
//   - las cuentas se rehacen leyendo el TEXTO que ve el alumno, con un evaluador propio
//     (plantillas/trig-transformaciones/juez.js) que no usa el código de la unidad: cada expresión se evalúa con Math.sin y
//     Math.cos en 90 ternas de valores de x, α y β; una suma con puntos suspensivos se escribe entera antes de evaluarla;
//     las condiciones sobre α y β se resuelven en toda la vuelta;
//   - «Ahora tú» en 400 semillas por idea: la correcta sale del texto de la pregunta, y ninguna otra opción es equivalente;
//   - «Así se resuelve»: la respuesta sale del enunciado, y la comprobación numérica del último paso es cierta;
//   - los ejemplos: la respuesta sale del enunciado (o de la tabla EXPLICITOS, para los que no son una cuenta) y, en los de
//     nivel 3, una sola alternativa es correcta y es la de la letra;
//   - las identidades de las reglas, de «Mira» y de los Datos, en las 90 ternas; las cuentas a la vista de Predice y de «En
//     el mundo»;
//   - colores de la rama (sin verde), figuras sin rótulos encimados en todos los casos del juego, nada crudo en lo que se
//     ve, la letra correcta repartida, y los ítems de la prueba del curso fuera de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./transformaciones-trigonometricas.js');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
require('../../../nucleo/kit/piezas/trig-pos.js');
const { F, expresion, valor, cerca, def_, equivalentes, constante, juez, nucleo, terminos } = require('../../../plantillas/trig-transformaciones/juez.js');

const plano = x => Teoria.plano(x);
// Igual que plano, pero con un separador entre las piezas de una lista: «1/2.» de un dato y «3/4» de la alternativa que
// sigue no forman un decimal con punto.
const planoSep = x => (Array.isArray(x) ? x.map(planoSep).join(' ¦ ') : plano(x));
const S = g => Math.sin(g * Math.PI / 180), C = g => Math.cos(g * Math.PI / 180);

// ---------- Ejemplos que no son una cuenta que el juez lea: lo que se comprueba a mano ----------
// Cada función devuelve el índice de la alternativa correcta, o null si el ejemplo no trae alternativas.
const EXPLICITOS = {
  'flechas-rombo#1': e => { assert.equal((70 + 30) / 2, 50); assert.equal((70 - 30) / 2, 20); assert.match(plano(e.respuesta), /50°.*20°/); return null; },
  'flechas-rombo#9': e => { const v = 10 * (S(80) + S(40)); assert.ok(Math.abs(v - 16.3) < 0.05, `${v}`); assert.ok(cerca(10 * 2 * 0.866 * 0.940, 16.28, 1e-3)); assert.match(plano(e.respuesta), /16,3 m/); return null; },
  'flechas-rombo#14': e => { // α + β = 120° y cos((α − β)/2) = 3/4: se busca un par que cumpla y se mide sen α + sen β
    const h = Math.acos(3 / 4) * 180 / Math.PI, a = 60 + h, b = 60 - h; assert.ok(cerca(C((a - b) / 2), 0.75, 1e-12) && cerca(a + b, 120, 1e-12));
    const k = e.alternativas.map((t, i) => (cerca(valor(t), S(a) + S(b), 1e-9) ? i : -1)).filter(i => i >= 0); assert.equal(k.length, 1); return k[0];
  },
  'flechas-rombo#15': e => { // el mayor valor de sen α + sen β con α + β = 90°
    let m = -Infinity; for (let a = 0; a <= 90; a += 0.01) m = Math.max(m, S(a) + S(90 - a));
    assert.ok(cerca(m, Math.SQRT2, 1e-6)); const k = e.alternativas.findIndex(t => cerca(valor(t), m, 1e-6)); assert.ok(cerca(valor('(1 + √3)/2'), S(60) + S(30))); return k;
  },
  'restas-producto#5': e => { assert.ok(S(130) - S(70) < 0); assert.ok(cerca(S(130) - S(70), 2 * C(100) * S(30))); assert.match(plano(e.respuesta), /^Negativa/); return null; },
  'restas-producto#9': e => { const v = 35 * (S(80) - S(20)); assert.ok(Math.abs(v - 22.5) < 0.05, `${v}`); assert.ok(Math.abs(35 * 2 * 0.643 * 0.5 - 22.5) < 0.01); assert.match(plano(e.respuesta), /22,5 cm/); return null; },
  'cocientes#5': e => { assert.ok(Math.abs(C(270) + C(90)) < 1e-12); assert.match(plano(e.respuesta), /^No existe/); return null; },
  'cocientes#13': e => { // tan 3x existe pero E no
    const E = expresion('(sen 5x + sen x) / (cos 5x + cos x)'), ok = e.alternativas.map((t, k) => { const g = parseFloat(t); return !def_(E({ x: g })) && def_(F.tan(3 * g)) ? k : -1; }).filter(k => k >= 0);
    assert.deepEqual(ok, [4]); assert.ok(!def_(F.tan(90))); return 4;
  },
  'cocientes#15': e => { assert.ok(equivalentes('(cos x − cos 3x) / (sen 3x − sen x)', 'tan 2x')); assert.equal(e.alternativas[1], '2'); return 1; },
  'cadena-flechas#9': e => { const v = 8 * [30, 60, 90, 120, 150].reduce((t, g) => t + S(g), 0); assert.ok(Math.abs(v - 29.9) < 0.05, `${v}`); assert.ok(Math.abs(8 * 0.9659 / 0.2588 - 29.86) < 0.01); assert.match(plano(e.respuesta), /29,9 m/); return null; },
  'cadena-flechas#14': e => { const b = 5 + 11 * 10; assert.equal(b, 115); assert.equal((5 + b) / 2, 60); assert.equal(e.alternativas[2], 'u = 115°; medio, 60°'); return 2; },
  'cadena-flechas#15': e => { // E = (sen 10° + sen 30° + sen 50°)² + (cos 10° + cos 30° + cos 50°)², dicho en palabras
    assert.match(plano(e.enunciado), /sen 10° \+ sen 30° \+ sen 50°.*cos 10° \+ cos 30° \+ cos 50°/);
    const v = (S(10) + S(30) + S(50)) ** 2 + (C(10) + C(30) + C(50)) ** 2, k = e.alternativas.map((t, i) => (cerca(valor(t), v, 1e-9) ? i : -1)).filter(i => i >= 0);
    assert.equal(k.length, 1); return k[0];
  },
  'doblar-y-doblar#5': e => { assert.ok(equivalentes('cos x · cos 2x · cos 4x · cos 8x', 'sen 16x / (16 sen x)')); assert.equal(plano(e.respuesta), '16'); return null; },
};

test('pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('ejemplos: 15 por idea; cada respuesta sale del enunciado; en nivel 3, una sola alternativa es correcta y es la de la letra', () => {
  let n = 0;
  for (const idea of def.ideas) {
    assert.equal(idea.ejemplos.length, 15, idea.id);
    idea.ejemplos.forEach((e, i) => {
      const clave = `${idea.id}#${i + 1}`, enun = plano(e.enunciado), resp = plano(e.respuesta);
      n++;
      if (EXPLICITOS[clave]) { const k = EXPLICITOS[clave](e); if (k !== null) assert.ok(resp.startsWith('ABCDE'[k] + ':'), `${clave}: la letra no es ${'ABCDE'[k]}`); return; }
      const j = juez(enun);
      assert.ok(j, `${clave}: el juez no sabe leer «${enun}»`);
      if (e.alternativas) {
        const buenas = e.alternativas.map((a, k) => (j(a) ? k : -1)).filter(k => k >= 0);
        assert.deepEqual(buenas.length, 1, `${clave}: ${buenas.length} alternativas correctas`);
        assert.ok(resp.startsWith('ABCDE'[buenas[0]] + ':'), `${clave}: la respuesta dice «${resp}» y la correcta es ${'ABCDE'[buenas[0]]}`);
        const sol = e.solucion.map(s => plano(s.texto)).join(' ');
        e.alternativas.forEach((a, k) => { if (k !== buenas[0]) assert.ok(new RegExp(`(^|[ ,])${'ABCDE'[k]}([ ,:]|$)`).test(sol), `${clave}: la solución no explica ${'ABCDE'[k]}`); });
      } else assert.ok(j(nucleo(resp)), `${clave}: «${resp}» no responde «${enun}»`);
    });
  }
  assert.equal(n, 90);
});

// Las alternativas incorrectas de nivel 3 que son un número: el valor de su error, recalculado aquí.
test('ejemplos de nivel 3: cada alternativa numérica incorrecta es el valor de su error', () => {
  const r3 = Math.sqrt(3);
  const T = {
    'flechas-rombo#13': { 'cos 260°': C(20 + 100 + 140), 'cos 40°': C(20) + C(100), '2 cos 40°': C(40) + C(40) },
    'flechas-rombo#14': { '3/4': 2 * C(60) * 0.75, '√3/2': S(120), '3√3/8': S(60) * 0.75 },
    'restas-producto#11': { '−sen 20°': -2 * S(30) * S(20), '2 sen 20°': 2 * S(20), '√3 sen 20°': 2 * C(30) * S(20) },
    'restas-producto#12': { 'sen 10°': S(70) - S(50), '2 sen 10°': S(70) - S(50) + S(10), '(√3 − 1) sen 10°': 2 * S(60) * S(10) - S(10) },
    'cocientes#14': { '√3/3': F.tan(30), '−√3': F.tan(120), '1': 1 },
    'producto-suma#12': { '4/5': 1 / 5 + 3 / 5, '1/5': (3 / 5 - 1 / 5) / 2, '3/25': (1 / 5) * (3 / 5), '−1/5': (1 / 5 - 3 / 5) / 2 },
    'producto-suma#13': { '1/2': C(60), '√3/4': S(60) / 2, '√3': 2 * S(60) },
    'producto-suma#15': { '(1 − √3)/4': (C(60) - C(30)) / 2, '(1 + √3)/2': C(60) + C(30), '1/4': C(60) / 2, '√3/4': C(30) / 2 },
    'cadena-flechas#11': { '1': S(160) / S(20), '−1/2': -0.5, '2': 2 * S(160) / S(20), '0': 0 },
    'cadena-flechas#12': { '1/2': S(80) * C(80) / S(20), '−1': -S(160) / S(20), '0': 0 },
    'cadena-flechas#13': { 'tan 10°': S(10) / C(10), '8': 8 * S(90), '1 / sen 10°': 1 / S(10), '0': 0 },
    'cadena-flechas#15': { '3': 3, '1': 1, '1 / (2 sen 10°)': S(30) / S(10), '4 sen²10°': (S(10) / S(30)) ** 2 },
    'doblar-y-doblar#11': { '1/2': S(144) / (2 * S(36)), '−1/4': -S(36) / (4 * S(36)), '1/8': 1 / 8 },
    'doblar-y-doblar#12': { '1/8': 1 / 8, '−1/6': -1 / 6, '−1': C(180) },
    'doblar-y-doblar#13': { '−1/16': S(192) / (16 * S(12)), '1/8': 1 / 8, '1/32': 1 / 32 },
    'doblar-y-doblar#14': { 'sen 80° / 8': S(80) / 8, 'sen 40° / 8': S(40) / 8, 'sen 80° / 32': S(80) / 32 },
    'doblar-y-doblar#15': { '−1/16': -1 / 16, '1/8': 1 / 8, '−1/8': -1 / 8, '1/32': 1 / 32 },
  };
  for (const [clave, tabla] of Object.entries(T)) {
    const [id, i] = clave.split('#'), e = def.ideas.find(x => x.id === id).ejemplos[i - 1];
    for (const [t, v] of Object.entries(tabla)) { assert.ok(e.alternativas.includes(t), `${clave}: «${t}» no es alternativa`); assert.ok(cerca(valor(t), v, 1e-9), `${clave}: «${t}» no vale ${v}`); }
  }
  void r3;
});

test('«Ahora tú»: en 400 semillas por idea, una sola opción es correcta y ninguna otra es equivalente', () => {
  for (const idea of def.ideas) {
    const tipos = new Set(), casos = new Set();
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), preg = plano(c.pregunta), j = juez(preg);
      assert.ok(j, `${idea.id} semilla ${s}: el juez no sabe leer «${preg}»`);
      const buenas = c.opciones.filter(o => j(plano(o.texto)));
      assert.equal(buenas.length, 1, `${idea.id} semilla ${s}: «${preg}» tiene ${buenas.length} correctas: ${c.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(buenas[0].correcta, `${idea.id} semilla ${s}: la marcada no es la correcta en «${preg}»`);
      assert.ok(c.opciones.length >= 4, `${idea.id} semilla ${s}: menos de cuatro opciones`);
      assert.ok(Array.isArray(c.datos) && c.datos.length, `${idea.id} semilla ${s}: sin Datos`);
      for (const o of c.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${idea.id} semilla ${s}: «${o.texto}» sin error o sin explicación`);
      // La solución termina en la respuesta correcta.
      assert.ok(plano(c.solucion.ecuacion).endsWith(plano(buenas[0].texto)), `${idea.id} semilla ${s}: la solución no termina en la respuesta`);
      tipos.add(s % 3); casos.add(preg);
    }
    assert.equal(tipos.size, 3); assert.ok(casos.size >= 12, `${idea.id}: solo ${casos.size} casos distintos`);
  }
});

test('«Ahora tú»: la cuenta que cuenta cada explicación («… da N», «… = N») es el valor de su opción', () => {
  let n = 0;
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) for (const o of idea.ahoraTu.generar(s).opciones) {
    if (o.correcta) continue;
    const m = /(?:^|\. )(?:Sumaste|Restaste|Multiplicaste|Dividiste)[^.]*?: ([^.=]*?) = ([^.]*?)\./.exec(o.siFuera) || /: ([^.:]*?) da ([^.]*?)\./.exec(o.siFuera);
    if (!m) continue;
    // Lo que dice que da es un texto de la opción.
    assert.ok(plano(o.texto).includes(m[2].replace(/^unos /, '')) || m[2].includes(plano(o.texto)), `${idea.id} semilla ${s}: «${o.siFuera}» no da «${o.texto}»`);
    n++;
  }
  assert.ok(n > 300, `${n}`);
});

test('«Así se resuelve»: la respuesta sale del enunciado, y ningún caso es uno de «Ahora tú» ni un ejemplo', () => {
  for (const idea of def.ideas) {
    const distintos = new Set(), deEj = new Set(idea.ejemplos.map(e => plano(e.enunciado)));
    for (let s = 0; s < 12; s++) {
      const r = idea.resuelve.generar(s), enun = plano(r.enunciado), j = juez(enun);
      assert.ok(j, `${idea.id} resuelve ${s}: el juez no sabe leer «${enun}»`);
      assert.ok(j(nucleo(plano(r.respuesta))), `${idea.id} resuelve ${s}: «${plano(r.respuesta)}» no responde «${enun}»`);
      assert.ok(!deEj.has(enun), `${idea.id} resuelve ${s}: repite un ejemplo`);
      assert.ok(Array.isArray(r.datos) && r.datos.length);
      distintos.add(enun);
    }
    assert.ok(distintos.size >= 3, idea.id);
  }
});

test('las identidades de las reglas, de «Mira» y de los Datos valen en las 90 ternas; las falsas que se citan, no', () => {
  const ciertas = [
    ['sen α + sen β', '2 sen((α + β)/2) cos((α − β)/2)'], ['cos α + cos β', '2 cos((α + β)/2) cos((α − β)/2)'],
    ['sen α − sen β', '2 cos((α + β)/2) sen((α − β)/2)'], ['cos α − cos β', '−2 sen((α + β)/2) sen((α − β)/2)'],
    ['(sen α + sen β) / (cos α + cos β)', 'tan((α + β)/2)'], ['(sen α − sen β) / (cos α + cos β)', 'tan((α − β)/2)'],
    ['2 sen α cos β', 'sen(α + β) + sen(α − β)'], ['2 cos α cos β', 'cos(α + β) + cos(α − β)'], ['2 sen α sen β', 'cos(α − β) − cos(α + β)'],
    ['cos(α + β)', 'cos α cos β − sen α sen β'], ['cos(α − β)', 'cos α cos β + sen α sen β'],
    ['cos x · cos 2x', 'sen 4x / (4 sen x)'], ['cos x · cos 2x · cos 4x', 'sen 8x / (8 sen x)'], ['cos x · cos 2x · cos 4x · cos 8x', 'sen 16x / (16 sen x)'],
    ['sen 2x', '2 sen x cos x'], ['sen 100° + sen 20°', '2 sen 60° cos 40°'], ['cos 100° + cos 20°', '2 cos 60° cos 40°'],
    ['sen 120° − sen 80°', '2 cos 100° sen 20°'], ['cos 120° − cos 80°', '−2 sen 100° sen 20°'],
    ['2 sen 45° cos 30°', 'sen 75° + sen 15°'], ['2 cos 45° cos 30°', 'cos 75° + cos 15°'],
    ['sen 40° + sen 60° + sen 80°', 'sen 30° sen 60° / sen 10°'], ['2 sen 40° sen 10°', 'cos 30° − cos 50°'], ['2 sen 60° sen 10°', 'cos 50° − cos 70°'], ['2 sen 80° sen 10°', 'cos 70° − cos 90°'],
    ['cos 30° − cos 90°', '2 sen 60° sen 30°'], ['cos 20° · cos 40° · cos 80°', '1/8'], ['sen 10° − sen 0°', '2 cos 5° sen 5°'], ['sen 90° − sen 80°', '2 cos 85° sen 5°'],
  ];
  for (const [a, b] of ciertas) assert.ok(equivalentes(a, b), `«${a}» no es «${b}»`);
  for (const [a, b] of [['sen α + sen β', 'sen(α + β)'], ['cos α − cos β', '2 sen((α + β)/2) sen((α − β)/2)'], ['2 cos α cos β', 'cos α + cos β'], ['cos x · cos 2x', 'cos 3x']]) assert.ok(!equivalentes(a, b), `«${a}» no debería ser «${b}»`);
  // La suma con paso constante, con senos y con cosenos, en muchas listas.
  for (let a = 5; a < 90; a += 7) for (const r of [10, 20, 35, 72]) for (let n = 2; n <= 9; n++) {
    let s = 0, c = 0; for (let k = 0; k < n; k++) { s += S(a + k * r); c += C(a + k * r); }
    const med = a + (n - 1) * r / 2, f = S(n * r / 2) / S(r / 2);
    assert.ok(Math.abs(s - f * S(med)) < 1e-9 && Math.abs(c - f * C(med)) < 1e-9);
  }
});

test('las cuentas a la vista de Predice, del juego y de «En el mundo»', () => {
  // Idea 1: juntas en 60° suman más; lo que baja P y lo que sube Q.
  assert.ok(S(100) + S(20) < 2 * S(60)); assert.ok(S(100) - S(60) < S(60) - S(20));
  // Idea 2: 0,59 y P más abajo en 120° y 80°; el paso 4 de Mira.
  assert.equal(Kit.formatear(S(50) - S(10)), '0,59'); assert.ok(S(120) < S(80)); assert.equal(Kit.formatear(2 * C(100) * S(20)), '−0,12');
  // Idea 3: opuestas, cero entre cero; tan 110° sí existe.
  assert.ok(Math.abs(S(20) + S(200)) < 1e-12 && Math.abs(C(20) + C(200)) < 1e-12 && def_(F.tan(110)));
  // Idea 5: las ocho canastillas (sobre las ocho cabinas de la rueda, en 22,5° + 45°·k: lector, 10 dic), 3,06 y 2,61.
  const gs = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  assert.ok(Math.abs(gs.reduce((t, g) => t + S(g), 0)) < 1e-12); assert.equal(Kit.formatear(8 * S(22.5)), '3,06'); assert.equal(Kit.formatear(gs.slice(0, 4).reduce((t, g) => t + S(g), 0)), '2,61');
  // Idea 6: 1/8 y cos 140°.
  assert.ok(cerca(C(20) * C(40) * C(80), 1 / 8)); assert.equal(Kit.formatear(C(140)), '−0,77');
  // En el mundo: 332; unos 4° en diez días de marzo; tres y seis corrientes; 1003 y 997; Viète con tres factores.
  assert.equal((330 + 334) / 2, 332); assert.ok(Math.abs(23.4 * (S(10) - S(0)) - 4) < 0.1 && 23.4 * (S(90) - S(80)) < 0.4);
  assert.ok(C(45) > C(65)); assert.equal((70 + 10) / 2, 40);
  for (let x = 0; x < 360; x += 17) { assert.ok(Math.abs(S(x) + S(x + 120) + S(x + 240)) < 1e-12); let t = 0; for (let k = 0; k < 6; k++) t += S(x + 60 * k); assert.ok(Math.abs(t) < 1e-12); }
  assert.ok(cerca(C(45) * C(22.5) * C(11.25), 1 / (8 * S(11.25)))); assert.ok(Math.abs(C(45) * C(22.5) * C(11.25) - 2 / Math.PI) < 0.01);
});

test('misiones: no están cumplidas al abrir y se cumplen donde dice su texto', () => {
  const [i1, i2, i3, i4, i5, i6] = def.ideas, L = (i, v) => i.juega.mision.logrado(v);
  for (const i of def.ideas) assert.ok(!L(i, Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]))), i.id);
  assert.ok(L(i1, { b: 210 }) && !L(i1, { b: 180 }));
  assert.ok(L(i2, { a: 90, b: 30 })); assert.ok(L(i3, { a: 70, b: 20 }) && L(i3, { a: 80, b: 10 }));
  assert.ok(L(i4, { a: 60, b: 30 })); assert.ok(L(i5, { a: 50, r: 20, n: 5 }) && !L(i5, { a: 40, r: 20, n: 5 })); assert.ok(L(i6, { x: 45, n: 2 }) && !L(i6, { x: 30, n: 3 }));
  // El juego de la idea 6 no pasa por los ángulos que dan ±1/8 con tres focos.
  for (const o of i6.juega.controles[0].opciones) assert.ok(Math.abs(Math.abs(C(o.valor) * C(2 * o.valor) * C(4 * o.valor)) - 1 / 8) > 1e-3, `${o.valor}`);
});

// ---------- Figuras ----------
const TPOS = Kit.piezas['trig-pos'];
function figuras(idea) {
  const out = [], cs = idea.juega.controles, rango = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
  const rec = (i, v) => { if (i === cs.length) { out.push([`juego ${JSON.stringify(v)}`, idea.juega.dibujo(v).datos, {}]); return; } for (const x of rango(cs[i])) rec(i + 1, Object.assign({}, v, { [cs[i].id]: x })); };
  rec(0, {});
  out.push(['predice', idea.predice.dibujo.datos, {}], ['revelar', idea.predice.revelar.datos, {}]);
  idea.mira.pasos.forEach((p, k) => out.push([`mira ${k + 1}`, idea.mira.datos, p.estado]));
  for (const t of idea.lee.tarjetas) if (t.dibujo) out.push(['lee', t.dibujo.datos, {}]);
  idea.ejemplos.forEach((e, k) => e.figura && out.push([`ejemplo ${k + 1}`, e.figura.datos, {}]));
  for (let s = 0; s < 6; s++) { const r = idea.resuelve.generar(s); if (r.dibujo) out.push([`resuelve ${s}`, r.dibujo.datos, {}]); }
  if (idea.regla.dibujo) out.push(['regla', idea.regla.dibujo.datos, {}]);
  return out;
}
// Cajas aproximadas de los textos de un SVG de la pieza (ancho por letra según su tamaño).
function cajas(svg) {
  const out = [];
  for (const m of svg.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)) {
    const a = m[1], t = m[2], x = +(/\bx="([-\d.]+)"/.exec(a) || [])[1], y = +(/\by="([-\d.]+)"/.exec(a) || [])[1], tam = +(/font-size="([\d.]+)"/.exec(a) || [, 15])[1];
    const an = /text-anchor="(\w+)"/.exec(a), w = t.length * tam * 0.6, x0 = !an || an[1] === 'start' ? x : an[1] === 'end' ? x - w : x - w / 2;
    out.push({ t, c: [x0, y - tam * 0.8, x0 + w, y + tam * 0.2] });
  }
  return out;
}
test('figuras: sin NaN, sin verde, todo dentro del lienzo y ningún rótulo encima de otro (todos los casos del juego)', () => {
  let n = 0;
  for (const idea of def.ideas) for (const [nombre, datos, estado] of figuras(idea)) {
    const svg = TPOS.dibujar(datos, estado), donde = `${idea.id} ${nombre}`;
    assert.ok(!/NaN|undefined|Infinity/.test(svg), donde);
    assert.ok(!/c-d\b|--c-d\b/.test(svg), `${donde}: verde`);
    const cs = cajas(svg), W = 320;
    for (const a of cs) assert.ok(a.c[0] >= -2 && a.c[2] <= W + 2, `${donde}: «${a.t}» se sale (${a.c.map(Math.round)})`);
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const a = cs[i].c, b = cs[j].c, pisa = a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
      assert.ok(!pisa, `${donde}: «${cs[i].t}» pisa a «${cs[j].t}»`);
    }
    n++;
  }
  assert.ok(n > 150, `${n}`);
});

test('colores de la rama: α, β, x y r en carmín; la respuesta en violeta; sin verde en los textos', () => {
  const fichas = [];
  const rec = x => { if (Array.isArray(x)) x.forEach(rec); else if (x && typeof x === 'object') { if (x.v) fichas.push(x); for (const k of Object.keys(x)) if (k !== 'v' && k !== 't' && typeof x[k] !== 'function') rec(x[k]); } };
  for (const idea of def.ideas) {
    rec([idea.lee, idea.juega.leyenda, idea.predice.pregunta, idea.mira.pasos, idea.regla, idea.ejemplos, idea.mundo]);
    for (let s = 0; s < 30; s++) { rec(idea.resuelve.generar(s)); rec(idea.ahoraTu.generar(s)); }
    for (const c of idea.juega.controles) if (c.color) assert.equal(c.color, 'c-h', `${idea.id}: control ${c.id}`);
  }
  assert.ok(fichas.length > 500);
  for (const f of fichas) {
    assert.ok(['c-h', 'c-o', 'c-i', 'c-f'].includes(f.v), `color ${f.v} en «${f.t}»`);
    if (['α', 'β', 'x', 'r'].includes(f.t)) assert.equal(f.v, 'c-h', `«${f.t}» en ${f.v}`);
  }
});

test('nada crudo en lo que se ve: sin «_», «^», «**», «undefined», decimales con punto ni «1x»', () => {
  const textos = [];
  for (const idea of def.ideas) {
    textos.push(planoSep([idea.titulo, idea.pregunta, idea.lee.tarjetas.map(t => [t.titulo, t.texto, t.ecuacion || '']), idea.juega.consigna, idea.juega.mision.texto, idea.juega.mision.bien, idea.juega.leyenda.map(l => [l.s, l.t]),
      idea.predice.pregunta, idea.predice.datos, idea.predice.opciones.map(o => [o.texto, o.siFuera || '']), idea.mira.pasos.map(p => [p.texto, p.ecuacion]), idea.regla.texto, idea.regla.ecuacion, idea.regla.condicion,
      idea.ejemplos.map(e => [e.titulo, e.enunciado, e.datos, e.alternativas || '', e.solucion.map(s => [s.texto, s.ecuacion || '']), e.respuesta]),
      idea.mundo.hecho, idea.mundo.parrafos.map(p => (Array.isArray(p) ? p.map(q => (q && q.linea) || q) : p)), idea.mundo.pregunta.texto, idea.mundo.pregunta.opciones.map(o => [o.texto, o.siFuera || '']), idea.mundo.pregunta.porque]));
    for (let s = 0; s < 120; s++) {
      const r = idea.resuelve.generar(s), c = idea.ahoraTu.generar(s);
      textos.push(planoSep([r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta, c.pregunta, c.datos, c.opciones.map(o => [o.texto, o.siFuera || '']), c.solucion.texto, c.solucion.ecuacion]));
    }
    const cs = idea.juega.controles; textos.push(planoSep(idea.juega.lectura(Object.fromEntries(cs.map(c => [c.id, c.inicio])))));
  }
  for (const g of def.glosario) textos.push(planoSep([g.def, g.simple, g.ejemplos]));
  for (const t of textos) {
    assert.ok(!/_|\^|\*\*|undefined|NaN|\[object|null/.test(t), t.slice(0, 200));
    assert.ok(!/\d\.\d/.test(t), `decimal con punto: ${(/.{20}\d\.\d.{10}/.exec(t) || [t.slice(0, 80)])[0]}`);
    assert.ok(!/(^|[^\d,])1x\b|(^|[^\d,])1π/.test(t), `coeficiente 1: ${(/.{20}(?:[^\d,])1x.{10}/.exec(t) || [''])[0]}`);
    assert.ok(!/[+−] −|− −|\+ \+/.test(t), `dos signos: ${(/.{20}[+−] −.{10}/.exec(t) || [''])[0]}`);
  }
});

test('lo previo no delata la predicción: ni el glosario, ni Lee, ni la misión, ni los Datos traen su respuesta', () => {
  for (const idea of def.ideas) {
    const ok = plano(idea.predice.opciones.find(o => o.correcta).texto);
    const antes = plano([idea.lee.tarjetas.map(t => [t.texto, t.ecuacion || '']), idea.juega.consigna, idea.juega.mision.texto, idea.juega.mision.bien, idea.juega.voz, idea.juega.leyenda.map(l => l.t), idea.predice.datos]);
    if (ok.length > 2) assert.ok(!antes.includes(ok), `${idea.id}: lo previo trae «${ok}»`);
    for (const d of idea.predice.datos) assert.ok(!/ = 2 |2 (sen|cos) \(/.test(d), `${idea.id}: los Datos de Predice traen una fórmula: «${d}»`);
  }
  const texto6 = plano(def.glosario.map(g => [g.def, g.simple, g.ejemplos])) + plano(def.ideas[5].lee.tarjetas.map(t => t.texto));
  assert.ok(!/1\/8/.test(texto6), 'el glosario o Lee traen 1/8, la respuesta de la predicción de la idea 6');
});

test('la letra correcta de los ejemplos de nivel 3 está repartida', () => {
  const cuenta = {};
  for (const idea of def.ideas) for (const e of idea.ejemplos.filter(x => x.nivel === 3)) { const l = plano(e.respuesta)[0]; cuenta[l] = (cuenta[l] || 0) + 1; }
  assert.deepEqual(Object.keys(cuenta).sort(), ['A', 'B', 'C', 'D', 'E']);
  for (const l of Object.keys(cuenta)) assert.ok(cuenta[l] >= 5 && cuenta[l] <= 7, `${l}: ${cuenta[l]}`);
});

test('prueba del curso: tt-01, tt-02, trf-01 y trf-02 no salen en «Ahora tú», «Así se resuelve» ni los ejemplos', () => {
  const p = require('../../../catalogo/pruebas/trigonometria.json');
  const items = [...(p.pares || []), ...(p.reserva || [])].filter(it => ['tt-01', 'tt-02', 'trf-01', 'trf-02'].includes(it.par));
  assert.equal(items.length, 4);
  const exprs = items.flatMap(it => ['A', 'B'].map(v => (/(?:vale|expresión|Simplifica E =) (.*?)[?,.]/.exec(it[v].enunciado) || [])[1])).map(x => x && x.trim());
  for (const e of exprs) assert.ok(e && e.length > 8, `no pude leer la expresión de un ítem: ${e}`);
  const vistos = [];
  for (const idea of def.ideas) {
    for (const e of idea.ejemplos) vistos.push(plano(e.enunciado));
    for (let s = 0; s < 600; s++) vistos.push(plano(idea.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 12; s++) vistos.push(plano(idea.resuelve.generar(s).enunciado));
  }
  for (const e of exprs) for (const v of vistos) assert.ok(!v.includes(e), `«${e}» sale en la unidad: «${v}»`);
});
void terminos; void constante;

// Fugas de forma en «Ahora tú» (la misma medida que nucleo/probar-generador.js): cada error cambia un solo rasgo de la
// correcta, y sin cuidado la correcta sería la «central», la más parecida a todas.
test('«Ahora tú»: la correcta no es la central en más del 40 % de los casos de cada nivel', () => {
  const { distancia } = require('../../../nucleo/probar-generador.js');
  for (const idea of def.ideas) for (let k = 0; k < 3; k++) {
    let n = 0, c = 0;
    for (let s = k; s < 900; s += 3) {
      const al = idea.ahoraTu.generar(s).opciones.map(o => ({ t: plano(o.texto), ok: o.correcta })), sc = al.map(a => al.reduce((t, b) => t + distancia(a.t, b.t), 0)), m = Math.min(...sc), mejores = al.filter((a, i) => sc[i] === m);
      n++; if (mejores.length === 1 && mejores[0].ok) c++;
    }
    assert.ok(c / n <= 0.4, `${idea.id} nivel ${k + 1}: central ${Math.round(100 * c / n)} %`);
  }
});

// Auditoría (10 dic): la explicación de cada alternativa incorrecta de estos ejemplos dice el error que de verdad da su
// valor (antes, «multiplica cos 30° por cos 10°» daba 2 sen 40° cos 30° cos 10° y no la alternativa D; «pierde un signo»,
// «cancela el factor de 3x» y «suma los términos con 6x» no llevaban a su alternativa).
test('ejemplos de nivel 3: cada error explicado da su alternativa (auditoría)', () => {
  const ej = (id, n) => def.ideas.find(x => x.id === id).ejemplos[n - 1];
  const sol = e => e.solucion.map(p => plano(p.texto)).join(' ');
  // flechas-rombo 12, D: cos 30° + cos 10° escrito como 2 cos 30° cos 10°.
  let e = ej('flechas-rombo', 12);
  assert.ok(cerca(valor(e.alternativas[3]), 2 * S(40) * (2 * C(30) * C(10)), 1e-9));
  assert.match(sol(e), /D escribe cos 30° \+ cos 10° como 2 cos 30° cos 10°/);
  // restas-producto 15, B: el menos olvidado en las dos restas de cosenos.
  e = ej('restas-producto', 15);
  assert.ok(equivalentes('2 sen(4x) sen(−3x) + 2 sen 4x sen x', e.alternativas[1]));
  assert.match(sol(e), /B olvida el menos de la fórmula en las dos restas de cosenos/);
  // restas-producto 11, C: sen 30° tomado como 1.
  e = ej('restas-producto', 11);
  assert.ok(cerca(valor(e.alternativas[2]), -2 * 1 * S(-20), 1e-9));
  // cocientes 12, C: conserva el menos e invierte la fracción.
  e = ej('cocientes', 12);
  assert.ok(equivalentes('−(sen 3x) / (cos 3x)', e.alternativas[2]));
  // producto-suma 11, C: suma los dos productos.
  e = ej('producto-suma', 11);
  assert.ok(equivalentes('2 cos 5x cos x + 2 cos 4x cos 2x', e.alternativas[2]));
  assert.match(sol(e), /C suma los dos productos en vez de restarlos/);
  // doblar-y-doblar 14, B: el último coseno sin juntar.
  e = ej('doblar-y-doblar', 14);
  assert.ok(cerca(valor(e.alternativas[1]), S(5) * C(5) * C(10) * C(20), 1e-9));
});

// Auditoría (10 dic): los Datos de los dos primeros ejemplos de la idea 6 eran la respuesta («cos x · cos 2x =
// sen 4x / (4 sen x)» para simplificar cos x · cos 2x), y el glosario de «cero entre cero» traía el caso de la Predice
// de la idea 3 (P en 20° y Q en 200°) con su respuesta («no existe»).
test('ni los Datos de un ejemplo ni el glosario traen la respuesta (auditoría)', () => {
  for (const id of ['flechas-rombo', 'restas-producto', 'cocientes', 'producto-suma', 'cadena-flechas', 'doblar-y-doblar']) {
    def.ideas.find(x => x.id === id).ejemplos.forEach((e, k) => {
      const r = plano(e.respuesta).replace(/^E = /, '').replace(/\s/g, '');
      for (const d of e.datos || []) {
        const lados = plano(d).replace(/,? si .*$/, '').replace(/\.$/, '').split(' = ');
        if (lados.length === 2 && r.length > 3) assert.notEqual(lados[1].replace(/\s/g, ''), r, `${id} ejemplo ${k + 1}: el dato «${plano(d)}» es la respuesta`);
      }
    });
  }
  const g = def.glosario.find(t => t.termino === 'cero entre cero');
  assert.ok(!g.ejemplos.some(t => /20° y Q en 200°|200°/.test(t)), 'el glosario trae el caso de la Predice de la idea 3');
});

// Auditoría (10 dic): E es también la expresión (tabla de letras); la alternativa E se nombra como «la alternativa E»,
// y la respuesta no dice «E: E = …».
test('la alternativa E no se confunde con la expresión E (auditoría)', () => {
  for (const idea of def.ideas) idea.ejemplos.forEach((e, k) => {
    const t = e.solucion.map(p => plano(p.texto)).join(' ');
    assert.ok(!/(^|\. )E (?!=|no existe|existe|es )/.test(t), `${idea.id} ejemplo ${k + 1}: «E …» sin decir que es la alternativa`);
    assert.ok(!/^E: E =/.test(plano(e.respuesta)), `${idea.id} ejemplo ${k + 1}: «E: E =»`);
  });
});

// Lector en frío, ronda 1 (10 dic): cada arreglo con su prueba.
test('correcciones del lector en frío, ronda 1', () => {
  const idea = id => def.ideas.find(x => x.id === id);
  // La regla de cocientes no dice que todo denominador cero es cero entre cero (α = 100°, β = 80°: arriba 1,97, abajo 0).
  assert.match(plano(idea('cocientes').regla.texto), /un número entre cero/);
  assert.ok(Math.abs(C(100) + C(80)) < 1e-12 && S(100) + S(80) > 1.9);
  // En las sumas con paso constante el último ángulo es u, no β (β es el segundo ángulo en las ideas 1 a 4).
  const t5 = [plano(idea('cadena-flechas').regla.ecuacion), plano(idea('cadena-flechas').regla.texto),
    ...idea('cadena-flechas').ejemplos.flatMap(e => [plano(e.enunciado), ...(e.datos || []).map(plano)])].join(' ');
  assert.ok(!/β/.test(t5), 'β en la idea 5'); assert.match(t5, /sen u/); assert.ok(def.letras.u);
  // Las ocho canastillas de la Predice 5 caen sobre las ocho cabinas de la rueda (22,5° + 45°·k).
  const P5 = idea('cadena-flechas').predice;
  for (const p of P5.dibujo.datos.puntos.filter(q => q.x !== 0 || q.y !== 0)) {
    const g = (Math.atan2(p.y, p.x) * 180 / Math.PI + 360) % 360;
    assert.ok(Math.abs(((g - 22.5) % 45 + 45) % 45) < 1e-6 || Math.abs(((g - 22.5) % 45 + 45) % 45 - 45) < 1e-6, `${g}`);
  }
  // Lee de la idea 2 y el juego de la idea 1: α y β van junto a su punto, sin arcos que caigan en otro lado.
  const lee2 = idea('restas-producto').lee.tarjetas[0].dibujo.datos;
  assert.deepEqual(lee2.arcos, []); assert.deepEqual(lee2.puntos.slice(0, 2).map(p => p.rotulo), ['P: α', 'Q: β']);
  const j1 = idea('flechas-rombo').juega.dibujo({ b: 90 }).datos;
  assert.deepEqual(j1.arcos, []); assert.deepEqual(j1.puntos.slice(0, 2).map(p => p.rotulo), ['P: α', 'Q: β']);
  // Mira y regla de la idea 2: la ventana deja ver la rueda entera.
  const v = idea('restas-producto').mira.datos.ventana;
  assert.ok(v.x[0] <= -1.1 && v.x[1] >= 1.1 && v.y[0] <= -1.1 && v.y[1] >= 1.1, JSON.stringify(v));
  // Juego de cocientes: M va a la izquierda de su punto, lejos del rótulo de Q; la misión dice qué división.
  const j3 = idea('cocientes').juega.dibujo({ a: 50, b: 20 }).datos;
  assert.equal(j3.puntos.find(p => p.rotulo === 'M').lado, 'o');
  assert.match(plano(idea('cocientes').juega.mision.texto), /alturas ÷ avances/);
});
