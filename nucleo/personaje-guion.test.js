// Un compañero que cuenta un guion con su voz (docs/personajes-guion.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const G = require('./personaje-guion.js'), P = require('./personaje.js'), S = require('../herramientas/personajes3d/senas.js');
const ficha = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app', 'personajes', 'tilo.json'), 'utf8'));
// Tres segundos hablando, uno callado y dos hablando.
const BOCA = '2361'.repeat(18) + '000' + '0'.repeat(25) + '4527'.repeat(12), F = { id: 'x', cara: 'explica', sub: 'Rosa lo empuja con 50 N. El piso lo frena.', dur: 6, cues: { a: 1, b: 4.2 }, boca: BOCA };
const falso = () => { const l = []; return { l, expresion: c => l.push(['cara', c]), gesto: (g, o) => l.push(['gesto', g, o]), apunta: p => l.push(['apunta', ...p]), soltar: () => l.push(['suelta']), mirar: p => l.push(['mira', ...p]), hablar: n => l.push(['boca', n]) }; };
const cosas = a => a.l.filter(x => x[0] !== 'boca');

test('las diez caras del guion existen y ninguna inventa expresión ni gesto', () => {
  assert.equal(Object.keys(G.CARAS).length, 10); for (const [c, [e, g]] of Object.entries(G.CARAS)) { assert.ok(P.EXPRESIONES[e], c); if (g) assert.ok(P.GESTOS[g], c); }
});
test('primero mira, después señala, y la mano llega antes o junto con lo que aparece', () => {
  const l = G.plan(F, [[1, 100, 50, 0, 100, 50, 30, 20]]), m = l.find(a => a.haz === 'mira' && a.a === 'punto'), s = l.find(a => a.haz === 'senala');
  assert.ok(m.t < s.t && s.t <= 1, `${m.t} ${s.t}`); assert.deepEqual(s.marco, [100, 50, 30, 20]); assert.ok(l.find(a => a.haz === 'suelta').t > 2);
  assert.ok(l.some(a => a.haz === 'mira' && a.a === 'alumno' && a.t > 1 && a.t < 2.5), 'vuelve a la cara del alumno sin bajar la mano');
});
test('dos señas seguidas son un solo recorrido: no baja la mano entre una y otra', () => {
  const l = G.plan(F, [[1, 10, 10], [2, 60, 60]]); assert.equal(l.filter(a => a.haz === 'senala').length, 2); assert.equal(l.filter(a => a.haz === 'suelta').length, 1);
});
test('las manos acompañan al volver a hablar, sin cruzarse con una seña y sin repetirse seguido', () => {
  const l = G.plan(F, []), g = l.filter(a => a.haz === 'gesto'); assert.ok(g.length >= 1 && g.length <= 3, String(g.length)); g.slice(1).forEach((a, i) => assert.ok(a.t - g[i].t > 2.4));
  for (const a of G.plan(F, [[.2, 1, 1], [1.8, 2, 2], [3.4, 3, 3], [5, 4, 4]])) assert.notEqual(a.haz, 'gesto');
});
test('una pregunta termina con la mano abierta hacia el alumno', () => {
  const l = G.plan(Object.assign({}, F, { cara: 'curioso', sub: '¿Con qué rapidez sale?' })), u = l[l.length - 1]; assert.equal(u.gesto, 'espera'); assert.ok(u.sostiene);
});
test('la boca sigue al audio y en cada segundo se hace una sola vez lo que toca', () => {
  const a = falso(), d = G.director(a, { punto: (x, y) => [x, y, 0] }); d.frase(F, [[1, 100, 50]]); for (let t = 0; t < 6; t += .033) d.en(t);
  assert.equal(a.l.filter(x => x[0] === 'apunta').length, 1); const f = new Set(a.l.filter(x => x[0] === 'boca').map(x => x[1])); assert.ok(f.has(0) && f.size >= 7); d.calla(); assert.deepEqual(a.l[a.l.length - 1], ['boca', null]);
});
test('repetir la frase vuelve a empezar; saltar al medio no suelta de golpe los gestos perdidos', () => {
  const a = falso(), d = G.director(a, {}); d.frase(F, [[1, 100, 50], [4.2, 20, 20]]); d.en(1); d.en(2); a.l.length = 0; d.en(0); assert.ok(cosas(a).some(x => x[0] === 'cara')); a.l.length = 0; d.en(4.6);
  assert.equal(cosas(a).filter(x => x[0] === 'apunta').length, 1); assert.ok(!cosas(a).some(x => x[0] === 'gesto'));
});
test('con movimiento reducido no hay gestos de adorno, pero sí cara, mirada, señas y boca', () => {
  const a = falso(), d = G.director(a, { quieto: () => true }); d.frase(F, [[4.2, 20, 20]]); for (let t = 0; t < 6; t += .05) d.en(t); assert.ok(!a.l.some(x => x[0] === 'gesto')); for (const k of ['cara', 'mira', 'apunta', 'boca']) assert.ok(a.l.some(x => x[0] === k), k);
});
test('en su turno, el alumno tiene la mirada y la mano abierta, una sola vez', () => {
  const a = falso(), d = G.director(a, {}); d.espera('escucha'); d.espera('escucha'); assert.equal(a.l.filter(x => x[0] === 'gesto').length, 1); assert.deepEqual(a.l.filter(x => x[0] === 'gesto')[0].slice(1, 2), ['espera']);
});
test('con el cuerpo de verdad: abre la boca, levanta el brazo del lado del dibujo y no se tapa la cara', () => {
  const a = P.actor(ficha, { semilla: 5 }), d = G.director(a, { alumno: () => [0, 1.2, 3], punto: () => [-.35, 2.4, -.4], lado: 'I' }); a.asentar(.5); d.frase(F, [[1, 100, 50]]); let bo = 0; for (let t = 0; t < 2.2; t += .033) { d.en(t); a.paso(.033); bo = Math.max(bo, a.pose.bo); }
  assert.ok(bo > .35, 'boca ' + bo); const c = a.pose; assert.ok(c.aIy > .3, 'brazo ' + c.aIy); assert.ok(c.aIx < -.45, 'queda abierto hacia un lado ' + c.aIx); assert.ok(c.aDy < 0, 'el otro no se levanta');
});

