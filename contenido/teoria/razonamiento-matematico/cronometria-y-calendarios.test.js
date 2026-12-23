// Pruebas propias de «Relojes y calendarios» (etapa 14, 3 dic 2026). Rehacen las cuentas por otro camino, sin las
// funciones de la unidad: leen el enunciado que ve el alumno y buscan la respuesta minuto a minuto (la hora del día, el
// reloj que adelanta), con las agujas recorridas en pasos de 1/11 de minuto (la hora que pide un ángulo) y con Date de
// JavaScript (los días de la semana y los años bisiestos), en 400 semillas de «Ahora tú» y 200 de «Así se resuelve».
// Además: predicciones, misiones y «En el mundo» resueltos aparte, fechas de los ejemplos contra Date, colores por letra,
// texto sin «_», «^», NaN ni undefined, y el validador con calidad 2 simulada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./cronometria-y-calendarios.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t || x.negrita || '') : String(x));
const correcta = ops => ops.find(o => o.correcta).texto;

// ---------- Resolvedores aparte ----------
const NUM = { doble: 2, triple: 3, 'cuádruple': 4, 'quíntuple': 5 };
const PARTE = { mitad: 2, 'tercera parte': 3, 'cuarta parte': 4, 'quinta parte': 5, 'sexta parte': 6, 'séptima parte': 7 };
const hhmm = min => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
// La hora del día: se prueba cada minuto del tramo; P y F en minutos.
function resHora(t) {
  let desde = 0, hasta = 24;
  const m = t.match(/va de las (\d+):00 a las (\d+):00/);
  if (m) { desde = +m[1]; hasta = +m[2]; }
  let cumple;
  let r;
  if ((r = t.match(/pasaron son (\d+) veces las que faltan/))) cumple = (P, F) => P === +r[1] * F;
  else if ((r = t.match(/pasaron son el (doble|triple|cuádruple|quíntuple) de las que faltan/))) cumple = (P, F) => P === NUM[r[1]] * F;
  else if ((r = t.match(/pasaron exceden en (\d+) a las que faltan/))) cumple = (P, F) => P - F === 60 * +r[1];
  else if ((r = t.match(/faltan[^.]* son (\d+) veces las que pasaron/))) cumple = (P, F) => F === +r[1] * P;
  else if ((r = t.match(/faltan[^.]* son el (doble|triple|cuádruple|quíntuple) de las que pasaron/))) cumple = (P, F) => F === NUM[r[1]] * P;
  else if ((r = t.match(/pasaron son la (mitad|tercera parte|cuarta parte|quinta parte|sexta parte|séptima parte) de las que faltan/))) cumple = (P, F) => PARTE[r[1]] * P === F;
  else if ((r = t.match(/faltan[^.]* son la (mitad|tercera parte|cuarta parte|quinta parte|sexta parte|séptima parte) de las que pasaron/))) cumple = (P, F) => PARTE[r[1]] * F === P;
  else if ((r = t.match(/faltan[^.]* son los (\d+)\/(\d+) de las que pasaron/))) cumple = (P, F) => +r[2] * F === +r[1] * P;
  else throw new Error(`no leo: ${t}`);
  const sols = [];
  for (let x = desde * 60; x <= hasta * 60; x++) if (cumple(x - desde * 60, hasta * 60 - x)) sols.push(x);
  assert.equal(sols.length, 1, `una sola hora: ${t}`);
  return hhmm(sols[0]);
}
// El ángulo: cada aguja se mide desde las 12 en grados, con la hora y los minutos ya sumados.
const angMenor = (h, m) => { const mm = (h % 12) * 60 + m, hor = mm * 360 / 720, min = (m * 360 / 60) % 360, d = Math.abs(hor - min) % 360; return Math.min(d, 360 - d); };
const grados = x => `${String(Math.round(x * 10) / 10).replace('.', ',')}°`;
function resAngulo(t) {
  let r = t.match(/ángulo (menor|mayor) forman las agujas de un reloj a las (\d+):(\d+)/);
  if (r) { const a = angMenor(+r[2], +r[3]); return grados(r[1] === 'menor' ? a : 360 - a); }
  r = t.match(/marca las (\d+):(\d+)\. ¿Qué ángulo menor formarán sus agujas dentro de (?:(\d+) h )?(?:(\d+) min)?/);
  const total = (+r[1] * 60 + +r[2] + 60 * (+r[3] || 0) + (+r[4] || 0)) % 720;
  return grados(angMenor(Math.floor(total / 60), total % 60));
}
// La hora por el ángulo: se recorren los minutos de esa hora en pasos de 1/11 (todas las respuestas posibles caen ahí).
function resHoraAngulo(t) {
  const r = t.match(/entre (?:la|las) (\d+) y (?:la|las) (\d+)/), h = +r[1];
  let theta, cual = 1;
  if (/se juntan/.test(t)) theta = 0;
  else if (/opuestas/.test(t)) theta = 180;
  else { const q = t.match(/ángulo de (\d+)° por (primera|segunda) vez/); theta = +q[1]; cual = q[2] === 'primera' ? 1 : 2; }
  const hits = [];
  for (let k = 0; k < 660; k++) if (Math.abs(angMenor(h, k / 11) - theta) < 1e-9) hits.push(k);
  assert.ok(hits.length >= cual, t);
  if (theta === 0 || theta === 180) assert.equal(hits.length, 1, `una sola vez: ${t}`);
  const k = hits[cual - 1], ent = Math.floor(k / 11), fr = k % 11;
  return `${h} h ${ent}${fr ? ` ${fr}/11` : ''} min`;
}
// El reloj que adelanta: se avanza minuto a minuto de hora real.
function resAdelanto(t) {
  let r = t.match(/se puso en hora a las (\d+):00 y (adelanta|atrasa) (\d+) minutos? por cada hora real\. ¿Qué hora marca cuando la hora real es (\d+):(\d+)/);
  const sg = x => (x === 'adelanta' ? 1 : -1);
  // La marca va en segundos: g minutos por hora son g segundos por minuto.
  if (r) { let marca = +r[1] * 60 * 60; for (let x = +r[1] * 60; x < +r[4] * 60 + +r[5]; x++) marca += 60 + sg(r[2]) * +r[3]; return hhmm(Math.round(marca / 60)); }
  r = t.match(/se puso en hora a las (\d+):00 y (adelanta|atrasa) (\d+) minutos? por cada hora real\. Ahora marca las (\d+):(\d+)/);
  if (r) { const sols = []; for (let x = +r[1] * 60; x < 24 * 60; x++) { const marca = x + sg(r[2]) * +r[3] * (x - +r[1] * 60) / 60; if (Math.abs(marca - (+r[4] * 60 + +r[5])) < 1e-9) sols.push(x); } assert.equal(sols.length, 1, t); return hhmm(sols[0]); }
  r = t.match(/(adelanta|atrasa) (\d+) minutos? por (hora|día)\. Hoy se puso en hora/);
  // Vuelve a marcar bien cuando el desfase junta 12 horas (720 minutos): se avanza hora por hora.
  const porHora = r[3] === 'hora' ? +r[2] : +r[2] / 24;
  let h = 1; while (Math.abs((porHora * h) % 720) > 1e-9 && h < 24 * 4000) h++;
  return `${h / 24} días`;
}
// Días de la semana con Date: 0 = lunes.
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
const dow = (y, m, d) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
function resSemana(t) {
  let r = t.match(/Hoy es ([a-záé]+)\. ¿Qué día de la semana (será dentro de|fue hace) (\d+) días/);
  if (r) {
    // Se cuenta día por día en un calendario real que empieza en ese día.
    let y = 2025, m = 0, d = 1; while (DIAS[dow(y, m, d)] !== r[1]) d++;
    const x = new Date(Date.UTC(y, m, d + (r[2] === 'fue hace' ? -1 : 1) * +r[3]));
    return DIAS[(x.getUTCDay() + 6) % 7];
  }
  r = t.match(/el (\d+) de ([a-z]+) fue ([a-záé]+)\. ¿Qué día de la semana fue el (\d+) de ([a-z]+) de ese mismo año/);
  if (r) {
    // Se prueba en un año normal y en uno bisiesto: si el tramo pasa por febrero, la respuesta no sería única.
    const res = new Set([2025, 2028].map(y => {
      const D = (Date.UTC(y, MESES.indexOf(r[5]), +r[4]) - Date.UTC(y, MESES.indexOf(r[2]), +r[1])) / 864e5;
      return DIAS[(DIAS.indexOf(r[3]) + D % 7 + 7) % 7];
    }));
    assert.equal(res.size, 1, `una sola respuesta: ${t}`);
    return [...res][0];
  }
  r = t.match(/Un mes de 31 días tiene cinco ([a-záé]+), cinco ([a-záé]+) y cinco ([a-záé]+)\. ¿Qué día de la semana es el 1/);
  const pl = s => DIAS.find(x => x === s || x + 's' === s);
  // Se prueban los siete días de partida y se cuentan los que salen cinco veces.
  const sols = [];
  for (let ini = 0; ini < 7; ini++) {
    const cuenta = Array(7).fill(0); for (let k = 0; k < 31; k++) cuenta[(ini + k) % 7]++;
    const cinco = DIAS.filter((_, i) => cuenta[i] === 5);
    if ([r[1], r[2], r[3]].map(pl).every(x => cinco.includes(x))) sols.push(DIAS[ini]);
  }
  assert.equal(sols.length, 1, t);
  return sols[0];
}
function resAnio(t) {
  const r = t.match(/El (\d+) de ([a-z]+) de (\d+) (?:cae|cayó) ([a-záé]+)\. ¿Qué día de la semana (?:cae|cayó) el (\d+) de ([a-z]+) de (\d+)/);
  assert.equal(DIAS[dow(+r[3], MESES.indexOf(r[2]), +r[1])], r[4], `el dato es verdad: ${t}`);
  return DIAS[dow(+r[7], MESES.indexOf(r[6]), +r[5])];
}
const RES = { 'que-hora-es': resHora, 'angulo-agujas': resAngulo, 'hora-por-angulo': resHoraAngulo, adelantos: resAdelanto, 'dia-de-la-semana': resSemana, bisiestos: resAnio };

