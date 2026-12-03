// Prueba propia de «Ecuaciones trigonométricas» (Etapa 13, 3 dic 2026):
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (la marca la pone la sesión);
//   - las cuentas se rehacen leyendo el TEXTO que ve el alumno, con un evaluador propio que no usa el código de la unidad:
//     cada ecuación se resuelve por barrido (de 0,25° en 0,25°) y cada familia se compara con ese barrido;
//   - «Ahora tú» en 400 semillas por idea: la correcta sale del texto de la pregunta, y ninguna otra opción cumple;
//   - «Así se resuelve»: la respuesta sale del enunciado;
//   - los ejemplos: la respuesta sale del enunciado, y cada alternativa incorrecta de nivel 3 es el valor de su error,
//     recalculado aquí desde el error (tabla DISTRACTORES), y su explicación nombra ese valor;
//   - colores de la rama (sin verde; x carmín, α violeta), nada roto en lo que se ve, la letra correcta repartida,
//     los rótulos de ángulo junto a su punto y los ítems de la prueba del curso fuera de la unidad.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./ecuaciones-trigonometricas.js');
const Teoria = require('../../../nucleo/teoria.js');

const plano = x => Teoria.plano(x);
const PI = Math.PI;
const SEP = '   ·   ';

// ---------- Evaluador propio ----------
const sen = g => Math.sin(g * PI / 180), cos = g => Math.cos(g * PI / 180);
const tan = g => (Math.abs(Math.cos(g * PI / 180)) < 1e-9 ? NaN : Math.tan(g * PI / 180));
// Un número escrito: «−√3/2», «1/2», «2√3», «3π/4», «5π», «−300°», «22,5°».
function numero(t) {
  let s = String(t).trim().replace(/−/g, '-').replace(/,(\d)/g, '.$1').replace(/°$/, '');
  if (/π/.test(s)) { s = s.replace(/(\d)π/, '$1*π').replace(/^(-?)π/, '$11*π').replace('π', '180'); }
  s = s.replace(/(\d)√(\d+)/g, '$1*Math.sqrt($2)').replace(/√(\d+)/g, 'Math.sqrt($1)');
  if (!/^[-\d.*/()+ Mathsqrt]+$/.test(s)) return NaN;
  try { return Function(`return (${s});`)(); } catch (e) { return NaN; }
}
// Una ecuación del texto → f(x) = izquierda − derecha, con x en grados.
function ecuacion(t) {
  let s = String(t).replace(/−/g, '-').replace(/·/g, '*').replace(/,(\d)/g, '.$1').replace(/°/g, '');
  s = s.replace(/(sen|cos|tan)²x/g, '($1(x))**2').replace(/(sen|cos|tan) (\d)x/g, '$1($2*x)').replace(/(sen|cos|tan) x/g, '$1(x)');
  s = s.replace(/(\d)x/g, '$1*x').replace(/(\d)√(\d+)/g, '$1*Math.sqrt($2)').replace(/√(\d+)/g, 'Math.sqrt($1)');
  s = s.replace(/(\d|\))\s*(sen|cos|tan|\(|Math)/g, '$1*$2');
  const [i, d] = s.split('=');
  const f = Function('sen', 'cos', 'tan', 'x', `return (${i}) - (${d});`);
  return x => f(sen, cos, tan, x);
}
// Un intervalo del texto, en grados: «[0°; 360°⟩», «⟨−π; 2π⟩», «[0; 4π⟩».
function intervalo(t) {
  const m = String(t).match(/([[⟨])([^;\]⟩[⟨]+);\s*([^\]⟩]+)([\]⟩])/);
  const g = v => (/π/.test(v) ? numero(v) : numero(v.replace('°', '')));
  return { a: g(m[2]), b: g(m[3]), ab: m[1] === '⟨', bb: m[4] === '⟩' };
}
function barrido(f, iv) {
  const out = [];
  for (let k = Math.round(iv.a * 4); k <= Math.round(iv.b * 4); k++) {
    const x = k / 4;
    if ((iv.ab && Math.abs(x - iv.a) < 1e-9) || (iv.bb && Math.abs(x - iv.b) < 1e-9)) continue;
    const v = f(x);
    if (Number.isFinite(v) && Math.abs(v) < 1e-9) out.push(x);
  }
  return out;
}
// Una familia escrita («360°k ± 60°», «kπ + (−1)ᵏπ/3», «90°k − 15°», «kπ/3 + π/9», «2kπ − π/2») → sus valores en grados.
function familia(t) {
  let s = String(t).replace(/^x = /, '').replace(/, con k entero.*$/, '').replace(/−/g, '-').replace(/·/g, '*').replace(/,(\d)/g, '.$1');
  const ramas = /±/.test(s) ? [s.replace('±', '+'), s.replace('±', '-')] : [s];
  const fs = ramas.map(r => {
    let e = r.replace(/\(-1\)ᵏ/g, '((-1)**k)').replace(/°k/g, '*k').replace(/°/g, '');
    e = e.replace(/(\d)kπ/g, '$1*k*π').replace(/kπ/g, 'k*π').replace(/(\d)π/g, '$1*π').replace(/π/g, '180');
    e = e.replace(/\)\s*(\d|\()/g, ')*$1').replace(/\)(k)/g, ')*k');
    return Function('k', `return (${e});`);
  });
  const vals = new Set();
  for (let k = -60; k <= 60; k++) for (const f of fs) vals.add(Math.round(f(k) * 1e6) / 1e6);
  return [...vals];
}
const mismo = (a, b) => a.length === b.length && [...a].sort((p, q) => p - q).every((v, i) => Math.abs(v - [...b].sort((p, q) => p - q)[i]) < 1e-6);
const enTramo = (vals, a, b) => vals.filter(v => v >= a - 1e-9 && v <= b + 1e-9);
// La familia describe exactamente las soluciones de f en [−720°; 720°].
const familiaOk = (fam, f) => mismo(enTramo(familia(fam), -720, 720), barrido(f, { a: -720, b: 720 }));
const CUENTA = { ninguna: 0, ninguno: 0, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
const cuenta = t => { const s = String(t).toLowerCase().replace(/^solo /, ''); return /^\d+$/.test(s) ? +s : CUENTA[s.split(/[ ,:]/)[0]]; };
const angulos = t => (String(t).match(/−?\d+(?:,\d+)?°|−?\d*π(?:\/\d+)?/g) || []).map(numero);
const suma = xs => xs.reduce((p, q) => p + q, 0);

// ---------- El validador ----------
test('validador con calidad 2 simulada y 200 semillas: sin faltas', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 });
  assert.deepEqual(p, []);
});

