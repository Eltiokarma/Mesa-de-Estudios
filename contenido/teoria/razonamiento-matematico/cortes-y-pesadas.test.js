// Pruebas propias de «Cortes, pesadas y balanzas» (etapa 12, 3 dic 2026). Rehacen las cuentas por otro camino, sin las
// funciones de la unidad: leen el enunciado que ve el alumno y buscan la respuesta a fuerza bruta (cortes, balanzas con
// pesos probados uno por uno, pesas en los dos platillos, pesadas con una búsqueda propia), en 400 semillas de «Ahora tú»
// y 200 de «Así se resuelve». Además: predicciones y misiones resueltas aparte, colores por letra, texto sin «_», «^»,
// NaN ni undefined, y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./cortes-y-pesadas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const idea = id => def.ideas.find(i => i.id === id);
const num = s => +String(s).replace(/\s/g, '').replace(',', '.');
const valor = o => num((o.texto.match(/[\d][\d\s]*(,\d+)?/) || [])[0]);

// ---------- Resolvedores aparte ----------
function resCortes(t) {
  let m = t.match(/contorno mide (\d+) m.*cada (\d+) m/);
  if (m) return num(m[1]) / num(m[2]);
  m = t.match(/de (\d+) m lleva .*cada (\d+) m, también en las dos puntas/);
  if (m) return num(m[1]) / num(m[2]) + 1;
  m = t.match(/de (\d+) (?:m|cm)(, cerrado,)? se corta en trozos de (\d+) (?:m|cm)\. Cada corte toma (\d+) minutos/);
  const n = num(m[1]) / num(m[3]), cerrada = !!m[2] || /aro/.test(t);
  return (cerrada ? n : n - 1) * num(m[4]);
}
function resApilar(t) {
  const lg = x => { let c = 0; while (2 ** c < x) c++; return c; };
  let m = t.match(/de (\d+) × (\d+)/);
  if (m) return lg(num(m[1])) + lg(num(m[2]));
  m = t.match(/hacen (\d+) cortes/);
  if (m) return 2 ** num(m[1]);
  m = t.match(/de (\d+) (?:tarjetas|stickers)/);
  return lg(num(m[1]));
}
// Balanzas: el mango pesa 12; se prueban pesos enteros para la papaya y la piña hasta que todas las balanzas cuadren.
const FR = { piña: 'pina', piñas: 'pina', papaya: 'papaya', papayas: 'papaya', mango: 'mango', mangos: 'mango' };
const lado = s => { const o = { pina: 0, papaya: 0, mango: 0 }; for (const [, n, f] of s.matchAll(/(\d+) (piñas?|papayas?|mangos?)/g)) o[FR[f]] += num(n); return o; };
function resFrutas(t) {
  const partes = t.replace(/^En un puesto del mercado, /, '').split('?')[0].split(/\. ¿/);
  const eqs = partes[0].split(/, y |\. /).map(s => s.split(/ equilibran? /)).filter(x => x.length === 2).map(([a, b]) => [lado(a), lado(b)]);
  const pide = partes[1];
  const sols = [];
  for (let pa = 1; pa <= 200; pa++) for (let pi = 1; pi <= 400; pi++) {
    const w = { pina: pi, papaya: pa, mango: 12 }, p = o => o.pina * w.pina + o.papaya * w.papaya + o.mango * w.mango;
    if (eqs.every(([a, b]) => p(a) === p(b))) sols.push(w);
  }
  assert.ok(sols.length >= 1, t);
  const res = new Set(sols.map(w => {
    if (/pesan como una piña/.test(pide)) return w.pina / w.mango;
    const q = lado(pide.replace(/^Cuántos mangos equilibran /, ''));
    return (q.pina * w.pina + q.papaya * w.papaya) / w.mango;
  }));
  assert.equal(res.size, 1, `una sola respuesta: ${t}`);
  return [...res][0];
}
function medibles(ps, dos) {
  const s = new Set();
  const rec = (i, v) => { if (i === ps.length) { if (v > 0) s.add(v); return; } rec(i + 1, v); rec(i + 1, v + ps[i]); if (dos) rec(i + 1, v - ps[i]); };
  rec(0, 0);
  return s;
}
function resPesas(t) {
  let m = t.match(/pesas de ([\d, ]+) kg, una de cada una, (que pueden ir|puestas solo)/);
  if (m) { const ps = m[1].split(', ').map(num), s = medibles(ps, m[2] === 'que pueden ir'); let n = 0; while (s.has(n + 1)) n++; return n; }
  m = t.match(/saco de (\d+) kg se equilibra con pesas de 1, 3, 9, 27 y 81/);
  if (m) {
    const w = num(m[1]), ps = [1, 3, 9, 27, 81], sols = [];
    const rec = (i, fr, ju) => { if (i === 5) { if (w + ju === fr) sols.push(fr); return; } rec(i + 1, fr, ju); rec(i + 1, fr + ps[i], ju); rec(i + 1, fr, ju + ps[i]); };
    rec(0, 0, 0);
    assert.equal(new Set(sols).size, 1, t);
    return sols[0];
  }
  m = t.match(/equilibrar (\d+) g/);
  const g = num(m[1]), dist = new Map([[0, 0]]), cola = [0];
  while (cola.length) { const x = cola.shift(); if (x === g) return dist.get(x); for (const c of [1, 10, 100, 1000]) for (const y of [x + c, x - c]) if (Math.abs(y) <= 3000 && !dist.has(y)) { dist.set(y, dist.get(x) + 1); cola.push(y); } }
  return null;
}
// Pesadas: búsqueda en profundidad con límite, en medios kilos (otro programa que el de la unidad).
function resSacar(t) {
  const m = t.match(/saco de (\d+) kg de [a-zá-ú]+, una balanza de dos platillos y (sin ninguna pesa|una sola pesa de (\d+) kg|una pesa de (\d+) kg y otra de (\d+) kg)\. ¿Cuántas pesadas hacen falta, como mínimo, para obtener ([\d,]+) kg/);
  const N = num(m[1]) * 4, pesas = [m[3], m[4], m[5]].filter(Boolean).map(x => num(x) * 4), T = num(m[6]) * 4;
  const sumas = xs => { let s = [0]; for (const x of xs) s = s.concat(s.map(y => y + x)); return s; };
  const combos = vals => { let s = [0]; for (const v of vals) s = s.flatMap(x => [x, x + v, x - v]); return [...new Set(s)]; };
  const logra = st => sumas(st).includes(T);
  const dfs = (st, d) => {
    if (logra(st)) return true;
    if (d === 0) return false;
    for (let i = 0; i < st.length; i++) {
      const M = st[i], otros = st.filter((_, j) => j !== i), Ds = new Set();
      for (const a of combos(pesas)) for (const b of combos(otros)) Ds.add(a + b);
      for (const D of Ds) {
        if ((M + D) % 2 === 0 && (M + D) / 2 > 0 && (M + D) / 2 < M && dfs(otros.concat([(M + D) / 2, (M - D) / 2]), d - 1)) return true;
        if (D > 0 && D < M && dfs(otros.concat([D, M - D]), d - 1)) return true;
      }
    }
    return false;
  };
  for (let k = 0; k <= 3; k++) if (dfs([N], k)) return k;
  return null;
}
function resCanicas(t) {
  let m = t.match(/Con (\d+) pesadas/);
  if (m) return 3 ** num(m[1]);
  m = t.match(/(\d+) canicas/);
  const N = num(m[1]);
  if (/primera pesada/.test(t)) {
    let mejor = Infinity;
    for (let g = 1; 2 * g <= N; g++) mejor = Math.min(mejor, Math.max(g, N - 2 * g));
    return mejor;
  }
  let k = 0; while (3 ** k < N) k++;
  return k;
}
const RES = { cortes: resCortes, apilar: resApilar, sustituir: resFrutas, 'pesas-en-dos-platillos': resPesas, 'sacar-una-cantidad': resSacar, 'minimo-de-pesadas': resCanicas };

