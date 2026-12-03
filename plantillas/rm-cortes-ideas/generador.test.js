// Pruebas del generador rm-cortes-ideas: casos.json (verificados aparte, scratchpad e12/rm/casos.py), los tipos por
// idea, los Datos de cada tipo y un recálculo independiente en 200 problemas por idea. El recálculo no usa las cuentas del
// generador: lee el texto que ve el alumno y busca la respuesta a fuerza bruta.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x === undefined ? x : /^[\d ,]+$/.test(x) ? num(x) : x)); };
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const menor = (b, x) => { let k = 0; while (b ** k < x) k++; return k; };
const FR = { piña: 'pi', piñas: 'pi', papaya: 'pa', papayas: 'pa', mango: 'm', mangos: 'm' };
const lado = s => { const o = { pi: 0, pa: 0, m: 0 }; for (const [, n, f] of s.matchAll(/(\d+) (piñas?|papayas?|mangos?)/g)) o[FR[f]] += +n; return o; };
function frutas(t) {
  const [enun, preg] = t.split('¿');
  const eqs = enun.split(/, y |\. /).map(s => s.split(/ equilibran? /)).filter(x => x.length === 2).map(([a, b]) => [lado(a), lado(b)]);
  const res = new Set();
  for (let pa = 1; pa <= 200; pa++) for (let pi = 1; pi <= 400; pi++) {
    const p = o => o.pi * pi + o.pa * pa + o.m * 12;
    if (!eqs.every(([a, b]) => p(a) === p(b))) continue;
    if (/como una piña/.test(preg)) res.add(pi / 12); else { const q = lado(preg); res.add((q.pi * pi + q.pa * pa) / 12); }
  }
  assert.equal(res.size, 1, t);
  return [...res][0];
}
function pesadas(N, ps, T) {
  const E = 4, t = T * E, pesas = ps.map(x => x * E);
  const sumas = xs => xs.reduce((s, x) => s.concat(s.map(y => y + x)), [0]);
  const sig = xs => xs.reduce((s, x) => s.flatMap(y => [y, y + x, y - x]), [0]);
  const busca = (st, d) => {
    if (sumas(st).includes(t)) return true;
    if (!d) return false;
    return st.some((M, i) => {
      const otros = st.filter((_, j) => j !== i);
      for (const a of sig(pesas)) for (const b of sig(otros)) {
        const D = a + b;
        if ((M + D) % 2 === 0 && M + D > 0 && M + D < 2 * M && busca(otros.concat([(M + D) / 2, (M - D) / 2]), d - 1)) return true;
        if (D > 0 && D < M && busca(otros.concat([D, M - D]), d - 1)) return true;
      }
      return false;
    });
  };
  for (let d = 0; d <= 3; d++) if (busca([N * E], d)) return d;
  return null;
}
function recalcular(p) {
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' '), tipo = p._datos.tipo;
  switch (tipo) {
    case 'soga': { const [L, d, m] = re(t, 'soga de (\\d+) m se corta en trozos de (\\d+) m\\. Cada corte toma (\\d+)'); return (L / d - 1) * m; }
    case 'aro': { const [L, d, m] = re(t, 'aro de alambre de (\\d+) cm, cerrado, se corta en trozos de (\\d+) cm\\. Cada corte toma (\\d+)'); return L / d * m; }
    case 'postes': { const m = t.match(/contorno mide (\d+) m, se pone un poste de luz cada (\d+) m/); if (m) return +m[1] / +m[2]; const [L, d] = re(t, 'calle recta de (\\d+) m lleva un poste de luz cada (\\d+) m'); return L / d + 1; }
    case 'tira': { const [T] = re(t, 'tira de (\\d+) tarjetas'); return menor(2, T); }
    case 'cuadricula': { const [a, b] = re(t, 'cartulina de (\\d+) × (\\d+)'); return menor(2, a) + menor(2, b); }
    case 'con-c-cortes': { const [k] = re(t, 'se hacen (\\d+) cortes'); return 2 ** k; }
    case 'cadena': case 'quitar-comun': case 'combinacion': return frutas(t);
    case 'hasta': {
      const m = t.match(/pesas de ([\d, ]+) kg, una de cada una, que (pueden ir|se ponen solo)/), modo = m[2], ps = m[1].split(', ').map(Number), s = new Set();
      const rec = (i, v) => { if (i === ps.length) { if (v > 0) s.add(v); return; } rec(i + 1, v); rec(i + 1, v + ps[i]); if (modo === 'pueden ir') rec(i + 1, v - ps[i]); };
      rec(0, 0); let n = 0; while (s.has(n + 1)) n++; return n;
    }
    case 'al-frente': {
      const [w] = re(t, 'saco de (\\d+) kg'), ps = [1, 3, 9, 27, 81], r = new Set();
      const rec = (i, fr, ju) => { if (i === 5) { if (w + ju === fr) r.add(fr); return; } rec(i + 1, fr, ju); rec(i + 1, fr + ps[i], ju); rec(i + 1, fr, ju + ps[i]); };
      rec(0, 0, 0); assert.equal(r.size, 1); return [...r][0];
    }
    case 'potencias-de-10': {
      const [g] = re(t, 'equilibrar (\\d+) g'); let best = Infinity;
      for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) for (let c = -9; c <= 9; c++) { const resto = g - a - 10 * b - 100 * c; if (resto % 1000 === 0 && Math.abs(resto / 1000) <= 9) best = Math.min(best, Math.abs(a) + Math.abs(b) + Math.abs(c) + Math.abs(resto / 1000)); }
      return best;
    }
    case 'mitades': case 'complemento': case 'con-pesas': {
      const [N] = re(t, 'saco de (\\d+) kg'), [T] = re(t, 'obtener ([\\d,]+) kg');
      const ps = [...t.matchAll(/(?:pesa|otra) de (\d+) kg/g)].map(m => +m[1]);
      return pesadas(N, ps, T);
    }
    case 'pesadas': { const [N] = re(t, 'Hay (\\d+) canicas'); return menor(3, N); }
    case 'maximo': { const [k] = re(t, 'Se hacen (\\d+) pesadas'); return 3 ** k; }
    case 'primer-reparto': { const [N] = re(t, 'Entre (\\d+) canicas'); let m = Infinity; for (let g = 1; 2 * g <= N; g++) m = Math.min(m, Math.max(g, N - 2 * g)); return m; }
    default: throw new Error(tipo);
  }
}

test('casos.json: cada caso da la respuesta esperada (resuelta aparte)', () => {
  assert.equal(casos.casos.length, 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.deepEqual(Object.assign({}, p._datos), c.entrada, c.semilla);
    assert.ok(casi(p.respuesta.valor, c.esperado.respuesta), `${c.semilla}: ${p.respuesta.valor} ≠ ${c.esperado.respuesta}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, y el recálculo desde el texto coincide (200 semillas por idea)', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`t-${s}`, { idea });
    assert.ok(tipos.includes(p._datos.tipo), `${idea} ${s}`);
    assert.equal(p.alternativas.filter(a => a.correcta).length, 1);
    assert.ok(p.alternativas.length >= 4, `${idea} ${s}`);
    assert.ok(casi(p.respuesta.valor, recalcular(p)), `${idea} ${s}: ${p.respuesta.valor} ≠ ${recalcular(p)}`);
    assert.ok(casi(p.respuesta.valor, gen.calc.resolver(p._datos)), `${idea} ${s}: resolver`);
  }
});

test('las alternativas incorrectas dan valores distintos de la correcta, con a lo más dos decimales, y explican su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) {
      assert.ok(Math.abs(a.valor * 100 - Math.round(a.valor * 100)) < 1e-6, `${idea} ${s}: ${a.valor}`);
      if (!a.correcta) { assert.ok(!casi(a.valor, p.respuesta.valor), `${idea} ${s}`); assert.ok(/^RMP\d+/.test(a.error.id)); }
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; texto sin «_» ni «^»', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const todo = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' ') + JSON.stringify(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|[_^]/.test(todo), `${idea} ${s}`);
    assert.ok(!/\b1 (pesadas|cortes|postes)\b/.test(p.alternativas.map(a => a.texto).join(' ')), `${idea} ${s}: concordancia`);
  }
});

probarGenerador(gen, { semillas: 300 });
