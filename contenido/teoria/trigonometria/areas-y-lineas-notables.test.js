// Prueba propia de «Áreas y líneas notables con trigonometría» (Etapa 18, 22 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión que integra);
//   - las cuentas se rehacen con un juez propio (plantillas/trig-areas/juez.js) que no usa la unidad ni sus fórmulas: arma
//     cada figura con coordenadas y la mide (cordón para áreas, corte de bisectrices o mediatrices para los centros,
//     distancia a una recta para radios y alturas), con la convención del examen para 37° y 53° (triángulo 3-4-5);
//   - «Ahora tú» en 400 semillas por idea: el juez lee la pregunta como texto y acepta una sola opción, la correcta;
//   - «Así se resuelve»: la respuesta de cada caso sale de su enunciado, medida con el juez;
//   - los 75 ejemplos: la respuesta (o, en nivel 3, la única alternativa que calza) sale de su enunciado, medido aparte;
//   - las cuentas a la vista de Predice, Mira, «En el mundo» y la misión;
//   - colores de la rama (sin verde fuera del laboratorio), figuras sin rótulos encimados en todos los estados,
//     el laboratorio intacto y los ítems de la prueba del curso fuera de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./areas-y-lineas-notables.js');
const Teoria = require('../../../nucleo/teoria.js');
const TA = require('../../../nucleo/kit/piezas/trig-area.js');
const J = require('../../../plantillas/trig-areas/juez.js');
const { juez, valor, plano, porLados, porLAL, area, cordon, angulo, incentro, circuncentro, exincentroA, pieBis, dist, aRecta, senG, cosG } = J;

const idea = id => def.ideas.find(i => i.id === id);
const casi = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const angulos = t => [...plano(t).matchAll(/(\d+)°/g)].map(m => +m[1]).sort((x, y) => x - y);
const tanMitad = (T, V, P, Q) => Math.tan(angulo(T[V], T[P], T[Q]) / 2 * Math.PI / 180);
const busca = (f, meta, lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < meta) lo = m; else hi = m; } return lo; };
const maxEn = (f, lo, hi) => { let m = -Infinity; for (let x = lo; x <= hi; x += (hi - lo) / 20000) m = Math.max(m, f(x)); return m; };

test('pasa el validador con calidad 2 simulada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('«Ahora tú»: en 400 semillas por idea, el juez lee la pregunta y acepta una sola opción, la correcta', () => {
  for (const i of def.ideas) {
    const tipos = new Set();
    for (let s = 0; s < 400; s++) {
      const c = i.ahoraTu.generar(s), p = plano(c.pregunta), j = juez(p);
      assert.ok(j, `${i.id} ${s}: el juez no lee «${p}»`);
      const buenas = c.opciones.filter(o => j(o.texto));
      assert.equal(buenas.length, 1, `${i.id} ${s}: «${p}» → ${c.opciones.map(o => o.texto).join(' | ')}`);
      assert.ok(buenas[0].correcta, `${i.id} ${s}: la que calza no es la marcada`);
      assert.ok(c.opciones.length >= 4);
      tipos.add(c._p.tipo);
    }
    assert.equal(tipos.size, 3, `${i.id}: tres tipos`);
  }
});

// ---------- «Así se resuelve»: cada respuesta, medida aparte ----------
const RESUELVE = {
  'area-dos-lados': ([S, b, A]) => S / area(porLAL(b, 1, A)),
  'heron-semiangulos': ([a, b, c]) => area(porLados(a, b, c)),
  'area-y-radios': ([a, b, c]) => { const T = porLados(a, b, c); return [aRecta(incentro(T), T.B, T.C), dist(circuncentro(T), T.A)]; },
  cevianas: ([b, c, A]) => { const T = porLAL(b, c, A); return dist(pieBis(T), T.A); },
  'area-cuadrilatero': ([d1, d2, t]) => cordon([[-0.3 * d1, 0], [0.4 * d2 * cosG(t), 0.4 * d2 * senG(t)], [0.7 * d1, 0], [-0.6 * d2 * cosG(t), -0.6 * d2 * senG(t)]]),
};
test('«Así se resuelve»: la respuesta de cada caso sale de su enunciado, medida con coordenadas', () => {
  for (const i of def.ideas) {
    for (let s = 0; s < 12; s++) {
      const r = i.resuelve.generar(s), enun = plano(r.enunciado), ns = (enun.match(/\d+/g) || []).map(Number), resp = plano(r.respuesta);
      assert.ok(r.pasos.length >= 3 && r.pasos.length <= 6);
      let datos;
      if (i.id === 'area-dos-lados') datos = [+/área del terreno es (\d+)/.exec(enun)[1], +/Uno mide (\d+)/.exec(enun)[1], +/ángulo de (\d+)°/.exec(enun)[1]];
      else if (i.id === 'cevianas') datos = [+/AC = (\d+)/.exec(enun)[1], +/AB = (\d+)/.exec(enun)[1], +/mide (\d+)°/.exec(enun)[1]];
      else datos = ns.slice(0, 3);
      const v = RESUELVE[i.id](datos);
      if (Array.isArray(v)) {
        const [rv, Rv] = [...resp.matchAll(/= ([^ ]+) cm/g)].map(m => valor(m[1]));
        assert.ok(casi(rv, v[0]) && casi(Rv, v[1]), `${i.id} ${s}: «${resp}» y r = ${v[0]}, R = ${v[1]}`);
      } else assert.ok(Math.abs(valor(resp) - v) < (/,\d\d/.test(resp) && !/√/.test(resp) ? 0.006 : 1e-6 * Math.max(1, v)), `${i.id} ${s}: «${resp}» y medido ${v}`);
    }
  }
});

// ---------- Ejemplos: lo que pide cada enunciado, medido aparte ----------
// Cada función devuelve el valor (o la lista de ángulos) que el enunciado pide.
const E = {
  'area-dos-lados': [
    () => area(porLAL(10, 7, 30)), () => area(porLAL(8, 9, 150)), () => area(porLAL(15, 10, 53)), () => area(porLAL(6, 6, 60)), () => area(porLAL(12, 7, 90)),
    () => 20 / area(porLAL(8, 1, 30)),
    () => { const out = []; for (let g = 1; g < 180; g++) if (casi(area(porLAL(10, 6, g)), 15)) out.push(g); return out; },
    () => area(porLados(8, 8, 8)), () => 2 * area(porLAL(10, 6, 37)),
    () => { const T = porLAL(10, 12, 127); return 2 * area(T) / 10; },
    () => area(porLAL(12, 8, 60)),
    () => area(porLAL(8, 5, 180 - 120)),
    () => { const A = [Math.sqrt(64 - 36), 6], T = { A, B: [0, 0], C: [10, 0] }; return Math.sin(angulo(T.B, T.C, T.A) * Math.PI / 180); },
    () => maxEn(g => area(porLAL(8, 6, g)), 1, 179),
    () => area(porLAL(2, 2, 150)) / area(porLAL(1, 1, 30)),
  ],
  'heron-semiangulos': [
    () => area(porLados(17, 9, 10)), () => area(porLados(10, 13, 13)), () => area(porLados(6, 6, 6)), () => porLados(11, 4, 6), () => area(porLados(20, 7, 15)),
    () => { const T = porLados(6, 5, 5); return Math.sin(angulo(T.A, T.B, T.C) / 2 * Math.PI / 180); },
    () => { const T = porLados(17, 15, 8); return aRecta(T.A, T.B, T.C); },
    () => busca(x => area(porLados(6, x, x)), 12, 3.0001, 50),
    () => tanMitad(porLados(21, 10, 17), 'A', 'B', 'C'),
    () => area(porLados(11, 6, 9)),
    () => area(porLados(48 - 10 - 17, 10, 17)),
    () => area(porLados(3, 4, 5)),
    () => { const T = porLados(5, 6, 7); return Math.cos(angulo(T.C, T.A, T.B) / 2 * Math.PI / 180); },
    () => maxEn(b => area(porLados(4, b, 8 - b)), 2.0001, 5.9999),
    () => { const T = porLados(9, 11, 10); assert.ok(casi(tanMitad(T, 'A', 'B', 'C') * tanMitad(T, 'B', 'A', 'C'), 1 / 3)); return 10; },
  ],
  'area-y-radios': [
    () => { const T = porLados(10, 8, 6); return aRecta(incentro(T), T.B, T.C); },
    () => { const T = porLados(10, 8, 6); return dist(circuncentro(T), T.A); },
    () => { const T = porLados(13, 12, 5); return aRecta(incentro(T), T.B, T.C); },
    () => { const T = porLados(15, 12, 9); assert.ok(casi(aRecta(incentro(T), T.B, T.C), 3)); return area(T); },
    () => { const T = porLados(6, 5, 5); assert.ok(casi(dist(circuncentro(T), T.A), 25 / 8)); return area(T); },
    () => { const T = porLados(10, 8, 6); return aRecta(exincentroA(T), T.B, T.C); },
    () => { const T = porLados(6, 6, 6); return [aRecta(incentro(T), T.B, T.C), dist(circuncentro(T), T.A)]; },
    () => { const x = busca(c => area(porLados(c, 5, 12)), 30, 7.0001, 13); const T = porLados(x, 5, 12); assert.ok(casi(dist(circuncentro(T), T.A), 6.5, 1e-5)); return x; },
    () => { const T = porLados(17, 15, 8); return aRecta(incentro(T), T.B, T.C); },
    () => { const k = porLAL(1, 1, 30), s = 10 / dist(k.B, k.C), U = { A: [0, 0], B: [s * k.B[0], s * k.B[1]], C: [s, 0] }; return dist(circuncentro(U), U.A); },
    () => { const T = porLados(15, 12, 9); return 2 * aRecta(incentro(T), T.B, T.C); },
    () => { const T = porLados(29, 21, 20); return dist(circuncentro(T), T.A) + aRecta(incentro(T), T.B, T.C); },
    () => { const T = porLados(15, 8, 17); assert.ok(casi(aRecta(incentro(T), T.B, T.C), 3) && casi(aRecta(exincentroA(T), T.B, T.C), 12)); return 20; },
    () => { const T = porLados(17, 9, 10); return dist(circuncentro(T), T.A) - aRecta(incentro(T), T.B, T.C); },
    () => { const T = porLados(12, 12, 12); return aRecta(incentro(T), T.B, T.C); },
  ],
  cevianas: [
    () => { const T = porLados(10, 9, 6); return dist(pieBis(T), T.B); },
    () => 15,
    () => { const A = [3, 6]; assert.ok(casi(cordon([A, [0, 0], [8, 0]]), 24)); return cordon([A, [0, 0], [2, 0]]); },
    () => { const T = porLAL(6, 3, 90); return dist(pieBis(T), T.A); },
    () => dist([4 * cosG(60), 4 * senG(60)], [3, 0]),
    () => { const T = porLAL(6, 3, 120); return dist(pieBis(T), T.A); },
    () => { const g = busca(x => area(porLAL(12, 8, x)), 20, 1, 90), T = porLAL(12, 8, g), D = pieBis(T); return cordon([T.A, T.B, D]); },
    () => dist([3 * cosG(120), 3 * senG(120)], [5, 0]),
    () => 16 * 12 / 32,
    () => { const T = porLados(8, 5, 7); return dist(T.A, [4, 0]); },
    () => { const T = porLAL(10, 6, 120); return dist(pieBis(T), T.A); },
    () => { const T = porLados(8, 10, 6); assert.ok(casi(dist(pieBis(T), T.B), 3)); return 10; },
    () => { const A = [1, 30], abd = cordon([A, [0, 0], [2, 0]]), adc = cordon([A, [2, 0], [3, 0]]); assert.ok(casi(abd - adc, 15)); return cordon([A, [0, 0], [3, 0]]); },
    () => { const T = porLados(8, 13, 7); return dist(T.A, [4, 0]); },
    () => busca(c => { const T = porLAL(12, c, 90); return dist(pieBis(T), T.A); }, 4 * Math.SQRT2, 0.5, 11.9),
  ],
  'area-cuadrilatero': [
    () => cordon([[-4, 0], [0, 3], [4, 0], [0, -3]]),
    () => cordon([[-5, 0], [4 * cosG(30), 4 * senG(30)], [7, 0], [-6 * cosG(30), -6 * senG(30)]]),
    () => cordon([[-8, 0], [6 * cosG(53), 6 * senG(53)], [12, 0], [-9 * cosG(53), -9 * senG(53)]]),
    () => cordon([[-6, 0], [5 * cosG(150), 5 * senG(150)], [8, 0], [-5 * cosG(150), -5 * senG(150)]]),
    () => cordon([[0, 0], [10 / Math.SQRT2, 0], [10 / Math.SQRT2, 10 / Math.SQRT2], [0, 10 / Math.SQRT2]]),
    () => busca(d2 => cordon([[-6, 0], [d2 / 2 * cosG(30), d2 / 2 * senG(30)], [6, 0], [-d2 / 2 * cosG(30), -d2 / 2 * senG(30)]]), 48, 0, 100),
    () => { const out = []; for (let g = 1; g < 180; g++) if (casi(cordon([[-5, 0], [4 * cosG(g), 4 * senG(g)], [5, 0], [-4 * cosG(g), -4 * senG(g)]]), 20)) out.push(g); return out; },
    () => cordon([[-5, 0], [5 * cosG(60), 5 * senG(60)], [5, 0], [-5 * cosG(60), -5 * senG(60)]]),
    () => cordon([[0, 0], [6 * cosG(30), 6 * senG(30)], [10, 0], [0, -8]]),
    () => maxEn(g => cordon([[-4.5, 0], [6 * cosG(g), 6 * senG(g)], [4.5, 0], [-6 * cosG(g), -6 * senG(g)]]), 1, 179),
    () => { const d2 = busca(x => cordon([[-8, 0], [0, x / 2], [8, 0], [0, -x / 2]]), 96, 0, 100); return dist([8, 0], [0, d2 / 2]); },
    () => { const out = []; for (let g = 1; g < 180; g++) if (casi(cordon([[-5, 0], [7 * cosG(g), 7 * senG(g)], [5, 0], [-7 * cosG(g), -7 * senG(g)]]), 35 * Math.sqrt(3))) out.push(g); return out; },
    () => cordon([[0, 0], [8 * cosG(37), 8 * senG(37)], [10, 0], [0, -5]]),
    () => Math.sin(angulo([4, 3], [8, 6], [0, 6]) * Math.PI / 180),
    () => maxEn(g => cordon([[-3, 0], [4 * cosG(g), 4 * senG(g)], [3, 0], [-4 * cosG(g), -4 * senG(g)]]), 1, 179),
  ],
};
test('ejemplos: 15 por idea; cada respuesta sale de su enunciado, medido aparte; en nivel 3 una sola alternativa calza', () => {
  let n = 0;
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    i.ejemplos.forEach((e, k) => {
      const clave = `${i.id}#${k + 1}`, resp = plano(e.respuesta), v = E[i.id][k]();
      n++;
      assert.equal(e.nivel, k < 5 ? 1 : k < 10 ? 2 : 3, clave);
      const calza = t => (Array.isArray(v) ? angulos(t).join() === v.join() : v === null ? /^No/.test(t)
        : Math.abs(valor(t) - v) <= (/\d,\d\d/.test(t) && !/[√/]/.test(t) ? 0.006 : 1e-6 * Math.max(1, Math.abs(v))));
      if (Array.isArray(v) && typeof v[0] === 'number' && i.id === 'area-y-radios') { // dos radios
        const vs = [...resp.matchAll(/= ([^ ]+) cm/g)].map(m => valor(m[1]));
        assert.ok(vs.length === 2 && casi(vs[0], v[0]) && casi(vs[1], v[1]), `${clave}: «${resp}»`);
        return;
      }
      assert.ok(calza(resp), `${clave}: «${resp}» y medido ${v}`);
      if (e.alternativas) {
        const buenas = e.alternativas.map((a, j) => (calza(a) ? j : -1)).filter(j => j >= 0);
        assert.equal(buenas.length, 1, `${clave}: ${buenas.length} alternativas calzan`);
        const sol = e.solucion.map(s => plano(s.texto)).join(' ');
        e.alternativas.forEach((a, j) => { if (j !== buenas[0]) assert.ok(sol.toLowerCase().includes(a.replace(/ (cm|m|dm)²?$/, '').toLowerCase()), `${clave}: el resuelto no nombra «${a}»`); });
      }
    });
  }
  assert.equal(n, 75);
});

