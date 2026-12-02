// Pruebas propias de «Problemas de razonamiento numérico» (etapa 11). No usan las cuentas de la unidad: leen el texto
// que ve el alumno y buscan por fuerza bruta lo que cumple el enunciado tal como está escrito (una sola respuesta), en 400
// semillas de «Ahora tú» y 200 de «Así se resuelve». Además: la correcta es esa y ningún distractor la repite; las
// predicciones y las misiones; los colores de cada letra son los del mapa de la unidad (molde §5b); «Ahora tú» no repite
// la predicción ni los ejemplos; y la unidad pasa el validador con calidad 2 simulada (docs/metodo/unidad/reglas-validador.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Ecuacion = require('../../../nucleo/ecuacion.js');
const def = require('./razonamiento-numerico.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? Ecuacion.texto([x]) : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x !== undefined && /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const valorDe = t => num((String(t).match(/\d[\d   ]*(?:,\d+)?/) || ['NaN'])[0]);
const rango = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Lo que vale uno de cada tipo, sabido aparte (no lo toma de la unidad).
const VALORES = [[/gallinas y cuyes/, 2, 4, /cuyes/], [/motos y mototaxis/, 2, 3, /mototaxis/], [/de S\/ 2 y de S\/ 5/, 2, 5, /de S\/ 5/], [/de S\/ 1 y de S\/ 2/, 1, 2, /de S\/ 2/],
  [/de niño y de adulto/, 3, 5, /de adulto/], [/escolares y generales/, 5, 10, /generales/]];
const NOMBRES = ['Ana', 'Beto', 'Caro'];
function resolver(idea, t) {
  switch (idea) {
    case 'falsa-suposicion': {
      const [, a, b, segundo] = VALORES.find(v => v[0].test(t));
      const pide = t.slice(t.lastIndexOf('¿'));
      if (/más que el doble/.test(t)) {
        const [E] = re(t, `son ${N} más que el doble`);
        const xs = new Set();
        for (const n of rango(1, 120)) for (const x of rango(0, n)) if (a * (n - x) + b * x === a * n + E && a === 2) xs.add(x);
        return [...xs];
      }
      const [n, T] = re(t, `(?:hay|vendieron|vendió) ${N} [^,]*?,.*?(?:tienen|suman S\\/|juntaron S\\/|juntó S\\/) ${N}`);
      const xs = rango(0, n).filter(x => a * (n - x) + b * x === T);
      return segundo.test(pide) ? xs : xs.map(x => n - x);
    }
    case 'puntaje': {
      const [n, p, q] = re(t, `tiene ${N} preguntas; cada correcta suma ${N} puntos y cada incorrecta quita ${N}`);
      const b = /dejó/.test(t) ? re(t, `dejó ${N} en blanco`)[0] : 0, [P] = re(t, `sacó ${N} puntos`), m = n - b;
      const xs = rango(0, m).filter(x => p * (m - x) - q * x === P);
      return /respondió mal/.test(t) ? xs : xs.map(x => m - x);
    }
    case 'regresivo': {
      const ops = [];
      for (const m of t.matchAll(/(otro tanto)|(el doble de lo que tenía)|recibió S\/ (\d+)|gastó S\/ (\d+)|multiplico por (\d+)|divido entre (\d+)|le sumo (\d+)|le resto (\d+)/g)) {
        if (m[1]) ops.push(v => v * 2); else if (m[2]) ops.push(v => v * 3); else if (m[3]) ops.push(v => v + +m[3]); else if (m[4]) ops.push(v => v - +m[4]);
        else if (m[5]) ops.push(v => v * +m[5]); else if (m[6]) ops.push(v => v / +m[6]); else if (m[7]) ops.push(v => v + +m[7]); else ops.push(v => v - +m[8]);
      }
      const [F] = /Pienso/.test(t) ? re(t, `obtengo ${N}`) : re(t, `le quedaron S\\/ ${N}`);
      return rango(1, 2000).filter(x => { let v = x; for (const o of ops) { v = o(v); if (!Number.isInteger(v) || v < 0) return false; } return v === F; });
    }
    case 'rondas': {
      const n = /Caro/.test(t.split('.')[0]) ? 3 : 2;
      const orden = t.match(/(?:Pierde|Pierden, en orden,) ([^.]+)\./)[1].split(/, | y /).map(x => NOMBRES.indexOf(x.trim()));
      const fin = /cada uno tiene/.test(t) ? Array(n).fill(re(t, `cada uno tiene ${N}`)[0]) : NOMBRES.slice(0, n).map(x => re(t, `${x} ${N}`)[0]);
      const pide = NOMBRES.indexOf(re(t, '¿Con cuántas empezó (\\S+)\\?')[0]);
      const tot = fin.reduce((s, v) => s + v, 0), out = [];
      const jugar = c0 => { let c = c0.slice(); for (const L of orden) { const pago = c.reduce((s, v, j) => (j === L ? s : s + v), 0); if (c[L] < pago) return null; c = c.map((v, j) => (j === L ? v - pago : 2 * v)); } return c; };
      const prueba = c => { const f = jugar(c); if (f && f.every((v, j) => v === fin[j])) out.push(c[pide]); };
      if (n === 2) for (const a of rango(0, tot)) prueba([a, tot - a]);
      else for (const a of rango(0, tot)) for (const b of rango(0, tot - a)) prueba([a, b, tot - a - b]);
      return out;
    }
    case 'criptoaritmetica': {
      if (/AB \+ BA/.test(t)) { const [S] = re(t, `AB \\+ BA = ${N}`); return [...new Set(rango(1, 9).flatMap(a => rango(1, 9).filter(b => 11 * (a + b) === S).map(b => a + b)))]; }
      if (/A \+ AA \+ AAA/.test(t)) { const [S] = re(t, `AAA = ${N}`); return rango(1, 9).filter(a => a + 11 * a + 111 * a === S); }
      const [S] = re(t, `BBB = ${N}`); return [...new Set(rango(1, 9).flatMap(a => rango(1, 9).filter(b => 111 * a + 111 * b === S).map(b => a + b)))];
    }
    case 'suficiencia': {
      if (/AB \+ BA/.test(t)) { const [S] = re(t, `AB \\+ BA = ${N}`); return [rango(1, 9).flatMap(a => rango(1, 9).filter(b => 11 * (a + b) === S)).length]; }
      const [T] = re(t, `hay S\\/ ${N}`), cs = rango(0, Math.floor(T / 5)).filter(k => (T - 5 * k) % 2 === 0).map(k => [k, (T - 5 * k) / 2]);
      if (/Cuántos casos/.test(t)) return [cs.length];
      return cs;   // «qué dato alcanza»: se revisa opción por opción
    }
  }
  throw new Error(idea);
}
const IDEAS = def.ideas.map(i => i.id);

test('«Ahora tú» (400 semillas): la correcta es la única que cumple el enunciado y ningún distractor da su valor', () => {
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) {
    const a = idea.ahoraTu.generar(s), t = plano(a.pregunta), ok = a.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, `${idea.id} ${s}`);
    const sol = resolver(idea.id, t);
    if (idea.id === 'suficiencia' && /alcanza/.test(t)) {
      // Cada dato se prueba contra todos los casos: solo la correcta deja uno.
      const deja = txt => {
        if (/monedas en total/.test(txt)) { const m = valorDe(txt); return sol.filter(c => c[0] + c[1] === m).length; }
        if (/más monedas de S\/ 2/.test(txt)) return sol.filter(c => c[1] > c[0]).length;
        if (/dos clases/.test(txt)) return sol.filter(c => c[0] > 0 && c[1] > 0).length;
        if (/par|impar/.test(txt)) return sol.filter(c => c[0] % 2 === (/impar/.test(txt) ? 1 : 0)).length;
        if (/menos de/.test(txt)) { const m = valorDe(txt); return sol.filter(c => c[0] + c[1] < m).length; }
        throw new Error(txt);
      };
      for (const o of a.opciones) assert.equal(deja(o.texto) === 1, !!o.correcta, `${idea.id} ${s}: «${o.texto}» deja ${deja(o.texto)} casos`);
      continue;
    }
    assert.equal(sol.length, 1, `${idea.id} ${s}: ${sol.length} respuestas para «${t}»`);
    assert.equal(valorDe(ok[0].texto), sol[0], `${idea.id} ${s}: «${t}» → ${ok[0].texto}`);
    for (const o of a.opciones.filter(x => !x.correcta)) {
      assert.notEqual(valorDe(o.texto), sol[0], `${idea.id} ${s}: el distractor «${o.texto}» da la respuesta`);
      assert.ok(o.error && o.siFuera, `${idea.id} ${s}: distractor sin error o sin siFuera`);
    }
    assert.ok(a.opciones.length >= 3, `${idea.id} ${s}: ${a.opciones.length} opciones`);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la única que cumple el enunciado', () => {
  for (const idea of def.ideas) for (let s = 0; s < 200; s++) {
    const r = idea.resuelve.generar(s), t = plano(r.enunciado), resp = plano(r.respuesta);
    if (idea.id === 'suficiencia' && /en total hay/.test(t)) {
      const [T, m] = re(t, `hay S\\/ ${N}, .* en total hay ${N} monedas`);
      const cs = rango(0, Math.floor(T / 5)).filter(k => (T - 5 * k) % 2 === 0 && k + (T - 5 * k) / 2 === m);
      assert.deepEqual(cs, [valorDe(resp)], `${s}: «${t}»`); continue;
    }
    const sol = resolver(idea.id, t);
    assert.equal(sol.length, 1, `${idea.id} ${s}: ${sol.length} respuestas para «${t}»`);
    assert.equal(valorDe(resp.replace(/^[^\d]*= /, '')), sol[0], `${idea.id} ${s}: «${t}» → ${resp}`);
  }
});