test('«Ahora tú» (400 semillas): la opción correcta es la del resolvedor aparte, y ninguna otra lo es', () => {
  for (const i of def.ideas) for (let s = 0; s < 400; s++) {
    const a = i.ahoraTu.generar(s), t = plano(a.pregunta);
    let r; try { r = RES[i.id](t); } catch (e) { throw new Error(`${i.id} ${s}: ${t}: ${e.message}`); }
    assert.equal(correcta(a.opciones), r, `${i.id} ${s}: ${t}`);
    assert.equal(a.opciones.filter(o => o.texto === r).length, 1, `${i.id} ${s}: otra opción con la respuesta`);
    assert.ok(a.opciones.length >= 4, `${i.id} ${s}: ${a.opciones.length} opciones`);
  }
});

test('«Así se resuelve» (200 semillas): la respuesta es la del resolvedor aparte', () => {
  for (const i of def.ideas) for (let s = 0; s < 200; s++) {
    const r = i.resuelve.generar(s), t = plano(r.enunciado);
    let x; try { x = RES[i.id](t); } catch (e) { throw new Error(`${i.id} ${s}: ${t}: ${e.message}`); }
    assert.ok(plano(r.respuesta).includes(x), `${i.id} ${s}: ${t} → ${plano(r.respuesta)}`);
  }
});

