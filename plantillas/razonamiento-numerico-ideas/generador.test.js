// Pruebas del generador razonamiento-numerico-ideas: casos.json (verificados aparte, scratchpad e11/aritmetica/casos.py),
// los tipos por idea, los Datos de cada tipo y un recálculo independiente en 300 problemas por idea. El recálculo no usa
// las cuentas del generador: lee el texto que ve el alumno y prueba por fuerza bruta todo valor posible, y exige que uno
// solo cumpla el enunciado tal como está escrito.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x === undefined ? x : /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const VALORES = [[/gallinas y cuyes/, 2, 4, /cuyes/], [/motos y mototaxis/, 2, 3, /mototaxis/], [/de S\/ 2 y de S\/ 5/, 2, 5, /de S\/ 5/],
  [/de niño y de adulto/, 3, 5, /de adulto/], [/escolares y generales/, 5, 10, /generales/]];
const NOM = ['Ana', 'Beto', 'Caro'];

function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  let xs;
  if (['caro', 'barato', 'exceso'].includes(tipo)) {
    const [, a, b, segundo] = VALORES.find(x => x[0].test(t)), pide = t.slice(t.lastIndexOf('¿'));
    if (/más que el doble/.test(t)) { const [E] = re(t, `son ${N} más que el doble`); const s = new Set(); for (const n of rango(1, 120)) for (const x of rango(0, n)) if (a * (n - x) + b * x === 2 * n + E) s.add(x); xs = [...s]; }
    else { const [n, T] = re(t, `(?:hay|vendieron|vendió) ${N} [^,]*?,.*?(?:tienen|suman S\\/|juntaron S\\/|juntó S\\/) ${N}`); xs = rango(0, n).filter(x => a * (n - x) + b * x === T); if (!segundo.test(pide)) xs = xs.map(x => n - x); }
  } else if (['incorrectas', 'correctas', 'blancos'].includes(tipo)) {
    const [n, pp, q] = re(t, `tiene ${N} preguntas; cada correcta suma ${N} puntos y cada incorrecta quita ${N}`);
    const b = /dejó/.test(t) ? re(t, `dejó ${N} en blanco`)[0] : 0, [P] = re(t, `sacó ${N} puntos`), m = n - b;
    xs = rango(0, m).filter(x => pp * (m - x) - q * x === P); if (/respondió bien/.test(t)) xs = xs.map(x => m - x);
  } else if (['monedero', 'piensa', 'doble'].includes(tipo)) {
    const ops = [];
    for (const m of t.matchAll(/(otro tanto)|(el doble de lo que tenía)|recibió S\/ (\d+)|gastó S\/ (\d+)|multiplico por (\d+)|divido entre (\d+)|le sumo (\d+)|le resto (\d+)/g)) {
      if (m[1]) ops.push(x => x * 2); else if (m[2]) ops.push(x => x * 3); else if (m[3]) ops.push(x => x + +m[3]); else if (m[4]) ops.push(x => x - +m[4]);
      else if (m[5]) ops.push(x => x * +m[5]); else if (m[6]) ops.push(x => x / +m[6]); else if (m[7]) ops.push(x => x + +m[7]); else ops.push(x => x - +m[8]);
    }
    const [F] = /Pienso/.test(t) ? re(t, `obtengo ${N}`) : re(t, `le quedaron S\\/ ${N}`);
    xs = rango(1, 3000).filter(x => { let y = x; for (const o of ops) { y = o(y); if (!Number.isInteger(y) || y < 0) return false; } return y === F; });
  } else if (['dos', 'tres', 'tres-largo'].includes(tipo)) {
    const n = /Caro/.test(t.split('.')[0]) ? 3 : 2, orden = t.match(/Pierden, en orden, ([^.]+)\./)[1].split(/, | y /).map(x => NOM.indexOf(x.trim()));
    const fin = /cada uno tiene/.test(t) ? Array(n).fill(re(t, `cada uno tiene ${N}`)[0]) : NOM.slice(0, n).map(x => re(t, `${x} ${N}`)[0]);
    const pide = NOM.indexOf(re(t, '¿Con cuántas empezó (\\S+)\\?')[0]), tot = fin.reduce((s, y) => s + y, 0);
    const jugar = c0 => { let c = c0.slice(); for (const L of orden) { const pago = c.reduce((s, y, j) => (j === L ? s : s + y), 0); if (c[L] < pago) return null; c = c.map((y, j) => (j === L ? y - pago : 2 * y)); } return c; };
    xs = [];
    if (n === 2) { for (const a of rango(0, tot)) { const f = jugar([a, tot - a]); if (f && f.every((y, j) => y === fin[j])) xs.push([a, tot - a][pide]); } }
    else for (const a of rango(0, tot)) for (const b of rango(0, tot - a)) { const c = [a, b, tot - a - b], f = jugar(c); if (f && f.every((y, j) => y === fin[j])) xs.push(c[pide]); }
  } else if (tipo === 'abba') { const [S] = re(t, `AB \\+ BA = ${N}`); xs = [...new Set(rango(1, 9).flatMap(a => rango(1, 9).filter(b => 11 * (a + b) === S).map(b => a + b)))]; }
  else if (tipo === 'aaa') { const [S] = re(t, `AAA = ${N}`); xs = rango(1, 9).filter(a => 123 * a === S); }
  else if (tipo === 'aaabbb') { const [S] = re(t, `BBB = ${N}`); xs = [...new Set(rango(1, 9).flatMap(a => rango(1, 9).filter(b => 111 * (a + b) === S).map(b => a + b)))]; }
  else if (tipo === 'cuenta') { const [S] = re(t, `AB \\+ BA = ${N}`); xs = [rango(1, 9).flatMap(a => rango(1, 9).filter(b => 11 * (a + b) === S)).length]; }
  else {
    const [T] = re(t, `hay S\\/ ${N}`), cs = rango(0, Math.floor(T / 5)).filter(k => (T - 5 * k) % 2 === 0).map(k => [k, (T - 5 * k) / 2]);
    if (tipo === 'maneras') xs = [cs.length];
    else { const [m] = re(t, `en total hay ${N} monedas`); xs = cs.filter(c => c[0] + c[1] === m).map(c => c[0]); }
  }
  assert.equal(xs.length, 1, `${xs.length} respuestas para «${t}»`);
  return xs[0];
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada, String(c.semilla));
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con 300 semillas, y el recálculo coincide', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
  }
});

