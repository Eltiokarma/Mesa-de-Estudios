// Prueba propia de «Circunferencia trigonométrica» (Etapa 10, 1 dic 2026). Lo que el validador general no mira:
//   - el recálculo independiente de «Ahora tú» y «Así se resuelve» en 400 semillas por idea: el texto de la pregunta se
//     lee y el valor sale de Math.sin, Math.cos y la fórmula del cordón para las áreas; una sola alternativa calza y es
//     la marcada;
//   - cada distractor con el valor que dice su error (signo, coseno por seno, sin dividir entre 2…);
//   - los colores de la unidad (cabecera): θ y t carmín; lo vertical (sen, tan, csc) naranja; lo horizontal (cos, cot,
//     sec) turquesa; el área violeta; sin verde;
//   - las misiones: no cumplidas al abrir y cumplidas por los valores que dice la propuesta;
//   - la unidad pasa el validador con `calidad: 2` simulada y 200 semillas (no se marca: la marca la pone la sesión).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const def = require('./circunferencia-trigonometrica.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const plano = x => Teoria.plano(x);
const P = Math.PI, rad = g => g * P / 180;
const idea = id => def.ideas.find(i => i.id === id);
// Un número escrito como lo escribe la unidad: «−√3/2», «2√3/3», «−5π/4», «7,28», «1/2», «√2».
function num(t) {
  let s = String(t).trim().replace(/−/g, '-').replace(/\s*m²$|\s*m$/, '').replace(',', '.');
  const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  let v;
  let m = s.match(/^(\d*)π(?:\/(\d+))?$/);
  if (m) v = (m[1] ? +m[1] : 1) * P / (m[2] ? +m[2] : 1);
  else if ((m = s.match(/^(\d*)√(\d+)(?:\/(\d+))?$/))) v = (m[1] ? +m[1] : 1) * Math.sqrt(+m[2]) / (m[3] ? +m[3] : 1);
  else if ((m = s.match(/^(\d+)\/(\d+)$/))) v = +m[1] / +m[2];
  else v = +s;
  return neg ? -v : v;
}
const cuad = t => { const x = Math.cos(t), y = Math.sin(t); if (Math.abs(x) < 1e-9 || Math.abs(y) < 1e-9) return 0; return x > 0 ? (y > 0 ? 1 : 4) : (y > 0 ? 2 : 3); };
const ROM = ['', 'I', 'II', 'III', 'IV'];
const RZ = { sen: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x) };
const cordon = pts => Math.abs(pts.reduce((a, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return a + x1 * y2 - x2 * y1; }, 0)) / 2;
const VERT = { O: [0, 0], A: [1, 0], B: [0, 1], 'A′': [-1, 0], 'B′': [0, -1] };

