// «El carrito sin motor»: lo que Tilo dice es lo que pasa. Los números salen del motor de la unidad, cada acción cae en una palabra que sí se dice y ningún camino se corta.
const test = require('node:test'), assert = require('node:assert'), M = require('../../plantillas/energia/motor.js'), P = require('./pista.js'), V = require('./viaje.js'), G = require('./guion-energia.js'), L = require('./leccion-energia.js');
const cerca = (a, b, d, m) => assert.ok(Math.abs(a - b) <= d, `${m || ''} ${a} y ${b}`), dice = (id, t) => assert.ok(L.frases[id].sub.includes(t), `${id} no dice «${t}»`), R = P.PARQUE;
const buena = p => p.d || (p.va ? [p.va[p.ok]] : ['js']), sigue = (S, id) => V.planear(Object.assign({}, S, { cara: L.frases[id].cara }), L.frases[id], L.HACE[id]);
/** Recorre la lección entera; `cambia` pone otra respuesta en una pregunta. */
function recorre(cambia = {}, por = () => {}) { let S = Object.assign({}, L.inicio, { rElige: 0 }); L.PASOS.forEach((p, i) => { for (const id of cambia[i] ? [cambia[i]] : buena(p)) { if (/^j/.test(id)) S = Object.assign({}, S, { h: 20, t: L.T.cima, rElige: 0 }); const pl = sigue(S, id); por(id, pl); S = pl.S1; } }); return S; }

