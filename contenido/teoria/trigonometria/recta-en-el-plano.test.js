// Pruebas propias de «Recta en el plano» (además del validador común de contenido/teoria/teoria.test.js), de la
// auditoría del laboratorio del 22 dic 2026 (herramientas/auditoria-lab/informes/trigonometria.md):
//   - Regla 3: las mesas dejan al alumno la división entre 0 de la recta vertical. Ninguna dice, en su consigna, su lectura o un reto, que la recta vertical no tiene pendiente;
//   - la mesa «La pendiente en cinco lugares» dice la escala de cada lugar: su lectura divide los mismos metros que rotula
//     la figura (nucleo/recta3d.js) y la consigna avisa cuánto vale un paso en el teleférico y en la carretera.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./recta-en-el-plano.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const R = require('../../../nucleo/recta3d.js');
const mesa = id => def.laboratorio.find(m => m.id === id);
const inicio = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
const REGLA = /no hay|no tiene|sin pendiente|no existe|no se puede dividir|indefinid/i;

test('la Predice de «pendiente» es la de la inclinación con pendiente negativa', () => {
  const p = def.ideas.find(i => i.id === 'pendiente').predice;
  assert.match(Teoria.plano(p.pregunta), /pendiente −√3/);
  assert.match(p.opciones.find(o => o.correcta).texto, /120°/);
});

test('ninguna mesa escribe que la vertical no tiene pendiente', () => {
  // Las dos mesas donde se puede armar una recta vertical.
  for (const m of [mesa('pendiente-3d'), mesa('dos-puntos')]) {
    assert.ok(!REGLA.test(Teoria.plano(m.consigna)) && !/vertical/i.test(Teoria.plano(m.consigna)), `${m.id}: consigna`);
    for (const [i, r] of (m.invitaciones || []).entries()) for (const k of ['texto', 'bien', 'pista']) if (r[k]) assert.ok(!REGLA.test(Teoria.plano(r[k])), `${m.id}, reto ${i + 1}, ${k}: ${r[k]}`);
  }
  // Lecturas con la recta vertical, en los cinco lugares y en la mesa de dos puntos.
  const p = mesa('pendiente-3d');
  for (const caso of R.CASOS) for (const dy of [-4, -1, 3]) {
    const t = Teoria.plano(p.lectura({ ...inicio(p), caso, dx: 0, dy }));
    assert.equal(t, 'Δx = 0: la recta es vertical y θ = 90°', caso);
  }
  const q = mesa('dos-puntos'), t = Teoria.plano(q.lectura({ x1: 2, y1: 1, x2: 2, y2: 5 }));
  assert.ok(!REGLA.test(t) && /Δx = 0/.test(t) && /d ≈ 4/.test(t), t);
  assert.match(Teoria.plano(q.lectura({ x1: 1, y1: 1, x2: 3, y2: 5 })), /m = 2/);
});

test('los retos cambiados se logran donde deben y siguen en su posición', () => {
  const p = mesa('pendiente-3d'), v0 = inicio(p), r3 = p.invitaciones[2];
  assert.equal(p.invitaciones.length, 6);
  assert.match(r3.texto, /vigas/);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 0, dy: 3 }, []), true);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 0, dy: 0 }, []), false);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 1, dy: 3 }, []), false);
  assert.equal(r3.logrado({ ...v0, caso: 'carretera', dx: 0, dy: 3 }, []), false);
  const q = mesa('dos-puntos').invitaciones[0];
  assert.equal(q.logrado({ x1: 2, y1: 1, x2: 2, y2: 5 }, []), true);     // a mano: de (2; 1) a (2; 5) hay 4
  assert.equal(q.logrado({ x1: 2, y1: 1, x2: 2, y2: 4 }, []), false);
  assert.equal(q.logrado({ x1: 1, y1: 1, x2: 5, y2: 1 }, []), false);
  for (const m of [p, mesa('dos-puntos')]) for (const [i, r] of m.invitaciones.entries()) for (const k of ['texto', 'bien', 'pista']) if (r[k]) assert.ok(Kit.palabras(Teoria.plano(r[k])) <= 16, `${m.id}, reto ${i + 1}, ${k}`);
});