// Cuánto vale (o si es correcta) una alternativa de «Ahora tú», leída del texto de la pregunta.
function calza(id, preg, op) {
  let m;
  if (id === 'arcos-reales') {
    if ((m = preg.match(/t = (−?[\d,]+) se ubica como un arco desde A\. ¿En qué cuadrante/))) return op === `Cuadrante ${ROM[cuad(num(m[1]))]}`;
    if ((m = preg.match(/mismo punto de la C\.T\. que t = (−?[\d,]+)\?/))) { const d = (num(op) - num(m[1])) / (2 * P); return Math.abs(d - Math.round(d)) < 0.002 && Math.round(d) !== 0; }
    if ((m = preg.match(/El arco α = (\S+) y un arco negativo β/))) { const a = num(m[1]), b = num(op), d = (a - b) / (2 * P); return b < 0 && b > -2 * P && Math.abs(d - Math.round(d)) < 1e-9; }
  }
  if (id === 'lineas-seno-coseno') {
    if ((m = preg.match(/arco θ = (\d+)° en la C\.T\. ¿Cuáles son sus coordenadas/))) { const g = rad(+m[1]), [x, y] = op.slice(1, -1).split(', ').map(num); return Math.abs(x - Math.cos(g)) < 1e-9 && Math.abs(y - Math.sin(g)) < 1e-9; }
    if ((m = preg.match(/^¿Cuál es mayor: (sen|cos) (\d+)° o \1 (\d+)°\?$/))) {
      const f = RZ[m[1]], va = f(rad(+m[2])), vb = f(rad(+m[3]));
      if (op === 'Son iguales') return Math.abs(va - vb) < 1e-9;
      if (op.startsWith('No se sabe')) return false;
      const g = +op.match(/(\d+)°/)[1]; return Math.abs(va - vb) > 1e-9 && f(rad(g)) === Math.max(va, vb);
    }
    if ((m = preg.match(/¿Cuál es mayor: (sen|cos) (\d) o \1 (\d)\?$/))) {
      const f = RZ[m[1]], va = f(+m[2]), vb = f(+m[3]);
      if (!/^(sen|cos) \d$/.test(op)) return false;
      return f(+op.slice(-1)) === Math.max(va, vb);
    }
  }
  if (id === 'lineas-tangente-cotangente') {
    if ((m = preg.match(/^Para θ = (\d+)°, ¿en qué punto corta la recta OP a la recta (x|y) = 1\?$/))) {
      const g = rad(+m[1]); if (op === 'No la corta') return false;
      const [a, b] = op.slice(1, -1).split(', ').map(num);
      return m[2] === 'x' ? a === 1 && Math.abs(b - Math.tan(g)) < 1e-9 : b === 1 && Math.abs(a - 1 / Math.tan(g)) < 1e-9;
    }
    if ((m = preg.match(/arco θ del cuadrante (IV|III|II|I)\. ¿Dónde corta la recta OP a la recta (x|y) = 1\?/))) {
      const q = ROM.indexOf(m[1]), g = rad(90 * q - 45), v = m[2] === 'x' ? Math.tan(g) : 1 / Math.tan(g);
      const ok = m[2] === 'x' ? (v > 0 ? 'Arriba de A' : 'Debajo de A') : (v > 0 ? 'A la derecha de B' : 'A la izquierda de B');
      return op === ok;
    }
    if ((m = preg.match(/cuadrante (IV|III|II|I) y tan θ = (\S+)\. ¿En qué punto corta la recta OP a la recta y = 1/))) {
      const q = ROM.indexOf(m[1]), tn = num(m[2]); let th = Math.atan(tn); while (cuad(th) !== q) th += P;
      const [a, b] = op.slice(1, -1).split(', ').map(num); return b === 1 && Math.abs(a - 1 / Math.tan(th)) < 1e-9;
    }
  }
  if (id === 'lineas-secante-cosecante') {
    if ((m = preg.match(/^¿Cuánto vale (sec|csc) (\d+)°\?$/))) return Math.abs(num(op) - RZ[m[1]](rad(+m[2]))) < 1e-9;
    if ((m = preg.match(/^¿Cuál de estos valores puede tomar (sec|csc|sen|cos) θ\?$/))) { const v = num(op); return /sec|csc/.test(m[1]) ? Math.abs(v) >= 1 : Math.abs(v) <= 1; }
    if ((m = preg.match(/^Si (sec|csc) θ = \((\d*)k ([−+]) (\d+)\)\/(\d+), ¿para qué valores de k existe θ\?$/))) {
      const a = m[2] ? +m[2] : 1, b = (m[3] === '−' ? -1 : 1) * +m[4], c = +m[5];
      const prueba = k => { const v = (a * k + b) / c; return Math.abs(v) >= 1 - 1e-12; };
      let mm;
      const dice = (mm = op.match(/^k ≤ (−?\d+) o k ≥ (−?\d+)$/)) ? (k => k <= num(mm[1]) || k >= num(mm[2])) : (mm = op.match(/^k < (−?\d+) o k > (−?\d+)$/)) ? (k => k < num(mm[1]) || k > num(mm[2]))
        : (mm = op.match(/^(−?\d+) ≤ k ≤ (−?\d+)$/)) ? (k => k >= num(mm[1]) && k <= num(mm[2])) : (mm = op.match(/^k ≥ (−?\d+)$/)) ? (k => k >= num(mm[1])) : null;
      if (!dice) return false;
      for (let k = -20; k <= 20; k += 0.25) if (dice(k) !== prueba(k)) return false;
      return true;
    }
  }
  if (id === 'variacion-cuadrantes') {
    if ((m = preg.match(/^En el cuadrante (IV|III|II|I), ¿cómo varía (sen|cos|tan|cot) θ\?$/))) {
      const q = ROM.indexOf(m[1]), f = RZ[m[2]], a = f(rad(90 * (q - 1) + 1)), b = f(rad(90 * q - 1)), mm = op.match(/^(Crece|Decrece), de (\S+) a (\S+)$/);
      if (!mm) return false;
      const ext = s => (s === '+∞' ? Infinity : s === '−∞' ? -Infinity : num(s));
      const cerca = (v, e) => (Math.abs(e) === Infinity ? Math.sign(v) === Math.sign(e) && Math.abs(v) > 20 : Math.abs(v - e) < 0.05);
      return (mm[1] === 'Crece') === (b > a) && cerca(a, ext(mm[2])) && cerca(b, ext(mm[3]));
    }
    const intervalo = (q, h) => { const vs = []; for (let i = 1; i < 900; i++) vs.push(h(rad(90 * (q - 1) + i / 10))); return [Math.min(...vs), Math.max(...vs)]; };
    const leeIv = s => { const mm = s.match(/^([⟨[])(−?\d+); (−?\d+)([⟩\]])$/); return mm && { a: num(mm[2]), b: num(mm[3]), abierto: mm[1] === '⟨' && mm[4] === '⟩' }; };
    if ((m = preg.match(/^θ está en el cuadrante (IV|III|II|I)\. ¿Entre qué valores está (sen|cos) θ\?$/))) {
      const [lo, hi] = intervalo(ROM.indexOf(m[1]), RZ[m[2]]), iv = leeIv(op);
      return !!iv && iv.abierto && Math.abs(iv.a - lo) < 0.01 && Math.abs(iv.b - hi) < 0.01;
    }
    if ((m = preg.match(/^θ está en el cuadrante (IV|III|II|I)\. ¿Entre qué valores está E = (.+)\?$/))) {
      const mm = m[2].match(/^(−?\d*) ?(sen|cos) θ(?: ([−+]) (\d+))?$/), a = mm[1] === '' ? 1 : mm[1] === '−' ? -1 : num(mm[1]), b = mm[3] ? (mm[3] === '−' ? -1 : 1) * +mm[4] : 0;
      const [lo, hi] = intervalo(ROM.indexOf(m[1]), x => a * RZ[mm[2]](x) + b), iv = leeIv(op);
      return !!iv && iv.abierto && Math.abs(iv.a - lo) < 0.01 && Math.abs(iv.b - hi) < 0.01;
    }
  }
  if (id === 'areas-ct') {
    const Pp = g => [Math.cos(g), Math.sin(g)];
    if ((m = preg.match(/^P es el extremo del arco (\d+)° en la C\.T\. ¿Cuánto mide el área del triángulo (\S+)\?$/))) {
      const g = rad(+m[1]), vs = m[2].replace('′', "'").match(/[A-Z]'?/g).map(v => (v === 'P' ? Pp(g) : VERT[v.replace("'", '′')]));
      return Math.abs(num(op) - cordon(vs)) < 1e-9;
    }
    const expr = (s, g) => { const mm = s.replace(/[()]/g, '').match(/^(1 [−+] )?(−)?(sen|cos|tan) θ(\/2)?$/); if (!mm) return NaN; const v = (mm[2] ? -1 : 1) * RZ[mm[3]](g) / (mm[4] ? 2 : 1); return mm[1] ? 1 + (mm[1].includes('−') ? -1 : 1) * v : v; };
    const exprCuad = s => { const mm = s.match(/^\((1 [−+] (?:sen|cos) θ)\)\/2$/); return mm ? g => expr(mm[1], g) / 2 : g => expr(s, g); };
    if ((m = preg.match(/^θ está en el cuadrante (IV|III|II|I)(?: y P es el extremo del arco θ)?(; T es el corte de OP con la recta x = 1)?\. ¿Cuál es el área del (triángulo|cuadrilátero) (\S+)\?$/))) {
      const q = ROM.indexOf(m[1]), fig = m[4], ev = exprCuad(op);
      for (let i = 5; i < 90; i += 7) {
        const g = rad(90 * (q - 1) + i);
        const vs = fig === 'OAT' ? [[0, 0], [1, 0], [1, Math.tan(g)]] : fig.replace('′', "'").replace('′', "'").match(/[A-Z]'?/g).map(v => (v === 'P' ? Pp(g) : VERT[v.replace("'", '′')]));
        if (!(Math.abs(ev(g) - cordon(vs)) < 1e-9)) return false;
      }
      return true;
    }
  }
  throw new Error(`${id}: pregunta que la prueba no sabe leer: «${preg}»`);
}

test('«Ahora tú», 400 semillas por idea: una sola alternativa calza con la cuenta independiente y es la marcada', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), preg = plano(c.pregunta);
    const buenas = c.opciones.filter(o => calza(i.id, preg, o.texto));
    assert.equal(buenas.length, 1, `${i.id} semilla ${s}: «${preg}» → ${c.opciones.map(o => o.texto).join(' | ')}`);
    assert.ok(buenas[0].correcta, `${i.id} semilla ${s}: la que calza no es la marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} semilla ${s}: distractor sin error o sin siFuera`);
  }
});

