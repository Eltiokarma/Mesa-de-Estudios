// Prueba propia de «Electrostática» (fisica.electrostatica): las cuentas de los 90 ejemplos rehechas con fórmulas escritas
// aquí, en SI (no las del archivo); en nivel 3, la letra de la respuesta es la de su valor, las letras se reparten y la
// correcta no se adivina por su largo; «Ahora tú» en 400 semillas (cuatro opciones distintas, una correcta, cada siFuera
// con el valor de su opción cuando lo cuenta); todas las figuras de fis-electro dentro de la tarjeta y sin rótulos
// encimados (juegos en toda su grilla, Mira, ejemplos, generados y laboratorio); cada misión con un solo caso y no al
// abrir; un color por magnitud; nada crudo; y el validador con la marca de calidad 2 simulada sobre una copia.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../../nucleo/kit/piezas/fis-electro.js');
require('../../../nucleo/kit/piezas/fis-circuito.js');
require('../../../nucleo/kit/piezas/fis-cargas-3d.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./electrostatica.js');

const plano = x => (typeof x === 'string' ? x : typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(plano).join('') : !x ? ''
  : x.t !== undefined ? String(x.t) : x.negrita ? plano(x.negrita) : x.sub ? plano(x.sub[0]) + plano(x.sub[1]) : x.sup ? plano(x.sup[0]) + plano(x.sup[1])
  : x.frac ? `${plano(x.frac[0])}/${plano(x.frac[1])}` : x.raiz ? `√(${plano(x.raiz)})` : x.linea ? plano(x.linea) : '');
const SUP = { '⁻': '-', '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
const expo = s => +[...s].map(ch => SUP[ch]).join('');
// El primer número de un texto, con notación científica si la trae («2,5 × 10¹⁰», «10⁻¹¹», «−0,16»).
function primerNumero(t) {
  const s = t.replace(/(\d)[   ](?=\d{3}\b)/g, '$1');
  const m = s.match(/([−+-]?\d+(?:,\d+)?)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/), solo = s.match(/(?:^|[^\d×\s]\s*|^\s*)10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/);
  if (solo && (!m || solo.index <= m.index)) return 10 ** expo(solo[1]);
  if (!m) return NaN;
  return +m[1].replace('−', '-').replace(',', '.') * (m[2] ? 10 ** expo(m[2]) : 1);
}
const cerca = (a, b, tol = 0.006) => Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-300) || (b === 0 && a === 0);
const idea = id => def.ideas.find(i => i.id === id);
const IDS = ['electrizacion', 'coulomb', 'campo', 'campo-potencial', 'serie-paralelo', 'energia-condensador'];

test('las seis ideas en el orden de la propuesta, con 15 ejemplos cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) assert.deepEqual(i.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
});