// ---------- Dónde señalar ----------
const E = { enInstante: () => ({}) }, fr = { dur: 5, cues: { a: 1, b: 3 }, acc: [['0', { cx: 4 }, 900], ['a', { flecha: 1, rotulo: '50 N' }, 600], ['b+250', { cu: 2 }, 0], ['fin', { flecha: 0 }, 300]] };
test('las señas salen del guion: mover la cámara, apagar algo o el cierre de la frase no se señalan', () => {
  const m = S.momentos(E, fr, { cx: 0, flecha: 0, rotulo: '', cu: 1 }, { omite: ['rotulo'], cuaderno: 'cu' }); assert.deepEqual(m.map(x => [x.t, x.claves.join(), x.cuaderno]), [[1, 'flecha', false], [3.25, '', true]]);
  assert.equal(m[0].antes.cx, 4); assert.equal(m[0].antes.rotulo, '50 N', 'el rótulo acompaña, no es la novedad'); assert.equal(m[0].despues.flecha, 1);
});
test('la seña cae sobre lo que cambió, no en el hueco del medio', () => {
  const w = 40, h = 20, a = new Uint8ClampedArray(w * h * 4), b = a.slice(); for (let y = 4; y < 10; y++) for (const x0 of [3, 30]) for (let x = x0; x < x0 + 4; x++) b[4 * (y * w + x)] = 255;
  const c = S.centro(a, b, w, h); assert.ok(b[4 * (c.y * w + c.x)] === 255); assert.deepEqual(c.marco.slice(2), [31, 6]); assert.equal(S.centro(a, a, w, h), null);
});