test('«Así se resuelve»: la respuesta calza con la cuenta independiente y no repite «Ahora tú»', () => {
  const lee = { 'arcos-reales': p => p.replace(/^¿En qué cuadrante termina el arco t = (\S+), que sale de A\?$/, 'El número real t = $1 se ubica como un arco desde A. ¿En qué cuadrante termina?') };
  for (const i of def.ideas) {
    const ahora = new Set(); for (let s = 0; s < 400; s++) ahora.add(plano(i.ahoraTu.generar(s).pregunta));
    for (let s = 0; s < 12; s++) {
      const r = i.resuelve.generar(s), e = plano(r.enunciado), resp = plano(r.respuesta);
      assert.ok(!ahora.has(e), `${i.id}: «${e}» también sale en «Ahora tú»`);
      if (i.id === 'arcos-reales') assert.ok(calza(i.id, lee[i.id](e), resp.replace(/^Cuadrante /, 'Cuadrante ')), `${i.id}: ${e} → ${resp}`);
      if (i.id === 'lineas-seno-coseno') { const m = e.match(/(sen|cos) (\d+)° o \1 (\d+)°/), M = resp.match(/(\d+)°/)[1]; assert.equal(+M, RZ[m[1]](rad(+m[2])) > RZ[m[1]](rad(+m[3])) ? +m[2] : +m[3], e); }
      if (i.id === 'lineas-tangente-cotangente') { const m = e.match(/θ = (\d+)°.*recta (x|y) = 1/), op = resp.replace(/^[TQ] = /, ''); assert.ok(calza(i.id, `Para θ = ${m[1]}°, ¿en qué punto corta la recta OP a la recta ${m[2]} = 1?`, op), `${e} → ${resp}`); }
      if (i.id === 'lineas-secante-cosecante') { const m = e.match(/(sec|csc) (\d+)°/); assert.ok(Math.abs(num(resp.split(' = ')[1]) - RZ[m[1]](rad(+m[2]))) < 1e-9, `${e} → ${resp}`); }
      if (i.id === 'variacion-cuadrantes') assert.ok(calza(i.id, e, resp.replace('E ∈ ', '')), `${e} → ${resp}`);
      if (i.id === 'areas-ct') { const m = e.match(/cuadrante (IV|III|II|I)\. Expresa el área del triángulo (\S+) en función de θ/); assert.ok(calza(i.id, `θ está en el cuadrante ${m[1]}${m[2] === 'OAT' ? '; T es el corte de OP con la recta x = 1' : ''}. ¿Cuál es el área del triángulo ${m[2]}?`, resp.replace('Área = ', '')), `${e} → ${resp}`); }
    }
  }
});

