// Pruebas del generador traslados-y-puntos-cardinales-practica: casos.json (resueltos aparte en Python, ver «verificacion»),
// los tipos por idea y un recálculo independiente desde el enunciado: el camino se anda paso a paso sobre la hoja o el
// terreno, la torre se resuelve buscando entre todas sus posiciones y los objetos pasan de uno en uno.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? '') : String(x ?? ''));

// ---------- Cuentas aparte ----------
const memo = {};
function minimo(n) {   // búsqueda en anchura sobre las 3ⁿ posiciones
  if (memo[n]) return memo[n];
  const fin = 'C'.repeat(n), vistos = new Set(['A'.repeat(n)]); let cola = [...vistos], pasos = 0;
  while (!vistos.has(fin)) {
    const sig = [];
    for (const e of cola) for (const de of 'ABC') { const i = e.indexOf(de); if (i < 0) continue; for (const a of 'ABC') { if (a === de) continue; const j = e.indexOf(a); if (j >= 0 && j < i) continue; const f = e.slice(0, i) + a + e.slice(i + 1); if (!vistos.has(f)) { vistos.add(f); sig.push(f); } } }
    cola = sig; pasos++;
  }
  return (memo[n] = pasos);
}
const V = { norte: [0, 1], sur: [0, -1], este: [1, 0], oeste: [-1, 0] };
const andar = tr => { let x = 0, y = 0, L = 0; for (const [d, k] of tr) for (let i = 0; i < k; i++) { x += V[d][0]; y += V[d][1]; L++; } return { x, y, L }; };
const lugar = (x, y, uni) => { const f = (k, r) => `${Math.abs(k)} ${Math.abs(k) === 1 ? uni.slice(0, -1) : uni} al ${r}`; return [y ? f(y, y > 0 ? 'norte' : 'sur') : '', x ? f(x, x > 0 ? 'este' : 'oeste') : ''].filter(Boolean).join(' y ') || 'En la salida'; };
const pasar = (a, b, vale) => { for (let p = 0; p <= a; p++) if (vale(a - p, b + p)) return p; return null; };
const unidad = t => t.match(/avanza \d+ (cuadra|metro|kilómetro|paso)/)[1] + 's';

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`, N = s => s.match(/\d+/g).map(Number);
  let m;
  if ((m = t.match(/flecha del norte apunta (?:a la |hacia )(derecha|abajo|izquierda) de la hoja/))) {
    // La hoja se gira hasta que la flecha quede arriba.
    const giro = { derecha: 1, abajo: 2, izquierda: 3 }[m[1]], H = { 'hacia arriba': 0, 'a la derecha': 1, 'hacia abajo': 2, 'a la izquierda': 3 };
    const tr = [...t.split('en el plano avanza')[1].matchAll(/(\d+)(?: \S+?)?? (hacia arriba|a la derecha|hacia abajo|a la izquierda)/g)].map(q => [['norte', 'este', 'sur', 'oeste'][(H[q[2]] - giro + 4) % 4], +q[1]]);
    assert.equal(tr.length, 3, t);
    const f = andar(tr); return lugar(f.x, f.y, unidad(t.replace('en el plano ', '')));
  }
  if (/avanza \d+/.test(t)) {
    const tr = [...t.matchAll(/(\d+)(?: \S+)? al (norte|sur|este|oeste)/g)].map(q => [q[2], +q[1]]), f = andar(tr);
    if (/con el menor recorrido/.test(t)) return lugar(-f.x, -f.y, unidad(t));
    return /menos mide el regreso/.test(t) ? f.L - Math.hypot(f.x, f.y) : Math.hypot(f.x, f.y);
  }
  if ((m = t.match(/de Hanói de (\d+) discos se muda con (\d+)/))) { assert.equal(minimo(+m[1]), +m[2]); return minimo(+m[1] + 1); }
  if ((m = t.match(/mudó una torre de Hanói con ([\d\s]+) movimientos/))) { for (let n = 1; n < 11; n++) if (minimo(n) === +m[1].replace(/\s/g, '')) return n; }
  if ((m = t.match(/de Hanói de (\d+) discos .* Ya hizo (\d+)/))) return minimo(+m[1]) - +m[2];
  if ((m = t.match(/de Hanói de (\d+) discos/))) return minimo(+m[1] - 1);
  if ((m = t.match(/grupo 1 tiene las fichas ([^.]+)\. El grupo 2 tiene las fichas ([^.]+)\./))) {
    const A = N(m[1]), B = N(m[2]), s = xs => xs.reduce((a, b) => a + b, 0), ok = A.filter((x, i) => s(A.filter((_, j) => j !== i)) === s([...B, x]));
    assert.equal(ok.length, 1); return ok[0];
  }
  const [a, b] = N(t.split('.')[0]);
  if ((m = t.match(/tenga (\d+) más que/))) return pasar(a, b, (x, y) => y - x === +m[1]);
  if ((m = t.match(/Primero pasan (\d+) del grupo menor/))) return pasar(a + +m[1], b - +m[1], (x, y) => x === y);
  return pasar(a, b, (x, y) => x === y);
}
const igual = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 : a === b);

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 24);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(p._datos, c.entrada, c.semilla);
    if (Array.isArray(c.esperado)) assert.deepEqual(gen.calc.netos(c.entrada.tr), c.esperado, c.semilla);   // netos: este y norte
    else assert.ok(igual(c.esperado, p.respuesta.valor) && igual(c.esperado, gen.calc.resolver(c.entrada)), `${c.semilla}: ${p.respuesta.valor} y no ${c.esperado}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const salen = new Set();
    for (let s = 0; s < 200; s++) {
      const p = gen.generar(s, { idea }); salen.add(p._datos.tipo);
      assert.equal(p._datos.idea, idea);
      assert.ok(igual(recalcular(p), p.respuesta.valor), `${idea} ${s}: ${recalcular(p)} y no ${p.respuesta.valor}`);
    }
    assert.deepEqual([...salen].sort(), tipos.slice().sort());
  }
});