test('las fechas de los ejemplos y de las predicciones dicen el día que da el calendario', () => {
  const todo = JSON.stringify(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.ejemplos, i.juega.consigna, i.mundo]));
  let n = 0;
  for (const m of todo.matchAll(/(\d+) de ([a-z]+) de (\d{4}) (?:cae|cayó|fue|es|será) ([a-záé]+)/g)) {
    if (!DIAS.includes(m[4])) continue;
    assert.equal(DIAS[dow(+m[3], MESES.indexOf(m[2]), +m[1])], m[4], m[0]); n++;
  }
  assert.ok(n >= 8, `${n} fechas revisadas`);
  // Las del juego y de la predicción de los bisiestos, y la hoja de setiembre.
  assert.equal(dow(2025, 6, 28), 0); assert.equal(dow(2031, 6, 28), 0); assert.equal(dow(2025, 8, 1), 0);
  assert.equal(dow(2027, 0, 10), 6); assert.equal(dow(2028, 0, 10), 0);
});

test('los ejemplos: su respuesta es la del resolvedor aparte cuando el enunciado es de un tipo de la práctica', () => {
  let n = 0;
  for (const i of def.ideas) for (const e of i.ejemplos) {
    const t = plano(e.enunciado);
    let r; try { r = RES[i.id](t); } catch (err) { continue; }
    if (r == null) continue;
    assert.ok(plano(e.respuesta).includes(r), `${i.id} «${e.titulo}»: ${t} → ${plano(e.respuesta)} (aparte: ${r})`); n++;
  }
  assert.ok(n >= 18, `${n} ejemplos revisados`);
});