// Respuestas rehechas aparte, en SI: k = 9e9, e = 1,6e-19, ε₀ = 8,85e-12, g = 10. Cada una en la unidad que muestra su
// respuesta (nC, μN, kN/C, μC, μF, μJ…). Una expresión regular: la respuesta es una frase.
const K = 9e9, E = 1.6e-19, EPS = 8.85e-12, n9 = 1e-9;
const serie = (...cs) => 1 / cs.reduce((s, c) => s + 1 / c, 0);
const RESPUESTAS = {
  electrizacion: [3.2 * n9 / E, 0 - (-12), (10 + 0) / 2, 5e10 * E / n9, /repelen/, (9 - 3) / 2, 4 * n9 / E, ((16 + 0) / 2 + 0) / 2, -1e9 * E / n9, -(2e10 + 3e10) * E / n9,
    ((20 - 4) / 2 + 0) / 2, (6.4 / 2) * n9 / E, 2.4e-19, 3 * 6 - 14 + 2, (4.8 - (4.8 - 1.6) / 2) * n9 / E],
  coulomb: [K * 3 * n9 * 4 * n9 / 0.03 ** 2, /hacia la otra/, 80 / 2 ** 2, 60, K * 1e-6 * 1e-6 / 1, 12 * 3 * 2 ** 2, Math.sqrt(K * 2 * n9 * 5 * n9 / 1e-4), Math.sqrt(9e-5 * 0.06 ** 2 / K) / n9, K * 2e-6 * 3e-6 / 0.3 ** 2,
    2 * K * 2 * n9 * 2 * n9 / 0.03 ** 2,
    (K * 8 * n9 * 4 * n9 / 0.03 ** 2 - K * 2 * n9 * 4 * n9 / 0.03 ** 2) * 1e6, 10 * 3 / (3 + 2), 160 * (5 * 5) / (8 * 2), Math.sqrt(9e-6 * 10 * 0.03 ** 2 / K) / n9, 36 / 2 / 3 ** 2],
  campo: [K * 2 * n9 / 0.03 ** 2, 4 * n9 * 5000, 3e-5 / (2 * n9), /izquierda/, 90 * (2 / 6) ** 2, 3 * n9 * 8000 * 1e6, 2 * K * 6 * n9 / 0.03 ** 2, 4.5e4 * 0.02 ** 2 / K / n9,
    (K * 8 * n9 / 0.04 ** 2 - K * 8 * n9 / 0.08 ** 2) / 1000, 3.2e-13 / 2e5,
    9 * 4 / (4 + 2), 4e-12 * 5000 / 2e-10, Math.hypot(K * 3 * n9 / 0.03 ** 2, K * 4 * n9 / 0.03 ** 2) / 1000, 5 * n9 * (K * 2 * n9 / 0.03 ** 2 + K * 8 * n9 / 0.06 ** 2) * 1e6, 6 * n9 * (60e-6 / (2 * n9)) * 1e6],
  'campo-potencial': [K * 4 * n9 / 0.09, K * -5 * n9 / 0.15, 200 - 80, 3 * n9 * 500, 120 / 0.04, K * 2 * n9 / 0.03 + K * -3 * n9 / 0.09, 2 * n9 * (500 - 200), -4 * n9 * (100 - 400), 0, 150 / 5000 * 100,
    K * 16 * n9 / 0.06 + K * 4 * n9 / 0.03, Math.sqrt(2 * 4 * n9 * 2000 / 1e-6), 40 * 2 / (6 + 2), 2 * n9 * (0 - K * 5 * n9 / 0.03) * 1e6, E * 300],
  'serie-paralelo': [5 * 12, 90 / 9, 4 + 6, serie(3, 6), 40 / 8, 2 * 10 + 3 * 10, serie(4, 12) * 24, 36 / 3, serie(9, 9, 9), 120 / 12 / 2,
    serie(2 + 4, 3), 3 * (serie(3 + 6, 18) * 30 / (3 + 6)), 80 / 4, 1 / (1 / 2 - 1 / 6), serie(2, 3, 6) * 36 / 2],
  'energia-condensador': [0.5 * 4 * 10 ** 2, 0.5 * 60 * 12, EPS * 0.02 / 0.001, 50 * 2 ** 2, 60 * 3, 30 ** 2 / (2 * 5), 2 * 0.9 / 300 ** 2 * 1e6, Math.sqrt(2 * 0.5 / 100e-6), 8.85e-12 * 0.002 / EPS, 0.5 * (2 + 3) * 20 ** 2,
    30 * 3, 0.5 * (6 * 2) * 20 ** 2, 80 / 2, Math.sqrt(2 * (0.5 * 2 * 60 ** 2) / 8), 0.5 * (EPS * 0.01 / 0.885e-3) * 50 ** 2 * 1e9],
};

test('las cuentas de los 90 ejemplos, rehechas con sus fórmulas', () => {
  for (const id of IDS) {
    assert.equal(RESPUESTAS[id].length, 15);
    idea(id).ejemplos.forEach((ej, k) => {
      const esp = RESPUESTAS[id][k], t = plano(ej.respuesta).replace(/^[A-E], /, '');
      if (esp instanceof RegExp) return assert.match(t, esp, `${id} ejemplo ${k + 1}`);
      assert.ok(cerca(primerNumero(t), esp), `${id} ejemplo ${k + 1}: se lee ${primerNumero(t)} en «${t}» y la cuenta da ${esp}`);
    });
  }
});