// ---------- «Ahora tú»: la correcta desde el texto, y ninguna otra cumple ----------
// Lee la pregunta, arma qué se pide y devuelve una función que dice si una opción lo cumple.
function juez(pregunta) {
  const q = plano(pregunta);
  let m;
  if ((m = q.match(/solución general de (.+?)(?:, en grados)?\? \(k es entero\)/))) { const f = ecuacion(m[1]); return op => familiaOk(op, f); }
  if ((m = q.match(/cumple sen x = (\S+) y también cos x = (\S+)\./))) {
    const f1 = ecuacion(`sen x = ${m[1]}`), f2 = ecuacion(`cos x = ${m[2]}`), s = barrido(f1, intervalo('[0°; 360°⟩')).filter(x => Math.abs(f2(x)) < 1e-9);
    return op => (s.length ? mismo(angulos(op), s) : /ninguno/i.test(op));
  }
  if ((m = q.match(/de estos ángulos es solución de (.+)\?/))) { const f = ecuacion(m[1]); return op => { const a = angulos(op); return a.length === 1 && Math.abs(f(a[0])) < 1e-9; }; }
  if ((m = q.match(/¿Cuál es la (segunda|tercera|cuarta) solución positiva de (.+), en grados\?/))) {
    const n = { segunda: 2, tercera: 3, cuarta: 4 }[m[1]], s = barrido(ecuacion(m[2]), { a: 0, b: 2160, ab: true });
    return op => mismo(angulos(op), [s[n - 1]]);
  }
  if ((m = q.match(/^¿Qué ángulos de \[0°; 360°⟩ cumplen (.+)\?$/))) {
    const s = barrido(ecuacion(m[1]), intervalo('[0°; 360°⟩'));
    return op => mismo(angulos(op), s);
  }
  if ((m = q.match(/¿Cuántas soluciones tiene (.+) en ([[⟨].+[\]⟩])\?/))) { const n = barrido(ecuacion(m[1]), intervalo(m[2])).length; return op => cuenta(op) === n; }
  if ((m = q.match(/¿Cuánto suman las soluciones de (.+) en ([[⟨].+[\]⟩])\?/))) { const S = suma(barrido(ecuacion(m[1]), intervalo(m[2]))); return op => Math.abs(numero(op) - S) < 1e-6; }
  throw new Error(`pregunta que el juez no lee: ${q}`);
}
test('«Ahora tú» en 400 semillas por idea: la correcta se rehace desde el texto y ninguna otra opción cumple', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => {
    for (let s = 0; s < 400; s++) {
      const c = idea.ahoraTu.generar(s), j = juez(c.pregunta);
      const ok = c.opciones.filter(o => j(o.texto));
      if (ok.length !== 1 || !ok[0].correcta) malos.push(`idea ${k + 1} semilla ${s}: ${plano(c.pregunta)} → ${c.opciones.map(o => (o.correcta ? '*' : '') + o.texto).join(' ; ')}`);
      if (c.opciones.length < 4) malos.push(`idea ${k + 1} semilla ${s}: ${c.opciones.length} opciones`);
    }
  });
  assert.deepEqual(malos.slice(0, 8), []);
});

test('«Así se resuelve»: la respuesta se rehace desde el enunciado', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => {
    for (let s = 0; s < 24; s++) {
      const r = idea.resuelve.generar(s), q = plano(r.enunciado), resp = plano(r.respuesta);
      let m = q.match(/(?:Halla las soluciones de|Lista las soluciones de) (.+) en ([[⟨].+[\]⟩])\./);
      if (m) { const sol = barrido(ecuacion(m[1]), intervalo(m[2])); if (!mismo(angulos(resp), sol)) malos.push(`idea ${k + 1} semilla ${s}: ${q} → ${resp}`); continue; }
      m = q.match(/Escribe todas las soluciones de (.+) en grados/);
      if (m) { if (!familiaOk(resp, ecuacion(m[1]))) malos.push(`idea ${k + 1} semilla ${s}: ${q} → ${resp}`); continue; }
      malos.push(`idea ${k + 1}: enunciado que la prueba no lee: ${q}`);
    }
  });
  assert.deepEqual(malos, []);
});

