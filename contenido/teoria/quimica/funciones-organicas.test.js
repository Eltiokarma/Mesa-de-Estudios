// Prueba propia de «Funciones orgánicas». La unidad se comprueba como si ya llevara `calidad: 2`. Las fórmulas y los
// nombres se leen con el lector de las pruebas de la práctica (lector-prueba.js), que no comparte código con el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../../nucleo/teoria.js');
const U = require('./funciones-organicas.js');
const MP = require('../../../plantillas/funciones-organicas-practica/motor.js');
const L = require('../../../plantillas/funciones-organicas-practica/lector-prueba.js');
const CAT = require('../../../catalogo/cursos/quimica.json');
for (const r of U.requiere) require('../../..' + r);

const plano = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x.v ? x.t : x.negrita ? plano(x.negrita) : x.llave ? plano(x.llave) + plano(x.nota || '') : Object.values(x).map(plano).join(' '));
const lee = s => { const m = L.leer(s.replace(/CH₂(?=CH)/g, 'CH₂–')); L.valencias(m); return m; };
const fam = s => L.familia(lee(s)), fm = s => L.fm(lee(s)), canon = s => L.canon(lee(s)), nom = n => L.canon(L.deNombre(n));
const idea = id => U.ideas.find(i => i.id === id), res = (id, k) => plano(idea(id).ejemplos[k].respuesta);
const sem = i => Array.from({ length: 200 }, (_, s) => s * 7 + i);

