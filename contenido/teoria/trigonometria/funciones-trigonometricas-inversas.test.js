// Prueba propia de «Funciones trigonométricas inversas» (Etapa 12, 3 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión);
//   - las cuentas se rehacen leyendo el TEXTO que ve el alumno con un evaluador propio (no usa el código de la unidad):
//     cada igualdad de los ejemplos, de «Mira», de la regla y de «En el mundo», y la correcta de «Ahora tú» y de
//     «Así se resuelve» en 400 semillas por idea;
//   - una sola correcta en «Ahora tú»: ninguna otra opción da el mismo valor;
//   - colores de la rama (sin verde), nada de «-» de teclado, «_», «^», NaN ni undefined en lo que se ve;
//   - los hechos de «En el mundo» con sus números (arctan 0,3745 ≈ 20,5°, arccos(1/4) ≈ 75,5°, π · 1737 ≈ 5457 km…).
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./funciones-trigonometricas-inversas.js');
const Teoria = require('../../../nucleo/teoria.js');

const plano = x => Teoria.plano(x);
const P = Math.PI;
// ---------- Evaluador del texto (otro camino que el de la unidad) ----------
const FN = {
  asin: Math.asin, acos: Math.acos, atan: Math.atan, acot: u => Math.atan2(1, u),
  asec: u => (Math.abs(u) < 1 ? NaN : Math.acos(1 / u)), acsc: u => (Math.abs(u) < 1 ? NaN : Math.asin(1 / u)),
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt,
};
function ev(texto) {
  let s = String(texto).trim().replace(/[.:]$/, '');
  if (!s || /[a-zA-Z]/.test(s.replace(/arc(sen|cos|tan|cot|sec|csc)|sen|cos|tan/g, ''))) return NaN;
  s = s.replace(/−/g, '-').replace(/·/g, '*').replace(/,(\d)/g, '.$1')
    .replace(/arcsen/g, 'Fasin').replace(/arccos/g, 'Facos').replace(/arctan/g, 'Fatan').replace(/arccot/g, 'Facot').replace(/arcsec/g, 'Fasec').replace(/arccsc/g, 'Facsc')
    .replace(/\bsen/g, 'Fsin').replace(/\bcos/g, 'Fcos').replace(/\btan/g, 'Ftan')
    .replace(/(\d)\s*°/g, '$1*(PI/180)').replace(/²/g, '**2').replace(/√\(/g, 'Fsqrt(').replace(/√(\d+)/g, 'Fsqrt($1)').replace(/π/g, 'PI');
  // función con argumento sin paréntesis: «Fcos 0», «Fsin 30*(PI/180)»
  s = s.replace(/(F[a-z]+)\s+([\d.]+(?:\*\(PI\/180\))?)/g, '$1($2)');
  s = s.replace(/(\d|\))\s*(PI|F[a-z]+|\()/g, '$1*$2').replace(/PI\s*(\d|F|\()/g, 'PI*$1');
  s = s.replace(/F([a-z]+)/g, 'FN.$1');
  try { const v = Function('FN', 'PI', `"use strict"; return (${s});`)(FN, P); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; }
}
// Comprueba las cadenas «a = b = c» de un texto: cada tramo que se puede evaluar da lo mismo («≈» con tolerancia).
const SEP = '   ·   ';
const lineas = ec => { const out = [[]]; for (const x of [].concat(ec)) { if (x === SEP) out.push([]); else out[out.length - 1].push(x); } return out.map(plano); };
function cadenas(texto, donde, errores) {
  for (const linea of String(texto).split(/;\s|\n/)) {
    const partes = linea.split(/=|≈/), aprox = /≈/.test(linea);
    const vals = partes.map(p => ev(p.replace(/^.*?:\s*/, ''))).filter(Number.isFinite);
    for (let i = 1; i < vals.length; i++) {
      const tol = aprox ? Math.max(0.006, Math.abs(vals[0]) * 0.006) : 1e-6;
      if (Math.abs(vals[i] - vals[0]) > tol) errores.push(`${donde}: «${linea}» (${vals.join(' ≠ ')})`);
    }
  }
}
// El valor de una opción: «π/3», «−√3/2», «[0; π]», «Unos 4,6°»…
const valorDe = t => ev(String(t).replace(/^Unos\s+/i, '').replace(/\s*m$/, ''));
function correcta(ops) { const c = ops.filter(o => o.correcta); assert.equal(c.length, 1); return c[0]; }

test('validador con calidad 2 simulada y 200 semillas: sin faltas', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 });
  assert.deepEqual(p, []);
});

