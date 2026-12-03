// Pruebas del generador porcentajes: casos.json (verificados aparte, scratchpad e14/aritmetica/casos.py), los tipos por
// idea, los Datos de cada tipo, un recálculo independiente en 300 problemas por idea (lee el texto que ve el alumno y no
// usa las cuentas del generador), que cada explicación de un distractor diga el valor que tiene su alternativa y que lo
// recalcule desde su error, y que ninguna forma (la más larga, la mayor…) delate la correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const N = s => +String(s).replace(',', '.');
const uno = (xs, t) => { assert.equal(xs.length, 1, `${xs.length} respuestas para «${t}»`); return xs[0]; };

// Del texto a los números del problema y a la respuesta, sin el generador.
function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' ');
  let m;
  if ((m = t.match(/participan (\d+) alumnos, y el (\d+) %|hay (\d+) plantones de queñua, y el (\d+) %|lleva (\d+) pasajeros, y el (\d+) %/))) {
    const [B, p] = m.slice(1).filter(Boolean).map(N); return { tipo: 'parte', B, p, r: B * p / 100 };
  }
  if ((m = t.match(/(\d+) (?:alumnos presentan|plantones de queñua están|pasajeros de un tren)[^:]*: el (\d+) %|bajan (\d+) pasajeros de un tren: el (\d+) %/))) {
    const [A, p] = m.slice(1).filter(Boolean).map(N), xs = []; for (let B = 1; B < 5000; B++) if (B * p === A * 100) xs.push(B);
    return { tipo: 'base', A, p, r: uno(xs, t) };
  }
  if ((m = t.match(/^La familia de Carla ahorró S\/ (\d+) para el colegio\. Gasta el (\d+) % en la matrícula y el (\d+) % de lo que le queda/))) {
    const [B, p1, p2] = m.slice(1, 4).map(N), Q1 = B - B * p1 / 100, G2 = Q1 * p2 / 100; return { tipo: 'resto', B, p1, p2, Q1, G2, r: Q1 - G2 };
  }
  if ((m = t.match(/costaba S\/ ([\d,]+) y ahora cuesta S\/ ([\d,]+)\. ¿En qué porcentaje (subió|bajó)/))) {
    const [P0, P1] = [N(m[1]), N(m[2])]; assert.equal(P1 > P0, m[3] === 'subió', t); return { tipo: 'variacion', P0, P1, d: Math.abs(P1 - P0), r: Math.abs(P1 - P0) / P0 * 100 };
  }
  if ((m = t.match(/^Después de (subir|bajar) (\d+) %, .* cuesta S\/ ([\d,]+)\. ¿Cuánto costaba antes\?/))) {
    const c = (m[1] === 'subir' ? 1 : -1) * N(m[2]), P1 = N(m[3]); return { tipo: 'antes', c, P1, r: P1 * 100 / (100 + c) };
  }
  if ((m = t.match(/^Ana gana S\/ (\d+) al mes y Beto, S\/ (\d+)\. ¿Qué porcentaje más que Beto gana Ana\?/))) {
    const [a, b] = [N(m[1]), N(m[2])]; return { tipo: 'al-reves', a, b, r: (a - b) / b * 100 };
  }
  if ((m = t.match(/cuesta S\/ (\d+)\. Primero su precio (sube|baja) (\d+) % y después (sube|baja) (\d+) %/))) {
    const P0 = N(m[1]), c1 = (m[2] === 'sube' ? 1 : -1) * N(m[3]), c2 = (m[4] === 'sube' ? 1 : -1) * N(m[5]);
    return { tipo: 'final', P0, c1, c2, r: P0 * (100 + c1) * (100 + c2) / 10000 };
  }
  if ((m = t.match(/descuento de (\d+) % y, sobre ese precio, otro de (\d+) %/))) {
    const [d1, d2] = [N(m[1]), N(m[2])], paga = (100 - d1) * (100 - d2) / 100; return { tipo: 'unico', d1, d2, paga, r: 100 - paga };
  }
  if ((m = t.match(/rectangular (aumenta|disminuye) (\d+) % y su ancho (aumenta|disminuye) (\d+) %/))) {
    const ca = (m[1] === 'aumenta' ? 1 : -1) * N(m[2]), cb = (m[3] === 'aumenta' ? 1 : -1) * N(m[4]); return { tipo: 'area', ca, cb, r: (100 + ca) * (100 + cb) / 100 };
  }
  if ((m = t.match(/compró (un|una) .* a S\/ (\d+) y (lo|la) vendió a S\/ (\d+)\. ¿Qué porcentaje del precio de (costo|venta)/))) {
    assert.equal(m[1] === 'una', m[3] === 'la', `concordancia: «${t}»`);
    const [Pc, Pv] = [N(m[2]), N(m[4])], G = Pv - Pc; return { tipo: 'ganancia', Pc, Pv, G, sobre: m[5], r: G / (m[5] === 'costo' ? Pc : Pv) * 100 };
  }
  if ((m = t.match(/a S\/ (\d+)\. Quiere ganar el (\d+) % del costo aunque haga una rebaja del (\d+) %/))) {
    const [Pc, g, d] = m.slice(1, 4).map(N), Pv = Pc * (100 + g) / 100; return { tipo: 'lista', Pc, g, d, Pv, r: Pv * 100 / (100 - d) };
  }
  if ((m = t.match(/compra (\d+) \S+ a S\/ (\d+) cada \S+ y paga S\/ (\d+) de transporte\. Llegan (\d+) \S+\. .* ganar el (\d+) % del costo total/))) {
    const [n, c, e, k, g] = m.slice(1, 6).map(N), total = n * c + e; return { tipo: 'unidad', n, c, e, k, g, total, r: total * (100 + g) / 100 / (n - k) };
  }
  if ((m = t.match(/tiene (\d+) alumnos en el turno mañana y (\d+) en el turno tarde\. Participa en el coro el (\d+) % de la mañana y el (\d+) % de la tarde/))) {
    const [n1, n2, p1, p2] = m.slice(1, 5).map(N), a1 = n1 * p1 / 100, a2 = n2 * p2 / 100; return { tipo: 'global', n1, n2, p1, p2, a1, a2, r: (a1 + a2) / (n1 + n2) * 100 };
  }
  if ((m = t.match(/(\d+) varones aprobaron y (\d+) desaprobaron; (\d+) mujeres aprobaron y (\d+) desaprobaron\. ¿Qué porcentaje de los que (aprobaron|desaprobaron) son (varones|mujeres)\?/))) {
    const M = [[N(m[1]), N(m[2])], [N(m[3]), N(m[4])]], c = m[5] === 'aprobaron' ? 0 : 1, f = m[6] === 'varones' ? 0 : 1;
    const v = M[f][c], col = M[0][c] + M[1][c], fila = M[f][0] + M[f][1], tot = M[0][0] + M[0][1] + M[1][0] + M[1][1];
    return { tipo: 'tabla', v, col, fila, tot, r: v / col * 100 };
  }
  if ((m = t.match(/hay (\d+) alumnos, y el (\d+) % va a un simulacro\. En el turno tarde va el (\d+) %\. De los dos turnos juntos va el (\d+) %/))) {
    const [n1, p1, p2, pg] = m.slice(1, 5).map(N), xs = []; for (let n2 = 1; n2 < 3000; n2++) if (n1 * p1 + n2 * p2 === pg * (n1 + n2)) xs.push(n2);
    return { tipo: 'tamano', n1, p1, p2, pg, r: uno(xs, t) };
  }
  if ((m = t.match(/El valor de venta de .* es S\/ (\d+)\. ¿Cuánto es el total/))) { const V = N(m[1]); return { tipo: 'total', V, r: V * 118 / 100 }; }
  if ((m = t.match(/tiene un total de S\/ ([\d,]+), con el IGV del 18 % incluido\. ¿Cuánto es el IGV\?/))) {
    const T = N(m[1]), V = T * 100 / 118; return { tipo: 'igv', T, V, r: Math.round((T - V) * 100) / 100 };
  }
  if ((m = t.match(/precio de lista de S\/ ([\d,]+), con el IGV del 18 % incluido, y una rebaja del (\d+) %/))) {
    const PL = N(m[1]), d = N(m[2]), T = PL * (100 - d) / 100, V = T * 100 / 118; return { tipo: 'lista-igv', PL, d, T, V, r: Math.round((T - V) * 100) / 100 };
  }
  throw new Error(`no reconozco «${t}»`);
}
const recalcular = p => leer(p).r;