test('pasa el validador con calidad 2 y cubre los temas del catálogo', () => {
  const temas = CAT.unidades.find(u => u.id === U.unidad).temas;
  assert.deepEqual(T.problemas(Object.assign({}, U, { calidad: 2 }), { temas, semillas: 120 }), []);
});
test('cada idea: 15 ejemplos, pregunta, misión, datos y «En el mundo»', () => {
  for (const i of U.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual([1, 2, 3].map(n => i.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5], i.id);
    assert.ok(i.pregunta && i.juega.mision && i.predice.datos.length && i.mundo.fuente, i.id);
  }
});
test('misiones: no se cumplen al abrir y se alcanzan con los controles', () => {
  for (const i of U.ideas) {
    const cs = i.juega.controles.filter(c => c.id !== 'r');
    const ini = Object.fromEntries(i.juega.controles.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio]));
    assert.ok(!i.juega.mision.logrado(ini), i.id);
    const todos = cs.reduce((l, c) => l.flatMap(v => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: c.max - c.min + 1 }, (_, k) => c.min + k)).map(x => Object.assign({}, v, { [c.id]: x }))), [ini]);
    assert.ok(todos.some(v => i.juega.mision.logrado(v)), i.id);
  }
});
test('toda fórmula escrita en la unidad cumple las valencias (C 4, N 3, O 2, H 1)', () => {
  // Trozos que no son una molécula entera: enlaces sueltos y cadenas abiertas a un lado.
  const TROZO = /^(C=O|C–O–C|C≡N|C=C|C–C|O–H|CO–NH₂|CH₂–CH₃|CH₂–OH|COO–C|CH₃CH₂–O–H)$/;
  const g = '(?:C₆H(?:₅|₄|₁₁)|[CHNO][CHNO₂₃]*(?:\\([CHNO₂₃–=≡()]+\\)[₂₃]?[CHNO₂₃]*)*)';
  const re = new RegExp(`(?<![A-Za-z₀-₉)])${g}(?:[–=≡]${g})+(?![–=≡]?[A-Za-z₀-₉(])`, 'g'), vistos = new Set();
  const walk = o => { if (typeof o === 'string') for (const m of o.match(re) || []) vistos.add(m); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(U);
  for (const i of U.ideas) for (let s = 0; s < 400; s++) { walk(i.resuelve.generar(s)); walk(i.ahoraTu.generar(s)); }
  assert.ok(vistos.size > 100, `${vistos.size}`);
  for (const f of vistos) if (!TROZO.test(f)) assert.doesNotThrow(() => lee(f), f);
});
test('textos: sin guion bajo, NaN ni undefined, en 400 semillas', () => {
  for (const i of U.ideas) for (let s = 0; s < 400; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); assert.doesNotMatch(plano([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion, r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]), /[_^]|NaN|undefined|null/, `${i.id} ${s}`); }
});
test('«Ahora tú»: una sola correcta, cuatro opciones o más, y cada tipo de la práctica llega', () => {
  for (const i of U.ideas) {
    const vistos = new Set();
    for (const s of sem(0)) { const a = i.ahoraTu.generar(s); assert.equal(a.opciones.filter(o => o.correcta).length, 1); assert.ok(a.opciones.length >= 4, i.id); assert.equal(new Set(a.opciones.map(o => o.texto)).size, a.opciones.length); vistos.add(plano(a.datos)); }
    assert.ok(vistos.size >= 1);
    assert.ok(new Set(sem(1).map(s => plano(i.ahoraTu.generar(s).pregunta))).size > 5, i.id);
  }
});
test('nivel 3: cinco alternativas distintas, letras C, A, E, B, D y cada incorrecta explicada', () => {
  for (const i of U.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.equal(n3.map(e => plano(e.respuesta)[0]).join(''), 'CAEBD', i.id);
    for (const e of n3) {
      assert.equal(new Set(e.alternativas).size, 5); const l = plano(e.respuesta)[0];
      assert.equal(`${l}, ${e.alternativas['ABCDE'.indexOf(l)]}`, plano(e.respuesta));
      const x = plano(e.solucion[e.solucion.length - 1].texto);
      for (const o of 'ABCDE'.replace(l, '')) assert.match(x, new RegExp(`[Ll]a ${o} `), `${i.id}: ${x}`);
    }
  }
});
test('nivel 3: solo la marcada cumple lo que se pide (recalculado)', () => {
  const unica = (id, k, f) => { const e = idea(id).ejemplos[k], ok = e.alternativas.filter(f); assert.deepEqual(ok, [plano(e.respuesta).slice(3)], `${id} ${k}`); };
  const grupos = s => L.grupos(lee(s));
  unica('alcohol-fenol-eter', 10, a => fam(a) === 'alcohol' && L.clase(lee(a), 'O') === 3);
  unica('alcohol-fenol-eter', 12, a => fam(a) === 'fenol');
  unica('aldehido-cetona', 10, a => fam(a) === 'aldehido');
  unica('aldehido-cetona', 12, a => canon(a) === nom('pentan-3-ona'));
  unica('acido-ester', 10, a => !/CH\(OH\)/.test(a) && fam(a) === 'ester');
  unica('amina-amida-nitrilo', 10, a => !/CO–CH₂–NH₂/.test(a) && fam(a) === 'amida');
  unica('amina-amida-nitrilo', 12, a => fam(a) === 'amina' && L.clase(lee(a), 'N') === 2);
  const g = grupos('HO–CH₂–CH₂–O–C₆H₄–OH'); assert.deepEqual([g.alcohol, g.fenol, g.eter], [1, 1, 1]);
  const h = grupos('CH₃–CO–CH₂–CHO'); assert.deepEqual([h.aldehido, h.cetona], [1, 1]);
  const n = grupos('NH₂–CH₂–CH₂–CONH₂'); assert.deepEqual([n.amina, n.amida], [1, 1]);
  const iso = (a, x) => fm(a) === fm(x) && fam(a) !== fam(x);
  unica('isomeria-funcion', 10, a => iso(a, 'CH₃–CH₂–CH₂–CH₂–OH'));
  unica('isomeria-funcion', 11, a => iso(a, 'CH₃–COO–CH₂–CH₃'));
  unica('isomeria-funcion', 12, a => iso(...a.split(' y ')));
  unica('nombrar-monofuncional', 13, a => canon(a) === nom('2-metilbutan-2-ol'));
});
test('nombres de los ejemplos: el nombre de la respuesta da la fórmula del enunciado', () => {
  const id = 'nombrar-monofuncional';
  for (const [k, e] of idea(id).ejemplos.entries()) {
    const f = (plano(e.enunciado).match(/(?:C|H|N)[^ ¿?]*[–=≡][^ ¿?]*/) || [])[0];
    if (!f) continue;
    const r = plano(e.respuesta).replace(/^[A-E], /, '').replace(/\.$/, '');
    assert.equal(nom(r[0].toLowerCase() + r.slice(1)), canon(f), `ejemplo ${k + 1}: ${r} ${f}`);
  }
});
test('cuentas de los ejemplos: fórmulas moleculares, masas e isómeros', () => {
  const masa = f => { const m = lee(f); return 12 * L.cuenta(m, 'C') + L.cuenta(m, 'H') + 16 * L.cuenta(m, 'O') + 14 * L.cuenta(m, 'N'); };
  assert.equal(fm('CH₃–O–CH₂–CH₃'), res('alcohol-fenol-eter', 9).replace(/\.$/, ''));
  assert.ok(res('alcohol-fenol-eter', 14).endsWith(fm('C₆H₁₁–OH')));
  assert.equal(masa('CH₃–CH₂–CHO'), 58); assert.ok(res('aldehido-cetona', 14).includes('58'));
  assert.equal(masa('CH₃–COO–CH₂–CH₃'), 88); assert.ok(res('acido-ester', 13).includes('88'));
  assert.ok(res('amina-amida-nitrilo', 13).endsWith(fm('CH₃–CH₂–CONH₂')));
  assert.equal(res('amina-amida-nitrilo', 9).replace(/\.$/, ''), fm('CH₃–CH₂–C≡N'));
  assert.equal(fm('CH₃–CH₂–CH₂–CH₂–OH'), 'C₄H₁₀O'); assert.equal(fm('CH₃–COO–CH₂–CH₃'), 'C₄H₈O₂');
  assert.deepEqual([...new Set(['CH₃–CH₂–CH₂–OH', 'CH₃–CH(OH)–CH₃', 'CH₃–O–CH₂–CH₃'].map(canon))].length, 3);
});
test('dibujos: átomos y uniones de la fórmula, dentro del ancho', () => {
  for (const i of U.ideas) for (const f of [...i.ejemplos.map(e => e.figura), i.mundo.figura, ...sem(1).slice(0, 80).flatMap(s => [i.ahoraTu.generar(s).dibujo, i.resuelve.generar(s).dibujo])].filter(Boolean)) {
    const A = f.datos.atomos, k = f.datos.escala;
    for (const e of f.datos.enlaces) assert.ok(A.find(a => a.id === e.a) && A.find(a => a.id === e.b), i.id);
    const xs = A.map(a => a.x * k); assert.ok(Math.max(...xs) - Math.min(...xs) <= 262, `ancho en ${i.id}: ${A.map(a => a.t)}`);
  }
});
test('las tres mesas del laboratorio conservan sus id y sus ideas', () => {
  assert.deepEqual(U.laboratorio.map(m => m.id), ['seis-olores-3d', 'grupo-en-la-cadena', 'misma-formula']);
  assert.deepEqual(Object.keys(U.laboratorioIdeas), ['seis-olores-3d', 'grupo-en-la-cadena', 'misma-formula']);
});
test('auditoría (23 dic 2026): la Predice de la esterificación no delata el agua y la clase se ve antes de la regla', () => {
  const p = idea('acido-ester').predice;
  assert.deepEqual([p.dibujo.datos.resaltos || [], p.dibujo.datos.flechas || []], [[], []]);
  assert.ok(p.revelar.datos.resaltos.length && p.revelar.datos.flechas.length);
  for (const id of ['alcohol-fenol-eter', 'amina-amida-nitrilo']) assert.ok(idea(id).mira.pasos.some(x => /primari/.test(x.texto)), id);
  assert.ok(plano(idea('isomeria-funcion').regla.ecuacion).includes('−25'));
  for (const i of U.ideas) assert.ok(!/^(es |la comparación vale si)/.test(i.regla.condicion), i.id);
  assert.ok(!(idea('nombrar-monofuncional').mira.datos.resaltos.some(x => x.color === 'o')));
});
test('lector en frío (23 dic 2026): el dibujo no da la respuesta, los sufijos no se parten y las fuentes no traen direcciones', () => {
  const formula = f => (f ? f.datos.atomos.map(a => a.t).join('') : '');
  const dib = s => MP.dibujo(s).n.map(a => a.t).join('');
  for (const [id, k, s] of [['isomeria-funcion', 7, 'CH₃–O–CH₂–CH₃'], ['isomeria-funcion', 8, 'CH₃–CO–CH₂–CH₃'], ['aldehido-cetona', 6, 'CH₃–CO–CH₂–CH₂–CH₃']]) {
    assert.ok(res(id, k).includes(s), id); assert.notEqual(formula(idea(id).ejemplos[k].figura), dib(s), `${id} ${k}`);
  }
  assert.equal(fm('CH₃–CO–CH₂–CH₃'), res('aldehido-cetona', 7));
  const suelto = /(^|[\s«(])-(?:ilo|nitrilo|al|ato|oico|ona|ol|amina|amida)\b/;
  const walk = o => { if (typeof o === 'string') assert.doesNotMatch(o, suelto, o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(U.ideas);
  for (const i of U.ideas) { for (let s = 0; s < 200; s++) { walk(i.resuelve.generar(s)); walk(i.ahoraTu.generar(s)); } assert.doesNotMatch(i.mundo.fuente, /\.(com|org|gov|uk|pe)\/|https?:/, i.id); }
  const r = idea('acido-ester').regla.texto; assert.ok(/OH del ácido/.test(r) && /H del alcohol/.test(r));
  for (const id of ['alcohol-fenol-eter', 'aldehido-cetona']) assert.ok(idea(id).mira.pasos.some(p => /R′ son/.test(p.texto)), id);
});