test('cuentas a la vista: Predice, Mira, «En el mundo» y las misiones', () => {
  // Idea 1: laptop de 24 y 20 cm; 40° y 140° dan la misma altura, unos 12,86 cm; el área a 140°, unos 154,3 cm².
  const h40 = 20 * Math.sin(40 * Math.PI / 180), h140 = 20 * Math.sin(140 * Math.PI / 180);
  assert.ok(casi(h40, h140) && Math.abs(h40 - 12.86) < 0.005 && Math.abs(area(porLAL(24, 20, 140)) - 154.3) < 0.05);
  let mejor = 0, gMejor = 0; for (let g = 25; g <= 150; g += 25) { const a = area(porLAL(24, 20, g)); if (a > mejor) { mejor = a; gMejor = g; } }
  assert.equal(gMejor, 100);
  const m1 = idea('area-dos-lados').juega.mision.logrado;
  assert.ok(m1({ A: 100 }) && !m1({ A: 75 }) && !m1({ A: 125 }));
  // Idea 2: 7 + 8 = 15 no cierra; 13-14-15: área 84, altura 12 sobre 14 (pie a 5 de B), cos(A/2) = 7/√65.
  assert.equal(porLados(15, 7, 8), null);
  const T = porLados(14, 15, 13);
  assert.ok(casi(area(T), 84) && casi(T.A[0], 5) && casi(T.A[1], 12) && casi(Math.cos(angulo(T.A, T.B, T.C) / 2 * Math.PI / 180), 7 / Math.sqrt(65)));
  const m2 = idea('heron-semiangulos').juega.mision.logrado;
  for (let a = 5; a <= 9; a++) for (let b = 5; b <= 9; b++) for (let c = 5; c <= 9; c++) assert.equal(m2({ a, b, c }), casi(area(porLados(a, b, c)), 12), `${a},${b},${c}`);
  // Idea 3: piletas de radio 4 y 3; R = 65/8; rₐ = 12; el mundo: R = 5, diámetro 10.
  const P2 = porLados(25, 24, 7);
  assert.ok(casi(area(P2), 84) && casi(aRecta(incentro(T), T.B, T.C), 4) && casi(aRecta(incentro(P2), P2.B, P2.C), 3));
  assert.ok(casi(dist(circuncentro(T), T.A), 65 / 8) && casi(aRecta(exincentroA(T), T.B, T.C), 12));
  assert.ok(casi(incentro(T)[0], 6) && casi(incentro(T)[1], 4) && casi(circuncentro(T)[1], 4.125) && casi(exincentroA(T)[1], -12));
  const T6 = porLados(10, 8, 6); assert.ok(casi(2 * dist(circuncentro(T6), T6.A), 10));
  const m3 = idea('area-y-radios').juega.mision.logrado;
  for (let a = 6; a <= 10; a++) for (let b = 6; b <= 10; b++) for (let c = 6; c <= 10; c++) { const U = porLados(a, b, c); assert.equal(m3({ a, b, c }), casi(aRecta(incentro(U), U.B, U.C), 2), `${a},${b},${c}`); }
  // Idea 4: chacra 5, 8, 7 con A = 60°; pie de la bisectriz a 35/13 de B; bisectriz 40√3/13; mediana √32,25.
  const C4 = porLados(7, 8, 5);
  assert.ok(casi(angulo(C4.A, C4.B, C4.C), 60) && casi(dist(pieBis(C4), C4.B), 35 / 13) && casi(dist(pieBis(C4), C4.A), 40 * Math.sqrt(3) / 13));
  assert.ok(casi(dist(C4.A, [3.5, 0]) ** 2, 32.25) && casi(Math.cos(angulo(C4.B, C4.C, C4.A) * Math.PI / 180), 1 / 7));
  assert.ok(casi(cordon([C4.A, C4.B, [3.5, 0]]), cordon([C4.A, [3.5, 0], C4.C])));
  // Idea 5: varillas 60 y 40; a 60° el área es 600√3 con el amarre en cualquier lado; 600 cm² con 30° o 150°.
  const k = (e1, e2, t) => cordon([[-e1, 0], [e2 * cosG(t), e2 * senG(t)], [60 - e1, 0], [-(40 - e2) * cosG(t), -(40 - e2) * senG(t)]]);
  assert.ok(casi(k(25, 25, 60), 600 * Math.sqrt(3)) && casi(k(10, 25, 60), k(25, 25, 60)));
  const m5 = idea('area-cuadrilatero').juega.mision.logrado;
  for (let t = 30; t <= 150; t += 15) assert.equal(m5({ t }), casi(k(25, 25, t), 600), `${t}`);
  // «En el mundo» de la idea 2: 7, 8, 9 da 720 bajo la raíz; 5, 5, 6 da 144.
  assert.ok(casi(area(porLados(7, 8, 9)) ** 2, 720) && casi(area(porLados(6, 5, 5)) ** 2, 144));
  assert.ok(casi(area(porLAL(40, 50, 90)), 1000));
});