test('la escala de cada lugar se lee: metros de la figura en la lectura y aviso en la consigna', () => {
  const p = mesa('pendiente-3d'), v0 = inicio(p), lee = v => Teoria.plano(p.lectura({ ...v0, ...v }));
  assert.ok(Kit.palabras(p.consigna) <= 25);
  assert.match(p.consigna, /100 m en el teleférico/); assert.match(p.consigna, /carretera, 10 m de avance y 1 m de subida/);
  // A mano: 5 pasos y 2 pasos. Teleférico: 200 m ÷ 500 m = 2/5, arctan 0,4 = 21,8°. Carretera: 2 m ÷ 50 m = 0,04 = 4 %.
  assert.equal(lee({ caso: 'teleferico', dx: 5, dy: 2 }), 'm = Δy ÷ Δx = 200 ÷ 500 = 2/5 ≈ tan 22°');
  assert.equal(lee({ caso: 'teleferico', dx: 4, dy: -4 }), 'm = Δy ÷ Δx = −400 ÷ 400 = −1 = tan 135°');
  assert.equal(lee({ caso: 'carretera', dx: 5, dy: 2 }), 'm = 2 ÷ 50 = 0,04: 4 % de subida');
  assert.equal(lee({ caso: 'tobogan', dx: 4, dy: -2 }), 'm = Δy ÷ Δx = −1/2 ≈ tan 153°');
  // Los números de la lectura del teleférico son los de los rótulos de la figura.
  const d = R.escena({ caso: 'teleferico', dx: 5, dy: 2 }).datos;
  assert.equal(d.rotulos.find(x => x.id === 'dx').texto, 'Δx = 500 m'); assert.equal(d.rotulos.find(x => x.id === 'dy').texto, 'Δy = 200 m');
});

