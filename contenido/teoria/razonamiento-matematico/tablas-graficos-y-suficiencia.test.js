// Pruebas propias de «Tablas, gráficos y suficiencia de datos» (Etapa 16). Rehacen aparte, sin el código de la unidad,
// las respuestas de los ejemplos, las predicciones y los ejercicios generados: leen lo que ve el alumno (el enunciado y
// los datos de la figura) y buscan la respuesta por fuerza bruta o con otra cuenta. Además: una sola opción correcta,
// distractores lejos de la correcta, misiones, texto sin restos y un color por letra.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Ecuacion = require('../../../nucleo/ecuacion.js');
const def = require('./tablas-graficos-y-suficiencia.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const txt = x => (typeof x === 'string' ? x : Ecuacion.texto(x));
const n = s => +String(s).replace(/\s/g, '').replace(',', '.').replace(/[^\d.\-]/g, '');
const idea = id => def.ideas.find(i => i.id === id);
const celda = c => (c === '' || c === null || c === undefined ? null : Array.isArray(c) ? celda(c[0]) : typeof c === 'object' ? c.t : String(c));

// ---------- Resolvedores aparte: de la figura (y el enunciado) a la respuesta ----------
// Tabla con totales: se completan las casillas vacías o con «?» probando valores hasta que filas y columnas cuadren.
function completaTabla(d) {
  const m = d.celdas.map(r => r.map(c => { const t = celda(c); return t === null || t === '?' ? null : n(t); }));
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    for (let f = 0; f < 3; f++) { const r = m[f], k = r.indexOf(null); if (k >= 0 && r.filter(x => x === null).length === 1) r[k] = k === 2 ? r[0] + r[1] : r[2] - r[1 - k]; }
    for (let c = 0; c < 3; c++) { const col = [m[0][c], m[1][c], m[2][c]], k = col.indexOf(null); if (k >= 0 && col.filter(x => x === null).length === 1) m[k][c] = k === 2 ? col[0] + col[1] : col[2] - col[1 - k]; }
  }
  return m;
}
function pedidaTabla(d) { for (let f = 0; f < d.celdas.length; f++) for (let c = 0; c < d.celdas[f].length; c++) if (celda(d.celdas[f][c]) === '?') return [f, c]; throw new Error('sin «?»'); }
function resolver(ideaId, e) {
  const d = (e.figura || e.dibujo).datos, t = txt(e.enunciado || e.pregunta);
  if (ideaId === 'doble-entrada') { const [f, c] = pedidaTabla(d); return String(completaTabla(d)[f][c]); }
  if (ideaId === 'barras-y-sectores') {
    if (d.escena === 'barras') {
      if (/suman las/.test(t)) return String(d.barras.reduce((a, b) => a + b.v, 0));
      const [, B, A] = t.match(/cabe el valor de «(.+?)» en el de «(.+?)»/), v = x => d.barras.find(b => b.n === x).v;
      return `${Math.round(v(A) / v(B) * 100) / 100}v`;
    }
    const k = d.partes.findIndex(p => p.rot === '?'), T = d.total ? n(d.total.replace('Total:', '')) : null;
    if (/Cuánto mide el ángulo/.test(t)) { const parte = n(t.match(/De ellos, ([\d\s]+)/)[1]); return `${Math.round(360 * parte / T * 100) / 100}°`; }
    if (k >= 0) { const [, B, amt] = d.nota.match(/^(.+): S\/ ([\d\s]+)$/), gb = d.partes.find(p => p.n === B).g, gx = 360 - d.partes.filter((_, i) => i !== k).reduce((a, p) => a + n(p.rot), 0); assert.equal(gx, d.partes[k].g, 'el sector sin ángulo completa 360°'); return `S/${n(amt) / gb * gx}`; }
    const p = d.partes.find(x => x.arco); return String(T * p.g / 360);
  }
  if (ideaId === 'porcentaje-y-base') {
    if (d.escena === 'tabla') { const a = n(celda(d.celdas[0][0])), p = n(celda(d.celdas[0][1])), b = n(celda(d.celdas[1][0])), q = n(celda(d.celdas[1][1])); let ap = 0; for (let k = 0; k < a; k++) ap += p; for (let k = 0; k < b; k++) ap += q; return `${Math.round(ap / (a + b) * 100) / 100}%`; }
    if (d.escena === 'barras') {
      if (d.barras[0].v === null) { const V = d.barras[1].v, p = n(d.nota.match(/Ahora: ([\d,]+) %/)[1]); for (let x = 1; x <= V; x++) if (Math.abs(x + x * p / 100 - V) < 1e-9) return String(x); throw new Error('sin base'); }
      const S = d.barras.reduce((a, b) => a + b.v, 0), [, B] = t.match(/representa «(.+?)»/); return `${Math.round(d.barras.find(b => b.n === B).v / S * 10000) / 100}%`;
    }
    const T = n(d.total.replace('Total:', ''));
    if (d.nota) { const p = n(d.partes[0].rot), q = n(d.nota.match(/: ([\d,]+) %/)[1]); return String(T * p / 100 * q / 100); }
    const [, que] = t.match(/¿Cuántos \S+ (.+)\?$/), ctxNombre = d.partes.map(p => p.n);
    // El sector pedido: el único cuyo nombre (o su palabra clave) aparece en la pregunta.
    const CLAVE = { Otros: 'otro deporte', 'A pie': 'a pie', Combi: 'combi', Bici: 'bicicleta', Moto: 'mototaxi' };
    const k = ctxNombre.findIndex(x => que.toLowerCase().includes((CLAVE[x] || x).toLowerCase()));
    assert.ok(k >= 0, t); return String(T * n(d.partes[k].rot) / 100);
  }
  if (ideaId === 'partidos-y-puntos') {
    const cab = d.columnas.join(','), fila = d.celdas[0].map(celda);
    if (cab === 'Equipos,Partidos') { const N = n(fila[0]); let G = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) G++; return String(G * (/ida y vuelta/.test(t) ? 2 : 1)); }
    if (cab === 'Equipos,Puntos,Empates') { const N = n(fila[0]), S = n(fila[1]); let G = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) G++; for (let E = 0; E <= G; E++) if (3 * (G - E) + 2 * E === S) return String(E); }
    const J = n(fila[0]), pp = n(fila[3]), S = n(fila[4]); for (let g = 0; g <= J; g++) { const em = J - pp - g; if (em >= 0 && 3 * g + em === S) return String(g); }
  }
  if (ideaId === 'tabla-de-goles') {
    const T = d.celdas.map(r => r.map(c => (celda(c) === '?' ? null : n(celda(c))))), falta = T.flat().includes(null);
    if (falta) { const gf = T.reduce((a, r) => a + (r[0] ?? 0), 0), gc = T.reduce((a, r) => a + (r[1] ?? 0), 0); return String(Math.abs(gf - gc)); }
    const m = d.nota ? d.nota.match(/ (\d+) – .+ (\d+)$/) : null, s = new Set();
    for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) for (let c = 0; c <= 8; c++) for (let dd = 0; dd <= 8; dd++) for (let e2 = 0; e2 <= 8; e2++) for (let f = 0; f <= 8; f++)
      if (a + c === T[0][0] && b + dd === T[0][1] && b + e2 === T[1][0] && a + f === T[1][1] && dd + f === T[2][0] && c + e2 === T[2][1] && (!m || (a === +m[1] && b === +m[2]))) s.add(m ? `${e2}-${f}` : String(e2 + f));
    assert.equal(s.size, 1, `una sola respuesta: ${t}`);
    const r = [...s][0]; if (!m) return r;
    const [p, q] = r.split('-').map(Number), [, Y, Z] = d.filas; return p === q ? `Empataron ${p} a ${q}` : p > q ? `${Y} ganó ${p} a ${q}` : `${Z} ganó ${q} a ${p}`;
  }
  // Suficiencia: los datos se leen de las tarjetas y se prueban todos los casos de 1 a 60.
  const pregunta = d.pregunta, infos = d.infos.map(i => i.t);
  const cond = s => { let m;
    if ((m = s.match(/^En total son (\d+)/))) return (x, y) => x + y === +m[1];
    if ((m = s.match(/^Gastó S\/ (\d+): cada cuaderno cuesta S\/ (\d+) y cada lapicero, S\/ (\d+)/))) return (x, y) => m[2] * x + m[3] * y === +m[1];
    if ((m = s.match(/^Entre todas las monedas hay S\/ (\d+)/))) return (x, y) => 2 * x + 5 * y === +m[1];
    if ((m = s.match(/suman (\d+) patas/))) return (x, y) => 2 * x + 4 * y === +m[1];
    if ((m = s.match(/suman (\d+) ruedas/))) return (x, y) => 2 * x + 3 * y === +m[1];
    if ((m = s.match(/^Hay (\d+) .+ más que /))) return (x, y) => x - y === +m[1];
    if ((m = s.match(/es el (doble|triple|cuádruple) del número/))) return (x, y) => x === { doble: 2, triple: 3, cuádruple: 4 }[m[1]] * y;
    if ((m = s.match(/se duplicaran, en total serían (\d+)/))) return (x, y) => 2 * x + 2 * y === +m[1];
    if ((m = s.match(/^Hay (\d+) /))) return (x, y) => y === +m[1];
    throw new Error(`dato sin leer: ${s}`); };
  const primero = /cuadernos hay|gallinas hay|monedas de S\/ 2 hay|bicicletas hay/.test(pregunta), segundo = /lapiceros hay|cuyes hay|monedas de S\/ 5 hay|triciclos hay/.test(pregunta);
  const f = /en total/.test(pregunta) ? (x, y) => x + y : / más que /.test(pregunta) ? (x, y) => x - y : primero ? x => x : segundo ? (x, y) => y : null;
  assert.ok(f, pregunta);
  const resp = cs => { const r = new Set(); for (let x = 1; x <= 60; x++) for (let y = 1; y <= 60; y++) if (cs.every(c => c(x, y))) r.add(f(x, y)); return [...r]; };
  const cs = infos.map(cond);
  if (cs.length === 1) { const r = resp(cs); assert.ok(r.length >= 1); return r.length === 1 ? `Sí alcanza: la respuesta es ${r[0]}` : 'No alcanza: hay más de una respuesta'; }
  const a = resp([cs[0]]).length === 1, b = resp([cs[1]]).length === 1, j = resp(cs).length;
  assert.ok(j >= 1, 'datos compatibles');
  return ['El dato I alcanza solo; el II, no', 'El dato II alcanza solo; el I, no', 'Hacen falta los dos datos juntos', 'Cada dato alcanza por separado', 'Ni con los dos datos juntos alcanza'][a && b ? 3 : a ? 0 : b ? 1 : j === 1 ? 2 : 4];
}
// Deja una respuesta escrita y una resuelta aparte en la misma forma, para compararlas.
const forma = s => { const t = String(s); return /alcanza|Empataron|ganó/.test(t) ? t : t.replace(/\s/g, '').replace(',', '.').replace(/veces|vez/, 'v').replace(/[a-zñáéíóú]+$/i, x => (x === 'v' ? x : '')); };
const igual = (escrita, aparte) => { const a = forma(escrita), b = forma(aparte); return a === b || (parseFloat(a.replace('S/', '')) === parseFloat(b.replace('S/', '')) && a.replace(/[\d.]/g, '') === b.replace(/[\d.]/g, '')); };