test('las predicciones, resueltas aparte', () => {
  const c = id => correcta(idea(id).predice.opciones);
  // 7:00 a 13:00, P = 2F.
  assert.equal(resHora('El turno va de las 7:00 a las 13:00. Desde que empezó, las horas que pasaron son el doble de las que faltan para terminar. ¿Qué hora es?'), '11:00');
  assert.match(c('que-hora-es'), /^11:00/);
  assert.equal(grados(angMenor(8, 20)), '130°'); assert.match(c('angulo-agujas'), /130/);
  // Después de las 12:00, se vuelven a juntar a la 1 y 5 5/11 min.
  assert.equal(resHoraAngulo('¿A qué hora, entre la 1 y las 2, se juntan las agujas del reloj?'), '1 h 5 5/11 min');
  assert.match(c('hora-por-angulo'), /1:05/);
  assert.equal(resAdelanto('Un reloj de agujas adelanta 2 minutos por hora. Hoy se puso en hora.'), '15 días'); assert.match(c('adelantos'), /15 días/);
  assert.equal(resSemana('Hoy es lunes. ¿Qué día de la semana será dentro de 100 días?'), 'miércoles'); assert.match(c('dia-de-la-semana'), /[Mm]iércoles/);
  assert.equal(DIAS[dow(2028, 0, 10)], 'lunes'); assert.match(c('bisiestos'), /[Ll]unes/);
});

test('«En el mundo», resuelto aparte', () => {
  const c = id => correcta(idea(id).mundo.pregunta.opciones);
  // 29 de febrero de 2001 a 2100: se prueba cada año con Date.
  let n = 0; for (let y = 2001; y <= 2100; y++) if (new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1) n++;
  assert.equal(n, 24); assert.equal(c('bisiestos'), '24');
  assert.equal(new Date(Date.UTC(2100, 1, 29)).getUTCMonth(), 2, '2100 no tiene 29 de febrero');
  assert.equal(grados(angMenor(10, 10)), '115°');
  // Mitad del año (365 días): 182,5 días después del 1 de enero a las 0:00 es el 2 de julio a las 12:00; el triple:
  // P = 3F → P = 273,75 días → 1 de octubre a las 18:00.
  const x = new Date(Date.UTC(2025, 0, 1) + 273.75 * 864e5);
  assert.deepEqual([x.getUTCMonth(), x.getUTCDate(), x.getUTCHours()], [9, 1, 18]);
  assert.match(c('que-hora-es'), /1 de octubre/);
});