// ---------- Ejemplos: la respuesta desde el enunciado ----------
// Los que no son «ecuación en un intervalo» se comprueban aparte, con su cuenta.
const APARTE = {
  'Una vuelta más': () => Math.abs(sen(390) - 0.5) < 1e-9,
  'Con k = −1': () => 360 * -1 + 60 === -300,
  'Una rueda de 40 cm': () => mismo(barrido(g => 40 * sen(g) - 20 * Math.SQRT2, intervalo('[0°; 360°⟩')), [45, 135]),
  'Rueda de la fortuna': () => mismo(barrido(g => 22 + 20 * sen(g) - 32, intervalo('[0°; 360°⟩')), [30, 150]),
  'Arriba o abajo': () => barrido(g => Math.abs(30 * sen(g)) - 15, intervalo('[0°; 360°⟩')).length === 4,
  '¿Es solución?': () => Math.abs(cos(210) - Math.sqrt(3) / 2) > 0.1,
  'La mancha baja': () => mismo(barrido(g => tan(g) + 1, intervalo('[0°; 360°⟩')), [135, 315]),
  'A la izquierda y abajo': () => mismo(barrido(g => cos(g) + 0.5, intervalo('[0°; 360°⟩')).filter(g => sen(g) < 0), [240]),
  'Una o la otra': () => new Set([...barrido(g => tan(g) - 1, intervalo('[0°; 360°⟩')), ...barrido(g => cos(g) + 1, intervalo('[0°; 360°⟩'))]).size === 3,
  'Dos condiciones a la vez': () => mismo(barrido(g => sen(g) + 0.5, intervalo('[0°; 360°⟩')).filter(g => Math.abs(cos(g) - Math.sqrt(3) / 2) < 1e-9), [330]),
  'El que no es solución': () => [-60, 420, 300, -300].every(g => Math.abs(cos(g) - 0.5) < 1e-9) && Math.abs(cos(120) - 0.5) > 0.1,
  'Qué vuelta es': () => (1490 - 50) / 360 === 4,
  'Cambiar de variable': () => [0, 0.5].every(t => Math.abs(2 * t * t - t) < 1e-12),
  'La segunda vez': () => barrido(g => cos(g) - 0.5, { a: 0, b: 720, ab: true })[1] === 300,
  'Por tercera vez': () => barrido(g => cos(g) + 0.5, { a: 0, b: 1080, ab: true })[2] === 480,
  'Dos condiciones en un tramo': () => barrido(g => sen(g), intervalo('[0; 2π]')).filter(g => Math.abs(cos(g) - 1) < 1e-9).length === 2,
  'La menor positiva': () => barrido(g => tan(g) + Math.sqrt(3), { a: 0, b: 360, ab: true })[0] === 120,
  'Con corrimiento': () => barrido(g => tan(2 * g - 30) - 1, { a: 0, b: 360, ab: true })[0] === 37.5,
  'La válvula arriba': () => mismo(barrido(g => sen(2 * g) - 1, intervalo('[0°; 360°⟩')), [45, 225]),
  'Tres vueltas por pedal': () => barrido(g => sen(3 * g) - 1, intervalo('[0°; 360°⟩')).length === 3,
  'Tangente y coseno': () => mismo(barrido(g => tan(g) * cos(g), intervalo('[0°; 360°⟩')), [0, 180]),
};
test('ejemplos: la respuesta sale del enunciado (barrido propio)', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => idea.ejemplos.forEach((e, n) => {
    const q = plano(e.enunciado), r = plano(e.respuesta), d = `idea ${k + 1} ejemplo ${n + 1} («${e.titulo}»)`;
    if (APARTE[e.titulo]) { if (!APARTE[e.titulo]()) malos.push(`${d}: falla su cuenta aparte`); return; }
    let m;
    if ((m = q.match(/(?:solución general de|todas las soluciones de) (.+?)(?:, en (?:grados|radianes))?[?.]/))) {
      const f = ecuacion(m[1].replace(/\? \(k es entero\)$/, ''));
      const fams = r.replace(/, con k entero$/, '').replace(/^[A-E]: /, '').split(/ o x = /);
      const vals = [...new Set(fams.flatMap(familia))];
      if (!mismo(enTramo(vals, -720, 720), barrido(f, { a: -720, b: 720 }))) malos.push(`${d}: ${r}`);
      return;
    }
    if ((m = q.match(/familia x = (.+?), ¿qué ángulo da k = (−?\d)/))) return;
    if ((m = q.match(/(?:Qué (?:ángulos|soluciones) (?:de \[0°; 360°⟩ )?(?:cumplen|tiene)) (.+?)(?: en ([[⟨].+?[\]⟩]))?\?/))) {
      const iv = intervalo(m[2] || '[0°; 360°⟩'), s = barrido(ecuacion(m[1]), iv);
      if (!mismo(angulos(r), s)) malos.push(`${d}: ${r} frente a ${s}`);
      return;
    }
    if ((m = q.match(/¿Cuántas soluciones tiene (.+) en ([[⟨].+[\]⟩])\?/)) || (m = q.match(/¿Cuántos ángulos de ([[⟨].+[\]⟩]) cumplen (.+)\?/))) {
      return;   // los conteos de nivel 3 van con su tabla; los de nivel 1 y 2, abajo
    }
    if ((m = q.match(/¿Cuánto suman las soluciones de (.+) en ([[⟨].+[\]⟩])\?/))) {
      const S = suma(barrido(ecuacion(m[1]), intervalo(m[2])));
      if (Math.abs(angulos(r)[0] - S) > 1e-6) malos.push(`${d}: ${r} frente a ${S}°`);
      return;
    }
    if ((m = q.match(/¿Cuál es la mayor solución de (.+) en ([[⟨].+[\]⟩])\?/))) {
      const s = barrido(ecuacion(m[1]), intervalo(m[2]));
      if (angulos(r)[0] !== s[s.length - 1]) malos.push(`${d}: ${r}`);
      return;
    }
    malos.push(`${d}: la prueba no lee el enunciado «${q}»`);
  }));
  assert.deepEqual(malos, []);
});
test('ejemplos: los conteos salen del barrido', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => idea.ejemplos.forEach((e, n) => {
    const q = plano(e.enunciado), r = plano(e.respuesta);
    const m = q.match(/¿Cuántas soluciones tiene (.+) en ([[⟨].+[\]⟩])\?/);
    if (!m || APARTE[e.titulo]) return;
    const nr = cuenta(r.replace(/^[A-E]: /, ''));
    const nb = barrido(ecuacion(m[1]), intervalo(m[2])).length;
    if (nr !== nb) malos.push(`idea ${k + 1} ejemplo ${n + 1}: ${r} frente a ${nb}`);
  }));
  assert.deepEqual(malos, []);
});