test('«Ahora tú»: la opción correcta es la del resolvedor aparte, es una sola y los distractores dan otro valor (400 semillas)', () => {
  for (const i of def.ideas) {
    const n = i.id === 'sacar-una-cantidad' ? 120 : 400;
    for (let s = 0; s < n; s++) {
      const a = i.ahoraTu.generar(s), bien = RES[i.id](a.pregunta);
      const ok = a.opciones.filter(o => Math.abs(valor(o) - bien) < 1e-9);
      assert.equal(ok.length, 1, `${i.id} ${s}: ${a.pregunta} → ${bien}; ${a.opciones.map(o => o.texto).join(' / ')}`);
      assert.ok(ok[0].correcta, `${i.id} ${s}: la correcta es la del resolvedor`);
      assert.ok(a.opciones.length >= 3, `${i.id} ${s}: al menos tres opciones`);
      for (const o of a.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id} ${s}: distractor con su error`);
    }
  }
});

test('«Así se resuelve»: la respuesta es la del resolvedor aparte (200 semillas)', () => {
  const txt = r => r.map(x => (typeof x === 'string' ? x : x.t || '')).join('');
  for (const i of def.ideas) {
    const n = i.id === 'sacar-una-cantidad' ? 60 : 200;
    for (let s = 0; s < n; s++) {
      const r = i.resuelve.generar(s), bien = RES[i.id](r.enunciado.replace(/^En una bodega hay un/, 'Hay un').replace(/^En una bodega, /, '').replace(/^En una caja de bolitas de vidrio para un juego, /, ''));
      const v = num(txt(r.respuesta).match(/[\d][\d\s]*(,\d+)?/)[0]);
      assert.ok(Math.abs(v - bien) < 1e-9, `${i.id} ${s}: ${r.enunciado} → ${bien}, dice ${txt(r.respuesta)}`);
    }
  }
});

test('las predicciones, resueltas aparte', () => {
  const c = id => valor(idea(id).predice.opciones.find(o => o.correcta));
  assert.equal(c('cortes'), 60 / 12 + (60 / 12) * (2 - 1));  // aro cerrado: tantos cortes como trozos; cada trozo suelto en 2: 1 corte
  assert.equal(c('apilar'), 2 + 2);                         // 3 filas: 2 cortes; 4 columnas: 2 cortes
  assert.equal(c('sustituir'), resFrutas('2 piñas equilibran 3 papayas, y 1 papaya equilibra 2 mangos. ¿Cuántos mangos equilibran 4 piñas?'));
  const s = medibles([1, 3, 9, 27], true); let n = 0; while (s.has(n + 1)) n++;
  assert.equal(c('pesas-en-dos-platillos'), n);
  assert.equal(c('sacar-una-cantidad'), resSacar('Hay un saco de 40 kg de azúcar, una balanza de dos platillos y una sola pesa de 5 kg. ¿Cuántas pesadas hacen falta, como mínimo, para obtener 35 kg?'));
  assert.equal(c('minimo-de-pesadas'), resCanicas('Hay 28 canicas iguales'));
});

test('las misiones: no están cumplidas al abrir y solo las cumple el caso de la idea', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), sols = Teoria.grilla(j.controles).map(v => Object.assign({}, base, v)).filter(v => j.mision.logrado(v));
    assert.ok(!j.mision.logrado(base), `${i.id}: cumplida al abrir`);
    assert.ok(sols.length >= 1, `${i.id}: nadie la cumple`);
    if (i.id === 'cortes') assert.deepEqual(sols.map(v => v.c), [5]);
    if (i.id === 'apilar') assert.deepEqual(sols.map(v => [v.ap, v.c]), [['si', 3]]);
    if (i.id === 'sustituir') assert.deepEqual(sols.map(v => v.p), [3]);
    if (i.id === 'pesas-en-dos-platillos') assert.deepEqual(sols.map(v => [v.p1, v.p3, v.p9]), [['frente', 'junto', 'frente']]);
    if (i.id === 'sacar-una-cantidad') {
      const sg = x => (x === 'der' ? 1 : x === 'izq' ? -1 : 0);
      assert.ok(sols.length >= 1 && sols.length <= 2);
      for (const v of sols) { const a = (24 + 6 * sg(v.q6) + 2 * sg(v.q2)) / 2; assert.ok(a === 9 || 24 - a === 9, JSON.stringify(v)); }
    }
    if (i.id === 'minimo-de-pesadas') assert.deepEqual(sols.map(v => v.g), [3]);
  }
});

// Todo el texto que ve el alumno (sin funciones ni claves internas).
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!/^(_caso|id|error|pieza|escena|tipo|eje|papel|v|estado|ap|valor)$/.test(k)) textos(v, out);
  return out;
}
test('el texto no trae «_», «^», NaN, undefined ni «[object Object]», tampoco en 60 semillas de los ejercicios', () => {
  const todo = textos(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.consigna, i.juega.mision, i.juega.leyenda]).concat([def.glosario]));
  for (const i of def.ideas) for (let s = 0; s < 60; s++) { textos(i.ahoraTu.generar(s), todo); textos(i.resuelve.generar(s), todo); }
  for (const t of todo) assert.ok(!/[_^]|NaN|undefined|\[object Object\]/.test(t), t);
});

test('cada letra tiene su color en toda la unidad (molde §5b)', () => {
  const COLOR = { L: 'c-o', d: 'c-i', c: 'c-f', T: 'c-o', M: 'c-o', p: 'c-i', a: 'c-f', N: 'c-o', k: 'c-f' };
  const fichas = [];
  const junta = x => { if (Array.isArray(x)) x.forEach(junta); else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') fichas.push(x); else Object.values(x).forEach(junta); } };
  junta(def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira, i.regla, i.ejemplos]));
  for (const i of def.ideas) for (let s = 0; s < 30; s++) junta([i.ahoraTu.generar(s), i.resuelve.generar(s)]);
  for (const f of fichas) if (COLOR[f.t]) assert.equal(f.v, COLOR[f.t], `${f.t} en ${f.v}`);
  assert.ok(fichas.length > 100);
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const c = require('../../../catalogo/cursos/razonamiento-matematico.json').unidades.find(u => u.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: c.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});

// ---------- Ronda 1 del lector en frío (3 dic 2026) ----------
// Cada prueba falla con la versión anterior a la ronda.
const datosDe = (i, n = 60) => {
  const out = [];
  out.push({ donde: `${i.id} predice`, datos: i.predice.datos || [], texto: i.predice.pregunta });
  for (const [k, e] of (i.ejemplos || []).entries()) out.push({ donde: `${i.id} ejemplo ${k + 1}`, datos: e.datos || [], texto: e.enunciado, e });
  for (let s = 0; s < n; s++) {
    const a = i.ahoraTu.generar(s); out.push({ donde: `${i.id} ahora tú ${s}`, datos: a.datos || [], texto: a.pregunta });
    const r = i.resuelve.generar(s); out.push({ donde: `${i.id} resuelve ${s}`, datos: r.datos || [], texto: r.enunciado });
  }
  return out;
};

test('ronda 1: los Datos no regalan la regla de la idea ni la respuesta', () => {
  for (const x of datosDe(idea('cortes'))) for (const l of x.datos) {
    assert.ok(!/c = n|n \+ 1|n − 1/.test(l), `${x.donde}: la regla de los cortes en Datos: ${l}`);
    assert.ok(!/\bn\b/.test(l) || /n: trozos|n = L ÷ d/.test(l), `${x.donde}: n sin decir qué es: ${l}`);
  }
  for (const x of datosDe(idea('apilar'))) if (/cuántas piezas sueltas pueden salir|cuántas tarjetas sueltas pueden salir/.test(x.texto)) for (const l of x.datos) assert.ok(!/2 a la c|2³|2⁴/.test(l), `${x.donde}: ${l}`);
  for (const x of datosDe(idea('minimo-de-pesadas'))) for (const l of x.datos) assert.ok(!/3[²³⁴⁵]/.test(l), `${x.donde}: potencias de 3 en Datos: ${l}`);
  for (const l of idea('sacar-una-cantidad').predice.datos) assert.ok(!/queda/.test(l), `Predice de sacar: ${l}`);
});

test('ronda 1: los Datos hablan de lo que dice el enunciado (piezas, queso, solo al frente)', () => {
  for (const x of datosDe(idea('apilar'))) if (!/tarjetas/.test(x.texto)) for (const l of x.datos) assert.ok(!/tarjetas/.test(l), `${x.donde}: «tarjetas» en Datos: ${l}`);
  for (const x of datosDe(idea('pesas-en-dos-platillos'))) {
    if (!/saco/.test(x.texto)) for (const l of x.datos) assert.ok(!/saco/.test(l), `${x.donde}: «saco» sin saco: ${l}`);
    if (/solo al frente/.test(x.texto)) for (const l of x.datos) assert.ok(!/junto|resta/.test(l), `${x.donde}: pide solo al frente y Datos explica restar: ${l}`);
    if (!/ kg/.test(x.texto)) for (const l of x.datos) assert.ok(!/1 kg = 1000 g/.test(l), `${x.donde}: equivalencia que sobra: ${l}`);
  }
  for (const x of datosDe(idea('sacar-una-cantidad'), 10)) for (const l of x.datos) assert.ok(!/a \+ p = M − a/.test(l), `${x.donde}: otra forma de la regla: ${l}`);
});

test('ronda 1: el dibujo de un ejemplo trae tantos sacos o bolsas como dice el enunciado', () => {
  for (const e of idea('sustituir').ejemplos) {
    const m = e.enunciado.match(/hay (\d+) (?:sacos|bolsas)[^.]*y en el derecho, (\d+)/);
    if (!m) continue;
    const b = e.figura.datos.balanzas[0], cuenta = l => l.reduce((a, c) => a + (c.n || 1), 0);
    assert.deepEqual([cuenta(b.izq), cuenta(b.der)], [+m[1], +m[2]], e.titulo);
  }
});

test('ronda 1: la regla de apilar es una sola, con filas y columnas, y su ecuación es la del dibujo', () => {
  const r = idea('apilar').regla, eq = r.ecuacion.map(x => (typeof x === 'string' ? x : x.t)).join('');
  assert.match(r.texto, /filas y para columnas/);
  assert.match(eq, /= 2 \+ 2 = 4/);
  assert.equal(r.dibujo.datos.filas, 3); assert.equal(r.dibujo.datos.columnas, 4);
  // Un ejemplo de nivel 2 distingue «el total» de «filas más columnas» (5 × 6: el total pediría 5, son 6).
  assert.ok(idea('apilar').ejemplos.some(e => e.nivel <= 2 && /mirar solo el total/.test(JSON.stringify(e.solucion))));
});

test('ronda 1: «hasta qué peso» muestra cómo se arma un peso restando, y la regla dice una pesa de cada valor', () => {
  const e = idea('pesas-en-dos-platillos').ejemplos.find(x => x._caso === 'hasta|true|3');
  assert.match(JSON.stringify(e.solucion), /2 = 3 − 1/);
  assert.match(idea('pesas-en-dos-platillos').regla.texto, /una pesa de cada valor/);
  assert.ok(!/ayuda al saco/.test(idea('pesas-en-dos-platillos').juega.voz));
});

test('ronda 1: sin decimales en listas ni potencias de 2 sin enseñar; Faro de Mira habla del paso 1', () => {
  for (const e of idea('sacar-una-cantidad').ejemplos) assert.ok(!/\d,\d/.test(JSON.stringify(e.solucion)), `${e.titulo}: decimal con coma en una lista`);
  assert.ok(!/2[¹²³⁴⁵⁶⁷]|2 a la/.test(JSON.stringify(idea('minimo-de-pesadas').mundo)), 'potencia de 2 en «En el mundo» de pesadas');
  assert.ok(!/primer corte/.test(idea('cortes').mira.voz));
  assert.ok(!/16 páginas'\]/.test(JSON.stringify(idea('apilar').mundo)) && !/hojas, 16 páginas/.test(JSON.stringify(idea('apilar').mundo)), 'hojas y páginas en la misma cuenta');
});

test('ronda 1: toda pregunta de cuántas pesadas trae en Datos la convención completa (una sola respuesta)', () => {
  for (const x of datosDe(idea('sacar-una-cantidad'), 30)) if (/pesadas/.test(x.texto)) {
    assert.ok(x.datos.some(l => /Juntar montones no es una pesada/.test(l) && /lo ya pesado puede servir de pesa/.test(l) && /cualquier platillo/.test(l)), `${x.donde}: falta la convención`);
  }
});
