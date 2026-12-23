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
      '5 m', '0,51 m', 343 / 220, 340 / (1 / 0.002), 1.2 * 2 / 3],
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

test('un color por magnitud: v e I naranja, λ y β violeta, f carmín; y, A y r turquesa; L en tinta', () => {
  const COLOR = { v: 'o', λ: 'f', f: 'h', y: 'i', A: 'i', r: 'i', I: 'o', β: 'f' };  // L en tinta (auditoría, 23 dic): no comparte el turquesa de y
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

// Auditoría (23 dic): el dibujo sale de los datos del caso. Con la versión anterior fallaban «Así se resuelve» de las
// ideas 2 y 3 (λ fija de 0,5 m y de 1 m), los ejemplos 3, 7 y 8 de la idea 2 y el riel de 1,5 km con regla de 0 a 1,4 m.
const crestas = (pts, de = -Infinity, a = Infinity) => pts.filter((p, i) => i > 0 && i < pts.length - 1 && p[0] > de && p[0] < a
  && p[1] > 0 && p[1] >= pts[i - 1][1] && p[1] > pts[i + 1][1]).map(p => p[0]);
const separacion = xs => { const d = xs.slice(1).map((x, i) => x - xs[i]); return d.reduce((s, x) => s + x, 0) / d.length; };
const num = t => Number(String(t).replace(/\s/g, '').replace(',', '.'));
const figuraDe = q => q.dibujo || q.figura;

test('los dibujos van a la escala de sus datos: llaves con medida, λ de la soga y razón de dos medios', () => {
  const casos = [];
  for (const idea of def.ideas) {
    idea.ejemplos.forEach((e, k) => casos.push([`${idea.id} ejemplo ${k + 1}`, e, e.enunciado]));
    for (let s = 0; s < 200; s++) { const q = idea.resuelve.generar(s); casos.push([`${idea.id} resuelve ${s}`, q, q.enunciado]); }
  }
  let llaves = 0, medios = 0, sogas = 0;
  for (const [donde, q, enun] of casos) {
    const fig = figuraDe(q), d = fig && fig.pieza === 'fis-cuerda' ? fig.datos : null;
    if (!d || d.escena !== 'soga') continue;
    const texto = plano(enun);
    // Con regla, cada llave que dice una medida («0,6 m», «λ = 30 cm») mide eso en la escala del dibujo.
    if (d.regla) for (const l of d.llaves || []) {
      const m = /([\d,]+)\s*(cm|m)$/.exec(l.texto || '');
      if (!m) continue;
      llaves++;
      assert.ok(Math.abs(Math.abs(l.a - l.de) - num(m[1]) / (m[2] === 'cm' ? 100 : 1)) < 1e-6, `${donde}: la llave «${l.texto}» mide ${Math.abs(l.a - l.de)} m`);
    }
    // Una medida en km no lleva regla en metros más corta.
    if (/\d\s*km/.test(texto) && d.regla) assert.ok((d.largo || 4) >= 100, `${donde}: regla de ${d.largo} m para una distancia en km`);
    // Las crestas de la soga quedan a la λ de los datos.
    const pts = d.perfil || (d.perfiles && d.perfiles[0].puntos);
    let lam = null, m;
    if ((m = /crestas quedan a ([\d,]+) cm/.exec(texto))) lam = num(m[1]) / 100;
    else if ((m = /sen\(([\d,]*)π · x/.exec(texto))) lam = 2 / (m[1] ? num(m[1]) : 1);
    else if ((m = /sen\(([\d,]+) · x/.exec(texto))) lam = 2 * Math.PI / num(m[1]);
    if (lam && pts && lam * 2 <= (d.largo || 4)) sogas++;
    if (lam && pts && lam * 2 <= (d.largo || 4)) assert.ok(Math.abs(separacion(crestas(pts)) - lam) < 0.03 * lam + 0.02, `${donde}: crestas a ${separacion(crestas(pts))} m y λ = ${lam} m`);
    // Dos medios: la razón λ₂/λ₁ del dibujo es la de las rapideces.
    if (d.union !== undefined && (m = /donde va a ([\d,]+) m\/s\. Pasa .*, donde va a ([\d,]+) m\/s/.exec(texto))) {
      medios++;
      const r1 = separacion(crestas(pts, 0, d.union)), c2 = crestas(pts, d.union, d.largo || 4);
      const r2 = c2.length >= 2 ? separacion(c2) : d.escala.l2;
      assert.ok(Math.abs(r2 / r1 - num(m[2]) / num(m[1])) < 0.05 * num(m[2]) / num(m[1]), `${donde}: λ₂/λ₁ dibujada ${r2 / r1}`);
    }
  }
  assert.ok(llaves >= 5 && medios >= 20 && sogas >= 100, `pocos dibujos revisados: ${llaves} llaves, ${medios} de dos medios, ${sogas} sogas`);
});

test('ejemplos de la idea 2 con su λ dibujada: 2,5 m, 1,2 m (cresta a valle 0,6 m) y 2 m (cinco crestas en 8 m)', () => {
  const ej = def.ideas[1].ejemplos;
  const lamDe = e => separacion(crestas(e.figura.datos.perfil));
  assert.ok(Math.abs(lamDe(ej[2]) - 2.5) < 0.05, `ejemplo 3: ${lamDe(ej[2])}`);
  assert.ok(Math.abs(lamDe(ej[6]) - 1.2) < 0.05, `ejemplo 7: ${lamDe(ej[6])}`);
  assert.ok(Math.abs(lamDe(ej[7]) - 2) < 0.05, `ejemplo 8: ${lamDe(ej[7])}`);
  assert.equal(crestas(ej[7].figura.datos.perfil).length, 5);
});

// ---- Segunda auditoría (23 dic 2026) ----
test('«Ahora tú» de decibeles: con 2 o 4 máquinas va log 2 en Datos, y ninguna alternativa redondea su valor', () => {
  const idea = def.ideas.find(i => i.id === 'intensidad-decibeles');
  let conLog = 0, decimales = 0;
  for (let s = 1; s <= 400; s++) {
    const c = idea.ahoraTu.generar(s), e = plano(c.pregunta).replace(/\u00a0/g, ' ');
    const m = e.match(/con (\d+) máquinas/);
    if (m && (m[1] === '2' || m[1] === '4')) {
      conLog++;
      assert.ok(c.datos.some(d => /log 2 ≈ 0,3/.test(plano(d))), `semilla ${s}: falta log 2 en Datos`);
      assert.match(plano(c.solucion.ecuacion), /≈/, `semilla ${s}: la respuesta con log 2 es aproximada`);
    }
    const d = e.match(/el nivel es (\d+) dB.*llega a ([\d\s]+) m/), r1 = e.match(/^A ([\d,]+)/);
    if (d && r1) {
      const k = Number(d[2].replace(/\s/g, '')) / Number(r1[1].replace(',', '.')), mitad = Number(d[1]) / k;
      const op = c.opciones.find(o => o.error === 'SO-PROPORCION');
      if (op) { assert.equal(plano(op.texto).replace(/\u00a0/g, ' '), `${fm(mitad, 1)} dB`, `semilla ${s}`); if (!Number.isInteger(mitad)) decimales++; }
    }
  }
  assert.ok(conLog > 20 && decimales > 5, 'la prueba miró los dos casos');
});

test('fuentes de «En el mundo»: ninguna cita sin cotejar (Gerson, 23 dic: un dato sin fuente se quita)', () => {
  for (const i of def.ideas) {
    assert.ok(i.mundo && i.mundo.fuente, i.id);
    assert.doesNotMatch(i.mundo.fuente, /Fletcher|Rossing/, `${i.id}: cita que no se pudo cotejar`);
    assert.doesNotMatch(plano(i.mundo.parrafos) + plano(i.mundo.pregunta.texto), /traste 12|tres cuerdas graves|minuto a minuto/, i.id);
  }
});

test('laboratorio «guitarra»: el «bien» del primer reto vale también con dos cuerdas distintas de igual rapidez', () => {
  const mesa = def.laboratorio.find(m => m.id === 'guitarra'), reto = mesa.invitaciones[0];
  const a = { T: 40, mu: 0.04, f: 50, t: 0 }, b = { T: 10, mu: 0.01, f: 25, t: 0 };   // las dos a 31,6 m/s
  assert.ok(reto.logrado(b, [a, b]), 'el reto se cumple con dos cuerdas distintas');
  assert.doesNotMatch(reto.bien, /Solo cambió f/);
});

test('laboratorio con los colores de la teoría (regla 4): λ y β violeta, v naranja, f carmín, y y A turquesa, t sin color', () => {
  const COLOR = { 'λ': 'c-f', 'β': 'c-f', v: 'c-o', f: 'c-h', y: 'c-i' };
  const piezas = x => (Array.isArray(x) ? x.flatMap(piezas) : x && typeof x === 'object' && x.v ? [x] : []);
  let vistas = 0;
  for (const m of def.laboratorio) {
    const ini = Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
    for (const c of m.controles) {
      if (c.id === 't') assert.equal(c.color, undefined, `${m.id}: t compartía el carmín de f`);
      if (c.id === 'f') assert.equal(c.color, 'c-h', m.id);
      if (c.id === 'A') assert.equal(c.color, 'c-i', m.id);
    }
    assert.doesNotMatch(m.consigna, /verde/, m.id);
    if (typeof m.lectura !== 'function') continue;
    const l = m.lectura(ini);
    assert.doesNotMatch(plano(l), /[\d\s] · [A-Za-zλβ]/, `${m.id}: «·» como separador`);
    for (const p of piezas(l)) { vistas++; assert.equal(p.v, COLOR[p.t], `${m.id}: ${p.t}`); }
  }
  assert.ok(vistas >= 5, 'la prueba miró las lecturas');
  const fuente = require('node:fs').readFileSync(require.resolve('./ondas-mecanicas.js'), 'utf8');
  assert.doesNotMatch(fuente, /'c-d'|color: 'd'/, 'el verde no se usa en la unidad');
});

test('ejemplos de decibeles: cada alternativa errada sale del error que dice la solución', () => {
  const ej = def.ideas.find(i => i.id === 'intensidad-decibeles').ejemplos;
  const bocina = ej.find(e => /bocina/.test(plano(e.enunciado)));
  assert.ok(bocina.alternativas.includes('0,16π · 10¹² W'));            // I = 10¹⁰ W/m² sin el umbral: 10¹⁰ · 16π
  assert.equal(1e10 * 16, 0.16e12);
  const taller = ej.find(e => /taller/.test(plano(e.enunciado)));
  assert.doesNotMatch(plano(taller.solucion.map(s => s.texto)), /70 \+ 70/);
});

// Lector en frío 2 (23 dic): lo que regalaba la respuesta y las palabras sin explicar.
test('lector 2: ninguna pregunta se responde con su propio texto, y las palabras nuevas se explican donde salen', () => {
  const idea = id => def.ideas.find(i => i.id === id);
  const p2 = idea('lambda-y-frecuencia').predice;
  assert.ok(p2.opciones.filter(o => /f = 2 Hz/.test(o.texto)).length <= 2, 'la mayoría de opciones no delata que f sigue igual');
  assert.ok(!p2.opciones.some(o => /[Mm]isma f/.test(o.texto)) && !p2.datos.some(d => /mano igual/.test(plano(d))));
  const m5 = idea('ondas-estacionarias').mundo, ok5 = m5.pregunta.opciones.find(o => o.correcta).texto;
  assert.equal(ok5, '330 Hz');
  assert.doesNotMatch(m5.hecho + plano(m5.parrafos), /330|triplic|duplic|doble/, 'el texto no trae la respuesta');
  const m4 = idea('rapidez-cuerda').mundo;
  assert.match(plano(m4.parrafos), /frecuencia es más baja y suena más grave/);
  assert.match(plano(m4.parrafos), /raíz cuadrada/);
  assert.match(plano(idea('la-cresta-avanza').predice.pregunta), /apretón de espiras, la compresión/);
  assert.match(idea('lambda-y-frecuencia').regla.texto, /de cresta a valle hay la mitad/);
  assert.match(idea('ondas-estacionarias').regla.texto, /resuena, vibra fuerte.*nodos.*la fundamental, la de un vientre/);
  assert.match(idea('ondas-estacionarias').juega.mision.texto, /vientres: tres zonas/);
  assert.match(idea('funcion-de-onda').regla.condicion, /una vuelta entera es 2π.*se llama armónica/);
  assert.match(idea('intensidad-decibeles').regla.texto, /umbral de audición/);
  for (const i of def.ideas) assert.doesNotMatch(plano(i.mundo.parrafos) + plano(i.predice.pregunta) + plano(i.predice.datos), /brazos|instante|\blis[oa]s?\b|propio ruido/, i.id);
});
