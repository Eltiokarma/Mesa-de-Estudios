// Pruebas del generador rm-rutas-ideas: casos.json (verificados aparte en Python, ver su campo «verificacion»), los
// tipos por idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las
// cuentas del generador: lee lo que ve el alumno (el enunciado, la pregunta y la descripción de la figura) y lo resuelve
// por fuerza bruta: lista cada ruta paso a paso, cada lectura del cartel, cada pila de alturas 0 a 3 que da las dos
// vistas, cada caja de la planta, y pliega el cartón con nucleo/espacial3d.js (otro motor, no el del generador).
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const ES = require('../../nucleo/espacial3d.js');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join(' ') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const nums = s => s.match(/\d+/g).map(Number);

// ---------- Fuerza bruta ----------
// Todas las rutas de (0, …, 0) a fin, un paso de una unidad por vez en un eje; prohibido: vértices y aristas.
function rutasBruta(fin, cerrados = [], cortes = []) {
  const no = new Set(cerrados), corte = new Set(cortes.flatMap(([p, q]) => [`${p}|${q}`, `${q}|${p}`]));
  let n = 0;
  const ir = p => {
    if (no.has(p.join())) return;
    if (p.every((x, i) => x === fin[i])) { n++; return; }
    for (let e = 0; e < p.length; e++) if (p[e] < fin[e]) { const q = p.slice(); q[e]++; if (!corte.has(`${p.join()}|${q.join()}`)) ir(q); }
  };
  ir(fin.map(() => 0));
  return n;
}
// Lecturas del cartel: cada camino de la letra de arriba a una de la última fila, bajando a una vecina.
function lecturasBruta(anchos, fin) {
  const x = (r, c) => 2 * c - (anchos[r] - 1);
  let n = 0;
  const ir = (r, c) => { if (r === anchos.length - 1) { if (fin === undefined || c === fin) n++; return; } for (let d = 0; d < anchos[r + 1]; d++) if (Math.abs(x(r + 1, d) - x(r, c)) === 1) ir(r + 1, d); };
  ir(0, 0);
  return n;
}
// Todas las pilas de 3 × 3 con torres de 0 a 3 (4^9 = 262 144), agrupadas una sola vez por sus dos vistas.
let PILAS = null;
function pilasBruta(fr, la) {
  if (!PILAS) {
    PILAS = new Map();
    for (let k = 0; k < 4 ** 9; k++) {
      const t = Array.from({ length: 9 }, (_, i) => Math.floor(k / 4 ** i) % 4), M = [t.slice(0, 3), t.slice(3, 6), t.slice(6, 9)];
      const f = [0, 1, 2].map(c => Math.max(M[0][c], M[1][c], M[2][c])), l = [2, 1, 0].map(r => Math.max(...M[r])), clave = `${f}|${l}`;
      if (!PILAS.has(clave)) PILAS.set(clave, []);
      PILAS.get(clave).push(t.reduce((s, x) => s + x, 0));
    }
  }
  return PILAS.get(`${fr}|${la}`) || [];
}
// Caja a caja: la de altura z de la fila i (0 atrás) se ve de frente si ninguna fila de adelante la tapa.
function ocultosBruta(M) {
  let n = 0;
  for (let i = 0; i < 3; i++) for (let c = 0; c < 3; c++) for (let z = 0; z < M[i][c]; z++) if ([i + 1, i + 2].some(g => g < 3 && M[g][c] > z)) n++;
  return n;
}
// El cartón leído de su descripción («fila 1: A en la columna 2; …»), plegado con nucleo/espacial3d.js.
function carton(alt) {
  const filas = alt.match(/fila \d: [^;.)]+/g), cs = [], letras = [];
  filas.forEach((f, r) => { for (const [, l, c] of f.matchAll(/([A-F]) en la columna (\d)/g)) { cs.push([+c - 1, filas.length - 1 - r]); letras.push(l); } });
  const P = ES.plegar(cs), op = {};
  P.normales.forEach((nv, i) => P.normales.forEach((w, j) => { if (nv.every((x, k) => x === -w[k])) op[letras[i]] = letras[j]; }));
  return { cierra: new Set(P.normales.map(nv => nv.join())).size === 6, op, letras };
}

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), alt = p.figura ? p.figura.alt : '';
  let m;
  if ((m = t.match(/esquina B: (\d+) cuadras al este y (\d+) al norte/))) {
    const fin = [+m[1], +m[2]], o = t.match(/La esquina \((\d+); (\d+)\) está en obras/), c = t.match(/La cuadra de \((\d+); (\d+)\) a \((\d+); (\d+)\) está cortada/);
    return rutasBruta(fin, o ? [`${o[1]},${o[2]}`] : [], c ? [[`${c[1]},${c[2]}`, `${c[3]},${c[4]}`]] : []);
  }
  if ((m = t.match(/barrio de (\d+) cuadras al este y (\d+) al norte.*P es la esquina \((\d+); (\d+)\)/))) {
    const fin = [+m[1], +m[2]], P = `${m[3]},${m[4]}`, todas = rutasBruta(fin), sin = rutasBruta(fin, [P]);
    return /no pasan por P/.test(t) ? sin : todas - sin;
  }
  if (/del pueblo A al pueblo B/.test(t)) return nums(t.split('Hay ')[1]).reduce((s, x) => s * x, 1);
  if ((m = t.match(/caja de alambre de (\d+) de ancho, (\d+) de fondo y (\d+) de alto/))) {
    const pg = t.match(/El vértice \((\d+), (\d+), (\d+)\) tiene pegamento/), r = t.match(/La arista de \((\d+), (\d+), (\d+)\) a \((\d+), (\d+), (\d+)\) está rota/);
    return rutasBruta([+m[1], +m[2], +m[3]], pg ? [pg.slice(1, 4).join()] : [], r ? [[r.slice(1, 4).join(), r.slice(4, 7).join()]] : []);
  }
  if ((m = t.match(/está escrita en filas \((.+?)\)\./))) {
    const anchos = m[1].split('; ').map(f => f.split(': ')[1].split(' ').length), fin = t.match(/terminando en la letra (\d+)/);
    return lecturasBruta(anchos, fin ? +fin[1] - 1 : undefined);
  }
  if ((m = t.match(/se ven torres de (\d), (\d) y (\d) cajas\. De lado, desde la derecha y de adelante hacia atrás, de (\d), (\d) y (\d)/))) {
    const s = pilasBruta(m.slice(1, 4).map(Number), m.slice(4, 7).map(Number));
    return /máximo/.test(t) ? Math.max(...s) : Math.min(...s);
  }
  if ((m = t.match(/fila de atrás: (\d), (\d), (\d); fila del medio: (\d), (\d), (\d); fila de adelante: (\d), (\d), (\d)/))) {
    const x = m.slice(1).map(Number);
    return ocultosBruta([x.slice(0, 3), x.slice(3, 6), x.slice(6, 9)]);
  }
  if (/cartón de seis cuadros/.test(t)) {
    const C = carton(/fila 1:/.test(t) ? t : alt);
    if ((m = t.match(/opuesta a la ([A-F])/))) return C.op[m[1]];
    if (/Se arma con él una caja cúbica cerrada/i.test(t)) return C.cierra ? 'si' : 'no';
    // Tres caras juntas: la correcta es el único trío sin un par de opuestas.
    const sinOp = p.alternativas.filter(a => { const ls = a.texto.match(/[A-F]/g); return ls.every(x => ls.every(y => C.op[x] !== y)); });
    return sinOp.length === 1 ? sinOp[0].valor : null;
  }
  throw new Error(`no sé recalcular ${p._datos.tipo}: ${t}`);
}
const igual = (a, b) => a === b;

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    assert.equal(p.respuesta.valor, c.esperado, c.semilla);
    assert.equal(gen.calc.resolver(c.entrada), c.esperado, c.semilla);
  }
});