test('distractores: cada uno da el valor que dice su error', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const c = i.ahoraTu.generar(s), ok = c.opciones.find(o => o.correcta).texto;
    for (const o of c.opciones.filter(x => !x.correcta)) {
      // El signo cambiado (TR12) en un valor o un área: el opuesto de la correcta, salvo en las variaciones e intervalos.
      if (o.error === 'TR12' && /^[−\d√]/.test(ok) && !/[⟨[]/.test(ok) && o.id === 'signo' && i.id !== 'areas-ct') assert.equal(num(o.texto), -num(ok), `${i.id} ${s}: ${o.texto} contra ${ok}`);
      if (o.error === 'TRCT-AREA-MITAD' && i.id === 'areas-ct' && o.id === 'mitad' && !/θ/.test(ok)) assert.ok(Math.abs(num(o.texto) - 2 * num(ok)) < 1e-9, `${s}: ${o.texto} es el doble de ${ok}`);
      if (o.id === 'signo' && i.id === 'areas-ct' && !/θ/.test(ok)) assert.equal(num(o.texto), -num(ok), `${s}: área con signo`);
    }
  }
});

test('colores de la unidad: θ y t carmín; sen, tan y csc naranja; cos, cot y sec turquesa; el área violeta; sin verde', () => {
  const malos = [];
  const COL = { θ: 'c-h', t: 'c-h', 'θ₁': 'c-h', 'θ₂': 'c-h', sen: 'c-o', tan: 'c-o', csc: 'c-o', altura: 'c-o', cos: 'c-i', cot: 'c-i', sec: 'c-i' };
  const ver = (x, donde) => {
    if (Array.isArray(x)) return x.forEach(y => ver(y, donde));
    if (!x || typeof x !== 'object') return;
    if (x.v) {
      if (x.v === 'c-d') malos.push(`${donde}: verde en «${x.t}»`);
      // En violeta va el área, también cuando se escribe con θ («−sen θ/2»): es el resultado, no la línea.
      const clave = String(x.t).replace(/^−/, '').split(' ')[0];
      if (x.v !== 'c-f' && COL[clave] && COL[clave] !== x.v) malos.push(`${donde}: «${x.t}» en ${x.v}`);
    }
    for (const k of Object.keys(x)) if (k !== 'v' && k !== 't') ver(x[k], donde);
  };
  for (const i of def.ideas) {
    ver([i.lee, i.juega.consigna, i.juega.leyenda, i.mira.pasos, i.regla, i.mundo, i.ejemplos], i.id);
    for (let s = 0; s < 60; s++) { ver(i.ahoraTu.generar(s), `${i.id} ahora ${s}`); ver(i.resuelve.generar(s), `${i.id} resuelve ${s}`); }
    for (const v of Teoria.grilla(i.juega.controles)) ver(i.juega.lectura(v), `${i.id} lectura`);
    for (const c of i.juega.controles.filter(c => c.color)) assert.equal(c.color, 'c-h', `${i.id}: el control ${c.id} es un ángulo o un arco`);
  }
  // En las figuras: ninguna marca en verde.
  const P2 = Kit.piezas['trig-ct'];
  for (const i of def.ideas) for (const v of Teoria.grilla(i.juega.controles)) { const svg = P2.dibujar(i.juega.dibujo(v).datos, {}); if (/var\(--c-d\)/.test(svg)) malos.push(`${i.id} juego: verde en la figura`); }
  assert.deepEqual(malos.slice(0, 20), [], `${malos.length} faltas: ${malos.slice(0, 20).join(' / ')}`);
});

