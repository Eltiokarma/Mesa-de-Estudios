// Prueba propia de «Ambiente y química aplicada». La unidad se comprueba como si ya llevara `calidad: 2`. Los números de
// los ejemplos se rehacen aquí por otro camino (masas desde la fórmula, sumas pieza por pieza, cubitos contados).
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../../nucleo/teoria.js');
const Kit = require('../../../nucleo/kit/kit.js');
const U = require('./ambiente-y-quimica-aplicada.js');
const MP = require('../../../plantillas/ambiente-y-quimica-aplicada-practica/motor.js');
const CAT = require('../../../catalogo/cursos/quimica.json');
for (const r of U.requiere) require('../../..' + r);

const plano = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x.v ? x.t : x.negrita ? plano(x.negrita) : x.llave ? plano(x.llave) + plano(x.nota) : x.sub ? plano(x.sub[1]) : plano(Object.values(x)));
const idea = id => U.ideas.find(i => i.id === id), E = (id, k) => idea(id).ejemplos[k], res = (id, k) => plano(E(id, k).respuesta);
const AT = { H: 1, C: 12, N: 14, O: 16, F: 19, P: 31, S: 32, Cl: 35.5, Fe: 56 }, DIG = '₀₁₂₃₄₅₆₇₈₉';
const masa = s => { let t = 0; for (const [, e, k] of s.matchAll(/(Cl|Fe|[HCNOFPS])([₀-₉]*)/g)) t += AT[e] * (k ? +[...k].map(d => DIG.indexOf(d)).join('') : 1); return t; };
const co = (x, d = 3) => { const [e, f] = String(+(+x).toFixed(d)).split('.'); return (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e) + (f ? `,${f}` : ''); };
// Compara las cinco alternativas de un ejemplo con los valores rehechos, en su orden de letras.
const alts = (id, k, l, u = '') => assert.deepEqual(E(id, k).alternativas.map(plano), l.map(x => co(x) + u), `${id} ${k}`);
const correcta = (id, k, v, u = '') => assert.ok(res(id, k).endsWith(co(v) + u), `${id} ${k}: ${res(id, k)} / ${co(v)}${u}`);