test('las misiones: no están cumplidas al abrir y solo las cumple el caso de la idea', () => {
  const esperado = { 'que-hora-es': v => v.t === 18, 'angulo-agujas': v => v.h === 3 && v.m === 30, 'hora-por-angulo': v => v.m === 16, adelantos: v => v.t === 6, 'dia-de-la-semana': v => v.D === 27, bisiestos: v => v.n === 6 };
  for (const i of def.ideas) {
    const j = i.juega, base = Teoria.inicio(j), sols = Teoria.grilla(j.controles).map(v => Object.assign({}, base, v)).filter(v => j.mision.logrado(v));
    assert.ok(!j.mision.logrado(base), `${i.id}: cumplida al abrir`);
    assert.equal(sols.length, 1, `${i.id}: ${sols.length} casos la cumplen`);
    assert.ok(esperado[i.id](sols[0]), `${i.id}: ${JSON.stringify(sols[0])}`);
  }
  // Las cuentas de las misiones: 18 = 3 × 6; 3:30 → 75°; a las 3:16 las agujas quedan a menos de 3°; 2 × 6 = 12 min;
  // el 28 de setiembre de 2025 fue el último domingo; 2031 es el primer año con el 28 de julio en lunes.
  assert.equal(grados(angMenor(3, 30)), '75°'); assert.ok(angMenor(3, 16) < 3 && angMenor(3, 15) >= 3 && angMenor(3, 17) >= 3);
  assert.equal(DIAS[dow(2025, 8, 28)], 'domingo'); assert.ok(dow(2025, 8, 29) === 0 && dow(2025, 8, 30) === 1);
  assert.deepEqual([2026, 2027, 2028, 2029, 2030, 2031].map(y => dow(y, 6, 28)), [1, 2, 4, 5, 6, 0]);
});

// Todo el texto que ve el alumno (sin funciones ni claves internas).
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!/^(_caso|id|error|pieza|escena|tipo|papel|v|estado|valor|modo|url)$/.test(k)) textos(v, out);
  return out;
}
test('el texto no trae «_», «^», NaN, undefined ni «[object Object]», tampoco en 60 semillas de los ejercicios', () => {
  const todo = textos(def.ideas.map(i => [i.lee, i.predice, i.mira, i.regla, i.mundo, i.ejemplos, i.juega.consigna, i.juega.mision, i.juega.leyenda]).concat([def.glosario, def.historia]));
  for (const i of def.ideas) for (let s = 0; s < 60; s++) { textos(i.ahoraTu.generar(s), todo); textos(i.resuelve.generar(s), todo); }
  for (const t of todo) assert.ok(!/[_^]|NaN|undefined|\[object Object\]/.test(t), t);
});

test('no repite ni contradice a Trigonometría: no dice cuántas veces se juntan las agujas en un día', () => {
  const todo = JSON.stringify(def);
  assert.ok(!/22 veces|11 veces al día|veces al día/.test(todo));
});

test('cada letra tiene su color en toda la unidad (molde §5b)', () => {
  const COLOR = { P: 'c-o', F: 'c-i', H: 'c-i', M: 'c-o', 'θ': 'c-h', g: 'c-i', t: 'c-o', D: 'c-o', r: 'c-i' };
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

// ---------- Auditoría del 3 dic (rutinas/auditoria/razonamiento-matematico.cronometria-y-calendarios.md) ----------
test('auditoría: la hora por un ángulo de cada ejemplo, buscada en pasos de 1/11 de minuto (también «forman 90° por primera vez»)', () => {
  let n = 0;
  for (const e of idea('hora-por-angulo').ejemplos) {
    const t = plano(e.enunciado), r = t.match(/entre (?:la|las) (\d+) y (?:la|las) \d+, (?:las agujas )?(?:forman (?:un ángulo de )?(\d+)° por (primera|segunda) vez|quedan opuestas|se juntan)/);
    if (!r) continue;
    const h = +r[1], th = r[2] ? +r[2] : /opuestas/.test(t) ? 180 : 0, cual = r[3] === 'segunda' ? 2 : 1, hits = [];
    for (let k = 0; k < 660; k++) if (Math.abs(angMenor(h, k / 11) - th) < 1e-9) hits.push(k);
    const k = hits[cual - 1], txt = `${h} h ${Math.floor(k / 11)}${k % 11 ? ` ${k % 11}/11` : ''} min`;
    assert.ok(plano(e.respuesta).includes(txt), `«${e.titulo}»: ${t} → ${plano(e.respuesta)} (aparte: ${txt})`); n++;
  }
  assert.ok(n >= 7, `${n} ejemplos revisados`);
  // Las 12 se escriben 12 también en la cuenta, no «0 h».
  for (const e of idea('hora-por-angulo').ejemplos) assert.ok(!/(^|\D)0\sh\s/.test(plano(e.solucion.map(p => p.ecuacion || ''))), e.titulo);
});

test('auditoría: lo generado concuerda en número y no trae «de el» ni «las 1»', () => {
  const MAL = /\b(faltan|pasaron|sobran) 1 (hora|día)\b|\bde el\b|\b[Ee]ntre las 1 y|lo que falta son 1\b|\blos 1 día\b|\b1 (horas|días|minutos|semanas|años)\b/;
  for (const i of def.ideas) for (let s = 0; s < 120; s++) {
    const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
    const todo = [a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion || ''])];
    const t = plano(todo.flat(4));
    assert.ok(!MAL.test(t), `${i.id} ${s}: «${(t.match(MAL) || [])[0]}»`);
  }
});