test('colores de la rama: sin verde fuera del laboratorio; la respuesta con el color de su magnitud', () => {
  const sinLab = JSON.stringify(def.ideas, (k, v) => (typeof v === 'function' ? String(v) : v));
  assert.ok(!/c-d\b|var\(--c-d\)|color: 'd'/.test(sinLab), 'aparece el verde en la teoría');
  const fuente = require('fs').readFileSync(require.resolve('./areas-y-lineas-notables.js'), 'utf8');
  const teoria = fuente.slice(0, fuente.indexOf('function laboratorioViejo'));
  assert.ok(!/'c-d'|color: 'd'/.test(teoria));
});

test('figuras: ningún rótulo encima de otro ni fuera del lienzo, en todos los estados', () => {
  const ver = (donde, datos, estado = {}) => {
    const svg = TA.dibujar(datos, estado);
    assert.deepEqual(TA.choques(svg), [], `${donde}: rótulos encimados`);
    assert.deepEqual(TA.dentro(svg), [], `${donde}: fuera del lienzo`);
  };
  for (const i of def.ideas) {
    const j = i.juega, ctr = j.controles;
    const rec = (k, val) => { if (k === ctr.length) { const d = j.dibujo(val); return ver(`${i.id} juega ${JSON.stringify(val)}`, d.datos, d.estado); }
      const c = ctr[k]; for (let v = c.min; v <= c.max + 1e-9; v += c.paso) rec(k + 1, Object.assign({}, val, { [c.id]: +v.toFixed(6) })); };
    rec(0, {});
    i.lee.tarjetas.forEach((t, k) => t.dibujo && ver(`${i.id} lee ${k}`, t.dibujo.datos));
    ver(`${i.id} predice`, i.predice.dibujo.datos); ver(`${i.id} revelar`, i.predice.revelar.datos);
    i.mira.pasos.forEach((p, k) => ver(`${i.id} mira ${k + 1}`, i.mira.datos, p.estado));
    i.ejemplos.forEach((e, k) => e.figura && ver(`${i.id} ejemplo ${k + 1}`, e.figura.datos, e.figura.estado));
  }
});