test('misiones: no cumplidas al abrir; las cumplen los valores de la propuesta (§3)', () => {
  const esperado = { 'arcos-reales': [{ t: 1.5 }], 'lineas-seno-coseno': [{ g: 270 }], 'lineas-tangente-cotangente': [{ g: 135 }, { g: 315 }],
    'lineas-secante-cosecante': [{ g: 120 }, { g: 240 }], 'variacion-cuadrantes': [{ q: 4, fn: 'sen' }, { q: 4, fn: 'cos' }], 'areas-ct': [{ g: 30 }, { g: 150 }] };
  for (const i of def.ideas) {
    const inicio = Teoria.inicio(i.juega);
    assert.ok(!i.juega.mision.logrado(inicio), `${i.id}: cumplida al abrir`);
    const cumplen = Teoria.grilla(i.juega.controles).filter(v => i.juega.mision.logrado(v));
    assert.deepEqual(cumplen.map(v => JSON.stringify(v)).sort(), esperado[i.id].map(v => JSON.stringify(v)).sort(), i.id);
  }
});

test('la predicción de la idea 1 no se ve en el juego ni en su figura: las marcas del borde llegan solo hasta 3', () => {
  const i = idea('arcos-reales'), P2 = Kit.piezas['trig-ct'];
  const txt = Teoria.textoSVG(P2.dibujar(i.predice.dibujo.datos, {}));
  assert.ok(!/\b4\b/.test(txt), 'la figura de Predice escribe un 4');
  for (const v of Teoria.grilla(i.juega.controles)) assert.ok(!/\b4\b/.test(Teoria.textoSVG(P2.dibujar(i.juega.dibujo(v).datos, {}))), `juego ${v.t}`);
});

test('ejemplos de nivel 3: la letra correcta repartida en la unidad, ninguna sobre el 40 %', () => {
  const cuenta = {};
  for (const i of def.ideas) for (const e of i.ejemplos.filter(x => x.nivel === 3 && x.alternativas)) {
    const r = plano(e.respuesta).replace(/^.*= /, '').replace(/, en θ.*$/, '').replace(/ ≈.*$/, '').trim();
    const k = e.alternativas.findIndex(a => a === r || plano(e.respuesta).includes(a) && !e.alternativas.some(b => b !== a && b.includes(a) && plano(e.respuesta).includes(b)));
    assert.ok(k >= 0, `${i.id} «${e.titulo}»: la respuesta no está entre las alternativas`);
    cuenta['ABCDE'[k]] = (cuenta['ABCDE'[k]] || 0) + 1;
  }
  const total = Object.values(cuenta).reduce((a, b) => a + b, 0);
  assert.equal(total, 30);
  for (const L of 'ABCDE') assert.ok((cuenta[L] || 0) > 0 && cuenta[L] / total <= 0.4, JSON.stringify(cuenta));
});

