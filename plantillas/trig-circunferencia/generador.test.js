// Pruebas de «Circunferencia trigonométrica» (práctica): casos.json (calculados aparte, con un script que no usa el
// generador), un recálculo independiente en 1200 problemas (con Math.sin, Math.cos y la fórmula del cordón para las
// áreas, leyendo solo el texto de la pregunta), fugas, tipos por idea, el recuadro «Datos» en 400 semillas y los colores.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const palabras = x => (plano(x).match(/[\p{L}\p{N}]+(?:[.,]\p{N}+)*/gu) || []).length;
const P = Math.PI, rad = g => g * P / 180, ROM = ['', 'I', 'II', 'III', 'IV'];
const F = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x) };
function num(t) {
  let s = String(t).trim().replace(/−/g, '-').replace(',', '.'); const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  let v, m;
  if ((m = s.match(/^(\d*)π(?:\/(\d+))?$/))) v = (m[1] ? +m[1] : 1) * P / (m[2] ? +m[2] : 1);
  else if ((m = s.match(/^(\d*)√(\d+)(?:\/(\d+))?$/))) v = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]) / (m[3] ? +m[3] : 1);
  else if ((m = s.match(/^(\d+)\/(\d+)$/))) v = +m[1] / +m[2];
  else v = +s;
  return neg ? -v : v;
}
const cuad = t => { const x = Math.cos(t), y = Math.sin(t); if (Math.abs(x) < 1e-9 || Math.abs(y) < 1e-9) return 0; return x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3); };
const cordon = pts => Math.abs(pts.reduce((a, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return a + x1 * y2 - x2 * y1; }, 0)) / 2;
const VERT = { O: [0, 0], A: [1, 0], B: [0, 1], 'A′': [-1, 0], 'B′': [0, -1] };
const vertices = (nom, g) => nom.replace(/′/g, "'").match(/[A-Z]'?/g).map(x => (x === 'P' ? [Math.cos(g), Math.sin(g)] : VERT[x.replace("'", '′')]));
const iv = s => { const m = s.match(/^([⟨[])(−?\d+); (−?\d+)([⟩\]])$/); return m && { a: num(m[2]), b: num(m[3]), abierto: m[1] === '⟨' && m[4] === '⟩' }; };
const tramo = (q, h) => { const vs = []; for (let i = 1; i < 900; i++) vs.push(h(rad(90 * (q - 1) + i / 10))); return [Math.min(...vs), Math.max(...vs)]; };
const expr = (s, g) => { const m = s.replace(/[()]/g, '').match(/^(1 [−+] )?(−)?(sen|cos|tan) θ(\/2)?$/); if (!m) return NaN; const w = (m[2] ? -1 : 1) * F[m[3]](g) / (m[4] ? 2 : 1); return m[1] ? 1 + (m[1].includes('−') ? -1 : 1) * w : w; };

// ¿Calza la alternativa con la cuenta independiente? Solo se lee el texto que ve el alumno.
function calza(p, op) {
  const e = plano(p.enunciado), q = plano(p.pregunta), t = p._datos.tipo; let m;
  switch (t) {
    case 'cuadrante': m = e.match(/t = (−?[\d,]+)/); return op === `Cuadrante ${ROM[cuad(num(m[1]))]}`;
    case 'coterminal': { m = e.match(/t = (−?[\d,]+)/); const d = (num(op) - num(m[1])) / (2 * P); return Math.abs(d - Math.round(d)) < 0.002 && Math.round(d) !== 0; }
    case 'sentidos': { m = e.match(/α = (\S+) y/); const a = num(m[1]), b = num(op), d = (a - b) / (2 * P); return b < 0 && b > -2 * P && Math.abs(d - Math.round(d)) < 1e-9; }
    case 'coordenadas': { m = e.match(/θ = (\d+)°/); const [x, y] = op.slice(1, -1).split(', ').map(num); return Math.abs(x - Math.cos(rad(+m[1]))) < 1e-9 && Math.abs(y - Math.sin(rad(+m[1]))) < 1e-9; }
    case 'comparar': { m = e.match(/(sen|cos) (\d+)° y \1 (\d+)°/); const va = F[m[1]](rad(+m[2])), vb = F[m[1]](rad(+m[3])); const g = op.match(/(\d+)°/); return !!g && F[m[1]](rad(+g[1])) === Math.max(va, vb); }
    case 'radianes': { m = q.match(/(sen|cos) (\d) o \1 (\d)/); const va = F[m[1]](+m[2]), vb = F[m[1]](+m[3]); return /^(sen|cos) \d$/.test(op) && F[m[1]](+op.slice(-1)) === Math.max(va, vb); }
    case 'corte': { m = e.match(/θ = (\d+)°.*recta (x|y) = 1/); if (op === 'No la corta') return false; const [a, b] = op.slice(1, -1).split(', ').map(num); const g = rad(+m[1]); return m[2] === 'x' ? a === 1 && Math.abs(b - Math.tan(g)) < 1e-9 : b === 1 && Math.abs(a - 1 / Math.tan(g)) < 1e-9; }
    case 'lado': { const k = ROM.indexOf(e.match(/cuadrante (IV|III|II|I)/)[1]), x = /x = 1/.test(q), g = rad(90 * k - 45), w = x ? Math.tan(g) : 1 / Math.tan(g); return op === (x ? (w > 0 ? 'Arriba de A' : 'Debajo de A') : (w > 0 ? 'A la derecha de B' : 'A la izquierda de B')); }
    case 'de-tangente': { m = e.match(/cuadrante (IV|III|II|I) y tan θ = (\S+)\./); const k = ROM.indexOf(m[1]); let th = Math.atan(num(m[2])); while (cuad(th) !== k) th += P; const [a, b] = op.slice(1, -1).split(', ').map(num); return b === 1 && Math.abs(a - 1 / Math.tan(th)) < 1e-9; }
    case 'reciproca': { m = q.match(/(sec|csc) (\d+)°/); return Math.abs(num(op) - F[m[1]](rad(+m[2]))) < 1e-9; }
    case 'puede': { m = q.match(/tomar (sec|csc|sen|cos) θ/); const w = num(op); return /sec|csc/.test(m[1]) ? Math.abs(w) >= 1 : Math.abs(w) <= 1; }
    case 'valores-k': {
      m = e.match(/= \((\d*)k ([−+]) (\d+)\)\/(\d+)/); const a = m[1] ? +m[1] : 1, b = (m[2] === '−' ? -1 : 1) * +m[3], c = +m[4];
      let mm; const dice = (mm = op.match(/^k ≤ (−?\d+) o k ≥ (−?\d+)$/)) ? (k => k <= num(mm[1]) || k >= num(mm[2])) : (mm = op.match(/^k < (−?\d+) o k > (−?\d+)$/)) ? (k => k < num(mm[1]) || k > num(mm[2]))
        : (mm = op.match(/^(−?\d+) ≤ k ≤ (−?\d+)$/)) ? (k => k >= num(mm[1]) && k <= num(mm[2])) : (mm = op.match(/^k ≥ (−?\d+)$/)) ? (k => k >= num(mm[1])) : null;
      if (!dice) return false; for (let k = -20; k <= 20; k += 0.25) if (dice(k) !== (Math.abs((a * k + b) / c) >= 1 - 1e-12)) return false; return true;
    }
    case 'varia': {
      const k = ROM.indexOf(e.match(/cuadrante (IV|III|II|I)/)[1]), fn = q.match(/(sen|cos|tan|cot) θ/)[1], a = F[fn](rad(90 * (k - 1) + 1)), b = F[fn](rad(90 * k - 1)), mm = op.match(/^(Crece|Decrece), de (\S+) a (\S+)$/);
      if (!mm) return false; const ext = s => (s === '+∞' ? Infinity : s === '−∞' ? -Infinity : num(s)), cerca = (w, x) => (Math.abs(x) === Infinity ? Math.sign(w) === Math.sign(x) && Math.abs(w) > 20 : Math.abs(w - x) < 0.05);
      return (mm[1] === 'Crece') === (b > a) && cerca(a, ext(mm[2])) && cerca(b, ext(mm[3]));
    }
    case 'entre': { const k = ROM.indexOf(e.match(/cuadrante (IV|III|II|I)/)[1]), fn = q.match(/(sen|cos) θ/)[1], [lo, hi] = tramo(k, F[fn]), i = iv(op); return !!i && i.abierto && Math.abs(i.a - lo) < 0.01 && Math.abs(i.b - hi) < 0.01; }
    case 'expresion': {
      const k = ROM.indexOf(e.match(/cuadrante (IV|III|II|I)/)[1]), mm = q.match(/E = (−?\d*) ?(sen|cos) θ ([−+]) (\d+)\?/), a = mm[1] === '−' ? -1 : num(mm[1]), b = (mm[3] === '−' ? -1 : 1) * +mm[4];
      const [lo, hi] = tramo(k, x => a * F[mm[2]](x) + b), i = iv(op); return !!i && i.abierto && Math.abs(i.a - lo) < 0.01 && Math.abs(i.b - hi) < 0.01;
    }
    case 'area': { const g = rad(+e.match(/θ = (\d+)°/)[1]), nom = q.match(/triángulo (\S+)\?/)[1]; return Math.abs(num(op) - cordon(vertices(nom, g))) < 1e-9; }
    case 'area-expr': case 'cuadrilatero': {
      const k = ROM.indexOf(e.match(/cuadrante (IV|III|II|I)/)[1]), nom = q.match(/(?:triángulo|cuadrilátero) (\S+)\?/)[1], mm = op.match(/^\((.+)\)\/2$/), ev = mm ? g => expr(mm[1], g) / 2 : g => expr(op, g);
      for (let i = 5; i < 90; i += 7) { const g = rad(90 * (k - 1) + i), vs = nom === 'OAT' ? [[0, 0], [1, 0], [1, Math.tan(g)]] : vertices(nom, g); if (!(Math.abs(ev(g) - cordon(vs)) < 1e-9)) return false; }
      return true;
    }
  }
  throw new Error(`tipo sin recálculo: ${t}`);
}

test('recálculo independiente en 1200 problemas: una sola alternativa calza y es la marcada', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), buenas = p.alternativas.filter(a => calza(p, a.texto));
    assert.equal(buenas.length, 1, `semilla ${s} (${p._datos.tipo}): ${plano(p.enunciado)} ${plano(p.pregunta)} → ${p.alternativas.map(a => a.texto).join(' | ')}`);
    assert.ok(buenas[0].correcta, `semilla ${s}: la que calza no es la marcada`);
  }
});