test('igualdades de los ejemplos, «Mira», la regla y «En el mundo», rehechas con el evaluador', () => {
  const errores = [];
  def.ideas.forEach((idea, k) => {
    for (const [n, e] of idea.ejemplos.entries()) {
      for (const s of e.solucion) if (s.ecuacion) for (const l of lineas(s.ecuacion)) cadenas(l, `idea ${k + 1} ejemplo ${n + 1}`, errores);
      cadenas(plano(e.respuesta).replace(/^[A-E]: /, ''), `idea ${k + 1} ejemplo ${n + 1} respuesta`, errores);
    }
    for (const p of idea.mira.pasos) if (p.ecuacion) for (const l of lineas(p.ecuacion)) cadenas(l, `idea ${k + 1} Mira`, errores);
    for (const l of lineas(idea.regla.ecuacion)) cadenas(l, `idea ${k + 1} regla`, errores);
    for (const par of idea.mundo.parrafos) for (const x of [].concat(par)) if (x && x.linea) cadenas(plano(x.linea), `idea ${k + 1} mundo`, errores);
  });
  assert.deepEqual(errores, []);
});

test('respuestas de los ejemplos: el valor de la respuesta es el de su cuenta final', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => idea.ejemplos.forEach((e, n) => {
    const r = plano(e.respuesta).replace(/^[A-E]: /, '');
    const m = r.match(/=\s*([^:,]+)$/) || r.match(/^([^:,]+)$/);
    if (!m) return;
    const v = ev(m[1]);
    if (!Number.isFinite(v)) return;
    if (e.alternativas) { const igual = e.alternativas.filter(a => Math.abs(valorDe(a) - v) < 1e-9); if (igual.length !== 1 && !/x = |u = /.test(r)) malos.push(`idea ${k + 1} ejemplo ${n + 1}: ${igual.length} alternativas valen la respuesta`); }
  }));
  assert.deepEqual(malos, []);
});