test('la unidad cumple calidad 2 sin faltas (120 semillas)', () => {
  assert.deepEqual(T.problemas(Object.assign({}, U, { calidad: 2 }), { temas: CAT.unidades.find(u => u.id === U.unidad).temas, semillas: 120 }), []);
});
const inicial = i => Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
const valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
test('misiones: no se cumplen al abrir ni solas con la animación, y se alcanzan con los controles', () => {
  for (const i of U.ideas) {
    const v0 = inicial(i), M = i.juega.mision; assert.ok(!M.logrado(v0), i.id);
    const a = i.juega.controles.find(c => c.auto); for (let x = a.min + 0.013; x < a.max; x += 0.21) assert.ok(!M.logrado(Object.assign({}, v0, { [a.id]: x })), `${i.id} sola en ${x}`);
    let casos = [v0]; for (const c of i.juega.controles) casos = casos.flatMap(v => valores(c).map(x => Object.assign({}, v, { [c.id]: x })));
    const n = casos.filter(v => M.logrado(v)).length; assert.ok(n > 0 && n < casos.length, `${i.id}: ${n} de ${casos.length}`);
  }
  assert.deepEqual([[60, 60], [40, 90]].map(([a, b]) => idea('reciclaje-flujos').juega.mision.logrado({ a, b })), [true, true]);
});
test('«Juega» no adelanta la predicción: ni microbios, ni oxígeno, ni «no sobra»', () => {
  const veda = { 'filtrar-no-desinfecta': /microbio|bacteria|desinfec/i, eutrofizacion: /O₂|oxígeno|bacteria|muer/i, 'polimeros-adicion': /sobra|agua|libera|subproducto|ningun/i, 'superficie-nano-corrosion': /nm|10⁷/ };
  for (const [id, re] of Object.entries(veda)) { const j = idea(id).juega;
    let casos = [inicial(idea(id))]; for (const c of j.controles) casos = casos.flatMap(v => valores(c).map(x => Object.assign({}, v, { [c.id]: x })));
    for (const v of casos) { const d = j.dibujo(v), svg = Kit.piezas[d.pieza || idea(id).pieza].dibujar(d.datos, d.estado || {}); assert.doesNotMatch(plano(j.lectura(v)) + svg, re, id); }
    assert.doesNotMatch(plano([j.consigna, j.mision.texto, j.mision.bien, j.mision.pista, j.voz, j.leyenda.map(l => l.t), id.startsWith('superficie') ? '' : idea(id).lee.tarjetas.map(t => [t.titulo, t.texto])]), id === 'eutrofizacion' ? /O₂|oxígeno|bacteria/ : id === 'filtrar-no-desinfecta' ? /microbio|desinfec/ : re, `${id}: textos`); }
});
test('la lectura cuenta lo mismo que el dibujo', () => {
  const svg = (id, v) => { const d = idea(id).juega.dibujo(v); return Kit.piezas[d.pieza || idea(id).pieza].dibujar(d.datos, d.estado || {}); }, L = (id, v) => plano(idea(id).juega.lectura(v)), n = (s, c) => s.split(c).length - 1;
  for (const c of ['nada', 'poca', 'justa']) assert.ok(L('filtrar-no-desinfecta', { c, e: 3 }).includes(`· ${n(svg('filtrar-no-desinfecta', { c, e: 3 }), 'amb-sale')} de 24 `));
  for (const nu of ['pocos', 'regular', 'muchos']) for (let t = 0; t <= 6; t++) assert.ok(L('eutrofizacion', { n: nu, t }).includes(`· ${n(svg('eutrofizacion', { n: nu, t }), 'amb-alga')} algas`));
  // Los átomos de la cadena se cuentan en los rótulos del dibujo.
  for (const m of ['etileno', 'propileno', 'vinilo']) for (const k of [2, 3, 4]) { const f = idea('polimeros-adicion').juega.dibujo({ m, n: k }).datos.atomos.map(a => a.t).join(''); const q = e => { let t = 0; for (const [, x, y] of f.matchAll(/(Cl|C(?!l)|H)([₀-₉]?)/g)) if (x === e) t += y ? DIG.indexOf(y) : 1; return t; };
    const esp = ['C', 'H', 'Cl'].filter(e => q(e)).map(e => `${q(e)} ${e}`); for (const e of esp) assert.ok(L('polimeros-adicion', { m, n: k }).includes(e), `${m} ${k}: ${e}`); }
  assert.equal(L('superficie-nano-corrosion', { k: 5 }), 'k = 5 → 125 cubitos, A = 30\u00a0cm²');
});
test('textos: sin guion bajo, NaN ni undefined, en 400 semillas de cada momento generado', () => {
  for (const i of U.ideas) for (let s = 0; s < 400; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); assert.equal(a.opciones.filter(o => o.correcta).length, 1); assert.ok(a.opciones.length >= 4 && a.datos.length); assert.doesNotMatch(plano([a.pregunta, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]), /_|\^|NaN|undefined|\[object/); }
});
test('nivel 3: cinco alternativas distintas, letras C, A, E, B, D y cada incorrecta explicada', () => {
  for (const i of U.ideas) { assert.deepEqual([1, 2, 3].map(n => i.ejemplos.filter(e => e.nivel === n).length), [5, 5, 5]); const n3 = i.ejemplos.filter(e => e.nivel === 3); assert.equal(n3.map(e => plano(e.respuesta)[0]).join(''), 'CAEBD', i.id);
    for (const e of n3) { assert.equal(new Set(e.alternativas).size, 5); const L = plano(e.respuesta)[0]; assert.equal(`${L}, ${e.alternativas['ABCDE'.indexOf(L)]}`, plano(e.respuesta)); const x = plano(e.solucion[e.solucion.length - 1].texto); for (const l of 'ABCDE') if (l !== L) assert.ok(new RegExp(`la ${l} `, 'i').test(x), `${i.id} ${e.titulo}: ${l}`); } }
});
test('la correcta no se delata por ser la más larga en más de un tercio de los ejemplos y predicciones', () => {
  const L = [...U.ideas.map(i => i.predice.opciones.map(o => [plano(o.texto).length, !!o.correcta])), ...U.ideas.flatMap(i => i.ejemplos.filter(e => e.nivel === 3 && !/\d/.test(plano(e.respuesta))).map(e => e.alternativas.map((a, k) => [plano(a).length, 'ABCDE'[k] === plano(e.respuesta)[0]])))];
  const n = L.filter(o => { const c = o.find(x => x[1])[0]; return o.every(x => x[1] || x[0] < c); }).length; assert.ok(n <= L.length / 3, `${n} de ${L.length}`);
});
test('ejemplos de la idea 1 rehechos', () => {
  const id = 'cadenas-del-aire'; assert.equal(masa('SO₃') + masa('H₂O'), masa(res(id, 6))); correcta(id, 8, 200 - 200 * 0.95, ' t'); correcta(id, 9, 128 / masa('SO₂') * AT.S, ' t');
  const tot = 32 / 0.1, a = x => x / masa('SO₂') * masa('H₂SO₄'); alts(id, 11, [a(tot - 32), a(32), tot - 32, (tot - 32) / masa('SO₂') * masa('SO₃'), a(tot)], ' t');
  assert.equal(3 * masa('NO₂') + masa('H₂O'), 2 * masa('HNO₃') + masa('NO')); const k = 138 / masa('NO₂'); alts(id, 14, [masa('HNO₃'), 138, k * masa('HNO₃'), k * 2 / 3 * masa('HNO₃'), k * 1.5 * masa('HNO₃')], ' kg');
});
test('ejemplos de la idea 2 rehechos', () => {
  const id = 'filtrar-no-desinfecta'; correcta(id, 4, 0.8 * 5, ' mg'); correcta(id, 6, 40 / 4, ' granos'); correcta(id, 7, 1.5 * 2000 / 1000, ' g'); correcta(id, 9, 2 - 1.4, ' mg/L');
  alts(id, 11, [4 * (1.5 + 0.5), 4 * 0.5, 4 * 1.5 * 0.5, 4 * (1.5 - 0.5), 4 * 1.5], ' g'); alts(id, 13, [0, 500 - 400 - 0.8 * 100, 100, 500 * 0.64, 400], ' mg');
});
test('ejemplos de la idea 3 rehechos', () => {
  const id = 'eutrofizacion'; let x = 6; for (let s = 0; s < 4; s++) x += x; correcta(id, 5, x, ' algas'); correcta(id, 6, 50000 * 8 / 1000, ' g'); correcta(id, 8, 190 * 31 / masa('PO₄'), ' g');
  let d = 0, c = 8.5; while (c > 3) { c -= 0.5; d++; } correcta(id, 9, d, ' días');
  alts(id, 11, [800 * 7, 800, 1200 * 7, 2000 * 7, 80 * 7], ' kg'); const m = 90 / masa('C₆H₁₂O₆'); assert.equal(masa('C₆H₁₂O₆') + 6 * 32, 6 * masa('CO₂') + 6 * masa('H₂O')); alts(id, 12, [m * 32, m * 6 * 16, 90, 6 * 32, m * 6 * 32], ' g'); alts(id, 14, [20, 1800, 1809, 1800 / 9, 1800 * 9], ' m³');
});
test('ejemplos de la idea 4 rehechos', () => {
  const id = 'reciclaje-flujos'; correcta(id, 0, 200 - 60, ' kg'); correcta(id, 1, (1 - 12 / 80) * 100, ' %'); correcta(id, 4, 500 - 175, ' kg'); correcta(id, 5, 400 - 40, ' kg'); correcta(id, 6, 60 - 15, ' %'); correcta(id, 7, 24 / 30 * 100, ' %'); assert.ok(Math.abs(300 * 0.35 * 0.8 - 84) < 1e-9); assert.ok(80 * 0.5 < 50 * 0.9);
  alts(id, 10, [18, 20, Math.max(30 * 0.9, 20 * 1), 28, 30], ' %'); const v = k => { let x = 500; while (k--) x -= x / 5; return x; }; alts(id, 11, [v(3), 500 - 300, v(2), v(1), v(4)], ' kg');
  alts(id, 12, [150 / 4, 45, 70, 90, (150 + 90) / 4], ' %'); alts(id, 13, [600 * 0.7, (600 - 60) * 0.8, 480, 540, 48], ' kg'); alts(id, 14, [30 * 0.75, 30, 75 - 30, 30 / 0.75, 30 + 25], ' %');
});
test('ejemplos de la idea 5 rehechos', () => {
  const id = 'polimeros-adicion', cond = (n, M) => { let t = M; for (let i = 1; i < n; i++) t += M - 18; return t; }; correcta(id, 2, 12, ' carbonos'); correcta(id, 3, 7, ' uniones'); correcta(id, 5, 50 * masa('CH₂CH₂'), ' g/mol'); correcta(id, 6, 120, ' átomos de H'); assert.equal(res(id, 7), `11 moléculas; ${12 * 75 - cond(12, 75)} g`);
  alts(id, 10, [18, 540, 2700 - cond(30, 90), cond(30, 90), 2700], ' g/mol'); const pvc = masa('CH₂CHCl'); alts(id, 11, [187500 / pvc, 187500 / pvc / 2, 187500 / pvc + 1, 187500 / pvc * 2, 187500]);
  assert.deepEqual(E(id, 13).alternativas, [35.5, 35.5 / pvc * 100, 100 - 35.5 / pvc * 100, 50, 100 / 6].map(x => `${co(x, 1)} %`)); assert.equal(cond(8, 89), 586); alts(id, 14, [(586 - 126) / 8, 586 / 8, 604 / 8, 89, (586 + 144) / 8], ' g/mol');
});
test('ejemplos de la idea 6 rehechos', () => {
  const id = 'superficie-nano-corrosion', A = (a, k) => k ** 3 * 6 * (a / k) ** 2; correcta(id, 0, A(3, 1), ' cm²'); correcta(id, 5, A(1, 12), ' cm²'); assert.ok(Math.abs(A(2, 10) - 240) < 1e-9); correcta(id, 7, 1e7 / 1e4, ' nm'); correcta(id, 8, 2 * (2 * 100 + 4 * 50), ' cm²');
  alts(id, 10, [24, 240, A(2, 20), 24 * 400, 24 * 8000], ' cm²'); assert.deepEqual(E(id, 12).alternativas, [6e-4, 60, 6000, 60000, A(1, 1e6) / 1e4].map(x => `${co(x, 4)} m²`)); const n = 40 / masa('Fe₂O₃'); assert.deepEqual(E(id, 13).alternativas, [40 - n * 112, n * 112, n * 56, 40, 40 * 160 / 112].map(x => `${co(x, 1)} g`));
  alts(id, 14, [0.2 / 8, 0.2, 0.2 * 64, 0.2 * 8, 0.2 * 512], ' g por minuto');
});
test('color: el verde de las algas no va con carmín ni con naranja; en el reciclaje, naranja con violeta', () => {
  for (let corte = 0; corte <= 5; corte++) assert.doesNotMatch(Kit.piezas['quim-ambiente'].dibujar({ modo: 'lago', escena: true }, { corte }), /--c-[ho]/);
  assert.deepEqual(idea('reciclaje-flujos').juega.dibujo({ a: 50, b: 70 }).datos.tramos.map(t => t.color), ['o', 'f']);
});
test('se conservan las ideas, las opciones de Predice, los controles y las tres mesas con lo guardado por los alumnos', () => {
  assert.deepEqual(U.ideas.map(i => i.id), ['cadenas-del-aire', 'filtrar-no-desinfecta', 'eutrofizacion', 'reciclaje-flujos', 'polimeros-adicion', 'superficie-nano-corrosion']);
  assert.deepEqual(U.ideas.map(i => i.predice.opciones.map(o => o.id).join()), ['c,entra,mismo,escape', 'c,clara,doble', 'c,color,veneno,algas', 'c,ultimo,promedio,resta', 'c,agua,h2', 'c,igual,cubo']);
  assert.deepEqual(U.ideas.map(i => i.juega.controles.map(c => c.id).join()), ['k,t', 'c,e', 'n,t', 'a,b', 'm,n', 'k']);
  assert.deepEqual(U.laboratorio.map(x => x.id), ['maquetas-3d', 'tres-filtros', 'cubo-partido']); assert.deepEqual(Object.keys(U.laboratorioIdeas).sort(), U.laboratorio.map(x => x.id).sort());
});
test('«En el mundo»: cada idea cita su fuente por título, sin dirección larga', () => {
  for (const i of U.ideas) { assert.ok(i.mundo.fuente.length > 20); assert.doesNotMatch(i.mundo.fuente, /https?:|\/\S+\/\S+/); }
});
// Auditoría (23 dic 2026)
test('el título de una idea no responde su Predice, y «En el mundo» no cuenta accidentes con muertos', () => {
  const veda = { 'filtrar-no-desinfecta': /segur|clara/i, eutrofizacion: /oxígeno|O₂/i, 'polimeros-adicion': /agua|suelta|libera/i };
  for (const [id, re] of Object.entries(veda)) assert.doesNotMatch(idea(id).titulo, re, id);
  for (const i of U.ideas) assert.doesNotMatch(plano([i.mundo.hecho, i.mundo.parrafos, i.mundo.pregunta.porque]), /mató|muert|fallec|murieron/i, i.id);
});
test('la regla de la idea 1 no anuncia más eslabones de los que muestra su fórmula, y la lectura del cubo no separa números con «·»', () => {
  const r = idea('cadenas-del-aire').regla; assert.equal(plano(r.ecuacion).split('→').length, 3); assert.doesNotMatch(plano(r.texto), /cuatro eslabones/);
  for (let k = 1; k <= 10; k++) assert.doesNotMatch(plano(idea('superficie-nano-corrosion').juega.lectura({ k })), /\d · \d/);
});
test('«Así se resuelve» no trae los números de «Ahora tú» en la misma posición (lector en frío, ronda 1)', () => {
  const nums = x => (plano(x).match(/\d[\d ,]*/g) || []).join('|');
  // En el reciclaje los dos bancos sacan sus números del mismo azar: con la misma semilla salían iguales (700 kg, 90 % y 75 %).
  const i = idea('reciclaje-flujos'); for (let s = 0; s < 120; s++) assert.notEqual(nums(i.resuelve.generar(s).enunciado), nums(i.ahoraTu.generar(s).pregunta), `${s}: ${plano(i.resuelve.generar(s).enunciado)}`);
});
test('lector en frío: los Datos de dos ejemplos no dicen la respuesta, y la Predice de la idea 1 marca la columna por llenar', () => {
  assert.doesNotMatch(plano(E('cadenas-del-aire', 7).datos), /se recupera|se gasta un O₃/); assert.doesNotMatch(plano(E('reciclaje-flujos', 2).datos), /se puede reciclar/);
  assert.deepEqual(idea('cadenas-del-aire').predice.dibujo.datos.columnas[1].nodos.map(n => n.texto), ['?', '?', '?', '?']);
});
test('la práctica de una idea no usa palabras del glosario que estrena otra idea posterior (cambiaría el Resumen)', () => {
  for (const b of ['ahoraTu', 'resuelve']) for (const t of ['aire-cadena', 'aire-reduce', 'aire-acido']) for (let s = 0; s < 80; s++) { const o = MP.construir(t, MP.crear(`g|${s}`), b); assert.doesNotMatch(plano([o.enunciado, o.pregunta, o.solucion, o.pasos.map(p => p.texto), o.errores.map(e => [e.texto, e.explicacion])]), /nutriente|coagulante|flóculo|monómero|nanómetro|corrosión|compost|reciclaje/i, `${t} ${s}`); }
});