test('las predicciones: su correcta es la única que cumple, resuelta aparte', () => {
  const p = Object.fromEntries(def.ideas.map(i => [i.id, i.predice]));
  const corr = id => p[id].opciones.find(o => o.correcta).texto;
  assert.deepEqual(rango(0, 20).filter(x => 2 * (20 - x) + 4 * x === 56), [valorDe(corr('falsa-suposicion'))]);
  assert.deepEqual(rango(0, 30).filter(x => 4 * (30 - x) - x === 60), [valorDe(corr('puntaje'))]);
  assert.deepEqual(rango(1, 100).filter(x => 2 * x - 6 === 20), [valorDe(corr('regresivo'))]);
  assert.deepEqual(rango(0, 40).filter(a => { const b = 40 - a; if (a < b) return false; const a1 = a - b, b1 = 2 * b; return b1 >= a1 && 2 * a1 === 20 && b1 - a1 === 20; }), [valorDe(corr('rondas'))]);
  assert.deepEqual([...new Set(rango(1, 9).flatMap(a => rango(1, 9).filter(b => 11 * (a + b) === 132).map(b => a + b)))], [valorDe(corr('criptoaritmetica'))]);
  assert.deepEqual(rango(0, 4).filter(k => (23 - 5 * k) % 2 === 0), [1, 3]);
  assert.match(corr('suficiencia'), /1 o 3/);
  for (const i of def.ideas) for (const o of i.predice.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id}: ${o.id}`);
});

test('las misiones: no están cumplidas al abrir y se cumplen solo en los casos que dice la propuesta', () => {
  const cumplen = i => Teoria.grilla(i.juega.controles).filter(v => i.juega.mision.logrado(Object.assign(Teoria.inicio(i.juega), v)));
  const m = Object.fromEntries(def.ideas.map(i => [i.id, cumplen(i)]));
  for (const i of def.ideas) assert.ok(!i.juega.mision.logrado(Teoria.inicio(i.juega)), `${i.id}: cumplida al abrir`);
  assert.deepEqual(m['falsa-suposicion'].map(v => v.k), [5]);
  assert.deepEqual(m.puntaje.map(v => v.k), [5]);
  assert.deepEqual(m.regresivo.map(v => v.x), [11]);
  assert.deepEqual(m.rondas.map(v => v.a), [15]);
  assert.equal(m.criptoaritmetica.length, 8);   // A + B = 11 de ocho maneras: a propósito (la Predice pregunta otra suma)
  assert.deepEqual(m.suficiencia.map(v => v.k), [3]);
});

test('cada letra lleva el color de su magnitud (x violeta; a, p, A naranja; b, q, B turquesa; T y P carmín) y no hay verde', () => {
  const COLOR = { x: 'c-f', a: 'c-o', p: 'c-o', A: 'c-o', F: 'c-o', b: 'c-i', q: 'c-i', B: 'c-i', T: 'c-h', P: 'c-h' };
  const fichas = [];
  const juntar = x => { if (Array.isArray(x)) x.forEach(juntar); else if (x && typeof x === 'object') { if (x.v && x.t) fichas.push(x); Object.values(x).forEach(juntar); } };
  for (const i of def.ideas) {
    juntar([i.mira, i.regla, i.ejemplos, i.mundo, i.juega.leyenda]);
    for (let s = 0; s < 30; s++) { juntar(i.ahoraTu.generar(s)); juntar(i.resuelve.generar(s)); }
  }
  assert.ok(fichas.length > 500);
  for (const f of fichas) {
    if (COLOR[f.t]) assert.equal(f.v, COLOR[f.t], `«${f.t}» en ${f.v}`);
    assert.notEqual(f.v, 'c-d', `«${f.t}» en verde`);
  }
});

test('«Ahora tú» y «Así se resuelve» no repiten la predicción ni los ejemplos de su idea', () => {
  for (const i of def.ideas) {
    const vistos = new Set([plano(i.predice.pregunta)].concat((i.ejemplos || []).map(e => plano(e.enunciado))));
    for (let s = 0; s < 400; s++) assert.ok(!vistos.has(plano(i.ahoraTu.generar(s).pregunta)), `${i.id} ${s}`);
    for (let s = 0; s < 100; s++) assert.ok(!vistos.has(plano(i.resuelve.generar(s).enunciado)), `${i.id} resuelve ${s}`);
  }
});

test('los ejemplos: 15 por idea, 5 por nivel, y la letra correcta repartida en el nivel 3', () => {
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    for (const n of [1, 2, 3]) assert.equal(i.ejemplos.filter(e => e.nivel === n).length, 5, `${i.id} nivel ${n}`);
    const letras = i.ejemplos.filter(e => e.alternativas).map(e => plano(e.respuesta)[0]);
    assert.equal(new Set(letras).size, 5, `${i.id}: ${letras.join('')}`);
  }
});

test('con calidad 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  const d2 = Object.assign({}, def, { calidad: 2 });
  assert.deepEqual(Teoria.problemas(d2, { semillas: 200 }), []);
});

test('precios creíbles para el Perú (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const t = plano(i.ahoraTu.generar(s).pregunta);
    for (const m of t.matchAll(/S\/ ([\d  ]+)/g)) assert.ok(num(m[1]) <= 400, `${i.id} ${s}: «${t}»`);
  }
});

// Lección 14 de la Etapa 6: la regla y su condición son texto; un nodo de ecuación ahí sale como «[object Object]».
test('la regla, la condición y la voz de cada idea son texto, sin «[object Object]»', () => {
  for (const i of def.ideas) for (const k of ['texto', 'condicion', 'voz']) {
    assert.equal(typeof i.regla[k], 'string', `${i.id} regla.${k}`);
    assert.ok(!/object Object|undefined|NaN/.test(i.regla[k]), `${i.id} regla.${k}`);
  }
});

// ---------- Auditoría y lector en frío (1 dic, cierre) ----------
const todoDatos = () => {
  const out = [];
  for (const i of def.ideas) {
    for (const [k, e] of (i.ejemplos || []).entries()) out.push([`${i.id} ejemplo ${k + 1}`, e.datos || [], e.figura]);
    out.push([`${i.id} predice`, i.predice.datos || []]);
    for (let s = 0; s < 60; s++) {
      out.push([`${i.id} ahora tú ${s}`, i.ahoraTu.generar(s).datos || []]);
      out.push([`${i.id} resuelve ${s}`, i.resuelve.generar(s).datos || []]);
    }
  }
  return out;
};

test('los Datos traen hechos, no el método: sin la fórmula de falsa suposición o de puntaje, ni «cada uno de los que ganan duplica»', () => {
  for (const [donde, ds, fig] of todoDatos()) {
    const t = ds.map(plano).join(' / ');
    assert.ok(!/x = \(|cuántos valen b|Con puntos que se restan|duplica sus canicas/.test(t), `${donde}: «${t}»`);
    const dos = fig && fig.datos && fig.datos.escena === 'rondas' && (fig.datos.jugadores || []).length === 2;
    if (dos) assert.ok(!/cada uno de los otros/.test(t), `${donde}: con dos jugadores, «al otro»`);
  }
});

test('textos del lector en frío: sin «se llevan», sin «regla de siempre», F presentada, voces claras', () => {
  const ej = def.ideas.flatMap(i => (i.ejemplos || []).map(e => plano(e.enunciado) + ' ' + (e.solucion || []).map(x => plano(x.texto || x)).join(' ') + ' ' + plano(e.explica || '')));
  for (const t of ej) assert.ok(!/se llevan|regla de siempre/.test(t), t);
  const reg = def.ideas.find(i => i.id === 'regresivo');
  assert.match(reg.mira.pasos[0].texto, /Llamamos F/);
  assert.notEqual(def.ideas.find(i => i.id === 'puntaje').juega.voz, 'Cada error quita más que el punto que resta.');
  assert.match(def.ideas.find(i => i.id === 'criptoaritmetica').juega.voz, /misma letra/);
  const cr = def.ideas.find(i => i.id === 'criptoaritmetica').mira.datos;
  assert.equal(cr.llevadasDesde, 1, 'la llevada aparece cuando se explica');
});

test('el total T (o P) no lleva un color que ningún objeto del dibujo tenga', () => {
  const dump = JSON.stringify(def.ideas.map(i => [i.regla.ecuacion, i.mira.pasos.map(p => p.ecuacion), (i.ejemplos || []).map(e => e.solucion)]));
  assert.ok(!/c-h/.test(dump));
});

test('deslizadores de regresivo y rondas no abren pegados al mínimo; suficiencia no repite el texto del caso impar', () => {
  for (const id of ['regresivo', 'rondas']) { const c = def.ideas.find(i => i.id === id).juega.controles[0]; assert.ok(c.inicio > c.min, id); }
  const j = def.ideas.find(i => i.id === 'suficiencia').juega, v = Object.assign(Teoria.inicio(j), { k: 0 });
  const nota = JSON.stringify(j.dibujo(v).datos.nota), lec = plano(j.lectura(v));
  assert.ok(!(/impar/.test(nota) && /impar/.test(lec)), `${nota} · ${lec}`);
});

test('concordancia: «1 canica», «las 24 entradas», «todas fueron monedas» (400 semillas)', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) for (const c of [i.ahoraTu.generar(s), i.resuelve.generar(s)]) {
    const t = JSON.stringify(c);
    assert.ok(!/(^|[^\d ,])1 canicas|los \d+ (entradas|monedas)|[Tt]odos (son |fueran )?(entradas|monedas)/.test(t), `${i.id} ${s}`);
  }
});

test('regresivo, ejemplo «El doble y otro tanto»: la alternativa D es la que da su explicación', () => {
  const e = def.ideas.find(i => i.id === 'regresivo').ejemplos.find(x => x.titulo === 'El doble y otro tanto');
  assert.equal(valorDe(plano(e.alternativas[3])), (60 / 2 - 18) / 3);   // resta los S/ 18 otra vez y divide entre 3
});

test('«En el mundo» verificado (1 dic): San Marcos con su alcance, el 196 con mil millones, ADN sin contexto policial, partida contable', () => {
  const m = id => def.ideas.find(i => i.id === id).mundo, txt = x => JSON.stringify(x);
  assert.match(txt(m('puntaje').parrafos), /habilidades y conocimientos/);
  assert.match(m('puntaje').pregunta.texto, /sin dejar ninguna en blanco/);
  assert.match(m('puntaje').fuente, /Reglamento/);
  assert.match(txt(m('criptoaritmetica').parrafos), /mil millones/);
  assert.ok(!/FBI|crimen|delito|polic/i.test(txt(m('suficiencia').parrafos) + txt(m('suficiencia').pregunta)));
  assert.match(txt(m('rondas').parrafos), /cada anotación es una partida/);
  assert.ok(!m('rondas').pregunta.opciones.some(o => o.error === 'RN-CONS'), 'RN-CONS es el error contrario');
});