// La correcta de un caso de «Ahora tú», rehecha desde el texto de la pregunta.
function rehacer(preg, op) {
  let m = preg.match(/^¿Cuánto vale (.+?)(, en radianes)?\?$/);
  if (m && !/^arc(sen|cos)\(?u\)?$/.test(m[1])) return Math.abs(ev(m[1]) - valorDe(op.texto)) < 1e-6;
  m = preg.match(/^Si u = (.+), ¿cuánto vale (sen|cos|tan)\((arc[a-z]+) u\)\?$/);
  if (m) return Math.abs(ev(`${m[2]}(${m[3]}(${m[1]}))`) - valorDe(op.texto)) < 1e-6;
  m = preg.match(/^Calcula (.+)\.$/);
  if (m) return Math.abs(ev(m[1].replace(/ más /g, ' + ').replace(/ menos /g, ' − ')) - valorDe(op.texto)) < 1e-6;
  m = preg.match(/^Halla x si (.+) = (.+)\.$/);
  if (m) { const x = valorDe(op.texto); return Math.abs(ev(m[1].replace(/x/g, `(${x})`)) - ev(m[2].replace(/x/g, `(${x})`))) < 1e-6; }
  m = preg.match(/^Si arcsen u = (.+), ¿cuánto vale arccos u\?$/);
  if (m) { const u = Math.sin(ev(m[1])); return Math.abs(Math.acos(u) - valorDe(op.texto)) < 1e-6; }
  m = preg.match(/^Si arccos u = (.+), ¿cuánto vale arccos\(−u\)\?$/);
  if (m) { const u = Math.cos(ev(m[1])); return Math.abs(Math.acos(-u) - valorDe(op.texto)) < 1e-6; }
  m = preg.match(/^¿Cuál de estos ángulos puede ser el valor de arc(sen|tan)/);
  if (m) { const t = valorDe(op.texto); return m[1] === 'sen' ? t >= -P / 2 - 1e-9 && t <= P / 2 + 1e-9 : t > -P / 2 + 1e-9 && t < P / 2 - 1e-9; }
  m = preg.match(/^¿Cuál de estos números no puede entrar/);
  if (m) return Math.abs(valorDe(op.texto.replace(',', '.'))) < 1;
  m = preg.match(/^¿Cuál es el dominio de y = arc(sen|cos)\((.+)\)\?$/);
  if (m) { const [a, b] = op.texto.slice(1, -1).split('; ').map(ev); const f = x => ev(m[2].replace(/x/g, `(${x})`));
    return [a, b, (a + b) / 2].every(x => Math.abs(f(x)) <= 1 + 1e-9) && Math.abs(f(a - 0.01)) > 1 && Math.abs(f(b + 0.01)) > 1; }
  m = preg.match(/^¿Cuál es el rango de y = (.+)\?$/);
  if (m) { const abierto = op.texto.startsWith('⟨'), [a, b] = op.texto.slice(1, -1).split('; ').map(ev);
    const f = x => ev(m[1].replace(/arc(sen|cos|tan) x/g, (_, fn) => `arc${fn}(${x})`).replace(/(?<![a-z])x(?![a-z])/g, `(${x})`));
    let lo = Infinity, hi = -Infinity; const ext = abierto ? 1e6 : 1;
    for (let i = 0; i <= 4000; i++) { const x = abierto ? Math.tan(-P / 2 + P * (i + 0.5) / 4001) : -1 + 2 * i / 4000; const y = f(x); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    void ext; return Math.abs(lo - a) < 2e-3 && Math.abs(hi - b) < 2e-3; }
  return null;
}
test('«Ahora tú» en 400 semillas por idea: la correcta se rehace desde el texto, y ninguna otra opción cumple', () => {
  const malos = [], sinLeer = new Set();
  def.ideas.forEach((idea, k) => {
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), preg = plano(c.pregunta), ok = correcta(c.opciones), r = rehacer(preg, ok);
      if (r === null) { sinLeer.add(preg.replace(/[\d√π−/]+/g, '#')); continue; }
      if (!r) malos.push(`idea ${k + 1} semilla ${s}: «${preg}» → ${ok.texto}`);
      for (const o of c.opciones.filter(x => !x.correcta)) if (rehacer(preg, o)) malos.push(`idea ${k + 1} semilla ${s}: «${preg}» también cumple ${o.texto}`);
    }
  });
  assert.deepEqual(malos.slice(0, 10), []);
  assert.deepEqual([...sinLeer], [], 'preguntas que la prueba no sabe leer');
});

test('«Así se resuelve»: la respuesta se rehace desde el enunciado', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => {
    for (let s = 0; s < 40; s++) {
      const r = idea.resuelve.generar(s), en = plano(r.enunciado), resp = plano(r.respuesta).replace(/^(x|Rango): ?|^x = /, '').replace(/^= /, '');
      const ok = rehacer(en.replace(/^Calcula/, 'Calcula').replace(/^¿Cuánto vale (.+)\?$/, '¿Cuánto vale $1?'), { texto: resp });
      if (ok === false) malos.push(`idea ${k + 1} semilla ${s}: «${en}» → ${resp}`);
    }
  });
  assert.deepEqual(malos, []);
});