// El valor que da cada error, rehecho aquí desde lo leído (no desde el generador).
const ERRORES = {
  parte: q => [q.B - q.r, q.B / q.p, q.p, q.B * q.p / 10],
  base: q => [q.A * q.p / 100, q.A * q.p, q.A * 100 / (100 - q.p), q.A + q.A * q.p / 100],
  resto: q => [q.B * (100 - q.p1 - q.p2) / 100, q.Q1, q.G2, q.B - q.r],
  variacion: q => [q.d / q.P1 * 100, q.d, q.P1 / q.P0 * 100],
  antes: q => [q.P1 * (1 - q.c / 100), q.P1 * (1 + q.c / 100), q.P1 - q.c],
  'al-reves': q => [(q.a - q.b) / q.a * 100, q.a / q.b * 100, q.a - q.b],
  final: q => [q.P0 * (1 + (q.c1 + q.c2) / 100), q.P0 * (1 + q.c1 / 100), q.P0 * (1 + q.c2 / 100)],
  unico: q => [q.d1 + q.d2, q.paga, q.d1 * q.d2 / 100],
  area: q => [100 + q.ca + q.cb, 100, q.r < 100 ? 100 - q.r : 100 + q.r],
  ganancia: q => [q.G / (q.sobre === 'costo' ? q.Pv : q.Pc) * 100, q.Pv / q.Pc * 100, q.G],
  lista: q => [q.Pc / (1 - q.g / 100) / (1 - q.d / 100), q.Pv * (1 + q.d / 100), q.Pc * (1 + (q.g + q.d) / 100), q.Pv],
  unidad: q => [q.total * (1 + q.g / 100) / q.n, q.n * q.c * (1 + q.g / 100) / (q.n - q.k), q.c * (1 + q.g / 100), q.total / (1 - q.g / 100) / (q.n - q.k)],
  global: q => [(q.p1 + q.p2) / 2, q.p1 + q.p2, q.a1 + q.a2, q.n1 > q.n2 ? q.p1 : q.p2],
  tabla: q => [q.v / q.fila * 100, q.v / q.tot * 100, q.col / q.tot * 100],
  tamano: q => [q.n1, q.n1 * (q.p2 - q.pg) / (q.pg - q.p1), q.n1 + q.r, q.r * q.p2 / 100],
  total: q => [q.V / 0.82, q.V + 18, 0.18 * q.V, 0.82 * q.V],
  igv: q => [0.18 * 0.82 * q.T, 0.18 * q.T, q.V, q.T - 18],
  'lista-igv': q => [0.18 * 0.82 * q.T, 0.18 * q.T, q.PL - q.PL / 1.18, q.V],
};
// El número que muestra una alternativa («S/ 12,50», «37,5 %», «Aumenta 4 %» → 104, «No cambia» → 100).
const numDe = t => {
  if (t === 'No cambia') return 100;
  const m = t.match(/^(Aumenta|Disminuye) ([\d,]+) %$/); if (m) return m[1] === 'Aumenta' ? 100 + N(m[2]) : 100 - N(m[2]);
  return N(t.replace(/^S\/ /, '').replace(/(\d)\s(?=\d{3})/g, '$1').replace(/\s.*$/, ''));
};

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, String(c.semilla));
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < 1e-9, `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) {
      const p = gen.generar(`t-${s}`, { idea });
      assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`); vistos.add(p._datos.tipo);
      assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
      assert.ok(Math.abs(p.respuesta.valor - recalcular(p)) < 1e-6, `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
      assert.ok(Math.abs(p.respuesta.valor - gen.calc.resolver(p._datos)) < 1e-6, `${idea} ${s}: resolver`);
      assert.ok(Math.abs(numDe(p.alternativas.find(a => a.correcta).texto) - p.respuesta.valor) < 0.006, `${idea} ${s}: la correcta se ve mal`);
    }
    assert.equal(vistos.size, 3, `${idea}: salen ${[...vistos].join(', ')}`);
  }
});

test('cada distractor sale de un error rehecho aquí y su explicación dice su valor exacto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`e-${s}`, { idea }), q = leer(p), vals = ERRORES[q.tipo](q);
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(vals.some(x => Math.abs(x - a.valor) < 1e-6), `${idea} ${s}: ${a.texto} no sale de ningún error rehecho (${vals.join(', ')})`);
      assert.ok(a.error.explicacion.includes(a.texto), `${idea} ${s}: la explicación de ${a.texto} no dice su valor: «${a.error.explicacion}»`);
      const shown = numDe(a.texto);
      assert.ok(Math.abs(shown - a.valor) < 0.051, `${idea} ${s}: ${a.texto} no es ${a.valor}`);
      assert.ok(Math.abs(a.valor - p.respuesta.valor) >= 0.02 * Math.abs(p.respuesta.valor), `${idea} ${s}: a menos del 2 %`);
    }
  }
});

test('la forma no delata la correcta: ni la más larga, ni la más corta, ni la mayor, ni la menor pasan del azar + 10 puntos', () => {
  const reglas = { larga: 0, corta: 0, mayor: 0, menor: 0 };
  let n = 0, azar = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const alt = gen.generar(`f-${s}`, { idea }).alternativas, c = alt.find(a => a.correcta), L = a => a.texto.length;
    n++; azar += 1 / alt.length;
    if (L(c) === Math.max(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.larga++;
    if (L(c) === Math.min(...alt.map(L)) && alt.filter(a => L(a) === L(c)).length === 1) reglas.corta++;
    if (c.valor === Math.max(...alt.map(a => a.valor))) reglas.mayor++;
    if (c.valor === Math.min(...alt.map(a => a.valor))) reglas.menor++;
  }
  for (const [r, k] of Object.entries(reglas)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} % (azar ${(100 * azar / n).toFixed(1)} %)`);
});

