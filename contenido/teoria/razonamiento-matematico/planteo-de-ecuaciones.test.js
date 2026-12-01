// Pruebas propias de «Planteo de ecuaciones» (etapa 10). No usan las cuentas de la unidad: leen el texto que ve el alumno
// y buscan, valor por valor, lo que cumple el enunciado tal como está escrito (una sola respuesta), en 400 semillas de
// «Ahora tú» y 200 de «Así se resuelve». Además: la correcta es esa y ningún distractor la repite; los colores de cada
// letra son los del mapa de la unidad (molde §5b); «Ahora tú» no repite la predicción ni los ejemplos; y la unidad pasa el
// validador con calidad 2 simulada (docs/metodo/unidad/reglas-validador.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Ecuacion = require('../../../nucleo/ecuacion.js');
const def = require('./planteo-de-ecuaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? Ecuacion.texto([x]) : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x !== undefined && /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const casi = (a, b) => Math.abs(a - b) < 1e-9;
const buscar = (cumple, hasta, paso) => { const out = []; for (let k = 1; k * paso <= hasta; k++) if (cumple(k * paso)) out.push(k * paso); return out; };
const valorDe = t => num((String(t).replace('S/', '').match(/\d[\d   ]*(?:,\d+)?/) || ['NaN'])[0]);

// La respuesta, buscada desde el texto del enunciado.
function resolver(idea, t) {
  let xs;
  switch (idea) {
    case 'traducir': {
      if (/de lo que quedaba/.test(t)) {
        const [p1, q1, p2, q2, R] = re(t, `usó (\\d+)/(\\d+) del agua y el martes, (\\d+)/(\\d+) de lo que quedaba\\. Quedaron ${N} litros`);
        xs = buscar(x => casi(x * (q1 - p1) / q1 * (q2 - p2) / q2, R), 6000, 1);
      } else if (/del agua del inicio y el martes/.test(t)) {
        const [p1, q1, p2, q2, R] = re(t, `usó (\\d+)/(\\d+) del agua del inicio y el martes, (\\d+)/(\\d+) del agua del inicio\\. Quedaron ${N} litros`);
        xs = buscar(x => casi(x - x * p1 / q1 - x * p2 / q2, R), 6000, 1);
      } else {
        const [p1, q1, k, pq, qq] = re(t, `usó (\\d+)/(\\d+) del agua y el martes, ${N} litros\\. Quedó (\\d+)/(\\d+) del agua`);
        xs = buscar(x => casi(x - x * p1 / q1 - k, x * pq / qq), 6000, 1);
      }
      break;
    }
    case 'dos-repartos': {
      const [a, s, b] = re(t, `se sientan (\\d+) \\S+ por \\S+, quedan (\\d+) de pie\\. Si se sientan (\\d+) por`);
      const v = /sobra 1 /.test(t) ? 1 : re(t, 'sobran (\\d+) ')[0], c = /última ocupada queda con/.test(t) ? re(t, 'queda con (\\d+)')[0] : 0;
      const cosas = buscar(x => a * x + s === b * (x - v - (c ? 1 : 0)) + c && x - v - (c ? 1 : 0) > 0, 300, 1);
      xs = /¿Cuántos /.test(t) ? cosas.map(x => a * x + s) : cosas; break;
    }
    case 'edades': {
      if (/Cuando tú tengas/.test(t)) { const [m, F] = re(t, `tiene ${N} años y le dice a \\S+: «Cuando tú tengas la edad que yo tengo, yo tendré ${N} años`); xs = buscar(B => F - m === m - B, m, 1); }
      else if (/Cuando yo tenía/.test(t)) { const [m, q] = re(t, `tiene ${N} años y le dice a \\S+: «Cuando yo tenía la edad que tú tienes, tú tenías ${N} años`); xs = buscar(B => B - q === m - B && B > q, m, 1); }
      else {
        const [yo] = re(t, '^(\\S+) le dice a'), [S] = re(t, `Hoy suman ${N} años`), [quien] = re(t, '¿Cuántos años tiene (\\S+)\\?');
        xs = buscar(x => { const y = S - x; return y > x && y === 2 * (x - (y - x)); }, S, 1).map(x => (quien === yo ? S - x : x));
      }
      break;
    }
    case 'trabajo': {
      if (/desagüe/.test(t)) { const [a, b] = re(t, `en ${N} horas, y un desagüe l[oa] vacía en ${N} horas`); xs = buscar(x => casi(1 / a - 1 / b, 1 / x), 300, 0.5); }
      else if (/sol[ao]\?/.test(t)) { const [a, x] = re(t, `en ${N} horas\\. Con .* l[oa] llenan en ${N} horas`); xs = buscar(b => casi(1 / a + 1 / b, 1 / x), 300, 0.5); }
      else { const [a, b] = re(t, `en ${N} horas y \\S+ \\S+, en ${N} horas`); xs = buscar(x => casi(1 / a + 1 / b, 1 / x), 300, 0.5); }
      break;
    }
    case 'moviles': {
      if (/mismo camino, /.test(t) && /más que a/.test(t)) {
        const [v1, dif, v2] = re(t, `a ${N} km/h tarda (media hora|1 hora|[\\d,]+ horas) más que a ${N} km/h`);
        const d = dif === 'media hora' ? 0.5 : dif === '1 hora' ? 1 : num(String(dif).replace(' horas', ''));
        xs = buscar(x => casi(x / v1 - x / v2, d), 3000, 1);
      } else if (/una hacia la otra/.test(t)) { const [D, v1, v2] = re(t, `están a ${N} km\\..* a ${N} km/h y a ${N} km/h`); xs = buscar(h => casi((v1 + v2) * h, D), 60, 0.5); }
      else { const [v2, d0, v1] = re(t, `va a ${N} km/h por una carretera\\. ${N} km detrás.* a ${N} km/h`); xs = buscar(h => casi((v1 - v2) * h, d0), 60, 0.5); }
      break;
    }
    case 'cuadratica': {
      const [G, r, sp, m, sn] = re(t, `Con S/ ${N} se compraron \\S+\\. Si cada \\S+ costara S/ ${N} (más|menos), se habrían comprado ${N} (más|menos)`);
      const ns = buscar(n => { const pr = G / n, p2 = sp === 'más' ? pr + r : pr - r, n2 = sn === 'más' ? n + m : n - m; return n2 > 0 && p2 > 0 && casi(n2 * p2, G); }, 400, 1);
      xs = /¿Cuánto costó/.test(t) ? ns.map(n => G / n) : ns; break;
    }
    default: throw new Error(idea);
  }
  assert.equal(xs.length, 1, `una sola respuesta: «${t}» → ${xs.join(', ')}`);
  return xs[0];
}

test('«Ahora tú» (400 semillas): la correcta es la única que cumple el enunciado y ningún distractor da su valor', () => {
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) {
    const a = idea.ahoraTu.generar(s), t = plano(a.pregunta).replace(/\s+/g, ' ');
    const bien = resolver(idea.id, t), ok = a.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, `${idea.id} ${s}`);
    assert.ok(casi(valorDe(ok[0].texto), bien), `${idea.id} ${s}: «${t}» da ${bien}, la opción dice ${ok[0].texto}`);
    for (const o of a.opciones.filter(o => !o.correcta)) {
      assert.ok(!casi(valorDe(o.texto), bien), `${idea.id} ${s}: el distractor ${o.texto} es la respuesta`);
      assert.ok(o.error && o.siFuera, `${idea.id} ${s}: distractor sin error o sin siFuera`);
    }
    assert.ok(a.opciones.length >= 4, `${idea.id} ${s}: ${a.opciones.length} opciones`);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la única que cumple el enunciado', () => {
  for (const idea of def.ideas) for (let s = 0; s < 200; s++) {
    const r = idea.resuelve.generar(s), t = plano(r.enunciado).replace(/\s+/g, ' ');
    assert.ok(casi(valorDe(plano(r.respuesta)), resolver(idea.id, t)), `${idea.id} ${s}: «${t}» → ${plano(r.respuesta)}`);
  }
});