// ---------- La teoría rehecha (tanda B3, 23 dic 2026) ----------
// Camino propio: se tantea con números, se mide con el cordel del topógrafo y el producto escalar, y se prueban puntos en
// las ecuaciones. No usa los ayudantes de la unidad.
const plano = Teoria.plano;
const n = t => +String(t).replace(/ .*$/, '').replace(/°$/, '').replace(/−/g, '-').replace(',', '.');
const L = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), cero = (z, e = 1e-6) => Math.abs(z) < e;
const par = t => { const m = String(t).match(/^\((−?[\d,]+); (−?[\d,]+)\)$/); return m ? [n(m[1]), n(m[2])] : [NaN, NaN]; };
const val = t => { const s = /^−/.test(t) ? -1 : 1, [a, b] = t.replace(/^−/, '').split('/'); return s * (/^√/.test(a) ? Math.sqrt(+a.slice(1)) : n(a)) / (b ? +b : 1); };
const cordel = V => V.reduce((s, a, i) => { const b = V[(i + 1) % V.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0) / 2;
const entre = (u, w) => Math.acos((u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))) * 180 / Math.PI;
// Lado izquierdo menos lado derecho de una ecuación en x e y, evaluada en un punto. Lee «3x − 2y + 5 = 0», «y = −x + 2»,
// «x/3 − y/(−2) = 1» e «y = (1/2)x + 3».
function falla(t, [x, y]) {
  const js = t.replace(/−/g, '-').replace(/(\d|\))([xy])/g, '$1*$2').replace(/x/g, `(${x})`).replace(/y/g, `(${y})`), [a, b] = js.split(' = ');
  assert.match(js, /^[-+*/() \d.=]+$/, t);
  return Function(`return (${a}) - (${b})`)();
}
// La menor distancia de P a la recta, recorriéndola (búsqueda ternaria), sin la fórmula.
const minimo = (A, B, C, P) => { const o = [-A * C / (A * A + B * B), -B * C / (A * A + B * B)], d = u => L(P, [o[0] + B * u, o[1] - A * u]); let a = -100, b = 100; for (let i = 0; i < 200; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (d(p) < d(q)) b = q; else a = p; } return d(a); };
// «3√10 km», «√5», «13 m» → número
const raiz = t => { const m = t.replace(/ .*$/, '').match(/^([\d,]*)√(\d+)$/); return m ? (m[1] ? n(m[1]) : 1) * Math.sqrt(+m[2]) : n(t); };
// ¿La opción de texto t responde el caso v?
const CUMPLE = {
  signos: (v, t) => cero(raiz(t) - L(v.A, v.B)),
  faltante: (v, t) => n(t) > v.A[0] && cero(L(v.A, [n(t), v.c]) - v.d),
  camino: (v, t) => cero(raiz(t) - L(v.A, v.B) - L(v.B, v.D)),
  pesos: (v, t) => { const X = par(t); return cero(L(v.A, X) + L(X, v.B) - L(v.A, v.B)) && cero(L(v.A, X) * v.q - L(X, v.B) * v.p); },
  paralelogramo: (v, t) => { const D = par(t); return cero(D[0] - v.A[0] - v.C[0] + v.B[0]) && cero(D[1] - v.A[1] - v.C[1] + v.B[1]); },
  eje: (v, t) => { const [p, q] = t.split(' : ').map(Number), k = v.vert ? 0 : 1; return cero(v.A[k] + (v.B[k] - v.A[k]) * p / (p + q)); },
  area: (v, t) => cero(n(t) - Math.abs(cordel(v.V))),
  vertice: (v, t) => { const C = par(t); return [0, 1].every(k => cero((v.A[k] + v.B[k] + C[k]) / 3 - v.G[k])); },
  alineados: (v, t) => cero(cordel([v.A, v.B, [n(t), v.yC]])),
  'de-angulo': (v, t) => cero(Math.tan(v.th * Math.PI / 180) - val(t), 0.02),
  'de-puntos': (v, t) => { const s = v.B[1] > v.A[1] ? 1 : -1; return cero(n(t) - entre([1, 0], [s * (v.B[0] - v.A[0]), s * (v.B[1] - v.A[1])]), 0.2); },
  llegada: (v, t) => cero(v.A[1] + (v.x1 - v.A[0]) * Math.tan(v.th * Math.PI / 180) - n(t), 0.06),
  'punto-pendiente': (v, t) => cero(falla(t, v.P)) && cero(falla(t, [v.P[0] + 1, v.P[1] + v.m])),
  'dos-puntos': (v, t) => cero(falla(t, v.A)) && cero(falla(t, v.B)),
  leer: (v, t) => { const y = x => (-v.C - v.A * x) / v.B; return cero(val(t) - (y(1) - y(0))); },
  cortes: (v, t) => cero(falla(t, [v.a, 0])) && cero(falla(t, [0, v.b])),
  paralela: (v, t) => cero(falla(t, v.P)) && cero(falla(t, [v.P[0] + v.u, v.P[1] + v.w])),
  perpendicular: (v, t) => cero(falla(t, v.P)) && cero(falla(t, [v.P[0] - v.w, v.P[1] + v.u])),
  angulo: (v, t) => { const a = entre([1, val(v.m1)], [1, val(v.m2)]); return cero(n(t) - Math.min(a, 180 - a), 1e-3); },
  distancia: (v, t) => cero(n(t) - minimo(v.A, v.B, v.C, v.P), 1e-3),
};
const idea = id => def.ideas.find(i => i.id === id);

test('«Ahora tú»: una sola opción cumple, rehecha aparte (300 semillas por idea), y salen todos los tipos', () => {
  const vistos = new Set();
  for (const i of def.ideas) for (let s = 0; s < 300; s++) {
    const c = i.ahoraTu.generar(s), v = c._v; vistos.add(v.tipo);
    const ok = c.opciones.filter(o => CUMPLE[v.tipo](v, String(o.texto).replace(/\u00a0/g, ' ')));
    assert.deepEqual(ok.map(o => o.id), ['c'], `${i.id} ${s}: ${plano(c.pregunta)} → ${c.opciones.map(o => o.texto).join(' / ')}`);
  }
  assert.deepEqual([...vistos].sort(), Object.keys(CUMPLE).sort());
});