test('las rapideces que dice Tilo son las del motor de la unidad', () => {
  cerca(M.rapidez(20, 15, 0, 10), 10, 1e-9); cerca(M.rapidez(20, 0, 0, 10), 20, 1e-9); dice('c8', '5 metros'); dice('c8', '10 metros por segundo'); dice('c9', '20 metros por segundo'); dice('d4', '10 metros por segundo'); dice('e5', '20 metros por segundo'); dice('e6', '20 metros por segundo');
  for (const [t, h] of [[L.T.quince, 15], [L.T.valle, 0], [L.T.cima, 15]]) { const q = L.grande.en(t); cerca(q.alto, h, .06, 'altura'); cerca(q.v, M.rapidez(20, h, 0, 10), .06, 'rapidez'); }
});
test('la lección empieza con su pregunta escrita', () => { assert.ok(L.enunciado && /\?$/.test(L.enunciado)); for (const h of [20, R.loma]) assert.ok(L.enunciado.includes(`${h} metros`)); });
test('en todo el viaje, lo que falta de altura está en rapidez', () => { for (const s of [L.grande, L.curvas]) for (let t = 0; t <= s.fin; t += s.fin / 60) { const q = s.en(t); cerca(q.v, M.rapidez(20, q.alto, 0, 10), .02, `t=${t.toFixed(2)}`); } });
test('la gota llega antes que el carrito, y los dos a 20 m/s', () => { assert.ok(L.gota.fin < L.curvas.fin); cerca(L.gota.en(L.gota.fin).v, 20, .01); cerca(L.curvas.en(L.curvas.fin).v, 20, .01); let a = 1e9; for (let s = 0; s <= P.CURVAS.largo; s += .5) { const y = P.CURVAS.alto(s); assert.ok(y <= a + 1e-6, 'las curvas nunca suben'); a = y; } });
test('la gota y el carrito salen y llegan a la misma altura también a la vista', () => { const a = P.CURVAS.en(0).p, b = P.CURVAS.en(P.CURVAS.largo).p; cerca(a[1] - b[1], 20, 1e-6); cerca(a[2], b[2], .01, 'a la misma distancia de quien mira'); });
test('la energía no se mide en metros: la altura va en metros y la energía en partes', () => {
  for (const f of Object.values(L.frases)) { assert.ok(!/metros de (energía|potencial|cinética)/.test(f.sub), f.id); assert.ok(!/\d+ de (potencial|cinética)/.test(f.sub), f.id); }
  const q = L.grande.en(L.T.quince); cerca(q.alto / 20, 3 / 4, .01); cerca(q.v * q.v / 2 / (10 * 20), 1 / 4, .01); dice('d3', 'tres partes de potencial y una de cinética'); dice('c6', 'una de sus cuatro partes');
});
test('«Prueba tú» contesta lo que pasó', () => { for (const h of L.ALTURAS) { const q = L.alturaDe(h), pasa = h > R.loma; assert.equal(L.responde(h), pasa ? 'js' : h === R.loma ? 'jl' : 'jn'); assert.equal(!!q.sube, h < R.loma, `${h} m`); if (h < R.loma) cerca(q.en(q.fin).alto, h, .08, 'vuelve a la altura de salida'); } });
test('todo lo que hace Tilo cae en una palabra que sí dice, con cualquier respuesta', () => {
  assert.deepEqual(Object.keys(L.HACE).sort(), Object.keys(L.frases).sort()); const vistas = new Set(); recorre({}, id => vistas.add(id)); L.PASOS.forEach((p, i) => { for (const id of p.va ? Object.values(p.va) : p.juega ? ['jn', 'jl', 'js'] : []) recorre({ [i]: id }, q => vistas.add(q)); }); assert.deepEqual([...vistas].sort(), Object.keys(L.frases).sort());
});
test('cualquier respuesta lleva al mismo sitio, y repetir una frase da lo mismo', () => {
  const S = JSON.stringify(recorre()); L.PASOS.forEach((p, i) => { for (const id of p.va ? Object.values(p.va) : []) assert.equal(JSON.stringify(recorre({ [i]: id })), S, id); });
  recorre({}, (id, pl) => { assert.equal(JSON.stringify(V.en(pl, pl.dur / 2)), JSON.stringify(V.en(pl, pl.dur / 2))); for (const [k, v] of Object.entries(V.en(pl, pl.dur * .7).S)) if (typeof v === 'number') assert.ok(isFinite(v), `${id}: ${k}`); });
});
test('las partes empiezan donde dicen y la respuesta correcta no se nota por el largo', () => { L.INICIA.forEach((id, i) => assert.equal(L.frases[id].p, i)); assert.equal(L.INICIA.length, L.partes.length); for (const p of L.PASOS.filter(q => q.ops)) { const m = Math.max(...p.ops.map(o => o[1].length)); assert.ok(p.ops.find(o => o[0] === p.ok)[1].length < m); assert.deepEqual(p.ops.map(o => o[0]).sort(), Object.keys(p.va).sort()); } });
test('se puede seguir de oído: oraciones cortas, un término nuevo por frase y la razón dicha dos veces', () => {
  const orac = t => t.split(/[.?…]+\s*/).filter(Boolean), todo = Object.values(L.frases).map(f => f.sub).join(' ');
  for (const f of Object.values(L.frases)) for (const o of orac(f.sub)) assert.ok(o.trim().split(/\s+/).length <= 22, `${f.id}: ${o}`);
  for (const t of ['potencial', 'cinética', 'mecánica']) { const f = G.FRASES.find(q => q[3].includes(t)); assert.equal(['potencial', 'cinética', 'mecánica'].filter(q => f[3].includes(q) && !G.FRASES.slice(0, G.FRASES.indexOf(f)).some(r => r[3].includes(q))).length, 1, f[0]); }
  assert.ok(!/esto de aquí|como ves en la pantalla/i.test(todo)); const cierre = G.FRASES.filter(f => f[1] === 5).map(f => f[3]).join(' ').split(/\s+/).length; assert.ok(cierre <= 60, `el cierre tiene ${cierre} palabras`); dice('a4', '¿qué lo hace subir'); dice('f1', '¿qué lo hace subir');
});
test('la voz grabada dice el guion: una palabra con su tiempo por cada palabra escrita, en orden, y una boca que dura lo mismo', () => {
  const T = require('./guion-energia-voz.js'); assert.deepEqual(Object.keys(T).sort(), G.FRASES.map(f => f[0]).sort()); assert.equal(L.conVoz, 1);
  for (const [id, , , sub] of G.FRASES) {
    const v = T[id], lim = t => t.toLowerCase().replace(/[^a-záéíóúüñ0-9]/g, ''), esc = sub.split(/\s+/).map(lim).filter(Boolean); assert.deepEqual(v.palabras.map(p => lim(p[0])), esc, id);
    let a = 0; for (const [w, d, h] of v.palabras) { assert.ok(d >= a - .02 && h > d && h <= v.dur + .05, `${id}: ${w}`); a = d; } assert.ok(v.dur - a < 1.5, `${id}: cola larga`); cerca(v.boca.length, v.dur / .04, 1.5, id); assert.match(v.boca, /^[0-7]+$/);
  }
});
test('ninguna escena se queda andando en silencio mucho después de la voz', () => recorre({}, (id, pl) => assert.ok(pl.dur - L.frases[id].dur < 3.2, `${id}: ${(pl.dur - L.frases[id].dur).toFixed(1)} s`)));
test('Tilo se mueve por el lugar con una razón, usa las dos manos y se queda quieto cuando el alumno contesta', () => {
  let viajes = 0, dobles = 0; recorre({}, (id, pl) => {
    const va = pl.l.filter(a => a.tilo && a.dura); viajes += va.length; dobles += pl.l.filter(a => Array.isArray(a.senala)).length; assert.ok(va.length <= 3, `${id}: ${va.length} viajes`);
    for (const a of va) { assert.ok(a.dura >= .55, `${id}: viaje de ${a.dura} s`); assert.ok(a.t1 <= pl.dur + .01, `${id}: llega tarde`); }
  }); assert.ok(viajes >= 12, `${viajes} viajes`); assert.ok(dobles >= 12, `${dobles} veces con las dos manos`);
  let S = Object.assign({}, L.inicio); for (const p of L.PASOS) { if (!p.d) assert.ok(/^(aula|disco|roca)$/.test(S.tilo.a) && S.tilo.u === 1, `antes de «${p.preg}» está en ${S.tilo.a}`); for (const id of buena(p)) S = sigue(S, id).S1; }
});