test('dentro de cada tipo, la correcta no es casi siempre la mayor ni la menor', () => {
  const por = {};
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 600; s++) {
    const p = gen.generar(`g-${s}`, { idea }), V = p.alternativas.map(a => a.valor), c = p.respuesta.valor, x = por[p._datos.tipo] = por[p._datos.tipo] || { n: 0, mayor: 0, menor: 0 };
    x.n++; if (c === Math.max(...V)) x.mayor++; if (c === Math.min(...V)) x.menor++;
  }
  for (const [tipo, x] of Object.entries(por)) for (const r of ['mayor', 'menor']) assert.ok(x[r] / x.n <= 0.6, `${tipo}, ${r}: ${(100 * x[r] / x.n).toFixed(1)} %`);
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; nada roto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const visto = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' | ') + JSON.stringify(p.solucion) + p.alternativas.filter(a => a.error).map(a => a.error.explicacion).join(' ');
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|(^|[^\d,])1 (alumnos|plantones|pasajeros|soles)\b|(^|\D)\d \d{3}(?!\d)|S\/ \d+,\d(?!\d)/.test(visto), `${idea} ${s}: ${visto}`);
  }
});

probarGenerador(gen, { semillas: 300, recalcular, igual: (a, b) => Math.abs(a - b) < 1e-6 });