test('auditoría: el valor de cada opción incorrecta escrita a mano sale del error que explica', () => {
  const ej = (id, tit) => idea(id).ejemplos.find(e => e.titulo === tit);
  const tiene = (e, x) => assert.ok(e.alternativas.includes(x), `${e.titulo}: falta ${x}`);
  // La feria, 6:00 a 18:00, «triple» leído como doble: 12 h en 3 partes, pasan 2 → 14:00.
  tiene(ej('que-hora-es', 'La feria del parque'), hhmm(6 * 60 + 2 * (12 * 60 / 3)));
  // 6:20 y 6:40 con el horario a 1° por minuto: |200 − 120| − |220 − 240| = 60°.
  tiene(ej('angulo-agujas', 'Dos ángulos de la misma hora'), `${Math.abs(180 + 20 - 120) - Math.abs(180 + 40 - 240)}°`);
  // 720 min a 15 min por día con 24 h en vez de 12: 96 días después del 1 de marzo.
  const x = new Date(Date.UTC(2025, 2, 1) + 96 * 864e5);
  tiene(ej('adelantos', 'La fecha en que acierta'), `${x.getUTCDate()} de ${MESES[x.getUTCMonth()]}`);
  // Fiestas Patrias de 2033 contando solo los dos 29 de febrero: lunes + 2.
  tiene(ej('bisiestos', 'Fiestas Patrias de 2033'), DIAS[(0 + 2) % 7]);
  // El Día del Padre con tres semanas sumadas al primer domingo (del 1 al 7): del 22 al 28.
  assert.ok(idea('dia-de-la-semana').mundo.pregunta.opciones.some(o => o.texto === `Entre el ${1 + 21} y el ${7 + 21} de junio`));
});

test('auditoría: el reloj que vuelve a marcar bien es de agujas, y la regla dice por qué bastan 12 h', () => {
  const ad = idea('adelantos');
  assert.match(ad.predice.pregunta, /de agujas/);
  assert.match(plano(ad.regla.texto), /no distingue/);
  // «esfera» está en el glosario: es una palabra de doble sentido.
  assert.ok(def.glosario.some(g => g.termino === 'esfera'));
});