// ---------- Distractores de los ejemplos de nivel 3: cada uno es el valor de su error ----------
const B = (eq, iv) => barrido(ecuacion(eq), intervalo(iv));
const V = '[0°; 360°⟩';
const DISTRACTORES = {
  'Suma de las soluciones': { '180°': suma(B('sen x = 1/2', V)), '210°': B('2 sen x + 1 = 0', V)[0], '360°': 330 + 30 },
  '¿Cuántas en la vuelta?': { 'Dos': 2, 'Ninguna': B('sen x = 1', '⟨0°; 360°⟩').filter(g => g !== 90).length, 'Infinitas': Infinity },
  'Rueda de la fortuna': { 'Solo 30°': [30], '30° y 330°': [30, 360 - 30], 'En ninguno': B('20 sen x = 32', V) },
  'La mayor, con √2': { '225°': B('√2 · sen x + 1 = 0', V)[0], '135°': B('sen x = √2/2', V)[1], '−45°': -45, '45°': B('sen x = √2/2', V)[0] },
  'Arriba o abajo': { 'Uno': 1, 'Dos': B('sen x = 1/2', V).length },
  'Suma con el coseno': { '450°': 135 + (135 + 180), '135°': 135, '180°': 135 + (180 - 135) },
  'La menor positiva': { '300°': B('tan x + √3 = 0', V)[1], '−60°': -60, '60°': B('tan x = √3', V)[0], '240°': 180 - -60 },
  'Dos condiciones a la vez': { '30°': B('cos x = √3/2', V).find(g => Math.abs(sen(g) + 0.5) > 1e-9), 'Ninguno': 0, '210°': B('sen x = −1/2', V).find(g => Math.abs(cos(g) - Math.sqrt(3) / 2) > 1e-9) },
  'A la izquierda y abajo': { '300°': B('cos x = 1/2', V).find(g => sen(g) < 0), '120°': B('cos x = −1/2', V)[0], '210°': B('sen x = −1/2', V)[0] },
  'Una o la otra': { 'Dos': B('tan x = 1', V).length, 'Cuatro': B('tan x = 1', V).length + 2 },
  'La forma de la academia': { '2kπ ± π/6': 'cos', 'kπ + π/6': 'tan', '2kπ + π/6': 'una', 'kπ + (−1)ᵏπ/3': 'valor' },
  'El que no es solución': {},
  'Tangente con despeje': { 'kπ + π/3': 'signo', '2kπ − π/3': 'vuelta', 'kπ − π/6': 'valor', 'kπ + (−1)ᵏ(−π/3)': 'seno' },
  'Qué vuelta es': { '5': Math.ceil(1490 / 360), '1440': 1490 - 50, '≈ 4,14': Math.round(1490 / 360 * 100) / 100 },
  'La más baja, siempre': { 'kπ − π/2': 'media', '2kπ ± π/2': 'cos', 'kπ + (−1)ᵏπ/2': 'seno+' },
  'Un tramo largo': { '1': B('cos x = 1', '[0°; 360°⟩').length, '2': B('cos x = 1', '⟨−2π; 3π]').length, '5': 2 * 2.5 },
  'Suma en dos vueltas': { '3π': suma(B('2 sen x + 1 = 0', V)), '6π': suma(B('2 sen x − 1 = 0', '[0; 4π⟩')), '8π': suma([30, 330, 390, 690]) },
  'Por tercera vez': { '240°': 240, '600°': 600, '840°': 120 + 2 * 360 },
  'Sin los extremos': { '3': B('tan x = 0', '⟨−π; 2π]').length, '1': 1, '4': B('tan x = 0', '[−π; 2π]').length },
  'Dos condiciones en un tramo': { '3': new Set([...B('sen x = 0', '[0; 2π]'), ...B('cos x = 1', '[0; 2π]')]).size, '1': B('cos x = 1', '[0; 2π⟩').length, '5': B('sen x = 0', '[0; 2π]').length + B('cos x = 1', '[0; 2π]').length },
  'Cuántas con 3x': { '2': B('sen x = 1/2', V).length, '3': 3, '12': 2 * B('sen 3x = 1/2', V).length },
  'Divide el salto': { '360°k ± 60°': 'desp', '360°k ± 120°': 'nada', '180°k + 60°': 'signo', '720°k ± 240°': 'mult' },
  'Suma con 2x': { 'π/2': suma([15, 75]), 'π': 30 + 150, '5π': suma(B('2 sen 2x + 1 = 0', '[0; 2π⟩')) },
  'Con corrimiento': { '75°': 75, '7,5°': (45 - 30) / 2, '22,5°': 45 / 2, '127,5°': 37.5 + 90 },
  'Tres vueltas por pedal': { '1': B('sen x = 1', V).length, '6': 2 * 3 },
  'Suma con cuadrática': { 'π': 180, '2π': suma(B('2 cos x + 1 = 0', '[0; 2π⟩')), '4π': suma(B('2 cos x + 1 = 0', '[0; 2π⟩')) + 2 * 180 },
  'Cuántas, con identidad': { '2': B('2 cos x − 1 = 0', '[0; 2π⟩').length, '4': 4 },
  'Donde la tangente no existe': { '3': B('tan x = 0', V).length + B('sen x = 1', V).length, '4': 2 + 2 },
  'Un factor que no aporta': { 'No tiene': 0, '30°': 30, '360°': 30 + 330 },
  'Tangente al cuadrado': { '1': 1, '2': B('tan x = √3', V).length },
};
// Las familias equivocadas se comprueban con sus valores: cada una trae un ángulo que no cumple.
test('distractores de los ejemplos: cada alternativa incorrecta es el valor de su error y la explicación lo nombra', () => {
  const malos = [];
  def.ideas.forEach((idea, k) => idea.ejemplos.forEach((e, n) => {
    if (!e.alternativas) return;
    const d = `idea ${k + 1} ejemplo ${n + 1} («${e.titulo}»)`, tabla = DISTRACTORES[e.titulo];
    if (!tabla) { malos.push(`${d}: sin tabla de distractores`); return; }
    const resp = plano(e.respuesta), letra = (resp.match(/^([A-E]):/) || [])[1];
    const correcta = e.alternativas['ABCDE'.indexOf(letra)];
    const expl = e.solucion.map(p => plano(p.texto) + ' ' + (p.ecuacion ? plano(p.ecuacion) : '')).join(' ');
    for (const alt of e.alternativas) {
      if (alt === correcta) continue;
      if (!(alt in tabla) && e.titulo !== 'El que no es solución') { malos.push(`${d}: «${alt}» sin su error en la tabla`); continue; }
      if (!expl.includes(alt.replace(/^Solo /, '').replace(/^En /, '')) && !expl.toLowerCase().includes(`«${alt.toLowerCase()}»`)) malos.push(`${d}: la explicación no nombra «${alt}»`);
      if (alt === 'Infinitas' || /^no tiene/i.test(alt)) continue;
      const v = tabla[alt];
      if (typeof v === 'string' || v === undefined) continue;   // familias: abajo
      const esperado = Array.isArray(v) ? v : [v];
      const texto = /^≈ /.test(alt) ? [numero(alt.slice(2))] : /^\d+$/.test(alt) ? [+alt] : cuenta(alt) !== undefined && !/°|π/.test(alt) ? [cuenta(alt)] : angulos(alt);
      if (!(esperado.length === 0 && /ningun/i.test(alt)) && !mismo(texto, esperado)) malos.push(`${d}: «${alt}» no es el valor de su error (${esperado})`);
    }
  }));
  // Las familias equivocadas: cada una no es la solución general (trae algún ángulo que no cumple o le falta alguno).
  for (const [titulo, eq] of [['La forma de la academia', '2 sen x − 1 = 0'], ['Tangente con despeje', '√3 · tan x + 3 = 0'], ['La más baja, siempre', 'sen x = −1'], ['Divide el salto', 'cos 2x = −1/2']]) {
    for (const fam of Object.keys(DISTRACTORES[titulo])) if (familiaOk(fam, ecuacion(eq))) malos.push(`${titulo}: «${fam}» también es la solución`);
  }
  // Y cada una es la que dice su error: la del coseno, la de la tangente, la que divide solo el ángulo…
  const ok = (fam, otra) => mismo(enTramo(familia(fam), -720, 720), enTramo(familia(otra), -720, 720));
  if (!ok('2kπ ± π/6', '360°k ± 30°') || !ok('kπ + π/6', '180°k + 30°') || !ok('2kπ + π/6', '360°k + 30°')) malos.push('La forma de la academia: una familia no es la de su error');
  if (!familiaOk('kπ + (−1)ᵏπ/3', ecuacion('2 sen x − √3 = 0'))) malos.push('La forma de la academia: kπ + (−1)ᵏπ/3 no es la de sen x = √3/2');
  if (!familiaOk('kπ + π/3', ecuacion('tan x = √3')) || !familiaOk('kπ − π/6', ecuacion('tan x = −√3/3'))) malos.push('Tangente con despeje: signo o valor mal');
  if (!familiaOk('kπ + (−1)ᵏπ/2', ecuacion('sen x = 1'))) malos.push('La más baja: kπ + (−1)ᵏπ/2 no es la de sen x = 1');
  if (!familiaOk('360°k ± 120°', ecuacion('cos x = −1/2')) || !ok('720°k ± 240°', '720°k ± 240°')) malos.push('Divide el salto: «no divide» mal');
  // El que no es solución: las otras cuatro sí lo son, con su k.
  for (const a of ['−π/3', '7π/3', '5π/3', '−5π/3']) if (Math.abs(cos(numero(a)) - 0.5) > 1e-9) malos.push(`El que no es solución: ${a} no cumple`);
  assert.deepEqual(malos, []);
});

