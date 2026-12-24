// Prueba propia de «Petróleo y recursos naturales». La unidad se comprueba como si ya llevara `calidad: 2`. Los números de
// los ejemplos se rehacen aquí por otro camino (masas desde la fórmula, oxígenos contados átomo por átomo, kilos restados).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const U = require('./recursos-naturales.js');
const CAT = require('../../../catalogo/cursos/quimica.json');
for (const r of U.requiere) require('../../..' + r);

const plano = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x.v ? x.t : x.negrita ? plano(x.negrita) : x.llave ? plano(x.llave) + plano(x.nota) : x.sub ? plano(x.sub[1]) : typeof x === 'object' ? plano(Object.values(x)) : String(x));
const idea = id => U.ideas.find(i => i.id === id), E = (id, k) => idea(id).ejemplos[k], res = (id, k) => plano(E(id, k).respuesta);
const AT = { H: 1, C: 12, O: 16, S: 32, Fe: 56, Cu: 64 }, DIG = '₀₁₂₃₄₅₆₇₈₉';
const at = s => { const q = {}; for (const [, e, k] of s.matchAll(/(Cu|Fe|[HCOS])([₀-₉]*)/g)) q[e] = (q[e] || 0) + (k ? +[...k].map(d => DIG.indexOf(d)).join('') : 1); return q; };
const masa = s => Object.entries(at(s)).reduce((t, [e, k]) => t + AT[e] * k, 0);
const o2 = s => { const q = at(s); let O = -(q.O || 0); for (let i = 0; i < q.C; i++) O += 2; for (let i = 0; i < q.H; i += 2) O++; return O / 2; };
const co = (x, d = 3) => { const [e, f] = String(+(+x).toFixed(d)).split('.'); return (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e) + (f ? `,${f}` : ''); };
const alts = (id, k, l, u = '', d = 3) => assert.deepEqual(E(id, k).alternativas.map(plano), l.map(x => co(x, d) + u), `${id} ${k}`);
const correcta = (id, k, v, u = '') => assert.ok(res(id, k).endsWith(co(v) + u), `${id} ${k}: ${res(id, k)} / ${co(v)}${u}`);
const balanceada = ec => { const [a, b] = ec.split(' → ').map(l => l.split(' + ').reduce((t, x) => { const m = /^(\d+ )?(.+)$/.exec(x); for (const [e, k] of Object.entries(at(m[2]))) t[e] = (t[e] || 0) + k * (m[1] ? +m[1] : 1); return t; }, {})); return JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort()); };
const inicial = i => Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
const valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => +(c.min + k * c.paso).toFixed(3)));
const todos = i => i.juega.controles.reduce((l, c) => l.flatMap(v => valores(c).map(x => Object.assign({}, v, { [c.id]: x }))), [inicial(i)]);
const svg = (id, v) => { const d = idea(id).juega.dibujo(v); return Kit.piezas[d.pieza || idea(id).pieza].dibujar(d.datos, d.estado || {}); }, L = (id, v) => plano(idea(id).juega.lectura(v)), n = (s, c) => s.split(c).length - 1;

