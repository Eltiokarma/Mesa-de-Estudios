// Pruebas propias de «Prisma y pirámide» (geometria.prisma-y-piramide), etapa 19 del plan de calidad: las seis ideas
// contra su propuesta (docs/etapa19/propuesta-geometria.prisma-y-piramide.md). El validador con calidad 2 simulada; las
// misiones (sin cumplir al abrir, alcanzables en su grilla); el juego que no muestra lo que se predice; las predicciones
// rehechas aparte; las respuestas de «Ahora tú» y «Así se resuelve» rehechas leyendo el texto con fórmulas escritas
// aquí (y la pirámide con coordenadas); la respuesta que no se adivina por ser la mayor o la menor; las figuras sacadas
// de los datos (sus largos en 3D guardan la razón del enunciado); el laboratorio con sus mesas en su orden; la ficha del
// catálogo con la práctica nueva.
const test = require('node:test');
const assert = require('node:assert/strict');
const Teoria = require('../../../nucleo/teoria.js');
require('../../../nucleo/kit/piezas/geo-corte-3d.js');
require('../../../nucleo/kit/piezas/geo-piramides-3d.js');
const def = require('./prisma-y-piramide.js');

const plano = x => Teoria.plano(x);
const sinDuros = t => String(t).replace(/[\u00a0\u202f\u2009]/g, ' ');
const idea = id => def.ideas.find(i => i.id === id);
const C = require('../../../catalogo/cursos/geometria.json');
const UNI = C.unidades.find(u => u.id === def.unidad);
const cerca = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
// El valor de un texto: «12 m³», «7 200 cm³», «4√3 cm», «≈ 27 m», «1/8», «15,2 L».
function valor(t) {
  t = sinDuros(plano(t)).replace(/≈/g, '').trim();
  const m = /^(\d+(?: \d{3})*(?:,\d+)?)?(?:√(\d+))?(?:\/(\d+))?/.exec(t);
  if (!m || (!m[1] && !m[2])) return NaN;
  return (m[1] ? +m[1].replace(/ /g, '').replace(',', '.') : 1) * (m[2] ? Math.sqrt(+m[2]) : 1) / (m[3] ? +m[3] : 1);
}
const nums = t => (sinDuros(plano(t)).match(/\d+(?: \d{3})*(?:,\d+)?/g) || []).map(x => +x.replace(/ /g, '').replace(',', '.'));
const correcta = c => c.opciones.find(o => o.correcta);

const IDS = ['prisma', 'prisma-oblicuo', 'piramide', 'volumen-piramide', 'tronco-de-piramide', 'tronco-de-prisma'];

test('pasa el validador con calidad 2 simulada (200 semillas); 15 ejemplos por idea, 5 por nivel', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: UNI.temas, semillas: 200 });
  assert.deepEqual(p, []);
  for (const i of def.ideas) for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
  assert.equal(def.calidad, 2, 'calidad 2 tras la segunda auditoría (23 dic)');
});

test('las seis ideas de la propuesta, en su orden, con un tema del catálogo cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.deepEqual(def.ideas.map(i => i.temas[0]), UNI.temas);
});

test('laboratorio: las cinco mesas de antes, con sus ids y su orden; cada una va con ideas que existen', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['prisma-corte', 'tres-piramides-3d', 'piramide-en-prisma', 'tronco-libre', 'escala']);
  for (const [m, ids] of Object.entries(def.laboratorioIdeas)) {
    assert.ok(def.laboratorio.some(x => x.id === m), m);
    for (const i of ids) assert.ok(IDS.includes(i), `${m}: ${i}`);
  }
  // La mesa «escala» quedó congelada como era (el juego de la idea vieja): k de 0,25 a 1.
  const esc = def.laboratorio.find(m => m.id === 'escala');
  assert.deepEqual([esc.controles[0].min, esc.controles[0].max, esc.controles[0].paso], [0.25, 1, 0.25]);
});