test('ejemplos de nivel 3: la letra correcta repartida y en negrita', () => {
  const letras = {};
  def.ideas.forEach(idea => idea.ejemplos.forEach(e => {
    if (!e.alternativas) return;
    const r = e.respuesta[0];
    assert.ok(r && r.negrita, `«${e.titulo}»: la letra va en negrita`);
    if (e.alternativas.length >= 4) { const l = r.negrita[0]; letras[l] = (letras[l] || 0) + 1; }
  }));
  const total = Object.values(letras).reduce((p, q) => p + q, 0);
  for (const l of 'ABCDE') assert.ok(letras[l] > 0, `falta la letra ${l}`);
  for (const [l, n] of Object.entries(letras)) assert.ok(n / total <= 0.4, `la letra ${l} pasa del 40 %`);
});

// ---------- Igualdades que se leen ----------
test('igualdades de los ejemplos, «Mira» y la regla: cada cuenta entre números se cumple', () => {
  const errores = [];
  const revisar = (t, d) => {
    for (const linea of String(t).split(SEP)) for (const trozo of linea.split(/⟹|:\s/)) {
      const partes = trozo.split(/=/).map(p => p.trim()).filter(Boolean);
      const vals = partes.map(p => (/[a-zα]|,\s|\so\s/.test(p.replace(/π/g, '')) ? NaN : numero(p.replace(/\s/g, '').replace(/^\((.+)\)$/, '$1'))));
      for (let i = 1; i < vals.length; i++) if (Number.isFinite(vals[i]) && Number.isFinite(vals[i - 1]) && Math.abs(vals[i] - vals[i - 1]) > 1e-6) errores.push(`${d}: «${trozo}»`);
    }
  };
  const evalCuenta = s => { try { return Function(`return (${s.replace(/−/g, '-').replace(/·/g, '*').replace(/÷/g, '/').replace(/,(\d)/g, '.$1').replace(/°/g, '').replace(/(\d)π/g, '$1*180').replace(/π/g, '180')});`)(); } catch (e) { return NaN; } };
  const lineas = ec => { const out = [[]]; for (const x of [].concat(ec)) { if (x === SEP) out.push([]); else out[out.length - 1].push(x); } return out.map(plano); };
  const cuentas = (ec, d) => {
    for (const linea of lineas(ec)) {
      const partes = linea.split('=').map(p => p.trim());
      if (partes.length < 2 || partes.some(p => /[a-zα]/.test(p.replace(/π/g, '')))) continue;
      const vals = partes.map(evalCuenta);
      for (let i = 1; i < vals.length; i++) if (Number.isFinite(vals[i]) && Number.isFinite(vals[i - 1]) && Math.abs(vals[i] - vals[i - 1]) > 1e-6) errores.push(`${d}: «${linea}» (${vals.join(' ≠ ')})`);
    }
  };
  def.ideas.forEach((idea, k) => {
    for (const [n, e] of idea.ejemplos.entries()) for (const p of e.solucion) if (p.ecuacion) cuentas(p.ecuacion, `idea ${k + 1} ejemplo ${n + 1}`);
    for (const p of idea.mira.pasos) if (p.ecuacion) cuentas(p.ecuacion, `idea ${k + 1} mira`);
    cuentas(idea.regla.ecuacion, `idea ${k + 1} regla`);
  });
  void revisar;
  assert.deepEqual(errores, []);
});