test('la predicción: su correcta es la única que cumple, resuelta aparte', () => {
  const P = Object.fromEntries(def.ideas.map(i => [i.id, i.predice]));
  const correcta = id => valorDe(P[id].opciones.find(o => o.correcta).texto);
  assert.equal(correcta('traducir'), resolver('traducir', 'En otro tanque, el lunes se usó 1/3 del agua y el martes, 1/4 de lo que quedaba. Quedaron 150 litros.'));
  assert.equal(correcta('dos-repartos'), buscar(x => 5 * x + 3 === 6 * (x - 1), 100, 1)[0]);
  assert.equal(correcta('edades'), buscar(B => 34 - 20 === 20 - B, 20, 1)[0]);
  assert.equal(correcta('trabajo'), buscar(x => casi(1 / 4 + 1 / 12, 1 / x), 50, 0.5)[0]);
  assert.equal(correcta('moviles'), buscar(x => casi(x / 50 - x / 75, 1), 1000, 1)[0]);
  assert.equal(correcta('cuadratica'), buscar(n => casi((n + 10) * (60 / n - 1), 60), 100, 1)[0]);
});

test('las misiones: no están cumplidas al abrir y se cumplen solo en los casos que dice la propuesta', () => {
  const casos = idea => Teoria.grilla(idea.juega.controles).map(v => Object.assign({}, Teoria.inicio(idea.juega), v));
  const cumplen = id => { const i = def.ideas.find(x => x.id === id); assert.ok(!i.juega.mision.logrado(Teoria.inicio(i.juega)), `${id}: cumplida al abrir`); return casos(i).filter(v => i.juega.mision.logrado(v)); };
  assert.deepEqual(cumplen('traducir').map(v => `${v.a}-${v.b}`).sort(), ['2-3', '3-2']);
  assert.deepEqual(cumplen('dos-repartos').map(v => v.x), [12]);
  assert.deepEqual(cumplen('edades').map(v => v.t), [6]);
  assert.deepEqual(cumplen('trabajo').map(v => `${v.b}-${v.h}`), ['3-2']);
  assert.deepEqual(cumplen('moviles').map(v => `${v.v1}-${v.v2}`).sort(), ['30-40', '40-60']);
  assert.deepEqual(cumplen('cuadratica').map(v => v.p), [8]);
});