test('casos.json: cada caso, recalculado aparte, da la alternativa correcta que ve el alumno', () => {
  assert.ok(casos.casos.length >= 18);
  for (const c of casos.casos) {
    const p = gen.generar(c.semilla, c.opciones);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto, `${c.semilla}: ${plano(p.pregunta)}`);
  }
});

test('tipos por idea: cada idea da solo sus tipos, con los tres niveles', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 120; s++) { const p = gen.generar(s, { idea }); assert.ok(tipos.includes(p._datos.tipo), `${idea}: ${p._datos.tipo}`); vistos.add(p._datos.nivel); }
    assert.deepEqual([...vistos].sort(), [1, 2, 3], idea);
  }
});

probarGenerador(gen, { semillas: 600 });
probarFugas(gen, { grupo: p => p._datos.tipo, valorNumerico: a => (/^[−\d√]/.test(a.texto) && !/[θk⟨[(]/.test(a.texto) ? num(a.texto) : NaN) });

test('cada explicación: 25 palabras o menos y empieza por lo que el alumno hizo bien o por en qué caso sería cierto', () => {
  for (let s = 0; s < 400; s++) for (const a of gen.generar(s).alternativas.filter(x => !x.correcta)) {
    const ex = a.error.explicacion;
    assert.ok(palabras(ex) <= 25, `semilla ${s}: explicación larga «${ex}»`);
    assert.ok(!/^(Incorrecto|Elegiste|La correcta)/.test(ex), `semilla ${s}: «${ex}»`);
  }
});

test('Datos en 400 semillas: de 1 a 6 líneas, ≤ 22 palabras, sin la respuesta y sin consejos', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(p.datos.length >= 1 && p.datos.length <= 6, `semilla ${s}: ${p.datos.length} líneas`);
    for (const d of p.datos) {
      assert.ok(palabras(d) <= 22, `semilla ${s}: dato largo «${d}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Ten en cuenta|Fíjate|Conviene|Primero)/.test(d), `semilla ${s}: consejo «${d}»`);
      const pide = plano(p.pregunta).replace(/^¿Cuánto vale |\?$/g, '');
      assert.ok(!d.includes(`${pide} = ${ok}`), `semilla ${s}: los datos traen la respuesta`);
    }
  }
});

test('colores de la unidad: arco carmín, vertical naranja, horizontal turquesa, área violeta; sin verde', () => {
  for (let s = 0; s < 300; s++) {
    const p = gen.generar(s);
    for (const [k, w] of Object.entries(p.variables)) assert.ok({ ang: 'h', ver: 'o', hor: 'i', area: 'f' }[k] === w.color, `semilla ${s}: ${k} en ${w.color}`);
  }
});