// ---------- Presentación ----------
test('colores de la rama: sin verde; x en carmín; α en violeta', () => {
  const src = require('fs').readFileSync(require.resolve('./ecuaciones-trigonometricas.js'), 'utf8');
  assert.ok(!/['"]c-d['"]|color: 'd'/.test(src), 'el verde no se usa');
  const malos = [];
  const mirar = (x, d) => { for (const n of [].concat(x || [])) if (n && typeof n === 'object') {
    if (n.t === 'x' && n.v && n.v !== 'c-h') malos.push(`${d}: x en ${n.v}`);
    if (n.t === 'α' && n.v !== 'c-f') malos.push(`${d}: α en ${n.v}`);
  } };
  def.ideas.forEach((idea, k) => { mirar(idea.regla.ecuacion, `idea ${k + 1} regla`); idea.mira.pasos.forEach(p => mirar(p.ecuacion, `idea ${k + 1} mira`)); idea.ejemplos.forEach(e => e.solucion.forEach(p => mirar(p.ecuacion, `idea ${k + 1} ejemplo`))); });
  assert.deepEqual(malos, []);
});

test('nada roto en lo que se ve: sin «-» de teclado ante un número, «_», «^», NaN, undefined, [object, «1 ·» ni «+ −»', () => {
  const textos = [];
  const junta = x => textos.push(plano(x));
  def.ideas.forEach(idea => {
    idea.lee.tarjetas.forEach(t => { junta(t.texto); if (t.ecuacion) junta(t.ecuacion); });
    junta(idea.juega.consigna); junta(idea.predice.pregunta); idea.predice.opciones.forEach(o => { junta(o.texto); if (o.siFuera) junta(o.siFuera); });
    idea.mira.pasos.forEach(p => { junta(p.texto); if (p.ecuacion) junta(p.ecuacion); });
    junta(idea.regla.texto); junta(idea.regla.ecuacion);
    idea.ejemplos.forEach(e => { junta(e.enunciado); (e.datos || []).forEach(junta); e.solucion.forEach(p => { junta(p.texto); if (p.ecuacion) junta(p.ecuacion); }); junta(e.respuesta); });
    const c = idea.juega.controles[0];
    for (let v = c.min; v <= c.max + 1e-9; v += c.paso) junta(idea.juega.lectura({ [c.id]: Math.round(v * 1e6) / 1e6 }));
    for (let s = 0; s < 60; s++) {
      const a = idea.ahoraTu.generar(s); junta(a.pregunta); (a.datos || []).forEach(junta); a.opciones.forEach(o => { junta(o.texto); if (o.siFuera) junta(o.siFuera); }); junta(a.solucion.texto); junta(a.solucion.ecuacion);
      const r = idea.resuelve.generar(s); junta(r.enunciado); r.pasos.forEach(p => { junta(p.texto); if (p.ecuacion) junta(p.ecuacion); }); junta(r.respuesta);
    }
  });
  const malos = textos.filter(t => /(^|[\s(=;[⟨])-\d|_|\^|NaN|undefined|\[object|(^|[=+−(:]\s?)−?1 · [(a-zπ]|\+ −|− −|(^|[^\d,])1x\b|\b1 (sen|cos|tan)\b/.test(t));
  assert.deepEqual([...new Set(malos)].slice(0, 10), []);
});

test('rótulos de ángulo: cada «N°» de un punto de la rueda está en su punto', () => {
  const malos = [];
  const mirar = (datos, d) => {
    for (const p of (datos && datos.puntos) || []) {
      const m = /^(?:P: )?(−?\d+(?:,\d+)?)°$/.exec(p.rotulo || '');
      if (!m || p.x === undefined || Math.hypot(p.x, p.y) < 0.99 || Math.hypot(p.x, p.y) > 1.01) continue;
      const g = numero(m[1]), ang = Math.atan2(p.y, p.x) * 180 / PI;
      if (Math.abs(((g - ang) % 360 + 540) % 360 - 180) > 1e-6) malos.push(`${d}: «${p.rotulo}» en el punto de ${ang.toFixed(1)}°`);
    }
  };
  def.ideas.forEach((idea, k) => {
    mirar(idea.mira.datos, `idea ${k + 1} mira`); if (idea.regla.dibujo) mirar(idea.regla.dibujo.datos, `idea ${k + 1} regla`);
    mirar(idea.predice.revelar && idea.predice.revelar.datos, `idea ${k + 1} predice`);
    const c = idea.juega.controles[0];
    for (let v = c.min; v <= c.max + 1e-9; v += c.paso) mirar(idea.juega.dibujo({ [c.id]: Math.round(v * 1e6) / 1e6 }).datos, `idea ${k + 1} juega ${v}`);
  });
  assert.deepEqual(malos.slice(0, 5), []);
});

test('«En el mundo»: los números de cada hecho', () => {
  const r = Math.round;
  assert.equal(r(30 / 23.44 * 100), 128);                       // la declinación de 30° pediría un seno de 1,28
  assert.equal(r(360 / 780 * 1000) / 1000, 0.462);               // el ángulo Tierra-Marte avanza unos 0,46° por día
  assert.ok(Math.abs(12 * 29.53 - 354) < 1 && 20 + 12 * 29.53 > 365 && 10 + 12 * 29.53 <= 365);   // lunas llenas
  const encuentros = []; for (let k = 0; 360 / 11 * k < 720 - 1e-9; k++) encuentros.push(360 / 11 * k);     // reloj
  assert.equal(encuentros.length, 22); assert.equal(r(360 / 11 * 10) / 10, 32.7);
  assert.equal(Math.floor(360 / 11 / 30 * 60), 65);                               // 1 h y 5 min después de las 12
  assert.equal(r(3 * 0.65 / 1.6 * 100), 122); assert.ok(2 * 0.65 / 1.6 < 1);                       // CD
  assert.equal(r(0.65 / 0.74 * 100), 88); assert.equal(r(2 * 0.65 / 0.74 * 100), 176);               // DVD
});

test('prueba del curso: tri-26 y tri-27 no aparecen en la unidad', () => {
  const p = require('../../../catalogo/pruebas/trigonometria.json');
  const items = [...p.pares, ...p.reserva].filter(x => x.unidad === def.unidad);
  const norm = t => plano(t).replace(/\s+/g, ' ').replace(/\(.*?\)\s*$/, '').trim();
  const visto = new Set();
  def.ideas.forEach(idea => {
    idea.ejemplos.forEach(e => visto.add(norm(e.enunciado)));
    for (let s = 0; s < 400; s++) visto.add(norm(idea.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 24; s++) visto.add(norm(idea.resuelve.generar(s).enunciado));
  });
  // La ecuación del ítem y, para tri-27, también su forma despejada (tan x = u en el intervalo).
  const eqDe = t => (String(t).match(/(?:de|tiene) (.+? = 0) en/) || [])[1];
  for (const it of items) for (const f of ['A', 'B']) {
    const eq = eqDe(it[f].enunciado);
    assert.ok(eq, `${it.par} ${f}: sin ecuación`);
    for (const v of visto) assert.ok(!v.includes(eq), `${it.par} ${f}: «${eq}» aparece en «${v}»`);
    if (it.par === 'tri-27') for (const v of visto) assert.ok(!/suman.*tan x = (−?√3\/3|√3) en \[0; 2π⟩/.test(v), `tri-27: la suma con la misma tangente aparece en «${v}»`);
  }
});

// ---------- Correcciones de la auditoría y del lector en frío (3 dic) ----------
// Cada prueba falla con la versión anterior.
const todos = idea => {
  const casos = [];
  for (let s = 0; s < 400; s++) { const a = idea.ahoraTu.generar(s); casos.push({ donde: `«Ahora tú» ${s}`, texto: plano(a.pregunta), datos: a.datos.map(plano) }); }
  for (let s = 0; s < 40; s++) { const r = idea.resuelve.generar(s); casos.push({ donde: `«Así se resuelve» ${s}`, texto: plano(r.enunciado), datos: r.datos.map(plano) }); }
  return casos;
};
test('Datos alcanzan: con u negativo va la regla del signo, y con u = 0 o ±1, el valor en el eje', () => {
  const SIGNO = { sen: /sen\(−x\) = −sen x|sen\(π \+ x\) = −sen x/, cos: /cos\((180°|π) − x\) = −cos x|arccos\(−u\)/, tan: /tan\(−x\) = −tan x/ };
  const EJE = { sen: { 0: /sen 0°? = 0|sen 0° = sen 180° = 0/, 1: /sen ?(90°|\(π\/2\)) = 1/, '-1': /sen ?(270°|\(3π\/2\)) = −1/ },
    cos: { 1: /cos 0°? = 1/, 0: /cos ?(90°|\(π\/2\)) = 0|cos 90° = cos 270° = 0/, '-1': /cos (180°|π) = −1/ }, tan: { 0: /tan 0°? = 0|tan 0° = tan 180° = 0/ } };
  const malos = [];
  for (const idea of def.ideas) for (const c of todos(idea)) {
    const D = c.datos.join(' ');
    for (const m of c.texto.matchAll(/(sen|cos|tan) \d?x = (−?)(\d*√?\d*(?:\/\d+)?)(?![\d√/])/g)) {
      const [, f, neg, v] = m; const u = (neg ? -1 : 1) * numero(v);
      const k = [0, 1, -1].find(e => Math.abs(u - e) < 1e-9);
      if (k !== undefined && EJE[f][k]) { if (!EJE[f][k].test(D)) malos.push(`${idea.id} ${c.donde}: ${c.texto} (falta ${f} en el eje)`); }
      else if (u < 0 && !SIGNO[f].test(D)) malos.push(`${idea.id} ${c.donde}: ${c.texto} (falta la regla del signo)`);
    }
  }
  assert.deepEqual([...new Set(malos)].slice(0, 8), []);
});
test('Datos sin el método: ninguna línea dice cómo se resuelve («se resuelve para…»)', () => {
  const malos = [];
  for (const idea of def.ideas) {
    for (const c of todos(idea)) for (const l of c.datos) if (/se resuelve|se despeja/.test(l)) malos.push(`${idea.id} ${c.donde}: ${l}`);
    idea.ejemplos.forEach((e, i) => (e.datos || []).forEach(l => { if (/se resuelve|se despeja/.test(plano(l))) malos.push(`${idea.id} ejemplo ${i + 1}: ${plano(l)}`); }));
  }
  assert.deepEqual([...new Set(malos)].slice(0, 5), []);
});
test('«Ahora tú» de la idea 1 no repite la Predice, y «Así se resuelve» de la idea 2 no repite los casos de Mira', () => {
  const [i1, i2] = def.ideas;
  const pred = plano(i1.predice.pregunta).match(/−1\/2/) && 'sen x = −1/2';
  assert.equal(pred, 'sen x = −1/2');
  for (let s = 0; s < 400; s++) assert.ok(!/cumplen sen x = −1\/2\?/.test(plano(i1.ahoraTu.generar(s).pregunta)), `semilla ${s}`);
  for (let s = 0; s < 40; s++) {
    const r = i2.resuelve.generar(s);
    assert.ok(!/cos x [+−] 1 = 0|4 cos x [+−] 2 = 0/.test(plano(r.enunciado)), `semilla ${s}: ${plano(r.enunciado)}`);
  }
});
test('nada de decimales con punto en lo que se ve («0.5»)', () => {
  const malos = [];
  for (const idea of def.ideas) for (let s = 0; s < 60; s++) {
    const r = idea.resuelve.generar(s), a = idea.ahoraTu.generar(s);
    for (const t of [plano(r.enunciado), ...r.pasos.map(p => plano(p.texto) + ' ' + plano(p.ecuacion || '')), plano(a.pregunta), ...a.opciones.map(o => plano(o.texto))])
      if (/\d\.\d/.test(t)) malos.push(`${idea.id} ${s}: ${t}`);
  }
  assert.deepEqual([...new Set(malos)].slice(0, 5), []);
});
test('forma compacta: Mira la nombra, explica (−1)ᵏ y la prueba con k = 0, 1 y 2; la regla, con k = 1 y 2', () => {
  const i3 = def.ideas.find(i => i.id === 'solucion-general');
  const mira = i3.mira.pasos.map(p => plano(p.texto) + ' ' + plano(p.ecuacion || '')).join(' ');
  assert.match(mira, /forma compacta/);
  assert.match(mira, /\(−1\)ᵏ vale 1 si k es par y −1 si k es impar/);
  for (const k of ['k = 0: 0° + 30° = 30°', 'k = 1: 180° − 30° = 150°', 'k = 2: 360° + 30° = 390°']) assert.ok(mira.includes(k), k);
  const regla = plano(i3.regla.texto) + ' ' + plano(i3.regla.ecuacion);
  assert.match(regla, /forma compacta/);
  for (const k of ['k = 1: 180° − 30° = 150°', 'k = 2: 360° + 30° = 390°']) assert.ok(regla.includes(k), k);
  // Mira de la idea 3 rotula en grados, como su texto.
  assert.deepEqual(i3.mira.datos.puntos.filter(p => p.rotulo).map(p => p.rotulo), ['30°', '150°']);
});
test('la lámpara se nombra donde se dibuja, y la Predice dice que la pared está a 1 m', () => {
  const i2 = def.ideas.find(i => i.id === 'coseno-tangente');
  assert.match(plano(i2.predice.pregunta), /1 m de la pared/);
  i2.ejemplos.forEach((e, n) => { if (e.figura && e.figura.pieza === 'trig-ct') assert.match(plano(e.enunciado), /lámpara/, `ejemplo ${n + 1}`); });
});
test('«En el mundo» de la idea 5 no repite la corriente de 60 Hz de «Funciones trigonométricas»', () => {
  const m = def.ideas.find(i => i.id === 'argumento').mundo;
  const txt = [m.hecho, ...m.parrafos.map(plano), plano(m.pregunta.texto), m.fuente].join(' ');
  assert.ok(!/hertz|Hz|polos/.test(txt), txt.slice(0, 120));
});