test('los hexominós: 35, y arman el cubo los mismos 11 según los dos motores', () => {
  assert.equal(gen.calc.HEXA.length, 35);
  const a = gen.calc.HEXA.map(q => gen.calc.plegar(q).cierra), b = gen.calc.HEXA.map(q => ES.plegar(q).cierra);
  assert.deepEqual(a, b);
  assert.equal(a.filter(Boolean).length, 11);
});

test('el mínimo y el máximo con dos vistas coinciden con la fuerza bruta en todos los pares de vistas posibles', () => {
  const h = [1, 2, 3], vs = h.flatMap(a => h.flatMap(b => h.map(c => [a, b, c])));
  for (const fr of vs) for (const la of vs) {
    if (Math.max(...fr) !== Math.max(...la)) continue;
    const s = pilasBruta(fr, la);
    assert.equal(gen.calc.maximo(fr, la), Math.max(...s), `${fr} ${la}`);
    assert.equal(gen.calc.minimo(fr, la), Math.min(...s), `${fr} ${la}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p._datos.idea, idea);
    assert.equal(recalcular(p), p.respuesta.valor, `${idea} ${s}`);
  }
});

test('el papel: sin figura, todo en palabras, y el recálculo coincide', () => {
  for (const tipo of Object.values(gen.TIPOS_POR_IDEA).flat()) for (let s = 0; s < 10; s++) {
    const p = gen.generar(`papel-${s}`, { tipo });
    assert.ok(!p.figura, `${tipo}: el papel no lleva figura`);
    assert.equal(recalcular(p), p.respuesta.valor, `${tipo} papel ${s}`);
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin la respuesta; texto sin NaN ni undefined', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(p.datos.length > 0);
    for (const d of p.datos) {
      assert.ok(String(d).split(/\s+/).length <= 22, d);
      if (typeof p.respuesta.valor === 'number' && p.respuesta.valor > 3) assert.ok(!new RegExp(`\\b${p.respuesta.valor}\\b`).test(d), `${s}: Datos con la respuesta`);
    }
    const txt = plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.alternativas.map(a => a.error ? a.error.explicacion : ''), p.solucion]);
    assert.ok(!/NaN|undefined|\d\.\d/.test(txt), txt);
  }
});

test('las explicaciones de los distractores numéricos dan el valor de su alternativa', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) if (!a.correcta && typeof a.valor === 'number' && a.valor > 1) assert.ok(new RegExp(`\\b${a.valor}\\b`).test(a.error.explicacion) || /no se cuenta|no sale de sumar|varios caminos/.test(a.error.explicacion), `${s}: «${a.texto}» · ${a.error.explicacion}`);
  }
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });
