// Pruebas del generador razones-proporciones: casos.json (verificados aparte, scratchpad e12/aritmetica/casos.py), los
// tipos por idea, los Datos de cada tipo y un recálculo independiente en 300 problemas por idea. El recálculo no usa las
// cuentas del generador: lee el texto que ve el alumno, prueba por fuerza bruta los valores posibles y exige que uno solo
// cumpla el enunciado tal como está escrito.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t ?? x.texto ?? '') : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const uno = (xs, t) => { const u = [...new Set(xs)]; assert.equal(u.length, 1, `${u.length} respuestas para «${t}»`); return u[0]; };
const FCT = { kg: 1000, m: 100, L: 1000, h: 60, km: 1000 };

function recalcular(p) {
  // «por cada mujer» vale «por cada 1 mujer» (el generador no escribe «1» suelto desde el 3 dic).
  const t = `${plano(p.enunciado)} ${plano(p.pregunta)}`.replace(/\s+/g, ' ').replace(/por cada (?=[a-záéíóú])/g, 'por cada 1 ');
  let m;
  if ((m = t.match(/(\d+) (kg|m|L|h|km) y [^,]+, (\d+) (g|cm|mL|min|m)\./))) return +m[1] * FCT[m[2]] / +m[3];
  if ((m = t.match(/aritmética de a a b es (\d+) y la geométrica es (\d+)/))) { const xs = []; for (let b = 1; b < 300; b++) for (let a = b; a < 3000; a++) if (a - b === +m[1] && a === +m[2] * b) xs.push(a); return uno(xs, t); }
  if ((m = t.match(/de a a b es (\d+)\/(\d+) y a = (\d+)/))) { const xs = []; for (let b = 1; b < 3000; b++) if (+m[3] * +m[2] === +m[1] * b) xs.push(b); return uno(xs, t); }
  if ((m = t.match(/proporción (\w+)\/(\w+) = (\w+)\/(\w+),/))) { const tt = m.slice(1, 5), i = tt.indexOf('x'), xs = []; for (let x = 1; x < 5000; x++) { const w = tt.map(Number); w[i] = x; if (w[0] * w[3] === w[1] * w[2]) xs.push(x); } return uno(xs, t); }
  if ((m = t.match(/^\D*?(\d+)\D+? por cada (\d+)\D+?Con (\d+)/)) && /receta|color|sabor/.test(t)) { const xs = []; for (let x = 1; x < 4000; x++) if (x * +m[2] === +m[1] * +m[3]) xs.push(x); return uno(xs, t); }
  if ((m = t.match(/Los números (\d+), (\d+), (\d+) y x/))) { const xs = []; for (let x = 1; x < 300; x++) if (+m[1] - +m[2] === +m[3] - x) xs.push(x); return uno(xs, t); }
  if ((m = t.match(/(\d+) (\S+) por cada (\d+) (\S+), y son (\d+) \S+ en total\. ¿Cuánt[oa]s (\S+) hay/))) { const xs = []; for (let A = 0; A <= +m[5]; A++) { const B = +m[5] - A; if (A * +m[3] === B * +m[1]) xs.push(m[6] === m[2] ? A : B); } return uno(xs, t); }
  if ((m = t.match(/(\d+) (\S+) por cada (\d+) (\S+), y hay (\d+) \S+ más que \S+\. ¿Cuánt[oa]s (\S+) hay/))) { const xs = []; for (let A = 1; A < 2000; A++) for (let B = 1; B < 2000; B++) if (A * +m[3] === B * +m[1] && Math.abs(A - B) === +m[5]) xs.push(m[6] === m[2] ? A : B); return uno(xs, t); }
  if ((m = t.match(/razón (\d+) a (\d+), y su producto es (\d+)/))) { const xs = []; for (let A = 1; A < 300; A++) for (let B = 1; B < 300; B++) if (A * +m[2] === B * +m[1] && A * B === +m[3]) xs.push(A + B); return uno(xs, t); }
  if ((m = t.match(/a\/(\d+) = b\/(\d+) = c\/(\d+) y a ([+×]) b [+×] c = (\d+)\. ¿Cuánto vale (a|b|c)/))) { const ps = [+m[1], +m[2], +m[3]], j = 'abc'.indexOf(m[6]), xs = []; for (let k = 1; k < 300; k++) { const w = ps.map(x => x * k); if ((m[4] === '+' ? w[0] + w[1] + w[2] : w[0] * w[1] * w[2]) === +m[5]) xs.push(w[j]); } return uno(xs, t); }
  if ((m = t.match(/como (\d+) es a (\d+), y b es a c como (\d+) es a (\d+)\. Además, a \+ b \+ c = (\d+)\. ¿Cuánto vale (a|b|c)/))) { const [P, Q, S, T, N] = m.slice(1, 6).map(Number), j = 'abc'.indexOf(m[6]), xs = []; for (let A = 1; A < N; A++) for (let B = 1; A + B < N; B++) { const C = N - A - B; if (A * Q === B * P && B * T === C * S) xs.push([A, B, C][j]); } return uno(xs, t); }
  if ((m = t.match(/a (\d+) km\/h y vuelve por el mismo camino a (\d+) km\/h/))) return 2 * m[1] * m[2] / (+m[1] + +m[2]);
  if ((m = t.match(/mide (\d+) dm por (\d+) dm/))) { const xs = []; for (let l = 1; l < 100; l++) if (l * l === m[1] * m[2]) xs.push(l); return uno(xs, t); }
  if ((m = t.match(/tienen (\d+) L y (\d+) L de agua/))) { const xs = []; for (let x = 0; x < 200; x++) if (2 * x === +m[1] + +m[2]) xs.push(x); return uno(xs, t); }
  if ((m = t.match(/los dos primeros términos son (\d+) y (\d+)/))) { const xs = []; for (let x = 1; x < 3000; x++) if (+m[1] * x === m[2] * m[2]) xs.push(x); return uno(xs, t); }
  if ((m = t.match(/los extremos son (\d+) y (\d+)/))) { const xs = []; for (let x = 1; x < 3000; x++) if (x * x === m[1] * m[2]) xs.push(x); return uno(xs, t); }
  if ((m = t.match(/aritmética es (\d+) y la armónica es (\d+)/))) { const xs = []; for (let a = 1; a < 800; a++) { const b = 2 * m[1] - a; if (b >= a && 2 * a * b === m[2] * (a + b)) xs.push(Math.sqrt(a * b)); } return uno(xs, t); }
  if ((m = t.match(/había (\d+) \D+? por cada (\d+) \D+?\. Luego (llegan|se agregan|se van|se sacan) (\d+) (parejas|canicas de cada color|canicas azules), y quedan (\d+) \S+ por cada (\d+) \S+\. ¿Cuánt[oa]s (.+?) (había al inicio|hay)\?/))) {
    const [P, Q, H, R, S] = [+m[1], +m[2], +m[4], +m[6], +m[7]], sg = /llegan|agregan/.test(m[3]) ? 1 : -1, dos = m[5] !== 'canicas azules', pideB = /mujeres|azules/.test(m[8]), xs = [];
    for (let A = 1; A < 400; A++) for (let B = 1; B < 400; B++) { if (A * Q !== B * P) continue; const A2 = dos ? A + sg * H : A, B2 = B + sg * H; if (A2 > 0 && B2 > 0 && A2 * S === B2 * R) xs.push(pideB ? B : A); }
    return uno(xs, t);
  }
  throw new Error(`no reconozco «${t}»`);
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

test('las alternativas incorrectas dan valores distintos de la correcta (más del 2 %), cada una con su error', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    const p = gen.generar(`a-${s}`, { idea });
    for (const a of p.alternativas) if (!a.correcta) {
      assert.ok(Math.abs(a.valor - p.respuesta.valor) >= 0.02 * Math.abs(p.respuesta.valor), `${idea} ${s}`);
      assert.ok(a.error && a.error.id && a.error.explicacion, `${idea} ${s}`);
      if (!Number.isInteger(a.valor)) assert.match(a.texto, /^unos /, `${idea} ${s}: ${a.texto} redondeado sin «unos»`);
    }
  }
});

test('Datos: lista no vacía, líneas de 22 palabras o menos, sin consejos ni la respuesta; nada roto', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 100; s++) {
    const p = gen.generar(`d-${s}`, { idea });
    assert.ok(Array.isArray(p.datos) && p.datos.length > 0);
    for (const l of p.datos) {
      assert.ok((l.match(/[\p{L}\d]+/gu) || []).length <= 22, l);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(l), l);
    }
    const visto = plano(p.enunciado) + plano(p.pregunta) + p.datos.join(' ') + p.alternativas.map(a => a.texto).join(' | ') + JSON.stringify(p.solucion);
    assert.ok(!/\bnull\b|\bNaN\b|\bundefined\b|\b1 (partes|canicas|varones|vasos)\b|(^|\D)\d \d{3}(?!\d)/.test(visto), `${idea} ${s}: ${visto}`);
  }
});

probarGenerador(gen, { semillas: 300, recalcular, igual: casi });

test('AR6 documentado; AR14, RP-TOT y RP-ENTER parciales; todos con su fuente', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 200; s++) {
    for (const a of gen.generar(s, { idea }).alternativas) if (a.error) {
      if (a.error.id === 'AR6') assert.equal(a.error.respaldo, 'documentado');
      if (['AR14', 'RP-TOT', 'RP-ENTER'].includes(a.error.id)) assert.equal(a.error.respaldo, 'parcial');
      if (a.error.respaldo !== 'hipotesis') assert.ok(a.error.fuente, a.error.id);
    }
  }
});