test('los 90 ejemplos: la respuesta es la del resolvedor aparte, y con alternativas la letra es la suya', () => {
  let k = 0;
  for (const i of def.ideas) for (const [j, e] of i.ejemplos.entries()) {
    const aparte = resolver(i.id, e), escrita = txt(e.respuesta).replace(/^[A-E], /, '');
    const valor = /alcanza|Empataron|ganó/.test(escrita) ? escrita : escrita.replace(/^(S\/ [\d\s,]+|[\d\s,]*\d(?: %|°| veces| vez)?).*$/, '$1');
    assert.ok(igual(valor, aparte), `${i.id} ejemplo ${j + 1}: dice «${escrita}», aparte sale «${aparte}»`);
    if (e.alternativas) { const letra = e.respuesta[0].negrita; assert.ok(igual(e.alternativas['ABCDE'.indexOf(letra)], aparte), `${i.id} ejemplo ${j + 1}: la letra ${letra}`); assert.equal(e.alternativas.filter(a => igual(a, aparte)).length, 1); }
    k++;
  }
  assert.equal(k, 90);
});

test('«Ahora tú» (300 semillas) y «Así se resuelve» (150): la correcta es la del resolvedor aparte, y ninguna otra lo es', () => {
  for (const i of def.ideas) {
    const tipos = new Set();
    for (let s = 0; s < 300; s++) {
      const a = i.ahoraTu.generar(s), aparte = resolver(i.id, a), bien = a.opciones.filter(o => o.correcta);
      assert.equal(bien.length, 1); assert.equal(a.opciones.length, 4, `${i.id} ${s}`);
      assert.ok(igual(bien[0].texto, aparte), `${i.id} ahora tú ${s}: «${bien[0].texto}» y aparte «${aparte}»`);
      for (const o of a.opciones.filter(o => !o.correcta)) {
        assert.ok(!igual(o.texto, aparte), `${i.id} ${s}: dos correctas`);
        const x = parseFloat(forma(o.texto).replace('S/', '')), c = parseFloat(forma(bien[0].texto).replace('S/', ''));
        if (!/alcanza|Empataron|ganó|datos/.test(o.texto + bien[0].texto)) assert.ok(Math.abs(x - c) >= 0.02 * Math.abs(c), `${i.id} ${s}: «${o.texto}» a menos del 2 % de «${bien[0].texto}»`);
        assert.ok(o.error && o.siFuera, `${i.id} ${s}`);
      }
      tipos.add(s % 3);
    }
    for (let s = 0; s < 150; s++) { const r = i.resuelve.generar(s); assert.ok(igual(txt(r.respuesta).replace(/^(S\/ [\d\s,]+|[\d\s,]*\d(?: %|°| veces| vez)?).*$/, '$1'), resolver(i.id, r)), `${i.id} resuelve ${s}: «${txt(r.respuesta)}» y aparte «${resolver(i.id, r)}»`); }
  }
});