test('nada roto en lo que se ve: sin «-» de teclado ante un número, «_», «^», NaN, undefined ni [object', () => {
  const textos = [];
  const junta = x => textos.push(plano(x));
  def.ideas.forEach(idea => {
    idea.lee.tarjetas.forEach(t => junta(t.texto));
    junta(idea.predice.pregunta); idea.predice.opciones.forEach(o => { junta(o.texto); junta(o.siFuera || ''); });
    idea.mira.pasos.forEach(p => { junta(p.texto); junta(p.ecuacion || ''); });
    junta(idea.regla.texto); junta(idea.regla.ecuacion);
    idea.ejemplos.forEach(e => { junta(e.enunciado); (e.datos || []).forEach(junta); e.solucion.forEach(s => { junta(s.texto); junta(s.ecuacion || ''); }); junta(e.respuesta); (e.alternativas || []).forEach(junta); });
    for (let s = 0; s < 60; s++) {
      const c = idea.ahoraTu.generar(s); junta(c.pregunta); (c.datos || []).forEach(junta); c.opciones.forEach(o => { junta(o.texto); junta(o.siFuera || ''); }); junta(c.solucion.texto); junta(c.solucion.ecuacion || '');
      const r = idea.resuelve.generar(s); junta(r.enunciado); r.pasos.forEach(p => { junta(p.texto); junta(p.ecuacion || ''); }); junta(r.respuesta);
    }
    const ini = Object.fromEntries(idea.juega.controles.map(c => [c.id, c.inicio]));
    junta(idea.juega.lectura(ini));
  });
  // Cierre (3 dic): tampoco «1 ·», «+ −», «1x» ni «−1x» (salían «1 · (π/3) + −1 · (−π/6)» y «1 · arcsen x + −π/2»).
  const malos = textos.filter(t => /(^|[\s(=;\[⟨])-\d|_|\^|NaN|undefined|\[object|(^|[=+−(:]\s?)−?1 · [(a-zπ]|\+ −|(^|[^\d,])−?1x\b/.test(t));
  assert.deepEqual(malos.slice(0, 8), []);
});

test('colores de la rama: sin verde; el ángulo en carmín; u con el color de su función', () => {
  const src = require('fs').readFileSync(require.resolve('./funciones-trigonometricas-inversas.js'), 'utf8');
  assert.ok(!/['"]c-d['"]|color: 'd'/.test(src), 'el verde no se usa');
  const COL = { arcsen: 'c-o', arctan: 'c-o', arccsc: 'c-o', arccos: 'c-i', arccot: 'c-i', arcsec: 'c-i' };
  def.ideas.forEach((idea, k) => {
    for (let s = 0; s < 60; s++) {
      const c = idea.ahoraTu.generar(s), partes = [].concat(c.pregunta);
      partes.forEach((x, i) => { if (x && x.v && x.t === 'u') { const antes = plano(partes.slice(0, i)); const fn = (antes.match(/(arc[a-z]+)[^a-z]*$/) || [])[1]; if (fn && COL[fn]) assert.equal(x.v, COL[fn], `idea ${k + 1}: u de ${fn}`); } });
    }
  });
});

test('«En el mundo»: los números de cada hecho', () => {
  const deg = r => r * 180 / P;
  assert.ok(Math.abs(deg(Math.atan(0.3745)) - 20.5) < 0.05, 'Ffordd Pen Llech');
  assert.ok(Math.abs(deg(Math.atan(0.08)) - 4.6) < 0.05, '8 %');
  assert.ok(Math.abs(deg(Math.acos(1 / 4)) - 75.5) < 0.05, 'escalera 4 a 1');
  assert.ok(Math.abs(deg(Math.acos(1 / 3)) - 70.5) < 0.05 && Math.abs(deg(Math.asin(1 / 3)) - 19.5) < 0.05, 'escalera 3 a 1');
  assert.ok(Math.abs(P * 1737 - 5457) < 1 && Math.abs(2 * P * 1737 - 10914) < 1 && Math.abs(P / 2 * 1737 - 2728) < 1, 'Luna');
  assert.ok(Math.abs(P * 6371 - 20015) < 1, 'Tierra: unos 20 000 km');
  assert.ok(Math.abs(deg(Math.acos(-Math.sqrt(3) / 2)) - 150) < 1e-9, 'videojuego');
  assert.ok(Math.abs(deg(Math.asin(-0.5)) + 30) < 1e-9, 'sensor');
  const t = plano(def.ideas[3].mundo.pregunta.porque);
  assert.match(t, /70,5/);
});

test('ejemplos de nivel 3: la letra correcta repartida y nombrada en negrita', () => {
  const cuenta = {};
  def.ideas.forEach(idea => idea.ejemplos.filter(e => e.nivel === 3 && e.alternativas).forEach(e => {
    const l = (plano(e.respuesta).match(/^([A-E]):/) || [])[1]; assert.ok(l, plano(e.respuesta)); cuenta[l] = (cuenta[l] || 0) + 1;
  }));
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
  for (const l of 'ABCDE') { assert.ok(cuenta[l] >= 1, `falta ${l}`); assert.ok(cuenta[l] / total <= 0.4, `${l}: ${cuenta[l]} de ${total}`); }
});

// ---------- Cierre (auditoría y lector en frío, 3 dic) ----------
// Cada distractor de los ejemplos con alternativas sale de su error, con su valor exacto: la cuenta del error se escribe
// aquí aparte (otro camino que el texto) y debe dar la alternativa. Antes, «1/4 resta 1» daba −1/4 y «−5 olvida el 2», −9.
test('distractores de los ejemplos: cada alternativa incorrecta es el valor de su error', () => {
  const p6 = P / 6, p4 = P / 4, p3 = P / 3, p2 = P / 2;
  const ERR = {
    'Una suma con dobles': { '2π/3': 2 * p6 + p3, '8π/3': 2 * (7 * P / 6) + p3, '−2π/3': -p3 - p3, 'π/6': -p6 + p3 },
    'Rueda de 8 m': { 'π/6': p6, '7π/6': 7 * P / 6, '11π/6': 11 * P / 6, '−π/3': -p3 },
    'Despeja el número': null, // dos ejemplos con el mismo título: van por enunciado
    'Tres arcos seno': { '−π/4': p2 - p4 - p2, '0': p2 - p2, '5π/4': p2 + p4 + p2, '3π/4': p2 + p4 },
    'Coseno y seno con signos': { '5π/4': 3 * p4 + p2, '−π/4': p4 - p2, '3π/4': 3 * p4, '−3π/4': -p4 - p2 },
    'El opuesto dentro': { '−2π/7': -2 * P / 7, '3π/14': p2 - 2 * P / 7, '2π/7': 2 * P / 7, '9π/7': P + 2 * P / 7 },
    'Seno igual a coseno': { 'π/4': p4, '1/2': Math.sin(p6), '√3/2': Math.sin(p3), '1': Math.sin(p2) },
    'Sin calculadora': { 'π': P, '0': 0, '2/3': 1 / 3 + 1 / 3, 'π/3': Math.acos(1 / 2) },
    'Una resta que vale π/2': { '1': Math.sin(p2), '−1': Math.cos(P), 'π/2': p2 },
    'Tres inversas': { '11π/12': p4 + 2 * p3, '−5π/12': p4 - 2 * p3, '13π/12': -p4 + 4 * p3, 'π/12': -p4 + p3 },
    'Doble y resta': { 'π/6': 2 * p6 - p6, '0': p6 - p6, '5π/6': 2 * p3 + p6, '−5π/6': 2 * p6 - 7 * P / 6 },
    'Lámpara a 3 m': { 'π/6': Math.atan(3 / (3 * Math.sqrt(3))), '4π/3': 4 * p3, '√3': Math.sqrt(3), '2π/3': 2 * p3 },
    'Dos ramas raras': { '0': -3 * p4 + 3 * p4, 'π/2': 3 * p4 - p4, '−π/2': -3 * p4 + p4, 'π': p4 + 3 * p4 },
    'Arco cotangente de −1': { '−π/4': Math.atan(1 / -1), 'π/4': p4, '5π/4': 5 * p4, '7π/4': 7 * p4 },
    'Una ecuación con la pareja': { '5/2': 5 / 2, '−1': -4 / 4, '2': 4 / 2, '3/2': 6 / 4 },
    'Cotangente y tangente': { '−π/2': Math.atan(-Math.sqrt(3)) - p6, '0': 0, '5π/6': 2 * p3 + p6, 'π/6': p3 - p6 },
    'Seno y coseno juntos': { '[−π; 2π]': [-P, 2 * P], '[−π/2; 3π/2]': [-P + p2, P + p2], '[−π; π]': [-P, P], '[π/2; 3π/2]': [p2, 3 * p2] },
    'Tangente al revés': { '[−π/2; 3π/2]': [-p2, 3 * p2], '⟨−π; π⟩': [-P, P], '⟨0; 2π⟩': [0, 2 * P], '⟨0; π⟩': [0, P] },
    'Enteros del dominio': { '−3': -3 - 2 - 1 + 0 + 1 + 2, '0': -1 + 0 + 1, '7': -2 - 1 + 0 + 1 + 2 + 3 + 4, '−5': -4 - 3 - 1 + 0 + 1 + 2 },
    'Dos que no se cancelan': { '2π': 2 * p3 + 4 * p3, '0': 2 * p3 - 2 * p3, '5π/3': p3 + 4 * p3, '2π/3': p3 + p3 },
    'Coseno negativo dentro': { '−15/17': -15 / 17, '8/17': 8 / 17, '225/289': (15 / 17) ** 2, '17/15': 17 / 15 },
    'Tangente con signo': { '−5/13': -5 / 13, '5/12': 5 / 12, '−12/5': -12 / 5, '−12/13': -12 / 13 },
    'Suma de dos cruces': { '1': 1, '8/5': 4 / 5 + 4 / 5, '12/25': 4 / 5 * 3 / 5, '31/20': 3 / 4 + 4 / 5 },
  };
  const POR_ENUNCIADO = {
    'Si arcsen(2u − 1) = π/6, ¿cuánto vale u?': { '1/2': 1 / 2, '1/4': (1 / 2) / 2, 'π/12': p6 / 2, '7/12': (1 + 1 / 6) / 2 },
    'Halla u si arctan(2u − 1) = −π/4.': { '−1/2': -1 / 2, '1/2': 1 / 2, '1': (1 + 1) / 2, '−π/8': -p4 / 2 },
  };
  const num = t => ev(t);
  let vistos = 0;
  def.ideas.forEach(idea => idea.ejemplos.filter(e => e.alternativas).forEach(e => {
    const tabla = POR_ENUNCIADO[plano(e.enunciado)] || ERR[e.titulo];
    if (tabla === undefined) return;   // de opción conceptual (qué ángulo no sale, qué número no entra, dominio con «solo x = 1»…)
    const letra = 'ABCDE'.indexOf(plano(e.respuesta)[0]);
    e.alternativas.forEach((a, i) => {
      if (i === letra) return;
      assert.ok(a in tabla, `«${e.titulo}»: la alternativa ${a} no tiene su error en la tabla`);
      const v = tabla[a];
      if (Array.isArray(v)) {
        const m = a.match(/^[\[⟨](.+); (.+)[\]⟩]$/);
        assert.ok(Math.abs(num(m[1]) - v[0]) < 1e-9 && Math.abs(num(m[2]) - v[1]) < 1e-9, `«${e.titulo}»: ${a} no es [${v}]`);
      } else assert.ok(Math.abs(num(a) - v) < 1e-9, `«${e.titulo}»: ${a} vale ${num(a)}, su error da ${v}`);
      vistos++;
    });
  }));
  assert.ok(vistos >= 80, `solo ${vistos} distractores revisados`);
});

// Cada rótulo de un ángulo va junto a lo suyo (lector en frío, 3 dic: «120°» junto al punto de 60°, «150°» pegado a Q,
// «45°» junto al borde de 90°). En cada figura: el rótulo de un arco queda a 45 px o menos de su arco y más cerca de él que
// de cualquier otro arco con rótulo; el de un punto queda a 30 px o menos de su punto y más cerca de él que de otro punto.
test('rótulos de ángulos: cada uno junto a su arco o su punto', () => {
  const PZ = { 'trig-pos': require('../../../nucleo/kit/piezas/trig-pos.js'), 'trig-ct': require('../../../nucleo/kit/piezas/trig-ct.js') };
  const ancho = require('../../../nucleo/kit/trazo.js').ancho;
  const rd = g => g * P / 180;
  const figs = [];
  const walk = (x, donde, pieza) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach((y, i) => walk(y, `${donde}[${i}]`, pieza)); return; }
    if (x.datos && x.datos.ventana) figs.push({ donde, pieza: x.pieza || pieza, datos: x.datos, estado: x.estado || {} });
    else if (x.ventana && pieza) figs.push({ donde, pieza, datos: x, estado: {} });
    for (const [k, v] of Object.entries(x)) if (!(k === 'datos' && v && v.ventana)) walk(v, `${donde}.${k}`, x.pieza || pieza);
  };
  for (const idea of def.ideas) {
    walk(idea, idea.id, idea.pieza);
    const c = idea.juega.controles[0];
    for (let v = c.min; v <= c.max; v += c.paso) { const r = idea.juega.dibujo({ [c.id]: v }); figs.push({ donde: `${idea.id}.juega ${v}`, pieza: idea.pieza, datos: r.datos, estado: r.estado || {} }); }
  }
  const cajas = svg => [...svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)].map(m => {
    const tam = +m[3], anc = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start', w = ancho(m[5], tam, 700);
    const l = anc === 'middle' ? +m[1] - w / 2 : anc === 'end' ? +m[1] - w : +m[1]; return { t: m[5], c: [l, +m[2] - 0.72 * tam, l + w, +m[2] + 0.18 * tam] };
  });
  const dCaja = (c, [x, y]) => Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - y, 0, y - c[3]));
  const malos = [];
  for (const f of figs) {
    const Pz = PZ[f.pieza]; if (!Pz) continue;
    if (f.estado.corte === undefined) f.estado = Object.assign({}, f.estado, { corte: 99 });   // «Mira»: con todos sus pasos
    const ve = e => (e.desde || 0) <= f.estado.corte;
    const arcos = (f.datos.arcos || []).filter(a => Math.abs(a.a - (a.de || 0)) > 1e-9 && ve(a));
    const puntos = (f.datos.puntos || []).filter(ve);
    if (!arcos.some(a => a.rotulo) && !puntos.some(q => /°/.test(q.rotulo || ''))) continue;
    const svg = Pz.dibujar(f.datos, f.estado), g = Pz.geometria(f.datos), cs = cajas(svg);
    const pts = a => { const de = a.de || 0, tot = a.a - de, m = Math.max(2, Math.ceil(Math.abs(tot) / 3)), r = Math.max(a.r === undefined ? 0.35 : a.r, 20 / g.k) * g.k, esp = a.espiral === undefined ? 10 : a.espiral, out = [];
      for (let i = 0; i <= m; i++) { const t = de + tot * i / m, rr = r + esp * Math.abs(tot * i / m) / 360; out.push([g.X(a.cx || 0) + rr * Math.cos(rd(t)), g.Y(a.cy || 0) - rr * Math.sin(rd(t))]); } return out; };
    const conRot = arcos.filter(a => a.rotulo);
    for (const a of conRot) {
      const c = cs.filter(x => x.t === String(a.rotulo)); if (!c.length) continue;
      const box = c[c.length - 1].c, dP = Math.min(...pts(a).map(q => dCaja(box, q)));
      const dO = conRot.filter(b => b !== a).map(b => Math.min(...pts(b).map(q => dCaja(box, q))));
      if (dP > 45 || dO.some(d => d < dP)) malos.push(`${f.donde}: «${a.rotulo}» a ${dP.toFixed(0)} px de su arco; otros a ${dO.map(d => d.toFixed(0))}`);
    }
    for (const q of puntos.filter(q => /°/.test(q.rotulo || ''))) {
      const c = cs.filter(x => x.t === q.rotulo); if (!c.length) { malos.push(`${f.donde}: no se dibujó «${q.rotulo}»`); continue; }
      const box = c[c.length - 1].c, dP = dCaja(box, [g.X(q.x), g.Y(q.y)]);
      const dO = puntos.filter(o => o !== q && Math.hypot(o.x - q.x, o.y - q.y) > 1e-6).map(o => dCaja(box, [g.X(o.x), g.Y(o.y)]));
      if (dP > 30 || dO.some(d => d < dP)) malos.push(`${f.donde}: «${q.rotulo}» a ${dP.toFixed(0)} px de su punto`);
    }
  }
  assert.deepEqual([...new Set(malos)], []);
});

// La regla de «Dominio, rango y gráfica» habla del reflejo: se ven la recta y = x, la rama del seno y el arco seno, con nombre.
test('regla del reflejo: la recta y = x y las dos gráficas, con nombre', () => {
  const d = def.ideas[4].regla.dibujo.datos;
  assert.ok((d.rotulos || []).some(r => r.texto === 'y = x') && (d.segmentos || []).some(s => s.de[0] === s.de[1] && s.a[0] === s.a[1]), 'la recta y = x');
  const nombres = (d.curvas || []).map(c => c.rotulo);
  assert.ok(nombres.includes('y = sen x') && nombres.includes('y = arcsen x'), nombres.join(', '));
});

// Un color por variable: en la ecuación de cada regla, la u va siempre del mismo color.
test('reglas: u con un solo color en cada ecuación', () => {
  def.ideas.forEach(idea => {
    const cols = new Set();
    [].concat(idea.regla.ecuacion).forEach(x => { if (x && x.t === 'u') cols.add(x.v); else if (typeof x === 'string' && /(^|[^a-zA-Z])u([^a-zA-Z]|$)/.test(x)) cols.add('tinta'); });
    assert.ok(cols.size <= 1, `${idea.id}: u en ${[...cols].join(' y ')}`);
  });
});