test('nivel 3: cinco alternativas distintas; la letra de la respuesta es la de su valor; el resuelto nombra las demás', () => {
  const letras = {};
  for (const id of IDS) idea(id).ejemplos.filter(e => e.nivel === 3).forEach((ej, k) => {
    const donde = `${id} ejemplo ${k + 11}`, r = plano(ej.respuesta), L = r[0], i = 'ABCDE'.indexOf(L);
    assert.equal(ej.alternativas.length, 5, donde);
    assert.equal(new Set(ej.alternativas).size, 5, donde);
    assert.ok(i >= 0 && /^[A-E], /.test(r), donde);
    letras[L] = (letras[L] || 0) + 1;
    const esp = RESPUESTAS[id][k + 10];
    assert.ok(cerca(primerNumero(ej.alternativas[i]), esp), `${donde}: la alternativa ${L} dice «${ej.alternativas[i]}» y la cuenta da ${esp}`);
    ej.alternativas.forEach((a, j) => { if (j !== i) assert.ok(!cerca(primerNumero(a), esp, 0.02) || /hacia|norte|sur/.test(a), `${donde}: «${a}» está a menos del 2 % de la correcta`); });
    const resuelto = ej.solucion.map(s => plano(s.texto)).join(' ');
    ej.alternativas.forEach((a, j) => {
      if (j === i) return;
      const corto = a.replace(/^unos /, '').replace(/,? hacia.*$/, '');
      assert.ok(resuelto.includes(corto) || resuelto.includes(corto.replace(/ [^\d ]+$/, '')), `${donde}: el resuelto no nombra «${a}»`);
    });
  });
  assert.deepEqual(letras, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('ninguna correcta se adivina por su largo: la más larga o la más corta, a lo más en 11 de 30 ejemplos de nivel 3', () => {
  let larga = 0, corta = 0;
  for (const id of IDS) for (const ej of idea(id).ejemplos.filter(e => e.nivel === 3)) {
    const i = 'ABCDE'.indexOf(plano(ej.respuesta)[0]), ls = ej.alternativas.map(a => a.length);
    if (ls[i] === Math.max(...ls) && ls.filter(l => l === ls[i]).length === 1) larga++;
    if (ls[i] === Math.min(...ls) && ls.filter(l => l === ls[i]).length === 1) corta++;
  }
  assert.ok(larga <= 11 && corta <= 11, `única más larga: ${larga}; única más corta: ${corta}`);
});

test('«Ahora tú» en 400 semillas por idea: cuatro opciones distintas, una correcta, cada error con su explicación y su valor', () => {
  for (const i of def.ideas) {
    const enunciados = new Set();
    for (let s = 0; s < 400; s++) {
      const q = i.ahoraTu.generar(s), ok = q.opciones.filter(o => o.correcta);
      enunciados.add(plano(q.pregunta));
      assert.equal(q.opciones.length, 4, `${i.id} semilla ${s}: ${q.opciones.map(o => o.texto).join(' | ')}`);
      assert.equal(ok.length, 1);
      assert.equal(new Set(q.opciones.map(o => o.texto)).size, 4, `${i.id} semilla ${s}`);
      assert.ok(q.datos && q.datos.length >= 1 && q.datos.length <= 6);
      for (const o of q.opciones) {
        if (o.correcta) continue;
        assert.ok(o.error && typeof o.siFuera === 'string' && o.siFuera.length > 30, `${i.id} semilla ${s}`);
        if (/sale |es el total|queda con|se queda en|da /.test(o.siFuera) && /\d/.test(o.texto) && !/hacia|a la|μN, /.test(o.texto)) assert.ok(o.siFuera.includes(o.texto), `${i.id} semilla ${s}: «${o.siFuera}» no dice «${o.texto}»`);
        if (Number.isFinite(o.valor) && Number.isFinite(primerNumero(ok[0].texto)) && !/×/.test(ok[0].texto)) assert.ok(Math.abs(Math.abs(o.valor) - Math.abs(primerNumero(ok[0].texto))) > 0.02 * Math.abs(primerNumero(ok[0].texto)) || o.valor * primerNumero(ok[0].texto) < 0, `${i.id} semilla ${s}: ${o.texto} muy cerca de ${ok[0].texto}`);
      }
      const todo = JSON.stringify(q, (k, v) => (typeof v === 'function' ? undefined : v));
      assert.ok(!/NaN|undefined|Infinity|\[object|\^/.test(todo), `${i.id} semilla ${s}`);
    }
    assert.ok(enunciados.size >= 9, `${i.id}: ${enunciados.size} enunciados distintos`);
    // «Así se resuelve» no repite los casos de «Ahora tú» ni un ejemplo.
    const ejemplos = new Set(i.ejemplos.map(e => plano(e.enunciado)));
    for (let s = 0; s < 60; s++) {
      const e = plano(i.resuelve.generar(s).enunciado);
      assert.ok(!ejemplos.has(e), `${i.id}: «Así se resuelve» ${s} repite un ejemplo`);
    }
    for (const e of enunciados) assert.ok(!ejemplos.has(e), `${i.id}: «Ahora tú» repite un ejemplo: ${e}`);
  }
});

// Todas las figuras de fis-electro que la unidad puede mostrar.
const grilla = ctl => ctl.reduce((acc, c) => {
  const vs = c.opciones ? c.opciones.map(o => o.valor) : [];
  if (!c.opciones) for (let k = 0; c.min + k * c.paso <= c.max + 1e-9; k++) vs.push(Math.round((c.min + k * c.paso) * 1e6) / 1e6);
  return acc.flatMap(a => vs.map(v => Object.assign({}, a, { [c.id]: v })));
}, [{}]);
function figuras() {
  const fs = [];
  const mira = (x, donde, prof = 0) => {
    if (!x || typeof x !== 'object' || prof > 8) return;
    if (x.pieza === 'fis-electro' && x.datos) {
      if (Array.isArray(x.datos.pasos)) x.datos.pasos.forEach((d, k) => fs.push([`${donde} paso ${k}`, d]));
      else fs.push([donde, x.datos]);
    }
    for (const [k, v] of Object.entries(x)) if (typeof v === 'object' && k !== 'ejemplos') mira(v, `${donde}.${k}`, prof + 1);
  };
  for (const i of def.ideas) {
    mira({ lee: i.lee, predice: i.predice, mira: i.mira, regla: i.regla, mundo: i.mundo }, i.id);
    i.ejemplos.forEach((e, k) => mira(e, `${i.id} ejemplo ${k + 1}`));
    for (const val of grilla(i.juega.controles)) mira(i.juega.dibujo(val), `${i.id} juego ${JSON.stringify(val)}`);
    for (let s = 0; s < 120; s++) { mira(i.resuelve.generar(s), `${i.id} resuelve ${s}`); mira(i.ahoraTu.generar(s), `${i.id} ahoraTu ${s}`); }
  }
  for (const m of def.laboratorio) for (const val of grilla(m.controles)) mira(m.dibujo(val), `mesa ${m.id} ${JSON.stringify(val)}`);
  return fs;
}

test('todas las figuras de fis-electro caben con 4 de margen y ningún rótulo pisa a otro', () => {
  const { W, ALTO } = P.constantes, fs = figuras();
  assert.ok(fs.length > 400, `figuras: ${fs.length}`);
  for (const [donde, d] of fs) {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `${donde}: «${c.t || 'objeto'}» se sale ${JSON.stringify(c)}`);
    for (let a = 0; a < cajas.length; a++) for (let b = a + 1; b < cajas.length; b++) {
      const p = cajas[a], q = cajas[b];
      assert.ok(!(p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1), `${donde}: «${p.t}» pisa «${q.t}»`);
    }
    assert.ok(!/NaN|undefined|Infinity/.test(P.dibujar(d)), donde);
  }
});

test('cada misión se cumple con un solo caso de la grilla y no al abrir', () => {
  for (const i of def.ideas) {
    const inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio]));
    assert.equal(!!i.juega.mision.logrado(inicio), false, `${i.id}: cumplida al abrir`);
    assert.equal(grilla(i.juega.controles).filter(v => i.juega.mision.logrado(v)).length, 1, `${i.id}: casos que cumplen la misión`);
  }
});