test('«Así se resuelve»: la respuesta cumple, rehecha aparte (120 semillas por idea)', () => {
  for (const i of def.ideas) for (let s = 0; s < 120; s++) {
    const c = i.resuelve.generar(s), t = plano(c.respuesta).replace(/\u00a0/g, ' ');
    assert.ok(CUMPLE[c._v.tipo](c._v, t), `${i.id} ${s}: ${plano(c.enunciado)} → ${t}`);
  }
});

test('las respuestas de los ejemplos, rehechas a mano o por otro camino', () => {
  const R = {
    distancia: { 'Una distancia con raíz': Math.hypot(4, 4), 'El radio de una rueda': 13, 'La diagonal de un patio': 17, 'Falta una altura': 6, 'La cerca del corral': L([-2, 1], [2, 4]) + L([2, 4], [10, -2]), 'Dos lugares posibles': (3 + 8) + (3 - 8), 'El lado de un cuadrado': L([-1, 2], [5, 8]) / Math.SQRT2 },
    'baricentro-area': { 'Una base horizontal': 12, 'Un lado en el eje': 20, 'Área sin base horizontal': Math.abs(cordel([[0, 0], [5, 1], [2, 4]])), 'Con un vértice lejos del origen': Math.abs(cordel([[2, -1], [6, 1], [3, 5]])),
      'El área de un paralelogramo': Math.abs(cordel([[1, 1], [6, 2], [8, 5], [3, 4]])), 'La chacra de Pilar': Math.abs(cordel([[-3, 2], [4, -1], [1, 6]])), 'Un vértice con área conocida': 1 + 2 * 10 / 4, 'Un cuadrilátero en dos partes': Math.abs(cordel([[0, 0], [6, 1], [7, 5], [1, 4]])), 'Seis triángulos iguales': Math.abs(cordel([[0, 0], [9, 0], [4, 2]])) },
    pendiente: { 'Pendiente con dos puntos': -1.5, 'De 45° a un número': 1, 'Una recta horizontal': 0, 'El suplemento': Math.tan(150 * Math.PI / 180), 'De dos puntos al ángulo': 135, 'Una coordenada que falta': 7, 'La recta que gira': Math.tan(135 * Math.PI / 180) },
    ecuaciones: { 'Leer m y b': -2, 'De general a despejada': -0.4, 'Un número por hallar': -2 / 3, 'Dos tarifas': (10 - 2) / (6 - 4) },
    'paralelas-perpendiculares': { 'La misma pendiente': -3, 'Dos inclinaciones': 55, 'El ángulo entre dos rectas': 15, 'De un punto a una recta': minimo(4, -3, 9, [2, -1]), 'Un número por hallar': 2.5, 'Un ángulo de 45°': Math.tan(60 * Math.PI / 180), 'La vereda y la pista': minimo(3, -4, 2, [5, 3]) },
  };
  for (const [id, l] of Object.entries(R)) for (const [titulo, x] of Object.entries(l)) {
    const e = idea(id).ejemplos.find(q => q.titulo === titulo); assert.ok(e, `${id}: falta «${titulo}»`);
    const t = plano(e.respuesta).replace(/\u00a0/g, ' '), k = t.match(/^(\d+)√(\d+)$/), y = k ? +k[1] * Math.sqrt(+k[2]) : val(t.replace(/ .*$/, '').replace('°', ''));
    assert.ok(cero(y - x, 1e-3), `${id}, ${titulo}: ${t} y sale ${x}`);
  }
  // Ecuaciones: los puntos que cada recta tiene que contener.
  const E = { ecuaciones: { 'Con pendiente y corte': [[0, 6], [1, 2]], 'Una inclinación y un punto': [[2, 3], [3, 2]], 'Dos puntos': [[-1, -1], [2, 5]], 'El recibo de agua': [[0, 6], [1, 8]], 'Con los dos cortes': [[3, 0], [0, 2]], 'La recta de la mediana': [[1, 7], [4, 1]] },
    'paralelas-perpendiculares': { 'Una paralela por un punto': [[2, 3], [3, 7]], 'Una perpendicular por un punto': [[4, 1], [2, 2]], 'La altura de un triángulo': [[1, 5], [1 - 3, 5 + 6]], 'La mediatriz': [[2, 3], [2 - 1, 3 + 3]] } };
  for (const [id, l] of Object.entries(E)) for (const [titulo, ps] of Object.entries(l)) {
    const t = plano(idea(id).ejemplos.find(q => q.titulo === titulo).respuesta).replace(/\u00a0/g, ' ');
    for (const p of ps) assert.ok(cero(falla(t, p)), `${titulo}: ${t} no pasa por ${p}`);
  }
  const cruce = par(plano(idea('ecuaciones').ejemplos.find(q => q.titulo === 'Donde se cruzan').respuesta).replace(/\u00a0/g, ' '));
  assert.ok(cero(falla('y = 3x − 4', cruce)) && cero(falla('y = −x + 8', cruce)));
});