// ---------- Mesa 1.0: «El reloj de pared» (15 dic 2026; segunda vuelta, 16 dic) ----------
test('mesa del reloj de pared: va primera, sus juegos conservan el id de la idea y lo que se ve sale del motor', () => {
  const [mesa] = def.laboratorio;
  assert.equal(mesa.id, 'reloj-de-pared');
  assert.equal(mesa.pieza, 'rm-reloj-3d');
  // Los juegos de las ideas siguen siendo mesas con el id de la idea (colección y retos guardados no se pierden).
  assert.equal(def.laboratorioJuegos, 'id-de-idea');
  assert.ok(!def.ideas.some(i => i.id === mesa.id));
  assert.deepEqual(mesa.controles.find(c => c.id === 's').opciones.map(o => o.valor), ['reloj', 'espejo', 'adelanta', 'atrasa']);
  // Un reloj, casos a mano: 3:00 → 90°, 10:10 → 115°, 2:30 → 105° (no 120°).
  for (const [t, hora, theta] of [[180, '3:00', 90], [610, '10:10', 115], [150, '2:30', 105]]) {
    const d = mesa.dibujo({ s: 'reloj', t }).datos, [r] = d.relojes;
    assert.equal(r.arco.abre, theta); assert.equal(r.arco.rot, `θ = ${theta}°`); assert.match(d.alt, new RegExp(`a las ${hora}:`));
    assert.match(plano(mesa.lectura({ s: 'reloj', t })), new RegExp(`^${hora} .*θ = ${theta}°$`));
  }
  // En el espejo, a mano: 2:30 se lee 9:30; 10:10, 1:50; 4:00 se lee con el reloj en 8:00.
  assert.match(plano(mesa.lectura({ s: 'espejo', t: 150 })), /marca 2:30 · en el espejo parece marcar 9:30$/);
  assert.match(plano(mesa.lectura({ s: 'espejo', t: 610 })), /parece marcar 1:50$/);
  const esp = mesa.dibujo({ s: 'espejo', t: 150 }).datos.relojes;
  assert.equal(esp[1].espejo, true); assert.equal(esp[1].minutero, 180); assert.equal(esp[1].horario, 285);   // 9:30
  // Se adelanta 4 min por hora: a las 3:00 reales marca 3:12 (arco de 72°); se atrasa 3: a las 4:00 marca 3:48.
  assert.match(plano(mesa.lectura({ s: 'adelanta', t: 180 })), /real 3:00 · marca 3:12 · adelanto A = 12 min/);
  assert.equal(mesa.dibujo({ s: 'adelanta', t: 180 }).datos.relojes[1].arco.abre, 72);
  assert.match(plano(mesa.lectura({ s: 'atrasa', t: 240 })), /real 4:00 · marca 3:48 · atraso A = 12 min/);
  // Arrastrar el minutero al 3 desde las 2:50 lleva a las 3:15; hacia atrás, al 9 desde las 12:05, a las 11:45. Con dos
  // relojes, el punto se mide desde el centro del reloj de la izquierda.
  const ar = mesa.arrastres3d[0], c2 = mesa.dibujo({ s: 'espejo', t: 0 }).datos;
  assert.equal(ar.mover({ x: 1, y: 0 }, { s: 'reloj', t: 170 }).t, 195);
  assert.equal(ar.mover({ x: -1, y: 0 }, { s: 'reloj', t: 5 }).t, 705);
  assert.equal(ar.mover({ x: c2.relojes[0].x * c2.escala + 1, y: 0 }, { s: 'espejo', t: 170 }).t, 195);
  // Cada reto se logra con un solo caso de la grilla, el que dice su «bien».
  const grilla = s => Array.from({ length: 721 }, (_, t) => t).filter(t => s(t));
  const reto = re => mesa.invitaciones.find(x => re.test(x.texto));
  assert.deepEqual(grilla(t => reto(/junta las agujas/).logrado({ s: 'reloj', t })), [262]);
  assert.deepEqual(grilla(t => reto(/en el espejo las agujas parezcan/).logrado({ s: 'espejo', t })), [480]);
  assert.deepEqual(grilla(t => reto(/20 minutos adelante/).logrado({ s: 'adelanta', t })), [300]);
  assert.deepEqual(grilla(t => reto(/marque las 3:48/).logrado({ s: 'atrasa', t })), [240]);
  assert.equal(reto(/junta las agujas/).logrado({ s: 'espejo', t: 262 }), false);
  // Dos horas con el mismo ángulo (minutos enteros): siempre suman 12:00, como dice el «bien» del reto.
  const mismo = reto(/mismo ángulo/);
  for (let a = 1; a < 720; a++) for (const b of [720 - a, (a + 37) % 720]) {
    if (mismo.logrado({ s: 'reloj', t: b }, [{ s: 'reloj', t: a }, { s: 'reloj', t: b }])) assert.equal(a + b, 720, `${a} y ${b}`);
  }
});