test('el laboratorio se conserva: las tres mesas, sus ids y su agrupación por idea', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['lados-y-angulo', 'heron-sin-cierre', 'bisectriz-o-mediana']);
  assert.deepEqual(def.laboratorioIdeas, { 'lados-y-angulo': ['area-dos-lados'], 'heron-sin-cierre': ['heron-semiangulos'], 'bisectriz-o-mediana': ['cevianas'] });
  assert.deepEqual(def.ideas.map(i => i.id), ['area-dos-lados', 'heron-semiangulos', 'area-y-radios', 'cevianas', 'area-cuadrilatero']);
  assert.equal(def.calidad, 2, 'calidad 2: la marcó la sesión que integró (23 dic), tras la auditoría y el lector en frío');
});

test('los ítems de la prueba del curso (arl-01, arl-02) no salen en la unidad', () => {
  const P = require('../../../catalogo/pruebas/trigonometria.json');
  const items = [...(P.pares || []), ...(P.reserva || [])].filter(x => /^arl-/.test(x.par));
  assert.equal(items.length, 2, 'arl-01 y arl-02 en la reserva');
  // Firma de un ítem: sus números en orden. Ningún texto de la unidad trae los mismos números.
  const firma = t => (plano(t).match(/\d+/g) || []).join(',');
  const firmas = new Set(items.flatMap(x => ['A', 'B'].map(f => firma(x[f].enunciado))));
  const ver = (t, donde) => assert.ok(!firmas.has(firma(t)), `${donde}: «${plano(t)}» usa los datos de un ítem de la prueba`);
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => ver(e.enunciado, `${i.id} ejemplo ${k + 1}`));
    for (let s = 0; s < 400; s++) ver(i.ahoraTu.generar(s).pregunta, `${i.id} ahora tú ${s}`);
    for (let s = 0; s < 12; s++) ver(i.resuelve.generar(s).enunciado, `${i.id} resuelve ${s}`);
  }
  // Los triángulos de arl-02 (11, 25, 30 y 17, 25, 28) no salen en la unidad con ningún orden.
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const q = plano(i.ahoraTu.generar(s).pregunta), ns = (q.match(/\d+/g) || []).map(Number).sort((a, b) => a - b).join();
    assert.ok(!['11,25,30', '17,25,28'].includes(ns), `${i.id} ahora tú ${s}: «${q}»`);
  }
});