test('nivel 3: cinco alternativas, la respuesta entre ellas y la letra repartida', () => {
  for (const i of def.ideas) {
    const tres = i.ejemplos.filter(e => e.nivel === 3); assert.equal(tres.length, 5, i.id);
    const lugar = tres.map(e => e.alternativas.findIndex(a => plano(e.respuesta).startsWith(plano(a))));
    assert.deepEqual([...lugar].sort(), [0, 1, 2, 3, 4], `${i.id}: ${lugar}`);
  }
});

test('las seis predicciones: la correcta, rehecha aparte; cuatro conservan su pregunta y dos son nuevas', () => {
  const c = id => plano(idea(id).predice.opciones.find(o => o.correcta).texto).replace(/\u00a0/g, ' ');
  assert.equal(n(c('distancia')), L([-2, 3], [4, -5]));
  assert.equal(n(c('baricentro-area')), Math.abs(cordel([[1, 1], [2, 6], [5, 2]])));
  assert.ok(cero(falla(c('ecuaciones'), [2, 1])) && cero(falla(c('ecuaciones'), [3, 4])));
  assert.ok(cero(Math.tan(n(c('pendiente')) * Math.PI / 180) + Math.sqrt(3)));
  assert.ok(cero(entre([3, 2], [1, val(c('paralelas-perpendiculares'))]) - 90));
  assert.deepEqual(idea('pendiente').predice.opciones.map(o => o.id), ['c', 'negativo', 'sin-signo', 'treinta']);
});

test('misiones: se logran con los controles, no al empezar, y el dibujo no las regala', () => {
  for (const i of def.ideas) {
    const cs = i.juega.controles, v0 = Object.fromEntries(cs.map(c => [c.id, c.inicio]));
    assert.ok(!i.juega.mision.logrado(v0), `${i.id}: ya lograda`);
    let hay = 0; const rec = (k, v) => { if (k === cs.length) { if (i.juega.mision.logrado(v)) hay++; return; } const c = cs[k]; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) rec(k + 1, { ...v, [c.id]: Math.round(x * 100) / 100 }); };
    rec(0, {}); assert.ok(hay >= 1, `${i.id}: no se puede lograr`);
  }
});

test('controles y mesas guardados: los mismos ids y rangos de antes', () => {
  const r = i => idea(i).juega.controles.map(c => [c.id, c.min, c.max, c.paso]);
  assert.deepEqual(r('pendiente'), [['x', 1, 4, 1], ['y', -4, 4, 1]]);
  assert.deepEqual(r('ecuaciones'), [['m', -2, 2, 0.5], ['b', -3, 3, 1]]);
  assert.deepEqual(r('paralelas-perpendiculares'), [['m', -3, 3, 0.5]]);
  assert.deepEqual(def.laboratorio.map(m => [m.id, m.invitaciones.length]), [['pendiente-3d', 6], ['dos-puntos', 5], ['recta-y-punto', 4], ['triangulo-libre', 4]]);
});

