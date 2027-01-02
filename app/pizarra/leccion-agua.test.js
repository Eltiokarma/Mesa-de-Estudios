// La química de «El agua, átomo por átomo»: los números de la pizarra salen de contar, no de copiarlos.
const test = require('node:test'), assert = require('node:assert'), L = require('./leccion-agua.js'), S = require('./sin-voz.js'), V = require('../../nucleo/pizarra-viva.js');
const cuenta = f => { const r = {}; for (const [, el, n] of f.matchAll(/([A-Z])([₂₃]?)/g)) r[el] = (r[el] || 0) + ({ '₂': 2, '₃': 3 }[n] || 1); return r; }, suma = l => { const r = {}; for (const [k, f] of l) for (const [e, n] of Object.entries(cuenta(f))) r[e] = (r[e] || 0) + k * n; return r; };
const son = l => l.reduce((r, q) => { r[q[0]] = (r[q[0]] || 0) + 1; return r; }, {});
test('las dos ecuaciones cuadran, y los átomos dibujados son los que dice la ecuación', () => {
  const agua = [suma([[2, 'H₂'], [1, 'O₂']]), suma([[2, 'H₂O']])], amon = [suma([[1, 'N₂'], [3, 'H₂']]), suma([[2, 'NH₃']])]; assert.deepEqual(agua[0], agua[1]); assert.deepEqual(amon[0], amon[1]); assert.deepEqual(son(L.AT), agua[0]); assert.deepEqual(son(L.BT), amon[0]);
  const P = L.def.piezas; assert.equal(P.cA.t + P.eH.t + P.mas.t + P.eO.t, '2H₂+O₂'); assert.equal(P.cD.t + P.eA.t, '2H₂O'); assert.equal(P.bN.t + P.bm.t + P.c3.t + P.bH.t, 'N₂+3H₂'); assert.equal(P.c2.t + P.bA.t, '2NH₃');
});
test('lo que cuenta en cada momento es lo que hay en el dibujo', () => {
  let s = { V: Object.assign({}, L.def.inicio), u: Object.fromEntries(L.def.hay.map(i => [i, 1])), c: L.def.mira }; const G = Object.fromEntries(L.guion.map(f => [f.id, f])), ve = {};
  for (const q of L.pasos.pasos) for (const id of [...(q.d || []), ...(q.op ? [q.op + q.ok] : []), ...(q.luego || [])]) { s = V.planear(L.def, s, G[id] || { id, dur: 0, palabras: [], boca: '' }, L.frases[id], { vista: 'pc' }).S1; ve[id] = Object.assign({}, s.V); }
  const n = (id, ...k) => k.map(x => ve[id][x]); assert.deepEqual(n('c1', 'aH', 'dH', 'aO', 'dO'), [2, 2, 2, 1]); assert.deepEqual(n('d2', 'aH', 'dH', 'aO', 'dO'), [2, 2, 2, 2]); assert.deepEqual(n('e3', 'aH', 'dH', 'aO', 'dO'), [4, 4, 2, 2]); assert.deepEqual(n('h3', 'aM', 'dM'), [6, 6]);
});
test('cada subtítulo se alcanza a leer, con el silencio que le sigue, y la boca se cierra al final', () => { for (const f of L.guion) { const ve = f.dur + (f.aire || .45); assert.ok(f.sub.length / ve < 17, `${f.id}: ${(f.sub.length / ve).toFixed(1)} letras por segundo`); assert.ok(f.sub.length <= 105, `${f.id} es largo`); assert.equal(f.palabras.length, f.sub.split(' ').length); assert.ok(Math.abs(f.boca.length * .04 - f.dur) < .2); assert.equal(f.boca.slice(-1), '0'); } assert.equal(S.frase(['x', 0, 'calma', 'Hola.']).palabras[0][0], 'Hola'); });
test('cada pregunta se oye igual que se lee, y justo antes de responder', () => { const l = L.pasos.pasos; l.forEach((q, i) => { if (!q.op) return; const a = l[i - 1], u = (a.d || a.luego).at(-1); assert.equal(q.preg, L.guion.find(f => f.id === u).sub); }); });