// Cierre (23 dic, auditoría y lector en frío): en el cuadrilátero, la medida de cada diagonal no toca ningún lado ni la
// otra diagonal (antes «12 m» quedaba sobre LN y «10 m» cruzado por KL, y se leían como lados). Se mide en px con la
// caja de cada texto del SVG y los segmentos de la figura llevados a la misma escala.
test('cuadrilátero: los rótulos de las diagonales no tocan ninguna línea', () => {
  const tocan = (datos, donde) => {
    const svg = TA.dibujar(datos, {}), g = TA.geometria(datos);
    const meds = new Set((datos.rotulos || []).filter(r => r.color === 'i').map(r => r.texto));
    for (const b of TA.cajas(svg).filter(c => meds.has(c.texto))) for (const s of datos.segmentos || []) {
      if (s.desde !== undefined || s.hasta !== undefined) continue;
      const P = [g.X(s.de[0]), g.Y(s.de[1])], Q = [g.X(s.a[0]), g.Y(s.a[1])];
      for (let i = 0; i <= 200; i++) {
        const x = P[0] + (Q[0] - P[0]) * i / 200, y = P[1] + (Q[1] - P[1]) * i / 200;
        assert.ok(!(x > b.x0 + 1 && x < b.x1 - 1 && y > b.y0 + 1 && y < b.y1 - 1), `${donde}: «${b.texto}» toca una línea`);
      }
    }
  };
  const cu = idea('area-cuadrilatero');
  cu.ejemplos.forEach((e, k) => { const d = e.figura && e.figura.datos; if (d && d.segmentos) tocan(d, `ejemplo ${k + 1}`); });
  for (let t = cu.juega.controles[0].min; t <= cu.juega.controles[0].max; t += cu.juega.controles[0].paso) tocan(cu.juega.dibujo({ t }).datos, `juego ${t}°`);
});

test('cierre: los ejemplos de nivel 3 de cevianas no repiten los de nivel 1 y 2, y 37° y 53° dicen de dónde salen', () => {
  const ce = idea('cevianas').ejemplos, firma = e => plano(e.enunciado).replace(/\s+/g, ' ');
  const bajos = new Set(ce.filter(e => e.nivel < 3).map(e => plano(e.respuesta)));
  for (const e of ce.filter(e => e.nivel === 3).slice(2)) assert.ok(!bajos.has(plano(e.respuesta)), `«${firma(e)}» repite la respuesta de un nivel bajo`);
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const d = (e.datos || []).map(plano).join(' | ');
    if (/(37|53)°/.test(d)) assert.ok(/3-4-5/.test(d), `${i.id}: «${firma(e)}» da 37° o 53° sin decir que salen del 3-4-5`);
    assert.ok(!/sen \d+° = sen \d+°/.test(d), `${i.id}: «${firma(e)}» trae la reducción ya hecha en Datos`);
  }
  assert.ok(!/uno de sus ángulos/.test(plano(idea('area-cuadrilatero').ejemplos[3].enunciado)));
});

// ---- Segunda auditoría (23 dic) ----
test('segunda auditoría: todo reto del laboratorio se puede lograr desde donde abre la mesa, y ninguno abre logrado', () => {
  for (const m of def.laboratorio) {
    const ctr = m.controles, ini = Object.fromEntries(ctr.map(c => [c.id, c.inicio])), todos = [];
    const rec = (k, val) => { if (k === ctr.length) return todos.push(val);
      const c = ctr[k]; for (let v = c.min; v <= c.max + 1e-9; v += c.paso) rec(k + 1, Object.assign({}, val, { [c.id]: +v.toFixed(6) })); };
    rec(0, {});
    m.invitaciones.forEach((r, k) => {
      if (r.logrado.length >= 2) return; // los de «guarda dos casos» se miden aparte
      assert.ok(!r.logrado(ini, []), `${m.id} reto ${k + 1}: abre ya logrado`);
      assert.ok(todos.some(v => r.logrado(v, [])), `${m.id} reto ${k + 1}: ninguna posición lo logra`);
    });
  }
  // El pie de la bisectriz se alcanza con cualquier b, sin tener que cambiarlo (antes solo con b = 5 u 11).
  const m3 = def.laboratorio.find(m => m.id === 'bisectriz-o-mediana'), reto = m3.invitaciones.find(r => /pie de la bisectriz/.test(r.texto));
  const cb = m3.controles.find(c => c.id === 'b'), cm = m3.controles.find(c => c.id === 'm');
  for (let b = cb.min; b <= cb.max + 1e-9; b += cb.paso) {
    const ok = []; for (let m = cm.min; m <= cm.max + 1e-9; m += cm.paso) if (reto.logrado({ b, m }, [])) ok.push(m);
    assert.ok(ok.length >= 1 && ok.length <= 2, `b = ${b}: el pie de la bisectriz se logra en ${ok.length} marcas`);
    for (const m of ok) assert.ok(Math.abs(m - 8 * 5 / (5 + b)) <= 0.125 + 1e-9);
  }
});

test('segunda auditoría: los Datos de un ejemplo no traen un paso ya hecho, y el lado a de la Predice de cevianas va en turquesa', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) for (const d of (e.datos || []).map(plano))
    assert.ok(!/^(El área|La diagonal) de[^:]* (es|mide) \d/.test(d), `${i.id}: «${d}» es un resultado, no una herramienta`);
  const rot = idea('cevianas').predice.dibujo.datos.rotulos.find(r => /^a = 7/.test(r.texto));
  assert.equal(rot.color, 'i');
});

test('segunda auditoría: el papel de trig-oblicuangulos da sus Datos (pasa papel-datos con la unidad en calidad 2)', () => {
  const R = require('../../../herramientas/papel-reglas.js');
  const ficha = require('../../../plantillas/trig-oblicuangulos/plantilla.json'), papel = require('../../../plantillas/trig-oblicuangulos/papel.json');
  assert.deepEqual(R.revisar({ id: 'trig-oblicuangulos', ficha, papel }, new Set([def.unidad])), []);
  assert.equal(papel.problemas.length, 8);
});

// ---- Cierre de la segunda auditoría (23 dic): fuentes, colores del laboratorio y regla 3 en las mesas ----
test('cierre 2: «En el mundo» solo con fuentes cotejadas', () => {
  const fuente = require('fs').readFileSync(require.resolve('./areas-y-lineas-notables.js'), 'utf8');
  assert.ok(!/Ghilani|Orton|1900 años|estación total/.test(JSON.stringify(def.ideas)));
  assert.ok(!/fuente: '[^']*(Ghilani|Orton)/.test(fuente));
  assert.deepEqual(def.ideas.map(i => !!i.mundo), [true, true, false, false, false]);
  assert.match(idea('area-dos-lados').mundo.fuente, /Breed y G\. L\. Hosmer.*art\. 366/);
  assert.match(idea('heron-semiangulos').mundo.fuente, /Heath/);
});

test('cierre 2: el laboratorio usa los colores de la teoría (regla 4) y sus rótulos no quedan bajo una manija', () => {
  const fuente = require('fs').readFileSync(require.resolve('./areas-y-lineas-notables.js'), 'utf8');
  assert.ok(!/'c-d'|color: 'd'/.test(fuente), 'queda verde en la unidad');
  const colorDe = (lect, letra) => { const x = lect.flat(9).find(q => q && (q.t === letra || (Array.isArray(q.sub) && q.sub[0] && q.sub[0].t === letra))); return x && (x.v || x.sub[0].v); };
  const ini = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
  const [m1, m2, m3] = def.laboratorio;
  assert.equal(colorDe(m1.lectura(ini(m1)), 'S'), 'c-f'); assert.equal(colorDe(m1.lectura(ini(m1)), 'h'), 'c-o');
  assert.equal(colorDe(m2.lectura(ini(m2)), 'S'), 'c-f'); assert.equal(colorDe(m3.lectura(ini(m3)), 't'), 'c-o');
  assert.equal(m1.controles.find(c => c.id === 'A').color, 'c-h');
  for (const m of def.laboratorio) for (const c of m.controles) if (/^[abc]$/.test(c.id)) assert.equal(c.color, 'c-i');
  // Mesa 1, en todas las posiciones: el ángulo en carmín, h en naranja encima de la manija de B, b debajo de la de C.
  for (let A = 5; A <= 175; A += 5) for (let b = 2; b <= 7; b++) for (let c = 2; c <= 7; c++) {
    const d = m1.dibujo({ A, b, c }).datos, hv = c * Math.sin(A * Math.PI / 180);
    assert.equal(d.arcos[0].color, 'h');
    const rh = d.rotulos.find(r => /^h = /.test(r.texto)), rb = d.rotulos.find(r => /^b = /.test(r.texto));
    assert.equal(rh.color, 'o'); assert.equal(rb.color, 'i');
    assert.ok(rh.y >= hv + 1.2 && rh.y <= d.ventana.y[1] - 0.6, `h fuera de sitio en ${A}, ${b}, ${c}`);
    assert.ok(rb.y <= -1.5 && rb.y >= d.ventana.y[0] + 0.4);
    assert.ok(c * Math.cos(A * Math.PI / 180) - 1.6 >= d.ventana.x[0] && b + 1.2 <= d.ventana.x[1]);
  }
});

test('cierre 2: ninguna mesa abre, pide ni explica el caso de una Predice (regla 3)', () => {
  const [m1, m2, m3] = def.laboratorio, ini = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
  for (const m of def.laboratorio) {
    const dicho = [m.titulo, m.consigna, ...m.invitaciones.flatMap(r => [r.texto, r.bien, r.pista || ''])].map(plano).join(' | ');
    assert.ok(!/ángulos distintos|misma área|180° −|suplement|no cierr|se aplana|área cero|no hay triángulo|en línea|lado corto|trozo corto|más cerca de/i.test(dicho), `${m.id}: «${dicho}»`);
  }
  // Mesa 1: ningún reto de casos guardados se cumple con el par de la Predice (mismos lados, A y 180° − A).
  for (const r of m1.invitaciones.filter(r => r.logrado.length >= 2))
    assert.ok(!r.logrado({ A: 140, b: 5, c: 6 }, [{ A: 40, b: 5, c: 6 }, { A: 140, b: 5, c: 6 }]));
  // Mesa 2: abre con un triángulo que cierra; si el alumno arma uno que no cierra, la lectura da números y no la conclusión.
  const v2 = ini(m2); assert.ok(v2.a < v2.b + v2.c && v2.b < v2.a + v2.c && v2.c < v2.a + v2.b);
  for (const v of [{ a: 10, b: 2, c: 3 }, { a: 7, b: 3, c: 4 }]) {
    const t = plano(m2.lectura(v));
    assert.ok(!/no hay|cero|≤|S/.test(t), `mesa 2 con ${JSON.stringify(v)} lee «${t}»`);
  }
  assert.ok(!m2.invitaciones.some(r => r.logrado.length < 2 && r.logrado({ a: 7, b: 3, c: 4 }, [])), 'un reto se cumple con el triángulo aplanado');
  // Mesa 3: abre en el isósceles, con la bisectriz y la mediana en el mismo punto.
  const v3 = ini(m3); assert.equal(v3.b, 5); assert.match(plano(m3.lectura(v3)), /bisectriz en 4 /);
});

// Tarjeta 11 (23 dic): en «Una ceviana con ángulo obtuso», «120°» caía sobre la ceviana AD y la letra «D» flotaba sobre
// el lado AC, lejos de su punto. En toda figura de un ejemplo de cevianas: ninguna línea cruza un texto y el nombre de
// cada punto queda pegado a su punto. Se mide en px, con las cajas de los textos del SVG.
test('cevianas: en las figuras de los ejemplos ninguna línea tacha un rótulo y cada punto tiene su letra al lado', () => {
  idea('cevianas').ejemplos.forEach((e, k) => {
    const d = e.figura && e.figura.datos; if (!d) return;
    const svg = TA.dibujar(d, {}), g = TA.geometria(d), cajas = TA.cajas(svg), donde = `cevianas ejemplo ${k + 1}`;
    for (const b of cajas) for (const s of d.segmentos || []) {
      const P = [g.X(s.de[0]), g.Y(s.de[1])], Q = [g.X(s.a[0]), g.Y(s.a[1])];
      for (let i = 0; i <= 300; i++) {
        const x = P[0] + (Q[0] - P[0]) * i / 300, y = P[1] + (Q[1] - P[1]) * i / 300;
        // Las medidas y los ángulos (textos con cifras) piden 2 px de aire; las letras, que van junto a su línea, solo no ser tachadas.
        const m = /\d/.test(b.texto) ? -2 : 1;
        assert.ok(!(x > b.x0 + m && x < b.x1 - m && y > b.y0 + m && y < b.y1 - m), `${donde}: una línea tacha o toca «${b.texto}»`);
      }
    }
    for (const p of (d.puntos || []).filter(q => q.rotulo)) {
      const X = g.X(p.x), Y = g.Y(p.y), b = cajas.find(c => c.texto === p.rotulo);
      assert.ok(b, `${donde}: falta la letra «${p.rotulo}»`);
      const dx = Math.max(b.x0 - X, 0, X - b.x1), dy = Math.max(b.y0 - Y, 0, Y - b.y1);
      assert.ok(Math.hypot(dx, dy) <= 16, `${donde}: «${p.rotulo}» queda a ${Math.hypot(dx, dy).toFixed(0)} px de su punto`);
    }
    // El rótulo de un ángulo queda junto a su arco: a menos de 2,2 radios del vértice.
    for (const a of (d.arcos || [])) for (const r of (d.rotulos || []).filter(q => /°$/.test(q.texto)))
      assert.ok(Math.hypot(r.x - a.cx, r.y - a.cy) <= 3.2 * a.r, `${donde}: «${r.texto}» lejos de su arco`);
  });
});