test('el motor de la práctica y el de la teoría dan lo mismo', () => {
  const M = require('../../contenido/teoria/razonamiento-matematico/traslados-y-puntos-cardinales.js')._motor;
  for (let n = 1; n < 12; n++) assert.equal(gen.calc.minMov(n), M.minMov(n));
  for (let s = 0; s < 200; s++) { const { tr } = gen.generar(s, { idea: 'camino-y-flecha' })._datos, t = M.trayecto(tr); assert.deepEqual(gen.calc.netos(tr), [t.x, t.y]); }
});

test('Datos de 22 palabras o menos; texto sin decimales con punto; ninguna incorrecta a menos de 2 % de la correcta', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), c = p.respuesta.valor;
    assert.ok(p.datos.length); for (const d of p.datos) assert.ok(d.split(/\s+/).length <= 22, d);
    assert.ok(!/\d\.\d/.test(plano([p.enunciado, p.pregunta, p.alternativas.map(a => a.texto), p.solucion])));
    if (typeof c === 'number') for (const a of p.alternativas) if (!a.correcta) assert.ok(Math.abs(a.valor - c) / c >= 0.02, `${s}: ${a.texto}`);
  }
});

// Auditoría (23 dic 2026): en «meta», la explicación de una incorrecta decía «así el primero sigue con más», y con una
// diferencia menor que la pedida eso era falso. Lo que una explicación afirma del resultado se comprueba pasando de uno en uno.
test('«meta»: ninguna explicación dice que un grupo «sigue con más» o «queda igual» si con ese valor no pasa', () => {
  let vistos = 0;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { tipo: 'meta' }), { a, b, m } = p._datos;
    for (const x of p.alternativas) {
      if (x.correcta) continue;
      const fa = a - x.valor, fb = b + x.valor, e = x.error.explicacion;
      if (/sigue con más/.test(e)) assert.ok(fa > fb, `${s}: «${e}» con ${x.valor}: quedan ${fa} y ${fb}`);
      if (/quedan iguales/.test(e)) { assert.equal(fa, fb, `${s}: «${e}»`); vistos++; }
      const c = /tiene que cambiar (\d+), no (\d+)/.exec(e);
      if (c) { assert.equal(+c[1], a - b + m, `${s}: ${e}`); assert.equal(+c[2], 2 * x.valor, `${s}: ${e}`); vistos++; }
    }
  }
  assert.ok(vistos > 300);
});

probarFugas(gen, { semillas: 1800 });
probarGenerador(gen, { semillas: 400, recalcular, igual });