test('con calidad 2 simulada y 200 semillas, el validador no da faltas', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200,
    temas: ['Elementos y arcos dirigidos', 'Ubicación de números reales', 'Líneas seno y coseno', 'Líneas tangente y cotangente', 'Líneas secante y cosecante', 'Variación de las líneas por cuadrante', 'Áreas en la circunferencia trigonométrica'] });
  assert.deepEqual(p, [], p.join('\n'));
});

test('la pieza trig-ct: cada figura de la unidad sin NaN, con su objeto marcado como dibujo de prueba en la primera pantalla', () => {
  const P2 = Kit.piezas['trig-ct'];
  for (const i of def.ideas) {
    const d = i.juega.dibujo(Teoria.inicio(i.juega)).datos;
    assert.ok(d.objeto && P2.OBJETOS.includes(d.objeto.tipo), `${i.id}: sin objeto en la primera pantalla`);
    const svg = P2.dibujar(d, {});
    assert.match(svg, /data-prueba="si"/);
    assert.ok(!/NaN|undefined|Infinity/.test(svg), i.id);
  }
});

// Correcciones de la auditoría (1 dic 2026, rutinas/auditoria/trigonometria.circunferencia-trigonometrica.md).
test('M1: el juego de la idea 4 no abre en la figura que revela la predicción ni pregunta lo mismo que ella', () => {
  const i = idea('lineas-secante-cosecante');
  const inicio = Teoria.inicio(i.juega);
  assert.notEqual(inicio.g, 60, 'el juego abre en 60°, donde Predice revela M = 2');
  const pistas = [plano(i.juega.voz), ...i.lee.tarjetas.map(t => plano(t.texto || ''))].join(' ');
  assert.ok(!/dentro de la pileta/.test(pistas), 'Lee o la voz del juego preguntan si un cruce cae dentro de la pileta');
});

test('M2: en el ejemplo «El triángulo OAT en 120°», cada alternativa equivocada sale del error que dice el resuelto', () => {
  const e = idea('areas-ct').ejemplos.find(x => x.titulo === 'El triángulo OAT en 120°');
  const t = rad(120), AT = Math.abs(Math.tan(t)), OT = Math.abs(1 / Math.cos(t)), hP = Math.abs(Math.sin(t));
  const esperado = { '√3/2': AT / 2, '−√3/2': -AT / 2, '√3': AT, '1': OT / 2, '√3/4': hP / 2 };
  assert.deepEqual([...e.alternativas].sort(), Object.keys(esperado).sort());
  for (const [a, v] of Object.entries(esperado)) assert.ok(Math.abs(num(a) - v) < 1e-9, a);
  const expl = plano(e.solucion[e.solucion.length - 1].texto);
  assert.match(expl, /1 toma como altura el largo de OT/);
  assert.match(expl, /√3\/4 usa la altura de P/);
});