// Colores (molde §5b): cada letra con el color de su magnitud, en todo lo que ve el alumno.
const COLOR = { x: 'c-f', R: 'c-o', d: 'c-o', t: 'c-h', a: 'c-o', b: 'c-i', p: 'c-i', G: 'c-o' };
function fichas(x, out = []) {
  if (Array.isArray(x)) x.forEach(y => fichas(y, out));
  else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') out.push(x); for (const k of Object.keys(x)) if (typeof x[k] === 'object') fichas(x[k], out); }
  return out;
}
test('cada letra lleva el color de su magnitud (x violeta, R, d, a y G naranja, b y p turquesa, t carmín) y no hay verde', () => {
  const todo = [def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.leyenda])];
  for (const i of def.ideas) for (let s = 0; s < 30; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  for (const f of fichas(todo)) {
    if (COLOR[f.t]) assert.equal(f.v, COLOR[f.t], `«${f.t}» en ${f.v}`);
    assert.notEqual(f.v, 'c-d', `verde en «${f.t}»`);
  }
});

test('«Ahora tú» y «Así se resuelve» no repiten la predicción ni los ejemplos de su idea', () => {
  for (const i of def.ideas) {
    const vistos = new Set([plano(i.predice.pregunta)].concat((i.ejemplos || []).map(e => plano(e.enunciado))));
    for (let s = 0; s < 200; s++) {
      assert.ok(!vistos.has(plano(i.ahoraTu.generar(s).pregunta)), `${i.id} ${s}: Ahora tú repite`);
      assert.ok(!vistos.has(plano(i.resuelve.generar(s).enunciado)), `${i.id} ${s}: Así se resuelve repite`);
    }
  }
});