test('la unidad cumple calidad 2 sin faltas (120 semillas)', () => {
  assert.deepEqual(T.problemas(Object.assign({}, U, { calidad: 2 }), { temas: CAT.unidades.find(u => u.id === U.unidad).temas, semillas: 120 }), []);
});
test('misiones: no se cumplen al abrir ni solas con la animación, y se alcanzan con los controles', () => {
  for (const i of U.ideas) {
    const v0 = inicial(i), M = i.juega.mision, a = i.juega.controles.find(c => c.auto); assert.ok(!M.logrado(v0), i.id);
    for (let x = a.min + 0.013; x < a.max; x += 0.021) assert.ok(!M.logrado(Object.assign({}, v0, { [a.id]: x })), `${i.id} sola en ${x}`);
    const casos = todos(i), k = casos.filter(v => M.logrado(v)).length; assert.ok(k > 0 && k < casos.length / 2, `${i.id}: ${k} de ${casos.length}`);
  }
  const bien = (id, l) => assert.deepEqual(l.map(v => idea(id).juega.mision.logrado(v)), l.map((_, k) => k === 0), id);
  bien('destilar-separa', [{ t: 175 }, { t: 225 }]); bien('octanaje', [{ m: 'c', o: 95 }, { m: 'c', o: 100 }, { m: 'b', o: 95 }]);
  bien('combustion', [{ k: 'carbon', o: 'sobra', t: 4 }, { k: 'metano', o: 'sobra', t: 4 }, { k: 'carbon', o: 'sobra', t: 1 }]); bien('mena-ley-metal', [{ met: 'Cu', ley: 7, rec: 80 }, { met: 'Cu', ley: 7, rec: 85 }]);
});
test('ni «Lee», ni «Juega», ni los Datos ni el dibujo de «Predice» adelantan la respuesta; los títulos tampoco', () => {
  const veda = { 'destilar-separa': /mismas moléculas|no cambia|craque|C₁₀H₂₂/i, octanaje: /energía/i, combustion: /\bCO(?![₀-₉a-zñáéíóú])|monóxido|hollín|incompleta/i, 'mena-ley-metal': /99|pureza|puro/i };
  for (const [id, re] of Object.entries(veda)) { const i = idea(id), j = i.juega;
    assert.doesNotMatch(plano([i.titulo, i.pregunta, i.lee.tarjetas.map(t => [t.titulo, ' ', t.texto, ' ', t.ecuacion || '']), j.consigna, j.mision.texto, j.mision.bien, j.mision.pista, j.voz, j.leyenda.map(l => l.t)]).replace('carbono puro', '').replace('metano puro', ''), id === 'mena-ley-metal' ? /99|pureza|puro/i : re, id);
    for (const v of todos(i).filter((_, k) => k % 3 === 0)) assert.doesNotMatch(L(id, v), re, id);
    const d = i.predice.dibujo; if (id !== 'octanaje') assert.doesNotMatch(Kit.piezas[d.pieza || i.pieza].dibujar(d.datos, d.estado || {}).replace(/¿pureza\?/g, ''), id === 'combustion' ? />\d CO</ : re, `${id}: dibujo`); }
  for (const i of U.ideas) assert.doesNotMatch(i.titulo, /separa|craque|comparaci|poco|CO\b|pureza/i);
});
test('la lectura cuenta lo mismo que el dibujo', () => {
  for (let t = 0; t <= 400; t += 7.3) { const s = svg('destilar-separa', { t }), l = L('destilar-separa', { t }), act = [...s.matchAll(/rec-recoge[^>]*>([^<]+)</g)].map(m => m[1]); assert.ok(act.length >= 1); for (const x of act) assert.ok(l.includes(x), `${t}: ${l} / ${act}`); assert.ok(s.includes(`${Math.round(t)} °C`) && l.includes(`${Math.round(t)} °C`)); }
  for (const m of ['a', 'b', 'c']) for (let o = 80; o <= 100; o += 0.7) { const s = svg('octanaje', { m, o }), l = L('octanaje', { m, o }), k = +/^\d+/.exec(l)[0], q = /data-q="([\d.]+)"/.exec(s); assert.equal(k, Math.round(o)); assert.ok(Math.abs(5 * (n(s, 'rec-iso') + (q ? +q[1] : 0)) - k) < 0.1, `${o}`); assert.equal(/no golpea/.test(l), !/class="rec-golpe"/.test(s)); }
  for (const v of todos(idea('combustion'))) { const s = svg('combustion', v), l = L('combustion', v), O = [...s.matchAll(/>(\d+) O₂</g)].reduce((t, m) => t + +m[1], 0); const k = /(?:quedan|sobran?) (\d+) O₂/.exec(l); assert.equal(k ? +k[1] : 0, O, `${JSON.stringify(v)}: ${l}`); }
  for (const v of todos(idea('mena-ley-metal'))) { const k = /salen ([\d,]+) kg/.exec(L('mena-ley-metal', v))[1]; assert.ok(svg('mena-ley-metal', v).includes(`${k} kg`)); assert.ok(Math.abs(num(k) - (10 * v.ley - 10 * v.ley * (100 - v.rec) / 100)) < 0.051); }
});
const num = t => +t.replace(',', '.');
test('textos: sin guion bajo, NaN ni undefined, en 400 semillas de cada momento generado', () => {
  for (const i of U.ideas) for (let s = 0; s < 400; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); assert.equal(a.opciones.filter(o => o.correcta).length, 1); assert.ok(a.opciones.length >= 4 && a.datos.length); assert.doesNotMatch(plano([a.pregunta, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]), /_|\^|NaN|undefined|\[object/); }
});
test('nivel 3: cinco alternativas distintas, letras C, A, E, B, D y cada incorrecta explicada', () => {
  for (const i of U.ideas) { assert.deepEqual([1, 2, 3].map(k => i.ejemplos.filter(e => e.nivel === k).length), [5, 5, 5]); const n3 = i.ejemplos.filter(e => e.nivel === 3); assert.equal(n3.map(e => plano(e.respuesta)[0]).join(''), 'CAEBD', i.id);
    for (const e of n3) { assert.equal(new Set(e.alternativas).size, 5); const l = plano(e.respuesta)[0]; assert.equal(`${l}, ${e.alternativas['ABCDE'.indexOf(l)]}`, plano(e.respuesta)); const x = plano(e.solucion[e.solucion.length - 1].texto); for (const q of 'ABCDE') if (q !== l) assert.ok(new RegExp(`la ${q} `, 'i').test(x), `${i.id} ${e.titulo}: ${q}`); } }
});
test('la correcta no se delata por ser la más larga en más de un tercio de los ejemplos y predicciones', () => {
  const l = [...U.ideas.map(i => i.predice.opciones.map(o => [plano(o.texto).length, !!o.correcta])), ...U.ideas.flatMap(i => i.ejemplos.filter(e => e.nivel === 3 && !/\d/.test(plano(e.respuesta))).map(e => e.alternativas.map((a, k) => [plano(a).length, 'ABCDE'[k] === plano(e.respuesta)[0]])))];
  const k = l.filter(o => { const c = o.find(x => x[1])[0]; return o.every(x => x[1] || x[0] < c); }).length; assert.ok(k <= l.length / 3, `${k} de ${l.length}`);
});
test('ejemplos de la idea 1 rehechos', () => {
  const id = 'destilar-separa', falta = (a, ...b) => { const q = at(a); for (const x of b) for (const [e, k] of Object.entries(at(x))) q[e] -= k; return q; };
  assert.equal(res(id, 4), `${falta('C₁₀H₂₂', 'C₈H₁₈').C} carbonos`); assert.deepEqual(at(res(id, 8)), falta('C₁₁H₂₄', 'C₅H₁₂')); correcta(id, 9, 200 - 80 - 50, ' L');
  assert.equal(masa('C₇H₁₆') + masa('C₅H₁₀'), masa('C₁₂H₂₆')); const k = 340 / masa('C₁₂H₂₆'); alts(id, 10, [masa('C₅H₁₀'), masa('C₇H₁₆'), k * masa('C₅H₁₀'), 170, k * masa('C₇H₁₆')], ' kg');
  assert.deepEqual(at(E(id, 13).alternativas[1]), falta('C₂₀H₄₂', 'C₈H₁₈', 'C₈H₁₆')); assert.equal(+E(id, 14).alternativas[3], (14 - 6) / 2);
  const T5 = [[-1e9, 30], [30, 200], [150, 275], [250, 350], [350, 1e9]], cu = t => T5.filter(([a, b]) => t >= a && t <= b).length; assert.deepEqual(E(id, 12).alternativas.map(a => cu(parseInt(a, 10))), [2, 2, 2, 2, 1]);
});
test('ejemplos de la idea 2 rehechos', () => {
  const id = 'octanaje', mez = l => l.reduce((t, [v, o]) => t + v * o, 0) / l.reduce((t, [v]) => t + v, 0); correcta(id, 3, 45 / (45 + 5) * 100, ' octanos'); correcta(id, 5, 150 - 1.5 * 94, ' mL'); correcta(id, 7, mez([[20, 84], [20, 96]]), ' octanos'); correcta(id, 8, 34 / 40 * 100, ' octanos'); correcta(id, 9, 160 / 200 * 100, ' octanos');
  let x = 0; while ((160 + x) / (200 + x) < 0.9 - 1e-12) x++; alts(id, 10, [20, 40, x, 160 + x, 200 + x], ' mL'); let y = 0; while (mez([[70 - y, 84], [y, 98]]) < 88 - 1e-9) y++; alts(id, 11, [y, 35, 70 * 4 / 7, 70 - y, 70 * 88 / 98], ' L', 1);
  alts(id, 13, [90, mez([[10, 84], [20, 90], [20, 96]]), mez([[20, 90], [20, 96]]), 96, 4560 / 40], ' octanos');
  assert.deepEqual(E(id, 14).alternativas.map(a => { const [i, h] = a.split(' y ').map(q => num(q.replace(' mL', ''))); return Math.round(100 * i / (i + h)); }), [92, 95, 95, 90, 98]); assert.equal(mez([[30, 90], [10, 98]]), 92);
});
test('ejemplos de la idea 3 rehechos', () => {
  const id = 'combustion', reparto = (C, H, O) => { for (let c = 0; c <= C; c++) if (c + 2 * (C - c) + H / 2 === O) return c; return null; }; correcta(id, 4, 8 * o2('C'), ' moléculas de O₂'); correcta(id, 5, 5 * o2('C₃H₈'), ' mol'); correcta(id, 6, o2('C₂H₆O'), ' moléculas de O₂'); correcta(id, 7, 32 / masa('CH₄') * 2 * masa('H₂O'), ' g'); assert.equal(9 - 4 * o2('CH₄'), 1); correcta(id, 9, reparto(10, 0, 14), ' moléculas de CO');
  const c = reparto(6, 16, 18); alts(id, 10, [0, 2 * o2('C₃H₈') - 9, c, 6 - c, 6]); alts(id, 11, [42 * 100 / 21, 100, 42, 21, 42 * 0.21], ' L', 1); assert.deepEqual(E(id, 12).alternativas.map(balanceada), [true, false, false, false, true]);
  alts(id, 13, [9, 3 * o2('CH₄') + 2 * o2('C₃H₈'), 5 * 3.5, 25, 32], ' mol'); const m = 64 / 16, s = 154 / 44; alts(id, 14, [100 * s / m, 50, 100 * 64 / 154, 100 * (m - s) / m, s], ' %', 1);
});
test('ejemplos de la idea 4 rehechos', () => {
  const id = 'mena-ley-metal'; correcta(id, 0, 200 - 200 * 0.97, ' kg'); correcta(id, 2, 90, ' %'); correcta(id, 5, 36 / 0.9 / 0.02, ' kg'); correcta(id, 6, 1500 * 0.04 - 51, ' kg'); assert.equal(res(id, 7), `≈ ${co(6400 / masa('CuFeS₂'), 1)} %`); correcta(id, 8, 40 * 22.5 / 1000 / 10 * 1000, ' %'); correcta(id, 9, 320 / masa('Fe₂O₃') * 112, ' kg');
  alts(id, 10, [1.8, 3.2, (18 + 32) / 10, 5.5, (400 * 3 + 600 * 8) / 1000], ' %'); alts(id, 11, [100 - 20 - 4, 80, 87.5, 95, 100], ' kg'); assert.equal(masa('Fe₃O₄'), 232); alts(id, 13, [464 / 232 * 56 * 0.75, 464 / 232 * 168 * 0.75, 336, 464 * 0.75, 336 / 0.75], ' kg'); const F = 560 / 112; alts(id, 14, [F * 28, F * 48, F * 2 * 28, F * 3 * 28, 2 * F * 3 * 28], ' kg');
  const cu = 1000 * 0.0034 * 0.856; assert.equal(idea(id).mundo.pregunta.opciones[0].texto, `${co(cu, 1)} kg`); assert.ok(Math.abs(Math.cbrt((cu / 8.96) / (1000 / 2.6)) - idea(id).mundo.figura.datos.lado) < 0.002);
});
test('las ecuaciones químicas de «Mira», «La regla» y «Lee» están balanceadas', () => {
  const l = JSON.stringify(U.ideas.map(i => [i.lee, i.mira, i.regla.ecuacion])).match(/"(?:\d )?[A-Z][A-Za-z₀-₉]*(?: \+ (?:\d )?[A-Z][A-Za-z₀-₉]*)* → [^"]+"/g).map(x => x.slice(1, -1)).filter(x => !/Zn|e⁻/.test(x)); assert.ok(l.length >= 6); for (const e of l) assert.ok(balanceada(e), e);
});
test('color: la recuperación va en violeta, nunca verde junto al naranja de la ley, también en las mesas', () => {
  const datos = [idea('mena-ley-metal').juega.dibujo({ met: 'Cu', ley: 2, rec: 90 }), U.laboratorio.find(x => x.id === 'mena-barras').dibujo({ met: 'Cu', ley: 2, rec: 90 }), U.laboratorio[0].dibujo({ caso: 'flotacion', T: 100, w: 2, r: 90, t: 0.5 })];
  for (const d of datos) assert.doesNotMatch(JSON.stringify(d.datos), /"color":"(c-)?d"/); assert.doesNotMatch(JSON.stringify(U), /"c-d"/);
});
test('se conservan las ideas, las opciones de Predice, los controles y las cuatro mesas con lo guardado por los alumnos', () => {
  assert.deepEqual(U.ideas.map(i => i.id), ['destilar-separa', 'octanaje', 'combustion', 'mena-ley-metal']);
  assert.deepEqual(U.ideas.map(i => i.predice.opciones.map(o => o.id).join()), ['c,fabrica,pura', 'c,energia,porcentaje,menos', 'c,co2,nada,h2', 'c,uno,noventa']);
  assert.deepEqual(U.ideas.map(i => i.juega.controles.map(c => c.id).join()), ['t', 'm,o', 'k,o,t', 'met,ley,rec']);
  assert.deepEqual(U.laboratorio.map(x => [x.id, x.controles.map(c => c.id).join()]), [['plantas-3d', 'caso,T,w,r,t'], ['dos-platos', 'a,b'], ['mena-barras', 'met,ley,rec'], ['oxigeno-libre', 'k,o']]); assert.deepEqual(Object.keys(U.laboratorioIdeas).sort(), U.laboratorio.map(x => x.id).sort());
});
test('«En el mundo»: figura, fuente por título sin dirección larga, y sin accidentes', () => {
  for (const i of U.ideas) { assert.ok(i.mundo.fuente.length > 20 && i.mundo.figura); assert.doesNotMatch(i.mundo.fuente, /https?:|\/\S+\/\S+/); assert.doesNotMatch(plano([i.mundo.hecho, i.mundo.parrafos]), /muert|fallec|murieron/i); }
});
test('«Así se resuelve» no trae los números de «Ahora tú» en la misma posición', () => {
  const nums = x => (plano(x).match(/\d[\d ,]*/g) || []).join('|');
  for (const i of U.ideas) for (let s = 0; s < 120; s++) { const a = nums(i.resuelve.generar(s).enunciado); if (a) assert.notEqual(a, nums(i.ahoraTu.generar(s).pregunta), `${i.id} ${s}`); }
});

