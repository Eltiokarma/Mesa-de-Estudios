// Pruebas del generador analisis-combinatorio: casos.json (contados aparte), tipos por idea y un recálculo independiente
// que lee el texto que ve el alumno y cuenta por enumeración bruta, uno por uno, sin fórmulas. Además: cada distractor dice
// su valor, y la forma no delata la correcta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const nums = s => (s.match(/\d+/g) || []).map(Number);
const hasta = n => Array.from({ length: n }, (_, i) => i);

// Todas las listas de largo r con elementos de xs; `sirve` corta las que ya no pueden cumplir.
function* listas(xs, r, repite, pre = []) {
  if (pre.length === r) { yield pre; return; }
  for (const x of xs) if (repite || !pre.includes(x)) yield* listas(xs, r, repite, [...pre, x]);
}
const contar = (it, sirve = () => true) => { let k = 0; for (const x of it) if (sirve(x)) k++; return k; };
const crece = xs => xs.every((x, i) => !i || xs[i - 1] < x);
const filas = n => listas(hasta(n), n, false);
const grupos = (n, r) => { const out = []; const ir = (d, g) => { if (g.length === r) { out.push(g); return; } for (let i = d; i < n; i++) ir(i + 1, [...g, i]); }; ir(0, []); return out; };
// Rondas: una fila representa a su ronda si es la menor de sus giros (y, en el aro, también de sus reflejos).
const giros = xs => xs.map((_, g) => xs.slice(g).concat(xs.slice(0, g)));
const menor = (xs, reflejo) => { const v = giros(xs).concat(reflejo ? giros([...xs].reverse()) : []), k = xs.join(); return v.every(y => k <= y.join()); };
const palabras = pal => { const c = {}; for (const x of pal) c[x] = (c[x] || 0) + 1; const ir = q => { if (!q) return 1; let t = 0; for (const k of Object.keys(c)) if (c[k]) { c[k]--; t += ir(q - 1); c[k]++; } return t; }; return ir(pal.length); };
const caminos = (a, b) => (a && b ? caminos(a - 1, b) + caminos(a, b - 1) : 1);
const memo = {}, una = (k, f) => (memo[k] === undefined ? (memo[k] = f()) : memo[k]);

function leer(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), N = nums(t); let m;
  const da = (tipo, f) => ({ tipo, r: una(`${tipo}|${t.replace(/[^\d]+/g, ' ')}|${(t.match(/de ([A-Z]+),/) || [])[1]}`, f) });
  if (/todo se puede combinar/.test(t)) return da('canasta', () => contar((function* () { for (const a of hasta(N[0])) for (const b of hasta(N[1])) for (const c of hasta(N[2])) yield [a, b, c]; })()));
  if (/Sin mezclar las dos clases/.test(t)) return da('dos-lineas', () => { let k = 0; for (const a of hasta(N[0])) for (const b of hasta(N[1])) k++; for (const a of hasta(N[2])) for (const b of hasta(N[3])) k++; return k; });
  if (/ un solo vestuario| una sola (bebida|clase)/.test(t)) return da('plato-bebida', () => { let k = 0; for (const a of hasta(N[0])) for (const b of hasta(N[1] + N[2])) k++; return k; });
  if (/Nadie ocupa más de un lugar/.test(t)) return da('puestos', () => contar(listas(hasta(N[0]), N[1], false)));
  if (/se pueden repetir, y se usan/.test(t)) return da('clave', () => contar(listas(hasta(N[0]), N[1], true)));
  if ((m = t.match(/cifras del 0 al (\d)/))) return da('numeros', () => { let k = 0; for (let x = 100; x < 1000; x++) if ([...String(x)].every(c => +c <= +m[1])) k++; return k; });
  if (/frente a frente/.test(t)) return da('opuestos', () => contar(filas(N[0]), x => Math.abs(x.indexOf(0) - x.indexOf(1)) === N[0] / 2 && menor(x)));
  if (/se puede girar y voltear/.test(t)) return da('aro', () => contar(filas(N[0]), x => menor(x, true)));
  if (/Girar a todos no da otra forma; el reflejo sí/.test(t)) return da('ronda', () => contar(filas(N[0]), x => menor(x)));
  if ((m = t.match(/Se ordenan las (\d) letras de ([A-Z]+),/))) { assert.equal(m[2].length, +m[1]); return da('palabra', () => palabras(m[2])); }
  if (/iguales entre sí/.test(t)) return da('colores', () => palabras('a'.repeat(N[0]) + 'b'.repeat(N[1]) + (N[2] ? 'c' : '')));
  if (/cuadras al este/.test(t)) return da('calles', () => caminos(N[0], N[1]));
  if (/^De \d+ \S+ se eligen/.test(t)) return da('grupo', () => grupos(N[0], N[1]).length);
  if (/cada par de/.test(t)) return da('pares', () => grupos(N[0], 2).length);
  if (/para elegir/.test(t)) return da('mixto', () => grupos(N[2] + N[3], N[0] + N[1]).filter(g => g.filter(i => i < N[2]).length === N[0]).length);
  if (/van junt[oa]s, en cualquier orden/.test(t)) return da('juntos', () => contar(filas(N[0]), x => { const l = hasta(N[1]).map(i => x.indexOf(i)); return Math.max(...l) - Math.min(...l) === N[1] - 1; }));
  if (/no pueden quedar seguidos/.test(t)) return da('separados', () => contar(filas(N[0]), x => Math.abs(x.indexOf(0) - x.indexOf(1)) > 1));
  if (/tienen al menos un/.test(t)) return da('al-menos', () => grupos(N[0] + N[1], N[2]).filter(g => g.some(i => i >= N[0])).length);
  throw new Error(`no reconozco «${t}»`);
}
const numDe = t => +t.replace(/(\d)\s(?=\d{3})/g, '$1').match(/^\d+/)[0];