test('M3: ningún párrafo trae una cuenta: las ecuaciones van en su línea (resueltos, siFuera, porqué, misiones, aprendizaje)', () => {
  // Una cuenta: dentro de una misma frase (entre . ; : , o « y »), dos signos «=» seguidos o una operación con su «=»;
  // o un punto con sus coordenadas al empezar. Leer valores («sen 90° = 1 en B, cos 180° = −1») no es una cuenta.
  const esCuenta = f => (f.match(/=/g) || []).length >= 2 || (/[÷·×]/.test(f) && /=/.test(f));
  const malos = [];
  const mirar = (s, d) => { const p = plano(s || ''); if (/^[A-Z] = \(/.test(p) || p.split(/[.;:,]| y /).some(esCuenta)) malos.push(`${d}: ${p}`); };
  for (const i of def.ideas) {
    mirar(i.aprendizaje, `${i.id} aprendizaje`);
    mirar(i.juega.mision.bien, `${i.id} misión`);
    for (const o of i.predice.opciones) mirar(o.siFuera, `${i.id} predice ${o.id}`);
    if (i.mundo) { mirar(i.mundo.pregunta.porque, `${i.id} mundo`); for (const o of i.mundo.pregunta.opciones) mirar(o.siFuera, `${i.id} mundo ${o.id}`); }
    for (const e of i.ejemplos) for (const s of e.solucion) mirar(s.texto, `${i.id} «${e.titulo}»`);
  }
  assert.deepEqual(malos, [], malos.join('\n'));
});

test('M3: en «Así se resuelve» de la idea 5, las dos cuentas de los extremos van en líneas separadas', () => {
  const i = idea('variacion-cuadrantes');
  for (let s = 0; s < 8; s++) {
    const paso = i.resuelve.generar(s).pasos.find(p => p.tipo === 'cuentas');
    assert.ok(paso.ecuacion.includes('   ·   '), `semilla ${s}: las dos cuentas en una sola línea`);
    assert.ok(!/ y /.test(paso.ecuacion.filter(x => typeof x === 'string').join('')), `semilla ${s}`);
  }
});

test('M4: los hechos de «En el mundo» corregidos con su fuente (x87 de Intel, satélite sobre el meridiano de Lima, mareas)', () => {
  const m1 = idea('arcos-reales').mundo, m4 = idea('lineas-secante-cosecante').mundo, m5 = idea('variacion-cuadrantes').mundo;
  const txt = m => m.parrafos.map(p => plano(p)).join(' ');
  assert.ok(!/corrigió su manual/.test(txt(m1)), 'Intel no corrigió la instrucción: aclaró su documentación');
  // Lector en frío, ronda 1: sin jerga que un alumno de 5.º no conoce.
  assert.ok(!/x87|manual|mil radios/.test(txt(m1)), 'jerga en el mundo de la idea 1');
  assert.ok(!/OpenGL|tarjeta de video/.test(txt(idea('areas-ct').mundo)), 'jerga en el mundo de la idea 6');
  assert.match(m1.fuente, /The Register/);
  assert.match(txt(m4), /75,2°/);
  assert.match(m4.fuente, /NOAA/);
  const lim = Math.acos(6378 / 42164) * 180 / P;
  assert.ok(Math.abs(lim - 81.3) < 0.05 && /81°/.test(txt(m4)));
  assert.match(m5.fuente, /semidiurna/);
});

// Correcciones de la ronda 1 del lector en frío (1 dic 2026, rutinas/frio/trigonometria.circunferencia-trigonometrica.md).
test('lector R1: los rótulos de los puntos no pisan trazos donde el lector los vio encimados (B, P, T, N, A′, O)', () => {
  const P2 = Kit.piezas['trig-ct'], T = require('../../../nucleo/kit/trazo.js');
  const figuras = {
    'secante, juego en 60°': idea('lineas-secante-cosecante').juega.dibujo({ g: 60 }).datos,
    'secante, regla': idea('lineas-secante-cosecante').regla.dibujo.datos,
    'tangente, regla': idea('lineas-tangente-cotangente').regla.dibujo.datos,
    'variación, predice': idea('variacion-cuadrantes').predice.dibujo.datos,
    'áreas, predice': idea('areas-ct').predice.dibujo.datos,
  };
  for (const [nombre, d] of Object.entries(figuras)) {
    const svg = P2.dibujar(d, {});
    const sinObjeto = svg.replace(/<g class="kit-objeto"[\s\S]*?<\/g>/, '');
    const trazos = [];
    const tramo = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), m = Math.max(1, Math.ceil(L / 3)); for (let i = 0; i <= m; i++) trazos.push([x1 + (x2 - x1) * i / m, y1 + (y2 - y1) * i / m]); };
    for (const m of sinObjeto.matchAll(/<line\b[^>]*?x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g)) tramo(+m[1], +m[2], +m[3], +m[4]);
    for (const m of sinObjeto.matchAll(/<path\b[^>]*?\bd="([MLZ\d.\s-]+)"/g)) {
      const pts = [...m[1].matchAll(/([ML])\s*([-\d.]+)[ ,]([-\d.]+)/g)].map(x => [+x[2], +x[3]]);
      for (let i = 1; i < pts.length; i++) tramo(...pts[i - 1], ...pts[i]);
    }
    const etiquetas = new Set(['A', 'B', 'A′', 'B′', 'O', 'P', 'T', 'Q', 'M', 'N']);
    for (const m of svg.matchAll(/<text[^>]*?x="([-\d.]+)" y="([-\d.]+)"[^>]*?font-size="([\d.]+)"([^>]*)>([^<]*)<\/text>/g)) {
      if (!etiquetas.has(m[5])) continue;
      const tam = +m[3], w = T.ancho(m[5], tam, 700), ancla = (m[4].match(/text-anchor="(\w+)"/) || [])[1] || 'start';
      const x0 = ancla === 'middle' ? +m[1] - w / 2 : ancla === 'end' ? +m[1] - w : +m[1], y0 = +m[2] - 0.72 * tam, y1 = +m[2] + 0.18 * tam;
      const pisa = trazos.some(([x, y]) => x > x0 + 0.5 && x < x0 + w - 0.5 && y > y0 + 0.5 && y < y1 - 0.5);
      assert.ok(!pisa, `${nombre}: el rótulo «${m[5]}» pisa un trazo`);
    }
  }
});