test('las predicciones, resueltas aparte', () => {
  const ok = id => idea(id).predice.opciones.find(o => o.correcta).texto;
  assert.equal(ok('doble-entrada'), String(120 - 48 - 37));
  assert.equal(120 - 65 - 20, 35, 'por la columna da lo mismo');
  assert.equal(ok('barras-y-sectores'), '1,2 veces'); assert.equal(60 / 50, 1.2); assert.equal((60 - 40) / (50 - 40), 2);
  let ap = 0; for (let k = 0; k < 40; k++) ap += 0.5; for (let k = 0; k < 10; k++) ap += 1;
  assert.equal(ok('porcentaje-y-base'), `${ap / 50 * 100} %`);
  let G = 0; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) G++;
  assert.equal(ok('partidos-y-puntos'), `${3 * G - 16} partidos`); assert.equal(7 + 4 + 3 + 2, 16);
  assert.equal(resolver('tabla-de-goles', { pregunta: 'x', dibujo: idea('tabla-de-goles').predice.dibujo }), ok('tabla-de-goles'));
  // Suficiencia: todos los precios enteros que cumplen 3x + 2y = 16 dan el mismo total de 6 cuadernos y 4 lapiceros.
  const tot = new Set(); let casos = 0; for (let x = 1; x <= 16; x++) for (let y = 1; y <= 16; y++) if (3 * x + 2 * y === 16) { tot.add(6 * x + 4 * y); casos++; }
  assert.equal(casos, 2); assert.deepEqual([...tot], [32]); assert.match(ok('suficiencia'), /S\/ 32/);
});