test('con calidad 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  const cursos = require('../../../catalogo/cursos/razonamiento-matematico.json');
  const u = cursos.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});

// Lector en frío (1 dic): la regla de dos repartos mostraba el dibujo de 5x + 3 = 6(x − 1) con la fórmula 3x + 4 = 4(x − 2),
// y la de la cuadrática, los lapiceros con (p − 2)(n + 5). Cada número de la ecuación de la regla está en su figura.
test('la ecuación de cada regla usa los números de su figura (el mismo caso)', () => {
  const textos = (x, out = []) => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(y => textos(y, out)); else if (x && typeof x === 'object') Object.values(x).forEach(y => textos(y, out)); return out; };
  for (const i of def.ideas) {
    const fig = Teoria.figuraRegla(i), enFig = new Set(textos(fig.datos).join(' ').match(/\d+/g) || []);
    for (const k of plano(i.regla.ecuacion).match(/\d+/g) || []) assert.ok(enFig.has(k), `${i.id}: el ${k} de la regla no está en su figura`);
  }
});

// Lector en frío (1 dic): en la regla de edades pasaban 14 años y la diferencia era 14; t y d parecían lo mismo.
test('en la figura de la regla de edades, los años que pasan no son la diferencia', () => {
  const fig = Teoria.figuraRegla(def.ideas.find(i => i.id === 'edades')), notas = fig.datos.nota.map(n => n.t).join(' ');
  const [t] = notas.match(/Pasan (\d+)/).slice(1), [d] = notas.match(/Diferencia: (\d+)/).slice(1);
  assert.notEqual(t, d);
});

// Auditoría (1 dic): salían lapiceros de S/ 48, libros de S/ 3, combis a 120 km/h y a 20 km/h, y «un caño… abiertas
// las dos», «una cisterna… lo vacía».
test('precios y rapideces creíbles, y el género concuerda en trabajo (400 semillas)', () => {
  const RANGO = { cuadernos: [3, 15], lapiceros: [1, 6], polos: [10, 45], libros: [10, 60], pelotas: [10, 50] };
  for (const i of def.ideas) for (let s = 0; s < 400; s++) for (const t0 of [plano(i.ahoraTu.generar(s).pregunta), plano(i.resuelve.generar(s).enunciado)]) {
    const t = t0.replace(/\s+/g, ' ');
    for (const [, v] of t.matchAll(/(\d+) km\/h/g)) assert.ok(+v >= 30 && +v <= 100, `${i.id} ${s}: ${v} km/h en «${t}»`);
    if (i.id === 'cuadratica') {
      const [G, cosas] = re(t, `Con S/ ${N} se compraron (\\S+)\\.`), n = resolver('cuadratica', t.replace(/¿Cuánto costó cada \S+\?/, '¿Cuántos?'));
      const [a, b] = RANGO[cosas], p = /¿Cuánto costó/.test(t) ? resolver('cuadratica', t) : G / n;
      assert.ok(p >= a && p <= b, `${s}: ${cosas} a S/ ${p}`);
    }
    if (i.id === 'trabajo') {
      assert.ok(!/caño[^.]*abiertas|caño[^.]*sola\?|cisterna[^.]*\blo (vacía|llenan|llenaría)|reservorio[^.]*\bla (vacía|llenan|llenaría)/.test(t), `${s}: género en «${t}»`);
    }
  }
});