test('lector R2: Datos que no regalan la respuesta, dibujos que no la muestran y niveles que suben', () => {
  const ej = (id, t) => idea(id).ejemplos.find(e => e.titulo === t);
  assert.ok(!/más bajo/.test(plano(ej('lineas-seno-coseno', 'El seno de 270°').datos)), 'tarjeta 04: el dato regala la respuesta');
  assert.ok(!/cos 90° = 0/.test(plano(ej('lineas-secante-cosecante', '¿Existe sec 90°?').datos)), 'tarjeta 10: el dato regala la respuesta');
  assert.deepEqual(ej('lineas-tangente-cotangente', 'El signo de tan 135°').figura.datos.segmentos, [], 'tarjeta 07: la recta OP prolongada muestra el corte');
  const t09 = ej('lineas-tangente-cotangente', 'Tres tangentes en orden');
  assert.ok(t09.figura, 'tarjeta 09: sin dibujo');
  assert.ok(!(t09.figura.datos.segmentos || []).length, 'tarjeta 09: el dibujo no prolonga OP hasta la pared');
  assert.ok(!/del mismo lado de A/.test(plano(t09.solucion)), 'tarjeta 09: frase que no se entiende');
  // Tarjeta 15: el nivel 3 de la idea 5 no repite el molde de nivel 2 ni la respuesta de «Así se resuelve».
  const i5 = idea('variacion-cuadrantes'), e14 = i5.ejemplos[13];
  const deRes = new Set(Array.from({ length: 8 }, (_, s) => plano(i5.resuelve.generar(s).respuesta).replace(/^E ∈ /, '')));
  assert.ok(!deRes.has(plano(e14.respuesta).replace(/^E ∈ /, '')), 'tarjeta 15: la misma respuesta que «Así se resuelve»');
  assert.ok(!/cuadrante (I|II|III|IV)\./.test(e14.enunciado), 'tarjeta 15: otra vez θ en un solo cuadrante');
  // [1; 3⟩ rehecho aparte: barrido de θ en ⟨90°; 270°⟩.
  const vs = []; for (let g = 90.01; g < 270; g += 0.01) vs.push(2 * Math.cos(rad(g)) + 3);
  assert.ok(Math.abs(Math.min(...vs) - 1) < 1e-6 && Math.max(...vs) < 3 && 3 - Math.max(...vs) < 1e-3);
  assert.equal(plano(e14.respuesta), 'E ∈ [1; 3⟩');
});

test('lector R3: Ahora tú y Así se resuelve dicen lo que hace falta (áreas: base y altura; seno y coseno: rótulos y voz)', () => {
  const i6 = idea('areas-ct');
  for (let s = 0; s < 60; s++) {
    const g = i6.ahoraTu.generar(s), q = plano(g.pregunta);
    const m = q.match(/triángulo (OAP|OBP|AA′P|BB′P|OAT)\?/);
    if (m) assert.ok(g.datos.some(d => plano(d).includes(`la base ${m[1].slice(0, m[1].length === 4 ? 3 : 2)} mide`)), `semilla ${s}: los Datos no dicen la base de ${m[1]}`);
  }
  const i2 = idea('lineas-seno-coseno');
  assert.ok(!/compara/i.test(i2.ahoraTu.voz), 'la voz de Ahora tú pide comparar y no todas las preguntas comparan');
  for (let s = 0; s < 8; s++) {
    const r = i2.resuelve.generar(s);
    assert.equal(r.dibujo.datos.puntos.filter(p => /^\d+°$/.test(p.rotulo || '')).length, 2, `semilla ${s}: radios sin rótulo`);
  }
  assert.ok(!/a · sen θ|sec y csc/.test(idea('variacion-cuadrantes').regla.condicion), 'el «Vale si» de la variación trae cosas que no son condiciones');
  assert.ok(!/tan θ/.test(i6.regla.condicion), 'el «Vale si» de las áreas mezcla la tangente');
});

test('lector R4: En el mundo de la idea 2 marca desde dónde se mide θ, con letreros legibles', () => {
  const svg = JSON.stringify(idea('lineas-seno-coseno').mundo.figura);
  assert.match(svg, /θ = 0°/);
  const tams = [...svg.matchAll(/font-size=\\?"(\d+)\\?"/g)].map(m => +m[1]);
  assert.ok(tams.length && Math.min(...tams) >= 20, `letreros chicos: ${tams}`);
});