// ---------- Misiones ----------
const inicio = j => Object.fromEntries(j.controles.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio]));
function grilla(j) {
  let out = [{}];
  for (const c of j.controles) {
    const vals = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
    out = out.flatMap(v => vals.map(x => Object.assign({}, v, { [c.id]: x })));
  }
  return out;
}
test('cada misión empieza sin cumplir y se cumple en su grilla; la del prisma tiene una sola salida', () => {
  for (const i of def.ideas) {
    const j = i.juega;
    assert.ok(!j.mision.logrado(inicio(j)), `${i.id}: la misión ya está cumplida al abrir`);
    const ok = grilla(j).filter(v => j.mision.logrado(v));
    assert.ok(ok.length > 0, `${i.id}: misión imposible`);
  }
  const ok1 = grilla(idea('prisma').juega).filter(v => idea('prisma').juega.mision.logrado(v));
  assert.deepEqual([...new Set(ok1.map(v => `${v.base},${v.h}`))], ['triangulo,6']);
  assert.ok(grilla(idea('prisma-oblicuo').juega).filter(v => idea('prisma-oblicuo').juega.mision.logrado(v)).every(v => v.th === 30));
  assert.ok(grilla(idea('piramide').juega).filter(v => idea('piramide').juega.mision.logrado(v)).every(v => v.h === 4));
});

// ---------- Predicciones, rehechas aquí ----------
test('cada predicción tiene una sola correcta, y su valor sale de las fórmulas escritas aquí', () => {
  const val = id => valor(correcta(idea(id).predice).texto);
  assert.equal(val('prisma'), 3 * 2 / 2 * 4);                       // carpa: frente triangular por el largo
  assert.equal(correcta(idea('prisma-oblicuo').predice).texto, 'No cambia.');
  const ap = Math.hypot(3, 8 / 2);
  assert.equal(val('piramide'), 4 * (8 * ap / 2));                  // cuatro triángulos de base 8 y altura Ap
  assert.equal(val('volumen-piramide'), (6 * 6 * 9 / 3) / (6 * 6)); // el agua del molde en la caja
  assert.equal(val('tronco-de-piramide'), (1 - (1 / 2) ** 3) / (1 / 2) ** 3);  // el tronco entre la punta
  assert.equal(val('tronco-de-prisma'), 10 * (4 + 6 + 8) / 3);
  for (const i of def.ideas) {
    assert.equal(i.predice.opciones.filter(o => o.correcta).length, 1, i.id);
    for (const o of i.predice.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} ${o.id}`);
  }
  // Los distractores numéricos salen del error que dicen.
  const d = (id, o) => valor(idea(id).predice.opciones.find(x => x.id === o).texto);
  assert.equal(d('prisma', 'piso'), 3 * 4 * 2);
  assert.equal(d('prisma', 'lado'), 3 * 2.5 / 2 * 4);
  assert.equal(d('piramide', 'h'), 4 * 8 * 3 / 2);
  assert.equal(d('piramide', 'sin2'), 4 * 8 * 5);
  assert.equal(d('piramide', 'piso'), 80 + 64);
  assert.equal(d('volumen-piramide', 'mitad'), 4.5);
  assert.equal(d('tronco-de-piramide', 'areas'), (1 - (1 / 2) ** 2) / (1 / 2) ** 2);
  assert.equal(d('tronco-de-piramide', 'entera'), 1 / (1 / 2) ** 3);
  assert.equal(d('prisma', 'lona'), 2 * 2.5 * 4 + 3 * 4);   // la lona (costados y piso), con unidad de volumen
  assert.match(idea('prisma').predice.opciones.find(x => x.id === 'lona').texto, /m³$/, 'todas las opciones en m³ (cierre, 23 dic)');
  assert.equal(d('tronco-de-prisma', 'max'), 80);
  assert.equal(d('tronco-de-prisma', 'suma'), 180);
});

test('el juego no muestra lo que responde su Predice (lectura, consigna y misión en toda la grilla)', () => {
  const prohibido = { prisma: [/12\s*m³/], 'prisma-oblicuo': [/no cambia/i, /108/], piramide: [/\b80\b/], 'volumen-piramide': [/molde/i], 'tronco-de-piramide': [/1\/8/, /volumen/i], 'tronco-de-prisma': [/\b60\b/, /volumen/i] };
  for (const i of def.ideas) {
    const j = i.juega;
    for (const v of grilla(j)) {
      const t = sinDuros([j.consigna, j.mision.texto, ...[].concat(j.lectura(v)).map(plano)].map(plano).join(' '));
      for (const r of prohibido[i.id]) assert.ok(!r.test(t), `${i.id}: el juego muestra ${r} en ${JSON.stringify(v)}: ${t}`);
    }
  }
  // La barra del juego del tronco de prisma no llega a 8: la arista mayor de la Predice no se arma.
  assert.ok(idea('tronco-de-prisma').juega.controles.every(c => c.max < 8));
});

// ---------- «Ahora tú» y «Así se resuelve», rehechos leyendo el texto ----------
const SEN = { 30: 1 / 2, 37: 3 / 5, 53: 4 / 5, 60: Math.sqrt(3) / 2 };
// Una pirámide regular de base cuadrada con coordenadas: apotema y arista medidas entre puntos.
function pirCoord(l, h) {
  const V = [0, 0, h], M = [l / 2, 0, 0], A = [l / 2, l / 2, 0];
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  return { ap: d(V, M), e: d(V, A) };
}
function resolverAqui(idId, q) {
  const t = sinDuros(plano(q)), n = nums(t);
  switch (idId) {
    case 'prisma': {
      if (/se corta un cuadradito/.test(t)) { const [L, W, x] = n; return /volumen/.test(t) ? (L - 2 * x) * (W - 2 * x) * x : L * W - 4 * x * x; }
      if (/prisma echado/.test(t)) { const [w, lado, L] = n, alt = Math.sqrt(lado * lado - (w / 2) ** 2); return w * alt / 2 * L; }
      if (/prisma recto/.test(t)) {
        let B, per, h;
        if (/catetos/.test(t)) { const [p, qq, hh] = n; B = p * qq / 2; per = p + qq + Math.hypot(p, qq); h = hh; } else { const [a, hh] = n; B = a * a; per = 4 * a; h = hh; }
        return /área lateral/.test(t) ? per * h : /área total/.test(t) ? per * h + 2 * B : B * h;
      }
      const [a, b, c] = n;
      return /volumen/.test(t) ? a * b * c : /área total/.test(t) ? 2 * (a * b + b * c + a * c) : Math.hypot(a, b, c);
    }
    case 'prisma-oblicuo': {
      if (/se inclina/.test(t)) { const [a, b, e, th] = n; return a * b * e * SEN[th]; }
      if (/corrida/.test(t)) { const [B, e, d] = n; return B * Math.sqrt(e * e - d * d); }
      if (/sección recta de un prisma oblicuo mide/.test(t)) { const [S, e] = n; return S * e; }
      const lados = /triángulo/.test(t) ? 3 : /cuadrado/.test(t) ? 4 : 6, [l, e] = n;
      return /área lateral/.test(t) ? lados * l * e : l * l * e;
    }
    case 'piramide': {
      if (/aristas laterales de/.test(t)) { const [l, e] = n; return Math.sqrt(e * e - l * l / 2); }
      if (/base cuadrada/.test(t)) { const [l, h] = n, { ap } = pirCoord(l, h); return /apotema\?/.test(t) ? ap : /área lateral/.test(t) ? 4 * l * ap / 2 : 4 * l * ap / 2 + l * l; }
      const lados = /triángulo/.test(t) ? 3 : /hexágono/.test(t) ? 6 : 5, [l, ap] = n;
      return lados * l * ap / 2;
    }
    case 'volumen-piramide': {
      if (/se vacía/.test(t)) { const [l, h, L] = n; return (l * l * h / 3) / (L * L); }
      if (/apotema/.test(t)) { const [l, ap] = n, h = Math.sqrt(ap * ap - (l / 2) ** 2); return l * l * h / 3; }
      if (/catetos/.test(t)) { const [p, qq, h] = n; return p * qq / 2 * h / 3; }
      if (/rectangular/.test(t)) { const [a, b, h] = n; return a * b * h / 3; }
      const [l, h] = n; return l * l * h / 3;
    }
    case 'tronco-de-piramide': {
      if (/bases cuadradas/.test(t)) { const [b, a, h] = n, B1 = b * b, B2 = a * a; return h / 3 * (B1 + B2 + Math.sqrt(B1 * B2)); }
      const [X, num, den] = n, k = num / den;
      if (/área del corte/.test(t)) return X * k * k;
      return /de arriba/.test(t) ? X * k ** 3 : X * (1 - k ** 3);
    }
    case 'tronco-de-prisma': {
      if (/triángulo equilátero/.test(t)) { const [l, a, b, c] = n; return (a + b) / 2 * l + (b + c) / 2 * l + (c + a) / 2 * l; }
      if (/Cuánto mide la tercera/.test(t)) { const [B, V, a, b] = n; return 3 * V / B - a - b; }
      const [B, a, b, c] = n; return B * (a + b + c) / 3;
    }
  }
  throw new Error(idId);
}
test('«Ahora tú» y «Así se resuelve» (400 semillas): la correcta es la que dan las fórmulas de aquí, y es una sola', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s);
    assert.equal(a.opciones.filter(o => o.correcta).length, 1);
    const esperado = resolverAqui(i.id, a.pregunta), v = valor(correcta(a).texto);
    assert.ok(Math.abs(v - esperado) <= 0.006 * Math.max(1, esperado), `${i.id} semilla ${s}: «${plano(a.pregunta)}» marca ${correcta(a).texto}, aquí da ${esperado}`);
    for (const o of a.opciones.filter(x => !x.correcta)) assert.ok(!cerca(valor(o.texto), esperado), `${i.id} semilla ${s}: el distractor ${o.texto} vale lo mismo`);
    if (s < 60) {
      const r = i.resuelve.generar(s), rv = valor(r.respuesta), re = resolverAqui(i.id, r.enunciado);
      assert.ok(Math.abs(rv - re) <= 0.006 * Math.max(1, re), `${i.id} resuelve ${s}: ${plano(r.respuesta)} contra ${re}`);
    }
  }
});

test('la respuesta no se adivina: en «Ahora tú» no es siempre la mayor ni la menor de las opciones (menos del 60 %)', () => {
  for (const i of def.ideas) {
    let mayor = 0, menor = 0, n = 0;
    for (let s = 0; s < 300; s++) {
      const a = i.ahoraTu.generar(s), vs = a.opciones.map(o => valor(o.texto)), c = valor(correcta(a).texto);
      if (vs.some(Number.isNaN)) continue;
      n++; if (c === Math.max(...vs)) mayor++; if (c === Math.min(...vs)) menor++;
    }
    assert.ok(mayor / n < 0.6 && menor / n < 0.6, `${i.id}: la correcta es la mayor ${mayor}/${n} y la menor ${menor}/${n} veces`);
  }
});

// ---------- Ejemplos, rehechos aquí ----------
test('los ejemplos con número dan lo que sale de las fórmulas de aquí', () => {
  const esperado = {
    prisma: [30 * 18 * 12, 15 * 8, 4 * 5 * 12, 2 * (60 + 24 + 40), null, 24 * 10 + 2 * 24, 4 * 1.5 / 2 * 3, 125, 2 * 1.5 * 1.2 * 1000, 40 * 25 * 2,
      20 * 10 * 5, 24 * 10, 6 * 2 * 1 + 3 * 1 / 2 * 2, (1 + 3) / 2 * 20 * 8, 4 * Math.sqrt(3)],
    'prisma-oblicuo': [120, 10 * SEN[30], 12 * 10 * SEN[53], 40, null, 16 * 5 * SEN[37], 9 * 10, 37, 30, 4 * 6 * SEN[60],
      24 * Math.sqrt(100 - 36), 15 * 6 * SEN[30], 9 * 8 / 12, 12 * (60 * Math.sqrt(3) / (6 * 4 * Math.sqrt(3) / 4)), null],
    piramide: [5, 20 * 13, 360, 9 * 4, null, 24 * pirCoord(12, 8).ap, pirCoord(8, 7).e, Math.sqrt(25 - 9), 6 * 5, 12 * pirCoord(6, 4).ap,
      Math.sqrt(81 - 32), 20 * pirCoord(10, 12).ap + 100, 4 * 36 + 12 * pirCoord(6, 4).ap, Math.sqrt(25 - 16), 9 * Math.sqrt(3) * 5],
    'volumen-piramide': [20, 120, 30, 6, null, 36 * 4 / 3, 72, 72, 144 * Math.sqrt(121 - 72) / 3, 42, 81 * 8 / 3 / 36, 216 - 72, 64 + 16, 216 - 8 * (3 * 3 / 2 * 3 / 3), 15],
    'tronco-de-piramide': [4, 10, 28, 56, 9, 54 - 16, 24 / 3 * (900 + 400 + 600) / 1000, 12 - 12 * Math.sqrt(64 / 144), 108 - 4, 2 * 50 ** 3 / 1000,
      4, 4 * (8 + 2) / 2 * Math.hypot(4, 3), 105 / ((36 + 9 + Math.sqrt(36 * 9)) / 3), 9 / 3, 500 * 8],
    'tronco-de-prisma': [60, 27, null, 7, 25, 9 + 20 + 20, 24 * 7, 9, 90 - 70, 20, (2 * Math.sqrt(3)) ** 2 * Math.sqrt(3) / 4 * (2 + 4 + 6) / 3, 100, 48,
      12 * ((2 + 5 + 8) / 3) - 12 * 2, 180 - 144],
  };
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const x = esperado[i.id][k];
    if (x === null) return;
    const v = valor(e.respuesta);
    assert.ok(Math.abs(v - x) < 1e-6 * Math.max(1, x), `${i.id} ejemplo ${k + 1} «${e.titulo}»: ${plano(e.respuesta)} contra ${x}`);
    if (e.alternativas) assert.equal(e.alternativas.filter(a => cerca(valor(a), x) || plano(a) === plano(e.respuesta)).length, 1, `${i.id} ${e.titulo}`);
  });
});

// ---------- Figuras sacadas de los datos ----------
const P3 = d => Object.fromEntries(d.puntos.map(p => [p.id, [p.x, p.y, p.z || 0]]));
const L3 = (d, a, b) => { const p = P3(d); return Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1], p[a][2] - p[b][2]); };
test('las figuras guardan la razón de los datos: la escala del dibujo es la misma en todas sus medidas', () => {
  // Carpa de la Predice: ancho 3, alto 2, largo 4.
  const carpa = idea('prisma').predice.dibujo.datos;
  assert.ok(cerca(L3(carpa, 'S0', 'S1') / L3(carpa, 'S1', 'S4'), 3 / 4));
  assert.ok(cerca(L3(carpa, 'M', 'S2') / L3(carpa, 'S0', 'S1'), 2 / 3));
  // Mazo: 9 por 6 por 2; empujado, la altura sigue igual.
  const m0 = idea('prisma-oblicuo').predice.dibujo.datos, m1 = idea('prisma-oblicuo').predice.revelar.datos;
  assert.ok(cerca(L3(m0, 'S0', 'S1') / L3(m0, 'S1', 'S2'), 9 / 6) && cerca(L3(m0, 'S0', 'S1') / L3(m0, 'S1', 'S5'), 9 / 2));
  assert.ok(cerca(L3(m1, 'S5', 'F'), L3(m0, 'S1', 'S5')));
  // Lona: lado 8, altura 3; la apotema dibujada mide 5 en la misma escala.
  const pir = idea('piramide').predice.revelar.datos;
  assert.ok(cerca(L3(pir, 'S0', 'S1') / L3(pir, 'S4', 'O'), 8 / 3) && cerca(L3(pir, 'S4', 'M') / L3(pir, 'S4', 'O'), 5 / 3));
  // Molde: lado 6, altura 9; el agua de la caja, a 3 de 9.
  const mol = idea('volumen-piramide').predice.dibujo.datos, agua = idea('volumen-piramide').predice.revelar.datos;
  assert.ok(cerca(L3(mol, 'S0', 'S1') / L3(mol, 'S4', 'O'), 6 / 9));
  assert.ok(cerca(L3(agua, 'W1', 'W5') / L3(agua, 'S0', 'S1'), 3 / 6));
  // Corte a la mitad: lado del corte, la mitad del de la base.
  const cor = idea('tronco-de-piramide').predice.revelar.datos;
  assert.ok(cerca(L3(cor, 'Q0', 'Q1') / L3(cor, 'S0', 'S1'), 1 / 2));
  // Tronco de prisma: aristas 4, 6 y 8; la altura sobre el centro, 6.
  const tp = idea('tronco-de-prisma').predice.revelar.datos;
  assert.ok(cerca(L3(tp, 'S0', 'S3') / L3(tp, 'S2', 'S5'), 4 / 8) && cerca(L3(tp, 'S1', 'S4') / L3(tp, 'S2', 'S5'), 6 / 8));
  assert.ok(cerca(L3(tp, 'G', 'Gt') / L3(tp, 'S2', 'S5'), 6 / 8));
  // El juego del prisma oblicuo: la altura dibujada es 4 · sen θ con la arista de 4.
  for (const th of [30, 45, 60, 75, 90]) {
    const d = idea('prisma-oblicuo').juega.dibujo({ th }).datos;
    assert.ok(cerca(L3(d, 'S1', 'S5'), 4 * 0.5) && cerca(L3(d, 'S5', 'F') / L3(d, 'S1', 'S5'), Math.sin(th * Math.PI / 180)));
  }
});

test('ninguna figura de las ideas tiene NaN; sin verde en las ideas', () => {
  const figuras = [];
  const junta = x => { if (x && x.pieza === 'geo-figura' && x.datos) figuras.push(x.datos); };
  for (const i of def.ideas) {
    i.ejemplos.forEach(e => junta(e.figura));
    junta(i.predice.dibujo); junta(i.predice.revelar); junta(i.mundo.figura);
    figuras.push(i.mira.datos);
    for (const v of grilla(i.juega).slice(0, 200)) figuras.push(i.juega.dibujo(v).datos);
    (i.lee.tarjetas || []).forEach(t => junta(t.dibujo));
    for (let s = 0; s < 20; s++) { junta(i.ahoraTu.generar(s).dibujo); junta(i.resuelve.generar(s).dibujo); }
  }
  for (const d of figuras) assert.ok(!/NaN|undefined/.test(JSON.stringify(d)), d.alt);
  assert.ok(!/"v":"c-d"|"color":"d"/.test(JSON.stringify(def.ideas.map(i => [i.juega.leyenda, i.regla, i.predice, i.mira]))));
});

test('notación: la tabla de letras de la propuesta; colores de h (turquesa), Ap y k (naranja) y lo pedido (violeta)', () => {
  assert.deepEqual(Object.keys(def.letras).sort(), ['A_L', 'A_T', 'B', 'D', 'R', 'S', 'V', 'a', 'b', 'c', 'e', 'h', 'h_1', 'k', 'p', 'r', 'θ', 'ℓ'].sort());
  const ley = id => JSON.stringify(idea(id).juega.leyenda);
  assert.match(ley('prisma'), /"v":"c-i","t":"h"/);
  assert.match(ley('piramide'), /"v":"c-o","t":"Ap"/);
  assert.match(ley('tronco-de-piramide'), /"v":"c-o","t":"k"/);
  assert.match(ley('prisma-oblicuo'), /"v":"c-h","t":"θ"/);
  // Ap y k nunca en un mismo problema de la idea 5 (los dos van en naranja), salvo el ejemplo del forro del tronco, sin k.
  for (const e of idea('tronco-de-piramide').ejemplos) { const j = JSON.stringify(e); assert.ok(!(j.includes('"t":"Ap"') && j.includes('"t":"k"')), e.titulo); }
});

test('la ficha del catálogo lista la práctica nueva; las escenas viejas van a «Más mesas del tema»', () => {
  assert.deepEqual(UNI.plantillas, ['geo-prisma-piramide', 'geo-troncos-prismas', 'solidos', 'ampliadora']);
  for (const p of ['solidos', 'ampliadora']) assert.ok((require(`../../../plantillas/${p}/plantilla.json`).rehacer || []).includes(def.unidad), p);
  const g = require('../../../plantillas/geo-prisma-piramide/generador.js');
  assert.deepEqual(Object.keys(g.TIPOS_POR_IDEA), IDS);
});

// 23 dic: un rótulo con color (dI('h')) llegó al dibujo como objeto y se vio «[object Object]». Los rótulos de toda
// figura (ejemplos, juego en su grilla, Predice, Mira, mundo, Así se resuelve y Ahora tú) son texto o número.
test('ningún rótulo de figura es un objeto', () => {
  const malos = [];
  const revisar = (x, donde, clave = '') => {
    if (Array.isArray(x)) return x.forEach((y, i) => revisar(y, donde, clave));
    if (!x || typeof x !== 'object') return;
    if (['segmentos', 'rotulos', 'angulos', 'regiones', 'curvas'].includes(clave) && 'texto' in x && x.texto != null && typeof x.texto === 'object') malos.push(`${donde}: ${JSON.stringify(x.texto)}`);
    for (const [k, v] of Object.entries(x)) if (typeof v !== 'function') revisar(v, donde, k);
  };
  for (const i of def.ideas) {
    revisar(i.ejemplos, i.id + ' ejemplos'); revisar(i.predice, i.id + ' predice'); revisar(i.mira, i.id + ' mira');
    revisar(i.mundo, i.id + ' mundo'); revisar(i.lee, i.id + ' lee'); revisar(i.regla, i.id + ' regla');
    for (const v of grilla(i.juega)) revisar(i.juega.dibujo(v), `${i.id} juega ${JSON.stringify(v)}`);
    for (let s = 0; s < 60; s++) { revisar(i.resuelve.generar(s), i.id + ' resuelve'); revisar(i.ahoraTu.generar(s), i.id + ' ahora tú'); }
  }
  assert.deepEqual(malos.slice(0, 5), []);
});

// ---------- Lector en frío (23 dic): problemas repetidos ----------
// Dos problemas con los mismos números son el mismo problema aunque cambie la unidad o la pregunta (la lona de la
// Predice 3 y el área lateral de «Ahora tú»). Y un ejemplo de nivel 3 no repite la estructura de uno de nivel 2 (lo que
// se pide y las unidades de los datos): las tarjetas «La arista que falta» y «Desde el volumen» eran el mismo despeje.
const numerosDe = t => (sinDuros(plano(t)).match(/\d+(?:,\d+)?/g) || []).join(' ');
const estructura = t => {
  t = sinDuros(plano(t));
  const q = ((t.match(/¿[^?]*\?/g) || []).pop() || '').replace(/\d+(?:,\d+)?/g, '#');
  const u = [...t.replace(/¿[^?]*\?/g, '').matchAll(/\d+(?:,\d+)?\s*(cm³|cm²|m³|m²|cm|m|°|L)?/g)].map(m => m[1] || 'n').sort().join(',');
  return `${q}|${u}`;
};
test('«Ahora tú» no repite los números de la Predice ni de un ejemplo de su idea (400 semillas)', () => {
  for (const i of def.ideas) {
    const vistos = new Set([numerosDe(i.predice.pregunta), ...i.ejemplos.map(e => numerosDe(e.enunciado))]);
    for (let s = 0; s < 400; s++) {
      const c = i.ahoraTu.generar(s);
      assert.ok(!vistos.has(numerosDe(c.pregunta)), `${i.id} semilla ${s}: «${plano(c.pregunta)}» repite datos ya vistos`);
    }
  }
});
test('un ejemplo de nivel 3 no es uno de nivel 2 con otros números', () => {
  for (const i of def.ideas) {
    const n2 = new Map(i.ejemplos.filter(e => e.nivel === 2).map(e => [estructura(e.enunciado), e.titulo]));
    for (const e of i.ejemplos.filter(x => x.nivel === 3)) {
      assert.ok(!n2.has(estructura(e.enunciado)), `${i.id}: «${e.titulo}» (nivel 3) repite «${n2.get(estructura(e.enunciado))}» (nivel 2)`);
    }
  }
});

// ---------- Cierre (23 dic): el laboratorio no adelanta ninguna Predice ----------
// Las mesas se pueden abrir antes de predecir (exploración libre) y no se tocan. Su texto (consigna, invitaciones con su
// «bien») y su lectura en toda la grilla no traen la respuesta de la Predice de ninguna idea que practican: la mesa
// «Escala al cubo» decía «un octavo» y leía «volúmenes ×0,125», justo la Predice vieja de tronco-de-piramide (1/8).
test('ninguna mesa del laboratorio muestra la respuesta de la Predice de sus ideas', () => {
  const grilla = cs => cs.reduce((acc, c) => {
    const vs = c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(6));
    return acc.flatMap(v => vs.map(x => Object.assign({}, v, { [c.id]: x })));
  }, [{}]);
  for (const m of def.laboratorio) {
    const textos = [m.consigna, ...(m.invitaciones || []).flatMap(i => [i.texto, i.bien])].map(t => sinDuros(plano(t || '')));
    for (const v of grilla(m.controles || [])) { try { textos.push(sinDuros(plano(m.lectura(v)))); } catch (e) { /* combinación sin dibujo */ } }
    const todo = textos.join(' | ');
    for (const id of def.laboratorioIdeas[m.id]) {
      const c = correcta(idea(id).predice).texto, n = valor(c);
      assert.ok(!todo.includes(c), `${m.id} escribe «${c}», la respuesta de la Predice de ${id}`);
      if (Number.isFinite(n) && !Number.isInteger(n)) assert.ok(!todo.includes(String(n).replace('.', ',').slice(0, 5)), `${m.id} lee ${n}, la Predice de ${id}`);
    }
  }
});

// Segunda auditoría (23 dic): en una pirámide regular la apotema es la hipotenusa de h y r, así que supera a la apotema
// de la base. «Ahora tú» sacaba un pentágono de 8 cm de lado (r ≈ 5,5 cm) con apotema de 4 cm.
test('las pirámides de base poligonal existen: su apotema supera a la apotema de la base', () => {
  const LADOS = { 'un triángulo equilátero': 3, 'un hexágono regular': 6, 'un pentágono regular': 5 };
  let vistos = 0;
  for (const g of [idea('piramide').ahoraTu, idea('piramide').resuelve]) for (let s = 0; s < 400; s++) {
    const t = sinDuros(plano(g.generar(s).pregunta)), m = /por base (un [a-záé ]+) de (\d+) cm de lado, y su apotema mide (\d+) cm/.exec(t);
    if (!m) continue;
    vistos++;
    const n = LADOS[m[1]];
    assert.ok(n, `base desconocida: ${m[1]}`);
    assert.ok(+m[3] > +m[2] / (2 * Math.tan(Math.PI / n)), `semilla ${s}: ${t}`);
  }
  assert.ok(vistos > 50, 'el tipo de base poligonal sale');
});

// Segunda auditoría (23 dic), regla 4: en las mesas, la altura va en el color de h en la teoría (c-i).
test('las mesas del laboratorio pintan la altura con el color de h en la teoría', () => {
  const mesa = id => def.laboratorio.find(m => m.id === id), ctl = (m, id) => mesa(m).controles.find(c => c.id === id);
  assert.equal(ctl('tronco-libre', 'h').color, 'c-i');
  assert.equal(ctl('piramide-en-prisma', 'h').color, 'c-i');
  assert.notEqual(ctl('tronco-libre', 'b').color, 'c-i');
  assert.notEqual(ctl('prisma-corte', 'inc').color, 'c-i');
  assert.match(JSON.stringify(mesa('tres-piramides-3d').lectura({ forma: 'cubo', separar: 0, ver: 'todas' })), /"v":"c-f"/);
});