test('casos.json: cada caso da la respuesta esperada (contada aparte), uno por tipo', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.opciones); assert.deepEqual(JSON.parse(JSON.stringify(p._datos)), c.entrada); assert.equal(p.respuesta.valor, c.esperado.respuesta); assert.equal(gen.calc.resolver(c.entrada), c.esperado.respuesta); }
  assert.deepEqual([...new Set(casos.casos.map(c => c.entrada.tipo))].sort(), Object.values(gen.TIPOS_POR_IDEA).flat().sort());
});

test('400 problemas por idea: solo sus tipos y recuento bruto desde el texto', () => {
  assert.ok(crece([1, 2]));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = {};
    for (let s = 0; s < 400; s++) {
      const p = gen.generar(`t-${s}`, { idea }), q = leer(p), donde = `${idea} ${s}: ${plano(p.enunciado)}`; vistos[q.tipo] = 1;
      assert.equal(q.tipo, p._datos.tipo, donde); assert.ok(tipos.includes(q.tipo), donde);
      assert.equal(p.respuesta.valor, q.r, donde); assert.equal(gen.calc.resolver(p._datos), q.r, donde);
      assert.equal(numDe(p.alternativas.find(a => a.correcta).texto), q.r, donde);
      for (const a of p.alternativas) if (!a.correcta) {
        assert.equal(numDe(a.texto), a.valor, donde); assert.ok(a.valor !== q.r && a.valor > 1, donde);
        assert.ok(a.error.explicacion.includes(a.texto), `${donde}: «${a.error.explicacion}» no dice ${a.texto}`);
        assert.equal(a.error.respaldo, { AR17: 'documentado', AR19: 'parcial' }[a.error.id] || 'hipotesis');
      }
      const visto = [p.enunciado, p.pregunta, p.datos, p.solucion].map(plano).join(' ') + p.alternativas.map(a => a.texto + (a.error ? a.error.explicacion : '')).join(' ');
      assert.ok(!/null|NaN|undefined|(^|\D)\d \d{3}(?!\d)|·/.test(visto), `${donde}: ${visto}`);
      for (const l of p.datos) assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
    }
    assert.equal(Object.keys(vistos).length, 3, idea);
  }
});

test('la forma no delata la correcta', () => {
  let n = 0, azar = 0; const x = { larga: 0, mayor: 0, menor: 0 };
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 600; s++) {
    const alt = gen.generar(`f-${s}`, { idea }).alternativas, c = alt.find(a => a.correcta), L = a => a.texto.length, V = alt.map(a => a.valor);
    n++; azar += 1 / alt.length;
    if (alt.filter(a => L(a) >= L(c)).length === 1) x.larga++;
    if (c.valor === Math.max(...V)) x.mayor++; if (c.valor === Math.min(...V)) x.menor++;
  }
  for (const [r, k] of Object.entries(x)) assert.ok(k / n <= azar / n + 0.10, `${r}: ${(100 * k / n).toFixed(1)} %`);
});

probarGenerador(gen, { semillas: 300, recalcular: p => leer(p).r, igual: (a, b) => a === b });

// Auditoría (23 dic 2026): en esta unidad «pulsera» quiere decir aro que se gira y se voltea; una clave en fila no la nombra.
// Y la pregunta dice qué se cuenta, sin «resultados distintos (…)».
test('auditoría: ninguna clave en fila se llama pulsera y la pregunta nombra lo que se cuenta', () => {
  for (let s = 1; s <= 600; s++) {
    const p = gen.generar(s), t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    if (p._datos.tipo === 'clave') assert.doesNotMatch(t, /pulsera/i, t);
    assert.doesNotMatch(t, /resultados distintos \(/, t);
    assert.doesNotMatch(t, /Cuántos (canastas|mesas|mochilas)|Cuántas (viajes|ramos|panes|carnés|desayunos|números)/i, t);
  }
});