test('Predice: datos sin fórmula ni «=» de una cuenta; su figura no escribe la respuesta', () => {
  for (const i of def.ideas) {
    for (const l of i.predice.datos) assert.ok(!/[=·÷]|\/ /.test(plano(l).replace(/1 nC = 10⁻⁹ C|1 μF = 10⁻⁶ F; /, '')), `${i.id}: «${plano(l)}»`);
    const ok = i.predice.opciones.find(o => o.correcta).texto, m = ok.match(/\d+ (V|μN|nC)/);
    if (m && i.predice.dibujo.pieza === 'fis-electro') assert.ok(!P.dibujar(i.predice.dibujo.datos).includes(m[0]), `${i.id}: la figura de Predice trae «${m[0]}»`);
  }
});

test('un color por magnitud: q y Q naranja, r y d turquesa, F carmín, V y ΔV violeta; sin verde', () => {
  const esperado = { q: 'c-o', Q: 'c-o', r: 'c-i', d: 'c-i', F: 'c-h', V: 'c-f', 'ΔV': 'c-f' }, vistos = new Set();
  const mira = (x, prof = 0) => {
    if (!x || typeof x !== 'object' || prof > 12) return;
    if (x.v && x.t !== undefined) {
      assert.notEqual(x.v, 'c-d', `verde en «${x.t}»`);
      if (esperado[x.t]) { assert.equal(x.v, esperado[x.t], `«${x.t}» con ${x.v}`); vistos.add(x.t); }
    }
    for (const v of Object.values(x)) if (typeof v === 'object') mira(v, prof + 1);
  };
  for (const i of def.ideas) { mira(i); for (let s = 0; s < 30; s++) { mira(i.resuelve.generar(s)); mira(i.ahoraTu.generar(s)); } }
  assert.deepEqual([...vistos].sort(), Object.keys(esperado).sort());
});

