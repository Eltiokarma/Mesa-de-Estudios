// Pruebas propias de «Máximos y mínimos» (etapa 11). No usan las cuentas de la unidad: leen el texto que ve el alumno
// y buscan, valor por valor, el mejor caso que cumple el enunciado tal como está escrito (una sola respuesta), en 400
// semillas de «Ahora tú» y 200 de «Así se resuelve». Además: la correcta es esa y ningún distractor la repite; las
// predicciones y las misiones resueltas aparte; los colores de cada letra son los del mapa de la unidad (molde §5b);
// «Ahora tú» no repite la predicción ni los ejemplos; cada regla usa los números de su figura; y la unidad pasa el
// validador con calidad 2 simulada (docs/metodo/unidad/reglas-validador.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Ecuacion = require('../../../nucleo/ecuacion.js');
const def = require('./maximos-y-minimos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? Ecuacion.texto([x]) : String(x ?? ''));
const num = s => +String(s).replace(/[\s  ]/g, '').replace(',', '.');
const N = '([\\d   ]+(?:,\\d+)?)';
const re = (t, r) => { const m = t.match(new RegExp(r)); assert.ok(m, `${r} en «${t}»`); return m.slice(1).map(x => (x !== undefined && /^[\d   ,]+$/.test(x) ? num(x) : x)); };
const casi = (a, b) => Math.abs(a - b) < 1e-6;
const valorDe = t => num((String(t).replace('S/', '').match(/\d[\d   ]*(?:,\d+)?/) || ['NaN'])[0]);
const primero = (cumple, desde = 1, hasta = 20000) => { for (let n = desde; n <= hasta; n++) if (cumple(n)) return n; return null; };
const todosMejores = (lo, hi, f, paso = 1) => { let m = -Infinity, xs = []; for (let x = lo; x <= hi + 1e-9; x += paso) { const v = f(x); if (v > m + 1e-9) { m = v; xs = [x]; } else if (Math.abs(v - m) < 1e-9) xs.push(x); } return { m, xs }; };
// Fichas: un emparejamiento propio, recorriendo las casillas claras (la unidad recorre las oscuras).
function fichas(fl, cl, tap) {
  const t = new Set(tap.map(x => `${x[0]},${x[1]}`)), libre = (i, j) => i >= 0 && j >= 0 && i < fl && j < cl && !t.has(`${i},${j}`), m = {};
  const aum = (i, j, vis) => { for (const [a, b] of [[i - 1, j], [i, j - 1], [i + 1, j], [i, j + 1]]) { const k = `${a},${b}`; if (!libre(a, b) || vis.has(k)) continue; vis.add(k); if (!m[k] || aum(...m[k], vis)) { m[k] = [i, j]; return true; } } return false; };
  let n = 0;
  for (let i = 0; i < fl; i++) for (let j = 0; j < cl; j++) if (libre(i, j) && (i + j) % 2 === 1 && aum(i, j, new Set())) n++;
  return n;
}

// La respuesta, buscada desde el texto (y, en el tablero, desde las monedas del dibujo, que el enunciado nombra).
function resolver(idea, t, extra = {}) {
  switch (idea) {
    case 'cota-y-caso': {
      if (/cajas o/.test(t)) { const [cj, kg, w, n0] = re(t, `máximo ${N} cajas o ${N} kg por viaje\\. Cada caja pesa ${N} kg y hay ${N} cajas`); const c = Math.min(cj, primero(k => (k + 1) * w > kg, 0)); return primero(n => n * c >= n0); }
      if (/montacargas/.test(t)) { const [kg, n0, w] = re(t, `máximo ${N} kg por viaje\\. Hay que subir ${N} .* de ${N} kg cada una`); const c = primero(k => (k + 1) * w > kg + 1e-9, 0); return primero(n => n * c >= n0); }
      const [n0, c] = re(t, `^${N} .* de ${N} lugares cada un[oa]`); return primero(n => n * c >= n0);
    }
    case 'reparto-extremo': {
      if (/listas se reparten/.test(t)) { const [k, V] = re(t, `${N} listas se reparten ${N} votos`); return primero(g => V - g <= (k - 1) * (g - 1)); }
      const [V, k, m] = re(t, `reparten ${N} \\S+ entre ${N} \\S+[:,] .*al menos ${N}`);
      if (/no hay dos/.test(t)) { let mejor = 0; const rec = (rest, quedan, desde, mayor) => { if (quedan === 0) { if (rest > mayor) mejor = Math.max(mejor, rest); return; } for (let x = desde; x <= rest; x++) rec(rest - x, quedan - 1, x + 1, x); }; rec(V, k - 1, m, 0); return mejor; }
      return V - (k - 1) * m;
    }
    case 'suma-fija': {
      const [Pm] = re(t, `Con ${N} m de malla`);
      if (/parcelas/.test(t)) { const [k] = re(t, `en ${N} parcelas`); return todosMejores(0.5, Pm / 2, x => x * (Pm - 2 * x) / (k + 1), 0.5).m; }
      if (/pared/.test(t)) return todosMejores(0.5, Pm, x => x * (Pm - x) / 2, 0.5).m;
      return todosMejores(1, Pm / 2 - 1, x => x * (Pm / 2 - x)).m;
    }
    case 'precio-que-mas-recauda': {
      if (/sube el precio/.test(t)) { const [p0, q0, k] = re(t, `A S/ ${N} cada \\S+ se venden ${N} \\S+, y por cada S/ 1 que sube el precio se venden ${N} menos`); const r = todosMejores(0, q0 / k, x => (p0 + x) * (q0 - k * x)); assert.equal(r.xs.length, 1, t); return p0 + r.xs[0]; }
      const [p0, q0, k] = re(t, `A S/ ${N} cada \\S+ se venden ${N} \\S+, y por cada S/ 1 que baja el precio se venden ${N} más`);
      const r = todosMejores(0, p0, x => (p0 - x) * (q0 + k * x));
      if (/recaudación posible/.test(t)) return r.m;
      assert.equal(r.xs.length, 1, t); return p0 - r.xs[0];
    }
    case 'encaje': {
      const [fl, cl] = re(t, `tablero de ${N} × ${N} casillas`);
      return fichas(fl, cl, extra.tapadas || []);
    }
    case 'reflejo': {
      if (/camino/.test(t) && extra.datos) {
        const d = extra.datos.join(' '), [w] = re(d, `a ${N} m uno del otro`), [a, b] = re(d, `a = ${N} m: de A al río; b = ${N} m`), [dd] = re(d, `d = ${N} m`);
        let m = Infinity;
        for (let i = 0; i <= 200; i++) for (let j = 0; j <= 200; j++) { const x = dd * i / 200, z = dd * j / 200; m = Math.min(m, Math.hypot(x, a) + Math.hypot(z - x, w) + Math.hypot(dd - z, w - b)); }
        return Math.round(m);
      }
      const [a, , b, , d] = re(t, `está a ${N} (m|km) de un río recto, y .*, a ${N} (m|km) del mismo lado; sus pies distan ${N}`);
      const L = x => Math.hypot(x, a) + Math.hypot(d - x, b);
      let bx = 0; for (let i = 0; i <= 40000; i++) { const x = d * i / 40000; if (L(x) < L(bx)) bx = x; }
      return /qué distancia/.test(t) ? Math.round(bx * 100) / 100 : Math.round(L(bx) * 100) / 100;
    }
    default: throw new Error(idea);
  }
}
const cerca = (idea, a, b) => (idea === 'reflejo' ? Math.abs(a - b) < 0.05 : casi(a, b));
const extraDe = (x, dib) => ({ tapadas: dib && dib.datos && dib.datos.tapadas, datos: x.datos });

test('«Ahora tú» (400 semillas): la correcta es la mejor que cumple el enunciado y ningún distractor da su valor', () => {
  for (const idea of def.ideas) for (let s = 0; s < 400; s++) {
    const a = idea.ahoraTu.generar(s), t = plano(a.pregunta).replace(/\s+/g, ' ');
    if (idea.id === 'reflejo' && /camino/.test(t) && s % 8) continue;   // la búsqueda en dos puntos es lenta
    const bien = resolver(idea.id, t, extraDe(a, a.dibujo)), ok = a.opciones.filter(o => o.correcta);
    assert.equal(ok.length, 1, `${idea.id} ${s}`);
    assert.ok(cerca(idea.id, valorDe(ok[0].texto), bien), `${idea.id} ${s}: «${t}» da ${bien}, la opción dice ${ok[0].texto}`);
    for (const o of a.opciones.filter(o => !o.correcta)) {
      assert.ok(!cerca(idea.id, valorDe(o.texto), bien), `${idea.id} ${s}: el distractor ${o.texto} es la respuesta`);
      assert.ok(o.error && o.siFuera, `${idea.id} ${s}: distractor sin error o sin siFuera`);
    }
    assert.ok(a.opciones.length >= 4, `${idea.id} ${s}: ${a.opciones.length} opciones`);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la mejor que cumple el enunciado', () => {
  for (const idea of def.ideas) for (let s = 0; s < 200; s++) {
    const r = idea.resuelve.generar(s), t = plano(r.enunciado).replace(/\s+/g, ' ');
    if (idea.id === 'reflejo' && /camino/.test(t) && s % 8) continue;
    assert.ok(cerca(idea.id, valorDe(plano(r.respuesta)), resolver(idea.id, t, extraDe(r, r.dibujo))), `${idea.id} ${s}: «${t}» → ${plano(r.respuesta)}`);
  }
});

test('las predicciones: su correcta es la única que cumple, resuelta aparte', () => {
  const P = Object.fromEntries(def.ideas.map(i => [i.id, i.predice]));
  const correcta = id => valorDe(P[id].opciones.find(o => o.correcta).texto);
  assert.equal(correcta('cota-y-caso'), primero(n => n * primero(k => (k + 1) * 42.5 > 100, 0) >= 9));
  assert.equal(correcta('reparto-extremo'), primero(g => 50 - g <= 3 * (g - 1)));
  assert.equal(correcta('suma-fija'), todosMejores(0.5, 24, x => x * (24 - x) / 2, 0.5).m);
  const r4 = todosMejores(0, 20, x => (8 + x) * (80 - 4 * x)); assert.equal(r4.xs.length, 1); assert.equal(correcta('precio-que-mas-recauda'), 8 + r4.xs[0]);
  assert.equal(correcta('encaje'), fichas(8, 8, [[0, 0], [7, 7]]));
  let bx = 0; const L = x => Math.hypot(x, 20) + Math.hypot(80 - x, 60); for (let i = 0; i <= 8000; i++) if (L(i / 100) < L(bx)) bx = i / 100;
  assert.equal(correcta('reflejo'), Math.round(bx));
});

test('las misiones: no están cumplidas al abrir y se cumplen solo en el mejor caso', () => {
  const casos = idea => Teoria.grilla(idea.juega.controles).map(v => Object.assign({}, Teoria.inicio(idea.juega), v));
  const cumplen = id => { const i = def.ideas.find(x => x.id === id); assert.ok(!i.juega.mision.logrado(Teoria.inicio(i.juega)), `${id}: cumplida al abrir`); return casos(i).filter(v => i.juega.mision.logrado(v)); };
  assert.deepEqual(cumplen('cota-y-caso').map(v => v.n), [primero(n => 12 * n >= 62)]);
  assert.deepEqual(cumplen('reparto-extremo').map(v => v.g), [primero(g => 31 - g <= 2 * (g - 1))]);
  assert.deepEqual(cumplen('suma-fija').map(v => v.x), [6]);
  assert.deepEqual(cumplen('precio-que-mas-recauda').map(v => v.x), todosMejores(0, 9, x => (10 - x) * (120 + 20 * x)).xs);
  // Encaje: toda casilla clara da 17 fichas; ninguna oscura, ni la esquina ya tapada.
  const enc = cumplen('encaje');
  assert.ok(enc.length > 5 && enc.every(v => (v.f + v.c) % 2 === 1 && fichas(6, 6, [[0, 0], [v.f - 1, v.c - 1]]) === 17));
  const L = x => Math.hypot(x, 30) + Math.hypot(120 - x, 60);
  assert.deepEqual(cumplen('reflejo').map(v => v.x), [todosMejores(0, 120, x => -L(x), 10).xs[0]]);
});

// Colores (molde §5b): cada letra con el color de su magnitud, en todo lo que ve el alumno.
const COLOR = { N: 'c-o', c: 'c-i', n: 'c-f', V: 'c-o', k: 'c-i', g: 'c-f', x: 'c-i', P: 'c-o', S: 'c-f', p: 'c-o', R: 'c-f', a: 'c-o', b: 'c-i', L: 'c-f' };
function letras(x, out = []) {
  if (Array.isArray(x)) x.forEach(y => letras(y, out));
  else if (x && typeof x === 'object') { if (typeof x.v === 'string' && typeof x.t === 'string') out.push(x); for (const k of Object.keys(x)) if (typeof x[k] === 'object') letras(x[k], out); }
  return out;
}
test('cada letra lleva el color de su magnitud, sin verde ni carmín', () => {
  const todo = [def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.leyenda])];
  for (const i of def.ideas) {
    for (let s = 0; s < 30; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
    for (const v of Teoria.grilla(i.juega.controles).slice(0, 40)) todo.push(i.juega.lectura(Object.assign({}, Teoria.inicio(i.juega), v)));
  }
  for (const f of letras(todo)) {
    if (COLOR[f.t]) assert.equal(f.v, COLOR[f.t], `«${f.t}» en ${f.v}`);
    assert.ok(!['c-d', 'c-h'].includes(f.v), `verde o carmín en «${f.t}»`);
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

test('la ecuación de cada regla usa los números de su figura (el mismo caso)', () => {
  const textos = (x, out = []) => { if (typeof x === 'string' || typeof x === 'number') out.push(String(x)); else if (Array.isArray(x)) x.forEach(y => textos(y, out)); else if (x && typeof x === 'object') Object.values(x).forEach(y => textos(y, out)); return out; };
  for (const i of def.ideas) {
    const fig = Teoria.figuraRegla(i), enFig = new Set(textos(fig.datos).join(' ').match(/\d+/g) || []);
    // Los datos de la ecuación: en cada tramo (separado por ⇒ o →), lo que va antes del primer «=».
    const datos = plano(i.regla.ecuacion).split(/⇒|→/).map(x => x.split('=')[0]).join(' ');
    for (const k of (datos.match(/\d+/g) || []).filter(k => +k > 2)) assert.ok(enFig.has(k), `${i.id}: el ${k} de la regla no está en su figura`);
  }
});

test('el peso de cada bolsa se ve en el dibujo de la predicción y de la regla de la idea 1', () => {
  const i = def.ideas[0], ver = d => require('../../../nucleo/kit/kit.js').piezas['rm-optimo'].dibujar(d.datos, d.estado || {});
  for (const d of [i.predice.dibujo, i.predice.revelar, Teoria.figuraRegla(i)]) assert.match(ver(d), /42,5 kg/);
  assert.match(plano(i.predice.pregunta), /42,5 kg/);
});

test('con calidad 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  const cursos = require('../../../catalogo/cursos/razonamiento-matematico.json');
  const u = cursos.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});

// Auditoría (2 dic): en «Del pozo al corral» la alternativa «toca el río en el medio» decía 15,1 km y ese camino mide
// 15,05 km (se escribe 15,0). Cada distractor de los ejemplos del reflejo que se explica por su cuenta se rehace aquí.
test('reflejo, ejemplos con alternativas: «la recta de A a B» y «en el medio» dan el valor que dicen', () => {
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',').replace(/,0$/, '');
  const i = def.ideas.find(x => x.id === 'reflejo');
  let vistos = 0;
  for (const e of i.ejemplos.filter(x => x.alternativas && /^largo\|/.test(x._caso || ''))) {
    const [, d, a, b] = e._caso.split('|').map(Number), u = / km/.test(e.alternativas[0]) ? 'km' : 'm';
    const ex = plano(e.solucion[e.solucion.length - 1].texto);
    const recta = ex.match(/([\d,]+) k?m es la recta de A a B/), medio = ex.match(/([\d,]+) k?m toca (?:el río|la orilla) en el medio/);
    assert.ok(recta && medio, `${e.titulo}: explica sin la recta o el medio`);
    assert.equal(recta[1], f1(Math.hypot(d, b - a)), `${e.titulo}: la recta de A a B`);
    assert.equal(medio[1], f1(Math.hypot(d / 2, a) + Math.hypot(d / 2, b)), `${e.titulo}: el camino que toca en el medio`);
    for (const k of [recta[1], medio[1]]) assert.ok(e.alternativas.includes(`${k} ${u}`), `${e.titulo}: falta la alternativa ${k} ${u}`);
    vistos++;
  }
  assert.ok(vistos >= 3);
});

// Auditoría (2 dic): el distractor «ancho y largo suman toda la malla» (RMP230) del biohuerto de lados enteros valía
// 4 · ⌊P/4⌋ · ⌈P/4⌉ (3 480 m² con 118 m), que no sale de ningún error; con ancho + largo = P y lados enteros, lo mayor es
// ⌊P/2⌋ · ⌈P/2⌉ (59 · 59 = 3 481).
test('suma fija, biohuerto de lados enteros: el distractor de la malla entera vale lo que dice su error', () => {
  const i = def.ideas.find(x => x.id === 'suma-fija');
  let vistos = 0;
  for (let s = 0; s < 400; s++) for (const a of [i.ahoraTu.generar(s)]) {
    const t = plano(a.pregunta);
    if (!/biohuerto rectangular, con lados de metros enteros/.test(t)) continue;
    const [Pm] = re(t, `Con ${N} m de malla`), o = a.opciones.find(x => x.error === 'RMP230');
    if (!o) continue;
    assert.equal(valorDe(o.texto), todosMejores(1, Pm - 1, x => x * (Pm - x)).m, `${s}: «${t}» → ${o.texto}`);
    vistos++;
  }
  assert.ok(vistos >= 10, `vistos: ${vistos}`);
});

// Lector en frío (2 dic), ronda 1: lo que se corrigió y no debe volver.
test('lector en frío: «pie» definido, Predice sin el peso total, ejemplos del tablero con fichas, vehículo dibujado', () => {
  const idea = id => def.ideas.find(x => x.id === id);
  const conPies = [];
  for (const e of idea('reflejo').ejemplos) if (/pies/.test(plano(e.enunciado))) conPies.push(e.datos.map(plano));
  for (let s = 0; s < 40; s++) for (const x of [idea('reflejo').ahoraTu.generar(s), idea('reflejo').resuelve.generar(s)]) if (/pies/.test(plano(x.pregunta || x.enunciado))) conPies.push(x.datos.map(plano));
  assert.ok(conPies.length > 20);
  for (const d of conPies) assert.ok(d.some(l => /^Pie de un punto:/.test(l)), `falta qué es el pie: ${d.join(' | ')}`);
  assert.ok(def.glosario.some(t => t.termino === 'pie'));
  assert.ok(!idea('cota-y-caso').predice.datos.map(plano).join(' ').includes('382,5'), 'los Datos de Predice no dan el peso total');
  for (const e of idea('encaje').ejemplos) assert.match(plano(e.enunciado), /fichas/, `${e.titulo}: no pregunta por fichas`);
  for (let s = 0; s < 20; s++) { const d = idea('cota-y-caso').ahoraTu.generar(s).dibujo.datos; assert.ok((d.filas || []).length >= 1, `semilla ${s}: sin vehículo dibujado`); }
  assert.match(plano(idea('encaje').mundo.pregunta.texto), /como máximo/);
  assert.ok(!/lago/.test(idea('reflejo').ejemplos.map(e => plano(e.enunciado)).join(' ')), 'el dibujo dice río: el enunciado también');
});