test('las alternativas incorrectas dan valores enteros distintos de la correcta, cada una con su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) {
      assert.ok(Number.isInteger(a.valor) && a.valor > 0, `${idea} ${s}: ${a.valor}`);
      if (!a.correcta) { assert.ok(!casi(a.valor, p.respuesta.valor), `${idea} ${s}`); assert.ok(a.error && a.error.id && a.error.explicacion, `${idea} ${s}`); }
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b/.test(plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + JSON.stringify(p.solucion)), `${idea} ${s}`);
  }
});

probarGenerador(gen, { semillas: 300, recalcular, igual: casi });

test('precios creíbles: nada pasa de S/ 400 (300 semillas por idea)', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const t = plano(gen.generar(`c-${s}`, { idea }).enunciado);
    for (const [, x] of t.matchAll(/S\/ ([\d  ]+)/g)) assert.ok(num(x) <= 400, `${idea} ${s}: «${t}»`);
  }
});

// Cierre (1 dic): los Datos traen hechos, no el método (lector en frío), y RN-TODO y RN-CLAVE son siempre parciales.
test('datos sin la fórmula del método; RN-TODO y RN-CLAVE con respaldo parcial y su fuente', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(s, { idea });
    const d = p.datos.join(' / ');
    assert.ok(!/x = \(|cuántos valen b|Con puntos que se restan|duplica sus canicas/.test(d), `${idea} ${s}: ${d}`);
    if (p._datos.fin && p._datos.fin.length === 2) assert.ok(!/cada uno de los otros/.test(d), `${idea} ${s}`);
    for (const a of p.alternativas) if (a.error && /RN-(TODO|CLAVE)/.test(a.error.id)) {
      assert.equal(a.error.respaldo, 'parcial', `${idea} ${s} ${a.error.id}`);
      assert.ok(a.error.fuente, `${idea} ${s} ${a.error.id}`);
    }
  }
});