test('un color por magnitud: horizontal turquesa, vertical naranja, ángulos carmín, lo pedido violeta; sin verde', () => {
  const t = require('node:fs').readFileSync(path.join(__dirname, 'recta-en-el-plano.js'), 'utf8');
  assert.ok(!/color: 'd'|c-d\b/.test(t), 'verde');
  const d = R.escena({ caso: 'teleferico', dx: 5, dy: 2 }).datos, col = id => d.rotulos.find(x => x.id === id).color;
  assert.deepEqual(['dx', 'dy', 'm', 'theta'].map(col), ['c-i', 'c-o', 'c-f', 'c-h']);
});

// ---- Auditoría del 23 dic (rutinas/auditoria/trigonometria.recta-en-el-plano.md) ----
test('Predice no trae la fórmula de su regla (contrato, punto 13)', () => {
  const datos = id => idea(id).predice.datos.map(plano).join(' | ');
  assert.ok(!/raíz|cuadrados/.test(datos('distancia')), datos('distancia'));
  assert.ok(!/mitad|valor absoluto|Área/.test(datos('baricentro-area')), datos('baricentro-area'));
});

test('un código de error nombra un solo error: quien da el avance sin sumarlo al punto de partida es SOLO-AVANCE', () => {
  const porCodigo = {};
  for (const i of def.ideas) {
    for (let s = 0; s < 200; s++) for (const o of i.ahoraTu.generar(s).opciones.filter(x => !x.correcta)) {
      const e = plano(o.siFuera);
      assert.equal(/falta sumar(lo a)? (la|las) (x|y|coordenadas) de/.test(e), o.error === 'SOLO-AVANCE', `${i.id} ${s} ${o.id} (${o.error}): ${e}`);
      (porCodigo[o.error] = porCodigo[o.error] || new Set()).add(o.id);
    }
    for (const o of i.mundo.pregunta.opciones.filter(x => !x.correcta)) (porCodigo[o.error] = porCodigo[o.error] || new Set()).add(`mundo-${i.id}-${o.id}`);
  }
  // Antes, DIST-SUMA cubría siete errores distintos (un cateto, un tramo, el camino directo…) y AREA-CAJA, seis.
  for (const [c, ids] of Object.entries(porCodigo)) assert.ok(ids.size <= 3, `${c} se usa para ${ids.size} distractores distintos: ${[...ids].join(', ')}`);
  assert.deepEqual([...porCodigo['DIST-UN-CATETO']].sort(), ['mundo-distancia-lado', 'uno']);
});

test('«El dibujo no está a escala» solo va donde hay dibujo', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => assert.equal(e.datos.some(d => /dibujo/.test(plano(d))), !!e.figura, `${i.id}, ejemplo ${k + 1}`));
});

test('la solución no repite una fracción que ya está escrita («4/3 = 4/3»)', () => {
  const i = idea('pendiente');
  for (let s = 0; s < 200; s++) for (const c of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) {
    const t = (c.solucion ? [c.solucion.ecuacion] : c.pasos.map(p => p.ecuacion)).filter(Boolean).map(plano).join(' ; ').replace(/[\s()]/g, '');
    assert.ok(!/=(−?\d+\/\d+)=\1(;|$)/.test(t), `${s}: ${t}`);
  }
});

test('lector, ronda 1: si la cuenta usa tan 45° = 1, los Datos lo traen; Mira tiene su propia voz', () => {
  for (const i of def.ideas) {
    const casos = i.ejemplos.map(e => ({ t: [e.enunciado, ...(e.pasos || []).flatMap(p => [p.texto, p.ecuacion])], d: e.datos }));
    for (let s = 0; s < 200; s++) for (const c of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) casos.push({ t: [c.pregunta], d: c.datos });
    for (const c of casos) {
      const t = c.t.filter(Boolean).map(plano).join(' '), d = c.d.map(plano).join(' | ');
      // El ejemplo que pregunta justo cuánto vale tan 45° no lo trae: sería dar la respuesta.
      if (/inclinación (es )?de (45|135)°|tan 135°|era de 45°/.test(t) && !/inclinación de 45°\. ¿Cuál es su pendiente\?/.test(t)) assert.ok(/tan 45° = 1/.test(d), `${i.id}: ${t.slice(0, 90)} → ${d}`);
    }
    assert.ok(i.mira.voz && !/conservando/.test(i.mira.voz), i.id);
  }
});