// ---------- Auditoría (23 dic 2026) ----------
test('la regla de la combustión dibuja el caso de su ecuación, no el de «Mira»', () => {
  const i = idea('combustion'), fr = T.figuraRegla(i), s = Kit.piezas[fr.pieza].dibujar(fr.datos, fr.estado), ec = plano(i.regla.ecuacion);
  const rot = [...s.matchAll(/>(\d+) (CH₄|O₂|CO₂|CO|H₂O)</g)].map(m => `${m[1]} ${m[2]}`).sort();
  assert.deepEqual(rot, ['1 CH₄', '1 CO₂', '2 H₂O', '2 O₂']);
  assert.ok(ec.startsWith('CH₄ + 2 O₂ → CO₂ + 2 H₂O'), ec);
});
test('«Así se resuelve» no habla de operaciones ni de alternativas que el alumno no ve', () => {
  for (const i of U.ideas) for (let s = 0; s < 200; s++) { const r = i.resuelve.generar(s), e = plano(r.enunciado), t = plano(r.pasos.map(p => p.texto));
    assert.doesNotMatch(e + t, /cinco operaciones|[Ll]as otras hablan|afirmación correcta/, `${i.id} ${s}`);
    if (/estas operaciones/.test(e)) { assert.ok(e.toLowerCase().includes(r.respuesta.toLowerCase()), `${i.id} ${s}: ${e}`); assert.equal(e.split(';').length, 2, e); assert.ok(e.split(/\s+/).length <= 40, e); } }
});
test('la voz de «Predice» no nombra lo que se predice, y la misión de la combustión cabe en un renglón', () => {
  assert.doesNotMatch(idea('octanaje').predice.voz, /energía/i); assert.doesNotMatch(idea('mena-ley-metal').predice.voz, /pureza|puro/i);
  assert.ok(idea('combustion').juega.mision.texto.length <= 31, idea('combustion').juega.mision.texto);
});
test('papel compartido: los Datos de un problema de esta unidad no traen la ecuación que el problema hace balancear', () => {
  for (const id of ['quimica-ambiente', 'quimica-conceptos', 'estequiometria-admision']) { const p = require(`../../../plantillas/${id}/papel.json`), pl = require(`../../../plantillas/${id}/plantilla.json`);
    for (const x of p.problemas.filter(q => (q.unidades || pl.unidades).includes(U.unidad))) { assert.ok(x.datos && x.datos.length, `${id} ${x.id}: sin Datos`);
      for (const d of x.datos) if (d.includes('→')) assert.ok(x.enunciado.replace(/\s/g, '').includes(d.replace(/\s/g, '')), `${id} ${x.id}: ${d}`); } }
});
