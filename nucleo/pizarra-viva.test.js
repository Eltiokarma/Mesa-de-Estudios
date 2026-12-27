// La pizarra viva: nada aparece si el compañero no lo hace (docs/pizarra-viva.md).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const V = require('./pizarra-viva.js'), P = require('./personaje.js'), ficha = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app', 'personajes', 'tilo.json'), 'utf8'));
const def = { w: 236, h: 90, sitios: [[146, 118], [999, 246]], inicio: { x: 0 }, piezas: {
  linea: { tipo: 'trazo', tinta: 'o', de: [[[20, 40], [60, 40]]] }, cuenta: { tipo: 'texto', t: '3 + 4 = 7', x: 152, y: 60, alto: 6.4, tinta: 't' }, pesa: { tipo: 'imagen', w: 10, h: 10, svg: '', en: V => [40 + V.x, 20, 0] }, bolas: { tipo: 'granos', n: 6, q: 3, tinta: 'e', en: i => [30 + 4 * i, 70] } } };
const F = { id: 'f', cara: 'explica', dur: 6, sub: 'Tres más cuatro da siete. Y esto pesa.', boca: '2361'.repeat(20) + '0'.repeat(20) + '4527'.repeat(12), cues: { a: 4 }, palabras: [['tres', .4, .7], ['más', .8, 1], ['cuatro', 1.1, 1.5], ['da', 1.6, 1.8], ['siete', 1.9, 2.5], ['y', 4, 4.1], ['esto', 4.2, 4.5], ['pesa', 4.6, 5.2]] };
const S0 = () => ({ V: { x: 0 }, u: { pesa: 1 } }), todo = [{ haz: 'escribe', que: 'cuenta', en: 'tres', hasta: 'siete' }, { haz: 'dibuja', que: 'linea', en: 'a' }, { haz: 'mueve', V: { x: 20 }, agarra: V => [40 + V.x, 26], dura: .8 }, { haz: 'siembra', que: 'bolas' }, { haz: 'borra', que: ['cuenta'] }];

test('cada cosa nace de una acción, en orden y con una sola mano', () => {
  const p = V.planear(def, S0(), F, todo, { x: 246 }); p.l.slice(1).forEach((r, i) => assert.ok(r.t0 >= p.l[i].t1, `${i}`)); assert.deepEqual(p.S1.u, { pesa: 1, cuenta: 0, linea: 1, bolas: 1 }); assert.equal(p.S1.V.x, 20); assert.ok(p.dur >= p.l[4].t1);
  let antes = V.en(p, 0).S; for (let t = 0; t < p.dur; t += .02) { const e = V.en(p, t); if (JSON.stringify(e.S) !== JSON.stringify(antes)) assert.ok(e.punta || (e.hecha && t - e.hecha.t1 < .05), `algo cambió solo en ${t}`); antes = e.S; }
});
test('la punta está justo donde termina lo que ya se ve', () => {
  const p = V.planear(def, S0(), F, todo.slice(0, 2), { x: 246 }), r = p.l[0], T = V.trazosDe(def.piezas.cuenta, {}); for (let u = .03; u < 1; u += .05) { const l = V.hasta(T, r.R, u), z = l[l.length - 1], f = z[z.length - 1], q = V.enRuta(r.R, u); if (!q.aire) assert.ok(Math.hypot(f[0] - q.x, f[1] - q.y) < .01); }
});
test('escribe al ritmo de la voz: no se adelanta y casi se detiene en las pausas', () => {
  const p = V.planear(def, S0(), F, [{ haz: 'escribe', que: 'cuenta', en: 'tres', hasta: 'siete' }], { x: 184, hace: true }), r = p.l[0]; assert.ok(Math.abs(r.t0 - .4) < .35, String(r.t0)); assert.ok(r.t1 <= 2.6);
  const c = V.compas(F, 2, 5.5), hablando = c(2.6) - c(2.2), callado = c(3.8) - c(3.4); assert.ok(callado < hablando * .5, `${callado} ${hablando}`);
});
test('las anclas son palabras que se dicen, marcas o segundos; una que no se dice avisa', () => {
  assert.equal(V.cuando(F, 'cuatro da'), 1.1); assert.equal(V.cuando(F, 'cuatro da', true), 1.8); assert.equal(V.cuando(F, 'a'), 4); assert.equal(V.cuando(F, ['fin', .5]), 6.5); assert.throws(() => V.cuando(F, 'ocho'), /no se dice/);
});
test('se para a un costado de lo que hace: el renglón nunca queda detrás de él', () => {
  const p = V.planear(def, S0(), F, todo, { x: 246 }); let x = 246, k = 0; for (let t = 0; t < p.dur; t += .02) { while (k < p.pasos.length && p.pasos[k].t <= t) x = p.pasos[k++].x; } for (const r of p.l) if (r.x !== null) for (const q of r.xs.slice(-2)) assert.ok((r.x - q[0]) * (r.lado === 'D' ? -1 : 1) > 14, `${r.haz} ${r.x} ${q[0]}`);
});
test('pausar, volver atrás o saltar da siempre la misma pizarra', () => { const p = V.planear(def, S0(), F, todo, { x: 246 }), a = JSON.stringify(V.en(p, 3.3).S); V.en(p, 6); V.en(p, .1); assert.equal(JSON.stringify(V.en(p, 3.3).S), a); });
test('con movimiento reducido cada cosa aparece entera, y la mano ya está en su final', () => { const p = V.planear(def, S0(), F, todo, { x: 246 }), e = V.en(p, p.l[0].t0 + .01, true); assert.equal(e.S.u.cuenta, 1); const f = p.l[0].punta(1); assert.deepEqual([e.punta.x, e.punta.y], [f.x, f.y]); });
test('una acción o una pieza que no existe avisa con su nombre', () => { assert.throws(() => V.planear(def, S0(), F, [{ haz: 'escribe', que: 'nada' }]), /nada/); assert.throws(() => V.planear(def, S0(), F, [{ haz: 'vuela', que: 'linea' }]), /vuela/); });
test('el brazo de Tilo llega: la muñeca queda donde la pide la punta', () => {
  const a = P.actor(ficha, { semilla: 8 }); a.asentar(1); const d = V.director(a, def, { mundo: (x, y, z) => [-1.18 + x / 100, .22 + y / 100, z], alumno: () => [.1, 1.1, 3.4] }); d.ponte(246, false, true); const p = d.frase(F, todo, S0()); let mal = 0, n = 0;
  for (let t = 0; t < p.dur; t += .02) { d.en(t); a.paso(.02); const u = d.util; if (!u || u.aire > .2) continue; const m = a.info.mano[u.lado], l = a.lugar, C = Math.cos(l.g), S = Math.sin(l.g), e = Math.hypot(l.x + m[0] * C + m[2] * S - u.W[0], m[1] - u.W[1], l.z - m[0] * S + m[2] * C - u.W[2]); n++; if (e > .05) mal++; } assert.ok(n > 100 && mal / n < .1, `${mal} de ${n}`); d.termina(); assert.equal(d.util, null);
});