test('ningún «_» ni «^» crudo, ni punto decimal, en lo que se lee', () => {
  const textos = [];
  const junta = (x, prof = 0) => {
    if (typeof x === 'string') return textos.push(x);
    if (!x || typeof x !== 'object' || prof > 12) return;
    for (const [k, v] of Object.entries(x)) if (!['pieza', 'id', 'error', 'v', 'tipo', 'escena', 'simbolo', 'url', 'color', 'unidad', 'version', 'requiere', 'letras', 'ver'].includes(k) && typeof v !== 'function') junta(v, prof + 1);
  };
  for (const i of def.ideas) { junta({ t: i.titulo, p: i.pregunta, lee: i.lee, pr: { p: i.predice.pregunta, d: i.predice.datos, o: i.predice.opciones.map(o => [o.texto, o.siFuera]), c: i.predice.coincide }, m: i.mira.pasos, r: i.regla.texto, c: i.regla.condicion, mu: [i.mundo.hecho, i.mundo.parrafos, i.mundo.pregunta], ej: i.ejemplos.map(e => [e.titulo, e.enunciado, e.datos, e.alternativas, e.solucion, e.respuesta]) }); }
  junta(def.glosario.map(g => [g.termino, g.def, g.simple, g.ejemplos]));
  for (const t of textos) { assert.ok(!/[_^]/.test(t), `crudo: «${t}»`); assert.ok(!/\d\.\d/.test(t), `punto decimal: «${t}»`); }
});

test('con la marca de calidad 2 puesta en una copia, el validador no encuentra nada en 400 semillas', () => {
  const copia = Object.assign({}, def, { calidad: 2 });
  assert.deepEqual(Teoria.problemas(copia, { semillas: 400 }), []);
});