test('respaldo: AR1 y AR2 documentados, AR3 y AR4 parciales, con su fuente; los demás, hipótesis', () => {
  const R = { AR1: 'documentado', AR2: 'documentado', AR3: 'parcial', AR4: 'parcial' };
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    for (const a of gen.generar(s, { idea }).alternativas) if (a.error) {
      assert.equal(a.error.respaldo, R[a.error.id] || 'hipotesis', a.error.id);
      if (R[a.error.id]) assert.ok(a.error.fuente);
    }
  }
});

// Auditoría (3 dic): cada cosa con un precio creíble. Antes salían un balón de vóley de S/ 8, un kilo de quinua de
// S/ 200, una bicicleta de S/ 50 y un libro de S/ 800.
test('precios creíbles: cada cosa en su rango de soles', () => {
  const RANGOS = [[/pasaje de bus a Cusco/, 20, 180], [/kilo de quinua/, 4, 30], [/entrada al museo/, 5, 60], [/balón de vóley/, 20, 180],
    [/caja de témperas/, 4, 40], [/una impresora/, 250, 1000], [/unos audífonos/, 30, 300], [/una bicicleta/, 300, 1000], [/un horno/, 150, 800]];
  for (const idea of ['variacion', 'igv']) for (let s = 0; s < 400; s++) {
    const p = gen.generar(`c-${s}`, { idea }), t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    const precios = (t.match(/S\/\s?[\d,]+/g) || []).map(x => N(x.replace(/S\/\s?/, '')));
    for (const [re, lo, hi] of RANGOS) if (re.test(t)) for (const v of precios) assert.ok(v >= lo && v <= hi, `«${t}»: S/ ${v}`);
  }
  for (let s = 0; s < 200; s++) {
    const p = gen.generar(`c-${s}`, { idea: 'base' }), t = plano(p.enunciado);
    assert.ok(!/en un libro/.test(t), t);
  }
});