test('«En el mundo», resuelto aparte', () => {
  const ok = id => idea(id).mundo.pregunta.opciones.find(o => o.correcta).texto;
  assert.equal(ok('doble-entrada'), 'Cerca de 542 000'); assert.equal(631000 + 542000, 1173000);
  assert.equal(ok('barras-y-sectores'), `${24 * 90 / 360} horas`);
  assert.equal(ok('porcentaje-y-base'), 'Cerca de 27,6 %'); assert.equal(Math.round((25.4 - 19.9) / 19.9 * 1000) / 10, 27.6);
  assert.equal(ok('partidos-y-puntos'), `${3 * 6 - 15} partidos`);
  assert.equal(ok('tabla-de-goles'), String(2 * 172));
});

test('las misiones: no están cumplidas al abrir y solo las cumple un caso del juego', () => {
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(base), i.id);
    const cumplen = Teoria.grilla(j.controles).filter(v => j.mision.logrado(Object.assign({}, base, v)));
    assert.equal(cumplen.length, 1, `${i.id}: ${JSON.stringify(cumplen)}`);
  }
});

test('el texto no trae «_», «^», NaN, undefined, «[object Object]» ni un decimal con punto, tampoco en 60 semillas de los ejercicios', () => {
  const todo = [];
  const junta = x => { if (x === null || x === undefined) return; if (typeof x === 'string') todo.push(x); else if (Array.isArray(x)) x.forEach(junta); else if (typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!['figura', 'dibujo', 'revelar', 'datos', 'simbolo', 'id', 'error', 'pieza', '_caso'].includes(k) || (k === 'datos' && Array.isArray(v) && typeof v[0] === 'string')) junta(v); };
  junta(def.glosario); junta(def.historia);
  for (const i of def.ideas) { junta([i.lee, i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien, i.predice, i.mira.pasos, i.regla, i.mundo, i.ejemplos]); for (let s = 0; s < 60; s++) junta([i.ahoraTu.generar(s), i.resuelve.generar(s)]); }
  assert.ok(todo.length > 5000);
  for (const t of todo) assert.ok(!/[_^]|NaN|undefined|\[object|Infinity|\bnull\b|\d\.\d/.test(t), t); // «\d.\d»: decimal con punto (auditoría, 10 dic)
});

test('cada papel tiene su color en toda la unidad (molde §5b): sin verde, y GF naranja y GC turquesa', () => {
  const fichas = [], junta = x => { if (Array.isArray(x)) x.forEach(junta); else if (x && typeof x === 'object') { if (x.v && x.t !== undefined) fichas.push(x); for (const v of Object.values(x)) junta(v); } };
  junta(def.ideas.map(i => [i.lee, i.juega.leyenda, i.mira, i.regla, i.ejemplos]));
  for (const i of def.ideas) for (let s = 0; s < 30; s++) junta([i.ahoraTu.generar(s), i.resuelve.generar(s)]);
  assert.ok(fichas.length > 300);
  for (const f of fichas) { assert.ok(['c-o', 'c-i', 'c-f', 'c-h'].includes(f.v), `${f.t} en ${f.v}`); if (f.t === 'GF') assert.equal(f.v, 'c-o'); if (f.t === 'GC') assert.equal(f.v, 'c-i'); if (/°$/.test(f.t) && f.v !== 'c-f') assert.equal(f.v, 'c-h', f.t); }
});

test('la letra correcta de los ejemplos de nivel 3 se reparte: seis veces cada una', () => {
  const L = {}; for (const i of def.ideas) for (const e of i.ejemplos) if (e.alternativas) L[e.respuesta[0].negrita] = (L[e.respuesta[0].negrita] || 0) + 1;
  assert.deepEqual(L, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('validador con calidad 2 simulada, 200 semillas: sin hallazgos', () => {
  const c = require('../../../catalogo/cursos/razonamiento-matematico.json').unidades.find(u => u.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: c.temas, semillas: 200 });
  assert.deepEqual(p, [], p.join('\n'));
});

test('suficiencia sin fugas de forma (400 semillas de «Ahora tú»): ninguna opción es la correcta más de 4 de cada 10 veces que sale, ni la más larga ni la más corta pasan del 35 %', () => {
  const i = idea('suficiencia'), sale = {}, acierta = {}; let larga = 0, corta = 0;
  for (let s = 0; s < 400; s++) {
    const op = i.ahoraTu.generar(s).opciones, L = op.map(o => o.texto.length), c = op.findIndex(o => o.correcta);
    if (L[c] === Math.max(...L)) larga += 1 / L.filter(x => x === L[c]).length;
    if (L[c] === Math.min(...L)) corta += 1 / L.filter(x => x === L[c]).length;
    for (const o of op) { const t = o.texto.replace(/\d+/g, '#'); sale[t] = (sale[t] || 0) + 1; if (o.correcta) acierta[t] = (acierta[t] || 0) + 1; }
  }
  for (const t in sale) assert.ok((acierta[t] || 0) / sale[t] <= 0.4, `«${t}»: correcta ${acierta[t]} de ${sale[t]} veces`);
  assert.ok(larga / 400 <= 0.35 && corta / 400 <= 0.35, `más larga ${larga}, más corta ${corta}`);
});

// Auditoría (10 dic): la correcta de un ejercicio numérico no se adivina por su valor. Antes, en «Ahora tú», la casilla de
// la tabla de goles era la menor en 52 de cada 100, el partido en 91, el porcentaje de una barra en todos y el porcentaje
// «de ellos» en todos.
test('«Ahora tú» numérico (600 semillas): en cada tipo, la correcta no es la menor ni la mayor más de 4 de cada 10 veces', () => {
  const valor = t => { const m = String(t).replace(/(\d) (\d)/g, '$1$2').match(/\d+(,\d+)?/g); return m && m.length === 1 ? +m[0].replace(',', '.') : null; };
  for (const i of def.ideas) {
    const cuenta = {};
    for (let s = 0; s < 600; s++) {
      const op = i.ahoraTu.generar(s).opciones, xs = op.map(o => valor(o.texto));
      if (xs.some(x => x === null)) continue;
      const c = xs[op.findIndex(o => o.correcta)], k = cuenta[s % 3] = cuenta[s % 3] || { n: 0, min: 0, max: 0 };
      k.n++; if (c === Math.min(...xs)) k.min++; if (c === Math.max(...xs)) k.max++;
    }
    for (const [t, k] of Object.entries(cuenta)) if (k.n >= 50) { assert.ok(k.min / k.n <= 0.4, `${i.id} tipo ${t}: la menor ${k.min} de ${k.n}`); assert.ok(k.max / k.n <= 0.4, `${i.id} tipo ${t}: la mayor ${k.max} de ${k.n}`); }
  }
});

// ---------- Mesa 3D «Gráficos con volumen»: cuándo se cumple cada reto y qué dice la lectura ----------
test('laboratorio: los retos de «Gráficos con volumen» se cumplen solo con lo que piden', () => {
  const mesa = def.laboratorio.find(m => m.id === 'graficos-3d'), [pilas, torta, cajas, tabla, guarda] = mesa.invitaciones.map(i => i.logrado);
  const casos = ['pilas', 'torta', 'cajas', 'tabla'], lugares = ['cerca', 'medio', 'lejos'], todos = [];
  for (const caso of casos) for (let u = 1; u <= 8; u++) for (const p of lugares) todos.push({ caso, u, p });
  const cumplen = f => todos.filter(v => f(v, [])).map(v => `${v.caso} ${v.u} ${v.p}`);
  assert.deepEqual(cumplen(pilas), ['pilas 3 lejos']);                                  // A tiene 3 kg
  assert.deepEqual(cumplen(torta), ['torta 6 cerca']);                                  // fresa: 6 alumnos
  assert.deepEqual(cumplen(cajas), ['cajas 8 cerca', 'cajas 8 medio', 'cajas 8 lejos']); // 2 × 4 = 8
  // Mañana 4 + u + 3 y tarde 5 + 4 + 3 = 12: iguales solo con u = 5. El `bien` escribe esas dos sumas.
  assert.deepEqual(cumplen(tabla), ['tabla 5 cerca', 'tabla 5 medio', 'tabla 5 lejos']);
  assert.match(mesa.invitaciones[3].bien, /12: la mañana 4 \+ 5 \+ 3 y la tarde 5 \+ 4 \+ 3/);
  // Ningún reto de un gráfico se cumple en otro gráfico con el mismo dato y lugar (no se hereda al cambiar de gráfico).
  for (const f of [pilas, torta, cajas, tabla]) for (const v of todos.filter(v => f(v, []))) for (const caso of casos) if (caso !== v.caso)
    for (const g of [pilas, torta, cajas, tabla]) assert.ok(!g(Object.assign({}, v, { caso }), []), `${v.caso} ${v.u} ${v.p} → ${caso}`);
  // El de guardar pide los dos guardados (cerca y lejos, mismo gráfico y mismo dato) y estar en uno de ellos.
  const c = { caso: 'torta', u: 4, p: 'cerca' }, l = { caso: 'torta', u: 4, p: 'lejos' };
  assert.ok(!cumplen(guarda).length);
  assert.ok(!guarda(l, [c]));                                             // uno guardado y el otro solo en pantalla
  assert.ok(guarda(l, [c, l])); assert.ok(guarda(c, [l, c]));
  assert.ok(!guarda({ caso: 'torta', u: 4, p: 'medio' }, [c, l]));
  assert.ok(!guarda({ caso: 'torta', u: 5, p: 'lejos' }, [c, l]));         // otro dato
  assert.ok(!guarda({ caso: 'pilas', u: 4, p: 'lejos' }, [c, l]));         // otro gráfico
  assert.ok(!guarda(l, [c, { caso: 'pilas', u: 4, p: 'lejos' }]));
});
test('laboratorio: la lectura de las cajas dice el dato y el volumen, en fracción por debajo del dato de antes', () => {
  const mesa = def.laboratorio.find(m => m.id === 'graficos-3d');
  const lee = u => mesa.lectura({ caso: 'cajas', u, p: 'medio' }).map(x => (typeof x === 'string' ? x : x.t)).join('');
  assert.equal(lee(8), 'Dato: 2 veces el de antes. Volumen: 8 veces');        // 2³ = 8
  assert.equal(lee(4), 'Dato: 1 vez el de antes. Volumen: 1 vez');
  assert.equal(lee(6), 'Dato: 1,5 veces el de antes. Volumen: unas 3,38 veces');   // 1,5³ = 3,375
  assert.equal(lee(1), 'Dato: 1/4 del de antes. Volumen: 1/64 del de antes');             // (1/4)³
  assert.equal(lee(3), 'Dato: 3/4 del de antes. Volumen: 27/64 del de antes');            // 3³ = 27, 4³ = 64
  // El volumen no lleva el color del dato.
  assert.equal(mesa.lectura({ caso: 'cajas', u: 8, p: 'medio' }).filter(x => x && x.v === 'c-o').length, 1);
});