// Auditoría del 10 dic (tercer tramo): olvidar el cuadrado se cuenta en SI, no con el atajo de nC y cm (antes salía 100
// veces mayor); la carga que se reparte con una sola esfera no es EL8; los rótulos del papelito no se pisan.
test('«sin el cuadrado», «con 2 · r» y el campo de una carga: el valor de cada error, rehecho en SI', () => {
  const num = t => primerNumero(String(t).replace(/^unos /, ''));
  for (let s = 0; s < 400; s++) {
    for (const id of ['coulomb', 'campo']) {
      const q = idea(id).ahoraTu.generar(s), t = plano(q.pregunta), ok = q.opciones.find(o => o.correcta);
      let m = t.match(/con \+(\d+) nC y \+(\d+) nC están a (\d+) cm/);
      if (m) {
        const F = K * m[1] * n9 * m[2] * n9 / (m[3] / 100) ** 2;
        assert.ok(cerca(num(ok.texto), F * 1e6), `${id} ${s}: ${ok.texto}`);
        const o = q.opciones.find(x => x.error === 'EL-R2');
        if (o) assert.ok(cerca(o.valor, K * m[1] * n9 * m[2] * n9 / (m[3] / 100) * 1e6), `${id} ${s}: sin cuadrado ${o.texto}`);
      }
      m = t.match(/a (\d+) cm de una carga puntual de \+(\d+) nC/);
      if (m) {
        const r = m[1] / 100, Q = m[2] * n9;
        const o = q.opciones.find(x => x.error === 'EL-R2'), dob = q.opciones.find(x => x.error === 'EL-DOBLE');
        if (o) assert.ok(cerca(o.valor, K * Q / r / 1000), `${id} ${s}: sin cuadrado ${o.texto}`);
        if (dob) assert.ok(cerca(dob.valor, K * Q / (2 * r) / 1000), `${id} ${s}: con 2 · r ${dob.texto}`);
      }
      m = t.match(/misma carga están a (\d+) cm y se repelen con ([\d,]+) μN/);
      if (m) {
        const o = q.opciones.find(x => x.error === 'EL-R2');
        if (o) assert.ok(cerca(o.valor, Math.sqrt(+m[2].replace(',', '.') * 1e-6 * (m[1] / 100) / K) / n9), `${id} ${s}: sin cuadrado ${o.texto}`);
      }
    }
  }
  const alt = (id, k) => idea(id).ejemplos[k - 1].alternativas;
  assert.ok(alt('coulomb', 11).includes('7,2 μN'), 'Coulomb 11: sin el cuadrado, (3,2 × 10⁻⁴ − 8 × 10⁻⁵) · 0,03 N');
  assert.ok(alt('coulomb', 14).includes('unos 17,3 nC'), 'Coulomb 14: √(9 × 10⁻⁵ · 0,03 / 9 × 10⁹) C');
});

test('EL8 (la carga se reparte por igual, y no según el potencial) no se usa para «repartir una sola carga»', () => {
  for (let s = 0; s < 200; s++) for (const o of idea('electrizacion').ahoraTu.generar(s).opciones) assert.notEqual(o.error, 'EL8');
});

test('En el mundo de la pantalla: el dedo baja la capacidad del cruce (capacidad mutua)', () => {
  const m = idea('serie-paralelo').mundo, ok = m.pregunta.opciones.find(o => o.correcta).texto;
  assert.match(ok, /^Bajó/);
  assert.ok(cerca(2.7e-12 / 3, 9e-13) && /9 × 10⁻¹³ F/.test(ok));
});

// Lector en frío (10 dic): el dibujo de un ejemplo no trae números que el enunciado no tiene; la Predice del campo no
// dibuja la fuerza; el desfibrilador guarda lo que el texto dice que entrega.
test('figuras de los ejemplos con los números del enunciado; Predice del campo sin flecha; desfibrilador de 360 J', () => {
  const nums = t => (t.replace(/(\d)[\s  ](?=\d{3}\b)/g, '$1').match(/\d+(?:,\d+)?/g) || []).map(x => String(+x.replace(',', '.')));
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    if (!e.figura || e.figura.pieza !== 'fis-electro') return;
    const en = new Set(nums(plano(e.enunciado))), fig = P.cajas(e.figura.datos).cajas.map(c => c.t).join(' ');
    const fuera = nums(fig).filter(n => !en.has(n) && !['1', '2', '3', '0'].includes(n) && !(i.id === 'campo' && k === 13 && n === '6'));
    assert.deepEqual(fuera, [], `${i.id} ejemplo ${k + 1}: «${fig}»`);
  });
  assert.equal((idea('campo').predice.dibujo.datos.flechas || []).length, 0);
  const m = idea('energia-condensador').mundo;
  assert.ok(m.pregunta.opciones.find(o => o.correcta).texto === '360 J' && plano(m.parrafos).includes('hasta 360 joules'));
});
